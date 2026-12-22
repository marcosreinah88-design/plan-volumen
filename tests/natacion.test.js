/* Pruebas de natación (src/natacion.js y src/series.js): generador, estilos, guía en la alberca y limpieza. Correr: node tests/natacion.test.js */
var N=require("../src/natacion.js"),S=require("../src/series.js"),D=require("../src/deportes.js"),C=require("../src/correr.js");
var n=0,f=[];function ok(c,m){n++;if(!c)f.push(m);}
function seg(x,fa,T){return S.serPasos(x).reduce(function(a,p){return a+(!T||T.indexOf(p.k)>=0?S.serSeg("nat",p,fa):0);},0);}
/* nivel 1: sube 15 % o menos por semana y termina en 400 m seguidos */
[25,50].forEach(function(al){var mx=0;for(var w=0;w<12;w++){var x=N.genNatacion({nv:1,al:al,min:60,n:3,i:0,sem:w}),m=S.serMts(x);if(al===25)ok(!mx||m<=mx*1.15,"semana "+(w+1)+" sube más de 15 %: "+m+" vs "+mx);mx=Math.max(mx,m);}
  ok(x.t==="400 m seguidos","semana 12: "+x.t);});
ok(JSON.stringify(N.genNatacion({nv:1,al:25,min:45,n:3,i:0,sem:0}).b[2])==='[8,[["sua",25,"m","cro"],["des",45,"s"]]]',"semana 1: 8 × 25");
/* todas las combinaciones */
[1,2,3].forEach(function(nv){["cal","mej"].forEach(function(fo){[25,50].forEach(function(al){[undefined,75,165,300].forEach(function(rt){[10,20,30,45,60,90,180].forEach(function(min){[1,2,3,4,5,7].forEach(function(d){for(var sem=0;sem<13;sem++){
  var W=[],fa=N.naRt({nv:nv,rt:rt})/165,t=[nv,fo,al,rt,min,d,sem].join(" ");for(var i=0;i<d;i++){var x=N.genNatacion({nv:nv,fo:fo,al:al,rt:rt,es:"dor",min:min,n:d,i:i,sem:sem});W.push(x);
    ok(JSON.stringify(S.serSanSes("nat",x))===JSON.stringify(x),"la sesión pasa limpia: "+t+" "+JSON.stringify(x));
    ok(seg(x,fa)<=Math.max(20,min)*60+1,"no se pasa del tiempo: "+t+" día "+i+" → "+(seg(x,fa)/60).toFixed(1));
    var P=S.serPasos(x);ok(P[0].k==="cal"&&P[P.length-1].k==="enf"&&P.some(function(p){return /sua|rit|fue|tec/.test(p.k);}),"calienta, nada y suelta: "+t+" día "+i+" "+JSON.stringify(x.b));
    ok(P.every(function(p){return p.u==="s"?p.k==="des":p.v%al===0;}),"los metros caen en la orilla: "+t);
    ok(P.every(function(p,j){return !(p.k==="fue")||P[j+1].k==="des"&&P[j+1].v===120;}),"cada fuerte lleva 2 min de descanso: "+t);}
  var du=W.reduce(function(a,x){return a+seg(x,fa,["rit","fue"]);},0),to=W.reduce(function(a,x){return a+seg(x,fa);},0);
  ok(!du||du<=to*.25+1,"lo fuerte es un cuarto o menos: "+t+" → "+(du/to).toFixed(2));
  if(nv===1||fo==="cal"||d<2||sem%4===3)ok(!du,"sin días fuertes: "+t);
  if(nv>1&&fo==="mej"&&d>=2&&min>=45&&(rt||0)<300&&sem%4!==3)ok(du>0,"sí hay día fuerte: "+t);}});});});});});});
/* guía: al llegar marcas, el descanso corre solo, y "toda la serie" suma los metros sin inventar tiempos */
var g={P:S.serPasos({b:[["cal",100,"m","lib"],[3,[["sua",50,"m","cro"],["des",20,"s"]]],["enf",50,"m"]]}),i:0,a:0,m0:0,tr:[],mt:1};
ok(g.P[1].e==="cro"&&g.P[1].b===1&&g.P[7].b===2&&g.P[7].e===undefined,"estilo y bloque: "+JSON.stringify(g.P[1]));
ok(S.serAvanza(g,120000,0)===0&&S.serAvanza(g,120000,0,true)===1&&JSON.stringify(g.tr)==='[["cal",120,100]]',"llegar suma los metros: "+JSON.stringify(g.tr));
S.serAvanza(g,180000,0,true);ok(S.serAvanza(g,199000,0)===0&&S.serAvanza(g,200000,0)===1&&g.i===3,"el descanso corre solo");
ok(S.serBloque(g,400000)===4&&g.i===7&&g.a===400000&&g.tr.reduce(function(a,x){return a+x[2];},0)===250,"toda la serie: "+JSON.stringify(g.tr));
ok(S.serBloque(g,1)===1&&g.i===8&&S.serBloque(g,1)===0,"al terminar ya no avanza");
/* limpieza */
var P=D.depSanPlan({nat:{d:["mar"],min:45,nv:2,fo:"mej",es:"dor",al:50,rt:150,ini:"2026-12-21",s0:3,x:1,mia:{mar:{t:"A",b:[["sua",50,"m","cro"],["sua",50,"m","constructor"],["des",20,"m"],["des",20,"s","cro"],[2,[["fue",25,"m","mar"],["des",60,"s"]]]]}}}});
ok(JSON.stringify(P.nat)==='{"d":["mar"],"min":45,"h":"","nv":2,"fo":"mej","es":"dor","al":50,"rt":150,"ini":"2026-12-21","s0":3,"mia":{"mar":{"t":"A","b":[["sua",50,"m","cro"],["sua",50,"m"],["des",20,"s"],[2,[["fue",25,"m","mar"],["des",60,"s"]]]]}}}',"plan limpio: "+JSON.stringify(P));
ok(JSON.stringify(D.depSanPlan({nat:{nv:9,es:"mar",al:33,rt:"90",mia:[1],arm:1}}).nat)==='{"d":[],"min":60,"h":"","arm":1}',"valores raros fuera");
ok(S.serSanSes("cor",{b:[["sua",60,"s","cro"],["des",20,"s"]]}).b.length===1&&S.serSanSes("cor",{b:[["sua",60,"s","cro"]]}).b[0].length===3,"en correr no hay estilo ni descanso");
var s=D.depSanSes("nat",{m:30,mt:1000,tr:[["sua",60,50],["des",20,0],["cam",1,1]],bt:8});ok(JSON.stringify(s)==='{"m":30,"tr":[["sua",60,50],["des",20,0]],"bt":8,"mt":1000}',"sesión limpia: "+JSON.stringify(s));
ok(S.serTam("nat",N.naListas()[1])==="≈"+S.serMin("nat",N.naListas()[1])+" min · 1,000 m","tamaño: "+S.serTam("nat",N.naListas()[1]));
N.naListas().forEach(function(x){ok(JSON.stringify(S.serSanSes("nat",x))===JSON.stringify(x),"lista para usar: "+x.t);});
console.log(f.length?"FALLAS ("+f.length+" de "+n+"):\n"+f.slice(0,25).join("\n"):"natación: "+n+" pruebas bien");process.exit(f.length?1:0);
