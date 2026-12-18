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
   ===== */
var BVK="pvmui:bv",bvP=0,bvR={dias:3,min:60,lugar:"gym",extra:[],zonas:[],no:[],enfasis:"",comidas:4,polvo:true,alergias:[],fuera:[],gusta:[],noPlat:[],sem:Math.floor(Math.random()*1e6),parq:[],scoff:[],vb:false,salud:null,lgT:false,lgP:false};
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
function bvEdad(){if(!bvR.nac||!/^\d{4}-\d\d-\d\d$/.test(bvR.nac))return null;var n=fromIso(bvR.nac),e=TODAY.getFullYear()-n.getFullYear();
  if(TODAY.getMonth()<n.getMonth()||(TODAY.getMonth()===n.getMonth()&&TODAY.getDate()<n.getDate()))e--;return e;}
function bvImc(){return bvR.peso&&bvR.estatura?bvR.peso/Math.pow(bvR.estatura/100,2):null;}
function bvSi(a){return a.filter(function(x){return x===1;}).length;}
function bvOpts(k,L,multi){return '<div class="bvopts">'+L.map(function(o){var on=multi?bvR[k].indexOf(o[0])>=0:bvR[k]===o[0];
  return '<button type="button" class="chip" data-bvk="'+k+'" data-bvv="'+esc(o[0])+'"'+(multi?' data-bvm="1"':'')+' aria-pressed="'+on+'">'+esc(o[1])+'</button>';}).join("")+'</div>';}
function bvYN(k,i){var v=bvR[k][i];return '<div class="bvyn"><p>'+esc((k==="parq"?BVPARQ:BVSCOFF)[i])+'</p><div class="seg">'+
  '<button type="button" data-bvyn="'+k+'" data-i="'+i+'" data-v="1" aria-pressed="'+(v===1)+'">Sí</button><button type="button" data-bvyn="'+k+'" data-i="'+i+'" data-v="0" aria-pressed="'+(v===0)+'">No</button></div></div>';}
function bvNum(k,lab,min,max,step){return '<label class="bvf"><span>'+lab+'</span><input type="number" inputmode="decimal" data-bvn="'+k+'" min="'+min+'" max="'+max+'" step="'+(step||1)+'" value="'+(bvR[k]!=null?bvR[k]:"")+'"></label>';}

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
  return {rut:rut,die:die,parq:bvSi(bvR.parq)>0};}

