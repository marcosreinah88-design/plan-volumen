/* ===== generador de rutina (fase 2 de la app pública, paso 4, 15 dic 2026)
   Arma una rutina con reglas fijas y la biblioteca (EJX de biblioteca.js). Sin IA y sin azar: las mismas respuestas
   dan siempre la misma rutina. Todavía no lo usa la app (llega con la bienvenida, paso 6).
   Reglas (diseño aprobado por Marcos el 15 dic 2026):
   - División por días: 2–3 cuerpo completo; 4 torso/pierna; 5 torso/pierna + empuje/jalón/pierna; 6 empuje/jalón/pierna ×2.
     Así cada músculo sale 2 veces por semana (Schoenfeld 2016, frecuencia).
   - Series por músculo a la semana: nunca 8–10, menos de 1 año 10–14, más de 1 año 12–18 (Schoenfeld 2017; Pelland 2024, 67 estudios: más series = más músculo con rendimientos que bajan;
     contar 0.5 a los que solo ayudan es su método "fraccional", el que mejor ajustó).
     Se cuenta como en Progreso: 1 si el músculo es principal, 0.5 si solo ayuda. El generador apunta al número de abajo
     del rango (META) y el énfasis suma 3. Pantorrilla y abdomen, menos (META_CH).
   - Tiempo: ≈3 min por serie con descanso + 5 de calentamiento; si no cabe, se recorta (lo último que se agrega es aislado).
   - Reps: las de la biblioteca (básicos 6–10, aislados 10–20). Descanso 2–3 min en básicos, 90 s en aislados (Schoenfeld 2016, descansos;
     Singer 2024, metaanálisis: más de 60 s ayuda un poco al músculo, sin ventaja clara pasando ~90 s).
   - Esfuerzo: lo dice la app cada semana (RIRP). Hasta el 22 dic 2026 cada ejercicio traía además "1–2 reps del fallo" (Refalo 2024, J Sports Sci,
     ensayo con 18 personas: llegar al fallo no dio más músculo que quedarse a 1–2 reps; cansa más); se quitó porque se contradecía con lo de la semana (decidido por Marcos).
   - Filtros duros: solo equipo que tiene, nivel (quien nunca ha entrenado o lleva menos de 1 año no recibe ejercicios de nivel 2),
     sin ejercicios que carguen una zona con molestia y sin los que no quiere. Si un músculo se queda sin opción, va en `faltan`
     y la app manda a un profesional (no lo inventa).
   - Progresión, semanas ligeras y modos de semana: los de la app (sugFor, bloques de 6 semanas, plan anti-abandono).
   Entrada (o): {dias:2–6, min:30–120, nivel:0 nunca|1 menos de 1 año|2 más de 1 año, lugar:"gym"|"casa", extra:["ban","dom"],
     zonas:["rod",…], no:[ids], enfasis:"Bíceps"|…, desde:"AAAA-MM-DD", semilla: número opcional}
   Salida: {desde, dias:{lun:{t,min,ex:[{id,n,sr,rest,note,img}]},…}, ocu, sup, zonas, faltan:[{g,por:"equipo"|"nivel"|"zona"|"no"}],
     vol:{grupo:series}, cortos:[grupos que no llegan al piso por tiempo]}
   = la forma de PF.RUT que lee la app (paso 3). ===== */
