/* Movimientos de «Cómo hacerlo»: una entrada por ejercicio de src/biblioteca.js. No va dentro de la app: armar.js lo convierte en ex/modelos.json.
   Medidas en metros, persona de 1.76 m: x = su izquierda, y = arriba, z = al frente. Cada ejercicio es una pose inicial (A), lo que cambia en la
   final (B) y su equipo. Una pose: p = centro de la cadera, r = tronco [adelante, giro, de lado] en grados, c = columna [doblar, de lado, girar],
   n = cuello igual, b/bL/bR = brazos, l/lL/lR = piernas (b y l son el lado izquierdo; el derecho sale en espejo). Brazo o pierna con t = a dónde
   llega la mano (centro del agarre) o el tobillo y k = hacia dónde apunta el codo o la rodilla; con u,k,e = dirección, hacia dónde dobla y cuánto.
   g = eje del agarre, de meñique a pulgar. m:"t" mide en el pecho y m:"p" en la cadera (en su posición de pie). */
var R=Math.PI/180,sen=function(a){return Math.sin(a*R);},cos=function(a){return Math.cos(a*R);};
var M={};  /* id → movimiento */
function mas(a,b){var o={},k;for(k in a)o[k]=a[k];for(k in b||{})if(b[k]!==undefined)o[k]=b[k];return o;}
function pon(id,A,B,eq,x){x=x||{};var K=[A].concat(Array.isArray(B)?B:[B]);M[id]=mas({k:K,s:x.s||(K.length===2?[1.5,2.1]:K.map(function(){return 1.4;})),eq:eq||[],cam:x.cam||[40,8]},x);}
function de(id,otro,f){M[id]=f(JSON.parse(JSON.stringify(M[otro])))||M[id];}
/* ---- piezas ---- */
function c(a,b,r,col){return {k:"c",a:a,b:b,r:r,c:col};}
function x(a,b,w,h,u,col){var o={k:"x",a:a,b:b,w:w,h:h};if(u)o.u=u;if(col)o.c=col;return o;}
function hueso(h,v){return {h:h,v:v};}
var MAN={k:"man"},MANL={k:"man",m:"L"},MANR={k:"man",m:"R"};
function bar(d,o){return mas({k:"bar",d:d===undefined?.2:d},o);}
/* polea: columna en (x,z) con la rueda a la altura h; "hacia" da el lado de la persona */
function torre(X,Z,h,hx,hz){var q=[X+hx*.09,h,Z+hz*.09];return [x([X,0,Z],[X,2.15,Z],.13,.09,[hx||0,0,hz||(hx?0:1)],"mar"),x([X-hz*.28-hx*.2,.03,Z-hx*.28-hz*.2],[X+hz*.28-hx*.2,.03,Z+hx*.28-hz*.2],.09,.06,null,"osc"),x([X-hx*.12,.12,Z-hz*.12],[X-hx*.12,.75,Z-hz*.12],.20,.12,[hx||0,0,hz||(hx?0:1)],"goma"),
  c([q[0]-hz*.02,h,q[2]-hx*.02],[q[0]+hz*.02,h,q[2]+hx*.02],.045,"osc")];}
function rueda(X,Z,h,hx,hz){return [X+hx*.09,h,Z+hz*.09];}
/* banco: a = grados del respaldo (0 plano), y = altura del acolchado, zc = z de la cadera. Regresa piezas y la cadera ya acostada */
function acost(a,y,zc,alto){y=y||.45;zc=zc||0;var ax=[0,sen(a),-cos(a)],fr=[0,cos(a),sen(a)],p=[0,y+.125,zc];
  var en=function(s,f,X){return [X||0,p[1]+ax[1]*s+fr[1]*f,p[2]+ax[2]*s+fr[2]*f];},L=alto||.80,pz=[],G=.150,ini=a>12?.02:-.16;
  pz.push(x(en(ini,-G),en(L,-G),.28,.07,fr));
  if(a>12)pz.push(x([0,y-.035,zc-.14],[0,y-.035,zc+.26],.30,.07,[0,1,0]));
  var m=en(L*.62,-G-.04),n=[0,.03,m[2]+(a>12?.02:0)];pz.push(x(m,n,.07,.05,[0,0,1],"mar"),x([-.24,.03,n[2]],[.24,.03,n[2]],.07,.05,null,"osc"));
  var z2=zc+(a>12?.16:.06);pz.push(x([0,y-.07,z2],[0,.03,z2],.07,.05,[0,0,1],"mar"),x([-.2,.03,z2],[.2,.03,z2],.07,.05,null,"osc"),x([0,.06,n[2]],[0,.06,z2],.06,.05,null,"mar"));
  return {p:p,r:[a-90,0,0],en:en,pz:pz,ax:ax,fr:fr,sh:en(.458,.026,.21)};}
function soportes(z,h,an){an=an||.55;return [x([an,0,z],[an,h,z],.06,.06,null,"mar"),x([-an,0,z],[-an,h,z],.06,.06,null,"mar"),x([an,.03,z-.2],[an,.03,z+.2],.07,.06,null,"osc"),x([-an,.03,z-.2],[-an,.03,z+.2],.07,.06,null,"osc")];}
function smith(z){return [c([.78,0,z],[.78,2.1,z],.018,"hie"),c([-.78,0,z],[-.78,2.1,z],.018,"hie"),x([.78,.03,z-.45],[.78,.03,z+.35],.08,.06,null,"osc"),x([-.78,.03,z-.45],[-.78,.03,z+.35],.08,.06,null,"osc"),x([-.78,2.1,z],[.78,2.1,z],.07,.06,null,"mar"),
  x([.78,0,z-.22],[.78,2.1,z-.22],.06,.06,null,"mar"),x([-.78,0,z-.22],[-.78,2.1,z-.22],.06,.06,null,"mar")];}
/* piernas */
function pies(w,z,ab,o){ab=ab===undefined?.2:ab;return mas({t:[w,.073,z||0],k:[ab*1.2,0,1],d:[ab,0,1]},o);}
var PIE={p:[0,.935,0],l:pies(.13)};                       /* de pie */
function parado(o){return mas(PIE,o);}
function sentado(y,o){return mas({p:[0,(y||.45)+.115,0],l:pies(.17,.42,.15)},o);}
/* de pie inclinado th grados con las manos colgando cerca del pie (peso muerto, remos): f = flexión de rodilla */
function bisagra(th,y,zb){var pz=(zb===undefined?.10:zb)-.458*sen(th)-.026*cos(th);return {p:[0,y,pz],r:[th,0,0],sh:[.21,y+.458*cos(th)-.026*sen(th),pz+.458*sen(th)+.026*cos(th)]};}
var CADERA={m:"p",t:[-.215,1.03,.02],k:[-1,0,-.5],g:[0,.1,1],ab:1};   /* mano derecha en la cintura */
var CADERAL={m:"p",t:[.215,1.03,.02],k:[1,0,-.5],g:[0,.1,1],ab:1};
var COLG={u:[-.12,-1,.03],k:[0,0,1],e:10,g:[.25,0,1]};

/* ================= PECHO ================= */
/* press acostado: ang = banco, con = "bar" | "man", w = manos a los lados */
function press(id,ang,con,o){o=o||{};var B=acost(ang,o.y||(ang<0?.62:.45),0),w=o.w||.38,s=B.sh,al=o.al||.10,bar_=con!=="man";
  var ux=bar_?w:(o.wa||.24),up=[ux,s[1]+Math.sqrt(.375-(ux-.21)*(ux-.21)),s[2]+(ang>20?.02:0)+(o.zu||0)],dn=B.en(.458-al,bar_?.165:.10,bar_?w:(o.wb||.42)),k=o.k||[.9,-1,.45];
  if(!bar_){dn[1]=Math.max(dn[1],s[1]+.10);}
  if(ang>20)k=o.k||[1,-1,.10];
  var g=o.g||[-1,0,bar_?0:-.25],A={p:B.p,r:B.r,n:[ang<0?0:8,0,0],b:{t:up,k:k,g:g,w:bar_?-18:-10},l:o.l||pies(.27,ang<0?.62:.40,.35)};
  pon(id,A,{b:{t:dn,k:k,g:g,w:bar_?-18:-10}},B.pz.concat(bar_?[bar(.2)]:[MAN],bar_&&!o.sm?soportes(s[2]-.17,up[1]-.12):[],o.eq||[]),{s:[2,1.4],cam:o.cam||[55,14]});}
press("press-banca-barra",0,"bar",{w:.40});
press("press-inclinado-barra",35,"bar",{w:.40,al:.05});
press("press-inclinado-mancuernas",30,"man",{al:.06});
press("press-banca-mancuernas",0,"man",{});
press("press-banca-neutro",0,"man",{g:[0,0,-1],wa:.20,wb:.30,k:[.45,-1,.7]});
press("press-inclinado-neutro",30,"man",{g:[0,0,-1],wa:.20,wb:.30,k:[.45,-1,.45],al:.06});
press("press-cerrado",0,"bar",{w:.20,k:[.35,-1,.9],al:.14});
press("press-cerrado-mancuernas",0,"man",{g:[0,0,-1],wa:.09,wb:.12,k:[.4,-1,.8],al:.12});
press("press-banca-smith",0,"bar",{w:.40,sm:1,eq:smith(-.44)});
press("press-cerrado-smith",0,"bar",{w:.20,k:[.35,-1,.9],al:.02,zu:0,sm:1,eq:smith(-.44)});
press("press-inclinado-maquina",35,"bar",{w:.40,sm:1,al:.05,eq:smith(-.38)});

press("press-declinado-barra",-15,"bar",{w:.40,al:.16});
press("press-declinado-mancuernas",-15,"man",{al:.14});
/* en el banco declinado las piernas van enganchadas */
["press-declinado-barra","press-declinado-mancuernas"].forEach(function(i){M[i].k[0].l={t:[.14,.52,.62],k:[.1,1,.3],d:[.1,-.5,.8]};M[i].eq.push(c([-.26,.55,.50],[.26,.55,.50],.05,"goma"),x([0,.03,.5],[0,.55,.5],.06,.05,[0,0,1],"mar"));});
(function(){var B=acost(0,.0,0);B.p=[0,.125,0];var s=[.21,.151,-.458],A={p:B.p,r:B.r,b:{t:[.24,s[1]+.60,s[2]],k:[1,-.6,.5],g:[-1,0,-.3],w:-10},l:{t:[.17,.073,.50],k:[.1,1,0],d:[.1,0,1]}};
  pon("press-suelo-mancuernas",A,{b:{t:[.40,.40,s[2]+.10],k:[1,-1,.5],g:[-1,0,-.3],w:-10}},[MAN],{s:[2,1.4],cam:[60,16]});})();
/* máquinas de empuje sentado: asiento, respaldo y palancas */
function maqSent(ang,y,o){o=o||{};var B=acost(ang,y||.48,0,o.alto||.72);return B;}
(function(){var B=maqSent(82,.48),h=1.02;
  pon("press-pecho-maquina",{p:B.p,r:B.r,b:{t:[.34,h,.20],k:[1,-.35,-.3],g:[-1,0,0],w:-15},l:pies(.18,.42,.15)},{b:{t:[.26,h+.02,.555],k:[1,-.35,-.1],g:[-1,0,0],w:-15}},
    B.pz.concat([c({de:"mL",o:[-.07,0,0]},{de:"mL",o:[.09,0,0]},.016,"goma"),c({de:"mR",o:[.07,0,0]},{de:"mR",o:[-.09,0,0]},.016,"goma"),c({de:"mL",o:[.09,0,0]},[.46,1.75,-.1],.02,"mar"),c({de:"mR",o:[-.09,0,0]},[-.46,1.75,-.1],.02,"mar"),x([-.50,1.75,-.1],[.50,1.75,-.1],.07,.06,null,"mar"),x([0,.03,-.42],[0,1.75,-.12],.08,.06,[0,0,1],"mar"),x([-.13,.4,-.55],[.13,.4,-.55],.14,.7,[0,1,0],"goma")]),{cam:[50,10]});})();
(function(){var B=maqSent(75,.48);
  pon("press-declinado-maquina",{p:B.p,r:B.r,b:{t:[.34,.93,.16],k:[1,.1,-.5],g:[-1,0,.15],w:-15},l:pies(.18,.42,.15)},{b:{t:[.24,.75,.46],k:[1,.2,-.3],g:[-1,0,.15],w:-15}},
    B.pz.concat([c({de:"mL",o:[-.07,0,0]},{de:"mL",o:[.09,0,0]},.016,"goma"),c({de:"mR",o:[.07,0,0]},{de:"mR",o:[-.09,0,0]},.016,"goma"),c({de:"mL",o:[.09,0,0]},[.46,1.6,-.25],.02,"mar"),c({de:"mR",o:[-.09,0,0]},[-.46,1.6,-.25],.02,"mar"),x([-.50,1.6,-.25],[.50,1.6,-.25],.07,.06,null,"mar"),x([0,.03,-.45],[0,1.6,-.27],.08,.06,[0,0,1],"mar"),c([.46,1.3,-.3],[.58,1.3,-.3],.17,"osc"),c([-.46,1.3,-.3],[-.58,1.3,-.3],.17,"osc")]),{cam:[55,10]});})();
/* lagartijas: manos fijas, el cuerpo baja derecho */
function lagartija(id,w,k,z,o){o=o||{};var f=function(h,hz){var a=Math.asin((h-.13)/1.33)/R;return {p:[0,h-.458*sen(a)-.02,hz-.458*cos(a)],r:[90-a,0,0],n:[-10,0,0],l:{t:[.08,.15,hz-1.345*cos(a)],k:[0,-1,0],d:[0,-1,.12],o:62}};};
  var b={t:[w,.022,z],k:k,g:o.g||[-1,0,.15],l:[-.1,0,1],ab:1};pon(id,mas(f(.62,0),{b:b}),mas(f(.215,-.0),{b:b}),[],{s:[2,1.3],ab:1,cam:[70,10]});}
lagartija("lagartijas",.29,[1,.2,-1],-.03);
lagartija("lagartijas-cerradas",.10,[.45,.2,-1],.02,{g:[-1,0,.6]});
/* aperturas acostado */
function apert(id,ang,o){o=o||{};var B=acost(ang,.45,0),s=B.sh,A={p:B.p,r:B.r,b:{u:mezc([.05,1,0],B.fr),k:[-1,.2,0],e:18,g:[0,0,-1]},l:pies(.27,.40,.35)};
  var d=B.fr;A.b.u=[.10,d[1],d[2]];A.b.g=[0,B.ax[1],B.ax[2]];
  pon(id,A,{b:{u:[1,-.12*d[1],-.12*d[2]-.0],k:d,e:28,g:[0,B.ax[1],B.ax[2]]}},B.pz.concat(o.eq||[MAN]),{s:[2,1.5],cam:o.cam||[40,16]});}
