// La TV manda: guarda el estado de la partida y le dice a cada celular qué mostrar.
import { $, esc, azar, uno, mezclar, bicho, encendido, NUM_BICHOS, precargar, precargarDibujos, titulo, dibujo, condesa, critico, pantallaDespierta, apodo } from './comun.js';
import { conectar, enLinea } from './red.js';
import { qrcode } from '../vendor/qrcode.mjs';
import { PRESENTADOR } from './contenido.js';
import { opciones, precargaVoz, suena, efecto, redoble, pop, di, calla, finDeVoz, fondo, tictac, volumen, ponVolumen, oyePista, oyendo, fallaMusica, despiertaAudio } from './audio.js';
import { pista, guardaPista, quitaPista } from './musica.js';
import { mete, saca, contesta, esRobot } from './robots.js';
import { montaEscenario, ponEscena, escena } from './escenario.js';
import { TEMAS, activo, prende } from './temas.js';
import chispa from './chispa.js';
import vela from './vela.js';
import { esCera, pasa, urlCera } from './cerita.js';
import obra from './obra.js';

const MAX = 8, JUEGOS = { chispa, vela, obra };
const guardado = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* modo privado */ } };

// ---------- Sala ----------
const tapados = new Set();
const vieja = (() => { try { return JSON.parse(sessionStorage.sala); } catch { return null; } })();
const codigo = vieja?.codigo ?? Array.from({ length: 4 }, () => uno([...'BCDFGHJKLMNPRSTVXZ'])).join('');
let jugadores = vieja?.jugadores ?? [];
const guardarSala = () => { sessionStorage.sala = JSON.stringify({ codigo, jugadores: jugadores.map(({ id, nombre, av, robot }) => ({ id, nombre, av, robot })) }); };

// Manda la primera persona real; los jugadores falsos solo si no hay nadie más.
const jefe = () => jugadores.find(j => !esRobot(j)) ?? jugadores[0];
const llena = () => jugadores.filter(j => !esRobot(j)).length >= MAX;

let nuevo = null, vistas = {}, fase = 0, finFase = 0, esperando = null, partida = null, enviarT = 0;
class Abortado extends Error {}

const red = conectar(codigo, recibir, ok => {
  $('#sala').textContent = ok ? `Sala ${codigo}${enLinea ? '' : ' · modo de prueba'}` : 'Conectando…';
  if (ok) difundir();
});
function difundir() {
  clearTimeout(enviarT);
  enviarT = setTimeout(() => red.enviar({
    t: 'estado', fase, resta: finFase ? Math.max(0, finFase - Date.now()) : 0,
    jugando: !!partida, escena: escena(), lleno: llena(),
    gente: Object.fromEntries(jugadores.map(j => [j.id, { nombre: j.nombre, av: j.av }])), vistas,
  }), 60);
}
setInterval(difundir, 10000); // latido: así el celular sabe que la TV sigue viva

