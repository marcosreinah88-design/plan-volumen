(function(){
"use strict";
var $=function(id){return document.getElementById(id);};
var PD=JSON.parse(document.getElementById("pvdata").textContent);
/*IDIOMA*/
/*PERFIL*/
var IMG=PD.img, GD=PD.days, FR=PD.frag;
/* foto j (0 inicio, 1 final) de un ejercicio, sacada de nuestro modelo (src/modelo/fotos.js): ex/m-<id>-0.webp y -1.webp. build.py pone IM_V (la
   huella de todas las fotos) e IM_A (los que usan las fotos de otro). Sin build.py (el artefacto de Claude) salen las de data.json (img) */
var IM_V="",IM_A={};
function mdFoto(id,j){return IM_V&&id?"ex/m-"+(IM_A[id]||id)+"-"+j+".webp?v="+IM_V:"";}
function exImg(e,j){if(IM_V)return mdFoto(mdDe(e),j);var im=e&&e.img||[];return im.length?IMG[im[j]!=null?im[j]:im[0]]||"":"";}

/*DATOS2*/
/*DIET*/

/* ================= constantes del plan ================= */
var KEYS=["dom","lun","mar","mie","jue","vie","sab"];
var GK=["lun","mar","mie","jue","vie","sab"];
var SHORT={lun:"Empuje",mar:"Pull day",mie:"Pierna A",jue:"Brazos",vie:"Torso",sab:"Pierna B",dom:"Cocinar"};
var WSHORT={lun:"Empuje",mar:"Pull day",mie:"Pierna",jue:"Brazos",vie:"Torso",sab:"Pierna",dom:"Cocinar"};
var GYMT=PF.GYMT;
/* hora sugerida para despertar y dormir: [despertar, dormir esa noche, por qué] (en el perfil) */
var SUE=PF.SUE;
function sueH(d){var a=sueOf(d),b=sueOf(addD(d,1)),m=mins(b[0])+1440-mins(a[1]);return [b[0],Math.floor(m/60)+" h"+(m%60?" "+m%60:"")];}
var GMIN={lun:80,mar:85,mie:75,jue:90,vie:80,sab:80};
var CLS=PF.CLS;
/* ===== vacaciones (pedido el 8 dic 2026): horario aparte entre las fechas de cfg.vac {i,f} (último día incluido; por defecto VAC0).
   Fuera de las fechas sigue el horario de la universidad. Se cambian en Ajustes → Vacaciones. Horas en el perfil. ===== */
var VAC0=PF.VAC0;
var VGYMT=PF.VGYMT;
var VSUE=PF.VSUE;
/* bloques ocupados: [inicio, fin, qué, se puede comer ahí]. Sin el 4.º valor no se come. */
var VCLS=PF.VCLS;
var VHK={dom:"VD",lun:"VL",mar:"VL",mie:"VL",jue:"VL",vie:"VV",sab:"VS"};
/* ===== semestres con fechas (pedido el 14 dic 2026): cada uno con i/f (último día incluido), G (gym), S (sueño), C (bloques
   ocupados) y H (clave de HRS por día). Viven en el perfil. Fuera de un semestre sigue GYMT/SUE/CLS y las vacaciones van primero. ===== */
var SEMS=PF.SEMS;
function semOf(d){var x=iso(d);for(var i=0;i<SEMS.length;i++)if(x>=SEMS[i].i&&x<=SEMS[i].f)return SEMS[i];return null;}
function vacR(){if(PF.BV)return VAC0;   /* el público usa "Otros horarios" (horario.js); este cuadro no le cambiaba ninguna hora */
  var v=(sget("cfg")||{}).vac;return v&&v.i&&v.f?v:VAC0;}
function vacOn(d){var v=vacR(),x=iso(d);return !v.off&&x>=v.i&&x<=v.f;}
/* horario de la universidad que toca en esa fecha (sin vacaciones) */
function uniGYMT(d){var s=semOf(d);return s?s.G:GYMT;}
function uniSUE(d){var s=semOf(d);return s?s.S:SUE;}
/* tu horario (src/horario.js) manda primero en sus fechas */
function gymT(d,k){if(/^cp[1-9]$/.test(k))k=KEYS[d.getDay()];if(horOn(d)){var hg=horDayK(d,k).g;if(hg)return hg;}return (vacOn(d)?VGYMT:uniGYMT(d))[k]||GYMT[k];}
function sueOf(d){var k=KEYS[d.getDay()];if(horOn(d)){var hd=horDay(d);return [hd.w,hd.s,"De tu horario"];}if(!vacOn(d))return uniSUE(d)[k];var n=addD(d,1);
  /* última noche de vacaciones: a dormir a la hora de la universidad (la del día siguiente) */
  if(!vacOn(n))return [VSUE[k][0],uniSUE(n)[k][1],"Último día de vacaciones: mañana te levantas a las "+uniSUE(n)[KEYS[n.getDay()]][0]];return VSUE[k];}
function clsOf(d){if(horOn(d))return horDay(d).b;var k=KEYS[d.getDay()],s=semOf(d);return (vacOn(d)?VCLS:s?s.C:CLS)[k]||[];}
/* horas de comida de esa fecha: las de tu horario o las del plan (HRS) */
function hrOf(d){return horOn(d)?horDay(d).hr:DV(d).HRS[hk(d)];}
function hk(d){var s=semOf(d);return vacOn(d)?VHK[KEYS[d.getDay()]]:s?s.H[KEYS[d.getDay()]]:DAYS[d.getDay()].h;}
/* ===== pausas (pedido el 11 dic 2026): días sin gym ni dieta por algo de fuerza mayor (viven en el perfil).
   Se ven en el calendario y en las gráficas de cada ejercicio (franja), para que la baja de pesos al volver tenga contexto.
   No cuentan en contra ni a favor: fuera de días cumplidos, rachas, medallas, semanas ganadas y bloques.
   med:1 = el medicamento cuenta como tomado esos días. Al volver, sugFor() aplica la regla del plan anti-abandono. ===== */
var PAUSAS=PF.PAUSAS;
function pzOf(d){var x=iso(d);for(var i=0;i<PAUSAS.length;i++)if(x>=PAUSAS[i].i&&x<=PAUSAS[i].f)return PAUSAS[i];var m=typeof pzMia==="function"?pzMia(d):null;if(m)return m;return typeof vjRango==="function"?vjRango(d):null;}
function pzTx(p){var a=fromIso(p.i),b=fromIso(p.f);return a.getDate()+(a.getMonth()!==b.getMonth()?' '+MES3[a.getMonth()]:'')+'–'+b.getDate()+' '+MES3[b.getMonth()];}
function medOn(d,dd){return !!(dd&&dd.med)||!!(pzOf(d)||{}).med;}
/* pausa entre la última sesión (a) y hoy (b), en días; la más reciente */
function pzBetween(a,b){var r=null;pzTodas().sort(function(x,y){return x.i<y.i?-1:1;}).forEach(function(p){if(p.i>a&&p.f<b){var n=ddiff(fromIso(p.f),fromIso(p.i))+1;if(r&&ddiff(fromIso(p.i),fromIso(r.p.f))===1)n+=r.n;r={p:p,n:n};}});return r;}   /* dos seguidas se suman */
/* meta de sesiones de la semana: los días de pausa de lunes a sábado no se piden */
function wkGoal(mon){var wm=modeOf(mon),R=typeof rutOn==="function"&&rutOn(mon),g=wm==="full"?(R?NDR:6):wm==="ocu"?(R?OCU.length:4):2,pz=0,pzs=0,p=null;for(var i=0;i<7;i++){var q=pzOf(addD(mon,i));if(q){pz++;if(i<6)pzs++;if(!p)p=q;}}
  if(pzs)g=Math.max(0,Math.round(g*(6-pzs)/6));return {goal:g,pz:pz,p:p};}
var START=new Date(2026,10,2);
/* lo mismo en palabras simples (rediseño 14 dic 2026): RIR = reps que te quedan antes de no poder más */
var RIRP=["Deja 3 reps de sobra en cada serie","Deja 2 reps de sobra en cada serie","Deja 2 reps de sobra en cada serie","Deja 1 rep de sobra; en los aislamientos, casi hasta no poder más","En los básicos deja 1 rep de sobra; en los aislamientos, hasta no poder más","Semana ligera: la mitad de las series, mismo peso"];
var RIRW=[["RIR 3","Aprende técnica y pesos"],["RIR 2","Sube reps o peso"],["RIR 2","Sube reps o peso"],["RIR 1","Aislamientos casi al fallo"],["RIR 0–1","Aislamientos al fallo; básicos a RIR 1"],["Ligera","Mitad de series, mismo peso, RIR 3+"]];
var MES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
var MES3=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
var BASEKG=PF.BASEKG, TANITA=PF.TANITA?fromIso(PF.TANITA):null;
/* metas del plan vigente (plan 2); cada día usa las de su propio plan con dayGoal() */
var KCAL=0,PROT=0; N2.ORDER.forEach(function(k){KCAL+=N2.T[k].kcal;PROT+=N2.T[k].p;});
/* dieta generada (paso 6b): la meta es la que calculó genDieta */
if(N2.gen&&N2.kcal){KCAL=N2.kcal;PROT=N2.prot;}
/* modo sin números (fase 2, paso 6c): si el SCOFF de la bienvenida salió con 2 o más "sí", la app no enseña calorías,
   gramos de proteína ni peso (Hoy, Comida, Progreso y Ajustes). Solo aplica a perfiles hechos en la bienvenida. */
var SN=!!(PF.BV&&PF.BV.sn);if(SN)document.documentElement.classList.add("sn");
/* tu gym de siempre: el de la uni para Marcos; "tu gym" en perfiles de la bienvenida */
var GU=PF.BV?"tu gym":"la uni";
var fmt=new Intl.NumberFormat("es-MX"), fmt1=new Intl.NumberFormat("es-MX",{maximumFractionDigits:1});

/* ================= utilidades ================= */
function pad(n){return (n<10?"0":"")+n;}
function day0(d){return new Date(d.getFullYear(),d.getMonth(),d.getDate());}
function addD(d,n){var x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()+n);return x;}
function iso(d){return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());}
function fromIso(s){var p=s.split("-");return new Date(+p[0],+p[1]-1,+p[2]);}
function ddiff(a,b){return Math.round((day0(a)-day0(b))/864e5);}
function mins(s){var p=s.split(":");return (+p[0])*60+(+p[1]);}
function nowMin(){var n=new Date();return n.getHours()*60+n.getMinutes();}
function mondayOf(d){var x=day0(d);return addD(x,-((x.getDay()+6)%7));}
function blockInfo(d){var w=Math.floor(ddiff(d,START)/7);if(w<0)return {pre:true,block:1,wk:0};return {block:Math.floor(w/6)+1,wk:w%6};}
/* con memoria: se pide miles de veces por pantalla con los mismos nombres */
var SLUGM=new Map();
function slug(s){var v=SLUGM.get(s);if(v===undefined){v=slug0(s);SLUGM.set(s,v);}return v;}
function slug0(s){return s.normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,48);}
function nsets(sr){return parseInt(sr,10)||3;}
function restSec(r){var m=String(r).match(/(\d+)(?:\s*[–-]\s*(\d+))?\s*(min|s)/);if(!m)return 90;var a=+m[1],b=m[2]?+m[2]:a,v=(a+b)/2;return m[3]==="min"?Math.round(v*60):Math.round(v);}
function esc(s){return String(s==null?"":s).replace(/[&<>"'`]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;","`":"&#96;"}[c];});}
function dur(m){m=Math.max(0,Math.round(m));if(m<60)return m+" min";var h=Math.floor(m/60),r=m%60;return h+" h"+(r?" "+r:"");}
function e1rm(kg,r){return kg*(1+r/30);}
/* ===== ejercicios asistidos (23 dic 2026, Marcos: "es mejor cuando bajas de peso… el peso es negativo"). En las series se guarda la ayuda
   tal cual se anota (45 = 45 lb de ayuda, 0 = sin ayuda). Para comparar se lee en negativo (−45), así menos ayuda siempre gana, y lo que
   levantas es tu peso menos la ayuda. Se usa un peso fijo (el inicial) para que subir de peso no cuente como avance en el ejercicio.
   Todo lo que lea pesos de las series pasa por asSet() o asCarga(). ===== */
var ASX={"dominadas-asistidas":1,"dominadas-con-lastre-o-asistidas-segun-tu-nivel":1};
/* dominadas normales (Marcos, 23 dic 2026: "se entiende que es con tu mismo peso"): el peso vacío o 0 es tu peso; lo que anotes es lastre extra */
var DOMX={"dominadas":1,"dominadas-supinas":1};
function esAs(e){return !!(e&&(e.bwx||ASX[e.id]===1));}
function asKg(){if(BASEKG)return BASEKG;var W=getDoc("weights",{e:[]}).e,m=null;W.forEach(function(r){if(!m||r[0]<m[0])m=r;});return m?m[1]:0;}
/* serie guardada → [peso, reps]; asistidas en negativo, con un 3.er dato si no anotaste la ayuda (no se compara como "sin ayuda") */
function asSet(id,r){var w=+r[0]||0,n=+r[1]||0;if(DOMX[id]===1)return [asKg()&&w>=asKg()*LB*0.9?0:w,n];   /* si anotaste tu peso completo, no es lastre */
  if(ASX[id]!==1)return [w,n];
  w=Math.abs(w);if(asKg()&&w>=asKg()*LB*0.9)w=0;   /* una ayuda casi igual a tu peso no tiene sentido: es tu peso completo, o sea sin ayuda (así se anotó el 6 nov) */
  return r[0]===""||r[0]==null?[0,n,1]:[w?-w:0,n];}
/* lb que levantas en una serie ya leída con asSet() */
function asCarga(id,x){if(DOMX[id]===1)return asKg()?asKg()*LB+x[0]:x[0];if(ASX[id]!==1)return x[0];return x[2]||!asKg()?0:Math.max(0,asKg()*LB+x[0]);}
function e1s(id,x){var w=asCarga(id,x);return w>0&&x[1]>0?e1rm(w,x[1]):0;}
/* en asistidas, si hay series con la ayuda anotada, las que no la traen no cuentan para el peso */
function asCon(S){var T=S.filter(function(x){return !x[2];});return T.length?T:S;}
function dcol(k){var i=KEYS.indexOf(k);return "var(--d-"+(i>=0?KEYS[i]:/^cp[1-9]$/.test(k)?"cp":"sup")+")";}
function kgs(v){return fmt1.format(v);}
/* cargas del gym: se anotan y se muestran en libras, tal cual. Peso corporal: se guarda y se muestra en kg (se puede cambiar a lb). */
var LB=2.20462;
function bwU(){var c=sget("cfg");return c&&c.bw==="lb"?"lb":"kg";}
function toU(kg){return bwU()==="lb"?kg*LB:kg;}
function fromU(v){return bwU()==="lb"?v/LB:v;}
function bw(kg){return fmt1.format(Math.round(toU(kg)*10)/10);}
function bwOk(v){return bwU()==="lb"?(v>=88&&v<=440):(v>=40&&v<=200);}
function bwMinMax(){return bwU()==="lb"?'min="88" max="440"':'min="40" max="200"';}
function bwName(){return bwU()==="lb"?"libras":"kilos";}
function bwEx(){return bwU()==="lb"?"152.4":"69.2";}
function sameDay(a,b){return ddiff(a,b)===0;}
var ICON={book:'<path d="M4.5 19V5.5A2.5 2.5 0 0 1 7 3h12.5v14H7a2.5 2.5 0 0 0-2.5 2.5v0A2.5 2.5 0 0 0 7 22h12.5v-5"/>',
  ruler:'<path d="M3 16.5 16.5 3l4.5 4.5L7.5 21z"/><path d="M7 12.5l2 2M10 9.5l2 2M13 6.5l2 2"/>',
  barras:'<path d="M4 5.5v13M7.5 5.5v13M10 5.5v13M13.5 5.5v13M17 5.5v13M20 5.5v13"/>',
  camera:'<path d="M4 7.5h3l1.5-2.5h7L17 7.5h3a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13.5" r="3.5"/>',
  medal:'<circle cx="12" cy="15" r="5.5"/><path d="M8.5 10.5 6 3h4l2 5M15.5 10.5 18 3h-4l-2 5"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  bell:'<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  cloud:'<path d="M7 18.5a4.5 4.5 0 0 1-.5-9 6 6 0 0 1 11.5 1.5 3.75 3.75 0 0 1-.5 7.5z"/>',
  swap:'<path d="M7 7h11l-3-3M17 17H6l3 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  cls:'<path d="M2.5 5.5h6.5a3 3 0 0 1 3 3v11a2 2 0 0 0-2-2H2.5zM21.5 5.5H15a3 3 0 0 0-3 3v11a2 2 0 0 1 2-2h7.5z"/>',
  meal:'<path d="M3 11h18a9 9 0 0 1-18 0Z"/><path d="M8.5 7.5c0-1.5 1-2 1-3.5M12.5 7.5c0-1.5 1-2 1-3.5M16.5 7.5c0-1.5 1-2 1-3.5"/>',
  gym:'<path d="M6.5 6.5v11M3.5 9v6M17.5 6.5v11M20.5 9v6M6.5 12h11"/>',
  prep:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5l3 2"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>',
  moon:'<path d="M20.5 13.2A8.5 8.5 0 1 1 10.8 3.5a6.6 6.6 0 0 0 9.7 9.7Z"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  lock:'<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/>',
  scale:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 10a5 5 0 0 1 7 0M12 10l1.5-2"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  pausa:'<path d="M8 5.5v13M16 5.5v13"/>',
  play:'<path d="M8 5.5l11 6.5-11 6.5z"/>',
  chart:'<path d="M3.5 3.5v17h17"/><path d="M7.5 15l4-4.5 3 3 5.5-6.5"/>'
};
/* plegables (13 dic 2026, "simplifica la app"): lo secundario va detrás de un toque; MORE recuerda cuáles abriste mientras la app sigue abierta, para que repintar no los cierre */
var MORE={};
function more(k,sum,body,cls){return '<details class="fold'+(cls?' '+cls:'')+'" data-mk="'+esc(k)+'"'+(MORE[k]?' open':'')+'><summary>'+sum+'</summary><div class="mbd">'+body+'</div></details>';}
/* sección con <h2> (textos de data.json): el título queda visible y lo demás se pliega */
function foldH(k,html){var m=/<h2[^>]*>([\s\S]*?)<\/h2>/.exec(html);return m?more(k,m[1],html.replace(m[0],""),"sect"):html;}
document.addEventListener("toggle",function(e){var t=e.target;if(t&&t.dataset&&t.dataset.mk)MORE[t.dataset.mk]=t.open;},true);
function ic(n){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+ICON[n]+'</svg>';}
ICON.batch=ICON.meal;
ICON.info='<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>';
ICON.cre='<rect x="2.6" y="8.6" width="18.8" height="6.8" rx="3.4" transform="rotate(-40 12 12)"/><path d="M9.6 9.1l4.8 5.8"/>';
var toastT=0;
function toast(msg){var t=$("toast");t.textContent=msg;t.classList.add("on");clearTimeout(toastT);toastT=setTimeout(function(){t.classList.remove("on");},Math.min(7000,Math.max(2600,String(msg).length*45)));}

/* ================= guardado: cuenta (db privada) con respaldo en el equipo ================= */
/* PWA: versión instalable (GitHub Pages). Guarda todo en el equipo y tiene respaldo; la build de GitHub cambia esto a true */
var PWA=false;
/* si alguien intenta meter la app instalable dentro de otra página (para engañarte con clics), se sale */
if(PWA){try{if(window.top!==window.self){window.top.location=window.self.location.href;}}catch(e){document.documentElement.style.display="none";}}
/* documentos que se guardan, respaldan y sincronizan */
var DOCRE=/^(d-\d{4}-\d\d-\d\d|weights|best|last|shop|cfg|tanita|medidas|perfil|tomas|entrenador|prod)$/;
var S={col:null,cache:{},timer:{},busy:{},again:{},dirty:{},mode:"local"};
/* ===== seguridad: todo lo que se lee del equipo, de un respaldo o de GitHub pasa por aquí antes de usarse.
   Quita caracteres con los que se podría meter código (< > " ' ` \), llaves peligrosas (__proto__), tamaños absurdos y tipos raros. ===== */
var BADK={"__proto__":1,"constructor":1,"prototype":1};
var BADC=/[<>"'`\\\u0000-\u001f\u007f\u2028\u2029]/g;
function sanV(v,dep){
  if(v===null||typeof v==="boolean")return v;
  if(typeof v==="number")return isFinite(v)?v:null;
  if(typeof v==="string")return v.slice(0,300).replace(BADC,"");
  if(dep>6||typeof v!=="object")return undefined;
  if(Array.isArray(v)){var a=[];for(var i=0;i<v.length&&i<500;i++){var x=sanV(v[i],dep+1);a.push(x===undefined?null:x);}return a;}
  var o={},ks=Object.keys(v),n=0;
  for(var j=0;j<ks.length&&n<600;j++){var k=ks[j];BADC.lastIndex=0;if(BADK[k]||k.length>80||/[<>"'`\\\u0000-\u001f\u007f\u2028\u2029]/.test(k))continue;var y=sanV(v[k],dep+1);if(y!==undefined){o[k]=y;n++;}}
  return o;
}
function sanDoc(k,v){
  if(v==null||typeof v!=="object"||Array.isArray(v))return null;
  /* el perfil tiene su propia limpieza (permite HTML seguro en los textos de la Guía): ver perfil.js */
  if(k==="perfil")return pfSan(v);
  if(k==="tomas"){var tmo={e:tmSan(v.e)};if(typeof v._t==="number")tmo._t=v._t;return tmo;}
  if(k==="entrenador"){var cco={e:cchSan(v.e)};if(typeof v._t==="number")cco._t=v._t;return cco;}   /* entrenador semanal (entrenador.js) */
  if(k==="prod"){var pro={e:prSan(v.e)};if(typeof v._t==="number")pro._t=v._t;return pro;}   /* productos escaneados (escaner.js) */
  var o=sanV(v,0),obj=function(x){return x!=null&&typeof x==="object"&&!Array.isArray(x);};
  if(String(k).indexOf("d-")===0){
    /* menú elegido: aquí solo se revisa que sea un número; dayMenu() ignora el que no exista en el plan de ese día
       (antes el límite era 4 y al recargar se perdía el que elegías de "Fuera de la rotación") */
    if(o.mn!=null&&!(typeof o.mn==="number"&&o.mn===Math.floor(o.mn)&&o.mn>=0&&o.mn<100))delete o.mn;
    if(o.rk!=null&&!(typeof o.rk==="string"&&(o.rk==="sup"||/^cp[1-9]$/.test(o.rk)||(GD&&Object.prototype.hasOwnProperty.call(GD,o.rk)))))delete o.rk;
    ["m","s","sw"].forEach(function(f){if(o[f]!=null&&!obj(o[f]))delete o[f];});
    /* cada serie solo lleva números (peso, reps, hecha) o vacío: un texto raro en un respaldo no llega a la pantalla */
    if(o.s)Object.keys(o.s).forEach(function(id){if(!Array.isArray(o.s[id])){delete o.s[id];return;}
      o.s[id]=o.s[id].map(function(r){return Array.isArray(r)?r.slice(0,6).map(function(c){return typeof c==="number"||typeof c==="boolean"||c===""||c===null?c:"";}):["","",0];});});
    ["w","ml","ss","se","lt","med","gc"].forEach(function(f){if(o[f]!=null&&typeof o[f]!=="number"&&typeof o[f]!=="boolean")delete o[f];});
    if(o.rod!=null&&!(typeof o.rod==="number"&&o.rod===Math.floor(o.rod)&&o.rod>=0&&o.rod<=10))delete o.rod;
    if(o.fin!=null&&o.fin!==0&&o.fin!==1)delete o.fin;
    /* molestia 0–10 por zona (fase 2, paso 7): solo zonas de la biblioteca */
    if(o.zd!=null){if(!obj(o.zd))delete o.zd;else{Object.keys(o.zd).forEach(function(q){var v=o.zd[q];if(!/^(rod|hom|lum|cod|mun)$/.test(q)||!(typeof v==="number"&&v===Math.floor(v)&&v>=0&&v<=10))delete o.zd[q];});if(!Object.keys(o.zd).length)delete o.zd;}}
    if(o.og!=null&&o.og!==0&&o.og!==1)delete o.og;
    /* barra (17 dic 2026): sb[ejercicio] = lb de la barra si ese día se anotó sin barra, 0 si con barra */
    /* cambiar ejercicio solo hoy (22 dic 2026): sw[ejercicio de la rutina] = id de la biblioteca; {} = volví al de siempre */
    if(o.sw!=null){var swd=swSanDia(o.sw);if(swd)o.sw=swd;else delete o.sw;}
    if(o.sb!=null){if(!obj(o.sb))delete o.sb;else{Object.keys(o.sb).forEach(function(q){var v=o.sb[q];if(!/^[a-z0-9-]{1,80}$/.test(q)||!(typeof v==="number"&&v>=0&&v<=100))delete o.sb[q];});if(!Object.keys(o.sb).length)delete o.sb;}}
    if(o.cf!=null&&!(typeof o.cf==="number"&&o.cf===Math.floor(o.cf)&&o.cf>=0&&o.cf<=20))delete o.cf;
    /* comí otra cosa (13 dic 2026): oc[comida] = 0 nada, 1 chica, 2 normal, 3 grande */
    /* deportes (deportes.js, 18 dic 2026): dp[deporte] = minutos, 0 = quitado */
    if(o.dp!=null){var dpx=depSanDia(o.dp);if(dpx)o.dp=dpx;else delete o.dp;}
    /* mis tomas (tomas.js): tm[toma] = hora en que se marcó */
    if(o.tm!=null){var tmx=tmSanDia(o.tm);if(tmx)o.tm=tmx;else delete o.tm;}
    /* productos (escaner.js): pr[id] = lo que se comió, 0 = quitado */
    if(o.pr!=null){var prx=prSanDia(o.pr);if(prx)o.pr=prx;else delete o.pr;}
    /* modo viaje (viaje.js): vj = series de la rutina de viaje, [[0|1,…],…] */
    if(o.vj!=null){var vjx=vjSanDia(o.vj);if(vjx)o.vj=vjx;else delete o.vj;}
    if(o.oc!=null){if(!obj(o.oc))delete o.oc;else Object.keys(o.oc).forEach(function(m){var v=o.oc[m];if(!/^[a-z]{2,4}$/.test(m)||!(v===0||v===1||v===2||v===3))delete o.oc[m];});}
  }
  if(k==="weights")o.e=Array.isArray(o.e)?o.e.filter(function(r){return Array.isArray(r)&&typeof r[0]==="string"&&/^\d{4}-\d\d-\d\d$/.test(r[0])&&typeof r[1]==="number"&&r[1]>20&&r[1]<400;}):[];
  /* pesadas borradas: dl[fecha] = cuándo la borraste (negativo = la volviste a anotar después); sin esto regresaban al sincronizar */
  if(k==="weights"&&o.dl!=null){if(!obj(o.dl))delete o.dl;else Object.keys(o.dl).forEach(function(d){if(!/^\d{4}-\d\d-\d\d$/.test(d)||typeof o.dl[d]!=="number"||!o.dl[d])delete o.dl[d];});}
  if(k==="cfg"&&o.bw!=null&&o.bw!=="kg"&&o.bw!=="lb")delete o.bw;
  /* meta de agua (22 dic 2026): ml al día, 0 = sin meta */
  if(k==="cfg"&&o.ag!=null&&!(typeof o.ag==="number"&&o.ag===Math.floor(o.ag)&&(o.ag===0||(o.ag>=500&&o.ag<=6000))))delete o.ag;
  if(k==="cfg"&&o.bar!=null){if(!obj(o.bar))delete o.bar;else Object.keys(o.bar).forEach(function(q){var v=o.bar[q];if(!/^[a-z0-9-]{1,80}$/.test(q)||!(typeof v==="number"&&v>=0&&v<=100))delete o.bar[q];});}
  if(k==="cfg"&&o.sw!=null){var swf=swSanFijo(o.sw);if(swf)o.sw=swf;else delete o.sw;}
  if(k==="cfg"&&o.coc!=null){var ccr=cocSan(o.coc);if(ccr)o.coc=ccr;else delete o.coc;}   /* día y hora de cocinar (cocina.js) */
  if(k==="cfg"&&o.mt!=null){var mtr=mtSan(o.mt);if(mtr)o.mt=mtr;else delete o.mt;}   /* metas de músculo y grasa (metas.js) */
  if(k==="cfg"&&o.pz!=null){var pzr=pzSan(o.pz);if(pzr)o.pz=pzr;else delete o.pz;}   /* pausas propias (pausa.js) */
  if(k==="cfg"&&o.vj!=null){var vjr=vjSanR(o.vj);if(vjr)o.vj=vjr;else delete o.vj;}
  /* del original (v): las sesiones de correr llevan repeticiones y pasan el límite de niveles de sanV; depSanPlan solo deja pasar lo que conoce */
  if(k==="cfg"&&(o.dep!=null||v.dep!=null)){var dpp=depSanPlan(v.dep);if(dpp&&Object.keys(dpp).length)o.dep=dpp;else delete o.dep;}
  if(k==="cfg"&&o.exn!=null){var exn=hvSanExn(o.exn);if(exn)o.exn=exn;else delete o.exn;}   /* nota fija por ejercicio (hevy.js) */
  if(k==="cfg"&&o.og!=null&&!(typeof o.og==="string"&&/^\d{4}-\d\d-\d\d$/.test(o.og)))delete o.og;
  if(k==="cfg"&&o.vac!=null){var vv=o.vac,okd=function(x){return typeof x==="string"&&/^\d{4}-\d\d-\d\d$/.test(x);};
    if(!obj(vv)||!okd(vv.i)||!okd(vv.f)||vv.f<vv.i)delete o.vac;else o.vac={i:vv.i,f:vv.f};}
  /* si-entonces (cfg.ie): por semana (lunes) hasta 3 pares [si, entonces] de texto corto */
  if(k==="cfg"&&o.ie!=null){if(!obj(o.ie))delete o.ie;else Object.keys(o.ie).forEach(function(w){var L=o.ie[w];
    if(!/^\d{4}-\d\d-\d\d$/.test(w)||!Array.isArray(L)){delete o.ie[w];return;}
    o.ie[w]=L.filter(function(r){return Array.isArray(r)&&typeof r[0]==="string"&&typeof r[1]==="string";}).slice(0,3).map(function(r){return [r[0].slice(0,120),r[1].slice(0,120)];});});}
  /* medidas (cintura y brazo en cm), una entrada por fecha; del:1 = borrada */
  if(k==="medidas"){if(!obj(o.e))o.e={};Object.keys(o.e).forEach(function(d){var x=o.e[d];
    if(!/^\d{4}-\d\d-\d\d$/.test(d)||!obj(x)){delete o.e[d];return;}
    var y={};if(typeof x._t==="number")y._t=x._t;if(x.del===1)y.del=1;
    if(typeof x.ci==="number"&&x.ci>=40&&x.ci<=200)y.ci=Math.round(x.ci*10)/10;
    if(typeof x.br==="number"&&x.br>=15&&x.br<=70)y.br=Math.round(x.br*10)/10;
    if(y.ci==null&&y.br==null&&!y.del){delete o.e[d];return;}o.e[d]=y;});}
  if(k==="tanita"&&o.e!=null&&!obj(o.e))delete o.e;
  if(k==="tanita"&&o.e)Object.keys(o.e).forEach(function(d){var x=o.e[d];if(!obj(x))return;
    if(x.h!=null&&!(typeof x.h==="string"&&/^([01]\d|2[0-3]):[0-5]\d$/.test(x.h)))delete x.h;
    if(x.cond!=null){x.cond=Array.isArray(x.cond)?x.cond.filter(function(c){return typeof c==="string"&&Object.prototype.hasOwnProperty.call(TCOND,c);}):[];if(!x.cond.length)delete x.cond;}
    if(x.nota!=null){if(typeof x.nota!=="string")delete x.nota;else x.nota=x.nota.slice(0,300);}});
  return o;
}
function lsGet(k){try{var v=localStorage.getItem("pvm:"+k);return v?sanDoc(k,JSON.parse(v)):null;}catch(e){return null;}}
function lsSet(k,v){try{localStorage.setItem("pvm:"+k,JSON.stringify(v));}catch(e){}}
function sget(k){if(!(k in S.cache))S.cache[k]=lsGet(k);return S.cache[k];}
function sput(k,v){if(/^(d-|weights$|tanita$)/.test(k)&&typeof mdSoon==="function")mdSoon();v._t=Date.now();S.cache[k]=v;lsSet(k,v);S.dirty[k]=1;if(PWA){ghSoon();if(typeof ctSoon==="function")ctSoon();if(typeof avnSoon==="function")avnSoon();}if(S.col){clearTimeout(S.timer[k]);S.timer[k]=setTimeout(function(){flush(k);},700);}}
function flush(k){
  if(!S.col)return;
  if(S.busy[k]){S.again[k]=1;return;}
  S.busy[k]=1;S.dirty[k]=0;setSync("busy");
  var body=JSON.parse(JSON.stringify(S.cache[k]));
  var tries=0;
  (function go(){
    S.col.doc(k).set(body).then(function(){S.busy[k]=0;setSync("on");if(S.again[k]){S.again[k]=0;flush(k);}},
    function(e){
      var c=e&&e.code;
      if(c==="unavailable"&&tries<1){tries++;setTimeout(go,800+Math.random()*900);return;}
      S.busy[k]=0;
      if(c==="quota_exceeded"){toast("Tu espacio de registros está lleno: esto quedó guardado nada más en este equipo.");}
      setSync("local");S.col=null;acctSet("off");
    });
  })();
}
/* el botón verde de arriba solo sale si este equipo tiene la sincronización con GitHub conectada (19 dic 2026, Marcos:
   "si les aparece, quitáselos para que no sea molesto"). A quien no la tiene no le sirve de nada. */
function syncVis(){var p=$("syncpill");if(p)p.hidden=!(PWA&&typeof ghOn==="function"&&ghOn());}
function setSync(m){
  S.mode=m;var d=$("syncdot"),t=$("synctxt");
  d.classList.toggle("on",m==="on"||m==="busy");
  t.textContent=m==="on"?(PWA?"Sincronizado":"Guardado"):m==="busy"?"Guardando…":PWA?(typeof ghOn==="function"&&ghOn()?"Sin sincronizar":"En tu equipo"):"Este equipo";
  var gh=PWA&&typeof ghOn==="function"&&ghOn();
  $("syncpill").title=m==="busy"?"Guardando tus registros…":m==="local"?(PWA?(gh?"No se pudo sincronizar con GitHub; lo que anotas sigue guardado en este equipo. Revisa Ajustes › Tus datos y respaldo › Historial de sincronización.":"Tus registros se guardan solo en este equipo. Para verlos en tu otro equipo conecta GitHub en Ajustes › Tus datos y respaldo. Ahí mismo guarda un respaldo cada semana."):"Tus registros se guardan solo en este navegador"):(PWA?"Sincronizado: lo que anotas aparece también en tu otro equipo.":"Tus registros se guardan en tu cuenta y te siguen a cualquier dispositivo");
  syncVis();
}
function dk(d){return "d-"+iso(d);}
function dayDoc(d){var k=dk(d),v=sget(k);if(!v){v={day:iso(d),m:{},s:{},w:0};S.cache[k]=v;}if(!v.m)v.m={};if(!v.s)v.s={};return v;}
function saveDay(d){var v=dayDoc(d);v.day=iso(d);sput(dk(d),v);}
function getDoc(k,def){var v=sget(k);if(!v){v=def;S.cache[k]=v;}return v;}

/* juntar sin borrar: si el mismo registro existe en este equipo y en la cuenta, se combinan.
   Base = la copia más reciente; de la otra se agrega lo que falte (series hechas, comidas marcadas, ejercicios, pesos). */
function cp(o){return JSON.parse(JSON.stringify(o));}
function rowDone(r){return !!(r&&r[2]);}
function newerOf(a,b){return (a._t||0)>=(b._t||0)?[a,b]:[b,a];}
function mergeDay(a,b){
  var nb=newerOf(a,b),nw=nb[0],ol=nb[1],out=cp(nw);
  /* un cambio a propósito (borrar, reiniciar, corregir) gana completo sobre copias viejas */
  if((nw._auth||0)>(ol._auth||0)){out._t=Math.max(a._t||0,b._t||0);return out;}
  out.m=out.m||{};out.s=out.s||{};
  var om=ol.m||{};Object.keys(om).forEach(function(k){if(om[k]&&out.m[k]===undefined)out.m[k]=om[k];});
  var oo=ol.oc||{};Object.keys(oo).forEach(function(k){if(!out.oc)out.oc={};if(out.oc[k]===undefined)out.oc[k]=oo[k];});
  var os=ol.s||{};Object.keys(os).forEach(function(id){
    var o=os[id]||[];if(!out.s[id]){out.s[id]=cp(o);return;}
    var n=out.s[id];for(var j=0;j<o.length;j++){if(!rowDone(n[j])&&rowDone(o[j]))n[j]=cp(o[j]);}
  });
  out.w=Math.max(a.w||0,b.w||0);if(a.ml!=null||b.ml!=null){out.ml=(nw.ml!=null?nw.ml:ol.ml);}
  if(a.cf!=null||b.cf!=null){out.cf=(nw.cf!=null?nw.cf:ol.cf);}
  if(!out.ss&&ol.ss){out.ss=ol.ss;if(ol.se)out.se=ol.se;}
  else if(out.ss&&ol.ss&&ol.ss<out.ss)out.ss=ol.ss;
  if(ol.lt&&(!out.lt||ol.lt>out.lt))out.lt=ol.lt;
  if(!out.med&&ol.med)out.med=ol.med;if(!out.gc&&ol.gc)out.gc=ol.gc;if(out.rod==null&&ol.rod!=null)out.rod=ol.rod;if(out.zd==null&&ol.zd!=null)out.zd=ol.zd;if(out.fin==null&&ol.fin!=null)out.fin=ol.fin;if(out.og==null&&ol.og!=null)out.og=ol.og;
  if(ol.tm){if(!out.tm)out.tm={};Object.keys(ol.tm).forEach(function(q){if(out.tm[q]===undefined)out.tm[q]=ol.tm[q];});}   /* mis tomas (tomas.js) */
  if(a.pr||b.pr)out.pr=prJuntaDia(nw.pr,ol.pr);   /* productos: se juntan; lo quitado no regresa */
  if(a.dp||b.dp)out.dp=depJunta(nw.dp,ol.dp);
  if(out.vj==null&&ol.vj!=null)out.vj=cp(ol.vj);   /* modo viaje: gana la copia nueva; si no trae, la otra */   /* deportes: se juntan por deporte, gana la copia más nueva */
  if(out.sw==null&&ol.sw!=null)out.sw=cp(ol.sw);   /* cambiar ejercicio solo hoy: gana la copia nueva ({} incluido) */
  if(ol.sb){if(!out.sb)out.sb={};Object.keys(ol.sb).forEach(function(q){if(out.sb[q]===undefined)out.sb[q]=ol.sb[q];});}
  out._t=Math.max(a._t||0,b._t||0);
  return out;
}
function mergeMap(a,b,pick){
  var nb=newerOf(a,b),nw=nb[0],ol=nb[1],out={};
  Object.keys(nw).concat(Object.keys(ol)).forEach(function(id){if(id==="_t"||out.hasOwnProperty(id))return;var v=pick(nw[id],ol[id]);if(v!=null)out[id]=cp(v);});
  out._t=Math.max(a._t||0,b._t||0);return out;
}
function mergeDocs(k,a,b){
  a=a?sanDoc(k,a):null;b=b?sanDoc(k,b):null;
  if(!a)return b?cp(b):null;if(!b)return cp(a);
  if(k.indexOf("d-")===0)return mergeDay(a,b);
  if(k==="last")return mergeMap(a,b,function(n,o){if(!n)return o;if(!o)return n;return (o.d||"")>(n.d||"")?o:n;});
  if(k==="tanita"){var o=cp(newerOf(a,b)[0]);o.e={};[a,b].forEach(function(x){Object.keys(x.e||{}).forEach(function(d){var v=x.e[d];if(!o.e[d]||(v&&(v._t||0)>(o.e[d]._t||0)))o.e[d]=cp(v);});});o._t=Math.max(a._t||0,b._t||0);return o;}
  if(k==="medidas"){var mo=cp(newerOf(a,b)[0]);mo.e={};[a,b].forEach(function(x){Object.keys(x.e||{}).forEach(function(d){var v=x.e[d];if(!mo.e[d]||(v&&(v._t||0)>(mo.e[d]._t||0)))mo.e[d]=cp(v);});});mo._t=Math.max(a._t||0,b._t||0);return mo;}
  if(k==="tomas")return {e:cp(tmJunta(a.e,b.e)),_t:Math.max(a._t||0,b._t||0)};
  if(k==="prod")return {e:cp(prJunta(a.e,b.e)),_t:Math.max(a._t||0,b._t||0)};
  if(k==="entrenador")return {e:cp(cchJunta(a.e,b.e)),_t:Math.max(a._t||0,b._t||0)};
  if(k==="best")return mergeMap(a,b,function(n,o){if(!n)return o;if(!o)return n;
    if(!n.as!==!o.as)return n.as?n:o;   /* asistidas: gana el que ya se calculó con la ayuda en negativo */
    /* un récord corregido (x = [fecha, valor] del que estaba mal) le gana a la copia vieja con el error */
    var malo=function(q,z){return Array.isArray(z.x)&&z.x[0]===q.d&&z.x[1]===q.e;};if(malo(o,n))return n;if(malo(n,o))return o;
    var g=(o.e||0)>(n.e||0)?o:n,x=n.x||o.x;if(x&&!g.x){g=cp(g);g.x=x;}return g;});
  var nb=newerOf(a,b),nw=nb[0],ol=nb[1],out=cp(nw);
  if(k==="weights"){var m={};(ol.e||[]).forEach(function(x){m[x[0]]=x;});(nw.e||[]).forEach(function(x){m[x[0]]=x;});
    var dl={};[ol.dl||{},nw.dl||{}].forEach(function(x){Object.keys(x).forEach(function(d){if(!dl[d]||Math.abs(x[d])>Math.abs(dl[d]))dl[d]=x[d];});});if(Object.keys(dl).length)out.dl=dl;
    out.e=Object.keys(m).sort().filter(function(d){return !(dl[d]>0);}).map(function(d){return cp(m[d]);});}
  /* planes si-entonces: se juntan por semana para no perder lo escrito en otro equipo (gana la copia más reciente en la misma semana) */
  else if(k==="cfg"&&(ol.ie||nw.ie)){var ie={};[ol.ie||{},nw.ie||{}].forEach(function(x){Object.keys(x).forEach(function(w){ie[w]=cp(x[w]);});});out.ie=ie;}
  else if(k==="shop"){Object.keys(ol).forEach(function(mi){if(mi!=="_t"&&!out[mi])out[mi]=cp(ol[mi]);});}
  out._t=Math.max(a._t||0,b._t||0);
  return out;
}
/* cuenta: "wait" mientras conecta, "on" conectada, "off" sin cuenta en esta ventana */
S.acct="wait";var connecting=false;
function acctSet(st){S.acct=st;acctUI();}
function acctUI(){
  var b=$("acct");if(!b)return;
  if(PWA||S.acct!=="off"){b.hidden=true;b.innerHTML="";return;}
  var paint=function(why,btn){
    b.innerHTML='<div class="ac-t"><b>Esta ventana no tiene tu cuenta</b><span>'+why+'</span></div><div class="ac-b">'+(btn||'')+'<button class="btn ghost sm" type="button" data-acct="retry">Reintentar</button></div>';
    b.hidden=false;
  };
  paint('Aquí no aparece tu historial y lo que anotes se queda solo en este celular. Ábrelo desde la app de Claude, o inicia sesión en claude.ai en esta misma ventana y toca Reintentar.');
  if(!(window.claude&&typeof window.claude.use==="function"))return;
  window.claude.use("permissions").then(function(pm){
    if(!pm||S.acct!=="off")return;
    return pm.state("db").then(function(st){
      if(S.acct!=="off")return;
      if(st==="denied")paint('Falta el permiso de guardar en tu cuenta. Mientras, lo que anotes se queda solo en este celular y no ves tu historial.','<button class="btn pri sm" type="button" data-acct="manage">Abrir permisos</button>');
      else if(st==="prompt")paint('Falta que le des permiso de guardar en tu cuenta. Mientras, lo que anotes se queda solo en este celular y no ves tu historial.','<button class="btn pri sm" type="button" data-acct="perm">Dar permiso</button>');
    });
  }).catch(function(){});
}
function connect(){
  if(S.col||connecting)return;
  if(PWA){setSync("local");return;}
  if(!window.claude||typeof window.claude.use!=="function"){acctSet("off");return;}
  connecting=true;
  var tm=setTimeout(function(){if(!S.col)acctSet("off");},10000);
  function fail(){clearTimeout(tm);connecting=false;if(!S.col){setSync("local");acctSet("off");}}
  Promise.all([window.claude.use("db"),window.claude.use("user")]).then(function(r){
    var db=r[0],user=r[1];
    if(!db||!user){fail();return;}
    return user.id().then(function(id){
      if(!id){fail();return;}
      var col=db.collection("data/users/"+id);
      var from=iso(addD(mondayOf(TODAY),-21));
      return Promise.all([col.doc("weights").get(),col.doc("best").get(),col.doc("last").get(),col.doc("shop").get(),col.doc("cfg").get(),col.doc("tanita").get(),col.doc("medidas").get(),col.where("day",">=",from).get()]).then(function(res){
        clearTimeout(tm);connecting=false;
        var push=[];
        function merge(k,snap){
          var rem=snap&&snap.exists?snap.data():null,loc=lsGet(k),out=mergeDocs(k,loc,rem);
          if(!out)return;
          S.cache[k]=out;lsSet(k,out);
          if(!rem||JSON.stringify(out)!==JSON.stringify(rem))push.push(k);
        }
        ["weights","best","last","shop","cfg","tanita","medidas"].forEach(function(k,i){merge(k,res[i]);});
        var seen={};
        res[7].docs.forEach(function(sn){seen[sn.id]=1;merge(sn.id,sn);});
        for(var i=-21;i<=7;i++){var k=dk(addD(TODAY,i));if(!seen[k]&&lsGet(k))merge(k,null);}
        var L=S.cache.last,lchg=false;
        if(L)push.forEach(function(k){
          if(k.indexOf("d-")!==0)return;var dd=S.cache[k],day=k.slice(2);if(!dd||!dd.s)return;
          Object.keys(dd.s).forEach(function(id){
            var e=L[id];if(!e||e.d!==day)return;
            var sets=(dd.s[id]||[]).filter(rowDone).map(function(r){return [+r[0]||0,+r[1]||0];}).filter(function(x){return x[1]>0;});
            if(sets.length&&JSON.stringify(sets)!==JSON.stringify(e.s)){e.s=sets;lchg=true;}
          });
        });
        if(lchg){L._t=Date.now();lsSet("last",L);if(push.indexOf("last")<0)push.push("last");}
        S.col=col;setSync("on");acctSet("on");
        if(wsel===wsel0&&!wfor&&!wtoday){wsel=defWsel(TODAY);wsel0=wsel;}
        /* en vivo: si otro equipo (o una corrección) guarda un día más nuevo, esta ventana lo toma completo */
        try{col.where("day",">=",from).onSnapshot(function(q){
          var chg=false;
          q.docs.forEach(function(sn){var k=sn.id,rem=sn.data();if(!rem||S.busy[k]||S.dirty[k])return;var loc=S.cache[k];
            if(!loc||(rem._t||0)>(loc._t||0)){S.cache[k]=JSON.parse(JSON.stringify(rem));lsSet(k,S.cache[k]);chg=true;}});
          if(chg){var ae=document.activeElement;if(!(ae&&ae.tagName==="INPUT"))renderAll();}
        },function(){});}catch(e){}
        push.forEach(function(k){flush(k);});
        if(push.length)toast("Se juntaron tus registros de este celular con los de tu cuenta");
        var ae=document.activeElement;if(!(ae&&ae.tagName==="INPUT"&&view==="entreno"))renderAll();
      });
    });
  }).catch(fail);
}

/* ================= estado de la vista ================= */
var TODAY=day0(new Date()), selDay=TODAY, view="hoy", wsel=null, cmSeg="semana", cmWk=0, cmWkOpen=false, openMeal={};
var TKEY=KEYS[TODAY.getDay()];
wsel=GD[TKEY]?TKEY:"lun";

function exList(k,d){var G=d?GDat(d):GD;return G[k]?G[k].ex:[];}
function exId(e){return e.id||slug(e.n);}
function routineTotal(k){var t=0;exList(k).forEach(function(e){t+=nsets(e.sr);});return t;}
/* ===== modos de semana (plan anti-abandono): completa, ocupada (4 días, 2 series), supervivencia (2–3 sesiones de cuerpo completo) ===== */
(function(){
  function pick(k,n){var e=(GD[k]?GD[k].ex:[]).filter(function(x){return x.n.indexOf(n)===0;})[0];return e?JSON.parse(JSON.stringify(e)):null;}
  var L=[pick("lun","Press inclinado con mancuernas"),pick("mar","Jalón al pecho"),pick("sab","Peso muerto rumano"),pick("jue","Press militar con mancuernas"),pick("jue","Curl con barra EZ"),pick("jue","Jalón de tríceps con cuerda")].filter(Boolean);
  L.forEach(function(e){e.sr="2 × "+(e.sr.split("×")[1]||"8–12").trim();e.ss="";});
  if(L.length>5){L[4].ss="Superserie";L[5].ss="Superserie";}
  GD.sup={id:"sup",eyebrow:"Supervivencia",t:"Cuerpo completo",tm:"30–40 min · "+L.length*2+" series",notes:["Semana de supervivencia: haz esta sesión 2 o 3 veces, cuando puedas. Con 2 ya ganas la semana."],ex:L};
  GYMT.sup="cuando puedas";GMIN.sup=40;SHORT.sup="Cuerpo completo";WSHORT.sup="Completo";
})();
var MODES={full:{n:"Completa",d:"Los 6 días de la rutina."},ocu:{n:"Ocupada",d:"4 días (lun, mar, mié y vie) con 2 series por ejercicio. Jueves y sábado son descanso."},sup:{n:"Supervivencia",d:"2 o 3 sesiones cortas de cuerpo completo, cuando puedas. Los demás días no cuentan en contra."}};
var OCU=["lun","mar","mie","vie"];
/* ===== rutina con fecha: desde el lunes 9 nov 2026 entra la versión ajustada (revisión del 7 nov).
   Los días anteriores se siguen viendo y contando con la rutina de antes, así no cambia nada de lo ya hecho. ===== */
var CHG=new Date(2026,10,9),REV=new Date(2026,10,22);
function routine9(G){
  /* brazos del viernes al final del sábado: ~48 h de descanso después del jueves */
  var mv=G.vie.ex.filter(function(e){return /^Curl en polea baja|^Extensión de tríceps en polea con barra recta/.test(e.n);});
  G.vie.ex=G.vie.ex.filter(function(e){return mv.indexOf(e)<0;});G.sab.ex=G.sab.ex.concat(mv);
  /* cuádriceps de 5 a 7 series por semana */
  G.mie.ex.forEach(function(e){if(/^Extensión de cuádriceps/.test(e.n)){e.sr="4 × 10–15";e.note=(e.note?e.note+" ":"")+PD.nov9.cuad;}});
  G.sab.ex.forEach(function(e){if(/^Extensión de cuádriceps/.test(e.n))e.sr="3 × 10–15";});
  /* viernes: dominadas asistidas (o jalón supino); lunes: press francés con mancuernas (no hay barra EZ) */
  G.vie.ex=G.vie.ex.map(function(e){return /^Dominadas/.test(e.n)?JSON.parse(JSON.stringify(PD.nov9.dom)):e;});
  G.lun.ex=G.lun.ex.map(function(e){return /^Press francés/.test(e.n)?JSON.parse(JSON.stringify(PD.nov9.pf)):e;});
  /* lunes: aperturas en máquina (pec deck) en vez de polea, pedido el 9 nov; la polea queda como opción si la máquina está ocupada */
  G.lun.ex=G.lun.ex.map(function(e){return /^Aperturas en polea/.test(e.n)?JSON.parse(JSON.stringify(PD.nov9.ap)):e;});
  /* lunes: elevaciones laterales con mancuernas en vez de polea (no le gustó la polea, 9 nov); mismo ejercicio que jueves, comparte historial */
  G.lun.ex=G.lun.ex.map(function(e){return /^Elevaciones laterales en polea/.test(e.n)?JSON.parse(JSON.stringify(G.jue.ex.filter(function(x){return /^Elevaciones laterales con mancuernas/.test(x.n);})[0]||e)):e;});
  G.mie.tm="≈80 min · 20 series";G.vie.tm="≈70 min · 16 series";G.sab.tm="≈95 min · 24 series";
  return G;
}
/* desde el bloque 2 (lun 14 dic 2026, aprobado por Marcos el 12 dic): fondos y face pull del viernes de 2 a 3 series */
var CHG14=new Date(2026,11,14);
function routine14(G){
  G.vie.ex.forEach(function(e){if(/^Fondos en paralelas|^Face pull/.test(e.n))e.sr=e.sr.replace(/^2 ×/,"3 ×");});
  G.vie.tm="≈75 min · 18 series";
  return G;
}
var GD0=GD,GD9=routine9(JSON.parse(JSON.stringify(GD))),GD14=routine14(JSON.parse(JSON.stringify(GD9))),GMIN0=GMIN,GMIN9={},GMIN14={};
Object.keys(GMIN0).forEach(function(k){GMIN9[k]=GMIN0[k];});GMIN9.mie=80;GMIN9.vie=70;GMIN9.sab=95;
Object.keys(GMIN9).forEach(function(k){GMIN14[k]=GMIN9[k];});GMIN14.vie=75;
/* ===== rutina del perfil (fase 2 de la app pública, paso 3, 15 dic 2026). Quien tenga una rutina generada la trae en PF.RUT:
   {desde:"AAAA-MM-DD", dias:{lun:{t,min,ex:[{id,n,sr,rest,note,img}]},…}, ocu:[claves], sup:[ejercicios]}. Desde esa fecha se usa GDR.
   Sin PF.RUT (el perfil de Marcos) GDR es null y todo sigue igual que antes: GD0/GD9/GD14 por fecha. ===== */
var GDR=null,GMINR=null,CHGR=null,NDR=6;
function rutEx(e,n){if(!e||typeof e!=="object"||typeof e.n!=="string"||!e.n||!/^\d{1,2} × \d/.test(e.sr||""))return null;
  var o={n:e.n.slice(0,90),note:typeof e.note==="string"&&GR_NOTAS.indexOf(e.note)<0?e.note.slice(0,400):"",sr:String(e.sr).slice(0,20),rest:typeof e.rest==="string"?e.rest.slice(0,20):"90 s",arm:0,ss:"",img:[]};
  if(typeof e.id==="string"&&/^[a-z0-9-]{3,48}$/.test(e.id))o.id=e.id;
  if(typeof e.fx==="string"&&/^[A-Za-z0-9_-]{1,80}$/.test(e.fx))o.fx=e.fx;
  if(Array.isArray(e.img))o.img=e.img.filter(function(i){return typeof i==="number"&&i>=0&&i<IMG.length&&Math.floor(i)===i;}).slice(0,2);
  if(Array.isArray(e.m)){var em=e.m.filter(function(q){return typeof q==="string"&&/^[a-zA-Z]{2,4}$/.test(q);}).slice(0,3);if(em.length)o.m=em;}   // ejercicio propio (armar.js)
  if(n)o.sr=n+" × "+(o.sr.split("×")[1]||"8–12").trim();return o;}
/* Actualizar el plan (18 dic 2026, pedido por Marcos): al actualizar, la rutina anterior pasa a PF.RUTH (cada una con su "desde")
   y la nueva empieza ese día. Cada fecha usa la versión que estaba vigente, así los días pasados conservan sus ejercicios.
   START (bloques, rachas, semanas) sigue contando desde la primera versión. */
/* rutina editada sin bienvenida (22 dic 2026, la de Marcos): PF.RUT lleva base:1 y parte de la rutina del código (GD14). Cada ejercicio
   conserva lo que el editor no enseña (superserie, imagen, opción alt, nota y descanso si no se cambiaron), el día sus notas, y START
   (bloques, rachas) no se mueve. Los días anteriores a "desde" siguen con GD0/GD9/GD14. */
function rutBase(k,id){var r=null;[k].concat(GK).some(function(q){return (GD14[q]&&GD14[q].ex||[]).some(function(e){var b=e._base||e;return [b,b.alt].some(function(x){if(x&&exId(x)===id){r=x;return true;}return false;});});});return r;}
function rutHereda(e,k){var o=rutEx(e),b=o&&o.id?rutBase(k,o.id):null;if(!b)return o;b=JSON.parse(JSON.stringify(b));b.id=o.id;b.n=o.n;b.sr=o.sr;
  if(typeof e.note==="string")b.note=o.note;if(typeof e.rest==="string")b.rest=o.rest;return b;}
function rutG(R){if(!R||typeof R!=="object"||!/^\d{4}-\d\d-\d\d$/.test(R.desde||"")||!R.dias||typeof R.dias!=="object")return null;
  var G={},M={},n=0;
  GK.forEach(function(k){var x=R.dias[k];if(!x||!Array.isArray(x.ex))return;var ex=x.ex.slice(0,15).map(function(e){return R.base?rutHereda(e,k):rutEx(e);}).filter(Boolean);if(!ex.length)return;
    if(R.base)ex.forEach(function(e){if(e.ss&&ex.filter(function(y){return y.ss===e.ss;}).length<2){e.ss="";e.rest=e.rest.replace(" entre ejercicios","");}});   // superserie sin pareja
    var tot=0;ex.forEach(function(e){tot+=nsets(e.sr);});var mi=typeof x.min==="number"&&x.min>=10&&x.min<=240?Math.round(x.min):60;
    G[k]={id:k,eyebrow:DAYS[KEYS.indexOf(k)].n,t:typeof x.t==="string"&&x.t?x.t.slice(0,30):"Entreno",tm:"≈"+mi+" min · "+tot+" series",notes:R.base&&GD14[k]?(GD14[k].notes||[]).slice():[],ex:ex};M[k]=mi;n++;});
  if(!n)return null;
  var L=(Array.isArray(R.sup)?R.sup:[]).slice(0,8).map(function(e){return rutEx(e,2);}).filter(Boolean);
  if(!L.length)Object.keys(G).forEach(function(k){var e=G[k].ex[0];if(e&&L.length<6)L.push(rutEx(e,2));});
  G.sup={id:"sup",eyebrow:"Supervivencia",t:"Cuerpo completo",tm:"30–40 min · "+L.length*2+" series",notes:["Semana de supervivencia: haz esta sesión 2 o 3 veces, cuando puedas. Con 2 ya ganas la semana."],ex:L};M.sup=40;
  if(R.base)G.sup=GD14.sup;
  return {G:G,M:M,n:n,d:fromIso(R.desde),R:R};}
var RVS=[];
(function(){var cur=rutG(PF.RUT);if(!cur)return;
  (Array.isArray(PF.RUTH)?PF.RUTH:[]).slice(-12).forEach(function(R){var v=rutG(R);if(v&&ddiff(v.d,cur.d)<0)RVS.push(v);});
  RVS.sort(function(a,b){return a.d-b.d;});RVS.push(cur);
  var G=cur.G,R=cur.R,n=cur.n;
  GDR=G;GMINR=cur.M;CHGR=RVS[0].d;NDR=n;if(!R.base)START=mondayOf(CHGR);
  var oc=(Array.isArray(R.ocu)?R.ocu:[]).filter(function(k){return G[k]&&k!=="sup";});if(!oc.length)oc=GK.filter(function(k){return G[k];}).slice(0,Math.min(4,n));
  OCU=oc;MODES.ocu.d=oc.length+" días con 2 series por ejercicio. Los demás son descanso.";MODES.full.d="Los "+n+" días de tu rutina.";
  GK.forEach(function(k){var D=DAYS[KEYS.indexOf(k)];if(G[k]){SHORT[k]=G[k].t;WSHORT[k]=G[k].t;D.gym="Gym: "+G[k].t;}else{SHORT[k]=WSHORT[k]="Descanso";D.gym="Descanso";}});
})();
function rutAt(d){for(var i=RVS.length-1;i>0;i--)if(ddiff(d,RVS[i].d)>=0)return RVS[i];return RVS[0];}
/* perfiles de la bienvenida: antes de su primera rutina se enseña la suya, nunca la plantilla de 6 días */
function rutOn(d){return !!GDR&&(!!PF.BV||ddiff(d,CHGR)>=0);}
function GDat(d){return rutOn(d)?rutAt(d).G:ddiff(d,CHG)<0?GD0:ddiff(d,CHG14)<0?GD9:GD14;}
function GMat(d){return rutOn(d)?rutAt(d).M:ddiff(d,CHG)<0?GMIN0:ddiff(d,CHG14)<0?GMIN9:GMIN14;}
/* variantes: un ejercicio puede traer otra opción (sin máquina asistida ni liga: jalón supino). La elección se guarda en cfg.alt */
/* cambiar ejercicio (22 dic 2026, ver src/cambio.js y src/cambiar.js): además de la opción alt, cada lugar de la rutina puede
   tener otro ejercicio de la biblioteca "solo hoy" (dd.sw del día) o "siempre" desde una fecha (cfg.sw). applyAlt(d) pone en la
   rutina lo que toca el día d (sin d, el último que se pintó; al abrir, hoy). El de la rutina queda en _base y el nuevo lleva _sw. */
var SWX=null,SWMX=null,SWC={},SWD=null;
function swEj(id){if(!SWX){SWX={};SWMX={};EJX.forEach(function(x){SWX[x.id]=x;(x.mx||[]).forEach(function(m){if(!SWMX[m])SWMX[m]=x;});});}return Object.prototype.hasOwnProperty.call(SWX,id)?SWX[id]:null;}
function swOf(id){swEj("");return Object.prototype.hasOwnProperty.call(SWMX,id)?SWMX[id]:swEj(id);}
function swHid(x){return x.mx&&x.mx.length?x.mx[0]:x.id;}
function swRutEx(id){var r=null;[GD0,GD9,GD14].concat(RVS.map(function(v){return v.G;})).some(function(G){return GK.some(function(k){return (G[k]&&G[k].ex||[]).some(function(e){var b=e._base||e;return [b,b.alt].some(function(x){if(x&&!x._sw&&exId(x)===id){r=x;return true;}return false;});});});});return r;}
function swMake(b,nid){var n=swEj(nid);if(!n)return null;var ck=exId(b)+">"+nid+">"+b.sr+">"+(b.ss||"");if(SWC[ck])return SWC[ck];
  var hid=swHid(n),src=swRutEx(hid),sets=(String(b.sr||"").split("×")[0]||"3").trim(),reps=String((src||n).sr||"").split("×")[1];
  var o={id:hid,n:src?src.n:n.n,note:src?src.note||"":"",rest:src?src.rest:(n.t==="b"?"2–3 min":"90 s"),img:((src||n).img||n.im||[]).slice(),fx:src?src.fx||n.fx||"":n.fx||"",
    sr:sets+" × "+(reps?reps.trim():"8–12"),ss:b.ss||"",arm:b.arm||0,_base:b};
  SWC[ck]=o;return o;}
function swDia(d){var v=sget(dk(d));return v&&v.sw&&typeof v.sw==="object"?v.sw:{};}
function swQue(b,d){var id=exId(b),T=swDia(d);if(Object.prototype.hasOwnProperty.call(T,id)&&swEj(T[id]))return {e:T[id],t:"hoy"};
  var f=swFijoEn((sget("cfg")||{}).sw,id,iso(d));return f&&swEj(f)?{e:f,t:"fijo"}:null;}
function applyAlt(d){if(d)SWD=d;d=SWD||TODAY;var A=(sget("cfg")||{}).alt||{};[GD0,GD9,GD14].concat(RVS.map(function(v){return v.G;})).forEach(function(G){GK.forEach(function(k){(G[k]&&G[k].ex||[]).forEach(function(e,i){var b=e._base||e,w=b.alt&&A[exId(b)]?b.alt:b,q=swQue(b,d);
  /* "siempre" vale para todos los días: si en este ya está ese ejercicio, aquí no se cambia (saldría dos veces) */
  if(q&&q.t==="fijo"){var qh=swHid(swEj(q.e));if(G[k].ex.some(function(y,j){return j!==i&&exId(y._base||y)===qh;}))q=null;}
  if(q){var r=swMake(b,q.e);if(r){r._sw=q.t;w=r;}}
  if(w!==e){if(w!==b)w._base=b;G[k].ex[i]=w;}});});});}
function setRoutine(){GD=GDat(TODAY);GMIN=GMat(TODAY);applyAlt();}
setRoutine();
/* ===== sin rutina (18 dic 2026, falla de seguridad): un perfil de la bienvenida sin rutina válida (preguntas de salud con "sí" y sin visto
   bueno de su médico) caía en GD0/GD9/GD14, o sea la rutina de 6 días de Marcos. Ahora su rutina queda vacía en todas las fechas
   (solo "sup" sin ejercicios, todos los días son descanso), Entreno enseña el aviso de ir con su médico (norutHTML) y
   "Ya tengo el visto bueno" arma la rutina con sus respuestas guardadas (norutVb en bienvenida.js). Sin PF.BV (Marcos) no cambia nada. ===== */
var NORUT=!!(PF.BV&&!GDR);
/* quien eligió otros deportes y no gym (bienvenida, 22 dic 2026): no hay rutina de pesas, pero no está "en pausa".
   Entreno enseña su yoga o sus deportes (yoga.js) y la semana cuenta sus sesiones de deporte. */
var NOGYM=NORUT&&PF.BV.ng===1;
/* cómo se llama el entreno en Progreso */
var GYT=NOGYM?"Deporte":"Gym";
if(NORUT)(function(){var G={sup:{id:"sup",eyebrow:"Sin rutina",t:"Sin rutina",tm:"",notes:[],ex:[]}};
  /* si antes tenía rutina de gym, los días de entonces la conservan */
  if(NOGYM)(Array.isArray(PF.RUTH)?PF.RUTH:[]).slice(-12).forEach(function(R){var v=rutG(R);if(v)RVS.push(v);});RVS.sort(function(a,b){return a.d-b.d;});
  GDR=G;GMINR={sup:0};CHGR=RVS.length?RVS[0].d:new Date(2000,0,3);NDR=0;OCU=[];
  if(NOGYM)START=RVS.length?mondayOf(CHGR):/^\d{4}-\d\d-\d\d$/.test(PF.BV.fecha||"")?mondayOf(fromIso(PF.BV.fecha)):START;
  if(typeof RVS!=="undefined"&&Array.isArray(RVS))RVS.push({G:G,M:GMINR,n:0,d:RVS.length?fromIso(PF.BV.fecha):CHGR,R:{}});   // con el historial de rutinas (PR "Actualizar mi plan")
  GK.forEach(function(k){SHORT[k]=WSHORT[k]="Descanso";DAYS[KEYS.indexOf(k)].gym="Descanso";});
  setRoutine();})();
function rkDef(){return GD.lun?"lun":GK.filter(function(x){return !!GD[x];})[0]||"sup";}
function defWsel(t){return dayRK(t)||(modeOf(t)==="sup"?"sup":GD[KEYS[t.getDay()]]?KEYS[t.getDay()]:rkDef());}
wsel=defWsel(TODAY);var wsel0=wsel;
/* cambio de día (medianoche o al volver a abrir): todo regresa a "hoy" para que nada se guarde en el día anterior */
function newDay(t){wsel0=null;var wasT=sameDay(selDay,TODAY);TODAY=t;setRoutine();TKEY=KEYS[t.getDay()];if(wasT||ddiff(selDay,t)>0)selDay=t;wsel=defWsel(t);wtoday=false;wfor=null;sessEdit=false;renderAll();}
function weekKey(d){return iso(mondayOf(d));}
function modeOf(d){var C=sget("cfg")||{};return (C.wm&&C.wm[weekKey(d)])||"full";}
function setMode(d,m){var C=JSON.parse(JSON.stringify(sget("cfg")||{}));if(!C.wm)C.wm={};if(m==="full")delete C.wm[weekKey(d)];else C.wm[weekKey(d)]=m;sput("cfg",C);}
function capFor(d){return modeOf(d)==="ocu"?2:99;}
function setsN(e,d){return Math.min(nsets(e.sr),capFor(d||woDate()));}
/* qué rutina cuenta ese día (null = descanso, no cuenta en contra) */
function dayRK(d){var v=sget(dk(d));return v&&v.rk&&GD[v.rk]?v.rk:null;}
function setRK(d,k){var dd=dayDoc(d),def=KEYS[d.getDay()];delete dd.gc;if(k===def&&modeOf(d)==="full")delete dd.rk;else dd.rk=k;dd._auth=Date.now();saveDay(d);}
/* gym cerrado ese día (dd.gc): si no hiciste series, el gym no cuenta ni en racha ni en estadísticas; la dieta sí, como el domingo */
/* ===== otro gym / modo casa (pedido el 8 dic 2026, en vacaciones): dd.og=1 marca que ese entreno fue en otro gimnasio.
   Sus series se guardan aparte: no cuentan para "última vez", peso sugerido, récords ni la comparación del gym de la uni.
   cfg.og = fecha desde la que los días nuevos salen en casa (se quita al regresar a la uni). Equivalencia: ogFactor(). ===== */
function ogOn(){var C=sget("cfg")||{};return typeof C.og==="string"?C.og:"";}
function ogDay(d){var v=sget(dk(d));if(v&&v.og!=null)return v.og===1;var s=v&&v.s||{};if(Object.keys(s).some(function(x){return (s[x]||[]).some(rowDone);}))return false;var o=ogOn();return !!o&&iso(d)>=o;}
function ogDoc(v){return !!(v&&v.og===1);}
function gymClosed(d){var v=sget(dk(d));if(!v||!v.gc)return false;var s=v.s||{};return !Object.keys(s).some(function(x){return (s[x]||[]).some(rowDone);});}
function planKey(d){return gymClosed(d)?null:planKey0(d);}
function planKey0(d){var rk=dayRK(d);if(rk)return rk;var m=modeOf(d),k=KEYS[d.getDay()],done=rawDone(d)>0;
  if(m==="sup")return done?"sup":null;
  if(m==="ocu")return OCU.indexOf(k)>=0?k:(done&&GD[k]?k:null);
  return GD[k]?k:null;}
function planTotal(d){var k=planKey(d);if(!k)return 0;var cap=capFor(d),t=0;exList(k,d).forEach(function(e){t+=Math.min(nsets(e.sr),cap);});return t;}
function entTotal(k,d){var cap=capFor(d),t=0;exList(k,d).forEach(function(e){t+=Math.min(nsets(e.sr),cap);});return t;}
/* series hechas de un día: solo las de la rutina que cuenta ese día y hasta el número de series que toca
   (antes contaba cualquier serie guardada en el día: otra rutina, el ejercicio alterno o series de más) */
function rawDone(d){var dd=dayDoc(d),n=0;Object.keys(dd.s).forEach(function(x){(dd.s[x]||[]).forEach(function(r){if(r&&r[2])n++;});});return n;}
function doneSets(d){var k=planKey(d);if(!k)return rawDone(d);var dd=dayDoc(d),cap=capFor(d),n=0;
  exList(k,d).forEach(function(e){var b=e._base||e,ids=[exId(e)];if(b!==e)ids.push(exId(b));if(b.alt)ids.push(exId(b.alt));var q=swQue(b,d);if(q)ids.push(swHid(swEj(q.e)));
    var lim=Math.min(nsets(e.sr),cap);for(var j=0;j<lim;j++){if(ids.some(function(id){return rowDone((dd.s[id]||[])[j]);}))n++;}});
  return n;}
/* batido opcional: 1 scoop (≈30 g) en agua = 3 equivalentes de AOA muy bajo en grasa */
var BAT={kcal:120,p:21};
function hm(m){return Math.floor(m/60)+":"+pad(m%60);}
/* kcal y proteína de un tiempo: las del platillo (plan 2) o las del tiempo (plan 1) */
function mealKP(d,k){var t=DV(d).T[k],o=mealOpts(d,k)[0];var aj=k==="com"?cchAj(d):0;return {k:((o&&o.k)||t.kcal)+aj*CCH_KC,p:((o&&o.p)||t.p)+aj*CCH_P};}   /* aj = ajuste aprobado en el entrenador semanal */
function dayGoal(d){var k=0,p=0;DV(d).ORDER.forEach(function(m){var x=mealKP(d,m);k+=x.k;p+=x.p;});return {k:k,p:p};}
/* comí otra cosa (pedido por Marcos el 13 dic 2026): chica, normal o grande = ½, igual o 1½ de las kcal y proteína
   que tocaban en esa comida (estimado; no hay tabla SMAE para esto). Cuenta como comida hecha */
var OCF=[0,0.5,1,1.5],OCN=["","chica","normal","grande"];
function ocOf(dd,k){var v=dd&&dd.oc&&dd.oc[k];return v>=1&&v<=3?v:0;}
/* con productos "en vez de" esa comida (escaner.js), valen ellos y no el plan */
function mealEat(d,k,dd){dd=dd||dayDoc(d);if(prLista(dd,k).length)return prSuma(dd,k);var x=mealKP(d,k),f=OCF[ocOf(dd,k)]||1;return {k:Math.round(x.k*f),p:Math.round(x.p*f)};}
function mealsDone(d){var V=DV(d),dd=dayDoc(d),n=0,kc=0,p=0;V.ORDER.forEach(function(k){if(dd.m[k]){n++;if(!prLista(dd,k).length){var x=mealEat(d,k,dd);kc+=x.k;p+=x.p;}}});var q=prSuma(dd);kc+=q.k;p+=q.p;if(V.bat&&dd.m.bat){kc+=BAT.kcal;p+=BAT.p;}return {n:n,kc:kc,p:p,of:V.ORDER.length};}

/* ================= HOY ================= */
function mealName(d,k){var h=hk(d),V=DV(d);return (V.HNAME[h]&&V.HNAME[h][k])||V.T[k].n;}
/* menú del día: el de la semana, o el que elegiste ese día */
function dayMenu(d){var v=sget(dk(d)),V=DV(d);return v&&v.mn!=null&&V.MENUS[v.mn]?v.mn:V.weekMenu(d);}
var mpick=false,rpick=false,swOpen={};
/* todas las opciones de un mismo tiempo de comida (mismos equivalentes) */
function allMeals(k,d){
  var V=DV(d),out=[],seen={};function add(o,src){if(o&&o.t&&!seen[o.t]){seen[o.t]=1;out.push({o:o,src:src});}}
  var DK=["lun","mar","mie","jue","vie","sab"],DN={lun:"lun",mar:"mar",mie:"mié",jue:"jue",vie:"vie",sab:"sáb"};
  V.MENUS.forEach(function(M,i){
    if(k==="com"||k==="cen"){DK.forEach(function(x){if(M.days[x])add(M.days[x][k],"Menú "+V.lab(i)+" · "+DN[x]);});if(M.dom&&M.dom[k])add(M.dom[k],"Menú "+V.lab(i)+" · dom");}
    else if(k==="des")add(M.des,"Menú "+V.lab(i));
    else if(k==="col")add(M.col,"Menú "+V.lab(i));
  });
  if(k==="com"||k==="cen")add(V.DOM[k],"Domingo");
  if(k==="des")add(V.DES_B,"Sin licuadora");
  if(k==="col")add(V.COL_B,"Para llevar");
  if(k==="pre")V.PRE.forEach(function(o,i){add(o,"Opción "+(i+1));});
  return out;
}
function mealOpts(d,k){var base=mealOpts0(d,k),v=sget(dk(d)),t=v&&v.sw&&v.sw[k];
  if(t&&t!==base[0].t){var hit=allMeals(k,d).filter(function(x){return x.o.t===t;})[0];if(hit)return [hit.o,base[0],true];}
  return base;}
function mealOpts0(d,k){
  var V=DV(d),DY=DAYS[d.getDay()],M=V.MENUS[dayMenu(d)],isSun=DY.k==="dom";
  if(k==="com"||k==="cen"){var o=isSun?((M.dom&&M.dom[k])||V.DOM[k]):M.days[DY.k][k];
    /* plan 2 en vacaciones: la comida es la familiar; la del menú queda como opción */
    if(V.FAM&&k==="com"&&!isSun&&vacOn(d))return [V.FAM,o];
    return [o,null];}
  if(k==="des")return [M.des,V.DES_B];
  if(k==="col")return isSun?[V.COL_B,M.col]:[M.col,V.COL_B];
  var hosp=hk(d)==="MJ";return hosp?[V.PRE[1],V.PRE[0]]:[V.PRE[0],V.PRE[1]];
}
function chips(eq){return '<div class="eqs">'+eq.map(function(e){var g=G[e[0]];return '<span class="eq" style="--gc:var('+g.c+')"><b>'+e[1]+'</b>'+g.s+'</span>';}).join("")+'</div>';}
function dish(o){return '<div class="dish"><h4>'+o.t+'</h4><p>'+o.d+'</p>'+(o.tip?more("tip-"+o.t,"Notas",'<p class="tip">'+o.tip+'</p>'):'')+'</div>';}

function ringHTML(id,color){return '<div class="ring" id="'+id+'"><svg viewBox="0 0 100 100" role="img"><circle class="trk" cx="50" cy="50" r="42"/><circle class="val" cx="50" cy="50" r="42" style="stroke:'+color+'" stroke-dasharray="263.9" stroke-dashoffset="263.9"/><circle class="ov" cx="50" cy="50" r="42" style="--rc:'+color+'" stroke-dasharray="263.9" stroke-dashoffset="263.9"/><text x="50" y="46"></text><text class="u" x="50" y="66"></text></svg><div class="lab"><span></span><b></b><em></em></div></div>';}
function setRing(id,p,big,unit,label,sub){
  var r=$(id);if(!r)return;var c=r.querySelector(".val"),t=r.querySelectorAll("text");
  t[0].textContent=big;t[1].textContent=unit;r.querySelector(".lab span").textContent=label;r.querySelector(".lab b").textContent=sub;
  r.querySelector("svg").setAttribute("aria-label",label+": "+big+" "+sub);
  var off=(263.9*(1-Math.max(0,Math.min(1,p)))).toFixed(1),ex=Math.max(0,Math.min(1,p-1)),ov=r.querySelector(".ov"),ooff=(263.9*(1-ex)).toFixed(1);
  /* segunda vuelta más oscura con sombra: cuánto te pasaste de la meta */
  r.classList.toggle("over",p>1.005);
  r.querySelector(".lab em").textContent=p>1.005?"+"+Math.round((p-1)*100)+"% de más":"";
  requestAnimationFrame(function(){requestAnimationFrame(function(){c.setAttribute("stroke-dashoffset",off);if(ov)ov.setAttribute("stroke-dashoffset",ooff);});});
}
function relName(d){var x=ddiff(d,TODAY);return x===0?"Hoy":x===1?"Mañana":x===-1?"Ayer":"";}

/* rediseño 20 dic 2026 (pedido de Marcos: "mucha información y ruido visual"): la tarjeta del día queda en
   una línea con el día y un solo aviso, y dos fichas grandes con anillo: Entreno y Comida. Tocar una ficha abre
   el mismo selector de rutina o de menú de antes. La fecha grande se quitó porque la fila de la semana ya la enseña. */
var HZI={pesa:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></svg>',
  luna:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
  plato:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 12h17a8.5 8.5 0 0 1-17 0zM8 8.5V6M12 8.5V5M16 8.5V6"/></svg>',
  mal:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="7.5" width="16" height="12" rx="2.5"/><path d="M9 7.5V5.5h6v2"/></svg>',
  flecha:'<svg class="hzv" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5"/></svg>'};
function hzRing(p,c,ic){var o=(150.8*(1-Math.max(0,Math.min(1,p)))).toFixed(1);
  return '<span class="hzr" style="--rc:'+c+'"><svg viewBox="0 0 56 56" aria-hidden="true"><circle class="trk" cx="28" cy="28" r="24"/><circle class="val" cx="28" cy="28" r="24" stroke-dasharray="150.8" stroke-dashoffset="'+o+'"/></svg>'+ic+'</span>';}
function renderHero(){
  var d=selDay,k=KEYS[d.getDay()],DY=DAYS[d.getDay()],V=DV(d),mi=dayMenu(d),M=V.MENUS[mi],rel=relName(d),wm=V.weekMenu(d),chg=mi!==wm;
  var md=modeOf(d),rk=dayRK(d),pk=rk||(md==="sup"?null:(md==="ocu"&&OCU.indexOf(k)<0?null:(GD[k]?k:null)));
  /* ficha de entreno: qué toca, en pocas palabras */
  var gt,gs="",gi=HZI.pesa,gc="var(--gym)",rest=false;
  var pzp=pzMia(d);
  if(pzp){gt="En pausa";gs="Hasta el "+fmtD(pzp.f);gi=HZI.luna;gc="var(--muted)";rest=true;}
  else if(NOGYM&&PF.BV.parq!==1){var ng=ngDia(d);gt=ng.k?depNom(ng.k):"Descanso";gs=ng.k?(ng.n>1?"y "+(ng.n-1)+" más":ng.ok?"Hecho":ng.h||"Te toca"):"Día libre";if(!ng.k&&yoCfg().arm){gt="Sin rutina";gs="Ármala en Entreno";}if(ng.k)gc="var(--ok)";else{gi=HZI.luna;gc="var(--muted)";rest=true;}}
  else if(NORUT){var pq=PF.BV.parq===1;gt=pq?"En pausa":"Sin rutina";gs=pq?"Falta el visto bueno médico":"Ármala en Entreno";gi=HZI.luna;gc="var(--muted)";rest=true;}
  else if(gymClosed(d)){gt="Gym cerrado";gs="No cuenta en tu racha";gi=HZI.luna;gc="var(--muted)";rest=true;}
  else if(vjDia(d)){gt=vjRut(d).t;gs="De viaje · 20 min";gi=HZI.mal;gc="var(--vj)";}
  else if(rk){gt=GD[rk].t;gs="Cambiada";}
  else if(md==="sup"){gt="Sesión corta";gs="30–40 min";}
  else if(pk){gt=GD[k].t;gs=gymT(d,k)+(md==="ocu"?' · 2 series':'');}
  else{gt="Descanso";gs="Día libre";gi=HZI.luna;gc="var(--muted)";rest=true;}
  if(pzp&&rk){gt=GD[rk].t;gs="Cambiada";gi=HZI.pesa;gc="var(--gym)";rest=false;}
  /* un solo aviso arriba, el más importante; "vista previa" ya lo dice la fila de la semana */
  var pzd=pzOf(d),av="";
  if(pzd&&pzd.vj)av='<span class="hzav" style="--tc:var(--vj)">'+HZI.mal+'De viaje</span>';
  else if(pzd)av='<span class="hzav" style="--tc:var(--muted)"><i></i>Pausa</span>';
  else if(vacOn(d))av='<span class="hzav" style="--tc:var(--ok)"><i></i>Vacaciones</span>';
  var tile=function(attr,open,ring,t,sub,id){return '<button type="button" class="hzt"'+attr+' aria-expanded="'+open+'">'+ring+'<span class="hztx"><b>'+esc(t)+'</b><span id="'+id+'">'+esc(sub)+'</span></span>'+HZI.flecha+'</button>';};
  var gTile=NORUT?'<'+(crRut()?'button type="button" data-crv="entreno"':'div')+' class="hzt">'+hzRing(0,gc,gi)+'<span class="hztx"><b>'+esc(gt)+'</b><span id="hzgs">'+esc(gs)+'</span></span>'+(crRut()?HZI.flecha+'</button>':'</div>'):
    tile(' data-rpick'+(rk?' data-chg':''),rpick,hzRing(0,gc,gi),gt,gs,"hzgs");
  var fTile=V.arm?tile(' data-crv="comida"',false,hzRing(0,"var(--ok)",HZI.plato),'Sin dieta','','hzfs'):tile(' data-mpick'+(chg?' data-chg':''),mpick,hzRing(0,"var(--ok)",HZI.plato),'Menú '+V.lab(mi),'','hzfs');
  $("hero").style.setProperty("--dc",dcol(k));
  $("hero").innerHTML='<div class="hzh"><b>'+esc(DY.n+' '+d.getDate())+'</b><span>'+esc(rel||MES3[d.getMonth()])+'</span>'+av+'</div>'+
    '<div class="hzg" id="dsum" data-rest="'+rest+'">'+gTile+fTile+'</div>'+
    (rpick&&!NORUT?'<div class="mpick"><p class="small muted">¿Qué rutina hiciste '+(rel==="Hoy"?'hoy':'este día')+'?</p><div class="mpk">'+GK.filter(function(x){return !!GD[x];}).concat(["sup"]).map(function(x){return '<button type="button" data-rk="'+esc(x)+'" aria-pressed="'+(x===pk)+'"><b>'+esc(GD[x].t)+(x===k&&GD[k]?' <em>del día</em>':'')+'</b><span>'+(x==="sup"?'Sesión corta, 30–40 min':esc(DAYS[KEYS.indexOf(x)].n))+'</span></button>';}).join("")+'</div></div>':'')+
    (mpick?'<div class="mpick"><p class="small muted">'+esc(M.n)+'. ¿Qué menú comiste '+(rel==="Hoy"?'hoy':'este día')+'? '+(rel==="Hoy"?'Hoy':'Ese día')+' toca el Menú '+esc(V.lab(wm))+'.</p><div class="mpk">'+V.MENUS.map(function(X,i){return '<button type="button" data-mn="'+i+'" aria-pressed="'+(i===mi)+'"><b>Menú '+esc(V.lab(i))+(i===wm?' <em>toca</em>':'')+'</b><span>'+esc(X.n)+'</span></button>';}).join("")+'</div></div>':'');
  updRings();
}
function updRings(){
  var d=selDay,m=mealsDone(d),tot=planTotal(d),ds=doneSets(d),gl=dayGoal(d),g=$("dsum");if(!g)return;
  var set=function(t,p,sub,lab){var r=t.querySelector(".val");if(r)r.setAttribute("stroke-dashoffset",(150.8*(1-Math.max(0,Math.min(1,p)))).toFixed(1));
    var s=t.querySelector(".hztx>span");if(s&&sub!=null)s.innerHTML=sub;t.setAttribute("aria-label",lab);};
  var T=g.querySelectorAll(".hzt");if(T.length<2)return;
  var gt=T[0].querySelector("b").textContent;
  /* sin series marcadas se queda la hora del gym; ya empezado, cuántas van */
  if(NOGYM&&PF.BV.parq!==1)set(T[0],ngDia(d).ok?1:0,null,"Entreno: "+gt);
  else if(tot)set(T[0],ds/tot,ds?ds+' de '+tot+' series':null,"Entreno: "+gt+", "+ds+" de "+tot+" series");
  else set(T[0],0,null,"Entreno: "+gt);
  var mt=T[1].querySelector("b").textContent;
  if(DV(d).arm)set(T[1],0,'Ármala en Comida',"Comida: sin dieta, ármala en Comida");
  else if(SN)set(T[1],m.of?m.n/m.of:0,m.n+' de '+m.of+' comidas',"Comida: "+mt+", "+m.n+" de "+m.of+" comidas");
  else set(T[1],gl.k?m.kc/gl.k:0,fmt.format(m.kc)+' de '+fmt.format(gl.k)+' kcal<small>Proteína '+m.p+' de '+gl.p+' g</small>',
    "Comida: "+mt+", "+fmt.format(m.kc)+" de "+fmt.format(gl.k)+" calorías y "+m.p+" de "+gl.p+" gramos de proteína");
}
/* ===== semanas pasadas: se pueden ver, no editar ===== */
function locked(d){return ddiff(d,mondayOf(TODAY))<0;}
/* semanas que vienen (pedido de Marcos, 14 dic 2026): se ven como vista previa hasta fin de 2027, no se marcan */
var WKMAX=new Date(2027,11,27);
function fwk(d){return ddiff(mondayOf(d),mondayOf(TODAY))>0;}
function roHoy(){return locked(selDay)||fwk(selDay);}
function roWo(){return !!(wfor&&(locked(wfor)||fwk(wfor)));}
function wkMin(){var m=mondayOf(START),k=Object.keys(collectDays()).sort()[0];if(k){var f=mondayOf(fromIso(k));if(ddiff(f,m)<0)m=f;}return m;}
function wkRange(mon){var sun=addD(mon,6);return mon.getMonth()===sun.getMonth()?mon.getDate()+'–'+sun.getDate()+' '+MES3[sun.getMonth()]:mon.getDate()+' '+MES3[mon.getMonth()]+' – '+sun.getDate()+' '+MES3[sun.getMonth()];}
function wnavHTML(mon){var n=Math.round(ddiff(mondayOf(TODAY),mon)/7),prev=ddiff(mon,wkMin())>0,nxt=ddiff(WKMAX,mon)>0,chv=function(d){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';};
  return '<button type="button" class="wnb" data-wk="-1" aria-label="Semana anterior"'+(prev?'':' disabled')+'>'+chv("M15 6l-6 6 6 6")+'</button><div class="wnl"><b>'+(n===0?'Esta semana':n===1?'Semana pasada':n===-1?'Semana que viene':n>0?'Hace '+n+' semanas':'En '+(-n)+' semanas')+'</b><span>'+wkRange(mon)+(n>0?' · solo para ver':n<0?' · vista previa':'')+'</span></div>'+(n!==0?'<button type="button" class="wnb wnh" data-wk="0">Hoy</button>':'')+'<button type="button" class="wnb" data-wk="1" aria-label="Semana siguiente"'+(nxt?'':' disabled')+'>'+chv("M9 6l6 6-6 6")+'</button>';}
function roBlock(e){e.preventDefault();e.stopPropagation();toast(view==="entreno"?(wfor&&fwk(wfor)?"Vista previa: se anota cuando llegue el día":"Semana pasada: solo para ver"):fwk(selDay)?"Vista previa: se marca cuando llegue el día":"Semana pasada: solo para ver");}
/* rutina que se muestra al ver un día pasado: la que hiciste ese día */
function woKey(d){var k=dayKeyOf(d),G=GDat(d);return G[k]?k:G.lun?"lun":GK.filter(function(x){return !!G[x];})[0]||"sup";}
function renderWeek(){
  var mon=mondayOf(selDay),h="";
  for(var i=0;i<7;i++){
    var d=addD(mon,i),k=KEYS[d.getDay()],m=mealsDone(d),tot=planTotal(d),ds=doneSets(d);
    var mw=k==="dom"?m.n/m.of*100:m.n/m.of*50, sw=tot?Math.min(1,ds/tot)*50:0,ngk=NOGYM?ngDia(d):null;if(ngk&&ngk.ok)sw=50;
    h+='<button type="button" class="wd'+(sameDay(d,TODAY)?' today':'')+'" data-d="'+iso(d)+'" aria-pressed="'+sameDay(d,selDay)+'" style="--wc:'+dcol(k)+'" aria-label="'+DAYS[d.getDay()].n+' '+d.getDate()+'"><span class="l">'+DAYS[d.getDay()].s+'</span><span class="d">'+d.getDate()+'</span><span class="g">'+(NOGYM?(ngk.k?depCorto(ngk.k):'Libre'):k==='dom'&&cocTipo(d)!=='batch'?'Descanso':WSHORT[k]==='Descanso'&&cocTipo(d)==='batch'?'Cocinar':WSHORT[k])+'</span><span class="bar"><i class="m" style="width:'+mw+'%"></i><i class="s" style="width:'+sw+'%"></i></span></button>';
  }
  $("week").innerHTML=h;$("hwnav").innerHTML=wnavHTML(mon);$("v-hoy").classList.toggle("ro",roHoy());
}
function dayItems(d){
  var k=KEYS[d.getDay()],V=DV(d),hr=hrOf(d),it=[],GT=gymT(d,k),SU=sueOf(d);
  clsOf(d).forEach(function(c){it.push({type:"cls",s:mins(c[0]),e:mins(c[1]),t:c[2],a:c[0],b:c[1]});});
  V.ORDER.forEach(function(m){var s=mins(hr[m]);it.push({type:"meal",k:m,s:s,e:s+30,a:hr[m]});});
  var GM=GMat(d),cl=gymClosed(d),ge=GD[k]&&!cl&&!pzMia(d)?mins(GT)+GM[k]:null;
  /* creatina: solo si está en Mis tomas (tomas.js); la de siempre va al terminar el gym o con el desayuno */
  var tc=tmCre(d);if(tc){
    if(tc.c!=="ent"){var tcs=tmMin(d,tc);it.push({type:"cre",s:tcs,e:tcs+30,a:hm(tcs%1440),q:tc});}
    else if(ge!=null)it.push({type:"cre",s:ge,e:ge+30,a:hm(ge),post:true,q:tc});
    else it.push({type:"cre",s:mins(hr.des)+1,e:mins(hr.des)+31,a:hr.des,q:tc});}
  /* plan 2: el scoop ya va en el licuado, no hay batido aparte */
  if(V.bat){var bt=ge!=null?ge+1:mins(hr.pre)+1;it.push({type:"bat",s:bt,e:bt+30,a:ge!=null?hm(ge):hr.pre,post:ge!=null});}
  var rkk=dayRK(d);if(rkk){var gt=GT&&GT.indexOf(":")>0?GT:"10:00",s0=mins(gt);it.push({type:"gym",k:rkk,s:s0,e:s0+GM[rkk],a:gt,cl:cl});}
  else if(GD[k]&&(planKey0(d)===k||(modeOf(d)==="full"))){var s=mins(GT);it.push({type:"gym",k:k,s:s,e:s+GM[k],a:GT,cl:cl});}
  if(pzMia(d))it=it.filter(function(x){return x.type!=="gym"||doneSets(d)>0;});   /* en pausa no se pide entreno (pausa.js) */
  else depItems(d).forEach(function(x){it.push(x);});   /* deportes con día y hora (deportes.js) */
  it.push({type:"wake",s:mins(SU[0]),e:mins(SU[0])+1,a:SU[0]});it.push({type:"sleep",s:mins(SU[1]),e:mins(SU[1])+1,a:SU[1]});
  var cct=cocTipo(d);if(cct){var cch=cocDe(V)[cct==="batch"?"a":"b"][1];it.push({type:cct,s:mins(cch),e:mins(cch)+cookOf(d,cct).min,a:cch});}   /* día y hora de cocinar (cocina.js) */
  /* regla de Marcos (10 dic 2026): ninguna comida dentro de un bloque ocupado (clase, prácticas, trabajo, compromiso, gym).
     Las horas de HRS ya respetan los bloques; si un cambio de horario deja una comida dentro de uno,
     aquí se recorre al final del bloque para que nunca aparezca ahí, y se avisa en la consola para corregir HRS. */
  var busy=clsOf(d).filter(function(c){return !c[3];}).map(function(c){return [mins(c[0]),mins(c[1]),c[2]];});
  it.forEach(function(x){if(x.type==="gym"&&!x.cl)busy.push([x.s,x.e,"el gym"]);if(x.type==="dep")busy.push([x.s,x.e,depNom(x.k)]);});
  /* con tu horario las horas ya vienen revisadas (y las que cambiaste a mano se respetan) */
  if(!horOn(d))it.forEach(function(x){if(x.type!=="meal")return;for(var n=0,mv=true;mv&&n<5;n++){mv=false;busy.forEach(function(b){if(x.s>=b[0]&&x.s<b[1]){x.s=b[1]+10;x.e=x.s+30;x.a=hm(x.s);x.mv=b[2];mv=true;}});}
    if(x.mv&&window.console)console.warn("Comida dentro de un bloque ocupado ("+x.mv+"), recorrida a las "+x.a+": corrige HRS",iso(d),x.k);});
  it.sort(function(x,y){return x.s-y.s||(x.type==="cls"?-1:1);});
  return it;
}
/* qué se cocina el domingo (batch) y el miércoles (prep). Plan 2: el domingo, la mitad lunes–miércoles del primer menú
   del par; el miércoles, la mitad jueves–sábado del segundo. Plan 1: un solo menú por semana. */
/* vacaciones: si los 3 días de esa mitad (ini = lunes o jueves) la comida es la familiar, solo se compran y cocinan las cenas (h1v/h2v) */
function mitOf(V,M,n,ini){var v=!!V.FAM&&!!M["h"+n+"v"]&&[0,1,2].every(function(i){return vacOn(addD(ini,i));});return {H:M["h"+n+(v?"v":"")],v:v};}
function cookOf(d,kind){var V=DV(d);d=cocRef(d,kind);
  if(V.weekPair){var P=V.weekPair(d),mi=kind==="batch"?P[0]:P[1],M=V.MENUS[mi],q=mitOf(V,M,kind==="batch"?1:2,addD(d,1));return {mi:mi,M:M,H:q.H,min:q.H.min,v:q.v};}
  var m=V.weekMenu(d),M1=V.MENUS[m];return {mi:m,M:M1,H:null,min:kind==="batch"?V.batchMin:V.wedMin};}
function batchDur(m){return m<60?m+" min":m%60?Math.floor(m/60)+" h "+(m%60)+" min":m/60+" h";}
function itemTitle(d,x){var V=DV(d);
  if(x.type==="cls")return [x.t,x.a+"–"+x.b];
  if(x.type==="meal"){var o=mealOpts(d,x.k)[0],q=mealKP(d,x.k);return [mealName(d,x.k)+": "+o.t,SN?"":q.k+" kcal · "+q.p+" g de proteína"];}
  if(x.type==="gym"){if(vjDia(d))return ["Rutina de viaje: "+vjRut(d).t,"20 min · sin aparatos"];if(x.cl)return ["Gym cerrado","No cuenta en tu racha"];var gg=GDat(d)[x.k]||GD[x.k];return ["Entreno: "+gg.t,gg.tm];}
  if(x.type==="dep")return [depNom(x.k),depMinTx(x.min)];
  if(x.type==="cre"&&(PF.BV||!x.q.v))return [x.q.n,x.post?"Al terminar el entreno":tmCuando(x.q)];
  if(x.type==="cre")return ["Creatina · 5 g",x.post?"Al terminar el entreno, en agua o con la comida":"Con el desayuno, en el licuado o en agua"];
  if(x.type==="bat")return ["Batido de proteína (opcional)","≈"+BAT.kcal+" kcal · "+BAT.p+"–24 g de proteína"];
  if(x.type==="prep"){var cp=cookOf(d,"prep");return [V.wedT+(cp.H?" · Menú "+V.lab(cp.mi):""),cp.min+" minutos de cocina"];}
  if(x.type==="wake")return ["Despertar",sueOf(d)[2]];
  if(x.type==="sleep"){var sh=sueH(d);return ["A dormir","Mañana te levantas a las "+sh[0]+" · "+sh[1]+" de sueño"];}
  var cb=cookOf(d,"batch");return ["Cocinar el Menú "+V.lab(cb.mi),(cb.min<120?cb.min+" minutos":batchDur(cb.min))+" de cocina"];
}
function renderNext(){
  var box=$("next");
  if(!sameDay(selDay,TODAY)){box.innerHTML="";return;}
  var d=TODAY,its=dayItems(d),n=nowMin(),dd=dayDoc(d),cur=null,nx=null,due=null;
  its.forEach(function(x){
    if(x.type==="cre"&&x.post&&!dd.m.cre&&x.s<=n&&n<x.s+120)due=x;
    if(x.type==="bat"||x.cl)return;
    var done=(x.type==="meal"&&dd.m[x.k])||(x.type==="cre"&&dd.m.cre)||(x.type==="dep"&&depHecho(d,x.k));
    if(!cur&&x.type!=="meal"&&x.type!=="cre"&&x.s<=n&&n<x.e)cur=x;
    if(!nx&&x.s>n&&!done)nx=x;
  });
  var x,lab,cd,cdl,dday=d;
  if(cur&&cur.type==="gym"){x=cur;lab="Ahora";cd=dur(cur.e-n);cdl="Quedan";}
  else if(due){x=due;lab="Ahora · al salir del gym";cd="";cdl="";}
  else if(nx){x=nx;lab="Lo que sigue · "+nx.a;cd=dur(nx.s-n);cdl="Faltan";}
  else if(cur){x=cur;lab="Ahora";cd=dur(cur.e-n);cdl="Termina en";}
  else{dday=addD(d,1);var t=dayItems(dday);x=t[0];lab="Mañana · "+x.a;cd="";cdl="";}
  var tt=itemTitle(dday,x),col=x.type==="gym"?"var(--gym)":x.type==="dep"?"var(--ok)":x.type==="cls"||x.type==="wake"||x.type==="sleep"?"var(--muted)":x.type==="cre"?"var(--d-jue)":"var(--food)";
  var go=x.type==="gym"&&!x.cl&&dday===d?'<button class="btn pri" type="button" data-start="'+x.k+'">'+ic("play")+(doneSets(d)?'Seguir entreno':'Empezar entreno')+'</button>':x.type==="dep"&&x.k==="yog"&&dday===d?'<button class="btn pri" type="button" data-yog="1">'+ic("play")+'Empezar yoga</button>':x.type==="dep"&&depRut(x.k)&&x.k!=="yog"&&dday===d?'<button class="btn pri" type="button" data-'+x.k+'="1">'+ic("play")+'Ver mi sesión</button>':'';
  box.innerHTML='<div class="next'+(lab.indexOf("Ahora")===0?' now':'')+'" style="--nc:'+col+'"><div class="ico">'+ic(x.type==="wake"?"sun":x.type==="sleep"?"moon":x.type==="cls"?"cls":x.type==="gym"?"gym":x.type==="dep"?"ball":x.type==="prep"?"prep":x.type==="cre"?"cre":"meal")+'</div><div class="t"><span class="eyebrow">'+esc(lab)+'</span><b>'+esc(tt[0])+'</b>'+(x.type==="wake"||x.type==="sleep"||x.type==="cre"?'':'<span>'+esc(tt[1])+'</span>')+'</div>'+(cd?'<div class="cd">'+cd+'<small>'+cdl+'</small></div>':'')+go+'</div>';
}
function creStreak(){var n=0,d=TODAY,v=sget(dk(d));if(!(v&&v.m&&v.m.cre))d=addD(d,-1);while(n<500){v=sget(dk(d));if(!(v&&v.m&&v.m.cre))break;n++;d=addD(d,-1);}return n;}
function creBlock(d,x){
  var tq=x&&x.q;if(tq&&(PF.BV||!tq.v))return creBlockTm(d,x,tq);
  var dd=dayDoc(d),fut=ddiff(d,TODAY)>0,id=iso(d)+"cre",op=!!openMeal[id],st=sameDay(d,TODAY)?creStreak():0,gd=!!GD[KEYS[d.getDay()]]&&!gymClosed(d);
  var hn=[gd?"post-entreno":"con el desayuno",st>1?"racha de "+st+" días":""].filter(Boolean).join(" · ");
  return '<article class="meal sup'+(dd.m.cre?' done':'')+'"><div class="meal-h"><button type="button" class="k" data-tog="'+id+'" aria-expanded="'+op+'"><span class="eyebrow">Suplemento</span><b>Creatina · 5 g</b></button>'+
    '<input type="checkbox" class="chk" data-meal="cre"'+(dd.m.cre?' checked':'')+(fut?' disabled title="Aún no llega este día"':locked(d)?' disabled title="Semana pasada: solo para ver"':'')+' aria-label="Marcar creatina como tomada"></div>'+
    '<div class="meal-b"'+(op?'':' hidden')+'><div class="dish"><p>'+(gd?'5 g al terminar el entreno, en un vaso de agua o con la comida de después del gym. El domingo, que no hay gym, tómala con el desayuno.':'Hoy no hay gym: 5 g con el desayuno, en el licuado o en un vaso de agua. En los días de descanso también se toma.')+' Revisa la etiqueta: casi todos los botes traen un scoop de 5 g.</p>'+
    '<p class="tip">Tomarla después de entrenar te ayuda a no olvidarla; lo que más cuenta es no saltarte ningún día. No hace falta fase de carga: con la dosis diaria el músculo se satura en unas 4 semanas. En esas semanas la báscula puede subir un poco más rápido; es agua dentro del músculo, no grasa. Si te sacan química sanguínea, avisa que la tomas: sube un poco la creatinina sin que signifique daño renal.</p></div></div></article>';
}
/* la que agregó cada quien en Mis tomas: con su nombre y sin cantidad (la app no sugiere dosis) */
function creBlockTm(d,x,t){
  var dd=dayDoc(d),fut=ddiff(d,TODAY)>0,id=iso(d)+"cre",op=!!openMeal[id],st=sameDay(d,TODAY)?creStreak():0;
  var hn=[x.post?"post-entreno":t.c==="ent"?"con el desayuno":tmCuando(t).toLowerCase(),st>1?"racha de "+st+" días":""].filter(Boolean).join(" · ");
  return '<article class="meal sup'+(dd.m.cre?' done':'')+'"><div class="meal-h"><button type="button" class="k" data-tog="'+id+'" aria-expanded="'+op+'"><span class="eyebrow">Suplemento</span><b>'+esc(t.n)+'</b><span class="hn">'+hn+'</span></button>'+
    '<input type="checkbox" class="chk" data-meal="cre"'+(dd.m.cre?' checked':'')+(fut?' disabled title="Aún no llega este día"':locked(d)?' disabled title="Semana pasada: solo para ver"':'')+' aria-label="Marcar '+esc(t.n)+'"></div>'+
    '<div class="meal-b"'+(op?'':' hidden')+'><div class="dish">'+(tmCuidado()?'<p>Con una enfermedad, en embarazo o lactancia, pregúntale a tu médico antes de tomarla.</p>':'')+
    '<p class="tip">Lo que más cuenta es no saltarte días, no la hora. Si te sacan química sanguínea, avisa que la tomas: sube un poco la creatinina.</p></div></div></article>';
}
function batBlock(d){
  var dd=dayDoc(d),fut=ddiff(d,TODAY)>0,id=iso(d)+"bat",op=!!openMeal[id],k=KEYS[d.getDay()];
  return '<article class="meal opt'+(dd.m.bat?' done':'')+'"><div class="meal-h"><button type="button" class="k" data-tog="'+id+'" aria-expanded="'+op+'"><span class="eyebrow">Opcional</span><b>Batido de proteína</b><span>≈'+BAT.kcal+' kcal · '+BAT.p+'–24 g prot.</span><span class="hn">'+(GD[k]&&!gymClosed(d)?'post-entreno':'cuando quieras')+'</span></button>'+
    '<input type="checkbox" class="chk" data-meal="bat"'+(dd.m.bat?' checked':'')+(fut?' disabled title="Aún no llega este día"':locked(d)?' disabled title="Semana pasada: solo para ver"':'')+' aria-label="Marcar batido de proteína como tomado"></div>'+
    '<div class="meal-b"'+(op?'':' hidden')+'>'+chips([["MB",3]])+'<div class="dish"><p>1 scoop (≈ 30 g) de proteína en polvo en 250–300 ml de agua. '+(GD[k]&&!gymClosed(d)?'Tómalo al salir del gym.':'Hoy no hay gym: tómalo a la hora que te acomode.')+'</p>'+
    '<p class="tip">Es un extra sobre tus '+fmt.format(KCAL)+' kcal. Si lo tomas a diario y en 2 semanas subes más de 0.4 kg por semana, quita 1 porción de cereal de la cena (por ejemplo, 1 tortilla de maíz), o úsalo en vez del pollo o el atún de una comida (1 scoop = 3 equivalentes de carne muy baja en grasa). Si lo marcas, se suma a tus anillos de hoy.</p></div></div></article>';
}
function mealBlock(d,k){
  var V=DV(d),dd=dayDoc(d),o=mealOpts(d,k),t=V.T[k],q=mealKP(d,k),DY=DAYS[d.getDay()],hn=(V.HNOTE[hk(d)]||{})[k]||"",fut=ddiff(d,TODAY)>0,id=iso(d)+k,op=!!openMeal[id],pl=prLista(dd,k),oc=pl.length?2:ocOf(dd,k),qe=oc?mealEat(d,k,dd):q;
  return '<article class="meal'+(dd.m[k]?' done':'')+'"><div class="meal-h"><button type="button" class="k" data-tog="'+id+'" aria-expanded="'+op+'"><span class="eyebrow">'+mealName(d,k)+'</span><b>'+(pl.length?esc(pl.map(function(q){return q.x.n;}).join(", ")):oc?'Otra cosa <em class="swt">'+OCN[oc]+'</em>':o[0].t+(o[2]?' <em class="swt">cambiada</em>':''))+'</b><span>'+(SN?'':pl.length?fmt.format(qe.k)+' kcal · '+qe.p+' g prot.':oc?'≈'+qe.k+' kcal · ≈'+qe.p+' g prot.':q.k+' kcal · '+q.p+' g prot.')+'</span>'+'</button>'+
    '<input type="checkbox" class="chk" data-meal="'+k+'"'+(dd.m[k]?' checked':'')+(fut?' disabled title="Aún no llega este día"':locked(d)?' disabled title="Semana pasada: solo para ver"':'')+' aria-label="Marcar '+mealName(d,k).toLowerCase()+' como comida"></div>'+
    '<div class="meal-b"'+(op?'':' hidden')+'>'+(pl.length?'':(hn?'<p class="small muted">'+hn+'</p>':'')+(k==="com"?cchComH(d):'')+(t.eq?chips(t.eq):'')+'<div class="dish"><p>'+o[0].d+'</p>'+(o[0].tip?'<p class="tip">'+o[0].tip+'</p>':'')+'</div>'+
    (o[1]?'<details class="alt"><summary>'+(o[2]?'Lo que tocaba hoy':V.FAM?(V.FAM===o[0]?'Lo del menú, si cocinas tú':'Otra opción'):'Otra opción con los mismos equivalentes')+'</summary>'+dish(o[1])+'</details>':'')+
    '<button type="button" class="btn ghost sm swb" data-swo="'+id+'" aria-expanded="'+!!swOpen[id]+'">'+ic("swap")+(o[2]?'Cambiar otra vez':'Cambiar por otra '+mealName(d,k).toLowerCase())+'</button>'+
    (swOpen[id]?'<div class="swl" role="list">'+allMeals(k,d).map(function(x){var on=x.o.t===o[0].t;return '<button type="button" role="listitem" data-sw="'+k+'" data-t="'+esc(x.o.t)+'" aria-pressed="'+on+'"><b>'+x.o.t+'</b><span>'+x.src+'</span></button>';}).join("")+'</div>':''))+   /* con productos en vez de esta comida no se enseña el platillo del plan */
    (fut||pl.length?'':ocH(k,oc,q))+prMealH(k,dd)+
    '</div></article>';
}
/* "Comí otra cosa": 3 tamaños contra lo que tocaba; tocar el mismo otra vez lo quita */
function ocH(k,oc,q){return '<div class="ocb"><span class="small muted">¿Comiste otra cosa?</span><div class="seg" role="group" aria-label="Comí otra cosa: tamaño">'+[1,2,3].map(function(v){return '<button type="button" data-oc="'+k+'" data-v="'+v+'" aria-pressed="'+(oc===v)+'">'+OCN[v]+'</button>';}).join("")+'</div>'+
  (oc&&SN?'<p class="small muted">Cuenta como comida hecha. <button type="button" class="lnk" data-oc="'+k+'" data-v="0">Era lo del plan</button></p>':oc?'<p class="small muted">Cuenta como comida hecha con ≈'+Math.round(q.k*OCF[oc])+' kcal y ≈'+Math.round(q.p*OCF[oc])+' g de proteína ('+(oc===2?'lo mismo que':oc===1?'la mitad de':'1½ veces')+' lo que tocaba). <button type="button" class="lnk" data-oc="'+k+'" data-v="0">Era lo del plan</button></p>':
  more("ocq","¿Cómo se cuenta?",'<p class="small muted">Chica = la mitad de lo que tocaba, normal = lo mismo, grande = 1½ veces. Es un cálculo aproximado: lo importante es que lo anotes.</p>'))+'</div>';}
function gymBlock(d,k){
  var g=GDat(d)[k],tot=planTotal(d)||entTotal(k,d),ds=doneSets(d),fut=ddiff(d,TODAY)>0,dd=dayDoc(d),st="";
  if(dd.ss&&dd.se)st="duró "+dur(Math.round((dd.se-dd.ss)/60000));else if(dd.ss&&sameDay(d,TODAY))st="en curso desde "+hhmm(dd.ss);
  return '<div class="gymcard">'+(st?'<div class="h"><span class="r mono small" style="color:var(--gym)">'+st+'</span></div>':'')+'<div class="h"><b>'+esc(g.t)+'</b><span class="r mono small muted">'+ds+'/'+tot+' series</span></div><div class="prog"><i style="width:'+Math.min(100,ds/tot*100)+'%"></i></div>'+
    '<div class="gbtns"><button class="btn pri" type="button" data-start="'+k+'">'+ic("play")+(locked(d)?'Ver entreno':ds?'Seguir entreno':fut?'Ver entreno':'Empezar entreno')+'</button>'+(ds?'':'<button class="btn ghost" type="button" data-gc="1">'+ic("lock")+'Gym cerrado</button>')+(ds||locked(d)||ddiff(d,TODAY)<0||typeof vjAbrir!=="function"?'':'<button class="btn ghost vjbtn-g" type="button" data-vj="abrir">'+VJI.maleta+'De viaje</button><button class="btn ghost" type="button" data-pz="abrir">Pausar</button>')+'</div></div>';
}
function gymClosedBlock(d,k){var g=GDat(d)[k]||GD[k];return '<div class="gymcard gcl"><div class="h"><span class="eyebrow">Entreno · '+esc(g.t)+'</span></div><div class="h"><b>Gym cerrado</b></div><p class="small muted">No cuenta en tu racha.</p><div class="gbtns"><button class="btn ghost sm" type="button" data-gc="0">Deshacer</button></div></div>';
}
function renderTimeline(){
  var d=selDay,its=dayItems(d),isT=sameDay(d,TODAY),n=nowMin(),past=ddiff(d,TODAY)<0,dd=dayDoc(d),h="",nowPut=false,rel=relName(d);
  $("tlh").textContent=rel==="Hoy"?"Tu día":rel?rel:DAYS[d.getDay()].n+" "+d.getDate();
  $("tlsub").textContent="";
  var hidN=0,tlH=function(x){if(!isT||tlPast)return false;var g=x.e<=n;if(!g)return false;
    if(x.type==="cls"||x.type==="wake"||x.type==="prep"||x.type==="batch")return true;
    if(x.type==="meal")return !!dd.m[x.k];if(x.type==="cre")return !!dd.m.cre;if(x.type==="dep")return depHecho(d,x.k);if(x.type==="bat")return !!dd.m.bat;
    if(x.type==="gym"&&vjDia(d))return vjHechas(d)>=vjTotal(d);
    if(x.type==="gym"){var t0=planTotal(d)||entTotal(x.k,d);return x.cl||(t0&&doneSets(d)>=t0);}return false;};
  its.forEach(function(x){
    if(tlH(x)){hidN++;return;}
    if(isT&&!nowPut&&x.s>n){nowPut=true;h+='<div class="ti now"><div class="tm">'+pad(Math.floor(n/60))+":"+pad(n%60)+'</div><div class="rail"><span class="dot"></span></div><div class="bd"><div class="ln"></div></div></div>';}
    var gone=past||(isT&&x.e<=n);
    if(x.type==="cls"){h+='<div class="ti cls'+(gone?' past':'')+'"><div class="tm">'+x.a+'</div><div class="rail"><span class="dot"></span></div><div class="bd"><div class="cls-b"><b>'+x.t+'</b><span class="mono">'+x.a+'–'+x.b+'</span></div></div></div>';return;}
    if(x.type==="dep"){h+=depTlHTML(d,x,gone);return;}
    if(x.type==="bat"){h+='<div class="ti'+(dd.m.bat?' done':'')+(gone?' past':'')+'" style="--ic:var(--ok)"><div class="tm">'+x.a+(x.post?'<small>al terminar</small>':'')+'</div><div class="rail"><span class="dot"></span></div><div class="bd">'+batBlock(d)+'</div></div>';return;}
    if(x.type==="cre"){h+='<div class="ti'+(dd.m.cre?' done':'')+(gone?' past':'')+'" style="--ic:var(--d-jue)"><div class="tm">'+x.a+(x.post?'<small>al terminar</small>':'')+'</div><div class="rail"><span class="dot"></span></div><div class="bd">'+creBlock(d,x)+'</div></div>';return;}
    if(x.type==="meal"){h+='<div class="ti'+(dd.m[x.k]?' done':'')+(gone?' past':'')+'" style="--ic:var(--food)"><div class="tm">'+x.a+'</div><div class="rail"><span class="dot"></span></div><div class="bd">'+mealBlock(d,x.k)+'</div></div>';return;}
    if(x.type==="gym"&&vjDia(d)){h+=vjTlHTML(d,x,gone);return;}
    if(x.type==="gym"&&x.cl){h+='<div class="ti gcl'+(gone?' past':'')+'" style="--ic:var(--muted)"><div class="tm">'+x.a+'<small>cerrado</small></div><div class="rail"><span class="dot"></span></div><div class="bd">'+gymClosedBlock(d,x.k)+'</div></div>';return;}
    if(x.type==="gym"){var tot=planTotal(d)||entTotal(x.k,d),ds=doneSets(d);h+='<div class="ti'+(tot&&ds>=tot?' done':'')+(gone?' past':'')+'" style="--ic:var(--gym)"><div class="tm">'+x.a+'<small>'+GMat(d)[x.k]+' min</small></div><div class="rail"><span class="dot"></span></div><div class="bd">'+gymBlock(d,x.k)+'</div></div>';return;}
    if(x.type==="wake"||x.type==="sleep"){var tt=itemTitle(d,x);h+='<div class="ti cls sue'+(gone?' past':'')+'"><div class="tm">'+x.a+'</div><div class="rail"><span class="dot"></span></div><div class="bd"><div class="cls-b">'+ic(x.type==="wake"?"sun":"moon")+'<b>'+tt[0]+'</b></div></div></div>';return;}
    var V=DV(d),ck=cookOf(d,x.type==="prep"?"prep":"batch"),M=ck.M;
    if(x.type==="prep"&&!ck.H){h+='<div class="ti'+(gone?' past':'')+'" style="--ic:var(--muted)"><div class="tm">'+x.a+'</div><div class="rail"><span class="dot"></span></div><div class="bd"><div class="mini"><b>'+V.wedT+' · '+ck.min+' min</b><p>'+V.WED_BASE+M.wed+'</p></div></div></div>';return;}
    if(x.type==="prep"){h+='<div class="ti'+(gone?' past':'')+'" style="--ic:var(--muted)"><div class="tm">'+x.a+'<small>'+ck.min+' min</small></div><div class="rail"><span class="dot"></span></div><div class="bd"><div class="mini"><b>'+V.wedT+': Menú '+V.lab(ck.mi)+' · '+(ck.v?'solo cenas':M.n)+'</b><button class="btn food sm" type="button" data-batch="'+iso(d)+'">Ver pasos</button></div></div></div>';return;}
    var bTxt=ck.H?'La cena de hoy y lo de lunes a miércoles, todo al refri. De jueves a sábado toca el Menú '+V.lab(V.weekPair(d)[1])+' y se cocina el miércoles.':M.short+'. Lo de lunes a miércoles va al refri; lo de jueves a sábado, al congelador.';
    h+='<div class="ti'+(gone?' past':'')+'" style="--ic:var(--food)"><div class="tm">'+x.a+'<small>'+batchDur(ck.min)+'</small></div><div class="rail"><span class="dot"></span></div><div class="bd"><div class="mini"><b>Cocinar el Menú '+V.lab(ck.mi)+': '+(ck.v?'solo cenas':M.n)+'</b><button class="btn food sm" type="button" data-batch="'+iso(d)+'">Ver pasos</button></div></div></div>';
  });
  if(isT&&!nowPut)h+='<div class="ti now"><div class="tm">'+pad(Math.floor(n/60))+":"+pad(n%60)+'</div><div class="rail"><span class="dot"></span></div><div class="bd"><div class="ln"></div></div></div>';
  if(isT&&(hidN||tlPast))h='<button type="button" class="tlpast" data-tlpast>'+(tlPast?'Ocultar lo que ya pasó':'Ver lo que ya pasó ('+hidN+')')+'</button>'+h;
  $("tl").innerHTML=h;
}
var tlPast=false;
document.addEventListener("click",function(e){if(e.target.closest("[data-tlpast]")){tlPast=!tlPast;renderTimeline();}});
function addWater(v){var dd=dayDoc(selDay),n=Math.max(0,Math.min(10000,waterMl(dd)+v));dd.ml=n;dd._auth=Date.now();saveDay(selDay);renderHabits();if(v>0)sfx("agua");if(v>0)toast("+"+fmt.format(v)+" ml · llevas "+fmt.format(n)+" ml");}
/* jarra: se llena hacia la meta y se derrama cuando la pasas */
function jugSVG(ml,sf){sf=sf||"";/* sf: sufijo de los id cuando hay dos jarras en pantalla (mosaico y panel) */
  var f=Math.min(1,ml/agE()),over=!!agM()&&ml>agM(),top=26,bot=138,y=bot-f*(bot-top),extra=ml-agE();
  var body='M11 13 C17 17 23 23 24 31 C20 44 18 54 18 70 C18 104 22 124 30 133 Q35 138 46 138 H74 Q85 138 90 133 C98 124 102 104 102 70 C102 46 96 34 92 20 Q60 15 35 17 C27 16 18 13.5 11 13 Z';
  var wave='M-80 0 Q-70 -4 -60 0 T-40 0 T-20 0 T0 0 T20 0 T40 0 T60 0 T80 0 T100 0 T120 0 T140 0 T160 0 V130 H-80 Z';
  var ticks=[1,2,3,4,5].filter(function(n){return n*1000<agE();}).map(function(n){var ty=bot-(n*1000/agE())*(bot-top);return '<line class="jt" x1="84" x2="96" y1="'+ty+'" y2="'+ty+'"/>';}).join("");
  var bub=f>0.08?[[40,60,0],[62,85,.8],[78,45,1.6],[52,100,2.3]].map(function(b){return '<circle class="bub" cx="'+b[0]+'" cy="'+b[1]+'" r="'+(1.6+((b[0]%3)*.5))+'" style="animation-delay:'+b[2]+'s"/>';}).join(""):'';
  var mega=over&&extra>=1000,sp=function(c,x,y,r,dx,dy,dl){return '<circle class="'+c+'" cx="'+x+'" cy="'+y+'" r="'+r+'" style="--dx:'+dx+'px;--dy:'+dy+'px;animation-delay:'+dl+'s"/>';};
  /* desborde: con poco de más el agua rebasa el pico en un chorro; con 1 litro o más se derrama por todos lados */
  var spill=!over?'':mega?'<g class="spill mega">'+
      '<path class="casc" d="M24 29 C19 44 15.5 54 15.5 70 C15.5 104 19 124 28 136"/><path class="casc" d="M93 19 C99 34 104.5 46 104.5 70 C104.5 104 101 124 92 136"/><path class="cflow" d="M24 29 C19 44 15.5 54 15.5 70 C15.5 104 19 124 28 136"/><path class="cflow c2" d="M93 19 C99 34 104.5 46 104.5 70 C104.5 104 101 124 92 136"/>'+
      '<ellipse class="puddle" cx="55" cy="149" rx="'+Math.min(80,58+(extra-1000)/50)+'" ry="6.5"/><ellipse class="rip" cx="55" cy="149" rx="40" ry="4"/><ellipse class="rip r2" cx="-4" cy="149" rx="14" ry="2.5"/>'+
      '<path class="crest" d="M9 13 Q14 4 26 6 Q34 -1 46 4 Q56 -3 66 3 Q78 -2 86 6 Q96 8 94 19 Q60 24 30 21 Q18 19 9 13 Z"/>'+
      '<path class="strm big" d="M11 9 C-4 10 -13 44 -12 148 H-3 C-4 66 0 26 14 15 Z"/><path class="sflow" d="M7 12 C-3 20 -8 54 -7.5 142"/>'+
      sp('spr',30,4,2,-6,-12,0)+sp('spr',60,1,1.8,3,-14,.4)+sp('spr',84,5,2.2,8,-10,.8)+sp('spr',46,2,1.5,-2,-16,1.2)+
      sp('spl',-8,146,2.2,-14,-10,0)+sp('spl',-6,146,1.8,10,-13,.3)+sp('spl',22,146,2,-10,-9,.6)+sp('spl',90,146,2.2,14,-11,.15)+sp('spl',98,146,1.6,-8,-8,.5)+sp('spl',-4,146,1.6,-20,-6,.75)+
    '</g>'
    :'<g class="spill">'+
      '<path class="crest" d="M11 13 Q15 9 28 8.5 Q60 5 87 12.5 Q95 15.5 92 19.5 Q60 23 30 21 Q19 18 11 13 Z"/>'+
      '<path class="drip" d="M23 27 C20 36 18 46 17.6 58"/><circle class="dripd" cx="17.6" cy="60" r="1.8"/>'+
      '<ellipse class="puddle" cx="16" cy="149" rx="'+Math.min(40,16+extra/30)+'" ry="4"/><ellipse class="rip" cx="0" cy="148" rx="12" ry="2.2"/>'+
      '<path class="strm" d="M11 11 C2 14 -1.5 42 -1.2 147 H1.6 C1.8 62 4 24 13.5 15.5 Z"/><path class="sflow" d="M9 13.5 C2.5 22 0.3 52 0.2 142"/>'+
      sp('spl',0,146,1.5,-8,-7,0)+sp('spl',1,146,1.3,7,-8,.35)+sp('spl',0,146,1.1,-4,-10,.7)+
    '</g>';
  return '<div class="jug'+(over?' over':'')+(mega?' mega':'')+(f>=1&&agM()?' full':'')+'" role="img" aria-label="Jarra de agua: '+fmt.format(ml)+(agM()?' de '+fmt.format(agE()):'')+' ml'+(over?', te pasaste '+fmt.format(extra)+' ml':'')+'">'+
    '<svg viewBox="-10 0 140 156" aria-hidden="true"><defs>'+
      '<clipPath id="jugclip'+sf+'"><path d="'+body+'"/></clipPath>'+
      '<linearGradient id="jwg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="wg0"/><stop offset="1" class="wg1"/></linearGradient>'+
      '<linearGradient id="jglass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="gl0"/><stop offset=".5" class="gl1"/><stop offset="1" class="gl2"/></linearGradient>'+
    '</defs>'+
    '<clipPath id="jhclip'+sf+'"><rect x="90" y="'+(over?0:y)+'" width="40" height="160"/></clipPath>'+
    '<path class="jh2" d="M97 40 C124 40 126 104 98 106"/><path class="jh" d="M97 40 C124 40 126 104 98 106"/><path class="jhw" clip-path="url(#jhclip'+sf+')" d="M97 40 C124 40 126 104 98 106"/><path class="jhs" d="M108 50 C116 58 117 86 110 96"/>'+
    '<path class="jglass" d="'+body+'"/>'+
    '<g clip-path="url(#jugclip'+sf+')"><g class="jw" style="transform:translateY('+(over?top-6:y)+'px)"><path class="w2" d="'+wave+'"/><path class="w1" d="'+wave+'" fill="url(#jwg)"/>'+bub.replace(/cy="(\d+)"/g,function(m,v){return 'cy="'+(+v*0.8)+'"';})+'</g>'+ticks+'</g>'+
    '<path class="jo" d="'+body+'"/><path class="jin" d="'+body+'" transform="translate(60 80) scale(.955) translate(-60 -80)"/><path class="jbase" d="M33 134 Q36 137 46 137 H74 Q84 137 87 134"/><path class="jrim" d="M92 20 Q60 15 35 17 C27 16 18 13.5 11 13 C18 15.5 25 19 31 22 Q60 26.5 92 20"/><path class="jlip" d="M35 17 C27 16 18 13.5 11 13 C17 17 23 23 24 31"/>'+
    '<path class="jshine" d="M30 42 C25 62 25 98 31 122"/><path class="jshine s2" d="M38 34 C36 40 35 46 35 52"/>'+
    spill+'</svg><span class="jl"><b>'+(over?'+'+fmt.format(extra):fmt.format(ml))+'</b> '+(over?'ml de más':'ml')+'</span></div>';
}
/* tazas de café del día (opcional, solo registro; 12 nov 2026). dd.m.caf viene de la tarjeta vieja = 1 taza */
/* taza dibujada: llena (con café) o vacía (contorno punteado) */
var cafPop=false;
function mugSVG(on){return '<svg viewBox="0 0 44 44" aria-hidden="true">'+(on?'<path class="stm" d="M15 9c-2-2.2 2-3.8 0-6M21 9c-2-2.2 2-3.8 0-6M27 9c-2-2.2 2-3.8 0-6"/>':'')+'<ellipse class="sau" cx="21" cy="39" rx="16" ry="2.6"/><path class="hdl" d="M32 18h2.6a4.8 4.8 0 0 1 0 9.6H31.4"/><path class="bod" d="M8 14h24v12.5A10.5 10.5 0 0 1 21.5 37h-3A10.5 10.5 0 0 1 8 26.5Z"/>'+(on?'<ellipse class="cof" cx="20" cy="14.6" rx="11" ry="2.4"/><path class="shn" d="M11.5 18v7.5a7 7 0 0 0 3 5.8"/>':'')+'</svg>';}
function cafN(dd){return dd.cf!=null?dd.cf:(dd.m&&dd.m.caf?1:0);}
function addCaf(v){var dd=dayDoc(selDay),n=Math.max(0,Math.min(20,cafN(dd)+v));dd.cf=n;if(dd.m)delete dd.m.caf;dd._auth=Date.now();saveDay(selDay);cafPop=v>0;renderHabits();if(v>0)sfx("cafe");if(v>0)toast(n===1?"Primer café del día":"Llevas "+n+" cafés hoy");}
/* meta de agua (22 dic 2026): cada quien la cambia en Hoy › Agua (cfg.ag; 0 = sin meta). De fábrica 3 litros; quien dijo que tiene una
   enfermedad que necesita dieta empieza sin meta, porque con algunas (riñón, corazón) el médico limita los líquidos.
   agM() = la meta (0 si no hay); agE() = hasta dónde llega la barra y la jarra */
function agM(){var v=(sget("cfg")||{}).ag;return typeof v==="number"?v:PF.BV&&PF.BV.salud?0:3000;}
function agE(){return agM()||3000;}
function waterMl(dd){return dd.ml!=null?dd.ml:(dd.w||0)*375;}
/* agua deslizando la barra (pedido por Marcos el 21 dic 2026: "que también se pueda agregar deslizando la barra para aumentar o reducir").
   La barra de Agua tiene una bolita: arrástrala (o toca la barra) y sube o baja de 50 en 50 ml; la jarra y el total cambian en vivo y al soltar se guarda en dd.ml
   como los botones. Si ya pasaste la meta y dejas la bolita al final, no se baja a la meta. Teclado: flechas ±50, Re Pág/Av Pág ±250, Inicio/Fin. */
var WSTEP=50,wsd=null;
function wsdHTML(ml){var pc=Math.min(100,ml/agE()*100),tk="";
  for(var l=0;l*1000<=agE();l++)tk+='<span style="left:'+(l*1000/agE()*100)+'%">'+(l?l+' L':'0')+'</span>';
  return '<div class="wsd" id="wsd" role="slider" tabindex="0" aria-label="Agua: desliza para subir o bajar" aria-valuemin="0" aria-valuemax="'+agE()+'" aria-valuenow="'+ml+'" aria-valuetext="'+fmt.format(ml)+' ml">'+
    '<div class="wsdt"><div class="wbar"><i style="width:'+pc+'%"></i></div><span class="wsdk" style="left:'+pc+'%"><b class="wsdb">'+fmt.format(ml)+' ml</b>'+
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="wsdc" d="M5 9 2 12l3 3M19 9l3 3-3 3"/><path class="wsdg" d="M12 5c2.6 3.2 4 5.4 4 7.3a4 4 0 0 1-8 0C8 10.4 9.4 8.2 12 5Z"/></svg></span></div>'+
    '<div class="wsdl" aria-hidden="true">'+tk+'</div></div>';}
/* valor según dónde está el dedo; al final de la barra respeta lo que ya llevabas si pasaste la meta */
function wsdVal(x,from){var t=document.querySelector("#wsd .wsdt");if(!t)return from;var r=t.getBoundingClientRect(),f=r.width?Math.max(0,Math.min(1,(x-r.left)/r.width)):0,v=Math.round(f*agE()/WSTEP)*WSTEP;return v>=agE()&&from>agE()?from:v;}
/* pinta en vivo sin guardar: barra, bolita, globito, total y jarra del panel de Agua */
function wsdShow(n){var el=$("wsd");if(!el)return;var pc=Math.min(100,n/agE()*100),i=el.querySelector(".wbar i"),k=el.querySelector(".wsdk"),b=el.querySelector(".wsdb"),t=document.querySelector("#lbbox .wmlt"),j=document.querySelector("#lbbox .jug");
  if(i)i.style.width=pc+"%";if(k)k.style.left=pc+"%";if(b)b.textContent=fmt.format(n)+" ml";
  el.setAttribute("aria-valuenow",n);el.setAttribute("aria-valuetext",fmt.format(n)+" ml");
  if(t){var ok=!!agM()&&n>=agM();t.textContent=fmt.format(n);t.classList.toggle("ok",ok);}
  if(j&&j._ml!==n){var w=document.createElement("div");w.innerHTML=jugSVG(n,"p");var nj=w.firstChild;nj._ml=n;j.parentNode.replaceChild(nj,j);}}
/* guarda el total nuevo (como addWater) y avisa cuánto cambió */
function setWater(n,from){var dd=dayDoc(selDay),v;n=Math.max(0,Math.min(10000,Math.round(n)));v=n-from;if(!v){renderHabits();return;}
  dd.ml=n;dd._auth=Date.now();saveDay(selDay);renderHabits();if(v>0)sfx("agua");toast((v>0?"+":"−")+fmt.format(Math.abs(v))+" ml · llevas "+fmt.format(n)+" ml");}
var wsdFin=0;/* cuándo soltaste la bolita: ese toque no debe cerrar el panel */
function wsdEnd(ok){var s=wsd;wsd=null;if(!s)return;wsdFin=Date.now();if(s.raf)cancelAnimationFrame(s.raf);if(ok&&s.n!=null)setWater(s.n,s.from);else renderHabits();}
$("lbbox").addEventListener("pointerdown",function(e){var el=e.target.closest("#wsd");if(!el||(e.button!=null&&e.button>0))return;
  wsd={id:e.pointerId,from:waterMl(dayDoc(selDay)),n:null,raf:0};try{el.setPointerCapture(e.pointerId);}catch(_){}el.classList.add("drag");
  wsd.n=wsdVal(e.clientX,wsd.from);wsdShow(wsd.n);});
document.addEventListener("pointermove",function(e){if(!wsd||e.pointerId!==wsd.id)return;var n=wsdVal(e.clientX,wsd.from);if(n===wsd.n)return;wsd.n=n;
  if(!wsd.raf)wsd.raf=requestAnimationFrame(function(){if(wsd){wsd.raf=0;wsdShow(wsd.n);}});});
document.addEventListener("pointerup",function(e){if(wsd&&e.pointerId===wsd.id)wsdEnd(true);});
/* si el teléfono decide que era scroll, no se guarda nada */
document.addEventListener("pointercancel",function(e){if(wsd&&e.pointerId===wsd.id)wsdEnd(false);});
$("lbbox").addEventListener("keydown",function(e){if(!e.target||e.target.id!=="wsd")return;var from=waterMl(dayDoc(selDay)),d={ArrowRight:WSTEP,ArrowUp:WSTEP,ArrowLeft:-WSTEP,ArrowDown:-WSTEP,PageUp:250,PageDown:-250}[e.key],n;
  if(d!=null)n=from+d;else if(e.key==="Home")n=0;else if(e.key==="End")n=Math.max(from,agE());else return;
  e.preventDefault();setWater(n,from);var s=$("wsd");if(s)s.focus();});
/* medicamentos y suplementos de Hoy: renderMed() está en tomas.js */
function wqDay(d){var k=KEYS[d.getDay()];return k==="lun"||k==="mie"||k==="vie";}
function wqCount(){var W=getDoc("weights",{e:[]});return W.e.filter(function(r){var d=fromIso(r[0]);return ddiff(d,CHG)>=0&&ddiff(d,REV)<0;}).length;}
function renderWq(){var el=$("wq");if(!el)return;if(SN){el.hidden=true;el.innerHTML="";return;}var d=selDay,rev=sameDay(TODAY,REV)&&sameDay(d,TODAY);
  if(!sameDay(d,TODAY)||!(wqDay(d)||rev)){el.hidden=true;el.innerHTML="";return;}
  var W=getDoc("weights",{e:[]}),r=W.e.filter(function(x){return x[0]===iso(TODAY);})[0],sub=ddiff(TODAY,CHG)<0?"Desde el lunes 9 cuentan para la revisión del domingo 22 nov":ddiff(TODAY,REV)<0?"Llevas "+wqCount()+" de 6 para la revisión del domingo 22 nov":"Tu ritmo está en Progreso";
  el.hidden=false;el.className="med wqm"+(r?" on":"");
  if(rev&&!wqDay(d)){el.innerHTML='<button type="button" class="medb" data-wqgo="1"><span class="mck">'+ic("scale")+'</span><span class="mtx"><b>Hoy toca revisar tu peso</b><span>Compara tus promedios semanales con la meta en Progreso</span></span><span class="mun">Ver</span></button>';return;}
  el.innerHTML=r?'<button type="button" class="medb" data-wqgo="1"><span class="mck">'+ic("check")+'</span><span class="mtx"><b>Peso: '+bw(r[1])+' '+bwU()+'</b></span><span class="mun">Ver</span></button>'
    :'<form class="medb wqf" id="wqf"><span class="mck">'+ic("scale")+'</span><span class="mtx"><b>Pésate</b><span>En ayunas</span></span><span class="wq wqin"><input type="number" inputmode="decimal" step="0.1" '+bwMinMax()+' id="wqi" placeholder="'+((lastWeight()||BASEKG)?bw(lastWeight()||BASEKG):'')+'" aria-label="Peso de hoy en '+bwName()+'"><span class="muted small">'+bwU()+'</span><button class="btn pri sm" type="submit">Guardar</button></span></form>';
}
$("wq").addEventListener("submit",function(e){e.preventDefault();var v=parseFloat(($("wqi").value||"").replace(",","."));if(!bwOk(v)){toast("Escribe tu peso en "+bwName()+", por ejemplo "+bwEx());return;}
  addWeight(iso(TODAY),fromU(v));renderWq();toast("Peso guardado: "+kgs(v)+" "+bwU());});
$("wq").addEventListener("click",function(e){if(!e.target.closest("[data-wqgo]"))return;setPgSeg("res");show("progreso");var c=$("pgw");if(c)c.scrollIntoView({block:"start"});});
/* ===== F2 · no faltar dos veces seguidas ===== */
/* el último día de gym anterior a t (hasta 7 días atrás) que no se cumplió; null si no hay falta */
/* srTxt: "3 × 8–12" → "3 series de 8–12 reps" (y "3 × 30–60 s" → "3 series de 30–60 s"), para quien no conoce la notación */
function srTxt(s){var m=/^(\d+)\s*×\s*(.+)$/.exec(String(s||"").trim());if(!m)return s;var r=m[2].trim();return m[1]+" series de "+r+(/\d$/.test(r)?" reps":"");}
function faltaPrev(t){
  /* perfiles de la bienvenida: no cuenta como "no entrenaste" un día antes de que existiera tu plan */
  var ini=PF.BV&&/^\d{4}-\d\d-\d\d$/.test(PF.BV.fecha||"")?PF.BV.fecha:"";
  for(var i=1;i<=7;i++){
    var d=addD(t,-i),st=dayStat(d);
    if(ini&&iso(d)<ini)return null;
    if(st.pre||st.pz)return null;
    if(st.cl)continue;
    if(!st.gd)continue;
    return st.go?null:{d:d,i:i};
  }
  return null;
}
function renderFalta(){
  var el=$("falta");if(!el)return;
  var ok=sameDay(selDay,TODAY)&&!locked(TODAY)&&planKey(TODAY)!=null&&!pzOf(TODAY)&&doneSets(TODAY)===0;
  var pv=ok?faltaPrev(TODAY):null;
  if(!pv){el.hidden=true;el.innerHTML="";return;}
  var pk=planKey(TODAY);
  var h='<p class="small"><b>'+(pv.i===1?"Ayer":"El "+DAYS[pv.d.getDay()].n.toLowerCase())+' no entrenaste.</b> Hoy toca.</p><div class="falta-b">';
  if(pk!=="sup")h+='<button class="btn pri sm" type="button" data-falta="sup">Sesión corta (30–40 min)</button>';
  h+='<button class="btn ghost sm" type="button" data-falta="go">Rutina completa</button></div>';
  el.innerHTML=h;el.hidden=false;
}
$("falta").addEventListener("click",function(e){
  var b=e.target.closest("[data-falta]");if(!b)return;
  if(b.dataset.falta==="sup"){setRK(TODAY,"sup");wsel="sup";wtoday=false;wfor=null;toast("Sesión corta lista: 30–40 min y cuenta como entreno");show("entreno");return;}
  wsel=planKey(TODAY)||wsel;wtoday=false;wfor=null;show("entreno");
});
/* aviso en la noche (90 min antes de dormir) si el día tocaba gym y no se marcó */
function faltaAv(d,add){
  if(ddiff(d,START)<0||!planKey(d)||pzOf(d)||gymClosed(d)||doneSets(d)>0)return;
  var nd=null,n=0;
  for(var j=1;j<=7;j++){var x=addD(d,j);if(planKey(x)){nd=x;n=j;break;}}
  var cuerpo="Si fuiste, márcalo en Entreno. Si no, no pasa nada: "+(nd?(n===1?"mañana":"el "+DAYS[nd.getDay()].n.toLowerCase())+" toca entrenar, aunque sea la sesión corta de 30–40 min.":"ve a tu siguiente entreno, aunque sea a la sesión corta.");
  add(mins(sueOf(d)[1])-90,"falta","¿Hoy no entrenaste?",cuerpo);
}
/* ===== fin F2 ===== */

var agOpen=false;
function agPon(v){var C=cp(sget("cfg")||{});C.ag=v;sput("cfg",C);agOpen=false;renderHabits();toast(v?"Tu meta: "+fmt.format(v)+" ml al día":"Sin meta de agua");}
/* Hoy › Agua y Café son mosaicos (27 dic 2026, elegido por Marcos): el de Agua suma 250 de un toque y se abre en un panel (mosaicos.js)
   con la barra, los otros botones, otra cantidad y la meta */
function agSolo(){return ddiff(selDay,TODAY)>0||locked(selDay);}
function agNum(ml){return '<div class="agn"><b class="wmlt'+(agM()&&ml>=agM()?' ok':'')+'">'+fmt.format(ml)+'</b><span>'+(agM()?'de '+fmt.format(agM())+' ml':'ml')+'</span></div>';}
function agMed(){return PF.BV&&PF.BV.salud?'<p class="small muted">Toma la que te indicó tu médico: con algunas enfermedades hay que limitarla.</p>':'';}
function agPanel(){var ml=waterMl(dayDoc(selDay));
  return '<div class="agt">'+jugSVG(ml,"p")+agNum(ml)+'</div>'+agMed()+wsdHTML(ml)+
    '<div class="wadd">'+[250,500,1000].map(function(v){return '<button type="button" class="btn ghost" data-ml="'+v+'">+'+fmt.format(v)+'</button>';}).join("")+'</div>'+
    '<div class="pnll"><details class="wmore"><summary>Otra cantidad</summary><form class="wcus" id="wcus"><input type="number" inputmode="numeric" step="1" min="1" max="5000" id="wmli" placeholder="Otra" aria-label="Mililitros de agua"><span>ml</span><button class="btn ghost sm" type="submit">Sumar</button><button class="btn ghost sm" type="button" data-ml="-250"'+(ml?'':' disabled')+' aria-label="Quitar 250 ml">−250</button></form></details>'+
    '<details class="wmore" id="agd"'+(agOpen?' open':'')+'><summary>'+(agM()?'Cambiar mi meta':'Poner una meta')+'</summary><form class="wcus" id="agf"><input type="number" inputmode="numeric" step="50" min="500" max="6000" id="agi" value="'+(agM()||'')+'" placeholder="ml al día" aria-label="Meta de agua en mililitros al día"><span>ml</span><button class="btn ghost sm" type="submit">Guardar</button>'+(agM()?'<button class="btn ghost sm" type="button" data-ml="meta0">Sin meta</button>':'')+'</form></details></div>';}
function renderHabits(){
  var dd=dayDoc(selDay),ml=waterMl(dd),ro=agSolo(),dis=ro?' disabled':'',cf=cafN(dd);
  $("habits").innerHTML='<div class="mosh"><h3>Agua</h3>'+(ro?'':pnlBtn("ag","Agua: más opciones"))+'</div>'+jugSVG(ml)+agNum(ml)+agMed()+
    (ro?'':'<button type="button" class="btn pri" data-ml="250">+250 ml</button>');
  $("cafc").innerHTML='<div class="mosh"><h3>Café</h3><span class="mug'+(cafPop?' pop':'')+'">'+mugSVG(cf>0)+'</span></div>'+
    '<div class="cfs" role="group" aria-label="'+cf+' '+(cf===1?'taza':'tazas')+' de café hoy"><button type="button" class="cfb" data-cf="-1"'+(dis||!cf?' disabled':'')+' aria-label="Quitar una taza">−</button><b>'+cf+'</b>'+
    '<button type="button" class="cfb mas" data-cf="1"'+(dis||cf>=20?' disabled':'')+' aria-label="Sumar una taza de café">+</button></div>';
  cafPop=false;pnlPinta("ag");
}
/* ===== resumen de la semana: domingo (esta semana) y lunes (la que acaba de pasar) ===== */
function wsumData(mon){
  var sun=addD(mon,6),end=ddiff(sun,TODAY)>0?TODAY:sun,c=dcount(mon,end),wm=modeOf(mon),WG0=wkGoal(mon),goal=WG0.goal;if(NOGYM){var ngw=ngSemana(mon);c.g=ngw.g;goal=ngw.goal;}
  var W=getDoc("weights",{e:[]}).e,wa=function(a,b){return avg(W.filter(function(r){var d=fromIso(r[0]);return ddiff(d,a)>=0&&ddiff(d,b)<=0;}).map(function(r){return r[1];}));};
  var a=wa(mon,sun),p=wa(addD(mon,-7),addD(mon,-1));
  var D=collectDays(),from=iso(mon),to=iso(sun),names={},up=[];
  [GDat(mon),GDat(sun)].forEach(function(G){allEx(G).forEach(function(x){names[x.id]=x.n;});});
  Object.keys(names).forEach(function(id){["u","c"].forEach(function(gg){var H=exHistory(id,D,gg),wk=H.filter(function(h){return h.d>=from&&h.d<=to;}),pre=H.filter(function(h){return h.d<from;});
    if(!wk.length||!pre.length)return;var b=wk.reduce(function(x,y){return (y.top[0]>x.top[0]||(y.top[0]===x.top[0]&&y.top[1]>x.top[1]))?y:x;}),q=pre[pre.length-1];
    if(b.top[0]>q.top[0])up.push([names[id],"+"+kgs(b.top[0]-q.top[0])+" lb"]);else if(b.top[0]===q.top[0]&&b.top[1]>q.top[1])up.push([names[id],"+"+(b.top[1]-q.top[1])+" rep"]);});});
  var rod=Object.keys(D).filter(function(dt){return dt>=from&&dt<=to&&typeof D[dt].rod==="number";}).sort().map(function(dt){return D[dt].rod;});
  return {c:c,goal:goal,wm:wm,a:a,p:p,up:up,rod:rod,mon:mon,sun:sun,pz:WG0};
}
function renderWsum(){var el=$("wsum");if(!el)return;var dw=TODAY.getDay();
  if(!sameDay(selDay,TODAY)||(dw!==0&&dw!==1)){el.hidden=true;el.innerHTML="";return;}
  var mon=dw===0?mondayOf(TODAY):addD(mondayOf(TODAY),-7);if(ddiff(mon,START)<0){el.hidden=true;return;}
  wMetaAct();var x=wsumData(mon),won=x.c.g>=x.goal&&(!NORUT||NOGYM&&x.goal>0),dw0=x.c.fp?x.c.f+'/'+x.c.fp:'—',wd=x.a!=null&&x.p!=null?x.a-x.p:null;
  var wtx=wd==null?(x.a!=null?bw(x.a)+' '+bwU():'—'):(wd>=0?'+':'')+fmt1.format(Math.round(toU(wd)*10)/10)+' '+bwU();
  var sl='<span class="wsl">'+(won?'<span class="okc">'+ic("check")+'</span>':'')+'<b>'+(dw===0?'Tu semana':'Semana pasada')+'</b> '+x.c.g+'/'+x.goal+' entrenos · '+dw0+' dieta</span>';
  var h='<div class="kpis"><div class="stat'+(won?' ok':'')+'"><b>'+x.c.g+'<small>/'+x.goal+'</small></b><span>entrenos</span></div><div class="stat'+(x.c.fp&&x.c.f*10>=x.c.fp*8?' ok':'')+'"><b>'+dw0+'</b><span>días de dieta</span></div><div class="stat'+(wd!=null&&wOk(wd)?' ok':'')+'"><b>'+wtx+'</b><span>'+(wd==null?'promedio de peso':'peso vs semana anterior')+'</span></div></div>';
  if(x.pz.pz>=7){el.hidden=false;el.className="card wsum";el.innerHTML='<p class="small"><b>Semana en pausa</b> ('+esc(x.pz.p.t.toLowerCase())+'): no cuenta.</p>';return;}
  var det='';
  if(x.pz.pz)det+='<p class="small muted">'+x.pz.pz+(x.pz.pz===1?' día fue':' días fueron')+' de pausa ('+esc(x.pz.p.t.toLowerCase())+'): la meta se ajustó a '+x.goal+' sesiones.</p>';
  if(!NOGYM||x.goal)h+='<p class="small">'+(won?'<b>Semana ganada.</b>':'<b>Faltaron '+(x.goal-x.c.g)+'.</b> No se reponen.')+'</p>';
  if(x.up.length)det+='<p class="small muted">Subiste en '+x.up.length+': '+x.up.slice(0,6).map(function(u){return '<b style="color:var(--fg)">'+esc(u[0].split(" (")[0])+'</b> '+u[1];}).join(' · ')+(x.up.length>6?' y '+(x.up.length-6)+' más':'')+'</p>';
  else if(!NOGYM)det+='<p class="small muted">No subiste peso ni reps.</p>';
  if(x.rod.length)det+='<p class="small muted">Rodilla: '+x.rod.join(' · ')+(Math.max.apply(null,x.rod)<=1?' (sin molestias)':'')+'</p>';
  det+=depWsumHTML(mon);
  if(dw===0)h+=wsumMedHTML();
  (function(){var b=blockInfo(mon);if(!b.pre&&b.wk===5)h+='<p class="small"><a href="#" data-goblk>Revisión del bloque '+b.block+'</a></p>';})();
  el.hidden=false;el.className="card wsum";el.innerHTML=more("wsum",sl,h+det)+ieWsumHTML(dw);}
/* bienvenida (13 dic 2026): 4 líneas para quien abre la app por primera vez; se cierra una vez por equipo */
/* bienvenida (rediseño 14 dic 2026): 4 pantallas la primera vez; se vuelve a ver desde la Guía. Se guarda solo en este equipo */
var TOUR=[["sun","Hoy te dice qué toca","Arriba está lo que sigue. Cuando comas o tomes algo, toca su círculo para marcarlo."],
  ["gym","Entreno: anota y marca","Escribe el peso y las reps de cada serie y toca la palomita. La app te dice cuánto peso usar la próxima vez."],
  ["meal","Comida: qué cocinar y comprar","Tu menú de la semana, qué cocinar el domingo y el miércoles, y la lista del súper."],
  ["chart","Progreso y Amigos","Progreso: peso, fuerza y constancia. En Amigos ves los entrenos de tus amigos. El engrane de arriba abre tu horario, la guía, tu cuerpo, fotos y ajustes."]],tourI=-1;
function renderIntro(){var el=$("intro");if(el){crVac();var pd=bvPendHTML()||crIntroHTML()||actHTML()||ctIntroHTML()||horIntroHTML();el.hidden=!pd;el.innerHTML=pd;}               // "Terminar de configurar" (bienvenida.js)
  if(tourI<0){var off=false;try{off=localStorage.getItem("pvmui:tour")==="1";}catch(e){}if(off)return;tourI=0;}
  renderTour();}
function renderTour(){var el=$("tour");if(tourI<0||tourI>=TOUR.length){el.hidden=true;el.innerHTML="";return;}
  var T=NOGYM&&tourI===1?["ball","Entreno: haz y anota","Aquí está lo que te toca. Si haces yoga, la guía te lleva postura por postura."]:NOGYM&&tourI===3?["chart","Progreso y Amigos","Progreso: tu peso, tus deportes y tu constancia. El engrane de arriba abre tu horario, la guía y los ajustes."]:TOUR[tourI],last=tourI===TOUR.length-1;
  el.hidden=false;el.innerHTML='<div class="tbox" role="dialog" aria-modal="true" aria-labelledby="tourt"><div class="tic">'+ic(T[0])+'</div><h2 id="tourt">'+T[1]+'</h2><p>'+T[2]+'</p>'+
    '<div class="tdots">'+TOUR.map(function(x,i){return '<i'+(i===tourI?' class="on"':'')+'></i>';}).join("")+'</div>'+
    '<button type="button" class="btn pri" data-tour="next">'+(last?'Empezar':'Siguiente')+'</button>'+(last?'':'<button type="button" class="lnk" data-tour="skip">Saltar</button>')+'</div>';}
document.addEventListener("click",function(e){var b=e.target.closest("[data-tour]");if(!b)return;var a=b.dataset.tour;
  if(a==="open"){tourI=0;renderTour();return;}
  if(a==="next"&&tourI<TOUR.length-1){tourI++;renderTour();return;}
  tourI=TOUR.length;try{localStorage.setItem("pvmui:tour","1");}catch(er){}renderTour();});
function renderHoy(){var hb=$("habits");if(hb)hb.hidden=$("cafc").hidden=fwk(selDay);renderIntro();renderHero();renderWeek();renderMed();renderFalta();renderWq();renderWsum();renderCch();renderIe();renderNext();renderTimeline();renderPr();renderVj();renderPz();renderDep();renderHabits();if(typeof jtHoy==="function")jtHoy();if(typeof orHoy==="function")orHoy();}

/* ===== F5 · planes si-entonces ===== */
var IESUG=[["Si un día no me da el tiempo","hago la sesión corta de 30–40 min"],["Si falto un entreno","al día siguiente voy, aunque sea la sesión corta"],["Si tengo exámenes","el domingo elijo el modo Ocupada y no dejo de ir"]];
var ieEdit=false;
function ieGet(wk){var C=sget("cfg")||{},L=C.ie&&C.ie[wk];return Array.isArray(L)?L.slice():[];}
function ieSet(wk,L){
  var C=JSON.parse(JSON.stringify(sget("cfg")||{})),out=[];
  C.ie=C.ie||{};
  (L||[]).forEach(function(r){var a=String(r[0]==null?"":r[0]).trim(),b=String(r[1]==null?"":r[1]).trim();if(a||b)out.push([a.slice(0,120),b.slice(0,120)]);});
  if(out.length)C.ie[wk]=out.slice(0,3);else delete C.ie[wk];
  var cut=iso(addD(mondayOf(TODAY),-56));
  Object.keys(C.ie).forEach(function(k){if(k<cut)delete C.ie[k];});
  sput("cfg",C);
}
function ieForm(wk){
  var L=ieGet(wk),h='<form class="ief" data-iewk="'+esc(wk)+'">',i,r;
  for(i=0;i<3;i++){r=L[i]||["",""];
    h+='<div class="ier"><input type="text" maxlength="120" placeholder="Si…" aria-label="Situación '+(i+1)+'" value="'+esc(r[0])+'"><input type="text" maxlength="120" placeholder="entonces…" aria-label="Qué vas a hacer '+(i+1)+'" value="'+esc(r[1])+'"></div>';}
  h+='<div class="iechips">';
  IESUG.forEach(function(s,j){h+='<button type="button" class="btn ghost sm" data-iesug="'+j+'">'+esc(s[0])+" → "+esc(s[1])+'</button>';});
  h+='</div><button class="btn pri sm" type="submit">Guardar plan</button></form>';
  return h;
}
function ieWsumHTML(dw){
  if(dw!==0)return "";
  var wk=weekKey(addD(TODAY,1)),n=ieGet(wk).length;
  return more("iew",'<span class="fsum">Plan para la semana que viene</span><span class="ftag">'+(n?n+' listo'+(n>1?'s':''):'sin plan')+'</span>','<p class="small muted">Escribe de 1 a 3 cosas que podrían sacarte del plan y qué harás si pasan (Gollwitzer y Sheeran, 2006).</p>'+ieForm(wk),"iebox");
}
function renderIe(){
  var el=$("ieplan");if(!el)return;
  var wk=weekKey(TODAY),L=ieGet(wk);
  if(!(sameDay(selDay,TODAY)&&TODAY.getDay()!==0&&L.length)){el.hidden=true;el.innerHTML="";return;}
  var h='<ul class="iel">';
  L.forEach(function(r){h+='<li><b>'+esc(r[0])+'</b> → '+esc(r[1])+'</li>';});
  h+='</ul><button type="button" class="btn ghost sm" data-ieedit style="justify-self:start">'+(ieEdit?"Cerrar":"Editar")+'</button>';
  if(ieEdit)h+=ieForm(wk);
  el.hidden=false;el.className="card ieplan";el.innerHTML=more("ieplan",'<b>Si algo se complica</b> <span class="muted">('+L.length+')</span>',h);
}
function ieSugClick(b){
  var f=b.closest(".ief");if(!f)return;
  var rows=f.querySelectorAll(".ier"),ins=null,i,a,s=IESUG[+b.dataset.iesug];
  for(i=0;i<rows.length;i++){a=rows[i].querySelectorAll("input");if(!a[0].value.trim()&&!a[1].value.trim()){ins=a;break;}}
  if(!ins){toast("Ya tienes 3 planes: borra uno para agregar otro");return;}
  ins[0].value=s[0];ins[1].value=s[1];
}
function ieClick(e){
  var sg=e.target.closest("[data-iesug]");if(sg){ieSugClick(sg);return;}
  var ed=e.target.closest("[data-ieedit]");if(ed){ieEdit=!ieEdit;renderIe();}
}
function ieSubmit(e){
  var f=e.target;if(!f||!f.classList||!f.classList.contains("ief"))return;
  e.preventDefault();
  var rows=f.querySelectorAll(".ier"),P=[],i,a;
  for(i=0;i<rows.length;i++){a=rows[i].querySelectorAll("input");P.push([a[0].value,a[1].value]);}
  ieSet(f.dataset.iewk,P);
  ieEdit=false;toast("Plan guardado");renderWsum();renderIe();
}
$("wsum").addEventListener("click",ieClick);
$("wsum").addEventListener("submit",ieSubmit);
$("ieplan").addEventListener("click",ieClick);
$("ieplan").addEventListener("submit",ieSubmit);
function ieAv(d,add){if(d.getDay()===0&&ieGet(weekKey(addD(d,1))).length===0)add(mins("18:00"),"plan","Tu plan de la semana","Escribe en Hoy qué harás si algo se complica la semana que viene. Toma 2 minutos.");}
/* ===== fin F5 ===== */

$("hwnav").addEventListener("click",function(e){var b=e.target.closest("[data-wk]");if(!b||b.disabled)return;var s=+b.dataset.wk;
  if(s===0)selDay=TODAY;else{var nd=addD(selDay,7*s);if(ddiff(mondayOf(nd),WKMAX)>0)return;selDay=ddiff(mondayOf(nd),mondayOf(TODAY))===0?TODAY:fwk(nd)?mondayOf(nd):nd;}
  rpick=false;mpick=false;wfor=null;renderHoy();vin($("week"));vin($("tl"));});
$("v-hoy").addEventListener("click",function(e){if(roHoy()&&e.target.closest("[data-mpick],[data-rpick],[data-rk],[data-mn],[data-gc],[data-swo],[data-sw],[data-oc],[data-med],[data-ml],.chk"))roBlock(e);},true);
$("v-hoy").addEventListener("submit",function(e){if(roHoy())roBlock(e);},true);
$("week").addEventListener("click",function(e){var b=e.target.closest(".wd");if(!b)return;selDay=fromIso(b.dataset.d);wfor=null;renderHoy();vin($("tl"));});
$("next").addEventListener("click",function(e){var s=e.target.closest("[data-start]");if(!s)return;wsel=s.dataset.start;wtoday=false;wfor=null;show("entreno");});
$("tl").addEventListener("click",function(e){
  var gcb=e.target.closest("[data-gc]");if(gcb){var gd0=selDay,gdd=dayDoc(gd0),on=gcb.dataset.gc==="1";if(on)gdd.gc=1;else{delete gdd.gc;gdd._auth=Date.now();}saveDay(gd0);renderHoy();toast(on?"Gym cerrado: ese día no cuenta en tu racha":"Listo, el entreno de ese día vuelve a contar");return;}
  var t=e.target.closest("[data-tog]");
  if(t){var id=t.dataset.tog;openMeal[id]=!openMeal[id];t.setAttribute("aria-expanded",openMeal[id]);t.closest(".meal").querySelector(".meal-b").hidden=!openMeal[id];return;}
  var so=e.target.closest("[data-swo]");if(so){swOpen[so.dataset.swo]=!swOpen[so.dataset.swo];renderTimeline();return;}
  var sw=e.target.closest("[data-sw]");if(sw){var d=selDay,dd=dayDoc(d),k=sw.dataset.sw,base=mealOpts0(d,k)[0];if(!dd.sw)dd.sw={};
    if(sw.dataset.t===base.t)delete dd.sw[k];else dd.sw[k]=sw.dataset.t;dd._auth=Date.now();saveDay(d);swOpen[iso(d)+k]=false;openMeal[iso(d)+k]=true;renderTimeline();
    toast(sw.dataset.t===base.t?"De vuelta a lo que tocaba":"Cambiada por "+sw.dataset.t.toLowerCase());return;}
  var ob=e.target.closest("[data-oc]");if(ob){var od=selDay,odd=dayDoc(od),ok=ob.dataset.oc,ov=+ob.dataset.v;if(!odd.oc)odd.oc={};
    if(ov&&odd.oc[ok]===ov)ov=0;odd.oc[ok]=ov;if(ov)odd.m[ok]=true;odd._auth=Date.now();saveDay(od);openMeal[iso(od)+ok]=true;renderTimeline();updRings();renderWeek();renderNext();
    toast(ov?"Anotado: otra cosa, "+OCN[ov]:"De vuelta a lo del plan");return;}
  var s=e.target.closest("[data-start]");
  if(s){wsel=s.dataset.start;wtoday=false;wfor=sameDay(selDay,TODAY)||(ddiff(selDay,TODAY)>0&&!fwk(selDay))?null:selDay;show("entreno");return;}
  var b=e.target.closest("[data-batch]");
  if(b){var bd=fromIso(b.dataset.batch),rf=+TODAY<+N2.cut?N2.cut:TODAY;var bk=cocTipo(bd);cmWk=Math.max(0,Math.min(2,N2.weekIdx(cocRef(bd,bk))-N2.weekIdx(rf)));cmCk=bk==="prep"?1:0;cmSeg="batch";show("comida");}
});
$("tl").addEventListener("change",function(e){
  var c=e.target;if(!c.classList.contains("chk"))return;
  var dd=dayDoc(selDay);dd.m[c.dataset.meal]=c.checked;saveDay(selDay);
  var art=c.closest(".meal");art.classList.toggle("done",c.checked);art.closest(".ti").classList.toggle("done",c.checked);
  if(c.checked){c.classList.add("pop");setTimeout(function(){c.classList.remove("pop");},400);fx(art,"fxok",650);
    var mAll=mealsDone(selDay);if(mAll.of&&mAll.n===mAll.of&&!/^(cre|bat)$/.test(c.dataset.meal)){sfx("logro");setTimeout(function(){fx($("dsum"),"fxall",900);},0);}else sfx("comida");
    if(c.dataset.meal==="cre"){var st=creStreak();toast(st>1?"Creatina: "+st+" días seguidos":"Creatina tomada");}
    else if(c.dataset.meal==="bat"){toast("Batido: +"+BAT.kcal+" kcal y ≈"+BAT.p+" g de proteína");}
    else{var m=mealsDone(selDay);if(m.n===m.of&&SN)toast("Listas las "+m.of+" comidas del día.");else if(m.n===m.of){toast("Listas las "+m.of+" comidas del día: "+fmt.format(m.kc)+" kcal y "+m.p+" g de proteína.");}}}
  updRings();renderWeek();renderNext();
});
/* los mismos botones viven en los mosaicos y en el panel de Agua */
["habits","cafc","lbbox"].forEach(function(id){$(id).addEventListener("click",function(e){
  var c=e.target.closest("[data-cf]");if(c){addCaf(+c.dataset.cf);return;}
  var b=e.target.closest("[data-ml]");if(!b)return;if(b.dataset.ml==="meta0"){agPon(0);return;}addWater(+b.dataset.ml);
});});
$("lbbox").addEventListener("submit",function(e){
  if(e.target.id!=="agf"&&e.target.id!=="wcus")return;
  e.preventDefault();if(e.target.id==="agf"){var q=parseInt($("agi").value,10);if(!(q>=500&&q<=6000)){toast("Escribe una meta de 500 a 6,000 ml");return;}agPon(q);return;}
  if(e.target.id==="wcus"){var m=parseInt($("wmli").value,10);if(!(m>0&&m<=5000)){toast("Escribe cuántos ml tomaste, por ejemplo 600");return;}addWater(m);return;}
});

/* ================= ENTRENO ================= */
/* día en el que se guarda lo que anotas: el del chip elegido si ya pasó esta semana, si no hoy */
var wtoday=false,wfor=null;/* wfor: día elegido desde Hoy para anotar ese entreno */
function chipDate(k){return k==="sup"||/^cp[1-9]$/.test(k)?TODAY:addD(mondayOf(TODAY),GK.indexOf(k));}
function WG(){return GDat(woDate());}
function woDate(){if(!wtoday&&wfor&&(ddiff(wfor,TODAY)<=0||fwk(wfor)))return wfor;if(!wtoday&&wsel&&TKEY!=="dom"){if(wsel===dayRK(TODAY))return TODAY;var d=chipDate(wsel);if(ddiff(d,TODAY)<0&&GDat(d)[wsel])return d;}return TODAY;}
function woPast(){return !sameDay(woDate(),TODAY);}
/* última vez de este ejercicio en el MISMO gym del día que anotas (uni u otro gym) */
function lastFor(id,D){
  var wd=woDate(),w=iso(wd),og=ogDay(wd);D=D||collectDays();
  var ks=Object.keys(D).filter(function(dt){return dt<w&&ogDoc(D[dt])===og;}).sort();
  for(var i=ks.length-1;i>=0;i--){var rows=(D[ks[i]].s||{})[id];if(!rows)continue;var sets=rows.filter(rowDone).map(function(r){return [+r[0]||0,+r[1]||0];}).filter(function(x){return x[1]>0;});if(sets.length)return {d:ks[i],s:sets};}
  if(og)return null;
  /* registros que no están en este equipo: el doc "last" */
  var L=getDoc("last",{});var r=L[id];if(!r)return null;var x=r.d===w?r.p||null:r.d>w?(r.p&&r.p.d<w?r.p:null):r;
  return x&&!ogDoc(D[x.d])?x:null;}
/* unidad del ejercicio (13 dic 2026): si la última vez en este gym lo anotaste en kg, hoy arranca en kg
   (peso sugerido, última vez y casillas). Siempre se guarda también en lb; el botón lb/kg lo cambia cuando quieras */
function exKg(id,D){
  var wd=woDate(),w=iso(wd),og=ogDay(wd);D=D||collectDays();
  var ks=Object.keys(D).filter(function(dt){return dt<w&&ogDoc(D[dt])===og;}).sort();
  for(var i=ks.length-1;i>=0;i--){var rows=((D[ks[i]].s||{})[id]||[]).filter(function(r){return rowDone(r)&&+r[1]>0;});if(rows.length)return rows.some(function(r){return r.length>3;});}
  return false;}
/* lb guardadas → texto en la unidad del ejercicio. Lo anotado regresa exacto a 0.1 kg; lo sugerido se redondea a 0.5 kg */
function lb2kg(v,half){return half?Math.round(v/LB*2)/2:Math.round(v/LB*10)/10;}
function wTx(v,kg,half,bo){bo=bo||0;return kg?kgs(Math.max(0,lb2kg(v,half!==false)-barKgOf(bo)))+' kg':kgs(Math.max(0,v-bo))+' lb';}
function stTx(kg){return kg?'2.5 kg':STEP+' lb';}
/* ===== barra (pedido por Marcos el 17 dic 2026): en los ejercicios con barra, botón "Con barra / Sin barra" para decir si el peso
   que anotas incluye la barra. Lo que se guarda en las series es SIEMPRE el total con barra, así historial, récords, fuerza estimada,
   peso sugerido y gráficas no cambian; el botón solo cambia cómo lo anotas y lo ves. El día guarda sb[id] = lb de la barra si ese día
   lo anotaste sin barra, o 0 si lo cambiaste a con barra (validado en sanDoc(), se junta en mergeDay). La siguiente sesión arranca
   como la última (exNb(), igual que lb/kg). El peso de la barra se cambia por ejercicio en Detalles (cfg.bar[id], lb). ===== */
var BAR0=45,SBDEF=false;
function barDef(e){var n=(e&&e.n)||"";return /barra EZ/i.test(n)?25:/Smith/i.test(n)?15:BAR0;}
function isBar(e){if(!e)return false;var n=e.n||"";if(/polea/i.test(n))return false;
  var b=e.id&&typeof EJX!=="undefined"?EJX.filter(function(x){return x.id===e.id;})[0]:null;if(b&&b.eq)return b.eq.indexOf("bar")>=0;
  return /con barra|barra EZ|barra o máquina|Smith|^Press de banca agarre cerrado|^Peso muerto rumano/i.test(n);}
function barLb(e,id){if(!isBar(e))return 0;var C=sget("cfg")||{},v=C.bar&&C.bar[id];return typeof v==="number"&&v>=0&&v<=100?v:barDef(e);}
/* la barra en kg va en kilos enteros (45 lb → 20 kg) */
function barKgOf(lb){return lb?Math.round(lb/LB):0;}
/* ¿este ejercicio se anota sin barra? hoy: lo que diga el día; si hoy no hay nada, como la última sesión en este gym */
function exNb(id,D){
  var wd=woDate(),w=iso(wd),og=ogDay(wd);D=D||collectDays();
  var ks=Object.keys(D).filter(function(dt){return dt<w&&ogDoc(D[dt])===og;}).sort();
  for(var i=ks.length-1;i>=0;i--){var rows=((D[ks[i]].s||{})[id]||[]).filter(function(r){return rowDone(r)&&+r[1]>0;});if(rows.length){var sb=D[ks[i]].sb;return !!(sb&&sb[id]>0);}}
  return SBDEF;}
/* lb de la barra que se resta al mostrar (0 = con barra) */
function nbOf(e,id,dd,D){if(!isBar(e))return 0;var sb=dd.sb||{};if(Object.prototype.hasOwnProperty.call(sb,id))return sb[id]>0?sb[id]:0;
  if((dd.s[id]||[]).some(function(r){return r&&(r[0]!==""&&r[0]!=null);}))return 0;return exNb(id,D)?barLb(e,id):0;}
/* total guardado (lb o kg) → lo que se ve, y lo que escribes → total */
function r1(v){return Math.round(v*10)/10;}
function barOut(v,kg,bo){return v===""||v==null||!bo?v:r1(Math.max(0,v-(kg?barKgOf(bo):bo)));}
function barIn(v,kg,bo){return v===""||v==null||!bo?v:r1(v+(kg?barKgOf(bo):bo));}
function barSw(e,id,bo,ro){if(!isBar(e))return '';var w=bo||barLb(e,id);
  return '<div class="barsw"><div class="seg unit" role="group" aria-label="¿El peso que anotas incluye la barra?"><button type="button" data-bar="0" aria-pressed="'+!bo+'"'+(ro?' disabled':'')+'>Con barra</button><button type="button" data-bar="1" aria-pressed="'+!!bo+'"'+(ro?' disabled':'')+'>Sin barra</button></div><span class="small muted">'+(bo?'Anota solo los discos; sumo la barra ('+kgs(w)+' lb)':'Anota el total, barra incluida')+'</span></div>';}
function barWH(e,id,ro){if(!isBar(e)||ro)return '';return '<p class="ex-note barw"><label>La barra pesa <input type="number" inputmode="decimal" step="0.5" min="0" max="100" data-barw="'+id+'" value="'+barLb(e,id)+'" aria-label="Peso de la barra en libras"> lb</label></p>';}
/* al regresar a la uni: si lo último de este ejercicio fue en el otro gym, sugiere su equivalente */
function eqvSug(id,D,last,kg,bo){
  var w=iso(woDate()),C=exHistory(id,D,"c").filter(function(h){return h.d<w;});if(!C.length)return null;
  var lc=C[C.length-1];if(last&&last.d>lc.d)return null;var F=ogFactor(id,D);if(!F)return null;
  var wt=ogRound(lc.top[0]*F.f);
  return {k:"eqv",w:wt,r:lc.top[1],s:'Hoy <b>≈'+wTx(wt,kg,true,bo)+'</b> × '+lc.top[1]+' (vienes del otro gym)',t:'Vienes del otro gym: allá '+kgs(lc.top[0])+' lb × '+lc.top[1]+' ('+fmtD(lc.d)+'). Aquí equivale a <b>≈'+wTx(wt,kg,true,bo)+'</b> × '+lc.top[1]+'. Empieza con eso y ajusta en la primera serie.'};}
/* en el otro gym: línea con lo que equivale en la uni, o cómo calibrar la primera vez */
function ogLine(id,D,last,sug){
  var F=ogFactor(id,D);
  if(last){if(!F)return '';var base=sug&&sug.w?sug.w:Math.max.apply(null,last.s.map(function(x){return x[0];}));return '<p class="ex-last ogl">En '+GU+' equivale a <b>≈'+kgs(ogRound(base*F.f))+' lb</b> ('+ogFx(F.f)+')</p>';}
  var U=exHistory(id,D,"u").filter(function(h){return h.d<iso(woDate());}),lu=U[U.length-1];
  if(!lu)return '';
  return '<p class="ex-sug">Primera vez aquí. En '+GU+' hacías <b>'+kgs(lu.top[0])+' lb × '+lu.top[1]+'</b>. Busca el peso con el que saques esas reps con el mismo esfuerzo (sin llegar a no poder más); con esa sesión calculo cuánto equivale cada aparato.</p>';}
/* prueba de dominadas: semana 5 de cada bloque (RIR 0–1), el viernes */
function nextTest(){for(var d=day0(TODAY),i=0;i<120;i++,d=addD(d,1)){var bi=blockInfo(d);if(!bi.pre&&bi.wk===4&&d.getDay()===5)return d;}return null;}
/* notas largas del ejercicio (técnica, prueba, ayuda): plegadas para que la tarjeta no se sature; las cortas se ven siempre */
var noteOpen={};
/* tarjeta corta (15 dic 2026, Marcos: "sigue muy lleno de información"): todo lo que no es el peso de hoy va en "Detalles" */
function noteH(e,id,pre,post){var t=(pre||'')+(e.note?'<p class="ex-note">'+esc(noteTx(e.note))+'</p>':'')+bwH(e)+(post||'');if(!t)return "";var on=!!noteOpen[id];
  return '<button type="button" class="lnk ntog" data-note="'+id+'" aria-expanded="'+on+'" aria-controls="nt-'+id+'">Detalles<i class="chv" aria-hidden="true"></i></button><div class="ex-nt" id="nt-'+id+'"'+(on?'':' hidden')+'>'+t+'</div>';}
function noteTx(n){if(n.indexOf("{prueba}")<0)return n;var t=nextTest(),x=!t?"":sameDay(t,TODAY)?"hoy toca":blockInfo(TODAY).wk===4&&ddiff(t,TODAY)<7?"este viernes "+t.getDate()+" "+MES3[t.getMonth()]:"la próxima: viernes "+t.getDate()+" "+MES3[t.getMonth()];return n.replace("{prueba}",x);}
function bwH(e){if(DOMX[e.id]===1)return '<p class="ex-note">Cuenta tu propio peso: no hace falta anotarlo. Si usas lastre, anota solo el lastre.</p>';
  return esAs(e)?'<p class="ex-note">Anota la <b>ayuda</b> que marca la máquina o la liga. Menos ayuda = cargas más de tu peso, y eso cuenta como avance. Si las haces sin ayuda, pon 0.'+(asKg()?'':' Anota tu peso en Progreso para poder calcular tu fuerza y tus récords aquí.')+'</p>':"";}
function altH(e){var b=e._base||e;if(!b.alt)return "";var on=e!==b,o=on?b:b.alt;return '<p class="ex-alt">'+esc(on?b.alt.altl:b.altl)+' <button type="button" class="lnk" data-alt="'+exId(b)+'">Cambiar a '+esc(o.n.split(" (")[0].toLowerCase())+'</button></p>';}
/* ===== peso sugerido: doble progresión. Si la vez pasada llegaste al tope de reps en todas las series con tu peso más alto, hoy +5 lb; si no, mismo peso y +1 rep.
   Pesos ligeros (aprobado por Marcos el 22 dic 2026, auditoría científica): si 5 lb son más del 10 % del peso (menos de 50 lb), primero
   2 reps arriba del tope en todas y luego sube. ACSM 2009: subir 2–10 % al hacer 1–2 reps de más; Plotkin 2022: avanzar con reps
   hace crecer parecido. En asistidas no aplica: lo que levantas es tu peso menos la ayuda, y 5 lb son menos del 10 %. Ahí avanzar es quitar ayuda (sugAs) ===== */
var STEP=5;
function repMas(e,top){return !esAs(e)&&!(e&&DOMX[e.id]===1)&&STEP>top*0.1?2:0;}
function repRange(sr){var m=String(sr).match(/(\d+)\s*[–-]\s*(\d+)/);if(m)return [+m[1],+m[2]];m=/×\s*(\d+)\s*$/.exec(String(sr));return m?[+m[1],+m[1]]:null;}
function sugFor(e,last,n,kg,bo){
  if(!last||!last.s)return null;var rr=repRange(e.sr);if(!rr)return null;
  if(esAs(e))return sugAs(last,rr,n,kg);
  if(DOMX[e.id]===1)last={d:last.d,s:last.s.map(function(x){return asSet(e.id,x);})};
  var S=last.s.filter(function(x){return +x[0]>0&&+x[1]>0;});if(!S.length)return null;
  var top=Math.max.apply(null,S.map(function(x){return +x[0];})),T=S.filter(function(x){return +x[0]===top;}),minR=Math.min.apply(null,T.map(function(x){return +x[1];}));
  var bi=blockInfo(woDate());
  /* regreso tras pausa (plan anti-abandono): ≤1 sem mismo peso; 2–3 sem −10 %; ≥4 sem −20 %. Solo la primera vez después de la pausa */
  var pb=pzBetween(last.d||"",iso(woDate()));
  if(pb&&pb.n>7){var cut=pb.n>=28?0.2:0.1,wr=Math.min(top,ogRound(top*(1-cut)));
    return {k:"eq",w:wr,r:rr[0],s:'Hoy <b>'+wTx(wr,kg,true,bo)+'</b>, suave (vuelves de pausa)',t:'Hoy: <b>'+wTx(wr,kg,true,bo)+'</b> × '+rr[0]+'–'+rr[1]+', sin llegar al límite (vuelves de '+pb.n+' días de pausa). Si sale fácil, la próxima regresas a '+wTx(top,kg,false,bo)+'.'};}
  if(!bi.pre&&bi.wk===5)return {k:"eq",w:top,s:'Semana ligera: <b>'+wTx(top,kg,false,bo)+'</b>',t:'Semana ligera: <b>'+wTx(top,kg,false,bo)+'</b>, sin llegar al límite.'};
  var mas=repMas(e,top);
  if(mas&&T.length>=Math.min(2,n)&&minR>=rr[1]&&minR<rr[1]+mas)return {k:"eq",w:top,s:'<b>'+wTx(top,kg,false,bo)+'</b> · llega a '+(rr[1]+mas)+' reps',t:'Hoy: <b>'+wTx(top,kg,false,bo)+'</b> otra vez. Es un peso ligero: cuando hagas '+(rr[1]+mas)+' reps en todas, subes '+stTx(kg)+'.'};
  if(T.length>=Math.min(2,n)&&minR>=rr[1]+mas)return {k:"up",w:top+STEP,r:rr[0],s:'<i aria-hidden="true">↑</i> Hoy sube a <b>'+wTx(top+STEP,kg,true,bo)+'</b>',t:'Hoy sube a <b>'+wTx(top+STEP,kg,true,bo)+'</b> × '+rr[0]+' reps o más'+'.'};
  if(minR<rr[0])return {k:"eq",w:top,s:'Repite <b>'+wTx(top,kg,false,bo)+'</b>',t:'Hoy: <b>'+wTx(top,kg,false,bo)+'</b> otra vez, hasta sacar '+rr[0]+' reps en todas.'};
  return {k:"eq",w:top,s:'<b>'+wTx(top,kg,false,bo)+'</b> · 1 rep más',t:'Hoy: <b>'+wTx(top,kg,false,bo)+'</b> y busca 1 rep más que la vez pasada.'};
}
/* lo mismo en asistidas: el peso es la ayuda; al llegar al tope de reps se quitan 5 lb, y después de una pausa se pone más ayuda */
function sugAs(last,rr,n,kg){
  var S=last.s.filter(function(x){return +x[0]>0&&+x[1]>0;});if(!S.length)return null;
  var top=Math.min.apply(null,S.map(function(x){return +x[0];})),T=S.filter(function(x){return +x[0]===top;}),minR=Math.min.apply(null,T.map(function(x){return +x[1];}));
  var a=function(v,h){return '<b>'+wTx(v,kg,!!h)+' de ayuda</b>';},bi=blockInfo(woDate()),pb=pzBetween(last.d||"",iso(woDate()));
  if(pb&&pb.n>7){var c=Math.max(0,asKg()*LB-top)*(pb.n>=28?0.2:0.1),wr=c?Math.max(top,ogRound(top+c)):top;
    return {k:"eq",w:wr,r:rr[0],s:'Hoy '+a(wr,wr!==top)+', suave (vuelves de pausa)',t:'Hoy: '+a(wr,wr!==top)+' × '+rr[0]+'–'+rr[1]+', sin llegar al límite (vuelves de '+pb.n+' días de pausa). Si sale fácil, la próxima regresas a '+wTx(top,kg,false)+'.'};}
  if(!bi.pre&&bi.wk===5)return {k:"eq",w:top,s:'Semana ligera: '+a(top),t:'Semana ligera: '+a(top)+', sin llegar al límite.'};
  if(T.length>=Math.min(2,n)&&minR>=rr[1]){var w=Math.max(0,top-STEP),x=w?a(w,true):'<b>sin ayuda</b>';
    return {k:"up",w:w,r:rr[0],s:w?'<i aria-hidden="true">↓</i> Hoy baja a '+x:'Hoy hazlas '+x,t:'Hoy '+(w?'baja a ':'hazlas ')+x+' × '+rr[0]+' reps o más. Menos ayuda es más peso tuyo.'};}
  if(minR<rr[0])return {k:"eq",w:top,s:'Repite '+a(top),t:'Hoy: '+a(top)+' otra vez, hasta sacar '+rr[0]+' reps en todas.'};
  return {k:"eq",w:top,s:a(top)+' · 1 rep más',t:'Hoy: '+a(top)+' y busca 1 rep más que la vez pasada.'};
}
/* ===== estancamiento por ejercicio (pedido por Marcos el 13 dic 2026): 3 sesiones seguidas o más sin superar el mejor
   1RM estimado de antes (ni más peso ni más reps), en el mismo gym. No cuentan las semanas de descarga, y después de una
   pausa se empieza a contar de cero (regresar más bajo es lo esperado). Misma regla de "3 sesiones" que la revisión del bloque ===== */
var STALLN=3;
function stallOf(id,D,og){
  var w=iso(woDate()),from="";pzTodas().forEach(function(p){if(p.f<w&&p.f>from)from=p.f;});
  var H=exHistory(id,D,og?"c":"u").filter(function(h){if(h.d>=w||h.d<=from||!(h.e1>0))return false;var bi=blockInfo(fromIso(h.d));return bi.pre||bi.wk!==5;});
  /* asistidas: la prueba sin ayuda (semana 5) no cuenta, solo las series con ayuda */
  if(ASX[id]===1)H=H.map(function(h){var S=h.sets.filter(function(x){return x[0]<0;}),b=null;S.forEach(function(x){if(!b||e1s(id,x)>e1s(id,b))b=x;});return {d:h.d,top:b,e1:b?Math.round(e1s(id,b)*10)/10:0};}).filter(function(h){return h.e1>0;});
  if(H.length<STALLN+1)return null;
  var run=0;for(var i=H.length-1;i>=1;i--){var b=0;for(var j=0;j<i;j++)b=Math.max(b,H[j].e1);if(H[i].e1>b)break;run++;}
  if(run<STALLN)return null;
  var B=H.slice(0,H.length-run).reduce(function(a,h){return h.e1>a.e1?h:a;});
  /* 2 de esas sesiones deben ser de esfuerzo parecido al de tu mejor marca: al empezar un bloque se dejan más reps de sobra y no
     superarla ahí es lo esperado (23 dic 2026, misma regla que cchStall en entrenador.js) */
  var wkD=function(h){var bi=blockInfo(fromIso(h.d));return bi.pre?4:bi.wk;},wB=wkD(B);
  if(H.slice(-run).filter(function(h){return wkD(h)>=wB-1;}).length<2)return null;
  return {n:run,b:B};}
function stallH(e,id,D,og,kg,bo){
  var bi=blockInfo(woDate());if(!bi.pre&&bi.wk===5)return '';
  var x=stallOf(id,D,og);if(!x)return '';
  return '<p class="ex-sug st"><b>Estancado:</b> '+x.n+' sesiones sin superar '+(esAs(e)?wTx(-x.b.top[0],kg,false)+' de ayuda':wTx(x.b.top[0],kg,false,bo))+' × '+x.b.top[1]+' ('+fmtD(x.b.d)+').</p>'+
    more("st-"+id,"Qué hacer",'<ol class="small muted"><li>Descansa el tiempo completo entre series ('+esc(e.rest)+') y cuida la técnica.</li><li>Duerme 7 h o más: dormir poco puede bajar tu fuerza.</li><li>Si sigue igual, puedes cambiarlo por otro del mismo músculo.</li></ol>');}
/* ===== rodilla: dolor 0–10 al terminar pierna (dd.rod); avisa cuando llevas 2+ semanas sin molestias ===== */
var LEGK=PF.LEGK;
function rodList(){var D=collectDays(),out=[];Object.keys(D).sort().forEach(function(dt){var v=D[dt].rod;if(typeof v==="number")out.push([dt,v]);});return out;}
function rodReady(){var L=rodList(),run=[];for(var i=L.length-1;i>=0&&L[i][1]<=1;i--)run.push(L[i]);if(run.length<4)return null;var dd=ddiff(TODAY,fromIso(run[run.length-1][0]));return dd>=14?{n:run.length,w:Math.floor(dd/7)}:null;}
function rodMsg(v){return v==null?'Al terminar pierna, toca cuánto te molestó la rodilla. 0 es nada.':v<=1?'Sin molestias. Cuando lleves 2 semanas así, te aviso para que preguntes por la sentadilla.':v<=3?'Molestia leve: repite peso y rango la próxima, sin subir.':'Dolió: la próxima baja peso o rango, y si sigue, coméntalo con tu fisio.';}
function rodCard(){var d=woDate(),v=dayDoc(d).rod,L=rodList().filter(function(x){return x[0]!==iso(d);}).slice(-5);
  var b='';for(var i=0;i<=10;i++)b+='<button type="button" data-rod="'+i+'"'+(roWo()?' disabled':'')+' aria-pressed="'+(v===i)+'" class="'+(i<=1?'g':i<=3?'w':'r')+'">'+i+'</button>';
  return '<article class="card rod"><div class="sec-h"><h3 style="font-size:1rem">¿Cómo quedó la rodilla?</h3><span class="r small muted">0 nada · 10 mucho</span></div><div class="rodb" role="group" aria-label="Dolor de rodilla de 0 a 10">'+b+'</div><p class="small muted">'+rodMsg(v)+'</p>'+(L.length?'<p class="small muted">Antes: '+L.map(function(x){return fmtD(x[0])+' <b style="color:var(--fg)">'+x[1]+'</b>';}).join(' · ')+'</p>':'')+'</article>';}
function norutHTML(){
  if(PF.BV&&PF.BV.parq!==1)return crEntHTML();   /* todavía no la hace: a mano o generada (crear.js) */
  return '<div class="card norut"><span class="eyebrow">Rutina en pausa</span><h2>Primero, el visto bueno de tu médico</h2>'+
  '<p>Contestaste "sí" en alguna pregunta de salud. Antes de hacer ejercicio, pregúntale a tu médico si puedes y qué cuidar.</p>'+
  '<p class="small muted">Tu rutina sale cuando lo tengas.</p>'+
  '<label class="bvc"><input type="checkbox" id="norutck"> <span>Ya tengo el visto bueno de mi médico para hacer ejercicio.</span></label>'+
  '<button type="button" class="btn pri" data-norut="1" disabled>Armar mi rutina</button></div>';}
function renderEntreno(){
  if(yoEntreno())return;   /* yoga y quien no va al gym (yoga.js) */
  if(NORUT){["ewnav","wdays","exlist","wofoot"].forEach(function(id){var x=$(id);if(x)x.innerHTML="";});var rc=$("woreco");if(rc){rc.hidden=true;rc.innerHTML="";}
    $("wohead").innerHTML=norutHTML();return;}
  applyAlt(woDate());
  /* el día elegido puede no existir en la rutina de esa fecha (p. ej. rutina de 3 días y venías de ver otra semana): se va al que toca */
  if(!WG()[wsel]){if(wfor)wsel=woKey(wfor);else{wtoday=false;wsel=defWsel(TODAY);}}
  var ro=roWo(),dis=ro?' disabled':'',k=wsel,g=WG()[k],bi=blockInfo(ro?wfor:TODAY),todayK=dayRK(TODAY)||KEYS[TODAY.getDay()];
  var wm=modeOf(ro?wfor:TODAY);
  $("ewnav").innerHTML=wnavHTML(mondayOf(woDate()));$("v-entreno").classList.toggle("ro",ro);
  if(ro){var mon0=mondayOf(wfor);$("wdays").innerHTML=[0,1,2,3,4,5,6].map(function(i){var d=addD(mon0,i),x=woKey(d),has=doneSets(d)>0||fwk(d);if(i===6&&(!has||fwk(d)))return '';
    return '<button type="button" class="chip'+(has?'':' dim')+'" data-wdd="'+iso(d)+'" aria-pressed="'+sameDay(d,wfor)+'" style="--cc:'+dcol(x)+'"><i></i>'+DAYS[d.getDay()].s+' '+d.getDate()+' · '+(x==="sup"?'Cuerpo completo':SHORT[x])+'</button>';}).join("");}
  else $("wdays").innerHTML=(wm==="sup"||wsel==="sup"?["sup"]:[]).concat(GK.filter(function(x){return !!GD[x];})).map(function(x){var rest=wm==="ocu"&&OCU.indexOf(x)<0;var lbl=x==="sup"?'Cuerpo completo':DAYS[KEYS.indexOf(x)].n+' · '+SHORT[x]+(rest?' · descanso':'')+(x===todayK?' · hoy':'');return '<button type="button" class="chip ewd'+(rest||(wm==="sup"&&x!=="sup")?' dim':'')+(x===todayK?' hoy':'')+'" data-wd="'+x+'" aria-pressed="'+(x===k)+'" aria-label="'+esc(lbl)+'" style="--cc:'+dcol(x)+';--dc:'+dcol(x)+'">'+enDiaHTML(x,rest,x===todayK)+'</button>';}).join("");
  var notes=(g.notes||[]).filter(function(n){return !/límites|Domingo libre/.test(n);}).map(function(n){return '<p class="note'+(/LCA|rodilla/.test(n)?'':' info')+'">'+esc(n)+(/LCA/.test(n)?' <a href="#" data-goguia>Cómo ir quitando límites</a>.':'')+'</p>';}).join("");
  var DH=collectDays(),ogd=ogDay(woDate()),hasHist=g.ex.some(function(e){return !!lastFor(exId(e),DH);});
  if(!hasHist&&ogd)notes+='<p class="note info"><b>Primera vez en este gym.</b> Busca el peso con el que llegues a las reps de siempre con el mismo esfuerzo.</p>';
  else if(!hasHist)notes+='<p class="note info"><b>Primera vez con esta rutina:</b> elige un peso con el que te sobren '+(bi.pre||bi.wk===5?'3':RIRW[bi.wk][0].replace("RIR ","").replace("0–1","1"))+' reps.</p>';
  if(!wfor&&k!==todayK&&GD[k])notes='<p class="note info">¿Hoy te tocó cambiar de músculos? <a href="#" data-rkset="'+esc(k)+'">Hoy hice '+esc(g.t.toLowerCase())+'</a></p>'+notes;
  else if(dayRK(TODAY)&&k===todayK)notes='<p class="note info">Hoy cambiaste a <b>'+esc(g.t)+'</b>. <a href="#" data-rkset="'+KEYS[TODAY.getDay()]+'">Regresar a la rutina del día</a></p>'+notes;
  if(wfor&&!wtoday&&!sameDay(wfor,TODAY))notes='<p class="note"><b>Anotando en el '+DAYS[wfor.getDay()].n.toLowerCase()+' '+wfor.getDate()+' '+MES3[wfor.getMonth()]+'.</b> Las series y el tiempo se guardan en ese día. <a href="#" data-wtoday="1">Guardarlo hoy</a></p>';
  else if(todayK==="dom")notes='<p class="note info"><b>Hoy domingo descansas.</b> Si entrenas, se guarda hoy.</p>';
  else if(k!==todayK&&k!=="sup"){var cd=chipDate(k);
    if(ddiff(cd,TODAY)<0)notes=(wtoday?'<p class="note info">Lo que anotes se guarda <b>hoy</b>. <a href="#" data-wtoday="0">Guardarlo el '+DAYS[cd.getDay()].n.toLowerCase()+' '+cd.getDate()+'</a></p>':'<p class="note info">Lo que anotes se guarda el <b>'+DAYS[cd.getDay()].n.toLowerCase()+' '+cd.getDate()+' '+MES3[cd.getMonth()]+'</b> y sale en ese día en Hoy. <a href="#" data-wtoday="1">¿Lo hiciste hoy?</a></p>')+notes;
    else notes='<p class="note info">'+(GD[todayK]?'Hoy toca <b>'+esc(GD[todayK].t)+'</b>.':'<b>Hoy descansas.</b>')+'</p>'+notes;}
  if(gymClosed(woDate()))notes='<p class="note info"><b>Marcaste el gym cerrado este día.</b> Si entrenas en otro lado, anota tus series y el día cuenta normal.</p>'+notes;
  if(PF.BV&&PF.BV.r&&PF.BV.r.emb&&PF.BV.r.sexo!=="h")notes='<p class="note">'+GR_EMB+' Si ya no aplica, usa «Actualizar mi plan» en Más › General.</p>'+notes;
  if(LEGK[k]){var rr0=rodReady();if(rr0)notes+='<p class="note info"><b>Rodilla: '+rr0.w+' semanas sin molestias.</b> Pregúntale a tu fisio por la sentadilla en Smith o hack hasta 90°.</p>';}
  if(wm==="ocu")notes='<p class="note info"><b>Semana ocupada:</b> 2 series por ejercicio; jueves y sábado descansas sin culpa.</p>'+notes;
  if(ro&&fwk(wfor))notes='<p class="note info"><b>Vista previa del '+DAYS[wfor.getDay()].n.toLowerCase()+' '+wfor.getDate()+' '+MES3[wfor.getMonth()]+'.</b> Así viene tu rutina; se anota cuando llegue el día. <a href="#" data-wk="0">Volver a esta semana</a></p>';
  else if(ro)notes='<p class="note info"><b>Solo para ver.</b> Es lo que anotaste el '+DAYS[wfor.getDay()].n.toLowerCase()+' '+wfor.getDate()+' '+MES3[wfor.getMonth()]+'. Las semanas pasadas no se editan. <a href="#" data-wk="0">Volver a esta semana</a></p>'+(gymClosed(wfor)?'<p class="note info"><b>Ese día marcaste el gym cerrado.</b></p>':doneSets(wfor)?'':'<p class="note">Ese día no anotaste series.</p>');

  /* modo de la semana y gimnasio: una sola fila plegada (13 dic 2026) */
  var optB='<div class="wmode"><span class="eyebrow">Modo de esta semana</span><div class="seg" role="group" aria-label="Modo de la semana">'+["full","ocu","sup"].map(function(m){return '<button type="button" data-wmode="'+m+'" aria-pressed="'+(m===wm)+'">'+MODES[m].n+'</button>';}).join("")+'</div><p class="small muted">'+MODES[wm].d+'</p></div>'+
    '<div class="wmode wgym"><span class="eyebrow">¿Dónde entrenas?</span><div class="seg" role="group" aria-label="Gimnasio">'+[[0,PF.BV?"Mi gym":"Gym de la uni"],[1,"Otro gym (casa)"]].map(function(x){return '<button type="button" data-og="'+x[0]+'" aria-pressed="'+(ogd===!!x[0])+'">'+x[1]+'</button>';}).join("")+'</div>'+(ogd?'<p class="small muted">Se guarda aparte: no mueve tus pesos ni récords de '+GU+'.</p>':'')+'</div>';
  var optS=cmI("calendario")+'<b>Semana ocupada u otro gym</b>'+(wm!=="full"||ogd?' <span class="small muted">· '+(wm!=="full"?MODES[wm].n.toLowerCase():'')+(wm!=="full"&&ogd?' · ':'')+(ogd?'casa':'')+'</span>':'');
  var modeH=ro?'<p class="wopt-ro eyebrow">Modo: '+MODES[wm].n.toLowerCase()+' · '+(ogd?'otro gym (casa)':(PF.BV?'tu gym':'gym de la uni'))+'</p>':more("wopt",optS,optB,"wopt"),gymH='';
  var dmus=g.ex.reduce(function(a,e){var m=musOf(e);if(m)m.p.forEach(function(x){if(a.indexOf(x)<0)a.push(x);});return a;},[]),dmusT=enMusTx(dmus.length?dmus:null);
  $("wohead").innerHTML=gymH+'<div class="wo-head enh" style="--dc:'+dcol(k)+'"><div class="enh-top">'+fzMiniK(dmus.length?dmus:null)+'<div class="enh-tt"><span class="eyebrow">'+(k==="sup"?'Sesión corta':/^cp[1-9]$/.test(k)?esc(g.eyebrow||"Rutina copiada")+' · '+esc(gymT(woDate(),k)):DAYS[KEYS.indexOf(k)].n+' · '+esc(gymT(woDate(),k)))+'</span><h1>'+esc(g.t)+'</h1>'+(dmusT?'<p class="enh-mus">Trabajas '+esc(dmusT)+'</p>':'')+'</div>'+enAroHTML()+'</div>'+'<div class="enmode">'+modeH+'</div>'+
    (bi.pre?'':enSemHTML(bi))+'<div class="sess" id="sess"></div>'+(notes?'<div class="enh-notes">'+notes+'</div>':'')+'</div>';
  var dd=dayDoc(woDate());
  $("exlist").innerHTML=g.ex.map(function(e,i){
    var id=exId(e),n=setsN(e),rows=dd.s[id]||[],last=lastFor(id,DH),reps=(e.sr.split("×")[1]||"").trim(),done=0,
      uk=rows.length?rows.some(function(r){return r&&r.length>3;}):exKg(id,DH),bo=nbOf(e,id,dd,DH),sug=ro?null:(!ogd&&eqvSug(id,DH,last,uk,bo))||sugFor(e,last,n,uk,bo),ogH=ogd?ogLine(id,DH,last,sug):'';
    var setsH="";
    for(var j=0;j<n;j++){
      var r=rows[j]||[],ok=!!r[2],sph=sug&&(sug.k==="up"||sug.k==="eqv"),ph=sph?[sug.w,sug.r]:last&&last.s&&last.s[j]&&+last.s[j][1]>0?last.s[j]:null;if(ok)done++;
      if(ph&&sug&&!ph[0]&&esAs(e))ph=[sug.w,ph[1]];
      var isKg=rows[j]?r.length>3:uk,wv=barOut(isKg?r[3]:r[0],isKg,bo),wph=ph?(isKg?kgs(Math.max(0,lb2kg(ph[0],sph)-barKgOf(bo))):kgs(Math.max(0,ph[0]-bo))):"—";
      setsH+='<div class="set'+(ok?' ok':'')+'" data-n="'+j+'"><span class="sn">'+(j+1)+'</span>'+
        '<label><input type="number" inputmode="decimal" step="0.5" min="0" data-f="0"'+dis+' value="'+(wv!=null&&wv!==""?wv:"")+'" placeholder="'+wph+'" aria-label="'+(isKg?'Kilos':'Libras')+(esAs(e)?' de ayuda':'')+', serie '+(j+1)+'"><button type="button" class="unit'+(isKg?' kg':'')+'" data-unit'+dis+' aria-label="Cambiar a '+(isKg?'libras':'kilos')+'">'+(isKg?'kg':'lb')+'</button></label>'+
        '<label><input type="number" inputmode="numeric" step="1" min="0" data-f="1"'+dis+' value="'+(r[1]!=null&&r[1]!==""?r[1]:"")+'" placeholder="'+(ph?ph[1]:reps)+'" aria-label="Repeticiones, serie '+(j+1)+'"><span>reps</span></label>'+
        '<button type="button" class="go"'+dis+' aria-pressed="'+ok+'" aria-label="Serie '+(j+1)+' hecha">'+ic("check")+'</button></div>';
    }
    var lastS=last&&last.s?last.s.filter(function(s){return +s[1]>0;}):[];
    var lastH=lastS.length?'<p class="ex-last">La vez pasada ('+(uk?'kg':'lb')+(bo?', sin barra':esAs(e)?' de ayuda':'')+'): <b>'+lastS.map(function(s){return kgs(Math.max(0,uk?lb2kg(s[0],false)-barKgOf(bo):s[0]-bo))+'×'+s[1];}).join(" · ")+'</b> · '+fromIso(last.d).getDate()+' '+MES3[fromIso(last.d).getMonth()]+'</p>':'';
    var dcB='',detB=barWH(e,id,ro)+lastH+(sug&&sug.s&&(sug.k==="eqv"||/pausa/.test(sug.s))?'<p class="ex-last">'+sug.t+'</p>':'')+ogH+(e.note?'<p class="ex-note">'+esc(noteTx(e.note))+'</p>':'')+bwH(e)+(ro||e._sw?'':altH(e)),non=!!noteOpen[id],mus=musOf(e);
    return '<article class="ex en'+(e.arm?' arm':'')+(done>=n?' complete':'')+'" data-i="'+i+'" data-x="'+id+'"'+(uk?' data-kg="1"':'')+(bo?' data-nb="'+bo+'"':'')+'><div class="ex-top"><button type="button" class="thumbs" data-lb="'+i+'" aria-label="Ver cómo se hace '+esc(e.n)+'">'+(exImg(e,0)?'<img src="'+esc(exImg(e,0))+'" alt=""><img src="'+esc(exImg(e,1))+'" alt="">'+ic("play"):'<span class="noim">Tuyo</span>')+'<span class="num">'+(i+1)+'</span></button>'+
      '<div class="ex-info">'+swTag(e)+'<h3>'+esc(e.n)+'</h3>'+enMetaHTML(e,n,reps)+enPuntos(n)+'</div>'+
      (mus?'<button type="button" class="enmus" data-mus="'+id+'" aria-expanded="'+!!musOpen[id]+'" aria-controls="mus-'+id+'" aria-label="Ver qué músculos trabaja '+esc(e.n)+'">'+fzMini(e)+'</button>':'')+'</div>'+
      (mus?'<button type="button" class="mrow" id="mus-'+id+'" data-lb="'+i+'" aria-label="Ver en grande los músculos que trabaja '+esc(e.n)+'"'+(musOpen[id]?'':' hidden')+'>'+musSVG(mus,false)+musTxt(mus)+'</button>':'')+
      '<div class="enmid">'+enHoyHTML(sug)+swNew(e,last,ro)+(ro?'':stallH(e,id,DH,ogd,uk,bo))+(typeof hvExTop==="function"?hvExTop(e,id,i,g,ro,sug,last,uk,bo):'')+'</div>'+
      barSw(e,id,bo,ro)+'<div class="enseth" aria-hidden="true"><span>Serie</span><span>'+(esAs(e)?'Ayuda':'Peso')+'</span><span>Reps</span><span>Listo</span></div><div class="sets">'+setsH+'</div>'+
      '<div class="ex-lnks enact">'+(typeof mdBtn==="function"?mdBtn(e,i):'')+'<button type="button" class="lnk hl enb" data-hist="'+id+'" aria-label="Ver historial de '+esc(e.n)+'">'+cmI("barras")+'Historial</button>'+(ro||typeof tecBtn!=="function"?'':tecBtn(e))+(ro?'':enBtns(swBtn(e,k)).replace(ic("swap"),cmI("intercambio")))+(typeof hvExLnks==="function"?enBtns(hvExLnks(e,id,ro)).replace(/<button[^>]*data-hvdc[\s\S]*?<\/button>/,function(m){dcB=m;return '';}):'')+
      (detB||dcB?'<button type="button" class="lnk ntog enb" data-note="'+id+'" aria-expanded="'+non+'" aria-controls="nt-'+id+'">'+cmI("ojo")+'Más<i class="chv" aria-hidden="true"></i></button>':'')+'</div>'+
      (detB||dcB?'<div class="ex-nt" id="nt-'+id+'"'+(non?'':' hidden')+'>'+(dcB?'<div class="ex-lnks enact ormas">'+dcB+'</div>':'')+detB+'</div>':'')+'</article>';
  }).join("")+(LEGK[k]&&!gymClosed(woDate())?rodCard():"")+zdCards()+(ro?"":armBtnHTML());
  updWoStats();sessBox();if(typeof jtEntreno==="function")jtEntreno();
  if(typeof enFoldApply==="function")enFoldApply();if(typeof orTip==="function")orTip("entreno");
  var pc=$("wdays").querySelector('[aria-pressed="true"]');if(pc){var w=$("wdays");w.scrollLeft=pc.offsetLeft-(w.clientWidth-pc.offsetWidth)/2;}
}
/* cronómetro de la sesión completa: se guarda en el día de hoy (ss inicio, se fin, lt última serie) */
var sessIv=0;
function sess(d){var dd=dayDoc(d||TODAY);if(!dd.ss)return {st:"off",ms:0};if(dd.se)return {st:"end",ss:dd.ss,se:dd.se,ms:dd.se-dd.ss};if(d&&!sameDay(d,TODAY))return {st:"end",ss:dd.ss,se:dd.lt||dd.ss,ms:(dd.lt||dd.ss)-dd.ss};return {st:"on",ss:dd.ss,ms:Date.now()-dd.ss};}
/* reiniciar el cronómetro de cualquier día: borra inicio, fin y última serie (no toca las series) */
var rstArm=0,sessEdit=false;
function sessSet(d,hm,min){var p=hm.split(":"),st=new Date(d.getFullYear(),d.getMonth(),d.getDate(),+p[0],+p[1]).getTime(),dd=dayDoc(d);dd.ss=st;dd.se=st+min*60000;dd.lt=dd.se;dd._auth=Date.now();saveDay(d);sessEdit=false;sessUI();if(view==="hoy")renderHoy();toast("Sesión guardada: "+dur(min));}
function sessReset(d){var dd=dayDoc(d);delete dd.ss;delete dd.se;delete dd.lt;dd._auth=Date.now();saveDay(d);sessUI();toast("Cronómetro reiniciado"+(sameDay(d,TODAY)?". Arranca de nuevo con tu siguiente serie":""));}
function clock(ms){var t=Math.max(0,Math.floor(ms/1000)),h=Math.floor(t/3600),m=Math.floor(t%3600/60),x=t%60;return (h?h+":"+pad(m):m)+":"+pad(x);}
function hhmm(ts){var d=new Date(ts);return d.getHours()+":"+pad(d.getMinutes());}
function sessStart(){var dd=dayDoc(TODAY);if(dd.ss&&!dd.se)return;dd.ss=Date.now();delete dd.se;saveDay(TODAY);sessUI();}
function sessEnd(){var dd=dayDoc(TODAY);if(!dd.ss||dd.se)return;dd.se=Date.now();dd._auth=Date.now();saveDay(TODAY);sessUI();toast("Sesión terminada: "+dur(Math.round((dd.se-dd.ss)/60000)));}
/* fin de la rutina: la sesión acaba con la última serie marcada, no cuando tocas el botón */
function sessEndLast(){var dd=dayDoc(TODAY);if(!dd.ss||dd.se)return;var t=dd.lt&&dd.lt>dd.ss?dd.lt:Date.now();dd.se=Math.max(dd.ss+60000,t);dd._auth=Date.now();saveDay(TODAY);sessUI();toast("Sesión terminada: "+dur(Math.round((dd.se-dd.ss)/60000)));}
/* repara días terminados cuyo fin quedó en la hora en que tocaste el botón (más de 15 min después de la última serie) */
function finFix(d){var dd=dayDoc(d);if(dd.fin===1&&dd.ss&&dd.se&&dd.lt&&dd.lt>dd.ss&&dd.se-dd.lt>15*60000){dd.se=Math.max(dd.ss+60000,dd.lt);dd._auth=Date.now();saveDay(d);sessUI();}}
function sessResume(){var dd=dayDoc(TODAY);if(!dd.se)return;delete dd.se;dd._auth=Date.now();saveDay(TODAY);sessUI();}
function sessAutoClose(){var dd=dayDoc(TODAY);if(dd.ss&&!dd.se){var lt=dd.lt||dd.ss;if(Date.now()-lt>2*3600000){dd.se=Math.max(dd.ss+60000,lt+5*60000);saveDay(TODAY);}}}
function blkPill(){
  var p=$("blkpill"),S1=sess();
  if(S1.st==="on"){p.hidden=false;p.classList.add("live");p.innerHTML=ic("prep")+'<b>'+clock(S1.ms)+'</b>';p.title="Sesión en curso desde las "+hhmm(S1.ss)+". Toca para ir a Entreno";p.setAttribute("aria-label","Sesión en curso, "+clock(S1.ms)+". Ir a Entreno");return;}
  p.hidden=true;p.classList.remove("live");p.removeAttribute("aria-label");
}
function sessBox(){
  var b=$("sess");if(!b)return;if(wfor&&fwk(wfor)){b.hidden=true;b.innerHTML="";return;}var wd=woDate(),past=woPast(),S1=sess(wd),goal=GMat(wd)[wsel]||80,over=S1.ms>goal*60000;
  b.hidden=false;var futc=wsel&&ddiff(chipDate(wsel),TODAY)>0;
  var rst=roWo()?'':(S1.st==="off"?'':'<button class="btn ghost sm rst" type="button" data-sess="reset" data-d="'+iso(wd)+'">'+(rstArm?'¿Seguro? Toca otra vez':'Reiniciar')+'</button>')+'<button class="btn ghost sm rst" type="button" data-sess="edit">Poner tiempo</button>';
  if(sessEdit){var sd=new Date(S1.ss||new Date(wd.getFullYear(),wd.getMonth(),wd.getDate(),+(gymT(wd,wsel)||"10:00").split(":")[0],+(gymT(wd,wsel)||"10:00").split(":")[1]).getTime()),mn=S1.ss?Math.max(1,Math.round(S1.ms/60000)):(GMIN[wsel]||80);
    b.hidden=false;b.className="sess edit";
    b.innerHTML='<div class="sess-t"><span class="eyebrow">Poner tiempo'+(past?' · '+DAYS[wd.getDay()].n.toLowerCase()+' '+wd.getDate():'')+'</span><div class="sess-f"><label>Empezaste<input type="time" id="sesIni" value="'+pad(sd.getHours())+':'+pad(sd.getMinutes())+'"></label><label>Duró<span><input type="number" id="sesMin" inputmode="numeric" min="1" max="600" value="'+mn+'"> min</span></label></div></div><div class="sess-b"><button class="btn pri sm" type="button" data-sess="save" data-d="'+iso(wd)+'">Guardar</button><button class="btn ghost sm rst" type="button" data-sess="cancel">Cancelar</button></div>';
    return;}
  if(futc&&!past){var fd=chipDate(wsel);b.className="sess off fut";
    b.innerHTML='<div class="sess-t"><span class="eyebrow">Sesión del '+DAYS[fd.getDay()].n.toLowerCase()+' '+fd.getDate()+'</span><b>0:00</b><span class="small muted">Ese día todavía no llega. Su cronómetro aparece aquí cuando llegue. El tiempo de hoy está en el chip de hoy.</span></div>';return;}
  b.className="sess "+S1.st+(over?" over":"");
  var btn=past?'':S1.st==="off"?'<button class="btn pri sm" type="button" data-sess="start">'+ic("play")+'Empezar</button>':S1.st==="on"?'<button class="btn ghost sm" type="button" data-sess="end">Terminar</button>':'<button class="btn ghost sm" type="button" data-sess="resume">Reanudar</button>';
  var sub=S1.st==="off"?(past?"No hay tiempo guardado ese día":""):S1.st==="on"?"Desde las "+hhmm(S1.ss)+" · meta ≈"+goal+" min":"De "+hhmm(S1.ss)+" a "+hhmm(S1.se)+" · meta ≈"+goal+" min";
  b.innerHTML='<div class="sess-t"><span class="eyebrow">'+(past?"Sesión del "+DAYS[wd.getDay()].n.toLowerCase()+" "+wd.getDate():futc?"Sesión de hoy, "+DAYS[TODAY.getDay()].n.toLowerCase()+" "+TODAY.getDate():S1.st==="on"?"Sesión en curso":S1.st==="end"?"Sesión terminada":"Sesión")+'</span><b id="sessclock">'+clock(S1.ms)+'</b><span class="small muted">'+sub+'</span></div><div class="sess-b">'+btn+rst+'</div><div class="prog"><i id="sessbar" style="width:'+Math.min(100,S1.ms/(goal*600))+'%"></i></div>';
}
function sessUI(){
  blkPill();sessBox();
  var on=sess().st==="on";
  if(on&&!sessIv)sessIv=setInterval(sessTick,1000);
  if(!on&&sessIv){clearInterval(sessIv);sessIv=0;}
}
function sessTick(){
  var S1=sess();if(S1.st!=="on"){sessUI();return;}
  var c=clock(S1.ms),pb=$("blkpill").querySelector("b");if(pb)pb.textContent=c;
  if(woPast()||sessEdit)return;var e=$("sessclock");if(e)e.textContent=c;
  var bar=$("sessbar");if(bar){var g=(GMat(woDate())[wsel]||80)*60000;bar.style.width=Math.min(100,S1.ms/g*100)+"%";$("sess").classList.toggle("over",S1.ms>g);}
}
function updWoStats(){
  var k=wsel,dd=dayDoc(woDate()),tot=entTotal(k,woDate()),n=0,vol=0;
  exList(k,woDate()).forEach(function(e){(dd.s[exId(e)]||[]).forEach(function(r,j){if(r&&r[2]&&j<setsN(e)){n++;vol+=(+r[0]||0)*(+r[1]||0);}});});
  var s=$("stS");if(!s)return;
  s.querySelector("b").textContent=n+" de "+tot;s.classList.toggle("ok",n>=tot);if(typeof enAro==="function")enAro(n,tot);
  var wd=woDate(),fin=dayDoc(wd).fin===1;
  /* rutina completa: el cronómetro se detiene solo (solo hoy y si sigue corriendo) */
  if(n>=tot&&!fin&&sameDay(wd,TODAY)&&sess().st==="on")sessEndLast();
  if(fin&&!roWo())finFix(wd);
  var fh='';
  if(roWo())fh=n?'<div class="wo-done">'+cmI(n>=tot?"trofeo":"bandera","wodi")+'<b>'+(n>=tot?'Entreno completo':'Rutina a medias')+'</b><p class="small muted">'+n+(n<tot?' de '+tot:'')+' series.</p></div>'+ftHTML(wd,true)+cmpHTML(k,wd,n>=tot):'';
  else if(fin)fh='<div class="wo-done">'+cmI(n>=tot?"trofeo":"bandera","wodi")+'<b>'+(n>=tot?'Entreno completo':'Rutina terminada')+'</b><p class="small muted">'+n+(n<tot?' de '+tot:'')+' series. Ahora toca tu comida de después del gym.</p><button class="btn ghost sm" type="button" data-fin="0">Seguir entrenando</button></div>'+ftHTML(wd,false)+(typeof amgCardHTML==="function"?amgCardHTML(wd):"")+(typeof hvShareCard==="function"?hvShareCard(wd):"")+cmpHTML(k,wd,n>=tot);
  else if(n>=tot)fh='<button class="wo-done wo-tap" type="button" data-fin="1">'+cmI("trofeo","wodi")+'<b>Entreno completo</b><p class="small muted">'+tot+' series. Ahora toca tu comida de después del gym.</p><span class="wo-cta">Toca para ver cómo te fue contra la vez pasada</span></button>';
  else if(n>0)fh='<button class="btn ghost wo-fin" type="button" data-fin="1">'+cmI("bandera")+'Terminar la rutina aquí ('+n+' de '+tot+' series)</button>';
  $("wofoot").innerHTML=fh;
  var rc=$("woreco");if(rc){var h0=fin||roWo()?'':recoHTML(k,wd);rc.hidden=!h0;rc.innerHTML=h0;}
}
$("wofoot").addEventListener("click",function(e){var b=e.target.closest("[data-fin]");if(!b)return;var d=woDate(),dd=dayDoc(d),on=b.dataset.fin==="1";
  dd.fin=on?1:0;dd._auth=Date.now();saveDay(d);
  if(on&&sameDay(d,TODAY)&&sess().st==="on")sessEndLast();
  updWoStats();if(on){var f=$("wofoot");if(f.scrollIntoView)f.scrollIntoView({behavior:"smooth",block:"start"});}});
/* ===== al completar la rutina: comparación con la misma sesión de la semana pasada y análisis por reglas (sin internet) ===== */
function dayKeyOf(d){var rk=dayRK(d);if(rk)return rk;return modeOf(d)==="sup"?"sup":KEYS[d.getDay()];}
function sessSum(rows,n,id){
  var S=(rows||[]).slice(0,n).filter(function(r){return r&&r[2]&&+r[1]>0;}).map(function(r){return asSet(id,r);});if(!S.length)return null;
  var C=asCon(S),cA=C.filter(function(x){return x[0]<0;});if(cA.length)C=cA;   /* asistidas: con ayuda contra con ayuda; la prueba sin ayuda va aparte */
  var w=Math.max.apply(null,C.map(function(x){return x[0];})),T=C.filter(function(x){return x[0]===w;});
  return {bl:C[0][2]===1,s:S,w:w,rt:T.reduce(function(a,x){return a+x[1];},0),nt:T.length,minR:Math.min.apply(null,T.map(function(x){return x[1];})),reps:S.reduce(function(a,x){return a+x[1];},0),vol:S.reduce(function(a,x){return a+asCarga(id,x)*x[1];},0)};}
function prevSession(k,d,ids){var D=collectDays(),og=ogDay(d);
  for(var i=1;i<=42;i++){var p=addD(d,-i),v=D[iso(p)];if(!v||!v.s||gymClosed(p)||dayKeyOf(p)!==k||ogDoc(v)!==og)continue;
    if(ids.some(function(id){return (v.s[id]||[]).some(rowDone);}))return {d:p,doc:v,ago:i};}
  return null;}
function cmpData(k,d){
  var L=exList(k,d),ids=L.map(exId),P=prevSession(k,d,ids);if(!P)return null;var dd=dayDoc(d),bi=blockInfo(d),deload=!bi.pre&&bi.wk===5;
  var X=L.map(function(e){var id=exId(e),n=setsN(e,d),c=sessSum(dd.s[id],n,id),p=sessSum(P.doc.s[id],99,id),rr=repRange(e.sr),o={e:e,n:String(e.n).split(" (")[0].split(",")[0],c:c,p:p,rr:rr};
    if(!c)return o;if(p&&c.bl!==p.bl)p=o.p=null;if(!p){o.st="new";return o;}
    var dw=c.w-p.w;
    if(dw>0){o.st="up";o.tag="+"+kgs(dw)+" lb";}
    else if(dw<0){o.st=c.vol>p.vol?"mix":"down";o.tag="−"+kgs(-dw)+" lb";}
    else{var dr=c.rt-p.rt;if(c.nt!==p.nt)dr=c.reps-p.reps;o.st=dr>0?"up":dr<0?"down":"eq";o.tag=dr>0?"+"+dr+" rep":dr<0?"−"+(-dr)+" rep":"igual";}
    o.top=rr&&c.nt>=Math.min(2,n)&&c.minR>=rr[1]+repMas(e,c.w);
    o.fade=c.s.length>=3&&c.nt>=2&&(function(){var T=c.s.filter(function(x){return x[0]===c.w;});return T[T.length-1][1]<=Math.floor(T[0][1]*0.7);})();
    return o;});
  var both=X.filter(function(o){return o.c&&o.p;}),cv=0,pv=0,cr=0,pr=0;both.forEach(function(o){cv+=o.c.vol;pv+=o.p.vol;cr+=o.c.reps;pr+=o.p.reps;});
  var Sc=sess(d),Sp=sess(P.d);
  return {P:P,X:X,both:both,cv:cv,pv:pv,cr:cr,pr:pr,deload:deload,mc:Sc.st==="off"?0:Math.round(Sc.ms/60000),mp:Sp.st==="off"?0:Math.round(Sp.ms/60000),goal:GMat(d)[k]||0};
}
/* recomendaciones para la siguiente sesión de la misma rutina; pre=true cuando se muestran al empezar (Entreno, arriba) */
function cmpNext(x,pre){
  var next=[],B=x.X.filter(function(o){return o.c&&o.p;}),dn=B.filter(function(o){return o.st==="down";}),eq=B.filter(function(o){return o.st==="eq";});
  if(x.deload){next.push(pre?'Terminó la semana ligera: regresa a tus pesos de antes.':'La semana que viene vuelve el bloque: regresa a tus pesos de antes de la semana ligera.');return next;}
  var ta=x.X.filter(function(o){return o.c&&o.top&&esAs(o.e)&&o.c.w<0;});if(ta.length)next.push((pre?'Quita ':'La próxima quita ')+STEP+' lb de ayuda en '+cmpList(ta.map(function(o){return o.n;}))+': '+(pre?'la vez pasada llegaste':'llegaste')+' al tope de reps en todas.');
  var tp=x.X.filter(function(o){return o.c&&o.top&&!esAs(o.e);});if(tp.length)next.push((pre?'Sube ':'La próxima sube ')+STEP+' lb en '+cmpList(tp.map(function(o){return o.n;}))+': '+(pre?'la vez pasada llegaste':'llegaste')+' al tope de reps en todas.');
  if(dn.length)next.push('En '+cmpList(dn.map(function(o){return o.n;}))+' repite el peso '+(pre?'de la vez pasada':'de hoy')+' hasta recuperar las reps. Si bajas dos semanas seguidas, revisa sueño y comida.');
  var fd=x.X.filter(function(o){return o.c&&o.fade&&o.st!=="up";});if(fd.length)next.push('En '+cmpList(fd.map(function(o){return o.n;}))+' se te cayeron mucho las reps de la primera a la última serie: descansa el tiempo completo ('+esc(fd[0].e.rest)+').');
  var eq2=eq.filter(function(o){return !o.top;});if(eq2.length)next.push('En '+cmpList(eq2.map(function(o){return o.n;}))+' busca +1 rep en la primera serie con el mismo peso.');
  if(x.mc&&x.goal&&x.mc>x.goal+15)next.push('Usa el reloj de descanso y no alargues las pausas, para terminar en ≈'+x.goal+' min.');
  if(!next.length)next.push('Sigue con lo que te sugiere cada ejercicio: +1 rep hasta el tope del rango (2 más si pesa menos de 50 lb) y luego +'+STEP+' lb.');
  return next.slice(0,4);}
/* al empezar: las recomendaciones que dejó la última sesión de esta rutina (solo si hoy todavía no la terminas) */
function recoHTML(k,d){
  var ids=exList(k,d).map(exId),P=prevSession(k,d,ids);if(!P)return '';
  var x=cmpData(k,P.d);
  if(!x){var dd0=P.doc,bi=blockInfo(P.d);x={deload:!bi.pre&&bi.wk===5,mc:0,goal:0,X:exList(k,P.d).map(function(e){var n=setsN(e,P.d),c=sessSum(dd0.s[exId(e)],n,exId(e)),rr=repRange(e.sr),o={e:e,n:String(e.n).split(" (")[0].split(",")[0],c:c,p:null};
    if(c){o.top=rr&&c.nt>=Math.min(2,n)&&c.minR>=rr[1]+repMas(e,c.w);var T=c.s.filter(function(z){return z[0]===c.w;});o.fade=c.s.length>=3&&T.length>=2&&T[T.length-1][1]<=Math.floor(T[0][1]*0.7);}return o;})};}
  var pd=P.d;
  return more("reco",cmI("foco")+'<b>Consejo de la vez pasada</b>','<ul>'+cmpNext(x,true).map(function(t){return '<li>'+t+'</li>';}).join("")+'</ul>',"cmpb n reco");}
function cmpList(a){a=a.map(function(x){return '<b style="color:var(--fg)">'+esc(x)+'</b>';});return a.length<2?a.join(""):a.slice(0,-1).join(", ")+" y "+a[a.length-1];}
function cmpHTML(k,d,all){
  var x=cmpData(k,d);
  if(!x)return '<div class="card cmp"><h3>Comparación</h3><p class="small muted">Es la primera vez que registras esta rutina'+(ogDay(d)?' en este gym':'')+'. La semana que viene, al terminar, verás aquí qué mejoraste contra hoy.</p></div>';
  var pd=x.P.d,lab=x.P.ago===7?'el '+DAYS[pd.getDay()].n.toLowerCase()+' pasado, '+pd.getDate()+' '+MES3[pd.getMonth()]:'tu última sesión igual, '+DAYS[pd.getDay()].n.toLowerCase()+' '+pd.getDate()+' '+MES3[pd.getMonth()];
  var vp=x.pv?Math.round((x.cv-x.pv)/x.pv*100):0,up=x.both.filter(function(o){return o.st==="up";}),dn=x.both.filter(function(o){return o.st==="down";}),eq=x.both.filter(function(o){return o.st==="eq";}),mx=x.both.filter(function(o){return o.st==="mix";});
  var h='<div class="card cmp"><div class="sec-h"><h3>Contra la semana pasada</h3><span class="r small muted">'+lab+'</span></div>';
  var cmpIc=function(v){return cmI(v>0?"sube":v<0?"baja":"igual");};
  h+='<div class="kpis"><div class="stat'+(vp>0?' ok':'')+'">'+cmpIc(vp)+'<b>'+(vp>0?'+':vp<0?'−':'')+Math.abs(vp)+'%</b><span>volumen (lb × reps)</span></div><div class="stat'+(x.cr>x.pr?' ok':'')+'">'+cmpIc(x.cr-x.pr)+'<b>'+(x.cr>x.pr?'+':x.cr<x.pr?'−':'')+Math.abs(x.cr-x.pr)+'</b><span>reps totales</span></div><div class="stat'+(up.length?' ok':'')+'">'+cmI("trofeo")+'<b>'+up.length+'<small>/'+x.both.length+'</small></b><span>ejercicios que subieron</span></div></div>';
  h+='<ul class="cmpl">'+x.X.map(function(o){if(!o.c)return '';
    var a=o.p?kgs(o.p.w)+'×'+o.p.s.filter(function(s){return s[0]===o.p.w;}).map(function(s){return s[1];}).join('/'):'—',b=kgs(o.c.w)+'×'+o.c.s.filter(function(s){return s[0]===o.c.w;}).map(function(s){return s[1];}).join('/');
    return '<li class="'+(o.st||'new')+'">'+cmI(o.st==="up"?"sube":o.st==="down"?"baja":o.st==="new"?"listo":"igual","cmpi")+'<span class="nm">'+esc(o.n)+'</span><span class="vs">'+a+' → <b>'+b+'</b></span><span class="tg">'+(o.st==="new"?'nuevo':o.tag)+'</span></li>';}).join("")+'</ul><p class="small muted">Libras × reps de las series con tu peso más alto.'+(x.X.some(function(o){return o.c&&o.c.w<0;})?' En asistidas el peso va en negativo: es la ayuda, y mientras menos, mejor.':'')+'</p>';
  var good=[],bad=[],next=cmpNext(x,false);if(!all)bad.push('Terminaste la rutina a medias. Si fue por tiempo, la próxima elige el modo Ocupada.');
  if(up.length)good.push('Subiste en '+cmpList(up.map(function(o){return o.n;}))+'.');
  if(vp>=3)good.push('Moviste '+vp+'% más volumen que la semana pasada.');
  if(all)good.push('Completaste todas las series.');
  if(x.mc&&x.goal&&x.mc<=x.goal+10)good.push('Terminaste en '+dur(x.mc)+(x.mp?' (la semana pasada '+dur(x.mp)+')':'')+', dentro de la meta.');
  if(x.deload){bad.push('Es semana ligera: bajar peso o series es lo que toca, no cuenta como retroceso.');}
  else{
    if(dn.length)bad.push('Bajaste en '+cmpList(dn.map(function(o){return o.n+' ('+o.tag+')';}))+'.');
    if(eq.length)bad.push('Repetiste exactamente lo mismo en '+cmpList(eq.map(function(o){return o.n;}))+'.');
    if(mx.length)bad.push('En '+cmpList(mx.map(function(o){return o.n;}))+' bajaste peso pero hiciste más reps: está bien si fue por técnica.');
    if(x.mc&&x.goal&&x.mc>x.goal+15)bad.push('La sesión duró '+dur(x.mc)+', '+dur(x.mc-x.goal)+' más que la meta.');
  }
  if(!bad.length)bad.push('Nada que corregir hoy.');
  var blk=function(t,c,a){return '<div class="cmpb '+c+'"><span class="eyebrow">'+cmI(c==="g"?"listo":c==="w"?"baja":"meta")+t+'</span><ul>'+a.map(function(s){return '<li>'+s+'</li>';}).join("")+'</ul></div>';};
  h+=blk('Qué hiciste bien','g',good)+blk('Qué no salió tan bien','w',bad)+blk('Qué mejorar la próxima','n',next.slice(0,4))+'</div>';
  return h;
}
var LB=2.20462;
function toLb(v){return v===""||v==null?"":Math.round(v*LB*10)/10;}
function setRow(el){
  var art=el.closest(".ex"),id=art.dataset.x,j=+el.closest(".set").dataset.n,dd=dayDoc(woDate());
  if(!dd.s[id])dd.s[id]=[];
  /* barra: la primera vez que anotas hoy, el día se queda con el modo con el que se dibujó */
  if(art.dataset.nb&&!(dd.sb&&Object.prototype.hasOwnProperty.call(dd.sb,id))){if(!dd.sb)dd.sb={};dd.sb[id]=+art.dataset.nb;}
  var kg=dd.s[id].length?dd.s[id].some(function(r){return r&&r.length>3;}):art.dataset.kg==="1";
  while(dd.s[id].length<=j)dd.s[id].push(kg?["","",0,""]:["","",0]);
  return {art:art,id:id,j:j,row:dd.s[id][j],e:WG()[wsel].ex[+art.dataset.i],bo:dd.sb&&dd.sb[id]>0?dd.sb[id]:0};
}
var inT=0;
$("exlist").addEventListener("input",function(e){
  var t=e.target;if(t.tagName!=="INPUT")return;if(t.dataset.barw)return;var o=setRow(t),v=t.value===""?"":+t.value;if(v<0&&esAs(o.e))v=-v;if(+t.dataset.f===0&&o.row.length>3){v=barIn(v,true,o.bo);o.row[3]=v;o.row[0]=toLb(v);}else if(+t.dataset.f===0)o.row[0]=barIn(v,false,o.bo);else o.row[+t.dataset.f]=v;
  clearTimeout(inT);var wd0=woDate();inT=setTimeout(function(){saveDay(wd0);},500);
  if(o.row[2])updateLast(o.id,o.e);
});
/* peso de la barra por ejercicio (Detalles). Si hoy lo anotas sin barra, lo que escribiste se queda igual y el total se ajusta */
$("exlist").addEventListener("change",function(e){
  var t=e.target;if(!t.dataset||!t.dataset.barw)return;var id=t.dataset.barw,v=+t.value;if(!(t.value!==""&&v>=0&&v<=100)){t.value=barLb(WG()[wsel].ex[+t.closest(".ex").dataset.i],id);return;}
  v=Math.round(v*2)/2;var C=JSON.parse(JSON.stringify(sget("cfg")||{}));if(!C.bar)C.bar={};var old=barLb(WG()[wsel].ex[+t.closest(".ex").dataset.i],id);C.bar[id]=v;sput("cfg",C);
  var dd=dayDoc(woDate());if(dd.sb&&dd.sb[id]>0){(dd.s[id]||[]).forEach(function(r){if(!r)return;if(r.length>3){if(r[3]!==""&&r[3]!=null){r[3]=r1(r[3]+barKgOf(v)-barKgOf(old));r[0]=toLb(r[3]);}}else if(r[0]!==""&&r[0]!=null)r[0]=r1(r[0]+v-old);});dd.sb[id]=v;saveDay(woDate());}
  renderEntreno();toast("La barra pesa "+kgs(v)+" lb");});
$("exlist").addEventListener("click",function(e){
  var rb=e.target.closest("[data-rod]");if(rb){var rd=woDate(),rdd=dayDoc(rd),rv=+rb.dataset.rod;if(rdd.rod===rv){delete rdd.rod;rdd._auth=Date.now();}else rdd.rod=rv;saveDay(rd);var card=rb.closest(".rod");if(card)card.outerHTML=rodCard();if(rdd.rod!=null)toast("Rodilla: "+rv+" de 10");return;}
  var al=e.target.closest("[data-alt]");if(al){var C=JSON.parse(JSON.stringify(sget("cfg")||{}));if(!C.alt)C.alt={};if(C.alt[al.dataset.alt])delete C.alt[al.dataset.alt];else C.alt[al.dataset.alt]=1;sput("cfg",C);
    var ix=+al.closest(".ex").dataset.i;renderEntreno();var ne=WG()[wsel].ex[ix];if(ne)toast("Ahora: "+ne.n.split(" (")[0].toLowerCase());return;}
  var nt=e.target.closest("[data-note]");if(nt){var nid=nt.dataset.note,non=!noteOpen[nid];noteOpen[nid]=non;nt.setAttribute("aria-expanded",non);var np=document.getElementById("nt-"+nid);if(np)np.hidden=!non;return;}
  var mt=e.target.closest("[data-mus]");if(mt){var mid=mt.dataset.mus,on=!musOpen[mid];musOpen[mid]=on;mt.setAttribute("aria-expanded",on);var pnl=document.getElementById("mus-"+mid);if(pnl)pnl.hidden=!on;return;}
  var hs=e.target.closest("[data-hist]");if(hs){goStats(hs.dataset.hist);return;}
  var lb=e.target.closest("[data-lb]");if(lb){openLB(WG()[wsel].ex[+lb.dataset.lb]);return;}
  var bs=e.target.closest("[data-bar]");if(bs){
    /* con/sin barra: lo guardado ya es el total, así que solo cambia cómo se ve; el día recuerda el modo para la próxima vez */
    var ba=bs.closest(".ex"),bid=ba.dataset.x,bex=WG()[wsel].ex[+ba.dataset.i],bdd=dayDoc(woDate());if(!bdd.sb)bdd.sb={};
    var nb=bs.dataset.bar==="1";bdd.sb[bid]=nb?barLb(bex,bid):0;saveDay(woDate());renderEntreno();
    var nbb=document.querySelector('#exlist .ex[data-x="'+bid+'"] [data-bar="'+(nb?1:0)+'"]');if(nbb)nbb.focus({preventScroll:true});
    toast(nb?"Sin barra: anota solo los discos, yo sumo la barra":"Con barra: anota el total");return;}
  var un=e.target.closest("[data-unit]");if(un){
    /* cambia lb/kg en todas las series del ejercicio; siempre se guarda también en lb */
    var o0=setRow(un),toKg=o0.row.length<=3,rows=dayDoc(woDate()).s[o0.id],n0=setsN(o0.e);
    while(rows.length<n0)rows.push(["","",0]);
    rows.forEach(function(r){if(toKg){r[3]=r[0]===""||r[0]==null?"":lb2kg(r[0],false);}else if(r.length>3){r.length=3;}});
    saveDay(woDate());
    /* se vuelve a dibujar para que sugerencia, última vez y casillas salgan en la unidad nueva */
    var ux=o0.id;renderEntreno();var na=document.querySelector('#exlist .ex[data-x="'+ux+'"] [data-unit]');if(na)na.focus({preventScroll:true});
    toast(toKg?"En kg: la próxima vez este ejercicio sale en kg":"En lb: la próxima vez este ejercicio sale en lb");return;}
  var go=e.target.closest(".go");if(!go)return;
  ensureAudio();
  var ogw=woDate(),ogdd=dayDoc(ogw);if(ogdd.og==null)ogdd.og=ogDay(ogw)?1:0;
  var o=setRow(go),row=go.closest(".set"),ins=row.querySelectorAll("input");
  if(!o.row[2]){
    [0,1].forEach(function(f){var cur=f===0&&o.row.length>3?o.row[3]:o.row[f];if(cur===""||cur==null){var p=parseFloat(String(ins[f].placeholder).replace(",","."));if(!isNaN(p)&&!/–/.test(ins[f].placeholder)){if(f===0&&o.row.length>3){o.row[3]=barIn(p,true,o.bo);o.row[0]=toLb(o.row[3]);}else if(f===0)o.row[0]=barIn(p,false,o.bo);else o.row[f]=p;ins[f].value=p;}}});
    o.row[2]=1;
  }else{o.row[2]=0;dayDoc(woDate())._auth=Date.now();}
  row.classList.toggle("ok",!!o.row[2]);go.setAttribute("aria-pressed",!!o.row[2]);if(o.row[2]){go.classList.remove("pop");void go.offsetWidth;go.classList.add("pop");}
  if(o.row[2]&&navigator.vibrate)try{navigator.vibrate(15);}catch(er){}
  var past=woPast(),sesNew=false;if(o.row[2]&&!past){var dd0=dayDoc(TODAY);dd0.lt=Date.now();if(!dd0.ss||dd0.se){if(!dd0.ss)sesNew=true;dd0.ss=dd0.ss||Date.now();delete dd0.se;}}
  saveDay(woDate());
  if(o.row[2]&&typeof hvVacia==="function")hvVacia(o,row);   /* aviso de serie sin reps (hevy.js) */
  var n=setsN(o.e),dd=dayDoc(woDate()),dn=(dd.s[o.id]||[]).filter(function(r,ix){return r&&r[2]&&ix<n;}).length;
  var wasC=o.art.classList.contains("complete"),allB=!!document.querySelector("#wofoot .wo-tap");
  o.art.classList.toggle("complete",dn>=n);
  updateLast(o.id,o.e);
  updWoStats();sessUI();if(typeof jtSoon==="function")jtSoon();
  if(o.row[2]){var allA=document.querySelector("#wofoot .wo-tap");
    if(allA&&!allB){sfx("logro");}else if(dn>=n&&!wasC){sfx("ejercicio");fx(o.art,"exdone",900);}else sfx("serie");}
  if(o.row[2]&&!past){
    var ex=WG()[wsel].ex,i=+o.art.dataset.i,nxt=ex[i+1];
    var lastSet=o.j===n-1;
    if(o.e.ss&&nxt&&nxt.ss===o.e.ss){toast("Superserie: pasa a "+nxt.n.split(" (")[0].toLowerCase());}
    else startRest(restSec(o.e.rest),lastSet&&nxt?"Sigue: "+nxt.n:o.e.n);
  }
  if(sesNew)toast("Arrancó el cronómetro de tu sesión");
});
function updateLast(id,e){
  if(ogDay(woDate()))return;
  var wdt=woDate(),dd=dayDoc(wdt),rows=(dd.s[id]||[]).filter(function(r){return r&&r[2];}),L=getDoc("last",{}),B=getDoc("best",{}),cur=L[id],td=iso(wdt);
  var sets=rows.map(function(r){return [+r[0]||0,+r[1]||0];}).filter(function(x){return x[1]>0;});
  if(cur&&cur.d>td){
    /* ya hay un registro más nuevo: solo actualiza el "anterior" si este día es más reciente */
    if(sets.length){if(!cur.p||cur.p.d<=td)cur.p={d:td,s:sets};}
    else if(cur.p&&cur.p.d===td)cur.p=null;
  }else{
    if(cur&&cur.d<td){L[id]={d:td,s:sets,p:{d:cur.d,s:cur.s}};}
    else if(cur){cur.s=sets;}
    else L[id]={d:td,s:sets,p:null};
    if(!sets.length){if(L[id].p){L[id]={d:L[id].p.d,s:L[id].p.s,p:null};}else delete L[id];}
  }
  sput("last",L);asFix();
  sets=rows.map(function(r){return asSet(id,r);}).filter(function(x){return x[1]>0;});
  var b=B[id],chg=false,as=ASX[id]===1?1:0;
  /* corregiste a la baja la serie que era el récord: se vuelve a sacar del historial */
  if(b&&b.d===td&&sets.length&&!sets.some(function(s){return e1s(id,s)>0&&Math.round(e1s(id,s)*10)/10>=b.e;})){
    var top=null;exHistory(id,collectDays(),"u").forEach(function(h){h.sets.forEach(function(s){var v=e1s(id,s);if(v>0){if(!top||v>top.e+0.01)top={n:b.n||e.n,kg:s[0],r:s[1],e:Math.round(v*10)/10,d:h.d};}});});
    if(top&&top.e<b.e){if(as)top.as=1;top.x=b.x&&b.x[1]>b.e?b.x:[b.d,b.e];B[id]=b=top;sput("best",B);}}
  sets.forEach(function(s){var v=e1s(id,s);if(v>0){if(!b||v>b.e+0.01){b={n:e.n,kg:s[0],r:s[1],e:Math.round(v*10)/10,d:td};if(as)b.as=1;chg=true;}}});
  if(chg){var was=B[id];
    /* volviste a dejar la misma serie que ya era tu récord: se regresa sin celebrarlo otra vez */
    if(was&&was.x){if(was.x[0]===td&&was.x[1]===b.e)was=null;else b.x=was.x;}
    B[id]=b;sput("best",B);if(was){sfx("record");}if(was)toast("Nuevo récord en "+e.n.split(" (")[0].toLowerCase()+": "+(as?(b.kg?kgs(-b.kg)+" lb de ayuda":"sin ayuda"):DOMX[id]===1&&!b.kg?"tu peso":kgs(b.kg)+" lb")+" × "+b.r);}
}
$("v-entreno").addEventListener("click",function(e){if(roWo()&&e.target.closest("[data-unit],[data-bar],.go,[data-rod],[data-alt],[data-fin],[data-sess],[data-wmode],[data-rkset],[data-wtoday]"))roBlock(e);},true);
$("v-entreno").addEventListener("input",function(e){if(roWo())roBlock(e);},true);
$("wohead").addEventListener("click",function(e){var b=e.target.closest("[data-og]");if(!b)return;var d=woDate(),on=b.dataset.og==="1";if(ogDay(d)===on)return;
  var dd=dayDoc(d);dd.og=on?1:0;dd._auth=Date.now();saveDay(d);
  if(ddiff(d,TODAY)>=0){var C=JSON.parse(JSON.stringify(sget("cfg")||{}));if(on){if(!C.og)C.og=iso(d);}else delete C.og;sput("cfg",C);}
  fixBest(dd);renderEntreno();
  toast(on?"Otro gym: estas series ya no mueven tus pesos de "+GU:(PF.BV?"Tu gym":"Gym de la uni")+(ogOn()?"":": se acabó el modo casa"));});
$("v-entreno").addEventListener("click",function(e){var b=e.target.closest("[data-wk]");if(!b||b.disabled)return;e.preventDefault();var s=+b.dataset.wk;
  var base=wfor||(wsel==="sup"||!GD[wsel]||wsel===dayRK(TODAY)?TODAY:chipDate(wsel)),nd=addD(base,7*s);
  if(ddiff(mondayOf(nd),WKMAX)>0)return;
  if(s===0||ddiff(mondayOf(nd),mondayOf(TODAY))===0){wfor=null;wsel=defWsel(TODAY);}else{if(fwk(nd)){nd=mondayOf(nd);if(base!==wfor&&GD[wsel])nd=addD(nd,GK.indexOf(wsel));}wfor=nd;wsel=woKey(nd);}
  wtoday=false;sessEdit=false;renderEntreno();vin($("exlist"));});
$("wdays").addEventListener("click",function(e){var bd=e.target.closest("[data-wdd]");if(bd){wfor=fromIso(bd.dataset.wdd);wsel=woKey(wfor);sessEdit=false;renderEntreno();vin($("exlist"));return;}var b=e.target.closest("[data-wd]");if(!b)return;wsel=b.dataset.wd;wtoday=false;wfor=null;sessEdit=false;renderEntreno();vin($("exlist"));});
$("wohead").addEventListener("click",function(e){var sb=e.target.closest("[data-sess]");if(sb){ensureAudio();var a=sb.dataset.sess;if(a==="edit"){sessEdit=true;sessBox();var f=$("sesMin");if(f)f.focus();return;}if(a==="cancel"){sessEdit=false;sessBox();return;}
if(a==="save"){var hm=$("sesIni").value,mn=parseInt($("sesMin").value,10);if(!/^\d{1,2}:\d{2}$/.test(hm)||!(mn>0&&mn<=600)){toast("Escribe la hora de inicio y los minutos que duró");return;}sessSet(fromIso(sb.dataset.d),hm,mn);return;}
if(a==="reset"){if(!rstArm){rstArm=1;sessBox();setTimeout(function(){if(rstArm){rstArm=0;sessBox();}},3500);return;}rstArm=0;sessReset(fromIso(sb.dataset.d));return;}if(a==="start")sessStart();else if(a==="end")sessEnd();else sessResume();return;}var rks=e.target.closest("[data-rkset]");if(rks){e.preventDefault();var nk=rks.dataset.rkset;setRK(TODAY,nk);wsel=GD[nk]?nk:rkDef();wtoday=false;renderAll();toast(GD[nk]?"Hoy queda como "+GD[nk].t.toLowerCase():"Hoy queda como descanso");return;}var wmb=e.target.closest("[data-wmode]");if(wmb){var m=wmb.dataset.wmode;setMode(TODAY,m);wfor=null;if(m==="sup")wsel="sup";else if(wsel==="sup")wsel=GD[TKEY]&&TKEY!=="sup"?TKEY:rkDef();renderAll();toast("Semana "+MODES[m].n.toLowerCase()+": "+MODES[m].d);return;}var wt=e.target.closest("[data-wtoday]");if(wt){e.preventDefault();wtoday=wt.dataset.wtoday==="1";wfor=null;renderEntreno();return;}if(e.target.closest("[data-goguia]")){e.preventDefault();show("guia");var el=$("lcap");if(el)el.scrollIntoView({block:"start"});}});

/* temporizador de descanso */
var TM={end:0,dur:0,iv:0,hide:0},AC=null;
function ensureAudio(){try{if(!AC){try{if(navigator.audioSession)navigator.audioSession.type="ambient";}catch(e){}var C=window.AudioContext||window.webkitAudioContext;if(C)AC=new C();}if(AC&&AC.state==="suspended")AC.resume();}catch(e){}}
function beep(){try{if(!AC)return;[0,0.22,0.44].forEach(function(t,i){var o=AC.createOscillator(),g=AC.createGain();o.type="sine";o.frequency.value=i===2?1175:880;g.gain.setValueAtTime(0.0001,AC.currentTime+t);g.gain.exponentialRampToValueAtTime(0.25,AC.currentTime+t+0.02);g.gain.exponentialRampToValueAtTime(0.0001,AC.currentTime+t+0.18);o.connect(g);g.connect(AC.destination);o.start(AC.currentTime+t);o.stop(AC.currentTime+t+0.2);});}catch(e){}if(navigator.vibrate)try{navigator.vibrate([180,90,180]);}catch(e){}}
function startRest(sec,label){
  var el=$("timer");clearTimeout(TM.hide);el.classList.remove("end");
  TM.dur=sec;TM.end=Date.now()+sec*1000;$("tmt").textContent="Descanso · "+Math.round(sec/60*10)/10+" min";$("tms").textContent=label;
  el.classList.add("on");clearInterval(TM.iv);TM.iv=setInterval(tick,250);tick();
  if(typeof avnRest==="function")avnRest(label);  /* aviso de fin de descanso si sales de la app (src/avisos.js) */
}
function tick(){
  var left=Math.max(0,TM.end-Date.now()),s=Math.ceil(left/1000);
  $("tmtxt").textContent=Math.floor(s/60)+":"+pad(s%60);
  $("tmval").setAttribute("stroke-dashoffset",(138.2*(1-left/(TM.dur*1000))).toFixed(1));
  if(left<=0){clearInterval(TM.iv);$("timer").classList.add("end");$("tmt").textContent="¡A la siguiente serie!";beep();TM.hide=setTimeout(stopRest,7000);}
}
function stopRest(){clearInterval(TM.iv);clearTimeout(TM.hide);$("timer").classList.remove("on","end");}
$("tmadd").addEventListener("click",function(){if($("timer").classList.contains("end")){clearTimeout(TM.hide);$("timer").classList.remove("end");TM.end=Date.now()+15000;TM.dur=15;TM.iv=setInterval(tick,250);}else{TM.end+=15000;TM.dur+=15;}tick();});
$("tmskip").addEventListener("click",stopRest);

/* visor de imágenes */
var lbFrom=null;
/* ===== mapa de músculos: cuerpo de frente y de espalda con lo que trabaja cada ejercicio ===== */
var MUSN={pecS:"pecho superior",pec:"pecho",dA:"hombro frontal",dL:"hombro lateral",dP:"hombro posterior",bic:"bíceps",brq:"braquial",ant:"antebrazo",abs:"abdomen",obl:"oblicuos",cua:"cuádriceps",adu:"aductores",trp:"trapecio",lat:"dorsal ancho",rom:"espalda media",tri:"tríceps",lum:"lumbares",glu:"glúteos",isq:"isquiotibiales",gem:"gemelos",sol:"sóleo"};
var MUSX=[
 ["press inclinado",["pecS","pec"],["dA","tri"]],["press de banca plano",["pec"],["dA","tri"]],["aperturas en polea",["pec"],["dA"]],["aperturas en maquina",["pec"],["dA"]],
 ["elevaciones laterales",["dL"],["trp"]],["extension de triceps",["tri"],[]],["press frances",["tri"],[]],["jalon de triceps",["tri"],[]],
 ["jalon al pecho",["lat"],["bic","rom","dP"]],["remo con pecho apoyado",["rom","lat"],["dP","bic","trp"]],["remo",["lat","rom"],["bic","dP"]],
 ["pullover",["lat"],["tri","pec"]],["aperturas inversas",["dP"],["rom","trp"]],["face pull",["dP"],["rom","trp"]],
 ["curl martillo",["brq","ant"],["bic"]],["curl de muneca",["ant"],[]],["curl femoral",["isq"],[]],["curl",["bic"],["brq","ant"]],
 ["peso muerto rumano",["isq","glu"],["lum"]],["peso muerto",["glu","isq","lum"],["cua","trp","ant"]],["hip thrust",["glu"],["isq"]],
 ["extension de cuadriceps",["cua"],[]],["elevacion de talones sentado",["sol"],["gem"]],["elevacion de talones",["gem"],["sol"]],
 ["crunch",["abs"],["obl"]],["press militar",["dA"],["dL","tri","trp"]],["press de banca agarre cerrado",["tri"],["pec","dA"]],
 ["dominadas",["lat"],["bic","rom"]],["fondos",["pec"],["tri","dA"]],["aductores",["adu"],[]]];
function musOf(e){var s=String(e.n).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
  /* el orden importa: lo más específico va primero */
  var best=null;MUSX.forEach(function(m){if(s.indexOf(m[0])===0&&(!best||m[0].length>best[0].length))best=m;});if(best)return {p:best[1],s:best[2]};
  /* ejercicios de la biblioteca (rutinas de la bienvenida) que no están en MUSX: sus músculos de EJX */
  var b=null;if(e.id&&typeof EJX!=="undefined")EJX.some(function(x){if(x.id===e.id){b=x;return true;}return false;});return b?{p:b.m.slice(),s:b.s.slice()}:Array.isArray(e.m)&&e.m.every(function(q){return MUSN.hasOwnProperty(q);})?{p:e.m.slice(),s:[]}:null;}
/* mitad izquierda de cada figura; la derecha es su espejo */
var MUSF={trpF:"M45,30 L36,38 L45,37 Z",dL:"M31,37 C23,38 20,47 21,55 L26,53 C26,47 28,41 34,38 Z",dA:"M34,38 C28,41 26,47 26,53 L30,54 C32,48 35,43 38,39 Z",
 pecS:"M38,39 L49,38 L49,45 C44,45 39,46 33,49 C34,45 36,41 38,39 Z",pec:"M33,49 C39,46 44,45 49,45 L49,58 C43,61 37,60 31,55 Z",
 brq:"M21,57 C19,64 20,71 22,77 L25,76 C23,71 22,64 24,56 Z",bic:"M24,56 C22,64 23,71 25,76 L30,75 C31,68 31,61 30,55 Z",
 ant:"M21,80 C18,89 18,98 20,106 L26,106 C28,97 29,88 30,79 Z",abs:"M43,61 L49,60 L49,68 L43,68 Z M43,70 L49,70 L49,77 L43,77 Z M43,79 L49,79 L49,86 L43,86 Z M43,88 L49,88 L49,99 C46,98 44,96 43,93 Z",
 obl:"M32,58 C36,61 39,62 41,62 L41,93 C38,92 35,89 34,84 C33,76 34,67 32,58 Z",cua:"M33,104 C29,116 29,135 33,150 L45,150 C47,138 47,120 45,108 C41,105 37,104 33,104 Z",
 adu:"M45,108 C47,120 47,132 46,142 C48,136 49,122 49,111 Z",
 gemF:"M33,158 C31,166 32,176 34,184 L37,184 C36,175 36,166 37,158 Z",tib:"M38,158 C38,168 39,178 39,190 L43,190 C45,178 45,168 44,158 Z"};
var MUSB={trp:"M50,27 L42,35 L31,38 L40,43 L46,52 L50,64 L54,52 L60,43 L69,38 L58,35 Z",dP:"M31,38 C25,40 21,47 22,55 L27,52 C28,47 32,43 39,42 Z",
 rom:"M40,44 L46,52 L48,62 L41,58 Z",lat:"M33,48 C33,60 37,73 44,84 L49,85 L49,66 L41,60 L39,46 Z",lum:"M44,86 L49,86 L49,100 L43,98 Z",
 tri:"M22,57 C20,64 21,72 24,77 L30,76 C31,69 31,61 29,54 Z",ant:"M21,80 C18,89 18,98 20,106 L26,106 C28,97 29,88 30,79 Z",
 glu:"M35,99 C32,107 35,117 42,120 C47,120 50,117 50,112 L50,101 C45,100 40,99 35,99 Z",isq:"M34,122 C31,133 32,145 35,152 L46,152 C47,142 47,131 46,122 C42,122 38,122 34,122 Z",
 gem:"M33,159 C30,166 32,174 36,178 L45,178 C46,172 46,164 44,159 Z",sol:"M35,179 C35,184 36,188 37,191 L43,191 C44,187 45,183 45,179 Z"};
var MUSBASE='<ellipse cx="50" cy="15" rx="9" ry="11"/><path d="M45,24 L55,24 L56,33 L44,33 Z"/>'+
 '<path d="M38,37 C44,35 56,35 62,37 L68,44 C70,60 66,75 65,90 C66,96 68,100 66,104 L50,108 L34,104 C32,100 34,96 35,90 C34,75 30,60 32,44 Z"/>'+
 '<g id="hm"><path d="M31,37 C21,38 19,48 20,56 C18,66 19,74 21,79 C18,89 18,98 20,106 L27,107 C29,97 31,88 31,78 C32,70 32,60 33,48 Z"/><ellipse cx="23" cy="112" rx="4" ry="6"/>'+
 '<path d="M33,102 C28,116 29,136 33,152 C31,166 32,180 35,192 L43,192 C46,180 46,166 45,154 C48,138 49,120 50,108 Z"/><ellipse cx="39" cy="196" rx="7" ry="3.2"/></g>'+
 '<use href="#hm" transform="translate(100,0) scale(-1,1)"/>';
var musN=0,musOpen={};
function musSVG(m,big){
  if(!m)return "";var P={},Q={};m.p.forEach(function(k){P[k]=1;});m.s.forEach(function(k){Q[k]=1;});
  function cl(k){var kk=k==="trpF"?"trp":k==="gemF"?"gem":k;return P[kk]?"mp":Q[kk]?"ms":"m0";}
  function side(D,mirror){var o="";Object.keys(D).forEach(function(k){if(k==="trp")return;o+='<path class="'+cl(k)+'" d="'+D[k]+'"/>';});
    return o+'<g transform="translate(100,0) scale(-1,1)">'+o+'</g>';}
  function base(){var uid="h"+(++musN);return MUSBASE.replace('id="hm"','id="'+uid+'"').replace('href="#hm"','href="#'+uid+'"');}
  var front='<g class="mb">'+base()+'</g>'+side(MUSF);
  var back='<g class="mb">'+base()+'</g><path class="'+cl("trp")+'" d="'+MUSB.trp+'"/>'+side(MUSB);
  var lbl=musNoms(m.p),lbs=musNoms(m.s,m.p);
  return '<svg class="musc'+(big?' big':'')+'" viewBox="0 0 210 '+(big?212:200)+'" role="img" aria-label="Trabaja '+lbl+(lbs?'; ayudan '+lbs:'')+'">'+
    '<g>'+front+'</g><g transform="translate(110,0)">'+back+'</g>'+(big?'<text x="50" y="210" class="mt">Frente</text><text x="160" y="210" class="mt">Espalda</text>':'')+'</svg>';
}
/* nombres de músculos para leer: siempre los de todos los días (FZMN en fuerza.js, HV_GN aquí abajo), sin repetir ni los de «no».
   MUSN y las claves de MUSG no se enseñan: los guardan las publicaciones de Amigos y el generador. */
function musNoms(K,no){var a=[],N=(no||[]).map(function(k){return FZMN[k]||MUSN[k];});K.forEach(function(k){var t=FZMN[k]||MUSN[k];if(a.indexOf(t)<0&&N.indexOf(t)<0)a.push(t);});return a.join(", ");}
function musGrTx(g){var i=-1;MUSG.forEach(function(x,j){if(x[0]===g)i=j;});return i<0?g:HV_GN[i];}
function musTxt(m){if(!m)return "";return '<span class="mtx2"><b>'+musNoms(m.p)+'</b>'+(musNoms(m.s,m.p)?' · ayudan '+musNoms(m.s,m.p):'')+'</span>';}
/* ===== F3 · series por músculo a la semana ===== */
var MUSG=[["Pecho",["pecS","pec"]],["Espalda",["lat","rom"]],["Hombro frontal",["dA"]],["Hombro lateral",["dL"]],["Hombro posterior",["dP"]],["Bíceps",["bic","brq"]],["Tríceps",["tri"]],["Cuádriceps",["cua"]],["Isquiotibiales",["isq"]],["Glúteos",["glu"]],["Pantorrilla",["gem","sol"]],["Abdomen",["abs","obl"]]];
/* los mismos grupos y en el mismo orden, con el nombre que se lee en pantalla (palabras de todos los días) */
var HV_GN=["Pecho","Espalda","Hombro de enfrente","Hombro de lado","Hombro de atrás","Bíceps","Tríceps","Frente del muslo","Atrás del muslo","Glúteos","Pantorrilla","Abdomen"];
var musWk=0;
/* 1 si el ejercicio trabaja el grupo, 0.5 si solo lo ayuda, 0 si no lo toca */
function musW(m,g){var i;for(i=0;i<m.p.length;i++){if(g.indexOf(m.p[i])>=0)return 1;}for(i=0;i<m.s.length;i++){if(g.indexOf(m.s[i])>=0)return 0.5;}return 0;}
function musIdMap(G,map){Object.keys(G).forEach(function(k){if(!G[k]||!G[k].ex)return;G[k].ex.forEach(function(e){map[exId(e)]=e;if(e.alt)map[exId(e.alt)]=e.alt;if(e._base)map[exId(e._base)]=e._base;});});return map;}
function musData(mon){
  var planned=[],done=[],gi,i,d,k,cap,map,dd;
  for(gi=0;gi<MUSG.length;gi++){planned.push(0);done.push(0);}
  for(i=0;i<7;i++){
    d=addD(mon,i);k=planKey(d);
    if(k){cap=capFor(d);exList(k,d).forEach(function(e){var n=Math.min(nsets(e.sr),cap),m=musOf(e);if(m)MUSG.forEach(function(g,j){planned[j]+=n*musW(m,g[1]);});});}
  }
  map=musIdMap(GDat(addD(mon,6)),musIdMap(GDat(mon),{}));
  for(i=0;i<7;i++){
    d=addD(mon,i);if(ddiff(d,TODAY)>0)continue;
    dd=sget(dk(d));
    if(dd&&dd.s)Object.keys(dd.s).forEach(function(id){
      var n=(dd.s[id]||[]).filter(rowDone).length,e=map[id],m=e&&musOf(e);
      if(n&&m)MUSG.forEach(function(g,j){done[j]+=n*musW(m,g[1]);});
    });
  }
  return {planned:planned,done:done};
}
function renderMus(){
  var el=$("pgmus");if(!el)return;
  var mon=addD(mondayOf(TODAY),7*musWk),end=addD(mon,6),r=musData(mon),P=r.planned,D=r.done,scale=12,rows="";
  MUSG.forEach(function(g,gi){scale=Math.max(scale,P[gi],D[gi]);});
  MUSG.forEach(function(g,gi){
    var p=P[gi],dn=D[gi];if(!p&&!dn)return;
    var txt=fmt1.format(dn)+" / "+fmt1.format(p)+" series";
    rows+='<div class="mrw'+(dn>=10?' ok':'')+'"><div class="mrn"><span>'+esc(HV_GN[gi])+'</span><b>'+esc(txt)+'</b></div>'+
      '<div class="mtr" role="img" aria-label="'+esc(HV_GN[gi]+": "+txt+". Meta de 10 series.")+'"><i style="width:'+(dn/scale*100)+'%"></i><em style="left:'+(10/scale*100)+'%"></em></div></div>';
  });
  if(!rows)rows='<p class="small muted">Aún no hay series planeadas ni hechas en esta semana.</p>';
  el.innerHTML='<div class="sec-h"><h3 style="font-size:1.05rem">Series por músculo</h3><span class="r eyebrow">'+mon.getDate()+'–'+end.getDate()+' '+MES3[end.getMonth()]+'</span></div>'+
    '<div class="seg" role="group" aria-label="Semana de series por músculo"><button type="button" data-muswk="0" aria-pressed="'+(musWk===0)+'">Esta semana</button><button type="button" data-muswk="-1" aria-pressed="'+(musWk===-1)+'">La pasada</button></div>'+
    '<div class="mus-l">'+rows+'</div>'+
    more("mus","¿Cómo se cuenta?",'<p class="small muted">Los ejercicios que solo ayudan cuentan como media serie (por ejemplo, el press de banca suma media serie de tríceps). La línea marca 10 series por semana: con más series semanales por músculo el crecimiento tiende a ser mayor (Schoenfeld 2017; Pelland 2026), siempre que te recuperes bien.</p>');
}
$("pgmus").addEventListener("click",function(e){var b=e.target.closest("[data-muswk]");if(!b)return;musWk=+b.dataset.muswk;renderMus();});
/* ===== fin F3 ===== */

/* las dos fotos con su letrero, para la hoja */
function fotosHTML(a,b,n){return a?'<div class="imgs"><figure><img src="'+esc(a)+'" alt="Posición inicial de '+esc(n)+'"><figcaption>Inicio</figcaption></figure><figure><img src="'+esc(b)+'" alt="Posición final de '+esc(n)+'"><figcaption>Final</figcaption></figure></div>':'';}
function openLB(e){
  lbFrom=document.activeElement;var mid=typeof mdDe==="function"?mdDe(e):null,mz=musOf(e),fotos=fotosHTML(exImg(e,0),exImg(e,1),e.n);
  $("lbbox").innerHTML='<div class="h"><h3 id="lbt">'+esc(e.n)+'</h3><button class="x" type="button" data-close aria-label="Cerrar">'+ic("x")+'</button></div>'+(mid?mdHTML(e.n):fotos)+(musOf(e)?'<div class="mbig">'+musSVG(musOf(e),true)+'<p class="small"><span class="mkey p"></span>Trabaja: <b>'+musOf(e).p.map(function(k){return esc(MUSN[k]);}).join(", ")+'</b>'+(musOf(e).s.length?'<br><span class="mkey s"></span>Ayudan: '+musOf(e).s.map(function(k){return esc(MUSN[k]);}).join(", "):'')+'</p></div>':'')+'<div class="ex-meta"><span>'+esc(e.sr)+'</span>'+(e.rest?'<span>· descanso '+esc(e.rest)+'</span>':'')+(e.ss?'<span class="ss">'+esc(e.ss)+'</span>':'')+'</div>'+(e.note?'<p class="small">'+esc(e.note)+'</p>':'')+(mid&&fotos?more("mdfo","Inicio y final",fotos):'');
  $("lb").hidden=false;if(mid)mdCorre(mid,mz?mz.p:[],mz?mz.s:[]);$("lbbox").querySelector("[data-close]").focus();
}
function closeLB(){$("lb").hidden=true;pnlFuera();if(lbFrom&&lbFrom.focus)lbFrom.focus();if(typeof mdCierra==="function")mdCierra();if(typeof prCierra==="function")prCierra();}
$("lb").addEventListener("click",function(e){if(e.target.id==="lb"&&Date.now()-wsdFin<350)return;if(e.target.id==="lb"||e.target.closest("[data-close]"))closeLB();});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!$("lb").hidden)closeLB();});
/* teclado: con una ventana abierta, Tab da la vuelta dentro de ella y no se va a lo que quedó detrás */
function dlgTop(){var t=null,mz=-1;[].forEach.call(document.querySelectorAll('[role="dialog"][aria-modal="true"]'),function(d){
  if(!d.getClientRects().length)return;var z=0;for(var x=d;x&&x!==document.body;x=x.parentElement)z=Math.max(z,parseInt(getComputedStyle(x).zIndex,10)||0);
  if(z>=mz){mz=z;t=d;}});return t;}
document.addEventListener("keydown",function(e){if(e.key!=="Tab"||e.defaultPrevented)return;var d=dlgTop();if(!d)return;
  var L=[].filter.call(d.querySelectorAll('a[href],button,input,select,textarea,summary,iframe,[tabindex]:not([tabindex="-1"])'),function(x){return !x.disabled&&x.tabIndex>=0&&x.getClientRects().length;});
  if(!L.length)return;var a=document.activeElement,f=L[0],u=L[L.length-1];
  if(!d.contains(a)||a===(e.shiftKey?f:u)){e.preventDefault();(e.shiftKey?u:f).focus();}});

/* ================= COMIDA ================= */
/* la pestaña Comida enseña el plan vigente (plan 2), también antes del 13 dic para poder comprar y cocinar el batch */
/* plan 2: cada semana 2 menús (lunes–miércoles y jueves–sábado); los botones de arriba son esta semana y las 2 siguientes */
function cmWeek(o){var V=N2,ref=+TODAY<+N2.cut?N2.cut:TODAY,w=V.weekIdx(ref)+o,P=V.PAIRS[((w%3)+3)%3];return {w:w,P:P,mon:addD(new Date(2026,11,14),7*w)};}
/* la lista de solo cenas lleva otra clave: las palomitas van por posición y no deben caer en otro producto */
function shopKey(){var W=cmWeek(cmWk),q=cmMits(W);return "w"+W.w+(q[0].v?"a":"")+(q[1].v?"b":"");}
function cmMits(W){var V=N2;return [mitOf(V,V.MENUS[W.P[0]],1,W.mon),mitOf(V,V.MENUS[W.P[1]],2,addD(W.mon,3))];}
function fq(q){var i=Math.floor(q),f=q-i,fr=f===0.5?"½":f===0.25?"¼":f===0.75?"¾":"";return (i||!fr?String(i):"")+fr;}
/* lista de la semana: fijos + cena del domingo + mitad lunes–miércoles de un menú + mitad jueves–sábado del otro; suma lo repetido */
function weekShop(W){var V=N2,out=[["Desayuno y pre-entreno",V.BASIC.map(function(t){return t;})]],idx={},grp={};
  cmMits(W).map(function(q){return q.H.shop;}).forEach(function(L){L.forEach(function(g){
    if(grp[g[0]]==null){grp[g[0]]=out.length;out.push([g[0],[]]);}var arr=out[grp[g[0]]][1];
    g[1].forEach(function(it){var key=g[0]+"|"+it[0]+"|"+(it[2]||"")+"|"+(it[3]||"");
      if(idx[key]!=null){var r=arr[idx[key]];if(it[1]!=null)r[1]+=it[1];return;}idx[key]=arr.length;arr.push([it[0],it[1],it[2]||"",it[3]||""]);});});});
  return out.map(function(g){return [g[0],g[1].map(function(it){if(typeof it==="string")return it;var u=it[2]&&it[1]>1&&it[2]!=="g"?it[2].split(" ").map(function(w){return /[aeiou]$/.test(w)?w+"s":w;}).join(" "):it[2];return it[0]+(it[1]!=null?", "+fq(it[1])+(u?" "+u:""):"")+(it[3]?" ("+it[3]+")":"");})];});}
/* un solo número de calorías y proteína para "tu plan" (rediseño 14 dic 2026): la meta del plan 2 (tabla de Números);
   el número de cada día (Hoy) sale de los platillos de ese día y cambia un poco */
function cmAvg(){var n=cchAj(TODAY);return {k:KCAL+n*CCH_KC,p:PROT+n*CCH_P};}
/* Comida visual (19 dic 2026, pedido por Marcos: "es puro texto y cualquiera se pierde… hazlo más visualmente agradable").
   Semana: una fila de 7 días y abajo SOLO el día elegido, comida por comida (icono, hora, nombre y kcal; los ingredientes al tocar).
   Cocinar: una sesión a la vez (domingo o miércoles), pasos con palomita (solo en pantalla) y dónde va cada cosa.
   Súper: barra de avance grande y cada cosa con su icono y su cantidad aparte. Números: barra de proteína, carbohidratos y grasa
   y una barra por comida; lo largo (de dónde salen, cómo ajustar, intercambios, fuentes) queda plegado.
   Piezas de dibujo en src/comida.js. No cambia ningún platillo, cantidad ni número. */
var cmDay=null,cmCk=null,cmDone={};
/* días de una semana del menú: del domingo (cocina) al sábado, p. ej. 13–19 dic o 27 dic – 2 ene */
function cmRango(X){var a=addD(X.mon,-1),b=addD(X.mon,5);return a.getMonth()===b.getMonth()?a.getDate()+'–'+b.getDate()+' '+MES3[b.getMonth()]:a.getDate()+' '+MES3[a.getMonth()]+' – '+b.getDate()+' '+MES3[b.getMonth()];}
function cmDateOf(W,i){return addD(W.mon,i===0?-1:i-1);}
function cmHr(dt){try{var h=hrOf(dt);return h&&typeof h==="object"?h:null;}catch(e){return null;}}
/* FDA, Safe food handling; USDA FSIS, Leftovers: al refri antes de 2 h, sobras a 74 °C (165 °F) y carne molida a 71 °C (160 °F) */
var CM_HIG="Enfría en recipientes bajos y al refri antes de 2 horas. Recalienta hasta que salga vapor en todo el platillo (74 °C). La carne molida, a 71 °C en el centro.";
function renderComida(){var VT=vacOn(TODAY),V=N2,early=+TODAY<+N2.cut;
  var W=cmWeek(cmWk);
  $("cmsub").textContent="";
  if(cmSeg==="inter")cmSeg="num";
  if(SN&&cmSeg==="num")cmSeg="semana";
  $("cmseg").querySelectorAll("button").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.s===cmSeg);});
  var mOf=function(X,k){return (k==="jue"||k==="vie"||k==="sab")?X.P[1]:X.P[0];};
  /* en vacaciones la comida es la familiar, igual que en Hoy (mealOpts0) */
  var famEn=function(d){return !!V.FAM&&vacOn(d);};
  var dayOf=function(X,k){var M=V.MENUS[mOf(X,k)];return k==="dom"?{com:V.FAM,cen:(M.dom&&M.dom.cen)||V.DOM.cen}:M.days[k];};
  /* semanas: 3 botones chicos con el icono de las 2 comidas de esa semana */
  /* semanas: un solo selector (orden, 22 dic 2026); las otras dos se abren al tocarlo */
  var wkN=function(o){return o===0?(early?'Primera semana':'Esta semana'):o===1?'La siguiente':'En 2 semanas';};
  $("menus").innerHTML='<button type="button" class="orwk" data-mwo aria-expanded="'+cmWkOpen+'"><b>'+wkN(cmWk)+'</b><span>'+cmRango(cmWeek(cmWk))+'</span><i class="chv" aria-hidden="true"></i></button>'+
    (cmWkOpen?'<div class="orwkl">'+[0,1,2].filter(function(o){return o!==cmWk;}).map(function(o){return '<button type="button" class="mn cmwk" data-m="'+o+'" aria-pressed="false"><b>'+wkN(o)+'</b><span>'+cmRango(cmWeek(o))+'</span></button>';}).join("")+'</div>':'');
  $("menus").hidden=cmSeg==="num";
  var h="";
  if(cmSeg==="semana"){
    var tI=!early&&cmWk===0?TODAY.getDay():-1,sel=cmDay!=null?cmDay:(tI>=0?tI:1);
    /* fila de días: Dom … Sáb, con el icono de la comida de ese día */
    h+='<div class="cmdays" role="group" aria-label="Día">'+[0,1,2,3,4,5,6].map(function(i){var DY=DAYS[i],dd=dayOf(W,DY.k),dt=cmDateOf(W,i);if(famEn(dt))dd={com:V.FAM,cen:dd.cen};
      return '<button type="button" class="cmd'+(i===tI?' hoy':'')+'" data-cmd="'+i+'" aria-pressed="'+(i===sel)+'" aria-label="'+DY.n+' '+dt.getDate()+'"><span>'+(i===tI?'Hoy':DY.s)+'</span><b>'+dt.getDate()+'</b><i>'+cmI(cmPlatoIc(dd.com))+'</i></button>';}).join("")+'</div>';
    var DY=DAYS[sel],dd=dayOf(W,DY.k),dt=cmDateOf(W,sel),mi=mOf(W,DY.k),M=V.MENUS[mi],HR=cmHr(dt),fam=DY.k==="dom"||famEn(dt);
    var ML=V.ORDER.filter(function(k){return k!=="col";}).map(function(k){
      var o=k==="des"?M.des:k==="pre"?(M.pre||V.PRE[0]):k==="com"?dd.com:dd.cen,alt=k==="des"?V.DES_B:k==="pre"?V.PRE[1]:null;
      if(k==="com"&&fam){if(DY.k!=="dom")alt=dd.com;o=V.FAM;}
      return {k:k,o:o,alt:alt&&alt!==o&&alt.t?alt:null,hr:HR&&typeof HR[k]==="string"?HR[k]:""};}).filter(function(x){return x.o&&x.o.t;});
    if(HR)ML.sort(function(a,b){return a.hr&&b.hr?mins(a.hr)-mins(b.hr):0;});
    var tk=0,tp=0;ML.forEach(function(x){tk+=+x.o.k||0;tp+=+x.o.p||0;});
    var cja=cchAj(dt);tk+=cja*CCH_KC;tp+=cja*CCH_P;
    h+='<div class="cmdia"><div class="cmdh"><div><span class="eyebrow">'+(sel===tI?'Hoy · ':'')+DY.n+' '+dt.getDate()+' '+MES3[dt.getMonth()]+'</span><h3>'+(fam?'Comida familiar y cena '+V.lab(mi):'Menú '+V.lab(mi))+'</h3></div>'+
      (!SN&&tk?'<div class="cmtot"><span><b>'+fmt.format(tk)+'</b> kcal</span><span><b>'+tp+' g</b> proteína</span></div>':'')+'</div>';
    h+=cchComH(dt);
    h+=ML.map(function(x){return cmMealHTML("cmm-"+x.k+"-"+mi+"-"+DY.k,mealName(dt,x.k),x.hr,x.o,x.alt,CM_COL[x.k]||"var(--food)",false);}).join("");
    if(!V.gen)h+='<div class="cmcre">'+cmI("capsula")+'<span><b>Creatina 5 g</b> al terminar el entreno'+(DY.k==="dom"?' (hoy, con el desayuno)':'')+'</span></div>';
    h+='</div>';
    var OT=V.MENUS.map(function(X,i){return [X,i];}).filter(function(x){return x[0].otro;});
    if(OT.length){var ho='<p class="cmnote">'+cmI("foco")+'<span>Fuera de la rotación. Para usar uno, toca el nombre del menú en Hoy.</span></p>';
      OT.forEach(function(x){var X=x[0],d1=X.days.lun,k=V.MENUS[0].des.k+V.PRE[0].k+d1.com.k+d1.cen.k;
        ho+='<div class="cmot"><div class="cmoth"><b>Menú '+V.lab(x[1])+'</b>'+(SN?'':'<span>'+fmt.format(k)+' kcal el día</span>')+'</div>'+cmMealHTML("cmot-c-"+x[1],"Comida","",d1.com,null,CM_COL.com,false)+cmMealHTML("cmot-e-"+x[1],"Cena","",d1.cen,null,CM_COL.cen,false)+'</div>';});
      h+=more("cmotros",cmI("libro")+"Otros menús guardados ("+OT.length+")",ho);}
  }else if(cmSeg==="batch"){
    var coc=cocDe(V),dw=TODAY.getDay(),ck=cmCk!=null?cmCk:(cmWk===0&&dw>=1&&dw<=(coc.b[0]==="mar"?2:3)?1:0);
    var MT=cmMits(W),cruda=function(q){return !q.v||V.gen||q.H.shop.some(function(g){return g[1].some(function(it){return /^(Res|Pechuga|Bistec)/.test(it[0]);});});};
    var S=[{when:cocMay(coc.a[0]),hr:coc.a[1],MM:V.MENUS[W.P[0]],mi:W.P[0],H:MT[0].H,v:MT[0].v,c:3,e:4,
        notas:[MT[0].H.store.some(function(r){return /congel/i.test(r[2]);})?"Lo del refri se come antes de que pasen 3 días.":"Todo va al refri y se come antes de que pasen 3 días."].concat(MT[0].v?["En vacaciones la comida es la familiar: aquí solo salen las cenas."]:["Usa frijoles cocidos de bolsa para ahorrar tiempo."])},
      {when:cocMay(coc.b[0]),hr:coc.b[1],MM:V.MENUS[W.P[1]],mi:W.P[1],H:MT[1].H,v:MT[1].v,c:3,e:3,
        notas:(cruda(MT[1])?["La carne cruda la compras el domingo: congélala ese mismo día y pásala al refri el martes en la noche."]:[]).concat(MT[1].v?["En vacaciones la comida es la familiar: aquí solo salen las cenas."]:[])}];
    if(V.gen)S.forEach(function(s,i){s.notas=cocNotas(coc,i);});
    h+='<div class="seg cmck" role="group" aria-label="Qué día cocinas">'+S.map(function(s,i){return '<button type="button" data-cmck="'+i+'" aria-pressed="'+(i===ck)+'">'+cmI("sarten")+s.when+'</button>';}).join("")+'</div>';
    var s=S[ck],dk=W.w+"-"+ck+(s.v?"v":""),DN=cmDone[dk]||{},nd=0,ns=s.H.steps.filter(function(x){return x[2];}).length;Object.keys(DN).forEach(function(k){if(DN[k])nd++;});
    var d1=s.MM.days[ck?"jue":"lun"]||{};
    h+='<div class="cmcook"><div class="cmcih">'+(d1.com&&!s.v?cmI(cmPlatoIc(d1.com)):'')+(d1.cen?cmI(cmPlatoIc(d1.cen)):'')+'</div><span class="eyebrow">'+s.when+' · '+s.hr+'</span><h3>Menú '+V.lab(s.mi)+': '+(s.v?'solo cenas':s.MM.n)+'</h3>'+
      '<div class="cmtags"><span class="cmtag">'+cmI("reloj")+batchDur(s.H.min)+'</span>'+(s.v?'':'<span class="cmtag">'+cmI("plato")+s.c+' comidas</span>')+'<span class="cmtag">'+cmI("luna")+s.e+' cenas</span><span class="cmtag">'+cmI("refri")+(s.H.store.some(function(r){return /congel/i.test(cocLug(V,coc,ck,r[2]));})?'refri y congelador':'al refri')+'</span></div>'+
      s.notas.concat([CM_HIG]).map(function(n){return '<p class="cmnote">'+cmI("foco")+'<span>'+n+'</span></p>';}).join("")+(s.v?'':cchCocH(cmDateOf(W,ck?4:1)))+'</div>';
    if(V.gen)h+='<button type="button" class="lnk" data-cocab="1">Cambiar día u hora</button>';
    h+='<div class="sec-h"><h3>Pasos</h3><span class="r eyebrow">'+(ns?nd+' de '+ns+' listos':'')+'</span></div>';
    h+='<ol class="cmsteps">'+s.H.steps.map(function(st,i){var fin=!st[2],on=!!DN[i];
      if(fin)return '<li class="cmfin"><span class="cmst">'+cmI("listo")+'</span><div><b>'+st[1]+'</b><span class="mono small muted">'+st[0]+'</span></div></li>';
      var ps=cmCorta(V.gen?cocPaso(coc,ck,st[2]):st[2],/\.\s+(?=[A-ZÁÉÍÓÚÑ¿¡\d])/).map(function(x){return x.replace(/\.$/,"");});
      return '<li'+(on?' class="ok"':'')+'><button type="button" class="cmst" data-cmst="'+i+'" aria-pressed="'+on+'" aria-label="Marcar paso '+(i+1)+'">'+(on?ic("check"):'<span>'+(i+1)+'</span>')+'</button><div><div class="cmsth"><b>'+st[1].replace(/\.$/,"")+'</b><span class="mono small muted">'+st[0]+'</span></div><ul>'+ps.map(function(p){return '<li>'+p+'</li>';}).join("")+'</ul></div></li>';}).join("")+'</ol>';
    if(s.H.store&&s.H.store.length)h+='<div class="sec-h"><h3>Dónde va cada cosa</h3></div><div class="cmstore">'+s.H.store.map(function(r){r=[r[0],r[1],cocLug(V,coc,ck,r[2])];var fr=/congel/i.test(r[2]);return '<div class="cmsr"><span class="ce">'+cmI(cmEmo(r[0])||"refri")+'</span><div><b>'+r[0]+'</b><span>'+r[1]+'</span></div><span class="cmtag'+(fr?' fr':'')+'">'+cmI(fr?"copo":"refri")+r[2]+'</span></div>';}).join("")+'</div>';
  }else if(cmSeg==="super"){
    var SL=weekShop(W),SH=getDoc("shop",{}),sh=SH[shopKey()]||{},tot=0,dn=0;
    SL.forEach(function(g,gi){g[1].forEach(function(it,ii){tot++;if(sh[gi+"-"+ii])dn++;});});
    var pc=tot?Math.round(dn/tot*100):0;
    h+='<div class="cmsup'+(tot&&dn===tot?' full':'')+'"><span class="cmsupi">'+cmI(tot&&dn===tot?"listo":"carrito")+'</span><div class="cmsupt"><span class="eyebrow">Menús '+V.lab(W.P[0])+' y '+V.lab(W.P[1])+(cmMits(W).every(function(q){return q.v;})?' · solo cenas':'')+'</span><b>'+(tot&&dn===tot?'¡Ya tienes todo!':dn+' de '+tot+' en el carrito')+'</b><div class="prog"><i style="width:'+pc+'%"></i></div></div></div>';
    h+='<p class="cmnote">'+cmI("toque")+'<span>Toca cada cosa cuando la eches al carrito.</span></p>'+cchCocH(cmDateOf(W,1));
    h+='<div class="cmshop">'+SL.map(function(g,gi){var gd=0;g[1].forEach(function(it,ii){if(sh[gi+"-"+ii])gd++;});
      return '<div class="cmsg'+(gd===g[1].length?' done':'')+'"><div class="cmsgh">'+cmI(cmGrupoIc(g[0]))+'<h4>'+g[0]+'</h4><span class="r mono small muted">'+gd+'/'+g[1].length+'</span></div><ul>'+g[1].map(function(it,ii){var id="s"+cmWk+"-"+gi+"-"+ii,I=cmShopIt(it),on=!!sh[gi+"-"+ii];
        return '<li><label for="'+id+'"'+(on?' class="ok"':'')+'><input type="checkbox" id="'+id+'" data-sh="'+gi+'-'+ii+'"'+(on?' checked':'')+'><span class="ce">'+cmI(I.e)+'</span><span class="cn">'+I.n+(I.x?'<small>'+(/congel/i.test(I.x)?cmI("copo"):'')+I.x+'</small>':'')+'</span>'+(I.q?'<span class="cq">'+I.q+'</span>':'')+'</label></li>';}).join("")+'</ul></div>';}).join("")+'</div>';
    if(dn)h+='<button class="btn ghost sm" type="button" id="shreset" style="justify-self:start">Desmarcar todo</button>';
  }
  if(cmSeg==="num"){var av=cmAvg();
    var th=0,tl=0;V.ORDER.forEach(function(k){th+=V.T[k].h;tl+=V.T[k].l;});th+=cchAj(TODAY)*CCH_HC;
    var kp=av.p*4,kh=th*4,kl=tl*9,ks=kp+kh+kl||1;
    h+='<div class="cmnum"><span class="eyebrow">Tu meta de cada día</span><div class="cmbig"><b>'+fmt.format(av.k)+'</b><span>kcal</span></div>'+
      '<div class="cmbar" role="img" aria-label="De dónde salen las calorías: proteína '+Math.round(kp/ks*100)+' %, carbohidratos '+Math.round(kh/ks*100)+' %, grasa '+Math.round(kl/ks*100)+' %"><i class="p" style="width:'+(kp/ks*100)+'%"></i><i class="h" style="width:'+(kh/ks*100)+'%"></i><i class="l" style="width:'+(kl/ks*100)+'%"></i></div>'+
      '<div class="cmmac"><div class="p">'+cmI("pollo")+'<b>'+av.p+' g</b><span>proteína'+(PF.BV?' (mínimo)':'')+'</span></div><div class="h">'+cmI("arroz")+'<b>≈ '+th+' g</b><span>carbohidratos</span></div><div class="l">'+cmI("aceite")+'<b>≈ '+tl+' g</b><span>grasa</span></div></div>'+
      '<p class="cmnote">'+cmI("calendario")+'<span>Cada día cambia un poco según el menú. '+(PF.BV?'Tus menús pueden traer más proteína que el mínimo. ':'')+'El número de cada día está en Hoy.</span></p>'+cchComH(TODAY)+'</div>';
  }
  if(cmSeg==="num"&&!V.gen){var hi='';
    hi+='<p class="small muted">Cambia un alimento por otro del mismo grupo, en la cantidad que dice.</p>'+more("cmeq","¿Qué es 1 eq, P, L, HC?",'<p class="small muted"><b>1 eq</b> es un equivalente (una porción); P = proteína, L = lípidos (grasa), HC = hidratos de carbono, en gramos.</p>')+'<div class="grid2">'+X.map(function(x){var g=G[x[0]];return '<div class="xcard" style="--gc:var('+g.c+')"><h3 class="gname" style="--gc:var('+g.c+')">'+g.n+'</h3><span class="m">1 eq = '+g.k+' kcal · '+g.p+' g P · '+g.l+' g L · '+g.h+' g HC</span><ul>'+x[1].map(function(r){return '<li><span>'+r[0]+'</span><span>'+r[1]+'</span></li>';}).join("")+'</ul></div>';}).join("")+'</div>'+FR.fuera;
    hi+=FR.alerts;
    var SM=!VT&&semOf(TODAY),HM=mondayOf(TODAY),hA=horOn(HM)?hrOf(HM):V.HRS[VT?"VL":SM?"PL":"LM"],hB=horOn(addD(HM,1))?hrOf(addD(HM,1)):V.HRS[VT?"VV":SM?"PM":"MJ"];
    var OR=V.ORDER.slice().sort(function(a,b){return mins(hA[a])-mins(hA[b]);}),mx=0;OR.forEach(function(k){mx=Math.max(mx,V.T[k].kcal);});
    h+='<div class="sec-h"><h3>Por comida</h3></div><div class="cmpc">'+OR.map(function(k){var t=V.T[k];
      return '<div class="cmpr" style="--mc:'+(CM_COL[k]||"var(--food)")+'"><div class="cmprh"><b>'+t.n+'</b><span class="mono small muted">'+(hA[k]===hB[k]?hA[k]:hA[k]+' / '+hB[k])+'</span><span class="r"><b>'+fmt.format(t.kcal)+'</b> kcal · <b>'+t.p+' g</b> prot.</span></div><div class="cmprb"><i style="width:'+(t.kcal/mx*100)+'%"></i></div></div>';}).join("")+'</div>';
    h+='<p class="small muted">'+(function(){var a=V.MENUS.slice(0,3).map(function(M){var d=M.days.lun;return M.des.k+V.PRE[0].k+d.com.k+d.cen.k;});return 'Según el menú, cada día va de '+fmt.format(Math.min.apply(null,a))+' a '+fmt.format(Math.max.apply(null,a))+' kcal. ';})()+(VT?'Con dos horas: la primera es de lunes a jueves y la segunda del viernes'+(PF.TX.vacNum||'')+'.':(SM?'Con dos horas: la primera es de lunes y miércoles y la segunda de martes y jueves ('+SM.t.toLowerCase()+(PF.TX.semNum||'')+').':'Con dos horas: la primera es de lunes y miércoles y la segunda de martes y jueves (horario de otoño 2026).'))+'</p>';
    h+='<section class="guide-why" style="display:grid;gap:10px">'+foldH("cmkcal",FR.kcal)+foldH("cmaj",FR.ajustar)+foldH("cmsin",FR.sinllevar)+'</section>';
    h+=more("cminter",cmI("intercambio")+"Cambiar un alimento por otro (intercambios)",hi);
    h+='<details class="src-d"><summary>Fuentes de la dieta</summary>'+srcTx(FR.dietsrc)+'</details>';
  }
  /* nutriólogo IA (paso 8): solo dieta de la bienvenida; niaHTML() da "" si no aplica */
  if(cmSeg==="num"&&V.gen)h+=niaHTML();
  /* alergias escritas en la bienvenida que la app no reconoce (18 dic 2026): aviso arriba de todo en Comida */
  var axt=PF.BV&&PF.BV.r&&Array.isArray(PF.BV.r.alerTxt)?PF.BV.r.alerTxt.filter(function(x){return typeof x==="string";}):[];
  if(axt.length&&!V.vacio)h='<p class="alert">Escribiste alergias que la app no reconoce: '+esc(axt.join(", "))+'. Revisa los ingredientes de cada platillo o pide un plan a un nutriólogo.</p>'+h;
  /* dieta generada sin menús (alergias sin platillos todavía) */
  if(V.vacio)h=V.pend?'<div class="card" style="display:grid;gap:10px"><p>Tu plan de comida sale cuando termines de configurar.</p><button type="button" class="btn pri sm" data-bvsig="1" style="justify-self:start">Terminar de configurar</button></div>':
    crDie()?'<div class="card crc">'+crBloque("die")+'</div>':
    '<div class="card"><p>'+(V.salud?esc(GDI_SALUD):'La app todavía no tiene menús sin todo lo que no puedes comer. Pide un plan a un nutriólogo.')+'</p></div>'+ardBtnHTML();
  else if(cmSeg==="semana")h+=ardBtnHTML();
  $("cmseg").hidden=!!V.vacio;if(V.vacio)$("menus").hidden=true;
  $("cmbody").innerHTML=h;
}
$("menus").addEventListener("click",function(e){if(e.target.closest("[data-mwo]")){cmWkOpen=!cmWkOpen;renderComida();return;}var b=e.target.closest("[data-m]");if(!b)return;cmWkOpen=false;cmWk=+b.dataset.m;cmDay=null;cmCk=null;renderComida();});
$("cmseg").addEventListener("click",function(e){var b=e.target.closest("[data-s]");if(!b)return;cmSeg=b.dataset.s;renderComida();});
$("cmbody").addEventListener("change",function(e){var c=e.target;if(!c.dataset.sh)return;var SH=getDoc("shop",{}),sk=shopKey();if(!SH[sk])SH[sk]={};if(c.checked)SH[sk][c.dataset.sh]=1;else delete SH[sk][c.dataset.sh];sput("shop",SH);renderComida();if(c.checked&&typeof sfx==="function")sfx("comida");});
$("cmbody").addEventListener("click",function(e){if(e.target.id==="shreset"){var SH=getDoc("shop",{});SH[shopKey()]={};sput("shop",SH);renderComida();return;}
  var b=e.target.closest("[data-cmd]");if(b){cmDay=+b.dataset.cmd;renderComida();var d=$("cmbody").querySelector(".cmdia");if(d&&typeof vin==="function")vin(d);return;}
  b=e.target.closest("[data-cmck]");if(b){cmCk=+b.dataset.cmck;renderComida();return;}
  b=e.target.closest("[data-cmst]");if(b){var W=cmWeek(cmWk),dk=W.w+"-"+(cmCk!=null?cmCk:(cmWk===0&&TODAY.getDay()>=1&&TODAY.getDay()<=3?1:0)),i=+b.dataset.cmst;if(!cmDone[dk])cmDone[dk]={};cmDone[dk][i]=!cmDone[dk][i];renderComida();if(cmDone[dk][i]&&typeof sfx==="function")sfx("serie");}});

/* ================= PROGRESO ================= */
function lastWeight(){var W=getDoc("weights",{e:[]});return W.e.length?W.e[W.e.length-1][1]:null;}
function addWeight(d,kg){var W=getDoc("weights",{e:[]});W.e=W.e.filter(function(r){return r[0]!==d;});W.e.push([d,Math.round(kg*100)/100]);if(W.dl&&W.dl[d]>0)W.dl[d]=-Date.now();W.e.sort(function(a,b){return a[0]<b[0]?-1:1;});sput("weights",W);}
/* ===== F1 · ritmo de peso (pendiente) ===== */
/* WMETA = [mínimo, máximo] en kg por semana. La del perfil de Marcos es fija (y es la única que se dibuja en la gráfica, WBAND).
   En los planes de la bienvenida sale del objetivo (22 dic 2026; antes a quien quería bajar y bajaba se le decía que comiera más):
   ganar = de la mitad a todo el ritmo del plan (0.25–0.5 % del peso; 0.125–0.25 % con más experiencia, Iraki 2019);
   bajar = de 0.25 a 1 % (Helms 2014: 0.5–1 %; el plan va a 0.5 %); mantener = ±0.25 %, dentro de lo que cambia por agua.
   Sin plan de comida, sin números, con embarazo o con dieta propia sin medidas no hay meta ni consejo. WDIR = hacia dónde va. */
var WBAND=PF.WMETA,WMETA=WBAND,WDIR="ganar";
function wMetaDe(D,kg){if(!D||D.pend||D.porSalud||D.sinNumeros||!(D.kcal>0)||!(kg>0)||(D.mia&&!D.meta)||(D.notas||[]).some(function(n){return /embarazo/i.test(n);}))return null;
  var r=+D.ritmo||0,p=kg/100;return r>0?{d:"ganar",m:[r/2*p,r*p]}:r<0?{d:"bajar",m:[-p,-p/4]}:{d:"mantener",m:[-p/4,p/4]};}
function wMetaAct(){if(WBAND||!PF.BV)return;var W=(sget("weights")||{}).e||[],q=SN?null:wMetaDe(PF.DIETA,W.length?W[W.length-1][1]:PF.BV.r&&PF.BV.r.peso);WMETA=q?q.m:null;WDIR=q?q.d:"";}
/* ¿se puede quitar comida? no, si el plan ya está cerca del gasto en reposo */
function wPiso(){var D=PF.DIETA;return !!(PF.BV&&D&&D.bmr&&D.kcal-125<D.bmr);}
var WPISOT="Tu plan ya está en lo mínimo: no quites más comida. Muévete más o usa «Actualizar mi plan» en Más › General.";
function wTrend(E,ref){   /* ref = hasta qué día (de fábrica, hoy) */
  var P=E.filter(function(x){var g=ddiff(ref||TODAY,x.d);return g>=0&&g<=20;});
  if(P.length<4)return null;
  var x0=P.reduce(function(m,x){return x.d<m?x.d:m;},P[0].d);
  var xs=P.map(function(x){return ddiff(x.d,x0);}), ys=P.map(function(x){return x.kg;});
  var days=Math.max.apply(null,xs)-Math.min.apply(null,xs);
  if(days<10)return null;
  var n=P.length,mx=avg(xs),my=avg(ys),num=0,den=0;
  for(var i=0;i<n;i++){num+=(xs[i]-mx)*(ys[i]-my);den+=(xs[i]-mx)*(xs[i]-mx);}
  if(!den)return null;
  return {kgw:(num/den)*7,n:n,days:days};
}
function wVerdict(t){
  if(!t)return "Pésate unas 4 veces para ver tu ritmo.";
  if(!WMETA)return "Tu ritmo: "+wSigned(t.kgw)+" "+bwU()+" por semana.";
  if(WDIR!=="ganar"){var bj=WDIR==="bajar";
    if(t.kgw<WMETA[0])return (bj?"Bajas más rápido que la meta y parte puede ser músculo.":"Estás bajando de peso y tu plan es mantenerte.")+" Si sigue así 2 semanas más, súmale unas 100–150 kcal al día: por ejemplo, ½ taza más de arroz o pasta cocida en la comida.";
    if(t.kgw>WMETA[1])return (bj?(t.kgw>0?"El peso no está bajando.":"Bajas más lento que la meta."):"Estás subiendo de peso y tu plan es mantenerte.")+" "+(wPiso()?WPISOT:"Si sigue así 2 semanas más, quítale unas 100–150 kcal al día: por ejemplo, ½ taza de arroz o pasta cocida de la comida.");
    return bj?"Bajas al ritmo de la meta. Sigue igual.":"Tu peso se mantiene, como en tu plan. Sigue igual.";}
  if(t.kgw<WMETA[0])return "Vas por debajo de la meta. Si sigue así 2 semanas más, súmale unas 100–150 kcal al día: por ejemplo, ½ taza más de arroz o pasta cocida en la comida.";
  if(t.kgw>WMETA[1])return "Vas más rápido que la meta y parte puede ser grasa. Si sigue así 2 semanas más, quítale unas 100–150 kcal al día: por ejemplo, ½ taza de arroz o pasta cocida de la comida.";
  return "Vas en el ritmo de la meta. Sigue igual.";
}
function wOk(kgw){return !!WMETA&&kgw>=WMETA[0]&&kgw<=WMETA[1];}
function wMetaTxt(){if(!WMETA)return "sin definir";if(!WBAND)return wSg2(WMETA[0])+" a "+wSg2(WMETA[1])+" "+bwU()+"/sem";var lb=bwU()==="lb";var a=lb?fmt1.format(Math.round(toU(WMETA[0])*10)/10):WMETA[0].toFixed(2);var b=lb?fmt1.format(Math.round(toU(WMETA[1])*10)/10):WMETA[1].toFixed(2);return "+"+a+" a +"+b+" "+bwU()+"/sem";}
function wSg2(kg){var v=toU(kg);return (v>0?"+":"")+v.toFixed(bwU()==="lb"?1:2).replace("-","−");}
function wSigned(kg){var v=Math.round(toU(kg)*10)/10||0;return (v>0?"+":"")+fmt1.format(v);}
/* ===== ¿músculo o grasa? (pedido por Marcos el 13 dic 2026): cruza la tendencia de peso de 3 semanas (wTrend, WMETA)
   con el cambio de cintura (doc "medidas"), llevado a cm cada 4 semanas. La cinta tiene ~1 cm de error entre mediciones,
   así que un cambio menor a 1 cm se toma como "no se movió". Es una estimación: no mide músculo directamente ===== */
var MGCI=1;
function mgCi(){var L=cmList().filter(function(x){return x.ci!=null;});if(L.length<2)return null;
  var b=L[L.length-1];for(var i=L.length-2;i>=0;i--){var dd=ddiff(fromIso(b.d),fromIso(L[i].d));if(dd>=21)return {a:L[i],b:b,days:dd,dc:b.ci-L[i].ci,c4:(b.ci-L[i].ci)*28/dd};}
  return null;}
function mgData(t){var c=mgCi();
  if(!t||!c)return {c:c,miss:!t&&!c?'Falta que te peses más días y 2 medidas de cintura (con 3 semanas o más de diferencia).':!t?'Falta que te peses: al menos 4 veces en 10 días o más.':'Falta otra medida de cintura, con 3 semanas o más de diferencia.'};
  if(!WMETA)return {c:c,miss:'Falta tu meta de ritmo.'};
  var up=c.c4>=MGCI,dn=c.c4<=-MGCI,k=t.kgw,v;
  if(WDIR==="bajar"){
    if(k<WMETA[0])v=["mx","Vas rápido","A este ritmo parte puede ser músculo. Si sigue así 2 semanas más, suma 100–150 kcal al día."];
    else if(dn)v=["mu","Bajando grasa","La cintura baja"+(k<0?" junto con el peso.":" aunque el peso no se mueva.")];
    else if(k<0)v=["mx","Baja el peso, no la cintura","Mídela igual que siempre (en ayunas) y espera a la próxima medida: la cinta puede fallar 1 cm o más."];
    else v=["lo","Poco cambio","Ni el peso ni la cintura bajan."];}
  else if(WDIR==="mantener")v=dn?["mu","Bajando grasa","La cintura baja y el peso cambia poco."]:up?["gr","La cintura está subiendo","Mídela igual que siempre (en ayunas). Si en la próxima medida sigue subiendo, revisa tus porciones."]:["lo","Poco cambio","Tu cintura se mantiene."];
  else if(k>WMETA[1]&&up)v=["gr","Probablemente grasa de más","El peso sube más rápido que la meta y la cintura también. Quita unas 100–150 kcal al día (½ taza de arroz o pasta cocida de la comida)."];
  else if(k>WMETA[1])v=["mx","Vas rápido","La cintura casi no se mueve, pero a este ritmo parte suele ser grasa. Si sigue así 2 semanas más, quita 100–150 kcal al día."];
  else if(k>=WMETA[0]&&up)v=["mx","Mezcla","El peso va en la meta pero la cintura sube 1 cm o más. Mídela igual que siempre (en ayunas); si en la próxima medida sigue subiendo, apunta a la parte baja de la meta."];
  else if(k>=WMETA[0])v=["mu","Sobre todo músculo (probable)","El peso sube en la meta y la cintura casi no se mueve."];
  else if(dn)v=["mu","Bajando grasa","La cintura baja y el peso casi no se mueve. Ganas músculo más lento que con la meta: si quieres más, suma 100–150 kcal al día."];
  else v=["lo","Poco cambio","El peso sube menos que la meta. Para ganar músculo a buen ritmo, suma 100–150 kcal al día (½ taza de arroz o pasta cocida en la comida)."];
  return {c:c,v:v};}
function mgHTML(t){var o=mgData(t),c=o.c;
  if(!o.v)return '';
  var h='<div class="mgb '+o.v[0]+'"><span class="eyebrow">¿Músculo o grasa?</span>';
  h+='<b>'+o.v[1]+'</b><p class="small">'+o.v[2]+'</p><p class="small muted">Peso '+wSigned(t.kgw)+' '+bwU()+'/sem · cintura '+(c.dc>0?'+':'')+fmt1.format(Math.round(c.dc*10)/10)+' cm ('+cmFmtD(c.a.d)+' → '+cmFmtD(c.b.d)+')</p>';
  h+=more("mgq","¿Cómo se calcula?",'<p class="small muted">Cruza tu tendencia de peso de 3 semanas con lo que cambió tu cintura, llevado a 4 semanas. Si subes de peso y la cintura casi no se mueve, lo que subes es sobre todo músculo; si la cintura sube junto con el peso, es sobre todo grasa. La cinta puede fallar 1 cm o más, por eso menos de 1 cm cuenta como "no se movió". Mídete siempre en el mismo punto. Es una estimación: la Tanita y las fotos ayudan a confirmarla.</p>');
  return h+'</div>';}
function avg(a){return a.length?a.reduce(function(s,x){return s+x;},0)/a.length:null;}
/* pgMain = la sección de la pestaña Progreso (Resumen, Fuerza o Cuerpo; se recuerda). pgSeg = lo que se ve ahora.
   Desde Más (dic 2026) Cuerpo, Fotos, Medallas y Revisión del bloque se abren como subpágina (pgSub): sin la barra de secciones,
   con su título y "‹ regresar" arriba. Al volver a la pestaña Progreso sale otra vez pgMain. */
var recAll=false,pgMain=(function(){try{var v=localStorage.getItem("pvm:pgseg");return /^(res|ej|cu)$/.test(v||"")?v:"res";}catch(e){return "res";}})(),pgSeg=pgMain,pgSub=false;
var pgMore=false;
var PGMAS=["pgyr","pgw","pgmap","pgdias","pgblk","pgmus"];
var PGS={res:["pgtl","pgweek","pgdep","pgmore","pgyr","pgw","pgmap","pgdias","pgblk","pgmus"],ej:["pgex","pgrec"],cu:["pgcm","pgtan","pgcmp"],en:["pgen"],med:["pgmed"],fot:["pgfot"],blk:["pgblk","pgmus"]};
var PGT={cu:"Cuerpo",fot:"Fotos",en:"Tu entrenador",med:"Medallas",blk:"Revisión del bloque"};
function setPgSeg(v){pgSeg=v;if(/^(res|ej|cu)$/.test(v)){pgMain=v;try{localStorage.setItem("pvm:pgseg",v);}catch(e){}}}
function pgSegUI(){if(SN&&pgSeg==="cu")pgSeg=pgMain="res";
  var on={};(PGS[pgSeg]||PGS.res).forEach(function(id){on[id]=true;});
  Object.keys(PGS).forEach(function(k){PGS[k].forEach(function(id){$(id).hidden=!on[id]||(pgSeg==="res"&&!pgMore&&PGMAS.indexOf(id)>=0)||(SN&&id==="pgw")||(NOGYM&&(id==="pgmap"||id==="pgblk"||id==="pgmus"||id==="pgmore"));});});
  $("pgseg").hidden=pgSub;$("v-progreso").classList.toggle("pgsubm",pgSub);$("pgh").textContent=pgSub?PGT[pgSeg]||"Progreso":"Progreso";
  var pm=$("pgmore");pm.innerHTML=pgMore?"Ver menos":"Ver más<small>Tu año, peso, cuerpo, días en verde y el bloque</small>";$("pgseg").querySelectorAll("[data-pg]").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.pg===pgSeg);});}
$("pgmore").addEventListener("click",function(){pgMore=!pgMore;pgSegUI();if(pgMore){renderProgreso();var c=$("pgyr");if(c&&c.scrollIntoView)c.scrollIntoView({block:"start",behavior:"smooth"});}});
$("pgseg").addEventListener("click",function(e){var b=e.target.closest("[data-pg]");if(!b)return;setPgSeg(b.dataset.pg);pgSegUI();window.scrollTo(0,0);});
function renderProgreso(){wMetaAct();pgSegUI();renderPgDep();   /* deportes (deportes.js) */
  var W=getDoc("weights",{e:[]}),E=W.e.map(function(r){return {d:fromIso(r[0]),kg:r[1],s:r[0]};}).sort(function(a,b){return a.d-b.d;});
  var last=E.length?E[E.length-1]:null;
  var a7=avg(E.filter(function(x){var g=ddiff(TODAY,x.d);return g>=0&&g<7;}).map(function(x){return x.kg;}));
  var tr=wTrend(E),verdict=wVerdict(tr);
  /* Resumen visual (21 dic 2026, resumen.js): arriba lo grande (peso, ritmo, barra de la meta), la gráfica y las cifras a la vista
     (Marcos: "mantén la gráfica y estadística"); los textos largos, la revisión y los registros, plegados */
  var h='',kp='<div class="kpis"><div class="stat"><b>'+(last?bw(last.kg):'—')+'</b><span>'+(last?'último · '+last.d.getDate()+' '+MES3[last.d.getMonth()]:'sin registros')+'</span></div><div class="stat"><b>'+(a7!=null?bw(a7):'—')+'</b><span>promedio 7 días</span></div><div class="stat'+(tr&&wOk(tr.kgw)?' ok':'')+'"><b>'+(tr?wSigned(tr.kgw):'—')+'</b><span>'+bwU()+'/sem · tendencia 3 sem</span></div></div>';
  var hz='<div class="seg whz" role="group" aria-label="Qué tanto ver hacia adelante">'+[[0,"Hasta hoy"],[90,"3 meses"],[365,"1 año"]].map(function(x){return '<button type="button" data-whz="'+x[0]+'" aria-pressed="'+(WHZ===x[0])+'">'+x[1]+'</button>';}).join("")+'</div>';
  var pjT='';if(WHZ&&WBAND&&(E.length||BASEKG)){var xe=addD(last&&last.d>TODAY?last.d:TODAY,WHZ),an=null;E.forEach(function(x){if(!an&&x.d>=START)an=x;});var a0k=an?an.kg:BASEKG,adt=an?an.d:START,gk=function(r){return a0k+r*ddiff(xe,adt)/7;};
    pjT='<p class="small muted whzt">'+xe.getDate()+' '+MES3[xe.getMonth()]+' '+xe.getFullYear()+': meta <b style="color:var(--fg)">'+bw(gk(WMETA[0]))+'–'+bw(gk(WMETA[1]))+' '+bwU()+'</b></p>';}
  var gr=hz+'<div class="exchart" id="wchart">'+chartSVG(E,tr)+'<div class="tip" hidden></div></div>'+pjT;
  h+='<p class="small muted">'+verdict+'</p>'+mgHTML(tr)+more("wtr","¿Cómo se calcula?",'<p class="small muted">La tendencia usa todos tus registros de peso de las últimas 3 semanas (una recta de mejor ajuste), así un día con más agua o sal no la mueve tanto.</p>');
  if(ddiff(TODAY,REV)<0)h+='<p class="note info"><b>Revisión: domingo 22 nov</b> · llevas '+wqCount()+' de 6 pesadas (lun, mié y vie en ayunas).</p>';
  else if(sameDay(TODAY,REV))h+='<p class="note"><b>Hoy toca la revisión.</b> '+verdict+'</p>';
  if(E.length)h+='<details><summary class="small" style="cursor:pointer;color:var(--muted)">Ver registros ('+E.length+')</summary><ul class="rec">'+E.slice().reverse().slice(0,30).map(function(x){return '<li><span>'+x.d.getDate()+' '+MES3[x.d.getMonth()]+' '+x.d.getFullYear()+'</span><span>'+bw(x.kg)+' '+bwU()+' <button type="button" class="btn ghost sm" data-delw="'+x.s+'" aria-label="Borrar registro del '+x.s+'" style="padding:2px 8px;margin-left:6px">×</button></span></li>';}).join("")+'</ul></details>';
  $("pgw").innerHTML=rsPesoHTML(E,last,tr,h,gr,kp);

  var mon=mondayOf(TODAY),bars="",ts=0,tp=0,tm=0,tmo=0,water=0,gmin=0,cre=0,upto=0,WD=[];
  for(var i=0;i<7;i++){var d=addD(mon,i),k=KEYS[d.getDay()],tot=planTotal(d),ds=doneSets(d),m=mealsDone(d);if(pzMia(d)){tot=ds;m={n:m.n,of:m.n};}ts+=ds;tp+=tot;tm+=m.n;tmo+=m.of;water+=waterMl(dayDoc(d));var dq=dayDoc(d);if(ddiff(d,TODAY)<=0){upto++;if(dq.m.cre)cre++;}if(dq.ss)gmin+=((dq.se||(sameDay(d,TODAY)?Date.now():dq.lt||dq.ss))-dq.ss)/60000;
    if(NOGYM&&!tot){var ngs=ngSes(d);ds=ngs.h;tot=ngs.p;ts+=ds;tp+=tot;gmin+=ngs.m;}
    WD.push({d:d,ds:ds,tot:tot,m:m,ml:waterMl(dq)});
  }
  RSWK={ts:ts,tp:tp,tm:tm,tmo:tmo,water:water,gmin:gmin,upto:upto,D:WD};$("pgweek").innerHTML=rsSemanaHTML(RSWK,mon);

  asFix();var B=getDoc("best",{}),ids=Object.keys(B).filter(function(k){return k!=="_t"&&B[k]&&B[k].d;});
  var order={};GK.forEach(function(k,ki){(GD[k]?GD[k].ex:[]).forEach(function(e,ei){var id=exId(e);if(!(id in order))order[id]=ki*20+ei;});});
  ids.sort(function(a,b){return (order[a]==null?999:order[a])-(order[b]==null?999:order[b]);});
  /* récords (Fuerza visual, 19 dic 2026): tarjetas con el cuerpo chiquito y el peso en grande; tocar una abre ese ejercicio arriba */
  $("pgrec").innerHTML='<div class="fzh">'+cmI("trofeo")+'<h3>Tus récords</h3><span>lo más pesado de cada uno</span></div>'+(ids.length?fzRecHTML(B,ids,recAll)+(ids.length>6?'<button type="button" class="btn ghost sm" data-recall>'+(recAll?'Ver menos':'Ver los '+ids.length)+'</button>':''):'<p class="cmnote">'+cmI("trofeo")+'<span>Cuando marques series en Entreno, aquí salen tus récords.</span></p>');
  renderDias();renderExStats();renderBlk();renderMus();
  if(typeof orPgTiles==="function")orPgTiles();if(typeof orTip==="function")orTip("progreso");
  if(typeof hvRender==="function")hvRender();   /* ideas de Hevy (hevy.js): mapa del cuerpo, tu año, antes y después */
  renderMedidas();renderTanita();if(pgSeg==="med")renderMedallas();if(pgSeg==="fot")renderFotos();if(pgSeg==="en")renderPgen();
  var bi=blockInfo(TODAY);$("pgsub").textContent=bi.pre||(pgSub&&pgSeg!=="blk")?"":"Bloque "+bi.block+" · semana "+(bi.wk+1);
}
/* ===== revisión de fin de bloque (pedida por Marcos el 12 dic 2026): cada 6 semanas, una pantalla con lo que dejó el bloque.
   Sesiones y dieta por semana (las semanas en pausa no cuentan), fuerza por músculo (1RM est. de las 2 primeras sesiones
   del bloque contra las 2 últimas, sin la descarga ni el otro gym), series hechas por semana, peso, cintura y qué cambiar.
   Solo lee: no guarda nada. ===== */
var blkSel=0;
function blkRange(n){var a=addD(START,(n-1)*42);return {n:n,a:a,b:addD(a,41),dl:addD(a,35)};}
function blkCur(){var bi=blockInfo(TODAY);return bi.pre?0:bi.block;}
/* bloque que se muestra de entrada: en la descarga (semana 6) y las 2 primeras semanas del siguiente, el que acaba de terminar */
function blkDef(){var bi=blockInfo(TODAY);if(bi.pre)return 0;return bi.wk<=1&&bi.block>1?bi.block-1:bi.block;}
function blkData(n){
  var R=blkRange(n),end=ddiff(R.b,TODAY)>0?TODAY:R.b,D=collectDays(),ia=iso(R.a),ib=iso(R.b),idl=iso(R.dl);
  var o={R:R,end:end,done:ddiff(R.b,TODAY)<0,g:0,gp:0,f:0,fp:0,won:0,wk:0,pzw:0,pz:null,mus:[],ex:[],wt:null,ci:null};
  /* sesiones y dieta, semana por semana */
  var sets=MUSG.map(function(){return 0;}),plan=MUSG.map(function(){return 0;}),nw=0;
  for(var m=R.a;ddiff(m,end)<=0;m=addD(m,7)){var se=addD(m,6),full=ddiff(se,TODAY)<=0,W=wkGoal(m),c=dcount(m,ddiff(se,end)>0?end:se);
    if(W.p&&!o.pz)o.pz=W.p;
    if(W.pz>=7||NORUT){o.pzw++;continue;}
    o.f+=c.f;o.fp+=c.fp;if(full){o.wk++;o.g+=c.g;o.gp+=W.goal;if(c.g>=W.goal)o.won++;}else o.gc=c.g;
    if(ddiff(m,R.dl)<0){var md=musData(m);nw++;md.done.forEach(function(v,j){sets[j]+=v;});md.planned.forEach(function(v,j){plan[j]+=v;});}}
  /* fuerza por ejercicio: lo mejor de las 2 primeras sesiones del bloque contra las 2 últimas (sin descarga) */
  var map=musIdMap(GDat(R.b),musIdMap(GDat(R.a),{}));
  Object.keys(map).forEach(function(id){var e=map[id],mu=musOf(e);
    var H=exHistory(id,D,"u").filter(function(h){return h.d>=ia&&h.d<idl&&h.e1>0;});if(H.length<2)return;
    var k=Math.min(2,Math.floor(H.length/2)),f=Math.max.apply(null,H.slice(0,k).map(function(h){return h.e1;})),l=Math.max.apply(null,H.slice(-k).map(function(h){return h.e1;}));
    if(o.ex.some(function(x){return x.id===id;}))return;
    o.ex.push({id:id,n:String(e.n).split(" (")[0].split(",")[0],mu:mu,f:f,l:l,pc:(l-f)/f*100,s:H.length});});
  MUSG.forEach(function(gr,j){var X=o.ex.filter(function(x){return x.mu&&musW(x.mu,gr[1])===1;});
    var pc=X.length?avg(X.map(function(x){return x.pc;})):null;
    if(!plan[j]&&pc==null)return;o.mus.push({n:HV_GN[j],pc:pc,nx:X.length,s:nw?sets[j]/nw:0,p:nw?plan[j]/nw:0});});
  /* peso: promedio de la primera semana con pesadas contra la última */
  var E=(getDoc("weights",{e:[]}).e||[]).filter(function(r){return r[0]>=ia&&r[0]<=iso(end);}).map(function(r){return {d:fromIso(r[0]),kg:r[1]};});
  if(E.length>=2){var d0=E[0].d,d1=E[E.length-1].d,A=E.filter(function(x){return ddiff(x.d,d0)<7;}),B=E.filter(function(x){return ddiff(d1,x.d)<7;});
    var span=ddiff(d1,d0);if(span>=14){var a=avg(A.map(function(x){return x.kg;})),b=avg(B.map(function(x){return x.kg;}));o.wt={a:a,b:b,dk:b-a,kgw:(b-a)/(span/7)};}}
  /* cintura: la medida más cercana al inicio (hasta 2 semanas antes) contra la última del bloque */
  var C=cmList().filter(function(x){return x.ci!=null&&x.d>=iso(addD(R.a,-14))&&x.d<=iso(addD(end,7));});
  if(C.length>=2&&C[0].d!==C[C.length-1].d)o.ci={a:C[0],b:C[C.length-1],dc:C[C.length-1].ci-C[0].ci};
  else if(C.length)o.ci={b:C[C.length-1]};
  return o;}
function blkPc(v){if(v==null)return '—';var r=Math.round(v);return (r>0?'+':r<0?'−':'')+Math.abs(r)+' %';}
function blkTodo(o){var T=[];
  var st=o.ex.filter(function(x){return x.s>=3&&x.pc<=0;});
  if(st.length)T.push('Sin subir en todo el bloque: '+(st.length>4?st.slice(0,4).map(function(x){return '<b style="color:var(--fg)">'+esc(x.n)+'</b>';}).join(', ')+' y '+(st.length-4)+' más':cmpList(st.map(function(x){return x.n;})))+'. Primero revisa descanso completo y técnica. Si en el bloque que viene sigue igual, o no te gusta, cámbialo por una variante del mismo músculo.');
  var lo=o.mus.filter(function(m){return m.p>=8&&m.s<m.p*0.7;});
  if(lo.length)T.push('Hiciste menos de lo planeado en '+cmpList(lo.map(function(m){return m.n.toLowerCase();}))+'. Más series no hacen falta: con terminar las que ya tienes alcanza.');
  if(o.wt&&WMETA&&WDIR!=="ganar"){var bz=o.wt.kgw<WMETA[0]?0:o.wt.kgw>WMETA[1]?1:-1;
    if(bz===0)T.push((WDIR==="bajar"?'Bajaste más rápido que la meta':'Bajaste de peso y tu plan es mantenerte')+': si la tendencia de 3 semanas sigue igual, suma unas 100–150 kcal al día (½ taza de arroz o pasta en la comida).');
    else if(bz===1)T.push((WDIR==="bajar"?'El peso bajó menos que la meta':'Subiste de peso y tu plan es mantenerte')+': '+(wPiso()?WPISOT.charAt(0).toLowerCase()+WPISOT.slice(1):'si la tendencia de 3 semanas sigue igual, quita unas 100–150 kcal al día (½ taza de arroz o pasta de la comida).'));}
  else if(o.wt&&WMETA){if(o.wt.kgw>WMETA[1]&&o.ci&&o.ci.dc!=null&&o.ci.dc>=1)T.push('Subiste de peso más rápido que la meta y la cintura creció '+fmt1.format(Math.round(o.ci.dc*10)/10)+' cm: quita unas 100–150 kcal al día (½ taza de arroz o pasta de la comida).');
    else if(o.wt.kgw<WMETA[0])T.push('El peso subió menos que la meta: si la tendencia de 3 semanas sigue igual, suma unas 100–150 kcal al día (½ taza de arroz o pasta en la comida).');}
  if(o.wk&&o.won<o.wk)T.push('Ganaste '+o.won+' de '+o.wk+' semanas. Si vienes con poco tiempo una semana, elige el modo Ocupada el domingo: también cuenta como ganada.');
  if(!T.length)T.push('Nada que cambiar: repite la rutina y sigue subiendo peso o reps con lo que te sugiere cada ejercicio.');
  return T;}
function renderBlk(){var el=$("pgblk");if(!el)return;var cur=blkCur();
  if(!cur){el.innerHTML='<div class="sec-h"><h3 style="font-size:1.05rem">Revisión del bloque</h3></div><p class="small muted">El primer bloque empieza el '+DAYS[START.getDay()].n.toLowerCase()+' '+fmtD(iso(START))+'.</p>';return;}
  if(!blkSel||blkSel>cur)blkSel=blkDef();
  var o=blkData(blkSel),R=o.R,bi=blockInfo(TODAY);
  var lab=R.a.getDate()+' '+MES3[R.a.getMonth()]+' – '+R.b.getDate()+' '+MES3[R.b.getMonth()];
  var st=o.done?'terminado':bi.block===blkSel&&bi.wk===5?'semana ligera':'en curso · semana '+(bi.wk+1)+' de 6';
  var h='<div class="sec-h"><h3 style="font-size:1.05rem">Revisión del bloque '+blkSel+'</h3><span class="r eyebrow">'+lab+'</span></div>';
  h+='<div class="wnav blkn"><button type="button" class="btn ghost sm" data-blk="-1"'+(blkSel<=1?' disabled':'')+' aria-label="Bloque anterior">‹</button><span class="small muted">'+st+'</span><button type="button" class="btn ghost sm" data-blk="1"'+(blkSel>=cur?' disabled':'')+' aria-label="Bloque siguiente">›</button></div>';
  var dpc=o.fp?Math.round(o.f/o.fp*100):null;
  h+='<div class="kpis k4"><div class="stat'+(o.wk&&o.won===o.wk?' ok':'')+'"><b>'+o.won+'<small>/'+o.wk+'</small></b><span>semanas ganadas · '+o.g+(o.gp?' de '+o.gp:'')+' entrenos'+(o.gc?' (+'+o.gc+' esta semana)':'')+'</span></div>'+
    '<div class="stat'+(dpc!=null&&dpc>=80?' ok':'')+'"><b>'+(dpc!=null?dpc+' %':'—')+'</b><span>días de dieta cumplida</span></div>'+
    '<div class="stat'+(o.wt&&wOk(o.wt.kgw)?' ok':'')+'"><b>'+(o.wt?wSigned(o.wt.dk)+' '+bwU():'—')+'</b><span>'+(o.wt?'peso · '+wSigned(o.wt.kgw)+' '+bwU()+'/sem':'peso: faltan registros')+'</span></div>'+
    '<div class="stat"><b>'+(o.ci&&o.ci.dc!=null?(o.ci.dc>0?'+':'')+fmt1.format(Math.round(o.ci.dc*10)/10)+' cm':o.ci?fmt1.format(o.ci.b.ci)+' cm':'—')+'</b><span>'+(o.ci&&o.ci.dc!=null?'cintura ('+cmFmtD(o.ci.a.d)+' → '+cmFmtD(o.ci.b.d)+')':o.ci?'cintura · falta otra medida':'cintura: mídela en Cuerpo')+'</span></div></div>';
  var bdet='';
  if(o.pz)bdet+='<p class="small muted">Este bloque tuvo la pausa por '+esc(o.pz.t.toLowerCase())+' ('+pzTx(o.pz)+')'+(o.pzw?': '+o.pzw+(o.pzw===1?' semana no cuenta':' semanas no cuentan'):'')+'. La fuerza compara tus primeras sesiones con las últimas, así que incluye lo que se perdió y lo que ya recuperaste.</p>';
  if(o.mus.length){bdet+='<div class="tbl blkt"><table><thead><tr><th>Músculo</th><th class="n">Fuerza</th><th class="n">Series/sem</th></tr></thead><tbody>'+
    o.mus.map(function(m){return '<tr><td><b>'+esc(m.n)+'</b>'+(m.nx?'<small>'+m.nx+(m.nx===1?' ejercicio':' ejercicios')+'</small>':'')+'</td><td class="n'+(m.pc!=null&&m.pc>0?' up':m.pc!=null&&m.pc<0?' dn':'')+'">'+blkPc(m.pc)+'</td><td class="n">'+fmt1.format(Math.round(m.s*10)/10)+' <small>/ '+fmt1.format(Math.round(m.p*10)/10)+'</small></td></tr>';}).join("")+'</tbody></table></div>'+
    '<p class="small muted">Fuerza = cambio de tu fuerza estimada (1RM) entre tus 2 primeras y tus 2 últimas sesiones del bloque (promedio de los ejercicios donde ese músculo es el principal; sin la semana ligera ni el otro gym). Series/sem = hechas contra planeadas, sin la semana ligera.</p>';}
  else bdet+='<p class="small muted">Todavía no hay 2 sesiones del mismo ejercicio en este bloque para comparar la fuerza.</p>';
  var top=o.ex.filter(function(x){return x.pc>0;}).sort(function(a,b){return b.pc-a.pc;}).slice(0,3);
  if(top.length)h+='<p class="small">Lo que más subió: '+top.map(function(x){return '<b>'+esc(x.n)+'</b> '+blkPc(x.pc);}).join(' · ')+'</p>';
  h+='<div class="cmpb n"><span class="eyebrow">'+(o.done||bi.wk===5?'Para el bloque que viene':'Si el bloque terminara hoy')+'</span><ul>'+blkTodo(o).map(function(t){return '<li>'+t+'</li>';}).join("")+'</ul></div>';
  bdet+='<p class="small muted">Los cambios de rutina o dieta solo se hacen si tú los apruebas.</p>';
  h+=more("blk","Fuerza y series por músculo",bdet);
  el.innerHTML=h;}
$("pgblk").addEventListener("click",function(e){var b=e.target.closest("[data-blk]");if(!b||b.disabled)return;blkSel=Math.max(1,Math.min(blkCur(),blkSel+(+b.dataset.blk)));renderBlk();});
function goBlk(){blkSel=blkDef();show("progreso",{sub:"blk"});}
/* ===== fin revisión de bloque ===== */
var fmtI=new Intl.NumberFormat("es-MX",{maximumFractionDigits:0});
/* ===== F4 · medidas de cintura y brazo cada 4 semanas ===== */
/* doc "medidas": {e:{"YYYY-MM-DD":{ci,br,_t}}}; una entrada borrada es {del:1,_t} */
function cmDoc(){var M=JSON.parse(JSON.stringify(sget("medidas")||{e:{}}));if(!M.e||typeof M.e!=="object")M.e={};return M;}
function cmList(){var M=cmDoc(),out=[];Object.keys(M.e).sort().forEach(function(d){var x=M.e[d];if(!x||x.del)return;out.push({d:d,ci:typeof x.ci==="number"?x.ci:null,br:typeof x.br==="number"?x.br:null});});return out;}
function cmSave(d,x){var M=cmDoc();x._t=Date.now();M.e[d]=x;sput("medidas",M);}
function cmDel(d){var M=cmDoc();M.e[d]={del:1,_t:Date.now()};sput("medidas",M);}
function cmDueOn(day){var L=cmList(),last=null,k=iso(day);L.forEach(function(x){if(x.d<=k)last=x;});return !last||ddiff(day,fromIso(last.d))>=28;}
function cmFmtD(s){var q=fromIso(s);return q.getDate()+" "+MES3[q.getMonth()];}
function cmNum(s){s=String(s==null?"":s).replace(",",".").trim();if(s==="")return null;return /^\d+(\.\d+)?$/.test(s)?parseFloat(s):NaN;}
function cmStat(L,key,label){var V=L.filter(function(x){return x[key]!=null;});
  if(!V.length)return '<div class="stat"><b>—</b><span>'+label+'</span></div>';
  var a=V[0],b=V[V.length-1],sub=label;
  if(V.length>1&&a.d!==b.d){var df=Math.round((b[key]-a[key])*10)/10;sub=label+' · '+(df>0?'+':'')+fmt1.format(df)+' cm desde el '+cmFmtD(a.d);}
  return '<div class="stat"><b>'+fmt1.format(b[key])+' cm</b><span>'+sub+'</span></div>';}
function renderMedidas(){var el=$("pgcm");if(!el)return;
  /* Cuerpo visual (21 dic 2026, src/cuerpo.js): cuadros grandes de brazo y cintura, veredicto en palabras, barras del brazo; lo demás plegado */
  var L=cmList(),lastCi=null,lastBr=null,due=cmDueOn(TODAY);
  L.forEach(function(x){if(x.ci!=null)lastCi=x.ci;if(x.br!=null)lastBr=x.br;});
  var h='<div class="fzh">'+cmI("cinta")+'<h3>Brazo y cintura</h3><span>cada 4 semanas</span></div>';
  if(L.length){var br=cuMedSerie(L,"br"),ci=cuMedSerie(L,"ci");
    h+='<div class="cuduo">'+cuMedBox("musculo","Brazo",br,"br",1)+cuMedBox("cinta","Cintura",ci,"ci",-1)+'</div>';
    h+=cuVeredicto(br,ci);
    h+=cuMedBars(br);}
  else h+='<p class="cmnote fzvacio">'+cmI("cinta")+'<span>Mide tu brazo y tu cintura cada 4 semanas. Así sabes si lo que subes es músculo.</span></p>';
  var last=L.length?L[L.length-1]:null,open=cmForm||due;
  h+=due?'<div class="cucd hoy">'+cmI("calendario")+'<span><b>Toca medir hoy</b></span></div>':'<div class="cucd">'+cmI("calendario")+'<span>Próxima medición: <b>'+cmFmtD(iso(addD(fromIso(last.d),28)))+'</b></span>'+(open?'':'<button type="button" class="btn ghost sm" data-cuf="1">Anotar</button>')+'</div>';
  if(open)h+='<form class="wform cmf" id="cmf">'+
    '<label class="cmfd"><small>fecha</small><input type="date" id="cmd" value="'+iso(TODAY)+'" max="'+iso(TODAY)+'" aria-label="Fecha de la medición"></label>'+
    '<label><small>brazo cm</small><input type="number" inputmode="decimal" step="0.1" min="15" max="70" id="cmbr" placeholder="'+(lastBr!=null?fmt1.format(lastBr):"30")+'" aria-label="Brazo en centímetros"></label>'+
    '<label><small>cintura cm</small><input type="number" inputmode="decimal" step="0.1" min="40" max="200" id="cmci" placeholder="'+(lastCi!=null?fmt1.format(lastCi):"80")+'" aria-label="Cintura en centímetros"></label>'+
    '<button class="btn pri" type="submit">Guardar</button></form>';
  var como='<ul class="cucomo"><li>'+cmI("musculo")+'<span><b>Brazo:</b> el derecho, relajado y colgando, a la mitad entre el hombro y el codo.</span></li><li>'+cmI("cinta")+'<span><b>Cintura:</b> de pie y relajado, a la altura del ombligo, al soltar el aire normal.</span></li><li>'+cmI("reloj")+'<span><b>Siempre igual:</b> en ayunas por la mañana, el mismo día que tu foto.</span></li></ul>';
  h+=more("cucomo","¿Cómo medir?",como);
  if(L.length)h+=more("cumed","Ver todas las mediciones ("+L.length+")",'<ul class="rec">'+L.slice().reverse().map(function(x){var q=fromIso(x.d);return '<li><span>'+q.getDate()+' '+MES3[q.getMonth()]+' '+q.getFullYear()+'</span><span>cintura '+(x.ci!=null?fmt1.format(x.ci):"—")+' · brazo '+(x.br!=null?fmt1.format(x.br):"—")+' <button type="button" class="btn ghost sm" data-cmdel="'+esc(x.d)+'" aria-label="Borrar medición del '+esc(x.d)+'" style="padding:2px 8px;margin-left:6px">×</button></span></li>';}).join("")+'</ul>');
  el.innerHTML=h;}
$("pgcm").addEventListener("submit",function(e){
  if(e.target.id!=="cmf")return;e.preventDefault();
  var dv=($("cmd").value||"").trim(),ci=cmNum($("cmci").value),br=cmNum($("cmbr").value);
  if(ci===null&&br===null){toast("Escribe la cintura o el brazo en cm, por ejemplo 81.5");return;}
  if(ci!==null&&!(ci>=40&&ci<=200)){toast("Escribe la cintura en cm, por ejemplo 81.5");return;}
  if(br!==null&&!(br>=15&&br<=70)){toast("Escribe el brazo en cm, por ejemplo 31.5");return;}
  if(!/^\d{4}-\d\d-\d\d$/.test(dv)||iso(fromIso(dv))!==dv||dv>iso(TODAY)){toast("Elige una fecha de hoy o anterior");return;}
  var prev=cmDoc().e[dv]||{},x={};
  if(ci!==null)x.ci=Math.round(ci*10)/10;else if(typeof prev.ci==="number"&&!prev.del)x.ci=prev.ci;
  if(br!==null)x.br=Math.round(br*10)/10;else if(typeof prev.br==="number"&&!prev.del)x.br=prev.br;
  cmSave(dv,x);cmForm=false;renderMedidas();toast("Medidas guardadas");
});
$("pgcm").addEventListener("click",function(e){var b=e.target.closest("[data-cmdel]");if(!b)return;cmDel(b.dataset.cmdel);renderMedidas();toast("Medición borrada");});
function wsumMedHTML(){return cmDueOn(TODAY)?'<p class="small"><b>Toca medir cintura y brazo</b> (cada 4 semanas). <a href="#" data-cmgo="1">Anotar medidas</a></p>':"";}
$("wsum").addEventListener("click",function(e){var a=e.target.closest("[data-goblk]");if(!a)return;e.preventDefault();goBlk();});
$("wsum").addEventListener("click",function(e){var a=e.target.closest("[data-cmgo]");if(!a)return;e.preventDefault();setPgSeg("cu");show("progreso");var c=$("pgcm");if(c)c.scrollIntoView({block:"start"});});
function medAv(d,add){if(d.getDay()===0&&cmDueOn(d))add(mins(sueOf(d)[0])+20,"medidas","Toca medir cintura y brazo","Cada 4 semanas, en ayunas y antes de desayunar. Anótalo en Progreso › Cuerpo.");}
/* ===== fin F4 ===== */
/* ===== composición corporal (Tanita): todas las mediciones viven en el doc "tanita" (cifrado al sincronizar).
   Ninguna medición va escrita en el código: el repo es público. La primera de la lista es el punto de partida. ===== */

var TGOAL=PF.TGOAL;
var tanSel=null,tanForm=false;
/* cómo fue la medición: afecta la comparación (agua, comida y ejercicio mueven la bioimpedancia) */
var TCOND={ayu:"En ayunas",comi:"Después de comer",ent:"Después de entrenar",nob:"Sin ir al baño",agua:"Mucha agua antes",des:"Dormí mal",enf:"Enfermo o deshidratado"};
var TCOND_RISK={comi:1,ent:1,nob:1,agua:1,des:1,enf:1};
var tanNote=false;
function hm12(h){var a=h.split(":"),H=+a[0];return (H%12||12)+":"+a[1]+(H<12?" am":" pm");}
function tanNoteFields(c){c=c||{};var cs=c.cond||[];
  return '<fieldset class="wide tnote"><legend>Cómo fue la medición (opcional)</legend>'+
    '<label><span>Hora</span><input type="time" id="t_h" value="'+(c.h||"")+'"></label>'+
    '<div class="tchips" role="group" aria-label="Condiciones">'+Object.keys(TCOND).map(function(k){return '<button type="button" class="chip" data-tcond="'+k+'" aria-pressed="'+(cs.indexOf(k)>=0)+'">'+TCOND[k]+'</button>';}).join("")+'</div>'+
    '<label class="wide"><span>Nota</span><textarea id="t_nota" maxlength="300" rows="2" placeholder="Ej.: me la hice en otra sucursal, con ropa de calle…">'+esc(c.nota||"")+'</textarea></label></fieldset>';}
function tanNoteRead(x){var h=($("t_h")||{}).value||"";if(/^([01]\d|2[0-3]):[0-5]\d$/.test(h))x.h=h;else delete x.h;
  var cs=[];document.querySelectorAll("#pgtan [data-tcond][aria-pressed=true]").forEach(function(b){cs.push(b.dataset.tcond);});if(cs.length)x.cond=cs;else delete x.cond;
  var n=(($("t_nota")||{}).value||"").trim().slice(0,300);if(n)x.nota=n;else delete x.nota;return x;}
function tanNoteView(c){var parts=[];if(c.h)parts.push('<span class="tn-h">'+hm12(c.h)+'</span>');(c.cond||[]).forEach(function(k){if(TCOND[k])parts.push('<span class="tn-c'+(TCOND_RISK[k]?' risk':'')+'">'+TCOND[k]+'</span>');});
  if(!parts.length&&!c.nota)return "";
  var risk=(c.cond||[]).filter(function(k){return TCOND_RISK[k];});
  return '<div class="tnv">'+(parts.length?'<div class="tn-l">'+parts.join("")+'</div>':'')+(c.nota?'<p class="small">'+esc(c.nota)+'</p>':'')+
    (risk.length?'<p class="small muted">Ojo al comparar ('+risk.map(function(k){return TCOND[k].toLowerCase();}).join(", ")+'): eso cambia el agua del cuerpo y puede mover la grasa y el músculo unos puntos.</p>':'')+'</div>';}
var SEGN={bi:"Brazo izq.",bd:"Brazo der.",tr:"Tronco",pi:"Pierna izq.",pd:"Pierna der."};
function tanList(){var T=sget("tanita"),m={};if(T&&T.e)Object.keys(T.e).forEach(function(d){var x=T.e[d];if(x&&x.del)delete m[d];else if(x)m[d]=x;});
  return Object.keys(m).sort().map(function(d){var x=JSON.parse(JSON.stringify(m[d]));x.d=d;return x;});}
function tanSave(d,x){var T=JSON.parse(JSON.stringify(sget("tanita")||{e:{}}));if(!T.e)T.e={};x._t=Date.now();T.e[d]=x;sput("tanita",T);}
function tanW(kg){return bw(kg)+' <small>'+bwU()+'</small>';}
function tanDelta(cur,prev,key,good,kgUnit){
  if(!prev||prev[key]==null||cur[key]==null)return "";var dv=cur[key]-prev[key];if(Math.abs(dv)<0.05)return '<em class="td eq">sin cambio</em>';
  var v=kgUnit?toU(Math.abs(dv)):Math.abs(dv),ok=good===0?null:(dv>0)===(good>0);
  return '<em class="td '+(ok==null?"eq":ok?"up":"dn")+'">'+(dv>0?"+":"−")+fmt1.format(Math.round(v*10)/10)+(kgUnit?" "+bwU():key==="gp"||key==="tbw"||key==="ecw"?" pts":"")+'</em>';}
function tanBar(lbl,from,cur,g,kgUnit,unit){
  var lo=Math.min(from,g[0])-(g[1]-g[0]||1)*1.2,hi=Math.max(cur,g[1])+(g[1]-g[0]||1)*0.8;
  function P(v){return Math.max(0,Math.min(100,(v-lo)/(hi-lo)*100));}
  function F(v){return kgUnit?bw(v):fmt1.format(v);}
  var inG=cur>=g[0]&&cur<=g[1];
  return '<div class="tbar"><div class="tbh"><span>'+lbl+'</span><b>'+F(cur)+' '+unit+'</b><span class="muted">meta '+F(g[0])+'–'+F(g[1])+'</span></div>'+
   '<div class="tbt"><i class="tg" style="left:'+P(g[0])+'%;width:'+(P(g[1])-P(g[0]))+'%"></i><i class="tf" style="left:'+Math.min(P(from),P(cur))+'%;width:'+Math.abs(P(cur)-P(from))+'%"></i><i class="t0" style="left:'+P(from)+'%" title="primera medición"></i><i class="tc'+(inG?' in':'')+'" style="left:'+P(cur)+'%"></i></div></div>';}
function renderTanita(){
  var L=tanList(),none=!L.length,i=tanSel==null?L.length-1:Math.max(0,Math.min(L.length-1,tanSel)),c=none?{}:L[i],p=i>0?L[i-1]:null,b=L[0],dd=none?null:fromIso(c.d),dl=TANITA?ddiff(TANITA,TODAY):null;
  /* Cuerpo visual (21 dic 2026, src/cuerpo.js): tu músculo en grande, grasa y peso con flecha, barras hacia la meta; la tabla completa plegada */
  var h='<div class="fzh">'+cmI("musculo")+'<h3>Tu cuerpo</h3>'+(dd?'<span>'+(PF.BV?'':'Tanita · ')+dd.getDate()+' '+MES3[dd.getMonth()]+' '+dd.getFullYear()+'</span>':'')+'</div>';
  if(none&&!tanForm)h+='<p class="cmnote fzvacio">'+cmI("bascula")+'<span>'+(PF.BV?'Si te mides en una báscula que da músculo y grasa, anótalo aquí. Verás cómo cambias y podrás ponerte una meta.':'Todavía no hay mediciones en este equipo. Agrega tu Tanita (o carga tu respaldo) y aquí verás tu músculo, tu grasa y tu meta.')+'</span></p>';
  if(L.length>1)h+='<div class="seg tsel cusel" role="group" aria-label="Medición">'+L.map(function(x,j){var q=fromIso(x.d);return '<button type="button" data-tsel="'+j+'" aria-pressed="'+(j===i)+'"'+(x.h||x.cond||x.nota?' class="hasn" title="Tiene nota"':'')+'>'+q.getDate()+' '+MES3[q.getMonth()]+(q.getFullYear()!==TODAY.getFullYear()?' '+String(q.getFullYear()).slice(2):'')+'</button>';}).join("")+'</div>';
  if(tanNote&&!tanForm)h+='<form class="tform" id="tnf">'+tanNoteFields(c)+'<div class="wide" style="display:flex;gap:8px"><button class="btn pri" type="submit">Guardar nota</button><button class="btn ghost" type="button" data-tnote="0">Cancelar</button></div></form>';
  if(!none&&!tanForm){h+=cuTanTop(c,p,b);if(!tanNote)h+=cuRiesgo(c);h+=cuTanMeta(c,b);if(i===L.length-1)h+=mtHTML();}
  if(TANITA&&!tanForm)h+=cuTanCuenta(dl);
  var mmLow=c.mm!=null&&c.mm<56.7;
  var T=[
   ["Peso",c.kg!=null?tanW(c.kg):"—","",tanDelta(c,p,"kg",1,true)],
   ["Grasa corporal",c.gp!=null?fmt1.format(c.gp)+' <small>%</small>':"—",c.gk!=null?tanW(c.gk).replace(/<\/?small>/g,"")+" de grasa":"",tanDelta(c,p,"gp",-1)],
   ["Masa muscular",c.mm!=null?tanW(c.mm):"—",PF.BV?"":'<span class="'+(mmLow?"lo":"okk")+'">'+(mmLow?"baja":"en rango")+'</span> · deseable '+bw(56.7)+'–'+bw(71.9),tanDelta(c,p,"mm",1,true)],
   ["Masa magra",c.mg!=null?tanW(c.mg):"—","todo lo que no es grasa",tanDelta(c,p,"mg",1,true)],
   ["Grasa visceral",c.vis!=null?fmt1.format(c.vis):"—",c.vis!=null?'<span class="'+(c.vis<=12?"okk":"lo")+'">'+(c.vis<=12?"saludable":"alta")+'</span> · sano de 1 a 12':"",tanDelta(c,p,"vis",-1)],
   ["Metabolismo basal",c.bmr!=null?fmtI.format(c.bmr)+' <small>kcal</small>':"—","lo que gastas en reposo",tanDelta(c,p,"bmr",1)],
   ["Agua corporal",c.tbw!=null?fmt1.format(c.tbw)+' <small>%</small>':"—","",tanDelta(c,p,"tbw",0)],
   ["Agua extracelular",c.ecw!=null?fmt1.format(c.ecw)+' <small>%</small>':"—","del agua total (ECW/TBW)",tanDelta(c,p,"ecw",0)],
   ["Masa ósea",c.os!=null?tanW(c.os):"—","",tanDelta(c,p,"os",0,true)]];
  T=T.filter(function(t){return t[1]!=="—";});
  var tec='<div class="tgrid">'+T.map(function(t){return '<div class="tcell"><span class="tl">'+t[0]+'</span><b>'+t[1]+'</b>'+(t[3]||"")+(t[2]?'<span class="ts">'+t[2]+'</span>':'')+'</div>';}).join("")+'</div>';
  if(c.cx)tec+='<p class="small muted"><b style="color:var(--ink)">Complexión: '+esc(c.cx)+'.</b> '+(!PF.BV&&/oculta/i.test(c.cx)?'Quiere decir poco músculo para tu peso, no que tengas obesidad. Se corrige subiendo músculo, que es justo lo que hace este plan.':'')+'</p>';
  if(c.seg){tec+='<div class="tseg"><span class="tl">Músculo por segmento <small>(0 = promedio)</small></span><div>'+["bd","tr","bi","pd","pi"].map(function(k){var v=c.seg[k];return '<div class="sg '+(v==null?"":v<0?"neg":v>0?"pos":"zer")+'"><b>'+(v==null?"—":(v>0?"+":v<0?"−":"")+Math.abs(v))+'</b><span>'+SEGN[k]+'</span></div>';}).join("")+'</div></div>';}
  if(!none&&!tanForm){if(!tanNote)tec=tanNoteView(c)+tec;
    if(TANITA)tec+='<p class="small muted">Para la próxima Tanita ve en ayunas, sin entrenar antes y a la misma hora que la anterior, así se pueden comparar.</p>';
    h+=more("cutec","Ver todos los datos",tec);}
  if(!tanForm)h+='<div style="display:flex;gap:8px;flex-wrap:wrap">'+(tanIA()?(gemKey()?'<label class="btn pri sm">Escanear hoja con IA<input type="file" class="fpick" accept="image/*,application/pdf" data-tscan></label>':'<button type="button" class="btn pri sm" data-tadd="1">Escanear hoja con IA</button>'):'')+'<button type="button" class="btn ghost sm" data-tadd="1">Agregar medición nueva</button>'+(tanNote||none?'':'<button type="button" class="btn ghost sm" data-tnote="1">'+(c.h||c.cond||c.nota?'Editar nota':'Agregar nota')+'</button>')+(c.d?'<button type="button" class="btn ghost sm" data-tdel="'+c.d+'">Borrar esta medición</button>':'')+'</div>';
  else{var u=bwU();function pk(v){return v!=null?bw(v):"";}function pn(v){return v!=null?v:"";}function F(id,l,un,st,ph){return '<label><span>'+l+'</span><input type="number" inputmode="decimal" step="'+st+'" id="'+id+'" placeholder="'+ph+'"><em>'+un+'</em></label>';}
    h+='<form class="tform" id="tf">'+(tanIA()?'<div class="wide tai" id="t_ai">'+tanAiBox()+'</div>':'')+'<label class="wide"><span>Fecha</span><input type="date" id="t_d" value="'+iso(TODAY)+'" max="'+iso(TODAY)+'"></label>'+
     F("t_kg","Peso",u,"0.1",pk(c.kg))+F("t_gp","Grasa","%","0.1",pn(c.gp))+F("t_gk","Masa grasa",u,"0.1",pk(c.gk))+F("t_mm","Masa muscular",u,"0.1",pk(c.mm))+F("t_mg","Masa magra",u,"0.1",pk(c.mg))+F("t_vis","Grasa visceral","nivel","1",pn(c.vis))+F("t_bmr","Metabolismo basal","kcal","1",pn(c.bmr))+F("t_tbw","Agua total","%","0.1",pn(c.tbw))+F("t_ecw","ECW/TBW","%","0.1",pn(c.ecw))+F("t_os","Masa ósea",u,"0.1",pk(c.os))+
     '<fieldset class="wide"><legend>Músculo por segmento (opcional)</legend>'+["bd","tr","bi","pd","pi"].map(function(k){return '<label><span>'+SEGN[k]+'</span><select id="t_s_'+k+'"><option value="">—</option>'+[-4,-3,-2,-1,0,1,2,3,4].map(function(v){return '<option value="'+v+'">'+(v>0?"+":"")+v+'</option>';}).join("")+'</select></label>';}).join("")+'</fieldset>'+
     '<label class="wide"><span>Complexión que marca</span><input type="text" id="t_cx" maxlength="40" placeholder="'+esc(c.cx||"")+'"></label>'+tanNoteFields(null)+
     '<div class="wide" style="display:flex;gap:8px"><button class="btn pri" type="submit">Guardar medición</button><button class="btn ghost" type="button" data-tadd="0">Cancelar</button></div><p class="small muted wide">Llena lo que traiga tu hoja. Lo que dejes vacío no se guarda.</p></form>';}
  $("pgtan").innerHTML=h;
}
$("pgtan").addEventListener("click",function(e){
  var s=e.target.closest("[data-tsel]");if(s){tanSel=+s.dataset.tsel;tanNote=false;renderTanita();return;}
  var tc=e.target.closest("[data-tcond]");if(tc){var on=tc.getAttribute("aria-pressed")!=="true";tc.setAttribute("aria-pressed",on);
    if(on&&(tc.dataset.tcond==="ayu"||tc.dataset.tcond==="comi")){var o=$("pgtan").querySelector('[data-tcond="'+(tc.dataset.tcond==="ayu"?"comi":"ayu")+'"]');if(o)o.setAttribute("aria-pressed","false");}return;}
  var tn=e.target.closest("[data-tnote]");if(tn){tanNote=tn.dataset.tnote==="1";if(tanNote)tanForm=false;renderTanita();if(tanNote){var f=$("t_h");if(f)f.focus();}return;}
  var a=e.target.closest("[data-tadd]");if(a){tanForm=a.dataset.tadd==="1";tanNote=false;if(!GEM.busy)GEM.msg="";renderTanita();if(tanForm){var el=$("t_kg");if(el)el.focus();}return;}
  var d=e.target.closest("[data-tdel]");if(d){if(d.dataset.arm!=="1"){d.dataset.arm="1";d.textContent="¿Seguro? Toca otra vez";setTimeout(function(){if(d.isConnected){d.dataset.arm="";d.textContent="Borrar esta medición";}},3500);return;}tanSave(d.dataset.tdel,{del:1});tanSel=null;renderTanita();toast("Medición borrada");}
});
$("pgtan").addEventListener("submit",function(e){
  if(e.target.id==="tnf"){e.preventDefault();var L=tanList(),i=tanSel==null?L.length-1:Math.max(0,Math.min(L.length-1,tanSel)),c=JSON.parse(JSON.stringify(L[i])),d=c.d;delete c.d;delete c._t;
    tanNoteRead(c);tanSave(d,c);tanNote=false;renderTanita();toast("Nota guardada");return;}
  if(e.target.id!=="tf")return;e.preventDefault();
  var dt=$("t_d").value;if(!dt||dt>iso(TODAY)){toast("Pon una fecha válida");return;}
  function n(id){var v=$(id).value;if(v===""||v==null)return null;v=parseFloat(String(v).replace(",","."));return isFinite(v)?v:null;}
  var x={},kgF={kg:1,gk:1,mm:1,mg:1,os:1},cnt=0;
  ["kg","gp","gk","mm","mg","vis","bmr","tbw","ecw","os"].forEach(function(k){var v=n("t_"+k);if(v==null)return;if(kgF[k])v=Math.round(fromU(v)*100)/100;x[k]=v;cnt++;});
  if(x.kg!=null&&!(x.kg>=35&&x.kg<=250)){toast("Revisa el peso");return;}
  if(x.gp!=null&&!(x.gp>2&&x.gp<60)){toast("Revisa el % de grasa");return;}
  var seg={},sc=0;Object.keys(SEGN).forEach(function(k){var v=$("t_s_"+k).value;if(v!==""){seg[k]=+v;sc++;}});if(sc)x.seg=seg;
  var cx=$("t_cx").value.trim();if(cx)x.cx=cx;
  tanNoteRead(x);
  if(!cnt){toast("Llena al menos un valor");return;}
  if(x.kg!=null){var W=JSON.parse(JSON.stringify(getDoc("weights",{e:[]})));if(!W.e.some(function(r){return r[0]===dt;})){W.e.push([dt,x.kg]);if(W.dl&&W.dl[dt]>0)W.dl[dt]=-Date.now();W.e.sort(function(a,b){return a[0]<b[0]?-1:1;});sput("weights",W);}}
  tanSave(dt,x);tanForm=false;tanSel=null;GEM.msg="";renderProgreso();toast("Medición guardada");
});
/* ===== leer la hoja de la Tanita con IA (Gemini): la clave es de Marcos y vive solo en este equipo (pvmgem:key);
   la foto o el PDF van directo a Google y nada se guarda hasta que él revisa los números y toca "Guardar medición" ===== */
var GEM={busy:false,msg:"",ok:false,chg:false,bad:false};
var GEM_MODELS=["gemini-3.8-flash","gemini-3.5-flash","gemini-flash-latest"];
var GEM_PROMPT="Eres un lector de reportes de composición corporal Tanita (por ejemplo MC-980, MC-780, BC-418). Lee el documento y devuelve SOLO un objeto JSON con estas claves. Usa null cuando el dato no aparezca; no inventes ni estimes nada. Números con punto decimal, sin unidades.\n"+
 "fecha: fecha de la medición en formato AAAA-MM-DD (o null)\n"+
 "u: unidad en que vienen las masas en la hoja, \"kg\" o \"lb\"\n"+
 "kg: peso corporal\ngp: grasa corporal en %\ngk: masa grasa\nmm: masa muscular (muscle mass)\nmg: masa libre de grasa (FFM, fat free mass)\n"+
 "vis: nivel de grasa visceral\nbmr: metabolismo basal en kcal\ntbw: agua corporal total en % del peso\ntbw_kg: agua corporal total en masa\n"+
 "ecw: agua extracelular como % del agua total (ECW/TBW)\nos: masa ósea\ncx: tipo de complexión física tal como aparece (texto corto, en español si se puede)\n"+
 "seg: objeto con la puntuación muscular por segmento (entero de -4 a 4, la gráfica de puntuación o calificación muscular segmental, no la masa en kg), con claves bd (brazo derecho), bi (brazo izquierdo), tr (tronco), pd (pierna derecha), pi (pierna izquierda); null si no aparece.\n"+
 "hora: hora de la medición en formato 24 h HH:MM, si la hoja la trae (o null)\n"+
 "Si la hoja trae varias mediciones, usa la más reciente.";
function gemKey(){try{return localStorage.getItem("pvmgem:key")||"";}catch(e){return "";}}
function gemSetKey(v){try{if(v)localStorage.setItem("pvmgem:key",v);else localStorage.removeItem("pvmgem:key");}catch(e){}}
function gemKeyCard(inForm,chg){
  return '<div class="ghs gfirst"><p class="small muted">'+(chg?'Pega la clave nueva; reemplaza a la guardada.':inForm?'Para leer tu hoja con IA, pega una clave gratis de Google Gemini (una vez por equipo).':'La IA lee la foto o el PDF de tu Tanita y llena la medición. Necesita una clave gratis de Google Gemini (una vez por equipo).')+'</p>'+
    more("gemhow","Cómo sacar la clave",'<ol class="small"><li>Abre <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio</a> con tu cuenta de Google y acepta los términos.</li><li>Toca <b>Create API key</b> (crear clave). Si te pide proyecto, deja el que te propone.</li><li>Copia la clave (empieza con <b>AQ.</b> o <b>AIza</b>) y pégala aquí. No pide tarjeta.</li></ol><p class="small muted">La clave se queda solo en este equipo. La hoja viaja directo a Google para leerla; en el plan gratis Google puede usar lo que le mandas para mejorar sus modelos.</p>')+
    '<div class="ghf"><input id="gemkey" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="AQ.… o AIza…" aria-label="Clave de Gemini"><button class="btn pri" type="button" data-gem="save">Guardar clave</button></div>'+
    (chg?'<div class="gbtns"><button class="btn ghost" type="button" data-gem="cancel">Cancelar</button></div>':'')+'</div>';
}
/* Fase 3 (18 dic 2026, Marcos): escanear con IA solo en su app. En perfiles de la bienvenida (PF.BV) no sale: con la clave
   gratis de Gemini la foto (dato de salud) puede usarse para entrenar. Ellos llenan la medición a mano ("Agregar medición nueva"). */
function tanIA(){return PWA&&!PF.BV;}
function tanAiBox(){
  if(!gemKey())return gemKeyCard(true);
  if(GEM.chg)return gemKeyCard(true,true);
  if(GEM.busy)return '<p class="small tai-st"><i class="tai-dot"></i>Leyendo tu hoja con Gemini…</p>';
  return (GEM.msg?'<p class="'+(GEM.ok?'note info':'note')+'">'+GEM.msg+'</p>':'<p class="small muted">Sube la foto o el PDF de tu hoja y la IA llena los campos. Tú revisas y guardas.</p>')+
    '<div class="gbtns"><label class="btn ghost sm">'+(GEM.msg?'Escanear otra hoja':'Escanear hoja con IA')+'<input type="file" class="fpick" accept="image/*,application/pdf" data-tscan></label>'+(GEM.bad?'<button class="btn ghost sm" type="button" data-gem="chg">Cambiar clave</button>':'')+'</div>';
}
function tanAiPaint(){var b=$("t_ai");if(b)b.innerHTML=tanAiBox();}
function b64OfBlob(f){return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){var s=String(r.result||"");ok(s.slice(s.indexOf(",")+1));};r.onerror=function(){no(r.error);};r.readAsDataURL(f);});}
/* las fotos se achican a 2000 px (más rápido y gasta menos cupo); un PDF o una foto que el navegador no abre van tal cual */
function gemPart(f){
  var mt=(f.type||"").toLowerCase();
  if(mt==="application/pdf"||/\.pdf$/i.test(f.name||""))return b64OfBlob(f).then(function(d){return {mime_type:"application/pdf",data:d};});
  return new Promise(function(ok){
    var u=URL.createObjectURL(f),im=new Image();
    im.onload=function(){try{var M=2000,k=Math.min(1,M/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement("canvas");c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);
      var g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);var s=c.toDataURL("image/jpeg",0.9);ok({mime_type:"image/jpeg",data:s.slice(s.indexOf(",")+1)});}
      catch(e){URL.revokeObjectURL(u);ok(null);}};
    im.onerror=function(){URL.revokeObjectURL(u);ok(null);};
    im.src=u;
  }).then(function(p){return p||b64OfBlob(f).then(function(d){return {mime_type:mt||"image/jpeg",data:d};});});
}
function gemErr(m){var e=new Error(m);e.user=1;return e;}
function gemAsk(key,part){
  var body=JSON.stringify({contents:[{role:"user",parts:[{text:GEM_PROMPT},{inline_data:part}]}],generationConfig:{temperature:0,responseMimeType:"application/json"}});
  var i=0;
  function go(){
    var m=GEM_MODELS[i];
    /* si un modelo no contesta en 60 s se prueba el siguiente */
    var ac=typeof AbortController!=="undefined"?new AbortController():null,tmo=ac?setTimeout(function(){ac.abort();},60000):0;
    return fetch("https://generativelanguage.googleapis.com/v1beta/models/"+m+":generateContent",{method:"POST",headers:{"content-type":"application/json","x-goog-api-key":key},body:body,referrerPolicy:"no-referrer",credentials:"omit",signal:ac?ac.signal:undefined})
    .then(function(r){clearTimeout(tmo);return r.json().catch(function(){return {};}).then(function(j){
      if(r.ok)return j;
      var st=(j&&j.error&&j.error.status)||"",msg=String((j&&j.error&&j.error.message)||"");
      if((r.status===404||r.status>=500)&&i<GEM_MODELS.length-1){i++;return go();}
      if(/API_KEY|API key/i.test(msg)||r.status===401||r.status===403){GEM.bad=true;throw gemErr("Google no aceptó la clave. Toca Cambiar clave y pega otra (revisa que la copiaste completa o crea otra en AI Studio).");}
      if(r.status===429||st==="RESOURCE_EXHAUSTED")throw gemErr("Se acabó el cupo gratis por ahora. Espera un minuto y vuelve a intentar.");
      if(r.status===400)throw gemErr("Gemini no pudo abrir ese archivo. Prueba con una foto (JPG o PNG) o el PDF original.");
      throw gemErr(r.status>=500?"Gemini está saturado en este momento. Intenta de nuevo en unos minutos.":"Gemini no respondió bien ("+r.status+"). Intenta de nuevo en un rato.");
    });},function(e){clearTimeout(tmo);if(e&&e.name==="AbortError"){if(i<GEM_MODELS.length-1){i++;return go();}throw gemErr("Gemini tardó demasiado en contestar. Intenta de nuevo en un rato.");}throw gemErr("No hay conexión con Gemini. Revisa tu internet.");});
  }
  return go().then(function(j){
    var c=j&&j.candidates&&j.candidates[0],t=c&&c.content&&c.content.parts?c.content.parts.map(function(p){return p.text||"";}).join(""):"";
    t=t.replace(/^\s*```(?:json)?/i,"").replace(/```\s*$/,"").trim();
    try{return JSON.parse(t);}catch(e){throw gemErr("La IA no pudo leer la hoja. Prueba con una foto más nítida y derecha.");}
  });
}
/* todo lo que contesta la IA se revisa: solo números en rangos posibles, masas pasadas a kg, segmentos enteros de −4 a 4 */
function gemClean(o){
  if(!o||typeof o!=="object"||Array.isArray(o))return null;
  function N(v,lo,hi){v=typeof v==="string"?parseFloat(v.replace(",",".")):v;return typeof v==="number"&&isFinite(v)&&v>=lo&&v<=hi?v:null;}
  var lb=String(o.u||"").toLowerCase()==="lb",K=function(v){return v==null?null:Math.round((lb?v/LB:v)*100)/100;};
  var x={kg:K(N(o.kg,30,550)),gp:N(o.gp,2,70),gk:K(N(o.gk,0,300)),mm:K(N(o.mm,10,330)),mg:K(N(o.mg,20,440)),vis:N(o.vis,1,60),bmr:N(o.bmr,600,5000),tbw:N(o.tbw,20,80),ecw:N(o.ecw,20,60),os:K(N(o.os,0.5,20))};
  if(x.kg!=null&&!(x.kg>=40&&x.kg<=200))x.kg=null;
  if(x.tbw==null){var tk=K(N(o.tbw_kg,10,330));if(tk!=null&&x.kg)x.tbw=Math.round(tk/x.kg*1000)/10;if(x.tbw!=null&&!(x.tbw>=20&&x.tbw<=80))x.tbw=null;}
  if(x.vis!=null)x.vis=Math.round(x.vis*2)/2;if(x.bmr!=null)x.bmr=Math.round(x.bmr);
  var seg={};if(o.seg&&typeof o.seg==="object")Object.keys(SEGN).forEach(function(k){var v=N(o.seg[k],-4,4);if(v!=null)seg[k]=Math.round(v);});x.seg=seg;
  x.cx=typeof o.cx==="string"?o.cx.replace(/[\u0000-\u001f<>]/g,"").trim().slice(0,40):"";
  x.h=typeof o.hora==="string"&&/^([01]\d|2[0-3]):[0-5]\d$/.test(o.hora)?o.hora:null;
  x.d=typeof o.fecha==="string"&&/^\d{4}-\d\d-\d\d$/.test(o.fecha)&&!isNaN(fromIso(o.fecha))&&o.fecha<=iso(TODAY)&&o.fecha>="2020-01-01"?o.fecha:null;
  return x;
}
function tanAiFill(x){
  var n=0,kgF={kg:1,gk:1,mm:1,mg:1,os:1};
  document.querySelectorAll("#tf .ai").forEach(function(el){el.classList.remove("ai");});
  function put(id,v){var el=$(id);if(!el||v==null||v==="")return;el.value=v;el.classList.add("ai");n++;}
  ["kg","gp","gk","mm","mg","vis","bmr","tbw","ecw","os"].forEach(function(k){var v=x[k];if(v==null)return;put("t_"+k,kgF[k]?Math.round(toU(v)*10)/10:v);});
  Object.keys(x.seg||{}).forEach(function(k){put("t_s_"+k,String(x.seg[k]));});
  if(x.cx)put("t_cx",x.cx);
  if(x.h)put("t_h",x.h);
  if(x.d){var dEl=$("t_d");if(dEl){dEl.value=x.d;dEl.classList.add("ai");}}
  return n;
}
function tanScan(f){if(!tanIA())return;
  if(!f)return;
  if(f.size>15*1024*1024){toast("El archivo pesa demasiado (máx. 15 MB)");return;}
  var key=gemKey();if(!key){tanForm=true;renderTanita();return;}
  if(GEM.busy)return;
  GEM.busy=true;GEM.msg="";GEM.ok=false;GEM.bad=false;
  if(!tanForm||!$("tf")){tanForm=true;renderTanita();}else tanAiPaint();
  gemPart(f).then(function(p){return gemAsk(key,p);}).then(function(o){
    var x=gemClean(o);GEM.busy=false;
    var n=x&&$("tf")?tanAiFill(x):0;
    if(!n){GEM.ok=false;GEM.msg="No encontré datos de Tanita en ese archivo. Prueba con una foto más nítida de la hoja completa.";}
    else{GEM.ok=true;GEM.msg="Listo: llené "+n+" campos (marcados en azul)."+(x.d?"":" No vi la fecha, revisa que sea la correcta.")+" <b>Revisa cada número contra tu hoja</b> antes de tocar Guardar; la IA puede equivocarse.";}
    tanAiPaint();
  }).catch(function(e){GEM.busy=false;GEM.ok=false;GEM.msg=e&&e.user?e.message:"No se pudo leer el archivo. Intenta de nuevo.";tanAiPaint();});
}
$("pgtan").addEventListener("change",function(e){var t=e.target;if(!t.matches||!t.matches("[data-tscan]"))return;var f=t.files&&t.files[0];t.value="";tanScan(f);});
/* la caja de la clave va dentro del formulario de la medición, por eso no es un <form> propio: se guarda con el botón o con Enter */
/* se quitan espacios, saltos de línea y comillas que a veces se pegan al copiar desde AI Studio o desde Notas */
function gemSaveKey(){var v=($("gemkey").value||"").replace(/[\s"'`\u200b-\u200d\u2060\ufeff\u2018\u2019\u201c\u201d]/g,"");
  if(!v){toast("Pega la clave primero");return;}
  if(!/^[A-Za-z0-9_.\-]{20,300}$/.test(v)){toast(v.length<20?"Esa clave no se ve completa":"Esa clave trae caracteres raros. Cópiala otra vez desde AI Studio");return;}
  var had=!!gemKey();gemSetKey(v);GEM.msg="";GEM.chg=false;GEM.bad=false;toast(had?"Clave de Gemini cambiada":"Clave de Gemini guardada");
  if(view==="ajustes")renderAjustes();else if($("tf"))tanAiPaint();else renderTanita();}
document.addEventListener("keydown",function(e){if(e.key==="Enter"&&e.target&&e.target.id==="gemkey"){e.preventDefault();gemSaveKey();}});
document.addEventListener("click",function(e){var b=e.target.closest("[data-gem]");if(!b)return;
  if(b.dataset.gem==="save"){gemSaveKey();return;}
  if(b.dataset.gem==="chg"||b.dataset.gem==="cancel"){GEM.chg=b.dataset.gem==="chg";if(view==="ajustes")renderAjustes();else tanAiPaint();if(GEM.chg){var k=$("gemkey");if(k)k.focus();}return;}
  if(b.dataset.gem==="off"){if(b.dataset.arm!=="1"){b.dataset.arm="1";b.textContent="¿Seguro? Toca otra vez";return;}gemSetKey("");GEM.chg=false;GEM.bad=false;toast("Clave borrada de este equipo");renderAjustes();}});
/* ===== estadística por ejercicio: se arma con las series guardadas en cada día ===== */
var HIST={loaded:false,loading:false},exMet="top",exStat=null;
try{exStat=localStorage.getItem("pvm:exstat");exMet=localStorage.getItem("pvm:exmet")||"top";}catch(e){}
var MET={top:["Peso","lb"],e1:["Fuerza estimada","lb"],vol:["Volumen","lb"],reps:["Reps","reps"]};
function loadHistory(){
  if(HIST.loaded||HIST.loading)return;
  if(!S.col)return;
  HIST.loading=true;
  var qq;try{qq=S.col.where("day",">=","2020-01-01").orderBy("day","desc").limit(1000).get();}catch(e){qq=Promise.reject(e);}
  qq.then(function(q){
    q.docs.forEach(function(sn){var k=sn.id,rem=sn.data();if(!rem||S.dirty[k]||S.busy[k])return;var loc=S.cache[k];if(!loc||(rem._t||0)>(loc._t||0))S.cache[k]=JSON.parse(JSON.stringify(rem));});
    HIST.loaded=true;HIST.loading=false;if(view==="progreso"){renderDias();renderExStats();}
  },function(){HIST.loaded=true;HIST.loading=false;if(view==="progreso")renderExStats();});
}
function collectDays(){
  try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf("pvm:d-")===0){var kk=k.slice(4);if(!(kk in S.cache))S.cache[kk]=lsGet(kk);}}}catch(e){}
  var out={};Object.keys(S.cache).forEach(function(k){var v=S.cache[k];if(k.indexOf("d-")===0&&v&&v.s)out[k.slice(2)]=v;});return out;
}
/* g: "u" (default) solo el gym de la uni, "c" solo el otro gym, "eq" uni + otro gym convertido a pesos de la uni (si hay equivalencia) */
function exHistory(id,days,g){
  g=g||"u";var F=g==="eq"?ogFactor(id,days):null;
  var H=[];Object.keys(days).sort().forEach(function(dt){
    var rows=days[dt].s[id];if(!rows)return;var og=ogDoc(days[dt]);
    if((g==="u"&&og)||(g==="c"&&!og)||(g==="eq"&&og&&!F))return;
    var raw=rows.filter(function(r){return r&&r[2];}).map(function(r){return asSet(id,r);}).filter(function(x){return x[1]>0;});if(!raw.length)return;
    var sets=g==="eq"&&og?raw.map(function(x){return [ogRound(x[0]*F.f),x[1]];}):raw;
    var top=asCon(sets).reduce(function(a,b){return (b[0]>a[0]||(b[0]===a[0]&&b[1]>a[1]))?b:a;});
    var e1=0;sets.forEach(function(x){e1=Math.max(e1,e1s(id,x));});
    var h={d:dt,sets:sets,top:top,e1:Math.round(e1*10)/10,vol:sets.reduce(function(a,x){return a+asCarga(id,x)*x[1];},0),reps:sets.reduce(function(a,x){return a+x[1];},0)};
    if(og){h.og=1;h.raw=raw;}
    H.push(h);
  });
  return H;
}
function ogRound(x){return x<40?Math.round(x/2.5)*2.5:Math.round(x/5)*5;}
/* equivalencia por ejercicio: en el cambio de gym más reciente (última sesión en uno y primera en el otro, a ≤6 semanas),
   compara el 1RM estimado (Epley). f = 1RM uni / 1RM casa, así que peso en la uni ≈ peso en casa × f */
function ogFactor(id,D){
  if(ASX[id]===1||DOMX[id]===1)return null;   /* la ayuda de dos máquinas no se convierte con un factor */
  var U=exHistory(id,D,"u"),C=exHistory(id,D,"c");if(!U.length||!C.length)return null;
  var A=U.map(function(h){return {h:h,c:0};}).concat(C.map(function(h){return {h:h,c:1};})).sort(function(a,b){return a.h.d<b.h.d?-1:a.h.d>b.h.d?1:0;}),best=null;
  for(var i=1;i<A.length;i++){if(A[i].c===A[i-1].c)continue;
    var u=A[i].c?A[i-1].h:A[i].h,c=A[i].c?A[i].h:A[i-1].h;
    if(ddiff(fromIso(A[i].h.d),fromIso(A[i-1].h.d))>42||!(u.e1>0&&c.e1>0))continue;
    var f=u.e1/c.e1;if(f<0.4||f>2.5)continue;best={f:f,u:u,c:c};}
  return best;}
function ogFx(f){return "×"+(Math.round(f*100)/100).toFixed(2);}
/* récords: quita los del otro gym y recalcula con la uni (al marcar o desmarcar un día como otro gym) */
function fixBest(dd){
  var B=getDoc("best",{}),D=collectDays(),chg=false,nm={};allEx().forEach(function(x){nm[x.id]=x.n;});
  Object.keys(dd&&dd.s||{}).concat(Object.keys(B)).forEach(function(id){if(id==="_t")return;var b=B[id],bad=!!(b&&(ogDoc(D[b.d])||ASX[id]===1&&!b.as&&asKg())),top=null;
    if(!bad&&!(dd&&dd.s&&dd.s[id]))return;
    exHistory(id,D,"u").forEach(function(h){h.sets.forEach(function(x){var v=e1s(id,x);if(v>0){if(!top||v>top.e+0.01)top={kg:x[0],r:x[1],e:Math.round(v*10)/10,d:h.d};}});});if(top&&ASX[id]===1)top.as=1;
    if(bad&&!top){delete B[id];chg=true;return;}
    if(top&&(bad||!b||top.e>b.e+0.01)){top.n=(b&&b.n)||nm[id]||id;B[id]=top;chg=true;}});
  if(chg)sput("best",B);}
/* récord de un asistido calculado antes (al revés): se saca otra vez del historial */
function asFix(){var B=getDoc("best",{});if(asKg()&&Object.keys(ASX).some(function(id){return B[id]&&!B[id].as;}))fixBest(null);}
function allEx(G){var out=[],seen={};G=G||GD;applyAlt();
  var P=(sget("cfg")||{}).sw,D=collectDays(),W=Object.keys(D).map(function(x){return D[x].sw;}).filter(Boolean);
  GK.forEach(function(k){(G[k]?G[k].ex:[]).forEach(function(e){var b=e._base||e,L=[e,b,b.alt];
    swTodos(P,W,exId(b)).forEach(function(nid){var n=swEj(nid);if(n){var r=swRutEx(swHid(n));L.push(r||{id:swHid(n),n:n.n});}});
    L.forEach(function(x){if(!x)return;var id=exId(x);if(seen[id])return;seen[id]=1;out.push({id:id,n:x.n,k:k});});});});return out;}
function metVal(h,m){return m==="top"?h.top[0]:m==="e1"?h.e1:m==="vol"?h.vol:h.reps;}
function fmtD(dt){var d=fromIso(dt);return d.getDate()+" "+MES3[d.getMonth()];}
function goStats(id){exStat=id;try{localStorage.setItem("pvm:exstat",id);}catch(e){}setPgSeg("ej");show("progreso");var c=$("pgex");if(c)c.scrollIntoView({block:"start"});}
/* ===== días cumplidos por semana, mes y año ===== */
var diasAll=false,diasSeg="sem";try{diasSeg=localStorage.getItem("pvm:diasseg")||"sem";}catch(e){}
var MESL=["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
function gymOk(d){var tot=planTotal(d);return tot>0&&doneSets(d)*2>=tot;}
/* dieta cumplida: todas las comidas menos una (4 de 5 en el plan 1, 3 de 4 en el plan 2) */
function dietOk(d){var m=mealsDone(d);return m.n>=m.of-1&&!DV(d).arm;}   /* sin dieta armada todavía no se cuenta como cumplida */
function dayStat(d){var k=KEYS[d.getDay()],gd=ddiff(d,TODAY)>0?!!planKey(d)||modeOf(d)==="sup"&&false:planTotal(d)>0||(modeOf(d)!=="sup"&&!!planKey(d)),isT=sameDay(d,TODAY),fut=ddiff(d,TODAY)>0,pre=ddiff(d,START)<0;
  var go=!fut&&!pre&&gd&&gymOk(d),fo=!fut&&!pre&&dietOk(d),pz=!pre&&!fut?pzOf(d):null;
  /* modo viaje (viaje.js): con la mitad de la rutina de viaje el día es verde aunque no haya dieta; sin ella es pausa */
  if(pz&&pz.vj){gd=vjDia(d);go=gd&&vjOk(d);return {gd:gd,go:go,fo:fo,both:go,fut:fut,pre:pre,isT:isT,cl:false,pz:go?null:pz,vj:1};}
  /* sin gym (bienvenida): el entreno del día es su deporte; fuera de sus días es descanso */
  if(NOGYM&&!planKey(d)&&!pre){var ng=ngDia(d);gd=ng.plan;go=!fut&&ng.ok;}
  if(fut&&!pre&&typeof vjRango==="function"&&vjRango(d))gd=vjDia(d);
  if(fut&&pzMia(d))gd=false;
  return {gd:gd,go:go,fo:fo,both:fo&&(gd&&d.getDay()!==0?go:true),fut:fut,pre:pre,isT:isT,cl:!pre&&gymClosed(d),pz:pz};}
function dcell(d,num){
  var st=dayStat(d);if(st.pre)return '<i class="dc pre" aria-hidden="true"></i>';
  if(st.pz&&!st.go&&!st.fo)return '<i class="dc pz'+(st.isT?' tod':'')+'" data-d="'+iso(d)+'" tabindex="0" role="img" aria-label="'+DAYS[d.getDay()].n+' '+d.getDate()+' '+MES3[d.getMonth()]+': pausa por '+st.pz.t.toLowerCase()+', no cuenta'+(st.pz.med?'; medicamento tomado':'')+'">'+(num?'<span>'+d.getDate()+'</span>':'')+'</i>';
  var kind=st.fut?"fut":st.both?"both":st.go?"gym":st.fo?"diet":"none";
  var cls="dc "+kind+(st.isT?" tod":"")+(st.gd?"":" rest"),lbl=DAYS[d.getDay()].n+" "+d.getDate()+" "+MES3[d.getMonth()]+": ";
  lbl+=st.fut?"todavía no llega":st.both?(st.gd&&st.go?GYT.toLowerCase()+" y dieta cumplidos":(st.cl?"dieta cumplida, gym cerrado":"dieta cumplida, día de descanso")):(st.gd?(st.go?GYT.toLowerCase()+" cumplido":"sin "+GYT.toLowerCase())+", ":(st.cl?"gym cerrado, ":"descanso, "))+(st.fo?"dieta cumplida":"sin dieta");
  var inner=num?'<span>'+d.getDate()+'</span>'+(st.both||st.fut?'':'<u><b class="g'+(st.go?' on':'')+'"></b><b class="f'+(st.fo?' on':'')+'"></b></u>'):'';
  return '<i class="'+cls+'" data-d="'+iso(d)+'" tabindex="'+(st.fut?'-1':'0')+'" role="img" aria-label="'+lbl+'">'+inner+'</i>';
}
function dcount(from,to){var c={g:0,gp:0,f:0,fp:0,b:0,bp:0};for(var d=from;ddiff(d,to)<=0;d=addD(d,1)){var st=dayStat(d);if(st.pre||st.fut||st.pz)continue;var cnt=!st.isT;if(st.gd&&(cnt||st.go))c.gp++;if(st.go)c.g++;if(cnt||st.fo)c.fp++;if(st.fo)c.f++;if(cnt||st.both)c.bp++;if(st.both)c.b++;}return c;}
function pct(a,b){return b?Math.round(a/b*100):0;}
function dsum(c){return '<div class="dsum"><div><span>'+GYT+'</span><i><b class="g" style="width:'+pct(c.g,c.gp)+'%"></b></i><em>'+c.g+'/'+c.gp+'</em></div><div><span>Dieta</span><i><b class="f" style="width:'+pct(c.f,c.fp)+'%"></b></i><em>'+c.f+'/'+c.fp+'</em></div></div>';}
function dstreaks(){var cur=0,best=0,run=0,started=false;
  for(var d=day0(TODAY);ddiff(d,START)>=0;d=addD(d,-1)){var st=dayStat(d);if(st.pz||st.isT&&!st.both)continue;if(st.both){if(!started)cur++;}else started=true;}
  for(var d2=day0(START);ddiff(d2,TODAY)<=0;d2=addD(d2,1)){var s2=dayStat(d2);if(s2.pz)continue;if(s2.both){run++;if(run>best)best=run;}else if(!s2.isT)run=0;}
  return {cur:cur,best:best};}
/* burbuja con lo que se hizo ese día */
function dtipHTML(d){
  var st=dayStat(d),k=planKey(d)||KEYS[d.getDay()],dd=dayDoc(d),g=GDat(d)[k],tot=planTotal(d),ds=doneSets(d),m=mealsDone(d);
  var h='<b class="tt">'+DAYS[d.getDay()].n+' '+d.getDate()+' '+MES3[d.getMonth()]+'</b>';
  if(st.fut)return h+'<p>Todavía no llega.</p>';
  if(st.pz)h+='<p class="tp"><i></i>Pausa: '+esc(st.pz.t.toLowerCase())+' ('+pzTx(st.pz)+'). No cuenta en contra.</p>';
  if(g&&tot){h+='<p class="tg'+(st.go?' ok':'')+'"><i></i>'+esc(g.t)+' · '+ds+'/'+tot+' series'+(dd.ss&&dd.se?' · '+dur((dd.se-dd.ss)/60000):'')+'</p>';
    var names={};allEx(GDat(d)).forEach(function(x){names[x.id]=x.n;});
    var done=Object.keys(dd.s).filter(function(id){return (dd.s[id]||[]).some(rowDone);}).map(function(id){
      var rows=dd.s[id].filter(rowDone),top=asCon(rows.map(function(r){return asSet(id,r);})).reduce(function(a,r){return r[0]>a[0]?r:a;});
      return '<li>'+esc((names[id]||id).split(/ \(|,/)[0])+'<span>'+rows.length+'×'+(top[0]?' · '+kgs(top[0])+' lb':'')+'</span></li>';});
    h+=done.length?'<ul>'+done.join("")+'</ul>':'<p class="mu">No marcaste series.</p>';}
  else h+='<p class="tg rest"><i></i>'+(gymClosed(d)?'Gym cerrado':'Descanso')+'</p>';
  h+='<p class="tf'+(st.fo?' ok':'')+'"><i></i>Comidas '+m.n+'/'+m.of+(dd.m&&dd.m.cre?' · creatina':'')+(cafN(dd)?' · '+cafN(dd)+' café'+(cafN(dd)>1?'s':''):'')+(medOn(d,dd)?' · medicamento':'')+tmDiaTx(dd)+'</p>';
  return h;
}
function dtipShow(el){var t=$("dtip");if(!t){t=document.createElement("div");t.id="dtip";t.setAttribute("role","tooltip");document.body.appendChild(t);}
  t.innerHTML=dtipHTML(fromIso(el.dataset.d));t.hidden=false;
  var r=el.getBoundingClientRect(),w=t.offsetWidth,hh=t.offsetHeight,x=Math.min(Math.max(8,r.left+r.width/2-w/2),innerWidth-w-8),y=r.top-hh-8;
  if(y<8)y=r.bottom+8;t.style.left=x+"px";t.style.top=y+"px";dtipEl=el;}
function dtipHide(){var t=$("dtip");if(t)t.hidden=true;dtipEl=null;}
var dtipEl=null;
function renderDias(){
  var box=$("pgdias");if(!box)return;collectDays();
  var h="",s0=day0(START),hd='<div class="dhead">'+["L","M","M","J","V","S","D"].map(function(x){return '<span>'+x+'</span>';}).join("")+'</div>';
  var nW=0;
  if(diasSeg==="sem"){
    for(var m=mondayOf(TODAY);ddiff(m,mondayOf(s0))>=0;m=addD(m,-7)){var e=addD(m,6),cur=sameDay(m,mondayOf(TODAY));
      /* revisión de diseño (11 dic 2026): solo las 4 semanas más recientes; el resto con "Ver todas" para no saturar */
      nW++;if(nW>2&&!diasAll)continue;
      var cells="";for(var i=0;i<7;i++)cells+=dcell(addD(m,i),true);
      h+='<div class="dblk'+(cur?' cur':'')+'"><div class="dbh"><b>'+m.getDate()+(m.getMonth()!==e.getMonth()?' '+MES3[m.getMonth()]:'')+'–'+e.getDate()+' '+MES3[e.getMonth()]+'</b>'+(cur?'<small>esta semana</small>':'')+'<strong>'+dcount(m,e).b+'<small> verdes</small></strong></div>'+dsum((function(c){if(modeOf(m)==="sup")c.gp=Math.max(2,c.g);return c;})(dcount(m,e)))+(modeOf(m)!=="full"?'<p class="dmode">Semana '+MODES[modeOf(m)].n.toLowerCase()+(modeOf(m)==="sup"?': meta de 2 sesiones':': 4 días')+'</p>':'')+(function(W){return W.pz?'<p class="dmode pzm">Pausa por '+esc(W.p.t.toLowerCase())+' ('+pzTx(W.p)+'): '+(W.pz>=7?'esta semana no cuenta':W.pz+(W.pz===1?' día no cuenta':' días no cuentan'))+'</p>':'';})(wkGoal(m))+hd+'<div class="dgrid big">'+cells+'</div></div>';}
  }else if(diasSeg==="mes"){
    for(var mo=new Date(TODAY.getFullYear(),TODAY.getMonth(),1);ddiff(mo,new Date(s0.getFullYear(),s0.getMonth(),1))>=0;mo=new Date(mo.getFullYear(),mo.getMonth()-1,1)){
      var last=new Date(mo.getFullYear(),mo.getMonth()+1,0),f0=ddiff(mo,mondayOf(s0))<0?mondayOf(s0):mo,pad0=(f0.getDay()+6)%7,cells="";
      for(var i=0;i<pad0;i++)cells+='<i class="dc pre" aria-hidden="true"></i>';
      for(var d=f0;ddiff(d,last)<=0;d=addD(d,1))cells+=dcell(d,true);
      h+='<div class="dblk"><div class="dbh"><b>'+MESL[mo.getMonth()]+' '+mo.getFullYear()+'</b><strong>'+dcount(mo,last).b+'<small> verdes</small></strong></div>'+dsum(dcount(mo,last))+''+hd+'<div class="dgrid">'+cells+'</div></div>';}
  }else{
    for(var y=TODAY.getFullYear();y>=s0.getFullYear();y--){var ms="";
      for(var mi=0;mi<12;mi++){var mo=new Date(y,mi,1),last=new Date(y,mi+1,0),pad0=(mo.getDay()+6)%7,cells="";
        for(var i=0;i<pad0;i++)cells+='<i class="dc pre" aria-hidden="true"></i>';
        for(var d=mo;ddiff(d,last)<=0;d=addD(d,1))cells+=ddiff(d,s0)<0?'<i class="dc old" aria-hidden="true"></i>':dcell(d,false);
        var c=dcount(mo,last),act=ddiff(last,s0)>=0&&ddiff(mo,TODAY)<=0;ms+='<div class="dmini'+(act?'':' off')+'"><span>'+MES3[mi]+(act?' <b>'+c.b+'</b>':'')+'</span><div class="dhead sm">'+["L","M","M","J","V","S","D"].map(function(x){return '<span>'+x+'</span>';}).join("")+'</div><div class="dgrid sm">'+cells+'</div></div>';}
      h+='<div class="dblk"><div class="dbh"><b>'+y+'</b><strong>'+dcount(new Date(y,0,1),new Date(y,11,31)).b+'<small> verdes</small></strong></div>'+dsum(dcount(new Date(y,0,1),new Date(y,11,31)))+'<div class="dyear">'+ms+'</div></div>';}
  }
  var S2=dstreaks(),mc=dcount(new Date(TODAY.getFullYear(),TODAY.getMonth(),1),TODAY);
  box.innerHTML=rsRachaHTML(S2,mc)+
    '<div class="dleg"><span><i class="kb"></i>'+GYT+' y dieta</span><span><i class="kg"></i>Solo '+GYT.toLowerCase()+'</span><span><i class="kf"></i>Solo dieta</span><span><i class="kn"></i>Ninguno</span>'+(pzTodas().length?'<span><i class="kp"></i>Pausa</span>':'')+'</div>'+
    '<div class="seg" role="group" aria-label="Agrupar días cumplidos"><button type="button" data-ds="sem" aria-pressed="'+(diasSeg==="sem")+'">Por semana</button><button type="button" data-ds="mes" aria-pressed="'+(diasSeg==="mes")+'">Por mes</button><button type="button" data-ds="ano" aria-pressed="'+(diasSeg==="ano")+'">Por año</button></div>'+
    '<div class="dwrap">'+h+'</div>'+
    (diasSeg==="sem"&&nW>2?'<button type="button" class="btn ghost sm dall" data-dall>'+(diasAll?'Ver menos':'Ver las '+nW+' semanas')+'</button>':'')+
    more("dias","¿Cómo se cuenta?",NOGYM?'<p class="small muted">Un día queda en verde cuando haces el deporte que te tocaba y cumples la dieta. En tus días libres basta la dieta. La dieta cuenta si marcaste todas las comidas menos una. Hoy se pinta en cuanto lo cumplas.</p>':'<p class="small muted">Un día queda en verde cuando cumples gym y dieta (en tus días de descanso, solo dieta). El gym cuenta si marcaste al menos la mitad de las series; la dieta, si marcaste todas las comidas menos una'+(PF.BV?'':' (3 de 4; antes del 13 dic, 4 de 5)')+'. Hoy se pinta en cuanto lo cumplas.'+(PAUSAS.length?' Los días de pausa (rayados) no cuentan ni a favor ni en contra: la racha sigue donde la dejaste.':'')+'</p>');
}
/* Fuerza visual (19 dic 2026, pedido por Marcos: "como si un niño que no entiende nada de ejercicio lo fuera a leer").
   Arriba los días y los ejercicios de ese día (uno a la vez, con el cuerpo chiquito), luego lo grande (tu mejor vez y cuánto subiste),
   las barras de cada vez y las series del día que tocas. Lo técnico (gráfica, fuerza estimada, volumen, historial) quedó plegado.
   Las piezas de dibujo están en src/fuerza.js. No cambia ningún dato. */
var fzDay=null,fzSes=null;
function renderExStats(){
  var box=$("pgex");if(!box)return;
  if(!HIST.loaded)loadHistory();
  var days=collectDays(),EX=allEx(),cnt={};
  var lastD={};
  EX.forEach(function(x){var hh=exHistory(x.id,days,"all");cnt[x.id]=hh.length;lastD[x.id]=hh.length?hh[hh.length-1].d:"";});
  if(!exStat||!cnt.hasOwnProperty(exStat)){
    var bestD="";exStat=null;
    EX.forEach(function(x){if(lastD[x.id]>bestD||(lastD[x.id]&&lastD[x.id]===bestD&&cnt[x.id]>cnt[exStat])){bestD=lastD[x.id];exStat=x.id;}});
    var ex0=GD[wsel]&&GD[wsel].ex[0];
    if(!exStat&&!ex0){box.innerHTML='<p class="empty">Cuando tengas tu rutina, aquí verás cómo sube tu fuerza en cada ejercicio.</p>';return;}   // rutina en pausa (NORUT)
    if(!exStat)exStat=exId(ex0);
  }
  var HC=exHistory(exStat,days,"c"),FX=HC.length?ogFactor(exStat,days):null;if(!HC.length)exGym="eq";
  var H=exHistory(exStat,days,exGym),cur=EX.filter(function(x){return x.id===exStat;})[0];
  if(cur&&fzDay!==cur.k)fzDay=cur.k;
  var dks=GK.filter(function(k){return EX.some(function(x){return x.k===k;});});
  function dlab(k){var i=KEYS.indexOf(k);return DAYS[i]?DAYS[i].s:SHORT[k]||k;}
  var h='<div class="fzh"><h3>Tu fuerza</h3><span>Toca un ejercicio</span></div>';
  h+='<div class="fzdays" role="group" aria-label="Día de la rutina">'+dks.map(function(k){
    return '<button type="button" class="fzd" data-fzd="'+k+'" aria-pressed="'+(k===fzDay)+'" style="--dc:'+dcol(k)+'"><span>'+esc(dlab(k))+'</span><b>'+esc(WSHORT[k]||SHORT[k]||"")+'</b></button>';}).join("")+'</div>';
  h+='<div class="fzexs" role="group" aria-label="Ejercicio">'+EX.filter(function(x){return x.k===fzDay;}).map(function(x){
    return '<button type="button" class="fzx'+(cnt[x.id]?'':' nada')+'" data-fzx="'+esc(x.id)+'" aria-pressed="'+(x.id===exStat)+'">'+fzMini(x)+'<span>'+esc(fzCorto(x.n))+'</span><small>'+(cnt[x.id]?cnt[x.id]+(cnt[x.id]===1?' vez':' veces'):'sin anotar')+'</small></button>';}).join("")+'</div>';
  h+='<div class="fzcard">';
  h+='<div class="fzname">'+(cur?fzMini(cur):'')+'<div><b>'+esc(cur?cur.n:exStat)+'</b>'+(cur&&fzMusTx(cur)?'<span>Trabaja: '+esc(fzMusTx(cur))+'</span>':'')+'</div></div>';
  if(HC.length){h+='<div class="seg met fzgym" role="group" aria-label="Qué gym ver"><button type="button" data-exg="eq" aria-pressed="'+(exGym==="eq")+'">'+cmI("uni")+(PF.BV?'Mi gym':'Uni')+' + casa</button><button type="button" data-exg="c" aria-pressed="'+(exGym==="c")+'">'+cmI("casa")+'Solo casa</button></div>';}
  if(!H.length){
    h+='<p class="cmnote fzvacio">'+cmI("pesa")+'<span>'+(HIST.loading?'Cargando tu historial…':'Aún no lo anotas. Cuando marques series en Entreno, aquí verás cómo sube.')+'</span></p></div>';
    box.innerHTML=h;box._H=H;return;
  }
  var last=H[H.length-1],first=H[0];
  /* asistidas: si la última fue con ayuda se compara con la primera con ayuda, no con una prueba sin ayuda */
  if(ASX[exStat]===1&&last.top[0]<0)first=H.filter(function(h){return h.top[0]<0;})[0];
  var chg=first.e1>0&&first!==last?Math.round((last.e1-first.e1)/first.e1*100):null;
  if(fzSes==null||fzSes>=H.length)fzSes=H.length-1;
  h+=fzTopHTML(H,chg,first);
  if(typeof hvNivelHTML==="function")h+=hvNivelHTML(cur,H);   /* nivel de fuerza (hevy.js) */
  h+=pzRecHTML(H);
  h+='<div class="fzsec">'+cmI("barras")+'<b>Cada vez que lo hiciste</b></div>';
  h+=fzBarsHTML(H,fzSes);
  h+=fzSesHTML(H[fzSes]);
  if(typeof hvRankHTML==="function")h+=hvRankHTML(exStat,H);   /* ranking de amigos (hevy.js) */
  h+='</div>';
  /* lo técnico, plegado */
  var tec='';
  tec+='<div class="kpis"><div class="stat"><b>'+kgs(last.e1)+'</b><span>fuerza estimada (lb)</span></div><div class="stat"><b>'+fmt.format(Math.round(last.vol))+'</b><span>volumen última vez (lb)</span></div><div class="stat"><b>'+H.length+'</b><span>'+(H.length===1?'sesión':'sesiones')+'</span></div></div>';
  tec+='<div class="seg met" role="group" aria-label="Qué graficar">'+Object.keys(MET).map(function(m){return '<button type="button" data-met="'+m+'" aria-pressed="'+(m===exMet)+'">'+MET[m][0]+'</button>';}).join("")+'</div>';
  tec+='<div class="exchart" id="exchart">'+exChartSVG(H,exMet)+'<div class="tip" id="extip" hidden></div></div>';
  tec+='<p class="small muted">'+(exMet==="top"?(ASX[exStat]===1?'La ayuda va en negativo: mientras más cerca de 0, cargas más de tu peso.':'Peso de tu serie más pesada de cada vez.'):exMet==="e1"?'Fuerza estimada: el peso que podrías levantar una sola vez (peso × (1 + reps/30)). Sirve para comparar días con distintas reps.':exMet==="vol"?'Volumen: peso × repeticiones de todas las series de ese día.':'Repeticiones de todas las series de ese día.')+'</p>';
  if(HC.length)tec+='<p class="small muted ogeq">'+(FX?'Equivalencia: <b style="color:var(--fg)">'+kgs(100)+' lb en casa ≈ '+kgs(Math.round(100*FX.f))+' lb en '+GU+'</b> ('+ogFx(FX.f)+'), de comparar '+GU+' ('+fmtD(FX.u.d)+') con casa ('+fmtD(FX.c.d)+').':'Todavía no hay equivalencia casa → '+(PF.BV?'tu gym':'uni')+' para este ejercicio.')+'</p>';
  tec+='<ul class="rec fzhist">'+H.slice().reverse().map(function(x,i,A){var d=fromIso(x.d),nx=A[i-1],pb=nx?pzBetween(x.d,nx.d):null;return (pb?'<li class="pzl"><span>'+esc(pb.p.t)+'</span><span>'+pzTx(pb.p)+' · sin entrenar</span></li>':'')+'<li><span>'+fmtD(x.d)+'<small>'+DAYS[d.getDay()].n+'</small></span><span>'+x.sets.map(function(s){return kgs(s[0])+'×'+s[1];}).join(" · ")+'<small>1RM '+kgs(x.e1)+' · vol '+fmt.format(Math.round(x.vol))+'</small></span></li>';}).join("")+'</ul>';
  h+=more("fztec",cmI("libro")+'Ver gráfica y todos los datos',tec,"fzmas");
  h+=ogEqList(days);
  box.innerHTML=h;
  box._H=H;
}
var exGym="eq";
/* después de una pausa: cuánto llevas recuperado contra la última sesión de antes (1RM estimado) */
function pzRecHTML(H){var out='';pzTodas().forEach(function(p){var pre=H.filter(function(x){return x.d<p.i;}),post=H.filter(function(x){return x.d>p.f;});if(!pre.length||!post.length)return;
  var a=pre[pre.length-1],b=post[post.length-1],pc=a.e1>0?Math.round(b.e1/a.e1*100):null;if(pc==null)return;
  out='<p class="small pzrec">Después de '+esc(p.t.toLowerCase())+' ('+pzTx(p)+'): tu fuerza estimada está al <b>'+pc+' %</b> de tu última sesión de antes ('+kgs(b.e1)+' vs '+kgs(a.e1)+' lb, '+fmtD(a.d)+').'+(pc>=100?' Ya recuperaste.':' Tras 2–3 semanas sin entrenar es normal: lo que más baja es la práctica y el glucógeno, no el músculo, y suele volver en 1–3 semanas.')+'</p>';});return out;}
/* lista para enero: lo último que hiciste en casa de cada ejercicio y su equivalente en la uni */
function ogEqList(days){
  var rows=[];allEx().forEach(function(x){var C=exHistory(x.id,days,"c");if(!C.length)return;var lc=C[C.length-1],F=ogFactor(x.id,days);
    rows.push('<li><span>'+esc(x.n.split(" (")[0])+'<small>casa '+fmtD(lc.d)+': '+kgs(lc.top[0])+' lb × '+lc.top[1]+'</small></span><span>'+(F?'<b>≈'+kgs(ogRound(lc.top[0]*F.f))+' lb</b><small>'+ogFx(F.f)+'</small>':'<small>sin equivalencia aún</small>')+'</span></li>');});
  if(!rows.length)return '';
  return '<details class="hist ogeql"><summary class="small" style="cursor:pointer;color:var(--muted)">Equivalencias casa → '+(PF.BV?'tu gym':'uni')+' ('+rows.length+')</summary><p class="small muted">Lo último que hiciste en casa y cuánto sería en '+GU+'. Al regresar, Entreno te sugiere solo ese peso en la primera sesión.</p><ul class="rec">'+rows.join("")+'</ul></details>';}
function niceStep(r,whole){var raw=r/4,p=Math.pow(10,Math.floor(Math.log10(raw||1))),c=whole?[1,2,5,10]:[1,2,2.5,5,10],st=10*p;for(var i=0;i<c.length;i++){if(c[i]*p>=raw){st=c[i]*p;break;}}return whole?Math.max(1,Math.round(st)):st;}
function exChartSVG(H,m){
  var Wd=Math.max(300,Math.min(720,Math.round(($("pgex").clientWidth||360)-34))),Hd=210,L=40,R=16,Tp=22,Bt=24;
  var vals=H.map(function(h){return metVal(h,m);}),mn=Math.min.apply(null,vals),mx=Math.max.apply(null,vals);
  /* rango mínimo para que una diferencia de 1 rep o 5 lb no parezca un salto enorme */
  var minSpan=m==="reps"?Math.max(4,mx*0.2):Math.max(10,mx*0.12);
  if(mx-mn<minSpan){var mid=(mx+mn)/2;mn=mid-minSpan/2;mx=mid+minSpan/2;if(mn<0&&vals[0]>=0&&Math.min.apply(null,vals)>=0){mx-=mn;mn=0;}}
  var step=niceStep(mx-mn,true),y0=Math.min.apply(null,vals)<0?Math.floor((mn-step*0.5)/step)*step:Math.max(0,Math.floor((mn-step*0.5)/step)*step),y1=Math.ceil((mx+step*0.5)/step)*step;
  var t0=fromIso(H[0].d),t1=fromIso(H[H.length-1].d),span=Math.max(1,ddiff(t1,t0));
  function X(h){return H.length===1?(L+(Wd-L-R)/2):L+(Wd-L-R)*ddiff(fromIso(h.d),t0)/span;}
  function Y(v){return Tp+(Hd-Tp-Bt)*(1-(v-y0)/(y1-y0));}
  var s='<svg class="chart" viewBox="0 0 '+Wd+' '+Hd+'" role="img" aria-label="'+MET[m][0]+' por sesión: de '+fmt1.format(vals[0])+' a '+fmt1.format(vals[vals.length-1])+' '+MET[m][1]+'"><defs><linearGradient id="gx" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--gym)" stop-opacity=".22"/><stop offset="1" stop-color="var(--gym)" stop-opacity="0"/></linearGradient></defs><g class="grid">';
  for(var v=y0;v<=y1+1e-9;v+=step)s+='<line x1="'+L+'" x2="'+(Wd-R)+'" y1="'+Y(v).toFixed(1)+'" y2="'+Y(v).toFixed(1)+'"/>';
  s+='</g>';
  /* franja de pausas (finales) para que la baja al volver tenga contexto */
  pzTodas().forEach(function(p){var a=fromIso(p.i),b=addD(fromIso(p.f),1);if(H.length<2||ddiff(b,t0)<=0||ddiff(a,t1)>=0)return;
    var xa=Math.max(L,L+(Wd-L-R)*ddiff(a,t0)/span),xb=Math.min(Wd-R,L+(Wd-L-R)*ddiff(b,t0)/span);if(xb-xa<2)return;
    s+='<g class="pzb"><rect x="'+xa.toFixed(1)+'" y="'+Tp+'" width="'+(xb-xa).toFixed(1)+'" height="'+(Hd-Tp-Bt)+'"/><text x="'+((xa+xb)/2).toFixed(1)+'" y="'+(Tp+11)+'" text-anchor="middle">'+esc(p.t)+'</text></g>';});
  s+='<g class="ax">';
  for(v=y0;v<=y1+1e-9;v+=step)s+='<text x="'+(L-6)+'" y="'+(Y(v)+3.5).toFixed(1)+'" text-anchor="end">'+fmt.format(Math.round(v*10)/10)+'</text>';
  s+='<text x="'+(L-6)+'" y="'+(Tp-9)+'" text-anchor="end">'+MET[m][1]+'</text>';
  var xt=H.length===1?[H[0]]:H.length===2?[H[0],H[1]]:[H[0],H[Math.floor((H.length-1)/2)],H[H.length-1]];
  xt.forEach(function(h,i){s+='<text x="'+X(h).toFixed(1)+'" y="'+(Hd-7)+'" text-anchor="'+(H.length>1&&i===0?'start':H.length>1&&i===xt.length-1?'end':'middle')+'">'+fmtD(h.d)+'</text>';});
  s+='</g>';
  var pts=H.map(function(h){return [X(h),Y(metVal(h,m))];});
  if(pts.length>1){s+='<path class="area" style="fill:url(#gx)" d="M'+pts.map(function(p){return p[0].toFixed(1)+","+p[1].toFixed(1);}).join(" L")+" L"+pts[pts.length-1][0].toFixed(1)+","+(Hd-Bt)+" L"+pts[0][0].toFixed(1)+","+(Hd-Bt)+'Z"/><path class="line" d="M'+pts.map(function(p){return p[0].toFixed(1)+","+p[1].toFixed(1);}).join(" L")+'"/>';}
  s+='<line class="cross" id="excross" x1="0" x2="0" y1="'+Tp+'" y2="'+(Hd-Bt)+'" style="display:none"/>';
  var bi=0;vals.forEach(function(v,i){if(v>vals[bi])bi=i;});
  pts.forEach(function(p,i){s+='<circle class="pt'+(i===pts.length-1?' last':'')+(H[i].og?' og':'')+'" data-i="'+i+'" cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="4.5"/>';});
  function lab(i){var h=H[i],t=m==="top"?kgs(h.top[0])+'×'+h.top[1]:m==="reps"?h.reps+' reps':fmt.format(Math.round(metVal(h,m)))+' lb';var x=Math.min(Math.max(pts[i][0],L+24),Wd-R-24);return '<text class="lbl" x="'+x.toFixed(1)+'" y="'+(pts[i][1]-11).toFixed(1)+'" text-anchor="middle">'+t+'</text>';}
  s+=lab(pts.length-1);if(vals[bi]>vals[vals.length-1])s+=lab(bi);
  s+='<rect class="hit" x="'+L+'" y="0" width="'+(Wd-L-R)+'" height="'+Hd+'" fill="transparent"/>';
  return s+'</svg>';
}
/* gráficas interactivas: tocar o arrastrar el dedo encima muestra el punto más cercano */
function chTip(wrap,ev,fill){
  var svg=wrap.querySelector("svg");if(!svg)return;var r=svg.getBoundingClientRect(),vb=svg.viewBox.baseVal,sc=r.width/vb.width,px=(ev.clientX-r.left)/sc;
  var cs=svg.querySelectorAll(".pt"),bi=-1,bd=1e9;cs.forEach(function(c,i){var d=Math.abs(+c.getAttribute("cx")-px);if(d<bd){bd=d;bi=i;}});if(bi<0)return;
  var c=cs[bi],cx=+c.getAttribute("cx"),cy=+c.getAttribute("cy");
  cs.forEach(function(x,i){x.classList.toggle("on",i===bi);});
  var cr=wrap.querySelector(".cross");if(cr){cr.setAttribute("x1",cx);cr.setAttribute("x2",cx);cr.style.display="";}
  var t=wrap.querySelector(".tip");if(!t)return;
  if(wrap._bi!==bi&&ev.pointerType!=="mouse"&&navigator.vibrate)try{navigator.vibrate(5);}catch(e){}
  wrap._bi=bi;t.innerHTML=fill(+c.dataset.i);t.hidden=false;
  var w=wrap.clientWidth,tw=t.offsetWidth,left=Math.min(Math.max(cx*sc,tw/2+4),w-tw/2-4);
  t.style.left=left+"px";t.style.top=Math.max(cy*sc-12,t.offsetHeight+4)+"px";
}
function chHide(wrap){if(!wrap)return;var t=wrap.querySelector(".tip");if(t)t.hidden=true;var cr=wrap.querySelector(".cross");if(cr)cr.style.display="none";wrap.querySelectorAll(".pt.on").forEach(function(x){x.classList.remove("on");});wrap._bi=-1;}
/* un dedo: tocar muestra el dato; arrastrar de lado recorre los puntos (el scroll vertical sigue funcionando) */
function chBind(box,sel,fill){var down=false;
  box.addEventListener("pointerdown",function(e){var w=e.target.closest(sel);if(!w)return;down=true;chTip(w,e,fill);});
  box.addEventListener("pointermove",function(e){var w=e.target.closest(sel);if(!w)return;if(down||e.pointerType==="mouse")chTip(w,e,fill);});
  ["pointerup","pointercancel"].forEach(function(n){box.addEventListener(n,function(){down=false;});});
  box.addEventListener("pointerleave",function(e){down=false;if(e.pointerType==="mouse")chHide(box.querySelector(sel));});
}
document.addEventListener("pointerdown",function(e){document.querySelectorAll(".exchart").forEach(function(w){if(!w.contains(e.target))chHide(w);});});
function exTipH(i){
  var H=$("pgex")._H,h=H[i],d=fromIso(h.d);
  var ogT=h.og&&h.raw?'<span>En casa: '+h.raw.map(function(s){return kgs(s[0])+'×'+s[1];}).join(" · ")+(h.sets!==h.raw?' (pasado a pesos de '+GU+')':'')+'</span>':'';
  var pv=i>0?H[i-1]:null,dl=pv?Math.round(h.e1-pv.e1):null;
  return '<b>'+DAYS[d.getDay()].n+' '+fmtD(h.d)+(h.og?' · casa':'')+'</b>'+ogT+'<span>Mejor serie: '+kgs(h.top[0])+' lb × '+h.top[1]+'</span><span>'+h.sets.map(function(s){return kgs(s[0])+'×'+s[1];}).join(" · ")+'</span><span>fuerza est. '+kgs(h.e1)+' lb'+(dl?' ('+(dl>0?'+':'')+dl+')':'')+'</span>';
}
$("pgex").addEventListener("change",function(e){if(e.target.id==="exsel"){exStat=e.target.value;try{localStorage.setItem("pvm:exstat",exStat);}catch(er){}renderExStats();}});
$("pgex").addEventListener("click",function(e){
  /* Fuerza visual: día, ejercicio y barra de cada vez */
  var fd=e.target.closest("[data-fzd]");if(fd){var k=fd.dataset.fzd,L=allEx().filter(function(x){return x.k===k;}),D=collectDays(),pick=null;
    L.some(function(x){if(exHistory(x.id,D,"all").length){pick=x;return true;}return false;});pick=pick||L[0];
    if(pick){fzDay=k;exStat=pick.id;fzSes=null;try{localStorage.setItem("pvm:exstat",exStat);}catch(er){}renderExStats();}return;}
  var fx=e.target.closest("[data-fzx]");if(fx){exStat=fx.dataset.fzx;fzSes=null;try{localStorage.setItem("pvm:exstat",exStat);}catch(er){}renderExStats();if(typeof fx.scrollIntoView==="function"){var nb=$("pgex").querySelector('[data-fzx="'+exStat+'"]');if(nb&&nb.scrollIntoView)nb.scrollIntoView({block:"nearest",inline:"center",behavior:"smooth"});}return;}
  var fs=e.target.closest("[data-fzs]");if(fs){fzSes=+fs.dataset.fzs;var bx=$("pgex");bx.querySelectorAll("[data-fzs]").forEach(function(b){b.setAttribute("aria-pressed",b===fs);});var o=bx.querySelector(".fzses");if(o&&bx._H)o.outerHTML=fzSesHTML(bx._H[fzSes]);return;}
  var gb=e.target.closest("[data-exg]");if(gb){exGym=gb.dataset.exg;renderExStats();return;}var b=e.target.closest("[data-met]");if(b){exMet=b.dataset.met;try{localStorage.setItem("pvm:exmet",exMet);}catch(er){}renderExStats();return;}});
chBind($("pgex"),"#exchart",exTipH);
$("pgrec").addEventListener("click",function(e){if(e.target.closest("[data-recall]")){recAll=!recAll;renderProgreso();return;}var b=e.target.closest("[data-exs]");if(b){exStat=b.dataset.exs;try{localStorage.setItem("pvm:exstat",exStat);}catch(er){}renderExStats();$("pgex").scrollIntoView({block:"start",behavior:"smooth"});}});
/* horizonte de la gráfica de peso (15 dic 2026, Marcos quería ver la proyección al siguiente año): 0 = hasta hoy, o días hacia adelante */
var WHZ=(function(){try{var v=+localStorage.getItem("pvmui:whz");return [0,90,365].indexOf(v)>=0?v:0;}catch(e){return 0;}})();
function chartSVG(E,tr){
  var Wd=Math.max(300,Math.min(720,Math.round(($("pgw").clientWidth||360)-34))),Hd=Math.round(Math.min(240,Math.max(190,Wd*0.55))),L=30,R=12,Tp=14,Bt=24;
  E=E.map(function(x){return {d:x.d,kg:toU(x.kg),s:x.s};}).sort(function(a,b){return a.d-b.d;});var BU=BASEKG?toU(BASEKG):null,UN=bwU(),M0=WBAND?WBAND[0]:0,M1=WBAND?WBAND[1]:0;
  var x0=START,lastD=E.length?E[E.length-1].d:TODAY,x1=addD(lastD>TODAY?lastD:TODAY,WHZ||14);
  if(E.length&&E[0].d<x0)x0=E[0].d;
  var span=Math.max(14,ddiff(x1,x0));
  var anchor=null;E.forEach(function(x){if(!anchor&&x.d>=START)anchor=x;});
  var a0=anchor?anchor.kg:BU!=null?BU:E.length?E[0].kg:70,ad=anchor?anchor.d:START;
  function g(d,r){return a0+toU(r)*ddiff(d,ad)/7;}
  var ys=E.map(function(x){return x.kg;}).concat(WBAND?[a0,g(x1,M1),g(x0,M0)]:[a0]);
  var y0=Math.floor(Math.min.apply(null,ys)-0.6),y1=Math.ceil(Math.max.apply(null,ys)+0.6);
  function X(d){return L+(Wd-L-R)*ddiff(d,x0)/span;}
  function Y(v){return Tp+(Hd-Tp-Bt)*(1-(v-y0)/(y1-y0));}
  var s='<svg class="chart" viewBox="0 0 '+Wd+' '+Hd+'" role="img" aria-label="Gráfica de peso con la franja de la meta"><defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--gym)" stop-opacity=".28"/><stop offset="1" stop-color="var(--gym)" stop-opacity="0"/></linearGradient></defs><g class="grid">';
  var step=(y1-y0)>14?5:(y1-y0)>6?2:1;if(step===5){y0=Math.floor(y0/5)*5;}
  for(var v=y0;v<=y1;v+=step)s+='<line x1="'+L+'" x2="'+(Wd-R)+'" y1="'+Y(v).toFixed(1)+'" y2="'+Y(v).toFixed(1)+'"/>';
  s+='</g><g class="ax">';
  for(v=y0;v<=y1;v+=step)s+='<text x="'+(L-6)+'" y="'+(Y(v)+3.5).toFixed(1)+'" text-anchor="end">'+v+'</text>';
  if(span>200){var nt=Wd<420?4:6,mstep=Math.max(1,Math.ceil(span/30.4/nt));
    for(var md=new Date(x0.getFullYear(),x0.getMonth()+1,1);md<=x1;md=new Date(md.getFullYear(),md.getMonth()+mstep,1)){var xx=X(md);if(xx<L+14||xx>Wd-R-14)continue;s+='<text x="'+xx.toFixed(1)+'" y="'+(Hd-8)+'" text-anchor="middle">'+MES3[md.getMonth()]+(md.getMonth()===0||mstep>=3?' '+String(md.getFullYear()).slice(2):'')+'</text>';}}
  else{var tickStep=span>120?30:span>50?14:7;if(Wd<420&&tickStep===7&&span>21)tickStep=14;
  for(var i=0;i<=span;i+=tickStep){var d=addD(x0,i);s+='<text x="'+X(d).toFixed(1)+'" y="'+(Hd-8)+'" text-anchor="middle">'+d.getDate()+' '+MES3[d.getMonth()]+'</text>';}}
  if(WHZ){var tx=X(TODAY);s+='<line class="today" x1="'+tx.toFixed(1)+'" x2="'+tx.toFixed(1)+'" y1="'+Tp+'" y2="'+(Hd-Bt)+'"/>';}
  s+='</g>';
  if(WBAND)s+='<polygon class="band" points="'+[[ad,M0],[x1,M0]].map(function(p){return X(p[0]).toFixed(1)+","+Y(g(p[0],p[1])).toFixed(1);}).join(" ")+' '+[[x1,M1],[ad,M1]].map(function(p){return X(p[0]).toFixed(1)+","+Y(g(p[0],p[1])).toFixed(1);}).join(" ")+'"/>';
  if(WBAND)s+='<line class="goal" x1="'+X(ad).toFixed(1)+'" y1="'+Y(a0).toFixed(1)+'" x2="'+X(x1).toFixed(1)+'" y2="'+Y(g(x1,(M0+M1)/2)).toFixed(1)+'"/>';

  if(E.length){
    var pts=E.map(function(x){return [X(x.d),Y(x.kg)];});
    if(pts.length>1)s+='<path class="area" d="M'+pts.map(function(p){return p[0].toFixed(1)+","+p[1].toFixed(1);}).join(" L")+" L"+pts[pts.length-1][0].toFixed(1)+","+(Hd-Bt)+" L"+pts[0][0].toFixed(1)+","+(Hd-Bt)+'Z"/><path class="line" d="M'+pts.map(function(p){return p[0].toFixed(1)+","+p[1].toFixed(1);}).join(" L")+'"/>';
    s+='<line class="cross" x1="0" x2="0" y1="'+Tp+'" y2="'+(Hd-Bt)+'" style="display:none"/>';
    pts.forEach(function(p,i){s+='<circle class="pt'+(i===pts.length-1?' last':'')+'" data-i="'+i+'" cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="'+(i===pts.length-1?5:3.5)+'"/>';});
    WCH={E:E,g:g,ad:ad,UN:UN};
    var lp=pts[pts.length-1];if(!WHZ)s+='<text class="lbl" x="'+Math.min(lp[0],Wd-R-40).toFixed(1)+'" y="'+(lp[1]-10).toFixed(1)+'" text-anchor="middle">'+kgs(Math.round(E[E.length-1].kg*10)/10)+' '+UN+'</text>';
  }else if(BU!=null){
    s+='<circle class="base" cx="'+X(START).toFixed(1)+'" cy="'+Y(BU).toFixed(1)+'" r="4"/><text class="lbl" x="'+(X(START)+8).toFixed(1)+'" y="'+(Y(BU)-8).toFixed(1)+'">'+kgs(Math.round(BU*10)/10)+' '+UN+' (Tanita)</text>';
  }
  return s+'<rect class="hit" x="'+L+'" y="0" width="'+(Wd-L-R)+'" height="'+Hd+'" fill="transparent"/></svg>';
}
var WCH=null;
function wTipH(i){var C=WCH;if(!C)return '';var x=C.E[i],d=x.d,pv=i>0?C.E[i-1]:null,dl=pv?Math.round((x.kg-pv.kg)*10)/10:null;
  var h='<b>'+DAYS[d.getDay()].n+' '+d.getDate()+' '+MES3[d.getMonth()]+'</b><span>'+kgs(Math.round(x.kg*10)/10)+' '+C.UN+(dl?' ('+(dl>0?'+':'')+kgs(dl)+')':'')+'</span>';
  if(WBAND&&ddiff(d,C.ad)>=0)h+='<span>meta ese día: '+kgs(Math.round(C.g(d,WMETA[0])*10)/10)+'–'+kgs(Math.round(C.g(d,WMETA[1])*10)/10)+'</span>';
  return h;}
chBind($("pgw"),"#wchart",wTipH);
$("pgw").addEventListener("click",function(e){var b=e.target.closest("[data-whz]");if(!b)return;WHZ=+b.dataset.whz;try{localStorage.setItem("pvmui:whz",String(WHZ));}catch(er){}renderProgreso();});
$("pgw").addEventListener("submit",function(e){e.preventDefault();var v=parseFloat(($("wi").value||"").replace(",","."));if(!bwOk(v)){toast("Escribe tu peso en "+bwName()+", por ejemplo "+bwEx());return;}addWeight(iso(TODAY),fromU(v));renderProgreso();toast("Peso guardado: "+kgs(v)+" "+bwU());});
$("pgw").addEventListener("click",function(e){var u=e.target.closest("[data-u]");if(u){var C=sget("cfg")||{};if(C.bw!==u.dataset.u){C.bw=u.dataset.u;sput("cfg",C);renderProgreso();}return;}var b=e.target.closest("[data-delw]");if(!b)return;var W=getDoc("weights",{e:[]});W.e=W.e.filter(function(r){return r[0]!==b.dataset.delw;});if(!W.dl)W.dl={};W.dl[b.dataset.delw]=Date.now();sput("weights",W);renderProgreso();});

/* ================= respaldo (app instalable) ================= */
function allDocs(){var out={};try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf("pvm:")===0){var kk=k.slice(4);if(DOCRE.test(kk)){var v=lsGet(kk);if(v)out[kk]=v;}}}}catch(e){}return out;}
function bkLast(){try{return +localStorage.getItem("pvmbk:last")||0;}catch(e){return 0;}}
function renderBackup(){if(view==="ajustes")renderAjustes();}
function renderBackupCard(){var el=$("pgbk");if(!el)return;
  var L=bkLast(),n=Object.keys(allDocs()).filter(function(k){return k.indexOf("d-")===0;}).length,old=!L||Date.now()-L>7*864e5;
  el.innerHTML='<div class="sec-h"><h3 style="font-size:1.05rem">Respaldo</h3><span class="r eyebrow">'+n+' días guardados</span></div><p class="small muted">Guarda uno cada semana en Archivos o iCloud, por si cambias de celular. '+(ctOn()?'Las fotos no van ni aquí ni en tu cuenta: guarda las que quieras en tu galería.':'Las fotos van por la sincronización.')+'</p>'+
    (old?'<p class="note">'+(L?'Tu último respaldo fue el '+new Date(L).getDate()+' '+MES3[new Date(L).getMonth()]+'. Ya toca otro.':'Todavía no tienes respaldo.')+'</p>':'<p class="small" style="color:var(--ok)">Último respaldo: '+new Date(L).getDate()+' '+MES3[new Date(L).getMonth()]+'</p>')+
    '<div class="gbtns"><button class="btn pri" type="button" data-bk="exp">Guardar respaldo</button><label class="btn ghost" style="cursor:pointer">Cargar respaldo<input type="file" accept=".json,application/json" id="bkin" hidden></label></div>'+'';}
function bkExport(){var D={app:"plan-volumen",v:1,at:new Date().toISOString(),docs:allDocs()},txt=JSON.stringify(D),nm="plan-volumen-respaldo-"+iso(TODAY)+".json";
  var done=function(){try{localStorage.setItem("pvmbk:last",String(Date.now()));}catch(e){}renderBackup();toast("Respaldo listo");};
  try{var f=new File([txt],nm,{type:"application/json"});if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:"Respaldo Plan de Volumen"}).then(done,function(){});return;}}catch(e){}
  var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([txt],{type:"application/json"}));a.download=nm;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},2000);done();}
function bkImport(file){var r=new FileReader();r.onload=function(){var D;try{D=JSON.parse(r.result);}catch(e){toast("Ese archivo no es un respaldo de esta app");return;}
  if(!D||D.app!=="plan-volumen"||!D.docs){toast("Ese archivo no es un respaldo de esta app");return;}
  var n=0;Object.keys(D.docs).forEach(function(k){if(!DOCRE.test(k))return;var rem=D.docs[k],loc=sget(k),m=mergeDocs(k,loc,rem);if(!m)return;S.cache[k]=m;lsSet(k,m);n++;});
  toast("Respaldo cargado: "+n+" registros");renderAll();};r.readAsText(file);}
document.addEventListener("click",function(e){var b=e.target.closest("[data-bk]");if(b&&b.dataset.bk==="exp")bkExport();});
document.addEventListener("change",function(e){if(e.target.id==="bkin"&&e.target.files[0]){bkImport(e.target.files[0]);e.target.value="";}});

/* ================= sincronizar entre equipos (app instalable) =================
   Tus registros se guardan en un gist secreto de tu GitHub. Cada equipo baja la copia, la junta con la suya (mergeDocs) y sube el resultado. */
var GH={busy:0,again:0,timer:null,err:"",dec:0,tok:"",fname:"plan-volumen-sync.json",fenc:"plan-volumen-datos.cifrado.json",desc:"Plan de Volumen · sincronización (no borrar)"};
/* la clave de GitHub vive en memoria; en la Mac se guarda en el Llavero (pvSecure), en el celular en el almacenamiento de la app */
function ghGet(k){if(k==="tok")return GH.tok;try{return localStorage.getItem("pvmgh:"+k)||"";}catch(e){return "";}}
function ghSet(k,v){
  if(k==="tok"){GH.tok=v||"";GH.keyP=null;GH.keyT="";
    /* primero en el equipo; si hay Llavero (app de Mac) se pasa ahí y se borra de aquí */
    try{if(v)localStorage.setItem("pvmgh:tok",v);else localStorage.removeItem("pvmgh:tok");}catch(e){}
    if(v&&window.pvSecure&&typeof window.pvSecure.set==="function")window.pvSecure.set(v).then(function(ok){if(ok&&GH.tok===v){try{localStorage.removeItem("pvmgh:tok");}catch(e){}}},function(){});
    else if(!v&&window.pvSecure&&typeof window.pvSecure.set==="function")window.pvSecure.set("").catch(function(){});
    syncVis();return;}
  try{if(v)localStorage.setItem("pvmgh:"+k,v);else localStorage.removeItem("pvmgh:"+k);}catch(e){}}
function ghBoot(){
  var ls="";try{ls=localStorage.getItem("pvmgh:tok")||"";}catch(e){}
  GH.tok=ls;
  if(!(window.pvSecure&&typeof window.pvSecure.get==="function"))return Promise.resolve();
  return window.pvSecure.get().then(function(v){
    if(v){GH.tok=v;try{localStorage.removeItem("pvmgh:tok");}catch(e){}syncVis();return;}
    if(ls)return window.pvSecure.set(ls).then(function(ok){if(ok){try{localStorage.removeItem("pvmgh:tok");}catch(e){}}});
  }).catch(function(){});
}
function ghOn(){return PWA&&!!GH.tok;}
/* historial corto de la sincronización (solo en este equipo, sin datos ni claves) para saber qué pasó si algo falla */
function ghLogs(){try{var x=JSON.parse(localStorage.getItem("pvmgh:log")||"[]");return Array.isArray(x)?x.filter(function(r){return r&&typeof r.t==="number"&&typeof r.k==="string";}).slice(-40):[];}catch(e){return [];}}
function ghLog(k,d){var L=ghLogs();L.push({t:Date.now(),k:String(k).slice(0,20),d:d==null?"":String(d).slice(0,30)});try{localStorage.setItem("pvmgh:log",JSON.stringify(L.slice(-40)));}catch(e){}}
var GHLK={ok:"Sincronizó bien",error:"No pudo sincronizar",trabada:"Una sincronización se quedó colgada y se reinició",conectar:"Conectaste GitHub",desconectar:"Desconectaste GitHub",sinclave:"Se abrió sin clave de GitHub",persist:"Protección de datos"};
var GHLD={"cifrado":"datos cifrados con otra clave","límite":"GitHub pidió esperar","gh 401":"clave no aceptada","gh 403":"GitHub rechazó","tiempo":"tardó demasiado","red":"sin internet","sí":"activada","no":"el sistema no la dio"};
function ghLogHTML(){var L=ghLogs().slice(-12).reverse();if(!L.length)return "";
  return '<details class="src-d"><summary>Historial de sincronización</summary><ul class="small muted" style="margin:6px 0 0;padding-left:18px">'+L.map(function(r){var dt=new Date(r.t);
    return '<li>'+dt.getDate()+' '+MES3[dt.getMonth()]+' '+pad(dt.getHours())+':'+pad(dt.getMinutes())+' · '+esc(GHLK[r.k]||r.k)+(r.d?' ('+esc(GHLD[r.d]||r.d)+')':'')+'</li>';}).join("")+'</ul></details>';}
/* el iPhone puede borrar los datos de una app web cuando le falta espacio, y con ellos tu clave de GitHub.
   Pedir almacenamiento persistente lo evita en la app instalada. */
function ghPersist(){
  if(!PWA||!(navigator.storage&&navigator.storage.persist))return;
  navigator.storage.persisted().then(function(p){if(p){GH.pers=1;return;}
    return navigator.storage.persist().then(function(ok){GH.pers=ok?1:0;if(ok||ghGet("pers")!=="no")ghLog("persist",ok?"sí":"no");ghSet("pers",ok?"si":"no");});
  }).catch(function(){});
}
/* si quedan registros pero falta la clave, algo la borró: se anota para saberlo */
function ghWipeCheck(){
  if(!PWA||GH.tok)return;
  var had=false;try{had=Object.keys(allDocs()).length>0;}catch(e){}
  var L=ghLogs();if(had&&ghGet("id")&&!(L.length&&L[L.length-1].k==="sinclave"))ghLog("sinclave");
}
/* fetch con tiempo límite: en el iPhone, si la app se va a segundo plano a media sincronización, la petición
   puede quedarse colgada para siempre y la sincronización ya no vuelve a correr (15 nov 2026) */
function tFetch(u,o,ms){
  var c=window.AbortController?new AbortController():null,tm;o=o||{};if(c)o.signal=c.signal;
  return new Promise(function(ok,no){
    tm=setTimeout(function(){if(c)try{c.abort();}catch(e){}var e=new Error("tiempo");e.slow=1;no(e);},ms||30000);
    fetch(u,o).then(function(r){clearTimeout(tm);ok(r);},function(e){clearTimeout(tm);no(e);});
  });
}
function ghApi(path,method,body){
  if(!/^\/gists(\/[0-9a-f]{20,40})?(\?per_page=100(&since=\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ)?(&page=\d{1,2})?)?$/.test(path))return Promise.reject(new Error("ruta"));
  return tFetch("https://api.github.com"+path,{method:method||"GET",cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer",headers:{"Authorization":"Bearer "+GH.tok,"Accept":"application/vnd.github+json","Content-Type":"application/json"},body:body?JSON.stringify(body):undefined},method&&method!=="GET"?45000:30000)
    .then(function(r){if(!r.ok){var e=new Error("gh "+r.status);e.status=r.status;
      /* 403 también es "espera un rato" (límite de GitHub), no solo clave mala: no hay que pedir la clave otra vez por eso */
      if(r.status===429||(r.status===403&&(r.headers.get("x-ratelimit-remaining")==="0"||r.headers.get("retry-after"))))e.rl=1;
      return r.text().then(function(t){if(r.status===403&&/rate limit|abuse/i.test(t||""))e.rl=1;throw e;},function(){throw e;});}
      return r.json();});
}
/* cifrado de tus datos en GitHub: AES-GCM 256 con una llave que sale de tu clave (PBKDF2, 310 000 vueltas).
   Sin tu clave nadie puede leerlos, y si alguien los altera, la app lo detecta y no los usa. */
var ENC={salt:"plan-volumen/sync/v1",it:310000};
function ghKey(){
  if(GH.keyP&&GH.keyT===GH.tok)return GH.keyP;
  var te=new TextEncoder(),tok=GH.tok;GH.keyT=tok;
  GH.keyP=crypto.subtle.importKey("raw",te.encode(tok),"PBKDF2",false,["deriveKey"]).then(function(base){
    return crypto.subtle.deriveKey({name:"PBKDF2",salt:te.encode(ENC.salt),iterations:ENC.it,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);});
  return GH.keyP;
}
function ghSeal(docs){
  var iv=crypto.getRandomValues(new Uint8Array(12)),pt=new TextEncoder().encode(JSON.stringify({app:"plan-volumen",v:1,at:new Date().toISOString(),docs:docs}));
  return ghKey().then(function(k){return crypto.subtle.encrypt({name:"AES-GCM",iv:iv,additionalData:new TextEncoder().encode("plan-volumen")},k,pt);})
    .then(function(ct){return JSON.stringify({app:"plan-volumen",enc:"aes-256-gcm",kdf:"pbkdf2-sha256",it:ENC.it,iv:b64u(iv),ct:b64u(ct)});});
}
function ghOpen(txt){
  var E;try{E=JSON.parse(txt);}catch(e){return Promise.reject({dec:1});}
  if(!E||E.app!=="plan-volumen"||E.enc!=="aes-256-gcm"||typeof E.iv!=="string"||typeof E.ct!=="string")return Promise.reject({dec:1});
  return ghKey().then(function(k){return crypto.subtle.decrypt({name:"AES-GCM",iv:unb64u(E.iv),additionalData:new TextEncoder().encode("plan-volumen")},k,unb64u(E.ct));})
    .then(function(pt){var D=JSON.parse(new TextDecoder().decode(pt));return D&&D.app==="plan-volumen"&&D.docs&&typeof D.docs==="object"?D.docs:{};},function(){throw {dec:1};});
}
function ghText(f){
  if(!f)return Promise.resolve(null);
  if(!f.truncated)return Promise.resolve(f.content||"");
  var u;try{u=new URL(f.raw_url);}catch(e){return Promise.resolve(null);}
  if(u.protocol!=="https:"||u.hostname!=="gist.githubusercontent.com")return Promise.resolve(null);
  return tFetch(u.href,{cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer"},45000).then(function(r){return r.ok?r.text():null;});
}
/* lee lo que hay en GitHub: el archivo cifrado y, si todavía existe, el viejo sin cifrar (se borra al guardar) */
function ghRead(g){
  var fs=g&&g.files||{};
  return Promise.all([ghText(fs[GH.fenc]),ghText(fs[GH.fname])]).then(function(r){
    var old={};if(r[1]){try{var D=JSON.parse(r[1]);if(D&&D.app==="plan-volumen"&&D.docs&&typeof D.docs==="object")old=D.docs;}catch(e){}}
    if(!r[0])return {docs:old,plain:!!fs[GH.fname],enc:false};
    return ghOpen(r[0]).then(function(docs){Object.keys(old).forEach(function(k){docs[k]=docs[k]?mergeDocs(k,docs[k],old[k]):old[k];});return {docs:docs,plain:!!fs[GH.fname],enc:true};});
  });
}
function ghFind(){
  var id=ghGet("id");
  if(id&&!/^[0-9a-f]{20,40}$/.test(id)){ghSet("id","");id="";}
  if(id)return ghApi("/gists/"+id).catch(function(e){if(e.status===404){ghSet("id","");return ghFind();}throw e;});
  /* busca por páginas: los gists de fotos (uno por semana) pueden empujar el de registros fuera de la primera */
  var pg=function(n){return ghApi("/gists?per_page=100&page="+n).then(function(list){
    var g=(list||[]).filter(function(x){return x&&x.files&&(x.files[GH.fenc]||x.files[GH.fname])&&/^[0-9a-f]{20,40}$/.test(x.id||"");})[0];
    if(!g&&list&&list.length===100&&n<20)return pg(n+1);return g||null;});};
  return pg(1).then(function(g){
    if(g){ghSet("id",g.id);return ghApi("/gists/"+g.id);}
    return ghSeal(allDocs()).then(function(c){var files={};files[GH.fenc]={content:c};
      return ghApi("/gists","POST",{description:GH.desc,public:false,files:files});}).then(function(n){ghSet("id",n.id);return n;});
  });
}
/* espera 5 s sin cambios antes de subir: al marcar series seguidas se junta todo en una sola subida y GitHub no nos frena por exceso de peticiones */
function ghSoon(){if(!ghOn())return;clearTimeout(GH.timer);GH.timer=setTimeout(ghSync,5000);}
function ghSync(manual){
  if(!ghOn())return;
  /* si una vuelta lleva más de 2 min, se da por perdida y empieza otra (antes se quedaba trabada hasta cerrar la app) */
  if(GH.busy&&Date.now()-(GH.busyAt||0)<120000){GH.again=1;if(manual)toast("Ya estoy sincronizando…");return;}
  if(GH.busy)ghLog("trabada");
  var run=GH.run=(GH.run||0)+1;
  GH.busy=1;GH.busyAt=Date.now();setSync("busy");
  var G=null;
  var RD=null;
  ghFind().then(function(g){G=g;return ghRead(g);}).then(function(rd){RD=rd;var rem=rd.docs;
    var loc=allDocs(),keys={},changed=0,push=0,out={};
    Object.keys(S.cache).forEach(function(k){if(S.cache[k])loc[k]=S.cache[k];});
    Object.keys(loc).concat(Object.keys(rem)).forEach(function(k){keys[k]=1;});
    Object.keys(keys).forEach(function(k){
      if(!DOCRE.test(k))return;
      var l=loc[k],r=rem[k],m=mergeDocs(k,l||null,r||null);if(!m)return;out[k]=m;
      var ms=JSON.stringify(m);
      if(!l||ms!==JSON.stringify(l)){S.cache[k]=m;lsSet(k,m);changed=1;}
      if(!r||ms!==JSON.stringify(r))push=1;
    });
    var files={},avGo=Promise.resolve();
    /* avisos viejos (gist + GitHub Actions, hasta dic 2026): si quedan sus archivos en el gist, se borran */
    if(G&&G.files)["avisos.json","avisos-push.json"].forEach(function(n){if(G.files[n])files[n]=null;});
    if(RD.plain)files[GH.fname]=null;
    var go=avGo.then(function(){return (push||!RD.enc||RD.plain)?ghSeal(out).then(function(c){files[GH.fenc]={content:c};}):null;});
    return go.then(function(){
      /* si esta vuelta ya se dio por perdida y empezó otra, no escribe: la nueva trae datos más frescos */
      if(run!==GH.run||!Object.keys(files).length)return changed;
      return ghApi("/gists/"+ghGet("id"),"PATCH",{files:files}).then(function(){return changed;});});
  }).then(function(changed){
    if(run!==GH.run)return;
    if(GH.err||!+ghGet("last"))ghLog("ok");
    GH.busy=0;GH.err="";GH.dec=0;ghSet("last",String(Date.now()));setSync("on");if(manual||Date.now()-(FT.at||0)>90000)ftSoon();
    if(changed){var a=document.activeElement;if(!(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)))renderAll();}
    else if(view==="ajustes")renderBackup();
    if(manual)toast("Sincronizado");
    if(GH.again){GH.again=0;ghSoon();}
  },function(e){
    if(run!==GH.run)return;
    GH.busy=0;setSync("local");
    GH.dec=0;
    var why=e&&e.dec?"cifrado":e&&e.rl?"límite":e&&e.status?"gh "+e.status:e&&e.slow?"tiempo":"red";
    if(GH.lastWhy!==why||!GH.err)ghLog("error",why);GH.lastWhy=why;
    if(e&&e.dec){GH.dec=1;GH.err="Tus datos en GitHub están cifrados con otra clave (o alguien los alteró), así que no los abrí ni los toqué. Si cambiaste tu clave, pega la anterior; si ya no la tienes, usa el botón de abajo para reemplazarlos con los de este equipo.";}
    else if(e&&e.rl){GH.err="GitHub pidió esperar un rato. Se reintenta solo; no tienes que volver a pegar tu clave.";}
    else if(e&&e.status===401){GH.err="GitHub no aceptó tu clave (la borraron o caducó). Crea una nueva con permiso gist y pégala otra vez.";}
    else if(e&&e.status===403){GH.err="GitHub rechazó la petición. Revisa que tu clave tenga el permiso gist. Si el mensaje sigue en unos minutos, crea una nueva.";}
    else if(e&&e.status>=500){GH.err="GitHub está fallando en este momento. Se reintenta solo; tus registros se quedan aquí mientras.";}
    else GH.err="No hay conexión con GitHub. Lo que anotes se guarda aquí y se sube cuando vuelva el internet.";
    if(manual||e&&e.status===401||e&&e.dec)toast(GH.err);
    if(view==="ajustes")renderBackup();
    if(GH.again){GH.again=0;clearTimeout(GH.timer);GH.timer=setTimeout(ghSync,15000);}
  });
}
/* ================= avisos al celular =================
   avBuild() arma los avisos de los próximos 7 días; los sube y los manda src/avisos.js (Supabase, dic 2026).
   El sistema viejo (gist + GitHub Actions) se quitó el 18 dic 2026. */
function avBuild(){
  var out=[],now=Date.now(),W=(sget("weights")||{e:[]}).e||[];
  for(var i=0;i<7;i++){(function(d){
    var dd=sget(dk(d))||{m:{},s:{}},m=dd.m||{},hr=hrOf(d),id=iso(d);
    var add=function(min,tag,t,b){var c=/^(des|col|com|pre|cen)$/.test(tag)?"meal":(tag==="batch"||tag==="prep")?"cocina":/^tm-/.test(tag)?"med":tag;if(!avCatOn(c))return;if(pzMia(d)&&!/^(med|cre|sueno)$/.test(c))return;var x=+d+min*60000;if(x>now)out.push({at:x,tag:id+"-"+tag,t:t,b:b});};
    dayItems(d).forEach(function(x){
      if(x.type==="meal"&&!m[x.k]){var tt=itemTitle(d,x);add(x.s,x.k,mealName(d,x.k)+" · "+x.a,tt[0].replace(/^[^:]*:\s*/,"")+" · "+tt[1]);}
      else if(x.type==="cre"&&x.q.v&&!m.cre)add(x.post?x.s:x.s-1,"cre","Creatina · 5 g",x.post?"Al terminar el entreno, en agua o con la comida":"Con el desayuno");
      else if(x.type==="gym"&&!x.cl&&!doneSets(d)){var g=GDat(d)[x.k]||GD[x.k];add(x.s-30,"gym","En 30 min: "+g.t,"Entreno a las "+x.a+" · "+g.tm);}
      else if(x.type==="sleep"){var sh=sueH(d);add(x.s-30,"sueno","A dormir en 30 min","Apaga pantallas a las "+x.a+". Mañana te levantas a las "+sh[0]+".");}
      else if(x.type==="prep"||x.type==="batch"){var tb=itemTitle(d,x);add(x.s,x.type,tb[0],tb[1]);}
    });
    var des=mins(hr.des);
    tmAvisos(d,add);
    faltaAv(d,add);medAv(d,add);ieAv(d,add);
    if(wqDay(d)&&!W.some(function(r){return r[0]===id;}))add(des-25,"peso","Pésate hoy","En ayunas, después de ir al baño. Anótalo en Hoy");
  })(addD(TODAY,i));}
  out.sort(function(a,b){return a.at-b.at;});
  return {v:1,items:out};
}
function b64u(buf){var s="",b=new Uint8Array(buf);for(var i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");}
function unb64u(s){s=s.replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";var r=atob(s),o=new Uint8Array(r.length);for(var i=0;i<r.length;i++)o[i]=r.charCodeAt(i);return o;}
function avCan(){return "serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window;}
function avStandalone(){return (window.matchMedia&&matchMedia("(display-mode: standalone)").matches)||navigator.standalone===true;}
function avOn(){return avnOn();}
function avCard(){return avnCard();}  /* src/avisos.js */
function ghCard(){
  if(!ghGet("tok"))return '<div class="ghs gfirst"><p class="small muted">Para ver lo mismo en tu celular y en tu computadora, conecta tu GitHub (una vez en cada equipo).</p>'+
    more("ghhow","Cómo sacar la clave",'<ol class="small"><li>Toca <a href="https://github.com/settings/tokens/new?scopes=gist&amp;description=Plan%20de%20Volumen" target="_blank" rel="noopener">Crear clave en GitHub</a> (ya trae marcado solo el permiso <b>gist</b>).</li><li>En <b>Expiration</b> elige <b>No expiration</b>, baja y toca <b>Generate token</b>.</li><li>Copia la clave (empieza con <b>ghp_</b>) y pégala aquí. Guárdala en Notas para pegarla también en el otro equipo.</li></ol>')+
    '<form class="ghf" id="ghf"><input id="ghtok" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ghp_…" aria-label="Clave de GitHub"><button class="btn pri" type="submit">Conectar</button></form>'+ghLogHTML()+'</div>';
  var L=+ghGet("last")||0;
  return '<div class="ghs gfirst">'+(GH.err?'<p class="note">'+GH.err+'</p>':'<p class="small" style="color:var(--ok)">Conectado'+(L?' · última vez '+pad(new Date(L).getHours())+':'+pad(new Date(L).getMinutes()):'')+'</p>')+
    '<p class="small muted">Se sincroniza solo, cifrado con tu clave.</p>'+(GH.dec?'<div class="gbtns"><button class="btn ghost" type="button" data-gh="reset">Reemplazar con los datos de este equipo</button></div>':'')+'<div class="gbtns"><button class="btn ghost" type="button" data-gh="now">Sincronizar ahora</button><button class="btn ghost" type="button" data-gh="off">Desconectar</button></div>'+ghLogHTML()+'</div>';
}
document.addEventListener("submit",function(e){if(e.target.id!=="ghf")return;e.preventDefault();var v=($("ghtok").value||"").replace(/[\s"'`\u200b-\u200d\u2060\ufeff]/g,"");
  if(!/^(ghp_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{50,100})$/.test(v)){toast("Esa no parece una clave de GitHub (empieza con ghp_)");return;}
  $("ghtok").value="";ghSet("tok",v);ghSet("id","");ftReset();GH.err="";GH.dec=0;GH.busy=0;ghLog("conectar");ghPersist();renderBackup();ghSync(true);});
document.addEventListener("click",function(e){var b=e.target.closest("[data-gh]");if(!b)return;
  if(b.dataset.gh==="now")ghSync(true);
  else if(b.dataset.gh==="reset"){if(b.dataset.arm!=="1"){b.dataset.arm="1";b.textContent="¿Seguro? Lo de GitHub se reemplaza. Toca otra vez";return;}
    var id=ghGet("id");if(!id)return;ghSeal(allDocs()).then(function(c){var f={};f[GH.fenc]={content:c};f[GH.fname]=null;return ghApi("/gists/"+id,"PATCH",{files:f});}).then(function(){GH.dec=0;GH.err="";ghSync(true);},function(){toast("No se pudo. Revisa tu internet");});}
  else if(b.dataset.gh==="off"){ghLog("desconectar");ghSet("tok","");ghSet("id","");ftReset();ghSet("last","");GH.err="";setSync("local");renderBackup();toast("Desconectado. Tus registros siguen en este equipo");}});
document.addEventListener("visibilitychange",function(){if(!document.hidden&&ghOn())ghSync();});
window.addEventListener("online",function(){if(ghOn())ghSync();});
setInterval(function(){if(!document.hidden&&ghOn())ghSync();},120000);

/* ================= foto del día al terminar el entreno (13 nov 2026) =================
   Opcional: al terminar la rutina puedes tomarte o subir una foto como evidencia del día.
   - Se achica (máx. 1280 px, JPEG ~100–200 KB) y al pasar por el canvas pierde los datos EXIF (ubicación GPS, modelo del cel).
   - En el equipo vive en IndexedDB (pv-fotos): "meta" = {d,t,del,up} y "img" = bytes del JPEG. No va en localStorage ni en el respaldo .json.
   - Sincroniza en gists secretos aparte, uno por semana (plan-volumen-fotos-AAAA-MM-DD.cifrado.json, lunes de esa semana), para no inflar
     el gist de registros. Cada foto va cifrada sola con la misma llave AES-GCM de tus registros; el día y la hora (t) van en los datos
     autenticados, así que mover o cambiar una foto la invalida. Gana la versión con t más nuevo; quitar una foto deja {t,del:1}. */
ICON.cam='<path d="M4 8.5h3l1.6-2.5h6.8L17 8.5h3a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13.5" r="3.4"/>';
var FT={dbP:null,has:{},url:{},ld:{},busy:0,again:0,timer:null,ok:false,pre:"plan-volumen-fotos-",suf:".cifrado.json",MAXB:1048576};
function ftDB(){
  if(FT.dbP)return FT.dbP;
  FT.dbP=new Promise(function(ok,no){
    try{if(!window.indexedDB){no(new Error("idb"));return;}
      var r=indexedDB.open("pv-fotos",1);
      r.onupgradeneeded=function(){var db=r.result;if(!db.objectStoreNames.contains("meta"))db.createObjectStore("meta",{keyPath:"d"});if(!db.objectStoreNames.contains("img"))db.createObjectStore("img");};
      r.onsuccess=function(){ok(r.result);};r.onerror=function(){no(r.error);};r.onblocked=function(){no(new Error("blocked"));};
    }catch(e){no(e);}});
  FT.dbP.catch(function(){FT.dbP=null;});
  return FT.dbP;
}
function ftReq(r){return new Promise(function(ok,no){r.onsuccess=function(){ok(r.result);};r.onerror=function(){no(r.error);};});}
function ftMetas(){return ftDB().then(function(db){return ftReq(db.transaction("meta").objectStore("meta").getAll());});}
function ftMeta(d){return ftDB().then(function(db){return ftReq(db.transaction("meta").objectStore("meta").get(d));});}
function ftBytes(d){return ftDB().then(function(db){return ftReq(db.transaction("img").objectStore("img").get(d));});}
/* guarda meta + imagen juntas (o borra la imagen si es una baja) */
function ftWrite(m,bytes){return ftDB().then(function(db){return new Promise(function(ok,no){
  var tx=db.transaction(["meta","img"],"readwrite");tx.objectStore("meta").put(m);
  if(bytes)tx.objectStore("img").put(bytes,m.d);else if(m.del)tx.objectStore("img").delete(m.d);
  tx.oncomplete=function(){ok();};tx.onerror=tx.onabort=function(){no(tx.error);};});});}
function ftSetUp(list){if(!list.length)return Promise.resolve();return ftDB().then(function(db){return new Promise(function(ok,no){
  var tx=db.transaction("meta","readwrite"),st=tx.objectStore("meta");
  list.forEach(function(x){var g=st.get(x.d);g.onsuccess=function(){var m=g.result;if(m&&m.t===x.t){m.up=1;st.put(m);}};});
  tx.oncomplete=function(){ok();};tx.onerror=tx.onabort=function(){no(tx.error);};});});}
function ftLoad(){return ftMetas().then(function(L){FT.has={};(L||[]).forEach(function(m){if(m&&!m.del&&typeof m.d==="string")FT.has[m.d]=m.t;});FT.ok=true;ftRefresh();},function(){FT.ok=false;ftRefresh();});}
function ftRefresh(){if(view==="entreno")updWoStats();else if(view==="progreso"&&pgSeg==="fot")renderFotos();}
function ftIsJpg(u8){return u8&&u8.length>3&&u8.length<=FT.MAXB&&u8[0]===0xFF&&u8[1]===0xD8&&u8[2]===0xFF;}
function ftDrop(d){if(FT.url[d]){try{URL.revokeObjectURL(FT.url[d]);}catch(e){}delete FT.url[d];}delete FT.ld[d];}
/* pide la imagen del día y la pone en las <img data-ftimg> que estén en pantalla */
function ftShow(d){
  var paint=function(){document.querySelectorAll('img[data-ftimg="'+d+'"]').forEach(function(im){if(FT.url[d]&&im.getAttribute("src")!==FT.url[d])im.src=FT.url[d];});};
  if(FT.url[d]){paint();return;}if(FT.ld[d])return;FT.ld[d]=1;
  ftBytes(d).then(function(b){delete FT.ld[d];var u8=b?new Uint8Array(b):null;if(!ftIsJpg(u8))return;FT.url[d]=URL.createObjectURL(new Blob([u8],{type:"image/jpeg"}));paint();},function(){delete FT.ld[d];});
}
/* achica la foto: lado largo 1280 px, JPEG 0.72; si pasa de 260 KB, 1080 px y 0.6 */
function ftShrink(f){return new Promise(function(ok,no){
  var u=URL.createObjectURL(f),im=new Image();
  var enc=function(M,q){return new Promise(function(r2){var k=Math.min(1,M/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement("canvas");
    c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));
    var g=c.getContext("2d");g.fillStyle="#000";g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);
    if(c.toBlob)c.toBlob(function(b){r2(b);},"image/jpeg",q);else{var s=c.toDataURL("image/jpeg",q),bin=atob(s.slice(s.indexOf(",")+1)),a=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);r2(new Blob([a],{type:"image/jpeg"}));}});};
  var buf=function(b){return new Promise(function(r2,n2){var r=new FileReader();r.onload=function(){r2(r.result);};r.onerror=function(){n2(r.error);};r.readAsArrayBuffer(b);});};
  im.onload=function(){if(!im.naturalWidth){URL.revokeObjectURL(u);no(new Error("img"));return;}
    enc(1280,0.72).then(function(b){return b&&b.size>266240?enc(1080,0.6):b;}).then(function(b){URL.revokeObjectURL(u);if(!b){no(new Error("enc"));return;}return buf(b).then(ok);}).catch(function(e){URL.revokeObjectURL(u);no(e);});};
  im.onerror=function(){URL.revokeObjectURL(u);no(new Error("img"));};
  im.src=u;});}
function ftAdd(d,file){
  if(!file)return;if(file.size>40*1048576){toast("Esa foto es demasiado grande");return;}
  toast("Guardando foto…");
  ftShrink(file).then(function(ab){var u8=new Uint8Array(ab);if(!ftIsJpg(u8))throw new Error("jpg");
    var m={d:d,t:Date.now(),up:0};return ftWrite(m,ab).then(function(){ftDrop(d);FT.has[d]=m.t;});})
  .then(function(){updWoStats();toast("Foto guardada en el "+fromIso(d).getDate()+" "+MES3[fromIso(d).getMonth()]);ftSoon();},
    function(){toast("No pude leer esa foto. Prueba con otra (JPG o PNG)");});
}
function ftDel(d){var m={d:d,t:Date.now(),del:1,up:0};ftWrite(m,null).then(function(){ftDrop(d);delete FT.has[d];updWoStats();toast("Foto quitada");ftSoon();},function(){toast("No se pudo quitar");});}
/* tarjeta debajo de "Entreno completo": ro = semana pasada (solo ver) */
function ftHTML(wd,ro){
  if(!FT.ok)return "";
  var d=iso(wd),has=!!FT.has[d],when=DAYS[wd.getDay()].n.toLowerCase()+" "+wd.getDate()+" "+MES3[wd.getMonth()];
  if(!has&&ro)return "";
  if(has){setTimeout(function(){ftShow(d);},0);
    return '<div class="card ftc"><div class="sec-h"><h3>Foto del día</h3><span class="r eyebrow">'+when+'</span></div>'+
      '<button type="button" class="ftimg" data-ftv="'+d+'" aria-label="Ver la foto del '+when+' en grande"><img data-ftimg="'+d+'" alt="Tu foto del entreno del '+when+'"'+(FT.url[d]?' src="'+FT.url[d]+'"':'')+'></button>'+
      (ro?'':'<div class="gbtns"><label class="btn ghost sm">'+ic("cam")+'Cambiar foto<input type="file" class="fpick" accept="image/*" data-ftin="'+d+'"></label><button type="button" class="btn ghost sm" data-ftdel="'+d+'">Quitar</button></div>')+'</div>';}
  return '<div class="card ftc ftc0"><div class="ftt"><b>Foto del día</b><span class="small muted">Opcional. Tómate una foto al terminar, como prueba de que entrenaste. Se guarda en el registro de este día.</span></div>'+
    '<label class="btn pri sm">'+ic("cam")+'Tomar o subir foto<input type="file" class="fpick" accept="image/*" data-ftin="'+d+'"></label></div>';
}
function ftOpen(d,gal){
  var wd=fromIso(d),when=DAYS[wd.getDay()].n.toLowerCase()+" "+wd.getDate()+" de "+MES[wd.getMonth()]+(wd.getFullYear()!==TODAY.getFullYear()?" de "+wd.getFullYear():"");
  if(!$("lb").hidden&&FT.gal)gal=FT.gal;else lbFrom=document.activeElement;
  FT.gal=gal||null;var ix=gal?gal.indexOf(d):-1,nav="";
  if(gal&&gal.length>1)nav='<div class="ftnav"><button type="button" class="btn ghost sm" data-ftnav="1"'+(ix>=gal.length-1?' disabled':'')+'>‹ Anterior</button><span class="small muted">'+(ix+1)+' de '+gal.length+'</span><button type="button" class="btn ghost sm" data-ftnav="-1"'+(ix<=0?' disabled':'')+'>Siguiente ›</button></div>';
  $("lbbox").innerHTML='<div class="h"><h3 id="lbt">Foto del '+esc(when)+'</h3><button class="x" type="button" data-close aria-label="Cerrar">'+ic("x")+'</button></div><img class="ftbig" data-ftimg="'+d+'" alt="Tu foto del entreno del '+esc(when)+'"'+(FT.url[d]?' src="'+FT.url[d]+'"':'')+'>'+nav;
  $("lbbox").dataset.ftd=d;
  $("lb").hidden=false;$("lbbox").querySelector("[data-close]").focus();ftShow(d);
}
function ftNav(st){var g=FT.gal,d=$("lbbox").dataset.ftd;if(!g||$("lb").hidden||!d)return;var i=g.indexOf(d)+st;if(i>=0&&i<g.length)ftOpen(g[i]);}
$("lb").addEventListener("click",function(e){var b=e.target.closest("[data-ftnav]");if(b&&!b.disabled)ftNav(+b.dataset.ftnav);});
document.addEventListener("keydown",function(e){if($("lb").hidden||!FT.gal||!$("lbbox").querySelector(".ftbig"))return;if(e.key==="ArrowLeft")ftNav(1);else if(e.key==="ArrowRight")ftNav(-1);});
/* Progreso → Fotos: todas las fotos del historial, de la más nueva a la más vieja, agrupadas por mes.
   Las miniaturas se cargan al acercarse a la pantalla para no abrir cientos de fotos a la vez. */
var ftIO=null;
function renderFotos(){
  var el=$("pgfot");if(!el)return;
  if(!FT.ok){el.innerHTML='<div class="sec-h"><h3 style="font-size:1.05rem">Fotos</h3></div><p class="small muted">Este navegador no deja guardar fotos.</p>';return;}
  var L=Object.keys(FT.has).filter(function(d){return /^\d{4}-\d\d-\d\d$/.test(d);}).sort().reverse();
  var h='<div class="sec-h"><h3 style="font-size:1.05rem">Fotos</h3><span class="r eyebrow">'+(L.length?L.length+(L.length===1?' foto':' fotos'):'sin fotos')+'</span></div>';
  if(!L.length){el.innerHTML=h+'<p class="small muted">Aquí se juntan las fotos que te tomes al terminar cada entreno. Cuando toques "Entreno completo", te sale el botón para tomarla.</p>';return;}
  var cur="";h+='<p class="small muted">Tu historial de entrenos en fotos. Toca una para verla en grande.</p>';
  L.forEach(function(d){var wd=fromIso(d),m=MES[wd.getMonth()]+" "+wd.getFullYear();
    if(m!==cur){if(cur)h+='</div>';cur=m;h+='<h4 class="ftmh">'+m.charAt(0).toUpperCase()+m.slice(1)+'</h4><div class="ftgrid">';}
    var k=dayKeyOf(wd),lbl=GDat(wd)[k]?(k==="sup"?"Cuerpo completo":SHORT[k]||GDat(wd)[k].t):"";
    h+='<button type="button" class="ftg" data-ftg="'+d+'" aria-label="Foto del '+DAYS[wd.getDay()].n.toLowerCase()+' '+wd.getDate()+(lbl?', '+esc(lbl):'')+'"><img data-ftimg="'+d+'" alt=""'+(FT.url[d]?' src="'+FT.url[d]+'"':'')+'><span><b>'+DAYS[wd.getDay()].s+' '+wd.getDate()+'</b>'+(lbl?esc(lbl):'')+'</span></button>';});
  el.innerHTML=h+'</div>';
  if(ftIO)ftIO.disconnect();
  var imgs=el.querySelectorAll("img[data-ftimg]");
  if("IntersectionObserver" in window){ftIO=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){ftIO.unobserve(x.target);ftShow(x.target.dataset.ftimg);}});},{rootMargin:"300px"});imgs.forEach(function(im){ftIO.observe(im);});}
  else imgs.forEach(function(im){ftShow(im.dataset.ftimg);});
}
$("pgfot").addEventListener("click",function(e){var b=e.target.closest("[data-ftg]");if(!b)return;
  var g=Object.keys(FT.has).sort().reverse();ftOpen(b.dataset.ftg,g);});
$("wofoot").addEventListener("change",function(e){var t=e.target;if(!t.matches("[data-ftin]")||roWo())return;var d=t.dataset.ftin,f=t.files&&t.files[0];t.value="";
  if(/^\d{4}-\d\d-\d\d$/.test(d))ftAdd(d,f);});
$("wofoot").addEventListener("click",function(e){var b=e.target.closest("[data-ftv]");if(b){ftOpen(b.dataset.ftv);return;}
  b=e.target.closest("[data-ftdel]");if(!b||roWo())return;
  if(b.dataset.arm!=="1"){b.dataset.arm="1";b.textContent="¿Quitar? Toca otra vez";setTimeout(function(){if(b.isConnected){b.dataset.arm="";b.textContent="Quitar";}},4000);return;}
  ftDel(b.dataset.ftdel);});

/* ----- sincronizar fotos (gists semanales cifrados) ----- */
function ftWeek(d){return iso(mondayOf(fromIso(d)));}
function ftIx(){try{var x=JSON.parse(localStorage.getItem("pvmft:ix")||"null");if(x&&typeof x==="object"&&x.w&&typeof x.w==="object")return x;}catch(e){}return {w:{},since:""};}
function ftIxSet(x){try{localStorage.setItem("pvmft:ix",JSON.stringify(x));}catch(e){}}
function ftReset(){try{localStorage.removeItem("pvmft:ix");}catch(e){}}
function ftAad(d,t){return new TextEncoder().encode("plan-volumen/foto/"+d+"/"+t);}
function ftSeal(d,t,ab){var iv=crypto.getRandomValues(new Uint8Array(12));
  return ghKey().then(function(k){return crypto.subtle.encrypt({name:"AES-GCM",iv:iv,additionalData:ftAad(d,t)},k,ab);}).then(function(ct){return {t:t,iv:b64u(iv),ct:b64u(ct)};});}
function ftOpenItem(d,x){
  if(typeof x.iv!=="string"||typeof x.ct!=="string"||x.ct.length>1500000)return Promise.reject(new Error("bad"));
  return ghKey().then(function(k){return crypto.subtle.decrypt({name:"AES-GCM",iv:unb64u(x.iv),additionalData:ftAad(d,x.t)},k,unb64u(x.ct));})
    .then(function(pt){var u8=new Uint8Array(pt);if(!ftIsJpg(u8))throw new Error("jpg");return pt;});}
/* lista los gists de fotos: la primera vez todos (por páginas), después solo los que cambiaron desde la última vez */
function ftList(ix){
  var out={},page=1,full=!ix.since,since=ix.since,started=new Date(Date.now()-120000).toISOString().replace(/\.\d{3}Z$/,"Z");
  var re=new RegExp("^"+FT.pre.replace(/[-]/g,"\\-")+"(\\d{4}-\\d\\d-\\d\\d)"+FT.suf.replace(/\./g,"\\.")+"$");
  function go(){return ghApi("/gists?per_page=100"+(since?"&since="+since:"")+"&page="+page).then(function(L){
    (L||[]).forEach(function(g){if(!g||!g.files||!/^[0-9a-f]{20,40}$/.test(g.id||""))return;
      Object.keys(g.files).forEach(function(fn){var m=re.exec(fn);if(!m)return;var w=m[1];
        if(!out[w]||(g.updated_at||"")>(out[w].upd||""))out[w]={id:g.id,upd:g.updated_at||"",raw:g.files[fn].raw_url||"",fn:fn};});});
    if(L&&L.length===100&&page<20){page++;return go();}
    return {w:out,full:full,since:started};});}
  return go();
}
function ftRaw(u){var x;try{x=new URL(u);}catch(e){return Promise.resolve(null);}
  if(x.protocol!=="https:"||x.hostname!=="gist.githubusercontent.com")return Promise.resolve(null);
  return tFetch(x.href,{cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer"},45000).then(function(r){return r.ok?r.text():null;});}
function ftParse(txt,w){
  if(txt==null)return null;if(txt.length>12*1048576)throw new Error("grande");
  var C=JSON.parse(txt);if(!C||C.app!=="plan-volumen"||C.kind!=="fotos"||C.w!==w||!C.items||typeof C.items!=="object"||Array.isArray(C.items))throw new Error("formato");
  var it={};Object.keys(C.items).forEach(function(d){var x=C.items[d];
    if(!/^\d{4}-\d\d-\d\d$/.test(d)||ftWeek(d)!==w||!x||typeof x!=="object"||typeof x.t!=="number"||!isFinite(x.t)||x.t<=0)return;
    it[d]=x.del?{t:x.t,del:1}:{t:x.t,iv:x.iv,ct:x.ct};});
  return it;
}
/* las fotos se revisan como mucho cada 90 s desde la sincronización de registros (menos peticiones a GitHub); al tomar o quitar una foto va de inmediato */
function ftSoon(){if(!ghOn())return;FT.at=Date.now();clearTimeout(FT.timer);FT.timer=setTimeout(ftSync,1500);}
function ftSync(){
  if(!ghOn()||!FT.ok)return;
  if(FT.busy){FT.again=1;return;}FT.busy=1;
  var ix=ftIx(),got=0;
  Promise.all([ftList(ix),ftMetas()]).then(function(r){
    var rem=r[0],loc={},weeks={};
    (r[1]||[]).forEach(function(m){if(m&&typeof m.d==="string")loc[m.d]=m;});
    Object.keys(rem.w).forEach(function(w){var o=ix.w[w];if(!o||o.upd!==rem.w[w].upd||o.id!==rem.w[w].id)weeks[w]=1;ix.w[w]={id:rem.w[w].id,upd:rem.w[w].upd};});
    Object.keys(loc).forEach(function(d){var m=loc[d];if(!m.up||(rem.full&&!rem.w[ftWeek(d)]))weeks[ftWeek(d)]=1;});
    /* semana por semana: baja lo nuevo, sube lo tuyo */
    var chain=Promise.resolve();
    Object.keys(weeks).sort().forEach(function(w){chain=chain.then(function(){
      var R=rem.w[w],G=ix.w[w];
      var rd=R&&R.raw?ftRaw(R.raw):G&&G.id?ghApi("/gists/"+G.id).then(function(g){var f=g&&g.files&&g.files[FT.pre+w+FT.suf];return f?ghText(f):null;},function(e){if(e.status===404){delete ix.w[w];return null;}throw e;}):Promise.resolve(null);
      return rd.then(function(txt){
        var it=ftParse(txt,w)||{},sent=[],ch=0;
        var days=Object.keys(it).concat(Object.keys(loc).filter(function(d){return ftWeek(d)===w;}));
        var step=Promise.resolve();
        days.forEach(function(d){step=step.then(function(){
          var x=it[d],m=loc[d];
          if(x&&(!m||x.t>m.t)){
            if(x.del){var nm={d:d,t:x.t,del:1,up:1};loc[d]=nm;return ftWrite(nm,null).then(function(){ftDrop(d);delete FT.has[d];got=1;});}
            return ftOpenItem(d,x).then(function(ab){var nm={d:d,t:x.t,up:1};loc[d]=nm;return ftWrite(nm,ab).then(function(){ftDrop(d);FT.has[d]=x.t;got=1;});},function(){});}
          if(m&&(!x||m.t>x.t)){
            if(m.del){it[d]={t:m.t,del:1};sent.push(m);ch=1;return;}
            return ftBytes(d).then(function(ab){if(!ab)return;return ftSeal(d,m.t,ab).then(function(y){it[d]=y;sent.push(m);ch=1;});});}
          if(m&&x&&m.t===x.t&&!m.up)sent.push(m);
        });});
        return step.then(function(){
          if(!ch)return ftSetUp(sent);
          var files={};files[FT.pre+w+FT.suf]={content:JSON.stringify({app:"plan-volumen",kind:"fotos",v:1,w:w,enc:"aes-256-gcm",items:it})};
          var G2=ix.w[w];
          var put=G2&&G2.id?ghApi("/gists/"+G2.id,"PATCH",{files:files}):ghApi("/gists","POST",{description:"Plan de Volumen · fotos de la semana del "+w+" (no borrar)",public:false,files:files});
          return put.then(function(g){if(g&&g.id)ix.w[w]={id:g.id,upd:g.updated_at||""};return ftSetUp(sent);});
        });
      });
    });});
    return chain.then(function(){ix.since=rem.since;ftIxSet(ix);});
  }).then(function(){FT.busy=0;if(got)ftRefresh();if(FT.again){FT.again=0;ftSoon();}},
    function(){FT.busy=0;});
}
ftLoad();

/* fuentes: lo que va entre <!--PV--> es solo de la rutina o la despensa de Marcos; entre <!--BV--> va lo de los demás */
function srcTx(h){return h.replace(/<!--PV-->([\s\S]*?)<!--\/PV-->/g,PF.BV?"":"$1").replace(/<!--BV-->([\s\S]*?)<!--\/BV-->/g,PF.BV?"$1":"");}
/* ================= GUÍA ================= */
function renderGuia(){
  var bi=blockInfo(TODAY);
  var RS=["3 de sobra","2 de sobra","2 de sobra","1 de sobra","casi al límite","ligera"];
  var blk=RIRW.map(function(r,i){return '<div class="'+(!bi.pre&&i===bi.wk?'cur':'')+'"><b>Sem '+(i+1)+'</b><span>'+RS[i]+'</span><small>'+RIRP[i]+'</small></div>';}).join("");
  var R9=ddiff(TODAY,CHG)>=0,R14=ddiff(TODAY,CHG14)>=0,rows=[["Bíceps",16,"Mar · Jue · "+(R9?"Sáb":"Vie"),14],["Tríceps",16,"Lun · Jue · "+(R9?"Sáb":"Vie"),R14?13:12],["Hombro de lado",9,"Lun · Jue · Vie",6],["Espalda",16,"Mar · Vie",0],["Pecho",R14?15:14,"Lun · Vie",0],["Hombro de atrás",R14?6:5,"Mar · Vie",10],["Atrás del muslo, glúteos y adentro del muslo",20,"Mié · Sáb",0],["Frente del muslo",R9?7:5,"Mié · Sáb",3],["Pantorrilla",7,"Mié · Sáb",0],["Abdomen",6,"Mié · Sáb",0]];
  var max=32,vol=rows.map(function(r){return '<tr><td><b>'+r[0]+'</b><small>'+r[2]+'</small></td><td class="n">'+r[1]+(r[3]?' <small>+'+r[3]+'</small>':'')+'</td><td class="bar"><div class="meter" role="img" aria-label="'+r[1]+' series directas"><i class="ind" style="width:'+((r[1]+r[3])/max*100)+'%"></i><i class="dir" style="width:'+(r[1]/max*100)+'%"></i></div></td></tr>';}).join("");
  var lca=(GD.mie&&GD.mie.notes||[]).filter(function(n){return /LCA/.test(n)&&!/límites/.test(n);});
  var gi=0,why=FR.why.replace(/\s*\(2,945 kcal y 141 g de proteína al día\)/,"").replace("Todo el detalle está en Mi día y en Los números.","El número de cada día está en Hoy y el promedio en Comida › Números.").replace(/<!--PV-->([\s\S]*?)<!--\/PV-->/g,PF.BV?"":"$1").replace(/<div class="box"><h3>([^<]*)<\/h3>(<p>[\s\S]*?<\/p>)<\/div>/g,function(m0,t,b){return more("gw"+(gi++),t,b,"gbox");});
  $("v-guia").innerHTML='<div class="sec-h"><h2>Guía</h2><span class="r eyebrow">'+(bi.pre?'':'Bloque '+bi.block+' · semana '+(bi.wk+1))+'</span></div>'+
    /* lo básico para quien nunca ha ido al gym (rediseño 14 dic 2026) */
    '<section class="card basics"><h2 style="font-size:1.35rem">Lo básico</h2><ul>'+
    '<li><b>Serie y reps.</b> «3 × 8–12» = 3 series de 8 a 12 repeticiones. Una serie es hacer el ejercicio varias veces seguidas sin parar.</li>'+
    '<li><b>Anota y marca.</b> En Entreno escribe el peso y las reps de cada serie y toca la palomita. Así la app sabe qué hiciste.</li>'+
    '<li><b>Descansa.</b> Al marcar una serie arranca el reloj de descanso abajo. Cuando suene, sigue.</li>'+
    '<li><b>¿Cuánto peso?</b> La primera vez, uno con el que te sobren 2–3 reps. Después la app te dice «Hoy: X lb».</li>'+
    '<li><b>¿Cuándo subir?</b> Cuando llegues al número más alto de reps en todas las series, subes 5 lb. Si el peso es de menos de 50 lb, primero haz 2 reps más en todas. La app te avisa.</li>'+
    '<li><b>Reps de sobra.</b> Cuántas más podrías hacer antes de no poder. Cambia cada semana: lo ves arriba en Entreno.</li>'+
    '<li><b>Básicos y aislamientos.</b> Un básico mueve varios músculos a la vez (press, remo, peso muerto). Un aislamiento trabaja uno solo (curl, extensiones).</li>'+
    '<li><b>La semana 6 es ligera.</b> La mitad de las series para que el cuerpo descanse. Es costumbre de entrenadores; no está probado que haga crecer más. Luego empieza otro bloque.</li>'+
    '</ul><button type="button" class="btn ghost sm" data-tour="open" style="justify-self:start">Ver la bienvenida otra vez</button></section>'+
    '<section class="card" style="display:grid;gap:10px"><h2 style="font-size:1.35rem">Bloques de 6 semanas</h2><div class="blk">'+blk+'</div>'+more("gprog","Cómo subir de peso, reps de sobra (RIR) y fuerza estimada (1RM)",'<p class="small">Usa <b>doble progresión</b>: cuando llegues al número más alto de reps en todas las series, con buena técnica, sube 5 lb y vuelve al número más bajo de reps. Si el peso es de menos de 50 lb, 5 lb son un salto grande: primero haz 2 reps más en todas. La app te muestra lo que hiciste la última vez para que sepas qué superar.</p><p class="small"><b>RIR</b> (repeticiones en reserva): cuántas reps más podrías hacer antes de no poder con una más. RIR 2 = terminas la serie sintiendo que te quedaban 2. <b>1RM est.</b> (en Progreso): el peso que podrías levantar una sola vez, calculado con tu mejor serie; sirve para comparar series con distinto peso y reps. Es más exacta con series de 10 reps o menos.</p><p class="note info">Si te molestan los codos, cambia barra por polea o mancuerna en ese ejercicio y quita 1 serie de brazo ese día.'+(PF.BV?'':' Si después de 2 bloques los brazos ya no progresan y te recuperas bien, agrega 1 serie al curl inclinado y 1 a la extensión sobre la cabeza.')+'</p>')+'</section>'+
    (PF.TX.lcaB?'<section class="card lcap" id="lcap"><h2 style="font-size:1.35rem">'+esc(PF.TX.lcaH||"")+'</h2>'+lca.map(function(n){return '<p class="small">'+n+'</p>';}).join("")+more("glca","Cómo ir quitando límites",PF.TX.lcaB)+'</section>':'')+
    '<div class="guide-why" style="display:grid;gap:10px">'+why+'</div>'+
    '<details class="src-d"><summary>Fuentes de la rutina</summary>'+srcTx(FR.gymsrc)+'</details>'+
    '<details class="src-d"><summary>Fuentes de la dieta</summary>'+srcTx(FR.dietsrc)+'</details>';
}

/* ================= navegación ================= */
/* ================= AJUSTES ================= */
var APPV="dev";
/* ===== versión nueva (22 dic 2026): el iPhone se quedaba días con la app vieja. sw.js abre siempre
   la copia guardada; la nueva se bajaba "por detrás" y iOS la cortaba al cerrar la app.
   Ahora la página misma revisa el "version" de manifest.webmanifest (unos bytes) al abrir, al volver a la app y cada 30 min. Si cambió, baja la app
   nueva mientras está abierta (?pvfresh pasa directo, sin copia), la guarda en la caché de sw.js y avisa "Versión nueva lista".
   Solo se acepta si trae la marca pv-app y su propio número de versión (nunca una página del wifi ni una copia vieja). ===== */
var verBusy=false,verLast=0,verNew="";
function verOk(v){return /^\d{4}\.\d{2}\.\d{2}-[0-9a-f]{6}$/.test(v);}
function verBar(){if($("upbar"))return;var d=document.createElement("div");d.id="upbar";d.className="upbar";d.setAttribute("role","status");
  d.innerHTML='<span><b>Versión nueva lista</b></span><button type="button" class="btn pri sm" data-upgo>Ver</button>';document.body.appendChild(d);
  d.querySelector("[data-upgo]").addEventListener("click",function(){var a=document.activeElement;if(a&&a.blur)a.blur();location.reload();});}
function verChk(manual){
  if(!PWA||!window.fetch||(verBusy&&Date.now()-verLast<120000))return;   /* si internet se quedó colgado, a los 2 min vuelve a intentar */
  if(verNew){if(manual)location.reload();else verBar();return;}
  if(!manual&&Date.now()-verLast<60000)return;verLast=Date.now();verBusy=true;
  var fin=function(msg){verBusy=false;if(manual&&msg)toast(msg);};
  fetch("manifest.webmanifest?pvfresh="+Date.now(),{cache:"no-store",credentials:"same-origin"}).then(function(r){return r.ok?r.json():{};}).then(function(m){
    var v=String((m&&m.version)||"").trim();if(!verOk(v)){fin("No pude revisar. Intenta cuando tengas internet.");return;}
    if(v===APPV){fin("Ya tienes la última versión");return;}
    return fetch("./?pvfresh="+Date.now(),{cache:"no-store",credentials:"same-origin"}).then(function(r){return r.ok&&!r.redirected?r.text():"";}).then(function(h){
      if(h.indexOf("<!--pv-app-->")<0||h.indexOf('var APPV="'+v+'"')<0){fin("No pude bajar la versión nueva. Intenta cuando tengas internet.");return;}
      var key=new URL("./",location.href).href,res=function(){return new Response(h,{headers:{"Content-Type":"text/html; charset=utf-8"}});};
      var guardar=window.caches?caches.keys().then(function(ks){ks=ks.filter(function(k){return /^pv-/.test(k)&&k!=="pv-fonts";});
        return Promise.all(ks.map(function(k){return caches.open(k).then(function(c){return c.put(key,res());});}));}):Promise.resolve();
      return guardar.then(function(){verNew=v;verBusy=false;
        if(navigator.serviceWorker&&navigator.serviceWorker.getRegistration)navigator.serviceWorker.getRegistration().then(function(r){if(r)r.update();}).catch(function(){});
        if(manual)location.reload();else verBar();});});
  }).catch(function(){fin("No pude revisar. Intenta cuando tengas internet.");});}
/* sw.js ya tiene la nueva y la app se está usando: avisa sin recargar (build.py manda pv-nueva) */
window.addEventListener("pv-nueva",function(){verNew=verNew||"sw";verBar();});
if(PWA){setTimeout(function(){verChk(false);},4000);setInterval(function(){verChk(false);},30*60000);
  document.addEventListener("visibilitychange",function(){if(!document.hidden)verChk(false);});}
var AVCAT=[["meal","Comidas","A la hora de cada comida"],["cre","Creatina","Al terminar el entreno (domingo: con el desayuno)"],["gym","Gym","30 minutos antes de entrenar"],["med","Mis tomas","A la hora que pusiste en cada una"],["peso","Pésate","Lunes, miércoles y viernes, 25 min antes del desayuno"],["cocina","Cocinar","Domingo 12:00 y miércoles 21:30"],["sueno","Dormir","30 minutos antes de tu hora de dormir"],["descanso","Fin del descanso","Si sales de la app con el temporizador corriendo"],["falta","No faltar dos veces","En la noche, si no marcaste el entreno del día"],["medidas","Medidas","Domingo en la mañana, cuando tocan cintura y brazo (cada 4 semanas)"],["plan","Plan de la semana","Domingo en la tarde, si aún no escribes qué harás si algo se complica"]];
/* las que le sirven a cada quien: creatina y tomas solo si las tiene */
function avCats(){var L=tmTodas().filter(function(t){return tmActiva(t)&&t.av;}),cv=L.some(function(t){return t.id==="cre"&&t.v;}),o=L.filter(function(t){return !(t.id==="cre"&&t.v);});
  return AVCAT.filter(function(c){return c[0]==="cre"?cv:c[0]==="med"?o.length>0:true;}).map(function(c){return c[0]==="med"&&o.length===1&&o[0].v?["med","Medicamento","15 minutos antes del desayuno"]:c[0]==="cocina"&&N2.gen?["cocina","Cocinar",cocAvTx()]:c;});}
function avCatOn(c){var C=sget("cfg")||{};return !(C.avo&&C.avo[c]===false);}
function ajRow(h,t,body){return '<div class="card ajc" style="display:grid;grid-template-columns:minmax(0,1fr);gap:10px"><div class="sec-h"><h3 style="font-size:1.05rem">'+h+'</h3>'+(t?'<span class="r eyebrow">'+t+'</span>':'')+'</div>'+body+'</div>';}
var ajTab=null,AJT={General:"General",Avisos:"Avisos","Tus datos":"Tus datos y respaldo",Acerca:"Acerca de la app"};
function ajPlan(){var bi=blockInfo(TODAY);
  return ajRow("Tu plan","",'<ul class="ajp">'+(SN?'':'<li><span>Calorías al día (meta)</span><b>'+fmt.format(cmAvg().k)+' kcal</b></li><li><span>Proteína al día'+(PF.BV?' (mínimo)':'')+'</span><b>'+cmAvg().p+' g</b></li>')+'<li><span>Bloque actual</span><b>'+(bi.pre?'Empieza el '+DAYS[START.getDay()].n.toLowerCase()+' '+fmtD(iso(START)):'Bloque '+bi.block+' · semana '+(bi.wk+1)+' de 6')+'</b></li></ul>'+horAjHTML()+more("ajgym","Horario del gym",'<ul class="ajp">'+
    ["lun","mar","mie","jue","vie","sab"].map(function(k){return '<li><span>Gym '+DAYS[KEYS.indexOf(k)].n.toLowerCase()+'</span><b>'+(GD[k]?GD[k].t+' · '+gymT(TODAY,k):'Descanso')+'</b></li>';}).join("")+'</ul>')+(bvPendOn()?'<p class="small muted">Te faltan unas preguntas para armar todo tu plan. Tus registros no se borran.</p><button type="button" class="btn pri sm" data-bvsig="1">Terminar de configurar</button>':PF.BV?actAjHTML():'<p class="small muted">Para cambiar la rutina o la dieta, pídeselo a Claude en el chat del proyecto. El cambio aparece aquí solo.</p>'));
}
function renderAjustes(){
  var C=sget("cfg")||{},th=(function(){try{return localStorage.getItem("pvm:theme")||"auto";}catch(e){return "auto";}})();
  var seg=function(attr,cur,opts){return '<div class="seg ajseg" role="group">'+opts.map(function(o){return '<button type="button" '+attr+'="'+o[0]+'" aria-pressed="'+(cur===o[0])+'">'+o[1]+'</button>';}).join("")+'</div>';};
  /* agrupado (13 dic 2026): lo de todos los días arriba; claves, IA y referencias al final */
  /* 18 dic 2026: desde Más se abre una sola sección (ajTab); sin ajTab (p. ej. desde la bienvenida) se ve todo */
  var h='',one=!!ajTab,grp=function(t){h+=one?'':'<h3 class="ajg">'+AJT[t]+'</h3>';return !one||ajTab===t;},nOn=avCats().filter(function(c){return avCatOn(c[0]);}).length;
  $("ajh").textContent=AJT[ajTab]||"Ajustes";
  if(grp("General")){
  h+=ajRow("Unidades y apariencia","",'<div class="ajl"><span><b>Peso corporal</b><small>Los pesos del gym van en lb; en cada ejercicio puedes pasar a kg</small></span>'+seg("data-ajbw",C.bw==="lb"?"lb":"kg",[["kg","kg"],["lb","lb"]])+'</div>'+
    '<div class="ajl"><span><b>Tema</b><small>«Auto» usa el de tu equipo</small></span>'+seg("data-ajth",th,[["auto","Auto"],["light","Claro"],["dark","Oscuro"]])+'</div>'+
    (LG_V.en?'<div class="ajl lga"><span><b>Idioma</b><small>Se guarda solo en este equipo</small></span>'+lgChips()+'</div>':'')+
    '<div class="ajl"><span><b>Sonidos</b><small>Al marcar series, comidas y agua. Solo en este equipo; la alarma del descanso suena aparte</small></span>'+seg("data-ajsnd",String(sndLvl()),[["0","No"],["1","Bajos"],["2","Normales"]])+'</div>');
  var VR=vacR(),vtd=iso(TODAY),vno=VR.i==="2000-01-01",vst=vno?"Sin fechas":VR.f<vtd?"Terminaron":VR.i>vtd?"Programadas":"Activas";
  if(!PF.BV)h+=ajRow("Vacaciones",vst,more("vach","Qué cambia en vacaciones",'<p class="small muted">'+esc(PF.TX.vach||"En estas fechas cambia tu horario. Al terminar, tu horario normal vuelve solo.")+'</p>')+
    '<div class="vacf"><label><span>Desde</span><input type="date" id="vacI" value="'+(vno?"":VR.i)+'"></label><label><span>Último día</span><input type="date" id="vacF" value="'+(vno?"":VR.f)+'"></label></div>'+
    '<div class="gbtns"><button class="btn pri sm" type="button" data-vac="save">Guardar fechas</button>'+(vst==="Activas"?'<button class="btn ghost sm" type="button" data-vac="end">Ya terminaron mis vacaciones</button>':'')+'</div>');
  h+=ajPlan();}
  if(PWA){
    if(grp("Avisos"))h+=ajRow("Avisos",avOn()?"Activos aquí":"",avCard()+more("avcats",'Qué avisos quieres <span class="ftag">'+nOn+' de '+avCats().length+'</span>','<p class="small muted">Vale para todos tus equipos.</p><div class="avcats">'+avCats().map(function(c){var on=avCatOn(c[0]);return '<button type="button" class="avcat" data-avc="'+c[0]+'" aria-pressed="'+on+'"><span class="sw" aria-hidden="true"><i></i></span><span><b>'+c[1]+'</b><small>'+c[2]+'</small></span></button>';}).join("")+'</div>',"ghs"));
    if(grp("Tus datos")){
    h+=ctHTML();                                                                 // cuenta con respaldo (cuenta.js); con cuenta abierta no se ofrece GitHub
    if(!ctOn())h+=ajRow("Sincronización",ghOn()?"Conectada":"Apagada",ghCard(true));
    h+='<div class="card" id="pgbk" style="display:grid;gap:10px"></div>';
    h+=lgAjHTML();                                                               // fase 3: aviso de privacidad y términos
    h+=brHTML();}                                                                // fase 3: borrar mis datos (solo perfiles de la bienvenida)
  }
  if(grp("Acerca")){
    if(PWA&&tanIA())h+=ajRow("IA para la Tanita",gemKey()?"Lista":"",gemKey()&&GEM.chg?gemKeyCard(false,true):gemKey()?'<p class="small muted">Clave guardada. Úsala en Progreso › Cuerpo › <b>Escanear hoja con IA</b>.</p><div class="gbtns"><button class="btn ghost" type="button" data-gem="chg">Cambiar clave</button><button class="btn ghost" type="button" data-gem="off">Borrar clave</button></div>':gemKeyCard(false));
  h+=ajRow("Bibliografía","",'<details class="src-d"><summary>Fuentes de la rutina</summary>'+srcTx(FR.gymsrc)+'</details><details class="src-d"><summary>Fuentes de la dieta</summary>'+srcTx(FR.dietsrc)+'</details>');
  h+=ajRow("Versión","",'<ul class="ajp"><li><span>Versión</span><b class="mono">'+APPV+'</b></li><li><span>Dónde se guardan tus datos</span><b>'+(PWA?(ghOn()?'En este equipo y en tu GitHub':'Solo en este equipo'):'En tu cuenta de Claude')+'</b></li></ul>'+
    (PWA?'<p class="small muted">La app busca versión nueva cada vez que la abres con internet y te avisa cuando está lista. Si no te sale, toca el botón.</p><div class="gbtns"><button class="btn ghost" type="button" data-aj="upd">Buscar actualización</button></div>':''));}
  $("ajbody").innerHTML=h;
  if(PWA)renderBackupCard();
}
document.addEventListener("click",function(e){
  var t=e.target;
  var b=t.closest("[data-ajbw]");if(b){var C=sget("cfg")||{};C.bw=b.dataset.ajbw;sput("cfg",C);renderAjustes();toast("Peso corporal en "+C.bw);return;}
  b=t.closest("[data-ajsnd]");if(b){var sl=+b.dataset.ajsnd;sndSet(sl);renderAjustes();if(sl){ensureAudio();sfx("comida");}toast(sl?"Sonidos "+(sl===2?"normales":"bajos"):"Sonidos apagados");return;}
  b=t.closest("[data-ajth]");if(b){var v=b.dataset.ajth;try{if(v==="auto")localStorage.removeItem("pvm:theme");else localStorage.setItem("pvm:theme",v);}catch(er){}if(v==="auto")document.documentElement.removeAttribute("data-theme");else document.documentElement.setAttribute("data-theme",v);paintTheme();renderAjustes();return;}
  b=t.closest("[data-avc]");if(b){var C2=sget("cfg")||{};C2.avo=C2.avo||{};var c=b.dataset.avc;C2.avo[c]=!avCatOn(c);sput("cfg",C2);renderAjustes();return;}
  b=t.closest("[data-vac]");if(b){var C3=JSON.parse(JSON.stringify(sget("cfg")||{})),vi=($("vacI")||{}).value,vf=($("vacF")||{}).value;
    if(b.dataset.vac==="end"){C3.vac={i:vacR().i,f:iso(addD(TODAY,-1))};}
    else{if(!/^\d{4}-\d\d-\d\d$/.test(vi||"")||!/^\d{4}-\d\d-\d\d$/.test(vf||"")||vf<vi){toast("Revisa las fechas");return;}C3.vac={i:vi,f:vf};}
    if(C3.vac.f<C3.vac.i)C3.vac.i=C3.vac.f;
    sput("cfg",C3);renderAjustes();toast(b.dataset.vac==="end"?"Listo: desde hoy vuelve tu horario normal":"Fechas de vacaciones guardadas");return;}
  b=t.closest("[data-aj]");if(b&&b.dataset.aj==="upd"){toast("Buscando…");verChk(true);}
});

/* ===== medallas: premios por constancia (se calculan de lo que ya anotas; no se guarda nada nuevo en la nube) ===== */
var MDT=[["bro","Bronce"],["pla","Plata"],["oro","Oro"]];
ICON.mfire='<path d="M12 21c-3.6 0-6-2.4-6-5.6 0-3.4 2.6-5 3.4-8.4 1.6 1.2 2.4 2.6 2.4 4.4 1-.6 1.6-1.8 1.8-3.2 2.4 1.8 4.4 4.4 4.4 7.2 0 3.2-2.4 5.6-6 5.6Z"/>';
ICON.mstar='<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.8Z"/>';
ICON.mcal='<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M9 15l2 2 4-4"/>';
ICON.mshield='<path d="M12 3.5l7.5 3v5.5c0 4.5-3.2 7.6-7.5 9-4.3-1.4-7.5-4.5-7.5-9V6.5Z"/><path d="M8.5 12.2l2.4 2.4 4.6-4.6"/>';
ICON.mflag='<path d="M5.5 21V4M5.5 4.5h11l-2.5 4 2.5 4h-11"/>';
ICON.mdrop='<path d="M12 3.5c3.2 4 6 7.4 6 10.6a6 6 0 0 1-12 0c0-3.2 2.8-6.6 6-10.6Z"/>';
ICON.mtrophy='<path d="M7.5 4h9v5a4.5 4.5 0 0 1-9 0Z"/><path d="M7.5 6H4.5a3 3 0 0 0 3 4M16.5 6h3a3 3 0 0 1-3 4M12 13.5V17M8.5 20.5h7M9.5 17h5v3.5h-5z"/>';
ICON.mstack='<path d="M4 17.5h16M6 13.5h12M8 9.5h8M10 5.5h4"/>';
ICON.mbody='<circle cx="12" cy="4.8" r="2"/><path d="M5 9.5h14M12 9.5V15M9 21l3-6 3 6"/>';
var MDG=[["gym","Gym"],["die","Dieta y hábitos"],["fue","Fuerza"],["cue","Cuerpo"]];
/* familia: [id, grupo, nombre, ícono, [bronce, plata, oro], unidad, qué cuenta] */
var MDF=[
  ["ses","gym","Entrenos","gym",[10,50,150],"entrenos",NOGYM?"Días en que hiciste el deporte que te tocaba.":"Días de gym con al menos la mitad de las series."],
  ["com","gym","Rutina completa","check",[5,25,75],"rutinas","Días en que marcaste todas las series de la rutina."],
  ["sem","gym","Semanas ganadas","mcal",[2,6,20],"semanas","Semanas en que cumpliste el modo que elegiste (completa, ocupada o supervivencia)."],
  ["dos","gym","Nunca faltar dos veces","mshield",[14,42,84],"días","Tiempo sin faltar a dos entrenos seguidos. Una falta suelta no rompe nada."],
  ["blq","gym","Bloque terminado","mflag",[1,2,4],"bloques","Bloques de 6 semanas con al menos 5 semanas ganadas."],
  ["die","die","Días de dieta","meal",[7,30,90],"días","Días con todas las comidas menos una marcadas."],
  ["rac","die","Racha en verde","mfire",[3,7,21],"días","Tu mejor racha de días seguidos con gym y dieta cumplidos."],
  ["per","die","Semana perfecta","mstar",[1,4,10],"semanas","Semanas con los 7 días en verde."],
  ["agu","die","Agua","mdrop",[7,30,90],"días","Días en que llegaste a tu meta de agua."],
  ["cre","die","Creatina","cre",[7,30,90],"días seguidos","Tu mejor racha de días seguidos con creatina."],
  ["rec","fue","Récords","mtrophy",[5,25,75],"récords","Veces que superaste tu mejor serie de un ejercicio (1RM estimado)."],
  ["vol","fue","Peso movido","mstack",[250000,1000000,2500000],"lb","Peso × reps de todas tus series marcadas."],
  ["hor","fue","Horas de gym","prep",[10,50,150],"horas","Tiempo que marcó el cronómetro de tus entrenos."],
  ["pes","cue","Peso anotado","scale",[10,30,90],"registros","Veces que registraste tu peso."],
  ["tan","cue",PF.BV?"Mediciones":"Tanita","chart",[1,3,6],"mediciones",PF.TX.mdTan||(PF.BV?"Veces que mediste tu músculo y tu grasa, después de la primera.":"Mediciones de Tanita después de la primera.")],
  ["mus","cue","Músculo ganado","mbody",[1,2,3],"kg",PF.TX.mdMus||(PF.BV?"Músculo de tu última medición contra la primera.":"Masa muscular de tu última Tanita contra la primera.")]
];
/* creatina: solo cuenta entre las medallas de quien la toma o la tomó */
/* solo las medallas que esta persona puede ganar (22 dic 2026). Lo ya ganado se queda siempre. Sin PF.BV salen todas */
function mdSobra(){var o={};if(!PF.BV)return o;var D=PF.DIETA,q=function(L){L.forEach(function(k){o[k]=1;});};
  if(!tmTodas().some(function(t){return t.id==="cre";}))q(["cre"]);
  if(NOGYM)q(["com","sem","blq","rec","vol","hor"]);          /* sin gym no hay series, pesos ni bloques */
  if(D&&D.porSalud)q(["die","rac","per"]);                    /* la app no le da dieta */
  if(SN)q(["agu","pes","tan","mus"]);else{if(!agM())q(["agu"]);if(!tanList().length)q(["tan","mus"]);}
  return o;}
function mdL(){var X=mdSobra(),G=PF.BV?mdGet("got")||{}:{};return MDF.filter(function(f){return !X[f[0]]||(G[f[0]]>=0&&!(SN&&f[1]==="cue"));});}
function mdStats(){
  var v={ses:0,com:0,sem:0,dos:0,blq:0,die:0,rac:0,per:0,agu:0,cre:0,rec:0,vol:0,hor:0,pes:0,tan:0,mus:0};
  var D=collectDays(),best={},min=0,cr=0,miss=0,run0=null,pzr=0;
  for(var d=day0(START);ddiff(d,TODAY)<=0;d=addD(d,1)){
    var st=dayStat(d),dd=sget(dk(d)),isT=st.isT;
    /* pausa (finales): no suma ni rompe rachas; esos días no cuentan en "nunca faltar dos veces" */
    if(st.pz&&!st.go&&!st.fo){if(dd&&dd.m&&dd.m.cre){cr++;if(cr>v.cre)v.cre=cr;}if(run0)pzr++;continue;}
    if(st.go)v.ses++;
    if(st.fo)v.die++;
    var tot=planTotal(d);if(tot>0&&doneSets(d)>=tot)v.com++;
    if(dd&&agM()&&waterMl(dd)>=Math.min(agM(),3000))v.agu++;
    if(dd&&dd.m&&dd.m.cre){cr++;if(cr>v.cre)v.cre=cr;}else if(!isT)cr=0;
    if(dd&&dd.ss&&dd.se&&dd.se>dd.ss)min+=Math.min(300,(dd.se-dd.ss)/60000);
    /* nunca faltar dos veces: días de gym planeados; hoy solo cuenta si ya lo cumpliste */
    if(st.gd&&!(isT&&!st.go)){if(st.go){miss=0;if(!run0){run0=d;pzr=0;}}else{miss++;if(miss>=2)run0=null;}}
    if(run0){var len=ddiff(d,run0)+1-pzr;if(len>v.dos)v.dos=len;}
  }
  v.rac=dstreaks().best;v.hor=Math.floor(min/60);
  /* récords y volumen, en el orden de los días */
  Object.keys(D).sort().forEach(function(dt){if(dt<iso(START)||dt>iso(TODAY))return;var s=D[dt].s||{};
    Object.keys(s).forEach(function(id){var e1=0;(s[id]||[]).forEach(function(r){if(!rowDone(r))return;var q=asSet(id,r),lb=asCarga(id,q);if(lb>0&&q[1]>0){v.vol+=lb*q[1];e1=Math.max(e1,e1rm(lb,q[1]));}});
      if(e1>0&&!ogDoc(D[dt])){if(best[id]&&e1>best[id]+0.05)v.rec++;if(!best[id]||e1>best[id])best[id]=e1;}});});
  v.vol=Math.round(v.vol);
  /* semanas y bloques */
  var won=[];
  for(var m=mondayOf(START);ddiff(m,TODAY)<=0;m=addD(m,7)){var sun=addD(m,6),end=ddiff(sun,TODAY)>0?TODAY:sun,c=dcount(m,end),WGm=wkGoal(m),goal=WGm.goal;
    /* semana entera en pausa: ni ganada ni perdida (null) */
    if(WGm.pz>=7||NORUT){won.push(null);continue;}
    var w=c.g>=goal;won.push(w);if(w)v.sem++;if(ddiff(sun,TODAY)<=0&&c.b===7)v.per++;}
  /* bloque: 5 de 6 semanas ganadas; si hubo semanas en pausa, todas menos una de las que sí contaron (mínimo 3) */
  for(var b=0;b+6<=won.length;b+=6){var bw0=won.slice(b,b+6),val=bw0.filter(function(x){return x!==null;}).length,n=bw0.filter(function(x){return x===true;}).length,bend=addD(START,(b+6)*7-1);if(val>=3&&n>=Math.min(5,val-1)&&ddiff(bend,TODAY)<=0)v.blq++;}
  /* cuerpo */
  /* solo hasta TODAY (mdBack regresa el reloj para fechar medallas viejas) */
  var tI=iso(TODAY);v.pes=(getDoc("weights",{e:[]}).e||[]).filter(function(r){return r[0]<=tI;}).length;
  var TL=tanList().filter(function(x){return x.d<=tI;});v.tan=Math.max(0,TL.length-1);
  var lt=TL[TL.length-1],t0=TL[0];if(lt&&t0&&lt.d!==t0.d&&typeof lt.mm==="number"&&typeof t0.mm==="number")v.mus=Math.max(0,Math.round((lt.mm-t0.mm)*10)/10);
  return v;
}
var MD1={bloques:"bloque",semanas:"semana",mediciones:"medición"};
function mdU(f,n){return n===1&&MD1[f[5]]?MD1[f[5]]:f[5];}
function mdTier(f,val){var t=-1;f[4].forEach(function(x,i){if(val>=x)t=i;});return t;}
function mdNum(f,n){if(f[0]==="vol")return n>=1e6?fmt1.format(Math.round(n/1e5)/10)+" M":fmtI.format(Math.round(n/1000))+" mil";return f[0]==="mus"?fmt1.format(n):fmtI.format(n);}
function mdGet(k){try{var x=JSON.parse(localStorage.getItem("pvmmd:"+k)||"null");return x&&typeof x==="object"&&!Array.isArray(x)?x:null;}catch(e){return null;}}
function mdSet(k,o){try{localStorage.setItem("pvmmd:"+k,JSON.stringify(o));}catch(e){}}
function mdSVG(t,icon,cl){var col=t<0?"var(--line2)":"var(--md-"+MDT[t][0]+")";
  return '<svg class="mdsvg'+(cl?' '+cl:'')+'" viewBox="0 0 48 56" aria-hidden="true"><path d="M15 2h7l4 14h-7z M26 2h7l-4 14h-7z" fill="'+(t<0?'var(--line)':'var(--md-rib)')+'"/>'+
    '<circle cx="24" cy="33" r="19" fill="'+col+'"/><circle cx="24" cy="33" r="15" fill="none" stroke="'+(t<0?'var(--surface)':'rgba(255,255,255,.45)')+'" stroke-width="1.5"/>'+
    '<g transform="translate(14 23) scale(.8333)" fill="none" stroke="'+(t<0?'var(--faint)':'#1B1F23')+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+ICON[icon]+'</g></svg>';}
/* cuándo ganaste cada nivel (18 dic 2026, "no sé cuál fue la que me gané"): pvmmd:when = {id:[fecha bronce, plata, oro]}, solo en el equipo */
function mdWhen(){var w=mdGet("when")||{},o={};Object.keys(w).forEach(function(k){var a=w[k];if(Array.isArray(a))o[k]=[0,1,2].map(function(i){return typeof a[i]==="string"&&/^\d{4}-\d\d-\d\d$/.test(a[i])?a[i]:null;});});return o;}
/* medallas que ya tenías sin fecha: busca el primer día en que alcanzaste cada nivel (búsqueda binaria; el reloj se regresa un rato y se restablece) */
function mdBack(v,W){var need=[];mdL().forEach(function(f){var t=mdTier(f,v[f[0]]);for(var i=0;i<=t;i++)if(!(W[f[0]]&&W[f[0]][i]))need.push([f,i]);});
  if(!need.length)return false;
  var T0=TODAY,memo={},n=ddiff(TODAY,START);if(n<0)return false;
  var at=function(k){if(!(k in memo)){TODAY=addD(START,k);try{memo[k]=mdStats();}catch(e){memo[k]=null;}finally{TODAY=T0;}}return memo[k];};
  need.forEach(function(q){var f=q[0],i=q[1],lo=0,hi=n,ok=function(k){var x=at(k);return !!x&&mdTier(f,x[f[0]])>=i;};
    if(!W[f[0]])W[f[0]]=[null,null,null];
    if(!ok(hi)){W[f[0]][i]=iso(TODAY);return;}
    while(lo<hi){var m=(lo+hi)>>1;if(ok(m))hi=m;else lo=m+1;}
    W[f[0]][i]=iso(addD(START,lo));});
  return true;}
var mdOpen=null;
function mdAgo(dt){var n=ddiff(TODAY,fromIso(dt));return n<=0?"hoy":n===1?"ayer":"hace "+n+" días";}
function mdNext(f,val,t){var nx=t<2?f[4][t+1]:null;return nx?{nx:nx,pr:Math.min(100,Math.round(val/nx*100)),tx:mdNum(f,val)+' de '+mdNum(f,nx)+' '+mdU(f,nx)+' para '+MDT[t+1][1].toLowerCase()}:null;}
function renderMedallas(){var el=$("pgmed");if(!el)return;collectDays();
  var v=mdStats(),nw=mdGet("new")||{},W=mdWhen(),got=0,tot=mdL().length*3,h="",cnt=[0,0,0],won=[];
  if(mdBack(v,W))mdSet("when",W);
  mdL().forEach(function(f){var t=mdTier(f,v[f[0]]);got+=t+1;for(var i=0;i<=t;i++){cnt[i]++;won.push([f,i,(W[f[0]]||[])[i]||""]);}});
  /* la más reciente primero; empate el mismo día: el nivel más alto */
  won.sort(function(a,b){return a[2]<b[2]?1:a[2]>b[2]?-1:b[1]-a[1];});
  /* "nueva" = el nivel más alto de esa medalla, ganado en los últimos 7 días */
  var isNew=function(f,i){var d=(W[f[0]]||[])[i];return i===mdTier(f,v[f[0]])&&!!d&&ddiff(TODAY,fromIso(d))<7;};
  h+='<div class="sec-h"><span class="eyebrow">'+got+' de '+tot+' ganadas</span></div>';                 /* el título "Medallas" ya está arriba (subpágina de Más) */
  h+='<div class="mdsum" aria-label="'+cnt[2]+' de oro, '+cnt[1]+' de plata, '+cnt[0]+' de bronce">'+[2,1,0].map(function(i){return '<span><i class="'+MDT[i][0]+'"></i><b>'+cnt[i]+'</b> '+MDT[i][1].toLowerCase()+'</span>';}).join("")+'</div>';
  /* la última que ganaste, grande */
  var L=won[0];
  if(L){var f=L[0],t=mdTier(f,v[f[0]]),nx=mdNext(f,v[f[0]],t);
    h+='<div class="mdhero"><span class="eyebrow">Tu última medalla'+(isNew(f,L[1])?' <em class="mdnew in">nueva</em>':'')+'</span><div class="mdhr">'+mdSVG(L[1],f[3],"big")+
      '<div><b class="mdhn">'+esc(f[2])+'</b><span class="mdl '+MDT[L[1]][0]+'">'+MDT[L[1]][1]+'</span>'+
      '<small>'+(L[2]?'Ganada '+mdAgo(L[2])+' · '+fmtD(L[2]):'Ganada antes')+'</small></div></div>'+
      (nx?'<div class="mdp"><i style="width:'+nx.pr+'%"></i></div><small class="mdnx">'+nx.tx+'</small>':'<small class="mdnx">Ya tienes el oro.</small>')+'</div>';
    var more=won.slice(1).filter(function(x){return isNew(x[0],x[1]);});
    if(more.length)h+='<p class="small muted mdalso">También esta semana: '+more.slice(0,3).map(function(x){return esc(x[0][2])+' ('+MDT[x[1]][1].toLowerCase()+')';}).join(", ")+(more.length>3?' y '+(more.length-3)+' más':'')+'.</p>';
  }else{var best=null;mdL().forEach(function(f){var p=v[f[0]]/f[4][0];if(!best||p>best[1])best=[f,p];});
    if(best){var bf=best[0],bn=mdNext(bf,v[bf[0]],-1);h+='<div class="mdhero"><span class="eyebrow">Aún no tienes medallas</span><div class="mdhr">'+mdSVG(-1,bf[3],"big")+'<div><b class="mdhn">La más cercana: '+esc(bf[2])+'</b><small>'+bn.tx+'</small></div></div><div class="mdp"><i style="width:'+bn.pr+'%"></i></div></div>';}}
  /* todas, chiquitas; un toque abre el detalle */
  MDG.forEach(function(g){var fs=mdL().filter(function(f){return f[1]===g[0];});if(!fs.length)return;
    h+='<h4 class="mdg">'+(g[0]==="gym"?GYT:g[1])+'</h4><div class="mdgrid">';
    fs.forEach(function(f){var val=v[f[0]],t=mdTier(f,val),nwT=t>=0&&isNew(f,t),op=mdOpen===f[0],lbl=t<0?'Sin ganar':MDT[t][1];
      h+='<button type="button" class="md'+(t<0?' off':'')+(nwT?' nw':'')+(op?' on':'')+'" data-md="'+f[0]+'" aria-expanded="'+op+'" aria-label="'+esc(f[2])+': '+lbl+(nwT?', nueva':'')+'">'+
        (nwT?'<em class="mdnew" aria-hidden="true">nueva</em>':'')+mdSVG(t,f[3])+'<b>'+esc(f[2])+'</b><span class="mdl'+(t<0?'':' '+MDT[t][0])+'">'+lbl+'</span></button>';
      if(op){var nx=mdNext(f,val,t),wd=W[f[0]]||[];
        h+='<div class="mddet">'+'<p class="small">'+f[6]+'</p>'+
          (nx?'<div class="mdp"><i style="width:'+nx.pr+'%"></i></div><small>'+nx.tx+'</small>':'<small>Completa · '+mdNum(f,val)+' '+f[5]+'</small>')+
          '<ul class="mdlv">'+[0,1,2].map(function(i){return '<li class="'+(i<=t?MDT[i][0]:'no')+'"><i></i><span>'+MDT[i][1]+' · '+mdNum(f,f[4][i])+' '+mdU(f,f[4][i])+'</span><span>'+(i<=t?(wd[i]?fmtD(wd[i]):'ganada'):'')+'</span></li>';}).join("")+'</ul></div>';}});
    h+='</div>';});
  el.innerHTML=h;
  if(Object.keys(nw).length){mdSet("new",{});mdDot();}
}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("#pgmed [data-md]");if(!b)return;mdOpen=mdOpen===b.dataset.md?null:b.dataset.md;renderMedallas();var n=document.querySelector('#pgmed [data-md="'+b.dataset.md+'"]');if(n)n.focus({preventScroll:true});});
function mdNew(){return !!Object.keys(mdGet("new")||{}).length;}
function mdDot(){var on=mdNew(),b=document.querySelector('#pgseg [data-pg="med"]');if(b)b.classList.toggle("dot",on);var m=$("masdot");if(m)m.hidden=!on;}
/* revisa si ganaste algo nuevo y avisa con un toast */
var mdT=0;
function mdSoon(){clearTimeout(mdT);mdT=setTimeout(mdCheck,1800);}
function mdCheck(){var v;try{v=mdStats();}catch(e){return;}
  var had=mdGet("got"),first=!had,got=had||{},nw=mdGet("new")||{},fresh=[];
  var W=mdWhen(),wc=false;
  mdL().forEach(function(f){var t=mdTier(f,v[f[0]]),p=got[f[0]]!=null?got[f[0]]:-1;if(t>p){fresh.push([f,t]);nw[f[0]]=t;
    /* la primera vez no sabemos la fecha: la busca mdBack() al abrir Medallas */
    if(!first){if(!W[f[0]])W[f[0]]=[null,null,null];for(var i=Math.max(0,p+1);i<=t;i++)if(!W[f[0]][i]){W[f[0]][i]=iso(TODAY);wc=true;}}}got[f[0]]=Math.max(t,p);});
  mdSet("got",got);if(wc)mdSet("when",W);
  if(!fresh.length){mdDot();return;}
  mdSet("new",nw);mdDot();
  if(view==="progreso"&&pgSeg==="med"){renderMedallas();}
  /* rediseño 14 dic 2026: ya no sale un aviso encima de la pantalla; solo el punto en Más */
  if(view==="mas")renderMas();
}
var R={hoy:renderHoy,entreno:renderEntreno,comida:renderComida,progreso:renderProgreso,mas:renderMas,amigos:function(){if(typeof renderAmigos==="function")renderAmigos();},guia:renderGuia,ajustes:renderAjustes};
/* Más (rediseño 14 dic 2026; ordenado 18 dic 2026): lo que no se usa a diario. Una línea por renglón; cada uno abre su propia
   subpágina con "‹ regresar" fijo arriba (también regresa el botón atrás del navegador y deslizar desde la orilla izquierda). */
var MASL=[
  ["Tu día",[["hor","Tu horario","clock"],["dep","Tus deportes","ball"],["tom","Mis tomas","cre"],["pau","Pausar mi plan","moon"],["zon","Zonas que cuido","heart"]]],
  ["Tu progreso",[["pg:en","Tu entrenador","chart"],["pg:fot","Fotos","camera"],["pg:med","Medallas","medal"],["blk","Revisión del bloque","chart"],["tec","Cámara de técnica (prueba)","camera"]]],
  ["Aprende",[["guia","Guía para empezar","book"]]],
  ["Ajustes",[["aj:General","General","gear"],["aj:Avisos","Avisos","bell"],["aj:Tus datos","Tus datos y respaldo","cloud"],["aj:Acerca","Acerca de la app","info"]]]];
function masVal(k){if(k==="pau")return pzMasVal();if(k==="zon")return zuMasVal();if(k==="tom")return tmMasVal();if(k==="dep")return depMasVal();if(k==="hor")return horMasVal();if(k==="aj:Avisos")return avOn()?"Activos":"";if(k==="aj:Tus datos")return ghOn()?"Sincronizada":ctOn()?"Con respaldo":"";return "";}
function renderMas(){
  var md=mdNew();
  var bf=document.activeElement&&document.activeElement.id==="busq";
  $("v-mas").innerHTML='<div class="sec-h"><h2>Más</h2></div>'+'<button type="button" class="card ornew" data-mas="guia"><span aria-hidden="true">'+ic("book")+'</span><span><b>¿Eres nuevo?</b><small>La guía te explica la app en 2 minutos.</small></span><span class="chv" aria-hidden="true">›</span></button>'+busHTML()+'<div id="masgr" class="masgr">'+MASL.map(function(G){var it=G[1].filter(function(x){return (PWA||!/^aj:(Avisos|Tus datos)/.test(x[0]))&&(x[0]!=="zon"||zuOn())&&(x[0]!=="tec"||tecOn());});return '<div class="masg"><h3 class="ajg">'+G[0]+'</h3><div class="card masl">'+it.map(function(x){
    var v=PWA||/^(hor|dep|tom|pau|zon)$/.test(x[0])?masVal(x[0]):'';
    return '<button type="button" class="masi" data-mas="'+x[0]+'"><span class="mic">'+ic(x[2])+'</span><b class="mtx">'+x[1]+(x[0]==="pg:med"&&md?' <i class="mdot" aria-label="nueva"></i>':'')+'</b>'+(v?'<span class="mval">'+v+'</span>':'')+'<span class="chv" aria-hidden="true">›</span></button>';}).join("")+'</div></div>';}).join("")+
    '<p class="small muted" style="text-align:center">Versión '+APPV+'</p></div>';
  busPinta();   /* buscar ajustes (src/buscar.js): si estabas escribiendo, no se pierde el teclado al repintar */
  if(bf){var q=$("busq");if(q){q.focus();try{q.setSelectionRange(q.value.length,q.value.length);}catch(e){}}}
}
$("v-mas").addEventListener("click",function(e){var b=e.target.closest("[data-mas]");if(!b)return;var a=b.dataset.mas;
  if(a==="hor"){horAbrir();return;}
  if(a==="dep"){depAbrir();return;}
  if(a==="tom"){tmAbrir();return;}
  if(a==="pau"){pzAbrir();return;}
  if(a==="zon"){zuAbrir();return;}
  if(a==="tec"){tecAbrir();return;}
  if(a==="guia"){show("guia");return;}
  if(a==="blk"){goBlk();return;}
  if(a.indexOf("pg:")===0){show("progreso",{sub:a.slice(3)});return;}
  if(a.indexOf("aj:")===0){show("ajustes",{aj:a.slice(3)});return;}
});
/* subpáginas: Guía, Ajustes y las de Progreso abiertas desde Más. subFrom = la pestaña de donde vienes (a donde regresa "‹"). */
var NAVN={hoy:"Hoy",entreno:"Entreno",comida:"Comida",progreso:"Progreso",amigos:"Amigos",mas:"Más"},subFrom="mas",subHist=false,popSkip=0;
function inSub(){return view==="guia"||view==="ajustes"||(view==="progreso"&&pgSub);}
function goBack(){show(NAVN[subFrom]?subFrom:"mas");}
document.addEventListener("click",function(e){var b=e.target.closest("[data-back]");if(b){e.preventDefault();goBack();}});
/* botón atrás del navegador / Android: la subpágina deja una entrada en el historial */
window.addEventListener("popstate",function(){subHist=false;if(popSkip){popSkip--;return;}if(inSub())goBack();});
/* deslizar desde la orilla izquierda regresa (la app de inicio del iPhone no tiene gesto propio) */
(function(){var x0=null,y0=0;
  document.addEventListener("touchstart",function(e){var t=e.touches[0];x0=inSub()&&e.touches.length===1&&t.clientX<28?t.clientX:null;y0=t.clientY;},{passive:true});
  document.addEventListener("touchend",function(e){if(x0==null)return;var t=e.changedTouches[0],dx=t.clientX-x0,dy=Math.abs(t.clientY-y0);x0=null;if(dx>70&&dy<60&&inSub())goBack();},{passive:true});
})();
/* animación de entrada: se pone la clase un momento y se quita, así lo que se vuelve a pintar después no se anima de nuevo */
function vin(el){if(!el)return;el.classList.remove("vin");void el.offsetWidth;el.classList.add("vin");clearTimeout(el._vt);el._vt=setTimeout(function(){el.classList.remove("vin");},700);}
/* o.sub = subpágina de Progreso (cu, fot, med, blk); o.aj = sección de Ajustes (sin ella se ve todo Ajustes) */
var navHeal=null; /* lo pone el arreglo de la barra en iPhone (más abajo): reacomoda lo fijo al cambiar de pestaña */
function show(v,o){o=o||{};
  var was=inSub(),from=view;
  if(v==="progreso"){pgSub=!!o.sub;pgSeg=o.sub||pgMain;if(o.sub==="blk")pgMore=false;}else pgSub=false;
  if(v==="ajustes")ajTab=o.aj||null;
  view=v;
  var sub=inSub();
  if(sub&&!was)subFrom=NAVN[from]?from:"mas";
  if(sub&&!subHist&&window.history&&history.pushState){try{history.pushState({pvsub:1},"");subHist=true;}catch(er){}}
  if(!sub&&subHist){subHist=false;try{popSkip++;history.back();}catch(er){popSkip=0;}}
  Object.keys(R).forEach(function(k){$("v-"+k).hidden=k!==v;});
  var nv=sub?subFrom:v;
  $("nav").querySelectorAll("button").forEach(function(b){if(b.dataset.v===nv)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");});
  var mp=$("maspill");if(mp){if(nv==="mas")mp.setAttribute("aria-current","page");else mp.removeAttribute("aria-current");}
  $("topback").hidden=!sub;$("brand").hidden=sub;$("topbackt").textContent=NAVN[subFrom]||"Más";
  R[v]();window.scrollTo(0,0);vin($("v-"+v));if(navHeal)navHeal(120);
  if(v==="comida"&&typeof orTip==="function")orTip("comida");
  if(v==="entreno"){var first=document.querySelector("#exlist .ex:not(.fold)");if(first&&doneSets(TODAY)>0)first.scrollIntoView({block:"center"});}
}
$("hero").addEventListener("click",function(e){
  if(e.target.closest("[data-mpick]")){mpick=!mpick;rpick=false;renderHero();return;}
  if(e.target.closest("[data-rpick]")){rpick=!rpick;mpick=false;renderHero();return;}
  var rb=e.target.closest("[data-rk]");if(rb){var nk=rb.dataset.rk;setRK(selDay,nk);rpick=false;if(ddiff(selDay,TODAY)<=0){wsel=nk;wtoday=false;wfor=sameDay(selDay,TODAY)?null:selDay;}renderAll();toast("Ese día queda como "+GD[nk].t.toLowerCase());return;}
  var b=e.target.closest("[data-mn]");if(!b)return;
  var d=selDay,dd=dayDoc(d),i=+b.dataset.mn;
  var V=DV(d);if(i===V.weekMenu(d))delete dd.mn;else dd.mn=i;dd._auth=Date.now();saveDay(d);mpick=false;renderHoy();
  toast(i===V.weekMenu(d)?"De vuelta al menú que tocaba":"Ese día queda con el Menú "+V.lab(i));
});
$("maspill").addEventListener("click",function(){fx(this,"navb",350);show("mas");});
$("nav").addEventListener("click",function(e){var b=e.target.closest("[data-v]");if(!b)return;fx(b,"navb",350);if(b.dataset.v==="hoy"&&view==="hoy"){selDay=TODAY;}show(b.dataset.v);});
/* repintar todo (sync, cambios de modo…) no debe mover la página: se guarda y se regresa el scroll */
function renderAll(){if(pfReload())return;var y=window.scrollY;sessAutoClose();R[view]();sessUI();if(Math.abs(window.scrollY-y)>1)window.scrollTo(0,y);}
/* iPhone (iOS 26): con el teclado abierto la barra de abajo se desacomoda y se queda a media página, y al cerrarlo la página brinca.
   Mientras escribes se esconde la barra (clase kb en <html>). Al cerrar el teclado se espera a que termine de bajar (la altura
   de la pantalla deja de cambiar) y entonces se reacomoda: Safari a veces se queda con la altura "con teclado" y deja la barra
   y el cronómetro flotando a media pantalla. Se le obliga a volver a medir; si aun así no se corrige, se bajan a mano (--vvfix).
   Segunda forma del mismo error (28 dic 2026, WebKit 297779): la altura sí regresa, pero la pantalla se queda recorrida
   (visualViewport.offsetTop no vuelve a 0) y todo lo fijo queda más arriba: las pestañas a media página y la barra de arriba
   fuera de la vista. Ese tanto se suma a --vvfix y también baja lo de arriba (--vvtop). */
(function(){
  var root=document.documentElement,kbT=0,kbEl=null,fixT=0,vv=window.visualViewport,best={},lastHeal=0;
  function isTxt(el){return !!el&&(el.tagName==="TEXTAREA"||el.tagName==="SELECT"||(el.tagName==="INPUT"&&!/^(checkbox|radio|button|submit|file|range|color|hidden)$/.test(el.type)));}
  function typing(){return isTxt(document.activeElement);}
  function standalone(){return (window.matchMedia&&matchMedia("(display-mode: standalone)").matches)||navigator.standalone===true;}
  /* alto que debería tener la app sin teclado: el mayor visto con este ancho (al girar el teléfono cambia el ancho) */
  function fullH(){return best[window.innerWidth]||window.innerHeight;}
  function zoomed(){return !!vv&&vv.scale>1.01;}
  /* lo fijo (barra, cronómetro) se acomoda según innerHeight, así que esa es la altura que se compara */
  function curH(){return window.innerHeight;}
  function note(){if(!typing()){var w=window.innerWidth;best[w]=Math.max(best[w]||0,window.innerHeight);}}
  /* cuánto se quedó recorrida la pantalla (sin teclado ni zoom debe ser 0) */
  function shift(){var o=vv&&!zoomed()&&standalone()?Math.round(vv.offsetTop):0;return o>4?o:0;}
  function setVar(k,px){var c=root.style.getPropertyValue(k),v=px>0?Math.round(px)+"px":"";if(c!==v)v?root.style.setProperty(k,v):root.style.removeProperty(k);}
  function setFix(px,top){setVar("--vvfix",px);setVar("--vvtop",top||0);}
  /* diferencia grande de altura = la de "con teclado", no la franja de ~60 px del otro error */
  function fixNow(){var gap=fullH()-curH(),o=shift();setFix((gap>100?gap:0)+o,o);}
  /* obliga a Safari a recolocar lo fijo: empujón de 1 px al scroll y, si la altura sigue chica, ocultar y mostrar la barra */
  function heal(){
    if(typing()||zoomed()){setFix(0);return;}
    lastHeal=Date.now();
    var y=window.scrollY,max=Math.max(0,root.scrollHeight-window.innerHeight);y=Math.min(Math.max(0,y),max);
    window.scrollTo(0,y>0?y-1:y+1);window.scrollTo(0,y);
    /* lo demás solo en la app de inicio: en Safari normal la altura cambia sola al esconderse la barra del navegador */
    if(!standalone()){note();return;}
    ["nav","timer"].forEach(function(id){var n=$(id);if(n){var d=n.style.display;n.style.display="none";void n.offsetHeight;n.style.display=d;}});
    var gap=fullH()-curH();
    /* si ya está acomodada a mano no se vuelve a ocultar la página en cada desplazamiento */
    if(gap>4||(shift()&&!root.style.getPropertyValue("--vvtop"))){var b=document.body,bd=b.style.display;b.style.display="none";void b.offsetHeight;b.style.display=bd;window.scrollTo(0,y);}
    note();
    /* si Safari sigue mal, se baja a mano */
    fixNow();
  }
  /* espera a que la pantalla deje de cambiar de alto (el teclado tarda ~0.3 s en bajar) y entonces reacomoda */
  function healSoon(ms){clearTimeout(fixT);fixT=setTimeout(heal,ms==null?350:ms);}
  navHeal=function(ms){if(!root.classList.contains("kb"))healSoon(ms);};
  function settle(){
    var el=kbEl;kbEl=null;root.classList.remove("kb");
    heal();
    if(el&&el.isConnected&&el.getBoundingClientRect){var r=el.getBoundingClientRect(),nav=$("nav"),nh=nav?nav.offsetHeight:0,max=Math.max(0,root.scrollHeight-window.innerHeight);
      if(r.bottom>window.innerHeight-nh-8||r.top<60)window.scrollTo(0,Math.max(0,Math.min(max,window.scrollY+r.top-(window.innerHeight-nh)/2)));}
    /* y otra vez cuando el teclado ya terminó de bajar del todo */
    healSoon(600);
  }
  note();
  document.addEventListener("focusin",function(e){if(!isTxt(e.target))return;clearTimeout(kbT);clearTimeout(fixT);setFix(0);kbEl=e.target;root.classList.add("kb");});
  document.addEventListener("focusout",function(e){if(!isTxt(e.target))return;clearTimeout(kbT);kbT=setTimeout(function(){if(typing()){kbEl=document.activeElement;return;}settle();},350);});
  /* el campo puede desaparecer al repintar (por ejemplo al palomear la serie) sin que llegue focusout: se revisa seguido */
  setInterval(function(){if(root.classList.contains("kb")&&!typing()){clearTimeout(kbT);settle();}},1000);
  if(vv){var vh0=vv.height,kbUp=false;vv.addEventListener("resize",function(){var h=vv.height,on=root.classList.contains("kb");
    if(!on){if(!kbUp)vh0=Math.max(vh0,h);healSoon();return;}
    if(h<vh0-120){kbUp=true;return;}
    if(kbUp&&h>vh0-40){kbUp=false;clearTimeout(kbT);kbT=setTimeout(function(){if(typing())document.activeElement.blur();else settle();},150);}});
    vv.addEventListener("scroll",function(){if(root.style.getPropertyValue("--vvtop")&&!typing())fixNow(); /* si Safari se corrige solo, se quita al momento */
      if(!root.classList.contains("kb"))healSoon(250);});}
  window.addEventListener("resize",function(){if(!typing())healSoon();});
  window.addEventListener("orientationchange",function(){healSoon(500);});
  window.addEventListener("pageshow",function(){healSoon(100);});
  document.addEventListener("visibilitychange",function(){if(!document.hidden)healSoon(300);});
  /* al terminar de desplazar la página también se revisa (Safari corrige o descompone lo fijo al hacer scroll) */
  var scT=0;window.addEventListener("scroll",function(){if(root.classList.contains("kb"))return;clearTimeout(scT);scT=setTimeout(function(){if(Date.now()-lastHeal<500||!standalone())return;if(fullH()-curH()>4||shift()||root.style.getPropertyValue("--vvfix"))heal();},200);},{passive:true});
})();
$("blkpill").addEventListener("click",function(){show("entreno");});
/* en el iPhone no hay "hover": al tocar el punto de sincronización se explica qué significa */
$("syncpill").addEventListener("click",function(){toast(this.title);});

/* tema */
function curTheme(){var a=document.documentElement.getAttribute("data-theme");if(a)return a;return window.matchMedia&&window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";}
function paintTheme(){var t=$("theme");if(t)t.innerHTML=ic(curTheme()==="dark"?"sun":"moon");}
(function(){var t=null;try{t=localStorage.getItem("pvm:theme");}catch(e){}if(t)document.documentElement.setAttribute("data-theme",t);paintTheme();})();
if($("theme"))$("theme").addEventListener("click",function(){var n=curTheme()==="dark"?"light":"dark";document.documentElement.setAttribute("data-theme",n);try{localStorage.setItem("pvm:theme",n);}catch(e){}paintTheme();});

/* reloj: el día cambia a medianoche y "lo que sigue" avanza solo */
setInterval(function(){
  var t=day0(new Date());
  if(+t!==+TODAY){newDay(t);return;}
  if(view==="hoy"&&sameDay(selDay,TODAY)){renderNext();var nw=document.querySelector("#tl .now .tm");if(nw){var n=nowMin();nw.textContent=pad(Math.floor(n/60))+":"+pad(n%60);}}
},30000);
document.addEventListener("visibilitychange",function(){if(document.hidden)return;var t=day0(new Date());if(+t!==+TODAY){newDay(t);}else if(view==="hoy")renderHoy();sessUI();if(TM.end&&$("timer").classList.contains("on")&&!$("timer").classList.contains("end"))tick();});

$("acct").addEventListener("click",function(e){
  var b=e.target.closest("[data-acct]");if(!b)return;var a=b.dataset.acct;
  var again=function(){acctSet("wait");connect();};
  if(a==="retry"){again();return;}
  window.claude.use("permissions").then(function(pm){
    if(!pm){again();return;}
    var p=a==="manage"?pm.manage():pm.request(["db","user"]);
    return Promise.resolve(p).then(again,function(){toast("Ábrelo desde el menú Permisos del plan");});
  }).catch(again);
});

/*FASE2*/
/* arranque: si estabas a media sesión, abre Entreno */
setSync("local");
var lastSetAt=(function(){var dd=dayDoc(TODAY);return dd._t||0;})();
sessAutoClose();
var started=sess().st==="on"||(doneSets(TODAY)>0&&GD[TKEY]&&doneSets(TODAY)<planTotal(TODAY)&&(Date.now()-lastSetAt)<90*60000);
$("pgdias").addEventListener("mouseover",function(e){var c=e.target.closest(".dc[data-d]");if(c&&c!==dtipEl)dtipShow(c);});
$("pgdias").addEventListener("mouseleave",dtipHide);
$("pgdias").addEventListener("mouseout",function(e){if(dtipEl&&!(e.relatedTarget&&e.relatedTarget.closest&&e.relatedTarget.closest(".dc[data-d]")))dtipHide();});
$("pgdias").addEventListener("focusin",function(e){var c=e.target.closest(".dc[data-d]");if(c)dtipShow(c);});
$("pgdias").addEventListener("focusout",dtipHide);
window.addEventListener("scroll",dtipHide,{passive:true});
$("pgdias").addEventListener("click",function(e){if(e.target.closest("[data-dall]")){diasAll=!diasAll;renderDias();return;}var c=e.target.closest(".dc[data-d]");if(c){if(dtipEl===c)dtipHide();else dtipShow(c);return;}var b=e.target.closest("[data-ds]");if(!b)return;diasSeg=b.dataset.ds;try{localStorage.setItem("pvm:diasseg",diasSeg);}catch(er){}renderDias();});
if(modeOf(TODAY)==="sup")wsel="sup";if(dayRK(TODAY))wsel=dayRK(TODAY);
tmMigra();   /* creatina de antes → Mis tomas (tomas.js) */
wMetaAct();
renderAll();show(started?"entreno":"hoy");
if(bvNeed())bvOpen();else if(bvGateOn())bvGate();else lgRevisa();   // "Ya uso la app" sin datos: solo Tus datos (bienvenida.js)                                          // fase 3: re-aceptar si cambió el aviso
connect();
ghBoot().then(function(){ghWipeCheck();if(ghOn()){ghPersist();ghSync();}if(view==="ajustes")renderAjustes();});
setTimeout(mdCheck,2500);
})();
