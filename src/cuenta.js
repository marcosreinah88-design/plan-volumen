/* ===== Cuenta con respaldo (pedido por Marcos el 24 dic 2026: "cuentas con respaldo", que nadie pierda su avance al cambiar de celular)
   Obligatoria para usar la app desde el 28 dic 2026 (Marcos en tarjeta: "Obligatoria para todos"): ctDebe/ctExige la piden al abrir, después de los
   avisos, sin X ni Escape. Quien ya tenía plan o registros y no logra crearla por una falla de red entra esa vez con «Ahora no puedo».
   También en Ajustes → Tus datos → "Tu cuenta". Para perfiles de la bienvenida (PF.BV) y para quien toca "Ya uso la app" en un equipo
   nuevo. Marcos sigue con su sincronización de GitHub: con ghOn() la cuenta no aparece (no se mezclan dos sincronizaciones).
   - Formas de entrar (Marcos, 24 dic: que sea fácil y que él no pueda ver los datos): passkey (Face ID o huella, la recomendada),
     Google y Microsoft (CTA_ID en legal.js; Apple no, cobra) y usuario + contraseña. No hay clave de recuperación: "nadie la va a guardar".
     Se recupera como en otras apps: la passkey se sincroniza en el llavero de iCloud o de Google (no entre los dos), el celular guarda la
     contraseña, y con Google o Microsoft se entra desde cualquier equipo. Por eso se invita a tener dos formas (ctProtH).
   - Todo se cifra AQUÍ antes de subir, con una llave al azar (k). Esa llave viaja cifrada una vez por cada forma de entrar. De cada
     secreto salen con HKDF dos valores: "entrar" (se manda para probar que eres tú; el servidor guarda su sha256) y "llave" (nunca sale).
       c contraseña → PBKDF2 (600 000) · p passkey → extensión PRF de WebAuthn (32 bytes que solo da la passkey) · g Google y m Microsoft →
       32 bytes al azar que se guardan en la nube de la PERSONA (carpeta oculta de la app en su Drive, o carpeta de la app en su OneDrive).
   - Nadie más puede abrir el respaldo, ni Marcos ni Supabase, ni recuperarlo si se pierden todas. Marcos (24 dic): "quítame la capacidad
     de verlos". No agregar una forma que no cifre la llave, ni guardar el secreto de Google o Microsoft en nuestra nube.
   - Google y Microsoft se hablan directo desde el equipo, sin Supabase: solo se pide permiso para esa carpeta. No se pide correo, nombre
     ni foto. El permiso dura una hora y no se guarda.
   - Qué lleva: los mismos documentos que el respaldo .json (DOCRE). Fotos no. Claves de GitHub/Gemini tampoco.
   - Se junta con mergeDocs, igual que GitHub. Número de versión (rev): si otro equipo subió antes, se baja, se junta y se sube.
   - Al ENTRAR en un equipo, el plan (perfil) y los ajustes (cfg) de la cuenta mandan sobre los del equipo: si alguien hizo la
     bienvenida otra vez en el celular nuevo, ese plan más nuevo borraría el suyo.
   - En el equipo: pvmct:s = {u usuario, k llave del respaldo, a valor de entrada, at de qué forma (c p g m), f formas que tiene la cuenta, rev, h huella de lo último subido, t, lv, am}.
     Los registros ya están sin cifrar en el mismo lugar, así que guardarla aquí no abre nada nuevo. "Borrar mis datos" la quita.
   Servidor: supabase/sql/cuentas.sql (funciones cta_*). Prueba: tests/cuenta.test.js. ===== */
var CTK="pvmct:s",CT_IT=600000,CT_AB="0123456789ABCDEFGHJKMNPQRSTVWXYZ";
var CT={p:"",f:{},ver:false,busy:false,err:"",run:0,again:0,at:0,timer:null,dl:0,fin:null};
var CTE={usuario:"El usuario lleva de 4 a 20 caracteres: letras sin acentos, números, punto o guion bajo.",ocupado:"Ese usuario ya existe. Prueba otro.",
  corta:"La contraseña necesita al menos 10 caracteres. Tres palabras sueltas funcionan bien.",facil:"Esa contraseña es muy fácil de adivinar. Prueba con tres palabras sueltas.",
  clave:"El usuario o la contraseña no coinciden.",espera:"Demasiados intentos. Espera una hora y prueba otra vez.",
  acepto:"Marca la casilla para seguir.",limite:"Ya creaste varias cuentas hoy desde este equipo. Prueba mañana.",lleno:"Ya no hay espacio para cuentas nuevas. Tus registros siguen en este equipo; guarda un respaldo en archivo.",
  ya:"Este equipo ya tiene una cuenta abierta.",espacio:"La nube está llena por ahora. Tus registros siguen en este equipo; guarda un respaldo en archivo.",muchos:"Vas muy rápido. Espera unos segundos e intenta otra vez.",
  grande:"Tu respaldo pasó del tamaño máximo. Guarda un respaldo en archivo y escríbenos.",datos:"Algo salió mal al preparar tu respaldo. Intenta otra vez.",
  sesion:"No se pudo abrir la sesión. Intenta más tarde.",captcha:"No se pudo comprobar que eres una persona. Revisa tu conexión e intenta otra vez.",
  falta:"Las cuentas todavía no están disponibles. Intenta más tarde.",red:"Sin conexión con el servidor. Lo que anotes se queda aquí y se sube después.",
  abrir:"No se pudo abrir tu respaldo: está dañado o es de otra versión. No se tocó nada.",viejo:"Este celular es muy viejo para abrir tu respaldo. Actualiza su sistema e intenta otra vez.",
  fuera:"Cambió la forma de entrar desde otro equipo. Entra otra vez.",
  pkno:"Este equipo no puede proteger tu respaldo con Face ID o huella. Actualiza su sistema o usa una contraseña.",pkx:"No se completó. Toca el botón para intentarlo otra vez.",
  pkc:"Esa llave no abre ninguna cuenta. Prueba con otra forma de entrar.",ext:"No se completó. Intenta otra vez.",extno:"Todavía no hay una cuenta con ese acceso. Prueba con otro, o crea una cuenta nueva.",
  extp:"Falta el permiso para guardar tu llave en tu nube. Intenta otra vez y acéptalo.",extred:"No se pudo hablar con tu nube. Revisa tu conexión e intenta otra vez.",otro:"Ese acceso ya abre otra cuenta de Plan de Volumen. Usa uno distinto.",nada:"No encontramos un perfil de Amigos en tus otros equipos."};

