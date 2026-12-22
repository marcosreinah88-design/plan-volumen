/* ===== Entreno visual (22 dic 2026). Pedido por Marcos: "Así como mejoraste la tarjeta de comida y progreso mejora la de entreno".
   Mismo lenguaje que Comida, Fuerza, Resumen y Cuerpo: iconos a color, números grandes, poco texto, entendible de un vistazo
   para alguien que no sabe de ejercicio. Aquí van las piezas de dibujo que usa renderEntreno() de app.js:
   la fila de días con el cuerpo chiquito, el aro de series de la tarjeta de arriba, la barra de las 6 semanas del bloque
   y los renglones de la tarjeta de cada ejercicio. No cambia ningún dato, peso, serie ni ejercicio: solo cómo se ve. ===== */

/* iconos nuevos (mismo estilo que CMI_DEF/FZI_DEF: color real, contorno más oscuro, sombra y brillo) */
var ENI_DEF=[
 ["repe",'<circle cx="12" cy="12" r="8.8" fill="#B9A3F5" stroke="#6A4FC2" stroke-width="1"/><path d="M20.8 12a8.8 8.8 0 0 1-15 6.2A8.8 8.8 0 0 0 19 6.2a8.7 8.7 0 0 1 1.8 5.8Z" fill="#9C82EA" stroke="none"/><path d="M16.6 10.2A5 5 0 0 0 7.8 9M7.4 13.8a5 5 0 0 0 8.8 1.2" fill="none" stroke="#FFFFFF" stroke-width="1.9"/><path d="M7.2 6.6 7.6 9.4l2.8-.5M16.8 17.4l-.4-2.8-2.8.5" fill="none" stroke="#FFFFFF" stroke-width="1.9"/>'],
 ["bandera",'<path d="M5.6 3.4v17.6" fill="none" stroke="#6E7A86" stroke-width="2"/><path d="M6.4 4.4h11.8l-2.6 4 2.6 4H6.4Z" fill="#3DDC97" stroke="#08805A" stroke-width="1"/><path d="M6.4 4.4h3.9v4H6.4ZM14.2 8.4h-3.9v4h3.9Z" fill="#FFFFFF" stroke="none" opacity=".9"/><path d="M3.6 21h4" fill="none" stroke="#6E7A86" stroke-width="1.6"/>'],
 ["rayo",'<path d="M13.6 2.8 5.4 13.4h5.4l-1.4 7.8 8.2-10.6h-5.4Z" fill="#F6C343" stroke="#A87A0E" stroke-width="1"/><path d="M13.6 2.8 12.2 10.6h5.4l-3 3.9 1.1-5.2h-4.1Z" fill="#DDA51E" stroke="none"/>']];
ENI_DEF.forEach(function(x){CMI[x[0]]=x[1];});

/* los músculos de un día de la rutina (claves de MUSN, sin repetir) para el cuerpo chiquito */
function enDiaMus(x){var g=WG()[x]||GD[x];if(!g||!g.ex)return null;var P=[];
  g.ex.forEach(function(e){var m=musOf(e);if(m)m.p.forEach(function(k){if(P.indexOf(k)<0)P.push(k);});});return P.length?P:null;}
/* "pecho, hombro y tríceps": los músculos principales del día en palabras sencillas (FZMN de fuerza.js) */
function enMusTx(L){if(!L)return "";var a=[];L.forEach(function(k){var t=String((typeof FZMN!=="undefined"&&FZMN[k])||MUSN[k]||"").replace(/ de (enfrente|lado|atrás)$/,"");if(t&&a.indexOf(t)<0)a.push(t);});
  a=a.slice(0,4);return a.length<2?a.join(""):a.slice(0,-1).join(", ")+" y "+a[a.length-1];}
/* un día de la fila de arriba: día, cuerpo chiquito y nombre corto */
function enDiaHTML(x,rest,hoy){var sup=x==="sup",n=sup?"Corto":DAYS[KEYS.indexOf(x)].s;
  return '<span class="ewdd">'+esc(n)+(hoy?'<em>hoy</em>':'')+'</span>'+fzMiniK(sup?null:enDiaMus(x))+'<b>'+esc(sup?'Cuerpo completo':SHORT[x])+'</b>'+(rest?'<small>descanso</small>':'');}
/* aro de series de la tarjeta de arriba: el número lo pone updWoStats() en #stS, el aro lo llena enAro() */
function enAroHTML(){return '<div class="enaro" id="woaro" style="--p:0"><span class="stat" id="stS"><b></b><small>series</small></span></div>';}
function enAro(n,tot){var a=$("woaro");if(!a)return;a.style.setProperty("--p",tot?Math.round(Math.min(1,n/tot)*100):0);a.classList.toggle("ok",tot>0&&n>=tot);}
/* las 6 semanas del bloque: barritas y cuánto esfuerzo toca esta semana */
function enSemHTML(bi){var s="";for(var i=0;i<6;i++)s+='<i class="'+(i<bi.wk?'pas':i===bi.wk?'cur':'')+'"></i>';
  return '<div class="ensem">'+cmI(bi.wk===5?"luna":"rayo")+'<div><b>Semana '+(bi.wk+1)+' de 6</b><span class="ensemb" aria-hidden="true">'+s+'</span><p>'+esc(RIRP[bi.wk])+'</p></div></div>';}
/* renglón de un ejercicio: series, reps y descanso con su dibujo */
function enMetaHTML(e,n,reps){var r=String(reps||"").trim(),rr=/\d$/.test(r);
  return '<div class="ex-meta enm"><span class="enp">'+cmI("pesa")+'<b>'+n+'</b> series</span>'+(r?'<span class="enp">'+cmI("repe")+'<b>'+esc(r)+'</b>'+(rr?' reps':'')+'</span>':'')+
    '<span class="enp" title="Descanso entre series">'+cmI("reloj")+'<b>'+esc(e.rest)+'</b></span>'+(e.ss?'<span class="ss">'+e.ss+'</span>':'')+(e.arm?'<span class="armt">brazo</span>':'')+'</div>';}
/* puntitos de las series (se pintan solos con CSS según .set.ok) */
function enPuntos(n){var s="";for(var j=0;j<n;j++)s+='<i></i>';return '<span class="enpts" aria-hidden="true">'+s+'</span>';}
/* lo que toca hoy (peso sugerido) en un cuadro con dibujo */
function enHoyHTML(sug){if(!sug)return "";var k=sug.k==="up"?"up":sug.k==="eqv"?"eqv":"eq";
  return '<div class="enhoy '+k+'">'+cmI(k==="up"?"sube":k==="eqv"?"uni":"igual")+'<div><span>Hoy</span><p class="ex-sug'+(k==="up"?' up':'')+'">'+(sug.s||sug.t)+'</p></div></div>';}
/* botones de abajo de cada ejercicio: mismos data-* de siempre, con dibujo */
function enBtns(h){return String(h||"").replace(/class="lnk hl( swbtn)?"/g,function(m,s){return 'class="lnk hl enb'+(s||"")+'"';});}
