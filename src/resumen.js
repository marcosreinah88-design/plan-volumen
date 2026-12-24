/* ===== Resumen visual (21 dic 2026). Pedido por Marcos: "Así como mejoraste fuerza… que uno mejore resumen".
   Mismo lenguaje que Fuerza y Comida: tarjetas redondas, iconos a color, un número grande, barras simples, tocar para ver,
   y lo técnico (gráfica, promedios, registros, cómo se calcula) plegado. Aquí van las piezas de Progreso → Resumen:
   la tarjeta de peso (#pgw), la de la semana (#pgweek) y la parte de arriba de Días cumplidos (#pgdias).
   No cambia ningún dato ni cálculo: usa los mismos (wTrend, wVerdict, mgData, dayStat, dcount, dstreaks). ===== */

/* iconos nuevos, mismo estilo que CMI_DEF y FZI_DEF (color real, contorno más oscuro, sombra y brillo) */
var RSI_DEF=[
 ["bascula",'<rect x="3.6" y="4" width="16.8" height="16.6" rx="4" fill="#DCE3EA" stroke="#6E7A86" stroke-width="1"/><path d="M16.4 4.2a4 4 0 0 1 4 4v8.4a4 4 0 0 1-4 4h-3a5.8 5.8 0 0 0 4.6-5.7V8.6a4.4 4.4 0 0 0-1.6-4.4Z" fill="#C3CDD6" stroke="none"/><path d="M7.2 11.4a4.8 4.8 0 0 1 9.6 0Z" fill="#FFFFFF" stroke="#6E7A86" stroke-width="0.9"/><path d="M12 11.4l2.3-3.3" fill="none" stroke="#E0453A" stroke-width="1.4"/><circle cx="12" cy="11.4" r="0.95" fill="#3A444D"/><path d="M7.6 16.8h8.8" fill="none" stroke="#AEB9C3" stroke-width="1.3"/><path d="M6.2 6.6a3 3 0 0 1 2-1.4" fill="none" stroke="#FFFFFF" stroke-width="1" stroke-opacity="0.75"/>'],
 ["gota",'<path d="M12 3.2c3.4 4.4 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 2.6-6.6 6-11Z" fill="#6FB7F2" stroke="#2D74B8" stroke-width="1"/><path d="M18 14.2a6 6 0 0 1-8.6 5.4A6 6 0 0 0 16.6 11c.9 1.1 1.4 2.1 1.4 3.2Z" fill="#4C9BE0" stroke="none"/><path d="M9 14a3.4 3.4 0 0 1 1.6-3.2" fill="none" stroke="#FFFFFF" stroke-width="1.3" stroke-opacity="0.85"/>'],
 ["fuego",'<path d="M12 2.8c.6 3 3.6 4.6 4.6 7.6a6.6 6.6 0 0 1-4.6 10.8A6.4 6.4 0 0 1 5.6 14c0-2.4 1.2-4 2.4-5.2.2 1.4.8 2.4 1.8 3C9.8 8.6 10.8 5.4 12 2.8Z" fill="#FF8A3D" stroke="#B4471A" stroke-width="1"/><path d="M12 21.2a3.6 3.6 0 0 1-3.6-3.6c0-2 1.6-3 2.4-4.8.8 1.6 1.4 1.8 2.2 1.2.6 1 2.6 2 2.6 3.8a3.6 3.6 0 0 1-3.6 3.4Z" fill="#FFD24A" stroke="none"/><path d="M8 12.6a4 4 0 0 1 .8-2.2" fill="none" stroke="#FFFFFF" stroke-width="1" stroke-opacity="0.6"/>'],
 ["rapido",'<circle cx="12" cy="12" r="8.8" fill="#F5B04A" stroke="#A8660E" stroke-width="1"/><path d="M20.8 12a8.8 8.8 0 0 1-15 6.2A8.8 8.8 0 0 0 19 6.2a8.7 8.7 0 0 1 1.8 5.8Z" fill="#E0962A" stroke="none"/><path d="M8 12.4l4-4 4 4M8 16.6l4-4 4 4" fill="none" stroke="#FFFFFF" stroke-width="2"/>']];
