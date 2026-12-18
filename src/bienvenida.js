/* ===== bienvenida (fase 2 de la app pública, paso 6, 15 dic 2026)
   Sale solo en un equipo sin perfil, sin registros y que no la haya cerrado: el equipo de Marcos nunca la ve
   (su perfil y sus registros ya están ahí). 9 pantallas (diseño aprobado por Marcos el 15 dic 2026):
   0 inicio (Empezar / Ya uso la app) · 1 edad 18+ y aviso · 2 PAR-Q+ · 3 tú · 4 objetivo · 5 entreno · 6 comida · 7 SCOFF · 8 tu plan.
   Gustos (17 dic 2026, aprobado por Marcos): en "comida" proteínas que prefiere (gusta) y platillos que no quiere (noPlat);
   en "tu plan", "Ver otras opciones" cambia la semilla (sem) de los dos generadores: otros ejercicios y platillos, mismas reglas.
   Reglas: menor de 18 no entra. PAR-Q+ con algún "sí" = sin rutina hasta marcar el visto bueno del médico (la dieta sí sale;
   decidido por Marcos). SCOFF con 2 o más "sí" = plan sin números (sinNumeros) y dónde pedir ayuda. IMC < 18.5 no deja
   "bajar grasa". Al terminar se guarda el perfil (RUT de genRutina, DIETA de genDieta y BV con las respuestas, sin las
   respuestas de salud: solo si hubo "sí") y la app se recarga para leerlo. Nada sale del equipo salvo la sincronización cifrada.
   "Configurar después" (18 dic 2026, pedido por Marcos): de la pantalla 3 a la 7 se puede salir y terminar luego. La edad, los
   términos y el PAR-Q+ (pantallas 1 y 2) no se saltan. Al salir en la pantalla k: rutina con lo que haya (nivel "Nunca" si no
   llegó a contestarlo; el PAR-Q+ con "sí" la sigue bloqueando), plan de comida solo si ya contestó la pantalla 6 (enfermedad y
   alergias); el SCOFF queda sin contestar, así que todo va sin números (sinNumeros) hasta terminar. BV.pend guarda la pantalla
   donde se quedó; Hoy y Ajustes muestran "Terminar de configurar", que retoma ahí (sin volver a pedir edad, términos ni PAR-Q+).
   ===== */
var BVK="pvmui:bv",bvP=0,bvR={dias:3,min:60,lugar:"gym",extra:[],zonas:[],no:[],enfasis:"",comidas:4,polvo:true,alergias:[],fuera:[],gusta:[],noPlat:[],sem:Math.floor(Math.random()*1e6),parq:[],scoff:[],vb:false,salud:null,lgT:false,lgP:false,act:false,sem0:null};
var BVN=["Inicio","Edad","Seguridad","Tú","Objetivo","Entreno","Comida","Tu relación con la comida","Tu plan"];
/* PAR-Q+ 2025, preguntas generales (traducción propia; el original está en eparmedx.com) */
var BVPARQ=["¿Algún médico te ha dicho que tienes un problema del corazón o presión alta?",
 "¿Sientes dolor en el pecho en reposo, en tus actividades diarias o al hacer ejercicio?",
 "¿En los últimos 12 meses has perdido el equilibrio por mareo o has perdido el conocimiento? (Contesta no si el mareo fue por respirar muy rápido, incluso en ejercicio fuerte.)",
 "¿Te han diagnosticado otra enfermedad crónica (además de corazón o presión alta)?",
 "¿Tomas medicamentos recetados para una enfermedad crónica?",
 "¿Tienes (o tuviste en los últimos 12 meses) un problema de huesos, articulaciones o músculos que podría empeorar con más actividad física? (Contesta no si fue antes y hoy no te limita.)",
 "¿Algún médico te ha dicho que solo hagas actividad física con supervisión médica?"];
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
  re:'<path d="M20 11a8 8 0 0 0-14.6-4.5M4 4v4h4M4 13a8 8 0 0 0 14.6 4.5M20 20v-4h-4"/>'};
