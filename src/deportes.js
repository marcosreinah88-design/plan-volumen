/* ===== deportes (pedido por Marcos el 18 dic 2026: "otro tipo de entrenamiento, por ejemplo natación, tenis, pádel, basket, fútbol"):
   la app también lleva los deportes que haces además del gym. Simple a propósito: no pide nada en la bienvenida.
   - Plan: cfg.dep = {clave:{d:["mar","jue"],min:60,h:"18:00"|""}} (máx. 8). Se elige en Más → Tu día → Tus deportes (depAbrir()).
     Con días, Hoy te lo pone ese día; con hora, también sale en Tu día (dayItems, tipo "dep") y las comidas no caen encima.
   - Registro: en el doc del día, dp = {clave: {m minutos, e esfuerzo, …}} (m 0 = lo quitaste; así otro equipo no lo regresa al juntar).
     Se anota en Hoy, mosaico Deportes (#depc) y su panel (#deppn): palomita en lo que tocaba hoy o un toque en su mosaico (60 min, cambiable; correr, caminar y bici hoy preguntan "Con GPS" o "Ya lo hice");
     ya hecho, abajo salen esfuerzo y lo de ese deporte (metros, km, partido y resultado, sets).
   - Progreso → Resumen, tarjeta Deportes (#pgdep): carga por semana (8 semanas) y por deporte lo acumulado y récords.
   - No cuenta como sesión de gym, ni en rachas, medallas o semanas ganadas.
   - Funciones puras depSanPlan / depSanDia / depJunta (tests/deportes.test.js); sanDoc y mergeDay de app.js las llaman. ===== */
function DEPL(){return [["nat","Natación","🏊","agua"],["fut","Fútbol","⚽","equipo"],["bas","Básquet","🏀","equipo"],["ten","Tenis","🎾","raqueta"],["pad","Pádel","🎾","raqueta"],["vol","Voleibol","🏐","equipo"],
  ["cor","Correr","🏃","dist"],["bic","Bici","🚴","dist"],["cam","Caminar","🚶","dist"],["yog","Yoga","🧘","libre"],["box","Box o artes marciales","🥊","libre"],["bai","Baile","💃","libre"],["esc","Escalar","🧗","libre"],["otr","Otro deporte","🏅","libre"]];}
/* qué se mide en cada tipo (aprobado por Marcos el 18 dic 2026: "cómo va a medir cada deporte"):
   todos: minutos y esfuerzo 1–10 (escala CR-10; carga de la sesión = minutos × esfuerzo, Foster 2001, "session RPE",
   sirve para comparar un partido con una hora nadando). agua: metros → ritmo por 100 m. dist: km → ritmo por km (bici: km/h).
   equipo: partido o entreno; en partido, ganaste/perdiste/empate y tus goles o puntos. raqueta: partido o práctica; en partido, sets.
   libre: solo minutos y esfuerzo. El ritmo sale del tiempo total anotado, así que es un promedio. */
var DEP_DIAS=["lun","mar","mie","jue","vie","sab","dom"],DEP_COR={lun:"Lun",mar:"Mar",mie:"Mié",jue:"Jue",vie:"Vie",sab:"Sáb",dom:"Dom"},DEP_MIN=[15,30,45,60,75,90,120,150,180];
var DEP_ESF=["","Muy fácil","Fácil","Moderado","Algo duro","Duro","Duro","Muy duro","Muy duro","Casi al máximo","Al máximo"];
function depDe(k){var L=DEPL();for(var i=0;i<L.length;i++)if(L[i][0]===k)return L[i];return null;}
function depTipo(k){var x=depDe(k);return x?x[3]:"libre";}
function depPts(k){return k==="fut"?"goles":"puntos";}
/* yoga.js: nivel, enfoque y posturas. Son funciones (no var) porque sanDoc corre antes de que este archivo se ejecute; si no,
   el primer cfg que se lee perdería esos datos. En las pruebas de Node se cargan con require */
