/* ===== Amigos: red social dentro de la app (pedida por Marcos el 18 dic 2026: "como Facebook, que solo tus amigos lo pueden
   ver, pero que pueda agregar y eliminar amigos"; "que se pueda ver la foto que subieron de su rutina al final").
   - Más → Tu día → Amigos (lightbox #lb): pestañas Muro / Amigos / Qué publicas. La primera vez: nombre, @usuario y color.
   - Al terminar el entreno (Entreno → "Entreno completo") sale la tarjeta "¿Lo compartes con tus amigos?" → hoja de publicar:
     resumen, casillas Incluir la foto (si hay foto del día) y Mostrar pesos, Publicar / Hoy no. Una publicación por día.
   - Nube: supabase/sql/amigos.sql (tablas cerradas con RLS; la app solo llama las funciones amg_* por /rest/v1/rpc con la
     sesión anónima del equipo, la misma de nutriologo.js/avisos.js: niaToken). Solo en la PWA y con NUBE lleno.
   - Qué sube: lo que la persona publica (rutina, ejercicios, series; si quiere: pesos y reps, récords, minutos) y la foto si
     la incluye (JPEG ≤ 300 KB, sin EXIF porque ya pasó por ftShrink). NUNCA peso corporal, medidas, Tanita, comida, horario
     ni salud: amgDatos() no los lee.
   - Este equipo guarda: pvmamg:yo (mi perfil, para pintar sin esperar), pvmamg:cfg (qué publico), pvmamg:pub (qué días ya
     publiqué), pvmamg:no (ocultar la invitación). No se sincronizan. "Borrar mis datos" borra el usuario anónimo y todo lo
     de la nube cae en cascada.
   - Lo que llega de la nube se limpia con amgSanP()/amgSanD() y se pinta con esc(). Sin comentarios ni chat (no hay quién
     los modere en la prueba). ===== */
var AMG={yo:null,ok:false,tab:"muro",posts:[],fin:false,amigos:[],busy:"",err:"",msg:"",foto:{},conf:"",pub:null,carga:0};
var AMG_COL=["#6B93FF","#F5A524","#3DDC97","#B597E0","#EE85AD","#F07468","#62C276","#7DA9EC"];
var AMG_R=["¡Bien!","¡Vamos!","Fuerte"];
var AMG_E={sesion:"No se pudo abrir la sesión. Intenta más tarde.",captcha:"No se pudo comprobar que eres una persona. Revisa tu conexión e intenta otra vez.",
  ocupado:"Ese usuario ya lo tiene alguien más. Prueba otro.",alias:"El usuario lleva de 3 a 20 letras sin acentos, números, punto o guion bajo.",
  nombre:"Escribe un nombre de hasta 30 letras, sin comillas ni < >.",perfil:"Primero entra a Amigos.",dia:"Solo puedes publicar entrenos de la última semana.",
  datos:"El entreno es muy largo para publicarlo.",foto:"La foto no se pudo subir. Prueba sin foto.",post:"Esa publicación ya no está.",red:"Sin conexión con el servidor. Intenta más tarde."};
function amgOn(){return !!(typeof PWA!=="undefined"&&PWA&&typeof NUBE!=="undefined"&&NUBE.url&&NUBE.pub&&typeof niaToken==="function");}
function amgLS(k,d){try{var v=JSON.parse(localStorage.getItem("pvmamg:"+k)||"null");return v==null?d:v;}catch(e){return d;}}
function amgLSet(k,v){try{if(v==null)localStorage.removeItem("pvmamg:"+k);else localStorage.setItem("pvmamg:"+k,JSON.stringify(v));}catch(e){}}
function amgCfg(){var c=amgLS("cfg",{});return {p:c.p!==0,r:c.r!==0,m:c.m===1};}
function amgYoLocal(){var y=amgLS("yo",null);return y&&typeof y.alias==="string"?y:null;}
function amgPend(){var y=amgYoLocal();return y&&+y.pend>0?+y.pend:0;}

/* ---------- nube ---------- */
/* si la sesión venció, se renueva con el refresh token (no se crea otro usuario: perderías a tus amigos) */
function amgTok(force){if(force){var s=niaSes();if(s){s.e=0;try{localStorage.setItem("pvmia:s",JSON.stringify(s));}catch(e){}}}return niaToken(false);}
function amgRpc(fn,body,otra){
  return amgTok(!!otra).then(function(a){return niaPost(NUBE.url+"/rest/v1/rpc/"+fn,{"authorization":"Bearer "+a,"apikey":NUBE.pub,"content-type":"application/json"},body||{},45000);})
    .then(function(x){if(x.st===401&&!otra)return amgRpc(fn,body,true);
      if(x.st>=200&&x.st<300)return x.j;
      var m=x.j&&typeof x.j.message==="string"?x.j.message:"";throw new Error(AMG_E[m]?m:"red");},
      function(e){var m=e&&e.message;throw new Error(m==="sesion"||m==="captcha"?m:(AMG_E[m]?m:"red"));});}
function amgErr(e){var m=e&&e.message;return AMG_E[m]||AMG_E.red;}

