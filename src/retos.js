/* ===== Retos con amigos.
   23 dic 2026 (Marcos eligió "Retos con amigos": compartir constancia, sin costo, por etapas). Etapa 1.
   - Amigos → pestaña Retos: invitaciones, retos en curso, terminados y "Nuevo reto" (hoja #lb): 1 a 5 amigos, en equipo o
     competencia, 2, 4 o 6 semanas, desde esta semana o el lunes que sigue.
   - Qué se cuenta: los días que entrenaste de los que TE tocaban esa semana (rtSem: los mismos números que "Semanas ganadas":
     dcount + wkGoal, o ngSemana sin gym). Cada quien contra su propia meta, así un principiante y alguien de 6 días compiten
     parejo. Los días de más no suman: descansar es parte del plan. Con pausa, la meta baja o queda en 0 y esa semana no cuenta.
   - Sin castigos ni regaños: nadie pierde puntos y no se avisa a nadie de tus faltas.
   - Qué sube (rtAv): por semana, [días que entrenaste, días que te tocaban]. Nada de pesos, medidas, comida, horario, salud ni
     el motivo de una pausa.
   - Nube: supabase/sql/retos.sql (tablas cerradas; funciones amg_r_*). Si ese SQL no está puesto, RT.on queda en false y la
     pestaña no sale: el resto de Amigos sigue igual.
   - Evidencia (rtPorque): Harkin 2016 y Patel 2019 (STEP UP). Lo que llega se limpia con rtSan. Prueba: tests/retos.test.js ===== */
var RT={on:false,L:[],n:null,busy:"",conf:"",err:"",chk:0,mal:{}};
var RT_E={amigo:"Solo puedes invitar a amigos que ya aceptaste.",retos:"Puedes tener hasta 3 retos a la vez. Sal de uno o espera a que termine.",reto:"No se pudo guardar el reto. Revisa los datos e intenta otra vez.",yano:"Ese reto ya no está."};
if(typeof AMG_E!=="undefined")Object.keys(RT_E).forEach(function(k){AMG_E[k]=RT_E[k];});
var RT_T={eq:"En equipo",co:"Competencia"};
/* ---------- limpiar lo que llega ---------- */
function rtTxt(v,n){return typeof v==="string"?v.replace(/[\u0000-\u001f<>]/g,"").slice(0,n):"";}
function rtSanAv(a){return Array.isArray(a)?a.slice(0,6).map(function(x){var g=Array.isArray(x)&&x[0]===Math.floor(x[0])&&x[1]===Math.floor(x[1])&&x[0]>=0&&x[1]>=x[0]&&x[1]<=7;return g?[x[0],x[1]]:[0,0];}):[];}
function rtSan(r){if(!r||typeof r!=="object"||!(+r.id>0)||[2,4,6].indexOf(r.sem)<0||!/^\d{4}-\d{2}-\d{2}$/.test(r.ini)||!Array.isArray(r.gente))return null;
  var G=r.gente.slice(0,6).map(function(p){return p&&typeof p==="object"?{alias:rtTxt(p.alias,20),nombre:rtTxt(p.nombre,30)||"Alguien",color:Math.max(0,Math.min(7,parseInt(p.color,10)||0)),
    yo:p.yo===true,ok:p.ok===true,av:rtSanAv(p.av)}:null;}).filter(Boolean);
  return G.some(function(p){return p.yo;})?{id:+r.id,tipo:r.tipo==="co"?"co":"eq",sem:r.sem,ini:r.ini,ok:r.ok===true,de:rtTxt(r.de,30),gente:G}:null;}
/* ---------- cuentas ---------- */
function rtSuma(av){return av.reduce(function(a,x){return [a[0]+x[0],a[1]+x[1]];},[0,0]);}
function rtPc(av){var s=rtSuma(av);return s[1]?s[0]/s[1]:null;}
/* lugares por % de su propia meta; los empates comparten lugar; sin días planeados todavía = sin lugar */
function rtLugares(G){var P=G.filter(function(p){return p.ok;}).map(function(p){return {p:p,v:rtPc(p.av)};});
  P.sort(function(a,b){return (b.v==null?-1:b.v)-(a.v==null?-1:a.v);});
  var hay=P.some(function(x){return x.v>0;});   /* mientras todos van en 0 no hay lugares */
  P.forEach(function(x){x.l=x.v==null||!hay?0:1+P.filter(function(y){return y.v!=null&&y.v>x.v+1e-9;}).length;});return P;}
