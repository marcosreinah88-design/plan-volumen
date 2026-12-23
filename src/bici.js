/* ===== bici (cuarto del orden aprobado por Marcos el 21 dic 2026: "usa casi lo mismo que correr").
   Funciona igual que correr.js y usa sus piezas (coSemana, coSet, coReg…) y las de series.js (formato, dibujo, editor, reloj).
   - Plan: cfg.dep.bic = {d,min,h, nv nivel 0–2, fo "cal" tranquilo | "mej" mejorar, lu "c" calle | "f" bici fija, ini lunes en que empezó,
     s0 semana inicial, mia sesiones propias, arm, emb}.
   - Registro: dp.bic = {m,e,km,rt recorrido, tr:[[tipo,segundos,metros],…], bt cuántos eran}.
   - Guía: la pantalla del GPS (gps.js); en bici fija va sin GPS y los km se ponen al terminar.
   Reglas de genBici (sin IA y sin azar):
   - De cero: 8 semanas, de 20 a 45 min suaves. En 13 estudios de bici fija lo común fueron 2–3 días de 45–60 min y la capacidad aeróbica
     subió en los 6 que la midieron, pero la evidencia es de muy baja calidad (Chavarrias 2019, Medicina 55(8):452). La tabla y
     subir 15 % o menos por semana son elecciones prácticas: no encontramos un tope probado en bici, y el 10 % de correr no se copia aquí.
   - Ya anda en bici: casi todo suave y, con 2 días o más y meta "mejorar", un día fuerte (dos con 5 días o más y nivel 2). Lo fuerte
     queda en un cuarto del tiempo o menos. Entre repartos de intensidad no hubo diferencia en contrarreloj (Oliveira 2024, 17 estudios, 437 personas).
   - Series de 4 × 8 min: en 35 ciclistas recreativos entrenados, 7 semanas, 4 × 8 min subió el VO2pico 11.4 %; 4 × 4 min 5.5 %, 4 × 16 min 5.6 %
     y solo suave 4.2 % (Seiler 2013, Scand J Med Sci Sports). El descanso de 3 min y hacer menos series cuando no hay tiempo: prácticos.
   - Series cortas de 30 s fuerte y 15 s suave, 13 seguidas y hasta 3 bloques con 3 min: +8.7 % de VO2máx contra +2.6 % con 4 × 5 min en
     16 ciclistas que compiten (Rønnestad 2015). Solo nivel 2 y solo en bici fija: en la calle no se puede ver el reloj cada 15 s sin riesgo.
   - Ciclo de 4 semanas (85, 92, 100 y 75 %): elección práctica, igual que en correr.
   - Cadencia: la que te acomode; no hay evidencia fuerte a favor de pedalear lento a propósito (Hansen y Rønnestad 2017, 7 estudios).
   - Rodilla: los estudios de posición y dolor son pocos, transversales y de certeza baja (Bini y Flores Bini 2018), por eso no se promete que
     mover el asiento lo evite. Casco: 48 % menos lesiones de cabeza y 60 % menos graves (Høye 2018, 55 estudios).
   - Primera clase de spinning: hay casos de daño muscular grave (rabdomiólisis) en quien va por primera vez (serie de 5 en Singapur, PMC8276198).
   - Embarazo: no se da este plan; lo dice su médico.
   Pruebas: node tests/bici.test.js ===== */
var BINV=["Empiezo de cero o hace mucho que no ando","Aguanto 45 min seguidos","Ando en bici 3 o más veces por semana"],BIFO={cal:"Andar tranquilo",mej:"Mejorar mi condición"},BILU={c:"En la calle",f:"En bici fija"};
/* minutos de cada semana del plan de cero */
var BIW=[20,22,25,28,32,36,40,45];
/* limpieza del plan; sin var de este archivo (sanDoc corre antes) */
function biSanPlan(x,o){if([0,1,2].indexOf(x.nv)>=0)o.nv=x.nv;if(x.fo==="cal"||x.fo==="mej")o.fo=x.fo;if(x.lu==="c"||x.lu==="f")o.lu=x.lu;
  if(typeof x.ini==="string"&&/^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(x.ini))o.ini=x.ini;
  if(typeof x.s0==="number"&&x.s0===Math.floor(x.s0)&&x.s0>0&&x.s0<=7)o.s0=x.s0;
  if(x.mia){var M=(typeof serSanMia==="function"?serSanMia:require("./series.js").serSanMia)("bic",x.mia);if(M)o.mia=M;}
  if(x.arm===1&&!o.mia)o.arm=1;if(x.emb===1)o.emb=1;return o;}
