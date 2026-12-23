/* ===== Cuerpo visual (21 dic 2026). Pedido por Marcos: "Así como mejoraste fuerza", que Progreso → Cuerpo se vea igual de fácil:
   para alguien que no sabe nada de ejercicio, visual, poco texto, que se entienda de un vistazo.
   Aquí van las piezas de dibujo de Progreso → Cuerpo (renderTanita y renderMedidas en app.js las usan): el número grande de tu músculo,
   cuadros de grasa y peso con su flecha, barras "hacia tu meta", y en medidas los cuadros de brazo y cintura con un veredicto en palabras.
   Los números técnicos quedan en "Ver todos los datos". No cambia ningún dato ni medición: solo cómo se ve. ===== */

/* Iconos propios (mismo estilo que CMI_DEF y FZI_DEF: color real por parte, contorno más oscuro, sombra y brillo). Se agregan a CMI. */
var CUI_DEF=[
 ["musculo",'<path d="M4.2 19.6c-.6-3.4.4-6.6 2.6-9.2l2.2-4.6c.5-1 1.6-1.4 2.6-1l1.6.7c.8.4 1 1.4.5 2.1l-1.5 2.1c1.6-.9 3.6-.9 5.2.2 2.3 1.5 3 4.4 1.7 6.8-1.1 2-3.3 3.1-5.5 2.9Z" fill="#F3C9A0" stroke="#A8704A" stroke-width="1"/><path d="M12.2 10.6c1.4-1 3.4-1.2 5 .1 1.8 1.4 2.3 3.9 1.2 5.8-.9 1.6-2.6 2.6-4.4 2.6 1.6-.9 2.6-2.6 2.5-4.4-.1-1.8-1.6-3.6-4.3-4.1Z" fill="#E2A97E" stroke="none"/><path d="M11.4 5.4l-1.6 3.4" fill="none" stroke="#FFFFFF" stroke-width="1" stroke-opacity="0.6"/><path d="M7.4 14.4c1.2-.8 2.8-1 4.2-.4" fill="none" stroke="#A8704A" stroke-width="0.9"/>'],
 ["grasa",'<path d="M12 3.4c3.2 4 6 7.2 6 10.6a6 6 0 0 1-12 0c0-3.4 2.8-6.6 6-10.6Z" fill="#F6C343" stroke="#A87A0E" stroke-width="1"/><path d="M18 14a6 6 0 0 1-8.6 5.4A6 6 0 0 0 16 13c0-2.2-1-4.4-2.6-6.6 2.8 3.1 4.6 5.4 4.6 7.6Z" fill="#DDA51E" stroke="none"/><path d="M9.2 12.4c.2-1.4 1-2.8 2-4" fill="none" stroke="#FFFFFF" stroke-width="1.2" stroke-opacity="0.7"/>'],
 ["bascula",'<path d="M4 7.4a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v10.2a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3Z" fill="#DCE3EA" stroke="#6E7A86" stroke-width="1"/><path d="M17 4.4a3 3 0 0 1 3 3v10.2a3 3 0 0 1-3 3h-2.4V4.4Z" fill="#C3CDD6" stroke="none"/><path d="M7.4 9.4a4.6 4.6 0 0 1 9.2 0Z" fill="#FFFFFF" stroke="#6E7A86" stroke-width="0.9"/><path d="M12 9.2l1.8-2.6" fill="none" stroke="#E2463A" stroke-width="1.3"/><circle cx="12" cy="9.3" r="0.8" fill="#3A414A" stroke="none"/><path d="M7.6 17.4h2.6M13.8 17.4h2.6" fill="none" stroke="#8E9BA8" stroke-width="1.4"/>'],
 ["cinta",'<circle cx="9.4" cy="11" r="6.2" fill="#F6C343" stroke="#A87A0E" stroke-width="1"/><circle cx="9.4" cy="11" r="2.2" fill="#FFFFFF" stroke="#A87A0E" stroke-width="0.8"/><path d="M9.4 17.2h11.2v3.2H9.4Z" fill="#FFF3C9" stroke="#A87A0E" stroke-width="0.9"/><path d="M12 17.2v1.6M14.4 17.2v2.2M16.8 17.2v1.6M19.2 17.2v2.2" fill="none" stroke="#A87A0E" stroke-width="0.8"/><path d="M5.4 8.4a4.8 4.8 0 0 1 2.6-2.4" fill="none" stroke="#FFFFFF" stroke-width="1.1" stroke-opacity="0.7"/>'],
 ["meta",'<path d="M6 3.6v17" fill="none" stroke="#5C3614" stroke-width="1.6"/><path d="M6.8 4.2h11.4l-2.6 3.8 2.6 3.8H6.8Z" fill="#3DDC97" stroke="#08805A" stroke-width="1"/><path d="M9.2 4.2h2.4v2.5H9.2ZM14 4.2h2.4v2.5H14ZM11.6 6.7H14v2.5h-2.4ZM9.2 9.2h2.4v2.6H9.2Z" fill="#FFFFFF" stroke="none" fill-opacity="0.85"/><ellipse cx="6" cy="20.6" rx="3" ry="0.9" fill="#8E9BA8" stroke="none"/>'],
 ["ojo",'<path d="M12 3.6 21.4 19.6H2.6Z" fill="#F6C343" stroke="#A87A0E" stroke-width="1" stroke-linejoin="round"/><path d="M12 9.4v5" fill="none" stroke="#3A414A" stroke-width="2"/><circle cx="12" cy="17" r="1.1" fill="#3A414A" stroke="none"/>']];
