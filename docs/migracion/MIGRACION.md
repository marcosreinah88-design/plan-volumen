# Migrar el Plan de Volumen a una cuenta nueva de Claude

Material de Marcos David Reinah Guzmán. Paquete armado el 7 dic 2026.

Este paquete sirve para mover **el proyecto de Claude** del Plan de Volumen a otra cuenta. La app en sí casi no depende de Claude: vive en GitHub y en tus aparatos.

Archivos de esta carpeta:

| Archivo | Para qué |
|---|---|
| `MIGRACION.md` | Este paso a paso |
| `CONTEXTO-MEMORIA.md` | Reglas y decisiones del proyecto, listas para pegar como instrucciones o memoria del proyecto nuevo |
| `ARTEFACTOS.md` | Artefactos de la cuenta vieja, su link y cómo volver a publicarlos |
| `ARCHIVOS-DEL-PROYECTO.md` | Qué hay en los archivos del proyecto y qué vale la pena subir otra vez |
| `SECRETOS.md` | Nombres de claves y tokens y dónde viven (nunca los valores) |
| `artefacto/` | Copia exacta del artefacto vivo, su manifiesto sha256 y el script para armarlo y republicarlo |
| `scripts-del-proyecto/` | Scripts que solo vivían en los archivos del proyecto de Claude (históricos) |

## Qué depende de la cuenta de Claude y qué no

**No depende de Claude (sigue igual, no hay que mover nada):**

- **La app** en https://marcosreinah88-design.github.io/plan-volumen/ (GitHub Pages, rama `main`, carpeta raíz). La del iPhone (instalada desde Safari) y la de la Mac (Electron, `mac/`) cargan esa URL y se actualizan solas.
- **Tus registros**: viven en cada equipo (iPhone, Mac) y se sincronizan por un **gist secreto cifrado** de tu GitHub (`plan-volumen-datos.cifrado.json` y las fotos en `plan-volumen-fotos-<lunes>.cifrado.json`).
- **Los avisos al celular**: GitHub Actions (`.github/workflows/avisos.yml`) + el secreto `AVISOS_GIST` + cron-job.org.
- **La lectura de la Tanita con IA**: usa tu clave de Google AI Studio, guardada en cada equipo.
- **El repo** `marcosreinah88-design/plan-volumen` (público) con todo el código en `src/`.

**Sí depende de la cuenta de Claude (hay que rehacerlo en la cuenta nueva):**

- **El proyecto** de Claude (chat del proyecto, hilos, coordinador).
- **La memoria del proyecto** (`MEMORY.md` y sus notas). Se reemplaza con `CONTEXTO-MEMORIA.md` + la copia privada que está en tu Mac.
- **Los archivos del proyecto** (`/mnt/project-files`). Ver `ARCHIVOS-DEL-PROYECTO.md`.
- **Los artefactos** (el viejo "Plan de Volumen Marcos" y los documentos de apoyo). Sus links son de la cuenta vieja. Ver `ARTEFACTOS.md`.
- **Lo guardado dentro del artefacto viejo** (sus registros en el almacenamiento del artefacto). Eso se queda en la cuenta vieja: el artefacto nuevo arranca vacío. Tus registros buenos están en la app de GitHub, así que no se pierde nada si ya usas esa.
- **La conexión de GitHub y de tu Mac** con Claude.

## Pasos en la cuenta nueva

### 1. Antes de cerrar la cuenta vieja

1. Abre cada Claude Doc de apoyo (links en `ARTEFACTOS.md`) y usa su menú **Exportar → Markdown o PDF**. Guárdalos en `~/Desktop/migracion-plan-volumen/privado/docs-de-claude/`. Son Docs, no se pueden copiar como código.
2. Revisa que la carpeta `~/Desktop/migracion-plan-volumen/` de tu Mac tenga todo (ver `LEEME.md` de esa carpeta).
3. No borres nada de GitHub: el repo, el gist, los secretos y Pages siguen funcionando sin Claude.

### 2. Crear el proyecto

