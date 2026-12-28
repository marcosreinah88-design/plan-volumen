/* ===== buscar ajustes (18 dic 2026, pedido de Marcos): barra arriba de Más para encontrar cualquier ajuste sin abrir pantalla por pantalla.
   busL() = lo que se puede encontrar, según el equipo y el perfil (en Claude no hay Avisos ni Tus datos; Borrar y Privacidad solo
   con perfil de la bienvenida). Cada renglón: t título, s qué es, w dónde está, k palabras que la gente usa para buscarlo, ic ícono,
   y a dónde lleva: aj (sección de Ajustes) | v (otra pantalla) | go (función). sel/card = qué resaltar al llegar.
   Busca sin acentos ni mayúsculas; cada palabra que escribes tiene que salir en el título, el lugar o las palabras extra.
   Al tocar un resultado abre esa pantalla, abre el plegable si hace falta, baja hasta el ajuste y lo resalta un momento. */
var BUS={q:""};
function busN(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();}
/* lista → resultados ordenados: primero los que empiezan con lo que escribiste, luego los que lo tienen en el título */
function busFind(L,q){var qn=busN(q);if(!qn)return [];var ws=qn.split(" ");
  var T=typeof LB==="function"?LB:String,T1=typeof LT==="function"?LT:String;   /* en otro idioma se busca en los dos */
  return L.map(function(x,i){var tn=busN(T1(x.t)),hay=[x.t,x.s,x.w,x.k].map(function(s){return busN(T(s||""));}).join(" ");
      if(!ws.every(function(w){return hay.indexOf(w)>=0;}))return null;
      var sc=tn.indexOf(qn)===0||(" "+tn).indexOf(" "+qn)>=0?3:ws.every(function(w){return tn.indexOf(w)>=0;})?2:1;
      return {x:x,sc:sc,i:i};})
    .filter(Boolean).sort(function(a,b){return b.sc-a.sc||a.i-b.i;}).slice(0,8).map(function(r){return r.x;});}
