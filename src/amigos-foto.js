/* ===== Amigos rápido y foto de perfil.
   28 dic 2026 (Marcos): "amigos tarda demasiado en cargar, debe de ser más instantáneo; también permite que puedan agregar una
   foto de perfil".
   1) Copia en este equipo de lo último que se vio, para pintar al momento y actualizar por detrás:
      - pvmamg:cache (localStorage): 10 publicaciones del muro, amigos, historias (sin su foto), retos y mi perfil. Vale 7 días.
      - base "pv-amigos" (IndexedDB): fotos de publicaciones ("f|id|t|alias") y de perfil ("a|alias|v"), en base64. amgPoda()
        quita las de quien ya no es tu amigo, las de publicaciones borradas y las de más de 30 días.
      Se borra con "Salir de Amigos" (amgOlvida) y con "Borrar mis datos" (borrar.js). Nada de esto se sincroniza.
   2) Foto de perfil (supabase/sql/amigos3.sql): opcional, 256 × 256 JPEG ≤ 40 KB, recortada aquí. Se vuelve a dibujar en un
      canvas, así que no viajan ni la ubicación ni los demás datos de la foto original. Solo la ven mis amigos aceptados: en
      solicitudes y en retos con gente que no es mi amiga salen las iniciales. Sin ese SQL, AV.on queda en false y no se ofrece. ===== */
var AV={on:false,m:{},n:null,leido:null};
/* ---------- base local de fotos ---------- */
var AMGDB=null;
function amgDb(){if(AMGDB)return AMGDB;
  AMGDB=new Promise(function(ok,no){try{var r=indexedDB.open("pv-amigos",1);r.onupgradeneeded=function(){r.result.createObjectStore("f");};
      r.onsuccess=function(){ok(r.result);};r.onerror=r.onblocked=function(){no(new Error("idb"));};setTimeout(function(){no(new Error("idb"));},1500);}catch(e){no(e);}});
  AMGDB.catch(function(){});return AMGDB;}
/* fn(tabla) → pedido; si la base no abre o falla, da null y todo sigue por internet */
function amgDbHaz(modo,fn){return amgDb().then(function(db){return new Promise(function(ok){var r=fn(db.transaction("f",modo).objectStore("f"));r.onsuccess=function(){ok(r.result);};r.onerror=function(){ok(null);};});}).catch(function(){return null;});}
function amgDbLee(k){return amgDbHaz("readonly",function(s){return s.get(k);});}
function amgDbPon(k,v){return amgDbHaz("readwrite",function(s){return s.put(v,k);});}
function amgDbQuita(k){return amgDbHaz("readwrite",function(s){return s.delete(k);});}
function amgDbClaves(){return amgDbHaz("readonly",function(s){return s.getAllKeys();}).then(function(L){return Array.isArray(L)?L:[];});}
function amgDbBorra(){var p=AMGDB;AMGDB=null;return (p?p.then(function(db){db.close();},function(){}):Promise.resolve()).then(function(){return new Promise(function(ok){
  try{var r=indexedDB.deleteDatabase("pv-amigos");r.onsuccess=r.onerror=r.onblocked=function(){ok();};}catch(e){ok();}});});}
/* base64 de un JPEG, o null */
function amgJpg(b,mx){if(typeof b!=="string"||b.length>mx+mx/50)return null;b=b.replace(/\s/g,"");return b.length<=mx&&/^\/9j\/[A-Za-z0-9+/]+=*$/.test(b)?b:null;}

/* ---------- copia de lo último que se vio ---------- */
function amgGuarda(){if(!AMG.yo)return;var pc=AMG.pc[AMG.yo.alias];
  amgLSet("cache",{t:Date.now(),al:AMG.yo.alias,posts:AMG.posts.slice(0,10),amigos:AMG.amigos,hist:AMG.hist,rt:typeof RT!=="undefined"&&RT.on?RT.L:null,yo:pc?{fi:pc.fi,pp:pc.pp.slice(0,9),fin:pc.pfin&&pc.pp.length<=9}:null});}
function amgSanCache(c,ahora){if(!c||typeof c!=="object"||!(ahora-c.t<7*864e5)||!Array.isArray(c.posts))return null;
  function P(L){return (Array.isArray(L)?L:[]).map(function(p){return p&&amgSanP(Object.assign({},p,{datos:p.d}));}).filter(Boolean);}
  var H=(Array.isArray(c.hist)?c.hist:[]).map(function(g){return g&&Array.isArray(g.items)?amgSanH(Object.assign({},g,{items:g.items.filter(function(x){return x&&ahora-new Date(x.t)<864e5;})})):null;}).filter(Boolean);
  var fi=c.yo&&amgSanF(c.yo.fi);
  return {posts:P(c.posts),amigos:(Array.isArray(c.amigos)?c.amigos:[]).map(amgSanA).filter(Boolean),hist:H,rt:Array.isArray(c.rt)?c.rt:null,yo:fi?{fi:fi,pp:P(c.yo.pp),pfin:c.yo.fin===true}:null};}
