/* Pruebas del contador de la cámara de técnica (src/camara/contador.js). Correr: node tests/camara.test.js */
var C=require("../src/camara/contador.js"),n=0,f=[];function ok(c,m){n++;if(!c)f.push(m);}
var E=require("../src/camara/ejercicios.js"),EJX=require("../src/biblioteca.js").EJX;
/* serie simulada a 15 cuadros por segundo: cada rep [señal baja, señal alta], 1 s y 1.5 s, con ruido */
var sem=7;function az(){sem=(sem*16807)%2147483647;return sem/2147483647-0.5;}
function serie(R,ru,m){m=m||E.CAM_M.curl;var c=C.camCont(m),t=0,a=165;function va(b,s){var k=Math.round(s*15);for(var i=1;i<=k;i++){t+=1000/15;C.camPaso(c,t,a+(b-a)*i/k+az()*2*ru,null);}a=b;}
  va(a,1);R.forEach(function(r){va(r[0],1);va(r[1],1.5);});va(a,1);return C.camResumen(c);}
function rep(k,r){var l=[];while(k--)l.push(r);return l;}
var P=function(x,y,v){return {x:x,y:y,visibility:v==null?0.9:v};};
ok(Math.abs(C.camAng(P(0,0),P(0,1),P(1,1),1)-90)<1e-6,"ángulo recto");
ok(Math.abs(C.camAng(P(0,0),P(0.5,1),P(1,2),2)-180)<1e-4,"brazo recto");
ok(Math.abs(C.camAng(P(0,0),P(0,1),P(0.5,0),2)-45)<1e-6,"corrige la forma del video");
ok(Math.abs(C.camAng3({x:0,y:0,z:1},{x:0,y:0,z:0},{x:1,y:0,z:0})-90)<1e-6,"ángulo con profundidad");
[1,8,12,20].forEach(function(k){[0,5,8].forEach(function(r){var s=serie(rep(k,[50,165]),r);ok(s.n===k,k+" reps con ruido "+r+" → "+s.n);});});
ok(serie([],10).n===0,"parado con ruido no cuenta");
ok(serie(rep(5,[145,165]),4).n===0,"moverse 20° no es rep de curl");
var s=serie(rep(6,[50,165]).concat([[95,165],[50,110]]),3);ok(s.n===8,"las cortas también cuentan: "+s.n);
ok(s.cortas.length===2&&s.cortas[0].i===7&&s.cortas[0].q==="bajo"&&s.cortas[1].i===8&&s.cortas[1].q==="alto","dice cuál y dónde: "+JSON.stringify(s.cortas));
ok(serie(rep(10,[50,165]),8).cortas.length===0,"con el error normal no inventa cortas");
ok(serie(rep(6,[50,115]),3).estira===false,"avisa si no estiras");ok(serie(rep(6,[50,165]),3).estira===true,"sin aviso si estiras");
/* un brinco de un solo cuadro no cuenta */
var c=C.camCont(E.CAM_M.curl);for(var i=0;i<60;i++)C.camPaso(c,i*66,i===30?40:165,null);ok(c.reps.length===0,"brinco de un cuadro");
/* agacharse por el peso (80°) no deja el listón alto para reps de poco recorrido (22°) */
(function(){var c=C.camCont(E.CAM_M.sentadilla),t=0,a=170;function va(b,s){for(var i=1,k=Math.round(s*15);i<=k;i++){t+=1000/15;C.camPaso(c,t,a+(b-a)*i/k,null);}a=b;}
  va(90,1);va(170,1);va(90,1);va(170,1);va(170,5);for(var i=0;i<8;i++){va(148,1);va(170,1);}ok(c.reps.length>=9,"cuenta reps de poco recorrido después de agacharte: "+c.reps.length);})();
/* persona de palitos, de lado o de frente, con el codo a "ang" grados y el torso inclinado */
function cuerpo(ang,o){o=o||{};var L=[];for(var i=0;i<33;i++)L.push(P(0.5,0.5));var dx=o.dx||0.01,vi=o.vi==null?0.9:o.vi;
  [0,1].forEach(function(d){var x=0.5+(d?dx:-dx),r=(d&&o.solo?165:ang)*Math.PI/180;L[11+d]=P(x,0.3);L[23+d]=P(x,0.6);L[25+d]=P(x,0.75);L[27+d]=P(x,0.9);L[13+d]=P(x,0.42);
    L[15+d]=P(x+0.12*Math.sin(r),0.42-0.12*Math.cos(r),vi);});
  if(o.incl)[11,12].forEach(function(i){L[i]=P(0.5+0.3,0.55);});return L;}
function usa(id,guion,o){var m=E.camMov(id),S=C.camSerie(m),t=0,a=165,ev=[];guion.forEach(function(g){var k=Math.round(g[1]*15);for(var i=1;i<=k;i++){t+=1000/15;
    var P=g[2]===null?null:cuerpo(a+(g[0]-a)*i/k,Object.assign({},o,g[2]));ev.push(C.camCuadro(S,P,null,1,t));}a=g[0];});return {S:S,ev:ev,n:C.camN(S)};}
