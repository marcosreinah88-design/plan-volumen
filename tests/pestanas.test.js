/* Barra de pestañas en iPhone (28 dic 2026): cuando Safari cierra el teclado y deja la pantalla recorrida (visualViewport.offsetTop)
   o la altura chica (innerHeight), lo fijo se baja justo ese tanto; sin error no se mueve nada.  node tests/pestanas.test.js */
const fs=require('fs'),path=require('path'),vm=require('vm');
const js=fs.readFileSync(path.join(__dirname,'../src/app.js'),'utf8');
const a=js.indexOf('(function(){\n  var root=document.documentElement,kbT=0'),b=js.indexOf('\n})();',a);
let n=0;const ok=(c,t)=>{if(!c){console.error('FALLA: '+t);process.exit(1);}n++;};
ok(a>0&&b>a,'se encontró el arreglo en app.js');
function arma(standalone){
  const V={},W={},D={},vvE={},T=[];let now=0,id=0;
  const st=v=>({display:'',getPropertyValue:k=>v[k]||'',setProperty:(k,x)=>{v[k]=x;},removeProperty:k=>{delete v[k];}});
  const cl=new Set(),vv={height:852,offsetTop:0,scale:1,addEventListener:(t,f)=>{vvE[t]=f;}};
  const w={innerWidth:393,innerHeight:852,scrollY:400,visualViewport:vv,scrollTo(){},addEventListener:(t,f)=>{W[t]=f;},matchMedia:()=>({matches:standalone})};
  const el=()=>({style:st({}),offsetHeight:98});let act=null;
  const doc={documentElement:{style:st(V),scrollHeight:3000,classList:{add:x=>cl.add(x),remove:x=>cl.delete(x),contains:x=>cl.has(x)}},body:el(),get activeElement(){return act;},addEventListener:(t,f)=>{D[t]=f;}};
  const els={nav:el(),timer:el()};
  const g={window:w,document:doc,navigator:{},matchMedia:w.matchMedia,navHeal:null,$:k=>els[k],Date:{now:()=>1e6+now},setInterval(){},
    setTimeout:(f,ms)=>{T.push({id:++id,at:now+(ms||0),f});return id;},clearTimeout:i=>{const k=T.findIndex(x=>x.id===i);if(k>=0)T.splice(k,1);}};
  vm.runInNewContext(js.slice(a,b+6),g);
  const pasa=ms=>{const fin=now+ms;for(;;){T.sort((x,y)=>x.at-y.at);if(!T.length||T[0].at>fin)break;const t=T.shift();now=t.at;t.f();}now=fin;};
  const inp={tagName:'INPUT',type:'text',isConnected:false};
  return {V,W,vv,vvE,w,pasa,cl,
    abre(){act=inp;D.focusin({target:inp});vv.height=516;vv.offsetTop=336;vvE.resize();pasa(400);},
    cierra(){act=null;D.focusout({target:inp});}};}
let m=arma(true);m.abre();ok(m.cl.has('kb')&&!m.V['--vvfix'],'con el teclado abierto se esconde la barra, sin moverla');
m.vv.height=852;m.vv.offsetTop=0;m.cierra();m.pasa(2000);ok(!m.cl.has('kb')&&!m.V['--vvfix']&&!m.V['--vvtop'],'si Safari cierra bien no se mueve nada');
m=arma(true);m.abre();m.vv.height=852;m.vv.offsetTop=354;m.cierra();m.pasa(2000);
ok(m.V['--vvfix']==='354px'&&m.V['--vvtop']==='354px','pantalla recorrida: abajo y arriba bajan 354 px');
m.W.scroll();m.pasa(1000);ok(m.V['--vvfix']==='354px','sigue en su lugar al desplazar');
m.vv.offsetTop=0;m.vvE.scroll();ok(!m.V['--vvfix']&&!m.V['--vvtop'],'si Safari se corrige se quita al momento');
m=arma(true);m.vv.offsetTop=354;m.W.scroll();m.pasa(1000);ok(m.V['--vvfix']==='354px','también se corrige con solo desplazar');
m=arma(true);m.w.innerHeight=498;m.vvE.resize();m.pasa(1000);ok(m.V['--vvfix']==='354px'&&!m.V['--vvtop'],'altura chica: solo baja lo de abajo');
m=arma(true);m.vv.offsetTop=200;m.vv.scale=1.5;m.vvE.scroll();m.pasa(1000);ok(!m.V['--vvfix'],'con zoom no se mueve');
m=arma(false);m.vv.offsetTop=200;m.vvE.scroll();m.pasa(1000);ok(!m.V['--vvfix'],'en el navegador normal no se mueve');
console.log('pestañas: '+n+' revisiones bien');
