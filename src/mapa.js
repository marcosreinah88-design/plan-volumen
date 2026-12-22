/* ===== Mapa del GPS (pedido por Marcos el 22 dic 2026: "agrégale un mapa al GPS porque así no sirve de nada").
   Mapa propio y chico (sin librerías): cuadros de OpenStreetMap + el recorrido encima en SVG.
   Reglas del servidor de cuadros (https://operations.osmfoundation.org/policies/tiles/), no romperlas:
   - Dirección exacta https://tile.openstreetmap.org/{z}/{x}/{y}.png (está en la CSP de build.py, img-src).
   - Crédito "© OpenStreetMap" siempre visible sobre el mapa, con liga a su licencia.
   - Debe llegar el Referer: la página usa no-referrer, así que cada imagen lleva referrerpolicy="origin" (solo el dominio).
   - Prohibido bajar zonas por adelantado o para usar sin internet: solo se piden los cuadros que se ven. El service worker
     no los toca; los guarda el navegador con su caché normal.
   - Es gratis y sin garantía: si un día lo cortan, se cambia MAPU (y la CSP y el aviso de privacidad) por otro proveedor.
   Privacidad: el recorrido y el punto donde estás se dibujan aquí. A OpenStreetMap le llega qué cuadros se piden (la zona
   aproximada) y la IP. Con "Quitar calles" (pvmui:mapa = "0") no se le pide nada. Está en el aviso (legal.js).
   Sin internet, o si un cuadro falla, queda la traza sobre fondo liso y todo lo demás sigue igual.
   Funciones puras mapXY / mapLL / mapCabe / mapCuadros / mapFijo (tests/mapa.test.js). ===== */
var MAPU="https://tile.openstreetmap.org/",MAPT=256,MAPZ=[3,19];
/* lat/lon ↔ píxeles del mundo en el zoom z (Web Mercator) */
function mapXY(la,lo,z){var n=MAPT*Math.pow(2,z),s=Math.sin(Math.max(-85.05,Math.min(85.05,la))*Math.PI/180);return [(lo+180)/360*n,(0.5-Math.log((1+s)/(1-s))/(4*Math.PI))*n];}
function mapLL(x,y,z){var n=MAPT*Math.pow(2,z);return [Math.atan(Math.sinh(Math.PI*(1-2*y/n)))*180/Math.PI,x/n*360-180];}
/* metros por píxel */
function mapMpp(la,z){return 40075016.7*Math.cos(la*Math.PI/180)/(MAPT*Math.pow(2,z));}
/* centro y zoom para que quepa el recorrido rt (enteros ×1e5) en w×h */
function mapCabe(rt,w,h,pad){pad=pad||24;var z,b;for(z=17;z>=MAPZ[0];z--){b=[1/0,1/0,-1/0,-1/0];
    rt.forEach(function(p){var q=mapXY(p[0]/1e5,p[1]/1e5,z);b[0]=Math.min(b[0],q[0]);b[1]=Math.min(b[1],q[1]);b[2]=Math.max(b[2],q[0]);b[3]=Math.max(b[3],q[1]);});
    if(b[2]-b[0]<=w-2*pad&&b[3]-b[1]<=h-2*pad)break;}
  z=Math.max(z,MAPZ[0]);return {c:mapLL((b[0]+b[2])/2,(b[1]+b[3])/2,z),z:z};}
/* cuadros que se ven, y solo esos: [x, y, izquierda, arriba] */
function mapCuadros(c,z,w,h){var q=mapXY(c[0],c[1],z),x0=q[0]-w/2,y0=q[1]-h/2,n=Math.pow(2,z),o=[];
  for(var y=Math.floor(y0/MAPT);y*MAPT<y0+h;y++)for(var x=Math.floor(x0/MAPT);x*MAPT<x0+w;x++)if(y>=0&&y<n)o.push([((x%n)+n)%n,y,x*MAPT-x0,y*MAPT-y0]);return o;}
