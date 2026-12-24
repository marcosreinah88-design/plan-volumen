/* ===== «Cómo hacerlo»: modelo 3D animado de cada ejercicio de gym (23 dic 2026, pedido de Marcos: "un modelo por cada ejercicio de gym
   y una tarjeta que diga cómo hacerlo y ahí es cuando te sale el modelo", como en Hevy pero propio).
   - El cuerpo es ex/cuerpo.json (malla libre CC0 de MakeHuman, la arma src/modelo/malla.py) y los movimientos ex/modelos.json (los arma
     src/modelo/armar.js con src/modelo/ejercicios.js y pasos.js). Nada se baja al abrir la app: se piden al tocar «Cómo hacerlo».
   - Aquí: 1) mdPose(), cuentas puras: de unas pocas medidas (dónde va la cadera, la mano, el codo) saca los 28 huesos y el equipo;
     2) mdVista(), el dibujo con WebGL sin librerías; 3) la hoja. Prueba: tests/modelo.test.js. ===== */
var MDL=(function(){
/* --- vectores y giros --- */
function mV(a,b,k){return [a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];}
function mR(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]];}
function mD(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
function mX(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
function mL(a){return Math.sqrt(mD(a,a));}
function mN(a){var l=mL(a)||1;return [a[0]/l,a[1]/l,a[2]/l];}
function mPerp(a,d){return mN(mV(a,d,-mD(a,d)));} /* a sin su parte en d */
function qM(a,b){return [a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];}
function qE(e,g){var r=g*Math.PI/360,s=Math.sin(r);return [e[0]*s,e[1]*s,e[2]*s,Math.cos(r)];}
function qV(q,v){var t=mX(q,v),u=mX(q,[t[0]+q[3]*v[0],t[1]+q[3]*v[1],t[2]+q[3]*v[2]]);return mV(v,u,2);}
function qI(q){return [-q[0],-q[1],-q[2],q[3]];}
function qEu(r){return qM(qM(qE([0,1,0],r[1]||0),qE([1,0,0],r[0]||0)),qE([0,0,1],r[2]||0));} /* [adelante, giro, de lado] */
function qAB(a,b){var c=mX(a,b),w=1+mD(a,b);if(w<1e-5){c=mX(a,Math.abs(a[0])<.8?[1,0,0]:[0,1,0]);w=0;}var l=Math.sqrt(mD(c,c)+w*w);return [c[0]/l,c[1]/l,c[2]/l,w/l];}
function qSl(a,b,t){var d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3],s=d<0?-1:1,o=[0,0,0,0],l=0,i;for(i=0;i<4;i++){o[i]=a[i]*(1-t)+b[i]*s*t;l+=o[i]*o[i];}l=Math.sqrt(l)||1;return o.map(function(x){return x/l;});}
function qNo(q){var l=Math.sqrt(q[0]*q[0]+q[1]*q[1]+q[2]*q[2]+q[3]*q[3])||1;return [q[0]/l,q[1]/l,q[2]/l,q[3]/l];}
/* giro que lleva los ejes (x1,y1) a (x2,y2); los dos pares, perpendiculares */
function qF(x1,y1,x2,y2){var q=qAB(x1,x2),y=qV(q,y1),c=mX(y,y2),a=Math.atan2(mD(c,x2),mD(y,y2));return qM(qE(x2,a*180/Math.PI),q);}

/* --- esqueleto en reposo, a partir de cuerpo.json --- */
function mdHuesos(C){var J=C.j,S={J:J,ag:C.ag,l:{}};
  ["L","R"].forEach(function(s){var a=J["bra1"+s],b=J["ant1"+s],c=J["mano"+s],h=J["mus1"+s],k=J["pant"+s],t=J["pie"+s],o={};
    o.ru=mN(mR(b,a));o.rf=mN(mR(c,b));o.rh=mN(mX(o.ru,o.rf));o.a1=mL(mR(b,a));o.a2=mL(mR(c,b));
    o.mu=mN(mR(k,h));o.mf=mN(mR(t,k));o.mhu=mPerp([1,0,0],o.mu);o.mhf=mPerp([1,0,0],o.mf);o.m1=mL(mR(k,h));o.m2=mL(mR(t,k));S.l[s]=o;});
  return S;}
function mdMez(a,b,t){if(b===undefined)return a;if(a===undefined)return b;if(typeof a==="number")return a+(b-a)*t;if(typeof a==="string")return a;
  if(Array.isArray(a))return a.map(function(x,i){return mdMez(x,b[i],t);});
  var o={},k;for(k in a)o[k]=mdMez(a[k],b[k],t);for(k in b)if(!(k in a))o[k]=b[k];return o;}
/* D.cic: movimiento seguido (correr, nadar, pegarle a la pelota) que pasa por todas las poses sin pararse; la pelota (q) va derecho de una a otra */
function mdFlu(z,a,b,c,t,q){if(b===undefined)return a;if(a===undefined)return b;if(typeof a==="number"){if(q)return a+(b-a)*t;if(typeof z!=="number")z=a;if(typeof c!=="number")c=b;return .5*(2*a+(b-z)*t+(2*z-5*a+4*b-c)*t*t+(3*a-z-3*b+c)*t*t*t);}
  if(typeof a==="string")return a;z=z||a;c=c||b;if(Array.isArray(a))return a.map(function(x,i){return mdFlu(z[i],x,b[i],c[i],t,q);});
  var o={},k;for(k in a){if(k==="h"&&a.h&&b.h&&z.h&&c.h){var hb=mdLado(b.h,a.h);o.h=mdFlu(mdLado(z.h,a.h),a.h,hb,mdLado(c.h,hb),t);}else o[k]=mdFlu(z[k],a[k],b[k],c[k],t,q||k==="q");}for(k in b)if(!(k in a))o[k]=b[k];return o;}
function mdLado(q,a){return q[0]*a[0]+q[1]*a[1]+q[2]*a[2]+q[3]*a[3]<0?[-q[0],-q[1],-q[2],-q[3]]:q;}
function mdEsp(o){var r={},k;for(k in o)r[k]=o[k];["t","k","g","u","l","d"].forEach(function(q){if(r[q])r[q]=[-r[q][0],r[q][1],r[q][2]];});return r;}
/* dos huesos: de A a T con largos l1,l2 y el codo o la rodilla hacia k; regresa [dirección 1, dirección 2, bisagra] */
function mdDos(A,T,l1,l2,k){var d=mR(T,A),L=mL(d),n=mN(d);L=Math.max(Math.abs(l1-l2)*1.02,Math.min(L,(l1+l2)*.9995));
  var c=(l1*l1+L*L-l2*l2)/(2*l1*L),s=Math.sqrt(Math.max(0,1-c*c)),p=mPerp(k,n),u=[0,1,2].map(function(i){return n[i]*c+p[i]*s;}),
    e=[0,1,2].map(function(i){return u[i]*l1;}),f=mN(mR([n[0]*L,n[1]*L,n[2]*L],e));return [u,f,mN(mX(p,n))];}
/* brazo.h y brazo.tw = giro de la mano y del antebrazo ya calculados (movimientos seguidos): se mezcla sin que la mano se voltee de golpe */
/* pose P (ya mezclada) → huesos: b[nombre]={q,p}; mano: centro del agarre, eje y palma */
function mdPose(S,P){var J=S.J,B={},M={};
  function pon(n,q,p){B[n]={q:q,p:p};return B[n];}
  function pt(b,v){return mV(b.p,qV(b.q,mR(v,J[b.n]||v)),1);}
  function hijo(n,pad,q){var o=pon(n,q,mV(B[pad].p,qV(B[pad].q,mR(J[n],J[pad])),1));return o;}
  function en(b,v){return mV(B[b].p,qV(B[b].q,mR(v,J[b])),1);}
  var qp=qEu(P.r||[0,0,0]);pon("pelvis",qp,P.p);
  var c=P.c||[0,0,0],n=P.n||[0,0,0],q=qp,W=[.3,.35,.35];
  ["esp1","esp2","pecho"].forEach(function(b,i){q=qM(q,qEu([c[0]*W[i],c[2]*W[i],c[1]*W[i]]));hijo(b,i?["esp1","esp2"][i-1]:"pelvis",q);});
  ["cuello","cabeza"].forEach(function(b,i){q=qM(q,qEu([n[0]*.5,n[2]*.5,n[1]*.5]));hijo(b,i?"cuello":"pecho",q);});
  var qc=B.pecho.q;
  ["L","R"].forEach(function(s){var sg=s==="L"?1:-1,o=S.l[s],a=P["b"+s]||(P.b?(s==="L"?P.b:mdEsp(P.b)):{u:[.12*sg,-1,.02],k:[0,0,1],e:8,g:[-.3*sg,0,1]});
    var tq=a.m==="t"?qc:a.m==="p"?qp:null,fr=function(v){return tq?qV(tq,v):v;};
    var A0=S.ag[s],T=a.t?(a.m==="t"?en("pecho",a.t):a.m==="p"?en("pelvis",a.t):a.t):null,g=a.h?qV(qNo(a.h),A0.e):mN(fr(a.g||[-sg,0,0])),kp=mN(fr(a.k||[0,0,-1]));
    var A=S.ag[s],Hn="mano"+s,u=a.u?mN(fr(a.u)):null,f,h,sh,qh,w,cl,it;
    for(it=0;it<12;it++){
      var ul=u?qV(qI(qc),u):[sg*.4,-.9,.1],el=Math.acos(Math.max(-1,Math.min(1,-ul[1])))*180/Math.PI,x=a.c||[0,0];
      /* la clavícula acompaña al brazo: sube con el brazo arriba y se adelanta o se atrasa */
      cl=qM(qE([0,1,0],-sg*(ul[2]*13+x[1])),qE([0,0,1],sg*(Math.max(0,Math.min(1,(el-35)/145))*27-3+x[0])));
      hijo("clav"+s,"pecho",qM(qc,cl));sh=mV(B["clav"+s].p,qV(B["clav"+s].q,mR(J["bra1"+s],J["clav"+s])),1);
      if(T){if(!w)w=T;var r=mdDos(sh,w,o.a1,o.a2,kp);u=r[0];f=r[1];h=r[2];}
      else{var kk=mPerp(kp,u),e=(a.e||0)*Math.PI/180;f=[0,1,2].map(function(i){return u[i]*Math.cos(e)+kk[i]*Math.sin(e);});h=mN(mX(u,kk));}
      var ld=a.l?mPerp(fr(a.l),g):mPerp(f,g);qh=a.h?qNo(a.h):qF(A.e,A.l,g,ld);if(a.w)qh=qM(qE(g,a.w*(mD(mX(g,ld),qV(qh,A.p))>0?1:-1)),qh);
      if(T){var wn=mR(T,qV(qh,mR(A.c,J[Hn])));w=it<11?mV(w,mR(wn,w),it?.7:1):w;}else if(it>1)break;}
    var qu=qF(o.ru,o.rh,u,h),qs=qM(qAB(qV(B["clav"+s].q,o.ru),u),B["clav"+s].q),qf=qF(o.rf,o.rh,f,h);
    pon("bra1"+s,qSl(qs,qu,.45),sh);hijo("bra2"+s,"bra1"+s,qu);B["bra2"+s].p=mV(sh,qV(qu,mR(J["bra2"+s],J["bra1"+s])),1);
    var co=mV(sh,u,o.a1);pon("ant1"+s,qf,co);var mu=mV(co,f,o.a2);
    /* el giro de la palma se reparte en el antebrazo */
    var q0=qM(qh,qI(qF(A.e,A.l,mPerp(qV(qf,A.e),f),f))),tw=2*Math.atan2(q0[0]*f[0]+q0[1]*f[1]+q0[2]*f[2],q0[3])*180/Math.PI;if(tw>180)tw-=360;if(tw<-180)tw+=360;if(a.tw!==undefined)tw=a.tw;
    pon("ant2"+s,qM(qE(f,tw*.6),qf),mV(co,qV(qf,mR(J["ant2"+s],J["ant1"+s])),1));pon(Hn,qh,mu);
    M[s]={c:mV(mu,qV(qh,mR(A.c,J[Hn])),1),e:qV(qh,A.e),l:qV(qh,A.l),p:qV(qh,A.p),err:T?mL(mR(mV(mu,qV(qh,mR(A.c,J[Hn])),1),T)):0,codo:co,hombro:sh,tw:tw,ab:a.ab?1:0};
    /* pierna */
    var l=P["l"+s]||(P.l?(s==="L"?P.l:mdEsp(P.l)):{u:[.06*sg,-1,0],k:[0,0,-1],e:2,f:0});
    tq=l.m==="p"?qp:null;hijo("mus1"+s,"pelvis",qp);var cp=B["mus1"+s].p,lu,lf,lh,Tp=l.t&&(tq?en("pelvis",l.t):l.t);
    if(Tp){var kd=mN(fr(l.k||[0,0,1])),z=mdDos(cp,Tp,o.m1,o.m2,kd);lu=z[0];lf=z[1];lh=z[2];lh=[-lh[0],-lh[1],-lh[2]];lh=mN(mX(lu,lf));if(mL(mX(lu,lf))<.02)lh=mN(mX(lu,[-kd[0],-kd[1],-kd[2]]));}
    else{lu=mN(fr(l.u));var lk=mPerp(fr(l.k||[0,0,-1]),lu),le=(l.e||0)*Math.PI/180;lf=[0,1,2].map(function(i){return lu[i]*Math.cos(le)+lk[i]*Math.sin(le);});lh=mN(mX(lu,lk));}
    var qm=qF(o.mu,o.mhu,lu,mPerp(lh,lu)),qms=qM(qAB(qV(qp,o.mu),lu),qp),qn=qF(o.mf,o.mhf,lf,mPerp(lh,lf)),ro=mV(cp,lu,o.m1),to=mV(ro,lf,o.m2);
    B["mus1"+s].q=qSl(qms,qm,.5);pon("mus2"+s,qm,mV(cp,qV(qm,mR(J["mus2"+s],J["mus1"+s])),1));pon("pant"+s,qn,ro);
    var qt;if(l.d){var dd=mN(fr(l.d));qt=qF([0,0,1],[1,0,0],dd,mPerp(lh,dd));}else qt=qM(qn,qE([1,0,0],l.f||0));
    pon("pie"+s,qt,to);hijo("dedo"+s,"pie"+s,qM(qt,qE([1,0,0],-(l.o||0))));M["t"+s]=l.t?mL(mR(to,Tp)):0;});
  M.en=en;return {b:B,m:M};}
/* --- equipo: puntos y piezas --- */
function mdPt(X,P,r){if(Array.isArray(r))return r;if(typeof r==="string"){
    if(r==="mL"||r==="mR")return X.m[r[1]].c;if(r==="mm")return mV(X.m.L.c,mR(X.m.R.c,X.m.L.c),.5);if(r[0]==="$")return P.q[r.slice(1)];return X.b[r].p;}
  if(r.m){var h=X.m[r.m];return mV(mV(mV(h.c,h.e,r.v[0]),h.l,r.v[1]),h.p,r.v[2]);} /* punto que se mueve con la mano: [hacia el pulgar, hacia los dedos, hacia la palma] */
  var b=r.h?X.m.en(r.h,r.v):mdPt(X,P,r.de);if(r.a)b=mV(b,mR(mdPt(X,P,r.a),b),r.k);return r.o?mV(b,r.o,1):b;}
var MD_COL={hie:[.62,.66,.71],osc:[.20,.22,.26],goma:[.13,.14,.17],pad:[.24,.28,.36],mar:[.50,.55,.61],azul:[.27,.42,.85],cable:[.30,.33,.38],piso:[.33,.36,.40],blan:[.88,.89,.90],nar:[.84,.44,.16],ama:[.93,.80,.32],lima:[.78,.86,.24],roj:[.74,.20,.20],agua:[.32,.62,.80],mad:[.62,.47,.32],tap:[.30,.42,.50]};
/* piezas que se dibujan: c = cilindro (a, b, radio), x = caja acolchada (a, b, ancho, alto, hacia arriba) */
function mdPiezas(E,X,P,f){var L=[];
  function cil(a,b,r,c){L.push({f:"c",a:a,b:b,r:r,c:c});}
  (E||[]).forEach(function(e){var a,b,x,k;
    if(e.k==="c")cil(mdPt(X,P,e.a),mdPt(X,P,e.b),e.r,e.c||"mar");
    else if(e.k==="x")L.push({f:"x",a:mdPt(X,P,e.a),b:mdPt(X,P,e.b),w:e.w,h:e.h,u:e.uh?qV(X.b[e.uh].q,e.u||[0,1,0]):e.u||[0,1,0],c:e.c||"pad"});
    else if(e.k==="bar"){a=e.en?mdPt(X,P,e.en):mdPt(X,P,"mm");x=e.ej?mN(e.ej==="m"?mR(X.m.L.c,X.m.R.c):e.ejh?qV(X.b[e.ejh].q,e.ej):e.ej):[1,0,0];k=(e.l||1.9)/2;
      cil(mV(a,x,-k),mV(a,x,k),.0135,"hie");
      if(e.d)[-1,1].forEach(function(s){if(e.uno&&s!==e.uno)return;var q=k-(e.s||.17);cil(mV(a,x,s*(q-.02)),mV(a,x,s*k),.024,"hie");cil(mV(a,x,s*q),mV(a,x,s*(q+.05)),e.d,"osc");cil(mV(a,x,s*(q-.004)),mV(a,x,s*(q+.054)),e.d*.42,"mar");});}
    else if(e.k==="man")(e.m||"LR").split("").forEach(function(s){a=X.m[s].c;x=X.m[s].e;k=e.d||.055;cil(mV(a,x,-.075),mV(a,x,.075),.014,"hie");
      [-1,1].forEach(function(t){cil(mV(a,x,t*.062),mV(a,x,t*.135),k,"osc");cil(mV(a,x,t*.135),mV(a,x,t*.142),k*.72,"mar");});});
    else if(e.k==="man1"){a=mdPt(X,P,e.en||"mm");x=mN(e.ejh?qV(X.b[e.ejh].q,e.ej):e.ej||[0,1,0]);k=e.d||.062;cil(mV(a,x,-.075),mV(a,x,.075),.015,"hie");
      [-1,1].forEach(function(t){cil(mV(a,x,t*.07),mV(a,x,t*.16),k,"osc");cil(mV(a,x,t*.16),mV(a,x,t*.167),k*.72,"mar");});}
    else if(e.k==="asa")(e.m||"LR").split("").forEach(function(s){a=X.m[s].c;x=X.m[s].e;b=mdPt(X,P,e.a);cil(mV(a,x,-.06),mV(a,x,.06),.013,"hie");var v=mN(mR(b,a)),j=mV(a,v,.10);
      cil(mV(a,x,-.055),j,.004,"cable");cil(mV(a,x,.055),j,.004,"cable");cil(j,b,.005,"cable");});
    else if(e.k==="cuerda"){b=mdPt(X,P,e.a);a=mdPt(X,P,"mm");var v=mN(mR(b,a)),j=e.j?mdPt(X,P,e.j):mV(a,v,e.l||.14);["L","R"].forEach(function(s){var m=X.m[s].c,y=X.m[s].e,g=mD(y,mR(j,m))>0?1:-1;
      cil(mV(m,y,-g*.06),mV(m,y,g*.05),.012,"goma");cil(mV(m,y,g*.05),j,.010,"goma");cil(mV(m,y,-g*.075),mV(m,y,-g*.055),.020,"goma");});cil(j,b,.005,"cable");}
    /* pelota: en P.q[n]; q[n+"h"] = 1 la lleva en la mano (e.m) y q[n+"v"] = 0 la esconde (cuando ya se fue) */
    else if(e.k==="bola"){k=e.n||"b";if(P.q&&P.q[k+"v"]<.5)return;a=P.q&&P.q[k];b=e.m&&mdPt(X,P,{m:e.m,v:e.v||[0,.03,e.r]});x=P.q&&P.q[k+"h"];a=!a?b:b&&x?mV(a,mR(b,a),Math.max(0,Math.min(1,x))):a;L.push({f:"x",a:mV(a,[1,0,0],-e.r),b:mV(a,[1,0,0],e.r),w:e.r*2,h:e.r*2,ro:e.r,u:[0,1,0],c:e.c||"blan"});}
    /* raqueta en la mano e.m: e.pad = la de pádel, más corta y gruesa */
    else if(e.k==="raq"){var pt=function(u,w){return mdPt(X,P,{m:e.m||"R",v:[u,0,w||0]});},co=e.pad?[.17,.125,.018]:[.40,.135,.010];cil(pt(-.07),pt(.11),.016,"goma");cil(pt(.11),pt(co[0]+.02),.012,"osc");cil(pt(co[0]+co[1],-co[2]),pt(co[0]+co[1],co[2]),co[1],e.pad?"azul":"osc");cil(pt(co[0]+co[1],-co[2]-.002),pt(co[0]+co[1],co[2]+.002),co[1]*.88,e.pad?"osc":"blan");}
    /* rayas del piso (o del agua) que pasan hacia atrás: da la idea de avanzar. e.v = metros por vuelta, e.d = rumbo, e.y = altura */
    else if(e.k==="paso"){x=e.d||[0,0,1];b=mN(mX([0,1,0],x));var se=e.sep||e.v/Math.max(1,Math.round(Math.abs(e.v)/.7)),la=e.la||1.5;for(k=-2;k<=2;k++){var z=k*se-((((f||0)*e.v)%se)+se)%se+se/2;if(Math.abs(z)>la*.9)continue;a=mV([e.x||0,e.y||.006,e.z||0],x,z);L.push({f:"x",a:mV(a,b,-(e.w||.45)),b:mV(a,b,e.w||.45),w:.035,h:.008,u:[0,1,0],c:e.c||"piso",pl:1});}}
  });return L;}
/* completa las poses: en el archivo, de la segunda en adelante solo viene lo que cambia */
function mdAbre(D){var A=D.k[0];["r","c","n"].forEach(function(q){if(!A[q])A[q]=[0,0,0];});D.k=D.k.map(function(P,i){if(!i)return P;var o={},k;for(k in A)o[k]=A[k];for(k in P)o[k]=P[k];return o;});return D;}
/* tiempo → pose: def.k = poses (con via:1, puntos de un mismo recorrido de ida y vuelta); def.s = segundos de cada tramo; regresa [pose, avance 0–1 hacia la pose que hace fuerza] */
function mdCuadro(D,s){var z0;if(D.cic){z0=D.s.reduce(function(a,b){return a+b;},0);s=((s%z0)+z0)%z0;for(var c=0,u=s,m0=D.k.length;c<m0-1&&u>=D.s[c];c++)u-=D.s[c];
    return {P:mdFlu(D.k[(c+m0-1)%m0],D.k[c],D.k[(c+1)%m0],D.k[(c+2)%m0],Math.min(1,u/D.s[c])),i:0,x:1,f:s/z0};}
  if(D.via){var m=D.k.length-1,q=mdCuadro({k:[{v:0},{v:1}],s:D.s},s),z=Math.min(q.P.v*m,m-1e-6),j=Math.floor(z);return {P:mdMez(D.k[j],D.k[j+1],z-j),i:q.i,x:q.x};}
  var n=D.k.length,T=D.s,i,t=0,tot=T.reduce(function(a,b){return a+b;},0);s=((s%tot)+tot)%tot;
  for(i=0;i<n;i++){if(s<t+T[i])break;t+=T[i];}i=Math.min(i,n-1);
  var x=(s-t)/T[i],p=.12,y=Math.max(0,Math.min(1,(x-p/2)/(1-p)));y=y*y*(3-2*y);
  return {P:mdMez(D.k[i],D.k[(i+1)%n],y),i:i,x:y};}
/* --- dibujo con WebGL (sin librerías) --- */
function mdB64(s,T){var b=atob(s),u=new Uint8Array(b.length),i;for(i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer);}
/* datos del cuerpo listos para la tarjeta gráfica: puntos con mano abierta o cerrada, normales y colores según los músculos */
function mdMalla(C){var p=mdB64(C.p,Int16Array),g=mdB64(C.g,Int16Array),n=C.n,A=new Float32Array(n*3),i;for(i=0;i<n*3;i++)A[i]=p[i]/10000;var G=new Float32Array(A);for(i=0;i<C.nh*3;i++)G[i]=g[i]/10000;
  return {n:n,ab:A,ce:G,t:mdB64(C.t,Uint16Array),b:mdB64(C.b,Uint8Array),w:mdB64(C.w,Uint8Array),m:mdB64(C.m,Uint8Array),mw:mdB64(C.mw,Uint8Array),c:mdB64(C.c,Uint8Array),fu:mdB64(C.fu,Int16Array),fv:mdB64(C.fv,Int16Array),fk:C.fk};}
function mdNorm(P,T){var N=new Float32Array(P.length),i,k;for(i=0;i<T.length;i+=3){var a=T[i]*3,b=T[i+1]*3,c=T[i+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],
    x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;[a,b,c].forEach(function(q){N[q]+=x;N[q+1]+=y;N[q+2]+=z;});}
  for(i=0;i<N.length;i+=3){k=Math.sqrt(N[i]*N[i]+N[i+1]*N[i+1]+N[i+2]*N[i+2])||1;N[i]/=k;N[i+1]/=k;N[i+2]/=k;}return N;}
var MD_LUZ="vec3 vv=normalize(V);vec3 L=normalize(vec3(vv.x*.75+vv.z*.45,.85,vv.z*.75-vv.x*.45));vec3 n=normalize(N);float d=dot(n,L)*.5+.5;float r=pow(1.-max(dot(n,normalize(V)),0.),3.);";
var MD_VC="attribute vec3 p,n;attribute vec4 b,w;attribute vec4 c;attribute vec4 f;uniform vec4 Q[56];uniform mat4 M;uniform vec3 E;uniform mediump float S;uniform float F;varying vec3 N,V;varying vec4 C;varying vec4 D;"+
  "vec3 gi(vec4 q,vec4 t,vec3 p){return p+2.*cross(q.xyz,cross(q.xyz,p)+q.w*p)+2.*(q.w*t.xyz-t.w*q.xyz+cross(q.xyz,t.xyz));}"+
  "void main(){D=f;vec3 h=p+n*smoothstep(.3,.9,c.x)*(-.001+.0055*F),li=vec3(0.);float ho=0.;  /* h: se hincha al hacer fuerza */ vec4 r=vec4(0.),d=vec4(0.),q0=Q[int(b.x)*2];for(int i=0;i<4;i++){float k=i==0?w.x:i==1?w.y:i==2?w.z:w.w;float bi=i==0?b.x:i==1?b.y:i==2?b.z:b.w;int j=int(bi)*2;vec4 q=Q[j];li+=gi(q,Q[j+1],h)*k;if(bi>5.5&&bi<8.5||bi>16.5&&bi<19.5)ho+=k;  /* hombro: huesos 6 a 8 y 17 a 19 */ if(dot(q,q0)<0.)k=-k;r+=q*k;d+=Q[j+1]*k;}"+
  "float l=length(r);r/=l;d/=l;vec3 v=mix(gi(r,d,h),li,.65*min(1.,ho*5.));  /* en el hombro se mezcla con el promedio simple: solo con el otro, la axila se hacía bola */ "+
  "N=n+2.*cross(r.xyz,cross(r.xyz,n)+r.w*n);V=E-v;C=c;if(S>.5){v.xz-=vec2(.30,.42)*max(v.y,0.);v.y=.004;}gl_Position=M*vec4(v,1.);}";
/* músculo: D.x cruza las fibras y D.y las recorre; en cada entero hay un surco o un tendón, y D.z cuenta las fibras. De ahí salen el vientre
   abultado, las estrías y la orilla. Sin OES_standard_derivatives se queda el color con sus surcos, sin relieve */
var MD_LADO=["pec","dL","bic","ant","tri","obl","rom","lum","glu","adu","sol"];  /* vecinos con signo contrario, para que la unión salga pareja */
var MD_FC="#extension GL_OES_standard_derivatives : enable\nprecision highp float;varying vec3 N,V;varying vec4 C;varying vec4 D;uniform mediump float S;uniform float F;uniform vec4 K;uniform vec3 P,G,O,Z;"+
  "float az(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(az(i),az(i+vec2(1.,0.)),f.x),mix(az(i+vec2(0.,1.)),az(i+vec2(1.,1.)),f.x),f.y);}"+
  "void main(){if(S>.5){gl_FragColor=K;return;}float ju=smoothstep(.0,.30,abs(D.w)),w1=1.,w2=1.;\n"+
  /* cerca se ven las fibras finas; lejos, solo los haces: así no parpadea */
  "#ifdef GL_OES_standard_derivatives\nfloat fw=fwidth(D.z);w1=1.-smoothstep(.30,.80,fw);w2=1.-smoothstep(.09,.24,fw);\n#endif\n"+
  "w1*=ju;w2*=ju;float zz=D.z+.55*(ru(vec2(D.z*.35,D.y*5.))-.5)*2.,ha=ru(vec2(zz*1.15+7.,D.y*2.2)),fb=ru(vec2(zz*4.3,D.y*7.)),fa=abs(fract(zz)-.5)*2.;float pe=smoothstep(.72,1.,fa)*w1;"+
  "float bo=(ru(vec2(D.z*1.1,D.y*9.))-.5)*.10*ju,o=smoothstep(.46,.54,C.z),t=smoothstep(.46,.54,C.w),m=smoothstep(.30,.44,C.x+bo),s=smoothstep(.30,.44,C.y+bo)*(1.-m),q=max(m,s);"+
  "vec2 e=.5-abs(fract(D.xy)-.5);float su=mix(.75,smoothstep(-.02,.16,e.x),ju),ey=e.y+(ha-.5)*.12*w1,te=mix(.55,smoothstep(.05,.22,ey),ju),vi=mix(.55,sqrt(smoothstep(.0,.5,e.x)*smoothstep(-.06,.42,e.y)),ju),or=smoothstep(.30,.72,max(C.x,C.y));vec3 n0=normalize(N);\n"+
  "#ifdef GL_OES_standard_derivatives\nfloat h=q*(or*.0022+vi*.0050*(.7+.5*F)+((1.-fa*fa)*.00022+(ha-.5)*.00030)*w1+(fb-.5)*.00012*w2);vec3 dx=-dFdx(V),dy=-dFdy(V),a1=cross(dy,n0),a2=cross(n0,dx);float dt=dot(dx,a1);n0=normalize(abs(dt)*n0-sign(dt)*(dFdx(h)*a1+dFdy(h)*a2));\n#endif\n"+
  MD_LUZ.replace("normalize(N)","n0")+
  /* carne: más oscura entre haces y en los surcos, con vetas claras de tejido y tendón marfil que entra entre las fibras */
  "vec3 mu=mix(P*vec3(.50,.36,.38),P*vec3(1.12,1.25,1.22),vi*.75+.25*or);mu*=1.+((ha-.5)*.42)*w1+((fb-.5)*.30)*w2;mu=mix(mu,vec3(.80,.56,.50),pe*.22);mu*=mix(.58,1.,su)*(.62+.38*or);"+
  "mu=mix(vec3(.88,.84,.78)*(.86+.16*fb*w2+.10*ha),mu,mix(.14,1.,te));mu*=.94+.12*F;"+
  "vec3 a=mix(G,mu,m);a=mix(a,mix(G,mu,.45),s);a=mix(mix(a,mix(O,a,.10+.80*max(m,s*.6)),o),Z,t);"+
  "float b=max(dot(n,normalize(L+vv)),0.),br=m*(1.-.6*o)*(.7+.6*(fb-.5)*w2);vec3 c=a*(.36+.80*d*d)+vec3(.10)*r*(1.-.4*m)+vec3(1.,.93,.90)*br*(.10*pow(b,12.)+.20*pow(b,60.));gl_FragColor=vec4(c,1.);}";
var MD_VP="attribute vec3 p,n;uniform mat4 M;uniform vec3 A,X,Y,W,H,E;uniform float R;uniform mediump float S;varying vec3 N,V;void main(){vec3 q=R<0.?p*H:sign(p)*max(H-R,vec3(0.))+n*min(vec3(R),H);vec3 v=A+X*q.x+Y*q.y+W*q.z;"+
  "N=X*n.x+Y*n.y+W*n.z;V=E-v;if(S>.5){v.xz-=vec2(.30,.42)*max(v.y,0.);v.y=.004;}gl_Position=M*vec4(v,1.);}";
var MD_FP="precision mediump float;varying vec3 N,V;uniform float S;uniform vec4 K;uniform vec3 G;void main(){if(S>.5){gl_FragColor=K;return;}"+MD_LUZ+"gl_FragColor=vec4(G*(.42+.72*d*d)+vec3(.12)*r+vec3(.16)*pow(max(dot(n,normalize(L+normalize(V))),0.),28.),1.);}";
var MD_VS="attribute vec2 p;uniform mat4 M;uniform vec3 A;varying vec2 u;void main(){u=p;gl_Position=M*vec4(A.x+p.x*A.y,0.,A.z+p.y*A.y,1.);}";
var MD_FS="precision mediump float;varying vec2 u;uniform vec4 K;void main(){float a=1.-smoothstep(.55,1.,length(u));gl_FragColor=vec4(K.rgb*K.a*a,K.a*a);}";
function mdMat(ojo,mira,asp,fov){var f=mN(mR(mira,ojo)),s=mN(mX(f,[0,1,0])),u=mX(s,f),t=1/Math.tan(fov/2),n=.1,F=30,k=(F+n)/(n-F),j=2*F*n/(n-F),a=t/asp;
  return new Float32Array([a*s[0],t*u[0],-f[0]*k,f[0],a*s[1],t*u[1],-f[1]*k,f[1],a*s[2],t*u[2],-f[2]*k,f[2],-a*mD(s,ojo),-t*mD(u,ojo),mD(f,ojo)*k+j,-mD(f,ojo)]);}
/* caja con orillas redondas: cada cara es una cuadrícula; los puntos de en medio van repetidos con signo contrario */
function mdCaja(){var g=[-1,-.55,-.001,.001,.55,1],P=[],N=[],T=[],a,i,j;for(a=0;a<6;a++){var s=a<3?1:-1,x=a%3,y=(x+1)%3,z=(x+2)%3,o=P.length/3;
    for(i=0;i<6;i++)for(j=0;j<6;j++){var v=[0,0,0];v[x]=s;v[y]=g[i];v[z]=g[j];var c=v.slice(),k=mN(v);P.push(c[0],c[1],c[2]);N.push(k[0],k[1],k[2]);}
    for(i=0;i<5;i++)for(j=0;j<5;j++){var q=o+i*6+j;if(s>0)T.push(q,q+6,q+7,q,q+7,q+1);else T.push(q,q+7,q+6,q,q+1,q+7);}}
  return {p:P,n:N,t:T};}
function mdCil(){var P=[],N=[],T=[],k=20,i,s;for(i=0;i<=k;i++){var a=i/k*2*Math.PI,c=Math.cos(a),d=Math.sin(a);P.push(1,c,d,-1,c,d);N.push(0,c,d,0,c,d);if(i<k)T.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);}
  [1,-1].forEach(function(q){var o=P.length/3;P.push(q,0,0);N.push(q,0,0);for(i=0;i<=k;i++){var a=i/k*2*Math.PI;P.push(q,Math.cos(a),Math.sin(a));N.push(q,0,0);if(i<k)T.push(o,o+1+i,o+2+i);}});return {p:P,n:N,t:T};}
