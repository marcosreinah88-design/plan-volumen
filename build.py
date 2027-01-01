"""Arma la app instalable para GitHub Pages: lee src/ y escribe index.html, manifest, sw.js e íconos en la raíz.
Uso: python3 build.py  (necesita Pillow para los íconos y Node para aviso.html y terminos.html)"""
import json,os,io,hashlib
from PIL import Image,ImageDraw
base=os.path.dirname(os.path.abspath(__file__))+'/'
out=base;os.makedirs(out+'icons',exist_ok=True)
t=open(base+'src/app.html',encoding='utf-8').read()
css=open(base+'src/app.css',encoding='utf-8').read()
js=open(base+'src/app.js',encoding='utf-8').read().replace('/*DIET*/',open(base+'src/diet.js',encoding='utf-8').read())
assert js.count('/*IDIOMA*/')==1
js=js.replace('/*IDIOMA*/',open(base+'src/idioma.js',encoding='utf-8').read())
assert js.count('/*PERFIL*/')==1
js=js.replace('/*PERFIL*/',open(base+'src/perfil.js',encoding='utf-8').read())
# fase 2 de la app pública: biblioteca, banco de platillos, generadores y bienvenida
assert js.count('/*FASE2*/')==1
# los datos y generadores van antes de diet.js (la dieta generada del perfil usa el banco de platillos); la bienvenida, al final
assert js.count('/*DATOS2*/')==1
js=js.replace('/*DATOS2*/','\n'.join(open(base+'src/'+f,encoding='utf-8').read() for f in ['biblioteca.js','platillos.js','gen-rutina.js','gen-dieta.js']))
js=js.replace('/*FASE2*/','\n'.join(open(base+'src/'+f,encoding='utf-8').read() for f in ['legal.js','gustos.js','bienvenida.js','cambio.js','cambiar.js','horario.js','cocina.js','metas.js','tomas.js','pausa.js','zonas.js','deportes.js','mosaicos.js','yoga.js','series.js','correr.js','natacion.js','bici.js','equipo.js','rounds.js','armar.js','armar-dieta.js','crear.js','viaje.js','mapa.js','gps.js','nube.js','nutriologo.js','borrar.js','avisos.js','amigos.js','amigos-foto.js','amigos-seguro.js','cuenta.js','juntos.js','retos.js','efectos.js','comida.js','fuerza.js','cuerpo.js','resumen.js','entrenador.js','buscar.js','hevy.js','entreno.js','orden.js','camara/ejercicios.js','tecnica.js','modelo.js','escaner.js']))
# nube (paso 8): el Project URL de Supabase de src/nube.js va a la CSP; vacío = sin nutriólogo IA
import re
_nube=re.search(r'var NUBE=\{url:"([^"]*)",pub:"([^"]*)",ts:"([^"]*)"\};',open(base+'src/nube.js',encoding='utf-8').read())
assert _nube, 'src/nube.js sin NUBE'
NUBE_URL=_nube.group(1)
assert NUBE_URL=='' or re.fullmatch(r'https://[a-z0-9]+\.supabase\.co',NUBE_URL), 'NUBE.url debe ser https://<proyecto>.supabase.co'
# CAPTCHA (Cloudflare Turnstile): con Site key, la CSP deja cargar su script y su marco, y nada más de Cloudflare
NUBE_TS=_nube.group(3)
assert NUBE_TS=='' or (NUBE_URL and re.fullmatch(r'[0-9]x[0-9A-Za-z_-]{20,}',NUBE_TS)), 'NUBE.ts debe ser la Site key de Turnstile'
TS_HOST=' https://challenges.cloudflare.com' if NUBE_TS else ''
# cuenta: con Client ID de Google o Microsoft (CTA_ID en src/legal.js) se puede hablar con el Drive o el OneDrive de la persona
_cid=re.search(r'var CTA_ID=\{google:"([^"]*)",azure:"([^"]*)"\}',open(base+'src/legal.js',encoding='utf-8').read())
assert _cid, 'src/legal.js sin CTA_ID'
assert re.fullmatch(r'([0-9]+-[0-9a-z]+\.apps\.googleusercontent\.com)?',_cid.group(1)) and re.fullmatch(r'([0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12})?',_cid.group(2)), 'CTA_ID: solo el Client ID, nunca un secreto'
NB_HOST=(' https://www.googleapis.com' if _cid.group(1) else '')+(' https://login.microsoftonline.com https://graph.microsoft.com' if _cid.group(2) else '')
# aviso.html, terminos.html y licencias.html: los textos de src/legal.js en páginas sueltas (necesita Node)
import subprocess
subprocess.run(['node',base+'src/legal-paginas.js'],check=True)
assert js.count('var PWA=false;')==1
js=js.replace('var PWA=false;','var PWA=true;')
data=json.load(open(base+'src/data.json',encoding='utf-8'))
# Fotos de los ejercicios: salen de nuestro modelo (src/modelo/fotos.js) y viven en ex/m-<id>-0.webp y -1.webp. Las de data.json (base64)
# solo las usa el artefacto de Claude: aquí queda el hueco, porque sanDoc() revisa los índices.
import base64,glob
data['img']=['']*len(data['img'])
FOTOS=sorted(glob.glob(out+'ex/m-*.webp'))
assert FOTOS,'faltan las fotos: node src/modelo/fotos.js'
IMV=hashlib.sha1(b'\0'.join(os.path.basename(f).encode()+hashlib.sha1(open(f,'rb').read()).digest() for f in FOTOS)).hexdigest()[:10]
_de={k:v['de'] for k,v in json.load(open(out+'ex/modelos.json',encoding='utf-8'))['m'].items() if v.get('de')}
assert js.count('var IM_V="",IM_A={};')==1
js=js.replace('var IM_V="",IM_A={};','var IM_V="'+IMV+'",IM_A='+json.dumps(_de,separators=(',',':'))+';')
# «Cómo hacerlo»: el cuerpo y los movimientos (los arma src/modelo/) se piden al abrir la hoja, con su huella para no usar una copia vieja
MODV=hashlib.sha1(b'\0'.join(open(out+'ex/'+f+'.json','rb').read() for f in ('cuerpo','modelos'))).hexdigest()[:10]
assert js.count('var MD_V="",')==1
js=js.replace('var MD_V="",','var MD_V="'+MODV+'",')
# escáner de productos (escaner/): página aparte dentro de un marco, con su propia CSP (cámara y WebAssembly; solo habla con este mismo sitio).
# escaner/zx-3.1.9/ trae zxing-wasm tal cual (no lo arma este script). Su huella va en el ?v= del marco.
ej=open(base+'src/escaner/lector.js',encoding='utf-8').read();assert '</script' not in ej
ecsp=("default-src 'none'; script-src 'self' 'wasm-unsafe-eval' 'sha256-"+base64.b64encode(hashlib.sha256(ej.encode('utf-8')).digest()).decode()+"'; "
      "style-src 'unsafe-inline'; img-src 'none'; media-src 'self' blob:; connect-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'")