function mezc(a){return a;}
apert("aperturas-mancuernas",0);apert("aperturas-inclinado-mancuernas",30);
apert("aperturas-inclinado-polea",30,{eq:[].concat(torre(1.15,-.25,.25,-1,0),torre(-1.15,-.25,.25,1,0),[{k:"asa",m:"L",a:rueda(1.15,-.25,.25,-1,0)},{k:"asa",m:"R",a:rueda(-1.15,-.25,.25,1,0)}])});
/* pec deck: asiento con respaldo y dos brazos que giran al frente */
(function(){var B=maqSent(88,.48),br=function(s){var m="m"+s,q=s==="L"?1:-1;return [c({de:m,o:[0,-.10,0]},{de:m,o:[0,.13,0]},.016,"goma"),c({de:m,o:[0,.13,0]},{de:m,o:[0,.42,0]},.018,"mar"),c({de:m,o:[0,.42,0]},[.17*q,1.52,-.12],.02,"mar")];};
  var eq=B.pz.concat(br("L"),br("R"),[x([-.24,1.52,-.12],[.24,1.52,-.12],.08,.07,null,"mar"),x([0,.03,-.28],[0,1.52,-.18],.08,.06,[0,0,1],"mar"),x([-.13,.4,-.42],[.13,.4,-.42],.14,.7,[0,1,0],"goma")]);
  pon("aperturas-maquina",{p:B.p,r:B.r,b:{u:[1,-.12,.05],k:[0,0,1],e:22,g:[0,1,0]},l:pies(.18,.42,.15)},{b:{u:[.12,-.1,1],k:[-1,0,.1],e:20,g:[0,1,0]}},eq,{cam:[25,18]});
  /* inversa: de frente al respaldo */
  var B2=maqSent(88,.48);pon("aperturas-inversas-maquina",{p:[0,.605,-.02],r:[2,0,0],b:{u:[.08,-.05,1],k:[1,0,0],e:10,g:[0,1,0]},l:{t:[.26,.073,.12],k:[.8,.2,1],d:[.3,0,1]}},{b:{u:[1,-.03,-.12],k:[0,0,1],e:14,g:[0,1,0]}},
    [x([0,.45,-.18],[0,.45,.12],.28,.07,[0,1,0]),x([0,.82,.19],[0,1.38,.19],.26,.07,[0,0,1]),x([0,.03,.32],[0,1.62,.32],.08,.06,[0,0,1],"mar"),x([0,.42,0],[0,.03,0],.07,.05,[0,0,1],"mar"),x([-.26,.03,0],[.26,.03,0],.07,.05,null,"osc"),x([-.3,.03,.35],[.3,.03,.35],.07,.05,null,"osc"),x([0,.05,0],[0,.05,.35],.06,.05,null,"mar"),x([-.13,.4,.45],[.13,.4,.45],.14,.7,[0,1,0],"goma"),x([-.24,1.62,.30],[.24,1.62,.30],.08,.07,null,"mar")].concat(["L","R"].reduce(function(a,s){var m="m"+s,q=s==="L"?1:-1;return a.concat([c({de:m,o:[0,-.1,0]},{de:m,o:[0,.13,0]},.016,"goma"),c({de:m,o:[0,.13,0]},{de:m,o:[0,.40,0]},.018,"mar"),c({de:m,o:[0,.40,0]},[.17*q,1.62,.3],.02,"mar")]);},[])),{cam:[150,16],s:[1.4,2.1]});})();
/* poleas de pie a los dos lados */
function cruce(id,h,A,B,o){o=o||{};var X=1.08,z=o.z===undefined?-.18:o.z,P={L:rueda(X,z,h,-1,0),R:rueda(-X,z,h,1,0)};
  pon(id,parado(mas({r:[10,0,0],p:[0,.93,-.02],lL:{t:[.12,.073,.22],k:[.1,0,1],d:[.1,0,1]},lR:{t:[-.12,.10,-.22],k:[-.1,0,1],d:[-.1,-.25,1],o:20}},A)),B,torre(X,z,h,-1,0).concat(torre(-X,z,h,1,0),o.eq||[{k:"asa",m:"L",a:P.L},{k:"asa",m:"R",a:P.R}]),{cam:o.cam||[25,10],s:o.s});}
cruce("aperturas-polea",1.32,{b:{u:[1,-.12,-.10],k:[0,0,1],e:22,g:[0,1,0]}},{b:{u:[.10,-.12,1],k:[-1,0,0],e:16,g:[0,1,0]}});
cruce("cruce-poleas-alto",2.05,{r:[14,0,0],b:{u:[1,.28,-.05],k:[0,-.4,1],e:26,g:[0,.5,1]}},{b:{u:[.02,-.75,.72],k:[-1,0,.2],e:18,g:[0,.7,.7]}});
cruce("cruce-poleas-bajo",.25,{r:[6,0,0],b:{u:[.75,-.72,-.12],k:[0,.2,1],e:14,g:[0,.3,1]}},{b:{u:[-.02,.10,1],k:[-1,.4,0],e:22,g:[.6,.75,0]}});
cruce("press-pecho-polea",1.30,{b:{t:[.33,1.22,.20],k:[1,.1,-.4],g:[-1,.15,0]}},{b:{t:[.14,1.28,.66],k:[1,-.1,-.2],g:[-1,.15,0]}},{z:-.42});
(function(){var P=rueda(1.08,-.10,1.32,-1,0);pon("aperturas-polea-una-mano",parado({r:[6,0,0],bL:{u:[1,-.10,-.10],k:[0,0,1],e:20,g:[0,1,0]},bR:CADERA,lL:pies(.14,-.18,.1),lR:{t:[-.14,.073,.20],k:[-.1,0,1],d:[-.1,0,1]}}),{bL:{u:[-.12,-.12,1],k:[-1,0,0],e:16,g:[0,1,0]}},torre(1.08,-.10,1.32,-1,0).concat([{k:"asa",m:"L",a:P}]),{cam:[20,10]});})();
/* fondos */
(function(){var h=1.12,pose=function(H,th){return {p:[0,h+H-.458*cos(th)+.026*sen(th),-.458*sen(th)+.02],r:[th,0,0],n:[-th*.5,0,0],b:{t:[.27,h+.012,.03],k:[.45,.1,-1],g:[0,0,1]},l:{u:[.05,-1,-.02],k:[0,0,-1],e:75,f:25}};};
  pon("fondos",pose(.565,8),pose(.30,30),["L","R"].reduce(function(a,s){var q=s==="L"?1:-1;return a.concat([c([.27*q,h,-.38],[.27*q,h,.32],.02,"hie"),x([.33*q,0,-.36],[.33*q,h,-.36],.07,.06,null,"mar"),c([.33*q,h,-.36],[.27*q,h,-.36],.02,"hie"),x([.33*q,.03,-.6],[.33*q,.03,.35],.08,.06,null,"osc")]);},[x([-.33,.35,-.5],[.33,.35,-.5],.07,.06,null,"mar"),x([-.33,h,-.36],[.33,h,-.36],.05,.05,null,"mar")]),{s:[2,1.4],cam:[60,8]});
  var B=maqSent(90,.50);pon("fondos-maquina",{p:B.p,r:[4,0,0],b:{t:[.30,.90,.08],k:[.4,.3,-1],g:[0,0,1]},l:pies(.18,.42,.15)},{b:{t:[.30,.625,.10],k:[.5,0,-1],g:[0,0,1]}},B.pz.concat(["L","R"].reduce(function(a,s){var q=s==="L"?1:-1;return a.concat([c({de:"m"+s,o:[0,0,-.08]},{de:"m"+s,o:[0,0,.10]},.017,"goma"),c({de:"m"+s,o:[0,0,-.08]},[.36*q,.80,-.62],.02,"mar"),x([.36*q,.03,-.62],[.36*q,.95,-.62],.07,.06,null,"mar")]);},[x([-.36,.85,-.62],[.36,.85,-.62],.07,.06,null,"mar"),x([-.14,.40,-.70],[.14,.40,-.70],.14,.7,[0,1,0],"goma")])),{s:[1.4,2.1],cam:[55,12]});
  pon("fondos-banco",{p:[0,.555,.14],r:[0,0,0],b:{t:[.24,.455,-.06],k:[.15,.2,-1],g:[-1,0,0],l:[.1,-.25,1]},l:{t:[.12,.07,.86],k:[0,1,0],d:[.1,.75,.6]}},{p:[0,.33,.18],r:[-4,0,0],b:{t:[.24,.455,-.06],k:[.15,.2,-1],g:[-1,0,0],l:[.1,-.25,1]}},[x([-.55,.42,-.18],[.55,.42,-.18],.30,.07,[0,1,0]),x([-.4,0,-.18],[-.4,.4,-.18],.07,.05,null,"mar"),x([.4,0,-.18],[.4,.4,-.18],.07,.05,null,"mar"),x([-.4,.03,-.36],[-.4,.03,0],.07,.05,null,"osc"),x([.4,.03,-.36],[.4,.03,0],.07,.05,null,"osc")],{s:[2,1.4],cam:[65,10],ab:1});})();

/* ================= ESPALDA ================= */
/* jalones: asiento con rodillo en los muslos y polea arriba */
function jalon(id,o){var P=[0,2.15,.24],y=.48,p=[0,y+.115,0],sy=p[1]+.458,w=o.w,A={p:p,r:[-6,0,0],n:[-6,0,0],b:{t:[w,sy+Math.sqrt(.385-(w-.21)*(w-.21)),.14],k:o.k,g:o.g},l:pies(.18,.40,.15)},
  B={r:[-16,0,0],b:{t:[o.wb||w,sy+(o.dy||-.02),o.zb||.20],k:o.kb||o.k,g:o.g}};
  var eq=[x([0,y-.035,-.16],[0,y-.035,.20],.30,.07,[0,1,0]),x([0,y-.07,.0],[0,.03,0],.07,.05,[0,0,1],"mar"),c([-.24,y+.235,.27],[.24,y+.235,.27],.055,"pad"),x([0,y+.235,.27],[0,.35,.62],.05,.05,[0,0,1],"mar"),x([0,0,.70],[0,2.2,.70],.14,.09,[0,0,1],"mar"),x([0,2.2,.74],[0,2.2,.20],.08,.07,null,"mar"),x([-.1,.45,.70],[.1,.45,.70],.13,.75,[0,1,0],"goma"),x([0,.03,-.05],[0,.03,.95],.09,.06,null,"osc"),x([-.28,.03,.7],[.28,.03,.7],.08,.06,null,"osc"),c([-.02,2.15,.24],[.02,2.15,.24],.05,"osc")];
  pon(id,A,B,eq.concat(o.eq(P)),{s:[1.5,2.2],cam:o.cam||[145,8]});}
function cabBar(l){return function(P){return [bar(0,{l:l}),c(P,"mm",.005,"cable")];};}
function neutro(P){return [bar(0,{l:.52}),c(P,"mm",.005,"cable")].slice(1).concat(["L","R"].reduce(function(a,s){return a.concat([c({de:"m"+s,o:[0,0,-.065]},{de:"m"+s,o:[0,0,.065]},.014,"hie"),c({de:"m"+s,o:[0,0,-.06]},{de:"mm",o:[0,.10,0]},.010,"hie"),c({de:"m"+s,o:[0,0,.06]},{de:"mm",o:[0,.10,0]},.010,"hie")]);},[]));}
jalon("jalon-pecho",{w:.33,k:[1,-.6,.25],kb:[.9,-1,-.25],g:[-1,0,0],eq:cabBar(1.0)});
jalon("jalon-abierto",{w:.45,k:[1,-.6,.2],kb:[1,-1,-.15],g:[-1,.12,0],eq:cabBar(1.2)});
jalon("jalon-supino",{w:.20,k:[.35,-.6,1],kb:[.35,-1,-.2],g:[1,0,0],eq:cabBar(.8),dy:-.04});
jalon("jalon-cerrado",{w:.17,k:[.5,-.6,1],kb:[.5,-1,-.1],g:[-1,0,0],eq:cabBar(.8),dy:-.05});
jalon("jalon-v",{w:.075,k:[.6,-.6,1],kb:[.6,-1,-.1],g:[0,0,-1],eq:neutro,dy:-.07,zb:.23});
(function(){jalon("jalon-una-mano",{w:.2,k:[.6,-.5,1],g:[0,0,-1],eq:function(P){return [{k:"asa",m:"L",a:P}];}});var m=M["jalon-una-mano"],s=1.053;m.k[0].bL={t:[.14,1.655,.16],k:[.6,-.4,1],g:[-.4,0,-1]};m.k[1].bL={t:[.25,1.05,.14],k:[.35,-1,-.4],g:[0,.2,-1]};m.k[1].r=[-6,0,0];delete m.k[0].b;delete m.k[1].b;m.k[0].bR={t:[-.18,.67,.26],k:[-1,-.3,0],g:[1,0,0],ab:0};m.cam=[150,8];})();
/* dominadas */
function dominada(id,w,g,k,kb,o){o=o||{};var Y=2.28,f=function(d,z,r){return {p:[0,Y-d-.458,z],r:[r,0,0],n:[r<-5?-8:0,0,0]};},b={t:[w,Y,0],k:k,g:g};
  var pier=o.rod?{u:[.09,-1,.12],k:[0,0,-1],e:88,f:20}:{u:[.05,-1,.04],k:[0,0,-1],e:45,f:25};
  var eq=[c([-.75,Y,0],[.75,Y,0],.017,"hie"),x([.75,0,0],[.75,Y+.05,0],.08,.07,null,"mar"),x([-.75,0,0],[-.75,Y+.05,0],.08,.07,null,"mar"),x([.75,.03,-.4],[.75,.03,.4],.08,.06,null,"osc"),x([-.75,.03,-.4],[-.75,.03,.4],.08,.06,null,"osc")];
  if(o.rod)eq=eq.concat([x({h:"pantL",v:[.20,.42,-.08]},{h:"pantR",v:[-.20,.42,-.08]},.34,.07,[0,1,0]),x({de:{h:"pantL",v:[.0,.42,-.08]},o:[0,-.03,0]},{de:{h:"pantL",v:[.0,.42,-.08]},o:[0,-.03,-.5]},.07,.05,null,"mar"),x([0,.03,-.72],[0,2.0,-.72],.12,.09,[0,0,1],"mar"),x([-.1,.45,-.85],[.1,.45,-.85],.14,.75,[0,1,0],"goma"),x([-.75,.03,-.72],[.75,.03,-.72],.08,.06,null,"osc")]);
  pon(id,mas(f(.60-(w-.21)*.25,-.02,0),{b:b,l:pier}),mas(f(.13,-.14,-10),{b:{t:[w,Y,0],k:kb,g:g}}),eq,{s:[1.5,2.3],cam:o.cam||[150,2]});}
dominada("dominadas",.36,[-1,0,0],[1,-.4,.4],[1,-1,-.1]);
dominada("dominadas-supinas",.20,[1,0,0],[.4,-.5,1],[.3,-1,.1]);
dominada("dominadas-asistidas",.36,[-1,0,0],[1,-.4,.4],[1,-1,-.1],{rod:1,cam:[140,4]});
/* remos en polea sentado */
function remoSent(id,o){var P=rueda(0,1.42,.62,0,-1),y=.36,p=[0,y+.12,0],sy=p[1]+.458,l={t:[.13,.34,.80],k:[.1,1,0],d:[.05,.93,.35]};
  var eq=[x([0,y-.035,-.35],[0,y-.035,.25],.32,.07,[0,1,0]),x([0,y-.07,-.25],[0,.03,-.25],.07,.05,[0,0,1],"mar"),x([-.22,.03,-.25],[.22,.03,-.25],.07,.05,null,"osc"),x([0,.10,-.25],[0,.10,1.3],.08,.06,null,"mar"),x([-.24,.34,.90],[.24,.34,.90],.03,.30,[0,.93,.35],"osc")].concat(torre(0,1.42,.62,0,-1));
  pon(id,mas({p:p,r:[8,0,0],l:l},o.a(sy,P)),mas({r:[-4,0,0]},o.b(sy,P)),eq.concat(o.eq(P)),{s:[1.4,2.1],cam:[120,10]});}
remoSent("remo-polea-v",{a:function(s){return {b:{t:[.06,.90,.66],k:[.4,-1,0],g:[0,1,.1]}};},b:function(s){return {b:{t:[.06,.72,.22],k:[.35,-.5,-1],g:[0,1,.1],}};},eq:function(P){return [c(P,{de:"mm",o:[0,0,.10]},.005,"cable")].concat(["L","R"].reduce(function(a,s){return a.concat([c({de:"m"+s,o:[0,-.065,0]},{de:"m"+s,o:[0,.065,0]},.014,"hie"),c({de:"m"+s,o:[0,-.06,0]},{de:"mm",o:[0,0,.10]},.01,"hie"),c({de:"m"+s,o:[0,.06,0]},{de:"mm",o:[0,0,.10]},.01,"hie")]);},[]));}});
remoSent("remo-polea-sentado",{a:function(){return {bL:{t:[.14,.90,.68],k:[.4,-1,0],g:[-.2,1,0]},bR:{t:[-.17,.60,.24],k:[-1,-.2,-.3],g:[1,0,0]}};},b:function(){return {bL:{t:[.20,.74,.17],k:[.3,-.5,-1],g:[0,1,.1]}};},eq:function(P){return [{k:"asa",m:"L",a:P}];}});
/* remo con el pecho apoyado en máquina */
function remoPecho(id,o){var th=o.th===undefined?8:o.th,y=.48,p=[0,y+.115,-.10],s=[.21,p[1]+.458*cos(th),p[2]+.458*sen(th)];
  var eq=[x([0,y-.035,-.28],[0,y-.035,.06],.30,.07,[0,1,0]),x([0,y-.07,-.1],[0,.03,-.1],.07,.05,[0,0,1],"mar"),x([-.25,.03,-.2],[.25,.03,-.2],.07,.05,null,"osc"),x([0,.03,-.2],[0,.03,.8],.08,.06,null,"mar"),x([0,.88,.115+sen(th)*.15],[0,1.22,.115+sen(th)*.40],.24,.07,[0,0,1]),x([0,1.0,.16+sen(th)*.3],[0,.95,.45],.06,.05,null,"mar"),x([0,.03,.45],[0,o.ph,.55],.09,.07,[0,0,1],"mar"),x([-.34,o.ph,.55],[.34,o.ph,.55],.07,.06,null,"mar"),x([-.3,.03,.6],[.3,.03,.6],.08,.06,null,"osc")];
  ["L","R"].forEach(function(z){var q=z==="L"?1:-1;eq.push(c({de:"m"+z,o:o.g[1]?[0,-.07,0]:[-.07,0,0]},{de:"m"+z,o:o.g[1]?[0,.07,0]:[.07,0,0]},.016,"goma"),c({de:"m"+z,o:[0,0,0]},[.34*q,o.ph,.55],.02,"mar"),c([.38*q,o.ph-.05,.52],[.46*q,o.ph-.05,.52],.17,"osc"));});
  pon(id,{p:p,r:[th,0,0],b:{t:o.a,k:o.k,g:o.g},l:{t:[.24,.073,.34],k:[.5,.2,1],d:[.2,0,1]}},{b:{t:o.b,k:o.kb,g:o.g}},eq,{s:[1.4,2.1],cam:o.cam||[130,12]});}
