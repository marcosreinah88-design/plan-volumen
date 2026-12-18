/* ===== gustos de comida en la bienvenida (18 dic 2026, pedido de Marcos: "muchas comidas y ellos seleccionan, y una parte
   donde lo puedan escribir")
   - GUS_CAT: categorías con sus alimentos, cada uno con icono (emoji) y los ids de ALIM que cubre (p. ej. "Jitomate" = jitomate
     fresco y de lata). Solo alimentos que de verdad están en los platillos de la app: si no está en ALIM, ningún platillo lo lleva.
     Fuera de la lista: aceite, fécula de maíz y proteína en polvo (esa tiene su propia pregunta).
     gr = grupo de "Lo que no comes" (BVFU de la bienvenida) que cubre toda la categoría con "No como nada de esto".
   - Cada alimento se marca como Me gusta, No me gusta o Alergia:
       me gusta   → bvR.gustaA (ids de ALIM): sus platillos salen primero (gen-dieta.js), no cambia calorías ni reglas.
       no me gusta → bvR.fuera (ids de ALIM, como ya aceptaba genDieta): ningún platillo con eso.
       alergia    → bvR.alerA (ids de ALIM) y también bvR.fuera; además se marcan los alérgenos NOM-051 que lleve
                    (p. ej. queso → leche): ante la duda, se excluye todo el alérgeno.
   - Lo escrito (gusBusca): se compara con nombres y sinónimos de esta lista, de los alérgenos y de los platillos, sin IA.
     Nunca decide solo: muestra lo que encontró y la persona toca "Marcar". Lo que no se reconoce se dice tal cual; si era
     una alergia se guarda (bvR.alerTxt, solo en el equipo) para avisar en el plan que la app no la pudo revisar.
     Nada de lo escrito se manda a la IA ni a la nube.
   ===== */
var GUS_CAT=[
 ["res","Res","🥩","res",[["bistec","🥩","Bistec de res"],["res-molida","🍖","Carne molida"]]],
 ["cdo","Cerdo","🐖","cdo",[["cerdo","🐖","Lomo de cerdo"]]],
 ["ave","Pollo y pavo","🍗","ave",[["pechuga pollo-cocido","🍗","Pechuga de pollo"],["muslo","🍗","Muslo de pollo"],["jamon-pavo","🥓","Jamón de pavo"]]],
 ["pes","Pescado y mariscos","🐟","pes",[["atun","🐟","Atún"],["salmon","🍣","Salmón"],["tilapia","🐠","Tilapia"],["camaron","🦐","Camarón"]]],
 ["hue","Huevo","🥚","hue",[["huevo","🥚","Huevo entero"],["clara","🍳","Claras de huevo"]]],
 ["lac","Lácteos","🥛","lac",[["leche","🥛","Leche"],["yogur-griego","🥣","Yogur griego"],["yogur-natural","🥣","Yogur natural"],["crema","🥄","Crema"],
   ["queso-panela","🧀","Queso panela"],["queso-fresco","🧀","Queso fresco"],["queso-oaxaca","🧀","Queso Oaxaca"],["queso-amarillo","🧀","Queso amarillo"],
   ["mozzarella","🧀","Mozzarella"],["parmesano","🧀","Parmesano"],["queso-cottage","🧀","Queso cottage"]]],
 ["leg","Frijol, lenteja y tofu","🫘","leg",[["frijol","🫘","Frijol de la olla"],["frijol-refrito","🫘","Frijol refrito"],["lenteja","🫘","Lenteja"],["garbanzo","🫘","Garbanzo"],["tofu","🧈","Tofu"]]],
 ["cer","Cereales, pan y tortilla","🌾",null,[["tortilla-maiz","🌮","Tortilla de maíz"],["tortilla-harina","🫓","Tortilla de harina"],["tostada","🫓","Tostada"],
   ["arroz","🍚","Arroz"],["arroz-integral","🍚","Arroz integral"],["pasta","🍝","Pasta"],["avena","🌾","Avena"],["granola","🥣","Granola"],["quinoa","🌾","Quinoa"],
   ["pan-integral","🍞","Pan integral"],["pan-tostado","🍞","Pan tostado"],["bolillo","🥖","Bolillo"],["pan-hamburguesa","🍔","Pan de hamburguesa"],
   ["papa","🥔","Papa"],["camote","🍠","Camote"],["elote","🌽","Elote"]]],
 ["fru","Frutas","🍎",null,[["platano","🍌","Plátano"],["manzana","🍎","Manzana"],["naranja","🍊","Naranja"],["fresa","🍓","Fresa"],["mango","🥭","Mango"],
   ["pina","🍍","Piña"],["papaya","🍈","Papaya"],["melon","🍈","Melón"]]],
 ["ver","Verduras","🥦",null,[["jitomate jitomate-lata","🍅","Jitomate"],["cebolla","🧅","Cebolla"],["pimiento","🫑","Pimiento"],["champinon","🍄","Champiñones"],
   ["calabacita","🥒","Calabacita"],["brocoli","🥦","Brócoli"],["espinaca","🥬","Espinaca"],["lechuga","🥬","Lechuga"],["zanahoria","🥕","Zanahoria"],
   ["nopal","🌵","Nopal"],["chayote","🍐","Chayote"],["ejote","🫛","Ejote"],["pepino","🥒","Pepino"],["verdura","🥗","Verdura cocida mixta"]]],
 ["gra","Aguacate, nueces y semillas","🥑",null,[["aguacate","🥑","Aguacate"],["cacahuate","🥜","Cacahuates"],["crema-cacahuate","🥜","Crema de cacahuate"],
   ["nueces","🌰","Nueces"],["almendras","🌰","Almendras"]]],
 ["otr","Otros","🍯",null,[["miel","🍯","Miel"],["chile-polvo","🌶️","Chile en polvo"],["salsa-soya","🥢","Salsa de soya"],
   ["leche-soya","🥛","Bebida de soya"],["leche-almendra","🥛","Bebida de almendra"]]]];
