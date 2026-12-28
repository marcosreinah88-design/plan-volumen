/* ===== Entrenar juntos.
   19 dic 2026 (Marcos): "una rutina compartida, tipo 2 amigos con la app que van a hacer la misma rutina al mismo tiempo entonces
   se sincroniza".
   - Entreno (hoy, con Amigos): tarjeta "Entrena con un amigo" (#jtbar) → hoja (#lb) con tus amigos aceptados → invitación con la
     rutina de hoy (nombre, ejercicios, series y descanso; jtRutina()). Solo 2 personas; una sesión a la vez.
   - Quien recibe la ve en Hoy (#jtin) y en Entreno: "Unirme" guarda la rutina como rutina copiada "cpN" oculta (x:1) y la pone
     como la de hoy (amgEntrenar). Cada quien anota sus pesos en su app, como siempre.
   - En vivo (#jtbar, barra fija arriba de los ejercicios + un renglón en cada ejercicio): cuántas series lleva cada quien, en
     qué ejercicio va el otro, si descansa, y "Los dos terminaron". Se pregunta a la nube cada 4 s mientras la app está a la vista
     (jtLoop); sin sesión, se revisa si te invitaron cada 45 s en Hoy y Entreno.
   - Qué sube de ti (jtEst()): por ejercicio qué series llevas (0 = no), y peso×reps solo si tienes "Mostrar pesos" (amgCfg().p);
     cuándo acaba tu descanso y si terminaste. Nada de peso corporal, medidas, comida, horario ni salud.
   - Al terminar los dos: "Terminaron juntos" y "Publicar juntos" (la publicación lleva con:@usuario).
   - Nube: supabase/sql/juntos.sql (tabla amg_junto cerrada; funciones amg_j_*). Invitación 30 min, sesión 6 h, se borra a las 24 h.
   - Este equipo guarda pvmamg:jt {id,k,mia} (qué rutina de hoy es la de la sesión). Lo que llega se limpia con jtSanS/jtSanE. ===== */
var JT={s:null,k:null,iv:0,chk:0,t0:0,busy:"",prev:null,conf:"",lista:null};
var JT_E={amigo:"Solo puedes invitar a amigos que ya aceptaste.",junto:"Esa invitación ya no está.",limite:"Ya mandaste muchas invitaciones hoy."};
function jtOn(){return typeof amgOn==="function"&&amgOn()&&!!amgYoLocal();}
function jtErr(e){var m=e&&e.message;return JT_E[m]||(typeof amgErr==="function"?amgErr(e):"Sin conexión con el servidor.");}
function jtTxt(v,n){return typeof v==="string"?v.replace(/[\u0000-\u001f<>]/g,"").slice(0,n):"";}
function jtN(v,mx){v=+v;return isFinite(v)&&v>=0&&v<=mx?Math.round(v*10)/10:null;}
/* ---------- limpiar lo que llega ---------- */
function jtSanE(e){if(!e||typeof e!=="object")return null;
  var s=Array.isArray(e.s)?e.s.slice(0,15).map(function(x){return Array.isArray(x)?x.slice(0,10).map(function(z){
    if(!Array.isArray(z))return 0;return [z[0]==null?null:jtN(z[0],2000),jtN(z[1],200)||0];}):[];}):[];
  return {s:s,d:jtN(e.d,4102444800)||0,f:e.f===1?1:0,m:jtN(e.m,600),r:jtN(e.r,50)||0};}
function jtSanR(r){if(!r||typeof r!=="object"||!Array.isArray(r.ex))return null;
  var ex=r.ex.slice(0,15).map(function(e){if(!e||typeof e!=="object")return null;var o={n:jtTxt(e.n,60),sr:typeof e.sr==="string"&&/^\d{1,2} × \d{1,3}(–\d{1,3})?$/.test(e.sr)?e.sr:"",
      rest:jtTxt(e.rest,20)||"90 s",i:Math.max(0,Math.min(40,parseInt(e.i,10)||0))};
    if(typeof e.id==="string"&&/^[a-z0-9-]{3,48}$/.test(e.id))o.id=e.id;if(typeof e.fx==="string"&&/^[A-Za-z0-9_-]{1,80}$/.test(e.fx))o.fx=e.fx;
    return o.n&&o.sr?o:null;}).filter(Boolean);
  return ex.length?{t:jtTxt(r.t,40)||"Entreno",ex:ex}:null;}