/* o = {nv,fo,lu,min, n días por semana, i cuál de la semana (0…), sem semana (0…)} → {t,b} */
function genBici(o){var nv=[0,1,2].indexOf(o.nv)>=0?o.nv:0,n=Math.max(1,Math.min(7,o.n||1)),i=Math.max(0,Math.min(n-1,o.i||0)),sem=Math.max(0,o.sem||0),M=Math.max(20,Math.min(180,o.min||45));
  function suave(m,t){return {t:t,b:[["cal",300,"s"],["sua",(m-10)*60,"s"],["enf",300,"s"]]};}
  if(nv===0){
    /* máximo 3 días de la tabla; los demás, 20 min */
    if(n>3&&(n===4?[0,2,3]:n===7?[0,3,6]:[0,2,4]).indexOf(i)<0)return suave(20,"Paseo corto");
    return suave(Math.min(M,BIW[Math.min(7,sem)]),"Paseo suave");}
  var c=sem%4,S=Math.max(20,Math.round(M*[.85,.92,1,.75][c])),mej=o.fo!=="cal"&&c!==3,dos=nv===2&&n>=5;
  var libre=(S-15)*60,tope=(S+S*.8*(n-1))*60*.25/(dos?2:1);   /* 10 min de calentar y 5 de enfriar; tope = segundos fuertes que caben en este día */
  function con(t,g,usa){var so=Math.floor((libre-usa)/60)*60,b=[["cal",600,"s"]];if(so>=180)b.push(["sua",so,"s"]);return {t:t,b:b.concat(g,[["enf",so>=180?300+Math.round((libre-usa-so)/60)*60:300+Math.floor((libre-usa)/60)*60,"s"]])};}
  function series(){var r;
    if(nv===2&&o.lu==="f"&&c===1){r=Math.min(3,Math.floor((libre+180)/765),Math.floor(tope/390));if(r>=1){var g=[];for(var j=0;j<r;j++){if(j)g.push(["sua",180,"s"]);g.push([13,[["fue",30,"s"],["sua",15,"s"]]]);}return con("Series cortas",g,r*585+(r-1)*180);}}
    var L=(nv===2?[[480,180,4,2]]:[]).concat([[240,180,4,2],[120,120,6,2]]);
    for(var k=0;k<L.length;k++){var u=L[k];r=Math.min(u[2],Math.floor(libre/(u[0]+u[1])),Math.floor(tope/u[0]));if(r>=u[3])return con("Series de "+u[0]/60+" min",[[r,[["fue",u[0],"s"],["sua",u[1],"s"]]]],r*(u[0]+u[1]));}
    return null;}
  function ritmo(){var m=Math.min(nv===2?15:10,Math.floor((libre/60-4)/2),Math.floor(tope/120));if(m<4)return null;return con("A ritmo",[[2,[["rit",m*60,"s"],["sua",120,"s"]]]],(m*2+4)*60);}
  var q=null,cor=nv===2&&o.lu==="f";   /* en bici fija la semana 2 lleva series cortas */
  if(mej&&n>=2){if(i===(n===2?0:1))q=c===1&&!cor?ritmo():series();else if(i===3&&dos)q=c===1&&!cor?series():ritmo();}
  if(q)return q;
  return n>1&&i===n-1?suave(S,"Larga y suave"):suave(Math.max(20,Math.round(S*.8)),"Suave");}