function mapUrl(x,y,z){return MAPU+z+"/"+x+"/"+y+".png";}
/* recorrido en SVG; pos=[lat,lon,precisión m] pinta dónde estás; fin=1 marca la llegada; k = grosor (el mapa quieto se dibuja más grande y se encoge) */
function mapSVG(rt,pos,c,z,w,h,fin,k){k=k||1;var q=mapXY(c[0],c[1],z),x0=q[0]-w/2,y0=q[1]-h/2,r1=function(v){return Math.round(v*10)/10;},
    P=(rt||[]).map(function(p){var a=mapXY(p[0]/1e5,p[1]/1e5,z);return [r1(a[0]-x0),r1(a[1]-y0)];}),s="",ln;
  if(P.length>1){ln='<polyline points="'+P.map(function(p){return p.join(",");}).join(" ")+'" fill="none" stroke-linejoin="round" stroke-linecap="round" ';
    s=ln+'stroke="#fff" stroke-width="'+8*k+'"/>'+ln+'stroke="#E8500A" stroke-width="'+4.5*k+'"/>';}
  if(P.length)s+='<circle cx="'+P[0][0]+'" cy="'+P[0][1]+'" r="'+6*k+'" fill="#0B9A5B" stroke="#fff" stroke-width="'+2.5*k+'"/>';
  if(fin&&P.length>1){ln=P[P.length-1];s+='<circle cx="'+ln[0]+'" cy="'+ln[1]+'" r="'+6*k+'" fill="#fff" stroke="#111" stroke-width="'+3*k+'"/>';}
  if(pos){var a=mapXY(pos[0],pos[1],z),x=r1(a[0]-x0),y=r1(a[1]-y0),r=r1((pos[2]||0)/mapMpp(pos[0],z));
    s+=(r>10?'<circle cx="'+x+'" cy="'+y+'" r="'+Math.min(r,2000)+'" fill="#2C5BE0" fill-opacity=".14"/>':'')+'<circle cx="'+x+'" cy="'+y+'" r="8" fill="#2C5BE0" stroke="#fff" stroke-width="3"/>';}
  return s;}
var MAPCR='<a class="mapcr" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap</a>';
/* calles prendidas: solo en la app publicada (el artefacto de Claude no puede pedir imágenes de fuera) y si no las quitaste */
function mapCalles(){try{return typeof PWA!=="undefined"&&PWA&&localStorage.getItem("pvmui:mapa")!=="0";}catch(e){return false;}}
/* mapa quieto de un recorrido guardado (Hoy, Correr y resumen final): puro HTML, al tocarlo se abre grande */
function mapFijo(rt,calles){if(!rt||rt.length<2)return "";var k=1.25,w,h,m=null,m2;
  /* el zoom va de 2 en 2: se prueba el siguiente con un lienzo hasta 2 veces mayor para que el recorrido llene el cuadro */
  for(;k<=2;k+=.25){m2=mapCabe(rt,320*k,190*k,24*k);if(!m)m=m2;if(m2.z>m.z){m=m2;break;}}
  if(k>2){k=1;m=mapCabe(rt,320,190);}w=320*k;h=190*k;
  var pc=function(v,t){return Math.round(v/t*1e4)/100+"%";};
  return '<div class="mapa fijo">'+(calles?'<div class="mapt">'+mapCuadros(m.c,m.z,w,h).map(function(t){return '<img alt="" loading="lazy" decoding="async" referrerpolicy="origin" src="'+mapUrl(t[0],t[1],m.z)+'" style="left:'+pc(t[2],w)+';top:'+pc(t[3],h)+';width:'+pc(MAPT+.5,w)+';height:'+pc(MAPT+.5,h)+'">';}).join("")+'</div>':'')+
    '<svg viewBox="0 0 '+w+' '+h+'" aria-hidden="true">'+mapSVG(rt,null,m.c,m.z,w,h,1,k)+'</svg>'+
    '<button type="button" class="mapver" data-mapver="'+JSON.stringify(rt)+'" aria-label="Ver el recorrido en grande"></button>'+(calles?MAPCR:'')+'</div>';}