/* ---------- cuentas puras (las usan las pruebas) ---------- */
function ctUs(v){return String(v||"").trim().toLowerCase();}
function ctUsOk(v){return /^[a-z0-9_.]{4,20}$/.test(v);}
function ctPw(v){return String(v||"").normalize("NFKC");}
/* "" = sirve; si no, la razón */
function ctPwMal(pw,us){if(pw.length<10)return "corta";var b=pw.toLowerCase();
  if(new Set(b).size<5||(us&&b.indexOf(us)>=0)||/^\d+$/.test(b)||/^(.{1,5})\1+$/.test(b)||/^(contrase|password|qwerty|abcdef|plandevolumen)/.test(b.replace(/[^a-z]/g,"")))return "facil";return "";}
function ctB(s){return new TextEncoder().encode(s);}
/* de un secreto salen dos valores separados: a = lo que se manda para entrar, k = lo que cifra la llave del respaldo */
function ctDeriva(base,us,t){
  return crypto.subtle.importKey("raw",base,"HKDF",false,["deriveBits","deriveKey"]).then(function(h){
    var P=function(i){return {name:"HKDF",hash:"SHA-256",salt:ctB("plan-volumen/cuenta/v1/"+us),info:ctB(t+"/"+i)};};
    return Promise.all([crypto.subtle.deriveBits(P("entrar"),h,256),crypto.subtle.deriveKey(P("llave"),h,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])]);})
    .then(function(r){return {a:b64u(r[0]),k:r[1]};});}
function ctDePw(pw,us){return crypto.subtle.importKey("raw",ctB(pw),"PBKDF2",false,["deriveBits"]).then(function(b){
  return crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:ctB("plan-volumen/cuenta/v1/"+us),iterations:CT_IT},b,256);}).then(function(x){return ctDeriva(x,us,"c");});}
function ctAAD(us,t){return "plan-volumen/cuenta/llave/"+us+"/"+t;}
/* una forma de entrar para el servidor: [valor de entrada, llave del respaldo cifrada] */
function ctForma(d,raw,us,t){return ctCifra(d.k,raw,ctAAD(us,t)).then(function(c){return [d.a,c];});}
function ctUsAzar(){var b=crypto.getRandomValues(new Uint8Array(16)),s="k";for(var i=0;i<16;i++)s+=CT_AB[b[i]&31];return s.toLowerCase();}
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
function ctExtL(){return typeof CTA_EXT!=="undefined"?CTA_EXT.filter(function(x){return CT_NB[x];}):[];}
function ctPuede(){return !!(CTA_ON&&PWA&&NUBE.url&&NUBE.pub&&typeof niaToken==="function"&&!ghOn()&&window.crypto&&crypto.subtle&&(PF.BV||ctGate()));}
function ctOn(){return ctPuede()&&!!ctGet();}
/* ¿hay que pedir la cuenta? Nunca con GitHub, en el artefacto, con CTA_ON=false ni para Marcos (sin PF.BV): ahí ctPuede() es false */
function ctDebe(){return !CT.luego&&ctPuede()&&!!PF.BV&&lgVigente()&&!ctGet();}
function ctExige(p){if(ctDebe()&&!ctLogOn()){CT.p=p||"crear";CT.f={};ctPinta();}}
/* ya tenía algo suyo en este equipo: no se le puede dejar fuera de sus datos si falla la red */
function ctTiene(){return !!(PF.RUT||PF.DIETA&&PF.DIETA.menus&&PF.DIETA.menus.length)||Object.keys(allDocs()).some(function(k){return /^(d-|weights$|tanita$|medidas$)/.test(k);});}
function ctSinRed(){return !navigator.onLine||CT.red;}

/* ---------- nube ---------- */
function ctRpc(fn,body,otra){
  return amgTok(!!otra).then(function(a){return niaPost(NUBE.url+"/rest/v1/rpc/"+fn,{"authorization":"Bearer "+a,"apikey":NUBE.pub,"content-type":"application/json"},body||{},60000);},
      function(e){var m=e&&e.message;throw new Error(m==="sesion"||m==="captcha"?m:"red");})
    .then(function(x){if(x.st===401&&!otra)return ctRpc(fn,body,true);
      if(x.st===404)throw new Error("falta");
      if(x.st<200||x.st>=300){var m=x.j&&x.j.message;throw new Error(m==="muchos"||m==="espacio"?m:"red");}   /* topes: supabase/sql/limites.sql */
      if(x.j&&x.j.e)throw new Error(String(x.j.e));return x.j;},
      function(e){var m=e&&e.message;throw new Error(CTE[m]?m:"red");});}
/* la sesión anónima de este equipo pudo vencer (30 días sin abrir): se vuelve a entrar con lo guardado, sin pedir la contraseña */
function ctRpcS(fn,body){return ctRpc(fn,body).catch(function(e){if(e.message!=="sin")throw e;var s=ctGet();if(!s||s.fuera)throw new Error("fuera");
  return ctRpc("cta_entrar",{p_usuario:s.u,p_clave:s.a,p_tipo:s.at||"c"}).then(function(){return ctRpc(fn,body);},function(e2){if(e2.message==="clave"){ctPon({fuera:1});throw new Error("fuera");}throw e2;});});}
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
      var rev=+j.rev||0;ctPon({am:j.amg?1:0,f:typeof j.f==="string"?j.f:""});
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
    function(e){if(e&&e.message==="muchos"){ctFin(yo,"");ctSoon();if(o.man)toast(CTE.muchos);return false;}   /* otro equipo acaba de subir: se intenta solo en un rato */
      ctFin(yo,ctErr(e));if(o.man)toast(ctErr(e));return false;});}
