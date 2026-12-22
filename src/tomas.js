/* ===== Mis tomas (pedido por Marcos el 22 dic 2026: "cosas como el medicamento, como el público lo podría agregar"): medicamentos y
   suplementos que cada quien agrega en Más › Tu día › Mis tomas, con su hora, sus días y un aviso opcional.
   - La app solo recuerda: no sugiere qué tomar, cuánto ni combinaciones. Sin tomas no sale nada en Hoy.
   - Documento "tomas" = {e:{id:{t:"m"|"s", n nombre, c cuándo, h hora, d:[días] | cd cada tantos días, i desde, f último día, av 0|1, _t}}}.
     del:1 = borrada (se va el nombre; lo marcado se queda en cada día). Se junta por toma: gana la copia más nueva (tmJunta).
   - Lo marcado va en el doc del día: tm {id: hora en ms, o 1 si se marcó otro día}. Dos ids de antes siguen en su lugar para no
     perder el historial: "med" = dd.med y "cre" = dd.m.cre (la creatina además conserva su renglón en Tu día, su racha y su medalla).
   - Sin tocar nada, tmTodas() trae el medicamento del perfil (PF.MED) y, sin PF.BV, la creatina, igual que antes. Quien llegó por la
     bienvenida ya no la recibe por defecto: si la venía marcando, tmMigra() la pasa a su lista una sola vez, salvo que haya dicho que
     tiene una enfermedad o embarazo (Longobardi 2025: riñón, vigilar de cerca; embarazo, no recomendar fuera de investigación).
   - Avisos: el texto nunca dice el nombre («Tienes una toma»), porque se ve con el celular bloqueado.
   - tmSan(), tmSanDia() y tmJunta() las usa sanDoc()/mergeDocs() antes de que existan las variables de este archivo: no usarlas ahí. ===== */
