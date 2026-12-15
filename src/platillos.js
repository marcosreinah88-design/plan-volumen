/* ===== banco de platillos (fase 2 de la app pública, paso 2, 15 dic 2026)
   Base del generador de dietas. Solo datos: todavía no lo usa la app, así que no cambia nada de lo que se ve.
   Sale de la auditoría de macros de Marcos (13 dic 2026, Excel SMAE "SMAE-plan-volumen.xlsx", hojas Auditoría y Gramos):
   mismos gramos (peso crudo o seco) y mismas fuentes (SMAE, USDA SR y etiquetas). Sus menús no cambian.
   - ALIM: alimentos por 100 g. k kcal, p proteína, l grasa (lípidos), h carbohidratos, g grupo, f fuente.
     g: cer cereales y tubérculos, leg leguminosas, ver verduras, fru frutas, lac lácteos, res carne de res, ave pollo y pavo,
        pes pescado, gra grasas, azu azúcares, con condimentos, sup suplemento.
     al: alérgenos de la lista de la NOM-051 (ALG). et:1 = producto empacado: su receta cambia por marca, así que si alguien
        tiene alergia la app le pide revisar la etiqueta (puede traer soya, leche o trazas aunque aquí no se marque).
   - PLAT: platillos. t: des (desayuno o licuado), pre (pre-entreno) o fuerte (comida o cena); c: en qué comida lo usa Marcos.
     ing: [alimento, gramos]. esc: alimentos que se pueden escalar para ajustar porciones (arroz, pasta, papa, tortilla, pan).
     aud: [kcal, proteína, grasa, carbohidratos] de la auditoría, para revisar que las cuentas cuadren. mx: clave en D2 de diet.js.
   ===== */
