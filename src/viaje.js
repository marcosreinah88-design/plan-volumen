/* ===== modo viaje (pedido por Marcos el 20 dic 2026, de viaje en la playa): rutina corta sin aparatos para días sin gym.
   - Se prende en Hoy con "De viaje" (tarjeta del entreno) o desde la búsqueda de Más: ¿hasta cuándo? Solo hoy / hasta el sábado / otro día.
   - Rangos en cfg.vj = [{i:"AAAA-MM-DD",f:"AAAA-MM-DD"}] (máx. 30, sin encimarse; vjSanR() en sanDoc). Se guardan los viajes pasados
     para que esos días sigan contando igual. "Ya regresé" cierra el rango ayer (u hoy si ya marcaste series de viaje hoy).
   - Cada día del viaje con gym en el plan da una rutina de 4 ejercicios × 3 series con el peso del cuerpo, según el día (VJR):
     empuje, espalda, pierna, brazos, torso. Pierna sin saltos ni sentadillas (cuida la rodilla, como la rutina normal).
   - Series en el doc del día como vj = [[0|1,0|1,0|1],…] (máx. 6 ejercicios; vjSanDia() en sanDoc, se junta en mergeDay).
   - Cuenta: con la mitad de las series el día queda en verde y suma a la racha, aunque no hayas cumplido la dieta (la comida de
     viaje no cuenta en contra). Sin rutina hecha el día es pausa (pzOf() da {t:"Viaje",vj:1}): no suma ni rompe la racha ni las
     semanas. No toca pesos, récords, "última vez" ni medallas del gym.
   - Imágenes de Free Exercise DB (dominio público) en ex/<fx>-0.jpg y -1.jpg. ===== */
var VJE={
 lag:["Lagartijas","Pushups","8–20","Si cuesta, apoya las rodillas"],
 lagp:["Lagartijas con pies arriba","Decline_Push-Up","6–15","Pies en la cama o en una silla"],
 fon:["Fondos en una silla","Bench_Dips","8–15","Silla firme, pegada a la pared"],
 pla:["Plancha","Plank","30–45 s","Cuerpo recto como una tabla"],
 rem:["Remo bajo una mesa","Inverted_Row","6–12","Mesa pesada y firme; jala el pecho a la orilla"],
 sup:["Superman","Superman","10–15","Sube brazos y piernas y aguanta 2 s"],
 cur:["Curl con mochila","Dumbbell_Bicep_Curl","10–15","Mochila con botellas de agua"],
 bic:["Bicho muerto","Dead_Bug","8–12","Espalda pegada al piso"],
 pue:["Puente de glúteo","Butt_Lift_Bridge","12–20","Aprieta arriba 2 s"],
 pu1:["Puente a una pierna","Single_Leg_Glute_Bridge","8–12 cada lado","Cadera derecha, sin torcerla"],
 tal:["Talones de pie","Standing_Calf_Raises","15–25","En un escalón, baja lento"],
 pll:["Plancha de lado","Side_Bridge","20–40 s cada lado","Cadera arriba, en línea"],
 lagc:["Lagartijas cerradas","Pushups_Close_and_Wide_Hand_Positions","8–15","Manos juntas: trabaja tríceps"]};
var VJR={
 lun:{t:"Empuje",m:"Pecho y tríceps",ex:["lag","lagp","fon","pla"]},
 mar:{t:"Espalda",m:"Espalda y bíceps",ex:["rem","sup","cur","bic"]},
 mie:{t:"Pierna",m:"Glúteo y pierna",ex:["pue","pu1","tal","pll"]},
 jue:{t:"Brazos",m:"Brazos y abdomen",ex:["lagc","fon","cur","pla"]},
 vie:{t:"Torso",m:"Pecho y espalda",ex:["lag","rem","fon","sup"]},
 sab:{t:"Pierna",m:"Glúteo y pierna",ex:["pu1","pue","tal","bic"]},
 dom:{t:"Torso",m:"Pecho y espalda",ex:["lag","rem","fon","sup"]}};
var VJ_SETS=3,VJ_DESC=45;
function vjOkD(x){return typeof x==="string"&&/^\d{4}-\d\d-\d\d$/.test(x);}
/* rangos: válidos, ordenados, sin encimarse (se juntan), máx. 30 (los más nuevos) */
function vjSanR(v){if(!Array.isArray(v))return null;
  var L=v.filter(function(r){return r&&typeof r==="object"&&vjOkD(r.i)&&vjOkD(r.f)&&r.i<=r.f;}).map(function(r){return {i:r.i,f:r.f};}).sort(function(a,b){return a.i<b.i?-1:a.i>b.i?1:0;});
  var out=[];L.forEach(function(r){var p=out[out.length-1];if(p&&r.i<=p.f){if(r.f>p.f)p.f=r.f;}else out.push(r);});
  return out.length?out.slice(-30):null;}
