/* ===== cámara de técnica: pantalla. Vive en su propia página (camara/) para no pesarle a la app: no se descarga nada
   hasta tocar "Abrir cámara". El programa de visión (MediaPipe Pose 0.10.35, Apache-2.0) y su modelo están en camara/ia/ del repo.
   Privacidad: el video nunca se graba ni sale; la CSP de esta página solo deja hablar con este mismo sitio. Se fijó la 0.10.35
   porque desde la 1.0 la librería manda estadísticas de uso a Google. En localStorage solo queda el ejercicio, cuántas contó y cuántas hiciste.
   El ejercicio llega en la dirección (camara/#curl-barra). NOM = {id: nombre} de los que se pueden medir; lo pone build.py. */
var IA="./ia/0.10.35/",LOG="pvmcam:log",$=function(i){return document.getElementById(i);};
var S={lm:null,cam:null,cara:"user",on:false,Q:null,n:0,t:-1,ini:0,vista:0,lock:null,seg:0,cq:0},EJ="",MV=null;
function lee(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function pon(k,v){try{localStorage.setItem(k,v);}catch(e){}}
function log(){try{return camSan(JSON.parse(lee(LOG)||"[]"));}catch(e){return [];}}
/* igual que la app: solo en iPhone, para que no se acerque solo al tocar un campo */
if(/iP(hone|ad|od)/.test(navigator.userAgent))document.querySelector("meta[name=viewport]").content+=",maximum-scale=1";
try{var th=lee("pvm:theme");if(th==="light"||th==="dark")document.documentElement.setAttribute("data-theme",th);}catch(e){}
function vozOn(){return typeof speechSynthesis!=="undefined"&&lee("pvmui:voz")!=="0";}
function di(t){if(!vozOn())return;try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t);u.lang="es-MX";u.rate=1.1;speechSynthesis.speak(u);}catch(e){}}
function est(t){if($("est").textContent!==t)$("est").textContent=t;}
function ve(k){["ini","cam","res"].forEach(function(x){$(x).hidden=x!==k;});window.scrollTo(0,0);}
function vozTx(){$("voz").textContent=vozOn()?"Voz: sí":"Voz: no";$("voz").hidden=typeof speechSynthesis==="undefined";}
/* ----- ejercicio ----- */
/* avisos de técnica: v = lo que dice al momento, r = resumen, x = qué hacer */
var TQ={tr:{v:"Torso quieto",r:"Tu torso se balanceó"},inc:{v:"Más derecho",r:"Te inclinaste más que en tus otras reps"}};
function liga(u,t){return '<a href="'+u+'" target="_blank" rel="noopener">'+t+'</a>';}
/* por qué se avisa: solo lo que dice el estudio */
function porQue(k){
  if(k==="inc")return 'Entre más se inclina el torso, más trabajan la espalda baja y la cadera ('+liga("https://pmc.ncbi.nlm.nih.gov/articles/PMC10987311/","Straub y Powers 2024")+'). Con el cansancio es común inclinarse más: pasó en 25 personas que hicieron 55 sentadillas con barra ('+liga("https://scholarworks.merrimack.edu/health_facpubs/41","Hooper 2014")+').';
  if(MV.g==="dominada")return 'Al columpiarse, la espalda trabajó cerca de 6 % menos y el bíceps cerca de 14 % menos que en la dominada estricta ('+liga("https://digitalcommons.wku.edu/ijesab/vol8/iss5/61","Dinunzio 2017")+', resumen de congreso).';
  return 'Balancearte no arruina la serie: en 8 semanas, el brazo que hizo curl y tríceps con impulso creció parecido al estricto. Pero movió cerca del doble de carga total para lograrlo ('+liga("https://pmc.ncbi.nlm.nih.gov/articles/PMC11970409/","Augustin 2025")+'). Por eso, compara tu peso solo con días en que lo hiciste igual.';}
function revisa(){var q=MV.q;return !q?"":q.inc?"que no te inclines más que en tus otras reps":MV.g==="dominada"?"que no te columpies":"que no balancees el torso";}
function lista(l){return l.length>1?l.slice(0,-1).join(", ")+" y "+l[l.length-1]:String(l[0]);}
function avisosHTML(A){if(!MV.q||A.n<3)return "";var h='<section class="caja"><h2>Tu técnica</h2>';
  if(A.fre)return h+'<p>No la pude revisar: estabas de frente. Pon el celular '+MV.d+'.</p></section>';
  if(!A.L.length)return h+'<p>'+(A.ok?'No vi errores en lo que reviso aquí: '+revisa()+'.':'No la pude revisar: no te vi completo.')+'</p></section>';
  A.L.forEach(function(a){h+='<p><b>'+TQ[a.k].r+' en '+(a.i.length===1?'la rep ':a.i.length+' de '+A.n+' reps: ')+lista(a.i)+'.</b></p><p class="nota">'+porQue(a.k)+'</p>';});
  return h+'</section>';}