// Velas dibujadas por los jugadores. Se pueden apagar en Opciones, incluso a media partida.
let propias = guardado('velas-propias', true);
// El personaje que pide, si se puede; si no, uno del juego que esté libre.
function avPara(pide, yo) {
  if (propias && esCera(pide) && pasa(pide)) return pide;
  const libre = i => !jugadores.some(x => x !== yo && x.av === i);
  let av = Number.isInteger(pide) && pide >= 0 && pide < NUM_BICHOS ? pide : azar(NUM_BICHOS);
  while (!libre(av)) av = (av + 1) % NUM_BICHOS;
  return av;
}
const quitaCera = j => { if (esCera(j.av)) j.av = avPara(null, j); };
function recibir(m) {
  if (!m || typeof m.id !== 'string') return;
  const j = jugadores.find(x => x.id === m.id);
  if (m.t === 'hola') return difundir();
  if (m.t === 'entrar') {
    const nombre = String(m.nombre ?? '').trim().slice(0, 12);
    if (!nombre) return;
    // Quien ya está puede cambiar de personaje mientras no haya juego.
    if (j && !partida && m.av !== j.pidio) { const av = avPara(m.av, j); j.pidio = m.av; if (av !== j.av) { j.av = av; nuevo = j.id; guardarSala(); suena('entra'); lobby(); nuevo = null; } }
    if (!j) {
      if (partida || llena()) return difundir();
      if (jugadores.length >= MAX) jugadores.splice(jugadores.findLastIndex(esRobot), 1); // una persona real le quita el lugar a uno falso
      const av = avPara(m.av);
      let n = nombre, k = 2;
      while (jugadores.some(x => x.nombre.toLowerCase() === n.toLowerCase())) n = nombre.slice(0, 10) + ' ' + k++;
      jugadores.push({ id: m.id, nombre: n, av, pidio: m.av });
      nuevo = m.id; guardarSala(); suena('entra'); lobby(); nuevo = null;
    }
    return difundir();
  }
  if (m.t === 'acto' && j) {
    if (!partida && m.fase === fase && JUEGOS[m.dato] && j === jefe()) return jugar(m.dato);
    if (!esperando || m.fase !== fase || esperando.r.has(j.id) || !esperando.quienes.includes(j)) return difundir();
    aceptar(j, m.dato);
  }
}
function aceptar(j, bruto) {
  const dato = esperando.validar(bruto, j);
  if (dato === undefined) return;
  esperando.r.set(j.id, dato);
  vistas[j.id] = { tipo: 'espera', titulo: '¡Listo!', texto: esperando.gracias };
  suena('listo');
  esperando.cadaUno(j, dato);
  if (esperando.r.size === esperando.quienes.length) esperando.cerrar();
  difundir();
}

// ---------- Sonido ----------
let lento = guardado('lento', false);
addEventListener('pointerdown', () => { despiertaAudio(); pantallaDespierta(); });
addEventListener('click', despiertaAudio); // en pantallas táctiles el permiso llega hasta aquí

