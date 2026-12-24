/* ===== Cuenta con respaldo (pedido por Marcos el 24 dic 2026: "cuentas con respaldo", que nadie pierda su avance al cambiar de celular)
   Ajustes → Tus datos → "Tu cuenta". Opcional. Para perfiles de la bienvenida (PF.BV) y para quien toca "Ya uso la app" en un equipo
   nuevo. Marcos sigue con su sincronización de GitHub: con ghOn() la cuenta no aparece (no se mezclan dos sincronizaciones).
   - Formas de entrar (Marcos, 24 dic: que sea fácil y que él no pueda ver los datos): passkey (Face ID o huella, la recomendada),
     Google y Microsoft (CTA_EXT en legal.js; Apple no, cobra) y usuario + contraseña para equipos viejos.
   - Todo se cifra AQUÍ antes de subir, con una llave al azar (k). Esa llave viaja cifrada una vez por cada forma de entrar. De cada
     secreto salen con HKDF dos valores: "entrar" (se manda para probar que eres tú; el servidor guarda su sha256) y "llave" (nunca sale).
       c contraseña → PBKDF2 (600 000) · p passkey → extensión PRF de WebAuthn (32 bytes que solo da la passkey) · r clave de
       recuperación (125 bits al azar; entra sola, sin usuario) · e SIN PROTEGER: solo Google o Microsoft, y la llave va tal cual.
   - Con c, p y r nadie más puede abrir el respaldo, ni Marcos ni Supabase, ni recuperarlo si se pierden todas. Con e, quien administra
     la base SÍ podría: la app lo dice antes de crear y recomienda la passkey. Al protegerla, el respaldo se cifra con OTRA llave.
   - Google o Microsoft solo prueban quién es: su sesión se usa una vez para pedir un pase (cta_da_pase) y se cierra. El equipo sigue
     con su sesión anónima, así que Amigos, avisos e IA no cambian.
   - La passkey se sincroniza en el llavero de iCloud o de Google, no entre los dos: de iPhone a Android se entra con la clave de recuperación.
   - Qué lleva: los mismos documentos que el respaldo .json (DOCRE). Fotos no. Claves de GitHub/Gemini tampoco.
   - Se junta con mergeDocs, igual que GitHub. Número de versión (rev): si otro equipo subió antes, se baja, se junta y se sube.
   - Al ENTRAR en un equipo, el plan (perfil) y los ajustes (cfg) de la cuenta mandan sobre los del equipo: si alguien hizo la
     bienvenida otra vez en el celular nuevo, ese plan más nuevo borraría el suyo.
   - En el equipo: pvmct:s = {u usuario, k llave del respaldo, a valor de entrada, at de qué forma (c p r e), f formas que tiene la cuenta
     (c p e, y xg o xa = Google o Microsoft), rev, h huella de lo último subido, t, lv, am}.
     Los registros ya están sin cifrar en el mismo lugar, así que guardarla aquí no abre nada nuevo. "Borrar mis datos" la quita.
   Servidor: supabase/sql/cuentas.sql (funciones cta_*). Prueba: tests/cuenta.test.js. ===== */
