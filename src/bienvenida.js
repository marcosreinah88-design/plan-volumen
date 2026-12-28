/* ===== bienvenida (fase 2 de la app pública, paso 6, 15 dic 2026)
   Sale solo en un equipo sin perfil, sin registros y que no la haya cerrado: el equipo de Marcos nunca la ve
   (su perfil y sus registros ya están ahí). 9 pantallas (diseño aprobado por Marcos el 15 dic 2026):
   0 inicio (Empezar / Ya uso la app) · 1 edad 18+ y aviso · 2 preguntas de salud · 3 tú · 4 objetivo · 5 entreno · 6 comida · 7 SCOFF · 8 tu plan.
   Gustos (17 dic 2026, aprobado por Marcos): en "comida" proteínas que prefiere (gusta) y platillos que no quiere (noPlat);
   en "tu plan", "Ver otras opciones" cambia la semilla (sem) de los dos generadores: otros ejercicios y platillos, mismas reglas.
   Reglas: menor de 18 no entra. preguntas de salud con algún "sí" = sin rutina hasta marcar el visto bueno del médico (la dieta sí sale;
   decidido por Marcos). SCOFF con 2 o más "sí" = plan sin números (sinNumeros) y dónde pedir ayuda. IMC < 18.5 no deja
   "bajar grasa". Al terminar se guarda el perfil (RUT de genRutina, DIETA de genDieta y BV con las respuestas, sin las
   respuestas de salud: solo si hubo "sí") y la app se recarga para leerlo. Nada sale del equipo salvo la sincronización cifrada.
   "Configurar después" (18 dic 2026, pedido por Marcos): de la pantalla 3 a la 7 se puede salir y terminar luego. La edad, los
   términos y el preguntas de salud (pantallas 1 y 2) no se saltan. Al salir en la pantalla k: rutina con lo que haya (nivel "Nunca" si no
   llegó a contestarlo; el preguntas de salud con "sí" la sigue bloqueando), plan de comida solo si ya contestó la pantalla 6 (enfermedad y
   alergias); el SCOFF queda sin contestar, así que todo va sin números (sinNumeros) hasta terminar. BV.pend guarda la pantalla
   donde se quedó; Hoy y Ajustes muestran "Terminar de configurar", que retoma ahí (sin volver a pedir edad, términos ni preguntas de salud).
   Más corta (18 dic 2026, pedido de Marcos: "que no dé hueva contestar tantas preguntas"): 6 pasos en vez de 8 (BVSEQ). El
   objetivo va en la pantalla 3 y el SCOFF en la 6; las pantallas 4 y 7 ya no se muestran (un BV.pend viejo de 4 o 7 retoma en 3
   o 6). preguntas de salud y SCOFF se contestan como lista: "Ninguna me aplica" de un toque, o marcar las que sí (las demás quedan en no).
   Lo opcional (zonas, músculo a priorizar, ejercicios que no quiere, gustos, comidas al día) va plegado en "Más opciones".
   Cualquier deporte (22 dic 2026, pedido de Marcos: "no se enfoca en el gym, es para cualquier tipo de deporte y dieta para el
   deporte"): la portada habla de tu deporte y la pantalla 5 pregunta primero qué haces (bvR.gym y bvR.deps). Solo si elige gym salen
   las preguntas de pesas (el nivel se movió de la 3 a la 5) y se arma RUT; de los demás se piden días y minutos y se guardan en
   cfg.dep (deportes.js); yoga pide su nivel y trae rutina (yoga.js). Sin gym: BV.ng = 1 (NOGYM en app.js). Los días y minutos de
   cada deporte entran al gasto de la dieta (gen-dieta.js).
   ===== */
var BVSEQ=[0,1,2,9,3,5,6,8];
function bvStep(p){var i=BVSEQ.indexOf(p);return i<0?BVSEQ.indexOf(p===4?3:6):i;}
function bvMove(dir){var i=bvStep(bvP)+dir;i=Math.max(0,Math.min(BVSEQ.length-1,i));return BVSEQ[i];}
var BVK="pvmui:bv",bvP=0,bvR={come:null,dieM:null,modo:null,rutM:null,gym:null,ning:false,deps:{},dias:3,min:60,lugar:"gym",extra:[],zonas:[],no:[],enfasis:"",comidas:4,polvo:true,alergias:[],fuera:[],gusta:[],noPlat:[],gustaA:[],alerA:[],siPlat:[],alerTxt:[],gmode:"no",gtab:"ali",gcat:"res",gq:"",gres:null,gnote:"",sem:Math.floor(Math.random()*1e6),parq:[],scoff:[],vb:false,salud:null,lgT:false,lgP:false,act:false,sem0:null};
var BVN=["Inicio","Edad","Salud","Tú","Objetivo","Tu deporte","Comida","Comida","Tu plan","Cómo empezar"];
/* Preguntas de salud propias (27 dic 2026). Antes eran las generales del PAR-Q+, que tiene derechos de autor y pide usarse completo y
   sin cambios: no volver a copiarlas ni traducirlas sin permiso escrito de sus autores. Estas salen de los criterios publicados, con
   redacción nuestra: enfermedades y síntomas de ACSM 2015 (Riebe; lista en Whitfield 2017, PMC7059860) y precauciones para pesas de
   AHA 2023 (Paluch, PMC11209834). Más cautas que ACSM: un "sí" pide visto bueno médico aunque la persona ya entrene, y se agregan
   presión alta, cirugía reciente y otra enfermedad o medicina. No es un cuestionario validado y la pantalla lo dice.
   En los datos guardados la clave sigue siendo "parq" (BV.parq) para no perder la pausa de quien ya la tiene. */
var BVSALUD=["¿Tienes o tuviste un problema del corazón o de las arterias, un soplo o un derrame cerebral?",
 "¿Tienes presión alta, aunque esté controlada con medicina?",
 "¿Tienes diabetes o una enfermedad de los riñones?",
 "¿Te da dolor o presión en el pecho, el cuello, la mandíbula o los brazos, en reposo o al moverte?",
 "¿Te falta el aire en reposo, al acostarte o con un esfuerzo ligero?",
 "¿Te has desmayado o mareado en el último año, o sientes que el corazón se te acelera o late raro sin motivo?",
 "¿Se te hinchan los tobillos, te duelen las piernas al caminar o te cansas de más con cosas sencillas?",
 "¿Te operaron hace poco, o tienes una lesión o un problema de huesos, articulaciones o espalda que hoy te limita?",
 "¿Tienes otra enfermedad de largo plazo, tomas medicina diaria por una, o un médico te pidió cuidarte al hacer ejercicio?"];
/* SCOFF (Morgan 1999), versión en español */
var BVSCOFF=["¿Te provocas el vómito porque te sientes incómodamente lleno o llena?","¿Te preocupa haber perdido el control sobre cuánto comes?",
 "¿Has perdido más de 6 kg en los últimos 3 meses?","¿Crees que estás gordo o gorda aunque otras personas digan que estás muy delgado o delgada?",
 "¿Dirías que la comida domina tu vida?"];
var BVZN={rod:"Rodilla",hom:"Hombro",lum:"Espalda baja",cod:"Codo",mun:"Muñeca"};
var BVFU={res:"Res",cdo:"Cerdo",ave:"Pollo y pavo",pes:"Pescado y mariscos",hue:"Huevo",lac:"Lácteos",leg:"Frijol, lenteja, garbanzo y tofu"};

function bvNeed(){
  try{var s=localStorage.getItem(BVK);if(s)return false;
    if(localStorage.getItem("pvm:perfil"))return false;
    for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&/^pvm:(d-|weights$|tanita$|medidas$)/.test(k))return false;}}catch(e){return false;}
  return true;}
/* ===== "Ya uso la app" sin datos (seguridad, 18 dic 2026). Antes ese botón dejaba entrar sin edad (18+), sin aceptar el aviso
   y sin preguntas de salud, y enseñaba la rutina y la dieta de Marcos. Ahora, mientras el equipo no tenga perfil ni registros, solo se ve
   Más → Tus datos (sincronización y respaldo) con un botón para volver a la bienvenida. Al llegar el perfil por sincronización
   o respaldo la app se recarga sola (pfReload) y todo sigue normal. Los equipos de Marcos ya tienen perfil: no cambian. ===== */
function bvGateOn(){
  try{if(localStorage.getItem(BVK)!=="ya")return false;if(localStorage.getItem("pvm:perfil"))return false;
    for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&/^pvm:(d-|weights$|tanita$|medidas$)/.test(k))return false;}}catch(e){return false;}
  return true;}
function bvGate(){document.documentElement.classList.add("gate");
  if(!$("gatec")){var d=document.createElement("div");d.id="gatec";d.className="card gatec";
    d.innerHTML='<span class="eyebrow">Recupera tus datos</span><h2>'+ctT('Entra a tu cuenta, conecta','Conecta')+' tu sincronización o carga tu respaldo</h2>'+
      '<p class="small muted">Tu rutina y tu plan de comida aparecen cuando lleguen tus datos a este equipo.</p>'+
      '<div class="gbtns"><button type="button" class="btn ghost sm" data-bvnuevo="1">Soy nuevo: empezar desde el inicio</button></div>';
    var v=$("v-ajustes");if(v)v.insertBefore(d,$("ajbody"));
    d.addEventListener("click",function(e){if(e.target.closest("[data-bvnuevo]")){try{localStorage.removeItem(BVK);}catch(er){}location.reload();}});}
  show("ajustes",{aj:"Tus datos"});
  setInterval(function(){if(!bvGateOn())location.reload();},1500);}   // llegaron datos (respaldo o sincronización): abrir normal
function bvEdad(){if(!bvR.nac&&typeof bvR.edad0==="number")return bvR.edad0;if(!bvR.nac||!/^\d{4}-\d\d-\d\d$/.test(bvR.nac))return null;var n=fromIso(bvR.nac),e=TODAY.getFullYear()-n.getFullYear();
  if(TODAY.getMonth()<n.getMonth()||(TODAY.getMonth()===n.getMonth()&&TODAY.getDate()<n.getDate()))e--;return e;}
function bvImc(){return bvR.peso&&bvR.estatura?bvR.peso/Math.pow(bvR.estatura/100,2):null;}
function bvSi(a){return a.filter(function(x){return x===1;}).length;}
/* diseño (18 dic 2026, pedido de Marcos: "las pantallas del inicio se ven terrible"): barra de avance de 8 pasos, cada grupo de
   preguntas en su tarjeta (bvSec), opciones como mosaicos o chips con palomita, Sí/No compactos y botones fijos abajo (bvFt).
   Mismas preguntas, mismos data-* y misma lógica que antes. */
