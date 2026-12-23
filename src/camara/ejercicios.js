/* ===== cámara de técnica: qué se mide en cada ejercicio de la biblioteca (mismos id que EJX en src/biblioteca.js).
   CAM_M, un movimiento: j articulaciones (camLee), alto: solo qué tan arriba está la cadera en la imagen (al subir a un banco la rodilla se dobla dos veces por rep), baja: suma qué tan alta está la cadera (de frente los ángulos casi no cambian), torso: suma qué tan acostado está, uno: de los dos lados, el más doblado (si no, el promedio), fin: la rep termina con la señal alta (1) o baja (-1), min: lo mínimo que se
   tiene que mover, a: punto que se queda en su lugar (11 hombro, 15 muñeca, 23 cadera, 27 tobillo),
   pz: es de pierna o abdomen (los brazos no importan), ve: qué tiene que verse, d: dónde va el celular, est: avisar si no estira el brazo,
   tx: qué decir de una rep corta [no llegó a la señal alta, a la baja]; sin él, subir y bajar. */
var LADO="de lado a ti",DIAG="en diagonal, entre de frente y de lado",FRENTE="frente a ti";
var CAM_M={
  curl:{tx:["no estiraste igual","no doblaste igual"],j:["codo"],fin:1,min:25,a:23,est:1,ve:"tu hombro, codo y muñeca",d:LADO},
  triceps:{tx:["no estiraste igual","no doblaste igual"],j:["codo"],uno:1,fin:1,min:15,a:23,ve:"tu hombro, codo y muñeca",d:LADO},
  press:{tx:["no estiraste igual","no doblaste igual"],j:["codo"],fin:-1,min:25,a:23,ve:"tu hombro, codo y muñeca",d:DIAG},
  banca:{tx:["no estiraste igual","no doblaste igual"],j:["codo"],fin:1,min:20,a:11,ve:"tu hombro, codo y muñeca",d:DIAG},
  lagartija:{tx:["no estiraste igual","no doblaste igual"],j:["codo"],uno:1,fin:1,min:20,a:15,ve:"tu hombro, codo y muñeca",d:DIAG},
  fondos:{tx:["no estiraste igual","no doblaste igual"],j:["codo"],fin:1,min:20,a:15,ve:"tu hombro, codo y muñeca",d:DIAG},
  dominada:{tx:["no estiraste igual","no jalaste igual"],j:["hombro"],fin:1,min:15,a:15,ve:"tu cadera, hombro, codo y muñeca",d:DIAG},
  jalon:{tx:["no estiraste igual","no jalaste igual"],j:["hombro"],fin:1,min:15,a:23,ve:"tu cadera, hombro, codo y muñeca",d:DIAG},
  remo:{tx:["no estiraste igual","no jalaste igual"],j:["codo"],fin:1,min:20,a:23,ve:"tu hombro, codo y muñeca",d:LADO},
  recto:{j:["hombro"],fin:1,min:20,a:23,ve:"tu cadera, hombro y codo",d:LADO},
  sube:{j:["hombro"],fin:-1,min:20,a:23,ve:"tu cadera, hombro y codo",d:DIAG},
  frontal:{j:["hombro"],fin:-1,min:20,a:23,ve:"tu cadera, hombro y codo",d:LADO},
  pullover:{j:["hombro"],fin:-1,min:20,a:23,ve:"tu cadera, hombro y codo",d:LADO},
  lateral:{tx:["no te inclinaste igual","no te inclinaste igual"],pz:1,tilt:1,fin:1,min:15,a:23,ve:"tus hombros y tu cadera",d:FRENTE},
  cierra:{tx:["no abriste igual","no cerraste igual"],dist:"manos",fin:1,min:40,a:23,ve:"tus dos manos y tu torso",d:FRENTE},
  abre:{tx:["no abriste igual","no cerraste igual"],dist:"manos",fin:-1,min:40,a:23,ve:"tus dos manos y tu torso",d:FRENTE},
  sentadilla:{pz:1,baja:1,j:["cadera","rodilla"],uno:1,fin:1,min:15,a:27,ve:"tu hombro, cadera, rodilla y tobillo",d:DIAG},
  prensa:{tx:["no estiraste igual","no doblaste igual"],pz:1,j:["cadera","rodilla"],uno:1,fin:1,min:20,a:23,ve:"tu hombro, cadera, rodilla y tobillo",d:LADO},
  zancada:{pz:1,baja:1,j:["cadera","rodilla"],uno:1,fin:1,min:15,a:27,ve:"tu hombro, cadera, rodilla y tobillo",d:LADO},
  subida:{pz:1,alto:1,j:["rodilla"],fin:-1,min:25,a:23,ve:"tu cadera, rodilla y tobillo",d:LADO},
  bisagra:{pz:1,j:["cadera"],fin:1,min:30,a:27,ve:"tu hombro, cadera y rodilla",d:LADO},
  puente:{pz:1,j:["cadera"],fin:1,min:15,a:11,ve:"tu hombro, cadera y rodilla",d:LADO},
  abdomen:{tx:["no estiraste igual","no cerraste igual"],pz:1,j:["cadera"],fin:-1,min:15,a:23,ve:"tu hombro, cadera y rodilla",d:LADO},
  situp:{tx:["no bajaste igual","no subiste igual"],pz:1,j:["cadera"],torso:1,fin:-1,min:15,a:23,ve:"tu hombro, cadera y rodilla",d:LADO},
  extrod:{tx:["no estiraste igual","no doblaste igual"],pz:1,j:["rodilla"],fin:1,min:20,a:23,ve:"tu cadera, rodilla y tobillo",d:LADO},
  femoral:{tx:["no estiraste igual","no doblaste igual"],pz:1,j:["rodilla"],fin:1,min:20,a:23,ve:"tu cadera, rodilla y tobillo",d:LADO},
  junta:{tx:["no abriste igual","no cerraste igual"],pz:1,dist:"rodillas",fin:1,min:15,a:23,ve:"tus dos rodillas y tu torso",d:FRENTE},
  separa:{tx:["no abriste igual","no cerraste igual"],pz:1,dist:"rodillas",fin:-1,min:15,a:23,ve:"tus dos rodillas y tu torso",d:FRENTE}
};
/* Qué movimiento es cada ejercicio (id de EJX). Lo que no está en ningún grupo va en CAM_NO, con el porqué. */
var CAM_G={
  curl:"curl-inclinado curl-predicador curl-barra curl-mancuernas curl-bayesiano curl-polea-baja curl-martillo curl-concentrado martillo-cruzado martillo-cuerda martillo-inclinado curl-predicador-barra curl-predicador-mancuerna curl-maquina curl-polea-alta curl-barra-z curl-inverso-barra curl-zottman curl-arana",
  triceps:"ext-triceps-polea-cabeza ext-triceps-mancuerna-cabeza press-frances-mancuernas press-frances-barra jalon-triceps-cuerda jalon-triceps-barra patada-triceps jalon-triceps-v jalon-triceps-supino jalon-triceps-una-mano ext-triceps-polea-acostado ext-triceps-maquina ext-triceps-mancuernas-acostado ext-triceps-sentado ext-triceps-barra-cabeza",
  press:"press-militar-mancuernas press-hombro-pie press-hombro-maquina press-arnold press-militar-barra press-militar-barra-sentado press-hombro-smith press-hombro-polea pallof",
  banca:"press-inclinado-mancuernas press-banca-barra press-banca-mancuernas press-pecho-maquina press-inclinado-maquina press-suelo-mancuernas press-inclinado-barra press-declinado-barra press-declinado-mancuernas press-banca-smith press-declinado-maquina press-banca-neutro press-inclinado-neutro press-pecho-polea press-cerrado press-cerrado-mancuernas press-cerrado-smith",
  lagartija:"lagartijas lagartijas-cerradas",
  fondos:"fondos fondos-maquina fondos-banco",
  dominada:"dominadas dominadas-asistidas dominadas-supinas",
  jalon:"jalon-pecho jalon-supino jalon-abierto jalon-cerrado jalon-v jalon-una-mano remo-polea-alta-una-mano remo-alto-maquina",
  remo:"remo-pecho-apoyado remo-polea-sentado remo-mancuerna-banco remo-inclinado-banco remo-mancuerna-apoyo remo-mancuernas-inclinado remo-barra remo-barra-supino remo-t-libre remo-landmine remo-polea-v remo-polea-baja-una-mano remo-maquina-palanca remo-smith face-pull remo-menton-barra remo-menton-mancuernas",
  recto:"pullover-polea jalon-brazos-rectos",
  pullover:"pullover-mancuerna",
  lateral:"inclinacion-lateral",
  sube:"elevaciones-laterales elevaciones-laterales-polea laterales-sentado lateral-inclinado",
  frontal:"frontales-mancuernas frontales-polea",
  cierra:"aperturas-polea aperturas-maquina aperturas-mancuernas cruce-poleas-alto cruce-poleas-bajo aperturas-inclinado-polea aperturas-inclinado-mancuernas aperturas-polea-una-mano",
  abre:"pajaros-mancuernas pajaros-sentado aperturas-inversas-maquina aperturas-inversas-polea",
  sentadilla:"sentadilla-barra sentadilla-goblet sentadilla-hack sentadilla-frontal sentadilla-smith sentadilla-cajon sentadilla-mancuernas sentadilla-sumo-mancuerna",
  prensa:"prensa",
  zancada:"split-squat zancadas zancadas-barra zancada-atras split-smith",
  subida:"subidas-banco",
  bisagra:"peso-muerto peso-muerto-rumano rumano-mancuernas peso-muerto-sumo rack-pull buenos-dias rumano-smith peso-muerto-maquina pull-through hiperextensiones",
  puente:"hip-thrust hip-thrust-mancuerna puente-gluteo",
  abdomen:"crunch-polea elevacion-piernas-colgado crunch-inverso-polea crunch-inverso elevacion-piernas-banco rueda-barra",
  situp:"crunch-declinado",
  extrod:"ext-cuadriceps ext-cuadriceps-una",
  femoral:"curl-femoral-sentado curl-femoral-acostado curl-femoral-pie glute-ham",
  junta:"aductores aductores-polea",
  separa:"abductores"
};
/* un brazo o una pierna a la vez: se siguen los dos lados y cuenta el que trabaja */
var CAM_UNI="remo-polea-sentado remo-maquina-palanca curl-concentrado curl-predicador-mancuerna curl-bayesiano martillo-cruzado ext-triceps-mancuerna-cabeza patada-triceps jalon-triceps-una-mano jalon-una-mano remo-polea-alta-una-mano remo-mancuerna-banco remo-mancuerna-apoyo remo-landmine remo-polea-baja-una-mano elevaciones-laterales-polea lateral-inclinado frontales-polea ext-cuadriceps-una curl-femoral-pie".split(" ");
var CAM_X={pallof:{d:LADO},"rueda-barra":{a:27},"press-banca-neutro":{d:LADO},"aperturas-mancuernas":{d:DIAG},"aperturas-inclinado-mancuernas":{d:DIAG}};
var CHICO="Se mueve tan poco que la cámara no lo distingue de un temblor.",GIRO="Es un giro, y la cámara no mide bien los giros.",QUIETO="No tiene reps: es aguantar.";
var CAM_NO={"curl-muneca":CHICO,"curl-muneca-barra":CHICO,"curl-muneca-inverso-barra":CHICO,"curl-muneca-polea":CHICO,"talones-pie":CHICO,"talones-sentado":CHICO,"talones-mancuerna":CHICO,"talones-prensa":CHICO,"talones-smith":CHICO,"talones-sentado-mancuerna":CHICO,
  "encogimientos-barra":CHICO,"encogimientos-mancuernas":CHICO,"encogimientos-polea":CHICO,"encogimientos-maquina":CHICO,crunch:CHICO,"crunch-maquina":CHICO,"patada-gluteo-polea":CHICO,"rotacion-externa-polea":GIRO,"lenador-polea":GIRO,"giro-ruso":GIRO,"bicho-muerto":"Brazos y piernas se mueven cruzados y se confunde.",plancha:QUIETO,"plancha-lateral":QUIETO};
