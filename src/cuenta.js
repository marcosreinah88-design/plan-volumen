/* ===== Cuenta con respaldo (pedido por Marcos el 24 dic 2026: "cuentas con respaldo", que nadie pierda su avance al cambiar de celular)
   Ajustes → Tus datos → "Tu cuenta". Opcional. Para perfiles de la bienvenida (PF.BV) y para quien toca "Ya uso la app" en un equipo
   nuevo. Marcos sigue con su sincronización de GitHub: con ghOn() la cuenta no aparece (no se mezclan dos sincronizaciones).
   - Usuario inventado + contraseña. Sin correo, nombre ni teléfono: así la nube no sabe de quién es cada respaldo.
   - Todo se cifra AQUÍ antes de subir. contraseña → PBKDF2 (600 000 vueltas) → HKDF → dos valores: "entrar" (lo que se manda para
     probar que eres tú; el servidor guarda su sha256) y "llave" (nunca sale). La llave del respaldo es al azar y viaja cifrada dos
     veces: con la contraseña y con la clave de recuperación (125 bits al azar). Cambiar la contraseña no cambia la llave del respaldo.
   - Sin contraseña y sin clave de recuperación el respaldo no se puede abrir: ni Marcos ni Supabase. La app lo dice antes de crear.
   - Qué lleva: los mismos documentos que el respaldo .json (DOCRE). Fotos no. Claves de GitHub/Gemini tampoco.
   - Se junta con mergeDocs, igual que GitHub. Número de versión (rev): si otro equipo subió antes, se baja, se junta y se sube.
   - Al ENTRAR en un equipo, el plan (perfil) y los ajustes (cfg) de la cuenta mandan sobre los del equipo: si alguien hizo la
     bienvenida otra vez en el celular nuevo, ese plan más nuevo borraría el suyo.
   - En el equipo: pvmct:s = {u usuario, k llave del respaldo, a valor de entrada, rev, h huella de lo último subido, t, lv, am}.
     Los registros ya están sin cifrar en el mismo lugar, así que guardarla aquí no abre nada nuevo. "Borrar mis datos" la quita.
   Servidor: supabase/sql/cuentas.sql (funciones cta_*). Prueba: tests/cuenta.test.js. ===== */
var CTK="pvmct:s",CT_IT=600000,CT_AB="0123456789ABCDEFGHJKMNPQRSTVWXYZ";
var CT={p:"",f:{},ver:false,busy:false,err:"",rec:"",recOk:false,run:0,again:0,at:0,timer:null,dl:0,fin:null};
var CTE={usuario:"El usuario lleva de 4 a 20 caracteres: letras sin acentos, números, punto o guion bajo.",ocupado:"Ese usuario ya existe. Prueba otro.",
  corta:"La contraseña necesita al menos 10 caracteres. Tres palabras sueltas funcionan bien.",facil:"Esa contraseña es muy fácil de adivinar. Prueba con tres palabras sueltas.",
  clave:"El usuario o la contraseña no coinciden.",claver:"El usuario o la clave de recuperación no coinciden.",espera:"Demasiados intentos. Espera una hora y prueba otra vez.",
  acepto:"Marca la casilla para seguir.",limite:"Ya creaste varias cuentas hoy desde este equipo. Prueba mañana.",lleno:"Ya no hay espacio para cuentas nuevas. Tus registros siguen en este equipo; guarda un respaldo en archivo.",
  ya:"Este equipo ya tiene una cuenta abierta.",grande:"Tu respaldo pasó del tamaño máximo. Guarda un respaldo en archivo y escríbenos.",datos:"Algo salió mal al preparar tu respaldo. Intenta otra vez.",
  sesion:"No se pudo abrir la sesión. Intenta más tarde.",captcha:"No se pudo comprobar que eres una persona. Revisa tu conexión e intenta otra vez.",
  falta:"Las cuentas todavía no están disponibles. Intenta más tarde.",red:"Sin conexión con el servidor. Lo que anotes se queda aquí y se sube después.",
  abrir:"No se pudo abrir tu respaldo: está dañado o es de otra versión. No se tocó nada.",viejo:"Este celular es muy viejo para abrir tu respaldo. Actualiza su sistema e intenta otra vez.",
  fuera:"La contraseña cambió desde otro equipo. Entra otra vez.",nada:"No encontramos un perfil de Amigos en tus otros equipos."};

