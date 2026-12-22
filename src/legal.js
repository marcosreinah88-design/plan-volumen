/* ===== Aviso de privacidad, términos y consentimiento (fase 3 de la app pública, 18 dic 2026)
   Textos aprobados por Marcos el 18 dic 2026 (Doc "Borradores: aviso de privacidad y términos de uso"), redactados contra la
   LFPDPPP (DOF 20 mar 2025): art. 15 (contenido del aviso), art. 16 (aviso simplificado con link al integral), art. 8
   (consentimiento expreso para datos de salud), art. 7 (revocar), arts. 18–19 (seguridad), art. 31 (plazos ARCO).
   - Solo para perfiles de la bienvenida (PF.BV) y para quien está en la bienvenida: para Marcos no aparece nada.
   - Bienvenida, pantalla "Edad": aviso simplificado + 2 casillas sin marcar y obligatorias (términos; consentimiento expreso
     de datos de salud). Al terminar se guarda la constancia en este equipo: pvmui:lg = {v: versión, t: fecha y hora ISO}.
   - Si LEGAL_V cambia, quien ya tiene plan ve la pantalla de nuevo al abrir la app y no sigue sin aceptar (o puede ir a borrar
     sus datos). Cambiar un texto de abajo = subir LEGAL_V.
   - Ajustes → Tus datos → "Aviso de privacidad y términos": leer ambos y ver cuándo se aceptaron.
   - 2026-12-18d (pedido de Marcos): deportes (deportes.js) y ubicación del GPS (gps.js) en el aviso y en los términos.
   - 2026-12-18e (pedido de Marcos): Amigos (amigos.js, supabase/sql/amigos.sql) en el aviso y en los términos.
   - 2026-12-19a (pedido de Marcos): Amigos como pestaña: historias de 24 h, me gusta, quién vio tu historia y copiar rutinas (amigos2.sql).
   - 2026-12-19b (pedido de Marcos): Entrenar juntos (juntos.js, supabase/sql/juntos.sql).
   - 2026-12-22a (pedido de Marcos): la app es de cualquier deporte; rutina de yoga (yoga.js): nivel, posturas y zonas que cuidas.
   - 2026-12-22b (pedido de Marcos): plan de correr (correr.js): nivel, lo que buscas y tramos de cada carrera.
   - 2026-12-22c (pedido de Marcos): natación (natacion.js). El texto quedó general ("en los deportes con plan") para que sirva a los que siguen.
   - 2026-12-22d (pedido de Marcos): bici (bici.js) también usa el GPS desde Entreno.
   - 2026-12-22e (aprobado por Marcos en tarjeta el 22 dic): la casilla de salud menciona la copia cifrada en GitHub si sincronizas; coma y sujeto que faltaban en Amigos; fecha de actualización al día. ===== */
var LEGAL_V="2026-12-22e",LGK="pvmui:lg";
var LEGAL_RESP="Marcos David Reinah Guzmán",LEGAL_DOM="Acceso a Periférico núm. 23, edificio 1224, San Andrés Cholula, Puebla, México",LEGAL_MAIL="campamentohippie@gmail.com";
function lgMail(){return '<a href="mailto:'+LEGAL_MAIL+'">'+LEGAL_MAIL+'</a>';}
var LEGAL_CORTO=function(){return '<p class="small">'+LEGAL_RESP+', con domicilio para notificaciones en '+LEGAL_DOM+', es responsable de tus datos en Plan de Volumen. '+
  'Usamos tu edad, sexo, peso, estatura, objetivos, gustos y datos de salud (sensibles: peso, medidas, alergias, molestias, embarazo, enfermedades y cuestionarios de seguridad) '+
  'solo para armar tu rutina y tu plan de comida y cuidarte. También los deportes que anotas y, solo si usas el GPS, tu ubicación mientras grabas, para medir distancia, ritmo y recorrido. Se guardan en este equipo. Si entras a Amigos, las personas que aceptes como amigos ven el nombre y el @usuario que elijas, los entrenos que publiques (rutina, series, pesos y la foto si la incluyes) y tus historias, que duran 24 horas; pueden darles me gusta y copiar tu rutina. Si entrenas junto con un amigo, los dos ven en vivo qué series lleva cada quien. Eso se guarda en la nube. A la nube va solo un identificador anónimo para limitar las revisiones con IA y, si activas los avisos, la hora de cada aviso (sin su texto), '+
  'y a la IA de Google solo tus menús, sin nada que te identifique. No hay publicidad ni venta de datos. Puedes limitar su uso no usando la revisión con IA, los avisos, Amigos ni la sincronización, '+
  'y ver, corregir o borrar todo en Ajustes → Tus datos o en '+lgMail()+'. <button type="button" class="lgl" data-lg="p">Lee el aviso completo</button>.</p>';};
