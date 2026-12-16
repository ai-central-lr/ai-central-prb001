-- PRB-001 · Permisos de API (necesario si al crear el proyecto quedó desactivado
-- "conceder acceso a la API a las tablas nuevas automáticamente").
grant usage on schema public to authenticated, service_role;
grant select on public.eventos_programados, public.ejecuciones to authenticated;
grant select, insert on public.eventos_programados, public.ejecuciones to service_role;
grant usage, select on all sequences in schema public to service_role;
