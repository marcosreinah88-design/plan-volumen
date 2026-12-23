/* ===== natación (segundo del orden aprobado por Marcos el 21 dic 2026: "series por metros, estilo y descanso").
   Funciona igual que correr.js y usa sus piezas (coSemana, coSet, coReg…) y las de series.js (formato, dibujo, editor, reloj).
   - Plan: cfg.dep.nat = {d,min,h, nv nivel 0–3, fo "cal" tranquilo | "mej" mejorar ritmo, es estilo principal cro|dor|pec, al alberca 25|50,
     rt segundos en nadar 100 m suave, ini lunes en que empezó, s0 semana inicial, mia sesiones propias, arm, emb}.
   - Registro: dp.nat = {m,e,mt metros, tr:[[tipo,segundos,metros],…], bt cuántos eran}. Con "Ya hice toda la serie" los segundos van en 0.
   - Guía: la pantalla de gps.js en modo sin GPS: marcas al llegar y el descanso corre solo.
   Reglas de genNatacion (sin IA y sin azar):
   - Nivel 0 (no nada 25 m sin parar): NO hay plan. Primero clases: las clases formales pueden bajar el riesgo de ahogarse (CDC, Preventing Drowning).
     Sí puede armar a mano lo que hace en su clase.
   - Nivel 1: 12 semanas, de 8 × 25 m a 400 m seguidos, máximo 3 días de serie. La sesión completa sube 15 % o menos por semana.
     Referencia de tamaño: 62 mujeres sin entrenar nadaron en promedio 1,177 m por hora la semana 1 y 1,787 m la semana 15, 3 días por
     semana y sin abandonos (Mohr 2014, BioMed Res Int). La tabla y el 15 % son elecciones prácticas: no hay un tope probado en natación.
   - Series fuertes de 6, 8 y 10 repeticiones con 2 min de descanso: el formato de Mohr 2014 (6–10 × 30 s al máximo, 2 min de pausa).
     Bajó la presión sistólica (−6 mmHg) parecido a 1 h seguida (−4), con 3–5 min de nado fuerte. Aquí va en metros (25 o 50) porque en
     la alberca se cuenta así; 30 s eran unos 22–27 m en ese estudio.
   - Nadar mejora el VO2máx en adultos sanos: +5.9 mL/kg/min (Lahart y Metsios 2018, 29 estudios). En nadadores de competencia los
     intervalos también (Jin 2026, 11 estudios, edad media 15 años: no son adultos que empiezan).
   - A ritmo: repeticiones de 100 m con descanso corto. Elección práctica.
   - Fuerte + a ritmo: un cuarto del tiempo de la semana o menos, igual que en correr. Ciclo de 4 semanas (85, 92, 100 y 75 %): práctico.
   - Hombro: más volumen se asoció con más dolor en adolescentes que compiten (J Athl Train 2020;55:32–41, 12 estudios, 1,460 personas); sin punto de corte.
     Pecho y rodilla: la patada abre la rodilla por dentro; 75 % de 36 pechistas tuvieron dolor al menos 3 veces por temporada
     (Rovere y Nichols 1985, citado en van Dorssen 2015). A quien cuida la rodilla se le avisa si escoge pecho.
   - Nunca se pide aguantar la respiración ni nadar bajo el agua: riesgo de desmayo (CDC). Nadar acompañado o con salvavidas.
   - Minutos: salen de cuánto tardas en 100 m; sin ese dato, 3:20, 2:45 o 2:10 según el nivel (3:20 es el ritmo de Mohr 2014 en la semana 15).
   - Embarazo: no se da este plan; muchas veces se puede nadar, pero lo dice su médico.
   Pruebas: node tests/natacion.test.js ===== */