RSI_DEF.forEach(function(x){CMI[x[0]]=x[1];});

/* ---------- peso ---------- */
/* en qué zona va tu ritmo: lo = por debajo de la meta, ok = en la meta, hi = más rápido, dn = estás bajando */
function rsZona(t){if(!t)return null;if(!WMETA)return null;if(t.kgw<0&&WDIR==="ganar")return "dn";return t.kgw<WMETA[0]?"lo":t.kgw>WMETA[1]?"hi":"ok";}
var RSZ={ok:["listo","Vas bien","en la meta"],lo:["igual","Vas lento","menos que la meta"],hi:["rapido","Vas rápido","más que la meta"],dn:["baja","Estás bajando","de peso"]};
/* las mismas zonas cuando el plan es bajar o mantenerse: lo = pierdes de más, hi = pierdes de menos o subes */
function rsZT(z,t){if(WDIR==="ganar")return RSZ[z];var b=WDIR==="bajar";
  return z==="ok"?["listo",b?"Vas bien":"Te mantienes","en la meta"]:z==="lo"?[b?"rapido":"baja",b?"Vas rápido":"Estás bajando",b?"más que la meta":"de peso"]:z==="hi"?(b&&t.kgw<=0?["igual","Vas lento","menos que la meta"]:["rapido","Estás subiendo","de peso"]):null;}
/* consejo corto (el largo sigue en "Ver gráfica y todos los datos") */
function rsTip(z){if(z==="lo"||z==="dn")return 'Si sigue así 2 semanas más, come <b>½ taza más</b> de arroz o pasta en la comida.';
  if(z==="hi"&&wPiso())return WPISOT;
  if(z==="hi")return 'Si sigue así 2 semanas más, come <b>½ taza menos</b> de arroz o pasta en la comida.';return 'Sigue igual. Lo estás haciendo bien.';}
/* la barra de "qué tan rápido subes": tres zonas iguales (lento, meta, rápido) y una marca con tu ritmo */
function rsGauge(t){var m0=WMETA[0],m1=WMETA[1],sp=Math.max(m1-m0,0.1),k=t.kgw,pc;
  if(k<m0)pc=33.3*Math.max(0,1-(m0-k)/(2*sp));else if(k>m1)pc=66.7+33.3*Math.min(1,(k-m1)/(2*sp));else pc=33.3+33.3*(k-m0)/(m1-m0||1);
  pc=Math.max(4,Math.min(96,pc));var z=rsZona(t);
  return '<div class="rsg" role="img" aria-label="Tu ritmo: '+wSigned(k)+' '+bwU()+' por semana; la meta es de '+wMetaTxt()+'">'+
    '<div class="rsgt"><i class="lo"></i><i class="ok"></i><i class="hi"></i><b class="rsgm '+(z||"")+'" style="left:'+pc.toFixed(1)+'%"><span>'+wSigned(k)+' '+bwU()+'</span></b></div>'+
    '<div class="rsgl">'+(WDIR==="bajar"?'<span>Rápido</span><span>Meta</span><span>Lento</span>':WDIR==="mantener"?'<span>Bajas</span><span>Meta</span><span>Subes</span>':'<span>Lento</span><span>Meta</span><span>Rápido</span>')+'</div></div>';}
/* promedio de cada semana (lunes a domingo), las últimas 8 que tienen pesadas */
function rsSemanas(E){var by={};E.forEach(function(x){var k=iso(mondayOf(x.d));(by[k]=by[k]||[]).push(x);});
  return Object.keys(by).sort().slice(-8).map(function(k){var L=by[k];return {m:fromIso(k),L:L,a:avg(L.map(function(x){return x.kg;}))};});}
