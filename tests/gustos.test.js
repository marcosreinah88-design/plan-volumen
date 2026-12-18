/* Pruebas de los gustos de comida (src/gustos.js) y de gustaA/siPlat en el generador de dieta. Correr: node tests/gustos.test.js */
var P=require("../src/platillos.js"),G=require("../src/gustos.js"),D=require("../src/gen-dieta.js");
var n=0,f=[];function ok(c,m){n++;if(!c)f.push(m);}
var DB={ALIM:P.ALIM,ALG:P.ALG,PLAT:P.PLAT};
/* la lista: todo id existe, nada repetido, y están todos los alimentos de los platillos salvo aceite, fécula y proteína en polvo */
var vistos={};G.GUS_IT.forEach(function(it){ok(!!it.e&&!!it.n,"sin icono o nombre: "+it.k);it.ids.forEach(function(x){ok(!!P.ALIM[x],"no existe en ALIM: "+x);ok(!vistos[x],"repetido: "+x);vistos[x]=1;});});
Object.keys(P.ALIM).forEach(function(k){if(["aceite","maicena","proteina-polvo"].indexOf(k)<0)ok(vistos[k],"falta en la lista: "+k);});
ok(G.GUS_IT.length>=70,"pocos alimentos: "+G.GUS_IT.length);
/* "no como nada de esto" apunta a grupos que sí existen */
G.GUS_CAT.forEach(function(c){if(c[3])ok(Object.keys(P.ALIM).some(function(k){return P.ALIM[k].g===c[3];}),"grupo sin alimentos: "+c[3]);});
Object.keys(P.ALG).forEach(function(a){ok(!!G.GUS_ALI[a],"alérgeno sin icono: "+a);});
/* lo escrito */
function b(t){return G.gusBusca(t,DB);}
var r=b("camarones, nueces y queso");
ok(r.length===3,"debe separar en 3");
ok(r[0].ids.indexOf("camaron")>=0,"camarones → camarón");
ok(r[1].al.indexOf("nueces")>=0,"nueces → alérgeno nueces");
ok(r[2].ids.indexOf("queso-panela")>=0&&r[2].ids.indexOf("leche")<0,"queso → quesos, sin la leche");
ok(b("alergia al trigo")[0].al.indexOf("gluten")>=0,"trigo → gluten");
ok(b("Soy alérgico a la NUEZ")[0].al.indexOf("nueces")>=0,"nuez con mayúsculas y acentos");
ok(b("lactosa")[0].alIds.indexOf("leche")>=0,"lactosa → alimentos con leche");
ok(b("maní")[0].al.indexOf("cacahuate")>=0,"maní → cacahuate");
ok(b("tomates")[0].ids.indexOf("jitomate-lata")>=0,"tomate → jitomate (fresco y lata)");
ok(b("pollo")[0].ids.indexOf("muslo")>=0&&b("pollo")[0].ids.indexOf("jamon-pavo")<0,"pollo → pollo, sin jamón de pavo");
ok(b("chilaquiles")[0].pl.length>=1&&!b("chilaquiles")[0].ids.length,"chilaquiles → platillos");
var k=b("kiwi")[0];ok(!k.al.length&&!k.ids.length&&!k.pl.length,"kiwi no se reconoce");
ok(b("")[0]===undefined&&b("a, b")[0]===undefined,"vacío o muy corto no busca");
ok(b(Array(30).join("pan,")).length<=12,"máximo 12 términos");
ok(b("<script>")[0]&&b("<script>")[0].t.length<=40,"texto acotado");
/* cada alérgeno escrito por su nombre se reconoce */
Object.keys(P.ALG).forEach(function(a){ok(b(a)[0]&&b(a)[0].al.indexOf(a)>=0,"alérgeno por nombre: "+a);});
/* generador: gustaA y siPlat ponen primero lo que le gusta, sin romper metas */
var base={sexo:"h",edad:25,peso:70,estatura:175,nivel:1,dias:4,objetivo:"ganar",comidas:4,polvo:true,alergias:[],fuera:[],semilla:7};
function con(o){var x=JSON.parse(JSON.stringify(base));for(var q in o)x[q]=o[q];return D.genDieta(x,P);}
function usa(r,id){return r.menus.some(function(m){return ["des","pre","com","cen"].some(function(c){return m[c]&&m[c].ing.some(function(g){return g[0]===id;});});});}
function tiene(r,pid){return r.menus.some(function(m){return ["des","pre","com","cen"].some(function(c){return m[c]&&m[c].id===pid;});});}
["salmon","tilapia","cerdo","lenteja","camaron"].forEach(function(id){var x=con({gustaA:[id]});ok(!x.faltan.length&&usa(x,id),"gustaA "+id+" no sale en los menús");});
var fu=P.PLAT.filter(function(pl){return pl.t==="fuerte"&&pl.pub;}).slice(0,6);
fu.forEach(function(pl){var x=con({siPlat:[pl.id]});ok(!x.faltan.length&&tiene(x,pl.id),"siPlat "+pl.id+" no sale");});
var y=con({gustaA:["salmon"]}),z=con({});ok(Math.abs(y.kcal-z.kcal)<1&&y.p===z.p,"gustos no cambian la meta");
/* no me gusta / alergia por alimento: nunca sale */
["cebolla","frijol","pechuga","platano","arroz"].forEach(function(id){var x=con({fuera:[id]});ok(!usa(x,id),"fuera "+id+" sale en los menús");});
console.log(n+" pruebas, "+f.length+" fallas");if(f.length){console.log(f.join("\n"));process.exit(1);}
