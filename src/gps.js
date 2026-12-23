/* ===== GPS para correr, caminar y bici (pedido por Marcos el 18 dic 2026: "tipo Strava").
   Límite de iPhone: una app web no recibe la ubicación con la pantalla bloqueada o en segundo plano. Por eso, mientras grabas,
   la app pide que la pantalla no se apague (Wake Lock) y lo dice claro; si se apagó un rato, al volver se une con una línea recta
   y se avisa. El mapa es de mapa.js (cuadros de OpenStreetMap; ahí dice qué se comparte). El recorrido no sale del equipo: los puntos se guardan aquí y el recorrido (simplificado, máx. 300 puntos) va en la sesión
   del día (dp[deporte].rt = [[lat×1e5, lon×1e5],…]), que se respalda y sincroniza cifrada como todo lo demás.
   - Grabación en curso en localStorage "pvmgps:cur" (solo este equipo): si la app se cierra, al abrir sigue ahí.
   - Filtros: puntos con precisión peor de 35 m no cuentan; saltos más rápidos que lo posible para el deporte se tiran;
     menos de 3 m de movimiento no suma (ruido del GPS parado).
   - Al terminar: minutos en movimiento (sin pausas), km y recorrido van a Hoy → Deportes como cualquier sesión.
   Funciones puras gpsDist / gpsPaso / gpsSimpl / gpsSanRt (tests/gps.test.js). ===== */
var GPS_MAXV={cor:9,cam:4,bic:25,nat:3,fut:9,bas:9,vol:9,ten:9,pad:9,box:9};   /* m/s máximos creíbles: correr ~32 km/h, caminar ~14, bici ~90; natación y los de equipo nunca usan GPS, solo la guía (gpsSolo) */
function gpsSolo(k){return k==="nat"||serEq(k);}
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
/* recorrido guardado: mapa quieto (mapa.js); lo usan Hoy y las pantallas de cada deporte */
function gpsSVG(rt){return mapFijo(rt,mapCalles());}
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
  GPS.w=navigator.geolocation.watchPosition(function(p){var c=p.coords;GPS.acc=c.accuracy;GPS.pos=[c.latitude,c.longitude,c.accuracy];GPS.err="";
      var st=GPS.st;if(st&&!st.pausa&&!st.fin){var r=gpsPaso(st,[c.latitude,c.longitude,p.timestamp||Date.now(),c.accuracy]);if(r==="ok"||r==="nuevo")gpsGuardaCur();}
      gpsPinta();},
    function(e){GPS.err=e&&e.code===1?"No tengo permiso para tu ubicación. En los Ajustes del iPhone: Privacidad y seguridad › Localización › Safari (o la app), y elige «Mientras se usa».":"No encuentro la señal del GPS. Sal a un lugar abierto.";gpsPinta();},
    {enableHighAccuracy:true,maximumAge:0,timeout:20000});}
function gpsDeja(){if(GPS.w!=null&&gpsOn())navigator.geolocation.clearWatch(GPS.w);GPS.w=null;GPS.pos=null;}
/* plan = sesión de correr.js {t,b,top km de hoy,ng 1 = sin GPS: caminadora o alberca}; una grabación en curso gana */
function gpsAbrir(k,plan){var cur=gpsLee();GPS.st=cur;GPS.plan=cur?null:plan||null;if(cur&&plan)toast("Ya tenías una sesión en curso. Termínala o bórrala para empezar otra.");GPS.k=cur?cur.k:(GPS_MAXV[k]?k:"cor");GPS.del=false;GPS.bloq=false;GPS.res=null;gpsMapaFuera();
  var v=$("gpsv");if(!v){v=document.createElement("div");v.id="gpsv";v.className="gpsv";v.setAttribute("role","dialog");v.setAttribute("aria-modal","true");v.setAttribute("aria-label","GPS");document.body.appendChild(v);}
  v.hidden=false;document.documentElement.classList.add("gpson");if(!gpsNg())gpsMira();if(GPS.st&&!GPS.st.pausa)gpsWake();
  clearInterval(GPS.tick);GPS.tick=setInterval(function(){if(GPS.st&&!GPS.st.pausa){if(gpsGuia())gpsPinta();else gpsPinta(true);}},1000);gpsPinta();}
