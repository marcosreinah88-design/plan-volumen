/* Pruebas del generador de rutina (src/gen-rutina.js). Correr: node tests/gen-rutina.test.js
   Prueba miles de combinaciones de respuestas (días, minutos, nivel, lugar, equipo de casa, molestias, énfasis, "no quiero")
   y revisa los filtros duros, el tiempo, la frecuencia, el volumen, la forma de PF.RUT y que el resultado no cambie. */
var B=require("../src/biblioteca.js"),G=require("../src/gen-rutina.js");
var EJ={};B.EJX.forEach(function(e){EJ[e.id]=e;});
var n=0,fallas=[],corridas=0;
function ok(c,msg){n++;if(!c&&fallas.length<60)fallas.push(msg);else if(!c)fallas.push("…");}
function deGrupo(e,g){return e.m.some(function(k){return G.GR_MUS[g].indexOf(k)>=0;});}
var DIAS=[2,3,4,5,6],MIN=[30,45,60,90,120],NIV=[0,1,2];
var LUG=[{lugar:"gym"},{lugar:"casa"},{lugar:"casa",extra:["ban"]},{lugar:"casa",extra:["ban","dom"]}];
var ZON=[[],["rod"],["hom"],["lum"],["rod","lum"],["cod","mun"]];
var ENF=[null,"Bíceps","Glúteos","Pantorrilla"];
var maxSobra=0;

DIAS.forEach(function(d){MIN.forEach(function(mi){NIV.forEach(function(nv){LUG.forEach(function(L){ZON.forEach(function(z){ENF.forEach(function(en){
  var o={dias:d,min:mi,nivel:nv,lugar:L.lugar,extra:L.extra,zonas:z,enfasis:en,desde:"2027-01-04"};
  if(corridas%3)o.semilla=corridas;  /* 2 de cada 3 con semilla: las reglas se cumplen igual */
  var tag=JSON.stringify(o);
  var r=G.genRutina(o,B);corridas++;
  var eq=L.lugar==="casa"?B.EJEQ.casa.concat(L.extra||[]):B.EJEQ.gym;
  /* forma de PF.RUT */
  ok(r.desde==="2027-01-04",tag+": desde");
  ok(JSON.stringify(Object.keys(r.dias))===JSON.stringify(G.GR_DIAS[d]),tag+": días de la semana");
  ok(Object.keys(r.dias).every(function(k){return r.dias[k].ex.every(function(e){return e.note===G.GR_RIR;});}),tag+": nota 1–2 reps del fallo");
  ok(r.ocu.length===Math.min(4,d)&&r.ocu.every(function(k){return r.dias[k];}),tag+": días del modo ocupado");
  ok(r.sup.length>=1&&r.sup.length<=6&&r.sup.every(function(x){return /^2 × /.test(x.sr)&&EJ[x.id];}),tag+": modo supervivencia");
  var usoDias={};
  Object.keys(r.dias).forEach(function(k){
    var dia=r.dias[k],ser=0,vistos={},aislado=false;
    ok(typeof dia.t==="string"&&dia.t.length>2,tag+" "+k+": falta título");
    ok(dia.ex.length>0,tag+" "+k+": día vacío");
    dia.ex.forEach(function(x){
      var e=EJ[x.id];
      ok(!!e,tag+" "+k+": "+x.id+" no está en la biblioteca");if(!e)return;
      ok(B.ejPuede(e,eq),tag+" "+k+": "+x.id+" pide equipo que no tiene");
      ok(nv===2||e.nv===1,tag+" "+k+": "+x.id+" es de nivel 2");
      ok(!e.z.some(function(q){return z.indexOf(q)>=0;}),tag+" "+k+": "+x.id+" carga una zona con molestia");
      ok(!vistos[x.id],tag+" "+k+": "+x.id+" repetido en el día");vistos[x.id]=1;
      var m=x.sr.match(/^(\d) × \d+–\d+( s)?$/);
      ok(!!m,tag+" "+k+": series mal escritas "+x.sr);
      var s=m?+m[1]:0;ok(s>=2&&s<=4,tag+" "+k+": "+s+" series en "+x.id);ser+=s;
      ok(x.rest===(e.t==="b"?"2–3 min":"90 s"),tag+" "+k+": descanso de "+x.id);
      ok(x.n===e.n&&Array.isArray(x.img),tag+" "+k+": nombre o imagen de "+x.id);
      ok(!(aislado&&e.t==="b"),tag+" "+k+": básico después de aislado");if(e.t!=="b")aislado=true;
      Object.keys(G.GR_MUS).forEach(function(g){if(deGrupo(e,g))usoDias[g]=(usoDias[g]||{}),usoDias[g][k]=1;});
    });
    ok(G.MIN_CAL+ser*G.MIN_SERIE<=mi,tag+" "+k+": no cabe en "+mi+" min ("+ser+" series)");
    ok(dia.min<=mi,tag+" "+k+": dice "+dia.min+" min");
  });
  /* volumen: nunca muy por encima de la meta. Glúteos y abdomen se cuentan aparte: los suman como ayuda sentadillas,
     bisagras, lagartijas y press de pie, y eso no es trabajo directo */
  Object.keys(G.GR_MUS).forEach(function(g){
    var meta=(g==="Pantorrilla"||g==="Abdomen"?G.META_CH:G.META)[nv]+(en===g?3:0);
    var aparte=g==="Glúteos"||g==="Abdomen";
    if(!aparte)maxSobra=Math.max(maxSobra,r.vol[g]-meta);
    ok(aparte||r.vol[g]<=meta+4.5,tag+": "+g+" con "+r.vol[g]+" series (meta "+meta+")");
  });
  /* lo que falta tiene razón y de verdad no hay opción; lo corto se reporta */
  r.faltan.forEach(function(f){
    ok(["equipo","nivel","zona","no"].indexOf(f.por)>=0,tag+": razón rara "+f.por);
    ok(!usoDias[f.g],tag+": "+f.g+" está en faltan pero tiene ejercicio");
  });
  ok(Array.isArray(r.cortos),tag+": falta cortos");
  /* frecuencia: con 60 min o más, cada grupo grande con opción sale en 2 días o más (Schoenfeld 2016) */
  if(mi>=60)["Pecho","Espalda","Cuádriceps","Isquiotibiales"].forEach(function(g){
    if(r.faltan.some(function(f){return f.g===g;}))return;
    ok(Object.keys(usoDias[g]||{}).length>=2,tag+": "+g+" solo "+Object.keys(usoDias[g]||{}).length+" día(s)");
  });
  /* mismas respuestas, misma rutina */
  ok(JSON.stringify(G.genRutina(o,B))===JSON.stringify(r),tag+": cambia al repetir");
});});});});});});