function rtFase(r,hoy){var d=Math.round((Date.UTC.apply(null,rtYmd(hoy))-Date.UTC.apply(null,rtYmd(r.ini)))/864e5),n=Math.floor(d/7);
  return d<0?{k:"pre",d:-d}:d>=r.sem*7?{k:"fin"}:{k:"on",i:n,d:r.sem*7-d};}
function rtYmd(s){var p=s.split("-");return [+p[0],+p[1]-1,+p[2]];}
/* ---------- mi avance ---------- */
function rtSem(mon){var goal,g;if(ddiff(addD(mon,6),START)<0)return [0,0];
  if(NOGYM){var w=ngSemana(mon);g=w.g;goal=w.goal;}else if(NORUT)return [0,0];
  else{var sun=addD(mon,6);g=dcount(mon,ddiff(sun,TODAY)>0?TODAY:sun).g;goal=wkGoal(mon).goal;}
  goal=Math.max(0,Math.min(7,Math.round(goal)||0));return [Math.max(0,Math.min(goal,g||0)),goal];}
function rtAv(r){var o=[],m=fromIso(r.ini);for(var i=0;i<r.sem&&ddiff(m,TODAY)<=0;i++,m=addD(m,7))o.push(rtSem(m));return o;}
function rtYo(r){return r.gente.filter(function(p){return p.yo;})[0];}
function rtToma(j){RT.L=(Array.isArray(j)?j:[]).map(rtSan).filter(Boolean);RT.on=true;RT.chk=Date.now();}
function rtInv(){return RT.L.filter(function(r){return !r.ok;}).length;}
function rtCarga(){return amgRpc("amg_r_mios",{}).then(function(j){rtToma(j);return rtSube();},function(){RT.chk=Date.now();}).then(rtPinta);}
/* sube mi avance solo si cambió; 7 días después de terminar ya no */
function rtSube(){if(RT.busy)return Promise.resolve();var hoy=iso(TODAY),p=Promise.resolve();
  RT.L.forEach(function(r){if(!r.ok||rtFase(r,hoy).k==="pre"||ddiff(TODAY,addD(fromIso(r.ini),r.sem*7+7))>0)return;
    var av=rtAv(r),s=JSON.stringify(av);if(s===JSON.stringify(rtYo(r).av)||RT.mal[r.id]===s)return;
    p=p.then(function(){return amgRpc("amg_r_avance",{p_id:r.id,p_av:av}).then(rtToma,function(e){if(e&&e.message==="reto")RT.mal[r.id]=s;});});});
  return p;}
function rtPinta(){if(typeof amgEnVista==="function"&&amgEnVista()&&AMG.tab==="retos"&&AMG.yo)amgPinta();else if(typeof amgDot==="function")amgDot();}
/* ---------- pintar ---------- */
function rtFecha(s,n){var d=addD(fromIso(s),n||0);return d.getDate()+" "+MES3[d.getMonth()];}
function rtNoms(L){var y=typeof LG_CJ!=="undefined"&&LG_CJ[LG]?LG_CJ[LG][0]:"y";L=L.map(function(p){return p.nombre==="tú"&&typeof LT==="function"?LT("tú"):esc(p.nombre);});return L.length<2?L.join(""):L.slice(0,-1).join(", ")+" "+y+" "+L[L.length-1];}
function rtBarras(r,p,F){var h="";for(var i=0;i<r.sem;i++){var a=p.av[i],st=!a?"":!a[1]?" des":a[0]>=a[1]?" ok":"",pc=a&&a[1]?a[0]/a[1]*100:0;
    h+='<i class="'+(F.k==="on"&&F.i===i?'cur':'')+st+'"><b style="width:'+pc.toFixed(0)+'%"></b></i>';}
  return '<span class="rtb" aria-hidden="true">'+h+'</span>';}
function rtFila(r,p,F,l){var s=rtSuma(p.av),a=F.k==="on"?p.av[F.i]:null,ganadas=p.av.filter(function(x){return x[1]&&x[0]>=x[1];}).length,
    tx=!p.ok?'Todavía no contesta':F.k==="pre"?'Listo para empezar':F.k==="fin"?ganadas+(ganadas===1?' semana completa':' semanas completas')+' de '+r.sem:!a?'Sin datos de esta semana todavía':!a[1]?'Sin entrenos planeados esta semana':a[0]>=a[1]?'Esta semana: completa':'Esta semana: '+a[0]+' de '+a[1];
  return '<li class="rtf'+(p.yo?' yo':'')+(p.ok?'':' pend')+'">'+(l?'<span class="rtl" aria-label="Lugar '+l+'">'+l+'</span>':'')+amgAv(p.nombre,p.color)+
    '<div>'+(p.yo?'<b>Tú':'<b translate="no">'+esc(p.nombre))+'</b><small>'+tx+'</small>'+(p.ok&&F.k!=="pre"?rtBarras(r,p,F):'')+'</div>'+
    (p.ok&&F.k!=="pre"&&s[1]?'<em>'+(r.tipo==="co"?Math.round(s[0]/s[1]*100)+'<small> %</small>':s[0]+'<small> de '+s[1]+'</small>')+'</em>':'')+'</li>';}
