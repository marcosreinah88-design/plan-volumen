/* Fotos de inicio y final de cada movimiento, sacadas del mismo modelo de «Cómo hacerlo» (23 dic 2026, pedido por Marcos: cambiar las
   fotos de internet por las nuestras). Salen a ex/m-<id>-0.webp y -1.webp: 320 px, fondo transparente para que sirvan en claro y oscuro.
   Uso: node src/modelo/fotos.js [id,id…|todo]   (necesita Playwright y Pillow). Sin ids rehace solo las que cambiaron.
   Después: python3 build.py. src/modelo/fotos.json guarda la huella de cada movimiento; tests/modelo.test.js avisa si falta rehacer una. */
var fs=require("fs"),path=require("path"),cr=require("crypto"),R=path.join(__dirname,"../.."),MDL=require("../modelo.js");
var FO_V=1,TAM=320;
/* pose final: la más lejos de la primera; aquí van las que se escogieron a mano (número de pose, desde 0): final, o [inicio, final] */
var FIN={};
/* recorte ajustado solo a la persona: en la alberca los carriles la dejaban muy chica */
var SOLA=/^na-/;
function lee(f){return JSON.parse(fs.readFileSync(path.join(R,f),"utf8"));}
function mus(id,m){var vm=require("vm"),B=mus.B;if(!B){B=mus.B={};vm.createContext(B);vm.runInContext(fs.readFileSync(path.join(R,"src/biblioteca.js"),"utf8"),B);}
  var e=B.EJX.filter(function(x){return x.id===(id==="ext-cuadriceps-45"?"ext-cuadriceps":id);})[0];if(e)return [e.m,e.s];var p=m.mp||[],s=m.ms||[],t=m.me||[];return p.length?[p,s.concat(t)]:[t,[]];}
function poses(id,D,S){if(FIN[id]!==undefined)return Array.isArray(FIN[id])?FIN[id]:[0,FIN[id]];
  var X=D.k.map(function(P){return MDL.pose(S,P);}),n=0,mx=-1;X.forEach(function(x,i){var d=0;Object.keys(x.b).forEach(function(h){var a=x.b[h].p,b=X[0].b[h].p;d+=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);});if(d>mx+1e-6){mx=d;n=i;}});return [0,n];}
/* lo que hay que fotografiar: id → {t:[segundos],mu:[principales,ayudan],h:huella} (los que usan el movimiento de otro usan también sus fotos) */
function lista(){var M=lee("ex/modelos.json").m,S=MDL.huesos(lee("ex/cuerpo.json")),o={};
  Object.keys(M).forEach(function(id){var m=M[id];if(m.de)return;var q=Object.assign({},m),mu=mus(id,m);delete q.t;var h=JSON.stringify([FO_V,q,mu].concat(SOLA.test(id)?["sola"]:[])),D=MDL.abre(JSON.parse(JSON.stringify(m))),p=poses(id,D,S);
    var t=p.map(function(k){if(D.via){var m=D.k.length-1,y=k/m,x=.5;for(var i=0;i<30;i++)x+=(y>x*x*(3-2*x)?1:-1)*Math.pow(.5,i+2);return k===m?D.s[0]:k?D.s[0]*(x*.88+.06):0;}  /* ida y vuelta: a qué hora pasa por esa pose (mdCuadro) */
      return D.s.slice(0,k).reduce(function(a,b){return a+b;},0)+1e-6;});
    o[id]={t:t,mu:mu,h:cr.createHash("sha1").update(h+JSON.stringify(p)).digest("hex").slice(0,10)};});return o;}
module.exports=lista;
if(require.main===module)(async function(){
  var L=lista(),F=path.join(__dirname,"fotos.json"),ya={},q=process.argv[2],f=function(id,j){return path.join(R,"ex/m-"+id+"-"+j+".webp");};try{ya=JSON.parse(fs.readFileSync(F,"utf8"));}catch(e){if(e.code!=="ENOENT")throw e;}
  var ids=Object.keys(L).filter(function(id){return q==="todo"||(q?q.split(",").indexOf(id)>=0:ya[id]!==L[id].h||!fs.existsSync(f(id,0))||!fs.existsSync(f(id,1)));});
  fs.readdirSync(path.join(R,"ex")).forEach(function(n){var m=n.match(/^m-(.+)-[01]\.webp$/);if(m&&!L[m[1]])fs.unlinkSync(path.join(R,"ex",n));});
  if(ids.length){var tmp=fs.mkdtempSync(path.join(require("os").tmpdir(),"fotos-"));var M=lee("ex/modelos.json").m,C=lee("ex/cuerpo.json"),b=await require("playwright").chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]}),cola=ids.slice();
    async function una(){var p=await b.newPage();await p.addScriptTag({path:path.join(R,"src/modelo.js")});
      await p.evaluate(function(C){var S=MDL.huesos(C);window.cv=document.createElement("canvas");cv.width=cv.height=640;window.V=MDL.vista(cv,C,S);V.col.piso=[0,0,0,0];V.col.mus=[.92,.42,.17];},C);
      for(var id;(id=cola.shift());){var r=await p.evaluate(function(a){V.poner(MDL.abre(a.m),a.mu[0],a.mu[1]);V.zoom=.86;var F=function(t){V.pinta(t);return cv.toDataURL("image/png");},r=a.t.map(F);if(a.sola){V.poner(MDL.abre(Object.assign({},a.m,{eq:[]})),[],[]);V.zoom=.86;r=r.concat(a.t.map(F));}return r;},{sola:SOLA.test(id),m:M[id],mu:L[id].mu,t:L[id].t});
        r.forEach(function(u,j){fs.writeFileSync(path.join(tmp,id+"-"+j+".png"),Buffer.from(u.split(",")[1],"base64"));});}}
    await Promise.all([una(),una(),una(),una()]);await b.close();
    /* recorte cuadrado, el mismo para las dos, ajustado a la persona y a lo que usa (sin contar la sombra) */
    require("child_process").execFileSync("python3",["-c",[
      "import sys,os","from PIL import Image","tmp,out,T=sys.argv[1],sys.argv[2],int(sys.argv[3])","for i in sys.stdin.read().split():",
      "    I=[Image.open(f'{tmp}/{i}-{j}.png').convert('RGBA') for j in (0,1)];S=os.path.exists(f'{tmp}/{i}-2.png');Q=[Image.open(f'{tmp}/{i}-{j}.png').convert('RGBA') for j in (2,3)] if S else I;B=[x.getchannel('A').point(lambda v:255 if v>150 else 0).getbbox() for x in Q]",
      "    a,b,c,d=min(x[0] for x in B),min(x[1] for x in B),max(x[2] for x in B),max(x[3] for x in B);L=max(c-a,d-b)*(1.2 if S else 1.08);x=(a+c-L)/2;y=(b+d-L)/2",
      "    for j in (0,1): I[j].crop((round(x),round(y),round(x+L),round(y+L))).resize((T,T),Image.LANCZOS).save(f'{out}/m-{i}-{j}.webp',quality=74,method=4,alpha_quality=80)"].join("\n"),tmp,path.join(R,"ex"),String(TAM)],{input:ids.join(" ")});
    fs.rmSync(tmp,{recursive:true});}
  var o={};Object.keys(L).sort().forEach(function(id){o[id]=ids.indexOf(id)>=0?L[id].h:ya[id];});fs.writeFileSync(F,JSON.stringify(o,null,0).replace(/,/g,",\n")+"\n");console.log(ids.length+" de "+Object.keys(L).length+" con fotos nuevas");})().catch(function(e){console.error(e);process.exit(1);});