var GR_DIAS={2:["lun","jue"],3:["lun","mie","vie"],4:["lun","mar","jue","vie"],5:["lun","mar","mie","vie","sab"],6:["lun","mar","mie","jue","vie","sab"]};
var GR_SPLIT={2:["full","full"],3:["full","full","full"],4:["torso","pierna","torso","pierna"],5:["torso","pierna","empuje","jalon","pierna"],6:["empuje","jalon","pierna","empuje","jalon","pierna"]};
var GR_TIPO={full:"Cuerpo completo",torso:"Torso",pierna:"Pierna",empuje:"Empuje",jalon:"Jalón"};
/* qué grupos entran cada tipo de día, en orden (lo primero se llena primero); glúteos al final porque sentadillas y bisagras ya lo trabajan */
var GR_GRUPOS={
 full:["Cuádriceps","Pecho","Espalda","Isquiotibiales","Hombro lateral","Bíceps","Tríceps","Hombro posterior","Pantorrilla","Abdomen","Glúteos"],
 torso:["Pecho","Espalda","Hombro frontal","Hombro lateral","Hombro posterior","Bíceps","Tríceps"],
 pierna:["Cuádriceps","Isquiotibiales","Pantorrilla","Abdomen","Glúteos"],
 empuje:["Pecho","Hombro frontal","Hombro lateral","Tríceps"],
 jalon:["Espalda","Hombro posterior","Bíceps"]};  /* abdomen solo en días de pierna: así sale 2 veces y no se pasa */
/* mismos grupos y claves que MUSG de app.js */
var GR_MUS={"Pecho":["pecS","pec"],"Espalda":["lat","rom"],"Hombro frontal":["dA"],"Hombro lateral":["dL"],"Hombro posterior":["dP"],"Bíceps":["bic","brq"],"Tríceps":["tri"],"Cuádriceps":["cua"],"Isquiotibiales":["isq"],"Glúteos":["glu"],"Pantorrilla":["gem","sol"],"Abdomen":["abs","obl"]};
var META=[8,10,12],META_CH=[4,6,8],CHICOS={"Pantorrilla":1,"Abdomen":1};
var MIN_SERIE=3,MIN_CAL=5;
/* Decidido por Marcos el 22 dic 2026: las rutinas de la app ya no llevan nota fija de esfuerzo; vale lo de cada semana (RIRP en app.js), porque
   las dos se contradecían. GR_NOTAS son las notas viejas que siguen en rutinas guardadas: no se muestran. */
var GR_NOTAS=["Termina cada serie cuando todavía te queden 1 o 2 reps con buena técnica.","Termina cada serie a 1–2 reps del fallo: con buena técnica, te quedarían 1 o 2 más."];   /* RIR0: texto de antes del 22 dic 2026, sigue en rutinas guardadas */

/* Embarazo (auditoría científica, 22 dic 2026): el gym no se quita (ACOG 804, 2020, incluye pesas en un embarazo sin complicaciones), pero la rutina
   no está hecha para eso. Boca arriba mucho rato, aguantar la respiración y las señales para parar: ACOG 804 y PMC11193983 (revisión de pesas en el embarazo). */
var GR_EMB='<b>Embarazo:</b> esta rutina no está hecha para el embarazo. Enséñasela a tu médico antes de seguir. Usa pesos moderados, no aguantes la respiración y cambia lo que se hace boca arriba por banca inclinada. Para y llama a tu médico si tienes sangrado, salida de líquido, contracciones con dolor, dolor en el pecho, mareo, falta de aire antes de esforzarte, o dolor o hinchazón en la pantorrilla. <b>Lactancia:</b> puedes entrenar normal si tu médico ya te dio de alta.';

