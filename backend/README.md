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
uvicorn app.main:app --reload --port 8000
```

## Endpoints

- `GET /health` (incluye estado de Supabase)
- `POST /api/auth/login` (valida usuario en `app_users`)
- `POST /api/analysis/upload`
- `GET /api/analysis/latest` (prioriza el último lote en Supabase)
- `GET /api/analysis/metrics`
- `GET /api/analysis/export`
- `PATCH /api/analysis/transactions/{id}/review`
- `GET /api/change-requests`
- `POST /api/change-requests`
- `PATCH /api/change-requests/{id}/resolve`

## Despliegue en Render

Servicio web de Python. Root directory: `backend`.

Build:

```bash
pip install -r requirements.txt
```

Start:

```bash
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

Variables de entorno en Render (no subas `.env`):

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `CORS_ORIGINS` con la URL pública del frontend, separada por comas si hay varias

`runtime.txt` fija Python 3.12. Reinicia uvicorn en local para que deje de aparecer el 404 de `/favicon.ico`.
