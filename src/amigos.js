/* ===== Amigos: red social dentro de la app.
   18 dic 2026 (Marcos): "como Facebook, que solo tus amigos lo pueden ver, pero que pueda agregar y eliminar amigos";
   "que se pueda ver la foto que subieron de su rutina al final". Después: "amigos debe de ser una pestaña completa abajo",
   "como si fuera instagram": ver lo que tú subiste, me gusta y reacciones, copiar la rutina, historias que se puedan ver otra
   vez y reaccionar.
   - Pestaña Amigos (barra de abajo, #v-amigos, R.amigos): Muro (historias arriba + publicaciones), Perfil (el mío o el de un
     amigo: cuadrícula de publicaciones; el mío: editar perfil, qué publicas, rutinas copiadas, salir) y Amigos (buscar por
     @usuario, solicitudes, quitar). La primera vez: nombre, @usuario y color.
   - Publicación: foto (doble toque = me gusta), me gusta y reacciones (0 Me gusta, 1 ¡Bien!, 2 ¡Vamos!, 3 Fuerte), "Copiar
     rutina" (la guarda en este equipo como rutina "cp1…cp9", que se registra en GD y se puede entrenar hoy con setRK).
   - Historias (24 h): foto con texto corto opcional; visor a pantalla completa (#amgsv) con barras, toques izquierda/derecha,
     me gusta y reacciones; en las mías, quién la vio y cómo reaccionó. Se pueden volver a ver mientras duran.
   - Al terminar el entreno (Entreno → "Entreno completo") sale amgCardHTML() → hoja de publicar (#lb).
   - Nube: supabase/sql/amigos.sql + amigos2.sql (tablas cerradas con RLS; solo funciones amg_* con la sesión anónima de
     niaToken por /rest/v1/rpc). Solo en la PWA y con NUBE lleno.
   - Qué sube: lo que la persona publica (rutina, ejercicios, series y su formato; si quiere: pesos, récords, minutos), la foto
     si la incluye y sus historias. NUNCA peso corporal, medidas, Tanita, comida, horario ni salud: amgDatos() no los lee.
   - Este equipo guarda: pvmamg:yo, pvmamg:cfg, pvmamg:pub, pvmamg:no y pvmamg:rut (rutinas copiadas). No se sincronizan.
   - Copia de lo último que se vio (para abrir al momento) y foto de perfil: amigos-foto.js.
   - Bloquear y reportar: amigos-seguro.js + amigos4.sql.
   - Lo que llega de la nube se limpia con amgSanD/amgSanP/amgSanA/amgSanH y se pinta con esc(). Sin comentarios ni chat. ===== */
var AMG={xo:{},yo:null,ok:false,tab:"muro",posts:[],fin:false,amigos:[],busy:"",err:"",msg:"",foto:{},conf:"",col:null,pub:null,carga:0,t0:0,
  ver:null,fi:null,pp:[],pfin:true,edit:false,hist:[],hf:{},sv:null,abre:{},lbp:null,hn:null,tap:{},pc:{},fk:{},leida:false,pdt:false};
var AMG_COL=["#6B93FF","#F5A524","#3DDC97","#B597E0","#EE85AD","#F07468","#62C276","#7DA9EC"];
var AMG_R=["Me gusta","¡Bien!","¡Vamos!","Fuerte"];
var AMG_E={sesion:"No se pudo abrir la sesión. Intenta más tarde.",captcha:"No se pudo comprobar que eres una persona. Revisa tu conexión e intenta otra vez.",
  ocupado:"Ese usuario ya lo tiene alguien más. Prueba otro.",alias:"El usuario lleva de 3 a 20 caracteres: letras sin acentos, números, punto o guion bajo.",
  nombre:"Escribe un nombre de hasta 30 letras, sin comillas ni < >.",perfil:"Primero entra a Amigos.",dia:"Solo puedes publicar entrenos de la última semana.",
  datos:"El entreno es muy largo para publicarlo.",foto:"La foto no se pudo subir. Prueba con otra.",post:"Eso ya no está.",texto:"El texto va sin < > y hasta 80 letras.",
  muchos:"Vas muy rápido. Espera unos segundos e intenta otra vez.",espacio:"Ya no caben más fotos por ahora. Publica sin foto o intenta otro día.",
  limite:"Ya subiste 10 historias hoy. Espera a que se borren las de ayer.",
  bloqueaste:"Bloqueaste a esa persona. Desbloquéala abajo para mandarle solicitud.",noexiste:"Ese usuario no existe. Revisa cómo se escribe.",insiste:"Ya lo hiciste varias veces. Espera unos días e intenta otra vez.",red:"Sin conexión con el servidor. Intenta más tarde."};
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
function amgErr(e){var m=e&&e.message;return (AMG_E[m]||AMG_E.red)+(m==="captcha"&&typeof TS_ERR!=="undefined"&&TS_ERR?" (código "+TS_ERR+")":"");}

/* ---------- limpiar lo que llega ---------- */
function amgTxt(v,n){return typeof v==="string"?v.replace(/[\u0000-\u001f<>]/g,"").slice(0,n):"";}
function amgNum(v,mx){v=+v;return isFinite(v)&&v>=0&&v<=mx?Math.round(v*10)/10:null;}
function amgSanD(d){if(!d||typeof d!=="object")return null;
  var o={t:amgTxt(d.t,40)||"Entreno",min:amgNum(d.min,600),vol:amgNum(d.vol,500000),ns:amgNum(d.ns,200),mus:[],ex:[],pr:[]};
  if(Array.isArray(d.mus))o.mus=d.mus.slice(0,4).map(function(x){return amgTxt(x,24);}).filter(Boolean);
  if(Array.isArray(d.ex))o.ex=d.ex.slice(0,15).map(function(e){if(!e||typeof e!=="object")return null;
    var s=Array.isArray(e.s)?e.s.slice(0,10).map(function(x){return Array.isArray(x)?[x[0]==null?null:amgNum(x[0],2000),amgNum(x[1],200)]:null;}).filter(function(x){return x&&x[1]!=null;}):[];
    var it={n:amgTxt(e.n,60),s:s,d:amgTxt(e.d,12),up:e.up===1?1:0};
    if(typeof e.sr==="string"&&/^\d{1,2} × \d{1,3}(–\d{1,3})?$/.test(e.sr))it.sr=e.sr;
    if(typeof e.rs==="string")it.rs=amgTxt(e.rs,20);
    if(typeof e.id==="string"&&/^[a-z0-9-]{3,48}$/.test(e.id))it.id=e.id;
    if(typeof e.fx==="string"&&/^[A-Za-z0-9_-]{1,80}$/.test(e.fx))it.fx=e.fx;
    return it;}).filter(function(e){return e&&e.n;});
  if(Array.isArray(d.pr))o.pr=d.pr.slice(0,5).map(function(x){return Array.isArray(x)?[amgTxt(x[0],60),amgNum(x[1],2000),amgNum(x[2],200)]:null;}).filter(function(x){return x&&x[0]&&x[1]!=null;});
  if(typeof d.con==="string"&&/^[a-z0-9_.]{3,20}$/.test(d.con))o.con=d.con;
  return o;}
function amgSanP(p){if(!p||typeof p!=="object"||!(+p.id>0))return null;var d=amgSanD(p.datos);if(!d)return null;
  var r=Array.isArray(p.reac)?p.reac.slice(0,4).map(function(x){return Math.max(0,Math.min(99999,parseInt(x,10)||0));}):[0,0,0,0];while(r.length<4)r.push(0);
  return {id:+p.id,dia:/^\d{4}-\d{2}-\d{2}$/.test(p.dia)?p.dia:"",t:typeof p.t==="string"?p.t:"",d:d,foto:p.foto===true,mio:p.mio===true,
    alias:amgTxt(p.alias,20),nombre:amgTxt(p.nombre,30)||"Alguien",color:Math.max(0,Math.min(7,parseInt(p.color,10)||0)),reac:r,yo:p.yo===0||p.yo===1||p.yo===2||p.yo===3?p.yo:-1};}
function amgSanA(a){if(!a||typeof a!=="object"||typeof a.id!=="string"||!/^[0-9a-f-]{36}$/i.test(a.id))return null;
  return {id:a.id,alias:amgTxt(a.alias,20),nombre:amgTxt(a.nombre,30)||"Alguien",color:Math.max(0,Math.min(7,parseInt(a.color,10)||0)),estado:a.estado==="ok"||a.estado==="enviada"?a.estado:"recibida"};}
function amgSanH(g){if(!g||typeof g!=="object"||!Array.isArray(g.items))return null;
  var it=g.items.slice(0,10).map(function(x){if(!x||!(+x.id>0))return null;return {id:+x.id,t:typeof x.t==="string"?x.t:"",texto:amgTxt(x.texto,80),visto:x.visto===true,
    yo:x.yo===0||x.yo===1||x.yo===2||x.yo===3?x.yo:-1,vistas:x.vistas==null?null:Math.max(0,parseInt(x.vistas,10)||0)};}).filter(Boolean);
  if(!it.length)return null;
  return {alias:amgTxt(g.alias,20),nombre:amgTxt(g.nombre,30)||"Alguien",color:Math.max(0,Math.min(7,parseInt(g.color,10)||0)),mio:g.mio===true,items:it};}
function amgSanF(f){if(!f||typeof f!=="object"||typeof f.alias!=="string")return null;
  return {alias:amgTxt(f.alias,20),nombre:amgTxt(f.nombre,30)||"Alguien",color:Math.max(0,Math.min(7,parseInt(f.color,10)||0)),yo:f.yo===true,posts:Math.max(0,parseInt(f.posts,10)||0),amigos:Math.max(0,parseInt(f.amigos,10)||0)};}
/* mientras llega el perfil se enseña lo que ya se sabe de esa persona (posts/amigos en null = todavía no se sabe) */
function amgPerfYa(al){var c=AMG.pc[al],y=AMG.yo;if(c){AMG.fi=c.fi;AMG.pp=c.pp;AMG.pfin=c.pfin;return;}
  var q=y&&al===y.alias?y:AMG.amigos.filter(function(a){return a.alias===al;})[0]||AMG.posts.filter(function(p){return p.alias===al;})[0];
  AMG.fi=q?{alias:al,nombre:q.nombre,color:q.color,yo:q===y,posts:null,amigos:q===y?AMG.amigos.filter(function(a){return a.estado==="ok";}).length:null}:null;
  AMG.pp=AMG.posts.filter(function(p){return p.alias===al;});AMG.pfin=true;}