function bvIc(n){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+BVI[n]+'</svg>';}
function bvSec(t,body,hint){return '<section class="bvsec">'+(t?'<h3 class="bvst">'+t+'</h3>':'')+(hint?'<p class="bvhint">'+hint+'</p>':'')+body+'</section>';}
function bvOpts(k,L,multi,cls){return '<div class="bvopts'+(cls?' '+cls:'')+'">'+L.map(function(o){var on=multi?bvR[k].indexOf(o[0])>=0:bvR[k]===o[0];
  return '<button type="button" class="chip" data-bvk="'+k+'" data-bvv="'+esc(o[0])+'"'+(multi?' data-bvm="1"':'')+' aria-pressed="'+on+'">'+(multi?'<span class="bvck">'+bvIc("ok")+'</span>':'')+'<span>'+esc(o[1])+'</span></button>';}).join("")+'</div>';}
function bvSN(attr,v){return '<div class="bvsn" role="group">'+
  '<button type="button" '+attr+' data-v="1" aria-pressed="'+(v===1)+'">Sí</button><button type="button" '+attr+' data-v="0" aria-pressed="'+(v===0)+'">No</button></div>';}
function bvYN(k,i){var v=bvR[k][i],L=k==="parq"?BVPARQ:BVSCOFF;return '<div class="bvyn'+(v!=null?' done':'')+'"><div class="bvq"><span class="bvqn">'+(i+1)+'</span><p>'+esc(L[i])+'</p></div>'+
  bvSN('data-bvyn="'+k+'" data-i="'+i+'"',v)+'</div>';}
function bvNum(k,lab,min,max,step,u){return '<label class="bvf"><span>'+lab+'</span><span class="bvin"><input type="number" inputmode="decimal" data-bvn="'+k+'" min="'+min+'" max="'+max+'" step="'+(step||1)+'" value="'+(bvR[k]!=null?bvR[k]:"")+'">'+(u?'<i>'+u+'</i>':'')+'</span></label>';}
/* cuántas de un cuestionario ya se contestaron */
function bvCta(k,n){var c=bvR[k].filter(function(x){return x!=null;}).length;return '<p class="bvcta"><b>'+c+'</b> de '+n+' contestadas</p>';}
/* barra de abajo: aviso de lo que falta + Atrás / Siguiente (o lo que toque) */
function bvFt(sig){return '<div class="bvft"><p class="small bverr" id="bverr" role="alert"></p><div class="bvb">'+(bvP>bvMin()?'<button type="button" class="btn ghost" data-bvgo="-1">Atrás</button>':'')+sig+'</div>'+
  (bvR.act?'<p class="small bvlat"><button type="button" class="lnk" data-bvcan="1">Cancelar</button> <span class="muted">· tu plan sigue igual</span></p>':
   bvP>=3?'<p class="small bvlat"><button type="button" class="lnk" data-bvlat="1">Configurar después</button> <span class="muted">· lo terminas luego desde Hoy</span></p>':'')+'</div>';}

/* ¿puede pasar a la siguiente pantalla? devuelve el texto de lo que falta */
function bvFalta(){
  if(bvP===1){var e=bvEdad();if(e==null)return "Pon tu fecha de nacimiento.";if(e<18)return "";if(!bvR.lgT||!bvR.lgP)return "Marca las dos casillas para seguir.";}
  if(bvP===2&&bvR.parq.length<BVPARQ.length||bvP===2&&bvR.parq.some(function(x){return x==null;}))return "Contesta las 7 preguntas.";
  if(bvP===3){if(!bvR.sexo)return "Elige sexo.";if(!(bvR.peso>=35&&bvR.peso<=250))return "Pon tu peso en kg (35–250).";
    if(!(bvR.estatura>=130&&bvR.estatura<=220))return "Pon tu estatura en cm (130–220).";if(bvR.nivel==null)return "Elige cuánto has entrenado.";}
  if(bvP===4&&!bvR.objetivo)return "Elige un objetivo.";
  if(bvP===6&&bvR.salud==null)return "Contesta si tienes alguna de esas enfermedades.";
  if(bvP===7&&(bvR.scoff.length<BVSCOFF.length||bvR.scoff.some(function(x){return x==null;})))return "Contesta las 5 preguntas.";
  return null;}

