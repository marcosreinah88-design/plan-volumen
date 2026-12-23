/* ===== Escáner de productos, etapa 1 (23 dic 2026, elegido por Marcos: registrar lo que come con el código de barras).
   - Hoy › Productos: leer el código (o escribirlo), revisar los datos, poner cuánto y anotarlo como extra o en vez de una comida.
   - La cámara vive en escaner/ (página aparte dentro de un marco, con su propia CSP, armada desde src/escaner/): lee el código en el
     celular y solo le pasa los números a la app. De internet solo se pide el producto a Open Food Facts, con el código y nada más.
   - Los datos de Open Food Facts los llenan voluntarios: nunca se anota nada sin que se vean, se pueden corregir y, si las kcal no
     cuadran con los gramos, se avisa. Lo corregido queda guardado y es lo que sale la próxima vez, también sin internet.
   - Sin internet (pedido por Marcos el mismo día): escaner/mx.txt trae los productos de México de Open Food Facts con todos los datos
     (src/escaner/productos.js). Se busca primero ahí y solo si no está se pide a internet. sw.js guarda la copia y el lector (prArch).
   - No cambia la dieta ni los menús: solo suma a lo comido del día.
   - Documento "prod" = {e:{código:{n,b,k,p,h,l,f,u,po,g,o,us,_t} | {del:1,_t}}}, valores por 100 g o ml. En el día, dd.pr =
     {id:{n,g,u,k,p,h,l,c,r,t} | 0 quitado}: lo que se comió, ya calculado (corregir el producto después no cambia días pasados);
     r = comida que sustituye.
   - Solo lo ve quien no pasó por la bienvenida (Marcos): antes de abrirlo a otros va en el aviso de privacidad (Open Food Facts).
   Evidencia (PR_POR): Burke 2011, revisión de 22 estudios: registrar se asocia con bajar más de peso, evidencia débil. ===== */
var PR_MAX=300,PR_DIA=40;
/* ---------- cuentas puras (tests/escaner.test.js) ---------- */
/* código escrito o leído → como lo guarda Open Food Facts (8 o 13 dígitos), "" si el dígito verificador no cuadra */
function prCod(s){s=String(s==null?"":s).replace(/[\s-]/g,"");if(!/^\d{8}$|^\d{12,14}$/.test(s))return "";
  function va(x){var t=0,n=x.length;for(var i=0;i<n-1;i++)t+=+x[i]*((n-1-i)%2?3:1);return (10-t%10)%10===+x[n-1];}
  if(s.length===14){if(s[0]!=="0")return "";s=s.slice(1);}
  if(!va(s))return "";return s.length===12?"0"+s:s;}