/* ---------- lo que se publica: SOLO el entreno ---------- */
function amgDatos(d,o){
  var k=woKey(d),G=GDat(d)[k],dd=dayDoc(d),td=iso(d),x=null,B=getDoc("best",{}),M={};
  try{x=cmpData(k,d);}catch(e){x=null;}
  var ex=[],pr=[],vol=0,ns=0;
  exList(k,d).forEach(function(e){var id=exId(e),rows=(dd.s[id]||[]).filter(rowDone),s=rows.map(function(r){return asSet(id,r);}).filter(function(z){return z[1]>0;}),as=ASX[id]===1;   /* asistidas: se publican solo las reps (la nube no acepta pesos negativos) */
    if(!s.length)return;var n=String(e.n).split(" (")[0].split(",")[0],c=x&&x.X.filter(function(q){return exId(q.e)===id;})[0];
    s.forEach(function(z){vol+=asCarga(id,z)*z[1];ns++;});
    var it={n:n,s:o.p&&!as?s.map(function(z){return [Math.round(z[0]*10)/10,z[1]];}):s.map(function(z){return [null,z[1]];}),d:"",up:0};
    if(/^\d{1,2} × \d{1,3}(–\d{1,3})?$/.test(e.sr||""))it.sr=e.sr;if(typeof e.rest==="string")it.rs=e.rest.slice(0,20);
    if(e.id&&/^[a-z0-9-]{3,48}$/.test(e.id))it.id=e.id;if(e.fx&&/^[A-Za-z0-9_-]{1,80}$/.test(e.fx))it.fx=e.fx;
    if(o.p&&c&&c.p&&c.tag&&c.st!=="new"){it.d=c.tag;it.up=c.st==="up"?1:0;}
    ex.push(it);
    if(o.p&&o.r&&!as&&B[id]&&B[id].d===td&&c&&c.p)pr.push([n,B[id].kg,B[id].r]);
    var m=typeof musOf==="function"?musOf(e):null;if(m&&m.p)m.p.forEach(function(q){var nm=MUSN[q]||q;M[nm]=(M[nm]||0)+s.length;});});
  var S=sess(d),min=S.st==="off"?null:Math.round(S.ms/60000);
  return {v:1,t:(G&&G.t?String(G.t):"Entreno").slice(0,40),min:o.m&&min&&min<600?min:null,vol:o.p?Math.round(vol):null,ns:ns,
    mus:Object.keys(M).sort(function(a,b){return M[b]-M[a];}).slice(0,3),ex:ex.slice(0,15),pr:pr.slice(0,5),con:AMG.con&&td===iso(TODAY)&&/^[a-z0-9_.]{3,20}$/.test(AMG.con)?AMG.con:undefined};}

/* ---------- rutinas copiadas: se guardan en este equipo y se registran como rutina "cpN" ---------- */
function amgRuts(){var L=amgLS("rut",[]);return Array.isArray(L)?L.filter(function(r){return r&&/^cp[1-9]$/.test(r.k)&&Array.isArray(r.ex)&&r.ex.length;}).slice(0,9):[];}
function amgRutDia(r){var ex=r.ex.map(function(e){return typeof rutEx==="function"?rutEx(e):e;}).filter(Boolean);if(!ex.length)return null;
  var ns=ex.reduce(function(a,e){return a+nsets(e.sr);},0);
  return {id:r.k,eyebrow:"De "+amgTxt(r.de,30),t:amgTxt(r.t,40)||"Rutina copiada",tm:ns+" series",notes:[],ex:ex,cp:1};}
function amgRutReg(){var objs=[];function add(o){if(o&&typeof o==="object"&&objs.indexOf(o)<0)objs.push(o);}
  try{add(GD);add(GD0);add(GD9);add(GD14);if(typeof GDR!=="undefined")add(GDR);if(typeof RVS!=="undefined")RVS.forEach(function(v){add(v&&v.G);});}catch(e){}
  var L=amgRuts().map(function(r){return [r.k,amgRutDia(r)];}).filter(function(x){return x[1];});
  objs.forEach(function(G){Object.keys(G).forEach(function(k){if(/^cp[1-9]$/.test(k))delete G[k];});L.forEach(function(x){G[x[0]]=JSON.parse(JSON.stringify(x[1]));});});}
/* "Quitar" la oculta (x:1) pero la deja registrada, para que los días que la entrenaste sigan mostrando sus ejercicios.
   Hay 9 lugares; si están llenos se reusa la oculta más vieja. */
function amgCopia(p){var L=amgRuts(),used={};L.forEach(function(r){used[r.k]=1;});
  var k=null;for(var i=1;i<=9;i++)if(!used["cp"+i]){k="cp"+i;break;}
  if(!k){var old=L.filter(function(r){return r.x;})[0];if(!old)return "lleno";k=old.k;L=L.filter(function(r){return r!==old;});}
  var ex=p.d.ex.map(function(e){var reps=e.s.map(function(s){return s[1];}),n=Math.max(1,Math.min(10,e.s.length)),lo=Math.min.apply(null,reps),hi=Math.max.apply(null,reps);
    var o={n:e.n,sr:e.sr||(n+" × "+(lo===hi?lo:lo+"–"+hi)),rest:e.rs||"90 s",note:""};
    if(e.id)o.id=e.id;if(e.fx)o.fx=e.fx;
    if(!o.fx&&!o.id&&typeof EJX!=="undefined"){var q=slug(e.n);EJX.some(function(z){if(slug(z.n)===q){o.id=z.id;if(z.fx)o.fx=z.fx;return true;}return false;});}
    return o;}).filter(function(e){return /^\d{1,2} × \d/.test(e.sr);});
  if(!ex.length)return null;
  var r={k:k,t:p.d.t,de:p.nombre,alias:p.alias,ex:ex,f:iso(TODAY)};L.push(r);amgLSet("rut",L);amgRutReg();return r;}
function amgRutVis(){return amgRuts().filter(function(r){return !r.x;});}
function amgRutQuita(k){var L=amgRuts();L.forEach(function(r){if(r.k===k)r.x=1;});amgLSet("rut",L);
  try{if(dayRK(TODAY)===k)setRK(TODAY,KEYS[TODAY.getDay()]);if(wsel===k)wsel=defWsel(TODAY);}catch(e){}amgRutReg();}
function amgEntrenar(k){amgRutReg();if(!GD[k])return;setRK(TODAY,k);wsel=k;wtoday=false;wfor=null;if(!$("lb").hidden)closeLB();show("entreno");toast("Hoy entrenas "+GD[k].t.toLowerCase());}

/* ---------- pintar ---------- */
function amgIni(n){var p=String(n||"?").trim().split(/\s+/);return ((p[0]||"?").charAt(0)+(p[1]?p[1].charAt(0):"")).toUpperCase();}
function amgAv(n,c,cls,al){var u=typeof avUrl==="function"?avUrl(al):"";return '<span class="amgav'+(cls?' '+cls:'')+'" style="background:'+AMG_COL[c||0]+'" aria-hidden="true">'+(u?'<img src="'+u+'" alt="">':esc(amgIni(n)))+'</span>';}
function amgCuando(t,dia){var x=t?new Date(t):null;if(!x||isNaN(x))return dia||"";
  var hm=x.toLocaleTimeString("es-MX",{hour:"numeric",minute:"2-digit"}),df=ddiff(fromIso(iso(x)),TODAY);
  if(df===0)return "Hoy, "+hm;if(df===-1)return "Ayer, "+hm;return DAYS[x.getDay()].n.toLowerCase().slice(0,3)+" "+x.getDate()+" "+MES3[x.getMonth()]+", "+hm;}
function amgHace(t){var x=new Date(t),m=Math.round((Date.now()-x)/60000);if(!isFinite(m))return "";if(m<1)return "ahora";if(m<60)return "hace "+m+" min";return "hace "+Math.round(m/60)+" h";}
function amgLb(v){return v>=10000?(Math.round(v/100)/10)+"k":kgs(v);}
function amgFindP(id){var a=AMG.posts.concat(AMG.pp);for(var i=0;i<a.length;i++)if(a[i].id===id)return a[i];return null;}
function amgResumen(p){var r=p.reac,t=r[0]+r[1]+r[2]+r[3];if(!t)return "";var o=[];if(r[0])o.push('<b>'+r[0]+'</b> me gusta');for(var i=1;i<4;i++)if(r[i])o.push(r[i]+' '+AMG_R[i]);return '<p class="amglk">'+o.join(" · ")+'</p>';}
/* Publicación visual (19 dic 2026, Marcos: "al igual que en fuerza en amigos esto da hueva leer"): mismo lenguaje que Progreso → Fuerza.
   Cuerpo chiquito con lo que trabajó, iconos a color, la mejor serie en grande y las series como barras (la mejor en dorado).
   Los números exactos de cada serie siguen ahí: se abren al tocar el ejercicio. No cambia lo que se publica ni cómo se guarda. */
function amgMusK(D){var R={},K=[];Object.keys(MUSN).forEach(function(k){if(!R[MUSN[k]])R[MUSN[k]]=k;});
  D.mus.forEach(function(n){var k=R[n];if(k&&K.indexOf(k)<0)K.push(k);});return K;}
function amgCuerpoHTML(D){var K=typeof MUSN!=="undefined"?amgMusK(D):[],t=[];
  K.forEach(function(k){var w=(typeof FZMN!=="undefined"&&FZMN[k])||MUSN[k];if(t.indexOf(w)<0)t.push(w);});
  if(!K.length)D.mus.forEach(function(n){if(t.indexOf(n)<0)t.push(n);});
  var tx=t.length<2?(t[0]||""):t.slice(0,-1).join(", ")+" y "+t[t.length-1];
  return '<div class="amgtop">'+(K.length?fzMiniK(K):'')+'<div><h4 class="amgpt">'+esc(D.t)+'</h4>'+(tx?'<span>Trabajó '+esc(tx)+'</span>':'')+'</div></div>';}