remoPecho("remo-pecho-apoyado",{th:10,ph:1.62,a:[.26,.98,.56],b:[.31,.95,.09],k:[1,-.6,-.2],kb:[1,.05,-1],g:[-1,.2,0]});
remoPecho("remo-maquina-palanca",{th:6,ph:1.62,a:[.22,.92,.54],b:[.24,.86,.05],k:[.6,-1,-.2],kb:[.35,-.2,-1],g:[0,1,0]});
remoPecho("remo-alto-maquina",{th:10,ph:1.85,a:[.28,1.40,.46],b:[.34,1.0,.15],k:[1,-.8,.2],kb:[.7,-.8,-.7],g:[-1,.1,0]});
/* remos con mancuerna */
(function(){var B=bisagra(82,.70,.06),py=.70,eq=[x([-.12,.445,.55],[-.12,.445,-.45],.28,.07,[0,1,0])].concat([-.32,.42].reduce(function(a,z){return a.concat([x([-.12,.41,z],[-.12,.03,z],.07,.05,[0,0,1],"mar"),x([-.34,.03,z],[.10,.03,z],.07,.05,null,"osc")]);},[]),[MANL]);
  var A={p:[0,.86,-.38],r:[82,0,0],n:[-15,0,0],lL:{t:[.24,.073,-.36],k:[.2,0,1],d:[.2,0,1]},lR:{t:[-.13,.545,-.82],k:[0,-.3,1],d:[0,-.35,-1]},bR:{t:[-.17,.495,.16],k:[-1,.1,-.3],g:[1,0,.1],l:[.05,0,1],ab:0},bL:{t:[.23,.325,.13],k:[.2,0,-1],g:[0,0,1]}};
  A.lR={t:[-.12,.53,-.55],k:[0,-.6,1],d:[0,-.05,-1]};A.bR.t=[-.17,.495,.24];
  pon("remo-mancuerna-banco",A,{r:[80,0,-4],bL:{t:[.25,.72,-.12],k:[.15,1,-.6],g:[0,0,1]}},eq,{s:[1.4,2.1],cam:[70,12]});
  var A2={p:[0,.84,-.36],r:[62,0,0],n:[-10,0,0],lL:{t:[.13,.073,-.50],k:[.1,0,1],d:[.1,0,1]},lR:{t:[-.13,.073,.02],k:[-.1,0,1],d:[-.1,0,1]},bR:{t:[-.16,.55,.24],k:[-1,.1,-.4],g:[1,0,0]},bL:{t:[.22,.475,.10],k:[.2,0,-1],g:[0,0,1]}};
  pon("remo-mancuerna-apoyo",A2,{r:[60,0,-4],bL:{t:[.24,.80,-.16],k:[.15,.6,-1],g:[0,0,1]}},[MANL,x([-.38,.49,.30],[.06,.49,.30],.40,.05,[0,1,0]),x([-.36,0,.14],[-.36,.47,.14],.04,.04,null,"mar"),x([.04,0,.14],[.04,.47,.14],.04,.04,null,"mar"),x([-.36,0,.46],[-.36,.95,.48],.04,.04,null,"mar"),x([.04,0,.46],[.04,.95,.48],.04,.04,null,"mar"),x([-.36,.82,.48],[.04,.82,.48],.04,.2,[0,1,0])],{s:[1.4,2.1],cam:[75,10]});
  M["remo-mancuerna-apoyo"].k[0].bR.t=[-.16,.535,.24];})();
/* boca abajo en banco inclinado */
function boca(a){var ax=[0,sen(a),cos(a)],fr=[0,-cos(a),sen(a)],p=[0,.80,-.10];var en=function(s,f,X){return [X||0,p[1]+ax[1]*s+fr[1]*f,p[2]+ax[2]*s+fr[2]*f];};
  var pz=[x(en(-.10,.165),en(.46,.165),.27,.07,fr)],m=en(.30,.20);pz.push(x(m,[0,.03,m[2]+.12],.07,.05,[0,0,1],"mar"),x([-.25,.03,m[2]+.12],[.25,.03,m[2]+.12],.07,.05,null,"osc"),x(en(-.02,.20),[0,.03,p[2]+.05],.07,.05,[0,0,1],"mar"),x([-.22,.03,p[2]+.05],[.22,.03,p[2]+.05],.07,.05,null,"osc"),x([0,.06,p[2]+.05],[0,.06,m[2]+.12],.06,.05,null,"mar"));
  return {p:p,r:[90-a,0,0],en:en,pz:pz,sh:en(.458,.026,.21),l:{t:[.17,.13,-.60],k:[.1,-.2,1],d:[.1,-.6,.8],o:38}};}
(function(){var B=boca(38),s=B.sh;pon("remo-inclinado-banco",{p:B.p,r:B.r,n:[-12,0,0],l:B.l,b:{t:[.23,s[1]-.60,s[2]+.02],k:[.5,0,-1],g:[-.4,0,1]}},{b:{t:[.34,s[1]-.25,s[2]-.12],k:[.8,.7,-1],g:[-.4,0,1]}},B.pz.concat([MAN]),{s:[1.4,2.1],cam:[125,12]});
  B=boca(45);s=B.sh;pon("curl-arana",{p:B.p,r:B.r,n:[-12,0,0],l:B.l,b:{u:[.0,-1,.05],k:[0,0,1],e:10,g:[1,0,0]}},{b:{u:[0,-1,.12],k:[0,0,1],e:128,g:[1,0,0]}},B.pz.concat([MAN]),{cam:[75,10]});})();
/* remos inclinado, de pie */
function remoInc(id,th,y,A,B,eq,o){o=o||{};var b=bisagra(th,y,o.zb===undefined?.10:o.zb);pon(id,{p:b.p,r:b.r,n:[-18,0,0],l:o.l||pies(.14),b:A(b.sh)},{b:B(b.sh)},eq,{s:[1.4,2.1],cam:o.cam||[65,10]});}
remoInc("remo-barra",52,.80,function(s){return {t:[.33,s[1]-.585,s[2]+.02],k:[1,0,-.6],g:[-1,0,0]};},function(s){return {t:[.33,.83,.10],k:[.8,.5,-1],g:[-1,0,0]};},[bar(.2)]);
remoInc("remo-barra-supino",48,.80,function(s){return {t:[.26,s[1]-.60,s[2]+.02],k:[.4,0,-1],g:[1,0,0]};},function(s){return {t:[.26,.86,.05],k:[.3,.3,-1],g:[1,0,0]};},[bar(.2)]);
remoInc("remo-mancuernas-inclinado",58,.80,function(s){return {t:[.23,s[1]-.60,s[2]+.02],k:[.5,0,-1],g:[-.3,0,1]};},function(s){return {t:[.30,.80,.04],k:[.4,.5,-1],g:[-.1,0,1]};},[MAN]);
remoInc("remo-smith",52,.80,function(s){return {t:[.33,s[1]-.585,.16],k:[1,0,-.6],g:[-1,0,0]};},function(s){return {t:[.33,.84,.16],k:[.8,.5,-1],g:[-1,0,0]};},[bar(.2)].concat(smith(.16)),{cam:[55,10]});
(function(){var f=[0,.10,-1.05];remoInc("remo-t-libre",50,.80,function(s){return {t:[.065,.46,.17],k:[.6,0,-1],g:[0,.25,1]};},function(s){return {t:[.065,.80,.10],k:[.5,.4,-1],g:[0,.25,1]};},
    [c(f,{de:"mm",a:f,k:-.38,o:[0,-.05,0]},.018,"hie"),c({de:"mm",a:f,k:-.12,o:[-.0,-.05,.0]},{de:"mm",a:f,k:-.16,o:[0,-.05,0]},.19,"osc"),x([-.12,.05,-1.1],[.12,.05,-1.1],.2,.1,null,"goma"),c({de:"mL",o:[0,-.02,-.07]},{de:"mL",o:[0,.02,.07]},.014,"hie"),c({de:"mR",o:[0,-.02,-.07]},{de:"mR",o:[0,.02,.07]},.014,"hie"),c({de:"mL",o:[0,-.0,.04]},{de:"mR",o:[0,0,.04]},.012,"hie")],{l:pies(.24),cam:[70,10]});
  var g=[.24,.08,-1.05];M["remo-landmine"]=null;pon("remo-landmine",{p:[0,.80,-.34],r:[58,0,0],n:[-15,0,0],lL:pies(.02,-.48,.1),lR:{t:[-.15,.073,.06],k:[-.1,0,1],d:[-.1,0,1]},bL:{t:[.24,.45,.13],k:[.3,0,-1],g:[0,.2,1]},bR:{t:[-.17,.60,.13],k:[-1,.2,-.4],g:[1,0,.2]}},{r:[56,0,-4],bL:{t:[.25,.80,-.10],k:[.3,.5,-1],g:[0,.35,1]}},
    [c(g,{de:"mL",a:g,k:-.30},.018,"hie"),c({de:"mL",a:g,k:-.14},{de:"mL",a:g,k:-.18},.17,"osc"),x([.12,.05,-1.1],[.36,.05,-1.1],.2,.1,null,"goma")],{s:[1.4,2.1],cam:[60,12]});M["remo-landmine"].k[0].lL=pies(.14,-.48,.1);})();
/* polea de pie y de rodillas */
(function(){var P=rueda(.12,1.35,.45,0,-1);pon("remo-polea-baja-una-mano",{p:[0,.80,-.10],r:[22,0,0],n:[-8,0,0],lL:pies(.14,-.38,.1),lR:{t:[-.13,.073,.24],k:[-.1,0,1],d:[-.05,0,1]},bL:{t:[.17,.84,.62],k:[.4,-1,0],g:[-.7,.7,0]},bR:{m:"p",t:[-.19,.80,.17],k:[-1,.2,-.4],g:[1,0,0]}},{r:[12,0,0],bL:{t:[.24,.86,.02],k:[.2,.0,-1],g:[0,1,.2]}},torre(.12,1.35,.45,0,-1).concat([{k:"asa",m:"L",a:P}]),{s:[1.4,2.1],cam:[70,10]});
  var Q=rueda(.1,1.15,2.0,0,-1),ro={p:[0,.52,-.05],lL:{t:[.13,.09,-.40],k:[0,0,1],d:[0,-.25,-1]},lR:{t:[-.15,.073,.40],k:[-.1,.3,1],d:[-.05,0,1]}};
  pon("remo-polea-alta-una-mano",mas(ro,{r:[12,0,0],bL:{t:[.18,1.42,.53],k:[.6,-1,0],g:[-1,0,0]},bR:{t:[-.18,.60,.30],k:[-1,0,-.3],g:[1,0,0]}}),{r:[2,0,0],bL:{t:[.27,.98,.12],k:[.4,-1,-.6],g:[0,1,-.3]}},torre(.1,1.15,2.0,0,-1).concat([{k:"asa",m:"L",a:Q}]),{s:[1.4,2.1],cam:[65,8]});
  /* pullover y brazos rectos */
  var T=rueda(0,1.05,2.05,0,-1);[["pullover-polea",32,1],["jalon-brazos-rectos",22,0]].forEach(function(z){var b=bisagra(z[1],.90,.05);var A={p:b.p,r:[z[1],0,0],n:[-8,0,0],l:pies(.14),b:z[2]?{u:[.0,.42,.95],k:[0,-1,0],e:16,g:[0,1,0]}:{u:[.10,.35,.95],k:[0,-1,0],e:12,g:[-1,0,0]}},Bb=z[2]?{u:[.05,-.93,-.12],k:[0,0,1],e:14,g:[0,.2,1]}:{u:[.10,-.95,-.05],k:[0,0,1],e:12,g:[-1,0,0]};
    pon(z[0],A,{r:[z[1]-6,0,0],b:Bb},torre(0,1.05,2.05,0,-1).concat(z[2]?[{k:"cuerda",a:T}]:cabBar(.7)(T)),{s:[1.5,2.2],cam:[65,8]});});})();
(function(){var B=acost(0,.45,0),s=B.sh;pon("pullover-mancuerna",{p:B.p,r:B.r,b:{t:[.035,s[1]+.55,s[2]-.02],k:[1,.2,.4],g:[-.35,1,0],l:[-1,.0,-.5]},l:pies(.24,.40,.3)},{b:{t:[.035,s[1]+.12,s[2]-.54],k:[1,.8,0],g:[-.35,.25,-1],l:[-1,.6,0]}},B.pz.concat([{k:"man1",en:"mm",ej:[0,1,0]}]),{s:[2,1.5],cam:[80,12]});
  M["pullover-mancuerna"].eq.pop();M["pullover-mancuerna"].eq.push({k:"man1",en:"mm",ejh:"manoL",ej:[-.506,.578,.639]});})();
/* hiperextensiones: el muslo queda fijo en el cojín y el tronco sube */
(function(){var pie_=[.12,.32,-.62],h=[0,.86,0],A={p:h,r:[118,0,0],c:[14,0,0],n:[5,0,0],l:{t:pie_,k:[0,-.4,1],d:[0,-.55,.85]},b:{m:"t",t:[.10,1.28,.19],k:[1,-.6,.4],g:[-.5,1,0],ab:0}},K=[118,98,78,58,45].map(function(a,i){return {r:[a,0,0],c:[14-3.5*i,0,0]};});
  pon("hiperextensiones",mas(A,K[0]),K.slice(1),[x([-.17,.80,.09],[.17,.80,.09],.22,.10,[0,.75,.66]),x([0,.75,.05],[0,.03,-.05],.08,.06,[0,0,1],"mar"),x([-.17,.27,-.72],[.17,.27,-.72],.26,.04,[0,.85,.5],"osc"),x([0,.65,.0],[0,.22,-.75],.07,.06,null,"mar"),c([-.2,.43,-.68],[.2,.43,-.68],.05,"pad"),x([-.28,.03,-.05],[.28,.03,-.05],.08,.06,null,"osc"),x([0,.03,-.05],[0,.03,-.80],.07,.05,null,"mar"),x([0,.03,-.78],[0,.24,-.74],.07,.05,[0,0,1],"mar"),x([-.24,.03,-.80],[.24,.03,-.80],.08,.06,null,"osc")],{s:[1.6,2.2],via:1,cam:[75,8]});})();

/* ================= HOMBRO ================= */
var ARR=[.24,2.0,.03];
function pressH(id,o){var sent=o.sent,B=sent?acost(o.ang||82,.45,0,.72):null,p=sent?B.p:[0,.935,0],sy=(sent?B.sh[1]:1.393),sz=sent?B.sh[2]:.018,wa=o.wa||.24,wb=o.wb||.36,
  A={p:p,r:sent?B.r:[-2,0,0],b:{t:[wb,sy+(o.dy===undefined?.07:o.dy),sz+(o.dz===undefined?.10:o.dz)],k:o.k||[.9,-1,.35],g:o.g||[-1,0,0],w:-12},l:sent?pies(.24,.38,.25):pies(.14)},
  up={b:{t:[wa,sy+Math.sqrt(.40-(wa-.21)*(wa-.21)),sz+(o.za===undefined?.02:o.za)],k:o.kb||[1,-.4,.5],g:o.gb||o.g||[-1,0,0],w:-12}};
  pon(id,A,up,(sent?B.pz:[]).concat(o.eq),{s:[1.4,2],cam:o.cam||[35,6]});}