var LEGAL_AVISO=function(){return '<h2>Aviso de privacidad</h2><p class="small muted">Plan de Volumen · Última actualización: 22 de diciembre de 2026</p>'+
  '<h3>1. Quién es responsable de tus datos</h3><p>'+LEGAL_RESP+', persona física, con domicilio para recibir notificaciones en '+LEGAL_DOM+', es responsable del tratamiento de tus datos personales en la app Plan de Volumen. Contacto para todo lo de privacidad: '+lgMail()+'.</p>'+
  '<h3>2. Qué datos usa la app y dónde se guardan</h3><p>La app funciona en tu equipo. Lo que capturas se guarda <b>solo en tu equipo</b> (almacenamiento del navegador) y el responsable no tiene acceso a ello.</p>'+
  '<ul><li><b>Edad</b> (de tu fecha de nacimiento; solo se guarda la edad), sexo, peso y estatura. Peso y estatura son datos de salud (sensibles). En tu equipo.</li>'+
  '<li>Experiencia entrenando, objetivo, días y minutos, lugar, ejercicios y platillos que no quieres, gustos. No sensibles. En tu equipo.</li>'+
  '<li>Registros diarios: peso, entrenos, comidas, agua, café, medidas, composición corporal y fotos. Peso, medidas y fotos son sensibles. En tu equipo.</li>'+
  '<li>Deportes que anotas: cuál, minutos, qué tan duro fue y, según el deporte, metros, kilómetros, si fue partido y su resultado; en yoga, tu nivel, lo que buscas y las posturas que haces; en los demás deportes con plan (como correr o nadar), tu nivel, lo que buscas, cómo entrenas y el tiempo y la distancia de cada tramo. No sensibles (las zonas del cuerpo que cuidas y el embarazo sí lo son y se usan para no darte posturas que las carguen). En tu equipo.</li>'+
  '<li><b>Ubicación (GPS)</b>, solo mientras grabas con el botón de GPS de Hoy → Deportes o de Entreno (correr o bici) y con el permiso que das en tu celular: se usa para medir distancia, tiempo y ritmo, y se guarda el recorrido simplificado con esa sesión. No es un dato sensible para la ley, pero muestra por dónde anduviste, incluido dónde empiezas y terminas (que puede ser tu casa). En tu equipo; no se manda a la nube del responsable ni a nadie más.</li>'+
  '<li>Zonas que te molestan, alergias, embarazo o lactancia. Sensibles. En tu equipo.</li>'+
  '<li>Cuestionarios de seguridad (PAR-Q+), de relación con la comida (SCOFF) y si tienes una enfermedad que requiere dieta. Sensibles. Solo se guarda si contestaste "sí" a alguno, no las respuestas. En tu equipo.</li>'+
  '<li>Identificador anónimo, fecha y número de revisiones con IA. No sensibles. En la nube (Supabase, EE. UU.).</li>'+
  '<li>Si activas los avisos: la suscripción de tu celular (dirección del servicio de notificaciones de Apple o Google y sus llaves públicas) y la hora de cada aviso con un código al azar. El texto del aviso no sale de tu equipo. No sensibles. En la nube (Supabase, EE. UU.).</li>'+
  '<li><b>Si entras a Amigos</b>: el nombre (puede ser un apodo) y el @usuario que eliges, tu color, a quién aceptas como amigo, los me gusta y reacciones que das y quién vio tus historias, las historias que subes (una foto y un texto corto) y los entrenos que <b>tú decides publicar</b>: nombre de la rutina, ejercicios, series y, si lo dejas encendido, pesos, repeticiones, récords y minutos; y la foto del entreno solo si marcas "Incluir la foto". Tus amigos pueden copiar la rutina de una publicación a su app (ejercicios y series, sin tus pesos). La foto puede mostrar tu cuerpo, por eso es sensible y se publica solo cuando tú la incluyes. Si <b>entrenas junto con un amigo</b>: la rutina de esa sesión, qué series llevas, si estás descansando y si ya terminaste y, si tienes encendido mostrar pesos, el peso y las reps de cada serie; solo lo ve esa persona. Nunca se publican tu peso corporal, medidas, composición corporal, comidas, horario ni datos de salud. En la nube (Supabase, EE. UU.).</li>'+
  '<li>Dirección IP y datos técnicos del navegador. En los registros técnicos de GitHub Pages y Supabase, y de Cloudflare cuando se revisa que eres una persona (punto 4).</li></ul>'+
  '<p>No pedimos tu nombre, correo ni teléfono para usar la app. En Amigos eliges cómo te ven (puede ser un apodo).</p>'+
  '<h3>3. Para qué se usan</h3><p>Finalidades necesarias para darte el servicio:</p><ol><li>Armar tu rutina y tu plan de comida con reglas basadas en estudios publicados.</li>'+
  '<li>Cuidarte: no dar rutina sin visto bueno médico si el PAR-Q+ lo pide, no dar plan de comida con ciertas enfermedades y quitar números si el SCOFF lo indica.</li>'+
  '<li>Mostrarte tu avance dentro de la app.</li><li>Llevar tus deportes y, si usas el GPS, medir distancia, tiempo y ritmo y dibujar tu recorrido.</li><li>Revisar tu plan con IA (si tú lo pides) y limitar cuántas revisiones haces al día.</li><li>Mandarte los avisos al celular que activaste (comidas, gym, fin del descanso y otros).</li><li>Si entras a Amigos: mostrar lo que publicas y tus historias a las personas que aceptaste como amigos, mostrarte lo que ellas publican, contar los me gusta y reacciones, y decirte quién vio tus historias.</li></ol>'+
  '<p>No hay finalidades secundarias: no hay publicidad, no se venden datos y no se hacen perfiles de marketing.</p>'+
  '<h3>4. Con quién se comparten</h3><p>En Amigos, lo que publicas y tus historias los ven <b>solo las personas que tú aceptas como amigos</b>, que también ven cuántos me gusta y reacciones tiene cada publicación; esa comunicación la decides tú cada vez que publicas, y puedes borrar una publicación o una historia, quitar a un amigo o salir de Amigos cuando quieras. Cuando entrenas junto con un amigo, tu avance de esa sesión lo ve solo esa persona. No se transfieren datos a terceros para sus propios fines. Para que la app funcione se usan estos proveedores (encargados), que tratan datos solo para dar su servicio:</p>'+
  '<ul><li><b>GitHub (EE. UU.)</b>: aloja la app; recibe tu IP al abrirla.</li><li><b>Supabase (EE. UU., región US-East-1)</b>: guarda el identificador anónimo, el conteo de revisiones y, si activas los avisos, tu suscripción y las horas de tus avisos y, si entras a Amigos, tu perfil, tus amigos, tus publicaciones con su foto, tus historias, quién las vio, tus me gusta y reacciones y las sesiones en que entrenas junto con un amigo.</li>'+
  '<li><b>Cloudflare Turnstile (EE. UU.)</b>: solo la primera vez que usas la revisión con IA o los avisos (al crear tu identificador anónimo). Revisa que seas una persona y no un programa; para eso recibe tu IP y datos técnicos del navegador y del equipo. No recibe nada de tu plan ni de tu salud. Casi siempre no ves nada; a veces sale una casilla.</li>'+
  '<li><b>Servicio de notificaciones de Apple o Google (EE. UU.)</b>: solo si activas los avisos. Recibe un mensaje cifrado con un código, sin el texto del aviso.</li>'+
  '<li><b>Google, API de Gemini (EE. UU.)</b>: solo si pides "Revisar mi plan". Recibe tu objetivo, tus metas del día, tus menús (platillos y gramos) y los alimentos que no van, sin decir por qué. <b>No recibe nada que te identifique</b> (ni nombre, edad, peso ni salud). Se usa el plan gratuito, en el que Google puede usar lo enviado para mejorar sus productos.</li></ul>'+
  '<p>Si tú activas la sincronización con GitHub, tus registros viajan cifrados (AES-256) a un gist secreto <b>de tu propia cuenta</b>, con tu clave. El responsable no tiene acceso. Tus deportes y los recorridos del GPS son parte de esos registros y viajan igual de cifrados.</p>'+
  '<p>Lo que recibe Google no va asociado a ti: no lleva identificador, ni tu IP (lo envía el servidor), ni datos personales. Por eso no es una transferencia de tus datos personales (arts. 35 y 36).</p>'+
  '<h3>5. Cómo limitar el uso de tus datos</h3><ul><li>No usar "Revisar mi plan": así nada de tu plan sale de tu equipo y no se crea el usuario anónimo.</li><li>No activar los avisos al celular (o apagarlos en Ajustes).</li><li>No activar la sincronización con GitHub.</li><li>No entrar a Amigos, o publicar sin pesos y sin foto (lo eliges en Amigos → Perfil → Editar perfil y al publicar).</li><li>No usar el GPS (puedes anotar los kilómetros a mano) o quitarle a la app el permiso de ubicación en los ajustes de tu celular.</li>'+
  '<li>Dejar en blanco lo opcional (gustos, platillos y ejercicios que no quieres, zonas que te molestan).</li><li>Borrar tus datos cuando quieras (punto 8).</li></ul>'+
  '<p>La app no manda publicidad ni comparte tus datos con nadie más, así que no hay listas de exclusión que llenar.</p>'+
  '<h3>6. Tu consentimiento</h3><p>Los datos de salud son datos sensibles (art. 2, fr. VI). Antes de usarlos la app te pide tu <b>consentimiento expreso</b>, marcando una casilla en la bienvenida (art. 8). Sin él no se arma tu plan. Puedes retirarlo cuando quieras borrando tus datos (punto 8).</p>'+
  '<p>Para la ubicación, el permiso lo das tú en tu celular la primera vez que tocas Empezar en el GPS. Puedes quitarlo cuando quieras en los ajustes del celular, y borrar una sesión con su recorrido quitándole la palomita en Hoy → Deportes.</p>'+
  '<p>Como constancia, la app guarda en tu equipo la fecha, la hora y la versión del aviso que aceptaste. Si el aviso cambia, te vuelve a pedir el consentimiento.</p>'+
  '<h3>7. Cuánto tiempo se guardan</h3><ul><li>En tu equipo: hasta que los borres.</li><li>En la nube: el conteo de revisiones, 30 días como máximo; el usuario anónimo se borra solo tras 30 días sin uso.</li><li>Avisos: cada aviso se borra de la nube al mandarse; tu suscripción, al apagar los avisos o tras 30 días sin abrir la app.</li><li>Amigos: las historias, y quién las vio, se borran a las 24 horas; las fotos de las publicaciones a los 30 días y las publicaciones a los 90. Las sesiones de entrenar juntos se borran a las 24 horas. Tu perfil y tus amigos, hasta que salgas de Amigos, borres tus datos o pasen 180 días sin abrir Amigos.</li><li>Registros técnicos de los proveedores: según sus políticas.</li></ul>'+
  '<h3>8. Tus derechos ARCO y cómo borrar tus datos</h3><p>Tienes derecho a <b>acceder</b> a tus datos, <b>rectificarlos</b>, <b>cancelarlos</b> u <b>oponerte</b> a su uso, y a revocar tu consentimiento.</p>'+
  '<ul><li><b>Desde la app</b>: Ajustes → Tus datos. Ahí descargas tu respaldo (acceso), corriges cualquier dato (rectificación) y con <b>Borrar mis datos</b> eliminas todo lo de tu equipo y de la nube (cancelación y revocación). En Amigos → Perfil → Editar perfil puedes salir de Amigos y borrar solo eso.</li>'+
  '<li><b>Por correo</b>: escribe a '+lgMail()+' con tu nombre, qué pides y, si usaste la revisión con IA, que lo hiciste. Como la nube no guarda tu nombre, el borrado más seguro es el botón de la app.</li>'+
  '<li>Plazos: respuesta en máximo 20 días hábiles y, si procede, se cumple en 15 días hábiles más (art. 31).</li></ul>'+
  '<p>Si crees que no se respetan tus derechos, puedes acudir a la Secretaría Anticorrupción y Buen Gobierno.</p>'+
  '<h3>9. Seguridad</h3><p>Conexiones cifradas (HTTPS); la base de datos de la nube bloquea toda lectura desde la app (reglas RLS); las claves del servidor nunca están en la app; la sincronización va cifrada.</p>'+
  '<p>Si hubiera una vulneración de seguridad que afecte de forma importante tus derechos, se te avisará de inmediato dentro de la app y por los medios disponibles, con lo que pasó y qué puedes hacer (art. 19).</p>'+
  '<h3>10. Menores de edad</h3><p>La app es solo para mayores de 18 años. Si la bienvenida detecta una edad menor, no deja continuar.</p>'+
  '<h3>11. Cambios a este aviso</h3><p>Cualquier cambio se avisa dentro de la app, con la fecha de actualización arriba, antes de que aplique.</p>'+
  '<p class="small muted">Ley Federal de Protección de Datos Personales en Posesión de los Particulares (DOF 20 de marzo de 2025).</p>';};
