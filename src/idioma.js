/* ===== idiomas (23 dic 2026, pedido por Marcos: "Crea la versión en inglés italiano aleman y francés")
   La app se escribe y guarda SIEMPRE en español; con otro idioma, este archivo traduce lo que ya está en pantalla (textos y
   aria-label/title/placeholder) justo antes de pintarse. Así ninguna clave, nombre de ejercicio ni registro cambia de idioma.
   - Idioma: localStorage "pvmui:lang" (de este equipo, no se sincroniza). Sin elegir: español si ya usaba la app; en la
     bienvenida, el del celular si es uno de los cinco.
   - Diccionarios: ex/lang-<id>.json, armados por build.py desde src/idiomas/*.txt; se piden solo si se usan (LG_V = huella).
   - Una clave con {} es una frase con huecos ("Te faltan {} series"). En la traducción los huecos van {} en orden o {1}, {2}…
     Los signos de las orillas (¿ ¡ · : , .) no cuentan. Lo que no está en el diccionario se queda en español.
   - LT(s) traduce a mano lo que no pasa por la página: imagen para compartir, voz, avisos y búsquedas.
   - translate="no" en un elemento = no tocar lo de adentro (lo que escriben las personas).
   ===== */
var LGS=[["es","Español"],["en","English"],["it","Italiano"],["de","Deutsch"],["fr","Français"]],LG_V={},LG_LOC={es:"es-MX",en:"en-US",it:"it-IT",de:"de-DE",fr:"fr-FR"};
var LGF={en:{d:["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],D:["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],m:["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],M:["January","February","March","April","May","June","July","August","September","October","November","December"]},
  it:{d:["dom","lun","mar","mer","gio","ven","sab"],D:["domenica","lunedì","martedì","mercoledì","giovedì","venerdì","sabato"],m:["gen","feb","mar","apr","mag","giu","lug","ago","set","ott","nov","dic"],M:["gennaio","febbraio","marzo","aprile","maggio","giugno","luglio","agosto","settembre","ottobre","novembre","dicembre"]},
  de:{d:["So","Mo","Di","Mi","Do","Fr","Sa"],D:["Sonntag","Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag"],m:["Jan.","Feb.","März","Apr.","Mai","Juni","Juli","Aug.","Sept.","Okt.","Nov.","Dez."],M:["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"]},
  fr:{d:["dim","lun","mar","mer","jeu","ven","sam"],D:["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"],m:["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."],M:["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"]}};
var LG_DD=["dom","lun","mar","mié","jue","vie","sáb"],LG_DL=["domingo","lunes","martes","miércoles","jueves","viernes","sábado"],LG_MM=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"],LG_ML=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];

var LG_CJ={en:["and","or"],it:["e","o"],de:["und","oder"],fr:["et","ou"]};

/* unidades: se quedan igual */
var LG_UN=/^[\d.,:½¼¾⅓⅔≈–\/ -]*(?:min|kg|lb|ml|km|cm|kcal|bpm|PR|RIR|RPE|IMC|GPS|km\/h|min\/km)$/;

/* ---- motor (sin página: lo usan las pruebas) ---- */
var LG_ORI=/^[\s·:,;.()«»"“”¿¡!?…–—\-›‹←→✓+×*\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}\uFE0F\u200D]*/u,LG_ORF=/[\s…·:,;()«»"“”›‹←→✓–—\-\p{Extended_Pictographic}\uFE0F\u200D]*$/u;
function lgLimpia(s){return String(s).replace(/[ \n\t\r]+/g," ");}
/* parte un texto en [orilla, centro, orilla] */
function lgParte(s){var a=LG_ORI.exec(s)[0],r=s.slice(a.length),b=LG_ORF.exec(r)[0];
  return [a,b?r.slice(0,-b.length):r,b];}
function lgPals(s){return s.toLowerCase().match(/[a-záéíóúüñ]{2,}/g)||[];}
function lgMotor(id,dic){
  var X=Object.create(null),P=Object.create(null),C=new Map(),F=LGF[id],fre=Object.create(null),L=[];
  Object.keys(dic).forEach(function(k){var p=lgParte(lgLimpia(k)),c=p[1],v=p[0]||p[2]?lgParte(dic[k])[1]:dic[k];if(k.indexOf("{}")<0)X[c]=v;else L.push(/\.$/.test(c)&&/\.$/.test(v)?[lgParte(c.slice(0,-1))[1],lgParte(v.slice(0,-1))[1]]:[c,v]);});
  /* la app junta y separa frases: de un texto de varias frases también se saben por separado (si en la traducción van igual) */
  function frases(t){return t.replace(/([.!?;]) (?=[¿¡«(\wÁÉÍÓÚÑáéíóúñÄÖÜäöüÀÈÊÎÔàèêîôœÇç{≈½])/g,"$1\u0001").split("\u0001");}
  function nh(t){return (t.match(/\{\}/g)||[]).length;}
  var LK=Object.create(null);L.forEach(function(x){LK[x[0]]=1;});
  Object.keys(dic).forEach(function(k){if(!/[.!?;] /.test(k)||/\{\d\}/.test(dic[k]))return;var a=frases(k),b=frases(dic[k]);if(a.length<2||a.length!==b.length)return;
    if(a.some(function(t,i){return nh(t)!==nh(b[i]);}))return;
    a.forEach(function(t,i){var c=lgParte(lgParte(lgLimpia(t))[1].replace(/\.$/,""))[1],v=lgParte(lgParte(b[i])[1].replace(/\.$/,""))[1];if(c.length<3||!v)return;
      if(nh(t)){if(!LK[c]&&c.replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ]/g,"").length>8){LK[c]=1;L.push([c,v]);}}else if(!(c in X)&&!(c+"." in X))X[c]=v;});});
  /* "… (cancelación)." a media frase llega sin el ").": también se sabe así */
  Object.keys(X).forEach(function(k){var c=k.slice(0,-2);if(/\)\.$/.test(k)&&/\)\.$/.test(X[k])&&!(c in X))X[c]=X[k].slice(0,-2);});
  /* "Elote (granos)" también se escribe "elote" */
  Object.keys(X).forEach(function(k){var i=k.indexOf(" ("),b=i>2?k.slice(0,i):"",j=b?X[k].indexOf(" ("):0;if(b&&k.length<70&&j>0&&!(b in X))X[b]=X[k].slice(0,j);});
  var XM=Object.create(null);Object.keys(X).forEach(function(k){if(k.length<70)XM[k.toLowerCase()]=X[k];});
  L.forEach(function(x){lgPals(x[0]).forEach(function(w){fre[w]=(fre[w]||0)+1;});});
  /* cada frase con huecos se busca por su palabra más rara; el punto final es opcional, para que gane la frase completa y no una corta como «{} de {}» */
  L.forEach(function(x){var ps=lgPals(x[0]).sort(function(a,b){return fre[a]-fre[b]||b.length-a.length;}),w=ps[0];if(!w)return;
    var fijo=x[0].replace(/\{\}/g,"").replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g,"").length;
    var re=new RegExp("^"+x[0].split("{}").map(function(p){return p.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");}).join("([^]*?)")+(x[0].split("(").length>x[0].split(")").length?"(\\)?\\.?)$":"(\\.?)$"));
    (P[w]=P[w]||[]).push({re:re,t:x[1],f:fijo});});
  Object.keys(P).forEach(function(w){P[w].sort(function(a,b){return b.f-a.f;});});
  function mayus(s,o){return /^[A-ZÁÉÍÓÚÑ]/.test(o)?s.charAt(0).toUpperCase()+s.slice(1):s;}
  function exacto(c){if(c in X)return X[c];var v;
    if(/[.!?]$/.test(c)&&(v=c.slice(0,-1))in X)return X[v]+c.slice(-1);
    if((v=c+".")in X)return X[v].replace(/\.$/,"");
    v=c.charAt(0).toLowerCase()+c.slice(1);if(v!==c&&v in X)return mayus(X[v],c);
    v=c.charAt(0).toUpperCase()+c.slice(1);if(v!==c&&v in X){v=X[v];return id==="de"?v:/^[A-Z][A-Z]/.test(v)||/^I\b/.test(v)?v:v.charAt(0).toLowerCase()+v.slice(1);}
    if(/^[A-ZÁÉÍÓÚÑ0-9 ]{3,}$/.test(c)&&/[A-Z]/.test(c)){v=c.charAt(0)+c.slice(1).toLowerCase();if(v in X)return X[v].toUpperCase();}
    return (v=XM[c.toLowerCase()])!=null?v:null;}
  /* fechas: "Lun 23 dic", "23 de diciembre", "lunes" */
  function fechas(s){
    var D="("+LG_DL.concat(LG_DD).join("|")+")",M="("+LG_ML.concat(LG_MM).join("|")+")";
    function dia(w){var l=w.toLowerCase(),i=LG_DL.indexOf(l),r=i>=0?F.D[i]:F.d[LG_DD.indexOf(l)];return r?mayus(r,w):w;}
    function mes(w){var l=w.toLowerCase(),i=LG_ML.indexOf(l);return mayus(i>=0?F.M[i]:F.m[LG_MM.indexOf(l)],w);}
    function dm(n,m,a){var t=mes(m);return (id==="en"?t+" "+n:id==="de"?n+". "+t:n+" "+t)+(a?(id==="en"?", ":" ")+a:"");}
    /* solo si TODO el texto es una fecha: "vie", "Lun 21", "el dom 15 nov", "23 de diciembre de 2026", "14–20 dic", "nov 2026" */
    var m=new RegExp("^(?:el )?"+D+"(?:[ ,]+(\\d{1,2}))?$","i").exec(s);if(m)return dia(m[1])+(m[2]?" "+m[2]:"");
    m=new RegExp("^(?:el )?(?:"+D+"[ ,]+)?(?:(\\d{1,2})[–-])?(\\d{1,2})(?: de)? "+M+"(?:(?: de)? (\\d{4}))?$","i").exec(s);
    if(m)return (m[1]?dia(m[1])+(id==="en"?", ":id==="de"?", ":" "):"")+dm((m[2]?m[2]+(id==="de"?".":"")+"–":"")+m[3],m[4],m[5]);
    m=new RegExp("^"+M+"(?: (?:de )?(\\d{4}))?$","i").exec(s);if(m)return mes(m[1])+(m[2]?" "+m[2]:"");
    /* "30 nov–6 dic" y "Domingo 12:00 y miércoles 16:00" */
    m=new RegExp("^(\\d{1,2}) "+M+"[–-](\\d{1,2}) "+M+"$","i").exec(s);if(m)return dm(m[1],m[2])+" – "+dm(m[3],m[4]);
    m=new RegExp("^"+D+" (\\d{1,2}:\\d{2}) y "+D+" (\\d{1,2}:\\d{2})$","i").exec(s);if(m)return dia(m[1])+" "+m[2]+{en:" and ",it:" e ",de:" und ",fr:" et "}[id]+dia(m[3])+" "+m[4];
    return null;}
  function numero(s){return id==="en"?s:s.replace(/(^|[^\d.,\w])(\d{1,3}(?:,\d{3})+)(?![\d,])/g,function(_,a,n){return a+n.replace(/,/g,"\u202f");})
    .replace(/(^|[^\d.,\w\/-])(\d+)\.(\d{1,2})(?![\d.\w])/g,"$1$2,$3");}
  var SEP=[/( · )/,/(\. )/,/( › )/,/(; |: )/,/( \+ )/,/( \| )/,/(, )/,/( \()/,/( [\/–—] )/];
  /* null = no se pudo */
  /* M recuerda cada pedazo durante una traducción: sin esto, un texto largo sin traducir se probaba miles de veces y congelaba la app */
  var M=new Map();
  function centro(c,h){var k=h+c,v=M.get(k);if(v===undefined){v=busca(c,h);M.set(k,v);}return v;}
  function busca(c,h){if(!/[A-Za-zÁÉÍÓÚÑáéíóúñ]{2}/.test(c))return c;
    if(LG_UN.test(c))return c;
    var v=fechas(c);if(v!=null)return v;v=exacto(c);if(v!=null)return v;if(h>6)return null;
    /* el título que sigue ya puede estar traducido (se leyó de la pantalla) */
    if((i=/^(Abrir|Cerrar) ([A-ZÁÉÍÓÚÑÀÈÊÜÖÄŒ0-9].*)$/.exec(c))&&(v=exacto(i[1]))!=null){j=lgT(i[2],h+1,true);return v+": "+(j==null?i[2]:j);}
    var ps=lgPals(c),ya={},best=null,i,j,k;
    for(i=0;i<ps.length;i++){if(ya[ps[i]])continue;ya[ps[i]]=1;var B=P[ps[i]];if(!B)continue;
      for(j=0;j<B.length;j++){if(best&&B[j].f<=best.f)break;var m=B[j].re.exec(c);if(!m)continue;
        var hs=[],mal=false;for(k=1;k<m.length-1;k++){var t=lgT(m[k],h+1,true);if(t==null){if(B[j].f<5&&/[A-Za-zÁÉÍÓÚÑáéíóúñ]{2}/.test(m[k])||(B[j].f<40&&m[k].split(" ").length>3)){mal=true;break;}t=m[k];}hs.push(t);}
        if(!mal){best={f:B[j].f,t:B[j].t,h:hs,p:m[m.length-1]};break;}}}
    if((!best||best.f<12)&&c.indexOf(" · ")>0){var ok=true,pt=c.split(" · ").map(function(x){var y=/[A-Za-zÁÉÍÓÚÑáéíóúñ]{2}/.test(x)?lgT(x,h+1,true):x;if(y==null)ok=false;return y;});if(ok)return pt.join(" · ");}
    /* una lista ("glúteos, parte de atrás del muslo") va por partes antes que una frase muy corta como «{} de {}» */
    if(best&&best.f<12)for(i=0;i<2;i++){var sp=["; ",", "][i];if(c.indexOf(sp)<0)continue;var okl=true,pl=c.split(sp).map(function(x){var y=lgT(x,h+1,true);if(y==null)okl=false;return y;});if(okl)return pl.join((id==="fr"&&!i?" ":"")+sp);}
    if(best){var n=0;return best.t.replace(/\{(\d?)\}/g,function(_,q){return best.h[q?q-1:n++]||"";})+best.p;}
    if(/[^.]\.$/.test(c)&&(v=lgT(c.slice(0,-1),h+1,true))!=null)return v+".";
    if((v=/^([\d.,:×x%\/–\-½¼¾⅓⅔≈<>+ ]+)(\s*)(\D[^]*)$/.exec(c))&&v[1]){var r=lgT(v[3],h+1,true);if(r!=null)return v[1]+v[2]+r;}
    /* por partes. Un texto largo se traduce completo o se queda en español: nunca una frase a medias */
    for(i=0;i<SEP.length;i++){var q=(i===1?c.replace(/\b(n[úu]m|art)\. /g,"$1.\u0002"):c).split(SEP[i]);if(q.length<3)continue;if(i===1)q=q.map(function(x){return x.replace(/\u0002/g," ");});var hubo=false,falta=false;
      for(k=0;k<q.length;k+=2){if(!/[A-Za-zÁÉÍÓÚÑáéíóúñ]{2}/.test(q[k]))continue;var u=lgT(q[k],h+1,true);if(u!=null){hubo=true;q[k]=u;}else{falta=true;if(c.length>45)break;}}
      if(hubo&&(!falta||c.length<=45)){if(id==="fr"&&i===3)for(k=1;k<q.length;k+=2)q[k]=" "+q[k];return q.join("");}}
    /* "A y B": en el " y " donde las dos partes se entienden */
    for(i=c.indexOf(" y ");i>0;i=c.indexOf(" y ",i+1)){var ya1=lgT(c.slice(0,i),h+1,true),yb=ya1!=null?lgT(c.slice(i+3),h+1,true):null;if(yb!=null)return ya1+" "+LG_CJ[id][0]+" "+yb;}
    return null;}
  /* comillas y paréntesis de la orilla que hacen pareja con uno de adentro: van los de la traducción, no los del español */
  function mas(t,a,b){return t.split(a).length-t.split(b).length;}
  function par(p,c){var q=[id==="de"?["„","“"]:["“","”"],["«","»"]],i;
    if(p[2].charAt(0)==="»"&&mas(p[1],"«","»")>0){for(i=0;i<2&&mas(c,q[i][0],q[i][1])<=0;i++);p[2]=(i<2?(id==="fr"&&i===1?" ":"")+q[i][1]:"")+p[2].slice(1);}
    if(p[2].charAt(0)===")"&&mas(p[1],"(",")")>0&&mas(c,"(",")")<=0)p[2]=p[2].slice(1);
    if(/«$/.test(p[0])&&mas(p[1],"»","«")>0){for(i=0;i<2&&mas(c,q[i][1],q[i][0])<=0;i++);p[0]=p[0].slice(0,-1)+(i<2?q[i][0]+(id==="fr"&&i===1?" ":""):"");}}
  function lgT(s,h,nul){var p=lgParte(s),c=centro(p[1],h||0);if(c==null)return nul?null:s;
    if(!p[1])return s;par(p,c);if(id!=="es")p[0]=p[0].replace(/[¿¡]/g,"");if(/^[¿¡]/.test(c))c=c.slice(1);
    if(id==="fr")p[2]=p[2].replace(/^[:;]/," $&");
    return p[0]+c+p[2];}
  return function(s){s=String(s);var cj=/^(\s+)([yeou])(\s+)$|^()(o)()$/.exec(s);if(cj&&cj[5])return LG_CJ[id][1];if(cj)return cj[1]+LG_CJ[id][/[ye]/.test(cj[2])?0:1]+cj[3];
    if(!/[A-Za-zÁÉÍÓÚÑáéíóúñ]{2}/.test(s))return /\d[.,]\d/.test(s)?numero(s):s;
    var r=C.get(s);if(r!==undefined)return r;var a=/^\s*/.exec(s)[0],z=/\s*$/.exec(s.slice(a.length))[0],m=lgLimpia(s.slice(a.length,z?-z.length:undefined));
    r=lgT(m,0,true);M.clear();if(r==null){r=numero(s);if(T_FALTA)T_FALTA(m);}else r=a+numero(r)+z;
    if(C.size>8000)C.clear();C.set(s,r);return r;};}
var T_FALTA=null;

/* ---- página ---- */
var LG="es",LGT=null;
function LT(s){return LGT?LGT(s):s;}
/* para buscar: en otro idioma, el nombre traducido y también el original */
function LB(s){return LGT?LGT(s)+" "+s:s;}
function lgLoc(){return LG_LOC[LG]||"es-MX";}
function lgPon(id){try{localStorage.setItem("pvmui:lang",id);}catch(e){}location.reload();}
function lgChips(){return !LG_V.en?"":'<div class="lgs" translate="no" role="group" aria-label="Idioma / Language">'+LGS.map(function(x){return '<button type="button" class="chip" lang="'+x[0]+'" data-idi="'+x[0]+'" aria-pressed="'+(LG===x[0])+'">'+x[1]+'</button>';}).join("")+'</div><p class="small muted lgn">Las traducciones pueden tener errores. Si algo no coincide, vale la versión en español.</p>';}
if(typeof document!=="undefined")(function(){
  var g=null;try{g=localStorage.getItem("pvmui:lang");}catch(e){}
  function hay(x){return LGS.some(function(l){return l[0]===x;});}
  if(!hay(g)){g="es";
    try{var nuevo=!localStorage.getItem("pvm:perfil")&&!localStorage.getItem("pvmui:bv");
      for(var i=0;nuevo&&i<localStorage.length;i++)if(/^pvm:(d-|weights$|tanita$|medidas$)/.test(localStorage.key(i)||""))nuevo=false;
      if(nuevo){var n=String(navigator.language||"es").slice(0,2).toLowerCase();if(hay(n)&&n!=="es"){g=n;localStorage.setItem("pvmui:lang",n);}}}catch(e){}}
  document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-idi]");if(b&&b.dataset.idi!==LG)lgPon(b.dataset.idi);});
  if(g==="es"||!LG_V[g])return;
  LG=g;document.documentElement.lang=g;
  var AT=["aria-label","title","placeholder","alt"],SEL=AT.map(function(a){return "["+a+"]";}).join(","),HN=new WeakMap(),HA=new WeakMap();
  function no(el){return !el||!el.closest||!!el.closest('script,style,textarea,[translate="no"]');}
  /* data-lgc="tab": la misma palabra se dice distinto según dónde sale (Comida = pestaña o tiempo de comida); clave "Comida@tab" */
  function tr(s,el){var c=el&&el.getAttribute("data-lgc");return c&&/^comida$/i.test(s.trim())?LGT(s.trim()+"@"+c):LGT(s);}
  /* nodo de texto: nodeValue es siempre texto, el navegador nunca lo lee como HTML */
  function nodo(n){var s=n.nodeValue;if(HN.get(n)===s||!/[A-Za-z\d]/.test(s))return;var t=tr(s,n.parentElement);HN.set(n,t);if(t!==s)n.nodeValue=t;}
  function atr(el,a){var s=el.getAttribute(a);if(!s)return;var h=HA.get(el);if(!h)HA.set(el,h={});if(h[a]===s)return;var t=tr(s,el);h[a]=t;if(t!==s)el.setAttribute(a,t);}
  function atrs(el){AT.forEach(function(a){if(el.hasAttribute(a))atr(el,a);});}
  function arbol(r){if(r.nodeType===3){if(!no(r.parentElement))nodo(r);return;}if(r.nodeType!==1||no(r))return;
    var w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,{acceptNode:function(n){return n.nodeType===1&&(/^(SCRIPT|STYLE|TEXTAREA)$/i.test(n.nodeName)||n.getAttribute("translate")==="no")?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;}}),n;
    atrs(r);while(n=w.nextNode()){if(n.nodeType===3)nodo(n);else atrs(n);}}
  var ob=new MutationObserver(function(L){L.forEach(function(m){
    if(m.type==="characterData"){if(!no(m.target.parentElement))nodo(m.target);}
    else if(m.type==="attributes"){if(!no(m.target))atr(m.target,m.attributeName);}
    else m.addedNodes.forEach(function(n){if(n.isConnected)arbol(n);});});});
  window.pvLgF="ex/lang-"+g+".json?v="+LG_V[g];
  window.pvLang=fetch(window.pvLgF).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(d){
    LGT=lgMotor(g,d);arbol(document.body);document.title=LGT(document.title);
    ob.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:AT});
    window.dispatchEvent(new Event("pv-lang"));
  }).catch(function(){LG="es";document.documentElement.lang="es";});})();
if(typeof module!=="undefined")module.exports={lgMotor:lgMotor,lgParte:lgParte,lgLimpia:lgLimpia,LGS:LGS,falta:function(f){T_FALTA=f;}};
