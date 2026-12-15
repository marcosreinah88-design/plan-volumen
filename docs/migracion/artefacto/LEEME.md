# Artefacto de Claude

- `armar_artefacto.py`: arma `dist/plan-volumen-claude.html` desde `src/` (versión actual, modo Claude: `PWA=false`, guarda en el almacenamiento del artefacto, sin respaldo, sin sincronización por gist, sin IA de la Tanita). Con `--en-vivo` usa la copia exacta de la página vieja, que vive fuera del repo porque trae datos personales (ruta en `PV_EN_VIVO`).
- `MANIFIESTO.sha256`: huellas para verificar la copia y el script (`python3 armar_artefacto.py --verificar`).
- `dist/` no se sube al repo.

## Republicar

```
python3 docs/migracion/artefacto/armar_artefacto.py
```

Publicar `docs/migracion/artefacto/dist/plan-volumen-claude.html` como artefacto. Arranca vacío: los registros viven en la app de GitHub (iPhone, Mac y gist). La página que sirve Claude agrega unas líneas de arranque del visor, por eso no es idéntica a lo que arma `build.py`.