var CTK="pvmct:s",CT_IT=600000,CT_AB="0123456789ABCDEFGHJKMNPQRSTVWXYZ";
var CT={p:"",f:{},pase:"",x:"",ext:null,ver:false,busy:false,err:"",rec:"",recOk:false,run:0,again:0,at:0,timer:null,dl:0,fin:null};
var CTE={usuario:"El usuario lleva de 4 a 20 caracteres: letras sin acentos, números, punto o guion bajo.",ocupado:"Ese usuario ya existe. Prueba otro.",
  corta:"La contraseña necesita al menos 10 caracteres. Tres palabras sueltas funcionan bien.",facil:"Esa contraseña es muy fácil de adivinar. Prueba con tres palabras sueltas.",
  clave:"El usuario o la contraseña no coinciden.",claver:"Esa clave de recuperación no coincide con ninguna cuenta.",espera:"Demasiados intentos. Espera una hora y prueba otra vez.",
  acepto:"Marca la casilla para seguir.",limite:"Ya creaste varias cuentas hoy desde este equipo. Prueba mañana.",lleno:"Ya no hay espacio para cuentas nuevas. Tus registros siguen en este equipo; guarda un respaldo en archivo.",
  ya:"Este equipo ya tiene una cuenta abierta.",grande:"Tu respaldo pasó del tamaño máximo. Guarda un respaldo en archivo y escríbenos.",datos:"Algo salió mal al preparar tu respaldo. Intenta otra vez.",
  sesion:"No se pudo abrir la sesión. Intenta más tarde.",captcha:"No se pudo comprobar que eres una persona. Revisa tu conexión e intenta otra vez.",
  falta:"Las cuentas todavía no están disponibles. Intenta más tarde.",red:"Sin conexión con el servidor. Lo que anotes se queda aquí y se sube después.",
  abrir:"No se pudo abrir tu respaldo: está dañado o es de otra versión. No se tocó nada.",viejo:"Este celular es muy viejo para abrir tu respaldo. Actualiza su sistema e intenta otra vez.",
  fuera:"Cambió la forma de entrar desde otro equipo. Entra otra vez.",
  pkno:"Este equipo no puede proteger tu respaldo con Face ID o huella. Actualiza su sistema o usa una contraseña.",pkx:"No se completó. Toca el botón para intentarlo otra vez.",
  pkc:"Esa llave no abre ninguna cuenta. Prueba con otra o con tu clave de recuperación.",ext:"No se pudo entrar así. Intenta otra vez.",extno:"Todavía no hay una cuenta con ese correo. Si eres nuevo, empieza desde el inicio.",
  cambio:"Tu otro equipo estaba guardando. Intenta otra vez.",nada:"No encontramos un perfil de Amigos en tus otros equipos."};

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
    var P=function(i){return {name:"HKDF",hash:"SHA-256",salt:ctB("plan-volumen/cuenta/v1/"+(t==="r"?"":us)),info:ctB(t+"/"+i)};};
    return Promise.all([crypto.subtle.deriveBits(P("entrar"),h,256),crypto.subtle.deriveKey(P("llave"),h,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])]);})
    .then(function(r){return {a:b64u(r[0]),k:r[1]};});}
function ctDePw(pw,us){return crypto.subtle.importKey("raw",ctB(pw),"PBKDF2",false,["deriveBits"]).then(function(b){
  return crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:ctB("plan-volumen/cuenta/v1/"+us),iterations:CT_IT},b,256);}).then(function(x){return ctDeriva(x,us,"c");});}
function ctDeRec(rec){return ctDeriva(ctB(rec),"","r");}
function ctDeEq(raw,us){return ctDeriva(raw,us,"e");}
function ctAAD(us,t){return "plan-volumen/cuenta/llave/"+(t==="r"?"":us)+"/"+t;}
/* una forma de entrar para el servidor: [valor de entrada, llave del respaldo cifrada] */
function ctForma(d,raw,us,t){return ctCifra(d.k,raw,ctAAD(us,t)).then(function(c){return [d.a,c];});}
function ctUsAzar(){return "k"+ctRecNueva().slice(0,16).toLowerCase();}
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
function ctExtL(){return typeof CTA_EXT!=="undefined"?CTA_EXT.filter(function(x){return CT_XN[x];}):[];}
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
    function(e){ctFin(yo,ctErr(e));if(o.man)toast(ctErr(e));return false;});}
function ctFin(yo,err){if(yo!==CT.run)return;CT.run=0;CT.serr=err;
  if(CT.cam){CT.cam=0;var a=document.activeElement;if(!(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)))renderAll();}
  if(!CT.p&&!CT.rec)ctPinta();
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
  return p.then(function(){CT.busy=false;ctPinta();},function(e){CT.busy=false;CT.err=ctErr(e);ctPinta();});}
function ctFalla(m){CT.err=CTE[m];ctPinta();}
/* {t:[valor, llave], r:[…]} con clave de recuperación nueva */
function ctFormas(d,t,raw,us){var rec=ctRecNueva();return ctDeRec(rec).then(function(dr){return Promise.all([ctForma(d,raw,us,t),ctForma(dr,raw,us,"r")]);})
  .then(function(w){var l={r:w[1]};l[t]=w[0];return {l:l,rec:rec};});}
function ctGuardaRec(rec){ctRecPend(rec);CT.rec=rec;CT.recOk=false;}
/* t: c contraseña · p passkey · e sin proteger (solo con pase de Google o Microsoft) */
function ctCrear(t){var ex=CT.pase||"",us=t==="c"&&!ex?ctUs(CT.f.u):ctUsAzar(),pw=ctPw(CT.f.p),mal;
  if(!ctUsOk(us))return ctFalla("usuario");if(t==="c"&&(mal=ctPwMal(pw,us)))return ctFalla(mal);if(!CT.f.ok)return ctFalla("acepto");if(t==="e"&&!ex)return ctFalla("ext");
  ctHaz(function(){var raw=crypto.getRandomValues(new Uint8Array(32)),d;return (t==="p"?ctPkCrea(us):t==="c"?ctDePw(pw,us):ctDeEq(raw,us)).then(function(x){d=x;return t==="e"?{l:{e:[d.a,b64u(raw)]},rec:""}:ctFormas(d,t,raw,us);})
    .then(function(L){return ctRpc("cta_crear",{p_usuario:us,p_l:L.l,p_acepta:LEGAL_V,p_pase:ex||null}).then(function(){
      ctSet({u:us,k:b64u(raw),a:d.a,at:t,f:t+(ex?"x"+CT.x.charAt(0):""),rev:0,h:"",t:0,lv:LEGAL_V,am:0});CT.f={};CT.p="";CT.pase="";if(L.rec)ctGuardaRec(L.rec);ghPersist();ctSync();});});});}
