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
| `sql/amigos3.sql` | SQL Editor → correr DESPUÉS de `amigos2.sql` y luego otra vez `cuentas.sql` (28 dic: foto de perfil). Se puede correr más de una vez, antes o después de publicar la app. Sin este paso la foto no se ofrece |
| `sql/amigos4.sql` | SQL Editor → correr DESPUÉS de `amigos.sql`, `amigos2.sql`, `juntos.sql` y `retos.sql`, y luego otra vez `cuentas.sql` (1 ene 2027: bloquear y reportar). Se puede correr más de una vez. Sin este paso no se ofrece en la app |
| `sql/juntos.sql` | SQL Editor → correr DESPUÉS de `amigos2.sql` (19 dic: Entrenar juntos, dos amigos con la misma rutina en vivo). Se puede correr más de una vez |
| `sql/retos.sql` | SQL Editor → correr DESPUÉS de `juntos.sql` (24 dic: Retos con amigos). Se puede correr más de una vez, antes o después de `cuentas.sql`. Sin este paso la pestaña Retos no sale |
| `sql/cuentas.sql` | SQL Editor → correr DESPUÉS de `juntos.sql` (24 dic: cuentas con respaldo cifrado). Se puede correr más de una vez. Correrlo ANTES de prender la cuenta (`CTA_ON` en `src/legal.js`) |
| `sql/limites.sql` | SQL Editor → correr AL FINAL, después de `cuentas.sql` y `retos.sql` (28 dic: topes contra abuso; que nadie llene la nube). Se puede correr más de una vez |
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
incluye) y reacciones. No caducan: solo las historias (24 horas).

19 dic 2026: correr `sql/amigos2.sql` una vez (después de `amigos.sql`). Agrega el me gusta (las reacciones viejas se recorren +1),
historias de 24 h con quién las vio, y ver el perfil de un amigo. Si se corre otra vez no cambia nada. Se borra con "Salir de Amigos" o con "Borrar mis datos".
Espacio: plan gratis (500 MB de base). Una foto pesa ≤ 300 KB y no caduca: con el tope de 100 MB caben al menos 340 entre todos. Lleno, se publica sin foto.
28 dic 2026: para que solo caduquen las historias hay que volver a correr `nutriologo.sql`, `amigos.sql`, `amigos2.sql` y `retos.sql`, en ese orden.

### Reportes de Amigos (1 ene 2027)
Revisarlos una vez al día si hay gente nueva, y mínimo una vez por semana. No llega aviso: hay que entrar. SQL Editor:
```sql
-- pendientes. motivo: 0 acoso · 1 desnudos · 2 violencia u odio · 3 se hace pasar por alguien · 4 otra cosa
select id, t, alias, tipo, ref, motivo, copia from public.amg_reporte where not atendido order by t;
```
Si no cumple los términos, se borra lo reportado (cambiar el número por el de `ref`): una publicación con
`delete from public.amg_post where id = 123;`, una historia con `delete from public.amg_story where id = 123;`. Después se marca como
visto (número de `id`): `update public.amg_reporte set atendido = true where id = 1;`. Borrar no se puede deshacer.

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
**Prendidas el 27 dic 2026 con Google** (SQL ya corrido). Orden para prenderlas: 1) correr el SQL, 2) en `src/legal.js` poner `CTA_ON=true`,
`LEGAL_V` nueva y `LEGAL_F` con la fecha, 3) `python3 build.py` y PR.
Una sola vez: SQL Editor → correr `sql/cuentas.sql`. Con eso ya sirven Face ID o huella y usuario + contraseña. No hay función nueva.
Qué guarda la nube: usuario (inventado o al azar), respaldo cifrado en el equipo (AES-256), sus llaves, huellas para comprobar cada forma
de entrar, constancia del consentimiento y última vez de uso. Nadie más puede abrir el
respaldo, tampoco quien administra la base. Google y Microsoft no pasan por Supabase: el secreto con el que se entra vive en el Drive o el
OneDrive de cada persona, y no nos llega su correo, su nombre ni su foto. No hay que prender nada en Authentication → Providers.
**Conviene prender Google junto con las cuentas:** es lo que deja entrar a quien cambia de iPhone a Android.

### Google (gratis, sin tarjeta)
1. [Google Cloud](https://console.cloud.google.com): proyecto nuevo → APIs & Services → Library → **Google Drive API** → Enable.
2. [Google Auth Platform](https://console.cloud.google.com/auth): nombre de la app «Plan de Volumen» y correo de contacto. Audience: External,
   y luego **Publish app**. Data Access: agregar solo `https://www.googleapis.com/auth/drive.appdata` (Google lo clasifica como no sensible).
3. Clients → Create client → Web application. Authorized redirect URIs: `https://marcosreinah88-design.github.io/plan-volumen/` (igual, con la
   diagonal final). El Client **secret** no se usa: no copiarlo a ningún lado.
   Para poder publicar, Branding pide los enlaces: página principal `https://marcosreinah88-design.github.io/plan-volumen/`, privacidad
   `…/plan-volumen/aviso.html` y términos `…/plan-volumen/terminos.html` (los arma `build.py`). Sin logo: con logo pide revisión.
4. El Client ID (termina en `.apps.googleusercontent.com`; es público) va en `CTA_ID.google` de `src/legal.js`, con `LEGAL_V` y `LEGAL_F`
   nuevas, build y PR.

### Microsoft (opcional; no cobra, pero pide tarjeta)
Registrar la app pide un directorio de Microsoft Entra. Con cuenta personal eso es abrir una cuenta de Azure, que pide tarjeta para
comprobar identidad y puede apartar 1 dólar por un rato. No pasar a "pago por uso".
1. [Entra → App registrations](https://entra.microsoft.com) → New registration, nombre «Plan de Volumen». Cuentas: solo personales de Microsoft.
   Redirect URI: tipo **Single-page application (SPA)**, `https://marcosreinah88-design.github.io/plan-volumen/`. Sin client secret.
2. API permissions → Microsoft Graph → Delegated → `Files.ReadWrite.AppFolder`.
3. El Application (client) ID va en `CTA_ID.azure` de `src/legal.js`, igual que con Google.

**No borrar ese proyecto de Google ni ese registro de Microsoft, ni cambiar su Client ID:** la carpeta de cada persona está ligada a él, y quien
entra así perdería esa forma de entrar.

**No se puede restablecer una contraseña desde aquí**: si alguien pierde todas sus formas de entrar, lo único posible es borrar su cuenta
(`delete from public.cta_cuenta where usuario = '...';`).
Espacio: máximo 3 MB por respaldo y no se crean cuentas nuevas si la tabla pasa de 300 MB. El plan Free no trae copias de seguridad:
si se pierde la base, cada equipo conserva sus registros y los vuelve a subir al crear otra cuenta.
