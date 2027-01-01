/* ===== Amigos: bloquear y reportar (auditoría pedida por Marcos el 31 dic 2026: "Implement blocking, reporting, moderation").
   - Bloquear a un amigo (en su perfil), a quien te mandó solicitud (pestaña Amigos) o a quien acabas de reportar. Se borra la
     amistad, no puede volver a mandarte solicitud y no se le avisa. La lista de bloqueados está al final de la pestaña Amigos.
   - Reportar una publicación, una historia o un perfil, con un motivo. El reporte lo lee quien administra la app (supabase/LEEME.md).
   - Nube: supabase/sql/amigos4.sql (amg_b_lista, amg_b_poner, amg_reportar). Sin ese SQL, SEG.on queda en false y no se ofrece nada.
   ===== */
var SEG={on:false,L:[],r:null};
var SEG_M=["Acoso o insultos","Desnudos o contenido sexual","Violencia u odio","Se hace pasar por otra persona","Otra cosa"];
function segSan(j){return (Array.isArray(j)?j:[]).slice(0,500).map(function(a){return a&&/^[a-z0-9_.]{3,20}$/.test(a.alias)?{alias:a.alias,nombre:amgTxt(a.nombre,30)||"Alguien",color:Math.max(0,Math.min(7,parseInt(a.color,10)||0))}:null;}).filter(Boolean);}
function segCarga(){return amgRpc("amg_b_lista",{}).then(function(j){var s=JSON.stringify([SEG.on,SEG.L]);SEG.on=true;SEG.L=segSan(j);return JSON.stringify([SEG.on,SEG.L])!==s;},function(){return false;});}
function segBt(tipo,ref,al,no,cls){return SEG.on?'<button type="button" class="'+(cls||'btn ghost sm')+'" data-segr="'+tipo+':'+(+ref||0)+':'+esc(al)+'" data-segn="'+esc(no)+'">Reportar</button>':'';}
function segBloqBt(al){if(!SEG.on)return '';return AMG.conf==="b"+al?'<button type="button" class="btn ghost sm amgwarn" data-segb="'+esc(al)+'">Sí, bloquear</button>':'<button type="button" class="btn ghost sm" data-segbq="'+esc(al)+'">Bloquear</button>';}
/* en el perfil de otra persona */
function segPerfilHTML(F){if(!SEG.on||F.yo)return '';
  return '<div class="gbtns">'+segBt("perfil",0,F.alias,F.nombre)+segBloqBt(F.alias)+'</div>'+(AMG.conf==="b"+F.alias?'<p class="small muted">'+SEG_TX+'</p>':'');}
var SEG_TX="Dejan de ser amigos, no podrá mandarte otra solicitud y sales de los retos que comparten. No le llega aviso.";
function segListaHTML(){if(!SEG.on||!SEG.L.length)return '';
  return '<h4 class="amgh">Bloqueados ('+SEG.L.length+')</h4><ul class="card amgl">'+SEG.L.map(function(a){return '<li class="amgfi">'+amgAv(a.nombre,a.color,'',a.alias)+'<span><b translate="no">'+esc(a.nombre)+'</b><small>@'+esc(a.alias)+'</small></span><span class="amgfb"><button type="button" class="btn ghost sm" data-segd="'+esc(a.alias)+'">Desbloquear</button></span></li>';}).join("")+'</ul>'+
    '<p class="small muted">Desbloquear no los hace amigos otra vez.</p>';}
