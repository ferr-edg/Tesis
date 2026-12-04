from io import StringIO
import csv

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from fastapi.responses import StreamingResponse

from app.core.settings import settings
from app.ml.isolation_forest import NOTICE, detect_anomalies
from app.models.schemas import AnalysisResponse, ReviewUpdate, TransactionOut
from app.services.analysis_store import get_latest, save_analysis
from app.services.csv_loader import load_transactions_csv
from app.services.metrics import build_metrics
from app.services.persistence import (
    load_latest_from_supabase,
    save_analysis_to_supabase,
    update_review_status,
)

router = APIRouter(prefix="/api/analysis", tags=["analysis"])

MAX_BYTES = 5 * 1024 * 1024


def _to_response(
    df,
    file_name: str,
    contamination: float,
    features: list[str],
    uploaded_by: str | None = None,
) -> AnalysisResponse:
    records = []
    for row in df.to_dict(orient="records"):
        records.append(
            TransactionOut(
                id=str(row["id"]),
                date=str(row["date"]),
                time=str(row["time"])[:5],
                amount=float(row["amount"]),
                paymentMethod=str(row["paymentMethod"]),
                category=str(row["category"]),
                productQuantity=int(row["productQuantity"]),
                cashRegister=str(row["cashRegister"]),
                result=str(row["result"]),
                anomalyScore=float(row["anomalyScore"]),
                reviewStatus=str(row["reviewStatus"]),
            )
        )

    total = len(records)
    anomalous = sum(1 for item in records if item.result != "Normal")
    normal = total - anomalous
    rate = round((anomalous / total) * 100, 2) if total else 0.0

    payload = AnalysisResponse(
        fileName=file_name,
        total=total,
        normal=normal,
        anomalous=anomalous,
        anomalyRate=rate,
        contamination=contamination,
        notice=NOTICE,
        featuresUsed=features,
        transactions=records,
        persisted=False,
    )

    try:
        run_id = save_analysis_to_supabase(payload, uploaded_by=uploaded_by)
        payload.persisted = run_id is not None
    except Exception as exc:
        payload.persisted = False
        payload.notice = f"{NOTICE} No se pudo guardar en Supabase: {exc}"

    save_analysis(payload.model_dump())
    return payload


@router.post("/upload", response_model=AnalysisResponse)
async def upload_and_analyze(
    file: UploadFile = File(...),
    contamination: float = Form(0.05),
    uploaded_by: str | None = Form(None),
):
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Solo se aceptan archivos CSV.")

    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="El archivo está vacío.")
    if len(content) > MAX_BYTES:
        raise HTTPException(status_code=400, detail="El archivo supera el límite de 5 MB.")

    try:
        frame = load_transactions_csv(content)
        analyzed, features = detect_anomalies(frame, contamination=contamination)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    return _to_response(analyzed, file.filename, contamination, features, uploaded_by=uploaded_by)


def _current_analysis() -> AnalysisResponse | None:
    if settings.supabase_enabled:
        try:
            stored = load_latest_from_supabase()
        except Exception:
            stored = None
        if stored is not None:
            save_analysis(stored.model_dump())
            return stored
        # Si Supabase está habilitado y no hay registros, no devolver caché vieja de memoria.
        save_analysis(None)
        return None

    memory = get_latest()
    if memory is None:
        return None
    return AnalysisResponse.model_validate(memory)


@router.get("/latest", response_model=AnalysisResponse)
def latest_analysis():
    payload = _current_analysis()
    if payload is None:
        raise HTTPException(
            status_code=404,
            detail="Aún no hay un análisis guardado. Carga un CSV o configura Supabase.",
        )
    return payload


@router.get("/metrics")
def analysis_metrics():
    payload = _current_analysis()
    if payload is None:
        raise HTTPException(status_code=404, detail="No hay un análisis para calcular métricas.")
    return build_metrics(
        payload.transactions,
        payload.fileName,
        payload.contamination,
        payload.persisted,
    )


@router.get("/export")
def export_analysis():
    payload = _current_analysis()
    if payload is None:
        raise HTTPException(status_code=404, detail="No hay un análisis para exportar.")

    buffer = StringIO()
    writer = csv.writer(buffer)
    writer.writerow(
        [
            "id",
            "fecha",
            "hora",
            "monto",
            "metodo_pago",
            "categoria",
            "cantidad_productos",
            "caja",
            "resultado",
            "anomaly_score",
            "estado_revision",
        ]
    )
    for row in payload.transactions:
        writer.writerow(
            [
                row.id,
                row.date,
                row.time,
                f"{row.amount:.2f}",
                row.paymentMethod,
                row.category,
                row.productQuantity,
                row.cashRegister,
                row.result,
                f"{row.anomalyScore:.4f}",
                row.reviewStatus,
            ]
        )
    buffer.seek(0)
    filename = (payload.fileName or "analisis").replace(".csv", "") + "_resultado.csv"
    return StreamingResponse(
        buffer,
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.patch("/transactions/{transaction_id}/review")
def patch_review(transaction_id: str, body: ReviewUpdate):
    try:
        updated = update_review_status(
            transaction_id,
            body.reviewStatus,
            reviewed_by=body.reviewedBy,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    memory = get_latest()
    if memory is not None:
        for item in memory.get("transactions", []):
            if item.get("id") == transaction_id:
                item["reviewStatus"] = body.reviewStatus
        save_analysis(memory)

    return {"transactionId": transaction_id, "reviewStatus": body.reviewStatus, "persisted": updated}
