"use strict"; /* igual que en la página: así las pruebas truenan si falta declarar algo */
/* ===== cámara de técnica: cuentas puras, sin cámara ni pantalla. Prueba: tests/camara.test.js. Medición con videos: CONTEXTO.md
   Etapa 1 (23 dic 2026): curl. Etapa 2 (mismo día, pedido de Marcos): todos los ejercicios de gym que se pueden medir.
   Entran los 33 puntos del cuerpo de MediaPipe Pose (BlazePose): P en la imagen y W en metros con profundidad estimada.
   Sale una sola señal por ejercicio (ángulo de una o dos articulaciones, o qué tan separadas están manos o rodillas), y de
   ella las reps y el recorrido. Los ángulos promedian el de la imagen y el de W: con el celular chueco se compensan.
   Qué tan exacto es (y por qué no se enseñan grados):
   - Codo con BlazePose contra laboratorio: error medio 10.5° en la mejor vista y peor en otras
     (ETH Zürich, research-collection 62b944dd-2f46-401c-acdc-b9d98ee4d441).
   - Contar depende mucho de dónde va el celular: sentadilla de 0 a 95.5 % según ángulo y distancia (JMIR mHealth 2026, e82412).
   Los umbrales son decisión de diseño, ajustados con la mitad de los videos y medidos con la otra mitad. ===== */
var CAM_OLVIDA=4000, /* ms sin subir ni bajar para olvidar el recorrido de antes */
  CAM_CORTA=25,  /* grados menos que tus mejores reps de la serie para llamarla "más corta" (o 30 % del recorrido, lo mayor) */
  CAM_ESTIRA=140,  /* por debajo de esto el brazo no quedó estirado (40° de margen, por el error de la medición) */
  CAM_VIS=0.5,     /* confianza mínima de cada punto que se usa */
  CAM_MINT=300,    /* ms: una rep más rápida que esto es un brinco de la medición */
  CAM_FR=0.4;      /* parte del recorrido de tus últimas reps que hay que moverse para que cuente la siguiente */
/* puntos: hombro 11, codo 13, muñeca 15, cadera 23, rodilla 25, tobillo 27 (izquierda; +1 = derecha) */
var CAM_ART={codo:[11,13,15],hombro:[23,11,13],cadera:[11,23,25],rodilla:[23,25,27]};
function camAng(a,b,c,asp){ /* ángulo en b; x va de 0 a 1 igual que y, por eso se corrige con ancho/alto del video */
  var ax=(a.x-b.x)*asp,ay=a.y-b.y,cx=(c.x-b.x)*asp,cy=c.y-b.y,m=Math.hypot(ax,ay)*Math.hypot(cx,cy);
  if(!m)return null;return Math.acos(Math.max(-1,Math.min(1,(ax*cx+ay*cy)/m)))*180/Math.PI;}
function camAng3(a,b,c){var u=[a.x-b.x,a.y-b.y,a.z-b.z],v=[c.x-b.x,c.y-b.y,c.z-b.z],m=Math.hypot(u[0],u[1],u[2])*Math.hypot(v[0],v[1],v[2]);
  if(!m)return null;return Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1]+u[2]*v[2])/m)))*180/Math.PI;}
function camMed(l){if(!l.length)return null;var s=l.slice().sort(function(a,b){return a-b;}),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2;}
function camV(p){return p&&isFinite(p.x)&&isFinite(p.y)?(p.visibility==null?1:p.visibility):0;}
/* medida para comparar distancias: el torso; si se ve corto (acostado hacia la cámara), el ancho de hombros */
function camTam(P,asp){function d(a,b){return camV(P[a])>=CAM_VIS&&camV(P[b])>=CAM_VIS?Math.hypot((P[a].x-P[b].x)*asp,P[a].y-P[b].y):0;}
  return Math.max(d(11,23),d(12,24),d(11,12)*1.2);}
/* postura del cuadro: ángulos de las 4 articulaciones, inclinación del torso, y dónde está el punto fijo (en % del torso).
   Las reps de una serie se parecen entre sí; agarrar o dejar el peso, no */