var rsWSel=null;
function rsWBarsHTML(S){if(!S.length)return "";var V=S.map(function(s){return s.a;}),mx=Math.max.apply(null,V),mn=Math.min.apply(null,V),sel=rsWSel==null||rsWSel>=S.length?S.length-1:rsWSel;
  return '<div class="fzbars rsbars" role="group" aria-label="Tu peso promedio de cada semana">'+S.map(function(s,i){var pc=mx>mn?30+70*(s.a-mn)/(mx-mn):70,cur=sameDay(s.m,mondayOf(TODAY));
    return '<button type="button" class="fzb'+(i===S.length-1?' last':'')+'" data-rsw="'+i+'" aria-pressed="'+(i===sel)+'" aria-label="Semana del '+s.m.getDate()+' '+MES3[s.m.getMonth()]+': promedio '+bw(s.a)+' '+bwName()+'">'+
      '<em>'+bw(s.a)+'</em><i><b style="height:'+pc.toFixed(0)+'%"></b></i><span>'+(cur?'esta':s.m.getDate()+' '+MES3[s.m.getMonth()])+'</span></button>';}).join("")+'</div>'+rsWDetHTML(S[sel]);}
/* al tocar una semana: sus pesadas en pastillas */
function rsWDetHTML(s){if(!s)return "";return '<div class="fzses rsdet"><span class="fzsd">Semana del '+s.m.getDate()+' '+MES3[s.m.getMonth()]+'</span><div class="fzsp">'+
  s.L.map(function(x){return '<span><i>'+DAYS[x.d.getDay()].s+'</i><b>'+bw(x.kg)+'</b> '+bwU()+'</span>';}).join("")+'</div></div>';}
/* ¿músculo o grasa?, en corto: el título y una frase */
function rsMgHTML(t){var o=mgData(t);if(!o.v||/^(Vas rápido|Poco cambio)$/.test(o.v[1]))return "";   /* esos dos solo repiten el ritmo de arriba */var ic={mu:"listo",gr:"rapido",mx:"igual",lo:"igual"}[o.v[0]]||"igual";
  return '<div class="rsmg '+o.v[0]+'">'+cmI(ic)+'<div><span>¿Músculo o grasa?</span><b>'+o.v[1]+'</b><p>'+o.v[2]+'</p></div></div>';}
/* la tarjeta completa de peso. gr = la gráfica con su horizonte y kp = las 3 cifras (a la vista, Marcos las quiso);
   tec = lo demás que ya existía (textos largos, revisión, registros), va plegado */
function rsPesoHTML(E,last,tr,tec,gr,kp){var z=rsZona(tr),S=rsSemanas(E),h='<div class="fzh">'+cmI("bascula")+'<h3>Tu peso</h3>'+(WMETA?'<span>meta '+wMetaTxt()+'</span>':'')+'</div>';
  var c1='<div class="fzbig rsnow">'+cmI("bascula")+'<span>'+(last&&sameDay(last.d,TODAY)?'Hoy pesas':'Tu peso')+'</span><b>'+(last?bw(last.kg)+'<small> '+bwU()+'</small>':'—')+'</b><em>'+(last?(sameDay(last.d,TODAY)?'pesado hoy':'pesado el '+last.d.getDate()+' '+MES3[last.d.getMonth()]):'todavía no te pesas')+'</em></div>';
  var c2;if(!tr)c2='<div class="fzbig">'+cmI("calendario")+'<span>Tu ritmo</span><b>—</b><em>pésate unas 4 veces y aquí sale</em></div>';
  else{var q=(z&&rsZT(z,tr))||["igual","Tu ritmo",""];c2='<div class="fzbig rsz '+(z||"")+'">'+cmI(q[0])+'<span>'+q[1]+'</span><b>'+wSigned(tr.kgw)+'<small> '+bwU()+'/sem</small></b><em>'+q[2]+'</em></div>';}
  h+='<div class="fztop">'+c1+c2+'</div>';
  if(tr&&WMETA)h+=rsGauge(tr);
  if(tr&&z)h+='<p class="cmnote rstip '+z+'">'+cmI(z==="ok"?"listo":"foco")+'<span>'+rsTip(z)+'</span></p>';
  if(E.length||BASEKG)h+='<div class="fzsec">'+cmI("barras")+'<b>Tu gráfica</b></div>'+gr+kp;
  h+='<form class="wform rsform" id="wf"><label><input type="number" inputmode="decimal" step="0.1" '+bwMinMax()+' id="wi" placeholder="'+((last?last.kg:BASEKG)?bw(last?last.kg:BASEKG):'')+'" aria-label="Peso en '+bwName()+'"><span>'+bwU()+'</span></label><button class="btn pri" type="submit">Guardar</button></form>';
  if(S.length>1)h+='<div class="fzsec">'+cmI("calendario")+'<b>Cada semana</b><span class="muted small">toca una</span></div>'+rsWBarsHTML(S);
  h+=rsMgHTML(tr);
  return h+more("rstec",cmI("libro")+'Ver registros y cómo se calcula',tec,"fzmas");}
