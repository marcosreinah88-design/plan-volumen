/* ===== Avisos al celular para todos (18 dic 2026; pedido de Marcos: que sirvan a cualquiera, también para él)
   Antes los avisos solo servían con el gist de Marcos y su GitHub Actions. Ahora van por la nube de la app (Supabase):
   - Al tocar "Activar avisos": permiso → suscripción push con la llave pública del servidor (GET /functions/v1/avisos)
     → la app sube su suscripción y la HORA de cada aviso de los próximos 7 días con un código al azar (avisos_guardar,
     supabase/sql/avisos.sql), usando la sesión anónima de este equipo (pvmia:s, la misma del nutriólogo IA).
   - El texto NO sube (decisión de Marcos): se guarda en este celular, en IndexedDB "pv-avisos" (almacén "t", llave = código),
     y sw.js lo busca al llegar el aviso. Si no lo encuentra, muestra "Tienes un pendiente".
   - Código = SHA-256(sal de este equipo + etiqueta) recortado: el mismo aviso conserva su código entre subidas y la nube no
     puede saber qué es. La sal (pvmav:s) no sale del equipo.
   - Se vuelve a subir (reemplaza todo) al abrir la app y 8 s después de cada cambio: lo marcado ya no avisa.
   - Fin del descanso: si sales de la app con el temporizador corriendo, se sube un aviso para el segundo en que termina
     (el reloj de la nube revisa cada 10 s); al volver se quita. Con la app abierta suena el pitido de siempre.
   - Apagar: quita la suscripción del celular y de la nube (avisos_borrar). "Borrar mis datos" borra el usuario anónimo
     y la nube borra todo en cascada.
   Estado local (no se sincroniza): pvmav:on, pvmav:s (sal), pvmav:dk (código del descanso), pvmav:test. ===== */
var AVN={busy:false,timer:0,items:null,rest:0,last:0};
function avnLs(k,v){try{if(v===undefined)return localStorage.getItem("pvmav:"+k)||"";if(v==="")localStorage.removeItem("pvmav:"+k);else localStorage.setItem("pvmav:"+k,v);}catch(e){}return "";}
function avnSirve(){return !!(PWA&&NUBE.url&&NUBE.pub);}
function avnOn(){return avnSirve()&&avnLs("on")==="1";}
function avnRnd(n){return b64u(crypto.getRandomValues(new Uint8Array(n)));}
function avnSal(){var s=avnLs("s");if(!/^[\w-]{22}$/.test(s)){s=avnRnd(16);avnLs("s",s);}return s;}
function avnDk(){var s=avnLs("dk");if(!/^[\w-]{16}$/.test(s)){s=avnRnd(12);avnLs("dk",s);}return s;}
/* código opaco de una etiqueta ("2026-12-18-com") */
function avnK(tag){return crypto.subtle.digest("SHA-256",new TextEncoder().encode(avnSal()+"|"+tag)).then(function(h){return b64u(h).slice(0,16);});}
/* ---- textos en este celular (IndexedDB "pv-avisos"; sw.js lee lo mismo) ---- */
function avnDb(){return new Promise(function(ok,no){try{var r=indexedDB.open("pv-avisos",1);
  r.onupgradeneeded=function(){if(!r.result.objectStoreNames.contains("t"))r.result.createObjectStore("t");};
  r.onsuccess=function(){ok(r.result);};r.onerror=function(){no(r.error);};}catch(e){no(e);}});}
/* guarda los textos nuevos y borra los de avisos que ya pasaron hace más de 1 h (el de descanso se queda) */
function avnTextos(L){return avnDb().then(function(db){return new Promise(function(ok){
  var tx=db.transaction("t","readwrite"),st=tx.objectStore("t"),lim=Date.now()-3600000;
  var cur=st.openCursor();cur.onsuccess=function(){var c=cur.result;if(!c)return;var v=c.value;if(v&&v.at<lim&&v.g!=="descanso")c.delete();c.continue();};
  L.forEach(function(x){st.put({t:x.t,b:x.b,g:x.g,at:x.at},x.k);});
  tx.oncomplete=tx.onerror=tx.onabort=function(){db.close();ok();};});});}
function avnBorraTextos(){return new Promise(function(ok){try{var r=indexedDB.deleteDatabase("pv-avisos");r.onsuccess=r.onerror=r.onblocked=function(){ok();};}catch(e){ok();}});}
/* ---- lista de avisos: los de avBuild() (lo que el usuario dejó encendido) + el de prueba ---- */
function avnLista(){var A=avBuild().items.slice(0,190),now=Date.now(),t=+avnLs("test")||0;
  if(t>now&&t-now<15*60000)A.push({at:t,tag:"prueba-"+t,t:"Aviso de prueba",b:"Si ves esto, tus avisos ya llegan a este celular."});
  return Promise.all(A.map(function(x){return avnK(x.tag).then(function(k){return {k:k,at:Math.round(x.at),t:LT(x.t),b:LT(x.b),g:x.tag};});}));}