function rtCard(r){var F=rtFase(r,iso(TODAY)),co=r.tipo==="co",ok=r.gente.filter(function(p){return p.ok;}),pend=r.gente.filter(function(p){return !p.ok;}),P=rtLugares(r.gente),h='<article class="card rt">';
  h+='<header><h3>'+RT_T[r.tipo]+', '+r.sem+' semanas</h3><small>'+(F.k==="pre"?'Empieza el lunes '+rtFecha(r.ini):F.k==="fin"?'Terminó el '+rtFecha(r.ini,r.sem*7-1):'Semana '+(F.i+1)+' de '+r.sem+' · termina el '+rtFecha(r.ini,r.sem*7-1))+'</small></header>';
  if(F.k!=="pre"&&ok.length>1){
    if(co){if(F.k==="fin"){var g=P.filter(function(x){return x.l===1;}).map(function(x){return x.p;});if(g.length)h+='<p class="rtw">'+cmI("trofeo")+'<b>'+(g.length>1?'Empate en primer lugar: '+rtNoms(g.map(function(p){return p.yo?{nombre:"tú"}:p;})):g[0].yo?'Ganaste el reto':'Ganó <span translate="no">'+esc(g[0].nombre)+'</span>')+'</b></p>';}}
    else{var t=ok.reduce(function(a,p){var s=rtSuma(p.av);return [a[0]+s[0],a[1]+s[1]];},[0,0]);
      if(t[1])h+='<div class="rteq"><b>'+t[0]+'<small> de '+t[1]+' entrenos '+(F.k==="fin"?'entre todos':'hasta esta semana')+'</small></b><span class="rtt" aria-hidden="true"><i style="width:'+(t[0]/t[1]*100).toFixed(0)+'%"></i></span></div>';}}
  h+='<ul class="rtg">'+(co&&F.k!=="pre"?P.map(function(x){return rtFila(r,x.p,F,x.l);}):ok.map(function(p){return rtFila(r,p,F,0);})).join("")+(F.k==="fin"?'':pend.map(function(p){return rtFila(r,p,F,0);}).join(""))+'</ul>';
  h+=RT.conf==="s"+r.id?'<div class="gbtns"><button type="button" class="btn ghost sm amgwarn" data-rtsal="'+r.id+'">'+(F.k==="fin"?'Sí, quitar':'Sí, salir')+'</button><button type="button" class="btn ghost sm" data-rt="noconf">Cancelar</button></div><p class="small muted">Se borra tu avance de este reto. Los demás siguen.</p>':
    '<button type="button" class="lnk rtsal" data-rtq="'+r.id+'">'+(F.k==="fin"?'Quitar de mi lista':'Salir del reto')+'</button>';
  return h+'</article>';}
function rtInvCard(r){var F=rtFase(r,iso(TODAY)),otros=r.gente.filter(function(p){return !p.yo;});
  return '<article class="card rt rtin"><header><h3>'+(r.de?esc(r.de)+' te invita a un reto':'Te invitaron a un reto')+'</h3><small>'+RT_T[r.tipo]+' · '+r.sem+' semanas · '+(F.k==="pre"?'empieza':'empezó')+' el lunes '+rtFecha(r.ini)+'</small></header>'+
    '<p class="small">Participan '+rtNoms(otros)+'. '+(r.tipo==="co"?'Gana quien cumpla más de su propia meta.':'Suman los entrenos de todos.')+'</p>'+
    '<p class="small muted">Si aceptas, todos los del reto ven tu nombre y cuántos días entrenas de los que te tocan cada semana, aunque no sean tus amigos.</p>'+
    '<div class="gbtns"><button type="button" class="btn pri" data-rtsi="'+r.id+'"'+(RT.busy?' disabled':'')+'>Aceptar</button><button type="button" class="btn ghost" data-rtno="'+r.id+'"'+(RT.busy?' disabled':'')+'>No, gracias</button></div></article>';}