function jtSanS(j){if(!j||typeof j!=="object"||!(+j.id>0))return null;var rut=jtSanR(j.rut);if(!rut)return null;
  return {id:+j.id,estado:["inv","on","fin","no"].indexOf(j.estado)>=0?j.estado:"no",mia:j.mia===true,rut:rut,yo:jtSanE(j.yo),su:jtSanE(j.su),
    alias:jtTxt(j.alias,20),nombre:jtTxt(j.nombre,30)||"Tu amigo",color:Math.max(0,Math.min(7,parseInt(j.color,10)||0)),t:typeof j.t==="string"?j.t:""};}
/* ---------- local ---------- */
function jtLoc(){var v=amgLS("jt",null);return v&&+v.id>0?v:null;}
function jtActiva(){var S=JT.s;return S&&(S.estado==="inv"||S.estado==="on")?S:null;}
function jtVivo(){var S=JT.s;return S&&S.estado==="on"?S:null;}
function jtTomar(j){var S=jtSanS(j),old=JT.s;if(!S){JT.s=null;return null;}
  var L=jtLoc();if(L&&L.id===S.id)JT.k=L.k;else if(S.mia)JT.k=null;
  JT.prev=old&&old.id===S.id?old.su:null;JT.s=S;return S;}
/* ---------- la rutina que se comparte (la de hoy, en el orden en que se ve) ---------- */
function jtRutina(){var k=wsel,G=WG()[k];if(!G)return null;
  var ex=G.ex.map(function(e,i){if(!/^\d{1,2} × \d/.test(e.sr||""))return null;var o={n:String(e.n).split(" (")[0].slice(0,60),sr:e.sr,rest:String(e.rest||"90 s").slice(0,20),i:i};
    if(e.id&&/^[a-z0-9-]{3,48}$/.test(e.id))o.id=e.id;if(e.fx&&/^[A-Za-z0-9_-]{1,80}$/.test(e.fx))o.fx=e.fx;return o;}).filter(Boolean).slice(0,15);
  return ex.length?{t:String(G.t||"Entreno").slice(0,40),ex:ex}:null;}
/* índice del ejercicio de la rutina compartida que corresponde a la tarjeta i de Entreno */
function jtIx(i){var S=JT.s;if(!S)return -1;if(S.mia){for(var j=0;j<S.rut.ex.length;j++)if(S.rut.ex[j].i===i)return j;return -1;}return i<S.rut.ex.length?i:-1;}
function jtExDe(j){var S=JT.s,G=GDat(TODAY)[JT.k];if(!S||!G)return null;return S.mia?G.ex[S.rut.ex[j].i]:G.ex[j];}
function jtNs(j){var r=JT.s.rut.ex[j];return Math.max(1,Math.min(10,nsets(r.sr)));}
/* mi avance como lo ve mi amigo */
function jtEst(){var S=JT.s;if(!S||!JT.k)return null;var dd=dayDoc(TODAY),p=amgCfg().p,s=[],r=0,B=getDoc("best",{}),td=iso(TODAY);
  S.rut.ex.forEach(function(x,j){var e=jtExDe(j),n=jtNs(j),rows=e?(dd.s[exId(e)]||[]):[],a=[];
    for(var q=0;q<n;q++){var w=rows[q];a.push(w&&w[2]?[p&&!esAs(e)?Math.round((+w[0]||0)*10)/10:null,+w[1]||0]:0);}
    s.push(a);if(e&&B[exId(e)]&&B[exId(e)].d===td)r++;});
  var d=0;if(typeof TM!=="undefined"&&TM.end&&TM.end>Date.now()&&$("timer")&&$("timer").classList.contains("on")&&!$("timer").classList.contains("end"))d=Math.round(TM.end/1000);
  var S1=sess(TODAY),m=S1.st==="off"?null:Math.round(S1.ms/60000);
  var f=s.every(function(a){return a.every(function(z){return z!==0;});})||dayDoc(TODAY).fin===1?1:0;
  return {s:s,d:d,f:f,m:m!=null&&m<600?m:null,r:Math.min(50,r)};}