/* ---------- cuentas puras (las usan las pruebas) ---------- */
function ctUs(v){return String(v||"").trim().toLowerCase();}
function ctUsOk(v){return /^[a-z0-9_.]{4,20}$/.test(v);}
function ctPw(v){return String(v||"").normalize("NFKC");}
/* "" = sirve; si no, la razón */
function ctPwMal(pw,us){if(pw.length<10)return "corta";var b=pw.toLowerCase();
  if(new Set(b).size<5||(us&&b.indexOf(us)>=0)||/^\d+$/.test(b)||/^(.{1,5})\1+$/.test(b)||/^(contrase|password|qwerty|abcdef|plandevolumen)/.test(b.replace(/[^a-z]/g,"")))return "facil";return "";}
function ctRecNorm(v){return String(v||"").toUpperCase().replace(/[^0-9A-Z]/g,"").replace(/O/g,"0").replace(/[IL]/g,"1");}
function ctRecOk(v){return v.length===25&&v.split("").every(function(c){return CT_AB.indexOf(c)>=0;});}
function ctRecNueva(){var b=crypto.getRandomValues(new Uint8Array(25)),s="";for(var i=0;i<25;i++)s+=CT_AB[b[i]&31];return s;}
function ctRecVer(v){return v.replace(/(.{5})(?=.)/g,"$1-");}
function ctB(s){return new TextEncoder().encode(s);}
/* de un secreto salen dos valores separados: a = lo que se manda para entrar, k = lo que cifra la llave del respaldo */
function ctDeriva(base,us,t){
  return crypto.subtle.importKey("raw",base,"HKDF",false,["deriveBits","deriveKey"]).then(function(h){
    var P=function(i){return {name:"HKDF",hash:"SHA-256",salt:ctB("plan-volumen/cuenta/v1/"+us),info:ctB(t+"/"+i)};};
    return Promise.all([crypto.subtle.deriveBits(P("entrar"),h,256),crypto.subtle.deriveKey(P("llave"),h,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])]);})
    .then(function(r){return {a:b64u(r[0]),k:r[1]};});}
function ctDePw(pw,us){return crypto.subtle.importKey("raw",ctB(pw),"PBKDF2",false,["deriveBits"]).then(function(b){
  return crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:ctB("plan-volumen/cuenta/v1/"+us),iterations:CT_IT},b,256);}).then(function(x){return ctDeriva(x,us,"c");});}
function ctDeRec(rec,us){return ctDeriva(ctB(rec),us,"r");}
function ctCifra(k,bytes,aad){var iv=crypto.getRandomValues(new Uint8Array(12));
  return crypto.subtle.encrypt({name:"AES-GCM",iv:iv,additionalData:ctB(aad)},k,bytes).then(function(c){return b64u(iv)+"."+b64u(c);});}
function ctAbre(k,txt,aad){var p=String(txt||"").split(".");if(p.length!==2)return Promise.reject(new Error("abrir"));
  return crypto.subtle.decrypt({name:"AES-GCM",iv:unb64u(p[0]),additionalData:ctB(aad)},k,unb64u(p[1])).then(function(b){return new Uint8Array(b);},function(){throw new Error("abrir");});}
function ctLlave(raw){return crypto.subtle.importKey("raw",raw,"AES-GCM",false,["encrypt","decrypt"]);}
function ctGz(bytes,abre){var C=abre?DecompressionStream:CompressionStream;return new Response(new Blob([bytes]).stream().pipeThrough(new C("gzip"))).arrayBuffer().then(function(b){return new Uint8Array(b);});}
/* sobre del respaldo: 1.<0|1 comprimido>.<iv>.<cifrado> */
function ctSella(raw,us,docs){var b=ctB(JSON.stringify({app:"plan-volumen",v:1,docs:docs})),z=typeof CompressionStream==="function";
  return Promise.all([ctLlave(raw),z?ctGz(b,false):b]).then(function(r){return ctCifra(r[0],r[1],"plan-volumen/cuenta/datos/"+us+"/"+(z?1:0));}).then(function(c){return "1."+(z?1:0)+"."+c;});}
function ctDestapa(raw,us,txt){var m=/^1\.([01])\.(.+)$/.exec(txt||"");if(!m)return Promise.reject(new Error("abrir"));
  if(m[1]==="1"&&typeof DecompressionStream!=="function")return Promise.reject(new Error("viejo"));
  return ctLlave(raw).then(function(k){return ctAbre(k,m[2],"plan-volumen/cuenta/datos/"+us+"/"+m[1]);}).then(function(b){return m[1]==="1"?ctGz(b,true):b;}).then(function(b){
    var D;try{D=JSON.parse(new TextDecoder().decode(b));}catch(e){throw new Error("abrir");}
    if(!D||D.app!=="plan-volumen"||!D.docs||typeof D.docs!=="object")throw new Error("abrir");return D.docs;});}
