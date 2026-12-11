# Artefacto "Plan de Volumen Marcos"

- `plan-volumen-claude-en-vivo.html` (ya no está en el repo porque trae datos personales; vive en la Mac en `privado/artefactos/plan-volumen-marcos-en-vivo.html`, o la ruta de `PV_EN_VIVO`): copia exacta (byte a byte) del artefacto https://claude.ai/artifact/Rk2qXH6zwGc8jRwbc142mK, versión `1794250562-1a94` (última edición 7 nov 2026), tal como la sirve Claude. Es anterior a la app de GitHub y su código no está en `src/` tal cual.
- `MANIFIESTO.sha256`: huellas para verificar la copia y el script (`python3 armar_artefacto.py --verificar` o `shasum -a 256 -c MANIFIESTO.sha256`).
- `armar_artefacto.py`: arma `dist/plan-volumen-claude.html` desde `src/` (versión actual, modo Claude) o, con `--en-vivo`, desde la copia exacta. `dist/` no se sube al repo.

Cómo republicar: ver `../ARTEFACTOS.md`.
