/* Banco de 24 planes de prueba para el nutriólogo IA (fase 2, paso 8). Perfiles inventados, no son de nadie.
   Cubre objetivos, 3 y 4 comidas, con y sin proteína en polvo, alergias y alimentos que no come.
   Lo usan tests/nutriologo.test.js (sin internet) y tests/nutriologo-vivo.js (con Gemini). */
var P=require("../src/platillos.js"),D=require("../src/gen-dieta.js"),N=require("../src/nutriologo.js");
var PERFILES=[
  {sexo:"h",edad:20,peso:62,estatura:175,nivel:0,dias:3,objetivo:"ganar",comidas:4,polvo:true},
  {sexo:"h",edad:24,peso:75,estatura:178,nivel:1,dias:5,objetivo:"ganar",comidas:4,polvo:true},
  {sexo:"h",edad:30,peso:85,estatura:180,nivel:2,dias:6,objetivo:"ganar",comidas:3,polvo:true},
  {sexo:"m",edad:22,peso:55,estatura:160,nivel:0,dias:3,objetivo:"ganar",comidas:4,polvo:false},
  {sexo:"m",edad:35,peso:68,estatura:165,nivel:1,dias:4,objetivo:"bajar",comidas:4,polvo:true},
  {sexo:"h",edad:40,peso:105,estatura:175,nivel:0,dias:3,objetivo:"bajar",comidas:3,polvo:true},
  {sexo:"m",edad:28,peso:95,estatura:162,nivel:1,dias:4,objetivo:"bajar",comidas:4,polvo:false},
  {sexo:"h",edad:19,peso:70,estatura:172,nivel:1,dias:4,objetivo:"recomp",comidas:4,polvo:true},
  {sexo:"m",edad:45,peso:60,estatura:158,nivel:2,dias:5,objetivo:"recomp",comidas:3,polvo:true},
  {sexo:"h",edad:55,peso:80,estatura:170,nivel:0,dias:2,objetivo:"mantener",comidas:3,polvo:false},
  {sexo:"m",edad:26,peso:58,estatura:168,nivel:1,dias:3,objetivo:"mantener",comidas:4,polvo:true},
  {sexo:"h",edad:33,peso:90,estatura:185,nivel:2,dias:5,objetivo:"ganar",comidas:4,polvo:true,fuera:["res"]},
  {sexo:"m",edad:29,peso:64,estatura:166,nivel:1,dias:4,objetivo:"bajar",comidas:4,polvo:true,fuera:["pes"]},
  {sexo:"h",edad:23,peso:72,estatura:176,nivel:1,dias:4,objetivo:"ganar",comidas:4,polvo:true,fuera:["leg"]},
  {sexo:"m",edad:31,peso:70,estatura:170,nivel:0,dias:3,objetivo:"recomp",comidas:4,polvo:true,fuera:["ave"]},
  {sexo:"h",edad:27,peso:78,estatura:179,nivel:1,dias:5,objetivo:"ganar",comidas:4,polvo:true,alergias:["pescado"]},
  {sexo:"m",edad:38,peso:66,estatura:163,nivel:1,dias:3,objetivo:"bajar",comidas:4,polvo:true,alergias:["crustaceos"]},
  {sexo:"h",edad:21,peso:68,estatura:174,nivel:0,dias:4,objetivo:"ganar",comidas:3,polvo:true,alergias:["soya"]},
  {sexo:"m",edad:24,peso:57,estatura:161,nivel:1,dias:4,objetivo:"recomp",comidas:4,polvo:true,alergias:["nueces"]},
  {sexo:"h",edad:50,peso:88,estatura:172,nivel:1,dias:3,objetivo:"bajar",comidas:4,polvo:true,alergias:["huevo"]},
  {sexo:"h",edad:26,peso:74,estatura:177,nivel:2,dias:6,objetivo:"ganar",comidas:4,polvo:false,fuera:["res","pes"]},
  {sexo:"m",edad:33,peso:72,estatura:167,nivel:1,dias:4,objetivo:"bajar",comidas:3,polvo:true,fuera:["ave"],alergias:["pescado"]},
  {sexo:"h",edad:36,peso:82,estatura:181,nivel:1,dias:5,objetivo:"recomp",comidas:4,polvo:true,alergias:["sulfitos"]},
  {sexo:"m",edad:20,peso:52,estatura:157,nivel:0,dias:2,objetivo:"ganar",comidas:3,polvo:false},
];
/* cada caso: perfil, dieta generada y lo que la app mandaría */
function casos(){return PERFILES.map(function(o){var d=D.genDieta(o,P);
  return {o:o,d:d,env:d.menus.length?N.niaPayload(d,o,{ALIM:P.ALIM}):null};});}
module.exports={PERFILES:PERFILES,casos:casos};
