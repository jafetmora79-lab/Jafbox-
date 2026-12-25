// Las grabaciones de la condesa (La Última Vela) y del presentador (Pura Chispa). Cada archivo de voz/ se llama
// según su texto: si el texto cambia, ya no lo encuentra y habla la voz del navegador hasta que se vuelva a
// grabar (herramientas/graba.mjs).
import { CONDESA, CONDESA_VOZ, PULLAS, TRIVIA, VERDAD, PRESENTADOR, A_VOTAR, FRASES, PALABRAS, REFRANES } from './contenido.js';
import { GRABADAS } from '../voz/lista.js';

const limpio = t => t.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
export function clave(t, quien) {
  let h = 0x811c9dc5;
  for (const c of new TextEncoder().encode((quien === 'chispa' ? 'chispa|' : '') + limpio(t))) h = Math.imul(h ^ c, 0x01000193) >>> 0;
  return h.toString(16).padStart(8, '0');
}
const lista = new Set(GRABADAS);
export const grabada = (t, quien) => lista.has(clave(t, quien));
// Lo que dice la condesa en voz alta: la frase k, sin nombres. n solo se usa en el reloj.
export const dicho = (k, n) => limpio((CONDESA_VOZ[k] ?? CONDESA[k]).replaceAll('{n}', n));
// Las frases con {jugador} se graban sin el nombre, que sale en la pantalla.
export const sinNombre = t => t.replaceAll('{jugador}', 'cierta persona');
// Todo lo que hay que grabar: [quién, texto].
export const guion = () => {
  const condesa = [...Object.keys(CONDESA).flatMap(k => k === 'reloj' ? [5, 6, 7, 8, 9].map(n => dicho(k, n)) : [dicho(k)]), ...PULLAS, ...TRIVIA.map(l => l.split('|')[0]), ...VERDAD.map(l => l.slice(2))];
  const chispa = [...Object.values(PRESENTADOR), ...A_VOTAR, ...FRASES.map(sinNombre), ...PALABRAS, ...REFRANES];
  return Object.entries({ condesa, chispa }).flatMap(([q, a]) => [...new Set(a.map(limpio))].map(t => [q, t]));
};