function amgCambio(e){if(!e.d)return "";var dn=/^[−-]/.test(e.d),eq=e.d==="igual",k=e.up?"sube":dn?"baja":eq?"igual":"sube";
  return '<span class="amgxc '+(e.up?"up":dn?"dn":"eq")+'" title="Contra la vez pasada">'+cmI(k)+'<b>'+(eq?'Igual':esc(e.d))+'</b></span>';}
function amgExHTML(e,key){var S=e.s,bi=-1,mx=-1;S.forEach(function(s,i){var v=s[0]==null?s[1]:s[0]*1000+s[1];if(v>mx){mx=v;bi=i;}});
  var bs=S[bi]||[null,0],pesos=S.some(function(s){return s[0]!=null;}),V=S.map(function(s){return pesos?(s[0]||0):s[1];});
  if(pesos&&Math.max.apply(null,V)===Math.min.apply(null,V))V=S.map(function(s){return s[1];});
  var hi=Math.max.apply(null,V),lo=Math.min.apply(null,V),ab=!!AMG.xo[key],m=typeof musOf==="function"?musOf({n:e.n,id:e.id}):null;
  var bars='<span class="amgxb" aria-hidden="true">'+S.map(function(s,i){var pc=hi>lo?38+62*(V[i]-lo)/(hi-lo):72;
    return '<i class="'+(i===bi&&S.length>1?'best':'')+'"><u><b style="height:'+pc.toFixed(0)+'%"></b></u><small>×'+s[1]+'</small></i>';}).join("")+'</span>';
  return '<li class="amgx"><button type="button" class="amgxh" data-amgxo="'+key+'" aria-expanded="'+ab+'" aria-label="'+esc(e.n)+': '+S.length+' series. Ver cada serie">'+
    fzMiniK(m?m.p:null)+'<span class="amgxn"><b>'+esc(fzCorto(e.n))+'</b><em>'+(bs[0]==null?bs[1]+'<small> reps</small>':kgs(bs[0])+'<small> lb × '+bs[1]+'</small>')+'</em></span>'+
    amgCambio(e)+bars+'</button>'+
    '<div class="fzsp amgxd"'+(ab?'':' hidden')+'>'+S.map(function(s,i){return '<span'+(i===bi&&S.length>1?' class="best"':'')+'><i>'+(i+1)+'</i>'+(s[0]==null?'<b>'+s[1]+'</b> reps':'<b>'+kgs(s[0])+'</b> lb × '+s[1])+'</span>';}).join("")+'</div></li>';}
function amgPostHTML(p,prev){var D=p.d,h='<article class="amgp" aria-label="Entreno de '+esc(p.nombre)+'">';
  h+='<header class="amgph">'+(prev?amgAv(p.nombre,p.color,'',p.alias):'<button type="button" class="amgu" data-amgu="'+esc(p.alias)+'" aria-label="Ver el perfil de '+esc(p.nombre)+'">'+amgAv(p.nombre,p.color,'',p.alias)+'</button>')+
    '<div class="amgpw">'+(prev?'<b translate="no">'+esc(p.nombre)+'</b>':'<button type="button" class="amgu amgun" data-amgu="'+esc(p.alias)+'" translate="no">'+esc(p.nombre)+'</button>')+'<small>'+(p.alias?'@'+esc(p.alias)+' · ':'')+esc(prev?"Vista previa":amgCuando(p.t,p.dia))+(D.con?' · entrenó con @'+esc(D.con):'')+'</small></div>'+
    (p.mio&&!prev?(AMG.conf==="del"+p.id?'<button type="button" class="btn ghost sm amgwarn" data-amgdel="'+p.id+'">Sí, borrar</button>':'<button type="button" class="btn ghost sm" data-amgdq="'+p.id+'" aria-label="Borrar publicación">Borrar</button>'):prev||p.mio?'':segBt("post",p.id,p.alias,p.nombre))+'</header>';
  if(p.foto){var u=AMG.foto[p.id];h+='<div class="amgft" data-amgdbl="'+p.id+'">'+(u&&u.indexOf("data:")===0?'<img src="'+u+'" alt="Foto del entreno de '+esc(p.nombre)+'">':'<span class="small muted">'+(u==="x"?'No se pudo cargar la foto':'Cargando foto…')+'</span>')+'<i class="amgbur" aria-hidden="true">'+ic("heart")+'</i></div>';}
  else if(prev&&prev.foto)h+='<div class="amgft amgft0"><span class="small muted">Aquí va tu foto del día</span></div>';
  if(!prev){h+='<div class="amgact" role="group" aria-label="Me gusta y reacciones"><button type="button" class="amghe" data-amgr="'+p.id+':0" aria-pressed="'+(p.yo===0)+'" aria-label="Me gusta">'+ic("heart")+'</button>'+
      [1,2,3].map(function(i){return '<button type="button" class="amgrx" data-amgr="'+p.id+':'+i+'" aria-pressed="'+(p.yo===i)+'">'+AMG_R[i]+'</button>';}).join("")+
      (p.mio?'':'<button type="button" class="amgcp" data-amgcp="'+p.id+'">'+ic("copy")+'<span>Copiar rutina</span></button>')+'</div>'+amgResumen(p);}
  h+=amgCuerpoHTML(D);
  var st=[];if(D.min)st.push(["reloj",D.min,"minutos"]);if(D.ns)st.push(["listo",D.ns,"series"]);if(D.vol)st.push(["pesa",amgLb(D.vol),"lb cargadas"]);
  if(st.length)h+='<div class="amgst">'+st.map(function(s){return '<div>'+cmI(s[0])+'<b>'+esc(String(s[1]))+'</b><span>'+s[2]+'</span></div>';}).join("")+'</div>';
  D.pr.forEach(function(r){h+='<div class="amgpr">'+cmI("trofeo")+'<span><small>Récord nuevo</small><b>'+esc(fzCorto(r[0]))+'</b></span><em>'+kgs(r[1])+'<small> lb × '+r[2]+'</small></em></div>';});
  var all=prev||AMG.abre[p.id]||D.ex.length<=3,L=all?D.ex:D.ex.slice(0,3);
  h+='<ul class="amgxs">'+L.map(function(e,i){return amgExHTML(e,p.id+":"+i);}).join("")+'</ul>';
  if(!all)h+='<button type="button" class="amgvr" data-amgab="'+p.id+'">'+cmI("pesa")+'<span>Ver los '+D.ex.length+' ejercicios</span></button>';
  return h+'</article>';}
function amgFotos(L){(L||(AMG.tab==="perfil"?AMG.pp.concat(AMG.posts):AMG.posts.concat(AMG.pp))).forEach(function(p){if(!p.foto)return;
  if(AMG.fk[p.id]!==p.t){AMG.fk[p.id]=p.t;delete AMG.foto[p.id];}   /* la volvió a publicar: es otra foto */
  if(AMG.foto[p.id])return;AMG.foto[p.id]="…";
  amgFotoPide(p).then(function(b){if(AMG.fk[p.id]!==p.t)return;var u=AMG.foto[p.id]=b?"data:image/jpeg;base64,"+b:"x";
    [].forEach.call(document.querySelectorAll('[data-amgdbl="'+p.id+'"],[data-amgpost="'+p.id+'"] .amgth'),function(el){
      if(u==="x"){el.querySelector("span")&&(el.querySelector("span").textContent="No se pudo cargar la foto");return;}
      var im=el.querySelector("img");if(!im){var sp=el.querySelector("span.small");if(sp)sp.remove();im=document.createElement("img");im.alt="Foto del entreno de "+p.nombre;el.insertBefore(im,el.firstChild);}im.src=u;});});});}

function amgTabs(){var n=AMG.amigos.filter(function(a){return a.estado==="recibida";}).length;
  return '<div class="seg amgtabs" role="tablist">'+[["muro","Muro"]].concat(amgRt()?[["retos","Retos"+(rtInv()?' <i class="amgn">'+rtInv()+'</i>':'')]]:[]).concat([["perfil","Perfil"],["amigos","Amigos"+(n?' <i class="amgn">'+n+'</i>':'')]]).map(function(t){
    var on=AMG.tab===t[0]&&(t[0]!=="perfil"||!AMG.ver);
    return '<button type="button" role="tab" data-amgtab="'+t[0]+'" aria-selected="'+on+'" aria-pressed="'+on+'">'+t[1]+'</button>';}).join("")+'</div>';}
/* ¿la nube ya tiene los retos? (retos.js) Sin su SQL no se mencionan en ninguna pantalla */
function amgRt(){return typeof RT!=="undefined"&&RT.on;}
function amgPrivHTML(){return '<div class="amgpriv"><div><b>Tus amigos ven</b><ul><li>Tu nombre y tu @usuario</li>'+(AV.on?'<li>Tu foto de perfil, si la pones</li>':'')+'<li>Los entrenos que publiques: rutina, series y pesos</li><li>Tus fotos e historias, solo si las subes</li>'+(amgRt()?'<li>En un reto: cuántos días entrenas de los que te tocan cada semana</li>':'')+'</ul></div>'+
  '<div><b>Nunca se publica</b><ul><li>Peso corporal, medidas y Tanita</li><li>Comidas y dieta</li><li>Horario y clases</li><li>Notas de salud o lesiones</li></ul></div></div>';}
function amgPerfForm(y){var c=AMG.col==null?(y?y.color:0):+AMG.col;y=y||{};
  return '<label class="amgf"><span>Tu nombre (puede ser un apodo)</span><input id="amgnm" type="text" maxlength="30" autocomplete="nickname" value="'+esc(y.nombre||"")+'"></label>'+
    '<label class="amgf"><span>Tu usuario, para que te encuentren</span><span class="amgat"><b aria-hidden="true">@</b><input id="amgal" type="text" maxlength="20" autocapitalize="off" autocorrect="off" spellcheck="false" value="'+esc(y.alias||"")+'"></span></label>'+
    '<div class="amgf"><span>Tu color</span><div class="amgcol" role="group" aria-label="Tu color">'+AMG_COL.map(function(x,i){return '<button type="button" data-amgcol="'+i+'" aria-pressed="'+(i===c)+'" aria-label="Color '+(i+1)+'" style="background:'+x+'"></button>';}).join("")+'</div></div>';}