/* texto igual para datos iguales, sin importar el orden de las claves: si no, dos equipos con lo mismo se la pasarían subiendo */
function ctTx(v){if(v&&typeof v==="object"){if(Array.isArray(v))return "["+v.map(ctTx).join(",")+"]";
  return "{"+Object.keys(v).sort().filter(function(k){return v[k]!==undefined;}).map(function(k){return JSON.stringify(k)+":"+ctTx(v[k]);}).join(",")+"}";}
  return JSON.stringify(v===undefined?null:v);}
function ctHuella(docs){return crypto.subtle.digest("SHA-256",ctB(ctTx(docs))).then(b64u);}
/* junta la nube con el equipo. entra = primera vez en este equipo: perfil y cfg de la cuenta mandan.
   Regresa {out: todo junto, cambio: [claves que cambian en el equipo], sube: la nube no tiene todo} */
function ctJunta(loc,rem,entra,junta){var out={},cambio=[],sube=false,ks={};
  Object.keys(loc).concat(Object.keys(rem)).forEach(function(k){ks[k]=1;});
  Object.keys(ks).forEach(function(k){if(!DOCRE.test(k))return;var l=loc[k]||null,r=rem[k]||null,m=junta(k,entra&&r&&/^(perfil|cfg)$/.test(k)?null:l,r);if(!m)return;out[k]=m;
    var s=ctTx(m);if(!l||s!==ctTx(l))cambio.push(k);if(!r||s!==ctTx(r))sube=true;});
  return {out:out,cambio:cambio,sube:sube};}

/* ---------- este equipo ---------- */
function ctGet(){try{var s=JSON.parse(localStorage.getItem(CTK)||"null");return s&&typeof s.u==="string"&&ctUsOk(s.u)&&typeof s.k==="string"&&typeof s.a==="string"?s:null;}catch(e){return null;}}
function ctSet(s){try{if(s)localStorage.setItem(CTK,JSON.stringify(s));else localStorage.removeItem(CTK);}catch(e){}}
function ctPon(o){var s=ctGet();if(!s)return;Object.keys(o).forEach(function(k){s[k]=o[k];});ctSet(s);}
function ctGate(){return typeof bvGateOn==="function"&&bvGateOn();}
function ctPuede(){return !!(CTA_ON&&PWA&&NUBE.url&&NUBE.pub&&typeof niaToken==="function"&&!ghOn()&&window.crypto&&crypto.subtle&&(PF.BV||ctGate()));}
function ctOn(){return ctPuede()&&!!ctGet();}

/* ---------- nube ---------- */
function ctRpc(fn,body,otra){
  return amgTok(!!otra).then(function(a){return niaPost(NUBE.url+"/rest/v1/rpc/"+fn,{"authorization":"Bearer "+a,"apikey":NUBE.pub,"content-type":"application/json"},body||{},60000);},
      function(e){var m=e&&e.message;throw new Error(m==="sesion"||m==="captcha"?m:"red");})
    .then(function(x){if(x.st===401&&!otra)return ctRpc(fn,body,true);
      if(x.st===404)throw new Error("falta");
      if(x.st<200||x.st>=300)throw new Error("red");
      if(x.j&&x.j.e)throw new Error(String(x.j.e));return x.j;},
      function(e){var m=e&&e.message;throw new Error(CTE[m]?m:"red");});}
/* la sesión anónima de este equipo pudo vencer (30 días sin abrir): se vuelve a entrar con lo guardado, sin pedir la contraseña */
function ctRpcS(fn,body){return ctRpc(fn,body).catch(function(e){if(e.message!=="sin")throw e;var s=ctGet();if(!s||s.fuera)throw new Error("fuera");
  return ctRpc("cta_entrar",{p_usuario:s.u,p_clave:s.a,p_tipo:"c"}).then(function(){return ctRpc(fn,body);},function(e2){if(e2.message==="clave"){ctPon({fuera:1});throw new Error("fuera");}throw e2;});});}
function ctErr(e){var m=e&&e.message;return (CTE[m]||CTE.red)+(m==="captcha"&&typeof TS_ERR!=="undefined"&&TS_ERR?" (código "+TS_ERR+")":"");}

/* ---------- sincronizar ----------
   Se junta lo guardado (allDocs), no S.cache: ahí hay días en blanco que se crean solo por verlos. */
