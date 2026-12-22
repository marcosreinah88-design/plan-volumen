/* Pruebas de cambiar ejercicio (src/cambio.js): limpieza, periodos "siempre" y volver. Correr: node tests/cambio.test.js */
var C=require("../src/cambio.js");
var n=0,f=[];function ok(c,m){n++;if(!c)f.push(m);}
ok(JSON.stringify(C.swSanDia({"press-banca":"press-pecho-maquina","X":"a","b":"b","c":"<x>",d:5}))==='{"press-banca":"press-pecho-maquina"}',"día: solo ids válidos y distintos");
ok(JSON.stringify(C.swSanDia({}))==="{}"&&C.swSanDia([])===null&&C.swSanDia("x")===null,"día: {} se queda, basura fuera");
var big={};for(var i=0;i<40;i++)big["a"+i]="b"+i;ok(Object.keys(C.swSanDia(big)).length===30,"día: máximo 30");
var P=C.swSanFijo({a:[{e:"b",d:"2027-01-11"},{e:"c",d:"2027-01-01",h:"2027-01-05"},{e:"a",d:"2027-01-02"},{e:"d",d:"x"},{e:"e",d:"2027-02-01",h:"2027-01-01"}],"B":[{e:"x",d:"2027-01-01"}],z:"no"});
ok(JSON.stringify(P)==='{"a":[{"e":"c","d":"2027-01-01","h":"2027-01-05"},{"e":"b","d":"2027-01-11"}]}',"siempre: ordenado y sin raros: "+JSON.stringify(P));
ok(C.swSanFijo({})===null&&C.swSanFijo({a:[]})===null,"siempre: vacío → nada");
ok(C.swFijoEn(P,"a","2027-01-03")==="c"&&C.swFijoEn(P,"a","2027-01-05")===null&&C.swFijoEn(P,"a","2027-01-11")==="b"&&C.swFijoEn(P,"a","2027-03-01")==="b"&&C.swFijoEn(P,"q","2027-01-11")===null&&C.swFijoEn(null,"a","2027-01-11")===null,"qué toca cada día");
var Q=C.swPon(P,"a","d","2027-01-20");ok(C.swFijoEn(Q,"a","2027-01-19")==="b"&&C.swFijoEn(Q,"a","2027-01-20")==="d"&&Q.a.length===3,"poner otro cierra el anterior");
var R=C.swQuita(Q,"a","2027-01-25");ok(C.swFijoEn(R,"a","2027-01-25")===null&&C.swFijoEn(R,"a","2027-01-22")==="d","volver cierra el periodo y deja los días de antes");
var S=C.swQuita({a:[{e:"b",d:"2027-01-11"}]},"a","2027-01-11");ok(!S.a,"volver el mismo día que empezó lo borra");
ok(JSON.stringify(C.swPon({},"a","a","2027-01-11"))==="{}","cambiar por sí mismo no guarda nada");
ok(JSON.stringify(P)==='{"a":[{"e":"c","d":"2027-01-01","h":"2027-01-05"},{"e":"b","d":"2027-01-11"}]}',"no cambia el original");
ok(C.swTodos(P,[{a:"z"},{b:"y"},null],"a").sort().join()==="b,c,z","todos los que tomaron su lugar");
ok(C.swNorm("Fondos en Paralelas Ñ")==="fondos en paralelas n","buscar sin acentos");
console.log(f.length?"FALLAS ("+f.length+" de "+n+"):\n"+f.join("\n"):"cambio: "+n+" pruebas bien");process.exit(f.length?1:0);
