/* Pruebas de otros horarios por fechas (src/horario.js) y de día y hora de cocinar (src/cocina.js). Correr: node tests/otros-horarios.test.js */
"use strict";
const fs=require("fs"),path=require("path"),vm=require("vm"),src=f=>fs.readFileSync(path.join(__dirname,"..","src",f),"utf8");
const H=require("../src/horario.js"),C=require("../src/cocina.js");
let n=0;const f=[],ok=(c,m)=>{n++;if(!c)f.push(m);},eq=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m+": "+JSON.stringify(a));
const corta=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<=i)throw new Error("no encontré "+a);return s.slice(i,j);};
const h=(n,i,g)=>({n:n,desde:i,hasta:g||"",pref:"tar",d:{lun:{w:"8:00",s:"23:00",b:[]}},m:{}});
/* limpieza */
ok(!("n" in H.horVal(h(undefined,"2026-12-01"))),"el normal sigue sin nombre");
const L=H.horValL([h("Semestre","2027-01-11"),h(" <b>Vacaciones</b> ","2026-12-10","2027-01-10"),null,"x",h("","2027-05-01")]);
eq(L.map(x=>x.n),["bVacaciones/b","Semestre","Otro horario"],"ordenados, limpios y con nombre");
eq(H.horValL({}),[],"no es lista");ok(H.horValL(Array.from({length:9},(_,i)=>h("a","2027-01-0"+(i+1)))).length===6,"máximo 6");
/* cuál manda */
const B=H.horVal(h(undefined,"2026-11-01")),q=x=>{const r=H.horElige(B,L,x);return r?r.n||"normal":null;};
eq(["2026-10-01","2026-12-09","2026-12-10","2027-01-10","2027-01-11","2027-06-01"].map(q),[null,"normal","bVacaciones/b","bVacaciones/b","Semestre","Otro horario"],"por fecha");
ok(H.horElige(null,L,"2026-12-20").n==="bVacaciones/b"&&H.horElige(null,[],"2026-12-20")===null,"sin el normal");
/* formulario */
const cx={};vm.createContext(cx);vm.runInContext(corta(src("horario.js"),"function horFalta(","function horGuarda("),cx);
ok(/nombre/.test(cx.horFalta({n:" ",desde:"2026-12-01"},[]))&&/empieza/.test(cx.horFalta({n:"a",desde:""},[]))&&/Ya tienes/.test(cx.horFalta({n:"a",desde:"2027-01-11"},L))&&cx.horFalta({n:"a",desde:"2027-02-11"},L)==="","pide lo que falta");
/* cocinar: limpieza */
eq(C.cocSan({a:["sab","10:00"],b:["mar","18:30"],c:1}),{a:["sab","10:00"],b:["mar","18:30"]},"válido");
eq(C.cocSan({a:["lun","10:00"],b:["mie","25:00"]}),null,"día u hora que no va");eq(C.cocSan([1]),null,"no es objeto");
/* a qué semana pertenece cada sesión, y el plan de Marcos no se mueve */
const K=["dom","lun","mar","mie","jue","vie","sab"],D=x=>{const p=x.split("-");return new Date(+p[0],p[1]-1,+p[2]);},I=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const cc={KEYS:K,V:{gen:1,wedH:"16:00"},CF:{coc:{a:["sab","10:00"],b:["mar","18:30"]}},DV:()=>cc.V,sget:()=>cc.CF,addD:(d,k)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+k)};vm.createContext(cc);
vm.runInContext(corta(src("cocina.js"),"var COCN=","/* para Ajustes"),cc);
const sem=()=>["2026-12-19","2026-12-20","2026-12-21","2026-12-22","2026-12-23"].map(x=>cc.cocTipo(D(x)));
eq(sem(),["batch","","","prep",""],"sábado y martes");
eq([I(cc.cocRef(D("2026-12-19"),"batch")),I(cc.cocRef(D("2026-12-22"),"prep")),I(cc.cocRef(D("2026-12-20"),"batch"))],["2026-12-20","2026-12-23","2026-12-20"],"el sábado cocina lo de la semana que empieza el domingo");
cc.V={gen:0,wedH:"21:30"};eq(sem(),["","batch","","","prep"],"sin dieta generada no cambia");eq(cc.cocDe(cc.V),{a:["dom","12:00"],b:["mie","21:30"]},"horas de siempre");
cc.V={gen:1,vacio:1,wedH:"16:00"};eq(sem(),["","","","",""],"sin menús no hay nada que cocinar");
ok(/^Congela .*miércoles/.test(C.cocNotas({a:["sab","10:00"],b:["mie","16:00"]},0)[0])&&/la compras el sábado.*martes en la noche/.test(C.cocNotas({a:["sab","10:00"],b:["mie","16:00"]},1)[1]),"notas de la pestaña Cocinar");
/* seguridad: un día antes = congelar la porción del último día */
const c1={a:["sab","10:00"],b:["mar","18:00"]},c0={a:["dom","12:00"],b:["mie","16:00"]},t="En tuppers, al refri antes de 1 hora. Se come antes de que pasen 3 días.";
ok(/miércoles, al congelador/.test(C.cocPaso(c1,0,t))&&/sábado, al congelador/.test(C.cocPaso(c1,1,t))&&C.cocPaso(c0,0,t)===t&&C.cocPaso(c0,1,t)===t,"congelar solo si cocinas un día antes");
if(f.length){console.error("FALLARON "+f.length+" de "+n+":\n- "+f.join("\n- "));process.exit(1);}
console.log("otros horarios y cocinar: "+n+" pruebas bien");
