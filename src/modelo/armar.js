/* Arma ex/modelos.json con los movimientos (ejercicios.js) y las indicaciones (pasos.js). Uso: node src/modelo/armar.js
   Después: python3 build.py. La prueba tests/modelo.test.js avisa si se cambió algo y no se volvió a armar. */
var fs=require("fs"),path=require("path");
function red(v){if(typeof v==="number")return Math.round(v*1000)/1000;if(Array.isArray(v))return v.map(red);if(v&&typeof v==="object"){var o={},k;for(k in v)if(v[k]!==undefined)o[k]=red(v[k]);return o;}return v;}
function armar(){var M=require("./ejercicios.js").M,T=fs.existsSync(path.join(__dirname,"pasos.js"))?require("./pasos.js"):{P:{},E:{}},o={};
  Object.keys(M).forEach(function(id){o[id]=mezcla(red(M[id]),T.P[id]);});return JSON.stringify({ev:T.E,m:o});}
function mezcla(m,p){if(p)m.t=p;return m;}
module.exports=armar;
if(require.main===module){var s=armar();fs.writeFileSync(path.join(__dirname,"../../ex/modelos.json"),s);console.log(Object.keys(JSON.parse(s).m).length+" ejercicios, "+Math.round(s.length/1024)+" KB");}