var BVI={ok:'<path d="M5 12.5l4.2 4.2L19 7"/>',gym:'<path d="M6.5 7v10M3.5 9.5v5M17.5 7v10M20.5 9.5v5M6.5 12h11"/>',
  food:'<path d="M7 3v8a2.5 2.5 0 0 0 5 0V3M9.5 11v10M17 3c-1.7 1.2-2.5 3.4-2.5 6.5 0 1.4.9 2.5 2.5 2.5V21"/>',
  heart:'<path d="M12 20s-7.5-4.4-7.5-10a4.2 4.2 0 0 1 7.5-2.6A4.2 4.2 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10Z"/>',
  lock:'<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  re:'<path d="M20 11a8 8 0 0 0-14.6-4.5M4 4v4h4M4 13a8 8 0 0 0 14.6 4.5M20 20v-4h-4"/>',
  user:'<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c1.2-3.6 4-5.4 7.5-5.4s6.3 1.8 7.5 5.4"/>',
  target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.2"/><circle cx="12" cy="12" r=".8"/>',
  shield:'<path d="M12 3l7 3v5.5c0 4.3-3 7.6-7 9.5-4-1.9-7-5.2-7-9.5V6l7-3Z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  cake:'<path d="M4 20h16M5.5 20v-7h13v7M5.5 15.8c2 1.2 4.3 1.2 6.5 0s4.5-1.2 6.5 0M12 13V9.5M12 6.6v.01"/>',
  star:'<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5Z"/>',
  clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>',
  x:'<path d="M7 7l10 10M17 7L7 17"/>'};
/* rediseño del 18 dic 2026 (2.ª pasada, pedido de Marcos: "mejora las páginas iniciales"): cada pantalla abre con icono,
   título y una línea de para qué sirve (BVH). */
var BVH={1:["cake","Tu edad","La app es para mayores de 18."],2:["shield","Antes de entrenar","Para cuidarte. Si no te pasa nada de esto, toca «Ninguna me aplica»."],
  3:["user","Tú","Con esto calculamos cuánto te conviene comer."],4:["target","Tu objetivo","Puedes cambiarlo después en Ajustes."],
  5:["gym","Tu deporte","Elige todo lo que haces o quieres empezar a hacer."],6:["food","Tu comida","Dos preguntas de salud y tus alergias. Lo demás es opcional."],
  7:["heart","Tu relación con la comida","Cuestionario SCOFF. Nos ayuda a cuidarte: si hace falta, el plan va sin números."],9:["gym","¿Cómo quieres empezar?","Arma lo tuyo o deja que la app lo haga. Lo puedes cambiar después."],8:["star","Tu plan","Revísalo y toca Empezar. Si no te gusta, pide otras opciones."]};
function bvHd(i){var x=bvR.act&&i===8?["star","Tu plan nuevo","Revísalo y toca Guardar. Tus registros no se borran y los días pasados conservan su plan."]:i===8&&bvR.come==="mia"?["star","Tu plan","Revísalo y toca Empezar. Lo puedes editar cuando quieras."]:BVH[i];return '<div class="bvhd"><span class="bvhi">'+bvIc(x[0])+'</span><div><h2>'+x[1]+'</h2><p class="bvsub">'+x[2]+'</p></div></div>';}
function bvIc(n){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+BVI[n]+'</svg>';}
function bvSec(t,body,hint){return '<section class="bvsec">'+(t?'<h3 class="bvst">'+t+'</h3>':'')+(hint?'<p class="bvhint">'+hint+'</p>':'')+body+'</section>';}
function bvOpts(k,L,multi,cls){return '<div class="bvopts'+(cls?' '+cls:'')+'">'+L.map(function(o){var on=multi?bvR[k].indexOf(o[0])>=0:bvR[k]===o[0];
  return '<button type="button" class="chip" data-bvk="'+k+'" data-bvv="'+esc(o[0])+'"'+(multi?' data-bvm="1"':'')+' aria-pressed="'+on+'">'+(multi?'<span class="bvck">'+bvIc("ok")+'</span>':'')+(o[2]?'<span class="bvoi" aria-hidden="true">'+o[2]+'</span>':'')+'<span class="bvot">'+esc(o[1])+(o[3]?'<small>'+esc(o[3])+'</small>':'')+'</span></button>';}).join("")+'</div>';}
function bvSN(attr,v){return '<div class="bvsn" role="group">'+
  '<button type="button" '+attr+' data-v="1" aria-pressed="'+(v===1)+'">Sí</button><button type="button" '+attr+' data-v="0" aria-pressed="'+(v===0)+'">No</button></div>';}
function bvYN(k,i){var v=bvR[k][i],L=k==="parq"?BVSALUD:BVSCOFF;return '<div class="bvyn'+(v!=null?' done':'')+'"><div class="bvq"><span class="bvqn">'+(i+1)+'</span><p>'+esc(L[i])+'</p></div>'+
  bvSN('data-bvyn="'+k+'" data-i="'+i+'"',v)+'</div>';}
function bvNum(k,lab,min,max,step,u){return '<label class="bvf"><span>'+lab+'</span><span class="bvin"><input type="number" inputmode="decimal" data-bvn="'+k+'" min="'+min+'" max="'+max+'" step="'+(step||1)+'" value="'+(bvR[k]!=null?bvR[k]:"")+'">'+(u?'<i>'+u+'</i>':'')+'</span></label>';}
/* cuestionario como lista (18 dic 2026): "Ninguna" pone todas en no; tocar una la marca (sí) y las que no contestó quedan en no */
function bvLista(k,txtNo){var L=k==="parq"?BVSALUD:BVSCOFF,A=bvR[k],none=A.length===L.length&&A.every(function(x){return x===0;});
  return '<button type="button" class="bvnone" data-bvnone="'+k+'" aria-pressed="'+none+'"><span class="bvck">'+bvIc("ok")+'</span>'+txtNo+'</button>'+
    '<p class="bvhint">Si alguna sí te pasa, tócala:</p><div class="bvqs bvchk">'+L.map(function(q,i){var on=A[i]===1;
      return '<button type="button" class="bvyn bvt'+(on?' on':'')+'" data-bvt="'+k+'" data-i="'+i+'" aria-pressed="'+on+'"><span class="bvck">'+bvIc("ok")+'</span><p>'+esc(q)+'</p></button>';}).join("")+'</div>';}
function bvListo(k){var n=k==="parq"?BVSALUD.length:BVSCOFF.length;return bvR[k].length===n&&bvR[k].every(function(x){return x===0||x===1;});}
/* cuántas de un cuestionario ya se contestaron */
function bvCta(k,n){var c=bvR[k].filter(function(x){return x!=null;}).length;return '<p class="bvcta"><b>'+c+'</b> de '+n+' contestadas</p>';}
/* barra de abajo: aviso de lo que falta + Atrás / Siguiente (o lo que toque) */
function bvFt(sig){return '<div class="bvft"><p class="small bverr" id="bverr" role="alert"></p><div class="bvb">'+(bvP>bvMin()?'<button type="button" class="btn ghost" data-bvgo="-1">Atrás</button>':'')+sig+'</div>'+
  (bvR.act?'<p class="small bvlat"><button type="button" class="lnk" data-bvcan="1">Cancelar</button> <span class="muted">· tu plan sigue igual</span></p>':
   bvP>=3&&bvP<8?'<p class="small bvlat"><button type="button" class="lnk" data-bvlat="1">Configurar después</button> <span class="muted">· lo terminas luego desde Hoy</span></p>':'')+'</div>';}

/* Fecha de nacimiento: mientras se elige NO se repinta (en iPhone cada giro de la rueda manda "change" y repintar cierra la rueda);
   al salir del campo solo se muestra u oculta lo que toca */
var BVMENOR="La app es solo para mayores de 18 años.";
function bvEsMenor(){var e=bvEdad();return e!=null&&e>=0&&e<18;}
function bvNacVe(){var m=bvEsMenor(),a=$("bvmenor"),d=$("bvdatos"),s=document.querySelector('#bv .bvft [data-bvgo="1"]');if(!a||!d)return;
  a.hidden=!m;d.hidden=m;if(s)s.hidden=m;$("bverr").textContent="";}

/* ¿puede pasar a la siguiente pantalla? devuelve el texto de lo que falta */
function bvFalta(){
  if(bvP===1){var e=bvEdad();if(e==null)return "Pon tu fecha de nacimiento.";if(e<0||e>110)return "Revisa el año de tu fecha de nacimiento.";if(e<18)return BVMENOR;if(!bvR.lgT||!bvR.lgP)return "Marca las dos casillas para seguir.";}
  if(bvP===2&&!bvListo("parq"))return "Toca «Ninguna me aplica» o marca las que sí.";
  if(bvP===9&&!bvR.modo)return "Elige cómo quieres tu rutina.";
  if(bvP===9&&!bvR.come)return "Elige cómo quieres tu comida.";
  if(bvP===3&&bvR.come==="mia"){if(bvR.peso!=null&&!(bvR.peso>=35&&bvR.peso<=250))return "Revisa tu peso en kg (35–250) o déjalo vacío.";
    if(bvR.estatura!=null&&!(bvR.estatura>=130&&bvR.estatura<=220))return "Revisa tu estatura en cm (130–220) o déjala vacía.";return null;}
  if(bvP===3){if(!bvR.sexo)return "Elige sexo.";if(!(bvR.peso>=35&&bvR.peso<=250))return "Pon tu peso en kg (35–250).";
    if(!(bvR.estatura>=130&&bvR.estatura<=220))return "Pon tu estatura en cm (130–220).";if(!bvR.objetivo)return "Elige qué quieres lograr.";}
  if(bvP===5)return bvDepFalta();
  if(bvP===4&&!bvR.objetivo)return "Elige un objetivo.";
  if(bvP===6&&bvR.salud==null)return "Contesta si tienes alguna de esas enfermedades.";
  if(bvP===6&&bvR.salud===0&&bvR.come==="mia"&&!bvDieLuego()){var fd=ardFalta(bvDieM());if(fd)return fd;var ch=ardChoca(bvDieM(),bvR.alergias,!!bvR.emb);if(ch.length)return "Cambia esto en tu dieta: "+ch[0]+".";}
  if(bvP===6&&!bvListo("scoff"))return "Toca «No me pasa ninguna» o marca las que sí.";
  return null;}

/* meta de calorías con sus medidas; si arma su dieta puede no darlas (null) */
function bvDieO(sc){var sexo=bvR.sexo==="m"?"m":"h";return {sexo:sexo,edad:bvEdad(),peso:bvR.peso,estatura:bvR.estatura,nivel:bvR.nivel||0,dias:bvDias(),deps:bvR.deps,sinGym:bvR.gym!==true,objetivo:bvR.objetivo,comidas:bvR.comidas,
    polvo:bvR.polvo,alergias:bvR.alergias,fuera:bvR.fuera,embarazo:bvR.sexo!=="h"&&!!bvR.emb,scoff:sc,gusta:bvGusta(),gustaA:bvR.gustaA,siPlat:bvR.siPlat,noPlat:bvR.noPlat,semilla:bvR.sem};}