pressH("press-militar-mancuernas",{sent:1,eq:[MAN]});
pressH("press-hombro-pie",{eq:[MAN]});
pressH("press-arnold",{sent:1,wb:.13,dy:.06,dz:.24,k:[.25,-1,.5],g:[1,0,0],gb:[-1,0,.02],eq:[MAN]});
(function(){var m=M["press-arnold"],a=m.k[0],b=m.k[1];m.k=[a,{b:{t:[.36,a.b.t[1]+.12,.06],k:[.9,-1,.2],g:[.02,.05,-1],w:-12}},b];m.via=1;m.s=[1.8,2.2];})();
pressH("press-militar-barra",{wb:.29,wa:.29,dy:.03,dz:.15,k:[.35,-1,.35],eq:[bar(.2)]});
pressH("press-militar-barra-sentado",{sent:1,wb:.33,wa:.33,dy:.05,dz:.17,k:[.6,-1,.3],eq:[bar(.2)].concat(soportes(-.30,1.45))});
pressH("press-hombro-smith",{sent:1,ang:80,wb:.35,wa:.35,dy:.05,dz:.14,za:.14,k:[.8,-1,.2],eq:[bar(.2)].concat(smith(.08))});
(function(){var m=M["press-hombro-smith"],z=m.k[0].b.t[2];m.k[1].b.t[2]=z;m.eq=m.eq.filter(function(q){return !(q.k==="c"&&q.a[0]&&Math.abs(q.a[0])===.78)&&!(q.k==="x"&&Math.abs(q.a[0])===.78);}).concat(smith(z));})();
pressH("press-hombro-maquina",{sent:1,ang:82,wb:.34,wa:.27,dy:.05,dz:.13,k:[1,-1,.1],eq:[].concat(["L","R"].reduce(function(a,s){var q=s==="L"?1:-1;return a.concat([c({de:"m"+s,o:[-.08*q,0,0]},{de:"m"+s,o:[.09*q,0,0]},.016,"goma"),c({de:"m"+s,o:[.09*q,0,0]},[.46*q,1.0,-.55],.02,"mar"),x([.46*q,.03,-.55],[.46*q,1.05,-.55],.07,.06,null,"mar")]);},[x([-.46,1.0,-.55],[.46,1.0,-.55],.07,.06,null,"mar"),x([-.14,.42,-.62],[.14,.42,-.62],.14,.75,[0,1,0],"goma"),x([-.46,.03,-.55],[.46,.03,-.55],.08,.06,null,"osc")]))});
pressH("press-hombro-polea",{sent:1,wb:.36,wa:.25,eq:torre(.75,-.12,.18,-1,0).concat(torre(-.75,-.12,.18,1,0),[{k:"asa",m:"L",a:rueda(.75,-.12,.18,-1,0)},{k:"asa",m:"R",a:rueda(-.75,-.12,.18,1,0)}])});
var LA={u:[.13,-1,.05],k:[0,0,1],e:12,g:[.1,0,1]},LB={u:[1,-.06,.22],k:[0,0,1],e:14,g:[0,-.05,1]};
pon("elevaciones-laterales",parado({r:[4,0,0],b:LA}),{b:LB},[MAN],{cam:[15,6]});
(function(){var B=acost(88,.45,0,.62);pon("laterales-sentado",{p:B.p,r:B.r,b:LA,l:pies(.15,.40,.15)},{b:LB},B.pz.concat([MAN]),{cam:[20,8]});
  var P=rueda(-.85,-.16,.22,1,0);pon("elevaciones-laterales-polea",parado({r:[3,0,0],bL:{u:[-.22,-1,-.22],k:[0,0,1],e:8,g:[.2,0,1]},bR:mas(CADERA,{})}),{bL:{u:[1,-.06,.12],k:[0,0,1],e:12,g:[0,0,1]}},torre(-.85,-.16,.22,1,0).concat([{k:"asa",m:"L",a:P}]),{cam:[20,8]});
  /* de lado en banco inclinado */
  var a=45,q=[0,0,0];pon("lateral-inclinado",{p:[0,.66,.0],r:[0,0,48],n:[0,-10,0],bL:{u:[-.72,-.70,.12],k:[0,0,1],e:10,g:[0,.1,1]},bR:{u:[-.35,-1,.35],k:[1,0,1],e:55,g:[0,0,1]},lL:{t:[.62,.073,.22],k:[.3,.5,1],d:[.5,0,1]},lR:{t:[.50,.073,-.12],k:[.3,.5,1],d:[.5,0,1]}},{bL:{u:[.28,1,.15],k:[0,0,1],e:12,g:[0,.05,1]}},
    [x([-.13,.44,0],[-.70,1.02,0],.34,.07,[-.7,-.7,0]),x([-.14,.40,0],[.28,.42,0],.32,.07,[0,1,0]),x([-.45,.72,0],[-.45,.03,0],.07,.05,[1,0,0],"mar"),x([.10,.38,0],[.10,.03,0],.07,.05,[1,0,0],"mar"),x([-.45,.03,-.24],[-.45,.03,.24],.07,.05,null,"osc"),x([.10,.03,-.22],[.10,.03,.22],.07,.05,null,"osc"),x([-.45,.06,0],[.1,.06,0],.06,.05,null,"mar"),MANL],{cam:[12,8]});
  M["lateral-inclinado"].k[1].bL={u:[.55,.85,.12],k:[0,0,1],e:12,g:[0,0,1]};})();
pon("frontales-mancuernas",parado({b:{u:[.0,-1,.12],k:[0,0,1],e:8,g:[-1,0,0]}}),{b:{u:[.0,.02,1],k:[0,1,0],e:8,g:[-1,.15,0]}},[MAN],{cam:[60,6]});
(function(){var P=rueda(.1,-.75,.22,0,1);pon("frontales-polea",parado({bL:{u:[.02,-1,-.05],k:[0,0,1],e:8,g:[-1,0,0]},bR:CADERA}),{bL:{u:[0,.02,1],k:[0,1,0],e:8,g:[-1,0,0]}},torre(.1,-.75,.22,0,1).concat([{k:"asa",m:"L",a:P}]),{cam:[62,8]});
  var X=.95,Q=rueda(-X,.25,1.38,1,0);pon("aperturas-inversas-polea",parado({bL:{u:[-.42,-.05,1],k:[1,0,0],e:10,g:[0,1,0]},bR:CADERA}),{bL:{u:[1,-.03,-.12],k:[0,0,1],e:10,g:[0,1,0]}},torre(-X,.25,1.38,1,0).concat([{k:"asa",m:"L",a:Q}]),{s:[1.4,2.1],cam:[20,14]});})();
(function(){var b=bisagra(68,.82,.08),A={u:[.06,-1,.03],k:[1,0,.3],e:16,g:[-.2,0,1]},B={u:[1,.12,.10],k:[0,-1,0],e:16,g:[0,-.1,1]};
  pon("pajaros-mancuernas",{p:b.p,r:b.r,n:[-15,0,0],l:pies(.14),b:A},{b:B},[MAN],{s:[1.4,2.1],cam:[25,12]});
  pon("pajaros-sentado",{p:[0,.575,-.02],r:[62,0,0],n:[-15,0,0],l:pies(.12,.40,.05),b:{u:[.02,-1,.10],k:[1,0,.3],e:16,g:[-.2,0,1]}},{b:B},[x([0,.415,-.22],[0,.415,.16],.32,.07,[0,1,0]),x([0,.38,-.03],[0,.03,-.03],.07,.05,[0,0,1],"mar"),x([-.22,.03,-.03],[.22,.03,-.03],.07,.05,null,"osc"),x([0,.03,-.22],[0,.03,.18],.07,.05,null,"osc"),MAN],{s:[1.4,2.1],cam:[30,12]});
  var P=rueda(0,1.2,1.62,0,-1);pon("face-pull",parado({r:[-4,0,0],b:{t:[.07,1.46,.62],k:[1,-.3,0],g:[0,-.0,-1]},lL:pies(.13,.14,.1),lR:{t:[-.13,.073,-.18],k:[-.1,0,1],d:[-.1,0,1]}}),{b:{t:[.26,1.585,.17],k:[1,.02,-.45],g:[.25,.1,-1]}},torre(0,1.2,1.62,0,-1).concat([{k:"cuerda",a:P,j:{de:"mm",o:[0,0,.12]}}]),{s:[1.4,2.1],cam:[45,8]});
  M["face-pull"].k[0].b.g=[0,1,-.1];M["face-pull"].k[1].b={t:[.27,1.60,.15],k:[1,-.05,-.5],g:[.2,.35,-1]};
  var X=1.1,Q=rueda(-X,.22,1.0,1,0);pon("rotacion-externa-polea",parado({bL:{u:[.10,-1,.02],k:[-.85,0,.75],e:90,g:[0,1,0]},bR:CADERA}),{bL:{u:[.10,-1,.02],k:[.85,0,.75],e:90,g:[0,1,0]}},torre(-X,.22,1.0,1,0).concat([{k:"asa",m:"L",a:Q},c({h:"bra2L",v:[.30,1.235,-.02]},{h:"pecho",v:[.19,1.20,.03]},.045,"azul")]),{s:[1.4,2],cam:[20,16]});M["rotacion-externa-polea"].eq.pop();})();
pon("remo-menton-barra",parado({b:{t:[.27,.80,.13],k:[1,.2,0],g:[-1,0,0]}}),{b:{t:[.29,1.24,.17],k:[1,.55,.1],g:[-1,0,0]}},[bar(.16,{l:1.6})],{s:[1.4,2.1],cam:[25,6]});
pon("remo-menton-mancuernas",parado({b:{t:[.19,.80,.14],k:[1,.2,0],g:[-1,0,0]}}),{b:{t:[.25,1.24,.16],k:[1,.55,.1],g:[-1,.05,0]}},[MAN],{s:[1.4,2.1],cam:[25,6]});
/* encogimientos: solo suben los hombros */
function encoge(id,b,eq,o){o=o||{};var B=mas(b,{c:[30,-3]});if(b.t){b.t[1]-=.03;B.t=[b.t[0],b.t[1]+.105,b.t[2]];}b.c=[-5,0];pon(id,parado(mas({b:b},o.a)),{b:B},eq,{s:[1.2,1.8],cam:o.cam||[152,8]});}
encoge("encogimientos-barra",{t:[.27,.795,.14],k:[1,0,-.5],g:[-1,0,0]},[bar(.2)]);
encoge("encogimientos-mancuernas",{u:[.12,-1,.02],k:[0,0,1],e:5,g:[0,0,1]},[MAN]);
encoge("encogimientos-polea",{t:[.20,.80,.16],k:[1,0,-.5],g:[-1,0,0]},torre(0,.75,.18,0,-1).concat(cabBar(.6)(rueda(0,.75,.18,0,-1))),{cam:[128,10]});
encoge("encogimientos-maquina",{t:[.33,.79,.02],k:[1,0,-.5],g:[0,0,1]},["L","R"].reduce(function(a,s){var q=s==="L"?1:-1;return a.concat([c({de:"m"+s,o:[0,0,-.09]},{de:"m"+s,o:[0,0,.09]},.017,"goma"),c({de:"m"+s,o:[0,0,-.09]},[.33*q,.95,-.95],.022,"mar"),x([.33*q,.03,-.95],[.33*q,1.0,-.95],.08,.07,null,"mar"),x([.33*q,.03,-1.1],[.33*q,.03,-.3],.08,.06,null,"osc"),c({de:"m"+s,o:[.05*q,.03,-.38]},{de:"m"+s,o:[.12*q,.03,-.38]},.18,"osc")]);},[x([-.33,.95,-.95],[.33,.95,-.95],.08,.07,null,"mar")]),{cam:[140,10]});

/* ================= TRÍCEPS ================= */
/* jalón de tríceps: codo pegado y fijo, solo se mueve el antebrazo */
function jalonT(id,g,eq,o){o=o||{};var P=rueda(0,.72,2.05,0,-1),A={u:[.02,-1,.06],k:[o.kx||0,0,1],e:102,g:g},B={u:[.02,-1,.02],k:[o.kx||0,0,1],e:6,g:o.gb||g};
  var a=o.una?{bL:A,bR:CADERA}:{b:A},b=o.una?{bL:B}:{b:B};pon(id,parado(mas({r:[10,0,0],p:[0,.93,-.06],n:[-4,0,0]},a)),b,torre(0,.72,2.05,0,-1).concat(eq(P)),{s:[1.4,2.1],cam:o.cam||[70,8]});}
var cuerda=function(P){return [{k:"cuerda",a:P}];};
jalonT("jalon-triceps-cuerda",[0,1,.3],cuerda,{kx:-.18,gb:[.2,.3,1]});
jalonT("jalon-triceps-barra",[-1,0,0],cabBar(.62));
jalonT("jalon-triceps-supino",[1,0,0],cabBar(.62));
jalonT("jalon-triceps-v",[-.8,.6,0],function(P){return ["L","R"].map(function(s){var q=s==="L"?1:-1;return c({de:"m"+s,o:[.09*q,-.06,0]},{de:"mm",o:[0,.05,.02]},.013,"hie");}).concat([c({de:"mm",o:[0,.05,.02]},P,.005,"cable")]);},{kx:-.28,gb:[-.8,.6,0]});
jalonT("jalon-triceps-una-mano",[-1,0,0],function(P){return [{k:"asa",m:"L",a:P}];},{una:1});
/* sobre la cabeza */
(function(){var P=rueda(0,-1.0,1.05,0,1),A=parado({p:[0,.90,.05],r:[24,0,0],n:[-6,0,0],lL:{t:[.13,.073,.34],k:[.1,0,1],d:[.1,0,1]},lR:{t:[-.13,.11,-.34],k:[-.1,0,1],d:[-.05,-.3,1],o:22},b:{m:"t",u:[.10,.96,.30],k:[-.05,-.2,-1],e:112,g:[.25,.2,-1]}});
  pon("ext-triceps-polea-cabeza",A,{b:{m:"t",u:[.10,.96,.36],k:[-.05,-.2,-1],e:8,g:[.35,-.6,-.7]}},torre(0,-1.0,1.05,0,1).concat([{k:"cuerda",a:P}]),{s:[1.4,2.1],cam:[78,8]});
  var B=[parado({bL:{u:[.16,1,.10],k:[-.35,0,-1],e:122,g:[-1,0,.4]},bR:CADERA}),{bL:{u:[.10,1,.06],k:[-.35,0,-1],e:6,g:[-1,0,.4]}}];pon("ext-triceps-mancuerna-cabeza",B[0],B[1],[MANL],{s:[1.4,2.1],cam:[140,6]});
  var S=acost(88,.45,0,.62);pon("ext-triceps-sentado",{p:S.p,r:S.r,b:{u:[.02,1,.12],k:[-.38,0,-1],e:112,g:[-.5,0,-.8],l:null},l:pies(.18,.40,.15)},{b:{u:[-.06,1,.10],k:[-.38,0,-1],e:14,g:[-.5,0,-.8]}},S.pz.concat([{k:"man1",en:"mm",ejh:"ant2L",ej:[.428,-.475,.769]}]),{s:[1.4,2.1],cam:[70,8]});
  pon("ext-triceps-barra-cabeza",parado({b:{t:[.17,1.50,-.20],k:[.25,1,.35],g:[-1,0,0]}}),{b:{t:[.17,2.0,.02],k:[.3,.4,1],g:[-1,0,0]}},[bar(.14,{l:1.35})],{s:[1.4,2.1],cam:[68,6]});
  M["ext-triceps-sentado"].k.forEach(function(k){delete k.b.l;});})();
