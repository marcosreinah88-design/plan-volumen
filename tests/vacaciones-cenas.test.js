/* Vacaciones, solo cenas: h1v/h2v llevan lo mismo que h1/h2 menos la comida, sin cambiar las cenas. */
"use strict";
const fs=require("fs"),path=require("path"),vm=require("vm"),assert=require("assert");
const src=fs.readFileSync(path.join(__dirname,"..","src","diet.js"),"utf8")+"\n;this.N2=N2;";
const cx={PF:{H1:{},H2:{},TX:{},DCL:[]},fromIso:s=>new Date(s+"T00:00"),console};vm.createContext(cx);vm.runInContext(src,cx);
const M=cx.N2.MENUS.slice(0,3),plano=L=>{const o={};L.forEach(g=>g[1].forEach(it=>o[g[0]+"|"+it[0]]={q:it[1],u:it[2]||""}));return o;};
/* lo que solo usa la comida de cada menú: no debe salir */
const FUERA=[/res molida|arroz|frijol|jitomate|cebolla|chile/i,/^(?!.*pan).*pasta|parmesano|calabacita|champi|triturado/i,/pechuga|arroz|brócoli|soya/i];
let n=0;const ok=(t,f)=>{f();n++;console.log("ok  "+t);};
M.forEach((m,i)=>[["h1","h1v",4],["h2","h2v",3]].forEach(([a,b,c])=>ok(m.n+" "+b,()=>{
  const A=plano(m[a].shop),B=plano(m[b].shop);assert(Object.keys(B).length);
  Object.keys(B).forEach(k=>{assert(!FUERA[i].test(k.split("|")[1]),k+" es de la comida");
    if(B[k].q==null)return;assert(A[k],k+" no está en la lista completa");assert.strictEqual(B[k].u,A[k].u);assert(B[k].q<=A[k].q,k);});
  assert(m[b].min<m[a].min);assert.strictEqual(m[b].steps[m[b].steps.length-1][1],"Listo.");
  const cenas=m[b].store.reduce((s,r)=>s+ +r[0].match(/· (\d)/)[1],0);assert.strictEqual(cenas,c);})));
ok("cantidades por cena iguales en las dos mitades",()=>{
  const q=(i,h,k)=>plano(M[i][h].shop)[k].q;
  [[0,"Cereales y tubérculos|Tortillas de harina chicas",6],[0,"Proteína|Queso Oaxaca",35],[0,"Proteína|Pechuga de pollo sin piel",30],[0,"Fruta y verdura|Champiñones",70],
   [1,"Proteína|Res molida 90/10",80],[1,"Cereales y tubérculos|Papa",.5],[1,"Cereales y tubérculos|Pan de hamburguesa",1],
   [2,"Cereales y tubérculos|Pasta",150],[2,"Proteína|Queso parmesano",5],[2,"Fruta y verdura|Jitomate",2],[2,"Fruta y verdura|Champiñones",50]]
   .forEach(([i,k,x])=>{assert.strictEqual(q(i,"h1v",k),4*x,k);assert.strictEqual(q(i,"h2v",k),3*x,k);});});
console.log("\n"+n+" pruebas, 0 fallas");
