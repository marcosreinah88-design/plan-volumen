/* ===== Web Push sin librerías (avisos para todos, 18 dic 2026)
   Cifra el mensaje (RFC 8291, aes128gcm) y firma la identificación del servidor (VAPID, RFC 8292) solo con WebCrypto,
   así corre igual en Supabase (Deno) y en las pruebas (Node 22). Lo prueba tests/avisos-webpush.test.mjs: el mensaje
   se descifra con http_ece (la misma librería que usa web-push) y la firma se revisa con node:crypto. ===== */
const te = new TextEncoder();

export function b64u(buf: ArrayBuffer | Uint8Array): string {
  const b = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = "";
  for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function unb64u(s: string): Uint8Array {
  s = s.replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  const r = atob(s), o = new Uint8Array(r.length);
  for (let i = 0; i < r.length; i++) o[i] = r.charCodeAt(i);
  return o;
}
function junta(...a: Uint8Array[]): Uint8Array {
  let n = 0;
  for (const x of a) n += x.length;
  const o = new Uint8Array(n);
  let i = 0;
  for (const x of a) { o.set(x, i); i += x.length; }
  return o;
}
async function hkdf(salt: Uint8Array, ikm: Uint8Array, info: Uint8Array, len: number): Promise<Uint8Array> {
  const k = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, k, len * 8));
}

/* Cifra el mensaje para una suscripción (p256dh = llave pública del celular, auth = secreto de 16 bytes). */
export async function cifrar(p256dh: string, auth: string, msg: Uint8Array): Promise<Uint8Array> {
  const ua = unb64u(p256dh), sec = unb64u(auth);
  if (ua.length !== 65 || sec.length !== 16) throw new Error("llaves");
  const yo = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]) as CryptoKeyPair;
  const yoPub = new Uint8Array(await crypto.subtle.exportKey("raw", yo.publicKey));
  const uaK = await crypto.subtle.importKey("raw", ua, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaK }, yo.privateKey, 256));
  const ikm = await hkdf(sec, ecdh, junta(te.encode("WebPush: info\0"), ua, yoPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, te.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, ikm, te.encode("Content-Encoding: nonce\0"), 12);
  const k = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, k, junta(msg, new Uint8Array([2]))));
  const rs = new Uint8Array([0, 0, 16, 0]); // tamaño de registro 4096
  return junta(salt, rs, new Uint8Array([65]), yoPub, ct);
}

/* Llave VAPID: privada = "d" (32 bytes base64url), pública = punto sin comprimir (65 bytes base64url). */
export async function llaveVapid(priv: string, pub: string): Promise<CryptoKey> {
  const P = unb64u(pub);
  if (P.length !== 65 || P[0] !== 4 || unb64u(priv).length !== 32) throw new Error("vapid");
  return crypto.subtle.importKey("jwk", { kty: "EC", crv: "P-256", d: priv, x: b64u(P.slice(1, 33)), y: b64u(P.slice(33)), ext: false },
    { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
}
/* JWT de VAPID para el servicio de push (aud = su origen). Vence en 12 h (Apple pide máximo 24 h). */
export async function jwtVapid(llave: CryptoKey, endpoint: string, sub: string, ahora = Date.now()): Promise<string> {
  const cab = b64u(te.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const cue = b64u(te.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(ahora / 1000) + 12 * 3600, sub })));
  const firma = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, llave, te.encode(cab + "." + cue));
  return cab + "." + cue + "." + b64u(firma);
}

export type Sub = { endpoint: string; p256dh: string; auth: string };
/* Arma la petición completa (sin mandarla): así se puede probar sin red. */
export async function peticion(s: Sub, msg: string, v: { llave: CryptoKey; pub: string; sub: string; ttl?: number }): Promise<{ url: string; init: RequestInit }> {
  const body = await cifrar(s.p256dh, s.auth, te.encode(msg));
  const jwt = await jwtVapid(v.llave, s.endpoint, v.sub);
  return {
    url: s.endpoint,
    init: {
      method: "POST",
      headers: {
        "TTL": String(v.ttl ?? 900),
        "Urgency": "high",
        "Content-Encoding": "aes128gcm",
        "Content-Type": "application/octet-stream",
        "Authorization": "vapid t=" + jwt + ", k=" + v.pub,
      },
      body,
    },
  };
}
