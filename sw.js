/* versión 1cf980b51d: cada build cambia este número y el teléfono baja la app nueva */
var C="pv-1cf980b51d",FILES=["./","manifest.webmanifest","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png"];
self.addEventListener("install",function(e){self.skipWaiting();e.waitUntil(caches.open(C).then(function(c){return c.addAll(FILES);}));});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==C&&k!=="pv-fonts"&&k!==CAM;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
/* Arranque sin internet o con señal mala: la app se pide a internet, pero si no contesta en 3 s
   (o falla, o regresa una página rara del wifi del gym) se abre la copia guardada. La versión nueva
   se sigue bajando en segundo plano y queda lista para la próxima vez. */
var WAIT=3000,FONTS="pv-fonts",CAM="pv-camara-0.10.35";
/* cámara de técnica (camara/): página aparte. Su programa (camara/ia/, unos 20 MB) se guarda la primera vez que se abre, no antes, y
   no se borra con cada versión de la app; la página se pide a internet y, sin señal, sale la copia. */
function camara(e,ia){var req=e.request,k=ia?req:new URL("camara/",self.registration.scope).href;return caches.open(CAM).then(function(c){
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
function guardar(req,r,nav){return revisar(r,nav).then(function(b){if(!b)return null;var cp=r.clone();caches.open(C).then(function(c){return c.put(req,cp);}).catch(function(){});return r;});}
function copia(req,nav){return caches.match(req,{ignoreSearch:true}).then(function(r){return r||(nav?caches.match("index.html").then(function(x){return x||caches.match("./");}):undefined);});}
function app(e){var req=e.request,nav=req.mode==="navigate",key=nav?new Request(new URL("./",location.href).href):req;
  var red=fetch(req.url,{cache:"no-store",credentials:"same-origin"}).then(function(r){return guardar(key,r,nav);});
  e.waitUntil(red.catch(function(){}));
  return new Promise(function(res){var listo=false,t;
    function deCopia(){if(listo)return;copia(key,nav).then(function(r){if(listo)return;if(r){listo=true;clearTimeout(t);res(r);}});}
    t=setTimeout(deCopia,WAIT);
    red.then(function(r){if(listo)return;if(r){listo=true;clearTimeout(t);res(r);}else{copia(key,nav).then(function(c){if(listo)return;listo=true;clearTimeout(t);res(c||Response.error());});}},
      function(){copia(key,nav).then(function(c){if(listo)return;listo=true;clearTimeout(t);res(c||Response.error());});});});}
/* letras de Google: se guardan la primera vez y después salen de la copia (sin internet no bloquean la pantalla) */
function letras(e){var req=e.request;return caches.open(FONTS).then(function(c){return c.match(req).then(function(h){if(h)return h;
  return Promise.race([fetch(req).then(function(r){if(r&&(r.ok||r.type==="opaque"))c.put(req,r.clone()).catch(function(){});return r;}),
    new Promise(function(_,no){setTimeout(no,WAIT);})]).catch(function(){
      return /googleapis/.test(req.url)?new Response("",{headers:{"Content-Type":"text/css"}}):Response.error();});});});}
self.addEventListener("fetch",function(e){if(e.request.method!=="GET")return;var u=new URL(e.request.url);
  /* ?pvfresh: la página misma busca la versión nueva (src/app.js, verChk); va directo a internet, sin copia */
  if(u.origin===location.origin){if(u.searchParams.has("pvfresh"))return;
    var cp=new URL("camara/",self.registration.scope).pathname;
    if(u.pathname.indexOf(cp)===0){e.respondWith(camara(e,u.pathname.indexOf(cp+"ia/")===0));return;}
    e.respondWith(app(e));return;}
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
