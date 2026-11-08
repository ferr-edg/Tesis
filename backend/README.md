# Backend — ANOMALY DETECTOR

API del prototipo de análisis de transacciones de pagos presenciales.

React habla solo con FastAPI. FastAPI habla con Isolation Forest y, si hay credenciales, con Supabase.

## Supabase

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. SQL Editor → pega y ejecuta `supabase/schema.sql`.
3. Project Settings → API → copia:
   - Project URL → `SUPABASE_URL`
   - `service_role` (secret) → `SUPABASE_SERVICE_ROLE_KEY`
4. Copia `.env.example` a `.env` y pega esos dos valores.
5. **No** pongas `service_role` en el frontend ni en GitHub.

No uses la anon key en esta etapa: el prototipo no expone la base al navegador.

## Ejecución

```bash
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
python scripts/generate_sample_csv.py
uvicorn app.main:app --reload --port 8000
```

## Endpoints

- `GET /health` (incluye estado de Supabase)
- `POST /api/analysis/upload`
- `GET /api/analysis/latest` (prioriza el último lote en Supabase)
- `GET /api/analysis/metrics`
- `GET /api/analysis/export`
- `PATCH /api/analysis/transactions/{id}/review`