/* al abrir la app: pone la copia, sin esperar a internet */
function amgLeeCache(){if(AMG.leida)return;AMG.leida=true;if(!amgOn())return;var y=amgYoLocal();if(!y)return;AV.leido=avLee();
  var c=amgLS("cache",null),C=c&&c.al===y.alias?amgSanCache(c,Date.now()):null;if(!C||AMG.ok)return;
  AMG.yo={alias:amgTxt(y.alias,20),nombre:amgTxt(y.nombre,30),color:Math.max(0,Math.min(7,parseInt(y.color,10)||0)),pend:0};
  AMG.posts=C.posts;AMG.fin=C.posts.length<10;AMG.amigos=C.amigos;AMG.hist=C.hist;if(C.yo)AMG.pc[y.alias]=C.yo;
  if(C.rt&&typeof rtSan==="function"){RT.L=C.rt.map(rtSan).filter(Boolean);RT.on=true;}
  AMG.ok=true;amgDot();}
function amgOlvida(){amgLSet("cache",null);AMG.pc={};AMG.foto={};AMG.fk={};avPon({});return amgDbBorra();}

/* ---------- fotos de las publicaciones: primero la guardada; de 3 en 3, las de arriba antes ---------- */
var AMGF={q:[],n:0};
function amgFotoClave(p){return "f|"+p.id+"|"+p.t+"|"+p.alias;}
function amgFotoTrae(p){var k=amgFotoClave(p);
  return amgDbLee(k).then(function(b){b=amgJpg(b,420000);if(b)return b;
    return amgRpc("amg_foto",{p_id:p.id}).then(function(x){x=amgJpg(x,420000);if(x)amgDbPon(k,x);return x;});});}
function amgFotoSig(){while(AMGF.n<3&&AMGF.q.length)(function(x){AMGF.n++;
  amgFotoTrae(x.p).catch(function(){return null;}).then(function(b){AMGF.n--;x.ok(b);amgFotoSig();});})(AMGF.q.shift());}
function amgFotoPide(p){return new Promise(function(ok){AMGF.q.push({p:p,ok:ok});amgFotoSig();});}
/* quita del equipo lo que ya no debo ver o ya no existe */
function amgSobran(K,posts,amigos,yo,ahora){var al={},ids={},ult=posts.length>9?+new Date(posts[posts.length-1].t):0;al[yo]=1;
  amigos.forEach(function(a){if(a.estado==="ok")al[a.alias]=1;});posts.forEach(function(p){if(p.foto)ids[amgFotoClave(p)]=1;});
  return K.filter(function(k){var p=String(k).split("|");if(p[0]!=="f")return false;var t=+new Date(p[2]);
    return !al[p[3]]||!(ahora-t<30*864e5)||(t>=ult&&!ids[k]);});}
function amgPoda(){return amgDbClaves().then(function(K){if(AMG.yo)amgSobran(K,AMG.posts,AMG.amigos,AMG.yo.alias,Date.now()).forEach(amgDbQuita);});}

/* ---------- fotos de perfil ---------- */
function avUrl(al){return al&&AV.m[al]?AV.m[al].u:"";}
function avBlob(b){var s=atob(b),a=new Uint8Array(s.length);for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return URL.createObjectURL(new Blob([a],{type:"image/jpeg"}));}
/* cambia el juego completo de fotos; las que ya no se usan se sueltan un poco después, cuando la pantalla ya se pintó */
function avPon(m){var v=[];Object.keys(AV.m).forEach(function(k){if(!m[k]||m[k].u!==AV.m[k].u)v.push(AV.m[k].u);});AV.m=m;
  if(v.length)setTimeout(function(){v.forEach(function(u){URL.revokeObjectURL(u);});},5000);}
function avSan(L){return (Array.isArray(L)?L:[]).map(function(x){return x&&typeof x.alias==="string"&&/^[a-z0-9_.]{3,20}$/.test(x.alias)&&+x.v>0?{alias:x.alias,v:+x.v,f:amgJpg(x.f,56000)}:null;}).filter(Boolean);}
function avLee(){return amgDbClaves().then(function(K){return Promise.all(K.filter(function(k){return /^a\|/.test(k);}).map(function(k){var p=k.split("|");
    return amgDbLee(k).then(function(b){b=amgJpg(b,56000);return b?{al:p[1],v:+p[2],u:avBlob(b)}:null;});}));})
  .then(function(L){var m={};L.forEach(function(x){if(x)m[x.al]={v:x.v,u:x.u};});avPon(m);if(L.length)amgSuave();}).catch(function(){});}
