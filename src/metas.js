/* ===== Metas de músculo y grasa (22 dic 2026, aprobado por Marcos: "Todo, por partes"). Marcos ya tenía sus barras "Hacia tu meta"
   con PF.TGOAL; quien llega por la bienvenida (PF.BV) no tenía cómo ponerse una. Progreso › Cuerpo, bajo su última medición.
   - cfg.mt = {mm:{v,a,d}, gp:{v,a,d}}: v = meta, a = lo que tenía ese día, d = fecha. Músculo en kg, grasa en %. Se valida con mtSan() en sanDoc().
   - Solo se pide lo que trae su medición. El músculo va hacia arriba y la grasa hacia abajo.
   - La meta de grasa no baja del rango normal para su sexo y edad (MTG; Gallagher 2000, Am J Clin Nutr 72:694-701). Tampoco hay meta de
     grasa con embarazo o lactancia, peso bajo (IMC < 18.5), plan sin números ni enfermedad de la lista.
   - Músculo: en estudios con hombres sanos se ganan en promedio 1.5 kg en 4 a 24 semanas de pesas (Benito 2020, PMC7068252).
     Mujeres: mismo cambio en proporción y un poco menos en absoluto (Refalo 2025, PeerJ 19042, 29 estudios). ===== */
var MTG={h:[[8,20],[11,22],[13,25]],m:[[21,33],[23,34],[24,36]]};
/* rango normal de grasa [desde, hasta) por sexo ("h" u otro = mujer) y edad */
function mtRango(sexo,edad){var L=MTG[sexo==="h"?"h":"m"];return L[edad>=60?2:edad>=40?1:0];}
function mtSan(v){if(!v||typeof v!=="object"||Array.isArray(v))return null;var o={},R={mm:[10,150],gp:[3,70]};
  ["mm","gp"].forEach(function(k){var x=v[k],q=R[k];if(!x||typeof x!=="object")return;
    var ok=function(n){return typeof n==="number"&&n>=q[0]&&n<=q[1];};
    if(!ok(x.v)||!ok(x.a)||(k==="mm"?x.v<=x.a:x.v>=x.a)||typeof x.d!=="string"||!/^\d{4}-\d\d-\d\d$/.test(x.d))return;
    o[k]={v:Math.round(x.v*100)/100,a:Math.round(x.a*100)/100,d:x.d};});
  return o.mm||o.gp?o:null;}
/* % del camino: 0 = el día que la puso, 100 = llegó */
function mtPct(m,cur){return Math.max(0,Math.min(100,Math.round((cur-m.a)/(m.v-m.a)*100)));}
/* revisa una meta escrita; "" si está bien. P = {min: grasa mínima} */
function mtRevisa(k,v,cur,P){if(!isFinite(v))return "Escribe un número.";
  if(k==="mm"){if(v<=cur)return "La meta de músculo va arriba de lo que tienes hoy.";if(v>cur+20)return "Esa meta está muy lejos. Pon una más cercana y luego la subes.";return "";}
  if(v>=cur)return "La meta de grasa va abajo de lo que tienes hoy.";
  if(v<P.min)return "Para tu edad y sexo, lo normal empieza en "+P.min+" %. Pon una meta de "+P.min+" % o más.";return "";}
/* ¿puede ponerse meta de grasa? */
function mtGrasaOk(BV,D,kg){var r=BV&&BV.r||{};
  if(!BV||BV.sn||BV.salud||r.emb||(D&&D.notas||[]).some(function(n){return /embarazo/i.test(n);}))return false;
  if(!(r.edad>=18)||!r.sexo||!(r.estatura>0)||!(kg>0))return false;return kg/Math.pow(r.estatura/100,2)>=18.5;}

