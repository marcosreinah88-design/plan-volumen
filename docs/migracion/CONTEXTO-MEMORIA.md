# Contexto y memoria del proyecto Plan de Volumen

Material de Marcos David Reinah Guzmán. Sacado el 7 dic 2026 (actualizado el 10 dic 2026) de la memoria del proyecto de Claude (índice `MEMORY.md` y todas sus notas) y de `CONTEXTO.md` de este repo.

Este archivo es público: no trae medidas corporales, claves ni datos de contacto. Las medidas (Tanita, peso) están en la copia privada `~/Desktop/migracion-plan-volumen/privado/CONTEXTO-MEMORIA-PRIVADO.md` de la Mac. Guarda las dos en la memoria del proyecto nuevo.

---

## Instrucciones del proyecto (para pegar)

> Proyecto personal de Marcos (estudiante de medicina y profesor de anatomía) para su app de gym + dieta "Plan de Volumen".
> - Todo en español, tono directo, sin mayúsculas forzadas.
> - Antes de cualquier pedido del Plan de Volumen, lee `CONTEXTO.md` del repo `marcosreinah88-design/plan-volumen` y la memoria del proyecto.
> - Cada cambio a la app va en `src/`, se corre `python3 build.py`, rama nueva y PR (nunca push directo a `main` salvo que Marcos lo pida). Al fusionar, GitHub Pages publica y la app del iPhone y de la Mac se actualiza sola.
> - Nunca escribas claves, tokens ni contraseñas en el repo (es público), en notas ni en registros.
> - Cambios de rutina o dieta solo con aprobación de Marcos.
> - El contexto completo vive en su bóveda de Obsidian CASA (`~/Desktop/Personal/CASA/`, carpeta `Proyectos/GYM/`). Actualízala al cerrar cada sesión. Nunca uses otra bóveda y nunca toques "Página de medicina" desde este proyecto.

---

## 1. Qué es y dónde vive

- **App** instalable (PWA) en GitHub Pages: https://marcosreinah88-design.github.io/plan-volumen/ — repo público `marcosreinah88-design/plan-volumen`. Se instala en el iPhone desde Safari ("Agregar a pantalla de inicio"). En la Mac es una app Electron (`mac/`) que abre esa URL.
- Código en `src/` (`app.js`, `app.css`, `app.html`, `diet.js`, `data.json`). `python3 build.py` (necesita Pillow) arma `index.html`, `sw.js`, `manifest.webmanifest`, `icons/` y las pantallas de arranque. Nunca editar `index.html` ni `sw.js` a mano.
- Cinco pestañas: Hoy, Entreno, Comida, Progreso, Guía, más Ajustes (engrane).
- El artefacto viejo de Claude ("Plan de Volumen Marcos", `Rk2qXH6zwGc8jRwbc142mK`) fue la primera versión. La versión vigente es la de GitHub. El mismo `src/` arma la versión para Claude con `PWA=false` (ver `ARTEFACTOS.md`).
- Marcos marcó (2026-11-08) que el repo se queda **público**, aunque tenga su horario de clases y su línea base de la Tanita. No volver a proponer hacerlo privado.
- PRs que se fusionan en paralelo y tocan `index.html`/`sw.js`: el segundo necesita `python3 build.py` otra vez.

## 2. Reglas técnicas (de `CONTEXTO.md`)