/* vista en un <canvas>: poner(def,músculos,colores), pinta(segundo). null si el equipo no tiene WebGL */
function mdVista(cv,C,S){
  var gl=null;try{gl=cv.getContext("webgl",{antialias:true,alpha:true,premultipliedAlpha:true});}catch(e){}if(gl)gl.getExtension("OES_standard_derivatives");if(!gl||gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS)<70)return null;
  function prog(v,f){var p=gl.createProgram();[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].forEach(function(x){var s=gl.createShader(x[0]);gl.shaderSource(s,x[1]);gl.compileShader(s);gl.attachShader(p,s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)&&typeof console!=="undefined")console.warn(gl.getShaderInfoLog(s));});
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){if(typeof console!=="undefined")console.warn(gl.getProgramInfoLog(p));return null;}var o={p:p,u:{},a:{}},i,n;n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(i=0;i<n;i++){var u=gl.getActiveUniform(p,i).name;o.u[u.replace("[0]","")]=gl.getUniformLocation(p,u);}
    n=gl.getProgramParameter(p,gl.ACTIVE_ATTRIBUTES);for(i=0;i<n;i++){var t=gl.getActiveAttrib(p,i).name;o.a[t]=gl.getAttribLocation(p,t);}return o;}
  var PC=prog(MD_VC,MD_FC),PP=prog(MD_VP,MD_FP),PS=prog(MD_VS,MD_FS);if(!PC||!PP||!PS)return null;
  function buf(d,t){var b=gl.createBuffer();gl.bindBuffer(t||gl.ARRAY_BUFFER,b);gl.bufferData(t||gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);return b;}
  function at(p,n,b,k,t,nr){if(p.a[n]===undefined)return;gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(p.a[n]);gl.vertexAttribPointer(p.a[n],k,t||gl.FLOAT,!!nr,0,0);}
  var Y=mdMalla(C),bB=buf(Y.b),bW=buf(Y.w),bT=buf(Y.t,gl.ELEMENT_ARRAY_BUFFER),bP=null,bN=null,bC=null,bF=null,
    G={x:mdCaja(),c:mdCil()};["x","c"].forEach(function(k){G[k]={p:buf(new Float32Array(G[k].p)),n:buf(new Float32Array(G[k].n)),t:buf(new Uint16Array(G[k].t),gl.ELEMENT_ARRAY_BUFFER),k:G[k].t.length};});
  var bS=buf(new Float32Array([-1,-1,1,-1,-1,1,1,1]));
  var o={D:null,yaw:0,pit:.1,zoom:1,col:{mus:[.66,.19,.16],cuerpo:[.70,.73,.77],ropa:[.17,.20,.27],tenis:[.24,.27,.34],sombra:[0,0,0,.22],piso:[.5,.55,.6,.16]},perdido:false};
  cv.addEventListener("webglcontextlost",function(e){e.preventDefault();o.perdido=true;});
  o.poner=function(D,mp,ms){o.D=D;[bP,bN,bC,bF].forEach(function(b){if(b)gl.deleteBuffer(b);});
    var ab=D.ab,pts=ab?Y.ab:Y.ce,n=Y.n,c=new Float32Array(n*4),f=new Float32Array(n*4),i,j,ip=mp.map(function(k){return C.mus.indexOf(k);}),is=ms.map(function(k){return C.mus.indexOf(k);});
    bP=buf(pts);bN=buf(mdNorm(pts,Y.t));
    for(i=0;i<n;i++){var g=-1,gw=-1,g2=0;for(j=0;j<2;j++){var m=Y.m[i*2+j],w=Y.mw[i*2+j]/255,a=ip.indexOf(m)>=0,b=!a&&is.indexOf(m)>=0;if(a)c[i*4]=Math.max(c[i*4],w);else if(b)c[i*4+1]=Math.max(c[i*4+1],w);if(a||b){if(/^(rom|lum|brq|pecS)$/.test(C.mus[m]))w*=.5;if(b)w*=.4;if(w>gw){g2=Math.max(gw,0);gw=w;g=j;}else g2=Math.max(g2,w);}}
      j=Math.max(g,0);f[i*4]=Y.fu[i*2+j]/2000;f[i*4+1]=Y.fv[i*2+j]/2000;f[i*4+2]=f[i*4]*Y.fk[Y.m[i*2+j]];f[i*4+3]=(MD_LADO.indexOf(C.mus[Y.m[i*2+j]])<0?1:-1)*(g<0?1:(gw-g2)/(gw+g2+.001));  /* fibras del músculo que se ve en ese punto; la última pasa por 0 donde se juntan dos (los cuatro de arriba van debajo de su vecino, y el que ayuda, debajo del que trabaja) */c[i*4+2]=Y.c[i*2]/255;c[i*4+3]=Y.c[i*2+1]/255;}
    bC=buf(c);bF=buf(f);
    /* encuadre: esfera que cubre el cuerpo y el equipo en todas las poses */
    var lo=[9,9,9],hi=[-9,-9,-9],fij=[];function mete(p,r){for(var q=0;q<3;q++){lo[q]=Math.min(lo[q],p[q]-r);hi[q]=Math.max(hi[q],p[q]+r);}}
    D.k.forEach(function(P){var X=mdPose(S,P),k;for(k in X.b)mete(X.b[k].p,k==="cabeza"?.2:.09);mete(X.m.L.c,.07);mete(X.m.R.c,.07);(D.eq||[]).forEach(function(e){var fijo=e.k==="x"||e.k==="c"||e.k==="bola";mdPiezas([e],X,P).forEach(function(z){if(z.c==="cable"||z.pl)return;var r=z.f==="c"?z.r:Math.min(z.w,z.h)/2;if(fijo)fij.push([z.a,r],[z.b,r]);else{mete(z.a,r);mete(z.b,r);}});});});
    /* máquinas y poleas: cuentan solo en parte, para que la persona no se vea chiquita */
    var l0=lo.slice(),h0=hi.slice();fij.forEach(function(f){for(var q=0;q<3;q++){var k=q===1?.45:.6;lo[q]=Math.min(lo[q],l0[q]+(f[0][q]-f[1]-l0[q])*k);hi[q]=Math.max(hi[q],h0[q]+(f[0][q]+f[1]-h0[q])*k);}});
    if(D.enc){lo=D.enc[0];hi=D.enc[1];}
    lo[1]=Math.max(lo[1],-.02);o.cen=mV(lo,mR(hi,lo),.5);o.tam=mR(hi,lo);o.yaw=(D.cam?D.cam[0]:35)*Math.PI/180;o.pit=(D.cam&&D.cam[1]!=null?D.cam[1]:9)*Math.PI/180;o.zoom=1;};
  o.pinta=function(seg){if(o.perdido||!o.D)return;var W=cv.width,H=cv.height,q=mdCuadro(o.D,seg),X=mdPose(S,q.P),i,k;
    var f=.46,asp=W/H,cy=Math.cos(o.yaw),sy=Math.sin(o.yaw),an=Math.abs(cy)*o.tam[0]+Math.abs(sy)*o.tam[2],fo=Math.abs(sy)*o.tam[0]+Math.abs(cy)*o.tam[2],al=o.tam[1]*Math.cos(o.pit)+fo*Math.abs(Math.sin(o.pit)),
      dist=(Math.max(al/2,an/2/asp)/Math.tan(f/2)*1.02+fo*.26)/o.zoom,dir=[sy*Math.cos(o.pit),Math.sin(o.pit),cy*Math.cos(o.pit)],ojo=mV(o.cen,dir,dist);ojo[1]=Math.max(ojo[1],.06);var M=mdMat(ojo,o.cen,asp,f);
    var qs=new Float32Array(C.huesos.length*8);C.huesos.forEach(function(n,j){var b=X.b[n],r=b.q,J=C.j[n],t=mR(b.p,qV(r,J)),d=qM([t[0]*.5,t[1]*.5,t[2]*.5,0],r);for(k=0;k<4;k++){qs[j*8+k]=r[k];qs[j*8+4+k]=d[k];}});
    gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
    gl.useProgram(PS.p);gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.uniformMatrix4fv(PS.u.M,false,M);gl.uniform3f(PS.u.A,o.cen[0],Math.max(o.tam[0],o.tam[2])*.5+.55,o.cen[2]);gl.uniform4fv(PS.u.K,o.col.piso);for(i=0;i<6;i++)gl.disableVertexAttribArray(i);at(PS,"p",bS,2);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disable(gl.BLEND);gl.depthMask(true);
    var Z=mdPiezas(o.D.eq,X,q.P,q.f),s=o.col.sombra,ks=[s[0]*s[3],s[1]*s[3],s[2]*s[3],s[3]],pas;
    for(pas=1;pas>=0;pas--){
      gl.useProgram(PC.p);gl.uniformMatrix4fv(PC.u.M,false,M);gl.uniform3fv(PC.u.E,ojo);gl.uniform4fv(PC.u.Q,qs);gl.uniform1f(PC.u.S,pas);gl.uniform4fv(PC.u.K,ks);gl.uniform3fv(PC.u.P,o.col.mus);gl.uniform3fv(PC.u.G,o.col.cuerpo);gl.uniform3fv(PC.u.O,o.col.ropa);gl.uniform3fv(PC.u.Z,o.col.tenis);
      gl.uniform1f(PC.u.F,q.i===0?q.x:1-q.x);at(PC,"p",bP,3);at(PC,"n",bN,3);at(PC,"c",bC,4);at(PC,"f",bF,4);at(PC,"b",bB,4,gl.UNSIGNED_BYTE);at(PC,"w",bW,4,gl.UNSIGNED_BYTE,true);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bT);gl.drawElements(gl.TRIANGLES,Y.t.length,gl.UNSIGNED_SHORT,0);
      gl.useProgram(PP.p);gl.uniformMatrix4fv(PP.u.M,false,M);gl.uniform3fv(PP.u.E,ojo);gl.uniform1f(PP.u.S,pas);gl.uniform4fv(PP.u.K,ks);
      for(i=0;i<Z.length;i++){if(pas&&Z[i].pl)continue;var z=Z[i],g=G[z.f],d=mR(z.b,z.a),l=mL(d),x=l>1e-6?mN(d):[1,0,0],up=z.u||(Math.abs(x[1])<.9?[0,1,0]:[1,0,0]);if(Math.abs(mD(mN(up),x))>.98)up=Math.abs(x[2])<.9?[0,0,1]:[1,0,0];var y=mPerp(up,x),w=mX(x,y);
        gl.uniform3fv(PP.u.A,mV(z.a,d,.5));gl.uniform3fv(PP.u.X,x);gl.uniform3fv(PP.u.Y,y);gl.uniform3fv(PP.u.W,w);if(z.f==="c"){gl.uniform3f(PP.u.H,l/2,z.r,z.r);gl.uniform1f(PP.u.R,-1);}else{gl.uniform3f(PP.u.H,l/2,z.h/2,z.w/2);gl.uniform1f(PP.u.R,z.ro||Math.min(.022,z.h/2,z.w/2));}
        gl.uniform3fv(PP.u.G,MD_COL[z.c]||MD_COL.mar);at(PP,"p",g.p,3);at(PP,"n",g.n,3);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.t);gl.drawElements(gl.TRIANGLES,g.k,gl.UNSIGNED_SHORT,0);}}
    return q;};
  o.suelta=function(){var x=gl.getExtension("WEBGL_lose_context");if(x)x.loseContext();};
  return o;}