function bvHTML(){
  var h="",e;
  if(bvP===0)h='<h2>Hola</h2><p>Esta app arma tu rutina de gym y tu plan de comida con reglas de estudios publicados, y te ayuda a no abandonar.</p>'+
    '<p class="small muted">Tus respuestas se quedan en este equipo.</p><div class="bvb"><button type="button" class="btn pri" data-bvgo="1">Empezar</button>'+
    '<button type="button" class="btn ghost" data-bvya="1">Ya uso la app</button></div>';
  if(bvP===1){e=bvEdad();h='<h2>Tu edad</h2><label class="bvf"><span>Fecha de nacimiento</span><input type="date" data-bvn="nac" value="'+esc(bvR.nac||"")+'"></label>'+
    (e!=null&&e<18?'<p class="alert">La app es solo para mayores de 18 años.</p>':
    lgCasillas({t:bvR.lgT,p:bvR.lgP},"data-bvlg"));}
  if(bvP===2){h='<h2>Antes de entrenar</h2><p class="small muted">Cuestionario PAR-Q+ (2025). Si contestas sí a alguna, pide el visto bueno de tu médico.</p>'+
    BVPARQ.map(function(q,i){return bvYN("parq",i);}).join("")+
    (bvSi(bvR.parq)?'<p class="alert">Contestaste sí a alguna: tu rutina sale cuando marques que ya tienes el visto bueno de tu médico. Tu plan de comida sí sale.</p>'+
      '<label class="bvc"><input type="checkbox" data-bvck="vb"'+(bvR.vb?' checked':'')+'> Ya tengo el visto bueno de mi médico para hacer ejercicio.</label>':'');}
  if(bvP===3)h='<h2>Tú</h2>'+bvOpts("sexo",[["h","Hombre"],["m","Mujer"]])+bvNum("peso","Peso (kg)",35,250,0.1)+bvNum("estatura","Estatura (cm)",130,220)+
    '<p class="small">¿Cuánto has entrenado con pesas?</p>'+bvOpts("nivel",[[0,"Nunca"],[1,"Menos de 1 año"],[2,"Más de 1 año"]]);
  if(bvP===4){var im=bvImc(),L=[["ganar","Ganar músculo"],["bajar","Bajar grasa"],["recomp","Recomposición"],["mantener","Mantener"]];
    if(im!=null&&im<18.5)L=L.filter(function(o){return o[0]!=="bajar";});
    h='<h2>Tu objetivo</h2>'+bvOpts("objetivo",L)+(im!=null&&im<18.5?'<p class="small muted">Con tu peso y estatura no se recomienda bajar de peso.</p>':'');}
  if(bvP===5){var eq=bvR.lugar==="casa"?EJEQ.casa.concat(bvR.extra):EJEQ.gym;
    var ex=EJX.filter(function(x){return ejPuede(x,eq)&&(bvR.nivel===2||x.nv===1);});
    h='<h2>Tu entreno</h2><p class="small">Días por semana</p>'+bvOpts("dias",[[2,"2"],[3,"3"],[4,"4"],[5,"5"],[6,"6"]])+
      '<p class="small">Minutos por sesión</p>'+bvOpts("min",[[30,"30"],[45,"45"],[60,"60"],[75,"75"],[90,"90"],[120,"120"]])+
      '<p class="small">¿Dónde entrenas?</p>'+bvOpts("lugar",[["gym","Gym"],["casa","Casa con mancuernas"]])+
      (bvR.lugar==="casa"?'<p class="small">¿Qué más tienes?</p>'+bvOpts("extra",[["ban","Banco"],["dom","Barra de dominadas"]],1):'')+
      '<p class="small">¿Te molesta alguna zona?</p>'+bvOpts("zonas",Object.keys(BVZN).map(function(k){return [k,BVZN[k]];}),1)+
      '<p class="small">Músculo que quieres priorizar (opcional)</p>'+bvOpts("enfasis",[["","Ninguno"]].concat(["Pecho","Espalda","Hombro lateral","Bíceps","Tríceps","Cuádriceps","Glúteos","Pantorrilla"].map(function(g){return [g,g];})))+
      more("bvno","Ejercicios que no quieres ("+bvR.no.length+")",bvOpts("no",ex.map(function(x){return [x.id,x.n];}),1));}
  if(bvP===6){var A=Object.keys(ALG).map(function(k){return [k,ALG[k].replace(/ \(.*\)/,"")];});
    h='<h2>Tu comida</h2>'+bvSaludHTML();if(bvR.salud!==1)h+='<p class="small">Alergias</p>'+bvOpts("alergias",A,1)+
      '<p class="small">Lo que no comes</p>'+bvOpts("fuera",Object.keys(BVFU).map(function(k){return [k,BVFU[k]];}),1)+
      '<p class="small">Proteínas que más te gustan (opcional)</p>'+bvOpts("gusta",Object.keys(BVFU).filter(function(k){return bvR.fuera.indexOf(k)<0&&bvR.alergias.indexOf({lac:"leche",hue:"huevo",pes:"pescado"}[k])<0;}).map(function(k){return [k,BVFU[k]];}),1)+
      more("bvnopl","Platillos que no quieres ("+bvR.noPlat.length+")",bvOpts("noPlat",PLAT.filter(function(pl){return platOk(pl,bvR.alergias,bvR.fuera);}).map(function(pl){return [pl.id,pl.n];}),1))+
      '<p class="small">Comidas al día</p>'+bvOpts("comidas",[[3,"3"],[4,"4 (con pre-entreno)"]])+
      '<p class="small">¿Usas proteína en polvo?</p>'+bvOpts("polvo",[[true,"Sí"],[false,"No"]])+
      (bvR.sexo==="m"?'<label class="bvc"><input type="checkbox" data-bvck="emb"'+(bvR.emb?' checked':'')+'> Estoy embarazada o dando lactancia.</label>':'');}
  if(bvP===7)h='<h2>Tu relación con la comida</h2><p class="small muted">Cuestionario SCOFF. Nos ayuda a cuidarte: si hace falta, el plan va sin números.</p>'+
    BVSCOFF.map(function(q,i){return bvYN("scoff",i);}).join("");
  if(bvP===8)h=bvPlanHTML(bvPlan());
  var f=bvP>0&&bvP<8?'<div class="bvb"><button type="button" class="btn ghost" data-bvgo="-1">Atrás</button>'+
    (bvP===1&&bvEdad()!=null&&bvEdad()<18?'':'<button type="button" class="btn pri" data-bvgo="1">Siguiente</button>')+'</div><p class="small bverr" id="bverr" role="alert"></p>':'';
  return '<div class="bvbox"><p class="eyebrow">'+(bvP?bvP+" de 8 · ":"")+esc(BVN[bvP])+'</p>'+h+f+'</div>';}

