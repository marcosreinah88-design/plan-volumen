/* Pruebas de los idiomas (src/idioma.js y src/idiomas/*.txt): cada texto trae sus 4 idiomas con los mismos huecos, los archivos
   ex/lang-*.json están al día y el motor traduce frases armadas (cantidades, fechas, comidas). Correr: node tests/idioma.test.js */
var fs=require("fs"),path=require("path"),R=path.join(__dirname,"..");
var I=require("../src/idioma.js"),G=require("../src/gustos.js"),P=require("../src/platillos.js");
var n=0,f=[];function ok(c,m){n++;if(!c)f.push(m);}
var LGS=["en","it","de","fr"],K={},D={};
function hue(s){return (s.match(/\{\}/g)||[]).length;}
fs.readdirSync(R+"/src/idiomas").filter(function(x){return /\.txt$/.test(x);}).sort().forEach(function(a){
  fs.readFileSync(R+"/src/idiomas/"+a,"utf8").split("\n").forEach(function(l,i){
    if(!l.trim()||l.indexOf("# ")===0)return;var p=l.split("¦").map(function(x){return x.trim();}),q=a+":"+(i+1);
    ok(p.length===5&&p.every(Boolean),q+" necesita español y 4 idiomas");
    ok(p.every(function(x){return hue(x)===hue(p[0]);}),q+" no tiene los mismos huecos {} en todos los idiomas");
    K[p[0]]=1;});});
LGS.forEach(function(l){D[l]=JSON.parse(fs.readFileSync(R+"/ex/lang-"+l+".json","utf8"));
  ok(Object.keys(K).every(function(k){return D[l][k]!=null;}),"ex/lang-"+l+".json atrasado: corre python3 build.py");});
var T={};LGS.forEach(function(l){T[l]=I.lgMotor(l,D[l]);});
function t(l,s,e){var r=T[l](s);ok(r===e,l+" «"+s+"» → «"+r+"», esperaba «"+e+"»");}
t("en","Entreno","Workout");t("de","Entreno","Training");t("it","Entreno","Allenamento");t("fr","Entreno","Entraînement");
t("en","Miércoles · semana 1 de 4","Wednesday · week 1 of 4");t("fr","Miércoles · semana 1 de 4","Mercredi · semaine 1 sur 4");
t("en","Serie 2 hecha","Set 2 done");t("de","Serie 2 hecha","Satz 2 erledigt");
t("en","1,234 kcal de 2,900","1,234 kcal of 2,900");
/* ninguna cantidad se pierde en los nombres y raciones del banco */
P.PLAT.forEach(function(p){LGS.forEach(function(l){var fal=0;I.falta(function(){fal=1;});T[l](p.n);I.falta(null);ok(!fal,l+" sin traducir: "+p.n);});});
/* lo desconocido se queda como está: ni se inventa ni se traduce a medias */
var RARO="Zapato volador de prueba que nadie escribió jamás en la aplicación";
LGS.forEach(function(l){ok(T[l](RARO)===RARO,l+" tradujo algo que no conoce");});
/* alergias escritas en otro idioma: lo que no se reconoce no se puede quitar del plan */
var AL={en:{leche:["milk","dairy","lactose","cheese"],cacahuate:["peanuts","peanut butter"],nueces:["tree nuts","walnuts","almonds"],gluten:["wheat","gluten","celiac"],pescado:["fish"],crustaceos:["shellfish","shrimp"],soya:["soy"]},
 it:{leche:["latte","lattosio","formaggio"],cacahuate:["arachidi"],nueces:["noci","frutta secca","mandorle"],gluten:["glutine","frumento","celiachia"],pescado:["pesce"],crustaceos:["crostacei","gamberi"],soya:["soia"]},
 de:{leche:["Milch","Laktose","Käse","Kuhmilch"],cacahuate:["Erdnüsse","Erdnuss"],nueces:["Nüsse","Haselnuss","Mandeln"],gluten:["Weizen","Gluten","Zöliakie"],pescado:["Fisch"],crustaceos:["Krebstiere","Garnelen","Schalentiere"],soya:["Soja"]},
 fr:{leche:["lait","lactose","fromage"],cacahuate:["arachides","cacahuètes"],nueces:["noix","fruits à coque","amandes"],gluten:["blé","gluten","maladie cœliaque"],pescado:["poisson"],crustaceos:["crustacés","crevettes"],soya:["soja"]}};
function bus(s,l){return G.gusBusca(s,{ALIM:P.ALIM,ALG:P.ALG,PLAT:P.PLAT,lg:l});}
LGS.forEach(function(l){for(var a in AL[l])AL[l][a].forEach(function(w){var r=bus(w,l);ok(r.length===1&&r[0].al.indexOf(a)>=0,l+" «"+w+"» no marcó "+a+": "+JSON.stringify(r));});
  G.GUS_LG[l].split(" ").forEach(function(x){x.split(":")[1].split(",").forEach(function(k){ok(!!G.GUS_SIN[k],l+" apunta a «"+k+"», que no existe");});});});
[["en","eggs"],["it","uova"],["de","Eier"],["de","Ei"],["fr","œufs"]].forEach(function(x){var r=bus(x[1],x[0]);ok(r.length===1&&r[0].ids.indexOf("huevo")>=0,x[0]+" «"+x[1]+"» no marcó huevo");});
ok(bus("milk and peanuts","en").length===2&&bus("Milch und Fisch","de").length===2&&bus("lait et soja","fr").length===2&&bus("latte e soia","it").length===2,"separa con y/o de cada idioma");
ok(bus("eggplant","en")[0].ids.indexOf("huevo")<0,"eggplant no es huevo");
ok(JSON.stringify(bus("leche, cacahuate y huevo"))===JSON.stringify(bus("leche, cacahuate y huevo","es")),"en español no cambia nada");
if(f.length){console.log(f.slice(0,30).map(function(x){return "FALLA "+x;}).join("\n"));}
console.log(n+" pruebas, "+f.length+" fallas");process.exit(f.length?1:0);