var ALG={gluten:"gluten (trigo, avena, cebada, centeno)",crustaceos:"crustáceos",huevo:"huevo",pescado:"pescado",cacahuate:"cacahuate",soya:"soya",leche:"leche",nueces:"nueces",sulfitos:"sulfitos"};
var ALIM={
 "leche":{n:"Leche descremada",g:"lac",k:39.6,p:3.8,l:0.8,h:5.0,al:["leche"],f:"SMAE leche descremada 1 taza=240 ml: 95 kcal 9P 2L 12HC"},
 "yogur-griego":{n:"Yogur griego natural sin azúcar",g:"lac",k:59.0,p:10.2,l:0.4,h:3.6,al:["leche"],f:"USDA SR 01256 yogur griego natural descremado"},
 "platano":{n:"Plátano",g:"fru",k:89.0,p:1.1,l:0.3,h:22.9,al:[],f:"USDA SR 09040; mediano 118 g"},
 "avena":{n:"Avena en hojuela",g:"cer",k:379.0,p:13.2,l:6.5,h:67.7,al:["gluten"],f:"USDA SR 08120"},
 "crema-cacahuate":{n:"Crema de cacahuate natural",g:"gra",k:587.8,p:25.0,l:50.3,h:19.7,al:["cacahuate"],f:"USDA SR 16098 crema de cacahuate"},
 "miel":{n:"Miel",g:"azu",k:304.3,p:0.0,l:0.0,h:82.1,al:[],f:"USDA SR 19296; 1 cdita 7 g"},
 "proteina-polvo":{n:"Proteína en polvo de suero (1 scoop)",g:"sup",k:322.6,p:80.6,l:1.6,h:0.0,al:["leche"],et:1,f:"Etiqueta Isopure Zero Carb: scoop 31 g = 100 kcal, 25 P"},
 "pan-integral":{n:"Pan integral de caja",g:"cer",k:203.1,p:10.7,l:1.7,h:36.9,al:["gluten"],et:1,f:"Etiqueta Bimbo integral (OFF 7501030467090); rebanada 27.75 g"},
 "pan-tostado":{n:"Pan tostado",g:"cer",k:401.0,p:11.1,l:7.6,h:72.1,al:["gluten"],et:1,f:"Etiqueta Bimbo pan tostado (OFF 7501000111800)"},
 "cacahuate":{n:"Cacahuates",g:"gra",k:500.0,p:21.4,l:35.7,h:21.4,al:["cacahuate"],f:"SMAE: 14 cacahuates = 70 kcal 3P 5L 3HC (≈14 g)"},
 "res-molida":{n:"Res molida 90/10 (cruda)",g:"res",k:176.0,p:20.0,l:10.0,h:0.0,al:[],f:"USDA SR 23557 res molida 90/10 cruda"},
 "frijol":{n:"Frijol cocido",g:"leg",k:143.0,p:9.0,l:0.7,h:26.2,al:[],f:"USDA SR 16043 frijol pinto cocido; ½ taza 86 g"},
 "jitomate-lata":{n:"Jitomate triturado de lata",g:"ver",k:32.0,p:1.7,l:0.3,h:7.3,al:[],f:"USDA SR jitomate triturado enlatado"},
 "cebolla":{n:"Cebolla",g:"ver",k:40.0,p:1.1,l:0.0,h:9.4,al:[],f:"USDA SR 11282; mediana 110 g"},
 "pimiento":{n:"Pimiento",g:"ver",k:20.0,p:0.9,l:0.3,h:4.7,al:[],f:"USDA SR 11333; mediano 119 g"},
 "aceite":{n:"Aceite vegetal",g:"gra",k:884.5,p:0.0,l:100.0,h:0.0,al:[],f:"USDA SR; 1 cdita 4.5 g, 1 cda 13.6 g"},
 "chile-polvo":{n:"Chile en polvo",g:"con",k:282.5,p:12.5,l:15.0,h:50.0,al:[],f:"USDA SR 02009; 1 cda 8 g"},
 "arroz":{n:"Arroz (peso crudo)",g:"cer",k:365.0,p:7.1,l:0.6,h:79.9,al:[],f:"USDA SR 20444 arroz blanco crudo"},
 "tortilla-harina":{n:"Tortilla de harina chica",g:"cer",k:305.1,p:7.7,l:10.6,h:44.7,al:["gluten"],et:1,f:"Etiqueta Tía Rosa tortillinas (OFF 7501000111251); 25.5 g c/u"},
 "queso-oaxaca":{n:"Queso Oaxaca",g:"lac",k:286.0,p:24.0,l:20.0,h:1.4,al:["leche"],f:"Profeco 2012, queso Oaxaca Lala"},
 "jamon-pavo":{n:"Jamón de pavo",g:"ave",k:91.0,p:12.0,l:2.2,h:5.6,al:[],et:1,f:"Etiqueta FUD pavo virginia (OFF 7501040005831)"},
 "champinon":{n:"Champiñones",g:"ver",k:22.0,p:3.1,l:0.4,h:3.2,al:[],f:"USDA SR 11260"},
 "manzana":{n:"Manzana",g:"fru",k:52.0,p:0.3,l:0.2,h:13.8,al:[],f:"USDA SR 09003; mediana 182 g"},
 "pasta":{n:"Pasta (peso seco)",g:"cer",k:371.0,p:13.1,l:1.5,h:74.7,al:["gluten"],f:"USDA SR 20120 pasta seca"},
 "calabacita":{n:"Calabacita",g:"ver",k:17.0,p:1.2,l:0.3,h:3.1,al:[],f:"USDA SR 11477; mediana 196 g"},
 "parmesano":{n:"Queso parmesano rallado",g:"lac",k:420.0,p:28.0,l:28.0,h:14.0,al:["leche"],f:"USDA SR 01032 parmesano rallado; 1 cda 5 g"},
 "pan-hamburguesa":{n:"Pan de hamburguesa",g:"cer",k:261.2,p:9.4,l:4.6,h:47.5,al:["gluten"],et:1,f:"Etiqueta Bimbo Bimbollos (OFF 7501000111602); 56 g c/u"},
 "queso-amarillo":{n:"Queso amarillo",g:"lac",k:302.0,p:15.3,l:24.0,h:6.0,al:["leche"],et:1,f:"Etiqueta Lala americano (OFF 7501020537499), kcal por Atwater"},
 "jitomate":{n:"Jitomate",g:"ver",k:18.0,p:0.9,l:0.2,h:3.9,al:[],f:"USDA SR 11529; mediano 123 g"},
 "papa":{n:"Papa (cruda)",g:"cer",k:77.0,p:2.0,l:0.1,h:17.5,al:[],f:"USDA SR 11352 papa cruda con cáscara"},
 "pechuga":{n:"Pechuga de pollo (cruda)",g:"ave",k:120.0,p:22.5,l:2.6,h:0.0,al:[],f:"USDA SR 05062 pechuga sin piel cruda"},
 "salsa-soya":{n:"Salsa de soya",g:"con",k:53.1,p:8.1,l:0.6,h:5.0,al:["soya", "gluten"],et:1,f:"USDA SR 16124; 1 cda 16 g"},
 "maicena":{n:"Fécula de maíz",g:"cer",k:381.5,p:0.0,l:0.0,h:92.6,al:[],f:"USDA SR 20027; 1 cdita 2.7 g"},
 "brocoli":{n:"Brócoli",g:"ver",k:34.0,p:2.9,l:0.3,h:6.6,al:[],f:"USDA SR 11090; 1 taza 91 g"},
 "atun":{n:"Atún en agua, escurrido",g:"pes",k:116.0,p:25.5,l:0.8,h:0.0,al:["pescado"],f:"USDA SR 15121 atún en agua escurrido"},
 "pollo-cocido":{n:"Pollo cocido",g:"ave",k:165.1,p:31.1,l:3.6,h:0.0,al:[],f:"USDA SR 05064 pechuga cocida"},
 "tortilla-maiz":{n:"Tortilla de maíz",g:"cer",k:218.0,p:5.7,l:2.9,h:44.7,al:[],f:"USDA SR 18363; 30 g c/u (1 eq SMAE)"},
 "verdura":{n:"Verdura cocida",g:"ver",k:25.0,p:2.0,l:0.0,h:4.0,al:[],f:"SMAE verdura 1 eq"},
 "queso-panela":{n:"Queso panela",g:"lac",k:260.0,p:18.0,l:20.0,h:2.0,al:["leche"],f:"Etiqueta Lala panela (OFF 7501020552652)"},
 "tostada":{n:"Tostada horneada de maíz",g:"cer",k:358.0,p:7.5,l:5.0,h:71.7,al:[],et:1,f:"Etiqueta Sanissimo horneada (OFF 0658480001514); 12 g c/u"},
 "bistec":{n:"Bistec de res magro (crudo)",g:"res",k:116.0,p:23.6,l:2.4,h:0.0,al:[],f:"USDA SR top round magro crudo"},
 "bolillo":{n:"Bolillo",g:"cer",k:293.0,p:9.9,l:4.3,h:52.7,al:["gluten"],f:"USDA SR 18350 pan duro tipo bolillo"},
 "frijol-refrito":{n:"Frijol refrito",g:"leg",k:90.0,p:5.0,l:2.0,h:13.6,al:[],et:1,f:"USDA SR 16357 frijol refrito enlatado; ½ taza 126 g"},
 "mozzarella":{n:"Queso mozzarella",g:"lac",k:254.0,p:24.3,l:16.0,h:2.7,al:["leche"],f:"USDA SR 01028 mozzarella semidescremada"},
 "salmon":{n:"Salmón (crudo)",g:"pes",k:208.0,p:20.4,l:13.4,h:0.0,al:["pescado"],f:"USDA SR 15236 salmón de granja crudo"}
};
var PLAT=[
 {id:"licuado",n:"Licuado de plátano, avena y cacahuate con proteína",t:"des",ing:[["leche",240],["yogur-griego",150],["platano",118],["avena",60],["crema-cacahuate",30],["miel",14],["proteina-polvo",31]],esc:[],aud:[835,66,23,102],mx:"des"},
 {id:"licuado-sin-licuadora",n:"Sin licuadora",t:"des",ing:[["leche",240],["proteina-polvo",31],["yogur-griego",150],["platano",118],["pan-integral",83.2],["crema-cacahuate",32],["miel",14]],esc:[],aud:[788,68,21,93],mx:"desB"},
 {id:"pan-platano-cacahuate",n:"Pan tostado con plátano y cacahuate",t:"pre",ing:[["pan-integral",55.5],["crema-cacahuate",10.7],["platano",118],["miel",14],["leche",240]],esc:[],aud:[418,19,9,73],mx:"pre.0"},
 {id:"pre-para-llevar",n:"Pre-entreno para llevar",t:"pre",ing:[["pan-tostado",31.5],["miel",14],["platano",118],["cacahuate",14],["yogur-griego",150]],esc:[],aud:[432,23,8,70],mx:"pre.1"},
 {id:"chili-arroz",n:"Chili con arroz",t:"fuerte",c:"com",ing:[["res-molida",70],["frijol",86],["jitomate-lata",133.3],["cebolla",36.7],["pimiento",39.7],["aceite",6],["chile-polvo",4],["arroz",123.3],["tortilla-harina",25.5]],esc:["arroz", "tortilla-harina"],aud:[904,36,18,149],mx:"chili"},
 {id:"quesadillas-jamon",n:"Quesadillas de jamón y champiñones",t:"fuerte",c:"cen",ing:[["tortilla-harina",153],["queso-oaxaca",35],["jamon-pavo",36],["champinon",70],["pimiento",29.8],["aceite",4.5],["manzana",182]],esc:["tortilla-harina"],aud:[755,28,29,100],mx:"ques"},
 {id:"pasta-bolonesa",n:"Pasta boloñesa",t:"fuerte",c:"com",ing:[["pasta",160],["aceite",6],["res-molida",60],["cebolla",36.7],["champinon",75],["calabacita",98],["jitomate-lata",266.7],["parmesano",5]],esc:["pasta"],aud:[907,43,17,148],mx:"bolo"},
 {id:"hamburguesa-papas",n:"Hamburguesa con papas",t:"fuerte",c:"cen",ing:[["res-molida",80],["pan-hamburguesa",56.2],["queso-amarillo",15],["jitomate",50],["cebolla",20],["papa",500],["aceite",4.5]],esc:["pan-hamburguesa", "papa"],aud:[775,34,19,119],mx:"hamb"},
 {id:"pollo-teriyaki",n:"Pollo teriyaki con brócoli y arroz",t:"fuerte",c:"com",ing:[["pechuga",80],["aceite",10.6],["salsa-soya",16],["miel",14],["maicena",2.7],["brocoli",91],["arroz",153.3]],esc:["arroz"],aud:[841,33,14,143],mx:"teri"},
 {id:"pasta-atun",n:"Pasta con atún",t:"fuerte",c:"cen",ing:[["pasta",150],["aceite",5.6],["atun",70],["jitomate",246],["champinon",50],["pimiento",59.5],["parmesano",5],["manzana",182]],esc:["pasta"],aud:[870,44,11,152],mx:"patun"},
 {id:"papas-chili",n:"Papas con chili",t:"fuerte",c:"cen",ing:[["papa",500],["res-molida",70],["frijol",86],["jitomate-lata",133.3],["cebolla",36.7],["pimiento",39.7],["aceite",4.5],["chile-polvo",4],["tortilla-harina",25.5]],esc:["papa", "tortilla-harina"],aud:[826,37,16,138],mx:"papasChili"},
 {id:"bowl-tinga",n:"Bowl de tinga",t:"fuerte",c:"com",ing:[["pechuga",70],["jitomate",123],["cebolla",28],["arroz",138.8],["calabacita",60],["pimiento",60],["queso-panela",20],["tortilla-harina",25.5]],esc:["arroz", "tortilla-harina"],aud:[776,34,10,135],mx:"bowlTinga"},
 {id:"tostadas-tinga",n:"Tostadas de tinga",t:"fuerte",c:"cen",ing:[["tostada",60],["pechuga",60],["jitomate",123],["cebolla",28],["queso-panela",20],["arroz",77.1],["manzana",182]],esc:["tostada", "arroz"],aud:[748,29,10,138],mx:"tostTinga"},
 {id:"croquetas-atun",n:"Croquetas de atún",t:"fuerte",c:"cen",ing:[["atun",60],["papa",500],["cebolla",30],["pimiento",30],["aceite",9],["brocoli",91],["tortilla-harina",51]],esc:["papa", "tortilla-harina"],aud:[739,33,16,121],mx:"croq"},
 {id:"tortitas-atun",n:"Tortitas de atún en caldillo",t:"fuerte",c:"cen",ing:[["atun",60],["papa",500],["cebolla",30],["pimiento",30],["aceite",4.5],["jitomate",246],["brocoli",91],["tortilla-harina",51]],esc:["papa", "tortilla-harina"],aud:[743,35,12,130],mx:"tort"},
 {id:"bistec-mexicana",n:"Bistec a la mexicana",t:"fuerte",c:"com",ing:[["bistec",75],["jitomate",123],["cebolla",37],["aceite",9],["arroz",154.2],["queso-panela",20],["tortilla-harina",25.5]],esc:["arroz", "tortilla-harina"],aud:[896,36,19,143],mx:"bistec"},
 {id:"molletes",n:"Molletes",t:"fuerte",c:"cen",ing:[["bolillo",120],["frijol-refrito",126],["mozzarella",30],["jamon-pavo",18],["jitomate",60],["cebolla",20],["manzana",182]],esc:["bolillo"],aud:[671,29,13,111],mx:"moll"},
 {id:"pollo-mexicana",n:"Pollo a la mexicana",t:"fuerte",c:"com",ing:[["pechuga",75],["jitomate",123],["cebolla",37],["pimiento",40],["aceite",9],["arroz",138.8],["queso-panela",20],["tortilla-harina",25.5]],esc:["arroz", "tortilla-harina"],aud:[851,34,19,133],mx:"polloMex"},
 {id:"enfrijoladas",n:"Enfrijoladas",t:"fuerte",c:"cen",ing:[["tortilla-maiz",180],["aceite",9],["frijol",86],["pechuga",45],["queso-panela",20],["manzana",182]],esc:["tortilla-maiz"],aud:[796,32,20,128],mx:"enfri"},
 {id:"salmon-arroz",n:"Salmón al ajo con arroz",t:"fuerte",c:"com",ing:[["salmon",90],["arroz",107.9],["brocoli",91],["tortilla-harina",51]],esc:["arroz", "tortilla-harina"],aud:[768,33,19,115],mx:"salmon"},
 {id:"picadillo-arroz",n:"Picadillo con arroz",t:"fuerte",c:"com",ing:[["res-molida",105],["papa",125],["calabacita",98],["jitomate",60],["cebolla",20],["aceite",4.5],["arroz",107.9],["tortilla-harina",25.5]],esc:["papa", "arroz", "tortilla-harina"],aud:[828,35,19,127],mx:"pic"},
 {id:"papas-picadillo",n:"Papas rellenas de picadillo",t:"fuerte",c:"cen",ing:[["papa",500],["res-molida",90],["calabacita",98],["jitomate",60],["aceite",4.5],["queso-panela",20]],esc:["papa"],aud:[663,34,18,93],mx:"papasPic"},
 {id:"pizzas-tortilla",n:"Pizzas de tortilla",t:"fuerte",c:"cen",ing:[["tortilla-harina",127.5],["jitomate",123],["mozzarella",40],["jamon-pavo",54],["champinon",50],["pimiento",30],["manzana",182]],esc:["tortilla-harina"],aud:[673,29,22,94],mx:"pizza"},
 {id:"arroz-pollo",n:"Arroz con pollo",t:"fuerte",c:"com",ing:[["pechuga",95],["aceite",6.8],["arroz",154.2],["jitomate",123],["calabacita",98],["pimiento",40],["tortilla-harina",25.5]],esc:["arroz", "tortilla-harina"],aud:[861,37,14,144],mx:"arrozPollo"},
 {id:"tostadas-picadillo",n:"Tostadas de picadillo",t:"fuerte",c:"cen",ing:[["tostada",60],["res-molida",80],["calabacita",98],["jitomate",60],["queso-panela",25],["arroz",61.7],["manzana",182]],esc:["tostada", "arroz"],aud:[768,32,17,123],mx:"tostPic"},
 {id:"bistec-encebollado",n:"Bistec encebollado",t:"fuerte",c:"com",ing:[["bistec",85],["cebolla",110],["aceite",9],["arroz",138.8],["calabacita",62],["tortilla-harina",25.5]],esc:["arroz", "tortilla-harina"],aud:[817,34,15,135],mx:"bistecEnc"}
];
/* macros de un platillo; f escala solo los alimentos de esc (1 = como está, 1.2 = 20 % más de arroz/pasta/papa/tortilla) */
function platMac(pl,f){f=f||1;var r={k:0,p:0,l:0,h:0};
  pl.ing.forEach(function(x){var a=ALIM[x[0]],g=x[1]*(pl.esc.indexOf(x[0])>=0?f:1);["k","p","l","h"].forEach(function(c){r[c]+=a[c]*g/100;});});
  ["k","p","l","h"].forEach(function(c){r[c]=Math.round(r[c]);});return r;}
/* alérgenos del platillo y si trae algo empacado (revisar etiqueta) */
function platAl(pl){var s={};pl.ing.forEach(function(x){ALIM[x[0]].al.forEach(function(a){s[a]=1;});});return Object.keys(s);}
function platEt(pl){return pl.ing.some(function(x){return ALIM[x[0]].et;});}
/* ¿sirve para alguien que no puede comer estos alérgenos ni estos alimentos (ids de ALIM o grupos g)? */
function platOk(pl,alergias,fuera){alergias=alergias||[];fuera=fuera||[];
  if(platAl(pl).some(function(a){return alergias.indexOf(a)>=0;}))return false;
  return !pl.ing.some(function(x){return fuera.indexOf(x[0])>=0||fuera.indexOf(ALIM[x[0]].g)>=0;});}
if(typeof module!=="undefined")module.exports={ALG:ALG,ALIM:ALIM,PLAT:PLAT,platMac:platMac,platAl:platAl,platEt:platEt,platOk:platOk};