/* series del día: hasta 6 ejercicios, 3 series cada uno, 0 o 1 */
function vjSanDia(v){if(!Array.isArray(v))return null;var o=v.slice(0,6).map(function(r){return Array.isArray(r)?r.slice(0,3).map(function(c){return c===1||c===true?1:0;}):[];});
  return o.some(function(r){return r.length;})?o:null;}
/* juntar dos copias del día: gana la más nueva; si no trae series de viaje, se quedan las de la otra */
function vjJunta(nw,ol){return nw!=null?nw:(ol!=null?ol:undefined);}
function vjEnR(L,x){if(!L)return null;for(var i=0;i<L.length;i++)if(x>=L[i].i&&x<=L[i].f)return L[i];return null;}
function vjRutK(k){return VJR[k]||VJR.vie;}
function vjCuenta(s){var n=0;(s||[]).forEach(function(r){(r||[]).forEach(function(c){if(c)n++;});});return n;}
/* el sábado siguiente (o el de hoy si hoy es sábado y no es el primer día) */
function vjSab(i){var d=new Date(+i.slice(0,4),+i.slice(5,7)-1,+i.slice(8,10)),n=(6-d.getDay()+7)%7;if(n===0)n=7;d.setDate(d.getDate()+n);
  return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2);}
/* agregar un viaje y cerrar uno */
function vjAgrega(L,i,f){return vjSanR((L||[]).concat([{i:i,f:f}]));}
function vjCierra(L,hoy,ayer,hizoHoy){var out=(L||[]).map(function(r){if(hoy>=r.i&&hoy<=r.f){var f=hizoHoy?hoy:ayer;return f>=r.i?{i:r.i,f:f}:null;}return r;}).filter(Boolean);return vjSanR(out);}

/* ===== en la app ===== */
function vjRangos(){var C=typeof sget==="function"&&sget("cfg")||{};return Array.isArray(C.vj)?C.vj:null;}
function vjRango(d){if(typeof pzMia==="function"&&pzMia(d))return null;   /* la pausa manda */
  var r=vjEnR(vjRangos(),iso(d));return r?{i:r.i,f:r.f,t:"Viaje",vj:1}:null;}
function vjRut(d){var rk=typeof dayRK==="function"&&dayRK(d);return vjRutK(rk&&VJR[rk]?rk:KEYS[d.getDay()]);}
/* día del viaje en que toca entrenar (había gym en el plan) */
function vjDia(d){if(!vjRango(d))return false;try{return typeof planKey0==="function"&&!!planKey0(d);}catch(e){return false;}}
function vjSer(d){var v=typeof sget==="function"&&sget(dk(d));return v&&Array.isArray(v.vj)?v.vj:[];}
function vjHechas(d){return vjCuenta(vjSer(d));}
function vjTotal(d){return vjRut(d).ex.length*VJ_SETS;}
function vjOk(d){return vjDia(d)&&vjHechas(d)*2>=vjTotal(d);}
function vjFecha(x){var d=fromIso(x);return DAYS[d.getDay()].n.slice(0,3).toLowerCase()+" "+d.getDate()+" "+MES3[d.getMonth()];}
var VJI={
 maleta:'<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="20" width="48" height="34" rx="7" fill="#33D1C4"/><rect x="8" y="20" width="48" height="10" rx="5" fill="#1FA79C"/><path d="M24 20v-6a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v6" fill="none" stroke="#F2C879" stroke-width="4"/><rect x="18" y="20" width="5" height="34" fill="#F2C879"/><rect x="41" y="20" width="5" height="34" fill="#F2C879"/><circle cx="16" cy="56" r="3" fill="#555"/><circle cx="48" cy="56" r="3" fill="#555"/></svg>',
 playa:'<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="28" r="11" fill="#F2C879"/><g stroke="#F2C879" stroke-width="4" stroke-linecap="round"><path d="M32 5v6M32 45v4M9 28h6M49 28h6M16 12l4 4M48 12l-4 4"/></g><path d="M4 56c8-6 14-6 22 0s14 6 22 0 10-5 12-3" fill="none" stroke="#33D1C4" stroke-width="4" stroke-linecap="round"/></svg>',
 casa:'<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 30 32 12l22 18v22a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3Z" fill="#6B93FF"/><path d="M6 32 32 9l26 23" fill="none" stroke="#3A66E8" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><rect x="27" y="38" width="10" height="17" rx="2" fill="#F2C879"/></svg>',
 reloj:'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg>',
 cuerpo:'<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><circle cx="12" cy="4.5" r="2.5"/><path d="M5 9h14v2.5h-4.5V22h-2.6v-5h-.8v5H8.5V11.5H5z"/></svg>',
 fuego:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-3-1-6 1-9z" fill="currentColor"/></svg>',
 foco:'<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2zM9 19h6v1.5a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 20.5z"/></svg>',
 flecha:'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
 palo:'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>'};