/* pide solo las que cambiaron; la nube contesta por cada foto que puedo ver su versión, y la imagen si no la tengo */
function avCarga(){return (AV.leido||Promise.resolve()).then(function(){var t={};Object.keys(AV.m).forEach(function(k){t[k]=AV.m[k].v;});return amgRpc("amg_fp_lista",{p_tengo:t});})
  .then(function(j){var on=AV.on,m={},K={},cam=0;AV.on=true;avSan(j).forEach(function(x){var a=AV.m[x.alias];
      if(a&&a.v===x.v)m[x.alias]=a;else if(x.f){m[x.alias]={v:x.v,u:avBlob(x.f)};cam=1;amgDbPon("a|"+x.alias+"|"+x.v,x.f);}else return;K["a|"+x.alias+"|"+x.v]=1;});
    if(Object.keys(AV.m).some(function(k){return !m[k];}))cam=1;avPon(m);
    amgDbClaves().then(function(L){L.forEach(function(k){if(/^a\|/.test(k)&&!K[k])amgDbQuita(k);});});
    if(cam||!on)amgSuave();},function(){});}

/* ---------- elegir y recortar mi foto (hoja #lb) ---------- */
function avAbre(){AV.n={b:null,z:1,x:0,y:0,err:"",busy:false};AMG.lbp=null;if($("lb").hidden)lbFrom=document.activeElement;avPinta();$("lb").hidden=false;var x=$("lbbox").querySelector("[data-close]");if(x)x.focus();}
function avPinta(){var N=AV.n,y=AMG.yo;if(!N||!y)return;var hay=!!avUrl(y.alias),dis=N.busy?' disabled':'';
  $("lbbox").innerHTML='<div class="h"><h3 id="lbt">Foto de perfil</h3><button class="x" type="button" data-close aria-label="Cerrar">'+ic("x")+'</button></div><div class="amg avn">'+
    (N.b?'<canvas id="avcv" width="512" height="512" tabindex="0" role="img" aria-label="Vista previa de tu foto. Muévela con las flechas."></canvas><p class="small muted">Arrastra la foto para acomodarla.</p><label class="amgf"><span>Acercar</span><input id="avz" type="range" min="1" max="4" step="0.05" value="'+N.z+'"></label>':
      '<div class="avya">'+amgAv(y.nombre,y.color,"xl",y.alias)+'</div>')+
    (N.err?'<p class="small amgmsg" role="alert">'+esc(N.err)+'</p>':'')+
    '<div class="gbtns">'+(N.b?'<button type="button" class="btn pri" data-av="guardar"'+dis+'>'+(N.busy?'Subiendo…':'Usar esta foto')+'</button>':'')+
      '<label class="btn '+(N.b?'ghost':'pri')+'">'+(N.b||hay?'Elegir otra':'Elegir foto')+'<input type="file" class="fpick" accept="image/*" data-avf="1"'+dis+'></label>'+
      (hay&&!N.b?'<button type="button" class="btn ghost amgwarn" data-av="quitar"'+dis+'>Quitar foto</button>':'')+'</div>'+
    '<p class="small muted">Es opcional y solo la ven las personas que aceptas como amigos. Usa una foto tuya. Puedes cambiarla o quitarla cuando quieras.</p></div>';
  avDibuja();}
