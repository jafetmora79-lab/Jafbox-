import { clave, grabada } from './voces.js';
import { pista } from './musica.js';
// Todo lo que suena: efectos, la voz y la tormenta. Lo usan la TV y el laboratorio (prueba.html).
let audio = null, tormenta = null, hablando = null;
export const opciones = { sonido: true, voz: false };
export const NOTAS = {
  entra: [[392, 0], [587, .09]], listo: [[784, 0]], pregunta: [[330, 0], [415, .1], [494, .2]],
  bien: [[523, 0], [659, .08], [784, .16], [1047, .24]], mal: [[220, 0], [185, .16], [147, .32]],
  tic: [[880, 0]], final: [[392, 0], [523, .13], [659, .26], [784, .39], [1047, .6]],
};
export function suena(n) {
  if (!opciones.sonido || !audio) return;
  for (const [f, t] of NOTAS[n]) {
    const o = audio.createOscillator(), g = audio.createGain(), a = audio.currentTime + t;
    o.type = n === 'mal' ? 'sawtooth' : 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(.16, a + .01); g.gain.exponentialRampToValueAtTime(.001, a + .32);
    o.connect(g).connect(audio.destination); o.start(a); o.stop(a + .35);
  }
}
// Los navegadores solo dejan sonar después de un toque o clic.
export function despiertaAudio() {
  if (navigator.audioSession) navigator.audioSession.type = 'playback'; // iPhone: suena aunque esté en silencio
  audio ??= new AudioContext(); audio.resume(); pidePermiso();
  // Si el juego empezó antes del primer toque, la música o la tormenta arrancan ahora.
  if (juego && (banda.src ? !salida || banda.paused : juego === 'vela' && !tormenta)) fondo(juego);
}

// Ajustes de voz, compartidos entre el laboratorio y el juego por medio del navegador.
export const VOZ_BASE = { nombre: '', condesaTono: .2, condesaRitmo: .78, normalTono: 1, normalRitmo: 1 };
export const ajustesVoz = () => { try { return { ...VOZ_BASE, ...JSON.parse(localStorage.getItem('voz')) }; } catch { return { ...VOZ_BASE }; } };
export const guardaVoz = a => { try { localStorage.setItem('voz', JSON.stringify(a)); } catch { /* modo privado */ } };
export const voces = () => (window.speechSynthesis?.getVoices() ?? []).filter(v => v.lang.startsWith('es'));