var LEGAL_TERM=function(){return '<h2>Términos de uso</h2><p class="small muted">Plan de Volumen · Última actualización: 22 de diciembre de 2026</p>'+
  '<h3>1. Qué es la app</h3><p>Plan de Volumen es una app gratuita, en prueba cerrada, que arma rutinas de gimnasio, de yoga y de otros deportes y un plan de comida con reglas tomadas de estudios publicados, y te deja llevar otros deportes, con GPS para correr, caminar o andar en bici, y compartir tus entrenos con tus amigos. La ofrece '+LEGAL_RESP+' (contacto: '+lgMail()+'). Al usarla aceptas estos términos y el aviso de privacidad.</p>'+
  '<h3>2. Quién puede usarla</h3><p>Solo personas de 18 años o más. Al usarla declaras que eres mayor de edad y que todo lo que contestas es verdad. Si das datos falsos, el plan puede no ser seguro para ti.</p>'+
  '<h3>3. No es atención médica</h3><ul><li>La app es <b>educativa</b>. No sustituye a un médico, a un nutriólogo con cédula profesional ni a un entrenador. No diagnostica ni trata enfermedades.</li>'+
  '<li>La revisión con IA solo comenta el plan que ya armó la app, citando una fuente. No cambia tus números ni tus elecciones y puede equivocarse.</li><li>Consulta a un profesional antes de empezar si tienes dudas sobre tu salud.</li></ul>'+
  '<p>Usar la app no crea una relación médico-paciente, nutriólogo-paciente ni entrenador-cliente entre tú y el responsable.</p>'+
  '<h3>4. Cuándo la app no te da un plan, o lo limita</h3><ul><li><b>PAR-Q+</b>: si contestas "sí" a alguna pregunta, no hay rutina hasta que marques que tu médico te dio el visto bueno.</li>'+
  '<li><b>Enfermedad que requiere dieta</b> (riñón, diabetes, presión alta, hígado, corazón u otra): no hay plan de comida; lo debe hacer tu médico o un nutriólogo.</li>'+
  '<li><b>Embarazo o lactancia</b>: el plan queda sin déficit y debes revisarlo con tu médico.</li>'+
  '<li><b>Relación con la comida (SCOFF)</b>: si el cuestionario lo indica, el plan va sin calorías ni peso y te damos dónde pedir ayuda (Línea de la Vida, 800 911 2000, gratis, 24 h).</li>'+
  '<li><b>Peso bajo</b> (IMC menor a 18.5): no se ofrece bajar de peso.</li></ul>'+
  '<h3>5. Tu responsabilidad</h3><ul><li>Contesta con la verdad: el plan depende de tus respuestas.</li><li>Entrena con buena técnica y detente si sientes dolor en el pecho, mareo, falta de aire fuera de lo normal o dolor fuerte, y busca atención médica.</li>'+
  '<li>Haces ejercicio y sigues el plan por tu cuenta y bajo tu responsabilidad.</li>'+
  '<li>Si usas el GPS en la calle, pon atención a tu alrededor y al tráfico: no veas la pantalla mientras corres o vas en bici. La distancia, el ritmo y la carga son aproximados.</li></ul>'+
  '<p><b>Aceptas los riesgos.</b> Sabes que hacer ejercicio con pesas y cambiar tu alimentación tienen riesgos, como lesiones musculares o articulares, mareo, baja de azúcar, malestar o, en casos raros, eventos del corazón. Decides hacerlo por tu cuenta y asumes esos riesgos.</p>'+
  '<p><b>Visto bueno médico.</b> Si contestaste "sí" en el PAR-Q+ y marcaste que tu médico te dio el visto bueno, declaras que es verdad.</p>'+
  '<h3>6. Uso permitido</h3><p>No intentes dañar la app ni sus servidores, saltarte los límites de uso de la IA ni usarla para algo distinto de tu propio plan.</p><p><b>Amigos.</b> Lo que publicas y tus historias los ven las personas que aceptas como amigos, y ellas pueden ver o guardar lo que les muestras, darle me gusta y copiar tu rutina a su app. Si entrenan juntos, esa persona ve tu avance de esa sesión. En tus historias ves quién las vio. Publica y sube a tus historias solo tus propios entrenos y fotos tuyas: no subas fotos de otras personas sin su permiso, ni desnudos, ni nada ofensivo, violento o ilegal. No uses el nombre o el @usuario de otra persona para hacerte pasar por ella. El responsable puede borrar publicaciones, historias o perfiles que no cumplan esto. Si alguien te molesta, quítalo de tus amigos y escribe a '+lgMail()+'.</p>'+
  '<h3>7. Disponibilidad</h3><p>Es una prueba gratuita: puede fallar, cambiar o terminar en cualquier momento, y la revisión con IA tiene un límite diario. Tus datos siguen en tu equipo aunque la app cambie; descarga tu respaldo en Ajustes.</p>'+
  '<h3>8. Responsabilidad</h3><p>La app se ofrece gratis y "tal cual", sin garantía de resultados. Hasta donde la ley lo permita, el responsable no responde por lesiones, daños a la salud, resultados distintos a los esperados ni pérdida de datos que vengan del uso de la app, de respuestas falsas o de no consultar a un profesional. Esto no limita la responsabilidad que la ley no permite excluir.</p>'+
  '<h3>9. Cambios</h3><p>Si estos términos cambian, se avisa dentro de la app con la nueva fecha antes de que apliquen y se te pide aceptarlos otra vez. Si no estás de acuerdo, puedes dejar de usar la app y borrar tus datos.</p>'+
  '<h3>10. Ley aplicable</h3><p>Estos términos se rigen por las leyes de México. Cualquier conflicto se resuelve ante los tribunales competentes de Puebla, sin quitarte los derechos que la ley te dé como usuario.</p>'+
  '<h3>11. Si una parte no vale</h3><p>Si una autoridad declara que una parte de estos términos no es válida, el resto sigue vigente.</p>';};