return {huesos:mdHuesos,pose:mdPose,piezas:mdPiezas,cuadro:mdCuadro,abre:mdAbre,vista:mdVista};})();
/* --- 3) la hoja «Cómo hacerlo» (en #lb) ---
   MD_V es la huella de los dos archivos (la pone build.py): si cambian, se piden con otro ?v= y no sale una copia vieja. Sin build.py
   (el artefacto de Claude, que no tiene la carpeta ex/) queda vacía y la hoja enseña las fotos de siempre. */
var MD_V="",MDX={d:null,no:0};
/* qué modelo le toca a un ejercicio: el de la biblioteca que es ese mismo ejercicio. El cuádriceps "solo de 90° a 45°" tiene el suyo,
   porque ahí el recorrido corto es a propósito. Uno creado a mano no tiene. */
function mdDe(e){if(!MD_V||!e)return null;var id=exId(e);if(id==="extension-de-cuadriceps-solo-de-90-a-45")return "ext-cuadriceps-45";var x=swOf(id);
  if(!x&&e.fx)x=EJX.filter(function(q){return q.fx===e.fx;})[0];return x?x.id:null;}  /* fx: rutinas compartidas de antes, sin id */
function mdBtn(e,i){return mdDe(e)?'<button type="button" class="lnk hl enb cmob" data-lb="'+i+'" aria-label="Cómo hacer '+esc(e.n)+'">'+ic("play")+'Cómo hacerlo</button>':'';}
function mdBaja(){if(!MDX.d)MDX.d=Promise.all(["cuerpo","modelos"].map(function(f){return fetch("ex/"+f+".json?v="+MD_V,{credentials:"same-origin"}).then(function(r){if(!r.ok)throw new Error(f);return r.json();});}))
    .then(function(r){return {C:r[0],S:MDL.huesos(r[0]),M:r[1].m,E:r[1].ev};}).catch(function(x){MDX.d=null;throw x;});return MDX.d;}
