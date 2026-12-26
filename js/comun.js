import { esCera, urlCera, mechaCera } from './cerita.js';

export const $ = s => document.querySelector(s);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const azar = n => Math.floor(Math.random() * n);
export const uno = a => a[azar(a.length)];
export function mezclar(a) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = azar(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
// Sube un número en pantalla de a hasta b.
export function cuenta(el, a, b, ms = 500, ver = n => n) {
  const t0 = performance.now(), paso = t => { const p = Math.min(1, (t - t0) / ms); el.textContent = ver(p < 1 ? Math.round(a + (b - a) * p) : b); if (p < 1 && el.isConnected) requestAnimationFrame(paso); };
  if (document.hidden) el.textContent = ver(b); else requestAnimationFrame(paso);
}
// Para comparar respuestas sin importar tildes, mayúsculas ni signos.
export const plano = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();

export async function pantallaDespierta() {
  try { await navigator.wakeLock?.request('screen'); } catch { /* no es indispensable */ }
}

// Ocho criaturas de cera a medio derretir. Dibujos: img/N.webp (viva) e img/Nf.webp (fantasma, sin llama).
const BICHOS = ['Torcido', 'Al Revés', 'Hueco', 'Antenas', 'Charco', 'Dientes', 'Dos Opiniones', 'Patas'];
export const NUM_BICHOS = BICHOS.length;
export const nombreBicho = i => BICHOS[i];
// Un personaje es un número (los del juego) o un texto (la vela que alguien dibujó, ver cerita.js). modo: '', 'f' fantasma o 'v' sin llama.
const cara = (i, modo) => esCera(i) ? urlCera(i, modo) : `img/${i % NUM_BICHOS}${modo}.webp`;
const quienEs = i => esCera(i) ? 'Vela dibujada a mano' : BICHOS[i % NUM_BICHOS], turnoDe = i => esCera(i) ? i.length % NUM_BICHOS : i % NUM_BICHOS;
export const bicho = (i, fantasma = false) => `<img class="bicho" src="${cara(i, fantasma ? 'f' : '')}" alt="${quienEs(i)}" width="360" height="360" draggable="false" decoding="sync">`;
// Dónde está la mecha de cada uno: [% desde la izquierda, % desde abajo].
const MECHAS = [[53.1, 74.4], [50.6, 73.1], [50.6, 71.1], [52.8, 67.5], [48.6, 56.9], [50.3, 74.2], [34.2, 65.3], [49.7, 69.4]];
const FUEGO = '<svg class="fuego" viewBox="0 0 100 170" aria-hidden="true"><path class="borde" d="M52 6Q58 34 78 58 84 48 82 38 98 66 95 104 91 160 50 160 9 160 5 108 4 82 20 62 21 76 30 80 32 40 52 6z"/><path d="M53 58Q58 78 72 92 82 108 78 128 72 155 50 155 27 155 23 128 22 110 34 96 38 104 43 104 44 80 53 58z" fill="#ffc62e"/><path d="M50 104Q66 122 63 138 60 152 50 152 40 152 37 138 35 122 50 104z" fill="#fff6c9"/></svg>';
// Un personaje cuya llama es su vida: 2 grande, 1 chiquita, 0 apagada. «antes» anima el cambio.
export const encendido = (i, vidas, antes = vidas) => {
  const [x, y] = esCera(i) ? mechaCera(i) : MECHAS[i % NUM_BICHOS], img = (k, c) => `<img class="bicho ${c}" src="${cara(i, k)}" alt="" width="360" height="360" draggable="false" decoding="sync">`;
  return `<div class="cuerpo v${vidas} ${antes > vidas ? 'baja' : ''}" role="img" aria-label="${quienEs(i)}: ${['llama apagada', 'llama chica', 'llama grande'][vidas]}" style="--x:${x}%;--y:${y}%;--r:-${turnoDe(i) * .37}s">${vidas ? img('v', '') : img('f', 'muerto')}${!vidas && antes ? img('v', 'vivo') : ''}${vidas || antes > vidas ? FUEGO : ''}</div>`;
};
// Le quita una vida a un personaje que ya está en pantalla, sin volver a dibujarlo: solo cambia la llama.
export function quitaVida(cuerpo, i, vidas) {
  if (!vidas) {
    cuerpo.querySelector('.bicho').classList.add('vivo');
    cuerpo.insertAdjacentHTML('afterbegin', `<img class="bicho muerto" src="${cara(i, 'f')}" alt="" width="360" height="360" draggable="false" decoding="sync">`);
  }
  cuerpo.classList.remove('v1', 'v2'); cuerpo.classList.add('v' + vidas, 'baja');
  cuerpo.setAttribute('aria-label', `${quienEs(i)}: ${vidas ? 'llama chica' : 'llama apagada'}`);
}
// Se cargan desde el principio para que no parpadeen en plena partida.
export const precargar = () => BICHOS.forEach((_, i) => ['', 'f', 'v'].forEach(f => { new Image().src = `img/${i}${f}.webp`; }));
export const precargarDibujos = () => Object.keys(TAM).forEach(n => { new Image().src = `img/${n}.webp`; });

// Dibujos de los juegos: img/<nombre>.webp, con su tamaño para que nada brinque al cargar.
const TAM = {'condesa0': [229, 280], 'condesa1': [228, 280], 'condesa2': [229, 284], 'condesa3': [227, 284], 'vela': [186, 291], 'vela-off': [174, 291], 'puerta': [218, 261], 'puerta-abierta': [239, 278], 'polilla': [294, 226], 'luna': [235, 235], 'campana': [256, 256], 'sombrero': [252, 252], 'rosa': [260, 260], 'buho': [285, 285], 'llave': [263, 263], 'sol': [268, 286], 'papel': [180, 194], 'chispa': [190, 207], 'corona': [178, 182], 'risa': [198, 191], 'confeti': [172, 191]};
export const dibujo = (n, clase = '', alt = '') => `<img class="dibujo ${clase}" src="img/${n}.webp" alt="${alt}" width="${TAM[n][0]}" height="${TAM[n][1]}" draggable="false" decoding="sync">`;
// Caras de la condesa Penumbra: 0 aburrida, 1 con malas intenciones, 2 ofendida, 3 riéndose de ti.
export const condesa = (cara = 0) => dibujo('condesa' + cara, 'condesa', 'Condesa Penumbra');

// Baltasar Barniz, el crítico: una vela alta, con boina y monóculo. 0 aburrido, 1 desconfiado, 2 horrorizado, 3 satisfecho.
const L = 'stroke="#22172b" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"';
export const critico = (cara = 0) => {
  const abre = [.05, .3, 1, -.05][cara], ojo = (x, r) => `<circle cx="${x}" cy="118" r="${r}" fill="#fffdf6" ${L}/><circle cx="${x + [3, 6, 0, 0][cara]}" cy="${118 + [5, 1, 0, 3][cara]}" r="${r * (cara === 2 ? .26 : .42)}" fill="#22172b"/>${cara === 2 ? '' : `<path d="M${x - r} ${118 + r * abre - r * .1}A${r} ${r} 0 0 1 ${x + r} ${118 + r * abre - r * .1}z" fill="#d9b98c" ${L} stroke-width="5"/>`}`;
  return `<svg class="condesa critico" viewBox="0 0 240 290" width="240" height="290" role="img" aria-label="Baltasar Barniz, crítico de arte">
<path d="M34 292Q30 226 78 212H162Q210 226 206 292z" fill="#2e6f6a" ${L}/><path d="M92 214 120 292 148 214z" fill="#fffdf6" ${L}/>
<path d="M66 82Q62 60 120 60T174 82L178 176Q184 196 170 200 162 202 160 190 156 214 142 212 132 210 130 196 124 222 110 220 98 216 98 198 92 208 82 204 70 200 70 184 60 188 60 172z" fill="#f3dcb2" ${L}/>
<path d="M156 78Q168 80 168 96L171 170Q172 186 166 190 160 180 160 160z" fill="#dcb887"/><path d="M80 92Q78 120 80 142" stroke="#fff6e0" stroke-width="8" stroke-linecap="round" fill="none"/>
<path d="M58 74Q30 66 40 46 54 18 118 22 196 20 206 50 212 74 180 78 120 66 58 74z" fill="#a8323e" ${L}/><path d="M58 50Q72 34 104 33" stroke="#d9636b" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M122 24q-4-8 0-14" fill="none" ${L}/>
<g class="chisma"><path d="M122 12Q108-4 122-22 138-4 122 12z" fill="#ff9d2e" ${L} stroke-width="5"/><path d="M122 8q-6-8 0-16 7 8 0 16z" fill="#fff3b5"/></g>
${ojo(94, 17)}${ojo(146, 21)}<circle cx="146" cy="118" r="26" fill="none" stroke="#22172b" stroke-width="11"/><circle cx="146" cy="118" r="26" fill="none" stroke="#ffcb3d" stroke-width="5"/><path d="M170 128q14 34 2 76" fill="none" stroke="#ffcb3d" stroke-width="4"/>
<path d="${['M76 92 108 94M128 86 166 82', 'M76 94 108 100M126 78Q146 64 168 74', 'M74 84Q90 74 108 84M126 80Q146 68 170 78', 'M76 90Q92 80 110 90M126 82Q146 72 168 82'][cara]}" fill="none" ${L} stroke-width="8"/>
<path d="M118 124Q104 142 116 148 126 150 130 142" fill="#e8c896" ${L} stroke-width="5"/>
<path d="M120 158Q104 146 86 156 74 164 66 152 66 172 84 172 106 174 120 162 134 174 156 172 176 170 174 150 166 164 154 156 136 146 120 158z" fill="#4a2a1c" ${L} stroke-width="5"/>
${['<path d="M106 184h28" fill="none" ' + L + '/>', '<path d="M106 186q14-6 28 2" fill="none" ' + L + '/>', '<ellipse cx="120" cy="188" rx="13" ry="12" fill="#5b1b2a" ' + L + '/>', '<path d="M102 180q18 16 36 0" fill="none" ' + L + '/>'][cara]}
<path d="M120 236 84 218v38zM120 236 156 218v38z" fill="#ffcb3d" ${L}/><circle cx="120" cy="237" r="9" fill="#f28c28" ${L}/></svg>`;
};

// Títulos hechos con letras y dibujos propios.
const letras = (t, i = 0) => [...t].map(c => `<b style="--i:${i++}">${c === ' ' ? '&nbsp;' : c}</b>`).join('');
const TITULOS = {
  todos: ['Todos a Jugar', `${letras('T')}<b style="--i:1"><i class="ojazo"></i></b>${letras('d', 2)}<b style="--i:3"><i class="ojazo dos"></i></b>${letras('s a Jugar', 4)}`],
  chispa: ['Pura Chispa', `${letras('Pura Ch')}<b style="--i:7" class="punto">\u0131${dibujo('chispa')}</b>${letras('spa', 8)}`],
  obra: ['Obra Maestra', `<b style="--i:0" class="oval"><i class="ojazo"></i></b>${letras('bra Maestra', 1)}`],
  vela: ['La Última Vela', `${letras('LA ÚLT')}<b style="--i:6">${dibujo('vela')}</b>${letras('MA VELA', 7)}`],
};
export const titulo = k => `<span class="logo logo-${k}" role="img" aria-label="${TITULOS[k][0]}"><span aria-hidden="true">${TITULOS[k][1]}</span></span>`;
// Nombre debajo de un personaje; los largos van en letra más chica para que se lean completos.
export const apodo = n => `<span${n.length > 8 ? ' class="largo"' : ''}>${esc(n)}</span>`;
