/* ===== cámara de técnica, etapa 1 (23 dic 2026, pedido de Marcos). Aquí solo está la puerta: la cámara vive en su propia página
   (camara/, armada desde src/camara/) y no se descarga hasta abrirla, para no hacer más lenta la app. Solo la ve Marcos (sin PF.BV):
   antes de abrirla a otros hay que ponerla en el aviso de privacidad. En la Mac no sale (su app no da permiso de cámara). ===== */
var TEC_EJ=/^Curl con barra|^Curl con mancuernas/;
function tecOn(){return PWA&&!PF.BV&&typeof navigator!=="undefined"&&navigator.maxTouchPoints>0&&!!navigator.mediaDevices;}
function tecBtn(e){return tecOn()&&TEC_EJ.test(e.n)?'<button type="button" class="lnk hl enb" data-tec="1" aria-label="Contar reps con la cámara (prueba)">'+ic("camera")+'Cámara</button>':'';}
function tecAbrir(){ /* el descanso que esté corriendo sigue al regresar */
  try{sessionStorage.setItem("pvtec",JSON.stringify({v:view,f:$("timer").classList.contains("on")&&TM.end>Date.now()?TM.end:0,l:$("tms").textContent}));}catch(e){}
  location.href="camara/";}
function tecVuelve(){var x=null;try{x=JSON.parse(sessionStorage.getItem("pvtec")||"null");sessionStorage.removeItem("pvtec");}catch(e){}
  if(!x||!tecOn())return;if(x.v==="entreno"||x.v==="mas")show(x.v);
  var s=Math.round((+x.f-Date.now())/1000);if(s>2&&s<900)startRest(s,String(x.l||"").slice(0,80));}
document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("[data-tec]"))tecAbrir();});
/* al volver con "atrás" el iPhone puede enseñar la app congelada tal como estaba: ahí el descanso sigue solo */
window.addEventListener("pageshow",function(e){if(e.persisted)try{sessionStorage.removeItem("pvtec");}catch(x){}});
setTimeout(tecVuelve,0);