function mtDe(){return mtSan((sget("cfg")||{}).mt)||{};}
/* la medición más reciente que trae ese dato */
function mtUlt(k){var L=tanList();for(var i=L.length-1;i>=0;i--)if(typeof L[i][k]==="number")return L[i][k];return null;}
function mtRed(v){return Math.round(v*10)/10;}
/* qué metas se pueden poner hoy: {mm: músculo actual, gp: grasa actual, min} */
function mtPuede(){var o={},mm=mtUlt("mm"),gp=mtUlt("gp"),r=PF.BV&&PF.BV.r||{},kg=mtUlt("kg");
  if(!PF.BV||SN)return o;var W=(sget("weights")||{}).e||[];if(W.length)kg=W[W.length-1][1];
  if(mm!=null)o.mm=mm;o.min=mtRango(r.sexo,r.edad)[0];
  if(gp!=null&&mtGrasaOk(PF.BV,PF.DIETA,kg)&&gp>o.min)o.gp=gp;return o;}
function mtFila(k,m,cur){var u=k==="mm"?bwU():"%",F=function(v){return k==="mm"?bw(v):fmt1.format(v);},ok=k==="mm"?cur>=m.v:cur<=m.v,pc=mtPct(m,cur),n=k==="mm"?"Músculo":"Grasa";
  return '<div class="cumr'+(ok?' ok':'')+'">'+cmI(k==="mm"?"musculo":"grasa")+'<div class="cumt"><div class="cumh"><b>'+n+'</b><span>'+(ok?cmI("listo")+'¡Llegaste!':'te faltan '+F(Math.abs(m.v-cur))+' '+(k==="mm"?u:'puntos'))+'</span></div>'+
    '<div class="cumb" role="img" aria-label="'+n+': '+pc+' % del camino a tu meta"><i style="width:'+pc+'%"></i></div>'+
    '<div class="cumf"><span>empezaste en '+F(m.a)+' '+u+'</span><span>meta '+F(m.v)+' '+u+'</span></div></div></div>';}
/* bajo la última medición en Progreso › Cuerpo */
function mtHTML(){if(!PF.BV||SN)return "";var M=mtDe(),r="",P=mtPuede();
  ["mm","gp"].forEach(function(k){var c=mtUlt(k);if(M[k]&&c!=null&&(k==="mm"||P.gp!=null||c<=M[k].v))r+=mtFila(k,M[k],c);});
  if(!r&&P.mm==null&&P.gp==null)return "";
  return '<div class="fzsec">'+cmI("meta")+'<b>'+(r?'Hacia tu meta':'¿Tienes una meta?')+'</b></div>'+(r?'<div class="cumeta">'+r+'</div>':'<p class="small muted">Pon a cuánto músculo o grasa quieres llegar y aquí verás cuánto te falta.</p>')+
    '<div><button type="button" class="btn '+(r?'ghost':'pri')+' sm" data-mtab="1">'+(r?'Cambiar meta':'Poner meta')+'</button></div>';}

/* ---------- hoja ---------- */
var MTZ=null;
function mtAbrir(){var P=mtPuede();if(P.mm==null&&P.gp==null)return;var M=mtDe();
  MTZ={P:P,mm:M.mm?bw(M.mm.v):"",gp:M.gp?fmt1.format(M.gp.v):"",hay:!!(M.mm||M.gp)};
  lbFrom=document.activeElement;mtPinta();$("lb").hidden=false;var x=$("lbbox").querySelector("[data-close]");if(x)x.focus();}