function depYo(){return typeof yoSanPlan==="function"?{plan:yoSanPlan,ses:yoSanSes,tx:yoResumen}:(function(y){return {plan:y.yoSanPlan,ses:y.yoSanSes,tx:y.yoResumen};})(require("./yoga.js"));}
function depCo(){return typeof coSanPlan==="function"?{plan:coSanPlan,ses:coSanSes,tx:coResumen}:(function(c){return {plan:c.coSanPlan,ses:c.coSanSes,tx:c.coResumen};})(require("./correr.js"));}
function depNa(){return typeof naSanPlan==="function"?naSanPlan:require("./natacion.js").naSanPlan;}
/* deportes con rutina propia en Entreno (pestaña, guía y editor) */
function depRuts(){return ["yog","cor","nat","bic","fut","bas","vol","ten","pad","box"];}
/* los que usan ejercicios con tiempo (equipo.js y rounds.js) */
function depEq(k){var t=depTipo(k);return t==="equipo"||t==="raqueta"||k==="box";}
function depRut(k){return depRuts().indexOf(k)>=0;}
function depMinOk(v,a,b){return typeof v==="number"&&v===Math.floor(v)&&v>=a&&v<=b;}
/* plan limpio: solo deportes de la lista, días válidos sin repetir y en orden, 10–300 min, hora HH:MM o vacía */
function depSanPlan(p){if(p==null||typeof p!=="object"||Array.isArray(p))return null;var o={},n=0;
  Object.keys(p).forEach(function(k){var x=p[k];if(n>=8||!depDe(k)||x==null||typeof x!=="object"||Array.isArray(x))return;
    var d=Array.isArray(x.d)?["lun","mar","mie","jue","vie","sab","dom"].filter(function(q){return x.d.indexOf(q)>=0;}):[];
    var h=typeof x.h==="string"&&/^([01]\d|2[0-3]):[0-5]\d$/.test(x.h)?x.h:"";
    o[k]={d:d,min:depMinOk(x.min,10,300)?x.min:60,h:h};if(k==="yog")depYo().plan(x,o[k]);if(k==="cor")depCo().plan(x,o[k]);if(k==="nat")depNa()(x,o[k]);if(k==="bic")(typeof biSanPlan==="function"?biSanPlan:require("./bici.js").biSanPlan)(x,o[k]);if(depEq(k))(typeof eqSanPlan==="function"?eqSanPlan:require("./equipo.js").eqSanPlan)(x,o[k],k);n++;});
  return o;}
/* una sesión limpia: {m minutos 0–600 (0 = quitado), e esfuerzo 1–10, mt metros, km, ti "par"|"ent", r "g"|"p"|"e", g goles/puntos, sg/sp sets}.
   Un número solo (formato del primer día) vale como minutos. Lo que no es de ese deporte se quita. */
function depSanSes(k,v){if(typeof v==="number")v={m:v};if(v==null||typeof v!=="object"||Array.isArray(v)||!depMinOk(v.m,0,600))return null;
  var t=depTipo(k),o={m:v.m};if(depMinOk(v.e,1,10))o.e=v.e;
  if(k==="yog")depYo().ses(v,o);   /* posturas hechas (yoga.js) */
  if(k==="cor"||k==="nat"||k==="bic"||depEq(k))depCo().ses(v,o,k);   /* tramos de la guía (correr.js) */
  if(t==="agua"&&depMinOk(v.mt,25,20000))o.mt=v.mt;
  if(t==="dist"&&typeof v.km==="number"&&isFinite(v.km)&&v.km>=0.1&&v.km<=300)o.km=Math.round(v.km*100)/100;
  if(t==="dist"&&v.rt&&typeof gpsSanRt==="function"){var rt=gpsSanRt(v.rt);if(rt)o.rt=rt;}   /* recorrido del GPS (gps.js) */
  if(t==="equipo"||t==="raqueta"){if(v.ti==="par"||v.ti==="ent")o.ti=v.ti;
    if(o.ti==="par"&&t==="equipo"){if(v.r==="g"||v.r==="p"||v.r==="e")o.r=v.r;if(depMinOk(v.g,0,200))o.g=v.g;}
    if(o.ti==="par"&&t==="raqueta"){if(depMinOk(v.sg,0,9))o.sg=v.sg;if(depMinOk(v.sp,0,9))o.sp=v.sp;}}
  return o;}
function depSanDia(v){if(v==null||typeof v!=="object"||Array.isArray(v))return null;var o={},n=0;
  Object.keys(v).forEach(function(k){if(n>=20||!depDe(k))return;var x=depSanSes(k,v[k]);if(x){o[k]=x;n++;}});return Object.keys(o).length?o:null;}
/* juntar dos copias del día: por deporte gana la copia más nueva (nw) y de la vieja se agrega lo que falte */
function depJunta(nw,ol){if(!nw&&!ol)return null;var o={};[ol||{},nw||{}].forEach(function(x){Object.keys(x).forEach(function(k){o[k]=x[k];});});return o;}
function depM(v){return v&&typeof v==="object"?(v.m||0):typeof v==="number"?v:0;}
/* ritmo y textos */
function depMS(sec){sec=Math.round(sec);return Math.floor(sec/60)+":"+(sec%60<10?"0":"")+(sec%60);}
function depRitmo(k,v){var t=depTipo(k);if(!v||!v.m)return "";
  if(t==="agua"&&v.mt)return depMS(v.m*60/(v.mt/100))+" /100 m";
  if(t==="dist"&&v.km)return k==="bic"?(Math.round(v.km/(v.m/60)*10)/10)+" km/h":depMS(v.m*60/v.km)+" /km";return "";}