function ctSoon(){if(!ctOn())return;clearTimeout(CT.timer);CT.timer=setTimeout(function(){ctSync();},Math.max(10000,60000-(Date.now()-CT.at)));}
/* o.entra: primera bajada al entrar; o.man: la pidió la persona. Regresa promesa (true si se guardó bien) */
function ctSync(o){o=o||{};var en=ctGet();if(en&&en.en)o.entra=1;   /* si la primera bajada falló, la siguiente sigue siendo la primera */
  if(!ctOn()||(!o.entra&&!lgVigente())||(ctGet().fuera&&!o.entra))return Promise.resolve(false);
  if(CT.run&&Date.now()-CT.run<120000){CT.again=1;return Promise.resolve(false);}
  var yo=CT.run=Date.now(),vuelta=0;clearTimeout(CT.timer);
  function una(){var s=ctGet();if(!s)throw new Error("fuera");var raw=unb64u(s.k);
    return ctRpcS("cta_bajar",{p_rev:o.entra?-1:+s.rev||0}).then(function(j){
      var rev=+j.rev||0;ctPon({am:j.amg?1:0});
      return (typeof j.datos==="string"?ctDestapa(raw,s.u,j.datos):Promise.resolve(null)).then(function(rem){
        if(yo!==CT.run)return false;
        var J=ctJunta(allDocs(),rem||{},!!o.entra,mergeDocs);
        if(rem&&J.cambio.length){J.cambio.forEach(function(k){S.cache[k]=J.out[k];lsSet(k,J.out[k]);});CT.cam=1;}
        ctPon({rev:rev,en:0});
        return ctHuella(J.out).then(function(h){
          if(!Object.keys(J.out).length||(rem?!J.sube:s.h===h&&rev>0)){ctPon({h:h,t:Date.now()});return true;}
          return ctSella(raw,s.u,J.out).then(function(txt){if(yo!==CT.run)return false;CT.at=Date.now();return ctRpcS("cta_subir",{p_rev:rev,p_datos:txt});}).then(function(r){
            if(!r)return false;ctPon({rev:+r.rev,h:h,t:Date.now()});return true;},
            function(e){if(e.message==="cambio"&&vuelta++<3)return una();throw e;});});});});}
  return Promise.resolve().then(una).then(function(ok){
    var s=ctGet();if(ok&&s&&s.lv!==LEGAL_V&&lgVigente())ctRpcS("cta_acepta",{p_acepta:LEGAL_V}).then(function(){ctPon({lv:LEGAL_V});}).catch(function(){});
    ctFin(yo,"");if(o.man)toast(ok?"Respaldo al día":"Todavía no termina. Intenta en un momento.");return ok;},
    function(e){ctFin(yo,ctErr(e));if(o.man)toast(ctErr(e));return false;});}
function ctFin(yo,err){if(yo!==CT.run)return;CT.run=0;CT.serr=err;
  if(CT.cam){CT.cam=0;var a=document.activeElement;if(!(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)))renderAll();}
  if(!CT.p&&!CT.rec)ctPinta();
  if(CT.again){CT.again=0;ctSoon();}}

/* ---------- crear, entrar, cambiar contraseña ---------- */
/* llaves nuevas para una contraseña: {ver, ver_r, llave, llave_r, rec} */
function ctLlaves(raw,us,pw){var rec=ctRecNueva();return Promise.all([ctDePw(pw,us),ctDeRec(rec,us)]).then(function(d){
  return Promise.all([ctCifra(d[0].k,raw,"plan-volumen/cuenta/llave/"+us+"/c"),ctCifra(d[1].k,raw,"plan-volumen/cuenta/llave/"+us+"/r")]).then(function(w){
    return {p_ver:d[0].a,p_ver_r:d[1].a,p_llave:w[0],p_llave_r:w[1],rec:rec};});});}
function ctHaz(fn){if(CT.busy)return;CT.busy=true;CT.err="";ctPinta();
  fn().then(function(){CT.busy=false;ctPinta();},function(e){CT.busy=false;CT.err=ctErr(e);ctPinta();});}
function ctFalla(m){CT.err=CTE[m];ctPinta();}
function ctCrear(){var us=ctUs(CT.f.u),pw=ctPw(CT.f.p),mal;
  if(!ctUsOk(us))return ctFalla("usuario");if((mal=ctPwMal(pw,us)))return ctFalla(mal);if(!CT.f.ok)return ctFalla("acepto");
  ctHaz(function(){var raw=crypto.getRandomValues(new Uint8Array(32));return ctLlaves(raw,us,pw).then(function(L){
    return ctRpc("cta_crear",{p_usuario:us,p_ver:L.p_ver,p_ver_r:L.p_ver_r,p_llave:L.p_llave,p_llave_r:L.p_llave_r,p_acepta:LEGAL_V}).then(function(){
      ctSet({u:us,k:b64u(raw),a:L.p_ver,rev:0,h:"",t:0,lv:LEGAL_V,am:0});CT.f={};CT.p="";CT.rec=L.rec;CT.recOk=false;ctRecPend(L.rec);ghPersist();ctSync();});});});}