function gpsCierra(){var v=$("gpsv"),av=GPS.res&&GPS.res.av;if(v)v.hidden=true;GPS.res=null;gpsMapaFuera();if(av)toast(av);document.documentElement.classList.remove("gpson");clearInterval(GPS.tick);if(!GPS.st){gpsDeja();gpsSuelta();}if(typeof renderDep==="function")renderDep();if(typeof view!=="undefined"&&view==="entreno")renderEntreno();}
function gpsNg(){return !!(GPS.st?GPS.st.ng:GPS.plan&&GPS.plan.ng);}
/* guía por tramos: avanza, suena y dice lo que sigue. true = cambió de tramo */
function gpsGuia(forzar){var st=GPS.st,g=st&&st.g;if(!g||g.i>=g.P.length||(st.pausa&&!forzar))return false;
  if(!serAvanza(g,gpsMs(st),st.m,forzar))return false;gpsGuardaCur();
  var fin=g.i>=g.P.length;if(typeof sfx==="function")sfx(fin?"logro":"ejercicio");gpsVoz(fin?"Terminaste tu sesión. Bien hecho.":gpsDice(st.k,g.P[g.i],g.P[g.i+1]));return true;}
function gpsDice(k,p,sg){var T=serTipos(k)[p.k];if(serEq(k)&&p.k==="des"&&sg)return "Cambio. Sigue "+serNom(k,sg.k).toLowerCase();return serNom(k,p.k,p.e).replace(" · ",", ")+", "+(p.u==="s"?(p.v>=60?Math.floor(p.v/60)+(p.v<120?" minuto":" minutos")+(p.v%60?" "+(p.v%60):""):p.v+" segundos"):p.v>=1000?String(p.v/1000).replace(".",",")+" kilómetros":p.v+" metros");}
/* natación: metros hechos y botones (al llegar lo marcas; el descanso corre solo) */
function gpsMts(g){return g.tr.reduce(function(a,x){return a+x[2];},0);}
function gpsNatB(g){var p=g.P[g.i];return '<button type="button" class="btn pri gpsgo" data-gps="sig">'+(p.k==="des"?'Empezar ya':p.u==="m"?'Ya llegué':'Siguiente')+'</button>'+(p.rt>1&&p.r<p.rt?'<button type="button" class="btn ghost" data-gps="serie">Ya hice toda la serie</button>':'');}
/* voz del teléfono: solo con sonidos prendidos; se apaga en la misma pantalla */
function gpsVozOn(){try{return typeof speechSynthesis!=="undefined"&&localStorage.getItem("pvmui:voz")!=="0"&&(typeof sndLvl!=="function"||!!sndLvl());}catch(e){return false;}}
function gpsVoz(t){if(!gpsVozOn())return;try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t);u.lang="es-MX";speechSynthesis.speak(u);}catch(e){}}
function gpsGuiaHTML(st){var g=st.g,T=serTipos(st.k),p=g.P[g.i],ag=st.k==="nat";
  if(!p)return '<div class="sergu sn1"><b class="sergn">Sesión completa</b><p class="small">Toca «Terminar y guardar». Si sigues, el tiempo también cuenta.</p></div>';
  var f=serFalta(g,gpsMs(st),st.m),t=T[p.k],nx=g.P[g.i+1];if(nx&&nx.k==="des"&&serEq(st.k)&&g.P[g.i+2])nx=g.P[g.i+2];
  return '<div class="sergu sn'+t[1]+'"><span class="eyebrow">'+(serEq(st.k)?'Ejercicio ':'Tramo ')+(g.i+1)+' de '+g.P.length+(p.rt>1?' · vuelta '+p.r+' de '+p.rt:'')+'</span><b class="sergn">'+serNom(st.k,p.k,p.e)+'</b><b class="yorel" role="timer">'+(p.u==="m"&&st.ng?serCant(p.v,"m",st.k):f.tx)+'</b><div class="prog"><i style="width:'+Math.round(f.f*100)+'%"></i></div>'+
    '<p class="small">'+(p.u==="m"&&st.ng&&!ag?'Toca «Siguiente tramo» cuando los completes en la '+(st.k==="bic"?'bici fija':'caminadora')+'.':t[2])+'</p><p class="small muted">'+(nx?'Después: '+serNom(st.k,nx.k,nx.e).toLowerCase()+', '+serCant(nx.v,nx.u,st.k):'Es el último')+'</p></div>';}