function depNum(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,",");}
function depResumen(k,v){var t=depTipo(k),p=[];if(!v||!v.m)return "";
  if(t==="agua"&&v.mt)p.push(depNum(v.mt)+" m",depRitmo(k,v));
  if(t==="dist"&&v.km)p.push(v.km+" km",depRitmo(k,v));
  if(v.ti==="ent")p.push(t==="raqueta"?"práctica":"entreno");
  if(v.ti==="par"){var q="partido";if(v.r)q+=", "+({g:"ganaste",p:"perdiste",e:"empate"})[v.r];if(v.sg!=null||v.sp!=null)q+=", sets "+(v.sg||0)+"-"+(v.sp||0);p.push(q);if(v.g)p.push(v.g+" "+(v.g===1?(k==="fut"?"gol":"punto"):depPts(k)));}
  if(k==="yog"&&v.ys)p.push(depYo().tx(v));
  if((k==="cor"||k==="bic")&&v.tr)p.push(depCo().tx(v));
  if(v.e)p.push("esfuerzo "+v.e);return p.join(" · ");}
function depPlan(){var C=typeof sget==="function"?sget("cfg"):null;return (C&&depSanPlan(C.dep))||{};}
/* lo planeado para la fecha d (clave del día de la semana) */
function depHoyPlan(d){var P=depPlan(),k=KEYS[d.getDay()];return Object.keys(P).filter(function(q){return P[q].d.indexOf(k)>=0;}).map(function(q){return {k:q,min:P[q].min,h:P[q].h};});}
/* para Tu día: solo lo planeado con hora; la hora se vuelve a escribir desde minutos (nunca se pinta texto guardado) */
function depItems(d){return depHoyPlan(d).filter(function(x){return x.h;}).map(function(x){var s=mins(x.h);return {type:"dep",k:x.k,s:s,e:s+x.min,a:hm(s),min:x.min};});}
function depHecho(d,k){var dd=sget(dk(d));return !!(dd&&dd.dp&&depM(dd.dp[k])>0);}
function depTlHTML(d,x,gone){var ok=depHecho(d,x.k),e=depDe(x.k);
  return '<div class="ti'+(ok?' done':'')+(gone?' past':'')+'" style="--ic:var(--ok)"><div class="tm">'+x.a+'<small>'+depMinTx(x.min)+'</small></div><div class="rail"><span class="dot"></span></div><div class="bd"><div class="mini"><b>'+(e?e[2]+' ':'')+esc(depNom(x.k))+'</b><p>'+(ok?'Hecho':'Cuando termines, márcalo en Deportes, abajo.')+'</p></div></div></div>';}
function depNom(k){var x=depDe(k);return x?x[1]:"Deporte";}
/* todos los días con deportes: {iso: {deporte: sesión}} */
function depTodos(){if(typeof collectDays==="function")collectDays();var o={};
  Object.keys(S.cache).forEach(function(q){var v=S.cache[q];if(q.indexOf("d-")!==0||!v||!v.dp)return;var x={},n=0;Object.keys(v.dp).forEach(function(k){if(depM(v.dp[k])>0){x[k]=depSanSes(k,v.dp[k]);n++;}});if(n)o[q.slice(2)]=x;});return o;}
/* semana (para el resumen del domingo y el lunes, y Progreso): veces, minutos y carga (minutos × esfuerzo) */
function depSemana(mon,T){T=T||depTodos();var n=0,m=0,c={},cg=0,sinE=0;for(var i=0;i<7;i++){var d=addD(mon,i);if(ddiff(d,TODAY)>0)break;var x=T[iso(d)];if(!x)continue;
  Object.keys(x).forEach(function(k){var v=x[k];n++;m+=v.m;c[k]=(c[k]||0)+1;if(v.e)cg+=v.m*v.e;else sinE++;});}return {n:n,min:m,c:c,carga:cg,sinE:sinE};}
function depWsumHTML(mon){var s=depSemana(mon);if(!s.n)return "";
  return '<p class="small muted">Deportes: '+Object.keys(s.c).map(function(k){return '<b style="color:var(--fg)">'+esc(depNom(k))+'</b>'+(s.c[k]>1?' ×'+s.c[k]:'');}).join(' · ')+' ('+depMinTx(s.min)+(s.carga?', carga '+depNum(s.carga):'')+')</p>';}
