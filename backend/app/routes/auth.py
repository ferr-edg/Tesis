from fastapi import APIRouter, HTTPException

from app.models.schemas import LoginRequest, UserOut
from app.services.auth_service import authenticate_user

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/login", response_model=UserOut)
def login(body: LoginRequest):
    try:
        user = authenticate_user(body.username, body.password)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    if user is None:
        raise HTTPException(status_code=401, detail="Usuario o contraseña incorrectos.")
    return user
