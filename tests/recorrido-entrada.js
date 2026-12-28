/* Recorre en un navegador la entrada y los generadores (28 dic 2026): cuenta obligatoria, hacer o generar, y perfiles viejos.
   Uso: python3 -m http.server PUERTO en la carpeta del repo y  node tests/recorrido-entrada.js PUERTO
   La nube se simula con route(): no crea cuentas reales. No corre en GitHub porque necesita Playwright. */
const {chromium,devices}=require('playwright');const fs=require('fs'),path=require('path');
const PORT=process.argv[2]||8000,V=fs.readFileSync(path.join(__dirname,'../src/legal.js'),'utf8').match(/LEGAL_V="([^"]+)"/)[1];
let mal=0,n=0;const ok=(c,t)=>{n++;if(!c){mal++;console.log('FALLA',t);}};
const DV={bmr:0,get:0,kcal:0,p:0,l:0,h:0,ritmo:0,sinNumeros:false,objetivo:'mantener',notas:[],menus:[],faltan:[],mia:1,porArmar:true,meta:0,alim:{}};
const CTA=JSON.stringify({u:'prueba1',k:'A'.repeat(43),a:'aaaa',at:'c',f:'c',rev:0,h:'',t:Date.now(),lv:V,am:0});
const UI={'pvmui:bv':'ok','pvmui:tour':'1','pvmui:lg':JSON.stringify({v:V,t:'2026-12-28T00:00:00Z'})};
const VACIO={...UI,'pvmct:s':CTA,'pvm:perfil':JSON.stringify({p:{RUT:null,DIETA:DV,BV:{v:1,ng:0,fecha:'2026-12-27',r:{edad:31,edadF:'2026-12-27'},parq:0,sn:0,salud:0}}})};
const perfil=p=>p.evaluate(()=>JSON.parse(localStorage['pvm:perfil']).p);
async function T(nom,ls,fn){const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block',locale:'es-MX',timezoneId:'America/Mexico_City'}),p=await c.newPage();p.setDefaultTimeout(5000);
  p.on('pageerror',e=>ok(false,nom+': '+e.message));
  await p.addInitScript(l=>{if(localStorage.__i)return;localStorage.__i='1';for(const k in l)localStorage[k]=l[k];},ls);
  await p.route('**/rest/v1/rpc/**',r=>r.fulfill({status:200,contentType:'application/json',body:'{"rev":1,"datos":null,"f":"c"}'}));
  await p.goto('http://localhost:'+PORT+'/index.html');await p.waitForTimeout(700);
  try{await fn(p);}catch(e){ok(false,nom+': '+e.message.slice(0,300));}await b.close();}
const B=(p,s)=>p.click('#bv '+s),hay=async(p,s)=>!!await p.$('#bv '+s),k=(p,a,v)=>B(p,`[data-bvk="${a}"][data-bvv="${v}"]`);
const sig=async p=>{await B(p,'[data-bvgo="1"]');await p.waitForTimeout(450);};
const fin=async p=>{await B(p,'[data-bvfin]');await p.waitForTimeout(1300);};
/* contesta lo que pida cada pantalla hasta la última; devuelve los títulos */
async function todo(p){const L=[];for(let i=0;i<12;i++){L.push(await p.$eval('#bv h2',x=>x.textContent));if(await hay(p,'[data-bvfin]'))break;
  for(const s of ['[data-bvnone="parq"]','[data-bvsal="0"]','[data-bvnone="scoff"]'])if(await hay(p,s))await B(p,s);
  if(await hay(p,'[data-bvdep="gym"][aria-pressed="false"]'))await B(p,'[data-bvdep="gym"]');
  if(await hay(p,'[data-bvn="peso"]')){await k(p,'sexo','h');await p.fill('#bv [data-bvn="peso"]','80');await p.fill('#bv [data-bvn="estatura"]','178');await p.locator('#bv [data-bvn="estatura"]').blur();
    if(!await hay(p,'[data-bvk="objetivo"][aria-pressed="true"]'))await k(p,'objetivo','ganar');}
  for(const [a,v] of [['dias',4],['nivel',1]])if(await hay(p,`[data-bvk="${a}"]`))await k(p,a,v);
  await sig(p);}await fin(p);return L;}