function elige(id){if(!NOM[id]||!camMov(id))id="curl-barra";EJ=id;MV=camMov(id);$("ej").value=id;$("tit").textContent=NOM[id];
  $("p1").textContent="Ponlo "+MV.d+(MV.uni?" del lado que trabaja":"")+", parado y a unos 2 metros. Que no se mueva.";$("p2").textContent="Tiene que ver "+MV.ve+". Que nadie más salga en la imagen.";
  var p=CAM_PR[MV.g];$("prob").textContent=p?"Probado con "+p[0]+" series en video de este tipo de movimiento: contó exacto en "+p[1]+" de cada 100, y en "+p[2]+" de cada 100 se equivocó por 1 rep como mucho.":"Este movimiento no se ha probado con videos de personas, solo con nuestro modelo 3D. Puede contar mal: anota cuántas hiciste para saberlo.";
  var rv=revisa();$("rev").textContent=rv?"También revisa "+rv+". Te avisa en voz alta y al final. Puede equivocarse.":"En este ejercicio solo cuenta y compara tus reps; no revisa la técnica.";
  $("prob").classList.toggle("mal",!p);$("conf").innerHTML=confHTML();}
function mios(){return log().filter(function(x){var m=camMov(x.e||"curl-barra");return m&&m.g===MV.g;});}
function confHTML(){var c=camConf(mios()),tot=log().length;
  var cp=tot?'<div class="fila"><button type="button" class="btn sec" data-a="copia">Copiar resultados</button></div>':'';
  if(!c.n)return '<h2>¿Contigo es confiable?</h2><p class="sub">Todavía no se sabe. Al terminar cada serie anota cuántas hiciste de verdad; con '+CAM_META+' series de este tipo de movimiento ya se puede decir.</p>'+cp;
  return '<h2>¿Contigo es confiable?</h2><p>En este tipo de movimiento contó exacto en <b>'+c.ex+' de '+c.n+'</b> '+(c.n===1?'serie':'series')+'. '+(c.peor?'Su peor error: '+c.peor+(c.peor===1?' rep.':' reps.'):'Sin errores.')+'</p>'+
    '<p class="sub">'+(c.pasa==null?'Faltan '+(CAM_META-c.n)+' para decidir.':c.pasa?'Pasó la prueba: 8 de cada 10 exactas y ningún error mayor de 1 rep.':'No pasó la prueba: necesita 8 de cada 10 exactas y ningún error mayor de 1 rep.')+'</p>'+cp;}
function ini(m){ve("ini");$("conf").innerHTML=confHTML();if(m){$("aviso").textContent=m;$("aviso").classList.add("mal");}}
/* ----- cámara ----- */
function para(){S.on=false;S.vista++;if(S.cam){S.cam.getTracks().forEach(function(t){t.stop();});S.cam=null;}$("v").srcObject=null;if(S.lock){S.lock.release().catch(function(){});S.lock=null;}}
function despierta(){try{if(navigator.wakeLock&&!S.lock&&S.on)navigator.wakeLock.request("screen").then(function(l){if(!S.on){l.release();return;}S.lock=l;l.addEventListener("release",function(){S.lock=null;});},function(){});}catch(e){}}
function prende(){var n=++S.vista;if(S.cam)S.cam.getTracks().forEach(function(t){t.stop();});S.cam=null;
  return navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:S.cara,width:{ideal:640},height:{ideal:480},frameRate:{ideal:30}}}).then(function(m){
    if(n!==S.vista){m.getTracks().forEach(function(t){t.stop();});return false;}
    S.cam=m;$("v").srcObject=m;$("marco").classList.toggle("esp",S.cara==="user");return $("v").play().then(function(){return true;});});}
function limpia(){S.Q=camSerie(MV);S.n=0;S.ini=0;S.avK="";$("est").classList.remove("av");$("num").textContent="";}
/* ----- visión: tarjeta gráfica y, si no se puede, procesador ----- */
function crea(L,d){return L.PoseLandmarker.createFromOptions({wasmLoaderPath:IA+"vision_wasm_internal.js",wasmBinaryPath:IA+"vision_wasm_internal.wasm"},
  {baseOptions:{modelAssetPath:IA+"pose_full.task",delegate:d},runningMode:"VIDEO",numPoses:1});}