var NANV=["Estoy aprendiendo: todavía no nado 25 m sin parar","Nado de 25 a 100 m y descanso","Nado 200 m o más sin parar","Nado 3 o más veces por semana"],NAFO={cal:"Nadar tranquilo",mej:"Mejorar mi ritmo"};
/* semanas del nivel 1: [repeticiones, metros, descanso s] */
var NAW=[[8,25,45],[10,25,45],[12,25,40],[7,50,60],[8,50,60],[9,50,45],[5,100,75],[6,100,60],[3,200,90],[2,300,90],[2,350,90],[1,400,0]];
/* limpieza del plan; sin var de este archivo (sanDoc corre antes) */
function naSanPlan(x,o){if([0,1,2,3].indexOf(x.nv)>=0)o.nv=x.nv;if(x.fo==="cal"||x.fo==="mej")o.fo=x.fo;
  if(x.es==="cro"||x.es==="dor"||x.es==="pec")o.es=x.es;if(x.al===25||x.al===50)o.al=x.al;
  if(typeof x.rt==="number"&&x.rt===Math.floor(x.rt)&&x.rt>=60&&x.rt<=360)o.rt=x.rt;
  if(typeof x.ini==="string"&&/^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(x.ini))o.ini=x.ini;
  if(typeof x.s0==="number"&&x.s0===Math.floor(x.s0)&&x.s0>0&&x.s0<=11)o.s0=x.s0;
  if(x.mia){var M=(typeof serSanMia==="function"?serSanMia:require("./series.js").serSanMia)("nat",x.mia);if(M)o.mia=M;}
  if(x.arm===1&&!o.mia)o.arm=1;if(x.emb===1)o.emb=1;return o;}
/* segundos por 100 m: los suyos o los del nivel */
function naRt(c){return c&&c.rt?c.rt:!c||c.nv==null?165:c.nv<=1?200:c.nv===2?165:130;}
/* lo usa serFac: 165 s es la base de serTipos("nat") */
function naFac(){return typeof depPlan==="function"?naRt(depPlan().nat)/165:1;}
/* o = {nv 1–3,fo,es,al,rt,min, n días por semana, i cuál de la semana (0…), sem semana (0…)} → {t,b} */
function genNatacion(o){var nv=[1,2,3].indexOf(o.nv)>=0?o.nv:1,n=Math.max(1,Math.min(7,o.n||1)),i=Math.max(0,Math.min(n-1,o.i||0)),sem=Math.max(0,o.sem||0),M=Math.max(20,Math.min(180,o.min||45)),
    P50=o.al===50,es=["cro","dor","pec"].indexOf(o.es)>=0?o.es:"cro",f=naRt({nv:nv,rt:o.rt})/165,SS=typeof serSeg==="function"?serSeg:require("./series.js").serSeg;
  function sg(p){return SS("nat",{k:p[0],v:p[1],u:p[2]},f);}
  function dur(B){return B.reduce(function(a,q){return a+(Array.isArray(q[1])?q[0]*q[1].reduce(function(x,p){return x+sg(p);},0):sg(q));},0);}
  function rep(r,p,d){return r===1?p:[r,[p,["des",d,"s"]]];}
  if(nv===1){
    var cal=P50?rep(2,["cal",50,"m","lib"],45):rep(4,["cal",25,"m","lib"],30),tec=P50?rep(2,["tec",50,"m","pat"],45):rep(4,["tec",25,"m","pat"],30),enf=["enf",50,"m","lib"];
    /* máximo 3 días con la serie de la semana; los demás, técnica corta */
    if(n>3&&(n===4?[0,2,3]:n===7?[0,3,6]:[0,2,4]).indexOf(i)<0){var tp=["tec",P50?50:25,"m",es],td=P50?45:30;return {t:"Técnica",b:[cal,rep(Math.max(1,Math.min(P50?4:8,Math.floor((M*60-dur([cal,enf]))/(sg(tp)+td)))),tp,td),enf]};}
    var w=NAW[Math.min(11,sem)].slice();if(P50&&w[1]===25)w=[Math.ceil(w[0]/2),50,60];
    var T=M*60,B=[cal,tec,enf];if(T-dur(B)<4*sg(["sua",50,"m"])+180)B=[cal,enf];var L=T-dur(B);
    while(w[0]>1&&w[0]*(sg(["sua",w[1],"m"])+w[2])>L)w[0]--;
    while(w[0]===1&&w[1]>50&&sg(["sua",w[1],"m"])>L)w[1]-=50;
    B.splice(B.length-1,0,rep(w[0],["sua",w[1],"m",es],w[2]));
    return {t:w[0]===1?w[1]+" m seguidos":"Series de "+w[1]+" m",b:B};}
  var c=sem%4,S=Math.max(20,Math.round(M*[.85,.92,1,.75][c]))*60,mej=o.fo!=="cal"&&c!==3,corta=S<35*60;
  var ini=[["cal",corta?100:nv===3?300:200,"m","lib"]],fin=["enf",corta?50:100,"m","lib"];
  if(!corta)ini.push([2,[["tec",50,"m","pat"],["des",20,"s"],["tec",50,"m",es],["des",20,"s"]]]);
  var libre=S-dur(ini)-sg(fin);
  /* llena el tiempo que sobra con repeticiones suaves de d metros; si no caben 2, de menos metros */
  function suave(l,D,des){for(var j=0;j<D.length;j++){var r=Math.min(30,Math.floor(l/(sg(["sua",D[j],"m"])+des)));if(r>=2)return [rep(r,["sua",D[j],"m",es],des)];}return [];}
  function arma(t,g){return {t:t,b:ini.concat(g,[fin])};}
  function series(){var m=nv===3||P50?50:25,u=sg(["fue",m,"m"])+120,r=Math.min([6,8,10][c],Math.floor(libre/u));if(r<4)return null;
    return arma("Series fuertes",[rep(r,["fue",m,"m",es],120)].concat(suave(libre-r*u,[100,50],20)));}
  function ritmo(){var d=nv===3?20:30,s=sg(["rit",100,"m"]),r=Math.min(nv===3?10:6,Math.floor(S*.38/s),Math.floor(libre/(s+d)));if(r<2)return null;
    return arma("A ritmo",[rep(r,["rit",100,"m",es],d)].concat(suave(libre-r*(s+d),[100,50],20)));}
  var q=null;
  if(mej&&n>=2){if(i===(n===2?0:1))q=c===1?ritmo():series();else if(i===3&&nv===3&&n>=5)q=c===1?series():ritmo();}
  if(q)return q;
  if(n>1&&i===n-1)return arma("Larga y suave",suave(libre,nv===3?[400,200,100,50]:[200,100,50],30));
  return arma("Suave",suave(libre*.85,nv===3?[200,100,50]:[100,50],20));}