function bvPlan(){
  var sexo=bvR.sexo==="m"?"m":"h";
  var rut=genRutina({dias:bvR.dias,min:bvR.min,nivel:bvR.nivel,lugar:bvR.lugar,extra:bvR.extra,zonas:bvR.zonas,no:bvR.no,enfasis:bvR.enfasis||null,desde:iso(mondayOf(TODAY)),semilla:bvR.sem});
  var die=genDieta({sexo:sexo,edad:bvEdad(),peso:bvR.peso,estatura:bvR.estatura,nivel:bvR.nivel,dias:bvR.dias,objetivo:bvR.objetivo,comidas:bvR.comidas,
    salud:bvR.salud===1,polvo:bvR.polvo,alergias:bvR.alergias,fuera:bvR.fuera,embarazo:sexo==="m"&&!!bvR.emb,scoff:bvSi(bvR.scoff),
    gusta:bvR.gusta.filter(function(g){return bvR.fuera.indexOf(g)<0;}),noPlat:bvR.noPlat,semilla:bvR.sem});
  return {rut:rut,die:die,parq:bvSi(bvR.parq)>0||!!bvR.parqG};}

function bvHTML(){
  var h="",e;
  if(bvP===0)return '<div class="bvbox bvhero"><span class="bvmark" aria-hidden="true"></span><p class="eyebrow">Plan de Volumen</p><h2>Hola</h2>'+
    '<p class="bvlead">Esta app arma tu rutina de gym y tu plan de comida con reglas de estudios publicados, y te ayuda a no abandonar.</p>'+
    '<ul class="bvfeat"><li><span>'+bvIc("gym")+'</span>Tu rutina de gym</li><li><span>'+bvIc("food")+'</span>Tu plan de comida</li><li><span>'+bvIc("lock")+'</span>Tus respuestas se quedan en este equipo.</li></ul>'+
    '<div class="bvb col"><button type="button" class="btn pri" data-bvgo="1">Empezar</button>'+
    '<button type="button" class="btn ghost" data-bvya="1">Ya uso la app</button></div></div>';
  if(bvP===1){e=bvEdad();h='<h2>Tu edad</h2>'+bvSec("",'<label class="bvf"><span>Fecha de nacimiento</span><input type="date" data-bvn="nac" value="'+esc(bvR.nac||"")+'"></label>')+
    (e!=null&&e<18?'<p class="alert">La app es solo para mayores de 18 años.</p>':
    bvSec("Tus datos",'<div class="bvlg">'+lgCasillas({t:bvR.lgT,p:bvR.lgP},"data-bvlg")+'</div>'));}
  if(bvP===2){h='<h2>Antes de entrenar</h2><p class="bvsub">Cuestionario PAR-Q+ (2025). Si contestas sí a alguna, pide el visto bueno de tu médico.</p>'+bvCta("parq",BVPARQ.length)+
    '<div class="bvqs">'+BVPARQ.map(function(q,i){return bvYN("parq",i);}).join("")+'</div>'+
    (bvSi(bvR.parq)?'<p class="alert">Contestaste sí a alguna: tu rutina sale cuando marques que ya tienes el visto bueno de tu médico. Tu plan de comida sí sale.</p>'+
      '<label class="bvc"><input type="checkbox" data-bvck="vb"'+(bvR.vb?' checked':'')+'> <span>Ya tengo el visto bueno de mi médico para hacer ejercicio.</span></label>':'');}
  if(bvP===3)h='<h2>Tú</h2>'+bvSec("Sexo",bvOpts("sexo",[["h","Hombre"],["m","Mujer"]],0,"tiles"))+
    bvSec("Medidas",(bvR.act?'<p class="bvhint">Pon tu peso de hoy: con él se recalculan tus calorías.</p>':'')+'<div class="bvrow">'+bvNum("peso","Peso",35,250,0.1,"kg")+bvNum("estatura","Estatura",130,220,1,"cm")+'</div>')+
    bvSec("¿Cuánto has entrenado con pesas?",bvOpts("nivel",[[0,"Nunca"],[1,"Menos de 1 año"],[2,"Más de 1 año"]],0,"tiles t3"));
  if(bvP===4){var im=bvImc(),L=[["ganar","Ganar músculo"],["bajar","Bajar grasa"],["recomp","Recomposición"],["mantener","Mantener"]];
    if(im!=null&&im<18.5)L=L.filter(function(o){return o[0]!=="bajar";});
    h='<h2>Tu objetivo</h2>'+bvSec("",bvOpts("objetivo",L,0,"tiles"))+(im!=null&&im<18.5?'<p class="small muted">Con tu peso y estatura no se recomienda bajar de peso.</p>':'');}
  if(bvP===5){var eq=bvR.lugar==="casa"?EJEQ.casa.concat(bvR.extra):EJEQ.gym;
    var ex=EJX.filter(function(x){return ejPuede(x,eq)&&(bvR.nivel===2||x.nv===1);});
    h='<h2>Tu entreno</h2>'+
      bvSec("Días por semana",bvOpts("dias",[[2,"2"],[3,"3"],[4,"4"],[5,"5"],[6,"6"]],0,"num"))+
      bvSec("Minutos por sesión",bvOpts("min",[[30,"30"],[45,"45"],[60,"60"],[75,"75"],[90,"90"],[120,"120"]],0,"num"))+
      bvSec("¿Dónde entrenas?",bvOpts("lugar",[["gym","Gym"],["casa","Casa con mancuernas"]],0,"tiles")+
        (bvR.lugar==="casa"?'<p class="bvhint">¿Qué más tienes?</p>'+bvOpts("extra",[["ban","Banco"],["dom","Barra de dominadas"]],1):''))+
      bvSec("¿Te molesta alguna zona?",bvOpts("zonas",Object.keys(BVZN).map(function(k){return [k,BVZN[k]];}),1))+
      bvSec("Músculo que quieres priorizar",bvOpts("enfasis",[["","Ninguno"]].concat(["Pecho","Espalda","Hombro lateral","Bíceps","Tríceps","Cuádriceps","Glúteos","Pantorrilla"].map(function(g){return [g,g];}))),"Opcional")+
      bvSec("",more("bvno","Ejercicios que no quieres ("+bvR.no.length+")",bvOpts("no",ex.map(function(x){return [x.id,x.n];}),1)));}
  if(bvP===6){var A=Object.keys(ALG).map(function(k){return [k,ALG[k].replace(/ \(.*\)/,"")];});
    h='<h2>Tu comida</h2>'+bvSaludHTML();if(bvR.salud!==1)h+=bvSec("Alergias",bvOpts("alergias",A,1))+
      bvSec("Lo que no comes",bvOpts("fuera",Object.keys(BVFU).map(function(k){return [k,BVFU[k]];}),1))+
      bvSec("Proteínas que más te gustan",bvOpts("gusta",Object.keys(BVFU).filter(function(k){return bvR.fuera.indexOf(k)<0&&bvR.alergias.indexOf({lac:"leche",hue:"huevo",pes:"pescado"}[k])<0;}).map(function(k){return [k,BVFU[k]];}),1),"Opcional")+
      bvSec("",more("bvnopl","Platillos que no quieres ("+bvR.noPlat.length+")",bvOpts("noPlat",PLAT.filter(function(pl){return platOk(pl,bvR.alergias,bvR.fuera);}).map(function(pl){return [pl.id,pl.n];}),1)))+
      bvSec("Comidas al día",bvOpts("comidas",[[3,"3"],[4,"4 (con pre-entreno)"]],0,"tiles"))+
      bvSec("¿Usas proteína en polvo?",bvOpts("polvo",[[true,"Sí"],[false,"No"]],0,"tiles"))+
      (bvR.sexo==="m"?'<label class="bvc"><input type="checkbox" data-bvck="emb"'+(bvR.emb?' checked':'')+'> <span>Estoy embarazada o dando lactancia.</span></label>':'');}
  if(bvP===7)h='<h2>Tu relación con la comida</h2><p class="bvsub">Cuestionario SCOFF. Nos ayuda a cuidarte: si hace falta, el plan va sin números.</p>'+bvCta("scoff",BVSCOFF.length)+
    '<div class="bvqs">'+BVSCOFF.map(function(q,i){return bvYN("scoff",i);}).join("")+'</div>';
  if(bvP===8)h=bvPlanHTML(bvPlan());
  var f=bvP>0&&bvP<8?bvFt(bvP===1&&bvEdad()!=null&&bvEdad()<18?'':'<button type="button" class="btn pri" data-bvgo="1">Siguiente</button>'):'';
  var bar='<div class="bvtop"><div class="bvprog" aria-hidden="true">'+[1,2,3,4,5,6,7,8].map(function(i){return '<i'+(i<=bvP?' class="on"':'')+'></i>';}).join("")+'</div>'+
    '<p class="eyebrow">'+(bvR.act?'Actualizar tu plan · ':'')+'<b>'+bvP+' de 8</b> · '+esc(BVN[bvP])+'</p></div>';
  return '<div class="bvbox">'+bar+h+f+'</div>';}