function vjImg(k,j){return exImg({fx:VJE[k][1]},j);}
/* tarjeta de Hoy: aviso del viaje y la rutina del día */
function renderVj(){var c=$("vjc");if(!c)return;var d=selDay,r=vjRango(d);if(!r){c.hidden=true;c.innerHTML="";return;}
  var hoyR=vjRango(TODAY),h='<div class="vjban">'+VJI.playa+'<div><b>Modo viaje</b><span>hasta el '+vjFecha(r.f)+'</span></div>'+
    (hoyR&&hoyR.i===r.i?'<button type="button" class="btn ghost sm" data-vj="regreso">Ya regresé</button>':'')+'</div>';
  if(!vjDia(d)){h+='<div class="vjdesc">'+VJI.playa+'<b>Hoy descansas</b><span class="small muted">Disfruta el día</span></div>';c.innerHTML=h;c.hidden=false;return;}
  var R=vjRut(d),hn=vjHechas(d),t=vjTotal(d),ok=hn*2>=t,fut=ddiff(d,TODAY)>0;
  h+='<div class="vjrut"><div class="vjh"><span class="eyebrow">Rutina de viaje</span><span class="mono small muted">'+hn+'/'+t+' series</span></div>'+
    '<b class="vjt">'+esc(R.t)+'</b>'+
    '<div class="vjchips"><span>'+VJI.reloj+'20 min</span><span>'+VJI.cuerpo+esc(R.m)+'</span><span>Sin aparatos</span></div>'+
    '<div class="vjfotos">'+R.ex.map(function(k){return '<img src="'+vjImg(k,0)+'" alt="'+esc(VJE[k][0])+'" loading="lazy">';}).join("")+'</div>'+
    '<div class="prog vjprog"><i style="width:'+Math.min(100,hn/t*100)+'%"></i></div>'+
    '<button class="btn vjbtn" type="button" data-vj="go">'+ic("play")+(fut?'Ver rutina':hn>=t?'Ver rutina':hn?'Seguir':'Empezar')+'</button>'+
    (fut?'':'<p class="vjracha'+(ok?' ok':'')+'">'+VJI.fuego+(ok?'Hoy ya cuenta en tu racha':'Cuenta en tu racha con '+Math.ceil(t/2)+' series')+'</p>')+'</div>';
  c.innerHTML=h;c.hidden=false;}
/* renglón en Tu día */
function vjTlHTML(d,x,gone){var R=vjRut(d),hn=vjHechas(d),t=vjTotal(d);
  return '<div class="ti'+(hn>=t?' done':'')+(gone?' past':'')+'" style="--ic:var(--vj)"><div class="tm">'+x.a+'<small>20 min</small></div><div class="rail"><span class="dot"></span></div><div class="bd"><div class="mini"><b>Rutina de viaje: '+esc(R.t)+'</b><p>'+hn+'/'+t+' series · sin aparatos</p></div></div></div>';}
/* hoja para prenderlo */
var VJZ=null;
function vjIni(){return iso(ddiff(selDay,TODAY)>0?selDay:TODAY);}
function vjAbrir(){var i=vjIni();VJZ={op:"sab",i:i,otro:vjSab(i)};lbFrom=document.activeElement;vjHoja();$("lb").hidden=false;var x=$("lbbox").querySelector("[data-close]");if(x)x.focus();}
function vjHoja(){var Z=VJZ,box=$("lbbox"),sab=vjSab(Z.i);
  var ops=[["hoy","Solo hoy",vjFecha(Z.i)],["sab","Hasta el sábado",vjFecha(sab)],["otro","Otro día",""]];
  var h='<div class="h"><h3 id="lbt">Modo viaje</h3><button class="x" type="button" data-close aria-label="Cerrar">'+ic("x")+'</button></div>'+
    '<div class="vjhero">'+VJI.maleta+'<b>¿Te vas de viaje?</b></div>'+
    '<div class="vjtres"><div>'+VJI.reloj+'20 min</div><div>'+VJI.cuerpo+'Sin aparatos</div><div class="fu">'+VJI.fuego+'Tu racha sigue</div></div>'+
    '<p class="small muted vjq">¿Hasta cuándo?</p><div class="vjops" role="group" aria-label="Hasta cuándo">'+ops.map(function(o){return '<button type="button" data-vjop="'+o[0]+'" aria-pressed="'+(Z.op===o[0])+'">'+o[1]+'<small>'+o[2]+'</small></button>';}).join("")+'</div>'+
    (Z.op==="otro"?'<label class="vjotro"><span>Último día del viaje</span><input type="date" id="vjf" value="'+esc(Z.otro)+'" min="'+esc(Z.i)+'" max="'+esc(iso(addD(fromIso(Z.i),60)))+'"></label>':'')+
    '<button type="button" class="btn vjbtn" data-vj="on">'+VJI.maleta+'Activar modo viaje</button>';
  box.innerHTML=h;}
