/* Peso sugerido (sugFor y repMas en src/app.js): doble progresión y pesos ligeros. Correr: node tests/peso-sugerido.test.js */
"use strict";
const fs=require("fs"),path=require("path"),vm=require("vm"),app=fs.readFileSync(path.join(__dirname,"..","src","app.js"),"utf8");
let n=0;const f=[],ok=(c,m)=>{n++;if(!c)f.push(m);};
const i=app.indexOf("var STEP=5;"),j=app.indexOf("/* ===== estancamiento por ejercicio",i);if(i<0||j<=i)throw new Error("no encontré sugFor");
const C={bl:{wk:1},pz:null,blockInfo:()=>C.bl,woDate:()=>0,iso:()=>"2026-12-23",pzBetween:()=>C.pz,ogRound:x=>Math.round(x/5)*5,wTx:v=>v+" lb",stTx:()=>"5 lb",LB:2.20462,BASEKG:70,e1rm:(k,r)=>k*(1+r/30)};
vm.createContext(C);vm.runInContext(app.slice(app.indexOf("var ASX="),app.indexOf("function dcol(k)")),C);vm.runInContext(app.slice(i,j),C);
const E={sr:"3 × 12–20"},s=(w,r,e)=>C.sugFor(e||E,{d:"2026-12-16",s:r.map(x=>[w,x])},3,0,0);
/* ligeros: el tope no basta, hacen falta 2 reps más en todas */
ok(s(15,[20,20,20]).k==="eq"&&s(15,[20,20,20]).w===15&&/22 reps/.test(s(15,[20,20,20]).t),"15 lb en el tope: pide 22");
ok(s(15,[22,22,21]).k==="eq","una serie con 21 no basta");
ok(s(15,[22,22,22]).k==="up"&&s(15,[22,22,22]).w===20&&s(15,[22,22,22]).r===12,"15 lb con 22 en todas: sube a 20 × 12");
ok(s(15,[20,19,18]).k==="eq"&&/1 rep más/.test(s(15,[20,19,18]).t),"antes del tope: 1 rep más");
ok(s(15,[11,10,9]).w===15&&/Repite/.test(s(15,[11,10,9]).s),"abajo del rango: repite");
/* el corte: 45 lb es ligero, 50 lb ya no */
ok(s(45,[20,20,20]).k==="eq"&&s(50,[20,20,20]).k==="up"&&s(50,[20,20,20]).w===55,"corte en 50 lb");
/* asistidas (23 dic 2026): el peso es la ayuda; avanzar es bajarla */
const D="dominadas-asistidas",A={id:D,sr:"3 × 6–10"},a=(w,r)=>s(w,r,A);
ok(a(45,[10,10,10]).k==="up"&&a(45,[10,10,10]).w===40&&/baja a/.test(a(45,[10,10,10]).s),"tope de reps: 5 lb menos de ayuda");
ok(a(5,[10,10,10]).w===0&&/sin ayuda/.test(a(5,[10,10,10]).s),"de 5 lb pasa a sin ayuda");
ok(a(45,[9,8,8]).w===45&&/1 rep más/.test(a(45,[9,8,8]).t)&&/Repite/.test(a(45,[5,5,4]).s),"antes del tope: misma ayuda");
ok(C.sugFor(A,{d:"2026-12-16",s:[[40,8],[45,10],[45,10]]},3,0,0).w===40,"manda la serie con menos ayuda");
ok(C.sugFor(A,{d:"2026-12-16",s:[[0,4],[45,8],[45,8]]},3,0,0).w===45,"la prueba sin ayuda no cambia la sugerencia");
C.pz={n:15};ok(a(45,[8,8,8]).w===55,"después de una pausa: más ayuda, no menos");C.pz=null;
C.bl={wk:5};ok(/Semana ligera/.test(a(45,[10,10,10]).t),"semana ligera asistidas");C.bl={wk:1};
const x=(w,r)=>C.asSet(D,[w,r,1]);
ok(x(45,8)[0]===-45&&x(40,8)[0]>x(45,8)[0]&&x(0,8)[0]===0,"se lee en negativo: menos ayuda es más");
ok(C.e1s(D,x(40,8))>C.e1s(D,x(45,8))&&C.e1s(D,x(0,8))>C.e1s(D,x(5,8)),"récord: menos ayuda gana");
ok(C.e1s(D,x("",8))===0&&C.asCon([x("",8),x(45,8)]).length===1,"sin anotar la ayuda no cuenta como sin ayuda");
ok(x(154,3)[0]===0&&x(100,3)[0]===-100,"tu peso completo anotado = sin ayuda");
const nd=(w,r)=>C.e1s("dominadas",C.asSet("dominadas",[w,r,1]));
ok(nd("",8)>0&&nd("",8)===nd(0,8)&&nd(154,8)===nd(0,8)&&nd(10,8)>nd(0,8)&&nd(0,8)>C.e1s(D,x(5,8)),"dominadas normales: tu peso, más el lastre si hay");
ok(C.asSet("curl",[45,8,1]).join()==="45,8"&&C.e1s("curl",[45,8])===45*(1+8/30),"los demás ejercicios igual que siempre");
/* semana ligera y pausa mandan primero */
C.bl={wk:5};ok(/Semana ligera/.test(s(15,[22,22,22]).t),"semana ligera");C.bl={wk:1};
C.pz={n:15};ok(s(100,[10,10,10]).w===90,"15 días de pausa: −10 %");C.pz=null;
/* los consejos de la comparación usan la misma regla */
ok(app.split("c.minR>=rr[1]+repMas(e,c.w)").length===3,"cmpData y recoHTML usan repMas");
if(f.length){console.error("FALLAS:\n- "+f.join("\n- "));process.exit(1);}
console.log("peso sugerido: "+n+" pruebas bien");
