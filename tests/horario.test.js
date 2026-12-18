/* Pruebas de tu horario (src/horario.js): horas sugeridas de comida y gym. Correr: node tests/horario.test.js */
var H=require("../src/horario.js");
var n=0,f=[];function ok(c,m){n++;if(!c)f.push(m);}
var M=H.horM;
function dentro(t,b){return b.some(function(x){return !x[3]&&M(t)>=M(x[0])&&M(t)<M(x[1]);});}
var ORD=["des","pre","com","cen"];
/* 1. día libre, prefiere tarde */
var r=H.horSug({w:"7:00",s:"23:00",b:[],ord:ORD,gym:75,pref:"tar"});
ok(r.g&&M(r.g)>=900&&M(r.g)<=1020,"tarde: gym entre 15 y 17 h, salió "+r.g);
ok(r.hr.des==="7:30","desayuno 30 min después de despertar: "+r.hr.des);
ok(M(r.hr.cen)<=M("20:30")&&M(r.hr.cen)>=M(r.g)+75,"cena después del gym y 2.5 h antes de dormir: "+r.hr.cen);
ok(M(r.hr.pre)<=M(r.g)-45&&M(r.hr.pre)>=M(r.g)-120,"pre-entreno 45 a 120 min antes: "+r.hr.pre+" gym "+r.g);
ok(!Object.keys(r.warn).length,"sin avisos");
/* 2. mañana, con clases donde no se come */
var b=[["9:00","13:00","Clases",0],["16:00","19:00","Trabajo",0]];
r=H.horSug({w:"6:30",s:"22:30",b:b,ord:ORD,gym:60,pref:"man"});
ok(r.g&&!b.some(function(x){return M(r.g)<M(x[1])+15&&M(r.g)+60+15>M(x[0]);}),"gym fuera de los bloques (con 15 min de margen): "+r.g);
ORD.forEach(function(k){ok(!dentro(r.hr[k],b),k+" no cae en un bloque: "+r.hr[k]);});
ok(M(r.hr.com)>=M("13:00"),"la comida después de clases: "+r.hr.com);
/* 3. bloque donde sí se come: puede caer adentro */
var b2=[["8:00","15:00","Hospital",1]];
r=H.horSug({w:"6:00",s:"22:00",b:b2,ord:["des","col","com","cen"],gym:0,pref:"igual"});
ok(r.g===null,"sin entreno no hay gym");
ok(!Object.keys(r.warn).length,"en un bloque donde se come no hay aviso");
/* 4. hora del gym fija (a mano): las comidas se acomodan */
r=H.horSug({w:"7:00",s:"23:00",b:[],ord:ORD,gym:80,gfix:"19:00",pref:"man"});
ok(r.g==="19:00","respeta la hora fija del gym");
ok(M(r.hr.cen)>=M("20:20")&&M(r.hr.cen)<=M("22:00"),"cena después de entrenar a las 19: "+r.hr.cen);
ok(M(r.hr.pre)<=M("18:15"),"pre-entreno antes de las 18:15: "+r.hr.pre);
/* 4b. una comida a mano: se queda y las demás se acomodan en orden */
r=H.horSug({w:"7:00",s:"23:00",b:[],ord:["des","col","com","pre","cen"],gym:60,pref:"noc",fix:{com:"16:00"}});
ok(r.hr.com==="16:00","respeta la comida a mano");
ok(M(r.hr.col)>M(r.hr.des)&&M(r.hr.col)<M(r.hr.com)&&M(r.hr.cen)>M(r.hr.com),"desayuno, colación, comida y cena en orden: "+JSON.stringify(r.hr));
/* 4c. el pre-entreno queda 45 a 150 min antes del gym cuando cabe */
[["man",[]],["tar",[["9:00","14:00","Trabajo",0]]],["noc",[]]].forEach(function(c){var x=H.horSug({w:"7:00",s:"23:00",b:c[1],ord:["des","pre","com","cen"],gym:60,pref:c[0]});
  if(M(x.g)-M(x.hr.des)>=105)ok(M(x.g)-M(x.hr.pre)>=45&&M(x.g)-M(x.hr.pre)<=150,"pre-entreno antes del gym "+c[0]+": "+x.hr.pre+" gym "+x.g);});
/* 5. día lleno: sin hueco avisa */
var b3=[["7:30","21:30","Guardia",0]];
r=H.horSug({w:"6:00",s:"23:00",b:b3,ord:ORD,gym:60,pref:"igual"});
ok(r.g&&M(r.g)>=M("21:30"),"gym al final si no hay otro hueco: "+r.g);
ok(Object.keys(r.warn).length>0||ORD.every(function(k){return !dentro(r.hr[k],b3);}),"si una comida no cabe, avisa");
/* 6. todas las horas son válidas y distintas */
[["man",[]],["noc",b],["igual",b2]].forEach(function(c){var x=H.horSug({w:"7:00",s:"23:30",b:c[1],ord:["des","col","com","pre","cen"],gym:70,pref:c[0]});
  var v=Object.keys(x.hr).map(function(k){return x.hr[k];});ok(v.every(function(t){return M(t)!=null;}),"horas válidas "+c[0]);
  ok(new Set(v).size===v.length,"sin dos comidas a la misma hora "+c[0]+": "+v.join(","));
  var s=v.map(M).sort(function(a,b){return a-b;});for(var i=1;i<s.length;i++)ok(s[i]-s[i-1]>=60,"al menos 1 h entre comidas "+c[0]+": "+v.join(","));});
/* 7. horVal limpia lo que llega */
var v=H.horVal({desde:"2027-01-11",hasta:"2026-01-01",pref:"x",d:{lun:{w:"25:00",s:"6:00",b:[["10:00","9:00","mal"],["8:00","9:30","<b>Clase</b>",1],"x"]}},m:{lun:{des:"8:00",gym:"aa",zz:"9:00"}}});
ok(v.hasta==="","hasta antes de desde se quita");
ok(v.pref==="igual","preferencia desconocida → me da igual");
ok(v.d.lun.w==="7:00"&&M(v.d.lun.s)>M(v.d.lun.w),"horas inválidas se corrigen");
ok(v.d.lun.b.length===1&&v.d.lun.b[0][2]==="bClase/b"&&v.d.lun.b[0][3]===1,"bloques inválidos fuera y texto limpio: "+JSON.stringify(v.d.lun.b));
ok(v.m.lun.des==="8:00"&&!v.m.lun.gym&&!v.m.lun.zz,"solo horas a mano válidas");
ok(H.horVal(null)===null&&H.horVal({})===null,"sin horario → null");
ok(Object.keys(v.d).length===7,"los 7 días");
console.log(n+" pruebas, "+f.length+" fallas");f.forEach(function(x){console.log(" ✗ "+x);});if(f.length)process.exit(1);
