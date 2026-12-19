/* Pruebas del GPS (src/gps.js): distancia, filtros de puntos, recorrido simplificado y limpieza. Correr: node tests/gps.test.js */
var G=require("../src/gps.js");
var n=0,f=[];function ok(c,m){n++;if(!c)f.push(m);}
var d=G.gpsDist([19.0,-98.2],[19.009,-98.2]);ok(Math.abs(d-1000.8)<3,"1/1000 de grado de latitud ≈ 111 m (9 → ~1 km): "+d);
/* corredor: 1 punto cada 5 s a ~3.3 m/s hacia el norte */
var st={k:"cor",pts:[],m:0},t=0,lat=19.0,r=[];
for(var i=0;i<60;i++){r.push(G.gpsPaso(st,[lat,-98.2,t,8]));lat+=0.00015;t+=5000;}
ok(Math.abs(st.m-59*16.68)<20,"suma la distancia: "+Math.round(st.m)+" m");
ok(G.gpsPaso(st,[lat,-98.2,t,80])==="mal","precisión peor de 35 m no cuenta");
ok(G.gpsPaso(st,[lat-0.00015+0.00001,-98.2,t+5000,8])==="quieto","menos de 3 m no suma");
var m0=st.m;ok(G.gpsPaso(st,[lat+0.01,-98.2,t+10000,8])==="salto"&&st.m===m0,"un salto de 1 km en 5 s se tira");
for(var j=0;j<4;j++)G.gpsPaso(st,[lat+0.02,-98.2,t+11000+j*1000,8]);ok(st.pts.length===61,"después de 5 saltos seguidos empieza tramo nuevo sin sumar: "+st.pts.length+" "+(st.m===m0));
st.corte=true;var m1=st.m;G.gpsPaso(st,[lat+0.05,-98.2,t+90000,8]);ok(st.m===m1,"después de una pausa no se suma el tramo");
/* bici permite más velocidad que caminar */
var b={k:"bic",pts:[],m:0};G.gpsPaso(b,[19,-98.2,0,5]);ok(G.gpsPaso(b,[19.001,-98.2,10000,5])==="ok","bici a 40 km/h vale");
var c={k:"cam",pts:[],m:0};G.gpsPaso(c,[19,-98.2,0,5]);ok(G.gpsPaso(c,[19.001,-98.2,10000,5])==="salto","caminar a 40 km/h no");
/* hueco (pantalla apagada): se cuenta en línea recta y se avisa */
var h={k:"cam",pts:[],m:0};G.gpsPaso(h,[19,-98.2,0,5]);G.gpsPaso(h,[19.001,-98.2,120000,5]);ok(h.hueco>=120000&&h.m>100,"hueco de 2 min caminando 111 m: se suma y se avisa");
var rt=G.gpsSimpl(st.pts,20);ok(rt.length<=20&&rt.length>=2&&rt.every(function(p){return p[0]===Math.round(p[0]);}),"recorrido simplificado a enteros, máx. 20: "+rt.length);
var L=st.pts[st.pts.length-1];ok(rt[rt.length-1][0]===Math.round(L[0]*1e5),"el recorrido termina en el último punto");
ok(G.gpsSanRt([[1900000,-9820000],[1900010,-9820000],"x",[1.5,2],[99999999,0]]).length===2,"limpieza: solo pares de enteros en rango");
ok(G.gpsSanRt([[1,2]])===null&&G.gpsSanRt("no")===null,"menos de 2 puntos o raro → nada");
var svg=G.gpsSVG(rt,300,150);ok(/^<svg/.test(svg)&&svg.indexOf("polyline")>0&&!/NaN/.test(svg),"dibujo sin NaN");
ok(!/NaN/.test(G.gpsSVG([[1900000,-9820000],[1900000,-9820000]],300,150)),"dos puntos iguales no rompen el dibujo");
ok(G.gpsHMS(3725000)==="1:02:05"&&G.gpsHMS(65000)==="1:05","tiempo h:mm:ss");
console.log(f.length?"FALLAS ("+f.length+" de "+n+"):\n"+f.join("\n"):"gps: "+n+" pruebas bien");process.exit(f.length?1:0);
