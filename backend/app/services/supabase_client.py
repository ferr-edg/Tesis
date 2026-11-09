from functools import lru_cache

from supabase import Client, create_client

from app.core.settings import settings


@lru_cache
def get_supabase() -> Client | None:
    if not settings.supabase_enabled:
        return None
    return create_client(settings.supabase_url.strip(), settings.supabase_service_role_key.strip())


def supabase_status() -> dict:
    if not settings.supabase_enabled:
        return {
            "configured": False,
            "status": "missing_credentials",
            "message": "Faltan SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY en backend/.env",
        }
    try:
        client = get_supabase()
        client.table("analysis_runs").select("id").limit(1).execute()
        return {
            "configured": True,
            "status": "connected",
            "message": "Supabase conectado (PostgreSQL del proyecto)",
        }
    except Exception as exc:
        return {
            "configured": True,
            "status": "error",
            "message": f"Credenciales presentes, pero no se pudo consultar: {exc}",
        }
