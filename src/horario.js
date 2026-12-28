/* ===== tu horario (pedido por Marcos el 18 dic 2026): la app sabe el horario de cada quien y sugiere a qué hora comer y entrenar.
   - PF.HORU (perfil) = {desde, hasta, pref, d:{lun:{w,s,b:[[inicio,fin,qué,1 si ahí se puede comer]]},…}, m:{lun:{des:"7:30",gym:"18:00"},…}}
     d = lo que pone la persona (me levanto, me duermo, bloques ocupados); m = horas que cambió a mano (le ganan a la sugerida).
   - Entre desde y hasta (hasta vacío = sin fin) manda sobre todo lo demás: vacaciones, semestres y horas fijas del perfil.
     gymT(), sueOf(), clsOf() y hrOf() de app.js lo leen primero. Sin HORU todo sigue igual.
   - horSug() es puro (se prueba en tests/horario.test.js): elige hora de entreno según la preferencia (mañana, tarde, noche)
     en un hueco libre, y reparte las comidas: desayuno 30 min después de despertar, cena 2.5 h antes de dormir, pre-entreno
     ~1.5 h antes de entrenar, una comida ~45 min después, y las demás lo más separadas posible (la comida cerca de las 14:00).
     Ninguna cae dentro de un bloque donde no se come ni en los 45 min antes del gym. Si no hay hueco, avisa.
   - Se edita en Más → Tu horario (también Ajustes → General → Tu plan, y la tarjeta de Hoy en perfiles de la bienvenida).
   - Editor simple (18 dic 2026, para alguien que no sabe nada): primero una sola hora de levantarse y dormir para toda la semana
     (HZ.same; "cambia según el día" la abre por día), luego cuándo prefieres entrenar, lo ocupado por día, cómo queda
     y las fechas plegadas como opcionales.
   - Otros horarios (aprobado por Marcos el 22 dic 2026): PF.HORS = hasta 6 iguales a HORU más n (nombre), con fecha de inicio y fin
     opcional: vacaciones, otro semestre, otro turno. En sus fechas mandan sobre HORU; si dos se enciman gana el que empieza después
     (horElige). Al terminar regresa el normal solo. Con HORU puesto, Más › Tu horario abre la lista; sin él, el editor de siempre.
     Sustituye al cuadro Vacaciones de Ajustes en perfiles de la bienvenida (no les cambiaba ninguna hora). ===== */
var HOR_DIAS=["lun","mar","mie","jue","vie","sab","dom"];
var HOR_NOM={lun:"Lunes",mar:"Martes",mie:"Miércoles",jue:"Jueves",vie:"Viernes",sab:"Sábado",dom:"Domingo"};
var HOR_COR={lun:"Lun",mar:"Mar",mie:"Mié",jue:"Jue",vie:"Vie",sab:"Sáb",dom:"Dom"};
var HOR_PREF=[["man","Mañana"],["tar","Tarde"],["noc","Noche"],["igual","Me da igual"]];
function horM(s){if(typeof s!=="string")return null;var m=/^(\d{1,2}):(\d{2})$/.exec(s.trim());if(!m)return null;var h=+m[1],n=+m[2];return h>23||n>59?null:h*60+n;}
function horT(m){m=Math.round(m);m=((m%1440)+1440)%1440;return Math.floor(m/60)+":"+(m%60<10?"0":"")+(m%60);}
/* o = {w,s,b,ord,gym (minutos de entreno, 0 = no entrena),gfix (hora fija del gym o null),pref}
   → {g (hora del gym o null), gNo (no hubo hueco libre), hr {comida: hora}, warn {comida: bloque donde quedó}} */