function amgAltaHTML(){return ctAmgHTML()+'<div class="card amgalta"><h3>Entra a Amigos</h3><p>Comparte tus entrenos con tus amigos, como en Instagram pero solo entre ustedes: tu rutina, tus series y pesos, tus fotos y tus historias.</p>'+
  amgPrivHTML()+amgPerfForm(AMG.yo)+
  (typeof lgAbre==="function"?'<p class="small muted">Al entrar, tus amigos verán lo que publiques. <button type="button" class="lnk" data-amglg="p">Lee el aviso de privacidad</button>.</p>':'')+
  (AMG.err?'<p class="small amgmsg" role="alert">'+esc(AMG.err)+'</p>':'')+'<button type="button" class="btn pri" data-amg="alta"'+(AMG.busy?' disabled':'')+'>'+(AMG.busy==="alta"?'Entrando…':'Entrar a Amigos')+'</button></div>';}
function amgHistRow(){var H=AMG.hist,mio=H.filter(function(g){return g.mio;})[0],y=AMG.yo;
  var h='<div class="amgring" role="list" aria-label="Historias">';
  h+='<div class="amgri amgme" role="listitem">'+(mio?'<button type="button" class="amgrb" data-amgh="'+esc(y.alias)+'" aria-label="Ver tu historia">'+amgAv(y.nombre,y.color,"on",y.alias)+'</button>':'<button type="button" class="amgrb" data-amg="hnueva" aria-label="Subir una historia">'+amgAv(y.nombre,y.color,'',y.alias)+'</button>')+
    '<button type="button" class="amgplus" data-amg="hnueva" aria-label="Subir una historia">'+ic("plus")+'</button><small>Tu historia</small></div>';
  H.filter(function(g){return !g.mio;}).forEach(function(g){var nuevo=g.items.some(function(x){return !x.visto;});
    h+='<div class="amgri" role="listitem"><button type="button" class="amgrb" data-amgh="'+esc(g.alias)+'" aria-label="Ver la historia de '+esc(g.nombre)+(nuevo?', nueva':', ya vista')+'">'+amgAv(g.nombre,g.color,nuevo?"on":"seen",g.alias)+'</button><small>'+esc(g.nombre.split(" ")[0])+'</small></div>';});
  return h+'</div>';}
function amgMuroHTML(){var ok=AMG.amigos.filter(function(a){return a.estado==="ok";});
  var h=amgHistRow();
  if(!AMG.posts.length)return h+'<div class="card amgvac"><b>Tu muro está vacío</b><p class="small muted">'+(ok.length?'Cuando tú o tus amigos terminen un entreno y lo publiquen, sale aquí.':'Agrega a tus amigos con su @usuario en la pestaña Amigos. Cuando terminen un entreno y lo publiquen, sale aquí.')+'</p></div>';
  h+=AMG.posts.map(function(p){return amgPostHTML(p);}).join("");
  if(!AMG.fin)h+='<button type="button" class="btn ghost amgmas" data-amg="mas">'+(AMG.busy==="mas"?'Cargando…':'Ver más')+'</button>';
  return h;}
function amgAmigosHTML(){var y=AMG.yo,A=AMG.amigos,rec=A.filter(function(a){return a.estado==="recibida";}),env=A.filter(function(a){return a.estado==="enviada";}),ok=A.filter(function(a){return a.estado==="ok";});
  function fila(a,btns,link){return '<li class="amgfi">'+(link?'<button type="button" class="amgu" data-amgu="'+esc(a.alias)+'" aria-label="Ver el perfil de '+esc(a.nombre)+'">'+amgAv(a.nombre,a.color,'',a.alias)+'</button>':amgAv(a.nombre,a.color,'',a.alias))+
    '<span>'+(link?'<button type="button" class="amgu amgun" data-amgu="'+esc(a.alias)+'" translate="no">'+esc(a.nombre)+'</button>':'<b translate="no">'+esc(a.nombre)+'</b>')+'<small>@'+esc(a.alias)+'</small></span><span class="amgfb">'+btns+'</span></li>';}
  var h='<div class="card amgbus"><label class="amgf"><span>Busca a alguien por su usuario</span><span class="amgat"><b aria-hidden="true">@</b><input id="amgq" type="text" maxlength="21" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send" placeholder="usuario"></span></label>'+
    '<button type="button" class="btn pri" data-amg="sol"'+(AMG.busy==="sol"?' disabled':'')+'>Enviar solicitud</button>'+
    (AMG.msg?'<p class="small amgmsg" role="status">'+esc(AMG.msg)+'</p>':'')+
    '<p class="small muted">Tu usuario es <b>@'+esc(y.alias)+'</b>. <button type="button" class="lnk" data-amg="compartir">Pásaselo a tus amigos</button></p></div>';
  if(rec.length)h+='<h4 class="amgh">Solicitudes ('+rec.length+')</h4><ul class="card amgl">'+rec.map(function(a){return fila(a,'<button type="button" class="btn pri sm" data-amgsi="'+a.id+'">Aceptar</button><button type="button" class="btn ghost sm" data-amgno="'+a.id+'">No</button>'+segBloqBt(a.alias));}).join("")+'</ul>';
  h+='<h4 class="amgh">Amigos ('+ok.length+')</h4>'+(ok.length?'<ul class="card amgl">'+ok.map(function(a){var c=AMG.conf==="q"+a.id;
    return fila(a,c?'<button type="button" class="btn ghost sm amgwarn" data-amgq="'+a.id+'">Sí, quitar</button>':'<button type="button" class="btn ghost sm" data-amgqq="'+a.id+'">Quitar</button>',true);}).join("")+'</ul><p class="small muted">Si quitas a alguien, deja de ver tus entrenos y tus historias, y tú los suyos. '+(amgRt()?'También sales de los retos que comparten. ':'')+'No le llega aviso.</p>':'<p class="small muted">Todavía no tienes amigos aquí.</p>');
  if(env.length)h+='<h4 class="amgh">Enviadas</h4><ul class="card amgl">'+env.map(function(a){return fila(a,'<button type="button" class="btn ghost sm" data-amgq="'+a.id+'">Cancelar</button>');}).join("")+'</ul>';
  return h+segListaHTML();}
function amgAjHTML(){var c=amgCfg();
  function sw(k,t,s,on){return '<button type="button" class="avcat" data-amgc="'+k+'" aria-pressed="'+on+'"><span class="sw" aria-hidden="true"><i></i></span><span><b>'+t+'</b><small>'+s+'</small></span></button>';}
  return '<div class="card amgedit"><h4 class="amgh">Editar perfil</h4>'+amgPerfForm(AMG.yo)+'<button type="button" class="btn ghost" data-amg="alta">Guardar perfil</button></div>'+
    '<div class="card amgedit"><h4 class="amgh">Qué publicas</h4><p class="small muted">Solo tus amigos lo ven. La foto te la pregunto cada vez que publicas.</p><div class="avcats">'+
    sw("p","Mostrar pesos y reps","Apagado: solo ejercicios y reps",c.p)+sw("r","Mostrar récords nuevos","Por ejemplo, press de banca 155 lb × 6",c.r)+sw("m","Mostrar minutos de la sesión","Lo que marcó el cronómetro",c.m)+'</div>'+amgPrivHTML()+'</div>'+
    (AMG.conf==="salir"?'<button type="button" class="btn amgwarn amgsal" data-amg="salir">Sí, salir y borrar todo lo mío</button><p class="small muted">Se borran tu perfil, tus amigos, tus publicaciones con sus fotos, tus historias'+(amgRt()?', tus reacciones y tus retos':' y tus reacciones')+'. No se puede deshacer.</p>':
      '<button type="button" class="btn ghost amgwarn amgsal" data-amg="salirq">Salir de Amigos y borrar lo mío</button>');}
function amgPerfilHTML(){if(!AMG.fi&&!AMG.ver)amgPerfYa(AMG.yo.alias);var F=AMG.fi;
  if(!F)return AMG.busy==="perfil"?'<p class="small muted">Cargando…</p>':'<p class="small muted">No puedes ver este perfil.</p>';
  var h=(AMG.ver?'<button type="button" class="lnk amgbk" data-amgtab="muro">‹ Regresar</button>':'')+
    '<div class="amgpf">'+(F.yo&&AV.on?'<button type="button" class="avbt" data-av="abrir" aria-label="'+(avUrl(F.alias)?'Cambiar foto de perfil':'Agregar foto de perfil')+'">'+amgAv(F.nombre,F.color,"xl",F.alias)+'<i aria-hidden="true">'+ic("cam")+'</i></button>':amgAv(F.nombre,F.color,"xl",F.alias))+'<div class="amgpfd"><h3 translate="no">'+esc(F.nombre)+'</h3><small>@'+esc(F.alias)+'</small>'+
    '<div class="amgpfn"><span><b>'+(F.posts==null?'–':F.posts)+'</b> publicaciones</span><span><b>'+(F.amigos==null?'–':F.amigos)+'</b> amigos</span></div></div></div>';
  if(F.yo)h+='<div class="gbtns">'+(AV.on&&!avUrl(F.alias)?'<button type="button" class="btn pri sm" data-av="abrir">Agregar foto de perfil</button>':'')+'<button type="button" class="btn ghost sm" data-amg="editar" aria-pressed="'+AMG.edit+'">'+(AMG.edit?'Listo':'Editar perfil')+'</button><button type="button" class="btn ghost sm" data-amg="compartir">Compartir mi usuario</button><button type="button" class="btn ghost sm" data-amg="hnueva">Subir historia</button></div>';
  if(F.yo&&AMG.edit)h+=amgAjHTML();
  h+=segPerfilHTML(F);
  if(!AMG.pp.length&&AMG.busy==="perfil")h+='<p class="small muted">Cargando…</p>';
  else if(!AMG.pp.length)h+='<div class="card amgvac"><b>'+(F.yo?'Todavía no publicas nada':'Todavía no publica nada')+'</b><p class="small muted">'+(F.yo?'Al terminar un entreno toca «Publicar» y sale aquí.':'Cuando publique un entreno, sale aquí.')+'</p></div>';
  else h+='<div class="amggrid">'+AMG.pp.map(function(p){var u=AMG.foto[p.id];return '<button type="button" class="amgti" data-amgpost="'+p.id+'" aria-label="'+esc(p.d.t)+', '+esc(amgCuando(p.t,p.dia))+'">'+
      (p.foto?'<span class="amgth">'+(u&&u.indexOf("data:")===0?'<img src="'+u+'" alt="">':'<span class="small">…</span>')+'</span>':'<span class="amgth amgth0"><b>'+esc(p.d.t)+'</b><small>'+p.d.ns+' series</small></span>')+
      (p.reac[0]?'<i class="amgtl">'+ic("heart")+p.reac[0]+'</i>':'')+'</button>';}).join("")+'</div>';
  if(!AMG.pfin)h+='<button type="button" class="btn ghost amgmas" data-amg="pmas">Ver más</button>';
  if(F.yo){var R=amgRutVis();h+='<h4 class="amgh">Rutinas que copiaste ('+R.length+')</h4>'+(R.length?'<ul class="card amgl">'+R.map(function(r){
      return '<li class="amgfi"><span><b>'+esc(r.t)+'</b><small>De '+esc(r.de)+' · '+r.ex.length+' ejercicios</small></span><span class="amgfb"><button type="button" class="btn pri sm" data-amgent="'+r.k+'">Entrenar hoy</button><button type="button" class="btn ghost sm" data-amgrq="'+r.k+'">Quitar</button></span></li>';}).join("")+'</ul>':
      '<p class="small muted">Cuando veas una rutina que te guste en el muro, toca «Copiar rutina» y sale aquí.</p>');}
  return h;}
