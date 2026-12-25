/* ===== cambiar ejercicio y zonas con molestia (fase 2 de la app pública, paso 7, 15 dic 2026)
   Solo para rutinas de la bienvenida (perfil con RUT y BV). Sin eso (la rutina de Marcos) no aparece nada.
   - "Cambiar" (no me gusta / no me sale): ofrece hasta 5 ejercicios de la biblioteca del mismo grupo muscular, con su equipo,
     su nivel y sin cargar sus zonas con molestia; primero el mismo patrón y tipo (básico/aislado). Al elegir, el perfil cambia
     ese ejercicio en todos los días (series iguales, reps del nuevo) y guarda el viejo en "no" para que no vuelva al rehacer.
     El historial del viejo se queda guardado con su id.
   - Zonas con molestia (las que marcó en la bienvenida): al terminar el entreno, 0–10 por zona en dd.zd {rod:3,…}.
     Semáforo del modelo de monitoreo del dolor (Thomeé 1997; Silbernagel 2007): 0–2 seguro, 3–5 aceptable sin subir carga,
     6–10 bajar y, si sigue, consultar. No es diagnóstico. ===== */
var CJX={};EJX.forEach(function(e){CJX[e.id]=e;});
function cjOn(){return !!(GDR&&PF.BV&&PF.RUT);}
function cjEq(){var r=PF.BV&&PF.BV.r||{};return r.lugar==="casa"?EJEQ.casa.concat((Array.isArray(r.extra)?r.extra:[]).filter(function(k){return EJEQ.casaOpc.indexOf(k)>=0;})):EJEQ.gym.slice();}
function cjZonas(){var R=PF.RUT;return (R&&Array.isArray(R.zonas)?R.zonas:[]).filter(function(z,i,a){return typeof z==="string"&&EJZN.hasOwnProperty(z)&&a.indexOf(z)===i;});}
function cjNo(){var R=PF.RUT;return R&&Array.isArray(R.no)?R.no:[];}
function cjGrupo(e){var g=null;Object.keys(GR_MUS).some(function(k){if(GR_MUS[k].indexOf(e.m[0])>=0){g=k;return true;}return false;});return g;}
function cjPuede(id){return cjOn()&&CJX.hasOwnProperty(id);}
/* opciones para cambiar `id`: ni las que ya están en un día donde sale `id` (no se repite en el mismo día) */
function cjOpciones(id,zs){var e=CJX[id];if(!e)return [];var g=cjGrupo(e);if(!g)return [];
  var eq=cjEq(),z=zs||cjZonas(),no=cjNo(),nv=PF.BV&&PF.BV.r?PF.BV.r.nivel:0;nv=[0,1,2].indexOf(nv)>=0?nv:0;
  var ya={};Object.keys(PF.RUT.dias||{}).forEach(function(k){var L=(PF.RUT.dias[k]&&PF.RUT.dias[k].ex||[]).map(function(x){return x&&x.id;});if(L.indexOf(id)>=0)L.forEach(function(i){ya[i]=1;});});
  var c=EJX.filter(function(x){return x.id!==id&&!ya[x.id]&&no.indexOf(x.id)<0&&ejPuede(x,eq)&&(nv===2||x.nv===1)&&
    !x.z.some(function(q){return z.indexOf(q)>=0;})&&x.m.some(function(m){return GR_MUS[g].indexOf(m)>=0;});});
  function pts(x){return (GR_MUS[g].indexOf(x.m[0])>=0?0:4)+(x.pt===e.pt?0:2)+(x.t===e.t?0:1);}
  c.sort(function(a,b){return pts(a)-pts(b)||EJX.indexOf(a)-EJX.indexOf(b);});
  return c.slice(0,5);}