/* Fase 3 (18 dic 2026): enfermedades que necesitan dieta indicada por un profesional → sin plan de comida (gen-dieta.js).
   Solo se pregunta sí/no (no cuál) y solo se guarda si fue sí (BV.salud), como PAR-Q+ y SCOFF. Al rehacer el plan se pregunta otra vez. */
function bvSaludHTML(){var v=bvR.salud;
  return '<div class="bvyn"><p>¿Tienes alguna enfermedad que necesite una dieta indicada por tu médico? Por ejemplo: del riñón, diabetes, presión alta, del hígado o del corazón.</p><div class="seg">'+
    '<button type="button" data-bvsal="1" aria-pressed="'+(v===1)+'">Sí</button><button type="button" data-bvsal="0" aria-pressed="'+(v===0)+'">No</button></div></div>'+
    (v===1?'<p class="alert">'+esc(GDI_SALUD)+'</p>':'');}
function bvPlanHTML(P){
  var r=P.rut,d=P.die,sn=d.sinNumeros,h='<h2>Tu plan</h2>',DN={lun:"Lun",mar:"Mar",mie:"Mié",jue:"Jue",vie:"Vie",sab:"Sáb",dom:"Dom"};
  h+='<h3>Rutina</h3>';
  if(P.parq&&!bvR.vb)h+='<p class="alert">Tu rutina sale cuando tengas el visto bueno de tu médico.</p><label class="bvc"><input type="checkbox" data-bvck="vb"> Ya lo tengo.</label>';
  else{h+='<ul class="bvl">'+Object.keys(r.dias).map(function(k){var x=r.dias[k];return '<li><b>'+DN[k]+'</b> '+esc(x.t)+' · '+x.ex.length+' ejercicios · '+x.min+' min</li>';}).join("")+'</ul>';
    if(r.faltan.length)h+='<p class="small">Sin ejercicio seguro para '+esc(r.faltan.map(function(x){return x.g.toLowerCase();}).join(", "))+'. Pregúntale a un fisioterapeuta o entrenador.</p>';
    h+='<p class="small">'+esc(GR_RIR)+'</p>';
    if(r.cortos.length)h+='<p class="small muted">Con '+bvR.min+' min no llegas al mínimo de series de '+esc(r.cortos.map(function(x){return x.toLowerCase();}).join(", "))+'. Si puedes, sube los minutos o los días.</p>';}
  h+='<h3>Comida</h3>';
  if(d.porSalud)h+='<p class="alert">'+esc(GDI_SALUD)+'</p>';
  else if(sn)h+='<p class="alert">Por tus respuestas, tu plan va sin calorías ni peso. Si te preocupa cómo comes, habla con un profesional de la salud. En México: Línea de la Vida 800 911 2000 (gratis, 24 h).</p>';
  if(d.porSalud);
  else if(d.faltan.length)h+='<p class="alert">Con lo que no puedes comer todavía no hay menús en la app. Pide un plan a un nutriólogo.</p>';
  else{if(!sn)h+='<p>'+d.kcal.toLocaleString("es-MX")+' kcal y '+d.p+' g de proteína al día.</p>';
    h+=d.menus.map(function(m,i){return '<p class="small"><b>Menú '+"AB".charAt(i)+'</b>: '+[m.des,m.pre,m.com,m.cen].filter(function(x){return x;}).map(function(x){return esc(x.n);}).join(" · ")+'</p>';}).join("");}
  d.notas.forEach(function(x){h+='<p class="small muted">'+esc(x)+'</p>';});
  h+='<p class="small muted">¿No te convence? Te armo otra con ejercicios y platillos distintos, con las mismas reglas.</p><button type="button" class="btn ghost" data-bvsem="1">Ver otras opciones</button>';
  return h+'<div class="bvb"><button type="button" class="btn ghost" data-bvgo="-1">Atrás</button><button type="button" class="btn pri" data-bvfin="1">Empezar</button></div>';}