/* repintado por detrás (llegó algo de la nube): si estás escribiendo aquí, espera a que termines */
function amgSuave(){if(!amgEnVista())return;var a=document.activeElement,el=$("v-amigos");if(a&&a.tagName==="INPUT"&&el&&el.contains(a)){AMG.pdt=true;return;}amgPinta();}
/* lo que se ve en pantalla sale de aquí: si no cambió, no se repinta */
function amgSig(){return JSON.stringify([AMG.ok,AMG.yo&&[AMG.yo.alias,AMG.yo.nombre,AMG.yo.color],AMG.posts,AMG.fin,AMG.amigos,AMG.hist,AMG.err,typeof RT!=="undefined"&&RT.on]);}
function amgPinta(){var el=$("v-amigos");if(!el)return;AMG.pdt=false;
  var escr={};["amgnm","amgal","amgq"].forEach(function(id){var i=$(id);if(i)escr[id]=i.value;});
  var h='<div class="sec-h"><h2>Amigos</h2></div><div class="amg">';
  if(!amgOn())h+='<div class="card"><p class="small muted">Amigos funciona en la app del celular con internet.</p></div>';
  else if(!AMG.ok)h+=AMG.err?'<p class="small amgmsg">'+esc(AMG.err)+'</p><button type="button" class="btn ghost" data-amg="otra">Intentar otra vez</button>':'<p class="small muted">Cargando…</p>';
  else if(!AMG.yo)h+=amgAltaHTML();
  else{h+=amgTabs()+(AMG.err?'<p class="small amgmsg" role="alert">'+esc(AMG.err)+'</p>':'');
    h+=AMG.tab==="amigos"?amgAmigosHTML():AMG.tab==="perfil"?amgPerfilHTML():AMG.tab==="retos"&&RT.on?rtHTML():amgMuroHTML();}
  el.innerHTML=h+'</div>';Object.keys(escr).forEach(function(id){var i=$(id);if(i)i.value=escr[id];});
  if(AMG.yo)amgFotos();amgDot();}
function amgDot(){var d=$("amgdot");if(!d)return;var n=AMG.ok?AMG.amigos.filter(function(a){return a.estado==="recibida";}).length:amgPend(),hn=AMG.hist.some(function(g){return !g.mio&&g.items.some(function(x){return !x.visto;});});d.hidden=!(n||hn||(typeof rtInv==="function"&&rtInv()));}
function amgEnVista(){return typeof view!=="undefined"&&view==="amigos";}
function amgFresco(){if(amgOn()&&Date.now()-AMG.t0>15000)amgCarga();}
function renderAmigos(){amgLeeCache();
  if(!AMG.ok&&amgOn()&&!amgYoLocal()&&(!niaSes()||amgLS("sin",0)))AMG.ok=true;   /* todavía no entra a Amigos: la entrada sale sin esperar */
  amgPinta();if(niaSes()||amgYoLocal())amgFresco();}

/* ---------- cargar y acciones ---------- */
/* todo sale al mismo tiempo (antes era en fila: sesión, perfil y luego lo demás) y se repinta solo si algo cambió */
function amgCarga(){var n=++AMG.carga,s0=amgSig(),hay=!!amgYoLocal();AMG.err="";AMG.t0=Date.now();
  function resto(){
    if(typeof rtCarga==="function"){var on=RT.on;rtCarga().then(function(){if(n!==AMG.carga||!AMG.yo)return;amgGuarda();if(RT.on!==on)amgSuave();});}
    avCarga();segCarga().then(function(c){if(c&&n===AMG.carga&&AMG.yo)amgSuave();});
    return Promise.all([amgRpc("amg_muro",{p_antes:null,p_n:10}),amgRpc("amg_lista",{}),amgRpc("amg_h_lista",{}).catch(function(){return null;})]);}
  var yo=amgRpc("amg_yo",{}),r0=hay?resto():null;if(r0)r0.catch(function(){});
  return yo.then(function(y){if(n!==AMG.carga)return;
    AMG.yo=y&&typeof y.alias==="string"?{alias:amgTxt(y.alias,20),nombre:amgTxt(y.nombre,30),color:Math.max(0,Math.min(7,parseInt(y.color,10)||0)),pend:+y.pend||0}:null;
    amgLSet("yo",AMG.yo);amgLSet("sin",AMG.yo?null:1);
    if(!AMG.yo){AMG.posts=[];AMG.amigos=[];AMG.hist=[];AMG.ok=true;if(hay)amgOlvida();return;}
    return (r0||resto()).then(function(r){if(n!==AMG.carga)return;
      var P=(Array.isArray(r[0])?r[0]:[]).map(amgSanP).filter(Boolean),A=(Array.isArray(r[1])?r[1]:[]).map(amgSanA).filter(Boolean),al={};
      A.forEach(function(a){if(a.estado==="ok")al[a.alias]=1;});
      /* si ya había tocado «Ver más», lo de abajo se queda */
      if(P.length===10&&AMG.posts.length>10){var u=+new Date(P[9].t);P=P.concat(AMG.posts.filter(function(p){return +new Date(p.t)<u&&(p.mio||al[p.alias]);}));}else AMG.fin=P.length<10;
      AMG.posts=P;AMG.amigos=A;AMG.ok=true;
      if(AMG.sv)AMG.t0=0;else if(r[2])AMG.hist=(Array.isArray(r[2])?r[2]:[]).map(amgSanH).filter(Boolean);   /* con una historia abierta no se cambia la lista */
      Object.keys(AMG.foto).forEach(function(k){if(AMG.foto[k]==="x")delete AMG.foto[k];});
      amgGuarda();amgPoda();if(AMG.tab==="perfil"&&amgEnVista())amgPerfCarga();});})
  .catch(function(e){if(n===AMG.carga){AMG.err=amgErr(e);AMG.t0=0;}})
  .then(function(){if(n!==AMG.carga)return;if(amgSig()!==s0)amgSuave();amgDot();if(typeof view!=="undefined"&&view==="mas"&&typeof renderMas==="function")renderMas();});}
function amgPerfCarga(){var al=AMG.ver||(AMG.yo&&AMG.yo.alias);if(!al)return Promise.resolve();AMG.busy="perfil";if(!AMG.fi)amgPerfYa(al);
  return Promise.all([amgRpc("amg_ficha",{p_alias:al}),amgRpc("amg_de_usuario",{p_alias:al,p_antes:null,p_n:18})]).then(function(r){
    if((AMG.ver||(AMG.yo&&AMG.yo.alias))!==al)return;AMG.fi=amgSanF(r[0]);AMG.pp=(Array.isArray(r[1])?r[1]:[]).map(amgSanP).filter(Boolean);AMG.pfin=AMG.pp.length<18;
    if(AMG.fi)AMG.pc[al]={fi:AMG.fi,pp:AMG.pp,pfin:AMG.pfin};else delete AMG.pc[al];if(AMG.yo&&al===AMG.yo.alias)amgGuarda();},
    function(e){AMG.err=amgErr(e);}).then(function(){if(AMG.busy==="perfil")AMG.busy="";amgSuave();});}
function amgAbrir(tab){AMG.tab=tab||"muro";AMG.ver=null;AMG.msg="";AMG.conf="";if(typeof show==="function")show("amigos");}
function amgVerPerfil(al){if(!al)return;var mi=AMG.yo&&al===AMG.yo.alias;AMG.tab="perfil";AMG.ver=mi?null:al;amgPerfYa(al);AMG.busy="perfil";AMG.edit=false;AMG.conf="";if(!$("lb").hidden)closeLB();
  if(!amgEnVista())show("amigos");else amgPinta();window.scrollTo(0,0);amgPerfCarga();}