function vjPrende(){var Z=VJZ,f=Z.op==="hoy"?Z.i:Z.op==="sab"?vjSab(Z.i):Z.otro;
  if(!vjOkD(f)||f<Z.i||f>iso(addD(fromIso(Z.i),60))){toast("Elige un día entre hoy y dentro de 2 meses");return;}
  var C=JSON.parse(JSON.stringify(sget("cfg")||{}));C.vj=vjAgrega(C.vj,Z.i,f);sput("cfg",C);VJZ=null;closeLB();
  toast("Modo viaje encendido. Buen viaje");if(typeof renderAll==="function")renderAll();else renderHoy();}
function vjRegreso(){VJZ=null;lbFrom=document.activeElement;
  $("lbbox").innerHTML='<div class="h"><h3 id="lbt">Modo viaje</h3><button class="x" type="button" data-close aria-label="Cerrar">'+ic("x")+'</button></div>'+
    '<div class="vjhero">'+VJI.casa+'<b>¿Ya regresaste?</b><span class="small muted">Mañana vuelve tu rutina del gym, con tus pesos de antes.</span></div>'+
    '<button type="button" class="btn pri" data-vj="off">Sí, ya regresé</button><button type="button" class="btn ghost" data-close>Sigo de viaje</button>';
  $("lb").hidden=false;var x=$("lbbox").querySelector("[data-vj=off]");if(x)x.focus();}
function vjApaga(){var C=JSON.parse(JSON.stringify(sget("cfg")||{})),L=vjCierra(C.vj,iso(TODAY),iso(addD(TODAY,-1)),vjHechas(TODAY)>0);
  if(L)C.vj=L;else delete C.vj;sput("cfg",C);closeLB();toast("Bienvenido de vuelta. Tu rutina del gym sigue igual");if(typeof renderAll==="function")renderAll();else renderHoy();}
/* la rutina: fotos, 3 círculos por ejercicio y descanso corto */
var VJT={d:null,rest:0,tm:null};
function vjEntreno(d){VJT.d=d;VJT.rest=0;lbFrom=document.activeElement;vjPintaE();$("lb").hidden=false;var x=$("lbbox").querySelector("[data-close]");if(x)x.focus();}
function vjPintaE(){var d=VJT.d,R=vjRut(d),s=vjSer(d),hn=vjCuenta(s),t=vjTotal(d),ro=locked(d)||ddiff(d,TODAY)>0,box=$("lbbox"),sc=box.scrollTop;
  var h='<div class="h"><h3 id="lbt">'+esc(R.t)+' de viaje</h3><span class="mono small muted vjn">'+hn+'/'+t+'</span><button class="x" type="button" data-close aria-label="Cerrar">'+ic("x")+'</button></div>';
  if(ro&&ddiff(d,TODAY)>0)h+='<p class="small muted">Se marca cuando llegue el día.</p>';
  if(VJT.rest>0)h+='<div class="vjrest">'+VJI.reloj+'Descansa <b id="vjrt">'+VJT.rest+'</b> s<button type="button" data-vj="skip">Saltar</button></div>';
  h+=R.ex.map(function(k,i){var e=VJE[k],r=s[i]||[],n=vjCuenta([r]);
    return '<section class="vjex'+(n>=VJ_SETS?' done':'')+'"><div class="vjexn"><b>'+esc(e[0])+'</b><span>'+VJ_SETS+' × '+esc(e[2])+'</span></div>'+
      '<div class="vjpics"><figure><img src="'+vjImg(k,0)+'" alt="Inicio de '+esc(e[0])+'" loading="lazy"><figcaption>Inicio</figcaption></figure>'+VJI.flecha+'<figure><img src="'+vjImg(k,1)+'" alt="Final de '+esc(e[0])+'" loading="lazy"><figcaption>Final</figcaption></figure></div>'+
      '<p class="vjtip">'+VJI.foco+esc(e[3])+'</p>'+mdBtnX("vj-"+k,"Cómo hacerlo")+
      '<div class="vjsets" role="group" aria-label="Series de '+esc(e[0])+'">'+[0,1,2].map(function(j){return '<button type="button" data-vjs="'+i+'-'+j+'" aria-pressed="'+!!r[j]+'" aria-label="Serie '+(j+1)+'"'+(ro?' disabled':'')+'>'+(r[j]?VJI.palo:(j+1))+'</button>';}).join("")+'</div></section>';}).join("");
  h+='<button type="button" class="btn vjbtn" data-vj="fin">'+VJI.palo+(ro?'Cerrar':'Terminar')+'</button>';
  box.innerHTML=h;box.scrollTop=sc;vjReloj();}
