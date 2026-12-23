/* ===== fútbol, básquet y voleibol; la pantalla también sirve para tenis, pádel y box (reglas en rounds.js) (tercero del orden aprobado por Marcos el 21 dic 2026: "juntos: calentamiento para prevenir lesiones y ejercicios de práctica").
   La sesión usa el formato de series.js: cada ejercicio es un "tipo" de tramo (eqTipos) y todo va en segundos. Así el editor, el dibujo y la guía son los mismos.
   - Plan: cfg.dep.fut|bas|vol = {d,min,h, nv nivel 0–2, fo "tod" de todo | "tec" técnica | "fis" condición, con "s" solo | "e" con más gente, mia, arm, emb}.
   - Registro: dp.<deporte> = {m,e,ti,r,g, tr:[[ejercicio,segundos,0],…], bt}. Al guardar la práctica se anota como "entreno"; el calentamiento de antes de jugar, como "partido".
   Reglas de genEquipo (sin IA y sin azar; cambia por día y por semana):
   - Calentamiento con la estructura del FIFA 11+: correr con movilidad, fuerza + equilibrio + saltos, y carreras rápidas al final. 3 niveles; se sube cuando sale
     bien (manual FIFA 11+). Dosis del manual: plancha y de lado 20–30 s, equilibrio, sentadilla y saltos 30 s, 2–3 vueltas, unos 20 min, 2 veces por semana o más.
     Aquí son 2 vueltas (1 si la sesión dura menos de 45 min): elección práctica para que quepa.
     · Fútbol: 39 % menos lesiones con el 11+ (Thorborg 2017, Br J Sports Med, meta-análisis).
     · Básquet: calentamiento neuromuscular SHRed, 36 % menos lesiones de tobillo y rodilla en jóvenes (Emery 2022, 809 jugadores; no aleatorizado). En hombres,
       el 11+ bajó las lesiones totales, 0.95 contra 2.16 por 1,000 h (Longo, citado en Antoranz 2024, 14 estudios).
     · Voleibol: 672 adultos recreativos; 21 % menos lesiones agudas, pero ajustado quedó en tendencia (HR 0.85, IC 0.71–1.02) y las de sobreuso no bajaron
       (Gouttebarge 2020). La app no promete más que eso.
   - Nórdico de isquios: los programas que lo incluyen bajan a la mitad las lesiones de isquios (van Dyk 2019, 8,459 atletas). Aductor de Copenhague en fútbol: resultados mezclados (Harøy 2019,
     41 % menos riesgo de lesión de ingle; Lindblom 2022, sin efecto); por eso solo sale una de cada dos sesiones.
   - Condición: con gente, juego reducido de 3–4 min con 3 min de descanso (formato de Safania 2011); solo, 15 s fuerte y 15 s de pausa (Arslan 2020). Entre las
     dos formas no hubo diferencia en sprints repetidos (Clemente 2021, 4 estudios, 77 jugadores: evidencia corta).
   - Ejercicios con balón: práctica común de cada deporte; los minutos y el orden son elección práctica, no salen de un estudio.
   - Si cuidas una zona (rodilla, hombro, espalda baja, codo, muñeca) no salen los ejercicios que la cargan.
   - Embarazo: no se da esta rutina (deportes con contacto y caídas; ACOG 804, 2020).
   Pruebas: node tests/equipo.test.js ===== */
/* id: [nombre, qué tan duro 1–4, cómo se hace, 0 (no hay metros), bloque, deportes f b v t p x, nivel mínimo, zonas que carga, 1 = necesita gente].
   Es función (sin var de este archivo) porque sanDoc la usa al arrancar, por medio de serTipos */
