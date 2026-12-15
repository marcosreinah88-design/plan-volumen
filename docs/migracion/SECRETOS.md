# Claves, tokens y secretos (solo nombres)

Este repo es público. Aquí **nunca** van valores: solo qué existe, dónde vive y si se mueve con la migración. Los valores se guardan en tu gestor de contraseñas (o Notas con candado) y se pasan solo por un canal privado.

| Nombre | Qué es | Dónde vive | ¿Se mueve con la migración? |
|---|---|---|---|
| Clave de GitHub de la app ("sincronizar") | Clave clásica de GitHub con **solo** el permiso `gist`. Sincroniza tus registros y fotos y deriva la llave de cifrado | iPhone: almacenamiento de la app (`pvmgh:tok`). Mac: Llavero de macOS (app Electron, `safeStorage`). Tu gestor de contraseñas | **No.** No depende de Claude. Si la cambias, la app ya no puede abrir el gist cifrado y te ofrece "Reemplazar" |
| Gist secreto de sincronización | Gist de tu GitHub con `plan-volumen-datos.cifrado.json`, `plan-volumen-fotos-<lunes>.cifrado.json`, `avisos.json` y `avisos-push.json` | Tu cuenta de GitHub | **No.** Su código (id) se ve en Ajustes → Avisos |
| `AVISOS_GIST` | Secreto de Actions con el id del gist | GitHub → repo `plan-volumen` → Settings → Secrets and variables → Actions | **No** |
| `AVISOS_KEY` | Secreto de Actions con la llave que abre los avisos cifrados (sale de tu clave de GitHub; la app la muestra en Ajustes → Avisos → Mostrar y copiar) | GitHub → repo `plan-volumen` → Settings → Secrets and variables → Actions | **No** (se vuelve a copiar desde la app) |
| `GH_TOKEN` del workflow | Token automático de GitHub Actions (`github.token`) | Lo crea GitHub en cada corrida | **No** (no se guarda en ningún lado) |
| Token fine-grained `avisos-cron` | Solo repo `plan-volumen`, permiso Actions lectura/escritura. Lo usa cron-job.org para disparar `avisos.yml` cada 5 min | cron-job.org (job "Avisos gym") y tu gestor de contraseñas | **No.** Vence el **8 nov 2027**: renovarlo antes y pegarlo en cron-job.org |
| Cuenta de cron-job.org | Usuario y contraseña del servicio | Tu gestor de contraseñas | **No** |
| Llaves VAPID (avisos push) | Par de llaves de web push generadas en el iPhone; la privada y la suscripción están en `avisos-push.json` del gist, cifrado con `AVISOS_KEY` desde dic 2026 | Gist secreto | **No** |
| Clave de Google AI Studio (Gemini) | Clave gratis para leer la hoja de la Tanita | Cada equipo (`pvmgem:key`), no se sincroniza. Se cambia en Ajustes → IA para la Tanita. aistudio.google.com/apikey | **No** |
| Cuenta de GitHub (2FA y códigos de recuperación) | Acceso al repo, Pages, Actions y gist | Tu gestor de contraseñas | **No.** Solo reconectas GitHub a la cuenta nueva de Claude en https://claude.ai/connect-github |
| Conexión GitHub ↔ Claude | App de Claude para GitHub | GitHub → Settings → Applications | **Se rehace** en la cuenta nueva (no es una clave que copies) |
| Acceso de Claude a tu Mac | Permiso del Claude de escritorio a carpetas | App de Claude en la Mac | **Se rehace** en la cuenta nueva |

## Qué hacer

- Nada de esto se copia a Claude ni al repo.
- Ten a mano en tu gestor: la clave de GitHub de la app, el token `avisos-cron`, la clave de AI Studio y el acceso a cron-job.org.
- En la Mac, `~/Desktop/migracion-plan-volumen/claves/LEEME-CLAVES.md` repite esta lista con el lugar exacto de cada una, **sin valores**. Si quieres guardar valores ahí, hazlo tú y no subas esa carpeta a ningún lado.
- Si pierdes un equipo: borra la clave de GitHub de la app en GitHub (Settings → Developer settings → Personal access tokens), crea otra y pégala en tus equipos (los datos del gist se vuelven a cifrar con la nueva al tocar "Reemplazar" desde un equipo con tus datos).