function bvMeta(sc){return bvR.sexo&&bvR.objetivo&&bvR.peso>=35&&bvR.peso<=250&&bvR.estatura>=130&&bvR.estatura<=220&&bvEdad()!=null?genDieta(bvDieO(sc)):null;}
function bvDieM(){return ardSan(bvR.dieM);}
function bvDieMia(sc){return ardDIETA(bvR.dieM,{meta:bvMeta(sc),sn:sc>=2,emb:bvR.sexo!=="h"&&!!bvR.emb});}
/* sin platillos todavía: la arma después en Comida (pedido por Marcos el 21 dic 2026) */
function bvDieLuego(){var M=bvDieM();return !Object.keys(M.A).length&&!Object.keys(M.B).length;}
function bvPlan(){
  var sexo=bvR.sexo==="m"?"m":"h";
  var mia=bvR.modo==="mia",rut=bvR.gym!==true?null:mia?bvRutMia():genRutina({dias:bvR.dias,min:bvR.min,nivel:bvR.nivel,lugar:bvR.lugar,extra:bvR.extra,zonas:bvR.zonas,no:bvR.no,enfasis:bvR.enfasis||null,desde:iso(mondayOf(TODAY)),semilla:bvR.sem});
  var die=bvR.come==="mia"&&bvR.salud!==1&&(bvDieLuego()?ardLuego({meta:bvMeta(bvSi(bvR.scoff)),sn:bvSi(bvR.scoff)>=2,emb:bvR.sexo!=="h"&&!!bvR.emb}):bvDieMia(bvSi(bvR.scoff)))||genDieta({sexo:sexo,edad:bvEdad(),peso:bvR.peso,estatura:bvR.estatura,nivel:bvR.nivel||0,dias:bvDias(),deps:bvR.deps,sinGym:bvR.gym!==true,objetivo:bvR.objetivo,comidas:bvR.comidas,
    salud:bvR.salud===1,polvo:bvR.polvo,alergias:bvR.alergias,fuera:bvR.fuera,embarazo:sexo==="m"&&!!bvR.emb,scoff:bvSi(bvR.scoff),
    gusta:bvGusta(),gustaA:bvR.gustaA,siPlat:bvR.siPlat,noPlat:bvR.noPlat,semilla:bvR.sem});
  bvAlerTxt(die);
  return {rut:rut,die:die,parq:bvSi(bvR.parq)>0||!!bvR.parqG};}
/* rutina armada a mano (armar.js) */
function bvRutMia(){return armRUT(bvR.rutM,{desde:iso(mondayOf(TODAY)),zonas:bvR.zonas,no:bvR.no});}
function bvDias(){return bvR.gym!==true?0:bvR.modo==="mia"?Object.keys(armSan(bvR.rutM)).length:bvR.dias;}
/* grupos de proteína que prefiere: los de antes (bvR.gusta) y los de los alimentos que marcó con "me gusta" */
function bvGusta(){var g=bvR.gusta.slice(),P={res:1,cdo:1,ave:1,pes:1,hue:1,lac:1,leg:1};
  bvR.gustaA.forEach(function(x){var a=ALIM[x];if(a&&P[a.g])bvAdd(g,a.g);});return g.filter(function(x){return bvR.fuera.indexOf(x)<0;});}
/* alergias escritas que la app no reconoce: aviso en el plan (se guarda en las notas de la dieta) */
function bvAlerTxt(die){if(bvR.alerTxt.length&&!die.porSalud)die.notas.unshift("Escribiste alergias que la app no reconoce: "+bvR.alerTxt.join(", ")+". Revisa los ingredientes de cada platillo o pide un plan a un nutriólogo.");}

function bvHTML(){
  var h="",e;
  if(bvP===0)return '<div class="bvbox bvhero"><div class="bvhcard"><img class="bvlogo" src="icons/icon-192.png" alt="" width="72" height="72">'+
    '<p class="eyebrow">Plan de Volumen</p><h2>Tu deporte y tu comida, hechos para ti</h2>'+
    '<p class="bvlead">Gym, yoga, correr, fútbol, natación o lo que hagas. Arma tu rutina a tu gusto o deja que la app la haga con reglas de estudios publicados.</p>'+
    '<span class="bvpill">'+bvIc("clock")+'7 pasos · unos 3 minutos</span></div>'+lgChips()+
    '<ol class="bvsteps"><li><span>'+bvIc("user")+'</span><div><b>Cuéntanos de ti</b><small>Edad, peso, estatura y qué quieres lograr</small></div></li>'+
    '<li><span>'+bvIc("gym")+'</span><div><b>Elige tu deporte</b><small>Arma tu rutina o pide que la app la haga</small></div></li>'+
    '<li><span>'+bvIc("star")+'</span><div><b>Recibe tu plan</b><small>Qué te toca y qué comer cada día para rendir</small></div></li></ol>'+
    '<p class="bvpriv">'+bvIc("lock")+'<span>Tus respuestas se quedan en este equipo'+ctT(', a menos que crees una cuenta')+'. No hay publicidad.</span></p>'+
    '<div class="bvb col"><button type="button" class="btn pri" data-bvgo="1">Empezar</button>'+
    '<button type="button" class="btn ghost" data-bvya="1">Ya uso la app</button></div></div>';
  if(bvP===1){e=bvEsMenor();h=bvHd(1)+bvSec("",'<label class="bvf"><span>Fecha de nacimiento</span><input type="date" data-bvn="nac" value="'+esc(bvR.nac||"")+'"></label>')+
    '<p class="alert" id="bvmenor" role="alert"'+(e?'':' hidden')+'>'+BVMENOR+'</p><div id="bvdatos"'+(e?' hidden':'')+'>'+
    bvSec("Tus datos",'<div class="bvlg">'+lgCasillas({t:bvR.lgT,p:bvR.lgP},"data-bvlg")+'</div>')+'</div>';}
  if(bvP===2){h=bvHd(2)+bvSec("",bvLista("parq","Ninguna me aplica"))+
    '<p class="bvhint">Son preguntas nuestras, basadas en guías médicas (ACSM 2015 y AHA 2023). No son un cuestionario validado ni un diagnóstico. Si tienes dudas, pregúntale a tu médico antes de empezar.</p>'+
    (bvSi(bvR.parq)?'<p class="alert">Contestaste sí a alguna: tu rutina sale cuando marques que ya tienes el visto bueno de tu médico. Tu plan de comida sí sale.</p>'+
      '<label class="bvc"><input type="checkbox" data-bvck="vb"'+(bvR.vb?' checked':'')+'> <span>Ya tengo el visto bueno de mi médico para hacer ejercicio.</span></label>':'');}
  if(bvP===9)h=bvHd(9)+bvSec("Tu rutina",bvOpts("modo",[["mia","La armo yo","✍️","Escoges ejercicios, series, reps y descansos"],["app","Que la app la haga","✨","Contestas unas preguntas y sale lista"]],0,"tiles big"),"En gym, yoga y correr puedes armar todo. En los demás deportes pones tus días y tu tiempo.")+
    bvSec("Tu comida",bvOpts("come",[["mia","La armo yo","✍️","Escoges platillos, alimentos y gramos"],["app","Que la app la haga","✨","Dos menús para tu meta, con tus gustos"]],0,"tiles big"),"");
  if(bvP===3)h=bvHd(3)+(bvR.come==="mia"?'<p class="note info">Es opcional. Con estos datos te decimos cuántas calorías te convienen; sin ellos, solo sumamos lo que pongas.</p>':'')+bvSec("Sexo",bvOpts("sexo",[["h","Hombre"],["m","Mujer"]],0,"tiles"))+
    bvSec("Medidas",(bvR.act?'<p class="bvhint">Pon tu peso de hoy: con él se recalculan tus calorías.</p>':'')+'<div class="bvrow">'+bvNum("peso","Peso",35,250,0.1,"kg")+bvNum("estatura","Estatura",130,220,1,"cm")+'</div>')+
    bvObjHTML();
  if(bvP===4)h=bvHd(4)+bvObjHTML();
  if(bvP===5){var eq=bvR.lugar==="casa"?EJEQ.casa.concat(bvR.extra):EJEQ.gym;
    var ex=EJX.filter(function(x){return ejPuede(x,eq)&&(bvR.nivel===2||x.nv===1);});
    h=bvHd(5)+bvDepHTML()+(bvR.gym!==true?"":
      '<h3 class="bvdph">🏋️ Gym</h3>'+
      bvSec("¿Cuánto has entrenado con pesas?",bvOpts("nivel",[[0,"Nunca"],[1,"Menos de 1 año"],[2,"Más de 1 año"]],0,"tiles t3"))+
      (bvR.modo==="mia"?"":bvSec("¿Cuántos días a la semana puedes ir?",bvOpts("dias",[[2,"2"],[3,"3"],[4,"4"],[5,"5"],[6,"6"]],0,"num"))+
      bvSec("¿Cuántos minutos tienes cada vez?",bvOpts("min",[[30,"30"],[45,"45"],[60,"60"],[75,"75"],[90,"90"],[120,"120"]],0,"num")))+
      bvSec("¿Dónde entrenas?",bvOpts("lugar",[["gym","Gym","🏋️"],["casa","Casa con mancuernas","🏠"]],0,"tiles")+
        (bvR.lugar==="casa"?'<p class="bvhint">¿Qué más tienes?</p>'+bvOpts("extra",[["ban","Banco"],["dom","Barra de dominadas"]],1):''))+
      bvSec("",more("bvmas5","Más opciones (opcional)"+bvCuenta(bvR.zonas.length+(bvR.enfasis?1:0)+bvR.no.length),
        '<h3 class="bvst">¿Te duele o molesta alguna parte del cuerpo?</h3>'+bvOpts("zonas",Object.keys(BVZN).map(function(k){return [k,BVZN[k]];}),1)+
        (bvR.modo==="mia"?'':'<h3 class="bvst">¿Quieres hacer crecer más algún músculo?</h3>'+bvOpts("enfasis",[["","No"]].concat(["Pecho","Espalda","Hombro lateral","Bíceps","Tríceps","Cuádriceps","Glúteos","Pantorrilla"].map(function(g){return [g,musGrTx(g)];})))+
        more("bvno","Ejercicios que no quieres hacer ("+bvR.no.length+")",bvOpts("no",ex.map(function(x){return [x.id,x.n];}),1)))))+(bvR.modo==="mia"?bvArmSec("gym"):''))+bvDepSecs();}
  if(bvP===6){var A=Object.keys(ALG).map(function(k){return [k,ALG[k].charAt(0).toUpperCase()+ALG[k].slice(1).replace(/ \(.*\)/,""),GUS_ALI[k]||""];});
    h=bvHd(6)+bvSaludHTML()+bvSec("¿Te pasa alguna de estas con la comida?",bvLista("scoff","No me pasa ninguna"),"Nos ayuda a cuidarte: si hace falta, tu plan va sin calorías.");
    if(bvR.salud!==1)h+=bvSec("¿Eres alérgico a algo?",bvOpts("alergias",A,1,"alg"),"Si no, déjalo así. Ante la duda, márcala.")+
      bvSec("¿Tienes proteína en polvo?",bvOpts("polvo",[[true,"Sí"],[false,"No"]],0,"tiles"))+
      (bvR.sexo==="m"||!bvR.sexo?'<label class="bvc"><input type="checkbox" data-bvck="emb"'+(bvR.emb?' checked':'')+'> <span>Estoy embarazada o dando lactancia.</span></label>':'')+
      (bvR.come==="mia"?bvComSec():bvSec("",more("bvmas6","Más opciones (opcional): lo que te gusta y lo que no"+bvCuenta(bvR.gustaA.length+bvR.siPlat.length+bvR.noPlat.length+bvR.fuera.filter(function(x){return ALIM[x];}).length),
        bvGusHTML()+'<h3 class="bvst">Comidas al día</h3>'+bvOpts("comidas",[[3,"3"],[4,"4 (una antes del gym)"]],0,"tiles"))));}
  if(bvP===7)h=bvHd(7)+bvSec("",bvLista("scoff","No me pasa ninguna"));
  if(bvP===8)h=bvPlanHTML(bvPlan());
  var f=bvP>0&&bvP!==8?bvFt('<button type="button" class="btn pri" data-bvgo="1"'+(bvP===1&&bvEsMenor()?' hidden':'')+'>Siguiente</button>'):'';
  var st=bvStep(bvP),nst=BVSEQ.length-1;
  var bar='<div class="bvtop"><div class="bvprog" aria-hidden="true">'+BVSEQ.slice(1).map(function(x,i){return '<i'+(i<st?' class="on"':'')+'></i>';}).join("")+'</div>'+
    '<p class="eyebrow">'+(bvR.act?'Actualizar tu plan · ':'')+'<b>'+st+' de '+nst+'</b> · '+esc(BVN[bvP])+'</p></div>';
  return '<div class="bvbox">'+bar+h+f+'</div>';}

