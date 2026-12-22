/* Compara el HTML de todas las vistas entre dos versiones de la app (mismo respaldo, reloj fijo, 5 fechas, 115 vistas).
   Uso: servir cada versión (python3 -m http.server PUERTO en la carpeta con index.html) y correr
     node tests/comparar-vistas.js PUERTO_A PUERTO_B respaldo.json [extra.json]
   respaldo.json = el respaldo .json de la app (Ajustes → Respaldo); NO se sube al repo. extra.json (opcional) = claves de
   localStorage que se agregan (p. ej. un perfil de prueba en "pvm:perfil"). Con un solo puerto (B = "") solo revisa errores.
   Ignora el número de versión. Imprime cuántas vistas cambian y los errores de consola. */
const {chromium}=require('playwright');const fs=require('fs');
const [,,portA,portB,bk,extraJson]=process.argv;
const B=JSON.parse(fs.readFileSync(bk,'utf8'));const docs=B.docs;
const extra=extraJson?JSON.parse(fs.readFileSync(extraJson,'utf8')):{};
const DATES=['2026-11-05T10:00:00','2026-12-15T09:00:00','2026-12-19T18:30:00','2027-01-13T12:00:00','2027-03-03T19:00:00'];
async function snap(port){const br=await chromium.launch();const out={};const errs=[];
  for(const t of DATES){const ctx=await br.newContext({serviceWorkers:'block',timezoneId:'America/Mexico_City',viewport:{width:400,height:800}});
    const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(t+' '+e.message+' @ '+(e.stack||'').split('\n').slice(1,3).join(' ')));pg.on('console',m=>{if(m.type()==='error'&&!/fonts|Failed to load resource|net::/.test(m.text()))errs.push(t+' '+m.text())});
    await pg.clock.install({time:new Date(t)});
    await pg.addInitScript(([docs,extra])=>{if(localStorage.getItem('__init'))return;localStorage.setItem('__init','1');for(const k in docs)localStorage.setItem('pvm:'+k,JSON.stringify(docs[k]));for(const k in extra)localStorage.setItem(k,typeof extra[k]==='string'?extra[k]:JSON.stringify(extra[k]));localStorage.setItem('pvmui:tour','1');localStorage.setItem('pvmui:intro','1');},[docs,extra]);
    await pg.goto(`http://localhost:${port}/index.html`);await pg.clock.runFor(1500);
    const out1={};
    const clickV=async v=>{await pg.click(v==='mas'?'#maspill':`.nav button[data-v="${v}"]`);await pg.clock.runFor(800);};
    const grab=async id=>pg.evaluate(id=>{const e=document.getElementById(id);return e?e.innerHTML:'(sin vista)';},id);
    for(const v of ['hoy','entreno','comida','progreso','mas']){await clickV(v);out[t+'|'+v]=await grab('v-'+v);}
    for(const m of ['guia','pg:cu','pg:fot','pg:med','blk','aj:General','aj:Avisos','aj:Tus datos']){await clickV('mas');const b=await pg.$(`[data-mas="${m}"]`);if(!b){out[t+'|mas-'+m]='(no hay)';continue;}await b.click();await pg.clock.runFor(800);out[t+'|mas-'+m]=await pg.evaluate(()=>[...document.querySelectorAll('.view')].filter(v=>!v.hidden&&v.offsetParent!==null).map(v=>v.id+':'+v.innerHTML).join('\n'));}
    await clickV('entreno');
    for(const k of ['lun','mar','mie','jue','vie','sab','sup']){const b=await pg.$(`[data-wd="${k}"]`);if(!b){out[t+'|entreno-'+k]='(sin chip)';continue;}await b.click();await pg.clock.runFor(600);out[t+'|entreno-'+k]=await grab('v-entreno');}
    await clickV('hoy');for(let i=0;i<3;i++){const b=await pg.$('#hwnav [data-wk]:last-child');if(!b)break;await b.click();await pg.clock.runFor(500);out[t+'|hoy+'+(i+1)]=await grab('v-hoy');}
    // semanas futuras y pasadas en hoy
    await ctx.close();}
  await br.close();return {out,errs};}
(async()=>{const A=await snap(portA);const Bb=portB?await snap(portB):null;
  const keys=Object.keys(A.out);let diff=[];
  if(Bb)for(const k of keys){const N=x=>x.replace(/\d{4}\.\d\d\.\d\d-[0-9a-f]{6}/g,"VER");if(N(A.out[k])!==N(Bb.out[k]))diff.push(k);}
  console.log('vistas',keys.length,'distintas',diff.length);diff.slice(0,10).forEach(k=>{const a=A.out[k],b=Bb.out[k];let i=0;while(a[i]===b[i])i++;console.log(' -',k,'\n   A:',a.slice(Math.max(0,i-80),i+120).replace(/\s+/g,' '),'\n   B:',b.slice(Math.max(0,i-80),i+120).replace(/\s+/g,' '));});
  console.log('errores A',A.errs.length,A.errs.slice(0,5));if(Bb)console.log('errores B',Bb.errs.length,Bb.errs.slice(0,5));
  if(process.env.DUMP)fs.writeFileSync(process.env.DUMP,JSON.stringify(Bb?Bb.out:A.out));})();