/* ---------- limpiar lo que llega ---------- */
function amgTxt(v,n){return typeof v==="string"?v.replace(/[\u0000-\u001f<>]/g,"").slice(0,n):"";}
function amgNum(v,mx){v=+v;return isFinite(v)&&v>=0&&v<=mx?Math.round(v*10)/10:null;}
function amgSanD(d){if(!d||typeof d!=="object")return null;
  var o={t:amgTxt(d.t,40)||"Entreno",min:amgNum(d.min,600),vol:amgNum(d.vol,500000),ns:amgNum(d.ns,200),mus:[],ex:[],pr:[]};
  if(Array.isArray(d.mus))o.mus=d.mus.slice(0,4).map(function(x){return amgTxt(x,24);}).filter(Boolean);
  if(Array.isArray(d.ex))o.ex=d.ex.slice(0,15).map(function(e){if(!e||typeof e!=="object")return null;
    var s=Array.isArray(e.s)?e.s.slice(0,10).map(function(x){return Array.isArray(x)?[x[0]==null?null:amgNum(x[0],2000),amgNum(x[1],200)]:null;}).filter(function(x){return x&&x[1]!=null;}):[];
    return {n:amgTxt(e.n,60),s:s,d:amgTxt(e.d,12),up:e.up===1?1:0};}).filter(function(e){return e&&e.n;});
  if(Array.isArray(d.pr))o.pr=d.pr.slice(0,5).map(function(x){return Array.isArray(x)?[amgTxt(x[0],60),amgNum(x[1],2000),amgNum(x[2],200)]:null;}).filter(function(x){return x&&x[0]&&x[1]!=null;});
  return o;}
function amgSanP(p){if(!p||typeof p!=="object"||!(+p.id>0))return null;var d=amgSanD(p.datos);if(!d)return null;
  var r=Array.isArray(p.reac)?p.reac.slice(0,3).map(function(x){return Math.max(0,Math.min(99999,parseInt(x,10)||0));}):[0,0,0];while(r.length<3)r.push(0);
  return {id:+p.id,dia:/^\d{4}-\d{2}-\d{2}$/.test(p.dia)?p.dia:"",t:typeof p.t==="string"?p.t:"",d:d,foto:p.foto===true,mio:p.mio===true,
    alias:amgTxt(p.alias,20),nombre:amgTxt(p.nombre,30)||"Alguien",color:Math.max(0,Math.min(7,parseInt(p.color,10)||0)),reac:r,yo:p.yo===0||p.yo===1||p.yo===2?p.yo:-1};}
function amgSanA(a){if(!a||typeof a!=="object"||typeof a.id!=="string"||!/^[0-9a-f-]{36}$/i.test(a.id))return null;
  return {id:a.id,alias:amgTxt(a.alias,20),nombre:amgTxt(a.nombre,30)||"Alguien",color:Math.max(0,Math.min(7,parseInt(a.color,10)||0)),estado:a.estado==="ok"||a.estado==="enviada"?a.estado:"recibida"};}

/* ---------- lo que se publica: SOLO el entreno ---------- */
function amgDatos(d,o){
  var k=woKey(d),G=GDat(d)[k],dd=dayDoc(d),td=iso(d),x=null,B=getDoc("best",{}),M={};
  try{x=cmpData(k,d);}catch(e){x=null;}
  var ex=[],pr=[],vol=0,ns=0;
  exList(k,d).forEach(function(e){var id=exId(e),rows=(dd.s[id]||[]).filter(rowDone),s=rows.map(function(r){return [+r[0]||0,+r[1]||0];}).filter(function(z){return z[1]>0;});
    if(!s.length)return;var n=String(e.n).split(" (")[0].split(",")[0],c=x&&x.X.filter(function(q){return exId(q.e)===id;})[0];
    s.forEach(function(z){vol+=z[0]*z[1];ns++;});
    var it={n:n,s:o.p?s.map(function(z){return [Math.round(z[0]*10)/10,z[1]];}):s.map(function(z){return [null,z[1]];}),d:"",up:0};
    if(o.p&&c&&c.p&&c.tag&&c.st!=="new"){it.d=c.tag;it.up=c.st==="up"?1:0;}
    ex.push(it);
    if(o.p&&o.r&&B[id]&&B[id].d===td&&c&&c.p)pr.push([n,B[id].kg,B[id].r]);
    var m=typeof musOf==="function"?musOf(e):null;if(m&&m.p)m.p.forEach(function(q){var nm=MUSN[q]||q;M[nm]=(M[nm]||0)+s.length;});});
  var S=sess(d),min=S.st==="off"?null:Math.round(S.ms/60000);
  return {v:1,t:(G&&G.t?String(G.t):"Entreno").slice(0,40),min:o.m&&min&&min<600?min:null,vol:o.p?Math.round(vol):null,ns:ns,
    mus:Object.keys(M).sort(function(a,b){return M[b]-M[a];}).slice(0,3),ex:ex.slice(0,15),pr:pr.slice(0,5)};}

