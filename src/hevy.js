/* ===== Ideas de Hevy (22 dic 2026). Pedido por Marcos: "Quiero que analices toda la app de heavy, y ver que cosas les podemos
   copiar" y, a la lista de 10, "Agrega todo". Todo gratis (en Hevy el calentamiento y las series por músculo son de paga).
   Mismo lenguaje visual que Fuerza, Comida y Resumen: iconos a color, un número grande, poco texto.
   1. Mapa del cuerpo (Progreso → Resumen, #pgmap): el cuerpo se pinta según las series de cada músculo en la semana (musData).
   2. Discos (Entreno → Detalles, en ejercicios con barra): el dibujo de la barra con los discos de cada lado.
   3. Calentar (Entreno, primer ejercicio con peso): 2 series ligeras (50 % × 10 y 70 % × 5). Solo en pantalla, no se guardan
      ni cuentan para récords, series ni rachas.
   4. Tu mes / Tu año (Progreso → Resumen, #pgyr): tarjetas tipo historias. En diciembre y enero, el año; del 1 al 10, el mes pasado.
   5. Nota fija por ejercicio (cfg.exn {id: texto ≤ 80}, validado en sanDoc): sale arriba del ejercicio cada vez.
   6. Antes y después (Progreso → Cuerpo, #pgcmp): dos fotos del día (las mismas de Foto del día) con una barra que deslizas.
   7. Ranking de amigos (Progreso → Fuerza): oro, plata y bronce por ejercicio entre tú y tus amigos que publicaron ese ejercicio
      con pesos (de su muro, amg_muro). Sin tablas nuevas en la nube.
   8. Compartir como imagen (Entreno completo y la última tarjeta de Tu año): un canvas con tu entreno que se comparte o se baja.
      Solo texto y figuras dibujadas: nunca peso corporal, medidas, comida ni salud.
   9. Nivel de fuerza (Progreso → Fuerza, press de banca, sentadilla, peso muerto y press militar): 4 escalones según cuántas
      veces tu peso levantas (1RM estimado, Epley). Tablas aproximadas de Strength Level. Sexo: el de la bienvenida, o lo eliges
      una vez (pvm:hvsx, solo este equipo).
   10. Aviso de serie vacía (Entreno): si marcas una serie sin reps, te avisa.
   Las funciones puras (hvDiscos, hvCalienta, hvNivel, hvSanExn) se exportan para tests/hevy.test.js. ===== */

/* ---------- funciones puras ---------- */
var HV_PL={lb:[45,35,25,10,5,2.5],kg:[25,20,15,10,5,2.5,1.25]};
/* discos por lado para llegar a w (total con barra) con una barra de bar; r = lo que no sale con discos */
function hvDiscos(w,bar,u){var P=HV_PL[u==="kg"?"kg":"lb"],per=Math.max(0,(+w-(+bar||0))/2),out=[],left=Math.round(per*100)/100;
  P.forEach(function(p){while(left+1e-9>=p&&out.length<16){out.push(p);left=Math.round((left-p)*100)/100;}});
  return {s:out,r:Math.round(left*2*100)/100,per:Math.round(per*100)/100};}
/* series de calentamiento para un peso de trabajo top (lb): 50 % × 10 y 70 % × 5, redondeadas a 5 lb y nunca menos que la barra */
function hvCalienta(top,bar){top=+top||0;bar=+bar||0;if(top<20||top-bar<10)return [];
  return [[0.5,10],[0.7,5]].map(function(x){var w=Math.max(bar,Math.round(top*x[0]/5)*5);return [w,x[1]];}).filter(function(x,i,A){return x[0]<top&&(!i||x[0]>A[i-1][0]);});}
/* nivel de fuerza: escalones (veces tu peso) para pasar a Intermedio, Avanzado y Élite */
var HV_NV={banca:{h:[0.75,1.25,1.75],m:[0.5,0.75,1.0],n:"press de banca"},sent:{h:[1.25,1.75,2.5],m:[0.75,1.25,1.75],n:"sentadilla"},
  muerto:{h:[1.5,2.25,3.0],m:[1.0,1.5,2.0],n:"peso muerto"},mil:{h:[0.5,0.75,1.05],m:[0.3,0.5,0.7],n:"press militar"}};
