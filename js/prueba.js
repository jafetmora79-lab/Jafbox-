// Laboratorio: escuchar voces y efectos, y repasar todos los textos.
import { $, esc, plano } from './comun.js';
import { opciones, NOTAS, suena, di, habla, calla, finDeVoz, ambiente, hayTormenta, despiertaAudio, voces, ajustesVoz, guardaVoz, VOZ_BASE } from './audio.js';
import { dicho, grabada, sinNombre } from './voces.js';
import { montaEscenario } from './escenario.js';
import { CONDESA, PULLAS, PRESENTADOR, A_VOTAR, INTROS_VELA, INTROS_CHISPA, FRASES, VERDAD, CRITICO, INTROS_OBRA, VOTA_OBRA, OPINA } from './contenido.js';
import { TEMAS } from './temas.js';
import { PAQUETES } from './paquetes.js';

opciones.voz = true;
addEventListener('pointerdown', despiertaAudio); addEventListener('click', despiertaAudio);
const ejemplo = t => t.replaceAll('{nombres}', 'Ana y Leo').replaceAll('{n}', '7').replaceAll('{jugador}', 'Ana').replace(/<[^>]+>/g, '');

// Cada texto: [lo que se lee y se oye, nota opcional]
const partes = a => a.flatMap(l => l.split('|')).map((t, i) => [t, (i % 2 ? 'reglas ' : 'saludo ') + (1 + (i >> 1))]);
const GRUPOS = {
  'Inicios condesa': ['condesa', partes(INTROS_VELA)],
  'Inicios presentador': ['chispa', partes(INTROS_CHISPA)],
  'Condesa': ['condesa', Object.entries(CONDESA).map(([k, t]) => [ejemplo(t), k, dicho(k, 7)])],
  'Burlas': ['condesa', PULLAS.map(t => [t])],
  ...Object.fromEntries(Object.entries(PAQUETES).map(([k, g]) => ['Comentarios ' + k, ['condesa', Object.entries(g).flatMap(([m, a]) => a.map(t => [ejemplo(t), m, sinNombre(t)]))]])),
  'Presentador': ['chispa', [...Object.values(PRESENTADOR), ...A_VOTAR].map(t => [t])],
  ...Object.fromEntries(Object.values(TEMAS.chispa).flatMap(x => [
    ['Frases: ' + x.nombre, ['chispa', (x.frases ?? []).map(t => [ejemplo(t), t.includes('{jugador}') ? 'usa el nombre de un jugador' : '', sinNombre(t)])]],
    ['Palabras: ' + x.nombre, ['chispa', (x.palabras ?? []).map(t => [t])]],
    ['Refranes: ' + x.nombre, ['chispa', (x.refranes ?? []).map(t => [t])]]])),
  ...Object.fromEntries(Object.values(TEMAS.vela).map(x => ['Trivia: ' + x.nombre, ['condesa', x.trivia.map(l => { const [p, ok, ...mal] = l.split('|'); return [p, `${ok} (correcta) · ${mal.join(' · ')}`]; })]])),
  'Inicios crítico': ['critico', partes(INTROS_OBRA)],
  'Crítico': ['critico', [...Object.values(CRITICO), ...VOTA_OBRA].map(t => [t])],
  'Críticas': ['critico', OPINA.map(t => [t])],
  ...Object.fromEntries(Object.values(TEMAS.obra).flatMap(x => [['Títulos: ' + x.nombre, ['critico', (x.titulos ?? []).map(t => [ejemplo(t), t.includes('{jugador}') ? 'usa el nombre de un jugador' : '', sinNombre(t)])]], ['Gran sala: ' + x.nombre, ['critico', (x.finales ?? []).map(t => [t])]]])),
  'Verdadero o falso': ['condesa', VERDAD.map(l => [l.slice(2), l[0] === 'V' ? 'Verdadero' : 'Falso'])],
};
for (const k in GRUPOS) if (!GRUPOS[k][1].length) delete GRUPOS[k];
let grupo = 'Condesa', corrida = 0;

