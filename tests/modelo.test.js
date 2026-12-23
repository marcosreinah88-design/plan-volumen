/* «Cómo hacerlo» (23 dic 2026): cada ejercicio de la biblioteca tiene modelo, pasos y, si cita un estudio, su enlace; los archivos de ex/
   están al día; ninguna pose se rompe y las manos y los pies llegan a donde deben.  node tests/modelo.test.js */
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..'),lee=f=>fs.readFileSync(path.join(R,f),'utf8');
let n=0;const ok=(b,t)=>{if(!b){console.error('FALLA: '+t);process.exit(1);}n++;};
const L=require('../src/modelo.js'),armar=require('../src/modelo/armar.js'),B={};vm.createContext(B);vm.runInContext(lee('src/biblioteca.js'),B);
const crudo=lee('ex/modelos.json'),D=JSON.parse(crudo),C=JSON.parse(lee('ex/cuerpo.json'));
ok(armar()===crudo,'ex/modelos.json está al día (node src/modelo/armar.js y python3 build.py)');
const ids=B.EJX.map(e=>e.id);
ids.forEach(i=>ok(D.m[i],'tiene modelo: '+i));ok(D.m['ext-cuadriceps-45'],'cuádriceps solo de 90 a 45');
/* yoga, deportes y modo viaje: cada postura, ejercicio, estilo y movimiento de su lista tiene el suyo (dp-des es el descanso) */
const YO=require('../src/yoga.js').YOP,EQ=require('../src/equipo.js').eqTodos(),SE=require('../src/series.js').serEst('nat'),VJ=require('../src/viaje.js').VJE;
const otros=[].concat(YO.map(p=>'yo-'+p.id),Object.keys(EQ).filter(k=>k!=='des').map(k=>'dp-'+k),Object.keys(SE).map(k=>'na-'+k),Object.keys(VJ).map(k=>'vj-'+k),['co-correr','co-caminar','bi-bici']);
otros.forEach(i=>ok(D.m[i],'tiene modelo: '+i));
ok(Object.keys(D.m).every(i=>ids.includes(i)||otros.includes(i)||i==='ext-cuadriceps-45'),'no sobran modelos');
Object.keys(D.m).forEach(i=>{const m=D.m[i];if(m.de)ok(D.m[m.de]&&!D.m[m.de].de&&!m.k,'usa el movimiento de otro que existe: '+i);});
const MU=Object.keys(vm.runInNewContext('('+lee('src/app.js').match(/var MUSN=(\{[^}]*\})/)[1]+')'));
otros.forEach(i=>{const m=D.m[i];['mp','ms','me'].forEach(q=>(m[q]||[]).forEach(k=>ok(MU.includes(k),'músculo conocido en '+i+': '+k)));});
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
/* cic = movimiento seguido: entre pose y pose la mano puede ir un poco más lejos de su trayectoria (.10); en cada pose, igual que en gym */
Object.keys(D.m).filter(i=>!D.m[i].de).forEach(i=>{const d=L.abre(D.m[i]);ok(d,'abre '+i);const T=d.s.reduce((a,b)=>a+b,0);let fin=null,ini=null;
  const en=d.cic?d.s.reduce((a,x)=>a.concat(a[a.length-1]+x),[0]).slice(0,-1).map(t=>[t+1e-6,1]):[],ts=en.concat([...Array(13)].map((_,k)=>[T*k/12*.9999,!d.cic]));
  for(let k=0;k<ts.length;k++){const q=L.cuadro(d,ts[k][0]),X=L.pose(S,q.P);ok(sano(X.b)&&sano(q.P),'sin NaN: '+i);
    ['L','R'].forEach(s=>{ok(!(X.m[s].err>(ts[k][1]?.055:.10)),'la mano llega en '+i+': '+X.m[s].err);ok(!(X.m['t'+s]>(ts[k][1]?.03:.07)),'el pie llega en '+i+': '+X.m['t'+s]);});
    Object.keys(X.b).forEach(h=>ok(X.b[h].p[1]>-.03,'nada bajo el piso en '+i+': '+h));
    const P=L.piezas(d.eq||[],X,q.P);ok(sano(P.map(z=>[z.a,z.b])),'equipo sano: '+i);
    if(k===en.length)ini=X;fin=X;}
  if(!d.fijo)ok(Object.keys(ini.b).every(h=>L_(ini.b[h].p,fin.b[h].p)<.02),'vuelve al inicio sin brinco: '+i);});
function L_(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);}
/* fotos de inicio y final: cada movimiento tiene las dos, hechas con el movimiento de ahora, y no sobra ninguna */
const FO=require('../src/modelo/fotos.js')(),FH=JSON.parse(lee('src/modelo/fotos.json')),base=Object.keys(D.m).filter(i=>!D.m[i].de);
base.forEach(i=>{[0,1].forEach(j=>ok(fs.existsSync(R+'/ex/m-'+i+'-'+j+'.webp'),'foto '+j+' de '+i));ok(FO[i]&&FH[i]===FO[i].h,'foto al día: '+i+' (node src/modelo/fotos.js y python3 build.py)');});
ok(Object.keys(FH).length===base.length&&fs.readdirSync(R+'/ex').filter(f=>/^m-/.test(f)).length===base.length*2,'no sobran fotos');
const al=JSON.parse(lee('index.html').match(/IM_A=(\{[^}]*\})/)[1]);Object.keys(D.m).forEach(i=>ok((al[i]||i)===(D.m[i].de||i),'usa las fotos de su movimiento: '+i));
/* no hace más lenta la apertura: no van dentro de index.html ni se bajan al instalar */
const html=lee('index.html'),sw=lee('sw.js');
ok(!html.includes('"huesos":[')&&!html.includes(D.m.plancha.t.p[0]),'el cuerpo y los pasos no van en index.html');
const crypto=require('crypto'),v=crypto.createHash('sha1').update(Buffer.concat([fs.readFileSync(R+'/ex/cuerpo.json'),Buffer.from([0]),fs.readFileSync(R+'/ex/modelos.json')])).digest('hex').slice(0,10);
ok(html.includes('var MD_V="'+v+'"')&&sw.includes('.json?v='+v),'index.html y sw.js piden la huella de estos archivos');
ok(!/cuerpo|modelos/.test(sw.match(/FILES=\[[^\]]*\]/)[0]),'no se bajan al instalar');
/* la rutina de ejemplo: cada ejercicio con historial propio encuentra su modelo */
ok(new Set(B.EJX.flatMap(e=>e.mx||[])).has('extension-de-cuadriceps-solo-de-90-a-45'),'el id especial sigue en la biblioteca');
console.log('ok',n);
