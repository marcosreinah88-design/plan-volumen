/* ===== yoga (pedido por Marcos el 22 dic 2026: "así como en el gym, que la persona que eligió yoga haga su rutina y la registre").
   - Quién la ve: quien tiene Yoga en sus deportes (cfg.dep.yog, deportes.js). En Entreno sale "Gym | Yoga"; sin yoga nada cambia.
     Quien no va al gym (NOGYM, bienvenida) ve en Entreno su yoga y, en "Otros deportes", la misma tarjeta de Hoy.
   - Plan: cfg.dep.yog = {d,min,h, nv nivel 0–2, fo enfoque, z zonas que cuida, no posturas que no quiere, emb 1 = embarazo}.
   - Registro: en el día, dp.yog = {m minutos, e esfuerzo, ys:[posturas hechas], yt cuántas eran}. m 0 con ys = a medias.
   - Guía con reloj (YG): va postura por postura, marca sola las hechas y al final guarda. Vive solo en memoria.
   Reglas del generador genYoga (sin IA y sin azar: mismas respuestas = misma rutina):
   - Estirar: 30 s por lado; si hay tiempo, 2 vueltas = 60 s por músculo (ACSM, Garber 2011: 10–30 s, 60 s en total, 2–3 días o más
     por semana). Equilibrio y coordinación: 20–30 min, 2–3 días por semana (misma guía).
   - Fuerza: 15, 30 o 45 s según el nivel. Los segundos son una elección práctica para ir subiendo, no salen de un estudio.
   - Sin parado de cabeza, parado de hombros ni loto: son las posturas con más lesiones reportadas (Cramer 2013, PLoS ONE 8:e75515).
     Glaucoma: evitar posturas con la cabeza abajo (mismo estudio); se dice en "Antes de empezar".
   - Si cuidas una zona (rodilla, hombro, espalda baja, codo, muñeca) no salen las posturas que la cargan.
   - Embarazo: no se da esta rutina; se manda con su médico y a yoga prenatal.
   Beneficio esperado: fuerza de piernas, equilibrio y flexibilidad (Sivaramakrishnan 2019, IJBNPA 16:33, en mayores de 60).
   Dibujos propios en SVG (sin imágenes de nadie). Pruebas: node tests/yoga.test.js. ===== */
/* postura: id, nombre, bloque (ini, pie, fue, sue, fin), tipo (mov, est, fza, fin), nivel mínimo, 1 = por lado, zonas que carga, cómo se hace, dibujo.
   dibujo: H cabeza, B tronco, L pierna, A brazo, M apoyo (silla, pared, cinta), T tapete visto desde arriba; coordenadas en 120 × 90 */