// ---------- Grabaciones ----------
// Un solo reproductor: así basta un toque para que el navegador le dé permiso de sonar durante toda la partida.
const boca = new Audio(), cintas = new Map(); let turno = 0, permiso = false;
const SILENCIO = 'data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA==';
function pidePermiso() {
  if (permiso || !boca.paused) return;
  boca.src = SILENCIO; boca.play().then(() => { permiso = true; }).catch(() => { /* se intenta en el siguiente toque */ });
}
function carga(t, quien) {
  const k = clave(t, quien);
  if (!cintas.has(k)) cintas.set(k, fetch(`voz/${k}.mp3`).then(r => { if (!r.ok) throw new Error('Falta la grabación ' + k); return r.blob(); }).then(b => URL.createObjectURL(b)).catch(e => { cintas.delete(k); throw e; }));
  return cintas.get(k);
}
export const precargaVoz = (textos, quien) => { if (opciones.voz) textos.filter(t => grabada(t, quien)).forEach(t => carga(t, quien).catch(() => {})); };
async function reproduce(partes, quien, yo) {
  for (const url of await Promise.all(partes.map(t => carga(t, quien)))) {
    if (yo !== turno) return;
    boca.src = url;
    let listo; const fin = new Promise((ok, mal) => { listo = ok; boca.onended = boca.onpause = ok; boca.onerror = () => mal(new Error('No se pudo reproducir')); });
    fin.catch(() => {});
    try { await boca.play(); } catch (e) { if (yo !== turno) return; throw e; }
    setTimeout(listo, (boca.duration || 15) * 1000 + 1500); // por si el navegador no avisa que terminó
    await fin;
  }
}
// quien: 'condesa' o 'chispa' (el presentador). Usa sus grabaciones y, si falta alguna, la voz del navegador.
// partes: lo que se oye cuando no es igual a lo que se lee (las grabaciones no dicen nombres).
export function di(texto, quien, partes = [texto]) {
  if (!opciones.voz) return;
  calla(); const este = turno;
  if (quien && partes.every(t => grabada(t, quien))) {
    const yo = turno;
    hablando = reproduce(partes, quien, yo).catch(() => { if (yo === turno) { habla(texto, quien); return hablando; } });
  } else habla(texto, quien);
  // La música baja mientras alguien habla.
  if (hablando) { conVoz = true; mezcla(); hablando.finally(() => { if (este === turno) { conVoz = false; mezcla(); } }); }
}
export function habla(texto, quien) {
  hablando = null;
  if (!window.speechSynthesis) return;
  const v = voces(), a = ajustesVoz(), c = quien === 'condesa';
  const u = new SpeechSynthesisUtterance(texto.replace(/<[^>]+>|&#\d+;|[«»…]/g, ' '));
  u.lang = 'es-MX';
  u.voice = v.find(x => x.name === a.nombre) ?? v.find(x => /MX|US|419|CO|AR|CR/.test(x.lang)) ?? v[0] ?? null;
  u.pitch = c ? a.condesaTono : a.normalTono; u.rate = c ? a.condesaRitmo : a.normalRitmo;
  hablando = new Promise(ok => { u.onend = u.onerror = ok; setTimeout(ok, 2500 + texto.length * 100 / u.rate); });
  speechSynthesis.speak(u);
}
export function calla() { turno++; boca.pause(); window.speechSynthesis?.cancel(); if (conVoz) { conVoz = false; mezcla(); } }
export const finDeVoz = () => (opciones.voz && hablando) || Promise.resolve();

// Tormenta de fondo para la mansión: viento, un zumbido grave y truenos.
export function ambiente(si) {
  if (tormenta) { const { sal, fuentes, reloj } = tormenta; clearInterval(reloj); sal.gain.setTargetAtTime(0, audio.currentTime, .4); setTimeout(() => fuentes.forEach(f => f.stop()), 2500); tormenta = null; }
  if (!si || !opciones.sonido || !audio) return;
  const sal = audio.createGain(), fuentes = []; sal.gain.value = 0; sal.gain.setTargetAtTime(1, audio.currentTime, 2); sal.connect(audio.destination);
  const ruido = audio.createBuffer(1, audio.sampleRate * 4, audio.sampleRate), d = ruido.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const soplo = (frec, vol, bucle) => {
    const f = audio.createBufferSource(), b = audio.createBiquadFilter(), g = audio.createGain();
    f.buffer = ruido; f.loop = bucle; b.type = bucle ? 'bandpass' : 'lowpass'; b.frequency.value = frec; b.Q.value = bucle ? 5 : 1; g.gain.value = vol;
    f.connect(b).connect(g).connect(sal); f.start(); return { f, b, g };
  };
  const osc = (frec, destino, vol) => { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = frec; g.gain.value = vol; o.connect(g).connect(destino); o.start(); fuentes.push(o); };
  const viento = soplo(420, .09, true); fuentes.push(viento.f); osc(.09, viento.b.frequency, 190);
  osc(55, sal, .05); osc(58.3, sal, .04); // dos notas que chocan un poco
  const trueno = () => { const { f, b, g } = soplo(160, 0, false), t = audio.currentTime; g.gain.linearRampToValueAtTime(.55, t + .06); g.gain.exponentialRampToValueAtTime(.001, t + 3.4); b.frequency.exponentialRampToValueAtTime(45, t + 3); };
  trueno(); tormenta = { sal, fuentes, reloj: setInterval(trueno, 38000) };
}
export const hayTormenta = () => !!tormenta;

// ---------- Música y tictac ----------
// Volúmenes: siempre por debajo de la voz. El control de la TV los sube o los baja juntos.
const NIVEL = { normal: .3, pensando: .17, hablando: .1 };
const banda = new Audio(); banda.loop = true;
// Una canción dañada o en un formato que el navegador no entiende: vuelve la tormenta y se avisa en Música.
export let fallaMusica = '';
banda.onerror = () => { if (!banda.getAttribute('src')) return; fallaMusica = juego; if (juego === 'vela') ambiente(true); };
banda.onplaying = () => { fallaMusica = ''; };
let salida = null, juego = null, conVoz = false, pensando = false, marcapasos = null;
export const volumen = () => { try { return Number(localStorage.getItem('musica-volumen') ?? 1); } catch { return 1; } };
export function ponVolumen(v) { try { localStorage.setItem('musica-volumen', v); } catch { /* modo privado */ } mezcla(); }
export const nivelMusica = () => !juego || !opciones.sonido ? 0 : NIVEL[conVoz ? 'hablando' : pensando ? 'pensando' : 'normal'] * volumen();
function mezcla() { if (salida) salida.gain.setTargetAtTime(nivelMusica(), audio.currentTime, conVoz ? .12 : .5); }
// La música del juego k, o nada. Si la mansión no tiene música, suena la tormenta.
export async function fondo(k) {
  const nueva = juego !== k; juego = k; ambiente(false); mezcla();
  const p = k && await pista(k); if (juego !== k) return;
  if (!p) { banda.pause(); banda.removeAttribute('src'); if (k === 'vela') ambiente(true); return; }
  if (audio && !salida) { salida = audio.createGain(); salida.gain.value = 0; banda.volume = 1; audio.createMediaElementSource(banda).connect(salida).connect(audio.destination); }
  if (!salida) banda.volume = .1; // todavía nadie toca la pantalla
  if (banda.src !== p.url) banda.src = p.url;
  if (nueva) banda.currentTime = 0; // cada partida empieza desde el principio de la canción
  mezcla(); banda.play().catch(() => { /* empieza con el primer toque */ });
}
// Tictac mientras contestan; en los últimos cinco segundos va al doble. Sin argumento, se calla.
export function tictac(ms) {
  clearInterval(marcapasos); marcapasos = null; pensando = !!ms; mezcla();
  if (!ms) return;
  const fin = Date.now() + ms; let n = 0;
  marcapasos = setInterval(() => {
    n++; const prisa = fin - Date.now() < 5500;
    if (Date.now() > fin) return clearInterval(marcapasos);
    if ((!prisa && n % 2) || !opciones.sonido || !audio) return;
    const o = audio.createOscillator(), g = audio.createGain(), a = audio.currentTime, tic = prisa ? n % 2 : n % 4 === 0;
    o.type = 'square'; o.frequency.setValueAtTime(tic ? 1500 : 1050, a); o.frequency.exponentialRampToValueAtTime(tic ? 700 : 480, a + .03);
    g.gain.setValueAtTime((prisa ? .09 : .05) * (conVoz ? .4 : 1), a); g.gain.exponentialRampToValueAtTime(.0005, a + .045);
    o.connect(g).connect(audio.destination); o.start(a); o.stop(a + .05);
  }, 500);
}
// Para comprobar una canción guardada desde la pantalla de Música. Sin argumento, se calla.
const muestra = new Audio();
export async function oyePista(k) {
  muestra.pause(); const p = k && await pista(k); if (!p) return;
  muestra.src = p.url; muestra.volume = Math.min(1, .35 * volumen()); await muestra.play();
}
export const oyendo = () => !muestra.paused;
