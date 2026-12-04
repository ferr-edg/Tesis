import os
from pathlib import Path

from dotenv import load_dotenv

ROOT_DIR = Path(__file__).resolve().parents[2]
load_dotenv(ROOT_DIR / ".env", override=True)


def _env(name: str) -> str:
    return (os.getenv(name) or "").strip()


def normalize_supabase_url(url: str) -> str:
    cleaned = url.strip().rstrip("/")
    if cleaned.endswith("/rest/v1"):
        cleaned = cleaned[: -len("/rest/v1")]
    return cleaned.rstrip("/")


class Settings:
    supabase_url: str
    supabase_service_role_key: str

    def __init__(self) -> None:
        self.supabase_url = normalize_supabase_url(_env("SUPABASE_URL"))
        self.supabase_service_role_key = _env("SUPABASE_SERVICE_ROLE_KEY")

    @property
    def supabase_enabled(self) -> bool:
        url = self.supabase_url
        key = self.supabase_service_role_key
        return bool(
            url
            and key
            and "TU-PROYECTO" not in url
            and "pega_aqui" not in key
            and url.startswith("https://")
        )

    @property
    def cors_origins(self) -> list[str]:
        defaults = ["http://localhost:5173", "http://127.0.0.1:5173"]
        extra = [item.strip() for item in _env("CORS_ORIGINS").split(",") if item.strip()]
        return defaults + [origin for origin in extra if origin not in defaults]


settings = Settings()