function carga(d){if(S.lm&&!d)return Promise.resolve();
  return import("./ia/0.10.35/vision_bundle.mjs").then(function(L){if(d)return crea(L,d);return crea(L,"GPU").catch(function(){return crea(L,"CPU");});}).then(function(l){if(S.lm)try{S.lm.close();}catch(e){}S.lm=l;S.cpu=d==="CPU";S.err=0;});}
function abre(){
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){ini("Este navegador no deja usar la cámara.");return;}
  $("aviso").classList.remove("mal");di(" ");ve("cam");vozTx();limpia();S.on=true;est("Abriendo la cámara…");despierta();
  prende().then(function(ok){if(!ok)return;var v=S.vista;est("Preparando…");
    return carga().then(function(){if(S.on&&S.cam)cuadro();},function(){if(!S.on)return;para();ini("No se pudo bajar la parte que analiza el video. Revisa tu internet e intenta otra vez.");});
  }).catch(function(e){para();ini(e&&e.name==="NotAllowedError"?"Falta el permiso de la cámara. En el iPhone: Ajustes › Apps › Safari › Cámara › Permitir.":"No se pudo abrir la cámara. Cierra otras apps que la usen e intenta otra vez.");});}
function cuadro(){if(!S.on)return;var v=$("v");
  if(v.readyState>=2&&v.videoWidth&&v.currentTime!==S.t){S.t=v.currentTime;
    var ms=Math.max(S.seg+1,Math.round(performance.now()));S.seg=ms;
    try{var r=S.lm.detectForVideo(v,ms);S.cq++;mira(r.landmarks&&r.landmarks[0],r.worldLandmarks&&r.worldLandmarks[0],v.videoWidth/v.videoHeight,ms);S.err=0;}
    catch(e){if(++S.err>5){if(S.cpu){para();ini("El análisis falló en este celular. Cuéntale a Claude qué modelo es.");return;}
      est("Preparando…");carga("CPU").then(cuadro,function(){para();ini("El análisis falló en este celular. Cuéntale a Claude qué modelo es.");});return;}}}
  requestAnimationFrame(cuadro);}
function mira(P,W,asp,t){var Q=S.Q,e=camCuadro(Q,P,W,asp,t);dibuja(P,Q.r);
  if(e==="falta"){S.ini=0;S.n=0;$("num").textContent="";est(Q.msj);return;}
  if(e==="espera"){est("Quédate así…");return;}
  if(e==="listo"){S.ini=t;S.cq=0;S.n=0;$("num").textContent="0";est("Listo, empieza");di("Listo, empieza");return;}
  if(e==="fin"){termina();return;}
  if(e==="perdido"){est("No veo "+MV.ve);return;}
  var n=camN(Q);if(e==="rep"){var av=camVivo(Q);if(av){S.avT=t;S.avK=av;}}
  if(n!==S.n){if(n>S.n)di(n+(av?". "+TQ[av].v:""));S.n=n;$("num").textContent=n;} /* puede bajar: al ver las demás se nota cuál era acomodarte */
  var hay=S.avK&&t-S.avT<3500;$("est").classList.toggle("av",!!hay);est(hay?TQ[S.avK].v:n?"Contando":"Listo, empieza");}
function dibuja(P,r){var v=$("v"),c=$("c"),x=c.getContext("2d");if(c.width!==v.videoWidth||c.height!==v.videoHeight){c.width=v.videoWidth;c.height=v.videoHeight;}
  x.clearRect(0,0,c.width,c.height);if(!r||!P)return;var L=[];
  if(MV.dist)L=[MV.dist==="manos"?[15,16]:[25,26]];else if(MV.tilt)L=[[11,23],[12,24]];
  else MV.j.forEach(function(j){[0,1].forEach(function(d){if(r.l.indexOf(d?"d":"i")>=0)L.push(CAM_ART[j].map(function(i){return i+d;}));});});
  x.lineCap=x.lineJoin="round";x.lineWidth=Math.max(5,c.width/90);x.strokeStyle=S.Q.on?"#3DDC97":"#FFFFFF";x.fillStyle="#6B93FF";
  L=L.map(function(l){return l.map(function(i){return [P[i].x*c.width,P[i].y*c.height];});});
  L.forEach(function(l){x.beginPath();l.forEach(function(p,i){x[i?"lineTo":"moveTo"](p[0],p[1]);});x.stroke();});
  L.forEach(function(l){l.forEach(function(p){x.beginPath();x.arc(p[0],p[1],x.lineWidth*1.1,0,7);x.fill();});});}
