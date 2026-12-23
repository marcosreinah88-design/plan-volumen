/* ===== Entrenador semanal, etapa 1 (23 dic 2026). Aprobado por Marcos: "cada semana junta tus registros y te dice qué ajustar, con
   fuente científica; nada cambia sin tu aprobación".
   Cada domingo revisa la semana que termina (los demás días, la última completa) y propone como mucho una cosa de cada tipo:
     m = modo de la semana que viene · k = ½ taza de arroz o pasta más o menos en la comida · b = bajar 10 % un ejercicio estancado y
     volver a subir · c = cambiar ese ejercicio (abre la hoja de Cambiar). Todo lo demás son avisos sin botón.
   Usa las cuentas que ya existen (wTrend, WMETA, mgCi, exHistory, wkGoal, dcount, wsumData): aquí solo se decide.
   Doc "entrenador" {e:{clave:{t,r,d,…,_t}}}: r 1 = aprobado, 0 = rechazado. Lo rechazado no se vuelve a proponer mientras siga siendo la
   misma situación (el mismo estancamiento, o el peso sin haber regresado a la meta, o sin una semana ganada en medio).
   Los umbrales (3 sesiones, 2 comparables, 10 %, 70 % de la dieta, 28 días, ½ taza) son decisiones prácticas, no de un estudio: la
   pantalla lo dice. Fuentes en CCH_F: solo lo que se leyó. ===== */
var CCH_KC=115,CCH_HC=25,CCH_P=2;   /* ½ taza de arroz cocido (USDA; igual que en la auditoría de dieta) */
var CCH_F={
  iraki:["Iraki 2019","https://doi.org/10.3390/sports7070154"],
  plotkin:["Plotkin 2022","https://doi.org/10.7717/peerj.14142"],
  singer:["Singer 2024","https://doi.org/10.3389/fspor.2024.1429789"],
  kassiano:["Kassiano 2022","https://doi.org/10.1519/JSC.0000000000004258"],
  baz:["Baz-Valle 2019","https://doi.org/10.1371/journal.pone.0226989"],
  spiering:["Spiering 2021","https://pubmed.ncbi.nlm.nih.gov/33629972/"],
  bell:["Bell 2023","https://doi.org/10.1186/s40798-023-00633-0"],
  harkin:["Harkin 2016","https://doi.org/10.1037/bul0000025"]};

/* ---------- lo guardado (cuentas puras, con prueba) ---------- */
var CCHD=/^\d{4}-\d\d-\d\d$/;
function cchSan(e){var o={};if(!e||typeof e!=="object"||Array.isArray(e))return o;
  Object.keys(e).slice(-400).forEach(function(k){var x=e[k];if(!/^[bckm]:[a-z0-9:-]{1,78}$/.test(k)||!x||typeof x!=="object"||Array.isArray(x))return;
    var y={t:k.charAt(0),_t:typeof x._t==="number"&&isFinite(x._t)?x._t:0};
    if(x.del===1){y.del=1;o[k]=y;return;}
    if(!CCHD.test(x.d||"")||(x.r!==0&&x.r!==1))return;y.d=x.d;y.r=x.r;
    if(typeof x.x==="string"&&/^[a-z0-9-]{1,80}$/.test(x.x))y.x=x.x;
    if(CCHD.test(x.f||""))y.f=x.f;
    if(CCHD.test(x.s||""))y.s=x.s;
    if(x.v===1||x.v===-1)y.v=x.v;
    if(x.og===1)y.og=1;
    if(x.mo==="ocu"||x.mo==="sup")y.mo=x.mo;
    ["w","e","k"].forEach(function(f){if(typeof x[f]==="number"&&isFinite(x[f])&&Math.abs(x[f])<2000)y[f]=x[f];});
    if((y.t==="k"&&!y.v)||(y.t==="b"&&(!y.x||(y.r&&!(y.w>0))))||(y.t==="m"&&(!y.mo||!y.s)))return;
    o[k]=y;});
  return o;}
/* dos equipos: por decisión gana la copia más nueva */
function cchJunta(a,b){var o={};[a||{},b||{}].forEach(function(m){Object.keys(m).forEach(function(k){if(!o[k]||(m[k]._t||0)>(o[k]._t||0))o[k]=m[k];});});return o;}
/* medias tazas de más (+) o de menos (−) que valen el día dIso. desde = fecha del plan de comida: lo aprobado para un plan anterior no cuenta */
function cchNeto(E,dIso,desde){var n=0;Object.keys(E||{}).forEach(function(k){var x=E[k];
  if(x.t==="k"&&!x.del&&x.r===1&&x.d<=dIso&&(!x.f||dIso<x.f)&&(!desde||x.d>=desde))n+=x.v;});return Math.max(-2,Math.min(2,n));}
