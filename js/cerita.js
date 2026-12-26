// Las velas que dibuja cada quien. Se guardan como texto corto y aquí se colorean igual que las del juego.
// Formato: ~color, llama . contorno . ojos . boca — cada punto son tres letras, en un cuadro de 360×360.
import { ABC, curva } from './trazos.js';

const L = 360, BASE = 350, TECHO = 96;
export const TINTES = [['#ffb51c', 'Mostaza'], ['#ff7d1a', 'Naranja'], ['#e0304a', 'Rojo'], ['#f77fae', 'Rosa'], ['#9b62d9', 'Morado'], ['#6fbdf2', 'Celeste'], ['#17b39c', 'Turquesa'], ['#9ccf1d', 'Verde'], ['#f1dfba', 'Crema'], ['#5a5866', 'Carbón']];
export const RADIOS = [13, 20, 28], MAX_OJOS = 5, MIRADAS = ['Normal', 'Aburrido', 'Espantado', 'De lado', 'Enojado'];
const P = '[\\w-]{3}', FORMA = new RegExp(`^~\\d${P}\\.(${P}){8,110}\\.([0-4][0-2]${P}){1,${MAX_OJOS}}\\.((${P}){1,50}(,(${P}){1,50}){0,3})?$`);

const acota = v => Math.max(0, Math.min(511, Math.round(v)));
const punto = ([x, y]) => { const n = acota(x) << 9 | acota(y); return ABC[n >> 12] + ABC[n >> 6 & 63] + ABC[n & 63]; };
const puntos = s => (s.match(/.{3}/g) ?? []).map(t => { const n = ABC.indexOf(t[0]) << 12 | ABC.indexOf(t[1]) << 6 | ABC.indexOf(t[2]); return [n >> 9, n & 511]; });
export const guardaCera = v => `~${v.tinte}${punto(v.llama)}.${v.cuerpo.map(punto).join('')}.${v.ojos.map(o => `${o.m}${o.t}${punto(o.p)}`).join('')}.${v.boca.map(b => b.map(punto).join('')).join(',')}`;
export function abreCera(s) {
  const [a, c, o, b] = s.slice(1).split('.');
  return { tinte: +a[0], llama: puntos(a.slice(1))[0], cuerpo: puntos(c), ojos: (o.match(/.{5}/g) ?? []).map(t => ({ m: +t[0], t: +t[1], p: puntos(t.slice(2))[0] })), boca: b ? b.split(',').map(puntos) : [] };
}
export const esCera = s => typeof s === 'string' && s.length < 1300 && FORMA.test(s);

