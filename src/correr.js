/* ===== correr (orden aprobado por Marcos el 21 dic 2026: correr, natación, equipo, bici, box/raqueta).
   "Se arma igual que yoga: escoges tus días y armas cada sesión, o la app te hace un plan según tu nivel, con guía y reloj."
   - Quién la ve: quien tiene Correr en sus deportes (cfg.dep.cor). En Entreno sale la pestaña "Correr". Sin nivel, primero lo pregunta.
   - Plan: cfg.dep.cor = {d,min,h, nv nivel 0–2, fo "cal" tranquilo | "mej" mejorar ritmo, ini lunes en que empezó, s0 semana inicial,
     mia sesiones propias por día (series.js), arm 1 = la arma después, emb 1 = embarazo}.
   - Registro: dp.cor = {m,e,km,rt (gps.js), tr:[[tipo,segundos,metros],…] tramos de la guía, bt cuántos eran}.
   - Guía con reloj: vive en la pantalla del GPS (gps.js), que ya guarda la grabación si la app se cierra.
   Reglas de genCorrer (sin IA y sin azar):
   - De cero: 12 semanas de caminar y correr, 3 días por semana, hasta 30 min seguidos. Mismo formato que los programas para
     principiantes de Buist 2008 (532 personas): 5 min de caminata antes y después y paso con el que puedes platicar. Ahí subir más
     lento (13 vs 8 semanas) NO bajó las lesiones (20.8 % vs 20.3 %), así que no se promete eso.
   - Cada sesión del plan de cero queda a lo más 10 % más larga que la mayor de antes, y a quien ya tiene km anotados se le dice su
     tope del día: en 5 205 corredores, pasar más de 10 % de la carrera más larga de los últimos 30 días se asoció con más lesiones
     por sobreuso (Frandsen 2025, Br J Sports Med 59(17); observacional; +10–30 %: HR 1.64). Lo que se subió de una semana a otra no se asoció.
   - Ya corre: casi todo suave y, con 3 días o más y meta "mejorar", un día fuerte (dos con 5 días o más y nivel 2). Lo fuerte queda en
     un cuarto del tiempo o menos. Ningún reparto de intensidad ganó en tiempo de carrera (Oliveira 2024), por eso se deja lo suave.
   - Series: 4 × 4 min fuerte con 3 min suave (Helgerud 2007: más VO2máx que correr suave o a umbral); intervalos vs continuo:
     ventaja pequeña (Milanović 2015). Con menos nivel, 2 min y 2 min: elección práctica.
   - Ciclo de 4 semanas (85 %, 92 %, 100 % y 75 % del tiempo que pusiste): elección práctica, no sale de un estudio.
   - La semana avanza solo si hiciste al menos 2 sesiones (o la única que tienes). Desde la segunda semana sin correr, baja una.
   - Intensidad con la prueba de platicar; suele quedar un poco arriba del umbral medido en laboratorio (Ballweg 2013).
   - Embarazo: no se da este plan; quien ya corría puede seguir si no hay complicaciones (ACOG 804, 2020), con su médico.
   Pruebas: node tests/correr.test.js ===== */
var CONV=["Empiezo de cero","Corro de 20 a 30 min seguidos","Corro 3 o más veces por semana"],COFO={cal:"Correr tranquilo",mej:"Mejorar mi ritmo"};
/* semanas del plan de cero: [veces, segundos corriendo, segundos caminando]; 1 vez y 0 = seguido */
var COW=[[10,60,60],[6,120,90],[4,180,120],[4,240,90],[3,360,120],[3,420,90],[2,600,120],[2,720,120],[1,1200,0],[1,1500,0],[1,1680,0],[1,1800,0]];
/* limpieza del plan y de la sesión; sin var de este archivo (sanDoc corre antes) */
function coSer(){return typeof serSanMia==="function"?{mia:serSanMia,tr:serSanTr}:(function(s){return {mia:s.serSanMia,tr:s.serSanTr};})(require("./series.js"));}
function coSanPlan(x,o){if([0,1,2].indexOf(x.nv)>=0)o.nv=x.nv;if(x.fo==="cal"||x.fo==="mej")o.fo=x.fo;
  if(typeof x.ini==="string"&&/^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(x.ini))o.ini=x.ini;
  if(typeof x.s0==="number"&&x.s0===Math.floor(x.s0)&&x.s0>0&&x.s0<=11)o.s0=x.s0;
  if(x.mia){var M=coSer().mia("cor",x.mia);if(M)o.mia=M;}
  if(x.arm===1&&!o.mia)o.arm=1;if(x.emb===1)o.emb=1;return o;}