function cjBtn(id){return cjPuede(id)?'<button type="button" class="lnk hl" data-cambia="'+id+'" aria-label="Cambiar '+esc(CJX[id].n)+' por otro">'+ic("swap")+'Cambiar</button>':'';}
function cjAbrir(id){var e=CJX[id];if(!e)return;var L=cjOpciones(id);lbFrom=document.activeElement;
  $("lbbox").innerHTML='<div class="h"><h3 id="lbt">Cambiar ejercicio</h3><button class="x" type="button" data-close aria-label="Cerrar">'+ic("x")+'</button></div>'+
    '<p class="small">¿No te gusta o no te sale <b>'+esc(e.n)+'</b>? Elige otro que trabaja lo mismo con tu equipo.</p>'+
    (L.length?'<div class="cjops">'+L.map(function(x){return mdSobre('<button type="button" class="cjop" data-cjold="'+id+'" data-cjnew="'+x.id+'"><img src="'+exImg({id:x.id,img:x.im},0)+'" alt=""><span><b>'+esc(x.n)+'</b><small>'+(x.pt===e.pt?'Mismo movimiento':'Otro movimiento, mismo músculo')+'</small></span></button>',x.id,x.n);}).join("")+'</div>'+
      '<p class="small muted">El nuevo empieza con un peso cómodo. El historial del anterior se queda guardado.</p>'
    :'<p class="small muted">No encontré otro con tu equipo que cuide las zonas que te molestan. Prueba con menos peso o pide que te revisen la técnica.</p>');
  $("lb").hidden=false;$("lbbox").querySelector("[data-close]").focus();}
/* cambia un ejercicio por n en el perfil p, en todos los días; si ese día ya lo tiene, se queda como está */
function cjPon(p,id,n){
  function rep(e){if(!e||e.id!==id)return e;var s=(String(e.sr||"").split("×")[0]||"3").trim();
    return {id:n.id,n:n.n,sr:s+" × "+n.sr.split("×")[1].trim(),rest:n.t==="b"?"2–3 min":"90 s",note:"",img:(n.im||[]).slice(),fx:n.fx||""};}
  Object.keys(p.RUT.dias||{}).forEach(function(k){var d=p.RUT.dias[k];if(d&&Array.isArray(d.ex)&&!d.ex.some(function(e){return e&&e.id===n.id;}))d.ex=d.ex.map(rep);});
  if(Array.isArray(p.RUT.sup))p.RUT.sup=p.RUT.sup.map(rep);}
function cjCambia(id,nid,libre){var n=CJX[nid];if(!n||(!libre&&cjOpciones(id).indexOf(n)<0)||nid===id)return;
  var old=sget("perfil"),p=old&&old.p?JSON.parse(JSON.stringify(old.p)):null;if(!p||!p.RUT||!p.RUT.dias)return;
  cjPon(p,id,n);
  var no=Array.isArray(p.RUT.no)?p.RUT.no.slice():[];if(no.indexOf(id)<0)no.push(id);p.RUT.no=no;
  if(p.BV&&p.BV.r){var L=Array.isArray(p.BV.r.no)?p.BV.r.no.slice():[];if(L.indexOf(id)<0)L.push(id);p.BV.r.no=L;}
  sput("perfil",{p:p});closeLB();toast("Listo: "+n.n);setTimeout(function(){location.reload();},600);}
/* zonas con molestia */
function zdList(q){var D=collectDays(),out=[];Object.keys(D).sort().forEach(function(dt){var z=D[dt].zd;if(z&&typeof z[q]==="number")out.push([dt,z[q]]);});return out;}
function zdMsg(v){return v==null?'Al terminar, toca cuánto te molestó. 0 es nada.':v<=2?'Sin molestia o muy poca: sigue normal.':v<=5?'Molestia aceptable: la próxima repite peso, sin subir. Si mañana sigue igual o peor, baja.':'Dolió: la próxima baja peso o rango. Si sigue, consúltalo con un médico o fisioterapeuta.';}
function zdOne(q){var d=woDate(),zd=dayDoc(d).zd||{},v=zd[q],ro=roWo(),L=zdList(q).filter(function(x){return x[0]!==iso(d);}).slice(-5),b='';
  for(var i=0;i<=10;i++)b+='<button type="button" data-zd="'+q+'" data-v="'+i+'"'+(ro?' disabled':'')+' aria-pressed="'+(v===i)+'" class="'+(i<=2?'g':i<=5?'w':'r')+'">'+i+'</button>';
  return '<article class="card rod" data-zc="'+q+'"><div class="sec-h"><h3 style="font-size:1rem">¿Cómo quedó tu '+EJZN[q]+'?</h3><span class="r small muted">0 nada · 10 mucho</span></div><div class="rodb" role="group" aria-label="Molestia de '+EJZN[q]+' de 0 a 10">'+b+'</div><p class="small muted">'+zdMsg(v)+'</p>'+(L.length?'<p class="small muted">Antes: '+L.map(function(x){return fmtD(x[0])+' <b style="color:var(--fg)">'+x[1]+'</b>';}).join(' · ')+'</p>':'')+'</article>';}
