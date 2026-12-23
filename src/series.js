/* ===== sesiones por tramos (22 dic 2026): lo común de los deportes que se entrenan por partes (correr y natación; después bici, box).
   Sesión = {t:nombre, b:[bloque,…]}. Bloque = tramo [tipo, cantidad, "s" segundos | "m" metros] o repetición [veces, [tramo,…]].
   En natación el tramo lleva un cuarto dato, el estilo (serEst), y existe el tramo "des" (descanso en la orilla, siempre en segundos).
   - serSan* limpian lo guardado; son funciones sin var de este archivo porque sanDoc las llama al arrancar.
   - serPasos() la abre en tramos seguidos; serAvanza() es el reloj de la guía (gps.js lo llama cada segundo y con cada punto).
   - Editor a mano (SER): días, tramos, repeticiones, copiar día y sesiones listas. Mismo aspecto que armar.js.
   Pruebas: node tests/correr.test.js, node tests/bici.test.js y node tests/natacion.test.js ===== */
/* tipos de tramo por deporte: nombre, qué tan duro (1–4, altura y color del dibujo), cómo se siente, metros por segundo para estimar */
function serTipos(k){return k==="cor"?{
  cal:["Calentar",1,"Camina rápido o trota muy suave.",1.8],
  cam:["Caminar",1,"Camina a buen paso.",1.5],
  sua:["Correr suave",2,"Puedes platicar con frases completas.",2.3],
  rit:["A ritmo",3,"Solo te salen frases cortas. Algo duro, pero lo aguantas.",2.8],
  fue:["Fuerte",4,"Solo te salen una o dos palabras.",3.2],
  enf:["Enfriar",1,"Baja el paso hasta caminar.",1.6]}:k==="nat"?{   /* m/s de quien nada 100 m en 2:45; serFac lo ajusta a cada quien */
  cal:["Calentar",1,"Muy suave, para entrar en calor.",.55],
  tec:["Técnica",1,"Despacio y bien hecho.",.45],
  sua:["Suave",2,"Al llegar puedes platicar sin jadear.",.606],
  rit:["A ritmo",3,"Al llegar solo te salen frases cortas. Todos al mismo paso.",.66],
  fue:["Fuerte",4,"Lo más rápido que puedas sin perder la técnica.",.75],
  des:["Descanso",0,"En la orilla, respira tranquilo.",0],
  enf:["Soltar",1,"Muy suave para terminar.",.5]}:k==="bic"?{
  cal:["Calentar",1,"Pedalea ligero y sube poco a poco.",4.5],
  sua:["Suave",2,"Puedes platicar con frases completas.",5.5],
  rit:["A ritmo",3,"Solo te salen frases cortas. Algo duro, pero lo aguantas.",6.7],
  sub:["Subida",3,"En una cuesta o con más resistencia. Usa un cambio que no te trabe las piernas.",3.3],
  fue:["Fuerte",4,"Solo te salen una o dos palabras.",7.8],
  enf:["Enfriar",1,"Pedalea ligero hasta respirar tranquilo.",4.2]}:serEq(k)?eqTi()(k):null;}