/* k = deporte: natación usa lo mismo (natacion.js) */
function coSanSes(v,o,k){var T=v.tr?coSer().tr(k||"cor",v.tr):null;if(T){o.tr=T;if(typeof v.bt==="number"&&v.bt===Math.floor(v.bt)&&v.bt>=T.length&&v.bt<=200)o.bt=v.bt;}return o;}
function coRep(p){return p[0]===1?["sua",p[1],"s"]:[p[0],[["sua",p[1],"s"],["cam",p[2],"s"]]];}
/* o = {nv,fo,min, n días por semana, i cuál de la semana (0…), sem semana (0…)} → {t,b} */
function genCorrer(o){var nv=[0,1,2].indexOf(o.nv)>=0?o.nv:0,n=Math.max(1,Math.min(7,o.n||1)),i=Math.max(0,Math.min(n-1,o.i||0)),sem=Math.max(0,o.sem||0),M=Math.max(20,Math.min(180,o.min||45));
  if(nv===0){
    /* máximo 3 días de correr; los demás, caminar */
    if(n>3&&(n===4?[0,2,3]:n===7?[0,3,6]:[0,2,4]).indexOf(i)<0)return {t:"Caminata",b:[["cam",Math.min(30,M)*60,"s"]]};
    var w=COW[Math.min(11,sem)].slice(),T=(M-10)*60;while(w[0]>1&&w[0]*(w[1]+w[2])>T)w[0]--;
    if(w[0]===1&&w[1]>T)w[1]=T;
    return {t:w[0]===1?"Correr seguido":"Caminar y correr",b:[["cam",300,"s"],w[0]===1?["sua",w[1],"s"]:coRep(w),["enf",300,"s"]]};}
  var c=sem%4,S=Math.max(20,Math.round(M*[.85,.92,1,.75][c])),mej=o.fo!=="cal"&&c!==3;
  function suave(m,t){return {t:t,b:[["cal",300,"s"],["sua",(m-10)*60,"s"],["enf",300,"s"]]};}
  var libre=(S-15)*60;   /* 10 min de calentar y 5 de enfriar */
  function con(t,g,usa){var so=Math.floor((libre-usa)/60)*60,b=[["cal",600,"s"]];if(so>=180)b.push(["sua",so,"s"]);b.push(g,["enf",so>=180||so<=0?300:300+so,"s"]);return {t:t,b:b};}
  function series(){var u=nv===2?[4,240,180]:[6,120,120],k=Math.min(u[0],Math.floor(libre/(u[1]+u[2])));
    if(k<3){u=[6,120,120];k=Math.min(6,Math.floor(libre/240));}if(k<2)return null;
    return con("Series",[k,[["fue",u[1],"s"],["sua",u[2],"s"]]],k*(u[1]+u[2]));}
  function ritmo(){var m=Math.min(nv===2?15:10,Math.floor((libre/60-4)/2));if(m<4)return null;return con("A ritmo",[2,[["rit",m*60,"s"],["sua",120,"s"]]],(m*2+4)*60);}
  var q=null;
  if(mej&&n>=3){if(i===1)q=c===1?ritmo():series();else if(i===3&&nv===2&&n>=5)q=c===1?series():ritmo();}
  if(q)return q;
  return n>1&&i===n-1?suave(S,"Larga y suave"):suave(Math.max(20,Math.round(S*.8)),"Suave");}