function depMinTx(m){return m>=60&&m%60===0?(m/60)+" h":m>60?Math.floor(m/60)+" h "+(m%60)+" min":m+" min";}
function depMasVal(){var n=Object.keys(depPlan()).length;return n?(n===1?"1 deporte":n+" deportes"):"Sin poner";}
/* ===== Progreso → Resumen: tarjeta Deportes (sale si alguna vez anotaste uno) ===== */
function depPgHTML(){var T=depTodos(),ds=Object.keys(T).sort();if(!ds.length)return "";
  var mon=mondayOf(TODAY),W=[];for(var i=7;i>=0;i--){var m0=addD(mon,-7*i);W.push({m:m0,s:depSemana(m0,T)});}
  var mx=Math.max.apply(null,W.map(function(w){return w.s.carga||w.s.min;}).concat([1]));
  var cur=W[W.length-1].s,prev=W.slice(3,7).map(function(w){return w.s;}),pa=prev.filter(function(s){return s.n;}),avgC=pa.length?Math.round(pa.reduce(function(a,s){return a+s.carga;},0)/pa.length):null;
  var h='<div class="sec-h"><h3 style="font-size:1.05rem">Deportes</h3><span class="r eyebrow">últimas 8 semanas</span></div>';
  h+='<div class="kpis"><div class="stat"><b>'+cur.n+'</b><span>esta semana</span></div><div class="stat"><b>'+depMinTx(cur.min)+'</b><span>tiempo</span></div><div class="stat"><b>'+(cur.carga?depNum(cur.carga):'—')+'</b><span>carga'+(avgC?' · tu promedio '+depNum(avgC):'')+'</span></div></div>';
  h+='<div class="depbars" role="img" aria-label="Carga de deportes por semana">'+W.map(function(w){var v=w.s.carga||w.s.min,pc=Math.round(v/mx*100);
    return '<div class="dbw"><div class="dbb"><i style="height:'+Math.max(pc,v?4:0)+'%"></i></div><span>'+w.m.getDate()+' '+MES3[w.m.getMonth()]+'</span></div>';}).join("")+'</div>';
  h+='<p class="small muted">Carga = minutos × qué tan duro fue (1–10). Así se comparan deportes distintos.'+(cur.sinE?' Esta semana '+cur.sinE+(cur.sinE===1?' sesión no tiene':' sesiones no tienen')+' esfuerzo y no cuenta'+(cur.sinE===1?'':'n')+' en la carga.':'')+'</p>';
  /* por deporte, todo lo anotado */
  var P={};ds.forEach(function(dt){var x=T[dt];Object.keys(x).forEach(function(k){(P[k]=P[k]||[]).push({d:dt,v:x[k]});});});
  h+=DEPL().filter(function(x){return P[x[0]];}).map(function(x){var k=x[0],L=P[k],t=x[3],min=L.reduce(function(a,y){return a+y.v.m;},0),p=[L.length+(L.length===1?' vez':' veces'),depMinTx(min)];
    if(t==="agua"){var mt=L.filter(function(y){return y.v.mt;});if(mt.length){p.push(depNum(mt.reduce(function(a,y){return a+y.v.mt;},0))+" m");var b=mt.reduce(function(a,y){return y.v.m/y.v.mt<a.v.m/a.v.mt?y:a;});p.push("mejor ritmo "+depRitmo(k,b.v));}}
    if(t==="dist"){var km=L.filter(function(y){return y.v.km;});if(km.length){p.push(Math.round(km.reduce(function(a,y){return a+y.v.km;},0)*10)/10+" km");var lg=km.reduce(function(a,y){return y.v.km>a.v.km?y:a;});p.push("más largo "+lg.v.km+" km");
      var bk=km.filter(function(y){return y.v.km>=1;});if(bk.length){var bb=bk.reduce(function(a,y){return (k==="bic"?y.v.km/y.v.m>a.v.km/a.v.m:y.v.m/y.v.km<a.v.m/a.v.km)?y:a;});p.push("mejor "+depRitmo(k,bb.v));}}}
    if(t==="equipo"||t==="raqueta"){var pa2=L.filter(function(y){return y.v.ti==="par";});if(pa2.length){var g=0,pe=0,em=0,gl=0,sg=0,sp=0;pa2.forEach(function(y){var v=y.v;
        if(t==="equipo"){if(v.r==="g")g++;else if(v.r==="p")pe++;else if(v.r==="e")em++;gl+=v.g||0;}else{sg+=v.sg||0;sp+=v.sp||0;if((v.sg||0)>(v.sp||0))g++;else if((v.sp||0)>(v.sg||0))pe++;}});
      p.push(pa2.length+(pa2.length===1?' partido':' partidos')+(g+pe+em?': '+g+' G · '+pe+' P'+(em?' · '+em+' E':''):''));if(t==="equipo"&&gl)p.push(gl+" "+depPts(k));if(t==="raqueta"&&(sg||sp))p.push("sets "+sg+"-"+sp);}}
    var e=L.filter(function(y){return y.v.e;});if(e.length)p.push("esfuerzo promedio "+Math.round(e.reduce(function(a,y){return a+y.v.e;},0)/e.length*10)/10);
    return '<div class="depst"><span class="depe" aria-hidden="true">'+x[2]+'</span><div><b>'+esc(x[1])+'</b><p class="small muted">'+p.join(" · ")+'</p></div></div>';}).join("");
  return h;}