$("pgw").addEventListener("click",function(e){var b=e.target.closest("[data-rsw]");if(!b)return;rsWSel=+b.dataset.rsw;
  var W=getDoc("weights",{e:[]}),E=W.e.map(function(r){return {d:fromIso(r[0]),kg:r[1]};}).sort(function(a,c){return a.d-c.d;}),S=rsSemanas(E);
  $("pgw").querySelectorAll("[data-rsw]").forEach(function(x){x.setAttribute("aria-pressed",x===b);});var o=$("pgw").querySelector(".rsdet");if(o)o.outerHTML=rsWDetHTML(S[rsWSel]);});

/* ---------- la semana ---------- */
function rsBar(a,b,cls){return '<i class="rsbr '+cls+'"><b style="width:'+(b?Math.min(100,Math.round(a/b*100)):0)+'%"></b></i>';}
/* W = {ts,tp,tm,tmo,water,gmin,upto,D:[{d,ds,tot,m,ml}]} (lo arma renderProgreso con los mismos cálculos de antes) */
function rsSemanaHTML(W,mon){var h='<div class="fzh">'+cmI("calendario")+'<h3>Tu semana</h3><span>'+mon.getDate()+(mon.getMonth()!==addD(mon,6).getMonth()?' '+MES3[mon.getMonth()]:'')+' – '+addD(mon,6).getDate()+' '+MES3[addD(mon,6).getMonth()]+'</span></div>';
  h+='<div class="rstres">'+
    '<div class="rst gym">'+cmI("pesa")+'<span>'+GYT+'</span><b>'+W.ts+'<small>/'+W.tp+'</small></b><em>'+(NOGYM?'sesiones':'series')+'</em>'+rsBar(W.ts,W.tp,"g")+'</div>'+
    '<div class="rst com">'+cmI("plato")+'<span data-lgc="tab">Comida</span><b>'+W.tm+'<small>/'+W.tmo+'</small></b><em>comidas</em>'+rsBar(W.tm,W.tmo,"f")+'</div>'+
    '<div class="rst agua">'+cmI("gota")+'<span>Agua</span><b>'+fmt1.format(Math.round(W.water/100)/10)+'<small> L</small></b><em>'+(W.upto?'≈ '+fmt1.format(Math.round(W.water/W.upto/100)/10)+' L al día':'')+'</em>'+rsBar(W.water,agE()*Math.max(1,W.upto),"a")+'</div></div>';
  var sel=null;W.D.forEach(function(x,i){if(sameDay(x.d,TODAY))sel=i;});if(sel==null)sel=W.D.length-1;
  h+='<div class="rsdays" role="group" aria-label="Cada día de la semana">'+W.D.map(function(x,i){var st=dayStat(x.d),ok=!st.fut&&!st.pre&&st.both&&!st.pz;
    return '<button type="button" class="rsd'+(sameDay(x.d,TODAY)?' hoy':'')+(st.fut?' fut':'')+'" data-rsd="'+i+'" aria-pressed="'+(i===sel)+'" aria-label="'+DAYS[x.d.getDay()].n+': '+x.ds+' de '+x.tot+(NOGYM?' sesiones, ':' series, ')+x.m.n+' de '+x.m.of+' comidas">'+
      '<em>'+(ok?cmI("listo"):'')+'</em><div class="rsdb"><i class="g"><b style="height:'+(x.tot?Math.min(100,Math.round(x.ds/x.tot*100)):0)+'%"></b></i><i class="f"><b style="height:'+(x.m.of?Math.round(x.m.n/x.m.of*100):0)+'%"></b></i></div><span>'+DAYS[x.d.getDay()].s+'</span></button>';}).join("")+'</div>';
  h+='<div class="rsleg"><span><i class="g"></i>'+GYT.toLowerCase()+'</span><span data-lgc="tab"><i class="f"></i>comida</span><span>'+cmI("listo")+'día en verde</span></div>';
  h+=rsDiaHTML(W.D[sel]);
  if(W.gmin>=1)h+='<p class="cmnote">'+cmI("reloj")+'<span>Esta semana entrenaste <b>'+dur(W.gmin)+'</b></span></p>';
  return h;}
