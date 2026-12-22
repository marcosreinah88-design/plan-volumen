/* ===== Pausar mi plan (aprobado por Marcos el 22 dic 2026, "Todo, por partes"): lo que PAUSAS del perfil hacía a mano, para todos.
   - Se abre en Más › Tu día › Pausar mi plan o con "Pausar" en la tarjeta del entreno (junto a De viaje).
   - cfg.pz = [{i,f,m}] desde, último día y motivo (exa, tra, des, enf, les, otr). Máx. 40, sin encimarse; pzSan() en sanDoc.
   - pzTodas() junta las del perfil (PAUSAS) y las propias; pzOf() manda la pausa sobre el viaje. Esos días no cuentan a favor ni en
     contra (racha, semanas, medallas, bloque) y se ven en el calendario y en las gráficas. Al volver, sugFor() baja el peso la
     primera vez si fueron más de 7 días (misma regla del plan anti-abandono).
   - En pausa Hoy no pone entreno ni deportes, y no salen avisos de entreno, deporte, comida, cocina, peso ni medidas. Siguen los de
     Mis tomas y el de dormir. Entreno y Comida se pueden usar y marcar igual.
   - "Ya volví" la cierra ayer (si empezó hoy, la quita). Se puede poner desde hasta 30 días atrás: a veces uno se acuerda tarde.
   - Enfermedad: volver sin fiebre ni malestar y poco a poco (Harvard Health, "How soon can I start exercising again after the flu?").
   - El motivo puede ser dato de salud: está en legal.js. No se manda a Amigos ni a la IA.
   - pzSan() y pzMot() las usa sanDoc() antes de que existan las variables de este archivo: no usarlas ahí. ===== */
function pzMot(k){var M={exa:"Exámenes",tra:"Trabajo",des:"Descanso",enf:"Enfermedad",les:"Lesión",otr:"Pausa"};return Object.prototype.hasOwnProperty.call(M,k)?M[k]:"";}
/* ordenadas y sin encimarse (la que empieza después se recorta); dos seguidas con el mismo motivo se juntan */
function pzSan(v){if(!Array.isArray(v))return null;var F=/^\d{4}-\d\d-\d\d$/,out=[];
  function sig(x){var d=new Date(Date.UTC(+x.slice(0,4),+x.slice(5,7)-1,+x.slice(8,10)+1));return d.toISOString().slice(0,10);}
  v.filter(function(r){return r&&typeof r==="object"&&typeof r.i==="string"&&typeof r.f==="string"&&F.test(r.i)&&F.test(r.f)&&!isNaN(Date.parse(r.i))&&!isNaN(Date.parse(r.f))&&r.i<=r.f;})
    .map(function(r){return {i:r.i,f:r.f,m:typeof r.m==="string"&&pzMot(r.m)?r.m:"otr"};})
    .sort(function(a,b){return a.i<b.i?-1:a.i>b.i?1:0;}).forEach(function(r){var p=out[out.length-1];
      if(p&&r.i<=p.f){if(r.f<=p.f)return;r.i=sig(p.f);}
      if(p&&p.m===r.m&&r.i===sig(p.f))p.f=r.f;else out.push(r);});
  return out.length?out.slice(-40):null;}
/* cerrar la de hoy: termina ayer; si empezó hoy, se va */
function pzCierra(L,hoy,ayer){return pzSan((L||[]).map(function(r){return hoy>=r.i&&hoy<=r.f?{i:r.i,f:ayer,m:r.m}:r;}));}
/* formulario → {i,f,m} o el texto de lo que falta. L = las demás pausas */
function pzLee(Z,hoy,L,mas){var F=/^\d{4}-\d\d-\d\d$/,f;
  if(!pzMot(Z.m))return "Elige el motivo.";
  if(!F.test(Z.i||""))return "Elige desde qué día.";
  if(Z.i<mas(hoy,-30))return "Puedes ponerla desde hace 30 días o menos.";
  if(Z.i>mas(hoy,180))return "Puedes ponerla con 6 meses de anticipación o menos.";
  f=Z.op==="otro"?Z.f:mas(Z.i,+Z.op-1);
  if(!F.test(f||""))return "Elige el último día.";
  if(f<Z.i)return "El último día va después del primero.";
  if(f>mas(Z.i,119))return "Una pausa dura 4 meses o menos.";
  if((L||[]).some(function(r){return Z.i<=r.f&&f>=r.i;}))return "Ya tienes una pausa en esas fechas.";
  return {i:Z.i,f:f,m:Z.m};}

