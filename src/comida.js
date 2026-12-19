/* ===== Comida visual (19 dic 2026). Pedido por Marcos: "la sección de comida se ve pésimo, es puro texto y cualquiera se pierde
   y cero dan ganas de leerlo… hazlo más visualmente agradable", pensando en alguien con muy poca paciencia.
   Aquí solo van las piezas de dibujo de la pestaña Comida (renderComida en app.js las usa): iconos de comida,
   la descripción de cada platillo partida en renglones de ingredientes, y el renglón de cada cosa del súper.
   No cambia ningún platillo, cantidad ni número: solo cómo se ve. ===== */

/* icono por palabra: gana la que sale primero en el texto (fuera de paréntesis). Solo nombres comunes en México */
var CM_IC=[[/crema de cacahuate|cacahuate/i,"🥜"],[/teriyaki/i,"🥢"],[/licuado|batido|isopure|scoop|prote[ií]na en polvo/i,"🥤"],
  [/leche/i,"🥛"],[/yogur/i,"🥣"],[/pl[aá]tano/i,"🍌"],[/manzana/i,"🍎"],[/fresa|mermelada/i,"🍓"],[/naranja|mandarina/i,"🍊"],[/lim[oó]n/i,"🍋"],
  [/uva/i,"🍇"],[/pera/i,"🍐"],[/papaya|mango|pi[ñn]a|mel[oó]n|sand[ií]a|fruta/i,"🍉"],[/avena|granola|cereal/i,"🥣"],[/miel/i,"🍯"],
  [/bolillo|pan /i,"🍞"],[/\bpan$/i,"🍞"],[/tostada/i,"🫓"],[/tortilla|tortillina/i,"🫓"],[/arroz/i,"🍚"],[/pasta|espagueti|fideo/i,"🍝"],
  [/papa/i,"🥔"],[/frijol/i,"🫘"],[/lenteja|garbanzo/i,"🫘"],[/pollo|pechuga|pierna|muslo|tinga/i,"🍗"],[/hamburguesa/i,"🍔"],
  [/cerdo|lomo/i,"🐖"],[/res\b|carne|bistec|picadillo|chili/i,"🥩"],[/at[uú]n|salm[oó]n|tilapia|pescado/i,"🐟"],[/camar[oó]n/i,"🦐"],[/huevo|claras/i,"🥚"],
  [/jam[oó]n|tocino/i,"🥓"],[/queso|parmesano|panela|oaxaca|mozzarella/i,"🧀"],[/br[oó]coli/i,"🥦"],[/champi[ñn]/i,"🍄"],
  [/pimiento/i,"🫑"],[/zanahoria/i,"🥕"],[/elote|ma[ií]z/i,"🌽"],[/pepino|calabacita|chayote/i,"🥒"],[/lechuga|espinaca|verdura/i,"🥬"],
  [/jitomate|tomate|pico de gallo|caldillo/i,"🍅"],[/cebolla/i,"🧅"],[/ajo\b/i,"🧄"],[/aguacate/i,"🥑"],[/aceite/i,"🫒"],
  [/salsa|chile/i,"🌶️"],[/nuez|almendra/i,"🌰"],[/caf[eé]/i,"☕"],[/agua\b/i,"💧"],[/sal\b|pimienta|comino|or[eé]gano|soya|maicena|sazón/i,"🧂"]];
function cmSinPar(s){var o="",d=0;for(var i=0;i<s.length;i++){var c=s[i];if(c==="(")d++;else if(c===")")d=Math.max(0,d-1);else if(!d)o+=c;}return o;}
function cmEmo(s){var t=cmSinPar(String(s||"")),b=null,bi=1e9;CM_IC.forEach(function(r){var m=r[0].exec(t);if(m&&m.index<bi){bi=m.index;b=r[1];}});return b;}
/* icono de un platillo: por su nombre (taco, licuado, pasta… de gustos.js), si no por sus ingredientes */
function cmPlatoIc(o){if(!o)return "🍽️";var t=cmSinPar(o.t||""),b=null,bi=1e9;
  if(/familiar|del domingo/i.test(t))return "🍲";
  var L=(typeof GUS_PN!=="undefined"?GUS_PN:[]).concat(CM_IC);
  L.forEach(function(r){var m=r[0].exec(t);if(m&&m.index<bi){bi=m.index;b=r[1];}});
  return b||cmEmo(o.d)||"🍽️";}
