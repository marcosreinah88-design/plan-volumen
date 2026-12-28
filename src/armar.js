/* ===== armar tu rutina a mano (pedido por Marcos el 22 dic 2026: "puede armar manualmente su rutina… hay que proporcionarle todo
   para que pueda armar su propia rutina, como en la app Hevy"). Sirve para gym y para yoga; se abre desde la bienvenida (modo "mia")
   y desde Entreno → Editar mi rutina. Sin bienvenida (PF.BV vacío, la rutina de Marcos) parte de la rutina del código: ver armEditaBase().
   28 dic 2026 (Marcos: "que puedan hacer sus rutinas fácilmente… lo más importante, intuitivo"): 4 vistas. "sem" tu semana (toca un día) →
   "foco" qué entrenas ese día → "bib" ejercicios de eso, los más completos primero → "dia" cada ejercicio en un renglón que se abre.
   Formato de trabajo (corto), por día:
   - gym: {lun:{t:"Pierna",ex:[{id,n,s:series,a:reps mínimas,b:reps máximas,u:" s" si es por tiempo,d:"90 s",no:nota,m:[músculo] si es propio}]}}
   - yoga: {mar:{ex:[{id,s:segundos,r:vueltas}]}}
   armRUT() lo pasa a la forma PF.RUT (la misma del generador, con mia:1) y armDe() hace lo contrario.
   Yoga se guarda en cfg.dep.yog.mia = {mar:[[id,segundos,vueltas],…]} (armSanYo, llamada desde yoSanPlan al arrancar: no usa var). ===== */