/* sesiones listas para el editor */
function naListas(){function r(n,p,d){return [n,[p,["des",d,"s"]]];}
  return [{t:"Para empezar",b:[r(4,["cal",25,"m","lib"],30),r(4,["tec",25,"m","pat"],30),r(8,["sua",25,"m","cro"],45),["enf",50,"m","lib"]]},
  {t:"1,000 m suaves",b:[["cal",200,"m","lib"],r(7,["sua",100,"m","cro"],20),["enf",100,"m","lib"]]},
  {t:"Series fuertes",b:[["cal",200,"m","lib"],r(8,["fue",25,"m","cro"],120),r(4,["sua",100,"m","cro"],20),["enf",100,"m","lib"]]},
  {t:"A ritmo",b:[["cal",200,"m","lib"],r(6,["rit",100,"m","cro"],30),r(2,["sua",100,"m","cro"],20),["enf",100,"m","lib"]]},
  {t:"Técnica",b:[["cal",200,"m","lib"],[4,[["tec",50,"m","pat"],["des",20,"s"],["tec",50,"m","bra"],["des",20,"s"],["tec",50,"m","cro"],["des",20,"s"]]],["enf",100,"m","lib"]]},
  {t:"Cuatro estilos",b:[["cal",200,"m","lib"],[3,[["sua",50,"m","mar"],["des",30,"s"],["sua",50,"m","dor"],["des",20,"s"],["sua",50,"m","pec"],["des",20,"s"]]],r(3,["sua",50,"m","cro"],20),["enf",100,"m","lib"]]}];}