/* acostado: el brazo queda quieto, un poco hacia la cabeza */
function rompe(id,g,eq,o){o=o||{};var B=acost(0,.45,0),A={p:B.p,r:B.r,b:{u:[o.ux||.0,1,-.10],k:[0,-.1,-1],e:6,g:g},l:pies(.24,.40,.3)};pon(id,A,{b:{u:[o.ux||.0,1,-.30],k:[0,-.1,-1],e:o.e||104,g:g}},B.pz.concat(eq),{s:[2,1.4],cam:o.cam||[80,10]});}
rompe("press-frances-mancuernas",[0,0,-1],[MAN]);M["press-frances-mancuernas"].k.forEach(function(k,i){k.b.g=i?[.1,1,-.2]:[0,0,-1];});
rompe("press-frances-barra",[-1,0,0],[bar(.14,{l:1.35})],{ux:-.05});
rompe("ext-triceps-mancuernas-acostado",[-1,0,0],[MAN],{e:112});
(function(){var P=rueda(0,-1.25,.42,0,1);rompe("ext-triceps-polea-acostado",[-1,0,0],torre(0,-1.25,.42,0,1).concat(cabBar(.6)(P)),{ux:-.05,cam:[72,10]});})();
(function(){var B=maqSent(88,.48);pon("ext-triceps-maquina",{p:B.p,r:[6,0,0],b:{u:[.0,-.42,1],k:[0,1,.2],e:112,g:[0,.3,-1]},l:pies(.18,.42,.15)},{b:{u:[.0,-.42,1],k:[0,1,.2],e:8,g:[0,1,.3]}},B.pz.concat([x([-.26,.86,.30],[.26,.86,.30],.26,.07,[0,1,.42]),x([0,.84,.33],[0,.03,.42],.07,.05,[0,0,1],"mar"),x([0,.03,.2],[0,.03,.55],.07,.05,null,"osc"),c({de:"mL",o:[0,0,0]},{de:"ant1L",o:[.10,0,0]},.016,"mar"),c({de:"mR",o:[0,0,0]},{de:"ant1R",o:[-.10,0,0]},.016,"mar"),c({de:"ant1L",o:[.05,0,0]},{de:"ant1L",o:[.14,0,0]},.045,"osc"),c({de:"ant1R",o:[-.05,0,0]},{de:"ant1R",o:[-.14,0,0]},.045,"osc")]),{s:[1.4,2.1],cam:[70,10]});
  var b=bisagra(68,.84,.06);pon("patada-triceps",{p:b.p,r:b.r,n:[-14,0,0],lL:pies(.13,-.28,.1),lR:{t:[-.13,.073,.10],k:[-.1,0,1],d:[-.05,0,1]},bL:{u:[.06,.16,-1],k:[0,-1,0],e:88,g:[0,0,1]},bR:{t:[-.15,.49,.42],k:[-1,.1,-.4],g:[1,0,0]}},{bL:{u:[.06,.16,-1],k:[0,-1,0],e:6,g:[0,1,.1]}},[MANL,x([-.42,.44,.42],[.12,.44,.42],.28,.07,[0,1,0]),x([-.36,.42,.42],[-.36,.03,.42],.07,.05,[1,0,0],"mar"),x([.06,.42,.42],[.06,.03,.42],.07,.05,[1,0,0],"mar"),x([-.36,.03,.24],[-.36,.03,.6],.07,.05,null,"osc"),x([.06,.03,.24],[.06,.03,.6],.07,.05,null,"osc")],{s:[1.4,2.1],cam:[78,10]});})();

/* ================= BÍCEPS Y ANTEBRAZO ================= */
var SUP=[1,.0,.05],NEU=[0,0,1],PRO=[-1,0,0];
function curl(id,g,gb,eq,o){o=o||{};var A={u:o.u||[.05,-1,.04],k:o.k||[0,0,1],e:o.e0||8,g:g},B={u:o.ub||[.05,-1,.14],k:o.k||[0,0,1],e:o.e1||132,g:gb};
  pon(id,parado(mas(mas({},o.a),o.una?{bL:A,bR:o.bR||CADERA}:{b:A})),o.una?{bL:B}:{b:B},eq,{s:[1.4,2.1],cam:o.cam||[50,6]});}
curl("curl-barra",SUP,SUP,[bar(.2,{l:1.7})]);curl("curl-mancuernas",[.8,0,.6],[1,0,.1],[MAN]);
curl("curl-martillo",NEU,[0,1,-.1],[MAN]);curl("curl-inverso-barra",PRO,PRO,[bar(.16,{l:1.6})]);
curl("curl-barra-z",[.9,0,.4],[.9,.3,0],[bar(.16,{l:1.25})],{k:[-.12,0,1]});
curl("martillo-cruzado",NEU,[-.5,.8,0],[MANL],{una:1,k:[-.75,0,.75],bR:{u:[-.12,-1,.03],k:[0,0,1],e:8,g:[0,0,1]},cam:[25,6]});M["martillo-cruzado"].eq=[MAN];
(function(){var A=M["curl-mancuernas"].k;pon("curl-zottman",A[0],[A[1],{b:{u:[.05,-1,.14],k:[0,0,1],e:128,g:[-1,.2,0]}},{b:{u:[.05,-1,.04],k:[0,0,1],e:10,g:[-1,0,0]}}],[MAN],{s:[1.4,.9,2.0,.9],cam:[45,6]});M["curl-zottman"].s=[1.4,.9,2.2];
  var P=rueda(0,.75,.20,0,-1);curl("curl-polea-baja",SUP,SUP,torre(0,.75,.20,0,-1).concat(cabBar(.62)(P)),{a:{p:[0,.935,-.10],r:[-2,0,0],l:pies(.13,-.10)},cam:[70,8]});
  curl("martillo-cuerda",[0,.3,1],[0,1,.2],torre(0,.75,.20,0,-1).concat([{k:"cuerda",a:P}]),{a:{p:[0,.935,-.10],r:[-2,0,0],l:pies(.13,-.10)},k:[-.14,0,1],cam:[70,8]});
  var Q=rueda(.22,-.85,.22,0,1);curl("curl-bayesiano",SUP,SUP,torre(.22,-.85,.22,0,1).concat([{k:"asa",m:"L",a:Q}]),{una:1,u:[.10,-1,-.55],ub:[.08,-1,-.34],e1:122,a:{r:[5,0,0],p:[0,.915,.04],lL:{t:[.13,.10,-.22],k:[.1,0,1],d:[.05,-.25,1],o:18},lR:{t:[-.13,.073,.24],k:[-.1,0,1],d:[-.05,0,1]}},cam:[75,8]});
  var X=1.08;pon("curl-polea-alta",parado({b:{u:[1,.06,.06],k:[0,.35,.1],e:10,g:[0,.2,-1]}}),{b:{u:[1,.06,.06],k:[0,1,.1],e:128,g:[0,.1,-1]}},torre(X,0,1.55,-1,0).concat(torre(-X,0,1.55,1,0),[{k:"asa",m:"L",a:rueda(X,0,1.55,-1,0)},{k:"asa",m:"R",a:rueda(-X,0,1.55,1,0)}]),{s:[1.4,2.1],cam:[12,8]});
  M["curl-polea-alta"].k[0].b.k=[0,1,.1];
  /* inclinado: el brazo cuelga detrás del tronco */
  var B=acost(52,.45,0,.80);[["curl-inclinado",[.9,0,.4],[1,0,.1]],["martillo-inclinado",[0,.2,1],[0,1,.1]]].forEach(function(z){pon(z[0],{p:B.p,r:B.r,n:[6,0,0],b:{u:[.12,-1,-.02],k:[0,0,1],e:8,g:z[1]},l:pies(.22,.44,.25)},{b:{u:[.10,-1,.04],k:[0,0,1],e:128,g:z[2]}},B.pz.concat([MAN]),{s:[1.4,2.1],cam:[68,8]});});
  pon("curl-concentrado",{p:[0,.575,0],r:[42,0,0],c:[10,0,0],n:[-5,0,0],bL:{t:[.155,.29,.50],k:[1,0,-.4],g:[.6,0,.8]},bR:{t:[-.20,.62,.32],k:[-1,.3,-.3],g:[1,0,.2],ab:0},l:{t:[.36,.073,.36],k:[.8,.2,1],d:[.35,0,1]}},{},[x([0,.415,-.20],[0,.415,.16],.34,.07,[0,1,0]),x([0,.38,-.02],[0,.03,-.02],.07,.05,[0,0,1],"mar"),x([-.22,.03,-.02],[.22,.03,-.02],.07,.05,null,"osc"),MANL],{s:[1.4,2.1],cam:[20,10]});
  M["curl-concentrado"].k[0].bL={u:[-.02,-1,.16],k:[-.55,0,.8],e:12,g:[.8,0,.6]};M["curl-concentrado"].k[1].bL={u:[-.02,-1,.22],k:[-.55,0,.8],e:125,g:[.85,.1,.5]};})();
/* predicador: brazo apoyado en el cojín */
function predi(id,g,eq,o){o=o||{};var y=.50,A={p:[0,y+.115,-.12],r:[14,0,0],c:[8,0,0],n:[-6,0,0],l:{t:[.22,.073,.22],k:[.5,.2,1],d:[.2,0,1]}},b0={u:[-.04,-.78,.72],k:[0,.72,.78],e:12,g:g},b1={u:[-.04,-.78,.72],k:[0,.72,.78],e:o.e1||106,g:g};
  if(o.una){A.bL=mas(b0,{u:[-.15,-.78,.72]});A.bR={t:[-.22,.86,.36],k:[-1,-.3,0],g:[1,0,0],ab:0};}else A.b=b0;
  pon(id,A,o.una?{bL:mas(b1,{u:[-.15,-.78,.72]})}:{b:b1},[x([0,y-.035,-.32],[0,y-.035,.04],.30,.07,[0,1,0]),x([0,y-.07,-.14],[0,.03,-.14],.07,.05,[0,0,1],"mar"),x([-.25,.03,-.2],[.25,.03,-.2],.07,.05,null,"osc"),x([-.30,.80,.225],[.30,.80,.225],.42,.08,[0,.72,.78]),x([0,.76,.24],[0,.03,.34],.08,.06,[0,0,1],"mar"),x([0,.03,-.2],[0,.03,.45],.08,.06,null,"mar"),x([-.25,.03,.42],[.25,.03,.42],.07,.05,null,"osc")].concat(eq),{s:[1.4,2.1],cam:o.cam||[72,10]});}
predi("curl-predicador",SUP,[bar(.14,{l:1.25})]);predi("curl-predicador-barra",SUP,[bar(.18,{l:1.6})]);predi("curl-predicador-mancuerna",SUP,[MANL],{una:1,cam:[60,10]});
predi("curl-maquina",SUP,["L","R"].reduce(function(a,s){var q=s==="L"?1:-1;return a.concat([c({de:"m"+s,o:[-.07,0,0]},{de:"m"+s,o:[.07,0,0]},.016,"goma"),c({de:"m"+s,o:[.09*q,0,0]},{de:"ant1"+s,o:[.17*q,0,0]},.017,"mar"),c({de:"m"+s,o:[0,0,0]},{de:"m"+s,o:[.09*q,0,0]},.014,"mar"),c({de:"ant1"+s,o:[.10*q,0,0]},{de:"ant1"+s,o:[.20*q,0,0]},.05,"osc")]);},[x([-.14,.42,.62],[.14,.42,.62],.14,.75,[0,1,0],"goma"),x([0,.05,.4],[0,.05,.62],.08,.06,null,"mar")]));
/* muñeca: antebrazo apoyado en el muslo o en el banco */
(function(){var se={p:[0,.575,-.12],r:[36,0,0],c:[12,0,0],n:[-6,0,0],l:pies(.17,.30,.08)},ban=[x([0,.415,-.32],[0,.415,.06],.32,.07,[0,1,0]),x([0,.38,-.13],[0,.03,-.13],.07,.05,[0,0,1],"mar"),x([-.22,.03,-.13],[.22,.03,-.13],.07,.05,null,"osc")];
  function mun(g,w){return {t:[.18,.685,.44],k:[.5,-.2,-1],g:g,w:w};}
  pon("curl-muneca",mas(se,{b:mun([1,0,0],-42)}),{b:mun([1,0,0],42)},ban.concat([MAN]),{s:[1.2,1.8],cam:[72,12]});
  /* arrodillado con el antebrazo sobre el banco */
  var ar={p:[0,.50,-.42],r:[24,0,0],c:[10,0,0],n:[4,0,0],l:{t:[.13,.09,-.80],k:[0,-.2,1],d:[0,-.25,-1]}},bk=[x([-.52,.44,.08],[.52,.44,.08],.30,.07,[0,1,0]),x([-.38,.4,.08],[-.38,.03,.08],.07,.05,[1,0,0],"mar"),x([.38,.4,.08],[.38,.03,.08],.07,.05,[1,0,0],"mar"),x([-.38,.03,-.1],[-.38,.03,.26],.07,.05,null,"osc"),x([.38,.03,-.1],[.38,.03,.26],.07,.05,null,"osc")];
  function mb(g,w){return {t:[.17,.53,.30],k:[.4,-.3,-1],g:g,w:w};}
  pon("curl-muneca-barra",mas(ar,{b:mb([1,0,0],-40)}),{b:mb([1,0,0],42)},bk.concat([bar(.12,{l:1.2})]),{s:[1.2,1.8],cam:[60,12]});
  pon("curl-muneca-inverso-barra",mas(ar,{b:mb([-1,0,0],45)}),{b:mb([-1,0,0],-38)},bk.concat([bar(.10,{l:1.2})]),{s:[1.2,1.8],cam:[60,12]});
  var P=rueda(0,.95,.20,0,-1);pon("curl-muneca-polea",mas(se,{b:mun([1,0,0],-42)}),{b:mun([1,0,0],42)},ban.concat(torre(0,.95,.20,0,-1),cabBar(.55)(P)),{s:[1.2,1.8],cam:[72,12]});})();
/* curl de muñeca: el agarre se queda en el eje de la muñeca, así que se corrige la mano según el giro */

/* ================= PIERNA ================= */
/* sentadilla: th = inclinación abajo, y = altura de la cadera abajo; la barra queda sobre el medio pie */
function sent(id,b,eq,o){o=o||{};var w=o.w||.17,ab=o.ab===undefined?.35:o.ab,al=o.al===undefined?.12:o.al,mid=.055,f=function(y,th){return [0,y,o.z!==undefined?mix(o.z0||0,o.z,(.93-y)/(.93-o.y)):mid-.5*sen(th)+al*cos(th)];};
  var l={t:[w,.073,0],k:[ab*1.15,0,1],d:[ab,0,1]},K=[.93,.78,.62,o.y||.46].map(function(y,i){var th=(o.th===undefined?42:o.th)*[.06,.55,.88,1][i]+(i?0:0);return {p:f(y,th),r:[th,0,0],n:[-th*.45,0,0]};});
  K[0]=mas(mas({l:l},Array.isArray(b)?{}:{b:b}),K[0]);if(o.fb)K.forEach(function(k){k.b=o.fb(k);});
  pon(id,K[0],K.slice(1),eq,{s:[2.1,1.4],via:1,cam:o.cam||[48,8]});}
