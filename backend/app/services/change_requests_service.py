from __future__ import annotations

from datetime import datetime, timezone
from typing import Any
from uuid import UUID, uuid4

from app.core.settings import settings
from app.models.schemas import ChangeRequestCreate, ChangeRequestOut, ChangeRequestResolve
from app.services.analysis_store import get_latest, save_analysis
from app.services.supabase_client import get_supabase

EDITABLE_FIELDS = {"amount", "paymentMethod", "category", "productQuantity", "cashRegister", "result"}
VALID_RESULTS = {"Normal", "Potencialmente anómala"}
VALID_DECISIONS = {"Aprobada", "Rechazada"}

DB_FIELD_MAP = {
    "amount": "amount",
    "paymentMethod": "payment_method",
    "category": "category",
    "productQuantity": "product_quantity",
    "cashRegister": "cash_register",
    "result": "result",
}

_memory_requests: list[dict[str, Any]] = []


def _valid_uuid(value: str | None) -> str | None:
    if not value:
        return None
    try:
        return str(UUID(str(value).strip()))
    except ValueError:
        return None


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _normalize_changes(proposed: dict[str, Any], current: dict[str, Any]) -> dict[str, Any]:
    cleaned: dict[str, Any] = {}
    for key, value in proposed.items():
        if key not in EDITABLE_FIELDS:
            continue
        if key == "amount":
            try:
                num = round(float(value), 2)
            except (TypeError, ValueError) as exc:
                raise ValueError("El monto propuesto debe ser numérico.") from exc
            if num <= 0:
                raise ValueError("El monto propuesto debe ser mayor a cero.")
            if num != float(current.get("amount", 0)):
                cleaned[key] = num
        elif key == "productQuantity":
            try:
                qty = int(value)
            except (TypeError, ValueError) as exc:
                raise ValueError("La cantidad propuesta debe ser un número entero.") from exc
            if qty < 1:
                raise ValueError("La cantidad de productos debe ser al menos 1.")
            if qty != int(current.get("productQuantity", 1)):
                cleaned[key] = qty
        elif key == "result":
            text = str(value).strip()
            if text not in VALID_RESULTS:
                raise ValueError("El resultado debe ser Normal o Potencialmente anómala.")
            if text != str(current.get("result", "")):
                cleaned[key] = text
        else:
            text = str(value or "").strip()
            if not text:
                raise ValueError(f"El campo {key} no puede quedar vacío.")
            if text != str(current.get(key, "")):
                cleaned[key] = text

    if not cleaned:
        raise ValueError("Debes modificar al menos un dato antes de enviar la solicitud.")
    return cleaned


def _row_to_out(row: dict[str, Any]) -> ChangeRequestOut:
    return ChangeRequestOut(
        id=str(row["id"]),
        analysisRunId=str(row["analysis_run_id"]) if row.get("analysis_run_id") else None,
        transactionId=str(row["transaction_id"]),
        requestedBy=str(row["requested_by"]) if row.get("requested_by") else None,
        requestedByName=str(row["requested_by_name"]),
        reason=str(row["reason"]),
        currentData=dict(row.get("current_data") or {}),
        proposedChanges=dict(row.get("proposed_changes") or {}),
        status=str(row["status"]),
        reviewedBy=str(row["reviewed_by"]) if row.get("reviewed_by") else None,
        reviewedByName=str(row["reviewed_by_name"]) if row.get("reviewed_by_name") else None,
        adminComment=str(row["admin_comment"]) if row.get("admin_comment") else None,
        createdAt=str(row["created_at"]),
        reviewedAt=str(row["reviewed_at"]) if row.get("reviewed_at") else None,
    )


