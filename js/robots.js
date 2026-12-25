// Jugadores falsos para probar los juegos sin juntar a nadie. Viven en la TV, no en un celular.
import { azar, uno, mezclar } from './comun.js';

const NOMBRES = ['Falsa Ana', 'Falso Leo', 'Falsa Mia', 'Falso Teo', 'Falsa Eva', 'Falso Ian', 'Falsa Sol', 'Falso Max'];
const RESPUESTAS = ['Un notario muy cansado', 'Mi contraseña del banco', 'Lo mismo, pero con deudas', 'Tres gansos en un abrigo', 'Prefiero hablarlo con mi abogado', 'Un silencio de once minutos', 'Eso lo dejé en el otro pantalón',
  'Un lunes con ruedas', 'Mi ex, pero en karaoke', 'La versión de prueba caducó', 'Un sándwich que me juzga', 'Reunión que pudo ser un correo', 'Sopa. Demasiada sopa', 'Un abrazo no solicitado'];
const CON_PALABRA = ['Mi terapeuta es: {p}', '{p}, pero con antecedentes', 'Me lo dijo: {p}', 'Lo cambié todo por: {p}', 'Nadie habla de: {p}', '{p} a las tres de la mañana'];

export const esRobot = j => !!j.robot;
export const saca = jugadores => jugadores.filter(j => !j.robot);
export function mete(jugadores, bichos, hasta) {
  const lista = [...jugadores], nombres = mezclar(NOMBRES);
  while (lista.length < hasta) {
    const av = [...Array(bichos).keys()].find(i => !lista.some(j => j.av === i));
    lista.push({ id: 'robot-' + azar(1e9), nombre: nombres.pop(), av, robot: true });
  }
  return lista;
}
// Qué contesta según lo que se le mostraría en su celular.
export function contesta(v) {
  if (v.tipo === 'textos') return v.tareas.map(t => t.palabra ? uno(CON_PALABRA).replace('{p}', t.palabra) : uno(RESPUESTAS));
  if (v.tipo === 'opciones') return uno(v.opciones).v;
  if (v.tipo === 'repartir') return Array.from({ length: v.total }, () => uno(v.opciones).v);
  if (v.tipo === 'secuencia') return Array.from({ length: v.n }, () => azar(v.simbolos.length));
  if (v.tipo === 'numero') return 12 + azar(12);
  if (v.tipo === 'aliento') return v.s * 1000 + azar(3000) - 1500;
}
