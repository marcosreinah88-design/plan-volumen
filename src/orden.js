/* ===== Orden y menos ruido (22 dic 2026). Pedido por Marcos: "la app tiene demasiado ruido visual, el usuario nuevo no entiende
   nada y se volvió difícil de navegar; sin quitar nuestras herramientas". Ninguna herramienta se quita: solo se mueve detrás de un toque.
   Reglas: un botón grande por pantalla, lo largo se abre con un toque, nada sale dos veces, una ayuda corta la primera vez.
   - Hoy (cambios pequeños, Marcos pidió no cambiarla de más): "Ayer no entrenaste" entra en la tarjeta de Lo que sigue y la tarjeta
     del entreno en Tu día ya no repite el botón Empezar cuando Lo que sigue lo trae; Gimnasio cerrado y De viaje quedan como enlaces chicos.
   - Entreno: solo está abierto el ejercicio en el que vas (el primero sin terminar); los demás quedan en una fila que se abre al tocar.
   - Progreso › Resumen: arriba 3 cuadros (peso, racha, músculos) y tu semana; lo demás en "Ver más".
   - Una ayuda corta la primera vez en Entreno, Comida y Progreso (localStorage pvmui:tip-*). ===== */

/* ---------- ayuda de la primera vez en cada pestaña ---------- */
var ORTIP={entreno:"Abre un ejercicio, anota peso y reps, y toca la palomita al terminar cada serie.",
  comida:"Toca una comida para ver qué lleva y cómo se prepara.",
  progreso:"Aquí ves tus avances. Con los botones de arriba cambias de sección."};
function orTipOn(v){try{return !!ORTIP[v]&&!localStorage.getItem("pvmui:tip-"+v)&&!!localStorage.getItem("pvmui:tour");}catch(e){return false;}}
function orTip(v){var sec=$("v-"+v);if(!sec)return;var old=sec.querySelector(".ortip");
  if(!orTipOn(v)||v==="comida"&&N2.vacio||v==="entreno"&&NORUT){if(old)old.remove();return;}if(old)return;
  var d=document.createElement("div");d.className="ortip";d.setAttribute("role","note");
  d.innerHTML='<span>'+esc(ORTIP[v])+'</span><button type="button" data-ortip="'+v+'">Entendido</button>';
  var at=v==="entreno"?$("wohead"):v==="comida"?$("cmbody"):$("pgseg");
  if(at&&at.parentNode===sec)sec.insertBefore(d,v==="comida"?at:at.nextSibling);else sec.insertBefore(d,sec.firstChild);}
document.addEventListener("click",function(e){var b=e.target.closest("[data-ortip]");if(!b)return;
  try{localStorage.setItem("pvmui:tip-"+b.dataset.ortip,"1");}catch(er){}var t=b.closest(".ortip");if(t)t.remove();});

/* ---------- Hoy: quitar lo repetido sin mover las tarjetas ---------- */
function orHoy(){var nx=$("next"),fa=$("falta");if(!nx)return;
  var go=nx.querySelector("[data-start]");
  /* "Ayer no entrenaste": dentro de Lo que sigue, si esa tarjeta ya trae el entreno */
  var old=nx.querySelector(".nxfalta");if(old)old.remove();
  if(go&&fa&&!fa.hidden&&fa.innerHTML){var sb=fa.querySelector('[data-falta="sup"]'),p=fa.querySelector("p b");
    var x=document.createElement("div");x.className="nxfalta";
    x.innerHTML='<span>'+esc(p?p.textContent:"No entrenaste.")+'</span>'+(sb?'<button type="button" class="btn ghost sm" data-falta="sup">'+cmI("rayo")+'Sesión corta (30 min)</button>':'');
    var card=nx.querySelector(".next");if(card)card.appendChild(x);fa.hidden=true;}
  /* la tarjeta del entreno en Tu día: sin el segundo botón Empezar; cerrado y de viaje como enlaces chicos */
  var tl=$("tl");if(!tl)return;tl.querySelectorAll(".gymcard").forEach(function(c){
    var st=c.querySelector("[data-start]");c.classList.toggle("orrep",!!(go&&st));
    c.querySelectorAll('.gbtns [data-gc="1"],.gbtns [data-vj="abrir"],.gbtns [data-pz="abrir"]').forEach(function(b){b.classList.add("orlnk");});});}
