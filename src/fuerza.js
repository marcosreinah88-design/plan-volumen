/* ===== Fuerza visual (19 dic 2026). Pedido por Marcos: "En fuerza al igual que en comida hazlo más dinámico, como si un niño
   que no entiende nada de ejercicio lo fuera a leer… se ve muy pesada con información y no se entiende nada y causa estrés visual".
   Aquí van las piezas de dibujo de Progreso → Fuerza (renderExStats y la tarjeta de récords en app.js las usan):
   iconos a color con el mismo estilo que los de Comida, el cuerpo chiquito con el músculo que trabaja, las barras de cada vez
   y las tarjetas de récords. No cambia ningún dato, peso ni ejercicio: solo cómo se ve. ===== */

/* Iconos propios (mismo estilo que CMI_DEF de comida.js: color real por parte, contorno en un tono más oscuro, sombra y brillo).
   Se agregan a CMI, así cmI("trofeo") funciona igual que los de comida. */
var FZI_DEF=[
 ["trofeo",'<path d="M7 3.6h10v5.2a5 5 0 0 1-10 0Z" fill="#F6C343" stroke="#A87A0E" stroke-width="1"/><path d="M14.4 3.6H17v5.2a5 5 0 0 1-4.2 4.9c1-1.2 1.6-2.9 1.6-4.9Z" fill="#DDA51E" stroke="none"/><path d="M7 5.2H4.4v1.6a3.4 3.4 0 0 0 3.4 3.4M17 5.2h2.6v1.6a3.4 3.4 0 0 1-3.4 3.4" fill="none" stroke="#C9971C" stroke-width="1.3"/><path d="M10.6 13.6h2.8v3.2h-2.8Z" fill="#DDA51E" stroke="#A87A0E" stroke-width="0.8"/><path d="M7.6 16.8h8.8a1 1 0 0 1 1 1v2.6H6.6v-2.6a1 1 0 0 1 1-1Z" fill="#8C5A2E" stroke="#5C3614" stroke-width="0.9"/><path d="M9 18.4h6" fill="none" stroke="#F6C343" stroke-width="1"/><path d="M8.8 5v3.4c0 1 .3 1.9.9 2.6" fill="none" stroke="#FFFFFF" stroke-width="1.2" stroke-opacity="0.7"/>'],
 ["sube",'<circle cx="12" cy="12" r="8.8" fill="#3DDC97" stroke="#08805A" stroke-width="1"/><path d="M20.8 12a8.8 8.8 0 0 1-15 6.2A8.8 8.8 0 0 0 19 6.2a8.7 8.7 0 0 1 1.8 5.8Z" fill="#22B97A" stroke="none"/><path d="M12 17V7.6M7.8 11.6 12 7.4l4.2 4.2" fill="none" stroke="#FFFFFF" stroke-width="2.2"/><path d="M6.6 8.4a6.4 6.4 0 0 1 3.4-3" fill="none" stroke="#FFFFFF" stroke-width="1" stroke-opacity="0.6"/>'],
 ["igual",'<circle cx="12" cy="12" r="8.8" fill="#7DA9EC" stroke="#3D74BF" stroke-width="1"/><path d="M20.8 12a8.8 8.8 0 0 1-15 6.2A8.8 8.8 0 0 0 19 6.2a8.7 8.7 0 0 1 1.8 5.8Z" fill="#5E8ED6" stroke="none"/><path d="M7.6 10h8.8M7.6 14h8.8" fill="none" stroke="#FFFFFF" stroke-width="2.2"/>'],
 ["baja",'<circle cx="12" cy="12" r="8.8" fill="#F5B04A" stroke="#A8660E" stroke-width="1"/><path d="M20.8 12a8.8 8.8 0 0 1-15 6.2A8.8 8.8 0 0 0 19 6.2a8.7 8.7 0 0 1 1.8 5.8Z" fill="#E0962A" stroke="none"/><path d="M12 7v9.4M7.8 12.4l4.2 4.2 4.2-4.2" fill="none" stroke="#FFFFFF" stroke-width="2.2"/>'],
 ["casa",'<path d="M5.4 11.4 12 5.6l6.6 5.8V19a1.4 1.4 0 0 1-1.4 1.4H6.8A1.4 1.4 0 0 1 5.4 19Z" fill="#F3E2C4" stroke="#A8865A" stroke-width="1"/><path d="M15 8.6l3.6 3.2V19a1.4 1.4 0 0 1-1.4 1.4H15Z" fill="#E2CCA6" stroke="none"/><path d="M2.8 12.2 12 4l9.2 8.2" fill="none" stroke="#C2413A" stroke-width="2.2"/><path d="M10 20.4v-5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5Z" fill="#8C5A2E" stroke="#5C3614" stroke-width="0.8"/>'],
 ["uni",'<path d="M4 9.6h16v10.8H4Z" fill="#DCE3EA" stroke="#6E7A86" stroke-width="1"/><path d="M16 9.6h4v10.8h-4Z" fill="#C3CDD6" stroke="none"/><path d="M2.6 9.6 12 4l9.4 5.6Z" fill="#5E8ED6" stroke="#2D5E9E" stroke-width="1"/><path d="M6.4 12v6M9.4 12v6M14.6 12v6M17.6 12v6" fill="none" stroke="#8E9BA8" stroke-width="1.4"/><path d="M3 20.4h18" fill="none" stroke="#6E7A86" stroke-width="1.2"/>'],
 ["toca",'<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10l5 1.2c1.2.3 2 1.4 1.8 2.6l-.8 5A2.5 2.5 0 0 1 15.5 21h-4a3 3 0 0 1-2.3-1.1l-3.4-4.2a1.5 1.5 0 0 1 2.2-2Z" fill="#F3C9A0" stroke="#A8704A" stroke-width="1"/>']];
