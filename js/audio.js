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
  if (!audio) { audio = new AudioContext(); EFECTOS.forEach(n => rollo('sonidos/' + n).catch(() => {})); }
  audio.resume(); pidePermiso();
  // Si el juego empezó antes del primer toque, la música o la tormenta arrancan ahora.
  if (juego && (banda.getAttribute('src') ? !salidas.tema || banda.paused : !lazos.tema && !tormenta)) fondo(juego);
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
// quien: 'condesa', 'chispa' (el presentador) o 'critico'. Usa sus grabaciones y, si falta alguna, la voz del navegador.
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
// Cada juego tiene dos canciones en musica/: su tema y otra para cuando contestan. La sala tiene una («menu»). Las de un juego dan vueltas sin parar
// y solo se oye una a la vez. Si la familia elige su propia canción en la TV, reemplaza al tema.
// Segundos que dura cada vuelta. El archivo trae medio segundo más, para que la unión no se note.
const VUELTA = { menu: 55.3897, vela: 47.9876, chispa: 45.0103, 'vela-responde': 48.0034, 'chispa-responde': 51.433, obra: 42.8516, 'obra-responde': 47.9936 };
// Volúmenes: siempre por debajo de la voz. El control de la TV los sube o los baja juntos.
const NIVEL = { menu: .22, normal: .3, pensando: .26, hablando: .1, tension: .06 };
const banda = new Audio(); banda.loop = true;
// Una canción dañada o en un formato que el navegador no entiende: suena la del juego y se avisa en Música.
export let fallaMusica = '';
banda.onerror = () => { if (!banda.getAttribute('src')) return; fallaMusica = juego; if (juego) ponLazo('tema', juego); };
banda.onplaying = () => { fallaMusica = ''; };
let juego = null, conVoz = false, pensando = false, callada = false, marcapasos = null;
const salidas = {}, lazos = {}, rollos = new Map(); // por canal: 'tema' y 'responde'
export const volumen = () => { try { return Number(localStorage.getItem('musica-volumen') ?? 1); } catch { return 1; } };
export function ponVolumen(v) { try { localStorage.setItem('musica-volumen', v); } catch { /* modo privado */ } mezcla(); }
export const nivelMusica = () => !juego || callada || !opciones.sonido || oyendo() ? 0 : NIVEL[bucles.size ? 'tension' : conVoz ? 'hablando' : juego === 'menu' ? 'menu' : pensando ? 'pensando' : 'normal'] * volumen();
// Qué canal se oye ahora.
export const canal = () => pensando && lazos.responde?.suena ? 'responde' : 'tema';
function mezcla() { for (const c in salidas) salidas[c].gain.setTargetAtTime(c === canal() ? nivelMusica() : 0, audio.currentTime, conVoz ? .12 : .4); }
// n: carpeta/nombre, sin .mp3
const rollo = n => {
  if (!rollos.has(n)) rollos.set(n, fetch(n + '.mp3').then(r => { if (!r.ok) throw new Error('Falta el sonido ' + n); return r.arrayBuffer(); }).then(b => audio.decodeAudioData(b)).catch(e => { rollos.delete(n); throw e; }));
  return rollos.get(n);
};
function quitaLazo(c) {
  const l = lazos[c]; delete lazos[c]; if (!l?.suena) return;
  l.sal.gain.setTargetAtTime(0, audio.currentTime, .12); l.suena.stop(audio.currentTime + .8);
}
async function ponLazo(c, n) {
  if (!audio || lazos[c]?.n === n) return;
  quitaLazo(c); const l = lazos[c] = { n };
  try {
    const buffer = await rollo('musica/' + n); if (lazos[c] !== l) return;
    const f = audio.createBufferSource(); l.sal = audio.createGain();
    f.buffer = buffer; f.loop = true; f.loopStart = .2; f.loopEnd = .2 + VUELTA[n]; // la unión va dentro del medio segundo repetido
    f.connect(l.sal).connect(salidas[c]); f.start(); l.suena = f; mezcla();
  } catch {
    if (lazos[c] !== l) return;
    delete lazos[c]; if (c === 'tema' && juego === 'vela') ambiente(true); // sin música, suena la tormenta
  }
}
// La música del juego k, de la sala («menu») o nada.
export async function fondo(k) {
  const nueva = juego !== k; juego = k; ambiente(false);
  if (nueva) { quitaLazo('tema'); quitaLazo('responde'); }
  if (nueva || !opciones.sonido) [...bucles].forEach(para => para());
  mezcla();
  const p = k && await pista(k); if (juego !== k) return;
  if (!p) { banda.pause(); banda.removeAttribute('src'); }
  if (!k) return;
  if (audio && !salidas.tema) {
    for (const c of ['tema', 'responde']) { salidas[c] = audio.createGain(); salidas[c].gain.value = 0; salidas[c].connect(audio.destination); }
    banda.volume = 1; audio.createMediaElementSource(banda).connect(salidas.tema);
  }
  if (k !== 'menu') ponLazo('responde', k + '-responde');
  if (!p) { ponLazo('tema', k); return; }
  quitaLazo('tema');
  if (!audio) banda.volume = .1; // todavía nadie toca la pantalla
  if (banda.src !== p.url) banda.src = p.url;
  if (nueva) banda.currentTime = 0; // cada partida empieza desde el principio de la canción
  mezcla(); banda.play().catch(() => { /* empieza con el primer toque */ });
}
// ---------- Efectos grabados (carpeta sonidos/) ----------
const EFECTOS = ['redoble', 'tambores', 'golpe', 'empujon', 'aplauso', 'organo', 'soplo', 'puerta', 'caida', 'sello', 'sabana', 'martillo'], bucles = new Set();
export function efecto(n, vol = .8) {
  if (!opciones.sonido || !audio) return;
  rollo('sonidos/' + n).then(b => { const f = audio.createBufferSource(), g = audio.createGain(); f.buffer = b; g.gain.value = vol; f.connect(g).connect(audio.destination); f.start(); }).catch(() => {});
}
// Redoble de suspenso ('redoble' o 'tambores') que crece hasta que se llama a la función que devuelve.
export function redoble(n) {
  if (!opciones.sonido || !audio) return () => {};
  const g = audio.createGain(); let f = null, fin = false; g.gain.value = 0; g.connect(audio.destination);
  const para = () => { if (fin) return; fin = true; bucles.delete(para); mezcla(); g.gain.cancelScheduledValues(0); g.gain.setTargetAtTime(0, audio.currentTime, .03); f?.stop(audio.currentTime + .3); };
  bucles.add(para); mezcla();
  rollo('sonidos/' + n).then(b => { if (fin) return; f = audio.createBufferSource(); f.buffer = b; f.loop = true; f.loopStart = .2; f.loopEnd = 1.8; f.connect(g); const t = audio.currentTime; g.gain.setValueAtTime(.25, t); g.gain.linearRampToValueAtTime(.8, t + 3.5); f.start(); }).catch(() => {});
  return para;
}
// Un «plop» de cera; con cada paso sube medio tono.
export function pop(paso = 0) {
  if (!opciones.sonido || !audio) return;
  const o = audio.createOscillator(), g = audio.createGain(), a = audio.currentTime, h = 300 * 2 ** (paso / 12);
  o.frequency.setValueAtTime(h, a); o.frequency.exponentialRampToValueAtTime(h * 2.1, a + .07); g.gain.setValueAtTime(.22, a); g.gain.exponentialRampToValueAtTime(.001, a + .16);
  o.connect(g).connect(audio.destination); o.start(a); o.stop(a + .18);
}
// Mientras contestan suena la otra canción, con tictac en los últimos diez segundos (al doble en los últimos cinco).
// mudo: ni música ni tictac, porque servirían para contar los segundos. Sin argumentos, vuelve el tema.
export function tictac(ms, mudo = false) {
  clearInterval(marcapasos); marcapasos = null; pensando = !!ms && !mudo; callada = mudo; mezcla();
  if (!ms || mudo) return;
  const fin = Date.now() + ms; let n = 0;
  marcapasos = setInterval(() => {
    n++; const falta = fin - Date.now(), prisa = falta < 5500;
    if (falta < 0) return clearInterval(marcapasos);
    if (falta > 10500 || (!prisa && n % 2) || !opciones.sonido || !audio) return;
    const o = audio.createOscillator(), g = audio.createGain(), a = audio.currentTime, tic = prisa ? n % 2 : n % 4 === 0;
    o.type = 'square'; o.frequency.setValueAtTime(tic ? 1500 : 1050, a); o.frequency.exponentialRampToValueAtTime(tic ? 700 : 480, a + .03);
    g.gain.setValueAtTime((prisa ? .09 : .05) * (conVoz ? .4 : 1), a); g.gain.exponentialRampToValueAtTime(.0005, a + .045);
    o.connect(g).connect(audio.destination); o.start(a); o.stop(a + .05);
  }, 500);
}
// Para oír la canción de un juego desde la pantalla de Música. Sin argumento, se calla.
const muestra = new Audio(); muestra.onplay = muestra.onpause = muestra.onended = mezcla; // lo demás se calla mientras tanto
export async function oyePista(k) {
  muestra.pause(); if (!k) return; const p = await pista(k);
  muestra.src = p ? p.url : `musica/${k}.mp3`; muestra.volume = Math.min(1, .35 * volumen()); await muestra.play();
}
export const oyendo = () => !muestra.paused;