/* ===== en la app ===== */
function pzGuard(){var C=typeof sget==="function"&&sget("cfg")||{};return Array.isArray(C.pz)?C.pz:[];}
function pzVe(r){return {i:r.i,f:r.f,t:pzMot(r.m)||"Pausa",mia:1};}
function pzMias(){return pzGuard().map(pzVe);}
function pzTodas(){return PAUSAS.concat(pzMias());}
function pzMia(d){var x=iso(d),L=pzGuard();for(var i=0;i<L.length;i++)if(x>=L[i].i&&x<=L[i].f)return pzVe(L[i]);return null;}
/* la de hoy o la que viene */
function pzActual(){var h=iso(TODAY);return pzGuard().filter(function(r){return r.f>=h;})[0]||null;}
function pzMasVal(){var r=pzActual();return r?(r.i>iso(TODAY)?"Desde el ":"Hasta el ")+fmtD(r.i>iso(TODAY)?r.i:r.f):"";}
function pzGuarda(L){var C=cp(sget("cfg")||{}),S=pzSan(L);if(S)C.pz=S;else delete C.pz;sput("cfg",C);}
/* tarjeta en Hoy */
function renderPz(){var c=$("pzc");if(!c)return;var p=pzMia(selDay),h=iso(TODAY);if(!p){c.hidden=true;c.innerHTML="";return;}
  var n=ddiff(fromIso(p.f),fromIso(p.i))+1,hoy=h>=p.i&&h<=p.f;
  c.innerHTML='<div class="pzh"><span class="pzi" aria-hidden="true"><i></i><i></i></span><div><b>Plan en pausa</b><span>'+esc(p.t==="Pausa"?"":p.t+" · ")+(n===1?'solo el '+fmtD(p.i):fmtD(p.i)+' al '+fmtD(p.f))+'</span></div></div>'+
    '<p class="small muted">Este día no cuenta en contra. Tu racha sigue donde la dejaste.</p>'+
    (p.f>=h?'<div class="gbtns">'+(hoy?'<button type="button" class="btn pri" data-pz="volvi">Ya volví</button>':'')+'<button type="button" class="btn ghost" data-pz="abrir">Cambiar</button></div>':'');
  c.hidden=false;}
/* hoja */
var PZZ=null,PZOP=[["3","3 días"],["7","1 semana"],["14","2 semanas"],["otro","Otro día"]];
function pzMas(x,n){return iso(addD(fromIso(x),n));}
function pzAbrir(){var r=pzActual();
  PZZ=r?{ed:r.i,m:r.m,i:r.i,op:"otro",f:r.f}:{ed:"",m:"",i:iso(ddiff(selDay,TODAY)>0?selDay:TODAY),op:"7",f:""};
  lbFrom=document.activeElement;pzPinta();$("lb").hidden=false;var x=$("lbbox").querySelector("[data-close]");if(x)x.focus();}
function pzPinta(foco){var Z=PZZ,box=$("lbbox"),sc=box.scrollTop,h=iso(TODAY),okI=/^\d{4}-\d\d-\d\d$/.test(Z.i),V=pzGuard().filter(function(r){return r.f<h;}).reverse();
  box.innerHTML='<div class="h"><h3 id="lbt">'+(Z.ed?"Tu pausa":"Pausar mi plan")+'</h3><button class="x" type="button" data-close aria-label="Cerrar">'+ic("x")+'</button></div>'+
    '<p class="small">Tu racha, tus semanas y tus medallas se quedan como están. No te llegan avisos de entreno ni de comida.</p>'+
    '<section class="tmf"><h4>¿Por qué?</h4><div class="chips" role="group" aria-label="Motivo">'+["exa","tra","des","enf","les","otr"].map(function(k){return '<button type="button" class="chip" data-pzm="'+k+'" aria-pressed="'+(Z.m===k)+'">'+(k==="otr"?"Otro":pzMot(k))+'</button>';}).join("")+'</div>'+
      (Z.m==="enf"?'<p class="small muted">Descansa. Vuelve cuando ya no tengas fiebre ni malestar, y empieza suave.</p>':Z.m==="les"?'<p class="small muted">Antes de volver, pregunta a tu médico o fisioterapeuta qué puedes hacer. En Más › Zonas que cuido cambias los ejercicios que cargan esa parte.</p>':'')+'</section>'+
    '<section class="tmf"><h4>¿Qué días?</h4><label class="tmh"><span>Desde</span><input type="date" id="pzi" value="'+esc(Z.i)+'" min="'+pzMas(h,-30)+'" max="'+pzMas(h,180)+'"></label>'+
      '<div class="vjops pzops" role="group" aria-label="Cuánto tiempo">'+PZOP.map(function(o){return '<button type="button" data-pzop="'+o[0]+'" aria-pressed="'+(Z.op===o[0])+'">'+o[1]+'<small>'+(o[0]!=="otro"&&okI?'hasta el '+vjFecha(pzMas(Z.i,+o[0]-1)):'')+'</small></button>';}).join("")+'</div>'+
      (Z.op==="otro"?'<label class="tmh"><span>Último día</span><input type="date" id="pzf" value="'+esc(Z.f)+'"></label>':'')+
      '<p class="small muted">Si vuelves antes, toca «Ya volví» en Hoy.</p></section>'+
    '<p class="small bverr" id="pzerr" role="alert"></p>'+
    '<div class="gbtns"><button type="button" class="btn pri" data-pz="ok">'+(Z.ed?"Guardar":"Pausar")+'</button>'+(Z.ed?'<button type="button" class="btn ghost" data-pz="quita">Quitar pausa</button>':'')+'</div>'+
    (V.length?more("pzv","Pausas pasadas ("+V.length+")",'<ul class="tml">'+V.map(function(r){return '<li><div><b>'+pzMot(r.m)+'</b><small>'+fmtD(r.i)+' al '+fmtD(r.f)+'</small></div><div class="tmb"><button type="button" class="btn ghost sm" data-pzdel="'+r.i+'">'+(Z.arm===r.i?'¿Borrar? Toca otra vez':'Borrar')+'</button></div></li>';}).join("")+'</ul>'):'');
  box.scrollTop=sc;if(foco){var f=box.querySelector(foco);if(f)f.focus({preventScroll:true});}}
