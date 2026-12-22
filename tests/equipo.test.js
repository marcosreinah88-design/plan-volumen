/* Pruebas de fútbol, básquet y voleibol (src/equipo.js y src/series.js): ejercicios, generador, zonas y limpieza. Correr: node tests/equipo.test.js */
var E=require("../src/equipo.js"),S=require("../src/series.js"),D=require("../src/deportes.js");
var n=0,f=[];function ok(c,m){n++;if(!c)f.push(m);}
var A=E.eqTodos(),ZN=["rod","hom","lum","cod","mun"];
Object.keys(A).forEach(function(q){var x=A[q];ok(x.length===9&&typeof x[0]==="string"&&x[1]>=0&&x[1]<=4&&x[2].length>10&&x[3]===0&&(q==="des"||E.eqBlo(x[4]))&&/^[fbvtpx]+$/.test(x[5])&&x[7].every(function(z){return ZN.indexOf(z)>=0;}),"ejercicio completo: "+q);});
function seg(x,T){return S.serPasos(x).reduce(function(a,p){return a+(!T||T(A[p.k])?p.v:0);},0);}
["fut","bas","vol"].forEach(function(k){var X=E.eqTipos(k),vis={};
  [0,1,2].forEach(function(nv){["tod","tec","fis"].forEach(function(fo){["s","e"].forEach(function(con){[10,30,45,60,90,180].forEach(function(min){[[],["rod"],["hom"],["rod","hom","lum","cod","mun"]].forEach(function(z){for(var i=0;i<3;i++)for(var sem=0;sem<3;sem++)[0,1].forEach(function(solo){
    var o={k:k,nv:nv,fo:fo,con:con,min:min,i:i,sem:sem,z:z,solo:solo},t=JSON.stringify(o),x=E.genEquipo(o),P=S.serPasos(x);
    ok(JSON.stringify(S.serSanSes(k,x))===JSON.stringify(x),"la sesión pasa limpia: "+t+JSON.stringify(x));
    if(!solo)ok(seg(x)<=Math.max(15,min)*60,"no se pasa del tiempo: "+t+" → "+seg(x)/60);else ok(seg(x)<=20*60&&seg(x)>=8*60,"calentamiento de 8 a 20 min: "+t+" → "+seg(x)/60);
    ok(P[0].k==="tro"&&(solo||P[P.length-1].k==="sol"),"empieza trotando y termina suave: "+t);
    P.forEach(function(p){vis[p.k]=1;var a=A[p.k];if(!X[p.k]||a[6]>nv||a[8]&&con!=="e"||a[7].some(function(q){return z.indexOf(q)>=0;}))ok(false,"no debía salir "+p.k+": "+t);});
    ["cal","pre","rap"].forEach(function(b){ok(P.some(function(p){return A[p.k][4]===b;}),"lleva "+b+": "+t);});
    ok(!P.some(function(p,j){return p.k==="des"&&P[j+1]&&P[j+1].k==="des"&&p.v<120&&P[j+1].v<120;}),"sin dos cambios seguidos: "+t);
    if(!solo&&min>=30)ok(P.some(function(p){return A[p.k][4]==="bal";}),"lleva balón: "+t);
    if(!solo&&min>=45){var bl={},hay=Object.keys(X).filter(function(q){var a=A[q];return a[4]==="bal"&&a[6]<=nv&&(!a[8]||con==="e")&&!a[7].some(function(w){return z.indexOf(w)>=0;});}).length;P.forEach(function(p){if(A[p.k][4]==="bal")bl[p.k]=1;});
      ok(Object.keys(bl).length>=(fo==="tec"?Math.min(3,hay):Math.min(2,hay)),"varios ejercicios con balón: "+t);
      ok(min>90||seg(x)>=min*60*.7,"aprovecha el tiempo: "+t+" → "+seg(x)/60);
      if(fo==="fis")ok(P.some(function(p){return A[p.k][4]==="fis";}),"lleva condición: "+t);}
    if(fo==="tec")ok(!P.some(function(p){return A[p.k][4]==="fis";}),"técnica sin condición: "+t);
  });});});});});});
  Object.keys(X).forEach(function(q){ok(vis[q],k+": nunca sale "+q);});
  ok(JSON.stringify(E.genEquipo({k:k,min:60,i:0,sem:0}).b)!==JSON.stringify(E.genEquipo({k:k,min:60,i:0,sem:1}).b),k+": cambia por semana");
  E.eqListas(k).forEach(function(x){ok(JSON.stringify(S.serSanSes(k,x))===JSON.stringify(x),"lista para usar: "+k+" "+x.t);});});
/* limpieza */
var P=D.depSanPlan({fut:{d:["mar"],min:60,nv:1,fo:"fis",con:"e",x:1,mia:{mar:{t:"A",b:[["con",180,"s"],["bot",60,"s"],["con",100,"m"],[2,[["pl0",30,"s","cro"],["des",10,"s"]]]]}}},bai:{d:["lun"],nv:1}});
ok(JSON.stringify(P.fut)==='{"d":["mar"],"min":60,"h":"","nv":1,"fo":"fis","con":"e","mia":{"mar":{"t":"A","b":[["con",180,"s"],[2,[["pl0",30,"s"],["des",10,"s"]]]]}}}'&&P.bai.nv===undefined,"plan limpio: "+JSON.stringify(P));
ok(JSON.stringify(D.depSanPlan({bas:{nv:5,fo:"toString",con:1,mia:[],arm:1}}).bas)==='{"d":[],"min":60,"h":"","arm":1}',"valores raros fuera");
var s=D.depSanSes("vol",{m:50,ti:"par",r:"g",tr:[["ant",60,0],["con",60,0]],bt:9});ok(JSON.stringify(s)==='{"m":50,"tr":[["ant",60,0]],"bt":9,"ti":"par","r":"g"}',"sesión limpia: "+JSON.stringify(s));
console.log(f.length?"FALLAS ("+f.length+" de "+n+"):\n"+f.slice(0,20).join("\n").slice(0,5000):"equipo: "+n+" pruebas bien");process.exit(f.length?1:0);
