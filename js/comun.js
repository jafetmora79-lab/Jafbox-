export const $ = s => document.querySelector(s);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const azar = n => Math.floor(Math.random() * n);
export const uno = a => a[azar(a.length)];
export function mezclar(a) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = azar(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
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
export const bicho = (i, fantasma = false) => `<img class="bicho" src="img/${i % NUM_BICHOS}${fantasma ? 'f' : ''}.webp" alt="${BICHOS[i % NUM_BICHOS]}" width="360" height="360" draggable="false">`;
// Se cargan desde el principio para que no parpadeen en plena partida.
export const precargar = () => BICHOS.forEach((_, i) => ['', 'f'].forEach(f => { new Image().src = `img/${i}${f}.webp`; }));

// La condesa Penumbra: el fantasma más dramático de la mansión.
export const CONDESA = `<svg class="condesa" viewBox="0 0 200 240" aria-hidden="true">
<path d="M100 120C52 120 34 170 28 240q12-9 24 0 12-9 24 0 12-9 24 0 12-9 24 0 12-9 24 0 12-9 24 0c-6-70-24-120-72-120z" fill="#6b5bb8"/>
<path d="M58 150 38 92l44 30zM142 150l20-58-44 30z" fill="#3b2d78"/>
<path d="M100 2C62 2 54 34 60 72h80C146 34 138 2 100 2z" fill="#f3efff"/><path d="M82 10q-12 24-8 54M100 6v50M118 10q12 24 8 54" fill="none" stroke="#c9bff0" stroke-width="4" stroke-linecap="round"/>
<ellipse cx="100" cy="84" rx="35" ry="41" fill="#cfd8ff"/><path d="M66 74q8-28 34-28t34 28q-16-14-34-14T66 74z" fill="#f3efff"/>
<path d="M77 70q8-7 16-2M107 68q8-5 16 2" fill="none" stroke="#2b2150" stroke-width="3.5" stroke-linecap="round"/>
<circle class="ojo" cx="86" cy="82" r="5.5" fill="#2b2150"/><circle class="ojo" cx="114" cy="82" r="5.5" fill="#2b2150"/>
<path d="M86 101q14 13 28 0z" fill="#d8416b"/><circle cx="118" cy="96" r="2.2" fill="#2b2150"/>
<circle cx="100" cy="142" r="8" fill="#ffcb3d" stroke="#2b2150" stroke-width="3"/>
<path d="M150 178h16v42h-16z" fill="#f4e7c6"/><path class="fuego" d="M158 146q15 18 0 30-15-12 0-30z" fill="#ffb02e"/></svg>`;