CUI_DEF.forEach(function(x){CMI[x[0]]=x[1];});

/* cambio entre dos números: up = bueno (verde), dn = vigilar (naranja), eq = sin cambio. good: 1 si subir es bueno, -1 si bajar es bueno, 0 neutro.
   tol = cambio que cuenta como "sin cambio" (la cinta tiene ~1 cm de error, la Tanita ~0.05). */
function cuCambio(dv,good,tol){if(dv==null)return null;if(Math.abs(dv)<(tol||0.05))return {k:"eq",ic:"igual"};
  var ok=good===0?null:(dv>0)===(good>0);return {k:ok==null?"eq":ok?"up":"dn",ic:dv>0?"sube":"baja"};}
function cuSigno(v){return (v>0?"+":"−")+fmt1.format(Math.abs(Math.round(v*10)/10));}
/* la pastilla con la flecha: "+1.9 kg" en verde */
function cuChip(dv,good,unit,tol){var c=cuCambio(dv,good,tol);if(!c)return "";
  return '<span class="cuchip '+c.k+'">'+cmI(c.ic)+(c.k==="eq"&&Math.abs(dv)<(tol||0.05)?'igual':cuSigno(dv)+(unit?' '+unit:''))+'</span>';}
/* barra "hacia tu meta": 0 % = tu primera medición, 100 % = llegaste al rango de la meta */
function cuMetaPct(from,cur,g){var t=from<g[0]?g[0]:from>g[1]?g[1]:null;if(t==null||cur>=g[0]&&cur<=g[1])return 100;
  var p=(cur-from)/(t-from)*100;return Math.max(0,Math.min(100,Math.round(p)));}
function cuMetaRow(ic,lbl,from,cur,g,kgUnit,unit){var pc=cuMetaPct(from,cur,g),inG=cur>=g[0]&&cur<=g[1],F=function(v){return kgUnit?bw(v):fmt1.format(v);};
  var falta=inG?'':cur<g[0]?'te faltan '+F(g[0]-cur)+' '+unit:(kgUnit?'pasaste por ':'baja ')+F(cur-g[1])+' '+unit;
  return '<div class="cumr'+(inG?' ok':'')+'">'+cmI(ic)+'<div class="cumt"><div class="cumh"><b>'+lbl+'</b><span>'+(inG?cmI("listo")+'¡En tu meta!':falta)+'</span></div>'+
    '<div class="cumb" role="img" aria-label="'+lbl+': '+pc+' % del camino a tu meta"><i style="width:'+pc+'%"></i></div>'+
    '<div class="cumf"><span>empezaste en '+F(from)+'</span><span>meta '+F(g[0])+'–'+F(g[1])+' '+unit+'</span></div></div></div>';}

/* ---- Tanita: lo de arriba (visible) ---- */
function cuTanTop(c,p,b){var h='',ref=p||null,rd=ref?' desde el '+fmtD(ref.d):'';
  if(c.mm!=null){var mmLow=c.mm<56.7;
    h+='<div class="cuhero">'+cmI("musculo")+'<div><span>Tu músculo</span><b>'+bw(c.mm)+'<small> '+bwU()+'</small></b>'+
      (ref&&ref.mm!=null?cuChip(toU(c.mm-ref.mm),1,bwU())+'<em>'+rd+'</em>':'<em>'+(PF.BV?'Tu primera medición':mmLow?'Todavía abajo de lo normal: hay que subirlo':'En rango normal')+'</em>')+'</div></div>';}
  var t=[];
  if(c.gp!=null)t.push('<div class="cubox">'+cmI("grasa")+'<span>Grasa</span><b>'+fmt1.format(c.gp)+'<small> %</small></b>'+(ref&&ref.gp!=null?cuChip(c.gp-ref.gp,-1,'pts'):'')+'</div>');
  if(c.kg!=null)t.push('<div class="cubox">'+cmI("bascula")+'<span>Peso</span><b>'+bw(c.kg)+'<small> '+bwU()+'</small></b>'+(ref&&ref.kg!=null?cuChip(toU(c.kg-ref.kg),1,bwU()):'')+'</div>');
  if(t.length)h+='<div class="cuduo">'+t.join("")+'</div>';
  return h;}