/* en qué semana del plan vas. L = {iso: 1} días en que corriste; ini y hoy = lunes (Date). La actual no cuenta */
function coSemana(s0,ini,hoy,L,n){var s=s0||0,vac=0,need=Math.min(2,Math.max(1,n)),K=Object.keys(L),m=ini,g=0;
  function ks(d){return d.getFullYear()+"-"+(d.getMonth()<9?"0":"")+(d.getMonth()+1)+"-"+(d.getDate()<10?"0":"")+d.getDate();}
  while(m<hoy&&g++<520){var z=new Date(m.getFullYear(),m.getMonth(),m.getDate()+7),a=ks(m),b=ks(z),h=K.filter(function(k){return k>=a&&k<b;}).length;
    if(h>=need){s++;vac=0;}else if(!h){vac++;if(vac>1)s=Math.max(0,s-1);}else vac=0;m=z;}
  return s;}
/* la carrera más larga de los 30 días antes de esa fecha (km) y el tope de hoy (+10 %) */
function coTope(L,ks,k30){var mx=0;Object.keys(L).forEach(function(k){if(k<ks&&k>=k30&&L[k].km>mx)mx=L[k].km;});return mx?{km:mx,top:Math.floor(mx*11+1e-9)/10}:null;}
function coResumen(v){return v.tr&&v.tr.length?v.tr.length+(v.bt?" de "+v.bt:"")+" tramos":"";}
/* sesiones listas para el editor */
function coListas(){return [{t:"Caminar y correr",b:[["cam",300,"s"],[10,[["sua",60,"s"],["cam",60,"s"]]],["enf",300,"s"]]},{t:"Suave 30",b:[["cal",300,"s"],["sua",1200,"s"],["enf",300,"s"]]},
  {t:"Series 4 × 4",b:[["cal",600,"s"],[4,[["fue",240,"s"],["sua",180,"s"]]],["enf",300,"s"]]},{t:"Series de 400 m",b:[["cal",600,"s"],[6,[["fue",400,"m"],["sua",200,"m"]]],["enf",300,"s"]]},
  {t:"A ritmo",b:[["cal",600,"s"],[2,[["rit",480,"s"],["sua",120,"s"]]],["enf",300,"s"]]},{t:"5 km suaves",b:[["cal",300,"s"],["sua",5000,"m"],["enf",300,"s"]]},{t:"Larga 60",b:[["cal",300,"s"],["sua",3000,"s"],["enf",300,"s"]]}];}

/* ===== pantalla ===== */
var COD=null,COAP=false;
function coOn(){return !!depPlan().cor;}
function coCfg(){var p=depPlan().cor||{d:[],min:45,h:""};return {d:p.d,min:p.min,h:p.h,nv:p.nv,fo:p.fo||"mej",ini:p.ini||"",s0:p.s0||0,mia:p.mia||null,arm:p.arm,emb:p.emb};}
/* lo común con natación: k = deporte, sin k es correr */
function coSet(f,k){k=k||"cor";var C=JSON.parse(JSON.stringify(sget("cfg")||{})),P=depSanPlan(C.dep)||{};if(!P[k])return;f(P[k]);C.dep=depSanPlan(P);sput("cfg",C);}
function coHechas(q){q=q||"cor";var T=depTodos(),o={};Object.keys(T).forEach(function(k){if(T[k][q])o[k]=T[k][q];});return o;}
function coSem(c){return c.ini?coSemana(c.s0,mondayOf(fromIso(c.ini)),mondayOf(TODAY),coHechas(),c.d.length):c.s0;}
function coDia(){var d=COD||TODAY;if(ddiff(mondayOf(d),mondayOf(TODAY))!==0)d=COD=TODAY;return d;}
function coReg(d,k){k=k||"cor";var dd=dayDoc(d);return (dd.dp&&depSanSes(k,dd.dp[k]))||{m:0};}
function coPon(d,v,k){k=k||"cor";var dd=dayDoc(d);if(!dd.dp)dd.dp={};dd.dp[k]=depSanSes(k,v)||{m:0};saveDay(d);}
/* sesión de una fecha: la de ese día o, si corres otro día, la primera de la semana que no has hecho */
function coSes(d){var c=coCfg(),K=c.mia?DEP_DIAS.filter(function(q){return c.mia[q];}):c.d,q=KEYS[d.getDay()],i=K.indexOf(q),mon=mondayOf(d);
  if(i<0){i=0;for(var j=0;j<K.length;j++){if(!(coReg(addD(mon,DEP_DIAS.indexOf(K[j]))).m>0)){i=j;break;}}}
  return c.mia?c.mia[K[i]]:genCorrer({nv:c.nv,fo:c.fo,min:c.min,n:Math.max(1,K.length),i:i,sem:coSem(c)});}
