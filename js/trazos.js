// Los dibujos de Obra Maestra, guardados como texto corto para mandarlos por la red.
// Un dibujo son trazos separados con punto. Cada trazo: color, grosor y tres letras por punto (cuadrícula de 512×512).
import { azar, uno } from './comun.js';

export const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
export const PAPEL = '#fffaf0', LADO = 512, TOPE = 9000; // TOPE: letras por dibujo
export const COLORES = [['#22172b', 'Negro'], ['#8a5a34', 'Café'], ['#d8382b', 'Rojo'], ['#f28c28', 'Naranja'], ['#ffcb3d', 'Amarillo'], ['#3f9b57', 'Verde'], ['#2f6fd0', 'Azul'], ['#7c4bb5', 'Morado'], ['#f59ab5', 'Rosa'], [PAPEL, 'Borrador']];
export const GROSORES = [6, 15, 38];
const FORMA = /^(\d[0-2]([\w-]{3})+)(\.\d[0-2]([\w-]{3})+)*$/;

const punto = ([x, y]) => { const n = x << 9 | y; return ABC[n >> 12] + ABC[n >> 6 & 63] + ABC[n & 63]; };
const entra = v => Math.max(0, Math.min(LADO - 1, Math.round(v)));
export const escribe = trazos => trazos.map(t => `${t.c}${t.g}${t.p.map(([x, y]) => punto([entra(x), entra(y)])).join('')}`).join('.');
export const lee = d => !d ? [] : d.split('.').map(t => {
  const p = [];
  for (let i = 2; i < t.length; i += 3) { const n = ABC.indexOf(t[i]) << 12 | ABC.indexOf(t[i + 1]) << 6 | ABC.indexOf(t[i + 2]); p.push([n >> 9, n & 511]); }
  return { c: +t[0], g: +t[1], p };
});
// Lo que llega de un celular: '' si está en blanco, undefined si no es un dibujo.
export const revisa = d => d === '' ? '' : typeof d === 'string' && d.length <= TOPE && FORMA.test(d) ? d : undefined;

