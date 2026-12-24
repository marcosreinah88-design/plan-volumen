# Supabase: nutriólogo IA (fase 2, paso 8)

Lo que vive en el proyecto de Supabase de la app. El nutriólogo IA solo guarda un id anónimo por equipo, la fecha y cuántas
revisiones usó. Amigos, avisos y cuentas guardan lo que dice su sección de abajo.

| Archivo | Dónde va |
|---|---|
| `sql/nutriologo.sql` | SQL Editor → New query → pegar → Run (una vez; se puede repetir sin romper nada) |
| `functions/borrar-datos/index.ts` | Se despliega sola con la acción (fase 3: botón "Borrar mis datos", borra uso_ia y el usuario anónimo) |
| `sql/avisos.sql` | SQL Editor → correr DESPUÉS de `nutriologo.sql` (avisos para todos: tablas, reloj cada 10 s, limpieza) |
| `sql/amigos.sql` | SQL Editor → correr DESPUÉS de `nutriologo.sql` (Amigos: perfiles, amistades, publicaciones, fotos, reacciones) |
| `sql/amigos2.sql` | SQL Editor → correr DESPUÉS de `amigos.sql` (19 dic: historias de 24 h, me gusta, perfiles de amigos). Se puede correr más de una vez |
| `sql/juntos.sql` | SQL Editor → correr DESPUÉS de `amigos2.sql` (19 dic: Entrenar juntos, dos amigos con la misma rutina en vivo). Se puede correr más de una vez |
| `sql/cuentas.sql` | SQL Editor → correr DESPUÉS de `juntos.sql` (24 dic: cuentas con respaldo cifrado). Se puede correr más de una vez. Correrlo ANTES de prender la cuenta (`CTA_ON` en `src/legal.js`) |
| `functions/avisos/` | Se despliega sola con la acción (avisos al celular: GET da la llave pública, POST lo llama el reloj) |
| `functions/nutriologo/index.ts` | Edge Functions → Deploy a new function → Via Editor, nombre `nutriologo` → pegar → Deploy function |

## Pasos (una sola vez)
1. **Authentication → Sign In / Providers**: "Allow anonymous sign-ins" encendido.
2. **Edge Functions → Secrets**: `GEMINI_API_KEY` = clave de AI Studio (proyecto aparte del de la Tanita).
   Opcional: `GEMINI_MODELOS` = modelos separados por coma si Google cambia los nombres (por defecto
   `gemini-3.5-flash-lite, gemini-3.1-flash-lite, gemini-flash-lite-latest`: los Flash-Lite gratis tienen más cupo al día).
3. **SQL Editor**: correr `sql/nutriologo.sql`.
4. **Edge Functions**: crear `nutriologo` con `functions/nutriologo/index.ts`. En los ajustes de la función, apagar
   "Verify JWT" / "Enforce JWT verification": la función revisa la sesión ella misma (`auth.getUser`), y así funciona
   con las llaves nuevas de Supabase.
5. `src/nube.js`: Project URL y publishable key (pública por diseño). `build.py` mete la URL en la CSP.

## Cambiar la función después
Editar `functions/nutriologo/index.ts` en el repo (PR). Al fusionar, la acción `.github/workflows/supabase-funciones.yml` la despliega sola (necesita el secreto `SUPABASE_ACCESS_TOKEN` en GitHub). Si la acción falla, se puede pegar a mano en el editor de Supabase → Deploy updates. También se corre a mano en GitHub → Actions → "Desplegar funciones de Supabase" → Run workflow.
Supabase no guarda versiones: la del repo es la buena.

## Límites
- 3 revisiones por persona al día y 400 en total (`LIM_USUARIO`, `LIM_DIA` en index.ts), debajo del cupo gratis de Gemini.
- Si la IA falla, la vez no cuenta. Si se acaba el cupo, la app sigue igual sin IA.
- Proyecto Free de Supabase: se pausa tras ~1 semana sin uso (llega correo antes). Se reactiva desde el dashboard.

## Amigos (18 dic 2026)
Una sola vez: SQL Editor → correr otra vez `sql/nutriologo.sql` (la limpieza ya respeta a quien está en Amigos) y luego
`sql/amigos.sql`. No hay función nueva que desplegar: la app llama las funciones SQL `amg_*` con su sesión anónima.
Qué guarda la nube: perfil (nombre, @usuario, color), amistades, publicaciones que la persona decide hacer (entreno y foto si la
incluye) y reacciones. Fotos 30 días, publicaciones 90.

19 dic 2026: correr `sql/amigos2.sql` una vez (después de `amigos.sql`). Agrega el me gusta (las reacciones viejas se recorren +1),
historias de 24 h con quién las vio, y ver el perfil de un amigo. Si se corre otra vez no cambia nada. Se borra con "Salir de Amigos" o con "Borrar mis datos".
Espacio: plan gratis (500 MB de base). Una foto pesa ≤ 300 KB y se borra a los 30 días.