/* ¿toca mover la comida? o = {k:ritmo hoy, k2:ritmo de hace 2 semanas, m:[mín,máx], dir, dias:días desde el último cambio o pausa,
   die:parte de días con la dieta hecha, falto:dos semanas sin completar los entrenos, ci:cambio de cintura en 4 semanas, neto, piso}. {v:±1} = proponer; {i:motivo} = no proponer */
function cchPeso(o){
  if(!o.m)return {i:"nometa"};if(o.k==null)return {i:"faltan"};
  var s=function(k){return k==null?0:k<o.m[0]?1:k>o.m[1]?-1:0;},v=s(o.k);
  if(!v)return {i:"ok"};
  if(o.dias<28)return {i:"espera",v:v};                       /* 1 semana de acomodo (agua) + las 3 semanas de la tendencia */
  if(o.dias<35){}                                             /* la tendencia de hace 2 semanas tocaría lo de antes del cambio: basta la de hoy */
  else if(s(o.k2)!==v)return {i:"confirma",v:v};
  if(o.die!=null&&o.die<0.7)return {i:"dieta",v:v};
  if(v>0&&o.falto)return {i:"entrenos",v:v};                  /* comer más sin entrenar sube grasa, no músculo: primero volver */
  if(v>0&&o.dir==="ganar"&&o.ci!=null&&o.ci>=1)return {i:"cintura",v:v};
  if(v<0&&o.dir==="ganar"&&o.ci!=null&&o.ci<=-1)return {i:"cintura",v:v};
  if(v<0&&o.piso)return {i:"piso",v:v};
  if(Math.abs((o.neto||0)+v)>2)return {i:"tope",v:v};
  return {v:v};}
/* estancado de verdad: H = sesiones [{d,e1,top,wk}] en orden (wk 0–4 del bloque; sin semanas ligeras). El esfuerzo sube dentro del bloque
   (3 reps de sobra en la semana 1, casi ninguna en la 5): no superar en la semana 1 lo de la semana 5 es lo esperado. Por eso, además de
   3 sesiones seguidas sin superar tu mejor marca, 2 deben ser de un esfuerzo parecido (a lo más una semana de bloque menos) */
function cchStall(H){if(H.length<4)return null;var B=0;for(var i=1;i<H.length;i++)if(H[i].e1>H[B].e1)B=i;
  var T=H.slice(B+1),c=T.filter(function(h){return h.wk>=H[B].wk-1;}).length;
  return T.length>=3&&c>=2?{b:H[B],n:T.length,u:H[H.length-1]}:null;}

/* ---------- lectura ---------- */
function cchDoc(){var M=sget("entrenador");return M&&M.e?M.e:{};}
function cchPon(k,x){var M={e:cp(cchDoc())};if(x)x._t=Date.now();M.e[k]=x||{t:k.charAt(0),del:1,_t:Date.now()};sput("entrenador",M);}
function cchRef(){return addD(mondayOf(TODAY),TODAY.getDay()===0?6:-1);}   /* domingo de la semana que se revisa */
function cchDesde(){return PF.BV&&typeof PF.BV.fecha==="string"?PF.BV.fecha:"";}
function cchAj(d){var x=iso(d),q=cchDesde();return q&&x<q?0:cchNeto(cchDoc(),x,q);}
function cchHist(id,ref,og){var a=iso(ref),de="";pzTodas().forEach(function(p){if(p.f<=a&&p.f>de)de=p.f;});
  return exHistory(id,collectDays(),og?"c":"u").filter(function(h){return h.d<=a&&h.d>de&&h.e1>0;}).map(function(h){var bi=blockInfo(fromIso(h.d));return {d:h.d,e1:h.e1,top:h.top,wk:bi.pre?4:bi.wk};}).filter(function(h){return h.wk!==5;});}
