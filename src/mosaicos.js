/* ===== Mosaicos de Hoy (27 dic 2026). Marcos: "toda esta parte no me encanta"; de 2 propuestas eligió "Mosaicos".
   Agua, Café, Deportes y Productos son cuadros cortos (.mos en app.html). Agua y Deportes abren un panel desde abajo, en la misma
   ventana #lb de siempre (Escape, fondo y la X lo cierran): PNL dice cuál está abierto. Cada tarjeta sigue pintándose sola
   (renderHabits, renderDepMos, renderPr); si su panel está abierto también lo pintan con pnlPinta(). ===== */
var PNL=null;
function pnlBtn(k,t){return '<button type="button" class="mosx" data-pn="'+k+'" aria-label="'+t+'">'+'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button>';}
function pnlFuera(){if(!PNL)return;if(PNL==="dep")DEPT.gps=null;PNL=null;agOpen=false;$("lb").classList.remove("pnl");}
function pnlAbre(k){if(agSolo())return;lbFrom=document.activeElement;PNL=k;
  $("lbbox").innerHTML='<div class="h"><h3 id="lbt">'+(k==="ag"?'Agua':'¿Qué deporte hiciste?')+'</h3>'+
    (k==="dep"?'<button type="button" class="depcfg" data-dep="abrir" aria-label="Tus deportes: elegir cuáles haces y qué días">'+ic("gear")+'</button>':'')+
    '<button class="x" type="button" data-close aria-label="Cerrar">'+ic("x")+'</button></div><div class="'+(k==="ag"?'habits agpn" id="agpn':'depc" id="deppn')+'"></div>';
  $("lb").classList.add("pnl");$("lb").hidden=false;pnlPinta(k);$("lbbox").scrollTop=0;$("lbbox").querySelector("[data-close]").focus();}
/* vuelve a pintar el panel abierto sin perder el botón en el que estabas */
function pnlPinta(k){if(!PNL||PNL!==k)return;var el=$(k==="ag"?"agpn":"deppn"),a=document.activeElement,q="";if(!el)return;
  if(a&&el.contains(a))q=["ml","dept","depk","depm","dpf"].filter(function(n){return a.dataset[n];}).map(function(n){return "[data-"+n+'="'+a.dataset[n]+'"]';})[0]||"";
  if(k==="ag")el.innerHTML=agPanel();else renderDepEn(el);
  if(q){var b=el.querySelector(q);if(b)b.focus({preventScroll:true});}}
(function(){if(typeof document==="undefined")return;
  document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-pn]");if(b)pnlAbre(b.dataset.pn);});
  /* lo que lleva a otra pantalla (GPS, la sesión en Entreno) cierra el panel; el editor "Tus deportes" usa la misma ventana */
  $("lbbox").addEventListener("click",function(e){if(!PNL)return;if(e.target.closest('[data-dep="abrir"]')){pnlFuera();return;}
    if(PNL==="dep"&&e.target.closest("[data-gps],.depyo"))closeLB();});})();
