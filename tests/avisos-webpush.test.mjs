// Prueba del Web Push propio (supabase/functions/avisos/webpush.ts) sin red.
// Correr: node --experimental-strip-types tests/avisos-webpush.test.mjs (sin dependencias).
// Descifra como lo haría el celular (RFC 8291, escrito aquí aparte con node:crypto, no con WebCrypto) y revisa la firma
// VAPID con node:crypto. El 18 dic 2026 también se comprobó contra http_ece/web-push 3.6.7 (misma salida).
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { cifrar, llaveVapid, jwtVapid, peticion, b64u, unb64u } from '../supabase/functions/avisos/webpush.ts';
// descifrado del lado del celular (RFC 8291 + RFC 8188), independiente del código que se prueba
const hk = (salt, ikm, info, n) => Buffer.from(crypto.hkdfSync('sha256', ikm, salt, info, n));
const ece = { decrypt(buf, { privateKey, authSecret }) {
  const salt = buf.subarray(0, 16), idlen = buf[20], asPub = buf.subarray(21, 21 + idlen), ct = buf.subarray(21 + idlen);
  const uaPub = privateKey.getPublicKey(), ecdh = privateKey.computeSecret(asPub);
  const ikm = hk(authSecret, ecdh, Buffer.concat([Buffer.from('WebPush: info\0'), uaPub, asPub]), 32);
  const cek = hk(salt, ikm, Buffer.from('Content-Encoding: aes128gcm\0'), 16), nonce = hk(salt, ikm, Buffer.from('Content-Encoding: nonce\0'), 12);
  const d = crypto.createDecipheriv('aes-128-gcm', cek, nonce); d.setAuthTag(ct.subarray(ct.length - 16));
  const pt = Buffer.concat([d.update(ct.subarray(0, ct.length - 16)), d.final()]);
  let i = pt.length - 1; while (pt[i] === 0) i--; if (pt[i] !== 2) throw new Error('relleno'); return pt.subarray(0, i);
} };

// "celular": llaves como las de pushManager.subscribe()
const ua = crypto.createECDH('prime256v1'); ua.generateKeys();
const auth = crypto.randomBytes(16);
const sub = { endpoint: 'https://web.push.apple.com/QGxyz', p256dh: b64u(ua.getPublicKey()), auth: b64u(auth) };

// 1) cifrado: el celular lo abre
for (const msg of ['{"k":"abc12345"}', 'x'.repeat(3000), '']) {
  const ct = await cifrar(sub.p256dh, sub.auth, new TextEncoder().encode(msg));
  const pt = ece.decrypt(Buffer.from(ct), { version: 'aes128gcm', privateKey: ua, authSecret: auth });
  assert.equal(pt.toString(), msg);
}
await assert.rejects(cifrar('abc', sub.auth, new Uint8Array(1)));

// 2) VAPID: llave como la crea la acción (d + punto público), firma válida ES256
const v = crypto.createECDH('prime256v1'); v.generateKeys();
// getPrivateKey() quita los ceros del principio: 1 de cada 256 llaves salía de 31 bytes y la prueba fallaba al azar.
// La "d" de una llave P-256 siempre mide 32 bytes, así que se rellena con ceros a la izquierda.
const dRaw = v.getPrivateKey(), d32 = Buffer.concat([Buffer.alloc(32 - dRaw.length), dRaw]);
const pub = b64u(v.getPublicKey()), priv = b64u(d32);
const llave = await llaveVapid(priv, pub);
const t0 = Date.UTC(2026, 11, 18, 12);
const jwt = await jwtVapid(llave, sub.endpoint, 'https://marcosreinah88-design.github.io/plan-volumen/', t0);
const [h, c, s] = jwt.split('.');
assert.deepEqual(JSON.parse(Buffer.from(h, 'base64url')), { typ: 'JWT', alg: 'ES256' });
const cl = JSON.parse(Buffer.from(c, 'base64url'));
assert.equal(cl.aud, 'https://web.push.apple.com');
assert.equal(cl.exp, t0 / 1000 + 12 * 3600);
assert.ok(cl.sub.startsWith('https://'));
const jwk = { kty: 'EC', crv: 'P-256', x: b64u(v.getPublicKey().subarray(1, 33)), y: b64u(v.getPublicKey().subarray(33)) };
const ok = crypto.verify('sha256', Buffer.from(h + '.' + c), { key: crypto.createPublicKey({ key: jwk, format: 'jwk' }), dsaEncoding: 'ieee-p1363' }, Buffer.from(s, 'base64url'));
assert.ok(ok, 'firma VAPID inválida');
await assert.rejects(llaveVapid(priv, b64u(unb64u(pub).slice(1))));

// 3) petición completa
const p = await peticion(sub, '{"k":"abc12345"}', { llave, pub, sub: 'https://marcosreinah88-design.github.io/plan-volumen/' });
assert.equal(p.url, sub.endpoint);
assert.equal(p.init.headers['Content-Encoding'], 'aes128gcm');
assert.equal(p.init.headers.TTL, '900');
assert.match(p.init.headers.Authorization, /^vapid t=[\w-]+\.[\w-]+\.[\w-]+, k=[\w-]{87}$/);
assert.equal(ece.decrypt(Buffer.from(p.init.body), { version: 'aes128gcm', privateKey: ua, authSecret: auth }).toString(), '{"k":"abc12345"}');

console.log('avisos-webpush: todo bien');