/* cada alimento: {k clave (primer id), ids, e icono, n nombre, c categoría} */
var GUS_IT=[];GUS_CAT.forEach(function(c){c[4].forEach(function(x){var ids=x[0].split(" ");GUS_IT.push({k:ids[0],ids:ids,e:x[1],n:x[2],c:c[0]});});});
/* icono de un platillo: el de su proteína principal (grupo del alimento que más proteína aporta) */
var GUS_PE={res:"🥩",cdo:"🐖",ave:"🍗",pes:"🐟",hue:"🥚",lac:"🧀",leg:"🫘",sup:"🥤",cer:"🌾",fru:"🍌",gra:"🥜"};
function gusPrin(pl,A){var b=null,bp=-1;pl.ing.forEach(function(x){var a=A[x[0]];if(!a)return;var q=a.p*x[1];if(q>bp){bp=q;b=a.g;}});return b;}
/* icono de un platillo: primero por su nombre (taco, licuado, pasta…), si no, por su proteína principal */
var GUS_PN=[[/licuado|batido|smoothie/i,"🥤"],[/hamburguesa/i,"🍔"],[/s[aá]ndwich|torta/i,"🥪"],[/burrito/i,"🌯"],[/taco/i,"🌮"],[/quesadilla/i,"🫓"],
  [/tostada/i,"🫓"],[/chilaquiles|enchilada|enfrijolada|entomatada/i,"🥘"],[/pasta|espagueti|sopa de pasta|fideo/i,"🍝"],[/sopa|caldo|pozole/i,"🍲"],
  [/ensalada/i,"🥗"],[/camar[oó]n/i,"🦐"],[/at[uú]n|salm[oó]n|tilapia|pescado/i,"🐟"],[/arroz/i,"🍚"],[/avena|granola|yogur|cereal/i,"🥣"],
  [/huevo|omelette|claras/i,"🍳"],[/hot ?cakes?|waffle/i,"🥞"],[/pan /i,"🍞"]];