/* Fase 3 (18 dic 2026): enfermedades que necesitan dieta indicada por un profesional → sin plan de comida (gen-dieta.js).
   Solo se pregunta sí/no (no cuál) y solo se guarda si fue sí (BV.salud), como PAR-Q+ y SCOFF. Al rehacer el plan se pregunta otra vez. */
function bvSaludHTML(){var v=bvR.salud;
  return '<div class="bvyn solo'+(v!=null?' done':'')+'"><div class="bvq"><span class="bvqn">'+bvIc("heart")+'</span><p>¿Tienes alguna enfermedad que necesite una dieta indicada por tu médico? Por ejemplo: del riñón, diabetes, presión alta, del hígado o del corazón.</p></div>'+
    '<div class="bvsn" role="group"><button type="button" data-bvsal="1" aria-pressed="'+(v===1)+'">Sí</button><button type="button" data-bvsal="0" aria-pressed="'+(v===0)+'">No</button></div></div>'+
    (v===1?'<p class="alert">'+esc(GDI_SALUD)+'</p>':'');}
function bvPlanHTML(P){
  var r=P.rut,d=P.die,sn=d.sinNumeros,DN={lun:"Lun",mar:"Mar",mie:"Mié",jue:"Jue",vie:"Vie",sab:"Sáb",dom:"Dom"},rt="",cm="";
  var h=bvR.act?'<h2>Tu plan nuevo</h2><p class="bvsub">Revísalo y toca Guardar. Tus registros no se borran y los días pasados conservan su plan.</p>':'<h2>Tu plan</h2><p class="bvsub">Revísalo y toca Empezar. Puedes pedir otras opciones.</p>';
  if(P.parq&&!bvR.vb)rt='<p class="alert">Tu rutina sale cuando tengas el visto bueno de tu médico.</p><label class="bvc"><input type="checkbox" data-bvck="vb"> <span>Ya lo tengo.</span></label>';
  else{var K=Object.keys(r.dias);
    rt='<ul class="bvdays">'+K.map(function(k){var x=r.dias[k];return '<li><span class="bvdd">'+DN[k]+'</span><span class="bvdx"><b>'+esc(x.t)+'</b><small>'+x.ex.length+' ejercicios · '+x.min+' min</small></span></li>';}).join("")+'</ul>';
    if(r.faltan.length)rt+='<p class="small">Sin ejercicio seguro para '+esc(r.faltan.map(function(x){return x.g.toLowerCase();}).join(", "))+'. Pregúntale a un fisioterapeuta o entrenador.</p>';
    rt+='<p class="bvnote">'+esc(GR_RIR)+'</p>';
    if(r.cortos.length)rt+='<p class="small muted">Con '+bvR.min+' min no llegas al mínimo de series de '+esc(r.cortos.map(function(x){return x.toLowerCase();}).join(", "))+'. Si puedes, sube los minutos o los días.</p>';
    rt='<p class="bvmeta">'+K.length+' días por semana</p>'+rt;}
  if(d.porSalud)cm='<p class="alert">'+esc(GDI_SALUD)+'</p>';
  else{if(sn)cm='<p class="alert">Por tus respuestas, tu plan va sin calorías ni peso. Si te preocupa cómo comes, habla con un profesional de la salud. En México: Línea de la Vida 800 911 2000 (gratis, 24 h).</p>';
    if(d.faltan.length)cm+='<p class="alert">Con lo que no puedes comer todavía no hay menús en la app. Pide un plan a un nutriólogo.</p>';
    else{if(!sn)cm+='<div class="bvstats"><div><b>'+d.kcal.toLocaleString("es-MX")+'</b><span>kcal al día</span></div><div><b>'+d.p+' g</b><span>de proteína al día</span></div></div>';
      var ML=[["des","Desayuno"],["pre","Pre-entreno"],["com","Comida"],["cen","Cena"]];
      cm+=d.menus.map(function(m,i){return '<div class="bvmenu"><p class="bvmt">Menú '+"AB".charAt(i)+'</p><ul>'+ML.filter(function(x){return m[x[0]];}).map(function(x){
        return '<li><span>'+x[1]+'</span>'+esc(m[x[0]].n)+'</li>';}).join("")+'</ul></div>';}).join("");}}
  d.notas.forEach(function(x){cm+='<p class="small muted">'+esc(x)+'</p>';});
  h+=bvSec('<span class="bvsi">'+bvIc("gym")+'</span>Rutina',rt)+bvSec('<span class="bvsi">'+bvIc("food")+'</span>Comida',cm);
  h+='<div class="bvalt"><p>¿No te convence? Te armo otra con ejercicios y platillos distintos, con las mismas reglas.</p><button type="button" class="btn ghost sm" data-bvsem="1">'+bvIc("re")+'Ver otras opciones</button>'+
    (bvR.act&&typeof bvR.sem0==="number"&&bvR.sem!==bvR.sem0?'<button type="button" class="btn ghost sm" data-bvsem0="1">Mismos ejercicios y platillos de antes</button>':'')+'</div>';
  return h+bvFt('<button type="button" class="btn pri" data-bvfin="1">'+(bvR.act?'Guardar mi plan nuevo':'Empezar')+'</button>');}