function ctFin(yo,err){if(yo!==CT.run)return;CT.run=0;CT.serr=err;
  if(CT.cam){CT.cam=0;var a=document.activeElement;if(!(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)))renderAll();}
  if(!CT.p)ctPinta();
  if(CT.again){CT.again=0;ctSoon();}}

/* ---------- passkey (Face ID, huella) ----------
   No hace falta revisar la firma en el servidor: el secreto PRF solo lo da la passkey con la cara, la huella o el código del equipo, y
   de él sale el valor de entrada. userHandle = el usuario de la cuenta, así no se escribe nada. */
var CT_PRF="plan-volumen/cuenta/passkey/v1";
function ctPkPuede(){return typeof PublicKeyCredential==="function"&&!!(navigator.credentials&&navigator.credentials.create);}
function ctPkRes(c){var r=c.getClientExtensionResults();r=r&&r.prf&&r.prf.results&&r.prf.results.first;return r?new Uint8Array(r):null;}
function ctPkErr(e){throw new Error(CTE[e&&e.message]?e.message:e&&e.name==="NotSupportedError"?"pkno":"pkx");}
function ctPkPide(id){var o={challenge:crypto.getRandomValues(new Uint8Array(32)),userVerification:"required",timeout:120000,extensions:{prf:{eval:{first:ctB(CT_PRF)}}}};
  if(id)o.allowCredentials=[{type:"public-key",id:id}];
  return navigator.credentials.get({publicKey:o}).then(function(c){var b=c&&ctPkRes(c);if(!b)throw new Error("pkno");
    return {b:b,us:c.response.userHandle?new TextDecoder().decode(c.response.userHandle):""};}).catch(ctPkErr);}
/* Se llama directo en el toque (Safari lo exige). Hay equipos que dan el secreto al crear y otros piden usarla otra vez. */
function ctPkCrea(us){var n="Mi respaldo · "+new Date().getDate()+" "+MES3[new Date().getMonth()];
  return navigator.credentials.create({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),rp:{name:"Plan de Volumen"},user:{id:ctB(us),name:n,displayName:n},
    pubKeyCredParams:[{type:"public-key",alg:-7},{type:"public-key",alg:-257}],authenticatorSelection:{authenticatorAttachment:"platform",residentKey:"required",requireResidentKey:true,userVerification:"required"},
    timeout:120000,extensions:{prf:{eval:{first:ctB(CT_PRF)}}}}}).then(function(c){return ctPkRes(c)||ctPkPide(c.rawId).then(function(x){return x.b;},function(e){
      /* no sirvió: que no quede una llave que no abre nada */
      try{if(PublicKeyCredential.signalUnknownCredential)PublicKeyCredential.signalUnknownCredential({rpId:location.hostname,credentialId:b64u(c.rawId)}).catch(function(){});}catch(x){}
      throw e;});}).catch(ctPkErr).then(function(b){return ctDeriva(b,us,"p");});}

/* ---------- crear, entrar, cambiar ---------- */
function ctHaz(fn){if(CT.busy)return;CT.busy=true;CT.err="";var p=fn();ctPinta();   /* fn antes de pintar: la passkey se pide dentro del toque */
  return p.then(function(){CT.busy=false;ctPinta();},function(e){CT.busy=false;CT.err=ctErr(e);if(/^(red|falta|sesion|captcha|limite|lleno|extred|pkno)$/.test(e&&e.message)||!CTE[e&&e.message])CT.red=1;ctPinta();});}
function ctFalla(m){CT.err=CTE[m];ctPinta();}
/* t: c contraseña · p passkey */
function ctCrear(t){var us=t==="c"?ctUs(CT.f.u):ctUsAzar(),pw=ctPw(CT.f.p),mal;
  if(!ctUsOk(us))return ctFalla("usuario");if(t==="c"&&(mal=ctPwMal(pw,us)))return ctFalla(mal);if(!CT.f.ok)return ctFalla("acepto");
  ctHaz(function(){return (t==="p"?ctPkCrea(us):ctDePw(pw,us)).then(function(d){return ctNueva(us,d,t);});});}
function ctNueva(us,d,t){var raw=crypto.getRandomValues(new Uint8Array(32)),l={};return ctForma(d,raw,us,t).then(function(w){l[t]=w;return ctRpc("cta_crear",{p_usuario:us,p_l:l,p_acepta:LEGAL_V});}).then(function(){
  ctSet({u:us,k:b64u(raw),a:d.a,at:t,f:t,rev:0,h:"",t:0,lv:LEGAL_V,am:0});CT.f={};CT.p="";ghPersist();ctSync();});}
/* ya hay llave: se guarda la sesión del equipo y se baja todo */
function ctAbreAqui(us,raw,a,at,f){ctSet({u:us,k:b64u(raw),a:a,at:at,f:f||"",rev:-1,h:"",t:0,lv:"",am:0,en:1});CT.f={};CT.p="";ghPersist();
  return ctSync({entra:1}).then(function(ok){if(!ok)return;toast("Listo: tu avance ya está en este equipo");pfReload();});}
function ctEntraCon(d,us,t){return ctRpc("cta_entrar",{p_usuario:us,p_clave:d.a,p_tipo:t}).then(function(j){
    return ctAbre(d.k,j.llave,ctAAD(j.usuario,t)).then(function(raw){return ctAbreAqui(j.usuario,raw,d.a,t,j.f);});},
  function(e){throw new Error(e.message==="clave"?(t==="c"?"clave":t==="p"?"pkc":"extno"):e.message);});}
function ctEntrar(t){var us=ctUs(CT.f.u),pw=ctPw(CT.f.p);
  if(t==="c"){if(!ctUsOk(us))return ctFalla("usuario");if(!pw)return ctFalla("clave");}
  ctHaz(function(){
    if(t==="p")return ctPkPide().then(function(x){if(!ctUsOk(x.us))throw new Error("pkc");return ctDeriva(x.b,x.us,"p").then(function(d){return ctEntraCon(d,x.us,"p");});});
    return ctDePw(pw,us).then(function(d){return ctEntraCon(d,us,"c");});});}
