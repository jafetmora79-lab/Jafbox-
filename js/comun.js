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
export const bicho = (i, fantasma = false) => `<img class="bicho" src="img/${i % NUM_BICHOS}${fantasma ? 'f' : ''}.webp" alt="${BICHOS[i % NUM_BICHOS]}" width="360" height="360" draggable="false" decoding="sync">`;
// Dónde está la mecha de cada uno: [% desde la izquierda, % desde abajo].
const MECHAS = [[53.1, 74.4], [50.6, 73.1], [50.6, 71.1], [52.8, 67.5], [48.6, 56.9], [50.3, 74.2], [34.2, 65.3], [49.7, 69.4]];
const FUEGO = '<svg class="fuego" viewBox="0 0 100 170" aria-hidden="true"><path class="borde" d="M52 6Q58 34 78 58 84 48 82 38 98 66 95 104 91 160 50 160 9 160 5 108 4 82 20 62 21 76 30 80 32 40 52 6z"/><path d="M53 58Q58 78 72 92 82 108 78 128 72 155 50 155 27 155 23 128 22 110 34 96 38 104 43 104 44 80 53 58z" fill="#ffc62e"/><path d="M50 104Q66 122 63 138 60 152 50 152 40 152 37 138 35 122 50 104z" fill="#fff6c9"/></svg>';
// Un personaje cuya llama es su vida: 2 grande, 1 chiquita, 0 apagada. «antes» anima el cambio.
export const encendido = (i, vidas, antes = vidas) => {
  const n = i % NUM_BICHOS, [x, y] = MECHAS[n], img = (k, c) => `<img class="bicho ${c}" src="img/${n}${k}.webp" alt="" width="360" height="360" draggable="false" decoding="sync">`;
  return `<div class="cuerpo v${vidas} ${antes > vidas ? 'baja' : ''}" role="img" aria-label="${BICHOS[n]}: ${['llama apagada', 'llama chica', 'llama grande'][vidas]}" style="--x:${x}%;--y:${y}%;--r:-${n * .37}s">${vidas ? img('v', '') : img('f', 'muerto')}${!vidas && antes ? img('v', 'vivo') : ''}${vidas || antes > vidas ? FUEGO : ''}</div>`;
};
// Le quita una vida a un personaje que ya está en pantalla, sin volver a dibujarlo: solo cambia la llama.
export function quitaVida(cuerpo, i, vidas) {
  if (!vidas) {
    cuerpo.querySelector('.bicho').classList.add('vivo');
    cuerpo.insertAdjacentHTML('afterbegin', `<img class="bicho muerto" src="img/${i % NUM_BICHOS}f.webp" alt="" width="360" height="360" draggable="false" decoding="sync">`);
  }
  cuerpo.classList.remove('v1', 'v2'); cuerpo.classList.add('v' + vidas, 'baja');
  cuerpo.setAttribute('aria-label', `${BICHOS[i % NUM_BICHOS]}: ${vidas ? 'llama chica' : 'llama apagada'}`);
}
// Se cargan desde el principio para que no parpadeen en plena partida.
export const precargar = () => BICHOS.forEach((_, i) => ['', 'f', 'v'].forEach(f => { new Image().src = `img/${i}${f}.webp`; }));
export const precargarDibujos = () => Object.keys(TAM).forEach(n => { new Image().src = `img/${n}.webp`; });

// Dibujos de los juegos: img/<nombre>.webp, con su tamaño para que nada brinque al cargar.
const TAM = {'condesa0': [229, 280], 'condesa1': [228, 280], 'condesa2': [229, 284], 'condesa3': [227, 284], 'vela': [186, 291], 'vela-off': [174, 291], 'puerta': [218, 261], 'puerta-abierta': [239, 278], 'polilla': [294, 226], 'luna': [235, 235], 'campana': [256, 256], 'sombrero': [252, 252], 'rosa': [260, 260], 'buho': [285, 285], 'llave': [263, 263], 'sol': [268, 286], 'papel': [180, 194], 'chispa': [190, 207], 'corona': [178, 182], 'risa': [198, 191], 'confeti': [172, 191]};
export const dibujo = (n, clase = '', alt = '') => `<img class="dibujo ${clase}" src="img/${n}.webp" alt="${alt}" width="${TAM[n][0]}" height="${TAM[n][1]}" draggable="false" decoding="sync">`;
// Caras de la condesa Penumbra: 0 aburrida, 1 con malas intenciones, 2 ofendida, 3 riéndose de ti.
export const condesa = (cara = 0) => dibujo('condesa' + cara, 'condesa', 'Condesa Penumbra');

// Títulos hechos con letras y dibujos propios.
const letras = (t, i = 0) => [...t].map(c => `<b style="--i:${i++}">${c === ' ' ? '&nbsp;' : c}</b>`).join('');
const TITULOS = {
  todos: ['Todos a Jugar', `${letras('T')}<b style="--i:1"><i class="ojazo"></i></b>${letras('d', 2)}<b style="--i:3"><i class="ojazo dos"></i></b>${letras('s a Jugar', 4)}`],
  chispa: ['Pura Chispa', `${letras('Pura Ch')}<b style="--i:7" class="punto">\u0131${dibujo('chispa')}</b>${letras('spa', 8)}`],
  vela: ['La Última Vela', `${letras('LA ÚLT')}<b style="--i:6">${dibujo('vela')}</b>${letras('MA VELA', 7)}`],
};
export const titulo = k => `<span class="logo logo-${k}" role="img" aria-label="${TITULOS[k][0]}"><span aria-hidden="true">${TITULOS[k][1]}</span></span>`;
// Nombre debajo de un personaje; los largos van en letra más chica para que se lean completos.
export const apodo = n => `<span${n.length > 8 ? ' class="largo"' : ''}>${esc(n)}</span>`;
