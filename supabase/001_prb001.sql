-- PRB-001 · AI CENTRAL · tablas de la prueba mínima
-- Ejecutar una vez en Supabase > SQL Editor.

create table if not exists public.eventos_programados (
  id          bigint generated always as identity primary key,
  clave_slot  text        not null unique,          -- job + hora UTC truncada: evita duplicados
  slot_utc    timestamptz not null,
  creado_en   timestamptz not null default now(),
  origen      text        not null default 'netlify-scheduled'
);

create table if not exists public.ejecuciones (
  id          bigint generated always as identity primary key,
  clave_slot  text        not null,
  intentado_en timestamptz not null default now(),
  resultado   text        not null check (resultado in ('ok','duplicado','error')),
  detalle     text
);

alter table public.eventos_programados enable row level security;
alter table public.ejecuciones        enable row level security;

-- Solo usuarios con login pueden leer. Nadie escribe desde el navegador:
-- la función programada escribe con la clave de servicio, que ignora RLS.
create policy "leer eventos (autenticado)" on public.eventos_programados
  for select to authenticated using (true);
create policy "leer ejecuciones (autenticado)" on public.ejecuciones
  for select to authenticated using (true);
