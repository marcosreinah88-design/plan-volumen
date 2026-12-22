/* Pruebas de box, tenis y pádel (src/rounds.js y src/equipo.js): generador, zonas, equipo y limpieza. Correr: node tests/rounds.test.js */
var E=require("../src/equipo.js"),S=require("../src/series.js"),D=require("../src/deportes.js");
var n=0,f=[];function ok(c,m){n++;if(!c)f.push(m);}
var A=E.eqTodos(),ZN=[[],["rod"],["hom"],["cod","mun"],["rod","hom","lum","cod","mun"]];
function seg(x){return S.serPasos(x).reduce(function(a,p){return a+p.v;},0);}
["ten","pad","box"].forEach(function(k){var X=E.eqTipos(k),vis={},box=k==="box",G=box?"rou":"raq";
  [0,1,2].forEach(function(nv){["tod","tec","fis"].forEach(function(fo){(box?["s","c","e"]:["s","e"]).forEach(function(con){[10,20,30,45,60,90,180].forEach(function(min){ZN.forEach(function(z){for(var i=0;i<3;i++)for(var sem=0;sem<4;sem++)(box?[0]:[0,1]).forEach(function(solo){
    var o={k:k,nv:nv,fo:fo,con:con,min:min,i:i,sem:sem,z:z,solo:solo},t=JSON.stringify(o),x=E.genEquipo(o),P=S.serPasos(x);
    ok(JSON.stringify(S.serSanSes(k,x))===JSON.stringify(x),"la sesión pasa limpia: "+t+JSON.stringify(x));
    if(!solo)ok(seg(x)<=Math.max(15,min)*60,"no se pasa del tiempo: "+t+" → "+seg(x)/60);else ok(seg(x)<=20*60&&seg(x)>=7*60,"calentamiento de 7 a 20 min: "+t+" → "+seg(x)/60);
    ok(A[P[0].k][4]==="cal"&&(solo||P[P.length-1].k==="sol"),"calienta y termina suave: "+t);
    P.forEach(function(p){vis[p.k]=1;var a=A[p.k];if(!X[p.k]||a[6]>nv||a[8]===1&&con!=="e"||a[8]===2&&con==="s"||a[7].some(function(q){return z.indexOf(q)>=0;}))ok(false,"no debía salir "+p.k+": "+t);});
    ok(!P.some(function(p,j){return p.k==="des"&&P[j+1]&&P[j+1].k==="des"&&p.v<120&&P[j+1].v<120;}),"sin dos descansos seguidos: "+t);
    var R=P.filter(function(p){return A[p.k][4]===G;}),dis={};R.forEach(function(p){dis[p.k]=1;});
    if(!solo&&min>=30)ok(R.length>=(box?3:2),"lleva "+G+": "+t);
    if(!solo&&min>=45)ok(Object.keys(dis).length>=(fo==="tec"||box?3:2),"variedad: "+t+" "+Object.keys(dis));
    if(box){ok(R.length<=[8,15,12][nv],"tope de rounds: "+t);ok(R.every(function(p){return p.v===(nv===2?180:120);}),"duración del round: "+t);ok(!R.length||R[0].k==="xso","empieza con sombra: "+t);
      if(min>=45&&!z.length&&con!=="s")ok(R.some(function(p){return A[p.k][8]===(con==="e"?1:2);}),"usa lo que tiene: "+t);}
    else if(!solo){if(min>=45&&min<=90)ok(seg(x)>=min*60*.7,"aprovecha el tiempo: "+t+" → "+seg(x)/60);if(fo==="tec")ok(!P.some(function(p){return A[p.k][4]==="fis";}),"sin condición: "+t);if(fo==="fis"&&min>=60)ok(P.some(function(p){return A[p.k][4]==="fis";}),"lleva condición: "+t);}
  });});});});});});
  Object.keys(X).forEach(function(q){ok(vis[q],k+": nunca sale "+q);});
  ok(JSON.stringify(E.genEquipo({k:k,min:60,i:0,sem:0}).b)!==JSON.stringify(E.genEquipo({k:k,min:60,i:0,sem:1}).b),k+": cambia por semana");
  E.eqListas(k).forEach(function(x){ok(JSON.stringify(S.serSanSes(k,x))===JSON.stringify(x),"lista para usar: "+k+" "+x.t);});});
ok(!/sparring/i.test(JSON.stringify(E.eqTipos("box"))),"no hay sparring");
["fut","bas","vol","ten","pad","box"].forEach(function(k){[0,1].forEach(function(p){ok(!!E.eqTipos(k)[S.serNuevo(k,p)[0]],"renglón nuevo del editor: "+k);});});
/* limpieza */
var P=D.depSanPlan({box:{d:["mar"],min:60,nv:1,fo:"fis",con:"c",x:1,mia:{mar:{t:"A",b:[["xso",180,"s"],["bot",60,"s"],["xso",100,"m"],[3,[["xcj",120,"s"],["des",60,"s"]]]]}}},ten:{d:["lun"],nv:0,con:"c"}});
ok(JSON.stringify(P.box)==='{"d":["mar"],"min":60,"h":"","nv":1,"fo":"fis","con":"c","mia":{"mar":{"t":"A","b":[["xso",180,"s"],[3,[["xcj",120,"s"],["des",60,"s"]]]]}}}'&&P.ten.con===undefined&&P.ten.nv===0,"plan limpio: "+JSON.stringify(P));
var s=D.depSanSes("box",{m:50,ti:"ent",tr:[["xso",120,0],["rde",60,0]],bt:9});ok(JSON.stringify(s)==='{"m":50,"tr":[["xso",120,0]],"bt":9}',"sesión limpia: "+JSON.stringify(s));
s=D.depSanSes("ten",{m:90,ti:"par",sg:2,sp:1,tr:[["rde",60,0]]});ok(JSON.stringify(s)==='{"m":90,"tr":[["rde",60,0]],"ti":"par","sg":2,"sp":1}',"partido limpio: "+JSON.stringify(s));
console.log(f.length?"FALLAS ("+f.length+" de "+n+"):\n"+f.slice(0,20).join("\n").slice(0,5000):"rounds: "+n+" pruebas bien");process.exit(f.length?1:0);
