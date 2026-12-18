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
function cjOpciones(id){var e=CJX[id];if(!e)return [];var g=cjGrupo(e);if(!g)return [];
  var eq=cjEq(),z=cjZonas(),no=cjNo(),nv=PF.BV&&PF.BV.r?PF.BV.r.nivel:0;nv=[0,1,2].indexOf(nv)>=0?nv:0;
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
    (L.length?'<div class="cjops">'+L.map(function(x){var im={img:x.im||[],fx:x.fx};return '<button type="button" class="cjop" data-cjold="'+id+'" data-cjnew="'+x.id+'"><img src="'+exImg(im,0)+'" alt=""><span><b>'+esc(x.n)+'</b><small>'+(x.pt===e.pt?'Mismo movimiento':'Otro movimiento, mismo músculo')+'</small></span></button>';}).join("")+'</div>'+
      '<p class="small muted">El nuevo empieza con un peso cómodo. El historial del anterior se queda guardado.</p>'
    :'<p class="small muted">No hay otro con tu equipo y tus zonas con molestia. Prueba con menos peso o pide que te revisen la técnica.</p>');
  $("lb").hidden=false;$("lbbox").querySelector("[data-close]").focus();}
function cjCambia(id,nid){var n=CJX[nid];if(!n||cjOpciones(id).indexOf(n)<0)return;
  var old=sget("perfil"),p=old&&old.p?JSON.parse(JSON.stringify(old.p)):null;if(!p||!p.RUT||!p.RUT.dias)return;
  function rep(e){if(!e||e.id!==id)return e;var s=(String(e.sr||"").split("×")[0]||"3").trim();
    return {id:n.id,n:n.n,sr:s+" × "+n.sr.split("×")[1].trim(),rest:n.t==="b"?"2–3 min":"90 s",note:GR_RIR,img:(n.im||[]).slice(),fx:n.fx||""};}
  Object.keys(p.RUT.dias).forEach(function(k){var d=p.RUT.dias[k];if(d&&Array.isArray(d.ex))d.ex=d.ex.map(rep);});
  if(Array.isArray(p.RUT.sup))p.RUT.sup=p.RUT.sup.map(rep);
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