function mix(a,b,t){return a+(b-a)*Math.max(0,Math.min(1,t));}
var ESP=[0,1.47,-.125],BE={m:"t",t:[.36,1.455,-.115],k:[.5,-1,-.55],g:[-1,0,0]},BB=function(d,o){return bar(d||.2,mas({en:hueso("pecho",ESP),ej:[1,0,0]},o));};
var RACK=soportes(-.52,1.45,.62);
sent("sentadilla-barra",BE,[BB()],{});
sent("sentadilla-smith",BE,[BB()].concat(smith(.055)),{th:32,z:-.12,z0:.0,y:.46});
(function(){var m=M["sentadilla-smith"];m.k.forEach(function(k){k.p[2]=.055-.5*sen(k.r[0])+.12*cos(k.r[0]);});m.k[0].l.t[2]=.10;m.k[0].l.d=[.35,0,1];})();
sent("sentadilla-cajon",BE,[BB(),x([-.24,.345,-.34],[.24,.345,-.34],.36,.10,[0,1,0]),x([-.17,.15,-.34],[.17,.15,-.34],.32,.30,[0,1,0],"mar")],{y:.51,th:46,w:.22});
sent("sentadilla-frontal",{m:"t",t:[.20,1.475,.135],k:[.35,.05,1],g:[-1,0,-.15]},[bar(.2,{en:hueso("pecho",[0,1.455,.115]),ej:[1,0,0]})],{th:20,al:-.10});
M["sentadilla-frontal"].k[0].b={m:"t",u:[.15,-.05,1],k:[-.05,.75,-.7],e:143,g:[-1,.1,0]};
sent("sentadilla-goblet",{m:"t",t:[.045,1.32,.27],k:[.45,-1,.1],g:[-.7,0,-.7],l:[0,1,0]},[{k:"man1",en:hueso("pecho",[0,1.27,.27]),ej:[0,1,0],ejh:"pecho",d:.07}],{th:22,al:-.08,w:.19,y:.44});
sent("sentadilla-mancuernas",null,[MAN],{th:36,al:.02,fb:function(){return {u:[.10,-1,.03],k:[0,0,1],e:6,g:[0,0,1]};}});
sent("sentadilla-sumo-mancuerna",null,[{k:"man1",en:{de:"mm",o:[0,-.09,0]},ej:[0,1,0],d:.075}],{th:18,al:.03,w:.36,ab:.9,y:.52,cam:[20,8],fb:function(k){return {u:[-.28,-1,.08],k:[0,0,1],e:8,g:[-.6,0,.8]};}});
/* zancadas */
function zanc(id,b,eq,o){o=o||{};var zf=.36,zb=-.42,arr={p:[0,.86,-.03],r:[4,0,0],lL:{t:[.10,.073,zf],k:[.05,0,1],d:[.03,0,1]},lR:{t:[-.10,.15,zb],k:[-.05,-.2,1],d:[-.02,-.75,.65],o:48}},ab={p:[0,.50,-.02],r:[8,0,0]};
  var A,B,x_={s:[1.9,1.4],cam:o.cam||[68,8]};if(b)arr.b=b;
  if(o.fija){pon(id,arr,ab,eq,x_);return;}
  var pie=parado({lL:pies(.10,0,.05),lR:pies(.10,0,.05)});pie.lR={t:[-.10,.073,0],k:[-.05,0,1],d:[-.03,0,1]};if(b)pie.b=b;
  var alto=o.atras?{lR:{t:[-.10,.26,-.22],k:[-.05,-.1,1],d:[-.02,-.6,.7],o:20},lL:{t:[.10,.073,0],k:[.05,0,1],d:[.03,0,1]},p:[0,.90,-.02],r:[6,0,0]}:{lL:{t:[.10,.28,.24],k:[.05,0,1],d:[.03,0,1]},lR:{t:[-.10,.09,0],k:[-.05,0,1],d:[-.03,-.15,1],o:8},p:[0,.915,.03],r:[2,0,0]};
  var dz=o.atras?-.36:0,mv=function(q){return mas(q,{t:[q.t[0],q.t[1],q.t[2]+dz]});};
  var fin=mas(ab,{p:[0,.50,-.02+dz],lL:mv(arr.lL),lR:mv(arr.lR)}),med=mas(arr,{p:[0,.80,-.06+dz*.9],lL:mv(arr.lL),lR:mv(arr.lR)});if(o.atras){med.p=[0,.80,-.26];}delete med.b;
  pon(id,pie,[alto,med,fin],eq,{s:[2.3,1.9],via:1,cam:x_.cam});}
var BC={u:[.10,-1,.0],k:[0,0,1],e:6,g:[0,0,1]};
zanc("split-squat",BC,[MAN],{fija:1});zanc("zancadas",BC,[MAN]);zanc("zancada-atras",BC,[MAN],{atras:1});zanc("zancadas-barra",BE,[BB()],{cam:[55,8]});
zanc("split-smith",BE,[BB()].concat(smith(-.17)),{fija:1,cam:[55,8]});
(function(){var m=M["split-smith"];m.k.forEach(function(k){k.r=[4,0,0];k.p[2]=-.17-.5*sen(4)+.12*cos(4);});
  var y=.44,caja=[x([-.30,y-.04,.42],[.30,y-.04,.42],.42,.08,[0,1,0]),x([-.22,.2,.42],[.22,.2,.42],.30,.34,[0,1,0],"mar")];
  pon("subidas-banco",parado({p:[0,.93,-.02],lL:{t:[.11,.073,0],k:[.05,0,1],d:[.05,0,1]},lR:{t:[-.11,.073,0],k:[-.05,0,1],d:[-.05,0,1]},b:BC}),[{p:[0,.92,.0],r:[6,0,0],lL:{t:[.11,.56,.18],k:[.05,.3,1],d:[.05,0,1]}},{p:[0,.92,.06],r:[14,0,0],lL:{t:[.11,y+.073,.36],k:[.05,.3,1],d:[.05,0,1]}},{p:[0,1.14,.27],r:[12,0,0],lL:{t:[.11,y+.073,.36],k:[.05,.3,1],d:[.05,0,1]},lR:{t:[-.11,.36,.06],k:[-.05,0,1],d:[-.05,-.5,1]}},{p:[0,1.375,.36],r:[2,0,0],lL:{t:[.11,y+.073,.36],k:[.05,.3,1],d:[.05,0,1]},lR:{t:[-.11,y+.073,.36],k:[-.05,.1,1],d:[-.05,0,1]}}],[MAN].concat(caja),{s:[2.1,2.3],via:1,cam:[68,8]});})();
/* prensa a 45° */
function prensa(id,A,B,o){o=o||{};var q=[0,.7071,.7071],p=[0,.40,0],pt=function(d,X){return {t:[X||.16,p[1]+q[1]*d-.05,p[2]+q[2]*d+.05],k:[.35,.7,-.7],d:[.1,.70,-.71]};};
  var pose=function(d,f){var l=pt(d);if(f)l.d=f;return {l:l,q:{s:[0,p[1]+q[1]*d-.05,p[2]+q[2]*d+.05]}};},pl=function(a,b){return {de:"$s",o:[a,b[0],b[1]]};};
  var eq=[x([0,.27,-.10],[0,.27,.18],.36,.08,[0,1,.35]),x([0,.36,-.14],[0,.98,-.56],.34,.09,[0,.56,.83]),x([-.28,.03,-.6],[-.28,.03,1.2],.07,.06,null,"osc"),x([.28,.03,-.6],[.28,.03,1.2],.07,.06,null,"osc"),x([-.28,.05,1.1],[.28,.05,1.1],.07,.06,null,"osc"),x([-.28,.05,-.5],[.28,.05,-.5],.07,.06,null,"osc"),
    c([.34,.12,.25],[.34,1.25,1.38],.022,"hie"),c([-.34,.12,.25],[-.34,1.25,1.38],.022,"hie"),x([.34,1.2,1.33],[.34,.03,1.2],.06,.06,null,"mar"),x([-.34,1.2,1.33],[-.34,.03,1.2],.06,.06,null,"mar"),x([0,.6,-.32],[0,.05,-.5],.07,.06,null,"mar"),x([0,.24,.0],[0,.05,.1],.07,.06,null,"mar"),
    x(pl(-.30,[.055,.055]),pl(.30,[.055,.055]),.44,.04,q,"osc"),c(pl(-.34,[.10,.10]),pl(-.50,[.10,.10]),.19,"osc"),c(pl(.34,[.10,.10]),pl(.50,[.10,.10]),.19,"osc"),c(pl(-.34,[.10,.10]),pl(.34,[.10,.10]),.02,"hie")];
  pon(id,mas({p:p,r:[-52,0,0],n:[16,0,0],b:{t:[.25,.30,.10],k:[1,.1,-.6],g:[0,.5,1]}},pose(A[0],A[1])),pose(B[0],B[1]),eq,{s:o.s||[2.1,1.4],cam:[72,10]});return M[id];}
prensa("prensa",[.845],[.40]);
(function(){var m=prensa("talones-prensa",[.865,[.1,.55,-.80]],[.865,[.1,.98,-.15]],{s:[1.2,2]});var q=.7071;m.k[1].q.s=m.k[1].q.s.map(function(v,i){return i?v+.075*q:v;});m.k[0].q.s=m.k[0].q.s.map(function(v,i){return i?v-.02*q:v;});m.k.forEach(function(k){k.l.t=[.10,k.l.t[1],k.l.t[2]];});
  m.k[0].l.d=[.05,.45,-.90];m.k[1].l.d=[.05,.95,-.28];
  /* hack */
  var a=26,ax=[0,cos(a),-sen(a)],po=function(s){return {p:[0,.25+ax[1]*s,.17+ax[2]*s],r:[-a,0,0]};};
  pon("sentadilla-hack",mas({n:[12,0,0],l:{t:[.17,.17,.36],k:[.35,.2,1],d:[.25,.25,1]},b:{m:"t",t:[.25,1.50,.20],k:[1,-1,.1],g:[0,1,0]}},po(.72)),po(.33),[
    x({h:"pelvis",v:[0,.90,-.17]},{h:"pecho",v:[0,1.55,-.19]},.34,.08,[0,.44,.9]),x({h:"pecho",v:[.12,1.53,.02]},{h:"pecho",v:[.12,1.53,-.16]},.10,.07,[0,.9,-.44]),x({h:"pecho",v:[-.12,1.53,.02]},{h:"pecho",v:[-.12,1.53,-.16]},.10,.07,[0,.9,-.44]),x([-.30,.09,.42],[.30,.09,.42],.42,.04,[0,.97,-.24],"osc"),
    c([.26,.10,.02],[.26,1.95,-.88],.022,"hie"),c([-.26,.10,.02],[-.26,1.95,-.88],.022,"hie"),x([.26,1.9,-.86],[.26,.03,-.86],.06,.06,null,"mar"),x([-.26,1.9,-.86],[-.26,.03,-.86],.06,.06,null,"mar"),x([.26,.03,-.9],[.26,.03,.6],.07,.06,null,"osc"),x([-.26,.03,-.9],[-.26,.03,.6],.07,.06,null,"osc"),x([-.26,1.9,-.86],[.26,1.9,-.86],.06,.06,null,"mar"),
    c({de:"mL",o:[0,-.08,0]},{de:"mL",o:[0,.08,0]},.016,"goma"),c({de:"mR",o:[0,-.08,0]},{de:"mR",o:[0,.08,0]},.016,"goma"),
    c({h:"pecho",v:[.26,1.30,-.24]},{h:"pecho",v:[.42,1.30,-.24]},.18,"osc"),c({h:"pecho",v:[-.26,1.30,-.24]},{h:"pecho",v:[-.42,1.30,-.24]},.18,"osc"),c({h:"pecho",v:[-.26,1.30,-.24]},{h:"pecho",v:[.26,1.30,-.24]},.02,"hie")],{s:[2.1,1.4],cam:[62,8]});})();
/* extensión y curl de pierna en máquina, sentado */
function maqPierna(id,e0,e1,o){o=o||{};var B=acost(o.ang||74,.55,0,.72),f=o.cu?[.17,.13,-.075]:[.17,.135,.085],asa={t:[.24,.56,.05],k:[.6,.1,-1],g:[0,.2,1]};
  var L=function(e){return {u:[.09,-.02,1],k:[0,-1,0],e:e,f:o.cu?0:-4};},A={p:B.p,r:B.r,b:asa},Z={};if(o.una){A.lL=L(e0);A.lR={u:[-.09,-.02,1],k:[0,-1,0],e:88,f:0};Z.lL=L(e1);}else{A.l=L(e0);Z.l=L(e1);}
  var pad=o.una?c(hueso("pantL",[.06,f[1],f[2]]),hueso("pantL",[.30,f[1],f[2]]),.05,"pad"):c(hueso("pantL",[.30,f[1],f[2]]),hueso("pantR",[-.30,f[1],f[2]]),.05,"pad"),ro={de:"pantL",o:[.17,0,0]};
  var eq=B.pz.concat([pad,c(ro,{h:"pantL",v:[.32,f[1],f[2]]},.02,"mar"),c({de:"pantL",o:[.12,0,0]},{de:"pantL",o:[.22,0,0]},.06,"osc"),x([.28,.53,.40],[.28,.03,.35],.07,.06,[0,0,1],"mar"),x([.28,.53,.42],[0,.50,.2],.06,.05,null,"mar"),x([-.24,.03,.35],[.34,.03,.35],.08,.06,null,"osc"),x([.42,.40,-.25],[.70,.40,-.25],.16,.72,[0,1,0],"goma"),x([.3,.03,.35],[.55,.03,-.25],.07,.06,null,"osc"),
    c([.24,.56,-.02],[.24,.56,.12],.016,"goma"),c([-.24,.56,-.02],[-.24,.56,.12],.016,"goma")]);
  if(o.cu)eq.push(c([-.24,.80,.30],[.24,.80,.30],.05,"pad"),c([.24,.80,.30],[.30,.50,.40],.018,"mar"));
  pon(id,A,Z,eq,{s:o.s||[1.4,2.1],cam:o.cam||[52,8]});}
maqPierna("ext-cuadriceps",95,6);maqPierna("ext-cuadriceps-45",92,45);maqPierna("ext-cuadriceps-una",95,6,{una:1});maqPierna("curl-femoral-sentado",8,105,{cu:1,cam:[70,8]});
(function(){ /* femoral acostado, de pie y GHD */
  var ank=c(hueso("pantL",[.30,.15,-.07]),hueso("pantR",[-.30,.15,-.07]),.05,"pad");
  pon("curl-femoral-acostado",{p:[0,.665,0],r:[86,0,0],n:[-14,0,0],l:{u:[.03,-.06,-1],k:[0,1,-.05],e:6,f:10},b:{t:[.20,.40,.52],k:[1,.2,-.2],g:[0,1,.2]}},{l:{u:[.03,-.02,-1],k:[0,1,-.02],e:118,f:-5}},[x([0,.51,-.33],[0,.51,.02],.42,.08,[0,1,.0]),x([0,.525,.0],[0,.50,.62],.42,.08,[0,1,.05]),x([0,.48,.35],[0,.03,.35],.08,.06,[0,0,1],"mar"),x([0,.48,-.2],[0,.03,-.2],.08,.06,[0,0,1],"mar"),x([-.28,.03,.4],[.28,.03,.4],.08,.06,null,"osc"),x([-.28,.03,-.3],[.28,.03,-.3],.08,.06,null,"osc"),x([0,.03,-.3],[0,.03,.4],.08,.06,null,"mar"),
    c([.20,.33,.52],[.20,.48,.52],.016,"goma"),c([-.20,.33,.52],[-.20,.48,.52],.016,"goma"),ank,c({de:"pantL",o:[.16,0,0]},hueso("pantL",[.31,.15,-.07]),.02,"mar"),c({de:"pantL",o:[.10,0,0]},{de:"pantL",o:[.20,0,0]},.055,"osc"),x([.28,.52,-.44],[.28,.03,-.3],.06,.05,[0,0,1],"mar"),x([-.14,.40,.95],[.14,.40,.95],.14,.7,[0,1,0],"goma")],{s:[1.4,2.1],cam:[70,12]});
  pon("curl-femoral-pie",{p:[0,.935,0],r:[14,0,0],n:[-8,0,0],lR:{t:[-.12,.073,0],k:[0,0,1],d:[-.05,0,1]},lL:{u:[.03,-1,.02],k:[0,0,-1],e:6,f:5},b:{t:[.22,1.10,.42],k:[1,-.6,-.2],g:[-1,0,0]}},{lL:{u:[.03,-1,-.02],k:[0,0,-1],e:105,f:0}},[x([-.20,.62,.125],[.24,.62,.125],.07,.20,[0,1,0]),x([-.2,1.0,.24],[.2,1.0,.24],.16,.07,[0,1,-.1]),x([0,.03,.42],[0,1.15,.42],.09,.07,[0,0,1],"mar"),c([-.28,1.10,.42],[.28,1.10,.42],.016,"goma"),x([-.12,.62,.14],[0,.62,.42],.06,.05,null,"mar"),x([0,.98,.26],[0,.98,.42],.06,.05,null,"mar"),x([-.3,.03,.42],[.3,.03,.42],.08,.06,null,"osc"),x([0,.03,-.3],[0,.03,.55],.08,.06,null,"osc"),
    c(hueso("pantL",[.06,.15,-.07]),hueso("pantL",[.29,.15,-.07]),.05,"pad"),c({de:"pantL",o:[.14,0,0]},hueso("pantL",[.30,.15,-.07]),.018,"mar"),c({de:"pantL",o:[.09,0,0]},{de:"pantL",o:[.19,0,0]},.05,"osc"),x([.26,.5,.05],[.02,.45,.42],.05,.05,null,"mar"),x([-.14,.42,.60],[.14,.42,.60],.14,.75,[0,1,0],"goma")],{s:[1.4,2.1],cam:[78,8]});
  /* GHD: rodillas fijas en el cojín, el cuerpo gira en bloque */
  var kn=[0,.98,0],K=[90,75,60,42,22,6].map(function(a){var d=[0,cos(a),sen(a)];return {p:[0,kn[1]+d[1]*.4265,kn[2]+d[2]*.4265],r:[a,0,0]};}),pi=[.11,.98,-.452];
  K[0]=mas({n:[-4,0,0],l:{t:pi,k:[0,-1,.3],d:[0,-1,-.05]},b:{m:"t",t:[.10,1.29,.19],k:[1,-.6,.4],g:[-.5,1,0]}},K[0]);
  pon("glute-ham",K[0],K.slice(1),[c([-.24,.90,.13],[.24,.90,.13],.10,"pad"),x([-.2,.98,-.565],[.2,.98,-.565],.04,.34,[0,1,0],"osc"),c([-.2,1.08,-.44],[.2,1.08,-.44],.045,"pad"),c([-.2,.875,-.44],[.2,.875,-.44],.045,"pad"),x([0,.86,.13],[0,.03,.13],.09,.07,[0,0,1],"mar"),x([0,.80,-.57],[0,.03,-.57],.09,.07,[0,0,1],"mar"),x([0,.45,.13],[0,.45,-.57],.07,.06,null,"mar"),x([-.3,.03,.13],[.3,.03,.13],.08,.06,null,"osc"),x([-.3,.03,-.57],[.3,.03,-.57],.08,.06,null,"osc")],{s:[1.7,2.4],via:1,cam:[78,6]});})();