function renderPgDep(){var el=$("pgdep");if(!el)return;var h=depPgHTML();el.innerHTML=h;el.dataset.vacio=h?"":"1";if(!h)el.hidden=true;}
var DEPT={gps:null,min:{}};
/* controles de detalle de una sesión hecha */
function depDetHTML(k,v,ro){var t=depTipo(k),dis=ro?' disabled':'',h='<div class="depx">';
  h+='<label><span>¿Qué tan duro?</span><select data-dpf="'+k+'|e"'+dis+'><option value="">—</option>'+[1,2,3,4,5,6,7,8,9,10].map(function(n){return '<option value="'+n+'"'+(v.e===n?' selected':'')+'>'+n+' · '+DEP_ESF[n]+'</option>';}).join("")+'</select></label>';
  if(t==="agua")h+='<label><span>Metros</span><input type="number" inputmode="numeric" min="25" max="20000" step="25" data-dpf="'+k+'|mt" value="'+(v.mt||'')+'" placeholder="1500"'+dis+'></label>';
  if(t==="dist"&&v.rt&&typeof gpsSVG==="function")h+='<div class="deprt">'+gpsSVG(v.rt,300,150)+'</div>';
  if(t==="dist")h+='<label><span>Kilómetros</span><input type="number" inputmode="decimal" min="0.1" max="300" step="0.01" data-dpf="'+k+'|km" value="'+(v.km||'')+'" placeholder="5"'+dis+'></label>';
  if(t==="equipo"||t==="raqueta"){h+='<label><span>¿Qué fue?</span><select data-dpf="'+k+'|ti"'+dis+'><option value="">—</option><option value="par"'+(v.ti==="par"?' selected':'')+'>Partido</option><option value="ent"'+(v.ti==="ent"?' selected':'')+'>'+(t==="raqueta"?'Práctica':'Entreno')+'</option></select></label>';
    if(v.ti==="par"&&t==="equipo")h+='<label><span>Resultado</span><select data-dpf="'+k+'|r"'+dis+'><option value="">—</option>'+[["g","Ganamos"],["p","Perdimos"],["e","Empate"]].map(function(o){return '<option value="'+o[0]+'"'+(v.r===o[0]?' selected':'')+'>'+o[1]+'</option>';}).join("")+'</select></label>'+
      '<label><span>Tus '+depPts(k)+'</span><input type="number" inputmode="numeric" min="0" max="200" step="1" data-dpf="'+k+'|g" value="'+(v.g!=null?v.g:'')+'" placeholder="0"'+dis+'></label>';
    if(v.ti==="par"&&t==="raqueta")h+='<label><span>Sets ganados</span><input type="number" inputmode="numeric" min="0" max="9" step="1" data-dpf="'+k+'|sg" value="'+(v.sg!=null?v.sg:'')+'"'+dis+'></label><label><span>Sets perdidos</span><input type="number" inputmode="numeric" min="0" max="9" step="1" data-dpf="'+k+'|sp" value="'+(v.sp!=null?v.sp:'')+'"'+dis+'></label>';}
  return h+'</div>';}
/* tarjeta de Hoy (rediseño 21 dic 2026, Marcos: "se ve pésimo… correr o caminar con GPS eso ya viene implicado… simple y atractiva"):
   arriba el título y un engrane (Tus deportes); lo planeado o anotado en renglones; abajo una fila de mosaicos con dibujo que se
   desliza: un toque = anotado. El GPS ya no es un botón aparte: al tocar Correr, Caminar o Bici hoy, pregunta "Con GPS" o "Ya lo hice". */
var DEP_ORD=["cor","nat","fut","bic","ten","cam","bas","pad","vol","yog","box","bai","esc","otr"],DEP_CORTO={box:"Box",otr:"Otro"};
function depCorto(k){return DEP_CORTO[k]||depNom(k);}
function depGpsSi(k){return depTipo(k)==="dist"&&sameDay(selDay,TODAY)&&typeof gpsLee==="function"&&typeof navigator!=="undefined"&&!!navigator.geolocation;}
/* sale completa en el panel de Hoy (#deppn, mosaicos.js) y, sin gym, en Entreno (#depent); en Hoy (#depc) va el mosaico */
function renderDep(){renderDepMos($("depc"));pnlPinta("dep");var x=$("depent");if(x&&!x.hidden)renderDepEn(x);}
/* lo planeado y lo anotado del día elegido */
function depFilas(){var d=selDay,dp=dayDoc(d).dp||{},plan=depHoyPlan(d),rows=[],vistos={};
  /* si tiene hora y cae encima del entreno de ese día, se avisa (no se mueve nada) */
  var gy=dayItems(d).filter(function(x){return x.type==="gym"&&!x.cl;})[0];
  plan.forEach(function(x){vistos[x.k]=1;var s=x.h?mins(x.h):null;rows.push({k:x.k,min:depM(dp[x.k])>0?depM(dp[x.k]):(DEPT.min[x.k]||x.min),h:x.h?hm(s):"",plan:true,cho:gy&&s!=null&&s<gy.e&&s+x.min>gy.s});});
  Object.keys(dp).forEach(function(k){if(depM(dp[k])>0&&!vistos[k]){vistos[k]=1;rows.push({k:k,min:depM(dp[k]),plan:false});}});
  return {rows:rows,vistos:vistos};}