function genRutina(o,BIB){
  BIB=BIB||(typeof EJX!=="undefined"?{EJX:EJX,EJEQ:EJEQ,ejPuede:ejPuede}:null);
  var n=Math.max(2,Math.min(6,Math.round(o.dias||3))),mi=Math.max(30,Math.min(120,Math.round(o.min||60))),nv=[0,1,2].indexOf(o.nivel)>=0?o.nivel:0;
  var eq=o.lugar==="casa"?BIB.EJEQ.casa.concat((o.extra||[]).filter(function(k){return BIB.EJEQ.casaOpc.indexOf(k)>=0;})):BIB.EJEQ.gym.slice();
  var zonas=(o.zonas||[]).slice(),no=o.no||[];
  /* o.semilla (opcional): entre ejercicios igual de buenos para el músculo, escoge con la semilla en vez del orden de la
     biblioteca; así otra semilla da otros ejercicios equivalentes y la misma semilla da la misma rutina. */
  /* Kassiano 2022 (revisión sistemática): variar ejercicios con orden puede ayudar; cambiarlos seguido y al azar estorba.
     Por eso la semilla solo cambia al pedir "Ver otras opciones" o rehacer el plan, nunca cada semana. */
  var sem=o.semilla==null||!isFinite(+o.semilla)?null:String(Math.floor(+o.semilla));
  function hs(x){var h=2166136261;for(var i=0;i<x.length;i++){h^=x.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return h;}
  var cap=Math.floor((mi-MIN_CAL)/MIN_SERIE);
  var ok=BIB.EJX.filter(function(e){return BIB.ejPuede(e,eq)&&(nv===2||e.nv===1)&&!e.z.some(function(z){return zonas.indexOf(z)>=0;})&&no.indexOf(e.id)<0;});
  function deGrupo(e,g){return e.m.some(function(k){return GR_MUS[g].indexOf(k)>=0;});}
  function ayuda(e,g){return !deGrupo(e,g)&&e.s.some(function(k){return GR_MUS[g].indexOf(k)>=0;});}
  var meta={};Object.keys(GR_MUS).forEach(function(g){meta[g]=(CHICOS[g]?META_CH:META)[nv]+(o.enfasis===g?3:0);});
  /* el hombro frontal ya trabaja en todos los empujes: solo lleva ejercicio directo si después de lo demás le falta */
  var vol={};Object.keys(GR_MUS).forEach(function(g){vol[g]=0;});
  var faltan=[];Object.keys(GR_MUS).forEach(function(g){if(!ok.some(function(e){return deGrupo(e,g);})){
    var deEq=BIB.EJX.filter(function(e){return deGrupo(e,g)&&BIB.ejPuede(e,eq);});
    var por=!deEq.length?"equipo":deEq.some(function(e){return nv===2||e.nv===1;})?(deEq.some(function(e){return (nv===2||e.nv===1)&&!e.z.some(function(z){return zonas.indexOf(z)>=0;});})?"no":"zona"):"nivel";
    faltan.push({g:g,por:por});}});
  var sinOp={};faltan.forEach(function(f){sinOp[f.g]=1;});
  var keys=GR_DIAS[n],tipos=GR_SPLIT[n],D=keys.map(function(k,i){return {k:k,tipo:tipos[i],ex:[],ser:0};});
  var usados={};
  function suma(e,s){Object.keys(GR_MUS).forEach(function(g){if(deGrupo(e,g))vol[g]+=s;else if(ayuda(e,g))vol[g]+=s/2;});}
  function elegir(d,g){
    var c=ok.filter(function(e){return deGrupo(e,g)&&!d.ex.some(function(x){return x.e.id===e.id;});});
    if(!c.length)return null;
    var tieneB=d.ex.some(function(x){return deGrupo(x.e,g)&&x.e.t==="b";});
    /* primero básico (si el día no trae uno de ese grupo), luego lo no usado en la semana, luego el orden de la biblioteca;
       el énfasis en un grupo chico no mete básicos de otros músculos */
    function pts(e){return (e.t==="b"&&!tieneB?0:e.t==="b"?2:1)*10+(usados[e.id]?5:0)+(e.m[0]&&GR_MUS[g].indexOf(e.m[0])<0?3:0);}
    c.sort(function(a,b){return pts(a)-pts(b)||(sem==null?BIB.EJX.indexOf(a)-BIB.EJX.indexOf(b):hs(sem+"|"+a.id)-hs(sem+"|"+b.id)||BIB.EJX.indexOf(a)-BIB.EJX.indexOf(b));});
    return c[0];}
  /* rondas: en cada día, cada grupo de ese día que no llegue a su meta recibe un ejercicio (o más series del que ya tiene) */
  for(var ronda=0;ronda<4;ronda++){var algo=false;
    D.forEach(function(d){GR_GRUPOS[d.tipo].forEach(function(g){
      if(sinOp[g]||vol[g]>=meta[g]||d.ser>=cap)return;
      if(g==="Hombro frontal"&&ronda===0)return;
      var dias=D.filter(function(x){return GR_GRUPOS[x.tipo].indexOf(g)>=0;}).length;
      var falta=meta[g]-vol[g],s=Math.max(2,Math.min(4,Math.ceil(falta/Math.max(1,dias-0))));
      var ya=d.ex.filter(function(x){return deGrupo(x.e,g);})[0];
      if(ya&&ya.s<4&&ronda>0){var m=Math.min(4-ya.s,Math.max(1,Math.ceil(falta)),cap-d.ser);if(m>0){ya.s+=m;d.ser+=m;suma(ya.e,m);algo=true;}return;}
      var e=elegir(d,g);if(!e)return;s=Math.min(s,cap-d.ser,ronda===0?3:4);if(s<2)return;
      d.ex.push({e:e,s:s});d.ser+=s;usados[e.id]=1;suma(e,s);algo=true;});});
    if(!algo)break;}
  /* básicos primero dentro de cada día, como en la rutina de Marcos */
  D.forEach(function(d){d.ex.sort(function(a,b){return (a.e.t==="b"?0:1)-(b.e.t==="b"?0:1);});});
  function sal(x,s){var e=x.e;return {id:e.id,n:e.n,sr:s+" × "+e.sr.split("×")[1].trim(),rest:e.t==="b"?"2–3 min":"90 s",note:"",img:(e.im||[]).slice(),fx:e.fx||""};}  /* fx: id de antes; la foto sale del id. La muestra la bienvenida (paso 6) */
  var out={desde:o.desde||"",dias:{},ocu:keys.slice(0,Math.min(4,n)),sup:[],zonas:zonas,faltan:faltan,vol:{}};
  var cuenta={};
  D.forEach(function(d){cuenta[d.tipo]=(cuenta[d.tipo]||0)+1;});
  var letra={};
  D.forEach(function(d){var t=GR_TIPO[d.tipo];if(cuenta[d.tipo]>1){letra[d.tipo]=(letra[d.tipo]||0)+1;t+=" "+"ABC".charAt(letra[d.tipo]-1);}
    var m=Math.min(mi,MIN_CAL+d.ser*MIN_SERIE);out.dias[d.k]={t:t,min:Math.max(20,m),ex:d.ex.map(function(x){return sal(x,x.s);})};});
  /* supervivencia: un básico por patrón grande (pierna, empuje, jalón, bisagra) + lo que quepa, 2 series */
  var pt={};D.forEach(function(d){d.ex.forEach(function(x){if(x.e.t==="b"&&!pt[x.e.pt]&&out.sup.length<6){pt[x.e.pt]=1;out.sup.push(sal(x,2));}});});
  Object.keys(vol).forEach(function(g){out.vol[g]=Math.round(vol[g]*10)/10;});
  /* grupos con opción que no llegaron al piso de la evidencia (≈4 series para chicos, 6 para el resto) por falta de tiempo:
     la bienvenida sugiere más minutos o más días; no se inventan series. Hombro frontal no cuenta: lo cubren los empujes */
  out.cortos=Object.keys(vol).filter(function(g){return !sinOp[g]&&g!=="Hombro frontal"&&vol[g]<(CHICOS[g]?4:6);});
  return out;}
if(typeof module!=="undefined")module.exports={genRutina:genRutina,GR_EMB:GR_EMB,GR_MUS:GR_MUS,GR_DIAS:GR_DIAS,META:META,META_CH:META_CH,MIN_SERIE:MIN_SERIE,MIN_CAL:MIN_CAL,GR_NOTAS:GR_NOTAS};
