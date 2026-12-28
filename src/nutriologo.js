/* ===== nutriólogo IA (fase 2 de la app pública, paso 8, 17 dic 2026)
   Solo para planes de la bienvenida (perfil con DIETA y BV), sin modo sin números, en la PWA y con NUBE configurada.
   Para Marcos (plan 2, sin DIETA) no aparece nada.
   - Comida → Números → "Revisión con IA": manda los 2 menús a la función "nutriologo" de Supabase
     (supabase/functions/nutriologo/index.ts). Esa función calcula los hechos, le pide a Gemini observaciones con fuente y
     tira las que rompan reglas (números, alimentos que no van, consejo médico, cambiar la meta). La IA no cambia el plan.
   - Qué se manda: objetivo, metas del día, menús (platillos, ingredientes y gramos) y alimentos que no van, sin decir si son
     alergia. Nada personal (ni nombre, edad, peso, estatura, salud ni respuestas de la bienvenida).
   - Sesión: usuario anónimo de Supabase, solo en este equipo (pvmia:s, no se sincroniza). Sirve para el límite diario.
   - Última revisión: pvmia:ult, solo en este equipo; se muestra mientras el plan sea el mismo (huella del envío).
   - Sin internet, sin cupo o con error: la app sigue igual y lo dice en una línea. ===== */
var NIA_F={
  morton2018:["Morton 2018, proteína y músculo (metaanálisis)","https://pubmed.ncbi.nlm.nih.gov/28698222/"],
  schoenfeld2018:["Schoenfeld y Aragon 2018, proteína por comida","https://doi.org/10.1186/s12970-018-0215-1"],
  helms2014:["Helms 2014, dieta al bajar grasa","https://jissn.biomedcentral.com/articles/10.1186/1550-2783-11-20"],
  iraki2019:["Iraki 2019, ritmo para ganar músculo","https://pubmed.ncbi.nlm.nih.gov/31247944/"],
  thomas2016:["Thomas 2016, nutrición y rendimiento (ACSM)","https://doi.org/10.1016/j.jand.2015.12.006"],
  kerksick2017:["Kerksick 2017, horario de nutrientes (ISSN)","https://doi.org/10.1186/s12970-017-0189-4"],
  reynolds2019:["Reynolds 2019, fibra y granos enteros (Lancet)","https://doi.org/10.1016/S0140-6736(18)31809-9"],
  oms2015:["OMS 2015, azúcares","https://www.who.int/publications/i/item/9789241549028"],
  oms2020:["OMS, alimentación sana","https://www.who.int/news-room/fact-sheets/detail/healthy-diet"]};
/* alimentos que no van, en palabras (el servidor los busca como palabra completa, con plural) */
var NIA_NO_AL={gluten:["gluten","trigo","avena","cebada","centeno","pan","pasta","tortilla de harina"],crustaceos:["crustáceo","camarón","jaiba","langosta"],
  huevo:["huevo"],pescado:["pescado","atún","salmón","sardina","tilapia"],cacahuate:["cacahuate","crema de cacahuate"],soya:["soya","soja"],
  leche:["leche","lácteo","yogur","queso","crema","mantequilla","suero de leche"],nueces:["nuez","almendra","pistache","avellana"],sulfitos:["sulfito","vino"]};
var NIA_NO_FU={res:["res","bistec","carne molida"],ave:["pollo","pavo"],pes:["pescado","atún","salmón","tilapia","camarón"],lac:["leche","lácteo","yogur","queso","crema"],leg:["frijol","lenteja","garbanzo","tofu"],cdo:["cerdo","lomo"],hue:["huevo"]};
/* huevo y cerdo (grupos nuevos del 17 dic 2026) viajan como "res": el servidor solo usa verdura, fruta, leguminosas y azúcar */
var NIA_G={hue:"res",cdo:"res"};
var NIA_C=["des","pre","com","cen"];