function armN(v,a,b,def){v=Math.round(+v);return isFinite(v)?Math.max(a,Math.min(b,v)):def;}
function armTx(v,n){return typeof v==="string"?v.replace(/[<>"'`\\\u0000-\u001f]/g,"").slice(0,n):"";}
function armX(id){return typeof EJX!=="undefined"?EJX.filter(function(e){return e.id===id||(e.mx||[]).indexOf(id)>=0;})[0]||null:null;}
/* ejercicio de la biblioteca → renglón corto con sus series y reps de fábrica */
function armNuevo(e){var p=armSr(e.sr);return {id:e.id,n:e.n,s:p.s,a:p.a,b:p.b,u:p.u,d:e.t==="b"?"2–3 min":"90 s",no:""};}
function armSr(sr){var m=/^(\d+)\s*×\s*(\d+)(?:\s*[–-]\s*(\d+))?(.*)$/.exec(String(sr||"").trim());if(!m)return {s:3,a:8,b:12,u:""};
  return {s:+m[1],a:+m[2],b:m[3]?+m[3]:+m[2],u:/^\s*s\b/.test(m[4]||"")?" s":""};}
function armSan(D){var o={},K=["lun","mar","mie","jue","vie","sab"];if(!D||typeof D!=="object")return o;
  K.forEach(function(k){var x=D[k];if(!x||!Array.isArray(x.ex))return;var ya={};
    var ex=x.ex.slice(0,15).map(function(e){if(!e||typeof e!=="object"||!/^[a-z0-9-]{3,48}$/.test(e.id||"")||ya[e.id])return null;var n=armTx(e.n,90).trim();if(!n)return null;ya[e.id]=1;
      var a=armN(e.a,1,600,8),r={id:e.id,n:n,s:armN(e.s,1,10,3),a:a,b:Math.max(a,armN(e.b,1,600,12)),u:e.u===" s"?" s":"",d:/^\d{1,3}(–\d{1,2})? (s|min)$/.test(e.d||"")?e.d:"90 s",no:armTx(e.no,300)};
      if(Array.isArray(e.m)){var m=e.m.filter(function(q){return typeof q==="string"&&/^[a-zA-Z]{2,4}$/.test(q);}).slice(0,3);if(m.length)r.m=m;}return r;}).filter(Boolean);
    if(ex.length)o[k]={t:armTx(x.t,30).trim(),ex:ex};});return o;}
function armSeries(x){return x.ex.reduce(function(a,e){return a+e.s;},0);}
/* minutos aproximados: por serie, 40 s de trabajo (o lo que dure) más su descanso; 5 min de calentamiento */
function armDesc(d){var m=/^(\d+)(?:–(\d+))? (s|min)$/.exec(d||"");if(!m)return 90;var v=m[2]?(+m[1]+ +m[2])/2:+m[1];return m[3]==="min"?v*60:v;}
function armMin(x){return Math.max(10,Math.min(240,5+Math.round(x.ex.reduce(function(a,e){return a+e.s*((e.u?e.b:40)+armDesc(e.d));},0)/60)));}
function armRUT(D,o){o=o||{};D=armSan(D);var K=Object.keys(D);if(!K.length)return null;
  function sal(e,s){var x=armX(e.id),r={id:e.id,n:e.n,sr:(s||e.s)+" × "+(e.a===e.b?e.a:e.a+"–"+e.b)+e.u,rest:e.d,note:e.no||"",img:x&&x.im?x.im.slice():[],fx:x&&x.fx||""};if(!x&&e.m)r.m=e.m.slice();return r;}
  var R={desde:o.desde||"",mia:1,dias:{},ocu:K.slice(0,4),sup:[],zonas:(o.zonas||[]).slice(),no:(o.no||[]).slice(),faltan:[],cortos:[]},pt={};
  K.forEach(function(k){var x=D[k];R.dias[k]={t:x.t||"Entreno",min:armMin(x),ex:x.ex.map(function(e){return sal(e);})};});
  /* semana de supervivencia: un básico de cada movimiento, 2 series (igual que el generador) */
  K.forEach(function(k){D[k].ex.forEach(function(e){var x=armX(e.id);if(x&&x.t==="b"&&!pt[x.pt]&&R.sup.length<6){pt[x.pt]=1;R.sup.push(sal(e,2));}});});
  return R;}
function armDe(R){var D={};if(!R||!R.dias)return D;Object.keys(R.dias).forEach(function(k){var x=R.dias[k];if(!x||!Array.isArray(x.ex))return;
    D[k]={t:x.t,ex:x.ex.filter(Boolean).map(function(e){var p=armSr(e.sr);return {id:e.id,n:e.n,s:p.s,a:p.a,b:p.b,u:p.u,d:e.rest,no:typeof GR_NOTAS!=="undefined"&&GR_NOTAS.indexOf(e.note)>=0?"":e.note,m:e.m};})};});return armSan(D);}
/* yoga: limpia lo guardado */
function armSanYo(M){if(!M||typeof M!=="object"||Array.isArray(M))return null;var o={},n=0;
  ["lun","mar","mie","jue","vie","sab","dom"].forEach(function(k){if(!Array.isArray(M[k]))return;var ya={};
    var L=M[k].slice(0,40).filter(function(x){if(!Array.isArray(x)||typeof x[0]!=="string"||!/^[a-z0-9-]{3,14}$/.test(x[0])||ya[x[0]])return false;ya[x[0]]=1;return true;})
      .map(function(x){return [x[0],armN(x[1],5,900,30),armN(x[2],1,5,1)];});if(L.length){o[k]=L;n++;}});
  return n?o:null;}
/* series por músculo a la semana: directas valen 1, de ayuda ½ (como el generador) */
function armVol(D){var V={};Object.keys(GR_MUS).forEach(function(g){V[g]=0;});
  Object.keys(D).forEach(function(k){D[k].ex.forEach(function(e){var x=armX(e.id),m=x?x.m:e.m||[],s=x?x.s:[];
    Object.keys(GR_MUS).forEach(function(g){var h=function(q){return GR_MUS[g].indexOf(q)>=0;};if(m.some(h))V[g]+=e.s;else if(s.some(h))V[g]+=e.s/2;});});});return V;}

/* ===== pegar una rutina (28 dic 2026, aprobado por Marcos: pasarle una rutina a otra persona sin tocar su cuenta, que va cifrada).
   Texto que se puede leer y escribir a mano; solo llena el editor, y nada se guarda hasta tocar Guardar:
     LUNES: Glúteo
     Nombre que se ve = Nombre en la biblioteca | 4x12 | nota | descanso        (sin "=", el nombre es el de la biblioteca)
     Nombre que se ve = Músculo | 4x10                                         (ejercicio propio; músculo = grupo de armGr)
   Un renglón que no se entiende detiene todo: mejor avisar cuál es que cargar una rutina incompleta. ===== */
function armNo(t){return String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();}
function armPega(tx){var D={},k=null,ya={},DK={lunes:"lun",martes:"mar",miercoles:"mie",jueves:"jue",viernes:"vie",sabado:"sab"},G=armGr(),L=String(tx||"").slice(0,20000).split(/\r?\n/),i;
  for(i=0;i<L.length;i++){var l=L[i].replace(/[*_\u200b-\u200f\u202a-\u202e\u2060\ufeff]/g,"").trim(),mal={D:null,mal:l.slice(0,80)};if(!l)continue;
    if(l.indexOf("|")<0){var h=l.split(":"),q=DK[armNo(h[0])];if(q){if(D[q])return mal;k=q;ya={};D[k]={t:armTx(h.slice(1).join(":"),30).trim(),ex:[]};continue;}if(!k)continue;return mal;}   /* lo de antes del primer día es saludo */
    var c=l.split("|").map(function(x){return x.trim();}),nb=c[0].replace(/^\d{1,2}[.)]\s+/,"").split("="),n=armTx(nb[0],90).trim(),b=armNo(nb.length>1?nb.slice(1).join("="):nb[0]),
      m=/^(\d{1,2})\s*[x×]\s*(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?(\s*s)?$/i.exec(c[1]||"");
    if(!k||!n||!m||c.length>4||D[k].ex.length>=15)return mal;
    var s=+m[1],a=+m[2],z=m[3]?+m[3]:a;if(s<1||s>10||a<1||z<a||z>600||c[3]&&!/^\d{1,3}(–\d{1,2})? (s|min)$/.test(c[3]))return mal;
    var x=EJX.filter(function(e){return e&&armNo(e.n)===b;})[0],g=x?null:Object.keys(G).filter(function(y){return armNo(y)===b;})[0];if(!x&&(!g||nb.length<2))return mal;
    var id=x?x.id:("mio-"+armNo(n).replace(/ /g,"-")).slice(0,48).replace(/-+$/,"");if(ya[id])return mal;ya[id]=1;
    var e={id:id,n:n,s:s,a:a,b:z,u:m[4]?" s":"",d:c[3]||(x&&x.t==="b"?"2–3 min":"90 s"),no:armTx(c[2]||"",300)};if(!x)e.m=G[g].slice(0,1);D[k].ex.push(e);}
  Object.keys(D).forEach(function(q){if(!D[q].ex.length)delete D[q];});D=armSan(D);return Object.keys(D).length?{D:D}:{D:null,mal:""};}
function armPegHTML(){return armTop('← Semana',"sem",'Pegar rutina')+'<div class="armh"><h2>Pega la rutina que te pasaron</h2><p class="bvsub">Copia el mensaje completo y pégalo aquí. Podrás revisarla antes de guardar.</p></div>'+
  '<textarea id="armpt" class="armpt" rows="10" maxlength="20000" autocapitalize="off" autocorrect="off" spellcheck="false" translate="no" aria-label="Rutina en texto">'+esc(ARM.peg||"")+'</textarea>'+
  '<p class="small bverr" id="armerr" role="alert"></p><p class="small bverr" id="armerl" translate="no"></p>'+
  (armCon().length?'<p class="small muted">Los días que vengan en el texto reemplazan a los tuyos. Los demás se quedan igual.</p>':'')+
  '<button type="button" class="btn pri armadd" data-arm="pegok">Ver la rutina</button>';}

/* ===== pantalla ===== */
var ARM=null,ARMQ={bar:"Barra",man:"Mancuernas",pol:"Polea",maq:"Máquina",ban:"Banco",dom:"Barra de dominadas",rack:"Rack",sin:"Sin equipo"};
var ARMDN={lun:"Lunes",mar:"Martes",mie:"Miércoles",jue:"Jueves",vie:"Viernes",sab:"Sábado",dom:"Domingo"},ARMD=["45 s","60 s","90 s","2 min","2–3 min","3 min","4 min","5 min"];
function armOn(){return PF.BV?!!(PF.BV.parq!==1&&PF.RUT&&GDR):typeof GD14!=="undefined";}
function armGr(){var o={};Object.keys(GR_MUS).forEach(function(g){o[g]=GR_MUS[g];});o["Antebrazo"]=["ant"];o["Trapecio"]=["trp"];o["Espalda baja"]=["lum"];o["Adentro del muslo"]=["adu"];return o;}
function armEl(){var d=$("arm");if(d)return d;d=document.createElement("div");d.id="arm";d.className="bv arm";d.hidden=true;d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label","Armar mi rutina");
  document.body.appendChild(d);d.addEventListener("click",armClic);d.addEventListener("change",armCambio);d.addEventListener("input",armEscribe);return d;}
/* o = {tipo:"gym"|"yog", D, zonas, eq:[equipo que tiene], sug:{…} para la sugerida, dia, fin:function(D)} */
function armAbrir(o){var y=o.tipo==="yog",K=y?DEP_DIAS:GK,D=JSON.parse(JSON.stringify(o.D||{}));
  ARM={tipo:o.tipo,K:K,D:D,ini:JSON.stringify(D),zonas:o.zonas||[],eq:o.eq||null,sug:o.sug||{},base:o.base||null,fin:o.fin,gen:!!o.gen,hora:o.hora||null,hs:{},ab:-1,foco:null,dia:o.dia&&K.indexOf(o.dia)>=0?o.dia:K[0],v:o.dia&&D[o.dia]?"dia":"sem",q:"",g:"",f:"",sel:[],y:0,sale:false,prop:null,bvon:document.documentElement.classList.contains("bvon")};
  var d=armEl();d.hidden=false;document.documentElement.classList.add("bvon");armPinta(true);}
function armCierra(){var A=ARM,d=armEl();ARM=null;d.hidden=true;d.innerHTML="";if(A&&!A.bvon)document.documentElement.classList.remove("bvon");}
function armPinta(arriba){var d=armEl(),y=arriba?0:d.scrollTop;d.innerHTML='<div class="bvbox">'+(ARM.v==="peg"?armPegHTML():ARM.v==="bib"?armBibHTML():ARM.v==="foco"?armFocoHTML():ARM.v==="dia"?armDiaHTML():armSemHTML())+'</div>';d.scrollTop=y;}
function armFoto(e){var y=ARM.tipo==="yog";if(y&&!IM_V)return '<span class="armim yo">'+yoSVG(YOX[e.id])+'</span>';
  var x=y?null:armX(e.id),s=y?mdFoto("yo-"+e.id,1):x?exImg({id:e.id,img:x.im},0):"";return '<span class="armim">'+(s?'<img src="'+s+'" alt="" loading="lazy">':'<b>'+esc(String(e.n||"?").charAt(0).toUpperCase())+'</b>')+'</span>';}
function armDiaTx(k){var x=ARM.D[k];if(!x||!x.ex.length)return "Día libre";
  if(ARM.tipo==="yog")return x.ex.length+" posturas · "+Math.max(1,Math.round(armYoSeg(x)/60))+" min";return x.ex.length+(x.ex.length===1?" ejercicio · ":" ejercicios · ")+armSeries(x)+" series · ≈"+armMin(x)+" min";}
function armYoSeg(x){return x.ex.reduce(function(a,e){return a+yoCosto({s:e.s,r:e.r,l:YOX[e.id].l});},0);}
/* por dónde empezar un día: grupos de GR_MUS que filtran la biblioteca */
var ARMFO=[["pt","Pecho y tríceps",["Pecho","Tríceps"]],["eb","Espalda y bíceps",["Espalda","Bíceps"]],["pi","Pierna",["Cuádriceps","Isquiotibiales","Glúteos","Pantorrilla"]],
  ["hb","Hombro y brazo",["Hombro lateral","Hombro posterior","Hombro frontal","Bíceps","Tríceps"]],["cc","Cuerpo completo",["Cuádriceps","Pecho","Espalda","Isquiotibiales","Hombro lateral","Abdomen"]],["yo","Elegir yo",null]];
function armFo(){return ARM.foco?ARMFO.filter(function(f){return f[0]===ARM.foco;})[0]:null;}
function armFoMus(f){var L=[];f[2].forEach(function(g){L=L.concat(GR_MUS[g]);});return L;}
function armCon(){var A=ARM;return A.K.filter(function(q){return A.D[q]&&A.D[q].ex.length;});}
function armTop(izq,k,t,g){return '<div class="bvtop armtop"><button type="button" class="lnk" data-arm="'+k+'">'+izq+'</button><b>'+t+'</b>'+(g?'<button type="button" class="btn pri sm" data-arm="guardar">Guardar</button>':'<span></span>')+'</div>';}
function armSale(){return (ARM.sale?'<p class="alert">Tienes cambios sin guardar. Toca «Salir sin guardar» para perderlos o «Guardar».</p>':'')+'<p class="small bverr" id="armerr" role="alert"></p>';}
/* tu semana */
function armSemHTML(){var A=ARM,y=A.tipo==="yog",con=armCon();
  var h=armTop(A.sale?'Salir sin guardar':'Cancelar',"cancelar",y?'Mi rutina de yoga':'Mi rutina',con.length>0)+armSale()+
    '<div class="armh"><h2>Tu semana</h2><p class="bvsub">'+(con.length?con.length+(con.length===1?' día de entreno. ':' días de entreno. ')+'Toca un día para cambiarlo.':'Toca un día y elige qué entrenas.')+'</p></div>'+
    '<div class="armsem">'+A.K.map(function(q){var x=A.D[q],n=x?x.ex.length:0;
      return '<button type="button" class="armdr'+(n?'':' lib')+'" data-armd="'+q+'"><span class="armdd">'+DEP_COR[q]+'</span><span class="armdx"><b>'+(n?esc(x.t||(y?'Yoga':'Entreno')):'Libre')+'</b>'+(n?'<small>'+n+(y?(n===1?' postura':' posturas'):(n===1?' ejercicio':' ejercicios'))+' · '+(y?Math.max(1,Math.round(armYoSeg(x)/60)):armMin(x))+' min</small>':'')+'</span>'+
        (n?'<span class="armfs" aria-hidden="true">'+x.ex.slice(0,3).map(armFoto).join("")+'</span>':'')+'<i class="armgo" aria-hidden="true">'+(n?'›':'+')+'</i></button>';}).join("")+'</div>';
  if(!con.length&&A.base)h+=bvSec("Empieza con la del plan",'<p class="bvhint">Regresa la rutina completa y le cambias lo que quieras.</p><button type="button" class="btn ghost" data-arm="base">Poner la rutina del plan</button>');
  else if(!con.length&&A.gen)h+='<button type="button" class="lnk armvac" data-crg="rut">Mejor que la app la genere</button>';
  else if(!con.length)h+=bvSec("O parte de una sugerida",'<div class="bvopts">'+(y?[15,30,45,60].map(function(m){return '<button type="button" class="chip" data-armsug="'+m+'">'+m+' min</button>';}):[2,3,4,5,6].map(function(n){return '<button type="button" class="chip" data-armsug="'+n+'">'+n+' días</button>';})).join("")+'</div>');
  if(con.length)h+='<button type="button" class="btn pri armadd" data-arm="guardar">Guardar mi rutina</button>'+(y?'':more("armvol","Series por músculo a la semana",armVolHTML()));
  if(!y)h+='<button type="button" class="lnk armvac" data-arm="peg">Pegar una rutina que te pasaron</button>';
  return h+(PF.BV?'<p class="small muted armav">'+CRAV.rut+'</p>':'');}
function armCopH(t){var A=ARM,k=A.dia,otros=armCon().filter(function(q){return q!==k;});
  return otros.length?'<p class="bvgh">'+t+'</p><div class="bvopts">'+otros.map(function(q){return '<button type="button" class="chip" data-armcop="'+q+'">'+DEP_COR[q]+(A.D[q].t?' · '+esc(A.D[q].t):'')+'</button>';}).join("")+'</div>':'';}
/* día vacío: qué vas a entrenar */
function armFocoHTML(){var k=ARM.dia;return armTop('← Semana',"sem",ARMDN[k])+'<div class="armh"><h2>¿Qué entrenas el '+ARMDN[k].toLowerCase()+'?</h2></div>'+
  '<div class="armfo">'+ARMFO.map(function(f){return '<button type="button" data-armfo="'+f[0]+'">'+(f[2]?fzMiniK(armFoMus(f)):'<span class="armfm" aria-hidden="true">✍️</span>')+'<b>'+f[1]+'</b></button>';}).join("")+'</div>'+armCopH("O copia otro día");}
function armDiaHTML(){var A=ARM,y=A.tipo==="yog",k=A.dia,x=A.D[k],L=x?x.ex:[];
  var h=armTop('← Semana',"sem",ARMDN[k],1)+armSale()+
    '<div class="armh"><h2>'+(y||!x||!x.t?ARMDN[k]:esc(x.t))+'</h2><p class="bvsub">'+armDiaTx(k)+'</p></div>';
  if(A.hora&&!y)h+='<label class="armhr"><span>¿A qué hora?</span><input type="time" data-armh="1" value="'+esc(A.hs[k]||A.hora(k))+'"></label>';
  h+='<div class="armls">'+L.map(function(e,i){return y?armYoCard(e,i,L.length):armGyCard(e,i,L.length);}).join("")+'</div>'+
    '<button type="button" class="btn ghost armadd" data-arm="bib">+ Agregar '+(y?'posturas':'ejercicios')+'</button>'+
    '<button type="button" class="btn pri armadd" data-arm="sem">Listo</button>'+
    more("armmas","Más opciones",(y?'':'<label class="bvf"><span>Nombre del día</span><input type="text" maxlength="30" data-armt="1" value="'+esc(x&&x.t||"")+'" placeholder="Ej.: Pierna"></label>')+
      armCopH("Copiar otro día aquí (reemplaza este)")+'<button type="button" class="lnk armvac" data-arm="vaciar">Dejar el '+ARMDN[k].toLowerCase()+' libre</button>');
  return h;}
/* un ejercicio: renglón con foto, nombre y lo que haces; al tocarlo se abre para cambiarlo */
function armGySub(e){return e.s+' × '+(e.a===e.b?e.a:e.a+'–'+e.b)+(e.u||' reps')+' · descanso '+e.d;}
function armYoT(s){return s>=60&&s%60===0?s/60+' min':s+' s';}
function armYoSub(e){return armYoT(e.s)+(YOX[e.id].l?' por lado':'')+(e.r>1?' · '+e.r+' vueltas':'');}
function armFila(e,i,n,nom,sub,body){var on=ARM.ab===i;
  return '<article class="bvsec armc'+(on?' on':'')+'" data-i="'+i+'"><div class="armcab">'+mdSobre(armFoto(e),e.id,nom,ARM.tipo==="yog")+
    '<button type="button" class="armtg" data-armab="'+i+'" aria-expanded="'+on+'"><b>'+esc(nom)+'</b><small>'+sub+'</small><i class="chv" aria-hidden="true"></i></button></div>'+
    (on?body+'<div class="armb"><button type="button" data-armmv="-1"'+(i?'':' disabled')+' aria-label="Subir '+esc(nom)+'">↑</button><button type="button" data-armmv="1"'+(i<n-1?'':' disabled')+' aria-label="Bajar '+esc(nom)+'">↓</button><button type="button" class="armq" data-armx="1" aria-label="Quitar '+esc(nom)+'">Quitar</button></div>':'')+'</article>';}
function armGyCard(e,i,n){var ds=ARMD.indexOf(e.d)<0?ARMD.concat([e.d]):ARMD;
  return armFila(e,i,n,e.n,armGySub(e),
    '<div class="armr"><div class="armf"><span>Series</span><div class="armst"><button type="button" data-armm="-1" aria-label="Quitar una serie">−</button><b>'+e.s+'</b><button type="button" data-armm="1" aria-label="Agregar una serie">+</button></div></div>'+
    '<div class="armf"><span>'+(e.u?'Segundos':'Reps')+'</span><div class="armab"><input type="number" inputmode="numeric" min="1" max="600" data-armv="a" value="'+e.a+'" aria-label="Mínimo"><i>a</i><input type="number" inputmode="numeric" min="1" max="600" data-armv="b" value="'+e.b+'" aria-label="Máximo"></div></div>'+
    '<label class="armf"><span>Descanso</span><select data-armv="d">'+ds.map(function(d){return '<option value="'+d+'"'+(d===e.d?' selected':'')+'>'+d+'</option>';}).join("")+'</select></label></div>'+
    '<input type="text" class="armno" maxlength="300" data-armv="no" value="'+esc(e.no||"")+'" placeholder="Nota (opcional)" aria-label="Nota de '+esc(e.n)+'">');}
function armYoCard(e,i,n){var p=YOX[e.id],S=[15,20,30,45,60,90,120,180,300,600];if(S.indexOf(e.s)<0)S=S.concat([e.s]).sort(function(a,b){return a-b;});
  return armFila(e,i,n,p.n,armYoSub(e),'<div class="armr dos"><label class="armf"><span>Tiempo'+(p.l?' por lado':'')+'</span><select data-armv="s">'+S.map(function(s){return '<option value="'+s+'"'+(s===e.s?' selected':'')+'>'+armYoT(s)+'</option>';}).join("")+'</select></label>'+
    '<div class="armf"><span>Vueltas</span><div class="armst"><button type="button" data-armm="-1" aria-label="Quitar una vuelta">−</button><b>'+e.r+'</b><button type="button" data-armm="1" aria-label="Agregar una vuelta">+</button></div></div></div>');}
/* mínimo por músculo: el mismo piso del generador (6 series; 4 en pantorrilla y abdomen). Solo informa, no obliga */
function armVolHTML(){var V=armVol(armSan(ARM.D)),K=Object.keys(V).filter(function(g){return g!=="Hombro frontal";}),baja=K.filter(function(g){return V[g]<(CHICOS[g]?4:6);});
  return '<ul class="armvol">'+K.map(function(g){var p=CHICOS[g]?4:6;return '<li><span>'+musGrTx(g)+'</span><i><b class="'+(V[g]>=p?'ok':'')+'" style="width:'+Math.min(100,Math.round(V[g]/(CHICOS[g]?8:12)*100))+'%"></b></i><em>'+String(V[g]).replace(".5","½").replace(/^0½/,"½")+'</em></li>';}).join("")+'</ul>'+
    '<p class="small muted">'+(baja.length?'Con pocas series: '+baja.map(function(g){return musGrTx(g).toLowerCase();}).join(", ")+'. Es tu decisión; para crecer se recomiendan al menos 6 por semana (4 en pantorrilla y abdomen).':'Todos los músculos llegan al mínimo recomendado para crecer.')+' Si un ejercicio solo ayuda a un músculo, le cuenta media serie.</p>';}
/* ===== biblioteca ===== */
function armLista(){var A=ARM,q=swNorm(A.q).trim();
  if(A.tipo==="yog")return YOP.filter(function(p){return (!A.g||q||p.b===A.g)&&(!q||swNorm(LB(p.n)).indexOf(q)>=0);});
  var f=armFo(),fo=A.g==="*"&&f&&f[2]&&!q,M=fo?armFoMus(f):A.g&&A.g!=="*"&&!q?armGr()[A.g]:null;   /* al buscar por nombre se busca en todos los músculos */
  var L=EJX.filter(function(x){return (!M||x.m.some(function(m){return M.indexOf(m)>=0;}))&&(!A.f||(A.f==="mio"?ejPuede(x,A.eq):A.f==="sin"?!x.eq.length:x.eq.indexOf(A.f)>=0))&&(!q||q.split(/\s+/).every(function(w){return swNorm(LB(x.n)).indexOf(w)>=0;}));});
  if(!fo)return L;
  /* con lo que vas a entrenar: unos cuantos de cada músculo, primero los que mueven más; los demás, en «Ver más» */
  var N=f[2].length>4?3:5,ya={},R=[];
  f[2].forEach(function(g){var G=L.filter(function(x){return !ya[x.id]&&x.m.some(function(m){return GR_MUS[g].indexOf(m)>=0;});}),b=G.filter(function(x){return x.t==="b";}).concat(G.filter(function(x){return x.t!=="b";})).slice(0,N);
    b.forEach(function(x,i){ya[x.id]=1;x=Object.create(x);if(!i)x._g=g;if(i===b.length-1&&G.length>N)x._mas=g;R.push(x);});});
  return R;}
function armBibHTML(){var A=ARM,y=A.tipo==="yog",G=y?Object.keys(YOBN).map(function(b){return [b,YOBN[b]];}):Object.keys(armGr()).map(function(g){return [g,musGrTx(g)];}),n=A.sel.length,fo=armFo();
  return '<div class="bvtop armtop bib"><button type="button" class="lnk" data-arm="volver">← '+DEP_COR[A.dia]+'</button><b>'+(y?'Posturas':'Ejercicios')+'</b><span></span>'+
      '<input type="search" class="swq" id="armq" placeholder="Buscar" aria-label="Buscar" value="'+esc(A.q)+'">'+
      '<div class="chips">'+(fo&&fo[2]?'<button type="button" class="chip" data-armg="*" aria-pressed="'+(A.g==="*")+'">'+fo[1]+'</button>':'')+'<button type="button" class="chip" data-armg="" aria-pressed="'+!A.g+'">Todos</button>'+G.map(function(g){return '<button type="button" class="chip" data-armg="'+g[0]+'" aria-pressed="'+(A.g===g[0])+'">'+g[1]+'</button>';}).join("")+'</div>'+
      (y?'':'<select class="armeq" data-armeq="1" aria-label="Equipo"><option value="">Cualquier equipo</option>'+(A.eq?'<option value="mio"'+(A.f==="mio"?' selected':'')+'>Lo que tengo en casa</option>':'')+Object.keys(ARMQ).map(function(k){return '<option value="'+k+'"'+(A.f===k?' selected':'')+'>'+ARMQ[k]+'</option>';}).join("")+'</select>')+'</div>'+
    (A.g==="*"&&!A.q?'<p class="bvsub">Toca los que quieras hacer.</p>':'')+'<div class="arml" id="arml">'+armListaHTML()+'</div>'+
    '<div class="bvft armft"><div class="bvb"><button type="button" class="btn pri" data-arm="agregar"'+(n?'':' disabled')+'>'+(n?'Agregar '+n:'Toca los que quieras')+'</button></div></div>';}
function armListaHTML(){var A=ARM,y=A.tipo==="yog",L=armLista(),ya={};(A.D[A.dia]?A.D[A.dia].ex:[]).forEach(function(e){var x=y?null:armX(e.id);ya[x?x.id:e.id]=1;});
  var h=L.map(function(x){var on=A.sel.indexOf(x.id),z=x.z.filter(function(q){return A.zonas.indexOf(q)>=0;}),
      sub=y?YOBN[x.b]+(x.nv?' · '+["","con algo de práctica","con práctica"][x.nv]:''):musNoms(x.m)+' · '+(x.eq.length?x.eq.map(function(q){return ARMQ[q].toLowerCase();}).join(", "):'sin equipo');
    return (x._g?'<h3 class="armgh">'+musGrTx(x._g)+'</h3>':'')+mdSobre('<button type="button" class="armo" data-armo="'+x.id+'" aria-pressed="'+(on>=0)+'"'+(ya[x.id]?' disabled':'')+'>'+armFoto(x)+'<span><b>'+esc(x.n)+'</b><small>'+esc(sub)+'</small>'+(ya[x.id]?'<small class="armya">Ya está en este día</small>':'')+(z.length?'<small class="armz">Carga tu '+z.map(function(q){return EJZN[q];}).join(" y ")+'</small>':'')+'</span><i class="armck">'+(on>=0?on+1:'')+'</i></button>',x.id,x.n,y)+(x._mas?'<button type="button" class="lnk armvac" data-armg="'+x._mas+'">Ver más de '+musGrTx(x._mas).toLowerCase()+'</button>':'');}).join("")||'<p class="small muted">No encontré nada con eso.</p>';
  if(y)return h;
  if(!A.prop)return h+'<button type="button" class="btn ghost" data-arm="propio">¿No está? Crea tu ejercicio</button>';
  return h+bvSec("Tu ejercicio",'<label class="bvf"><span>Nombre</span><input type="text" id="armpn" maxlength="60" value="'+esc(A.prop.n)+'"></label><label class="bvf"><span>Músculo que más trabaja</span><select id="armpm">'+Object.keys(armGr()).map(function(g){return '<option value="'+g+'"'+(g===A.prop.g?' selected':'')+'>'+musGrTx(g)+'</option>';}).join("")+'</select></label><p class="small bverr" id="armperr" role="alert"></p><button type="button" class="btn ghost" data-arm="crear">Crear y agregar a '+ARMDN[A.dia].toLowerCase()+'</button>');}
/* ===== toques ===== */
function armDia(){var A=ARM;if(!A.D[A.dia])A.D[A.dia]={t:"",ex:[]};return A.D[A.dia];}
/* nombre del día: lo que eligió entrenar, si no le puso otro */
function armNom(){var x=ARM.D[ARM.dia],f=armFo();if(x&&!x.t&&f&&f[2]&&x.ex.length)x.t=f[1];}
function armBib(g){var A=ARM;A.v="bib";A.sel=[];A.prop=null;A.g=g;A.q="";armPinta(true);}
function armLimpia(){var A=ARM,x=A.D[A.dia];if(x&&!x.ex.length)delete A.D[A.dia];}
function armSug(v){var A=ARM,s=A.sug;
  if(A.tipo==="yog"){var ds=s.d&&s.d.length?s.d:[A.dia];ds.forEach(function(k,i){A.D[k]={ex:genYoga({min:v,nv:s.nv||0,fo:"eq",z:A.zonas,no:[],dia:i}).it.map(function(x){return {id:x.id,s:x.s,r:x.r};})};});A.v="sem";return;}
  var R=genRutina({dias:v,min:s.min||60,nivel:s.nivel||0,lugar:s.lugar||"gym",extra:s.extra||[],zonas:A.zonas,no:[],desde:"",semilla:Math.floor(Math.random()*1e6)});
  A.D=armDe(R);}
function armClic(ev){var t=ev.target,b,A=ARM;if(!A)return;var c=t.closest("[data-i]"),i=c?+c.dataset.i:-1,x=A.D[A.dia];
  if((b=t.closest("[data-armd]"))){A.dia=b.dataset.armd;A.ab=-1;A.foco=null;if(A.D[A.dia]){A.v="dia";armPinta(true);}else if(A.tipo==="yog")armBib("");else{A.v="foco";armPinta(true);}return;}
  if((b=t.closest("[data-armfo]"))){A.foco=b.dataset.armfo;armBib(armFo()[2]?"*":"");return;}
  if((b=t.closest("[data-armab]"))){A.ab=A.ab===i?-1:i;armPinta();return;}
  if((b=t.closest("[data-armsug]"))){armSug(+b.dataset.armsug);armPinta(true);return;}
  if((b=t.closest("[data-armcop]"))){A.D[A.dia]=JSON.parse(JSON.stringify(A.D[b.dataset.armcop]));A.v="dia";A.ab=-1;armPinta(true);return;}
  if((b=t.closest("[data-armm]"))&&x){var e=x.ex[i],f=A.tipo==="yog"?"r":"s";e[f]=armN(e[f]+ +b.dataset.armm,1,f==="r"?5:10,1);armPinta();return;}
  if((b=t.closest("[data-armmv]"))&&x){var j=i+ +b.dataset.armmv;if(j<0||j>=x.ex.length)return;var q=x.ex[i];x.ex[i]=x.ex[j];x.ex[j]=q;A.ab=j;armPinta();return;}
  if(t.closest("[data-armx]")&&x){x.ex.splice(i,1);A.ab=-1;armLimpia();if(!A.D[A.dia])A.v="sem";armPinta(!A.D[A.dia]);return;}
  if((b=t.closest("[data-armg]"))){A.g=b.dataset.armg;var sx=b.parentNode.scrollLeft;armPinta(true);var ch=armEl().querySelector(".chips"),on=ch&&ch.querySelector('[aria-pressed="true"]');if(ch)ch.scrollLeft=t.closest(".chips")?sx:on.offsetLeft-20;return;}
  if((b=t.closest("[data-armo]"))){var id=b.dataset.armo,p=A.sel.indexOf(id),tope=(A.tipo==="yog"?40:15)-(x?x.ex.length:0);if(p>=0)A.sel.splice(p,1);else if(A.sel.length<tope)A.sel.push(id);else toast("Un día lleva máximo "+(A.tipo==="yog"?"40 posturas.":"15 ejercicios."));
    $("arml").innerHTML=armListaHTML();var g=armEl().querySelector('[data-arm="agregar"]');g.disabled=!A.sel.length;g.textContent=A.sel.length?"Agregar "+A.sel.length:"Toca los que quieras";return;}
  if(!(b=t.closest("[data-arm]")))return;var a=b.dataset.arm;
  if(a==="cancelar"){if(A.sale||JSON.stringify(A.D)===A.ini&&!Object.keys(A.hs).length){armCierra();return;}A.sale=true;armPinta(true);return;}
  if(a==="guardar"){var D=A.D;if(!Object.keys(D).length){$("armerr").textContent="Agrega al menos "+(A.tipo==="yog"?"una postura.":"un ejercicio.");return;}var fin=A.fin,hs=A.hs;armCierra();fin(D,hs);return;}
  if(a==="bib"){armBib(A.foco&&armFo()[2]?"*":"");return;}
  if(a==="volver"){A.v=x?"dia":A.tipo==="yog"?"sem":"foco";armPinta(true);return;}
  if(a==="peg"){A.v="peg";armPinta(true);return;}
  if(a==="pegok"){var pg=armPega($("armpt").value);if(!pg.D){$("armerr").textContent=pg.mal?"No entendí este renglón. Revísalo o pide que te manden la rutina otra vez:":"Aquí no hay una rutina. Copia el mensaje completo.";$("armerl").textContent=pg.mal;return;}
    Object.keys(pg.D).forEach(function(q){A.D[q]=pg.D[q];});A.peg="";A.sale=false;A.v="sem";armPinta(true);toast("Revísala y toca Guardar");return;}
  if(a==="sem"){A.v="sem";armPinta(true);return;}
  if(a==="vaciar"){delete A.D[A.dia];A.v="sem";armPinta(true);return;}
  if(a==="base"){A.D=JSON.parse(JSON.stringify(A.base));armPinta(true);return;}
  if(a==="propio"){A.prop={n:A.q.trim(),g:A.g==="*"?armFo()[2][0]:A.g||"Pecho"};$("arml").innerHTML=armListaHTML();$("armpn").focus();return;}
  if(a==="crear"){var n=armTx($("armpn").value,60).trim();if(n.length<3){$("armperr").textContent="Escribe el nombre.";return;}if(x&&x.ex.length>=15){$("armperr").textContent="Un día lleva máximo 15 ejercicios.";return;}
    var id2=("mio-"+slug(n)).slice(0,48).replace(/-+$/,"");if(x&&x.ex.some(function(e){return e.id===id2;})){$("armperr").textContent="Ese ya está en este día.";return;}
    armDia().ex.push({id:id2,n:n,s:3,a:8,b:12,u:"",d:"90 s",no:"",m:armGr()[$("armpm").value].slice(0,1)});armNom();A.v="dia";A.q="";armPinta(true);return;}
  if(a==="agregar"){var L=armDia();A.sel.forEach(function(id){if(A.tipo==="yog"){var p=YOX[id];L.ex.push({id:id,s:id==="savasana"?180:yoSeg(p,A.sug.nv||0),r:1});}else L.ex.push(A.base?armBaseNuevo(armX(id)):armNuevo(armX(id)));});A.sel=[];A.q="";A.v="dia";A.ab=-1;armNom();armPinta(true);}}
function armCambio(ev){var t=ev.target,A=ARM;if(!A)return;
  if(t.dataset.armeq){A.f=t.value;armPinta(true);return;}
  if(t.dataset.armh){if(/^\d\d:\d\d$/.test(t.value))A.hs[A.dia]=t.value;return;}   /* no se repinta: en iPhone cerraría la rueda */
  var c=t.closest("[data-i]"),x=A.D[A.dia];if(!c||!x||!t.dataset.armv)return;var e=x.ex[+c.dataset.i],f=t.dataset.armv;if(!e)return;
  if(f==="d")e.d=t.value;else if(f==="no")e.no=armTx(t.value,300);else if(f==="s")e.s=armN(t.value,5,900,30);
  else{e[f]=armN(t.value,1,600,e[f]);if(e.b<e.a){if(f==="a")e.b=e.a;else e.a=e.b;}c.querySelector('[data-armv="a"]').value=e.a;c.querySelector('[data-armv="b"]').value=e.b;}
  var s=armEl().querySelector(".armh .bvsub"),z=c.querySelector(".armtg small");if(s)s.textContent=armDiaTx(A.dia);if(z)z.textContent=A.tipo==="yog"?armYoSub(e):armGySub(e);}
function armEscribe(ev){var t=ev.target,A=ARM;if(!A)return;if(t.id==="armpt")A.peg=t.value;if(t.id==="armq"){A.q=t.value.slice(0,40);$("arml").innerHTML=armListaHTML();}
  if(t.dataset.armt&&A.D[A.dia])A.D[A.dia].t=armTx(t.value,30);}
/* ===== desde Entreno ===== */
function armYoDe(M){var D={};M=armSanYo(M)||{};Object.keys(M).forEach(function(k){var L=M[k].filter(function(x){return !!YOX[x[0]];});if(L.length)D[k]={ex:L.map(function(x){return {id:x[0],s:x[1],r:x[2]};})};});return D;}
function armYoA(D){var M={};Object.keys(D).forEach(function(k){M[k]=D[k].ex.map(function(e){return [e.id,e.s,e.r];});});return armSanYo(M);}
function armResp(){var r=PF.BV&&PF.BV.r&&typeof PF.BV.r==="object"?PF.BV.r:{};return {min:r.min,nivel:r.nivel,lugar:r.lugar,extra:Array.isArray(r.extra)?r.extra:[]};}
/* editar la rutina de gym: la versión de antes pasa a RUTH y la nueva vale desde hoy (los días pasados conservan la suya) */
/* sin bienvenida (rutina de Marcos, pedido del 22 dic 2026: "deben de poder ser modificables"): se abre con lo que hoy toca cada día (con los
   cambios "siempre", sin los de "solo hoy") y se guarda en PF.RUT con base:1. La nota y el descanso que no se tocaron no se guardan: los
   hereda rutHereda() en app.js. Los cambios "siempre" quedan dentro de la rutina nueva y se cierran hoy. */
function armGD(G){var R={dias:{}};GK.forEach(function(k){if(G[k])R.dias[k]={t:G[k].t,ex:G[k].ex.map(function(e){var x=e._sw==="hoy"?(function(b){var f=swFijoEn((sget("cfg")||{}).sw,exId(b),iso(TODAY));return f&&swMake(b,f)||b;})(e._base):e._sw?e:e._base||e;
    return {id:exId(x),n:x.n,sr:x.sr,rest:armRest(x.rest),note:x.note,m:x.m};})};});return armDe(R);}
function armRest(r){var m=/^\d{1,3}(–\d{1,2})? (s|min)/.exec(r||"");return m?m[0]:"90 s";}
function armBaseNuevo(x){var r=armNuevo(x),s=swRutEx(swHid(x));r.id=swHid(x);if(s){r.n=s.n;r.d=armRest(s.rest);r.no=armTx(s.note,300);}return r;}
function armEditaBase(){applyAlt(TODAY);var D0=armGD(GDat(TODAY)),M0=GMat(TODAY),zo=PF.LEGK&&Object.keys(PF.LEGK).length?["rod"]:[];
  var plan={dias:{}};GK.forEach(function(k){if(GD14[k])plan.dias[k]={t:GD14[k].t,ex:GD14[k].ex.map(function(e){var x=e._base||e;return {id:exId(x),n:x.n,sr:x.sr,rest:armRest(x.rest),note:x.note};})};});
  renderEntreno();
  armAbrir({tipo:"gym",D:D0,zonas:zo,base:armDe(plan),dia:typeof wsel==="string"?wsel:null,fin:function(D){
    var hoy=iso(TODAY),R=armRUT(D,{desde:hoy,zonas:zo});if(!R)return;R.base=1;
    Object.keys(R.dias).forEach(function(k){if(D0[k]&&JSON.stringify(armSan(D)[k])===JSON.stringify(D0[k])&&M0[k])R.dias[k].min=M0[k];
      R.dias[k].ex.forEach(function(e){var b=rutBase(k,e.id);if(!b)return;if(e.note===armTx(b.note,300))delete e.note;if(e.rest===armRest(b.rest))delete e.rest;});});
    var oc=["lun","mar","mie","vie"].filter(function(k){return R.dias[k];});if(oc.length===4)R.ocu=oc;
    var old=sget("perfil"),p=old&&old.p?JSON.parse(JSON.stringify(old.p)):{};
    if(p.RUT&&p.RUT.desde&&p.RUT.desde<hoy)p.RUTH=(Array.isArray(p.RUTH)?p.RUTH:[]).filter(function(y){return y&&y.desde&&y.desde<p.RUT.desde;}).concat([p.RUT]).slice(-12);
    p.RUT=R;
    var C=JSON.parse(JSON.stringify(sget("cfg")||{}));if(C.sw){Object.keys(C.sw).forEach(function(id){C.sw=swQuita(C.sw,id,hoy);});if(!Object.keys(C.sw).length)delete C.sw;sput("cfg",C);}
    sput("perfil",{p:p});toast("Rutina guardada");setTimeout(function(){location.reload();},500);}});}
function armEditaGym(){var B=PF.BV;if(!B){armEditaBase();return;}if(B.parq===1)return;var r=armResp(),ob=B.r&&typeof B.r==="object"?B.r:{},base=PF.RUT?armDe(PF.RUT):armSan(ob.rutM);
  armAbrir({tipo:"gym",D:base,zonas:PF.RUT?cjZonas():Array.isArray(ob.zonas)?ob.zonas:[],eq:r.lugar==="casa"?EJEQ.casa.concat(r.extra):null,sug:r,dia:typeof wsel==="string"?wsel:null,gen:true,hora:function(k){return horPad(gymT(TODAY,k))||"18:00";},fin:function(D,hs){
    var old=sget("perfil"),p=old&&old.p?JSON.parse(JSON.stringify(old.p)):null;if(!p||!p.BV)return;
    var hoy=iso(TODAY),R=armRUT(D,{desde:p.RUT?hoy:iso(mondayOf(TODAY)),zonas:p.RUT?p.RUT.zonas:ob.zonas,no:p.RUT?p.RUT.no:ob.no});if(!R)return;
    if(p.RUT&&p.RUT.desde&&p.RUT.desde<hoy)p.RUTH=(Array.isArray(p.RUTH)?p.RUTH:[]).filter(function(y){return y&&y.desde&&y.desde<p.RUT.desde;}).concat([p.RUT]).slice(-12);
    else if(p.RUT&&p.RUT.desde)R.desde=p.RUT.desde;
    var pri=!p.RUT;p.RUT=R;p.BV.ng=0;if(p.BV.r&&typeof p.BV.r==="object"){p.BV.r.modo="mia";p.BV.r.gym=true;delete p.BV.r.rutM;}
    Object.keys(hs||{}).forEach(function(k){   /* la hora de cada día: en su horario si lo puso; si no, en las horas del plan */
      if(p.HORU&&p.HORU.m){p.HORU.m[k]=p.HORU.m[k]||{};p.HORU.m[k].gym=hs[k];}
      else{if(!p.GYMT){p.GYMT={};GK.forEach(function(q){p.GYMT[q]=GYMT[q]||"18:00";});}p.GYMT[k]=hs[k];}});
    if(pri)ardAjusta(p);   /* primera rutina: la dieta ya cuenta estos días */
    sput("perfil",{p:p});toast("Rutina guardada");setTimeout(function(){location.reload();},500);}});}
function armEditaYoga(){var c=yoCfg();if(c.emb||(PF.BV&&PF.BV.parq===1))return;
  /* si venía de la app, se abre con lo que ya tenía para cambiarlo */
  var D=c.mia?armYoDe(c.mia):{};if(!c.mia)c.d.forEach(function(k,i){D[k]={ex:genYoga({min:c.min,nv:c.nv,fo:c.fo,z:c.z,no:c.no,dia:i}).it.map(function(x){return {id:x.id,s:x.s,r:x.r};})};});
  armAbrir({tipo:"yog",D:D,zonas:c.z,sug:{nv:c.nv,d:c.d},dia:KEYS[yoDia().getDay()],fin:function(D){yoPara();yoSet(function(p){armPonYo(p,D);});toast("Rutina guardada");
    if(c.arm){var o=sget("perfil"),p=o&&o.p?JSON.parse(JSON.stringify(o.p)):null;if(p&&p.BV&&ardAjusta(p)){sput("perfil",{p:p});setTimeout(function(){location.reload();},500);return;}}
    renderEntreno();}});}
/* deja en el plan de yoga la rutina propia, sus días y el tiempo del día más largo */
function armPonYo(p,D){var M=armYoA(D);if(!M)return;p.mia=M;delete p.arm;p.d=Object.keys(M);p.min=Math.max(10,Math.min(300,Math.round(Math.max.apply(null,p.d.map(function(k){return armYoSeg(D[k]);}))/60)));}
function armBtnHTML(){return armOn()?'<button type="button" class="btn ghost armed" data-armar="gym">Editar mi rutina</button>'+crOtra("rut"):'';}
if(typeof document!=="undefined")document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-armar]");if(!b)return;if(b.dataset.armar==="yog")armEditaYoga();else armEditaGym();});
if(typeof module!=="undefined")module.exports={armSan:armSan,armSr:armSr,armMin:armMin,armRUT:armRUT,armDe:armDe,armSanYo:armSanYo,armNuevo:armNuevo,armPega:armPega};
