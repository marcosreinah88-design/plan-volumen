/* Pruebas de armar la dieta a mano (src/armar-dieta.js). Correr: node tests/armar-dieta.test.js */
var P=require("../src/platillos.js"),G=require("../src/gen-dieta.js");["ALIM","PLAT","ALG"].forEach(function(k){global[k]=P[k];});
var A=require("../src/armar-dieta.js"),n=0,f=[],J=JSON.stringify;function ok(c,m){n++;if(!c)f.push(m);}
var BP={PLAT:P.PLAT,ALIM:P.ALIM,platMac:P.platMac,platOk:P.platOk},O={sexo:"h",edad:28,peso:70,estatura:170,nivel:1,dias:3,objetivo:"ganar",scoff:0};
function c(id){var p=P.PLAT.filter(function(x){return x.id===id;})[0];return {id:p.id,n:p.n,ing:p.ing,pos:p.pos};}
/* todos los platillos entran con sus macros */
P.PLAT.forEach(function(p){var m=A.ardMac({alim:{}},c(p.id)),t=P.platMac(p);ok(["k","p","l","h"].every(function(q){return Math.abs(m[q]-t[q])<=1;}),"macros "+p.id);});
/* las dietas del generador se abren y se guardan casi iguales (redondeo) */
[3,4].forEach(function(co){for(var s=0;s<25;s++){var D=G.genDieta(Object.assign({},O,{comidas:co,semilla:s}),BP),M=A.ardDe(D);ok(!A.ardFalta(M),"completa");var N=A.ardDIETA(M,{meta:D});
  ok(N.menus.length===2&&N.kcal===D.kcal&&N.p===D.p&&N.mia===1,"meta igual");N.menus.forEach(function(m,i){ok(Math.abs(m.tot.k-D.menus[i].tot.k)<=3&&J(m.com.ing)===J(D.menus[i].com.ing)&&(co===4)===!!m.pre,"menú igual "+s);});}});
/* sin medidas, la meta es lo que suma */
var des=P.PLAT.filter(function(p){return p.t==="des";})[0].id,fu=P.PLAT.filter(function(p){return p.t==="fuerte";}),M1={n4:false,A:{des:c(des),com:c(fu[0].id),cen:c(fu[1].id)},B:{}},D1=A.ardDIETA(M1,{});
ok(D1.menus.length===1&&D1.kcal===D1.menus[0].tot.k&&D1.menus[0].pre===null&&!D1.meta,"sin medidas");
ok(A.ardDIETA({A:{des:c(des)}},{})===null&&/comida/.test(A.ardFalta(A.ardSan({A:{des:c(des)}}))),"incompleta no se guarda");
ok(/pre-entreno/.test(A.ardFalta(A.ardSan(Object.assign({},M1,{n4:true})))),"pide el pre");
ok(A.ardDIETA(M1,{meta:Object.assign(G.genDieta(O,BP),{bmr:9000})}).notas.some(function(x){return /reposo/.test(x);}),"avisa si queda abajo del gasto en reposo");
/* alergias y crudo */
var le=P.PLAT.filter(function(p){return p.t==="des"&&P.platAl(p).indexOf("leche")>=0;})[0],cr=P.PLAT.filter(function(p){return p.crudo;})[0];
ok(A.ardChoca(A.ardSan({n4:false,A:{des:c(le.id)}}),["leche"],false).length===1&&!A.ardChoca(A.ardSan({n4:false,A:{des:c(le.id)}}),["huevo"],false).length,"choca con alergia");
if(cr)ok(A.ardChoca(A.ardSan({A:{com:c(cr.id)}}),[],true).length===1,"crudo en embarazo");
/* alimento propio y basura */
var L=A.ardSanAlim({"mio-barra":{n:"<b>Barra",k:400,p:20,l:10,h:50},"mio-mal":{n:"x",k:400,p:80,l:80,h:80},"mio-neg":{n:"x",k:-1,p:1,l:1,h:1},leche:{n:"x",k:1,p:1,l:1,h:1}});
ok(Object.keys(L).join()==="mio-barra"&&L["mio-barra"].n==="bBarra","alimentos propios limpios "+J(L));
var S=A.ardSan({A:{com:{id:"X y",n:"<img>",ing:[["mio-barra",50],["nada",10],["constructor",10],["leche",-4],["leche",99999],null]}},alim:{"mio-barra":{n:"Barra",k:400,p:20,l:10,h:50}}});
ok(J(S.A.com.ing)==='[["mio-barra",50],["leche",2000]]'&&!/[<>]/.test(S.A.com.n)&&A.ardMac(S,S.A.com).k===992,"limpia basura "+J(S.A.com));
/* la arma después: sin menús, con la meta si dio medidas, y se puede abrir vacía */
var G0=G.genDieta(O,BP),L0=A.ardLuego({meta:G0}),L1=A.ardLuego({sn:true});
ok(L0.menus.length===0&&L0.porArmar===true&&L0.kcal===G0.kcal&&L0.meta===1&&L0.mia===1&&L1.kcal===0&&L1.meta===0&&L1.sinNumeros,"la arma después");
ok(Object.keys(A.ardDe(L0).A).length===0&&A.ardDe(L0).n4,"se abre vacía");
/* yoga por armar: la marca se guarda y se quita al tener rutina */
var DP=require("../src/deportes.js");if(DP.depSanPlan){var y=DP.depSanPlan({yog:{d:[],min:30,h:"",nv:0,arm:1}});ok(y.yog.arm===1&&!y.yog.d.length,"yoga por armar");ok(!("arm" in DP.depSanPlan({yog:{d:["lun"],min:30,h:"",arm:"x"}}).yog),"arm limpio");}else ok(false,"depSanPlan");
if(f.length){console.log("FALLAS",f.length,f.slice(0,10));process.exit(1);}console.log("armar-dieta: "+n+" pruebas bien");
