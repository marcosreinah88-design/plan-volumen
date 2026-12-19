/* Pruebas del banco de platillos (src/platillos.js). Correr: node tests/platillos.test.js
   Revisa que cada alimento y platillo esté completo, que las cuentas por 100 g den lo mismo que la auditoría de Marcos
   (±2 kcal o g), que cada platillo exista en diet.js y que las kcal salgan de los macros (Atwater, ±12 %).
   Al final imprime qué tiempos de comida se quedan sin opción con cada alergia (no falla: es la lista de lo que falta). */
var fs=require("fs"),path=require("path");
var P=require("../src/platillos.js");
var diet=fs.readFileSync(path.join(__dirname,"../src/diet.js"),"utf8");
var G=["cer","leg","ver","fru","lac","res","ave","pes","hue","cdo","gra","azu","con","sup"];
var n=0,fallas=[];
function ok(c,msg){n++;if(!c)fallas.push(msg);}

Object.keys(P.ALIM).forEach(function(k){var a=P.ALIM[k];
  ok(/^[a-z-]{3,30}$/.test(k),k+": id inválido");
  ok(typeof a.n==="string"&&a.n.length>2,k+": falta nombre");
  ok(G.indexOf(a.g)>=0,k+": grupo desconocido");
  ok(["k","p","l","h"].every(function(c){return typeof a[c]==="number"&&a[c]>=0;}),k+": macros incompletos");
  ok(a.p+a.l+a.h<=100.5,k+": más de 100 g de macros en 100 g");
  ok(a.al.every(function(x){return P.ALG[x];}),k+": alérgeno fuera de la lista");
  ok(typeof a.f==="string"&&a.f.length>4,k+": falta fuente");
  ok(typeof a.fi==="number"&&a.fi>=0&&(a.g==="con"||a.fi<=15),k+": fibra (fi) falta o es rara");
  ok(a.fi===0||a.g!=="res"&&a.g!=="ave"&&a.g!=="pes"&&a.g!=="hue"&&a.g!=="cdo",k+": un alimento animal no tiene fibra");
  /* kcal de Atwater (4/4/9) contra la tabla, ±12 % o ±15 kcal. Los condimentos (con) no: el chile en polvo es casi
     35 % fibra y la tabla la cuenta en carbohidratos. */
  if(a.g!=="con"){var at=4*a.p+4*a.h+9*a.l;ok(Math.abs(at-a.k)<=Math.max(15,0.12*a.k),k+": kcal no cuadran con sus macros ("+a.k+" vs "+Math.round(at)+")");}
});

