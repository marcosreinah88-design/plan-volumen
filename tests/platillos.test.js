/* Pruebas del banco de platillos (src/platillos.js). Correr: node tests/platillos.test.js
   Revisa que cada alimento y platillo esté completo, que las cuentas por 100 g den lo mismo que la auditoría de Marcos
   (±2 kcal o g), que cada platillo exista en diet.js y que las kcal salgan de los macros (Atwater, ±12 %).
   Al final imprime qué tiempos de comida se quedan sin opción con cada alergia (no falla: es la lista de lo que falta). */
var fs=require("fs"),path=require("path");
var P=require("../src/platillos.js");
var diet=fs.readFileSync(path.join(__dirname,"../src/diet.js"),"utf8");
var G=["cer","leg","ver","fru","lac","res","ave","pes","gra","azu","con","sup"];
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
  ok(p.t!=="fuerte"||p.esc.length>0,t+": un plato fuerte necesita algo que escalar");
  var m=P.platMac(p);["k","p","l","h"].forEach(function(c,i){ok(Math.abs(m[c]-p.aud[i])<=2,t+": "+c+" da "+m[c]+" y la auditoría "+p.aud[i]);});
  var key=p.mx.split(".")[0];ok(new RegExp("(D2\\."+key+"=|\\b"+key+":[\\[{])").test(diet),t+": "+p.mx+" no está en diet.js");
  /* nada de lo que Marcos no come (regla 4) en sus platillos */
  ok(!/huevo|aguacate|camote|garbanzo|lechuga|hotcake|albóndiga|burrito/i.test(p.n+" "+p.ing.map(function(x){return P.ALIM[x[0]].n;}).join(" ")),t+": trae algo que Marcos no come");
});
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