/* parte un texto en los separadores de nivel 0 (fuera de paréntesis); sep = expresión con la que empieza cada separador */
function cmCorta(s,re){var out=[],d=0,cur="";for(var i=0;i<s.length;i++){var c=s[i];if(c==="(")d++;if(c===")")d=Math.max(0,d-1);
    if(!d){var m=re.exec(s.slice(i));if(m&&m.index===0&&m[0].length){out.push(cur);cur="";i+=m[0].length-1;continue;}}cur+=c;}
  out.push(cur);return out.map(function(x){return x.trim();}).filter(Boolean);}
var CM_Q="(?:≈\\s*)?(?:\\d+(?:[.,]\\d+)?[½¼¾⅓⅔]?(?:[–-]\\d+)?|[½¼¾⅓⅔]|una?\\b|medi[oa]\\b|m[aá]ximo\\s+[½¼¾⅓⅔\\d]+)";
var CM_QRE=new RegExp("^("+CM_Q+"(?:\\s+(?:de\\s+)?(?:tazas?|taza|cditas?|cdas?|cucharaditas?|cucharadas?|g|kg|ml|l|L|piezas?|rebanadas?|latas?|scoops?|porciones?|vasos?|cajitas?|palmas?(?:\\s+grandes?)?|plato\\s+hondo|grandes?|chicas?)\\b)?)\\s*(?:de\\s+)?","i");
/* un platillo en renglones: {it:[{e,q,n,x}], no:[{e,t}]}. Cada pedazo del texto sale una vez: no se pierde nada */
function cmPartes(d){var it=[],no=[];if(!d)return {it:it,no:no};
  cmCorta(String(d),/\.\s+(?=[A-ZÁÉÍÓÚÑ¿¡\d])|\.$/).forEach(function(se){var se2=se.replace(/\.$/,""),pre="";
    var c=/^([^:()]{3,40}):\s+/.exec(se2);if(c){pre=c[1];se2=se2.slice(c[0].length);}
    if(/^si\s/i.test(se2)){no.push({e:"💡",t:(pre?pre+": ":"")+se2});return;}
    var tieneQ=new RegExp(CM_Q).test(cmSinPar(se2));
    if(!tieneQ&&!cmEmo(se2)){no.push({e:/^sin\b|^pide sin/i.test(se2)?"🚫":"💡",t:(pre?pre+": ":"")+se2});return;}
    if(pre)no.push({e:"💡",t:pre});
    var ps=cmCorta(se2,new RegExp("^(?:,\\s+|;\\s+|\\s+con\\s+(?="+CM_Q+")|\\s+y\\s+(?="+CM_Q+")|\\s+más\\s+(?="+CM_Q+"))","i")),lab="";
    ps.forEach(function(p,i){var p2=p.replace(/^(?:y|con|más|al lado,?|aparte,?|encima,?)\s+/i,"");if(/^o\s+/.test(p2)){lab="o";p2=p2.slice(2);}
      if(i<ps.length-1&&/^(?:al lado|encima|de postre|aparte|para acompañar|de tomar)$/i.test(p2)){lab=p2.charAt(0).toUpperCase()+p2.slice(1);return;}
      p2=p2.replace(/^de postre[,:]?\s+/i,function(){lab="De postre";return "";});
      if(/^(?:pide\s+)?sin\b/i.test(p2)&&!new RegExp("^"+CM_Q).test(p2)){no.push({e:"🚫",t:p2.charAt(0).toUpperCase()+p2.slice(1)});return;}
      if(/^\d+(?:[–-]\d+)?\s*min(?:utos)?\b/i.test(p2)||/^\d+\s*°/.test(p2)){no.push({e:"⏱️",t:p2});return;}
      var x="",m=/\s*\(([^()]*(?:\([^()]*\)[^()]*)*)\)\s*$/.exec(p2);if(m){x=m[1];p2=p2.slice(0,m.index);}
      var q="",qm=CM_QRE.exec(p2);if(qm&&qm[1]){q=qm[1].trim();p2=p2.slice(qm[0].length);}
      var e=cmEmo(p2)||cmEmo(x);
      if(!e&&!q){no.push({e:/\bmin\b|minutos|°/.test(p2)?"⏱️":"👉",t:(lab?lab+" ":"")+p2});lab="";return;}
      if(!e)e="🍽️";
      it.push({e:e,l:lab,q:q,n:p2,x:x});lab="";});});
  return {it:it,no:no};}
