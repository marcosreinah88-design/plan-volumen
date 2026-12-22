/* Pruebas del generador de dieta (src/gen-dieta.js). Correr: node tests/gen-dieta.test.js
   Prueba miles de perfiles (sexo, edad, peso, estatura, nivel, días, objetivo, comidas, proteína en polvo) y todas las
   alergias, y revisa las fórmulas, los límites que no se rompen, los menús y que el resultado no cambie al repetir. */
var P=require("../src/platillos.js"),D=require("../src/gen-dieta.js");
var PL={};P.PLAT.forEach(function(x){PL[x.id]=x;});
var n=0,fallas=[],corridas=0,fueraTol=0,conMenu=0;
function ok(c,msg){n++;if(!c){if(fallas.length<60)fallas.push(msg);else if(fallas.length===60)fallas.push("…");}}
function cerca(a,b,t){return Math.abs(a-b)<=t;}

function revisa(o){
  var tag=JSON.stringify(o),r=D.genDieta(o,P);corridas++;
  var h=o.sexo==="m",imc=o.peso/Math.pow(o.estatura/100,2);
  var bmr=Math.round(10*o.peso+6.25*o.estatura-5*o.edad+(h?-161:5));
  ok(r.bmr===bmr,tag+": basal "+r.bmr+" en vez de "+bmr);
  ok(r.get===Math.round(bmr*D.GDI_ACT[o.dias]),tag+": gasto del día");
  ok(r.kcal>=r.bmr-5,tag+": kcal debajo del basal");
  ok(r.kcal%10===0,tag+": kcal sin redondear");
  var sinDef=imc<18.5||o.embarazo||(o.scoff||0)>=2;
  if(sinDef)ok(r.kcal>=r.get-5&&r.objetivo!=="bajar",tag+": déficit donde no se permite");
  ok(r.get-r.kcal<=0.01*o.peso*1100+10,tag+": baja más de 1 % por semana");
  ok(r.sinNumeros===((o.scoff||0)>=2),tag+": sinNumeros");
  var pRef=imc>=30?25*Math.pow(o.estatura/100,2):o.peso;
  ok(r.p===Math.round((r.ritmo<0?2.2:1.6)*pRef),tag+": proteína "+r.p);
  ok(r.l*9>=0.2*r.kcal-9,tag+": grasa debajo del 20 %");
  ok(r.h>=0&&(r.h===0||cerca(r.p*4+r.l*9+r.h*4,r.kcal,10)),tag+": macros no suman las kcal");
  if(o.objetivo==="ganar"&&!sinDef)ok(r.kcal>r.get,tag+": ganar sin superávit");
  if(o.objetivo==="bajar"&&!sinDef)ok(r.kcal<r.get||r.kcal===Math.round(r.bmr/10)*10,tag+": bajar sin déficit");
  /* menús */
  if(!r.faltan.length){
    conMenu++;
    ok(r.menus.length===2,tag+": no salen 2 menús");
    var usados={};
    r.menus.forEach(function(m,i){
      var comidas=[m.des,m.pre,m.com,m.cen].filter(function(x){return x;});
      ok(!!m.pre===(o.comidas!==3),tag+": pre-entreno con "+o.comidas+" comidas");
      ok(m.fp>=D.GDI_FP[0]&&m.fp<=D.GDI_FP[1]&&m.fo>=D.GDI_ESC[0]&&m.fo<=D.GDI_ESC[1],tag+": factores fuera de rango");
      var t={k:0,p:0,l:0,h:0};
      comidas.forEach(function(x){
        var pl=PL[x.id];ok(!!pl,tag+": "+x.id+" no está en el banco");if(!pl)return;
        ok(P.platOk(pl,o.alergias||[],o.polvo===false?["proteina-polvo"]:[]),tag+": "+x.id+" tiene un alérgeno o algo excluido");
        ok(x.ing.length===pl.ing.length&&x.ing.every(function(y,j){return y[0]===pl.ing[j][0]&&y[1]>0;}),tag+": ingredientes de "+x.id);
        x.ing.forEach(function(y,j){var A=P.ALIM[y[0]];
          if(A.g==="ver"||A.g==="sup"||A.g==="con")ok(cerca(y[1],pl.ing[j][1],2.5),tag+": "+y[0]+" no debe escalarse");});
        ["k","p","l","h"].forEach(function(c){t[c]+=x[c];});
      });
      ok(["k","p","l","h"].every(function(c){return t[c]===m.tot[c];}),tag+": total del menú no cuadra");
      /* reglas de salud (18 dic 2026) */
      ok(comidas.filter(function(x){return x.pr;}).length<=1,tag+": jamón en más de una comida del día");
      if(m.tot.fi<D.GDI_FIB)ok(r.notas.some(function(x){return /fibra/.test(x);}),tag+": poca fibra sin aviso");
      if(m.tot.fv<D.GDI_FV)ok(r.notas.some(function(x){return /fruta y verdura/.test(x);}),tag+": poca fruta y verdura sin aviso");
      if(o.embarazo){var np=comidas.filter(function(x){return x.pes;}).length;
        ok(i===0?np===0:np<=1&&!(m.des&&m.des.pes)&&!(m.pre&&m.pre.pes),tag+": embarazo con pescado de más");
        ok(comidas.every(function(x){return !PL[x.id].crudo;}),tag+": embarazo con algo crudo");}
      if(Math.abs(m.tot.k-r.kcal)/r.kcal>D.GDI_TOL){fueraTol++;ok(r.notas.some(function(x){return /más de 5 % de tu meta de calorías/.test(x);}),tag+": fuera de ±5 % sin aviso");}
      if(m.tot.p<r.p*0.9)ok(r.notas.some(function(x){return /proteína/.test(x);}),tag+": proteína baja sin aviso");
      ok(PL[m.com.id].c!=="cen"&&PL[m.cen.id].c!=="com",tag+": comida y cena cruzadas");
      ok(!usados[m.com.id]&&!usados[m.cen.id]&&m.com.id!==m.cen.id,tag+": se repite comida o cena entre menús");
      usados[m.com.id]=1;usados[m.cen.id]=1;
    });
  }else ok(r.menus.length<=1||r.faltan.indexOf("segundo menú")<0,tag+": faltan raro");
  ok(JSON.stringify(D.genDieta(o,P))===JSON.stringify(r),tag+": cambia al repetir");
  return r;}