/* sesiones listas para el editor */
function biListas(){var c=["cal",600,"s"],e=["enf",300,"s"],s=[13,[["fue",30,"s"],["sua",15,"s"]]],d=["sua",180,"s"];
  return [{t:"Suave 30",b:[["cal",300,"s"],["sua",1200,"s"],["enf",300,"s"]]},{t:"Series 4 × 4",b:[c,[4,[["fue",240,"s"],["sua",180,"s"]]],e]},{t:"Series 4 × 8",b:[c,[4,[["fue",480,"s"],["sua",180,"s"]]],e]},
  {t:"Cortas 30 y 15 s",b:[c,s,d,s,d,s,e]},{t:"A ritmo",b:[c,[2,[["rit",720,"s"],["sua",180,"s"]]],e]},{t:"Subidas",b:[c,[5,[["sub",180,"s"],["sua",180,"s"]]],e]},
  {t:"20 km suaves",b:[["cal",300,"s"],["sua",20000,"m"],["enf",300,"s"]]},{t:"Larga 90",b:[["cal",300,"s"],["sua",4800,"s"],["enf",300,"s"]]}];}

/* ===== pantalla ===== */
var BID=null,BIAP=false;
function biCfg(){var p=depPlan().bic||{d:[],min:45,h:""};return {d:p.d,min:p.min,h:p.h,nv:p.nv,fo:p.fo||"mej",lu:p.lu||"c",ini:p.ini||"",s0:p.s0||0,mia:p.mia||null,arm:p.arm,emb:p.emb};}
function biSem(c){return c.ini?coSemana(c.s0,mondayOf(fromIso(c.ini)),mondayOf(TODAY),coHechas("bic"),c.d.length):c.s0;}
function biDia(){var d=BID||TODAY;if(ddiff(mondayOf(d),mondayOf(TODAY))!==0)d=BID=TODAY;return d;}
function biGen(c,n,i){return genBici({nv:c.nv,fo:c.fo,lu:c.lu,min:c.min,n:n,i:i,sem:biSem(c)});}
/* sesión de una fecha: la de ese día o, si sales otro día, la primera de la semana que no has hecho */
function biSes(d){var c=biCfg(),K=c.mia?DEP_DIAS.filter(function(q){return c.mia[q];}):c.d,i=K.indexOf(KEYS[d.getDay()]),mon=mondayOf(d);
  if(i<0){i=0;for(var j=0;j<K.length;j++){if(!(coReg(addD(mon,DEP_DIAS.indexOf(K[j])),"bic").m>0)){i=j;break;}}}
  return c.mia?c.mia[K[i]]:biGen(c,Math.max(1,K.length),i);}