function jtCnt(E){return E?E.s.reduce(function(a,x){return a+x.filter(function(z){return z!==0;}).length;},0):0;}
function jtTot(){var S=JT.s;return S?S.rut.ex.reduce(function(a,x,j){return a+jtNs(j);},0):0;}
function jtDone(E,j){return !!(E&&E.s[j]&&E.s[j].length&&E.s[j].every(function(z){return z!==0;}));}
function jtDonde(E){var S=JT.s;for(var j=0;j<S.rut.ex.length;j++){var a=E&&E.s[j]?E.s[j]:[],n=jtNs(j);for(var q=0;q<n;q++)if(!a[q])return {j:j,q:q};}return null;}
function jtCorto(n){return String(n).split(" (")[0].split(",")[0];}
/* ---------- nube ---------- */
function jtCheck(force){if(!jtOn()||JT.busy)return Promise.resolve();if(!force&&Date.now()-JT.chk<45000)return Promise.resolve();JT.chk=Date.now();
  return amgRpc("amg_j_mia",{}).then(function(j){var S=jtTomar(j);if(S&&S.estado==="on"&&!JT.k)jtRetoma(S);jtPintaTodo();jtLoop();},function(){});}
/* la sesión sigue en la nube pero este equipo no sabe qué rutina era (app reinstalada o cambio de día): se vuelve a poner */
function jtRetoma(S){var k=S.mia?(dayRK(TODAY)||KEYS[TODAY.getDay()]):jtGuardaRut(S);if(!k)return;JT.k=k;amgLSet("jt",{id:S.id,k:k,mia:S.mia?1:0,d:iso(TODAY)});
  if(!S.mia&&dayRK(TODAY)!==k)setRK(TODAY,k);}
function jtSync(){var S=jtActiva();if(!S||JT.busy)return Promise.resolve();
  var est=S.estado==="on"&&JT.k?jtEst():null;JT.t0=Date.now();
  return amgRpc("amg_j_estado",{p_id:S.id,p_est:est}).then(function(j){var before=JT.s;jtTomar(j);jtAvisos(before);jtPintaTodo();jtLoop();},function(e){if(e&&e.message==="junto"){JT.s=null;jtPintaTodo();jtLoop();}});}
var jtSoonT=0;
function jtSoon(){if(!jtVivo())return;clearTimeout(jtSoonT);jtSoonT=setTimeout(jtSync,700);}
function jtLoop(){var on=!!jtActiva()&&!(typeof document!=="undefined"&&document.hidden);
  if(on&&!JT.iv)JT.iv=setInterval(jtSync,4000);if(!on&&JT.iv){clearInterval(JT.iv);JT.iv=0;}}