function eqTodos(){return {
  tro:["Trote suave",1,"Ida y vuelta, sin prisa.",0,"cal","fbvtpx",0,[],0],
  cad:["Trote abriendo la cadera",1,"Cada pocos pasos sube la rodilla y llévala hacia afuera. De regreso, hacia adentro.",0,"cal","fbv",0,[],0],
  lat:["Pasos de lado",1,"Rodillas un poco dobladas. Cambia de lado a la mitad.",0,"cal","fbvtpx",0,[],0],
  atr:["Adelante y atrás rápido",2,"Avanza rápido y regresa de espaldas con pasos cortos.",0,"cal","fbvtp",0,[],0],
  bra:["Círculos de brazos",1,"Chicos y luego grandes, adelante y atrás. Sin dolor.",0,"cal","vtpx",0,[],0],
  hoh:["Salto hombro con hombro",2,"Trota junto a tu compañero, salten y choquen hombros. Caigan en los dos pies.",0,"cal","f",1,["hom","rod"],1],
  pl0:["Plancha",2,"En antebrazos y puntas de los pies. Cuerpo recto, abdomen firme.",0,"pre","fbvx",0,["hom","cod"],0],
  pl1:["Plancha moviendo piernas",3,"En plancha, levanta una pierna 2 segundos y cambia.",0,"pre","fbvx",1,["hom","cod"],0],
  pl2:["Plancha con una pierna arriba",3,"Mitad del tiempo con cada pierna. Que no se caiga la cadera.",0,"pre","fbvx",2,["hom","cod"],0],
  ll0:["Plancha de lado",2,"Rodilla de abajo doblada en el piso. Mitad del tiempo de cada lado.",0,"pre","fbvtpx",0,["hom","cod"],0],
  ll1:["Plancha de lado con cadera",3,"Piernas estiradas. Baja y sube la cadera. Mitad de cada lado.",0,"pre","fbvtpx",1,["hom","cod"],0],
  ll2:["Plancha de lado, pierna arriba",3,"Sube y baja la pierna de arriba. Mitad de cada lado.",0,"pre","fbvtpx",2,["hom","cod"],0],
  nor:["Nórdico de isquios",3,"De rodillas y con los pies sujetos, déjate caer al frente lo más lento que puedas. Empieza con 3 a 5 y sube hasta 12.",0,"pre","fbv",0,["rod"],0],
  pue:["Puente a una pierna",2,"Boca arriba, sube la cadera con un pie en el piso. Mitad de cada lado.",0,"pre","fbvtpx",0,[],0],
  cop:["Aductor de Copenhague",3,"De lado, con la pierna de arriba en una banca o sostenida por alguien. Sube la cadera. Mitad de cada lado.",0,"pre","f",1,["rod","hom","cod"],0],
  esc:["Plancha juntando omóplatos",2,"En plancha con manos, junta y separa los omóplatos sin doblar los codos.",0,"pre","vtp",0,["hom","mun"],0],
  eq0:["Equilibrio en un pie",1,"Rodilla un poco doblada, balón en las manos. Mitad con cada pie.",0,"pre","fbv",0,[],0],
  eq1:["Equilibrio lanzando el balón",2,"En un pie, lanza el balón a la pared o a alguien. Mitad con cada pie.",0,"pre","fbv",1,[],0],
  eq2:["Equilibrio y balón al piso",2,"En un pie, lleva el balón al piso y arriba de la cabeza. Mitad con cada pie.",0,"pre","fbv",2,["lum"],0],
  se0:["Sentadilla y puntas",2,"Baja como en una silla y al subir párate de puntas. Rodillas en línea con los pies.",0,"pre","fbvtpx",0,["rod"],0],
  se1:["Desplantes caminando",3,"Pasos largos y lentos. La rodilla no se va hacia adentro.",0,"pre","fbvtpx",1,["rod"],0],
  se2:["Sentadilla a una pierna",3,"Baja poco y con control. Sujétate de algo si hace falta. Mitad de cada lado.",0,"pre","fbvtpx",2,["rod"],0],
  sa0:["Saltos arriba",3,"Salta y cae suave, en los dos pies y con las rodillas dobladas.",0,"pre","fbvtp",0,["rod"],0],
  sa1:["Saltos de lado",3,"De un pie al otro. Cae suave y aguanta un segundo.",0,"pre","fbvtp",1,["rod"],0],
  sa2:["Saltos en cruz",4,"Adelante, atrás y a los lados, rápido y con caída suave.",0,"pre","fbvtp",2,["rod"],0],
  cai:["Saltar y caer en un pie",3,"Salta, cae en un pie y aguanta 2 segundos. Cambia de pie.",0,"pre","bv",1,["rod"],0],
  tcu:["Carrera a tres cuartos",3,"Rápido, sin llegar a tu máximo. Regresa caminando.",0,"rap","fbvtp",0,[],0],
  zan:["Zancadas saltadas",4,"Pasos largos con salto, sube la rodilla. Regresa trotando.",0,"rap","fbv",0,["rod"],0],
  cor:["Correr y cambiar de dirección",4,"Corre unos pasos, planta el pie y cambia. La rodilla va sobre el pie.",0,"rap","fbvtp",0,["rod"],0],
  des:["Descanso",0,"Respira y prepárate para lo que sigue.",0,"","fbvtpx",0,[],0],
  piv:["Cambios de pie sobre el balón",2,"Toca el balón con la suela, un pie y luego el otro, cada vez más rápido.",0,"bal","f",0,[],0],
  con:["Conducir en zigzag",2,"Lleva el balón entre conos o botellas, con los dos pies y por dentro y fuera.",0,"bal","f",0,[],0],
  dom:["Dominar el balón",2,"Que no caiga. Si te cuesta, deja un bote entre toques.",0,"bal","f",0,[],0],
  par:["Pases contra la pared",2,"Pasa, controla y vuelve a pasar. Cambia de pie cada 10.",0,"bal","f",0,[],0],
  giro:["Control y giro",2,"Recibe de la pared, gira con el primer toque y sal conduciendo.",0,"bal","f",1,[],0],
  tir:["Tiros a portería",3,"Coloca antes que fuerte. Usa los dos pies.",0,"bal","f",0,[],0],
  pas:["Pases en pareja a dos toques",2,"Controla y pasa. Muévete después de cada pase.",0,"bal","f",0,[],1],
  ron:["Rondo",3,"Tres o cuatro afuera pasan y uno en medio quita. Quien falla, entra.",0,"bal","f",0,[],1],
  bot:["Bote con cada mano",2,"Bajo, alto y al lado. Mira al frente, no al balón.",0,"bal","b",0,[],0],
  cam:["Cambios de mano avanzando",2,"Por enfrente, entre las piernas y por la espalda.",0,"bal","b",0,[],0],
  cer:["Tiros cerca del aro",2,"Desde cinco lugares. Aléjate un paso cuando metas 5.",0,"bal","b",0,[],0],
  lib:["Tiros libres",1,"Siempre la misma rutina antes de tirar. Cuenta cuántos metes de 10.",0,"bal","b",0,[],0],
  ban:["Bandejas por los dos lados",3,"Dos pasos y arriba. Alterna derecha e izquierda.",0,"bal","b",0,["rod"],0],
  mov:["Tiro en movimiento",3,"Bota, frena en dos tiempos y tira.",0,"bal","b",1,["rod"],0],
  dee:["Pasos de defensa",3,"Bajo, de lado, sin juntar los pies.",0,"bal","b",0,["rod"],0],
  pab:["Pases de pecho y picados",2,"En pareja, moviéndose por la cancha.",0,"bal","b",0,[],1],
  ant:["Antebrazos contra la pared",2,"Brazos juntos y rectos, empuja con las piernas. Busca 20 seguidos.",0,"bal","v",0,[],0],
  ded:["Toque de dedos",2,"Contra la pared o hacia arriba. Recibe sobre la frente.",0,"bal","v",0,["mun"],0],
  saq:["Saques",2,"De abajo o de arriba. Primero que pase, luego que caiga donde quieres.",0,"bal","v",0,["hom"],0],
  rem:["Pasos y brazo de remate",3,"Los tres pasos, salto y brazo, con o sin balón.",0,"bal","v",1,["hom","rod"],0],
  blo:["Pasos y salto de bloqueo",3,"De lado junto a la red, salta con las manos arriba. Cae en los dos pies.",0,"bal","v",1,["rod","hom"],0],
  dev:["Defensa baja",3,"Muévete a los lados y toca el piso con las dos manos.",0,"bal","v",0,["rod","lum"],0],
  aut:["Autopase",2,"Antebrazos hacia arriba, luego dedos, sin que caiga.",0,"bal","v",0,[],0],
  pel:["Peloteo en pareja",2,"Antebrazos, dedos y ataque suave, en orden.",0,"bal","v",0,[],1],
  rec:["Recibir saque",3,"Uno saca y el otro recibe hacia un punto fijo.",0,"bal","v",0,[],1],
  /* tenis (t) y pádel (p) */
  rgi:["Giros de tronco",1,"Pies firmes y raqueta enfrente. Gira despacio a cada lado.",0,"cal","tp",0,["lum"],0],
  rsp:["Brinco corto y sal",2,"Brinca bajo con los dos pies y sal dos pasos. Cambia de lado.",0,"cal","tp",0,["rod"],0],
  rro:["Hombro con liga",2,"Codo pegado al cuerpo, lleva la mano hacia afuera y regresa lento. Mitad con cada brazo.",0,"pre","tp",0,["hom"],0],
  rmu:["Muñeca con peso ligero",2,"Antebrazo apoyado y palma abajo. Sube con ayuda de la otra mano y baja lento. Mitad con cada brazo.",0,"pre","tp",0,["cod","mun"],0],
  req:["Golpe en un pie",2,"Haz tu golpe lento, sin pelota y en un pie. Mitad con cada pie.",0,"pre","tp",0,[],0],
  rde:["Derecha contra la pared",2,"Gira los hombros, pega enfrente del cuerpo y regresa al centro.",0,"raq","tp",0,[],0],
  rre:["Revés contra la pared",2,"Prepara temprano y pega enfrente. Regresa al centro.",0,"raq","tp",0,[],0],
  rvo:["Voleas contra la pared",2,"Cerca de la pared, golpe corto y raqueta arriba.",0,"raq","tp",0,[],0],
  rso:["Sombras",2,"Sin pelota: golpea, regresa al centro y ve al siguiente golpe.",0,"raq","tp",0,[],0],
  rsa:["Saques",2,"Primero que entren, luego dales más fuerza. Sin prisa entre uno y otro.",0,"raq","t",0,["hom"],0],
  rac:["Golpe y subir a la red",3,"Échate la pelota al frente, pega avanzando y termina en la red.",0,"raq","t",0,[],0],
  rsl:["Golpe cortado",2,"De arriba hacia abajo, con la raqueta un poco abierta. Que bote bajo.",0,"raq","t",1,[],0],
  psa:["Saques",2,"Bota y pega a la altura de la cintura o más abajo. Busca la esquina.",0,"raq","p",0,[],0],
  psl:["Salida de pared",2,"Echa la pelota a la pared del fondo, déjala salir y pega adelante.",0,"raq","p",0,[],0],
  pgl:["Globos",2,"De abajo hacia arriba, altos y al fondo.",0,"raq","p",0,[],0],
  pba:["Bandeja",3,"De lado y con el brazo arriba, pega con control. Con pelota o sin ella.",0,"raq","p",1,["hom"],0],
  rpe:["Peloteo cruzado",3,"En diagonal y con control. Cuenten cuántos seguidos hacen.",0,"raq","tp",0,[],1],
  rvp:["Uno en la red y uno atrás",3,"Uno volea y el otro pega desde el fondo. Cambien a la mitad.",0,"raq","tp",0,[],1],
  rpu:["Puntos desde el saque",4,"Jueguen puntos normales. Cambien quién saca.",0,"raq","tp",0,["rod"],1],
  rab:["Abanico",4,"Desde el centro, corre a tocar cada esquina y regresa.",0,"fis","tp",0,["rod"],0],
  /* box (x). Último dato: 1 = necesita gente, 2 = necesita costal. Sin sparring, ver rounds.js */
  xcu:["Cuerda",2,"Saltos bajos y de puntas. Si no tienes cuerda, haz el movimiento.",0,"cal","x",0,["rod"],0],
  xgu:["Guardia y pasos",1,"Manos arriba y un pie adelante. Muévete a todos lados sin cruzar los pies.",0,"cal","x",0,[],0],
  xla:["Lagartijas",3,"Cuerpo recto. Si te cuesta, apoya las rodillas.",0,"pre","x",0,["hom","mun","cod"],0],
  xso:["Sombra",2,"Golpea al aire, con pasos y guardia. No estires el codo hasta trabarlo.",0,"rou","x",0,[],0],
  xjr:["Jab y recto al aire",2,"Gira la cadera y regresa la mano a la cara.",0,"rou","x",0,[],0],
  xpi:["Juego de pies",2,"Entra, sal y rodea. Manos siempre arriba.",0,"rou","x",0,[],0],
  xde:["Esquivas",2,"Dobla las rodillas, no la espalda. Regresa a la guardia.",0,"rou","x",0,["rod","lum"],0],
  xco:["Combinaciones al aire",3,"Jab, recto y gancho, rápido. Muévete después de cada una.",0,"rou","x",0,[],0],
  xga:["Ganchos y uppercuts al aire",3,"Codo doblado, gira el pie y la cadera.",0,"rou","x",1,[],0],
  xrs:["Cuerda rápida",3,"Cambia de pie o sube el ritmo.",0,"rou","x",0,["rod"],0],
  xcj:["Costal: jab y recto",2,"Con vendas y guantes. Muñeca recta al pegar, sin buscar fuerza.",0,"rou","x",0,["mun","cod","hom"],2],
  xcc:["Costal: combinaciones",3,"Tres o cuatro golpes, sales y vuelves a entrar.",0,"rou","x",0,["mun","cod","hom"],2],
  xcf:["Costal: ráfagas",4,"Diez segundos rápido y diez suave, sin parar.",0,"rou","x",1,["mun","cod","hom"],2],
  xma:["Manoplas",4,"Tu compañero marca y tú pegas. Nadie tira a la cabeza.",0,"rou","x",0,["mun","cod","hom"],1],
  xes:["Esquivas en pareja",2,"Tu compañero marca lento y sin tocarte. Tú esquivas.",0,"rou","x",0,["lum"],1],
  jue:["Juego reducido",4,"Cancha chica, de 2 contra 2 a 4 contra 4, sin parar.",0,"fis","fbv",0,["rod"],1],
  vel:["Carrera fuerte",4,"En línea recta, casi a tu máximo.",0,"fis","fbvtp",0,[],0],
  sol:["Soltar",1,"Camina hasta respirar tranquilo.",0,"fin","fbvtpx",0,[],0]};}
