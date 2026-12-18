// Prueba del Web Push propio (supabase/functions/avisos/webpush.ts) sin red.
// Correr: (cd avisos && npm ci --ignore-scripts) && node --experimental-strip-types tests/avisos-webpush.test.mjs
// Descifra con http_ece (la librería que usa web-push) como lo haría el celular y revisa la firma VAPID con node:crypto.
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { cifrar, llaveVapid, jwtVapid, peticion, b64u, unb64u } from '../supabase/functions/avisos/webpush.ts';
const req = createRequire(new URL('../avisos/package.json', import.meta.url));
const ece = req('http_ece');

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
const pub = b64u(v.getPublicKey()), priv = b64u(v.getPrivateKey());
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

// 4) igual que web-push: su propio cifrado y el nuestro dan mensajes que el mismo celular abre
const wp = req('web-push');
const det = wp.generateRequestDetails({ endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } }, 'hola', { vapidDetails: { subject: 'mailto:a@b.c', publicKey: pub, privateKey: priv } });
assert.equal(ece.decrypt(det.body, { version: 'aes128gcm', privateKey: ua, authSecret: auth }).toString(), 'hola');
console.log('avisos-webpush: todo bien');