function gusPlatIc(pl,A){for(var i=0;i<GUS_PN.length;i++)if(GUS_PN[i][0].test(pl.n))return GUS_PN[i][1];return GUS_PE[gusPrin(pl,A)]||"🍽️";}
/* iconos de los alérgenos de la NOM-051 */
var GUS_ALI={gluten:"🌾",crustaceos:"🦐",huevo:"🥚",pescado:"🐟",cacahuate:"🥜",soya:"🫘",leche:"🥛",nueces:"🌰",sulfitos:"🍷"};

/* ---- lo escrito ---- */
function gusNorm(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9ñ ]+/g," ").replace(/\s+/g," ").trim();}
/* singular sencillo: "tortillas" → "tortilla", "frijoles" → "frijol", "nueces" → "nuez" */
function gusSing(w){if(w.length>4&&/ces$/.test(w))return w.slice(0,-3)+"z";if(w.length>4&&/[lrndj]es$/.test(w))return w.slice(0,-2);if(w.length>3&&/s$/.test(w))return w.slice(0,-1);return w;}
function gusPal(s){return gusNorm(s).split(" ").filter(Boolean).map(gusSing).join(" ");}
/* sinónimos → alimentos (ids de ALIM), alérgenos (a:) o grupos (g:). Solo nombres comunes en México. */
var GUS_SIN={
 "pollo":"pechuga pollo-cocido muslo","pavo":"jamon-pavo","jamon":"jamon-pavo","carne":"g:res g:cdo","carne roja":"g:res g:cdo","res":"g:res","ternera":"g:res","bistec":"bistec","molida":"res-molida",
 "cerdo":"g:cdo","puerco":"g:cdo","marrano":"g:cdo","lomo":"cerdo",
 "pescado":"a:pescado","atun":"atun","salmon":"salmon","tilapia":"tilapia","marisco":"a:crustaceos","camaron":"camaron","crustaceo":"a:crustaceos","langosta":"a:crustaceos","jaiba":"a:crustaceos",
 "huevo":"huevo clara","blanquillo":"huevo clara","clara":"clara","yema":"huevo",
 "lacteo":"a:leche","lactosa":"a:leche","leche":"leche","queso":"queso-panela queso-fresco queso-oaxaca queso-amarillo mozzarella parmesano queso-cottage",
 "yogur":"yogur-griego yogur-natural","yogurt":"yogur-griego yogur-natural","crema":"crema","mantequilla":"a:leche",
 "frijol":"frijol frijol-refrito","lenteja":"lenteja","garbanzo":"garbanzo","tofu":"tofu","leguminosa":"g:leg",
 "gluten":"a:gluten","trigo":"a:gluten","harina":"a:gluten","celiaco":"a:gluten","celiaquia":"a:gluten","cebada":"a:gluten","centeno":"a:gluten",
 "pan":"pan-integral pan-tostado bolillo pan-hamburguesa","maiz":"tortilla-maiz tostada elote","tortilla":"tortilla-maiz tortilla-harina","arroz":"arroz arroz-integral",
 "pasta":"pasta","espagueti":"pasta","sopa":"pasta","avena":"avena","granola":"granola","papa":"papa","patata":"papa","camote":"camote","elote":"elote",
 "fruta":"g:fru","platano":"platano","banana":"platano","manzana":"manzana","naranja":"naranja","fresa":"fresa","mango":"mango","pina":"pina","papaya":"papaya","melon":"melon",
 "verdura":"g:ver","jitomate":"jitomate jitomate-lata","tomate":"jitomate jitomate-lata","cebolla":"cebolla","pimiento":"pimiento","morron":"pimiento","champinon":"champinon","hongo":"champinon",
 "calabacita":"calabacita","calabaza":"calabacita","brocoli":"brocoli","espinaca":"espinaca","lechuga":"lechuga","zanahoria":"zanahoria","nopal":"nopal","chayote":"chayote","ejote":"ejote","pepino":"pepino",
 "aguacate":"aguacate","palta":"aguacate","cacahuate":"a:cacahuate","mani":"a:cacahuate","cacahuete":"a:cacahuate","nuez":"a:nueces","almendra":"a:nueces","pistache":"a:nueces","avellana":"a:nueces",
 "soya":"a:soya","soja":"a:soya","sulfito":"a:sulfitos","miel":"miel","chile":"chile-polvo","picante":"chile-polvo"};
