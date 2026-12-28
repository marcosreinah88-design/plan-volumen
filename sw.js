/* versión 2c89230bae: cada build cambia este número y el teléfono baja la app nueva */
var V="2c89230bae",C="pv-"+V,FILES=["manifest.webmanifest","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png"];
/* fotos de ejercicios: en su propia caché, que no se borra al cambiar de versión; el ?v= cambia cuando cambian las fotos */
var IMGC="pvimg",IMGV="5412302432";
/* modelo de «Cómo hacerlo»: también en su caché; el ?v= cambia cuando cambian los datos */
var MODC="pvmod",MODS=["cuerpo","modelos"].map(function(f){return "ex/"+f+".json?v=0e0caddab7";});
/* letras (fuentes/): en su caché, que no se borra con cada versión. Sin "pv-" al inicio, como CAM */
var WAIT=3000,FONTS="pvletra-1",LETRAS=["fuentes/big-shoulders-display-latin.woff2", "fuentes/instrument-sans-latin.woff2"],INICIO=new URL("./",location.href).href;
/* la app nueva se baja sin pasar por la caché del navegador y solo se acepta si trae la huella de esta versión;
   si no (servidor a medias, wifi del gym), la instalación falla, sigue la versión de antes y se reintenta después */
self.addEventListener("install",function(e){self.skipWaiting();e.waitUntil(caches.open(C).then(function(c){
  return Promise.all([fetch(INICIO,{cache:"no-store",credentials:"same-origin"}).then(function(r){return r.clone().text().then(function(t){
    if(!ok(r)||t.indexOf("<!--pv-v:"+V+"-->")<0)throw new Error("no es esta versión");return c.put(INICIO,r);});}),
    c.addAll(FILES.map(function(f){return new Request(f,{cache:"no-cache"});}))]);}));});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==C&&k!==FONTS&&k!==IMGC&&k!==MODC&&k!==CAM;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
var ESC=new URL("escaner/",INICIO).href;
var CAM="pvcam-0.10.35",CAMURL=new URL("camara/",INICIO).href;  /* sin "pv-" al inicio: verChk() guarda la app en todas las pv-* */
/* cámara de técnica (camara/): página aparte. Su programa (camara/ia/, unos 20 MB) se guarda la primera vez que se abre, no antes, y
   no se borra con cada versión de la app; la página se pide a internet y, sin señal, sale la copia. */
function camara(e,ia){var req=e.request,k=ia?req:CAMURL;return caches.open(CAM).then(function(c){
  function copia(){return c.match(k).then(function(r){return r||Response.error();});}
  function red(){return fetch(req.url,{cache:ia?"default":"no-store",credentials:"same-origin"}).then(function(r){
    if(!ok(r))return ia?r:copia();
    var cp=r.clone();if(ia){e.waitUntil(c.put(k,cp).catch(function(){}));return r;}
    return r.clone().text().then(function(t){if(t.indexOf("<!--pv-camara-->")<0)return copia();return c.put(k,cp).then(function(){return r;},function(){return r;});});});}
  if(ia)return c.match(k).then(function(r){return r||red();});
  return Promise.race([red(),new Promise(function(_,no){setTimeout(no,WAIT);})]).catch(copia);});}
function ok(r){return r&&r.ok&&r.type==="basic"&&!r.redirected;}
/* la app de verdad trae la marca pv-app; si no (página del wifi, error), no se guarda ni se muestra */
function revisar(r,nav){if(!ok(r))return Promise.resolve(false);if(!nav)return Promise.resolve(true);
  return r.clone().text().then(function(t){return t.indexOf("<!--pv-app-->")>=0;},function(){return false;});}
/* Arranque: la app abre SIEMPRE de la copia guardada, sin esperar a internet (antes bajaba ~1.7 MB en cada apertura).
   La versión nueva llega aparte: el navegador revisa sw.js al abrir y la página revisa el manifest (verChk en src/app.js).
   A internet solo se va si no hay copia. */