/* ---------- pintar ---------- */
function amgIni(n){var p=String(n||"?").trim().split(/\s+/);return ((p[0]||"?").charAt(0)+(p[1]?p[1].charAt(0):"")).toUpperCase();}
function amgAv(n,c,cls){return '<span class="amgav'+(cls?' '+cls:'')+'" style="background:'+AMG_COL[c||0]+'" aria-hidden="true">'+esc(amgIni(n))+'</span>';}
function amgCuando(t,dia){var x=t?new Date(t):null;if(!x||isNaN(x))return dia||"";
  var hm=x.toLocaleTimeString("es-MX",{hour:"numeric",minute:"2-digit"}),d0=iso(x),df=ddiff(fromIso(d0),TODAY);
  if(df===0)return "Hoy, "+hm;if(df===-1)return "Ayer, "+hm;return DAYS[x.getDay()].n.toLowerCase().slice(0,3)+" "+x.getDate()+" "+MES3[x.getMonth()]+", "+hm;}
function amgLb(v){return v>=10000?(Math.round(v/100)/10)+"k":kgs(v);}
function amgPostHTML(p,prev){var D=p.d,h='<article class="amgp" aria-label="Entreno de '+esc(p.nombre)+'">';
  h+='<header class="amgph">'+amgAv(p.nombre,p.color)+'<div class="amgpw"><b>'+esc(p.nombre)+'</b><small>'+(p.alias?'@'+esc(p.alias)+' · ':'')+esc(prev?"Vista previa":amgCuando(p.t,p.dia))+'</small></div>'+
    (p.mio&&!prev?(AMG.conf==="del"+p.id?'<button type="button" class="btn ghost sm amgwarn" data-amgdel="'+p.id+'">Sí, borrar</button>':'<button type="button" class="btn ghost sm" data-amgdq="'+p.id+'" aria-label="Borrar publicación">Borrar</button>'):'')+'</header>';
  h+='<h4 class="amgpt">'+esc(D.t)+'</h4>';
  if(D.mus.length)h+='<div class="amgmus">'+D.mus.map(function(m){return '<span>'+esc(m)+'</span>';}).join("")+'</div>';
  var st=[];if(D.min)st.push([D.min,"minutos"]);if(D.ns)st.push([D.ns,"series"]);if(D.vol)st.push([amgLb(D.vol),"lb en total"]);
  if(st.length)h+='<div class="amgst">'+st.map(function(s){return '<div><b>'+esc(String(s[0]))+'</b><span>'+s[1]+'</span></div>';}).join("")+'</div>';
  D.pr.forEach(function(r){h+='<div class="amgpr">'+ic("medal")+'<span><b>Récord nuevo</b> · '+esc(r[0])+' '+kgs(r[1])+' lb × '+r[2]+'</span></div>';});
  h+='<ul class="amgex">'+D.ex.map(function(e){var mx=-1,bi=-1;e.s.forEach(function(s,i){var v=s[0]==null?s[1]:s[0]*1000+s[1];if(v>mx){mx=v;bi=i;}});
    return '<li><div class="amgexh"><b>'+esc(e.n)+'</b>'+(e.d?'<span class="'+(e.up?'up':'')+'">'+esc(e.d)+'</span>':'')+'</div><div class="amgsets">'+
      e.s.map(function(s,i){return '<span'+(i===bi&&e.s.length>1?' class="top"':'')+'>'+(s[0]==null?s[1]+' reps':kgs(s[0])+'×'+s[1])+'</span>';}).join("")+'</div></li>';}).join("")+'</ul>';
  if(p.foto){var u=AMG.foto[p.id];h+='<div class="amgft" data-amgft="'+p.id+'">'+(u&&u.indexOf("data:")===0?'<img src="'+u+'" alt="Foto del entreno de '+esc(p.nombre)+'">':'<span class="small muted">'+(u==="x"?'No se pudo cargar la foto':'Cargando foto…')+'</span>')+'</div>';}
  else if(prev&&prev.foto)h+='<div class="amgft amgft0"><span class="small muted">Aquí va tu foto del día</span></div>';
  if(!prev)h+='<div class="amgre" role="group" aria-label="Reacciones">'+AMG_R.map(function(l,i){return '<button type="button" data-amgr="'+p.id+':'+i+'" aria-pressed="'+(p.yo===i)+'">'+l+(p.reac[i]?' <b>'+p.reac[i]+'</b>':'')+'</button>';}).join("")+'</div>';
  return h+'</article>';}
function amgFotos(){AMG.posts.forEach(function(p){if(!p.foto||AMG.foto[p.id])return;AMG.foto[p.id]="…";
  amgRpc("amg_foto",{p_id:p.id}).then(function(b){AMG.foto[p.id]=typeof b==="string"&&/^[A-Za-z0-9+/=\s]+$/.test(b)&&b.length<420000?"data:image/jpeg;base64,"+b.replace(/\s/g,""):"x";},function(){AMG.foto[p.id]="x";})
    .then(function(){var el=document.querySelector('[data-amgft="'+p.id+'"]');if(el&&!$("lb").hidden)el.innerHTML=AMG.foto[p.id]!=="x"?'<img src="'+AMG.foto[p.id]+'" alt="Foto del entreno de '+esc(p.nombre)+'">':'<span class="small muted">No se pudo cargar la foto</span>';});});}