function amgHaz(p,okMsg){AMG.err="";return p.then(function(r){if(okMsg)toast(okMsg);return r;},function(e){AMG.err=amgErr(e);if(amgEnVista())amgPinta();throw e;});}
function amgAlta(){var nm=($("amgnm")||{}).value||"",al=String(($("amgal")||{}).value||"").trim().replace(/^@/,"").toLowerCase(),c=AMG.col==null?(AMG.yo?AMG.yo.color:0):+AMG.col;
  if(!/^[a-z0-9_.]{3,20}$/.test(al)){AMG.err=AMG_E.alias;amgPinta();return;}
  if(!nm.trim()||/[<>"'`\\]/.test(nm)){AMG.err=AMG_E.nombre;amgPinta();return;}
  var nuevo=!AMG.yo;AMG.busy="alta";amgPinta();
  amgHaz(amgRpc("amg_guardar_perfil",{p_alias:al,p_nombre:nm.trim(),p_color:c}),nuevo?"Ya estás en Amigos":"Perfil guardado").then(function(y){AMG.busy="";AMG.col=null;AMG.edit=false;AMG.pc={};AMG.fi=null;if(nuevo)AMG.tab="amigos";if(y&&y.alias)amgLSet("yo",y);return amgCarga();},function(){AMG.busy="";amgPinta();});}
function amgSolicitar(){var q=String(($("amgq")||{}).value||"").trim().replace(/^@/,"").toLowerCase();if(!q)return;
  if(!/^[a-z0-9_.]{3,20}$/.test(q)){AMG.msg="Ese usuario no existe. Revisa cómo se escribe.";amgPinta();return;}
  AMG.busy="sol";AMG.msg="";amgPinta();
  amgRpc("amg_solicitar",{p_alias:q}).then(function(r){AMG.msg={enviada:"Listo: le mandaste solicitud a @"+q+".",ok:"Ahora tú y @"+q+" son amigos.",ya:"Ya son amigos.",tu:"Ese eres tú.","no-existe":"Nadie usa @"+q+". Revisa cómo se escribe.",limite:"Mandaste muchas solicitudes que aún no te contestan. Espera a que te acepten."}[r]||AMG_E.red;
    if(r==="ok"||r==="enviada"){if($("amgq"))$("amgq").value="";return amgCarga();}return null;},function(e){AMG.msg=amgErr(e);}).then(function(){AMG.busy="";if(amgEnVista())amgPinta();});}
function amgCompartir(){var t=LT("Agrégame en Plan de Volumen, en la pestaña Amigos: @"+(AMG.yo?AMG.yo.alias:""));
  if(navigator.share)navigator.share({text:t}).catch(function(){});else if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){toast("Copiado");},function(){toast(t);});else toast(t);}
function amgRepinta(){if(amgEnVista())amgPinta();if(AMG.lbp&&!$("lb").hidden&&$("lbbox").querySelector(".amglbp"))amgLbPost(AMG.lbp);}
function amgReac(id,r,solo){var p=amgFindP(id);if(!p)return;var nr=p.yo===r&&!solo?-1:r;if(nr===p.yo)return;
  var all=AMG.posts.concat(AMG.pp).filter(function(x){return x.id===id;}),was=p.yo;
  all.forEach(function(x){if(x.yo>=0)x.reac[x.yo]=Math.max(0,x.reac[x.yo]-1);if(nr>=0)x.reac[nr]++;x.yo=nr;});AMG.carga++;AMG.t0=0;amgRepinta();if(nr>=0&&typeof sfx==="function")sfx("comida");
  amgRpc("amg_marcar",{p_post:id,p_r:nr}).catch(function(e){all.forEach(function(x){if(nr>=0)x.reac[nr]--;if(was>=0)x.reac[was]++;x.yo=was;});AMG.err=amgErr(e);amgRepinta();});}
function amgBurst(el){if(!el)return;var b=el.querySelector(".amgbur");if(!b)return;b.classList.remove("on");void b.offsetWidth;b.classList.add("on");setTimeout(function(){b.classList.remove("on");},800);}
function amgLbPost(id){var p=amgFindP(id);if(!p)return;AMG.lbp=id;var was=$("lb").hidden;if(was)lbFrom=document.activeElement;
  $("lbbox").innerHTML='<div class="h"><h3 id="lbt">'+esc(p.d.t)+'</h3><button class="x" type="button" data-close aria-label="Cerrar">'+ic("x")+'</button></div><div class="amg amglbp">'+amgPostHTML(p)+'</div>';
  $("lb").hidden=false;if(was){var x=$("lbbox").querySelector("[data-close]");if(x)x.focus();}amgFotos([p]);}
function amgCopiar(id){var p=amgFindP(id);if(!p)return;var r=amgCopia(p);if(r==="lleno"){toast("Ya tienes 9 rutinas copiadas. Quita una en tu perfil.");return;}if(!r){toast("Esa rutina no trae series para copiar");return;}
  if(typeof sfx==="function")sfx("logro");var was=$("lb").hidden;if(was)lbFrom=document.activeElement;AMG.lbp=null;
  $("lbbox").innerHTML='<div class="h"><h3 id="lbt">Rutina copiada</h3><button class="x" type="button" data-close aria-label="Cerrar">'+ic("x")+'</button></div><div class="amg">'+
    '<p>Copiaste <b>'+esc(r.t)+'</b> de '+esc(r.de)+': '+r.ex.length+' ejercicios con sus series. Queda en Amigos › Perfil › Rutinas que copiaste.</p>'+
    '<p class="small muted">Los pesos los pones tú: la rutina trae los ejercicios y las series, sin los pesos de tu amigo.</p>'+
    '<div class="gbtns"><button type="button" class="btn pri" data-amgent="'+r.k+'">Entrenarla hoy</button><button type="button" class="btn ghost" data-close>Después</button></div></div>';
  $("lb").hidden=false;var x=$("lbbox").querySelector("[data-amgent]");if(x)x.focus();}

/* ---------- historias ---------- */
function amgHFoto(id){if(AMG.hf[id]&&AMG.hf[id]!=="x")return Promise.resolve(AMG.hf[id]);
  return amgRpc("amg_h_ver",{p_id:id}).then(function(b){AMG.hf[id]=typeof b==="string"&&/^[A-Za-z0-9+/=\s]+$/.test(b)&&b.length<420000?"data:image/jpeg;base64,"+b.replace(/\s/g,""):"x";return AMG.hf[id];},function(){AMG.hf[id]="x";return "x";});}