function eqLt(k){return {fut:"f",bas:"b",vol:"v",ten:"t",pad:"p",box:"x"}[k];}
function eqEs(k){return !!eqLt(k);}
function eqRq(k){return k==="ten"||k==="pad";}
/* solo lo de ese deporte, en el orden de la lista */
function eqTipos(k){var T=eqTodos(),l=eqLt(k),o={};Object.keys(T).forEach(function(q){if(T[q][5].indexOf(l)>=0)o[q]=T[q];});return o;}
function eqBlo(b){return {cal:"Calentamiento",pre:"Fuerza y equilibrio",rap:"Carreras",bal:"Con balón",raq:"Con raqueta",rou:"Rounds",fis:"Condición",fin:"Para cerrar"}[b]||"";}
/* limpieza del plan; sin var de este archivo */
function eqSanPlan(x,o,k){if([0,1,2].indexOf(x.nv)>=0)o.nv=x.nv;if(x.fo==="tod"||x.fo==="tec"||x.fo==="fis")o.fo=x.fo;if(x.con==="s"||x.con==="e"||x.con==="c"&&k==="box")o.con=x.con;
  if(x.mia){var M=(typeof serSanMia==="function"?serSanMia:require("./series.js").serSanMia)(k,x.mia);if(M)o.mia=M;}
  if(x.arm===1&&!o.mia)o.arm=1;if(x.emb===1)o.emb=1;return o;}