// ---------- Herramientas que usan los juegos ----------
let despertar = null;
const vivo = p => { if (p !== partida) throw new Abortado(); };
function reloj(ms) {
  $('#reloj').innerHTML = ms ? `<i style="animation-duration:${ms}ms"></i>` : '';
  $('#reloj').classList.toggle('activo', !!ms);
}
// sigue: es la misma escena con algo cambiado, así que lo que ya estaba no vuelve a entrar.
function pinta(html, sigue = false) {
  const m = $('#mesa'); m.innerHTML = html; medidor.disconnect();
  const hay = !!m.querySelector('.escena'); m.classList.toggle('con-condesa', hay);
  document.body.classList.toggle('tapado', hay && m.children.length > 1 || !!m.querySelector('.puertas,.opciones,.camino,.salida,.cielo,.fichas,.grandes,.simbolo')); // los retratos se apagan si algo les queda encima
  m.querySelectorAll('.marco .trazos').forEach(s => s.parentElement.classList.toggle('tapado-ya', tapados.has(s.innerHTML)));
  m.classList.remove('entra'); ajusta(); for (const h of m.children) medidor.observe(h);
  m.classList.toggle('sigue', sigue);
  if (!nuevo && !sigue) m.classList.add('entra'); // si solo entró alguien, no se vuelve a animar todo
}
// Si algo no cabe (muchos jugadores, textos largos, TV chica), lo encoge hasta que quepa.
function ajusta() {
  const m = $('#mesa');
  const css = getComputedStyle(m), alto = m.clientHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom);
  for (let z = 1; z >= .5; z -= .05) {
    for (const h of m.children) h.style.zoom = z;
    m.style.gap = `${1.8 * z}rem`;
    // Se suma lo que mide cada parte (offsetHeight no incluye el zoom ni las animaciones).
    const usa = [...m.children].reduce((t, h) => t + h.offsetHeight * z, 0) + parseFloat(getComputedStyle(m).rowGap) * (m.children.length - 1);
    if (usa <= alto + 1 && m.scrollWidth <= m.clientWidth + 1) break;
  }
}
addEventListener('resize', ajusta);
// Las imágenes y las letras pueden terminar de cargar después: se vuelve a medir.
const medidor = new ResizeObserver(ajusta);
document.fonts?.ready.then(ajusta);
async function pausa(seg) {
  const p = partida; vivo(p);
  await new Promise(ok => { const t = setTimeout(ok, seg * 1000); despertar = () => { clearTimeout(t); ok(); }; });
  despertar = null; vivo(p);
}
// Una revelación por partes: f recibe t(segundos), que espera entre un paso y otro. Saltar va directo al resultado.
let prisa = null;
async function funcion(f) {
  const p = partida, yo = prisa = { ya: false };
  try { await f(async seg => { if (yo.ya) vivo(p); else await pausa(seg); }); } finally { if (prisa === yo) prisa = null; }
}
// No interrumpe a quien esté hablando (el botón Saltar sí).
async function hastaCallar() {
  const p = partida; vivo(p);
  await new Promise(ok => { despertar = () => { calla(); ok(); }; finDeVoz().then(ok); });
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
async function pedir({ quienes, vista, seg, validar = d => d, resto = MIRA, gracias = 'Esperando a los demás…', cadaUno = () => {}, robot, callado = false }) {
  const p = partida; vivo(p);
  const r = new Map();
  if (!quienes.length) return r;
  const ms = seg * 1000 * (lento ? 1.7 : 1);
  celulares(j => quienes.includes(j) ? vista(j) : resto);
  finFase = Date.now() + ms; reloj(ms); tictac(ms, callado);
  const turno = fase;
  for (const j of quienes.filter(esRobot)) {
    const v = vista(j);
    setTimeout(() => { if (esperando && fase === turno && !r.has(j.id)) aceptar(j, robot ? robot(j) : contesta(v)); }, 1200 + azar(3500));
  }
  await new Promise(ok => {
    // 1.5 s de gracia: el celular manda solo lo que esté escrito al llegar a cero.
    const t = setTimeout(ok, ms + 1500);
    const cerrar = () => { clearTimeout(t); ok(); };
    esperando = { r, quienes, validar, gracias, cadaUno, cerrar }; despertar = cerrar;
  });
  esperando = null; despertar = null; finFase = 0; reloj(0); tictac(); vivo(p);
  celulares(MIRA);
  return r;
}
// Saca n textos sin repetir los de partidas anteriores. Los de la familia van primero.
function sacar(banco, clave, n, propios = []) {
  let usados = new Set(guardado('usados-' + clave, [])); const ultimo = [...usados].at(-1); // para no empezar otra vuelta con el que acaba de salir
  const libres = a => mezclar(a.filter(x => !usados.has(x)));
  let s = [...libres(propios), ...libres(banco)].slice(0, n);
  if (s.length < n) { [...propios, ...banco].forEach(x => usados.delete(x)); s = [...s, ...mezclar(banco.filter(x => !s.includes(x))).sort((a, b) => (a === ultimo) - (b === ultimo))].slice(0, n); }
  s.forEach(x => usados.add(x)); guardar('usados-' + clave, [...usados]);
  return mezclar(s);
}
const persona = (j, c = '') => `<div class="persona ${c}" data-id="${esc(j.id)}">${bicho(j.av)}${apodo(j.nombre)}</div>`;
const M = {
  get jugadores() { return jugadores; }, pinta, pausa, pedir, celulares, sacar, suena, di, precargaVoz, hastaCallar, persona, funcion, efecto, redoble, pop,
  frases: () => guardado('mis-frases', []), trivia: () => guardado('mi-trivia', []), titulos: () => guardado('mis-titulos', []),
  marcaListo: j => document.querySelector(`#mesa .persona[data-id="${CSS.escape(j.id)}"]`)?.classList.replace('falta', 'listo'),
};

// ---------- Sala de espera ----------
function lobby() {
  if (partida) return;
  ponEscena(''); fondo('menu'); tictac();
  reloj(0);
  const url = new URL('./', location.href); url.search = '?sala=' + codigo;
  const q = qrcode(0, 'M'); q.addData(url.href); q.make();
  const n = jugadores.length;
  pinta(`<h1>${titulo('todos')}</h1>
  <div class="lobby"><div class="tarjeta qr">${q.createSvgTag({ cellSize: 4, margin: 0, scalable: true })}<b>${codigo}</b><small>Escanea con tu celular</small></div>
  <div class="gente">${Array.from({ length: MAX }, (_, i) => jugadores[i]
    ? `<button class="persona ${nuevo && nuevo !== jugadores[i].id ? 'quieta' : 'llega'}" style="--i:${i}" data-fuera="${esc(jugadores[i].id)}" title="Sacar a ${esc(jugadores[i].nombre)}">${bicho(jugadores[i].av)}${apodo(jugadores[i].nombre)}</button>`
    : `<div class="persona vacia">${dibujo('vela-off')}</div>`).join('')}</div>
  <div class="juegos">${Object.entries(JUEGOS).map(([k, g], i) => `<button class="juego ${'abc'[i]}" data-juego="${k}" ${n < g.min ? 'disabled' : ''}><b>${titulo(k)}</b><span>${g.lema}</span><em>${n < g.min ? `Falta${g.min - n > 1 ? 'n' : ''} ${g.min - n}` : '¡A jugar!'}</em>${k === 'vela' ? condesa(n < g.min ? 0 : 1) : k === 'obra' ? critico(n < g.min ? 0 : 1) : dibujo('chispa', 'mascota')}</button>`).join('')}</div></div>`);
  celulares(j => j === jefe()
    ? { tipo: 'opciones', titulo: '¿Qué jugamos?', nota: n < 2 ? 'Faltan más jugadores.' : 'Cuando estén todos, elige.', opciones: Object.entries(JUEGOS).filter(([, g]) => n >= g.min).map(([v, g]) => ({ v, t: g.nombre })) }
    : { tipo: 'espera', titulo: '¡Ya estás dentro!', texto: `${jefe()?.nombre} elige el juego.` });
}
let enJuego = null;
async function jugar(k) {
  if (partida || jugadores.length < JUEGOS[k].min) return;
  const p = partida = {}; enJuego = k; fondo(k);
  $('#b-saltar').hidden = $('#b-fin').hidden = false; $('#b-frases').hidden = $('#b-prueba').hidden = true;
  try { await JUEGOS[k].jugar(M); }
  catch (e) { if (!(e instanceof Abortado)) console.error(e); }
  if (partida === p || !partida) { partida = null; $('#b-saltar').hidden = $('#b-fin').hidden = true; $('#b-frases').hidden = $('#b-prueba').hidden = false; lobby(); }
}
// Un cuadro de Obra Maestra que no debería verse se tapa con un clic (y se destapa con otro).
$('#mesa').addEventListener('click', e => {
  const s = partida && e.target.closest('.marco')?.querySelector('.trazos'); if (!s) return;
  tapados.has(s.innerHTML) ? tapados.delete(s.innerHTML) : tapados.add(s.innerHTML); s.parentElement.classList.toggle('tapado-ya', tapados.has(s.innerHTML));
});
$('#mesa').addEventListener('click', e => {
  if (partida) return;
  const g = e.target.closest('[data-juego]'), f = e.target.closest('[data-fuera]');
  if (g) jugar(g.dataset.juego);
  const j = f && jugadores.find(x => x.id === f.dataset.fuera); if (!j) return;
  $('#g-quien').innerHTML = bicho(j.av) + `<b>${esc(j.nombre)}</b>`; $('#g-cambia').hidden = !esCera(j.av); $('#d-gente').showModal();
  $('#g-saca').onclick = () => { jugadores = jugadores.filter(x => x !== j); guardarSala(); $('#d-gente').close(); lobby(); };
  $('#g-cambia').onclick = () => { quitaCera(j); guardarSala(); $('#d-gente').close(); lobby(); };
});

// ---------- Botones ----------
const abreMenu = si => { $('#menu').hidden = !si; $('#b-menu').setAttribute('aria-expanded', si); };
$('#b-menu').onclick = () => abreMenu($('#menu').hidden);
addEventListener('click', e => { if (!e.target.closest('#menu,#b-menu') || e.target.closest('#b-frases,#b-temas,#b-musica,#b-prueba,#b-fin')) abreMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') abreMenu(false); });
$('#b-saltar').onclick = () => { if (prisa) prisa.ya = true; despertar?.(); };
$('#b-fin').onclick = () => { if (confirm('¿Terminar este juego y volver a la sala?')) { partida = null; despertar?.(); } };
$('#b-full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
const alterna = (b, v, t) => { b.setAttribute('aria-pressed', v); b.textContent = t; };
$('#b-voz').onclick = e => { ponVoz(!opciones.voz); di(PRESENTADOR.hola, 'chispa'); };
function ponVoz(si) { opciones.voz = si; if (!si) calla(); alterna($('#b-voz'), si, 'Voz: ' + (si ? 'sí' : 'no')); }
ponVoz(true);
$('#b-son').onclick = e => { opciones.sonido = !opciones.sonido; fondo(partida ? enJuego : 'menu'); alterna(e.target, opciones.sonido, 'Sonido: ' + (opciones.sonido ? 'sí' : 'no')); };
const pintaPropias = () => alterna($('#b-propias'), propias, 'Velas dibujadas: ' + (propias ? 'sí' : 'no'));
$('#b-propias').onclick = () => {
  propias = !propias; guardar('velas-propias', propias); pintaPropias(); if (propias) return;
  const antes = new Map(jugadores.map(j => [j.id, j.av])); jugadores.forEach(quitaCera); guardarSala(); difundir();
  if (!partida) return lobby();
  for (const j of jugadores) {
    const v = antes.get(j.id); if (v === j.av) continue;
    const suyas = ['', 'f', 'v'].map(k => urlCera(v, k));
    document.querySelectorAll('#mesa img.bicho').forEach(i => {
      const k = suyas.indexOf(i.src); if (k < 0 || !i.isConnected) return;
      const c = i.closest('.cuerpo'); if (c) c.outerHTML = encendido(j.av, +c.className.match(/v(\d)/)[1]); else i.outerHTML = bicho(j.av, k === 1);
    });
  }
}; pintaPropias();
const pintaLento = () => alterna($('#b-lento'), lento, 'Tiempo: ' + (lento ? 'con calma' : 'normal'));
$('#b-lento').onclick = () => { lento = !lento; guardar('lento', lento); pintaLento(); }; pintaLento();
$('#b-frases').onclick = () => {
  $('#t-frases').value = guardado('mis-frases', []).join('\n'); $('#t-trivia').value = guardado('mi-trivia', []).join('\n'); $('#t-titulos').value = guardado('mis-titulos', []).join('\n');
  $('#e-frases').textContent = ''; $('#d-frases').showModal();
};
// ---------- Paquetes ----------
$('#b-temas').onclick = () => {
  $('#l-temas').innerHTML = Object.entries(TEMAS).map(([j, g]) => `<fieldset><legend>${JUEGOS[j].nombre}</legend>${Object.entries(g).map(([k, x]) => `<label><input type="checkbox" data-tema="${j}.${k}" ${activo(j, k) ? 'checked' : ''}><span>${x.nombre}</span><small>${x.trivia ? `${x.trivia.length} preguntas` : x.titulos ? `${x.titulos.length} títulos` : `${x.frases?.length ?? 0} frases`}</small></label>`).join('')}</fieldset>`).join('');
  $('#e-temas').textContent = ''; $('#d-temas').showModal();
};
$('#l-temas').addEventListener('change', e => {
  const [j, k] = e.target.dataset.tema.split('.');
  if (!e.target.checked && !Object.keys(TEMAS[j]).some(x => x !== k && activo(j, x))) { e.target.checked = true; $('#e-temas').textContent = 'Deja al menos un paquete en cada juego.'; return; }
  prende(j, k, e.target.checked); $('#e-temas').textContent = '';
});
// ---------- Música ----------
const hayPista = async () => { for (const li of document.querySelectorAll('#d-musica [data-pista]')) { const p = await pista(li.dataset.pista); li.querySelector('span').textContent = p ? p.nombre : 'La del juego'; li.querySelector('[data-quita]').hidden = !p; } };
const callaMuestra = () => { oyePista(); document.querySelectorAll('[data-oye]').forEach(b => { b.textContent = 'Escuchar'; }); };
$('#d-musica').addEventListener('close', callaMuestra);
$('#b-musica').onclick = () => { $('#volumen').value = volumen(); $('#e-musica').textContent = fallaMusica ? 'La última vez el navegador no pudo tocar la canción. Prueba con un archivo MP3.' : ''; hayPista(); $('#d-musica').showModal(); };
$('#d-musica').addEventListener('change', async e => {
  const k = e.target.closest('[data-pista]')?.dataset.pista, f = e.target.files?.[0]; if (!k || !f) return;
  callaMuestra(); $('#e-musica').textContent = 'Guardando…';
  try { await guardaPista(k, f); $('#e-musica').textContent = 'Lista. Va a sonar cuando empiece el juego.'; }
  catch { $('#e-musica').textContent = 'No se pudo guardar. Revisa que haya espacio en la computadora y que la ventana no sea privada.'; }
  e.target.value = ''; hayPista(); if (partida) fondo(enJuego);
});
$('#d-musica').addEventListener('click', async e => { const k = e.target.closest('[data-quita]') && e.target.closest('[data-pista]').dataset.pista; if (k) { callaMuestra(); await quitaPista(k); hayPista(); if (partida) fondo(enJuego); } });
$('#d-musica').addEventListener('click', async e => {
  const b = e.target.closest('[data-oye]'); if (!b) return;
  const sonaba = b.textContent === 'Parar' && oyendo(); callaMuestra(); if (sonaba) return;
  try { await oyePista(b.closest('[data-pista]').dataset.pista); b.textContent = 'Parar'; $('#e-musica').textContent = ''; }
  catch { $('#e-musica').textContent = 'El navegador no puede tocar este archivo. Prueba con un MP3.'; }
});
$('#volumen').oninput = e => ponVolumen(Number(e.target.value));
// ---------- Pruebas ----------
const hayRobots = () => jugadores.some(esRobot);
$('#b-prueba').onclick = () => { $('#r-robots').textContent = hayRobots() ? 'Quitar jugadores falsos' : 'Agregar jugadores falsos'; $('#d-prueba').showModal(); };
$('#r-robots').onclick = () => {
  if (hayRobots()) jugadores = saca(jugadores);
  else { jugadores = mete(jugadores, NUM_BICHOS, Math.max(4, Math.min(MAX, jugadores.length + 3))); ponVoz(true); }
  guardarSala(); $('#d-prueba').close(); lobby();
};
$('#g-frases').onclick = () => {
  const lineas = s => $(s).value.split('\n').map(x => x.trim()).filter(Boolean);
  const t = lineas('#t-trivia').map(l => l.split('|').map(x => x.trim()));
  const malo = t.findIndex(p => p.length !== 5 || p.some(x => !x) || new Set(p.slice(1)).size !== 4);
  if (malo >= 0) { $('#e-frases').textContent = `Revisa la trivia número ${malo + 1}: necesita la pregunta, la respuesta correcta y tres incorrectas distintas, separadas con |.`; return; }
  guardar('mis-frases', lineas('#t-frases')); guardar('mis-titulos', lineas('#t-titulos')); guardar('mi-trivia', t.map(p => p.join('|')));
  $('#d-frases').close();
};
addEventListener('beforeunload', e => { if (partida) e.preventDefault(); });
montaEscenario(); precargar(); precargarDibujos();
lobby();
