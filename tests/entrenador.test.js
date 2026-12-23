/* Pruebas del entrenador semanal (src/entrenador.js). Correr: node tests/entrenador.test.js */
"use strict";
const fs=require("fs"),path=require("path"),vm=require("vm");
global.document={addEventListener(){}};
const T=require("../src/entrenador.js"),leer=f=>fs.readFileSync(path.join(__dirname,"..","src",f),"utf8"),app=leer("app.js"),src=leer("entrenador.js");
let n=0;const f=[],ok=(c,m)=>{n++;if(!c)f.push(m);};
/* comida: cuándo se propone y cuándo no */
const B={k:0.05,k2:0.04,m:[0.15,0.3],dir:"ganar",dias:60,die:0.9,ci:null,neto:0,piso:false},p=x=>{const r=T.cchPeso(Object.assign({},B,x));return r.i||(r.v>0?"+":"-");};
ok(p({})==="+","lento dos veces: propone más");
ok(p({k:0.5,k2:0.4})==="-","rápido dos veces: propone menos");
ok(p({k:0.2})==="ok"&&p({k:null})==="faltan"&&p({m:null})==="nometa","en la meta, sin pesadas o sin meta: nada");
ok(p({k2:0.2})==="confirma"&&p({k2:0.5})==="confirma"&&p({k2:null})==="confirma","una sola vez fuera de la meta no basta");
ok(p({dias:27})==="espera"&&p({dias:28,k2:null})==="+"&&p({dias:35,k2:null})==="confirma","espera 28 días tras un cambio o pausa");
ok(p({die:0.69})==="dieta"&&p({die:0.7})==="+","sin cumplir la comida no se mueve la cantidad");
ok(p({ci:1})==="cintura"&&p({ci:0.9})==="+"&&p({k:0.5,k2:0.5,ci:-1})==="cintura","la cintura puede frenar el ajuste");
ok(p({neto:2})==="tope"&&p({neto:-2,k:0.5,k2:0.5})==="tope"&&p({neto:-2})==="+","tope de dos ajustes seguidos");
const Q={m:[-0.7,-0.18],dir:"bajar"};
ok(p({...Q,k:-1,k2:-0.9})==="+"&&p({...Q,k:0,k2:0.1})==="-"&&p({...Q,k:0,k2:0.1,piso:true})==="piso"&&p({...Q,k:-0.4})==="ok","bajar de peso: al revés, y nunca bajo el piso");
ok(p({falto:true})==="entrenos"&&p({falto:true,k:0.5,k2:0.5})==="-","sin entrenar no se propone comer más");
/* fuerza */
const H=(...a)=>a.map((x,i)=>({d:"2026-11-"+String(i+1).padStart(2,"0"),e1:x[0],wk:x[1],top:[x[0],8]}));
ok(T.cchStall(H([90,1],[100,2],[99,2],[98,3],[100,4])).n===3,"3 sesiones sin superar, con esfuerzo parecido");
ok(T.cchStall(H([90,3],[100,4],[95,0],[96,1],[97,2]))===null,"empezar bloque con más reps de sobra no es estancarse");
ok(T.cchStall(H([100,2],[99,3],[98,4]))===null&&T.cchStall(H([90,1],[100,2],[99,3],[101,4]))===null,"pocas sesiones, o ya la superó");
/* lo guardado */
const S=T.cchSan({"k:2026-12-20":{t:"k",r:1,d:"2026-12-20",v:1,k:0.05,_t:5,malo:"x"},"k:2026-12-21":{r:1,d:"2026-12-21",v:9},"b:curl:2026-12-01":{r:1,d:"2026-12-20",x:"curl",w:45,e:60,og:0},"b:curl:2026-12-02":{r:1,d:"2026-12-20",x:"curl"},"b:curl:2026-12-03":{r:0,d:"2026-12-20",x:"curl"},"b:x<y:1":{r:0,d:"2026-12-20",x:"a"},"m:2026-12-21":{r:1,d:"2026-12-20",mo:"full",s:"2026-12-21"},"m:2026-12-28":{r:1,d:"2026-12-20",mo:"ocu",s:"2026-12-28"},"c:curl:2026-12-01":{del:1,_t:3,x:"curl"}});
ok(Object.keys(S).join()==="k:2026-12-20,b:curl:2026-12-01,b:curl:2026-12-03,m:2026-12-28,c:curl:2026-12-01"&&!("malo" in S["k:2026-12-20"])&&!("x" in S["c:curl:2026-12-01"]),"limpieza: "+Object.keys(S));
ok(JSON.stringify(T.cchSan(null))==="{}"&&JSON.stringify(T.cchSan([1]))==="{}","nada → vacío");
const j=T.cchJunta({a:{r:1,_t:1},b:{r:1,_t:9}},{a:{r:0,_t:2},c:{r:1,_t:1}});ok(j.a.r===0&&j.b._t===9&&j.c,"sincronizar: por decisión gana la más nueva");
const K=(d,v,x)=>Object.assign({t:"k",r:1,d:d,v:v},x);
const E={a:K("2026-12-10",1),b:K("2026-12-20",1,{f:"2026-12-25"}),c:K("2026-12-01",-1,{r:0}),d:{t:"k",del:1,_t:1}};
ok(T.cchNeto(E,"2026-12-09")===0&&T.cchNeto(E,"2026-12-10")===1&&T.cchNeto(E,"2026-12-24")===2&&T.cchNeto(E,"2026-12-25")===1,"el ajuste vale desde que se aprueba y hasta que se quita; los días pasados no cambian");
ok(T.cchNeto(E,"2026-12-24","2026-12-15")===1,"lo de un plan anterior no cuenta");
/* sugFor: la bajada aprobada se usa una vez */
const i=app.indexOf("var STEP=5;"),q=app.indexOf("/* ===== estancamiento por ejercicio",i),z=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b));
const C={wk:1,E:{},blockInfo:d=>({wk:String(d)==="2026-12-22"?5:C.wk}),fromIso:x=>x,woDate:()=>0,iso:()=>"2026-12-27",pzBetween:()=>null,ogRound:x=>Math.round(x/5)*5,wTx:v=>v+" lb",stTx:()=>"5 lb",exId:e=>e.id,ogDay:()=>false,cchDoc:()=>C.E};
vm.createContext(C);vm.runInContext(app.slice(i,q)+"\n"+z("function cchBaja(","/* ¿sigue en curso"),C);
const s=d=>C.sugFor({id:"curl",sr:"3 × 8–12"},{d:d,s:[[60,8],[60,8],[60,8]]},3,0,0);
ok(s("2026-12-16").w===60,"sin aprobar nada, igual que siempre");
C.E={k:{t:"b",r:1,d:"2026-12-20",x:"curl",w:55,og:0}};
ok(s("2026-12-16").w===55&&s("2026-12-16").r===12,"aprobada: 55 lb buscando 12");
ok(s("2026-12-23").w===60&&s("2026-12-22").w===55,"solo una vez; la semana ligera no la gasta");
C.wk=5;ok(/Semana ligera/.test(s("2026-12-16").t),"la semana ligera manda primero");C.wk=1;
C.E.k.r=0;ok(s("2026-12-16").w===60,"rechazada: nada");C.E.k.r=1;C.E.k.og=1;ok(s("2026-12-16").w===60,"la del otro gym no se mezcla");
/* fuentes: todas existen y son https */
const F=[...src.matchAll(/f:\[("[a-z",]+)\]/g)].flatMap(m=>m[1].replace(/"/g,"").split(","));
vm.runInContext(z("var CCH_F=","/* ---------- lo guardado"),C);
ok(F.length>=6&&F.every(k=>C.CCH_F[k])&&Object.values(C.CCH_F).every(x=>/^https:\/\//.test(x[1])),"fuentes: "+F);
ok((src.match(/,q:"/g)||[]).length+(src.match(/\n\s+q:"/g)||[]).length===(src.match(/,l:"/g)||[]).length,"cada porqué dice hasta dónde se sabe");
console.log(f.length?"FALLAS ("+f.length+" de "+n+"):\n"+f.join("\n"):"entrenador: "+n+" pruebas bien");process.exit(f.length?1:0);
