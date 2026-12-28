/* ===== hacer o generar (28 dic 2026, pedido de Marcos: "ya entraste, nada está configurado y el usuario puede hacer su rutina manualmente al
   igual que su dieta, o puede tocar un botón que diga generar"). Solo perfiles de la bienvenida (PF.BV); para Marcos no aparece nada.
   Dos bloques iguales, uno de rutina y uno de dieta, cada uno con «Hacerla yo» (data-armar / data-armard) y «Generarla» (data-crg → bvGen):
   - Hoy: los dos cuando no hay nada (html.vac esconde lo que todavía no aplica); si ya hay una, solo el que falta, con «Ahora no».
   - Entreno y Comida vacíos: su bloque. Con plan: «Generar otra» junto a Editar.
   A mano no se pregunta nada, solo un aviso corto (CRAV). Las preguntas de salud, alergias y SCOFF van en Generar (bienvenida.js). ===== */
var CRAV={rut:"Si tienes una enfermedad, una lesión o estás embarazada, pregúntale antes a tu médico.",die:"Si tienes una enfermedad, estás embarazada o lactando, pregúntale antes a tu médico o nutriólogo."};
/* ¿falta la rutina? (con deportes y sin gym no falta; en pausa por salud tampoco se ofrece) */
function crRut(){return !!(PF.BV&&!bvPendOn()&&!PF.RUT&&PF.BV.parq!==1&&!(NOGYM&&Object.keys(depPlan()).length));}
function crDie(){var D=PF.DIETA;return !!(PF.BV&&!bvPendOn()&&PF.BV.salud!==1&&D&&!D.porSalud&&!(D.menus&&D.menus.length));}
/* dieta a medias, guardada como borrador: qué le falta */
function crBorr(){var r=PF.BV&&PF.BV.r,M=r&&typeof r==="object"&&r.dieM&&crDie()?ardSan(r.dieM):null;return M&&(Object.keys(M.A).length||Object.keys(M.B).length)?M:null;}
function crBloque(k,no){var r=k==="rut",b=r?null:crBorr(),t=r?"Tu rutina":"Tu dieta";
  return '<section class="crb cr-'+k+'"><div class="crh"><span class="cri">'+bvIc(r?"gym":"food")+'</span><div><h2>'+t+'</h2><p>'+(b?esc(ardFalta(b)||"Ya casi: revísala y guárdala."):r?'Tus días, tus ejercicios y tus series.':'Qué comes en el desayuno, la comida y la cena.')+'</p></div></div>'+
    '<div class="crt"><button type="button" class="crx" '+(r?'data-armar="gym"':'data-armard="1"')+'><i aria-hidden="true">✍️</i><b>'+(b?'Seguir la mía':'Hacerla yo')+'</b><small>'+(r?'Tú eliges cada ejercicio':'Tú eliges cada platillo')+'</small></button>'+
    '<button type="button" class="crx pri" data-crg="'+k+'"><i aria-hidden="true">✨</i><b>'+(r?'Generar rutina':'Generar dieta')+'</b><small>Contestas unas preguntas</small></button></div>'+
    (no?'<button type="button" class="lnk crno" data-crno="'+k+'">Ahora no</button>':'')+'</section>';}
function crNo(k){try{return localStorage.getItem("pvmui:cr-"+k)==="1";}catch(e){return false;}}
/* Hoy */
function crIntroHTML(){var r=crRut(),d=crDie();
  if(r&&d)return '<h2 class="crq">¿Por dónde empiezas?</h2>'+crBloque("rut")+crBloque("die");
  return r&&!crNo("rut")?crBloque("rut",1):d&&!crNo("die")?crBloque("die",1):"";}
function crVac(){document.documentElement.classList.toggle("vac",crRut()&&crDie());}
/* Entreno */
function crEntHTML(){return '<div class="card crc">'+crBloque("rut")+'</div><button type="button" class="lnk crdep" data-dep="abrir">Hago otro deporte</button>';}
/* junto a Editar */
function crOtra(k){return PF.BV&&!bvPendOn()&&(k==="rut"?PF.BV.parq!==1:PF.BV.salud!==1)?'<button type="button" class="lnk crotra" data-crg="'+k+'">'+(k==="rut"?'Generar otra rutina':'Generar otra dieta')+'</button>':'';}
/* quien solo hace otros deportes: al guardarlos, Entreno enseña sus deportes (ng 1); si los quita, vuelve al inicio (ng 0) */
function crDepNg(){var B=PF.BV;if(!B||bvPendOn()||PF.RUT)return false;var n=Object.keys(depPlan()).length?1:0;if((B.ng===1?1:0)===n)return false;
  var o=sget("perfil"),p=o&&o.p?JSON.parse(JSON.stringify(o.p)):null;if(!p||!p.BV)return false;p.BV.ng=n;ardAjusta(p);sput("perfil",{p:p});setTimeout(function(){location.reload();},500);return true;}
if(typeof document!=="undefined")document.addEventListener("click",function(e){if(!e.target.closest)return;var b=e.target.closest("[data-crg]");
  if(b){if(ARM)armCierra();if(ARD)ardCierra();bvGen(b.dataset.crg);return;}
  if((b=e.target.closest("[data-crno]"))){try{localStorage.setItem("pvmui:cr-"+b.dataset.crno,"1");}catch(er){}renderIntro();toast(b.dataset.crno==="rut"?"La encuentras en Entreno":"La encuentras en Comida");return;}
  if((b=e.target.closest("[data-crv]")))show(b.dataset.crv);});