function amgTabs(){var n=AMG.amigos.filter(function(a){return a.estado==="recibida";}).length;
  return '<div class="seg amgtabs" role="tablist">'+[["muro","Muro"],["amigos","Amigos"+(n?' <i class="amgn">'+n+'</i>':'')],["pub","Qué publicas"]].map(function(t){
    return '<button type="button" role="tab" data-amgtab="'+t[0]+'" aria-selected="'+(AMG.tab===t[0])+'" aria-pressed="'+(AMG.tab===t[0])+'">'+t[1]+'</button>';}).join("")+'</div>';}
function amgAltaHTML(){var y=AMG.yo||{},c=+AMG.col||0;
  return '<p>Comparte tus entrenos con tus amigos: ven la rutina que hiciste, tus series y pesos, y la foto si la pones. Solo los ven las personas que tú aceptes.</p>'+
    amgPrivHTML()+
    '<label class="amgf"><span>Tu nombre (puede ser un apodo)</span><input id="amgnm" type="text" maxlength="30" autocomplete="nickname" value="'+esc(y.nombre||"")+'"></label>'+
    '<label class="amgf"><span>Tu usuario, para que te encuentren</span><span class="amgat"><b aria-hidden="true">@</b><input id="amgal" type="text" maxlength="20" autocapitalize="off" autocorrect="off" spellcheck="false" value="'+esc(y.alias||"")+'"></span></label>'+
    '<div class="amgf"><span>Tu color</span><div class="amgcol" role="group" aria-label="Tu color">'+AMG_COL.map(function(x,i){return '<button type="button" data-amgcol="'+i+'" aria-pressed="'+(i===c)+'" aria-label="Color '+(i+1)+'" style="background:'+x+'"></button>';}).join("")+'</div></div>'+
    (typeof lgAbre==="function"?'<p class="small muted">Al entrar, tus amigos verán lo que publiques. <button type="button" class="lnk" data-amglg="p">Lee el aviso de privacidad</button>.</p>':'');}
function amgPrivHTML(){return '<div class="amgpriv"><div><b>Tus amigos ven</b><ul><li>Tu nombre y tu @usuario</li><li>Los entrenos que publiques: rutina, series y pesos</li><li>La foto, solo si la incluyes</li></ul></div>'+
  '<div><b>Nunca se publica</b><ul><li>Peso corporal, medidas y Tanita</li><li>Comidas y dieta</li><li>Horario y clases</li><li>Notas de salud o lesiones</li></ul></div></div>';}
function amgMuroHTML(){var hoy=iso(TODAY),ok=AMG.amigos.filter(function(a){return a.estado==="ok";}),y=AMG.yo;
  var did={};AMG.posts.forEach(function(p){if(p.dia===hoy)did[p.mio?"__yo":p.alias]=1;});
  var h='<div class="amgring">'+[{nombre:y.nombre,color:y.color,k:"__yo",l:"Tú"}].concat(ok.map(function(a){return {nombre:a.nombre,color:a.color,k:a.alias,l:a.nombre.split(" ")[0]};})).slice(0,12).map(function(a){
    var on=!!did[a.k];return '<div class="amgri'+(on?' on':'')+'">'+amgAv(a.nombre,a.color)+'<small>'+esc(a.l)+'</small><span class="sr">'+(on?'entrenó hoy':'no ha publicado hoy')+'</span></div>';}).join("")+
    '<button type="button" class="amgri amgadd" data-amgtab="amigos" aria-label="Agregar amigos"><span class="amgav">'+ic("plus")+'</span><small>Agregar</small></button></div>';
  if(!AMG.posts.length)return h+'<div class="card amgvac"><b>Tu muro está vacío</b><p class="small muted">'+(ok.length?'Cuando tú o tus amigos terminen un entreno y lo publiquen, sale aquí.':'Agrega a tus amigos con su @usuario. Cuando terminen un entreno y lo publiquen, sale aquí.')+'</p></div>';
  h+=AMG.posts.map(function(p){return amgPostHTML(p);}).join("");
  if(!AMG.fin)h+='<button type="button" class="btn ghost amgmas" data-amg="mas">'+(AMG.busy==="mas"?'Cargando…':'Ver más')+'</button>';
  return h;}
