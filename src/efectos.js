/* ===== efectos: animaciones y sonidos sutiles (18 dic 2026, pedido de Marcos) =====
   Sonidos hechos con Web Audio en el momento (sin archivos de audio, sin librerías).
   Nivel por equipo en localStorage "pvm:snd": "0" apagados, sin valor = bajos (por defecto), "2" normales.
   No se sincroniza: el iPhone y la Mac pueden tener nivel distinto. La alarma de fin de descanso (beep) va aparte.
   En el iPhone suenan como sonido "ambiente": se mezclan con tu música sin pausarla y el interruptor de silencio los apaga.
   Animaciones: clases cortas que se quitan solas; todas se apagan con prefers-reduced-motion (regla global de app.css). */
var SNDG=[0,0.35,1];
function sndLvl(){var v=null;try{v=localStorage.getItem("pvm:snd");}catch(e){}return v==="0"?0:v==="2"?2:1;}
function sndSet(l){try{if(l===1)localStorage.removeItem("pvm:snd");else localStorage.setItem("pvm:snd",String(l));}catch(e){}}
/* [frecuencia inicial, final, inicio s, duración s, volumen, forma] */
var SFX={
  serie:[[1046,1046,0,.06,.10,"triangle"]],
  ejercicio:[[784,784,0,.09,.09,"sine"],[1175,1175,.08,.16,.09,"sine"]],
  comida:[[620,940,0,.09,.09,"sine"]],
  agua:[[950,380,0,.14,.10,"sine"]],
  cafe:[[520,470,0,.08,.08,"triangle"]],
  record:[[880,880,0,.10,.08,"sine"],[1319,1319,.09,.22,.08,"sine"]],
  logro:[[1046,1046,0,.5,.07,"sine"],[1319,1319,.09,.5,.07,"sine"],[1568,1568,.18,.75,.07,"sine"]]
};
/* si dos cosas pasan con el mismo toque (serie + ejercicio + récord), suena solo la más importante */
var SFXP={serie:1,cafe:1,agua:1,comida:1,ejercicio:2,record:3,logro:4},sfxQ=null;
function sfx(k){if(!SFX[k]||!sndLvl())return;ensureAudio();if(sfxQ){if(SFXP[k]>SFXP[sfxQ])sfxQ=k;return;}sfxQ=k;setTimeout(function(){var q=sfxQ;sfxQ=null;sfxPlay(q,sndLvl());},0);}
function sfxPlay(k,l){try{if(!AC||!l)return;var t0=AC.currentTime+0.01,m=SNDG[l];
  SFX[k].forEach(function(n){var o=AC.createOscillator(),g=AC.createGain(),t=t0+n[2],d=n[3];o.type=n[5];
    o.frequency.setValueAtTime(n[0],t);if(n[1]!==n[0])o.frequency.exponentialRampToValueAtTime(n[1],t+d);
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(0.0002,n[4]*m),t+0.012);g.gain.exponentialRampToValueAtTime(0.0001,t+d);
    o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+0.02);});}catch(e){}}
/* pone una clase de animación y la quita al terminar (para que se pueda repetir) */
function fx(el,c,ms){if(!el)return;el.classList.remove(c);void el.offsetWidth;el.classList.add(c);clearTimeout(el["_fx"+c]);el["_fx"+c]=setTimeout(function(){el.classList.remove(c);},ms||700);}
/* iOS solo deja sonar después de un toque: el primer toque prepara el audio */
if(typeof document!=="undefined")document.addEventListener("pointerdown",function sfxUnlock(){if(sndLvl())ensureAudio();document.removeEventListener("pointerdown",sfxUnlock,true);},true);
if(typeof module!=="undefined")module.exports={SFX:SFX,SFXP:SFXP,SNDG:SNDG};
