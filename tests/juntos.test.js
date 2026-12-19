/* Pruebas de Entrenar juntos (src/juntos.js): lo que llega de la nube se limpia antes de pintarse. Correr: node tests/juntos.test.js
   La nube (supabase/sql/juntos.sql) se probó aparte en un Postgres local: solo amigos aceptados, solo las 2 personas leen la
   sesión, tabla cerrada, rutina vacía rechazada, salir cierra para los dos y borrar el usuario borra todo. */
var J=require("../src/juntos.js");
var n=0,f=[];function ok(c,m){n++;if(!c)f.push(m);}
var e=J.jtSanE({s:[[[100,8],0,"x",[null,10],[1e9,5]],"basura"],d:"1766170000",f:1,m:58,r:2,peso:80});
ok(e.s.length===2&&e.s[0].length===5,"series por ejercicio: "+JSON.stringify(e.s));
ok(e.s[0][1]===0&&e.s[0][2]===0,"lo que no es serie = no hecha");
ok(e.s[0][3][0]===null&&e.s[0][3][1]===10,"sin peso = solo reps");
ok(e.s[0][4][0]===null,"peso fuera de rango no pasa");
ok(e.s[1].length===0,"ejercicio basura = vacío");
ok(e.f===1&&e.m===58&&e.r===2&&!("peso" in e),"terminó, minutos y récords; nada más pasa");
var r=J.jtSanR({t:"Pierna<b>",ex:[{n:"Peso muerto",sr:"3 × 6–10",rest:"2 min",i:0,id:"peso-muerto-rumano"},{n:"x",sr:"mucho"},{n:"",sr:"3 × 8"},{n:"Hip",sr:"3 × 8–12",i:"1",id:"<x>"}]});
ok(r.t==="Piernab","título sin < >: "+r.t);
ok(r.ex.length===2&&r.ex[1].i===1&&!r.ex[1].id,"solo ejercicios con nombre y series válidas: "+JSON.stringify(r.ex));
ok(J.jtSanR({ex:[]})===null&&J.jtSanR(null)===null,"rutina vacía = nada");
var s=J.jtSanS({id:"5",estado:"raro",mia:"true",rut:{t:"A",ex:[{n:"B",sr:"2 × 10"}]},nombre:"Ana<img>",alias:"ana",color:99});
ok(s.id===5&&s.estado==="no"&&s.mia===false&&s.nombre==="Anaimg"&&s.color===7,"sesión limpia: "+JSON.stringify(s));
ok(J.jtSanS({id:0,rut:{}})===null,"sin id = nada");
if(f.length){console.error("juntos: "+f.length+" de "+n+" fallaron\n - "+f.join("\n - "));process.exit(1);}
console.log("juntos: "+n+" pruebas bien");
