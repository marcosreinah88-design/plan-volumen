/* Capas (28 dic 2026): las tarjetas de Entreno (.ex, y .ex.arm las de brazo) nunca llevan z-index; como #exlist es grid,
   con z-index se enciman en el descanso y en la barra de pestañas.  node tests/capas.test.js */
const fs=require('fs'),path=require('path');
const css=fs.readFileSync(path.join(__dirname,'../src/app.css'),'utf8').replace(/\/\*[\s\S]*?\*\//g,'');
const CL=['ex','en','arm','complete','fold','exdone'];let n=0,mal=0;
for(const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)){if(!/(^|;)\s*z-index\s*:/.test(m[2]))continue;
  for(const s of m[1].split(',')){n++;const c=s.trim().split(/[\s>+~]+/).pop();
    if(/^(\.[\w-]+)+$/.test(c)&&c.slice(1).split('.').every(x=>CL.includes(x))){mal++;console.error('FALLA: «'+s.trim()+'» le pone z-index a las tarjetas de Entreno');}}}
if(!n){console.error('FALLA: no se leyó ningún z-index');mal++;}
console.log('capas: '+n+' reglas con z-index, '+mal+' fallas');process.exit(mal?1:0);