function eqHs(x){var h=2166136261;for(var i=0;i<x.length;i++){h^=x.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}h=Math.imul(h^(h>>>15),2246822507);return (h^(h>>>13))>>>0;}
/* o = {k,nv,fo,con,min, i día de la semana del plan (0…), sem número de semana, z zonas que cuida, solo 1 = nada más el calentamiento} → {t,b} */
function genEquipo(o){if(o.k==="box")return (typeof genBox==="function"?genBox:require("./rounds.js").genBox)(o);
  var k=o.k,rq=eqRq(k),X=eqTipos(k),nv=[0,1,2].indexOf(o.nv)>=0?o.nv:0,z=o.z||[],e=o.con==="e",i=o.i||0,sem=o.sem||0,T=Math.max(15,Math.min(180,o.min||60))*60;
  function va(q){var x=X[q];return !!x&&x[6]<=nv&&(!x[8]||e)&&!x[7].some(function(w){return z.indexOf(w)>=0;});}
  function dur(B){return B.reduce(function(a,q){return a+q[0]*q[1].reduce(function(s,p){return s+p[1];},0);},0);}
  function con(L,d){var r=[];L.forEach(function(p){r.push(p,["des",d,"s"]);});return r;}
  /* 1. calentamiento */
  var B=[],cal=[["tro",60],["cad",60],["bra",45],["hoh",45],["lat",45],["atr",45],["rgi",45],["rsp",45]].filter(function(p){return va(p[0]);}).slice(0,rq?7:6).map(function(p){return [p[0],p[1],"s"];});
  B.push([1,cal]);
  var od=(i+sem)%2===1,F=[["pl"+nv,30],od&&k==="fut"&&va("cop")?["cop",40]:od&&k==="vol"&&va("esc")?["esc",30]:["ll"+nv,nv===2?60:40],va("nor")?["nor",30]:["pue",40],["eq"+nv,60],["se"+nv,30],od&&va("cai")?["cai",30]:["sa"+nv,30]];
  if(rq)F=[["ll"+nv,nv===2?60:40],["rro",40],od?["esc",30]:["rmu",40],["se"+nv,30],["req",60],["sa"+nv,30]];
  F=F.filter(function(p){return va(p[0]);});if(!rq&&!va("eq"+nv))F.push(["eq0",60]);
  if(F.length<4&&!F.some(function(p){return p[0]==="pue";}))F.push(["pue",40]);
  B.push([o.solo||T>=2700?2:1,con(F.map(function(p){return [p[0],p[1],"s"];}),10)]);
  B.push([1,[["tcu",30],["zan",20],["cor",20]].filter(function(p){return va(p[0]);}).map(function(p){return [p[0],p[1],"s"];})]);
  if(o.solo)return {t:"Calentamiento",b:B};
  var fin=T>=2700?180:120,L=T-dur(B)-fin,fo=o.fo||"tod",G=[];
  /* 2. condición, al final de la parte con balón */
  if((fo==="fis"||fo==="tod"&&i%2===0)&&L>=720){var tope=L*(fo==="fis"?.7:.5);
    if(va("jue")){var d=nv?240:180,r=Math.min(4,Math.floor(tope/(d+180)));if(r>=2)G.push([r,[["jue",d,"s"],["des",180,"s"]]]);}
    if(rq){var ab=va("rab")?"rab":"vel",ra=Math.min([6,8,12][nv],Math.floor((tope-120)/60));G.push([ra,[[ab,30,"s"],["des",30,"s"]]],[1,[["des",120,"s"]]]);}
    if(!G.length){var s=[12,16,20][nv],v=Math.min(2,Math.max(1,Math.floor(tope/(s*30+120))));while(s>8&&v*(s*30+120)>tope)s--;
      for(var j=0;j<v;j++)G.push([s,[["vel",15,"s"],["des",15,"s"]]],[1,[["des",120,"s"]]]);}}
  L-=dur(G);
  /* 3. con balón: cambian por día y por semana */
  var D=Object.keys(X).filter(function(q){return X[q][4]===(rq?"raq":"bal")&&va(q);}).sort(function(a,b){return eqHs(sem+"|"+i+"|"+a)-eqHs(sem+"|"+i+"|"+b);});
  var u=L>=630?180:120,m=Math.floor(L/(u+30)),c=0,vu=0;
  /* cuántos distintos y cuántas vueltas: lo que mejor llena el tiempo; si empatan, más variedad. Mínimo 3 distintos si los hay */
  for(var g=Math.min(6,D.length),g0=Math.min(3,D.length,m);g>0&&g>=g0;g--){var w=Math.min(8,Math.floor(m/g));if(w*g>c*vu){c=g;vu=w;}}
  if(c)u=Math.max(u,Math.min(300,Math.floor((L/(c*vu)-30)/30)*30));   /* lo que sobra alarga cada ejercicio, hasta 5 min */
  if(c)B.push([vu,con(D.slice(0,c).map(function(q){return [q,u,"s"];}),30)]);
  return {t:fo==="fis"?rq?"Condición y golpes":"Condición y balón":fo==="tec"||!G.length?rq?"Golpes":"Técnica con balón":"Práctica completa",b:B.concat(G,[["sol",fin,"s"]])};}
