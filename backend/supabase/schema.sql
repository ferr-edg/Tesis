-- ANOMALY DETECTOR — esquema de persistencia (Supabase / PostgreSQL)
-- Ejecutar en: Dashboard de Supabase → SQL Editor → New query → Run
-- El prototipo no almacena datos bancarios ni de POS reales.

create extension if not exists "pgcrypto";

create table if not exists public.analysis_runs (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  contamination double precision not null default 0.05,
  model text not null default 'Isolation Forest',
  total integer not null default 0,
  normal integer not null default 0,
  anomalous integer not null default 0,
  anomaly_rate double precision not null default 0,
  features_used jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  analysis_run_id uuid not null references public.analysis_runs (id) on delete cascade,
  transaction_id text not null,
  date date not null,
  time text not null,
  amount numeric(12, 2) not null,
  payment_method text not null,
  category text not null,
  product_quantity integer not null default 1,
  cash_register text not null,
  anomaly_score numeric(8, 4) not null,
  result text not null check (result in ('Normal', 'Potencialmente anómala')),
  review_status text not null default 'Pendiente' check (review_status in ('Pendiente', 'Revisada')),
  created_at timestamptz not null default now()
);

create index if not exists transactions_run_idx on public.transactions (analysis_run_id);
create index if not exists transactions_result_idx on public.transactions (result);
create index if not exists analysis_runs_created_idx on public.analysis_runs (created_at desc);

alter table public.analysis_runs enable row level security;
alter table public.transactions enable row level security;

-- Sin políticas públicas: React no habla con Supabase.
-- FastAPI usa la service_role key, que omite RLS.
