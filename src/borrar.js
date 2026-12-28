/* ===== Borrar mis datos (fase 3 de la app pública, derechos ARCO, 18 dic 2026)
   Ajustes → Tus datos → "Borrar mis datos". Solo para perfiles de la bienvenida (PF.BV) en la PWA: para Marcos no aparece.
   1) Nube: si este equipo abrió sesión anónima para el nutriólogo IA (pvmia:s), llama a la función "borrar-datos"
      (supabase/functions/borrar-datos/index.ts), que borra su conteo de uso y el usuario anónimo. Sin sesión no hay nada en la nube.
   2) Equipo: borra todas las claves de localStorage y sessionStorage que empiezan con "pv" (registros, perfil, respaldos,
      claves de GitHub y Gemini, sesión de IA) y la base de fotos "pv-fotos". No toca otras apps del mismo dominio.
   3) Recarga: la app arranca vacía, con la bienvenida.
   Si la nube falla (sin internet), no se borra nada y se ofrece borrar solo el equipo: el usuario anónimo se borra solo
   en la nube tras 30 días sin uso, o 12 meses si está en Amigos (limpiar_viejos en supabase/sql/nutriologo.sql, cada día).
   La copia en GitHub (gist) y otros equipos no se tocan: el texto lo dice. ===== */
var BR={paso:0,busy:false,err:"",soloEq:false,sin:false};
function brOn(){return PWA&&!!PF.BV;}
function brClaves(st){var ks=[];try{for(var i=0;i<st.length;i++){var k=st.key(i);if(k&&k.slice(0,2)==="pv")ks.push(k);}}catch(e){}return ks;}
function brLocal(){
  [typeof localStorage!=="undefined"?localStorage:null,typeof sessionStorage!=="undefined"?sessionStorage:null].forEach(function(st){
    if(!st)return;brClaves(st).forEach(function(k){try{st.removeItem(k);}catch(e){}});});
  /* avisos (src/avisos.js): quita la suscripción push de este celular y sus textos; en la nube ya se borraron con el usuario */
  var sw=typeof navigator!=="undefined"&&navigator.serviceWorker&&typeof avnSub==="function"?avnSub().then(function(x){return x&&x.unsubscribe();}).catch(function(){}).then(avnBorraTextos):Promise.resolve();
  var p=typeof FT!=="undefined"&&FT.dbP?FT.dbP.then(function(db){try{db.close();}catch(e){}},function(){}):Promise.resolve();
  var am=typeof amgDbBorra==="function"?amgDbBorra():null;   /* fotos de Amigos guardadas aquí (amigos-foto.js) */
  return Promise.all([p,sw,am]).then(function(){return new Promise(function(ok){
    try{if(typeof indexedDB==="undefined"){ok();return;}var r=indexedDB.deleteDatabase("pv-fotos");r.onsuccess=r.onerror=r.onblocked=function(){ok();};}catch(e){ok();}});});}
/* token de la sesión anónima que ya existe; nunca crea un usuario nuevo solo para borrarlo */
function brToken(){var s=niaSes();if(!s)return Promise.resolve("");
  if(s.e-60000>Date.now())return Promise.resolve(s.a);
  if(!s.r)return Promise.resolve("");
  return niaAuth("token?grant_type=refresh_token",{refresh_token:s.r}).then(function(x){return x.st===200&&x.j&&typeof x.j.access_token==="string"?x.j.access_token:"";});}
/* con cuenta (cuenta.js): primero se borra la cuenta con su respaldo; en "solo este equipo" nada más se cierra la sesión */
function brNube(){if(!NUBE.url||!NUBE.pub)return Promise.resolve();
  return ctParaBorrar(true).then(brToken).then(function(a){if(!a)return;
    return niaPost(NUBE.url+"/functions/v1/borrar-datos",{"authorization":"Bearer "+a,"apikey":NUBE.pub,"content-type":"application/json"},{v:1},30000)
      .then(function(x){if(x.st===200||x.st===401)return;throw new Error("nube");});});}