/* envío para la función (puro: lo usan las pruebas). D = genDieta() guardado en el perfil, r = respuestas de la bienvenida */
function niaPayload(D,r,BP){
  r=r||{};var no=[];
  function add(L){(L||[]).forEach(function(x){if(no.indexOf(x)<0)no.push(x);});}
  (Array.isArray(r.alergias)?r.alergias:[]).forEach(function(k){if(NIA_NO_AL.hasOwnProperty(k))add(NIA_NO_AL[k]);});
  (Array.isArray(r.fuera)?r.fuera:[]).forEach(function(k){if(NIA_NO_FU.hasOwnProperty(k))add(NIA_NO_FU[k]);
    /* 18 dic 2026: alimentos sueltos que no come o le dan alergia (ids de ALIM): su nombre sin lo de paréntesis */
    else if(BP&&BP.ALIM&&BP.ALIM.hasOwnProperty(k))add([BP.ALIM[k].n.replace(/\s*\(.*\)/,"").replace(/\s+\d.*$/,"").toLowerCase()]);});
  if(r.polvo===false)add(["proteína en polvo"]);
  var cuatro=D.menus.some(function(m){return !!m.pre;});
  function com(x){if(!x)return null;
    return {n:x.n,ing:x.ing.map(function(g){var A=BP.ALIM[g[0]];return [A?A.n:String(g[0]),g[1],A?(NIA_G[A.g]||A.g):"con",A?Math.round(A.k*g[1]/100):0];}),k:x.k,p:x.p,l:x.l,h:x.h};}
  return {v:1,obj:D.objetivo,meta:{k:D.kcal,p:D.p,l:D.l,h:D.h},comidas:cuatro?4:3,no:no,
    menus:D.menus.slice(0,2).map(function(m){var o={};NIA_C.forEach(function(c){if(c==="pre"&&!cuatro)return;o[c]=com(m[c]);});return o;})};}
function niaHuella(s){var h=5381;for(var i=0;i<s.length;i++)h=((h*33)^s.charCodeAt(i))>>>0;return h.toString(36)+"-"+s.length;}

function niaOn(){return !!(PWA&&NUBE.url&&NUBE.pub&&PF.BV&&PF.DIETA&&!PF.DIETA.mia&&Array.isArray(PF.DIETA.menus)&&PF.DIETA.menus.length&&!SN);}
var NIA={busy:false,err:""};
function niaEnvio(){return niaPayload(PF.DIETA,PF.BV&&PF.BV.r,{ALIM:ALIM});}
function niaUlt(){try{var u=JSON.parse(localStorage.getItem("pvmia:ult")||"null");
  return u&&typeof u.h==="string"&&u.res&&Array.isArray(u.res.puntos)&&Array.isArray(u.hechos)?u:null;}catch(e){return null;}}
function niaSes(){try{var s=JSON.parse(localStorage.getItem("pvmia:s")||"null");return s&&typeof s.a==="string"?s:null;}catch(e){return null;}}
function niaGuarda(j){if(!j||typeof j.access_token!=="string")throw new Error("sesion");
  try{localStorage.setItem("pvmia:s",JSON.stringify({a:j.access_token,r:typeof j.refresh_token==="string"?j.refresh_token:"",e:Date.now()+(+j.expires_in||3600)*1000}));}catch(e){}
  return j.access_token;}
function niaPost(url,headers,body,ms){
  var ac=typeof AbortController!=="undefined"?new AbortController():null,to=setTimeout(function(){if(ac)ac.abort();},ms||30000);
  return fetch(url,{method:"POST",headers:headers,body:JSON.stringify(body),credentials:"omit",referrerPolicy:"no-referrer",signal:ac?ac.signal:undefined})
    .then(function(r){clearTimeout(to);return r.json().catch(function(){return {};}).then(function(j){return {st:r.status,j:j};});},function(e){clearTimeout(to);throw e;});}
function niaAuth(path,body){return niaPost(NUBE.url+"/auth/v1/"+path,{"apikey":NUBE.pub,"content-type":"application/json"},body);}
/* CAPTCHA invisible (Cloudflare Turnstile, 18 dic 2026, Marcos eligió "Sí, ahora"): antes de crear un usuario anónimo NUEVO se pide
   un token a Turnstile y va en gotrue_meta_security.captcha_token (igual que supabase-js signInAnonymously). Supabase lo revisa con
   la Secret key, que vive solo en Supabase. Renovar la sesión no lo pide. El script de Cloudflare se carga solo en ese momento
   (no al abrir la app). Casi siempre no se ve nada; si Cloudflare duda, sale una casilla abajo. NUBE.ts vacío = sin CAPTCHA. */
