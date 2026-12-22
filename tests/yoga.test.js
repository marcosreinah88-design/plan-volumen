/* Pruebas de yoga (src/yoga.js): biblioteca, generador y limpieza. Correr: node tests/yoga.test.js */
var Y=require("../src/yoga.js"),D=require("../src/deportes.js"),G=require("../src/gen-dieta.js"),P=require("../src/platillos.js");
var n=0,f=[];function ok(c,m){n++;if(!c)f.push(m);}
var X={};Y.YOP.forEach(function(p){ok(!X[p.id],"id repetido "+p.id);X[p.id]=p;
  ok(/^[a-z0-9-]{3,14}$/.test(p.id)&&p.n&&p.c&&/^(ini|pie|fue|sue|fin)$/.test(p.b)&&/^(mov|est|fza|fin)$/.test(p.t)&&p.z.every(function(z){return Y.YOZN[z];}),"postura completa: "+p.id);
  ok(/H\d/.test(p.g)&&p.g.split("|").every(function(q){return /^(T|[HBLAM][\d. ]+)$/.test(q);})&&(p.g.match(/\d+/g)||[]).every(function(v){return +v<=120;}),"dibujo dentro del cuadro: "+p.id);});
ok(!Y.YOP.some(function(p){return /cabeza|loto|parado de hombros/i.test(p.n);}),"sin paradas de cabeza, de hombros ni loto");
/* todas las combinaciones de nivel, enfoque, tiempo, día y zonas */
var Z=Object.keys(Y.YOZN),ZS=[];for(var i=0;i<32;i++)ZS.push(Z.filter(function(q,j){return i>>j&1;}));
[0,1,2].forEach(function(nv){Object.keys(Y.YOFO).forEach(function(fo){[10,15,20,30,45,60,75,180].forEach(function(min){[0,3].forEach(function(dia){ZS.forEach(function(z){
  var o={min:min,nv:nv,fo:fo,z:z,no:["perro"],dia:dia},r=Y.genYoga(o),t=[nv,fo,min,dia,z.join("+")].join(" "),ids=r.it.map(function(x){return x.id;});
  ok(r.seg<=Math.min(75,min)*60+30,"no se pasa del tiempo: "+t+" → "+r.seg);
  ok(ids.length>=3&&ids[0]==="respira"&&ids[ids.length-1]==="savasana","empieza respirando y cierra con descanso: "+t);
  ok(ids.every(function(q,i){var p=X[q];return ids.indexOf(q)===i&&p.nv<=nv&&q!=="perro"&&!p.z.some(function(a){return z.indexOf(a)>=0;});}),"solo su nivel, sin zonas que cuida, sin lo que quitó, sin repetir: "+t);
  ok(r.it.every(function(x){return X[x.id].t!=="est"||x.s>=10&&x.s<=30&&x.s*x.r<=60;}),"estirar 10–30 s y hasta 60 s: "+t);
  if(!z.length&&min>=15&&min<=60)ok(r.seg>=min*60*(min>45?.7:.8),"llena el tiempo: "+t+" → "+r.seg);
});});});});});
var A=Y.genYoga({min:30,nv:1,fo:"eq",dia:0});ok(JSON.stringify(A)===JSON.stringify(Y.genYoga({min:30,nv:1,fo:"eq",dia:0})),"mismas respuestas, misma rutina");
ok(JSON.stringify(A)!==JSON.stringify(Y.genYoga({min:30,nv:1,fo:"eq",dia:1})),"otro día, otra rutina");
var ps=Y.yoPasos(A,["respira"]);ok(ps.length&&ps.every(function(x){return x.id!=="respira";})&&A.it.slice(1).every(function(x){return ps.filter(function(q){return q.id===x.id;}).length===x.r*(x.l?2:1)&&ps.filter(function(q){return q.id===x.id&&q.ult;}).length===1;}),"la guía da cada lado y vuelta, y salta lo hecho");
/* limpieza y registro */
var q=D.depSanPlan({yog:{d:["lun"],min:30,nv:1,fo:"fle",z:["rod","x"],no:["perro","<b>"],emb:1,otro:2},nat:{d:["mar"],nv:2}});
ok(JSON.stringify(q.yog)==='{"d":["lun"],"min":30,"h":"","nv":1,"fo":"fle","z":["rod"],"no":["perro"],"emb":1}'&&q.nat.nv===undefined,"plan de yoga limpio: "+JSON.stringify(q));
ok(JSON.stringify(D.depSanPlan({yog:{nv:7,fo:"toString",z:"rod"}}).yog)==='{"d":[],"min":60,"h":""}',"valores raros fuera");
var s=D.depSanSes("yog",{m:20,e:3,ys:["perro","perro",5,"<i>"],yt:12});ok(JSON.stringify(s)==='{"m":20,"e":3,"ys":["perro"],"yt":12}',"sesión limpia: "+JSON.stringify(s));
ok(D.depResumen("yog",s)==="1 de 12 posturas · esfuerzo 3","resumen: "+D.depResumen("yog",s));
ok(!D.depSanSes("nat",{m:20,ys:["perro"]}).ys,"las posturas solo van en yoga");
/* dieta con deportes */
var b={sexo:"h",edad:30,peso:70,estatura:175,nivel:0,dias:0,objetivo:"mantener",comidas:3,polvo:true};
function gd(x){return G.genDieta(Object.assign({},b,x),P);}
var g0=gd({}),g1=gd({deps:{yog:{d:["lun","mie","vie"],min:60}}}),g2=gd({deps:{fut:{d:["mar","jue"],min:90}}}),g3=gd({deps:{otr:{d:["lun"],min:60}}});
ok(g1.get-g0.get===39,"yoga 3 h: (2.3−1)×70×3/7 = 39 kcal al día: "+(g1.get-g0.get));
ok(g2.get-g0.get===180,"fútbol 3 h: (7−1)×70×3/7 = 180: "+(g2.get-g0.get));
ok(g3.get===g0.get,"otro deporte no se suma");
var g4=gd({objetivo:"ganar",sinGym:true}),g5=gd({objetivo:"ganar",dias:3});ok(g4.ritmo===0&&g4.notas.some(function(x){return /entrenar fuerza/.test(x);})&&g5.ritmo===0.5,"sin pesas no hay superávit y lo dice; con gym, igual que antes");
console.log(f.length?"FALLAS ("+f.length+" de "+n+"):\n"+f.slice(0,25).join("\n"):"yoga: "+n+" pruebas bien");process.exit(f.length?1:0);