function app(e){var req=e.request,nav=req.mode==="navigate",key=nav?INICIO:req;
  return caches.open(C).then(function(c){return c.match(key,{ignoreSearch:true}).then(function(h){if(h)return h;
    return fetch(nav?INICIO:req).then(function(r){return revisar(r,nav).then(function(b){if(b)c.put(key,r.clone()).catch(function(){});return r;});});});});}
function imagen(e){var req=e.request;return caches.open(IMGC).then(function(c){return c.match(req).then(function(h){if(h)return h;
  return fetch(req).then(function(r){if(ok(r))c.put(req,r.clone()).catch(function(){});return r;},
    function(){return c.match(req,{ignoreSearch:true}).then(function(v){return v||Response.error();});});});});}
/* con la app ya abierta: baja las fotos de tu rutina que falten (la página manda cuáles), de 4 en 4; si bajaron todas, quita las de antes */
function bajaImgs(L){var re=new RegExp("^ex/m-[a-z0-9-]+-[01]\\.webp\\?v="+IMGV+"$");
  L=(Array.isArray(L)?L:[]).filter(function(f){return typeof f==="string"&&re.test(f);}).slice(0,300).map(function(f){return new URL(f,location.href).href;});if(!L.length)return Promise.resolve();
  return caches.open(IMGC).then(function(c){return c.keys().then(function(ks){var ya={},mal=false;ks.forEach(function(k){ya[k.url]=1;});L=L.filter(function(u){return !ya[u];});
  function una(){var u=L.shift();if(!u)return Promise.resolve();return fetch(u).then(function(r){if(!ok(r))throw 0;return c.put(u,r);}).catch(function(){mal=true;L=[];}).then(una);}
  return Promise.all([una(),una(),una(),una()]).then(function(){return mal?null:Promise.all(ks.filter(function(k){return k.url.slice(-IMGV.length-3)!=="?v="+IMGV;}).map(function(k){return c.delete(k);}));});});});}
self.addEventListener("message",function(e){if(e.data&&e.data.pvimg)e.waitUntil(bajaImgs(e.data.fotos).catch(function(){}).then(bajaMod).then(function(){return bajaEsc(e.data.esc);}).then(function(){return bajaLang(e.data.lang);}).then(function(){return Promise.all(LETRAS.map(function(f){return letras(new Request(new URL(f,INICIO).href)).catch(function(){});}));}));});
/* idioma: el diccionario que usa la página, para tenerlo sin internet desde la primera vez */
function bajaLang(f){return typeof f==="string"&&/^ex\/lang-[a-z]{2}\.json\?v=[0-9a-f]{10}$/.test(f)?modelo(new Request(new URL(f,location.href).href)).catch(function(){}):null;}
/* modelo: la copia guardada con ese mismo ?v=; si no está, internet (y se borra la anterior); sin señal, la anterior */
function modelo(req){return caches.open(MODC).then(function(c){return c.match(req).then(function(h){if(h)return h;
  return fetch(req).then(function(r){if(!ok(r))return r;var cp=r.clone();
    return c.delete(req,{ignoreSearch:true}).then(function(){return c.put(req,cp);}).catch(function(){}).then(function(){return r;});},
    function(){return c.match(req,{ignoreSearch:true}).then(function(v){return v||Response.error();});});});});}
function bajaMod(){return MODS.reduce(function(p,f){return p.then(function(){return modelo(new Request(new URL(f,location.href).href));});},Promise.resolve()).catch(function(){});}
/* escáner sin internet: la lista la manda la página (solo a quien ve el escáner); modelo() no vuelve a bajar lo que ya está */
function bajaEsc(L){return (Array.isArray(L)?L:[]).filter(function(f){return typeof f==="string"&&/^escaner\/(\?v=[0-9a-f]{10}|mx\.txt\?v=[0-9a-f]{10}|zx-[0-9.]+\/zxing(\.js|_reader\.wasm))$/.test(f);}).slice(0,6).reduce(function(p,f){
  return p.then(function(){return modelo(new Request(new URL(f,location.href).href)).catch(function(){});});},Promise.resolve());}