/* ya hay llave: se guarda la sesión del equipo y se baja todo */
function ctAbreAqui(us,raw,a,at,f){ctSet({u:us,k:b64u(raw),a:a,at:at,f:f||"",rn:at==="r"?1:0,rev:-1,h:"",t:0,lv:"",am:0,en:1});CT.f={};CT.p="";CT.ext=null;ghPersist();
  return ctSync({entra:1}).then(function(ok){if(!ok)return;toast("Listo: tu avance ya está en este equipo");pfReload();});}
function ctEntraCon(d,us,t){return ctRpc("cta_entrar",{p_usuario:us,p_clave:d.a,p_tipo:t}).then(function(j){
    return ctAbre(d.k,j.llave,ctAAD(j.usuario,t)).then(function(raw){return ctAbreAqui(j.usuario,raw,d.a,t,j.f);});},
  function(e){throw new Error(e.message==="clave"?(t==="r"?"claver":t==="p"?"pkc":"clave"):e.message);});}
function ctEntrar(t){var us=CT.ext?CT.ext.us:ctUs(CT.f.u),pw=ctPw(CT.f.p),rec=ctRecNorm(CT.f.r);
  if(t==="r"&&!ctRecOk(rec))return ctFalla("claver");if(t==="c"){if(!ctUsOk(us))return ctFalla("usuario");if(!pw)return ctFalla("clave");}
  ctHaz(function(){
    if(t==="p")return ctPkPide().then(function(x){if(!ctUsOk(x.us))throw new Error("pkc");return ctDeriva(x.b,x.us,"p").then(function(d){return ctEntraCon(d,x.us,"p");});});
    return (t==="r"?ctDeRec(rec):ctDePw(pw,us)).then(function(d){return ctEntraCon(d,t==="r"?"":us,t);});});}
/* contraseña nueva. Pide la de ahora, salvo que haya entrado con la clave de recuperación */
function ctCambiar(){var s=ctGet(),pw=ctPw(CT.f.p),va=ctPw(CT.f.v),mal;if(!s)return;var sin=s.at==="r"&&s.rn;if(!sin&&!va)return ctFalla("clave");if((mal=ctPwMal(pw,s.u)))return ctFalla(mal);
  ctHaz(function(){return (sin?Promise.resolve({a:s.a}):ctDePw(va,s.u)).then(function(v){return ctDePw(pw,s.u).then(function(d){return ctFormas(d,"c",unb64u(s.k),s.u).then(function(L){
    return ctRpc("cta_clave",{p_usuario:s.u,p_clave:v.a,p_tipo:sin?"r":"c",p_l:L.l}).then(function(){
      ctPon({a:d.a,at:"c",fuera:0,rn:0});CT.f={};CT.p="";ctGuardaRec(L.rec);});});});});});}
/* agregar passkey a una cuenta con contraseña o clave: mismo respaldo, misma llave */
function ctPkAgrega(){var s=ctGet();if(!s)return;if((s.f||"").indexOf("e")>=0)return ctProteger("p");
  ctHaz(function(){return ctPkCrea(s.u).then(function(d){return ctForma(d,unb64u(s.k),s.u,"p").then(function(w){return ctRpc("cta_clave",{p_usuario:s.u,p_clave:s.a,p_tipo:s.at||"c",p_l:{p:w}});})
    .then(function(){var f=s.f||"";ctPon({a:d.a,at:"p",rn:0,f:f.indexOf("p")<0?f+"p":f});toast("Listo: ya entras con Face ID o huella");});});});}
