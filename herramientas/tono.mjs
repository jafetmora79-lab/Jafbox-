// Cómo actúa la voz: etiquetas de ElevenLabs que no se leen, solo cambian el tono.
// Un solo ánimo por línea, de principio a fin: si cambia a la mitad (de enérgico a susurro), suena raro.
import { PAQUETES } from '../js/paquetes.js';
import { PULLAS, PRESENTADOR, A_VOTAR, CONDESA, INTROS_VELA, INTROS_CHISPA, CRITICO, INTROS_OBRA, VOTA_OBRA, OPINA } from '../js/contenido.js';
import { dicho, sinNombre } from '../js/voces.js';

const partes = a => a.flatMap(l => l.split('|'));
const ANIMO = { condesa: '[calm] [deadpan]', chispa: '[excited]', critico: '[haughty]' };
// Las líneas del personaje. Las preguntas y las frases del juego se leen sin etiqueta.
export const PERSONAJE = {
  condesa: new Set([...partes(INTROS_VELA), ...PULLAS, ...Object.values(PAQUETES).flatMap(g => Object.values(g).flat()).map(sinNombre),
    ...Object.keys(CONDESA).flatMap(k => k === 'reloj' ? [5, 6, 7, 8, 9].map(n => dicho(k, n)) : [dicho(k)])]),
  chispa: new Set([...partes(INTROS_CHISPA), ...Object.values(PRESENTADOR), ...A_VOTAR]),
  critico: new Set([...partes(INTROS_OBRA), ...Object.values(CRITICO), ...VOTA_OBRA, ...OPINA]),
};
export const actua = (t, quien) => PERSONAJE[quien].has(t) ? `${ANIMO[quien]} ${t}` : t;