function amgAmigosHTML(){var y=AMG.yo,A=AMG.amigos,rec=A.filter(function(a){return a.estado==="recibida";}),env=A.filter(function(a){return a.estado==="enviada";}),ok=A.filter(function(a){return a.estado==="ok";});
  function fila(a,btns){return '<li class="amgfi">'+amgAv(a.nombre,a.color)+'<span><b>'+esc(a.nombre)+'</b><small>@'+esc(a.alias)+'</small></span><span class="amgfb">'+btns+'</span></li>';}
  var h='<div class="card amgbus"><label class="amgf"><span>Busca a alguien por su usuario</span><span class="amgat"><b aria-hidden="true">@</b><input id="amgq" type="text" maxlength="21" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send" placeholder="usuario"></span></label>'+
    '<button type="button" class="btn pri" data-amg="sol"'+(AMG.busy==="sol"?' disabled':'')+'>Enviar solicitud</button>'+
    (AMG.msg?'<p class="small amgmsg" role="status">'+esc(AMG.msg)+'</p>':'')+
    '<p class="small muted">Tu usuario es <b>@'+esc(y.alias)+'</b>. <button type="button" class="lnk" data-amg="compartir">Pásaselo a tus amigos</button></p></div>';
  if(rec.length)h+='<h4 class="amgh">Solicitudes ('+rec.length+')</h4><ul class="card amgl">'+rec.map(function(a){return fila(a,'<button type="button" class="btn pri sm" data-amgsi="'+a.id+'">Aceptar</button><button type="button" class="btn ghost sm" data-amgno="'+a.id+'">No</button>');}).join("")+'</ul>';
  h+='<h4 class="amgh">Amigos ('+ok.length+')</h4>'+(ok.length?'<ul class="card amgl">'+ok.map(function(a){var c=AMG.conf==="q"+a.id;
    return fila(a,c?'<button type="button" class="btn ghost sm amgwarn" data-amgq="'+a.id+'">Sí, quitar</button>':'<button type="button" class="btn ghost sm" data-amgqq="'+a.id+'">Quitar</button>');}).join("")+'</ul><p class="small muted">Si quitas a alguien, deja de ver tus entrenos y tú los suyos. No le llega aviso.</p>':'<p class="small muted">Todavía no tienes amigos aquí.</p>');
  if(env.length)h+='<h4 class="amgh">Enviadas</h4><ul class="card amgl">'+env.map(function(a){return fila(a,'<button type="button" class="btn ghost sm" data-amgq="'+a.id+'">Cancelar</button>');}).join("")+'</ul>';
  return h;}
function amgPubHTML(){var c=amgCfg(),y=AMG.yo,col=AMG.col==null?y.color:+AMG.col;
  function sw(k,t,s,on){return '<button type="button" class="avcat" data-amgc="'+k+'" aria-pressed="'+on+'"><span class="sw" aria-hidden="true"><i></i></span><span><b>'+t+'</b><small>'+s+'</small></span></button>';}
  return '<p class="small muted">Solo tus amigos lo ven. La foto te la pregunto cada vez que publicas.</p><div class="avcats">'+
    sw("p","Mostrar pesos y reps","Apagado: solo ejercicios y reps",c.p)+sw("r","Mostrar récords nuevos","Por ejemplo, press de banca 155 lb × 6",c.r)+sw("m","Mostrar minutos de la sesión","Lo que marcó el cronómetro",c.m)+'</div>'+
    amgPrivHTML()+
    '<h4 class="amgh">Tu perfil</h4><div class="card amgedit"><label class="amgf"><span>Nombre</span><input id="amgnm" type="text" maxlength="30" value="'+esc(y.nombre)+'"></label>'+
    '<label class="amgf"><span>Usuario</span><span class="amgat"><b aria-hidden="true">@</b><input id="amgal" type="text" maxlength="20" autocapitalize="off" autocorrect="off" spellcheck="false" value="'+esc(y.alias)+'"></span></label>'+
    '<div class="amgcol" role="group" aria-label="Tu color">'+AMG_COL.map(function(x,i){return '<button type="button" data-amgcol="'+i+'" aria-pressed="'+(i===col)+'" aria-label="Color '+(i+1)+'" style="background:'+x+'"></button>';}).join("")+'</div>'+
    '<button type="button" class="btn ghost" data-amg="alta">Guardar perfil</button></div>'+
    (AMG.conf==="salir"?'<button type="button" class="btn amgwarn amgsal" data-amg="salir">Sí, salir y borrar todo lo mío</button><p class="small muted">Se borran tu perfil, tus amigos, tus publicaciones con sus fotos y tus reacciones. No se puede deshacer.</p>':
      '<button type="button" class="btn ghost amgwarn amgsal" data-amg="salirq">Salir de Amigos y borrar lo mío</button>');}
function amgPinta(){var box=$("lbbox"),sc=box.scrollTop;
  var h='<div class="h"><h3 id="lbt">Amigos</h3><button class="x" type="button" data-close aria-label="Cerrar">'+ic("x")+'</button></div><div class="amg">';
  if(!amgOn())h+='<p class="small muted">Amigos funciona en la app del celular con internet.</p>';
  else if(!AMG.ok)h+=AMG.err?'<p class="small amgmsg">'+esc(AMG.err)+'</p><button type="button" class="btn ghost" data-amg="otra">Intentar otra vez</button>':'<p class="small muted">Cargando…</p>';
  else if(!AMG.yo)h+=amgAltaHTML()+(AMG.err?'<p class="small amgmsg" role="alert">'+esc(AMG.err)+'</p>':'')+'<button type="button" class="btn pri" data-amg="alta"'+(AMG.busy?' disabled':'')+'>'+(AMG.busy==="alta"?'Entrando…':'Entrar a Amigos')+'</button>';
  else{h+=amgTabs()+(AMG.err?'<p class="small amgmsg" role="alert">'+esc(AMG.err)+'</p>':'');
    h+=AMG.tab==="amigos"?amgAmigosHTML():AMG.tab==="pub"?amgPubHTML():amgMuroHTML();}
  box.innerHTML=h+'</div>';box.scrollTop=sc;
  if(AMG.yo&&AMG.tab==="muro")amgFotos();}
function amgEnLB(){return !$("lb").hidden&&!!$("lbbox").querySelector(".amg:not(.amgpubs)");}