/* cuenta de Google o Microsoft sin proteger → protegida. Llave nueva: la vieja la pudo leer quien administra la base */
function ctProteger(t){var s=ctGet(),pw=ctPw(CT.f.p),mal;if(!s)return;if(t==="c"&&(mal=ctPwMal(pw,s.u)))return ctFalla(mal);
  ctHaz(function(){var raw=crypto.getRandomValues(new Uint8Array(32));return (t==="p"?ctPkCrea(s.u):ctDePw(pw,s.u)).then(function(d){return ctFormas(d,t,raw,s.u).then(function(L){
    var va=function(otra){return ctSync().then(function(ok){if(!ok)throw new Error("cambio");var docs=ctJunta(allDocs(),{},false,mergeDocs).out,rev=+ctGet().rev||0;
      return ctSella(raw,s.u,docs).then(function(txt){CT.run=Date.now();return ctRpc("cta_clave",{p_usuario:s.u,p_clave:s.a,p_tipo:"e",p_l:L.l,p_datos:txt,p_rev:rev});}).then(function(j){CT.run=0;
        ctPon({k:b64u(raw),a:d.a,at:t,f:t+"x"+((s.f||"").split("x")[1]||""),rev:+j.rev,h:"",t:Date.now()});CT.f={};CT.p="";ctGuardaRec(L.rec);},
        function(e){CT.run=0;if(e.message==="cambio"&&!otra)return va(true);throw e;});});};
    return va(false);});});});}

/* ---------- Google y Microsoft (PKCE, sin librería) ----------
   Sale a la página de Google o Microsoft y regresa con ?code=. Su sesión no se guarda: se pide un pase y se cierra. */
var CT_XN={google:"Google",azure:"Microsoft"};
function ctExtVe(x,modo){var v=b64u(crypto.getRandomValues(new Uint8Array(32)));
  ctHaz(function(){return crypto.subtle.digest("SHA-256",ctB(v)).then(function(h){
    localStorage.setItem("pvmct:o",JSON.stringify({v:v,x:x,m:modo,t:Date.now()}));
    location.href=NUBE.url+"/auth/v1/authorize?provider="+x+"&redirect_to="+encodeURIComponent(location.origin+location.pathname)+"&code_challenge="+b64u(h)+"&code_challenge_method=s256&prompt=select_account"+(x==="azure"?"&scopes=email":"");
    return new Promise(function(ok){setTimeout(ok,8000);});});});}
