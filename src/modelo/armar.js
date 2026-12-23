/* Arma ex/modelos.json con los movimientos (ejercicios.js, yoga.js y deportes.js) y las indicaciones (pasos.js). Uso: node src/modelo/armar.js
   Después: python3 build.py. La prueba tests/modelo.test.js avisa si se cambió algo y no se volvió a armar. */
var fs=require("fs"),path=require("path");
function red(v){if(typeof v==="number")return Math.round(v*1000)/1000;if(Array.isArray(v))return v.map(red);if(v&&typeof v==="object"){var o={},k;for(k in v)if(v[k]!==undefined)o[k]=red(v[k]);return o;}return v;}
function armar(){var M=Object.assign({},require("./ejercicios.js").M,require("./yoga.js").M,require("./deportes.js").M),T=fs.existsSync(path.join(__dirname,"pasos.js"))?require("./pasos.js"):{P:{},E:{}},o={};
  Object.keys(M).forEach(function(id){o[id]=mezcla(red(M[id]),T.P[id]);});return JSON.stringify({ev:T.E,m:o});}
/* de la segunda pose en adelante solo queda lo que cambia (mdAbre completa lo demás) */
function corta(m){if(m.k)m.k=m.k.map(function(P,i){if(!i)return P;var A=m.k[0],o={},k;for(k in P)if(JSON.stringify(P[k])!==JSON.stringify(A[k])&&!(A[k]===undefined&&/^[rcn]$/.test(k)&&!P[k].some(Boolean)))o[k]=P[k];return o;});return m;}
function mezcla(m,p){corta(m);if(p)m.t=p;return m;}
module.exports=armar;
if(require.main===module){var s=armar();fs.writeFileSync(path.join(__dirname,"../../ex/modelos.json"),s);console.log(Object.keys(JSON.parse(s).m).length+" ejercicios, "+Math.round(s.length/1024)+" KB");}