function eqListas(k){if(k==="box")return (typeof boxListas==="function"?boxListas:require("./rounds.js").boxListas)();
  var a=[0,1].map(function(i){var x=genEquipo({k:k,nv:0,fo:"tec",con:"s",min:45,i:i});x.t=i?"Técnica 2":"Técnica 1";return x;});
  var c=genEquipo({k:k,nv:0,solo:1}),f=genEquipo({k:k,nv:1,fo:"fis",con:"s",min:60}),g=genEquipo({k:k,nv:1,fo:"tod",con:"e",min:60});c.t="Solo calentamiento";f.t="Condición por tu cuenta";g.t="Práctica con más gente";return [c].concat(a,[f,g]);}

/* ===== pantalla (la misma para los seis; k = deporte) ===== */
/* textos que cambian por deporte */
function eqNv(k){return k==="box"?["Nunca he entrenado o casi nada","Entreno algunas veces al mes","Entreno cada semana"]:["Empiezo o juego de vez en cuando","Juego cada semana",eqRq(k)?"Entreno o compito cada semana":"Entreno con un equipo"];}
function eqFo(k){return {tod:"De todo",tec:k==="box"?"Técnica":eqRq(k)?"Golpes":"Técnica con balón",fis:k==="box"?"Rounds fuertes":"Condición física"};}
function eqCo(k){return k==="box"?{s:"Sin equipo",c:"Con costal",e:"Con costal y alguien más"}:{s:"Por mi cuenta",e:"Con más gente"};}
function eqEvi(k){return {fut:'El calentamiento sigue la estructura del FIFA 11+, que bajó 39 % las lesiones en fútbol (Thorborg 2017).',bas:'El calentamiento sigue la estructura del FIFA 11+. En básquet, uno parecido se asoció con 36 % menos lesiones de tobillo y rodilla en jóvenes (Emery 2022).',vol:'El calentamiento sigue la estructura del FIFA 11+. En voleibol recreativo, uno parecido mostró una tendencia a menos lesiones agudas, pero no bajó las de sobreuso (Gouttebarge 2020).'}[k]||
  (k==="box"?'Los rounds de 2 min con 1 de pausa siguen un estudio de 12 semanas donde el grupo de box mejoró su capacidad aeróbica y su presión, pero eran solo 12 personas y contra caminar no hubo diferencia clara (Cheema 2015). No incluye sparring: una hora después de tres rounds, peleadores amateurs tuvieron más errores de memoria (Di Virgilio 2019). Cuántos rounds haces, los ejercicios y su orden son elecciones prácticas.':
  'No hay prueba de que un calentamiento evite lesiones en '+(k==="ten"?'tenis: un programa hecho por cuenta propia no las bajó en 579 adultos (TennisReady).':'pádel. Lo que más se lesiona es el codo (Dahmen 2023).')+' La liga para el hombro viene de un programa que bajó 28 % los problemas de hombro en balonmano (Andersson 2017). Los intervalos de 30 s mejoraron la condición en deportes de raqueta, con pocos estudios y casi todos en jóvenes. Los golpes, su orden y sus minutos son elecciones prácticas.');}
