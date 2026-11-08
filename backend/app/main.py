from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.settings import settings
from app.routes import analysis, health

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
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(analysis.router)


@app.get("/")
def root():
    return {
        "system": "ANOMALY DETECTOR",
        "status": "ready",
        "supabaseConfigured": settings.supabase_enabled,
        "message": "Carga un CSV en POST /api/analysis/upload. El resultado se guarda en Supabase si hay credenciales.",
    }
