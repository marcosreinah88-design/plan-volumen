/* Pruebas de Retos con amigos (src/retos.js): lo que llega de la nube se limpia, los lugares y las fechas. Correr: node tests/retos.test.js
   La nube (supabase/sql/retos.sql) se probó aparte en un Postgres local: solo amigos aceptados, quien está invitado no ve el
   avance, tope de 3, quitar amigo, salir y borrado a los 30 días. */
var T=require("../src/retos.js"),n=0,f=[];function ok(c,m){n++;if(!c)f.push(m);}
function g(nombre,av,o){return Object.assign({alias:nombre.toLowerCase(),nombre:nombre,color:1,yo:false,ok:true,av:av},o||{});}
var base={id:4,tipo:"co",sem:4,ini:"2026-12-21",ok:true,de:"Ana<b>",gente:[g("Yo",[[2,4]],{yo:true,peso:80}),g("Ana<script>",[[9,4],[1,2],"x",[1.5,3],[3,2]])]};
var r=T.rtSan(base);
ok(r&&r.de==="Anab"&&r.gente[1].nombre==="Anascript","sin < >: "+JSON.stringify(r));
ok(JSON.stringify(r.gente[1].av)==="[[0,0],[1,2],[0,0],[0,0],[0,0]]","avance raro = semana sin contar: "+JSON.stringify(r.gente[1].av));
ok(!("peso" in r.gente[0]),"campos de más no pasan");
ok(T.rtSan(null)===null&&T.rtSan(Object.assign({},base,{sem:5}))===null&&T.rtSan(Object.assign({},base,{ini:"hoy"}))===null&&T.rtSan(Object.assign({},base,{gente:[g("Ana",[])]}))===null,"retos raros fuera");
var L=T.rtLugares([g("A",[[2,4]]),g("B",[[3,6]]),g("C",[[2,2],[0,0]]),g("D",[[0,0]]),g("E",[[1,1]],{ok:false})]);
ok(L.map(function(x){return x.p.nombre+x.l;}).join()==="C1,A2,B2,D0","por % de su meta, empates juntos, sin plan = sin lugar, invitado fuera: "+L.map(function(x){return x.p.nombre+x.l;}));
ok(T.rtLugares([g("A",[[0,4]]),g("B",[[0,3]])]).every(function(x){return x.l===0;}),"todos en 0 = sin lugares");
var R={ini:"2026-12-28",sem:2};
ok(T.rtFase(R,"2026-12-27").k==="pre"&&T.rtFase(R,"2026-12-28").i===0&&T.rtFase(R,"2027-01-03").i===0&&T.rtFase(R,"2027-01-04").i===1&&T.rtFase(R,"2027-01-10").k==="on"&&T.rtFase(R,"2027-01-11").k==="fin","semanas del reto, con cambio de año");
console.log(f.length?"FALLAS ("+f.length+" de "+n+"):\n"+f.join("\n"):"retos: "+n+" pruebas bien");process.exit(f.length?1:0);
