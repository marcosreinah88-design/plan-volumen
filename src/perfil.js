/* ===== perfil (fase 1 del plan de app pública, 15 dic 2026)
   Todo lo personal vive en el perfil y no en el resto del código: horario (gym, sueño, clases, vacaciones, semestres, pausas),
   horas y notas de cada comida, metas, medicamento, lesión y textos propios de la Guía. El código solo lee PF.
   - PERFIL0: perfil genérico (sin datos de nadie). Es la base; el perfil de cada quien reemplaza sus claves.
   - El perfil de cada quien es el documento "perfil" {p:{...},_t} del equipo: se guarda, respalda y sincroniza cifrado
     como los demás (DOCRE) y pasa por pfSan() (texto sin < > " ' ` \; HTML solo con etiquetas permitidas en TX, PDSET y PDINS).
   - PDSET: textos de data.json que se reemplazan ("ruta.con.puntos": valor). PDINS: notas que se insertan [ruta, posición, texto].
   - Si el perfil cambia (sincronización o respaldo), la app se recarga para leerlo (pfReload en renderAll).
   - Paso 1c (15 dic 2026): el perfil de Marcos ya vive solo en sus equipos y en su gist cifrado; aquí no queda ningún dato suyo.
   ===== */
var PERFIL0={
 "GYMT": {
  "lun": "18:00",
  "mar": "18:00",
  "mie": "18:00",
  "jue": "18:00",
  "vie": "18:00",
  "sab": "18:00"
 },
 "SUE": {
  "dom": [
   "7:00",
   "23:00",
   "7 a 9 horas de sueño"
  ],
  "lun": [
   "7:00",
   "23:00",
   "7 a 9 horas de sueño"
  ],
  "mar": [
   "7:00",
   "23:00",
   "7 a 9 horas de sueño"
  ],
  "mie": [
   "7:00",
   "23:00",
   "7 a 9 horas de sueño"
  ],
  "jue": [
   "7:00",
   "23:00",
   "7 a 9 horas de sueño"
  ],
  "vie": [
   "7:00",
   "23:00",
   "7 a 9 horas de sueño"
  ],
  "sab": [
   "7:00",
   "23:00",
   "7 a 9 horas de sueño"
  ]
 },
 "CLS": {},
 "VAC0": {
  "i": "2000-01-01",
  "f": "2000-01-01"
 },
 "VGYMT": {
  "lun": "18:00",
  "mar": "18:00",
  "mie": "18:00",
  "jue": "18:00",
  "vie": "18:00",
  "sab": "18:00"
 },
 "VSUE": {
  "dom": [
   "7:00",
   "23:00",
   "7 a 9 horas de sueño"
  ],
  "lun": [
   "7:00",
   "23:00",
   "7 a 9 horas de sueño"
  ],
  "mar": [
   "7:00",
   "23:00",
   "7 a 9 horas de sueño"
  ],
  "mie": [
   "7:00",
   "23:00",
   "7 a 9 horas de sueño"
  ],
  "jue": [
   "7:00",
   "23:00",
   "7 a 9 horas de sueño"
  ],
  "vie": [
   "7:00",
   "23:00",
   "7 a 9 horas de sueño"
  ],
  "sab": [
   "7:00",
   "23:00",
   "7 a 9 horas de sueño"
  ]
 },
 "VCLS": {},
 "SEMS": [],
 "PAUSAS": [],
 "DCL": [
  "",
  "",
  "",
  "",
  "",
  "",
  ""
 ],
 "H1": {
  "HRS": {
   "LM": {
    "des": "7:30",
    "col": "11:00",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "MJ": {
    "des": "7:30",
    "col": "11:00",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "V": {
    "des": "7:30",
    "col": "11:00",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "S": {
    "des": "7:30",
    "col": "11:00",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "D": {
    "des": "7:30",
    "col": "11:00",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "VL": {
    "des": "7:30",
    "col": "11:00",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "VV": {
    "des": "7:30",
    "col": "11:00",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "VS": {
    "des": "7:30",
    "col": "11:00",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "VD": {
    "des": "7:30",
    "col": "11:00",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "PL": {
    "des": "7:30",
    "col": "11:00",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "PM": {
    "des": "7:30",
    "col": "11:00",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "PV": {
    "des": "7:30",
    "col": "11:00",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   }
  },
  "HNOTE": {},
  "HNAME": {
   "S": {
    "pre": "Merienda"
   },
   "D": {
    "pre": "Merienda"
   }
  }
 },
 "H2": {
  "HRS": {
   "LM": {
    "des": "7:30",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "MJ": {
    "des": "7:30",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "V": {
    "des": "7:30",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "S": {
    "des": "7:30",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "D": {
    "des": "7:30",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "VL": {
    "des": "7:30",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "VV": {
    "des": "7:30",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "VS": {
    "des": "7:30",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "VD": {
    "des": "7:30",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "PL": {
    "des": "7:30",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "PM": {
    "des": "7:30",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   },
   "PV": {
    "des": "7:30",
    "com": "14:00",
    "pre": "16:30",
    "cen": "20:30"
   }
  },
  "HNOTE": {},
  "HNAME": {}
 },
 "BASEKG": null,
 "TANITA": null,
 "WMETA": null,
 "TGOAL": null,
 "MED": 0,
 "LEGK": {},
 "TX": {},
 "PDSET": {},
 "PDINS": [],
 "RUT": null,
 "DIETA": null,
 "BV": null,
 "HORU": null,
 "HORS": [],
 "RUTH": [],
 "DIETAH": []
};
var PFTAG={b:1,i:1,em:1,strong:1,small:1,p:1,div:1,span:1,section:1,h2:1,h3:1,h4:1,ul:1,ol:1,li:1,a:1,br:1,table:1,thead:1,tbody:1,tr:1,th:1,td:1,sup:1,sub:1};
function pfEsc(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
/* HTML permitido: solo etiquetas de PFTAG, atributos class/style simples y href https; lo demás se queda como texto o se quita */
function pfHtml(s){if(typeof s!=="string")return "";if(typeof DOMParser==="undefined")return pfEsc(s);
  var doc=new DOMParser().parseFromString("<body>"+s.slice(0,40000)+"</body>","text/html"),out="";
  (function walk(n){for(var c=n.firstChild;c;c=c.nextSibling){
    if(c.nodeType===3){out+=pfEsc(c.nodeValue);continue;}
    if(c.nodeType===8){out+="<!--"+String(c.nodeValue).replace(/-/g,"")+"-->";continue;}
    if(c.nodeType!==1)continue;var t=c.tagName.toLowerCase();if(!PFTAG[t]){walk(c);continue;}
    var at="";for(var i=0;i<c.attributes.length;i++){var a=c.attributes[i],v=a.value;
      if(a.name==="class"&&/^[\w -]{0,80}$/.test(v))at+=' class="'+v+'"';
      else if(a.name==="style"&&/^[\w :;.%#()-]{0,120}$/.test(v)&&!/url|expression/i.test(v))at+=' style="'+v+'"';
      else if(t==="a"&&a.name==="href"&&/^https:\/\/[^"<>\s]{1,300}$/.test(v))at+=' href="'+v.replace(/&/g,"&amp;")+'"';
      else if(t==="a"&&a.name==="target"&&v==="_blank")at+=' target="_blank"';
      else if(t==="a"&&a.name==="rel"&&/^[a-z ]{1,40}$/.test(v))at+=' rel="'+v+'"';}
    if(t==="br"){out+="<br>";continue;}
    out+="<"+t+at+">";walk(c);out+="</"+t+">";}})(doc.body);
  return out;}
/* perfil que llega del equipo, de un respaldo o de GitHub: misma forma que PERFIL0, texto limpio */
function pfSan(v){
  var BK={"__proto__":1,"constructor":1,"prototype":1};
  function txt(x){return typeof x==="string"?x.slice(0,600).replace(/[<>"'`\\\u0000-\u001f\u007f\u2028\u2029]/g,""):x;}
  function deep(x,dep){if(x===null||typeof x==="boolean")return x;if(typeof x==="number")return isFinite(x)?x:null;if(typeof x==="string")return txt(x);
    if(dep>6||typeof x!=="object")return undefined;
    if(Array.isArray(x))return x.slice(0,200).map(function(y){var z=deep(y,dep+1);return z===undefined?null:z;});
    var o={};Object.keys(x).slice(0,200).forEach(function(k){if(BK[k]||!/^[\w.-]{1,60}$/.test(k))return;var z=deep(x[k],dep+1);if(z!==undefined)o[k]=z;});return o;}
  if(!v||typeof v!=="object"||Array.isArray(v))return null;
  var p=v.p&&typeof v.p==="object"&&!Array.isArray(v.p)?v.p:{},o={};
  Object.keys(PERFIL0).forEach(function(k){if(!(k in p))return;
    if(k==="TX"||k==="PDSET"){var src=p[k],m={};if(src&&typeof src==="object")Object.keys(src).slice(0,60).forEach(function(q){if(BK[q]||!/^[\w.]{1,80}$/.test(q)||q.split(".").some(function(z){return BK[z];}))return;
      m[q]=/^(lca|PDSET)/.test(q)||k==="PDSET"?pfHtml(src[q]):txt(src[q]);});o[k]=m;}
    else if(k==="PDINS"){o[k]=(Array.isArray(p[k])?p[k]:[]).slice(0,40).filter(function(r){return Array.isArray(r)&&typeof r[0]==="string"&&/^[\w.]{1,80}$/.test(r[0])&&!r[0].split(".").some(function(z){return BK[z];})&&typeof r[1]==="number"&&typeof r[2]==="string";}).map(function(r){return [r[0],Math.max(0,Math.min(50,Math.floor(r[1]))),pfHtml(r[2])];});}
    else{var z=deep(p[k],0);if(z!==undefined)o[k]=z;}});
  var out={p:o};if(typeof v._t==="number")out._t=v._t;if(v.mig===1)out.mig=1;return out;}
var PF=(function(){
  var raw=null;try{raw=JSON.parse(localStorage.getItem("pvm:perfil")||"null");}catch(e){}
  var c=raw?pfSan(raw):null,o=JSON.parse(JSON.stringify(PERFIL0));
  if(c)Object.keys(c.p).forEach(function(k){o[k]=c.p[k];});
  o._own=!!(c&&Object.keys(c.p).length);
  return o;})();
var PFRAW=(function(){try{return localStorage.getItem("pvm:perfil")||"";}catch(e){return "";}})();
/* el perfil cambió en este equipo (llegó por sincronización o respaldo): recargar una vez para leerlo */
function pfReload(){var now="";try{now=localStorage.getItem("pvm:perfil")||"";}catch(e){}if(now!==PFRAW){PFRAW=now;try{location.reload();}catch(e){}return true;}return false;}
(function(){
  function at(p){var o=PD;p.split(".").forEach(function(k){o=o==null||!Object.prototype.hasOwnProperty.call(o,k)?undefined:o[k];});return o;}
  (PF.PDINS||[]).forEach(function(x){var a=at(x[0]);if(Array.isArray(a))a.splice(x[1],0,x[2]);});
  Object.keys(PF.PDSET||{}).forEach(function(k){var i=k.lastIndexOf("."),o=at(k.slice(0,i)),f=k.slice(i+1);if(o&&typeof o==="object"&&Object.prototype.hasOwnProperty.call(o,f))o[f]=PF.PDSET[k];});
})();