eh=open(base+'src/escaner/escaner.html',encoding='utf-8').read().replace('/*JS*/',ej).replace('%%CSP%%',ecsp)
open(out+'escaner/index.html','w',encoding='utf-8').write(eh)
assert js.count('var PR_MAX=300,')==1
js=js.replace('var PR_MAX=300,','var PR_V="'+hashlib.sha1(eh.encode()).hexdigest()[:10]+'",PR_DV="'+hashlib.sha1(open(out+'escaner/mx.txt','rb').read()).hexdigest()[:10]+'",PR_MAX=300,')
# idiomas: src/idiomas/*.txt ("español ¦ inglés ¦ italiano ¦ alemán ¦ francés") -> ex/lang-<id>.json, que la app pide solo si se usa ese idioma
LGI=['en','it','de','fr'];LGD={l:{} for l in LGI}
for f in sorted(glob.glob(base+'src/idiomas/*.txt')):
    for n,ln in enumerate(open(f,encoding='utf-8'),1):
        ln=ln.rstrip('\n')
        if not ln.strip() or ln.startswith('# '):continue
        p=[x.strip() for x in ln.split('¦')]
        assert len(p)==5 and all(p),'%s:%d debe tener 5 textos separados por ¦'%(f,n)
        for l,x in zip(LGI,p[1:]):
            assert len(re.findall(r'\{\d?\}',x))==p[0].count('{}'),'%s:%d (%s) no tiene los mismos huecos {}'%(f,n,l)
            LGD[l][p[0]]=x