var EQD={},EQAP=false;
function eqOn(){var P=depPlan();return ["fut","bas","vol","ten","pad","box"].some(function(k){return !!P[k];});}
function eqCfg(k){var p=depPlan()[k]||{d:[],min:60,h:""};return {k:k,d:p.d,min:p.min,h:p.h,nv:p.nv,fo:p.fo||"tod",con:p.con||"s",mia:p.mia||null,arm:p.arm,emb:p.emb};}
function eqDia(k){var d=EQD[k]||TODAY;if(ddiff(mondayOf(d),mondayOf(TODAY))!==0)d=EQD[k]=TODAY;return d;}
function eqSemN(d){return Math.max(0,Math.round(ddiff(mondayOf(d),new Date(2026,0,5))/7));}
function eqGen(c,i,d,solo){return genEquipo({k:c.k,nv:c.nv,fo:c.fo,con:c.con,min:c.min,i:i,sem:eqSemN(d),z:coZonas(["rod","hom","lum","cod","mun"]),solo:solo});}
function eqSes(k,d,solo){var c=eqCfg(k),K=c.mia?DEP_DIAS.filter(function(q){return c.mia[q];}):c.d,i=K.indexOf(KEYS[d.getDay()]),mon=mondayOf(d);
  if(i<0){i=0;for(var j=0;j<K.length;j++){if(!(coReg(addD(mon,DEP_DIAS.indexOf(K[j])),k).m>0)){i=j;break;}}}
  return solo||!c.mia?eqGen(c,i,d,solo):c.mia[K[i]];}