function ctExtVuelve(){var q=new URLSearchParams(location.search),code=q.get("code"),o=null;if(!code&&!q.get("error"))return;
  try{o=JSON.parse(localStorage.getItem("pvmct:o")||"null");localStorage.removeItem("pvmct:o");}catch(e){}
  history.replaceState(null,"",location.pathname);
  if(!o||!ctPuede()||Date.now()-o.t>900000||!CT_XN[o.x])return;
  show("ajustes",{aj:"Tus datos"});CT.p=o.m==="crear"?"crear":"entrar";
  if(!code)return ctFalla("ext");
  ctHaz(function(){return niaAuth("token?grant_type=pkce",{auth_code:code,code_verifier:o.v}).then(function(r){var t=r.st===200&&r.j&&r.j.access_token;if(typeof t!=="string")throw new Error("ext");
      var H={"authorization":"Bearer "+t,"apikey":NUBE.pub,"content-type":"application/json"};
      return niaPost(NUBE.url+"/rest/v1/rpc/cta_da_pase",H,{},30000).then(function(p){niaPost(NUBE.url+"/auth/v1/logout?scope=local",H,{},15000).catch(function(){});
        if(!p.j||typeof p.j.pase!=="string")throw new Error(p.st===404?"falta":"ext");return p.j.pase;});},function(){throw new Error("red");})
    .then(function(pase){return ctRpc("cta_ext",{p_pase:pase}).then(function(j){
      if(j.nueva){if(ctGate()||!PF.BV)throw new Error("extno");CT.pase=pase;CT.x=o.x;CT.p="extn";return;}
      if(ctGet()&&ctGet().u!==j.usuario)throw new Error("ya");
      if(j.llave){var raw=unb64u(j.llave);return ctDeEq(raw,j.usuario).then(function(d){return ctAbreAqui(j.usuario,raw,d.a,"e",j.f);});}
      CT.ext={us:j.usuario,f:j.f||""};CT.x=o.x;CT.p="extp";});});});}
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
    h='<p><b>Guarda tu clave de recuperación.</b></p><p class="small">Es la única forma de entrar si pierdes las demás, o si pasas de iPhone a Android. Nosotros no la tenemos y no podemos dártela después.</p>'+
      '<p class="ctrec" id="ctrec">'+ctRecVer(CT.rec)+'</p><div class="gbtns"><button type="button" class="btn ghost sm" data-ct="copia">Copiar</button><button type="button" class="btn ghost sm" data-ct="baja">Guardar en archivo</button></div>'+
      '<label class="bvc"><input type="checkbox" data-ctrec="1"'+(CT.recOk?' checked':'')+'> <span>Ya la guardé en un lugar que no es solo este celular.</span></label>'+
      '<div class="gbtns"><button type="button" class="btn pri" data-ct="recok"'+(CT.recOk?'':' disabled')+'>Listo</button></div>';}
  else if(CT.p==="crear"){st="Nueva";
    h='<p class="small muted">Elige cómo quieres entrar. Tu respaldo se cifra en tu celular antes de subir.</p>'+ctOk()+ctVias("crear")+ctNo();}
  else if(CT.p==="crearc"){st="Nueva";
    h=ctForm("crear",'<p class="small muted">Inventa un usuario que no diga quién eres. No pedimos correo ni nombre.</p>'+ctIn("u","Usuario",{ac:"username"})+ctIn("p","Contraseña (10 caracteres o más)",{pw:1,ac:"new-password"})+ctOjo()+
      '<p class="note">Si pierdes tu contraseña y tu clave de recuperación, nadie puede abrir tu respaldo, tampoco nosotros.</p>'+ctOk()+ctBts("crear","Crear cuenta"));}
  else if(CT.p==="extn"){st="Nueva";var xn=CT_XN[CT.x]||"tu correo";
    h='<p><b>Protege tu respaldo.</b></p><p class="small">Te recomendamos mucho activar Face ID o huella: es un toque y así <b>solo tú</b> puedes abrir tus datos.</p>'+
      '<p class="note">Si sigues solo con '+xn+', quien administra la app podría abrir tu respaldo, con tus datos de salud.</p>'+ctOk()+
      '<div class="ctvias">'+(ctPkPuede()?ctB1("pk","Activar Face ID o huella",1,"Recomendado"):'')+ctB1("extc","Proteger con una contraseña",!ctPkPuede())+ctB1("exte","Seguir solo con "+xn)+'</div>'+ctErrH()+ctNo();}
  else if(CT.p==="extnc"){st="Nueva";h=ctForm("crear",ctIn("p","Contraseña (10 caracteres o más)",{pw:1,ac:"new-password"})+ctOjo()+ctOk()+ctBts("crear","Crear cuenta"));}
  else if(CT.p==="extp"){st="Entrar";var ef=CT.ext?CT.ext.f:"";
    h='<p>Encontramos tu cuenta. Tu respaldo está protegido: falta abrirlo.</p>'+(ef.indexOf("p")>=0&&ctPkPuede()?'<div class="ctvias">'+ctB1("pke","Usar Face ID o huella",1)+'</div>':'')+
      (ef.indexOf("c")>=0?ctForm("entrar",ctIn("p","Contraseña",{pw:1,ac:"current-password"})+ctOjo()+ctBts("entrar","Entrar")):ctErrH()+ctNo())+ctLnk("olvide","Usar mi clave de recuperación");}
  else if(CT.p==="entrar"){st="Entrar";
    h='<p class="small muted">Entra de la misma forma en que creaste tu cuenta.</p>'+ctVias("entrar")+ctLnk("olvide","Usar mi clave de recuperación")+ctNo();}
  else if(CT.p==="entrarc"){st="Entrar";
    h=ctForm("entrar",ctIn("u","Usuario",{ac:"username"})+ctIn("p","Contraseña",{pw:1,ac:"current-password"})+ctOjo()+ctJuntaTx()+ctBts("entrar","Entrar")+ctLnk("olvide","Olvidé mi contraseña"));}
  else if(CT.p==="olvide"){st="Recuperar";
    h=ctForm("olvide",'<p class="small muted">Escribe la clave de recuperación que guardaste al crear tu cuenta.</p>'+ctIn("r","Clave de recuperación",{ph:"XXXXX-XXXXX-XXXXX-XXXXX-XXXXX"})+ctJuntaTx()+ctBts("olvide","Entrar"));}
  else if(s&&CT.p==="protc"){st="Proteger";h=ctForm("proteger",'<p class="small muted">Desde ahora entrarás con '+ctComo(s)+' y esta contraseña.</p>'+ctIn("p","Contraseña (10 caracteres o más)",{pw:1,ac:"new-password"})+ctOjo()+ctBts("proteger","Proteger mi respaldo"));}
  else if(s&&CT.p==="clave"){st="Contraseña";var sn=s.at==="r"&&s.rn;
    h=ctForm("clave",'<input type="text" value="'+esc(s.u)+'" autocomplete="username" readonly hidden>'+(sn?'':ctIn("v","Contraseña de ahora",{pw:1,ac:"current-password"}))+ctIn("p","Contraseña nueva (10 caracteres o más)",{pw:1,ac:"new-password"})+ctOjo()+'<p class="small muted">Se cierra la sesión en los equipos que entraron con la contraseña y te damos otra clave de recuperación.</p>'+ctBts("clave","Cambiar"));}
  else if(s&&CT.p==="borrar"){st="Borrar";
    h=ctForm("borrar",'<p class="small">Se borran tu cuenta y tu respaldo de la nube. No se puede deshacer. Tus registros de este equipo se quedan.'+((s.f||"").indexOf("p")>=0?' Después borra la llave «Plan de Volumen» en las contraseñas de tu celular.':'')+'</p>'+ctIn("b","Escribe BORRAR para confirmar")+ctBts("borrar","Borrar cuenta"));}
  else if(s){st=s.fuera?"Sin conectar":"Conectada";var d=s.t?new Date(s.t):null;
    h=s.fuera?'<p class="note">'+CTE.fuera+'</p><div class="gbtns"><button type="button" class="btn pri" data-ct="entrar">Entrar</button><button type="button" class="btn ghost" data-ct="quita">Quitar de este equipo</button></div>':
      '<p>Entras con <b>'+ctComo(s)+'</b>'+((s.f||"").indexOf("c")>=0&&!/^k[0-9a-z]{16}$/.test(s.u)?' · usuario <b>'+esc(s.u)+'</b>':'')+'</p>'+ctProtH(s)+(CT.serr?'<p class="note">'+esc(CT.serr)+'</p>':'<p class="small" style="color:var(--ok)">'+(d?'Último respaldo: '+d.getDate()+' '+MES3[d.getMonth()]+', '+pad(d.getHours())+':'+pad(d.getMinutes()):'Guardando tu primer respaldo…')+'</p>')+
      (s.am?'<div class="ctamg"><p class="small">Tu perfil de Amigos está en tu otro equipo.</p><button type="button" class="btn pri sm" data-ct="amigos"'+(CT.busy?' disabled':'')+'>Traer Amigos a este equipo</button></div>':'')+
      '<p class="small muted">Se guarda solo. Las fotos no se incluyen.</p>'+(CT.err?'<p class="note" role="alert">'+esc(CT.err)+'</p>':'')+
      '<div class="gbtns"><button type="button" class="btn ghost" data-ct="ya"'+(CT.busy?' disabled':'')+'>Guardar ahora</button><button type="button" class="btn ghost" data-ct="salir"'+(CT.busy?' disabled':'')+'>Cerrar sesión</button></div>'+
      more("ctmas","Más opciones",'<div class="gbtns">'+((s.f||"").indexOf("c")>=0?'<button type="button" class="btn ghost sm" data-ct="clave">Cambiar contraseña</button>':'')+'<button type="button" class="btn ghost sm" data-ct="borrar">Borrar cuenta</button></div>');}
  else{var g=ctGate();h='<p class="small muted">'+(g?'Entra y tu plan, tus registros y tus récords aparecen aquí.':'Si cambias o pierdes tu celular, entras y sigues donde te quedaste. Es gratis y opcional.')+'</p>'+
      '<div class="gbtns">'+(g?'':'<button type="button" class="btn pri" data-ct="crear">Crear cuenta</button>')+'<button type="button" class="btn '+(g?'pri':'ghost')+'" data-ct="entrar">'+(g?'Entrar a mi cuenta':'Ya tengo cuenta')+'</button></div>'+
      more("ctq","Qué se guarda y quién lo ve",'<p class="small muted">Tu plan, registros, pesos, medidas y ajustes, sin fotos. Se cifran en tu celular antes de subir. Con Face ID, huella o contraseña, solo tú los puedes abrir.'+(ctExtL().length?' Si entras solo con '+ctExtN()+' y no activas esa protección, quien administra la app podría abrirlos.':'')+'</p>');}
  return ajRow("Tu cuenta",st,h);}