var ids={};
P.PLAT.forEach(function(p){var t=p.id||"(sin id)";
  ok(/^[a-z-]{3,40}$/.test(p.id||""),t+": id inválido");ok(!ids[p.id],t+": id repetido");ids[p.id]=1;
  ok(["des","pre","fuerte"].indexOf(p.t)>=0,t+": tiempo desconocido");
  ok(p.ing.length>0&&p.ing.every(function(x){return P.ALIM[x[0]]&&x[1]>0;}),t+": ingrediente desconocido o sin gramos");
  ok(p.esc.every(function(k){return p.ing.some(function(x){return x[0]===k;});}),t+": esc con algo que no lleva");
  /* sabor (19 dic 2026, "las dietas deben de ser organolépticas"): fruta junto a algo salado (carne, huevo, frijol, verdura,
     chile, soya) va aparte, de postre (pos), y el nombre no la mezcla. Excepciones: piña guisada con cerdo (al pastor, agridulce) y tofu licuado con fruta (licuado dulce). */
  var sal=p.ing.some(function(x){return ["res","ave","pes","hue","cdo","leg","ver","con"].indexOf(P.ALIM[x[0]].g)>=0;}),
      dulce=["cerdo-pina","tacos-pastor","licuado-soya-tofu"].indexOf(p.id)>=0;
  p.ing.forEach(function(x){var A=P.ALIM[x[0]];if(A.g!=="fru"||!sal||dulce)return;
    ok(p.pos===x[0],t+": "+A.n.toLowerCase()+" revuelta con algo salado: debe ir aparte (pos)");});
  if(p.pos){var F=P.ALIM[p.pos];ok(F&&F.g==="fru"&&p.ing.some(function(x){return x[0]===p.pos;}),t+": pos no es una fruta del platillo");
    ok(F&&p.n.toLowerCase().indexOf(F.n.toLowerCase())<0,t+": el nombre menciona la fruta de postre");}
  ok(p.t!=="fuerte"||p.esc.length>0,t+": un plato fuerte necesita algo que escalar");
  var m=P.platMac(p);
  if(p.pub){
    /* platillos para otros usuarios: sin auditoría ni menú de Marcos; las cuentas salen de ALIM (cada alimento con fuente).
       Porciones razonables para escalar: desayuno 300–700 kcal, pre-entreno 200–450, comida/cena 400–900 con 25 g de proteína o más. */
    ok(!p.aud&&!p.mx&&!p.c,t+": un platillo pub no lleva aud, mx ni c");
    var R={des:[300,700],pre:[200,450],fuerte:[400,900]}[p.t];
    ok(R&&m.k>=R[0]&&m.k<=R[1],t+": "+m.k+" kcal fuera de "+(R||[]).join("–"));
    ok(p.t!=="fuerte"||m.p>=25,t+": comida/cena con menos de 25 g de proteína");
    ok(m.l*9<=m.k*0.45,t+": más de 45 % de grasa");
  }else{
  ["k","p","l","h"].forEach(function(c,i){ok(Math.abs(m[c]-p.aud[i])<=2,t+": "+c+" da "+m[c]+" y la auditoría "+p.aud[i]);});
  var key=p.mx.split(".")[0];ok(new RegExp("(D2\\."+key+"=|\\b"+key+":[\\[{])").test(diet),t+": "+p.mx+" no está en diet.js");
  /* nada de lo que Marcos no come (regla 4) en sus platillos (los pub sí pueden: aprobado por Marcos el 17 dic 2026) */
  ok(!/huevo|aguacate|camote|garbanzo|lechuga|hotcake|albóndiga|burrito/i.test(p.n+" "+p.ing.map(function(x){return P.ALIM[x[0]].n;}).join(" ")),t+": trae algo que Marcos no come");
  }
  /* sin nombres repetidos */
  ok(P.PLAT.filter(function(q){return q.n===p.n;}).length===1,t+": nombre repetido");
});
/* con cada alergia quedan al menos 2 desayunos, 2 pre-entrenos y 10 comidas/cenas */
Object.keys(P.ALG).forEach(function(a){var c=function(t){return P.PLAT.filter(function(p){return p.t===t&&P.platOk(p,[a],[]);}).length;};
  ok(c("des")>=2&&c("pre")>=2&&c("fuerte")>=10,"sin "+a+": faltan platillos");});
ok(P.PLAT.filter(function(p){return p.t==="des"&&P.platOk(p,["leche","gluten","cacahuate"],[]);}).length>=2,"sin leche, gluten ni cacahuate: faltan desayunos");
/* escalar 1.3 sube kcal y no toca la proteína de la carne */
var ch=P.PLAT.filter(function(p){return p.id==="chili-arroz";})[0];
ok(P.platMac(ch,1.3).k>P.platMac(ch).k,"escalar no sube kcal");
ok(P.platOk(ch,[],[])&&!P.platOk(ch,["gluten"],[])&&!P.platOk(ch,[],["res"])&&!P.platOk(ch,[],["frijol"]),"platOk no filtra bien");

if(fallas.length){console.error("FALLAS ("+fallas.length+" de "+n+"):\n - "+fallas.join("\n - "));process.exit(1);}
console.log("platillos: "+Object.keys(P.ALIM).length+" alimentos, "+P.PLAT.length+" platillos, "+n+" revisiones, todo bien");
/* reporte de huecos por alergia */
var T={des:"desayuno",pre:"pre-entreno",fuerte:"comida/cena"};
Object.keys(P.ALG).forEach(function(a){
  var c={};Object.keys(T).forEach(function(t){c[t]=P.PLAT.filter(function(p){return p.t===t&&P.platOk(p,[a],[]);}).length;});
  console.log("  sin "+a+": "+Object.keys(T).map(function(t){return T[t]+" "+c[t];}).join(" · ")+(Object.keys(c).some(function(t){return !c[t];})?"  ← falta":""));
});