var g=[[165,2]];for(i=0;i<8;i++)g.push([50,1],[165,1.2]);
var u=usa("curl-barra",g);ok(u.ev.indexOf("listo")>=0&&u.ev.indexOf("listo")<20&&u.n===8,"serie completa: "+u.n);
u=usa("curl-barra",g.concat([[165,8]]));ok(u.ev.indexOf("fin")>=0,"se cierra sola cuando paras");
u=usa("curl-barra",g.concat([[165,6,null]]));ok(u.ev.indexOf("fin")>=0,"se cierra si te vas");
u=usa("curl-barra",[[165,2],[60,1,{incl:1}],[165,1,{incl:1}],[165,1]].concat(g,[[165,1.5],[60,1,{incl:1}],[165,1,{incl:1}]]));ok(u.n===8,"no cuenta agacharte por el peso ni dejarlo: "+u.n);
u=usa("curl-concentrado",g,{solo:1});ok(u.n===8,"un brazo a la vez, el otro quieto: "+u.n);
u=usa("curl-barra",g,{vi:0.1});ok(u.n===0&&/codo y muñeca/.test(u.S.msj),"sin muñeca no cuenta y dice qué falta");
ok(/No te veo/.test(C.camFalta(E.CAM_M.curl,null,null))&&C.camLee(null,null,1,E.CAM_M.curl)===null&&C.camLee([],null,1,E.CAM_M.curl)===null,"sin persona");
/* cada ejercicio de la biblioteca: o se puede medir, o dice por qué no; nunca los dos */
var ids={};EJX.forEach(function(e){ids[e.id]=1;var a=!!E.camMov(e.id),b=!!E.CAM_NO[e.id];ok(a!==b,"sin clasificar o repetido: "+e.id);});
Object.keys(E.CAM_G).forEach(function(k){ok(!!E.CAM_M[k],"grupo sin movimiento: "+k);E.CAM_G[k].split(" ").forEach(function(i){ok(ids[i],"no existe en la biblioteca: "+i);});});
E.CAM_UNI.forEach(function(i){ok(!!E.camMov(i)&&E.camMov(i).uni===1,"a un lado que no se mide: "+i);});
Object.keys(E.CAM_M).forEach(function(k){var m=E.CAM_M[k];ok((m.j||m.dist||m.tilt)&&(m.fin===1||m.fin===-1)&&m.min>=12&&m.ve&&m.d,"movimiento incompleto: "+k);ok(!!E.CAM_G[k],"movimiento sin ejercicios: "+k);});
Object.keys(E.CAM_PR).forEach(function(k){ok(!!E.CAM_M[k]&&E.CAM_PR[k].length===3,"prueba de un movimiento que no existe: "+k);});
/* avisos de técnica: persona de lado, curl con el torso que se va "tr" grados al doblar; f = qué tan de frente */
function lado(k,o){var L=[];for(var i=0;i<33;i++)L.push(P(0.5,0.5));function g(a){return a*Math.PI/180;}var f=o.f||0.01,t=g(-(o.tr||0)*k),b=0,c=g(165-115*k);
  [0,1].forEach(function(d){var z=d?f:-f,sx=0.5+z+0.3*Math.sin(t),sy=0.6-0.3*Math.cos(t),ex=sx+0.12*Math.sin(b),ey=sy+0.12*Math.cos(b),r=b+Math.PI-c;
    L[11+d]=P(sx,sy);L[23+d]=P(0.5+z,0.6);L[25+d]=P(0.5+z,0.75);L[27+d]=P(0.5+z,0.9);L[13+d]=P(ex,ey);L[15+d]=P(ex+0.12*Math.sin(r),ey+0.12*Math.cos(r));});return L;}
function tecnica(id,O,pinta){var S=C.camSerie(E.camMov(id)),t=0,v=[];function cu(k,o){t+=1000/15;if(C.camCuadro(S,(pinta||lado)(k,o),null,1,t)==="rep"){var a=C.camVivo(S);if(a)v.push(a);}}
  for(var i=0;i<20;i++)cu(0,{});O.forEach(function(o){for(var i=1;i<=15;i++)cu(i/15,o);for(i=1;i<=18;i++)cu(1-i/18,o);});for(i=0;i<8;i++)cu(0,{});return {A:C.camAvisos(S),v:v,n:C.camN(S)};}
