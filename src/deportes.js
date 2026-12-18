/* ===== deportes (pedido por Marcos el 18 dic 2026: "otro tipo de entrenamiento, por ejemplo natación, tenis, pádel, basket, fútbol"):
   la app también lleva los deportes que haces además del gym. Simple a propósito: no pide nada en la bienvenida.
   - Plan: cfg.dep = {clave:{d:["mar","jue"],min:60,h:"18:00"|""}} (máx. 8). Se elige en Más → Tu día → Tus deportes (depAbrir()).
     Con días, Hoy te lo pone ese día; con hora, también sale en Tu día (dayItems, tipo "dep") y las comidas no caen encima.
   - Registro: en el doc del día, dp = {clave: minutos} (0 = lo quitaste; así otro equipo no lo regresa al juntar).
     Se anota en Hoy, tarjeta Deportes (#depc): palomita en lo que tocaba hoy o "Anotar otro deporte" (un toque, 60 min, cambiable).
   - No cuenta como sesión de gym, ni en rachas, medallas o semanas ganadas: solo se ve (y el resumen de la semana dice cuántos).
   - Funciones puras depSanPlan / depSanDia / depJunta (tests/deportes.test.js); sanDoc y mergeDay de app.js las llaman. ===== */
function DEPL(){return [["nat","Natación","🏊"],["fut","Fútbol","⚽"],["bas","Básquet","🏀"],["ten","Tenis","🎾"],["pad","Pádel","🎾"],["vol","Voleibol","🏐"],
  ["cor","Correr","🏃"],["bic","Bici","🚴"],["cam","Caminar","🚶"],["yog","Yoga","🧘"],["box","Box o artes marciales","🥊"],["bai","Baile","💃"],["esc","Escalar","🧗"],["otr","Otro deporte","🏅"]];}
var DEP_DIAS=["lun","mar","mie","jue","vie","sab","dom"],DEP_COR={lun:"Lun",mar:"Mar",mie:"Mié",jue:"Jue",vie:"Vie",sab:"Sáb",dom:"Dom"},DEP_MIN=[15,30,45,60,75,90,120,150,180];
function depDe(k){var L=DEPL();for(var i=0;i<L.length;i++)if(L[i][0]===k)return L[i];return null;}
function depMinOk(v,a,b){return typeof v==="number"&&v===Math.floor(v)&&v>=a&&v<=b;}
/* plan limpio: solo deportes de la lista, días válidos sin repetir y en orden, 10–300 min, hora HH:MM o vacía */
function depSanPlan(p){if(p==null||typeof p!=="object"||Array.isArray(p))return null;var o={},n=0;
  Object.keys(p).forEach(function(k){var x=p[k];if(n>=8||!depDe(k)||x==null||typeof x!=="object"||Array.isArray(x))return;
    var d=Array.isArray(x.d)?["lun","mar","mie","jue","vie","sab","dom"].filter(function(q){return x.d.indexOf(q)>=0;}):[];
    var h=typeof x.h==="string"&&/^([01]\d|2[0-3]):[0-5]\d$/.test(x.h)?x.h:"";
    o[k]={d:d,min:depMinOk(x.min,10,300)?x.min:60,h:h};n++;});
  return o;}
/* día limpio: {clave: minutos 0–600} */
function depSanDia(v){if(v==null||typeof v!=="object"||Array.isArray(v))return null;var o={},n=0;
  Object.keys(v).forEach(function(k){if(n<20&&depDe(k)&&depMinOk(v[k],0,600)){o[k]=v[k];n++;}});return Object.keys(o).length?o:null;}