function horSug(o){
  var W=horM(o.w),S=horM(o.s);if(W==null)W=420;if(S==null||S<=W)S=Math.max(W+600,1380);
  var B=(o.b||[]).map(function(x){var a=horM(x[0]),e=horM(x[1]);return a==null||e==null||e<=a?null:{a:a,e:e,t:x[2]||"Ocupado",eat:!!x[3]};}).filter(Boolean);
  var dur=+o.gym>0?+o.gym:0,G=null,gNo=false;
  function libre(a,e){return B.every(function(x){return e<=x.a||a>=x.e;});}
  if(dur){var f=horM(o.gfix);
    if(f!=null)G=f;
    else{var tgt={man:Math.max(W+90,420),tar:960,noc:1140,igual:1020}[o.pref]||1020,best=null,bs=1e9;
      /* 15 min para llegar y 15 para irse; primero sin entrenar en las 2.5 h antes de dormir, luego hasta 1 h antes */
      for(var lim=0;lim<2&&best==null;lim++){var hi=S-(lim?60:150)-dur;
        for(var t=W+60;t<=hi;t+=15){if(!libre(t-15,t+dur+15))continue;var sc=Math.abs(t-tgt);if(sc<bs){bs=sc;best=t;}}}
      /* sin hueco con margen: el primer rato libre aunque sea justo antes de dormir (y se avisa) */
      if(best==null){gNo=true;for(var t2=W+60;t2<=S-dur;t2+=15){if(libre(t2,t2+dur)){best=t2;break;}}G=best!=null?best:Math.max(W+60,S-60-dur);}else G=best;}}
  var GE=G!=null?G+dur:null,ord=Array.isArray(o.ord)?o.ord.slice():[],n=ord.length,warn={},fx=o.fix||{};
  function bloque(t){for(var i=0;i<B.length;i++){var x=B[i];if(!x.eat&&t>=x.a&&t<x.e)return x;}return null;}
  function ok(t){if(t<W||t>S-60)return false;if(bloque(t))return false;if(G!=null&&t>G-45&&t<GE+15)return false;return true;}
  /* Las comidas (menos el pre-entreno) van en el orden de la dieta, al menos 1 h entre una y otra.
     Fijas: las que cambiaste a mano, el desayuno (30 min después de despertar) y la cena (2.5 h antes de dormir, o después del gym).
     Las demás se reparten entre ellas y la comida busca las 14:00. El pre-entreno va 45 a 150 min antes del gym. */
  var oq=ord.filter(function(k){return k!=="pre";}),nq=oq.length,tg=[],fix=[];
  oq.forEach(function(k,i){var m=horM(fx[k]);tg[i]=m;fix[i]=m!=null;});
  if(nq&&!fix[0])tg[0]=W+30,fix[0]=true;
  if(nq>1&&!fix[nq-1]){tg[nq-1]=GE!=null&&GE+30>S-150?Math.min(GE+30,S-60):S-150;fix[nq-1]=true;}
  function reparte(){for(var a=0;a<nq;){var b=a+1;while(b<nq&&!fix[b])b++;if(b>=nq)break;
    if(b>a+1){var ci=-1;for(var y=a+1;y<b;y++)if(oq[y]==="com")ci=y;
      if(ci>0){var tc=Math.max(tg[a]+60*(ci-a),Math.min(840,tg[b]-60*(b-ci)));tg[ci]=tc;
        for(y=a+1;y<ci;y++)tg[y]=tg[a]+(tc-tg[a])*(y-a)/(ci-a);for(y=ci+1;y<b;y++)tg[y]=tc+(tg[b]-tc)*(y-ci)/(b-ci);}
      else for(y=a+1;y<b;y++)tg[y]=tg[a]+(tg[b]-tg[a])*(y-a)/(b-a);}
    a=b;}}
  reparte();
  /* después de entrenar: si ninguna comida cae en las 2 h siguientes, se acerca la siguiente (la cena, no antes de 3.5 h antes de dormir) */
  if(G!=null){var ya=tg.some(function(t){return t>=GE&&t<=GE+120;}),k1=-1;for(var y=0;y<nq;y++)if(tg[y]>GE){k1=y;break;}
    if(!ya&&k1>0&&horM(fx[oq[k1]])==null){var c=Math.max(GE+45,tg[k1-1]+60);if(k1===nq-1)c=Math.max(c,S-210);
      if(k1===nq-1?c<=GE+150:c<=tg[k1+1]-60){tg[k1]=c;fix[k1]=true;reparte();}}}
  var T={};
  function falla(k,t){T[k]=t;var bb=bloque(t);warn[k]=bb?bb.t:(G!=null&&t>G-45&&t<GE+15)?"el gym":"tu hora de dormir";}
  for(var y2=0;y2<nq;y2++){var k=oq[y2],lo=y2?T[oq[y2-1]]+60:W,want=Math.round(tg[y2]/5)*5,hi=y2<nq-1?Math.max(lo,tg[y2+1]-60):S-60,got=null;
    if(horM(fx[k])!=null){T[k]=horM(fx[k]);continue;}
    if(want<lo)want=lo;
    for(var pass=0;pass<2&&got==null;pass++){var H2=pass?S-60:hi;
      for(var d=0;d<=600&&got==null;d+=5){if(want-d>=lo&&want-d<=H2&&ok(want-d))got=want-d;else if(want+d>=lo&&want+d<=H2&&ok(want+d))got=want+d;}}
    if(got==null)falla(k,want);else T[k]=got;}
  if(ord.indexOf("pre")>=0){var fp=horM(fx.pre);
    if(fp!=null)T.pre=fp;
    else{function lejos(t){return Object.keys(T).every(function(q){return Math.abs(T[q]-t)>=60;});}
      var bp=null,bsp=1e9;
      if(G!=null)for(var t3=G-150;t3<=G-45;t3+=5){if(ok(t3)&&lejos(t3)&&Math.abs(t3-(G-90))<bsp){bsp=Math.abs(t3-(G-90));bp=t3;}}
      /* sin lugar antes del gym (o día sin gym): donde quede más separada de las demás */
      if(bp==null){var bs2=-1;for(var t4=W+60;t4<=S-90;t4+=5){if(!ok(t4))continue;var md=1e9;Object.keys(T).forEach(function(q){md=Math.min(md,Math.abs(T[q]-t4));});
        if(md>bs2){bs2=md;bp=t4;}}}
      if(bp==null)falla("pre",G!=null?G-90:W+120);else T.pre=bp;}}
  var hr={};ord.forEach(function(k){hr[k]=horT(T[k]);});
  return {g:G!=null?horT(G):null,gNo:gNo,hr:hr,warn:warn};}
