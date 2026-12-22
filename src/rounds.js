/* ===== box, tenis y pádel (quinto y último del orden aprobado por Marcos el 21 dic 2026: "rounds o ejercicios con tiempo").
   Usan la pantalla, el editor y la guía de equipo.js (los ejercicios viven en eqTodos(), letras x box, t tenis, p pádel). Aquí van las reglas y genBox.
   - Plan: cfg.dep.box|ten|pad = lo mismo que en equipo.js; en box, con = "s" sin equipo | "c" con costal | "e" con costal y alguien más.
   - Registro: dp.<deporte> con tr y bt; en tenis y pádel además partido o práctica y sets.
   Reglas de genBox (sin IA y sin azar; cambia por día y por semana):
   - Rounds de 2 min con 1 min de pausa, hasta 15: el formato de Cheema 2015 (BMC Sports Sci Med Rehabil 7:3), 50 min, 4 días por semana y 12 semanas
     con costal, manoplas, pies y cuerda. VO2máx +10 % y presión sistólica −10 % en el grupo de box, pero eran 12 personas en total, y contra caminar no hubo diferencia clara entre
     grupos. En 6 personas hubo un codo de tenista en la semana 1 y un tirón de pantorrilla en la 8: por eso quien empieza hace 8 rounds como máximo.
   - Nivel 2: rounds de 3 min, como los de competencia olímpica, máximo 12. Los topes de rounds son elección práctica.
   - Nunca se pone sparring: después de 3 rounds de 3 min subieron los errores de memoria una hora más tarde, y casi todo volvió a lo normal en 24 h
     (Di Virgilio 2019, Front Hum Neurosci, 20 peleadores amateurs). No se sabe cuánto es seguro.
   - Vendas y guantes para pegar: la mano fue lo que más se lesionó en el equipo amateur británico, entrenando y compitiendo (66 boxeadores, 2005–2009, Br J Sports Med 2015).
   Reglas de tenis y pádel (genEquipo en equipo.js):
   - Mismo orden que en los demás: calentar, fuerza, carreras, golpes, condición. NO se promete que evite lesiones: el programa TennisReady, hecho por cuenta propia, no
     las bajó en 579 adultos (37 % contra 38 %, ensayo aleatorizado de 16 semanas, repository.up.ac.za/handle/2263/88990).
   - Liga para el hombro: un programa de 10 min con rotación externa y omóplato bajó 28 % los problemas de hombro en balonmano (Andersson 2017, 660 personas);
     en tenis no está probado. Muñeca con peso ligero: elección práctica porque en pádel lo que más se lesiona es el codo
     (Dahmen 2023, 8 estudios, 2,022 personas; unas 3 lesiones por 1,000 h de entrenamiento).
   - Condición: abanico de 30 s con 30 s de pausa. En deportes de raqueta, 9 de 10 estudios de intervalos usaron 30 s y casi todos subieron el VO2máx (227 jugadores,
     casi todos jóvenes, calidad modesta; PMC10769056). La pausa de 30 s y cuántos son elección práctica.
   - Golpes: práctica común de cada deporte; minutos y orden, elección práctica.
   Pruebas: node tests/rounds.test.js ===== */
/* o = lo mismo que genEquipo → {t,b} */
function genBox(o){var E=typeof eqTipos==="function"?{t:eqTipos,h:eqHs}:(function(e){return {t:e.eqTipos,h:e.eqHs};})(require("./equipo.js")),X=E.t("box"),nv=[0,1,2].indexOf(o.nv)>=0?o.nv:0,z=o.z||[],i=o.i||0,sem=o.sem||0,
    fo=o.fo||"tod",T=Math.max(15,Math.min(180,o.min||60))*60,fin=T>=2700?180:120,u=nv===2?180:120;
  function va(q){var x=X[q];return !!x&&x[6]<=nv&&(!x[8]||o.con==="e"||x[8]===2&&o.con==="c")&&!x[7].some(function(w){return z.indexOf(w)>=0;});}
  function con(L,d){var r=[];L.forEach(function(p){r.push([p[0],p[1],"s"],["des",d,"s"]);});return r;}
  function dur(B){return B.reduce(function(a,q){return a+q[0]*q[1].reduce(function(s,p){return s+p[1];},0);},0);}
  var B=[[1,[[va("xcu")?"xcu":"tro",120],["xgu",60],["bra",45],["lat",45]].map(function(p){return [p[0],p[1],"s"];})]];
  var F=[[T>=2700&&fo!=="tec"?2:1,con([["pl"+nv,30],["xla",30],["ll"+nv,40],["se"+nv,30],["pue",40]].filter(function(p){return va(p[0]);}),10)]];
  function cabe(G){return Math.min([8,15,12][nv],Math.floor((T-dur(B)-dur(G)-fin)/(u+60)));}
  if(cabe(F)<3)F=[];
  var R=cabe(F),D=Object.keys(X).filter(function(q){return X[q][4]==="rou"&&q!=="xso"&&va(q);}),G=D.filter(function(q){return fo==="tec"?X[q][1]<=2:fo==="fis"?X[q][1]>=3:true;});
  if(G.length>=2)D=G;
  D.sort(function(a,b){return E.h(sem+"|"+i+"|"+a)-E.h(sem+"|"+i+"|"+b);});
  /* si hay con quién o con qué, que salga al menos uno de esos */
  if(o.con==="e"||o.con==="c"){var w=D.filter(function(q){return X[q][8]===(o.con==="e"?1:2);})[0];if(w){D.splice(D.indexOf(w),1);D.unshift(w);}}
  D.unshift("xso");   /* siempre se empieza con sombra */
  var c=0,v=0;for(var g=Math.min(5,D.length,R);g>0&&g>=Math.min(3,D.length,R);g--){var y=Math.floor(R/g);if(y*g>c*v){c=g;v=y;}}
  if(c)B.push([v,con(D.slice(0,c).map(function(q){return [q,u];}),60)]);
  return {t:{tod:"Rounds de todo",tec:"Rounds de técnica",fis:"Rounds fuertes"}[fo],b:B.concat(F,[["sol",fin,"s"]])};}
function boxListas(){return [{t:"Sin equipo",fo:"tod",con:"s",min:30,nv:0},{t:"Técnica",fo:"tec",con:"s",min:45,nv:0},{t:"Costal",fo:"tod",con:"c",min:60,nv:0},{t:"Costal fuerte",fo:"fis",con:"c",min:60,nv:1},{t:"Con manoplas",fo:"tod",con:"e",min:60,nv:1}]
  .map(function(x){return {t:x.t,b:genBox(x).b};});}
if(typeof module!=="undefined")module.exports={genBox:genBox,boxListas:boxListas};
