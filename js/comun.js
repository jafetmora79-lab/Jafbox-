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

// Ocho bichos de colores. Cada uno: nombre, piel, mejillas, orejas/cuernos y boca.
const BICHOS = [
  ['Gato',   '#f2603c', '#ffd34d', '<path d="M18 48 20 10 46 26zM82 48 80 10 54 26z"/>', '<path d="M42 66q4 6 8 0q4 6 8 0" class="l"/><path d="M12 60h14M12 68h13M88 60H74M88 68H75" class="l"/>'],
  ['Búho',   '#7a4fc4', '#5fe0c0', '<path d="M16 40 14 12 40 24zM84 40 86 12 60 24z"/>', '<path d="M44 58h12l-6 13z" fill="#ffb02e"/>'],
  ['Rana',   '#4bab3f', '#e9f25a', '<circle cx="30" cy="26" r="15"/><circle cx="70" cy="26" r="15"/>', '<path d="M28 64q22 20 44 0" class="l"/>'],
  ['Toro',   '#b8324a', '#ffa9c0', '<path d="M24 36Q2 30 8 8q8 14 28 14zM76 36Q98 30 92 8q-8 14-28 14z" fill="#fff3d6"/>', '<ellipse cx="50" cy="68" rx="19" ry="12" fill="#ffc9b8"/><path d="M43 67v3M57 67v3" class="l"/>'],
  ['Conejo', '#ec6fa8', '#fff0a8', '<ellipse cx="34" cy="18" rx="9" ry="20"/><ellipse cx="66" cy="18" rx="9" ry="20"/>', '<path d="M40 63q10 8 20 0" class="l"/><path d="M45 67h10v9H45z" fill="#fff" class="l"/>'],
  ['Perro',  '#d99527', '#7b3f14', '<path d="M22 28Q0 34 10 68q14 0 18-22zM78 28q22 6 12 40-14 0-18-22z" fill="#7b3f14"/>', '<ellipse cx="50" cy="60" rx="7" ry="5" fill="#22172b"/><path d="M50 65v5M38 69q12 8 24 0" class="l"/>'],
  ['Pez',    '#1f8fd1', '#ffcf3f', '<path d="M50 24 38 4h24zM14 56 0 40v32zM86 56l14-16v32z"/>', '<ellipse cx="50" cy="68" rx="8" ry="6" fill="#0c3e63"/>'],
  ['Cabra',  '#7f8f98', '#ffffff', '<path d="M34 30Q18 22 24 2q6 14 20 24zM66 30Q82 22 76 2q-6 14-20 24z" fill="#4c3a2b"/>', '<path d="M42 64q8 6 16 0" class="l"/><path d="M42 84q8 26 16 0z" fill="#fff"/>'],
];
export const NUM_BICHOS = BICHOS.length;
export const nombreBicho = i => BICHOS[i][0];
export function bicho(i, triste = false) {
  const [n, piel, mancha, orejas, boca] = BICHOS[i % BICHOS.length];
  const ojos = triste
    ? '<path d="m29 42 10 10m0-10L29 52M61 42l10 10m0-10L61 52" class="l"/>'
    : '<circle cx="34" cy="47" r="9" fill="#fff"/><circle cx="66" cy="47" r="9" fill="#fff"/><circle cx="36" cy="48" r="4.5" fill="#22172b"/><circle cx="64" cy="48" r="4.5" fill="#22172b"/>';
  return `<svg class="bicho" viewBox="0 -4 100 104" role="img" aria-label="${n}"><g fill="${piel}">${orejas}</g><path d="M50 20c26 0 37 17 37 38S72 92 50 92 13 79 13 58s11-38 37-38z" fill="${piel}"/><g fill="${mancha}" opacity=".75"><ellipse cx="22" cy="64" rx="6" ry="4"/><ellipse cx="78" cy="64" rx="6" ry="4"/></g>${ojos}${boca}</svg>`;
}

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