function camPose(P,asp,tam,x,y){var o=["codo","hombro","cadera","rodilla"].map(function(j){var s=[];[0,1].forEach(function(d){var I=CAM_ART[j].map(function(i){return i+d;});
      if(I.every(function(i){return camV(P[i])>=CAM_VIS;})){var a=camAng(P[I[0]],P[I[1]],P[I[2]],asp);if(a!=null)s.push(a);}});return s.length?s.reduce(function(a,b){return a+b;},0)/s.length:null;});
  var c=[11,12,23,24].every(function(i){return camV(P[i])>=CAM_VIS;});
  o.push(c?Math.atan2((P[11].x+P[12].x-P[23].x-P[24].x)*asp,P[23].y+P[24].y-P[11].y-P[12].y)*180/Math.PI:null);
  o.push(x==null||!tam?null:100*x/tam,y==null||!tam?null:100*y/tam);return o;}
/* señal de un cuadro → {v,l,vis,tam,x,y} o null si no se ven los puntos que hacen falta. l = lados usados: "i", "d" o "id" */
function camLee(P,W,asp,m,lados){if(!P||P.length<33)return null;var tam=camTam(P,asp),v=null,l="",vis=1;
  if(m.dist){var a=m.dist==="manos"?15:25;vis=Math.min(camV(P[a]),camV(P[a+1]));if(vis<CAM_VIS||!tam)return null;
    v=100*Math.hypot((P[a].x-P[a+1].x)*asp,P[a].y-P[a+1].y)/tam;l="id";}
  else if(m.alto){vis=Math.min(camV(P[23]),camV(P[24]));if(vis<CAM_VIS||!tam)return null;v=-50*(P[23].y+P[24].y)/tam;l=camV(P[25])>=camV(P[26])?"i":"d";}
  else if(m.tilt){vis=Math.min(camV(P[11]),camV(P[12]),camV(P[23]),camV(P[24]));if(vis<CAM_VIS||!tam)return null;
    v=Math.atan2((P[11].x+P[12].x-P[23].x-P[24].x)*asp,P[23].y+P[24].y-P[11].y-P[12].y)*180/Math.PI;l="id";}
  else{var s=[];vis=0;["i","d"].forEach(function(k,d){if(lados&&lados.indexOf(k)<0)return;
      var x=[],q=1;m.j.forEach(function(j){var I=CAM_ART[j].map(function(i){return i+d;});q=Math.min(q,Math.min.apply(null,I.map(function(i){return camV(P[i]);})));
        var a2=camAng(P[I[0]],P[I[1]],P[I[2]],asp),a3=W&&W[I[0]]&&W[I[2]]?camAng3(W[I[0]],W[I[1]],W[I[2]]):null;
        if(a2!=null)x.push(a3==null?a2:(a2+a3)/2);});
      if(q<CAM_VIS||x.length<m.j.length)return;l+=k;vis=Math.max(vis,q);s.push(x.reduce(function(a,b){return a+b;},0)/x.length);});
    if(!s.length)return null;v=m.uno?Math.min.apply(null,s):s.reduce(function(a,b){return a+b;},0)/s.length;
    if(m.baja){var h=[0,1].filter(function(d){return camV(P[23+d])>=CAM_VIS&&camV(P[27+d])>=CAM_VIS;}).map(function(d){return 100*(P[27+d].y-P[23+d].y)/tam;}); /* qué tan alta está la cadera: de frente los ángulos casi no cambian */
      if(!h.length||!tam)return null;v=(v+h.reduce(function(a,b){return a+b;},0)/h.length)/2;}
    if(m.emp){if(!tam)return null;var e=[0,1].filter(function(d){return l.indexOf("id".charAt(d))>=0;}).map(function(d){return 100*Math.abs(P[15+d].y-P[11+d].y)/tam;}); /* qué tan lejos están las manos de los hombros, hacia arriba o abajo */
      v=(v+e.reduce(function(a,b){return a+b;},0)/e.length)/2;}
    if(m.torso){var d=l==="d"?1:0;v=(v+Math.abs(Math.atan2((P[11+d].x-P[23+d].x)*asp,P[23+d].y-P[11+d].y))*180/Math.PI)/2;}}
  var A=m.a||23,k=camV(P[A])>=camV(P[A+1])?A:A+1,z=camV(P[k])>=CAM_VIS;
  var x=z?P[k].x*asp:null,y=z?P[k].y:null;return {v:v,l:l,vis:vis,tam:tam,x:x,y:y,k:k,p:camPose(P,asp,tam,x,y)};}
/* contador: sube y baja de la señal. La rep se completa al volver a la posición "fin" (1 = señal alta, -1 = señal baja).
   Lo que se mueve menos que m.min, o menos de CAM_FR de tus últimas reps, no cuenta. En cada rep se guarda la postura a la mitad (p) */