function biChip(a,v,t,on){return '<button type="button" class="chip" data-bia="'+a+'|'+v+'" aria-pressed="'+on+'">'+t+'</button>';}
function biHTML(){var c=biCfg();
  if(c.emb)return '<div class="card norut"><h2>Bici en embarazo</h2><p>Este plan no está hecho para el embarazo. Muchas veces se puede usar bici fija, y en la calle hay riesgo de caerte. Pregúntale primero a tu médico.</p><p class="small muted">Lo que hagas lo puedes anotar en Hoy, en Deportes.</p><button type="button" class="btn ghost sm" data-bi="noemb">Mi médico me dijo que sí, o no estoy en embarazo</button></div>';
  if(c.arm)return '<div class="card norut"><h2>Arma tus sesiones de bici</h2><p>Elige tus días y arma cada sesión: calentar, suave, fuerte, subidas y repetir. También puedes partir de una lista.</p><button type="button" class="btn pri" data-bi="editar">Armar mis sesiones</button><button type="button" class="btn ghost" data-bi="app">Que la app las arme</button></div>';
  if(c.nv==null&&!c.mia)return '<div class="card norut"><h2>¿Cuánto andas en bici hoy?</h2><p>Con esto la app te arma un plan. Lo puedes cambiar después.</p><div class="conv">'+BINV.map(function(t,i){return '<button type="button" class="btn ghost" data-bia="nv|'+i+'">'+t+'</button>';}).join("")+'</div><button type="button" class="lnk" data-bi="editar">Prefiero armar mis sesiones</button></div>';
  if(!c.mia&&!c.d.length)return '<div class="card norut"><h2>¿Qué días vas a andar en bici?</h2><p>'+(c.nv===0?'Para empezar, 2 o 3 días está bien.':'Elige tus días y cuánto tiempo tienes.')+'</p><button type="button" class="btn pri" data-dep="abrir">Elegir días</button></div>';
  var d=biDia(),S=biSes(d),r=coReg(d,"bic"),fut=ddiff(d,TODAY)>0,hoy=sameDay(d,TODAY),mon=mondayOf(TODAY),K=c.d,q=KEYS[d.getDay()],h="",L=coHechas("bic");
  var D=[0,1,2,3,4,5,6].map(function(i){return addD(mon,i);}).filter(function(x){return K.indexOf(KEYS[x.getDay()])>=0||sameDay(x,TODAY)||coReg(x,"bic").m>0;});
  h+='<div class="chips" aria-label="Día de bici">'+D.map(function(x){return '<button type="button" class="chip" data-bid="'+iso(x)+'" aria-pressed="'+sameDay(x,d)+'" style="--cc:var(--ok)"><i></i>'+DAYS[x.getDay()].s+' '+x.getDate()+(sameDay(x,TODAY)?' · hoy':'')+(coReg(x,"bic").m>0?' ✓':'')+'</button>';}).join("")+'</div>';
  var sem=c.mia?0:biSem(c),ant=Object.keys(L).sort().reverse().filter(function(k){return k<iso(d);})[0];
  h+='<div class="wo-head" style="--dc:var(--ok)"><div class="tt"><div style="display:grid;gap:6px"><span class="eyebrow">'+DAYS[d.getDay()].n+(c.h&&K.indexOf(q)>=0?' · '+hm(mins(c.h)):'')+(c.mia?'':c.nv===0?' · semana '+Math.min(8,sem+1)+' de 8':' · semana '+(sem%4+1)+' de 4')+'</span><h1>'+esc(S.t||"Bici")+'</h1></div></div>'+
    '<p class="wostat"><span class="stat"><b>≈'+serMin("bic",S)+'</b> min</span><span>'+(c.mia?'tu rutina':BIFO[c.nv===0?"cal":c.fo].toLowerCase())+'</span></p>'+serBarras("bic",S)+
    (K.length&&K.indexOf(q)<0&&!(r.m>0)?'<p class="note info">Hoy no te toca. Si sales, se guarda hoy.</p>':'')+
    (ant?'<p class="small muted">La vez pasada ('+fmtD(ant)+'): '+[depMinTx(L[ant].m),depResumen("bic",L[ant])].filter(Boolean).join(" · ")+'</p>':'')+'</div>';
  if(!c.mia&&c.nv===0&&sem>=8)h+='<div class="card norut"><h2>Terminaste las 8 semanas</h2><p>Ya puedes pasar al siguiente nivel.</p><button type="button" class="btn pri" data-bia="nv|1">Pasar a «'+BINV[1]+'»</button></div>';
  if(r.m>0)h+=biFinHTML(r);
  else if(hoy){var f=c.lu==="f";h+='<button type="button" class="btn pri yogo" data-bi="'+(f?'fija':'gps')+'">'+ic("play")+(f?'Empezar en bici fija':'Empezar con guía y GPS')+'</button><div class="yobt"><button type="button" class="btn ghost" data-bi="'+(f?'gps':'fija')+'">'+(f?'En la calle':'En bici fija')+'</button><button type="button" class="btn ghost" data-bi="ya">Ya la hice</button></div>';}
  else if(!fut)h+='<button type="button" class="btn ghost" data-bi="ya">Ya la hice</button>';
  if(fut)h+='<p class="note info">Vista previa: se anota cuando llegue el día.</p>';
  h+='<div class="card">'+serLista("bic",S)+'</div>'+biAjHTML(c,sem);
  var z=coZonas(["rod","lum","mun"]);
  h+=more("biseg","Antes de empezar",'<p class="small muted">'+(z.length?'Marcaste que cuidas '+z.map(function(x){return {rod:"la rodilla",lum:"la espalda baja",mun:"la muñeca"}[x];}).join(" y ")+': pregúntale a tu médico o fisioterapeuta antes de seguir el plan. ':'')+'En la calle usa casco y luces, y haz lo fuerte en un lugar sin cruces. No mires la pantalla mientras avanzas: la voz te dice cada cambio. Pedalea a la velocidad que te acomode. Si es tu primera clase de spinning, baja la intensidad: hay casos de daño muscular serio en quien va por primera vez. Si después tienes mucho dolor o debilidad en las piernas, o la orina oscura, ve a urgencias. Con dolor en el pecho, mareo o falta de aire rara, para y busca ayuda médica.</p>')+
    more("biev","De dónde sale este plan",'<p class="small muted">En 35 ciclistas recreativos entrenados, las series de 4 × 8 min mejoraron más la capacidad aeróbica que las de 4 × 4, las de 4 × 16 o andar solo suave (Seiler 2013). Las series cortas de 30 s fuerte y 15 s suave ganaron a las de 5 min en 16 ciclistas que compiten (Rønnestad 2015); son pocos, y tú puedes responder distinto. Ningún reparto entre suave y fuerte fue mejor en contrarreloj; casi todo suave con un poco muy fuerte subió algo más la capacidad aeróbica, sobre todo en atletas (Oliveira 2024). En bici fija, 2 o 3 días por semana mejoraron la condición, con evidencia de baja calidad (Chavarrias 2019). El casco se asocia con 60 % menos lesiones graves de cabeza (Høye 2018). Todavía no se sabe bien qué posición evita el dolor de rodilla (Bini 2018). La tabla de 8 semanas, subir 15 % o menos y el ciclo de 4 semanas son elecciones prácticas.</p>');
  return h;}