FZI_DEF.forEach(function(x){CMI[x[0]]=x[1];});

/* nombre corto: lo que va antes de "(" o "," (p. ej. "Press inclinado con mancuernas") */
function fzCorto(n){n=String(n||"");var i=n.search(/ \(|,| \+/);return i>0?n.slice(0,i):n;}
/* el cuerpo chiquito: de frente o de espalda, según dónde está el músculo que más trabaja */
function fzMini(e){var m=e?musOf(e):null;return fzMiniK(m?m.p:null);}
/* lo mismo, con la lista de músculos (claves de MUSN) ya hecha: lo usan también las publicaciones de Amigos */
function fzMiniK(L){if(!L)return '<svg class="fi fzpesa" viewBox="0 0 24 24" aria-hidden="true">'+CMI.pesa+'</svg>';
  var m={p:L},P={};m.p.forEach(function(k){P[k]=1;});
  var nb=0,nf=0;m.p.forEach(function(k){if(MUSB[k]&&!MUSF[k])nb++;else nf++;});var back=nb>nf;
  var D=back?MUSB:MUSF,o="";
  Object.keys(D).forEach(function(k){var kk=k==="trpF"?"trp":k==="gemF"?"gem":k;if(back&&k==="trp")return;o+='<path class="'+(P[kk]?"mp":"m0")+'" d="'+D[k]+'"/>';});
  var uid="fz"+(++musN),base=MUSBASE.replace('id="hm"','id="'+uid+'"').replace('href="#hm"','href="#'+uid+'"');
  var body='<g class="mb">'+base+'</g>'+(back?'<path class="'+(P.trp?"mp":"m0")+'" d="'+MUSB.trp+'"/>':'')+o+'<g transform="translate(100,0) scale(-1,1)">'+o+'</g>';
  return '<svg class="musc fzmini" viewBox="14 2 72 196" aria-hidden="true">'+body+'</svg>';}
/* nombres de músculos en palabras de todos los días (para quien no sabe de gym) */
var FZMN={pecS:"pecho",pec:"pecho",dA:"hombro de enfrente",dL:"hombro de lado",dP:"hombro de atrás",bic:"bíceps",brq:"bíceps",ant:"antebrazo",
  abs:"abdomen",obl:"costados del abdomen",cua:"frente del muslo",adu:"parte de adentro del muslo",trp:"trapecio",lat:"espalda",rom:"espalda de en medio",
  tri:"tríceps",lum:"espalda baja",glu:"glúteos",isq:"parte de atrás del muslo",gem:"pantorrilla",sol:"pantorrilla"};
function fzMusTx(e){var m=e?musOf(e):null;if(!m||!m.p.length)return "";var a=[];m.p.forEach(function(k){var t=FZMN[k]||MUSN[k];if(a.indexOf(t)<0)a.push(t);});
  return a.length<2?a[0]:a.slice(0,-1).join(", ")+" y "+a[a.length-1];}
/* número + unidad: con peso en lb (asistidas: la ayuda, en negativo); sin peso solo reps */
function fzSet(x){return x[0]?'<b>'+kgs(x[0])+'</b> lb × '+x[1]:'<b>'+x[1]+'</b> reps';}
/* barras de cada vez: peso de la serie más pesada de cada día (las últimas 8). La más alta lleva trofeo. */
function fzBarsHTML(H,sel){var L=H.slice(-8),off=H.length-L.length,useR=L.every(function(h){return !h.top[0];});
  var V=L.map(function(h){return useR?h.top[1]:h.top[0];}),mx=Math.max.apply(null,V),mn=Math.min.apply(null,V),bi=-1;
  V.forEach(function(v,i){if(v===mx)bi=i;});
  return '<div class="fzbars" role="group" aria-label="'+(useR?'Repeticiones':'Peso más alto')+' de cada vez que lo hiciste">'+L.map(function(h,i){var v=V[i],pc=mx>mn?32+68*(v-mn)/(mx-mn):70,gi=off+i,d=fromIso(h.d);
    return '<button type="button" class="fzb'+(i===bi?' best':'')+(gi===H.length-1?' last':'')+'" data-fzs="'+gi+'" aria-pressed="'+(gi===sel)+'" aria-label="'+DAYS[d.getDay()].n+' '+fmtD(h.d)+': '+(useR?v+' repeticiones':kgs(v)+' libras por '+h.top[1])+'">'+
      '<em>'+(i===bi?cmI("trofeo","fzbt"):'')+(useR?v:kgs(v))+'<small>'+(useR?'reps':'×'+h.top[1])+'</small></em><i><b style="height:'+pc.toFixed(0)+'%"></b></i><span>'+fmtD(h.d)+'</span></button>';}).join("")+'</div>';}
/* las series de un día, en pastillas */
function fzSesHTML(h){if(!h)return "";var d=fromIso(h.d);
  return '<div class="fzses"><span class="fzsd">'+DAYS[d.getDay()].n+' '+fmtD(h.d)+(h.og?' · casa':'')+'</span><div class="fzsp">'+h.sets.map(function(x,i){return '<span><i>'+(i+1)+'</i>'+fzSet(x)+'</span>';}).join("")+'</div></div>';}
/* lo grande: tu mejor serie y cuánto subiste */
function fzTopHTML(H,chg,desde){var best=H.reduce(function(a,b){return b.e1>a.e1?b:a;}),bs=best.sets.reduce(function(a,x){return e1s(exStat,x)>e1s(exStat,a)?x:a;}),first=desde||H[0];
  var c1='<div class="fzbig gold">'+cmI("trofeo")+'<span>Tu mejor vez</span><b>'+(bs[0]?kgs(bs[0])+'<small> lb</small>':bs[1]+'<small> reps</small>')+'</b><em>'+(bs[0]?'× '+bs[1]+' · ':ASX[exStat]===1&&!bs[2]?'sin ayuda · ':DOMX[exStat]===1?'con tu peso · ':'')+fmtD(best.d)+'</em></div>';
  var c2;if(H.length<2||chg==null)c2='<div class="fzbig">'+cmI("listo")+'<span>Ya empezaste</span><b>1<small> vez</small></b><em>La próxima ya ves si subes</em></div>';
  else if(chg>0)c2='<div class="fzbig up">'+cmI("sube")+'<span>Más fuerte</span><b>+'+chg+'<small> %</small></b><em>que el '+fmtD(first.d)+'</em></div>';
  else if(chg===0)c2='<div class="fzbig eq">'+cmI("igual")+'<span>Igual de fuerte</span><b>0<small> %</small></b><em>que el '+fmtD(first.d)+'</em></div>';
  else c2='<div class="fzbig dn">'+cmI("baja")+'<span>Un poco menos</span><b>'+chg+'<small> %</small></b><em>que el '+fmtD(first.d)+'</em></div>';
  return '<div class="fztop">'+c1+c2+'</div>';}
/* récords: una tarjeta por ejercicio con su cuerpo chiquito y el peso en grande */
function fzRecHTML(B,ids,all){var byId={};allEx().forEach(function(x){byId[x.id]=x;});
  return '<div class="fzrecs">'+ids.slice(0,all?999:6).map(function(id){var b=B[id],x=byId[id]||{n:b.n};
    return '<button type="button" class="fzrc" data-exs="'+esc(id)+'">'+fzMini(x)+'<span class="fzrn">'+esc(fzCorto(b.n))+'</span><b>'+(b.kg?kgs(b.kg)+'<small> lb</small>':b.r+'<small> reps</small>')+'</b><em>'+(b.kg?'× '+b.r+' · ':'')+fmtD(b.d)+'</em></button>';}).join("")+'</div>';}