function tmTxt(s){return String(s==null?"":s).replace(/[<>"'`\\]/g,"").replace(/\s+/g," ").trim().slice(0,40);}
function tmSan(v){if(v==null||typeof v!=="object"||Array.isArray(v))return {};
  var o={},F=/^\d{4}-\d\d-\d\d$/,n=0;
  Object.keys(v).forEach(function(id){var x=v[id];if(!/^(med|cre|t[a-z0-9]{6,12})$/.test(id)||x==null||typeof x!=="object"||Array.isArray(x)||n>=60)return;
    var y={};if(typeof x._t==="number")y._t=x._t;
    if(x.del===1){y.del=1;o[id]=y;n++;return;}
    y.n=tmTxt(x.n);if(!y.n)return;
    y.t=x.t==="s"?"s":"m";y.c=/^(des|say|com|ent|dor|hora)$/.test(x.c)?x.c:"say";
    if(y.c==="hora")y.h=typeof x.h==="string"&&/^([01]\d|2[0-3]):[0-5]\d$/.test(x.h)?x.h:"08:00";
    if(Array.isArray(x.d)){var D=["lun","mar","mie","jue","vie","sab","dom"].filter(function(k){return x.d.indexOf(k)>=0;});if(D.length&&D.length<7)y.d=D;}
    else if(typeof x.cd==="number"&&x.cd===Math.floor(x.cd)&&x.cd>=2&&x.cd<=90)y.cd=x.cd;
    if(F.test(x.i))y.i=x.i;if(F.test(x.f))y.f=x.f;if(y.cd&&!y.i)delete y.cd;
    y.av=x.av===0?0:1;o[id]=y;n++;});
  return o;}
function tmSanDia(v){if(v==null||typeof v!=="object"||Array.isArray(v))return null;var o={},n=0;
  Object.keys(v).forEach(function(id){var x=v[id];if(/^t[a-z0-9]{6,12}$/.test(id)&&typeof x==="number"&&x>=1&&isFinite(x)&&n<60){o[id]=x;n++;}});return n?o:null;}
function tmJunta(a,b){var o={};[a||{},b||{}].forEach(function(e){Object.keys(e).forEach(function(id){if(!o[id]||(e[id]._t||0)>(o[id]._t||0))o[id]=e[id];});});return o;}
/* ¿toca en esa fecha? x = "AAAA-MM-DD", k = clave del día, desde(a) = días entre a y x */
function tmToca(t,x,k,desde){if(t.i&&x<t.i)return false;if(t.f&&x>t.f)return false;
  if(t.d)return t.d.indexOf(k)>=0;if(t.cd)return desde(t.i)%t.cd===0;return true;}
function tmEsCre(n){return /^(monohidrato de )?creatina( monohidratad[ao])?$/.test(String(n||"").toLowerCase().trim());}

var TMC=[["des","Al despertar"],["say","Con el desayuno"],["com","Con la comida"],["ent","Al entrenar"],["dor","Al dormir"],["hora","A una hora"]];
var TMDK=["lun","mar","mie","jue","vie","sab","dom"];
function tmDoc(){return (typeof sget==="function"&&sget("tomas"))||{};}
/* todas: las guardadas y las de siempre que nadie ha tocado (v = 1). Sin las borradas */
function tmTodas(){var e=tmDoc().e||{},L=[];
  if(PF.MED&&!e.med)L.push({id:"med",t:"m",n:"Medicamento",c:"say",av:1,v:1});
  if(!PF.BV&&!e.cre)L.push({id:"cre",t:"s",n:"Creatina",c:"ent",av:1,v:1});
  Object.keys(e).forEach(function(id){if(e[id].del)return;var y=cp(e[id]);y.id=id;L.push(y);});
  return L;}
function tmActiva(t){return !t.f||t.f>=iso(TODAY);}
function tmHay(id){return tmTodas().some(function(t){return tmActiva(t)&&(id?t.id===id:t.id!=="cre"||!!PF.BV);});}
function tmHecha(d,t){var dd=sget(dk(d))||{};return t.id==="med"?dd.med||0:t.id==="cre"?(dd.m&&dd.m.cre?1:0):(dd.tm||{})[t.id]||0;}
function tmDe(d){var x=iso(d),k=KEYS[d.getDay()];
  return tmTodas().filter(function(t){return tmToca(t,x,k,function(a){return ddiff(d,fromIso(a));})||(t.id!=="cre"&&!!tmHecha(d,t));})
    .sort(function(a,b){return tmMin(d,a)-tmMin(d,b);});}
function tmCre(d){return tmDe(d).filter(function(t){return t.id==="cre";})[0]||null;}
/* minuto del día en que toca (dormir después de medianoche = 24 h y pico) */
function tmMin(d,t){var hr=hrOf(d),k=KEYS[d.getDay()],s;
  if(t.c==="hora")return mins(t.h);
  if(t.c==="des")return mins(sueOf(d)[0]);
  if(t.c==="com")return mins(hr.com||"14:00");
  if(t.c==="dor"){s=mins(sueOf(d)[1]);return s<300?s+1440:s;}
  if(t.c==="ent"){if(pzMia(d))return mins(hr.des);if(GD[k]&&!gymClosed(d)&&GMat(d)[k]){var g=mins(gymT(d,k));if(g>0)return g+GMat(d)[k];}
    s=0;depItems(d).forEach(function(q){s=Math.max(s,q.e);});if(s)return s;}
  return mins(hr.des);}
function tmCuando(t){return t.c==="hora"?"A las "+t.h:TMC.filter(function(x){return x[0]===t.c;})[0][1];}
function tmDias(t){return t.d?t.d.map(function(k){return DAYS[KEYS.indexOf(k)].n.slice(0,3).toLowerCase();}).join(", "):t.cd?"cada "+t.cd+" días":"diario";}
/* quien dijo que tiene una enfermedad o embarazo: se le pide preguntar antes de tomar creatina */
function tmCuidado(){var D=PF.DIETA||{};return !!(PF.BV&&(PF.BV.salud||(D.notas||[]).some(function(n){return /embarazo/i.test(n);})));}

/* ---------- Hoy: una tarjeta por toma (la creatina va en Tu día) ---------- */
function tmCard(d,t){var dd=dayDoc(d),fut=ddiff(d,TODAY)>0,isT=sameDay(d,TODAY),v=tmHecha(d,t),pzm=t.id==="med"&&!v&&!fut&&medOn(d,dd),on=!!v||pzm;
  var h=v>1?new Date(v):null,ts=h&&sameDay(day0(h),d)?pad(h.getHours())+":"+pad(h.getMinutes()):"";
  var sub=on?(ts?ts:t.id==="med"?"Tomado":"Listo"):fut||isT?(t.v?"":tmCuando(t)):"No marcado";
  return '<div class="med'+(on?" on":"")+(fut?" fut":"")+'"><button type="button" class="medb" data-tm="'+t.id+'" aria-pressed="'+on+'"'+(fut||locked(d)?' disabled':'')+'><span class="mck">'+(on?ic("check"):"")+'</span><span class="mtx"><b>'+esc(t.n)+'</b><span>'+sub+'</span></span>'+(on&&!pzm&&!locked(d)?'<span class="mun">Quitar</span>':'')+'</button></div>';}
function renderMed(){var el=$("med");if(!el)return;var L=tmDe(selDay).filter(function(t){return t.id!=="cre";});
  el.hidden=!L.length;el.innerHTML=L.map(function(t){return tmCard(selDay,t);}).join("");}
function tmMarca(id){var d=selDay;if(ddiff(d,TODAY)>0||locked(d))return;var dd=dayDoc(d),val=sameDay(d,TODAY)?Date.now():1,on;
  if(id==="med"){on=!dd.med;if(on)dd.med=val;else delete dd.med;}
  else{var o=cp(dd.tm||{});on=!o[id];if(on)o[id]=val;else delete o[id];if(Object.keys(o).length)dd.tm=o;else delete dd.tm;}
  if(!on)dd._auth=Date.now();else if(navigator.vibrate)try{navigator.vibrate(15);}catch(e){}
  saveDay(d);renderMed();var b=document.querySelector('#med [data-tm="'+id+'"]');if(b)b.focus({preventScroll:true});
  if(on){var t=tmTodas().filter(function(x){return x.id===id;})[0];toast(sameDay(d,TODAY)?(t?t.n:"Toma")+": marcado":"Marcado en ese día");}}
/* para el detalle de cada día en Progreso */
function tmDiaTx(dd){var n=Object.keys(dd&&dd.tm||{}).length;return n?" · "+n+(n===1?" toma":" tomas"):"";}

/* ---------- avisos: a la misma hora va uno solo, sin nombres ---------- */
function tmAvisos(d,add){var P={},dd=sget(dk(d))||{};
  tmDe(d).forEach(function(t){if(!t.av||tmHecha(d,t))return;
    if(t.v){if(t.id==="med"&&!dd.med)add(mins(hrOf(d).des)-15,"med","Medicamento de la mañana","Tómatelo antes del desayuno");return;}   /* la creatina de siempre avisa desde dayItems */
    var m=tmMin(d,t);P[m]=(P[m]||0)+1;});
  Object.keys(P).forEach(function(m){add(+m,"tm-"+m,P[m]===1?"Tienes una toma":"Tienes "+P[m]+" tomas",P[m]===1?"Márcala en Hoy cuando la tomes":"Márcalas en Hoy cuando las tomes");});}

/* ---------- guardar ---------- */
function tmPon(id,o){var D=cp(tmDoc());if(!D.e)D.e={};o=cp(o);delete o.id;delete o.v;o._t=Date.now();D.e[id]=o;D.e=tmSan(D.e);sput("tomas",D);}
function tmMigra(){if(!PF.BV||PF.BV.pend||(tmDoc().e||{}).cre)return;
  try{if(localStorage.getItem("pvmui:tmm"))return;localStorage.setItem("pvmui:tmm","1");}catch(e){return;}
  if(tmCuidado())return;var i=null;
  for(var n=0;n<14;n++){var d=addD(TODAY,-n),v=sget(dk(d));if(v&&v.m&&v.m.cre)i=iso(d);}
  if(i)tmPon("cre",{t:"s",n:"Creatina",c:"ent",av:1,i:i});}

/* ---------- Más › Tu día › Mis tomas ---------- */
var TMZ=null;
function tmMasVal(){var n=tmTodas().filter(tmActiva).length;return n?String(n):"Agregar";}
function tmNueva(){return {id:"",t:"m",n:"",c:"say",h:"08:00",dm:"d",d:[],cd:2,i:iso(TODAY),av:1};}
function tmEdita(t){var o=tmNueva();Object.keys(t).forEach(function(k){o[k]=t[k];});o.dm=t.d?"u":t.cd?"c":"d";o.d=(t.d||[]).slice();o.cd=t.cd||2;o.i0=t.i||"";o.i=t.i||iso(TODAY);return o;}
function tmAbrir(){TMZ={F:tmTodas().length?null:tmNueva()};lbFrom=document.activeElement;tmPinta();$("lb").hidden=false;var x=$("lbbox").querySelector("[data-close]");if(x)x.focus();}
function tmPinta(foco){var box=$("lbbox"),sc=box.scrollTop;
  box.innerHTML='<div class="h"><h3 id="lbt">'+(TMZ.F?(TMZ.F.id?"Editar toma":"Agregar toma"):"Mis tomas")+'</h3><button class="x" type="button" data-close aria-label="Cerrar">'+ic("x")+'</button></div>'+(TMZ.F?tmFormHTML(TMZ.F):tmListaHTML())+
    '<p class="small muted">La app solo te recuerda. La dosis y los cambios los decide tu médico.</p>';
  box.scrollTop=sc;if(foco){var f=box.querySelector(foco);if(f)f.focus({preventScroll:true});}}
function tmListaHTML(){var L=tmTodas(),A=L.filter(tmActiva),B=L.filter(function(t){return !tmActiva(t);});
  var h=A.length?'<ul class="tml">'+A.map(function(t){return '<li><div><b>'+esc(t.n)+'</b><small>'+(t.t==="s"?"Suplemento":"Medicamento")+' · '+esc((t.id==="med"&&t.v?"Antes del desayuno":tmCuando(t))+" · "+tmDias(t))+(t.av?'':' · sin aviso')+'</small></div>'+
      '<div class="tmb"><button type="button" class="btn ghost sm" data-tma="ed" data-id="'+t.id+'">Editar</button><button type="button" class="btn ghost sm" data-tma="fin" data-id="'+t.id+'">Terminar</button></div></li>';}).join("")+'</ul>':
    '<p class="small">No tienes tomas activas.</p>';
  h+='<button type="button" class="btn pri" data-tma="nueva">'+(L.length?'Agregar otra':'Agregar toma')+'</button>';
  if(B.length)h+=more("tmfin","Terminadas ("+B.length+")",'<ul class="tml">'+B.map(function(t){return '<li><div><b>'+esc(t.n)+'</b><small>Hasta el '+fmtD(t.f)+'</small></div><div class="tmb"><button type="button" class="btn ghost sm" data-tma="otra" data-id="'+t.id+'">Volver a tomar</button><button type="button" class="btn ghost sm" data-tma="borra" data-id="'+t.id+'">'+(TMZ.arm===t.id?'¿Borrar? Toca otra vez':'Borrar')+'</button></div></li>';}).join("")+'</ul><p class="small muted">Lo que ya marcaste se queda en tu historial.</p>');
  return h;}
function tmFormHTML(F){var chip=function(a,v,on,t){return '<button type="button" class="chip" data-'+a+'="'+v+'" aria-pressed="'+on+'">'+t+'</button>';};
  var seg=function(a,cur,L,lb){return '<div class="seg" role="group" aria-label="'+lb+'">'+L.map(function(x){return '<button type="button" data-'+a+'="'+x[0]+'" aria-pressed="'+(cur===x[0])+'">'+x[1]+'</button>';}).join("")+'</div>';};
  var h='<section class="tmf"><h4>¿Qué es?</h4>'+seg("tmt",F.t,[["m","Medicamento"],["s","Suplemento"]],"Qué es")+
    '<input type="text" id="tmn" maxlength="40" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Escribe el nombre" aria-label="Nombre" value="'+esc(F.n)+'"></section>'+
    '<section class="tmf"><h4>¿Cuándo?</h4><div class="chips" role="group" aria-label="Cuándo">'+TMC.map(function(x){return chip("tmc",x[0],F.c===x[0],x[1]);}).join("")+'</div>'+
    (F.c==="hora"?'<label class="tmh"><span>Hora</span><input type="time" id="tmh" value="'+esc(F.h)+'"></label>':'')+
    (F.c==="ent"?'<p class="small muted">Al terminar. Si ese día no entrenas, con el desayuno.</p>':'')+'</section>'+
    '<section class="tmf"><h4>¿Qué días?</h4>'+seg("tmdm",F.dm,[["d","Diario"],["u","Unos días"],["c","Cada tantos"]],"Qué días")+
    (F.dm==="u"?'<div class="chips" role="group" aria-label="Días">'+TMDK.map(function(k){return chip("tmd",k,F.d.indexOf(k)>=0,DAYS[KEYS.indexOf(k)].n.slice(0,3));}).join("")+'</div>':'')+
    (F.dm==="c"?'<div class="tmcd"><label class="tmh"><span>Cada cuántos días</span><input type="number" inputmode="numeric" min="2" max="90" step="1" id="tmcd" value="'+esc(String(F.cd))+'"></label><label class="tmh"><span>La primera</span><input type="date" id="tmi" value="'+esc(F.i)+'"></label></div>':'')+'</section>';
  if(PWA)h+='<button type="button" class="avcat" data-tmav="1" aria-pressed="'+!!F.av+'"><span class="sw" aria-hidden="true"><i></i></span><span><b>Avisarme</b><small>El aviso dice «Tienes una toma», sin el nombre</small></span></button>'+
    (F.av&&!avOn()?'<p class="small muted">Para que te lleguen, activa los avisos en Más › Avisos.</p>':'');
  h+='<div id="tmcr">'+tmCrHTML(F)+'</div><p class="small bverr" id="tmerr" role="alert"></p>';
  return h+'<div class="gbtns"><button type="button" class="btn pri" data-tma="ok">Guardar</button><button type="button" class="btn ghost" data-tma="no">Cancelar</button></div>';}
function tmCrHTML(F){return tmEsCre(F.n)&&tmCuidado()?'<p class="note">Con una enfermedad, en embarazo o lactancia, pregúntale a tu médico antes de tomar creatina.</p>':'';}
/* formulario → toma, o el texto de lo que falta */
function tmLee(F){var nm=tmTxt(F.n),o={t:F.t,n:nm.charAt(0).toUpperCase()+nm.slice(1),c:F.c,av:F.av?1:0};if(!o.n)return "Escribe el nombre.";
  if(F.c==="hora"){if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(F.h||""))return "Elige la hora.";o.h=F.h;}
  if(F.dm==="u"){if(!F.d.length)return "Elige al menos un día.";if(F.d.length<7)o.d=F.d.slice();}
  if(F.id&&F.dm!=="c"){if(F.i0)o.i=F.i0;}else o.i=F.i;
  if(F.dm==="c"){var n=+F.cd;if(!(n>=2&&n<=90&&n===Math.floor(n)))return "Pon cada cuántos días, de 2 a 90.";if(!/^\d{4}-\d\d-\d\d$/.test(F.i||""))return "Elige el día de la primera.";o.cd=n;}
  if(F.f)o.f=F.f;return o;}
function tmGuarda(){var F=TMZ.F,o=tmLee(F),er=$("tmerr"),L=tmTodas();
  if(typeof o==="string"){if(er)er.textContent=o;return;}
  var id=F.id;
  if(!id){if(L.filter(tmActiva).length>=12){er.textContent="Puedes tener hasta 12 a la vez. Termina una para agregar otra.";return;}
    if(L.some(function(t){return tmActiva(t)&&t.n.toLowerCase()===o.n.toLowerCase()&&t.c===o.c&&(t.h||"")===(o.h||"");})){er.textContent="Ya la tienes en tu lista.";return;}
    /* la creatina va a su lugar de siempre: renglón en Tu día, racha y medalla */
    var cr=(tmDoc().e||{}).cre;if(tmEsCre(o.n)&&!L.some(function(t){return t.id==="cre"&&tmActiva(t);})){id="cre";if(cr&&cr.i&&cr.i<o.i&&!o.cd)o.i=cr.i;}
    else id="t"+Date.now().toString(36)+Math.floor(Math.random()*36).toString(36);}
  tmPon(id,o);TMZ.F=null;tmPinta("[data-close]");renderAll();toast(F.id?"Cambios guardados":"Agregada. La marcas en Hoy");}
if(typeof document!=="undefined"&&document.getElementById("lb"))(function(){
  $("med").addEventListener("click",function(e){var b=e.target.closest("[data-tm]");if(b)tmMarca(b.dataset.tm);});
  var lb=$("lb");
  lb.addEventListener("click",function(e){if($("lb").hidden){TMZ=null;return;}if(!TMZ)return;var b=e.target.closest("button");if(!b)return;var D=b.dataset,F=TMZ.F;
    if(F){
      if(D.tmt){F.t=D.tmt;tmPinta('[data-tmt="'+D.tmt+'"]');return;}
      if(D.tmc){F.c=D.tmc;tmPinta('[data-tmc="'+D.tmc+'"]');return;}
      if(D.tmdm){F.dm=D.tmdm;tmPinta('[data-tmdm="'+D.tmdm+'"]');return;}
      if(D.tmd){var i=F.d.indexOf(D.tmd);if(i<0)F.d.push(D.tmd);else F.d.splice(i,1);tmPinta('[data-tmd="'+D.tmd+'"]');return;}
      if(D.tmav){F.av=F.av?0:1;tmPinta("[data-tmav]");return;}}
    if(!D.tma)return;
    var t=D.id?tmTodas().filter(function(x){return x.id===D.id;})[0]:null;
    if(D.tma==="ok")tmGuarda();
    else if(D.tma==="no"){if(tmTodas().length){TMZ.F=null;tmPinta("[data-close]");}else closeLB();}
    else if(D.tma==="nueva"){TMZ.F=tmNueva();TMZ.arm="";tmPinta("[data-close]");}
    else if(!t)return;
    else if(D.tma==="ed"){TMZ.F=tmEdita(t);tmPinta("[data-close]");}
    else if(D.tma==="fin"){var h=iso(TODAY),a=iso(addD(TODAY,-1));t.f=tmHecha(TODAY,t)?h:a;
      if(t.f===h){tmPon(t.id,t);toast("Desde mañana ya no sale");}else{tmPon(t.id,t);toast("Terminada. Lo marcado se queda");}tmPinta("[data-close]");renderAll();}
    else if(D.tma==="otra"){delete t.f;tmPon(t.id,t);tmPinta("[data-close]");renderAll();toast("De vuelta en tu lista");}
    else if(D.tma==="borra"){if(TMZ.arm!==t.id){TMZ.arm=t.id;tmPinta('[data-tma="borra"][data-id="'+t.id+'"]');return;}
      TMZ.arm="";tmPon(t.id,{del:1});tmPinta("[data-close]");renderAll();toast("Borrada");}});
  lb.addEventListener("input",function(e){if(!TMZ||!TMZ.F)return;var F=TMZ.F,v=e.target.value;
    switch(e.target.id){case "tmn":F.n=v;$("tmcr").innerHTML=tmCrHTML(F);break;case "tmh":F.h=v;break;case "tmcd":F.cd=v;break;case "tmi":F.i=v;break;}});
})();
if(typeof module!=="undefined")module.exports={tmSan:tmSan,tmSanDia:tmSanDia,tmJunta:tmJunta,tmToca:tmToca,tmEsCre:tmEsCre,tmTxt:tmTxt,tmLee:tmLee};
