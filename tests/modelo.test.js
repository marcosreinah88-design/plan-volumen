/* «Cómo hacerlo» (23 dic 2026): cada ejercicio de la biblioteca tiene modelo, pasos y, si cita un estudio, su enlace; los archivos de ex/
   están al día; ninguna pose se rompe y las manos y los pies llegan a donde deben.  node tests/modelo.test.js */
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..'),lee=f=>fs.readFileSync(path.join(R,f),'utf8');
let n=0;const ok=(b,t)=>{if(!b){console.error('FALLA: '+t);process.exit(1);}n++;};
const L=require('../src/modelo.js'),armar=require('../src/modelo/armar.js'),B={};vm.createContext(B);vm.runInContext(lee('src/biblioteca.js'),B);
const crudo=lee('ex/modelos.json'),D=JSON.parse(crudo),C=JSON.parse(lee('ex/cuerpo.json'));
ok(armar()===crudo,'ex/modelos.json está al día (node src/modelo/armar.js y python3 build.py)');
const ids=B.EJX.map(e=>e.id);
ids.forEach(i=>ok(D.m[i],'tiene modelo: '+i));ok(D.m['ext-cuadriceps-45'],'cuádriceps solo de 90 a 45');
ok(Object.keys(D.m).every(i=>ids.includes(i)||i==='ext-cuadriceps-45'),'no sobran modelos');
/* textos: cortos, completos y con las palabras de CONTEXTO.md › Textos */
Object.keys(D.m).forEach(i=>{const t=D.m[i].t;ok(t&&t.p.length>=3&&t.p.length<=4&&t.ojo,'pasos y cuidado: '+i);
  t.p.concat(t.ojo).forEach(x=>{ok(x.length>=8&&x.length<=150&&/[.]$/.test(x),'texto corto y con punto en '+i+': '+x);
    ok(!/deload|warm|\bcore\b|\brom\b|teléfono|al fallo|→|[<>"]/i.test(x),'vocabulario en '+i+': '+x);});
  if(t.e)ok(D.ev[t.e],'estudio de '+i);});
Object.values(D.ev).forEach(v=>ok(v.t&&/\b(19|20)\d\d\b/.test(v.f)&&/^https:\/\/[^\s"<>]+$/.test(v.u),'estudio con año y enlace: '+v.f));
/* cuerpo */
const S=L.huesos(C);ok(C.huesos.length===28,'28 huesos');
Object.keys(B.EJX.reduce((o,e)=>{e.m.concat(e.s).forEach(m=>o[m]=1);return o;},{})).forEach(m=>ok(C.mus.includes(m),'el cuerpo pinta el músculo '+m));
/* poses: sin NaN, manos y pies a su lugar, nada bajo el piso y el movimiento da la vuelta sin brincos */
const num=v=>typeof v!=='number'||isFinite(v),sano=o=>Array.isArray(o)?o.every(sano):o&&typeof o==='object'?Object.values(o).every(sano):num(o);
Object.keys(D.m).forEach(i=>{const d=L.abre(D.m[i]);ok(d,'abre '+i);const T=d.s.reduce((a,b)=>a+b,0);let fin=null,ini=null;
  for(let k=0;k<=12;k++){const q=L.cuadro(d,T*k/12*.9999),X=L.pose(S,q.P);ok(sano(X.b)&&sano(q.P),'sin NaN: '+i);
    ['L','R'].forEach(s=>{ok(!(X.m[s].err>.055),'la mano llega en '+i+': '+X.m[s].err);ok(!(X.m['t'+s]>.03),'el pie llega en '+i+': '+X.m['t'+s]);});
    Object.keys(X.b).forEach(h=>ok(X.b[h].p[1]>-.03,'nada bajo el piso en '+i+': '+h));
    const P=L.piezas(d.eq||[],X,q.P);ok(sano(P.map(z=>[z.a,z.b])),'equipo sano: '+i);
    if(!k)ini=X;fin=X;}
  if(!d.fijo)ok(Object.keys(ini.b).every(h=>L_(ini.b[h].p,fin.b[h].p)<.02),'vuelve al inicio sin brinco: '+i);});
function L_(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);}
/* no hace más lenta la apertura: no van dentro de index.html ni se bajan al instalar */
const html=lee('index.html'),sw=lee('sw.js');
ok(!html.includes('"huesos":[')&&!html.includes(D.m.plancha.t.p[0]),'el cuerpo y los pasos no van en index.html');
const crypto=require('crypto'),v=crypto.createHash('sha1').update(Buffer.concat([fs.readFileSync(R+'/ex/cuerpo.json'),Buffer.from([0]),fs.readFileSync(R+'/ex/modelos.json')])).digest('hex').slice(0,10);
ok(html.includes('var MD_V="'+v+'"')&&sw.includes('.json?v='+v),'index.html y sw.js piden la huella de estos archivos');
ok(!/cuerpo|modelos/.test(sw.match(/FILES=\[[^\]]*\]/)[0]),'no se bajan al instalar');
/* la rutina de ejemplo: cada ejercicio con historial propio encuentra su modelo */
ok(new Set(B.EJX.flatMap(e=>e.mx||[])).has('extension-de-cuadriceps-solo-de-90-a-45'),'el id especial sigue en la biblioteca');
console.log('ok',n);
