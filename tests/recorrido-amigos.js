/* Recorre Amigos en un navegador (28 dic 2026): cuánto tarda en abrir, copia en el equipo y foto de perfil.
   Uso: python3 -m http.server PUERTO en la carpeta del repo y  node tests/recorrido-amigos.js PUERTO [página] [carpeta de capturas]
   La nube se simula con route() y tarda LAT ms por llamada. No corre en GitHub porque necesita Playwright. */
const {chromium,devices}=require('playwright');const fs=require('fs'),path=require('path');
const PORT=process.argv[2]||8000,PAG=process.argv[3]||'index.html',CAP=process.argv[4]||'',LAT=300;
const V=fs.readFileSync(path.join(__dirname,'../src/legal.js'),'utf8').match(/LEGAL_V="([^"]+)"/)[1];
let mal=0,n=0;const ok=(c,t)=>{n++;if(!c){mal++;console.log('FALLA',t);}};
const hace=h=>new Date(Date.now()-h*36e5).toISOString(),dia=t=>t.slice(0,10);
const A=(i,al,no,c,e='ok')=>({id:`${i}`.repeat(8)+'-0000-4000-8000-000000000000',alias:al,nombre:no,color:c,estado:e});
(async()=>{const b=await chromium.launch();
 const JPG=await(async()=>{const p=await b.newPage();const r=await p.evaluate(()=>[['#c96','#246'],['#6a5','#fff']].map(([x,y])=>{const c=document.createElement('canvas');c.width=400;c.height=500;const g=c.getContext('2d');g.fillStyle=x;g.fillRect(0,0,400,500);g.fillStyle=y;g.beginPath();g.arc(200,200,110,0,7);g.fill();g.fillRect(70,340,260,160);return c.toDataURL('image/jpeg',.8).split(',')[1];}));await p.close();return r;})();
 const N={yo:{alias:'marcos.p',nombre:'Marcos P',color:0,pend:0},amigos:[A(1,'ana','Ana',2),A(2,'beto','Beto',4)],av:{ana:{v:5,f:JPG[0]}},sin3:false,sin4:true,bl:[],rep:null,hist:[],caida:false,calls:[]};
 const post=(id,al,no,c,h,foto)=>({id,dia:dia(hace(h)),t:hace(h),foto,mio:al==='marcos.p',alias:al,nombre:no,color:c,reac:[1,0,0,0],yo:-1,datos:{t:'Pierna',min:60,ns:9,vol:9000,mus:['cuádriceps'],ex:[{n:'Sentadilla',s:[[185,8],[195,6]],d:'',up:0}],pr:[]}});
 N.posts=[post(3,'ana','Ana',2,3,true),post(2,'marcos.p','Marcos P',0,20,false),post(1,'beto','Beto',4,30,true)];
 const R={amg_yo:()=>N.yo,amg_muro:()=>N.posts,amg_lista:()=>N.amigos,amg_h_lista:()=>N.hist,amg_h_foto:()=>JPG[0],amg_r_mios:()=>[],amg_j_mia:()=>null,amg_foto:()=>JPG[1],
  amg_ficha:q=>({alias:q.p_alias,nombre:q.p_alias==='marcos.p'?'Marcos P':'Ana',color:0,yo:q.p_alias==='marcos.p',posts:1,amigos:2}),amg_de_usuario:q=>N.posts.filter(p=>p.alias===q.p_alias),
  amg_fp_lista:q=>Object.keys(N.av).map(a=>({alias:a,v:N.av[a].v,...(q.p_tengo[a]===N.av[a].v?{}:{f:N.av[a].f})})),amg_fp_poner:q=>{if(!q.p_foto){delete N.av['marcos.p'];return null;}N.av['marcos.p']={v:Date.now(),f:q.p_foto};return N.av['marcos.p'].v;},
  amg_guardar_perfil:q=>N.yo={alias:q.p_alias,nombre:q.p_nombre,color:q.p_color,pend:0},amg_salir:()=>null,
  amg_b_lista:()=>N.bl,amg_reportar:q=>{N.rep=q;return null;},amg_b_poner:q=>{const a=N.amigos.find(x=>x.alias===q.p_alias)||N.bl.find(x=>x.alias===q.p_alias);N.bl=N.bl.filter(x=>x.alias!==q.p_alias);if(q.p_si){N.bl.unshift({alias:a.alias,nombre:a.nombre,color:a.color});N.amigos=N.amigos.filter(x=>x.alias!==q.p_alias);N.posts=N.posts.filter(x=>x.alias!==q.p_alias);N.hist=N.hist.filter(x=>x.alias!==q.p_alias);}return N.bl;}};
 const c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block',locale:'es-MX',timezoneId:'America/Mexico_City'});
 await c.addInitScript(([v,vence])=>{const dn=Date.now.bind(Date);window.__d=0;Date.now=()=>dn()+window.__d;if(localStorage.__i)return;localStorage.__i='1';const s=(k,x)=>localStorage[k]=typeof x==='string'?x:JSON.stringify(x);s('pvmui:bv','ok');s('pvmui:tour','1');s('pvmui:lg',{v,t:'2026-12-28T00:00:00Z'});
   s('pvmct:s',{u:'prueba1',k:'A'.repeat(43),a:'aaaa',at:'c',f:'c',rev:0,h:'',t:Date.now(),lv:v,am:0});s('pvmia:s',{a:'x',r:'r',e:vence});s('pvmamg:yo',{alias:'marcos.p',nombre:'Marcos P',color:0,pend:0});
   s('pvm:perfil',{p:{RUT:null,DIETA:{bmr:0,get:0,kcal:0,p:0,l:0,h:0,ritmo:0,sinNumeros:false,objetivo:'mantener',notas:[],menus:[],faltan:[],mia:1,porArmar:true,meta:0,alim:{}},BV:{v:1,ng:0,fecha:'2026-12-27',r:{edad:31,edadF:'2026-12-27'},parq:0,sn:0,salud:0}}});},[V,1]);
 await c.route('**/auth/v1/**',async r=>{N.calls.push('auth:'+new URL(r.request().url()).pathname.split('/').pop());await new Promise(s=>setTimeout(s,LAT));r.fulfill({status:200,contentType:'application/json',body:'{"access_token":"x","refresh_token":"r2","expires_in":3600}'});});
 await c.route('**/rest/v1/rpc/**',async r=>{const fn=r.request().url().split('/').pop(),q=r.request().postDataJSON()||{};N.calls.push(fn);await new Promise(s=>setTimeout(s,LAT));
   if(N.caida)return r.abort();if(N.sin3&&/amg_fp/.test(fn)||N.sin4&&/amg_b_|amg_reportar/.test(fn))return r.fulfill({status:404,contentType:'application/json',body:'{"code":"PGRST202","message":"x"}'});
   const f=R[fn];r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(f?f(q):{rev:1,datos:null,f:'c'})});});
 const p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>ok(false,'error: '+e.message));
 /* como volver a la app después de un rato */
 const vuelve=()=>p.evaluate(()=>{window.__d+=61000;document.dispatchEvent(new Event('visibilitychange'));});
 const claves=()=>p.evaluate(()=>new Promise(ok=>{const r=indexedDB.open('pv-amigos');r.onsuccess=()=>{const d=r.result;if(!d.objectStoreNames.contains('f')){d.close();indexedDB.deleteDatabase('pv-amigos');return ok([]);}const g=d.transaction('f').objectStore('f').getAllKeys();g.onsuccess=()=>{d.close();ok(g.result);};};}));
 const url='http://localhost:'+PORT+'/'+PAG;
 const cap=async x=>{if(CAP)await p.screenshot({path:path.join(CAP,x+'.png')});};
 const abre=async(espera)=>{await p.goto(url);await p.waitForSelector('[data-v="amigos"]');await p.waitForTimeout(espera);
   return p.evaluate(()=>new Promise(res=>{const v=document.getElementById('v-amigos'),t=performance.now();let m=0,f=0;const o=()=>{if(!m&&v.querySelector('.amgp'))m=performance.now()-t;if(!f&&v.querySelector('.amgp .amgft img'))f=performance.now()-t;if(m&&f)res([Math.round(m),Math.round(f)]);else requestAnimationFrame(o);};document.querySelector('nav [data-v="amigos"],[data-v="amigos"]').click();o();}));};
 console.log('ms hasta ver [muro, foto], nube a '+LAT+' ms:');
 console.log(' primera vez, sesión vencida, al momento:',await abre(300));
 if(PAG!=='index.html'){await p.waitForTimeout(1500);console.log(' segunda vez:',await abre(300));await b.close();return;}
 ok(N.calls.filter(x=>x==='auth:token').length===1&&!N.calls.includes('auth:signup'),'una sola renovación de sesión: '+N.calls);
 await p.waitForTimeout(1500);N.calls=[];const t2=await abre(300);console.log(' segunda vez:',t2);ok(t2[0]<100&&t2[1]<250,'la segunda vez es al momento: '+t2);
 await p.waitForTimeout(1500);ok(!N.calls.includes('amg_foto'),'las fotos ya vistas no se vuelven a bajar: '+N.calls);
 const nav=async t=>{await p.click(`[data-amgtab="${t}"]`);};
 ok(await p.$$eval('.amgp .amgav',L=>L.map(x=>!!x.querySelector('img')).join())==='true,false,false','la foto de Ana sale en el muro; sin foto, iniciales');await cap('muro');
 /* escribir mientras llega algo nuevo */
 await nav('amigos');await p.fill('#amgq','carlos');N.posts=[post(4,'beto','Beto',4,1,false),...N.posts];await vuelve();await p.waitForTimeout(300);
 ok(await p.inputValue('#amgq')==='carlos'&&await p.evaluate(()=>document.activeElement.id==='amgq'),'actualizar por detrás no borra lo que escribes');await cap('amigos');
 /* foto de perfil */
 const im=await p.evaluate(async()=>{const c=document.createElement('canvas');c.width=1200;c.height=1800;const g=c.getContext('2d');g.fillStyle='#8ab';g.fillRect(0,0,1200,1800);g.fillStyle='#e7b893';g.beginPath();g.arc(600,600,280,0,7);g.fill();g.fillStyle='#223';g.fillRect(250,950,700,850);return c.toDataURL('image/jpeg',.9).split(',')[1];});
 await nav('perfil');await p.waitForTimeout(900);await cap('perfil-sin-foto');await p.click('.gbtns [data-av="abrir"]');await p.setInputFiles('[data-avf]',{name:'yo.jpg',mimeType:'image/jpeg',buffer:Buffer.from(im,'base64')});await p.waitForSelector('#avcv');
 const d0=await p.evaluate(()=>document.getElementById('avcv').toDataURL()),q=await p.locator('#avcv').boundingBox();await p.mouse.move(q.x+q.width/2,q.y+80);await p.mouse.down();await p.mouse.move(q.x+q.width/2,q.y+130,{steps:4});await p.mouse.up();
 ok(await p.evaluate(()=>document.getElementById('avcv').toDataURL())!==d0,'arrastrar mueve la foto');await p.fill('#avz','1.3');await cap('recortar');await p.click('[data-av="guardar"]');await p.waitForSelector('#lb',{state:'hidden'});
 const f=Buffer.from(N.av['marcos.p'].f,'base64');ok(f.length<40960&&f[0]===255&&f.indexOf('Exif')<0,'sube un JPEG chico y sin datos de la cámara: '+f.length);ok(!!await p.$('.amgpf .amgav img'),'mi foto sale en mi perfil');await p.waitForTimeout(400);await cap('perfil-con-foto');
 await p.reload();await p.waitForTimeout(600);N.calls=[];await p.click('[data-v="amigos"]');ok(!!await p.waitForSelector('.amgme .amgav img'),'mi foto sigue al volver a abrir');
 /* perfil de un amigo */
 await p.click('[data-amgu="ana"]');ok(/Ana/.test(await p.innerText('.amgpf'))&&!!await p.$('.amgti'),'el perfil de un amigo abre con lo que ya se sabe');ok(!await p.$('.avbt'),'no se cambia la foto de otro');await p.waitForTimeout(900);await cap('perfil-amigo');
 /* sin internet */
 N.caida=true;await abre(300);await p.waitForTimeout(1200);ok(!!await p.$('.amgp')&&/Sin conexión/.test(await p.innerText('#v-amigos')),'sin internet se ve lo guardado y se avisa');N.caida=false;
 /* quitar a Ana: su foto y sus publicaciones se van también del equipo */
 N.amigos=N.amigos.slice(1);N.posts=N.posts.filter(x=>x.alias!=='ana');delete N.av.ana;await vuelve();await p.waitForTimeout(500);
 const kk=await claves();ok(!kk.some(x=>/ana/.test(x))&&!/"ana"/.test(await p.evaluate(()=>localStorage['pvmamg:cache'])),'lo de quien ya no es amigo se borra del equipo: '+kk);
 await nav('perfil');await p.click('.avbt');await p.click('[data-av="quitar"]');await p.waitForSelector('#lb',{state:'hidden'});ok(!N.av['marcos.p']&&!await p.$('.amgpf .amgav img'),'quitar mi foto');
 /* sin el SQL puesto no se ofrece */
 N.sin3=true;await p.reload();await p.click('[data-v="amigos"]');await p.waitForTimeout(1200);await nav('perfil');await p.waitForTimeout(900);ok(!await p.$('[data-av]'),'sin amigos3.sql no se ofrece la foto');N.sin3=false;
 /* bloquear y reportar: sin amigos4.sql no se ofrece; con él, sí */
 const B=()=>p.innerText('#v-amigos');
 await nav('muro');ok(!await p.$('[data-segr],[data-segbq]'),'sin amigos4.sql no se ofrece reportar ni bloquear');
 N.sin4=false;N.amigos=[A(2,'beto','Beto',4),A(5,'caro','Caro',3),A(6,'molesto','Molesto',1,'recibida')];N.posts=[post(8,'caro','Caro',3,1,false),post(1,'beto','Beto',4,30,true),post(2,'marcos.p','Marcos P',0,20,false)];
 N.hist=[{alias:'caro',nombre:'Caro',color:3,mio:false,items:[{id:5,t:hace(1),texto:'hola',visto:false,yo:-1,vistas:null}]}];
 await vuelve();await p.waitForSelector('.amgp [data-segr]');ok(await p.$$eval('.amgp',L=>L.map(x=>!!x.querySelector('[data-segr]')).join())==='true,true,false','Reportar sale en lo de otros y no en lo mío');await cap('seg-muro');
 await p.click('[data-segr="post:8:caro"]');ok(await p.isDisabled('[data-seg="enviar"]'),'sin motivo no se manda');await p.click('[data-segm="0"]');await cap('seg-reportar');await p.click('[data-seg="enviar"]');await p.waitForSelector('#lbbox [data-segb]');
 ok(JSON.stringify(N.rep)==='{"p_tipo":"post","p_ref":8,"p_alias":"caro","p_motivo":0}','manda el reporte: '+JSON.stringify(N.rep));await cap('seg-enviado');
 await p.click('#lbbox [data-close].btn');await p.click('[data-amgh="caro"]');await p.click('#amgsv [data-segr]');ok(await p.isHidden('#amgsv')&&await p.isVisible('#lb'),'reportar una historia cierra el visor');await p.click('[data-segm="1"]');await p.click('[data-seg="enviar"]');await p.click('#lbbox [data-segb]');
 await p.waitForFunction(()=>/Ya está bloqueado/.test(document.getElementById('lbbox').innerText));ok(N.rep.p_tipo==='historia'&&N.rep.p_ref===5&&N.bl[0].alias==='caro','bloquear desde el reporte');await p.click('#lbbox [data-close].btn');
 ok(!/Caro/.test(await B())&&!/caro/.test(await p.evaluate(()=>localStorage['pvmamg:cache'])),'lo del bloqueado sale del muro y del equipo');
 await nav('amigos');await p.click('[data-segbq="molesto"]');await p.click('[data-segb="molesto"]');await p.waitForFunction(()=>/Bloqueados \(2\)/.test(document.getElementById('v-amigos').innerText));ok(!await p.$('[data-amgsi]'),'bloquear a quien mandó solicitud');await cap('seg-lista');
 await p.click('[data-segd="molesto"]');await p.waitForFunction(()=>/Bloqueados \(1\)/.test(document.getElementById('v-amigos').innerText));ok(true,'desbloquear');
 await p.click('[data-amgu="beto"]');await p.waitForTimeout(900);await cap('seg-perfil');await p.click('[data-segbq="beto"]');await p.click('[data-segb="beto"]');await p.waitForFunction(()=>/Bloqueados \(2\)/.test(document.getElementById('v-amigos').innerText));ok(/Amigos \(0\)/.test(await B()),'bloquear desde el perfil regresa a la lista');
 await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth).then(x=>ok(x,'nada se sale de la pantalla'));
 await p.waitForTimeout(600);await nav('perfil');await p.waitForTimeout(900);
 /* salir */
 await p.click('[data-amg="editar"]');await p.click('[data-amg="salirq"]');await p.click('[data-amg="salir"]');await p.waitForSelector('.amgalta');N.yo=null;await p.waitForTimeout(300);
 ok(await p.evaluate(()=>!localStorage['pvmamg:cache'])&&!(await claves()).length,'salir borra la copia del equipo');
 await p.reload();await p.click('[data-v="amigos"]');ok(!!await p.$('.amgalta'),'quien no ha entrado ve la entrada sin esperar');await p.fill('#amgnm','Marcos');await p.waitForTimeout(900);ok(await p.inputValue('#amgnm')==='Marcos','y no se borra lo que escribe');
 N.yo=null;await p.fill('#amgal','nuevo.1');N.posts=[];N.amigos=[];await p.click('[data-amg="alta"]');await p.waitForSelector('.amgbus');ok(true,'entrar');
 await b.close();console.log('recorrido-amigos: '+n+' revisiones, '+mal+' fallas');process.exit(mal?1:0);})();