/* fútbol, básquet, voleibol, tenis, pádel y box: cada ejercicio es un tipo de tramo, siempre en segundos (equipo.js) */
function serEq(k){return k==="fut"||k==="bas"||k==="vol"||k==="ten"||k==="pad"||k==="box";}
function eqTi(){return typeof eqTipos==="function"?eqTipos:require("./equipo.js").eqTipos;}
/* cuántos tramos distintos caben dentro de una repetición */
function serMaxT(k){return serEq(k)?12:6;}
/* estilos de natación; null en los demás deportes */
function serEst(k){return k==="nat"?{cro:"Crol",dor:"Dorso",pec:"Pecho",mar:"Mariposa",lib:"A tu gusto",com:"Combinado",pat:"Patada con tabla",bra:"Brazos con pull buoy"}:null;}
/* cuánto más lento o rápido vas que los m/s de serTipos (1 = igual) */
function serFac(k){return k==="nat"&&typeof naFac==="function"?naFac():1;}
function serPasoOk(k,p){var T=serTipos(k);return !!T&&Array.isArray(p)&&typeof p[0]==="string"&&Object.prototype.hasOwnProperty.call(T,p[0])&&typeof p[1]==="number"&&p[1]===Math.floor(p[1])&&(p[2]==="s"?p[1]>=5&&p[1]<=10800:p[2]==="m"&&T[p[0]][3]>0&&p[1]>=25&&p[1]<=50000);}
/* copia limpia de un tramo; el estilo solo pasa si el deporte lo usa y está en la lista */
function serPasoLim(k,p){var E=serEst(k),o=[p[0],p[1],p[2]];if(E&&p[0]!=="des"&&typeof p[3]==="string"&&Object.prototype.hasOwnProperty.call(E,p[3]))o.push(p[3]);return o;}
function serSanSes(k,x){if(!x||typeof x!=="object"||!Array.isArray(x.b))return null;var n=0,b=[];
  x.b.slice(0,20).forEach(function(q){if(!Array.isArray(q))return;
    if(Array.isArray(q[1])){var r=q[0],P=q[1].slice(0,serMaxT(k)).filter(function(p){return serPasoOk(k,p);}).map(function(p){return serPasoLim(k,p);});
      if(typeof r!=="number"||r!==Math.floor(r)||r<1||r>30||!P.length||n+r*P.length>200)return;n+=r*P.length;b.push([r,P]);}
    else if(serPasoOk(k,q)&&n<200){n++;b.push(serPasoLim(k,q));}});
  return b.length?{t:typeof x.t==="string"?x.t.replace(/[<>"'`\\\u0000-\u001f\u007f\u2028\u2029]/g,"").slice(0,30).trim():"",b:b}:null;}
function serSanMia(k,M){if(!M||typeof M!=="object"||Array.isArray(M))return null;var o={},n=0;
  ["lun","mar","mie","jue","vie","sab","dom"].forEach(function(d){var s=serSanSes(k,M[d]);if(s){o[d]=s;n++;}});return n?o:null;}
/* lo que hizo la guía: [[tipo, segundos, metros],…] */
function serSanTr(k,L){if(!Array.isArray(L))return null;var T=serTipos(k)||{};
  var o=L.slice(0,200).filter(function(x){return Array.isArray(x)&&typeof x[0]==="string"&&Object.prototype.hasOwnProperty.call(T,x[0])&&[x[1],x[2]].every(function(v){return typeof v==="number"&&v===Math.floor(v)&&v>=0&&v<=300000;});}).map(function(x){return [x[0],x[1],x[2]];});
  return o.length?o:null;}
/* abre las repeticiones: [{k tipo, v, u, r vuelta, rt vueltas, b bloque, e estilo}] */
function serPasos(S){var P=[];function pon(p,r,rt,b){var x={k:p[0],v:p[1],u:p[2],r:r,rt:rt,b:b};if(p[3])x.e=p[3];P.push(x);}
  S.b.forEach(function(q,b){if(Array.isArray(q[1]))for(var r=1;r<=q[0];r++)q[1].forEach(function(p){pon(p,r,q[0],b);});else pon(q,0,0,b);});return P;}
function serSeg(k,p,f){return p.u==="s"?p.v:p.v/serTipos(k)[p.k][3]*(f||1);}
function serMin(k,S,f){f=f||serFac(k);return Math.max(1,Math.round(serPasos(S).reduce(function(a,p){return a+serSeg(k,p,f);},0)/60));}
/* metros que suma la sesión (solo lo que va en metros) */
function serMts(S){return serPasos(S).reduce(function(a,p){return a+(p.u==="m"?p.v:0);},0);}
function serMil(v){return String(v).replace(/\B(?=(\d{3})+(?!\d))/g,",")+" m";}
/* tamaño de la sesión para títulos: minutos y, en natación, metros */
function serTam(k,S){var m=k==="nat"?serMts(S):0;return "≈"+serMin(k,S)+" min"+(m?" · "+serMil(m):"");}
function serCant(v,u,k){if(u==="m"&&k==="nat")return serMil(v);if(u==="m")return v>=1000?(Math.round(v/10)/100)+" km":v+" m";
  return v<60?v+" s":v%60===0?(v/60)+" min":Math.floor(v/60)+":"+(v%60<10?"0":"")+(v%60)+" min";}
/* guía: g = {P:[pasos], i, a ms donde empezó el tramo, m0 metros donde empezó, tr:[hechos]}. ms y m = tiempo y metros de la grabación.
   Devuelve cuántos tramos avanzó (si la pantalla se apagó pueden ser varios). forzar = botón Siguiente */
function serAvanza(g,ms,m,forzar){var n=0;
  while(g.i<g.P.length){var p=g.P[g.i],dt=ms-g.a,dm=m-g.m0;
    if(forzar){forzar=false;g.tr.push([p.k,Math.max(0,Math.round(dt/1000)),g.mt&&p.u==="m"?p.v:Math.max(0,Math.round(dm))]);g.a=ms;g.m0=m;}
    else if(p.u==="s"&&dt>=p.v*1000){var f=dt>0?p.v*1000/dt:1,mm=dm*f;g.tr.push([p.k,p.v,Math.max(0,Math.round(mm))]);g.a+=p.v*1000;g.m0+=mm;}
    else if(p.u==="m"&&dm>=p.v){var ts=dt*(p.v/dm);g.tr.push([p.k,Math.round(ts/1000),p.v]);g.a+=ts;g.m0+=p.v;}
    else break;
    g.i++;n++;}
  return n;}
/* "Ya hice toda la serie": da por hechos los tramos que quedan de ese bloque. No hubo reloj de cada uno, por eso van con 0 segundos */
function serBloque(g,ms){var b=g.P[g.i]&&g.P[g.i].b,n=0;while(g.i<g.P.length&&g.P[g.i].b===b){var p=g.P[g.i];g.tr.push([p.k,0,p.u==="m"?p.v:0]);g.i++;n++;}g.a=ms;return n;}
/* lo que falta del tramo actual: {f fracción hecha, tx texto} */
function serFalta(g,ms,m){var p=g.P[g.i];if(!p)return null;
  if(p.u==="s"){var s=Math.max(0,Math.ceil(p.v-(ms-g.a)/1000));return {f:Math.min(1,1-s/p.v),tx:Math.floor(s/60)+":"+(s%60<10?"0":"")+(s%60)};}
  var q=Math.max(0,p.v-(m-g.m0));return {f:Math.min(1,1-q/p.v),tx:q>=1000?(Math.round(q/10)/100).toFixed(2)+" km":Math.ceil(q/10)*10+" m"};}

/* ===== dibujo de una sesión: barras (ancho = tiempo, alto = qué tan duro) y su lista ===== */
function serBarras(k,S){var T=serTipos(k),F=serFac(k);var P=serPasos(S);return '<div class="serbar'+(P.length>50?' mu':'')+'" aria-hidden="true">'+P.map(function(p){var n=T[p.k][1];return '<i class="sn'+n+'" style="flex-grow:'+Math.max(1,Math.round(serSeg(k,p,F)))+'"></i>';}).join("")+'</div>';}
function serNom(k,t,e){var E=serEst(k);return serTipos(k)[t][0]+(E&&e&&E[e]?" · "+E[e].toLowerCase():"");}
function serPasoHTML(k,p){var T=serTipos(k)[p[0]];return '<li><span class="serp sn'+T[1]+'"></span><b>'+serNom(k,p[0],p[3])+'</b><em>'+serCant(p[1],p[2],k)+'</em><small>'+T[2]+'</small>'+(serEq(k)&&p[0]!=="des"&&typeof mdBtnX==="function"?mdBtnX("dp-"+p[0],"Cómo hacerlo"):"")+'</li>';}
function serLista(k,S){var T=serTipos(k),u="",ti=function(q){if(!serEq(k))return "";var x=T[Array.isArray(q[1])?q[1][0][0]:q[0]][4],n=x&&x!==u?x:"";if(x)u=x;return n?'<li class="serh">'+eqBlo(n)+'</li>':"";};
  /* en los de equipo, si después de cada ejercicio va el mismo descanso, se dice una vez y no ejercicio por ejercicio */
  function ds(q){var L=q[1],r=L[1]&&L[1][0]==="des"?L[1][1]:0;return serEq(k)&&r&&L.length%2===0&&L.every(function(p,i){return i%2?p[0]==="des"&&p[1]===r:p[0]!=="des";})?L.filter(function(p){return p[0]!=="des";}):L;}
  return '<ul class="serl" data-mdk="'+k+'">'+S.b.map(function(q){return ti(q)+(Array.isArray(q[1])?q[0]===1?ds(q).map(function(p){return serPasoHTML(k,p);}).join("")+(ds(q).length<q[1].length?'<li class="serd">Descansa '+serCant(q[1][1][1],"s")+' entre cada uno.</li>':''):'<li class="serg"><span class="serx">Repite '+q[0]+(q[0]===1?' vez':' veces')+(ds(q).length<q[1].length?' · descansa '+serCant(q[1][1][1],"s")+' entre '+(ds(q).length>1?'ejercicios':'cada una'):'')+'</span><ul class="serl">'+ds(q).map(function(p){return serPasoHTML(k,p);}).join("")+'</ul></li>':serPasoHTML(k,q));}).join("")+'</ul>'+(!serEq(k)&&typeof mdSerie==="function"?mdSerie(k,S):"");}

/* ===== editor a mano ===== */
var SER=null,SERQB={s:[15,30,45,60,90,120,180,240,300,360,480,600,720,900,1200,1500,1800,2400,2700,3000,3600,4800,5400,7200,9000,10800],m:[200,500,1000,2000,3000,4000,5000,8000,10000,15000,20000,25000,30000,40000,50000]},SERQN={s:[5,10,15,20,30,40,45,60,75,90,120,150,180,240,300,600,900,1200,1800,2700,3600],m:[25,50,75,100,150,200,250,300,400,500,600,800,1000,1500,2000,3000]},SERQ={s:[15,30,45,60,90,120,150,180,240,300,360,480,600,720,900,1200,1500,1800,2100,2400,2700,3000,3600,4500,5400,7200],m:[50,100,200,300,400,500,600,800,1000,1200,1600,2000,3000,4000,5000,6000,8000,10000,12000,15000,21000]};
function serEl(){var d=$("sere");if(d)return d;d=document.createElement("div");d.id="sere";d.className="bv arm";d.hidden=true;d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label","Armar mis sesiones");
  document.body.appendChild(d);d.addEventListener("click",serClic);d.addEventListener("change",serCambio);d.addEventListener("input",function(e){if(SER&&e.target.dataset.sert&&SER.D[SER.dia])SER.D[SER.dia].t=armTx(e.target.value,30);});return d;}
/* o = {k deporte, tt título, D días, L sesiones listas [{t,b}], dia, fin:function(D)} */
function serAbrir(o){var D=JSON.parse(JSON.stringify(o.D||{}));
  SER={k:o.k,tt:o.tt,D:D,ini:JSON.stringify(D),L:o.L||[],fin:o.fin,dia:o.dia&&(D[o.dia]||!Object.keys(D).length)?o.dia:DEP_DIAS.filter(function(q){return D[q];})[0]||"lun",sale:false,bvon:document.documentElement.classList.contains("bvon")};
  serEl().hidden=false;document.documentElement.classList.add("bvon");serPinta(true);}
function serCierra(){var A=SER,d=serEl();SER=null;d.hidden=true;d.innerHTML="";if(A&&!A.bvon)document.documentElement.classList.remove("bvon");}
function serPinta(arriba){var d=serEl(),y=arriba?0:d.scrollTop;d.innerHTML='<div class="bvbox">'+serHTML()+'</div>';d.scrollTop=y;}
function serDiaTx(){var A=SER,x=A.D[A.dia];return x&&x.b.length?serTam(A.k,x):"Día libre";}
function serPasoEd(k,p,nom){var T=serTipos(k),E=p[0]==="des"?null:serEst(k);
  function opt(L){return L.map(function(q){return '<option value="'+q+'"'+(q===p[0]?' selected':'')+'>'+T[q][0].replace("Correr suave","Suave")+'</option>';}).join("");}
  function op(u,t){var L=(k==="nat"||serEq(k)?SERQN:k==="bic"?SERQB:SERQ)[u].slice();if(p[2]===u&&L.indexOf(p[1])<0){L.push(p[1]);L.sort(function(a,b){return a-b;});}return '<optgroup label="'+t+'">'+L.map(function(v){return '<option value="'+v+u+'"'+(p[2]===u&&p[1]===v?' selected':'')+'>'+serCant(v,u,k)+'</option>';}).join("")+'</optgroup>';}
  return '<span class="serp sn'+T[p[0]][1]+'"></span><select'+(serEq(k)?' class="eqs"':'')+' data-serk="1" aria-label="Qué haces en '+nom+'">'+(serEq(k)?["cal","rou","pre","rap","bal","raq","fis","fin",""].map(function(b){var L=Object.keys(T).filter(function(q){return T[q][4]===b;});return !L.length?'':b?'<optgroup label="'+eqBlo(b)+'">'+opt(L)+'</optgroup>':opt(L);}).join(""):opt(Object.keys(T)))+'</select>'+
    '<select data-serv="1" aria-label="Cuánto en '+nom+'">'+(k==="nat"?(p[0]==="des"?"":op("m","Distancia"))+op("s","Tiempo"):serEq(k)?op("s","Tiempo"):op("s","Tiempo")+op("m","Distancia"))+'</select>'+
    (E?'<select class="serest" data-sere="1" aria-label="Estilo en '+nom+'"><option value="">Sin estilo</option>'+Object.keys(E).map(function(q){return '<option value="'+q+'"'+(q===p[3]?' selected':'')+'>'+E[q]+'</option>';}).join("")+'</select>':'');}
function serHTML(){var A=SER,k=A.dia,x=A.D[k],L=x?x.b:[],con=DEP_DIAS.filter(function(q){return A.D[q]&&A.D[q].b.length;});
  var h='<div class="bvtop armtop"><button type="button" class="lnk" data-ser="cancelar">'+(A.sale?'Salir sin guardar':'Cancelar')+'</button><b>'+A.tt+'</b><button type="button" class="btn pri sm" data-ser="guardar">Guardar</button></div>'+
    (A.sale?'<p class="alert">Tienes cambios sin guardar. Toca «Salir sin guardar» para perderlos o «Guardar».</p>':'')+'<p class="small bverr" id="sererr" role="alert"></p>'+
    '<div class="bvopts num armd d7" role="group" aria-label="Día">'+DEP_DIAS.map(function(q){var s=A.D[q],m=s&&s.b.length?serMin(A.k,s):0;return '<button type="button" class="chip" data-serd="'+q+'" aria-pressed="'+(q===k)+'" aria-label="'+ARMDN[q]+', '+(m?m+' minutos':'libre')+'">'+DEP_COR[q]+'<small>'+(m?m+"'":'·')+'</small></button>';}).join("")+'</div>'+
    '<div class="armh"><h2>'+ARMDN[k]+'</h2><p class="bvsub">'+serDiaTx()+'</p>'+(L.length?serBarras(A.k,x):'')+'</div>';
  if(!L.length)h+=bvSec("Empieza con una lista",'<p class="bvhint">Escoge una y cámbiale lo que quieras.</p><div class="bvopts">'+A.L.map(function(s,i){return '<button type="button" class="chip" data-serl="'+i+'">'+esc(s.t)+'<small>&nbsp;· '+serMin(A.k,s)+' min</small></button>';}).join("")+'</div>');
  else h+='<label class="bvf"><span>Nombre de la sesión</span><input type="text" maxlength="30" data-sert="1" value="'+esc(x.t||"")+'" placeholder="Ej.: Suave"></label>';
  h+=L.map(function(q,i){var g=Array.isArray(q[1]),nom="el bloque "+(i+1),mv='<div class="armb"><button type="button" data-sermv="-1"'+(i?'':' disabled')+' aria-label="Subir '+nom+'">↑</button><button type="button" data-sermv="1"'+(i<L.length-1?'':' disabled')+' aria-label="Bajar '+nom+'">↓</button><button type="button" data-serx="1" aria-label="Quitar '+nom+'">×</button></div>';
    if(!g)return '<article class="bvsec armc serc" data-i="'+i+'"><div class="serr">'+serPasoEd(A.k,q,nom)+'</div>'+mv+'</article>';
    return '<article class="bvsec armc serc sergc" data-i="'+i+'"><div class="serrep"><span>Repetir</span><div class="armst"><button type="button" data-serm="-1" aria-label="Una vez menos">−</button><b>'+q[0]+'</b><button type="button" data-serm="1" aria-label="Una vez más">+</button></div><span>'+(q[0]===1?'vez':'veces')+'</span></div>'+mv+
      '<div class="sergp">'+q[1].map(function(p,j){return '<div class="serr" data-j="'+j+'">'+serPasoEd(A.k,p,nom+", tramo "+(j+1))+(q[1].length>1?'<button type="button" class="serq" data-serxp="1" aria-label="Quitar tramo '+(j+1)+'">×</button>':'')+'</div>';}).join("")+
      (q[1].length<serMaxT(A.k)?'<button type="button" class="lnk" data-sermas="1">+ Otro '+(serEq(A.k)?'ejercicio':'tramo')+' que se repite</button>':'')+'</div></article>';}).join("");
  h+='<div class="seradd"><button type="button" class="btn ghost" data-ser="tramo">+ '+(serEq(A.k)?'Ejercicio':'Tramo')+'</button><button type="button" class="btn ghost" data-ser="rep">+ Repeticiones</button></div>';
  var otros=con.filter(function(q){return q!==k;});
  if(otros.length)h+=bvSec(L.length?"Copiar otro día aquí":"O copia otro día",(L.length?'<p class="bvhint">Reemplaza lo que tiene '+ARMDN[k].toLowerCase()+'.</p>':'')+'<div class="bvopts">'+otros.map(function(q){return '<button type="button" class="chip" data-sercop="'+q+'">'+DEP_COR[q]+(A.D[q].t?' · '+esc(A.D[q].t):'')+'</button>';}).join("")+'</div>');
  if(L.length)h+='<button type="button" class="lnk armvac" data-ser="vaciar">Dejar '+ARMDN[k].toLowerCase()+' libre</button>';
  return h;}
function serClic(ev){var t=ev.target,A=SER,b;if(!A)return;var c=t.closest("[data-i]"),i=c?+c.dataset.i:-1,r=t.closest("[data-j]"),x=A.D[A.dia];
  if((b=t.closest("[data-serd]"))){A.dia=b.dataset.serd;serPinta(true);return;}
  if((b=t.closest("[data-serl]"))){A.D[A.dia]=JSON.parse(JSON.stringify(A.L[+b.dataset.serl]));serPinta(true);return;}
  if((b=t.closest("[data-sercop]"))){A.D[A.dia]=JSON.parse(JSON.stringify(A.D[b.dataset.sercop]));serPinta(true);return;}
  if(x&&i>=0){var q=x.b[i];
    if((b=t.closest("[data-serm]"))){q[0]=armN(q[0]+ +b.dataset.serm,1,30,1);serPinta();return;}
    if((b=t.closest("[data-sermv]"))){var j=i+ +b.dataset.sermv;if(j<0||j>=x.b.length)return;x.b[i]=x.b[j];x.b[j]=q;serPinta();return;}
    if(t.closest("[data-serx]")){x.b.splice(i,1);if(!x.b.length)delete A.D[A.dia];serPinta();return;}
    if(t.closest("[data-serxp]")&&r){q[1].splice(+r.dataset.j,1);serPinta();return;}
    if(t.closest("[data-sermas]")){q[1].push(serEq(A.k)&&q[1].length&&q[1][q[1].length-1][0]==="des"?serNuevo(A.k,1):A.k==="nat"?["des",20,"s"]:serEq(A.k)?["des",10,"s"]:["sua",60,"s"]);serPinta();return;}}
  if(!(b=t.closest("[data-ser]")))return;var a=b.dataset.ser;
  if(a==="cancelar"){if(A.sale||JSON.stringify(A.D)===A.ini){serCierra();return;}A.sale=true;serPinta(true);return;}
  if(a==="guardar"){var D=serSanMia(A.k,A.D);if(!D){$("sererr").textContent="Agrega al menos un tramo.";return;}
    if(DEP_DIAS.some(function(q){return A.D[q]&&A.D[q].b.length!==(D[q]?D[q].b.length:0);})){$("sererr").textContent="Una sesión lleva máximo 200 tramos contando repeticiones. Quita algunas.";serEl().scrollTop=0;return;}
    var fin=A.fin;serCierra();fin(D);return;}
  if(a==="vaciar"){delete A.D[A.dia];serPinta(true);return;}
  if(a==="tramo"||a==="rep"){if(!x)x=A.D[A.dia]={t:"",b:[]};if(x.b.length>=20){toast("Una sesión lleva máximo 20 bloques.");return;}
    x.b.push(A.k==="nat"?(a==="tramo"?["sua",200,"m","cro"]:[4,[["sua",50,"m","cro"],["des",20,"s"]]]):serEq(A.k)?(a==="tramo"?serNuevo(A.k):A.k==="box"?[3,[serNuevo("box"),["des",60,"s"]]]:[2,[serNuevo(A.k,1),["des",10,"s"]]]):a==="tramo"?["sua",600,"s"]:[4,[["fue",60,"s"],["sua",120,"s"]]]);serPinta();}}
/* ejercicio con el que empieza un renglón nuevo; pre = de fuerza, para las repeticiones */
function serNuevo(k,pre){return k==="box"?["xso",120,"s"]:pre?[serTipos(k).pl0?"pl0":"ll0",30,"s"]:[{fut:"con",bas:"bot",vol:"ant"}[k]||"rde",180,"s"];}
function serCambio(ev){var t=ev.target,A=SER;if(!A)return;var c=t.closest("[data-i]"),x=A.D[A.dia];if(!c||!x)return;var q=x.b[+c.dataset.i],r=t.closest("[data-j]"),p=r?q[1][+r.dataset.j]:q;if(!p)return;
  if(t.dataset.serk){var ds=p[0]==="des";p[0]=t.value;if(serEq(A.k)){}else if(p[0]==="des"){p.length=3;if(!ds){p[1]=20;p[2]="s";}}else if(ds){p[1]=50;p[2]="m";p[3]="cro";}}else if(t.dataset.sere){p.length=3;if(t.value)p.push(t.value);}else if(t.dataset.serv){p[1]=parseInt(t.value,10);p[2]=t.value.slice(-1);}else return;serPinta();}
if(typeof module!=="undefined")module.exports={serEst:serEst,serTipos:serTipos,serSanSes:serSanSes,serSanMia:serSanMia,serSanTr:serSanTr,serPasos:serPasos,serSeg:serSeg,serMin:serMin,serCant:serCant,serAvanza:serAvanza,serBloque:serBloque,serMts:serMts,serTam:serTam,serNuevo:serNuevo,serFalta:serFalta};