function biFinHTML(r){var M=DEP_MIN.concat(DEP_MIN.indexOf(r.m)<0?[r.m]:[]).sort(function(a,b){return a-b;}),T=serTipos("bic");
  return '<div class="card yofin"><b>'+ic("check")+'Salida guardada'+(depRitmo("bic",r)?': '+r.km+' km a '+depRitmo("bic",r):'')+'</b><div class="depx"><label><span>Minutos</span><select data-bif="m">'+M.map(function(m){return '<option value="'+m+'"'+(m===r.m?' selected':'')+'>'+depMinTx(m)+'</option>';}).join("")+'</select></label>'+
    '<label><span>Kilómetros</span><input type="number" inputmode="decimal" min="0.1" max="300" step="0.01" data-bif="km" value="'+(r.km||'')+'" placeholder="20"></label>'+
    '<label><span>¿Qué tan duro?</span><select data-bif="e"><option value="">—</option>'+[1,2,3,4,5,6,7,8,9,10].map(function(n){return '<option value="'+n+'"'+(r.e===n?' selected':'')+'>'+n+' · '+DEP_ESF[n]+'</option>';}).join("")+'</select></label></div>'+
    (r.rt?'<div class="deprt">'+gpsSVG(r.rt,300,150)+'</div>':'')+
    (r.tr?more("bitr","Tus tramos ("+r.tr.length+(r.bt?" de "+r.bt:"")+")",'<ol class="cotr">'+r.tr.map(function(x){return '<li><span class="serp sn'+T[x[0]][1]+'"></span><b>'+T[x[0]][0]+'</b><span>'+depMS(x[1])+'</span><span>'+(x[2]>=50&&x[1]?serCant(x[2],"m")+' · '+Math.round(x[2]/x[1]*36)/10+' km/h':'')+'</span></li>';}).join("")+'</ol>'):'')+
    '<button type="button" class="lnk small" data-bi="borrar">Borrar esta salida</button></div>';}