function rtPorque(){return more("rtpq","¿Cómo se cuenta y por qué?",'<p class="small muted">Cuenta cada día que marcas al menos la mitad de tu entreno, contra los días que te tocan esa semana. Si usas el modo Ocupada o Supervivencia, tu meta de esa semana baja. Si pausas tu plan, esos días no cuentan, y tus amigos no ven el motivo. Los días de más no suman, porque descansar es parte del plan.</p>'+
  '<p class="small muted">Registrar el avance ayuda a cumplir metas, y el efecto fue mayor cuando se compartía con otros: 138 estudios con 19 951 personas (<a href="https://eprints.whiterose.ac.uk/id/eprint/87431/" target="_blank" rel="noopener noreferrer">Harkin y cols., 2016</a>).</p>'+
  '<p class="small muted">En un estudio de 24 semanas con 602 adultos con sobrepeso, los grupos de 3 caminaron más que quienes solo llevaban su conteo: 920 pasos más al día compitiendo y 637 en equipo. A las 12 semanas de terminar, solo la ventaja de competir seguía clara entre esos dos (<a href="https://pubmed.ncbi.nlm.nih.gov/31498375/" target="_blank" rel="noopener noreferrer">Patel y cols., 2019</a>). Midió pasos, no gym, así que aquí es una idea razonable, no una garantía.</p>');}
function rtHTML(){var hoy=iso(TODAY),I=RT.L.filter(function(r){return !r.ok;}),A=RT.L.filter(function(r){return r.ok&&rtFase(r,hoy).k!=="fin";}),Z=RT.L.filter(function(r){return r.ok&&rtFase(r,hoy).k==="fin";}),am=AMG.amigos.some(function(a){return a.estado==="ok";});
  var h=I.map(rtInvCard).join("")+A.map(rtCard).join("");
  if(!I.length&&!A.length)h+='<div class="card amgvac"><b>Reta a tus amigos a no faltar</b><p class="small muted">Cada quien va contra su propia meta de días, así que no importa quién levanta más. '+(am?'':'Primero agrega a un amigo en la pestaña Amigos.')+'</p></div>';
  h+=am?(A.length<3?'<button type="button" class="btn '+(A.length||I.length?'ghost':'pri')+'" data-rt="nuevo">Nuevo reto</button>':''):'<button type="button" class="btn pri" data-amgtab="amigos">Agregar amigos</button>';
  h+=rtPorque();
  if(Z.length)h+='<h4 class="amgh">Terminados</h4>'+Z.map(rtCard).join("")+'<p class="small muted">Se borran 30 días después de terminar.</p>';
  return h;}
/* ---------- nuevo reto ---------- */
function rtNuevo(){RT.n={q:{},tipo:"eq",sem:4,ini:((TODAY.getDay()+6)%7)<2?0:1};RT.err="";lbFrom=document.activeElement;AMG.lbp=null;rtNPinta();$("lb").hidden=false;var x=$("lbbox").querySelector("[data-close]");if(x)x.focus();}
function rtNPinta(){var N=RT.n;if(!N)return;var L=AMG.amigos.filter(function(a){return a.estado==="ok";}),n=Object.keys(N.q).length,m0=mondayOf(TODAY);
  function seg(k,O,lab){return '<div class="amgf"><span>'+lab+'</span><div class="seg" role="group" aria-label="'+lab+'">'+O.map(function(o){return '<button type="button" data-rto="'+k+':'+o[0]+'" aria-pressed="'+(String(N[k])===String(o[0]))+'">'+o[1]+'</button>';}).join("")+'</div></div>';}
  $("lbbox").innerHTML='<div class="h"><h3 id="lbt">Nuevo reto</h3><button class="x" type="button" data-close aria-label="Cerrar">'+ic("x")+'</button></div><div class="amg rtn">'+
    '<div class="amgf"><span>¿Con quién? (hasta 5)</span><div class="rtps">'+L.map(function(a){return '<button type="button" class="rtp" data-rtp="'+a.id+'" aria-pressed="'+!!N.q[a.id]+'"'+(!N.q[a.id]&&n>=5?' disabled':'')+'>'+amgAv(a.nombre,a.color)+'<span translate="no"><b>'+esc(a.nombre)+'</b><small>@'+esc(a.alias)+'</small></span>'+(N.q[a.id]?ic("check"):'')+'</button>';}).join("")+'</div></div>'+
    seg("tipo",[["eq","En equipo"],["co","Competencia"]],"Tipo de reto")+'<p class="small muted">'+(N.tipo==="eq"?'Suman los entrenos de todos. No hay lugares.':'Gana quien cumpla más de su propia meta de días.')+'</p>'+
    seg("sem",[[2,"2 semanas"],[4,"4 semanas"],[6,"6 semanas"]],"Duración")+
    seg("ini",[[0,"Esta semana"],[1,"Lunes "+rtFecha(iso(m0),7)]],"Empieza")+(N.ini===0?'<p class="small muted">Cuenta lo que ya entrenaste desde el lunes '+rtFecha(iso(m0))+'.</p>':'')+
    (RT.err?'<p class="small amgmsg" role="alert">'+esc(RT.err)+'</p>':'')+
    '<div class="gbtns"><button type="button" class="btn pri" data-rt="crear"'+(!n||RT.busy?' disabled':'')+'>'+(RT.busy==="crear"?'Creando…':'Crear e invitar')+'</button><button type="button" class="btn ghost" data-close>Cancelar</button></div>'+
    '<p class="small muted">Todos los del reto ven tu nombre y cuántos días entrenas de los que te tocan cada semana. Tus pesos, medidas y comidas no.</p></div>';}
