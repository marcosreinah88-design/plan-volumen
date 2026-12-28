/* Pruebas de armar la rutina a mano (src/armar.js). Correr: node tests/armar.test.js */
var B=require("../src/biblioteca.js"),Y=require("../src/yoga.js");global.EJX=B.EJX;
var G=require("../src/gen-rutina.js");global.GR_NOTAS=G.GR_NOTAS;
var A=require("../src/armar.js"),n=0,f=[];function ok(c,m){n++;if(!c)f.push(m);}
var J=JSON.stringify;
/* toda la biblioteca entra y sale igual */
B.EJX.forEach(function(e){var D={lun:{t:"Día",ex:[A.armNuevo(e)]}},R=A.armRUT(D,{desde:"2026-12-21"}),x=R.dias.lun.ex[0];
  ok(x.sr===e.sr,"mismas series y reps: "+e.id+" "+x.sr);ok(/^\d{1,2} × \d/.test(x.sr),"sr que acepta rutEx: "+e.id);ok(J(A.armDe(R))===J(A.armSan(D)),"ida y vuelta: "+e.id);});
/* rutinas del generador: se abren y se guardan sin perder nada */
[2,3,4,5,6].forEach(function(d){["gym","casa"].forEach(function(l){var R=G.genRutina({dias:d,min:60,nivel:1,lugar:l,desde:"2026-12-21"},{EJX:B.EJX,EJEQ:B.EJEQ,ejPuede:B.ejPuede}),S=A.armRUT(A.armDe(R),{desde:"2026-12-21"});
  Object.keys(R.dias).forEach(function(k){ok(J(R.dias[k].ex)===J(S.dias[k].ex),"generada igual: "+[d,l,k]);ok(R.dias[k].t===S.dias[k].t,"nombre");ok(S.dias[k].min>=10&&S.dias[k].min<=240,"minutos");});ok(S.sup.length>0&&S.mia===1,"supervivencia");});});
/* un solo número de reps, ejercicio propio, basura */
ok(A.armRUT({lun:{t:"",ex:[{id:"mio-algo",n:"Algo",s:4,a:10,b:10,d:"2 min",m:["pec"]}]}},{}).dias.lun.ex[0].sr==="4 × 10","reps fijas");
ok(J(A.armDe(A.armRUT({lun:{t:"",ex:[{id:"mio-algo",n:"Algo",s:4,a:10,b:10,u:"",d:"2 min",m:["pec"]}]}},{})).lun.ex[0].m)==='["pec"]',"guarda el músculo del propio");
ok(A.armRUT({},{})===null&&A.armRUT(null)===null&&A.armRUT({lun:{ex:[]}},{})===null,"vacía = sin rutina");
var X=A.armSan({lun:{t:"<b>x",ex:[{id:"a<b",n:"x"},{id:"curl-barra",n:"<img>Curl",s:999,a:50,b:3,d:"hola",no:"'\"<"},{id:"curl-barra",n:"rep"},null]},dom:{ex:[{id:"curl-barra",n:"x"}]},__proto__:{}});
ok(X.lun.ex.length===1&&X.lun.ex[0].s===10&&X.lun.ex[0].b>=X.lun.ex[0].a&&X.lun.ex[0].d==="90 s"&&!/[<>"']/.test(J(X.lun.ex[0].n+X.lun.ex[0].no+X.lun.t).slice(1,-1))&&!X.dom,"limpia basura");
/* yoga */
var M=A.armSanYo({mar:[["gato-vaca",45,1],["gato-vaca",45,1],["X",1,1],["savasana",9999,9]],zzz:[["perro",30,1]]});
ok(J(M)==='{"mar":[["gato-vaca",45,1],["savasana",900,5]]}',"yoga limpia: "+J(M));ok(A.armSanYo({})===null&&A.armSanYo([1])===null&&A.armSanYo("x")===null,"yoga vacía");
/* ids de la rutina del código (mx) = el mismo ejercicio de la biblioteca: conserva su id y entra en supervivencia */
var mx=A.armRUT({lun:{t:"Empuje",ex:[{id:"press-inclinado-con-mancuernas-30",n:"Press inclinado con mancuernas (30°)",s:3,a:6,b:10,d:"2–3 min"}]}},{});
ok(mx.dias.lun.ex[0].id==="press-inclinado-con-mancuernas-30"&&mx.dias.lun.ex[0].img.length===2&&mx.sup.length===1,"id de la rutina del código");
/* pegar una rutina: solo entra completa */
global.GR_MUS=global.GR_MUS||G.GR_MUS;
var pg=A.armPega("Hola, tu rutina:\n\n*LUNES: Glúteo*\nSumo en step = sentadilla sumo con mancuerna | 4x12 | Sobre <step>\nPropio raro = Glúteos | 3 × 8–10 | | 60 s\r\nMiércoles\nPlancha | 3x30-60 s").D;
ok(pg.lun.t==="Glúteo"&&pg.lun.ex[0].id==="sentadilla-sumo-mancuerna"&&pg.lun.ex[0].n==="Sumo en step"&&pg.lun.ex[0].no==="Sobre step","pega con otro nombre y nota: "+J(pg));
ok(pg.lun.ex[1].id==="mio-propio-raro"&&pg.lun.ex[1].m[0]==="glu"&&pg.lun.ex[1].b===10&&pg.lun.ex[1].d==="60 s","pega ejercicio propio");
ok(pg.mie.ex[0].u===" s"&&pg.mie.ex[0].b===60,"pega segundos");
[["LUNES\nNo existe | 3x10","No existe | 3x10"],["LUNES\nPlancha | muchas","Plancha | muchas"],["LUNES\nPlancha | 3x10\nPlancha | 3x10","Plancha | 3x10"],["DOMINGO\nPlancha | 3x10","Plancha | 3x10"],["LUNES\nPlancha | 99x10","Plancha | 99x10"],["LUNES\nPlancha | 3x10\nLUNES","LUNES"],["hola",""],["",""]]
  .forEach(function(x){var r=A.armPega(x[0]);ok(r.D===null&&r.mal===x[1],"pegar rechaza: "+J(x[0])+" "+J(r));});
if(f.length){console.log("FALLAS",f.length,f.slice(0,10));process.exit(1);}console.log("armar: "+n+" pruebas bien");