/* juntar dos copias del día: gana la más nueva (nw) y de la vieja se agrega lo que falte */
function depJunta(nw,ol){if(!nw&&!ol)return null;var o={};[ol||{},nw||{}].forEach(function(x){Object.keys(x).forEach(function(k){o[k]=x[k];});});return o;}
function depPlan(){var C=typeof sget==="function"?sget("cfg"):null;return (C&&depSanPlan(C.dep))||{};}
/* lo planeado para la fecha d (clave del día de la semana) */
function depHoyPlan(d){var P=depPlan(),k=KEYS[d.getDay()];return Object.keys(P).filter(function(q){return P[q].d.indexOf(k)>=0;}).map(function(q){return {k:q,min:P[q].min,h:P[q].h};});}
/* para Tu día: solo lo planeado con hora */
function depItems(d){return depHoyPlan(d).filter(function(x){return x.h;}).map(function(x){var s=mins(x.h);return {type:"dep",k:x.k,s:s,e:s+x.min,a:x.h,min:x.min};});}
function depHecho(d,k){var dd=sget(dk(d));return !!(dd&&dd.dp&&dd.dp[k]>0);}
function depTlHTML(d,x,gone){var ok=depHecho(d,x.k),e=depDe(x.k);
  return '<div class="ti'+(ok?' done':'')+(gone?' past':'')+'" style="--ic:var(--ok)"><div class="tm">'+x.a+'<small>'+depMinTx(x.min)+'</small></div><div class="rail"><span class="dot"></span></div><div class="bd"><div class="mini"><b>'+(e?e[2]+' ':'')+esc(depNom(x.k))+'</b><p>'+(ok?'Hecho':'Cuando termines, palomea en Deportes, abajo.')+'</p></div></div></div>';}
function depNom(k){var x=depDe(k);return x?x[1]:"Deporte";}
/* semana (para el resumen del domingo y el lunes): veces y minutos */
function depSemana(mon){var n=0,m=0,c={};for(var i=0;i<7;i++){var d=addD(mon,i);if(ddiff(d,TODAY)>0)break;var dd=sget(dk(d));if(!dd||!dd.dp)continue;
  Object.keys(dd.dp).forEach(function(k){if(dd.dp[k]>0){n++;m+=dd.dp[k];c[k]=(c[k]||0)+1;}});}return {n:n,min:m,c:c};}
function depWsumHTML(mon){var s=depSemana(mon);if(!s.n)return "";
  return '<p class="small muted">Deportes: '+Object.keys(s.c).map(function(k){return '<b style="color:var(--fg)">'+esc(depNom(k))+'</b>'+(s.c[k]>1?' ×'+s.c[k]:'');}).join(' · ')+' ('+s.min+' min)</p>';}
function depMinTx(m){return m>=60&&m%60===0?(m/60)+" h":m>60?Math.floor(m/60)+" h "+(m%60)+" min":m+" min";}
function depMasVal(){var n=Object.keys(depPlan()).length;return n?(n===1?"1 deporte":n+" deportes"):"Sin poner";}
var DEPT={abre:false,min:{}};
/* tarjeta de Hoy */
function renderDep(){var el=$("depc");if(!el)return;var d=selDay,dd=dayDoc(d),fut=ddiff(d,TODAY)>0,ro=locked(d)||fut,dp=dd.dp||{};
  var plan=depHoyPlan(d),rows=[],vistos={};
  /* si tiene hora y cae encima del entreno de ese día, se avisa (no se mueve nada) */
  var gy=dayItems(d).filter(function(x){return x.type==="gym"&&!x.cl;})[0];
  plan.forEach(function(x){vistos[x.k]=1;var s=x.h?mins(x.h):null;rows.push({k:x.k,min:dp[x.k]>0?dp[x.k]:(DEPT.min[x.k]||x.min),h:x.h,plan:true,cho:gy&&s!=null&&s<gy.e&&s+x.min>gy.s});});
  Object.keys(dp).forEach(function(k){if(dp[k]>0&&!vistos[k]){vistos[k]=1;rows.push({k:k,min:dp[k],plan:false});}});
  if(!rows.length&&ro){el.hidden=true;el.innerHTML="";return;}
  var h='<div class="sec-h" style="gap:8px"><h3 style="font-size:1rem">Deportes</h3><button type="button" class="lnk r small" data-dep="abrir">Tus deportes</button></div>';
  if(!rows.length&&!DEPT.abre)h+='<div class="depv"><p class="small muted">¿Hiciste otro deporte, como natación, fútbol o tenis? Anótalo aquí.</p><button type="button" class="btn ghost sm" data-dep="mas">'+ic("plus")+'Anotar</button></div>';
  rows.forEach(function(r){var x=depDe(r.k),ok=dp[r.k]>0;
    h+='<div class="depr'+(ok?' done':'')+'"><span class="depe" aria-hidden="true">'+x[2]+'</span><div class="dept"><b>'+esc(x[1])+'</b><span class="small muted">'+(r.plan?(r.h?'A las '+r.h+(r.cho?', a la misma hora que tu entreno':''):'Te toca hoy'):'Anotado')+'</span></div>'+
      '<select data-depm="'+r.k+'" aria-label="Minutos de '+esc(x[1])+'"'+(ro?' disabled':'')+'>'+DEP_MIN.concat(DEP_MIN.indexOf(r.min)<0?[r.min]:[]).sort(function(a,b){return a-b;}).map(function(m){return '<option value="'+m+'"'+(m===r.min?' selected':'')+'>'+depMinTx(m)+'</option>';}).join("")+'</select>'+
      '<input type="checkbox" class="chk" data-depk="'+r.k+'"'+(ok?' checked':'')+(fut?' disabled title="Aún no llega este día"':locked(d)?' disabled title="Semana pasada: solo para ver"':'')+' aria-label="Marcar '+esc(x[1])+' como hecho"></div>';});
  if(!ro){if(DEPT.abre)h+='<div class="depadd"><p class="small muted">¿Cuál hiciste?</p><div class="chips" role="group" aria-label="Deporte">'+DEPL().filter(function(x){return !vistos[x[0]];}).map(function(x){return '<button type="button" class="chip" data-depn="'+x[0]+'">'+x[2]+' '+esc(x[1])+'</button>';}).join("")+'</div><button type="button" class="lnk small" data-dep="cerrar">Cancelar</button></div>';
    else if(rows.length)h+='<button type="button" class="lnk small" data-dep="mas">+ Anotar otro deporte</button>';}
  el.hidden=false;el.innerHTML=h;}