function zdCards(){if(!cjOn()||!rutOn(woDate())||gymClosed(woDate()))return "";return cjZonas().map(zdOne).join("");}
(function(){var v=$("v-entreno");if(v)v.addEventListener("click",function(e){
    var c=e.target.closest("[data-cambia]");if(c){if(!roWo())cjAbrir(c.dataset.cambia);return;}
    var z=e.target.closest("[data-zd]");if(z){if(roWo())return;var q=z.dataset.zd,val=+z.dataset.v;if(!EJZN.hasOwnProperty(q))return;
      var d=woDate(),dd=dayDoc(d),zd=dd.zd&&typeof dd.zd==="object"?dd.zd:{};
      if(zd[q]===val){delete zd[q];dd._auth=Date.now();}else zd[q]=val;
      if(Object.keys(zd).length)dd.zd=zd;else delete dd.zd;saveDay(d);
      var card=z.closest("[data-zc]");if(card)card.outerHTML=zdOne(q);if(zd[q]!=null)toast(EJZN[q].charAt(0).toUpperCase()+EJZN[q].slice(1)+": "+val+" de 10");}});
  var lb=$("lb");if(lb)lb.addEventListener("click",function(e){var b=e.target.closest("[data-cjnew]");if(b)cjCambia(b.dataset.cjold,b.dataset.cjnew);});
})();
/* ===== cambiar ejercicio para todos (22 dic 2026, pedido por Marcos: "como Hevy", para cuando la máquina está ocupada)
   Botón "Cambiar" en cada ejercicio de Entreno (lun–sáb, no en semanas pasadas). Hoja en #lb:
   1) 3 opciones con foto que trabajan el mismo grupo (GR_MUS del músculo principal; primero el mismo movimiento y tipo) y
      "Ver todos los ejercicios": TODA la biblioteca, sin esconder nada (pedido por Marcos el 22 dic 2026: "también debe de poder ver
      todos"): primero el resto del grupo, luego los demás músculos, con buscador y músculos para filtrar. Lo que carga una zona con
      molestia, pide equipo que no tiene o ya está ese día se avisa, no se quita. Un ejercicio propio (sin biblioteca) abre la lista completa;
   2) ¿Por cuánto tiempo?: "Solo hoy" (dd.sw del día) o "Siempre" (cfg.sw con fecha; en rutinas de la bienvenida, cjCambia).
   En la tarjeta: etiqueta "Solo hoy" / "En tu rutina", "Nuevo para ti" si nunca lo hiciste y "Volver a …".
   El historial de cada ejercicio queda con su propio id; nada se borra. Datos y limpieza en src/cambio.js. ===== */
var SWS=null;
function swSrc(e){var b=e._base||e;return swOf(exId(b))||(b.alt?swOf(exId(b.alt)):null);}
function swYa(k){var ya={};((WG()[k]&&WG()[k].ex)||[]).forEach(function(x){var b=x._base||x;[x,b,b.alt].forEach(function(y){if(!y)return;var z=swOf(exId(y));if(z)ya[z.id]=1;});});return ya;}
function swEq(){return cjOn()?cjEq():EJEQ.gym.slice();}
/* músculos del grupo; si el músculo principal no está en GR_MUS (p. ej. aductores), solo ese músculo */
function swMus(src){var g=cjGrupo(src);return g?GR_MUS[g]:src.m.slice(0,1);}
function swGn(src){var g=cjGrupo(src);if(g)return (typeof musGrTx==="function"?musGrTx(g):g).toLowerCase();var m=src.m[0];return typeof FZMN!=="undefined"&&FZMN[m]?FZMN[m]:"";}
function swCands(e,k){var src=swSrc(e);if(!src||!src.m||!src.m.length)return [];var M=swMus(src);
  var ya=swYa(k),on=cjOn(),eq=swEq(),z=on?cjZonas():[],no=on?cjNo():[],nv=on?(PF.BV&&PF.BV.r?PF.BV.r.nivel:0):2;nv=[0,1,2].indexOf(nv)>=0?nv:0;ya[src.id]=1;
  var c=EJX.filter(function(x){return !ya[x.id]&&no.indexOf(x.id)<0&&ejPuede(x,eq)&&(nv===2||x.nv===1)&&
    !x.z.some(function(q){return z.indexOf(q)>=0;})&&x.m.some(function(m){return M.indexOf(m)>=0;});});
  function pts(x){return (M.indexOf(x.m[0])>=0?0:4)+(x.pt===src.pt?0:2)+(x.t===src.t?0:1);}
  c.sort(function(a,b){return pts(a)-pts(b)||EJX.indexOf(a)-EJX.indexOf(b);});return c;}
