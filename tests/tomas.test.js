/* Pruebas de Mis tomas (src/tomas.js) y de la meta de peso según el objetivo (wMetaDe en src/app.js). Correr: node tests/tomas.test.js */
"use strict";
const fs=require("fs"),path=require("path"),vm=require("vm");
const T=require("../src/tomas.js"),app=fs.readFileSync(path.join(__dirname,"..","src","app.js"),"utf8");
let n=0;const f=[],ok=(c,m)=>{n++;if(!c)f.push(m);},J=x=>JSON.parse(JSON.stringify(x));
/* limpieza */
let S=T.tmSan({tabc1234:{t:"m",n:"  <b>Loratadina</b>  ",c:"hora",h:"21:30",d:["lun","xx","jue"],av:1,_t:5,malo:"x"},med:{n:"Medicamento",c:"raro",t:"zz"},"__proto__x":{n:"a"},otra:{n:"a"},tzzzzzz1:{n:"<>"},cre:{del:1,n:"Creatina",_t:9}});
ok(S.tabc1234.n==="bLoratadina/b"&&S.tabc1234.h==="21:30"&&JSON.stringify(S.tabc1234.d)==='["lun","jue"]'&&!("malo" in S.tabc1234),"nombre sin etiquetas, días válidos, campos raros fuera: "+JSON.stringify(S.tabc1234));
ok(S.med.c==="say"&&S.med.t==="m","cuándo y tipo raros → de fábrica");
ok(!S.otra&&!S.tzzzzzz1&&!S["__proto__x"],"ids raros o sin nombre no entran");
ok(S.cre.del===1&&!("n" in S.cre),"borrada: se va el nombre");
ok(T.tmSan({ta00000:{n:"x",c:"hora",h:"99:99"}}).ta00000.h==="08:00","hora rara");
ok(T.tmSan({ta00000:{n:"x",cd:3}}).ta00000.cd===undefined&&T.tmSan({ta00000:{n:"x",cd:3,i:"2026-12-01"}}).ta00000.cd===3,"cada tantos días necesita fecha de inicio");
ok(!T.tmSan({ta00000:{n:"x",d:["lun","mar","mie","jue","vie","sab","dom"]}}).ta00000.d,"los 7 días = diario");
ok(JSON.stringify(T.tmSan(null))==="{}"&&JSON.stringify(T.tmSan([1]))==="{}","nada → vacío");
ok(JSON.stringify(T.tmSanDia({tabc1234:1700000000000,med:1,tbcd1234:"x",tcde1234:0}))==='{"tabc1234":1700000000000}'&&T.tmSanDia({})===null&&T.tmSanDia("x")===null,"marcas del día");
/* días en que toca */
const des=(x)=>(a)=>Math.round((Date.parse(x)-Date.parse(a))/864e5),toca=(t,x,k)=>T.tmToca(t,x,k,des(x));
ok(toca({},"2026-12-22","mar")&&!toca({i:"2026-12-23"},"2026-12-22","mar")&&toca({f:"2026-12-22"},"2026-12-22","mar")&&!toca({f:"2026-12-21"},"2026-12-22","mar"),"desde y hasta");
ok(toca({d:["mar"]},"2026-12-22","mar")&&!toca({d:["lun"]},"2026-12-22","mar"),"unos días");
ok(toca({cd:3,i:"2026-12-19"},"2026-12-22","mar")&&!toca({cd:3,i:"2026-12-20"},"2026-12-22","mar"),"cada 3 días");
/* formulario */
ok(typeof T.tmLee({t:"m",n:" ",c:"say",dm:"d",d:[]})==="string"&&typeof T.tmLee({t:"m",n:"x",c:"say",dm:"u",d:[]})==="string"&&typeof T.tmLee({t:"m",n:"x",c:"say",dm:"c",cd:1,i:"2026-12-22"})==="string"&&typeof T.tmLee({t:"m",n:"x",c:"hora",h:"",dm:"d"})==="string","pide lo que falta");
ok(T.tmLee({id:"tabc1234",i0:"2026-11-01",i:"2026-11-01",t:"s",n:"x",c:"say",dm:"d",d:[],av:1}).i==="2026-11-01","editar no cambia desde cuándo la tomas");
ok(T.tmEsCre("Creatina")&&T.tmEsCre("creatina monohidratada")&&!T.tmEsCre("Creatinina"),"reconoce creatina");
/* sincronizar: por toma gana la copia más nueva y no se pierde ninguna; las marcas del día se juntan */
const corta=(a,b)=>{const i=app.indexOf(a),j=app.indexOf(b,i);if(i<0||j<=i)throw new Error("no encontré "+a);return app.slice(i,j);};
const cx={GD:{},depSanDia:x=>x,vjSanDia:x=>x,pfSan:x=>x,tmSan:T.tmSan,tmSanDia:T.tmSanDia,tmJunta:T.tmJunta};vm.createContext(cx);
vm.runInContext(corta("var BADK=","\nfunction ls")+"\n"+corta("function cp(","/* cuenta:")+"\n"+corta("function wMetaDe(","function wMetaAct("),cx);
const A={e:{ta00000:{n:"Uno",_t:10},tb00000:{n:"Dos",_t:30}},_t:30},B={e:{ta00000:{n:"Uno bis",_t:20},tc00000:{n:"Tres",_t:5}},_t:20};
[cx.mergeDocs("tomas",J(A),J(B)),cx.mergeDocs("tomas",J(B),J(A))].forEach(m=>ok(m.e.ta00000.n==="Uno bis"&&m.e.tb00000&&m.e.tc00000&&m._t===30,"juntar tomas: "+JSON.stringify(m)));
let D=J(cx.mergeDocs("d-2026-12-22",{m:{},s:{},tm:{ta00000:5},_t:1},{m:{},s:{},tm:{tb00000:6},_t:2}));ok(D.tm.ta00000===5&&D.tm.tb00000===6,"marcas del día se juntan");
D=J(cx.mergeDocs("d-2026-12-22",{m:{},s:{},tm:{ta00000:5},_t:1},{m:{},s:{},_t:2,_auth:2}));ok(!D.tm,"lo que quitaste no regresa");
ok(cx.sanDoc("cfg",{ag:2000}).ag===2000&&cx.sanDoc("cfg",{ag:0}).ag===0&&cx.sanDoc("cfg",{ag:90}).ag===undefined&&cx.sanDoc("cfg",{ag:"2000"}).ag===undefined,"meta de agua");
/* meta de peso según el objetivo del plan */
const w=(x,kg)=>cx.wMetaDe(Object.assign({kcal:2000,bmr:1500},x),kg||80),r=a=>a.map(x=>Math.round(x*1000)/1000).join();
ok(w({ritmo:0.5}).d==="ganar"&&r(w({ritmo:0.5}).m)==="0.2,0.4","ganar: 0.25–0.5 %");
ok(w({ritmo:-0.5}).d==="bajar"&&r(w({ritmo:-0.5}).m)==="-0.8,-0.2","bajar: 0.25–1 %");
ok(-0.4>w({ritmo:-0.5}).m[0]&&-0.4<w({ritmo:-0.5}).m[1],"quien quiere bajar y baja 0.4 kg por semana va bien");
ok(w({ritmo:0}).d==="mantener"&&r(w({ritmo:0}).m)==="-0.2,0.2","mantener: ±0.25 %");
ok(!w({ritmo:0,notas:["En embarazo o lactancia no se baja de peso"]})&&!w({ritmo:-0.5,sinNumeros:true})&&!w({porSalud:true})&&!w({pend:true})&&!w({mia:1,meta:0,ritmo:0})&&!w({kcal:0})&&!cx.wMetaDe(null,80),"sin meta con embarazo, sin números, enfermedad o dieta propia sin medidas");
/* el aviso nunca lleva el nombre */
const src=fs.readFileSync(path.join(__dirname,"..","src","tomas.js"),"utf8"),av=src.slice(src.indexOf("function tmAvisos("),src.indexOf("/* ---------- guardar"));
ok(av.length>100&&!/\.n\b/.test(av),"tmAvisos no usa el nombre");
console.log(f.length?"FALLAS ("+f.length+" de "+n+"):\n"+f.join("\n"):"tomas: "+n+" pruebas bien");process.exit(f.length?1:0);