/* mosaico de Hoy: lo del día con su palomita (o tres dibujos si no hay nada) y Anotar, que abre el panel */
function renderDepMos(el){if(!el)return;var d=selDay,fut=ddiff(d,TODAY)>0,ro=locked(d)||fut,dp=dayDoc(d).dp||{},rows=depFilas().rows;
  if(!rows.length&&ro){el.hidden=true;el.innerHTML="";return;}
  var gc=sameDay(d,TODAY)&&typeof gpsLee==="function"?gpsLee():null,h='<div class="mosh"><h3>Deportes</h3>'+(ro?'':pnlBtn("dep","Deportes: anotar o ver detalles"))+'</div>';
  if(rows.length)h+='<div class="dml">'+rows.map(function(r){var x=depDe(r.k),ok=depM(dp[r.k])>0;
    return '<label class="dmr"><span aria-hidden="true">'+x[2]+'</span><span class="dmt"><b>'+esc(depCorto(r.k))+'</b><small>'+(ok?depMinTx(depM(dp[r.k])):r.h?'A las '+r.h:'Te toca hoy')+'</small></span>'+
      '<input type="checkbox" class="chk" data-depk="'+r.k+'"'+(ok?' checked':'')+(ro?' disabled':'')+' aria-label="Marcar '+esc(x[1])+' como hecho"></label>';}).join("")+'</div>';
  else{var pl=Object.keys(depPlan());h+='<div class="dm3" aria-hidden="true">'+pl.concat(DEP_ORD.filter(function(k){return pl.indexOf(k)<0;})).slice(0,3).map(function(k){return '<span>'+depDe(k)[2]+'</span>';}).join("")+'</div>';}
  if(gc)h+='<button type="button" class="depgo" data-gps="abrir"><span class="depdot" aria-hidden="true"></span>Grabando</button>';
  else if(!ro)h+='<button type="button" class="btn ghost" data-pn="dep">Anotar</button>';
  el.hidden=false;el.innerHTML=h;}
function renderDepEn(el){if(!el)return;var d=selDay,dd=dayDoc(d),fut=ddiff(d,TODAY)>0,ro=locked(d)||fut,dp=dd.dp||{},pn=el.id==="deppn";
  var F=depFilas(),rows=F.rows,vistos=F.vistos;
  if(!rows.length&&ro){el.hidden=true;el.innerHTML="";return;}
  if(DEPT.gps&&(vistos[DEPT.gps]||!depGpsSi(DEPT.gps)||ro))DEPT.gps=null;
  var gc=sameDay(d,TODAY)&&typeof gpsLee==="function"?gpsLee():null;
  var h=pn?'':'<div class="deph"><h3>Deportes</h3>'+(!rows.length&&!ro?'<span class="small muted">Toca el que hiciste</span>':'')+'<button type="button" class="depcfg" data-dep="abrir" aria-label="Tus deportes: elegir cuáles haces y qué días">'+ic("gear")+'</button></div>';
  if(gc){var gx=depDe(gc.k);h+='<button type="button" class="depgo" data-gps="abrir"><span class="depdot" aria-hidden="true"></span>'+(gx?gx[2]+' ':'')+'Grabando '+esc(gx?gx[1].toLowerCase():'')+'<b>Abrir</b></button>';}
  rows.forEach(function(r){var x=depDe(r.k),v=depSanSes(r.k,dp[r.k])||{m:0},ok=v.m>0,rs=ok?depResumen(r.k,v):"";
    h+='<div class="depr'+(ok?' done':'')+'"><span class="depe" aria-hidden="true">'+x[2]+'</span><div class="dept"><b>'+esc(x[1])+'</b><span class="small muted">'+(rs?esc(rs):r.plan?(r.h?'A las '+r.h+(r.cho?', a la misma hora que tu entreno':''):'Te toca hoy'):'Anotado')+'</span></div>'+
      '<select data-depm="'+r.k+'" aria-label="Minutos de '+esc(x[1])+'"'+(ro?' disabled':'')+'>'+DEP_MIN.concat(DEP_MIN.indexOf(r.min)<0?[r.min]:[]).sort(function(a,b){return a-b;}).map(function(m){return '<option value="'+m+'"'+(m===r.min?' selected':'')+'>'+depMinTx(m)+'</option>';}).join("")+'</select>'+
      '<input type="checkbox" class="chk" data-depk="'+r.k+'"'+(ok?' checked':'')+(fut?' disabled title="Aún no llega este día"':locked(d)?' disabled title="Semana pasada: solo para ver"':'')+' aria-label="Marcar '+esc(x[1])+' como hecho">'+
      (ok?depDetHTML(r.k,v,ro):r.k==='yog'&&!ro&&yoOn()?'<button type="button" class="btn pri sm depyo" data-yog="1">'+ic("play")+(v.ys?'Seguir mi yoga':'Hacer mi rutina de yoga')+'</button>':depRut(r.k)&&r.k!=='yog'&&!ro&&depPlan()[r.k]?'<button type="button" class="btn pri sm depyo" data-'+r.k+'="1">'+ic("play")+'Ver mi sesión</button>':'')+'</div>';});
  if(!ro){
    if(DEPT.gps){var q=depDe(DEPT.gps);
      h+='<div class="depq" role="group" aria-label="'+esc(q[1])+'"><span class="depqe" aria-hidden="true">'+q[2]+'</span><b>'+esc(q[1])+'</b>'+
        '<button type="button" class="x" data-dep="cerrar" aria-label="Cancelar">'+ic("x")+'</button>'+
        '<button type="button" class="btn pri" data-gps="abrir" data-gpsd="'+DEPT.gps+'">📍 Grabar con GPS</button>'+
        '<button type="button" class="btn ghost" data-depn="'+DEPT.gps+'">'+ic("check")+'Ya lo hice</button></div>';}
    else{var pl=depPlan(),ks=Object.keys(pl).filter(function(k){return !vistos[k];}).concat(DEP_ORD.filter(function(k){return !vistos[k]&&!pl[k];}));
      h+=(rows.length?'<p class="small muted depotro">¿Hiciste otro?</p>':'')+'<div class="deptl" role="group" aria-label="Anotar un deporte">'+ks.map(function(k){var x=depDe(k);
        return '<button type="button" class="dtl" data-dept="'+k+'" aria-label="Anotar '+esc(x[1])+'"><span aria-hidden="true">'+x[2]+'</span>'+esc(depCorto(k))+'</button>';}).join("")+'</div>';}}
  el.hidden=false;el.innerHTML=h;}
