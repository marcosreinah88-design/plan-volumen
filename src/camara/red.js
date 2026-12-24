/* ===== cámara de técnica: red que sigue la rep (23 dic 2026, pedido de Marcos: "Entrénalo más para que mejore"). Cuentas puras.
   En vez de un solo ángulo mira 13 puntos del cuerpo durante unos segundos y dice en qué parte de la rep vas: 1 = posición
   donde termina, -1 = a la mitad del movimiento. Aprendió de series contadas por personas (cómo y cuánto acierta: CONTEXTO.md).
   Es causal: solo usa el cuadro de ahora y los de antes. Va a 12 cuadros por segundo, igual que al entrenar, y responde con
   2 de retraso. Los pesos están en pesos.js. ===== */
var CAM_RT=1000/12,   /* ms entre cuadros de la red */
  CAM_RU=0.5,         /* cuánto tiene que cambiar la salida (va de -1 a 1) para que sea un cambio de dirección */
  CAM_RP=[0,11,12,13,14,15,16,23,24,25,26,27,28],
  CAM_RA=[[11,13,15],[12,14,16],[23,11,13],[24,12,14],[11,23,25],[12,24,26],[23,25,27],[24,26,28]],
  CAM_RW=null;
function camPesos(N){var s=atob(N.b),k=0,o={g:N.g,dil:N.dil,K:N.K,C:N.C,m:[]};
  N.m.forEach(function(L){var w={};L.forEach(function(t){var a=new Float32Array(t.n);for(var i=0;i<t.n;i++){var c=s.charCodeAt(k++);a[i]=(c>127?c-256:c)*t.s;}w[t.k]=a;});o.m.push(w);});return o;}
function camRed(g){var N=typeof CAM_RED==="undefined"?null:CAM_RED;if(!N||N.g.indexOf(g)<0)return null;if(!CAM_RW)CAM_RW=camPesos(N);
  return {g:N.g.indexOf(g),t:null,tam:0.05,o:null,v:null,w:null,h:CAM_RW.m.map(function(){return CAM_RW.dil.map(function(){return null;});}),n:0};}
function camAcota(x){return Math.max(-4,Math.min(4,x));}
/* rasgos del cuadro: puntos respecto a los hombros, ángulos en la imagen y en 3D, qué tan visible está cada punto y dónde está el cuerpo */
function camRasgos(R,P,W,asp){var q=CAM_RP.map(function(i){return [P[i].x*asp,P[i].y];}),f=[];
  function d(a,b){return Math.hypot(q[a][0]-q[b][0],q[a][1]-q[b][1]);}
  function mi(a,b){return [(q[a][0]+q[b][0])/2,(q[a][1]+q[b][1])/2];}
  R.tam=Math.max(R.tam,d(1,7),d(2,8),1.2*d(1,2));var c=mi(1,2),m=mi(5,6),h=mi(7,8),t=R.tam;
  if(!R.o)R.o=[0,1].map(function(k){return q.reduce(function(a,p){return a+p[k];},0)/q.length;});
  q.forEach(function(p){f.push((p[0]-c[0])/t*0.7,(p[1]-c[1])/t*0.7);});
  var a2=CAM_RA.map(function(I){var a=camAng(P[I[0]],P[I[1]],P[I[2]],asp);return a==null?0.5:a/180;});
  a2.forEach(function(a){f.push(a*2-1);});
  CAM_RA.forEach(function(I,k){var a=W&&W[I[0]]&&W[I[1]]&&W[I[2]]?camAng3(W[I[0]],W[I[1]],W[I[2]]):null;f.push((a==null?a2[k]:a/180)*2-1);});
  CAM_RP.forEach(function(i){f.push(camV(P[i])-0.5);});
  f.push((c[0]-R.o[0])/t*0.7,(c[1]-R.o[1])/t*0.7,(h[0]-m[0])/t*0.7,(h[1]-m[1])/t*0.7);
  return f.map(camAcota);}