function cchNom(n){return String(n).split(" (")[0].split(",")[0];}
function cchLow(n){n=cchNom(n);return n.charAt(0).toLowerCase()+n.slice(1);}
function cchTaza(v){return '½ taza '+(v>0?'más':'menos');}
/* bajada aprobada que todavía no se usa: la lee sugFor(). Las sesiones de la semana ligera no la gastan */
function cchBaja(id,last,og){var E=cchDoc(),r=null;Object.keys(E).forEach(function(k){var x=E[k];
    if(x.t==="b"&&!x.del&&x.r===1&&x.x===id&&!!x.og===!!og&&(!r||x.d>r.d))r=x;});
  if(!r)return null;var bi=last&&last.d?blockInfo(fromIso(last.d)):null;
  return last&&last.d&&last.d>=r.d&&(bi.pre||bi.wk!==5)?null:r;}
/* ¿sigue en curso una bajada de este ejercicio? entonces Entreno ya no repite "Estancado" */
function cchEnCurso(id,B){var x=cchDoc()["b:"+id+":"+B];return !!(x&&!x.del&&x.r===1);}

var CCHC={k:"",v:null};
function cchData(){var key=iso(TODAY)+"|"+Object.keys(S.cache).reduce(function(a,k){return a+((S.cache[k]||{})._t||0)%1e9;},0);if(CCHC.k===key)return CCHC.v;
  CCHC.v=cchCalc();CCHC.k=key;return CCHC.v;}