function bvMin(){return bvR.sigue?3:bvR.act?1:0;}
/* "Configurar después": guarda lo que haya con valores seguros y abre la app (ver la nota de arriba) */
function bvLater(){
  var k=Math.max(3,Math.min(7,bvP)),sexo=bvR.sexo==="m"?"m":"h",parq=bvSi(bvR.parq)>0||!!bvR.parqG,die;
  var rut=genRutina({dias:bvR.dias,min:bvR.min,nivel:bvR.nivel==null?0:bvR.nivel,lugar:bvR.lugar,extra:bvR.extra,zonas:bvR.zonas,no:bvR.no,enfasis:bvR.enfasis||null,desde:iso(mondayOf(TODAY)),semilla:bvR.sem});
  if(k>=7){die=genDieta({sexo:sexo,edad:bvEdad(),peso:bvR.peso,estatura:bvR.estatura,nivel:bvR.nivel,dias:bvR.dias,objetivo:bvR.objetivo,comidas:bvR.comidas,
      salud:bvR.salud===1,polvo:bvR.polvo,alergias:bvR.alergias,fuera:bvR.fuera,embarazo:sexo==="m"&&!!bvR.emb,scoff:2,           // SCOFF sin contestar: sin números ni déficit
      gusta:bvR.gusta.filter(function(g){return bvR.fuera.indexOf(g)<0;}),noPlat:bvR.noPlat,semilla:bvR.sem});
    die.notas=die.notas.map(function(x){return /^Por tus respuestas sobre la comida/.test(x)?"Sin calorías ni peso hasta que termines de configurar.":x;});}
  else die={bmr:0,get:0,kcal:0,p:0,l:0,h:0,ritmo:0,sinNumeros:true,pend:true,objetivo:bvR.objetivo||"mantener",notas:[],menus:[],faltan:[]};
  var r={};BVRK.forEach(function(x){r[x]=bvR[x];});r.edad=bvEdad();if(bvR.emb)r.emb=1;
  var old=sget("perfil"),p=old&&old.p?JSON.parse(JSON.stringify(old.p)):{};
  p.RUT=parq&&!bvR.vb?null:rut;p.DIETA=die;p.BV={v:1,fecha:iso(TODAY),r:r,parq:parq&&!bvR.vb?1:0,sn:1,salud:die.porSalud?1:0,pend:k};
  bvGuarda(p);}