// ---------- Contorno ----------
const caja = p => { const x = p.map(q => q[0]), y = p.map(q => q[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
const area = p => p.reduce((s, [x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * y; }, 0) / 2;
// n puntos a la misma distancia sobre el contorno cerrado.
function reparte(p, n) {
  const c = [...p, p[0]], l = [0]; for (let i = 1; i < c.length; i++) l.push(l[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
  const r = []; let k = 1;
  for (let i = 0; i < n; i++) { const d = l.at(-1) * i / n; while (l[k] < d) k++; const f = (d - l[k - 1]) / (l[k] - l[k - 1] || 1); r.push([c[k - 1][0] + (c[k][0] - c[k - 1][0]) * f, c[k - 1][1] + (c[k][1] - c[k - 1][1]) * f]); }
  return r;
}
// Del trazo del dedo a un contorno limpio, centrado y parado en el suelo. null si es muy chico.
export function limpiaContorno(p) {
  const [x0, y0, x1, y1] = caja(p), w = x1 - x0, h = y1 - y0;
  if (p.length < 8 || w < 60 || h < 60 || Math.abs(area(p)) < w * h * .22) return null;
  let r = reparte(p, 84); // quita el temblor de la mano
  for (let k = 0; k < 2; k++) r = r.map((q, i) => [0, 1].map(e => (r[(i + 83) % 84][e] + 2 * q[e] + r[(i + 1) % 84][e]) / 4));
  if (area(r) < 0) r.reverse(); // siempre en el mismo sentido
  const [a, b, c, d] = caja(r), s = Math.min(312 / (c - a), (BASE - TECHO) / (d - b));
  return r.map(([x, y]) => [Math.round(L / 2 + (x - (a + c) / 2) * s), Math.round(BASE - (d - y) * s)]);
}
// Hacia dónde mira el borde en cada punto (hacia afuera).
const normal = (p, i) => { const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, (a[0] - b[0]) / l]; };
export const cima = p => p.reduce((m, q) => q[1] < m[1] ? q : m);
// El punto del borde más cercano donde se puede parar una mecha.
export const pegaLlama = (p, [x, y]) => p.filter((_, i) => normal(p, i)[1] < -.35).reduce((m, q) => Math.hypot(q[0] - x, q[1] - y) < Math.hypot(m[0] - x, m[1] - y) ? q : m, cima(p));
export const dentro = (p, [x, y]) => p.reduce((s, [a, b], i) => { const [c, d] = p[(i + 1) % p.length]; return (b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a ? !s : s; }, false);
const cierra = p => { const m = p.map((q, i) => { const r = p[(i + 1) % p.length]; return [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2]; }), f = q => q.map(n => +n.toFixed(1)).join(' '); return `M${f(m.at(-1))}` + p.map((q, i) => `Q${f(q)} ${f(m[i])}`).join('') + 'z'; };

// ---------- Filtro ----------
// Reconoce la silueta vulgar de siempre, parada, acostada o de cabeza: un tronco largo y parejo con dos bultos en la punta.
// No es infalible: por eso la TV también puede cambiar la vela de alguien.
export function vulgar(p) {
  if (p.length < 6) return false;
  for (let g = 0; g < 360; g += 15) {
    const co = Math.cos(g * Math.PI / 180), se = Math.sin(g * Math.PI / 180), q = reparte(p, 160).map(([x, y]) => [x * co - y * se, x * se + y * co]), [x0, y0, x1, y1] = caja(q), H = y1 - y0, N = 40;
    if (H < (x1 - x0) * .92) continue;
    const filas = Array.from({ length: N }, (_, k) => {
      const y = y0 + H * (k + .5) / N, c = []; q.forEach(([a, b], i) => { const [d, e] = q[(i + 1) % q.length]; if ((b > y) !== (e > y)) c.push(a + (d - a) * (y - b) / (e - b)); });
      c.sort((a, b) => a - b); const t = []; for (let i = 0; i + 1 < c.length; i += 2) t.push([c[i], c[i + 1]]); return t.filter(([a, b]) => b - a > H * .015);
    }), ancho = filas.map(f => f.length ? f.at(-1)[1] - f[0][0] : 0);
    // El tronco: desde la punta, mientras el ancho no cambie mucho.
    const w = [...ancho.slice(4, 12)].sort((a, b) => a - b)[4]; let fin = 4; while (fin < N && filas[fin].length === 1 && ancho[fin] < w * 1.4 && ancho[fin] > w * .6) fin++;
    if (fin < 13 || w * 2 > H || fin / N * H < w) continue;
    const bulto = Math.max(...ancho.slice(fin)), donde = ancho.lastIndexOf(bulto); if (!(bulto > w * 1.45) || donde > 37) continue;
    if (filas.slice(fin).filter(f => f.length > 1).length > (N - fin) * .36) continue; // brazos o patas, no bultos
    // Sin muesca también cuenta: se ensancha de golpe, hacia los dos lados y en redondo. De cabeza no, porque eso es un hongo.
    const borde = k => [filas[k][0][0], filas[k].at(-1)[1]], [ai, ad] = borde(Math.max(4, fin - 3)), k2 = Math.min(N - 1, fin + 2), [bi, bd] = filas[k2].length ? borde(k2) : [ai, ad];
    if ((g <= 105 || g >= 255) && fin / N * H > w * 1.35 && Math.min(ai - bi, bd - ad) > w * .2 && ancho[Math.min(N - 1, fin + 1)] - ancho[fin - 1] > (bulto - w) * .38 && Math.min(...ancho.slice(fin - 4, fin)) > Math.max(...ancho.slice(4, fin)) * .86 && ancho[N - 1] < bulto * .9) return true;
    // La muesca entre los dos bultos, vista desde abajo.
    const [ia, , ib] = caja(q.filter(r => r[1] > y0 + H * (fin + 1) / N)), fondo = f => { const x = ia + (ib - ia) * f; let m = -1e9; q.forEach(([a, b], i) => { const [c, d] = q[(i + 1) % q.length]; if ((a > x) !== (c > x)) m = Math.max(m, b + (d - b) * (x - a) / (c - a)); }); return m; };
    const lados = Math.min(Math.max(fondo(.2), fondo(.28), fondo(.34)), Math.max(fondo(.8), fondo(.72), fondo(.66))), medio = Math.min(...[.4, .45, .5, .55, .6].map(fondo));
    if (lados - medio > bulto * .055 && lados - medio < bulto * .145 && medio > y0 + H * fin / N) return true;
  }
  return false;
}
export const pasa = s => { if (!esCera(s)) return false; const v = abreCera(s); return !vulgar(v.cuerpo) && !v.boca.some(vulgar); };

// ---------- Dibujo ----------
const mezcla = (a, b, f) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - f) + parseInt(b.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
// El brillo: una raya blanca que sigue el borde de arriba a la izquierda.
function brillo(p) {
  const n = p.length, luz = p.map((_, i) => { const [a, b] = normal(p, i); return a * -.75 + b * -.66 > .72; }), tramos = []; let t = [];
  for (let k = 0, i0 = Math.max(0, luz.indexOf(false)); k <= n; k++) { const i = (i0 + k) % n; if (luz[i] && k < n) t.push(i); else { if (t.length > 3) tramos.push(t); t = []; } }
  return tramos.sort((a, b) => b.length - a.length).slice(0, 2).map(r => r.map(i => { const [a, b] = normal(p, i); return [Math.round(p[i][0] - a * 24), Math.round(p[i][1] - b * 24)]; }).filter(q => dentro(p, q))).filter(r => r.length > 2);
}
// modo: '' con llama, 'v' sin llama (la pone el juego), 'f' fantasma, 'b' boceto sin color.
export function pintaCera(v, modo = '') {
  const f = modo === 'f', boceto = modo === 'b', tinta = f ? '#3a2f5c' : '#1a1026', color = f ? mezcla('#a9b4d6', TINTES[v.tinte][0], .12) : boceto ? '#fff6e0' : TINTES[v.tinte][0], sombra = mezcla(color, f ? '#5d6796' : '#4a0f3a', .3), claro = mezcla(color, '#ffffff', .28), blanco = f ? '#cdd6ff' : '#fffdf0';
  const d = cierra(v.cuerpo), [x, y] = v.llama ?? [0, 0], raya = `stroke="${tinta}" stroke-linecap="round" stroke-linejoin="round"`, s = v.cuerpo.reduce((a, q) => a + q[0] * 3 + q[1], 0) % 50 / 10, [, , , suelo] = caja(v.cuerpo);
  const ojo = ({ m, t, p: [a, b] }, i) => {
    const r = RADIOS[t], baja = [.12, .98, 0, .3, .8][m] * r, k = [[.1, .1], [.12, .3], [0, 0], [.42, .12], [-.05, .3]][m], pr = r * [.46, .44, .24, .42, .4][m];
    return `<g transform="translate(${a} ${b})"><clipPath id="o${i}"><circle r="${r}"/></clipPath><circle r="${r}" fill="${blanco}"/><g clip-path="url(#o${i})"><g class="mira"><circle cx="${k[0] * r}" cy="${k[1] * r}" r="${pr}" fill="${tinta}"/><circle cx="${k[0] * r + pr * .35}" cy="${k[1] * r - pr * .35}" r="${pr * .3}" fill="${blanco}"/></g><g ${m === 4 ? `transform="rotate(${a < L / 2 ? 18 : -18})"` : ''}><rect class="lid" style="--q:${(baja - 2 * r - 6).toFixed(1)}px" x="${-r * 1.4}" y="${-r - 7}" width="${r * 2.8}" height="${2 * r + 8}" fill="${boceto ? '#eadfc4' : sombra}" ${raya} stroke-width="6"/></g></g><circle r="${r}" fill="none" ${raya} stroke-width="7"/></g>`;
  };
  const fuego = !v.llama ? '' : `<path d="M${x} ${y - 2}v-16" ${raya} stroke-width="${f ? 6 : 13}"/>` + (f ? `<path d="M${x} ${y - 20}q-10-10 0-20t0-20q-7-8 1-16" fill="none" stroke="#c3cbea" stroke-width="5" stroke-linecap="round"/>` : `<path d="M${x} ${y - 4}v-14" stroke="#7a3a1c" stroke-width="5"/>`
    + (modo === 'v' ? '' : `<g transform="translate(${x} ${y - 13})"><g class="arde"><path d="M0-72Q8-50 17-37 27-20 19-6 12 4 0 4-12 4-19-6-27-20-17-37-8-50 0-72z" fill="#ffb11f" ${raya} stroke-width="9"/><path d="M0-44Q12-24 10-12 7-2 0-2-7-2-10-12-12-24 0-44z" fill="#fff3b8"/></g></g>`));
  const onda = `M-20 ${suelo - 20}` + Array.from({ length: 9 }, (_, i) => `q24 ${i % 2 ? 17 : -13} 46 0`).join('') + `V400H-20z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L} ${L}" width="${L}" height="${L}"><style>.lid{transform:translateY(var(--q))}.arde{transform-origin:0 0}${boceto || f ? '' : `.lid{animation:p 5.2s -${s}s infinite}.mira{animation:m 7.5s -${s}s infinite ease-in-out}.arde{animation:a .8s infinite alternate ease-in-out}`}@keyframes p{0%,93%,100%{transform:translateY(var(--q))}95.5%,97%{transform:translateY(-3px)}}@keyframes m{0%,40%,100%{transform:none}48%,62%{transform:translate(-3px,1px)}70%,88%{transform:translate(3px,0)}}@keyframes a{from{transform:scale(1.05,.94) skewX(-3deg)}to{transform:scale(.95,1.07) skewX(3deg)}}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<defs><clipPath id="c"><path d="${d}"/></clipPath></defs>${fuego}<path d="${d}" fill="${color}" ${raya} stroke-width="24"/>${boceto ? `<path d="${d}" fill="${color}"/>` : `<g clip-path="url(#c)"><path d="${d}" fill="${color}"/><path d="M-400-400H900V900H-400z${d}" transform="translate(9 10)" fill="${claro}" fill-rule="evenodd" opacity=".75"/><path d="M-400-400H900V900H-400z${d}" transform="translate(-15 -11)" fill="${sombra}" fill-rule="evenodd" opacity=".62"/><path d="${onda}" fill="${sombra}" opacity=".38"/>${brillo(v.cuerpo).map(q => `<path d="${curva(q)}" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" opacity="${f ? .3 : .42}"/>`).join('')}</g>`}
${v.boca.map(b => { const e = Math.hypot(b[0][0] - b.at(-1)[0], b[0][1] - b.at(-1)[1]) < 16 && b.length > 4; return `<path d="${curva(b)}${e ? 'z' : ''}" fill="${e ? (boceto ? '#eadfc4' : f ? '#6b739c' : '#5b1b2a') : 'none'}" ${raya} stroke-width="8"/>`; }).join('')}${v.ojos.map(ojo).join('')}</svg>`;
}
const hechas = new Map();
export function urlCera(s, modo = '') {
  const k = modo + s;
  if (!hechas.has(k)) hechas.set(k, URL.createObjectURL(new Blob([pintaCera(abreCera(s), modo)], { type: 'image/svg+xml' })));
  return hechas.get(k);
}
// Mecha: [% desde la izquierda, % desde abajo], como MECHAS en comun.js.
export const mechaCera = s => { const [x, y] = abreCera(s).llama; return [x / L * 100, (L - y + 13) / L * 100]; };
