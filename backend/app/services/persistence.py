from __future__ import annotations

from uuid import UUID

from app.models.schemas import AnalysisResponse, TransactionOut
from app.services.supabase_client import get_supabase

CHUNK = 200


def _valid_uuid(value: str | None) -> str | None:
    if not value:
        return None
    try:
        return str(UUID(str(value).strip()))
    except ValueError:
        return None


def _row_to_transaction(row: dict) -> TransactionOut:
    time_value = str(row.get("time") or "12:00")[:5]
    date_value = str(row.get("date") or "")[:10]
    return TransactionOut(
        id=str(row["transaction_id"]),
        date=date_value,
        time=time_value,
        amount=float(row["amount"]),
        paymentMethod=str(row["payment_method"]),
        category=str(row["category"]),
        productQuantity=int(row["product_quantity"]),
        cashRegister=str(row["cash_register"]),
        result=str(row["result"]),
        anomalyScore=float(row["anomaly_score"]),
        reviewStatus=str(row["review_status"]),
        dbId=str(row["id"]),
    )


def save_analysis_to_supabase(
    payload: AnalysisResponse,
    uploaded_by: str | None = None,
) -> str | None:
    client = get_supabase()
    if client is None:
        return None

    run_record = {
        "file_name": payload.fileName,
        "contamination": payload.contamination,
        "model": payload.model,
        "total": payload.total,
        "normal": payload.normal,
        "anomalous": payload.anomalous,
        "anomaly_rate": payload.anomalyRate,
        "features_used": payload.featuresUsed,
    }
    user_uuid = _valid_uuid(uploaded_by)
    if user_uuid is not None:
        run_record["uploaded_by"] = user_uuid

    run = client.table("analysis_runs").insert(run_record).execute()
    run_id = run.data[0]["id"]

    records = [
        {
            "analysis_run_id": run_id,
            "transaction_id": item.id,
            "date": item.date,
            "time": item.time,
            "amount": item.amount,
            "payment_method": item.paymentMethod,
            "category": item.category,
            "product_quantity": item.productQuantity,
            "cash_register": item.cashRegister,
            "anomaly_score": item.anomalyScore,
            "result": item.result,
            "review_status": item.reviewStatus,
        }
        for item in payload.transactions
    ]

    for start in range(0, len(records), CHUNK):
        client.table("transactions").insert(records[start : start + CHUNK]).execute()

    return str(run_id)


def load_latest_from_supabase() -> AnalysisResponse | None:
    client = get_supabase()
    if client is None:
        return None

    runs = (
        client.table("analysis_runs")
        .select("*")
        .order("created_at", desc=True)
        .limit(1)
        .execute()
    )
    if not runs.data:
        return None

    run = runs.data[0]
    rows = (
        client.table("transactions")
        .select("*")
        .eq("analysis_run_id", run["id"])
        .order("date")
        .execute()
    )
    transactions = [_row_to_transaction(row) for row in (rows.data or [])]
    if not transactions:
        return None

    from app.ml.isolation_forest import NOTICE

    return AnalysisResponse(
        fileName=run["file_name"],
        total=int(run["total"]),
        normal=int(run["normal"]),
        anomalous=int(run["anomalous"]),
        anomalyRate=float(run["anomaly_rate"]),
        contamination=float(run["contamination"]),
        model=run.get("model") or "Isolation Forest",
        notice=NOTICE,
        featuresUsed=run.get("features_used") or [],
        transactions=transactions,
        persisted=True,
    )


def update_review_status(
    transaction_id: str,
    review_status: str,
    reviewed_by: str | None = None,
) -> bool:
    if review_status not in {"Pendiente", "Revisada"}:
        raise ValueError("El estado de revisión debe ser Pendiente o Revisada.")

    client = get_supabase()
    if client is None:
        return False

    latest = (
        client.table("analysis_runs")
        .select("id")
        .order("created_at", desc=True)
        .limit(1)
        .execute()
    )
    if not latest.data:
        return False

    update_fields: dict[str, str] = {"review_status": review_status}
    user_uuid = _valid_uuid(reviewed_by)
    if user_uuid is not None:
        update_fields["reviewed_by"] = user_uuid

    client.table("transactions").update(update_fields).eq(
        "analysis_run_id", latest.data[0]["id"]
    ).eq("transaction_id", transaction_id).execute()
    return True
