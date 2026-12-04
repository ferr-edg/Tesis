from __future__ import annotations

from app.models.schemas import UserOut
from app.services.supabase_client import get_supabase

LOCAL_FALLBACK_USERS = {
    "admin": {
        "password": "admin123",
        "name": "Administrador",
        "role": "administrador",
        "roleLabel": "Administrador",
        "initials": "AD",
    },
    "trabajador": {
        "password": "tienda123",
        "name": "Trabajador",
        "role": "trabajador",
        "roleLabel": "Trabajador",
        "initials": "TR",
    },
}


def authenticate_user(username: str, password: str) -> UserOut | None:
    cleaned = username.strip().lower()
    if not cleaned or not password:
        return None

    client = get_supabase()
    if client is None:
        account = LOCAL_FALLBACK_USERS.get(cleaned)
        if not account or account["password"] != password:
            return None
        return UserOut(
            id=None,
            username=cleaned,
            name=account["name"],
            role=account["role"],
            roleLabel=account["roleLabel"],
            initials=account["initials"],
            source="local",
        )

    try:
        response = client.rpc(
            "authenticate_app_user",
            {"p_username": cleaned, "p_password": password},
        ).execute()
    except Exception as exc:
        raise RuntimeError(
            "No se pudo validar en Supabase. Verifica que ejecutaste backend/supabase/schema.sql."
        ) from exc

    rows = response.data or []
    if not rows:
        return None

    row = rows[0]
    return UserOut(
        id=str(row["id"]),
        username=str(row["username"]),
        name=str(row["name"]),
        role=str(row["role"]),
        roleLabel=str(row["role_label"]),
        initials=str(row["initials"]),
        source="supabase",
    )