function jtAvisos(before){var S=JT.s;if(!S||!before||before.id!==S.id)return;
  if(before.estado==="inv"&&S.estado==="on"&&S.mia){toast(S.nombre+" se unió. ¡A darle!");if(typeof sfx==="function")sfx("logro");return;}
  if(before.estado==="inv"&&S.estado==="no"&&S.mia){toast(S.nombre+" no se unió esta vez");return;}
  if(before.estado==="on"&&S.estado==="fin"){toast("Terminó la sesión con "+S.nombre);return;}
  var P=JT.prev,Y=S.yo;if(!P||S.estado!=="on")return;
  for(var j=0;j<S.rut.ex.length;j++){if(jtDone(S.su,j)&&!jtDone(P,j)){
    var art=document.querySelector('#exlist .ex[data-i="'+(S.mia?S.rut.ex[j].i:j)+'"]');
    if(jtDone(Y,j)){toast("¡Los dos terminaron "+jtCorto(S.rut.ex[j].n).toLowerCase()+"!");if(typeof sfx==="function")sfx("ejercicio");if(art&&typeof fx==="function")fx(art,"exdone",900);}
    else toast(S.nombre+" terminó "+jtCorto(S.rut.ex[j].n).toLowerCase());return;}}
  if(S.su&&S.su.f===1&&!P.f)toast(S.nombre+" terminó todo");}
/* ---------- acciones ---------- */
function jtElegir(){var was=$("lb").hidden;if(was)lbFrom=document.activeElement;JT.lista=AMG.ok&&AMG.yo?AMG.amigos.filter(function(a){return a.estado==="ok";}):null;JT.err="";jtElegirPinta();$("lb").hidden=false;
  amgRpc("amg_lista",{}).then(function(r){JT.lista=(Array.isArray(r)?r:[]).map(amgSanA).filter(function(a){return a&&a.estado==="ok";});},function(e){JT.lista=[];JT.err=jtErr(e);}).then(jtElegirPinta);}
function jtElegirPinta(){var b=$("lbbox");if($("lb").hidden&&JT.lista)return;var L=JT.lista,G=WG()[wsel];
  b.innerHTML='<div class="h"><h3 id="lbt">¿Con quién entrenas hoy?</h3><button class="x" type="button" data-close aria-label="Cerrar">'+ic("x")+'</button></div><div class="jtsh">'+
    (L==null?'<p class="small muted">Cargando tus amigos…</p>':!L.length?'<p class="small muted">'+(JT.err?esc(JT.err):'Todavía no tienes amigos en Amigos. Agrégalos por su @usuario.')+'</p>'+(JT.err?'':'<button type="button" class="btn ghost" data-amg="abrir">Ir a Amigos</button>'):
      L.map(function(a){return '<div class="jtr2">'+amgAv(a.nombre,a.color,'',a.alias)+'<div><b translate="no">'+esc(a.nombre)+'</b><span>@'+esc(a.alias)+'</span></div><button type="button" class="btn ghost sm" data-jtinv="'+esc(a.id)+'"'+(JT.busy?' disabled':'')+'>Invitar</button></div>';}).join(""))+
    '<p class="small muted">Le llega en su app: '+esc(G?G.t:"tu rutina")+', '+(G?G.ex.length:0)+' ejercicios. Cada quien anota sus pesos.</p></div>';}
function jtInvitar(id){var rut=jtRutina();if(!rut||JT.busy)return;JT.busy="inv";jtElegirPinta();
  amgRpc("amg_j_invitar",{p_otro:id,p_rut:rut}).then(function(j){var S=jtTomar(j);JT.busy="";if(!S)return;JT.k=wsel;amgLSet("jt",{id:S.id,k:wsel,mia:1,d:iso(TODAY)});
    closeLB();toast("Invitación mandada a "+S.nombre);jtPintaTodo();jtLoop();},
    function(e){JT.busy="";JT.err=jtErr(e);JT.lista=[];jtElegirPinta();});}
function jtUnirme(si){var S=jtActiva();if(!S||S.mia||JT.busy)return;JT.busy="resp";jtPintaTodo();
  amgRpc("amg_j_responder",{p_id:S.id,p_si:!!si}).then(function(j){JT.busy="";var N=jtTomar(j);
    if(!si||!N||N.estado!=="on"){JT.s=null;jtPintaTodo();jtLoop();return;}
    var k=jtGuardaRut(N);if(!k){toast("Ya tienes 9 rutinas copiadas. Quita una en tu perfil de Amigos.");return;}
    JT.k=k;amgLSet("jt",{id:N.id,k:k,mia:0,d:iso(TODAY)});amgEntrenar(k);jtLoop();jtSync();},
    function(e){JT.busy="";toast(jtErr(e));JT.s=null;jtPintaTodo();});}