function eqHTML(k){var c=eqCfg(k),nom=depNom(k).toLowerCase(),A=function(a){return ' data-eq="'+k+'|'+a+'"';};
  if(c.emb)return '<div class="card norut"><h2>'+esc(depNom(k))+' en embarazo</h2><p>En el embarazo no se recomiendan los deportes con golpes o caídas. Pregúntale a tu médico qué ejercicio te conviene.</p><button type="button" class="btn ghost sm"'+A("noemb")+'>No estoy en embarazo</button></div>';
  if(c.arm)return '<div class="card norut"><h2>Arma tus prácticas de '+esc(nom)+'</h2><p>Elige tus días, tus ejercicios y cuánto dura cada uno. También puedes partir de una lista.</p><button type="button" class="btn pri"'+A("editar")+'>Armar mis sesiones</button><button type="button" class="btn ghost"'+A("app")+'>Que la app las arme</button></div>';
  if(c.nv==null&&!c.mia)return '<div class="card norut"><h2>¿Cuánto '+(k==="box"?"entrenas box":"juegas "+esc(nom))+'?</h2><p>Con esto la app te arma '+(k==="box"?"tus rounds":"calentamiento y práctica")+'. Lo puedes cambiar después.</p><div class="conv">'+eqNv(k).map(function(t,i){return '<button type="button" class="btn ghost" data-eqa="'+k+'|nv|'+i+'">'+t+'</button>';}).join("")+'</div><button type="button" class="lnk"'+A("editar")+'>Prefiero armar mis sesiones</button></div>';
  if(!c.mia&&!c.d.length)return '<div class="card norut"><h2>¿Qué días practicas '+esc(nom)+'?</h2><p>'+(eqRq(k)||k==="box"?"Elige tus días y cuánto tiempo tienes.":"El calentamiento funciona si lo haces 2 veces por semana o más.")+'</p><button type="button" class="btn pri" data-dep="abrir">Elegir días</button></div>';
  var d=eqDia(k),S=eqSes(k,d),r=coReg(d,k),fut=ddiff(d,TODAY)>0,hoy=sameDay(d,TODAY),mon=mondayOf(TODAY),K=c.d,q=KEYS[d.getDay()],h="",L=coHechas(k);
  var D=[0,1,2,3,4,5,6].map(function(i){return addD(mon,i);}).filter(function(x){return K.indexOf(KEYS[x.getDay()])>=0||sameDay(x,TODAY)||coReg(x,k).m>0;});
  h+='<div class="chips" aria-label="Día de '+esc(nom)+'">'+D.map(function(x){return '<button type="button" class="chip" data-eqd="'+k+'|'+iso(x)+'" aria-pressed="'+sameDay(x,d)+'" style="--cc:var(--ok)"><i></i>'+DAYS[x.getDay()].s+' '+x.getDate()+(sameDay(x,TODAY)?' · hoy':'')+(coReg(x,k).m>0?' ✓':'')+'</button>';}).join("")+'</div>';
  var ant=Object.keys(L).sort().reverse().filter(function(x){return x<iso(d);})[0];
  h+='<div class="wo-head" style="--dc:var(--ok)"><div class="tt"><div style="display:grid;gap:6px"><span class="eyebrow">'+DAYS[d.getDay()].n+(c.h&&K.indexOf(q)>=0?' · '+hm(mins(c.h)):'')+'</span><h1>'+esc(S.t||depNom(k))+'</h1></div></div>'+
    '<p class="wostat"><span class="stat"><b>≈'+serMin(k,S)+'</b> min</span><span>'+(c.mia?'tu rutina':eqFo(k)[c.fo].toLowerCase()+' · '+eqCo(k)[c.con].toLowerCase())+'</span></p>'+serBarras(k,S)+
    (K.length&&K.indexOf(q)<0&&!(r.m>0)?'<p class="note info">Hoy no te toca. Si practicas, se guarda hoy.</p>':'')+
    (ant?'<p class="small muted">La vez pasada ('+fmtD(ant)+'): '+[depMinTx(L[ant].m),depResumen(k,L[ant])].filter(Boolean).join(" · ")+'</p>':'')+'</div>';
  if(r.m>0)h+=eqFinHTML(k,r);
  else if(hoy)h+='<button type="button" class="btn pri yogo"'+A("guia")+'>'+ic("play")+'Empezar con guía y reloj</button>'+(k==="box"?'<button type="button" class="btn ghost"'+A("ya")+'>Ya la hice</button>':'<div class="yobt"><button type="button" class="btn ghost"'+A("cal")+'>Hoy juego: solo calentar</button><button type="button" class="btn ghost"'+A("ya")+'>Ya la hice</button></div>');
  else if(!fut)h+='<button type="button" class="btn ghost"'+A("ya")+'>Ya la hice</button>';
  if(fut)h+='<p class="note info">Vista previa: se anota cuando llegue el día.</p>';
  h+='<div class="card">'+serLista(k,S)+'</div>'+eqAjHTML(c);
  var z=coZonas(["rod","hom","lum","cod","mun"]),N={rod:"la rodilla",hom:"el hombro",lum:"la espalda baja",cod:"el codo",mun:"la muñeca"};
  h+=more("eqseg","Antes de empezar",'<p class="small muted">'+(z.length?'Marcaste que cuidas '+z.map(function(x){return N[x];}).join(" y ")+'. '+(c.mia?'':'Quité los ejercicios que más la cargan, pero ')+(c.mia?'P':'p')+'regúntale a tu médico o fisioterapeuta antes de volver a '+(k==="box"?"entrenar":"jugar")+'. ':'')+'Los ejercicios de fuerza se hacen bien antes que rápido: sube de nivel cuando te salgan sin perder la postura. Si algo duele, déjalo. Con dolor en el pecho, mareo o falta de aire rara, para y busca ayuda médica. '+(k==="box"?"Para el costal y las manoplas usa vendas y guantes, y empieza sin buscar fuerza. ":"")+'Si te golpeas la cabeza y te sientes raro, no sigas y busca ayuda médica.</p>')+
    more("eqev","De dónde sale esta práctica",'<p class="small muted">'+eqEvi(k)+(eqRq(k)||k==="box"?'':' Los programas con nórdico de isquios bajan a la mitad las lesiones de ese músculo (van Dyk 2019). El juego reducido y las carreras cortas mejoran parecido, con pocos estudios (Clemente 2021). El calentamiento original dura unos 20 min; aquí va más corto. Los ejercicios con balón, su orden y sus minutos son elecciones prácticas.')+'</p>');
  return h;}
function eqFinHTML(k,r){var T=serTipos(k),N=[],V={};
  (r.tr||[]).forEach(function(x){if(x[0]==="des")return;if(!V[x[0]])N.push(V[x[0]]=[x[0],0,0]);V[x[0]][1]+=x[1];V[x[0]][2]++;});
  return '<div class="card yofin"><b>'+ic("check")+(r.ti==="par"?'Partido guardado':k==="box"?'Entreno guardado':'Práctica guardada')+'</b><label class="eqm"><span>Minutos</span><select data-eqm="'+k+'">'+DEP_MIN.concat(DEP_MIN.indexOf(r.m)<0?[r.m]:[]).sort(function(a,b){return a-b;}).map(function(m){return '<option value="'+m+'"'+(m===r.m?' selected':'')+'>'+depMinTx(m)+'</option>';}).join("")+'</select></label><div data-eqx="'+k+'">'+depDetHTML(k,r,false)+'</div>'+
    (N.length?more("eqtr","Lo que hiciste ("+N.length+")",'<ol class="cotr eqtr">'+N.map(function(x){return '<li><span class="serp sn'+T[x[0]][1]+'"></span><b>'+T[x[0]][0]+(x[2]>1?' ×'+x[2]:'')+'</b><span>'+depMS(x[1])+'</span></li>';}).join("")+'</ol>'):'')+
    '<button type="button" class="lnk small" data-eq="'+k+'|borrar">Borrar esta sesión</button></div>';}