function pzPone(){var Z=PZZ,L=pzGuard().filter(function(r){return r.i!==Z.ed;}),r=pzLee(Z,iso(TODAY),L,pzMas);
  if(typeof r==="string"){$("pzerr").textContent=r;return;}
  pzGuarda(L.concat([r]));PZZ=null;closeLB();renderAll();toast(Z.ed?"Cambios guardados":r.i>iso(TODAY)?"Pausa lista desde el "+fmtD(r.i):r.f<iso(TODAY)?"Esos días ya no cuentan en contra":"Plan en pausa. Aquí te espera");}
function pzVolvi(){var L=pzGuard(),h=iso(TODAY),r=L.filter(function(x){return h>=x.i&&h<=x.f;})[0];if(!r)return;
  var n=ddiff(TODAY,fromIso(r.i));pzGuarda(pzCierra(L,h,pzMas(h,-1))||[]);PZZ=null;if(!$("lb").hidden)closeLB();renderAll();
  toast(n>7&&!NOGYM?"De vuelta. Tu primer entreno sale con menos peso":"De vuelta a tu plan");}
if(typeof document!=="undefined"&&document.getElementById("lb"))(function(){
  document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-pz]");if(!b)return;var a=b.dataset.pz;
    if(a==="abrir")pzAbrir();else if(a==="volvi")pzVolvi();else if(!PZZ)return;
    else if(a==="ok")pzPone();
    else if(a==="quita"){var ed=PZZ.ed;pzGuarda(pzGuard().filter(function(r){return r.i!==ed;}));PZZ=null;closeLB();renderAll();toast("Pausa quitada");}});
  var lb=$("lb");
  lb.addEventListener("click",function(e){if(lb.hidden){PZZ=null;return;}if(!PZZ)return;var b=e.target.closest("button");if(!b)return;var D=b.dataset;
    if(D.pzm){PZZ.m=D.pzm;pzPinta('[data-pzm="'+D.pzm+'"]');}
    else if(D.pzop){if(D.pzop==="otro"&&!PZZ.f&&PZZ.op!=="otro"&&PZZ.i)PZZ.f=pzMas(PZZ.i,+PZZ.op-1);PZZ.op=D.pzop;pzPinta('[data-pzop="'+D.pzop+'"]');}
    else if(D.pzdel){if(PZZ.arm!==D.pzdel){PZZ.arm=D.pzdel;pzPinta('[data-pzdel="'+D.pzdel+'"]');return;}
      pzGuarda(pzGuard().filter(function(r){return r.i!==D.pzdel;}));PZZ.arm="";pzPinta("[data-close]");renderAll();toast("Borrada");}});
  /* las fechas no se repintan al girar la rueda (en iPhone se trababa): solo se actualizan las etiquetas */
  lb.addEventListener("input",function(e){if(!PZZ)return;var v=e.target.value;
    if(e.target.id==="pzf")PZZ.f=v;
    else if(e.target.id==="pzi"){PZZ.i=v;lb.querySelectorAll("[data-pzop]").forEach(function(b){var o=b.dataset.pzop,s=b.querySelector("small");if(o!=="otro"&&s)s.textContent=v?"hasta el "+vjFecha(pzMas(v,+o-1)):"";});}});
})();
if(typeof module!=="undefined")module.exports={pzSan:pzSan,pzMot:pzMot,pzCierra:pzCierra,pzLee:pzLee};