/* códigos que pone la tienda (carnes, quesos y pan pesados ahí): llevan el peso o el precio y no están en ninguna base */
function prTienda(c){return /^(2\d|02|04)\d{11}$/.test(c);}
function prNum(v,mx){var n=typeof v==="number"?v:parseFloat(String(v==null?"":v).trim().replace(",","."));return isFinite(n)&&n>=0&&n<=mx?Math.round(n*100)/100:null;}
function prTxt(s,n){return String(s==null?"":s).replace(/[<>"'`\\\u0000-\u001f\u007f\u2028\u2029]/g," ").replace(/\s+/g," ").trim().slice(0,n);}
/* respuesta de Open Food Facts → producto por 100 g o ml; lo que falta queda en null para copiarlo de la etiqueta */
function prOFF(j){var P=j&&j.product;if(!P||typeof P!=="object"||j.status===0)return null;var N=P.nutriments&&typeof P.nutriments==="object"?P.nutriments:{};
  var g=function(k,mx){return N[k]==null||N[k]===""?null:prNum(N[k],mx);};
  var k=g("energy-kcal_100g",950);if(k==null){var kj=g("energy-kj_100g",3980);if(kj==null&&N["energy-kcal"]==null)kj=g("energy_100g",3980);if(kj!=null)k=Math.round(kj/4.184);}
  var q=String(P.serving_quantity_unit||P.product_quantity_unit||"")+" "+String(P.quantity||"")+" "+String(P.nutrition_data_per||"");
  var o={n:prTxt(P.product_name_es||P.product_name,60),b:prTxt(String(P.brands||"").split(",")[0],40),k:k,p:g("proteins_100g",100),h:g("carbohydrates_100g",100),l:g("fat_100g",100),f:g("fiber_100g",100),
    u:/(^|[\s\d])(ml|cl|l|lt|litros?|fl oz)\b/i.test(q)&&!/^k?g\b/i.test(q.trim())?"ml":"g"};
  var po=prNum(P.serving_quantity,2000);if(po)o.po=po;return o;}
/* renglón de la copia de México (escaner/mx.txt) → producto, o null */
function prMx(t,c){if(!t||!c)return null;var i=t.indexOf("\n"+c+"\t");if(i<0)return null;var L=t.slice(i+1,t.indexOf("\n",i+1)).split("\t"),x={n:prTxt(L[1],60),b:prTxt(L[2],40),k:prNum(L[3],950),p:prNum(L[4],100),h:prNum(L[5],100),l:prNum(L[6],100),f:L[7]?prNum(L[7],100):null,u:L[8]==="m"?"ml":"g"};
  var po=prNum(L[9],2000);if(po)x.po=po;return prFalta(x)?null:x;}
/* ¿las kcal cuadran con los gramos? 4, 4 y 9 kcal por gramo (Atwater), 2 la fibra. Unas etiquetas suman la fibra a los carbohidratos y
   otras no, por eso hay un rango; el margen es 20 % más 10 kcal. Si no cuadra puede ser un error o alcohol/edulcorantes: solo avisa */
function prCuadra(x){if([x.k,x.p,x.h,x.l].some(function(v){return v==null;}))return true;
  var b=4*x.p+4*x.h+9*x.l,f=x.f||0;return x.p+x.h+x.l<=105&&x.k>=(b-4*Math.min(f,x.h))*0.8-10&&x.k<=(b+2*f)*1.2+10;}
function prFalta(x){return !x.n||[x.k,x.p,x.h,x.l].some(function(v){return v==null;});}
function prDe(x,g){var q=function(v,d){var m=Math.pow(10,d);return Math.round((v||0)*g/100*m)/m;};return {k:q(x.k,0),p:q(x.p,1),h:q(x.h,1),l:q(x.l,1)};}
/* limpieza de los dos documentos (sanDoc) */
function prId(id){return /^\d{8}$|^\d{13}$|^m[a-z0-9]{6,14}$/.test(id);}
function prSan(e){var out={};if(!e||typeof e!=="object"||Array.isArray(e))return out;
  Object.keys(e).forEach(function(c){var v=e[c];if(!prId(c)||!v||typeof v!=="object")return;var t=typeof v._t==="number"&&isFinite(v._t)?v._t:0;
    if(v.del===1){out[c]={del:1,_t:t};return;}
    var o={n:prTxt(v.n,60),k:prNum(v.k,950),p:prNum(v.p,100),h:prNum(v.h,100),l:prNum(v.l,100)};if(prFalta(o))return;
    var b=prTxt(v.b,40);if(b)o.b=b;var f=v.f==null?null:prNum(v.f,100);if(f!=null)o.f=f;o.u=v.u==="ml"?"ml":"g";
    var po=v.po==null?null:prNum(v.po,2000),g=v.g==null?null:prNum(v.g,3000);if(po)o.po=po;if(g)o.g=g;
    o.o=v.o==="off"?"off":"eti";o.us=typeof v.us==="number"&&isFinite(v.us)?v.us:0;o._t=t;out[c]=o;});
  /* tope: se quedan los usados más recientes */
  var L=Object.keys(out);if(L.length>PR_MAX){L.sort(function(a,b){return Math.max(out[b].us||0,out[b]._t)-Math.max(out[a].us||0,out[a]._t);});L.slice(PR_MAX).forEach(function(c){delete out[c];});}
  return out;}
function prSanDia(o){if(!o||typeof o!=="object"||Array.isArray(o))return null;var out={},n=0;
  Object.keys(o).forEach(function(id){var v=o[id];if(!/^p[a-z0-9]{6,14}$/.test(id)||n>=PR_DIA*2)return;if(v===0){out[id]=0;n++;return;}
    if(!v||typeof v!=="object")return;var x={n:prTxt(v.n,60),g:prNum(v.g,3000),u:v.u==="ml"?"ml":"g",k:prNum(v.k,28500),p:prNum(v.p,3000),h:prNum(v.h,3000),l:prNum(v.l,3000)};
    if(prFalta(x)||!x.g)return;if(prId(String(v.c)))x.c=String(v.c);if(/^[a-z]{2,4}$/.test(String(v.r||"")))x.r=v.r;if(typeof v.t==="number"&&isFinite(v.t))x.t=v.t;out[id]=x;n++;});
  return n?out:null;}
/* sincronizar: por producto gana la copia más nueva; en el día se juntan todos y lo quitado (0) no regresa */
function prJunta(a,b){var o={};[a||{},b||{}].forEach(function(e){Object.keys(e).forEach(function(c){if(!o[c]||(e[c]._t||0)>(o[c]._t||0))o[c]=e[c];});});return prSan(o);}
function prJuntaDia(nw,ol){var o={};Object.keys(ol||{}).forEach(function(i){o[i]=ol[i];});Object.keys(nw||{}).forEach(function(i){if(o[i]!==0)o[i]=nw[i];});return Object.keys(o).length?o:undefined;}
/* lo comido del día en productos: todo, o solo lo que va en vez de la comida m */
function prLista(dd,m){var P=dd&&dd.pr||{};return Object.keys(P).filter(function(i){return P[i]&&(m==null||P[i].r===m);}).map(function(i){return {id:i,x:P[i]};}).sort(function(a,b){return (a.x.t||0)-(b.x.t||0);});}
function prSuma(dd,m){var s={k:0,p:0};prLista(dd,m).forEach(function(q){s.k+=q.x.k;s.p+=q.x.p;});return {k:Math.round(s.k),p:Math.round(s.p)};}

/* ---------- pantalla ---------- */
function prOn(){return PWA&&!PF.BV&&!SN;}
function prCam(){return navigator.maxTouchPoints>0&&!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);}
function prDoc(){return sget("prod")||{};}
function prGuarda(c,o){var D=cp(prDoc());if(!D.e)D.e={};o=cp(o);o._t=Date.now();D.e[c]=o;D.e=prSan(D.e);sput("prod",D);}
function prUsados(){var e=prDoc().e||{};return Object.keys(e).filter(function(c){return !e[c].del;}).sort(function(a,b){return (e[b].us||0)-(e[a].us||0);}).map(function(c){return {c:c,x:e[c]};});}
function prNo(){return !prOn()||fwk(selDay)||locked(selDay)||ddiff(selDay,TODAY)>0;}
function renderPr(){var el=$("prc");if(!el)return;var dd=dayDoc(selDay),L=prOn()?prLista(dd):[],no=prNo();el.hidden=!prOn()||(no&&!L.length);if(el.hidden){el.innerHTML="";return;}
  var s=prSuma(dd);
  el.innerHTML='<div class="prh">'+ic("barras")+'<h3>Productos</h3>'+(L.length?'<span>'+fmt.format(s.k)+' kcal · '+s.p+' g prot.</span>':'')+'</div>'+
    (L.length?'<ul class="prl">'+L.map(function(q){var x=q.x;return '<li><div><b>'+esc(x.n)+'</b><small>'+fmt1.format(x.g)+' '+x.u+' · '+fmt.format(x.k)+' kcal · '+fmt1.format(x.p)+' g prot.'+(x.r?' · en vez de '+esc(prMeal(x.r)):'')+'</small></div>'+
      (no?'':'<button type="button" class="lnk" data-prq="'+q.id+'" aria-label="Quitar '+esc(x.n)+'">Quitar</button>')+'</li>';}).join("")+'</ul>':'<p class="small muted">Para lo que comas fuera de tu plan.</p>')+
    (no?'':'<button type="button" class="btn ghost" data-prab="">'+ic("barras")+(prCam()?'Escanear producto':'Agregar producto')+'</button>');}
function prMeal(k){try{return mealName(selDay,k).toLowerCase();}catch(e){return "otra comida";}}
/* dentro de cada comida de Hoy */
function prMealH(k,dd){if(!prOn())return "";var L=prLista(dd,k);
  if(L.length)return '<div class="ocb"><p class="small muted">Cuenta lo que anotaste en Productos, no lo del plan: '+L.map(function(q){return esc(q.x.n);}).join(", ")+'.</p>'+(prNo()?'':'<button type="button" class="lnk" data-prab="'+k+'">Agregar otro producto</button>')+'</div>';
  return prNo()?'':'<button type="button" class="lnk prmb" data-prab="'+k+'">'+(prCam()?'Escanear lo que comiste':'Buscar el producto que comiste')+'</button>';}
var PRZ=null,PR_N=0,PR_TX="",PR_TP=null;
function prMxUrl(){return "escaner/mx.txt?v="+PR_DV;}
/* lo que sw.js guarda para escanear sin internet (unos 2 MB, una vez; build.py lo manda al abrir la app) */
function prArch(){return prOn()?[prMxUrl()].concat(prCam()?["escaner/?v="+PR_V,"escaner/zx-3.1.9/zxing.js","escaner/zx-3.1.9/zxing_reader.wasm"]:[]):[];}
if(typeof window!=="undefined")window.pvEsc=prArch;
/* la copia se lee al abrir la hoja; nunca falla: sin ella queda "" y se sigue con internet o la etiqueta */
function prCarga(){if(PR_TX)return Promise.resolve(PR_TX);if(!PR_TP)PR_TP=fetch(prMxUrl()).then(function(r){return r.ok?r.text():"";}).then(function(t){PR_TP=null;return PR_TX=t.slice(0,2)==="# "?t:"";}).catch(function(){PR_TP=null;return "";});return PR_TP;}
function prAbrir(m){if(prNo())return;PRZ={paso:"scan",r:m||"",d:selDay};lbFrom=document.activeElement;prPinta();prCarga();$("lb").hidden=false;var x=$("lbbox").querySelector("[data-close]");if(x)x.focus();}
/* se llama al cerrar la hoja: quita el marco, y con él se apaga la cámara */
function prCierra(){PRZ=null;PR_N++;var f=$("prfr");if(f)f.remove();}
var PR_POR='<p class="small muted">En una revisión de 22 estudios, registrar la comida, el ejercicio o el peso se relacionó con bajar más de peso. Los autores llaman débil a esa evidencia, y no estudiaron subir músculo. Aquí sirve para saber cuánto comiste cuando te sales del plan. <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3268700/" target="_blank" rel="noopener">Burke 2011</a>.</p>';
function prPinta(foco){var box=$("lbbox"),Z=PRZ,h="";if(!Z)return;
  if(Z.paso==="scan"){var U=prUsados();
    h=(prCam()?'<iframe id="prfr" class="prfr" src="escaner/?v='+PR_V+'" title="Cámara para leer el código"></iframe>':'')+
      '<form id="prf" class="prcod"><label class="small" for="prco">'+(prCam()?'¿No lo lee? Escribe los números':'Escribe los números del código de barras')+'</label><div><input id="prco" type="text" inputmode="numeric" autocomplete="off" maxlength="18" placeholder="750…"><button type="submit" class="btn ghost">Buscar</button></div></form>'+
      '<p class="small bverr" id="prerr" role="alert"></p>'+
      '<button type="button" class="lnk" data-pra="mano">No tiene código: copiar la etiqueta</button>'+
      (U.length?'<h4>Los que ya usaste</h4><ul class="prl pru">'+U.slice(0,Z.mas?60:6).map(function(q){return '<li><button type="button" data-pru="'+q.c+'"><b>'+esc(q.x.n)+'</b><small>'+(q.x.b?esc(q.x.b)+' · ':'')+fmt.format(q.x.k)+' kcal en 100 '+q.x.u+'</small></button></li>';}).join("")+'</ul>'+(U.length>6&&!Z.mas?'<button type="button" class="lnk" data-pra="mas">Ver más</button>':''):'')+
      more("prpor","¿Para qué sirve anotarlo?",PR_POR);}
  else if(Z.paso==="busca")h='<p class="prbus" role="status">Buscando el producto…</p><button type="button" class="btn ghost" data-pra="otra">Cancelar</button>';
  else h=prFormH(Z);
  box.innerHTML='<div class="h"><h3 id="lbt">'+(Z.paso==="prod"?"Revisa y anota":"Producto")+'</h3><button class="x" type="button" data-close aria-label="Cerrar">'+ic("x")+'</button></div>'+h;
  box.scrollTop=0;if(foco){var f=box.querySelector(foco);if(f)f.focus({preventScroll:true});}prTot();}
function prFormH(Z){var F=Z.F,u=F.u,ab=Z.edit,V=DV(Z.d),ms=V.ORDER.filter(function(k){return k!=="col";});
  var inp=function(k,t,un){return '<label><span>'+t+'</span><span class="prin"><input type="text" inputmode="decimal" autocomplete="off" maxlength="7" data-prf="'+k+'" value="'+esc(F[k]==null?"":F[k])+'"><i>'+un+'</i></span></label>';};
  var h=Z.av?'<p class="note">'+Z.av+'</p>':'';
  if(ab)h+='<section class="tmf"><input type="text" data-prf="n" maxlength="60" autocomplete="off" placeholder="Nombre del producto" aria-label="Nombre del producto" value="'+esc(F.n||"")+'">'+
      '<p class="small muted">Copia la tabla de la etiqueta. Si viene por porción, cambia el 100 por lo que pesa la porción.</p>'+
      '<div class="seg" role="group" aria-label="Sólido o líquido">'+[["g","Sólido (g)"],["ml","Líquido (ml)"]].map(function(x){return '<button type="button" data-pruu="'+x[0]+'" aria-pressed="'+(u===x[0])+'">'+x[1]+'</button>';}).join("")+'</div>'+
      '<div class="prg">'+inp("por","Datos por cada",u)+inp("k","Calorías","kcal")+inp("p","Proteína","g")+inp("h","Carbohidratos","g")+inp("l","Grasa","g")+'</div></section>';
  else h+='<div class="prn"><b>'+esc(F.n)+'</b>'+(F.b?'<small>'+esc(F.b)+'</small>':'')+'</div><p class="prv"><span><b>'+fmt.format(F.k)+'</b> kcal</span><span><b>'+fmt1.format(F.p)+' g</b> proteína</span><span><b>'+fmt1.format(F.h)+' g</b> carbs</span><span><b>'+fmt1.format(F.l)+' g</b> grasa</span></p>'+
      '<p class="small muted">En 100 '+u+'. '+(F.o==="off"?'Lo llenaron voluntarios: compáralo con la etiqueta. ':'Datos que tú revisaste. ')+'<button type="button" class="lnk" data-pra="edit">Corregir</button></p>';
  var ch=[];if(F.po)ch.push([F.po,"1 porción ("+fmt1.format(F.po)+" "+u+")"]);if(F.g&&F.g!==F.po)ch.push([F.g,"La última vez ("+fmt1.format(F.g)+" "+u+")"]);
  h+='<section class="tmf"><h4>¿Cuánto comiste?</h4><span class="prin"><input type="text" inputmode="decimal" autocomplete="off" maxlength="7" id="prgr" aria-label="Cantidad en '+(u==="ml"?"mililitros":"gramos")+'" value="'+esc(Z.g)+'"><i>'+u+'</i></span>'+
    (ch.length?'<div class="chips">'+ch.map(function(c){return '<button type="button" class="chip" data-prg="'+c[0]+'">'+c[1]+'</button>';}).join("")+'</div>':'')+'</section>'+
    '<section class="tmf"><h4>¿En vez de una comida?</h4><div class="chips" role="group" aria-label="Qué sustituye">'+[["","No, es extra"]].concat(ms.map(function(k){return [k,mealName(Z.d,k)];})).map(function(x){return '<button type="button" class="chip" data-prr="'+x[0]+'" aria-pressed="'+(Z.r===x[0])+'">'+esc(x[1])+'</button>';}).join("")+'</div>'+
    '<p class="small muted">Si es un ingrediente de tu menú no lo anotes: ya está contado.</p></section>'+
    '<p class="prt" id="prt" aria-live="polite"></p><p class="small bverr" id="prerr" role="alert"></p>'+
    '<div class="gbtns"><button type="button" class="btn pri" data-pra="ok">Anotar</button><button type="button" class="btn ghost" data-pra="otra">Otro producto</button></div>';
  if(F.o==="off"||Z.off)h+='<p class="small muted">Datos: <a href="https://world.openfoodfacts.org/product/'+Z.c+'" target="_blank" rel="noopener">Open Food Facts</a>, licencia <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener">ODbL</a>.</p>';
  return h;}
/* formulario → {x producto por 100, g cantidad} o el texto de lo que falta */
function prLee(Z){var F=Z.F,x={n:prTxt(F.n,60),u:F.u==="ml"?"ml":"g"},por=100;if(!x.n)return "Escribe el nombre.";
  if(Z.edit){por=prNum(F.por,2000);if(!por)return "Pon por cuántos "+x.u+" son los datos.";}
  var N=[["k","las calorías",950],["p","la proteína",100],["h","los carbohidratos",100],["l","la grasa",100]];
  for(var i=0;i<N.length;i++){var a=prNum(F[N[i][0]],20000);if(a==null)return "Falta "+N[i][1]+" (pon 0 si no tiene).";a=prNum(a*100/por,N[i][2]);if(a==null)return "Revisa "+N[i][1]+": es demasiado para 100 "+x.u+".";x[N[i][0]]=a;}
  if(x.p+x.h+x.l>105)return "Proteína, carbohidratos y grasa suman más de 100 g en 100 "+x.u+". Revísalos.";
  if(F.b)x.b=F.b;if(F.f!=null&&!Z.edit)x.f=F.f;if(F.po)x.po=F.po;
  var g=prNum(Z.g,3000);if(!g)return {falta:"Escribe cuánto comiste.",x:x};return {x:x,g:g};}
function prTot(){var t=$("prt");if(!t||!PRZ||PRZ.paso!=="prod")return;var r=prLee(PRZ);if(typeof r==="string"||r.falta){t.textContent="";return;}var q=prDe(r.x,r.g);
  t.innerHTML='<b>'+fmt.format(q.k)+' kcal</b> · '+fmt1.format(q.p)+' g proteína'+(prCuadra(r.x)?'':'<small>Las calorías no cuadran con los gramos. Compáralas con la etiqueta.</small>');}
function prVe(c,x,o){PRZ.paso="prod";PRZ.c=c;PRZ.av=o.av||"";PRZ.edit=!!o.edit;PRZ.off=!!o.off;PRZ.F=cp(x);PRZ.F.por="100";if(!PRZ.F.u)PRZ.F.u="g";PRZ.g=x.g?String(x.g):x.po?String(x.po):"";PR_N++;prPinta(o.edit?'[data-prf="n"]':"#prgr");}
/* código → lo guardado, la copia de México, Open Food Facts por internet o copiar la etiqueta */
function prBusca(s){if(!PRZ)return;var c=prCod(s),er=$("prerr");if(!c){if(er)er.textContent="Ese código no cuadra. Revisa los números.";return;}
  var g=(prDoc().e||{})[c];if(g&&!g.del){prVe(c,g,{});return;}
  if(prTienda(c)){prVe("",{},{edit:1,av:"Ese código lo pone la tienda al pesar el producto y no está en ninguna base. Copia la etiqueta."});return;}
  PRZ.paso="busca";prPinta();var n=++PR_N;
  Promise.race([prCarga(),new Promise(function(si){setTimeout(function(){si("");},6000);})]).then(function(t){if(n!==PR_N||!PRZ)return;var x=prMx(t,c);if(x){x.o="off";prVe(c,x,{off:1,av:prCuadra(x)?"":PR_OJO});}else prRed(c);});}
var PR_OJO="Ojo: las calorías no cuadran con los gramos. Compáralas con la etiqueta antes de anotarlo.";
function prRed(c){if(navigator.onLine===false){prVe(c,{},{edit:1,av:"No está en la copia que tienes guardada y no hay internet. Copia la etiqueta y la próxima vez ya sale solo."});return;}
  var n=++PR_N,ac=typeof AbortController!=="undefined"?new AbortController():null,tm=setTimeout(function(){if(ac)ac.abort();},12000);
  fetch("https://world.openfoodfacts.org/api/v2/product/"+c+".json?fields=code,product_name,product_name_es,brands,quantity,product_quantity_unit,serving_quantity,serving_quantity_unit,nutrition_data_per,nutriments",
    {credentials:"omit",referrerPolicy:"no-referrer",signal:ac?ac.signal:undefined}).then(function(r){if(r.status===404)return null;if(!r.ok)throw new Error("off "+r.status);return r.json();}).then(function(j){
      clearTimeout(tm);if(n!==PR_N||!PRZ)return;var x=j&&prOFF(j);
      if(!x||(!x.n&&x.k==null)){prVe(c,{},{edit:1,av:"No está en Open Food Facts. Copia la etiqueta y la próxima vez ya sale solo."});return;}
      if(prFalta(x)){prVe(c,x,{edit:1,off:1,av:"Le faltan datos. Complétalos con la etiqueta."});return;}
      x.o="off";prVe(c,x,{off:1,av:prCuadra(x)?"":PR_OJO});
    }).catch(function(){clearTimeout(tm);if(n!==PR_N||!PRZ)return;prVe(c,{},{edit:1,av:"No pude conectarme con Open Food Facts. Copia la etiqueta o intenta más tarde."});});}
function prAnota(){var Z=PRZ,r=prLee(Z),er=$("prerr");if(typeof r==="string"||r.falta){er.textContent=r.falta||r;return;}
  var d=Z.d,dd=dayDoc(d);if(prLista(dd).length>=PR_DIA){er.textContent="Ya son "+PR_DIA+" productos en este día.";return;}
  var c=Z.c||"m"+Date.now().toString(36),x=r.x,q=prDe(x,r.g),id="p"+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36);
  x.g=r.g;x.us=Date.now();x.o=Z.edit||Z.F.o!=="off"?"eti":"off";prGuarda(c,x);
  if(!dd.pr)dd.pr={};dd.pr[id]={n:x.n,g:r.g,u:x.u,k:q.k,p:q.p,h:q.h,l:q.l,c:c,t:Date.now()};
  if(Z.r){dd.pr[id].r=Z.r;dd.m[Z.r]=true;if(dd.oc&&dd.oc[Z.r])dd.oc[Z.r]=0;}
  saveDay(d);closeLB();sfx("comida");renderHoy();toast("Anotado: "+fmt.format(q.k)+" kcal y "+fmt1.format(q.p)+" g de proteína");}
function prQuita(id){if(prNo())return;var dd=dayDoc(selDay),x=dd.pr&&dd.pr[id];if(!x)return;dd.pr[id]=0;
  var ult=x.r&&!prLista(dd,x.r).length;if(ult)dd.m[x.r]=false;   /* sin productos, esa comida vuelve a lo del plan, sin marcar */
  saveDay(selDay);renderHoy();toast(ult?"Quitado. "+mealName(selDay,x.r)+" queda sin marcar":"Quitado");}
if(typeof document!=="undefined"&&document.getElementById("prc"))(function(){
  $("v-hoy").addEventListener("click",function(e){var b=e.target.closest("[data-prab]");if(b){prAbrir(b.dataset.prab);return;}b=e.target.closest("[data-prq]");if(b)prQuita(b.dataset.prq);});
  /* el marco de la cámara solo manda números; se acepta solo de nuestro marco */
  window.addEventListener("message",function(e){var f=$("prfr");if(!f||!PRZ||PRZ.paso!=="scan"||e.origin!==location.origin||e.source!==f.contentWindow||!e.data||typeof e.data.pvcod!=="string")return;
    if(prCod(e.data.pvcod)){if(navigator.vibrate)try{navigator.vibrate(30);}catch(x){}prBusca(e.data.pvcod);}});
  var lb=$("lb");
  lb.addEventListener("submit",function(e){if(e.target.id==="prf"){e.preventDefault();prBusca($("prco").value);}});
  lb.addEventListener("click",function(e){if(!PRZ)return;var b=e.target.closest("button");if(!b)return;var D=b.dataset,Z=PRZ;
    if(D.pru){var g=(prDoc().e||{})[D.pru];if(g&&!g.del)prVe(D.pru,g,{});return;}
    if(D.prg){Z.g=D.prg;$("prgr").value=D.prg;prTot();return;}
    if(D.prr!=null){Z.r=D.prr;lb.querySelectorAll("[data-prr]").forEach(function(x){x.setAttribute("aria-pressed",x.dataset.prr===Z.r);});return;}
    if(D.pruu){Z.F.u=D.pruu;prPinta('[data-pruu="'+D.pruu+'"]');return;}
    if(D.pra==="mano")prVe("",{},{edit:1});
    else if(D.pra==="mas"){Z.mas=1;var U=$("lbbox").scrollTop;prPinta();$("lbbox").scrollTop=U;}
    else if(D.pra==="edit"){Z.edit=true;prPinta('[data-prf="k"]');}
    else if(D.pra==="otra"){PR_N++;Z.paso="scan";prPinta("[data-close]");}
    else if(D.pra==="ok")prAnota();});
  lb.addEventListener("input",function(e){if(!PRZ||PRZ.paso!=="prod")return;var t=e.target;if(t.id==="prgr")PRZ.g=t.value;else if(t.dataset.prf)PRZ.F[t.dataset.prf]=t.value;else return;prTot();});
})();
if(typeof module!=="undefined")module.exports={prMx:prMx,prCod:prCod,prTienda:prTienda,prOFF:prOFF,prCuadra:prCuadra,prDe:prDe,prSan:prSan,prSanDia:prSanDia,prJunta:prJunta,prJuntaDia:prJuntaDia,prLista:prLista,prSuma:prSuma,prLee:prLee,PR_MAX:PR_MAX};