/* "Terminar de configurar" (Hoy y Ajustes): retoma en la pantalla donde se quedó, con sus respuestas */
function bvPendOn(){return !!(typeof PF!=="undefined"&&PF.BV&&PF.BV.pend);}
function bvPendHTML(){if(!bvPendOn())return "";var k=+PF.BV.pend;
  return '<p><b>Te falta terminar de configurar.</b> '+(k<7?'Tu plan de comida sale':'Las calorías y tu peso salen')+' cuando contestes unas preguntas más.</p>'+
    '<button type="button" class="btn pri sm" data-bvsig="1">Terminar de configurar</button>';}
function bvSigue(){var B=PF.BV;if(!B||!B.pend)return;var o=B.r&&typeof B.r==="object"?B.r:{};
  BVRK.forEach(function(k){var v=o[k];if(v==null)return;if(Array.isArray(bvR[k])){if(Array.isArray(v))bvR[k]=v.filter(function(x){return typeof x==="string";});}else bvR[k]=v;});
  if(typeof bvR.sem!=="number"||!isFinite(bvR.sem))bvR.sem=Math.floor(Math.random()*1e6);
  bvP=Math.max(3,Math.min(7,+B.pend||3));
  bvR.edad0=typeof o.edad==="number"?o.edad:null;bvR.parqG=B.parq===1;bvR.emb=!!o.emb;bvR.salud=bvP>=7?(B.salud?1:0):null;
  bvR.parq=[];bvR.scoff=[];bvR.vb=false;bvR.lgT=bvR.lgP=true;bvR.sigue=true;bvOpen();}