/* agrega o cambia una forma de entrar: mismo respaldo, misma llave. Se prueba con la forma que este equipo ya tiene abierta */
function ctPone(d,t){var s=ctGet(),l={};if(!s)throw new Error("fuera");return ctForma(d,unb64u(s.k),s.u,t).then(function(w){l[t]=w;return ctRpc("cta_clave",{p_usuario:s.u,p_clave:s.a,p_tipo:s.at||"c",p_l:l});},null)
  .then(function(){var f=s.f||"",o={f:f.indexOf(t)<0?f+t:f};if(t===s.at||t==="c"){o.a=d.a;o.at=t;}ctPon(o);},function(e){throw new Error(e.message==="clave"?"fuera":e.message);});}
/* contraseña nueva. No pide la de ahora: así, quien la olvidó la cambia desde cualquier equipo que siga abierto */
function ctCambiar(){var s=ctGet(),pw=ctPw(CT.f.p),mal;if(!s)return;if((mal=ctPwMal(pw,s.u)))return ctFalla(mal);
  ctHaz(function(){return ctDePw(pw,s.u).then(function(d){return ctPone(d,"c");}).then(function(){CT.f={};CT.p="";toast("Contraseña cambiada");});});}
function ctPkAgrega(){var s=ctGet();if(!s)return;
  ctHaz(function(){return ctPkCrea(s.u).then(function(d){return ctPone(d,"p");}).then(function(){toast("Listo: ya entras con Face ID o huella");});});}

/* ---------- Google y Microsoft ----------
   Como el respaldo de otras apps en tu Drive: el secreto que abre la cuenta vive en la nube de la persona, en un archivo cuyo NOMBRE lo trae
   (no-borrar-<usuario>-<64 hex>.txt; así se lee con una sola lista y sin abrir más sitios en la CSP). Se sale a la página de Google o
   Microsoft y se regresa con un permiso de una hora, solo para esa carpeta.
   Google: carpeta oculta (drive.appdata); su PKCE para web pide un secreto de servidor, así que el permiso llega en el # de la dirección,
   se revisa contra st y se quita al momento. Microsoft: PKCE; solo cuentas personales (OneDrive). */
var CT_NB={
  google:{n:"Google",l:"g",ve:function(o){return "https://accounts.google.com/o/oauth2/v2/auth?response_type=token&scope="+encodeURIComponent("https://www.googleapis.com/auth/drive.appdata")+ctNbQ("google",o);},
    tok:function(q){return Promise.resolve(q.get("access_token")||"");},
    lista:function(t){return ctNbVe("https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&pageSize=50&orderBy=createdTime%20desc&fields=files(name)",t).then(function(j){return (j.files||[]).map(function(f){return f.name;});});},
    pon:function(t,n){return ctNbVe("https://www.googleapis.com/drive/v3/files",t,"POST","application/json",JSON.stringify({name:n,parents:["appDataFolder"]}));}},
  azure:{n:"Microsoft",l:"m",ve:function(o){return "https://login.microsoftonline.com/consumers/oauth2/v2.0/authorize?response_type=code&response_mode=query&scope=Files.ReadWrite.AppFolder&code_challenge="+o.h+"&code_challenge_method=S256"+ctNbQ("azure",o);},
    tok:function(q,o){return ctNbVe("https://login.microsoftonline.com/consumers/oauth2/v2.0/token","","POST","application/x-www-form-urlencoded","grant_type=authorization_code&scope=Files.ReadWrite.AppFolder&client_id="+encodeURIComponent(CTA_ID.azure)+
      "&redirect_uri="+encodeURIComponent(ctNbUrl())+"&code_verifier="+o.v+"&code="+encodeURIComponent(q.get("code")||"")).then(function(j){return j.access_token||"";});},
    lista:function(t){return ctNbVe("https://graph.microsoft.com/v1.0/me/drive/special/approot/children?$select=name,createdDateTime&$top=50",t).then(function(j){
      return (j.value||[]).sort(function(a,b){return a.createdDateTime<b.createdDateTime?1:-1;}).map(function(f){return f.name;});});},
    pon:function(t,n){return ctNbVe("https://graph.microsoft.com/v1.0/me/drive/special/approot:/"+n+":/content",t,"PUT","text/plain","Plan de Volumen: no borres ni compartas este archivo. Con él entras a tu cuenta.");}}};
function ctNbUrl(){return location.origin+location.pathname.replace(/index\.html$/,"");}
function ctNbQ(x,o){return "&client_id="+encodeURIComponent(CTA_ID[x])+"&redirect_uri="+encodeURIComponent(ctNbUrl())+"&state="+o.st+"&prompt=select_account";}
function ctNbVe(u,t,m,ty,b){var h={};if(t)h.authorization="Bearer "+t;if(ty)h["content-type"]=ty;var ac=new AbortController(),to=setTimeout(function(){ac.abort();},30000);
  return fetch(u,{method:m||"GET",headers:h,body:b,credentials:"omit",referrerPolicy:"no-referrer",signal:ac.signal}).then(function(r){return r.json().catch(function(){return {};}).then(function(j){clearTimeout(to);
      if(r.ok)return j;throw new Error(r.status===404&&!m?"vacia":r.status===401||r.status===403?"extp":t?"extred":"ext");});},function(){clearTimeout(to);throw new Error("extred");})
    .catch(function(e){if(e.message==="vacia")return {};throw e;});}