function rtCrear(){var N=RT.n;if(!N||RT.busy)return;var ids=Object.keys(N.q);if(!ids.length)return;RT.busy="crear";RT.err="";rtNPinta();
  amgRpc("amg_r_crear",{p_tipo:N.tipo,p_sem:N.sem,p_ini:iso(addD(mondayOf(TODAY),N.ini*7)),p_otros:ids}).then(function(j){RT.busy="";RT.n=null;rtToma(j);closeLB();toast("Reto creado. Tus amigos ven la invitación en Amigos › Retos.");if(typeof sfx==="function")sfx("logro");return rtSube().then(rtPinta);},
    function(e){RT.busy="";RT.err=amgErr(e);if(!$("lb").hidden)rtNPinta();});}
function rtHaz(fn,b,msg){if(RT.busy)return;RT.busy=fn;RT.conf="";AMG.err="";amgPinta();
  amgRpc(fn,b).then(function(j){RT.busy="";rtToma(j);if(msg)toast(msg);return rtSube();},function(e){RT.busy="";AMG.err=amgErr(e);}).then(rtPinta);}
/* ---------- eventos ---------- */
(function(){if(typeof document==="undefined")return;
  document.addEventListener("click",function(e){var t=e.target,b;if(!t.closest)return;
    if((b=t.closest("[data-rtp]"))){if(!RT.n||RT.busy)return;var id=b.dataset.rtp;if(RT.n.q[id])delete RT.n.q[id];else RT.n.q[id]=1;rtNPinta();var q=$("lbbox").querySelector('[data-rtp="'+id+'"]');if(q)q.focus();return;}
    if((b=t.closest("[data-rto]"))){if(!RT.n||RT.busy)return;var o=b.dataset.rto.split(":");RT.n[o[0]]=o[0]==="tipo"?o[1]:+o[1];rtNPinta();var q2=$("lbbox").querySelector('[data-rto="'+b.dataset.rto+'"]');if(q2)q2.focus();return;}
    if((b=t.closest("[data-rtsi]"))){rtHaz("amg_r_responder",{p_id:+b.dataset.rtsi,p_si:true},"Ya estás en el reto");return;}
    if((b=t.closest("[data-rtno]"))){rtHaz("amg_r_responder",{p_id:+b.dataset.rtno,p_si:false},"");return;}
    if((b=t.closest("[data-rtq]"))){RT.conf="s"+b.dataset.rtq;amgPinta();return;}
    if((b=t.closest("[data-rtsal]"))){rtHaz("amg_r_salir",{p_id:+b.dataset.rtsal},"Listo");return;}
    b=t.closest("[data-rt]");if(!b)return;
    if(b.dataset.rt==="nuevo")rtNuevo();else if(b.dataset.rt==="crear")rtCrear();else if(b.dataset.rt==="noconf"){RT.conf="";amgPinta();}});
  function vivo(){return typeof amgOn==="function"&&amgOn()&&!!amgYoLocal()&&!document.hidden;}
  /* al abrir (y al volver, máx. cada 5 min) revisa invitaciones; cada minuto sube mi avance si cambió */
  setTimeout(function(){if(vivo()&&!RT.chk)rtCarga();},4000);
  document.addEventListener("visibilitychange",function(){if(vivo()&&Date.now()-RT.chk>300000)rtCarga();});
  setInterval(function(){if(vivo()&&RT.on&&RT.L.some(function(r){return r.ok;}))rtSube().then(rtPinta);},60000);
})();
if(typeof module!=="undefined")module.exports={rtSan:rtSan,rtSanAv:rtSanAv,rtLugares:rtLugares,rtFase:rtFase,rtSuma:rtSuma};