/* mapa vivo: es un solo elemento que se conserva entre repintadas (si no, parpadea y vuelve a pedir cuadros) */
function gpsMapaFuera(){var i=GPS.map?MAPVIVOS.indexOf(GPS.map):-1;if(i>=0)MAPVIVOS.splice(i,1);GPS.map=null;}
function gpsMapa(v,rt){var x=v.querySelector(".mapahueco");if(!x)return;
  if(!GPS.map){GPS.map=mapNuevo(GPS.k==="bic"?15:16);GPS.map.alSoltar=function(){gpsPinta();};}
  x.replaceWith(GPS.map.el);mapPon(GPS.map,{rt:rt,pos:GPS.pos||null,msg:GPS.err?"Sin tu ubicación no puedo mostrarte el mapa.":"Buscando dónde estás…"});}
/* al terminar: el recorrido completo en el mapa con sus números */
function gpsResHTML(r){var x=depDe(r.k),n=function(b,t){return '<div><b>'+b+'</b><span>'+t+'</span></div>';};
  return '<div class="gpsh"><b>'+(x?x[2]+' ':'')+esc(depNom(r.k))+': guardado</b><button type="button" class="x" data-gps="cerrar" aria-label="Cerrar">'+ic("x")+'</button></div>'+gpsSVG(r.rt)+
    '<div class="gpsn">'+n(gpsHMS(r.ms),'tiempo')+n(r.km.toFixed(2),'km')+n(r.ri,r.k==="bic"?'velocidad':'ritmo promedio')+'</div><p class="small muted">Toca el mapa para verlo en grande. Queda guardado en la sesión de hoy.</p><button type="button" class="btn pri gpsgo" data-gps="cerrar">Listo</button>';}