function mdHTML(n){return '<div class="cmo" id="cmo"><div class="cmot cg" id="cmot"><canvas id="cmoc" role="img" aria-label="Modelo en movimiento de '+esc(n)+'"></canvas><p class="cmow" role="status">Cargando el modelo…</p></div>'+
  '<div class="cmobs" id="cmobs" hidden><button type="button" data-md="pausa" aria-pressed="false">'+ic("pausa")+'<span>Pausa</span></button><button type="button" data-md="lento" aria-pressed="false">Lento</button><button type="button" data-md="gira">Girar</button></div></div><div class="cmop" id="cmop"></div>';}
function mdPasosHTML(t,E){if(!t)return "";var v=t.e&&E[t.e];
  return '<h4>Cómo hacerlo</h4><ol>'+t.p.map(function(x){return '<li>'+esc(x)+'</li>';}).join("")+'</ol>'+(t.ojo?'<p class="cmoj"><b>Cuida esto.</b> '+esc(t.ojo)+'</p>':'')+
    more("mdev","En qué se basa",(v?'<p class="small">'+esc(v.t)+'</p><p class="small muted"><a href="'+esc(v.u)+'" target="_blank" rel="noopener noreferrer">'+esc(v.f)+'</a></p>':'')+
      '<p class="small muted">Los pasos son la técnica habitual del ejercicio'+(v?'; el estudio respalda solo lo que dice arriba':', sin un estudio propio')+'. El modelo es una guía: tu cuerpo y tu máquina pueden pedir ajustes. Cuerpo del modelo: MakeHuman (CC0).</p>');}