function depMarca(k,on,min){var dd=dayDoc(selDay);if(!dd.dp)dd.dp={};/* quitar la palomita borra la sesión con todos sus datos (también el recorrido del GPS), como dice el aviso de privacidad */
  var v=on?(depSanSes(k,dd.dp[k])||{m:0}):{m:0};v.m=on?Math.max(5,Math.min(600,min||60)):0;dd.dp[k]=v;saveDay(selDay);
  if(on){if(typeof sfx==="function")sfx("ejercicio");toast(depNom(k)+": "+depMinTx(v.m)+" anotado. Abajo puedes poner qué tan duro fue.");}
  renderDep();if(typeof renderTimeline==="function")renderTimeline();if(typeof renderNext==="function")renderNext();if(NOGYM&&typeof renderHero==="function"){renderHero();renderWeek();}}
/* un dato de la sesión (esfuerzo, metros, km, partido…) */
function depDato(k,f,raw){var dd=dayDoc(selDay);if(!dd.dp||!(depM(dd.dp[k])>0))return;var v=depSanSes(k,dd.dp[k]),n=raw===""?null:f==="ti"||f==="r"?raw:f==="km"?parseFloat(String(raw).replace(",",".")):parseInt(raw,10);
  if(n==null||(typeof n==="number"&&!isFinite(n)))delete v[f];else v[f]=n;dd.dp[k]=depSanSes(k,v);saveDay(selDay);renderDep();}
/* ===== editor: Más → Tus deportes ===== */
var DZ=null;
function depAbrir(){DZ={P:JSON.parse(JSON.stringify(depPlan()))};lbFrom=document.activeElement;depPinta();$("lb").hidden=false;var x=$("lbbox").querySelector("[data-close]");if(x)x.focus();}
function depPinta(){var P=DZ.P,box=$("lbbox"),sc=box.scrollTop,L=DEPL();
  var h='<div class="h"><h3 id="lbt">Tus deportes</h3><button class="x" type="button" data-close aria-label="Cerrar">'+ic("x")+'</button></div>'+
    '<p class="small muted">'+(NORUT?'Elige los que haces.':'Elige los que haces además del gym.')+' Si tienen días fijos, te los recuerdo en Hoy y ahí los marcas.</p>'+
    '<div class="depgrid" role="group" aria-label="Deportes">'+L.map(function(x){return '<button type="button" class="dept1" data-dps="'+x[0]+'" aria-pressed="'+(!!P[x[0]])+'"><span aria-hidden="true">'+x[2]+'</span>'+esc(x[1])+'</button>';}).join("")+'</div>';
  var ks=L.map(function(x){return x[0];}).filter(function(k){return P[k];});
  if(ks.length>=8)h+='<p class="small muted">Puedes tener hasta 8.</p>';
  ks.forEach(function(k){var x=depDe(k),p=P[k];
    h+='<section class="hosec dpsec"><h4>'+x[2]+' '+esc(x[1])+'</h4><p class="small muted">¿Qué días? <span style="font-weight:400">(opcional)</span></p>'+
      '<div class="chips" role="group" aria-label="Días de '+esc(x[1])+'">'+DEP_DIAS.map(function(q){return '<button type="button" class="chip" data-dpd="'+k+'|'+q+'" aria-pressed="'+(p.d.indexOf(q)>=0)+'">'+DEP_COR[q]+'</button>';}).join("")+'</div>'+
      '<div class="vacf"><label><span>Cuánto dura</span><select data-dpmin="'+k+'">'+DEP_MIN.concat(DEP_MIN.indexOf(p.min)<0?[p.min]:[]).sort(function(a,b){return a-b;}).map(function(m){return '<option value="'+m+'"'+(m===p.min?' selected':'')+'>'+depMinTx(m)+'</option>';}).join("")+'</select></label>'+
      '<label><span>Hora (opcional)</span><input type="time" data-dph="'+k+'" value="'+esc(p.h)+'"></label></div>'+
      (p.h&&!p.d.length?'<p class="small muted">Para que salga en «Tu día», elige al menos un día.</p>':'')+'</section>';});
  h+='<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:6px"><button type="button" class="btn pri" data-dpg="save">Guardar</button><button type="button" class="btn ghost" data-close>Cancelar</button></div>';
  box.innerHTML=h;box.scrollTop=sc;}