/* ---------- cargar y acciones ---------- */
function amgCarga(){var n=++AMG.carga;AMG.err="";
  return amgRpc("amg_yo",{}).then(function(y){if(n!==AMG.carga)return;
    AMG.yo=y&&typeof y.alias==="string"?{alias:amgTxt(y.alias,20),nombre:amgTxt(y.nombre,30),color:Math.max(0,Math.min(7,parseInt(y.color,10)||0)),pend:+y.pend||0}:null;
    amgLSet("yo",AMG.yo);AMG.ok=true;if(!AMG.yo)return;
    return Promise.all([amgRpc("amg_muro",{p_antes:null,p_n:10}),amgRpc("amg_lista",{})]).then(function(r){if(n!==AMG.carga)return;
      AMG.posts=(Array.isArray(r[0])?r[0]:[]).map(amgSanP).filter(Boolean);AMG.fin=AMG.posts.length<10;
      AMG.amigos=(Array.isArray(r[1])?r[1]:[]).map(amgSanA).filter(Boolean);});})
  .catch(function(e){if(n===AMG.carga)AMG.err=amgErr(e);})
  .then(function(){if(n===AMG.carga&&amgEnLB())amgPinta();if(typeof view!=="undefined"&&view==="mas"&&typeof renderMas==="function")renderMas();});}
function amgAbrir(tab){AMG.tab=tab||"muro";AMG.msg="";AMG.conf="";AMG.col=null;var y=amgYoLocal();if(y&&!AMG.yo){AMG.yo=y;}
  lbFrom=document.activeElement;amgPinta();$("lb").hidden=false;var x=$("lbbox").querySelector("[data-close]");if(x)x.focus();if(amgOn())amgCarga();}
function amgHaz(p,okMsg,tab){AMG.err="";return p.then(function(r){if(okMsg)toast(okMsg);return r;},function(e){AMG.err=amgErr(e);if(amgEnLB())amgPinta();throw e;});}
function amgAlta(){var nm=($("amgnm")||{}).value||"",al=String(($("amgal")||{}).value||"").trim().replace(/^@/,"").toLowerCase(),c=AMG.col==null?(AMG.yo?AMG.yo.color:0):+AMG.col;
  if(!/^[a-z0-9_.]{3,20}$/.test(al)){AMG.err=AMG_E.alias;amgPinta();return;}
  if(!nm.trim()||/[<>"'`\\]/.test(nm)){AMG.err=AMG_E.nombre;amgPinta();return;}
  var nuevo=!AMG.yo;AMG.busy="alta";amgPinta();
  amgHaz(amgRpc("amg_guardar_perfil",{p_alias:al,p_nombre:nm.trim(),p_color:c}),nuevo?"Ya estás en Amigos":"Perfil guardado").then(function(){AMG.busy="";AMG.col=null;if(nuevo)AMG.tab="amigos";return amgCarga();},function(){AMG.busy="";amgPinta();});}
function amgSolicitar(){var q=String(($("amgq")||{}).value||"").trim().replace(/^@/,"").toLowerCase();if(!q)return;
  if(!/^[a-z0-9_.]{3,20}$/.test(q)){AMG.msg="Ese usuario no existe. Revisa cómo se escribe.";amgPinta();return;}
  AMG.busy="sol";AMG.msg="";amgPinta();
  amgRpc("amg_solicitar",{p_alias:q}).then(function(r){AMG.msg={enviada:"Listo: le mandaste solicitud a @"+q+".",ok:"Ahora tú y @"+q+" son amigos.",ya:"Ya son amigos.",tu:"Ese eres tú.","no-existe":"Nadie usa @"+q+". Revisa cómo se escribe.",limite:"Tienes muchas solicitudes sin contestar. Espera a que te acepten."}[r]||AMG_E.red;
    return r==="ok"||r==="enviada"?amgCarga():null;},function(e){AMG.msg=amgErr(e);}).then(function(){AMG.busy="";if(amgEnLB())amgPinta();});}
function amgCompartir(){var t="Agrégame en Plan de Volumen, en Más → Amigos: @"+(AMG.yo?AMG.yo.alias:"");
  if(navigator.share)navigator.share({text:t}).catch(function(){});else if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){toast("Copiado");},function(){toast(t);});else toast(t);}
function amgReac(id,r){var p=AMG.posts.filter(function(x){return x.id===id;})[0];if(!p)return;var nr=p.yo===r?-1:r;
  if(p.yo>=0)p.reac[p.yo]=Math.max(0,p.reac[p.yo]-1);if(nr>=0)p.reac[nr]++;var was=p.yo;p.yo=nr;amgPinta();if(nr>=0&&typeof sfx==="function")sfx("comida");
  amgRpc("amg_marcar",{p_post:id,p_r:nr}).catch(function(e){if(nr>=0)p.reac[nr]--;if(was>=0)p.reac[was]++;p.yo=was;AMG.err=amgErr(e);if(amgEnLB())amgPinta();});}