/* con cuántas series en video se midió cada movimiento: [series, % exactas, % con error de 1 o menos] (23 dic 2026, ver CONTEXTO.md).
   El que no está aquí solo se revisó con las dos fotos del ejercicio: falta probarlo */
var CAM_PR={curl:[59,92,95],triceps:[186,55,92],press:[60,93,100],banca:[53,60,79],lagartija:[174,74,90],dominada:[90,68,94],remo:[64,94,98],sube:[56,98,100],frontal:[119,76,92],sentadilla:[119,84,95],zancada:[170,82,91],situp:[153,56,89],bisagra:[18,72,94]};
/* movimiento de un ejercicio de la biblioteca, listo para camSerie; null si no se puede medir */
/* Qué se revisa además de contar (camTec y camRep en contador.js): tr = grados que se puede mover el torso en una rep antes de avisar, br = lo mismo
   para el brazo que se queda quieto, cad = cadera en línea, inc = sentadilla más inclinada que las demás. Los límites salen de medir series bien
   hechas y con error (CONTEXTO.md). En el remo con barra los discos tapan el cuerpo y se equivoca: ahí no se revisa nada; en el curl con barra, solo el torso */
var CAM_Q={curl:{tr:10},triceps:{tr:10},press:{tr:10},sube:{tr:10},frontal:{tr:10},recto:{tr:15},remo:{tr:20},jalon:{tr:25},dominada:{tr:25},lagartija:{cad:1},sentadilla:{inc:1}},
  CAM_QX={};