function biAjHTML(c,sem){
  if(c.mia)return '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn ghost sm" data-bi="editar">Editar mis sesiones</button><button type="button" class="btn ghost sm" data-bi="app">Que la app las arme</button></div>';
  return more("biaj","Ajustar mi plan",'<div class="yoaj"><button type="button" class="btn ghost sm" data-bi="editar">Armarlo a mi gusto</button><span class="eyebrow">Nivel</span><div class="chips">'+BINV.map(function(t,i){return biChip("nv",i,t,c.nv===i);}).join("")+'</div>'+
    '<span class="eyebrow">Dónde</span><div class="chips">'+Object.keys(BILU).map(function(k){return biChip("lu",k,BILU[k],c.lu===k);}).join("")+'</div>'+
    (c.nv===0?'':'<span class="eyebrow">Qué buscas</span><div class="chips">'+Object.keys(BIFO).map(function(k){return biChip("fo",k,BIFO[k],c.fo===k);}).join("")+'</div>'+(c.fo==="mej"&&c.d.length<2?'<p class="small muted">Con un solo día todo va suave. Con 2 o más, uno es fuerte.</p>':''))+
    '<span class="eyebrow">Minutos</span><div class="chips">'+[30,45,60,90,120].map(function(m){return biChip("min",m,m,c.min===m);}).join("")+'</div>'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn ghost sm" data-dep="abrir">Cambiar días y hora</button>'+(sem>0?'<button type="button" class="btn ghost sm" data-bi="menos">Repetir la semana pasada</button>':'')+(c.nv!==0||sem<7?'<button type="button" class="btn ghost sm" data-bi="mas">Pasar a la siguiente semana</button>':'')+'</div></div>');}
function biPonSem(p,s){p.ini=iso(mondayOf(TODAY));p.s0=p.nv===0?Math.max(0,Math.min(7,s)):((s%4)+4)%4;}
function biPonMia(p,D){coPonMia(p,D,"bic");}
function biEdita(){var c=biCfg(),D={};if(c.mia)D=c.mia;else if(c.nv!=null&&!c.arm)c.d.forEach(function(q,i){D[q]=biGen(c,c.d.length,i);});
  serAbrir({k:"bic",tt:"Mis sesiones",D:D,L:biListas(),dia:KEYS[biDia().getDay()],fin:function(N){coSet(function(p){biPonMia(p,N);},"bic");toast("Sesiones guardadas");
    if(c.arm&&PF.BV){var o=sget("perfil"),p=o&&o.p?JSON.parse(JSON.stringify(o.p)):null;if(p&&p.BV&&ardAjusta(p)){sput("perfil",{p:p});setTimeout(function(){location.reload();},500);return;}}
    renderEntreno();}});}
(function(){if(typeof document==="undefined")return;var v=$("v-entreno");if(!v)return;
  v.addEventListener("click",function(e){var b,t=e.target,re=function(){renderEntreno();};
    if((b=t.closest("[data-bid]"))){BID=fromIso(b.dataset.bid);re();return;}
    if((b=t.closest("[data-bia]"))){var q=b.dataset.bia.split("|");coSet(function(p){if(q[0]==="fo"||q[0]==="lu")p[q[0]]=q[1];else if(q[0]==="nv")coNivel(p,+q[1]);else p.min=+q[1];},"bic");re();return;}
    if(!(b=t.closest("[data-bi]")))return;var a=b.dataset.bi,d=biDia();
    if(a==="gps"||a==="fija"){var S=biSes(TODAY);gpsAbrir("bic",{t:S.t,b:S.b,ng:a==="fija"?1:0});return;}
    if(a==="editar"){biEdita();return;}
    if(a==="ya"){var r=coReg(d,"bic");r.m=serMin("bic",biSes(d));coPon(d,r,"bic");if(typeof sfx==="function")sfx("ejercicio");toast("Salida guardada. Pon tus kilómetros y qué tan duro fue.");}
    if(a==="borrar"){if(b.dataset.seg!=="1"){b.dataset.seg="1";b.textContent="Toca otra vez para borrarla";return;}coPon(d,{m:0},"bic");}
    if(a==="noemb")coSet(function(p){delete p.emb;},"bic");
    if(a==="menos"||a==="mas"){var s=biSem(biCfg())+(a==="mas"?1:-1);coSet(function(p){biPonSem(p,s);},"bic");}
    if(a==="app"){if(!BIAP&&!biCfg().arm){BIAP=true;b.textContent="¿Seguro? Se borran las sesiones que armaste. Toca otra vez";return;}BIAP=false;coSet(function(p){delete p.mia;delete p.arm;},"bic");}
    re();});
  v.addEventListener("change",function(e){var f=e.target.dataset.bif;if(!f)return;var d=biDia(),r=coReg(d,"bic"),n=f==="km"?parseFloat(String(e.target.value).replace(",",".")):+e.target.value;
    if(e.target.value===""||!isFinite(n))delete r[f];else r[f]=n;if(!r.m)r.m=coReg(d,"bic").m;coPon(d,r,"bic");renderEntreno();});
  document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("[data-bic]")){YOT="bic";BID=sameDay(mondayOf(selDay),mondayOf(TODAY))?selDay:TODAY;show("entreno");}});
})();
if(typeof module!=="undefined")module.exports={BINV:BINV,BIW:BIW,genBici:genBici,biSanPlan:biSanPlan,biListas:biListas};
