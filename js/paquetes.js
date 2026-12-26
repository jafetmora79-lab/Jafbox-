// Paquetes de comentarios de la condesa para La Última Vela. Uno por momento, una línea por comentario.
// Un paquete vacío no rompe nada: ese momento sigue como siempre.
// {nombres} son las personas de las que habla y {jugador} es una de ellas al azar.
// Mientras una línea no esté grabada (herramientas/graba.mjs) sale escrita en la pantalla, sin voz.
const TEXTOS = {
  // Después de cada pregunta de trivia
  trivia: {
    todosAciertan: ``, // {nombres}: quienes acertaron
    algunosFallan: ``, // {nombres}: quienes fallaron
    nadieAcierta: ``, //  {nombres}: quienes fallaron
    nuevoFantasma: ``, // alguien se quedó sin velas. {nombres}: esos fantasmas
  },
  // El espejo caprichoso (repetir los símbolos)
  espejo: {
    antes: ``, //    al terminar de explicar la prueba. {nombres}: quienes la van a jugar
    pierden: ``, //  {nombres}: quienes perdieron una vela
    seSalvan: ``, // nadie perdió. {nombres}: quienes se salvaron
  },
  // Las polillas del armario (contar polillas)
  polillas: {
    antes: ``,
    pierden: ``,
    seSalvan: ``,
  },
  // El reloj descompuesto (soltar el botón a tiempo)
  reloj: {
    antes: ``,
    pierden: ``,
    seSalvan: ``,
  },
  // Cuatro puertas (esconderse de la condesa)
  puertas: {
    antes: ``,
    pierden: ``,
    seSalvan: ``,
  },
  // La caminata final, después de cada verdadero o falso
  amanecer: {
    todosAciertan: ``, // {nombres}: quienes acertaron
    algunosFallan: ``, // {nombres}: quienes fallaron
  },
};

export const PAQUETES = Object.fromEntries(Object.entries(TEXTOS).map(([k, g]) =>
  [k, Object.fromEntries(Object.entries(g).map(([m, t]) => [m, t.split('\n').map(x => x.trim()).filter(Boolean)]))]));