/* recorte: cuadro de lado min(ancho, alto)/zoom con centro en (x, y); regresa [x0, y0, lado] y deja el centro dentro de la foto */
function avCorte(N,w,h){var l=Math.min(w,h)/N.z;N.x=Math.max(l/2,Math.min(w-l/2,N.x));N.y=Math.max(l/2,Math.min(h-l/2,N.y));return [N.x-l/2,N.y-l/2,l];}
function avDraw(c,S){var N=AV.n,k=avCorte(N,N.b.width,N.b.height),g=c.getContext("2d");g.imageSmoothingQuality="high";g.fillStyle="#fff";g.fillRect(0,0,S,S);g.drawImage(N.b,k[0],k[1],k[2],k[2],0,0,S,S);}
function avDibuja(){var c=$("avcv");if(c&&AV.n&&AV.n.b)avDraw(c,c.width);}
function avMueve(dx,dy){var N=AV.n;if(!N||!N.b)return;var l=Math.min(N.b.width,N.b.height)/N.z;N.x-=dx*l;N.y-=dy*l;avDibuja();}
function avElige(f){var N=AV.n;if(!N||!f)return;function mal(t){N.err=t;if(AV.n===N&&!$("lb").hidden)avPinta();}
  if(f.size>40*1048576){mal("Esa foto es demasiado grande");return;}
  var u=URL.createObjectURL(f),im=new Image();
  im.onload=function(){var w=im.naturalWidth,h=im.naturalHeight,k=Math.min(1,1024/Math.min(w,h));
    if(!(Math.min(w,h)>=64)||Math.max(w,h)/Math.min(w,h)>8){URL.revokeObjectURL(u);mal("Esa foto es muy chica o muy alargada. Prueba con otra.");return;}
    var c=document.createElement("canvas");c.width=Math.round(w*k);c.height=Math.round(h*k);var g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
    N.b=c;N.z=1;N.x=c.width/2;N.y=c.height/2;N.err="";if(AV.n===N&&!$("lb").hidden)avPinta();};
  im.onerror=function(){URL.revokeObjectURL(u);mal("No pude leer esa foto. Prueba con otra (JPG o PNG)");};im.src=u;}
function avSube(b){var N=AV.n,al=AMG.yo&&AMG.yo.alias;if(!N||N.busy||!al)return;N.busy=true;N.err="";avPinta();
  amgRpc("amg_fp_poner",{p_foto:b}).then(function(v){var m=Object.assign({},AV.m),viejo=m[al];delete m[al];if(viejo)amgDbQuita("a|"+al+"|"+viejo.v);
      if(b&&+v>0){m[al]={v:+v,u:avBlob(b)};amgDbPon("a|"+al+"|"+(+v),b);}avPon(m);
      if(AV.n===N){AV.n=null;if(!$("lb").hidden)closeLB();}toast(b?"Foto de perfil guardada":"Foto de perfil quitada");if(amgEnVista())amgPinta();},
    function(e){N.busy=false;N.err=amgErr(e);if(AV.n===N&&!$("lb").hidden)avPinta();});}
function avGuarda(){var N=AV.n;if(!N||!N.b||N.busy)return;var c=document.createElement("canvas"),b=null;c.width=c.height=256;avDraw(c,256);
  [0.85,0.7,0.5].some(function(q){b=amgJpg(c.toDataURL("image/jpeg",q).split(",")[1],54000);return !!b;});
  if(!b){N.err=AMG_E.foto;avPinta();return;}avSube(b);}

(function(){if(typeof document==="undefined")return;var p=null;
  document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-av]");if(!b)return;var a=b.dataset.av;if(a==="abrir")avAbre();else if(a==="guardar")avGuarda();else if(a==="quitar")avSube(null);});
  document.addEventListener("change",function(e){var t=e.target;if(t&&t.dataset&&t.dataset.avf)avElige(t.files&&t.files[0]);});
  document.addEventListener("input",function(e){if(e.target.id==="avz"&&AV.n){AV.n.z=Math.max(1,Math.min(4,+e.target.value||1));avDibuja();}});
  document.addEventListener("pointerdown",function(e){if(e.target.id!=="avcv")return;p=[e.clientX,e.clientY];try{e.target.setPointerCapture(e.pointerId);}catch(x){}});
  document.addEventListener("pointermove",function(e){if(!p||e.target.id!=="avcv")return;var w=e.target.clientWidth||1;avMueve((e.clientX-p[0])/w,(e.clientY-p[1])/w);p=[e.clientX,e.clientY];});
  ["pointerup","pointercancel"].forEach(function(n){document.addEventListener(n,function(){p=null;});});
  document.addEventListener("keydown",function(e){if(e.target.id!=="avcv")return;var d={ArrowLeft:[-.05,0],ArrowRight:[.05,0],ArrowUp:[0,-.05],ArrowDown:[0,.05]}[e.key];if(d){avMueve(d[0],d[1]);e.preventDefault();}});
  /* al abrir la app se trae Amigos por detrás, así la pestaña ya está lista; al volver a la app, si pasó un rato */
  setTimeout(amgLeeCache,0);
  function vivo(){return amgOn()&&!!amgYoLocal()&&!!niaSes()&&!document.hidden;}
  setTimeout(function(){if(vivo()&&!AMG.t0)amgCarga();},1200);
  document.addEventListener("visibilitychange",function(){if(vivo()&&Date.now()-AMG.t0>(amgEnVista()?60000:300000))amgCarga();});
})();
if(typeof module!=="undefined")module.exports={amgSobran:amgSobran,amgJpg:amgJpg,avSan:avSan,avCorte:avCorte};