/* la rutina de tu amigo queda como rutina copiada oculta (no sale en tu perfil, pero los días que la hiciste la siguen mostrando) */
function jtGuardaRut(S){var L=amgRuts(),used={};L.forEach(function(r){used[r.k]=1;});var k=null;
  for(var i=1;i<=9;i++)if(!used["cp"+i]){k="cp"+i;break;}
  if(!k){var old=L.filter(function(r){return r.x;})[0];if(!old)return null;k=old.k;L=L.filter(function(r){return r!==old;});}
  L.push({k:k,t:S.rut.t,de:S.nombre,alias:S.alias,x:1,f:iso(TODAY),ex:S.rut.ex.map(function(e){var o={n:e.n,sr:e.sr,rest:e.rest,note:""};if(e.id)o.id=e.id;if(e.fx)o.fx=e.fx;return o;})});
  amgLSet("rut",L);amgRutReg();return k;}
function jtSalir(){var S=JT.s;if(!S)return;JT.conf="";var id=S.id;
  amgRpc("amg_j_salir",{p_id:id}).then(function(){},function(){});JT.s=null;amgLSet("jt",null);jtPintaTodo();jtLoop();}
/* ---------- pintar ---------- */
function jtAv(n,c,al){return amgAv(n,c,"",al);}
function jtInvHTML(S){return '<div class="card jtin"><div class="jtrow">'+jtAv(S.nombre,S.color,S.alias)+'<h3>'+esc(S.nombre)+' te invita a entrenar juntos</h3></div>'+
  '<div class="jtchips"><span>'+esc(S.rut.t)+'</span><span>'+S.rut.ex.length+' ejercicios</span><span>'+jtTot()+' series</span></div>'+
  '<div class="gbtns"><button class="btn pri" type="button" data-jt="si"'+(JT.busy?' disabled':'')+'>'+(JT.busy==="resp"?'Uniéndote…':'Unirme')+'</button><button class="btn ghost" type="button" data-jt="no"'+(JT.busy?' disabled':'')+'>Ahora no</button></div>'+
  '<p class="small muted">Su rutina queda como tu rutina de hoy. Cada quien anota sus pesos.</p></div>';}
function jtHoy(){var el=$("jtin");if(!el)return;var S=jtActiva(),h="";
  if(S&&!S.mia&&S.estado==="inv")h=jtInvHTML(S);
  else if(S&&S.estado==="on")h='<div class="card jtmini"><div class="jtrow">'+jtAv(S.nombre,S.color,S.alias)+'<div><b>Entrenas con '+esc(S.nombre)+'</b><span class="small muted">'+esc(S.rut.t)+' · tú '+jtCnt(S.yo)+', '+esc(S.nombre)+' '+jtCnt(S.su)+' de '+jtTot()+'</span></div><button class="btn pri sm" type="button" data-jt="ir">Ir</button></div></div>';
  el.innerHTML=h;el.hidden=!h;}