function ctNbNom(us,hex){return "no-borrar-"+us+"-"+hex+".txt";}
/* nombres → [{u usuario, s secreto en hex}], el más nuevo primero. Lo que no sea nuestro se ignora */
function ctNbLee(L){return L.map(function(n){var m=/^no-borrar-([a-z0-9_.]{4,20})-([0-9a-f]{64})\.txt$/.exec(n||"");return m&&{u:m[1],s:m[2]};}).filter(Boolean);}
function ctHex(b){return Array.from(b,function(x){return (x+256).toString(16).slice(1);}).join("");}
function ctNbDe(a,l){return ctDeriva(new Uint8Array(a.s.match(/../g).map(function(h){return parseInt(h,16);})),a.u,l);}
function ctNbNuevo(N,tok,us){var a={u:us,s:ctHex(crypto.getRandomValues(new Uint8Array(32)))};return N.pon(tok,ctNbNom(a.u,a.s)).then(function(){return a;});}
/* prueba los archivos del más nuevo al más viejo (puede quedar alguno de una cuenta borrada) */
function ctNbEntra(L,l,i){if(i>=Math.min(L.length,4))return Promise.reject(new Error("extno"));
  return ctNbDe(L[i],l).then(function(d){return ctEntraCon(d,L[i].u,l);}).catch(function(e){if(e.message==="extno")return ctNbEntra(L,l,i+1);throw e;});}
/* primero se guarda el secreto en su nube y luego se crea la cuenta: si algo falla a medias, el siguiente intento lo aprovecha */
function ctNbCrea(N,tok,L){var hay=L[0];return (hay?Promise.resolve(hay):ctNbNuevo(N,tok,ctUsAzar())).then(function(a){return ctNbDe(a,N.l).then(function(d){return ctNueva(a.u,d,N.l);});})
  .catch(function(e){if(hay&&e.message==="ocupado")return ctNbCrea(N,tok,[]);throw e;});}
function ctNbAgrega(N,tok,L){var s=ctGet(),mio=L.filter(function(a){return a.u===s.u;})[0],otros=L.filter(function(a){return a.u!==s.u;}).slice(0,3);
  return otros.reduce(function(p,a){return p.then(function(){return ctNbDe(a,N.l);}).then(function(d){return ctRpc("cta_prueba",{p_usuario:a.u,p_clave:d.a,p_tipo:N.l});})
      .then(function(){throw new Error("otro");},function(e){if(e.message!=="clave")throw e;});},Promise.resolve())
    .then(function(){return mio||ctNbNuevo(N,tok,s.u);}).then(function(a){return ctNbDe(a,N.l);}).then(function(d){return ctPone(d,N.l);}).then(function(){CT.p="";toast("Listo: ya entras también con "+N.n);});}
/* m: crear, entrar o agrega */
function ctExtVe(x,m){if(m==="crear"&&!CT.f.ok)return ctFalla("acepto");var o={x:x,m:m,t:Date.now(),v:b64u(crypto.getRandomValues(new Uint8Array(32))),st:b64u(crypto.getRandomValues(new Uint8Array(16)))};
  ctHaz(function(){return crypto.subtle.digest("SHA-256",ctB(o.v)).then(function(h){o.h=b64u(h);localStorage.setItem("pvmct:o",JSON.stringify(o));location.href=CT_NB[x].ve(o);
    return new Promise(function(ok){setTimeout(ok,8000);});});});}
function ctExtVuelve(){var q=new URLSearchParams(location.hash.length>1?location.hash.slice(1):location.search),o=null;
  try{o=JSON.parse(localStorage.getItem("pvmct:o")||"null");}catch(e){}
  if(!o||!q.get("state"))return;
  history.replaceState(null,"",location.pathname);localStorage.removeItem("pvmct:o");
  var N=CT_NB[o.x],s=ctGet();if(q.get("state")!==o.st||!ctPuede()||Date.now()-o.t>900000||!N||(o.m==="agrega")!==!!(s&&!s.fuera))return;
  if(o.m==="agrega"||ctGate())show("ajustes",{aj:"Tus datos"});CT.p=o.m==="agrega"?"":o.m;CT.f=o.m==="crear"?{ok:true}:{};
  if(q.get("error"))return ctFalla("ext");
  ctHaz(function(){return N.tok(q,o).then(function(t){if(!t)throw new Error("ext");return N.lista(t).then(function(L){L=ctNbLee(L);
    if(o.m==="agrega")return ctNbAgrega(N,t,L);
    return ctNbEntra(L,N.l,0).catch(function(e){if(e.message!=="extno"||o.m!=="crear")throw e;return ctNbCrea(N,t,L);});});});});}
