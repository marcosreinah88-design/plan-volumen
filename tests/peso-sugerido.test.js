/* Peso sugerido (sugFor y repMas en src/app.js): doble progresión y pesos ligeros. Correr: node tests/peso-sugerido.test.js */
"use strict";
const fs=require("fs"),path=require("path"),vm=require("vm"),app=fs.readFileSync(path.join(__dirname,"..","src","app.js"),"utf8");
let n=0;const f=[],ok=(c,m)=>{n++;if(!c)f.push(m);};
const i=app.indexOf("var STEP=5;"),j=app.indexOf("/* ===== estancamiento por ejercicio",i);if(i<0||j<=i)throw new Error("no encontré sugFor");
const C={bl:{wk:1},pz:null,blockInfo:()=>C.bl,woDate:()=>0,iso:()=>"2026-12-23",pzBetween:()=>C.pz,ogRound:x=>Math.round(x/5)*5,wTx:v=>v+" lb",stTx:()=>"5 lb"};
vm.createContext(C);vm.runInContext(app.slice(i,j),C);
const E={sr:"3 × 12–20"},s=(w,r,e)=>C.sugFor(e||E,{d:"2026-12-16",s:r.map(x=>[w,x])},3,0,0);
/* ligeros: el tope no basta, hacen falta 2 reps más en todas */
ok(s(15,[20,20,20]).k==="eq"&&s(15,[20,20,20]).w===15&&/22 reps/.test(s(15,[20,20,20]).t),"15 lb en el tope: pide 22");
ok(s(15,[22,22,21]).k==="eq","una serie con 21 no basta");
ok(s(15,[22,22,22]).k==="up"&&s(15,[22,22,22]).w===20&&s(15,[22,22,22]).r===12,"15 lb con 22 en todas: sube a 20 × 12");
ok(s(15,[20,19,18]).k==="eq"&&/1 rep más/.test(s(15,[20,19,18]).t),"antes del tope: 1 rep más");
ok(s(15,[11,10,9]).w===15&&/Repite/.test(s(15,[11,10,9]).s),"abajo del rango: repite");
/* el corte: 45 lb es ligero, 50 lb ya no */
ok(s(45,[20,20,20]).k==="eq"&&s(50,[20,20,20]).k==="up"&&s(50,[20,20,20]).w===55,"corte en 50 lb");
/* asistidas: igual que antes */
ok(s(45,[10,10,10],{sr:"3 × 6–10",bwx:1}).k==="up","asistidas suben en el tope");
/* semana ligera y pausa mandan primero */
C.bl={wk:5};ok(/Semana ligera/.test(s(15,[22,22,22]).t),"semana ligera");C.bl={wk:1};
C.pz={n:15};ok(s(100,[10,10,10]).w===90,"15 días de pausa: −10 %");C.pz=null;
/* los consejos de la comparación usan la misma regla */
ok(app.split("c.minR>=rr[1]+repMas(e,c.w)").length===3,"cmpData y recoHTML usan repMas");
if(f.length){console.error("FALLAS:\n- "+f.join("\n- "));process.exit(1);}
console.log("peso sugerido: "+n+" pruebas bien");