LGH={}
for l in LGI:
    b=json.dumps(LGD[l],ensure_ascii=False,separators=(',',':')).encode();LGH[l]=hashlib.sha1(b).hexdigest()[:10]
    open(out+'ex/lang-'+l+'.json','wb').write(b)
assert js.count('LG_V={},')==1
js=js.replace('LG_V={},','LG_V='+json.dumps(LGH,separators=(',',':'))+',')
dj=json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
# versión = fecha + huella de todo el código. Si el código no cambió se conserva la fecha que ya tenía index.html:
# así armar la app otro día (p. ej. la revisión automática) da exactamente el mismo archivo
import datetime
_h=hashlib.sha1('\0'.join([t,css,js,dj]).encode()).hexdigest()[:6]
_old=re.search(r'var APPV="(\d{4}\.\d\d\.\d\d)-'+_h+'";',open(out+'index.html',encoding='utf-8').read()) if os.path.exists(out+'index.html') else None
APPV=(_old.group(1) if _old else datetime.date.today().strftime('%Y.%m.%d'))+'-'+_h
js=js.replace('var APPV="dev";','var APPV="'+APPV+'";')
# letras propias (src/letras.css, fuentes/) en lugar de Google Fonts
_gf=re.compile(r'(?:<link rel="preconnect"[^>]*>\n)+<link href="https://fonts\.googleapis\.com[^>]*>\n')
assert len(_gf.findall(t))==1,'app.html cambió la liga de Google Fonts'
t=_gf.sub('',t)
_let=open(base+'src/letras.css',encoding='utf-8').read()
LETRAS=re.findall(r'url\((fuentes/[a-z-]+\.woff2)\)',_let)
assert LETRAS and all(os.path.exists(out+f) for f in LETRAS),'faltan letras en fuentes/'
css=_let+css
body=t.replace('/*CSS*/',css).replace('/*APP*/',js).replace('/*DATA*/',dj)
ver=hashlib.sha1(body.encode()).hexdigest()[:10]
head='''<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<!--pv-app-->
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icons/icon-180.png">
<link rel="icon" href="icons/icon-192.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Volumen">
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#EEF1F3">
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0E1113">
%%SPLASHLINKS%%
<script>/* iPhone: sin esto se acerca solo al tocar un campo, y ahí igual se puede ampliar con los dedos. En los demás impediría ampliar */
if(/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1)document.querySelector("meta[name=viewport]").content+=",maximum-scale=1";
try{var pvt=localStorage.getItem("pvm:theme");if(pvt==="light"||pvt==="dark")document.documentElement.setAttribute("data-theme",pvt);}catch(e){}</script>
<style>html,body{margin:0}
/* pantalla de carga: se ve mientras la app se arma y se quita sola al terminar */
:root{--sp-bg:#0E1113;--sp-fg:#8C969E;--sp-tr:rgba(140,150,158,.22);--sp-ac:#6B93FF}
@media (prefers-color-scheme: light){:root:not([data-theme="dark"]){--sp-bg:#EEF1F3;--sp-fg:#55606A;--sp-tr:rgba(85,96,106,.18);--sp-ac:#2C5BE0}}
:root[data-theme="light"]{--sp-bg:#EEF1F3;--sp-fg:#55606A;--sp-tr:rgba(85,96,106,.18);--sp-ac:#2C5BE0}
html{background:var(--sp-bg)}
#pvsp{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;background:var(--sp-bg);color:var(--sp-fg);transition:opacity .18s ease,visibility .18s}
#pvsp img{width:112px;height:112px;border-radius:25px;box-shadow:0 12px 32px rgba(0,0,0,.28)}
#pvsp .sb{width:120px;height:3px;border-radius:3px;background:var(--sp-tr);overflow:hidden;position:relative}
#pvsp .sb i{position:absolute;top:0;bottom:0;left:0;width:40%;border-radius:3px;background:var(--sp-ac);animation:pvsp 1.1s ease-in-out infinite}
#pvsp p{margin:0;font:500 13px/1 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:.02em}
#pvsp.out{opacity:0;visibility:hidden}
@keyframes pvsp{from{transform:translateX(-100%)}to{transform:translateX(300%)}}
@media (prefers-reduced-motion: reduce){#pvsp{transition:none}#pvsp .sb i{animation:none;width:100%;opacity:.5}}
</style>
</head>
<body>
<div id="pvsp" role="status" aria-live="polite"><img src="icons/icon-512.png" alt="" width="112" height="112"><div class="sb" aria-hidden="true"><i></i></div><p>Cargando…</p></div>
'''
tail='''
<script>
(function(){var s=document.getElementById("pvsp");if(!s)return;function fuera(){s.className="out";setTimeout(function(){if(s.parentNode)s.parentNode.removeChild(s);},260);}
  function ya(){if(window.requestAnimationFrame)requestAnimationFrame(function(){requestAnimationFrame(fuera);});else fuera();}
  /* en otro idioma se espera la traducción (4 s como máximo) para no enseñar la app en español primero */
  if(window.pvLang)Promise.race([window.pvLang,new Promise(function(r){setTimeout(r,4000);})]).then(ya,ya);else ya();})();
if("serviceWorker" in navigator){navigator.serviceWorker.register("sw.js").then(function(r){r.update();}).catch(function(){});
  /* la app de la Mac (y el iPhone) se queda abierta días: busca versión nueva al volver a la ventana y cada 30 min */
  var lastChk=Date.now();function chk(){if(Date.now()-lastChk<60000)return;lastChk=Date.now();navigator.serviceWorker.getRegistration().then(function(r){if(r)return r.update();}).catch(function(){});}
  document.addEventListener("visibilitychange",function(){if(!document.hidden)chk();});window.addEventListener("focus",chk);setInterval(function(){lastChk=0;chk();},30*60000);
  /* llegó versión nueva: recarga solo si todavía no tocas nada; si ya la estás usando (una serie, una carrera con GPS)
     no te saca: avisa "Versión nueva lista" (verBar en src/app.js). La primera instalación no recarga: ya es la nueva. */
  var teniaSW=!!navigator.serviceWorker.controller,tocada=false,recargada=false;
  ["pointerdown","keydown"].forEach(function(n){window.addEventListener(n,function(){tocada=true;},{capture:true,passive:true});});
  function nueva(){if(!teniaSW){teniaSW=true;return;}if(recargada)return;if(tocada){window.dispatchEvent(new Event("pv-nueva"));return;}recargada=true;location.reload();}
  navigator.serviceWorker.addEventListener("controllerchange",nueva);
  /* las imágenes de los ejercicios se guardan con la app ya abierta, para tenerlas sin internet */
  setTimeout(function(){navigator.serviceWorker.ready.then(function(r){if(r.active)r.active.postMessage({pvimg:1,fotos:window.pvFotos?window.pvFotos():[],esc:window.pvEsc?window.pvEsc():[],lang:window.pvLgF||""});}).catch(function(){});},3000);}
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){});
</script>
</body>
</html>
'''
# Pantalla de arranque del iPhone (apple-touch-startup-image): iOS la muestra al abrir la app instalada,
# mientras llega la página (hasta 3 s con mala señal). Una por tamaño de iPhone, en claro y en oscuro.
SPL=[(440,956,3),(420,912,3),(402,874,3),(430,932,3),(393,852,3),(428,926,3),(390,844,3),(375,812,3),(414,896,3),(414,896,2),(414,736,3),(375,667,2)]
SPBG={'dark':'#0E1113','light':'#EEF1F3'}
links=[]
for w,h,r in SPL:
    for m in ('dark','light'):
        links.append('<link rel="apple-touch-startup-image" media="screen and (device-width: %dpx) and (device-height: %dpx) and (-webkit-device-pixel-ratio: %d) and (orientation: portrait) and (prefers-color-scheme: %s)" href="icons/splash/%s-%dx%d.png">'%(w,h,r,m,m,w*r,h*r))