/* todos los ejercicios, en grupos: [título, lista]. g = músculo elegido ("" todos), q = búsqueda (busca en todos). Recomendados aparte (skip) */
function swTodosL(e,g,q,skip){var src=swSrc(e),M=src?swMus(src):[],G=armGr(),w=swNorm(q).trim().split(/\s+/).filter(Boolean),ids={};(skip||[]).forEach(function(x){ids[x.id]=1;});
  function de(x,L){return x.m.some(function(m){return L.indexOf(m)>=0;});}
  if(w.length)return [["",EJX.filter(function(x){var n=swNorm(LB(x.n));return w.every(function(p){return n.indexOf(p)>=0;});})]];
  if(g)return [["",EJX.filter(function(x){return de(x,G[g]||[]);})]];
  var out=[],pri=M.length?EJX.filter(function(x){return de(x,M);}):[];pri.forEach(function(x){if(!ids[x.id])ids[x.id]=2;});
  var r=pri.filter(function(x){return ids[x.id]===2;});if(r.length)out.push(["Más de "+swGn(src),r]);
  Object.keys(G).forEach(function(k){var L=EJX.filter(function(x){return !ids[x.id]&&G[k].indexOf(x.m[0])>=0;});L.forEach(function(x){ids[x.id]=3;});if(L.length)out.push([musGrTx(k),L]);});
  var o=EJX.filter(function(x){return !ids[x.id];});if(o.length)out.push(["Otros",o]);return out;}
function swZonas(){return cjOn()?cjZonas():PF.LEGK&&Object.keys(PF.LEGK).length?["rod"]:[];}
function swAvisos(x){var z=swZonas(),L=x.z.filter(function(q){return z.indexOf(q)>=0;}),eq=swEq(),f=ejPuede(x,eq)?[]:x.eq.filter(function(q){return eq.indexOf(q)<0;});
  return (L.length?'<small class="armz">Carga tu '+L.map(function(q){return EJZN[q];}).join(" y ")+'</small>':'')+(f.length?'<small class="armz">Necesitas: '+f.map(function(q){return ARMQ[q].toLowerCase();}).join(", ")+'</small>':'');}
function swTodosH(){var S=SWS,e=WG()[S.k].ex[S.i],ya=swYa(S.k),src=swSrc(e);if(src)ya[src.id]=1;
  return swTodosL(e,S.g,S.q,swCands(e,S.k).slice(0,3)).map(function(b){return b[1].length?(b[0]?'<h4 class="swgt">'+esc(b[0])+'</h4>':'')+'<div class="arml">'+b[1].map(function(x){
    return mdSobre('<button type="button" class="armo swto" data-swn="'+x.id+'"'+(ya[x.id]?' disabled':'')+'><span class="armim"><img src="'+exImg(swImgE(x),0)+'" alt="" loading="lazy"></span><span><b>'+esc(x.n)+'</b><small>'+esc(musNoms(x.m)+' · '+(x.eq.length?x.eq.map(function(q){return ARMQ[q].toLowerCase();}).join(", "):'sin equipo'))+'</small>'+
      (ya[x.id]?'<small class="armya">Ya está en este día</small>':'')+swAvisos(x)+'</span></button>',exId(swImgE(x)),x.n);}).join("")+'</div>':'';}).join("")||'<p class="small muted">No encontré uno con ese nombre.</p>';}
function swImgE(x){var r=swRutEx(swHid(x));return r||{id:x.id,n:x.n,img:x.im||[]};}
function swNom(n){n=String(n).split(" (")[0];return n.charAt(0).toLowerCase()+n.slice(1);}
function swHoyTx(){var d=woDate();return sameDay(d,TODAY)?"Solo hoy":"Solo el "+DAYS[d.getDay()].n.toLowerCase();}
function swBtn(e,k){if(GK.indexOf(k)<0)return '';var i=(WG()[k].ex||[]).indexOf(e);if(i<0)return '';
  return '<button type="button" class="lnk hl swbtn" data-swi="'+i+'" aria-label="Cambiar '+esc(e.n)+' por otro">'+ic("swap")+(e._sw?'Otro':'Cambiar')+'</button>';}