/* ===== pantalla ===== */
var NAD=null,NAAP=false,NARTS=[90,110,130,150,165,180,200,220,240,300];
function naOn(){return !!depPlan().nat;}
function naCfg(){var p=depPlan().nat||{d:[],min:45,h:""};return {d:p.d,min:p.min,h:p.h,nv:p.nv,fo:p.fo||"mej",es:p.es||"cro",al:p.al||25,rt:p.rt,ini:p.ini||"",s0:p.s0||0,mia:p.mia||null,arm:p.arm,emb:p.emb};}
function naSem(c){return c.ini?coSemana(c.s0,mondayOf(fromIso(c.ini)),mondayOf(TODAY),coHechas("nat"),c.d.length):c.s0;}
function naDia(){var d=NAD||TODAY;if(ddiff(mondayOf(d),mondayOf(TODAY))!==0)d=NAD=TODAY;return d;}
function naGen(c,n,i){return genNatacion({nv:c.nv,fo:c.fo,es:c.es,al:c.al,rt:c.rt,min:c.min,n:n,i:i,sem:naSem(c)});}
/* sesión de una fecha: la de ese día o, si nadas otro día, la primera de la semana que no has hecho */
function naSes(d){var c=naCfg(),K=c.mia?DEP_DIAS.filter(function(q){return c.mia[q];}):c.d,i=K.indexOf(KEYS[d.getDay()]),mon=mondayOf(d);
  if(i<0){i=0;for(var j=0;j<K.length;j++){if(!(coReg(addD(mon,DEP_DIAS.indexOf(K[j])),"nat").m>0)){i=j;break;}}}
  return c.mia?c.mia[K[i]]:naGen(c,Math.max(1,K.length),i);}
