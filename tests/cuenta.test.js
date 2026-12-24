/* Cuenta con respaldo (src/cuenta.js): cifrado de ida y vuelta, contraseñas, clave de recuperación y juntar sin perder nada.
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
await ok("clave de recuperación: 25 letras al azar, distinta cada vez y se puede escribir con guiones, minúsculas u O por 0",()=>{
  const a=cx.ctRecNueva(),b=cx.ctRecNueva();assert(cx.ctRecOk(a)&&a!==b);assert.strictEqual(cx.ctRecVer(a).length,29);
  assert.strictEqual(cx.ctRecNorm(cx.ctRecVer(a).toLowerCase().replace(/0/g,"o").replace(/1/g,"l")),a);assert(!cx.ctRecOk("CORTA"));});
const raw=crypto.getRandomValues(new Uint8Array(32)),us="ana.92",pw="nube taza limón",prf=crypto.getRandomValues(new Uint8Array(32));let L,P,sobre;
await ok("contraseña, passkey y clave de recuperación abren la misma llave; otra contraseña, otro usuario u otra passkey no",async()=>{
  L=await cx.ctFormas(await cx.ctDePw(pw,us),"c",raw,us);const dp=await cx.ctDeriva(prf,us,"p");P=await cx.ctForma(dp,raw,us,"p");
  const c=await cx.ctDePw(pw,us),r=await cx.ctDeRec(L.rec),vals=[L.l.c[0],L.l.r[0],P[0]];
  assert.strictEqual(c.a,L.l.c[0]);assert.strictEqual(r.a,L.l.r[0]);vals.forEach(v=>assert(/^[\w-]{43}$/.test(v)));assert.strictEqual(new Set(vals).size,3);
  for(const [d,w,t] of [[c,L.l.c,"c"],[r,L.l.r,"r"],[dp,P,"p"]])assert.deepStrictEqual([...await cx.ctAbre(d.k,w[1],cx.ctAAD(us,t))],[...raw]);
  const x=await cx.ctDePw(pw+"!",us);assert.notStrictEqual(x.a,c.a);await falla(cx.ctAbre(x.k,L.l.c[1],cx.ctAAD(us,"c")),"abrir");
  assert.notStrictEqual((await cx.ctDePw(pw,"otra.92")).a,c.a);assert.notStrictEqual((await cx.ctDeriva(crypto.getRandomValues(new Uint8Array(32)),us,"p")).a,dp.a);
  await falla(cx.ctAbre(dp.k,L.l.c[1],cx.ctAAD(us,"c")),"abrir");});
await ok("lo que se manda al servidor no trae la contraseña, el secreto de la passkey, la clave ni la llave",()=>{
  const env=JSON.stringify([L.l,P]);[pw,L.rec,cx.b64u(raw),cx.b64u(prf)].forEach(s=>assert(env.indexOf(s)<0));});
await ok("no existe una forma de entrar que deje la llave legible en la base (Marcos: quítame la capacidad de verlos)",()=>{
  const sql=rd("supabase/sql/cuentas.sql"),cu=rd("src/cuenta.js");assert.deepStrictEqual([...new Set(sql.match(/\bllave_[a-z]+\b/g))].sort(),["llave_c","llave_p","llave_r","llave_x"]);
  assert(!/p_[a-z]*:\s*b64u\(raw\)|\[d\.a,\s*b64u\(raw\)\]/.test(cu));});
await ok("el usuario al azar (passkey, Google, Microsoft) es válido y no se repite",()=>{const a=cx.ctUsAzar();assert(cx.ctUsOk(a)&&a!==cx.ctUsAzar()&&/^k[0-9a-z]{16}$/.test(a));});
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
const lg=rd("src/legal.js").split("/* constancia del consentimiento */")[0],textos=(on,ex)=>vm.runInNewContext(lg.replace(/var CTA_ON=(true|false)/,"var CTA_ON="+on).replace(/var CTA_EXT=\[.*?\]/,"var CTA_EXT="+JSON.stringify(ex||[]))+";[LEGAL_CORTO(),LEGAL_AVISO(),LEGAL_TERM()]").map(String);
const HABLA=/crea[srn]* una cuenta|tu cuenta(?! y asumes| y bajo)(?!<\/b>, con tu clave)|clave de recuperación|contraseña|respaldo cifrado|12 meses/i;
await ok("apagada: el aviso y los términos no mencionan la cuenta; prendida, los tres sí",()=>{
  textos(false).forEach((t,i)=>{const m=HABLA.exec(t);assert(!m,"texto "+i+": "+(m&&t.slice(Math.max(0,m.index-60),m.index+60)));});textos(true).forEach((t,i)=>assert(HABLA.test(t),"texto "+i));
  [true,false].forEach(o=>textos(o).forEach(t=>assert(!/undefined|ctT\(/.test(t))));});
await ok("Google y Microsoft: solo salen en los textos si están prendidos, y dicen que el correo se borra; siempre recomiendan Face ID y nadie más abre el respaldo",()=>{
  textos(true).concat(textos(false,["google"])).forEach(t=>assert(!/Microsoft/.test(t)));
  textos(true,["google","azure"]).forEach((t,i)=>assert((i===2||/Google o Microsoft/.test(t)&&/se borran al momento/.test(t))&&!/podría abrir/.test(t)&&/recomendamos mucho/.test(t)&&!/XN/.test(t)));
  textos(true,["google"]).forEach(t=>assert(!/Microsoft|XN/.test(t)));});
await ok("apagada no se ofrece ni se sincroniza nada; no se prende sin subir LEGAL_V (hay que volver a pedir aceptar)",()=>{
  Object.assign(cx,{PWA:true,ghOn:()=>false,niaToken(){},PF:{BV:{}}});cx.window=cx;cx.CTA_ON=false;
  assert(!cx.ctPuede()&&!cx.ctOn()&&cx.ctHTML()===""&&cx.ctIntroHTML()===""&&cx.ctAmgHTML()==="");cx.CTA_ON=true;assert(cx.ctPuede());
  const L=require("../src/legal.js");assert(!L.CTA_ON&&!L.CTA_EXT.length||L.LEGAL_V>"2026-12-24b","sube LEGAL_V y LEGAL_F al prender la cuenta");});
console.log("\n"+n+" pruebas, 0 fallas");
})().catch(e=>{console.error(e);process.exit(1);});