var TS_P=null,TS_ERR=""; /* TS_ERR: código de error de Turnstile (p. ej. 110200 = dominio no autorizado), para que se vea en el aviso */
function tsCarga(){if(window.turnstile)return Promise.resolve();
  if(!TS_P)TS_P=new Promise(function(ok,ko){var s=document.createElement("script");
    s.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";s.async=true;
    s.addEventListener("load",function(){if(window.turnstile)ok();else{TS_P=null;ko(new Error("captcha"));}});
    s.addEventListener("error",function(){TS_P=null;TS_ERR="script";if(s.parentNode)s.parentNode.removeChild(s);ko(new Error("captcha"));});
    document.head.appendChild(s);});
  return TS_P;}
function tsToken(){if(!NUBE.ts)return Promise.resolve("");
  return tsCarga().then(function(){return new Promise(function(ok,ko){
    var d=document.createElement("div"),id=null,fin=false;d.className="tsbox";document.body.appendChild(d);
    function cierra(){fin=true;clearTimeout(to);try{if(id!==null&&id!==undefined)window.turnstile.remove(id);}catch(e){}if(d.parentNode)d.parentNode.removeChild(d);}
    function falla(c){if(!fin){TS_ERR=typeof c==="string"&&/^[0-9a-z-]{1,24}$/i.test(c)?c:(c===undefined?"tiempo":"x");cierra();ko(new Error("captcha"));}return true;}
    var to=setTimeout(falla,120000);
    try{id=window.turnstile.render(d,{sitekey:NUBE.ts,action:"sesion",appearance:"interaction-only",language:"es",
      callback:function(t){if(!fin){TS_ERR="";cierra();ok(String(t||""));}},"error-callback":falla,"timeout-callback":function(){return falla("tiempo");},"unsupported-callback":function(){return falla("navegador");}});}
    catch(e){falla("render");}});});}
function niaAlta(){return tsToken().then(function(t){
  return niaAuth("signup",t?{data:{},gotrue_meta_security:{captcha_token:t}}:{});}).then(function(x){if(x.st!==200)throw new Error("sesion");return niaGuarda(x.j);});}
/* token de la sesión anónima: el guardado si sirve, si no se renueva, si no se crea otro usuario anónimo (con CAPTCHA) */
/* varias llamadas a la vez comparten la misma renovación (o el mismo CAPTCHA): sin esto se crearían varios usuarios */
var NIA_T=null;
function niaToken(nuevo){var s=niaSes();
  if(!nuevo&&s&&s.e-60000>Date.now())return Promise.resolve(s.a);if(NIA_T)return NIA_T;
  var p=!nuevo&&s&&s.r?niaAuth("token?grant_type=refresh_token",{refresh_token:s.r}).then(function(x){return x.st===200?niaGuarda(x.j):null;}):Promise.resolve(null);
  function ya(){NIA_T=null;}NIA_T=p.then(function(a){return a||niaAlta();});NIA_T.then(ya,ya);return NIA_T;}
function niaPide(env,otra){
  return niaToken(otra).then(function(a){return niaPost(NUBE.url+"/functions/v1/nutriologo",{"authorization":"Bearer "+a,"apikey":NUBE.pub,"content-type":"application/json"},env,70000);})
    .then(function(x){if(x.st===401&&!otra)return niaPide(env,true);return x;});}
var NIA_ERR={limite:"Ya usaste tus revisiones de hoy. Mañana hay más.",cuota:"La IA ya no tiene cupo hoy. Tu plan sigue igual; intenta mañana.",
  ia:"La IA no contestó bien. Intenta más tarde.",red:"Sin conexión con el servidor. Intenta más tarde.",sesion:"No se pudo abrir la sesión. Intenta más tarde.",
  captcha:"No se pudo comprobar que eres una persona. Revisa tu conexión e intenta otra vez."};
