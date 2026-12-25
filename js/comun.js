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

// Ocho bichos de colores. Cada uno: nombre, piel, manchas, orejas/cuernos y boca.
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
  return `<svg class="bicho" viewBox="0 -4 100 104" role="img" aria-label="${n}"><g fill="${piel}">${orejas}</g><path d="M50 20c26 0 37 17 37 38S72 92 50 92 13 79 13 58s11-38 37-38z" fill="${piel}"/><g fill="${mancha}"><circle cx="50" cy="29" r="4"/><circle cx="40" cy="33" r="2.5"/><circle cx="60" cy="33" r="2.5"/><circle cx="22" cy="64" r="3.5"/><circle cx="78" cy="64" r="3.5"/><circle cx="26" cy="73" r="2.5"/><circle cx="74" cy="73" r="2.5"/></g>${ojos}${boca}</svg>`;
}

// Doña Remedios: la señora que organiza el velorio.
export const DONA = `<svg class="dona" viewBox="0 0 200 240" aria-hidden="true">
<path d="M100 8C48 8 34 60 30 120L10 240h180l-20-120C166 60 152 8 100 8z" fill="#191022"/>
<path d="M100 34c-30 0-42 22-42 52s16 52 42 52 42-22 42-52-12-52-42-52z" fill="#c9a58e"/>
<path d="M58 78c2-30 18-46 42-46s40 16 42 46c-16-22-28-26-42-26s-26 4-42 26z" fill="#d9d4de"/>
<g fill="none" stroke="#191022" stroke-width="3.5" stroke-linecap="round"><circle cx="81" cy="86" r="13"/><circle cx="119" cy="86" r="13"/><path d="M94 86h12M84 117q18 9 34-3M70 66l18 3M130 64l-18 6"/></g>
<circle class="ojo" cx="83" cy="87" r="4.5" fill="#ffb347"/><circle class="ojo" cx="121" cy="87" r="4.5" fill="#ffb347"/>
<path d="M34 170q66 34 132 0" fill="none" stroke="#54405f" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>
<path d="M76 184h42l-5 34H81z" fill="#e8e2d2"/><path d="M118 192q16 0 12 13-4 9-15 6" fill="none" stroke="#e8e2d2" stroke-width="5"/>
<path class="vapor" d="M90 178q-6-8 0-15t0-15M104 178q-6-8 0-15t0-15" fill="none" stroke="#e8e2d2" stroke-width="3" stroke-linecap="round" opacity=".55"/></svg>`;