/* ===== mapa vivo: se mueve con el dedo, zoom con dos dedos o botones, y sigue tu posición hasta que lo mueves ===== */
var MAPVIVOS=[];
function mapNuevo(z){var e=document.createElement("div"),M={el:e,z:z||16,c:null,rt:[],pos:null,sigue:true,fin:0,t:{},mal:{},toca:0,msg:""};e.className="mapa vivo";
  e.innerHTML='<div class="mapw"><div class="mapt"></div><svg aria-hidden="true"></svg></div><p class="mapmsg small" role="status" hidden></p><div class="mapb"><button type="button" data-mapz="1" aria-label="Acercar">+</button><button type="button" data-mapz="-1" aria-label="Alejar">−</button></div><button type="button" class="mapc" data-mapz="0" hidden>Centrar</button>'+MAPCR;
  e.setAttribute("role","group");e.setAttribute("aria-label","Mapa");
  var ps={},ini=null,w=e.querySelector(".mapw");
  function ids(){return Object.keys(ps);}
  function dist(){var k=ids(),a=ps[k[0]],b=ps[k[1]];return Math.max(20,Math.hypot(a[0]-b[0],a[1]-b[1]));}
  function suelta(ev){if(!ps[ev.pointerId])return;if(ini&&ids().length===2){var f=dist()/ini;w.style.transform="";ini=null;mapZoom(M,Math.round(Math.log(f)/Math.LN2));}
    delete ps[ev.pointerId];M.toca=ids().length;if(!M.toca&&M.alSoltar)M.alSoltar();}
  e.addEventListener("pointerdown",function(ev){if(ev.target.closest("button,a")||!M.c||ids().length>1)return;ps[ev.pointerId]=[ev.clientX,ev.clientY];M.toca=ids().length;
    try{e.setPointerCapture(ev.pointerId);}catch(x){}if(M.toca===2)ini=dist();});
  e.addEventListener("pointermove",function(ev){var p=ps[ev.pointerId];if(!p)return;
    if(M.toca===2){ps[ev.pointerId]=[ev.clientX,ev.clientY];w.style.transform="scale("+Math.max(.25,Math.min(4,dist()/ini))+")";return;}
    var dx=ev.clientX-p[0],dy=ev.clientY-p[1];if(M.sigue&&Math.hypot(dx,dy)<6)return;   /* un toque no es arrastrar */
    ps[ev.pointerId]=[ev.clientX,ev.clientY];var q=mapXY(M.c[0],M.c[1],M.z);M.c=mapLL(q[0]-dx,q[1]-dy,M.z);M.sigue=false;mapPinta(M);});
  ["pointerup","pointercancel"].forEach(function(t){e.addEventListener(t,suelta);});
  e.addEventListener("click",function(ev){var b=ev.target.closest("[data-mapz]");if(!b)return;var d=+b.dataset.mapz;if(d)mapZoom(M,d);else{M.sigue=true;mapPon(M,{});}});
  MAPVIVOS.push(M);return M;}
function mapZoom(M,d){var z=Math.max(MAPZ[0],Math.min(MAPZ[1],M.z+d));if(z!==M.z){M.z=z;if(!M.pos)M.sigue=false;}mapPinta(M);}
/* datos nuevos: o={rt,pos,fin,msg}; centra en ti (o en todo el recorrido si no hay posición) mientras "sigue" */
function mapPon(M,o){["rt","pos","fin","msg"].forEach(function(k){if(k in o)M[k]=o[k];});
  if(M.sigue||!M.c){if(M.pos)M.c=[M.pos[0],M.pos[1]];else if(M.rt.length>1&&M.el.clientWidth){var m=mapCabe(M.rt,M.el.clientWidth,M.el.clientHeight,34);M.c=m.c;M.z=m.z;}else if(M.rt.length)M.c=[M.rt[0][0]/1e5,M.rt[0][1]/1e5];}
  mapPinta(M);}
