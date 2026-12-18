/* ===== Avisos al celular para todos (18 dic 2026, función de Supabase "avisos")
   GET  → {pub}: la llave pública VAPID, para que la app suscriba el celular (pública por diseño).
   POST → la llama SOLO el reloj de la base (supabase/sql/avisos.sql, cada 10 s y solo si toca algo), con la contraseña
          x-avisos-reloj que la base creó sola en Vault. Saca los avisos que tocan (avisos_tomar) y los manda por Web Push.
   El mensaje solo lleva el código del aviso {k}; el texto lo arma el celular (sw.js lo busca en su IndexedDB "pv-avisos").
   Secretos (Edge Functions → Secrets, los pone la acción "Crear llaves de avisos", nadie los ve):
     AVISOS_VAPID_PRIV (privada, 32 bytes base64url) y AVISOS_VAPID_PUB (pública, 65 bytes base64url).
   Registros: solo conteos, nunca direcciones ni códigos. Se despliega sola con .github/workflows/supabase-funciones.yml. ===== */
import { createClient } from "npm:@supabase/supabase-js@2.120.1";
import { llaveVapid, peticion, type Sub } from "./webpush.ts";

var ORIGENES = ["https://marcosreinah88-design.github.io"];
var SUJETO = "https://marcosreinah88-design.github.io/plan-volumen/";
var LOTE = 500, A_LA_VEZ = 25;
function cors(req: Request) {
  var o = req.headers.get("origin") || "";
  return {
    "Access-Control-Allow-Origin": ORIGENES.indexOf(o) >= 0 ? o : ORIGENES[0],
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Vary": "Origin",
  };
}
function json(req: Request, status: number, body: unknown, extra?: Record<string, string>) {
  return new Response(JSON.stringify(body), { status: status, headers: Object.assign({ "Content-Type": "application/json" }, cors(req), extra || {}) });
}
function claveSecreta() {
  try { var k = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}"); if (k && k["default"]) return k["default"]; } catch (_e) { /* clave vieja */ }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
}
var PUB = (Deno.env.get("AVISOS_VAPID_PUB") || "").trim(), PRIV = (Deno.env.get("AVISOS_VAPID_PRIV") || "").trim();
var LLAVE: Promise<CryptoKey> | null = null;

Deno.serve(async function (req) {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method === "GET") {
    if (!/^[A-Za-z0-9_-]{87}$/.test(PUB)) return json(req, 503, { ok: false, error: "sin-llaves" });
    return json(req, 200, { ok: true, pub: PUB }, { "Cache-Control": "public, max-age=300" });
  }
  if (req.method !== "POST") return json(req, 405, { ok: false, error: "metodo" });
  var admin = createClient(Deno.env.get("SUPABASE_URL") || "", claveSecreta(), { auth: { persistSession: false } });
  var ok = await admin.rpc("avisos_reloj_ok", { t: (req.headers.get("x-avisos-reloj") || "").slice(0, 200) });
  if (ok.error || ok.data !== true) return json(req, 401, { ok: false });
  if (!PUB || !PRIV) { console.log("Faltan los secretos AVISOS_VAPID_PUB / AVISOS_VAPID_PRIV."); return json(req, 503, { ok: false, error: "sin-llaves" }); }
  if (!LLAVE) { LLAVE = llaveVapid(PRIV, PUB); LLAVE.catch(function () { LLAVE = null; }); }
  var llave: CryptoKey;
  try { llave = await LLAVE; } catch (_e) { console.log("Las llaves VAPID no son válidas."); return json(req, 500, { ok: false, error: "llaves" }); }
  var r = await admin.rpc("avisos_tomar", { lim: LOTE });
  if (r.error) { console.log("No pude leer la cola."); return json(req, 500, { ok: false, error: "base" }); }
  var filas = (r.data || []) as Array<Sub & { usuario: string; k: string }>;
  var env = 0, fal = 0, muertos: string[] = [];
  for (var i = 0; i < filas.length; i += A_LA_VEZ) {
    await Promise.all(filas.slice(i, i + A_LA_VEZ).map(async function (f) {
      try {
        var p = await peticion(f, JSON.stringify({ k: f.k }), { llave: llave, pub: PUB, sub: SUJETO, ttl: 900 });
        var ac = new AbortController(), to = setTimeout(function () { ac.abort(); }, 15000);
        var res = await fetch(p.url, Object.assign({}, p.init, { signal: ac.signal, redirect: "manual" as RequestRedirect }));
        clearTimeout(to);
        await res.body?.cancel();
        if (res.status >= 200 && res.status < 300) env++;
        else { fal++; if (res.status === 404 || res.status === 410) muertos.push(f.usuario); console.log("Un envío falló (código " + res.status + ")."); }
      } catch (_e) { fal++; console.log("Un envío falló (sin respuesta)."); }
    }));
  }
  if (muertos.length) await admin.rpc("avisos_quitar", { us: Array.from(new Set(muertos)) });
  console.log("Avisos: " + filas.length + " por mandar, " + env + " enviados, " + fal + " fallidos, " + muertos.length + " suscripciones vencidas.");
  return json(req, 200, { ok: true, n: filas.length, env: env, fal: fal });
});