function vjReloj(){clearInterval(VJT.tm);if(VJT.rest<=0)return;VJT.tm=setInterval(function(){
  if($("lb").hidden||!VJT.d){clearInterval(VJT.tm);VJT.rest=0;return;}
  VJT.rest--;if(VJT.rest<=0){clearInterval(VJT.tm);if(typeof sfx==="function")sfx("serie");if($("vjrt"))vjPintaE();return;}if($("vjrt"))$("vjrt").textContent=VJT.rest;},1000);}
function vjMarca(i,j){var d=VJT.d;if(!d||locked(d)||ddiff(d,TODAY)>0)return;var R=vjRut(d),dd=dayDoc(d),s=Array.isArray(dd.vj)?dd.vj:[];
  for(var q=0;q<R.ex.length;q++)if(!Array.isArray(s[q]))s[q]=[0,0,0];
  var antes=vjCuenta(s)*2>=vjTotal(d);s[i][j]=s[i][j]?0:1;dd.vj=vjSanDia(s)||[];saveDay(d);
  var on=!!s[i][j],ya=vjCuenta(s)*2>=vjTotal(d);VJT.rest=on?VJ_DESC:0;vjPintaE();
  if(on&&typeof sfx==="function")sfx(vjCuenta(s)>=vjTotal(d)?"logro":vjCuenta([s[i]])>=VJ_SETS?"ejercicio":"serie");
  if(on&&ya&&!antes)toast("Listo: hoy ya cuenta en tu racha");}
function vjFin(){clearInterval(VJT.tm);var d=VJT.d;VJT.d=null;VJT.rest=0;closeLB();
  if(d&&!locked(d)&&ddiff(d,TODAY)<=0){var hn=vjHechas(d),t=vjTotal(d);toast(hn*2>=t?"¡Entreno de viaje listo! Tus pesos del gym no cambian":"Te faltan "+(Math.ceil(t/2)-hn)+" series para que cuente en tu racha");}
  renderHoy();}
if(typeof document!=="undefined")(function(){
  document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-vj]");if(!b)return;var a=b.dataset.vj;
    if(a==="abrir")vjAbrir();else if(a==="regreso")vjRegreso();else if(a==="on"){if(VJZ)vjPrende();}else if(a==="off")vjApaga();
    else if(a==="go")vjEntreno(selDay);else if(a==="skip"){VJT.rest=0;clearInterval(VJT.tm);vjPintaE();}else if(a==="fin")vjFin();});
  var lb=$("lb");if(!lb)return;
  lb.addEventListener("click",function(e){var b=e.target.closest("[data-vjop]");if(b&&VJZ){var v=$("vjf");if(v&&vjOkD(v.value))VJZ.otro=v.value;VJZ.op=b.dataset.vjop;vjHoja();return;}
    b=e.target.closest("[data-vjs]");if(b&&VJT.d){var q=b.dataset.vjs.split("-");vjMarca(+q[0],+q[1]);return;}
    if((e.target.id==="lb"||e.target.closest("[data-close]"))){clearInterval(VJT.tm);VJT.rest=0;if(VJT.d){VJT.d=null;renderHoy();}VJZ=null;}});
  lb.addEventListener("change",function(e){if(e.target.id==="vjf"&&VJZ&&vjOkD(e.target.value))VJZ.otro=e.target.value;});
})();
if(typeof module!=="undefined")module.exports={VJE:VJE,VJR:VJR,vjSanR:vjSanR,vjSanDia:vjSanDia,vjJunta:vjJunta,vjEnR:vjEnR,vjCuenta:vjCuenta,vjSab:vjSab,vjAgrega:vjAgrega,vjCierra:vjCierra,vjRutK:vjRutK};
