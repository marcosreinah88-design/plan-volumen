/* ===== generador de dieta (fase 2 de la app pública, paso 5, 15 dic 2026)
   Calcula la meta de calorías y macros y arma 2 menús por semana con el banco de platillos (platillos.js).
   Sin IA y sin azar: las mismas respuestas (y la misma semilla) dan siempre el mismo plan. Todavía no lo usa la app (llega con la bienvenida).
   Reglas (diseño aprobado por Marcos el 15 dic 2026):
   - Gasto basal: Mifflin-St Jeor (Frankenfield 2005: la más exacta en adultos sanos).
     Hombre 10·kg + 6.25·cm − 5·edad + 5; mujer igual − 161.
   - Gasto del día = basal × factor de actividad por días de gym: 0–1 → 1.2, 2–3 → 1.375, 4–5 → 1.55, 6 → 1.725
     (factores clásicos; son un punto de partida: cada 3 semanas se ajusta con la tendencia de peso).
   - Ritmo: ganar músculo +0.5 % del peso por semana si entrena hace menos de 1 año, +0.25 % si más (Iraki 2019;
     Helms 2023: subir más rápido sumó sobre todo grasa, no músculo ni fuerza);
     bajar grasa −0.5 % por semana (Helms 2014: 0.5–1 %); recomposición y mantener = gasto del día.
     1 kg por semana ≈ 7 700 kcal → kcal diarias = % × peso × 1 100.
   - Proteína: 1.6 g/kg (Morton 2018; Nunes 2022, 62 estudios: el efecto aparece desde 1.6 g/kg en menores de 65); 2.2 g/kg en déficit (Helms 2014; Refalo 2025: hasta ~1.9 g/kg se pierde menos masa magra y más no estorba). Con IMC de 30 o más se usa el peso que daría
     IMC 25, para no inflarla. La proteína en polvo cuenta dentro.
   - Grasa: 25 % de las kcal, nunca menos de 20 % (Thomas 2016, posición ACSM/AND/DC: 20–35 %). Carbohidratos: el resto.
   - Límites que no se rompen: nunca por debajo del gasto basal; sin déficit con IMC < 18.5, embarazo o lactancia,
     o SCOFF con 2 o más "sí" (en ese caso además sinNumeros: la app no muestra kcal ni peso); bajar máximo 1 %/semana.
   - Salud (18 dic 2026, aprobado por Marcos): fibra ≥25 g y fruta + verdura ≥400 g al día (OMS 2023, guía de carbohidratos;
     OMS, alimentación sana), jamón y carnes procesadas lo menos posible y máximo en una comida del día (Guías Alimentarias
     para la población mexicana 2023), y en embarazo pescado máximo 2–3 porciones por semana y nada crudo (FDA/EPA 2021).
     Si un menú no llega a la fibra o a la fruta y verdura, va una nota.
   - Menús: 2 por semana que se repiten (formato de Marcos). Cada menú = desayuno (+ pre-entreno si son 4 comidas)
     + comida + cena, sin alérgenos ni alimentos excluidos. Las porciones se escalan con dos factores por menú: carne, pollo
     y pescado (1–2.5 veces) y lo demás (0.4–1.6 veces; verduras y proteína en polvo quedan igual), para quedar a ±5 % de las kcal y en la
     meta de proteína. Gramos redondeados a 5. Los 2 menús no repiten comida ni cena.
   Entrada (o): {sexo:"h"|"m", edad, peso (kg), estatura (cm), nivel:0|1|2, dias:0–6, objetivo:"ganar"|"bajar"|"recomp"|"mantener",
     comidas:3|4, polvo:true|false, alergias:[claves de ALG], fuera:[ids de ALIM o grupos g], embarazo:bool, scoff:0–5,
     deps:{deporte:{d:[días],min}} lo que hace además o en vez del gym, sinGym:true si no hace pesas,
     semilla: número (opcional; cambia qué platillos salen), gusta:[grupos que prefiere], noPlat:[ids de platillos que no quiere],
     gustaA:[ids de ALIM que le gustan], siPlat:[ids de platillos que le gustan]}
   Salida: {bmr, get, kcal, p, l, h, ritmo (% por semana), sinNumeros, notas:[texto], menus:[{des,pre,com,cen,tot}],
     faltan:[comida sin opción]}. Cada comida del menú: {id, n, ing:[[alimento, gramos]], k, p, l, h}; el menú lleva fp y fo. ===== */