function rsDiaHTML(x){if(!x)return "";var st=dayStat(x.d);
  return '<div class="fzses rsdia"><span class="fzsd">'+DAYS[x.d.getDay()].n+' '+x.d.getDate()+' '+MES3[x.d.getMonth()]+(st.fut?' · todavía no llega':'')+'</span><div class="fzsp">'+
    (x.tot?'<span>'+cmI("pesa")+'<b>'+x.ds+'/'+x.tot+'</b> '+(NOGYM?(x.tot===1?'sesión':'sesiones'):'series')+'</span>':'<span>'+cmI("luna")+(pzMia(x.d)?'en pausa':'descanso')+'</span>')+
    '<span>'+cmI("plato")+'<b>'+x.m.n+(pzMia(x.d)?'':'/'+x.m.of)+'</b> comidas</span><span>'+cmI("gota")+'<b>'+fmt1.format(Math.round(x.ml/100)/10)+'</b> L</span></div></div>';}
var RSWK=null;
$("pgweek").addEventListener("click",function(e){var b=e.target.closest("[data-rsd]");if(!b||!RSWK)return;
  $("pgweek").querySelectorAll("[data-rsd]").forEach(function(x){x.setAttribute("aria-pressed",x===b);});var o=$("pgweek").querySelector(".rsdia");if(o)o.outerHTML=rsDiaHTML(RSWK.D[+b.dataset.rsd]);});

/* ---------- días en verde: lo de arriba (racha grande) ---------- */
function rsRachaHTML(S2,mc){
  return '<div class="fzh">'+cmI("fuego")+'<h3>Días en verde</h3><span>desde el '+fmtD(iso(START))+'</span></div>'+
    '<div class="rsfire">'+cmI("fuego")+'<b>'+S2.cur+'</b><span>'+(S2.cur===1?'día seguido':'días seguidos')+'<br>en verde</span></div>'+
    '<div class="fztop"><div class="fzbig gold">'+cmI("trofeo")+'<span>Tu mejor racha</span><b>'+S2.best+'<small> '+(S2.best===1?'día':'días')+'</small></b></div>'+
    '<div class="fzbig up">'+cmI("listo")+'<span>Verdes en '+MESL[TODAY.getMonth()].toLowerCase()+'</span><b>'+mc.b+'<small> '+(mc.b===1?'día':'días')+'</small></b></div></div>'+
    '<p class="cmnote">'+cmI("foco")+'<span>Un día es verde cuando cumples '+(NOGYM?'tu deporte':'el gym')+' y la comida.</span></p>';}
