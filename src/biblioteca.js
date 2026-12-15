/* ===== biblioteca de ejercicios (fase 2 de la app pública, paso 1, 15 dic 2026)
   Base del generador de rutinas. Solo datos: todavía no la usa la app, así que no cambia nada de lo que se ve.
   Cobertura inicial (decidida por Marcos el 15 dic 2026): gym completo y casa con mancuernas.
   Campos de cada ejercicio:
   - id: clave corta y fija (renombrar un ejercicio conserva su id).
   - n: nombre. sr: series × reps por defecto (los básicos 6–10, los aislados 10–20).
   - m: músculos principales; s: músculos que ayudan. Mismas claves que MUSN/MUSX de app.js.
   - eq: equipo que necesita (todo lo de la lista). bar barra, man mancuernas, ban banco, pol polea,
     maq máquina (incluye paralelas, predicador y Smith), dom barra de dominadas, rack rack o soporte. Vacío = sin equipo.
     El gym tiene todo; la casa tiene mancuernas y, si la persona dice que sí, banco y barra de dominadas.
   - pt: patrón. eh empuje horizontal, ev empuje vertical, jv jalón vertical, jh remo, bis bisagra de cadera,
     sen sentadilla, zan una pierna, ais aislado, core abdomen.
   - t: "b" básico (varias articulaciones) o "a" aislado. nv: nivel mínimo (1 cualquiera, 2 con más de 1 año o con técnica).
   - z: zonas que carga de forma importante (rod rodilla, hom hombro, lum espalda baja, cod codo, mun muñeca). Regla
     conservadora: si la persona marca molestia en una zona, el generador no usa ejercicios que la carguen y activa
     el seguimiento de dolor 0–10. No es diagnóstico.
   - im: imágenes de data.json (índices en PD.img); fx: id de Free Exercise DB (dominio público) para las que faltan.
   - mx: ids de los ejercicios de la rutina de Marcos que son este mismo ejercicio (para que su historial coincida).
   ===== */