/* casos puntuales */
function gen(o){return G.genRutina(o,B);}
var r1=gen({dias:4,min:75,nivel:1,lugar:"gym",zonas:["rod"]});
ok(r1.faltan.some(function(f){return f.g==="Cuádriceps"&&f.por==="zona";}),"rodilla: cuádriceps debe ir a un profesional");
var r2=gen({dias:3,min:60,nivel:0,lugar:"casa"});
ok(!r2.faltan.length,"casa sin banco: debe haber opción para todo (faltan "+JSON.stringify(r2.faltan)+")");
var base=gen({dias:3,min:60,nivel:0,lugar:"gym"}),quita=base.dias.lun.ex[0].id;
var r3=gen({dias:3,min:60,nivel:0,lugar:"gym",no:[quita]});
ok(Object.keys(r3.dias).every(function(k){return r3.dias[k].ex.every(function(x){return x.id!==quita;});}),"lista de no: sigue saliendo "+quita);
var r4=gen({dias:3,min:30,nivel:0,lugar:"casa",extra:["ban"]});
ok(r4.cortos.length>0,"30 min y 3 días debe avisar que algo queda corto");
var r5=gen({dias:9,min:500,nivel:7,lugar:"luna"});
ok(Object.keys(r5.dias).length===6&&Object.keys(r5.dias).every(function(k){return r5.dias[k].min<=120;}),"valores fuera de rango se acotan");
var r6=gen({dias:6,min:90,nivel:2,lugar:"gym",enfasis:"Bíceps"}),r7=gen({dias:6,min:90,nivel:2,lugar:"gym"});
ok(r6.vol["Bíceps"]>r7.vol["Bíceps"],"énfasis en bíceps debe subir sus series");
/* la semilla cambia ejercicios equivalentes y repetirla da lo mismo */
var s1=gen({dias:4,min:60,nivel:1,lugar:"gym",semilla:1}),s2=gen({dias:4,min:60,nivel:1,lugar:"gym",semilla:2});
ok(JSON.stringify(s1)!==JSON.stringify(s2),"otra semilla debe dar otros ejercicios");
ok(JSON.stringify(gen({dias:4,min:60,nivel:1,lugar:"gym",semilla:1}))===JSON.stringify(s1),"misma semilla, misma rutina");

if(fallas.length){console.error("FALLAS ("+fallas.length+" de "+n+"):\n - "+fallas.join("\n - "));process.exit(1);}
console.log("gen-rutina: "+corridas+" combinaciones, "+n+" revisiones, todo bien (máximo sobre la meta: "+maxSobra+" series)");
