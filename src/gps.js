/* ===== GPS para correr, caminar y bici (pedido por Marcos el 18 dic 2026: "tipo Strava").
   Límite de iPhone: una app web no recibe la ubicación con la pantalla bloqueada o en segundo plano. Por eso, mientras grabas,
   la app pide que la pantalla no se apague (Wake Lock) y lo dice claro; si se apagó un rato, al volver se une con una línea recta
   y se avisa. Nada sale del equipo: los puntos se guardan aquí y el recorrido (simplificado, máx. 300 puntos) va en la sesión
   del día (dp[deporte].rt = [[lat×1e5, lon×1e5],…]), que se respalda y sincroniza cifrada como todo lo demás.
   - Grabación en curso en localStorage "pvmgps:cur" (solo este equipo): si la app se cierra, al abrir sigue ahí.
   - Filtros: puntos con precisión peor de 35 m no cuentan; saltos más rápidos que lo posible para el deporte se tiran;
     menos de 3 m de movimiento no suma (ruido del GPS parado).
   - Al terminar: minutos en movimiento (sin pausas), km y recorrido van a Hoy → Deportes como cualquier sesión.
   Funciones puras gpsDist / gpsPaso / gpsSimpl / gpsSanRt (tests/gps.test.js). ===== */
var GPS_MAXV={cor:9,cam:4,bic:25};   /* m/s máximos creíbles: correr ~32 km/h, caminar ~14, bici ~90 */
function gpsDist(a,b){var R=6371000,r=Math.PI/180,dl=(b[0]-a[0])*r,dn=(b[1]-a[1])*r,x=Math.sin(dl/2)*Math.sin(dl/2)+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dn/2)*Math.sin(dn/2);return 2*R*Math.asin(Math.min(1,Math.sqrt(x)));}
/* un punto nuevo p=[lat,lon,t ms,precisión m]; st={k,pts:[[lat,lon,t]],m metros,hueco ms}. Devuelve qué pasó: "mal"|"quieto"|"salto"|"ok" */
function gpsPaso(st,p){if(!p||!(p[3]<=35))return "mal";var L=st.pts[st.pts.length-1];
  /* primer punto, o el primero después de una pausa: empieza tramo sin sumar distancia */
  if(!L||st.corte){st.corte=false;st.sal=0;st.pts.push([p[0],p[1],p[2]]);return "ok";}
  var d=gpsDist(L,p),dt=(p[2]-L[2])/1000;if(dt<=0)return "mal";
  if(d<3)return "quieto";
  /* salto imposible: se tira; si siguen saliendo 5 seguidos, el punto viejo era el malo y se empieza tramo nuevo */
  if(d/dt>(GPS_MAXV[st.k]||9)){st.sal=(st.sal||0)+1;if(st.sal>=5){st.sal=0;st.pts.push([p[0],p[1],p[2]]);return "nuevo";}return "salto";}
  st.sal=0;
  if(dt>60)st.hueco=(st.hueco||0)+dt*1000;
  st.m+=d;st.pts.push([p[0],p[1],p[2]]);return "ok";}
/* recorrido con máx. n puntos (cada tanto), como enteros lat×1e5, lon×1e5 */
function gpsSimpl(pts,n){n=n||300;if(!pts.length)return [];var o=[],st=Math.max(1,Math.ceil(pts.length/n));
  for(var i=0;i<pts.length;i+=st)o.push([Math.round(pts[i][0]*1e5),Math.round(pts[i][1]*1e5)]);
  var z=pts[pts.length-1],q=[Math.round(z[0]*1e5),Math.round(z[1]*1e5)],u=o[o.length-1];if(u[0]!==q[0]||u[1]!==q[1]){if(o.length>=n)o[o.length-1]=q;else o.push(q);}return o;}