function busL(){
  var pwa=typeof PWA!=="undefined"&&PWA,bv=typeof PF!=="undefined"&&!!PF.BV,pend=typeof bvPendOn==="function"&&bvPendOn();
  var G="Ajustes › General",A="Ajustes › Avisos",D="Ajustes › Tus datos y respaldo",C="Ajustes › Acerca de la app";
  var L=[
    {t:"Tu horario",s:"A qué hora te levantas, duermes y estás ocupado",w:"Amigos",k:"hora horas levantarse despertar dormir sueño clases trabajo ocupado comidas a que hora comer",ic:"clock",go:"hor"},
    {t:"Tus deportes",s:"Natación, fútbol, tenis… y qué días los haces",w:"Más › Tu día",k:"deporte deportes natacion nadar alberca tenis padel basquet basketball baloncesto futbol soccer voleibol correr running bici ciclismo caminar yoga box artes marciales baile escalar actividad otro entrenamiento gps strava recorrido ruta",ic:"ball",go:"dep"},
    {t:"Escanear producto",s:"Anota lo que comiste con su código de barras",w:"Hoy › Productos",k:"escanear escaner codigo barras producto etiqueta comida extra calorias registrar anotar snack antojo",ic:"barras",go:"pr",pr:1},
    {t:"Mis tomas",s:"Medicamentos y suplementos, con aviso",w:"Más › Tu día",k:"medicamento medicamentos medicina pastilla pastillas tratamiento vitamina vitaminas suplemento suplementos creatina omega hierro receta toma recordatorio salud",ic:"cre",go:"tom"},
    {t:"Pausar mi plan",s:"Exámenes, enfermedad o descanso, sin perder tu racha",w:"Más › Tu día",k:"pausa pausar examenes finales enfermo enferma enfermedad gripa lesion lesionado descanso descansar parar racha trabajo no puedo entrenar ya volvi",ic:"moon",go:"pau"},
    {t:"Zonas que cuido",s:"Lo que te duele o molesta al entrenar",w:"Más › Tu día",k:"dolor duele molestia rodilla hombro espalda baja codo muñeca lesion zona cuidar",ic:"heart",go:"zon",zu:1},
    {t:"Cámara de técnica (prueba)",s:"Cuenta tus reps con la cámara",w:"Más › Tu progreso",k:"camara tecnica video contar repeticiones reps recorrido curl sentadilla press forma",ic:"camera",go:"tec",tc:1},
    {t:"Meta de agua",s:"Cuánta agua al día",w:"Hoy › Agua",k:"agua litros ml mililitros hidratacion jarra vasos meta",ic:"gear",go:"agu"},
    {t:"Rutina de yoga",s:"Tu yoga con dibujos y reloj",w:"Entreno",k:"yoga posturas estirar estiramiento flexibilidad equilibrio relajar respiracion nivel",ic:"ball",go:"yog",yo:1},
    {t:"Plan de correr",s:"Tus sesiones con guía, reloj y GPS",w:"Entreno",k:"correr running carrera trotar intervalos series ritmo kilometros caminar plan 5k 10k caminadora",ic:"ball",go:"cor",co:1},
    {t:"Plan de natación",s:"Tus series por metros, estilo y descanso",w:"Entreno",k:"natacion nadar alberca piscina crol dorso pecho mariposa series metros descanso plan estilo",ic:"ball",go:"nat",na:1},
    {t:"Plan de bici",s:"Tus sesiones en la calle o en bici fija",w:"Entreno",k:"bici bicicleta ciclismo pedalear spinning bici fija estatica rodillo ruta intervalos series subidas kilometros plan",ic:"ball",go:"bic",bi:1},
    {t:"Práctica de tu deporte",s:"Fútbol, básquet, voleibol, tenis, pádel o box",w:"Entreno",k:"futbol soccer basquet basketball baloncesto voleibol calentamiento calentar prevenir lesiones tecnica balon practica partido fifa 11 tenis padel raqueta saque box boxeo rounds costal sombra manoplas",ic:"ball",go:"eq",eq:1},
    {t:"Modo viaje",s:"Rutina de 20 min sin aparatos, sin perder tu racha",w:"Hoy",k:"viaje viajar vacaciones hotel playa sin gym fuera casa peso corporal sin aparatos maleta",ic:"sun",go:"vj"},
    {t:"Peso corporal en kg o lb",s:"Cómo ves tu peso",w:G,k:"unidades unidad kilos libras kg lb bascula pesarme",ic:"gear",aj:"General",sel:"[data-ajbw]"},
    {t:"Tema claro u oscuro",s:"Colores de la app",w:G,k:"modo oscuro claro noche apariencia colores color automatico pantalla negro blanco",ic:"gear",aj:"General",sel:"[data-ajth]"},
    {t:"Idioma",s:"Español, inglés, italiano, alemán o francés",w:G,k:"idioma lengua lenguaje traducir traduccion espanol ingles italiano aleman frances language english italiano deutsch sprache francais langue lingua",ic:"gear",aj:"General",sel:".lga"},
    {t:"Sonidos",s:"No, bajos o normales",w:G,k:"sonido volumen ruido silencio silenciar callar efectos apagar audio",ic:"gear",aj:"General",sel:"[data-ajsnd]"},
    {t:"Otro horario por fechas",s:"Vacaciones, otro semestre u otro turno",w:"Más › Tu horario",k:"vacaciones semestre turno temporada fechas viaje universidad escuela regresar clases descanso cambio de horario",ic:"clock",go:"hor",bv:1},
    {t:"Día de cocinar",s:"Qué días y a qué hora cocinas",w:"Comida › Cocinar",k:"cocinar cocina dia hora domingo sabado miercoles martes preparar comida batch meal prep",ic:"meal",go:"coc",gen:1},
    {t:"Vacaciones",nb:1,s:"Fechas en que cambia tu horario",w:G,k:"fechas viaje universidad escuela regresar clases descanso",ic:"gear",aj:"General",sel:"#vacI"},
    {t:"Tu plan",s:"Calorías, proteína y bloque actual",w:G,k:"calorias kcal proteina meta dieta bloque semana",ic:"gear",aj:"General",card:"Tu plan"},
    {t:"Horario del gym",s:"Qué entrenas cada día",w:G,k:"gym entrenar entreno dias rutina hora",ic:"gear",aj:"General",sel:'[data-mk="ajgym"]'}];
  if(pend)L.push({t:"Terminar de configurar",s:"Las preguntas que te faltan para tu plan",w:G,k:"preguntas bienvenida configurar plan pendiente",ic:"gear",aj:"General",sel:"[data-bvsig]"});
  else if(bv&&(typeof actModo!=="function"||actModo()))L.push({t:"Actualizar mi plan",s:"Rehacer tu rutina y tu dieta",w:G,k:"rehacer cambiar rutina dieta plan nuevo preguntas otra vez",ic:"gear",aj:"General",sel:"[data-bvre]"});
  if(bv&&!pend){if(PF.BV.parq!==1)L.push({t:"Generar rutina",s:"La app la arma con tus respuestas",w:"Entreno",k:"generar crear hacer armar rutina nueva ejercicios gym automatica",ic:"gym",go:"crr"},{t:"Hacer mi rutina",s:"Tú eliges días y ejercicios",w:"Entreno",k:"editar crear armar rutina manual propia ejercicios dias",ic:"gym",go:"arr"});
    if(PF.BV.salud!==1)L.push({t:"Generar dieta",s:"La app la arma con tus datos",w:"Comida",k:"generar crear hacer armar dieta nueva menu comida calorias automatica",ic:"meal",go:"crd"},{t:"Hacer mi dieta",s:"Tú eliges cada platillo",w:"Comida",k:"editar crear armar dieta manual propia platillos menu",ic:"meal",go:"ard"});}
  if(pwa){
    L.push({t:"Avisos",s:"Activar, apagar o mandar uno de prueba",w:A,k:"notificaciones notificacion recordatorios alarmas activar apagar prueba no me llegan",ic:"bell",aj:"Avisos",card:"Avisos"});
    (typeof avCats==="function"?avCats():typeof AVCAT!=="undefined"?AVCAT:[]).forEach(function(c){L.push({t:"Aviso: "+c[1],s:c[2],w:A,k:"aviso avisos notificacion recordatorio "+c[1],ic:"bell",aj:"Avisos",sel:'[data-avc="'+c[0]+'"]'});});
    if(typeof ctPuede==="function"&&ctPuede())L.push({t:"Tu cuenta",s:"Respaldo en la nube para cambiar de celular",w:D,k:"cuenta usuario contraseña respaldo nube cambiar de celular entrar sesion recuperar clave perder",ic:"cloud",aj:"Tus datos",card:"Tu cuenta"});
    if(!(typeof ctOn==="function"&&ctOn()))L.push({t:"Sincronización",s:"Ver lo mismo en tu celular y tu computadora",w:D,k:"sincronizar github clave iphone mac celular computadora otro equipo nube conectar desconectar",ic:"cloud",aj:"Tus datos",card:"Sincronización"});
    L.push({t:"Respaldo",s:"Guardar o cargar una copia de tus registros",w:D,k:"copia seguridad guardar cargar archivo icloud exportar importar descargar cambiar de celular",ic:"cloud",aj:"Tus datos",sel:"#pgbk"});
    if(typeof amgOn==="function"&&amgOn())L.push({t:"Amigos",s:"Tu muro, tus amigos y qué publicas",w:"Pestaña Amigos",k:"amigos red social muro publicar compartir publicacion solicitud agregar quitar eliminar seguir foto reacciones historias historia me gusta like perfil copiar rutina instagram",ic:"users",go:"amg"});
    if(bv)L.push({t:"Aviso de privacidad y términos",s:"Lo que aceptaste",w:D,k:"privacidad terminos legal condiciones arco datos personales",ic:"cloud",aj:"Tus datos",card:"Aviso de privacidad y términos"});
    if(typeof brOn==="function"&&brOn())L.push({t:"Borrar mis datos",s:"Borra todo de este equipo y de la nube",w:D,k:"borrar eliminar cuenta todo datos",ic:"cloud",aj:"Tus datos",card:"Borrar mis datos"});
    if(typeof tanIA==="function"&&tanIA())L.push({t:"IA para la Tanita",s:"Tu clave para escanear la hoja",w:C,k:"inteligencia artificial gemini clave escanear tanita bascula hoja",ic:"info",aj:"Acerca",card:"IA para la Tanita"});}
  L.push({t:"Fuentes",s:"De dónde salen la rutina y la dieta",w:C,k:"bibliografia referencias estudios fuentes ciencia",ic:"info",aj:"Acerca",card:"Bibliografía"},
    {t:"Versión y actualizar",s:"Buscar la versión nueva",w:C,k:"version actualizar actualizacion update nueva",ic:"info",aj:"Acerca",card:"Versión"},
    {t:"Cuerpo",s:PF.BV?"Peso, medidas, músculo, grasa y metas":"Peso, medidas y Tanita",w:"Progreso › Cuerpo",k:"peso medidas cintura brazo tanita grasa musculo meta metas composicion",ic:"ruler",v:"progreso",sub:"cu"},
    {t:"Tu entrenador",s:"Qué ajustar esta semana y por qué",w:"Más › Tu progreso",k:"entrenador coach semana semanal ajustar ajuste recomendacion recomendaciones consejo estancado estancamiento subir bajar comida",ic:"chart",v:"progreso",sub:"en"},
    {t:"Fotos",s:"Tus fotos del día",w:"Más › Tu progreso",k:"galeria foto fotos camara",ic:"camera",v:"progreso",sub:"fot"},
    {t:"Medallas",s:"Premios por constancia",w:"Más › Tu progreso",k:"premios logros medalla",ic:"medal",v:"progreso",sub:"med"},
    {t:"Revisión del bloque",s:"Cómo te fue en el bloque",w:"Más › Tu progreso",k:"bloque resumen revision avance",ic:"chart",go:"blk"},
    {t:"Guía para empezar",s:"Lo básico del gym y de la app",w:"Más › Aprende",k:"ayuda aprender como usar basico series reps principiante",ic:"book",v:"guia"},
    {t:"Ver la bienvenida otra vez",s:"El recorrido de la app",w:"Más › Aprende › Guía",k:"tour recorrido inicio bienvenida tutorial ayuda",ic:"book",v:"guia",sel:'[data-tour="open"]'});
  return L.filter(function(x){return (!x.bv||bv)&&(!x.nb||!bv)&&(!x.gen||(typeof N2!=="undefined"&&!!N2.gen&&!N2.vacio))&&(!x.tc||(typeof tecOn==="function"&&typeof PF!=="undefined"&&tecOn()))&&(!x.pr||(typeof prOn==="function"&&typeof PF!=="undefined"&&prOn()))&&(!x.zu||(typeof PF!=="undefined"&&typeof zuOn==="function"&&zuOn()))&&(!x.yo||(typeof PF!=="undefined"&&typeof yoOn==="function"&&yoOn()))&&(!x.co||(typeof PF!=="undefined"&&typeof coOn==="function"&&coOn()))&&(!x.bi||(typeof PF!=="undefined"&&typeof depPlan==="function"&&!!depPlan().bic))&&(!x.na||(typeof PF!=="undefined"&&typeof naOn==="function"&&naOn()))&&(!x.eq||(typeof PF!=="undefined"&&typeof eqOn==="function"&&eqOn()));});}