/* constancia del consentimiento */
function lgGet(){try{var o=JSON.parse(localStorage.getItem(LGK)||"null");return o&&typeof o.v==="string"&&typeof o.t==="string"?o:null;}catch(e){return null;}}
function lgSave(){try{localStorage.setItem(LGK,JSON.stringify({v:LEGAL_V,t:new Date().toISOString()}));}catch(e){}}
function lgVigente(){var o=lgGet();return !!(o&&o.v===LEGAL_V);}
/* las 2 casillas (bienvenida y pantalla de re-aceptar). st = {t:bool, p:bool} */
function lgCasillas(st,attr){return LEGAL_CORTO()+
  '<label class="bvc"><input type="checkbox" '+attr+'="t"'+(st.t?' checked':'')+'> <span>Leí y acepto los <button type="button" class="lgl" data-lg="t">Términos de uso</button>. Entiendo que la app es educativa y no sustituye a un médico, nutriólogo ni entrenador.</span></label>'+
  '<label class="bvc"><input type="checkbox" '+attr+'="p"'+(st.p?' checked':'')+'> <span>Doy mi <b>consentimiento expreso</b> para que la app use mis datos de salud (peso, estatura, medidas, alergias, embarazo, molestias, si tengo una enfermedad y cuestionarios) para armar mi plan, como dice el <button type="button" class="lgl" data-lg="p">Aviso de privacidad</button>. Se guardan en este equipo y, si activas la sincronización, cifrados en tu cuenta de GitHub, y puedo borrarlos cuando quiera.</span></label>';}