/* hoja para reportar: motivo y, al terminar, opción de bloquear */
function segPinta(){var R=SEG.r;if(!R)return;var h='<div class="h"><h3 id="lbt">'+(R.ok?'Reporte enviado':'Reportar')+'</h3><button class="x" type="button" data-close aria-label="Cerrar">'+ic("x")+'</button></div><div class="amg amgseg">'+
    '<p><b translate="no">'+esc(R.no)+'</b> <small class="muted">@'+esc(R.al)+'</small></p>';
  if(R.ok)h+=(R.bl?'<p role="status">Ya está bloqueado.</p>':'<p role="status">Gracias. Lo va a revisar quien administra la app. No se le avisa a esa persona.</p><p class="small muted">Si no quieres saber más de esta persona, bloquéala. '+SEG_TX+'</p>')+
      (R.err?'<p class="small amgmsg" role="alert">'+esc(R.err)+'</p>':'')+
      '<div class="gbtns">'+(R.bl?'':'<button type="button" class="btn ghost amgwarn" data-segb="'+esc(R.al)+'"'+(R.busy?' disabled':'')+'>Bloquear</button>')+'<button type="button" class="btn pri" data-close>Listo</button></div>';
  else h+='<div class="amgmo" role="group" aria-label="¿Qué pasa?"><p>¿Qué pasa?</p>'+SEG_M.map(function(m,i){return '<button type="button" class="btn ghost" data-segm="'+i+'" aria-pressed="'+(R.m===i)+'">'+m+'</button>';}).join("")+'</div>'+
      '<p class="small muted">'+(R.tipo==="post"?'Se manda el motivo y una copia del texto de la publicación, sin la foto.':R.tipo==="historia"?'Se manda el motivo y una copia del texto de la historia, sin la foto.':'Se manda el motivo y el nombre de esa persona.')+'</p>'+
      (R.err?'<p class="small amgmsg" role="alert">'+esc(R.err)+'</p>':'')+
      '<div class="gbtns"><button type="button" class="btn pri" data-seg="enviar"'+(R.m==null||R.busy?' disabled':'')+'>'+(R.busy?'Enviando…':'Enviar reporte')+'</button><button type="button" class="btn ghost" data-close>Cancelar</button></div>';
  $("lbbox").innerHTML=h+'</div>';}
function segAbre(tipo,ref,al,no){if(AMG.sv)amgSvCierra();AMG.lbp=null;SEG.r={tipo:tipo,ref:ref,al:al,no:no,m:null,busy:false,err:"",ok:false,bl:false};
  var was=$("lb").hidden;if(was)lbFrom=document.activeElement;segPinta();$("lb").hidden=false;var x=$("lbbox").querySelector("[data-close]");if(x)x.focus();}
function segViva(R){return SEG.r===R&&!$("lb").hidden&&!!$("lbbox").querySelector(".amgseg");}
function segEnvia(){var R=SEG.r;if(!R||R.busy||R.m==null)return;R.busy=true;R.err="";segPinta();
  amgRpc("amg_reportar",{p_tipo:R.tipo,p_ref:R.ref,p_alias:R.al,p_motivo:R.m}).then(function(){R.ok=true;},function(e){R.err=amgErr(e);}).then(function(){R.busy=false;if(segViva(R)){segPinta();var x=$("lbbox").querySelector("[data-close]");if(x)x.focus();}else if(R.ok)toast("Reporte enviado");});}
function segPon(al,si){var R=SEG.r,hoja=R&&R.al===al&&segViva(R);AMG.conf="";AMG.err="";if(hoja){if(R.busy)return;R.busy=true;R.err="";segPinta();}
  return amgRpc("amg_b_poner",{p_alias:al,p_si:si}).then(function(j){SEG.L=segSan(j);
      if(si){AMG.posts=AMG.posts.filter(function(p){return p.alias!==al;});AMG.amigos=AMG.amigos.filter(function(a){return a.alias!==al;});AMG.hist=AMG.hist.filter(function(g){return g.alias!==al;});delete AMG.pc[al];
        if(AMG.ver===al){AMG.ver=null;AMG.fi=null;AMG.pp=[];AMG.tab="amigos";}amgGuarda();}
      if(hoja){R.busy=false;R.bl=true;if(segViva(R))segPinta();}else toast(si?"Bloqueado":"Desbloqueado");
      if(amgEnVista())amgPinta();return amgCarga();},
    function(e){if(hoja&&segViva(R)){R.busy=false;R.err=amgErr(e);segPinta();}else{AMG.err=amgErr(e);if(amgEnVista())amgPinta();}});}
if(typeof document!=="undefined")document.addEventListener("click",function(e){var t=e.target,b;if(!t||!t.closest)return;
  if((b=t.closest("[data-segr]"))){var q=b.dataset.segr.split(":");segAbre(q[0],+q[1],q[2],b.dataset.segn);return;}
  if((b=t.closest("[data-segm]"))){if(SEG.r){SEG.r.m=+b.dataset.segm;segPinta();var f=$("lbbox").querySelector('[data-segm="'+SEG.r.m+'"]');if(f)f.focus();}return;}
  if(t.closest('[data-seg="enviar"]')){segEnvia();return;}
  if((b=t.closest("[data-segbq]"))){AMG.conf="b"+b.dataset.segbq;amgPinta();return;}
  if((b=t.closest("[data-segb]"))){segPon(b.dataset.segb,true);return;}
  if((b=t.closest("[data-segd]")))segPon(b.dataset.segd,false);});
if(typeof module!=="undefined")module.exports={segSan:segSan};