function camCont(m){return {m:m,f:0,hi:null,lo:null,t0:-1e9,ult:[],rec:[],reps:[],p:null,tp:0,tr:0,ol:false};}
function camPaso(C,t,v,p){ /* regresa true si acaba de completarse una rep */
  C.ult.push(v);if(C.ult.length>3)C.ult.shift();var a=camMed(C.ult),u=C.reps[C.reps.length-1],fin=C.m.fin;
  if(C.hi==null){C.hi=C.lo=a;C.p=p;C.tp=t;return false;}
  if(t-C.tr>CAM_OLVIDA){C.rec=[];C.ol=true;} /* agacharte por el peso es un movimiento grande: que no deje el listón alto para tus reps */
  var th=Math.max(C.m.min,C.rec.length?CAM_FR*camMed(C.rec.slice(-6)):0),d=0;
  if(C.f>=0&&a>C.hi){C.hi=a;if(fin<0){C.p=p;C.tp=t;}}if(C.f<=0&&a<C.lo){C.lo=a;if(fin>0){C.p=p;C.tp=t;}}
  if(u&&u.ab){u.alto=Math.max(u.alto,a);u.bajo=Math.min(u.bajo,a);} /* el final de la rep sigue hasta que empieza la otra */
  if(C.f>=0&&C.hi-a>th)d=-1;else if(C.f<=0&&a-C.lo>th)d=1;
  if(!d)return false;
  C.tr=t;if(C.f&&!C.ol)C.rec.push(C.hi-C.lo);C.ol=false;var hi=C.hi,lo=C.lo,q=C.p,tp=C.tp;C.f=d;if(d<0)C.lo=a;else C.hi=a;
  if(d!==fin){if(u)u.ab=false;C.p=p;C.tp=t;return false;}
  if(t-C.t0<CAM_MINT)return false;C.t0=t;C.reps.push({t:t,tp:tp,p:q,alto:fin>0?a:hi,bajo:fin>0?lo:a,ab:true});return true;}
/* las reps de la serie, sin lo de antes ni lo de después (agarrar el peso, dejarlo, acomodarte). Una es ajena si a la mitad del
   movimiento tu postura no se parece a la de las demás; después de una pausa larga se exige que se parezca más. Las de en medio nunca se quitan.
   En ejercicios de pierna y abdomen (m.pz) no se miran los brazos */
var CAM_AJ=[15,3,0.2,40,0.4,1.3,1.4],  /* distancia mínima para ser ajena, cuántas veces la normal de la serie, peso de "cambió de lugar", distancia que siempre es ajena, cuánto más estricto tras una pausa,
     y si llega al mismo ritmo que las demás (hasta 1.3 veces), cuánto más tolerante */
  CAM_PAUSA=1.8,CAM_RL=2,CAM_RC=0.4,CAM_RF=60;
function camSolo(R,m0){var n=R.length;if(n<4)return R;
  function mc(f){return camMed(R.map(f).filter(function(x){return x!=null;}));}
  var md=(R[0].p||[]).map(function(_,k){return mc(function(r){return r.p?r.p[k]:null;});}),ma=mc(function(r){return r.alto;}),mb=mc(function(r){return r.bajo;}),dt=[];
  function dif(i){return Math.min(R[i].tp-R[i-1].tp,R[i].t-R[i-1].t);} /* la primera puede traer mucha espera antes */
  for(var i=1;i<n;i++)dt.push(R[i].tp-R[i-1].tp);var rt=camMed(dt);
  function dis(r){var pz=m0&&m0.pz,d=[Math.abs(r.bajo-mb),Math.abs(r.alto-ma)*0.5];(r.p||[]).forEach(function(x,k){if(x==null||md[k]==null||(pz&&k<2))return;
      var z=Math.abs(x-md[k]);if(k===4&&z>180)z=360-z;d.push(k>4?z*CAM_AJ[2]:z);});
    d.sort(function(a,b){return b-a;});return (d[0]+d[1]+(d[2]||0))/3;}
  var D=R.map(dis),lim=Math.max(CAM_AJ[0],Math.min(CAM_AJ[3],CAM_AJ[1]*camMed(D))),a=0,z=n-1,k=0,g=[0];
  for(i=1;i<n;i++)g.push(dif(i)>CAM_PAUSA*rt?++k:k); /* tramos separados por una pausa larga; el de más reps es tu serie */
  var c=g.map(function(x){return g.filter(function(y){return y===x;}).length;}),pr=g[c.indexOf(Math.max.apply(null,c))];
  function aj(i,v){return D[i]>(g[i]!==pr?lim*CAM_AJ[4]:dif(Math.max(i,v))<=CAM_AJ[5]*rt?lim*CAM_AJ[6]:lim);}
  var cor=camMed(R.map(function(r){return r.alto-r.bajo;}));
  function fin(i){var o=R.filter(function(_,j){return j!==i;});return Math.max.apply(null,[1,2,3,4].map(function(k){var x=R[i].pf&&R[i].pf[k],y=camMed(o.map(function(r){return r.pf?r.pf[k]:null;}).filter(function(x){return x!=null;}));return x==null||y==null?0:Math.abs(x-y);}));}
  function aj2(i,v){return m0&&m0.red?D[i]>lim*(g[i]!==pr?CAM_AJ[4]:CAM_RL)||m0.baj&&i===n-1&&fin(i)>CAM_RF||R[i].alto-R[i].bajo<CAM_RC*cor:aj(i,v);} /* la red ya distingue casi todo lo ajeno: se quita solo lo muy distinto o a medias */
  while(a<z&&aj2(a,a+1))a++;while(z>a&&aj2(z,z-1))z--;
  return z-a>=2?R.slice(a,z+1):R;}