function jtBarHTML(S){var T=jtTot(),cy=jtCnt(S.yo),cs=jtCnt(S.su),y=amgYoLocal()||{nombre:"Tú",color:0},w=jtDonde(S.su),st,now=Date.now()/1000;
  if(!S.su||!cs)st=esc(S.nombre)+' todavía no marca series';
  else if(!w||S.su.f===1)st=esc(S.nombre)+' ya terminó todo';
  else if(S.su.d>now&&S.su.d-now<900){var left=Math.round(S.su.d-now);st='<span class="jtrest">'+esc(S.nombre)+' descansa · '+Math.floor(left/60)+':'+pad(left%60)+'</span>';}
  else st=esc(S.nombre)+' va en '+esc(jtCorto(S.rut.ex[w.j].n).toLowerCase())+' · serie '+(w.q+1);
  return '<div class="jt" role="group" aria-label="Entrenando con '+esc(S.nombre)+'"><div class="jtav"><span class="jtring" style="--c:'+AMG_COL[y.color||0]+';--p:'+(T?cy/T*100:0)+'">'+jtAv(y.nombre,y.color,y.alias)+'</span><span class="jtring" style="--c:'+AMG_COL[S.color]+';--p:'+(T?cs/T*100:0)+'">'+jtAv(S.nombre,S.color,S.alias)+'</span></div>'+
    '<div class="jtt"><b>Tú '+cy+' · '+esc(S.nombre)+' '+cs+' <span>de '+T+'</span></b><span aria-live="polite">'+st+'</span></div>'+
    '<div class="jtend"><span class="jtl"><i></i>En vivo</span>'+(JT.conf==="salir"?'<button type="button" class="lnk" data-jt="salir">Sí, salir</button>':'<button type="button" class="lnk" data-jt="salirq">Salir</button>')+'</div></div>';}
function jtFinHTML(S){var y=amgYoLocal()||{nombre:"Tú",color:0},pub=amgLS("pub",{})[iso(TODAY)];
  function col(n,c,E,yo,al){return '<div class="jtcol">'+jtAv(n,c,al)+'<b'+(yo?'':' translate="no"')+'>'+(yo?'Tú':esc(n))+'</b><span class="jtn">'+jtCnt(E)+'<small>series</small></span>'+(E&&E.m?'<span class="jtn">'+E.m+'<small>minutos</small></span>':'')+(E&&E.r?'<span class="jtn">'+E.r+'<small>'+(E.r===1?'récord':'récords')+'</small></span>':'')+'</div>';}
  return '<div class="card jtfin"><h3>Terminaron juntos</h3><div class="jtcols">'+col(y.nombre,y.color,S.yo,1,y.alias)+col(S.nombre,S.color,S.su,0,S.alias)+'</div>'+
    '<div class="gbtns">'+(pub?'':'<button class="btn pri" type="button" data-jt="pub">Publicar juntos</button>')+'<button class="btn ghost" type="button" data-jt="listo">Listo</button></div>'+
    (pub?'<p class="small muted">Ya publicaste el entreno de hoy.</p>':'<p class="small muted">La publicación dice "entrenó con @'+esc(S.alias)+'". Solo la ven tus amigos.</p>')+'</div>';}