function coZonas(L){L=L||["rod","lum"];var z=typeof cjZonas==="function"&&PF.RUT?cjZonas():PF.BV&&PF.BV.r&&Array.isArray(PF.BV.r.zonas)?PF.BV.r.zonas:[];return z.filter(function(q){return L.indexOf(q)>=0;});}
function coHTML(){var c=coCfg();
  if(c.emb)return '<div class="card norut"><h2>Correr en embarazo</h2><p>Este plan no está hecho para el embarazo. Si ya corrías antes y no hay complicaciones, muchas veces se puede seguir, pero pregúntale primero a tu médico.</p><p class="small muted">Lo que corras lo puedes anotar en Hoy, en Deportes.</p><button type="button" class="btn ghost sm" data-co="noemb">Mi médico me dijo que sí, o no estoy en embarazo</button></div>';
  if(c.arm)return '<div class="card norut"><h2>Arma tus sesiones de correr</h2><p>Elige tus días y arma cada sesión: calentar, correr, caminar y repetir. También puedes partir de una lista.</p><button type="button" class="btn pri" data-co="editar">Armar mis sesiones</button><button type="button" class="btn ghost" data-co="app">Que la app las arme</button></div>';
  if(c.nv==null&&!c.mia)return '<div class="card norut"><h2>¿Cuánto corres hoy?</h2><p>Con esto la app te arma un plan. Lo puedes cambiar después.</p><div class="conv">'+CONV.map(function(t,i){return '<button type="button" class="btn ghost" data-coa="nv|'+i+'">'+t+'</button>';}).join("")+'</div><button type="button" class="lnk" data-co="editar">Prefiero armar mis sesiones</button></div>';
  if(!c.mia&&!c.d.length)return '<div class="card norut"><h2>¿Qué días vas a correr?</h2><p>'+(c.nv===0?'Para empezar, lo ideal son 3 días con descanso en medio.':'Elige tus días y cuánto tiempo tienes.')+'</p><button type="button" class="btn pri" data-dep="abrir">Elegir días</button></div>';
  var d=coDia(),S=coSes(d),r=coReg(d),fut=ddiff(d,TODAY)>0,hoy=sameDay(d,TODAY),mon=mondayOf(TODAY),K=c.d,q=KEYS[d.getDay()],h="",L=coHechas();
  var D=[0,1,2,3,4,5,6].map(function(i){return addD(mon,i);}).filter(function(x){return K.indexOf(KEYS[x.getDay()])>=0||sameDay(x,TODAY)||coReg(x).m>0;});
  h+='<div class="chips" aria-label="Día de correr">'+D.map(function(x){return '<button type="button" class="chip" data-cod="'+iso(x)+'" aria-pressed="'+sameDay(x,d)+'" style="--cc:var(--ok)"><i></i>'+DAYS[x.getDay()].s+' '+x.getDate()+(sameDay(x,TODAY)?' · hoy':'')+(coReg(x).m>0?' ✓':'')+'</button>';}).join("")+'</div>';
  var sem=c.mia?0:coSem(c),ant=Object.keys(L).sort().reverse().filter(function(k){return k<iso(d);})[0];
  h+='<div class="wo-head" style="--dc:var(--ok)"><div class="tt"><div style="display:grid;gap:6px"><span class="eyebrow">'+DAYS[d.getDay()].n+(c.h&&K.indexOf(q)>=0?' · '+hm(mins(c.h)):'')+(c.mia?'':c.nv===0?' · semana '+Math.min(12,sem+1)+' de 12':' · semana '+(sem%4+1)+' de 4')+'</span><h1>'+esc(S.t||"Correr")+'</h1></div></div>'+
    '<p class="wostat"><span class="stat"><b>≈'+serMin("cor",S)+'</b> min</span><span>'+(c.mia?'tu rutina':COFO[c.nv===0?"cal":c.fo].toLowerCase())+'</span></p>'+serBarras("cor",S)+
    (K.length&&K.indexOf(q)<0&&!(r.m>0)?'<p class="note info">Hoy no te toca. Si corres, se guarda hoy.</p>':'')+
    (ant?'<p class="small muted">La vez pasada ('+fmtD(ant)+'): '+[depMinTx(L[ant].m),depResumen("cor",L[ant])].filter(Boolean).join(" · ")+'</p>':'')+'</div>';
  var tp=coTope(L,iso(d),iso(addD(d,-30)));
  if(tp&&!(r.m>0))h+='<p class="note info">Tu carrera más larga de los últimos 30 días fue de '+tp.km+' km. Hoy no pases de '+tp.top+' km.</p>';
  if(!c.mia&&c.nv===0&&sem>=12)h+='<div class="card norut"><h2>Terminaste las 12 semanas</h2><p>Ya puedes pasar al siguiente nivel.</p><button type="button" class="btn pri" data-coa="nv|1">Pasar a «'+CONV[1]+'»</button></div>';
  if(r.m>0)h+=coFinHTML(r);
  else if(hoy)h+='<button type="button" class="btn pri yogo" data-co="gps">'+ic("play")+'Empezar con guía y GPS</button><div class="yobt"><button type="button" class="btn ghost" data-co="banda">En caminadora</button><button type="button" class="btn ghost" data-co="ya">Ya la hice</button></div>';
  else if(!fut)h+='<button type="button" class="btn ghost" data-co="ya">Ya la hice</button>';
  if(fut)h+='<p class="note info">Vista previa: se anota cuando llegue el día.</p>';
  h+='<div class="card">'+serLista("cor",S)+'</div>'+coAjHTML(c,sem);
  var z=coZonas();
  h+=more("coseg","Antes de empezar",'<p class="small muted">'+(z.length?'Marcaste que cuidas '+z.map(function(x){return x==="rod"?"la rodilla":"la espalda baja";}).join(" y ")+': pregúntale a tu médico o fisioterapeuta antes de seguir el plan. ':'')+'Si sientes dolor en el pecho, mareo o te falta el aire de forma rara, para y busca ayuda médica. Si te duele una articulación o cambias la pisada por dolor, deja de correr ese día.</p>')+
    more("coev","De dónde sale este plan",'<p class="small muted">En 5,205 corredores, hacer una carrera más de 10 % más larga que la mayor de los últimos 30 días se asoció con más lesiones (Frandsen 2025). El plan de cero usa el formato de caminar y correr de un estudio con 532 principiantes (Buist 2008); subir más lento no bajó las lesiones ahí. Las series de 4 × 4 min mejoraron más la capacidad aeróbica que correr suave (Helgerud 2007), y contra correr seguido la ventaja es pequeña (Milanović 2015). Ningún reparto entre suave y fuerte mejoró más los tiempos; casi todo suave con un poco muy fuerte subió algo más la capacidad aeróbica, sobre todo en atletas (Oliveira 2024). El ciclo de 4 semanas y cuándo avanza la semana son elecciones prácticas.</p>');
  return h;}