/* {ref,mon,P:[propuestas],I:[avisos],V:[lo que vio]} o null (plan sin empezar, primera semana o semana en pausa) */
function cchCalc(){var ref=cchRef(),mon=mondayOf(ref),nx=addD(ref,1),ri=iso(ref);
  if(ddiff(mon,mondayOf(START))<0)return null;var G=wkGoal(mon);if(G.pz>=7||pzOf(TODAY))return null;
  wMetaAct();var E=cchDoc(),P=[],I=[],V=[],per=false,w=wsumData(mon),b0=blockInfo(ref),bn=blockInfo(nx);
  /* 1. molestia: primero la salud, sin botón */
  var Z=[];if(Object.keys(LEGK||{}).length)Z.push(["rodilla",rodList(),4]);
  if(cjOn())cjZonas().forEach(function(q){Z.push([EJZN[q],zdList(q),6]);});
  Z.forEach(function(z){var L=z[1].filter(function(x){return x[0]<=ri;}).slice(-2);
    if(L.length===2&&L[0][0]>=iso(addD(ref,-20))&&L.every(function(x){return x[1]>=z[2];}))
      I.push({c:"al",ic:"foco",t:"Molestia en "+z[0]+" dos veces seguidas",p:"Marcaste "+L[0][1]+" y "+L[1][1]+" de 10. No subas peso en lo que la carga y coméntalo con tu fisio o tu médico. La app no puede decirte qué es."});});
  /* 2. constancia */
  if(!NORUT){V.push([w.c.g>=w.goal?"listo":"calendario",w.c.g+" de "+w.goal+" entrenos",w.c.g>=w.goal?"Semana ganada":"No se reponen: sigues con lo que toca"]);
    var m1=addD(mon,-7),G1=ddiff(m1,mondayOf(START))>=0?wkGoal(m1):null;per=!!G1&&G1.pz<7&&w.c.g<w.goal&&dcount(m1,addD(m1,6)).g<G1.goal;
    var hoyL=TODAY.getDay()===1||TODAY.getDay()===2,obj=TODAY.getDay()===0?nx:hoyL?mondayOf(TODAY):addD(mondayOf(TODAY),7),ma=modeOf(mon);
    var mo=ma==="full"&&OCU.length<(rutOn(obj)?NDR:6)?"ocu":ma!=="sup"?"sup":null,ya=modeOf(obj);
    var no=Object.keys(E).some(function(k){var x=E[k];if(x.t!=="m"||x.del||x.r!==0||x.mo!==mo)return false;
      for(var q=mondayOf(fromIso(x.d));ddiff(q,mon)<=0;q=addD(q,7)){var g=wkGoal(q);if(g.pz<7&&addD(q,6)<=ref&&iso(addD(q,6))>x.d&&dcount(q,addD(q,6)).g>=g.goal)return false;}return true;});
    if(per&&mo&&!no&&(ya==="full"||ya==="ocu"&&mo==="sup")&&wkGoal(obj).pz<7&&!E["m:"+iso(obj)]){
      var cor=mo==="ocu"?"Ocupada":"Supervivencia",cu=mo==="ocu"?OCU.length+" días con 2 series por ejercicio":"2 o 3 sesiones cortas de cuerpo completo";
      P.push({t:"m",key:"m:"+iso(obj),d:{mo:mo,s:iso(obj)},ic:"calendario",h:"Pon "+(ddiff(obj,TODAY)<=0?"esta semana":"la semana del "+fmtD(iso(obj)))+" en modo "+cor,
        p:"Las últimas dos semanas no se completaron. No pasa nada: "+cu+" también es una semana ganada.",si:"Poner modo "+cor,
        q:"En adultos jóvenes, la fuerza y el músculo se mantuvieron hasta 32 semanas con 1 sesión y 1 serie por ejercicio a la semana, si no bajaban el peso que usaban. Por eso es mejor hacer menos que dejarlo.",l:"La regla de «dos semanas» es de la app, no de un estudio.",f:["spiering"]});}}
  /* 3. peso y comida */
  if(!SN&&!(N2.vacio||N2.salud)){var W=(getDoc("weights",{e:[]}).e||[]).map(function(r){return {d:fromIso(r[0]),kg:r[1]};}),t0=wTrend(W,ref),t2=wTrend(W,addD(ref,-14)),ult=iso(mondayOf(START));
    pzTodas().forEach(function(p){if(p.f<=ri&&p.f>ult)ult=p.f;});var q=cchDesde();if(q&&q<=ri&&q>ult)ult=q;
    Object.keys(E).forEach(function(k){var x=E[k];if(x.t==="k"&&!x.del&&x.r===1){var z=x.f||x.d;if(z>ult)ult=z;}});
    var c=dcount(addD(ref,-20),ref),ci=mgCi(),neto=cchAj(TODAY);
    var o={k:t0?t0.kgw:null,k2:t2?t2.kgw:null,m:WMETA,dir:WDIR,dias:ddiff(ref,fromIso(ult)),die:c.fp?c.f/c.fp:null,ci:ci&&ddiff(ref,fromIso(ci.b.d))<=45?ci.c4:null,neto:neto,piso:wPiso(),falto:per&&WDIR==="ganar"},R=cchPeso(o);
    var rt=t0?wSigned(t0.kgw)+" "+bwU()+" por semana":"",lado=R.v>0?(WDIR==="ganar"?"menos que la meta":WDIR==="bajar"?"bajas más rápido que la meta":"estás bajando"):(WDIR==="ganar"?"más que la meta":WDIR==="bajar"?"bajas menos que la meta":"estás subiendo");
    if(WMETA)V.push([R.i==="ok"?"listo":"bascula",t0?"Peso: "+rt:"Peso: faltan registros",R.i==="ok"?"En la meta":t0?lado.charAt(0).toUpperCase()+lado.slice(1):"Pésate lunes, miércoles y viernes en ayunas"]);
    if(c.fp)V.push([o.die>=0.7?"listo":"plato",c.f+" de "+c.fp+" días de comida","Últimas 3 semanas"]);
    if(R.i==="espera")I.push({ic:"reloj",t:"Peso: todavía no toca cambiar nada",p:"Va "+lado+", pero hace menos de 4 semanas empezaste, volviste de una pausa o cambiaste la comida. Al principio se mueve mucha agua."});
    else if(R.i==="confirma")I.push({ic:"reloj",t:"Peso: hay que confirmar",p:"Esta vez va "+lado+". Si en 2 semanas sigue igual, te propongo un ajuste."});
    else if(R.i==="dieta")I.push({ic:"plato",t:"Peso: primero la comida del plan",p:"Va "+lado+", pero la comida quedó completa "+c.f+" de "+c.fp+" días. Con eso no se sabe si la cantidad está mal, así que no la cambies. ¿Comiste otra cosa? Anótala: también cuenta."});
    else if(R.i==="entrenos")I.push({ic:"pesa",t:"Peso: primero los entrenos",p:"Va "+lado+", pero llevas dos semanas sin completar los entrenos. Comer más sin entrenar sube sobre todo grasa: primero vuelve y luego se revisa."});
    else if(R.i==="cintura")I.push({ic:"cinta",t:"Peso y cintura no dicen lo mismo",p:"El peso va "+lado+", pero la cintura "+(o.ci>0?"subió":"bajó")+" 1 cm o más. No cambies la comida: mídete otra vez igual que siempre, en ayunas."});
    else if(R.i==="piso")I.push({c:"al",ic:"plato",t:"No quites más comida",p:WPISOT});
    else if(R.i==="tope")I.push({c:"al",ic:"plato",t:"Ya van dos ajustes en la misma dirección",p:"El peso sigue "+lado+". Antes de mover más la comida, revisa el plan completo"+(PF.BV?" con «Actualizar mi plan» en Más › General":"")+" o consúltalo con un nutriólogo."});
    else if(R.v){var rec=Object.keys(E).some(function(k){var x=E[k];if(x.t!=="k"||x.del||x.r!==0||x.v!==R.v)return false;
        for(var s=addD(mondayOf(fromIso(x.d)),6);ddiff(s,ref)<=0;s=addD(s,7)){if(iso(s)<=x.d)continue;var t=wTrend(W,s);if(t&&t.kgw>=WMETA[0]&&t.kgw<=WMETA[1])return false;}return true;});
      if(!rec)P.push({t:"k",key:"k:"+iso(TODAY),d:{v:R.v,k:Math.round(t0.kgw*1000)/1000},ic:"plato",h:"Sirve "+cchTaza(R.v)+" de arroz o pasta en la comida",
        p:"Tu peso va "+rt+", "+lado+" ("+wMetaTxt()+"), y no es solo esta semana. Mídelo ya cocido: son ≈"+CCH_KC+" kcal "+(R.v>0?"más":"menos")+" al día.",si:"Hacer el ajuste",
        q:"Para ganar músculo sin subir grasa de más se recomienda poner una meta de peso por semana, ver el promedio de varias pesadas y ajustar la comida según cómo va.",l:"Es una revisión de estudios con recomendaciones para fisicoculturistas"+(WDIR==="ganar"?"":" en etapa de subir de peso")+". El tamaño del ajuste es una decisión práctica: chico, para no pasarse. En 4 semanas se revisa.",f:["iraki"]});}}
  /* 4. fuerza */
  if(!NORUT){var up=w.up.length;V.push([up?"listo":"pesa",up?"Subiste en "+up+(up===1?" ejercicio":" ejercicios"):"Sin subir peso ni reps",up?"Contra tu sesión anterior":!b0.pre&&b0.wk===5?"Fue semana ligera: es lo normal":!b0.pre&&b0.wk===0?"Empezaste bloque: aquí se deja más de sobra":"Contra tu sesión anterior"]);
    if(!bn.pre&&bn.wk===5)I.push({ic:"luna",t:(ddiff(nx,TODAY)<=0?"Esta":"La próxima")+" es semana ligera",p:"Mismo peso, menos esfuerzo: no llegues al límite. En fuerza no se cambia nada.",q:"Un grupo de expertos recomienda bajar el ritmo unos 7 días cada 4 a 6 semanas para quitar cansancio.",l:"Es opinión de expertos: todavía no se sabe si hace falta.",f:["bell"]});
    /* un ejercicio por semana: con el de esta revisión ya contestado, el siguiente espera */
    else if(!per&&!Object.keys(E).some(function(k){var x=E[k];return /[bc]/.test(x.t)&&!x.del&&x.d>=ri;})){var c2=null,GG=GDat(TODAY),vis={},og=!!ogOn();
      GK.forEach(function(k){(GG[k]?GG[k].ex:[]).forEach(function(e){var id=exId(e);if(vis[id]||e.bwx)return;vis[id]=1;
        var H=cchHist(id,ref,og),x=cchStall(H);if(!x||x.u.d<iso(addD(ref,-13)))return;var kb="b:"+id+":"+x.b.d,kc="c:"+id+":"+x.b.d,A=E[kb],w1=x.u.top[0],w9=Math.min(w1,ogRound(w1*0.9)),pr=null;
        if(A&&A.del)A=null;
        if(!A&&w9<w1&&w9>0)pr="b";
        else if((!A||(A.r===0?A.d<iso(mon):H.filter(function(h){return h.d>=A.d;}).length>=5))&&(!E[kc]||E[kc].del)){var s0=swOf(id),zs=swZonas();
          /* lo que carga una zona que cuidas no se propone cambiar: eso lo decide quien te atiende */
          if(s0&&!s0.z.some(function(q){return zs.indexOf(q)>=0;})&&swBtn(e,k))pr="c";}
        if(pr&&(!c2||x.n>c2.x.n))c2={pr:pr,e:e,id:id,k:k,x:x,w1:w1,w9:w9,kb:kb,kc:kc};});});
      if(c2){var kg=exKg(c2.id,collectDays()),rr=repRange(c2.e.sr),bo=nbOf(c2.e,c2.id,{},collectDays()),nom=esc(cchLow(c2.e.n)),dat=c2.x.n+" sesiones sin superar "+wTx(c2.x.b.top[0],kg,false,bo)+" × "+c2.x.b.top[1]+" ("+fmtD(c2.x.b.d)+").";
        if(c2.pr==="b")P.push({t:"b",key:c2.kb,d:{x:c2.id,w:c2.w9,e:c2.x.b.e1,og:og?1:0},ic:"pesa",h:"Baja 10 % en "+nom+" y vuelve a subir",
          p:"Llevas "+dat+" La próxima vez la app te sugiere <b>"+wTx(c2.w9,kg,true,bo)+"</b>"+(rr?" buscando "+rr[1]+" reps":"")+", y de ahí subes como siempre. Descansa completo entre series ("+esc(c2.e.rest)+").",si:"Bajar y volver a subir",
          q:"En 8 semanas, avanzar con más reps hizo crecer el músculo casi igual que avanzar con más peso. Así, con menos peso y más reps sigues avanzando. Descansar más de 1 minuto entre series podría ayudar un poco.",l:"No hay un estudio que pruebe justo esto de bajar 10 %. Es una forma prudente de salir del atorón, y para fuerza máxima subir peso fue un poquito mejor.",f:["plotkin","singer"]});
        else P.push({t:"c",key:c2.kc,d:{x:c2.id},go:[c2.k,c2.id],ic:"intercambio",h:"Cambia "+nom+" por uno parecido",
          p:"Llevas "+dat+" Puedes elegir otro que trabaje lo mismo. Tu historial no se borra.",si:"Ver opciones",
          q:"Cambiar ejercicios con orden puede ayudar al músculo y a la fuerza; cambiarlos a cada rato puede estorbar. En otro estudio, variar dio resultados parecidos y más motivación.",l:"Son pocos estudios, casi todos con hombres jóvenes, y ninguno probó cambiarlo por estar atorado.",f:["kassiano","baz"]});}}}
  return {ref:ref,mon:mon,P:P,I:I,V:V};}