function ctErrH(){return CT.err?'<p class="note" role="alert">'+esc(CT.err)+'</p>':'';}
function ctB1(k,t,pri,tag){return '<button type="button" class="btn '+(pri?'pri':'ghost')+'" data-ct="'+k+'"'+(CT.busy?' disabled':'')+'>'+t+(tag?' <span class="cttag">'+tag+'</span>':'')+'</button>';}
function ctNo(){return '<div class="gbtns"><button type="button" class="btn ghost sm" data-ct="no"'+(CT.busy?' disabled':'')+'>Cancelar</button></div>';}
function ctLnk(k,t){return '<button type="button" class="lgl small ctlnk" data-ct="'+k+'">'+t+'</button>';}
function ctOk(){return '<label class="bvc"><input type="checkbox" data-ctok="1"'+(CT.f.ok?' checked':'')+'> <span>Doy mi <b>consentimiento expreso</b> para guardar en la nube (Supabase, EE. UU.) una copia de mis registros, que incluye mis datos de salud, como dice el <button type="button" class="lgl" data-lg="p">Aviso de privacidad</button>.</span></label>';}
function ctJuntaTx(){return PF.BV?'<p class="small muted">Tus registros de este equipo se juntan con los de tu cuenta. El plan que queda es el de tu cuenta.</p>':'<p class="small muted">Al entrar se baja tu respaldo. Lee el <button type="button" class="lgl" data-lg="p">Aviso de privacidad</button>.</p>';}
function ctExtN(){return ctExtL().map(function(x){return CT_XN[x];}).join(" o ");}
/* botones para crear o entrar: la passkey primero */
function ctVias(m){var pk=ctPkPuede(),L=ctExtL();
  return '<div class="ctvias">'+(pk?ctB1(m==="crear"?"pk":"pke","Con Face ID o huella",1,m==="crear"?"Recomendado":""):'')+L.map(function(x){return ctB1("x-"+x,"Con "+CT_XN[x]);}).join("")+ctB1(m+"c","Con usuario y contraseña",!pk)+'</div>'+ctErrH()+
    (m==="crear"?(L.length?'<p class="small muted">'+ctExtN()+' le pasa a la app tu correo, tu nombre y tu foto. No los usamos para nada más que entrar.</p>':''):ctJuntaTx());}