/* si no se puede (sin internet la primera vez o sin WebGL), se quedan las fotos abiertas */
function mdFalla(tx){var b=$("cmo");if(!b)return;b.innerHTML='<p class="small muted" role="status">'+tx+'</p>';var f=$("lbbox").querySelector('[data-mk="mdfo"]');if(f)f.open=true;}
/* arranca el modelo dentro de la hoja abierta; se apaga solo cuando la hoja se cierra o cambia */
function mdCorre(id,mp,ms){var turno=++MDX.no;
  mdBaja().then(function(R){var cv=$("cmoc");if(turno!==MDX.no||!cv)return;var m=R.M[id],b=m&&m.de?R.M[m.de]:m,D=b&&MDL.abre(b);  /* de: usa el movimiento de otro, con sus propios pasos */
    if(!mp){var z=mdMus(m,b);mp=z.p;ms=z.s;if($("cmom"))$("cmom").innerHTML=mdMusHTML(z);}
    if(D&&D.eq)D.eq.forEach(function(e){if(e.k==="raq")e.pad=MDX.pad?1:0;});  /* pádel: pala en vez de raqueta */
    if($("cmop"))$("cmop").innerHTML=mdPasosHTML(m&&m.t,R.E);if(!D){mdFalla("Este ejercicio todavía no tiene modelo.");return;}
    var V=MDL.vista(cv,R.C,R.S);if(!V){mdFalla("Este equipo no puede mostrar el modelo."+mdFo(" Abajo están las fotos."));return;}
    V.poner(D,mp,ms);
    var q=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches,t=0,ant=0,lento=false,alto=!!q,meta=null,sucio=true,w0=0,h0=0,bs=$("cmobs");
    function rotulo(){var b=bs.querySelector('[data-md="pausa"]');b.innerHTML=ic(alto?"play":"pausa")+"<span>"+(alto?"Reproducir":"Pausa")+"</span>";}
    function medida(){var k=Math.min(2,window.devicePixelRatio||1),w=Math.round(cv.clientWidth*k),h=Math.round(cv.clientHeight*k);if(w&&h&&(w!==w0||h!==h0)){cv.width=w0=w;cv.height=h0=h;sucio=true;}}
    function cuadro(ms2){if(!cv.isConnected||$("lb").hidden||turno!==MDX.no){V.suelta();return;}if(V.perdido){mdFalla("El modelo se detuvo. Cierra y vuelve a abrir.");return;}
      var dt=ant?Math.min(.1,(ms2-ant)/1000):0;ant=ms2;if(!alto){t+=dt*(lento?.4:1);sucio=true;}
      if(meta!==null){var f=meta-V.yaw;V.yaw+=f*Math.min(1,dt*9);if(Math.abs(f)<.01){V.yaw=meta;meta=null;}sucio=true;}
      medida();if(sucio&&w0){V.pinta(t);sucio=false;}requestAnimationFrame(cuadro);}
    $("cmot").classList.remove("cg");bs.hidden=false;rotulo();
    bs.addEventListener("click",function(e){var b=e.target.closest("[data-md]"),a=b&&b.dataset.md;if(a==="pausa"){alto=!alto;rotulo();}
      else if(a==="lento"){lento=!lento;b.setAttribute("aria-pressed",String(lento));}else if(a==="gira")meta=(meta===null?V.yaw:meta)+Math.PI/4;});
    /* girar con el dedo: de lado gira; hacia arriba o abajo la hoja se desliza como siempre (touch-action:pan-y) */
    var px=null;cv.addEventListener("pointerdown",function(e){px=e.clientX;meta=null;try{cv.setPointerCapture(e.pointerId);}catch(x){}});
    cv.addEventListener("pointermove",function(e){if(px===null)return;V.yaw-=(e.clientX-px)*.011;px=e.clientX;sucio=true;});
    ["pointerup","pointercancel"].forEach(function(n){cv.addEventListener(n,function(){px=null;});});
    requestAnimationFrame(cuadro);
  }).catch(function(){if(turno===MDX.no)mdFalla("No se pudo cargar el modelo. Revisa tu internet y vuelve a abrir."+mdFo(" Mientras, están las fotos."));});}