head=head.replace('%%SPLASHLINKS%%','\n'.join(links))
# Seguridad: política de contenido (CSP). Solo corren los scripts de esta build (por su huella sha256);
# cualquier código metido en la página no se ejecuta, y solo se puede hablar con GitHub.
html=head+body+tail
hashes=[]
for m in re.finditer(r'<script(?![^>]*type="application/json")[^>]*>(.*?)</script>',html,re.S):
    hashes.append("'sha256-"+base64.b64encode(hashlib.sha256(m.group(1).encode('utf-8')).digest()).decode()+"'")
csp=("default-src 'none'; script-src "+" ".join(hashes)+TS_HOST+"; style-src 'self' 'unsafe-inline'; "
     "font-src 'self'; img-src 'self' data: blob: https://tile.openstreetmap.org; connect-src 'self' https://api.github.com https://gist.githubusercontent.com https://generativelanguage.googleapis.com https://world.openfoodfacts.org"+(" "+NUBE_URL if NUBE_URL else "")+NB_HOST+"; "
     "manifest-src 'self'; worker-src 'self'; frame-src 'self'"+TS_HOST+"; object-src 'none'; base-uri 'none'; form-action 'none'")
html=html.replace('<meta charset="utf-8">','<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="'+csp+'">\n<meta name="referrer" content="no-referrer">',1)
assert html.count('Content-Security-Policy')==1 and len(hashes)==3,len(hashes)
ver=hashlib.sha1(html.encode()).hexdigest()[:10]  # incluye el <head>: cualquier cambio ahí también actualiza la app
# cámara de técnica (23 dic 2026): página aparte en camara/, con su propia CSP (deja correr WebAssembly y la cámara, y solo habla con
# este mismo sitio). La CSP de la app no cambia. camara/ia/ trae MediaPipe Pose tal cual (no lo arma este script).
cj='\n'.join(re.sub(r'(?m)^if\(typeof module!==.*$','',open(base+'src/camara/'+f,encoding='utf-8').read()) for f in ['ejercicios.js','contador.js','pesos.js','red.js','camara.js'])
# nombres de los ejercicios que la cámara puede medir (los de CAM_G), para el selector
cg=re.search(r'(?s)var CAM_G=\{(.*?)\n\};',cj).group(1);cid=' '.join(re.findall(r'"([^"]*)"',cg)).split()
cn=dict(re.findall(r'\{id:"([^"]+)",n:"([^"]+)"',open(base+'src/biblioteca.js',encoding='utf-8').read()))
cj='var NOM='+json.dumps({i:cn[i] for i in cid},ensure_ascii=False,separators=(',',':'))+';\n'+cj
assert '</script' not in cj
ch=open(base+'src/camara/camara.html',encoding='utf-8').read().replace('/*CSS*/',open(base+'src/camara/camara.css',encoding='utf-8').read()).replace('/*JS*/',cj)
ccsp=("default-src 'none'; script-src 'self' 'wasm-unsafe-eval' 'sha256-"+base64.b64encode(hashlib.sha256(cj.encode('utf-8')).digest()).decode()+"'; "
      "style-src 'unsafe-inline'; img-src 'self'; media-src 'self' blob:; connect-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'")
