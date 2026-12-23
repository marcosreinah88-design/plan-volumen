/* ===== cámara de técnica, etapa 1 (23 dic 2026, pedido de Marcos): cuentas puras, sin cámara ni pantalla. Prueba: tests/camara.test.js
   Entran los 33 puntos del cuerpo que da MediaPipe Pose (BlazePose) y sale el ángulo del codo, las reps y el recorrido.
   Ángulo del codo: 180 = brazo estirado; baja al doblarlo. Se mide en el plano de la imagen, por eso hay que grabar de lado.
   Qué tan exacto es (y por qué no se enseña como dato exacto):
   - Codo con BlazePose contra laboratorio: error medio 10.5° en la mejor vista (el movimiento de lado a la cámara) y peor en otras;
     se queda corto cuando el codo se dobla mucho (ETH Zürich, research-collection 62b944dd-2f46-401c-acdc-b9d98ee4d441).
   - Contar reps depende mucho de dónde va el celular: sentadilla de 0 a 95.5 % de aciertos según ángulo y distancia (JMIR mHealth 2026, e82412).
   Los umbrales de abajo son decisión de diseño, no salen de un estudio: AMP y CORTA son más grandes que ese error de 10°. ===== */
var CAM_AMP=40,    /* grados que se tiene que mover el codo, de ida y de vuelta, para que sea una rep */
  CAM_CORTA=25,    /* grados menos que tus mejores reps de la serie para llamarla "más corta" */
  CAM_ESTIRA=140,  /* abajo, por debajo de esto el brazo no quedó estirado (40° de margen, por el error de la medición) */
  CAM_VIS=0.5,     /* confianza mínima de hombro, codo y muñeca */
  CAM_MINT=500;    /* ms: una rep más rápida que esto es un brinco de la medición */
function camAng(a,b,c,asp){ /* ángulo en b; x va de 0 a 1 igual que y, por eso se corrige con ancho/alto del video */
  var ax=(a.x-b.x)*asp,ay=a.y-b.y,cx=(c.x-b.x)*asp,cy=c.y-b.y,m=Math.hypot(ax,ay)*Math.hypot(cx,cy);
  if(!m)return null;return Math.acos(Math.max(-1,Math.min(1,(ax*cx+ay*cy)/m)))*180/Math.PI;}
function camMed(l){if(!l.length)return null;var s=l.slice().sort(function(a,b){return a-b;}),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2;}
/* un cuadro → {lado,ang,vis,x,y,torso,ancho} o null si no se ve el brazo. lado fijo = "i"/"d"; sin él, el brazo que mejor se ve */
function camLee(P,asp,lado){if(!P||P.length<25)return null;
  function v(p){return p&&isFinite(p.x)&&isFinite(p.y)?(p.visibility==null?1:p.visibility):0;}
  var L={i:[11,13,15,23],d:[12,14,16,24]};
  function vis(k){return Math.min(v(P[L[k][0]]),v(P[L[k][1]]),v(P[L[k][2]]));}
  var k=lado||(vis("i")>=vis("d")?"i":"d"),vk=vis(k);if(vk<CAM_VIS)return null;
  var h=P[L[k][0]],c=P[L[k][1]],m=P[L[k][2]],q=P[L[k][3]],ang=camAng(h,c,m,asp);if(ang==null)return null;
  var torso=v(q)>=CAM_VIS?Math.hypot((h.x-q.x)*asp,h.y-q.y):null;
  return {lado:k,ang:ang,vis:vk,x:h.x*asp,y:h.y,torso:torso,ancho:torso?Math.abs(P[11].x-P[12].x)*asp/torso:null};}
/* qué le falta para empezar; "" = listo. De frente los hombros se ven casi tan anchos como largo es el torso */
function camFalta(r){if(!r)return "No veo tu brazo completo";if(!r.torso)return "Aléjate: tengo que verte de la cabeza a la cadera";
  if(r.torso<0.15)return "Acércate un poco";if(r.ancho>0.55)return "Ponte de lado a la cámara";if(r.ang<130)return "Estira el brazo para empezar";return "";}
/* contador: busca subidas y bajadas del ángulo de más de CAM_AMP grados; lo que tiembla menos que eso no cuenta */
function camCont(){return {f:"abajo",max:null,min:null,t0:0,ult:[],reps:[]};}
function camPaso(C,t,ang){ /* regresa true si acaba de completarse una rep */
  C.ult.push(ang);if(C.ult.length>3)C.ult.shift();var a=camMed(C.ult),u=C.reps[C.reps.length-1];
  if(C.max==null){C.max=a;C.t0=t;return false;}
  if(C.f==="abajo"){if(a>=C.max){C.max=a;C.t0=t;}if(u&&u.fin==null)u.baja=C.max;
    if(a<C.max-CAM_AMP){if(u)u.fin=1;C.f="arriba";C.min=a;C.de=C.max;}return false;}
  if(a<C.min){C.min=a;}
  if(a>C.min+CAM_AMP){C.f="abajo";C.max=a;var ok=t-C.t0>=CAM_MINT;if(ok)C.reps.push({t:t,de:C.de,sube:C.min,baja:a,fin:null});C.t0=t;return ok;}
  return false;}
/* resumen de la serie. Una rep se compara con tus mejores de esa misma serie, no contra un ángulo ideal */
function camResumen(C){var R=C.reps.map(function(r){return {sube:Math.round(r.sube),baja:Math.round(r.baja)};}),n=R.length;
  if(!n)return {n:0,cortas:[],estira:true,reps:R};
  function top(l){return camMed(l.slice(0,Math.min(3,l.length)));}
  var ms=top(R.map(function(r){return r.sube;}).sort(function(a,b){return a-b;})),mb=top(R.map(function(r){return r.baja;}).sort(function(a,b){return b-a;}));
  var cortas=[];R.forEach(function(r,i){var ar=r.sube-ms>=CAM_CORTA,ab=mb-r.baja>=CAM_CORTA;if(ar||ab)cortas.push({i:i+1,q:ar&&ab?"los dos":ar?"arriba":"abajo"});});
  return {n:n,cortas:cortas,estira:camMed(R.map(function(r){return r.baja;}))>=CAM_ESTIRA,reps:R};}
/* qué tan confiable va: L = [{c: contó la cámara, r: hiciste}] */
var CAM_META=10;   /* series para decidir; pasa con 8 de 10 exactas y ninguna fallada por más de 1 */
function camConf(L){var n=L.length,ex=0,peor=0;L.forEach(function(x){var d=Math.abs(x.c-x.r);if(!d)ex++;if(d>peor)peor=d;});
  return {n:n,ex:ex,peor:peor,pasa:n<CAM_META?null:ex/n>=0.8&&peor<=1};}
function camSan(L){return (Array.isArray(L)?L:[]).filter(function(x){return x&&[x.t,x.c,x.r].every(function(v){return typeof v==="number"&&isFinite(v)&&v>=0;})&&x.c<200&&x.r<200;}).slice(-100);}
if(typeof module!=="undefined")module.exports={camAng:camAng,camLee:camLee,camFalta:camFalta,camCont:camCont,camPaso:camPaso,camResumen:camResumen,camConf:camConf,camSan:camSan};
