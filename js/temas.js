// Paquetes de contenido. En la TV (Opciones → Paquetes) se elige cuáles salen.
// Para agregar uno, copia un bloque y cámbiale la clave y el nombre.
//   Trivia: pregunta|correcta|incorrecta|incorrecta|incorrecta, una por línea.
//   Pura Chispa: frases ({jugador} mete un nombre), palabras (separadas con coma) y refranes sin terminar.
//   Si a un paquete le falta alguna de esas listas, se usan las de los demás.
import { TRIVIA, FRASES, PALABRAS, REFRANES, TITULOS_OBRA, FINALES_OBRA } from './contenido.js';

const lineas = t => t.split('\n').map(x => x.trim()).filter(Boolean), comas = t => t.split(',').map(x => x.trim()).filter(Boolean);
export const TEMAS = {
  vela: {
    general: { nombre: 'Cultura general', trivia: TRIVIA },
    videojuegos: { nombre: 'Videojuegos', trivia: lineas(`
¿Cómo se llama la zona que se va cerrando durante una partida de Battle Royale?|La tormenta|La niebla|El vacío|La barrera
¿Qué objeto permite revivir a un compañero eliminado en las furgonetas de reinicio?|Tarjeta de reinicio|Medallón de victoria|Llave de combate|Escudo legendario
¿Cuántos jugadores participan normalmente al inicio de una partida clásica de Battle Royale?|100|50|64|150
¿Cómo se llama la moneda virtual que se usa en la tienda de Fortnite?|PaVos|Monedas estrella|Créditos V|Fichas de oro
¿Qué personaje de Fortnite es un plátano con brazos y piernas?|Bananín|Midas|Jonesy|Brutus
¿Cuál es el Pokémon número 001 de la Pokédex Nacional?|Bulbasaur|Charmander|Squirtle|Pikachu
¿Qué piedra evolutiva se utiliza para evolucionar a Pikachu en Raichu?|Piedra Trueno|Piedra Solar|Piedra Fuego|Piedra Día
¿Qué Pokémon se conoce como el Pokémon ADN?|Deoxys|Ditto|Mewtwo|Porygon
¿Cuál es la evolución final de Mudkip?|Swampert|Marshtomp|Greninja|Quagsire
¿Qué tipo de movimiento es completamente ineficaz contra un Pokémon de tipo Fantasma?|Normal|Siniestro|Psíquico|Veneno
¿Cómo se llama el protagonista jugable de la mayoría de los juegos de Zelda?|Link|Zelda|Ganondorf|Impa
¿Cómo se llama la espada legendaria que usa Link en muchos juegos?|Espada Maestra|Espada del Alba|Espada Kokiri|Espada del Tiempo
¿Cuál es el nombre de la región principal de Breath of the Wild?|Hyrule|Termina|Holodrum|Labrynna
¿Cuál es el nombre del hada que acompaña a Link en Ocarina of Time?|Navi|Tatl|Fi|Midna
¿Qué instrumento le deja la princesa Zelda a Link en Ocarina of Time?|La Ocarina del Tiempo|La Lira del Héroe|La Flauta del Viento|El Arpa de las Diosas
¿Qué personaje de Smash Bros. es conocido por copiar las habilidades de sus rivales?|Kirby|Yoshi|Jigglypuff|Meta Knight
¿De qué saga proviene el personaje Captain Falcon?|F-Zero|Star Fox|Metroid|EarthBound
¿Qué objeto permite ejecutar un ataque Smash Final en varios juegos de la saga?|Bola Smash|Superestrella|Champiñón dorado|Bomba Bob-omb
¿Qué personaje de Fire Emblem fue incluido en Super Smash Bros. Melee?|Marth|Chrom|Corrin|Robin
¿Cuántos luchadores tiene en total el primer Super Smash Bros. de Nintendo 64, contando los que se desbloquean?|12|8|16|24
¿Cómo se llama el hermano de Mario?|Luigi|Wario|Toad|Yoshi
¿Qué objeto suele hacer que Mario aumente de tamaño?|Superchampiñón|Flor de Fuego|Superestrella|Pluma
¿Quién es el rey de los Koopas?|Bowser|Kamek|Wart|Boom Boom
¿En qué juego apareció por primera vez Yoshi?|Super Mario World|Super Mario 64|Super Mario Bros. 3|Super Mario Sunshine
¿Cómo se llama el reino que gobierna la princesa Peach?|Reino Champiñón|Reino Flor|Reino de las Arenas|Reino de las Nubes
¿Qué aparato usa Luigi para capturar fantasmas?|Succionaentes|Aspiradora Estelar|Cazafantasmas 300|Soplador Boo
¿Cómo se llama el científico que ayuda a Luigi?|Profesor Fesor|Profesor Oak|Profesor Kamek|Profesor Toadsworth
¿Qué personaje suele ser el principal antagonista de Luigi's Mansion?|Rey Boo|Bowser Jr.|Waluigi|Donkey Kong
¿Cómo se llama el perro fantasma que acompaña a Luigi?|Ectochucho|Canboo|Boochi|Fantasmín
¿Dónde transcurre principalmente Luigi's Mansion 3?|En un hotel encantado|En un castillo submarino|En una estación espacial|En una escuela abandonada
¿Qué personaje dice la frase «¡Los héroes nunca mueren!»?|Mercy|Moira|Ana|Kiriko
¿Qué héroe utiliza un arco como arma principal?|Hanzo|Genji|Cassidy|Soldado: 76
¿Cómo se llama el gorila científico que forma parte de Overwatch?|Winston|Hammond|Doomfist|Sigma
¿Qué personaje tiene una habilidad que le permite retroceder en el tiempo?|Tracer|Sombra|D.Va|Echo
¿Qué personaje puede transformarse en una torreta de asalto móvil?|Bastion|Torbjörn|Reinhardt|Orisa
`) },
    anime: { nombre: 'Anime', trivia: lineas(`
¿Cuál es el nombre del protagonista de One Piece?|Monkey D. Luffy|Portgas D. Ace|Roronoa Zoro|Shanks
¿Quién fue el primer miembro en unirse a la tripulación de Luffy?|Roronoa Zoro|Sanji|Usopp|Nami
¿Cuál es el sueño de Sanji?|Encontrar el All Blue|Convertirse en Rey de los Piratas|Dibujar el mapa del mundo|Convertirse en almirante
¿Qué fruta del diablo comió originalmente Trafalgar Law?|Ope Ope no Mi|Mera Mera no Mi|Yami Yami no Mi|Hana Hana no Mi
¿Cómo se llama el barco que reemplazó al Going Merry?|Thousand Sunny|Red Force|Oro Jackson|Moby Dick
¿Cuál es el nombre saiyajin de Goku?|Kakarotto|Bardock|Vegeta|Raditz
¿Cuántas Esferas del Dragón se necesitan para invocar a Shenlong?|Siete|Cinco|Nueve|Doce
¿Quién es el padre de Gohan?|Goku|Vegeta|Piccolo|Krillin
¿Qué personaje fue el primero en alcanzar el Super Saiyajin 2 durante la saga de Cell?|Gohan|Goku|Vegeta|Trunks
¿Qué técnica enseña el Kaio del Norte a Goku?|Kaioken|Kamehameha|Makankosappo|Final Flash
¿Cómo se llama el zorro de nueve colas sellado dentro de Naruto?|Kurama|Shukaku|Gyuki|Matatabi
¿Quién fue el maestro del Equipo 7 original?|Kakashi Hatake|Jiraiya|Iruka Umino|Asuma Sarutobi
¿Qué clan es conocido por poseer el Sharingan?|Uchiha|Hyuga|Uzumaki|Nara
¿Cuál es el nombre del padre de Naruto?|Minato Namikaze|Hashirama Senju|Tobirama Senju|Hiruzen Sarutobi
¿Qué miembro de Akatsuki utiliza arcilla explosiva?|Deidara|Sasori|Kakuzu|Hidan
¿Quién se convierte en el recipiente de Sukuna al comienzo de la historia?|Yuji Itadori|Megumi Fushiguro|Yuta Okkotsu|Toge Inumaki
¿Qué técnica hereditaria utiliza Gojo?|Ilimitado|Diez Sombras|Manipulación de Sangre|Resonancia
¿Cómo se llama la técnica que permite manifestar un espacio dominado por una técnica maldita?|Expansión de Dominio|Destello Negro|Técnica Inversa|Voto Vinculante
¿Qué personaje utiliza un martillo y clavos como armas?|Nobara Kugisaki|Maki Zenin|Mai Zenin|Kasumi Miwa
¿Cuál es el nombre del shikigami más poderoso de la Técnica de las Diez Sombras?|Mahoraga|Nue|Max Elephant|Rabbit Escape
¿Cómo se llama la protagonista que viaja desde el Japón moderno a la época feudal?|Kagome|Kikyo|Sango|Rin
¿Qué tipo de demonio es Inuyasha?|Mitad humano y mitad demonio|Demonio completo|Espíritu humano|Demonio zorro
¿Cómo se llama la espada de Inuyasha?|Tessaiga|Tenseiga|Bakusaiga|Tokijin
¿Quién es el hermano mayor de Inuyasha?|Sesshomaru|Naraku|Koga|Miroku
¿Qué objeto mágico busca reunir el grupo durante gran parte de la historia?|La Perla de Shikon|El Espejo de Yata|La Piedra Filosofal|La Joya del Dragón
¿Cómo se llama la hermana menor de Tanjiro que se convierte en demonio?|Nezuko|Kanao|Shinobu|Mitsuri
¿Qué estilo de respiración utiliza principalmente Zenitsu?|Respiración del Rayo|Respiración del Agua|Respiración del Viento|Respiración de la Llama
¿Quién es el Pilar de la Llama?|Kyojuro Rengoku|Giyu Tomioka|Tengen Uzui|Muichiro Tokito
¿Cómo se llama el principal antagonista y progenitor de los demonios?|Muzan Kibutsuji|Kokushibo|Akaza|Enmu
¿Qué Pilar utiliza una técnica de respiración basada en insectos?|Shinobu Kocho|Mitsuri Kanroji|Obanai Iguro|Sanemi Shinazugawa
`) },
  },
  chispa: {
    clasico: { nombre: 'Clásico', frases: FRASES, palabras: PALABRAS, refranes: REFRANES },
    caos: { nombre: 'Absurdos y familia', frases: lineas(`
La peor frase que puede decir un cirujano justo antes de operarte
Algo que definitivamente NO quieres escuchar del piloto durante un vuelo
La razón por la que expulsaron a {jugador} del zoológico
Una frase que arruinaría cualquier funeral
El último mensaje de la humanidad antes de que lleguen los extraterrestres
Lo primero que diría tu perro si pudiera hablar durante cinco minutos
La peor persona posible para encargarse de salvar el mundo
El verdadero motivo por el que los fantasmas hacen ruido de noche
Una pregunta que haría que te expulsaran inmediatamente del cielo
Lo que diría un villano después de quedarse sin presupuesto
La peor cosa que puedes encontrar dentro de una piñata
Un anuncio que jamás debería escucharse en un avión
La razón por la que Santa Claus decidió renunciar
Lo primero que haría {jugador} si despertara siendo invisible
El mensaje que dejó el último dinosaurio antes del meteorito
Una contraseña que jamás deberías ponerle al wifi de tu casa
El peor deseo posible que podrías pedirle a un genio
El título de un libro de autoayuda escrito por un villano
La peor frase para iniciar una conversación con tu suegra
La razón por la que el gobierno tiene vigilado a {jugador}
Lo que realmente pasa cuando {jugador} dice «yo me encargo»
El peor momento para que tu mamá revise tu historial de búsqueda
Una noticia que haría que toda la familia saliera corriendo de la casa
La frase que nadie quiere escuchar durante una cena navideña
Lo que diría {jugador} si lo arrestaran por una estupidez
La peor actividad para una reunión familiar
El mensaje más sospechoso que puedes recibir de tu abuela
La peor forma de anunciar que vas a tener un bebé
Una nueva regla familiar que provocaría una guerra en WhatsApp
El motivo por el que {jugador} nunca debería cuidar a un bebé
Una mentira tan mala que nadie se atrevería a creerla
El peor nombre para un grupo de WhatsApp familiar
Lo que realmente significa cuando alguien dice «tenemos que hablar»
La cosa más extraña que podría aparecer en una foto familiar
La peor manera de disculparte por romper algo carísimo
La excusa que pondría {jugador} para no pagar una deuda de mil colones
El secreto familiar que descubrirías si pudieras leer las mentes
Una cosa que todos hacen en secreto, pero nadie quiere admitir
El peor producto que podría promocionar {jugador} en televisión
El nombre de un reality show protagonizado por esta familia
`), palabras: comas(`chancleta, tamal, exorcismo, suegra, dinosaurio, aguacate, funeral, alienígena, calzoncillo, terapia, salchichón, apocalipsis, licuadora, chisme, reguetón, gallo pinto, divorcio, duende, pezuña, inodoro, cucaracha, peluca, influencer, hipopótamo, bizcocho, abogado, desodorante, piñata, moho, bendición, chancho, vampiro, arepa, escándalo, brócoli, castigo, escoba, microondas, impostor`), refranes: lineas(`
El que se fue para Limón…
El que tiene tienda…
No hay mal que dure cien años…
El que mucho abarca…
El que busca…
A palabras necias…
De noche todos los gatos…
En río revuelto…
No todo lo que brilla…
Más vale tarde…
El hábito no hace…
A buen entendedor…
`) },
  },
};