function coFinHTML(r){var M=DEP_MIN.concat(DEP_MIN.indexOf(r.m)<0?[r.m]:[]).sort(function(a,b){return a-b;}),T=serTipos("cor");
  return '<div class="card yofin"><b>'+ic("check")+'Carrera guardada'+(depRitmo("cor",r)?': '+r.km+' km a '+depRitmo("cor",r):'')+'</b><div class="depx"><label><span>Minutos</span><select data-cof="m">'+M.map(function(m){return '<option value="'+m+'"'+(m===r.m?' selected':'')+'>'+depMinTx(m)+'</option>';}).join("")+'</select></label>'+
    '<label><span>Kilómetros</span><input type="number" inputmode="decimal" min="0.1" max="300" step="0.01" data-cof="km" value="'+(r.km||'')+'" placeholder="5"></label>'+
    '<label><span>¿Qué tan duro?</span><select data-cof="e"><option value="">—</option>'+[1,2,3,4,5,6,7,8,9,10].map(function(n){return '<option value="'+n+'"'+(r.e===n?' selected':'')+'>'+n+' · '+DEP_ESF[n]+'</option>';}).join("")+'</select></label></div>'+
    (r.rt?'<div class="deprt">'+gpsSVG(r.rt,300,150)+'</div>':'')+
    (r.tr?more("cotr","Tus tramos ("+r.tr.length+(r.bt?" de "+r.bt:"")+")",'<ol class="cotr">'+r.tr.map(function(x){return '<li><span class="serp sn'+T[x[0]][1]+'"></span><b>'+T[x[0]][0]+'</b><span>'+depMS(x[1])+'</span><span>'+(x[2]>=20?serCant(x[2],"m")+' · '+depMS(x[1]/(x[2]/1000))+' /km':'')+'</span></li>';}).join("")+'</ol>'):'')+
    '<button type="button" class="lnk small" data-co="borrar">Borrar esta carrera</button></div>';}