function amgSvEl(){var d=$("amgsv");if(d)return d;d=document.createElement("div");d.id="amgsv";d.className="amgsv";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label","Historia");d.hidden=true;document.body.appendChild(d);return d;}
function amgSvAbre(al){var g=-1;AMG.hist.forEach(function(x,i){if(x.alias===al)g=i;});if(g<0)return;var G=AMG.hist[g],i=0;
  for(var k=0;k<G.items.length;k++)if(!G.items[k].visto){i=k;break;}
  AMG.sv={g:g,i:i,from:document.activeElement,vis:null};amgSvEl().hidden=false;document.documentElement.classList.add("bvon");amgSvPinta();}
function amgSvCierra(){var S=AMG.sv;clearTimeout(AMG.svT);AMG.sv=null;var d=$("amgsv");if(d){d.hidden=true;d.innerHTML="";}document.documentElement.classList.remove("bvon");amgGuarda();if(amgEnVista())amgPinta();if(S&&S.from&&S.from.focus)try{S.from.focus();}catch(e){}}
function amgSvMueve(st){var S=AMG.sv;if(!S)return;var G=AMG.hist[S.g];S.vis=null;S.pausa=false;AMG.conf="";
  if(st>0){if(S.i<G.items.length-1)S.i++;else if(S.g<AMG.hist.length-1){S.g++;S.i=0;}else{amgSvCierra();return;}}
  else{if(S.i>0)S.i--;else if(S.g>0){S.g--;S.i=AMG.hist[S.g].items.length-1;}}
  amgSvPinta();}
function amgSvPinta(){var S=AMG.sv,d=amgSvEl();if(!S)return;var G=AMG.hist[S.g],it=G.items[S.i],u=AMG.hf[it.id];clearTimeout(AMG.svT);
  var h='<div class="amgsvb'+(S.pausa||S.vis?' pau':'')+'">'+G.items.map(function(x,i){return '<i class="'+(i<S.i?'done':i===S.i?'cur':'')+'"><b></b></i>';}).join("")+'</div>'+
    '<div class="amgsvh">'+amgAv(G.nombre,G.color,'',G.alias)+'<span><b'+(G.mio?'':' translate="no"')+'>'+esc(G.mio?"Tu historia":G.nombre)+'</b><small>'+esc(amgHace(it.t))+'</small></span><button type="button" class="amgsvx" data-amgsv="x" aria-label="Cerrar">'+ic("x")+'</button></div>'+
    '<div class="amgsvi">'+(u&&u.indexOf("data:")===0?'<img src="'+u+'" alt="Historia de '+esc(G.nombre)+'">':'<span class="small">'+(u==="x"?'No se pudo cargar la historia':'Cargando…')+'</span>')+
    (it.texto?'<p class="amgsvt" translate="no">'+esc(it.texto)+'</p>':'')+'<i class="amgbur" aria-hidden="true">'+ic("heart")+'</i>'+
    '<button type="button" class="amgsvp" data-amgsv="prev" aria-label="Anterior"></button><button type="button" class="amgsvn" data-amgsv="next" aria-label="Siguiente"></button></div>';
  if(G.mio){h+='<div class="amgsvf">'+(S.vis?'<div class="amgsvl"><b>Vistas</b>'+(S.vis.length?'<ul>'+S.vis.map(function(v){return '<li>'+amgAv(v.nombre,v.color,'',v.alias)+'<span translate="no">'+esc(v.nombre)+'</span><small>'+(v.r>=0?AMG_R[v.r]:'')+'</small></li>';}).join("")+'</ul>':'<p class="small">Nadie la ha visto todavía.</p>')+'</div>':'')+
      '<button type="button" class="btn ghost sm" data-amgsv="vistas">'+ic("eye")+(it.vistas!=null?it.vistas+' ':'')+'vistas</button>'+
      (AMG.conf==="hdel"+it.id?'<button type="button" class="btn ghost sm amgwarn" data-amgsv="borrar">Sí, borrar</button>':'<button type="button" class="btn ghost sm" data-amgsv="borrarq">Borrar</button>')+'</div>';}
  else h+='<div class="amgsvf" role="group" aria-label="Me gusta y reacciones"><button type="button" class="amghe" data-amgsr="0" aria-pressed="'+(it.yo===0)+'" aria-label="Me gusta">'+ic("heart")+'</button>'+
    [1,2,3].map(function(i){return '<button type="button" class="amgrx" data-amgsr="'+i+'" aria-pressed="'+(it.yo===i)+'">'+AMG_R[i]+'</button>';}).join("")+segBt("historia",it.id,G.alias,G.nombre)+'</div>';
  d.innerHTML=h;var x=d.querySelector("[data-amgsv=x]");if(x&&document.activeElement===document.body)x.focus();
  if(!u){amgHFoto(it.id).then(function(){it.visto=true;if(AMG.sv===S&&AMG.hist[S.g]&&AMG.hist[S.g].items[S.i]===it)amgSvPinta();});return;}
  it.visto=true;
  if(!S.vis&&!S.pausa)AMG.svT=setTimeout(function(){if(AMG.sv===S)amgSvMueve(1);},5000);}
function amgSvReac(r){var S=AMG.sv;if(!S)return;var it=AMG.hist[S.g].items[S.i],nr=it.yo===r?-1:r,was=it.yo;it.yo=nr;S.pausa=true;amgSvPinta();
  if(nr===0)amgBurst($("amgsv").querySelector(".amgsvi"));if(nr>=0&&typeof sfx==="function")sfx("comida");
  amgRpc("amg_h_reac",{p_id:it.id,p_r:nr}).catch(function(e){it.yo=was;toast(amgErr(e));if(AMG.sv===S)amgSvPinta();});}
function amgHNueva(){var hoy=iso(TODAY),hay=!!(FT.has&&FT.has[hoy]);AMG.hn={b64:"",url:"",busy:false,err:""};var was=$("lb").hidden;if(was)lbFrom=document.activeElement;AMG.lbp=null;amgHPinta(hay);$("lb").hidden=false;}
function amgHPinta(hay){var H=AMG.hn;if(!H)return;if(hay==null)hay=!!(FT.has&&FT.has[iso(TODAY)]);
  $("lbbox").innerHTML='<div class="h"><h3 id="lbt">Nueva historia</h3><button class="x" type="button" data-close aria-label="Cerrar">'+ic("x")+'</button></div><div class="amg amghn">'+
    '<p class="small muted">Dura 24 horas y solo la ven tus amigos. Puedes verla otra vez mientras dure.</p>'+
    (H.url?'<div class="amghp"><img src="'+H.url+'" alt="Tu historia"></div>':'<div class="gbtns"><label class="btn pri">'+ic("cam")+'Tomar o elegir foto<input type="file" class="fpick" accept="image/*" data-amghf="1"></label>'+
      (hay?'<button type="button" class="btn ghost" data-amg="hftd">Usar mi foto del día</button>':'')+'</div>')+
    '<label class="amgf"><span>Texto (opcional)</span><input id="amght" type="text" maxlength="80" placeholder="Pierna hoy, a darle"></label>'+
    (H.err?'<p class="small amgmsg" role="alert">'+esc(H.err)+'</p>':'')+
    '<div class="gbtns"><button type="button" class="btn pri" data-amg="hsubir"'+(!H.b64||H.busy?' disabled':'')+'>'+(H.busy?'Subiendo…':'Subir historia')+'</button><button type="button" class="btn ghost" data-close>Cancelar</button></div></div>';}
function amgHUsa(ab){var u8=new Uint8Array(ab);if(!ftIsJpg(u8)||u8.length>286720){AMG.hn.err=AMG_E.foto;amgHPinta();return;}
  AMG.hn.b64=amgB64(u8);AMG.hn.url="data:image/jpeg;base64,"+AMG.hn.b64;AMG.hn.err="";var t=$("amght"),tv=t?t.value:"";amgHPinta();var t2=$("amght");if(t2)t2.value=tv;}
function amgHSubir(){var H=AMG.hn;if(!H||!H.b64||H.busy)return;var tx=(($("amght")||{}).value||"").trim();if(/[<>]/.test(tx)){H.err=AMG_E.texto;amgHPinta();return;}
  H.busy=true;H.err="";amgHPinta();var t2=$("amght");if(t2)t2.value=tx;
  amgRpc("amg_h_subir",{p_foto:H.b64,p_texto:tx}).then(function(){AMG.hn=null;closeLB();toast("Historia subida por 24 horas");return amgRpc("amg_h_lista",{}).then(function(r){AMG.hist=(Array.isArray(r)?r:[]).map(amgSanH).filter(Boolean);if(amgEnVista())amgPinta();});},
    function(e){H.busy=false;H.err=amgErr(e);if(!$("lb").hidden)amgHPinta();});}

/* ---------- publicar al terminar ---------- */
function amgCardHTML(wd){if(!amgOn())return "";var d=iso(wd),y=amgYoLocal();
  if(!y){if(amgLS("no",0))return "";return '<div class="card amgcard"><div><b>Comparte tus entrenos con tus amigos</b><span class="small muted">Ven tu rutina, tus pesos y tu foto. Solo las personas que aceptes.</span></div><div class="gbtns"><button type="button" class="btn ghost sm" data-amg="abrir">Conocer Amigos</button><button type="button" class="btn ghost sm" data-amg="nopub">Ahora no</button></div></div>';}
  if(ddiff(wd,TODAY)<-7)return "";
  var P=amgLS("pub",{}),id=P[d];
  if(id>0)return '<div class="card amgcard"><div><b>Publicado en tu muro</b><span class="small muted">Tus amigos ya lo pueden ver.</span></div><div class="gbtns"><button type="button" class="btn ghost sm" data-amg="abrir">Ver muro</button><button type="button" class="btn ghost sm" data-amgpub="'+d+'">Volver a publicar</button></div></div>';
  return '<div class="card amgcard"><div><b>¿Lo compartes con tus amigos?</b><span class="small muted">Tu rutina y tus series'+(FT.has&&FT.has[d]?', y tu foto si quieres':'')+'.</span></div><button type="button" class="btn pri sm" data-amgpub="'+d+'">Publicar…</button></div>';}
function amgPubAbrir(d){var c=amgCfg();AMG.lbp=null;AMG.pub={d:d,foto:!!(FT.has&&FT.has[d]),hayFoto:!!(FT.has&&FT.has[d]),p:c.p,busy:false,err:""};lbFrom=document.activeElement;amgPubPinta();$("lb").hidden=false;var x=$("lbbox").querySelector("[data-close]");if(x)x.focus();}
function amgPubPinta(){var P=AMG.pub,c=amgCfg(),y=amgYoLocal()||{nombre:"Tú",color:0,alias:""},o={p:P.p,r:c.r&&P.p,m:c.m};
  var D=amgSanD(amgDatos(fromIso(P.d),o)),pv={id:1,d:D,nombre:y.nombre,alias:y.alias,color:y.color,foto:false,mio:true,reac:[0,0,0,0],yo:-1};
  function sw(k,t,s,on){return '<button type="button" class="avcat" data-amgpo="'+k+'" aria-pressed="'+on+'"><span class="sw" aria-hidden="true"><i></i></span><span><b>'+t+'</b><small>'+s+'</small></span></button>';}
  $("lbbox").innerHTML='<div class="h"><h3 id="lbt">Publicar tu entreno</h3><button class="x" type="button" data-close aria-label="Cerrar">'+ic("x")+'</button></div><div class="amg amgpubs">'+
    amgPostHTML(pv,{foto:P.foto})+'<div class="avcats">'+(P.hayFoto?sw("foto","Incluir la foto","Solo la ven tus amigos",P.foto):'')+sw("p","Mostrar pesos y reps","Apagado: solo ejercicios y reps",P.p)+'</div>'+
    (P.err?'<p class="small amgmsg" role="alert">'+esc(P.err)+'</p>':'')+
    '<div class="gbtns"><button type="button" class="btn pri" data-amg="publicar"'+(P.busy?' disabled':'')+'>'+(P.busy?'Publicando…':'Publicar')+'</button><button type="button" class="btn ghost" data-close>Hoy no</button></div>'+
    '<p class="small muted">Tus amigos pueden copiar la rutina, sin tus pesos. Puedes borrarla después desde tu perfil.</p></div>';}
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
    AMG.pub=null;AMG.t0=0;closeLB();toast("Publicado para tus amigos");if(typeof sfx==="function")sfx("logro");if(typeof updWoStats==="function")updWoStats();},
    function(e){P.busy=false;P.err=amgErr(e);if(!$("lb").hidden)amgPubPinta();});}