/* ===== pantalla 5: qué deporte ===== */
function bvDepHTML(){var L=[["gym","Gym","🏋️"]].concat(DEPL()),n=Object.keys(bvR.deps).length;
  return bvSec("¿Qué deporte haces?",'<div class="bvopts alg">'+L.map(function(x){var on=x[0]==="gym"?bvR.gym===true:!!bvR.deps[x[0]];
      return '<button type="button" class="chip" data-bvdep="'+x[0]+'" aria-pressed="'+on+'"><span class="bvck">'+bvIc("ok")+'</span><span class="bvoi" aria-hidden="true">'+x[2]+'</span><span class="bvot">'+esc(x[1])+'</span></button>';}).join("")+
    '<button type="button" class="chip" data-bvdep="ning" aria-pressed="'+bvR.ning+'"><span class="bvck">'+bvIc("ok")+'</span><span class="bvot">Ninguno por ahora</span></button></div>',
    n>=8?"Puedes tener hasta 8, además del gym.":"Puedes marcar varios.");}
/* deportes que se entrenan por tramos (series.js): su pregunta de nivel, sus sesiones listas y cómo se guarda lo armado */
function bvSer(k){return k==="cor"?{q:"¿Cuánto corres hoy?",f:"Elige cuánto corres hoy.",N:CONV,L:coListas,mia:coPonMia,de:"correr"}:k==="nat"?{q:"¿Cuánto nadas hoy?",f:"Elige cuánto nadas hoy.",N:NANV,L:naListas,mia:naPonMia,de:"natación"}:k==="bic"?{q:"¿Cuánto andas en bici hoy?",f:"Elige cuánto andas en bici hoy.",N:BINV,L:biListas,mia:biPonMia,de:"bici"}:eqEs(k)?{q:"¿Cuánto "+(k==="box"?"entrenas box":"juegas "+depNom(k).toLowerCase())+"?",f:"Elige cuánto "+(k==="box"?"entrenas box":"juegas "+depNom(k).toLowerCase())+".",N:eqNv(k),L:function(){return eqListas(k);},mia:eqPonMia(k),de:depCorto(k).toLowerCase()}:null;}
/* tarjeta para armar a mano la rutina de gym, yoga (armar.js) o un deporte por tramos (series.js) */
function bvArmSec(t){var B=bvSer(t);if(B){var M=bvR.deps[t].mia||{},Q=DEP_DIAS.filter(function(q){return M[q];});
    return bvSec("Tus sesiones de "+B.de,(Q.length?'<ul class="bvdays">'+Q.map(function(k){return '<li><span class="bvdd">'+DEP_COR[k]+'</span><span class="bvdx"><b>'+esc(M[k].t||depNom(t))+'</b><small>'+serTam(t,M[k])+'</small></span></li>';}).join("")+'</ul>':'<p class="bvhint">Escoge tus días y arma cada sesión, o parte de una lista.</p>')+
      '<button type="button" class="btn '+(Q.length?'ghost':'pri')+'" data-bvarm="'+t+'">'+(Q.length?'Editar':'Armar mis sesiones')+'</button>'+(Q.length?'':bvLuegoTx("Entreno")));}
  var y=t==="yog",D=y?armYoDe(bvR.deps.yog.mia):armSan(bvR.rutM),K=Object.keys(D);
  return bvSec("Tu rutina"+(y?" de yoga":""),(K.length?'<ul class="bvdays">'+K.map(function(k){return '<li><span class="bvdd">'+DEP_COR[k]+'</span><span class="bvdx"><b>'+esc(D[k].t||(y?"Yoga":"Entreno"))+'</b><small>'+D[k].ex.length+(y?' posturas':' ejercicios · '+armSeries(D[k])+' series')+'</small></span></li>';}).join("")+'</ul>':'<p class="bvhint">Escoge tus días y tus '+(y?'posturas':'ejercicios')+', o parte de una sugerida.</p>')+
    '<button type="button" class="btn '+(K.length?'ghost':'pri')+'" data-bvarm="'+t+'">'+(K.length?'Editar':'Armar mi rutina')+'</button>'+(K.length?'':bvLuegoTx("Entreno")));}
/* armar algo a mano nunca detiene la bienvenida */
function bvLuegoTx(t){return '<p class="bvhint">¿Ahora no? Toca Siguiente y ármala después en '+t+'.</p>';}
function bvComSec(){var M=bvDieM(),n=Object.keys(M.A).length,L=["A","B"].filter(function(q){return Object.keys(M[q]).length;});
  return bvSec("Tu dieta",(n?L.map(function(q){return '<div class="bvmenu"><p class="bvmt">Menú '+q+'</p><ul>'+ardKs(M).filter(function(k){return M[q][k];}).map(function(k){return '<li><span>'+ARDN[k]+'</span>'+esc(M[q][k].n)+'</li>';}).join("")+'</ul></div>';}).join(""):'<p class="bvhint">Escoge entre '+PLAT.length+' platillos o créalos con tus alimentos.</p>')+
    '<button type="button" class="btn '+(n?'ghost':'pri')+'" data-bvcom="1">'+(n?'Editar':'Armar mi dieta')+'</button>'+(bvDieLuego()?bvLuegoTx("Comida"):''));}
function bvComer(){var sc=bvSi(bvR.scoff),G=bvMeta(sc);
  ardAbrir({M:bvR.dieM,al:bvR.alergias,fuera:bvR.fuera.concat(bvR.polvo===false?["proteina-polvo"]:[]),emb:bvR.sexo!=="h"&&!!bvR.emb,sn:sc>=2,meta:G,sug:G?function(){bvR.sem=(bvR.sem+1)%1e6;return genDieta(bvDieO(sc));}:null,fin:function(M){bvR.dieM=M;bvKeep();}});}
function bvArmar(t){var B=bvSer(t);if(B){var c=bvR.deps[t];serAbrir({k:t,tt:"Mis sesiones",D:c.mia||{},L:B.L(),fin:function(D){B.mia(c,D);bvKeep();}});return;}
  var y=t==="yog",p=bvR.deps.yog;
  armAbrir({tipo:t,D:y?armYoDe(p.mia):armSan(bvR.rutM),zonas:bvR.zonas,eq:bvR.lugar==="casa"?EJEQ.casa.concat(bvR.extra):null,sug:y?{nv:p.nv||0,d:p.d}:{min:bvR.min,nivel:bvR.nivel||0,lugar:bvR.lugar,extra:bvR.extra},
    fin:function(D){if(y)armPonYo(p,D);else bvR.rutM=armSan(D);bvKeep();}});}
function bvDepSecs(){return DEPL().filter(function(x){return bvR.deps[x[0]];}).map(function(x){var k=x[0],p=bvR.deps[k];
  return '<h3 class="bvdph">'+x[2]+' '+esc(x[1])+'</h3>'+(k==="yog"?bvSec("¿Ya has hecho yoga?",'<div class="bvopts tiles t3">'+["Nunca","Algunas veces","Seguido"].map(function(t,i){return '<button type="button" class="chip" data-bvyn2="'+i+'" aria-pressed="'+(p.nv===i)+'"><span class="bvot">'+t+'</span></button>';}).join("")+'</div>'):bvSer(k)&&bvR.modo!=="mia"?bvSec(bvSer(k).q,'<div class="bvopts tiles">'+bvSer(k).N.map(function(t,i){return '<button type="button" class="chip" data-bvcov="'+k+'|'+i+'" aria-pressed="'+(p.nv===i)+'"><span class="bvot">'+t+'</span></button>';}).join("")+'</div>'):'')+(depRut(k)&&bvR.modo==="mia"?bvArmSec(k):
    bvSec("¿Qué días?",'<div class="bvopts num bvd7">'+DEP_DIAS.map(function(q){return '<button type="button" class="chip" data-bvdd="'+k+'|'+q+'" aria-pressed="'+(p.d.indexOf(q)>=0)+'">'+DEP_COR[q]+'</button>';}).join("")+'</div>'+
      '<label class="bvf"><span>Cuánto tiempo cada día</span><select data-bvdm="'+k+'">'+DEP_MIN.concat(DEP_MIN.indexOf(p.min)<0?[p.min]:[]).sort(function(a,b){return a-b;}).map(function(m){return '<option value="'+m+'"'+(m===p.min?' selected':'')+'>'+depMinTx(m)+'</option>';}).join("")+'</select></label>'));}).join("");}
function bvYoLuego(k){return depRut(k)&&bvR.modo==="mia"&&!bvR.deps[k].mia;}
function bvDepFalta(){var K=Object.keys(bvR.deps);if(bvR.gym!==true&&!K.length&&!bvR.ning)return "Elige al menos un deporte, o «Ninguno por ahora».";
  if(bvR.gym===true&&bvR.nivel==null)return "Elige cuánto has entrenado con pesas.";
  if(bvR.deps.yog&&bvR.deps.yog.nv==null)return "Elige si ya has hecho yoga.";
  if(bvR.modo!=="mia"){var sn=K.filter(function(k){return bvSer(k)&&bvR.deps[k].nv==null;})[0];if(sn)return bvSer(sn).f;}
  var s=K.filter(function(k){return !bvR.deps[k].d.length&&!bvYoLuego(k);})[0];return s?"Elige qué días haces "+depNom(s).toLowerCase()+".":null;}