- Datos que entran (respaldo, GitHub, almacenamiento) pasan por `sanDoc()`; todo campo nuevo se valida ahí. Series `s`: números, `true/false` o vacío; `w`, `ml`, `ss`, `se`, `lt`, `med`, `gc`, `cf`, `rod`, `fin`: solo números.
- Toda conexión externa nueva va en la CSP de `build.py` (hoy: GitHub API, gist.githubusercontent.com, Gemini, Google Fonts). La CSP lleva la huella de cada script; la aserción revisa que sean 3.
- Renombrar un ejercicio conserva su `id` (no partir historial). Cada ejercicio nuevo necesita su fila en `MUSX` (diagrama de músculos, botón "Músculos ⌄").
- Cambio de rutina con fecha: va en `routine9()` o con otra fecha de corte, para no reescribir días pasados. Rutina vigente desde el 9 nov 2026 en `routine9()` + `data.json → nov9`. Variantes por ejercicio en `e.alt` (elección en `cfg.alt`).
- Sincronización: gist secreto cifrado `plan-volumen-datos.cifrado.json` (AES-256-GCM, llave PBKDF2-SHA256 310 000 vueltas derivada de la clave de GitHub). No cambiar el formato sin migración. Gana el doc con `_auth` más nuevo; `mergeDocs`/`mergeDay` juntan. Si no descifra, no se sobrescribe y sale "Reemplazar".
- Sincronización robusta (PR #24): `tFetch` con tiempo límite, vuelta trabada >2 min se reinicia, 403/429 por límite no pide la clave (solo 401), subida tras 5 s sin cambios, fotos cada 90 s, píldora "Sin sincronizar", historial en Ajustes → Sincronización → Historial (`pvmgh:log`). Si vuelve a fallar, pedir captura del historial antes de tocar código.
- Sin internet (service worker): si la red tarda >3 s o regresa una página sin la marca `<!--pv-app-->`, abre la copia guardada. No quitar la marca. Letras de Google en caché `pv-fonts`. Al iPhone el cambio le llega al abrir una vez con buena señal.
- Pantalla de carga (PR #27): `#pvsp` con logo y "Cargando…" + `apple-touch-startup-image` (12 tamaños × claro/oscuro). En la Mac el fondo es el color de la ventana mientras carga.
- Animaciones simples y serias (`vin()`, se apagan con `prefers-reduced-motion`). Excepción pedida por Marcos: el desborde dramático de la jarra.
- Pesos del gym en **lb** (fila `[lb,reps,hecho,kg]`, botón lb/kg por ejercicio); peso corporal en kg (cambiable).
- Textos en español, tono directo.

## 3. Funciones y decisiones (por fecha)

- **Rutina** de 6 días lun–sáb, 1:30–2 h, enfoque brazos/estética. Bloques de 6 semanas desde el lunes 2 nov 2026 con descarga en semanas 6 y 12. Martes se llama "Pull day" (PR #8).
- **Peso sugerido** (`sugFor()`): doble progresión, +5 lb al tope de reps; en descarga, mismo peso.
- **Comparación** al tocar "Entreno completo" contra la misma rutina de la semana pasada (`cmpHTML()`, reglas locales, sin IA). Recomendaciones "qué mejorar" salen al EMPEZAR esa rutina la semana siguiente (`recoHTML()`). Se puede terminar la rutina a medias. El cronómetro se detiene solo al completar todas las series (PR #9, #10).
- **Semanas pasadas** en solo lectura con flechas ‹ › en Hoy y Entreno (PR #14). Días pasados de la semana actual sí se editan.
- **Medallas** bronce/plata/oro (16 × 3) en Progreso → Medallas (PR #16). Umbrales en `MDF`; lo ganado vive solo en el equipo.
- **Café**: contador opcional de tazas ☕ dentro de la tarjeta de Agua (`cf`), solo registro, no cuenta para comidas, rachas ni medallas (PR #17). Se asumió café sin azúcar.
- **Foto del día** opcional al terminar el entreno (PR #21), sin EXIF, en IndexedDB, sincronizada cifrada en gists semanales aparte. Galería en Progreso → Fotos (PR #22).
- **Jarra de agua**: meta 3 000 ml; desborde por el pico al pasarse y dramático con ≥1 000 ml de más (`mega` en `jugSVG()`) (PR #23, #25).
- **Escanear Tanita con IA** (PR #2, #3, #26): Progreso → Cuerpo manda foto/PDF a Gemini (`gemini-3.8-flash`, respaldos `gemini-3.5-flash` y `gemini-flash-latest`; `gemini-2.5-flash` no sirve a cuentas nuevas) con la clave propia de Marcos guardada solo en el equipo. Solo llena el formulario; él confirma. "Cambiar clave" en Ajustes. Cada medición admite nota (hora, condiciones, texto).
- **Rodilla 0–10** en miércoles y sábado (`rod`); `rodReady()` avisa de preguntar al fisio por la sentadilla tras 2+ semanas en 0–1 (PR #8).
- **Resumen de la semana** en Hoy el domingo (y la pasada el lunes).
- **Gimnasio cerrado** (botón en la tarjeta del entreno, `dd.gc`): ese día no cuenta para el gym, la dieta sí.
- **Modo de semana** en Entreno (completo / ocupado / supervivencia), ver sección 5.
- **Avisos push** al iPhone: la app arma 7 días de avisos (comidas, creatina, gym −30 min, medicamento, pésate, dormir) en el gist; los manda GitHub Actions (`avisos.yml`, cada 10 min) y **cron-job.org** lo dispara cada 5 min porque el cron de GitHub casi no corría. Interruptores por tipo en Ajustes.
- **Despertar y dormir** sugeridos por día (`SUE`): lun–jue 5:45/22:00, vie 6:30/23:00, sáb 7:30/23:00, dom 7:30/22:00, con aviso "Dormir" 30 min antes.
- **Vacaciones con fechas** (PR #29, 8 dic 2026): horario aparte en `cfg.vac {i,f}` (por defecto `VAC0` = 8 dic 2026 – 10 ene 2027, último día incluido), editable en Ajustes → Vacaciones con el botón "Ya regresé a la universidad". Dentro de esas fechas `gymT()`, `sueOf()`, `clsOf()` y `hk()` usan `VGYMT`, `VSUE`, `VCLS` y `HRS.VL/VV/VS/VD`; fuera, el horario de la universidad. Siempre leer el horario con esas funciones por fecha, nunca `GYMT[k]`/`SUE[k]` directo. La última noche de vacaciones ya se duerme a la hora de la universidad.
- **Modo casa / otro gym** (PR #30, 8 dic 2026): en vacaciones entrena en otro gym cuyas máquinas pesan distinto. Arriba de cada entreno, "¿Dónde entrenas?" (Gym de la uni / Otro gym (casa)); el día guarda `og` y `cfg.og` es la fecha desde la que los días nuevos salen en casa. Las sesiones de casa no tocan `last`, `best`, la comparación, la "última vez" ni los récords. Equivalencia por ejercicio `ogFactor()` = 1RM est. uni / 1RM est. casa en el cambio de gym más reciente; en casa muestra "En la uni equivale a ≈X lb" y al volver `eqvSug()` sugiere el peso equivalente solo en la primera sesión. Progreso → Ejercicios: "Uni + casa convertida", "Solo casa" y la lista "Equivalencias casa → uni". Los entrenos en casa de antes del PR se marcan a mano con el interruptor (también en semanas pasadas).
- Descartado por Marcos: registro de horas de sueño. No volver a proponerlo salvo que lo pida.
- Pendientes ofrecidos sin respuesta: yogur griego de desayuno; fondos y face pull del viernes de 2 a 3 series; cifrar `avisos.json` y la llave VAPID privada del gist.

## 4. Gym, rutina y rodilla

- **Equipo que NO hay** en su gym: pec deck inverso (deltoide posterior), prensa de piernas, máquina de elevaciones laterales, barra Z (EZ). No meterlos en rutinas.
- **Sí hay**: banco predicador, máquina de crunch (la prefiere), pec deck normal (aperturas de pecho, lunes desde el PR #4).
- Cambios hechos: prensa → peso muerto con barra y extensión de cuádriceps; goblet → hip thrust; elevación de piernas colgado → crunch en máquina (los dos días de pierna); aperturas inversas en polea a una mano (martes); remo con barra → remo con mancuerna a una mano apoyado en banco (no le sale la técnica del remo con barra); press francés del lunes con mancuernas; elevaciones laterales con mancuernas de pie (lun/jue/vie, mismo id); "Curl con barra EZ" se hace con barra recta (nombre igual para no partir historial).
- Viernes: "Dominadas asistidas (máquina o liga)"; si no hay, la tarjeta cambia a jalón al pecho con agarre supino. Prueba sin ayuda en la semana 5 de cada bloque.
- **Rodilla**: días de pierna sin saltos, giros ni zancadas; extensión de cuádriceps solo de 90° a 45°; más femoral y glúteo (peso muerto, rumano, hip thrust, curl femoral sentado). Sentadilla en Smith/hack hasta 90° solo con 2–3 semanas sin molestias y visto bueno del fisio.
- Si un ejercicio no le gusta o no le sale, cámbialo por uno equivalente sin discutir: que disfrute la rutina es parte del plan para no abandonar.
- Revisión de rutina y dieta del 7 nov 2026: aprobados y aplicados desde el 9 nov los puntos 1–4 (pesarse lun/mié/vie en ayunas, cuádriceps 7 series/semana, dominadas asistidas, press francés con mancuernas). Sin aprobar (no aplicar sin que lo pida): subir 10 lb por sesión en peso muerto/rumano/hip thrust; batido fijo el viernes y diario si no sube; cena con 90 g de pollo y 1 tortilla menos.

## 5. Plan anti-abandono

Es su 5.º intento en 6 años de volver al gym. Reglas (úsalas en cualquier ajuste y si dice que faltó o tiene exámenes, sin regaños):

- Tres modos de semana, elegidos el domingo: **completo** (6 días), **ocupado** (4 días: lun Empuje, mar Pull day, mié Pierna A, vie Torso, todo a 2 series) y **supervivencia** (2–3 sesiones de cuerpo completo de 30–40 min a 2 series). La semana cuenta como ganada si cumple el modo.
- Nunca faltar dos veces seguidas; la sesión faltada no se repone.
- Revisión de 5 minutos el domingo antes del batch; tabla si-entonces; protocolo de regreso tras una pausa (≤1 sem mismo peso; 2–3 sem −10 %; ≥4 sem −20 % y 2 semanas en modo ocupado).
- Fotos y medidas cada 4 semanas; Tanita cada 8–12 semanas en ayunas por la mañana, mismas condiciones.

## 6. Dieta

- Basada en el **SMAE** (equivalentes), 4 menús, batch el domingo, lista del súper e intercambios en la pestaña Comida (`diet.js`).
- Objetivo de recomposición/volumen ligero con unas 2 900 kcal y alrededor de 2 g de proteína por kg; subir poco a poco. Cifras exactas y medidas en la copia privada.
- **Gustos**: no le gustan los hotcakes de desayuno, la lechuga ni las hojas, ni el garbanzo. Le gustan plátano, chili, caldos de pollo y atún; prefiere papa y arroz. Poco tiempo para cocinar. Colación del Menú 1: enfrijoladas con queso panela; cenas de atún en croquetas con papa y mozzarella.
- Creatina 5 g y batido opcional **al terminar** cada entreno (domingo: creatina con el desayuno). Agua 3 L.
- Horario de comidas por día en `HRS` de `diet.js` (lun/mié, mar/jue, vie, sáb, dom).

## 7. Horario

- Gym: lunes y miércoles 11:45, martes y jueves 10:15, viernes 10:00, sábado 10:00. Son horas de inicio.
- Clases (otoño 2026): lun/mié temprano y Gastroenterología en la noche; mar/jue Oftalmología, Psiquiatría y Campos Clínicos; viernes da Anfiteatro 13:30–15:00. El detalle está en `CLS` de `app.js`.
- Pendiente de confirmar: si sigue yendo a Honores mar/jue 10:30–12 (choca con el gym; se quitó de la app).
- Tutorías que ofrece (L–V 10–12, mar/jue/vie 16–18) se recalculan si cambian clases o gym.
- Si cambian clases o gym, revisar `GYMT`, `HRS` y `SUE` (y `VGYMT`, `VSUE`, `VCLS` para vacaciones).
- **Vacaciones de invierno 2026** (en su pueblo, sin clases, hasta el 10 ene 2027 por defecto, fecha de regreso sin confirmar): despertar 8:00, gym 10:00 (viernes 17:00), comida familiar 14:00, dormir 23:30; viernes en la mañana y sábado en la tarde ocupados con la familia.
- **Siguiente semestre (enero 2027)**: hay 3 opciones de horario sin decidir, cada una con y sin gym (imágenes en `horarios/` de los archivos del proyecto; en la Mac en `privado/horarios/`). Las tres de lunes a sábado con Salud Pública, Casos Clínicos y Temas Selectos además de las demás materias y 10 h de campos (20 h 10 min de clase por semana). Algunas horas se dedujeron de la cuadrícula y faltan por confirmar: Opción 1 Temas Selectos lun/mié 16:00–17:15; Opción 2 Temas Selectos lun/mié 17:30–18:45; Opción 3 Salud Pública lun/mié 14:30–15:45 y Temas Selectos vie/sáb 7:00–8:15. Ninguna trae salón.
- **En enero**: confirmar la fecha de regreso (Ajustes → Vacaciones), elegir "Gym de la uni" en el primer entreno de vuelta y, cuando elija opción de horario, pasarla a `CLS`, `GYMT`, `HRS` y `SUE` (rama y PR).

## 8. Migración y Medicina

- La corona de la página de Medicina (`medicina-udlap-app`) apunta desde el 6 dic 2026 a https://marcosreinah88-design.github.io/plan-volumen/ (PR #114 de ese repo, firmado y fusionado). Ya no depende del artefacto de Claude. Un cambio a `site/` de Medicina siempre necesita rehacer y firmar `site/manifest.json` + `manifest.sig` con su clave Ed25519, que vive solo en la Mac. Si la Mac no tiene Node, `firmar.py` (Python puro) de `~/Desktop/migracion-plan-volumen/firma-temporal/` firma igual.

## 9. Cosas que saber del entorno de Claude

- El contenedor de Claude no puede bajar imágenes de Wikimedia/Wikipedia/radiopaedia ni jsdelivr; sí GitHub y raw.githubusercontent.com. Imágenes de ejercicios: Free Exercise DB (`yuhonas/free-exercise-db`, dominio público).
- huggingface.co y openaipublic.azureedge.net están bloqueados: no se puede transcribir audio con Whisper en la nube.
- Para escribir en la bóveda CASA de la Mac: pedir acceso a la carpeta `~/Desktop/Personal/CASA` (o usar Remote Control si el acceso directo no conecta). Solo tocar `Proyectos/GYM`; en GYM los enlaces llevan ruta `[[GYM/...]]` porque Medicina tiene notas con los mismos nombres.

## 10. Otros temas que vivían en este mismo proyecto (no son del Plan de Volumen)

- Marcos también es **profesor de anatomía**. Cuando comparte un examen o un mazo de preguntas para material de sus alumnos, es su examen real: preparar a los alumnos para esos temas pero **nunca** poner las preguntas ni respuestas literales en flashcards, modo examen ni en ningún lado; escribir preguntas nuevas equivalentes.
- Una "página" de estudio = artefacto web estilo "Imagenología 5º semestre" (pestañas Resumen / Flashcards / Examen / Tablas rápidas, temas plegables, búsqueda, "Lo domino", pensado para iPhone), no Notion.
- Presentaciones de clase: tipo Slides, en español, notas del orador en cada diapositiva, casos clínicos con respuesta que aparece al hacer clic, diapositiva de fuentes; fuentes mexicanas (NOM, GPC IMSS, SSA) e internacionales.
- Estos temas son del proyecto de Medicina. Si no quedaron en su memoria al migrarlo, cópialos allá; aquí solo quedan como referencia.
