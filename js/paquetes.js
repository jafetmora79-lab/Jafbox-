// Comentarios de la condesa en La Última Vela. Uno por momento, una línea por comentario.
// Si una lista está vacía, ese momento sigue como siempre.
// {nombres} son las personas de las que habla y {jugador} es una de ellas al azar.
// Mientras una línea no esté grabada (herramientas/graba.mjs) sale escrita en la pantalla, sin voz.
const TEXTOS = {
  trivia: {
    todosAciertan: `
Qué desagradable grupo de personas inteligentes.
Voy a tener que buscar preguntas más difíciles.
Todos correctos. Qué noche tan improductiva.
Mi mansión no es una biblioteca, aunque empiezo a tener mis dudas.`,
    nadieAcierta: `
Por un momento pensé que había invitado a personas inteligentes.
Esto explica muchas cosas.
Voy a fingir que no escuché ninguna de esas respuestas.
Siglos de soledad y esto es lo que me manda el destino.
¿Quieren que vuelva a encender las luces? Quizá ese sea el problema.`,
    // Falla una sola persona y todavía tiene velas
    unoFalla: `
Siempre hay alguien que alegra mi noche.
No se sienta mal. Bueno, quizá un poquito.
Los demás entendieron la pregunta. Fascinante.
Tenemos un voluntario. Aunque todavía no lo sabe.`,
    // Una sola persona pierde una vida y le queda otra
    pierdeVela: `
Una menos. Qué acogedora se está poniendo la mansión.
No se encariñe demasiado con la que le queda.
La buena noticia es que gastaremos menos cera.
Qué frágil es la vida. Y qué económica resulta una vela.
No fue el viento, se lo aseguro.
Voy a pedirle al mayordomo que prepare otra habitación.`,
    // Una sola persona se queda sin velas
    nuevoFantasma: `
Le doy la bienvenida al personal de la mansión.
Por favor, no atraviese las paredes recién pintadas.
Ya no necesita respirar. Mire el lado positivo.
Su habitación estará disponible durante los próximos trescientos años.
Si escucha cadenas en el pasillo, procure no hacer competencia.
Ahora puede asustar a los demás. Intente hacerlo con elegancia.
No hace falta que pague el hospedaje. Ya pagó suficiente.
Mi más sentido pésame. Aunque debo admitir que me beneficia.`,
  },
  // En cada prueba, «antes» se dice justo antes de explicar las reglas; «seSalvan», cuando nadie pierde.
  espejo: {
    antes: `
Este espejo conserva los recuerdos de mis invitados. Veamos cuánto duran los suyos.
Cinco símbolos. Hasta mi mayordomo podía recordarlos, y lleva muerto doscientos años.`,
    seSalvan: `
Qué buena memoria. Procuren conservarla.
Admirable. Ya estaba preparando sus retratos.
Al menos alguien en esta mansión conserva sus facultades.`,
    pierden: `
Cinco símbolos. Tampoco les estaba pidiendo que aprendieran latín.
El espejo recuerda sus caras. Ustedes aparentemente no recuerdan nada.
Voy a atribuirlo a la oscuridad, por pura cortesía.
Espero que al menos recuerden cómo se llamaban.`,
  },
  polillas: {
    antes: `
Mis pequeñas mascotas necesitan salir a pasear.
Abriré el armario. Les recomiendo mantener la boca cerrada.`,
    seSalvan: `
Excelente. No tendré que contratar otro exterminador.
Mis felicitaciones. Las polillas también quedaron impresionadas.
Qué precisión. ¿Les interesa administrar mi inventario?`,
    pierden: `
Hasta las polillas saben cuántas eran.
Contar nunca fue su fuerte, ¿verdad?
No se preocupen. Ahora tendrán toda la eternidad para practicar.
Curioso. Yo vi polillas y ustedes aparentemente vieron una multitud.`,
  },
  reloj: {
    antes: `
El tiempo dejó de importarme hace siglos. Para ustedes, en cambio, es bastante importante.
Mi reloj no funciona desde 1847. Tendrán que confiar en su propio sentido del tiempo.`,
    seSalvan: `
Puntuales. Una cualidad que aprecio en mis víctimas... invitados.
Qué precisión. Casi parece que siguen vivos.
Por esta vez, el tiempo está de su lado.`,
    pierden: `
Ni siquiera muertos llegarían puntuales.
Qué manera tan peculiar de medir el tiempo.
Para alguien con tan poco tiempo de vida, esperaba mayor precisión.
Mi reloj está descompuesto. ¿Cuál es su excusa?`,
  },
  puertas: {
    antes: `
Espero que no nos encontremos.
Elijan una habitación. Algunas tienen mejores condiciones de salida que otras.`,
    seSalvan: `
Qué lástima. Había preparado té.
Una habitación vacía. Disfruten la tranquilidad mientras puedan.
Se salvaron. Supongo que tendré que visitarlos después.`,
    // Alguien abrió la puerta de la condesa
    encuentran: `
¡Ah, una visita! Qué considerados.
Pasen, pasen. No hace falta que dejen la puerta abierta.
Justamente estaba pensando en ustedes.
Qué agradable sorpresa. Para mí, naturalmente.`,
    // Dos o más eligieron la misma puerta
    comparten: `
¿Compartiendo habitación? Qué romántico. Qué inconveniente.
Tengo una mansión entera y deciden amontonarse.
La habitación era individual. Espero que sepan compartir una tumba.
Qué bonito. Ni siquiera ante la muerte quieren separarse.`,
    pierden: ``, // alguien no eligió puerta
  },
  amanecer: {
    comienza: `
Está amaneciendo. Detesto cuando las visitas tienen que marcharse.
Solo una persona podrá salir. Los demás pueden ir eligiendo habitación.
La puerta está abierta. No confundan eso con una invitación para todos.`,
    // Un fantasma rebasa a alguien con vida
    fantasmaAdelanta: `
Qué vergüenza. Lo está adelantando alguien que ni siquiera tiene piernas físicas.
Parece que morir fue una excelente decisión estratégica.
Nunca subestimen a alguien que ya no tiene nada que perder.`,
    empate: `
Qué incómodo. Solo preparé una salida.`,
    // Además de los de arriba, cuando el empate es de dos
    empateDeDos: `
Podría quedarme con ambos, pero prometí respetar las reglas.
Una última pregunta. Intenten no decepcionarme los dos.`,
    gana: `
Felicidades. Puede marcharse. Los demás, acompáñenme al comedor.
Un sobreviviente. Tendré que mejorar las cerraduras.
Espero que recomiende mi mansión. Las reseñas han sido terribles últimamente.
Ha sido una velada encantadora. Especialmente para mí.
Puede irse. Pero si alguna vez escucha mi voz mientras duerme, no se preocupe.
Hasta la próxima. Y créame, habrá una próxima.`,
  },
};

export const PAQUETES = Object.fromEntries(Object.entries(TEXTOS).map(([k, g]) =>
  [k, Object.fromEntries(Object.entries(g).map(([m, t]) => [m, t.split('\n').map(x => x.trim()).filter(Boolean)]))]));