/* ---- nube ---- */
function avnRpc(fn,body,tok,keep){return fetch(NUBE.url+"/rest/v1/rpc/"+fn,{method:"POST",keepalive:!!keep,credentials:"omit",referrerPolicy:"no-referrer",
  headers:{"apikey":NUBE.pub,"authorization":"Bearer "+tok,"content-type":"application/json"},body:JSON.stringify(body)});}
function avnSub(){return navigator.serviceWorker.ready.then(function(r){return r.pushManager.getSubscription();});}
function avnSube(items,sj,keep){
  var body={sub:{endpoint:sj.endpoint,keys:{p256dh:sj.keys.p256dh,auth:sj.keys.auth}},items:items.map(function(x){return {at:x.at,k:x.k};})};
  return niaToken(false).then(function(a){return avnRpc("avisos_guardar",body,a,keep);}).then(function(r){
    if(r.status===401)return niaToken(true).then(function(a){return avnRpc("avisos_guardar",body,a,keep);});return r;})
    .then(function(r){if(!r.ok)throw new Error("nube "+r.status);AVN.last=Date.now();});}
/* sube todo (reemplaza lo de la nube). conDescanso: suma el fin del descanso que está corriendo */
function avnSync(conDescanso){if(!avnOn()||!avCan())return Promise.resolve();
  var sj=null;
  return avnSub().then(function(s){if(!s){avnLs("on","");if(view==="ajustes")renderBackup();throw new Error("sin-sub");}sj=s.toJSON();return avnLista();})
    .then(function(L){AVN.items=L;var R=avnDescanso(conDescanso);return avnTextos(R?L.concat([R]):L).then(function(){return avnSube(R?L.concat([R]):L,sj,!!R);});})
    .then(function(){return true;},function(){return false;});}
function avnSoon(){if(!avnOn())return;clearTimeout(AVN.timer);AVN.timer=setTimeout(function(){avnSync(false);},8000);}
/* ---- fin del descanso ---- */
var AVN_DESC={t:"Se acabó el descanso",b:"A la siguiente serie"};
function avnDescanso(si){if(!si||!TM.end||!avCatOn("descanso"))return null;var left=TM.end-Date.now();if(left<8000)return null;
  return {k:avnDk(),at:Math.round(TM.end),t:LT(AVN_DESC.t),b:LT(AVN_DESC.b),g:"descanso"};}
/* al empezar un descanso: deja listo el texto y la sesión, para que al salir de la app baste una sola petición */
function avnRest(label){if(!avnOn()||!avCatOn("descanso"))return;label=String(label||"").slice(0,120);AVN_DESC.b=!label?"A la siguiente serie":/^Sigue:/.test(label)?label:"Siguiente serie: "+label;
  avnTextos([{k:avnDk(),at:Date.now(),t:LT(AVN_DESC.t),b:LT(AVN_DESC.b),g:"descanso"}]).catch(function(){});
  var s=niaSes();if(!s||s.e-15*60000<Date.now())niaToken(false).catch(function(){});
  if(!AVN.items)avnLista().then(function(L){AVN.items=L;}).catch(function(){});}
function avnSalir(){if(!avnOn()||!AVN.items)return;var R=avnDescanso(true);if(!R)return;
  var s=niaSes();if(!s||s.e<Date.now()+60000)return;AVN.rest=1;
  avnSub().then(function(sub){if(!sub)return;var L=AVN.items.concat([R]),sj=sub.toJSON();
    var body={sub:{endpoint:sj.endpoint,keys:{p256dh:sj.keys.p256dh,auth:sj.keys.auth}},items:L.map(function(x){return {at:x.at,k:x.k};})};
    return avnRpc("avisos_guardar",body,s.a,true);}).catch(function(){});}
if(typeof document!=="undefined"){
  document.addEventListener("visibilitychange",function(){
    if(document.hidden){if($("timer")&&$("timer").classList.contains("on")&&!$("timer").classList.contains("end"))avnSalir();return;}
    if(AVN.rest||Date.now()-AVN.last>10*60000){AVN.rest=0;avnSync(false);}});
}
/* ---- activar / apagar ---- */
function avnPub(){return fetch(NUBE.url+"/functions/v1/avisos",{headers:{"apikey":NUBE.pub},credentials:"omit",referrerPolicy:"no-referrer"})
  .then(function(r){return r.json().catch(function(){return {};});}).then(function(j){if(!j||typeof j.pub!=="string"||!/^[\w-]{87}$/.test(j.pub))throw new Error("sin-llaves");return j.pub;});}