["h","m"].forEach(function(sx){[18,40,70].forEach(function(ed){[45,70,110,150].forEach(function(pe){[150,175,195].forEach(function(es){
  [0,2].forEach(function(nv){[0,3,6].forEach(function(di){["ganar","bajar","recomp","mantener"].forEach(function(ob){
    [3,4].forEach(function(co){[true,false].forEach(function(po){
      revisa({sexo:sx,edad:ed,peso:pe,estatura:es,nivel:nv,dias:di,objetivo:ob,comidas:co,polvo:po,semilla:corridas%2?corridas:undefined});});});});});});});});});});

/* alergias solas y en pares, embarazo y SCOFF */
var AL=Object.keys(P.ALG),base={sexo:"m",edad:28,peso:62,estatura:163,nivel:1,dias:4,objetivo:"bajar",comidas:4,polvo:true};
var sinDes=[];
AL.forEach(function(a,i){AL.slice(i).forEach(function(b){
  var o=Object.assign({},base,{alergias:a===b?[a]:[a,b]}),r=revisa(o);
  if(r.faltan.length)sinDes.push(o.alergias.join("+")+": "+r.faltan.join(", "));});});
var e=revisa(Object.assign({},base,{embarazo:true}));
ok(e.objetivo==="mantener"&&e.notas.some(function(x){return /médico/.test(x);}),"embarazo: sin déficit y con aviso");
var s=revisa(Object.assign({},base,{scoff:2}));
ok(s.sinNumeros&&s.objetivo==="mantener","SCOFF 2: sin números y sin déficit");
var f=revisa(Object.assign({},base,{peso:42,estatura:165}));
ok(f.objetivo==="mantener","IMC bajo: sin déficit");

/* gustos, platillos que no quiere y semilla */
function prin(id){var pl=PL[id],b=null,bp=-1;pl.ing.forEach(function(x){var A=P.ALIM[x[0]],q=A.p*x[1];if(q>bp){bp=q;b=A.g;}});return b;}
["pes","cdo","hue","leg","res","ave"].forEach(function(g){
  function cuenta(r){var c=0;r.menus.forEach(function(m){[m.com,m.cen].forEach(function(x){if(prin(x.id)===g)c++;});});return c;}
  var n2=cuenta(revisa(Object.assign({},base,{gusta:[g],semilla:5}))),n0=cuenta(revisa(Object.assign({},base,{semilla:5})));
  ok(n2>=1&&n2>=n0,"gusta "+g+": "+n2+" de 4 comidas/cenas con esa proteína (sin gustos: "+n0+")");});
var r1=revisa(Object.assign({},base,{semilla:1})),ids1=[];r1.menus.forEach(function(m){ids1.push(m.des.id,m.com.id,m.cen.id);});
var r2=revisa(Object.assign({},base,{semilla:1,noPlat:ids1}));
r2.menus.forEach(function(m){[m.des,m.pre,m.com,m.cen].forEach(function(x){ok(ids1.indexOf(x.id)<0,"noPlat: salió "+x.id);});});
/* comida y cena del mismo menú casi nunca con la misma proteína principal */
var mis=0,tm=0;for(var sv=0;sv<40;sv++){revisa(Object.assign({},base,{semilla:sv})).menus.forEach(function(m){tm++;if(prin(m.com.id)===prin(m.cen.id))mis++;});}
ok(mis<=tm*0.1,"comida y cena con la misma proteína en "+mis+" de "+tm+" menús");
var dist=0;for(var sm=0;sm<10;sm++){var rr=revisa(Object.assign({},base,{semilla:sm}));if(JSON.stringify(rr.menus)!==JSON.stringify(r1.menus))dist++;}
ok(dist>=8,"otra semilla casi nunca cambia los menús ("+dist+" de 10)");

/* embarazo con varias semillas y gustos de pescado: la regla se cumple igual */
for(var se2=0;se2<30;se2++)revisa(Object.assign({},base,{objetivo:"mantener",embarazo:true,semilla:se2,gusta:["pes"]}));
/* fase 3: con enfermedad (riñón, diabetes, presión alta…) no hay plan de comida ni números */
(function(){var r=D.genDieta(Object.assign({},base,{salud:true}),P);
  if(!(r.porSalud&&r.sinNumeros&&r.menus.length===0&&r.kcal===0))fallas.push("salud: debería salir sin plan de comida");})();
/* fibra y fruta/verdura no fallan por menú: algunos perfiles chicos no llegan; esos llevan nota */
if(fallas.length){console.error("FALLAS ("+fallas.length+" de "+n+"):\n - "+fallas.join("\n - "));process.exit(1);}
console.log("gen-dieta: "+corridas+" perfiles, "+n+" revisiones, todo bien. Con menú: "+conMenu+"; menús fuera de ±5 % (con aviso): "+fueraTol+".");
console.log("Alergias sin plan completo (faltan platillos nuevos):\n  "+sinDes.join("\n  "));
