/* ===== Zonas que cuido (aprobado por Marcos el 22 dic 2026): Más › Tu día. Antes solo se podían marcar en la bienvenida.
   Solo perfiles de la bienvenida. Guarda la lista en RUT.zonas (gym), BV.r.zonas (al rehacer el plan, correr, yoga) y, si yoga tenía la
   suya, en cfg.dep.yog.z. Si la rutina trae ejercicios que cargan esas zonas (z en biblioteca.js), ofrece cambiarlos por uno que no:
   los de una zona nueva vienen con el cambio propuesto; los de una zona que ya cuidaba, en "No cambiarlo" (así los tenía). Nada cambia hasta
   Guardar. El que sale no va a la lista de "no": si después quita la zona, puede volver. Al terminar el entreno, zdCards() pregunta
   0–10 por cada zona. No es diagnóstico. ===== */
var ZUZ=null,ZUK=["rod","hom","lum","cod","mun"];
if(typeof ICON!=="undefined")ICON.heart='<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20Z"/>';
function zuOn(){return !!(PF.BV&&PF.BV.r&&(cjOn()||NOGYM));}
function zuAct(){var z=cjOn()?cjZonas():Array.isArray(PF.BV.r.zonas)?PF.BV.r.zonas:[];return ZUK.filter(function(k){return z.indexOf(k)>=0;});}
function zuMay(k){var t=EJZN[k];return t.charAt(0).toUpperCase()+t.slice(1);}
function zuMasVal(){var z=zuAct();return !z.length?"Ninguna":z.length===1?zuMay(z[0]):String(z.length);}
/* ejercicios de la rutina que cargan alguna de las zonas z → [{id, z, ops, nid}]; no propone dos veces el mismo */
function zuCargan(z,antes){if(!cjOn())return [];var ids=[],us={},D=PF.RUT.dias||{};
  Object.keys(D).forEach(function(k){(D[k]&&D[k].ex||[]).forEach(function(e){if(e&&CJX.hasOwnProperty(e.id)&&ids.indexOf(e.id)<0)ids.push(e.id);});});
  return ids.map(function(id){var q=CJX[id].z.filter(function(x){return z.indexOf(x)>=0;});if(!q.length)return null;
    var ops=cjOpciones(id,z),nid="";
    if(q.some(function(x){return antes.indexOf(x)<0;})){var o=ops.filter(function(x){return !us[x.id];})[0];if(o){nid=o.id;us[nid]=1;}}
    return {id:id,z:q,ops:ops,nid:nid};}).filter(Boolean);}
function zuAbrir(){if(!zuOn())return;var z=zuAct();ZUZ={antes:z,z:z.slice(),L:zuCargan(z,z)};
  lbFrom=document.activeElement;zuPinta();$("lb").hidden=false;var x=$("lbbox").querySelector("[data-close]");if(x)x.focus();}
function zuPinta(foco){var Z=ZUZ,box=$("lbbox"),sc=box.scrollTop;
  box.innerHTML='<div class="h"><h3 id="lbt">Zonas que cuido</h3><button class="x" type="button" data-close aria-label="Cerrar">'+ic("x")+'</button></div>'+
    '<p class="small">Marca lo que te duele o te molesta. Tu plan evita cargarlo'+(cjOn()?' y, al terminar tu entreno, te pregunta cómo quedó.':'.')+'</p>'+
    '<div class="chips zuch" role="group" aria-label="Zonas">'+ZUK.map(function(k){return '<button type="button" class="chip" data-zu="'+k+'" aria-pressed="'+(Z.z.indexOf(k)>=0)+'">'+zuMay(k)+'</button>';}).join("")+'</div>'+
    (Z.L.length?'<section class="tmf"><h4>'+(Z.L.length===1?'Este ejercicio la carga':'Estos ejercicios las cargan')+'</h4><ul class="tml zul">'+Z.L.map(function(x,i){
      return '<li><div><b>'+esc(CJX[x.id].n)+'</b><small>'+x.z.map(zuMay).join(", ")+'</small></div>'+(x.ops.length?'<label><span>Cambiar por</span><select data-zus="'+i+'" aria-label="Cambiar '+esc(CJX[x.id].n)+' por"><option value="">No cambiarlo</option>'+x.ops.map(function(o){return '<option value="'+o.id+'"'+(o.id===x.nid?' selected':'')+'>'+esc(o.n)+'</option>';}).join("")+'</select></label>':
        '<p class="small muted">No encontré otro con tu equipo. Usa menos peso y muévete solo hasta donde no duela.</p>')+'</li>';}).join("")+'</ul></section>':'')+
    '<p class="small muted">Si duele seguido o cada vez más, consulta a un médico o fisioterapeuta.</p><p class="small bverr" id="zuerr" role="alert"></p>'+
    '<div class="gbtns"><button type="button" class="btn pri" data-zuok="1">Guardar</button></div>';
  box.scrollTop=sc;if(foco){var f=box.querySelector(foco);if(f)f.focus({preventScroll:true});}}
/* perfil nuevo: zonas y cambios [[id, nid]] */
function zuAplica(p,z,C){if(p.RUT){p.RUT.zonas=z.slice();C.forEach(function(c){cjPon(p,c[0],CJX[c[1]]);});}
  if(p.BV&&p.BV.r)p.BV.r.zonas=z.slice();return p;}
function zuGuarda(){var Z=ZUZ,C=Z.L.filter(function(x){return x.nid;}).map(function(x){return [x.id,x.nid];}),v={},rep=null;
  C.forEach(function(c){if(v[c[1]])rep=c[1];v[c[1]]=1;});
  if(rep){$("zuerr").textContent="Elegiste dos veces "+CJX[rep].n+". Cambia uno.";return;}
  if(!C.length&&Z.z.join()===Z.antes.join()){closeLB();return;}
  var old=sget("perfil"),p=old&&old.p?cp(old.p):null;if(!p)return;
  var cf=cp(sget("cfg")||{});if(cf.dep&&cf.dep.yog&&Array.isArray(cf.dep.yog.z)){cf.dep.yog.z=Z.z.slice();sput("cfg",cf);}
  sput("perfil",{p:zuAplica(p,Z.z,C)});ZUZ=null;closeLB();
  toast(C.length?"Listo: "+C.length+(C.length===1?" ejercicio cambiado":" ejercicios cambiados"):"Guardado");setTimeout(function(){location.reload();},700);}
if(typeof document!=="undefined"&&document.getElementById("lb"))(function(){var lb=$("lb");
  lb.addEventListener("click",function(e){if(lb.hidden){ZUZ=null;return;}if(!ZUZ)return;var b=e.target.closest("button");if(!b)return;
    if(b.dataset.zu){var k=b.dataset.zu,z=ZUZ.z;ZUZ.z=ZUK.filter(function(q){return (z.indexOf(q)>=0)!==(q===k);});ZUZ.L=zuCargan(ZUZ.z,ZUZ.antes);zuPinta('[data-zu="'+k+'"]');}
    else if(b.dataset.zuok)zuGuarda();});
  lb.addEventListener("change",function(e){if(ZUZ&&e.target.dataset&&e.target.dataset.zus){ZUZ.L[+e.target.dataset.zus].nid=e.target.value;$("zuerr").textContent="";}});
})();
