from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

from app.core.settings import settings
from app.routes import analysis, auth, change_requests, health

app = FastAPI(
    title="ANOMALY DETECTOR API",
    description=(
        "Prototipo de análisis de transacciones presenciales. "
        "No procesa pagos reales ni se conecta a bancos o POS."
    ),
    version="0.3.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(auth.router)
app.include_router(analysis.router)
app.include_router(change_requests.router)

FAVICON = Path(__file__).resolve().parent / "static" / "favicon.svg"


@app.get("/favicon.ico", include_in_schema=False)
@app.get("/favicon.svg", include_in_schema=False)
def favicon():
    return FileResponse(FAVICON, media_type="image/svg+xml")


@app.get("/")
def root():
    return {
        "system": "ANOMALY DETECTOR",
        "status": "ready",
        "supabaseConfigured": settings.supabase_enabled,
        "message": "Carga un CSV en POST /api/analysis/upload. El resultado se guarda en Supabase si hay credenciales.",
    }