/* ---------- pantalla ---------- */
function cchFs(L){return L.map(function(k){return '<a href="'+CCH_F[k][1]+'" target="_blank" rel="noopener">'+CCH_F[k][0]+'</a>';}).join(' · ');}
function cchPq(x,k){return x.q?more("cch-"+k,"¿Por qué?",'<p class="small muted">'+x.q+'</p><p class="small muted"><b>Hasta dónde se sabe:</b> '+x.l+'</p><p class="small muted">Fuente: '+cchFs(x.f)+'</p>'):'';}
function cchPH(x){return '<div class="cchp">'+cmI(x.ic)+'<div><h4>'+x.h+'</h4><p>'+x.p+'</p><div class="cchb"><button type="button" class="btn pri sm" data-cch="si" data-k="'+esc(x.key)+'">'+x.si+'</button><button type="button" class="btn ghost sm" data-cch="no" data-k="'+esc(x.key)+'">No, gracias</button></div>'+cchPq(x,x.t)+'</div></div>';}
function cchIH(x,i){return '<div class="cchi'+(x.c?' '+x.c:'')+'">'+cmI(x.ic)+'<div><b>'+x.t+'</b><p>'+x.p+'</p>'+cchPq(x,"i"+i)+'</div></div>';}
function cchDeW(x){var kg=exKg(x.x,collectDays()),e=cchEx(x.x);return wTx(x.w,kg,true,e?nbOf(e,x.x,{},collectDays()):0);}
function cchEx(id){var r=null;GK.some(function(k){return (GDat(TODAY)[k]?GDat(TODAY)[k].ex:[]).some(function(e){if(exId(e)===id){r=e;return true;}return false;});});return r;}
function cchExN(id){var e=cchEx(id)||swRutEx(id)||swOf(id);return e?cchNom(e.n):"Ejercicio";}
/* qué se decidió y cómo va: [título, cómo va, ¿se puede deshacer?] */
function cchRes(k,x){var hoy=iso(TODAY);
  if(x.t==="b"){var n=esc(cchExN(x.x));if(!x.r)return ["Bajar 10 % en "+n,"Dijiste que no"];
    var H=cchHist(x.x,TODAY,x.og).filter(function(h){return h.d>=x.d;}),m=H.reduce(function(a,h){return Math.max(a,h.e1);},0);
    return ["Bajar 10 % en "+n,!H.length?"La próxima: "+cchDeW(x):m>x.e?"Funcionó: ya superaste tu mejor marca":H.length===1?"Va 1 sesión":"Van "+H.length+" sesiones, todavía sin superar tu marca",!H.length];}
  if(x.t==="k"){var T=cchTaza(x.v)+" de arroz o pasta";if(!x.r)return [T,"Dijiste que no"];if(x.f)return [T,"Lo quitaste el "+fmtD(x.f)];
    var q=cchDesde();if(q&&x.d<q)return [T,"Era de tu plan anterior"];
    var dd=ddiff(TODAY,fromIso(x.d));if(dd<28)return [T,"Se revisa el "+fmtD(iso(addD(fromIso(x.d),28))),true];
    var t=wTrend((getDoc("weights",{e:[]}).e||[]).map(function(r){return {d:fromIso(r[0]),kg:r[1]};}));
    return [T,SN||!t?"Faltan pesadas para ver cómo va":"Ibas "+wSigned(x.k||0)+" y ahora "+wSigned(t.kgw)+" "+bwU()+" por semana",true];}
  if(x.t==="m"){var N=x.mo==="ocu"?"Ocupada":"Supervivencia",s=fromIso(x.s),fin=addD(s,6),tt="Semana del "+fmtD(x.s)+" en modo "+N;if(!x.r)return [tt,"Dijiste que no"];
    if(iso(fin)>=hoy)return [tt,"En curso",true];return [tt,dcount(s,fin).g>=wkGoal(s).goal?"Semana ganada":"No se completó"];}
  return ["Cambiar "+esc(cchExN(x.x)),x.r?"Lo cambiaste":"Dijiste que no"];}