"curl-mancuernas curl-martillo martillo-cuerda curl-polea-baja jalon-triceps-cuerda jalon-triceps-barra jalon-triceps-v jalon-triceps-supino jalon-triceps-una-mano".split(" ").forEach(function(i){CAM_QX[i]={tr:10,br:45};});
"remo-barra remo-barra-supino remo-t-libre remo-smith remo-landmine".split(" ").forEach(function(i){CAM_QX[i]=null;});
/* la barra en la espalda tapa los hombros y en la hack el torso va recargado */
"sentadilla-barra sentadilla-frontal sentadilla-smith sentadilla-cajon sentadilla-hack".split(" ").forEach(function(i){CAM_QX[i]=null;});
"remo-menton-barra remo-menton-mancuernas".split(" ").forEach(function(i){CAM_QX[i]={tr:10};});
function camMov(id){for(var g in CAM_G)if((" "+CAM_G[g]+" ").indexOf(" "+id+" ")>=0){var m={g:g},k,x=CAM_X[id]||{};for(k in CAM_M[g])m[k]=CAM_M[g][k];for(k in x)m[k]=x[k];if(CAM_UNI.indexOf(id)>=0){m.uni=1;delete m.uno;}m.q=CAM_QX[id]===undefined?CAM_Q[g]||null:CAM_QX[id];return m;}return null;}
if(typeof module!=="undefined")module.exports={CAM_M:CAM_M,CAM_G:CAM_G,CAM_NO:CAM_NO,CAM_UNI:CAM_UNI,CAM_PR:CAM_PR,CAM_Q:CAM_Q,CAM_QX:CAM_QX,camMov:camMov};
