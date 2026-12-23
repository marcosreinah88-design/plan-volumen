/* Embarazo o lactancia: el gym lleva aviso y la dieta dice lo que no incluye (auditoría científica, 22 dic 2026). */
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path"),S=f=>fs.readFileSync(path.join(__dirname,"..","src",f),"utf8");
const {GR_EMB}=require("../src/gen-rutina.js"),P=require("../src/platillos.js"),{genDieta}=require("../src/gen-dieta.js");
let n=0;const ok=(t,c)=>{assert(c,t);n++;};
["médico","boca arriba","respiración","sangrado","dolor en el pecho","Lactancia"].forEach(w=>ok("aviso de gym: "+w,GR_EMB.includes(w)));
ok("sale en Entreno",/PF\.BV\.r\.emb[^\n]*GR_EMB/.test(S("app.js")));
ok("sale al armar el plan",/bvR\.emb&&bvR\.sexo!=="h"\)rt\+=[^\n]*GR_EMB/.test(S("bienvenida.js")));
const b={sexo:"m",edad:29,peso:62,estatura:163,nivel:1,dias:3,objetivo:"mantener",comidas:4,polvo:true,alergias:[],fuera:[],embarazo:true,scoff:0},g=o=>genDieta(Object.assign({},b,o),P).notas.join(" ");
ok("dice las calorías extra",/340/.test(g())&&/450/.test(g())&&/330 a 400/.test(g()));
ok("sin números no salen calorías",!/340|450|330/.test(g({scoff:3}))&&/cuarto mes/.test(g({scoff:3})));
ok("sin embarazo no sale",!/340/.test(g({embarazo:false})));
console.log("embarazo: "+n+" pruebas bien");