document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("[data-bvsig]"))bvSigue();});
function bvRender(){var b=$("bv");if(!b)return;b.innerHTML=bvHTML();b.scrollTop=0;}
function bvOpen(){var b=$("bv");if(!b)return;b.hidden=false;document.documentElement.classList.add("bvon");bvRender();}
function bvClose(){var b=$("bv");if(b)b.hidden=true;document.documentElement.classList.remove("bvon");}
function bvSave(){
  var P=bvPlan(),r={};
  BVRK.forEach(function(k){r[k]=bvR[k];});
  r.edad=bvEdad();
  var old=sget("perfil"),p=old&&old.p?JSON.parse(JSON.stringify(old.p)):{};
  if(bvR.act)bvHist(p,P);
  p.RUT=P.parq&&!bvR.vb?null:P.rut;p.DIETA=P.die;p.BV={v:1,fecha:iso(TODAY),r:r,parq:P.parq&&!bvR.vb?1:0,sn:P.die.sinNumeros?1:0,salud:P.die.porSalud?1:0};
  bvGuarda(p);}
/* Actualizar el plan (18 dic 2026, pedido por Marcos): el plan anterior se guarda en RUTH/DIETAH (máx. 8) y el nuevo empieza hoy
   (mañana si hoy ya registraste series, para no mezclar ejercicios en el mismo día). La app usa en cada fecha el plan vigente. */
function bvHist(p,P){var d=iso(typeof rawDone==="function"&&rawDone(TODAY)>0?addD(TODAY,1):TODAY),ini=iso(mondayOf(TODAY));
  function push(k,x,des){if(!x||typeof x!=="object")return;var o=JSON.parse(JSON.stringify(x));if(!o.desde)o.desde=des;if(o.desde>=d)return;
    p[k]=(Array.isArray(p[k])?p[k]:[]).filter(function(y){return y&&y.desde&&y.desde<o.desde;}).concat([o]).slice(-8);}
  push("RUTH",p.RUT,ini);push("DIETAH",p.DIETA,PF.BV&&PF.BV.fecha?iso(mondayOf(fromIso(PF.BV.fecha))):ini);
  if(P.rut&&p.RUT)P.rut.desde=d;P.die.desde=d;}