if(typeof ICON!=="undefined")ICON.search='<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>';
function busHTML(){return '<div class="bus" role="search"><span class="busi" aria-hidden="true">'+ic("search")+'</span>'+
  '<input id="busq" type="search" placeholder="Buscar un ajuste" aria-label="Buscar un ajuste" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" value="'+esc(BUS.q)+'">'+
  '<button type="button" class="busx" data-busx="1" aria-label="Borrar la búsqueda"'+(BUS.q?'':' hidden')+'>×</button></div><div id="busr" aria-live="polite"></div>';}
var BUSR=[];
function busPinta(){var r=$("busr"),g=$("masgr"),x=document.querySelector(".busx");if(!r)return;
  var on=!!busN(BUS.q);if(g)g.hidden=on;if(x)x.hidden=!BUS.q;
  if(!on){r.innerHTML="";BUSR=[];return;}
  BUSR=busFind(busL(),BUS.q);
  r.innerHTML=BUSR.length?'<div class="card masl busl">'+BUSR.map(function(o,i){
      return '<button type="button" class="masi" data-bus="'+i+'"><span class="mic">'+ic(o.ic)+'</span><span class="mtx"><b>'+esc(o.t)+'</b><small>'+esc(o.w)+'</small></span><span class="chv" aria-hidden="true">›</span></button>';}).join("")+'</div>':
    '<p class="small muted busno">No encontré «'+esc(BUS.q.trim())+'». Prueba con otra palabra, como «sonidos», «tema» o «avisos».</p>';}
