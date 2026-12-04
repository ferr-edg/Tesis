# ANOMALY DETECTOR

Prototipo de herramienta interna para analizar transacciones de pagos presenciales y señalar comportamientos **potencialmente anómalos** con Isolation Forest.

No es una tienda en línea, no procesa pagos y no se conecta a bancos, tarjetas ni POS reales.

## Cómo ejecutar

Terminal 1:

```bash
cd backend
.\.venv\Scripts\activate
uvicorn app.main:app --reload --port 8000
```

Terminal 2:

```bash
cd frontend
npm run dev
```

Abre `http://localhost:5173`. El CSV se carga desde la página, en Cargar datos. No va incluido en el backend.

## Arquitectura

React → FastAPI → Isolation Forest + Supabase (PostgreSQL)

El navegador no usa la `service_role` de Supabase. Esa clave solo vive en `backend/.env`.