/* ---------- eventos ---------- */
(function(){if(typeof document==="undefined")return;
  if(typeof ICON!=="undefined"){ICON.users='<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>';if(!ICON.plus)ICON.plus='<path d="M12 5v14M5 12h14"/>';
    ICON.heart='<path d="M12 20.5s-7.5-4.6-9.2-9.3C1.6 7.8 3.9 4.5 7.3 4.5c2 0 3.6 1.1 4.7 2.8 1.1-1.7 2.7-2.8 4.7-2.8 3.4 0 5.7 3.3 4.5 6.7-1.7 4.7-9.2 9.3-9.2 9.3z"/>';
    ICON.copy='<rect x="8.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M15.5 8.5V5a1.5 1.5 0 0 0-1.5-1.5H5A1.5 1.5 0 0 0 3.5 5v9A1.5 1.5 0 0 0 5 15.5h3.5"/>';
    if(!ICON.eye)ICON.eye='<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>';
    if(!ICON.cam)ICON.cam='<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>';}
  if(typeof R!=="undefined")R.amigos=renderAmigos;
  if(typeof setRoutine==="function"){var sr0=setRoutine;setRoutine=function(){sr0.apply(this,arguments);amgRutReg();};}
  amgRutReg();
  document.addEventListener("click",function(e){var t=e.target,b;if(!t.closest)return;
    if((b=t.closest("[data-amgpub]"))){amgPubAbrir(b.dataset.amgpub);return;}
    if(AMG.pub&&$("lbbox").querySelector(".amgpubs")&&(b=t.closest("[data-amgpo]"))){var k=b.dataset.amgpo;AMG.pub[k]=!AMG.pub[k];amgPubPinta();return;}
    if((b=t.closest("[data-amgent]"))){amgEntrenar(b.dataset.amgent);return;}
    if((b=t.closest("[data-amgrq]"))){amgRutQuita(b.dataset.amgrq);toast("Rutina quitada");amgPinta();return;}
    if((b=t.closest("[data-amgu]"))){amgVerPerfil(b.dataset.amgu);return;}
    if((b=t.closest("[data-amgtab]"))){AMG.tab=b.dataset.amgtab;AMG.ver=null;AMG.msg="";AMG.conf="";AMG.err="";AMG.edit=false;if(AMG.tab==="perfil"&&AMG.yo){amgPerfYa(AMG.yo.alias);AMG.busy="perfil";}amgPinta();window.scrollTo(0,0);if(AMG.tab==="perfil")amgPerfCarga();else amgFresco();return;}
    if((b=t.closest("[data-amgcol]"))){AMG.col=+b.dataset.amgcol;[].forEach.call(document.querySelectorAll("[data-amgcol]"),function(x){x.setAttribute("aria-pressed",String(+x.dataset.amgcol===AMG.col));});return;}
    if((b=t.closest("[data-amgr]"))){var q=b.dataset.amgr.split(":");amgReac(+q[0],+q[1]);if(+q[1]===0&&AMG.yo&&amgFindP(+q[0])&&amgFindP(+q[0]).yo===0)amgBurst(document.querySelector('[data-amgdbl="'+q[0]+'"]'));return;}
    if((b=t.closest("[data-amgdbl]"))){var id0=+b.dataset.amgdbl,now=Date.now();if(AMG.tap[id0]&&now-AMG.tap[id0]<350){AMG.tap[id0]=0;amgReac(id0,0,true);amgBurst(document.querySelector('[data-amgdbl="'+id0+'"]'));}else AMG.tap[id0]=now;return;}
    if((b=t.closest("[data-amgcp]"))){amgCopiar(+b.dataset.amgcp);return;}
    if((b=t.closest("[data-amgxo]"))){var xk=b.dataset.amgxo,xa=!AMG.xo[xk];if(xa)AMG.xo[xk]=1;else delete AMG.xo[xk];b.setAttribute("aria-expanded",String(xa));var xd=b.nextElementSibling;if(xd)xd.hidden=!xa;return;}
    if((b=t.closest("[data-amgab]"))){AMG.abre[+b.dataset.amgab]=1;amgRepinta();return;}
    if((b=t.closest("[data-amgpost]"))){amgLbPost(+b.dataset.amgpost);return;}
    if((b=t.closest("[data-amgh]"))){amgSvAbre(b.dataset.amgh);return;}
    if((b=t.closest("[data-amgsv]"))){var a2=b.dataset.amgsv,S=AMG.sv;if(!S)return;
      if(a2==="x"){amgSvCierra();return;}if(a2==="next"){amgSvMueve(1);return;}if(a2==="prev"){amgSvMueve(-1);return;}
      var it=AMG.hist[S.g].items[S.i];
      if(a2==="vistas"){clearTimeout(AMG.svT);S.pausa=true;amgRpc("amg_h_vistas",{p_id:it.id}).then(function(r){S.vis=(Array.isArray(r)?r:[]).map(function(v){return v&&{alias:amgTxt(v.alias,20),nombre:amgTxt(v.nombre,30)||"Alguien",color:Math.max(0,Math.min(7,parseInt(v.color,10)||0)),r:v.r===0||v.r===1||v.r===2||v.r===3?v.r:-1};}).filter(Boolean);if(AMG.sv===S)amgSvPinta();},function(er){toast(amgErr(er));});return;}
      if(a2==="borrarq"){clearTimeout(AMG.svT);S.pausa=true;AMG.conf="hdel"+it.id;amgSvPinta();return;}
      if(a2==="borrar"){AMG.conf="";amgRpc("amg_h_borrar",{p_id:it.id}).then(function(){var G=AMG.hist[S.g];G.items.splice(S.i,1);if(!G.items.length){AMG.hist.splice(S.g,1);amgSvCierra();}else{S.i=Math.min(S.i,G.items.length-1);amgSvPinta();}toast("Historia borrada");},function(er){toast(amgErr(er));});return;}
      return;}
    if((b=t.closest("[data-amgsr]"))){amgSvReac(+b.dataset.amgsr);return;}
    if((b=t.closest("[data-amglg]"))){if(typeof lgAbre==="function")lgAbre(b.dataset.amglg);return;}
    if((b=t.closest("[data-amgc]"))){var C=amgLS("cfg",{}),c=amgCfg(),kk=b.dataset.amgc;C[kk]=c[kk]?0:1;amgLSet("cfg",C);amgPinta();return;}
    if((b=t.closest("[data-amgdq]"))){AMG.conf="del"+b.dataset.amgdq;amgRepinta();return;}
    if((b=t.closest("[data-amgdel]"))){var id=+b.dataset.amgdel;amgHaz(amgRpc("amg_borrar_post",{p_id:id}),"Publicación borrada").then(function(){var p=amgFindP(id);
        AMG.posts=AMG.posts.filter(function(x){return x.id!==id;});AMG.pp=AMG.pp.filter(function(x){return x.id!==id;});AMG.pc={};amgGuarda();AMG.conf="";if(p&&p.dia){var M=amgLS("pub",{});delete M[p.dia];amgLSet("pub",M);}
        if(AMG.lbp===id&&!$("lb").hidden)closeLB();AMG.lbp=null;amgPinta();},function(){});return;}
    if((b=t.closest("[data-amgsi]"))){amgHaz(amgRpc("amg_responder",{p_otro:b.dataset.amgsi,p_si:true}),"Ahora son amigos").then(amgCarga,function(){});return;}
    if((b=t.closest("[data-amgno]"))){amgHaz(amgRpc("amg_responder",{p_otro:b.dataset.amgno,p_si:false}),"").then(amgCarga,function(){});return;}
    if((b=t.closest("[data-amgqq]"))){AMG.conf="q"+b.dataset.amgqq;amgPinta();return;}
    if((b=t.closest("[data-amgq]"))){AMG.conf="";amgHaz(amgRpc("amg_quitar",{p_otro:b.dataset.amgq}),"Listo").then(amgCarga,function(){});return;}
    b=t.closest("[data-amg]");if(!b)return;var a=b.dataset.amg;
    if(a==="abrir"){amgAbrir("muro");return;}
    if(a==="nopub"){amgLSet("no",1);if(typeof updWoStats==="function")updWoStats();return;}
    if(a==="publicar"){amgPublicar();return;}
    if(a==="hnueva"){amgHNueva();return;}
    if(a==="hsubir"){amgHSubir();return;}
    if(a==="hftd"){ftBytes(iso(TODAY)).then(function(x){if(x)amgHUsa(x instanceof ArrayBuffer?x:(x.buffer||x));},function(){});return;}
    if(a==="otra"){AMG.ok=false;AMG.err="";amgPinta();amgCarga();return;}
    if(a==="alta"){amgAlta();return;}
    if(a==="editar"){AMG.edit=!AMG.edit;AMG.conf="";AMG.col=null;amgPinta();return;}
    if(a==="sol"){amgSolicitar();return;}
    if(a==="compartir"){amgCompartir();return;}
    if(a==="mas"){if(AMG.busy)return;var last=AMG.posts[AMG.posts.length-1];if(!last)return;AMG.busy="mas";amgPinta();
      amgRpc("amg_muro",{p_antes:last.t,p_n:10}).then(function(r){var L=(Array.isArray(r)?r:[]).map(amgSanP).filter(Boolean);AMG.posts=AMG.posts.concat(L);AMG.fin=L.length<10;},function(e){AMG.err=amgErr(e);})
        .then(function(){AMG.busy="";if(amgEnVista())amgPinta();});return;}
    if(a==="pmas"){var lp=AMG.pp[AMG.pp.length-1],al=AMG.ver||(AMG.yo&&AMG.yo.alias);if(!lp||!al)return;
      amgRpc("amg_de_usuario",{p_alias:al,p_antes:lp.t,p_n:18}).then(function(r){var L=(Array.isArray(r)?r:[]).map(amgSanP).filter(Boolean);AMG.pp=AMG.pp.concat(L);AMG.pfin=L.length<18;amgPinta();},function(e){AMG.err=amgErr(e);amgPinta();});return;}
    if(a==="salirq"){AMG.conf="salir";amgPinta();return;}
    if(a==="salir"){amgHaz(amgRpc("amg_salir",{}),"Saliste de Amigos").then(function(){AMG.carga++;AMG.yo=null;AMG.posts=[];AMG.amigos=[];AMG.hist=[];AMG.pp=[];AMG.fi=null;AMG.conf="";amgLSet("sin",1);amgOlvida();if(typeof RT!=="undefined")RT.L=[];AMG.tab="muro";AMG.edit=false;amgLSet("yo",null);amgLSet("pub",null);amgPinta();},function(){});return;}});
  document.addEventListener("change",function(e){var t=e.target;if(!t||!t.dataset||!t.dataset.amghf||!AMG.hn)return;var f=t.files&&t.files[0];if(!f)return;
    if(f.size>40*1048576){AMG.hn.err="Esa foto es demasiado grande";amgHPinta();return;}
    ftShrink(f).then(amgHUsa,function(){AMG.hn.err="No pude leer esa foto. Prueba con otra (JPG o PNG)";amgHPinta();});});
  document.addEventListener("focusout",function(){if(AMG.pdt)setTimeout(function(){if(AMG.pdt)amgSuave();},400);});
  document.addEventListener("keydown",function(e){
    if(AMG.sv){if(e.key==="Escape"){amgSvCierra();e.preventDefault();}else if(e.key==="ArrowRight"){amgSvMueve(1);e.preventDefault();}else if(e.key==="ArrowLeft"){amgSvMueve(-1);e.preventDefault();}return;}
    if(e.key==="Enter"&&e.target&&e.target.id==="amgq"){e.preventDefault();amgSolicitar();}});
})();
if(typeof module!=="undefined")module.exports={amgSanD:amgSanD,amgSanP:amgSanP,amgSanA:amgSanA,amgSanH:amgSanH,amgSanF:amgSanF};