function bvRender(){var b=$("bv");if(!b)return;b.innerHTML=bvHTML();b.scrollTop=0;}
function bvOpen(){var b=$("bv");if(!b)return;b.hidden=false;document.documentElement.classList.add("bvon");bvRender();}
function bvClose(){var b=$("bv");if(b)b.hidden=true;document.documentElement.classList.remove("bvon");}
function bvSave(){
  var P=bvPlan(),r={};
  BVRK.forEach(function(k){r[k]=bvR[k];});
  r.edad=bvEdad();
  var old=sget("perfil"),p=old&&old.p?JSON.parse(JSON.stringify(old.p)):{};
  p.RUT=P.parq&&!bvR.vb?null:P.rut;p.DIETA=P.die;p.BV={v:1,fecha:iso(TODAY),r:r,parq:P.parq&&!bvR.vb?1:0,sn:P.die.sinNumeros?1:0,salud:P.die.porSalud?1:0};
  sput("perfil",{p:p});
  lgSave();                                                                       // constancia del consentimiento (versión y fecha)
  try{localStorage.setItem(BVK,"ok");}catch(e){}
  location.reload();}

/* "Rehacer mi plan" (Ajustes, solo perfiles de la bienvenida): vuelve a abrirla con las respuestas de antes, menos fecha y cuestionarios */
var BVRK=["sexo","peso","estatura","nivel","objetivo","dias","min","lugar","extra","zonas","no","enfasis","comidas","polvo","alergias","fuera","gusta","noPlat","sem"];
function bvRehacer(){var o=PF.BV&&PF.BV.r;if(o&&typeof o==="object")BVRK.forEach(function(k){var v=o[k];if(v==null)return;
    if(Array.isArray(bvR[k])){if(Array.isArray(v))bvR[k]=v.filter(function(x){return typeof x==="string";});}else bvR[k]=v;});
  if(typeof bvR.sem!=="number"||!isFinite(bvR.sem))bvR.sem=Math.floor(Math.random()*1e6);
  bvR.parq=[];bvR.scoff=[];bvR.vb=false;bvR.lgT=false;bvR.lgP=false;bvP=1;bvOpen();}
(function(){var a=$("v-ajustes");if(a)a.addEventListener("click",function(e){if(e.target.closest("[data-bvre]"))bvRehacer();});})();
(function(){var b=$("bv");if(!b)return;
  b.addEventListener("click",function(e){var t=e.target;
    if(t.closest("[data-bvya]")){try{localStorage.setItem(BVK,"ya");}catch(er){}bvClose();show("ajustes");toast("Conecta tu sincronización o carga tu respaldo en Ajustes.");return;}
    var g=t.closest("[data-bvgo]");if(g){var dir=+g.dataset.bvgo;if(dir>0){var f=bvFalta();if(f){$("bverr").textContent=f;return;}}bvP=Math.max(0,Math.min(8,bvP+dir));bvRender();return;}
    if(t.closest("[data-bvfin]")){bvSave();return;}
    if(t.closest("[data-bvsem]")){bvR.sem=(bvR.sem+1)%1e6;bvRender();return;}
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