/* resumen. Una rep se compara con tus mejores de esa misma serie, no contra un ángulo ideal. q: hasta dónde no llegó */
function camResumen(S){var C=camC(S);var m=C.m,R=camSolo(C.reps,m).map(function(r){return {alto:Math.round(r.alto),bajo:Math.round(r.bajo)};}),n=R.length;
  if(!n)return {n:0,cortas:[],estira:true,reps:R};
  function top(l){return camMed(l.slice(0,Math.min(3,l.length)));}
  var mb=top(R.map(function(r){return r.bajo;}).sort(function(a,b){return a-b;})),ma=top(R.map(function(r){return r.alto;}).sort(function(a,b){return b-a;})),
    lim=Math.max(m.dist||m.tilt?0:CAM_CORTA,0.3*(ma-mb)),cortas=[];
  R.forEach(function(r,i){var b=r.bajo-mb>=lim,a=ma-r.alto>=lim;if(a||b)cortas.push({i:i+1,q:a&&b?"los dos":a?"alto":"bajo"});});
  return {n:n,cortas:cortas,estira:!m.est||camMed(R.map(function(r){return r.alto;}))>=CAM_ESTIRA,reps:R};}
/* ----- la serie completa: esperar a que te veas completo, contar, y cerrar sola -----
   camCuadro regresa: falta (qué arreglar antes de empezar), espera, listo, rep, cuenta, perdido, fin. camN = reps que se enseñan */
function camSerie(m){return {m:m,R:m.red&&typeof camRed==="function"?camRed(m.g):null,C:camCont(m),C2:m.uni?camCont(m):null,on:false,q:0,ult:0,fuera:0,lejos:0,lado:null,msj:"",H:[],av:null};}
/* de un lado a la vez: el contador del lado que más se ha movido */
function camC(S){function mv(C){return C.reps.reduce(function(a,r){return a+r.alto-r.bajo;},0);}return S.C2&&mv(S.C2)>mv(S.C)?S.C2:S.C||S;}
function camN(S){return camSolo(camC(S).reps,S.m).length;}
function camFalta(m,P,r){if(!P||P.length<33)return "No te veo. Ponte frente al celular";if(!r)return "Tengo que ver "+m.ve;
  if(!r.tam)return "Aléjate: tengo que verte de la cabeza a la cadera";if(r.tam<0.1)return "Acércate un poco";return "";}