1. En la cuenta nueva, crea un proyecto (por ejemplo "Plan de Volumen").
2. En las instrucciones del proyecto pega la sección "Instrucciones del proyecto" de `CONTEXTO-MEMORIA.md`.

### 3. Conectar GitHub y el repo

1. Abre https://claude.ai/connect-github e inicia sesión con tu GitHub (`marcosreinah88-design`).
2. Si te lo pide, instala la app de Claude para GitHub y dale acceso al repo `plan-volumen`: https://github.com/apps/claude/installations/select_target
3. En la configuración del proyecto agrega el repo `marcosreinah88-design/plan-volumen`.

### 4. Darle el contexto a Claude

1. Pega el prompt de `~/Desktop/migracion-plan-volumen/PROMPT-CUENTA-NUEVA.md` en el chat del proyecto nuevo.
2. Ese prompt le pide leer este paquete, guardar `CONTEXTO-MEMORIA.md` (y la copia privada) en la memoria del proyecto, revisar los archivos que subas, republicar el artefacto y conectarse a tu Mac y a tu bóveda de Obsidian CASA.

### 5. Volver a subir los archivos del proyecto

Sube a los archivos del proyecto nuevo solo lo imprescindible (lista en `ARCHIVOS-DEL-PROYECTO.md`). Todo está en `~/Desktop/migracion-plan-volumen/`.

### 6. Republicar el artefacto

1. Claude corre `python3 docs/migracion/artefacto/armar_artefacto.py` (versión actual desde `src/`) y publica `docs/migracion/artefacto/dist/plan-volumen-claude.html` como artefacto "Plan de Volumen Marcos".
2. Si quieres exactamente la página vieja, usa `--en-vivo` (verifica el sha256 antes).
3. Anota el link nuevo en `ARTEFACTOS.md`.

### 7. Actualizar los links que dependen del artefacto

El link viejo `https://claude.ai/artifact/Rk2qXH6zwGc8jRwbc142mK` aparece en:

- **App de Medicina** (repo `medicina-udlap-app`): `tools-portadas/src/core.js` → `CROWN_URL` (la corona de la página de Medicina) y `main.js` (reconoce ese link para abrir la app Plan de Volumen). Cambia los dos.
  - Recomendado: que la corona apunte a **https://marcosreinah88-design.github.io/plan-volumen/** en vez de a un artefacto. Esa URL no cambia aunque cambies de cuenta otra vez.
- **Obsidian** (bóveda CASA › Proyectos › GYM › "Ubicaciones de archivos"): fila "Artefacto viejo de Claude".
- **Este paquete** (`ARTEFACTOS.md`).

La app de GitHub (iPhone y Mac) **no** usa el link del artefacto: no hay nada que cambiar ahí.

### 8. Copiar las claves por un canal privado

Lee `SECRETOS.md`. Ninguna clave va en GitHub ni en el proyecto de Claude. Casi todas se quedan donde están (GitHub, tus aparatos). Solo hay que tenerlas a mano en tu gestor de contraseñas.

## Resumen: lo que tienes que hacer a mano

1. Exportar los 3 Claude Docs (Revisión, Plan anti-abandono, Análisis Tanita) a Markdown/PDF antes de dejar la cuenta vieja.
2. Crear el proyecto nuevo y pegar las instrucciones de `CONTEXTO-MEMORIA.md`.
3. Conectar GitHub en https://claude.ai/connect-github y agregar el repo `plan-volumen`.
4. Pegar el prompt de `PROMPT-CUENTA-NUEVA.md`.
5. Subir los archivos imprescindibles de `~/Desktop/migracion-plan-volumen/`.
6. Aprobar el acceso a tu Mac (carpeta `~/Desktop/Personal/CASA` y `~/Desktop/migracion-plan-volumen`) cuando Claude lo pida.
7. Cambiar el link de la corona en `medicina-udlap-app` (`core.js` y `main.js`) al link nuevo o, mejor, a la URL de GitHub Pages.
8. Recordatorio: el token `avisos-cron` de cron-job.org vence el **8 nov 2027**.