/* ---------- publicar al terminar ---------- */
function amgCardHTML(wd){if(!amgOn())return "";var d=iso(wd),y=amgYoLocal();
  if(!y){if(amgLS("no",0))return "";return '<div class="card amgcard"><div><b>Comparte tus entrenos con tus amigos</b><span class="small muted">Ven tu rutina, tus pesos y tu foto. Solo las personas que aceptes.</span></div><div class="gbtns"><button type="button" class="btn ghost sm" data-amg="abrir">Conocer Amigos</button><button type="button" class="btn ghost sm" data-amg="nopub">Ahora no</button></div></div>';}
  if(ddiff(wd,TODAY)<-7)return "";
  var P=amgLS("pub",{}),id=P[d];
  if(id>0)return '<div class="card amgcard"><div><b>Publicado en tu muro</b><span class="small muted">Tus amigos ya lo pueden ver.</span></div><div class="gbtns"><button type="button" class="btn ghost sm" data-amg="abrir">Ver muro</button><button type="button" class="btn ghost sm" data-amgpub="'+d+'">Volver a publicar</button></div></div>';
  return '<div class="card amgcard"><div><b>¿Lo compartes con tus amigos?</b><span class="small muted">Tu rutina y tus series'+(FT.has&&FT.has[d]?', y tu foto si quieres':'')+'.</span></div><button type="button" class="btn pri sm" data-amgpub="'+d+'">Publicar…</button></div>';}
function amgPubAbrir(d){var c=amgCfg();AMG.pub={d:d,foto:!!(FT.has&&FT.has[d]),hayFoto:!!(FT.has&&FT.has[d]),p:c.p,busy:false,err:""};lbFrom=document.activeElement;amgPubPinta();$("lb").hidden=false;var x=$("lbbox").querySelector("[data-close]");if(x)x.focus();}
function amgPubPinta(){var P=AMG.pub,c=amgCfg(),y=amgYoLocal()||{nombre:"Tú",color:0,alias:""},o={p:P.p,r:c.r&&P.p,m:c.m};
  var D=amgSanD(amgDatos(fromIso(P.d),o)),pv={id:1,d:D,nombre:y.nombre,alias:y.alias,color:y.color,foto:false,mio:true,reac:[0,0,0],yo:-1};
  function sw(k,t,s,on){return '<button type="button" class="avcat" data-amgpo="'+k+'" aria-pressed="'+on+'"><span class="sw" aria-hidden="true"><i></i></span><span><b>'+t+'</b><small>'+s+'</small></span></button>';}
  $("lbbox").innerHTML='<div class="h"><h3 id="lbt">Publicar tu entreno</h3><button class="x" type="button" data-close aria-label="Cerrar">'+ic("x")+'</button></div><div class="amg amgpubs">'+
    amgPostHTML(pv,{foto:P.foto})+'<div class="avcats">'+(P.hayFoto?sw("foto","Incluir la foto","Solo la ven tus amigos",P.foto):'')+sw("p","Mostrar pesos y reps","Apagado: solo ejercicios y reps",P.p)+'</div>'+
    (P.err?'<p class="small amgmsg" role="alert">'+esc(P.err)+'</p>':'')+
    '<div class="gbtns"><button type="button" class="btn pri" data-amg="publicar"'+(P.busy?' disabled':'')+'>'+(P.busy?'Publicando…':'Publicar')+'</button><button type="button" class="btn ghost" data-close>Hoy no</button></div>'+
    '<p class="small muted">Puedes borrarla después desde tu muro.</p></div>';}
/* la foto del día ya viene chica (ftShrink); si pasa de 280 KB se vuelve a achicar */
function amgB64(u8){var s="",i,n=0x8000;for(i=0;i<u8.length;i+=n)s+=String.fromCharCode.apply(null,u8.subarray(i,i+n));return btoa(s);}
function amgFotoDe(d){return ftBytes(d).then(function(b){if(!b)return null;var u8=b instanceof Uint8Array?b:new Uint8Array(b.buffer||b);if(!ftIsJpg(u8))return null;
  if(u8.length<=286720)return amgB64(u8);
  return ftShrink(new Blob([u8],{type:"image/jpeg"})).then(function(x){var y=x instanceof Uint8Array?x:new Uint8Array(x.buffer||x);return y.length<=286720&&ftIsJpg(y)?amgB64(y):null;});});}
function amgPublicar(){var P=AMG.pub;if(!P||P.busy)return;var c=amgCfg(),o={p:P.p,r:c.r&&P.p,m:c.m},datos=amgDatos(fromIso(P.d),o);
  if(!datos.ex.length){P.err="Marca al menos una serie para publicar.";amgPubPinta();return;}
  P.busy=true;P.err="";amgPubPinta();
  (P.foto?amgFotoDe(P.d).catch(function(){return null;}):Promise.resolve(null)).then(function(f){
    if(P.foto&&!f)throw new Error("foto");
    return amgRpc("amg_publicar",{p_dia:P.d,p_datos:datos,p_foto:f});})
  .then(function(id){var M=amgLS("pub",{});Object.keys(M).forEach(function(k){if(ddiff(fromIso(k),TODAY)<-30)delete M[k];});M[P.d]=+id||1;amgLSet("pub",M);
    AMG.pub=null;closeLB();toast("Publicado para tus amigos");if(typeof sfx==="function")sfx("logro");if(typeof updWoStats==="function")updWoStats();},
    function(e){P.busy=false;P.err=amgErr(e);if(!$("lb").hidden)amgPubPinta();});}