/* llegar al ajuste: abre los plegables que lo tapan, baja hasta él y lo resalta */
function busMark(o){var V=$("v-"+view);if(!V)return;var el=null;
  if(o.sel)el=V.querySelector(o.sel);
  if(!el&&o.card){V.querySelectorAll(".ajc h3").forEach(function(h){if(!el&&(h.textContent.trim()===o.card||h.textContent.trim()===LT(o.card)))el=h.closest(".ajc");});}
  if(!el)return;
  for(var p=el;p&&p!==V;p=p.parentElement){if(p.tagName==="DETAILS"&&!p.open){p.open=true;if(p.dataset.mk)MORE[p.dataset.mk]=true;}}
  var hl=el.closest(".ajl,.avcat")||(el.tagName==="BUTTON"||el.tagName==="DETAILS"?el:el.closest(".ajc,.card"))||el;
  var rm=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;
  try{hl.scrollIntoView({block:"center",behavior:rm?"auto":"smooth"});}catch(e){hl.scrollIntoView();}
  fx(hl,"bushl",2000);}
function busGo(o){if(!o)return;BUS.q="";var q=$("busq");if(q)q.blur();
  if(o.go==="hor"){renderMas();horAbrir();return;}
  if(o.go==="eq"){YOT=["fut","bas","vol","ten","pad","box"].filter(function(k){return !!depPlan()[k];})[0]||null;show("entreno");return;}
  if(o.go==="cor"||o.go==="nat"||o.go==="bic"){YOT=o.go;show("entreno");return;}
  if(o.go==="yog"){YOT="yog";show("entreno");return;}
  if(o.go==="dep"){renderMas();depAbrir();return;}
  if(o.go==="pr"){selDay=TODAY;show("hoy");prAbrir("");return;}
  if(o.go==="tom"){renderMas();tmAbrir();return;}
  if(o.go==="coc"){cmSeg="batch";show("comida");cocAbrir();return;}
  if(o.go==="pau"){renderMas();pzAbrir();return;}
  if(o.go==="tec"){tecAbrir();return;}
  if(o.go==="zon"){renderMas();zuAbrir();return;}
  if(o.go==="agu"){selDay=TODAY;show("hoy");agOpen=true;pnlAbre("ag");setTimeout(function(){var a=$("agd");if(a){a.scrollIntoView({block:"center"});fx(a,"bushl",2000);}},60);return;}
  if(o.go==="vj"){show("hoy");vjAbrir();return;}
  if(o.go==="crr"||o.go==="crd"){bvGen(o.go==="crr"?"rut":"die");return;}
  if(o.go==="arr"){armEditaGym();return;}
  if(o.go==="ard"){ardEdita();return;}
  if(o.go==="amg"){amgAbrir();return;}
  if(o.go==="blk"){goBlk();return;}
  if(o.aj)show("ajustes",{aj:o.aj});else if(o.v==="progreso")show("progreso",{sub:o.sub});else if(o.v)show(o.v);
  if(o.sel||o.card)setTimeout(function(){busMark(o);},60);}
if(typeof document!=="undefined")(function(){var m=$("v-mas");if(!m)return;
  m.addEventListener("input",function(e){if(e.target.id!=="busq")return;BUS.q=e.target.value;busPinta();});
  m.addEventListener("keydown",function(e){if(e.target.id!=="busq")return;
    if(e.key==="Enter"){e.preventDefault();if(BUSR.length)busGo(BUSR[0]);else e.target.blur();}
    else if(e.key==="Escape"){BUS.q="";e.target.value="";busPinta();}});
  m.addEventListener("click",function(e){var b=e.target.closest("[data-bus]");if(b){busGo(BUSR[+b.dataset.bus]);return;}
    if(e.target.closest("[data-busx]")){BUS.q="";var q=$("busq");if(q){q.value="";q.focus();}busPinta();}});})();
if(typeof module!=="undefined")module.exports={busN:busN,busFind:busFind,busL:busL};