/* tipo "c" contraseña · "r" clave de recuperación (pide contraseña nueva y da otra clave) */
function ctEntrar(tipo){var us=ctUs(CT.f.u),pw=ctPw(CT.f.p),rec=ctRecNorm(CT.f.r),mal;
  if(!ctUsOk(us))return ctFalla("usuario");
  if(tipo==="r"){if(!ctRecOk(rec))return ctFalla("claver");if((mal=ctPwMal(pw,us)))return ctFalla(mal);}else if(!pw)return ctFalla("clave");
  ctHaz(function(){return (tipo==="r"?ctDeRec(rec,us):ctDePw(pw,us)).then(function(d){
    return ctRpc("cta_entrar",{p_usuario:us,p_clave:d.a,p_tipo:tipo}).then(function(j){return ctAbre(d.k,j.llave,"plan-volumen/cuenta/llave/"+us+"/"+tipo);},
      function(e){throw new Error(e.message==="clave"&&tipo==="r"?"claver":e.message);}).then(function(raw){
        var sigue=function(a){ctSet({u:us,k:b64u(raw),a:a,rev:-1,h:"",t:0,lv:"",am:0,en:1});CT.f={};CT.p="";ghPersist();return ctSync({entra:1}).then(function(ok){if(!ok)return;toast("Listo: tu avance ya está en este equipo");pfReload();});};
        if(tipo==="c")return sigue(d.a);
        return ctLlaves(raw,us,pw).then(function(L){return ctRpc("cta_clave",{p_usuario:us,p_clave:d.a,p_tipo:"r",p_ver:L.p_ver,p_ver_r:L.p_ver_r,p_llave:L.p_llave,p_llave_r:L.p_llave_r}).then(function(){
          /* la clave nueva se guarda hasta que la persona diga que ya la anotó: la app se recarga sola al llegar el plan */
          ctRecPend(L.rec);CT.rec=L.rec;CT.recOk=false;return sigue(L.p_ver);});});});});});}
function ctCambiar(){var s=ctGet(),pw=ctPw(CT.f.p),va=ctPw(CT.f.v),mal;if(!s)return;if(!va)return ctFalla("clave");if((mal=ctPwMal(pw,s.u)))return ctFalla(mal);
  ctHaz(function(){return ctDePw(va,s.u).then(function(d){return ctLlaves(unb64u(s.k),s.u,pw).then(function(L){
    return ctRpc("cta_clave",{p_usuario:s.u,p_clave:d.a,p_tipo:"c",p_ver:L.p_ver,p_ver_r:L.p_ver_r,p_llave:L.p_llave,p_llave_r:L.p_llave_r}).then(function(){
      ctPon({a:L.p_ver,fuera:0});CT.f={};CT.p="";CT.rec=L.rec;CT.recOk=false;ctRecPend(L.rec);});});});});}
/* clave de recuperación que todavía no confirman haber guardado (solo mientras tanto, solo en este equipo) */
function ctRecPend(v){try{if(v===undefined)return localStorage.getItem("pvmct:r")||"";if(v)localStorage.setItem("pvmct:r",v);else localStorage.removeItem("pvmct:r");}catch(e){}return "";}
function ctSalir(){ctHaz(function(){return ctSync().then(function(){return ctRpc("cta_salir",{});}).then(function(){ctRecPend("");ctSet(null);CT.p="";CT.serr="";toast("Sesión cerrada. Tus registros siguen en este equipo");});});}
function ctBorrar(){if(ctUs(CT.f.b)!=="borrar"){CT.err="Falta escribir BORRAR.";return ctPinta();}
  ctHaz(function(){return ctRpcS("cta_borrar",{}).then(function(){ctRecPend("");ctSet(null);CT.f={};CT.p="";CT.serr="";toast("Cuenta y respaldo borrados de la nube");});});}
function ctAmigos(){ctHaz(function(){return ctRpcS("cta_traer_amigos",{}).then(function(){ctPon({am:0});toast("Tus amigos ya están en este equipo");setTimeout(function(){location.reload();},1200);});});}
/* para "Borrar mis datos" (borrar.js): todo = borra también la cuenta; si no, solo cierra la sesión de este equipo */
function ctParaBorrar(todo){if(!ctGet()||!NUBE.url)return Promise.resolve();
  return todo?ctRpcS("cta_borrar",{}).then(function(){ctSet(null);}).catch(function(e){if(e.message==="fuera")throw new Error("cuenta-fuera");throw e;}):ctRpc("cta_salir",{});}