function swTag(e){if(!e._sw)return '';return '<span class="swtag'+(e._sw==="fijo"?' fijo':'')+'">'+ic("swap")+(e._sw==="fijo"?'En tu rutina':swHoyTx())+'</span>';}
function swNew(e,last,ro){if(!e._sw)return '';var b=e._base,i=(WG()[wsel]&&WG()[wsel].ex||[]).indexOf(e);
  return (!last&&!ro?'<p class="ex-sug swnew">Nuevo para ti: empieza con un peso cómodo.</p>':'')+
    (ro||i<0?'':'<p class="swback"><button type="button" class="lnk" data-swb="'+i+'">↩ Volver a '+esc(swNom(b.n))+'</button></p>');}
function swOpH(x,src,DH){var last=lastFor(swHid(x),DH),d=last&&last.d?fromIso(last.d):null;
  return mdSobre('<button type="button" class="swop" data-swn="'+x.id+'"><img src="'+exImg(swImgE(x),0)+'" alt=""><span><b>'+esc(x.n)+'</b>'+
    (src?'<i class="swpt'+(x.pt===src.pt?'':' o')+'">'+(x.pt===src.pt?'Mismo movimiento':'Mismo músculo')+'</i>':'')+
    '<small>'+(d?'Lo hiciste el '+d.getDate()+' '+MES3[d.getMonth()]:'Nuevo para ti')+'</small>'+swAvisos(x)+'</span></button>',exId(swImgE(x)),x.n);}
function swPaso1(){var S=SWS,e=WG()[S.k].ex[S.i];if(!e){closeLB();return;}var src=swSrc(e),L=swCands(e,S.k),DH=collectDays(),gn=src?swGn(src):"";
  var h='<div class="h"><h3 id="lbt">Cambiar '+esc(swNom(e.n))+'</h3><button class="x" type="button" data-close aria-label="Cerrar">'+ic("x")+'</button></div>'+
    (L.length?'<p class="swmus">Los más parecidos'+(gn?': <b>'+esc(gn)+'</b>':'')+'</p><div class="swops">'+L.slice(0,3).map(function(x){return swOpH(x,src,DH);}).join("")+'</div>':'');
  if(!S.mas&&L.length)h+='<button type="button" class="swmas" data-swmas>Ver todos los ejercicios</button>';
  else h+='<h4 class="swgt" id="swtt" tabindex="-1">Todos los ejercicios</h4><input type="search" class="swq" id="swq" placeholder="Buscar" aria-label="Buscar en todos los ejercicios" value="'+esc(S.q||"")+'">'+
      '<div class="chips swgs" role="group" aria-label="Músculo"><button type="button" class="chip" data-swg="" aria-pressed="'+!S.g+'">Todos</button>'+Object.keys(armGr()).map(function(g){return '<button type="button" class="chip" data-swg="'+g+'" aria-pressed="'+(S.g===g)+'">'+musGrTx(g)+'</button>';}).join("")+'</div>'+
      '<div id="swmo">'+swTodosH()+'</div>'+(armOn()?'<button type="button" class="swmas" data-swed>¿No está? Créalo en Editar mi rutina</button>':'');
  $("lbbox").innerHTML=h;}
function swPaso2(){var S=SWS,e=WG()[S.k].ex[S.i],x=swEj(S.n);if(!e||!x){closeLB();return;}var b=e._base||e,dn=DAYS[woDate().getDay()].n.toLowerCase();
  var cal='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
  $("lbbox").innerHTML='<div class="h"><h3 id="lbt">¿Por cuánto tiempo?</h3><button class="x" type="button" data-close aria-label="Cerrar">'+ic("x")+'</button></div>'+
    '<div class="swbig">'+(MD_V?'<button type="button" class="fopar" data-mdv="'+exId(swImgE(x))+'" aria-label="Ver cómo se hace '+esc(x.n)+'"><img src="'+exImg(swImgE(x),0)+'" alt=""><img src="'+exImg(swImgE(x),1)+'" alt="">'+ic("play")+'</button>':'<img src="'+exImg(swImgE(x),0)+'" alt="">')+'<b>'+esc(x.n)+'</b></div>'+
    '<div class="swdos"><button type="button" class="swch pri" data-swt="hoy">'+cal+'<b>'+swHoyTx()+'</b><small>El próximo '+esc(dn)+' vuelve '+esc(swNom(b.n))+'</small></button>'+
    '<button type="button" class="swch" data-swt="fijo">'+ic("swap")+'<b>Siempre</b><small>Queda en tu rutina</small></button></div>'+
    '<p class="small muted swsafe">Tu historial de '+esc(swNom(b.n))+' no se borra.</p><button type="button" class="lnk swatras" data-swatras>← Elegir otro</button>';
  var f=$("lbbox").querySelector("[data-swt]");if(f)f.focus();}