/* horario que llega del perfil o del editor: misma forma, horas válidas */
function horVal(H){
  if(!H||typeof H!=="object"||!H.d||typeof H.d!=="object")return null;
  var re=/^\d{4}-\d\d-\d\d$/,o={desde:re.test(H.desde||"")?H.desde:"2000-01-01",hasta:re.test(H.hasta||"")?H.hasta:"",
    pref:["man","tar","noc","igual"].indexOf(H.pref)>=0?H.pref:"igual",d:{},m:{}};
  if(o.hasta&&o.hasta<o.desde)o.hasta="";
  HOR_DIAS.forEach(function(k){var x=H.d[k]&&typeof H.d[k]==="object"?H.d[k]:{},w=horM(x.w),s=horM(x.s);
    if(w==null)w=420;if(s==null||s<=w)s=Math.max(Math.min(w+960,1439),w+1);
    var b=(Array.isArray(x.b)?x.b:[]).slice(0,8).map(function(y){if(!Array.isArray(y))return null;var a=horM(y[0]),e=horM(y[1]);if(a==null||e==null||e<=a)return null;
      var t=typeof y[2]==="string"?y[2].replace(/[<>"'`\\]/g,"").slice(0,40).trim():"";return [horT(a),horT(e),t||"Ocupado",y[3]?1:0];}).filter(Boolean);
    b.sort(function(p,q){return horM(p[0])-horM(q[0]);});
    o.d[k]={w:horT(w),s:horT(s),b:b};
    var m=H.m&&H.m[k]&&typeof H.m[k]==="object"?H.m[k]:{},mm={};
    Object.keys(m).forEach(function(q){if(/^(des|col|com|pre|cen|gym)$/.test(q)&&horM(m[q])!=null)mm[q]=horT(horM(m[q]));});o.m[k]=mm;});
  if(typeof H.n==="string"){var n=H.n.replace(/[<>"'`\\]/g,"").replace(/\s+/g," ").trim().slice(0,30);if(n)o.n=n;}
  return o;}
/* lista de otros horarios: válidos, con nombre, por fecha de inicio */
function horValL(L){return (Array.isArray(L)?L:[]).map(function(x){var o=horVal(x);if(o&&!o.n)o.n="Otro horario";return o;}).filter(Boolean).slice(0,6)
  .sort(function(a,b){return a.desde<b.desde?-1:a.desde>b.desde?1:0;});}
/* el que manda en la fecha x: de los otros, el que empezó más tarde; si ninguno, el normal */
function horElige(H,L,x){function en(h){return h&&x>=h.desde&&(!h.hasta||x<=h.hasta);}
  for(var i=L.length-1;i>=0;i--)if(en(L[i]))return L[i];return en(H)?H:null;}
if(typeof module!=="undefined")module.exports={horSug:horSug,horVal:horVal,horValL:horValL,horElige:horElige,horM:horM,horT:horT};

/* ===== lo que usa la app (no corre en las pruebas) ===== */
var HORC=null,HORL=null,HORX={},HZ=null;
function horGet(){if(HORC===null){HORC=typeof PF!=="undefined"&&horVal(PF.HORU)||false;}return HORC||null;}
function horOtros(){if(HORL===null)HORL=typeof PF!=="undefined"?horValL(PF.HORS):[];return HORL;}
function horDe(d){return horElige(horGet(),horOtros(),iso(d));}
function horOn(d){return !!horDe(d);}
function horMasVal(){var H=horGet(),a=horDe(TODAY);return a?(a.n?esc(a.n):"Activo"):H?"Desde el "+fmtD(H.desde):"Sin poner";}
function horGymMin(d){var k=KEYS[d.getDay()],G=GDat(d);return G&&G[k]?(GMat(d)[k]||60):0;}
function horCalc(H,d){var k=KEYS[d.getDay()],D=H.d[k],m=H.m[k]||{},V=DV(d),ord=V.ORDER||[];
  /* lo que cambiaste a mano se queda fijo y las demás comidas se acomodan alrededor */
  var r=horSug({w:D.w,s:D.s,b:D.b,ord:ord,gym:horGymMin(d),gfix:m.gym||null,pref:H.pref,fix:m}),hr={};
  ord.forEach(function(q){hr[q]=r.hr[q];});
  return {w:D.w,s:D.s,b:D.b,g:m.gym||r.g,gNo:!m.gym&&r.gNo,hr:hr,sug:r,man:m};}
function horDay(d){var x=iso(d);if(!HORX[x])HORX[x]=horCalc(horDe(d),d);return HORX[x];}
/* el día de la semana k en la semana de d (para gymT(d,k) con otro día) */
function horDayK(d,k){var n=(KEYS.indexOf(k)-d.getDay()+7)%7;return horDay(addD(d,n));}
/* el próximo día k desde la fecha en que empieza a aplicar (para el editor) */
function horRef(k,H){var a=H&&H.desde>iso(TODAY)?fromIso(H.desde):TODAY;return addD(a,(KEYS.indexOf(k)-a.getDay()+7)%7);}
function horPad(s){var m=horM(s);return m==null?"":pad(Math.floor(m/60))+":"+pad(m%60);}
/* borrador al abrir: el horario guardado o, si no hay, lo que la app ya usa (despertar, dormir y bloques de cada día) */
function horIni(){var H=horGet();if(H)return JSON.parse(JSON.stringify(H));
  var o={desde:iso(TODAY),hasta:"",pref:"igual",d:{},m:{}};
  HOR_DIAS.forEach(function(k){var d=addD(TODAY,(KEYS.indexOf(k)-TODAY.getDay()+7)%7),su=sueOf(d);
    o.d[k]={w:su[0],s:su[1],b:clsOf(d).map(function(c){return [c[0],c[1],c[2]||"Ocupado",c[3]?1:0];})};o.m[k]={};});
  return horVal(o);}
function horIntroHTML(){if(!PF.BV||horGet()||(typeof bvPendOn==="function"&&bvPendOn())||(sget("cfg")||{}).horNo||crRut()&&crDie())return "";
  return '<div class="card horin" style="display:grid;gap:10px"><div class="sec-h"><h3 style="font-size:1.05rem">¿A qué hora comer y entrenar?</h3></div>'+
    '<p class="small muted">Dime a qué hora te levantas y te duermes, y te lo acomodo. Toma un minuto.</p>'+
    '<div class="gbtns"><button type="button" class="btn pri sm" data-hor="abrir">Poner mi horario</button><button type="button" class="btn ghost sm" data-hor="no">Ahora no</button></div></div>';}
function horAjHTML(){var H=horGet();
  return '<div class="hoaj"><span><b>Tu horario</b><small>'+(H?(horOn(TODAY)?(horDe(TODAY).n?'Hoy: '+esc(horDe(TODAY).n):'Activo'):'Empieza el '+fmtD(H.desde))+'. Las horas de comida y gym salen de él':'Pon tu horario y te sugiero a qué hora comer y entrenar')+'</small></span>'+
    '<button type="button" class="btn '+(H?'ghost':'pri')+' sm" data-hor="abrir">'+(H?'Cambiar':'Poner')+'</button></div>';}
/* ¿todos los días se levanta y se duerme a la misma hora? */
function horSame(H){var a=H.d.lun;return HOR_DIAS.every(function(k){return H.d[k].w===a.w&&H.d[k].s===a.s;});}
/* con horario puesto: lista del normal y los otros */
function horLista(){HZ=null;var B=horGet(),L=horOtros(),a=horDe(TODAY),h=iso(TODAY);
  var fila=function(o,i){var st=o===a?'Es el de hoy':o.hasta&&o.hasta<h?'Terminó':o.desde>h?'Programado':'';
    return '<li><div><b>'+esc(i<0?"Normal":o.n)+(st?' <span class="hoest'+(o===a?' on':'')+'">'+st+'</span>':'')+'</b><small>'+(i<0?(o.desde>h?'Desde el '+fmtD(o.desde):o.hasta?'Hasta el '+fmtD(o.hasta):'Cuando no toca otro'):fmtD(o.desde)+(o.hasta?' al '+fmtD(o.hasta):' en adelante'))+' · '+o.d.lun.w+' a '+o.d.lun.s+' los lunes</small></div><div class="tmb"><button type="button" class="btn ghost sm" data-hor="ed" data-i="'+i+'">Cambiar</button></div></li>';};
  $("lbbox").innerHTML='<div class="h"><h3 id="lbt">Tu horario</h3><button class="x" type="button" data-close aria-label="Cerrar">'+ic("x")+'</button></div>'+
    '<ul class="tml">'+fila(B,-1)+L.map(fila).join("")+'</ul>'+
    '<p class="small muted">¿Vacaciones, otro semestre u otro turno? Agrégalo con sus fechas. Al terminar vuelve el normal.</p>'+
    (L.length<6?'<button type="button" class="btn pri" data-hor="nuevo">Agregar otro horario</button>':'<p class="small muted">Puedes tener hasta 6. Quita uno que ya terminó para agregar otro.</p>');}
/* i: -1 = el normal, 0… = uno de los otros, null = nuevo (copia del normal, sin las horas que cambió a mano) */
function horEdita(i){var H=i===-1?horIni():i==null?cp(horGet()):cp(horOtros()[i]);if(!H)return;
  if(i==null){H.n="";H.desde="";H.hasta="";HOR_DIAS.forEach(function(k){H.m[k]={};});}
  HZ={H:H,i:i,otro:i!==-1,day:KEYS[TODAY.getDay()],cp:false,del:false,same:horSame(H)};horPinta();$("lbbox").scrollTop=0;}
function horAbrir(){lbFrom=document.activeElement;if(horGet())horLista();else horEdita(-1);$("lb").hidden=false;var x=$("lbbox").querySelector("[data-close]");if(x)x.focus();}
function horPinta(keep){var H=HZ.H,k=HZ.day,D=H.d[k],dr=horRef(k,H),c=horCalc(H,dr),V=DV(dr),G=GDat(dr)[k],box=$("lbbox"),sc=box.scrollTop;
  var h='<div class="h"><h3 id="lbt">'+(!HZ.otro?'Tu horario':HZ.i==null?'Otro horario':esc(horOtros()[HZ.i].n))+'</h3><button class="x" type="button" data-close aria-label="Cerrar">'+ic("x")+'</button></div>'+
    (HZ.otro?horOtroHTML(H):'<p class="small muted">Dime a qué hora te levantas y te duermes. Yo te digo a qué hora comer y entrenar.</p>');
  var ws='<div class="vacf"><label><span>Me levanto</span><input type="time" data-hz="w" value="'+horPad(D.w)+'"></label><label><span>Me duermo</span><input type="time" data-hz="s" value="'+horPad(D.s)+'"></label></div>'+
    '<p class="small muted">La hora de dormir va antes de las 12 de la noche.</p>';
  h+='<section class="hosec"><h4>'+(HZ.same?'1. ¿A qué hora te levantas y te duermes?':'1. Tus horas cambian según el día')+'</h4>'+(HZ.same?ws:'<p class="small muted">Las pones abajo, en cada día.</p>')+
    '<button type="button" class="lnk" data-hz="same">'+(HZ.same?'Cambia según el día':'Usar las mismas horas todos los días')+'</button></section>';
  h+='<section class="hosec"><h4>2. ¿Cuándo prefieres entrenar?</h4><div class="seg" role="group">'+HOR_PREF.map(function(p){return '<button type="button" data-hzp="'+p[0]+'" aria-pressed="'+(H.pref===p[0])+'">'+p[1]+'</button>';}).join("")+'</div></section>';
  h+='<section class="hosec"><h4>3. ¿Tienes algo ocupado? <span class="muted" style="font-weight:400">(opcional)</span></h4><p class="small muted">Clases, trabajo… Así no te pongo comidas ni gym a esa hora.</p><div class="chips hodias" role="group" aria-label="Día">'+HOR_DIAS.map(function(q){return '<button type="button" class="chip" data-hzd="'+q+'" aria-pressed="'+(q===k)+'">'+HOR_COR[q]+'</button>';}).join("")+'</div>'+
    (HZ.same?'':ws)+
    '<div class="hoblq"><b class="small">Ocupado el '+HOR_NOM[k].toLowerCase()+'</b>'+(D.b.length?D.b.map(function(b,i){return '<div class="hob"><input type="time" data-hzb="'+i+'" data-f="0" value="'+horPad(b[0])+'" aria-label="Empieza"><span class="muted">a</span><input type="time" data-hzb="'+i+'" data-f="1" value="'+horPad(b[1])+'" aria-label="Termina">'+
      '<input type="text" data-hzb="'+i+'" data-f="2" value="'+esc(b[2])+'" maxlength="40" placeholder="Clases, trabajo…" aria-label="Qué es">'+
      '<button type="button" class="hoeat" data-hzeat="'+i+'" aria-pressed="'+!!b[3]+'" title="Puedo comer aquí">'+ic("meal")+'<span>'+(b[3]?'Puedo comer':'No puedo comer')+'</span></button>'+
      '<button type="button" class="x" data-hzx="'+i+'" aria-label="Quitar bloque">'+ic("x")+'</button></div>';}).join(""):'<p class="small muted">Nada ocupado este día.</p>')+
    (D.b.length<8?'<button type="button" class="lnk" data-hz="add">+ Agregar clase, trabajo u otro</button>':'')+'</div>'+
    '<div class="hocp">'+(HZ.cp?'<span class="small muted">Copiar el '+HOR_NOM[k].toLowerCase()+' a:</span><div class="chips">'+HOR_DIAS.filter(function(q){return q!==k;}).map(function(q){return '<button type="button" class="chip" data-hzcp="'+q+'">'+HOR_COR[q]+'</button>';}).join("")+'</div>':'<button type="button" class="lnk" data-hz="cp">Copiar este día a otros</button>')+'</div></section>';
  var it=[];D.b.forEach(function(b){it.push({s:horM(b[0]),h:'<li class="hoctx"><span class="mono">'+b[0]+'–'+b[1]+'</span><span>'+esc(b[2])+(b[3]?' · puedes comer':'')+'</span></li>'});});
  it.push({s:horM(D.w)-1,h:'<li class="hoctx"><span class="mono">'+D.w+'</span><span>Te levantas</span></li>'});
  it.push({s:horM(D.s)+1,h:'<li class="hoctx"><span class="mono">'+D.s+'</span><span>Te duermes</span></li>'});
  function fila(q,nom,sub,val,sug,wr){var man=!!c.man[q];
    return '<li class="hosug"><input type="time" data-hzm="'+q+'" value="'+horPad(val)+'" aria-label="Hora de '+esc(nom)+'"><span><b>'+esc(nom)+'</b><small>'+(sub?esc(sub)+' · ':'')+
      (man?'La cambiaste · <button type="button" class="lnk" data-hzr="'+q+'">volver a la sugerida</button>':'Sugerida')+'</small>'+(wr?'<small class="howarn">'+esc(wr)+'</small>':'')+'</span></li>';}
  (V.ORDER||[]).forEach(function(q){var wr=!c.man[q]&&c.sug.warn[q]?'No encontré un hueco libre: cae en '+c.sug.warn[q]+'. Llévala contigo o cámbiala.':'';
    it.push({s:horM(c.hr[q]),h:fila(q,mealName(dr,q),"",c.hr[q],c.sug.hr[q],wr)});});
  if(G&&c.g)it.push({s:horM(c.g),h:fila("gym","Entreno",G.t+" · "+horGymMin(dr)+" min",c.g,c.sug.g,c.gNo?'No vi un hueco libre para entrenar este día. Ponlo a mano.':'')});
  it.sort(function(a,b){return a.s-b.s;});
  h+='<section class="hosec"><h4>Así queda tu '+HOR_NOM[k].toLowerCase()+'</h4>'+(G?'':'<p class="small muted">Este día no entrenas.</p>')+'<ul class="holist">'+it.map(function(x){return x.h;}).join("")+'</ul></section>';
  if(!HZ.otro)h+=more("horfch","¿Desde cuándo? (opcional: si no, empieza hoy)",'<div class="vacf"><label><span>Empieza</span><input type="date" data-hz="desde" value="'+H.desde+'"></label><label><span>Termina (opcional)</span><input type="date" data-hz="hasta" value="'+H.hasta+'"></label></div>'+
    '<p class="small muted">En esas fechas tu horario manda sobre todo lo demás, también sobre las vacaciones.</p>');
  h+='<div class="gbtns"><button type="button" class="btn pri" data-hz="save">Guardar horario</button><button type="button" class="btn ghost" data-close>Cancelar</button>'+((HZ.otro?HZ.i!=null:horGet())?'<button type="button" class="btn ghost" data-hz="del">'+(HZ.del?(!HZ.otro&&horOtros().length?'Toca otra vez: también quita los otros':'Toca otra vez para quitarlo'):HZ.otro?'Quitar este horario':'Quitar mi horario')+'</button>':'')+'</div>';
  box.innerHTML=h;if(keep)box.scrollTop=sc;}
/* nombre y fechas de otro horario, arriba porque son obligatorios */
function horOtroHTML(H){return '<section class="tmf"><h4>¿Cómo se llama?</h4><input type="text" id="hzn" maxlength="30" autocomplete="off" placeholder="Vacaciones, semestre nuevo…" aria-label="Nombre" value="'+esc(H.n||"")+'">'+
    '<h4>¿Qué días?</h4><div class="vacf"><label><span>Empieza</span><input type="date" data-hz="desde" value="'+esc(H.desde)+'"></label><label><span>Último día (opcional)</span><input type="date" data-hz="hasta" value="'+esc(H.hasta)+'"></label></div>'+
    (HZ.i==null?'<p class="small muted">Empieza como copia del normal. Cambia lo que sea distinto.</p>':'')+
    (HOR_DIAS.some(function(k){return H.d[k].b.length;})?'<button type="button" class="lnk" data-hz="libre">Quitar todo lo ocupado</button>':'')+'</section>';}
/* lo que falta para guardar otro horario, o "" */
function horFalta(H,L){if(!String(H.n||"").trim())return "Ponle un nombre";if(!/^\d{4}-\d\d-\d\d$/.test(H.desde||""))return "Pon qué día empieza";
  if(L.some(function(x){return x.desde===H.desde;}))return "Ya tienes otro que empieza ese día";return "";}
function horGuarda(quitar){var old=sget("perfil"),p=old&&old.p?JSON.parse(JSON.stringify(old.p)):{};
  var L=horOtros().filter(function(x,i){return !HZ.otro||i!==HZ.i;});
  if(quitar&&HZ.otro)p.HORS=L;
  else if(quitar){delete p.HORU;delete p.HORS;}
  else{var fl=HZ.otro?horFalta(HZ.H,L):"";if(fl){toast(fl);$("lbbox").scrollTop=0;return;}
    var H=horVal(HZ.H);if(!H){toast("Revisa tu horario");return;}
    for(var i=0;i<HOR_DIAS.length;i++){var D=HZ.H.d[HOR_DIAS[i]];if(!(horM(D.s)>horM(D.w))){HZ.day=HOR_DIAS[i];horPinta(true);toast(HOR_NOM[HOR_DIAS[i]]+": la hora de dormir va después de la de levantarte (antes de medianoche)");return;}}
    if(HZ.H.hasta&&HZ.H.hasta<HZ.H.desde){toast("La fecha de fin va después de la de inicio");return;}
    if(HZ.otro)p.HORS=horValL(L.concat([H]));else p.HORU=H;}
  sput("perfil",{p:p});closeLB();toast(quitar?(HZ.otro?"Horario quitado":"Listo: volviste a las horas de tu plan"):"Horario guardado");setTimeout(function(){location.reload();},600);}
(function(){if(typeof document==="undefined")return;
  document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-hor]");if(!b)return;
    if(b.dataset.hor==="abrir")horAbrir();
    else if(b.dataset.hor==="ed")horEdita(+b.dataset.i);
    else if(b.dataset.hor==="nuevo"){horEdita(null);var nn=$("hzn");if(nn)nn.focus({preventScroll:true});}
    else if(b.dataset.hor==="no"){var C=JSON.parse(JSON.stringify(sget("cfg")||{}));C.horNo=1;sput("cfg",C);if(typeof renderIntro==="function")renderIntro();toast("Lo encuentras en Más › Tu horario");}});
  var lb=$("lb");if(!lb)return;
  lb.addEventListener("click",function(e){if(!HZ||$("lb").hidden||!$("lbbox").querySelector(".hosec"))return;var t=e.target,b,H=HZ.H,D=H.d[HZ.day];
    if((b=t.closest("[data-hzd]"))){HZ.day=b.dataset.hzd;HZ.cp=false;horPinta(true);return;}
    if((b=t.closest("[data-hzp]"))){H.pref=b.dataset.hzp;horPinta(true);return;}
    if((b=t.closest("[data-hzeat]"))){var x=D.b[+b.dataset.hzeat];if(x){x[3]=x[3]?0:1;horPinta(true);}return;}
    if((b=t.closest("[data-hzx]"))){D.b.splice(+b.dataset.hzx,1);horPinta(true);return;}
    if((b=t.closest("[data-hzr]"))){delete H.m[HZ.day][b.dataset.hzr];horPinta(true);return;}
    if((b=t.closest("[data-hzcp]"))){var q=b.dataset.hzcp;H.d[q]=JSON.parse(JSON.stringify(D));H.m[q]=JSON.parse(JSON.stringify(H.m[HZ.day]||{}));toast("Copiado al "+HOR_NOM[q].toLowerCase());return;}
    if((b=t.closest("[data-hz]"))){var a=b.dataset.hz;
      if(a==="add"){var u=D.b.length?horM(D.b[D.b.length-1][1]):Math.max(horM(D.w)+90,480);u=Math.min(u,1320);D.b.push([horT(u),horT(Math.min(u+120,1439)),"Clases",0]);horPinta(true);}
      else if(a==="libre"){HOR_DIAS.forEach(function(q){H.d[q].b=[];});horPinta(true);}
      else if(a==="cp"){HZ.cp=true;horPinta(true);}
      else if(a==="same"){HZ.same=!HZ.same;if(HZ.same)HOR_DIAS.forEach(function(q){H.d[q].w=D.w;H.d[q].s=D.s;});horPinta(true);}
      else if(a==="save")horGuarda(false);
      else if(a==="del"){if(HZ.del)horGuarda(true);else{HZ.del=true;horPinta(true);}}}});
  lb.addEventListener("change",function(e){if(!HZ||!$("lbbox").querySelector(".hosec"))return;var t=e.target,H=HZ.H,D=H.d[HZ.day],v=t.value||"",d=t.dataset;
    if(d.hz==="w"||d.hz==="s"){if(horM(v)!=null){var nv=horT(horM(v));if(HZ.same)HOR_DIAS.forEach(function(q){H.d[q][d.hz]=nv;});else D[d.hz]=nv;}horPinta(true);}
    else if(d.hz==="desde"){if(HZ.otro){H.desde=v;return;}if(/^\d{4}-\d\d-\d\d$/.test(v))H.desde=v;horPinta(true);}
    else if(d.hz==="hasta"){H.hasta=/^\d{4}-\d\d-\d\d$/.test(v)?v:"";if(!HZ.otro)horPinta(true);}
    else if(d.hzb!=null&&d.f!=="2"){var x=D.b[+d.hzb];if(x&&horM(v)!=null){x[+d.f]=horT(horM(v));if(horM(x[1])<=horM(x[0]))x[1]=horT(Math.min(horM(x[0])+30,1439));}horPinta(true);}
    else if(d.hzm){var m=H.m[HZ.day]=H.m[HZ.day]||{};if(horM(v)!=null)m[d.hzm]=horT(horM(v));else delete m[d.hzm];horPinta(true);}});
  lb.addEventListener("input",function(e){if(!HZ)return;var t=e.target;if(t.id==="hzn"){HZ.H.n=t.value;return;}
    if(t.dataset.hzb!=null&&t.dataset.f==="2"){var x=HZ.H.d[HZ.day].b[+t.dataset.hzb];if(x)x[2]=t.value.replace(/[<>"'`\\]/g,"").slice(0,40);}});
})();