/* ---------- pantalla ---------- */
function ctIn(k,l,o){o=o||{};var pw=o.pw;return '<label class="bvf"><span>'+l+'</span><input id="ct-'+k+'" data-ctf="'+k+'" type="'+(pw&&!CT.ver?'password':'text')+'" value="'+esc(CT.f[k]||"")+'" autocomplete="'+(o.ac||'off')+'" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="128"'+(o.ph?' placeholder="'+o.ph+'"':'')+'></label>';}
function ctOjo(){return '<label class="small ctojo"><input type="checkbox" data-ctver="1"'+(CT.ver?' checked':'')+'> <span>Mostrar lo que escribo</span></label>';}
function ctBts(k,t){return (CT.err?'<p class="note" role="alert">'+esc(CT.err)+'</p>':'')+'<div class="gbtns"><button type="submit" class="btn pri"'+(CT.busy?' disabled':'')+'>'+(CT.busy?'Un momento…':t)+'</button><button type="button" class="btn ghost" data-ct="no"'+(CT.busy?' disabled':'')+'>Cancelar</button></div>';}
function ctForm(k,h){return '<form class="ctf" data-ctform="'+k+'">'+h+'</form>';}
function ctHTML(){if(!ctPuede())return "";
  return '<div id="ctcard">'+ctCard()+'</div>';}
