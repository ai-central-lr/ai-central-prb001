# PRB-001 · AI CENTRAL

Prueba mínima de INF-001: un evento por hora guardado en Supabase por una función programada de Netlify, visible en una página con login. Sin redes sociales ni acciones externas.

- `supabase/001_prb001.sql`: tablas y permisos (RLS: solo lectura para usuarios con login).
- `netlify/functions/latido.mjs`: función horaria, idempotente por `clave_slot`. Registra ok, duplicado o error.
- `public/`: página de estado (slots esperados, huecos, duplicados evitados).

Variables de entorno en Netlify: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `FORZAR_ERROR` (opcional).