/* un paso de la red: x = rasgos, H = lo que cada capa recuerda */
function camCapa(w,x,g,H){var N=CAM_RW,C=N.C,h=new Float32Array(C),i,j,k,l,F=x.length;
  for(j=0;j<C;j++){var s=w["in.b"][j];for(i=0;i<F;i++)s+=x[i]*w["in.w"][i*C+j];h[j]=Math.max(0,s*(1+w.g[g*2*C+j])+w.g[g*2*C+C+j]);}
  for(l=0;l<N.dil.length;l++){var d=N.dil[l],T=(N.K-1)*d+1,B=H[l];
    if(!B){B=H[l]={i:0,b:[]};for(k=0;k<T;k++)B.b.push(h);}else{B.i=(B.i+1)%T;B.b[B.i]=h;}
    var z=new Float32Array(C),A=w["a"+l],M=w["b"+l],E=w["c"+l],n=new Float32Array(C);
    for(k=0;k<N.K;k++){var v=B.b[(B.i-k*d%T+T)%T];for(j=0;j<C;j++)z[j]+=A[k*C+j]*v[j];}
    for(j=0;j<C;j++)n[j]=h[j]+E[j];
    for(i=0;i<C;i++)if(z[i]>0)for(j=0;j<C;j++)n[j]+=z[i]*M[i*C+j];
    h=n;}
  var o=w["o.b"][0];for(j=0;j<C;j++)o+=h[j]*w["o.w"][j];return o;}
/* cuadro de la cámara a la hora t (ms) → la salida, o null si todavía no toca (los cuadros llegan cuando quieren) */
function camRedPaso(R,P,W,asp,t){if(R.t!=null&&t<R.t-1)return null;
  var x=camRasgos(R,P,W,asp),n=R.t==null?1:Math.min(6,1+Math.floor((t-R.t+1)/CAM_RT)),s=0;R.t=R.t==null||t-R.t>6*CAM_RT?t+CAM_RT:R.t+n*CAM_RT;
  while(n--)s=CAM_RW.m.reduce(function(a,w,i){return a+camCapa(w,x,R.g,R.h[i]);},0)/CAM_RW.m.length;
  R.n++;return s;}
/* contador con la salida de la red (s). v es la señal en grados de camLee: sirve para saber qué tan completa fue cada rep.
   Guarda las reps igual que camPaso */
function camPasoRed(C,t,s,v,p){var u=C.reps[C.reps.length-1],e=C.m.fin,x=v*e;
  C.ant=C.ant||[];C.ant.push({t:t,p:p});if(C.ant.length>3)C.ant.shift();var z=C.ant[0];   /* la red responde 2 cuadros tarde */
  if(C.hi==null){C.hi=C.lo=s;C.p=z.p;C.tp=z.t;C.x0=C.x1=x;return false;}
  if(C.f>=0&&s>C.hi)C.hi=s;
  if(C.f<=0){if(s<C.lo){C.lo=s;C.p=z.p;C.tp=z.t;}}
  C.x0=Math.min(C.x0,x);C.x1=Math.max(C.x1,x);
  if(u&&u.ab){if(t-u.t<700)u.pf=p;if(e>0)u.alto=Math.max(u.alto,v);else u.bajo=Math.min(u.bajo,v);}
  if(C.f>=0&&C.hi-s>CAM_RU){C.f=-1;C.lo=s;C.p=z.p;C.tp=z.t;C.x0=x;if(u)u.ab=false;return false;}
  if(!(C.f<=0&&s-C.lo>CAM_RU))return false;
  C.f=1;C.hi=s;if(t-C.t0<CAM_MINT)return false;C.t0=t;var b=C.x0*e;
  C.reps.push({t:t,tp:C.tp,p:C.p,alto:e>0?v:b,bajo:e>0?b:v,ab:true,pf:p});C.x1=x;return true;}
if(typeof module!=="undefined")module.exports={camRed:camRed,camRedPaso:camRedPaso,camPasoRed:camPasoRed,camRasgos:camRasgos};