var GDI_ACT=[1.2,1.2,1.375,1.375,1.55,1.55,1.725];
var GDI_ESC=[0.4,1.6],GDI_FP=[1,2.5],GDI_TOL=0.05,GDI_K=[5,4,12],GDI_FIB=25,GDI_FV=400;

/* Fase 3 (18 dic 2026, decidido por Marcos): con enfermedad del riñón, diabetes, presión alta u otra de ese tipo (hígado,
   corazón, otra con dieta indicada por su médico) NO hay plan de comida: o.salud = true → sin menús ni números. Una dieta
   general puede dañar: en enfermedad renal crónica se limita la proteína (~0.8 g/kg, KDIGO 2024) y aquí damos 1.6–2.2 g/kg;
   en diabetes con insulina o sulfonilureas cambiar calorías y carbohidratos puede bajar el azúcar (ADA, Standards of Care 2025,
   terapia nutricional individual con nutriólogo); en presión alta la dieta va con su tratamiento (sodio, DASH; AHA/ACC 2017). */
/* Deportes (22 dic 2026): la app ya no es solo de gym. Lo que gasta cada deporte se suma al gasto del día:
   (MET − 1) × kg × horas a la semana ÷ 7. MET del 2024 Adult Compendium of Physical Activities (Herrmann 2024), el valor general o
   recreativo de cada uno: nadar 18240, fútbol 15610, básquet 15050, tenis 15675, pádel ≈ paddleball 15500, voleibol 15710, trotar
   12020, bici 01014, caminar 17200, yoga 02175, costal de box 15110, baile 03025, escalar 15537. Se resta 1 porque ese gasto ya está
   en el reposo. "Otro deporte" no se suma: no sabemos cuál es. */