function mdFo(t){return $("lbbox").querySelector('[data-mk="mdfo"]')?t:"";}
/* --- yoga, deportes y modo viaje: ids con prefijo (yo- postura, dp- ejercicio de equipo/raqueta/box, na- estilo de nado, co- correr y caminar,
   bi- bici, vj- viaje). El nombre sale de su propia lista; el movimiento y los músculos, de ex/modelos.json. --- */
function mdNom(id){var k=id.slice(3),p=id.slice(0,2),q=p==="yo"?YOX[k]&&YOX[k].n:p==="dp"?(eqTodos()[k]||[])[0]:p==="na"?serEst("nat")[k]:p==="vj"?(VJE[k]||[])[0]:{correr:"Correr",caminar:"Caminar",bici:"Bici"}[k];return q||"";}
/* botón que abre la hoja; tx = lo que dice (vacío: solo el dibujo de reproducir) */
function mdBtnX(id,tx,cl){return MD_V?'<button type="button" class="'+(cl||"lnk hl cmob")+'" data-mdx="'+id+'" aria-label="Cómo hacer '+esc(mdNom(id))+'">'+ic("play")+(tx?'<span>'+tx+'</span>':'')+'</button>':'';}
/* las fotos de tu rutina, para que sw.js las guarde y salgan sin internet: gym, el yoga de la semana y el viaje de hoy */
if(typeof window!=="undefined")window.pvFotos=function(){var o={},pon=function(id){if(id)[0,1].forEach(function(j){var u=mdFoto(id,j);if(u)o[u]=1;});};
  try{var G=WG();GK.concat("sup").forEach(function(k){(G[k]&&G[k].ex||[]).forEach(function(e){pon(mdDe(e));});});}catch(e){}
  try{if(depPlan().yog)for(var i=0;i<7;i++)yoSes(addD(TODAY,i)).it.forEach(function(x){pon("yo-"+x.id);});}catch(e){}
  try{if(vjRango(TODAY))vjRut(TODAY).ex.forEach(function(k){pon("vj-"+k);});}catch(e){}
  return Object.keys(o);};