function cmIngHTML(o){var P=cmPartes(o&&o.d);if(!P.it.length&&!P.no.length)return "";
  return (P.it.length?'<ul class="cming">'+P.it.map(function(r){return '<li><span class="ce" aria-hidden="true">'+r.e+'</span><span class="cn">'+(r.q?'<b>'+r.q+'</b> ':'')+r.n+(r.x?' <small>'+r.x+'</small>':'')+'</span></li>';}).join("")+'</ul>':'')+
    P.no.map(function(n){return '<p class="cmnote"><span aria-hidden="true">'+n.e+'</span>'+n.t.charAt(0).toUpperCase()+n.t.slice(1)+'</p>';}).join("");}
/* tarjeta plegable de una comida: icono grande, qué comida es y a qué hora, el nombre del platillo y sus kcal; al tocarla, los ingredientes */
function cmMealHTML(key,lab,hr,o,alt,col,open){if(!o)return "";
  var nums=!SN&&o.k?'<span class="cmk"><b>'+fmt.format(o.k)+'</b>kcal</span>':'';
  return '<details class="cmm" data-mk="'+esc(key)+'" style="--mc:'+col+'"'+((MORE[key]!=null?MORE[key]:open)?' open':'')+'><summary><span class="cmic" aria-hidden="true">'+cmPlatoIc(o)+'</span><span class="cmtx"><em>'+lab+(hr?' · '+hr:'')+'</em><b>'+o.t+'</b></span>'+nums+'<span class="cmch" aria-hidden="true"></span></summary>'+
    '<div class="cmbd">'+(!SN&&o.p?'<div class="cmtags"><span class="cmtag p">💪 '+o.p+' g de proteína</span></div>':'')+cmIngHTML(o)+
    (o.tip?'<details class="cmalt"><summary>📝 Notas</summary><p class="cmnote">'+o.tip+'</p></details>':'')+
    (alt?'<details class="cmalt"><summary>'+cmPlatoIc(alt)+' Otra opción: '+alt.t+'</summary>'+cmIngHTML(alt)+'</details>':'')+'</div></details>';}
/* un renglón del súper: "Res molida 90/10, 210 g (congélala hasta el martes)" → nombre, cantidad y nota */
function cmShopIt(s){s=String(s);var x="",m=/\s*\(([^()]*)\)\s*$/.exec(s);if(m){x=m[1];s=s.slice(0,m.index);}
  var q="",i=s.lastIndexOf(", ");if(i>0&&/^[\d½¼¾⅓⅔]/.test(s.slice(i+2))){q=s.slice(i+2);s=s.slice(0,i);}
  return {e:cmEmo(s)||"🛒",n:s,q:q,x:x};}
var CM_GIC={"desayuno y pre-entreno":"🥤","proteína":"🍗","cereales y tubérculos":"🍚","fruta y verdura":"🥦","grasas y sazón":"🧂","leguminosas":"🫘","lácteos":"🧀","otros":"🛒"};
function cmGrupoIc(n){return CM_GIC[String(n).toLowerCase()]||cmEmo(n)||"🛒";}
/* colores de cada comida del día */
var CM_COL={des:"var(--c-f)",pre:"var(--c-c)",com:"var(--c-a)",cen:"var(--c-l)",col:"var(--c-v)"};