(async()=>{let full;
 await Promise.all([
 T('entrada',{},async p=>{await B(p,'[data-bvgo="1"]');await p.fill('#bv [data-bvn="nac"]','1995-04-10');await p.locator('#bv [data-bvn="nac"]').blur();await sig(p);
   ok(await p.isVisible('#bv'),'sin aceptar no se entra');await p.$$eval('#bv [data-bvlg]',L=>L.forEach(x=>x.click()));await B(p,'[data-bvgo="1"]');await p.waitForTimeout(1200);
   ok(await p.isVisible('#ctl'),'al aceptar se pide la cuenta');await p.keyboard.press('Escape');ok(await p.isVisible('#ctl'),'Escape no salta la cuenta');ok(!await p.$('#ctl [data-ct="luego"]'),'alguien nuevo no puede saltarla');
   const q=await perfil(p);ok(!q.RUT&&!q.DIETA.menus.length,'entra sin nada configurado');}),
 T('generar',VACIO,async p=>{await p.click('[data-crg="rut"]');let L=await todo(p);let q=await perfil(p);ok(!L.includes('Tú'),'la rutina no pide medidas: '+L);ok(Object.keys(q.RUT.dias).length===4&&!q.DIETA.menus.length,'solo rutina');
   await p.click('[data-crg="die"]:visible');L=await todo(p);q=await perfil(p);ok(!L.some(x=>/entrenar/i.test(x)),'la dieta no pregunta del entreno: '+L);ok(q.DIETA.menus.length===2&&q.DIETA.kcal>0&&Object.keys(q.RUT.dias).length===4,'dieta sin tocar la rutina');
   full=await p.evaluate(()=>({...localStorage}));delete full.__i;}),
 T('salud',VACIO,async p=>{await p.click('[data-crg="rut"]');await B(p,'[data-bvt="parq"][data-i="1"]');await sig(p);await B(p,'[data-bvdep="gym"]');await sig(p);await k(p,'dias',4);await k(p,'nivel',1);await sig(p);await fin(p);
   const q=await perfil(p);ok(!q.RUT&&q.BV.parq===1,'con una respuesta de salud en sí la rutina espera');})]);
 if(!full)return console.log('no se pudo generar el perfil');
 const otro=(f,m)=>{const x=JSON.parse(full['pvm:perfil']);x.p.BV.fecha='2026-10-01';delete x.p.RUT.desde;delete x.p.DIETA.desde;f(x.p);return {...full,'pvm:perfil':JSON.stringify(x),...m};};
 const sin=otro(()=>{},{'pvm:weights':JSON.stringify({e:[['2026-12-20',80]]})});delete sin['pvmct:s'];
 await Promise.all([
 T('actualizar',otro(()=>{}),async p=>{await p.locator('[data-bvre]:visible').first().click();await todo(p);const q=await perfil(p);ok(q.RUTH.length===1&&q.DIETAH.length===1,'guarda los planes de antes');}),
 T('rutina propia',otro(q=>{q.RUT.mia=1;}),async p=>{await p.locator('[data-bvre]:visible').first().click();await todo(p);const q=await perfil(p);ok(q.RUT.mia===1&&!(q.RUTH||[]).length,'la rutina propia no cambia');}),
 T('a medias',otro(q=>{q.DIETA={...DV,pend:true,sinNumeros:true,mia:0,porArmar:false};q.BV.pend=5;}),async p=>{await p.locator('[data-bvsig]:visible').first().click();await todo(p);const q=await perfil(p);ok(!q.BV.pend&&q.DIETA.menus.length===2,'termina la configuración vieja');}),
 T('sin cuenta',sin,async p=>{ok(/Ahora hace falta/.test(await p.innerText('#ctl')),'a quien ya usaba la app se le explica');})]);
 console.log('recorrido-entrada: '+n+' revisiones, '+mal+' fallas');process.exit(mal?1:0);})();