function ctSalir(){ctHaz(function(){return ctSync().then(function(){return ctRpc("cta_salir",{});}).then(function(){ctSet(null);CT.p=PF.BV?"entrar":"";CT.serr="";toast("Sesión cerrada. Tus registros siguen en este equipo");});});}
function ctBorrar(){if(ctUs(CT.f.b)!=="borrar"){CT.err="Falta escribir BORRAR.";return ctPinta();}
  ctHaz(function(){return ctRpcS("cta_borrar",{}).then(function(){ctSet(null);CT.f={};CT.p="";CT.serr="";toast("Cuenta y respaldo borrados de la nube");});});}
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
  if(s&&CT.p==="clave"){st="Contraseña";
    h=ctForm("clave",'<input type="text" value="'+esc(s.u)+'" autocomplete="username" readonly hidden>'+ctIn("p","Contraseña nueva (10 caracteres o más)",{pw:1,ac:"new-password"})+ctOjo()+'<p class="small muted">Se cierra la sesión en tus otros equipos.</p>'+ctBts("clave","Cambiar"));}
  else if(s&&CT.p==="borrar"){st="Borrar";
    h=ctForm("borrar",'<p class="small">Se borran tu cuenta y tu respaldo de la nube. No se puede deshacer. Tus registros de este equipo se quedan.'+((s.f||"").indexOf("p")>=0?' Después borra la llave «Plan de Volumen» en las contraseñas de tu celular.':'')+(/[gm]/.test(s.f||'')?' Lo que la app guardó en tu nube ya no abre nada; lo puedes borrar desde ahí.':'')+'</p>'+ctIn("b","Escribe BORRAR para confirmar")+ctBts("borrar","Borrar cuenta"));}
  else if(s){st=s.fuera?"Sin conectar":"Conectada";var d=s.t?new Date(s.t):null;
    h=s.fuera?'<p class="note">'+CTE.fuera+'</p><div class="gbtns"><button type="button" class="btn pri" data-ct="entrar">Entrar</button><button type="button" class="btn ghost" data-ct="quita">Quitar de este equipo</button></div>':
      '<p>Entras con <b>'+ctComo(s)+'</b>'+((s.f||"").indexOf("c")>=0?' · usuario <b>'+esc(s.u)+'</b>':'')+'</p>'+(CT.serr?'<p class="note">'+esc(CT.serr)+'</p>':'<p class="small" style="color:var(--ok)">'+(d?'Último respaldo: '+d.getDate()+' '+MES3[d.getMonth()]+', '+pad(d.getHours())+':'+pad(d.getMinutes()):'Guardando tu primer respaldo…')+'</p>')+
      (s.am?'<div class="ctamg"><p class="small">Tu perfil de Amigos está en tu otro equipo.</p><button type="button" class="btn pri sm" data-ct="amigos"'+(CT.busy?' disabled':'')+'>Traer Amigos a este equipo</button></div>':'')+
      '<p class="small muted">Se guarda solo. Las fotos no se incluyen.</p>'+ctProtH(s)+(CT.err?'<p class="note" role="alert">'+esc(CT.err)+'</p>':'')+
      '<div class="gbtns"><button type="button" class="btn ghost" data-ct="ya"'+(CT.busy?' disabled':'')+'>Guardar ahora</button><button type="button" class="btn ghost" data-ct="salir"'+(CT.busy?' disabled':'')+'>Cerrar sesión</button></div>'+
      more("ctmas","Más opciones",'<div class="gbtns">'+((s.f||"").indexOf("c")>=0?'<button type="button" class="btn ghost sm" data-ct="clave">Cambiar contraseña</button>':'')+'<button type="button" class="btn ghost sm" data-ct="borrar">Borrar cuenta</button></div>');}
  else{var g=ctGate();h='<p class="small muted">'+(g?'Entra y tu plan, tus registros y tus récords aparecen aquí.':'Si cambias o pierdes tu celular, entras y sigues donde te quedaste. Es gratis.')+'</p>'+
      '<div class="gbtns">'+(g?'':'<button type="button" class="btn pri" data-ct="crear">Crear cuenta</button>')+'<button type="button" class="btn '+(g?'pri':'ghost')+'" data-ct="entrar">'+(g?'Entrar a mi cuenta':'Ya tengo cuenta')+'</button></div>'+
      more("ctq","Qué se guarda y quién lo ve",'<p class="small muted">Tu plan, registros, pesos, medidas y ajustes, sin fotos. Se cifran en tu celular antes de subir y solo tú los puedes abrir. Nosotros no podemos verlos.</p>');}
  return ajRow("Tu cuenta",st,h);}
/* ---------- crear y entrar: a pantalla completa, como en otras apps (Marcos, 24 dic: con logos; "así parece barato") ----------
   Botones de Google y Microsoft con su logo, colores y texto oficiales: no cambiarles el color, el texto ni el dibujo.
   https://developers.google.com/identity/branding-guidelines · https://learn.microsoft.com/entra/identity-platform/howto-add-branding-in-apps */
