// Cómo actúa la voz cada línea: etiquetas de ElevenLabs que no se leen, solo cambian el tono.
import { PAQUETES } from '../js/paquetes.js';
import { PULLAS, PRESENTADOR, A_VOTAR, CONDESA } from '../js/contenido.js';
import { dicho, sinNombre } from '../js/voces.js';

// Etiquetas justo antes de un pedazo de texto.
const EN = {
  condesa: {
    'La tormenta cortó la luz': '[whispers]', 'Después, son fantasmas': '[whispers]',
    'No miren la mancha': '[whispers]', 'Es la visita anterior': '[sarcastic]', 'Con dos derrotas ya': '[mischievously]',
    'Perdón. Las visitas': '[laughs]', 'Luego se apaga': '[whispers]',
    'Qué casualidad. Siempre': '[sarcastic]', 'y yo tengo una sola salida': '[whispers]',
    'Digo, a cenar': '[laughs]', 'que son los peores': '[sighs]',
  },
  chispa: {
    'Así de cruel': '[laughs]', 'En unos minutos se van': '[whispers]', 'Quien pierda, que culpe': '[laughs]',
    'y me pagan lo mismo': '[sarcastic]', 'Bueno, sí': '[laughs]', 'Después van a tener': '[mischievously]', 'Eso nunca ayuda': '[sighs]',
  },
};
// La primera etiqueta de cada grupo de líneas; dentro del grupo se van turnando.
const turnos = { antes: ['[whispers]', '[mischievously]'], seSalvan: ['[sarcastic]', '[sighs]'], pierden: ['[sarcastic]', '[laughs]', '[sighs]'], otros: ['[sarcastic]', '[whispers]', '[mischievously]'] };
const inicio = { condesa: new Map(), chispa: new Map() };
const pon = (quien, lineas, etiquetas) => lineas.forEach((t, i) => inicio[quien].set(t, etiquetas[i % etiquetas.length]));
for (const g of Object.values(PAQUETES)) for (const [m, a] of Object.entries(g)) pon('condesa', a.map(sinNombre), turnos[m] ?? turnos.otros);
pon('condesa', PULLAS, turnos.otros);
for (const k of ['seSalvan', 'pierden', 'todosSalvos', 'empate', 'gana', 'nuevosFantasmas'].filter(k => CONDESA[k])) pon('condesa', [dicho(k)], ['[sarcastic]']);
pon('chispa', [...Object.values(PRESENTADOR), ...A_VOTAR], ['[excited]']);
pon('chispa', [PRESENTADOR.nadie], ['[sighs]']);

export function actua(t, quien) {
  let s = t;
  for (const [pedazo, e] of Object.entries(EN[quien])) if (s.includes(pedazo)) s = s.replace(pedazo, `${e} ${pedazo}`);
  if (s !== t) return quien === 'chispa' ? '[excited] ' + s : s;
  return inicio[quien].has(t) ? `${inicio[quien].get(t)} ${t}` : t;
}
