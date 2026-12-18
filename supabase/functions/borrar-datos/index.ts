/* ===== Borrar mis datos (fase 3 de la app pública, derechos ARCO, 18 dic 2026)
   Función de servidor (Supabase Edge Function "borrar-datos"). La llama la app desde Ajustes → Borrar mis datos
   (src/borrar.js) con la sesión anónima del equipo. Borra todo lo que la nube tiene de esa persona:
   - sus filas de public.uso_ia (conteo de revisiones por día), con la función SQL borrar_uso (supabase/sql/nutriologo.sql),
   - su usuario anónimo de Supabase Auth.
   No hay más: la nube no guarda planes, respuestas ni datos de salud. Solo borra usuarios anónimos (la app no crea otros).
   Se despliega sola con .github/workflows/supabase-funciones.yml. "Verify JWT" apagado (config.toml): revisa la sesión ella misma. ===== */
import { createClient } from "npm:@supabase/supabase-js@2.120.1";

var ORIGENES = ["https://marcosreinah88-design.github.io"];
function cors(req: Request) {
  var o = req.headers.get("origin") || "";
  return {
    "Access-Control-Allow-Origin": ORIGENES.indexOf(o) >= 0 ? o : ORIGENES[0],
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}
function json(req: Request, status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status: status, headers: Object.assign({ "Content-Type": "application/json" }, cors(req)) });
}
function claveSecreta() {
  try { var k = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}"); if (k && k["default"]) return k["default"]; } catch (_e) { /* clave vieja */ }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
}

Deno.serve(async function (req) {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return json(req, 405, { ok: false, error: "metodo" });
  var admin = createClient(Deno.env.get("SUPABASE_URL") || "", claveSecreta(), { auth: { persistSession: false } });
  var tok = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!tok) return json(req, 401, { ok: false, error: "sesion" });
  var u = await admin.auth.getUser(tok);
  if (u.error || !u.data || !u.data.user) return json(req, 401, { ok: false, error: "sesion" });
  var user = u.data.user;
  if (!user.is_anonymous) return json(req, 403, { ok: false, error: "no-anonimo" });
  var d1 = await admin.rpc("borrar_uso", { u: user.id });   // la tabla no da permisos directos: va por la función SQL
  if (d1.error) return json(req, 500, { ok: false, error: "base" });
  var d2 = await admin.auth.admin.deleteUser(user.id);
  if (d2.error) return json(req, 500, { ok: false, error: "auth" });
  return json(req, 200, { ok: true });
});