var CT_SVG={google:'<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>',
  azure:'<svg viewBox="0 0 21 21" aria-hidden="true"><path fill="#F25022" d="M1 1h9v9H1z"/><path fill="#7FBA00" d="M11 1h9v9h-9z"/><path fill="#00A4EF" d="M1 11h9v9H1z"/><path fill="#FFB900" d="M11 11h9v9h-9z"/></svg>',
  pk:'<svg viewBox="0 0 24 24" class="ctln" aria-hidden="true"><path d="M4 8.5V6a2 2 0 0 1 2-2h2.5M15.5 4H18a2 2 0 0 1 2 2v2.5M20 15.5V18a2 2 0 0 1-2 2h-2.5M8.5 20H6a2 2 0 0 1-2-2v-2.5M9 9v1.5M15 9v1.5M12 9v3.5h-1M9 15.2c1.8 1.4 4.2 1.4 6 0"/></svg>',
  lock:'<svg viewBox="0 0 24 24" class="ctln" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  x:'<svg viewBox="0 0 24 24" class="ctln" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',atras:'<svg viewBox="0 0 24 24" class="ctln" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>'};
function ctErrH(){return CT.err?'<p class="note" role="alert">'+esc(CT.err)+'</p>':'';}
function ctDis(){return CT.busy?' disabled':'';}
function ctBPk(k,t,tag){return '<button type="button" class="ctb ctpk" data-ct="'+k+'"'+ctDis()+'>'+CT_SVG.pk+'<span>'+t+'</span>'+(tag?'<span class="cttag">'+tag+'</span>':'')+'</button>';}
function ctBNb(x,m){return '<button type="button" class="ctb ct-'+x+'" data-ct="x-'+x+'" data-ctm="'+m+'"'+ctDis()+'>'+CT_SVG[x]+'<span>Iniciar sesión con '+CT_NB[x].n+'</span></button>';}
function ctLnk(k,t){return '<button type="button" class="lgl ctlnk" data-ct="'+k+'"'+ctDis()+'>'+t+'</button>';}
function ctOk(){return '<label class="bvc"><input type="checkbox" data-ctok="1"'+(CT.f.ok?' checked':'')+'> <span>Doy mi <b>consentimiento expreso</b> para guardar en la nube (Supabase, EE. UU.) una copia de mis registros, que incluye mis datos de salud, como dice el <button type="button" class="lgl" data-lg="p">Aviso de privacidad</button>.</span></label>';}
function ctVias(m){var L=ctExtL(),pk=ctPkPuede(),c=m==="crear";
  return '<div class="ctvias">'+(pk?ctBPk(c?"pk":"pke","Usar Face ID o huella",c?"Recomendado":""):'')+(pk&&L.length?'<div class="cto"><span>o</span></div>':'')+L.map(function(x){return ctBNb(x,m);}).join("")+
    (pk||L.length?'':'<button type="button" class="ctb ctpk" data-ct="'+m+'c"><span>Usar usuario y contraseña</span></button>')+'</div>'+(pk||L.length?ctLnk(m+"c","Usar usuario y contraseña"):'');}
function ctLogOn(){return /^(crear|entrar)c?$|^ayuda$/.test(CT.p);}
function ctLogHTML(){var p=CT.p,g=ctGate(),c=p.indexOf("crear")===0,h,t=c?"Crea tu cuenta":"Entra a tu cuenta",
    de=ctDebe(),ti=PF.BV&&ctTiene(),su=c?(ti&&de?"Ahora hace falta para usar la app. Tus registros se quedan y además se respaldan. Es gratis.":de?"Último paso. Si cambias de celular, sigues donde te quedaste. Es gratis.":"Si cambias de celular, sigues donde te quedaste. Es gratis."):ti?"Tus registros de este equipo se juntan con los de tu cuenta.":"Tu plan, tus registros y tus récords aparecen aquí.";
  if(p==="crear")h=ctErrH()+ctOk()+ctVias("crear")+'<p class="ctsw">¿Ya tienes cuenta? '+ctLnk("entrar","Entra")+'</p>'+ctSale(de,ti);
  else if(p==="entrar")h=ctErrH()+ctVias("entrar")+'<p class="ctsw">'+(g?'':'¿Eres nuevo? '+ctLnk("crear","Crea tu cuenta")+' · ')+ctLnk("ayuda","No puedo entrar")+'</p>'+ctSale(de,ti);
  else if(p==="crearc"){su="Inventa un usuario que no diga quién eres. Cuando tu celular te ofrezca guardar la contraseña, acepta.";
    h=ctForm("crear",ctIn("u","Usuario",{ac:"username"})+ctIn("p","Contraseña (10 caracteres o más)",{pw:1,ac:"new-password"})+ctOjo()+ctOk()+ctErrH()+ctBt("Crear cuenta"));}
  else if(p==="entrarc")h=ctForm("entrar",ctIn("u","Usuario",{ac:"username"})+ctIn("p","Contraseña",{pw:1,ac:"current-password"})+ctOjo()+ctErrH()+ctBt("Entrar"))+ctLnk("ayuda","Olvidé mi contraseña");
  else{t="¿No puedes entrar?";su="Prueba en este orden:";h='<ol class="ctay">'+(ctExtL().length?'<li><b>Con '+ctExtN()+'.</b> Si lo agregaste a tu cuenta, entras con él desde cualquier celular.</li>':'')+
    '<li><b>Con Face ID o huella.</b> En un celular nuevo de la misma marca, tu llave llega sola con tu iCloud o tu cuenta de Google.</li>'+
    '<li><b>Con tu contraseña guardada.</b> Búscala en las contraseñas de tu celular.</li>'+
    '<li><b>Desde otro equipo.</b> Si tu cuenta sigue abierta en alguno, ahí cambias la contraseña o agregas otra forma de entrar.</li></ol>'+
    '<p class="small muted">Tu respaldo solo lo abres tú. Si ninguna funciona, nosotros no podemos abrirlo ni recuperarlo.</p><button type="button" class="ctb ctpk" data-ct="entrar"><span>Volver a intentar</span></button>';}
  var at=/^(crear|entrar)c$/.test(p)?p.slice(0,-1):p==="ayuda"?"entrar":"";
  return '<div class="cttop">'+(at||!de?'<button type="button" class="ctx" data-ct="'+(at||"no")+'" aria-label="'+(at?'Atrás':'Cerrar')+'"'+ctDis()+'>'+CT_SVG[at?"atras":"x"]+'</button>':'')+'</div><div class="bvbox ctlb"><div class="cthd"><img src="icons/icon-192.png" alt="" width="72" height="72"><h2 id="cth" tabindex="-1">'+t+'</h2><p>'+su+'</p></div>'+
    (CT.busy?'<p class="ctwait" role="status">Un momento…</p>':'')+h+(p==="ayuda"?'':'<p class="ctpie">'+CT_SVG.lock+'<span>Todo se cifra en tu celular. Solo tú puedes abrirlo: nosotros no. <button type="button" class="lgl" data-lg="p">Aviso de privacidad</button></span></p>')+'</div>';}
/* cuenta obligatoria: quien no la quiere puede borrar lo suyo; quien ya tenía registros y no puede crearla por una falla, entra esta vez */
function ctSale(de,ti){return !de?'':(ti&&ctSinRed()?'<button type="button" class="ctb ctpk" data-ct="luego"'+ctDis()+'><span>Ahora no puedo: entrar esta vez</span></button>':'')+'<p class="ctsw">'+ctLnk("nocta","No quiero cuenta: borrar mis datos")+'</p>';}
function ctBt(t){return '<button type="submit" class="ctb ctpk"'+ctDis()+'><span>'+(CT.busy?'Un momento…':t)+'</span></button>';}
function ctLogPinta(){var d=$("ctl"),on=ctLogOn()&&ctPuede();if(!on){if(d&&!d.hidden){d.hidden=true;d.innerHTML="";document.documentElement.classList.remove("bvon");}return;}
  if(!d){d=document.createElement("div");d.id="ctl";d.className="bv ctl";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-labelledby","cth");d.hidden=true;document.body.appendChild(d);
    d.addEventListener("click",function(e){var g=e.target.closest("[data-lg]");if(g){e.preventDefault();lgAbre(g.dataset.lg);}});}
  var nu=d.hidden||d.dataset.p!==CT.p,y=d.scrollTop;d.dataset.p=CT.p;d.innerHTML=ctLogHTML();d.hidden=false;d.scrollTop=nu?0:y;document.documentElement.classList.add("bvon");
  var er=d.querySelector('[role="alert"]');if(nu)$("cth").focus({preventScroll:true});else if(er)er.scrollIntoView({block:"nearest"});}
function ctExtN(){return ctExtL().map(function(x){return CT_NB[x].n;}).join(" o ");}
function ctComo(s){var N={g:"Google",m:"Microsoft",p:"Face ID o huella",c:"contraseña"},f=s.f||"";return ["p","g","m","c"].filter(function(k){return f.indexOf(k)>=0;}).map(function(k){return N[k];}).join(", ").replace(/, ([^,]*)$/," o $1")||"tu cuenta";}
/* dos formas de entrar, para que nadie se quede fuera: Face ID o huella (la que más recomendamos) y una que sirva en cualquier marca */
function ctProtH(s){var f=s.f||"",p=f.indexOf("p")>=0,nb=/[gm]/.test(f),L=nb?[]:ctExtL(),pk=!p&&ctPkPuede();if(!f||(!pk&&!L.length))return "";
  return '<div class="ctprot"><p><b>Agrega otra forma de entrar</b></p><p class="small muted">'+(p?'Si cambias de iPhone a Android, o al revés, Face ID y la huella no pasan solos. Así entras desde cualquier celular.':nb?'Con Face ID o huella entras con un toque, aunque un día no puedas usar tu '+(f.indexOf("g")>=0?"Google":"Microsoft")+'.':'Si olvidas tu contraseña, nadie puede restablecerla, tampoco nosotros.')+'</p>'+
    '<div class="ctvias">'+(pk?ctBPk("pka","Activar Face ID o huella","Recomendado"):'')+L.map(function(x){return ctBNb(x,"agrega");}).join("")+'</div></div>';}
function ctPinta(){if(!ctLogOn()&&ctDebe())CT.p="crear";var c=$("ctcard");if(c)c.innerHTML=ctCard();ctLogPinta();}
/* Hoy: Amigos por traer, y la cuenta por crear si entró esta vez sin ella */
function ctIntroHTML(){if(!ctPuede()||ctGate())return "";var s=ctGet();
  if(s)return s.am?ctAviso("Tus amigos están en tu otro equipo","Tráelos para seguir viendo sus entrenos aquí.","amigos","Traer Amigos"):"";
  return CT.luego?ctAviso("No pierdas tu avance","Crea una cuenta gratis y, si cambias de celular, sigues donde te quedaste.","ver","Crear cuenta"):"";}
/* Amigos, pantalla de entrada: quien cambió de celular recupera su perfil en vez de hacer otro */
function ctAmgHTML(){var s=ctOn()?ctGet():null;return s&&s.am?'<div class="card ctamg">'+ctAviso("Ya tienes un perfil de Amigos","Está en tu otro equipo. Tráelo con tus amigos y publicaciones en vez de hacer uno nuevo.","amigos","Traer Amigos a este equipo")+'</div>':"";}
function ctAviso(t,p,k,b){return '<h3>'+t+'</h3><p class="small muted">'+p+'</p><div class="gbtns"><button type="button" class="btn pri sm" data-ct="'+k+'">'+b+'</button></div>';}
if(typeof document!=="undefined"){(function(){
  document.addEventListener("click",function(e){var b=e.target.closest("[data-ct]");if(!b||CT.busy)return;var k=b.dataset.ct;
    if(/^((crear|entrar)c?|ayuda|clave|borrar)$/.test(k)){var u=CT.f.u||(k==="entrarc"&&ctGet()&&(ctGet().f||"").indexOf("c")>=0?ctGet().u:""),ok=/^crear/.test(k)&&CT.f.ok;CT.f=u?{u:u}:{};if(ok)CT.f.ok=true;CT.err="";CT.p=k;ctPinta();return;}
    if(k==="pk")return ctCrear("p");if(k==="pke")return ctEntrar("p");if(k==="pka")return ctPkAgrega();
    if(k.slice(0,2)==="x-")return ctExtVe(k.slice(2),b.dataset.ctm);
    if(k==="no"){if(ctDebe()&&ctLogOn())return;CT.p="";CT.f={};CT.err="";CT.ver=false;ctPinta();}
    else if(k==="ver"){show("ajustes",{aj:"Tus datos"});var c=$("ctcard");if(c)c.scrollIntoView({block:"start"});if(!ctGet()){CT.p="crear";CT.err="";ctPinta();}}
    else if(k==="luego"||k==="nocta"){CT.luego=1;CT.p="";CT.f={};CT.err="";ctPinta();renderIntro();if(k==="nocta")show("ajustes",{aj:"Tus datos"});}
    else if(k==="ya")ctSync({man:1});else if(k==="salir")ctSalir();else if(k==="amigos")ctAmigos();
    else if(k==="quita"){ctSet(null);CT.serr="";CT.p=PF.BV?"entrar":"";ctPinta();}
  });
  document.addEventListener("submit",function(e){var f=e.target.closest("[data-ctform]");if(!f)return;e.preventDefault();var k=f.dataset.ctform;
    if(k==="crear")ctCrear("c");else if(k==="entrar")ctEntrar("c");else if(k==="clave")ctCambiar();else if(k==="borrar")ctBorrar();});
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&ctLogOn()&&!ctDebe()&&!CT.busy&&(!$("lg")||$("lg").hidden)){CT.p="";CT.f={};CT.err="";ctPinta();}});
  document.addEventListener("input",function(e){var k=e.target.dataset&&e.target.dataset.ctf;if(k)CT.f[k]=e.target.value;});
  document.addEventListener("change",function(e){var d=e.target.dataset;if(!d)return;if(d.ctver){CT.ver=e.target.checked;ctPinta();}else if(d.ctok)CT.f.ok=e.target.checked;});
  document.addEventListener("visibilitychange",function(){if(!ctOn())return;ctSync();});
  window.addEventListener("online",function(){if(ctOn())ctSync();});
  setInterval(function(){if(!document.hidden&&ctOn())ctSync();},300000);
  setTimeout(function(){if(ctOn())ctSync();},1500);
  if(CTA_ON&&/[?&#]state=/.test(location.search+location.hash))setTimeout(ctExtVuelve,0);
})();}
if(typeof module!=="undefined")module.exports={ctUs:ctUs,ctUsOk:ctUsOk,ctPwMal:ctPwMal,ctNbLee:ctNbLee,ctJunta:ctJunta};
