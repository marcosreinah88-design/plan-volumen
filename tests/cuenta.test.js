/* Cuenta con respaldo (src/cuenta.js): cifrado de ida y vuelta, contraseñas, Google y Microsoft, y juntar sin perder nada.
   Corre con `node tests/cuenta.test.js` (usa el Web Crypto de Node, el mismo estándar que el del navegador). */
"use strict";
const fs=require("fs"),path=require("path"),vm=require("vm"),assert=require("assert");
const rd=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8"),app=rd("src/app.js");
const corta=(a,b)=>{const i=app.indexOf(a),j=app.indexOf(b,i);assert(i>=0&&j>i,"no encontré "+a);return app.slice(i,j);};
const cx={crypto:globalThis.crypto,TextEncoder,TextDecoder,CompressionStream,DecompressionStream,Response,Blob,Uint8Array,btoa,atob,Date,console,GD:{},depSanDia:x=>x,vjSanDia:x=>x,pfSan:x=>x};
vm.createContext(cx);
vm.runInContext(corta("var DOCRE=","\n")+"\n"+corta("var BADK=","\nfunction ls")+"\n"+corta("function cp(","/* cuenta:")+"\n"+corta("function b64u(","function avCan")+"\n"+rd("src/cuenta.js"),cx);
let n=0;const ok=async(t,f)=>{await f();n++;console.log("ok  "+t);};
const J=x=>JSON.parse(JSON.stringify(x)),falla=async(p,m)=>{let e=null;try{await p;}catch(x){e=x;}assert(e,"debió fallar");if(m)assert.strictEqual(e.message,m);};
(async()=>{
const docs={weights:{e:[["2026-12-01",70.5]],_t:5},"d-2026-12-24":{day:"2026-12-24",m:{des:1},s:{curl:[[30,10,1]]},w:0,_t:9},perfil:{p:{BV:{x:"ñ é 日"}},_t:1}};
await ok("usuario y contraseña: qué sirve y qué no",()=>{
  assert(cx.ctUsOk(cx.ctUs("  Ana.92 ")));["ana","con espacio","ñandu","a".repeat(21),"a@b.com"].forEach(u=>assert(!cx.ctUsOk(cx.ctUs(u)),u));
  assert.strictEqual(cx.ctPwMal("corta","ana1"),"corta");
  ["1234567890","aaaaaaaaaaaa","abcabcabcabc","contraseña123","ana.92 hola","password2026"].forEach(p=>assert.strictEqual(cx.ctPwMal(p,"ana.92"),"facil",p));
  assert.strictEqual(cx.ctPwMal("nube taza limón","ana.92"),"");});
const raw=crypto.getRandomValues(new Uint8Array(32)),us="ana.92",pw="nube taza limón",prf=crypto.getRandomValues(new Uint8Array(32));let L,P,sobre;
await ok("contraseña, passkey, Google y Microsoft abren la misma llave; otra contraseña, otro usuario u otro secreto no",async()=>{
  const nb={u:us,s:cx.ctHex(prf)},D={c:await cx.ctDePw(pw,us),p:await cx.ctDeriva(prf,us,"p"),g:await cx.ctNbDe(nb,"g"),m:await cx.ctNbDe(nb,"m")};L={};
  for(const t in D){L[t]=await cx.ctForma(D[t],raw,us,t);assert(/^[\w-]{43}$/.test(L[t][0]));assert.deepStrictEqual([...await cx.ctAbre(D[t].k,L[t][1],cx.ctAAD(us,t))],[...raw]);}
  assert.strictEqual(new Set(Object.values(L).map(x=>x[0])).size,4);assert.strictEqual((await cx.ctDePw(pw,us)).a,D.c.a);
  const x=await cx.ctDePw(pw+"!",us);assert.notStrictEqual(x.a,D.c.a);await falla(cx.ctAbre(x.k,L.c[1],cx.ctAAD(us,"c")),"abrir");
  assert.notStrictEqual((await cx.ctDePw(pw,"otra.92")).a,D.c.a);assert.notStrictEqual((await cx.ctNbDe({u:us,s:"0".repeat(64)},"g")).a,D.g.a);
  await falla(cx.ctAbre(D.p.k,L.c[1],cx.ctAAD(us,"c")),"abrir");});
await ok("lo que se manda al servidor no trae la contraseña, los secretos ni la llave",()=>{
  const env=JSON.stringify(L);[pw,cx.b64u(raw),cx.b64u(prf),cx.ctHex(prf)].forEach(s=>assert(env.indexOf(s)<0));});
await ok("no existe una forma de entrar que deje la llave legible en la base, ni una clave de recuperación (Marcos, 24 dic)",()=>{
  const sql=rd("supabase/sql/cuentas.sql"),cu=rd("src/cuenta.js");assert.deepStrictEqual([...new Set(sql.match(/\bllave_[a-z]+\b/g))].sort(),["llave_c","llave_g","llave_m","llave_p","llave_x"]);
  assert(!/ctRec/.test(cu));assert.strictEqual((cu.match(/p_l:/g)||[]).length,2);assert(!/provider_token|\/auth\/v1\/authorize/.test(cu),"el permiso de Google o Microsoft no pasa por Supabase");});
await ok("archivo en la nube de la persona: se lee lo nuestro, en orden, y se ignora lo demás",()=>{
  const n=cx.ctNbNom("k0123456789abcdef","ab".repeat(32));assert.deepStrictEqual(J(cx.ctNbLee([n,"foto.jpg",null,n.replace("no-","NO-"),cx.ctNbNom("ana.92","0".repeat(64))])),[{u:"k0123456789abcdef",s:"ab".repeat(32)},{u:"ana.92",s:"0".repeat(64)}]);});
await ok("el usuario al azar es válido y no se repite",()=>{const a=cx.ctUsAzar();assert(cx.ctUsOk(a)&&a!==cx.ctUsAzar()&&/^k[0-9a-z]{16}$/.test(a));});
await ok("respaldo: ida y vuelta, sin nada legible, y con el formato que acepta el servidor",async()=>{
  sobre=await cx.ctSella(raw,us,docs);assert(/^1\.[01]\.[A-Za-z0-9_-]{16}\.[A-Za-z0-9_-]+$/.test(sobre));
  assert(!/weights|curl|perfil/.test(sobre+Buffer.from(sobre.split(".")[3],"base64url").toString("latin1")));
  assert.deepStrictEqual(J(await cx.ctDestapa(raw,us,sobre)),docs);});
await ok("respaldo alterado, de otro usuario o con otra llave: no se abre",async()=>{
  const i=sobre.length-20,m=sobre.slice(0,i)+(sobre[i]==="A"?"B":"A")+sobre.slice(i+1);
  await falla(cx.ctDestapa(raw,us,m),"abrir");await falla(cx.ctDestapa(raw,"otra.92",sobre),"abrir");
  await falla(cx.ctDestapa(crypto.getRandomValues(new Uint8Array(32)),us,sobre),"abrir");await falla(cx.ctDestapa(raw,us,"basura"),"abrir");});
await ok("juntar: no se pierde nada de ningún lado",()=>{
  const loc={weights:{e:[["2026-12-03",71]],_t:9},"d-2026-12-25":{day:"2026-12-25",m:{},s:{},w:0,_t:3}},R=J(cx.ctJunta(loc,docs,false,cx.mergeDocs));
  assert.deepStrictEqual(R.out.weights.e.map(x=>x[0]),["2026-12-01","2026-12-03"]);assert(R.out["d-2026-12-24"]&&R.out["d-2026-12-25"]&&R.sube);
  const Q=J(cx.ctJunta(R.out,R.out,false,cx.mergeDocs));assert(!Q.sube&&!Q.cambio.length,"ya juntos, no vuelve a subir");});
await ok("los mismos datos en otro orden no se vuelven a subir",async()=>{
  const x={cfg:{a:1,b:{c:2,d:[1,{e:1,f:2}]},_t:3}},y={cfg:{_t:3,b:{d:[1,{f:2,e:1}],c:2},a:1}},R=cx.ctJunta(x,y,false,cx.mergeDocs);
  assert(!R.sube&&!R.cambio.length);assert.strictEqual(await cx.ctHuella(x),await cx.ctHuella(y));});
await ok("Borrar mis datos: todo = borra la cuenta; solo este equipo = cierra la sesión; si la contraseña cambió, avisa",async()=>{
  let q=[],guard='{"u":"ana.92","k":"x","a":"y"}';cx.localStorage={getItem:k=>k==="pvmct:s"?guard:null,setItem:(k,v)=>{guard=v;},removeItem:()=>{guard=null;}};cx.NUBE={url:"x",pub:"x"};
  const rpc=cx.ctRpc;cx.ctRpc=async f=>{q.push(f);return {ok:true};};
  await cx.ctParaBorrar(false);assert.deepStrictEqual(q,["cta_salir"]);assert(guard);q=[];
  await cx.ctParaBorrar(true);assert.deepStrictEqual(q,["cta_borrar"]);assert.strictEqual(guard,null);
  guard='{"u":"ana.92","k":"x","a":"y"}';cx.ctRpc=async f=>{throw new Error(f==="cta_entrar"?"clave":"sin");};
  await falla(cx.ctParaBorrar(true),"cuenta-fuera");assert(guard);cx.ctRpc=rpc;});
await ok("al entrar en un equipo con un plan más nuevo, manda el plan de la cuenta; después, el más nuevo",()=>{
  const loc={perfil:{p:{BV:{x:"otro"}},_t:99}};
  assert.strictEqual(cx.ctJunta(loc,docs,true,cx.mergeDocs).out.perfil.p.BV.x,"ñ é 日");assert.strictEqual(cx.ctJunta(loc,docs,false,cx.mergeDocs).out.perfil.p.BV.x,"otro");});
await ok("claves que no son registros no entran",()=>{assert.deepStrictEqual(Object.keys(cx.ctJunta({"pvmgh:tok":{a:1}},{raro:{a:1}},false,cx.mergeDocs).out),[]);});
/* interruptor CTA_ON (src/legal.js): apagada, ni la app ni los textos hablan de la cuenta */
const lg=rd("src/legal.js").split("/* constancia del consentimiento */")[0],textos=(on,ex)=>vm.runInNewContext(lg.replace(/var CTA_ON=(true|false)/,"var CTA_ON="+on).replace(/var CTA_ID=\{.*?\}/,()=>{assert(/var CTA_ID=\{/.test(lg));return "var CTA_ID="+JSON.stringify(Object.fromEntries((ex||[]).map(x=>[x,"1"])));})+";[LEGAL_CORTO(),LEGAL_AVISO(),LEGAL_TERM()]").map(String);
const HABLA=/crea[srn]* una cuenta|tu cuenta(?! y asumes| y bajo)(?!<\/b>, con tu clave)|contraseña|respaldo cifrado|12 meses/i;
await ok("apagada: el aviso y los términos no mencionan la cuenta; prendida, los tres sí",()=>{
  textos(false).forEach((t,i)=>{const m=HABLA.exec(t);assert(!m,"texto "+i+": "+(m&&t.slice(Math.max(0,m.index-60),m.index+60)));});textos(true).forEach((t,i)=>assert(HABLA.test(t),"texto "+i));
  [true,false].forEach(o=>textos(o).forEach(t=>assert(!/undefined|ctT\(/.test(t))));});
await ok("Google y Microsoft: solo salen en los textos si están prendidos, y dicen dónde queda la llave y que no recibimos el correo; siempre recomiendan Face ID y nadie más abre el respaldo",()=>{
  textos(true).concat(textos(false,["google"])).forEach(t=>assert(!/Microsoft/.test(t)));
  textos(true,["google","azure"]).forEach((t,i)=>assert((i===2||/Google o Microsoft/.test(t)&&/Google Drive o tu OneDrive/.test(t)&&/no recibimos tu correo/.test(t))&&!/podría abrir/.test(t)&&/recomendamos mucho/.test(t)&&!/XN|XD/.test(t)&&!/recuperación/.test(t)));
  textos(true,["google"]).forEach(t=>assert(!/Microsoft|OneDrive|XN|XD/.test(t)));});
await ok("apagada no se ofrece ni se sincroniza nada; no se prende sin subir LEGAL_V (hay que volver a pedir aceptar)",()=>{
  Object.assign(cx,{PWA:true,ghOn:()=>false,niaToken(){},PF:{BV:{}}});cx.window=cx;cx.CTA_ON=false;
  assert(!cx.ctPuede()&&!cx.ctOn()&&cx.ctHTML()===""&&cx.ctIntroHTML()===""&&cx.ctAmgHTML()==="");cx.CTA_ON=true;assert(cx.ctPuede());
  const L=require("../src/legal.js");assert(!L.CTA_ON&&!L.CTA_EXT.length||L.LEGAL_V>"2026-12-24c","sube LEGAL_V y LEGAL_F al prender la cuenta");});
console.log("\n"+n+" pruebas, 0 fallas");
})().catch(e=>{console.error(e);process.exit(1);});