def _find_current_transaction(transaction_id: str) -> tuple[str | None, dict[str, Any]]:
    if settings.supabase_enabled:
        client = get_supabase()
        if client is not None:
            runs = (
                client.table("analysis_runs")
                .select("id")
                .order("created_at", desc=True)
                .limit(1)
                .execute()
            )
            if not runs.data:
                raise ValueError("No hay un análisis cargado para modificar.")
            run_id = str(runs.data[0]["id"])
            rows = (
                client.table("transactions")
                .select("*")
                .eq("analysis_run_id", run_id)
                .eq("transaction_id", transaction_id)
                .limit(1)
                .execute()
            )
            if not rows.data:
                raise ValueError(f"No se encontró la transacción {transaction_id} en el análisis actual.")
            row = rows.data[0]
            return run_id, {
                "id": str(row["transaction_id"]),
                "date": str(row["date"])[:10],
                "time": str(row["time"])[:5],
                "amount": float(row["amount"]),
                "paymentMethod": str(row["payment_method"]),
                "category": str(row["category"]),
                "productQuantity": int(row["product_quantity"]),
                "cashRegister": str(row["cash_register"]),
                "result": str(row["result"]),
                "anomalyScore": float(row["anomaly_score"]),
                "reviewStatus": str(row["review_status"]),
            }

    memory = get_latest()
    if memory is None:
        raise ValueError("No hay un análisis cargado para modificar.")
    for item in memory.get("transactions", []):
        if item.get("id") == transaction_id:
            return None, dict(item)
    raise ValueError(f"No se encontró la transacción {transaction_id} en el análisis actual.")


def _apply_changes_to_memory(transaction_id: str, changes: dict[str, Any]) -> None:
    memory = get_latest()
    if memory is None:
        return
    txs = memory.get("transactions", [])
    updated_any = False
    for item in txs:
        if item.get("id") == transaction_id:
            item.update(changes)
            if changes.get("result") == "Potencialmente anómala":
                item["reviewStatus"] = "Pendiente"
            updated_any = True
    if updated_any:
        total = len(txs)
        anomalous = sum(1 for item in txs if item.get("result") != "Normal")
        memory["total"] = total
        memory["anomalous"] = anomalous
        memory["normal"] = total - anomalous
        memory["anomalyRate"] = round((anomalous / total) * 100, 2) if total else 0.0
        save_analysis(memory)


def _apply_changes_to_supabase(run_id: str | None, transaction_id: str, changes: dict[str, Any]) -> None:
    client = get_supabase()
    if client is None:
        return

    target_run = run_id
    if not target_run:
        runs = (
            client.table("analysis_runs")
            .select("id")
            .order("created_at", desc=True)
            .limit(1)
            .execute()
        )
        if not runs.data:
            return
        target_run = str(runs.data[0]["id"])

    db_updates = {DB_FIELD_MAP[k]: v for k, v in changes.items() if k in DB_FIELD_MAP}
    if changes.get("result") == "Potencialmente anómala":
        db_updates["review_status"] = "Pendiente"

    if db_updates:
        client.table("transactions").update(db_updates).eq("analysis_run_id", target_run).eq(
            "transaction_id", transaction_id
        ).execute()

    tx_rows = (
        client.table("transactions")
        .select("result")
        .eq("analysis_run_id", target_run)
        .execute()
    )
    items = tx_rows.data or []
    total = len(items)
    anomalous = sum(1 for row in items if row.get("result") != "Normal")
    normal = total - anomalous
    rate = round((anomalous / total) * 100, 2) if total else 0.0
    client.table("analysis_runs").update(
        {"total": total, "normal": normal, "anomalous": anomalous, "anomaly_rate": rate}
    ).eq("id", target_run).execute()


def create_change_request(body: ChangeRequestCreate) -> ChangeRequestOut:
    reason = body.reason.strip()
    if len(reason) < 4:
        raise ValueError("Describe el motivo del cambio (al menos 4 caracteres).")

    run_id, current = _find_current_transaction(body.transactionId)
    changes = _normalize_changes(body.proposedChanges, current)

    if settings.supabase_enabled:
        client = get_supabase()
        if client is not None:
            record: dict[str, Any] = {
                "analysis_run_id": run_id,
                "transaction_id": body.transactionId,
                "requested_by_name": body.requestedByName.strip() or "Trabajador",
                "reason": reason,
                "current_data": current,
                "proposed_changes": changes,
                "status": "Pendiente",
            }
            req_uuid = _valid_uuid(body.requestedBy)
            if req_uuid is not None:
                record["requested_by"] = req_uuid
            try:
                inserted = client.table("change_requests").insert(record).execute()
            except Exception as exc:
                raise RuntimeError(
                    "No se pudo guardar la solicitud. Verifica haber ejecutado backend/supabase/schema.sql."
                ) from exc
            return _row_to_out(inserted.data[0])

    row = {
        "id": str(uuid4()),
        "analysis_run_id": run_id,
        "transaction_id": body.transactionId,
        "requested_by": _valid_uuid(body.requestedBy),
        "requested_by_name": body.requestedByName.strip() or "Trabajador",
        "reason": reason,
        "current_data": current,
        "proposed_changes": changes,
        "status": "Pendiente",
        "reviewed_by": None,
        "reviewed_by_name": None,
        "admin_comment": None,
        "created_at": _now_iso(),
        "reviewed_at": None,
    }
    _memory_requests.insert(0, row)
    return _row_to_out(row)