/* ----- resultado ----- */
function termina(){if(!S.on)return;var R=camResumen(S.Q),A=camAvisos(S.Q),seg=S.ini?(S.seg-S.ini)/1000:0,fps=seg>1?S.cq/seg:0;para();
  if(!S.ini){ini();return;}
  S.R=R;R.a=A.L.map(function(x){return x.k;}).join("-");var tx=MV.tx||["no subiste igual","no bajaste igual"],de=camC(S.Q).reps.length-R.n;if(R.n)di("Serie terminada. "+R.n);
  var h='<a class="back" href="../">‹ Regresar</a><h1>'+NOM[EJ]+'</h1><section class="caja"><div class="fila"><span class="tot">'+R.n+'</span><span>'+(R.n===1?'rep contada':'reps contadas')+'</span></div>';
  if(R.n>=3){var q={};R.cortas.forEach(function(c){q[c.i]=1;});
    h+='<ol class="reps" aria-label="Recorrido de cada rep">'+R.reps.map(function(r,i){return '<li'+(q[i+1]?' class="c" aria-label="Rep '+(i+1)+', más corta"':'')+'>'+(i+1)+'</li>';}).join("")+'</ol>';
    h+='<p>'+(R.cortas.length?'Más cortas que tus mejores: '+R.cortas.map(function(c){return 'la '+c.i+' ('+(c.q==="los dos"?'más corta de los dos lados':tx[c.q==="alto"?0:1])+')';}).join(", ")+'.':'Todas con un recorrido parecido.')+'</p>';}
  if(R.n&&!R.estira)h+='<p>Parece que no estiras el brazo abajo. Prueba bajar más, sin soltar el control.</p>';
  if(R.n&&de>0)h+='<p class="nota">No conté '+(de===1?'un movimiento':de+' movimientos')+' de antes o después de tu serie.</p>';
  if(fps&&fps<10)h+='<p class="nota mal">El celular analizó muy pocos cuadros por segundo ('+Math.round(fps)+'); puede haber fallado.</p>';
  h+='</section>'+avisosHTML(A)+'<form class="caja" id="real">'+(A.L.length?'<label class="campo" for="av">¿Fue cierto lo que te avisé?<select id="av"><option value="">No sé</option><option value="1">Sí</option><option value="0">No</option></select></label>':'')+'<label for="nr"><b>¿Cuántas hiciste de verdad?</b></label><div class="fila"><input id="nr" type="number" inputmode="numeric" min="0" max="199" step="1" required><button type="submit" class="btn">Guardar</button></div><p class="nota">Sirve para medir qué tan bien cuenta. No cambia tu entreno.</p>'+'</form>'+
    '<div class="fila"><button type="button" class="btn sec" data-a="otra">Otra serie</button></div>';
  $("res").innerHTML=h;ve("res");}
document.addEventListener("submit",function(e){if(e.target.id!=="real")return;e.preventDefault();var n=parseInt($("nr").value,10);if(!(n>=0&&n<200))return;
  var L=log();var x={t:Date.now(),c:S.R.n,r:n,e:EJ},a=$("av");if(S.R.a){x.a=S.R.a;if(a&&a.value)x.b=+a.value;}L.push(x);pon(LOG,JSON.stringify(camSan(L)));
  e.target.outerHTML='<section class="caja" role="status">'+confHTML()+'</section>';});
document.addEventListener("click",function(e){var b=e.target.closest("[data-a]");if(!b)return;
  if(b.dataset.a==="otra"){abre();return;}
  if(b.dataset.a==="copia"){var c=camConf(log()),t="Cámara de técnica: "+c.ex+" de "+c.n+" series exactas. Contó/hice: "+log().map(function(x){return (x.e||"curl-barra")+" "+x.c+"/"+x.r+(x.a?" ["+x.a+(x.b==null?"":x.b?" cierto":" falso")+"]":"");}).join(", ");
    navigator.clipboard.writeText(t).then(function(){b.textContent="Copiado";},function(){b.textContent="No se pudo copiar";});}});
$("abre").addEventListener("click",abre);$("fin").addEventListener("click",termina);
$("gira").addEventListener("click",function(){S.cara=S.cara==="user"?"environment":"user";limpia();est("Abriendo la cámara…");prende().catch(function(){para();ini("No se pudo abrir esa cámara.");});});
$("voz").addEventListener("click",function(){pon("pvmui:voz",vozOn()?"0":"1");vozTx();});
/* si sales de la pantalla se apaga la cámara */
document.addEventListener("visibilitychange",function(){if(document.hidden&&S.on){if(camN(S.Q))termina();else{para();ini();}}});
window.addEventListener("pagehide",para);
$("ej").innerHTML=Object.keys(NOM).sort(function(a,b){return NOM[a].localeCompare(NOM[b],"es");}).map(function(k){return '<option value="'+k+'">'+NOM[k]+'</option>';}).join("");
$("ej").addEventListener("change",function(){elige($("ej").value);});
elige(location.hash.slice(1));ini();
