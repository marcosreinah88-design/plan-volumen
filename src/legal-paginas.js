/* aviso.html, terminos.html y licencias.html: los mismos textos de src/legal.js en páginas sueltas, para leerlos sin abrir la app y para los enlaces
   que pide Google al registrar la app (27 dic 2026). Los llama build.py; no editar las páginas a mano. Uso: node src/legal-paginas.js */
"use strict";
const fs=require("fs"),path=require("path"),L=require("./legal.js"),R=path.join(__dirname,"..");
const css=`:root{color-scheme:light dark;--bg:#EEF1F3;--tx:#14191D;--mu:#55606A;--ac:#2C5BE0}
@media (prefers-color-scheme:dark){:root{--bg:#0E1113;--tx:#E9EDF0;--mu:#9AA5AE;--ac:#8FB0FF}}
body{margin:0;background:var(--bg);color:var(--tx);font:17px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:680px;margin:0 auto;padding:28px 20px 56px;overflow-wrap:break-word}
nav{display:flex;flex-wrap:wrap;gap:4px 20px;margin-bottom:12px}nav a{padding:10px 0}a{color:var(--ac)}
h1{font-size:30px;line-height:1.15;margin:12px 0 4px}h2{font-size:20px;line-height:1.3;margin:32px 0 6px}
p{margin:8px 0}ul,ol{padding-left:22px}li{margin:6px 0}.muted{color:var(--mu)}.small{font-size:15px}`;
function pag(titulo,desc,cuerpo,otra){
  const h=cuerpo.replace(/<(\/?)h2>/g,"<$1h1>").replace(/<(\/?)h3>/g,"<$1h2>");
  if(/<script|<button|\son\w+=/i.test(h))throw new Error(titulo+": las páginas van sin botones ni código");
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${titulo} · Plan de Volumen</title>
<meta name="description" content="${desc}">
<link rel="icon" href="icons/icon-192.png">
<style>${css}</style>
</head>
<body>
<main>
<nav><a href="./">Abrir Plan de Volumen</a>${otra}</nav>
${h}
</main>
</body>
</html>
`;}
const LI={aviso:'<a href="aviso.html">Aviso de privacidad</a>',terminos:'<a href="terminos.html">Términos de uso</a>',licencias:'<a href="licencias.html">Licencias y créditos</a>'};
[["aviso","Aviso de privacidad","Qué datos usa la app Plan de Volumen, para qué, dónde se guardan y cómo borrarlos.",L.LEGAL_AVISO],
 ["terminos","Términos de uso","Reglas y límites de la app Plan de Volumen.",L.LEGAL_TERM],
 ["licencias","Licencias y créditos","Letras, datos y programas de otros que usa la app Plan de Volumen, con su licencia.",L.LEGAL_LIC]].forEach(function(p){
  fs.writeFileSync(path.join(R,p[0]+".html"),pag(p[1],p[2],p[3](),Object.keys(LI).filter(k=>k!==p[0]).map(k=>LI[k]).join("")));});
