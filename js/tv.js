// La TV manda: guarda el estado de la partida y le dice a cada celular qué mostrar.
import { $, esc, azar, uno, mezclar, bicho, NUM_BICHOS, precargar, precargarDibujos, titulo, pantallaDespierta } from './comun.js';
import { conectar, enLinea } from './red.js';
import { qrcode } from '../vendor/qrcode.mjs';
import chispa from './chispa.js';
import vela from './vela.js';

const MAX = 8, JUEGOS = { chispa, vela };
const guardado = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* modo privado */ } };

// ---------- Sala ----------
const vieja = (() => { try { return JSON.parse(sessionStorage.sala); } catch { return null; } })();
const codigo = vieja?.codigo ?? Array.from({ length: 4 }, () => uno([...'BCDFGHJKLMNPRSTVXZ'])).join('');
let jugadores = vieja?.jugadores ?? [];
const guardarSala = () => { sessionStorage.sala = JSON.stringify({ codigo, jugadores: jugadores.map(({ id, nombre, av }) => ({ id, nombre, av })) }); };

let vistas = {}, fase = 0, finFase = 0, esperando = null, partida = null, enviarT = 0;
class Abortado extends Error {}

const red = conectar(codigo, recibir, ok => {
  $('#sala').textContent = ok ? `Sala ${codigo}${enLinea ? '' : ' · modo de prueba'}` : 'Conectando…';
  if (ok) difundir();
});
function difundir() {
  clearTimeout(enviarT);
  enviarT = setTimeout(() => red.enviar({
    t: 'estado', fase, resta: finFase ? Math.max(0, finFase - Date.now()) : 0,
    jugando: !!partida, lleno: jugadores.length >= MAX,
    gente: Object.fromEntries(jugadores.map(j => [j.id, { nombre: j.nombre, av: j.av }])), vistas,
  }), 60);
}
setInterval(difundir, 10000); // latido: así el celular sabe que la TV sigue viva

function recibir(m) {
  if (!m || typeof m.id !== 'string') return;
  const j = jugadores.find(x => x.id === m.id);
  if (m.t === 'hola') return difundir();
  if (m.t === 'entrar') {
    const nombre = String(m.nombre ?? '').trim().slice(0, 12);
    if (!nombre) return;
    if (!j) {
      if (partida || jugadores.length >= MAX) return difundir();
      const libre = i => !jugadores.some(x => x.av === i);
      let av = Number.isInteger(m.av) && m.av >= 0 && m.av < NUM_BICHOS ? m.av : 0;
      while (!libre(av)) av = (av + 1) % NUM_BICHOS;
      let n = nombre, k = 2;
      while (jugadores.some(x => x.nombre.toLowerCase() === n.toLowerCase())) n = nombre.slice(0, 10) + ' ' + k++;
      jugadores.push({ id: m.id, nombre: n, av });
      guardarSala(); suena('entra'); lobby();
    }
    return difundir();
  }
  if (m.t === 'acto' && j) {
    if (!partida && m.fase === fase && JUEGOS[m.dato] && j === jugadores[0]) return jugar(m.dato);
    if (!esperando || m.fase !== fase || esperando.r.has(j.id) || !esperando.quienes.includes(j)) return difundir();
    const dato = esperando.validar(m.dato, j);
    if (dato === undefined) return;
    esperando.r.set(j.id, dato);
    vistas[j.id] = { tipo: 'espera', titulo: '¡Listo!', texto: esperando.gracias };
    suena('listo');
    esperando.cadaUno(j, dato);
    if (esperando.r.size === esperando.quienes.length) esperando.cerrar();
    difundir();
  }
}

