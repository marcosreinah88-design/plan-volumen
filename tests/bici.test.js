/* Pruebas de bici (src/bici.js y src/series.js): generador, semanas y limpieza. Correr: node tests/bici.test.js */
var B=require("../src/bici.js"),S=require("../src/series.js"),D=require("../src/deportes.js");
var n=0,f=[];function ok(c,m){n++;if(!c)f.push(m);}
function seg(x,T){return S.serPasos(x).reduce(function(a,p){return a+(!T||T.indexOf(p.k)>=0?S.serSeg("bic",p):0);},0);}
/* de cero: 20 a 45 min y ninguna semana sube más de 15 % */
for(var w=0;w<8;w++){var x=B.genBici({nv:0,min:60,n:3,i:0,sem:w});ok(seg(x)===B.BIW[w]*60,"semana "+(w+1));ok(!w||B.BIW[w]<=B.BIW[w-1]*1.15,"semana "+(w+1)+" sube más de 15 %");}
ok(seg(B.genBici({nv:0,min:30,n:3,i:0,sem:7}))===1800,"respeta los minutos que tienes");
[0,1,2].forEach(function(nv){["cal","mej"].forEach(function(fo){["c","f"].forEach(function(lu){[10,20,30,45,60,75,90,120,300].forEach(function(min){[1,2,3,4,5,6,7].forEach(function(d){for(var sem=0;sem<10;sem++){
  var W=[],t=[nv,fo,lu,min,d,sem].join(" ");for(var i=0;i<d;i++){var x=B.genBici({nv:nv,fo:fo,lu:lu,min:min,n:d,i:i,sem:sem});W.push(x);
    ok(JSON.stringify(S.serSanSes("bic",x))===JSON.stringify(x),"la sesión pasa limpia: "+t+" "+JSON.stringify(x));
    ok(seg(x)<=Math.max(20,Math.min(180,min))*60,"no se pasa del tiempo: "+t+" día "+i+" → "+seg(x)/60);
    var P=S.serPasos(x);ok(P[0].k==="cal"&&P[P.length-1].k==="enf"&&P[P.length-1].v>=300,"calienta y enfría: "+t);
    ok(lu==="f"||!P.some(function(p){return p.k==="fue"&&p.v<60;}),"en la calle no hay series de 30 s: "+t);}
  var du=W.reduce(function(a,x){return a+seg(x,["rit","fue"]);},0),to=W.reduce(function(a,x){return a+seg(x);},0),df=W.filter(function(x){return seg(x,["rit","fue"])>0;}).length;
  ok(du<=to*.25+1,"lo fuerte es un cuarto o menos: "+t+" → "+(du/to).toFixed(2));ok(df<=(nv===2&&d>=5?2:1),"días fuertes: "+t);
  if(nv===0||fo==="cal"||d<2||sem%4===3)ok(!du,"sin días fuertes: "+t);
  if(nv>0&&fo==="mej"&&d>=2&&min>=45&&sem%4!==3)ok(du>0,"sí hay día fuerte: "+t);}});});});});});
function g(o){return JSON.stringify(B.genBici(o).b);}
ok(g({nv:2,fo:"mej",min:75,n:3,i:1,sem:2}).indexOf('[4,[["fue",480,"s"],["sua",180,"s"]]]')>0,"4 × 8 min: "+g({nv:2,fo:"mej",min:75,n:3,i:1,sem:2}));
ok(g({nv:1,fo:"mej",min:60,n:3,i:1,sem:0}).indexOf('[4,[["fue",240,"s"],["sua",180,"s"]]]')>0,"4 × 4 min en nivel 1");
ok(g({nv:2,fo:"mej",lu:"f",min:90,n:3,i:1,sem:1}).split('[13,[["fue",30,"s"],["sua",15,"s"]]]').length===4,"3 bloques de 30 y 15 s en bici fija");
/* limpieza */
var P=D.depSanPlan({bic:{d:["mar"],min:45,nv:1,fo:"mej",lu:"f",ini:"2026-12-21",s0:3,x:1,mia:{mar:{t:"<b>Uno",b:[["sub",600,"s"],["cam",60,"s"],["sua",20000,"m"]]}}}});
ok(JSON.stringify(P.bic)==='{"d":["mar"],"min":45,"h":"","nv":1,"fo":"mej","lu":"f","ini":"2026-12-21","s0":3,"mia":{"mar":{"t":"bUno","b":[["sub",600,"s"],["sua",20000,"m"]]}}}',"plan limpio: "+JSON.stringify(P));
ok(JSON.stringify(D.depSanPlan({bic:{nv:9,fo:"constructor",lu:"x",ini:"2026-99-01",s0:40,mia:[1],arm:1}}).bic)==='{"d":[],"min":60,"h":"","arm":1}',"valores raros fuera");
var s=D.depSanSes("bic",{m:60,km:25,tr:[["fue",60,500],["cam",1,1]],bt:8});ok(JSON.stringify(s)==='{"m":60,"tr":[["fue",60,500]],"bt":8,"km":25}',"sesión limpia: "+JSON.stringify(s));
ok(D.depResumen("bic",s)==="25 km · 25 km/h · 1 de 8 tramos","resumen: "+D.depResumen("bic",s));
B.biListas().forEach(function(x){ok(JSON.stringify(S.serSanSes("bic",x))===JSON.stringify(x),"lista para usar: "+x.t);});
console.log(f.length?"FALLAS ("+f.length+" de "+n+"):\n"+f.slice(0,25).join("\n"):"bici: "+n+" pruebas bien");process.exit(f.length?1:0);
