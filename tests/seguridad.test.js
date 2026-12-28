/* Revisión de seguridad automática (18 dic 2026, pedido de Marcos: "agrega ciberseguridad"). Corre con `node tests/seguridad.test.js`
   después de `python3 build.py`. Falla si alguien, sin querer:
   - afloja la CSP (scripts sin huella, 'unsafe-inline'/'unsafe-eval' en scripts, conexiones a sitios nuevos sin revisar, marcos),
   - mete eval / new Function / document.write en el código,
   - pega una clave secreta (Supabase secret/service_role, GitHub, Google/Gemini, llaves privadas) en src/, supabase/ o la raíz,
   - abre las tablas de Supabase (cada tabla con RLS y sin permisos para anon/authenticated) o deja funciones SQL sin revoke,
   - quita la revisión de sesión de las funciones del servidor o abre su CORS a cualquier origen,
   - usa una acción de GitHub sin fijar por commit en flujos que ven secretos. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
const rd=f=>fs.readFileSync(path.join(R,f),'utf8');let fallas=[];const ok=(c,m)=>{if(!c)fallas.push(m);};

// 1. CSP de index.html
const html=rd('index.html');const m=/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/.exec(html);
ok(m,'index.html sin CSP');
if(m){const csp={};m[1].split(';').map(s=>s.trim()).filter(Boolean).forEach(d=>{const p=d.split(/\s+/);csp[p[0]]=p.slice(1);});
  ok(csp['default-src']&&csp['default-src'].join(' ')==="'none'","default-src debe ser 'none'");
  // único sitio de fuera permitido para scripts y marcos: el CAPTCHA de Cloudflare (Turnstile), y solo si hay Site key en src/nube.js
  const TS=/,ts:"([^"]+)"\}/.test(rd('src/nube.js')),CF='https://challenges.cloudflare.com';
  ok(csp['script-src']&&csp['script-src'].length&&csp['script-src'].every(x=>/^'sha256-[A-Za-z0-9+/=]+'$/.test(x)||(TS&&x===CF)),'script-src solo con huellas sha256 (y Turnstile)');
  ok(csp['frame-src']&&csp['frame-src'].join(' ')==="'self'"+(TS?' '+CF:''),"frame-src: solo este sitio (lector de códigos) y Turnstile");
  // las letras van en fuentes/: pedirlas a Google le daba la IP de cada persona, y el aviso no lo decía
  ok((csp['font-src']||[]).join(' ')==="'self'"&&(csp['style-src']||[]).join(' ')==="'self' 'unsafe-inline'",'font-src y style-src: solo este sitio');
  ['object-src','base-uri','form-action'].forEach(k=>ok(csp[k]&&csp[k].join(' ')==="'none'",k+" debe ser 'none'"));
  const CON=["'self'",'https://api.github.com','https://gist.githubusercontent.com','https://generativelanguage.googleapis.com','https://world.openfoodfacts.org'];
  // Drive de la persona (entrar con Google): solo si hay Client ID en src/legal.js. Revisado el 27 dic 2026: el permiso es drive.appdata
  if(/CTA_ID=\{google:"[^"]+"/.test(rd('src/legal.js')))CON.push('https://www.googleapis.com');
  (csp['connect-src']||[]).forEach(x=>ok(CON.indexOf(x)>=0||/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(x),'connect-src nuevo sin revisar: '+x));
  // imágenes de fuera: solo los cuadros del mapa del GPS (src/mapa.js)
  (csp['img-src']||[]).forEach(x=>ok(["'self'",'data:','blob:','https://tile.openstreetmap.org'].indexOf(x)>=0,'img-src nuevo sin revisar: '+x));
  const scripts=[...html.matchAll(/<script(?![^>]*type="application\/json")[^>]*>/g)];
  ok(scripts.every(s=>!/\ssrc=/.test(s[0])),'no se cargan scripts de fuera');}
ok(/<meta name="referrer" content="no-referrer">/.test(html),'falta referrer no-referrer');

// 1b. cámara de técnica (camara/): solo habla con este mismo sitio, así el video no puede salir; sin eval de JS
const cam=rd('camara/index.html'),mc=/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/.exec(cam);ok(mc,'camara/index.html sin CSP');
if(mc){const c={};mc[1].split(';').map(s=>s.trim()).filter(Boolean).forEach(d=>{const p=d.split(/\s+/);c[p[0]]=p.slice(1).join(' ');});
  ok(c['default-src']==="'none'"&&c['connect-src']==="'self'"&&c['img-src']==="'self'"&&c['frame-src']==="'none'"&&c['form-action']==="'none'",'camara: la CSP deja hablar con otro sitio');
  ok(/^'self' 'wasm-unsafe-eval' 'sha256-[A-Za-z0-9+/=]+'$/.test(c['script-src']||''),'camara: script-src');}
ok(!/MediaRecorder|toDataURL|toBlob|captureStream|sendBeacon/.test(rd('src/camara/camara.js')),'camara: no debe grabar ni exportar video');
ok(!/odml\.pa\.googleapis|play\.googleapis/.test(rd('camara/ia/0.10.35/vision_bundle.mjs')),'camara: la librería manda estadísticas a Google');

// 1c. lector de códigos (escaner/): igual que la cámara, la imagen no puede salir
const esc=rd('escaner/index.html'),me=/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/.exec(esc);ok(me,'escaner/index.html sin CSP');
if(me){const c={};me[1].split(';').map(s=>s.trim()).filter(Boolean).forEach(d=>{const p=d.split(/\s+/);c[p[0]]=p.slice(1).join(' ');});
  ok(c['default-src']==="'none'"&&c['connect-src']==="'self'"&&c['img-src']==="'none'"&&c['frame-src']==="'none'"&&c['form-action']==="'none'",'escaner: la CSP deja hablar con otro sitio');
  ok(/^'self' 'wasm-unsafe-eval' 'sha256-[A-Za-z0-9+/=]+'$/.test(c['script-src']||''),'escaner: script-src');}
ok(!/MediaRecorder|toDataURL|toBlob|captureStream|sendBeacon|fetch\(/.test(rd('src/escaner/lector.js')),'escaner: no debe grabar ni exportar la imagen');

// 2. código peligroso
const SRC=fs.readdirSync(path.join(R,'src')).filter(f=>/\.js$/.test(f)).map(f=>['src/'+f,rd('src/'+f)]);
SRC.forEach(([f,s])=>{ok(!/\beval\s*\(|new\s+Function\s*\(|document\.write\s*\(/.test(s),f+': eval/new Function/document.write');
  ok(!/setTimeout\s*\(\s*["'`]|setInterval\s*\(\s*["'`]/.test(s),f+': setTimeout/setInterval con texto');});

// 3. claves secretas en archivos del repo
const SEC=[[/sb_secret_[A-Za-z0-9_-]{10,}/,'clave secreta de Supabase'],[/"role"\s*:\s*"service_role"|eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]*c2VydmljZV9yb2xl/,'service_role de Supabase'],
  [/gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}/,'token de GitHub'],[/AIza[0-9A-Za-z_-]{35}/,'clave de Google/Gemini'],[/-----BEGIN [A-Z ]*PRIVATE KEY-----/,'llave privada'],
  [/sbp_[a-f0-9]{30,}/,'token de acceso de Supabase']];
function walk(d,out){fs.readdirSync(path.join(R,d),{withFileTypes:true}).forEach(e=>{const p=d?d+'/'+e.name:e.name;
  if(e.isDirectory()){if(!/^(\.git|node_modules|icons|ex)$/.test(e.name))walk(p,out);}else if(/\.(js|mjs|ts|json|html|md|yml|yaml|toml|sql|py|txt)$/.test(e.name))out.push(p);});return out;}
walk('',[]).forEach(f=>{const s=rd(f);SEC.forEach(([re,n])=>ok(!re.test(s),f+': parece '+n));});
const nube=rd('src/nube.js');ok(/pub:"(sb_publishable_[A-Za-z0-9_-]+)?"/.test(nube),'src/nube.js: pub debe ser una publishable key');

// 4. Supabase: tablas cerradas y funciones con revoke
const SQL=fs.readdirSync(path.join(R,'supabase/sql')).map(f=>rd('supabase/sql/'+f)).join('\n');
[...SQL.matchAll(/create table if not exists public\.(\w+)/g)].forEach(t=>{const n=t[1];
  ok(new RegExp('alter table public\\.'+n+' enable row level security').test(SQL),'tabla '+n+' sin RLS');
  ok(!new RegExp('create policy[^;]*on public\\.'+n,'i').test(SQL)||/--\s*regla revisada/.test(SQL),'tabla '+n+' con regla (policy) sin revisar');
  ok(!new RegExp('grant [^;]*on (table )?public\\.'+n+'[^;]* to (anon|authenticated|public)','i').test(SQL),'tabla '+n+' con permisos para la app');});
[...SQL.matchAll(/create or replace function public\.(\w+)\(([^)]*)\)/g)].forEach(f=>{const n=f[1];
  ok(new RegExp('revoke all on function public\\.'+n+'\\(').test(SQL),'función '+n+' sin revoke');
  ok(new RegExp('function public\\.'+n+'\\([^)]*\\)[^$]*security definer set search_path = \'\'').test(SQL),'función '+n+' sin search_path fijo');});

// 5. funciones del servidor
fs.readdirSync(path.join(R,'supabase/functions')).forEach(d=>{const s=rd('supabase/functions/'+d+'/index.ts');
  ok(!/Access-Control-Allow-Origin"\s*:\s*"\*"/.test(s),d+': CORS abierto a todos');
  ok(/getUser\(tok\)|avisos_reloj_ok/.test(s),d+': sin revisar sesión');});

// 6. acciones de GitHub fijadas por commit
fs.readdirSync(path.join(R,'.github/workflows')).forEach(f=>{const s=rd('.github/workflows/'+f);
  [...s.matchAll(/uses:\s*([^\s#]+)/g)].forEach(u=>ok(/^\.\//.test(u[1])||/@[0-9a-f]{40}$/.test(u[1]),f+': acción sin fijar por commit: '+u[1]));});

// 7. flujos de GitHub: permisos mínimos y sin inyección de datos del PR en comandos
fs.readdirSync(path.join(R,'.github/workflows')).forEach(f=>{const s=rd('.github/workflows/'+f);
  ok(/^permissions:\s*\n\s+contents: read/m.test(s),f+': falta "permissions: contents: read" arriba');
  ok(!/write-all|pull_request_target|workflow_run/.test(s),f+': permisos amplios o disparador peligroso (pull_request_target/workflow_run)');
  ok(!/\$\{\{\s*github\.(event|head_ref)/.test(s),f+': usa datos del evento (título, rama, comentario) dentro del flujo: riesgo de inyección');});

// 8. CAPTCHA: la alta de usuario anónimo manda el token de Turnstile
const NIA=rd('src/nutriologo.js');
ok(/function niaAlta\(\)[\s\S]*?gotrue_meta_security:\{captcha_token:t\}/.test(NIA),'nutriologo.js: la alta anónima ya no manda el CAPTCHA');
ok(!/niaAuth\("signup"/.test(NIA.replace(/function niaAlta\(\)[\s\S]*?\n(?=\/\*|function )/,'')),'nutriologo.js: alta anónima fuera de niaAlta (sin CAPTCHA)');

if(fallas.length){console.error('SEGURIDAD: '+fallas.length+' falla(s)\n - '+fallas.join('\n - '));process.exit(1);}
console.log('seguridad: todo bien');
