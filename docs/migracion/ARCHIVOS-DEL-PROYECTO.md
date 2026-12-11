# Archivos del proyecto de Claude (project-files)

Inventario del 7 dic 2026, revisado el 10 dic 2026, de la carpeta compartida del proyecto viejo. "Imprescindible" = vale la pena subirlo al proyecto nuevo o guardarlo; todo lo imprescindible ya está copiado en `~/Desktop/migracion-plan-volumen/` de la Mac.

El proyecto viejo mezclaba temas (gym, Medicina, horarios, visión 2027). Aquí se marcan según el Plan de Volumen.

## Imprescindibles

| Archivo | Tamaño | Qué es | En la Mac |
|---|---|---|---|
| `gym/mac/Plan-de-Volumen-Mac-Apple-M.zip` | 115 MB | App de Mac v2 (Electron) para Apple Silicon, ya armada y verificada | `app-mac/` en pedazos de 20 MB, juntado y verificado con sha256 |
| `gym/plan-volumen-respaldo-2026-11-07.json` | 12 KB | Respaldo de tus registros hasta el 7 nov 2026 (datos personales). Se carga en Ajustes → Respaldo | `privado/` |
| `nutricion/calculadora-kcal.html` | 39 KB | Fuente del artefacto "Calculadora GEB y GET" | `privado/artefactos/` (copia del artefacto vivo) |
| `nutricion/resumen-plan-volumen.html` | 20 KB | Fuente del artefacto "Resumen Plan de Volumen" | `privado/artefactos/` |
| `nutricion/dieta-smae-hipertrofia.html` | 62 KB | Fuente del artefacto original "Plan SMAE de volumen" | `privado/artefactos/` |
| `horarios/opcion-1/2/3-con-gym.png` y `opcion-1/2/3-sin-gym.png` | 2.3 MB | Las 3 opciones de horario del semestre de enero 2027, con y sin gym (sin decidir). Sirven para pasar la que elija a la app | `privado/horarios/` |
| Subidas: 2 hojas de la Tanita (jul y nov 2026), PDF de fórmulas de kcal, captura del horario de clases y las 3 capturas originales de las opciones de enero (10 dic 2026) | ~1.7 MB | Originales que usó Claude (datos personales) | `privado/subidas/` |

No hace falta subir a Claude los zips de la Mac ni el respaldo: guárdalos en la Mac. Al proyecto nuevo sube solo lo que vayas a pedirle a Claude que use (por ejemplo los HTML si quieres republicar esos artefactos).

## Prescindibles

| Archivo | Por qué |
|---|---|
| `gym/mac/Plan-de-Volumen-Mac-Intel.zip` (119 MB) | Solo para Mac con Intel; tu Mac es Apple Silicon. Se puede rearmar con `mac/build_mac.js` |
| `gym/app-plan-volumen/` (`app.js`, `app.css`, `app.html`, `diet.js`, `data.json`, `logo.png`, `plan-volumen.html`) | Fuentes viejas (8 nov) del artefacto; el código vigente está en `src/` del repo. `logo.png` también está en `src/logo.png` |
| `gym/app-plan-volumen/build.py`, `build_pwa.py`, `patch_row.py` | Scripts viejos; copiados al repo en `docs/migracion/scripts-del-proyecto/` (sin claves) |
| `gym/casa-gym/*.md` (7 notas) | Copia de tus notas de Obsidian CASA › Proyectos › GYM; el original está en la bóveda |
| `gym/*.png`, `gym/*.gif` (capturas: café, foto del día, medallas, jarra, pantalla de carga, comparación, recomendaciones, galería) | Capturas que se mandaron al entregar cada PR |
| `vision-board/vision-board-2027.png` | Otro tema (Mi 2027) |
| `tutorias/hoja-tutorias-para-anotarse.csv` | Otro tema (tutorías), hoja vacía |
| `uploads/hearth/` (resto, ~70 MB) | Capturas de pantalla de la app y de Medicina, un audio y un zip que se subieron en conversaciones |

## Notas

- Ningún archivo del proyecto trae claves; solo aparecen textos de ayuda de la app ("la clave empieza con…").
- Si en la cuenta nueva necesitas la app de Mac para Intel, Claude puede rearmarla con `node mac/build_mac.js` y los zips oficiales de Electron.
