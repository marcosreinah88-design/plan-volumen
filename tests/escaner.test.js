/* Pruebas del escáner de productos (src/escaner.js) y del lector (escaner/). Correr: node tests/escaner.test.js */
"use strict";
const fs=require("fs"),path=require("path"),vm=require("vm"),R=path.join(__dirname,".."),E=require("../src/escaner.js"),app=fs.readFileSync(path.join(R,"src","app.js"),"utf8");
let n=0;const f=[],ok=(c,m)=>{n++;if(!c)f.push(m);},J=x=>JSON.parse(JSON.stringify(x));
/* código */
ok(E.prCod("3017620422003")==="3017620422003"&&E.prCod(" 3017-6204 22003")==="3017620422003","EAN-13");
ok(E.prCod("3017620422004")===""&&E.prCod("3107620422003")==="","dígito verificador malo o números volteados");
ok(E.prCod("036000291452")==="0036000291452"&&E.prCod("96385074")==="96385074"&&E.prCod("00036000291452")==="0036000291452","UPC-A, EAN-8 y 14 dígitos");
ok([null,"","abc","123","<b>",{}].every(x=>E.prCod(x)===""),"basura");
ok(E.prTienda("2012345000008")&&E.prTienda("0212345000008")&&!E.prTienda("7501055300075")&&!E.prTienda("0036000291452"),"códigos de la tienda");
/* respuesta de Open Food Facts */
const P=(N,x)=>({status:1,product:Object.assign({product_name:"Yogur <b>griego</b>",brands:"Uno, Dos",nutriments:N},x)});
let x=E.prOFF(P({"energy-kcal_100g":97,"proteins_100g":"9.5","carbohydrates_100g":4,"fat_100g":5},{serving_quantity:"150",quantity:"900 g"}));
ok(x.k===97&&x.p===9.5&&x.h===4&&x.l===5&&x.po===150&&x.u==="g"&&x.b==="Uno"&&!/[<>]/.test(x.n),"completo: "+JSON.stringify(x));
ok(E.prOFF(P({"energy_100g":418.4,"proteins_100g":0,"carbohydrates_100g":0,"fat_100g":0})).k===100,"kJ a kcal");
ok(E.prOFF(P({"energy-kcal_100g":42},{quantity:"355 ml"})).u==="ml"&&E.prOFF(P({},{quantity:"1 L"})).u==="ml"&&E.prOFF(P({},{quantity:"250 g",product_quantity_unit:"g"})).u==="g"&&E.prOFF(P({},{serving_quantity_unit:"g",quantity:"1 l"})).u==="g","líquidos");
x=E.prOFF(P({"energy-kcal_100g":42,"proteins_100g":900}));ok(x.p===null&&x.h===null&&x.l===null,"lo que falta o es imposible queda vacío, no en 0");
ok(E.prOFF({status:0})===null&&E.prOFF(null)===null&&E.prOFF({status:1,product:null})===null&&E.prOFF({product:{nutriments:"x"}}).k===null,"no encontrado");
/* copia de México */
const MX=fs.readFileSync(path.join(R,"escaner","mx.txt"),"utf8"),ML=MX.trim().split("\n");
ok(/^# \d{4}-\d\d-\d\d \d+ .*Open Food Facts.*ODbL/.test(ML[0])&&+ML[0].split(" ")[2]===ML.length-1&&ML.length>10000,"mx.txt: primera línea con fecha, cuántos y licencia");
ok(new Set(ML.slice(1).map(l=>l.split("\t")[0])).size===ML.length-1,"mx.txt: sin repetidos");
{const mal=ML.slice(1).filter(l=>{const c=l.split("\t")[0];return E.prCod(c)!==c||E.prTienda(c)||/[<>"'`\\]/.test(l);});ok(!mal.length,"mx.txt: códigos y textos limpios: "+mal.slice(0,3).join(" / "));
 const nul=ML.slice(1).filter((l,i)=>i%25===0&&!E.prMx(MX,l.split("\t")[0]));ok(!nul.length,"mx.txt: se lee cada producto: "+nul.slice(0,3).join(" / "));}
{const t="# x\n7501055300075\tUno\tMarca\t42\t0\t10.6\t0\t\tm\t250\n96385074\tDos\t\t100\t1\t2\t3\n",a=E.prMx(t,"7501055300075"),b=E.prMx(t,"96385074");
 ok(a.u==="ml"&&a.po===250&&a.f===null&&a.k===42&&b.n==="Dos"&&b.u==="g"&&!b.po&&E.prMx(t,"5300075")===null&&E.prMx("",  "96385074")===null,"renglón a producto: "+JSON.stringify([a,b]));}
/* kcal contra gramos */
ok(E.prCuadra({k:539,p:6.3,h:57.5,l:30.9,f:0})&&E.prCuadra({k:0,p:0,h:0,l:0})&&E.prCuadra({k:370,p:13,h:60,l:7,f:10})&&E.prCuadra({k:340,p:13,h:67,l:7,f:27}),"cuadra, con la fibra dentro o fuera");
ok(!E.prCuadra({k:97,p:30,h:40,l:20})&&!E.prCuadra({k:2252,p:6,h:57,l:31})&&!E.prCuadra({k:20,p:50,h:50,l:50}),"no cuadra");
ok(JSON.stringify(E.prDe({k:97,p:9.5,h:4,l:5},150))==='{"k":146,"p":14.3,"h":6,"l":7.5}',"porción: "+JSON.stringify(E.prDe({k:97,p:9.5,h:4,l:5},150)));
/* formulario */
const Z=(F,g,e)=>({F:Object.assign({n:"Barra",u:"g",por:"100",k:"400",p:"20",h:"40",l:"15"},F),g:g,edit:e!==false});
let r=E.prLee(Z({por:"50",k:"200",p:"10",h:"20",l:"7,5"},"50"));ok(r.x.k===400&&r.x.p===20&&r.x.l===15&&r.g===50,"etiqueta por porción de 50 g y coma decimal");
ok(typeof E.prLee(Z({n:" "},"50"))==="string"&&typeof E.prLee(Z({p:""},"50"))==="string"&&typeof E.prLee(Z({por:"0"},"50"))==="string"&&typeof E.prLee(Z({p:"60",h:"60"},"50"))==="string"&&typeof E.prLee(Z({k:"2000"},"50"))==="string"&&E.prLee(Z({},"")).falta&&E.prLee(Z({},"-3")).falta,"pide lo que falta o no puede ser");
/* limpieza */
const pr={n:"Uno",k:100,p:10,h:10,l:2,u:"g",o:"off",us:5,_t:5};
let s=E.prSan({"3017620422003":Object.assign({malo:1},pr),"x":pr,"__proto__x":pr,"96385074":{n:"a",k:"x"},mabc1234:Object.assign({},pr,{n:"<img src=x>"}),"7501055300075":{del:1,n:"x",_t:3}});
ok(Object.keys(s).length===3&&!("malo" in s["3017620422003"])&&!/[<>]/.test(s.mabc1234.n)&&JSON.stringify(s["7501055300075"])==='{"del":1,"_t":3}',"limpia productos: "+JSON.stringify(s));
const L={};for(let i=0;i<E.PR_MAX+20;i++)L["m"+String(100000+i)]=Object.assign({},pr,{us:i,_t:i});s=E.prSan(L);ok(Object.keys(s).length===E.PR_MAX&&!s.m100000&&s["m"+(100000+E.PR_MAX+19)],"tope: se van los más viejos");
ok(E.prSanDia({pabc1234:{n:"a",g:50,u:"g",k:10,p:1,h:1,l:0,r:"cen",c:"3017620422003",t:1},pabc1235:0,otro:{n:"a"},pabc1236:{n:"a",g:0,k:1,p:1,h:1,l:1}}).pabc1235===0&&E.prSanDia({})===null&&E.prSanDia([])===null,"limpia el día");
/* documento, sincronizar y totales, con el código de la app */
const corta=(a,b)=>{const i=app.indexOf(a),j=app.indexOf(b,i);if(i<0||j<=i)throw new Error("no encontré "+a);return app.slice(i,j);};
const cx=Object.assign({GD:{},depSanDia:x=>x,vjSanDia:x=>x,depJunta:(a,b)=>a||b},E);vm.createContext(cx);
vm.runInContext(corta("var BADK=","\nfunction ls")+"\n"+corta("function cp(","/* cuenta:"),cx);
const it=(k,r)=>Object.assign({n:"a",g:50,u:"g",k:k,p:5,h:1,l:0,t:1},r?{r:r}:{});
let D=J(cx.mergeDocs("d-2026-12-23",{m:{},s:{},pr:{paaaaaa:it(100)},_t:1},{m:{},s:{},pr:{pbbbbbb:it(50)},_t:2}));ok(D.pr.paaaaaa&&D.pr.pbbbbbb,"se juntan los de los dos equipos");
[[1,2],[2,1]].forEach(t=>{D=J(cx.mergeDocs("d-2026-12-23",{m:{},s:{},pr:{paaaaaa:it(100)},_t:t[0]},{m:{},s:{},pr:{paaaaaa:0},_t:t[1]}));ok(D.pr.paaaaaa===0,"lo quitado no regresa");});
D=J(cx.mergeDocs("prod",{e:{"96385074":Object.assign({},pr,{n:"Viejo",_t:1})},_t:9},{e:{"96385074":Object.assign({},pr,{n:"Nuevo",_t:2})},_t:3}));ok(D.e["96385074"].n==="Nuevo"&&D._t===9,"producto: gana el más nuevo");
ok(/\|prod\)\$\//.test(app),"prod entra en el respaldo y la sincronización");
const dd={m:{com:true},oc:{},pr:{}};
Object.assign(cx,{DV:()=>({ORDER:["com","cen"],T:{}}),dayDoc:()=>dd,mealKP:()=>({k:900,p:40}),BAT:{kcal:120,p:21}});
vm.runInContext(corta("var OCF=","/* ================= HOY"),cx);
const m=()=>{const q=cx.mealsDone(0);return [q.n,q.kc,q.p].join();};
ok(m()==="1,900,40","sin productos, como siempre: "+m());
dd.pr.paaaaaa=it(100);ok(m()==="1,1000,45","extra suma: "+m());
dd.pr.pbbbbbb=it(300,"cen");dd.m.cen=true;ok(m()==="2,1300,50","en vez de la cena: cuenta el producto y no el plan: "+m());
dd.m.cen=false;ok(m()==="1,1300,50","desmarcar la comida no borra lo anotado: "+m());
dd.pr.pbbbbbb=0;ok(m()==="1,1000,45","quitado: "+m());
/* lector de verdad (el mismo .wasm que se publica): dibuja códigos con ruido, chicos y volteados */
const D7={L:["0001101","0011001","0010011","0111101","0100011","0110001","0101111","0111011","0110111","0001011"]};D7.R=D7.L.map(x=>x.replace(/./g,c=>c==="0"?"1":"0"));D7.G=D7.R.map(x=>[...x].reverse().join(""));
const PAR=["LLLLLL","LLGLGG","LLGGLG","LLGGGL","LGLLGG","LGGLLG","LGGGLL","LGLGLG","LGLGGL","LGGLGL"];
const ean=c=>"101"+[...c.slice(1,7)].map((d,i)=>D7[PAR[+c[0]][i]][+d]).join("")+"01010"+[...c.slice(7)].map(d=>D7.R[+d]).join("")+"101";
function img(c,o){const b=ean(c),W=800,H=400,d=new Uint8ClampedArray(W*H*4),px=o.px,w=b.length*px,a=(o.g||0)*Math.PI/180;let s=7;const az=()=>(s=(s*16807)%2147483647)/2147483647-0.5;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){let t=0;for(let q=0;q<4;q++){const X=x+q/4-W/2,Y=y-H/2,u=X*Math.cos(a)+Y*Math.sin(a)+w/2,v=-X*Math.sin(a)+Y*Math.cos(a);t+=Math.abs(v)<90&&u>=0&&u<w&&b[Math.floor(u/px)]==="1"?40:215;}
    const i=(y*W+x)*4,g=t/4+az()*(o.r||0);d[i]=d[i+1]=d[i+2]=g;d[i+3]=255;}
  return {data:d,width:W,height:H};}
(async()=>{const V=path.join(R,"escaner","zx-3.1.9"),c2={console,setTimeout,clearTimeout,URL,TextDecoder,TextEncoder,WebAssembly,Uint8Array,Uint8ClampedArray,performance,ImageData:class{},Blob:class{}};c2.self=c2.globalThis=c2;vm.createContext(c2);
  vm.runInContext(fs.readFileSync(path.join(V,"zxing.js"),"utf8")+";this.ZX=ZXingWASM",c2);
  c2.ZX.prepareZXingModule({overrides:{wasmBinary:fs.readFileSync(path.join(V,"zxing_reader.wasm"))}});
  const OP={formats:["EAN13","EAN8","UPCA","UPCE"],tryHarder:true,tryRotate:true,tryInvert:false,maxNumberOfSymbols:1};
  for(const o of [{px:4},{px:2.2,r:40},{px:3,r:30,g:8},{px:3,g:90},{px:3,g:180,r:30}]){const I=img("7501055300075",o),q=Object.assign(Object.create(c2.ImageData.prototype),I),L=await c2.ZX.readBarcodes(q,OP);
    ok(L[0]&&L[0].text==="7501055300075","lee "+JSON.stringify(o)+": "+(L[0]&&L[0].text));}
  const I=img("7501055300075",{px:0.01,r:60}),L=await c2.ZX.readBarcodes(Object.assign(Object.create(c2.ImageData.prototype),I),OP);ok(!L.length,"sin código no inventa uno");
  const h=fs.readFileSync(path.join(R,"index.html"),"utf8");ok(/var PR_V="[0-9a-f]{10}",PR_DV="[0-9a-f]{10}"/.test(h),"index.html trae la huella del lector");
  console.log(f.length?"FALLAS ("+f.length+" de "+n+"):\n"+f.join("\n"):"escáner: "+n+" pruebas bien");process.exit(f.length?1:0);
})().catch(e=>{console.log("FALLA",e);process.exit(1);});
