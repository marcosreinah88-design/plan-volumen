/* ===== qué día y a qué hora cocinas (aprobado por Marcos el 22 dic 2026). Solo planes de comida de la bienvenida (V.gen): el de Marcos
   sigue en domingo 12:00 y miércoles 21:30.
   - Comida › Cocinar › "Cambiar día u hora". cfg.coc = {a:[día,hora], b:[día,hora]}: a = lo de domingo en la noche a miércoles (domingo o
     sábado); b = lo de jueves a sábado (miércoles o martes). cocSan() en sanDoc.
   - No hay más días a propósito: la comida cocida dura 3 a 4 días en el refri (USDA FSIS, "Leftovers and Food Safety"). Si se cocina
     un día antes, la app pide congelar la porción del último día.
   - cocRef(d) = el domingo o miércoles al que pertenece esa sesión, para saber a qué semana y menú toca.
   - cocSan() la usa sanDoc() antes de que existan las variables de este archivo: no usarlas ahí. ===== */
function cocSan(v){if(!v||typeof v!=="object"||Array.isArray(v))return null;var o={};
  [["a",["dom","sab"]],["b",["mie","mar"]]].forEach(function(q){var x=v[q[0]];
    if(Array.isArray(x)&&q[1].indexOf(x[0])>=0&&typeof x[1]==="string"&&/^([01]?\d|2[0-3]):[0-5]\d$/.test(x[1]))o[q[0]]=[x[0],x[1]];});
  return o.a||o.b?o:null;}
var COCN={dom:"domingo",sab:"sábado",mie:"miércoles",mar:"martes",lun:"lunes",vie:"viernes"};
function cocDe(V){var c=V.gen?(sget("cfg")||{}).coc||{}:{};return {a:c.a||["dom","12:00"],b:c.b||["mie",V.wedH]};}
function cocTipo(d){var V=DV(d),k=KEYS[d.getDay()],c=cocDe(V);if(V.gen&&V.vacio)return "";return k===c.a[0]?"batch":k===c.b[0]?"prep":"";}
function cocRef(d,kind){var k=KEYS[d.getDay()];return (kind==="batch"&&k==="sab")||(kind==="prep"&&k==="mar")?addD(d,1):d;}
function cocMay(k){return COCN[k].charAt(0).toUpperCase()+COCN[k].slice(1);}
/* para Ajustes › Avisos */
function cocAvTx(){var c=cocDe(N2);return cocMay(c.a[0])+" "+c.a[1]+" y "+COCN[c.b[0]]+" "+c.b[1];}
/* notas de la pestaña Cocinar: qué congelar si cocinas un día antes, y cuándo pasar la carne al refri */
function cocNotas(c,i){var q=i?c.b:c.a,an={dom:"sab",sab:"vie",mie:"mar",mar:"lun"}[q[0]],o=[];
  if(q[0]==="sab"||q[0]==="mar")o.push("Congela la comida y la cena del "+(i?"sábado":"miércoles")+" y pásalas al refri la noche anterior. Lo demás va al refri.");
  else o.push("Todo va al refri y se come antes de que pasen 3 días.");
  if(i)o.push("La carne cruda la compras el "+COCN[c.a[0]]+": congélala ese mismo día y pásala al refri el "+COCN[an]+" en la noche.");
  else o.push("Usa frijoles cocidos de bolsa para ahorrar tiempo.");
  return o;}
/* el paso y el lugar de guardado, según el día */
function cocPaso(c,i,t){var q=i?c.b:c.a;return q[0]==="sab"||q[0]==="mar"?t.replace("Se come antes de que pasen 3 días.","La comida y la cena del "+(i?"sábado":"miércoles")+", al congelador."):t;}
function cocLug(V,c,i,t){var q=i?c.b:c.a;return V.gen&&(q[0]==="sab"||q[0]==="mar")?"Refri; 1 porción al congelador":t;}

var COZ=null;
function cocAbrir(){if(!N2.gen)return;var c=cocDe(N2);COZ={a:c.a.slice(),b:c.b.slice()};lbFrom=document.activeElement;cocPinta();$("lb").hidden=false;var x=$("lbbox").querySelector("[data-close]");if(x)x.focus();}
function cocPinta(foco){var box=$("lbbox");
  var sec=function(q,t,L){return '<section class="tmf"><h4>'+t+'</h4><div class="seg" role="group" aria-label="Día">'+L.map(function(k){return '<button type="button" data-coc="'+q+'" data-k="'+k+'" aria-pressed="'+(COZ[q][0]===k)+'">'+cocMay(k)+'</button>';}).join("")+'</div>'+
    '<label class="tmh"><span>Hora</span><input type="time" data-coch="'+q+'" value="'+horPad(COZ[q][1])+'"></label></section>';};
  box.innerHTML='<div class="h"><h3 id="lbt">¿Cuándo cocinas?</h3><button class="x" type="button" data-close aria-label="Cerrar">'+ic("x")+'</button></div>'+
    '<p class="small">Son 2 sesiones a la semana, así nada pasa más de 4 días en el refri.</p>'+
    sec("a","Para comer de domingo en la noche a miércoles",["sab","dom"])+sec("b","Para comer de jueves a sábado",["mar","mie"])+
    '<p class="small bverr" id="cocerr" role="alert"></p><div class="gbtns"><button type="button" class="btn pri" data-cocok="1">Guardar</button></div>';
  if(foco){var f=box.querySelector(foco);if(f)f.focus({preventScroll:true});}}
if(typeof document!=="undefined"&&document.getElementById("lb"))(function(){var lb=$("lb");
  document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("[data-cocab]"))cocAbrir();});
  lb.addEventListener("click",function(e){if(lb.hidden){COZ=null;return;}if(!COZ)return;var b=e.target.closest("button");if(!b)return;
    if(b.dataset.coc){COZ[b.dataset.coc][0]=b.dataset.k;cocPinta('[data-coc="'+b.dataset.coc+'"][data-k="'+b.dataset.k+'"]');}
    else if(b.dataset.cocok){if(horM(COZ.a[1])==null||horM(COZ.b[1])==null){$("cocerr").textContent="Pon las dos horas.";return;}
      var C=cp(sget("cfg")||{});C.coc=cocSan({a:[COZ.a[0],horT(horM(COZ.a[1]))],b:[COZ.b[0],horT(horM(COZ.b[1]))]});sput("cfg",C);COZ=null;closeLB();renderAll();toast("Listo: cocinas "+COCN[C.coc.a[0]]+" y "+COCN[C.coc.b[0]]);}});
  lb.addEventListener("input",function(e){if(COZ&&e.target.dataset&&e.target.dataset.coch)COZ[e.target.dataset.coch][1]=e.target.value;});
})();
if(typeof module!=="undefined")module.exports={cocSan:cocSan,cocNotas:cocNotas,cocPaso:cocPaso};
