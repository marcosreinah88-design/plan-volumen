# Supabase: nutriólogo IA (fase 2, paso 8)

Lo que vive en el proyecto de Supabase de la app. Nada de esto guarda datos personales: solo un id anónimo por equipo,
la fecha y cuántas revisiones usó.

| Archivo | Dónde va |
|---|---|
| `sql/nutriologo.sql` | SQL Editor → New query → pegar → Run (una vez; se puede repetir sin romper nada) |
| `functions/borrar-datos/index.ts` | Se despliega sola con la acción (fase 3: botón "Borrar mis datos", borra uso_ia y el usuario anónimo) |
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