function depMarca(k,on,min){var dd=dayDoc(selDay);if(!dd.dp)dd.dp={};dd.dp[k]=on?Math.max(5,Math.min(600,min||60)):0;saveDay(selDay);
  if(on){if(typeof sfx==="function")sfx("ejercicio");toast(depNom(k)+": "+depMinTx(dd.dp[k])+" anotado");}
  renderDep();if(typeof renderTimeline==="function")renderTimeline();if(typeof renderNext==="function")renderNext();}
/* ===== editor: Más → Tus deportes ===== */
var DZ=null;
function depAbrir(){DZ={P:JSON.parse(JSON.stringify(depPlan()))};lbFrom=document.activeElement;depPinta();$("lb").hidden=false;var x=$("lbbox").querySelector("[data-close]");if(x)x.focus();}
function depPinta(){var P=DZ.P,box=$("lbbox"),sc=box.scrollTop,L=DEPL();
  var h='<div class="h"><h3 id="lbt">Tus deportes</h3><button class="x" type="button" data-close aria-label="Cerrar">'+ic("x")+'</button></div>'+
    '<p class="small muted">Elige los que haces además del gym. Si tienen días fijos, te los recuerdo en Hoy y los puedes palomear.</p>'+
    '<div class="depgrid" role="group" aria-label="Deportes">'+L.map(function(x){return '<button type="button" class="dept1" data-dps="'+x[0]+'" aria-pressed="'+(!!P[x[0]])+'"><span aria-hidden="true">'+x[2]+'</span>'+esc(x[1])+'</button>';}).join("")+'</div>';
  var ks=L.map(function(x){return x[0];}).filter(function(k){return P[k];});
  if(ks.length>=8)h+='<p class="small muted">Puedes tener hasta 8.</p>';
  ks.forEach(function(k){var x=depDe(k),p=P[k];
    h+='<section class="hosec dpsec"><h4>'+x[2]+' '+esc(x[1])+'</h4><p class="small muted">¿Qué días? <span style="font-weight:400">(opcional)</span></p>'+
      '<div class="chips" role="group" aria-label="Días de '+esc(x[1])+'">'+DEP_DIAS.map(function(q){return '<button type="button" class="chip" data-dpd="'+k+'|'+q+'" aria-pressed="'+(p.d.indexOf(q)>=0)+'">'+DEP_COR[q]+'</button>';}).join("")+'</div>'+
      '<div class="vacf"><label><span>Cuánto dura</span><select data-dpmin="'+k+'">'+DEP_MIN.concat(DEP_MIN.indexOf(p.min)<0?[p.min]:[]).sort(function(a,b){return a-b;}).map(function(m){return '<option value="'+m+'"'+(m===p.min?' selected':'')+'>'+depMinTx(m)+'</option>';}).join("")+'</select></label>'+
      '<label><span>Hora (opcional)</span><input type="time" data-dph="'+k+'" value="'+esc(p.h)+'"></label></div>'+
      (p.h&&!p.d.length?'<p class="small muted">Para que salga en Tu día, elige al menos un día.</p>':'')+'</section>';});
  h+='<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" class="btn pri" data-dpg="save">Guardar</button><button type="button" class="btn ghost" data-close>Cancelar</button></div>';
  box.innerHTML=h;box.scrollTop=sc;}