function ctComo(s){var f=s.f||"",a=[];if(f.indexOf("x")>=0)a.push(f.indexOf("xa")>=0?"Microsoft":"Google");if(f.indexOf("p")>=0)a.push("Face ID o huella");if(f.indexOf("c")>=0)a.push("contraseña");return a.join(f.indexOf("x")>=0?" y ":" o ")||"tu cuenta";}
/* recomendar la protección: fuerte si el respaldo se puede abrir desde la nube, suave si solo falta la comodidad de la passkey */
function ctProtH(s){var f=s.f||"";if(f.indexOf("e")>=0)return '<div class="note ctprot"><p><b>Tu respaldo no está protegido.</b> Quien administra la app podría abrirlo. Te recomendamos mucho activar Face ID o huella: es un toque.</p><div class="ctvias">'+(ctPkPuede()?ctB1("pka","Activar Face ID o huella",1):'')+ctB1("protc","Proteger con una contraseña",!ctPkPuede())+'</div></div>';
  if(s.rn)return '<div class="note ctprot"><p>Entraste con tu clave de recuperación. Pon otra forma de entrar para no depender de ella.</p><div class="ctvias">'+(ctPkPuede()?ctB1("pka","Activar Face ID o huella",1):'')+(f.indexOf("c")>=0?ctB1("clave","Poner contraseña nueva",!ctPkPuede()):'')+'</div></div>';
  return f&&f.indexOf("p")<0&&ctPkPuede()?'<div class="ctvias">'+ctB1("pka","Entrar también con Face ID o huella",0,"Recomendado")+'</div>':'';}
function ctPinta(){var c=$("ctcard");if(c)c.innerHTML=ctCard();}
/* Hoy: invitación a crear cuenta cuando ya hay avance que perder (5 días con registros), y Amigos por traer */
function ctIntroHTML(){if(!ctPuede()||ctGate())return "";var s=ctGet();
  if(s){if(ctRecPend())return ctAviso("Guarda tu clave de recuperación","Sin ella puedes quedarte sin forma de entrar.","ver","Verla");
    if((s.f||"").indexOf("e")>=0){try{if(!localStorage.getItem("pvmui:ctpk"))return ctAviso("Protege tu respaldo","Activa Face ID o huella para que solo tú puedas abrir tus datos. Es un toque.","ver","Protegerlo",2);}catch(e){}}
    return s.am?ctAviso("Tus amigos están en tu otro equipo","Tráelos para seguir viendo sus entrenos aquí.","amigos","Traer Amigos"):"";}
  try{if(localStorage.getItem("pvmui:ctno"))return "";}catch(e){return "";}
  if(Object.keys(allDocs()).filter(function(k){return k.indexOf("d-")===0;}).length<5)return "";
  return ctAviso("No pierdas tu avance","Crea una cuenta gratis y, si cambias de celular, sigues donde te quedaste.","ver","Crear cuenta",1);}