function cchLis(f){var E=cchDoc();return Object.keys(E).filter(function(k){return !E[k].del&&(!f||f(E[k]));}).sort(function(a,b){return E[b].d<E[a].d?-1:E[b].d>E[a].d?1:(E[b]._t||0)-(E[a]._t||0);});}
function cchLH(L){var E=cchDoc();return '<ul class="cchl">'+L.map(function(k){var x=E[k],r=cchRes(k,x);
  return '<li><span><b>'+r[0]+'</b><small>'+fmtD(x.d)+' · '+r[1]+'</small></span>'+(r[2]||!x.r&&x.d===iso(TODAY)?'<button type="button" class="lnk" data-cch="des" data-k="'+esc(k)+'">'+(x.t==="k"&&x.r&&x.d<iso(TODAY)?'Quitar':'Deshacer')+'</button>':'')+'</li>';}).join("")+'</ul>';}
function cchRg(D){return D.mon.getDate()+(D.mon.getMonth()!==D.ref.getMonth()?' '+MES3[D.mon.getMonth()]:'')+' – '+fmtD(iso(D.ref));}
/* Hoy: domingo y lunes siempre; de martes a sábado solo si falta que contestes algo. Al contestar se queda ese día, por si quieres deshacer */
function renderCch(){var el=$("cch");if(!el)return;var D=sameDay(selDay,TODAY)?cchData():null,hoy=D?cchLis(function(x){return x.d===iso(TODAY);}):[];
  if(!D||(TODAY.getDay()>1&&!D.P.length&&!hoy.length)){el.hidden=true;el.innerHTML="";return;}
  el.hidden=false;el.innerHTML='<div class="cchh">'+cmI("foco")+'<h3>Tu entrenador</h3><span>'+cchRg(D)+'</span></div>'+D.P.map(cchPH).join("")+(hoy.length?cchLH(hoy):'')+
    (D.P.length||hoy.length?'':'<p class="small"><b>No cambies nada esta semana.</b> Sigue con tu plan.</p>')+D.I.filter(function(x){return x.c;}).map(cchIH).join("")+
    '<button type="button" class="lnk" data-cch="ver">Ver toda la revisión</button>';}
