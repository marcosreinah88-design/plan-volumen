/* Pruebas del modo viaje (src/viaje.js): limpieza de rangos y series, juntar copias, cerrar el viaje y rutinas. Correr: node tests/viaje.test.js */
var V=require("../src/viaje.js"),fs=require("fs"),path=require("path");
var n=0,f=[];function ok(c,m){n++;if(!c)f.push(m);}
var R=V.vjSanR([{i:"2026-12-24",f:"2026-12-26"},{i:"2026-12-20",f:"2026-12-25"},{i:"2026-12-30",f:"2026-12-29"},{i:"x",f:"2026-12-31"},"hack",{i:"2027-01-05",f:"2027-01-05",z:1}]);
ok(JSON.stringify(R)==='[{"i":"2026-12-20","f":"2026-12-26"},{"i":"2027-01-05","f":"2027-01-05"}]',"rangos: ordenados, encimados se juntan, raros fuera: "+JSON.stringify(R));
ok(V.vjSanR([])===null&&V.vjSanR("no")===null&&V.vjSanR({i:"2026-12-20"})===null,"sin rangos válidos → nada");
var many=[];for(var i=1;i<=40;i++){var d=new Date(2026,0,i*3);var s=d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2);many.push({i:s,f:s});}
ok(V.vjSanR(many).length===30&&V.vjSanR(many)[29].i===many[39].i,"máximo 30 viajes, se quedan los más nuevos");
var S=V.vjSanDia([[1,0,1,1],[true,"1",2],"x",[0,0,0],[1],[1],[1],[1]]);
ok(JSON.stringify(S)==='[[1,0,1],[1,0,0],[],[0,0,0],[1],[1]]',"series: 3 por ejercicio, 6 ejercicios, solo 0/1: "+JSON.stringify(S));
ok(V.vjSanDia("x")===null&&V.vjSanDia([])===null&&V.vjSanDia([5,"a"])===null,"series raras → nada");
ok(V.vjCuenta([[1,1,0],[1,0,0],[]])===3&&V.vjCuenta(null)===0,"contar series");
ok(V.vjJunta(undefined,[[1]])[0][0]===1&&V.vjJunta([[0]],[[1]])[0][0]===0&&V.vjJunta(undefined,undefined)===undefined,"juntar: gana la copia nueva");
ok(V.vjSab("2026-12-20")==="2026-12-26"&&V.vjSab("2026-12-21")==="2026-12-26"&&V.vjSab("2026-12-26")==="2027-01-02","sábado siguiente (domingo 20 → sábado 26)");
var L=V.vjAgrega([{i:"2026-11-01",f:"2026-11-03"}],"2026-12-20","2026-12-26");
ok(L.length===2&&L[1].f==="2026-12-26","agregar un viaje conserva los pasados");
var C=V.vjCierra(L,"2026-12-23","2026-12-22",false);ok(C[1].f==="2026-12-22"&&C[0].f==="2026-11-03","ya regresé: cierra ayer y deja los viejos");
C=V.vjCierra(L,"2026-12-23","2026-12-22",true);ok(C[1].f==="2026-12-23","ya regresé con series de hoy: hoy sigue contando");
C=V.vjCierra([{i:"2026-12-20",f:"2026-12-26"}],"2026-12-20","2026-12-19",false);ok(C===null,"regresar el mismo día que empezó, sin series: se borra");
ok(V.vjEnR(L,"2026-12-24").i==="2026-12-20"&&V.vjEnR(L,"2026-12-27")===null&&V.vjEnR(null,"2026-12-24")===null,"día dentro de un viaje");
["dom","lun","mar","mie","jue","vie","sab"].forEach(function(k){var r=V.vjRutK(k);ok(r&&r.t&&r.m&&r.ex.length===4&&r.ex.every(function(e){return V.VJE[e];}),"rutina de "+k+" con 4 ejercicios conocidos");});
ok(V.vjRutK("xyz").t==="Torso","día raro → torso");
var MO=JSON.parse(fs.readFileSync(path.join(__dirname,"..","ex","modelos.json"),"utf8")).m;
Object.keys(V.VJE).forEach(function(k){var e=V.VJE[k];ok(e.length===4&&/^[A-Za-z0-9_-]{1,80}$/.test(e[1]),"ejercicio "+k+" bien armado");
  [0,1].forEach(function(j){ok(fs.existsSync(path.join(__dirname,"..","ex","m-"+(MO["vj-"+k].de||"vj-"+k)+"-"+j+".webp")),"foto de "+k+"-"+j);});});
["mie","sab"].forEach(function(k){ok(V.vjRutK(k).ex.every(function(e){return !/sentadilla|zancada|salto/i.test(V.VJE[e][0]);}),"pierna de viaje sin sentadillas ni saltos ("+k+")");});
console.log(f.length?"FALLAS ("+f.length+" de "+n+"):\n"+f.join("\n"):"viaje: "+n+" pruebas bien");process.exit(f.length?1:0);