function avnActivar(){if(AVN.busy)return;AVN.busy=true;renderBackup();
  /* el permiso se pide primero, todavía dentro del toque (Safari lo exige) */
  Notification.requestPermission().then(function(p){
    if(p!=="granted"){toast("Sin permiso no te puedo mandar avisos. Actívalo en los Ajustes de tu celular › Notificaciones › Volumen");throw 0;}
    return Promise.all([avnPub(),navigator.serviceWorker.ready]);
  }).then(function(r){var pub=r[0],reg=r[1];
    return reg.pushManager.getSubscription().then(function(old){
      var go=function(){return reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:unb64u(pub)});};
      if(old){var ok=old.options&&old.options.applicationServerKey&&b64u(old.options.applicationServerKey)===pub;if(ok)return old;return old.unsubscribe().then(go,go);}
      return go();});
  }).then(function(sub){var sj=sub.toJSON();return avnLista().then(function(L){AVN.items=L;return avnTextos(L).then(function(){return avnSube(L,sj,false);});});
  }).then(function(){avnLs("on","1");avnLegadoFuera();toast("Avisos activados en este celular");},
    function(e){if(e!==0)toast(e&&e.message==="sin-llaves"?"Los avisos todavía no están listos en el servidor. Intenta más tarde":"No se pudieron activar los avisos. Revisa tu internet e inténtalo otra vez");})
  .then(function(){AVN.busy=false;renderBackup();});}
/* quien venía del sistema viejo (gist + GitHub Actions): se quitan sus archivos de avisos del gist para que GitHub deje de mandar */
function avnLegadoFuera(){if(ghGet("av")!=="1")return;ghSet("av","");
  if(ghOn()&&ghGet("id")){var f={};f["avisos.json"]=null;f["avisos-push.json"]=null;ghApi("/gists/"+ghGet("id"),"PATCH",{files:f}).catch(function(){});}}
function avnApagar(){var tok=niaSes();
  return avnSub().then(function(s){return s&&s.unsubscribe();}).catch(function(){})
    .then(function(){return tok?avnRpc("avisos_borrar",{},tok.a).catch(function(){}):null;})
    .then(function(){avnLs("on","");avnLs("test","");AVN.items=null;return avnBorraTextos();});}
function avnCard(){
  var h='<div class="ghs gfirst">';
  if(!avCan()||!avStandalone())return h+'<p class="small muted">Solo en el celular con la app instalada (iPhone: Safari › Compartir › Agregar a pantalla de inicio).</p></div>';
  if(!avnOn()){var leg=ghGet("av")==="1";
    return h+(leg?'<p class="small">Los avisos por GitHub ya no funcionan. Toca <b>Activar avisos</b> para volver a recibirlos: ahora llegan más puntuales y también avisan cuando se acaba el descanso.</p>':
      '<p class="small muted">Comidas, '+(avCats().some(function(c){return c[0]==="cre";})?'creatina, ':'')+'gym, '+(avCats().some(function(c){return c[0]==="med";})?(PF.MED?'medicamento, ':'tus tomas, '):'')+'pesarte y fin del descanso. Lo que ya marcaste no te avisa.</p>')+
      '<p class="small muted">Para mandarlos, la nube de la app guarda tu suscripción y la hora de cada aviso, nada más: el texto se queda en este celular.</p>'+
      '<div class="gbtns"><button class="btn pri" type="button" data-avn="on"'+(AVN.busy?' disabled':'')+'>'+(AVN.busy?'Activando…':'Activar avisos')+'</button></div></div>';}
  return h+'<p class="small" style="color:var(--ok)">Activados en este celular'+(Notification.permission!=="granted"?' (pero falta el permiso en los Ajustes de tu celular)':'')+'</p>'+
    more("avnfix","¿No te llegan?",'<p class="small muted">Manda uno de prueba y cierra la app: llega en 1 o 2 minutos. Si no llega, revisa que el permiso de notificaciones de Volumen esté encendido. Si sigue sin llegar, toca «Apagar avisos aquí», cierra la app por completo, ábrela otra vez y toca «Activar avisos».</p>')+
    '<div class="gbtns"><button class="btn pri" type="button" data-avn="test">Mandar aviso de prueba</button><button class="btn ghost" type="button" data-avn="off">Apagar avisos aquí</button></div></div>';
}
if(typeof document!=="undefined")document.addEventListener("click",function(e){var b=e.target.closest("[data-avn]");if(!b||b.disabled)return;var a=b.dataset.avn;
  if(a==="on")avnActivar();
  else if(a==="test"){avnLs("test",String(Date.now()+60000));avnSync(false).then(function(ok){toast(ok?"Listo: cierra la app y espera 1 o 2 minutos":"No se pudo mandar. Revisa tu internet e inténtalo otra vez");});}
  else if(a==="off")avnApagar().then(function(){renderBackup();toast("Avisos apagados en este celular");});});
/* al abrir la app: vuelve a subir los avisos de los próximos 7 días */
if(typeof document!=="undefined")setTimeout(function(){if(avnOn())avnSync(false);},4000);