var GDI_MET={nat:5.8,fut:7,bas:6,ten:6.8,pad:6,vol:4,cor:7.5,bic:7,cam:4.8,yog:2.3,box:5.8,bai:4.5,esc:5.8};
function gdDep(D,peso){return Math.round(Object.keys(D||{}).reduce(function(a,k){var x=D[k];if(!Object.prototype.hasOwnProperty.call(GDI_MET,k)||!x)return a;return a+(GDI_MET[k]-1)*peso*(x.min||0)/60*((x.d||[]).length)/7;},0));}
var GDI_SALUD="Con una enfermedad así, tu plan de comida lo debe hacer tu médico o un nutriólogo con cédula: un plan general podría hacerte daño.";
function genDieta(o,BP){
  if(o&&o.salud)return {bmr:0,get:0,kcal:0,p:0,l:0,h:0,ritmo:0,sinNumeros:true,porSalud:true,objetivo:"mantener",notas:[],menus:[],faltan:[]};
  BP=BP||(typeof PLAT!=="undefined"?{PLAT:PLAT,ALIM:ALIM,platMac:platMac,platOk:platOk}:null);
  var notas=[];
  var peso=+o.peso,cm=+o.estatura,edad=+o.edad,h=o.sexo==="m";
  var bmr=Math.round(10*peso+6.25*cm-5*edad+(h?-161:5));
  var dias=Math.max(0,Math.min(6,Math.round(o.dias||0)));
  var get=Math.round(bmr*GDI_ACT[dias])+gdDep(o.deps,peso);
  var imc=peso/Math.pow(cm/100,2);
  var obj=["ganar","bajar","recomp","mantener"].indexOf(o.objetivo)>=0?o.objetivo:"mantener";
  var sinNumeros=(o.scoff||0)>=2;
  var sinDeficit=imc<18.5||!!o.embarazo||sinNumeros;
  if(obj==="bajar"&&sinDeficit){obj="mantener";
    notas.push(sinNumeros?"Por tus respuestas sobre la comida, el plan no lleva déficit ni números. Si te preocupa cómo comes, habla con un profesional de la salud."
      :o.embarazo?"En embarazo o lactancia no se baja de peso: el plan queda en mantenimiento. Tu médico o nutriólogo ajusta las calorías."
      :"Con IMC menor a 18.5 no se baja de peso: el plan queda en mantenimiento.");}
  /* CDC: +340 kcal al día en el 2.º trimestre, +450 en el 3.º y +330 a 400 en lactancia. No se suman solas porque la app no sabe el trimestre
     ni si es embarazo o lactancia: se avisa (sin números si el plan va sin números). */
  if(o.embarazo)notas.push("Embarazo o lactancia: revisa este plan con tu médico o nutriólogo antes de empezar. "+(sinNumeros?"El plan no incluye la comida extra que se necesita desde el cuarto mes y en lactancia.":
    "Tus calorías no incluyen lo extra que se necesita: unas 340 más al día del cuarto al sexto mes, unas 450 en los últimos tres y de 330 a 400 en lactancia."));
  var ritmo=obj==="ganar"?((o.nivel||0)>=2?0.25:0.5):obj==="bajar"?-0.5:0;
  ritmo=Math.max(-1,ritmo);
  /* sin pesas, el superávit sube sobre todo grasa: el músculo necesita entrenar fuerza (Helms 2023 lo midió incluso entrenando) */
  if(ritmo>0&&o.sinGym){ritmo=0;notas.push("Para ganar músculo hace falta entrenar fuerza. Sin gym, comer de más sube sobre todo grasa, así que tu plan queda en mantenimiento. Si agregas gym, se ajusta.");}
  var kcal=Math.round(get+ritmo/100*peso*1100);
  if(kcal<bmr){kcal=bmr;notas.push("Las calorías no bajan de tu gasto basal.");}
  kcal=Math.round(kcal/10)*10;
  var pRef=imc>=30?25*Math.pow(cm/100,2):peso;
  var p=Math.round((ritmo<0?2.2:1.6)*pRef);
  var l=Math.round(kcal*0.25/9),lMin=Math.round(kcal*0.20/9);
  var hc=Math.max(0,Math.round((kcal-p*4-l*9)/4));

  /* menús */
  var al=o.alergias||[],fu=(o.fuera||[]).slice();
  if(o.polvo===false)fu.push("proteina-polvo");
  var noPl=Array.isArray(o.noPlat)?o.noPlat:[];
  var ok=BP.PLAT.filter(function(pl){return BP.platOk(pl,al,fu)&&noPl.indexOf(pl.id)<0&&!(o.embarazo&&pl.crudo);});
  var DES=ok.filter(function(pl){return pl.t==="des";}),PRE=ok.filter(function(pl){return pl.t==="pre";}),
      FU=ok.filter(function(pl){return pl.t==="fuerte";});
  /* con más de 100 platillos no se prueban todas las combinaciones: se escogen unos cuantos de cada tiempo con la semilla
     (o.semilla, número; la misma semilla da el mismo plan y otra semilla da otros platillos) y máximo 3 comidas/cenas con
     la misma proteína principal (grupo del alimento que más proteína aporta), para que haya variedad. */
  var sem=String(Math.floor(+o.semilla||0));
  function hs(x){var h=2166136261;for(var i=0;i<x.length;i++){h^=x.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return h;}
  function prin(pl){var b=null,bp=-1;pl.ing.forEach(function(x){var A=BP.ALIM[x[0]],q=A.p*x[1];if(q>bp){bp=q;b=A.g;}});return b;}
  /* gustos: o.gusta = grupos de proteína que prefiere (res, cdo, ave, pes, hue, leg, lac): sus platillos van primero */
  var gusta=Array.isArray(o.gusta)?o.gusta:[];
  /* 18 dic 2026: también alimentos que le gustan (o.gustaA, ids de ALIM) y platillos que le gustan (o.siPlat): van primero.
     Solo cambia el orden en que se escogen; calorías, proteína y reglas de salud son las mismas. */
  var gA=Array.isArray(o.gustaA)?o.gustaA:[],sP=Array.isArray(o.siPlat)?o.siPlat:[];
  function g1(pl){if(sP.indexOf(pl.id)>=0)return 0;if(gA.length&&pl.ing.some(function(x){return gA.indexOf(x[0])>=0;}))return 0;
    return gusta.length&&gusta.indexOf(prin(pl))>=0?0:1;}
  function elige(xs,k,tope){var o2=xs.slice().sort(function(a,b){return g1(a)-g1(b)||hs(sem+"|"+a.id)-hs(sem+"|"+b.id)||(a.id<b.id?-1:1);}),r=[],c={};
    o2.forEach(function(pl){if(r.length>=k)return;var q=prin(pl);if(tope&&(c[q]||0)>=tope)return;c[q]=(c[q]||0)+1;r.push(pl);});
    o2.forEach(function(pl){if(r.length<k&&r.indexOf(pl)<0)r.push(pl);});return r;}
  DES=elige(DES,GDI_K[0]);PRE=elige(PRE,GDI_K[1]);FU=elige(FU,GDI_K[2],3);
  var faltan=[];
  var cuatro=o.comidas!==3;
  /* sin desayuno posible, un pre-entreno sirve de desayuno (pan, plátano, cacahuate) */
  if(!DES.length&&PRE.length){DES=PRE.slice();notas.push("No hay licuado que puedas tomar: el desayuno es uno de los pre-entrenos.");}
  if(!DES.length)faltan.push("desayuno");
  if(cuatro&&!PRE.length)faltan.push("pre-entreno");
  if(FU.length<2)faltan.push("comida y cena");
  var menus=[];
  /* dos factores por menú: fp para carne, pollo y pescado, y fo para todo lo demás. Verduras, condimentos y la proteína
     en polvo (scoops enteros) no se escalan. Se resuelven para dar justo las kcal y la proteína de la meta; si se salen
     de lo razonable se acotan (la proteína nunca baja de la porción original: pasarse de proteína no es problema). */
  var GP={res:1,ave:1,pes:1},GF={ver:1,con:1,sup:1};
  function fac(A,fp,fo){return GF[A.g]?1:GP[A.g]?fp:fo;}
  function parte(pls){var t={pk:0,pp:0,ok:0,op:0,fk:0,fpp:0};pls.forEach(function(pl){if(pl)pl.ing.forEach(function(x){var A=BP.ALIM[x[0]],g=x[1]/100;
    if(GF[A.g]){t.fk+=A.k*g;t.fpp+=A.p*g;}else if(GP[A.g]){t.pk+=A.k*g;t.pp+=A.p*g;}else{t.ok+=A.k*g;t.op+=A.p*g;}});});return t;}
  function plato(pl,fp,fo){if(!pl)return null;var r={id:pl.id,n:pl.n,ing:[],k:0,p:0,l:0,h:0};if(pl.pos)r.pos=pl.pos;
    pl.ing.forEach(function(x){var A=BP.ALIM[x[0]],g=x[1]*fac(A,fp,fo);
      g=g>=20?Math.round(g/5)*5:Math.round(g);r.ing.push([x[0],g]);
      ["k","p","l","h"].forEach(function(c){r[c]+=A[c]*g/100;});
      r.fi=(r.fi||0)+(A.fi||0)*g/100;if(A.g==="fru"||A.g==="ver")r.fv=(r.fv||0)+g;if(A.pr)r.pr=1;if(A.g==="pes")r.pes=1;});
    r.fi=Math.round(r.fi||0);r.fv=Math.round(r.fv||0);
    ["k","p","l","h"].forEach(function(c){r[c]=Math.round(r[c]);});return r;}
  function suma(xs){var t={k:0,p:0,l:0,h:0};xs.forEach(function(x){if(x)["k","p","l","h"].forEach(function(c){t[c]+=x[c];});});return t;}
  function cl(v,r){return Math.max(r[0],Math.min(r[1],v));}
  function arma(d,pr,co,ce){
    var t=parte([d,pr,co,ce]),K=kcal-t.fk,P=p-t.fpp,det=t.pk*t.op-t.ok*t.pp,fp,fo;
    if(Math.abs(det)>1e-9){fp=(K*t.op-t.ok*P)/det;fo=(t.pk*P-K*t.pp)/det;}else{fp=1;fo=1;}
    fp=cl(fp,GDI_FP);fo=cl((K-fp*t.pk)/t.ok,GDI_ESC);
    fp=Math.round(fp*20)/20;fo=Math.round(fo*20)/20;
    var m={des:plato(d,fp,fo),pre:plato(pr,fp,fo),com:plato(co,fp,fo),cen:plato(ce,fp,fo),fp:fp,fo:fo};
    m.tot=suma([m.des,m.pre,m.com,m.cen]);
    var xs=[m.des,m.pre,m.com,m.cen].filter(function(x){return x;});
    m.tot.fi=xs.reduce(function(a,x){return a+x.fi;},0);m.tot.fv=xs.reduce(function(a,x){return a+x.fv;},0);
    var nPr=xs.filter(function(x){return x.pr;}).length;
    var errK=Math.abs(m.tot.k-kcal)/kcal,faltaP=Math.max(0,p-m.tot.p)/p,faltaL=Math.max(0,lMin-m.tot.l)/lMin;
    m.pts=errK+(errK>GDI_TOL?1:0)+faltaP*2+faltaL+Math.abs(fp-1)*0.05+Math.abs(fo-1)*0.05+(g1(co)+g1(ce))*0.1;  /* gustos: pesan más que la diferencia de kcal dentro de ±5 % */
    if(prin(co)===prin(ce))m.pts+=0.15;
    /* reglas de salud (aprobadas por Marcos el 18 dic 2026): fibra ≥25 g y fruta + verdura ≥400 g al día (OMS 2023);
       carne procesada (jamón) lo menos posible y nunca en más de una comida del día (Guías Alimentarias México 2023) */
    m.pts+=Math.max(0,GDI_FIB-m.tot.fi)/GDI_FIB*0.6+Math.max(0,GDI_FV-m.tot.fv)/GDI_FV*0.6+nPr*0.05+(nPr>1?5:0);  /* variedad: comida y cena del mismo día con distinta proteína principal, si se puede */
    return m;}
  if(!faltan.length){
    var cand=[];
    DES.forEach(function(d){(cuatro?PRE:[null]).forEach(function(pr){
      if(pr&&pr.id===d.id)return;
      FU.forEach(function(co){FU.forEach(function(ce){if(co.id===ce.id)return;
        /* comida = platillo de comida si tiene c, cena igual; los sin c sirven para las dos */
        if(co.c==="cen"||ce.c==="com")return;
        cand.push(arma(d,pr,co,ce));});});});});
    cand.sort(function(a,b){return a.pts-b.pts||(a.com.id+a.cen.id<b.com.id+b.cen.id?-1:1);});
    /* embarazo o lactancia: pescado bajo en mercurio 2–3 porciones por semana como máximo (FDA/EPA 2021). El menú A se come
       4 días y el B 3: el A va sin pescado y el B lo lleva en una sola comida o cena (3 porciones); nada de pescado crudo. */
    function nPes(m,k){return k.filter(function(c){return m[c]&&m[c].pes;}).length;}
    var emb=!!o.embarazo;
    var A=cand.filter(function(m){return !emb||nPes(m,["des","pre","com","cen"])===0;})[0];
    if(A){menus.push(A);
      var B=cand.filter(function(m){return m.com.id!==A.com.id&&m.cen.id!==A.cen.id&&m.com.id!==A.cen.id&&m.cen.id!==A.com.id&&
        (!emb||nPes(m,["des","pre"])===0&&nPes(m,["com","cen"])<=1);})[0];
      if(B)menus.push(B);else faltan.push("segundo menú");}
    else faltan.push("comida y cena");
  }
  menus.forEach(function(m){delete m.pts;
    if(Math.abs(m.tot.k-kcal)/kcal>GDI_TOL)notas.push("Un menú queda a más de 5 % de tu meta de calorías: revísalo con un nutriólogo.");
    if(m.tot.p<p*0.9)notas.push("Un menú queda abajo de tu meta de proteína"+(o.polvo===false?" (sin proteína en polvo cuesta más llegar).":"."));
    if(m.tot.fi<GDI_FIB)notas.push("Un menú trae menos de 25 g de fibra: suma fruta, verdura, frijol o avena cuando puedas.");
    if(m.tot.fv<GDI_FV)notas.push("Un menú trae menos de 400 g de fruta y verdura: agrega una fruta o más verdura a tus comidas.");});
  if(o.embarazo)notas.push("En embarazo: quesos y lácteos pasteurizados, nada de pescado ni carne crudos, y máximo 2 a 3 porciones de pescado por semana.");
  notas=notas.filter(function(x,i){return notas.indexOf(x)===i;});
  return {bmr:bmr,get:get,kcal:kcal,p:p,l:l,h:hc,ritmo:ritmo,sinNumeros:sinNumeros,objetivo:obj,notas:notas,menus:menus,faltan:faltan};}
if(typeof module!=="undefined")module.exports={genDieta:genDieta,GDI_K:GDI_K,GDI_FIB:GDI_FIB,GDI_FV:GDI_FV,GDI_ACT:GDI_ACT,GDI_ESC:GDI_ESC,GDI_FP:GDI_FP,GDI_TOL:GDI_TOL};
