/* ===== armar tu dieta a mano (pedido por Marcos el 22 dic 2026: "igual la dieta puede armarla el usuario o generarla con nuestras
   herramientas"). Se abre desde la bienvenida (bvR.come "mia") y desde Comida → Editar mi dieta. Solo perfiles de la bienvenida:
   para Marcos no aparece. Sin IA: las macros salen de ALIM (USDA, SMAE o etiqueta) por los gramos que ponga la persona.
   Formato de trabajo: {n4:true con pre-entreno, A:{des,pre,com,cen}, B:{…} (vacío = igual que A), alim:{alimentos propios}};
   cada comida {id,n,ing:[[alimento,gramos]],pos}. ardDIETA() lo pasa a la forma PF.DIETA (la del generador, con mia:1).
   Alimento propio: id "mio-…", macros por 100 g de su etiqueta; vive en PF.DIETA.alim y ardAlim() lo suma a ALIM al arrancar.
   Con enfermedad que pide dieta médica (salud) no hay dieta, tampoco a mano. Con SCOFF ≥ 2 no se enseñan números.
   28 dic 2026 (Marcos: fácil e intuitivo): una sola lista de comidas para toda la semana; el segundo menú se pide. Cada comida es un renglón
   que se toca. Si la guarda incompleta queda como borrador en BV.r.dieM y Comida dice qué falta (crear.js). ===== */