/* ---------- eventos ---------- */
(function(){if(typeof document==="undefined")return;
  if(typeof ICON!=="undefined"){ICON.users='<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>';if(!ICON.plus)ICON.plus='<path d="M12 5v14M5 12h14"/>';}
  document.addEventListener("click",function(e){var t=e.target,b;if(!t.closest)return;
    b=t.closest("[data-amgpub]");if(b){amgPubAbrir(b.dataset.amgpub);return;}
    b=t.closest("[data-amg]");if(!b)return;var a=b.dataset.amg;
    if(a==="abrir"){amgAbrir("muro");return;}
    if(a==="nopub"){amgLSet("no",1);if(typeof updWoStats==="function")updWoStats();return;}
    if(a==="publicar"){amgPublicar();return;}
    if(!amgEnLB())return;
    if(a==="otra"){AMG.ok=false;AMG.err="";amgPinta();amgCarga();return;}
    if(a==="alta"){amgAlta();return;}
    if(a==="sol"){amgSolicitar();return;}
    if(a==="compartir"){amgCompartir();return;}
    if(a==="mas"){if(AMG.busy)return;var last=AMG.posts[AMG.posts.length-1];if(!last)return;AMG.busy="mas";amgPinta();
      amgRpc("amg_muro",{p_antes:last.t,p_n:10}).then(function(r){var L=(Array.isArray(r)?r:[]).map(amgSanP).filter(Boolean);AMG.posts=AMG.posts.concat(L);AMG.fin=L.length<10;},function(e){AMG.err=amgErr(e);})
        .then(function(){AMG.busy="";if(amgEnLB())amgPinta();});return;}
    if(a==="salirq"){AMG.conf="salir";amgPinta();return;}
    if(a==="salir"){amgHaz(amgRpc("amg_salir",{}),"Saliste de Amigos").then(function(){AMG.yo=null;AMG.posts=[];AMG.amigos=[];AMG.conf="";AMG.tab="muro";amgLSet("yo",null);amgLSet("pub",null);amgPinta();if(typeof renderMas==="function"&&view==="mas")renderMas();},function(){});return;}});
  var lb=$("lb");if(!lb)return;
  lb.addEventListener("click",function(e){var t=e.target,b;if(!t.closest)return;
    if(AMG.pub&&$("lbbox").querySelector(".amgpubs")){b=t.closest("[data-amgpo]");if(b){var k=b.dataset.amgpo;AMG.pub[k]=!AMG.pub[k];amgPubPinta();}return;}
    if(!amgEnLB())return;
    if((b=t.closest("[data-amgtab]"))){AMG.tab=b.dataset.amgtab;AMG.msg="";AMG.conf="";AMG.err="";amgPinta();var lbb=$("lbbox");if(lbb)lbb.scrollTop=0;if(AMG.tab!=="pub")amgCarga();return;}
    if((b=t.closest("[data-amgcol]"))){AMG.col=+b.dataset.amgcol;[].forEach.call($("lbbox").querySelectorAll("[data-amgcol]"),function(x){x.setAttribute("aria-pressed",String(+x.dataset.amgcol===AMG.col));});return;}
    if((b=t.closest("[data-amgr]"))){var q=b.dataset.amgr.split(":");amgReac(+q[0],+q[1]);return;}
    if((b=t.closest("[data-amgc]"))){var C=amgLS("cfg",{}),c=amgCfg(),kk=b.dataset.amgc;C[kk]=c[kk]?0:1;amgLSet("cfg",C);amgPinta();return;}
    if((b=t.closest("[data-amgdq]"))){AMG.conf="del"+b.dataset.amgdq;amgPinta();return;}
    if((b=t.closest("[data-amgdel]"))){var id=+b.dataset.amgdel;amgHaz(amgRpc("amg_borrar_post",{p_id:id}),"Publicación borrada").then(function(){var p=AMG.posts.filter(function(x){return x.id===id;})[0];
        AMG.posts=AMG.posts.filter(function(x){return x.id!==id;});AMG.conf="";if(p&&p.dia){var M=amgLS("pub",{});delete M[p.dia];amgLSet("pub",M);}amgPinta();},function(){});return;}
    if((b=t.closest("[data-amgsi]"))){amgHaz(amgRpc("amg_responder",{p_otro:b.dataset.amgsi,p_si:true}),"Ahora son amigos").then(amgCarga,function(){});return;}
    if((b=t.closest("[data-amgno]"))){amgHaz(amgRpc("amg_responder",{p_otro:b.dataset.amgno,p_si:false}),"").then(amgCarga,function(){});return;}
    if((b=t.closest("[data-amgqq]"))){AMG.conf="q"+b.dataset.amgqq;amgPinta();return;}
    if((b=t.closest("[data-amgq]"))){AMG.conf="";amgHaz(amgRpc("amg_quitar",{p_otro:b.dataset.amgq}),"Listo").then(amgCarga,function(){});return;}
    if((b=t.closest("[data-amglg]"))){if(typeof lgAbre==="function")lgAbre(b.dataset.amglg);return;}});
  lb.addEventListener("keydown",function(e){if(e.key==="Enter"&&e.target&&e.target.id==="amgq"){e.preventDefault();amgSolicitar();}});
})();
if(typeof module!=="undefined")module.exports={amgSanD:amgSanD,amgSanP:amgSanP,amgSanA:amgSanA};
