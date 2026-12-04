from fastapi import APIRouter, HTTPException, Query

from app.models.schemas import ChangeRequestCreate, ChangeRequestOut, ChangeRequestResolve
from app.services.change_requests_service import (
    create_change_request,
    list_change_requests,
    resolve_change_request,
)

router = APIRouter(prefix="/api/change-requests", tags=["change-requests"])


@router.get("", response_model=list[ChangeRequestOut])
def get_requests(status: str | None = Query(None)):
    try:
        return list_change_requests(status=status)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@router.post("", response_model=ChangeRequestOut)
def post_request(body: ChangeRequestCreate):
    try:
        return create_change_request(body)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@router.patch("/{request_id}/resolve", response_model=ChangeRequestOut)
def patch_resolve_request(request_id: str, body: ChangeRequestResolve):
    try:
        return resolve_change_request(request_id, body)
    except PermissionError as exc:
        raise HTTPException(status_code=403, detail=str(exc)) from exc
    except LookupError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
