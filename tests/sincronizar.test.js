/* Juntar dos copias de tus registros (sincronización): lo borrado no regresa, el récord corregido no vuelve y el menú elegido no se pierde.
   Toma de src/app.js solo las funciones de guardado (sanDoc, mergeDocs), sin navegador. */
"use strict";
const fs=require("fs"),path=require("path"),vm=require("vm"),assert=require("assert");
const s=fs.readFileSync(path.join(__dirname,"..","src","app.js"),"utf8");
const corta=(a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,"no encontré "+a);return s.slice(i,j);};
const src=corta("var BADK=","\nfunction ls")+"\n"+corta("function cp(","/* cuenta:");
const cx={GD:{},obj:null,depSanDia:x=>x,vjSanDia:x=>x,pfSan:x=>x};vm.createContext(cx);vm.runInContext(src,cx);
const J=x=>JSON.parse(JSON.stringify(x)),mg=(k,a,b)=>J(cx.mergeDocs(k,J(a),J(b)));
let n=0;const ok=(t,f)=>{f();n++;console.log("ok  "+t);};

ok("menú con índice alto se conserva; uno inválido no",()=>{
  assert.strictEqual(cx.sanDoc("d-2026-12-22",{mn:7,m:{},s:{}}).mn,7);
  [-1,1.5,"2",100].forEach(v=>assert.strictEqual(cx.sanDoc("d-2026-12-22",{mn:v}).mn,undefined));});
const viejo={e:[["2026-12-01",70],["2026-12-03",71]],_t:10};
ok("pesada borrada no regresa, en cualquier orden",()=>{
  const b={e:[["2026-12-01",70]],dl:{"2026-12-03":20},_t:20};
  for(const m of [mg("weights",viejo,b),mg("weights",b,viejo)])assert.deepStrictEqual(m.e,[["2026-12-01",70]]);
  /* aunque el otro equipo haya anotado algo después */
  const m=mg("weights",{e:viejo.e.concat([["2026-12-05",72]]),_t:30},b);assert.deepStrictEqual(m.e.map(x=>x[0]),["2026-12-01","2026-12-05"]);});
ok("si la vuelves a anotar, se queda",()=>{
  const b={e:[["2026-12-01",70]],dl:{"2026-12-03":20},_t:20},c={e:[["2026-12-01",70],["2026-12-03",70.5]],dl:{"2026-12-03":-40},_t:40};
  for(const m of [mg("weights",b,c),mg("weights",c,b)])assert.deepStrictEqual(m.e[1],["2026-12-03",70.5]);});
ok("pesadas sin borrar se juntan como siempre",()=>{
  const m=mg("weights",viejo,{e:[["2026-12-07",72]],_t:5});assert.strictEqual(m.e.length,3);assert.strictEqual(m.dl,undefined);});
ok("dl raro se limpia",()=>{const o=cx.sanDoc("weights",{e:[],dl:{x:1,"2026-12-03":"a","2026-12-04":5}});assert.deepStrictEqual(J(o.dl),{"2026-12-04":5});});
ok("récord corregido le gana a la copia con el error; el mayor real gana",()=>{
  const mal={curl:{n:"Curl",kg:1000,r:10,e:1333.3,d:"2026-12-03"},_t:10},bien={curl:{n:"Curl",kg:100,r:10,e:133.3,d:"2026-12-03",x:["2026-12-03",1333.3]},_t:20};
  for(const m of [mg("best",mal,bien),mg("best",bien,mal)])assert.strictEqual(m.curl.e,133.3);
  const otro={curl:{n:"Curl",kg:110,r:10,e:146.7,d:"2026-12-10"},_t:5},m=mg("best",bien,otro);assert.strictEqual(m.curl.e,146.7);
  assert.strictEqual(mg("best",m,mal).curl.e,146.7);});
console.log("\n"+n+" pruebas, 0 fallas");
