/* Sonda (28 dic 2026): mira desde fuera la app publicada y la nube REAL, como lo haría un desconocido. Solo lee, no crea nada y no usa claves
   secretas. La corre .github/workflows/sonda.yml cada semana: si alguien abre una tabla desde el panel de Supabase, GitHub manda un correo.
   A mano: node tests/sonda.js */
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(R,f),'utf8');
const nube=rd('src/nube.js').split('var NUBE=')[1],U=/url:"([^"]+)"/.exec(nube)[1],K=/pub:"([^"]+)"/.exec(nube)[1],APP='https://marcosreinah88-design.github.io/plan-volumen/';
let n=0,mal=[];const ok=(c,m)=>{n++;if(!c)mal.push(m);};
async function pide(u,o){for(let i=0;;i++){try{const r=await fetch(u,{...o,redirect:'manual',signal:AbortSignal.timeout(20000)});if(r.status<500||i>1)return {s:r.status,h:r.headers,t:await r.text()};}catch(e){if(i>1)throw new Error(u+' no contesta: '+e.message);}await new Promise(k=>setTimeout(k,3000));}}
const J={apikey:K,'content-type':'application/json'},SQL=fs.readdirSync(path.join(R,'supabase/sql')).map(f=>rd('supabase/sql/'+f)).join('\n');
(async()=>{
  // tablas: leer y escribir deben dar "permission denied" (42501). Una lista vacía ya sería una tabla abierta.
  // PGRST205 = todavía no existe (falta correr su SQL): tampoco se puede abrir, solo se avisa.
  const T=[...new Set([...SQL.matchAll(/create table if not exists public\.(\w+)/g)].map(m=>m[1]))];
  await Promise.all(T.map(async t=>{const a=await pide(`${U}/rest/v1/${t}?select=*&limit=1`,{headers:J}),b=await pide(`${U}/rest/v1/${t}`,{method:'POST',headers:J,body:'{}'});
    if(/PGRST205/.test(a.t))console.log(`aviso: la tabla ${t} aún no existe en la nube`);
    ok(a.s>=400&&/42501|PGRST205/.test(a.t),`tabla ${t}: se puede leer (${a.s})`);ok(b.s>=400&&/42501|PGRST205/.test(b.t),`tabla ${t}: se puede escribir (${b.s})`);}));
  // funciones sin sesión (solo las que no llevan datos, para no cambiar nada)
  for(const f of ['amg_yo','amg_lista','amg_h_lista','amg_j_mia','amg_r_mios']){const a=await pide(`${U}/rest/v1/rpc/${f}`,{method:'POST',headers:J,body:'{}'});ok(a.s>=400&&/42501/.test(a.t),`función ${f} abierta sin sesión (${a.s})`);}
  for(const e of ['auth','vault','cron','storage']){const a=await pide(`${U}/rest/v1/x`,{headers:{...J,'accept-profile':e}});ok(a.s===406,`el esquema ${e} se ve desde fuera (${a.s})`);}
  const b=await pide(U+'/storage/v1/bucket',{headers:J});ok(b.s>=400||b.t.trim()==='[]','hay carpetas de archivos públicas');
  const x=await pide(U+'/auth/v1/signup',{method:'POST',headers:J,body:'{}'});ok(x.s===400&&/captcha/.test(x.t),`se crean usuarios sin CAPTCHA (${x.s})`);
  const c=JSON.parse((await pide(U+'/auth/v1/settings',{headers:J})).t);ok(!c.external.email&&!c.external.phone,'se prendió el registro por correo o teléfono');
  for(const f of fs.readdirSync(path.join(R,'supabase/functions'))){const a=await pide(`${U}/functions/v1/${f}`,{method:'POST',headers:{'content-type':'application/json'},body:'{}'});ok(a.s===401,`función ${f} contesta sin sesión (${a.s})`);}
  // la app publicada
  const h=await pide(APP);ok(h.s===200&&/http-equiv="Content-Security-Policy"/.test(h.t),`la app publicada no trae su CSP (${h.s})`);ok(/max-age=\d{7,}/.test(h.h.get('strict-transport-security')||''),'falta HSTS (siempre https)');
  for(const f of ['.git/config','.env','.claude/settings.local.json','supabase/.env']){const a=await pide(APP+f);ok(a.s===404,`se puede bajar ${f} (${a.s})`);}
})().catch(e=>mal.push(e.message)).then(()=>{console.log(mal.length?'SONDA: '+mal.length+' de '+n+' mal\n - '+mal.join('\n - '):'sonda: '+n+' revisiones bien');process.exit(mal.length?1:0);});
