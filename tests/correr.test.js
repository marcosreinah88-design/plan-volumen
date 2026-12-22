/* Pruebas de correr (src/correr.js y src/series.js): generador, semanas, tope, guía y limpieza. Correr: node tests/correr.test.js */
var C=require("../src/correr.js"),S=require("../src/series.js"),D=require("../src/deportes.js");
var n=0,f=[];function ok(c,m){n++;if(!c)f.push(m);}
function seg(x,T){return S.serPasos(x).reduce(function(a,p){return a+(!T||T.indexOf(p.k)>=0?S.serSeg("cor",p):0);},0);}
function km(x){return S.serPasos(x).reduce(function(a,p){return a+S.serSeg("cor",p)*(p.k==="sua"?8:5.5)/3600;},0);}
/* de cero: ninguna sesión se alarga más de 10 % sobre la mayor de antes; termina en 30 min seguidos */
var mx=0;for(var w=0;w<12;w++){var x=C.genCorrer({nv:0,min:45,n:3,i:0,sem:w}),k=km(x);ok(!mx||k<=mx*1.1+1e-9,"semana "+(w+1)+" sube más de 10 %: "+k.toFixed(2)+" vs "+mx.toFixed(2));mx=Math.max(mx,k);ok(seg(x)<=45*60,"cabe en 45 min: semana "+(w+1));}
ok(JSON.stringify(C.genCorrer({nv:0,min:45,n:3,i:2,sem:11}).b)==='[["cam",300,"s"],["sua",1800,"s"],["enf",300,"s"]]',"semana 12: 30 min seguidos");
/* todas las combinaciones */
[0,1,2].forEach(function(nv){["cal","mej"].forEach(function(fo){[10,20,30,45,60,75,90,120,300].forEach(function(min){[1,2,3,4,5,6,7].forEach(function(d){for(var sem=0;sem<14;sem++){
  var W=[],t=[nv,fo,min,d,sem].join(" ");for(var i=0;i<d;i++){var x=C.genCorrer({nv:nv,fo:fo,min:min,n:d,i:i,sem:sem});W.push(x);
    ok(JSON.stringify(S.serSanSes("cor",x))===JSON.stringify(x),"la sesión pasa limpia: "+t+" "+JSON.stringify(x));
    ok(seg(x)<=Math.max(20,Math.min(180,min))*60,"no se pasa del tiempo: "+t+" día "+i+" → "+seg(x)/60);
    var P=S.serPasos(x);ok(P.length===1||/cal|cam/.test(P[0].k)&&P[P.length-1].k==="enf","calienta y enfría: "+t);}
  var du=W.reduce(function(a,x){return a+seg(x,["rit","fue"]);},0),to=W.reduce(function(a,x){return a+seg(x);},0);
  ok(du<=to*.25+1,"lo fuerte es un cuarto o menos: "+t+" → "+(du/to).toFixed(2));
  if(nv===0||fo==="cal"||d<3||sem%4===3)ok(!du,"sin días fuertes: "+t);
  if(nv===0)ok(W.filter(function(x){return seg(x,["sua"])>0;}).length<=3,"de cero corre máximo 3 días: "+t);
  if(nv>0&&fo==="mej"&&d>=3&&min>=45&&sem%4!==3)ok(du>0,"sí hay día fuerte: "+t);}});});});});