/* lector de un documento, encima de todo */
function lgEl(){var d=$("lg");if(d)return d;d=document.createElement("div");d.id="lg";d.className="bv lg";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.hidden=true;document.body.appendChild(d);
  d.addEventListener("click",function(e){var t=e.target;
    if(t.closest("[data-lgx]")){lgCierra();return;}
    var g=t.closest("[data-lg]");if(g){e.preventDefault();lgAbre(g.dataset.lg);return;}
    if(t.closest("[data-lgok]")){var st=lgRe.st;if(!st.t||!st.p){var er=$("lgerr");if(er)er.textContent="Marca las dos casillas para seguir.";return;}lgSave();lgRe.on=false;d.hidden=true;document.documentElement.classList.remove("bvon");return;}
    if(t.closest("[data-lgbr]")){lgRe.on=false;d.hidden=true;document.documentElement.classList.remove("bvon");if(typeof show==="function")show("ajustes");return;}});
  d.addEventListener("change",function(e){var t=e.target;if(t.dataset&&t.dataset.lgre){lgRe.st[t.dataset.lgre]=t.checked;}});
  return d;}
var lgRe={on:false,st:{t:false,p:false}};
function lgAbre(k){var d=lgEl();d.setAttribute("aria-label",k==="t"?"Términos de uso":"Aviso de privacidad");
  d.innerHTML='<div class="bvbox lgdoc">'+(k==="t"?LEGAL_TERM():LEGAL_AVISO())+'<div class="bvb"><button type="button" class="btn pri" data-lgx="1">'+(lgRe.on?'Regresar':'Cerrar')+'</button></div></div>';
  d.hidden=false;d.scrollTop=0;document.documentElement.classList.add("bvon");}