function gpsSanRt(rt){if(!Array.isArray(rt))return null;var o=rt.slice(0,300).filter(function(p){return Array.isArray(p)&&p.length===2&&p.every(function(v){return typeof v==="number"&&v===Math.floor(v);})&&Math.abs(p[0])<=9000000&&Math.abs(p[1])<=18000000;}).map(function(p){return [p[0],p[1]];});return o.length>=2?o:null;}
/* dibujo del recorrido (SVG), proyección plana con el coseno de la latitud; inicio verde, fin con aro */
function gpsSVG(rt,w,h){if(!rt||rt.length<2)return "";w=w||300;h=h||170;var P=rt.map(function(p){return [p[1]/1e5,p[0]/1e5];}),la=P.reduce(function(a,p){return a+p[1];},0)/P.length,c=Math.cos(la*Math.PI/180);
  var xs=P.map(function(p){return p[0]*c;}),ys=P.map(function(p){return -p[1];}),x0=Math.min.apply(null,xs),x1=Math.max.apply(null,xs),y0=Math.min.apply(null,ys),y1=Math.max.apply(null,ys);
  var pad=10,s=Math.min((w-2*pad)/Math.max(x1-x0,1e-9),(h-2*pad)/Math.max(y1-y0,1e-9)),ox=(w-(x1-x0)*s)/2,oy=(h-(y1-y0)*s)/2;
  var pt=xs.map(function(x,i){return (Math.round(((x-x0)*s+ox)*10)/10)+","+(Math.round(((ys[i]-y0)*s+oy)*10)/10);});
  return '<svg class="gpsmap" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Recorrido"><polyline points="'+pt.join(" ")+'" fill="none" stroke="var(--ok)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>'+
    '<circle cx="'+pt[0].split(",")[0]+'" cy="'+pt[0].split(",")[1]+'" r="5" fill="var(--ok)"/><circle cx="'+pt[pt.length-1].split(",")[0]+'" cy="'+pt[pt.length-1].split(",")[1]+'" r="5" fill="var(--surface)" stroke="var(--fg)" stroke-width="2"/></svg>';}
