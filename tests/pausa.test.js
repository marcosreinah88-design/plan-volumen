/* Pruebas de Pausar mi plan (src/pausa.js) y Zonas que cuido (src/zonas.js, cjPon en src/cambiar.js). Correr: node tests/pausa.test.js */
"use strict";
const fs=require("fs"),path=require("path"),vm=require("vm"),src=f=>fs.readFileSync(path.join(__dirname,"..","src",f),"utf8");
const P=require("../src/pausa.js"),app=src("app.js");
let n=0;const f=[],ok=(c,m)=>{n++;if(!c)f.push(m);},eq=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m+": "+JSON.stringify(a));
/* limpieza */
eq(P.pzSan([{i:"2026-12-10",f:"2026-12-12",m:"exa",x:1}]),[{i:"2026-12-10",f:"2026-12-12",m:"exa"}],"válida");
eq(P.pzSan([{i:"2026-12-10",f:"2026-12-01"},{i:"x",f:"y"},null,3,{i:"2026-13-45",f:"2026-13-46"}]),null,"inválidas fuera");
eq(P.pzSan([{i:"2026-12-10",f:"2026-12-10",m:"<b>"}])[0].m,"otr","motivo raro");
eq(P.pzSan([{i:"2026-12-10",f:"2026-12-10",m:"toString"}])[0].m,"otr","motivo heredado del objeto");
eq(P.pzSan([{i:"2026-12-10",f:"2026-12-20",m:"exa"},{i:"2026-12-15",f:"2026-12-25",m:"enf"}]),[{i:"2026-12-10",f:"2026-12-20",m:"exa"},{i:"2026-12-21",f:"2026-12-25",m:"enf"}],"encimadas se recortan");
eq(P.pzSan([{i:"2026-12-10",f:"2026-12-31",m:"exa"},{i:"2027-01-01",f:"2027-01-05",m:"exa"}]),[{i:"2026-12-10",f:"2027-01-05",m:"exa"}],"seguidas con el mismo motivo se juntan");
ok(P.pzSan(Array.from({length:60},(_,i)=>({i:"2025-"+String(1+i%12).padStart(2,"0")+"-"+String(1+2*Math.floor(i/12)).padStart(2,"0"),f:"2025-"+String(1+i%12).padStart(2,"0")+"-"+String(1+2*Math.floor(i/12)).padStart(2,"0"),m:"des"}))).length===40,"máximo 40");
/* ya volví */
eq(P.pzCierra([{i:"2026-12-10",f:"2026-12-30",m:"enf"}],"2026-12-22","2026-12-21"),[{i:"2026-12-10",f:"2026-12-21",m:"enf"}],"cierra ayer");
eq(P.pzCierra([{i:"2026-12-22",f:"2026-12-30",m:"enf"}],"2026-12-22","2026-12-21"),null,"empezó hoy: se quita");
/* formulario */
const mas=(x,k)=>new Date(Date.parse(x)+k*864e5).toISOString().slice(0,10),L=(o,l)=>P.pzLee(Object.assign({m:"exa",i:"2026-12-22",op:"7",f:""},o),"2026-12-22",l,mas);
eq(L({}),{i:"2026-12-22",f:"2026-12-28",m:"exa"},"1 semana = 7 días con el primero");
eq(L({op:"otro",f:"2026-12-22"}).f,"2026-12-22","un solo día");
eq(L({i:"2026-12-01",op:"3"}).f,"2026-12-03","una pausa que ya pasó");
[[{m:""},"motivo"],[{i:""},"desde"],[{i:"2026-11-01"},"30 días"],[{i:"2027-12-01"},"6 meses"],[{op:"otro"},"último"],[{op:"otro",f:"2026-12-20"},"después"],[{op:"otro",f:"2027-08-20"},"4 meses"]].forEach(x=>{const r=L(x[0]);ok(typeof r==="string"&&r.indexOf(x[1])>=0,"error de "+x[1]+": "+JSON.stringify(r));});
ok(typeof L({},[{i:"2026-12-28",f:"2026-12-30",m:"des"}])==="string"&&typeof L({},[{i:"2026-12-29",f:"2026-12-30",m:"des"}])==="object","no se enciman");
/* días entre la última sesión y hoy, y el viaje cede ante la pausa */
const corta=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<=i)throw new Error("no encontré "+a);return s.slice(i,j);};
const cx={PAUSAS:[{i:"2026-11-22",f:"2026-12-06",t:"Finales",med:1}],CFG:{pz:[{i:"2026-12-10",f:"2026-12-14",m:"exa"},{i:"2026-12-15",f:"2026-12-19",m:"enf"}],vj:[{i:"2026-12-18",f:"2026-12-21"}]},sget:k=>k==="cfg"?cx.CFG:null,
  iso:d=>d.toISOString().slice(0,10),fromIso:x=>new Date(x),ddiff:(a,b)=>Math.round((a-b)/864e5),vjEnR:require("../src/viaje.js").vjEnR};vm.createContext(cx);