/* Amigos, pantalla de entrada: quien cambió de celular recupera su perfil en vez de hacer otro */
function ctAmgHTML(){var s=ctOn()?ctGet():null;return s&&s.am?'<div class="card ctamg">'+ctAviso("Ya tienes un perfil de Amigos","Está en tu otro equipo. Tráelo con tus amigos y publicaciones en vez de hacer uno nuevo.","amigos","Traer Amigos a este equipo")+'</div>':"";}
function ctAviso(t,p,k,b,no){return '<h3>'+t+'</h3><p class="small muted">'+p+'</p><div class="gbtns"><button type="button" class="btn pri sm" data-ct="'+k+'">'+b+'</button>'+(no?'<button type="button" class="btn ghost sm" data-ct="'+(no===2?'ahorapk':'ahorano')+'">Ahora no</button>':'')+'</div>';}
function ctBaja(){var t="Plan de Volumen\nClave de recuperación: "+ctRecVer(CT.rec)+"\n\nCon esta clave entras si pierdes tus otras formas de entrar o cambias de marca de celular. No la compartas.\n",nm="plan-de-volumen-clave.txt";
  try{var f=new File([t],nm,{type:"text/plain"});if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(function(){});return;}}catch(e){}
  var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"text/plain"}));a.download=nm;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},2000);}
if(typeof document!=="undefined"){(function(){
  document.addEventListener("click",function(e){var b=e.target.closest("[data-ct]");if(!b||CT.busy)return;var k=b.dataset.ct;
    if(/^(crear|crearc|entrar|entrarc|olvide|clave|borrar|protc|extc)$/.test(k)){var u=CT.f.u||(k==="entrarc"&&ctGet()&&(ctGet().f||"").indexOf("c")>=0?ctGet().u:""),ok=/^(crearc|extc)$/.test(k)&&CT.f.ok;CT.f=u?{u:u}:{};if(ok)CT.f.ok=true;CT.err="";CT.p=k==="extc"?"extnc":k;ctPinta();return;}
    if(k==="pk")return ctCrear("p");if(k==="exte")return ctCrear("e");if(k==="pke")return ctEntrar("p");if(k==="pka")return ctPkAgrega();
    if(k.slice(0,2)==="x-")return ctExtVe(k.slice(2),CT.p);
    if(k==="no"){CT.p="";CT.f={};CT.pase="";CT.ext=null;CT.err="";CT.ver=false;ctPinta();}
    else if(k==="ver"){show("ajustes",{aj:"Tus datos"});var c=$("ctcard");if(c)c.scrollIntoView({block:"start"});}
    else if(k==="ahorano"){try{localStorage.setItem("pvmui:ctno","1");}catch(er){}renderIntro();}
    else if(k==="ahorapk"){try{localStorage.setItem("pvmui:ctpk","1");}catch(er){}renderIntro();}
    else if(k==="ya")ctSync({man:1});else if(k==="salir")ctSalir();else if(k==="amigos")ctAmigos();
    else if(k==="quita"){ctSet(null);CT.serr="";ctPinta();}
    else if(k==="copia"){if(navigator.clipboard)navigator.clipboard.writeText(ctRecVer(CT.rec)).then(function(){toast("Copiada. Pégala en Notas o en tu gestor de contraseñas");},function(){toast("No se pudo copiar. Anótala a mano");});}
    else if(k==="baja")ctBaja();
    else if(k==="recok"&&CT.recOk){CT.rec="";CT.recOk=false;ctRecPend("");ctPinta();}});
  document.addEventListener("submit",function(e){var f=e.target.closest("[data-ctform]");if(!f)return;e.preventDefault();var k=f.dataset.ctform;
    if(k==="crear")ctCrear("c");else if(k==="entrar")ctEntrar("c");else if(k==="olvide")ctEntrar("r");else if(k==="proteger")ctProteger("c");else if(k==="clave")ctCambiar();else if(k==="borrar")ctBorrar();});
  document.addEventListener("input",function(e){var k=e.target.dataset&&e.target.dataset.ctf;if(k)CT.f[k]=e.target.value;});
  document.addEventListener("change",function(e){var d=e.target.dataset;if(!d)return;if(d.ctver){CT.ver=e.target.checked;ctPinta();}else if(d.ctok)CT.f.ok=e.target.checked;else if(d.ctrec){CT.recOk=e.target.checked;ctPinta();}});
  document.addEventListener("visibilitychange",function(){if(!ctOn())return;ctSync();});
  window.addEventListener("online",function(){if(ctOn())ctSync();});
  setInterval(function(){if(!document.hidden&&ctOn())ctSync();},300000);
  setTimeout(function(){if(ctOn())ctSync();},1500);
  if(CTA_ON&&/[?&](code|error)=/.test(location.search))setTimeout(ctExtVuelve,0);
})();}
if(typeof module!=="undefined")module.exports={ctUs:ctUs,ctUsOk:ctUsOk,ctPwMal:ctPwMal,ctRecNorm:ctRecNorm,ctRecOk:ctRecOk,ctRecNueva:ctRecNueva,ctRecVer:ctRecVer,ctJunta:ctJunta};