function gpsHMS(ms){var s=Math.max(0,Math.floor(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+":"+(m<10?"0":""):"")+m+":"+(x<10?"0":"")+x;}
/* ===== grabación (solo en la app) ===== */
var GPS={st:null,w:null,lock:null,acc:null,err:"",tick:null,bloq:false,del:false};
var GPSK="pvmgps:cur";
function gpsLee(){try{var v=JSON.parse(localStorage.getItem(GPSK)||"null");if(v&&GPS_MAXV[v.k]&&Array.isArray(v.pts)&&typeof v.t0==="number")return v;}catch(e){}return null;}
function gpsGuardaCur(){try{if(GPS.st)localStorage.setItem(GPSK,JSON.stringify(GPS.st));else localStorage.removeItem(GPSK);}catch(e){}}
function gpsMs(st){if(!st)return 0;return (st.fin||(st.pausa||Date.now()))-st.t0-(st.pz||0);}
function gpsOn(){return !!(typeof navigator!=="undefined"&&navigator.geolocation);}
function gpsRitmo(st){var ms=gpsMs(st),km=st.m/1000;if(km<0.05)return "—";return st.k==="bic"?(Math.round(km/(ms/3600000)*10)/10)+" km/h":depMS(ms/1000/km)+" /km";}
function gpsWake(){try{if(navigator.wakeLock&&!GPS.lock&&document.visibilityState==="visible")navigator.wakeLock.request("screen").then(function(l){GPS.lock=l;l.addEventListener("release",function(){GPS.lock=null;});},function(){});}catch(e){}}
function gpsSuelta(){try{if(GPS.lock)GPS.lock.release();}catch(e){}GPS.lock=null;}
function gpsMira(){if(GPS.w!=null||!gpsOn())return;
  GPS.w=navigator.geolocation.watchPosition(function(p){var c=p.coords;GPS.acc=c.accuracy;GPS.err="";
      var st=GPS.st;if(st&&!st.pausa&&!st.fin){var r=gpsPaso(st,[c.latitude,c.longitude,p.timestamp||Date.now(),c.accuracy]);if(r==="ok"||r==="nuevo")gpsGuardaCur();}
      gpsPinta();},
    function(e){GPS.err=e&&e.code===1?"No tengo permiso para tu ubicación. En el iPhone: Ajustes → Privacidad → Localización → Safari (o la app), y elige Mientras se usa.":"No encuentro la señal del GPS. Sal a un lugar abierto.";gpsPinta();},
    {enableHighAccuracy:true,maximumAge:0,timeout:20000});}
function gpsDeja(){if(GPS.w!=null&&gpsOn())navigator.geolocation.clearWatch(GPS.w);GPS.w=null;}
function gpsAbrir(k){var cur=gpsLee();GPS.st=cur;GPS.k=cur?cur.k:(GPS_MAXV[k]?k:"cor");GPS.del=false;GPS.bloq=false;
  var v=$("gpsv");if(!v){v=document.createElement("div");v.id="gpsv";v.className="gpsv";v.setAttribute("role","dialog");v.setAttribute("aria-modal","true");v.setAttribute("aria-label","GPS");document.body.appendChild(v);}
  v.hidden=false;document.documentElement.classList.add("gpson");gpsMira();if(GPS.st&&!GPS.st.pausa)gpsWake();
  clearInterval(GPS.tick);GPS.tick=setInterval(function(){if(GPS.st&&!GPS.st.pausa)gpsPinta(true);},1000);gpsPinta();}
function gpsCierra(){var v=$("gpsv");if(v)v.hidden=true;document.documentElement.classList.remove("gpson");clearInterval(GPS.tick);if(!GPS.st){gpsDeja();gpsSuelta();}if(typeof renderDep==="function")renderDep();}
function gpsPinta(soloNum){var v=$("gpsv");if(!v||v.hidden)return;var st=GPS.st,k=st?st.k:GPS.k,ms=gpsMs(st),km=st?st.m/1000:0,x=depDe(k);
  var sen=GPS.err?'<p class="gpserr">'+esc(GPS.err)+'</p>':GPS.acc==null?'<p class="small muted">Buscando el GPS…</p>':'<p class="small '+(GPS.acc<=35?'ok':'muted')+'">GPS '+(GPS.acc<=15?'muy bien':GPS.acc<=35?'bien':'débil, espera un poco')+' (±'+Math.round(GPS.acc)+' m)</p>';
  var nums='<div class="gpsn"><div><b>'+gpsHMS(ms)+'</b><span>tiempo</span></div><div><b>'+(Math.round(km*100)/100).toFixed(2)+'</b><span>km</span></div><div><b>'+(st?gpsRitmo(st):'—')+'</b><span>'+(k==="bic"?'velocidad':'ritmo promedio')+'</span></div></div>';
  if(soloNum){var n=v.querySelector(".gpsn");if(n){n.outerHTML=nums;return;}}
  var rt=st?gpsSimpl(st.pts,300):[];
  var h='<div class="gpsh"><b>'+(x?x[2]+' ':'')+(st?esc(x[1]):'GPS')+'</b><button type="button" class="x" data-gps="cerrar" aria-label="Cerrar">'+ic("x")+'</button></div>';
  if(!st)h+='<div class="seg" role="group" aria-label="Deporte">'+[["cor","Correr"],["cam","Caminar"],["bic","Bici"]].map(function(o){return '<button type="button" data-gpsk="'+o[0]+'" aria-pressed="'+(GPS.k===o[0])+'">'+o[1]+'</button>';}).join("")+'</div>';
  h+=nums+sen+(rt.length>=2?gpsSVG(rt,320,180):'<div class="gpsmap vacio"><span class="small muted">'+(st?'Aquí sale tu recorrido cuando empieces a moverte.':'Tu recorrido sale aquí.')+'</span></div>');
  if(st&&st.hueco>60000)h+='<p class="small muted">Hubo '+Math.round(st.hueco/60000)+' min sin GPS (pantalla apagada o sin señal); ese tramo va en línea recta.</p>';
  if(!st)h+='<button type="button" class="btn pri gpsgo" data-gps="empezar"'+(gpsOn()?'':' disabled')+'>Empezar</button><p class="small muted">Deja la app abierta y la pantalla prendida: en el iPhone el GPS se detiene si la bloqueas. La app trata de que no se apague sola.</p>';
  else h+='<div class="gpsb"><button type="button" class="btn '+(st.pausa?'pri':'ghost')+'" data-gps="pausa">'+(st.pausa?'Seguir':'Pausar')+'</button><button type="button" class="btn pri" data-gps="fin">Terminar y guardar</button></div>'+
    '<div class="gpsb"><button type="button" class="btn ghost sm" data-gps="bloq">Bloquear toques</button><button type="button" class="lnk small" data-gps="tirar">'+(GPS.del?'Toca otra vez para borrar esta grabación':'Borrar sin guardar')+'</button></div>';
  if(GPS.bloq)h+='<div class="gpslk"><p>Toques bloqueados</p><button type="button" class="btn ghost" data-gps="desbloq">Mantén presionado para desbloquear</button></div>';
  v.innerHTML='<div class="gpsin">'+h+'</div>';}
function gpsEmpieza(){if(!gpsOn())return;GPS.st={k:GPS.k,t0:Date.now(),pz:0,pts:[],m:0,dia:iso(TODAY)};gpsGuardaCur();gpsWake();gpsMira();gpsPinta();if(typeof sfx==="function")sfx("serie");}
function gpsPausa(){var st=GPS.st;if(!st)return;if(st.pausa){st.pz+=Date.now()-st.pausa;delete st.pausa;st.corte=true;gpsWake();}else{st.pausa=Date.now();gpsSuelta();}gpsGuardaCur();gpsPinta();}
function gpsTermina(){var st=GPS.st;if(!st)return;st.fin=st.pausa||Date.now();var ms=gpsMs(st),k=st.k,km=Math.round(st.m/10)/100,mi=Math.max(1,Math.round(ms/60000)),d=fromIso(st.dia||iso(TODAY));
  if(ddiff(d,TODAY)!==0)d=TODAY;   /* si cruzó la medianoche, va hoy */
  var dd=dayDoc(d);if(!dd.dp)dd.dp={};var v=depSanSes(k,dd.dp[k])||{m:0},ya=v.m>0;
  v.m=Math.min(600,(ya?v.m:0)+mi);if(km>=0.1)v.km=Math.min(300,Math.round(((ya&&v.km?v.km:0)+km)*100)/100);var rt=gpsSimpl(st.pts,300);if(rt.length>=2)v.rt=rt;
  dd.dp[k]=depSanSes(k,v);saveDay(d);GPS.st=null;gpsGuardaCur();gpsDeja();gpsSuelta();
  if(typeof sfx==="function")sfx("logro");toast(depNom(k)+": "+(km>=0.1?km+" km en ":"")+depMinTx(mi)+". Abajo puedes poner qué tan duro fue.");
  if(typeof selDay!=="undefined"&&!sameDay(selDay,d))selDay=d;gpsCierra();if(typeof renderHoy==="function")renderHoy();}
function gpsTira(){if(!GPS.del){GPS.del=true;gpsPinta();return;}GPS.st=null;gpsGuardaCur();gpsDeja();gpsSuelta();GPS.del=false;toast("Grabación borrada");gpsCierra();}
(function(){if(typeof document==="undefined")return;
  document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-gps],[data-gpsk]");if(!b)return;
    if(b.dataset.gpsk){GPS.k=b.dataset.gpsk;gpsPinta();return;}var a=b.dataset.gps;
    if(GPS.bloq&&a!=="desbloq")return;
    if(a==="abrir")gpsAbrir(b.dataset.gpsd);else if(a==="cerrar")gpsCierra();else if(a==="empezar")gpsEmpieza();else if(a==="pausa")gpsPausa();
    else if(a==="fin")gpsTermina();else if(a==="tirar")gpsTira();else if(a==="bloq"){GPS.bloq=true;gpsPinta();}});
  /* desbloquear: mantener presionado 1 s (para que no se quite solo en la bolsa) */
  var hold=null;document.addEventListener("pointerdown",function(e){var b=e.target.closest&&e.target.closest('[data-gps="desbloq"]');if(!b)return;hold=setTimeout(function(){GPS.bloq=false;gpsPinta();},1000);});
  ["pointerup","pointercancel","pointerleave"].forEach(function(t){document.addEventListener(t,function(){clearTimeout(hold);});});
  document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible"&&GPS.st&&!GPS.st.pausa){gpsWake();gpsPinta();}});
  if(gpsLee())setTimeout(function(){if(typeof toast==="function")toast("Tienes una grabación de GPS en curso: ábrela en Hoy → Deportes");},1500);
})();
if(typeof module!=="undefined")module.exports={gpsDist:gpsDist,gpsPaso:gpsPaso,gpsSimpl:gpsSimpl,gpsSanRt:gpsSanRt,gpsSVG:gpsSVG,gpsHMS:gpsHMS,GPS_MAXV:GPS_MAXV};