/* bisagras de cadera */
function hinge(id,L,b,eq,o){o=o||{};var K=L.map(function(q){var a=bisagra(q[0],q[1],o.zb===undefined?.085:o.zb);return {p:[0,a.p[1],a.p[2]],r:a.r,n:[-q[0]*.35,0,0],_s:a.sh};});K[0].l=o.l||pies(.14,0,.12);
  var num=typeof b.t==="number";K.forEach(function(k){if(num)k.b=mas(b,{t:[b.t,Math.max(o.ym||0,k._s[1]-(o.la||.588)),o.zm!==undefined?o.zm:Math.max(o.zh||.06,Math.min(k._s[2]+.0,.16))]});delete k._s;});if(!num)K[0].b=b;
  pon(id,K[0],K.slice(1),eq,{s:o.s||[1.5,2],via:1,cam:o.cam||[65,8]});}
var PM=[[3,.93],[22,.90],[45,.78],[54,.63]].reverse(),RU=[[3,.93],[25,.915],[50,.885],[70,.855]];
hinge("peso-muerto",PM,{t:.24,k:[1,0,-.6],g:[-1,0,0]},[bar(.215)],{ym:.225,zm:.105});
hinge("rack-pull",[[42,.80],[30,.86],[16,.91],[3,.93]],{t:.24,k:[1,0,-.6],g:[-1,0,0]},[bar(.215)].concat(["L","R"].reduce(function(a,s){var q=s==="L"?1:-1;return a.concat([x([.60*q,.47,-.05],[.60*q,.47,.30],.07,.06,null,"osc"),x([.60*q,0,-.05],[.60*q,.9,-.05],.06,.06,null,"mar"),x([.60*q,0,.30],[.60*q,.9,.30],.06,.06,null,"mar"),x([.60*q,.03,-.2],[.60*q,.03,.45],.07,.06,null,"osc")]);},[])),{ym:.52,zm:.11});
hinge("peso-muerto-sumo",[[42,.60],[34,.72],[18,.87],[3,.905]],{t:.14,k:[1,0,-.6],g:[-1,0,0]},[bar(.215)],{ym:.225,zm:.075,zb:.06,l:{t:[.42,.073,0],k:[1,0,.75],d:[.8,0,1]},cam:[35,8],la:.60});
hinge("peso-muerto-rumano",RU,{t:.24,k:[1,0,-.6],g:[-1,0,0]},[bar(.2)],{s:[2.1,1.4],zm:.125,l:mas(pies(.12,0,.1))});
hinge("rumano-mancuernas",RU,{t:.20,k:[1,0,-.6],g:[-1,0,.25]},[MAN],{s:[2.1,1.4],zm:.14,l:pies(.12,0,.1)});
hinge("rumano-smith",RU,{t:.24,k:[1,0,-.6],g:[-1,0,0]},[bar(.2)].concat(smith(.125)),{s:[2.1,1.4],zm:.125,l:pies(.12,0,.1),cam:[55,8]});
hinge("peso-muerto-maquina",[[45,.64],[36,.74],[20,.88],[3,.93]],{t:.33,k:[1,0,-.6],g:[0,0,1]},["L","R"].reduce(function(a,s){var q=s==="L"?1:-1;return a.concat([c({de:"m"+s,o:[0,0,-.08]},{de:"m"+s,o:[0,0,.08]},.017,"goma"),c({de:"m"+s,o:[0,0,-.08]},[.40*q,.30,-1.05],.022,"mar"),c({de:"m"+s,o:[.04*q,0,-.32]},{de:"m"+s,o:[.14*q,0,-.32]},.19,"osc"),x([.40*q,.03,-1.05],[.40*q,.36,-1.05],.08,.07,null,"mar"),x([.40*q,.03,-1.15],[.40*q,.03,.35],.08,.06,null,"osc")]);},[x([-.4,.30,-1.05],[.4,.30,-1.05],.08,.07,null,"mar"),x([-.4,.03,.3],[.4,.03,.3],.08,.06,null,"osc")]),{ym:.30,zm:.02,zb:.04,cam:[58,10]});
hinge("buenos-dias",[[4,.93],[22,.92],[42,.90],[62,.87]],BE,[BB()],{s:[2.1,1.5],zb:.06,l:pies(.15,0,.12)});
(function(){var P=rueda(0,-1.0,.20,0,1);hinge("pull-through",[[62,.80],[45,.86],[24,.92],[3,.935]],{u:[-.16,-1,0],k:[0,0,1],e:8,g:[.2,0,1]},torre(0,-1.0,.20,0,1).concat([{k:"cuerda",a:P}]),{zb:.05,l:pies(.24,0,.2),cam:[70,8]});
  var m=M["pull-through"];[[.045,.42,-.12],[.045,.50,-.06],[.045,.68,.08],[.05,.82,.15]].forEach(function(t,i){m.k[i].b={t:t,k:[1,0,.2],g:[0,.5,1]};});})();
/* hip thrust y puente */
function thrust(id,eq,o){o=o||{};var y=o.piso?.0:.42,sh=[0,y+.10+(o.piso?.03:0),-.42],K=(o.piso?[[-112,1],[-101,1],[-88,1],[-73,1]]:[[-58,1],[-68,1],[-79,1],[-91,1]]).map(function(q){return null;});
  /* la espalda gira sobre el banco: el hombro casi no se mueve y la cadera sube */
  var hy=o.piso?[.125,.19,.255,.31]:[.20,.31,.42,.515],P=hy.map(function(h,i){var dy=h-sh[1],a=Math.asin(Math.max(-1,Math.min(1,dy/.43)))/R;return {p:[0,h,sh[2]+.43*cos(a)],r:[-90-a,0,0],n:[o.piso?6:22+a*.55,0,0]};});
  P[0].l={t:[.17,.073,(o.piso?.40:.44)],k:[.25,1,.3],d:[.2,0,1]};P[0].b=o.b||{m:"p",t:[.33,.985,.185],k:[1,.2,-.4],g:[-1,0,0]};
  pon(id,P[0],P.slice(1),(o.piso?[]:[x([-.50,y-.04,-.50],[.50,y-.04,-.50],.32,.08,[0,1,0]),x([-.38,y-.08,-.5],[-.38,.03,-.5],.07,.05,[1,0,0],"mar"),x([.38,y-.08,-.5],[.38,.03,-.5],.07,.05,[1,0,0],"mar"),x([-.38,.03,-.68],[-.38,.03,-.32],.07,.05,null,"osc"),x([.38,.03,-.68],[.38,.03,-.32],.07,.05,null,"osc")]).concat(eq),{s:[1.4,1.9],via:1,cam:o.cam||[72,8]});}
thrust("hip-thrust",[bar(.205,{en:hueso("pelvis",[0,.985,.185])}),c(hueso("pelvis",[.16,.985,.185]),hueso("pelvis",[-.16,.985,.185]),.04,"goma")]);
var MC={k:"man1",en:hueso("pelvis",[0,.985,.19]),ej:[1,0,0],d:.075};
thrust("hip-thrust-mancuerna",[MC],{b:{m:"p",t:[.17,.985,.20],k:[1,.2,-.4],g:[0,1,.1]}});thrust("puente-gluteo",[MC],{piso:1,b:{m:"p",t:[.17,.985,.20],k:[1,.2,-.4],g:[0,1,.1]}});
/* aductores y abductores */
function abre(id,a0,a1,dentro){var B=acost(76,.50,0,.74),L=function(a){return {u:[sen(a),-.03,cos(a)],k:[0,-1,0],e:78,f:4};},pd=function(s){var q=s==="L"?1:-1,X=dentro?.075:.215;return [x(hueso("mus2"+s,[X*q,.70,.02]),hueso("mus2"+s,[(X+.02*(dentro?1:1))*q,.52,.03]),.17,.06,null,"pad"),c(hueso("mus2"+s,[X*q,.60,.03]),{de:"$c",o:[.10*q,0,0]},.018,"mar")];};
  var A={p:B.p,r:B.r,b:{t:[.27,.55,.02],k:[.8,.1,-1],g:[0,.1,1]},l:L(a0),q:{c:[0,.42,-.02]}};
  pon(id,A,{l:L(a1)},B.pz.concat([c([.27,.55,-.06],[.27,.55,.09],.016,"goma"),c([-.27,.55,-.06],[-.27,.55,.09],.016,"goma"),x([-.14,.42,-.62],[.14,.42,-.62],.14,.78,[0,1,0],"goma"),x([-.27,.5,-.02],[.27,.5,-.02],.05,.05,null,"mar")],["L","R"].reduce(function(a,s){var q=s==="L"?1:-1,X=dentro?.07:.225;return a.concat([x(hueso("mus2"+s,[X*q,.70,.03]),hueso("mus2"+s,[(X+(dentro?.012:.02))*q,.545,.035]),.16,.055,null,"pad"),c(hueso("mus2"+s,[(X+(dentro?-.02:.02))*q,.62,.02]),[.16*q,.42,.05],.018,"mar")]);},[])),{s:[1.4,2.1],cam:[12,24]});}
abre("aductores",42,9,1);abre("abductores",9,42,0);
/* poleas al tobillo */
(function(){var tob=function(P,s){return [c(hueso("pant"+s,[(s==="L"?.255:-.255),.13,.015]),hueso("pant"+s,[(s==="L"?.145:-.145),.13,.015]),.052,"goma"),c(hueso("pant"+s,[(s==="L"?.20:-.20),.13,.015]),P,.005,"cable")];};
  var P=rueda(0,.85,.16,0,-1),ap={t:[.06,1.12,.62],k:[1,-1,0],g:[0,1,0]};
  pon("patada-gluteo-polea",{p:[0,.93,.02],r:[22,0,0],n:[-6,0,0],lR:{t:[-.09,.073,.06],k:[-.1,0,1],d:[-.05,0,1]},lL:{u:[.02,-1,.28],k:[0,0,-1],e:22,f:0},b:{t:[.10,1.10,.60],k:[1,-1,0],g:[0,1,0]}},{r:[28,0,0],lL:{u:[.03,-1,-.42],k:[0,0,-1],e:12,f:8}},torre(0,.85,.16,0,-1).concat(tob(P,"L")),{s:[1.4,2.1],cam:[78,8]});
  M["patada-gluteo-polea"].k[0].b={t:[.15,1.12,.68],k:[1,-1,0],g:[-1,0,0]};M["patada-gluteo-polea"].eq.push(c([-.24,1.12,.68],[.24,1.12,.68],.016,"goma"),c([.2,1.12,.68],[.04,1.12,.84],.014,"mar"),c([-.2,1.12,.68],[-.04,1.12,.84],.014,"mar"));M["patada-gluteo-polea"].cam=[105,8];
  var Q=rueda(1.0,0,.16,-1,0);pon("aductores-polea",parado({p:[-.02,.935,0],r:[0,0,0],lR:pies(-.10,0,-.05),lL:{u:[.52,-1,.10],k:[0,0,-1],e:4,f:0},bL:CADERAL,bR:{t:[-.42,1.02,.26],k:[-1,-.3,-.6],g:[0,0,1]}}),{lL:{u:[-.16,-1,.22],k:[0,0,-1],e:4,f:0}},torre(1.0,0,.16,-1,0).concat(tob(Q,"L"),[x([-.42,.03,.22],[-.42,1.0,.22],.05,.05,null,"mar"),x([-.42,1.0,.05],[-.42,1.0,.40],.05,.05,null,"mar"),x([-.42,.03,.02],[-.42,.03,.42],.08,.06,null,"osc")]),{s:[1.4,2.1],cam:[8,8]});
  M["aductores-polea"].k[0].lR={t:[-.10,.073,0],k:[0,0,1],d:[-.05,0,1]};})();
/* talones: la punta queda fija en el escalón y sube el tobillo. a = ángulo del pie */
function talon(id,base,eq,o){o=o||{};var hy=o.h||.12,f=function(a){var L=.155,ty=hy+.018,X=o.x||.11,tz=.12;return {t:[X,ty+L*sen(a)+.035*cos(a),tz-L*cos(a)+.0],k:[0,0,1],d:[.04,-sen(a)-.0,cos(a)]};};
  var a0=o.a0===undefined?-8:o.a0,a1=o.a1||48,A=f(a0),B=f(a1),pA,pB;A.o=0;B.o=a1*.75;
  if(o.sent){pA=base;pB={};}else{var d=.868;pA=mas(base,{p:[0,A.t[1]+d,A.t[2]-.012]});pB={p:[0,B.t[1]+d,B.t[2]-.012]};}
  var k=o.una?{lL:A}:{l:A},kb=o.una?{lL:B}:{l:B};pon(id,mas(pA,k),mas(pB,kb),[x([-.3,hy-.03,.16],[.3,hy-.03,.16],.20,.06,[0,1,0],"osc"),x([-.24,(hy-.06)/2,.17],[.24,(hy-.06)/2,.17],.14,Math.max(.02,hy-.06),[0,1,0],"mar")].concat(eq),{s:[1.2,2],cam:o.cam||[72,6]});}