/* busca un texto: devuelve [{t texto, al:[claves de ALG], ids:[ids de ALIM], pl:[ids de platillos]}] con lo que encontró;
   lo que no encontró sale con todo vacío. D = {ALIM, ALG, PLAT, platAl} (los mismos datos de la app; lo usan las pruebas). */
function gusBusca(txt,D){
  var parts=String(txt||"").split(/[,;\n\/]+|\s+y\s+|\s+o\s+/i).map(function(s){return s.trim();}).filter(function(s){return s&&gusNorm(s).length>=3;}).slice(0,12);
  var IT=GUS_IT,out=[];
  parts.forEach(function(t){
    var q=gusPal(t).replace(/^(alergia|alergico|alergica|intolerancia|intolerante|no me gusta|no como|me gusta|sin) (a |al |de |la |el |los |las )?/,"").trim(),
        r={t:t.slice(0,40),al:[],ids:[],pl:[]};
    function addIds(L){L.forEach(function(x){if(D.ALIM[x]&&r.ids.indexOf(x)<0)r.ids.push(x);});}
    function addAl(a){if(D.ALG[a]&&r.al.indexOf(a)<0)r.al.push(a);}
    function sin(v){v.split(" ").forEach(function(x){
      if(x.indexOf("a:")===0)addAl(x.slice(2));
      else if(x.indexOf("g:")===0)addIds(Object.keys(D.ALIM).filter(function(k){return D.ALIM[k].g===x.slice(2)&&k!=="proteina-polvo";}));
      else addIds([x]);});}
    if(q.length<3){out.push(r);return;}
    var w=" "+q+" ";
    /* 1) sinónimos como palabra (o frase) completa dentro de lo escrito */
    Object.keys(GUS_SIN).forEach(function(s){if(w.indexOf(" "+s+" ")>=0)sin(GUS_SIN[s]);});
    /* 2) nombres de la lista (todas sus palabras importantes dentro de lo escrito, o lo escrito dentro del nombre) */
    IT.forEach(function(it){var n=gusPal(it.n);if((" "+n+" ").indexOf(w)>=0||w.indexOf(" "+n+" ")>=0)addIds(it.ids);});
    /* 3) alérgenos por su nombre */
    Object.keys(D.ALG).forEach(function(a){if(w.indexOf(" "+gusPal(a)+" ")>=0)addAl(a);});
    /* 4) platillos por nombre (solo si escribió algo largo, para no traer medio banco con "con") */
    if(q.length>=4)D.PLAT.forEach(function(pl){var n=" "+gusPal(pl.n)+" ";if(n.indexOf(w)>=0)r.pl.push(pl.id);});
    /* alimentos que llevan los alérgenos encontrados (sirven para "me gusta"/"no me gusta"; en alergia se marca el alérgeno) */
    r.alIds=Object.keys(D.ALIM).filter(function(k){return k!=="proteina-polvo"&&D.ALIM[k].al.some(function(a){return r.al.indexOf(a)>=0;});});
    out.push(r);});
  return out;}
if(typeof module!=="undefined")module.exports={GUS_CAT:GUS_CAT,GUS_IT:GUS_IT,GUS_ALI:GUS_ALI,gusBusca:gusBusca,gusNorm:gusNorm,gusPal:gusPal,gusPlatIc:gusPlatIc};