/* subpágina: Más › Tu progreso › Tu entrenador */
function renderPgen(){var el=$("pgen");if(!el)return;var D=cchData(),h='<div class="fzh">'+cmI("foco")+'<h3>Tu semana</h3>'+(D?'<span>'+cchRg(D)+'</span>':'')+'</div>';
  if(!D)h+='<p class="small muted">'+(pzOf(TODAY)?'Tu plan está en pausa. Cuando vuelvas, aquí sale tu revisión.':'Al terminar una semana completa, aquí sale qué ajustar.')+'</p>';
  else h+='<ul class="cchv">'+D.V.map(function(v){return '<li>'+cmI(v[0])+'<span><b>'+v[1]+'</b><small>'+v[2]+'</small></span></li>';}).join("")+'</ul>'+
    '<div class="fzsec">'+cmI("meta")+'<b>Qué ajustar</b></div>'+(D.P.length?D.P.map(cchPH).join(""):'<p class="small"><b>No cambies nada esta semana.</b> Sigue con tu plan.</p>')+D.I.map(cchIH).join("");
  var L=cchLis();if(L.length)h+='<div class="fzsec">'+cmI("listo")+'<b>Lo que decidiste</b></div>'+cchLH(L.slice(0,12));
  h+=more("cchq","¿Cómo funciona?",'<p class="small muted">Cada domingo junta tus pesos, reps, peso corporal, comida y entrenos. Propone pocas cosas y nada cambia si no lo apruebas. Lo que rechazas no se repite mientras siga la misma situación.</p><p class="small muted">Revisar tu avance ayuda: en 138 estudios, quienes lo hacían lograron más sus metas, sobre todo si lo anotaban ('+cchFs(["harkin"])+').</p><p class="small muted">Es una guía general, no sustituye a un médico, fisioterapeuta o nutriólogo.</p>');
  el.innerHTML=h;}
