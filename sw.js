/* versión cc65f3172d: cada build cambia este número y el teléfono baja la app nueva */
var V="cc65f3172d",C="pv-"+V,FILES=["manifest.webmanifest","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png"];
/* imágenes de ejercicios: en su propia caché, que no se borra al cambiar de versión (cada imagen nueva lleva otro nombre) */
var IMGC="pvimg",IMGS="58209a8891 ef930b492a 6fc887db89 438f2624d0 cc27c5b5ff 259a20e892 d04e1d258a 52acd72e94 fc78147085 a182cc1fa3 8928e9fc71 17a7f3244d 40ec935301 9a0d2fe078 4733fd5af3 ae29d3662c 1facf8acd7 5ef836a13f 6562ac2dcf 8002823f96 f1ff0b4858 6e84bc9381 fcdbe16dff 71d5799c02 9feb1bab06 eddcbc5cac 61e003aa95 3f3a71a4bc 4656628957 0b67701bb8 c0103c3df3 d32f5ee800 c604d9775f 40d709dfa3 bfb759e4e8 130a9259c9 9ced978f01 df93339235 008536b857 355fc01397 d8ca41aba9 844ba47647 cf44867f4f 2c6f85ee50 bec78746d8 5b8207aec2 955db7d615 e86564d593 cffa756424 0e33760082 2854f5d04b 85263b7b1a ddba0fe76a 135dfc48ee 20b0534e84 82a1541e7d ab1aa3d854 e7635e7843 978bcdffc4 8371076683 bc352b568c eb78475759 1faa0dddeb d213fa2aef a195c6e888 d94bb63bca 48f6733ad5 09bb5f4557 148886adec ea3deeedc4 13440bee76 c74d1c28d6 de13f86cc4 9c3c3d8bc7 288c60f7df c4f007e808 d541855809 5ccf0d5cee c32ad3f8e0 9fa7bf1e8f f96fe9aaa9 d1793123a5 ac7eeb0738 657013f878 85856af33a 65eeabc6e1 e385abbdf5 907a0550a9".split(" ").map(function(h){return "ex/r-"+h+".jpg";});
/* modelo de «Cómo hacerlo»: también en su caché; el ?v= cambia cuando cambian los datos */
var MODC="pvmod",MODS=["cuerpo","modelos"].map(function(f){return "ex/"+f+".json?v=c8d84387af";});
var WAIT=3000,FONTS="pv-fonts",INICIO=new URL("./",location.href).href;
/* la app nueva se baja sin pasar por la caché del navegador y solo se acepta si trae la huella de esta versión;
   si no (servidor a medias, wifi del gym), la instalación falla, sigue la versión de antes y se reintenta después */
self.addEventListener("install",function(e){self.skipWaiting();e.waitUntil(caches.open(C).then(function(c){
  return Promise.all([fetch(INICIO,{cache:"no-store",credentials:"same-origin"}).then(function(r){return r.clone().text().then(function(t){
    if(!ok(r)||t.indexOf("<!--pv-v:"+V+"-->")<0)throw new Error("no es esta versión");return c.put(INICIO,r);});}),
    c.addAll(FILES.map(function(f){return new Request(f,{cache:"no-cache"});}))]);}));});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==C&&k!==FONTS&&k!==IMGC&&k!==MODC&&k!==CAM;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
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
function imagen(e){var req=e.request;return caches.open(IMGC).then(function(c){return c.match(req,{ignoreSearch:true}).then(function(h){if(h)return h;
  return fetch(req).then(function(r){if(ok(r))c.put(req,r.clone()).catch(function(){});return r;});});});}
/* con la app ya abierta: baja las imágenes de la rutina que falten, de 4 en 4, y quita las que ya no se usan */
function bajaImgs(){return caches.open(IMGC).then(function(c){return c.keys().then(function(ks){var ya={},quiero={};
  ks.forEach(function(k){ya[k.url]=1;});var urls=IMGS.map(function(f){return new URL(f,location.href).href;});urls.forEach(function(u){quiero[u]=1;});
  var L=urls.filter(function(u){return !ya[u];});
  function una(){var u=L.shift();if(!u)return Promise.resolve();return fetch(u).then(function(r){if(ok(r))return c.put(u,r);}).catch(function(){L=[];}).then(una);}
  return Promise.all([una(),una(),una(),una()].concat(ks.filter(function(k){return /\/ex\/r-/.test(k.url)&&!quiero[k.url];}).map(function(k){return c.delete(k);})));});});}
self.addEventListener("message",function(e){if(e.data&&e.data.pvimg)e.waitUntil(bajaImgs().catch(function(){}).then(bajaMod));});
/* modelo: la copia guardada con ese mismo ?v=; si no está, internet (y se borra la anterior); sin señal, la anterior */
function modelo(req){return caches.open(MODC).then(function(c){return c.match(req).then(function(h){if(h)return h;
  return fetch(req).then(function(r){if(!ok(r))return r;var cp=r.clone();
    return c.delete(req,{ignoreSearch:true}).then(function(){return c.put(req,cp);}).catch(function(){}).then(function(){return r;});},
    function(){return c.match(req,{ignoreSearch:true}).then(function(v){return v||Response.error();});});});});}
function bajaMod(){return MODS.reduce(function(p,f){return p.then(function(){return modelo(new Request(new URL(f,location.href).href));});},Promise.resolve()).catch(function(){});}
/* letras de Google: se guardan la primera vez y después salen de la copia (sin internet no bloquean la pantalla) */
function letras(e){var req=e.request;return caches.open(FONTS).then(function(c){return c.match(req).then(function(h){if(h)return h;
  return Promise.race([fetch(req).then(function(r){if(r&&(r.ok||r.type==="opaque"))c.put(req,r.clone()).catch(function(){});return r;}),
    new Promise(function(_,no){setTimeout(no,WAIT);})]).catch(function(){
      return /googleapis/.test(req.url)?new Response("",{headers:{"Content-Type":"text/css"}}):Response.error();});});});}
self.addEventListener("fetch",function(e){if(e.request.method!=="GET")return;var u=new URL(e.request.url);
  /* ?pvfresh: la página misma busca la versión nueva (src/app.js, verChk); va directo a internet, sin copia */
  if(u.origin===location.origin){if(u.searchParams.has("pvfresh"))return;
    if(u.href.indexOf(CAMURL)===0){e.respondWith(camara(e,u.href.indexOf(CAMURL+"ia/")===0));return;}
    if(/\/ex\/(cuerpo|modelos)\.json$/.test(u.pathname)){e.respondWith(modelo(e.request));return;}
    e.respondWith(/\/ex\/[^\/]+\.jpg$/.test(u.pathname)?imagen(e):app(e));return;}
  if(u.hostname==="fonts.googleapis.com"||u.hostname==="fonts.gstatic.com")e.respondWith(letras(e));});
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