function bvDepClic(t){var b=t.closest("[data-bvdep]"),k,D=bvR.deps;
  if(b){k=b.dataset.bvdep;
    if(k==="ning"){bvR.ning=!bvR.ning;if(bvR.ning){bvR.gym=false;bvR.deps={};}}
    else if(k==="gym"){bvR.gym=bvR.gym!==true;bvR.ning=false;}
    else if(D[k])delete D[k];else if(Object.keys(D).length<8){D[k]={d:[],min:k==="yog"?30:k==="cor"||k==="nat"||k==="bic"?45:60,h:""};bvR.ning=false;}
    bvKeep();return true;}
  if((b=t.closest("[data-bvdd]"))){var q=b.dataset.bvdd.split("|"),p=D[q[0]];if(p){var i=p.d.indexOf(q[1]);if(i>=0)p.d.splice(i,1);else p.d.push(q[1]);p.d=DEP_DIAS.filter(function(x){return p.d.indexOf(x)>=0;});}bvKeep();return true;}
  if((b=t.closest("[data-bvcov]"))){var nq=b.dataset.bvcov.split("|");if(D[nq[0]])coNivel(D[nq[0]],+nq[1]);bvKeep();return true;}
  if((b=t.closest("[data-bvyn2]"))){if(D.yog)D.yog.nv=+b.dataset.bvyn2;bvKeep();return true;}
  return false;}
/* en "Tu plan": cada deporte con sus días. Con alguna pregunta de salud en "sí" no se enseña hasta el visto bueno */
function bvDepPlan(){var K=Object.keys(bvR.deps);if(!K.length||((bvSi(bvR.parq)>0||bvR.parqG)&&!bvR.vb))return "";
  return bvSec('<span class="bvsi">'+bvIc("star")+'</span>'+(K.length>1?'Tus deportes':'Tu deporte'),'<ul class="bvdays">'+K.map(function(k){var p=bvR.deps[k],x=depDe(k);
    return '<li><span class="bvdd">'+x[2]+'</span><span class="bvdx"><b>'+esc(x[1])+'</b><small>'+(bvYoLuego(k)?'La armas después en Entreno':p.d.map(function(q){return DEP_COR[q];}).join(", ")+' · '+depMinTx(p.min)+(depRut(k)&&!bvR.emb&&!(k==="nat"&&p.nv===0&&!p.mia)?k==="yog"?' · con rutina guiada':k==="box"?' · con rounds y reloj':eqEs(k)?' · con calentamiento y práctica':' · con plan y guía':''))+'</small></span></li>';}).join("")+'</ul>');}
/* las respuestas de deportes viven en cfg.dep, lo mismo que se edita en Más → Tus deportes */
function bvDepCarga(){if(bvR.come!=="mia"&&bvR.come!=="app")bvR.come=null;if(PF.DIETA&&PF.DIETA.mia){bvR.come="mia";bvR.dieM=ardDe(PF.DIETA);}
  if(bvR.modo!=="mia"&&bvR.modo!=="app")bvR.modo=null;if(PF.RUT&&PF.RUT.mia){bvR.modo="mia";bvR.rutM=armDe(PF.RUT);}else if(!bvR.modo&&depRuts().some(function(k){var p=depPlan()[k];return p&&p.mia;}))bvR.modo="mia";bvR.rutM=armSan(bvR.rutM);
  bvR.deps=JSON.parse(JSON.stringify(depPlan()));if(bvR.gym==null&&PF.RUT)bvR.gym=true;bvR.ning=false;}
function bvDepGuarda(){var C=JSON.parse(JSON.stringify(sget("cfg")||{})),D=JSON.parse(JSON.stringify(bvR.deps));
  depRuts().forEach(function(k){var p=D[k];if(!p)return;if(bvR.modo!=="mia")delete p.mia;if(bvYoLuego(k))p.arm=1;else delete p.arm;
    if(bvR.sexo!=="h"&&bvR.emb)p.emb=1;else delete p.emb;});
  D=depSanPlan(D)||{};if(Object.keys(D).length)C.dep=D;else delete C.dep;sput("cfg",C);}
function bvObjHTML(){var im=bvImc(),L=[["ganar","Ganar músculo","💪","Comes un poco más de lo que gastas"],["bajar","Bajar grasa","🔥","Comes un poco menos, cuidando el músculo"],
      ["recomp","Las dos cosas","⚖️","Bajar grasa y ganar músculo poco a poco"],["mantener","Quedarme igual","🎯","Mismo peso, mejores hábitos"]];
  if(im!=null&&im<18.5)L=L.filter(function(o){return o[0]!=="bajar";});
  return bvSec("¿Qué quieres lograr?",bvOpts("objetivo",L,0,"tiles big"),"Lo puedes cambiar después.")+(im!=null&&im<18.5?'<p class="small muted">Con tu peso y estatura no se recomienda bajar de peso.</p>':'');}
function bvCuenta(n){return n?' <span class="ftag">'+n+'</span>':'';}
/* ===== gustos de comida (18 dic 2026, ver gustos.js) ===== */
var BVGM=[["si","👍","Me gusta"],["no","👎","No me gusta"],["al","⚠️","Alergia"]];
function bvAdd(L,x){if(L.indexOf(x)<0)L.push(x);}
function bvDel(L,x){var i=L.indexOf(x);if(i>=0)L.splice(i,1);}
/* estado de un alimento de la lista: al (alergia marcada), alx (lleva un alérgeno marcado), no, nog (no come el grupo), si o "" */
function bvGEst(it){var A=ALIM[it.ids[0]];
  if(it.ids.some(function(x){return bvR.alerA.indexOf(x)>=0;}))return "al";
  if(it.ids.some(function(x){return ALIM[x].al.some(function(a){return bvR.alergias.indexOf(a)>=0;});}))return "alx";
  if(it.ids.some(function(x){return bvR.fuera.indexOf(x)>=0;}))return "no";
  if(bvR.fuera.indexOf(A.g)>=0)return "nog";
  if(it.ids.some(function(x){return bvR.gustaA.indexOf(x)>=0;}))return "si";return "";}
/* marcar en el modo elegido; tocar otra vez lo quita */
function bvGMarca(ids,m,toggle){var A0=ids.filter(function(x){return ALIM[x];});if(!A0.length)return;
  var ya=m==="si"?A0.every(function(x){return bvR.gustaA.indexOf(x)>=0;}):m==="no"?A0.every(function(x){return bvR.fuera.indexOf(x)>=0&&bvR.alerA.indexOf(x)<0;}):A0.every(function(x){return bvR.alerA.indexOf(x)>=0;});
  A0.forEach(function(x){bvDel(bvR.gustaA,x);bvDel(bvR.fuera,x);bvDel(bvR.alerA,x);});
  bvR.gnote="";
  if(ya&&toggle)return;
  if(m==="si")A0.forEach(function(x){bvAdd(bvR.gustaA,x);});
  if(m==="no")A0.forEach(function(x){bvAdd(bvR.fuera,x);});
  if(m==="al"){var nuevos=[];A0.forEach(function(x){bvAdd(bvR.alerA,x);bvAdd(bvR.fuera,x);ALIM[x].al.forEach(function(a){if(bvR.alergias.indexOf(a)<0){bvR.alergias.push(a);nuevos.push(a);}});});
    if(nuevos.length)bvR.gnote="También marqué alergia a "+nuevos.map(function(a){return ALG[a].replace(/ \(.*\)/,"");}).join(" y ")+", porque "+(A0.length>1?"esos alimentos la llevan":"ese alimento la lleva")+". Así se quita todo lo que la lleve. Si no es así, quítala arriba en Alergias.";}}
function bvGPlat(id,m){var si=bvR.siPlat,no=bvR.noPlat,ya=m==="si"?si.indexOf(id)>=0:no.indexOf(id)>=0;bvDel(si,id);bvDel(no,id);if(ya)return;bvAdd(m==="si"?si:no,id);}
/* platillos que quedan con lo marcado, por tiempo de comida */
function bvGQuedan(){var fu=bvR.fuera.slice();if(bvR.polvo===false)fu.push("proteina-polvo");var c={des:0,pre:0,fuerte:0};
  PLAT.forEach(function(pl){if(platOk(pl,bvR.alergias,fu)&&bvR.noPlat.indexOf(pl.id)<0&&!(bvR.emb&&pl.crudo))c[pl.t]++;});return c;}
