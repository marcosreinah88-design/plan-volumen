/* Pruebas de deportes (src/deportes.js): limpieza del plan y del día, y cómo se juntan dos copias. Correr: node tests/deportes.test.js */
var D=require("../src/deportes.js");
var n=0,f=[];function ok(c,m){n++;if(!c)f.push(m);}
var P=D.depSanPlan({nat:{d:["jue","mar","mar","xyz"],min:45,h:"07:30"},fut:{d:"lun",min:9999,h:"25:00"},hack:{d:["lun"]},ten:"no"});
ok(JSON.stringify(P.nat)==='{"d":["mar","jue"],"min":45,"h":"07:30"}',"días en orden, sin repetir ni inventados: "+JSON.stringify(P.nat));
ok(P.fut&&P.fut.d.length===0&&P.fut.min===60&&P.fut.h==="","minutos y hora fuera de rango se corrigen: "+JSON.stringify(P.fut));
ok(!P.hack&&!P.ten,"solo deportes de la lista y con forma de objeto");
ok(D.depSanPlan(null)===null&&D.depSanPlan([1])===null,"nada raro pasa");
var big={};D.DEPL().forEach(function(x){big[x[0]]={d:["lun"],min:60,h:""};});ok(Object.keys(D.depSanPlan(big)).length===8,"máximo 8 deportes");
var Dd=D.depSanDia({nat:60,fut:0,bas:-1,ten:30.5,pad:"60",xxx:20,cor:601});
ok(JSON.stringify(Dd)==='{"nat":60,"fut":0}',"día: solo minutos enteros 0–600 de deportes de la lista: "+JSON.stringify(Dd));
ok(D.depSanDia({bas:-1})===null,"día sin nada válido → nada");
var J=D.depJunta({nat:0,fut:90},{nat:60,ten:30});
ok(J.nat===0&&J.fut===90&&J.ten===30,"juntar: gana la copia nueva (quitado = 0) y se agrega lo que falte: "+JSON.stringify(J));
ok(D.depJunta(null,{bas:45}).bas===45&&D.depJunta(null,null)===null,"juntar con una copia vacía");
ok(D.depMinTx(60)==="1 h"&&D.depMinTx(90)==="1 h 30 min"&&D.depMinTx(45)==="45 min","minutos en palabras");
ok(D.DEPL().every(function(x){return /^[a-z]{3}$/.test(x[0])&&x[1]&&x[2];}),"cada deporte con clave, nombre e ícono");
["nat","ten","pad","bas","fut"].forEach(function(k){ok(D.DEPL().some(function(x){return x[0]===k;}),"está "+k);});
console.log(f.length?"FALLAS ("+f.length+" de "+n+"):\n"+f.join("\n"):"deportes: "+n+" pruebas bien");process.exit(f.length?1:0);