// ---------- Sonido y voz ----------
let audio, sonido = true, voz = false, lento = guardado('lento', false);
const NOTAS = {
  entra: [[392, 0], [587, .09]], listo: [[784, 0]], pregunta: [[330, 0], [415, .1], [494, .2]],
  bien: [[523, 0], [659, .08], [784, .16], [1047, .24]], mal: [[220, 0], [185, .16], [147, .32]],
  tic: [[880, 0]], final: [[392, 0], [523, .13], [659, .26], [784, .39], [1047, .6]],
};
function suena(n) {
  if (!sonido || !audio) return;
  for (const [f, t] of NOTAS[n]) {
    const o = audio.createOscillator(), g = audio.createGain(), a = audio.currentTime + t;
    o.type = n === 'mal' ? 'sawtooth' : 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(.16, a + .01); g.gain.exponentialRampToValueAtTime(.001, a + .32);
    o.connect(g).connect(audio.destination); o.start(a); o.stop(a + .35);
  }
}
addEventListener('pointerdown', () => { audio ??= new AudioContext(); audio.resume(); pantallaDespierta(); });
let hablando = null;
// La condesa habla grave y despacio; en lo demás se usa la voz normal.
function di(texto, quien) {
  if (!voz || !window.speechSynthesis) return;
  speechSynthesis.cancel();
  const v = speechSynthesis.getVoices().filter(x => x.lang.startsWith('es'));
  const u = new SpeechSynthesisUtterance(texto.replace(/<[^>]+>|&#\d+;|[«»…]/g, ' '));
  u.lang = 'es-MX'; u.voice = v.find(x => /MX|US|419|CO|AR|CR/.test(x.lang)) ?? v[0] ?? null;
  if (quien === 'condesa') { u.pitch = .2; u.rate = .78; }
  hablando = new Promise(ok => { u.onend = u.onerror = ok; setTimeout(ok, 2500 + texto.length * 130); });
  speechSynthesis.speak(u);
}
// Tormenta de fondo para la mansión: viento, un zumbido grave y truenos.
let tormenta = null;
function ambiente(si) {
  if (tormenta) { const { sal, fuentes, reloj } = tormenta; clearInterval(reloj); sal.gain.setTargetAtTime(0, audio.currentTime, .4); setTimeout(() => fuentes.forEach(f => f.stop()), 2500); tormenta = null; }
  if (!si || !sonido || !audio) return;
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

// ---------- Herramientas que usan los juegos ----------
let despertar = null;
const vivo = p => { if (p !== partida) throw new Abortado(); };
function reloj(ms) {
  $('#reloj').innerHTML = ms ? `<i style="animation-duration:${ms}ms"></i>` : '';
  $('#reloj').classList.toggle('activo', !!ms);
}
function pinta(html) {
  const m = $('#mesa'); m.innerHTML = html;
  m.classList.remove('entra'); ajusta(); m.classList.add('entra');
}
// Si algo no cabe (muchos jugadores, textos largos, TV chica), lo encoge hasta que quepa.
function ajusta() {
  const m = $('#mesa');
  for (let z = 1; z >= .5; z -= .05) {
    for (const h of m.children) h.style.zoom = z;
    m.style.gap = `${1.8 * z}rem`;
    if (m.scrollHeight <= m.clientHeight + 1 && m.scrollWidth <= m.clientWidth + 1) break;
  }
}
addEventListener('resize', ajusta);
document.fonts?.ready.then(ajusta);
async function pausa(seg) {
  const p = partida; vivo(p);
  await new Promise(ok => { const t = setTimeout(ok, seg * 1000); despertar = () => { clearTimeout(t); ok(); }; });
  despertar = null; vivo(p);
}
// No interrumpe a quien esté hablando (el botón Saltar sí).
async function hastaCallar() {
  const p = partida; vivo(p);
  if (!voz || !hablando) return;
  await new Promise(ok => { despertar = () => { speechSynthesis.cancel(); ok(); }; hablando.then(ok); });
  despertar = null; vivo(p);
}
// Pone la misma vista (o una por jugador) en los celulares.
function celulares(v) {
  fase++; finFase = 0;
  vistas = Object.fromEntries(jugadores.map(j => [j.id, typeof v === 'function' ? v(j) : v]));
  difundir();
}
const MIRA = { tipo: 'espera', titulo: 'Mira la pantalla', texto: '' };
// Pide algo a varios jugadores y espera a todos o a que acabe el tiempo. Devuelve Map id → dato.
async function pedir({ quienes, vista, seg, validar = d => d, resto = MIRA, gracias = 'Esperando a los demás…', cadaUno = () => {} }) {
  const p = partida; vivo(p);
  const r = new Map();
  if (!quienes.length) return r;
  const ms = seg * 1000 * (lento ? 1.7 : 1);
  celulares(j => quienes.includes(j) ? vista(j) : resto);
  finFase = Date.now() + ms; reloj(ms);
  await new Promise(ok => {
    // 1.5 s de gracia: el celular manda solo lo que esté escrito al llegar a cero.
    const t = setTimeout(ok, ms + 1500);
    const cerrar = () => { clearTimeout(t); ok(); };
    esperando = { r, quienes, validar, gracias, cadaUno, cerrar }; despertar = cerrar;
  });
  esperando = null; despertar = null; finFase = 0; reloj(0); vivo(p);
  celulares(MIRA);
  return r;
}
// Saca n textos sin repetir los de partidas anteriores. Los de la familia van primero.
function sacar(banco, clave, n, propios = []) {
  let usados = new Set(guardado('usados-' + clave, []));
  const libres = a => mezclar(a.filter(x => !usados.has(x)));
  let s = [...libres(propios), ...libres(banco)].slice(0, n);
  if (s.length < n) { usados = new Set(); s = [...s, ...mezclar(banco.filter(x => !s.includes(x)))].slice(0, n); }
  s.forEach(x => usados.add(x)); guardar('usados-' + clave, [...usados]);
  return mezclar(s);
}
const persona = (j, c = '') => `<div class="persona ${c}" data-id="${esc(j.id)}">${bicho(j.av)}<span>${esc(j.nombre)}</span></div>`;
const M = {
  get jugadores() { return jugadores; }, pinta, pausa, pedir, celulares, sacar, suena, di, hastaCallar, ambiente, persona,
  frases: () => guardado('mis-frases', []), trivia: () => guardado('mi-trivia', []),
  marcaListo: j => document.querySelector(`#mesa .persona[data-id="${CSS.escape(j.id)}"]`)?.classList.replace('falta', 'listo'),
};

// ---------- Sala de espera ----------
function lobby() {
  if (partida) return;
  document.body.classList.remove('noche'); if (tormenta) ambiente(false);
  reloj(0);
  const url = new URL('./', location.href); url.search = '?sala=' + codigo;
  const q = qrcode(0, 'M'); q.addData(url.href); q.make();
  const n = jugadores.length;
  pinta(`<h1>${titulo('todos')}</h1>
  <div class="lobby"><div class="tarjeta qr">${q.createSvgTag({ cellSize: 4, margin: 0, scalable: true })}<b>${codigo}</b><small>Escanea con tu celular</small></div>
  <div class="gente">${Array.from({ length: MAX }, (_, i) => jugadores[i]
    ? `<button class="persona" data-fuera="${esc(jugadores[i].id)}" title="Sacar a ${esc(jugadores[i].nombre)}">${bicho(jugadores[i].av)}<span>${esc(jugadores[i].nombre)}</span></button>`
    : '<div class="persona vacia"></div>').join('')}</div></div>
  <div class="juegos">${Object.entries(JUEGOS).map(([k, g], i) => `<button class="juego ${'ab'[i]}" data-juego="${k}" ${n < g.min ? 'disabled' : ''}><b>${titulo(k)}</b>${g.lema} ${n < g.min ? `<br><strong>Desde ${g.min} jugadores.</strong>` : ''}</button>`).join('')}</div>`);
  celulares(j => j === jugadores[0]
    ? { tipo: 'opciones', titulo: '¿Qué jugamos?', nota: n < 2 ? 'Faltan más jugadores.' : 'Cuando estén todos, elige.', opciones: Object.entries(JUEGOS).filter(([, g]) => n >= g.min).map(([v, g]) => ({ v, t: g.nombre })) }
    : { tipo: 'espera', titulo: '¡Ya estás dentro!', texto: `${jugadores[0]?.nombre} elige el juego.` });
}
async function jugar(k) {
  if (partida || jugadores.length < JUEGOS[k].min) return;
  const p = partida = {};
  $('#b-saltar').hidden = $('#b-fin').hidden = false; $('#b-frases').hidden = true;
  try { await JUEGOS[k].jugar(M); }
  catch (e) { if (!(e instanceof Abortado)) console.error(e); }
  if (partida === p || !partida) { partida = null; $('#b-saltar').hidden = $('#b-fin').hidden = true; $('#b-frases').hidden = false; lobby(); }
}
$('#mesa').addEventListener('click', e => {
  if (partida) return;
  const g = e.target.closest('[data-juego]'), f = e.target.closest('[data-fuera]');
  if (g) jugar(g.dataset.juego);
  if (f && confirm('¿Sacar a este jugador de la sala?')) { jugadores = jugadores.filter(j => j.id !== f.dataset.fuera); guardarSala(); lobby(); }
});

// ---------- Botones ----------
$('#b-saltar').onclick = () => despertar?.();
$('#b-fin').onclick = () => { if (confirm('¿Terminar este juego y volver a la sala?')) { partida = null; despertar?.(); } };
$('#b-full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
const alterna = (b, v, t) => { b.setAttribute('aria-pressed', v); b.textContent = t; };
$('#b-voz').onclick = e => { voz = !voz; if (!voz) window.speechSynthesis?.cancel(); alterna(e.target, voz, 'Voz: ' + (voz ? 'sí' : 'no')); di('Hola, familia'); };
$('#b-son').onclick = e => { sonido = !sonido; ambiente(document.body.classList.contains('noche')); alterna(e.target, sonido, 'Sonido: ' + (sonido ? 'sí' : 'no')); };
const pintaLento = () => alterna($('#b-lento'), lento, 'Tiempo: ' + (lento ? 'con calma' : 'normal'));
$('#b-lento').onclick = () => { lento = !lento; guardar('lento', lento); pintaLento(); }; pintaLento();
$('#b-frases').onclick = () => {
  $('#t-frases').value = guardado('mis-frases', []).join('\n'); $('#t-trivia').value = guardado('mi-trivia', []).join('\n');
  $('#e-frases').textContent = ''; $('#d-frases').showModal();
};
$('#g-frases').onclick = () => {
  const lineas = s => $(s).value.split('\n').map(x => x.trim()).filter(Boolean);
  const t = lineas('#t-trivia').map(l => l.split('|').map(x => x.trim()));
  const malo = t.findIndex(p => p.length !== 5 || p.some(x => !x) || new Set(p.slice(1)).size !== 4);
  if (malo >= 0) { $('#e-frases').textContent = `Revisa la trivia número ${malo + 1}: necesita la pregunta, la respuesta correcta y tres incorrectas distintas, separadas con |.`; return; }
  guardar('mis-frases', lineas('#t-frases')); guardar('mi-trivia', t.map(p => p.join('|')));
  $('#d-frases').close();
};
addEventListener('beforeunload', e => { if (partida) e.preventDefault(); });
precargar(); precargarDibujos();
lobby();