function bvGusHTML(){
  var m=bvR.gmode,tab=bvR.gtab,h="",cnt={si:bvR.gustaA.length+bvR.siPlat.length,no:bvR.fuera.filter(function(x){return ALIM[x];}).length+bvR.noPlat.length,al:bvR.alerA.length};
  h+='<div class="bvgm" role="radiogroup" aria-label="Qué vas a marcar">'+BVGM.map(function(x){return '<button type="button" role="radio" class="m-'+x[0]+'" data-gm="'+x[0]+'" aria-checked="'+(m===x[0])+'"><span class="gi" aria-hidden="true">'+x[1]+(cnt[x[0]]?'<b>'+cnt[x[0]]+'</b>':'')+'</span>'+x[2]+'</button>';}).join("")+'</div>';
  h+='<p class="bvhint">'+(m==="si"?"Toca lo que te gusta: esos platillos salen primero.":m==="no"?"Toca lo que no comes: no te va a salir.":"Toca lo que te da alergia: se quita eso y todo lo que lleve su alérgeno.")+'</p>';
  h+='<div class="bvgt" role="tablist"><button type="button" role="tab" data-gt="ali" aria-selected="'+(tab==="ali")+'">Alimentos</button><button type="button" role="tab" data-gt="pla" aria-selected="'+(tab==="pla")+'">Platillos</button></div>';
  if(tab==="ali"){
    var C=GUS_CAT.filter(function(c){return c[0]===bvR.gcat;})[0]||GUS_CAT[0];
    h+='<div class="bvgc">'+GUS_CAT.map(function(c){var n=GUS_IT.filter(function(it){return it.c===c[0]&&bvGEst(it);}).length;
      return '<button type="button" data-gc="'+c[0]+'" aria-pressed="'+(c[0]===C[0])+'"><span aria-hidden="true">'+c[2]+'</span>'+esc(c[1])+(n?' <b>'+n+'</b>':'')+'</button>';}).join("")+'</div>';
    if(C[3]){var off=bvR.fuera.indexOf(C[3])>=0;h+='<label class="bvgall"><input type="checkbox" data-gg="'+C[3]+'"'+(off?' checked':'')+'> <span>No como nada de '+esc(C[1].toLowerCase())+'</span></label>';}
    var EL={si:"👍",no:"👎",nog:"👎",al:"⚠️",alx:"⚠️"},TX={si:"Me gusta",no:"No me gusta",nog:"No lo comes",al:"Alergia",alx:"Por alergia"};
    h+='<div class="bvgg">'+GUS_IT.filter(function(it){return it.c===C[0];}).map(function(it){var e=bvGEst(it),dis=e==="alx"||e==="nog";
      return '<button type="button" class="bvfood'+(e?' s-'+e:'')+'" data-gf="'+it.k+'"'+(dis?' disabled':'')+' aria-pressed="'+(!!e&&!dis)+'"><span class="fe" aria-hidden="true">'+it.e+'</span><span class="fn">'+esc(it.n)+'</span>'+
        (e?'<span class="fb"><i aria-hidden="true">'+EL[e]+'</i>'+TX[e]+'</span>':'')+'</button>';}).join("")+'</div>';}
  else{
    if(m==="al")h+='<p class="small muted">Las alergias se marcan en Alimentos o arriba. Aquí marca platillos que te gustan o no.</p>';
    var fu=bvR.fuera.slice();if(bvR.polvo===false)fu.push("proteina-polvo");
    var T=[["des","Desayunos y licuados"],["pre","Pre-entreno"],["fuerte","Comidas y cenas"]],ok=PLAT.filter(function(pl){return platOk(pl,bvR.alergias,fu);});
    h+=T.map(function(t){var L=ok.filter(function(pl){return pl.t===t[0];});if(!L.length)return "";
      return '<p class="bvgh">'+t[1]+' <span>'+L.length+'</span></p><div class="bvgp">'+L.map(function(pl){var e=bvR.siPlat.indexOf(pl.id)>=0?"si":bvR.noPlat.indexOf(pl.id)>=0?"no":"";
        return '<button type="button" class="bvplat'+(e?' s-'+e:'')+'" data-gp="'+pl.id+'" aria-pressed="'+!!e+'"><span class="fe" aria-hidden="true">'+gusPlatIc(pl,ALIM)+'</span><span class="fn">'+esc(pl.n)+'</span>'+
          (e?'<span class="fb" aria-label="'+(e==="si"?"Me gusta":"No me gusta")+'">'+(e==="si"?"👍":"👎")+'</span>':'')+'</button>';}).join("")+'</div>';}).join("");}
  if(bvR.gnote)h+='<p class="bvgn">'+esc(bvR.gnote)+'</p>';
  /* escribirlo */
  var R=bvR.gres,w='<div class="bvgw"><label for="bvgq">¿No está en la lista? Escríbelo</label><div class="bvgwi"><input id="bvgq" type="text" maxlength="120" autocomplete="off" enterkeyhint="search" placeholder="Ej.: chilaquiles, nuez, mariscos" value="'+esc(bvR.gq)+'" data-gq="1">'+
    '<button type="button" class="btn ghost sm" data-gb="1">'+bvIc("search")+'Buscar</button></div><p class="bvhint">Se marca como <b>'+BVGM.filter(function(x){return x[0]===m;})[0][2].toLowerCase()+'</b>. Lo que escribes no se manda a la IA.</p>';
  if(R&&R.length)w+='<ul class="bvgr">'+R.map(function(r,i){var ids=r.ids.slice(),txt;
      if(m!=="al")r.alIds.forEach(function(x){bvAdd(ids,x);});
      var pl=!r.ids.length&&!r.al.length&&m!=="al"?r.pl:[];
      if(m==="al"&&(r.al.length||r.ids.length))txt=(r.al.length?"Alergia a "+r.al.map(function(a){return ALG[a].replace(/ \(.*\)/,"");}).join(", "):"")+(r.ids.length?(r.al.length?" y ":"")+bvGNom(r.ids):"");
      else if(ids.length)txt=bvGNom(ids);
      else if(pl.length)txt=pl.length+" platillo"+(pl.length>1?"s":"")+": "+pl.slice(0,3).map(function(id){return PLAT.filter(function(x){return x.id===id;})[0].n;}).join(", ")+(pl.length>3?"…":"");
      if(txt)return '<li><span><b>«'+esc(r.t)+'»</b> → '+esc(txt)+'</span><button type="button" class="btn pri sm" data-gr="'+i+'">Marcar</button></li>';
      return '<li class="nf"><span><b>«'+esc(r.t)+'»</b>: no lo encontré en la app.'+(m==="al"?' Lo guardo para avisarte en tu plan.':' Si es otro nombre de algo de la lista, márcalo arriba.')+'</span></li>';}).join("")+'</ul>';
  if(bvR.alerTxt.length)w+='<div class="bvgx"><p class="small">Alergias que la app no reconoce (revisa cada platillo):</p><div>'+bvR.alerTxt.map(function(t,i){return '<button type="button" class="chip" data-gx="'+i+'">'+esc(t)+' '+bvIc("x")+'</button>';}).join("")+'</div></div>';
  w+='</div>';
  var q=bvGQuedan(),cu=bvR.comidas!==3,falta=[];if(!q.des&&!q.pre)falta.push("desayuno");if(cu&&!q.pre)falta.push("pre-entreno");if(q.fuerte<2)falta.push("comida y cena");
  var st='<p class="bvgq'+(falta.length?' warn':'')+'">'+(falta.length?'Con lo que marcaste no quedan platillos de '+falta.join(", ")+'. Desmarca algo o pide un plan a un nutriólogo.':
    'Quedan <b>'+(q.des+q.pre+q.fuerte)+'</b> platillos para ti: '+q.des+' desayunos, '+q.pre+' pre-entrenos y '+q.fuerte+' comidas y cenas.')+'</p>';
  return bvSec("Tus gustos",h+st)+bvSec("",w);}
function bvGNom(ids){var N=[];GUS_IT.forEach(function(it){if(it.ids.some(function(x){return ids.indexOf(x)>=0;}))N.push(it.n);});
  return N.length>4?N.slice(0,4).join(", ")+" y "+(N.length-4)+" más":N.join(", ");}
function bvGAplica(r){var m=bvR.gmode;
  if(m==="al"){r.al.forEach(function(a){bvAdd(bvR.alergias,a);});if(r.ids.length)bvGMarca(r.ids,"al",false);return;}
  var ids=r.ids.slice();r.alIds.forEach(function(x){bvAdd(ids,x);});
  if(ids.length){bvGMarca(ids,m,false);return;}
  r.pl.forEach(function(id){bvDel(bvR.siPlat,id);bvDel(bvR.noPlat,id);bvAdd(m==="si"?bvR.siPlat:bvR.noPlat,id);});}
