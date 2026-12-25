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
export function despiertaAudio() { audio ??= new AudioContext(); audio.resume(); }

// Ajustes de voz, compartidos entre el laboratorio y el juego por medio del navegador.
export const VOZ_BASE = { nombre: '', condesaTono: .2, condesaRitmo: .78, normalTono: 1, normalRitmo: 1 };
export const ajustesVoz = () => { try { return { ...VOZ_BASE, ...JSON.parse(localStorage.getItem('voz')) }; } catch { return { ...VOZ_BASE }; } };
export const guardaVoz = a => { try { localStorage.setItem('voz', JSON.stringify(a)); } catch { /* modo privado */ } };
export const voces = () => (window.speechSynthesis?.getVoices() ?? []).filter(v => v.lang.startsWith('es'));

// quien: 'condesa' habla grave y despacio; sin nada, voz normal.
export function di(texto, quien) {
  if (!opciones.voz || !window.speechSynthesis) return;
  speechSynthesis.cancel();
  const v = voces(), a = ajustesVoz(), c = quien === 'condesa';
  const u = new SpeechSynthesisUtterance(texto.replace(/<[^>]+>|&#\d+;|[«»…]/g, ' '));
  u.lang = 'es-MX';
  u.voice = v.find(x => x.name === a.nombre) ?? v.find(x => /MX|US|419|CO|AR|CR/.test(x.lang)) ?? v[0] ?? null;
  u.pitch = c ? a.condesaTono : a.normalTono; u.rate = c ? a.condesaRitmo : a.normalRitmo;
  hablando = new Promise(ok => { u.onend = u.onerror = ok; setTimeout(ok, 2500 + texto.length * 100 / u.rate); });
  speechSynthesis.speak(u);
}
export const calla = () => window.speechSynthesis?.cancel();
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