os.makedirs(out+'camara',exist_ok=True)
open(out+'camara/index.html','w',encoding='utf-8').write(ch.replace('%%CSP%%',ccsp))
# la huella va en el <head>: sw.js solo guarda como versión nueva la página que la trae (nunca una vieja que siga en el servidor)
html=html.replace('<!--pv-app-->','<!--pv-app--><!--pv-v:'+ver+'-->',1)
open(out+'index.html','w',encoding='utf-8').write(html)
open(out+'manifest.webmanifest','w',encoding='utf-8').write(json.dumps({
 "name":"Plan de Volumen","short_name":"Volumen","start_url":"./","scope":"./","display":"standalone",
 "background_color":"#0E1113","theme_color":"#0E1113","lang":"es",
 "version":APPV,
 "icons":[{"src":"icons/icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icons/icon-512.png","sizes":"512x512","type":"image/png"},{"src":"icons/icon-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]},ensure_ascii=False,indent=1))
open(out+'sw.js','w',encoding='utf-8').write('''/* versión %s: cada build cambia este número y el teléfono baja la app nueva */
var V="%s",C="pv-"+V,FILES=["manifest.webmanifest","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png"];
/* fotos de ejercicios: en su propia caché, que no se borra al cambiar de versión; el ?v= cambia cuando cambian las fotos */
var IMGC="pvimg",IMGV="%s";
/* modelo de «Cómo hacerlo»: también en su caché; el ?v= cambia cuando cambian los datos */
var MODC="pvmod",MODS=["cuerpo","modelos"].map(function(f){return "ex/"+f+".json?v=%s";});
/* letras (fuentes/): en su caché, que no se borra con cada versión. Sin "pv-" al inicio, como CAM */
var WAIT=3000,FONTS="pvletra-1",LETRAS=%s,INICIO=new URL("./",location.href).href;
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
function bajaImgs(L){var re=new RegExp("^ex/m-[a-z0-9-]+-[01]\\\\.webp\\\\?v="+IMGV+"$");
  L=(Array.isArray(L)?L:[]).filter(function(f){return typeof f==="string"&&re.test(f);}).slice(0,300).map(function(f){return new URL(f,location.href).href;});if(!L.length)return Promise.resolve();
  return caches.open(IMGC).then(function(c){return c.keys().then(function(ks){var ya={},mal=false;ks.forEach(function(k){ya[k.url]=1;});L=L.filter(function(u){return !ya[u];});
  function una(){var u=L.shift();if(!u)return Promise.resolve();return fetch(u).then(function(r){if(!ok(r))throw 0;return c.put(u,r);}).catch(function(){mal=true;L=[];}).then(una);}
  return Promise.all([una(),una(),una(),una()]).then(function(){return mal?null:Promise.all(ks.filter(function(k){return k.url.slice(-IMGV.length-3)!=="?v="+IMGV;}).map(function(k){return c.delete(k);}));});});});}
self.addEventListener("message",function(e){if(e.data&&e.data.pvimg)e.waitUntil(bajaImgs(e.data.fotos).catch(function(){}).then(bajaMod).then(function(){return bajaEsc(e.data.esc);}).then(function(){return bajaLang(e.data.lang);}).then(function(){return Promise.all(LETRAS.map(function(f){return letras(new Request(new URL(f,INICIO).href)).catch(function(){});}));}));});
/* idioma: el diccionario que usa la página, para tenerlo sin internet desde la primera vez */
function bajaLang(f){return typeof f==="string"&&/^ex\\/lang-[a-z]{2}\\.json\\?v=[0-9a-f]{10}$/.test(f)?modelo(new Request(new URL(f,location.href).href)).catch(function(){}):null;}
/* modelo: la copia guardada con ese mismo ?v=; si no está, internet (y se borra la anterior); sin señal, la anterior */
function modelo(req){return caches.open(MODC).then(function(c){return c.match(req).then(function(h){if(h)return h;
  return fetch(req).then(function(r){if(!ok(r))return r;var cp=r.clone();
    return c.delete(req,{ignoreSearch:true}).then(function(){return c.put(req,cp);}).catch(function(){}).then(function(){return r;});},
    function(){return c.match(req,{ignoreSearch:true}).then(function(v){return v||Response.error();});});});});}
function bajaMod(){return MODS.reduce(function(p,f){return p.then(function(){return modelo(new Request(new URL(f,location.href).href));});},Promise.resolve()).catch(function(){});}
/* escáner sin internet: la lista la manda la página (solo a quien ve el escáner); modelo() no vuelve a bajar lo que ya está */
function bajaEsc(L){return (Array.isArray(L)?L:[]).filter(function(f){return typeof f==="string"&&/^escaner\\/(\\?v=[0-9a-f]{10}|mx\\.txt\\?v=[0-9a-f]{10}|zx-[0-9.]+\\/zxing(\\.js|_reader\\.wasm))$/.test(f);}).slice(0,6).reduce(function(p,f){
  return p.then(function(){return modelo(new Request(new URL(f,location.href).href)).catch(function(){});});},Promise.resolve());}
/* letras: salen de la copia; si no está, internet y se guarda */
function letras(req){return caches.open(FONTS).then(function(c){return c.match(req).then(function(h){return h||
  fetch(req).then(function(r){if(ok(r))c.put(req,r.clone()).catch(function(){});return r;});});});}
self.addEventListener("fetch",function(e){if(e.request.method!=="GET")return;var u=new URL(e.request.url);
  /* ?pvfresh: la página misma busca la versión nueva (src/app.js, verChk); va directo a internet, sin copia */
  if(u.origin===location.origin){if(u.searchParams.has("pvfresh")||/\\/(aviso|terminos|licencias)\\.html$/.test(u.pathname))return;
    if(u.href.indexOf(CAMURL)===0){e.respondWith(camara(e,u.href.indexOf(CAMURL+"ia/")===0));return;}
    /* escáner: se guarda la primera vez que se abre, para leer códigos sin internet */
    if(u.href.indexOf(ESC)===0){e.respondWith(modelo(new Request(u.href)));return;}
    if(/\\/ex\\/(cuerpo|modelos|lang-[a-z]{2})\\.json$/.test(u.pathname)){e.respondWith(modelo(e.request));return;}
    if(/\\/fuentes\\/[a-z-]+\\.woff2$/.test(u.pathname)){e.respondWith(letras(e.request));return;}
    e.respondWith(/\\/ex\\/[^\\/]+\\.webp$/.test(u.pathname)?imagen(e):app(e));}});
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
'''%(ver,ver,IMV,MODV,json.dumps([f for f in LETRAS if f.endswith('-latin.woff2')])))
# la versión de esta build también va en el manifest ("version", el navegador lo ignora): la app lo revisa con datos y, si
# cambió, baja la app nueva mientras está abierta. Va en el manifest y no en un archivo aparte porque la copia de Vercel solo
# publica index.html, manifest.webmanifest, sw.js, icons y ex.
def icon(n):
    S=n*4;im=Image.new('RGB',(S,S),'#0E1113');d=ImageDraw.Draw(im)
    r=int(S*0.30);cx=cy=S//2
    d.pieslice([cx-r,cy-r,cx+r,cy+r],-90,90,fill='#6B93FF');d.pieslice([cx-r,cy-r,cx+r,cy+r],90,270,fill='#F5A524')
    ri=int(r*0.55);d.ellipse([cx-ri,cy-ri,cx+ri,cy+ri],fill='#0E1113')
    im.resize((n,n),Image.LANCZOS).save(out+'icons/icon-%d.png'%n)
LOGO=base+'src/logo.png'
for n in (180,192,512):
    if os.path.exists(LOGO):Image.open(LOGO).convert('RGB').resize((n,n),Image.LANCZOS).save(out+'icons/icon-%d.png'%n)
    else:icon(n)
def rounded(im,rad):
    S=im.size[0];k=4;mk=Image.new('L',(S*k,S*k),0);ImageDraw.Draw(mk).rounded_rectangle([0,0,S*k-1,S*k-1],rad*k,fill=255)
    im=im.convert('RGBA');im.putalpha(mk.resize((S,S),Image.LANCZOS));return im
os.makedirs(out+'icons/splash',exist_ok=True)
src=Image.open(LOGO).convert('RGB') if os.path.exists(LOGO) else Image.open(out+'icons/icon-512.png').convert('RGB')
for w,h,r in SPL:
    W,H=w*r,h*r;L=112*r;lg=rounded(src.resize((L,L),Image.LANCZOS),25*r)
    for m in ('dark','light'):
        im=Image.new('RGB',(W,H),SPBG[m]);im.paste(lg,((W-L)//2,(H-L)//2-34*r),lg)
        im.quantize(colors=128,method=Image.Quantize.MEDIANCUT).save(out+'icons/splash/%s-%dx%d.png'%(m,W,H),optimize=True)
open(out+'.nojekyll','w').write('')
print('pwa',ver,os.path.getsize(out+'index.html')//1024,'KB')
