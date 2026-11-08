from fastapi import APIRouter

from app.services.supabase_client import supabase_status

router = APIRouter(tags=["health"])


@router.get("/health")
def health():
    supabase = supabase_status()
    return {
        "status": "ok",
        "mode": "prototype",
        "supabase": supabase,
    }