function mapPinta(M){var e=M.el,w=e.clientWidth,h=e.clientHeight,ca=mapCalles(),g=e.querySelector(".mapt"),s=e.querySelector("svg"),ms=e.querySelector(".mapmsg"),ve={},hoy=Date.now(),bien=0,falla=0;
  if(M.c&&w&&h){
    if(ca)mapCuadros(M.c,M.z,w,h).forEach(function(t){var k=M.z+"/"+t[0]+"/"+t[1]+"/"+Math.round((t[2]-t[0]*MAPT)/MAPT),i=M.t[k];ve[k]=1;
      if(!i){if(M.mal[k]&&hoy-M.mal[k]<30000){falla++;return;}   /* si falló, no insiste antes de 30 s */
        i=M.t[k]=document.createElement("img");i.alt="";i.draggable=false;i.referrerPolicy="origin";
        i.onload=function(){i.className="ok";delete M.mal[k];if(ms.dataset.red)mapPinta(M);};
        i.onerror=function(){M.mal[k]=Date.now();if(M.t[k]===i)delete M.t[k];i.remove();mapPinta(M);};
        i.src=mapUrl(t[0],t[1],M.z);g.appendChild(i);}
      if(i.className)bien++;i.style.transform="translate("+Math.round(t[2])+"px,"+Math.round(t[3])+"px)";});
    s.setAttribute("viewBox","0 0 "+w+" "+h);s.innerHTML=mapSVG(M.rt,M.pos,M.c,M.z,w,h,M.fin);}
  Object.keys(M.t).forEach(function(k){if(!ve[k]){var i=M.t[k];i.onload=i.onerror=null;i.remove();delete M.t[k];}});
  var red=!!M.c&&ca&&falla>0&&!bien,tx=!M.c?M.msg:red?"Sin internet no salen las calles. Tu recorrido se sigue guardando.":"";
  ms.dataset.red=red?"1":"";if(ms.textContent!==tx)ms.textContent=tx;ms.hidden=!tx;ms.classList.toggle("abajo",red);
  e.querySelector(".mapb").hidden=!M.c;e.querySelector(".mapc").hidden=M.sigue||!M.c;e.querySelector(".mapcr").hidden=!ca||!M.c;}
/* recorrido guardado, en grande */
function mapGrande(rt){rt=typeof gpsSanRt==="function"?gpsSanRt(rt):null;if(!rt)return;var v=document.createElement("div"),ant=document.activeElement,M=mapNuevo();v.className="mapg";
  v.setAttribute("role","dialog");v.setAttribute("aria-modal","true");v.setAttribute("aria-label","Recorrido");
  v.innerHTML='<div class="gpsh"><b>Tu recorrido</b><button type="button" class="x" aria-label="Cerrar">'+ic("x")+'</button></div>';v.appendChild(M.el);document.body.appendChild(v);
  var era=document.documentElement.classList.contains("gpson");document.documentElement.classList.add("gpson");
  function fuera(){MAPVIVOS.splice(MAPVIVOS.indexOf(M),1);v.remove();if(!era)document.documentElement.classList.remove("gpson");document.removeEventListener("keydown",esc1,true);if(ant&&ant.focus)ant.focus();}
  function esc1(e){if(e.key==="Escape"){e.stopPropagation();fuera();}}
  document.addEventListener("keydown",esc1,true);v.querySelector(".x").addEventListener("click",fuera);v.querySelector(".x").focus();mapPon(M,{rt:rt,fin:1});}
if(typeof document!=="undefined"){
  document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-mapver]");if(!b)return;try{mapGrande(JSON.parse(b.dataset.mapver));}catch(x){}});
  /* un cuadro que falla en un mapa quieto se quita y queda la traza */
  document.addEventListener("error",function(e){var i=e.target;if(i&&i.tagName==="IMG"&&i.closest(".mapa.fijo"))i.remove();},true);
  window.addEventListener("online",function(){MAPVIVOS.forEach(function(M){M.mal={};mapPinta(M);});});
  window.addEventListener("resize",function(){MAPVIVOS.forEach(function(M){mapPon(M,{});});});}
if(typeof module!=="undefined")module.exports={mapXY:mapXY,mapLL:mapLL,mapCabe:mapCabe,mapCuadros:mapCuadros,mapUrl:mapUrl,mapSVG:mapSVG,mapFijo:mapFijo,mapMpp:mapMpp};