function naChip(a,v,t,on){return '<button type="button" class="chip" data-naa="'+a+'|'+v+'" aria-pressed="'+on+'">'+t+'</button>';}
function naHTML(){var c=naCfg();
  if(c.emb)return '<div class="card norut"><h2>Nadar en embarazo</h2><p>Este plan no está hecho para el embarazo. Muchas veces se puede nadar, pero pregúntale primero a tu médico.</p><p class="small muted">Lo que nades lo puedes anotar en Hoy, en Deportes.</p><button type="button" class="btn ghost sm" data-na="noemb">Mi médico me dijo que sí, o no estoy en embarazo</button></div>';
  if(c.arm)return '<div class="card norut"><h2>Arma tus sesiones de natación</h2><p>Elige tus días y arma cada sesión: metros, estilo, descanso y repeticiones. También puedes partir de una lista.</p><button type="button" class="btn pri" data-na="editar">Armar mis sesiones</button><button type="button" class="btn ghost" data-na="app">Que la app las arme</button></div>';
  if(c.nv==null&&!c.mia)return '<div class="card norut"><h2>¿Cuánto nadas hoy?</h2><p>Con esto la app te arma un plan. Lo puedes cambiar después.</p><div class="conv">'+NANV.map(function(t,i){return '<button type="button" class="btn ghost" data-naa="nv|'+i+'">'+t+'</button>';}).join("")+'</div><button type="button" class="lnk" data-na="editar">Prefiero armar mis sesiones</button></div>';
  if(!c.mia&&c.nv===0)return '<div class="card norut"><h2>Primero, clases con instructor</h2><p>Las clases de natación ayudan a bajar el riesgo de ahogarse, y una app no puede cuidarte en el agua. Por eso aquí no te doy un plan todavía.</p><button type="button" class="btn pri" data-naa="nv|1">Ya nado 25 m sin parar</button><button type="button" class="btn ghost" data-na="editar">Anotar lo que hago en mi clase</button><p class="small muted">Tus clases también las puedes marcar en Hoy, en Deportes.</p></div>';
  if(!c.mia&&!c.d.length)return '<div class="card norut"><h2>¿Qué días vas a nadar?</h2><p>'+(c.nv===1?'Para empezar, lo ideal son 3 días.':'Elige tus días y cuánto tiempo tienes.')+'</p><button type="button" class="btn pri" data-dep="abrir">Elegir días</button></div>';
  var d=naDia(),S=naSes(d),r=coReg(d,"nat"),fut=ddiff(d,TODAY)>0,hoy=sameDay(d,TODAY),mon=mondayOf(TODAY),K=c.d,q=KEYS[d.getDay()],h="",L=coHechas("nat");
  var D=[0,1,2,3,4,5,6].map(function(i){return addD(mon,i);}).filter(function(x){return K.indexOf(KEYS[x.getDay()])>=0||sameDay(x,TODAY)||coReg(x,"nat").m>0;});
  h+='<div class="chips" aria-label="Día de natación">'+D.map(function(x){return '<button type="button" class="chip" data-nad="'+iso(x)+'" aria-pressed="'+sameDay(x,d)+'" style="--cc:var(--ok)"><i></i>'+DAYS[x.getDay()].s+' '+x.getDate()+(sameDay(x,TODAY)?' · hoy':'')+(coReg(x,"nat").m>0?' ✓':'')+'</button>';}).join("")+'</div>';
  var sem=c.mia?0:naSem(c),ant=Object.keys(L).sort().reverse().filter(function(k){return k<iso(d);})[0],mt=serMts(S);
  h+='<div class="wo-head" style="--dc:var(--ok)"><div class="tt"><div style="display:grid;gap:6px"><span class="eyebrow">'+DAYS[d.getDay()].n+(c.h&&K.indexOf(q)>=0?' · '+hm(mins(c.h)):'')+(c.mia?'':c.nv===1?' · semana '+Math.min(12,sem+1)+' de 12':' · semana '+(sem%4+1)+' de 4')+'</span><h1>'+esc(S.t||"Natación")+'</h1></div></div>'+
    '<p class="wostat">'+(mt?'<span class="stat"><b>'+depNum(mt)+'</b> m</span>':'')+'<span>≈'+serMin("nat",S)+' min · '+(c.mia?'tu rutina':NAFO[c.nv===1?"cal":c.fo].toLowerCase())+'</span></p>'+serBarras("nat",S)+
    (K.length&&K.indexOf(q)<0&&!(r.m>0)?'<p class="note info">Hoy no te toca. Si nadas, se guarda hoy.</p>':'')+
    (ant?'<p class="small muted">La vez pasada ('+fmtD(ant)+'): '+[depMinTx(L[ant].m),depResumen("nat",L[ant])].filter(Boolean).join(" · ")+'</p>':'')+'</div>';
  if(!c.mia&&c.es==="pec"&&coZonas(["rod"]).length)h+='<p class="note info">Marcaste que cuidas la rodilla. La patada de pecho la carga por dentro: mejor crol o dorso, o pregúntale a tu fisioterapeuta.</p>';
  if(!c.mia&&c.nv===1&&sem>=12)h+='<div class="card norut"><h2>Terminaste las 12 semanas</h2><p>Ya puedes pasar al siguiente nivel.</p><button type="button" class="btn pri" data-naa="nv|2">Pasar a «'+NANV[2]+'»</button></div>';
  if(r.m>0)h+=naFinHTML(r);
  else if(hoy)h+='<button type="button" class="btn pri yogo" data-na="guia">'+ic("play")+'Empezar con guía y reloj</button><button type="button" class="btn ghost" data-na="ya">Ya la hice</button>';
  else if(!fut)h+='<button type="button" class="btn ghost" data-na="ya">Ya la hice</button>';
  if(fut)h+='<p class="note info">Vista previa: se anota cuando llegue el día.</p>';
  h+='<div class="card">'+serLista("nat",S)+'</div>'+naAjHTML(c,sem);
  var z=coZonas(["hom","rod","lum"]);
  h+=more("naseg","Antes de meterte al agua",'<p class="small muted">'+(z.length?'Marcaste que cuidas '+z.map(function(x){return {hom:"el hombro",rod:"la rodilla",lum:"la espalda baja"}[x];}).join(" y ")+': pregúntale a tu médico o fisioterapeuta antes de seguir el plan. ':'')+'Nada con alguien o donde haya salvavidas. No aguantes la respiración bajo el agua ni respires muy rápido antes de sumergirte: te puedes desmayar. No nades si tomaste alcohol. Si te duele el hombro, sientes dolor en el pecho o te mareas, sal del agua.'+(!c.mia&&c.nv===1&&c.al===50?' En alberca de 50 m usa el carril de la orilla, para agarrarte si te cansas.':'')+'</p>')+
    more("naev","De dónde sale este plan",'<p class="small muted">Nadar mejora la capacidad aeróbica en adultos sanos (Lahart 2018, 29 estudios). Las series fuertes con 2 min de descanso siguen un estudio con 62 mujeres sin entrenar y con la presión un poco alta: bajaron la presión parecido a nadar una hora seguida (Mohr 2014). Más volumen se ha asociado con dolor de hombro en adolescentes que compiten, pero nadie ha probado cuánto subir por semana. Por eso la tabla de 12 semanas, subir 15 % o menos, las series a ritmo y el ciclo de 4 semanas son elecciones prácticas.</p>');
  return h;}