function ctCard(){var s=ctGet(),h="",st="";
  if(!CT.rec&&ctRecPend())CT.rec=ctRecPend();
  if(CT.rec){st="Falta un paso";
    h='<p><b>Guarda tu clave de recuperación.</b></p><p class="small">Es la única forma de entrar si olvidas tu contraseña. Nosotros no la tenemos y no podemos dártela después.</p>'+
      '<p class="ctrec" id="ctrec">'+ctRecVer(CT.rec)+'</p><div class="gbtns"><button type="button" class="btn ghost sm" data-ct="copia">Copiar</button><button type="button" class="btn ghost sm" data-ct="baja">Guardar en archivo</button></div>'+
      '<label class="bvc"><input type="checkbox" data-ctrec="1"'+(CT.recOk?' checked':'')+'> <span>Ya la guardé en un lugar que no es solo este celular.</span></label>'+
      '<div class="gbtns"><button type="button" class="btn pri" data-ct="recok"'+(CT.recOk?'':' disabled')+'>Listo</button></div>';}
  else if(CT.p==="crear"){st="Nueva";
    h=ctForm("crear",'<p class="small muted">Inventa un usuario que no diga quién eres. No pedimos correo ni nombre.</p>'+ctIn("u","Usuario",{ac:"username"})+ctIn("p","Contraseña (10 caracteres o más)",{pw:1,ac:"new-password"})+ctOjo()+
      '<p class="note">Si pierdes tu contraseña y tu clave de recuperación, nadie puede abrir tu respaldo, tampoco nosotros.</p>'+
      '<label class="bvc"><input type="checkbox" data-ctok="1"'+(CT.f.ok?' checked':'')+'> <span>Doy mi <b>consentimiento expreso</b> para guardar en la nube (Supabase, EE. UU.) una copia cifrada de mis registros, que incluye mis datos de salud, como dice el <button type="button" class="lgl" data-lg="p">Aviso de privacidad</button>.</span></label>'+ctBts("crear","Crear cuenta"));}
  else if(CT.p==="entrar"){st="Entrar";
    h=ctForm("entrar",ctIn("u","Usuario",{ac:"username"})+ctIn("p","Contraseña",{pw:1,ac:"current-password"})+ctOjo()+(PF.BV?'<p class="small muted">Tus registros de este equipo se juntan con los de tu cuenta. El plan que queda es el de tu cuenta.</p>':'<p class="small muted">Al entrar se baja tu respaldo cifrado. Lee el <button type="button" class="lgl" data-lg="p">Aviso de privacidad</button>.</p>')+ctBts("entrar","Entrar")+
      '<button type="button" class="lgl small" data-ct="olvide">Olvidé mi contraseña</button>');}
  else if(CT.p==="olvide"){st="Recuperar";
    h=ctForm("olvide",'<p class="small muted">Usa la clave de recuperación que guardaste al crear tu cuenta. Te daremos una nueva.</p>'+ctIn("u","Usuario",{ac:"username"})+ctIn("r","Clave de recuperación",{ph:"XXXXX-XXXXX-XXXXX-XXXXX-XXXXX"})+ctIn("p","Contraseña nueva (10 caracteres o más)",{pw:1,ac:"new-password"})+ctOjo()+ctBts("olvide","Entrar y cambiar contraseña"));}
  else if(s&&CT.p==="clave"){st=esc(s.u);
    h=ctForm("clave",'<input type="text" value="'+esc(s.u)+'" autocomplete="username" readonly hidden>'+ctIn("v","Contraseña de ahora",{pw:1,ac:"current-password"})+ctIn("p","Contraseña nueva (10 caracteres o más)",{pw:1,ac:"new-password"})+ctOjo()+'<p class="small muted">Se cierra la sesión en tus otros equipos y te damos otra clave de recuperación.</p>'+ctBts("clave","Cambiar"));}
  else if(s&&CT.p==="borrar"){st=esc(s.u);
    h=ctForm("borrar",'<p class="small">Se borran tu cuenta y tu respaldo de la nube. No se puede deshacer. Tus registros de este equipo se quedan.</p>'+ctIn("b","Escribe BORRAR para confirmar")+ctBts("borrar","Borrar cuenta"));}
  else if(s){st=s.fuera?"Sin conectar":"Conectada";var d=s.t?new Date(s.t):null;
    h=s.fuera?'<p class="note">'+CTE.fuera+'</p><div class="gbtns"><button type="button" class="btn pri" data-ct="entrar">Entrar</button><button type="button" class="btn ghost" data-ct="quita">Quitar de este equipo</button></div>':
      '<p>Usuario: <b>'+esc(s.u)+'</b></p>'+(CT.serr?'<p class="note">'+esc(CT.serr)+'</p>':'<p class="small" style="color:var(--ok)">'+(d?'Último respaldo: '+d.getDate()+' '+MES3[d.getMonth()]+', '+pad(d.getHours())+':'+pad(d.getMinutes()):'Guardando tu primer respaldo…')+'</p>')+
      (s.am?'<div class="ctamg"><p class="small">Tu perfil de Amigos está en tu otro equipo.</p><button type="button" class="btn pri sm" data-ct="amigos"'+(CT.busy?' disabled':'')+'>Traer Amigos a este equipo</button></div>':'')+
      '<p class="small muted">Se guarda solo y cifrado. Las fotos no se incluyen.</p>'+(CT.err?'<p class="note" role="alert">'+esc(CT.err)+'</p>':'')+
      '<div class="gbtns"><button type="button" class="btn ghost" data-ct="ya"'+(CT.busy?' disabled':'')+'>Guardar ahora</button><button type="button" class="btn ghost" data-ct="salir"'+(CT.busy?' disabled':'')+'>Cerrar sesión</button></div>'+
      more("ctmas","Contraseña y borrar cuenta",'<div class="gbtns"><button type="button" class="btn ghost sm" data-ct="clave">Cambiar contraseña</button><button type="button" class="btn ghost sm" data-ct="borrar">Borrar cuenta</button></div>');}
  else{var g=ctGate();h='<p class="small muted">'+(g?'Entra y tu plan, tus registros y tus récords aparecen aquí.':'Si cambias o pierdes tu celular, entras con tu usuario y sigues donde te quedaste. Es gratis y opcional.')+'</p>'+
      '<div class="gbtns">'+(g?'':'<button type="button" class="btn pri" data-ct="crear">Crear cuenta</button>')+'<button type="button" class="btn '+(g?'pri':'ghost')+'" data-ct="entrar">'+(g?'Entrar a mi cuenta':'Ya tengo cuenta')+'</button></div>'+
      more("ctq","Qué se guarda y quién lo ve",'<p class="small muted">Tu plan, registros, pesos, medidas y ajustes, sin fotos. Se cifran en tu celular antes de subir: sin tu contraseña o tu clave de recuperación nadie los puede leer, tampoco nosotros.</p>');}
  return ajRow("Tu cuenta",st,h);}
function ctPinta(){var c=$("ctcard");if(c)c.innerHTML=ctCard();}
/* Hoy: invitación a crear cuenta cuando ya hay avance que perder (5 días con registros), y Amigos por traer */
function ctIntroHTML(){if(!ctPuede()||ctGate())return "";var s=ctGet();
  if(s){if(ctRecPend())return ctAviso("Guarda tu clave de recuperación","Sin ella no podrás entrar si olvidas tu contraseña.","ver","Verla");
    return s.am?ctAviso("Tus amigos están en tu otro equipo","Tráelos para seguir viendo sus entrenos aquí.","amigos","Traer Amigos"):"";}
  try{if(localStorage.getItem("pvmui:ctno"))return "";}catch(e){return "";}
  if(Object.keys(allDocs()).filter(function(k){return k.indexOf("d-")===0;}).length<5)return "";
  return ctAviso("No pierdas tu avance","Crea una cuenta gratis y, si cambias de celular, sigues donde te quedaste.","ver","Crear cuenta",1);}