function gpsPinta(soloNum){var v=$("gpsv");if(!v||v.hidden)return;if(GPS.res){v.innerHTML='<div class="gpsin">'+gpsResHTML(GPS.res)+'</div>';return;}
  if(GPS.map&&GPS.map.toca)soloNum=true;   /* mientras mueves el mapa no se rearma la pantalla */
  var st=GPS.st,k=st?st.k:GPS.k,ms=gpsMs(st),km=st?st.m/1000:0,x=depDe(k);
  var sen=GPS.err?'<p class="gpserr">'+esc(GPS.err)+'</p>':GPS.acc==null?'<p class="small muted">Buscando el GPS…</p>':'<p class="small '+(GPS.acc<=35?'ok':'muted')+'">GPS '+(GPS.acc<=15?'muy bien':GPS.acc<=35?'bien':'débil, espera un poco')+' (±'+Math.round(GPS.acc)+' m)</p>';
  var nums='<div class="gpsn"><div><b>'+gpsHMS(ms)+'</b><span>tiempo</span></div><div><b>'+(Math.round(km*100)/100).toFixed(2)+'</b><span>km</span></div><div><b>'+(st?gpsRitmo(st):'—')+'</b><span>'+(k==="bic"?'velocidad':'ritmo promedio')+'</span></div></div>';
  if(st&&st.ng||!st&&gpsNg()){sen='<p class="small muted">En '+(k==="bic"?'bici fija':'caminadora')+': solo reloj. Los kilómetros los pones al terminar.</p>';nums='<div class="gpsn uno"><div><b>'+gpsHMS(ms)+'</b><span>tiempo</span></div></div>';
    if(k==="nat"){sen='<p class="small muted">Deja el celular en la orilla, donde no se moje.</p>';if(st&&st.g)nums='<div class="gpsn dos"><div><b>'+gpsHMS(ms)+'</b><span>tiempo</span></div><div><b>'+depNum(gpsMts(st.g))+'</b><span>metros</span></div></div>';}
    else if(gpsSolo(k))sen='<p class="small muted">Deja el celular donde lo oigas: suena y dice cada cambio.</p>';}
  if(soloNum){var n=v.querySelector(".gpsn"),gu=v.querySelector(".sergu");if(n){n.outerHTML=nums;if(gu&&st&&st.g)gu.outerHTML=gpsGuiaHTML(st);return;}}
  var rt=st?gpsSimpl(st.pts,300):[];
  var h='<div class="gpsh"><b>'+(x?x[2]+' ':'')+(st||gpsNg()?esc(x[1]):'GPS')+'</b><button type="button" class="x" data-gps="cerrar" aria-label="Cerrar">'+ic("x")+'</button></div>';
  if(st&&st.g){var pa=st.g.P[st.g.i];if(pa&&pa.k==="des"&&serEq(k))pa=st.g.P[st.g.i+1];h+=gpsGuiaHTML(st)+(pa&&serEq(k)?'<div class="cmofi">'+mdBtnX("dp-"+pa.k,"Cómo hacer: "+esc(serNom(k,pa.k)),"cmoch")+'</div>':'');}
  if(!st&&GPS.plan)h+='<div class="card"><b>'+esc(GPS.plan.t||"Tu sesión")+' · ≈'+serMin(k,GPS.plan)+' min</b>'+serBarras(k,GPS.plan)+serLista(k,GPS.plan)+'</div>';
  else if(!st)h+='<div class="seg" role="group" aria-label="Deporte">'+[["cor","Correr"],["cam","Caminar"],["bic","Bici"]].map(function(o){return '<button type="button" data-gpsk="'+o[0]+'" aria-pressed="'+(GPS.k===o[0])+'">'+o[1]+'</button>';}).join("")+'</div>';
  if(!st&&!GPS.plan&&!gpsNg())h+=mdFila([{cor:"co-correr",cam:"co-caminar",bic:"bi-bici"}[k]]);
  h+=nums+sen+(st&&st.top&&km>st.top?'<p class="note info">Ya pasaste tu tope de hoy ('+st.top+' km).</p>':'')+(gpsNg()?'':'<div class="mapahueco"></div>'+(typeof PWA!=="undefined"&&PWA?'<button type="button" class="lnk small mapsn" data-gps="calles">'+(mapCalles()?'Quitar calles (gasta menos datos)':'Ver calles')+'</button>':''));
  if(st&&st.hueco>60000)h+='<p class="small muted">Hubo '+Math.round(st.hueco/60000)+' min sin GPS (pantalla apagada o sin señal); ese tramo va en línea recta.</p>';
  if(!st)h+='<button type="button" class="btn pri gpsgo" data-gps="empezar"'+(gpsOn()||gpsNg()?'':' disabled')+'>Empezar</button><p class="small muted">'+(gpsNg()?'Deja la app abierta y la pantalla prendida para que suene cada cambio.':'Deja la app abierta y la pantalla prendida: en el iPhone el GPS se detiene si la bloqueas. La app trata de que no se apague sola.')+'</p>';
  else h+=(st.g?'<div class="gpsb">'+(st.g.i<st.g.P.length?k==="nat"?gpsNatB(st.g):'<button type="button" class="btn ghost" data-gps="sig">'+(gpsSolo(k)?'Siguiente':'Siguiente tramo')+'</button>':'')+(typeof speechSynthesis!=="undefined"?'<button type="button" class="btn ghost" data-gps="voz" aria-pressed="'+gpsVozOn()+'">Voz: '+(gpsVozOn()?'sí':'no')+'</button>':'')+'</div>':'')+'<div class="gpsb"><button type="button" class="btn '+(st.pausa?'pri':'ghost')+'" data-gps="pausa">'+(st.pausa?'Seguir':'Pausar')+'</button><button type="button" class="btn pri" data-gps="fin">Terminar y guardar</button></div>'+
    '<div class="gpsb"><button type="button" class="btn ghost sm" data-gps="bloq">Bloquear toques</button><button type="button" class="lnk small" data-gps="tirar">'+(GPS.del?'Toca otra vez para borrar esta grabación':'Borrar sin guardar')+'</button></div>';
  if(GPS.bloq)h+='<div class="gpslk"><p>Toques bloqueados</p><button type="button" class="btn ghost" data-gps="desbloq">Mantén presionado para desbloquear</button></div>';
  v.innerHTML='<div class="gpsin">'+h+'</div>';gpsMapa(v,rt);}
