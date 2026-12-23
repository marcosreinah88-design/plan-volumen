  /* ---------- grupos SMAE (valores por 1 equivalente) ---------- */
  var G={
    V:{n:"Verduras",s:"Verdura",c:"--c-v",k:25,p:2,l:0,h:4},
    F:{n:"Frutas",s:"Fruta",c:"--c-f",k:60,p:0,l:0,h:15},
    C:{n:"Cereales sin grasa",s:"Cereal",c:"--c-c",k:70,p:2,l:0,h:15},
    CG:{n:"Cereales con grasa",s:"Cereal c/grasa",c:"--c-c",k:115,p:2,l:5,h:15},
    LG:{n:"Leguminosas",s:"Leguminosa",c:"--c-lg",k:120,p:8,l:1,h:20},
    MB:{n:"AOA muy bajo en grasa",s:"AOA muy bajo",c:"--c-a",k:40,p:7,l:1,h:0},
    AB:{n:"AOA bajo en grasa",s:"AOA bajo",c:"--c-a",k:55,p:7,l:3,h:0},
    L:{n:"Leche descremada",s:"Leche",c:"--c-l",k:95,p:9,l:2,h:12},
    G:{n:"Aceites sin proteína",s:"Grasa",c:"--c-g",k:45,p:0,l:5,h:0},
    GP:{n:"Aceites con proteína",s:"Grasa c/proteína",c:"--c-g",k:70,p:3,l:5,h:3},
    AZ:{n:"Azúcares sin grasa",s:"Azúcar",c:"--c-az",k:40,p:0,l:0,h:10}
  };
  var DS=[["V",4],["F",5],["C",17],["LG",2],["MB",5],["AB",3],["L",2],["G",6],["GP",3],["AZ",2]];
  var T={
    des:{n:"Desayuno",eq:[["L",2],["F",2],["C",2],["GP",2],["AZ",1]],kcal:630,p:28},
    col:{n:"Colación",eq:[["CG",2],["MB",2],["LG",1],["F",1]],kcal:490,p:26},
    com:{n:"Comida",eq:[["C",6],["AB",3],["LG",1],["V",2],["G",2]],kcal:845,p:45},
    pre:{n:"Pre-entreno",eq:[["F",2],["C",2],["GP",1],["AZ",1]],kcal:370,p:7},
    cen:{n:"Cena",eq:[["C",5],["MB",3],["V",2],["G",2]],kcal:610,p:35}
  };
  var ORDER=["des","col","com","pre","cen"];
  ORDER.forEach(function(k){var t=T[k];t.l=0;t.h=0;t.eq.forEach(function(e){t.l+=G[e[0]].l*e[1];t.h+=G[e[0]].h*e[1];});});
  function mac(t){return t.kcal+' kcal · '+t.p+' g P · '+t.h+' g HC · '+t.l+' g L';}

  /* opciones que no cambian entre menús */
  var DES_B={t:"Sin licuadora",d:"2 rebanadas de pan integral con 4 cditas de crema de cacahuate, 1 plátano en rodajas y 2 cditas de miel, más 2 tazas de leche (o 2 cajitas de 250 ml)."};
  var COL_B={t:"Tacos de atún para llevar",d:"2 tortillas de harina chicas con ½ lata de atún en agua (≈ 60 g), ½ taza de frijoles untados y salsa, más ½ plátano."};
  var PRE=[{t:"Sándwich de plátano y cacahuate",d:"2 rebanadas de pan integral, 2 cditas de crema de cacahuate, 1 plátano en rodajas y 2 cditas de miel."},
           {t:"Versión para llevar",d:"1 plátano, 14 cacahuates y 1 bolillo sin migajón con 2 cditas de mermelada."}];
  var DOM={gym:"Descanso · día de cocinar",
    com:{t:"Comida familiar",d:"Una palma grande de carne o pollo, 1½ tazas de arroz (o 2 papas), 2 tortillas, frijoles y verduras cocidas. Pide sin aguacate."},
    cen:{t:"Porción de reserva o lo que sobre",d:"Una porción de reserva del congelador, o 75 g de pollo con 1 taza de arroz, 1 tortilla y verduras."}};
  var WED_BASE="Pasa al refri lo que se come el jueves. Cocina 1½ tazas de arroz crudo para jueves a sábado (o usa el congelado) y ";

  /* ---------- los 4 menús ---------- */
  var MENUS=[
  {n:"Chili y caldo",short:"Chili con carne, caldo de pollo, pollo deshebrado",
   des:{t:"Licuado de plátano y cacahuate",d:"2 tazas de leche descremada o deslactosada light, 1 plátano, 40 g de avena (4 cdas copeteadas), 4 cditas de crema de cacahuate (20 g) y 2 cditas de miel. Licúa y llévatelo en termo si vas tarde."},
   col:{t:"Enfrijoladas con queso panela",d:"2 tortillas de maíz pasadas por el comal con 2 cditas de aceite, ½ taza de frijoles licuados con un poco de su caldo, 80 g de queso panela en tiras y ½ plátano o 1 manzana. Rellena las tortillas de queso y báñalas con el frijol. Calienta de 1 a 2 min en el microondas.",tip:"Mismas porciones que el burrito: las 2 tortillas de maíz con aceite equivalen a la tortilla de harina grande, y el panela sustituye al pollo como origen animal (80 g = 2 AOA de bajo aporte de grasa, unos 4 g más de grasa en total). Sin refri, cómelas antes de 4 horas."},
   days:{
    lun:{com:{t:"Caldo de pollo con frijoles de la olla",d:"1 plato hondo: 1 pierna con muslo sin piel (≈ 90 g de carne), 1 papa y 1 taza de zanahoria, calabacita y chayote. Aparte ½ taza de frijoles de la olla, ½ taza de arroz y 2 tortillas."},
         cen:{t:"Tacos de pollo deshebrado",d:"75 g de pollo en 5 tortillas de maíz, 1 taza de calabacita y cebolla salteadas en 2 cditas de aceite, salsa roja."}},
    mar:{com:{t:"Chili con carne con arroz",d:"1½ tazas de chili (≈ 90 g de res, ½ taza de frijol, jitomate, pimiento y cebolla), 1 taza de arroz y 2 tortillas. Aguanta bien en el tupper."},
         cen:{t:"Pollo con papas de air fryer",d:"75 g de pollo deshebrado, 2 papas en gajos ya cocinadas, 1 tortilla y 1 taza de verduras congeladas con 2 cditas de aceite."}},
    mie:{com:{t:"Caldo de pollo con frijoles de la olla",d:"La segunda porción del domingo: caldo con pierna, papa y verduras. Aparte ½ taza de frijoles, ½ taza de arroz y 2 tortillas."},
         cen:{t:"Croquetas de atún con papa y mozzarella",d:"2 papas cocidas y machacadas, ⅔ de lata de atún escurrido (≈ 90 g), 30 g de queso mozzarella rallado, cebolla picada, sal y pimienta, 1 cdita de aceite, 1 tortilla y 1 taza de verduras cocidas. Mezcla, forma 4–5 croquetas y dóralas en el sartén o en la air fryer (200 °C, 12 min).",tip:"Mismos equivalentes que antes: el mozzarella cuenta como 1 AOA y trae su propia grasa, por eso solo va 1 cdita de aceite. La papa amarra la croqueta sin necesidad de huevo."}},
    jue:{com:{t:"Papas rellenas de chili",d:"2 papas cocidas, 1½ tazas de chili y 2 tortillas. Abre las papas y ponles el chili encima. Llévalo en termo de comida si puedes."},
         cen:{t:"Bowl de pollo y arroz",d:"1 taza de arroz, 75 g de pollo deshebrado, 1 taza de verduras congeladas salteadas en 2 cditas de aceite, salsa y 1 tortilla."}},
    vie:{com:{t:"Arroz con pollo a la sartén",d:"90 g de pechuga cruda en cubos, 1½ tazas de arroz ya cocido, 1 taza de verduras congeladas, 2 cditas de aceite y salsa de soya. Al lado ½ taza de frijoles. 15 minutos."},
         cen:{t:"Croquetas de atún con papa y mozzarella",d:"2 papas cocidas y machacadas, ⅔ de lata de atún escurrido (≈ 90 g), 30 g de queso mozzarella rallado, cebolla picada, sal y pimienta, 1 cdita de aceite, 1 tortilla y 1 taza de verduras cocidas. Mezcla, forma 4–5 croquetas y dóralas en el sartén o en la air fryer (200 °C, 12 min).",tip:"Mismos equivalentes que antes: el mozzarella cuenta como 1 AOA y trae su propia grasa, por eso solo va 1 cdita de aceite. La papa amarra la croqueta sin necesidad de huevo."}},
    sab:{com:{t:"Chili con carne con arroz",d:"La porción congelada del domingo: 1½ tazas de chili, 1 taza de arroz y 2 tortillas."},
         cen:{t:"Lomo de cerdo a la plancha",d:"90 g de lomo crudo (o pechuga) a la plancha, 2 papas, 1 tortilla y 1 taza de verduras salteadas en 2 cditas de aceite."}}},
   steps:[
    ["0:00","Frijoles a la olla exprés.","750 g de frijol seco lavado, 3 L de agua, ½ cebolla, 2 ajos y sal. 40–45 min desde que suena, sin remojar. Si no quieres, compra 6 bolsas de frijoles cocidos."],
    ["0:05","Pollo para deshebrar.","400 g de pechuga en agua con cebolla, ajo, laurel y sal. 25 min a hervor suave. Guarda el caldo."],
    ["0:10","Caldo de pollo.","En la olla grande: 4 piernas con muslo sin piel, 2 zanahorias, 2 calabacitas, 1 chayote, 4 papas en trozos, 1 chipotle de lata, ajo, cebolla y sal. 40 min."],
    ["0:15","Arroz.","2 tazas de arroz crudo (≈ 6 tazas cocidas) con 4 tazas de agua o caldo y 2 cditas de aceite. 20 min tapado y 5 de reposo."],
    ["0:25","Chili con carne.","1 cda de aceite, 1 cebolla, 2 pimientos y 3 ajos picados. Agrega 500 g de res molida 90/10 y dora 8 min. Añade 1 lata de jitomate triturado (800 g), 2 cdas de chile en polvo o 2 guajillos licuados, 1 cdita de comino, orégano, sal y 2½ tazas de los frijoles. 25 min a fuego bajo. Salen 5 porciones de 1½ tazas."],
    ["0:40","Papas.","2 papas en gajos con 1 cdita de aceite, sal y paprika para el martes. Air fryer 200 °C 22 min u horno 220 °C 35 min."],
    ["0:55","Deshebra el pollo y aparta los frijoles de las enfrijoladas.","Licúa 3 tazas de frijoles con un poco de su caldo y guárdalos en 6 porciones de ½ taza. Corta el panela en 6 porciones de 80 g."],
    ["1:15","Porciona.","Pesa una vez con báscula para aprender el tamaño a ojo. Enfría el arroz extendido en un refractario y refrigéralo antes de 1 hora."],
    ["1:30","Listo.","Lava la olla exprés y ya."]],
   store:[["Chili con carne · 5 porciones","1 (martes)","4 (jueves, sábado y 2 de reserva)"],
          ["Caldo de pollo · 4 porciones","2 (lunes y miércoles)","2 de reserva"],
          ["Pollo deshebrado · ≈ 225 g","150 g (cenas de lunes y martes)","75 g (cena del jueves)"],
          ["Frijoles licuados y panela · 6 porciones","3 (lunes a miércoles)","3 frijoles (pásalos al refri la noche anterior); el panela va en refri"],
          ["Arroz · ≈ 6 tazas","3 tazas","El resto, en bolsas de 1 taza"],
          ["Frijoles","2 tazas","El resto, en bolsas de ½ taza"]],
   wed:"cuece 6 papas en el microondas (8–10 min, picadas con tenedor) para jueves, viernes y sábado.",
   shop:[
    ["Proteína",["Pechuga de pollo sin piel, 500 g","Queso panela, 500 g","Pierna con muslo sin piel, 4 piezas","Res molida 90/10, 500 g","Lomo de cerdo, 100 g (o más pechuga)","Atún en agua, 4 latas (2 de reserva)","Queso mozzarella, 100 g"]],
    ["Cereales y tubérculos",["Arroz, 1 kg","Papa mediana, 2 kg (≈ 12)","Tortilla de maíz, 1.5 kg","Tortillas de harina chicas, 1 paquete","Pan de caja integral, 1 paquete","Avena en hojuela, 300 g"]],
    ["Leguminosas",["Frijol seco, 750 g (o 6 bolsas cocidos)"]],
    ["Leche y fruta",["Leche descremada o deslactosada light, 4 L","Plátanos, 16 (mitad verdes, mitad maduros)","Manzanas, 3","Café (opcional)"]],
    ["Verduras",["Zanahoria, 4","Calabacita, 4","Chayote, 1","Cebolla, 3","Jitomate, 4","Jitomate triturado, 1 lata de 800 g","Pimiento, 2","Ejotes, 250 g","Verduras mixtas congeladas, 2 bolsas","Ajo, limones, cilantro"]],
    ["Grasas, azúcares y sazón",["Crema de cacahuate natural, 1 frasco","Cacahuates naturales, 1 bolsa","Aceite de canola u oliva","Miel o mermelada","Chile en polvo o guajillo, comino, orégano, paprika","Chipotle en lata, salsa de soya, salsa roja sin aguacate"]]]},

  {n:"Tinga y picadillo",short:"Tinga de pollo, picadillo de res con papa, arroz rojo, frijoles de la olla",
   des:{t:"Licuado de plátano, cocoa y canela",d:"2 tazas de leche descremada, 1 plátano, 40 g de avena, 4 cditas de crema de cacahuate, 2 cditas de miel, 1 cda de cocoa sin azúcar y canela al gusto."},
   col:{t:"Burrito de tinga y frijol",d:"1 burrito ya hecho (tortilla de harina grande, 50 g de tinga escurrida, ½ taza de frijoles machacados) y ½ plátano o 1 manzana.",tip:"Escurre bien la tinga al armarlo para que la tortilla no se moje."},
   days:{
    lun:{com:{t:"Picadillo de res con papa",d:"1½ tazas de picadillo (≈ 90 g de res, 1 papa, zanahoria y calabacita), ½ taza de arroz rojo, ½ taza de frijoles de la olla y 2 tortillas."},
         cen:{t:"Tacos de tinga",d:"75 g de tinga de pollo en 5 tortillas de maíz. La cebolla y el jitomate de la tinga cuentan como verdura; 2 cditas de aceite para calentar las tortillas."}},
    mar:{com:{t:"Arroz rojo con tinga y frijoles",d:"1 taza de arroz rojo, 90 g de tinga, ½ taza de frijoles y 2 tortillas. Seco y fácil de llevar."},
         cen:{t:"Papas con tinga",d:"2 papas en gajos ya cocinadas, 75 g de tinga, 1 tortilla y 1 taza de verduras congeladas con 2 cditas de aceite."}},
    mie:{com:{t:"Picadillo de res con papa",d:"La segunda porción: picadillo, ½ taza de arroz rojo, ½ taza de frijoles y 2 tortillas."},
         cen:{t:"Croquetas de atún con papa y mozzarella",d:"2 papas cocidas y machacadas, ⅔ de lata de atún escurrido (≈ 90 g), 30 g de queso mozzarella rallado, cebolla picada, sal y pimienta, 1 cdita de aceite, 1 tortilla y 1 taza de verduras cocidas. Mezcla, forma 4–5 croquetas y dóralas en el sartén o en la air fryer (200 °C, 12 min).",tip:"Mismos equivalentes que antes: el mozzarella cuenta como 1 AOA y trae su propia grasa, por eso solo va 1 cdita de aceite. La papa amarra la croqueta sin necesidad de huevo."}},
    jue:{com:{t:"Bowl de tinga",d:"1 taza de arroz rojo, 90 g de tinga, ½ taza de frijoles, 2 tortillas y salsa."},
         cen:{t:"Sopa de fideo con pollo",d:"1 taza de fideo cocido en caldo de jitomate (15 min), 75 g de tinga o pollo, 1 taza de calabacita y zanahoria, 2 cditas de aceite y 3 tortillas."}},
    vie:{com:{t:"Bistec a la mexicana",d:"90 g de bistec de res guisado con jitomate, cebolla y chile en 2 cditas de aceite, 1 taza de arroz, ½ taza de frijoles y 2 tortillas. 15 minutos."},
         cen:{t:"Croquetas de atún con papa y mozzarella",d:"2 papas cocidas y machacadas, ⅔ de lata de atún escurrido (≈ 90 g), 30 g de queso mozzarella rallado, cebolla picada, sal y pimienta, 1 cdita de aceite, 1 tortilla y 1 taza de verduras cocidas. Mezcla, forma 4–5 croquetas y dóralas en el sartén o en la air fryer (200 °C, 12 min).",tip:"Mismos equivalentes que antes: el mozzarella cuenta como 1 AOA y trae su propia grasa, por eso solo va 1 cdita de aceite. La papa amarra la croqueta sin necesidad de huevo."}},
    sab:{com:{t:"Picadillo de res con papa",d:"La porción congelada: picadillo, ½ taza de arroz, ½ taza de frijoles y 2 tortillas."},
         cen:{t:"Pollo a la plancha con papas",d:"90 g de pechuga cruda a la plancha, 2 papas, 1 tortilla y 1 taza de verduras salteadas en 2 cditas de aceite."}}},
   steps:[
    ["0:00","Frijoles de la olla.","500 g de frijol seco en olla exprés con 2 L de agua, ½ cebolla, ajo y sal. 40–45 min."],
    ["0:05","Pollo para la tinga.","1 kg de pechuga en agua con cebolla, ajo y sal. 25 min. Guarda 4 tazas del caldo para el arroz."],
    ["0:10","Picadillo.","1 cda de aceite, cebolla y ajo; dora 500 g de res molida 90/10 por 8 min. Agrega 3 papas y 3 zanahorias en cubos chicos, 2 calabacitas, 2 jitomates licuados, comino y sal. 20 min tapado. Salen 5 porciones."],
    ["0:30","Arroz rojo.","Licúa 2 jitomates, ¼ de cebolla y 1 ajo con las 4 tazas de caldo. Sofríe 2 tazas de arroz en 1 cda de aceite por 3 min, agrega lo licuado y cocina 20 min tapado."],
    ["0:35","Tinga.","Acitrona 2 cebollas en rajas en 1 cda de aceite. Licúa 4 jitomates con 2 chipotles de lata y agrégalos; 10 min. Deshebra el pollo y mézclalo."],
    ["0:45","Papas.","2 papas en gajos con 1 cdita de aceite para el martes. Air fryer 200 °C 22 min."],
    ["0:55","Arma 6 burritos.","Tortilla de harina grande, ½ taza de frijoles machacados y 50 g de tinga escurrida. Envuelve en aluminio y congela."],
    ["1:15","Porciona y enfría.","Arroz extendido en refractario y al refri antes de 1 hora."],
    ["1:30","Listo.",""]],
   store:[["Picadillo · 5 porciones","2 (lunes y miércoles)","3 (sábado y 2 de reserva)"],
          ["Tinga · ≈ 400 g libres","Cena del lunes, comida y cena del martes","Comida y cena del jueves"],
          ["Burritos de tinga · 6","Pasa uno al refri cada noche","6"],
          ["Arroz rojo · ≈ 6 tazas","3 tazas","El resto, en bolsas de 1 taza"],
          ["Frijoles de la olla","3 tazas","El resto, en bolsas de ½ taza"]],
   wed:"cuece 2 papas en el microondas para el sábado. El jueves en la noche cuece el fideo (15 min).",
   shop:[
    ["Proteína",["Pechuga de pollo sin piel, 1.1 kg","Res molida 90/10, 500 g","Bistec de res, 100 g","Atún en agua, 4 latas (2 de reserva)","Queso mozzarella, 100 g"]],
    ["Cereales y tubérculos",["Arroz, 1 kg","Papa mediana, 2 kg (incluye las de las croquetas)","Tortilla de maíz, 1 kg","Tortillas de harina grandes, 1 paquete","Tortillas de harina chicas, 1 paquete","Pan de caja integral, 1 paquete","Avena en hojuela, 300 g","Fideo, 1 paquete"]],
    ["Leguminosas",["Frijol seco, 500 g (o 4 bolsas cocidos)"]],
    ["Leche y fruta",["Leche descremada o deslactosada light, 4 L","Plátanos, 16","Manzanas, 3","Cocoa sin azúcar y canela","Café (opcional)"]],
    ["Verduras",["Jitomate, 12","Cebolla, 5","Zanahoria, 5","Calabacita, 5","Verduras mixtas congeladas, 2 bolsas","Ajo, chiles, limones"]],
    ["Grasas, azúcares y sazón",["Crema de cacahuate natural (si se acabó)","Cacahuates naturales","Aceite de canola u oliva","Miel o mermelada","Chipotle en lata, comino, salsa roja sin aguacate"]]]},

  {n:"Albóndigas y salsa verde",short:"Albóndigas en chipotle, pollo en salsa verde, lentejas, arroz blanco",
   des:{t:"Licuado de mango y plátano",d:"2 tazas de leche descremada, ½ plátano, ½ mango, 40 g de avena, 4 cditas de crema de cacahuate y 2 cditas de miel. Si no hay mango, 1 plátano entero."},
   col:{t:"Burrito de pollo en salsa verde",d:"1 burrito ya hecho (tortilla de harina grande, 50 g de pollo en salsa verde bien escurrido, ½ taza de frijoles refritos) y ½ plátano o 1 manzana.",tip:"Salsa verde de tomate verde, sin aguacate."},
   days:{
    lun:{com:{t:"Albóndigas en chipotle",d:"4 albóndigas (≈ 90 g de res) en su salsa con zanahoria y calabacita, 1 taza de arroz, ½ taza de lentejas y 2 tortillas."},
         cen:{t:"Pollo en salsa verde con papas",d:"75 g de pollo en salsa verde, 2 papas en gajos con 2 cditas de aceite y 1 tortilla. La salsa de tomate verde cuenta como verdura."}},
    mar:{com:{t:"Pollo en salsa verde con arroz",d:"90 g de pollo en salsa verde, 1 taza de arroz, ½ taza de lentejas y 2 tortillas."},
         cen:{t:"Croquetas de atún con papa y mozzarella",d:"2 papas cocidas y machacadas, ⅔ de lata de atún escurrido (≈ 90 g), 30 g de queso mozzarella rallado, cebolla picada, sal y pimienta, 1 cdita de aceite, 1 tortilla y 1 taza de verduras cocidas. Mezcla, forma 4–5 croquetas y dóralas en el sartén o en la air fryer (200 °C, 12 min).",tip:"Mismos equivalentes que antes: el mozzarella cuenta como 1 AOA y trae su propia grasa, por eso solo va 1 cdita de aceite. La papa amarra la croqueta sin necesidad de huevo."}},
    mie:{com:{t:"Albóndigas en chipotle",d:"La segunda porción: 4 albóndigas en salsa, 1 taza de arroz, ½ taza de lentejas y 2 tortillas."},
         cen:{t:"Tacos de pollo en salsa verde",d:"75 g de pollo escurrido en 5 tortillas con cebolla y cilantro, y 2 cditas de aceite."}},
    jue:{com:{t:"Pollo en salsa verde con papas",d:"90 g de pollo en salsa verde, 2 papas, 2 tortillas y ½ taza de lentejas."},
         cen:{t:"Croquetas de atún con papa y mozzarella",d:"2 papas cocidas y machacadas, ⅔ de lata de atún escurrido (≈ 90 g), 30 g de queso mozzarella rallado, cebolla picada, sal y pimienta, 1 cdita de aceite, 1 tortilla y 1 taza de verduras cocidas. Mezcla, forma 4–5 croquetas y dóralas en el sartén o en la air fryer (200 °C, 12 min).",tip:"Mismos equivalentes que antes: el mozzarella cuenta como 1 AOA y trae su propia grasa, por eso solo va 1 cdita de aceite. La papa amarra la croqueta sin necesidad de huevo."}},
    vie:{com:{t:"Fajitas de pollo",d:"90 g de pechuga en tiras con pimiento y cebolla salteados en 2 cditas de aceite, 1 taza de arroz, ½ taza de lentejas o frijoles y 2 tortillas. 15 minutos."},
         cen:{t:"Albóndigas en chipotle",d:"La porción congelada: 4 albóndigas en salsa con 1 taza de arroz y 1 tortilla."}},
    sab:{com:{t:"Bistec asado con nopales",d:"90 g de bistec de res asado con cebollitas y nopales asados, 1 taza de arroz, ½ taza de lentejas o frijoles y 2 tortillas. Con salsa roja."},
         cen:{t:"Pollo en salsa verde con papas",d:"La porción congelada: 75 g de pollo, 2 papas y 1 tortilla."}}},
   steps:[
    ["0:00","Lentejas.","500 g de lentejas lavadas con 1.5 L de agua, ajo, ¼ de cebolla, 1 jitomate y sal. 25 min en olla normal, sin remojar. Salen ≈ 6 tazas."],
    ["0:05","Salsa verde.","Hierve 1 kg de tomate verde, 2–3 serranos y ½ cebolla por 10 min. Licúa con ajo, cilantro y sal."],
    ["0:10","Arroz blanco.","2 tazas de arroz crudo con 4 tazas de agua y 2 cditas de aceite. 20 min tapado y 5 de reposo."],
    ["0:15","Albóndigas.","Mezcla 500 g de res molida 90/10 con 3 cdas de avena, ajo, comino y sal (o 1 huevo: va mezclado en toda la carne). Haz 20 bolitas. Licúa 4 jitomates con 2 chipotles, hiérvelo con 1 zanahoria y 1 calabacita picadas y cuece ahí las albóndigas 25 min. Salen 5 porciones de 4."],
    ["0:30","Pollo en salsa verde.","Dora 1 kg de pechuga en cubos en 1 cda de aceite, agrega la salsa verde y cocina 15 min."],
    ["0:45","Papas.","2 papas en gajos con 1 cdita de aceite para el lunes. Air fryer 200 °C 22 min."],
    ["0:55","Arma 6 burritos.","Tortilla de harina grande, ½ taza de frijoles refritos de bolsa y 50 g de pollo en salsa verde bien escurrido. Aluminio y al congelador."],
    ["1:15","Porciona y enfría.","Arroz extendido y al refri antes de 1 hora."],
    ["1:30","Listo.",""]],
   store:[["Albóndigas · 5 porciones","2 (lunes y miércoles)","3 (cena del viernes y 2 de reserva)"],
          ["Pollo en salsa verde · ≈ 400 g libres","Cena del lunes, comida del martes, cena del miércoles","Comida del jueves, cena del sábado"],
          ["Burritos · 6","Pasa uno al refri cada noche","6"],
          ["Lentejas · ≈ 6 tazas","3 tazas","El resto, en bolsas de ½ taza"],
          ["Arroz · ≈ 6 tazas","3 tazas","El resto, en bolsas de 1 taza"]],
   wed:"cuece 4 papas en el microondas para el jueves y el sábado.",
   shop:[
    ["Proteína",["Pechuga de pollo sin piel, 1.1 kg","Res molida 90/10, 500 g","Bistec de res, 100 g","Atún en agua, 4 latas (2 de reserva)","Queso mozzarella, 100 g"]],
    ["Cereales y tubérculos",["Arroz, 1 kg","Papa mediana, 2 kg (incluye las de las croquetas)","Tortilla de maíz, 1 kg","Tortillas de harina grandes, 1 paquete","Tortillas de harina chicas, 1 paquete","Pan de caja integral, 1 paquete","Avena en hojuela, 350 g (incluye la de las albóndigas)"]],
    ["Leguminosas",["Lentejas, 500 g","Frijoles refritos, 1 bolsa (para los burritos)"]],
    ["Leche y fruta",["Leche descremada o deslactosada light, 4 L","Plátanos, 12","Mangos, 4","Manzanas, 3","Café (opcional)"]],
    ["Verduras",["Tomate verde, 1 kg","Chile serrano, 4","Cilantro, 1 manojo","Jitomate, 8","Cebolla, 4","Zanahoria, 2","Calabacita, 2","Pimiento, 2","Nopales, 3 piezas","Cebollitas cambray, 1 manojo","Verduras mixtas congeladas, 1 bolsa"]],
    ["Grasas, azúcares y sazón",["Crema de cacahuate natural (si se acabó)","Cacahuates naturales","Aceite de canola u oliva","Miel o mermelada","Chipotle en lata, comino, salsa roja sin aguacate"]]]},

  {n:"Caldo de res y pollo al horno",short:"Caldo de res, pollo al horno, arroz verde, frijoles charros",
   des:{t:"Frappé de café con plátano",d:"2 tazas de leche descremada fría, 1 shot de café o 1 cdita de café soluble, 1 plátano congelado, 40 g de avena, 4 cditas de crema de cacahuate y 2 cditas de miel. Desayuno y café en uno."},
   col:{t:"Burrito de pollo al horno y charros",d:"1 burrito ya hecho (tortilla de harina grande, 50 g de pollo al horno picado, ½ taza de frijoles charros escurridos y machacados) y ½ plátano o 1 manzana."},
   days:{
    lun:{com:{t:"Caldo de res",d:"1 plato hondo: ≈ 90 g de res magra, 1 papa, zanahoria, calabacita, chayote y ejote. Aparte ½ taza de arroz verde, ½ taza de frijoles charros y 2 tortillas."},
         cen:{t:"Pollo al horno con papas",d:"75 g de pollo al horno, 2 papas en gajos, 1 tortilla y 1 taza de verduras congeladas con 2 cditas de aceite."}},
    mar:{com:{t:"Arroz verde con pollo al horno",d:"1 taza de arroz verde, 90 g de pollo al horno, ½ taza de frijoles charros, 1 taza de calabacitas y 2 tortillas."},
         cen:{t:"Tacos de pollo al horno",d:"75 g de pollo picado en 5 tortillas con cebolla, cilantro y salsa roja, más 1 taza de verduras salteadas en 2 cditas de aceite."}},
    mie:{com:{t:"Caldo de res",d:"La segunda porción: caldo con res, papa y verduras, ½ taza de arroz verde, ½ taza de charros y 2 tortillas."},
         cen:{t:"Croquetas de atún con papa y mozzarella",d:"2 papas cocidas y machacadas, ⅔ de lata de atún escurrido (≈ 90 g), 30 g de queso mozzarella rallado, cebolla picada, sal y pimienta, 1 cdita de aceite, 1 tortilla y 1 taza de verduras cocidas. Mezcla, forma 4–5 croquetas y dóralas en el sartén o en la air fryer (200 °C, 12 min).",tip:"Mismos equivalentes que antes: el mozzarella cuenta como 1 AOA y trae su propia grasa, por eso solo va 1 cdita de aceite. La papa amarra la croqueta sin necesidad de huevo."}},
    jue:{com:{t:"Pollo al horno con papas y charros",d:"90 g de pollo al horno, 2 papas, 2 tortillas, ½ taza de frijoles charros y 1 taza de verduras."},
         cen:{t:"Bowl de arroz verde y pollo",d:"1 taza de arroz verde, 75 g de pollo, 1 taza de verduras salteadas en 2 cditas de aceite y 1 tortilla."}},
    vie:{com:{t:"Pescado empapelado",d:"120 g de filete de tilapia crudo, jitomate, cebolla y chile, 2 cditas de aceite, 1 taza de arroz, ½ taza de charros y 2 tortillas. Envuelve el pescado con la verdura y limón en papel aluminio y cocínalo 15 min en el horno o en un sartén tapado."},
         cen:{t:"Caldo de res",d:"La porción congelada: caldo con res, papa y verduras, y 3 tortillas."}},
    sab:{com:{t:"Bistec en salsa roja",d:"90 g de bistec guisado en salsa de jitomate y chile, 1 taza de arroz, ½ taza de frijoles charros y 2 tortillas."},
         cen:{t:"Tacos de pollo al horno",d:"La porción congelada: 75 g de pollo en 5 tortillas con verduras salteadas en 2 cditas de aceite."}}},
   steps:[
    ["0:00","Caldo de res a la olla exprés.","400 g de pulpa o chambarete magro en cubos, 2.5 L de agua, cebolla, ajo y sal. 35 min desde que suena. Destapa, agrega 4 papas, 2 zanahorias, 2 calabacitas, 1 chayote y 1 taza de ejotes, y cocina 12 min sin presión. Salen 4 porciones."],
    ["0:05","Pollo al horno.","1.2 kg de pechuga con 1 cda de aceite, ajo en polvo, paprika, comino, limón y sal. Horno 200 °C 25 min o air fryer 180 °C 18 min. Rebánalo ya frío."],
    ["0:10","Arroz verde.","Licúa 1 chile poblano asado y sin semillas (o 1 manojo de cilantro) con ajo, cebolla y 4 tazas de agua. Sofríe 2 tazas de arroz en 1 cda de aceite, agrega lo licuado y cocina 20 min tapado."],
    ["0:20","Frijoles charros.","3 bolsas de frijoles enteros cocidos con 2 jitomates, 1 cebolla, 2 serranos y cilantro picados. 15 min, sin tocino ni chorizo."],
    ["0:35","Papas.","2 papas en gajos con 1 cdita de aceite, junto al pollo en el horno, para el lunes."],
    ["0:55","Arma 6 burritos.","Tortilla de harina grande, ½ taza de charros escurridos y machacados y 50 g de pollo picado. Aluminio y al congelador."],
    ["1:15","Porciona y enfría.","Arroz extendido y al refri antes de 1 hora."],
    ["1:30","Listo.",""]],
   store:[["Caldo de res · 4 porciones","2 (lunes y miércoles)","2 (cena del viernes y 1 de reserva)"],
          ["Pollo al horno · ≈ 480 g libres","Cena del lunes, comida y cena del martes","Comida y cena del jueves, cena del sábado"],
          ["Burritos · 6","Pasa uno al refri cada noche","6"],
          ["Frijoles charros","3 tazas","El resto, en bolsas de ½ taza"],
          ["Arroz verde · ≈ 6 tazas","3 tazas","El resto, en bolsas de 1 taza"]],
   wed:"cuece 2 papas en el microondas para el jueves.",
   shop:[
    ["Proteína",["Pechuga de pollo sin piel, 1.2 kg","Pulpa o chambarete de res magro, 400 g","Bistec de res, 100 g","Filete de tilapia, 1 (≈ 120 g)","Atún en agua, 3 latas (2 de reserva)","Queso mozzarella, 50 g"]],
    ["Cereales y tubérculos",["Arroz, 1 kg","Papa mediana, 2 kg (incluye las de las croquetas)","Tortilla de maíz, 1 kg","Tortillas de harina grandes, 1 paquete","Tortillas de harina chicas, 1 paquete","Pan de caja integral, 1 paquete","Avena en hojuela, 300 g"]],
    ["Leguminosas",["Frijoles enteros cocidos, 3 bolsas"]],
    ["Leche y fruta",["Leche descremada o deslactosada light, 4 L","Plátanos, 16 (congela 7 pelados para el frappé)","Manzanas, 3","Café (opcional)"]],
    ["Verduras",["Chile poblano, 1 (o cilantro, 2 manojos)","Zanahoria, 3","Calabacita, 4","Chayote, 1","Ejotes, 250 g","Jitomate, 8","Cebolla, 4","Chile serrano, 3","Limones","Verduras mixtas congeladas, 2 bolsas"]],
    ["Grasas, azúcares y sazón",["Crema de cacahuate natural (si se acabó)","Cacahuates naturales","Aceite de canola u oliva","Miel o mermelada","Paprika, ajo en polvo, comino","Papel aluminio, salsa roja sin aguacate"]]]}
  ];

  /* horas, notas y nombres de cada comida por tipo de día: viven en el perfil (PF.H1) */
  var HRS=PF.H1.HRS;
  var HNOTE=PF.H1.HNOTE;
  var HNAME=PF.H1.HNAME;
  var DAYS=[
    {k:"dom",s:"Dom",n:"Domingo",gym:"Descanso · día de cocinar",h:"D",cl:PF.DCL[0]},
    {k:"lun",s:"Lun",n:"Lunes",gym:"Gym: Empuje",h:"LM",cl:PF.DCL[1]},
    {k:"mar",s:"Mar",n:"Martes",gym:"Gym: Pull day",h:"MJ",cl:PF.DCL[2]},
    {k:"mie",s:"Mié",n:"Miércoles",gym:"Gym: Pierna A",h:"LM",cl:PF.DCL[1]},
    {k:"jue",s:"Jue",n:"Jueves",gym:"Gym: Brazos",h:"MJ",cl:PF.DCL[2]},
    {k:"vie",s:"Vie",n:"Viernes",gym:"Gym: Torso",h:"V",cl:PF.DCL[5]},
    {k:"sab",s:"Sáb",n:"Sábado",gym:"Gym: Pierna B",h:"S",cl:PF.DCL[6]}
  ];

  /* rotación: la semana del lunes 2 de nov de 2026 es el Menú 1; el domingo ya cuenta como la semana siguiente (día de batch) */
  function weekMenu(d){var base=new Date(2026,10,2);var x=new Date(d.getFullYear(),d.getMonth(),d.getDate());var diff=Math.round((x-base)/864e5);if(x.getDay()===0)diff+=1;var w=Math.floor(diff/7);return ((w%4)+4)%4;}
  var X=[
    ["C",[["Arroz cocido","¼ taza"],["Papa cocida","½ pieza mediana (≈ 85 g)"],["Tortilla de maíz","1 pieza"],["Pan de caja integral","1 rebanada"],["Avena en hojuela","20 g (2 cdas copeteadas)"],["Pasta o fideo cocido","½ taza"],["Bolillo sin migajón","½ pieza"]]],
    ["CG",[["Tortilla de harina chica","1 pieza (≈ 30 g)"],["Tortilla de harina grande","= 2 equivalentes"]]],
    ["LG",[["Frijoles cocidos o charros","½ taza"],["Lentejas cocidas","½ taza"]]],
    ["MB",[["Pechuga de pollo","30 g crudo ≈ 25 g cocido"],["Atún en agua escurrido","30–40 g (≈ ⅓ de lata)"],["Pescado blanco (tilapia)","40 g crudo"],["Proteína en polvo (Isopure)","1 scoop (25 g de proteína) ≈ 3½ eq"]]],
    ["AB",[["Res molida 90/10","30 g crudo"],["Bistec, pulpa o chambarete magro","30 g crudo"],["Lomo de cerdo","30 g crudo"],["Pierna o muslo sin piel","30 g de carne cruda"]]],
    ["L",[["Leche descremada o deslactosada light","1 taza (240 ml)"],["Yogur griego natural sin azúcar","½ taza (da más proteína)"]]],
    ["F",[["Plátano","½ pieza"],["Manzana","1 pieza"],["Mango","½ pieza"],["Papaya picada","1 taza"]]],
    ["V",[["Zanahoria, calabacita, chayote, ejote, nopal","½ taza cocida"],["Jitomate o tomate verde","1 pieza / ½ taza en salsa"],["Verduras mixtas congeladas","½ taza"],["Chile, cilantro, limón, cebolla en salsa","libres"]]],
    ["G",[["Aceite (canola, oliva, maíz)","1 cdita"]]],
    ["GP",[["Crema de cacahuate","2 cditas (≈ 10 g)"],["Cacahuates naturales","14 piezas"],["Almendras","10 piezas"]]],
    ["AZ",[["Miel","2 cditas"],["Mermelada","2 cditas"],["Azúcar","2 cditas"]]]
  ];

  /* plan 1 (SMAE, 5 comidas, 4 menús): se queda para los días antes del 13 dic 2026 */
  var N1={id:1,T:T,ORDER:ORDER,MENUS:MENUS,DES_B:DES_B,COL_B:COL_B,PRE:PRE,DOM:DOM,HRS:HRS,HNOTE:HNOTE,HNAME:HNAME,WED_BASE:WED_BASE,
    weekMenu:weekMenu,bat:true,lab:function(i){return String(i+1);},batchMin:90,wedT:"Cocinar para el jueves",wedMin:20,wedH:"21:30"};

  /* ---------- plan 2 (aprobado por Marcos el 10 dic 2026): 4 comidas, 2 menús, sin colación ----------
     Hecho con lo que sí le gusta. Sin huevo, aguacate, camote, garbanzo, lechuga ni pollo solo (siempre guisado).
     Frijol o lenteja: máximo ½ taza al día. El scoop de Isopure (25 g P) va dentro del licuado: ya no es un extra.
     Recalculado el 11 dic 2026 (pedido por Marcos): el scoop cuenta dentro de la meta diaria, no encima.
     Para no pasarse de proteína se bajó carne y queso en comida y cena y se subió arroz, pasta o papa.
     k y p de cada platillo = kcal y g de proteína calculados con porciones en gramos (USDA; leche con SMAE). */
  /* Auditoría del 13 dic 2026 (pedida por Marcos: "lo real de las porciones"): todo recalculado en peso crudo/seco.
     Arroz y pasta salen del batch (crudo ÷ porciones), no de tazas: 1 taza de arroz cocido ≈ 62 g crudo.
     Tortilla de harina chica = tortillina Tía Rosa 25.5 g (confirmado por Marcos). Papa en gramos crudos (él la pesa).
     Yogur griego ≈ 10 g P/100 g (confirmado). Panela, Oaxaca, jamón, pan, tostadas y bollos con etiqueta mexicana.
     Si cambias un platillo, recalcula con gramos y revisa el total de cada menú (des + pre + com + cen). */
  var D2={
    des:{t:"Licuado de plátano, avena y cacahuate con proteína",d:"1 taza de leche descremada o deslactosada light, 150 g de yogur griego natural sin azúcar (≈ ⅔ de taza), 1 plátano, 60 g de avena (6 cdas copeteadas), 30 g de crema de cacahuate (2 cdas), 2 cditas de miel y 1 scoop de Isopure. Licúa y llévatelo en termo si vas tarde.",tip:"El yogur griego (desde el 12 dic 2026) reemplaza una de las 2 tazas de leche: mismas calorías y 7 g más de proteína. Busca uno natural, sin azúcar y descremado o light (en la etiqueta, ≈ 9–10 g de proteína por cada 100 g). Variantes con las mismas cantidades: con 1 cda de cocoa sin azúcar y canela, o con 1 shot de café y el plátano congelado.",k:835,p:66},
    desB:{t:"Sin licuadora",d:"El scoop de Isopure batido en 1 taza de leche dentro del termo, 150 g de yogur griego natural con 1 plátano en rodajas y 3 rebanadas de pan integral con 2 cdas de crema de cacahuate y 2 cditas de miel.",k:790,p:68},
    pre:[{t:"Pan tostado con plátano y cacahuate",d:"2 rebanadas de pan integral tostado (o 3 piezas de pan tostado) con 2 cditas de crema de cacahuate, 1 plátano en rodajas y 2 cditas de miel, con 1 vaso de leche descremada. Si no te cabe la leche, cámbiala por 1 yogur griego natural chico.",k:420,p:19},
         {t:"Versión para llevar",d:"3 piezas de pan tostado con 2 cditas de miel, 1 plátano, 14 cacahuates y 1 yogur griego natural chico (o 1 cajita de leche de 250 ml).",k:430,p:23}],
    fam:{t:"Comida familiar",d:"Sirve tu plato así: una palma de carne o pollo guisado (≈ 55 g ya cocido), 2 tazas de arroz o pasta o 2½ papas grandes, 1 tortilla de maíz, verdura cocida y máximo ½ taza de frijoles. Sin aguacate.",tip:"Si tu cena de hoy ya trae frijol (chili, molletes o enfrijoladas), sírvete la comida sin frijol. Si el guiso trae mucha grasa (chicharrón, chorizo, crema), toma la mitad de esa parte y sirve más arroz.",k:755,p:37},
    chili:{t:"Chili con arroz",d:"1½ tazas de chili (70 g de res molida 90/10 cruda, ½ taza de frijol, jitomate, pimiento y cebolla), 2 tazas de arroz (≈ 125 g crudo) y 1 tortilla de harina chica.",k:905,p:36},
    papasChili:{t:"Papas con chili",d:"500 g de papa cocida (≈ 2 grandes, peso crudo), 1½ tazas de chili y 1 tortilla de harina chica. Abre las papas, ponles el chili encima y caliéntalas 3 min en el microondas.",k:825,p:37},
    bowlTinga:{t:"Bowl de tinga",d:"70 g de pechuga (cruda) hecha tinga, 2¼ tazas de arroz, 1 taza de calabacita y pimiento salteados, 20 g de panela en cubos y 1 tortilla de harina chica. Sin frijol.",k:775,p:34},
    tostTinga:{t:"Tostadas de tinga",d:"5 tostadas horneadas con 60 g de pechuga (cruda) hecha tinga, 20 g de panela desmoronado y salsa. Al lado, 1¼ tazas de arroz. De postre, 1 manzana.",k:750,p:29},
    croq:{t:"Croquetas de atún con papa",d:"60 g de atún escurrido (≈ ⅔ de lata grande) con 500 g de papa (≈ 2 grandes, peso crudo) cocida y machacada, cebolla y pimiento picados, sal y pimienta. 5–6 croquetas en air fryer a 200 °C 12 min con 2 cditas de aceite. Con 1 taza de brócoli y 2 tortillas de harina chicas.",tip:"Sin huevo: la papa las amarra.",k:740,p:33},
    /* 22 dic 2026 (auditoría científica, decidido por Claude con permiso de Marcos): 30 g de pechuga cruda en vez de 2 rebanadas de jamón.
       El jamón es carne procesada (IARC 2015) y este menú se repite 3 o 4 noches. Para revertir: busca "deshebrada" en este archivo. */
    ques:{t:"Quesadillas de pollo y champiñones",d:"6 tortillas de harina chicas (tortillinas, ≈ 25 g c/u) con 35 g de queso Oaxaca, 30 g de pechuga (cruda) cocida y deshebrada (o 2 rebanadas de jamón de pavo, si ya lo compraste) y 1 taza de champiñones y pimiento salteados en 1 cdita de aceite. De postre, 1 manzana.",k:755,p:27},
    bistec:{t:"Bistec a la mexicana",d:"75 g de bistec (crudo) guisado con jitomate, cebolla y chile en 2 cditas de aceite, 2½ tazas de arroz, 20 g de panela y 1 tortilla de harina chica. 15 minutos.",k:895,p:36},
    moll:{t:"Molletes",d:"2 bolillos (4 mitades) con ½ taza de frijoles refritos, 30 g de mozzarella y 1 rebanada de jamón, gratinados 8 min en air fryer, con pico de gallo. De postre, 1 manzana.",k:670,p:29},
    bolo:{t:"Pasta boloñesa",d:"3 tazas de pasta cocida (≈ 160 g seca) con su salsa: 60 g de res molida 90/10 (cruda), jitomate, champiñones, calabacita y 1 cdita de aceite. Encima, 1 cda de queso parmesano rallado (5 g).",k:905,p:43},
    hamb:{t:"Hamburguesa con papas",d:"80 g de res molida (cruda), 1 pan de hamburguesa, 1 rebanada delgada de queso (15 g), jitomate y cebolla (sin lechuga). Al lado, 500 g de papa cruda en gajos (≈ 2 grandes) con 1 cdita de aceite. En la air fryer, la carne va 10 min a 200 °C y las papas, 20 min.",k:775,p:35},
    polloMex:{t:"Pollo a la mexicana con arroz",d:"75 g de pechuga (cruda) en cubos guisada con jitomate, cebolla, pimiento y chile en 2 cditas de aceite, 2¼ tazas de arroz, 20 g de panela y 1 tortilla de harina chica.",k:850,p:34},
    enfri:{t:"Enfrijoladas con pollo y panela",d:"6 tortillas de maíz pasadas por el comal con 2 cditas de aceite, ½ taza de frijoles licuados, 45 g de pechuga (peso crudo) cocida y deshebrada y 20 g de panela. De postre, 1 manzana. Rellena las tortillas de pollo, báñalas con el frijol y pon la panela encima.",tip:"Van de cena: ya no son colación.",k:795,p:32},
    tort:{t:"Tortitas de atún en caldillo",d:"60 g de atún escurrido, 500 g de papa cocida (≈ 2 grandes, peso crudo), cebolla y pimiento, 1 cdita de aceite, caldillo de jitomate, 1 taza de brócoli y 2 tortillas de harina chicas. Haz 4 tortitas planas con la mezcla de las croquetas, dóralas en la air fryer y sírvelas en el caldillo.",k:745,p:35},
    salmon:{t:"Salmón al ajo con arroz",d:"90 g de filete de salmón (crudo) con ajo y limón, en air fryer a 200 °C 10–12 min, sin aceite porque el salmón trae su propia grasa. Con 1¾ tazas de arroz, 1 taza de brócoli y 2 tortillas de harina chicas.",tip:"El salmón congelado en filetes suele salir más barato que el fresco.",k:770,p:33}
  };
  /* menú C (pedido por Marcos el 12 dic 2026): sin huevo ni salmón (el salmón ya va en el B y es máx 1 vez por semana) */
  /* menú C (pedido por Marcos el 12 dic 2026): sin huevo ni salmón (el salmón es máx 1 vez por semana) */
  D2.teri={t:"Pollo teriyaki con brócoli y arroz",d:"80 g de pechuga (cruda) en cubos dorada en 2 cditas de aceite y bañada en salsa teriyaki casera (1 cda de salsa de soya, 2 cditas de miel, ajo y 1 cdita de maicena), con 1 taza de brócoli y 2½ tazas de arroz (≈ 155 g crudo).",k:840,p:33};
  D2.patun={t:"Pasta con atún en salsa de jitomate",d:"3 tazas de pasta cocida (≈ 150 g seca) con 70 g de atún escurrido, ¾ de taza de salsa de jitomate natural, champiñones y pimiento salteados en 1 cdita de aceite y 1 cda de parmesano rallado (5 g). De postre, 1 manzana.",k:870,p:44};
  /* platillos de los menús anteriores, guardados en "otros menús" (pedido por Marcos el 12 dic 2026) */
  D2.pic={t:"Picadillo con arroz",d:"1¼ tazas de picadillo (105 g de res molida 90/10 cruda con 125 g de papa y calabacita en cubitos, jitomate y cebolla, en 1 cdita de aceite), 1¾ tazas de arroz y 1 tortilla de harina chica.",k:830,p:35};
  D2.papasPic={t:"Papas rellenas de picadillo",d:"500 g de papa cocida (≈ 2 grandes, peso crudo), 1 taza de picadillo (90 g de res molida 90/10 cruda con calabacita y jitomate, en 1 cdita de aceite) y 20 g de panela desmoronado. Abre las papas, rellénalas y caliéntalas 3 min en el microondas.",k:665,p:34};
  D2.pizza={t:"Pizzas de tortilla con jamón",d:"5 tortillas de harina chicas (≈ 25 g c/u) con salsa de jitomate casera, 40 g de mozzarella, 3 rebanadas de jamón de pavo, champiñones y pimiento. 6–8 min en la air fryer a 180 °C. De postre, 1 manzana.",k:675,p:29};
  D2.arrozPollo={t:"Arroz con pollo y verduras",d:"95 g de pechuga (cruda) en cubos, 1½ cditas de aceite, 2½ tazas de arroz, 1 jitomate licuado, calabacita y pimiento, 1 tortilla de harina chica. Dora el pollo en el aceite y revuélvelo con todo lo demás.",k:860,p:37};
  D2.tostPic={t:"Tostadas de picadillo",d:"5 tostadas horneadas con 80 g de res molida (cruda) hecha picadillo con calabacita y jitomate, 25 g de panela y salsa. Al lado, 1 taza de arroz. De postre, 1 manzana.",k:770,p:32};
  D2.bistecEnc={t:"Bistec encebollado con arroz",d:"85 g de bistec (crudo) con 1 cebolla en rodajas en 2 cditas de aceite, 2¼ tazas de arroz, ½ taza de calabacita y 1 tortilla de harina chica. 15 minutos.",k:815,p:34};
  var BASIC2=["Leche descremada o deslactosada light, 3.5 L","Plátanos, 14","Avena en hojuela, 500 g","Crema de cacahuate natural, 1 frasco","Miel","Pan integral o pan tostado, 1 paquete","Proteína Isopure (7 scoops a la semana)","Yogur griego natural sin azúcar, 1 kg (150 g diarios para el licuado)"];
  var N2={id:2,cut:new Date(2026,11,13),
    T:{des:{n:"Desayuno",kcal:835,p:66,h:102,l:23},pre:{n:"Pre-entreno",kcal:420,p:19,h:73,l:9},com:{n:"Comida",kcal:885,p:37,h:147,l:16},cen:{n:"Cena",kcal:800,p:35,h:124,l:20}},
    ORDER:["des","pre","com","cen"],
    DES_B:D2.desB,COL_B:null,PRE:D2.pre,FAM:D2.fam,
    DOM:{com:D2.fam,cen:D2.ques},
    WED_BASE:"",bat:false,wedT:"Cocina del miércoles",wedH:"16:00",
    lab:function(i){return "ABCDEFGHIJ".charAt(i);},
    /* pares que rotan (elegido por Marcos el 12 dic 2026): [lunes a miércoles, jueves a sábado]. Semana del lun 14 dic 2026 = A+B,
       luego C+A, luego B+C. Cada menú sale en 2 de cada 3 semanas y nunca se repite dentro de la misma semana.
       El domingo ya cuenta como la semana siguiente (día de batch). */
    PAIRS:[[0,1],[2,0],[1,2]],
    weekIdx:function(d){var base=new Date(2026,11,14),x=new Date(d.getFullYear(),d.getMonth(),d.getDate()),diff=Math.round((x-base)/864e5);if(x.getDay()===0)diff+=1;return Math.floor(diff/7);},
    pairIdx:function(d){var w=this.weekIdx(d);return ((w%3)+3)%3;},
    weekPair:function(d){return this.PAIRS[this.pairIdx(d)];},
    /* el menú que toca ese día: jueves, viernes y sábado son de la segunda mitad */
    weekMenu:function(d){var P=this.weekPair(d),g=d.getDay();return g>=4?P[1]:P[0];},
    BASIC:BASIC2,
    HRS:PF.H2.HRS,
    HNOTE:PF.H2.HNOTE,
    HNAME:PF.H2.HNAME,
    /* Un menú = UN día literal (licuado, pre-entreno, 1 comida y 1 cena) que se repite igual (aclarado por Marcos el 12 dic 2026).
       Cada semana 2 menús distintos, 4 + 3 (elegido por Marcos): el primero del domingo en la noche al miércoles (batch del domingo, h1:
       3 comidas y 4 cenas) y el segundo de jueves a sábado (cocina del miércoles, h2: 3 comidas y 3 cenas). La comida del domingo es la familiar.
       shop: [nombre, cantidad, unidad, nota]; la lista de la semana suma las dos mitades. */
    MENUS:[
    {n:"Chili y quesadillas",short:"Chili con carne y arroz de comida, quesadillas de pollo y champiñones de cena",des:D2.des,
     days:{lun:{com:D2.chili,cen:D2.ques},mar:{com:D2.chili,cen:D2.ques},mie:{com:D2.chili,cen:D2.ques},jue:{com:D2.chili,cen:D2.ques},vie:{com:D2.chili,cen:D2.ques},sab:{com:D2.chili,cen:D2.ques}},dom:{cen:D2.ques},
     h1:{min:60,steps:[
      ["0:00","Arroz.","2 tazas de arroz crudo con 4 tazas de agua, 1 cdita de aceite y sal. 20 min tapado y 5 de reposo. Salen ≈ 6 tazas."],
      ["0:05","Chili con carne (3 porciones).","1 cda de aceite, 1 cebolla, 1 pimiento y 2 ajos picados. Dora 210 g de res molida 90/10 por 8 min. Agrega 1 lata de jitomate triturado (400 g), 1½ cdas de chile en polvo, 1 cdita de comino, orégano, sal y 1½ tazas de frijoles cocidos escurridos. 25 min a fuego bajo."],
      ["0:15","Relleno de las quesadillas (4 noches).","Cuece 120 g de pechuga 15 min en agua con sal, deshébrala y divídela en 4. Rebana 280 g de champiñones y 1 pimiento y saltéalos 8 min en 4 cditas de aceite con sal. Divídelo en 4."],
      ["0:35","Porciona y enfría.","Chili en 3 tuppers de 1½ tazas (lunes a miércoles), arroz en 3 de 2 tazas y el relleno en 4. Todo al refri: se come antes de que pasen 3 días."],
      ["0:45","Cada noche.","6 tortillas de harina con 35 g de queso Oaxaca, tu porción de pollo y de relleno, 5 min en el comal. Hoy ya cenas así."],
      ["1:00","Listo.",""]],
      store:[["Chili · 3 porciones","Lunes a miércoles","Refri"],["Arroz · 3 porciones de 2 tazas","Lunes a miércoles","Refri"],["Relleno y pollo de quesadillas · 4","Domingo a miércoles","Refri"]],
      shop:[
       ["Proteína",[["Res molida 90/10",210,"g"],["Pechuga de pollo sin piel",120,"g"],["Queso Oaxaca",140,"g"]]],
       ["Cereales y tubérculos",[["Arroz",370,"g"],["Tortillas de harina chicas",27,"","congela en bolsas de 6"]]],
       ["Leguminosas",[["Frijoles enteros cocidos",1.5,"taza"]]],
       ["Fruta y verdura",[["Manzana",4,""],["Jitomate triturado, lata de 400 g",1,""],["Cebolla",1,""],["Pimiento",2,""],["Champiñones",280,"g"]]],
       ["Grasas y sazón",[["Chile en polvo, comino, orégano"]]]]},
     h2:{min:50,steps:[
      ["0:00","Arroz.","2 tazas de arroz crudo con 4 tazas de agua, 1 cdita de aceite y sal. Salen ≈ 6 tazas."],
      ["0:05","Chili con carne (3 porciones).","1 cda de aceite, 1 cebolla, 1 pimiento y 2 ajos. Dora 210 g de res molida 8 min; agrega 1 lata de jitomate triturado (400 g), 1½ cdas de chile en polvo, 1 cdita de comino, orégano, sal y 1½ tazas de frijoles. 25 min."],
      ["0:15","Relleno de las quesadillas (3 noches).","Cuece 90 g de pechuga 15 min en agua con sal, deshébrala y divídela en 3. Saltea 210 g de champiñones y 1 pimiento rebanados en 3 cditas de aceite, 8 min. Divídelo en 3."],
      ["0:35","Porciona y enfría.","Chili, arroz y relleno en 3 porciones cada uno, para jueves a sábado. Cada noche: 6 tortillas con 35 g de Oaxaca, tu porción de pollo y de relleno, 5 min en el comal."],
      ["0:50","Listo.",""]],
      store:[["Chili · 3 porciones","Jueves a sábado","Refri"],["Arroz · 3 porciones de 2 tazas","Jueves a sábado","Refri"],["Relleno y pollo de quesadillas · 3","Jueves a sábado","Refri"]],
      shop:[
       ["Proteína",[["Res molida 90/10",210,"g","congélala hasta el martes"],["Pechuga de pollo sin piel",90,"g","congélala hasta el martes"],["Queso Oaxaca",105,"g"]]],
       ["Cereales y tubérculos",[["Arroz",370,"g"],["Tortillas de harina chicas",21,"","congela en bolsas de 6"]]],
       ["Leguminosas",[["Frijoles enteros cocidos",1.5,"taza"]]],
       ["Fruta y verdura",[["Manzana",3,""],["Jitomate triturado, lata de 400 g",1,""],["Cebolla",1,""],["Pimiento",2,""],["Champiñones",210,"g"]]],
       ["Grasas y sazón",[["Chile en polvo, comino, orégano"]]]]}},
    {n:"Boloñesa y hamburguesa",short:"Pasta boloñesa de comida, hamburguesa con papas de cena",des:D2.des,
     days:{lun:{com:D2.bolo,cen:D2.hamb},mar:{com:D2.bolo,cen:D2.hamb},mie:{com:D2.bolo,cen:D2.hamb},jue:{com:D2.bolo,cen:D2.hamb},vie:{com:D2.bolo,cen:D2.hamb},sab:{com:D2.bolo,cen:D2.hamb}},dom:{cen:D2.hamb},
     h1:{min:50,steps:[
      ["0:00","Pasta.","Cuece 480 g de pasta en agua con sal 9–10 min, escúrrela y revuélvela con 1 cdita de aceite. Sale en 3 tuppers de 3 tazas."],
      ["0:05","Boloñesa (3 porciones).","3 cditas de aceite, 1 cebolla y 2 ajos picados. Dora 180 g de res molida 90/10 por 8 min. Agrega 225 g de champiñones y 1½ calabacitas picados, 1 lata de jitomate triturado (800 g), orégano y sal. 20 min a fuego bajo."],
      ["0:25","Hamburguesas (4 carnes).","Mezcla 320 g de res molida con sal, pimienta y ajo en polvo y forma 4 carnes de 80 g, separadas con papel encerado. La de hoy y la del lunes al refri; las del martes y el miércoles al congelador (pasa cada una al refri la noche anterior)."],
      ["0:35","Porciona y enfría.","Boloñesa y pasta para lunes a miércoles, al refri."],
      ["0:40","Cada noche.","La carne en air fryer a 200 °C 10 min, en pan con 1 rebanada delgada de queso, jitomate y cebolla. Al lado, 500 g de papa (≈ 2 grandes) en gajos con 1 cdita de aceite, 20 min en la air fryer. Hoy ya cenas así."],
      ["0:50","Listo.",""]],
      store:[["Boloñesa y pasta · 3 porciones","Lunes a miércoles","Refri"],["Carnes de hamburguesa · 2","Domingo y lunes","Refri"],["Carnes de hamburguesa · 2","Martes y miércoles: pásalas al refri la noche anterior","Congelador"]],
      shop:[
       ["Proteína",[["Res molida 90/10",500,"g"],["Queso amarillo",4,"rebanadas delgadas"],["Queso parmesano",15,"g"]]],
       ["Cereales y tubérculos",[["Pasta",480,"g"],["Papa",2,"kg","≈ 8 grandes; 500 g por cena"],["Pan de hamburguesa",4,"","congela los que sobren"]]],
       ["Fruta y verdura",[["Jitomate",2,""],["Jitomate triturado, lata de 800 g",1,""],["Cebolla",2,""],["Calabacita",2,""],["Champiñones",225,"g"]]],
       ["Grasas y sazón",[["Orégano, ajo en polvo, pimienta"],["Papel encerado"]]]]},
     h2:{min:50,steps:[
      ["0:00","Pasta.","Cuece 480 g de pasta 9–10 min y revuélvela con 1 cdita de aceite."],
      ["0:05","Boloñesa (3 porciones).","3 cditas de aceite, 1 cebolla y 2 ajos. Dora 180 g de res molida 8 min; agrega 225 g de champiñones y 1½ calabacitas picados, 1 lata de jitomate triturado (800 g), orégano y sal. 20 min."],
      ["0:25","Hamburguesas (3 carnes).","240 g de res molida con sal, pimienta y ajo en polvo en 3 carnes de 80 g. La del jueves al refri; las del viernes y el sábado al congelador (pasa cada una al refri la noche anterior)."],
      ["0:35","Porciona y enfría.","Boloñesa y pasta para jueves a sábado. Cada noche: la carne 10 min en la air fryer y 500 g de papa en gajos, 20 min."],
      ["0:50","Listo.",""]],
      store:[["Boloñesa y pasta · 3 porciones","Jueves a sábado","Refri"],["Carnes de hamburguesa · 1","Jueves","Refri"],["Carnes de hamburguesa · 2","Viernes y sábado: pásalas al refri la noche anterior","Congelador"]],
      shop:[
       ["Proteína",[["Res molida 90/10",420,"g","congélala hasta el martes"],["Queso amarillo",3,"rebanadas delgadas"],["Queso parmesano",15,"g"]]],
       ["Cereales y tubérculos",[["Pasta",480,"g"],["Papa",1.5,"kg","≈ 6 grandes; 500 g por cena"],["Pan de hamburguesa",3,"","congela los que sobren"]]],
       ["Fruta y verdura",[["Jitomate",2,""],["Jitomate triturado, lata de 800 g",1,""],["Cebolla",2,""],["Calabacita",2,""],["Champiñones",225,"g"]]],
       ["Grasas y sazón",[["Orégano, ajo en polvo, pimienta"],["Papel encerado"]]]]}},
    {n:"Teriyaki y pasta con atún",short:"Pollo teriyaki con brócoli y arroz de comida, pasta con atún de cena",des:D2.des,
     days:{lun:{com:D2.teri,cen:D2.patun},mar:{com:D2.teri,cen:D2.patun},mie:{com:D2.teri,cen:D2.patun},jue:{com:D2.teri,cen:D2.patun},vie:{com:D2.teri,cen:D2.patun},sab:{com:D2.teri,cen:D2.patun}},dom:{cen:D2.patun},
     h1:{min:60,steps:[
      ["0:00","Arroz.","2½ tazas de arroz crudo con 5 tazas de agua, 1 cdita de aceite y sal. 20 min tapado y 5 de reposo. Salen ≈ 7½ tazas."],
      ["0:05","Pasta.","Cuece 600 g de pasta en agua con sal 9–10 min, escúrrela y revuélvela con 1 cdita de aceite."],
      ["0:10","Pollo teriyaki (3 porciones).","Dora 240 g de pechuga en cubos en 2 cdas de aceite 6 min. Agrega 3 cdas de salsa de soya, 2 cdas de miel, ajo y 3 cditas de maicena disueltas en ¾ de taza de agua; 3 min hasta que espese. Cuece 3 tazas de brócoli en el microondas 4 min."],
      ["0:25","Pasta con atún (4 porciones).","Licúa 8 jitomates con ajo; hiérvelo 10 min con 4 cditas de aceite, 200 g de champiñones y 2 pimientos picados. Mezcla con 280 g de atún escurrido y la pasta."],
      ["0:45","Porciona y enfría.","Teriyaki con brócoli y 2½ tazas de arroz en 3 tuppers (lunes a miércoles); pasta con atún en 4 (hoy a miércoles), con 1 cda de parmesano rallado encima al servir. Todo al refri antes de 1 hora."],
      ["1:00","Listo.",""]],
      store:[["Teriyaki con brócoli y arroz · 3","Lunes a miércoles","Refri"],["Pasta con atún · 4","Domingo a miércoles","Refri"]],
      shop:[
       ["Proteína",[["Pechuga de pollo sin piel",240,"g"],["Atún en agua",3,"latas"],["Queso parmesano",20,"g"]]],
       ["Cereales y tubérculos",[["Arroz",460,"g"],["Pasta",600,"g"]]],
       ["Fruta y verdura",[["Manzana",4,""],["Jitomate",8,""],["Pimiento",2,""],["Champiñones",200,"g"],["Brócoli",3,"tazas"]]],
       ["Grasas y sazón",[["Salsa de soya y maicena"]]]]},
     h2:{min:55,steps:[
      ["0:00","Arroz.","2½ tazas de arroz crudo con 5 tazas de agua, 1 cdita de aceite y sal. Salen ≈ 7½ tazas."],
      ["0:05","Pasta.","Cuece 450 g de pasta 9–10 min y revuélvela con 1 cdita de aceite."],
      ["0:10","Pollo teriyaki (3 porciones).","240 g de pechuga en cubos en 2 cdas de aceite 6 min, con 3 cdas de soya, 2 cdas de miel, ajo y 3 cditas de maicena en ¾ de taza de agua. 3 tazas de brócoli en el microondas 4 min."],
      ["0:25","Pasta con atún (3 porciones).","Licúa 6 jitomates con ajo; hiérvelo 10 min con 3 cditas de aceite, 150 g de champiñones y 2 pimientos. Mezcla con 210 g de atún y la pasta."],
      ["0:45","Porciona y enfría.","3 tuppers de cada uno para jueves a sábado."],
      ["0:55","Listo.",""]],
      store:[["Teriyaki con brócoli y arroz · 3","Jueves a sábado","Refri"],["Pasta con atún · 3","Jueves a sábado","Refri"]],
      shop:[
       ["Proteína",[["Pechuga de pollo sin piel",240,"g","congélala hasta el martes"],["Atún en agua",3,"latas"],["Queso parmesano",15,"g"]]],
       ["Cereales y tubérculos",[["Arroz",460,"g"],["Pasta",450,"g"]]],
       ["Fruta y verdura",[["Manzana",3,""],["Jitomate",6,""],["Pimiento",2,""],["Champiñones",150,"g"],["Brócoli",3,"tazas"]]],
       ["Grasas y sazón",[["Salsa de soya y maicena"]]]]}},
    /* otros menús (índice 3 en adelante): guardados para elegirlos un día en Hoy; no entran en la rotación (PAIRS). Sin salmón: un menú se repite 3–4 días */
    {n:"Tinga y croquetas",otro:true,des:D2.des,days:{lun:{com:D2.bowlTinga,cen:D2.croq},mar:{com:D2.bowlTinga,cen:D2.croq},mie:{com:D2.bowlTinga,cen:D2.croq},jue:{com:D2.bowlTinga,cen:D2.croq},vie:{com:D2.bowlTinga,cen:D2.croq},sab:{com:D2.bowlTinga,cen:D2.croq}},dom:{cen:D2.croq}},
    {n:"Pollo a la mexicana y tortitas",otro:true,des:D2.des,days:{lun:{com:D2.polloMex,cen:D2.tort},mar:{com:D2.polloMex,cen:D2.tort},mie:{com:D2.polloMex,cen:D2.tort},jue:{com:D2.polloMex,cen:D2.tort},vie:{com:D2.polloMex,cen:D2.tort},sab:{com:D2.polloMex,cen:D2.tort}},dom:{cen:D2.tort}},
    {n:"Picadillo y pizzas",otro:true,des:D2.des,days:{lun:{com:D2.pic,cen:D2.pizza},mar:{com:D2.pic,cen:D2.pizza},mie:{com:D2.pic,cen:D2.pizza},jue:{com:D2.pic,cen:D2.pizza},vie:{com:D2.pic,cen:D2.pizza},sab:{com:D2.pic,cen:D2.pizza}},dom:{cen:D2.pizza}},
    {n:"Arroz con pollo y tostadas",otro:true,des:D2.des,days:{lun:{com:D2.arrozPollo,cen:D2.tostPic},mar:{com:D2.arrozPollo,cen:D2.tostPic},mie:{com:D2.arrozPollo,cen:D2.tostPic},jue:{com:D2.arrozPollo,cen:D2.tostPic},vie:{com:D2.arrozPollo,cen:D2.tostPic},sab:{com:D2.arrozPollo,cen:D2.tostPic}},dom:{cen:D2.tostPic}},
    {n:"Bistec y molletes",otro:true,des:D2.des,days:{lun:{com:D2.bistec,cen:D2.moll},mar:{com:D2.bistec,cen:D2.moll},mie:{com:D2.bistec,cen:D2.moll},jue:{com:D2.bistec,cen:D2.moll},vie:{com:D2.bistec,cen:D2.moll},sab:{com:D2.bistec,cen:D2.moll}},dom:{cen:D2.moll}},
    {n:"Papas rellenas y enfrijoladas",otro:true,des:D2.des,days:{lun:{com:D2.papasPic,cen:D2.enfri},mar:{com:D2.papasPic,cen:D2.enfri},mie:{com:D2.papasPic,cen:D2.enfri},jue:{com:D2.papasPic,cen:D2.enfri},vie:{com:D2.papasPic,cen:D2.enfri},sab:{com:D2.papasPic,cen:D2.enfri}},dom:{cen:D2.enfri}},
    {n:"Bistec encebollado y croquetas",otro:true,des:D2.des,days:{lun:{com:D2.bistecEnc,cen:D2.croq},mar:{com:D2.bistecEnc,cen:D2.croq},mie:{com:D2.bistecEnc,cen:D2.croq},jue:{com:D2.bistecEnc,cen:D2.croq},vie:{com:D2.bistecEnc,cen:D2.croq},sab:{com:D2.bistecEnc,cen:D2.croq}},dom:{cen:D2.croq}}
    ]};
  /* ===== vacaciones: solo cenas (elegido por Marcos el 21 dic 2026: "Sí, solo cenas"). En vacaciones la comida es la familiar, así que
     Súper y Cocinar usan h1v (domingo a miércoles, 4 cenas) y h2v (jueves a sábado, 3 cenas): lo mismo de h1/h2 sin la parte de la
     comida. Las porciones de cada cena no cambian. Si cambias h1/h2, cambia también esto (tests/vacaciones-cenas.test.js). ===== */
  (function(){
    var A=N2.MENUS[0],B=N2.MENUS[1],C=N2.MENUS[2];
    A.h1v={min:25,steps:[
      ["0:00","Relleno de las quesadillas (4 noches).","Cuece 120 g de pechuga 15 min en agua con sal, deshébrala y divídela en 4. Rebana 280 g de champiñones y 1 pimiento y saltéalos 8 min en 4 cditas de aceite con sal. Divídelo en 4 y al refri."],
      ["0:20","Cada noche.","6 tortillas de harina con 35 g de queso Oaxaca, tu porción de pollo y de relleno, 5 min en el comal. Hoy ya cenas así."],
      ["0:25","Listo.",""]],
      store:[["Relleno y pollo de quesadillas · 4","Domingo a miércoles","Refri"]],
      shop:[
       ["Proteína",[["Pechuga de pollo sin piel",120,"g"],["Queso Oaxaca",140,"g"]]],
       ["Cereales y tubérculos",[["Tortillas de harina chicas",24,"","congela en bolsas de 6"]]],
       ["Fruta y verdura",[["Manzana",4,""],["Pimiento",1,""],["Champiñones",280,"g"]]]]};
    A.h2v={min:25,steps:[
      ["0:00","Relleno de las quesadillas (3 noches).","Cuece 90 g de pechuga 15 min en agua con sal, deshébrala y divídela en 3. Saltea 210 g de champiñones y 1 pimiento rebanados en 3 cditas de aceite, 8 min. Divídelo en 3 y al refri."],
      ["0:20","Cada noche.","6 tortillas con 35 g de Oaxaca, tu porción de pollo y de relleno, 5 min en el comal."],
      ["0:25","Listo.",""]],
      store:[["Relleno y pollo de quesadillas · 3","Jueves a sábado","Refri"]],
      shop:[
       ["Proteína",[["Pechuga de pollo sin piel",90,"g","congélala hasta el martes"],["Queso Oaxaca",105,"g"]]],
       ["Cereales y tubérculos",[["Tortillas de harina chicas",18,"","congela en bolsas de 6"]]],
       ["Fruta y verdura",[["Manzana",3,""],["Pimiento",1,""],["Champiñones",210,"g"]]]]};
    B.h1v={min:15,steps:[
      B.h1.steps[2].slice(),
      ["0:10","Cada noche.",B.h1.steps[4][2]],
      ["0:15","Listo.",""]],
      store:B.h1.store.slice(1),
      shop:[
       ["Proteína",[["Res molida 90/10",320,"g"],["Queso amarillo",4,"rebanadas delgadas"]]],
       ["Cereales y tubérculos",[["Papa",2,"kg","≈ 8 grandes; 500 g por cena"],["Pan de hamburguesa",4,"","congela los que sobren"]]],
       ["Fruta y verdura",[["Jitomate",2,""],["Cebolla",1,""]]],
       ["Grasas y sazón",[["Ajo en polvo, pimienta"],["Papel encerado"]]]]};
    B.h1v.steps[0][0]="0:00";
    B.h2v={min:15,steps:[
      B.h2.steps[2].slice(),
      ["0:10","Cada noche.","La carne en air fryer a 200 °C 10 min, en pan con 1 rebanada delgada de queso, jitomate y cebolla. Al lado, 500 g de papa en gajos con 1 cdita de aceite, 20 min en la air fryer."],
      ["0:15","Listo.",""]],
      store:B.h2.store.slice(1),
      shop:[
       ["Proteína",[["Res molida 90/10",240,"g","congélala hasta el martes"],["Queso amarillo",3,"rebanadas delgadas"]]],
       ["Cereales y tubérculos",[["Papa",1.5,"kg","≈ 6 grandes; 500 g por cena"],["Pan de hamburguesa",3,"","congela los que sobren"]]],
       ["Fruta y verdura",[["Jitomate",2,""],["Cebolla",1,""]]],
       ["Grasas y sazón",[["Ajo en polvo, pimienta"],["Papel encerado"]]]]};
    B.h2v.steps[0][0]="0:00";
    C.h1v={min:40,steps:[
      ["0:00","Pasta.",C.h1.steps[1][2]],
      ["0:05",C.h1.steps[3][1],C.h1.steps[3][2]],
      ["0:30","Porciona y enfría.","Pasta con atún en 4 tuppers (hoy a miércoles), con 1 cda de parmesano rallado encima al servir. Todo al refri antes de 1 hora."],
      ["0:40","Listo.",""]],
      store:C.h1.store.slice(1),
      shop:[
       ["Proteína",[["Atún en agua",3,"latas"],["Queso parmesano",20,"g"]]],
       ["Cereales y tubérculos",[["Pasta",600,"g"]]],
       ["Fruta y verdura",[["Manzana",4,""],["Jitomate",8,""],["Pimiento",2,""],["Champiñones",200,"g"]]]]};
    C.h2v={min:40,steps:[
      ["0:00","Pasta.",C.h2.steps[1][2]],
      ["0:05",C.h2.steps[3][1],C.h2.steps[3][2]],
      ["0:30","Porciona y enfría.","3 tuppers para jueves a sábado, con 1 cda de parmesano rallado encima al servir."],
      ["0:40","Listo.",""]],
      store:C.h2.store.slice(1),
      shop:[
       ["Proteína",[["Atún en agua",3,"latas"],["Queso parmesano",15,"g"]]],
       ["Cereales y tubérculos",[["Pasta",450,"g"]]],
       ["Fruta y verdura",[["Manzana",3,""],["Jitomate",6,""],["Pimiento",2,""],["Champiñones",150,"g"]]]]};
  })();
  /* ===== dieta generada (fase 2 de la app pública, paso 6b, 15 dic 2026)
     Si el perfil trae DIETA (la arma genDieta en la bienvenida), la app usa ese plan en lugar del plan 2 de Marcos, para todas
     las fechas: misma forma que N2 (2 menús, el primero de domingo a miércoles con batch del domingo y el segundo de jueves a
     sábado con cocina del miércoles), platillos del banco (platillos.js) con los gramos ya escalados. El perfil de Marcos no
     trae DIETA, así que para él nada cambia. Si no hubo menús (alergias sin platillos), vacio:1 y Comida lo dice. ===== */
  function ngDe(D){
    if(!D||typeof D!=="object"||!Array.isArray(D.menus)||typeof ALIM==="undefined")return null;
    if(D.alim&&typeof ardAlim==="function")ardAlim(D.alim);   /* alimentos que agregó la persona (armar-dieta.js) */
    var GN={res:"Proteína",ave:"Proteína",pes:"Proteína",hue:"Proteína",cdo:"Proteína",lac:"Lácteos",sup:"Proteína",cer:"Cereales y tubérculos",leg:"Leguminosas",
      ver:"Fruta y verdura",fru:"Fruta y verdura",gra:"Grasas y sazón",azu:"Grasas y sazón",con:"Grasas y sazón"};
    function okC(x){return x&&typeof x==="object"&&typeof x.n==="string"&&Array.isArray(x.ing)&&x.ing.every(function(y){return Array.isArray(y)&&ALIM[y[0]]&&typeof y[1]==="number"&&y[1]>0&&y[1]<3000;});}
    var MS=D.menus.filter(function(m){return m&&okC(m.des)&&okC(m.com)&&okC(m.cen)&&(m.pre==null||okC(m.pre));}).slice(0,2);
    var cero={t:"Sin plan",d:"",k:0,p:0,h:0,l:0};
    function cant(y){return y[0]==="proteina-polvo"?(Math.round(y[1]/31*2)/2)+" scoop de proteína en polvo":Math.round(y[1])+" g de "+ALIM[y[0]].n.charAt(0).toLowerCase()+ALIM[y[0]].n.slice(1);}
    /* 19 dic 2026: nombre y fruta de postre (pos) salen del banco actual por id (si lleva los mismos alimentos), para que los planes ya guardados
       también se arreglen (antes: "Esquite con manzana" con la manzana revuelta). La fruta de postre va al final, aparte. */
    function plato(x){if(!x)return null;var B=typeof PLAT!=="undefined"&&typeof x.id==="string"?PLAT.filter(function(q){return q.id===x.id&&q.ing.length===x.ing.length&&q.ing.every(function(y){return x.ing.some(function(z){return z[0]===y[0];});});})[0]:null,
      n=B?B.n:x.n,po=B?B.pos:x.pos,dentro=x.ing.filter(function(y){return y[0]!==po;}),fuera=x.ing.filter(function(y){return y[0]===po;});
      var r={t:n,d:dentro.map(cant).join(", ")+"."+(fuera.length?" De postre: "+fuera.map(cant).join(", ")+".":""),k:+x.k||0,p:+x.p||0,h:+x.h||0,l:+x.l||0,ing:x.ing};return r;}
    function shop(L,n){var g={},o=[];L.forEach(function(x){x[0].ing.forEach(function(y){var A=ALIM[y[0]],c=GN[A.g]||"Otros",q=y[1]*x[1];
      if(!g[c]){g[c]={};o.push(c);}g[c][A.n]=(g[c][A.n]||0)+q;});});
      return o.map(function(c){return [c,Object.keys(g[c]).map(function(nm){var q=g[c][nm];return nm.indexOf("scoop")>=0?[nm,Math.round(q/31),"scoop"]:[nm,q>=1000?Math.round(q/100)/10:Math.round(q/10)*10,q>=1000?"kg":"g"];})];});}
    function mitad(com,cen,nc,ne,dias){
      if(!nc)return {min:25,steps:[["0:00","Cena ("+ne+" porciones).","Prepara "+ne+" porciones de "+cen.t.toLowerCase()+". Cada una lleva: "+cen.d],
        ["0:20","Porciona y enfría.","En tuppers, al refri antes de 1 hora. Se come antes de que pasen 3 días."],["0:25","Listo.",""]],
        store:[[cen.t+" · "+ne,dias,"Refri"]],shop:shop([[cen,ne]])};
      return {min:45,steps:[["0:00","Comida ("+nc+" porciones).","Prepara "+nc+" porciones de "+com.t.toLowerCase()+". Cada una lleva: "+com.d],
        ["0:20","Cena ("+ne+" porciones).","Prepara "+ne+" porciones de "+cen.t.toLowerCase()+". Cada una lleva: "+cen.d],
        ["0:40","Porciona y enfría.","En tuppers, al refri antes de 1 hora. Se come antes de que pasen 3 días."],["0:45","Listo.",""]],
        store:[[com.t+" · "+nc,dias,"Refri"],[cen.t+" · "+ne,dias,"Refri"]],
        shop:shop([[com,nc],[cen,ne]])};}
    var KS=["lun","mar","mie","jue","vie","sab"];
    var MENUS=MS.map(function(m,i){var c=plato(m.com),e=plato(m.cen),dd={};KS.forEach(function(k){dd[k]={com:c,cen:e};});
      return {n:c.t+" y "+e.t.charAt(0).toLowerCase()+e.t.slice(1),short:c.t+" de comida, "+e.t.toLowerCase()+" de cena",des:plato(m.des),pre:plato(m.pre),days:dd,dom:{cen:e},
        h1:mitad(c,e,3,4,"Domingo a miércoles"),h2:mitad(c,e,3,3,"Jueves a sábado"),
        h1v:mitad(c,e,0,4,"Domingo a miércoles"),h2v:mitad(c,e,0,3,"Jueves a sábado")};});
    var vacio=!MENUS.length;
    if(vacio){var dd0={};KS.forEach(function(k){dd0[k]={com:cero,cen:cero};});MENUS=[{n:"Sin plan",short:"",des:cero,pre:null,days:dd0,dom:{cen:cero},h1:{min:0,steps:[],store:[],shop:[]},h2:{min:0,steps:[],store:[],shop:[]}}];}
    if(MENUS.length===1)MENUS.push(MENUS[0]);
    var conPre=!vacio&&!!MENUS[0].pre,ORDER=vacio?[]:conPre?["des","pre","com","cen"]:["des","com","cen"];
    var NMS={des:"Desayuno",pre:"Pre-entreno",com:"Comida",cen:"Cena"},T={};
    ["des","pre","com","cen"].forEach(function(k){var a=k==="com"||k==="cen"?MENUS.map(function(M){return M.days.lun[k];}):MENUS.map(function(M){return M[k]||cero;});
      T[k]={n:NMS[k],kcal:Math.round((a[0].k+a[1].k)/2),p:Math.round((a[0].p+a[1].p)/2),h:Math.round((a[0].h+a[1].h)/2),l:Math.round((a[0].l+a[1].l)/2)};});
    var FAM={t:"Comida del domingo",d:"Un plato con la mitad de verduras, un cuarto de proteína (carne, pollo o pescado) y un cuarto de cereal (arroz, pasta, tortilla o papa).",k:T.com.kcal,p:T.com.p};
    var bas={},bo=[];MENUS.slice(0,2).forEach(function(M,i){[M.des,M.pre].forEach(function(x){if(!x||!x.ing)return;x.ing.forEach(function(y){var nm=ALIM[y[0]].n;if(!(nm in bas))bo.push(nm);bas[nm]=(bas[nm]||0)+y[1]*(i?3:4);});});});
    return {id:3,gen:1,vacio:vacio?1:0,salud:D.porSalud?1:0,pend:D.pend?1:0,arm:D.porArmar?1:0,kcal:+D.kcal||0,prot:+D.p||0,sn:D.sinNumeros?1:0,cut:new Date(2000,0,1),T:T,ORDER:ORDER,
      DES_B:MENUS[1].des&&MENUS[1].des.t!==MENUS[0].des.t?MENUS[1].des:null,COL_B:null,
      PRE:conPre?[MENUS[0].pre,MENUS[1].pre]:[cero,cero],FAM:FAM,DOM:{com:FAM,cen:MENUS[0].days.lun.cen},
      WED_BASE:"",bat:false,wedT:"Cocinar",wedH:"16:00",lab:function(i){return "AB".charAt(i);},
      PAIRS:[[0,1],[0,1],[0,1]],weekIdx:N2.weekIdx,pairIdx:function(){return 0;},weekPair:function(){return [0,1];},
      weekMenu:function(d){return d.getDay()>=4?1:0;},
      BASIC:bo.map(function(nm){var q=bas[nm];return nm.indexOf("scoop")>=0?"Proteína en polvo, "+Math.round(q/31)+" scoops":nm+", "+(q>=1000?Math.round(q/100)/10+" kg":Math.round(q/10)*10+" g");}),
      HRS:PF.H2.HRS,HNOTE:PF.H2.HNOTE,HNAME:PF.H2.HNAME,MENUS:MENUS};}
  var NG=ngDe(PF.DIETA);
  if(NG)N2=NG;
  /* el plan que va con cada fecha: así los días pasados conservan sus comidas (con dieta generada, la misma para todas) */
  /* Actualizar el plan (18 dic 2026): la dieta anterior pasa a PF.DIETAH con su "desde"; los días de antes de la nueva usan la que estaba vigente */
  var NGD=NG&&/^\d{4}-\d\d-\d\d$/.test(PF.DIETA.desde||"")?fromIso(PF.DIETA.desde):null,NGH=[];
  if(NGD&&Array.isArray(PF.DIETAH))PF.DIETAH.slice(-12).forEach(function(D){var a=D&&/^\d{4}-\d\d-\d\d$/.test(D.desde||"")?fromIso(D.desde):null,g=a&&+a<+NGD?ngDe(D):null;if(g)NGH.push({d:a,g:g});});
  NGH.sort(function(a,b){return a.d-b.d;});
  function ngAt(d){if(!d||!NGH.length||+d>=+NGD)return NG;for(var i=NGH.length-1;i>0;i--)if(+d>=+NGH[i].d)return NGH[i].g;return NGH[0].g;}
  function DV(d){return NG?ngAt(d):d&&+d>=+N2.cut?N2:N1;}