function camCuadro(S,P,W,asp,t){var m=S.m,r=camLee(P,W,asp,m,S.lado),C;
  if(m.uni){var a=camLee(P,W,asp,m,"i"),b=camLee(P,W,asp,m,"d");r=a||b;}
  S.r=r;var sr=S.R&&P&&P.length>=33?camRedPaso(S.R,P,W,asp,t):null; /* la red ve todos los cuadros, también antes de empezar */
  function paso(c,x){return S.R?sr!=null&&camPasoRed(c,t,sr,x.v,x.p):camPaso(c,t,x.v,x.p);}
  if(!S.on){var f=camFalta(m,P,r);if(f){S.q=0;S.lado=null;S.msj=f;return "falta";}
    if(!S.q){S.q=t;S.lado=m.j&&!m.uni?r.l:null;}if(t-S.q<800)return "espera";S.on=true;S.ult=t;return "listo";}
  C=camC(S);var R=C.reps,n=R.length>2?camN(S):0;
  if(!r){if(!S.fuera)S.fuera=t;
    if(t-S.fuera>5000){if(n>2)return "fin";var z=camSerie(m);for(var k in z)S[k]=z[k];S.msj=camFalta(m,P,r);return "falta";}
    return t-S.fuera>1500?"perdido":"cuenta";}
  S.fuera=0;var h=false,ht=m.q?camTec(P,asp,t):null;if(ht){S.H.push(ht);while(S.H[0].t<t-20000)S.H.shift();}
  function mide(c){var l=c.reps,u=l[l.length-1];if(m.q)u.q=camRep(S.H,u,l.length>1?l[l.length-2].t:0,m);return c;}
  if(m.uni){if(a)h=paso(S.C,a)&&mide(S.C);if(b)h=paso(S.C2,b)&&mide(S.C2)||h;C=camC(S);if(h!==C)h=false;R=C.reps;}
  else h=paso(C,r)&&!!mide(C);
  if(h){if(R.length>1&&n<3&&t-S.ult>8000)R.splice(0,R.length-1);S.ult=t;return "rep";}
  if(n>2&&t-S.ult>Math.max(6000,Math.min(15000,3*camRitmo(camSolo(R,m)))))return "fin";
  return "cuenta";}
function camRitmo(R){var d=[];for(var i=1;i<R.length;i++)d.push(R[i].tp-R[i-1].tp);return d.length?camMed(d):5000;}
/* qué tan confiable va: L = [{t, c: contó la cámara, r: hiciste, e: ejercicio, a: avisos de técnica, b: 1 si fueron ciertos, 0 si no}] */
var CAM_META=10;   /* series para decidir; pasa con 8 de 10 exactas y ninguna fallada por más de 1 */
function camConf(L){var n=L.length,ex=0,peor=0;L.forEach(function(x){var d=Math.abs(x.c-x.r);if(!d)ex++;if(d>peor)peor=d;});
  return {n:n,ex:ex,peor:peor,pasa:n<CAM_META?null:ex/n>=0.8&&peor<=1};}
function camSan(L){return (Array.isArray(L)?L:[]).filter(function(x){return x&&[x.t,x.c,x.r].every(function(v){return typeof v==="number"&&isFinite(v)&&v>=0;})&&x.c<200&&x.r<200&&(x.e==null||/^[a-z0-9-]{1,60}$/.test(x.e))&&(x.a==null||/^[a-z-]{2,30}$/.test(x.a))&&(x.b==null||x.b===0||x.b===1);}).slice(-300);}
/* ===== cámara de técnica: avisos de cómo te mueves (23 dic 2026, pedido de Marcos). Cuentas puras, sin cámara ni pantalla.
   Solo se avisa lo que se midió que sí se distingue (CONTEXTO.md › Cámara de técnica): cuánto se mueve el torso en cada rep
   y la sentadilla más inclinada que las demás. Y solo si un estudio lo respalda. La espalda redonda NO: los 33 puntos del
   cuerpo no traen ninguno en la columna. Qué se revisa en cada ejercicio está en CAM_Q (ejercicios.js). ===== */
var CAM_FRE=0.62,   /* ancho de hombros entre torso: arriba de esto estás de frente y el balanceo no se ve */
  CAM_CHI=0.12,     /* torso mínimo en la imagen; más lejos, el temblor de los puntos parece movimiento */
  CAM_INC=8;        /* grados de más que tus otras sentadillas */
/* medidas de un cuadro: tr inclinación del torso (0 = derecho), an qué tan de frente estás */
function camTec(P,asp,t){function v(i){return camV(P[i]);}
  if(!P||P.length<33||[11,12,23,24].some(function(i){return v(i)<0.6||P[i].x<0||P[i].x>1||P[i].y<0||P[i].y>0.98;}))return null; /* fuera de la imagen los puntos se inventan */
  function g(ax,ay){return Math.atan2(ax,ay)*180/Math.PI;}
  var sx=(P[11].x+P[12].x)/2*asp,sy=(P[11].y+P[12].y)/2,cx=(P[23].x+P[24].x)/2*asp,cy=(P[23].y+P[24].y)/2,L=Math.hypot(sx-cx,sy-cy),o={t:t,tr:null,an:null};
  if(L<CAM_CHI)return null;
  o.tr=g(sx-cx,cy-sy);o.an=Math.abs(P[11].x-P[12].x)*asp/L;
  return o;}