function niaRevisar(){if(NIA.busy||!niaOn())return;
  var env=niaEnvio(),h=niaHuella(JSON.stringify(env));NIA.busy=true;NIA.err="";renderComida();
  niaPide(env,false).then(function(x){var j=x.j||{};
    if(x.st===200&&j.ok&&j.res&&Array.isArray(j.res.puntos)&&Array.isArray(j.hechos)){
      try{localStorage.setItem("pvmia:ult",JSON.stringify({h:h,f:iso(new Date()),res:j.res,hechos:j.hechos,quedan:+j.quedan||0}));}catch(e){}}
    else NIA.err=NIA_ERR[j.error]||NIA_ERR.ia;},
    function(e){var m=e&&e.message;NIA.err=m==="sesion"||m==="captcha"?NIA_ERR[m]:NIA_ERR.red;})
  .then(function(){NIA.busy=false;renderComida();});}

function niaHTML(){if(!niaOn())return "";
  var env=niaEnvio(),h=niaHuella(JSON.stringify(env)),u=niaUlt(),vale=u&&u.h===h;
  var o='<div class="card nia" style="display:grid;gap:10px"><div class="sec-h"><h3>Revisión con IA</h3><span class="r eyebrow">prueba</span></div>'+
    '<p class="small muted">Revisa tus menús contra estudios y te dice qué está bien y qué mejorar. No cambia tus números. No sustituye a un nutriólogo con cédula.</p>'+
    more("niaq","Qué se manda",'<p class="small muted">Tu objetivo, tus metas del día, tus 2 menús (platillos y gramos) y los alimentos que no van, sin decir por qué. Nada personal: ni nombre, edad, peso ni salud. La IA es Gemini de Google en su plan gratis: Google puede usar lo que se manda para mejorar sus productos.</p>');
  if(vale){var F={bien:["✓","var(--ok)"],mejora:["↑","var(--pri)"],alerta:["!","var(--warn)"]};
    if(u.res.resumen)o+='<p><b>'+esc(u.res.resumen)+'</b></p>';
    o+='<ul class="niap" style="list-style:none;margin:0;padding:0;display:grid;gap:8px">'+u.res.puntos.map(function(p){var f=F[p.tipo]||F.mejora,s=NIA_F[p.fuente];
      return '<li style="display:grid;grid-template-columns:1.4em 1fr;gap:6px"><b style="color:'+f[1]+'" aria-hidden="true">'+f[0]+'</b><span>'+esc(p.texto)+
        (s?' <a class="small muted" href="'+s[1]+'" target="_blank" rel="noopener noreferrer">'+esc(s[0])+'</a>':'')+'</span></li>';}).join("")+'</ul>';
    o+=more("niah","Lo que calculó la app",'<ul class="ajp">'+u.hechos.map(function(x){
      return '<li><span>Menú '+esc(x.menu)+'</span><b>'+fmt.format(+x.kcal||0)+' kcal ('+(x.difKcalPct>0?'+':'')+esc(x.difKcalPct)+' %) · '+esc(x.prot)+' g proteína · '+esc(x.frutaYVerduraG)+' g fruta y verdura</b></li>';}).join("")+'</ul>');
    o+='<p class="small muted">Revisado el '+esc(new Date(u.f+"T12:00").toLocaleDateString(lgLoc(),{day:"numeric",month:"short"}))+'.'+(u.quedan>0?' Te quedan '+u.quedan+' hoy.':'')+'</p>';}
  else if(u)o+='<p class="small muted">Tu plan cambió desde la última revisión.</p>';
  if(NIA.err)o+='<p class="small" role="status">'+esc(NIA.err)+'</p>';
  o+='<button type="button" class="btn'+(vale?' ghost':'')+' sm" data-nia="1"'+(NIA.busy?' disabled':'')+' style="justify-self:start">'+(NIA.busy?'Revisando… (hasta 1 min)':vale?'Revisar otra vez':'Revisar mi plan')+'</button></div>';
  return o;}
if(typeof document!=="undefined")(function(){var c=$("cmbody");if(c)c.addEventListener("click",function(e){if(e.target.closest("[data-nia]"))niaRevisar();});})();
if(typeof module!=="undefined")module.exports={niaPayload:niaPayload,niaHuella:niaHuella,NIA_F:NIA_F,NIA_NO_AL:NIA_NO_AL,NIA_NO_FU:NIA_NO_FU};