ok(JSON.stringify(C.genCorrer({nv:2,fo:"mej",min:60,n:3,i:1,sem:0}).b).indexOf('[4,[["fue",240,"s"],["sua",180,"s"]]]')>0,"series 4 × 4 con 3 min suaves");
/* la semana avanza por lo hecho, no por el calendario */
var L0=new Date(2026,11,7),d1=new Date(2026,11,14),d2=new Date(2026,11,21),d3=new Date(2026,11,28);
ok(C.coSemana(0,L0,L0,{},3)===0,"primera semana");ok(C.coSemana(0,L0,d1,{"2026-12-07":1,"2026-12-10":1},3)===1,"con 2 sesiones avanza");
ok(C.coSemana(0,L0,d1,{"2026-12-07":1},3)===0,"con 1 de 3 se repite");ok(C.coSemana(0,L0,d1,{"2026-12-07":1},1)===1,"si solo corre 1 día, con 1 avanza");
ok(C.coSemana(4,L0,d1,{},3)===4&&C.coSemana(4,L0,d2,{},3)===3&&C.coSemana(4,L0,d3,{},3)===2&&C.coSemana(0,L0,d3,{},3)===0,"una semana sin correr no baja; desde la segunda, una cada vez");
/* tope de 10 % en 30 días */
var T=C.coTope({"2026-11-01":{km:20},"2026-12-01":{km:5},"2026-12-10":{km:3},"2026-12-21":{km:9}},"2026-12-21","2026-11-21");ok(T.km===5&&T.top===5.5,"tope de hoy: "+JSON.stringify(T));
ok(C.coTope({"2026-12-10":{m:30}},"2026-12-21","2026-11-21")===null,"sin km no hay tope");
/* guía */
var g={P:S.serPasos({b:[["cal",60,"s"],[2,[["fue",400,"m"],["sua",30,"s"]]]]}),i:0,a:0,m0:0,tr:[]};
ok(g.P.length===5&&g.P[3].r===2&&g.P[3].rt===2,"abre las repeticiones");
ok(S.serAvanza(g,59000,100)===0&&S.serAvanza(g,60000,100)===1&&g.i===1,"avanza por tiempo");
ok(S.serFalta(g,60000,300).tx==="200 m","lo que falta en metros: "+S.serFalta(g,60000,300).tx);
ok(S.serAvanza(g,180000,500)===1&&JSON.stringify(g.tr[1])==='["fue",120,400]',"avanza por distancia: "+JSON.stringify(g.tr));
ok(S.serFalta(g,190000,520).tx==="0:20","lo que falta en tiempo");
ok(S.serAvanza(g,195000,530,true)===1&&JSON.stringify(g.tr[2])==='["sua",15,30]',"Siguiente corta el tramo donde va");
var h={P:S.serPasos({b:[["cal",60,"s"],["sua",60,"s"],["enf",60,"s"]]}),i:0,a:0,m0:0,tr:[]};ok(S.serAvanza(h,150000,300)===2&&h.i===2&&h.a===120000&&h.tr.reduce(function(a,x){return a+x[2];},0)===240,"si la pantalla se apagó, recupera varios tramos: "+JSON.stringify(h));
ok(S.serAvanza(h,900000,999)===1&&S.serAvanza(h,950000,1200)===0&&S.serFalta(h,1,1)===null,"al terminar ya no avanza");
/* limpieza */
var P=D.depSanPlan({cor:{d:["mar"],min:45,nv:1,fo:"mej",ini:"2026-12-21",s0:3,x:1,mia:{mar:{t:"<b>Uno",b:[["sua",600,"s"],["toString",60,"s"],["sua",1,"s"],["sua",60,"x"],[3,[["fue",60,"s"],["zzz",1,"s"]]],[99,[["fue",60,"s"]]],"x"]},hoy:{b:[["sua",600,"s"]]},jue:{b:[]}}},cam:{d:["lun"],nv:1}});
ok(JSON.stringify(P.cor)==='{"d":["mar"],"min":45,"h":"","nv":1,"fo":"mej","ini":"2026-12-21","s0":3,"mia":{"mar":{"t":"bUno","b":[["sua",600,"s"],[3,[["fue",60,"s"]]]]}}}'&&P.cam.nv===undefined,"plan limpio: "+JSON.stringify(P));
ok(JSON.stringify(D.depSanPlan({cor:{nv:9,fo:"constructor",ini:"2026-99-01",s0:40,mia:[1],arm:1}}).cor)==='{"d":[],"min":60,"h":"","arm":1}',"valores raros fuera");
var M=S.serSanSes("cor",{b:[1,2,3,4,5,6,7,8,9].map(function(){return [30,[["fue",30,"s"],["sua",30,"s"]]];})});ok(S.serPasos(M).length<=200,"máximo 200 tramos");
var s=D.depSanSes("cor",{m:30,km:5,tr:[["fue",60,200],["x",1,1],["sua",-1,2]],bt:8});ok(JSON.stringify(s)==='{"m":30,"tr":[["fue",60,200]],"bt":8,"km":5}',"sesión limpia: "+JSON.stringify(s));
ok(D.depResumen("cor",s)==="5 km · 6:00 /km · 1 de 8 tramos","resumen: "+D.depResumen("cor",s));ok(!D.depSanSes("cam",{m:30,tr:[["fue",60,200]]}).tr,"los tramos solo van en correr");
C.coListas().forEach(function(x){ok(JSON.stringify(S.serSanSes("cor",x))===JSON.stringify(x),"lista para usar: "+x.t);});
console.log(f.length?"FALLAS ("+f.length+" de "+n+"):\n"+f.slice(0,25).join("\n"):"correr: "+n+" pruebas bien");process.exit(f.length?1:0);