TEMAS.obra = {
    general: { nombre: 'Colección permanente', titulos: TITULOS_OBRA, finales: FINALES_OBRA },
    casa: { nombre: 'La familia', titulos: lineas(`
Retrato de {jugador} a las seis de la mañana
Retrato de {jugador} a los noventa años
La pelea de {jugador} con una paloma
El peor peinado de {jugador}
La época de estrella de rock de {jugador}
La cara de {jugador} cuando se acaba el café
La estatua de {jugador} en el parque
La batalla de {jugador} contra una cucaracha voladora
Así baila {jugador}
El superpoder inútil de {jugador}
La foto familiar donde nadie salió bien
El perro esperando que caiga comida
La maleta de alguien que no sabe empacar
El tío que se durmió en la fiesta
La fila del baño en una reunión familiar
Una siesta de domingo
El cajón donde hay de todo
La guerra por el control remoto
El primer día de dieta
La planta que alguien olvidó regar
`) },
    arte: { nombre: 'Clásicos mal recordados', titulos: lineas(`
La Mona Lisa un lunes
El grito de quien vio la cuenta de la luz
La última cena, pero llegó el doble de gente
El pensador tratando de recordar una contraseña
La noche estrellada, vista sin lentes
La joven de la perla, sin la perla
El David de Miguel Ángel con frío
Un reloj derretido en la playa
La esfinge con nariz nueva
La torre de Pisa tratando de enderezarse
Napoleón en un caballo muy pequeño
Cleopatra en su día libre
La Estatua de la Libertad cansada del brazo
El caballo de Troya, con alguien estornudando adentro
Frankenstein en su foto escolar
Drácula en el dentista
Caperucita y un lobo vegetariano
Medusa en la peluquería
El Quijote contra un ventilador
Un faraón armando su pirámide sin instrucciones
`) },
};

// ---------- Cuáles están activos (se guarda en el navegador de la TV) ----------
const apagados = () => { try { return JSON.parse(localStorage.getItem('temas-apagados')) ?? []; } catch { return []; } };
export const activo = (juego, k) => !apagados().includes(`${juego}.${k}`);
export function prende(juego, k, si) {
  const id = `${juego}.${k}`, a = apagados().filter(x => x !== id);
  try { localStorage.setItem('temas-apagados', JSON.stringify(si ? a : [...a, id])); } catch { /* modo privado */ }
}
// Todas las líneas de un tipo (trivia, frases, palabras, refranes, titulos, finales), sin repetidas. Si no queda nada prendido, salen todas.
export function banco(juego, tipo, todo = false) {
  const t = Object.entries(TEMAS[juego]), junta = f => [...new Set(t.filter(f).flatMap(([, x]) => x[tipo] ?? []))];
  const a = todo ? [] : junta(([k]) => activo(juego, k));
  return a.length ? a : junta(() => true);
}
// De qué paquete salió una pregunta, para decirlo en la pantalla.
export const temaDe = l => Object.values(TEMAS.vela).find(x => x.trivia.includes(l))?.nombre ?? '';