var q=tecnica("curl-mancuernas",rep(8,{tr:3}));ok(q.n===8&&!q.A.L.length&&q.A.ok&&!q.v.length,"estricta: sin avisos "+JSON.stringify(q));
q=tecnica("curl-mancuernas",rep(4,{tr:2}).concat(rep(4,{tr:20})));ok(q.A.L.length===1&&q.A.L[0].k==="tr"&&q.A.L[0].i.join()==="5,6,7,8"&&q.v.join()==="tr","balanceo en las últimas 4, avisado una vez: "+JSON.stringify(q));
q=tecnica("curl-mancuernas",rep(3,{}).concat([{tr:20}],rep(4,{})));ok(!q.A.L.length&&!q.v.length,"una sola rep no se avisa");
q=tecnica("curl-mancuernas",rep(8,{tr:20,f:0.12}));ok(q.A.fre&&!q.A.L.length,"de frente dice que no lo pudo revisar");
q=tecnica("remo-barra",rep(8,{tr:40}));ok(!q.A.L.length&&!q.A.ok,"remo con barra no se revisa");
/* solo se avisa lo que respalda un estudio (CONTEXTO.md): sin estudio, la cámara cuenta y no opina */
ok(Object.keys(E.CAM_Q).sort().join()==="curl,dominada,sentadilla,triceps","avisos sin estudio que los respalde: "+Object.keys(E.CAM_Q));
["elevaciones-laterales","remo-polea-sentado","jalon-pecho","press-militar-mancuernas","lagartijas"].forEach(function(i){var r=tecnica(i,rep(8,{tr:40}));ok(!r.A.L.length&&!r.v.length&&!E.camMov(i).q,"sin estudio no avisa: "+i);});
Object.keys(E.CAM_Q).forEach(function(k){ok(!!E.CAM_G[k],"revisa un movimiento que no existe: "+k);});Object.keys(E.CAM_QX).forEach(function(k){ok(!!E.camMov(k),"revisa un ejercicio que no se mide: "+k);});
ok(C.camSan([{t:1,c:2,r:3,a:"tr-inc",b:1},{t:1,c:2,r:3,a:"<i>"},{t:1,c:2,r:3,b:7}]).length===1,"avisos guardados limpios");
/* subir a un banco: la rodilla se dobla dos veces por rep, la cadera sube una */
q=tecnica("subidas-banco",rep(8,{}),function(k){var L=lado(0,{});L.forEach(function(p,i){if(i>10&&i!==27&&i!==28)p.y-=0.15*k;});return L;});ok(q.n===8,"subidas al banco: "+q.n);
/* criterio para decidir */
/* la red (red.js + pesos.js): series de nuestro modelo 3D vistas por MediaPipe (tests/camara-red.json, sin personas) */
(function(){var fs=require("fs"),vm=require("vm"),d=__dirname+"/",x=vm.createContext({atob:atob}),F=JSON.parse(fs.readFileSync(d+"camara-red.json","utf8")),J=[0,11,12,13,14,15,16,23,24,25,26,27,28];
  vm.runInContext(["ejercicios.js","contador.js","pesos.js","red.js"].map(function(a){return fs.readFileSync(d+"../src/camara/"+a,"utf8").replace(/^if\(typeof module.*$/mg,"").replace('"use strict";',"");}).join("\n"),x);
  function puntos(p,z){if(!p)return null;var o=[];for(var i=0;i<33;i++)o.push({x:0.5,y:0.5,z:0,visibility:0});J.forEach(function(i,k){var q=p[k];o[i]=z?{x:q[0],y:q[1],z:q[2]}:{x:q[0],y:q[1],visibility:q[2]};});return o;}
  Object.keys(F).forEach(function(id){var D=F[id],m=x.camMov(id),S=x.camSerie(m);ok(!!S.R,"usa la red: "+id);D.P.forEach(function(p,i){x.camCuadro(S,puntos(p),D.W?puntos(D.W[i],1):null,1,i*1000/D.fps);});ok(x.camN(S)===D.n,"red "+id+": "+x.camN(S)+" de "+D.n);
    var R=x.camResumen(S);ok(R.reps.every(function(r){return r.alto>r.bajo;}),"recorrido de cada rep: "+id);});
  var S=x.camSerie(x.camMov("curl-mancuernas")),q=puntos(F["curl-mancuernas"].P[0]);for(var i=0;i<300;i++)x.camCuadro(S,q,null,1,i*33);ok(x.camN(S)===0,"parado no cuenta con la red");
  ok(x.camSerie(x.camMov("jalon-pecho")).R===null&&x.camSerie(x.camMov("press-pecho-maquina")).R===null,"sin red donde no aprendió");})();
E.CAM_SR.concat(E.CAM_RE).forEach(function(i){ok(!!E.camMov(i),"no se mide: "+i);});E.CAM_CR.forEach(function(g){ok(!!E.CAM_M[g],"movimiento que no existe: "+g);});
function L(k,e,d){return rep(k-e,{t:1,c:10,r:10}).concat(rep(e,{t:1,c:10,r:10+d}));}
ok(C.camConf(L(9,0,0)).pasa===null,"menos de 10 no decide");ok(C.camConf(L(10,2,1)).pasa===true,"8 de 10 pasa");
ok(C.camConf(L(10,3,1)).pasa===false,"7 de 10 no");ok(C.camConf(L(10,1,2)).pasa===false,"un error de 2 no");
ok(C.camSan([{t:1,c:2,r:3,e:"curl-barra"},{t:1,c:2,r:3,e:"<b>"}]).length===1,"nombre raro fuera");ok(C.camSan([{t:1,c:2,r:"3"},null,{t:1,c:2,r:3}]).length===1&&C.camSan("x").length===0,"limpia lo guardado");
console.log(f.length?"FALLAS ("+f.length+" de "+n+"):\n"+f.join("\n"):"camara: "+n+" pruebas bien");process.exit(f.length?1:0);