/* las dos fotos (inicio y final) en un botón que abre la animación; gr = grandes, con su letrero */
function mdPar(id,gr,cl){var n=esc(mdNom(id)),f=function(j,t){var i='<img src="'+mdFoto(id,j)+'" alt="" loading="lazy">';return gr?'<span>'+i+'<small>'+t+'</small></span>':i;};
  return '<button type="button" class="fopar'+(gr?' gr':'')+(cl?' '+cl:'')+'" data-mdx="'+id+'" aria-label="Ver cómo se hace '+n+'">'+f(0,"Inicio")+f(1,"Final")+ic("play")+'</button>';}
/* renglón de una lista para elegir (b): encima de su foto va otro botón que abre la animación; el resto del renglón elige */
function mdSobre(b,id,n,yo){return '<div class="fob">'+b+(MD_V&&(yo||mdDe({id:id,n:n}))?'<button type="button" class="fov" data-'+(yo?'mdx="yo-':'mdv="')+id+'" aria-label="Ver cómo se hace '+esc(n)+'">'+ic("play")+'</button>':'')+'</div>';}
/* los de una sesión de correr, natación o bici: un renglón, sin repetir */
function mdFila(L){var v={},h=MD_V?L.filter(function(i){return i&&!v[i]&&(v[i]=1);}).map(function(i){return mdBtnF(i,esc(mdNom(i)));}).join(""):"";return h?'<div class="cmofi"><span>Cómo hacerlo</span>'+h+'</div>':'';}
/* botón con las dos fotos chicas y su nombre */
function mdBtnF(id,tx){return MD_V?'<button type="button" class="cmoch" data-mdx="'+id+'" aria-label="Cómo hacer '+esc(mdNom(id))+'"><img src="'+mdFoto(id,0)+'" alt="" loading="lazy"><img src="'+mdFoto(id,1)+'" alt="" loading="lazy">'+ic("play")+'<span>'+tx+'</span></button>':'';}
function mdSerie(k,S){var L=[];(S&&S.b||[]).forEach(function(q){(Array.isArray(q[1])?q[1]:[q]).forEach(function(p){L.push(k==="nat"?p[0]==="des"?"":"na-"+(serEst("nat")[p[3]]?p[3]:"lib"):k==="bic"?"bi-bici":/^(cam|cal|enf)$/.test(p[0])?"co-caminar":"co-correr");});});
  if(L.indexOf("co-correr")>0)L.unshift("co-correr");return mdFila(L);}