var YOP=[
 ["respira","Respiración sentada","ini","mov",0,0,[],"Siéntate con la espalda larga. Inhala y exhala por la nariz, lento y sin forzar.","H60 38|B60 48 60 72|A60 51 48 60 44 70|A60 51 72 60 76 70|L60 72 80 72 62 79|L60 72 40 72 58 79"],
 ["gato-vaca","Gato y vaca","ini","mov",0,0,["mun","rod"],"En cuatro puntos. Inhala y abre el pecho; exhala y redondea la espalda.","H82 66|B44 60 58 51 74 60|A74 60 74 70 74 79|L44 60 44 79 26 79"],
 ["gato-silla","Gato y vaca en silla","ini","mov",0,0,[],"Sentado en la orilla de una silla, manos en los muslos. Inhala y abre el pecho; exhala y redondea la espalda.","H63 27|B52 58 49 45 56 35|A56 37 62 48 69 56|L52 58 70 58 70 79|M42 61 62 61|M44 61 44 80|M60 61 60 80"],
 ["lateral","Estiramiento de lado, sentado","ini","est",0,1,[],"Apoya una mano en el piso y lleva el otro brazo por arriba de la cabeza. Las dos caderas quedan en el piso.","H75 40|B60 72 62 58 69 49|A69 50 72 34 84 27|A69 50 81 62 83 78|L60 72 80 72 62 79|L60 72 40 72 58 79"],
 ["montana","Montaña","pie","mov",0,0,[],"De pie, pies al ancho de la cadera. Reparte el peso en los dos pies y crece hacia arriba.","H60 16|B60 25 60 48|A60 27 52 38 51 49|A60 27 68 38 69 49|L60 48 56 64 56 79|L60 48 64 64 64 79"],
 ["brazos","Montaña con brazos arriba","pie","est",0,0,["hom"],"Inhala y sube los brazos junto a las orejas. Baja los hombros y no saques las costillas.","H60 20|B60 28 60 50|A60 30 50 20 52 6|A60 30 70 20 68 6|L60 50 56 65 56 79|L60 50 64 65 64 79"],
 ["media-flex","Media flexión de pie","pie","est",0,0,["lum"],"Dobla un poco las rodillas, manos en las espinillas y espalda larga, como una mesa.","H83 45|B50 48 74 46|A72 47 63 57 53 65|L50 48 51 64 50 79"],
 ["flexion","Flexión de pie","pie","est",0,0,["lum"],"Rodillas dobladas. Suelta la cabeza y los brazos hacia el piso, sin rebotar.","H75 69|B56 46 66 47 72 58|A72 58 66 68 67 78|L56 46 52 63 56 79"],
 ["perro","Perro boca abajo","pie","est",0,0,["mun","hom"],"Manos y pies en el piso, cadera arriba. Dobla las rodillas para alargar la espalda.","H50 71|B67 43 47 59|A47 59 38 69 28 79|L67 43 80 62 92 79"],
 ["guerrero-1","Guerrero 1","pie","fza",0,1,["rod","hom"],"Un pie adelante con la rodilla doblada sobre el tobillo, el de atrás firme. Brazos arriba.","H56 20|B56 28 56 52|A56 30 47 20 48 6|A56 30 65 20 64 6|L56 52 74 54 74 79|L56 52 40 66 25 79"],
 ["guerrero-2","Guerrero 2","pie","fza",0,1,["rod"],"Abre las piernas, dobla la rodilla de adelante hacia los dedos del pie. Brazos a los lados, mira al frente.","H56 20|B56 28 56 52|A56 31 44 31 32 31|A56 31 68 31 80 31|L56 52 74 54 74 79|L56 52 40 66 25 79"],
 ["angulo","Ángulo lateral","pie","est",1,1,["rod"],"Desde guerrero 2, apoya el antebrazo en el muslo y estira el otro brazo por arriba de la oreja.","H81 32|B54 52 72 37|A72 38 80 46 73 53|A71 37 82 22 96 17|L54 52 73 54 73 79|L54 52 39 66 24 79"],
 ["triangulo","Triángulo","pie","est",1,1,["lum"],"Piernas abiertas y casi rectas. Inclínate de lado, una mano en la espinilla y la otra al techo.","H88 43|B56 46 79 44|A77 45 76 57 73 69|A77 44 77 32 77 20|L56 46 66 63 76 79|L56 46 46 63 36 79"],
 ["zancada","Zancada baja","pie","est",0,1,["rod"],"Una rodilla en el piso (pon una cobija) y el otro pie adelante. Lleva la cadera al frente hasta sentir el estirón.","H58 26|B58 34 58 58|A58 37 68 46 74 56|L58 58 74 58 74 79|L58 58 44 78 26 79"],
 ["silla","Silla","fue","fza",0,0,["rod"],"Pies juntos o al ancho de la cadera. Siéntate hacia atrás como en una silla, peso en los talones.","H64 28|B48 58 59 37|A59 39 69 31 79 21|L48 58 65 64 55 79"],
 ["arbol","Árbol","fue","fza",0,1,[],"Apoya un pie en la pantorrilla o el muslo de la otra pierna, nunca en la rodilla. Usa la pared si te mueves.","H60 16|B60 25 60 48|A60 28 49 35 59 38|A60 28 71 35 61 38|L60 48 60 64 60 79|L60 48 76 55 62 64"],
 ["plancha-rod","Plancha con rodillas","fue","fza",0,0,["mun","hom","rod"],"Manos bajo los hombros y rodillas en el piso. Cuerpo recto de la cabeza a las rodillas.","H92 53|B60 68 83 57|A83 57 84 68 84 79|L60 68 40 79 28 67"],
 ["plancha","Plancha","fue","fza",1,0,["mun","hom"],"Manos bajo los hombros y piernas estiradas. Aprieta el abdomen, que no se caiga la cadera.","H92 53|B60 65 83 57|A83 57 84 68 84 79|L60 65 41 71 22 78"],
 ["plancha-ant","Plancha en antebrazos","fue","fza",1,0,["hom","cod"],"Codos bajo los hombros. Cuerpo recto y abdomen firme.","H92 61|B60 70 83 65|A83 65 83 79 96 79|L60 70 40 74 21 78"],
 ["plancha-lat","Plancha de lado","fue","fza",2,1,["mun","hom"],"Apoya una mano y el borde del pie. Sube la cadera y lleva el otro brazo al techo.","H89 44|B58 62 80 50|A80 50 82 65 83 79|A79 50 76 37 74 24|L58 62 40 70 22 78"],
 ["guerrero-3","Guerrero 3","fue","fza",2,1,["rod","lum"],"De pie en una pierna, inclina el tronco y sube la otra pierna atrás, a la misma altura.","H91 42|B58 48 82 45|A81 46 92 53 104 53|L58 48 60 64 60 79|L58 48 40 46 22 44"],
 ["barco","Barco","fue","fza",1,0,["lum"],"Sentado, inclínate un poco atrás y levanta los pies. Espalda larga; dobla las rodillas si hace falta.","H40 44|B56 74 44 53|A45 56 57 61 69 59|L56 74 70 60 85 48"],
 ["puente","Puente","fue","fza",0,0,[],"Boca arriba, pies en el piso. Sube la cadera apretando glúteos. No gires la cabeza.","H28 75|B38 77 61 61|A39 79 50 80 62 80|L61 61 80 60 81 79"],
 ["langosta","Langosta","fue","fza",1,0,["lum"],"Boca abajo, sube un poco el pecho y las piernas. Mira al piso, sin forzar el cuello.","H27 61|B56 76 36 68|A37 69 50 66 62 63|L56 76 75 73 93 67"],
 ["esfinge","Esfinge","sue","est",0,0,["lum"],"Boca abajo, antebrazos en el piso y codos bajo los hombros. Alarga el pecho al frente.","H35 49|B63 77 47 72 38 59|A38 61 39 78 25 79|L63 77 83 78 103 79"],
 ["cobra","Cobra","sue","est",0,0,["lum","mun"],"Boca abajo, manos junto a las costillas. Sube el pecho con la espalda y empuja poco con las manos.","H34 45|B63 77 46 71 37 55|A37 57 45 67 37 79|L63 77 83 78 103 79"],
 ["nino","Postura del niño","sue","est",0,0,["rod"],"Siéntate en los talones, abre las rodillas y lleva la frente al piso con los brazos largos.","H40 73|B79 68 64 60 49 69|A49 70 36 78 21 79|L79 68 57 77 84 79"],
 ["mariposa","Mariposa","sue","est",0,0,[],"Sentado, junta las plantas de los pies y suelta las rodillas a los lados. Espalda larga.","H60 40|B60 50 60 74|A60 53 50 65 57 78|A60 53 70 65 63 78|L60 74 83 70 62 80|L60 74 37 70 58 80"],
 ["pinza","Pinza sentada","sue","est",0,0,["lum"],"Piernas al frente con las rodillas un poco dobladas. Inclínate desde la cadera, no desde la espalda.","H70 59|B40 76 47 60 61 57|A61 58 71 67 81 72|L40 76 62 75 84 79 86 70"],
 ["paloma","Paloma","sue","est",2,1,["rod"],"Una pierna doblada al frente y la otra larga atrás. Si duele la rodilla, haz la figura 4 acostado.","H61 39|B56 72 60 48|A60 50 68 63 69 79|L56 72 76 77 60 80|L56 72 38 77 18 79"],
 ["figura-4","Figura 4 acostado","sue","est",0,1,[],"Boca arriba, cruza un tobillo sobre el otro muslo y acerca las piernas al pecho.","H24 74|B34 77 57 77|A35 76 48 67 61 63|L57 77 63 56 82 58|L57 77 74 68 61 55"],
 ["isquios","Pierna arriba con cinta","sue","est",0,1,[],"Boca arriba, pasa una cinta o toalla por el pie y sube la pierna. La otra rodilla queda doblada.","H24 74|B34 77 58 77|A35 76 45 65 51 54|M51 54 62 36|L58 77 60 57 62 37|L58 77 70 62 80 79"],
 ["torsion","Torsión acostada","sue","est",0,1,["lum"],"Boca arriba con brazos abiertos, deja caer las rodillas juntas a un lado. Los hombros se quedan en el piso.","T|H60 15|B60 24 60 47|A60 27 42 27 26 27|A60 27 78 27 94 27|L60 47 79 47 79 64|L60 47 77 53 73 69"],
 ["rodillas","Rodillas al pecho","sue","est",0,0,[],"Boca arriba, abraza las piernas por atrás de los muslos y acércalas al pecho.","H27 74|B37 77 60 77|A38 76 48 69 58 66|L60 77 52 57 69 58"],
 ["pared","Piernas en la pared","sue","est",0,0,[],"Acuéstate con la cadera cerca de la pared y sube las piernas. Suelta los brazos.","H46 76|B80 77 56 77|A57 78 65 80 74 80|L80 77 83 56 83 32|M88 18 88 80"],
 ["savasana","Descanso final","fin","fin",0,0,[],"Acostado boca arriba, brazos y piernas sueltos. Respira normal y no hagas nada más.","H22 74|B32 77 57 77|A34 79 45 80 57 80|L57 77 79 78 101 78"]
].map(function(x){return {id:x[0],n:x[1],b:x[2],t:x[3],nv:x[4],l:x[5],z:x[6],c:x[7],g:x[8]};});
var YOX={};YOP.forEach(function(p){YOX[p.id]=p;});
var YOBN={ini:"Empieza suave",pie:"De pie",fue:"Fuerza y equilibrio",sue:"En el piso",fin:"Para cerrar"};
var YONV=["Nunca he hecho","He hecho algunas veces","La hago seguido"],YOFO={eq:"De todo",fle:"Flexibilidad",fue:"Fuerza",cal:"Relajarme"};
/* cuánto del tiempo de en medio va a cada bloque según el enfoque */
var YOPESO={eq:{pie:.4,fue:.25,sue:.35},fle:{pie:.3,fue:.1,sue:.6},fue:{pie:.35,fue:.45,sue:.2},cal:{pie:.1,fue:0,sue:.9}};
var YOTR=8,YOZN={rod:"Rodilla",hom:"Hombro",lum:"Espalda baja",cod:"Codo",mun:"Muñeca"};   /* YOTR: segundos para acomodarte antes de cada postura */
function yoHs(x){var h=2166136261;for(var i=0;i<x.length;i++){h^=x.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return h;}
function yoSeg(p,nv){return p.t==="mov"?45:p.t==="fza"?[15,30,45][nv]:30;}
function yoCosto(x){return (x.s+YOTR)*x.r*(x.l?2:1);}
/* o = {min,nv,fo,z:[zonas],no:[posturas],dia: 0,1,2… (cada día de la semana sale distinta)} → {it:[{id,s segundos,l por lado,r vueltas}], seg} */
function genYoga(o){
  var nv=[0,1,2].indexOf(o.nv)>=0?o.nv:0,W=YOPESO[Object.prototype.hasOwnProperty.call(YOPESO,o.fo)?o.fo:"eq"],z=o.z||[],no=o.no||[],dia=o.dia||0;
  var T=Math.max(10,Math.min(75,o.min||30))*60;
  var ok=YOP.filter(function(p){return p.nv<=nv&&no.indexOf(p.id)<0&&!p.z.some(function(q){return z.indexOf(q)>=0;});});
  function mk(p){return {id:p.id,s:yoSeg(p,nv),l:p.l,r:1};}
  function de(b){return ok.filter(function(p){return p.b===b;}).sort(function(a,c){return yoHs(dia+"|"+a.id)-yoHs(dia+"|"+c.id);});}
  var it=[],fin=Math.max(60,Math.min(300,Math.round(T*.1/30)*30)),rest=T-fin-YOTR;
  function mete(x){it.push(x);rest-=yoCosto(x);}
  /* inicio: respirar y un movimiento de espalda; con 30 min o más, también el de lado */
  var ini=ok.filter(function(p){return p.b==="ini";}),gv=ini.filter(function(p){return p.id==="gato-vaca";})[0]||ini.filter(function(p){return p.id==="gato-silla";})[0];
  ini.forEach(function(p){if(p.id==="respira"||p===gv||(p.id==="lateral"&&T>=1800))mete(mk(p));});
  var mid=rest,sobra=0,BL={};
  /* del piso hacia arriba: lo que no se llena en un bloque pasa al siguiente; al final se acomodan en orden de clase */
  ["sue","fue","pie"].forEach(function(b){var B=mid*W[b]+sobra,L=[],P=W[b]||(b==="pie"&&B>0)?de(b):[];
    /* con 30 min o más, primero 2 vueltas de cada una (60 s por músculo): menos posturas y cada día distintas */
    (T>=1800?[2,1]:[1]).forEach(function(r){P.forEach(function(p){if(L.some(function(q){return q.id===p.id;}))return;var x=mk(p);x.r=p.t==="mov"?1:r;var c=yoCosto(x);if(c<=B){L.push(x);B-=c;}});});
    /* sobra tiempo: más vueltas (2 al estirar = 60 s por músculo; hasta 3 de fuerza) */
    [2,3].forEach(function(r){L.forEach(function(x){if(r===3&&YOX[x.id].t!=="fza")return;var u=(x.s+YOTR)*(x.l?2:1);if(x.r===r-1&&u<=B){x.r=r;B-=u;}});});
    sobra=Math.max(0,B);
    BL[b]=L.sort(function(a,c){return YOP.indexOf(YOX[a.id])-YOP.indexOf(YOX[c.id]);});});
  ["pie","fue","sue"].forEach(function(b){BL[b].forEach(mete);});
  /* clases largas: respirar hasta 3 min al empezar y descanso final hasta 10 */
  if(rest>330&&it[0]&&it[0].id==="respira"){it[0].s=180;rest-=135;}
  if(ok.some(function(p){return p.id==="savasana";}))it.push({id:"savasana",s:Math.min(600,fin+Math.max(0,Math.floor(rest/30)*30)),l:0,r:1});
  return {it:it,seg:it.reduce(function(a,x){return a+yoCosto(x);},0)};}
/* limpieza de lo propio de yoga en el plan y en el día (la llaman depSanPlan y depSanSes de deportes.js). No usan YOP ni otras
   var de este archivo: sanDoc las llama al arrancar, antes de que existan */
function yoIds(a){return a.slice(0,60).filter(function(q,i){return typeof q==="string"&&/^[a-z0-9-]{3,14}$/.test(q)&&a.indexOf(q)===i;});}
function yoSanPlan(x,o){if([0,1,2].indexOf(x.nv)>=0)o.nv=x.nv;if(/^(eq|fle|fue|cal)$/.test(x.fo)&&typeof x.fo==="string")o.fo=x.fo;
  if(Array.isArray(x.z))o.z=["rod","hom","lum","cod","mun"].filter(function(q){return x.z.indexOf(q)>=0;});
  if(Array.isArray(x.no)){var n=yoIds(x.no);if(n.length)o.no=n;}
  if(x.mia&&typeof armSanYo==="function"){var M=armSanYo(x.mia);if(M)o.mia=M;}   /* rutina armada a mano (armar.js) */
  if(x.arm===1&&!o.mia)o.arm=1;   /* la quiso armar a mano y la dejó para después */
  if(x.emb===1)o.emb=1;return o;}
function yoSanSes(v,o){if(Array.isArray(v.ys)){var y=yoIds(v.ys);
    if(y.length){o.ys=y;if(typeof v.yt==="number"&&v.yt===Math.floor(v.yt)&&v.yt>=y.length&&v.yt<=60)o.yt=v.yt;}}return o;}
function yoResumen(v){return v.ys&&v.ys.length?v.ys.length+(v.yt?" de "+v.yt:"")+" posturas":"";}
function yoSVG(p){var h="",mat=false;
  p.g.split("|").forEach(function(q){var t=q.charAt(0),n=q.slice(1);if(t==="T"){mat=true;h+='<rect class="ym" x="14" y="3" width="92" height="82" rx="6"/>';return;}
    if(t==="H"){var c=n.split(" ");h+='<circle class="yh" cx="'+c[0]+'" cy="'+c[1]+'" r="7"/>';return;}
    h+='<polyline class="y'+t.toLowerCase()+'" points="'+n+'"/>';});
  return '<svg class="yosvg" viewBox="0 0 120 90" aria-hidden="true">'+(mat?'':'<path class="yg" d="M8 84.5h104"/>')+h+'</svg>';}

/* ===== pantalla ===== */
var YOAP=false,YOT=null,YOD=null,YG=null,YOW=null;
function yoOn(){return !!depPlan().yog;}
function yoCfg(){var p=depPlan().yog||{d:[],min:30,h:""},z=p.z;
  if(!z)z=typeof cjZonas==="function"&&PF.RUT?cjZonas():PF.BV&&PF.BV.r&&Array.isArray(PF.BV.r.zonas)?PF.BV.r.zonas:[];
  return {d:p.d,min:p.min,h:p.h,nv:p.nv||0,fo:p.fo||"eq",z:z,no:p.no||[],emb:p.emb,arm:p.arm,mia:p.mia||null};}
function yoSes(d){var c=yoCfg(),i=c.d.indexOf(KEYS[d.getDay()]);
  /* la suya: la de ese día o, si practica otro día, la primera que tenga */
  if(c.mia){var D=armYoDe(c.mia),x=D[KEYS[d.getDay()]]||D[Object.keys(D)[0]];if(x){var it=x.ex.map(function(e){return {id:e.id,s:e.s,l:YOX[e.id].l,r:e.r};});return {it:it,mia:1,seg:it.reduce(function(a,y){return a+yoCosto(y);},0)};}}
  return genYoga({min:c.min,nv:c.nv,fo:c.fo,z:c.z,no:c.no,dia:Math.max(0,i)});}
function yoReg(d){var dd=dayDoc(d);return (dd.dp&&depSanSes("yog",dd.dp.yog))||{m:0};}
function yoPon(d,v){var dd=dayDoc(d);if(!dd.dp)dd.dp={};dd.dp.yog=depSanSes("yog",v)||{m:0};saveDay(d);}
function yoSet(f){var C=JSON.parse(JSON.stringify(sget("cfg")||{})),P=depSanPlan(C.dep)||{};if(!P.yog)return;f(P.yog);C.dep=depSanPlan(P);sput("cfg",C);}
function yoDia(){var d=YOD||TODAY;if(ddiff(mondayOf(d),mondayOf(TODAY))!==0)d=YOD=TODAY;return d;}
function yoTx(x){var u=x.s>=60&&x.s%60===0?(x.s/60)+" min":x.s+" s";return u+(x.l?" por lado":"")+(x.r>1?" · "+x.r+" vueltas":"");}
/* minutos de lo que sí hiciste, con el tiempo de acomodarte */
function yoMin(S,ys){var s=0;S.it.forEach(function(x){if(ys.indexOf(x.id)>=0)s+=yoCosto(x);});return Math.max(1,Math.round(s/60));}
/* Entreno: ¿qué se ve? true = lo pinta yoga.js y la parte de gym se esconde */
function yoTabs(){var T=[],P=depPlan(),K=Object.keys(P),R=depRuts().filter(function(k){return !!P[k];});if(!NOGYM)T.push(["gym","Gym"]);R.forEach(function(k){T.push([k,depCorto(k)]);});
  if(NOGYM&&(!R.length||K.length>R.length))T.push(["dep",R.length?"Otros deportes":"Tus deportes"]);return T;}
function yoTab(T){if(T.some(function(x){return x[0]===YOT;}))return YOT;
  var hoy=depHoyPlan(TODAY),r=hoy.filter(function(x){return depRut(x.k);})[0];   /* el de hoy que tiene rutina */
  if(!NOGYM)return r&&!GD[KEYS[TODAY.getDay()]]?r.k:"gym";
  return r?r.k:hoy.length&&T.some(function(x){return x[0]==="dep";})?"dep":T[0][0];}
function yoEntreno(){var v=$("v-entreno"),sw=$("entsw"),bx=$("yogav"),de=$("depent");if(!bx)return false;
  var T=yoTabs(),t=yoTab(T);
  sw.hidden=T.length<2;sw.innerHTML=T.length<2?"":T.map(function(x){return '<button type="button" data-yot="'+x[0]+'" aria-pressed="'+(x[0]===t)+'">'+x[1]+'</button>';}).join("");
  v.classList.toggle("yo",t!=="gym");bx.hidden=t==="gym";de.hidden=t!=="dep";
  if(t==="gym"){bx.innerHTML="";return false;}
  $("wohead").innerHTML="";
  if(PF.BV&&PF.BV.parq===1){bx.innerHTML=norutHTML();de.hidden=true;return true;}
  if(t==="dep"&&crRut()){bx.innerHTML=crEntHTML();de.hidden=true;return true;}
  if(t==="dep"){if(!sameDay(selDay,TODAY))selDay=TODAY;
    var n=Object.keys(depPlan()).length;
    bx.innerHTML='<div class="sec-h"><h2>'+(n?"Tu deporte de hoy":"Tus deportes")+'</h2></div>'+(n?'':'<p class="small muted">Todavía no eliges deporte. Ponlo en el engrane de abajo, o toca el que hiciste para anotarlo.</p>')+
      (NOGYM&&!bvPendOn()?'<p class="small muted">¿También quieres rutina de gym? <button type="button" class="lnk" data-armar="gym">Hacerla yo</button> · <button type="button" class="lnk" data-crg="rut">Generar rutina</button></p>':'');
    renderDep();return true;}
  if(t!=="yog"){bx.innerHTML=t==="cor"?coHTML():t==="nat"?naHTML():t==="bic"?biHTML():eqHTML(t);return true;}
  bx.innerHTML=yoHTML();yoTick();return true;}
function yoHTML(){var c=yoCfg();
  if(c.emb)return '<div class="card norut"><h2>Yoga en embarazo</h2><p>Esta rutina no está hecha para el embarazo: tiene posturas boca arriba y boca abajo. Pregúntale a tu médico y busca una clase de yoga prenatal.</p><p class="small muted">Tu clase la puedes anotar en Hoy, en Deportes.</p><button type="button" class="btn ghost sm" data-yo="noemb">No estoy en embarazo</button></div>';
  if(c.arm)return '<div class="card norut"><h2>Arma tu rutina de yoga</h2><p>Elige tus días, tus posturas y cuánto dura cada una. También puedes partir de una sugerida.</p><button type="button" class="btn pri" data-armar="yog">Armar mi rutina</button><button type="button" class="btn ghost" data-yo="app">Que la app la arme</button></div>';
  var d=yoDia(),S=yoSes(d),r=yoReg(d),ys=r.ys||[],fut=ddiff(d,TODAY)>0,mon=mondayOf(TODAY),h="";
  var D=[0,1,2,3,4,5,6].map(function(i){return addD(mon,i);}).filter(function(x){return c.d.indexOf(KEYS[x.getDay()])>=0||sameDay(x,TODAY)||yoReg(x).m>0;});
  h+='<div class="chips" aria-label="Día de yoga">'+D.map(function(x){return '<button type="button" class="chip" data-yod="'+iso(x)+'" aria-pressed="'+sameDay(x,d)+'" style="--cc:var(--ok)"><i></i>'+DAYS[x.getDay()].s+' '+x.getDate()+(sameDay(x,TODAY)?' · hoy':'')+(yoReg(x).m>0?' ✓':'')+'</button>';}).join("")+'</div>';
  var n=S.it.filter(function(x){return ys.indexOf(x.id)>=0;}).length,tot=S.it.length;
  var ant=Object.keys(S0()).sort().reverse().filter(function(k){return k<iso(d);})[0],av=ant?S0()[ant]:null;
  h+='<div class="wo-head" style="--dc:var(--ok)"><div class="tt"><div style="display:grid;gap:6px"><span class="eyebrow">'+DAYS[d.getDay()].n+(c.h&&c.d.indexOf(KEYS[d.getDay()])>=0?' · '+hm(mins(c.h)):'')+'</span><h1>Yoga</h1></div></div>'+
    '<p class="wostat"><span class="stat"><b>'+n+' de '+tot+'</b> posturas</span><span>'+Math.round(S.seg/60)+' min · '+(S.mia?'tu rutina':YOFO[c.fo].toLowerCase())+'</span></p>'+
    (c.d.length&&c.d.indexOf(KEYS[d.getDay()])<0?'<p class="note info">Hoy no te toca, pero puedes hacerla. Se guarda hoy.</p>':'')+
    (av?'<p class="small muted">La vez pasada ('+fmtD(ant)+'): '+[depMinTx(av.m),depResumen("yog",av)].filter(Boolean).join(" · ")+'</p>':'')+'</div>';
  h+='<div id="yogp">'+yoGuiaHTML()+'</div>';
  if(r.m>0)h+=yoFinHTML(r);
  else if(!YG&&!fut)h+='<button type="button" class="btn pri yogo" data-yo="ini">'+ic("play")+(n?'Seguir con la guía':'Empezar con guía y reloj')+'</button>';
  if(fut)h+='<p class="note info">Vista previa: se anota cuando llegue el día.</p>';
  h+=yoAjHTML(c);
  var bl="";
  S.it.forEach(function(x){var p=YOX[x.id],ok=ys.indexOf(x.id)>=0;if(!S.mia&&p.b!==bl){bl=p.b;h+='<h3 class="yobl">'+YOBN[bl]+'</h3>';}
    h+='<article class="ex yoex'+(ok?' complete':'')+'" data-y="'+x.id+'">'+(IM_V?mdPar("yo-"+x.id):'<div class="yoim">'+yoSVG(p)+'</div>')+'<div class="yotx"><h4>'+esc(p.n)+'</h4><span class="small">'+yoTx(x)+'</span><p class="small muted">'+esc(p.c)+'</p><div class="yobs">'+mdBtnX("yo-"+x.id,"Cómo hacerlo")+
      (p.b==="fin"||ok||fut||S.mia?'':'<button type="button" class="lnk hl" data-yono="'+x.id+'" aria-label="Cambiar '+esc(p.n)+' por otra">'+ic("swap")+'Cambiar</button>')+'</div></div>'+
      '<input type="checkbox" class="chk" data-yoc="'+x.id+'"'+(ok?' checked':'')+(fut?' disabled':'')+' aria-label="Marcar '+esc(p.n)+' como hecha"></article>';});
  if(!(r.m>0)&&n>0)h+='<button type="button" class="btn ghost wo-fin" data-yo="fin">Terminar aquí ('+n+' de '+tot+' posturas)</button>';
  h+=more("yoseg","Antes de empezar",'<p class="small muted">Estira hasta sentir tensión, nunca dolor. Si algo duele o te mareas, sal de la postura. Si tienes glaucoma, no hagas las posturas con la cabeza abajo (perro boca abajo y flexión de pie): cámbialas.</p>')+
    more("yoev","De dónde sale esta rutina",'<p class="small muted">Estirar 30 s y hasta 60 s por músculo, 2 o 3 días por semana o más: Colegio Americano de Medicina del Deporte (Garber 2011). En mayores de 60, el yoga mejoró fuerza de piernas, equilibrio y flexibilidad (Sivaramakrishnan 2019). No lleva parado de cabeza, de hombros ni loto, que son las posturas con más lesiones reportadas (Cramer 2013). Los segundos de las posturas de fuerza son una elección práctica para subir poco a poco.</p>');
  return h;}
/* sesiones de yoga ya hechas: {fecha: sesión} */
function S0(){var T=depTodos(),o={};Object.keys(T).forEach(function(k){if(T[k].yog)o[k]=T[k].yog;});return o;}
function yoFinHTML(r){var M=DEP_MIN.concat(DEP_MIN.indexOf(r.m)<0?[r.m]:[]).sort(function(a,b){return a-b;});
  return '<div class="card yofin"><b>'+ic("check")+'Yoga guardada'+(r.ys?': '+yoResumen(r):'')+'</b><div class="depx"><label><span>Minutos</span><select data-yom="1">'+M.map(function(m){return '<option value="'+m+'"'+(m===r.m?' selected':'')+'>'+depMinTx(m)+'</option>';}).join("")+'</select></label>'+
    '<label><span>¿Qué tan duro?</span><select data-yoe="1"><option value="">—</option>'+[1,2,3,4,5,6,7,8,9,10].map(function(n){return '<option value="'+n+'"'+(r.e===n?' selected':'')+'>'+n+' · '+DEP_ESF[n]+'</option>';}).join("")+'</select></label></div>'+
    '<button type="button" class="btn ghost sm" data-yo="seguir">Seguir practicando</button></div>';}
function yoAjHTML(c){var ch=function(a,v,t,on){return '<button type="button" class="chip" data-yoa="'+a+'|'+v+'" aria-pressed="'+on+'">'+t+'</button>';};
  if(c.mia)return '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn ghost sm" data-armar="yog">Editar mi rutina</button><button type="button" class="btn ghost sm" data-yo="app">Que la app la arme</button></div>';
  return more("yoaj","Ajustar mi yoga",'<div class="yoaj"><button type="button" class="btn ghost sm" data-armar="yog">Armarla a mi gusto</button><span class="eyebrow">Nivel</span><div class="chips">'+YONV.map(function(t,i){return ch("nv",i,t,c.nv===i);}).join("")+'</div>'+
    '<span class="eyebrow">Qué buscas</span><div class="chips">'+Object.keys(YOFO).map(function(k){return ch("fo",k,YOFO[k],c.fo===k);}).join("")+'</div>'+
    '<span class="eyebrow">Minutos</span><div class="chips">'+[15,20,30,45,60,75].map(function(m){return ch("min",m,m,c.min===m);}).join("")+'</div>'+
    '<span class="eyebrow">Zonas que cuidas</span><div class="chips">'+Object.keys(YOZN).map(function(k){return ch("z",k,YOZN[k],c.z.indexOf(k)>=0);}).join("")+'</div>'+
    '<div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn ghost sm" data-dep="abrir">Cambiar días y hora</button>'+(c.no.length?'<button type="button" class="btn ghost sm" data-yo="todas">Regresar las que cambiaste ('+c.no.length+')</button>':'')+'</div></div>');}
/* marcar una postura; al completar todas se guarda sola */
function yoMarca(d,id,on){var v=yoReg(d),ys=(v.ys||[]).slice(),i=ys.indexOf(id),S=yoSes(d);if(on&&i<0)ys.push(id);if(!on&&i>=0)ys.splice(i,1);
  v.ys=ys;v.yt=Math.max(S.it.length,ys.length);if(!on&&!ys.length)v.m=0;yoPon(d,v);if(on&&typeof sfx==="function")sfx("serie");
  if(on&&!(v.m>0)&&S.it.every(function(x){return ys.indexOf(x.id)>=0;}))yoFin(d);}
function yoFin(d){var v=yoReg(d);if(!v.ys)return;v.m=yoMin(yoSes(d),v.ys);yoPon(d,v);yoPara();if(typeof sfx==="function")sfx("ejercicio");toast("Yoga guardada: "+depMinTx(v.m)+". Pon qué tan duro fue.");}
/* ===== guía con reloj ===== */
function yoPasos(S,ys){var P=[];S.it.forEach(function(x){if(ys.indexOf(x.id)>=0)return;for(var r=0;r<x.r;r++)for(var l=0;l<(x.l?2:1);l++)P.push({id:x.id,s:x.s,lado:x.l?["derecho","izquierdo"][l]:"",v:x.r>1?r+1:0,vt:x.r,ult:r===x.r-1&&l===(x.l?1:0)});});return P;}
function yoWake(on){try{if(!on){if(YOW)YOW.release();YOW=null;return;}if(navigator.wakeLock&&!YOW&&document.visibilityState==="visible")navigator.wakeLock.request("screen").then(function(l){if(!YG){l.release();return;}YOW=l;l.addEventListener("release",function(){YOW=null;});},function(){});}catch(e){}}
function yoIni(d){var S=yoSes(d),P=yoPasos(S,yoReg(d).ys||[]);if(!P.length)return;if(typeof ensureAudio==="function")ensureAudio();
  yoPara();YG={d:d,P:P,i:0,prep:true,end:Date.now()+YOTR*1000,left:0,pau:false,iv:setInterval(yoTick,250)};yoWake(true);}
function yoPara(){if(YG){clearInterval(YG.iv);YG=null;}yoWake(false);}
function yoPausa(){var g=YG;if(!g)return;if(g.pau){g.pau=false;g.end=Date.now()+g.left;}else{g.left=Math.max(0,g.end-Date.now());g.pau=true;}renderEntreno();}
function yoSig(){var g=YG,p=g.P[g.i];g.i++;g.prep=true;g.pau=false;g.end=Date.now()+YOTR*1000;var fin=g.i>=g.P.length,d=g.d;
  if(fin)yoPara();if(p.ult)yoMarca(d,p.id,true);else if(typeof sfx==="function")sfx("serie");
  if(fin&&!(yoReg(d).m>0))yoFin(d);if(view==="entreno")renderEntreno();}
function yoGuiaHTML(){if(!YG)return "";var g=YG,p=g.P[g.i],q=YOX[p.id],nx=g.P[g.i+1];
  return '<div class="card yoguia"><span class="eyebrow" id="yofase"></span>'+(IM_V?mdPar("yo-"+p.id,1,"yogf"):'<div class="yogim">'+yoSVG(q)+'</div>')+'<h2>'+esc(q.n)+'</h2><p class="small">'+[p.lado?"Lado "+p.lado:"",p.v?"vuelta "+p.v+" de "+p.vt:""].filter(Boolean).join(" · ")+'</p>'+
    '<b class="yorel" id="yorel" role="timer"></b><div class="prog"><i id="yobar"></i></div><p class="small muted">'+esc(q.c)+'</p>'+mdBtnX("yo-"+p.id,"Cómo hacerlo")+
    '<div class="yobt"><button type="button" class="btn ghost" data-yo="pau">'+(g.pau?'Seguir':'Pausa')+'</button><button type="button" class="btn pri" data-yo="sig">Siguiente</button></div>'+
    '<p class="small muted">'+(nx?'Después: '+esc(YOX[nx.id].n)+(nx.lado?' ('+nx.lado+')':''):'Es la última')+' · <button type="button" class="lnk" data-yo="salir">Salir de la guía</button></p></div>';}
function yoTick(){var g=YG;if(!g)return;var p=g.P[g.i],ms=g.pau?g.left:g.end-Date.now();
  if(ms<=0){if(g.prep){g.prep=false;g.end=Date.now()+p.s*1000;ms=p.s*1000;if(typeof sfx==="function")sfx("serie");}else{yoSig();return;}}
  var r=$("yorel");if(!r)return;var s=Math.ceil(ms/1000),t=(g.prep?YOTR:p.s)*1000;
  r.textContent=Math.floor(s/60)+":"+pad(s%60);$("yofase").textContent=g.pau?"En pausa":g.prep?"Acomódate":"Mantén";$("yobar").style.width=Math.min(100,100-ms/t*100)+"%";}
/* Hoy sin gym: qué toca, para la ficha de arriba y la fila de la semana */
function ngDia(d){var P=pzMia(d)?[]:depHoyPlan(d),dd=sget(dk(d)),H=dd&&dd.dp?Object.keys(dd.dp).filter(function(k){return depM(dd.dp[k])>0;}):[];
  var k=P.length?P[0].k:H[0];return {k:k||"",plan:P.length>0,n:Math.max(P.length,H.length),ok:P.length?P.every(function(x){return H.indexOf(x.k)>=0;}):H.length>0,h:P.length&&P[0].h?hm(mins(P[0].h)):""};}
/* un día sin gym en números: hechas (h), las que tocaban o las hechas de más (p) y minutos (m) */
function ngSes(d){var P=depHoyPlan(d).length,v=sget(dk(d)),h=0,m=0;if(v&&v.dp)Object.keys(v.dp).forEach(function(k){var x=depM(v.dp[k]);if(x>0){h++;m+=x;}});return {h:h,p:Math.max(P,h),m:m};}
/* semana sin gym: sesiones hechas y las que planeaste */
function ngSemana(mon){var g=0,P=depPlan(),s=0;for(var i=0;i<7;i++){var x=addD(mon,i),v=sget(dk(x));if(!pzMia(x))Object.keys(P).forEach(function(k){if(P[k].d.indexOf(KEYS[x.getDay()])>=0)s++;});if(v&&v.dp)Object.keys(v.dp).forEach(function(k){if(depM(v.dp[k])>0)g++;});}return {g:g,goal:s};}
(function(){if(typeof document==="undefined")return;var v=$("v-entreno");if(!v)return;
  function re(){renderEntreno();}
  v.addEventListener("click",function(e){var b,t=e.target;
    if((b=t.closest("[data-yot]"))){YOT=b.dataset.yot;re();return;}
    if((b=t.closest("[data-yod]"))){if(YG)yoPara();YOD=fromIso(b.dataset.yod);re();return;}
    if((b=t.closest("[data-yono]"))){yoSet(function(p){p.no=(p.no||[]).concat([b.dataset.yono]);});re();toast("Cambiada. La puedes regresar en «Ajustar mi yoga».");return;}
    if((b=t.closest("[data-yoa]"))){var q=b.dataset.yoa.split("|"),z=yoCfg().z.slice();yoPara();yoSet(function(p){
        if(q[0]==="fo")p.fo=q[1];else if(q[0]==="z"){var i=z.indexOf(q[1]);if(i>=0)z.splice(i,1);else z.push(q[1]);p.z=z;}else p[q[0]]=+q[1];});re();return;}
    if(!(b=t.closest("[data-yo]")))return;var a=b.dataset.yo,d=yoDia();
    if(a==="ini"){yoIni(d);re();var g=$("yogp");if(g)g.scrollIntoView({block:"center"});return;}
    if(a==="sig"){if(YG)yoSig();return;}
    if(a==="pau"&&YG){yoPausa();return;}
    if(a==="salir")yoPara();
    if(a==="fin")yoFin(d);
    if(a==="seguir"){var r=yoReg(d);r.m=0;yoPon(d,r);}
    if(a==="todas")yoSet(function(p){delete p.no;});
    if(a==="app"){if(!YOAP&&!yoCfg().arm){YOAP=true;b.textContent="¿Seguro? Se borra la rutina que armaste. Toca otra vez";return;}YOAP=false;yoPara();yoSet(function(p){delete p.mia;delete p.arm;});}
    if(a==="noemb")yoSet(function(p){delete p.emb;});
    re();});
  v.addEventListener("change",function(e){var t=e.target,d=yoDia(),r;
    if(t.dataset.yoc){if(YG)yoPara();yoMarca(d,t.dataset.yoc,t.checked);renderEntreno();return;}
    if(t.dataset.yom){r=yoReg(d);r.m=+t.value;yoPon(d,r);renderEntreno();return;}
    if(t.dataset.yoe){r=yoReg(d);if(t.value)r.e=+t.value;else delete r.e;yoPon(d,r);renderEntreno();}});
  document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("[data-yog]")){YOT="yog";YOD=sameDay(mondayOf(selDay),mondayOf(TODAY))?selDay:TODAY;show("entreno");}});
  document.addEventListener("visibilitychange",function(){if(YG&&!document.hidden)yoWake(true);});
})();
if(typeof module!=="undefined")module.exports={YOP:YOP,YOFO:YOFO,YOZN:YOZN,YOTR:YOTR,genYoga:genYoga,yoSanPlan:yoSanPlan,yoSanSes:yoSanSes,yoResumen:yoResumen,yoPasos:yoPasos,yoCosto:yoCosto,yoMin:yoMin,yoSVG:yoSVG};