def list_change_requests(status: str | None = None) -> list[ChangeRequestOut]:
    if settings.supabase_enabled:
        client = get_supabase()
        if client is not None:
            try:
                query = client.table("change_requests").select("*").order("created_at", desc=True)
                if status:
                    query = query.eq("status", status)
                rows = query.execute().data or []
            except Exception as exc:
                raise RuntimeError(
                    "No se pudieron consultar las solicitudes. Verifica haber ejecutado backend/supabase/schema.sql."
                ) from exc
            return [_row_to_out(row) for row in rows]

    rows = _memory_requests
    if status:
        rows = [row for row in rows if row.get("status") == status]
    return [_row_to_out(row) for row in rows]


def resolve_change_request(request_id: str, body: ChangeRequestResolve) -> ChangeRequestOut:
    if body.decision not in VALID_DECISIONS:
        raise ValueError("La decisión debe ser Aprobada o Rechazada.")
    if body.reviewerRole != "administrador":
        raise PermissionError("Solo un administrador puede aprobar o rechazar solicitudes.")

    reviewer_uuid = _valid_uuid(body.reviewedBy)
    reviewer_name = (body.reviewedByName or "Administrador").strip()
    comment = (body.adminComment or "").strip() or None
    reviewed_at = _now_iso()

    if settings.supabase_enabled:
        client = get_supabase()
        if client is not None:
            if reviewer_uuid is not None:
                user_rows = (
                    client.table("app_users")
                    .select("role")
                    .eq("id", reviewer_uuid)
                    .limit(1)
                    .execute()
                )
                if user_rows.data and user_rows.data[0].get("role") != "administrador":
                    raise PermissionError("Solo un administrador puede aprobar o rechazar solicitudes.")

            found = (
                client.table("change_requests")
                .select("*")
                .eq("id", request_id)
                .limit(1)
                .execute()
            )
            if not found.data:
                raise LookupError("Solicitud no encontrada.")
            req = found.data[0]
            if req["status"] != "Pendiente":
                raise ValueError("Esta solicitud ya fue atendida.")

            if body.decision == "Aprobada":
                _apply_changes_to_supabase(
                    str(req["analysis_run_id"]) if req.get("analysis_run_id") else None,
                    str(req["transaction_id"]),
                    dict(req.get("proposed_changes") or {}),
                )
                _apply_changes_to_memory(
                    str(req["transaction_id"]),
                    dict(req.get("proposed_changes") or {}),
                )

            update_payload: dict[str, Any] = {
                "status": body.decision,
                "reviewed_by_name": reviewer_name,
                "admin_comment": comment,
                "reviewed_at": reviewed_at,
            }
            if reviewer_uuid is not None:
                update_payload["reviewed_by"] = reviewer_uuid

            updated = (
                client.table("change_requests")
                .update(update_payload)
                .eq("id", request_id)
                .execute()
            )
            return _row_to_out(updated.data[0])

    for row in _memory_requests:
        if row["id"] == request_id:
            if row["status"] != "Pendiente":
                raise ValueError("Esta solicitud ya fue atendida.")
            if body.decision == "Aprobada":
                _apply_changes_to_memory(row["transaction_id"], row["proposed_changes"])
            row["status"] = body.decision
            row["reviewed_by"] = reviewer_uuid
            row["reviewed_by_name"] = reviewer_name
            row["admin_comment"] = comment
            row["reviewed_at"] = reviewed_at
            return _row_to_out(row)

    raise LookupError("Solicitud no encontrada.")