/* qué trabaja: lo del modelo o, si usa el movimiento de uno de gym, lo de la biblioteca */
function mdMus(m,b){var x=m&&m.de&&!m.mp&&!m.me?swOf(m.de):null;function q(k){return m&&m[k]||b&&b[k]||[];}
  var p=x?x.m:q("mp"),s=x?x.s:q("ms"),e=x?[]:q("me");return {p:p.length?p:e,s:p.length?s.concat(e.filter(function(k){return s.indexOf(k)<0&&p.indexOf(k)<0;})):[],t:p,a:s,e:e};}
function mdMusHTML(z){if(!z.p.length)return "";function n(L){return '<b>'+L.map(function(k){return esc(MUSN[k]);}).join(", ")+'</b>';}
  return '<div class="mbig">'+musSVG(z,true)+'<p class="small">'+[z.t.length?'<span class="mkey p"></span>Trabaja: '+n(z.t):"",z.a.length?'<span class="mkey s"></span>Ayudan: '+n(z.a):"",z.e.length?'<span class="mkey '+(z.t.length?'s':'p')+'"></span>Se estira: '+n(z.e):""].filter(Boolean).join("<br>")+'</p></div>';}
/* abre la hoja. Con una guía corriendo (yoga o deporte) el reloj se pausa y sigue al cerrar; desde el modo viaje hay regreso */
function mdHoja(id){var n=mdNom(id);if(!n)return;var v=typeof VJT!=="undefined"&&VJT.d&&!$("lb").hidden,g=$("gpsv"),sc=v?$("lbbox").scrollTop:0;
  if(!v){lbFrom=document.activeElement;mdPausa(id);}MDX.at=null;MDX.pad=typeof GPS!=="undefined"&&g&&!g.hidden?(GPS.st?GPS.st.k:GPS.k)==="pad":!!document.querySelector('#v-entreno [data-mdk="pad"]');
  $("lb").classList.toggle("enc",!!(g&&!g.hidden)||mdArm());
  $("lbbox").innerHTML='<div class="h"><h3 id="lbt">'+esc(n)+'</h3><button class="x" type="button" data-close aria-label="Cerrar">'+ic("x")+'</button></div>'+(v?'<button type="button" class="lnk cmoat" data-mdat="1">← Regresar</button>':'')+mdHTML(n)+'<div id="cmom"></div>'+more("mdfo","Inicio y final",fotosHTML(mdFoto(id,0),mdFoto(id,1),n));
  $("lbbox").scrollTop=0;$("lb").hidden=false;if(v)MDX.at=function(){vjPintaE();$("lbbox").scrollTop=sc;var b=$("lbbox").querySelector('[data-mdx="'+id+'"]');if(b)b.focus({preventScroll:true});};
  mdCorre(id);$("lbbox").querySelector("[data-close]").focus();}
function mdPausa(id){MDX.sig=function(){var b=document.querySelector('#gpsv:not([hidden]) [data-mdx="'+id+'"],#arm:not([hidden]) [data-mdx="'+id+'"],#v-entreno [data-mdx="'+id+'"]');if(b)b.focus({preventScroll:true});};
  var f=MDX.sig,g=$("gpsv");if(typeof YG!=="undefined"&&YG&&!YG.pau){var y=YG;yoPausa();MDX.sig=function(){if(YG===y&&y.pau)yoPausa();f();};}
  else if(typeof GPS!=="undefined"&&GPS.st&&!GPS.st.pausa&&g&&!g.hidden){var s=GPS.st;gpsPausa();MDX.sig=function(){if(GPS.st===s&&s.pausa)gpsPausa();f();};}}
/* la llama closeLB() */
function mdCierra(){var f=MDX.sig;MDX.sig=null;MDX.at=null;$("lb").classList.remove("enc");if(f)f();}
if(typeof document!=="undefined")document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-mdx],[data-mdv]");if(!b)return;if(b.dataset.mdx)mdHoja(b.dataset.mdx);else mdVer(b);});
function mdArm(){var a=$("arm");return !!(a&&!a.hidden);}
/* ver uno de la biblioteca (data-mdv) desde una lista. Si la lista está en la misma hoja («Cambiar»), se guarda tal cual y «← Regresar» la pone
   de vuelta; desde el editor de rutina la hoja se abre encima y al cerrar sigue ahí */
function mdVer(b){var id=b.dataset.mdv,x=swOf(id);if(!x)return;var box=$("lbbox"),e={id:id,n:x.n,sr:x.sr,rest:""};
  if(!box.contains(b)){openLB(e);$("lb").classList.toggle("enc",mdArm());return;}
  var F=document.createDocumentFragment(),y=box.scrollTop,f=lbFrom;while(box.firstChild)F.appendChild(box.firstChild);
  openLB(e);lbFrom=f;box.scrollTop=0;box.querySelector(".h").insertAdjacentHTML("afterend",'<button type="button" class="lnk cmoat" data-mdat="1">← Regresar</button>');
  MDX.at=function(){box.textContent="";box.appendChild(F);box.scrollTop=y;b.focus({preventScroll:true});};}
(function(){var l=typeof $==="function"&&$("lb");if(l)l.addEventListener("click",function(e){if(e.target.closest("[data-mdat]")&&MDX.at){var f=MDX.at;MDX.at=null;f();}});})();
if(typeof module!=="undefined")module.exports=MDL;
