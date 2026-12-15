/* Pruebas de la biblioteca de ejercicios (src/biblioteca.js). Correr: node tests/biblioteca.test.js
   Revisa que cada ejercicio esté completo, que sus músculos existan en MUSN de app.js, que sus imágenes existan,
   que la rutina de Marcos quede cubierta y que cada grupo muscular tenga opciones en el gym y en casa. */
var fs=require("fs"),path=require("path");
var B=require("../src/biblioteca.js"),EJX=B.EJX,ejPuede=B.ejPuede;
var app=fs.readFileSync(path.join(__dirname,"../src/app.js"),"utf8");
var PD=JSON.parse(fs.readFileSync(path.join(__dirname,"../src/data.json"),"utf8"));
var MUSN=JSON.parse(app.match(/var MUSN=(\{[^}]*\})/)[1].replace(/(\w+):/g,'"$1":'));
var MUSG=JSON.parse(app.match(/var MUSG=(\[.*?\]\]\]);/)[1]);
function slug(s){return s.normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,48);}
var EQ=["bar","man","ban","pol","maq","dom","rack"],PT=["eh","ev","jv","jh","bis","sen","zan","ais","core"],ZN=Object.keys(B.EJZN);
var ids={},n=0,fallas=[];
function ok(c,msg){n++;if(!c)fallas.push(msg);}

EJX.forEach(function(e){
  var t=e.id||"(sin id)";
  ok(/^[a-z0-9-]{3,40}$/.test(e.id||""),t+": id inválido");
  ok(!ids[e.id],t+": id repetido");ids[e.id]=1;
  ok(typeof e.n==="string"&&e.n.length>3,t+": falta nombre");
  ok(e.m.length>0&&e.m.concat(e.s).every(function(k){return MUSN[k];}),t+": músculo que no está en MUSN");
  ok(e.eq.every(function(k){return EQ.indexOf(k)>=0;}),t+": equipo desconocido");
  ok(PT.indexOf(e.pt)>=0,t+": patrón desconocido");
  ok(e.t==="b"||e.t==="a",t+": tipo debe ser b o a");
  ok(e.nv===1||e.nv===2,t+": nivel debe ser 1 o 2");
  ok(e.z.every(function(k){return ZN.indexOf(k)>=0;}),t+": zona desconocida");
  ok(/^\d × \d+–\d+( s)?$/.test(e.sr),t+": series × reps con formato raro: "+e.sr);
  ok(!!(e.im||e.fx),t+": sin imagen");
  if(e.im)ok(e.im.every(function(i){return typeof PD.img[i]==="string"&&PD.img[i].indexOf("data:image/")===0;}),t+": imagen fuera de PD.img");
  if(e.fx)ok(/^[A-Za-z0-9_\-]+$/.test(e.fx),t+": fx raro");
});

/* toda la rutina de Marcos (data.json + cambios de nov9) está en la biblioteca, por su id */
var mx={};EJX.forEach(function(e){(e.mx||[]).forEach(function(k){ok(!mx[k],k+": mx en dos ejercicios");mx[k]=e.id;});});
var suyos=[];
Object.keys(PD.days).forEach(function(k){PD.days[k].ex.forEach(function(e){suyos.push(e.id||slug(e.n));});});
["pf","dom","ap"].forEach(function(k){var e=PD.nov9[k];suyos.push(e.id||slug(e.n));if(e.alt)suyos.push(slug(e.alt.n));});
suyos.forEach(function(k){ok(!!mx[k],"rutina de Marcos: "+k+" no está en la biblioteca");});

/* cada grupo muscular (MUSG) tiene al menos 2 ejercicios en el gym, 1 para principiante y 1 en casa solo con mancuernas */
var GYM=B.EJEQ.gym,CASA=B.EJEQ.casa,CASAB=CASA.concat(["ban"]);
function cuenta(g,eq,extra){return EJX.filter(function(e){return ejPuede(e,eq)&&e.m.some(function(k){return g[1].indexOf(k)>=0;})&&(!extra||extra(e));}).length;}
MUSG.forEach(function(g){
  ok(cuenta(g,GYM)>=2,g[0]+": menos de 2 ejercicios en el gym");
  ok(cuenta(g,GYM,function(e){return e.nv===1;})>=1,g[0]+": sin ejercicio para principiante en el gym");
  ok(cuenta(g,CASA)>=1,g[0]+": sin ejercicio en casa con mancuernas");
  ok(cuenta(g,CASAB)>=cuenta(g,CASA),g[0]+": el banco no debería quitar opciones");
});
/* con molestia de hombro, codo, muñeca o espalda baja sigue habiendo opción para cada grupo en el gym.
   No se exige rodilla (todo lo de cuádriceps la carga) ni hombro frontal con molestia de hombro (todo empuje vertical lo carga):
   en esos casos la app no da ejercicio para esa zona y manda a un profesional (plan, sección 3). */
["hom","cod","mun","lum"].forEach(function(z){
  MUSG.forEach(function(g){if(z==="hom"&&g[0]==="Hombro frontal")return;ok(cuenta(g,GYM,function(e){return e.z.indexOf(z)<0;})>=1,g[0]+": sin opción en el gym con molestia de "+B.EJZN[z]);});
});

if(fallas.length){console.error("FALLAS ("+fallas.length+" de "+n+"):\n - "+fallas.join("\n - "));process.exit(1);}
console.log("biblioteca: "+EJX.length+" ejercicios, "+n+" revisiones, todo bien");