function cuTanMeta(c,b){if(!TGOAL||!b)return "";var r='';
  if(c.mm!=null&&b.mm!=null&&TGOAL.mm)r+=cuMetaRow("musculo","Músculo",b.mm,c.mm,TGOAL.mm,true,bwU());
  if(c.gp!=null&&b.gp!=null&&TGOAL.gp)r+=cuMetaRow("grasa","Grasa",b.gp,c.gp,TGOAL.gp,false,"%");
  if(c.kg!=null&&b.kg!=null&&TGOAL.kg)r+=cuMetaRow("bascula","Peso",b.kg,c.kg,TGOAL.kg,true,bwU());
  return r?'<div class="fzsec">'+cmI("meta")+'<b>Hacia tu meta</b></div><div class="cumeta">'+r+'</div>':'';}
/* aviso corto si la medición se hizo en condiciones que la mueven (comida, ejercicio, agua…) */
function cuRiesgo(c){var r=(c.cond||[]).filter(function(k){return TCOND_RISK[k];});
  return r.length?'<p class="cmnote cuojo">'+cmI("ojo")+'<span>Esta vez fue '+r.map(function(k){return TCOND[k].toLowerCase();}).join(", ")+': compárala con cuidado.</span></p>':"";}
function cuTanCuenta(dl){return '<div class="cucd">'+cmI("calendario")+'<span><b>'+Math.max(0,dl)+'</b> '+(Math.max(0,dl)===1?'día':'días')+' para tu próxima Tanita · '+TANITA.getDate()+' '+MES3[TANITA.getMonth()]+'</span></div>';}

/* ---- Medidas: brazo y cintura ---- */
function cuMedSerie(L,key){var V=L.filter(function(x){return x[key]!=null;});if(!V.length)return null;var a=V[0],b=V[V.length-1];
  return {V:V,a:a,b:b,df:V.length>1&&a.d!==b.d?Math.round((b[key]-a[key])*10)/10:null};}
function cuMedBox(ic,lbl,s,key,good){if(!s)return '<div class="cubox vacio">'+cmI(ic)+'<span>'+lbl+'</span><b>—</b><em>sin medir</em></div>';
  return '<div class="cubox">'+cmI(ic)+'<span>'+lbl+'</span><b>'+fmt1.format(s.b[key])+'<small> cm</small></b>'+(s.df!=null?cuChip(s.df,good,'cm',key==="ci"?1:0.3)+'<em>desde el '+cmFmtD(s.a.d)+'</em>':'<em>'+cmFmtD(s.b.d)+'</em>')+'</div>';}
/* menos de 0.5 cm de brazo cabe en el error de la cinta (criterio propio, 22 dic 2026) */
var CU_BRMIN=0.5;
/* el veredicto en palabras: misma regla que ya explicaba la app (brazo sube y cintura casi no = músculo) */
function cuVeredicto(br,ci){if(!br||!ci||br.df==null||ci.df==null)return "";
  if(br.df>=CU_BRMIN&&ci.df<1)return '<p class="cuver ok">'+cmI("listo")+'<span><b>Vas bien.</b> El brazo sube y la cintura casi no se mueve: lo más probable es que subas músculo.</span></p>';
  if(ci.df>=1&&ci.df>br.df)return '<p class="cuver dn">'+cmI("baja")+'<span><b>Ojo con la cintura.</b> Sube más rápido que el brazo. Revisa tu ritmo de peso en Resumen.</span></p>';
  return '<p class="cuver eq">'+cmI("igual")+'<span><b>Sin cambio claro todavía.</b> Sigue midiendo cada 4 semanas.</span></p>';}
/* barras del brazo de cada vez (las últimas 6) */
function cuMedBars(s){if(!s||s.V.length<2)return "";var L=s.V.slice(-6),V=L.map(function(x){return x.br;}),mx=Math.max.apply(null,V),mn=Math.min.apply(null,V);
  return '<div class="fzsec">'+cmI("musculo")+'<b>Tu brazo cada vez</b></div><div class="fzbars cubars">'+L.map(function(x,i){var pc=mx>mn?35+65*(x.br-mn)/(mx-mn):70;
    return '<div class="fzb'+(x.br===mx?' best':'')+(i===L.length-1?' last':'')+'"><em>'+fmt1.format(x.br)+'<small>cm</small></em><i><b style="height:'+pc.toFixed(0)+'%"></b></i><span>'+cmFmtD(x.d)+'</span></div>';}).join("")+'</div>';}
var cmForm=false;
$("pgcm").addEventListener("click",function(e){var b=e.target.closest("[data-cuf]");if(!b)return;cmForm=b.dataset.cuf==="1";renderMedidas();if(cmForm){var f=$("cmci");if(f)f.focus();}});
