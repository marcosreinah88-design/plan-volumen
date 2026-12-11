# Artefactos de la cuenta vieja

Revisado el 7 dic 2026 y otra vez el 10 dic 2026 (sin artefactos nuevos). El 11 dic 2026 el proyecto de Claude se movió a la cuenta nueva y se republicó "Plan de Volumen Marcos". Todos los links son de la cuenta vieja: en la cuenta nueva cada artefacto que se republique tendrá un link nuevo. Anótalo en la columna "Link nuevo".

## Del Plan de Volumen

| Artefacto | Tipo | Link viejo (ID) | Fuente | Cómo regenerarlo | Link nuevo |
|---|---|---|---|---|---|
| **Plan de Volumen Marcos** (vigente en Claude) | Página HTML (app) | https://claude.ai/artifact/Rk2qXH6zwGc8jRwbc142mK | Copia exacta: en la Mac, `privado/artefactos/plan-volumen-marcos-en-vivo.html` (fuera del repo). Versión actual: `src/` de este repo | `python3 docs/migracion/artefacto/armar_artefacto.py` y publicar `dist/plan-volumen-claude.html` (ver abajo) | https://claude.ai/artifact/PEDNJaGdVYD6Y4UchwDeB3 (11 dic 2026, versión actual desde `src/`; declara `db` y `user` para guardar) |
| Resumen Plan de Volumen | Página HTML | https://claude.ai/artifact/8MRiEqaoCTPFyz2Zmu1SPT | Copia en la Mac: `privado/artefactos/resumen-plan-volumen.html` (también en archivos del proyecto `nutricion/resumen-plan-volumen.html`) | Publicar el HTML tal cual. Puede estar desactualizado frente a la app | |
| Rutina Brazos 6 Días (original, ya no se edita) | Página HTML | https://claude.ai/artifact/EyaMHErrvhwZsURU6epmkg | Copia en la Mac: `privado/artefactos/rutina-brazos-6-dias.html` | Opcional: solo si quieres el historial | |
| Plan SMAE de volumen (original, ya no se edita) | Página HTML | https://claude.ai/artifact/WkcgNA9p8djNkmg2e8Rhak | Copia en la Mac: `privado/artefactos/plan-smae-volumen.html` (también en archivos del proyecto `nutricion/dieta-smae-hipertrofia.html`) | Opcional | |
| Calculadora GEB y GET | Página HTML | https://claude.ai/artifact/2iJRdA88WsdWfUQtGBkpf9 | Copia en la Mac: `privado/artefactos/calculadora-geb-get.html` (archivos del proyecto `nutricion/calculadora-kcal.html`) | Publicar el HTML tal cual | |
| Revisión de tu rutina y dieta | Claude Doc | https://claude.ai/artifact/57xKFGHyso7QN54FAEyfPA | Exportado (PDF y Word) en la Mac: `privado/docs-de-claude/` | En la nueva, pedirle a Claude que cree un Doc con ese texto | |
| Plan anti-abandono: gym y dieta | Claude Doc | https://claude.ai/artifact/Msr2xrUVmVwiedsQ6XuGB8 | Exportado (PDF y Word) en la Mac: `privado/docs-de-claude/`; reglas en `CONTEXTO-MEMORIA.md` §5 | Igual que el anterior | |
| Análisis de composición corporal (Tanita, jul 2026) | Claude Doc | https://claude.ai/artifact/Qt5NCCqwu3KDPucHeUfEfz | Exportado (PDF) en la Mac: `privado/docs-de-claude/` (datos personales) | Igual que el anterior; guardarlo solo en privado | |

## De otros temas del mismo proyecto (Medicina, docencia, personal)

No son del Plan de Volumen. Si ya los moviste con el proyecto de Medicina, ignóralos.

| Artefacto | Link viejo |
|---|---|
| Anatomía II · Digestivo | https://claude.ai/artifact/WfsdWkcRdAGL8kZNrKTZYP |
| Triage en urgencias | https://claude.ai/artifact/ACfcRZdwGLc7LYse2Zs7kD |
| Triage: qué es y cómo se realiza (presentación) | https://claude.ai/artifact/H36bewZXwYknzuLXwAtqmx |
| Soporte Vital Básico · AHA 2025 | https://claude.ai/artifact/YXFdDwDrdwQ8iYtGm88Wkn |
| Masterclass: Signos vitales y triadas | https://claude.ai/artifact/49kv2RrEqaF9QxrytUH8K7 |
| Signos vitales y triadas | https://claude.ai/artifact/HSLXQSnhdSMCLPpiUuB1Sq |
| Mi 2027 | https://claude.ai/artifact/LNhdPUTNbmRV2HaezKLkEs |

## Republicar "Plan de Volumen Marcos"

Hay dos opciones; la recomendada es la primera.

1. **Versión actual desde el repo (recomendada).** Incluye todo lo fusionado después de la copia vieja (vacaciones, modo casa, etc.). Mismo código que la app de GitHub, en modo Claude (`PWA=false`: guarda en el almacenamiento del artefacto, sin respaldo, sin sincronización por gist, sin IA de la Tanita).
   ```
   python3 docs/migracion/artefacto/armar_artefacto.py
   ```
   Publicar `docs/migracion/artefacto/dist/plan-volumen-claude.html` como artefacto nuevo con título "Plan de Volumen Marcos".
2. **Copia exacta de la página vieja** (versión `1794250562-1a94`, última edición 7 nov 2026, anterior a la app de GitHub):
   ```
   python3 docs/migracion/artefacto/armar_artefacto.py --verificar
   python3 docs/migracion/artefacto/armar_artefacto.py --en-vivo
   ```
   El primer comando revisa el sha256 contra `artefacto/MANIFIESTO.sha256`.

Notas:

- El artefacto nuevo **arranca vacío**: los registros del viejo se quedan en la cuenta vieja y la versión de Claude no tiene "Cargar respaldo". Tus registros buenos están en la app de GitHub (iPhone, Mac y gist).
- El artefacto viejo es **público** (cualquiera con el link lo ve). En la cuenta nueva el artefacto empieza privado; compártelo solo si lo necesitas para la corona de Medicina.
- La página servida por Claude trae unas líneas de arranque del visor (`<!doctype html>… <style>:root{color-scheme…}</style></head><body>`) antes del contenido de `src/app.html`; por eso la copia exacta no es idéntica a lo que arma `build.py`.

## Links que dependen del artefacto

Si el link cambia, actualizar:

| Dónde | Qué cambiar |
|---|---|
| Repo `medicina-udlap-app` (corona) | Ya no depende: PR #114 la manda a GitHub Pages |
| Obsidian CASA › Proyectos › GYM › "Ubicaciones de archivos" | Fila "Artefacto viejo de Claude" |
| Este archivo | Columna "Link nuevo" |

La corona de Medicina ya usa **https://marcosreinah88-design.github.io/plan-volumen/** (PR #114 de `medicina-udlap-app`), así que cambiar el link del artefacto ya no la afecta.