function brHTML(){if(!brOn())return "";
  var o='<p class="small muted">Borra tu perfil, registros, fotos y claves de este equipo, y lo que haya en la nube (nutriólogo IA, avisos'+ctT(', Amigos y tu cuenta con su respaldo',' y Amigos')+'). No se puede deshacer. Si quieres guardar algo, descarga antes tu respaldo.</p>'+
    more("brq","Qué no se borra",'<p class="small muted">Tus otros equipos (usa este botón en cada uno) y, si conectaste la sincronización, tu copia cifrada en tu cuenta de GitHub: bórrala en gist.github.com. Lo que ya revisó la IA no se guarda en la nube.</p>');
  if(BR.err)o+='<p class="small" role="status">'+esc(BR.err)+'</p>';
  var ct=!!ctGet();if(ct&&BR.paso===0)o+='<p class="small"><b>¿Cambiaste de celular?</b> En el viejo usa «Borrar solo este equipo»: tu cuenta y tu respaldo se quedan.</p>';
  if(BR.paso===0)o+='<div class="gbtns">'+(ct?'<button type="button" class="btn ghost sm" data-br="eq">Borrar solo este equipo</button>':'')+'<button type="button" class="btn ghost sm" data-br="1">'+(ct?'Borrar todo, también mi cuenta':'Borrar mis datos')+'</button></div>';
  else o+='<label class="small" for="brTx">Escribe <b>BORRAR</b> para confirmar</label><input id="brTx" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" style="max-width:200px">'+
    '<div class="gbtns"><button type="button" class="btn sm" data-br="ok" style="background:var(--warn);color:#fff"'+(BR.busy?' disabled':'')+'>'+(BR.busy?'Borrando…':BR.soloEq||BR.sin?'Borrar solo lo de este equipo':'Borrar todo')+'</button>'+
    '<button type="button" class="btn ghost sm" data-br="no"'+(BR.busy?' disabled':'')+'>Cancelar</button></div>';
  return ajRow("Borrar mis datos","",o);}
function brPinta(){var v=$("v-ajustes");if(v&&!v.hidden)renderAjustes();}
function brGo(){var t=$("brTx");if(!t||t.value.trim().toUpperCase()!=="BORRAR"){BR.err="Falta escribir BORRAR.";brPinta();return;}
  BR.busy=true;BR.err="";brPinta();
  (BR.sin?ctSync().then(function(ok){if(!ok)throw new Error("subir");return ctParaBorrar(false);}):BR.soloEq?Promise.resolve():brNube()).then(function(){return brLocal().then(function(){location.reload();});},
    function(e){BR.busy=false;if(BR.sin){BR.err="No se pudo guardar tu último respaldo, así que no se borró nada. Revisa tu internet e intenta otra vez.";brPinta();return;}
      if(e&&e.message==="cuenta-fuera"){BR.err="Para borrar tu cuenta entra otra vez en «Tu cuenta», arriba: la contraseña cambió. No se borró nada.";brPinta();return;}
      BR.soloEq=true;BR.err="No se pudo borrar en la nube (¿sin internet?). Intenta otra vez más tarde, o borra solo lo de este equipo: la nube se limpia sola tras 30 días sin uso, o 12 meses si usas Amigos"+(ctGet()?", pero tu cuenta se queda 12 meses":"")+".";brPinta();});}
if(typeof document!=="undefined")(function(){var a=$("v-ajustes")||document;a.addEventListener("click",function(e){var b=e.target.closest("[data-br]");if(!b||BR.busy)return;
  var k=b.dataset.br;if(k==="1"||k==="eq"){BR.paso=1;BR.sin=k==="eq";BR.soloEq=false;BR.err="";brPinta();}else if(k==="no"){BR.paso=0;BR.err="";BR.soloEq=false;BR.sin=false;brPinta();}else if(k==="ok")brGo();});})();
if(typeof module!=="undefined")module.exports={brClaves:brClaves};
