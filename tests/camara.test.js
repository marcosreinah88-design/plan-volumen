/* Pruebas del contador de la cámara de técnica (src/camara/contador.js). Correr: node tests/camara.test.js */
var C=require("../src/camara/contador.js"),n=0,f=[];function ok(c,m){n++;if(!c)f.push(m);}
/* serie simulada a 15 cuadros por segundo: cada rep [ángulo arriba, ángulo abajo], 1 s de subida y 1.5 de bajada, con ruido */
var sem=7;function az(){sem=(sem*16807)%2147483647;return sem/2147483647-0.5;}
function serie(R,ru,ini){var c=C.camCont(),t=0,a=ini||165;function va(b,s){var k=Math.round(s*15);for(var i=1;i<=k;i++){t+=1000/15;C.camPaso(c,t,a+(b-a)*i/k+az()*2*ru);}a=b;}
  va(a,1);R.forEach(function(r){va(r[0],1);va(r[1],1.5);});va(a,1);return C.camResumen(c);}
function rep(k,r){var l=[];while(k--)l.push(r);return l;}
var P=function(x,y){return {x:x,y:y,visibility:0.9};};
ok(Math.abs(C.camAng(P(0,0),P(0,1),P(1,1),1)-90)<1e-6,"ángulo recto");
ok(Math.abs(C.camAng(P(0,0),P(0.5,1),P(1,2),2)-180)<1e-4,"brazo recto");
ok(Math.abs(C.camAng(P(0,0),P(0,1),P(0.5,0),2)-45)<1e-6,"corrige la forma del video");
[1,8,12,20].forEach(function(k){[0,5,10].forEach(function(r){var s=serie(rep(k,[50,165]),r);ok(s.n===k,k+" reps con ruido "+r+" → "+s.n);});});
ok(serie([],10).n===0,"parado con ruido no cuenta");
ok(serie(rep(5,[140,165]),4).n===0,"moverse 25° no es rep");
var s=serie(rep(6,[50,165]).concat([[95,165],[50,110]]),3);ok(s.n===8,"las cortas también cuentan: "+s.n);
ok(s.cortas.length===2&&s.cortas[0].i===7&&s.cortas[0].q==="arriba"&&s.cortas[1].i===8&&s.cortas[1].q==="abajo","dice cuál y dónde: "+JSON.stringify(s.cortas));
ok(serie(rep(10,[50,165]),10).cortas.length===0,"con el error normal no inventa cortas");
ok(serie(rep(6,[50,115]),3,165).estira===false,"avisa si no estiras");ok(serie(rep(6,[50,165]),3).estira===true,"sin aviso si estiras");
/* un brinco de un solo cuadro no cuenta */
var c=C.camCont();for(var i=0;i<60;i++)C.camPaso(c,i*66,i===30?40:165);ok(c.reps.length===0,"brinco de un cuadro");
/* leer el cuerpo: de lado, de frente, incompleto */
function cuerpo(an){var L=[];for(var i=0;i<33;i++)L.push(P(0.5,0.5));L[11]=P(0.5,0.3);L[12]=P(0.5+an,0.3);L[13]=P(0.5,0.45);L[15]=P(0.5,0.6);L[23]=P(0.5,0.6);L[24]=P(0.5+an,0.6);L[14]=P(0.5+an,0.45);L[16]=P(0.5+an,0.6);return L;}
ok(C.camFalta(C.camLee(cuerpo(0.02),1))==="","de lado y estirado: listo");
ok(/de lado/.test(C.camFalta(C.camLee(cuerpo(0.25),1))),"de frente: pide ponerse de lado");
var m=cuerpo(0.02);m[15].visibility=m[16].visibility=0.1;ok(C.camLee(m,1)===null&&/brazo/.test(C.camFalta(null)),"sin muñeca no lee");
ok(C.camLee(null,1)===null&&C.camLee([],1)===null,"sin persona");
/* criterio para decidir */
function L(k,e,d){return rep(k-e,{t:1,c:10,r:10}).concat(rep(e,{t:1,c:10,r:10+d}));}
ok(C.camConf(L(9,0,0)).pasa===null,"menos de 10 no decide");ok(C.camConf(L(10,2,1)).pasa===true,"8 de 10 pasa");
ok(C.camConf(L(10,3,1)).pasa===false,"7 de 10 no");ok(C.camConf(L(10,1,2)).pasa===false,"un error de 2 no");
ok(C.camSan([{t:1,c:2,r:"3"},null,{t:1,c:2,r:3}]).length===1&&C.camSan("x").length===0,"limpia lo guardado");
console.log(f.length?"FALLAS ("+f.length+" de "+n+"):\n"+f.join("\n"):"camara: "+n+" pruebas bien");process.exit(f.length?1:0);