function naFinHTML(r){var M=DEP_MIN.concat(DEP_MIN.indexOf(r.m)<0?[r.m]:[]).sort(function(a,b){return a-b;}),T=serTipos("nat"),N=(r.tr||[]).filter(function(x){return x[0]!=="des";});
  return '<div class="card yofin"><b>'+ic("check")+'Sesión guardada'+(r.mt?': '+depNum(r.mt)+' m':'')+'</b><div class="depx"><label><span>Minutos</span><select data-naf="m">'+M.map(function(m){return '<option value="'+m+'"'+(m===r.m?' selected':'')+'>'+depMinTx(m)+'</option>';}).join("")+'</select></label>'+
    '<label><span>Metros</span><input type="number" inputmode="numeric" min="25" max="20000" step="25" data-naf="mt" value="'+(r.mt||'')+'" placeholder="1000"></label>'+
    '<label><span>¿Qué tan duro?</span><select data-naf="e"><option value="">—</option>'+[1,2,3,4,5,6,7,8,9,10].map(function(n){return '<option value="'+n+'"'+(r.e===n?' selected':'')+'>'+n+' · '+DEP_ESF[n]+'</option>';}).join("")+'</select></label></div>'+
    (N.length?more("natr","Tus tramos ("+N.length+")",'<ol class="cotr">'+N.map(function(x){return '<li><span class="serp sn'+T[x[0]][1]+'"></span><b>'+T[x[0]][0]+(x[2]?' '+serCant(x[2],"m","nat"):'')+'</b><span>'+(x[1]?depMS(x[1]):'—')+'</span><span>'+(x[1]&&x[2]?depMS(x[1]/(x[2]/100))+' /100 m':'')+'</span></li>';}).join("")+'</ol>'):'')+
    '<button type="button" class="lnk small" data-na="borrar">Borrar esta sesión</button></div>';}