function jtEntreno(){var el=$("jtbar");if(!el)return;var h="",S=jtActiva(),todayK=dayRK(TODAY)||KEYS[TODAY.getDay()],hoy=!roWo()&&!wfor&&!wtoday;
  [].forEach.call(document.querySelectorAll("#exlist .jtx"),function(x){x.remove();});
  if(!jtOn()||!hoy||NORUT){el.innerHTML="";el.hidden=true;return;}
  if(S&&S.estado==="inv"&&!S.mia)h=jtInvHTML(S);
  else if(S&&S.estado==="inv")h='<div class="card jtmini"><div class="jtrow">'+jtAv(S.nombre,S.color,S.alias)+'<div><b>Esperando a '+esc(S.nombre)+'…</b><span class="small muted">Le llegó tu invitación en su app.</span></div><button class="btn ghost sm" type="button" data-jt="cancelar">Cancelar</button></div></div>';
  else if(S&&S.estado==="on"&&JT.k&&wsel!==JT.k)h='<div class="card jtmini"><div class="jtrow">'+jtAv(S.nombre,S.color,S.alias)+'<div><b>Entrenas con '+esc(S.nombre)+'</b><span class="small muted">Están haciendo '+esc(S.rut.t)+'.</span></div><button class="btn pri sm" type="button" data-jt="ir">Ir</button></div></div>';
  else if(S&&S.estado==="on"&&JT.k&&wsel===JT.k){
    if(S.yo&&S.yo.f===1&&S.su&&S.su.f===1)h=jtFinHTML(S);else h=jtBarHTML(S);
    [].forEach.call(document.querySelectorAll("#exlist .ex"),function(a){var j=jtIx(+a.dataset.i);if(j<0)return;var r=document.createElement("div");
      if(jtDone(S.yo,j)&&jtDone(S.su,j)){r.className="jtx both";r.innerHTML=ic("check")+'Los dos terminaron';}
      else{var a2=S.su&&S.su.s[j]?S.su.s[j]:[],n=jtNs(j),dn=a2.filter(function(z){return z!==0;}),lw=dn[dn.length-1],dots="";
        for(var q=0;q<n;q++)dots+='<i class="'+(a2[q]?'on':'')+'"></i>';
        r.className="jtx";r.style.setProperty("--c",AMG_COL[S.color]);
        r.innerHTML=jtAv(S.nombre,S.color,S.alias)+'<span class="who" translate="no">'+esc(S.nombre)+'</span><span class="w">'+(lw?(lw[0]!=null?kgs(lw[0])+' lb × ':'')+lw[1]+(lw[0]!=null?'':' reps'):'no ha empezado')+'</span><span class="dots" aria-label="'+esc(S.nombre)+' lleva '+dn.length+' de '+n+' series">'+dots+'</span>';}
      a.appendChild(r);});}
  else if(!S&&wsel===todayK&&!(dayDoc(TODAY).fin===1)&&WG()[wsel]&&WG()[wsel].ex.length&&wsel!=="sup")
    h='<div class="card jtmini jtinv"><div class="jtrow"><span class="jtico">'+ic("users")+'</span><div><b>Entrena con un amigo</b><span class="small muted">Hacen esta rutina y cada uno ve cómo va el otro.</span></div><button class="btn ghost sm" type="button" data-jt="elegir">Invitar</button></div></div>';
  el.innerHTML=h;el.hidden=!h;el.classList.toggle("jtstk",h.indexOf('class="jt"')>=0);}
function jtPintaTodo(){if(typeof view==="undefined")return;if(view==="hoy")jtHoy();if(view==="entreno")jtEntreno();if(!$("lb").hidden&&$("lbbox").querySelector(".jtsh"))jtElegirPinta();}
/* ---------- eventos ---------- */
(function(){if(typeof document==="undefined")return;
  document.addEventListener("click",function(e){var t=e.target,b;if(!t.closest)return;
    if((b=t.closest("[data-jtinv]"))){jtInvitar(b.dataset.jtinv);return;}
    b=t.closest("[data-jt]");if(!b)return;var a=b.dataset.jt,S=JT.s;
    if(a==="elegir"){jtElegir();return;}
    if(a==="si"){jtUnirme(true);return;}if(a==="no"){jtUnirme(false);return;}
    if(a==="cancelar"){jtSalir();toast("Invitación cancelada");return;}
    if(a==="salirq"){JT.conf="salir";jtEntreno();return;}
    if(a==="salir"||a==="listo"){jtSalir();return;}
    if(a==="ir"){if(S&&JT.k&&GD[JT.k]){wsel=JT.k;wtoday=false;wfor=null;}show("entreno");return;}
    if(a==="pub"&&S){AMG.con=S.alias;amgPubAbrir(iso(TODAY));return;}});
  document.addEventListener("visibilitychange",function(){if(document.hidden){jtLoop();return;}if(jtActiva())jtSync();else jtCheck(true);});
  /* al abrir: si había una sesión de hoy en este equipo, la retoma; si no, revisa si te invitaron */
  setTimeout(function(){var L=jtLoc();if(L&&L.d!==iso(TODAY))amgLSet("jt",null);jtCheck(true);},2500);
  setInterval(function(){if(!jtActiva()&&typeof view!=="undefined"&&(view==="hoy"||view==="entreno")&&!document.hidden)jtCheck(false);},15000);
})();
if(typeof module!=="undefined")module.exports={jtSanE:jtSanE,jtSanR:jtSanR,jtSanS:jtSanS};