var HV_NVL=["Principiante","Intermedio","Avanzado","Élite"];
function hvLift(n){var s=String(n||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  s=s.replace(/ ?\((con )?barra o maquina\)/,"");
  if(/inclinad|declinad|agarre cerrado|mancuerna|maquina|smith/.test(s))return null;
  if(/^press (de )?banca|^press plano/.test(s))return "banca";
  if(/^sentadilla( con barra| trasera| libre)?($| \()/.test(s))return "sent";
  if(/^peso muerto( convencional| con barra)?($| \()/.test(s))return "muerto";
  if(/^press militar( con barra| de pie)?($| \()/.test(s))return "mil";return null;}
/* e1 en lb, peso corporal en kg; sx "h" o "m" */
function hvNivel(lift,e1,bwkg,sx){var T=HV_NV[lift];if(!T||!(e1>0)||!(bwkg>0))return null;var t=T[sx==="m"?"m":"h"],r=e1/2.20462/bwkg,i=0;
  while(i<3&&r>=t[i])i++;
  return {i:i,r:Math.round(r*100)/100,t:t,next:i<3?Math.ceil(t[i]*bwkg*2.20462/5)*5:null};}
/* nota fija: texto corto sin < > ` ni saltos */
function hvSanExn(o){if(!o||typeof o!=="object"||Array.isArray(o))return null;var out={},n=0;
  Object.keys(o).forEach(function(k){var v=o[k];if(n>=200||!/^[a-z0-9-]{1,80}$/.test(k)||typeof v!=="string")return;
    v=v.replace(/[\u0000-\u001f<>`"\\]/g," ").replace(/\s+/g," ").trim().slice(0,80);if(v){out[k]=v;n++;}});
  return n?out:null;}
if(typeof module!=="undefined"&&module.exports){module.exports={hvDiscos:hvDiscos,hvCalienta:hvCalienta,hvNivel:hvNivel,hvLift:hvLift,hvSanExn:hvSanExn,HV_NV:HV_NV};}

if(typeof document!=="undefined"&&typeof $==="function"){(function(){
/* ---------- iconos (mismo estilo que CMI_DEF: color real, contorno más oscuro, sombra y brillo) ---------- */
var HVI_DEF=[
 ["disco",'<circle cx="12" cy="12" r="9" fill="#5E8ED6" stroke="#2D5E9E" stroke-width="1"/><path d="M21 12a9 9 0 0 1-15.4 6.4A9 9 0 0 0 19.2 6.6 9 9 0 0 1 21 12Z" fill="#4A79C4" stroke="none"/><circle cx="12" cy="12" r="3.2" fill="#DCE3EA" stroke="#2D5E9E" stroke-width="1"/><path d="M7.4 8.2a6 6 0 0 1 3-2.4" fill="none" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="1.4"/>'],
 ["pin",'<path d="M9 3.6h6l-1 5.4 3.4 3.2v1.6H6.6v-1.6L10 9Z" fill="#F07468" stroke="#B5403A" stroke-width="1"/><path d="M14 3.6h1l-1 5.4 3.4 3.2v1.6h-2.2V12l-2.6-2.8Z" fill="#D85A4E" stroke="none"/><path d="M12 13.8v6.8" fill="none" stroke="#6E7A86" stroke-width="1.6"/>'],
 ["compartir",'<rect x="4.6" y="9" width="14.8" height="11.6" rx="3" fill="#DCE3EA" stroke="#6E7A86" stroke-width="1"/><path d="M16.4 9h.2a2.8 2.8 0 0 1 2.8 2.8v6a2.8 2.8 0 0 1-2.8 2.8h-2.2A4.4 4.4 0 0 0 16.4 17Z" fill="#C3CDD6" stroke="none"/><path d="M12 15V3.6M8.2 7.2 12 3.4l3.8 3.8" fill="none" stroke="#2C5BE0" stroke-width="2"/>'],
 ["calentar",'<path d="M12 2.8c.6 3 3.6 4.6 4.6 7.6a6.6 6.6 0 0 1-4.6 10.8A6.4 6.4 0 0 1 5.6 14c0-2.4 1.2-4 2.4-5.2.2 1.4.8 2.4 1.8 3C9.8 8.6 10.8 5.4 12 2.8Z" fill="#F5B04A" stroke="#A8660E" stroke-width="1"/><path d="M12 21.2a3.6 3.6 0 0 1-3.6-3.6c0-2 1.6-3.2 3.6-5.6 2 2.4 3.6 3.6 3.6 5.6a3.6 3.6 0 0 1-3.6 3.6Z" fill="#FFE08A" stroke="none"/>'],
 ["cuerpo",'<circle cx="12" cy="4.6" r="2.4" fill="#F3C9A0" stroke="#A8704A" stroke-width="1"/><path d="M7.4 8.2h9.2l-1.4 6.2h-1.6l-.6 6.6h-2l-.6-6.6H8.8Z" fill="#7DA9EC" stroke="#3D74BF" stroke-width="1"/><path d="M14.2 8.2h2.4l-1.4 6.2h-1.6Z" fill="#5E8ED6" stroke="none"/>'],
 ["camara",'<path d="M4 8.4h3l1.6-2.6h6.8L17 8.4h3a1.2 1.2 0 0 1 1.2 1.2V18a1.2 1.2 0 0 1-1.2 1.2H4A1.2 1.2 0 0 1 2.8 18V9.6A1.2 1.2 0 0 1 4 8.4Z" fill="#4A525C" stroke="#1C2127" stroke-width="1"/><circle cx="12" cy="13.6" r="3.8" fill="#7DA9EC" stroke="#DCE3EA" stroke-width="1.4"/><circle cx="10.8" cy="12.4" r="1" fill="#FFFFFF" fill-opacity=".7"/><rect x="16.8" y="10" width="2" height="1.2" rx=".5" fill="#F5B04A"/>'],
 ["nivel",'<path d="M4 19.6h4v-5H4Zm6 0h4V10h-4Zm6 0h4V4.4h-4Z" fill="#B597E0" stroke="#7553A3" stroke-width="1"/><path d="M16 4.4h4v4h-4Z" fill="#9474C9" stroke="none"/>']];
HVI_DEF.forEach(function(x){CMI[x[0]]=x[1];});

var HV={dc:null,cw:{},yr:null,ix:0,tm:null,rk:{t:0,p:[],busy:false,err:false},cmp:{a:null,b:null,v:50},mapWk:0};
function hvBar(e,id){return isBar(e)?barLb(e,id):0;}

/* ===== 1. mapa del cuerpo ===== */
function hvLvl(n){return n<=0?0:n<4?1:n<10?2:3;}
function hvBody(G,back){var D=back?MUSB:MUSF,o="";
  function lv(k){var kk=k==="trpF"?"trp":k==="gemF"?"gem":k,c=-1;MUSG.forEach(function(g,gi){if(g[1].indexOf(kk)>=0)c=gi;});return c<0?"m0":"h"+hvLvl(G[c]);}
  Object.keys(D).forEach(function(k){if(back&&k==="trp")return;o+='<path class="'+lv(k)+'" d="'+D[k]+'"/>';});
  var uid="hv"+(++musN),base=MUSBASE.replace('id="hm"','id="'+uid+'"').replace('href="#hm"','href="#'+uid+'"');
  return '<svg class="musc hvmap" viewBox="14 2 72 196" aria-hidden="true"><g class="mb">'+base+'</g>'+(back?'<path class="m0" d="'+MUSB.trp+'"/>':'')+o+'<g transform="translate(100,0) scale(-1,1)">'+o+'</g></svg>';}
function hvMapHTML(){var mon=addD(mondayOf(TODAY),7*HV.mapWk),end=addD(mon,6),r=musData(mon),P=r.planned,D=r.done;
  var any=D.some(function(x){return x>0;}),falta=[],tot=0,ok=0;
  MUSG.forEach(function(g,gi){if(P[gi]>0||D[gi]>0){tot++;var meta=Math.min(10,Math.max(1,Math.round(P[gi]||10)));if(D[gi]>=meta)ok++;else falta.push([gi,D[gi],meta]);}});
  falta.sort(function(a,b){return a[1]/a[2]-b[1]/b[2];});
  var lst=MUSG.map(function(g,gi){return [gi,D[gi]];}).filter(function(x){return x[1]>0;}).sort(function(a,b){return b[1]-a[1];});
  var h='<div class="fzh">'+cmI("cuerpo")+'<h3>Tu cuerpo</h3><span>'+mon.getDate()+'–'+end.getDate()+' '+MES3[end.getMonth()]+'</span></div>'+
    '<div class="seg" role="group" aria-label="Qué semana ver"><button type="button" data-hvmw="0" aria-pressed="'+(HV.mapWk===0)+'">Esta semana</button><button type="button" data-hvmw="-1" aria-pressed="'+(HV.mapWk===-1)+'">La pasada</button></div>'+
    '<div class="hvmapc"><div class="hvmapn"><b>'+ok+'<small> de '+tot+'</small></b><span>músculos listos</span></div>'+
    '<div class="hvbody" role="img" aria-label="'+esc(any?'Músculos que trabajaste: '+lst.map(function(x){return HV_GN[x[0]]+' '+fmt1.format(x[1])+' series';}).join(", "):'Todavía no marcas series esta semana')+'"><figure>'+hvBody(D,false)+'<figcaption>De frente</figcaption></figure><figure>'+hvBody(D,true)+'<figcaption>De espalda</figcaption></figure></div>'+
    '<div class="hvleg"><span><i class="h0"></i>Nada</span><span><i class="h1"></i>Poco</span><span><i class="h2"></i>Bien</span><span><i class="h3"></i>Listo</span></div></div>';
  if(!any)h+='<p class="cmnote">'+cmI("pesa")+'<span>Cuando marques series en Entreno, tu cuerpo se va pintando.</span></p>';
  else if(falta.length){h+='<div class="fzsec">'+cmI("toca")+'<b>'+(HV.mapWk===0?'Te falta':'Te faltó')+'</b></div><div class="hvfal">'+falta.slice(0,4).map(function(x){var pc=Math.round(Math.min(1,x[1]/x[2])*100);
    return '<div class="hvfi"><span>'+esc(HV_GN[x[0]])+'</span><i><b class="h'+hvLvl(x[1])+'" style="width:'+Math.max(4,pc)+'%"></b></i><em>'+fmt1.format(x[1])+'/'+fmt1.format(x[2])+'</em></div>';}).join("")+'</div>';}
  else h+='<p class="cmnote">'+cmI("listo")+'<span>Todos tus músculos llevan sus series. ¡Bien!</span></p>';
  h+=more("hvmap","¿Cómo se pinta?",'<p class="small muted">Cuenta las series que marcaste de cada músculo en la semana (de lunes a domingo). Listo = 10 series o más, la meta semanal (Schoenfeld 2017), o todas las que trae tu rutina si son menos. Los ejercicios que solo ayudan cuentan media serie.</p>');
  return h;}
function hvRenderMap(){var el=$("pgmap");if(el)el.innerHTML=hvMapHTML();}
$("pgmap").addEventListener("click",function(e){var b=e.target.closest("[data-hvmw]");if(!b)return;HV.mapWk=+b.dataset.hvmw;hvRenderMap();});

/* ===== 2. discos ===== */
var HV_PC={lb:{45:"#2C5BE0",35:"#E5B52C",25:"#2E9E5B",10:"#E8ECEF",5:"#D9443A",2.5:"#7A848C"},kg:{25:"#D9443A",20:"#2C5BE0",15:"#E5B52C",10:"#2E9E5B",5:"#E8ECEF",2.5:"#D9443A",1.25:"#7A848C"}};
function hvBarSVG(S,u){var P=HV_PL[u],mx=P[0],x=150,side="",side2="";
  S.forEach(function(p){var hh=Math.round(30+66*Math.sqrt(p/mx)),ww=p>=P[2]?16:p>=P[4]?11:8,c=HV_PC[u][p]||"#7A848C",lt=c==="#E8ECEF"||c==="#E5B52C";
    var r='<rect x="'+x+'" y="'+(60-hh/2)+'" width="'+ww+'" height="'+hh+'" rx="3" fill="'+c+'" stroke="rgba(0,0,0,.35)" stroke-width="1"/><rect x="'+(x+2)+'" y="'+(62-hh/2)+'" width="2" height="'+(hh-4)+'" rx="1" fill="#fff" fill-opacity=".35"/>';
    side+=r;side2+=r;
    if(ww>=11)side+='<text x="'+(x+ww/2)+'" y="'+(60)+'" transform="rotate(-90 '+(x+ww/2)+' 60)" text-anchor="middle" dominant-baseline="central" font-size="9" font-weight="800" fill="'+(lt?'#1C2127':'#fff')+'" font-family="system-ui,sans-serif">'+kgs(p)+'</text>';
    x+=ww+2;});
  var w=Math.max(x+18,236);
  return '<svg class="hvbar" viewBox="'+(300-w)+' 0 '+(2*w-300)+' 120" aria-hidden="true"><rect x="'+(300-w)+'" y="56" width="'+(2*w-300)+'" height="8" rx="4" fill="#9AA4AD"/><rect x="132" y="46" width="18" height="28" rx="3" fill="#7A848C"/><rect x="150" y="54" width="'+(w-150)+'" height="12" rx="4" fill="#B8C0C7"/>'+side+
    '<g transform="translate(300,0) scale(-1,1)"><rect x="132" y="46" width="18" height="28" rx="3" fill="#7A848C"/><rect x="150" y="54" width="'+(w-150)+'" height="12" rx="4" fill="#B8C0C7"/>'+side2+'</g></svg>';}
function hvDcHTML(){var c=HV.dc,u=c.u,bar=u==="kg"?barKgOf(c.bar):c.bar,R=hvDiscos(c.w,bar,u),st=u==="kg"?2.5:5;
  var pills=R.s.length?R.s.map(function(p){var col=HV_PC[u][p],lt=col==="#E8ECEF"||col==="#E5B52C";return '<span class="hvpp" style="background:'+col+';color:'+(lt?'#1C2127':'#fff')+'">'+kgs(p)+'</span>';}).join('<i class="hvplus">+</i>'):'<span class="hvpp none">Solo la barra</span>';
  return '<div class="h"><h3 id="lbt">Discos · '+esc(fzCorto(c.n))+'</h3><button class="x" type="button" data-close aria-label="Cerrar">'+ic("x")+'</button></div>'+
    '<div class="hvdc"><div class="hvw"><button type="button" class="hvwb" data-hvdw="-1" aria-label="Menos peso">−</button><div><b>'+kgs(c.w)+'</b><span>'+u+' en total</span></div><button type="button" class="hvwb" data-hvdw="1" aria-label="Más peso">+</button></div>'+
    hvBarSVG(R.s,u)+'<div class="hvside"><span class="hvsk">'+cmI("disco")+'De cada lado</span><div class="hvpps">'+pills+'</div><em>+ barra de '+kgs(bar)+' '+u+'</em></div>'+
    (R.r>0?'<p class="cmnote">'+cmI("toca")+'<span>Sobran <b>'+kgs(R.r)+' '+u+'</b>: no salen con discos. Usa el peso más cercano que sí se pueda armar.</span></p>':'')+'</div>';}
function hvDcOpen(e,id){var a=document.querySelector('#exlist .ex[data-x="'+id+'"]'),uk=!!(a&&a.dataset.kg),bar=hvBar(e,id),w=0;
  if(a){a.querySelectorAll('.set input[data-f="0"]').forEach(function(x){var v=parseFloat(String(x.value||x.placeholder).replace(",","."));if(v>w)w=v;});}
  var bo=a&&a.dataset.nb?+a.dataset.nb:0;if(bo&&w)w+=uk?barKgOf(bo):bo;
  var bu=uk?barKgOf(bar):bar;if(!(w>=bu))w=bu;
  HV.dc={id:id,n:e.n,u:uk?"kg":"lb",bar:bar,w:w};lbFrom=document.activeElement;$("lbbox").innerHTML=hvDcHTML();$("lb").hidden=false;$("lbbox").querySelector("[data-close]").focus();}

/* ===== 5. nota fija ===== */
function hvNota(id){var C=sget("cfg")||{};return C.exn&&typeof C.exn[id]==="string"?C.exn[id]:"";}
var HV_NTS=["Asiento en el 4","Agarre ancho","Agarre cerrado","Banco a 30°","Codos pegados","Baja lento","Pies al ancho de hombros"];
function hvNtOpen(e,id){var v=hvNota(id);lbFrom=document.activeElement;HV.nt={id:id};
  $("lbbox").innerHTML='<div class="h"><h3 id="lbt">Nota · '+esc(fzCorto(e.n))+'</h3><button class="x" type="button" data-close aria-label="Cerrar">'+ic("x")+'</button></div>'+
    '<form class="hvnt" id="hvntf"><div class="hvntp">'+cmI("pin")+'<input type="text" id="hvnti" maxlength="80" value="'+esc(v)+'" placeholder="Escribe tu nota" aria-label="Nota del ejercicio" autocomplete="off"></div>'+
    '<div class="hvnts" role="group" aria-label="Ideas de nota">'+HV_NTS.map(function(s){return '<button type="button" class="chip" data-hvnts="'+esc(s)+'">'+esc(s)+'</button>';}).join("")+'</div>'+
    '<p class="small muted">Te sale arriba del ejercicio cada vez que lo haces.</p>'+
    '<div class="gbtns"><button type="submit" class="btn pri">Guardar</button>'+(v?'<button type="button" class="btn ghost" data-hvntdel>Quitar nota</button>':'')+'</div></form>';
  $("lb").hidden=false;var i=$("hvnti");if(i)i.focus();}
function hvNtSave(t){var id=HV.nt&&HV.nt.id;if(!id)return;var C=JSON.parse(JSON.stringify(sget("cfg")||{})),L=C.exn||{};
  t=String(t||"").replace(/[\u0000-\u001f<>`"\\]/g," ").replace(/\s+/g," ").trim().slice(0,80);
  if(t)L[id]=t;else delete L[id];var s=hvSanExn(L);if(s)C.exn=s;else delete C.exn;sput("cfg",C);closeLB();renderEntreno();toast(t?"Nota guardada":"Nota quitada");}

/* ===== 3. calentar (y piezas de la tarjeta del ejercicio) ===== */
function hvExTop(e,id,i,g,ro,sug,last,uk,bo){var h="",n=hvNota(id);
  if(n)h+='<p class="hvpin">'+cmI("pin")+'<span>'+esc(n)+'</span></p>';
  if(ro||esAs(e))return h;
  var first=-1;g.ex.some(function(x,j){var L=lastFor(exId(x));if(L&&L.s&&L.s.some(function(s){return +s[0]>0;})){first=j;return true;}return false;});
  if(i!==first)return h;
  var top=sug&&sug.w?sug.w:(last&&last.s?Math.max.apply(null,last.s.map(function(s){return +s[0]||0;})):0),W=hvCalienta(top,hvBar(e,id));if(!W.length)return h;
  var k=iso(woDate())+"|"+id,M=HV.cw[k]||[],dn=W.filter(function(x,j){return M[j];}).length,all=dn>=W.length;
  return h+'<div class="hvcw'+(all?' done':'')+'"><div class="hvcwh">'+cmI("calentar")+'<b>'+(all?'Ya calentaste':'Calienta antes')+'</b><span class="hvcwd">'+W.map(function(x,j){return '<i class="'+(M[j]?'on':'')+'"></i>';}).join("")+'</span></div>'+
    '<p class="small muted hvcwok">Ahora sí, a tus series de trabajo.</p>'+(W.map(function(x,j){var pc=Math.round(x[0]/top*100);
    return '<button type="button" class="hvcws'+(M[j]?' ok':'')+'" data-hvcw="'+j+'" aria-pressed="'+!!M[j]+'"><span class="hvcwp" aria-hidden="true"><b style="height:'+pc+'%"></b></span><span class="hvcwt"><b>'+wTx(x[0],uk,false,bo)+' <small>× '+x[1]+'</small></b><small>'+(j?'Un poco más pesado':'Muy ligero')+'</small></span><i>'+ic("check")+'</i></button>';}).join(""))+'</div>';}
function hvExLnks(e,id,ro){if(ro)return "";var n=hvNota(id);
  return (isBar(e)?'<button type="button" class="lnk hl" data-hvdc="'+esc(id)+'">'+cmI("disco")+'Discos</button>':'')+
    '<button type="button" class="lnk hl" data-hvnt="'+esc(id)+'">'+cmI("pin")+(n?'Cambiar nota':'Nota')+'</button>';}
function hvExOf(id){var g=WG()[wsel];if(!g)return null;var r=null;g.ex.some(function(x){if(exId(x)===id){r=x;return true;}return false;});return r;}
$("exlist").addEventListener("click",function(e){
  var b=e.target.closest("[data-hvdc]");if(b){var x=hvExOf(b.dataset.hvdc);if(x)hvDcOpen(x,b.dataset.hvdc);return;}
  b=e.target.closest("[data-hvnt]");if(b){var y=hvExOf(b.dataset.hvnt);if(y)hvNtOpen(y,b.dataset.hvnt);return;}
  b=e.target.closest("[data-hvcw]");if(b){var a=b.closest(".ex"),k=iso(woDate())+"|"+a.dataset.x,M=HV.cw[k]||[],j=+b.dataset.hvcw;M[j]=M[j]?0:1;HV.cw[k]=M;
    b.classList.toggle("ok",!!M[j]);b.setAttribute("aria-pressed",!!M[j]);
    var box=b.closest(".hvcw"),Bs=box.querySelectorAll("[data-hvcw]"),dn=0;Bs.forEach(function(x,q){var on=!!M[q];if(on)dn++;var dot=box.querySelectorAll(".hvcwd i")[q];if(dot)dot.classList.toggle("on",on);});
    var all=dn>=Bs.length;box.classList.toggle("done",all);var hb=box.querySelector(".hvcwh b");if(hb)hb.textContent=all?"Ya calentaste":"Calienta antes";if(M[j]){if(typeof sfx==="function")sfx("serie");if(typeof fx==="function")fx(b,"fxok",700);}}
});
$("lbbox").addEventListener("click",function(e){
  var b=e.target.closest("[data-hvdw]");if(b&&HV.dc){var st=HV.dc.u==="kg"?2.5:5,mn=HV.dc.u==="kg"?barKgOf(HV.dc.bar):HV.dc.bar;HV.dc.w=Math.max(mn,Math.min(HV.dc.u==="kg"?400:900,Math.round((HV.dc.w+(+b.dataset.hvdw)*st)/st)*st));
    $("lbbox").innerHTML=hvDcHTML();var nb=$("lbbox").querySelector('[data-hvdw="'+b.dataset.hvdw+'"]');if(nb)nb.focus();return;}
  if(e.target.closest("[data-hvntdel]")){hvNtSave("");return;}
  b=e.target.closest("[data-hvnts]");if(b){var ii=$("hvnti");if(ii){ii.value=b.dataset.hvnts;ii.focus();}return;}
  if(e.target.closest("[data-hvys]")){hvShareYear();return;}
});
$("lbbox").addEventListener("submit",function(e){if(e.target.id!=="hvntf")return;e.preventDefault();hvNtSave($("hvnti").value);});

/* ===== 10. aviso de serie vacía (lo llama el clic de la palomita en app.js) ===== */
function hvVacia(o,row){if(!o||!o.row||!o.row[2])return;if(+o.row[1]>0)return;
  var inp=row&&row.querySelectorAll("input")[1];if(inp&&typeof fx==="function")fx(inp,"hvwarn",1600);
  setTimeout(function(){toast("¿Te faltó anotar las reps de la serie "+(o.j+1)+"? Escribe cuántas hiciste");},0);}

/* ===== 4. tu mes / tu año ===== */
function hvPeriodo(){var y=TODAY.getFullYear(),m=TODAY.getMonth(),d=TODAY.getDate();
  if(m===11)return {a:new Date(y,0,1),b:new Date(y,11,31),t:"Tu "+y,k:"y"+y,y:1};
  if(m===0)return {a:new Date(y-1,0,1),b:new Date(y-1,11,31),t:"Tu "+(y-1),k:"y"+(y-1),y:1};
  if(d<=10){var a=new Date(y,m-1,1);return {a:a,b:new Date(y,m,0),t:"Tu "+MESL[a.getMonth()].toLowerCase(),k:"m"+iso(a),y:0};}
  return null;}
function hvStats(P){var D=collectDays(),a=iso(P.a),b=iso(ddiff(P.b,TODAY)>0?TODAY:P.b),o={ent:0,ser:0,vol:0,min:0,pr:0,ver:0,rach:0,mus:null,fav:null,mes:null,prs:[]},cnt={},mesC={},G=[];
  MUSG.forEach(function(){G.push(0);});
  Object.keys(D).sort().forEach(function(dt){if(dt<a||dt>b)return;var dd=D[dt],n=0,map=null,wd=fromIso(dt);
    Object.keys(dd.s||{}).forEach(function(id){var R=(dd.s[id]||[]).filter(rowDone);if(!R.length)return;n+=R.length;cnt[id]=(cnt[id]||0)+1;
      R.forEach(function(r){var x=asSet(id,r);o.vol+=asCarga(id,x)*x[1];});
      if(!map)map=musIdMap(GDat(wd),{});var ex=map[id],m=ex&&musOf(ex);if(m)MUSG.forEach(function(g,j){G[j]+=R.length*musW(m,g[1]);});});
    if(n){o.ent++;o.ser+=n;var mk=dt.slice(0,7);mesC[mk]=(mesC[mk]||0)+1;}
    if(dd.ss&&dd.se&&dd.se>dd.ss&&dd.se-dd.ss<6*3600000)o.min+=(dd.se-dd.ss)/60000;});
  var nm={};allEx().forEach(function(x){nm[x.id]=x.n;});
  Object.keys(cnt).forEach(function(id){var H=exHistory(id,D,"u"),mx=0,seen=0;H.forEach(function(h){if(h.d>=a&&h.d<=b&&seen&&h.e1>mx+0.01){o.pr++;o.prs.push([h.d,nm[id]||id,h.top]);}if(h.e1>mx)mx=h.e1;seen++;});
    if(!o.fav||cnt[id]>cnt[o.fav])o.fav=id;});
  if(o.fav)o.favN=nm[o.fav]||"";o.favC=o.fav?cnt[o.fav]:0;
  var gi=-1;G.forEach(function(v,j){if(v>0&&(gi<0||v>G[gi]))gi=j;});if(gi>=0)o.mus=[HV_GN[gi],Math.round(G[gi])];
  Object.keys(mesC).forEach(function(k){if(!o.mes||mesC[k]>mesC[o.mes])o.mes=k;});o.mesC=o.mes?mesC[o.mes]:0;
  var run=0;for(var d=day0(P.a);ddiff(d,P.b)<=0&&ddiff(d,TODAY)<=0;d=addD(d,1)){if(ddiff(d,START)<0)continue;var st=dayStat(d);if(st.pz)continue;if(st.both){o.ver++;run++;if(run>o.rach)o.rach=run;}else if(!st.isT)run=0;}
  o.min=Math.round(o.min);o.vol=Math.round(o.vol);return o;}
function hvYrHTML(){var P=hvPeriodo();if(!P)return "";var s=hvStats(P);if(!s.ent)return "";HV.yr={P:P,s:s};
  return '<button type="button" class="hvyr" data-hvyr="1"><span class="hvyrt">'+cmI("fuego")+'<b>'+esc(P.t)+'</b><em>Ver ›</em></span>'+
    '<span class="hvyrs"><span><b>'+s.ent+'</b>entrenos</span><span><b>'+fmt.format(s.ser)+'</b>series</span><span><b>'+s.pr+'</b>récords</span></span><span class="hvyrc">Tu '+(P.y?'año':'mes')+' en historias, como Instagram</span></button>';}
function hvRenderYr(){var el=$("pgyr");if(el)el.innerHTML=hvYrHTML();}
function hvSlides(){var P=HV.yr.P,s=HV.yr.s,L=[],per=P.y?"este año":"este mes";
  L.push({c:"a",i:"fuego",k:esc(P.t),b:s.ent,u:s.ent===1?"entreno":"entrenos",t:"Fuiste al gym "+s.ent+(s.ent===1?" vez ":" veces ")+per+"."});
  L.push({c:"b",i:"pesa",k:"Series",b:fmt.format(s.ser),u:"series",t:"Y moviste "+fmt.format(s.vol)+" lb en total."+(s.min?" Son "+fmt.format(Math.round(s.min/60))+" horas entrenando.":"")});
  if(s.pr)L.push({c:"c",i:"trofeo",k:"Récords",b:s.pr,u:s.pr===1?"récord nuevo":"récords nuevos",t:s.prs.slice(-1).map(function(x){return "El último: "+fzCorto(x[1]).toLowerCase()+", "+kgs(x[2][0])+" lb × "+x[2][1]+".";})[0]});
  if(s.mus)L.push({c:"d",i:"cuerpo",k:"Tu músculo",b:esc(s.mus[0]),u:"",t:"Es el que más trabajaste: "+s.mus[1]+" series."});
  if(s.fav)L.push({c:"e",i:"listo",k:"Tu favorito",b:esc(fzCorto(s.favN)),u:"",t:"Lo hiciste "+s.favC+(s.favC===1?" vez.":" veces."),sm:1});
  if(s.rach)L.push({c:"f",i:"fuego",k:"Mejor racha",b:s.rach,u:s.rach===1?"día verde":"días verdes seguidos",t:"Tuviste "+s.ver+" días en verde, con gym y dieta."});
  if(P.y&&s.mes)L.push({c:"a",i:"calendario",k:"Tu mejor mes",b:esc(MESL[+s.mes.slice(5,7)-1]),u:"",t:"Entrenaste "+s.mesC+" días ese mes."});
  L.push({c:"g",i:"compartir",k:"¡Bien hecho!",b:esc(P.t),u:"",t:"Comparte tu resumen o sigue así.",end:1});
  return L;}
function hvStOpen(){if(!HV.yr)return;HV.ix=0;var o=$("hvst");if(!o){o=document.createElement("div");o.id="hvst";o.className="hvst";o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");o.setAttribute("aria-label",HV.yr.P.t);document.body.appendChild(o);
    o.addEventListener("click",function(e){if(e.target.closest("[data-hvstx]")){hvStClose();return;}if(e.target.closest("[data-hvys]")){hvShareYear();return;}
      var r=o.getBoundingClientRect(),x=e.clientX-r.left;hvStGo(x<r.width*0.3?-1:1);});
    document.addEventListener("keydown",function(e){if(!$("hvst")||$("hvst").hidden)return;if(e.key==="Escape")hvStClose();else if(e.key==="ArrowRight")hvStGo(1);else if(e.key==="ArrowLeft")hvStGo(-1);});}
  HV.from=document.activeElement;o.hidden=false;document.documentElement.classList.add("hvsto");hvStPaint();}
function hvStGo(st){var L=hvSlides(),i=HV.ix+st;if(i<0)i=0;if(i>=L.length){hvStClose();return;}HV.ix=i;hvStPaint();}
function hvStClose(){var o=$("hvst");if(o)o.hidden=true;clearTimeout(HV.tm);document.documentElement.classList.remove("hvsto");if(HV.from&&HV.from.focus)HV.from.focus();}
function hvStPaint(){var o=$("hvst"),L=hvSlides(),s=L[HV.ix];clearTimeout(HV.tm);
  o.innerHTML='<div class="hvsb">'+L.map(function(x,i){return '<i class="'+(i<HV.ix?'on':i===HV.ix?'cur':'')+'"></i>';}).join("")+'</div>'+
    '<button type="button" class="hvstx" data-hvstx aria-label="Cerrar">'+ic("x")+'</button>'+
    '<div class="hvsl c'+s.c+'"><i class="hvo1" aria-hidden="true"></i><i class="hvo2" aria-hidden="true"></i><span class="hvsli">'+cmI(s.i)+'</span><span class="hvslk">'+s.k+'</span><b class="hvslb'+(s.sm?' sm':'')+'">'+s.b+'</b>'+(s.u?'<span class="hvslu">'+esc(s.u)+'</span>':'')+'<p>'+esc(s.t||"")+'</p>'+
    (s.end?'<button type="button" class="btn pri" data-hvys>'+cmI("compartir")+'Compartir imagen</button><button type="button" class="btn ghost hvslx" data-hvstx>Cerrar</button>':'<span class="hvslh">Toca para seguir ›</span>')+'</div>';
  var f=o.querySelector(".hvstx");if(f)f.focus({preventScroll:true});
  if(!s.end)HV.tm=setTimeout(function(){if(!o.hidden)hvStGo(1);},6000);}
$("pgyr").addEventListener("click",function(e){if(e.target.closest("[data-hvyr]"))hvStOpen();});

/* ===== 8. compartir como imagen ===== */
function hvCanvas(t,sub,big,rows,foot){t=LT(t);sub=LT(sub);foot=LT(foot||"Hecho con Plan de Volumen");
  var c=document.createElement("canvas");c.width=1080;c.height=1350;var g=c.getContext("2d");if(!g)return null;
  var gr=g.createLinearGradient(0,0,1080,1350);gr.addColorStop(0,"#1B2C57");gr.addColorStop(.55,"#121A2E");gr.addColorStop(1,"#0E1113");g.fillStyle=gr;g.fillRect(0,0,1080,1350);
  g.fillStyle="rgba(107,147,255,.16)";g.beginPath();g.arc(980,120,260,0,7);g.fill();g.fillStyle="rgba(255,138,61,.10)";g.beginPath();g.arc(60,1280,220,0,7);g.fill();
  g.fillStyle="#6B93FF";hvRR(g,80,90,64,64,18);g.fill();g.fillStyle="#fff";g.font="900 40px 'Arial Narrow',Impact,system-ui,sans-serif";g.textAlign="center";g.fillText("PV",112,137);g.textAlign="left";
  g.fillStyle="#B8C0C7";g.font="700 34px system-ui,-apple-system,sans-serif";g.fillText(sub,168,135);
  g.fillStyle="#FFFFFF";g.font="900 112px 'Arial Narrow',Impact,system-ui,sans-serif";hvWrap(g,t.toUpperCase(),80,300,920,110,2);
  var y=470;big.forEach(function(b,i){var bx=80+(i%2)*470,by=y+Math.floor(i/2)*232,col=b[2]||"#6B93FF";g.fillStyle="rgba(255,255,255,.07)";hvRR(g,bx,by,440,206,32);g.fill();
    g.fillStyle=col;hvRR(g,bx,by,440,12,6);g.fill();g.beginPath();g.arc(bx+60,by+76,22,0,7);g.fill();
    g.fillStyle="#FFFFFF";g.font="900 92px 'Arial Narrow',Impact,system-ui,sans-serif";g.fillText(LT(String(b[0])),bx+34,by+170);
    g.fillStyle="#B8C0C7";g.font="700 32px system-ui,-apple-system,sans-serif";g.fillText(LT(b[1]),bx+98,by+88);});
  y=y+Math.ceil(big.length/2)*232+40;
  rows.slice(0,5).forEach(function(r,i){g.fillStyle="rgba(255,255,255,"+(i%2?".03":".07")+")";hvRR(g,80,y-46,920,70,20);g.fill();
    g.fillStyle="#3DDC97";g.beginPath();g.arc(116,y-11,9,0,7);g.fill();
    g.font="700 34px system-ui,-apple-system,sans-serif";g.fillStyle="#ECEFF1";g.fillText(hvCut(g,LT(r[0]),560),144,y);g.fillStyle="#9DB8FF";g.textAlign="right";g.fillText(LT(r[1]),976,y);g.textAlign="left";y+=80;});
  g.fillStyle="#8C969E";g.font="700 30px system-ui,-apple-system,sans-serif";g.fillText(foot,80,1290);return c;}
function hvRR(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function hvCut(g,t,w){t=String(t);if(g.measureText(t).width<=w)return t;while(t.length>1&&g.measureText(t+"…").width>w)t=t.slice(0,-1);return t+"…";}
function hvWrap(g,t,x,y,w,lh,max){var W=String(t).split(" "),line="",n=0;for(var i=0;i<W.length;i++){var tst=line?line+" "+W[i]:W[i];if(g.measureText(tst).width>w&&line){g.fillText(line,x,y);y+=lh;line=W[i];if(++n>=max-1){line=hvCut(g,W.slice(i).join(" "),w);break;}}else line=tst;}g.fillText(line,x,y);}
function hvSend(c,nm){if(!c){toast("Este navegador no puede armar la imagen");return;}
  var fin=function(b){if(!b){toast("No se pudo armar la imagen");return;}var f=null;try{f=new File([b],nm,{type:"image/png"});}catch(e){}
    if(f&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(function(){});return;}
    var u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download=nm;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},4000);toast("Imagen guardada en tus descargas");};
  if(c.toBlob)c.toBlob(fin,"image/png");else toast("Este navegador no puede armar la imagen");}
function hvShareWo(){var wd=woDate(),k=wsel,g=GDat(wd)[k]||WG()[k],dd=dayDoc(wd);if(!g)return;
  var ns=0,vol=0,rows=[],B=getDoc("best",{}),pr=0,td=iso(wd);
  g.ex.forEach(function(e){var id=exId(e),R=(dd.s[id]||[]).filter(rowDone);if(!R.length)return;ns+=R.length;var top=null;
    R=R.map(function(r){return asSet(id,r);});R.forEach(function(x){vol+=asCarga(id,x)*x[1];});asCon(R).forEach(function(x){var w=x[0],rp=x[1];if(rp>0&&(!top||w>top[0]||(w===top[0]&&rp>top[1])))top=[w,rp];});
    if(B[id]&&B[id].d===td)pr++;if(top)rows.push([fzCorto(e.n),top[0]?kgs(top[0])+" lb × "+top[1]:top[1]+" reps"]);});
  var s=sess(wd),min=s.ms>0&&s.ms<6*3600000?Math.round(s.ms/60000):0;
  var big=[[ns,"series","#6B93FF"],[min?min+" min":"—","entrenando","#3DDC97"],[fmt.format(Math.round(vol)),"lb movidas","#F5A524"],[pr,pr===1?"récord":"récords","#E5B52C"]];
  hvSend(hvCanvas(g.t||"Entreno",DAYS[wd.getDay()].n+" "+wd.getDate()+" de "+MES[wd.getMonth()],big,rows),"entreno-"+td+".png");}
function hvShareYear(){if(!HV.yr)return;var P=HV.yr.P,s=HV.yr.s;
  var big=[[s.ent,"entrenos","#6B93FF"],[fmt.format(s.ser),"series","#3DDC97"],[s.pr,"récords","#E5B52C"],[s.rach,"mejor racha","#F5A524"]],rows=[];
  if(s.mus)rows.push(["Tu músculo",s.mus[0]]);if(s.fav)rows.push(["Tu favorito",fzCorto(s.favN)]);if(s.vol)rows.push(["Peso movido",fmt.format(s.vol)+" lb"]);
  hvSend(hvCanvas(P.t,P.y?"Mi año en el gym":"Mi mes en el gym",big,rows),"resumen-"+P.k+".png");}
function hvShareCard(wd){if(!sameDay(wd,woDate()))return "";
  return '<button type="button" class="hvshr" data-hvsw="1">'+cmI("compartir")+'<span><b>Compartir como imagen</b><small>Para Instagram o WhatsApp</small></span></button>';}
$("wofoot").addEventListener("click",function(e){if(e.target.closest("[data-hvsw]"))hvShareWo();});

/* ===== 6. antes y después ===== */
function hvCmpHTML(){var L=typeof FT!=="undefined"&&FT.ok?Object.keys(FT.has).filter(function(d){return /^\d{4}-\d\d-\d\d$/.test(d);}).sort():[];
  var h='<div class="fzh">'+cmI("camara")+'<h3>Antes y después</h3><span>'+(L.length?L.length+(L.length===1?' foto':' fotos'):'')+'</span></div>';
  if(L.length<2)return h+'<p class="cmnote">'+cmI("camara")+'<span>Al terminar cada entreno, tómate la foto del día de cuerpo completo, en el mismo lugar. Con 2 fotos aquí las comparas.</span></p>';
  var C=HV.cmp;if(L.indexOf(C.a)<0)C.a=L[0];if(L.indexOf(C.b)<0)C.b=L[L.length-1];if(C.a>C.b){var t=C.a;C.a=C.b;C.b=t;}
  var ia=L.indexOf(C.a),ib=L.indexOf(C.b),sem=Math.round(ddiff(fromIso(C.b),fromIso(C.a))/7);
  function stp(w,i){return '<div class="hvcst"><button type="button" class="hvcsb" data-hvcs="'+w+'" data-st="-1"'+(i<=0||(w==="b"&&i-1<=ia)?' disabled':'')+' aria-label="Foto anterior">‹</button><span><small>'+(w==="a"?'Antes':'Después')+'</small><b>'+esc(fmtD(L[i]))+'</b></span><button type="button" class="hvcsb" data-hvcs="'+w+'" data-st="1"'+(i>=L.length-1||(w==="a"&&i+1>=ib)?' disabled':'')+' aria-label="Foto siguiente">›</button></div>';}
  setTimeout(function(){ftShow(C.a);ftShow(C.b);},0);
  return h+'<div class="hvcmp" style="--hv:'+C.v+'%"><img data-ftimg="'+C.b+'" alt="Foto del '+esc(fmtD(C.b))+'"'+(FT.url[C.b]?' src="'+FT.url[C.b]+'"':'')+'><div class="hvcma"><img data-ftimg="'+C.a+'" alt="Foto del '+esc(fmtD(C.a))+'"'+(FT.url[C.a]?' src="'+FT.url[C.a]+'"':'')+'></div><i class="hvcml" aria-hidden="true"></i>'+
    '<span class="hvcmt a">Antes</span><span class="hvcmt b">Después</span>'+(sem>0?'<span class="hvcmw">'+sem+(sem===1?' semana':' semanas')+'</span>':'')+
    '<input type="range" class="hvcmr" min="0" max="100" value="'+C.v+'" data-hvcmr aria-label="Desliza para comparar las dos fotos"></div>'+
    '<div class="hvcms">'+stp("a",ia)+stp("b",ib)+'</div>';}
function hvRenderCmp(){var el=$("pgcmp");if(el)el.innerHTML=hvCmpHTML();}
$("pgcmp").addEventListener("input",function(e){if(!e.target.matches("[data-hvcmr]"))return;HV.cmp.v=+e.target.value;var b=$("pgcmp").querySelector(".hvcmp");if(b)b.style.setProperty("--hv",HV.cmp.v+"%");});
$("pgcmp").addEventListener("click",function(e){var b=e.target.closest("[data-hvcs]");if(!b||b.disabled)return;var L=Object.keys(FT.has).filter(function(d){return /^\d{4}-\d\d-\d\d$/.test(d);}).sort(),w=b.dataset.hvcs,i=L.indexOf(HV.cmp[w])+(+b.dataset.st);if(i>=0&&i<L.length){HV.cmp[w]=L[i];hvRenderCmp();var nb=$("pgcmp").querySelector('[data-hvcs="'+w+'"][data-st="'+b.dataset.st+'"]');if(nb&&!nb.disabled)nb.focus();}});
$("pgcmp").addEventListener("change",function(e){if(e.target.matches("[data-hvcma]"))HV.cmp.a=e.target.value;else if(e.target.matches("[data-hvcmb]"))HV.cmp.b=e.target.value;else return;hvRenderCmp();});

/* ===== 7. ranking de amigos ===== */
function hvRkLoad(){var R=HV.rk;if(R.busy||Date.now()-R.t<600000||typeof amgOn!=="function"||!amgOn()||!amgYoLocal())return;R.busy=true;
  var all=[],pg=function(antes,n){return amgRpc("amg_muro",{p_antes:antes,p_n:20}).then(function(r){var L=(Array.isArray(r)?r:[]).map(amgSanP).filter(Boolean);all=all.concat(L);
    if(L.length===20&&n<3)return pg(L[L.length-1].t,n+1);});};
  pg(null,1).then(function(){R.p=all;R.t=Date.now();R.err=false;},function(){R.err=true;R.t=Date.now()-540000;}).then(function(){R.busy=false;if(pgSeg==="ej"&&!$("v-progreso").hidden)renderExStats();});}
function hvRankHTML(id,H){if(typeof amgOn!=="function"||!amgOn()||!amgYoLocal()||ASX[id]===1)return "";hvRkLoad();
  var by={},yo=amgYoLocal();(HV.rk.p.length?HV.rk.p:(typeof AMG!=="undefined"&&AMG.posts)||[]).forEach(function(p){if(p.mio)return;(p.d.ex||[]).forEach(function(e){if(e.id!==id)return;
    (e.s||[]).forEach(function(x){if(x[0]==null||!(x[0]>0)||!(x[1]>0))return;var v=e1rm(x[0],x[1]),q=by[p.alias];if(!q||v>q.v)by[p.alias]={v:v,s:x,n:p.nombre,c:p.color};});});});
  var me=null;H.forEach(function(h){h.sets.forEach(function(x){if(x[0]>0&&x[1]>0){var v=e1rm(x[0],x[1]);if(!me||v>me.v)me={v:v,s:x,n:"Tú",c:yo.color|0,yo:1};}});});
  var L=Object.keys(by).map(function(k){var q=by[k];q.a=k;return q;});
  var h='<div class="fzsec">'+cmI("trofeo")+'<b>Tú y tus amigos</b></div>';
  if(!L.length)return h+'<p class="cmnote">'+cmI("trofeo")+'<span>'+(HV.rk.busy?'Buscando lo que publicaron tus amigos…':'Ninguno de tus amigos ha publicado este ejercicio con pesos todavía.')+'</span></p>';
  if(me)L.push(me);L.sort(function(a,b){return b.v-a.v;});
  function av(q){var t=String(q.yo?(yo.nombre||"T"):(q.n||"?")).trim().charAt(0).toUpperCase();var u=avUrl(q.yo?yo.alias:q.a);return '<span class="hvav" style="background:'+AMG_COL[Math.max(0,Math.min(7,q.c|0))]+'">'+(u?'<img src="'+u+'" alt="">':esc(t))+'</span>';}
  var pod=[1,0,2].filter(function(i){return L[i];}).map(function(i){var q=L[i];return '<div class="hvpod p'+i+(q.yo?' yo':'')+'">'+av(q)+'<b>'+esc(q.yo?'Tú':q.n)+'</b><em>'+kgs(q.s[0])+' × '+q.s[1]+'</em><span class="hvpb">'+(i+1)+'</span></div>';}).join("");
  var rest=L.slice(3,6),mi=L.indexOf(me);if(mi>=6)rest.push(me);
  return h+'<div class="hvpods">'+pod+'</div>'+(rest.length?'<ol class="hvrk">'+rest.map(function(q){var i=L.indexOf(q);return '<li class="'+(q.yo?'yo':'')+'"><span class="hvmd">'+(i+1)+'</span>'+av(q)+'<b>'+esc(q.yo?'Tú':q.n)+'</b><em>'+kgs(q.s[0])+' lb × '+q.s[1]+'</em></li>';}).join("")+'</ol>':'')+
    more("hvrk","¿Cómo se ordena?",'<p class="small muted">Con la mejor serie de cada quien en lo que publicó en Amigos con pesos (últimos 90 días), por fuerza estimada: así 100 lb × 10 le gana a 105 lb × 3. Los pesos están en lb.</p>');}
/* ===== 9. nivel de fuerza ===== */
function hvSexo(){var r=PF&&PF.BV&&PF.BV.r;if(r&&(r.sexo==="h"||r.sexo==="m"))return r.sexo;try{var v=localStorage.getItem("pvm:hvsx");if(v==="h"||v==="m")return v;}catch(e){}return null;}
function hvNivelHTML(cur,H){var lf=cur?hvLift(cur.n):null;if(!lf||!H||!H.length)return "";
  var e1=0;H.forEach(function(h){if(h.e1>e1)e1=h.e1;});var bwk=lastWeight(),sx=hvSexo();
  var h='<div class="fzsec">'+cmI("nivel")+'<b>Tu nivel</b></div>';
  if(!sx)return h+'<div class="hvsx"><p class="small muted">Para comparar tu '+HV_NV[lf].n+' con otras personas, ¿comparo como hombre o mujer?</p><div class="gbtns"><button type="button" class="btn ghost sm" data-hvsx="h">Hombre</button><button type="button" class="btn ghost sm" data-hvsx="m">Mujer</button></div></div>';
  if(!bwk)return h+'<p class="cmnote">'+cmI("bascula")+'<span>Pésate en Resumen y aquí verás tu nivel.</span></p>';
  var N=hvNivel(lf,e1,bwk,sx);if(!N)return "";
  var stairs=HV_NVL.map(function(x,i){return '<div class="hvst'+i+(i<=N.i?' on':'')+(i===N.i?' cur':'')+'"><span class="hvstp" style="height:'+(28+i*18)+'px">'+(i===N.i?cmI("cuerpo"):'')+'</span><small>'+x+'</small></div>';}).join("");
  return h+'<div class="hvnv"><div class="hvnvh"><b>'+HV_NVL[N.i]+'</b><span>levantas <b>'+fmt1.format(N.r)+'×</b> tu peso</span></div><div class="hvstairs" role="img" aria-label="Nivel: '+HV_NVL[N.i]+'">'+stairs+'</div>'+
    (N.next?'<p class="hvnext">'+cmI("sube")+'<span>Para <b>'+HV_NVL[N.i+1].toLowerCase()+'</b>: ≈ <b>'+kgs(N.next)+' lb</b> una vez</span></p>':'<p class="hvnext">'+cmI("trofeo")+'<span>Estás en lo más alto.</span></p>')+'</div>'+
    more("hvnv","¿Cómo se calcula?",'<p class="small muted">Tu fuerza estimada (el peso que podrías levantar una vez, Epley) entre tu último peso. Los escalones son aproximados, de tablas públicas de Strength Level, como las que usa Hevy. <button type="button" class="lnk" data-hvsx="0">Cambiar hombre o mujer</button></p>');}
$("pgex").addEventListener("click",function(e){var b=e.target.closest("[data-hvsx]");if(!b)return;try{if(b.dataset.hvsx==="0")localStorage.removeItem("pvm:hvsx");else localStorage.setItem("pvm:hvsx",b.dataset.hvsx);}catch(er){}renderExStats();});

window.hvExTop=hvExTop;window.hvExLnks=hvExLnks;window.hvVacia=hvVacia;window.hvShareCard=hvShareCard;window.hvRankHTML=hvRankHTML;window.hvNivelHTML=hvNivelHTML;
window.hvRender=function(){hvRenderMap();hvRenderYr();hvRenderCmp();};
})();}