function gpsEmpieza(){var pl=GPS.plan;if(!gpsOn()&&!gpsNg())return;GPS.st={k:GPS.k,t0:Date.now(),pz:0,pts:[],m:0,dia:iso(TODAY)};
  if(pl){GPS.st.g={P:serPasos(pl),i:0,a:0,m0:0,tr:[]};if(GPS.k==="nat")GPS.st.g.mt=1;if(pl.top)GPS.st.top=pl.top;if(pl.ng)GPS.st.ng=1;if(pl.ti)GPS.st.ti=pl.ti;GPS.plan=null;if(typeof ensureAudio==="function")ensureAudio();gpsVoz(gpsDice(GPS.st.k,GPS.st.g.P[0]));}
  gpsGuardaCur();gpsWake();if(!GPS.st.ng)gpsMira();gpsPinta();if(typeof sfx==="function")sfx("serie");}
function gpsPausa(){var st=GPS.st;if(!st)return;if(st.pausa){st.pz+=Date.now()-st.pausa;delete st.pausa;st.corte=true;gpsWake();}else{st.pausa=Date.now();gpsSuelta();}gpsGuardaCur();gpsPinta();}
function gpsTermina(){var st=GPS.st;if(!st)return;st.fin=st.pausa||Date.now();var ms=gpsMs(st),k=st.k,km=Math.round(st.m/10)/100,mi=Math.max(1,Math.round(ms/60000)),d=fromIso(st.dia||iso(TODAY));
  if(ddiff(d,TODAY)!==0)d=TODAY;   /* si cruzó la medianoche, va hoy */
  var dd=dayDoc(d);if(!dd.dp)dd.dp={};var v=depSanSes(k,dd.dp[k])||{m:0},ya=v.m>0;
  v.m=Math.min(600,(ya?v.m:0)+mi);if(km>=0.1)v.km=Math.min(300,Math.round(((ya&&v.km?v.km:0)+km)*100)/100);var rt=gpsSimpl(st.pts,300);if(rt.length>=2)v.rt=rt;
  if(st.ti==="par"||st.ti==="ent"&&v.ti!=="par")v.ti=st.ti;
  if(st.g){var g=st.g;serAvanza(g,ms,st.m);if(g.i<g.P.length&&ms-g.a>=5000&&!(g.mt&&g.P[g.i].u==="m"))serAvanza(g,ms,st.m,true);if(g.tr.length){v.tr=g.tr;v.bt=g.P.length;}
    if(g.mt){var mt=(ya&&v.mt?v.mt:0)+gpsMts(g);if(mt>=25)v.mt=Math.min(20000,mt);}}
  dd.dp[k]=depSanSes(k,v);saveDay(d);var ri=gpsRitmo(st);GPS.st=null;gpsGuardaCur();gpsDeja();gpsSuelta();
  if(typeof sfx==="function")sfx("logro");var av=(depNom(k)+": "+(k==="nat"&&v.mt?depNum(v.mt)+" m en "+depMinTx(v.m):(km>=0.1?km+" km en ":"")+depMinTx(mi))+(st.ti==="par"?". Al terminar el partido, cambia los minutos y pon el resultado.":". Abajo puedes poner "+(k==="nat"?"":st.ng&&!gpsSolo(k)?"tus kilómetros y ":"")+"qué tan duro fue."));
  if(typeof selDay!=="undefined"&&!sameDay(selDay,d))selDay=d;
  if(rt.length>=2){GPS.res={k:k,rt:rt,ms:ms,km:km,ri:ri,av:av};clearInterval(GPS.tick);gpsMapaFuera();gpsPinta();var vv=$("gpsv");if(vv)vv.scrollTop=0;}else{gpsCierra();toast(av);}
  if(typeof renderHoy==="function")renderHoy();}