## Avisos al celular para todos (18 dic 2026)
Una sola vez, en este orden:
1. GitHub → Actions → **"Crear llaves de avisos"** → Run workflow. Crea las llaves VAPID y las guarda directo en
   Supabase (Edge Functions → Secrets: `AVISOS_VAPID_PRIV`, `AVISOS_VAPID_PUB`). La privada no la ve nadie.
2. SQL Editor: correr otra vez `sql/nutriologo.sql` (la limpieza ya respeta a quien tiene avisos) y luego `sql/avisos.sql`.
   Crea las tablas, la contraseña del reloj en Vault (la base la inventa sola) y el reloj (Integrations → Cron: "avisos"
   cada 10 s y "avisos-limpieza" diario). Si el reloj de 10 s marca error, cambiar `'10 seconds'` por `'* * * * *'`.
3. Al fusionar el PR, la acción despliega la función `avisos`.
Qué guarda la nube: suscripción push + hora y código de cada aviso (el texto se queda en el celular). Se borra al mandarse,
con "Apagar avisos", con "Borrar mis datos" o tras 30 días sin abrir la app.
Gasto: el reloj solo llama a la función cuando toca algún aviso (plan gratis: 500 000 llamadas al mes).

## Cuentas con respaldo (24 dic 2026)
**Están apagadas** hasta que se corra este SQL. Orden para prenderlas: 1) correr el SQL, 2) en `src/legal.js` poner `CTA_ON=true`,
`LEGAL_V` nueva y `LEGAL_F` con la fecha, 3) `python3 build.py` y PR.
Una sola vez: SQL Editor → correr `sql/cuentas.sql`. Con eso ya sirven Face ID o huella y usuario + contraseña. No hay función nueva.
Qué guarda la nube: usuario (inventado o al azar), respaldo cifrado en el equipo (AES-256), sus llaves, huellas para comprobar cada forma
de entrar, constancia del consentimiento y última vez de uso. Nadie más puede abrir el
respaldo, tampoco quien administra la base. De Google o Microsoft solo queda la huella de su número de cuenta: el correo, nombre y foto
se borran al entrar.

### Google (opcional, gratis)
1. [Google Auth Platform](https://console.cloud.google.com/auth): proyecto nuevo, nombre de la app y correo de contacto. Audience: External,
   y luego "Publish app" (solo se piden correo y perfil, que no necesitan revisión de Google).
2. Data Access: agregar `openid`. Clients → Create client → Web application. Authorized JavaScript origins:
   `https://marcosreinah88-design.github.io`. Authorized redirect URIs: `https://vdfcqfgnxuphcpaesizf.supabase.co/auth/v1/callback`.
3. Supabase → Authentication → Sign In / Providers → Google: prender y pegar Client ID y Client Secret (el secreto SOLO va ahí).
4. Supabase → Authentication → URL Configuration → Redirect URLs: agregar `https://marcosreinah88-design.github.io/plan-volumen/`.
5. Supabase → Authentication → Audit Logs: apagar "Write audit logs to the database". Si no, la base puede quedarse con los correos.
6. `CTA_EXT=["google"]` en `src/legal.js`, `LEGAL_V` y `LEGAL_F` nuevas, build y PR.

### Microsoft (opcional; no cobra, pero pide tarjeta)
Registrar la app pide un directorio de Microsoft Entra. Con cuenta personal eso es abrir una cuenta de Azure, que pide tarjeta para
comprobar identidad y puede apartar 1 dólar por un rato. No pasar a "pago por uso".
1. [Entra → App registrations](https://entra.microsoft.com) → New registration. Cuentas: cualquier organización y personales. Redirect URI (Web):
   la misma de Supabase de arriba.
2. Certificates & secrets → New client secret: copiar el **Value**. Vence: anotar la fecha para renovarlo.
3. Manifest: agregar los optional claims `xms_edov` y `email` (así Supabase sabe si el correo está verificado).
4. Supabase → Providers → Azure: pegar Application (client) ID y el secreto. Redirect URLs y Audit Logs: igual que con Google.
5. `CTA_EXT=["google","azure"]`, `LEGAL_V` y `LEGAL_F` nuevas, build y PR.

**No se puede restablecer una contraseña desde aquí**: si alguien pierde todas sus formas de entrar, lo único posible es borrar su cuenta
(`delete from public.cta_cuenta where usuario = '...';`).
Espacio: máximo 3 MB por respaldo y no se crean cuentas nuevas si la tabla pasa de 300 MB. El plan Free no trae copias de seguridad:
si se pierde la base, cada equipo conserva sus registros y los vuelve a subir al crear otra cuenta.