// Curva suave que pasa cerca de los puntos.
export function curva(p) {
  if (p.length < 2) return `M${p[0][0]} ${p[0][1]}h.1`;
  let s = `M${p[0][0]} ${p[0][1]}`;
  for (let i = 1; i < p.length - 1; i++) s += `Q${p[i][0]} ${p[i][1]} ${(p[i][0] + p[i + 1][0]) / 2} ${(p[i][1] + p[i + 1][1]) / 2}`;
  return s + `L${p.at(-1)[0]} ${p.at(-1)[1]}`;
}
export const linea = t => `<path d="${curva(t.p)}" stroke="${COLORES[t.c][0]}" stroke-width="${GROSORES[t.g]}"/>`;
export const cuadro = (d, alt = 'Dibujo') => `<svg class="trazos" viewBox="0 0 ${LADO} ${LADO}" role="img" aria-label="${alt}">${lee(d).map(linea).join('')}</svg>`;
// Quita los puntos que no cambian la forma.
export function aligera(p, e = 1.1) {
  if (p.length < 3) return p;
  const [a, b] = [p[0], p.at(-1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); let k = 0, max = 0;
  for (let i = 1; i < p.length - 1; i++) { const d = l ? Math.abs(dx * (p[i][1] - a[1]) - dy * (p[i][0] - a[0])) / l : Math.hypot(p[i][0] - a[0], p[i][1] - a[1]); if (d > max) { max = d; k = i; } }
  return max > e ? [...aligera(p.slice(0, k + 1), e).slice(0, -1), ...aligera(p.slice(k), e)] : [a, b];
}

const entre = (a, b) => a + Math.random() * (b - a);
// Una copia de memoria: todo queda un poco corrido, algo falta y a veces cambia un color.
export function falsifica(d, f = 1) {
  const t = lee(d), fase = [entre(0, 6), entre(0, 6), entre(0, 6), entre(0, 6)], chicos = t.map(x => x.p.length).sort((a, b) => a - b)[t.length >> 1];
  const quedan = t.filter(x => t.length < 5 || x.p.length > chicos || Math.random() > .14 * f), [gx, gy, gs] = [entre(-14, 14) * f, entre(-14, 14) * f, entre(1 - .07 * f, 1 + .05 * f)];
  return escribe(quedan.map(x => {
    const cx = x.p.reduce((s, q) => s + q[0], 0) / x.p.length, cy = x.p.reduce((s, q) => s + q[1], 0) / x.p.length, ox = entre(-9, 9) * f, oy = entre(-9, 9) * f, s = entre(1 - .1 * f, 1 + .1 * f);
    return { ...x, c: Math.random() < .05 * f && x.c < 9 ? azar(9) : x.c, p: x.p.map(([a, b]) => {
      const u = cx + (a - cx) * s + ox, v = cy + (b - cy) * s + oy;
      return [256 + (u - 256) * gs + gx + Math.sin(v / 47 + fase[0]) * 5 * f + Math.sin(v / 19 + fase[1]) * 1.5 * f, 256 + (v - 256) * gs + gy + Math.sin(u / 43 + fase[2]) * 5 * f + Math.sin(u / 17 + fase[3]) * 1.5 * f];
    }) };
  }));
}
// Un bicho cualquiera, para los jugadores falsos y para cuando alguien entrega el lienzo en blanco.
export function garabato() {
  const t = [], ovalo = (x, y, a, b, c, g, vueltas = 1.06) => t.push({ c, g, p: Array.from({ length: 22 }, (_, i) => { const r = i / 21 * vueltas * 6.283 - 1.5; return [x + Math.cos(r) * a + entre(-2, 2), y + Math.sin(r) * b + entre(-2, 2)]; }) });
  const raya = (p, c, g) => t.push({ c, g, p }), color = uno([1, 2, 3, 5, 6, 7, 8]), otro = uno([2, 3, 4, 5, 6, 7]), x = 230 + azar(60), y = 270 + azar(30), a = 80 + azar(50), b = 60 + azar(50);
  raya([[20, y + b + 74], [250, y + b + 80], [490, y + b + 72]], uno([1, 5]), 1);
  for (let k = -.8; k <= .8; k += .32) { const h = Math.sqrt(1 - k * k) * a * .8; raya([[x - h, y + k * b], [x + h, y + k * b]], color, 2); }
  ovalo(x, y, a, b, 0, 0);
  const patas = 2 + azar(3); for (let i = 0; i < patas; i++) { const px = x - a * .6 + a * 1.2 * i / (patas - 1); raya([[px, y + b * .85], [px + entre(-6, 6), y + b + 40], [px + 16, y + b + 70]], 0, 1); }
  const ojos = 1 + azar(3); for (let i = 0; i < ojos; i++) { const ox = x + (i - (ojos - 1) / 2) * 46; ovalo(ox, y - b * .3, 18, 20, 9, 1); ovalo(ox, y - b * .3, 21, 23, 0, 0); raya([[ox + entre(-6, 6), y - b * .3]], 0, 1); }
  const boca = uno([-1, 1]) * 16; raya([[x - 34, y + b * .4], [x, y + b * .4 + boca], [x + 34, y + b * .4]], 0, 0);
  if (Math.random() < .6) { raya([[x - 60, y - b - 8], [x + 60, y - b - 8]], 0, 1); raya([[x - 32, y - b - 20], [x - 30, y - b - 72], [x + 30, y - b - 72], [x + 32, y - b - 20]], otro, 2); }
  else for (const s of [-1, 1]) raya([[x + s * 40, y - b * .8], [x + s * 60, y - b - 60]], otro, 1);
  if (Math.random() < .5) { ovalo(430, 80, 34, 34, 4, 2); for (let i = 0; i < 6; i++) raya([[430 + Math.cos(i) * 62, 80 + Math.sin(i) * 62], [430 + Math.cos(i) * 78, 80 + Math.sin(i) * 78]], 4, 1); }
  return escribe(t);
}