/* letras: salen de la copia; si no está, internet y se guarda */
function letras(req){return caches.open(FONTS).then(function(c){return c.match(req).then(function(h){return h||
  fetch(req).then(function(r){if(ok(r))c.put(req,r.clone()).catch(function(){});return r;});});});}
self.addEventListener("fetch",function(e){if(e.request.method!=="GET")return;var u=new URL(e.request.url);
  /* ?pvfresh: la página misma busca la versión nueva (src/app.js, verChk); va directo a internet, sin copia */
  if(u.origin===location.origin){if(u.searchParams.has("pvfresh")||/\/(aviso|terminos|licencias)\.html$/.test(u.pathname))return;
    if(u.href.indexOf(CAMURL)===0){e.respondWith(camara(e,u.href.indexOf(CAMURL+"ia/")===0));return;}
    /* escáner: se guarda la primera vez que se abre, para leer códigos sin internet */
    if(u.href.indexOf(ESC)===0){e.respondWith(modelo(new Request(u.href)));return;}
    if(/\/ex\/(cuerpo|modelos|lang-[a-z]{2})\.json$/.test(u.pathname)){e.respondWith(modelo(e.request));return;}
    if(/\/fuentes\/[a-z-]+\.woff2$/.test(u.pathname)){e.respondWith(letras(e.request));return;}
    e.respondWith(/\/ex\/[^\/]+\.webp$/.test(u.pathname)?imagen(e):app(e));}});
/* avisos: los manda la nube (función "avisos" de Supabase) con solo un código {k}; el texto vive en este celular
   (IndexedDB "pv-avisos", lo guarda src/avisos.js). El sistema viejo (GitHub Actions) mandaba {t,b,tag} y sigue sirviendo.
   Safari exige mostrar SIEMPRE un aviso por cada push: si el texto no aparece en 3 s, sale uno genérico. */
function avTexto(k){return Promise.race([new Promise(function(ok){try{var r=indexedDB.open("pv-avisos",1);
  r.onupgradeneeded=function(){if(!r.result.objectStoreNames.contains("t"))r.result.createObjectStore("t");};
  r.onsuccess=function(){var db=r.result;try{var q=db.transaction("t").objectStore("t").get(k);q.onsuccess=function(){db.close();ok(q.result||null);};q.onerror=function(){db.close();ok(null);};}catch(x){db.close();ok(null);}};
  r.onerror=function(){ok(null);};}catch(x){ok(null);}}),new Promise(function(ok){setTimeout(function(){ok(null);},3000);})]);}
self.addEventListener("push",function(e){var d={};try{d=e.data?e.data.json():{};}catch(x){d={t:"Plan de Volumen",b:e.data?e.data.text():""};}
  var p=d&&typeof d.k==="string"?avTexto(d.k).then(function(x){return x&&x.t?{t:x.t,b:x.b,tag:x.g||d.k}:{t:"Plan de Volumen",b:"Tienes un pendiente. Toca para verlo.",tag:d.k};}):Promise.resolve(d);
  e.waitUntil(p.then(function(d){return self.registration.showNotification(String(d.t||"Plan de Volumen").slice(0,80),{body:String(d.b||"").slice(0,200),tag:d.tag?String(d.tag).slice(0,40):undefined,icon:"icons/icon-192.png",badge:"icons/icon-192.png",data:{url:"./"}});}));});
self.addEventListener("notificationclick",function(e){e.notification.close();e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(function(cs){for(var i=0;i<cs.length;i++){if("focus" in cs[i])return cs[i].focus();}return self.clients.openWindow("./");}));});