function gpsTira(){if(!GPS.del){GPS.del=true;gpsPinta();return;}GPS.st=null;gpsGuardaCur();gpsDeja();gpsSuelta();GPS.del=false;toast("Grabación borrada");gpsCierra();}
(function(){if(typeof document==="undefined")return;
  document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-gps],[data-gpsk]");if(!b)return;
    if(b.dataset.gpsk){GPS.k=b.dataset.gpsk;gpsPinta();return;}var a=b.dataset.gps;
    if(GPS.bloq&&a!=="desbloq")return;
    if(a==="abrir")gpsAbrir(b.dataset.gpsd);else if(a==="cerrar")gpsCierra();else if(a==="empezar")gpsEmpieza();else if(a==="pausa")gpsPausa();
    else if(a==="fin")gpsTermina();else if(a==="tirar")gpsTira();else if(a==="sig"){gpsGuia(true);gpsPinta();}else if(a==="serie"){var sg=GPS.st&&GPS.st.g;if(sg&&!GPS.st.pausa){serBloque(sg,gpsMs(GPS.st));gpsGuardaCur();gpsVoz(sg.i<sg.P.length?gpsDice(GPS.st.k,sg.P[sg.i]):"Terminaste tu sesión. Bien hecho.");gpsPinta();}}else if(a==="voz"){var on=gpsVozOn();try{localStorage.setItem("pvmui:voz",on?"0":"1");}catch(x){}if(on)speechSynthesis.cancel();else{if(typeof sndLvl==="function"&&!sndLvl())toast("Prende los sonidos en Ajustes para oír la voz");gpsVoz("Voz activada");}gpsPinta();}else if(a==="calles"){try{localStorage.setItem("pvmui:mapa",mapCalles()?"0":"1");}catch(x){}gpsPinta();}else if(a==="bloq"){GPS.bloq=true;gpsPinta();}});
  /* desbloquear: mantener presionado 1 s (para que no se quite solo en la bolsa) */
  var hold=null;document.addEventListener("pointerdown",function(e){var b=e.target.closest&&e.target.closest('[data-gps="desbloq"]');if(!b)return;hold=setTimeout(function(){GPS.bloq=false;gpsPinta();},1000);});
  ["pointerup","pointercancel","pointerleave"].forEach(function(t){document.addEventListener(t,function(){clearTimeout(hold);});});
  document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible"&&GPS.st&&!GPS.st.pausa){gpsWake();gpsGuia();gpsPinta();}});
  if(gpsLee())setTimeout(function(){if(typeof toast==="function")toast("Tienes una grabación de GPS en curso: ábrela en Hoy › Deportes");},1500);
})();
if(typeof module!=="undefined")module.exports={gpsDist:gpsDist,gpsPaso:gpsPaso,gpsSimpl:gpsSimpl,gpsSanRt:gpsSanRt,gpsHMS:gpsHMS,GPS_MAXV:GPS_MAXV};