function bvGBusca(){var R=gusBusca(bvR.gq,{ALIM:ALIM,ALG:ALG,PLAT:PLAT,lg:LG});bvR.gres=R;
  if(bvR.gmode==="al")R.forEach(function(r){if(!r.al.length&&!r.ids.length){var t=r.t.replace(/[<>"'`\\]/g,"").slice(0,40);if(t&&bvR.alerTxt.indexOf(t)<0&&bvR.alerTxt.length<10)bvR.alerTxt.push(t);}});}

/* Fase 3 (18 dic 2026): enfermedades que necesitan dieta indicada por un profesional → sin plan de comida (gen-dieta.js).
   Solo se pregunta sí/no (no cuál) y solo se guarda si fue sí (BV.salud), como las preguntas de salud y el SCOFF. Al rehacer el plan se pregunta otra vez. */
function bvSaludHTML(){var v=bvR.salud;
  return '<div class="bvyn solo'+(v!=null?' done':'')+'"><div class="bvq"><span class="bvqn">'+bvIc("heart")+'</span><p>¿Tienes alguna enfermedad que necesite una dieta indicada por tu médico? Por ejemplo: del riñón, diabetes, presión alta, del hígado o del corazón.</p></div>'+
    '<div class="bvsn" role="group"><button type="button" data-bvsal="1" aria-pressed="'+(v===1)+'">Sí</button><button type="button" data-bvsal="0" aria-pressed="'+(v===0)+'">No</button></div></div>'+
    (v===1?'<p class="alert">'+esc(GDI_SALUD)+'</p>':'');}
function bvPlanHTML(P){
  var r=P.rut,d=P.die,sn=d.sinNumeros,DN={lun:"Lun",mar:"Mar",mie:"Mié",jue:"Jue",vie:"Vie",sab:"Sáb",dom:"Dom"},rt="",cm="";
  var h=bvHd(8);
  if(P.parq&&!bvR.vb)rt='<p class="alert">Tu entrenamiento sale cuando tengas el visto bueno de tu médico.</p><label class="bvc"><input type="checkbox" data-bvck="vb"> <span>Ya lo tengo.</span></label>';
  else if(!r)rt=bvR.gym===true?'<p class="bvhint">La armas después en Entreno.</p>':"";
  else{var K=Object.keys(r.dias);
    rt='<ul class="bvdays">'+K.map(function(k){var x=r.dias[k];return '<li><span class="bvdd">'+DN[k]+'</span><span class="bvdx"><b>'+esc(x.t)+'</b><small>'+x.ex.length+' ejercicios · '+x.min+' min</small></span></li>';}).join("")+'</ul>';
    if(r.faltan.length)rt+='<p class="small">No encontré ejercicio para '+esc(r.faltan.map(function(x){return musGrTx(x.g).toLowerCase();}).join(", "))+' con lo que marcaste (equipo, nivel, molestias y ejercicios que no quieres). Pregúntale a un fisioterapeuta o entrenador.</p>';
    if(bvR.emb&&bvR.sexo!=="h")rt+='<p class="alert">'+GR_EMB+'</p>';
    rt+='<p class="bvnote">'+'Cada semana la app te dice cuántas reps dejar de sobra en cada serie.'+'</p>';
    if(r.cortos.length)rt+='<p class="small muted">Con '+bvR.min+' min no alcanzan las series mínimas para '+esc(r.cortos.map(function(x){return musGrTx(x).toLowerCase();}).join(", ").replace(/, ([^,]*)$/," y $1"))+'. Si puedes, sube los minutos o los días.</p>';
    rt='<p class="bvmeta">'+K.length+' días por semana</p>'+rt;}
  if(d.porSalud)cm='<p class="alert">'+esc(GDI_SALUD)+'</p>';
  else{if(sn)cm='<p class="alert">Por tus respuestas, tu plan va sin calorías ni peso. Si te preocupa cómo comes, habla con un profesional de la salud. En México: Línea de la Vida 800 911 2000 (gratis, 24 h).</p>';
    if(d.faltan.length)cm+='<p class="alert">La app todavía no tiene menús sin todo lo que no puedes comer. Pide un plan a un nutriólogo.</p>';
    else{if(d.porArmar)cm+='<p class="bvhint">La armas después en Comida.</p>';if(!sn&&d.kcal)cm+='<div class="bvstats"><div><b>'+d.kcal.toLocaleString("es-MX")+'</b><span>kcal al día</span></div><div><b>'+d.p+' g</b><span>de proteína al día, mínimo</span></div></div>';
      var ML=[["des","Desayuno"],["pre","Pre-entreno"],["com","Comida"],["cen","Cena"]];
      cm+=d.menus.map(function(m,i){return '<div class="bvmenu"><p class="bvmt">Menú '+"AB".charAt(i)+'</p><ul>'+ML.filter(function(x){return m[x[0]];}).map(function(x){
        return '<li><span>'+x[1]+'</span>'+esc(m[x[0]].n)+'</li>';}).join("")+'</ul></div>';}).join("");}}
  d.notas.forEach(function(x){cm+='<p class="'+(/^Escribiste alergias/.test(x)?'alert':'small muted')+'">'+esc(x)+'</p>';});
  h+=(rt?bvSec('<span class="bvsi">'+bvIc("gym")+'</span>'+(r?(r.mia?'Tu rutina de gym':'Rutina de gym'):P.parq&&!bvR.vb?'Tu entrenamiento':'Tu rutina de gym'),rt):'')+bvDepPlan()+bvSec('<span class="bvsi">'+bvIc("food")+'</span>Comida',cm);
  if(!(d.mia&&(!r||r.mia)))h+='<div class="bvalt"><p>¿No te convence? Te armo otras opciones con '+(r&&!r.mia&&!d.mia?'ejercicios y ':'')+(d.mia?'ejercicios distintos':'platillos distintos')+', con las mismas reglas.</p><button type="button" class="btn ghost sm" data-bvsem="1">'+bvIc("re")+'Ver otras opciones</button>'+
    (bvR.act&&typeof bvR.sem0==="number"&&bvR.sem!==bvR.sem0?'<button type="button" class="btn ghost sm" data-bvsem0="1">Mismos ejercicios y platillos de antes</button>':'')+'</div>';
  return h+bvFt('<button type="button" class="btn pri" data-bvfin="1">'+(bvR.act?'Guardar mi plan nuevo':'Empezar')+'</button>');}

function bvMin(){return bvR.sigue?3:bvR.act?1:0;}
/* "Configurar después": guarda lo que haya con valores seguros y abre la app (ver la nota de arriba) */
function bvLater(){
  var k=Math.max(3,Math.min(7,bvP===4?3:bvP===7?6:bvP)),sexo=bvR.sexo==="m"?"m":"h",parq=bvSi(bvR.parq)>0||!!bvR.parqG,die;
  var rut=bvR.gym!==true?null:bvR.modo==="mia"?bvRutMia():genRutina({dias:bvR.dias,min:bvR.min,nivel:bvR.nivel==null?0:bvR.nivel,lugar:bvR.lugar,extra:bvR.extra,zonas:bvR.zonas,no:bvR.no,enfasis:bvR.enfasis||null,desde:iso(mondayOf(TODAY)),semilla:bvR.sem});
  if(k>=6&&bvR.salud===0&&bvR.come==="mia"&&!ardFalta(bvDieM())&&!ardChoca(bvDieM(),bvR.alergias,!!bvR.emb).length)die=bvDieMia(2);
  else if(k>=6&&bvR.salud!=null&&!(bvR.come==="mia"&&bvR.salud===0&&!bvMeta(2))){die=genDieta({sexo:sexo,edad:bvEdad(),peso:bvR.peso,estatura:bvR.estatura,nivel:bvR.nivel||0,dias:bvDias(),deps:bvR.deps,sinGym:bvR.gym!==true,objetivo:bvR.objetivo,comidas:bvR.comidas,
      salud:bvR.salud===1,polvo:bvR.polvo,alergias:bvR.alergias,fuera:bvR.fuera,embarazo:sexo==="m"&&!!bvR.emb,scoff:2,           // SCOFF sin contestar: sin números ni déficit
      gusta:bvGusta(),gustaA:bvR.gustaA,siPlat:bvR.siPlat,noPlat:bvR.noPlat,semilla:bvR.sem});
    bvAlerTxt(die);
    die.notas=die.notas.map(function(x){return /^Por tus respuestas sobre la comida/.test(x)?"Sin calorías ni peso hasta que termines de configurar.":x;});}
  else die={bmr:0,get:0,kcal:0,p:0,l:0,h:0,ritmo:0,sinNumeros:true,pend:true,objetivo:bvR.objetivo||"mantener",notas:[],menus:[],faltan:[]};
  var r={};BVRK.forEach(function(x){r[x]=bvR[x];});r.edad=bvEdad();if(bvR.emb)r.emb=1;
  var old=sget("perfil"),p=old&&old.p?JSON.parse(JSON.stringify(old.p)):{};
  p.RUT=parq&&!bvR.vb?null:rut;p.DIETA=die;p.BV={v:1,ng:bvR.gym===true?0:1,fecha:iso(TODAY),r:r,parq:parq&&!bvR.vb?1:0,sn:1,salud:die.porSalud?1:0,pend:k};
  bvGuarda(p);}
/* "Terminar de configurar" (Hoy y Ajustes): retoma en la pantalla donde se quedó, con sus respuestas */
function bvPendOn(){return !!(typeof PF!=="undefined"&&PF.BV&&PF.BV.pend);}
function bvPendHTML(){if(!bvPendOn())return "";var dm=!!(PF.DIETA&&PF.DIETA.menus&&PF.DIETA.menus.length);
  return '<p><b>Te falta terminar de configurar.</b> '+(!dm?'Tu plan de comida sale':'Las calorías y tu peso salen')+' cuando contestes unas preguntas más.</p>'+
    '<button type="button" class="btn pri sm" data-bvsig="1">Terminar de configurar</button>';}
function bvSigue(){var B=PF.BV;if(!B||!B.pend)return;var o=B.r&&typeof B.r==="object"?B.r:{};
  BVRK.forEach(function(k){var v=o[k];if(v==null)return;if(Array.isArray(bvR[k])){if(Array.isArray(v))bvR[k]=v.filter(function(x){return typeof x==="string";});}else bvR[k]=v;});
  if(typeof bvR.sem!=="number"||!isFinite(bvR.sem))bvR.sem=Math.floor(Math.random()*1e6);
  bvP=Math.max(3,Math.min(7,+B.pend||3));if(bvP===4)bvP=3;if(bvP===7)bvP=6;
  bvR.edad0=typeof o.edad==="number"?o.edad:null;bvR.parqG=B.parq===1;bvR.emb=!!o.emb;bvR.salud=B.salud?1:PF.DIETA&&PF.DIETA.menus&&PF.DIETA.menus.length?0:null;
  bvDepCarga();
  bvR.parq=[];bvR.scoff=[];bvR.vb=false;bvR.lgT=bvR.lgP=true;bvR.sigue=true;bvOpen();}
document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("[data-bvsig]"))bvSigue();});
function bvKeep(){var b=$("bv"),y=b.scrollTop;bvRender();b.scrollTop=y;}
function bvRender(){var b=$("bv");if(!b)return;var p0=bvRender.p;b.innerHTML=bvHTML();b.scrollTop=0;
  /* efectos (18 dic 2026): al cambiar de paso, el contenido entra deslizándose hacia el lado al que vas */
  if(p0!=null&&p0!==bvP&&typeof fx==="function")fx(b.querySelector(".bvbox"),bvStep(bvP)>bvStep(p0)?"bvfw":"bvbk",400);bvRender.p=bvP;}
function bvOpen(){var b=$("bv");if(!b)return;b.hidden=false;document.documentElement.classList.add("bvon");bvRender();}
function bvClose(){var b=$("bv");if(b)b.hidden=true;document.documentElement.classList.remove("bvon");}
function bvSave(){
  var P=bvPlan(),r={};
  BVRK.forEach(function(k){r[k]=bvR[k];});
  r.edad=bvEdad();if(bvR.emb&&bvR.sexo!=="h")r.emb=1;
  var old=sget("perfil"),p=old&&old.p?JSON.parse(JSON.stringify(old.p)):{};
  if(bvR.act)bvHist(p,P);
  p.RUT=P.parq&&!bvR.vb?null:P.rut;p.DIETA=P.die;p.BV={v:1,ng:bvR.gym===true?0:1,fecha:iso(TODAY),r:r,parq:P.parq&&!bvR.vb?1:0,sn:P.die.sinNumeros?1:0,salud:P.die.porSalud?1:0};
  bvGuarda(p);}
/* Actualizar el plan (18 dic 2026, pedido por Marcos): el plan anterior se guarda en RUTH/DIETAH (máx. 8) y el nuevo empieza hoy
   (mañana si hoy ya registraste series, para no mezclar ejercicios en el mismo día). La app usa en cada fecha el plan vigente. */
function bvHist(p,P){var d=iso(typeof rawDone==="function"&&rawDone(TODAY)>0?addD(TODAY,1):TODAY),ini=iso(mondayOf(TODAY));
  function push(k,x,des){if(!x||typeof x!=="object")return;var o=JSON.parse(JSON.stringify(x));if(!o.desde)o.desde=des;if(o.desde>=d)return;
    p[k]=(Array.isArray(p[k])?p[k]:[]).filter(function(y){return y&&y.desde&&y.desde<o.desde;}).concat([o]).slice(-8);}
  push("RUTH",p.RUT,ini);push("DIETAH",p.DIETA,PF.BV&&PF.BV.fecha?iso(mondayOf(fromIso(PF.BV.fecha))):ini);
  if(P.rut&&p.RUT)P.rut.desde=d;P.die.desde=d;}
function bvGuarda(p){
  bvDepGuarda();
  sput("perfil",{p:p});
  lgSave();                                                                       // constancia del consentimiento (versión y fecha)
  try{localStorage.setItem(BVK,"ok");}catch(e){}
  location.reload();}

/* "Rehacer mi plan" (Ajustes, solo perfiles de la bienvenida): vuelve a abrirla con las respuestas de antes, menos fecha y cuestionarios */
var BVRK=["come","dieM","modo","rutM","gym","sexo","peso","estatura","nivel","objetivo","dias","min","lugar","extra","zonas","no","enfasis","comidas","polvo","alergias","fuera","gusta","noPlat","gustaA","alerA","siPlat","alerTxt","sem"];
function bvRehacer(){var o=PF.BV&&PF.BV.r;if(o&&typeof o==="object")BVRK.forEach(function(k){var v=o[k];if(v==null)return;
    if(Array.isArray(bvR[k])){if(Array.isArray(v))bvR[k]=v.filter(function(x){return typeof x==="string";});}else bvR[k]=v;});
  if(typeof bvR.sem!=="number"||!isFinite(bvR.sem))bvR.sem=Math.floor(Math.random()*1e6);
  bvDepCarga();
  bvR.parq=[];bvR.scoff=[];bvR.vb=false;bvR.lgT=false;bvR.lgP=false;bvR.sigue=false;bvR.edad0=null;bvR.parqG=false;bvP=1;
  bvR.act=!!(PF.RUT||PF.DIETA);bvR.sem0=bvR.sem;if(bvR.act)bvR.sem=(bvR.sem+1+Math.floor(Math.random()*999))%1e6;   // otras opciones con las mismas reglas (variación sistemática, Kassiano 2022)
  if(bvR.act&&typeof lastWeight==="function"){var w=lastWeight();if(typeof w==="number"&&w>=35&&w<=250)bvR.peso=Math.round(w*10)/10;}   // el peso más reciente que registró
  bvOpen();}
document.addEventListener("click",function(e){if(!e.target.closest)return;if(e.target.closest("[data-bvre]"))bvRehacer();
  else if(e.target.closest("[data-actz]")){try{localStorage.setItem(ACTK,iso(addD(TODAY,7)));}catch(er){}renderIntro();toast("Te lo recuerdo en una semana.");}});
/* ===== Actualizar el plan cada 6 semanas (18 dic 2026, pedido por Marcos: "recomienda hacerlo cada cierto tiempo, pero que se
   pueda cuando el usuario quiera"). Solo perfiles de la bienvenida (PF.BV); la app de Marcos no cambia.
   Por qué 6 semanas: es lo que dura un bloque (mesociclo) en la práctica: en 246 atletas de fuerza y físico la descarga cae cada
   5.6 ± 2.3 semanas (Rogerson 2024, Sports Med Open 10:29) y los entrenadores la ponen cada 4 a 6 (Bell 2022, Front Sports Act
   Living 4:1073223); la app ya cuenta bloques de 6 semanas con descarga. Cambiar ejercicios de forma ordenada ayuda, pero cambiar
   muy seguido estorba (Kassiano 2022, J Strength Cond Res 36:1753). En la dieta, las calorías se ajustan con la tendencia del peso
   (Iraki 2019, Sports 7:154): al actualizar se pide el peso de hoy y se recalculan. "En una semana" pospone el aviso 7 días. ===== */
var ACT_SEM=6,ACTK="pvmui:act";
function actProx(){return PF.BV&&/^\d{4}-\d\d-\d\d$/.test(PF.BV.fecha||"")?addD(fromIso(PF.BV.fecha),ACT_SEM*7):null;}
function actDue(){if(!PF.BV||PF.BV.pend||!(PF.RUT||PF.DIETA))return 0;var x=actProx();if(!x||ddiff(TODAY,x)<0)return 0;
  var z=null;try{z=localStorage.getItem(ACTK);}catch(e){}if(z&&z>iso(TODAY))return 0;
  return Math.floor(ddiff(TODAY,fromIso(PF.BV.fecha))/7);}
function actHTML(){var w=actDue();if(!w)return "";
  return '<p><b>Toca actualizar tu plan.</b> Llevas '+w+' semanas con él. Se recomienda cada '+ACT_SEM+' semanas: tu peso y tu fuerza ya cambiaron. Tus registros no se borran.</p>'+
    '<div class="actb"><button type="button" class="btn pri sm" data-bvre="1">Actualizar mi plan</button> <button type="button" class="btn ghost sm" data-actz="1">En una semana</button></div>';}
function actAjHTML(){var x=actProx(),f=PF.BV&&PF.BV.fecha?fromIso(PF.BV.fecha):null,fd=function(d){return d.getDate()+" "+MES3[d.getMonth()];};
  return '<p class="small muted">'+(f?'Tu plan es del '+fd(f)+'. ':'')+'Se recomienda actualizarlo cada '+ACT_SEM+' semanas'+(x?(ddiff(TODAY,x)<0?' (el '+fd(x)+')':' (ya toca)'):'')+
    ', pero puedes hacerlo cuando quieras. '+(PF.RUT&&PF.RUT.mia?'Tu rutina se queda como la armaste; se recalcula tu dieta con tu peso de hoy.':'Se vuelven a armar tu rutina y tu dieta con tus respuestas y tu peso de hoy.')+' Tus registros no se borran.</p>'+
    '<button type="button" class="btn ghost sm" data-bvre="1">Actualizar mi plan</button>';}
(function(){var b=$("bv");if(!b)return;
  b.addEventListener("click",function(e){var t=e.target;
    if(t.closest("[data-bvya]")){try{localStorage.setItem(BVK,"ya");}catch(er){}bvClose();bvGate();return;}
    var g=t.closest("[data-bvgo]");if(g){var dir=+g.dataset.bvgo;if(dir>0){var f=bvFalta();if(f){$("bverr").textContent=f;return;}}bvP=bvMove(dir);bvRender();return;}
    if(t.closest("[data-bvfin]")){bvSave();return;}
    if(t.closest("[data-bvlat]")){bvLater();return;}
    if(t.closest("[data-bvsem]")){bvR.sem=(bvR.sem+1)%1e6;bvRender();return;}
    if(t.closest("[data-bvsem0]")){bvR.sem=bvR.sem0;bvRender();return;}
    if(t.closest("[data-bvcan]")){bvR.act=false;bvClose();return;}
    if(t.closest("[data-bvcom]")){bvComer();return;}
    var am=t.closest("[data-bvarm]");if(am){bvArmar(am.dataset.bvarm);return;}
    if(bvDepClic(t))return;
    var o=t.closest("[data-bvk]");if(o){var k=o.dataset.bvk,v=o.dataset.bvv;
      if(typeof bvR[k]==="number"||k==="nivel"||k==="dias"||k==="min"||k==="comidas")v=+v;if(k==="polvo")v=v==="true";
      if(o.dataset.bvm){var L=bvR[k],i=L.indexOf(v);if(i>=0)L.splice(i,1);else L.push(v);}else bvR[k]=v;
      if(k==="lugar"&&v==="gym")bvR.extra=[];
      var y=b.scrollTop;bvRender();b.scrollTop=y;return;}
    var gm=t.closest("[data-gm]");if(gm){bvR.gmode=gm.dataset.gm;if(bvR.gmode==="al")bvR.gtab="ali";bvR.gres=null;bvR.gnote="";bvKeep();return;}
    var gt=t.closest("[data-gt]");if(gt){bvR.gtab=gt.dataset.gt;bvKeep();return;}
    var gc=t.closest("[data-gc]");if(gc){bvR.gcat=gc.dataset.gc;bvKeep();return;}
    var gf=t.closest("[data-gf]");if(gf){var it=GUS_IT.filter(function(x){return x.k===gf.dataset.gf;})[0];if(it)bvGMarca(it.ids,bvR.gmode,true);bvKeep();return;}
    var gp=t.closest("[data-gp]");if(gp){bvGPlat(gp.dataset.gp,bvR.gmode==="si"?"si":"no");bvKeep();return;}
    if(t.closest("[data-gb]")){bvGBusca();bvKeep();return;}
    var gr=t.closest("[data-gr]");if(gr){var R=bvR.gres&&bvR.gres[+gr.dataset.gr];if(R)bvGAplica(R);bvR.gres.splice(+gr.dataset.gr,1);bvKeep();return;}
    var gx=t.closest("[data-gx]");if(gx){bvR.alerTxt.splice(+gx.dataset.gx,1);bvKeep();return;}
    var sl=t.closest("[data-bvsal]");if(sl){bvR.salud=+sl.dataset.bvsal;var y3=b.scrollTop;bvRender();b.scrollTop=y3;return;}
    var bn=t.closest("[data-bvnone]");if(bn){var kq=bn.dataset.bvnone,nq=kq==="parq"?BVSALUD.length:BVSCOFF.length;bvR[kq]=[];for(var q=0;q<nq;q++)bvR[kq].push(0);if(kq==="parq")bvR.vb=false;bvKeep();return;}
    var bt=t.closest("[data-bvt]");if(bt){var kt=bt.dataset.bvt,it2=+bt.dataset.i,Lq=kt==="parq"?BVSALUD:BVSCOFF,A2=bvR[kt];
      for(var q2=0;q2<Lq.length;q2++)if(A2[q2]!==1)A2[q2]=0;A2[it2]=A2[it2]===1?0:1;bvKeep();return;}
    var yn=t.closest("[data-bvyn]");if(yn){bvR[yn.dataset.bvyn][+yn.dataset.i]=+yn.dataset.v;var y2=b.scrollTop;bvRender();b.scrollTop=y2;return;}});
  b.addEventListener("change",function(e){var t=e.target;
    if(t.dataset.bvlg){bvR[t.dataset.bvlg==="t"?"lgT":"lgP"]=t.checked;return;}
    if(t.dataset.gg){var g=t.dataset.gg;if(t.checked)bvAdd(bvR.fuera,g);else bvDel(bvR.fuera,g);bvKeep();return;}
    if(t.dataset.bvdm){var dq=bvR.deps[t.dataset.bvdm];if(dq)dq.min=+t.value;return;}
    if(t.dataset.bvck){bvR[t.dataset.bvck]=t.checked;var y=b.scrollTop;bvRender();b.scrollTop=y;return;}
    if(t.dataset.bvn){var k=t.dataset.bvn;bvR[k]=k==="nac"?t.value:(t.value===""?null:+t.value);}});
  b.addEventListener("focusout",function(e){if(e.target.dataset&&e.target.dataset.bvn==="nac"){bvR.nac=e.target.value;bvNacVe();}});
  b.addEventListener("keydown",function(e){if(e.key==="Enter"&&e.target.dataset&&e.target.dataset.gq){e.preventDefault();bvR.gq=e.target.value;bvGBusca();bvKeep();}});
  b.addEventListener("input",function(e){var t=e.target;if(t.dataset.gq){bvR.gq=t.value;return;}if(t.dataset.bvn)bvR[t.dataset.bvn]=t.dataset.bvn==="nac"?t.value:(t.value===""?null:+t.value);});
})();
/* Rutina en pausa por las preguntas de salud (Entreno, norutHTML en app.js): al marcar el visto bueno del médico se arma la rutina con las
   respuestas guardadas (BV.r), desde el lunes de esta semana, y BV.parq pasa a 0. La dieta y lo demás no cambian. */
function norutVb(){var B=PF.BV,o=B&&B.r&&typeof B.r==="object"?B.r:{},A=function(v){return Array.isArray(v)?v.filter(function(x){return typeof x==="string";}):[];};
  var rut=B&&B.ng===1?null:o.modo==="mia"?armRUT(o.rutM,{desde:iso(mondayOf(TODAY)),zonas:A(o.zonas),no:A(o.no)}):genRutina({dias:o.dias||3,min:o.min||60,nivel:o.nivel==null?0:o.nivel,lugar:o.lugar||"gym",extra:A(o.extra),zonas:A(o.zonas),no:A(o.no),enfasis:o.enfasis||null,
    desde:iso(mondayOf(TODAY)),semilla:typeof o.sem==="number"&&isFinite(o.sem)?o.sem:Math.floor(Math.random()*1e6)});
  var old=sget("perfil"),p=old&&old.p?JSON.parse(JSON.stringify(old.p)):null;if(!p||!p.BV)return;
  p.RUT=rut;p.BV.parq=0;sput("perfil",{p:p});location.reload();}
(function(){var v=$("v-entreno");if(!v)return;
  v.addEventListener("change",function(e){if(e.target.id==="norutck"){var b=v.querySelector("[data-norut]");if(b)b.disabled=!e.target.checked;}});
  v.addEventListener("click",function(e){var b=e.target.closest("[data-norut]");if(!b||b.disabled)return;var c=$("norutck");if(c&&c.checked)norutVb();});})();