/* Amigos, pantalla de entrada: quien cambió de celular recupera su perfil en vez de hacer otro */
function ctAmgHTML(){var s=ctOn()?ctGet():null;return s&&s.am?'<div class="card ctamg">'+ctAviso("Ya tienes un perfil de Amigos","Está en tu otro equipo. Tráelo con tus amigos y publicaciones en vez de hacer uno nuevo.","amigos","Traer Amigos a este equipo")+'</div>':"";}
function ctAviso(t,p,k,b,no){return '<h3>'+t+'</h3><p class="small muted">'+p+'</p><div class="gbtns"><button type="button" class="btn pri sm" data-ct="'+k+'">'+b+'</button>'+(no?'<button type="button" class="btn ghost sm" data-ct="ahorano">Ahora no</button>':'')+'</div>';}
function ctBaja(){var t="Plan de Volumen\nUsuario: "+(ctGet()||{u:""}).u+"\nClave de recuperación: "+ctRecVer(CT.rec)+"\n\nCon esta clave y tu usuario puedes entrar si olvidas tu contraseña. No la compartas.\n",nm="plan-de-volumen-clave.txt";
  try{var f=new File([t],nm,{type:"text/plain"});if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(function(){});return;}}catch(e){}
  var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"text/plain"}));a.download=nm;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},2000);}
if(typeof document!=="undefined"){(function(){
  document.addEventListener("click",function(e){var b=e.target.closest("[data-ct]");if(!b||CT.busy)return;var k=b.dataset.ct;
    if(/^(crear|entrar|olvide|clave|borrar)$/.test(k)){var u=CT.f.u||(k==="entrar"&&ctGet()?ctGet().u:"");CT.f=u?{u:u}:{};CT.err="";CT.p=k;ctPinta();return;}
    if(k==="no"){CT.p="";CT.f={};CT.err="";CT.ver=false;ctPinta();}
    else if(k==="ver"){show("ajustes",{aj:"Tus datos"});var c=$("ctcard");if(c)c.scrollIntoView({block:"start"});}
    else if(k==="ahorano"){try{localStorage.setItem("pvmui:ctno","1");}catch(er){}renderIntro();}
    else if(k==="ya")ctSync({man:1});else if(k==="salir")ctSalir();else if(k==="amigos")ctAmigos();
    else if(k==="quita"){ctSet(null);CT.serr="";ctPinta();}
    else if(k==="copia"){if(navigator.clipboard)navigator.clipboard.writeText(ctRecVer(CT.rec)).then(function(){toast("Copiada. Pégala en Notas o en tu gestor de contraseñas");},function(){toast("No se pudo copiar. Anótala a mano");});}
    else if(k==="baja")ctBaja();
    else if(k==="recok"&&CT.recOk){CT.rec="";CT.recOk=false;ctRecPend("");ctPinta();}});
  document.addEventListener("submit",function(e){var f=e.target.closest("[data-ctform]");if(!f)return;e.preventDefault();var k=f.dataset.ctform;
    if(k==="crear")ctCrear();else if(k==="entrar")ctEntrar("c");else if(k==="olvide")ctEntrar("r");else if(k==="clave")ctCambiar();else if(k==="borrar")ctBorrar();});
  document.addEventListener("input",function(e){var k=e.target.dataset&&e.target.dataset.ctf;if(k)CT.f[k]=e.target.value;});
  document.addEventListener("change",function(e){var d=e.target.dataset;if(!d)return;if(d.ctver){CT.ver=e.target.checked;ctPinta();}else if(d.ctok)CT.f.ok=e.target.checked;else if(d.ctrec){CT.recOk=e.target.checked;ctPinta();}});
  document.addEventListener("visibilitychange",function(){if(!ctOn())return;ctSync();});
  window.addEventListener("online",function(){if(ctOn())ctSync();});
  setInterval(function(){if(!document.hidden&&ctOn())ctSync();},300000);
  setTimeout(function(){if(ctOn())ctSync();},1500);
})();}
if(typeof module!=="undefined")module.exports={ctUs:ctUs,ctUsOk:ctUsOk,ctPwMal:ctPwMal,ctRecNorm:ctRecNorm,ctRecOk:ctRecOk,ctRecNueva:ctRecNueva,ctRecVer:ctRecVer,ctJunta:ctJunta};