function swAbrir(i){var k=wsel,e=WG()[k]&&WG()[k].ex[i];if(!e)return;SWS={k:k,i:i,mas:false,q:"",g:"",n:null};lbFrom=document.activeElement;swPaso1();$("lb").hidden=false;var x=$("lbbox").querySelector("[data-close]");if(x)x.focus();}
function swGuarda(t){var S=SWS,e=WG()[S.k].ex[S.i],x=swEj(S.n);if(!e||!x)return;var b=e._base||e,bid=exId(b),d=woDate(),dd=dayDoc(d);
  if(t==="fijo"&&cjOn()){if(dd.sw&&dd.sw[bid]){dd.sw=Object.assign({},dd.sw);delete dd.sw[bid];saveDay(d);}cjCambia(bid,x.id,true);return;}
  if(t==="hoy"){dd.sw=Object.assign({},dd.sw||{});dd.sw[bid]=x.id;saveDay(d);}
  else{var C=JSON.parse(JSON.stringify(sget("cfg")||{}));C.sw=swPon(C.sw,bid,x.id,iso(d));sput("cfg",C);if(dd.sw&&dd.sw[bid]){dd.sw=Object.assign({},dd.sw);delete dd.sw[bid];saveDay(d);}}
  SWS=null;closeLB();renderEntreno();toast(t==="hoy"?"Listo: "+swNom(x.n)+", "+swHoyTx().toLowerCase():"Listo: "+swNom(x.n)+" queda en tu rutina");}
function swVuelve(i){var e=WG()[wsel]&&WG()[wsel].ex[i];if(!e||!e._sw)return;var b=e._base,bid=exId(b),d=woDate(),dd=dayDoc(d);
  if(dd.sw&&Object.prototype.hasOwnProperty.call(dd.sw,bid)){dd.sw=Object.assign({},dd.sw);delete dd.sw[bid];saveDay(d);}
  var C=sget("cfg")||{};if(swFijoEn(C.sw,bid,iso(d))){C=JSON.parse(JSON.stringify(C));C.sw=swQuita(C.sw,bid,iso(d));if(!Object.keys(C.sw).length)delete C.sw;sput("cfg",C);}
  renderEntreno();toast("Volviste a "+swNom(b.n));}
(function(){var v=$("v-entreno");if(v)v.addEventListener("click",function(e){
    var a=e.target.closest("[data-swi]");if(a){if(!roWo())swAbrir(+a.dataset.swi);return;}
    var r=e.target.closest("[data-swb]");if(r){if(!roWo())swVuelve(+r.dataset.swb);}});
  var lb=$("lb");if(lb){lb.addEventListener("click",function(e){if(!SWS)return;
    var m=e.target.closest("[data-swmas]");if(m){SWS.mas=true;swPaso1();var q=$("swtt");if(q){q.focus({preventScroll:true});q.scrollIntoView({block:"start"});}return;}
    var g=e.target.closest("[data-swg]");if(g){SWS.g=g.dataset.swg;SWS.q="";$("swq").value="";g.parentNode.querySelectorAll("[data-swg]").forEach(function(b){b.setAttribute("aria-pressed",String(b===g));});$("swmo").innerHTML=swTodosH();return;}
    if(e.target.closest("[data-swed]")){SWS=null;closeLB();armEditaGym();return;}
    var o=e.target.closest("[data-swn]");if(o){SWS.n=o.dataset.swn;swPaso2();return;}
    var t=e.target.closest("[data-swt]");if(t){swGuarda(t.dataset.swt);return;}
    if(e.target.closest("[data-swatras]")){SWS.n=null;swPaso1();}});
  lb.addEventListener("input",function(e){if(!SWS||e.target.id!=="swq")return;SWS.q=e.target.value.slice(0,40);$("swmo").innerHTML=swTodosH();});}
})();
