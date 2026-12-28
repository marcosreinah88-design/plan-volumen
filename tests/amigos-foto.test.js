/* Pruebas de la copia en el equipo y de la foto de perfil (src/amigos-foto.js). Correr: node tests/amigos-foto.test.js
   La nube (supabase/sql/amigos3.sql) se probó aparte en un Postgres local, y la pantalla con tests/recorrido-amigos.js. */
var F=require("../src/amigos-foto.js");var n=0,f=[];function ok(c,m){n++;if(!c)f.push(m);}
var J="/9j/4AAQSkZJRg==";
ok(F.amgJpg(J+"\n",100)===J&&F.amgJpg("iVBORw0KGgo=",100)===null&&F.amgJpg(J+'"><b>',100)===null&&F.amgJpg(J+"A".repeat(200),100)===null&&F.amgJpg(null,9)===null,"solo JPEG en base64 y de buen tamaño");
var s=F.avSan([{alias:"ana",v:5,f:J},{alias:"Ana<",v:5,f:J},{alias:"beto",v:"7"},{alias:"caro",v:0,f:J},null,{alias:"dani",v:3,f:"<svg>"}]);
ok(JSON.stringify(s)===JSON.stringify([{alias:"ana",v:5,f:J},{alias:"beto",v:7,f:null},{alias:"dani",v:3,f:null}]),"fotos de perfil limpias: "+JSON.stringify(s));
ok(F.avSan("x").length===0,"respuesta rara");
var N={z:1,x:0,y:9999},k=F.avCorte(N,600,1000);ok(k[2]===600&&k[0]===0&&k[1]===400&&N.x===300,"el recorte no se sale de la foto: "+k);
N={z:2,x:300,y:500};k=F.avCorte(N,600,1000);ok(k.join()==="150,350,300","acercar recorta al centro: "+k);
var H=Date.parse("2026-12-28T12:00:00Z"),P=function(id,t,al,foto){return {id:id,t:t,alias:al,foto:foto!==false};},A=[{alias:"ana",estado:"ok"},{alias:"beto",estado:"enviada"}];
var ps=[P(9,"2026-12-27T10:00:00Z","ana"),P(8,"2026-12-26T10:00:00Z","yo")];
var K=["f|9|2026-12-27T10:00:00Z|ana","f|8|2026-12-26T10:00:00Z|yo","f|7|2026-12-25T10:00:00Z|ana","f|6|2026-12-27T09:00:00Z|beto","f|5|2026-11-01T10:00:00Z|ana","a|ana|5"];
ok(F.amgSobran(K,ps,A,"yo",H).join()===[K[2],K[3],K[4]].join(),"se van la borrada, la de quien no es amigo y la de más de 30 días: "+F.amgSobran(K,ps,A,"yo",H));
var diez=[];for(var i=0;i<10;i++)diez.push(P(20+i,"2026-12-26T1"+(9-i)+":00:00Z","ana"));
ok(F.amgSobran([K[2]],diez,A,"yo",H).length===0,"si el muro trae más páginas, lo de abajo se queda");
console.log(f.length?"FALLAS ("+f.length+" de "+n+"):\n"+f.join("\n"):"amigos-foto: "+n+" pruebas bien");process.exit(f.length?1:0);
