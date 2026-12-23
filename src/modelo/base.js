/* Lo común de yoga.js y deportes.js (los movimientos que no son de gym). Mismas medidas y poses que ejercicios.js; aquí cada brazo y cada
   pierna va por su lado (L y R) y todo se pasa a "a dónde llega la mano o el pie", para poder ir de una pose a otra cualquiera sin saltos. */
var G=require("./ejercicios.js"),MDL=require("../modelo.js"),fs=require("fs"),path=require("path");
var S=MDL.huesos(JSON.parse(fs.readFileSync(path.join(__dirname,"../../ex/cuerpo.json"),"utf8"))),mas=G.mas;
function esp(o){var r=mas(o);["t","k","g","u","l","d"].forEach(function(q){if(r[q])r[q]=[-r[q][0],r[q][1],r[q][2]];});return r;}
function lados(P){var o=mas(P);["b","l"].forEach(function(q){if(o[q]){if(!o[q+"L"])o[q+"L"]=o[q];if(!o[q+"R"])o[q+"R"]=esp(o[q]);delete o[q];}});return o;}
/* completa cada pose con la primera y deja brazos y piernas en metros del cuarto */
function mundo(K){var A=lados(K[0]);["r","c","n"].forEach(function(q){if(!A[q])A[q]=[0,0,0];});
  K=K.map(function(P,i){return i?mas(A,lados(P)):A;});
  ["bL","bR","lL","lR"].forEach(function(m){if(K.every(function(P){return P[m]&&P[m].u&&!P[m].m;})||K.every(function(P){return P[m]&&P[m].t&&P[m].m===K[0][m].m;}))return;
    K.forEach(function(P){var a=P[m],s=m[1],X,h,o;if(!a||a.t&&!a.m)return;X=MDL.pose(S,P);
      if(m[0]==="b"){h=X.m[s];o={t:h.c,g:h.e,l:h.l,k:dir(h.codo,h.hombro,h.c)};if(a.ab)o.ab=1;}
      else{h=X.b["pant"+s].p;o={t:X.b["pie"+s].p,k:dir(h,X.b["mus1"+s].p,X.b["pie"+s].p,a),d:giro(X.b["pie"+s].q,[0,0,1])};if(a.o)o.o=a.o;}
      P[m]=o;});});
  return K;}
function giro(q,v){var c=function(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];},t=c(q,v).map(function(n){return n*2;}),u=c(q,t);return v.map(function(n,i){return n+q[3]*t[i]+u[i];});}
/* hacia dónde apunta el codo o la rodilla */
function dir(h,a,b,o){var d=[0,1,2].map(function(i){return b[i]-a[i];}),l=Math.hypot(d[0],d[1],d[2])||1,k=[0,1,2].map(function(i){return h[i]-(a[i]+b[i])/2;}),p=k[0]*d[0]+k[1]*d[1]+k[2]*d[2];k=k.map(function(n,i){return n-p*d[i]/l/l;});
  l=Math.hypot(k[0],k[1],k[2]);return l>.01?k.map(function(n){return n/l;}):o&&o.k&&o.u?o.k.map(function(n){return -n;}):[0,0,-1];}
/* movimientos seguidos: fija el giro de cada mano (a.p = hacia dónde mira la palma, opcional) y acomoda el codo para que el antebrazo no
   se tuerza más de lo que gira de verdad (unos 85° a cada lado del pulgar arriba) */
function cruz(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
function punto(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
function norm(a){var l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];}
function perp(a,d){var p=punto(a,d);return norm([a[0]-d[0]*p,a[1]-d[1]*p,a[2]-d[2]*p]);}
function girar(v,e,g){var c=Math.cos(g*Math.PI/180),s=Math.sin(g*Math.PI/180),x=cruz(e,v),p=punto(e,v);return v.map(function(n,i){return n*c+x[i]*s+e[i]*p*(1-c);});}
function pulir(K){["L","R"].forEach(function(s){if(!K.every(function(P){return P["b"+s]&&P["b"+s].t;}))return;var A=S.ag[s],sg=punto(cruz(A.e,A.l),A.p)>0?1:-1;
    K.forEach(function(P){var a=mas(P["b"+s]),Q=mas(P),X;Q["b"+s]=a;
      if(a.m){X=MDL.pose(S,Q);var hu=a.m==="t"?"pecho":"pelvis";a.t=X.m.en(hu,a.t);["g","k","l"].forEach(function(q){if(a[q])a[q]=giro(X.b[hu].q,a[q]);});delete a.m;}
      if(a.p){var e=norm(a.g),p=perp(a.p,e);a.l=cruz(p,e).map(function(n){return n*sg;});}
      delete a.p;X=MDL.pose(S,Q);
      a.h=X.b["mano"+s].q;var A0=X.m[s].hombro,rel=[0,1,2].map(function(i){return X.m[s].c[i]-A0[i];}),d=norm(rel),k0=perp(a.k,d),c0=X.b.esp2.p,L=[];
      for(var f=-120;f<=120;f+=12){a.k=girar(k0,d,f);X=MDL.pose(S,Q);var c=X.m[s].codo,W=X.b["mano"+s].p;L.push({k:a.k,d:[0,1,2].map(function(i){return W[i]-A0[i];}),tw:X.m[s].tw,c:Math.max(0,Math.abs(X.m[s].tw)-80)*2.2+Math.abs(f)*.35+Math.max(0,.20-Math.hypot(c[0]-c0[0],c[2]-c0[2]))*400+X.m[s].err*200});}
      delete a.g;delete a.l;P["b"+s]=a;P._=L;});
    /* de una pose a la otra el codo va por el camino más corto: se escogen todos juntos */
    function paso(a,b){var t=0,u=null;[0,.25,.5,.75,1].forEach(function(z){var k=[0,1,2].map(function(i){return a.k[i]+(b.k[i]-a.k[i])*z;}),d=norm([0,1,2].map(function(i){return a.d[i]+(b.d[i]-a.d[i])*z;})),p=punto(k,d),e=[k[0]-d[0]*p,k[1]-d[1]*p,k[2]-d[2]*p],m=Math.hypot(e[0],e[1],e[2]),v=norm(e);
        t+=Math.max(0,.45-m)*260;if(u){var an=Math.acos(Math.max(-1,Math.min(1,punto(u,v))))*180/Math.PI;t+=an*.3+Math.max(0,an-30)*3;}u=v;});return t+Math.abs(a.tw-b.tw)*.15;}
    var n=K.length,mejor=null;K[0]._.forEach(function(ini,i0){if(i0%2)return;var C=K[0]._.map(function(q,i){return i===i0?q.c:1e9;}),D=[];
      for(var i=1;i<=n;i++){var B=K[i%n]._,N=[],V=[];B.forEach(function(b,j){if(i===n&&j!==i0){N.push(1e9);V.push(0);return;}var m=1e9,w=0;C.forEach(function(c,h){if(c>=1e9)return;var t=c+paso(K[i-1]._[h],b);if(t<m){m=t;w=h;}});N.push(m+(i===n?0:b.c));V.push(w);});C=N;D.push(V);}
      if(!mejor||C[i0]<mejor.t){var R=[],h=i0;for(i=n;i>=1;i--){h=D[i-1][h];R[i-1]=h;}mejor={t:C[i0],R:R};}});
    K.forEach(function(P,i){var q=P._[mejor.R[i]];P["b"+s].k=q.k;P["b"+s].tw=q.tw;delete P._;});});return K;}
module.exports={pulir:pulir,G:G,S:S,mas:mas,esp:esp,lados:lados,mundo:mundo};