function bvGuarda(p){
  sput("perfil",{p:p});
  lgSave();                                                                       // constancia del consentimiento (versión y fecha)
  try{localStorage.setItem(BVK,"ok");}catch(e){}
  location.reload();}

/* "Rehacer mi plan" (Ajustes, solo perfiles de la bienvenida): vuelve a abrirla con las respuestas de antes, menos fecha y cuestionarios */
var BVRK=["sexo","peso","estatura","nivel","objetivo","dias","min","lugar","extra","zonas","no","enfasis","comidas","polvo","alergias","fuera","gusta","noPlat","sem"];
function bvRehacer(){var o=PF.BV&&PF.BV.r;if(o&&typeof o==="object")BVRK.forEach(function(k){var v=o[k];if(v==null)return;
    if(Array.isArray(bvR[k])){if(Array.isArray(v))bvR[k]=v.filter(function(x){return typeof x==="string";});}else bvR[k]=v;});
  if(typeof bvR.sem!=="number"||!isFinite(bvR.sem))bvR.sem=Math.floor(Math.random()*1e6);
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
    ', pero puedes hacerlo cuando quieras. Se vuelven a armar tu rutina y tu dieta con tus respuestas y tu peso de hoy. Tus registros no se borran.</p>'+
    '<button type="button" class="btn ghost sm" data-bvre="1">Actualizar mi plan</button>';}
(function(){var b=$("bv");if(!b)return;
  b.addEventListener("click",function(e){var t=e.target;
    if(t.closest("[data-bvya]")){try{localStorage.setItem(BVK,"ya");}catch(er){}bvClose();show("ajustes");toast("Conecta tu sincronización o carga tu respaldo en Ajustes.");return;}
    var g=t.closest("[data-bvgo]");if(g){var dir=+g.dataset.bvgo;if(dir>0){var f=bvFalta();if(f){$("bverr").textContent=f;return;}}bvP=Math.max(0,Math.min(8,bvP+dir));bvRender();return;}
    if(t.closest("[data-bvfin]")){bvSave();return;}
    if(t.closest("[data-bvlat]")){bvLater();return;}
    if(t.closest("[data-bvsem]")){bvR.sem=(bvR.sem+1)%1e6;bvRender();return;}
    if(t.closest("[data-bvsem0]")){bvR.sem=bvR.sem0;bvRender();return;}
    if(t.closest("[data-bvcan]")){bvR.act=false;bvClose();return;}
    var o=t.closest("[data-bvk]");if(o){var k=o.dataset.bvk,v=o.dataset.bvv;
      if(typeof bvR[k]==="number"||k==="nivel"||k==="dias"||k==="min"||k==="comidas")v=+v;if(k==="polvo")v=v==="true";
      if(o.dataset.bvm){var L=bvR[k],i=L.indexOf(v);if(i>=0)L.splice(i,1);else L.push(v);}else bvR[k]=v;
      if(k==="lugar"&&v==="gym")bvR.extra=[];
      var y=b.scrollTop;bvRender();b.scrollTop=y;return;}
    var sl=t.closest("[data-bvsal]");if(sl){bvR.salud=+sl.dataset.bvsal;var y3=b.scrollTop;bvRender();b.scrollTop=y3;return;}
    var yn=t.closest("[data-bvyn]");if(yn){bvR[yn.dataset.bvyn][+yn.dataset.i]=+yn.dataset.v;var y2=b.scrollTop;bvRender();b.scrollTop=y2;return;}});
  b.addEventListener("change",function(e){var t=e.target;
    if(t.dataset.bvlg){bvR[t.dataset.bvlg==="t"?"lgT":"lgP"]=t.checked;return;}
    if(t.dataset.bvck){bvR[t.dataset.bvck]=t.checked;var y=b.scrollTop;bvRender();b.scrollTop=y;return;}
    if(t.dataset.bvn){var k=t.dataset.bvn;bvR[k]=k==="nac"?t.value:(t.value===""?null:+t.value);if(k==="nac"){bvRender();}}});
  b.addEventListener("input",function(e){var t=e.target;if(t.dataset.bvn&&t.dataset.bvn!=="nac")bvR[t.dataset.bvn]=t.value===""?null:+t.value;});
})();