(function(){var hom=["L","R"].map(function(s){var q=s==="L"?1:-1;return x(hueso("pecho",[.135*q,1.515,.12]),hueso("pecho",[.135*q,1.515,-.12]),.12,.07,[0,1,0]);}),y0=.93;
  talon("talones-pie",{b:{m:"t",t:[.21,1.50,.22],k:[1,-1,.2],g:[-.3,0,1]}},hom.concat([x(hueso("pecho",[-.2,1.56,-.10]),hueso("pecho",[.2,1.56,-.10]),.06,.05,null,"mar"),x(hueso("pecho",[0,1.56,-.10]),hueso("pecho",[0,1.56,-.50]),.07,.06,null,"mar"),x([0,.03,-.50],[0,2.05,-.50],.11,.09,[0,0,1],"mar"),x([-.14,.45,-.64],[.14,.45,-.64],.14,.8,[0,1,0],"goma"),x([-.3,.03,-.5],[.3,.03,-.5],.08,.06,null,"osc"),x([0,.03,-.5],[0,.03,.2],.08,.06,null,"osc")]));
  talon("talones-smith",{b:BE},[BB()].concat(smith(-.13)),{cam:[60,6]});
  talon("talones-mancuerna",{bL:{u:[.12,-1,0],k:[0,0,1],e:6,g:[0,0,1]},bR:{t:[-.34,1.15,.26],k:[-.5,-1,0],g:[0,1,0]},lR:{u:[-.03,-1,.05],k:[0,0,-1],e:62,f:20}},[MANL,x([-.34,.03,.26],[-.34,1.5,.26],.06,.06,null,"mar"),x([-.34,.03,.05],[-.34,.03,.45],.08,.06,null,"osc")],{una:1});
  var y=.48,se={p:[0,y+.115,-.36],r:[4,0,0]},asi=[x([0,y-.035,-.55],[0,y-.035,-.20],.34,.07,[0,1,0]),x([0,y-.07,-.38],[0,.03,-.38],.07,.05,[0,0,1],"mar"),x([-.24,.03,-.38],[.24,.03,-.38],.08,.06,null,"osc")];
  talon("talones-sentado",mas(se,{b:{t:[.12,.80,.10],k:[1,-.6,-.3],g:[-1,0,0]}}),asi.concat([c(hueso("mus2L",[.24,.565,.10]),hueso("mus2R",[-.24,.565,.10]),.055,"pad"),c(hueso("mus2L",[.12,.57,.14]),{de:"mm",o:[0,0,0]},.018,"mar"),c({de:"mL",o:[.1,0,0]},{de:"mR",o:[-.1,0,0]},.016,"goma"),c(hueso("mus2L",[.24,.565,.10]),[.30,.30,.55],.022,"mar"),c(hueso("mus2R",[-.24,.565,.10]),[-.30,.30,.55],.022,"mar"),c([-.42,.36,.45],[-.32,.36,.45],.17,"osc"),c([.32,.36,.45],[.42,.36,.45],.17,"osc"),x([.30,.30,.55],[.30,.03,.55],.06,.05,null,"mar"),x([-.30,.30,.55],[-.30,.03,.55],.06,.05,null,"mar"),x([0,.03,-.38],[0,.03,.55],.07,.06,null,"osc"),x([-.33,.03,.55],[.33,.03,.55],.08,.06,null,"osc")]),{sent:1,h:.10,x:.13,cam:[60,10]});
  talon("talones-sentado-mancuerna",mas(se,{bL:{t:[.13,.72,.02],k:[1,-.2,-.5],g:[-1,0,0]},bR:{t:[-.20,.62,-.18],k:[-1,.1,-.6],g:[1,0,0]},lR:{t:[-.17,.073,-.02],k:[0,.2,1],d:[-.1,0,1]}}),asi.concat([{k:"man1",en:hueso("mus2L",[.14,.60,.155]),ej:[1,0,0],d:.075}]),{sent:1,una:1,h:.10,x:.13,cam:[62,10]});
  M["talones-sentado-mancuerna"].k[0].bL={m:"w",t:[.13,.755,-.01],k:[1,-.1,-.5],g:[-1,0,0]};M["talones-sentado-mancuerna"].k[1].bL={t:[.13,.815,-.01],k:[1,-.1,-.5],g:[-1,0,0]};})();

/* ================= ABDOMEN ================= */
var NUCA={m:"t",t:[.10,1.60,.07],k:[1,-.1,.35],g:[-.3,1,0],ab:0};
(function(){var PISO={p:[0,.125,0],r:[-90,0,0],l:{t:[.14,.073,.48],k:[.1,1,0],d:[.1,0,1]}};
  pon("crunch",mas(PISO,{b:{m:"t",u:[.75,.35,.35],k:[-.7,.6,.1],e:125,g:[-.5,1,0]}}),{c:[42,0,0],n:[14,0,0]},[],{s:[1.4,2],cam:[72,10]});
  var fl=function(a,e){return {u:[.06,sen(a),cos(a)],k:[0,-.5*1,.0],e:e,f:15};};
  function inv(id,A,B,eq,o){o=o||{};pon(id,A,B,eq,{s:[1.4,2.1],cam:o.cam||[75,10],via:B.length>1?1:undefined});}
  inv("crunch-inverso",mas(PISO,{b:{t:[.30,.045,.10],k:[1,.3,-.4],g:[-1,0,0],l:[.1,0,1],ab:1},l:{u:[.06,1,.10],k:[0,.1,1],e:88,f:10}}),[{p:[0,.24,-.10],r:[-128,0,0],c:[34,0,0],l:{u:[.06,.75,-.75],k:[0,.6,.6],e:92,f:10}}],[],{});
  M["crunch-inverso"].via=undefined;M["crunch-inverso"].ab=1;
  var P=rueda(0,1.35,.20,0,-1);inv("crunch-inverso-polea",mas(PISO,{b:{t:[.30,.045,.10],k:[1,.3,-.4],g:[-1,0,0],l:[.1,0,1],ab:1},l:{u:[.05,.75,.75],k:[0,-.6,.8],e:78,f:0}}),[{p:[0,.22,-.08],r:[-124,0,0],c:[32,0,0],l:{u:[.05,.78,-.70],k:[0,.6,.6],e:92,f:0}}],torre(0,1.35,.20,0,-1).concat([c(hueso("pantL",[.255,.13,.015]),hueso("pantL",[.145,.13,.015]),.052,"goma"),c(hueso("pantR",[-.255,.13,.015]),hueso("pantR",[-.145,.13,.015]),.052,"goma"),c(hueso("pantL",[.18,.13,.015]),P,.005,"cable"),c(hueso("pantR",[-.18,.13,.015]),P,.005,"cable")]),{});
  M["crunch-inverso-polea"].via=undefined;M["crunch-inverso-polea"].ab=1;
  var B=acost(-18,.62,0,.80);pon("crunch-declinado",{p:B.p,r:B.r,b:{m:"t",u:[.75,.35,.35],k:[-.7,.6,.1],e:125,g:[-.5,1,0]},l:{t:[.14,.60,.62],k:[.1,1,.3],d:[.1,-.6,.8]}},{c:[44,0,0],n:[14,0,0]},B.pz.concat([c([-.26,.70,.52],[.26,.70,.52],.05,"goma"),c([-.26,.76,.30],[.26,.76,.30],.05,"pad"),x([0,.03,.45],[0,.72,.50],.06,.05,[0,0,1],"mar")]),{s:[1.4,2],cam:[72,10]});
  M["crunch-declinado"].k[0].l={t:[.13,.60,.55],k:[0,1,.2],d:[.05,-.35,1]};
  var F=acost(0,.45,.30);pon("elevacion-piernas-banco",{p:F.p,r:F.r,b:{t:[.17,.44,-.42],k:[1,.3,.5],g:[0,.2,-1]},l:{u:[.03,-.04,1],k:[0,-1,0],e:6,f:30}},{c:[10,0,0],l:{u:[.03,1,.06],k:[0,.1,1],e:6,f:30}},acost(0,.45,.30).pz,{s:[1.5,2.3],cam:[76,8]});
  /* colgado */
  var Y=2.30,H={p:[0,Y-.60-.458,0],b:{t:[.27,Y,0],k:[1,-.2,.3],g:[-1,0,0]},l:{u:[.04,-1,.02],k:[0,0,-1],e:5,f:35}};pon("elevacion-piernas-colgado",H,{r:[-22,0,0],p:[0,Y-.60-.445,.10],c:[24,0,0],l:{u:[.05,.05,1],k:[0,-1,0],e:14,f:35}},M["dominadas"].eq,{s:[1.5,2.3],cam:[70,2]});
  /* máquina y polea */
  var S=maqSent(86,.48),ag={t:[.17,1.20,.16],k:[1,-1,.2],g:[-.2,1,.2]};pon("crunch-maquina",{p:S.p,r:S.r,b:{m:"t",t:[.17,1.46,.25],k:[.9,-1,.3],g:[-.1,1,0]},l:{t:[.15,.12,.40],k:[.1,.2,1],d:[.05,0,1]}},{r:[4,0,0],c:[46,0,0],n:[8,0,0]},S.pz.concat([c({de:"mL",o:[0,-.07,0]},{de:"mL",o:[0,.07,0]},.016,"goma"),c({de:"mR",o:[0,-.07,0]},{de:"mR",o:[0,.07,0]},.016,"goma"),c({de:"mL"},hueso("pecho",[.27,1.42,-.17]),.018,"mar"),c({de:"mR"},hueso("pecho",[-.27,1.42,-.17]),.018,"mar"),x(hueso("pecho",[-.27,1.42,-.17]),hueso("pecho",[.27,1.42,-.17]),.07,.06,null,"mar"),x(hueso("pecho",[0,1.42,-.18]),[0,.95,-.45],.07,.06,null,"mar"),x([0,.03,-.45],[0,1.0,-.45],.10,.08,[0,0,1],"mar"),x([-.14,.42,-.60],[.14,.42,-.60],.14,.75,[0,1,0],"goma"),c([-.2,.16,.49],[.2,.16,.49],.045,"pad"),x([0,.05,0],[0,.05,.5],.07,.05,null,"mar")]),{s:[1.4,2.1],cam:[72,8]});
  var T=rueda(0,.72,2.05,0,-1),AR={t:[.13,.09,-.52],k:[0,-.2,1],d:[0,-.25,-1]};pon("crunch-polea",{p:[0,.50,-.18],r:[22,0,0],n:[6,0,0],l:AR,b:{m:"t",t:[.085,1.60,.17],k:[.7,-1,.4],g:[-.1,1,0]}},{p:[0,.47,-.24],r:[42,0,0],c:[58,0,0],n:[14,0,0]},torre(0,.72,2.05,0,-1).concat([{k:"cuerda",a:T}]),{s:[1.4,2.1],cam:[72,8]});
  /* planchas */
  var a=6.5,sy=.30;pon("plancha",{p:[0,sy-.458*sen(a)-.02,-.458*cos(a)],r:[90-a,0,0],n:[-8,0,0],b:{t:[.12,.045,.27],k:[.3,-1,-.6],g:[0,1,0]},l:{t:[.08,.15,-1.335*cos(a)],k:[0,-1,0],d:[0,-1,.12],o:62}},{},[],{s:[1.6,1.6],fijo:1,cam:[72,8]});
  M.plancha.k[0].b={t:[.10,.05,.29],k:[.35,-1,-.2],g:[0,1,.0]};M.plancha.k[1]={p:[0,sy-.458*sen(a)-.012,-.458*cos(a)],c:[2,0,0]};
  pon("plancha-lateral",{p:[.0,.12,0],r:[0,0,68],bR:{u:[-.25,-1,.05],k:[-.1,0,1],e:88,g:[0,1,0]},bL:{m:"p",t:[.215,1.03,.02],k:[1,0,-.5],g:[0,.1,1]},lR:{u:[0,-1,0],k:[0,0,-1],e:2,f:0,m:"p"},lL:{u:[0,-1,0],k:[0,0,-1],e:2,f:0,m:"p"}},{},[],{s:[1.6,1.6],fijo:1,cam:[14,10]});
  (function(){var th=72,p=[0,.27,0];M["plancha-lateral"].k=[{p:p,r:[0,0,th],n:[0,-6,0],bR:{t:[-.42,.05,.23],k:[-.2,-1,-.5],g:[0,1,0]},bL:{m:"p",t:[.215,1.03,.02],k:[1,0,-.5],g:[0,.1,1]},lL:{t:[.87,.125,-.02],k:[0,.2,1],d:[.1,.15,1]},lR:{t:[.86,.055,.06],k:[0,.2,1],d:[.1,.1,1]}},{p:[0,.277,0],r:[0,0,th]}];})();
  /* bicho muerto: brazo y pierna contrarios */
  var br=function(z){return {u:[.0,cos(z),-sen(z)],k:[0,0,1],e:4,g:[0,0,-1],ab:1};},pi=function(f){return f?{u:[.04,.12,1],k:[0,-1,0],e:6,f:10}:{u:[.04,1,.02],k:[0,0,1],e:90,f:0};},CEN=mas(PISO,{bL:br(0),bR:br(0),lL:pi(0),lR:pi(0)});
  pon("bicho-muerto",CEN,[{bL:br(82),lR:pi(1)},{},{bR:br(82),lL:pi(1)}],[],{s:[1.5,1.5,1.5,1.5],ab:1,cam:[66,14]});M["bicho-muerto"].k[2]={bL:br(0)};
  var gi=function(t){return {c:[14,0,t],n:[0,0,-t*.4],b:null,bL:{t:[Math.sin(t*1.25*R)*.30+.035,.40,.05+Math.cos(t*1.25*R)*.32],k:[1,-1,0],g:[-1,.3,0]},bR:{t:[Math.sin(t*1.25*R)*.30-.035,.40,.05+Math.cos(t*1.25*R)*.32],k:[-1,-1,0],g:[1,.3,0]}};};
  var g0=mas({p:[0,.125,0],r:[-38,0,0],l:{t:[.12,.10,.62],k:[.1,1,0],d:[.05,.25,1]}},gi(-44));delete g0.b;var g1=gi(44);delete g1.b;pon("giro-ruso",g0,g1,[],{s:[1.4,1.4],cam:[25,14]});
  /* polea: anti-giro y leñador */
  var X=-.95,Q=rueda(X,0,1.18,1,0),ma=function(z){return {bL:{t:[.035,1.18,z],k:[1,-.5,-.3],g:[-.3,1,0]},bR:{t:[-.035,1.15,z],k:[-1,-.5,-.3],g:[.3,1,0]}};};
  pon("pallof",parado(mas({l:{t:[.20,.073,0],k:[.2,0,1],d:[.15,0,1]},p:[0,.90,-.02],r:[4,0,0]},ma(.24))),ma(.62),torre(X,0,1.18,1,0).concat([c({de:"mm",o:[0,-.06,0]},{de:"mm",o:[0,.07,0]},.013,"hie"),c({de:"mm",o:[0,.05,0]},{de:"mm",o:[-.10,0,-.01]},.004,"cable"),c({de:"mm",o:[0,-.05,0]},{de:"mm",o:[-.10,0,-.01]},.004,"cable"),c({de:"mm",o:[-.10,0,-.01]},Q,.005,"cable")]),{s:[1.4,1.9],cam:[35,10]});
  var W=rueda(-.95,.05,2.0,1,0),le=function(x0,y,z,t){return {c:[t>0?16:0,0,t],r:[t>0?8:0,t*.35,0],bL:{t:[x0+.03,y,z],k:[.8,-.5,-.3],g:[-.4,.6,.6]},bR:{t:[x0-.03,y+.02,z],k:[-.8,-.5,-.3],g:[.4,.6,.6]}};};
  pon("lenador-polea",parado(mas({p:[0,.88,-.02],l:{t:[.24,.073,0],k:[.3,0,1],d:[.2,0,1]}},le(-.40,1.70,.30,-34))),[le(-.22,1.50,.50,-16),le(.02,1.25,.60,4),le(.36,.80,.32,36)],torre(-.95,.05,2.0,1,0).concat([c({de:"mm",o:[-.02,-.05,-.03]},{de:"mm",o:[.02,.05,.03]},.013,"hie"),c("mm",W,.005,"cable")]),{s:[1.5,2.1],via:1,cam:[18,8]});
  pon("inclinacion-lateral",parado({r:[0,0,0],c:[0,-24,0],n:[0,6,0],bL:{u:[.10,-1,.02],k:[0,0,1],e:4,g:[0,0,1]},bR:CADERA}),{c:[0,18,0],n:[0,-4,0]},[MANL],{s:[1.4,2.1],cam:[12,6]});
  /* rodillo con barra: de rodillas, la barra rueda al frente */
  var ro=function(z,y,pz,r,cc){return {p:[0,y,pz],r:[r,0,0],c:[cc,0,0],n:[-r*.15,0,0],b:{t:[.24,.165,z],k:[1,.5,-.2],g:[-1,0,0]}};};
  pon("rueda-barra",mas({l:{t:[.12,.09,-.84],k:[0,-.4,1],d:[0,-.25,-1]}},ro(.02,.50,-.42,52,26)),[ro(.28,.46,-.26,62,20),ro(.60,.37,-.09,73,12)],[bar(.165,{l:1.3})],{s:[1.9,2.1],via:1,cam:[72,8]});})();
/* de dónde se ve mejor el músculo que trabaja */
var CAM={"peso-muerto":[112,8],"peso-muerto-rumano":[118,8],"rumano-mancuernas":[118,8],"rumano-smith":[125,8],"buenos-dias":[118,8],"curl-femoral-pie":[112,8],"rack-pull":[118,8],"peso-muerto-maquina":[62,10],"pull-through":[62,8],"talones-pie":[112,6],"talones-smith":[125,6],"talones-mancuerna":[112,6]};
Object.keys(CAM).forEach(function(k){M[k].cam=CAM[k];});
module.exports={M:M,mas:mas,sen:sen,cos:cos,c:c,x:x,hueso:hueso,pies:pies,parado:parado,sentado:sentado,BE:BE};