function coAjHTML(c,sem){var ch=function(a,v,t,on){return '<button type="button" class="chip" data-coa="'+a+'|'+v+'" aria-pressed="'+on+'">'+t+'</button>';};
  if(c.mia)return '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn ghost sm" data-co="editar">Editar mis sesiones</button><button type="button" class="btn ghost sm" data-co="app">Que la app las arme</button></div>';
  return more("coaj","Ajustar mi plan",'<div class="yoaj"><button type="button" class="btn ghost sm" data-co="editar">Armarlo a mi gusto</button><span class="eyebrow">Nivel</span><div class="chips">'+CONV.map(function(t,i){return ch("nv",i,t,c.nv===i);}).join("")+'</div>'+
    (c.nv===0?'':'<span class="eyebrow">Qué buscas</span><div class="chips">'+Object.keys(COFO).map(function(k){return ch("fo",k,COFO[k],c.fo===k);}).join("")+'</div>'+(c.fo==="mej"&&c.d.length<3?'<p class="small muted">Con menos de 3 días todo va suave. Con 3 o más, uno es fuerte.</p>':''))+
    '<span class="eyebrow">Minutos</span><div class="chips">'+[30,45,60,75,90].map(function(m){return ch("min",m,m,c.min===m);}).join("")+'</div>'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn ghost sm" data-dep="abrir">Cambiar días y hora</button>'+(sem>0?'<button type="button" class="btn ghost sm" data-co="menos">Repetir la semana pasada</button>':'')+(c.nv!==0||sem<11?'<button type="button" class="btn ghost sm" data-co="mas">Pasar a la siguiente semana</button>':'')+'</div></div>');}
/* deja la semana en s a partir de hoy */
function coPonSem(p,s){p.ini=iso(mondayOf(TODAY));p.s0=p.nv===0?Math.max(0,Math.min(11,s)):((s%4)+4)%4;}
function coNivel(p,nv){p.nv=nv;p.ini=iso(mondayOf(TODAY));delete p.s0;delete p.arm;}
function coPonMia(p,D,k){k=k||"cor";var M=serSanMia(k,D);if(!M)return;p.mia=M;delete p.arm;p.d=DEP_DIAS.filter(function(q){return M[q];});p.min=Math.max(10,Math.min(300,Math.max.apply(null,p.d.map(function(q){return serMin(k,M[q]);}))));}
function coEdita(){var c=coCfg(),D={};if(c.mia)D=c.mia;else if(c.nv!=null&&!c.arm)c.d.forEach(function(q,i){D[q]=genCorrer({nv:c.nv,fo:c.fo,min:c.min,n:c.d.length,i:i,sem:coSem(c)});});
  serAbrir({k:"cor",tt:"Mis sesiones",D:D,L:coListas(),dia:KEYS[coDia().getDay()],fin:function(N){coSet(function(p){coPonMia(p,N);});toast("Sesiones guardadas");
    if(c.arm&&PF.BV){var o=sget("perfil"),p=o&&o.p?JSON.parse(JSON.stringify(o.p)):null;if(p&&p.BV&&ardAjusta(p)){sput("perfil",{p:p});setTimeout(function(){location.reload();},500);return;}}
    renderEntreno();}});}
/* empieza la guía: gps.js lleva el reloj */
function coGuia(ng){var S=coSes(TODAY),L=coHechas(),tp=coTope(L,iso(TODAY),iso(addD(TODAY,-30)));gpsAbrir("cor",{t:S.t,b:S.b,top:tp?tp.top:0,ng:ng?1:0});}
(function(){if(typeof document==="undefined")return;var v=$("v-entreno");if(!v)return;
  v.addEventListener("click",function(e){var b,t=e.target,re=function(){renderEntreno();};
    if((b=t.closest("[data-cod]"))){COD=fromIso(b.dataset.cod);re();return;}
    if((b=t.closest("[data-coa]"))){var q=b.dataset.coa.split("|");coSet(function(p){if(q[0]==="fo")p.fo=q[1];else if(q[0]==="nv")coNivel(p,+q[1]);else p.min=+q[1];});re();return;}
    if(!(b=t.closest("[data-co]")))return;var a=b.dataset.co,d=coDia();
    if(a==="gps"||a==="banda"){coGuia(a==="banda");return;}
    if(a==="editar"){coEdita();return;}
    if(a==="ya"){var r=coReg(d);r.m=serMin("cor",coSes(d));coPon(d,r);if(typeof sfx==="function")sfx("ejercicio");toast("Carrera guardada. Pon tus kilómetros y qué tan duro fue.");}
    if(a==="borrar"){if(b.dataset.seg!=="1"){b.dataset.seg="1";b.textContent="Toca otra vez para borrarla";return;}coPon(d,{m:0});}
    if(a==="noemb")coSet(function(p){delete p.emb;});
    if(a==="menos"||a==="mas"){var s=coSem(coCfg())+(a==="mas"?1:-1);coSet(function(p){coPonSem(p,s);});}
    if(a==="app"){if(!COAP&&!coCfg().arm){COAP=true;b.textContent="¿Seguro? Se borran las sesiones que armaste. Toca otra vez";return;}COAP=false;coSet(function(p){delete p.mia;delete p.arm;});}
    re();});
  v.addEventListener("change",function(e){var f=e.target.dataset.cof;if(!f)return;var d=coDia(),r=coReg(d),n=f==="km"?parseFloat(String(e.target.value).replace(",",".")):+e.target.value;
    if(e.target.value===""||!isFinite(n))delete r[f];else r[f]=n;if(!r.m)r.m=coReg(d).m;coPon(d,r);renderEntreno();});
  document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("[data-cor]")){YOT="cor";COD=sameDay(mondayOf(selDay),mondayOf(TODAY))?selDay:TODAY;show("entreno");}});
})();
if(typeof module!=="undefined")module.exports={CONV:CONV,COW:COW,genCorrer:genCorrer,coSemana:coSemana,coTope:coTope,coSanPlan:coSanPlan,coSanSes:coSanSes,coListas:coListas,coResumen:coResumen};
