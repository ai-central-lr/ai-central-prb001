// PRB-001 · Función programada cada hora (UTC).
// Guarda un evento por slot horario. Si el slot ya existe, registra "duplicado".
// Variables de entorno (se cargan en Netlify, nunca en el código):
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, FORZAR_ERROR (opcional, "1" para la prueba de caída)

const JOB = "prb001-latido";

function slotActual() {
  const d = new Date();
  d.setUTCMinutes(0, 0, 0);
  return d;
}

async function supabase(path, body, prefer) {
  const url = `${process.env.SUPABASE_URL}/rest/v1/${path}`;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      apikey: key, // claves nuevas sb_secret_: solo en el header apikey (no Bearer)
      "Content-Type": "application/json",
      Prefer: prefer,
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
  return res.status === 204 ? [] : res.json();
}

async function registrar(clave, resultado, detalle) {
  try {
    await supabase("ejecuciones", { clave_slot: clave, resultado, detalle }, "return=minimal");
  } catch (e) {
    console.error("No se pudo registrar la ejecución:", e.message);
  }
}

export default async () => {
  const slot = slotActual();
  const clave = `${JOB}:${slot.toISOString()}`;
  try {
    if (process.env.FORZAR_ERROR === "1") throw new Error("Error forzado (prueba de caída)");
    const filas = await supabase(
      "eventos_programados?on_conflict=clave_slot",
      { clave_slot: clave, slot_utc: slot.toISOString() },
      "resolution=ignore-duplicates,return=representation",
    );
    const resultado = filas.length > 0 ? "ok" : "duplicado";
    await registrar(clave, resultado, null);
    console.log(`PRB-001 ${clave}: ${resultado}`);
  } catch (e) {
    console.error(`PRB-001 ${clave}: error`, e.message);
    await registrar(clave, "error", e.message.slice(0, 500));
  }
};

export const config = { schedule: "@hourly" };