vm.runInContext(corta(app,"function pzOf(","function pzTx(")+corta(app,"function pzBetween(","/* meta de sesiones")+src("pausa.js").split("/* tarjeta en Hoy */")[0]+corta(src("viaje.js"),"function vjRangos(","function vjRut("),cx);
eq(cx.pzBetween("2026-12-08","2026-12-20").n,10,"dos pausas seguidas se suman");
eq(cx.pzBetween("2026-11-20","2026-12-08").n,15,"la del perfil igual que antes");
ok(cx.pzBetween("2026-12-20","2026-12-22")===null,"sin pausa en medio");
eq([cx.pzOf(new Date("2026-12-18")).t,cx.pzOf(new Date("2026-12-20")).t,cx.pzOf(new Date("2026-12-01")).med,cx.pzOf(new Date("2026-12-22"))],["Enfermedad","Viaje",1,null],"cuál manda");
/* zonas: cambios en el perfil */
const cz={EJX:require("../src/biblioteca.js").EJX};vm.createContext(cz);
vm.runInContext("var CJX={};EJX.forEach(function(e){CJX[e.id]=e;});"+corta(src("cambiar.js"),"function cjPon(","function cjCambia(")+corta(src("zonas.js"),"function zuAplica(","function zuGuarda("),cz);
const ro=cz.EJX.filter(e=>e.z.indexOf("rod")>=0)[0],li=cz.EJX.filter(e=>!e.z.length)[0],ot=cz.EJX.filter(e=>!e.z.length)[1];
const p=cz.zuAplica({RUT:{zonas:[],no:[],dias:{lun:{ex:[{id:ro.id,sr:"4 × 8–10"},{id:ot.id,sr:"3 × 10"}]},jue:{ex:[{id:ro.id,sr:"3 × 8"},{id:li.id,sr:"3 × 10"}]}},sup:[{id:ro.id,sr:"2 × 8"}]},BV:{r:{zonas:[]}}},["rod"],[[ro.id,li.id]]);
ok(p.RUT.dias.lun.ex[0].id===li.id&&/^4 × /.test(p.RUT.dias.lun.ex[0].sr)&&p.RUT.dias.lun.ex[1].id===ot.id&&p.RUT.sup[0].id===li.id,"cambia y conserva las series");
ok(p.RUT.dias.jue.ex[0].id===ro.id,"ese día ya lo tenía: no se repite");
ok(p.RUT.zonas[0]==="rod"&&p.BV.r.zonas[0]==="rod"&&p.RUT.no.length===0,"zonas en los dos lugares y sin tocar la lista de no");
if(f.length){console.error("FALLARON "+f.length+" de "+n+":\n- "+f.join("\n- "));process.exit(1);}
console.log("pausa: "+n+" pruebas bien");
