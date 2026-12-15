# Scripts que solo vivían en los archivos del proyecto de Claude

Copiados el 7 dic 2026 desde `gym/app-plan-volumen/` de los archivos del proyecto viejo. Son históricos: el flujo vigente es `build.py` en la raíz del repo y `docs/migracion/artefacto/armar_artefacto.py`. No traen claves; las rutas `/tmp/claude-0/...` eran del contenedor de Claude y ya no existen.

| Archivo | Qué hacía |
|---|---|
| `build_artefacto_viejo.py` | Armaba `plan-volumen.html` (artefacto de Claude) juntando `app.html`, `app.css`, `app.js`, `diet.js` y `data.json` |
| `build_pwa.py` | Primera versión del armado para GitHub Pages (antes de que existiera el repo) |
| `patch_row.py` | Parche único del 5 nov 2026: cambió "Remo con barra o remo en máquina" del viernes por "Remo con mancuerna a una mano, apoyado en banco" en `data.json` |
