-- ANOMALY DETECTOR — esquema de persistencia (Supabase / PostgreSQL)
-- Ejecutar en: Dashboard de Supabase → SQL Editor → New query → Run
-- El prototipo no almacena datos bancarios ni de POS reales.

create extension if not exists "pgcrypto";

create table if not exists public.app_users (
  id uuid primary key default gen_random_uuid(),
  username text not null unique,
  password_hash text not null,
  name text not null,
  role text not null check (role in ('administrador', 'trabajador')),
  role_label text not null,
  initials text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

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
  uploaded_by uuid references public.app_users (id) on delete set null,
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
  reviewed_by uuid references public.app_users (id) on delete set null,
  created_at timestamptz not null default now()
);

-- Para bases ya creadas antes de agregar app_users:
alter table public.analysis_runs
  add column if not exists uploaded_by uuid references public.app_users (id) on delete set null;

alter table public.transactions
  add column if not exists reviewed_by uuid references public.app_users (id) on delete set null;

create table if not exists public.change_requests (
  id uuid primary key default gen_random_uuid(),
  analysis_run_id uuid references public.analysis_runs (id) on delete cascade,
  transaction_id text not null,
  requested_by uuid references public.app_users (id) on delete set null,
  requested_by_name text not null,
  reason text not null,
  current_data jsonb not null default '{}'::jsonb,
  proposed_changes jsonb not null default '{}'::jsonb,
  status text not null default 'Pendiente' check (status in ('Pendiente', 'Aprobada', 'Rechazada')),
  reviewed_by uuid references public.app_users (id) on delete set null,
  reviewed_by_name text,
  admin_comment text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create index if not exists app_users_username_idx on public.app_users (username);
create index if not exists transactions_run_idx on public.transactions (analysis_run_id);
create index if not exists transactions_result_idx on public.transactions (result);
create index if not exists analysis_runs_created_idx on public.analysis_runs (created_at desc);
create index if not exists change_requests_status_idx on public.change_requests (status, created_at desc);

alter table public.app_users enable row level security;
alter table public.analysis_runs enable row level security;
alter table public.transactions enable row level security;
alter table public.change_requests enable row level security;

-- Sin políticas públicas: React no habla con Supabase.
-- FastAPI usa la service_role key, que omite RLS.

create or replace function public.authenticate_app_user(p_username text, p_password text)
returns table (
  id uuid,
  username text,
  name text,
  role text,
  role_label text,
  initials text
)
language sql
security definer
set search_path = public, extensions
as $$
  select u.id, u.username, u.name, u.role, u.role_label, u.initials
  from public.app_users u
  where lower(u.username) = lower(trim(p_username))
    and u.active = true
    and u.password_hash = crypt(p_password, u.password_hash)
  limit 1;
$$;

-- Usuarios iniciales del prototipo (administrador y trabajador)
insert into public.app_users (username, password_hash, name, role, role_label, initials)
values
  ('admin', crypt('admin123', gen_salt('bf')), 'Administrador', 'administrador', 'Administrador', 'AD'),
  ('trabajador', crypt('tienda123', gen_salt('bf')), 'Trabajador', 'trabajador', 'Trabajador', 'TR')
on conflict (username) do nothing;