function eqAjHTML(c){var k=c.k,ch=function(a,v,t,on){return '<button type="button" class="chip" data-eqa="'+k+'|'+a+'|'+v+'" aria-pressed="'+on+'">'+t+'</button>';},A=function(a){return ' data-eq="'+k+'|'+a+'"';};
  if(c.mia)return '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn ghost sm"'+A("editar")+'>Editar mis sesiones</button><button type="button" class="btn ghost sm"'+A("app")+'>Que la app las arme</button></div>';
  return more("eqaj","Ajustar mi práctica",'<div class="yoaj"><button type="button" class="btn ghost sm"'+A("editar")+'>Armarla a mi gusto</button><span class="eyebrow">'+(k==="box"?"Qué tienes":"Con quién")+'</span><div class="chips">'+Object.keys(eqCo(k)).map(function(q){return ch("con",q,eqCo(k)[q],c.con===q);}).join("")+'</div>'+
    '<span class="eyebrow">Nivel</span><div class="chips">'+eqNv(k).map(function(t,i){return ch("nv",i,t,c.nv===i);}).join("")+'</div><span class="eyebrow">Qué buscas</span><div class="chips">'+Object.keys(eqFo(k)).map(function(q){return ch("fo",q,eqFo(k)[q],c.fo===q);}).join("")+'</div>'+
    '<span class="eyebrow">Minutos</span><div class="chips">'+[30,45,60,75,90].map(function(m){return ch("min",m,m,c.min===m);}).join("")+'</div><button type="button" class="btn ghost sm" data-dep="abrir">Cambiar días y hora</button></div>');}
function eqPonMia(k){return function(p,D){coPonMia(p,D,k);};}
function eqEdita(k){var c=eqCfg(k),D={};if(c.mia)D=c.mia;else if(c.nv!=null&&!c.arm)c.d.forEach(function(q,i){D[q]=eqGen(c,i,TODAY);});
  serAbrir({k:k,tt:"Mis sesiones",D:D,L:eqListas(k),dia:KEYS[eqDia(k).getDay()],fin:function(N){coSet(function(p){coPonMia(p,N,k);},k);toast("Sesiones guardadas");
    if(c.arm&&PF.BV){var o=sget("perfil"),p=o&&o.p?JSON.parse(JSON.stringify(o.p)):null;if(p&&p.BV&&ardAjusta(p)){sput("perfil",{p:p});setTimeout(function(){location.reload();},500);return;}}
    renderEntreno();}});}
(function(){if(typeof document==="undefined")return;var v=$("v-entreno");if(!v)return;
  v.addEventListener("click",function(e){var b,t=e.target,re=function(){renderEntreno();},q;
    if((b=t.closest("[data-eqd]"))){q=b.dataset.eqd.split("|");EQD[q[0]]=fromIso(q[1]);re();return;}
    if((b=t.closest("[data-eqa]"))){q=b.dataset.eqa.split("|");coSet(function(p){if(q[1]==="fo"||q[1]==="con")p[q[1]]=q[2];else if(q[1]==="nv")coNivel(p,+q[2]);else p[q[1]]=+q[2];},q[0]);re();return;}
    if(!(b=t.closest("[data-eq]")))return;q=b.dataset.eq.split("|");var k=q[0],a=q[1],d=eqDia(k);
    if(a==="guia"||a==="cal"){var S=eqSes(k,TODAY,a==="cal"?1:0);gpsAbrir(k,{t:S.t,b:S.b,ng:1,ti:a==="cal"?"par":"ent"});return;}
    if(a==="editar"){eqEdita(k);return;}
    if(a==="ya"){var r=coReg(d,k);r.m=serMin(k,eqSes(k,d));r.ti="ent";coPon(d,r,k);if(typeof sfx==="function")sfx("ejercicio");toast(k==="box"?"Entreno guardado.":"Práctica guardada.");}
    if(a==="borrar"){if(b.dataset.seg!=="1"){b.dataset.seg="1";b.textContent="Toca otra vez para borrarla";return;}coPon(d,{m:0},k);}
    if(a==="noemb")coSet(function(p){delete p.emb;},k);
    if(a==="app"){if(!EQAP&&!eqCfg(k).arm){EQAP=true;b.textContent="¿Seguro? Se borran las sesiones que armaste. Toca otra vez";return;}EQAP=false;coSet(function(p){delete p.mia;delete p.arm;},k);}
    re();});
  v.addEventListener("change",function(e){var t=e.target,k=t.dataset.eqm,x=t.closest("[data-eqx]"),r;
    if(k){r=coReg(eqDia(k),k);r.m=+t.value;coPon(eqDia(k),r,k);renderEntreno();return;}
    if(x&&t.dataset.dpf){k=x.dataset.eqx;var f=t.dataset.dpf.split("|")[1],d=eqDia(k),n=t.value===""?null:f==="ti"||f==="r"?t.value:parseInt(t.value,10);r=coReg(d,k);if(n==null||typeof n==="number"&&!isFinite(n))delete r[f];else r[f]=n;coPon(d,r,k);renderEntreno();}});
  document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-fut],[data-bas],[data-vol],[data-ten],[data-pad],[data-box]");if(b){var k=["fut","bas","vol","ten","pad","box"].filter(function(q){return b.dataset[q];})[0];YOT=k;EQD[k]=sameDay(mondayOf(selDay),mondayOf(TODAY))?selDay:TODAY;show("entreno");}});
})();
if(typeof module!=="undefined")module.exports={eqTodos:eqTodos,eqTipos:eqTipos,eqBlo:eqBlo,eqEs:eqEs,eqSanPlan:eqSanPlan,eqHs:eqHs,genEquipo:genEquipo,eqListas:eqListas};