function camRan(l,p){if(l.length<4)return null;var s=l.slice().sort(function(a,b){return a-b;}),k=Math.floor(p*s.length);return s[s.length-1-k]-s[k];}
/* medidas de una rep: r = la rep del contador, H = cuadros guardados, d = desde cuándo buscar */
function camRep(H,r,d,m){var Q=m.q,o={},x=H.filter(function(h){return h.t>=Math.max(d,r.tp-3500)&&h.t<=r.t;});if(!Q||x.length<4)return o;
  function l(k){var v=x.map(function(h){return h[k];}).filter(function(z){return z!=null;});return v.map(function(_,i){return camMed(v.slice(Math.max(0,i-1),i+2));});}
  var an=camMed(l("an")),k=Math.max(0.6,Math.sqrt(Math.max(0,1-Math.pow(an/0.8,2))));   /* en diagonal el balanceo se ve más chico: se compensa */
  if(an>CAM_FRE)o.fre=true;
  else{if(Q.tr){o.tr=camRan(l("tr"),0.04);if(o.tr!=null){o.tr/=k;if(o.tr>70)o.tr=null;}}   /* más de 70° es que se perdieron los puntos */
    if(Q.inc){var y=l("tr").map(Math.abs).sort(function(a,b){return a-b;});if(y.length>3)o.inc=y[Math.floor(y.length*0.95)]/k;}}
  return o;}
/* qué se le avisa a esa rep: "tr" torso, "inc" inclinado. ant = reps de antes o de toda la serie, para comparar */
function camFallo(r,ant,m){var Q=m.q,q=r.q,o=[];if(!Q||!q)return o;
  if(q.tr!=null&&q.tr>=Q.tr)o.push("tr");
  if(q.inc!=null){var b=ant.filter(function(z){return z!==r&&z.q&&z.q.inc!=null;}).map(function(z){return z.q.inc;});if(b.length>=3&&q.inc-camMed(b)>=CAM_INC)o.push("inc");}
  return o;}
/* aviso al momento: desde la cuarta rep, a la segunda seguida con lo mismo (la sentadilla, a la primera), y no se repite hasta 4 reps después */
function camVivo(S){var T=camC(S).reps,m=S.m,R=camSolo(T,m),n=R.length;if(!m.q||n<4||R[n-1]!==T[T.length-1])return ""; /* antes de la 4 no se sabe qué fue acomodarte */
  if(Math.max(R[n-1].q&&R[n-1].q.tr||0,R[n-2].q&&R[n-2].q.tr||0)>m.q.tr+35)return ""; /* eso ya es dejar el peso */
  var a=camFallo(R[n-1],R,m),b=camFallo(R[n-2],R,m),k=a.filter(function(x){return x==="inc"||b.indexOf(x)>=0;})[0];
  if(!k||S.av&&S.av.k===k&&n-S.av.n<4)return "";S.av={k:k,n:n};return k;}
/* resumen: en qué reps pasó cada cosa. Una sola rep no se dice (puede ser un error de la cámara), salvo la sentadilla inclinada */
function camAvisos(S){var m=S.m,R=camSolo(camC(S).reps,m),o={L:[],fre:false,n:R.length};if(!m.q||R.length<3)return o;
  var F=R.map(function(r){return camFallo(r,R,m);});
  ["tr","inc"].forEach(function(k){var i=[];F.forEach(function(f,j){if(f.indexOf(k)>=0)i.push(j+1);});if(i.length>=(k==="inc"?1:2))o.L.push({k:k,i:i});});
  o.fre=R.filter(function(r){return r.q&&r.q.fre;}).length>R.length/2;
  o.ok=!o.fre&&R.filter(function(r){return r.q&&[r.q.tr,r.q.inc].some(function(x){return x!=null;});}).length>R.length/2;return o;}
if(typeof module!=="undefined")module.exports={camAng:camAng,camAng3:camAng3,camLee:camLee,camFalta:camFalta,camCont:camCont,camPaso:camPaso,camResumen:camResumen,camSerie:camSerie,camCuadro:camCuadro,camSolo:camSolo,camC:camC,camN:camN,camConf:camConf,camSan:camSan,camTec:camTec,camRep:camRep,camFallo:camFallo,camVivo:camVivo,camAvisos:camAvisos};
