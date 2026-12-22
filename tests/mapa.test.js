/* Pruebas del mapa del GPS (src/mapa.js): proyección, encuadre, cuadros y HTML del mapa quieto. Correr: node tests/mapa.test.js */
var M=require("../src/mapa.js");
var n=0,f=[];function ok(c,m){n++;if(!c)f.push(m);}
var q=M.mapXY(0,0,0);ok(q[0]===128&&Math.abs(q[1]-128)<1e-9,"0,0 es el centro del mundo");
var z=16,a=M.mapXY(19.0553,-98.2827,z),b=M.mapLL(a[0],a[1],z);ok(Math.abs(b[0]-19.0553)<1e-7&&Math.abs(b[1]+98.2827)<1e-7,"ida y vuelta lat/lon ↔ píxel");
/* cuadro contra la fórmula publicada por OpenStreetMap (Slippy map tilenames) */
var la=19.0553*Math.PI/180,N=Math.pow(2,z),tx=Math.floor((-98.2827+180)/360*N),ty=Math.floor((1-Math.log(Math.tan(la)+1/Math.cos(la))/Math.PI)/2*N);
ok(Math.floor(a[0]/256)===tx&&Math.floor(a[1]/256)===ty,"mismo cuadro que la fórmula de OpenStreetMap");
var T=M.mapCuadros([19.0553,-98.2827],z,390,300);
ok(T.length<=9&&T.every(function(t){return t[2]<390&&t[2]+256>0&&t[3]<300&&t[3]+256>0;}),"solo cuadros que se ven: "+T.length);
ok(T.some(function(t){return t[0]===tx&&t[1]===ty;}),"incluye el cuadro del centro");
ok(M.mapCuadros([0,179.99],3,390,300).every(function(t){return t[0]>=0&&t[0]<8;}),"da la vuelta en ±180°");
var rt=[[1905530,-9828270],[1906030,-9828270],[1906030,-9827270]],m=M.mapCabe(rt,320,190);
rt.forEach(function(p){var c=M.mapXY(m.c[0],m.c[1],m.z),x=M.mapXY(p[0]/1e5,p[1]/1e5,m.z);ok(Math.abs(x[0]-c[0])<=160&&Math.abs(x[1]-c[1])<=95,"el recorrido cabe");});
ok(M.mapCabe([rt[0],rt[0]],320,190).z===17,"dos puntos iguales: zoom máximo 17");
ok(M.mapCabe([[8000000,-17000000],[-8000000,17000000]],320,190).z===3,"recorrido enorme: zoom mínimo");
var h=M.mapFijo(rt,true);ok(!/NaN|undefined/.test(h),"sin NaN");ok(h.indexOf('href="https://www.openstreetmap.org/copyright"')>0,"con crédito");
ok((h.match(/<img /g)||[]).length===(h.match(/referrerpolicy="origin"/g)||[]).length,"cada cuadro manda el dominio (regla del servidor)");
var s=M.mapFijo(rt,false);ok(s.indexOf("<img")<0&&s.indexOf("polyline")>0,"sin calles: nada a OpenStreetMap y queda la traza");
ok(M.mapFijo([[1,2]],true)===""&&M.mapFijo(null,true)==="","sin recorrido, nada");
console.log(f.length?"FALLAS ("+f.length+" de "+n+"):\n"+f.join("\n"):"mapa: "+n+" pruebas bien");process.exit(f.length?1:0);