function depGuarda(){var C=JSON.parse(JSON.stringify(sget("cfg")||{})),P=depSanPlan(DZ.P)||{};if(Object.keys(P).length)C.dep=P;else delete C.dep;sput("cfg",C);
  if(typeof crDepNg==="function"&&crDepNg()){closeLB();DZ=null;toast("Deportes guardados");return;}
  closeLB();DZ=null;toast(Object.keys(P).length?"Deportes guardados":"Sin deportes");
  if(typeof renderHoy==="function")renderHoy();if(typeof view!=="undefined"&&view==="entreno")renderEntreno();if(typeof view!=="undefined"&&view==="mas"&&typeof renderMas==="function")renderMas();}
(function(){if(typeof document==="undefined")return;
  if(typeof ICON!=="undefined"){ICON.ball='<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18M5.8 5.8c3.2 3.4 3.2 9 0 12.4M18.2 5.8c-3.2 3.4-3.2 9 0 12.4"/>';if(!ICON.plus)ICON.plus='<path d="M12 5v14M5 12h14"/>';}
  document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-dep]");if(!b)return;var a=b.dataset.dep;
    if(a==="abrir")depAbrir();else if(a==="cerrar"){DEPT.gps=null;renderDep();}});
  [$("depc"),$("depent"),$("lbbox")].forEach(function(c){if(!c)return;c.addEventListener("click",function(e){var b=e.target.closest("[data-dept],[data-depn],[data-gpsd]");if(!b)return;
      if(b.dataset.gpsd){DEPT.gps=null;return;}   /* el GPS lo abre gps.js (data-gps="abrir"); al cerrarlo vuelve a pintar la tarjeta */
      var k=b.dataset.dept||b.dataset.depn;if(b.dataset.dept&&depGpsSi(k)){DEPT.gps=k;renderDep();return;}
      DEPT.gps=null;depMarca(k,true,(depPlan()[k]||{}).min||60);});
    c.addEventListener("change",function(e){var t=e.target;
      if(t.dataset.depk){var sel=c.querySelector('[data-depm="'+t.dataset.depk+'"]');depMarca(t.dataset.depk,t.checked,sel?+sel.value:DEPT.min[t.dataset.depk]||(depPlan()[t.dataset.depk]||{}).min||60);return;}
      if(t.dataset.dpf){var q=t.dataset.dpf.split("|");depDato(q[0],q[1],t.value);return;}
      if(t.dataset.depm){var k=t.dataset.depm,m=+t.value,dd=dayDoc(selDay);if(dd.dp&&depM(dd.dp[k])>0){var v=depSanSes(k,dd.dp[k]);v.m=m;dd.dp[k]=v;saveDay(selDay);renderDep();}else{DEPT.min[k]=m;}}});});
  var lb=$("lb");if(!lb)return;
  lb.addEventListener("click",function(e){if(!DZ||lb.hidden||!$("lbbox").querySelector(".depgrid"))return;var b,t=e.target,P=DZ.P;
    if((b=t.closest("[data-dps]"))){var k=b.dataset.dps;if(P[k])delete P[k];else if(Object.keys(P).length<8)P[k]={d:[],min:60,h:""};else toast("Puedes tener hasta 8");depPinta();return;}
    if((b=t.closest("[data-dpd]"))){var kq=b.dataset.dpd.split("|"),p=P[kq[0]];if(!p)return;var i=p.d.indexOf(kq[1]);if(i>=0)p.d.splice(i,1);else p.d.push(kq[1]);p.d=DEP_DIAS.filter(function(q){return p.d.indexOf(q)>=0;});depPinta();return;}
    if((b=t.closest("[data-dpg]")))depGuarda();});
  lb.addEventListener("change",function(e){if(!DZ||!$("lbbox").querySelector(".depgrid"))return;var t=e.target,P=DZ.P;
    if(t.dataset.dpmin&&P[t.dataset.dpmin]){P[t.dataset.dpmin].min=+t.value;return;}
    if(t.dataset.dph&&P[t.dataset.dph]){var v=t.value||"";P[t.dataset.dph].h=/^([01]\d|2[0-3]):[0-5]\d$/.test(v)?v:"";depPinta();}});
})();
if(typeof module!=="undefined")module.exports={DEPL:DEPL,depSanPlan:depSanPlan,depSanDia:depSanDia,depSanSes:depSanSes,depJunta:depJunta,depMinTx:depMinTx,depRitmo:depRitmo,depResumen:depResumen};