function cchSi(x){var r=Object.assign({t:x.t,r:1,d:iso(TODAY)},x.d);
  if(x.t==="c"){/* se guarda cuando de verdad lo cambia: al salir de la rutina deja de proponerse */
    show("entreno");wsel=x.go[0];wtoday=false;wfor=null;renderEntreno();var L=WG()[wsel]?WG()[wsel].ex:[],i=-1;L.forEach(function(e,j){if(exId(e)===x.go[1])i=j;});if(i>=0&&!roWo())swAbrir(i);return;}
  if(x.t==="m")setMode(fromIso(x.d.s),x.d.mo);
  cchPon(x.key,r);if(typeof sfx==="function")sfx("serie");renderAll();
  toast(x.t==="k"?"Listo: ya sale en tu comida":x.t==="b"?"Listo: sale la próxima vez que lo hagas":"Listo: esa semana queda en modo "+(x.d.mo==="ocu"?"Ocupada":"Supervivencia"));}
function cchDes(k){var x=cchDoc()[k];if(!x||x.del)return;
  if(x.t==="k"&&x.r&&x.d<iso(TODAY)){var y=cp(x);y.f=iso(TODAY);cchPon(k,y);}
  else{if(x.t==="m"&&x.r&&modeOf(fromIso(x.s))===x.mo)setMode(fromIso(x.s),"full");cchPon(k,null);}
  renderAll();toast("Listo: quedó como estaba");}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-cch]");if(!b)return;var a=b.dataset.cch;
  if(a==="ver"){show("progreso",{sub:"en"});return;}
  if(a==="des"){cchDes(b.dataset.k);return;}
  var D=cchData(),x=D&&D.P.filter(function(p){return p.key===b.dataset.k;})[0];if(!x)return;
  if(a==="si"){cchSi(x);return;}
  cchPon(x.key,Object.assign({t:x.t,r:0,d:iso(TODAY)},x.d));renderAll();toast("De acuerdo, no cambia nada");});

/* ---------- el ajuste de comida, donde se cocina y se sirve ---------- */
function cchComH(d){var n=cchAj(d);if(!n)return "";var m=Math.abs(n)===2?"1 taza":"½ taza";
  return '<p class="cmnote cchc">'+cmI("arroz")+'<span><b>Tu ajuste:</b> sirve '+m+(n>0?' más':' menos')+' de arroz o pasta (ya cocido)'+(SN?'':', ≈'+Math.abs(n)*CCH_KC+' kcal')+'.</span></p>';}
function cchCocH(d){var n=cchAj(d);if(!n)return "";
  return '<p class="cmnote cchc">'+cmI("arroz")+'<span><b>Tu ajuste:</b> por cada comida, '+Math.abs(n)*30+' g '+(n>0?'más':'menos')+' de arroz o pasta en crudo.</span></p>';}
if(typeof module!=="undefined")module.exports={cchSan:cchSan,cchJunta:cchJunta,cchNeto:cchNeto,cchPeso:cchPeso,cchStall:cchStall};