function depGuarda(){var C=JSON.parse(JSON.stringify(sget("cfg")||{})),P=depSanPlan(DZ.P)||{};if(Object.keys(P).length)C.dep=P;else delete C.dep;sput("cfg",C);
  closeLB();DZ=null;toast(Object.keys(P).length?"Deportes guardados":"Sin deportes");
  if(typeof renderHoy==="function")renderHoy();if(typeof view!=="undefined"&&view==="mas"&&typeof renderMas==="function")renderMas();}
(function(){if(typeof document==="undefined")return;
  if(typeof ICON!=="undefined"){ICON.ball='<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18M5.8 5.8c3.2 3.4 3.2 9 0 12.4M18.2 5.8c-3.2 3.4-3.2 9 0 12.4"/>';if(!ICON.plus)ICON.plus='<path d="M12 5v14M5 12h14"/>';}
  document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-dep]");if(!b)return;var a=b.dataset.dep;
    if(a==="abrir")depAbrir();else if(a==="mas"){DEPT.abre=true;renderDep();}else if(a==="cerrar"){DEPT.abre=false;renderDep();}});
  var c=$("depc");if(c){c.addEventListener("click",function(e){var b=e.target.closest("[data-depn]");if(!b)return;DEPT.abre=false;depMarca(b.dataset.depn,true,(depPlan()[b.dataset.depn]||{}).min||60);});
    c.addEventListener("change",function(e){var t=e.target;
      if(t.dataset.depk){var sel=c.querySelector('[data-depm="'+t.dataset.depk+'"]');depMarca(t.dataset.depk,t.checked,sel?+sel.value:60);return;}
      if(t.dataset.depm){var k=t.dataset.depm,m=+t.value,dd=dayDoc(selDay);if(dd.dp&&dd.dp[k]>0){dd.dp[k]=m;saveDay(selDay);renderDep();}else{DEPT.min[k]=m;}}});}
  var lb=$("lb");if(!lb)return;
  lb.addEventListener("click",function(e){if(!DZ||lb.hidden||!$("lbbox").querySelector(".depgrid"))return;var b,t=e.target,P=DZ.P;
    if((b=t.closest("[data-dps]"))){var k=b.dataset.dps;if(P[k])delete P[k];else if(Object.keys(P).length<8)P[k]={d:[],min:60,h:""};else toast("Puedes tener hasta 8");depPinta();return;}
    if((b=t.closest("[data-dpd]"))){var kq=b.dataset.dpd.split("|"),p=P[kq[0]];if(!p)return;var i=p.d.indexOf(kq[1]);if(i>=0)p.d.splice(i,1);else p.d.push(kq[1]);p.d=DEP_DIAS.filter(function(q){return p.d.indexOf(q)>=0;});depPinta();return;}
    if((b=t.closest("[data-dpg]")))depGuarda();});
  lb.addEventListener("change",function(e){if(!DZ||!$("lbbox").querySelector(".depgrid"))return;var t=e.target,P=DZ.P;
    if(t.dataset.dpmin&&P[t.dataset.dpmin]){P[t.dataset.dpmin].min=+t.value;return;}
    if(t.dataset.dph&&P[t.dataset.dph]){var v=t.value||"";P[t.dataset.dph].h=/^([01]\d|2[0-3]):[0-5]\d$/.test(v)?v:"";depPinta();}});
})();
if(typeof module!=="undefined")module.exports={DEPL:DEPL,depSanPlan:depSanPlan,depSanDia:depSanDia,depJunta:depJunta,depMinTx:depMinTx};
