# Claves, tokens y secretos (solo nombres)

Este repo es público. Aquí **nunca** van valores: solo qué existe, dónde vive y si se mueve con la migración. Los valores se guardan en tu gestor de contraseñas (o Notas con candado) y se pasan solo por un canal privado.

| Nombre | Qué es | Dónde vive | ¿Se mueve con la migración? |
|---|---|---|---|
| Clave de GitHub de la app ("sincronizar") | Clave clásica de GitHub con **solo** el permiso `gist`. Sincroniza tus registros y fotos y deriva la llave de cifrado | iPhone: almacenamiento de la app (`pvmgh:tok`). Mac: Llavero de macOS (app Electron, `safeStorage`). Tu gestor de contraseñas | **No.** No depende de Claude. Si la cambias, la app ya no puede abrir el gist cifrado y te ofrece "Reemplazar" |
| Gist secreto de sincronización | Gist de tu GitHub con `plan-volumen-datos.cifrado.json`, `plan-volumen-fotos-<lunes>.cifrado.json` (los archivos de avisos viejos se borran solos desde el 18 dic 2026) | Tu cuenta de GitHub | **No** |
| Llaves VAPID de avisos (`AVISOS_VAPID_PRIV`, `AVISOS_VAPID_PUB`) | Las crea la acción "Crear llaves de avisos" (dic 2026) | Supabase → Edge Functions → Secrets | **No.** Viven en Supabase |
| `SUPABASE_ACCESS_TOKEN` | Token de Supabase para desplegar funciones y crear las llaves | GitHub → repo → Settings → Secrets and variables → Actions | **No** |
| Clave de Google AI Studio (Gemini) | Clave gratis para leer la hoja de la Tanita | Cada equipo (`pvmgem:key`), no se sincroniza. Se cambia en Ajustes → IA para la Tanita. aistudio.google.com/apikey | **No** |
| Cuenta de GitHub (2FA y códigos de recuperación) | Acceso al repo, Pages, Actions y gist | Tu gestor de contraseñas | **No.** Solo reconectas GitHub a la cuenta nueva de Claude en https://claude.ai/connect-github |
| Conexión GitHub ↔ Claude | App de Claude para GitHub | GitHub → Settings → Applications | **Se rehace** en la cuenta nueva (no es una clave que copies) |
| Acceso de Claude a tu Mac | Permiso del Claude de escritorio a carpetas | App de Claude en la Mac | **Se rehace** en la cuenta nueva |

## Qué hacer

- Nada de esto se copia a Claude ni al repo.
- Ten a mano en tu gestor: la clave de GitHub de la app, la clave de AI Studio y el acceso a Supabase.
- En la Mac, `~/Desktop/migracion-plan-volumen/claves/LEEME-CLAVES.md` repite esta lista con el lugar exacto de cada una, **sin valores**. Si quieres guardar valores ahí, hazlo tú y no subas esa carpeta a ningún lado.
- Si pierdes un equipo: borra la clave de GitHub de la app en GitHub (Settings → Developer settings → Personal access tokens), crea otra y pégala en tus equipos (los datos del gist se vuelven a cifrar con la nueva al tocar "Reemplazar" desde un equipo con tus datos).
