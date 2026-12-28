/* Arranque rápido (23 dic 2026): la app no lleva imágenes pegadas, todas existen en ex/, la huella de sw.js es la de index.html,
   y sw.js abre de la copia guardada sin tocar internet y no instala una página de otra versión.  node tests/carga.test.js */
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..');
let n=0;const ok=(b,t)=>{if(!b){console.error('FALLA: '+t);process.exit(1);}n++;};
const html=fs.readFileSync(R+'/index.html','utf8'),sw=fs.readFileSync(R+'/sw.js','utf8');
ok(!/data:image\/[a-z]+;base64,[A-Za-z0-9+\/]{500}/.test(html),'index.html no lleva fotos pegadas');
ok(html.length<2.2e6,'index.html pesa menos de 2.2 MB: '+html.length);
const usa=JSON.parse(html.match(/<script id="pvdata"[^>]*>([\s\S]*?)<\/script>/)[1]).img;
ok(usa.length>0&&usa.every(f=>f===''),'las fotos de data.json no van en la página');
const hay=fs.readdirSync(R+'/ex').filter(f=>!/\.json$/.test(f));
ok(hay.length>600&&hay.every(f=>/^m-[a-z0-9-]+-[01]\.webp$/.test(f)),'en ex/ solo hay fotos de nuestro modelo');
const imv=html.match(/var IM_V="([0-9a-f]{10})"/)[1];ok(sw.includes('IMGV="'+imv+'"'),'misma huella de fotos en index.html y sw.js');
const fotos=['plancha','sentadilla-barra','yo-perro'].flatMap(i=>[0,1].map(j=>'ex/m-'+i+'-'+j+'.webp?v='+imv));
const ver=sw.match(/var V="(\w+)"/)[1];
ok(html.indexOf('<!--pv-app--><!--pv-v:'+ver+'-->')>0&&html.indexOf('<!--pv-v:')<html.indexOf('<style>'),'misma huella en index.html y sw.js');
/* sw.js con cachés e internet de mentira */
const B='https://x.test/plan/';
function arma(pagina,sinRed){const ev={},cach={};let red=[];
  const url=k=>new URL(typeof k==='string'?k:k.url,B).href;
  const caja=m=>({match:async k=>m[url(k)],put:async(k,r)=>{m[url(k)]=r;},keys:async()=>Object.keys(m).map(u=>({url:u})),delete:async k=>delete m[url(k)],addAll:async L=>{L.forEach(k=>{m[url(k)]={};});}});
  const res=t=>({ok:true,type:'basic',redirected:false,clone(){return res(t);},text:async()=>t});
  const g={URL,Promise,setTimeout,location:{href:B+'sw.js',origin:'https://x.test'},Request:function(u){this.url=url(u);},Response:{error:()=>'error'},
    caches:{open:async k=>caja(cach[k]=cach[k]||{}),keys:async()=>Object.keys(cach),delete:async k=>delete cach[k]},
    fetch:async u=>{red.push(url(u));if(sinRed)throw new Error('sin red');return res(pagina);},
    addEventListener:(t,f)=>{ev[t]=f;},skipWaiting(){},clients:{claim:async()=>{}}};
  g.self=g;vm.runInNewContext(sw,g);
  return {cach,red:()=>red,limpia(){red=[];},
    manda:(t,x)=>{let p;ev[t](Object.assign({waitUntil:q=>{p=q;},respondWith:q=>{p=q;}},x));return p;}};}
const nav={request:{method:'GET',mode:'navigate',url:B+'?a=1'}};
(async()=>{
  let s=arma(html);await s.manda('install');await s.manda('activate');s.limpia();
  let r=await s.manda('fetch',nav);ok((await r.text())===html&&s.red().length===0,'abre de la copia sin pedir nada a internet');
  s.cach.pvimg={[B+'ex/r-0123456789.jpg']:{},[B+'ex/m-plancha-0.webp?v=0000000000']:{}};
  await s.manda('message',{data:{pvimg:1,fotos:fotos.concat('https://otro.test/x.webp','index.html',7,'ex/m-plancha-0.webp?v=1')}});ok(s.red().length===fotos.length+4&&Object.keys(s.cach['pvletra-1']).length===2,'baja las fotos de la rutina, el modelo y las 2 letras una vez, y nada más');
  ok(Object.keys(s.cach.pvimg).sort().join()===fotos.map(f=>B+f).sort().join(),'quita las fotos de antes');
  const mu=s.red().filter(u=>/json/.test(u));ok(mu.length===2&&mu.every(u=>/\?v=[0-9a-f]{10}$/.test(u)),'el modelo se pide con su huella');
  s.limpia();r=await s.manda('fetch',{request:{method:'GET',mode:'cors',url:mu[0]}});ok(r&&s.red().length===0,'modelo desde la copia');
  s.limpia();await s.manda('message',{data:{pvimg:1,fotos}});ok(s.red().length===0,'y no las vuelve a bajar');
  r=await s.manda('fetch',{request:{method:'GET',mode:'no-cors',url:B+fotos[0]}});ok(r&&s.red().length===0,'imagen desde la copia');
  s=arma(html,true);s.cach.pvimg={[B+'ex/m-plancha-0.webp?v=0000000000']:{v:1}};await s.manda('message',{data:{pvimg:1,fotos}});ok(Object.keys(s.cach.pvimg).length===1,'sin internet no borra las que hay');
  s=arma(html);await s.manda('install');await s.manda('message',{data:{pvimg:1,fotos}});
  s.cach['pv-vieja']={};await s.manda('activate');ok(!s.cach['pv-vieja']&&s.cach.pvimg&&s.cach.pvmod,'al cambiar de versión se quedan las imágenes');
  s=arma(html.replace('pv-v:'+ver,'pv-v:0000000000'));let fallo=false;await s.manda('install').catch(()=>{fallo=true;});ok(fallo,'no instala una página de otra versión');
  s=arma('<html>wifi del gym</html>');r=await s.manda('fetch',nav);ok(r&&!Object.keys(s.cach['pv-'+ver]).length,'no guarda la página del wifi');
  console.log('ok',n);
})().catch(e=>{console.error(e);process.exit(1);});