// ---------- Voz ----------
const RANGOS = ['condesaTono', 'condesaRitmo', 'normalTono', 'normalRitmo'];
function pintaVoz() {
  const a = ajustesVoz(), v = voces();
  $('#sin-voz').hidden = v.length > 0;
  $('#voz').innerHTML = `<option value="">Automática</option>${v.map(x => `<option value="${esc(x.name)}">${esc(x.name)} (${esc(x.lang)})</option>`).join('')}`;
  $('#voz').value = v.some(x => x.name === a.nombre) ? a.nombre : '';
  for (const k of RANGOS) { const r = document.getElementById(k); r.value = a[k]; r.parentElement.querySelector('output').textContent = Number(a[k]).toFixed(2); }
}
window.speechSynthesis?.addEventListener?.('voiceschanged', pintaVoz);
const cambia = (k, v) => { guardaVoz({ ...ajustesVoz(), [k]: v }); pintaVoz(); };
$('#voz').onchange = e => cambia('nombre', e.target.value);
for (const k of RANGOS) document.getElementById(k).oninput = e => cambia(k, Number(e.target.value));
$('#base').onclick = () => { guardaVoz(VOZ_BASE); pintaVoz(); };
// Cada toque dice una frase grabada distinta.
const MUESTRAS = { condesa: [INTROS_VELA[0].split('|')[0], ...PULLAS], chispa: [INTROS_CHISPA[0].split('|')[0], ...A_VOTAR, PRESENTADOR.chispazo], critico: [INTROS_OBRA[0].split('|')[0], ...OPINA] }, vuelta = { condesa: 0, chispa: 0, critico: 0 };
document.querySelectorAll('[data-graba]').forEach(b => { b.onclick = () => { corrida++; const q = b.dataset.graba, m = MUESTRAS[q]; di(m[vuelta[q]++ % m.length], q); }; });
document.querySelectorAll('[data-prueba]').forEach(b => { b.onclick = () => { corrida++; calla(); b.dataset.prueba ? habla(INTROS_VELA[0].split('|')[0], 'condesa') : habla(FRASES[0]); }; });

// ---------- Sonidos ----------
const NOMBRES = { entra: 'Entra un jugador', listo: 'Respuesta lista', pregunta: 'Pregunta nueva', bien: 'Acierto', mal: 'Fallo', tic: 'Símbolo', final: 'Ganador' };
$('#sonidos').innerHTML = Object.keys(NOTAS).map(k => `<button data-s="${k}">${NOMBRES[k] ?? k}</button>`).join('') + '<button id="tormenta" aria-pressed="false">Tormenta</button>';
$('#sonidos').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  despiertaAudio();
  if (b.dataset.s) suena(b.dataset.s);
  else { ambiente(!hayTormenta()); b.setAttribute('aria-pressed', hayTormenta()); }
};

// ---------- Textos ----------
function pintaLista() {
  const [quien, textos] = GRUPOS[grupo], q = plano($('#busca').value);
  const ver = textos.map((t, i) => [t, i]).filter(([t]) => !q || plano(t.join(' ')).includes(q));
  $('#grupos').innerHTML = Object.entries(GRUPOS).map(([k, g]) => `<button data-g="${k}" aria-pressed="${k === grupo}">${k} (${g[1].length})</button>`).join('');
  $('#cuenta').textContent = ver.length ? '' : textos.length ? 'Nada coincide con la búsqueda.' : 'Esta lista todavía está vacía.';
  $('#lista').innerHTML = ver.map(([[t, nota, oye = t], i]) => `<li value="${i + 1}" data-i="${i}"><button aria-label="Escuchar: ${esc(t)}">Oír</button><div>${esc(t)}${nota ? `<small>${esc(nota)}</small>` : ''}${quien && !grabada(oye, quien) ? '<small class="falta">Sin grabar: usa la voz del navegador</small>' : ''}</div></li>`).join('');
}
$('#grupos').onclick = e => { const b = e.target.closest('[data-g]'); if (b) { corrida++; calla(); grupo = b.dataset.g; pintaLista(); } };
$('#busca').oninput = () => { corrida++; pintaLista(); };
const marca = li => { document.querySelectorAll('#lista .suena').forEach(x => x.classList.remove('suena')); li?.classList.add('suena'); };
async function lee(li) { const [quien, textos] = GRUPOS[grupo]; marca(li); const [t, , oye = t] = textos[li.dataset.i]; di(t, quien, [oye]); await finDeVoz(); }
$('#lista').onclick = async e => { const li = e.target.closest('button')?.closest('li'); if (li) { const c = ++corrida; await lee(li); if (c === corrida) marca(); } };
$('#todo').onclick = async () => {
  const c = ++corrida;
  for (const li of [...document.querySelectorAll('#lista li')]) {
    li.scrollIntoView({ block: 'center', behavior: 'smooth' });
    await lee(li); if (c !== corrida) return;
    await new Promise(ok => setTimeout(ok, 400)); if (c !== corrida) return;
  }
  marca();
};
$('#calla').onclick = () => { corrida++; calla(); marca(); };
montaEscenario(); pintaVoz(); pintaLista();