function naAjHTML(c,sem){var E=serEst("nat"),rt=naRt(c);
  var com='<span class="eyebrow">Cuánto tardas en nadar 100 m suave</span><div class="chips">'+NARTS.concat(NARTS.indexOf(rt)<0?[rt]:[]).sort(function(a,b){return a-b;}).map(function(s){return naChip("rt",s,depMS(s),rt===s);}).join("")+'</div><p class="small muted">Sirve para calcular los minutos de cada sesión.</p>';
  if(c.mia)return '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn ghost sm" data-na="editar">Editar mis sesiones</button><button type="button" class="btn ghost sm" data-na="app">Que la app las arme</button></div>'+more("naaj","Mi ritmo",'<div class="yoaj">'+com+'</div>');
  return more("naaj","Ajustar mi plan",'<div class="yoaj"><button type="button" class="btn ghost sm" data-na="editar">Armarlo a mi gusto</button><span class="eyebrow">Nivel</span><div class="chips">'+NANV.map(function(t,i){return naChip("nv",i,i?t:"Estoy aprendiendo",c.nv===i);}).join("")+'</div>'+
    (c.nv===1?'':'<span class="eyebrow">Qué buscas</span><div class="chips">'+Object.keys(NAFO).map(function(k){return naChip("fo",k,NAFO[k],c.fo===k);}).join("")+'</div>'+(c.fo==="mej"&&c.d.length<2?'<p class="small muted">Con un solo día todo va suave. Con 2 o más, uno es fuerte.</p>':''))+
    '<span class="eyebrow">Estilo principal</span><div class="chips">'+["cro","dor","pec"].map(function(k){return naChip("es",k,E[k],c.es===k);}).join("")+'</div>'+
    '<span class="eyebrow">Alberca</span><div class="chips">'+[25,50].map(function(m){return naChip("al",m,m+" m",c.al===m);}).join("")+'</div>'+com+
    '<span class="eyebrow">Minutos</span><div class="chips">'+[30,45,60,75,90].map(function(m){return naChip("min",m,m,c.min===m);}).join("")+'</div>'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn ghost sm" data-dep="abrir">Cambiar días y hora</button>'+(sem>0?'<button type="button" class="btn ghost sm" data-na="menos">Repetir la semana pasada</button>':'')+(c.nv!==1||sem<11?'<button type="button" class="btn ghost sm" data-na="mas">Pasar a la siguiente semana</button>':'')+'</div></div>');}
function naPonSem(p,s){p.ini=iso(mondayOf(TODAY));p.s0=p.nv===1?Math.max(0,Math.min(11,s)):((s%4)+4)%4;}
function naPonMia(p,D){coPonMia(p,D,"nat");}
function naEdita(){var c=naCfg(),D={};if(c.mia)D=c.mia;else if(c.nv&&!c.arm)c.d.forEach(function(q,i){D[q]=naGen(c,c.d.length,i);});
  serAbrir({k:"nat",tt:"Mis sesiones",D:D,L:naListas(),dia:KEYS[naDia().getDay()],fin:function(N){coSet(function(p){naPonMia(p,N);},"nat");toast("Sesiones guardadas");
    if(c.arm&&PF.BV){var o=sget("perfil"),p=o&&o.p?JSON.parse(JSON.stringify(o.p)):null;if(p&&p.BV&&ardAjusta(p)){sput("perfil",{p:p});setTimeout(function(){location.reload();},500);return;}}
    renderEntreno();}});}
(function(){if(typeof document==="undefined")return;var v=$("v-entreno");if(!v)return;
  v.addEventListener("click",function(e){var b,t=e.target,re=function(){renderEntreno();};
    if((b=t.closest("[data-nad]"))){NAD=fromIso(b.dataset.nad);re();return;}
    if((b=t.closest("[data-naa]"))){var q=b.dataset.naa.split("|");coSet(function(p){if(q[0]==="fo"||q[0]==="es")p[q[0]]=q[1];else if(q[0]==="nv")coNivel(p,+q[1]);else p[q[0]]=+q[1];},"nat");re();return;}
    if(!(b=t.closest("[data-na]")))return;var a=b.dataset.na,d=naDia();
    if(a==="guia"){var S=naSes(TODAY);gpsAbrir("nat",{t:S.t,b:S.b,ng:1});return;}
    if(a==="editar"){naEdita();return;}
    if(a==="ya"){var r=coReg(d,"nat"),x=naSes(d),mt=serMts(x);r.m=serMin("nat",x);if(mt)r.mt=mt;coPon(d,r,"nat");if(typeof sfx==="function")sfx("ejercicio");toast("Sesión guardada. Cambia los metros si hiciste otros.");}
    if(a==="borrar"){if(b.dataset.seg!=="1"){b.dataset.seg="1";b.textContent="Toca otra vez para borrarla";return;}coPon(d,{m:0},"nat");}
    if(a==="noemb")coSet(function(p){delete p.emb;},"nat");
    if(a==="menos"||a==="mas"){var s=naSem(naCfg())+(a==="mas"?1:-1);coSet(function(p){naPonSem(p,s);},"nat");}
    if(a==="app"){if(!NAAP&&!naCfg().arm){NAAP=true;b.textContent="¿Seguro? Se borran las sesiones que armaste. Toca otra vez";return;}NAAP=false;coSet(function(p){delete p.mia;delete p.arm;},"nat");}
    re();});
  v.addEventListener("change",function(e){var f=e.target.dataset.naf;if(!f)return;var d=naDia(),r=coReg(d,"nat"),n=parseInt(e.target.value,10);
    if(e.target.value===""||!isFinite(n))delete r[f];else r[f]=n;if(!r.m)r.m=coReg(d,"nat").m;coPon(d,r,"nat");renderEntreno();});
  document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("[data-nat]")){YOT="nat";NAD=sameDay(mondayOf(selDay),mondayOf(TODAY))?selDay:TODAY;show("entreno");}});
})();
if(typeof module!=="undefined")module.exports={NANV:NANV,NAW:NAW,naRt:naRt,naSanPlan:naSanPlan,genNatacion:genNatacion,naListas:naListas};