function mtOps(k){var P=MTZ.P,c=P[k];return (k==="mm"?[1,2,3]:[-2,-4,-6]).map(function(d){return k==="mm"?[mtRed(toU(c))+d*(bwU()==="lb"?2:1),"+"+d*(bwU()==="lb"?2:1)+" "+bwU()]:[mtRed(c+d),"−"+Math.abs(d)+" puntos"];}).filter(function(o){return k==="mm"||o[0]>=P.min;}).map(function(o){return [String(mtRed(o[0])),o[1]];});}
function mtPinta(foco){var P=MTZ.P,box=$("lbbox");
  var sec=function(k,t,hoy,u,nota){return '<section class="tmf"><h4>'+t+' <small class="muted">hoy '+hoy+' '+u+'</small></h4>'+
    '<div class="chips" role="group" aria-label="'+t+': cuánto quieres cambiar">'+mtOps(k).map(function(o){return '<button type="button" class="chip" data-mtv="'+k+'" data-v="'+o[0]+'" aria-pressed="'+(MTZ[k]===o[0])+'">'+o[1]+'</button>';}).join("")+'</div>'+
    '<label class="tmh"><span>Llegar a ('+u+')</span><input type="text" inputmode="decimal" maxlength="6" data-mti="'+k+'" value="'+esc(MTZ[k])+'" placeholder="Sin meta"></label><p class="small muted">'+nota+'</p></section>';};
  box.innerHTML='<div class="h"><h3 id="lbt">Mis metas</h3><button class="x" type="button" data-close aria-label="Cerrar">'+ic("x")+'</button></div>'+
    (P.mm!=null?sec("mm","Músculo",bw(P.mm),bwU(),(PF.BV&&PF.BV.r&&PF.BV.r.sexo==="m"?'Se gana despacio. En proporción, mujeres y hombres ganan casi lo mismo; en '+(bwU()==="lb"?'libras':'kilos')+', las mujeres un poco menos.':'Se gana despacio. En estudios con hombres, el promedio fue '+(bwU()==="lb"?'3.4 lb':'1.5 kg')+' en 1 a 6 meses de pesas.')):'')+
    (P.gp!=null?sec("gp","Grasa",fmt1.format(P.gp),"%",'Para tu edad y sexo, lo normal empieza en '+P.min+' %.'):'')+
    '<p class="small muted">Tu rutina y tu dieta no cambian con esto. Para comparar, mídete siempre igual: misma báscula, misma hora y en ayunas.</p>'+
    '<p class="small bverr" id="mterr" role="alert"></p><div class="gbtns"><button type="button" class="btn pri" data-mtok="1">Guardar</button>'+(MTZ.hay?'<button type="button" class="btn ghost" data-mtno="1">Quitar metas</button>':'')+'</div>';
  if(foco){var f=box.querySelector(foco);if(f)f.focus({preventScroll:true});}}
function mtPon(o){var C=cp(sget("cfg")||{}),S=mtSan(o);if(S)C.mt=S;else delete C.mt;sput("cfg",C);MTZ=null;closeLB();renderTanita();return S;}
function mtOk(){var P=MTZ.P,M=mtDe(),o={},er="";
  /* una meta que hoy no se puede editar (falta el dato) se queda como estaba */
  ["mm","gp"].forEach(function(k){if(P[k]==null){if(M[k])o[k]=M[k];return;}var t=String(MTZ[k]).trim().replace(",",".");if(!t||er)return;
    if(M[k]&&t===(k==="mm"?bw(M[k].v):fmt1.format(M[k].v))){o[k]=M[k];return;}   /* sin cambio: conserva dónde empezó */
    var v=/^\d+(\.\d+)?$/.test(t)?+t:NaN;if(k==="mm")v=fromU(v);er=mtRevisa(k,v,P[k],P);if(!er)o[k]={v:v,a:P[k],d:iso(TODAY)};});
  if(er){$("mterr").textContent=er;return;}
  toast(mtPon(o)?"Meta guardada":"Sin metas");}
if(typeof document!=="undefined"&&document.getElementById("lb"))(function(){var lb=$("lb");
  document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("[data-mtab]"))mtAbrir();});
  lb.addEventListener("click",function(e){if(lb.hidden){MTZ=null;return;}if(!MTZ)return;var b=e.target.closest("button");if(!b)return;var D=b.dataset;
    if(D.mtv){MTZ[D.mtv]=MTZ[D.mtv]===D.v?"":D.v;mtPinta('[data-mtv="'+D.mtv+'"][data-v="'+D.v+'"]');}
    else if(D.mtok)mtOk();
    else if(D.mtno){mtPon(null);toast("Metas quitadas");}});
  lb.addEventListener("input",function(e){var k=MTZ&&e.target.dataset&&e.target.dataset.mti;if(!k)return;MTZ[k]=e.target.value;
    lb.querySelectorAll('[data-mtv="'+k+'"]').forEach(function(b){b.setAttribute("aria-pressed",b.dataset.v===MTZ[k]);});});
})();
if(typeof module!=="undefined")module.exports={mtSan:mtSan,mtPct:mtPct,mtRango:mtRango,mtRevisa:mtRevisa,mtGrasaOk:mtGrasaOk};