function lgCierra(){var d=$("lg");if(!d)return;if(lgRe.on){lgPide();return;}d.hidden=true;if(!$("bv")||$("bv").hidden)document.documentElement.classList.remove("bvon");}
/* si el aviso cambió (o el plan es de antes de este aviso): pedir las casillas otra vez */
function lgPide(){var d=lgEl();lgRe.on=true;d.setAttribute("aria-label","Aviso de privacidad");
  d.innerHTML='<div class="bvbox"><p class="eyebrow">Aviso de privacidad</p><h2>Antes de seguir</h2><p>Actualizamos el aviso de privacidad y los términos. Léelos y acepta para seguir usando tu plan.</p>'+
    lgCasillas(lgRe.st,"data-lgre")+'<div class="bvb"><button type="button" class="btn ghost" data-lgbr="1">No acepto: borrar mis datos</button><button type="button" class="btn pri" data-lgok="1">Aceptar</button></div><p class="small bverr" id="lgerr" role="alert"></p></div>';
  d.hidden=false;d.scrollTop=0;document.documentElement.classList.add("bvon");}
function lgRevisa(){if(typeof PF!=="undefined"&&PF.BV&&!lgVigente())lgPide();}
/* Ajustes → Tus datos */
function lgAjHTML(){if(!(typeof PF!=="undefined"&&PF.BV))return "";var o=lgGet();
  return ajRow("Aviso de privacidad y términos",o?"Aceptados":"",'<p class="small muted">'+(o?'Los aceptaste el '+esc(new Date(o.t).toLocaleString("es-MX",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}))+' (versión '+esc(o.v)+').':'Todavía no los aceptas en este equipo.')+
    ' Dudas o derechos ARCO: '+lgMail()+'.</p><div class="gbtns"><button type="button" class="btn ghost sm" data-lg="p">Aviso de privacidad</button><button type="button" class="btn ghost sm" data-lg="t">Términos de uso</button></div>');}
if(typeof document!=="undefined")(function(){var a=$("v-ajustes");if(a)a.addEventListener("click",function(e){var g=e.target.closest("[data-lg]");if(g)lgAbre(g.dataset.lg);});
  var b=$("bv");if(b)b.addEventListener("click",function(e){var g=e.target.closest("[data-lg]");if(g){e.preventDefault();e.stopPropagation();lgAbre(g.dataset.lg);}},true);})();
if(typeof module!=="undefined")module.exports={LEGAL_V:LEGAL_V};
