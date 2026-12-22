/* ===== cambiar ejercicio: datos (22 dic 2026, pedido por Marcos: "como Hevy", para cuando la máquina está ocupada)
   Funciones puras (sin DOM), las usan app.js (applyAlt, doneSets, allEx, sanDoc) y cambiar.js (la hoja).
   - Solo hoy: en el documento del día, dd.sw = {idDelEjercicioDeLaRutina: idDeLaBiblioteca}. {} vacío = "volví al de siempre"
     (se guarda vacío y no se borra, para que al juntar copias no regrese el cambio viejo).
   - Siempre: cfg.sw = {idDelEjercicioDeLaRutina: [{e:idDeLaBiblioteca, d:"desde", h:"hasta, sin incluir"}]}. Con fechas para que
     las semanas pasadas se sigan viendo con el ejercicio que de verdad hiciste. "Volver" cierra el periodo (pone h).
   - Las llaves son ids de la rutina (exId) y los valores ids de la biblioteca (EJX); el historial del nuevo se guarda con su
     propio id (o con el id de la rutina si es el mismo ejercicio, ver swHid en app.js). ===== */
/* sin variables de arriba: sanDoc() las usa al abrir la app, antes de que esta parte del archivo corra */
function swIdOk(x){return typeof x==="string"&&/^[a-z0-9-]{1,80}$/.test(x);}
function swFeOk(x){return typeof x==="string"&&/^\d{4}-\d\d-\d\d$/.test(x);}
function swEsObj(x){return x!=null&&typeof x==="object"&&!Array.isArray(x);}
/* día: hasta 30 cambios; {} se queda (significa "sin cambios"); basura → null */
function swSanDia(o){if(!swEsObj(o))return null;var out={},n=0;Object.keys(o).forEach(function(k){var v=o[k];if(n<30&&swIdOk(k)&&swIdOk(v)&&v!==k){out[k]=v;n++;}});return out;}
/* siempre: hasta 40 ejercicios con hasta 20 periodos cada uno, en orden por fecha; sin nada válido → null */
function swSanFijo(o){if(!swEsObj(o))return null;var out={},n=0;Object.keys(o).forEach(function(k){if(n>=40||!swIdOk(k)||!Array.isArray(o[k]))return;
  var L=o[k].filter(function(p){return swEsObj(p)&&swIdOk(p.e)&&p.e!==k&&swFeOk(p.d)&&(p.h==null||(swFeOk(p.h)&&p.h>p.d));})
    .map(function(p){var q={e:p.e,d:p.d};if(p.h)q.h=p.h;return q;}).sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:0;}).slice(-20);
  if(L.length){out[k]=L;n++;}});return n?out:null;}
/* qué ejercicio va en lugar de `id` el día dIso ("siempre"); null si ninguno */
function swFijoEn(P,id,dIso){var L=swEsObj(P)&&Array.isArray(P[id])?P[id]:null;if(!L)return null;
  for(var i=L.length-1;i>=0;i--){var p=L[i];if(p&&p.d<=dIso&&(!p.h||dIso<p.h))return p.e;}return null;}
/* cierra el periodo que va el día dIso (desde ese día ya no cuenta); si empezó ese mismo día, se borra */
function swQuita(P,id,dIso){var o=JSON.parse(JSON.stringify(swEsObj(P)?P:{})),L=Array.isArray(o[id])?o[id]:[];
  L=L.map(function(p){if(p.d<=dIso&&(!p.h||dIso<p.h)){p=JSON.parse(JSON.stringify(p));p.h=dIso;}return p;}).filter(function(p){return !p.h||p.h>p.d;});
  if(L.length)o[id]=L;else delete o[id];return o;}
/* cambia `id` por `nid` desde dIso para siempre (cierra el anterior y quita los que empezaban después) */
function swPon(P,id,nid,dIso){var o=swQuita(P,id,dIso),L=(o[id]||[]).filter(function(p){return p.d<dIso;});
  if(nid!==id)L.push({e:nid,d:dIso});if(L.length)o[id]=L;else delete o[id];return o;}
/* todos los ids nuevos que alguna vez tomaron el lugar de `id` (para el historial y Progreso) */
function swTodos(P,dias,id){var s={};((swEsObj(P)&&P[id])||[]).forEach(function(p){s[p.e]=1;});(dias||[]).forEach(function(w){if(swEsObj(w)&&typeof w[id]==="string")s[w[id]]=1;});return Object.keys(s);}
/* para buscar sin acentos ni mayúsculas */
function swNorm(s){return String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();}
if(typeof module!=="undefined")module.exports={swSanDia:swSanDia,swSanFijo:swSanFijo,swFijoEn:swFijoEn,swQuita:swQuita,swPon:swPon,swTodos:swTodos,swNorm:swNorm};