var EJX=[
 /* pecho */
 {id:"press-inclinado-mancuernas",n:"Press inclinado con mancuernas",m:["pecS","pec"],s:["dA","tri"],eq:["man","ban"],pt:"eh",t:"b",nv:1,z:["hom"],sr:"3 × 6–10",im:[0,1],mx:["press-inclinado-con-mancuernas-30"]},
 {id:"press-banca-barra",n:"Press de banca con barra",m:["pec"],s:["dA","tri"],eq:["bar","ban","rack"],pt:"eh",t:"b",nv:2,z:["hom"],sr:"3 × 6–10",im:[2,3],mx:["press-de-banca-plano-barra-o-maquina"]},
 {id:"press-banca-mancuernas",n:"Press de banca con mancuernas",m:["pec"],s:["dA","tri"],eq:["man","ban"],pt:"eh",t:"b",nv:1,z:["hom"],sr:"3 × 6–10",fx:"Dumbbell_Bench_Press"},
 {id:"press-pecho-maquina",n:"Press de pecho en máquina",m:["pec"],s:["dA","tri"],eq:["maq"],pt:"eh",t:"b",nv:1,z:["hom"],sr:"3 × 8–12",fx:"Machine_Bench_Press"},
 {id:"press-inclinado-maquina",n:"Press inclinado en máquina o Smith",m:["pecS","pec"],s:["dA","tri"],eq:["maq"],pt:"eh",t:"b",nv:1,z:["hom"],sr:"3 × 6–10",im:[58,59],mx:["press-inclinado-en-maquina-o-smith"]},
 {id:"press-suelo-mancuernas",n:"Press en el piso con mancuernas",m:["pec"],s:["tri","dA"],eq:["man"],pt:"eh",t:"b",nv:1,z:[],sr:"3 × 8–12",fx:"Dumbbell_Floor_Press"},
 {id:"lagartijas",n:"Lagartijas",m:["pec"],s:["tri","dA","abs"],eq:[],pt:"eh",t:"b",nv:1,z:["mun"],sr:"3 × 8–20",fx:"Pushups"},
 {id:"aperturas-polea",n:"Aperturas en polea",m:["pec"],s:["dA"],eq:["pol"],pt:"ais",t:"a",nv:1,z:[],sr:"3 × 10–15",im:[4,5],mx:["aperturas-en-polea-cruce-de-poleas-a-media-altur"]},
 {id:"aperturas-maquina",n:"Aperturas en máquina (pec deck)",m:["pec"],s:["dA"],eq:["maq"],pt:"ais",t:"a",nv:1,z:[],sr:"3 × 10–15",im:[86,87],mx:["aperturas-en-maquina-pec-deck"]},
 {id:"aperturas-mancuernas",n:"Aperturas con mancuernas en banco",m:["pec"],s:["dA"],eq:["man","ban"],pt:"ais",t:"a",nv:1,z:["hom"],sr:"3 × 10–15",fx:"Dumbbell_Flyes"},
 {id:"fondos",n:"Fondos en paralelas",m:["pec","tri"],s:["dA"],eq:["maq"],pt:"eh",t:"b",nv:2,z:["hom"],sr:"3 × 6–12",im:[62,63],mx:["fondos-en-paralelas-o-cruce-de-poleas-de-arriba-"]},
 /* espalda */
 {id:"jalon-pecho",n:"Jalón al pecho",m:["lat"],s:["bic","rom","dP"],eq:["pol"],pt:"jv",t:"b",nv:1,z:[],sr:"3 × 8–12",im:[12,13],mx:["jalon-al-pecho-agarre-neutro-o-prono-medio"]},
 {id:"jalon-supino",n:"Jalón al pecho con agarre supino",m:["lat"],s:["bic","rom"],eq:["pol"],pt:"jv",t:"b",nv:1,z:[],sr:"3 × 6–10",im:[84,85],mx:["jalon-al-pecho-con-agarre-supino"]},
 {id:"dominadas-asistidas",n:"Dominadas asistidas (máquina o liga)",m:["lat"],s:["bic","rom"],eq:["maq"],pt:"jv",t:"b",nv:1,z:[],sr:"3 × 6–10",im:[82,83],mx:["dominadas-con-lastre-o-asistidas-segun-tu-nivel"]},
 {id:"dominadas",n:"Dominadas",m:["lat"],s:["bic","rom"],eq:["dom"],pt:"jv",t:"b",nv:2,z:[],sr:"3 × 5–10",fx:"Pullups"},
 {id:"remo-pecho-apoyado",n:"Remo con pecho apoyado (máquina o barra T)",m:["rom","lat"],s:["dP","bic","trp"],eq:["maq"],pt:"jh",t:"b",nv:1,z:[],sr:"3 × 6–10",im:[14,15],mx:["remo-con-pecho-apoyado-maquina-o-barra-t"]},
 {id:"remo-polea-sentado",n:"Remo en polea sentado",m:["lat","rom"],s:["bic","dP"],eq:["pol"],pt:"jh",t:"b",nv:1,z:[],sr:"3 × 8–12",im:[16,17],mx:["remo-en-polea-sentado-a-una-mano"]},
 {id:"remo-mancuerna-banco",n:"Remo con mancuerna a una mano, apoyado en banco",m:["lat","rom"],s:["bic","dP"],eq:["man","ban"],pt:"jh",t:"b",nv:1,z:[],sr:"3 × 8–12",im:[60,61],mx:["remo-con-mancuerna-a-una-mano-apoyado-en-banco"]},
 {id:"remo-inclinado-banco",n:"Remo con mancuernas, pecho en banco inclinado",m:["rom","lat"],s:["dP","bic"],eq:["man","ban"],pt:"jh",t:"b",nv:1,z:[],sr:"3 × 8–12",fx:"Dumbbell_Incline_Row"},
 {id:"remo-mancuerna-apoyo",n:"Remo con mancuerna a una mano, apoyado en silla o rodilla",m:["lat","rom"],s:["bic","dP"],eq:["man"],pt:"jh",t:"b",nv:1,z:[],sr:"3 × 8–12",fx:"One-Arm_Dumbbell_Row"},
 {id:"remo-mancuernas-inclinado",n:"Remo con mancuernas inclinado hacia el frente",m:["lat","rom"],s:["bic","dP","lum"],eq:["man"],pt:"jh",t:"b",nv:2,z:["lum"],sr:"3 × 8–12",fx:"Bent_Over_Two-Dumbbell_Row"},
 {id:"pullover-polea",n:"Pullover en polea alta",m:["lat"],s:["tri"],eq:["pol"],pt:"ais",t:"a",nv:1,z:[],sr:"2 × 10–15",im:[18,19],mx:["pullover-en-polea-alta"]},
 {id:"pullover-mancuerna",n:"Pullover con mancuerna",m:["lat","pec"],s:["tri"],eq:["man","ban"],pt:"ais",t:"a",nv:2,z:["hom"],sr:"3 × 10–15",fx:"Bent-Arm_Dumbbell_Pullover"},
 /* hombro */
 {id:"press-militar-mancuernas",n:"Press militar con mancuernas, sentado",m:["dA"],s:["dL","tri","trp"],eq:["man","ban"],pt:"ev",t:"b",nv:1,z:["hom"],sr:"3 × 6–10",im:[38,39],mx:["press-militar-con-mancuernas-sentado"]},
 {id:"press-hombro-pie",n:"Press de hombro con mancuernas, de pie",m:["dA"],s:["dL","tri","trp","abs"],eq:["man"],pt:"ev",t:"b",nv:1,z:["hom"],sr:"3 × 6–10",fx:"Dumbbell_Shoulder_Press"},
 {id:"press-hombro-maquina",n:"Press de hombro en máquina",m:["dA"],s:["dL","tri"],eq:["maq"],pt:"ev",t:"b",nv:1,z:["hom"],sr:"3 × 8–12",fx:"Machine_Shoulder_Military_Press"},
 {id:"elevaciones-laterales",n:"Elevaciones laterales con mancuernas",m:["dL"],s:["trp"],eq:["man"],pt:"ais",t:"a",nv:1,z:[],sr:"3 × 12–20",im:[40,41],mx:["elevaciones-laterales-con-mancuernas"]},
 {id:"elevaciones-laterales-polea",n:"Elevaciones laterales en polea, a una mano",m:["dL"],s:["trp"],eq:["pol"],pt:"ais",t:"a",nv:1,z:[],sr:"3 × 12–20",im:[6,7],mx:["elevaciones-laterales-en-polea-a-una-mano"]},
 {id:"aperturas-inversas-polea",n:"Aperturas inversas en polea",m:["dP"],s:["rom","trp"],eq:["pol"],pt:"ais",t:"a",nv:1,z:[],sr:"3 × 12–20",im:[20,21],mx:["aperturas-inversas-en-polea-cruce-de-poleas-inve"]},
 {id:"pajaros-mancuernas",n:"Pájaros con mancuernas (aperturas inversas inclinado)",m:["dP"],s:["rom","trp"],eq:["man"],pt:"ais",t:"a",nv:1,z:[],sr:"3 × 12–20",fx:"Bent_Over_Dumbbell_Rear_Delt_Raise_With_Head_On_Bench"},
 {id:"face-pull",n:"Face pull con cuerda",m:["dP"],s:["rom","trp"],eq:["pol"],pt:"ais",t:"a",nv:1,z:[],sr:"3 × 12–20",im:[66,67],mx:["face-pull-con-cuerda"]},
 /* tríceps */
 {id:"ext-triceps-polea-cabeza",n:"Extensión de tríceps sobre la cabeza en polea",m:["tri"],s:[],eq:["pol"],pt:"ais",t:"a",nv:1,z:["cod"],sr:"3 × 8–12",im:[8,9],mx:["extension-de-triceps-sobre-la-cabeza-en-polea"]},
 {id:"ext-triceps-mancuerna-cabeza",n:"Extensión de tríceps sobre la cabeza con mancuerna, a una mano",m:["tri"],s:[],eq:["man"],pt:"ais",t:"a",nv:1,z:["cod"],sr:"3 × 10–15",im:[48,49],mx:["extension-de-triceps-sobre-la-cabeza-a-una-mano-"]},
 {id:"press-frances-mancuernas",n:"Press francés con mancuernas",m:["tri"],s:[],eq:["man","ban"],pt:"ais",t:"a",nv:1,z:["cod"],sr:"3 × 8–12",im:[80,81],mx:["press-frances-con-mancuernas-rompecraneos"]},
 {id:"press-frances-barra",n:"Press francés con barra",m:["tri"],s:[],eq:["bar","ban"],pt:"ais",t:"a",nv:2,z:["cod","mun"],sr:"3 × 8–12",im:[10,11],mx:["press-frances-con-barra-ez-rompecraneos"]},
 {id:"jalon-triceps-cuerda",n:"Jalón de tríceps con cuerda",m:["tri"],s:[],eq:["pol"],pt:"ais",t:"a",nv:1,z:[],sr:"3 × 12–20",im:[52,53],mx:["jalon-de-triceps-con-cuerda"]},
 {id:"jalon-triceps-barra",n:"Extensión de tríceps en polea con barra recta",m:["tri"],s:[],eq:["pol"],pt:"ais",t:"a",nv:1,z:[],sr:"3 × 12–15",im:[70,71],mx:["extension-de-triceps-en-polea-con-barra-recta"]},
 {id:"press-cerrado",n:"Press de banca agarre cerrado",m:["tri"],s:["pec","dA"],eq:["bar","ban","rack"],pt:"eh",t:"b",nv:2,z:["hom","mun"],sr:"3 × 6–10",im:[44,45],mx:["press-de-banca-agarre-cerrado-o-fondos-en-maquin"]},
 {id:"patada-triceps",n:"Patada de tríceps con mancuerna",m:["tri"],s:[],eq:["man"],pt:"ais",t:"a",nv:1,z:[],sr:"3 × 12–15",fx:"Tricep_Dumbbell_Kickback"},
 {id:"lagartijas-cerradas",n:"Lagartijas cerradas",m:["tri"],s:["pec","dA"],eq:[],pt:"eh",t:"b",nv:1,z:["mun"],sr:"3 × 8–20",fx:"Pushups_Close_and_Wide_Hand_Positions"},
 /* bíceps y antebrazo */
 {id:"curl-inclinado",n:"Curl inclinado con mancuernas",m:["bic"],s:["brq","ant"],eq:["man","ban"],pt:"ais",t:"a",nv:1,z:[],sr:"3 × 8–12",im:[22,23],mx:["curl-inclinado-con-mancuernas-banco-a-45-60"]},
 {id:"curl-predicador",n:"Curl en banco predicador",m:["bic"],s:["brq"],eq:["maq"],pt:"ais",t:"a",nv:1,z:["cod"],sr:"3 × 8–12",im:[24,25],mx:["curl-en-banco-predicador-scott"]},
 {id:"curl-barra",n:"Curl con barra",m:["bic"],s:["brq","ant"],eq:["bar"],pt:"ais",t:"a",nv:1,z:["mun"],sr:"3 × 6–10",im:[42,43],mx:["curl-con-barra-ez"]},
 {id:"curl-mancuernas",n:"Curl con mancuernas",m:["bic"],s:["brq","ant"],eq:["man"],pt:"ais",t:"a",nv:1,z:[],sr:"3 × 8–12",fx:"Dumbbell_Bicep_Curl"},
 {id:"curl-bayesiano",n:"Curl bayesiano (polea por detrás del cuerpo)",m:["bic"],s:["brq"],eq:["pol"],pt:"ais",t:"a",nv:1,z:[],sr:"3 × 10–15",im:[46,47],mx:["curl-bayesiano-polea-por-detras-del-cuerpo"]},
 {id:"curl-polea-baja",n:"Curl en polea baja",m:["bic"],s:["brq","ant"],eq:["pol"],pt:"ais",t:"a",nv:1,z:[],sr:"2 × 12–15",im:[68,69],mx:["curl-en-polea-baja"]},
 {id:"curl-martillo",n:"Curl martillo",m:["brq","ant"],s:["bic"],eq:["man"],pt:"ais",t:"a",nv:1,z:[],sr:"2 × 10–15",im:[50,51],mx:["curl-martillo-con-cuerda-o-mancuernas"]},
 {id:"curl-concentrado",n:"Curl concentrado",m:["bic"],s:["brq"],eq:["man"],pt:"ais",t:"a",nv:1,z:[],sr:"3 × 10–15",fx:"Concentration_Curls"},
 {id:"curl-muneca",n:"Curl de muñeca + curl inverso",m:["ant"],s:[],eq:["man"],pt:"ais",t:"a",nv:1,z:["mun"],sr:"2 × 12–20",im:[54,55],mx:["curl-de-muneca-curl-inverso-antebrazo"]},
 /* pierna */
 {id:"sentadilla-barra",n:"Sentadilla con barra",m:["cua","glu"],s:["adu","lum"],eq:["bar","rack"],pt:"sen",t:"b",nv:2,z:["rod","lum"],sr:"3 × 6–10",fx:"Barbell_Squat"},
 {id:"sentadilla-goblet",n:"Sentadilla goblet con mancuerna",m:["cua","glu"],s:["adu","abs"],eq:["man"],pt:"sen",t:"b",nv:1,z:["rod"],sr:"3 × 8–12",fx:"Goblet_Squat"},
 {id:"prensa",n:"Prensa de piernas",m:["cua","glu"],s:["adu"],eq:["maq"],pt:"sen",t:"b",nv:1,z:["rod"],sr:"3 × 8–12",fx:"Leg_Press"},
 {id:"sentadilla-hack",n:"Sentadilla hack en máquina",m:["cua"],s:["glu"],eq:["maq"],pt:"sen",t:"b",nv:1,z:["rod"],sr:"3 × 8–12",fx:"Hack_Squat"},
 {id:"split-squat",n:"Sentadilla dividida con mancuernas",m:["cua","glu"],s:["adu"],eq:["man"],pt:"zan",t:"b",nv:1,z:["rod"],sr:"3 × 8–12",fx:"Split_Squat_with_Dumbbells"},
 {id:"zancadas",n:"Zancadas con mancuernas",m:["cua","glu"],s:["adu"],eq:["man"],pt:"zan",t:"b",nv:1,z:["rod"],sr:"3 × 8–12",fx:"Dumbbell_Lunges"},
 {id:"ext-cuadriceps",n:"Extensión de cuádriceps",m:["cua"],s:[],eq:["maq"],pt:"ais",t:"a",nv:1,z:["rod"],sr:"3 × 10–15",im:[30,31],mx:["extension-de-cuadriceps-solo-de-90-a-45"]},
 {id:"peso-muerto",n:"Peso muerto con barra",m:["glu","isq","lum"],s:["cua","trp","ant"],eq:["bar"],pt:"bis",t:"b",nv:2,z:["lum"],sr:"3 × 5–8",im:[26,27],mx:["peso-muerto-con-barra"]},
 {id:"peso-muerto-rumano",n:"Peso muerto rumano con barra",m:["isq","glu"],s:["lum"],eq:["bar"],pt:"bis",t:"b",nv:1,z:["lum"],sr:"3 × 6–10",im:[72,73],mx:["peso-muerto-rumano"]},
 {id:"rumano-mancuernas",n:"Peso muerto rumano con mancuernas",m:["isq","glu"],s:["lum"],eq:["man"],pt:"bis",t:"b",nv:1,z:["lum"],sr:"3 × 8–12",fx:"Stiff-Legged_Dumbbell_Deadlift"},
 {id:"hip-thrust",n:"Hip thrust con barra",m:["glu"],s:["isq"],eq:["bar","ban"],pt:"bis",t:"b",nv:1,z:[],sr:"3 × 8–12",im:[28,29],mx:["hip-thrust-con-barra"]},
 {id:"hip-thrust-mancuerna",n:"Hip thrust con mancuerna",m:["glu"],s:["isq"],eq:["man","ban"],pt:"bis",t:"b",nv:1,z:[],sr:"3 × 10–15",fx:"Barbell_Hip_Thrust"},
 {id:"puente-gluteo",n:"Puente de glúteo con mancuerna, en el piso",m:["glu"],s:["isq"],eq:["man"],pt:"bis",t:"b",nv:1,z:[],sr:"3 × 10–20",fx:"Barbell_Glute_Bridge"},
 {id:"curl-femoral-sentado",n:"Curl femoral sentado",m:["isq"],s:[],eq:["maq"],pt:"ais",t:"a",nv:1,z:[],sr:"3 × 10–15",im:[32,33],mx:["curl-femoral-sentado"]},
 {id:"curl-femoral-acostado",n:"Curl femoral acostado",m:["isq"],s:["gem"],eq:["maq"],pt:"ais",t:"a",nv:1,z:[],sr:"3 × 10–15",fx:"Lying_Leg_Curls"},
 {id:"aductores",n:"Aductores en máquina",m:["adu"],s:[],eq:["maq"],pt:"ais",t:"a",nv:1,z:[],sr:"2 × 12–20",im:[74,75],mx:["aductores-en-maquina"]},
 {id:"talones-pie",n:"Elevación de talones de pie",m:["gem"],s:["sol"],eq:["maq"],pt:"ais",t:"a",nv:1,z:[],sr:"4 × 8–15",im:[34,35],mx:["elevacion-de-talones-de-pie"]},
 {id:"talones-sentado",n:"Elevación de talones sentado",m:["sol"],s:["gem"],eq:["maq"],pt:"ais",t:"a",nv:1,z:[],sr:"3 × 10–20",im:[76,77],mx:["elevacion-de-talones-sentado"]},
 {id:"talones-mancuerna",n:"Elevación de talones con mancuerna, a una pierna",m:["gem"],s:["sol"],eq:["man"],pt:"ais",t:"a",nv:1,z:[],sr:"3 × 10–20",fx:"Calf_Raise_On_A_Dumbbell"},
 /* abdomen */
 {id:"crunch-maquina",n:"Crunch en máquina de abdomen",m:["abs"],s:["obl"],eq:["maq"],pt:"core",t:"a",nv:1,z:[],sr:"3 × 10–15",im:[78,79],mx:["crunch-en-maquina-de-abdomen"]},
 {id:"crunch-polea",n:"Crunch en polea",m:["abs"],s:["obl"],eq:["pol"],pt:"core",t:"a",nv:1,z:[],sr:"3 × 10–15",fx:"Cable_Crunch"},
 {id:"crunch",n:"Crunch en el piso",m:["abs"],s:["obl"],eq:[],pt:"core",t:"a",nv:1,z:[],sr:"3 × 12–20",fx:"Crunches"},
 {id:"plancha",n:"Plancha",m:["abs"],s:["obl"],eq:[],pt:"core",t:"a",nv:1,z:[],sr:"3 × 30–60 s",fx:"Plank"},
 {id:"elevacion-piernas-colgado",n:"Elevación de piernas colgado",m:["abs"],s:["obl"],eq:["dom"],pt:"core",t:"a",nv:2,z:[],sr:"3 × 8–15",fx:"Hanging_Leg_Raise"}
];
/* equipo de cada lugar: el gym tiene todo; en casa solo mancuernas y lo que la persona marque (banco, barra de dominadas) */
var EJEQ={gym:["bar","man","ban","pol","maq","dom","rack"],casa:["man"],casaOpc:["ban","dom"]};
var EJZN={rod:"rodilla",hom:"hombro",lum:"espalda baja",cod:"codo",mun:"muñeca"};
/* ¿se puede hacer con este equipo? (lista de claves como las de EJEQ) */
function ejPuede(e,eq){return e.eq.every(function(k){return eq.indexOf(k)>=0;});}
if(typeof module!=="undefined")module.exports={EJX:EJX,EJEQ:EJEQ,EJZN:EJZN,ejPuede:ejPuede};