/* la tarjeta Lo que sigue también recibe los toques de la sesión corta */
$("next").addEventListener("click",function(e){var b=e.target.closest('[data-falta="sup"]');if(!b)return;
  setRK(TODAY,"sup");wsel="sup";wtoday=false;wfor=null;toast("Sesión corta lista: 30–40 min y cuenta como entreno");show("entreno");});

/* ---------- Entreno: un ejercicio abierto a la vez ---------- */
var enOpen=null;   /* null = el primero sin terminar; "" = ninguno; id = el que abriste */
function enCardDone(a){var S=a.querySelectorAll(".set");return S.length>0&&a.querySelectorAll(".set.ok").length>=S.length;}
function enFoldApply(){var L=$("exlist");if(!L)return;var A=[].slice.call(L.querySelectorAll("article.ex.en"));if(!A.length)return;
  var auto=null;A.some(function(a){if(!enCardDone(a)){auto=a.dataset.x;return true;}return false;});
  var open=enOpen===null?auto:enOpen;if(open&&!A.some(function(a){return a.dataset.x===open;}))open=auto;
  A.forEach(function(a){var f=a.dataset.x!==open;a.classList.toggle("fold",f);a.classList.toggle("enok",enCardDone(a));
    var t=a.querySelector(".enfold");if(!t){t=document.createElement("button");t.type="button";t.className="enfold";t.setAttribute("data-enfold","");var top=a.querySelector(".ex-top");if(top)top.appendChild(t);}
    t.setAttribute("aria-expanded",!f);t.setAttribute("aria-label",(f?"Abrir ":"Cerrar ")+((a.querySelector("h3")||{}).textContent||"ejercicio"));});}
/* al palomear la última serie de un ejercicio, se cierra y se abre el siguiente */
function enFoldNext(a){if(!a||!enCardDone(a))return;if(enOpen===a.dataset.x||enOpen===null){enOpen=null;setTimeout(function(){enFoldApply();var L=$("exlist"),n=L&&L.querySelector("article.ex.en:not(.fold)");
  if(n&&n!==a&&n.scrollIntoView)n.scrollIntoView({block:"nearest",behavior:"smooth"});},450);}}
$("exlist").addEventListener("click",function(e){
  var t=e.target.closest("[data-enfold]"),a=e.target.closest("article.ex.en");
  if(!t&&a&&a.classList.contains("fold")&&e.target.closest(".ex-info"))t=a;
  if(t&&a){enOpen=a.classList.contains("fold")?a.dataset.x:"";enFoldApply();return;}
  var g=e.target.closest(".go");if(g&&a)enFoldNext(a);});

/* ---------- Progreso › Resumen: 3 cuadros arriba ---------- */
function orMus(){if(typeof musData!=="function"||typeof MUSG==="undefined")return null;var r=musData(mondayOf(TODAY)),P=r.planned,D=r.done,tot=0,ok=0;
  MUSG.forEach(function(g,gi){if(P[gi]>0||D[gi]>0){tot++;var meta=Math.min(10,Math.max(1,Math.round(P[gi]||10)));if(D[gi]>=meta)ok++;}});return {ok:ok,tot:tot};}
function orPgTiles(){var el=$("pgtl");if(!el)return;
  var W=getDoc("weights",{e:[]}),E=(W.e||[]).slice().sort(function(a,b){return a[0]<b[0]?-1:1;}),last=E.length?E[E.length-1]:null,S2=dstreaks(),M=NOGYM?null:orMus();
  var t=[];
  if(!SN)t.push(['pgw',cmI("bascula"),last?bw(last[1]):'—',last?'Tu peso · '+bwU():'Tu peso<br>Pésate hoy']);
  t.push(['pgdias',cmI("fuego"),S2.cur,'Días en verde<br>seguidos']);
  if(M)t.push(['pgmap',cmI("pesa"),M.ok+'<small>/'+M.tot+'</small>','Músculos listos<br>esta semana']);
  el.innerHTML='<div class="ortl" style="--n:'+t.length+'">'+t.map(function(x){return '<button type="button" data-ortl="'+x[0]+'">'+x[1]+'<b>'+x[2]+'</b><span>'+x[3]+'</span></button>';}).join("")+'</div>';}
$("pgtl").addEventListener("click",function(e){var b=e.target.closest("[data-ortl]");if(!b)return;var id=b.dataset.ortl;
  if(!pgMore){pgMore=true;pgSegUI();renderProgreso();}var c=$(id);if(c&&c.scrollIntoView)c.scrollIntoView({block:"start",behavior:"smooth"});});
