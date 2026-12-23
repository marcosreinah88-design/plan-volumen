/* Lector de códigos de barras (23 dic 2026). Página dentro de un marco de la app (src/escaner.js): prende la cámara, busca un EAN o UPC con
   ZXing (zxing-wasm 3.1.9, MIT, en escaner/zx-3.1.9/ tal cual) y le pasa solo los números a la app. La imagen no se guarda ni sale del
   celular: la CSP de esta página solo deja hablar con este mismo sitio. */
(function(){
"use strict";
var $=function(i){return document.getElementById(i);},v=$("v"),cv=document.createElement("canvas"),cx=cv.getContext("2d",{willReadFrequently:true}),
  st={cam:null,fin:false,ant:"",t0:0,luz:false},OP={formats:["EAN13","EAN8","UPCA","UPCE"],tryHarder:true,tryRotate:true,tryInvert:false,maxNumberOfSymbols:1};
function di(t){$("txt").textContent=t;}
ZXingWASM.prepareZXingModule({overrides:{locateFile:function(f){return new URL("zx-3.1.9/"+f,location.href).href;}}});
/* UPC-E (6 dígitos comprimidos) → UPC-A, para que el código sea el mismo que en la base */
function largo(r){var t=String(r.text||"").replace(/\D/g,"");if(!/UPC-?E/i.test(r.format)||t.length!==8)return t;var s=t[0],d=t.slice(1,7),c=t[7],x=d[5];
  return s+(x<"3"?d.slice(0,2)+x+"0000"+d.slice(2,5):x==="3"?d.slice(0,3)+"00000"+d.slice(3,5):x==="4"?d.slice(0,4)+"00000"+d[4]:d.slice(0,5)+"0000"+x)+c;}
function lee(img){return ZXingWASM.readBarcodes(img,OP).then(function(L){var r=L&&L[0];return r&&r.isValid!==false?largo(r):"";});}
function listo(c){st.fin=true;apaga();di("Código leído");if(parent!==window)parent.postMessage({pvcod:c},location.origin);}
function apaga(){if(st.cam)st.cam.getTracks().forEach(function(t){t.stop();});st.cam=null;}
/* solo la franja del centro, a la resolución de la cámara: lo que se ve dentro del cuadro y un poco más */
function cuadro(){if(st.fin||!st.cam)return;var W=v.videoWidth,H=v.videoHeight;if(!W||document.hidden){setTimeout(cuadro,150);return;}
  var bw=v.clientWidth,bh=v.clientHeight,e=Math.max(bw/W,bh/H),w=Math.min(W,Math.round(bw/e)),h=Math.min(H,Math.round(bh/e*0.7)),x=Math.round((W-w)/2),y=Math.max(0,Math.round(H/2-bh/e*0.47));
  /* un cuadro normal y otro agrandado: los códigos chicos o lejanos a veces solo se leen en uno */
  var z=(st.n=(st.n||0)+1)%2?1:1.3;cv.width=Math.round(w*z);cv.height=Math.round(h*z);cx.drawImage(v,x,y,w,h,0,0,cv.width,cv.height);
  lee(cx.getImageData(0,0,cv.width,cv.height)).then(function(c){if(st.fin)return;
    /* el mismo número dos veces en 2 segundos: evita lecturas a medias */
    if(c&&c===st.ant&&Date.now()-st.ta<2000){listo(c);return;}if(c){st.ant=c;st.ta=Date.now();}
    if(!c&&Date.now()-st.t0>9000)di("Acércalo o aléjalo despacio, con buena luz y sin reflejos");
    setTimeout(cuadro,c?30:90);},function(){st.err=(st.err||0)+1;if(st.err>4){apaga();document.body.className="sin";di("El lector no abrió. Escribe los números de abajo.");return;}setTimeout(cuadro,400);});}
function falla(e){document.body.className="sin";apaga();
  di(e&&e.name==="NotAllowedError"?"Falta el permiso de la cámara. En el iPhone: Ajustes › Apps › Safari › Cámara. También puedes usar una foto o escribir los números.":"No se pudo abrir la cámara. Usa una foto o escribe los números.");}
function prende(){if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){falla();return;}
  navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:"environment",width:{ideal:1920},height:{ideal:1080}}}).then(function(m){
    if(st.fin){m.getTracks().forEach(function(t){t.stop();});return;}
    st.cam=m;st.t0=Date.now();v.srcObject=m;var p=v.play();if(p&&p.catch)p.catch(function(){});
    var t=m.getVideoTracks()[0],c=t.getCapabilities?t.getCapabilities():{};
    /* de cerca el iPhone no enfoca: con 2x se lee a unos 15 a 20 cm */
    if(c.zoom&&c.zoom.max>=2)t.applyConstraints({advanced:[{zoom:2}]}).catch(function(){});
    if(c.torch){$("luz").hidden=false;$("luz").onclick=function(){st.luz=!st.luz;t.applyConstraints({advanced:[{torch:st.luz}]}).catch(function(){});this.setAttribute("aria-pressed",st.luz);};}
    di("Pon el código en el cuadro, a unos 15 cm");cuadro();},falla);}
$("foto").addEventListener("change",function(){var f=this.files&&this.files[0];this.value="";if(!f)return;di("Leyendo la foto…");
  /* la foto completa en tres tamaños y luego solo el centro: un código chico o con mucho detalle alrededor se lee en alguno */
  createImageBitmap(f).then(function(b){var P=[[1,2400],[1,1300],[1,800],[0.5,1600],[0.5,900]],n=0;
    return (function va(){if(n>=P.length){if(b.close)b.close();return "";}var p=P[n++],w=b.width*p[0],h=b.height*p[0],k=Math.min(1,p[1]/Math.max(w,h));
      cv.width=Math.round(w*k);cv.height=Math.round(h*k);cx.drawImage(b,(b.width-w)/2,(b.height-h)/2,w,h,0,0,cv.width,cv.height);
      return lee(cx.getImageData(0,0,cv.width,cv.height)).then(function(c){return c||va();});})();}).then(function(c){if(c)listo(c);else di("No encontré un código en la foto. Prueba más de cerca o escribe los números.");},function(){di("No pude abrir esa foto.");});});
window.addEventListener("pagehide",function(){st.fin=true;apaga();});
/* al regresar de otra app el iPhone corta la cámara */
document.addEventListener("visibilitychange",function(){if(document.hidden||st.fin||!st.cam)return;var t=st.cam.getVideoTracks()[0];if(t.readyState==="ended"){st.cam=null;prende();}else v.play().catch(function(){});});
prende();
})();