var ARDK=["des","pre","com","cen"],ARDN={des:"Desayuno",pre:"Pre-entreno",com:"Comida",cen:"Cena"},ARDE={des:"🍳",pre:"🍌",com:"🍽️",cen:"🌙"};
function ardTx(v,n){return typeof v==="string"?v.replace(/[<>"'`\\\u0000-\u001f]/g,"").slice(0,n).trim():"";}
/* alimentos propios limpios: kcal y macros por 100 g */
function ardSanAlim(L){var o={},n=0;if(!L||typeof L!=="object"||Array.isArray(L))return o;
  Object.keys(L).forEach(function(k){var x=L[k];if(n>=60||!/^mio-[a-z0-9-]{1,40}$/.test(k)||!x||typeof x!=="object")return;var nm=ardTx(x.n,50);if(!nm)return;
    var r={n:nm,g:"mio",al:[],f:"Etiqueta (lo agregaste tú)",mio:1},bien=true;[["k",900],["p",100],["l",100],["h",100],["fi",100]].forEach(function(c){var v=x[c[0]]==null&&c[0]==="fi"?0:+x[c[0]];if(!isFinite(v)||v<0||v>c[1])bien=false;r[c[0]]=Math.round(v*10)/10;});
    if(bien&&r.p+r.l+r.h<=101){o[k]=r;n++;}});return o;}
function ardAlim(L){if(typeof ALIM==="undefined")return;var S=ardSanAlim(L);Object.keys(S).forEach(function(k){ALIM[k]=S[k];});}
function ardSan(M){M=M&&typeof M==="object"?M:{};var o={n4:M.n4!==false,A:{},B:{},alim:ardSanAlim(M.alim)};
  ["A","B"].forEach(function(q){var x=M[q];if(!x||typeof x!=="object")return;ARDK.forEach(function(k){var c=x[k];if(!c||!Array.isArray(c.ing))return;var ya={};
    var ing=c.ing.slice(0,20).filter(function(y){if(!Array.isArray(y)||typeof y[0]!=="string"||ya[y[0]]||!(Object.prototype.hasOwnProperty.call(ALIM,y[0])||o.alim[y[0]])||!(+y[1]>0))return false;ya[y[0]]=1;return true;}).map(function(y){return [y[0],Math.max(1,Math.min(2000,Math.round(+y[1])))];});
    if(!ing.length)return;var r={id:/^[a-z0-9-]{2,60}$/.test(c.id||"")?c.id:"mio",n:ardTx(c.n,60)||"Mi platillo",ing:ing};if(typeof c.pos==="string"&&ya[c.pos])r.pos=c.pos;o[q][k]=r;});});
  return o;}
function ardA(M,id){return M.alim&&M.alim[id]||ALIM[id];}
/* macros de una comida con sus gramos */
function ardMac(M,c){var r={k:0,p:0,l:0,h:0,fi:0,fv:0};if(!c)return r;c.ing.forEach(function(y){var A=ardA(M,y[0]);if(!A)return;["k","p","l","h","fi"].forEach(function(q){r[q]+=(A[q]||0)*y[1]/100;});if(A.g==="fru"||A.g==="ver")r.fv+=y[1];if(A.pr)r.pr=1;if(A.g==="pes")r.pes=1;});
  ["k","p","l","h","fi","fv"].forEach(function(q){r[q]=Math.round(r[q]);});return r;}
function ardKs(M){return M.n4?ARDK:["des","com","cen"];}
function ardTot(M,q){var t={k:0,p:0,l:0,h:0,fi:0,fv:0,n:0};ardKs(M).forEach(function(k){var c=M[q][k];if(!c)return;t.n++;var m=ardMac(M,c);["k","p","l","h","fi","fv"].forEach(function(z){t[z]+=m[z];});});return t;}
/* qué falta para poder usarla ("" = lista). El menú B puede quedar vacío: se usa el A toda la semana */
function ardFalta(M){var f="";["A","B"].forEach(function(q){if(f||(q==="B"&&!Object.keys(M.B).length))return;var L=ardKs(M).filter(function(k){return !M[q][k];});
    if(L.length)f=(Object.keys(M.B).length?"Al menú "+q+" le falta: ":"Te falta: ")+L.map(function(k){return ARDN[k].toLowerCase();}).join(", ")+".";});return f;}
/* lo que choca con sus alergias, o crudo en embarazo */
function ardChoca(M,al,emb){var o=[];["A","B"].forEach(function(q){ARDK.forEach(function(k){var c=M[q][k];if(!c||(k==="pre"&&!M.n4))return;
    var a=c.ing.filter(function(y){var A=ardA(M,y[0]);return A&&A.al.some(function(z){return al.indexOf(z)>=0;});}).map(function(y){return ardA(M,y[0]).n;});
    if(a.length)o.push(ARDN[k]+" del menú "+q+": "+a.join(", "));else if(emb&&PLAT.some(function(p){return p.id===c.id&&p.crudo;}))o.push(ARDN[k]+" del menú "+q+": lleva pescado o carne cruda");});});return o;}
/* meta = resultado de genDieta con sus medidas, o null si no las dio */
function ardDIETA(M,o){o=o||{};M=ardSan(M);if(ardFalta(M))return null;var G=o.meta||null,sn=!!(o.sn||G&&G.sinNumeros),dos=Object.keys(M.B).length>0,notas=[];
  function sal(c){var m=ardMac(M,c),r={id:c.id,n:c.n,ing:c.ing.map(function(y){return y.slice();}),k:m.k,p:m.p,l:m.l,h:m.h,fi:m.fi,fv:m.fv};if(c.pos)r.pos=c.pos;if(m.pr)r.pr=1;if(m.pes)r.pes=1;return r;}
  var menus=(dos?["A","B"]:["A"]).map(function(q){var m={};ARDK.forEach(function(k){m[k]=k==="pre"&&!M.n4?null:sal(M[q][k]);});var t=ardTot(M,q);delete t.n;m.tot=t;return m;});
  /* sin medidas, la meta es lo que suman sus propios menús (4 días el A y 3 el B) */
  function prom(c){return Math.round(dos?(menus[0].tot[c]*4+menus[1].tot[c]*3)/7:menus[0].tot[c]);}
  if(G)notas=G.notas.filter(function(x){return !/^(Un menú|No hay licuado|En embarazo: quesos)/.test(x);});
  else if(o.emb)notas.push("Embarazo o lactancia: revisa este plan con tu médico o nutriólogo antes de empezar.");
  menus.forEach(function(m,i){var q="AB".charAt(i);
    if(G&&!sn&&m.tot.k<G.bmr)notas.push("El menú "+q+" queda abajo de lo que tu cuerpo gasta en reposo. Agrega comida.");
    if(m.tot.fi<25)notas.push("El menú "+q+" trae menos de 25 g de fibra: suma fruta, verdura, frijol o avena.");
    if(m.tot.fv<400)notas.push("El menú "+q+" trae menos de 400 g de fruta y verdura: agrega una fruta o más verdura.");});
  if(o.emb)notas.push("En embarazo: quesos y lácteos pasteurizados, nada de pescado ni carne crudos, y máximo 2 a 3 porciones de pescado por semana.");
  var us={};menus.forEach(function(m){ARDK.forEach(function(k){if(m[k])m[k].ing.forEach(function(y){if(M.alim[y[0]])us[y[0]]=M.alim[y[0]];});});});
  return {bmr:G?G.bmr:0,get:G?G.get:0,kcal:G?G.kcal:prom("k"),p:G?G.p:prom("p"),l:G?G.l:prom("l"),h:G?G.h:prom("h"),ritmo:G?G.ritmo:0,sinNumeros:sn,objetivo:G?G.objetivo:"mantener",notas:notas,menus:menus,faltan:[],mia:1,meta:G?1:0,alim:us};}
/* la quiso armar a mano y la dejó para después: sin menús, con su meta si dio medidas (Comida enseña "Arma tu dieta") */
function ardLuego(o){var G=o.meta||null;return {bmr:G?G.bmr:0,get:G?G.get:0,kcal:G?G.kcal:0,p:G?G.p:0,l:G?G.l:0,h:G?G.h:0,ritmo:G?G.ritmo:0,sinNumeros:!!(o.sn||G&&G.sinNumeros),objetivo:G?G.objetivo:"mantener",
  notas:G?G.notas.filter(function(x){return !/^(Un menú|No hay licuado|En embarazo: quesos)/.test(x);}):[],menus:[],faltan:[],mia:1,porArmar:true,meta:G?1:0,alim:{}};}
function ardDe(D){var M={n4:true,A:{},B:{},alim:D&&D.alim||{}};if(D&&Array.isArray(D.menus)&&D.menus.length){M.n4=!!(D.menus[0]&&D.menus[0].pre);D.menus.slice(0,2).forEach(function(m,i){if(m)ARDK.forEach(function(k){if(m[k])M["AB".charAt(i)][k]=m[k];});});}return ardSan(M);}

/* ===== pantalla ===== */
var ARD=null;
var ARDG={res:"Res",cdo:"Cerdo",ave:"Pollo y pavo",pes:"Pescado y mariscos",hue:"Huevo",leg:"Frijol y tofu",lac:"Lácteos",cer:"Cereales y tortilla",ver:"Verduras",fru:"Frutas",gra:"Grasas y semillas",azu:"Dulces",con:"Sazón",sup:"Suplementos",mio:"Míos"};
function ardEl(){var d=$("ard");if(d)return d;d=document.createElement("div");d.id="ard";d.className="bv arm";d.hidden=true;d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label","Armar mi dieta");
  document.body.appendChild(d);d.addEventListener("click",ardClic);d.addEventListener("change",ardCambio);d.addEventListener("input",ardEscribe);return d;}
/* o = {M, al:[alergias], fuera, emb, sn, meta:genDieta o null, sug:function()→dieta sugerida o null, fin:function(M)} */
function ardAbrir(o){var M=ardSan(o.M);ARD={M:M,ini:ardHue(M,o.al||[]),al:o.al||[],fuera:o.fuera||[],emb:!!o.emb,sn:!!o.sn,meta:o.meta||null,sug:o.sug||null,gen:!!o.gen,borr:o.borr||null,dos:Object.keys(M.B).length>0,ab:"",fin:o.fin,m:"A",v:"menu",k:null,q:"",g:"",sel:[],prop:null,sale:false,bvon:document.documentElement.classList.contains("bvon")};
  var d=ardEl();d.hidden=false;document.documentElement.classList.add("bvon");ardPinta(true);}
function ardHue(M,al){return JSON.stringify(M)+al.join();}
function ardCierra(){var A=ARD,d=ardEl();ARD=null;d.hidden=true;d.innerHTML="";if(A&&!A.bvon)document.documentElement.classList.remove("bvon");}
function ardPinta(arriba){var d=ardEl(),y=arriba?0:d.scrollTop;d.innerHTML='<div class="bvbox">'+(ARD.v==="plat"?ardPlatHTML():ARD.v==="ali"?ardAliHTML():ardMenuHTML())+'</div>';d.scrollTop=y;}
function ardTotHTML(){var A=ARD,t=ardTot(A.M,A.m),G=A.meta;if(!t.n)return "";if(A.sn)return '<p class="bvsub">'+t.n+' de '+ardKs(A.M).length+' comidas listas</p>';
  function b(n,v,m,u){var d=m?v-m:0;return '<div><b>'+v.toLocaleString("es-MX")+(u||'')+'</b><span>'+n+(m?' de '+m.toLocaleString("es-MX"):'')+'</span></div>';}
  return '<div class="bvstats ardt">'+b("kcal",t.k,G&&G.kcal)+b("proteína",t.p,G&&G.p," g")+b("carbos",t.h,0," g")+b("grasa",t.l,0," g")+'</div>'+
    (G&&t.n===ardKs(A.M).length?'<p class="small '+(t.k<G.bmr?'alert':'muted')+'">'+(t.k<G.bmr?'Es menos de lo que tu cuerpo gasta en reposo ('+G.bmr.toLocaleString("es-MX")+' kcal). Agrega comida.':Math.abs(t.k-G.kcal)/G.kcal<=.05?'Llegas a tu meta de calorías.':t.k<G.kcal?'Te faltan '+(G.kcal-t.k).toLocaleString("es-MX")+' kcal para tu meta.':'Te pasas '+(t.k-G.kcal).toLocaleString("es-MX")+' kcal de tu meta.')+(t.p<G.p*.9?' Te faltan '+(G.p-t.p)+' g de proteína.':'')+'</p>':'');}
function ardMenuHTML(){var A=ARD,M=A.M,q=A.m,K=ardKs(M),vac=!Object.keys(M.A).length&&!Object.keys(M.B).length,o=q==="A"?"B":"A";
  return '<div class="bvtop armtop"><button type="button" class="lnk" data-ard="cancelar">'+(A.sale?'Salir sin guardar':'Cancelar')+'</button><b>Mi dieta</b>'+(vac?'<span></span>':'<button type="button" class="btn pri sm" data-ard="guardar">Guardar</button>')+'</div>'+
    (A.sale?'<p class="alert">Tienes cambios sin guardar. Toca «Salir sin guardar» para perderlos o «Guardar».</p>':'')+'<p class="small bverr" id="arderr" role="alert"></p>'+
    (A.dos?'<div class="seg" role="group" aria-label="Menú"><button type="button" data-ardm="A" aria-pressed="'+(q==="A")+'">Lunes a miércoles</button><button type="button" data-ardm="B" aria-pressed="'+(q==="B")+'">Jueves a sábado</button></div>':'')+
    '<div class="armh"><h2>¿Qué comes?</h2><p class="bvsub">'+(vac?'Toca cada comida y elige un platillo.':A.dos?'El domingo la comida es libre.':'Lo mismo de lunes a sábado. El domingo la comida es libre.')+'</p><div id="ardtot">'+ardTotHTML()+'</div></div>'+
    (A.dos&&Object.keys(M[o]).length&&!Object.keys(M[q]).length?'<button type="button" class="btn ghost" data-ard="copiar">Copiar el menú de '+(o==="A"?'lunes a miércoles':'jueves a sábado')+'</button>':'')+
    '<div class="armls">'+K.map(ardComHTML).join("")+'</div>'+
    (vac?'':'<button type="button" class="btn pri armadd" data-ard="guardar">Guardar mi dieta</button>')+
    (vac&&A.gen?'<button type="button" class="lnk armvac" data-crg="die">Mejor que la app la genere</button>':'')+
    (vac&&A.sug?bvSec("O parte de una sugerida",'<button type="button" class="btn ghost" data-ard="sug">Usar una sugerida</button>'):'')+
    '<label class="bvc"><input type="checkbox" data-ardn4="1"'+(M.n4?' checked':'')+'> <span>Como algo antes de entrenar.</span></label>'+
    (vac?'':'<label class="bvc"><input type="checkbox" data-arddos="1"'+(A.dos?' checked':'')+'> <span>Quiero otro menú de jueves a sábado.</span></label>')+
    (A.gen||A.borr?more("ardal","Tengo alergias"+(A.al.length?" ("+A.al.length+")":""),'<div class="bvopts">'+Object.keys(ALG).map(function(a){return '<button type="button" class="chip" data-ardalg="'+a+'" aria-pressed="'+(A.al.indexOf(a)>=0)+'">'+esc(ALG[a])+'</button>';}).join("")+'</div><p class="small muted">Lo que lleve esto no se puede elegir.</p>'):'')+
    '<p class="small muted armav">Los gramos de arroz, pasta, carne y pescado son en crudo. '+CRAV.die+'</p>';}
function ardU(M,id){return ardA(M,id).n;}
function ardComHTML(k){var A=ARD,M=A.M,c=M[A.m][k];
  if(!c)return '<button type="button" class="armdr lib" data-ardp="'+k+'"><span class="armdd em" aria-hidden="true">'+ARDE[k]+'</span><span class="armdx"><b>'+ARDN[k]+'</b><small>Elegir platillo</small></span><i class="armgo" aria-hidden="true">+</i></button>';
  var m=ardMac(M,c),on=A.ab===k,cab='<button type="button" class="armtg ardtg" data-ardab="'+k+'" aria-expanded="'+on+'"><span class="armdd em" aria-hidden="true">'+ARDE[k]+'</span><span><small>'+ARDN[k]+'</small><b>'+esc(c.n)+'</b>'+(A.sn?'':'<small data-ardmac="'+k+'">'+m.k+' kcal · '+m.p+' g prot.</small>')+'</span><i class="chv" aria-hidden="true"></i></button>';
  if(!on)return '<section class="bvsec armc" data-k="'+k+'">'+cab+'</section>';
  return '<section class="bvsec armc on" data-k="'+k+'">'+cab+
    '<input type="text" class="armno ardn" maxlength="60" data-ardn="'+k+'" value="'+esc(c.n)+'" aria-label="Nombre del platillo">'+
    '<ul class="ardi">'+c.ing.map(function(y,i){return '<li><span>'+esc(ardU(M,y[0]))+'</span><input type="number" inputmode="numeric" min="1" max="2000" data-ardg="'+i+'" value="'+y[1]+'" aria-label="Gramos de '+esc(ardU(M,y[0]))+'"><i>g</i><button type="button" data-ardx="'+i+'" aria-label="Quitar '+esc(ardU(M,y[0]))+'">×</button></li>';}).join("")+'</ul>'+
    '<div class="ardb"><span class="ardpo"><button type="button" data-ardpo="0.9" aria-label="Porción más chica">−</button><span>Porción</span><button type="button" data-ardpo="1.1" aria-label="Porción más grande">+</button></span><button type="button" class="btn ghost sm" data-arda="'+k+'">+ Alimento</button><button type="button" class="btn ghost sm" data-ardp="'+k+'">Otro platillo</button><button type="button" class="btn ghost sm" data-ardq="'+k+'">Quitar</button></div></section>';}
/* platillos del banco: primero los de ese tiempo; los que llevan sus alergias salen apagados */
function ardPlatL(){var A=ARD,q=swNorm(A.q).trim(),t=A.k==="des"?"des":A.k==="pre"?"pre":"fuerte";
  return PLAT.filter(function(p){return (A.g==="*"||q||p.t===t)&&(!q||swNorm(LB(p.n)).indexOf(q)>=0);});}
function ardTop(t,ch){return '<div class="bvtop armtop bib"><button type="button" class="lnk" data-ard="volver">← Mi dieta</button><b>'+t+'</b><span></span><input type="search" class="swq" id="ardq" placeholder="Buscar" aria-label="Buscar" value="'+esc(ARD.q)+'"><div class="chips">'+ch+'</div></div>';}
function ardPlatHTML(){var A=ARD;return ardTop(ARDN[A.k],[["","Para "+ARDN[A.k].toLowerCase()],["*","Todos"]].map(function(x){return '<button type="button" class="chip" data-ardgr="'+x[0]+'" aria-pressed="'+(A.g===x[0])+'">'+x[1]+'</button>';}).join(""))+(A.M[A.m][A.k]?'':'<button type="button" class="btn ghost armadd" data-arda="'+A.k+'">Crear el mío con alimentos</button>')+'<div class="arml" id="ardl">'+ardPlatLHTML()+'</div>';}
function ardPlatLHTML(){var A=ARD;return ardPlatL().map(function(p){var al=platAl(p).filter(function(a){return A.al.indexOf(a)>=0;}),cr=A.emb&&p.crudo,no=!al.length&&!platOk(p,[],A.fuera),m=platMac(p);
    return '<button type="button" class="armo ardo" data-ardsel="'+p.id+'"'+(al.length||cr?' disabled':'')+'><span class="armim em">'+gusPlatIc(p,ALIM)+'</span><span><b>'+esc(p.n)+'</b><small>'+(A.sn?'':m.k+' kcal · '+m.p+' g de proteína')+'</small><small>'+p.ing.slice(0,5).map(function(y){return esc(ALIM[y[0]].n.replace(/ \(.*\)/,"").toLowerCase());}).join(", ")+(p.ing.length>5?"…":"")+'</small>'+
      (al.length?'<small class="armz">Lleva '+al.map(function(a){return ALG[a].replace(/ \(.*\)/,"");}).join(" y ")+': tienes alergia</small>':cr?'<small class="armz">Va crudo: no lo comas en el embarazo</small>':no?'<small class="armz">Lleva algo que marcaste que no comes</small>':'')+'</span></button>';}).join("")||'<p class="small muted">No encontré un platillo con eso. Puedes crearlo con alimentos.</p>';}
/* alimentos sueltos */
function ardAliHTML(){var A=ARD,n=A.sel.length;return ardTop("Alimentos",'<button type="button" class="chip" data-ardgr="" aria-pressed="'+!A.g+'">Todos</button>'+Object.keys(ARDG).filter(function(g){return g!=="mio"||Object.keys(A.M.alim).length;}).map(function(g){return '<button type="button" class="chip" data-ardgr="'+g+'" aria-pressed="'+(A.g===g)+'">'+ARDG[g]+'</button>';}).join(""))+
    '<div class="arml" id="ardl">'+ardAliLHTML()+'</div><div class="bvft armft"><div class="bvb"><button type="button" class="btn pri" data-ard="agregar"'+(n?'':' disabled')+'>'+(n?'Agregar '+n:'Toca los que quieras')+'</button></div></div>';}
function ardAliLHTML(){var A=ARD,q=swNorm(A.q).trim(),c=A.M[A.m][A.k],ya={},T={};(c?c.ing:[]).forEach(function(y){ya[y[0]]=1;});
  Object.keys(ALIM).forEach(function(k){if(!ALIM[k].mio)T[k]=ALIM[k];});Object.keys(A.M.alim).forEach(function(k){T[k]=A.M.alim[k];});
  var h=Object.keys(T).filter(function(k){var x=T[k];return (q||!A.g||x.g===A.g)&&(!q||swNorm(LB(x.n)).indexOf(q)>=0);}).sort(function(a,b){return T[a].n.localeCompare(T[b].n,"es");}).map(function(k){var x=T[k],al=x.al.filter(function(a){return A.al.indexOf(a)>=0;}),on=A.sel.indexOf(k)>=0;
    return '<button type="button" class="armo ardo dos" data-ardal="'+k+'" aria-pressed="'+on+'"'+(ya[k]||al.length?' disabled':'')+'><span><b>'+esc(x.n)+'</b><small>'+(A.sn?ARDG[x.g]:x.k+' kcal · '+x.p+' g prot. en 100 g')+'</small>'+(al.length?'<small class="armz">Tienes alergia a esto</small>':ya[k]?'<small class="armya">Ya lo lleva</small>':'')+'</span><i class="armck">'+(on?A.sel.indexOf(k)+1:'')+'</i></button>';}).join("")||'<p class="small muted">No encontré ese alimento.</p>';
  if(!A.prop)return h+'<button type="button" class="btn ghost" data-ard="propio">¿No está? Agrega un alimento</button>';
  return h+bvSec("Tu alimento",'<p class="bvhint">Copia los datos de su etiqueta, por cada 100 g.</p><label class="bvf"><span>Nombre</span><input type="text" id="ardpn" maxlength="50" value="'+esc(A.prop.n)+'"></label><div class="ardq">'+[["k","Calorías (kcal)"],["p","Proteína (g)"],["h","Carbohidratos (g)"],["l","Grasa (g)"],["fi","Fibra (g)"]].map(function(x){return '<label class="armf"><span>'+x[1]+'</span><input type="number" inputmode="decimal" min="0" class="armno" id="ardp-'+x[0]+'"></label>';}).join("")+'</div>'+
    (A.al.length?'<p class="alert">La app no sabe si este alimento lleva tus alérgenos. Revisa la etiqueta.</p>':'')+'<p class="small bverr" id="ardperr" role="alert"></p><button type="button" class="btn ghost" data-ard="crear">Agregar a la lista</button>');}
/* ===== toques ===== */
var ARDP={res:120,cdo:120,ave:120,pes:120,hue:100,leg:90,lac:100,cer:60,ver:100,fru:120,gra:10,azu:7,con:5,sup:31,mio:100};   /* gramos con los que entra un alimento; se cambian al momento */
function ardFin(){ardEl().querySelector("#ardtot").innerHTML=ardTotHTML();var A=ARD;ardKs(A.M).forEach(function(k){var s=ardEl().querySelector('[data-ardmac="'+k+'"]'),m=ardMac(A.M,A.M[A.m][k]);if(s)s.textContent=m.k+" kcal · "+m.p+" g prot.";});}
function ardClic(ev){var t=ev.target,b,A=ARD;if(!A)return;var M=A.M,q=A.m,sc=t.closest("[data-k]"),c=sc?M[q][sc.dataset.k]:null;
  if((b=t.closest("[data-ardm]"))){A.m=b.dataset.ardm;ardPinta(true);return;}
  if((b=t.closest("[data-ardab]"))){A.ab=A.ab===b.dataset.ardab?"":b.dataset.ardab;ardPinta();return;}
  if((b=t.closest("[data-ardq]"))){delete M[q][b.dataset.ardq];ardPinta();return;}
  if((b=t.closest("[data-ardalg]"))){var ag=b.dataset.ardalg,ia=A.al.indexOf(ag);if(ia>=0)A.al.splice(ia,1);else A.al.push(ag);MORE.ardal=true;ardPinta();return;}
  if((b=t.closest("[data-ardp]"))){A.v="plat";A.k=b.dataset.ardp;A.q="";A.g="";ardPinta(true);return;}
  if((b=t.closest("[data-arda]"))){A.v="ali";A.k=b.dataset.arda;A.q="";A.g="";A.sel=[];A.prop=null;ardPinta(true);return;}
  if((b=t.closest("[data-ardx]"))&&c){c.ing.splice(+b.dataset.ardx,1);if(!c.ing.length)delete M[q][sc.dataset.k];ardPinta();return;}
  if((b=t.closest("[data-ardpo]"))&&c){var f=+b.dataset.ardpo;c.ing.forEach(function(y){var g=y[1]*f;g=g>=50?Math.round(g/5)*5:Math.round(g);if(g===y[1])g+=f>1?1:-1;y[1]=Math.max(1,Math.min(2000,g));});ardPinta();return;}
  if((b=t.closest("[data-ardgr]"))){A.g=b.dataset.ardgr;var sx=b.parentNode.scrollLeft;ardPinta(true);var ch=ardEl().querySelector(".chips");if(ch)ch.scrollLeft=sx;return;}
  if((b=t.closest("[data-ardsel]"))){var p=PLAT.filter(function(x){return x.id===b.dataset.ardsel;})[0];if(!p)return;var r={id:p.id,n:p.n,ing:p.ing.map(function(y){return y.slice();})};if(p.pos)r.pos=p.pos;M[q][A.k]=r;A.v="menu";A.ab="";ardPinta(true);return;}
  if((b=t.closest("[data-ardal]"))){var id=b.dataset.ardal,i=A.sel.indexOf(id);if(i>=0)A.sel.splice(i,1);else if(A.sel.length+(M[q][A.k]?M[q][A.k].ing.length:0)<20)A.sel.push(id);$("ardl").innerHTML=ardAliLHTML();var g=ardEl().querySelector('[data-ard="agregar"]');g.disabled=!A.sel.length;g.textContent=A.sel.length?"Agregar "+A.sel.length:"Toca los que quieras";return;}
  if(!(b=t.closest("[data-ard]")))return;var a=b.dataset.ard;
  if(a==="cancelar"){if(A.sale||ardHue(M,A.al)===A.ini){ardCierra();return;}A.sale=true;ardPinta(true);return;}
  if(a==="volver"){A.v="menu";ardPinta(true);return;}
  if(a==="copiar"){M[q]=JSON.parse(JSON.stringify(M[q==="A"?"B":"A"]));ardPinta(true);return;}
  if(a==="sug"){var D=A.sug();if(D&&D.menus.length){A.M=ardDe(D);A.dos=Object.keys(A.M.B).length>0;ardPinta(true);}else $("arderr").textContent="Sin lo que no puedes comer, no alcanzan los platillos de la app. Créalos con alimentos.";return;}
  if(a==="agregar"){var x=M[q][A.k]||(M[q][A.k]={id:"mio",n:"Mi "+ARDN[A.k].toLowerCase(),ing:[]});A.sel.forEach(function(k){x.ing.push([k,ARDP[ardA(M,k).g]||100]);});A.sel=[];A.v="menu";A.ab=A.k;ardPinta(true);return;}
  if(a==="propio"){A.prop={n:A.q.trim()};$("ardl").innerHTML=ardAliLHTML();$("ardpn").focus();return;}
  if(a==="crear"){var n=ardTx($("ardpn").value,50),v={n:n,g:"mio"},err=n.length<2?"Escribe el nombre.":"";["k","p","h","l","fi"].forEach(function(z){var s=$("ardp-"+z).value;if(!err&&s===""&&z!=="fi")err="Llena calorías, proteína, carbohidratos y grasa.";v[z]=+s||0;});
    var nid=("mio-"+slug(n)).slice(0,40).replace(/-+$/,""),L={};L[nid]=v;if(!err&&!ardSanAlim(L)[nid])err="Revisa los números: son por cada 100 g.";if(!err&&M.alim[nid])err="Ya tienes un alimento con ese nombre.";if(err){$("ardperr").textContent=err;return;}
    M.alim[nid]=ardSanAlim(L)[nid];A.sel.push(nid);A.prop=null;A.q="";A.g="mio";ardPinta(true);return;}
  if(a==="guardar"){var f2=ardFalta(M),ch2=ardChoca(M,A.al,A.emb),al=A.al.slice();
    if(ch2.length)f2="Cambia esto por tus alergias"+(A.emb?" o tu embarazo":"")+": "+ch2[0]+".";
    else if(f2&&A.borr){var bo=A.borr;ardCierra();bo(ardSan(M),al,f2);return;}
    if(f2){$("arderr").textContent=f2;ardEl().scrollTop=0;return;}var fin=A.fin;ardCierra();fin(ardSan(M),al);}}
function ardCambio(ev){var t=ev.target,A=ARD;if(!A)return;if(t.dataset.ardn4){A.M.n4=t.checked;ardPinta();return;}
  if(t.dataset.arddos){A.dos=t.checked;if(!A.dos){if(!Object.keys(A.M.A).length)A.M.A=A.M.B;A.M.B={};}A.m=A.dos?"B":"A";A.ab="";ardPinta(true);return;}
  var sc=t.closest("[data-k]"),c=sc&&A.M[A.m][sc.dataset.k];if(c&&t.dataset.ardg){t.value=c.ing[+t.dataset.ardg][1];}}
function ardEscribe(ev){var t=ev.target,A=ARD;if(!A)return;if(t.id==="ardq"){A.q=t.value.slice(0,40);$("ardl").innerHTML=A.v==="plat"?ardPlatLHTML():ardAliLHTML();return;}
  var sc=t.closest("[data-k]"),c=sc&&A.M[A.m][sc.dataset.k];if(!c)return;if(t.dataset.ardn){c.n=ardTx(t.value,60)||"Mi platillo";return;}
  if(t.dataset.ardg){var v=Math.round(+t.value);if(v>0&&v<=2000){c.ing[+t.dataset.ardg][1]=v;ardFin();}}}
/* ===== desde Comida ===== */
/* cambia la dieta del perfil p por N: los días pasados conservan la que tenían */
function ardPon(p,N){var hoy=iso(TODAY),de=/^\d{4}-\d\d-\d\d$/.test(p.DIETA&&p.DIETA.desde||"")?p.DIETA.desde:iso(mondayOf(fromIso(p.BV.fecha||hoy)));
  if(p.DIETA&&Array.isArray(p.DIETA.menus)&&p.DIETA.menus.length&&de<hoy){var v=JSON.parse(JSON.stringify(p.DIETA));v.desde=de;p.DIETAH=(Array.isArray(p.DIETAH)?p.DIETAH:[]).filter(function(y){return y&&y.desde&&y.desde<de;}).concat([v]).slice(-12);N.desde=hoy;}
  else N.desde=de;
  p.DIETA=N;}
/* quien dejó su rutina para después: al armarla se recalculan las calorías con sus días de entreno. Misma
   semilla (casi siempre los mismos platillos) si la hizo la app; si la armó a mano solo cambia la meta. Sin medidas no hay nada que recalcular. */
function ardAjusta(p){var D=p.DIETA,r=p.BV&&p.BV.r;if(!D||!r||typeof r!=="object"||D.porSalud||D.pend||(D.mia&&!D.meta)||(!D.mia&&!(D.menus&&D.menus.length)))return false;
  if(!r.sexo||!r.objetivo||!(r.peso>=35&&r.peso<=250)||!(r.estatura>=130&&r.estatura<=220)||typeof r.edad!=="number")return false;
  function L(v){return Array.isArray(v)?v:[];}
  var G0=L(r.gusta).slice();L(r.gustaA).forEach(function(x){var a=ALIM[x];if(a&&/^(res|cdo|ave|pes|hue|lac|leg)$/.test(a.g)&&G0.indexOf(a.g)<0&&L(r.fuera).indexOf(a.g)<0)G0.push(a.g);});
  var sn=p.BV.sn===1,G=genDieta({sexo:r.sexo==="m"?"m":"h",edad:r.edad,peso:r.peso,estatura:r.estatura,nivel:r.nivel||0,dias:p.RUT&&p.RUT.dias?Object.keys(p.RUT.dias).length:p.BV.ng===1?0:+r.dieD||0,deps:depPlan(),sinGym:p.BV.ng===1||!(p.RUT&&p.RUT.dias)&&r.dieD===0,objetivo:r.objetivo,comidas:r.comidas,
    polvo:r.polvo,alergias:L(r.alergias),fuera:L(r.fuera),embarazo:r.sexo!=="h"&&!!r.emb,scoff:sn?2:0,gusta:G0,gustaA:L(r.gustaA),siPlat:L(r.siPlat),noPlat:L(r.noPlat),semilla:typeof r.semD==="number"?r.semD:r.sem});
  var o={meta:G,sn:sn,emb:!!r.emb},N=!D.mia?G:D.porArmar?ardLuego(o):ardDIETA(ardDe(D),o);if(!N||(!D.mia&&!N.menus.length))return false;
  if(!D.mia)L(D.notas).forEach(function(x){if(/^Escribiste alergias/.test(x))N.notas.unshift(x);});
  ardPon(p,N);return true;}
function ardOn(){return !!(PF.BV&&!PF.BV.salud&&!PF.BV.pend&&PF.DIETA&&!PF.DIETA.porSalud);}
function ardBtnHTML(){return ardOn()?'<button type="button" class="btn ghost armed" data-armard="1">'+(PF.DIETA.menus&&PF.DIETA.menus.length?'Editar mi dieta':'Armar mi dieta')+'</button>'+crOtra("die"):'';}
function ardEdita(){if(!ardOn())return;var D=PF.DIETA,r=PF.BV.r&&typeof PF.BV.r==="object"?PF.BV.r:{},L=function(v){return Array.isArray(v)?v:[];},G=D.mia&&!D.meta?null:{bmr:D.bmr,get:D.get,kcal:D.kcal,p:D.p,l:D.l,h:D.h,ritmo:D.ritmo,sinNumeros:!!D.sinNumeros,objetivo:D.objetivo,notas:L(D.notas)};
  var hay=!!(D.menus&&D.menus.length),M0=hay?ardDe(D):crBorr()||{n4:false};
  function guarda(al,fn,t){var old=sget("perfil"),p=old&&old.p?JSON.parse(JSON.stringify(old.p)):null;if(!p||!p.BV)return;
    if(!p.BV.r||typeof p.BV.r!=="object")p.BV.r={};p.BV.r.alergias=al;if(fn(p)===false)return;sput("perfil",{p:p});toast(t);setTimeout(function(){location.reload();},700);}
  ardAbrir({M:M0,al:L(r.alergias).slice(),fuera:L(r.fuera),emb:!!r.emb,sn:SN,meta:G,gen:true,
    borr:hay?null:function(M,al,f){guarda(al,function(p){p.BV.r.dieM=M;},"Guardado. "+f);},
    fin:function(M,al){guarda(al,function(p){var N=ardDIETA(M,{meta:G,sn:SN,emb:!!r.emb});if(!N)return false;ardPon(p,N);p.BV.r.come="mia";delete p.BV.r.dieM;},"Dieta guardada");}});}
if(typeof document!=="undefined")document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("[data-armard]"))ardEdita();});
if(typeof module!=="undefined")module.exports={ardSan:ardSan,ardSanAlim:ardSanAlim,ardMac:ardMac,ardTot:ardTot,ardFalta:ardFalta,ardChoca:ardChoca,ardDIETA:ardDIETA,ardDe:ardDe,ardLuego:ardLuego};
