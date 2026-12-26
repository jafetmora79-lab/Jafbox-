// Todo el texto de los juegos vive aquí. Para agregar más, solo añade líneas.
// {jugador} se reemplaza por el nombre de alguien de la partida.

// ---------- Lo que dice la condesa Penumbra ----------
// {nombres} son los jugadores a los que les habla y {n} es un número. <b> pone negritas.
export const CONDESA = {
  espejo: '<b>El espejo caprichoso.</b> Memoricen los cinco símbolos en orden. {nombres}, pongan atención.',
  polillas: '<b>Las polillas del armario.</b> Cuenten cuántas salen. Vale equivocarse por una. Van {nombres}.',
  reloj: '<b>El reloj descompuesto.</b> Presionen el botón y suéltenlo cuando crean que pasaron <b>{n} segundos</b>. Sin contar en voz alta. Van {nombres}.',
  puertas: '<b>Cuatro puertas.</b> Detrás de una estoy yo. Y si dos eligen la misma, no caben. Van {nombres}.',
  seSalvan: 'Se salvan: {nombres}.',
  pierden: 'Pierden una vida: {nombres}.',
  nuevosFantasmas: 'Bienvenidos al otro lado: {nombres}.',
  masLento: 'Todos pasaron, así que castigo a quien tardó más.',
  todosSalvos: 'Qué lástima. Digo, qué alegría.',
  amanecer: 'Ya casi amanece y la puerta se abre para una sola persona. Un paso por cada acierto. Las vidas que conservan les dan ventaja. Y los fantasmas dan dos pasos si algún vivo se equivoca.',
  unaVela: 'Queda una sola vela: {nombres}. Pero la puerta aún no se abre, y los fantasmas quieren tu lugar. Un paso por cada acierto. Si te equivocas, ellos dan dos.',
  empate: 'Empate entre {nombres}. Qué ternura. Solo sale una persona: gana quien acierte primero.',
  gana: 'Ganó {nombres}',
};
// Cómo empieza La Última Vela: bienvenida|reglas. Sale una distinta cada vez, y no se repiten hasta que pasen todas.
// Todas las reglas dicen lo mismo, en pocas palabras: solo sale una persona, fallar lleva a una prueba y hay dos vidas.
export const INTROS_VELA = `Bienvenidos a mi mansión. Soy la condesa Penumbra. La tormenta cortó la luz, y yo llevo siglos sin visitas.|Solo una persona saldrá viva. Si fallan una pregunta, hay prueba, y ahí siempre pierde alguien. Tienen dos vidas. Después, son fantasmas.
Pasen, pasen. Soy la condesa Penumbra. No miren la mancha de la alfombra. Es la visita anterior.|Contesten bien y no pasa nada. Contesten mal y habrá una prueba. Con dos derrotas ya son fantasmas. Al final, solo sale una persona.
Ah, llegó la cena. Perdón. Las visitas. Soy la condesa Penumbra, y esta noche invito yo.|Miren su vela. Esa llama es su vida. Si fallan, los pongo a prueba. Primero se achica. Luego se apaga. Solo una persona se va.
¿Se les descompuso el auto justo frente a mi mansión? Qué casualidad. Siempre se descomponen ahí. Soy la condesa Penumbra.|Yo pregunto y ustedes contestan. Quien se equivoque va a una prueba. Tienen dos vidas, y yo tengo una sola salida.
Qué puntuales. La gente suele tardar más en venir a morir aquí. Digo, a cenar. Soy la condesa Penumbra.|Tengo muchas preguntas y poca paciencia. Si fallan, hay prueba. Con dos derrotas serán fantasmas con esperanza, que son los peores. Solo sale una persona.`.split('\n');
// Así se graban las frases que llevan nombres: la voz no los dice, salen en la pantalla.
// Si cambias una frase de arriba que esté aquí, cambia también esta. Las que no están se graban tal cual.
export const CONDESA_VOZ = {
  espejo: 'El espejo caprichoso. Memoricen los cinco símbolos en orden. Pongan atención.',
  polillas: 'Las polillas del armario. Cuenten cuántas salen. Vale equivocarse por una.',
  reloj: 'El reloj descompuesto. Presionen el botón y suéltenlo cuando crean que pasaron {n} segundos. Sin contar en voz alta.',
  puertas: 'Cuatro puertas. Detrás de una estoy yo. Y si dos eligen la misma, no caben.',
  seSalvan: 'Miren quién se salva.',
  pierden: 'Y miren quién pierde una vida.',
  nuevosFantasmas: 'Bienvenidos al otro lado.',
  unaVela: 'Queda una sola vela. Pero la puerta aún no se abre, y los fantasmas quieren tu lugar. Un paso por cada acierto. Si te equivocas, ellos dan dos.',
  empate: 'Un empate. Qué ternura. Solo sale una persona: gana quien acierte primero.',
  gana: 'Alguien sobrevivió. Qué raro.',
};
// Una al azar cada vez que alguien pierde una vida.
export const PULLAS = `Llevo trescientos años aquí y nunca había oído algo así.
Alguien apagó una vela. No fue el viento.
Así contestaba mi mayordomo. Ahora es ese retrato de la pared.
No se preocupen, hay habitaciones de sobra. Para siempre.
Qué respuestas. Hasta la armadura del pasillo suspiró.
La estadía es gratis. Equivocarse, no.`.split('\n');

// ---------- Pura Chispa ----------
// Lo que dice el presentador, además de las frases y los refranes. Las respuestas no se leen: se escriben en el momento.
export const PRESENTADOR = {
  hola: 'Hola, familia.',
  ronda1: 'Primera ronda. Dos frases por persona. ¡A escribir!',
  ronda2: 'Palabra obligada. Ahora tu respuesta tiene que incluir la palabra que te tocó. Los puntos valen doble.',
  refran: 'El refrán roto. Todos terminan el mismo refrán, pero a su manera.',
  repartir: 'Repartan tres chispas entre las que más les gusten.',
  nadie: 'Nadie contestó. Qué silencio tan incómodo.',
  chispazo: '¡Chispazo! Votación unánime.',
  vamos: 'Así vamos.',
  gana: '¡Se acabó! Miren quién ganó.',
  desempate: '¡Tenemos un empate! Una frase más, y solo una persona se lleva la corona.',
  rapido: '¡Otro empate! Entonces gana quien escribió más rápido.',
};
// Cómo empieza Pura Chispa: saludo|reglas. Igual que arriba, sale una distinta cada vez.
export const INTROS_CHISPA = `Hola, familia. Esto es Pura Chispa, el único juego donde pensar demasiado es un problema.|Les llega una frase al celular. Contesten algo gracioso, y los demás votan por la mejor respuesta. Así de fácil. Así de cruel.
Bienvenidos a Pura Chispa. Revisen quién está sentado a su lado. En unos minutos se van a dejar de hablar.|Dos personas contestan la misma frase. El resto decide quién dio más risa. Quien pierda, que culpe a la frase.
Se prendió esto. Soy su presentador, y me pagan lo mismo si se ríen o no.|Contesten desde el celular lo primero que se les ocurra. Los votos dan puntos. Y si todos votan por la misma respuesta, hay chispazo.
Buenas noches. O buenos días. Aquí no juzgamos. Bueno, sí, de eso se trata el juego.|Ustedes escriben tonterías y los demás las califican. Gana quien tenga más puntos, no quien tenga la razón.
Atención, familia. Dejen los chismes un momento. Después van a tener mejores.|Van a recibir frases a medias y preguntas raras. Contesten con gracia, voten sin compasión y no expliquen los chistes. Eso nunca ayuda.`.split('\n');
// Una al azar cuando toca votar.
export const A_VOTAR = `A votar. Sin piedad.
¿Cuál es peor? Digo, mejor.
Elijan con el corazón. O con lo que tengan.
Voten. Aquí nadie se ofende.
¿Cuál les dio más risa?`.split('\n');
export const FRASES = `Lo peor que puede gritar tu mamá desde la cocina
El verdadero ingrediente secreto de la receta familiar
Una excusa creíble para no ir a una boda
Lo que {jugador} hace cuando cree que nadie lo ve
El nombre perfecto para un restaurante embrujado
Lo primero que haría {jugador} si fuera presidente
Mala frase para romper el hielo en un ascensor
El regalo de intercambio que nadie quiere recibir
Lo que de verdad hay dentro de el cajón de los cables viejos
Un nuevo sabor de papitas que sería un fracaso total
La señal inequívoca de que la fiesta ya se terminó
Lo que el perro cuenta de ti a los otros perros
Título de la película sobre la vida de {jugador}
Algo que no deberías decir en el altar
La peor cosa para gritar en un avión
Lo que tu tío dice que inventó él primero
Un superpoder completamente inútil
Lo que {jugador} tiene escondido debajo de la cama
El peor consejo para una primera cita
Una mala razón para llamar a emergencias
Lo que dice la nota que dejó el ratón de los dientes
El nombre de la banda de rock de {jugador}
Un letrero que no quieres ver en un restaurante
Lo que piensa el pollo cuando ve el horno
La peor canción para una boda sería una que se llame así
Lo que en realidad significa «ya voy llegando»
Un invento que haría felices a todos los gatos
El peor nombre para una clínica dental
Lo que encontró el plomero en la casa de {jugador}
Una regla nueva y absurda para el fútbol
Lo que susurran las plantas cuando te vas
La queja más rara en el grupo de WhatsApp del barrio
Lo que nunca debes mezclar con el café
El último mensaje que mandó {jugador} antes de perder el celular
Algo que suena romántico, pero da miedo
Lo que hacen los calcetines que se pierden en la lavadora
Un premio que {jugador} ganaría sin esfuerzo
La peor sorpresa dentro de un regalo
Lo que dice el GPS cuando se harta de ti
Nombre de un champú que nadie compraría
El motivo real por el que se extinguieron los dinosaurios
Una mala idea para una fiesta de cumpleaños
Lo que le pedirías a un genio con muy poca ambición
El peor lugar para quedarse dormido
La frase que arruina cualquier cena familiar
Lo que {jugador} pondría en su tarjeta de presentación
Un deporte olímpico que tu familia ganaría
Lo que hay al final de la fila que nadie sabe para qué es
La mentira más común de los domingos
Un remedio casero que definitivamente no funciona
Lo que el fantasma de la casa anda reclamando
La peor respuesta a «te amo»
El trabajo más raro que podría tener {jugador}
Lo que pasa si no esperas dos horas para meterte a la piscina
Una app que nadie pidió
Cómo se llamaría el perfume de {jugador}
Lo que le dice el tenedor a la cuchara
El peor eslogan para una aerolínea
Algo que tu vecino hace a las tres de la mañana
La nueva materia obligatoria en las escuelas
Lo que hizo {jugador} para que lo sacaran del supermercado
Una mala forma de empezar un discurso
El peor disfraz para una fiesta de disfraces
Lo que de verdad guardan en el sótano
El animal que menos ayuda en una mudanza
Lo que dirá la estatua de {jugador} en el parque
La forma más dramática de decir que no hay papel de baño
Un día festivo que acabas de inventar
Lo más peligroso que hay en el refrigerador
Lo que pasa cuando dejas a {jugador} a cargo de la parrilla
El peor apodo para un cirujano
Un titular de periódico sobre tu familia
Lo que llevaría {jugador} a una isla desierta
La clave del wifi más vergonzosa
Lo que tu vecina sabe de ti
Una película de terror que ocurre en una oficina
El peor momento para que te dé hipo
Lo que diría una silla si pudiera hablar
La razón por la que {jugador} siempre llega tarde
Algo que no quieres escuchar de tu peluquero
Un mal nombre para un barco
Lo que vende el señor de los helados cuando no vende helados
La pregunta que nunca hay que hacerle a la abuela
Cómo espantar a una visita que no se quiere ir
El peor premio de una rifa escolar
Lo que gritaría {jugador} al meter un gol
Una mala idea para hacerse un tatuaje
Lo que dice el horóscopo de {jugador} para mañana
La cosa más elegante que puedes hacer con un balde
El secreto mejor guardado de los magos
La peor manera de pedir un aumento
Lo que de verdad hace el gato todo el día
Una nueva excusa para no lavar los platos
Lo que no puede faltar en el kit de supervivencia de {jugador}
El peor tema para una charla motivacional
Lo que le falta a este mundo
Un mal lugar para poner una sala de masajes
La letra pequeña del contrato de ser primo
Lo que los extraterrestres opinan de nuestras fiestas
La mascota menos recomendable para un departamento`.split('\n');

export const PALABRAS = `calcetín,licuadora,burro,bigote,gallina,sobrino,escoba,dentadura,cocodrilo,sandía,cebolla,mosquito,peluca,taxista,banana,hipo,ventilador,manta,sartén,dentista,guitarra,fantasma,pantufla,queso,trompeta,pingüino,robot,paraguas,pirata,sopa,elefante,almohada,ascensor,pepino,vampiro,tostadora`.split(',');

export const REFRANES = `Camarón que se duerme…
Más vale pájaro en mano…
A caballo regalado…
Al que madruga…
Ojos que no ven…
Perro que ladra…
Dime con quién andas…
Cría cuervos…
El que con niños se acuesta…
No por mucho madrugar…
Donde hubo fuego…
Barriga llena…
A falta de pan…
Árbol que nace torcido…
En casa de herrero…
Cuando el río suena…
Quien ríe de último…
Aunque la mona se vista de seda…
El muerto al pozo…
Agua que no has de beber…
De tal palo…
Más sabe el diablo por viejo…
Candil de la calle…
En boca cerrada…`.split('\n');

// ---------- Trivia ----------
// Pregunta | correcta | incorrecta | incorrecta | incorrecta
export const TRIVIA = `¿Cuál es el país más grande de Sudamérica?|Brasil|Argentina|Perú|Colombia
¿En qué país está Machu Picchu?|Perú|Bolivia|Ecuador|Chile
¿Cuál es el desierto cálido más grande del mundo?|Sahara|Atacama|Gobi|Kalahari
¿Cuántos corazones tiene un pulpo?|Tres|Uno|Dos|Ocho
¿Cuál es el hueso más largo del cuerpo humano?|El fémur|La tibia|El húmero|El radio
¿Cuál es el planeta más grande del sistema solar?|Júpiter|Saturno|Neptuno|La Tierra
¿Quién pintó «Las dos Fridas»?|Frida Kahlo|Diego Rivera|Remedios Varo|Fernando Botero
¿Qué selección ganó el primer Mundial de fútbol, en 1930?|Uruguay|Argentina|Brasil|Italia
¿Qué selección ganó el Mundial de 2022?|Argentina|Francia|Croacia|Marruecos
¿Qué selección masculina ha ganado cinco Mundiales?|Brasil|Alemania|Italia|Argentina
¿Qué canal une el Atlántico con el Pacífico en Centroamérica?|El de Panamá|El de Suez|El de Corinto|El de Kiel
¿Cuál es la capital de Australia?|Canberra|Sídney|Melbourne|Perth
¿Cuál es la capital de Canadá?|Ottawa|Toronto|Montreal|Vancouver
¿Cuál es el océano más grande?|Pacífico|Atlántico|Índico|Ártico
¿Qué gas respiramos en mayor cantidad?|Nitrógeno|Oxígeno|Dióxido de carbono|Helio
¿Qué animal pone los huevos más grandes hoy en día?|El avestruz|El cóndor|El cocodrilo|El pingüino emperador
¿Cuál es el animal terrestre más rápido?|El guepardo|El león|El caballo|El antílope
¿Cuántas patas tiene una araña?|Ocho|Seis|Diez|Doce
¿Cuál es el metal líquido a temperatura ambiente?|Mercurio|Plomo|Aluminio|Estaño
¿Cuál es el símbolo químico del oro?|Au|Or|Ag|Go
¿En qué año llegó el ser humano a la Luna?|1969|1959|1975|1981
¿En qué año llegó Colón a América?|1492|1521|1453|1519
¿En qué año cayó el Muro de Berlín?|1989|1979|1991|1985
¿Quién escribió «Don Quijote de la Mancha»?|Miguel de Cervantes|Lope de Vega|Federico García Lorca|Francisco de Quevedo
¿Qué civilización construyó Chichén Itzá?|Maya|Inca|Olmeca|Azteca
¿Cuál era la capital del Imperio inca?|Cusco|Lima|Quito|Tikal
¿Qué instrumento tiene normalmente 88 teclas?|El piano|El acordeón|El clavecín|La marimba
¿De qué país es originario el tango, junto con Uruguay?|Argentina|Cuba|Chile|España
¿A qué país pertenecen las islas Galápagos?|Ecuador|Perú|Colombia|Costa Rica
¿A qué país pertenece la Isla de Pascua?|Chile|Perú|Ecuador|México
¿Cuál es la cordillera continental más larga del mundo?|Los Andes|El Himalaya|Los Alpes|Las Rocosas
¿Cuál es la montaña más alta de América?|Aconcagua|Chimborazo|Pico de Orizaba|Denali
¿Cuál es el río más caudaloso del mundo?|Amazonas|Nilo|Misisipi|Orinoco
¿Cuál es el país más pequeño del mundo?|Ciudad del Vaticano|Mónaco|San Marino|Malta
¿Qué país tiene forma de bota?|Italia|Grecia|Portugal|Chile
¿Cuántos lados tiene un heptágono?|Siete|Seis|Ocho|Nueve
¿Cuánto es un tercio de 99?|33|30|36|27
¿Cuántos minutos hay en un día?|1440|1240|2400|3600
¿Qué vitamina produce la piel con la luz del sol?|Vitamina D|Vitamina C|Vitamina A|Vitamina K
¿Qué órgano produce la insulina?|El páncreas|El hígado|El riñón|El bazo
¿Cuál es el órgano más extenso del cuerpo humano?|La piel|El cerebro|El hígado|Los pulmones
¿Cuántos dientes suele tener un adulto, contando las muelas del juicio?|32|28|30|36
¿Qué animal es el más grande que existe?|La ballena azul|El elefante africano|El tiburón ballena|El calamar gigante
¿Qué come principalmente el panda gigante?|Bambú|Eucalipto|Peces|Frutas
¿Qué país inventó la pizza margarita, según la tradición?|Italia|Grecia|Francia|Estados Unidos
¿De qué grano se hace la polenta?|Maíz|Trigo|Arroz|Avena
¿Cuál es el ingrediente principal del hummus?|Garbanzo|Lenteja|Frijol|Berenjena
¿Qué especia se saca de la flor del crocus?|Azafrán|Cúrcuma|Pimentón|Canela
¿De qué planta sale el chocolate?|Cacao|Café|Algarrobo|Vainilla
¿Quién pintó «La Gioconda»?|Leonardo da Vinci|Miguel Ángel|Rafael|Botticelli
¿Quién pintó el «Guernica»?|Pablo Picasso|Salvador Dalí|Joan Miró|Francisco de Goya
¿En qué ciudad está la Torre Eiffel?|París|Bruselas|Lyon|Ginebra
¿En qué país están las pirámides de Guiza?|Egipto|Sudán|Marruecos|Jordania
¿En qué ciudad está el Cristo del Corcovado?|Río de Janeiro|São Paulo|Salvador de Bahía|Brasilia
¿Cuál es el idioma con más hablantes nativos del mundo?|Chino mandarín|Inglés|Español|Hindi
¿Qué idioma se habla en Brasil?|Portugués|Español|Brasileño|Francés
¿Quién formuló la teoría de la relatividad?|Albert Einstein|Isaac Newton|Galileo Galilei|Nikola Tesla
¿Quién ganó premios Nobel de Física y de Química?|Marie Curie|Albert Einstein|Louis Pasteur|Rosalind Franklin
¿A qué temperatura hierve el agua al nivel del mar?|100 °C|90 °C|110 °C|80 °C
¿Qué planeta es conocido como el planeta rojo?|Marte|Venus|Mercurio|Urano
¿Cuál es el planeta más cercano al Sol?|Mercurio|Venus|Marte|La Tierra
¿Cada cuántos años se celebran normalmente los Juegos Olímpicos de verano?|Cuatro|Dos|Tres|Cinco
¿Cuántos jugadores por equipo hay en la cancha en el voleibol de sala?|Seis|Cinco|Siete|Nueve
¿Cuántos puntos vale un triple en baloncesto?|Tres|Dos|Uno|Cuatro
¿En qué deporte se usa un «birdie»?|Golf|Tenis|Béisbol|Esgrima
¿Cuál es la isla más grande del Caribe?|Cuba|La Española|Puerto Rico|Jamaica
¿Qué fobia es el miedo a las arañas?|Aracnofobia|Claustrofobia|Acrofobia|Hidrofobia
¿Qué fobia es el miedo a los espacios cerrados?|Claustrofobia|Agorafobia|Acrofobia|Nictofobia
¿Qué emperador romano, según la leyenda, tocaba la lira mientras ardía Roma?|Nerón|Calígula|Augusto|Trajano
¿Qué reina egipcia murió, según la tradición, por la mordida de una serpiente?|Cleopatra|Nefertiti|Hatshepsut|Nefertari
¿Quién escribió «Drácula»?|Bram Stoker|Mary Shelley|Edgar Allan Poe|Arthur Conan Doyle
¿Quién escribió «Frankenstein»?|Mary Shelley|Bram Stoker|Jane Austen|Emily Brontë
¿Qué barco se hundió en 1912 tras chocar con un iceberg?|Titanic|Lusitania|Britannic|Andrea Doria
¿Qué volcán sepultó Pompeya?|Vesubio|Etna|Estrómboli|Krakatoa
¿Cuál es la capital de Japón?|Tokio|Kioto|Osaka|Seúl
¿En qué país está la ciudad de Marrakech?|Marruecos|Túnez|Egipto|Turquía
¿Qué ciudad italiana es famosa por sus canales?|Venecia|Roma|Milán|Nápoles
¿En qué país se inventó el sushi tal como lo conocemos hoy?|Japón|China|Corea del Sur|Tailandia
¿De qué país es típico el queso feta?|Grecia|Francia|Suiza|Italia
¿Cuántas cuerdas tiene un violín?|Cuatro|Seis|Cinco|Ocho
¿Quién compuso la Novena Sinfonía conocida por el «Himno a la alegría»?|Beethoven|Mozart|Bach|Vivaldi
¿Quién pintó «La noche estrellada»?|Vincent van Gogh|Claude Monet|Pablo Picasso|Edvard Munch
¿Quién escribió «Romeo y Julieta»?|William Shakespeare|Charles Dickens|Oscar Wilde|Homero
¿Quién escribió «El principito»?|Antoine de Saint-Exupéry|Julio Verne|Victor Hugo|Roald Dahl
¿En qué país está el Taj Mahal?|India|Pakistán|Irán|Nepal
¿En qué país está la ciudad antigua de Petra?|Jordania|Egipto|Siria|Arabia Saudita
¿Cuál es la montaña más alta del mundo sobre el nivel del mar?|Everest|K2|Kilimanjaro|Mont Blanc
¿Qué animal aparece en la bandera de Sri Lanka?|Un león|Un tigre|Un elefante|Un dragón
¿Cuál es el único mamífero capaz de volar de verdad?|El murciélago|La ardilla voladora|El lémur|El ornitorrinco
¿De qué está hecho el esqueleto de un tiburón?|Cartílago|Hueso|Coral|Queratina
¿En qué continente viven los canguros en estado silvestre?|Oceanía|África|Asia|América
¿Qué animal duerme de pie con frecuencia?|El caballo|El perro|El conejo|El león
¿Qué instrumento mide la temperatura?|El termómetro|El barómetro|El altímetro|El sismógrafo
¿Qué mide un sismógrafo?|Los terremotos|El viento|La lluvia|La humedad
¿Cuántas piezas tiene cada jugador al empezar una partida de ajedrez?|16|12|18|20
¿Qué pieza de ajedrez se mueve en forma de L?|El caballo|El alfil|La torre|La reina
¿Cuántas caras tiene un cubo?|Seis|Ocho|Cuatro|Doce
¿Qué número romano es la letra L?|50|100|500|10
¿De qué color resulta mezclar pintura azul y amarilla?|Verde|Morado|Naranja|Marrón
¿Qué país regaló la Estatua de la Libertad a Estados Unidos?|Francia|Reino Unido|España|Italia
¿En qué ciudad se celebraron los primeros Juegos Olímpicos modernos, en 1896?|Atenas|París|Londres|Roma
¿Cuál es el continente más grande?|Asia|África|América|Europa`.split('\n');

// V| o F| y luego la afirmación
export const VERDAD = `V|Los plátanos son ligeramente radiactivos.
V|La miel puede durar siglos sin echarse a perder.
F|La Gran Muralla China se ve a simple vista desde la Luna.
V|Un día en Venus dura más que un año en Venus.
F|Los murciélagos son ciegos.
V|El corazón de un colibrí puede latir más de mil veces por minuto.
F|El Sol es un planeta.
V|Rusia toca dos continentes.
F|Los humanos usamos solo el 10 % del cerebro.
V|El tomate es, botánicamente, una fruta.
F|Las arañas son insectos.
V|Las vacas tienen un estómago con cuatro compartimentos.
F|El Nilo está en Sudamérica.
V|Los caballitos de mar machos llevan las crías.
F|Napoleón nació en París.
V|El español es idioma oficial en Guinea Ecuatorial.
F|La capital de Turquía es Estambul.
V|La papa es originaria de Sudamérica.
F|Los pingüinos viven en el Polo Norte.
V|Hay más de 200 huesos en el cuerpo de un adulto.
F|Los bebés nacen con menos huesos que un adulto.
V|En Suiza hay más de mil lagos.
F|Portugal y Francia comparten frontera.
V|Ecuador está atravesado por la línea ecuatorial.
F|El agua del mar se congela a la misma temperatura que el agua dulce.
V|Los tiburones ya existían antes que los dinosaurios.
F|El sonido viaja más rápido que la luz.
V|La Antártida se considera un desierto.
F|Los toros se enfurecen por el color rojo.
V|Los flamencos son rosados por lo que comen.
F|Shakespeare escribió «Don Quijote».
V|La Torre Eiffel crece unos centímetros con el calor.
F|El café es originario de Italia.
V|El maíz fue domesticado en México.
F|Una semana tiene 188 horas.
V|El ojo del avestruz es más grande que su cerebro.
F|Los peces no pueden tener dientes.
V|El corazón de una ballena azul pesa más de 100 kilos.
F|El Everest está en Sudáfrica.
V|La Luna se aleja poco a poco de la Tierra.
F|Todos los mamíferos dan a luz crías vivas.
V|Uruguay organizó el primer Mundial de fútbol.
F|El diamante está hecho de vidrio.
V|El vidrio se fabrica principalmente con arena.
F|Marte tiene anillos como los de Saturno.
V|Las huellas de los koalas se parecen a las humanas.`.split('\n');

// ---------- Obra Maestra: Baltasar Barniz, crítico de arte ----------
export const CRITICO = {
  dibujar: 'Cada quien tiene un título en su celular. Dibújenlo, y no le digan a nadie cuál es.',
  prisa: 'Segunda sala. Ahora tendrán la mitad del tiempo para mirar. El arte exige. Yo también.',
  mirar: 'Ahora van a falsificar una obra ajena. La verán solo unos segundos. No parpadeen.',
  otra: 'Una falsificación más. Miren con atención.',
  copiar: 'Se acabó. Cópienla de memoria.',
  exposicion: 'La exposición está abierta. Pasen a ver los daños.',
  todos: 'La original, por unanimidad. Por una vez, estoy de acuerdo.',
  nadie: 'Nadie eligió la original. Estoy horrorizado. Y un poco orgulloso.',
  copia: 'La copia salió mejor que la original. Mis condolencias.',
  justa: 'Ganó la original. A veces hay justicia.',
  mia: 'Una de esas falsificaciones era mía. De nada.',
  sinVotos: 'Nadie votó. El silencio también es una crítica.',
  vamos: 'Así va la subasta.',
  final: 'Última sala. Todos pintan el mismo título, y el público elige la obra maestra.',
  votaFinal: 'Elijan la obra maestra. O la menos dolorosa.',
  desempate: 'Tenemos un empate. Un último dibujo, y solo una firma se queda en la pared.',
  rapido: 'Otro empate. Gana quien terminó primero. La prisa también es un estilo.',
  vacio: 'Nadie dibujó nada. Arte conceptual, supongo.',
  gana: 'Tenemos obra maestra. Apaguen las luces al salir.',
};
// Cómo empieza: saludo|reglas.
export const INTROS_OBRA = `Bienvenidos a mi museo. Soy Baltasar Barniz, crítico de arte. Vine a buscar una obra maestra. Ya los vi, y me voy a sentar.|Cada quien dibuja su título secreto. Después, otros lo copian de memoria. Voten por la mejor versión. Si gana la original, vale más.
Pasen. No toquen nada. Aunque tampoco hay nada que valga la pena tocar.|Dibujen lo que diga su celular. Luego van a falsificar la obra de alguien más, sin saber cómo se llama. Cada voto da puntos, y la original gana más si resulta ser la mejor.
Baltasar Barniz, a sus órdenes. He visto obras que cambiaron el mundo. Hoy vengo a descansar de eso.|Unos dibujan, otros copian de memoria, y el resto elige la mejor versión. Dibujar mal está permitido. Se nota que lo van a aprovechar.
Silencio, por favor. Esto es un museo. O lo era, hasta que llegaron ustedes.|Van a dibujar un título secreto y a falsificar el de alguien más. En la pared van a estar todas las versiones. Voten por la que más les guste.
Pedí artistas. Me mandaron a ustedes. Hagamos lo posible.|Dibujen su título. Memoricen el dibujo de otra persona y cópienlo. Si su copia gusta más que la original, los puntos son suyos.`.split('\n');
export const VOTA_OBRA = `¿Cuál merece quedarse en el museo? Fíjense bien en el título.
Una se queda en la pared. Las demás se van a la bodega.
Voten sin miedo. El título ayuda, la compasión no.
Voten por la mejor. O por la menos peor.
¿Con cuál se quedan? Yo ya elegí, y me reservo el disgusto.`.split('\n');
// Sirven para cualquier dibujo.
export const OPINA = `Interesante. Preocupante, pero interesante.
Se nota el esfuerzo. Se nota demasiado.
Valiente. No dije bueno. Dije valiente.
Aquí hay dolor. Sobre todo el mío.
Los colores me están pidiendo ayuda.
Una obra que hace preguntas. La primera es por qué.
Técnicamente, es un dibujo.
Lo colgaría en mi casa. En el sótano.
Me recuerda a Picasso, si Picasso hubiera tenido prisa.
Hay líneas. Hay formas. Tenemos que hablar.
Esto lo hizo alguien con demasiada seguridad.
No lo entiendo. Eso suele salir carísimo.
Qué atrevimiento. Lo digo como advertencia.
Mi abuelo pintaba igual. Dormido.
Necesito sentarme un momento.
Pura emoción. Nada de anatomía.
En París, esto costaría una fortuna. En multas.
He visto cosas peores. No recuerdo cuándo.
Tiene algo. Ojalá supiera qué.
Un estilo muy personal. Tal vez demasiado.`.split('\n');
export const TITULOS_OBRA = `Un caballo con remordimientos
Un pez que le teme al agua
Una silla harta de todos
Un elefante muy mal escondido
Un fantasma en su primer día de trabajo
Un pulpo que perdió las llaves
Un cactus que quiere un abrazo
Una pizza con demasiada confianza
Un robot que acaba de descubrir el café
Un vampiro en la playa
Una nube con mal carácter
Un dinosaurio en bicicleta
Un gato que sabe lo que hiciste
Un pingüino perdido en el desierto
Un semáforo enamorado
El monstruo de debajo de la cama, durmiendo
Una sirena atrapada en el tráfico
Un huevo frito con ambición
Un extraterrestre pidiendo indicaciones
Una jirafa en un ascensor
Un dragón que solo echa humo
Un zapato buscando a su pareja
La luna cuando nadie la mira
Un pirata que se marea en el barco
Un refrigerador vacío y triste
Un caracol con prisa
Una vaca en el espacio
El último pedazo de pastel
Un perro manejando de noche
Un muñeco de nieve preocupado por el clima
Un león recién salido de la peluquería
Una tortuga en una carrera ilegal
Un aguacate que llegó tarde
Una abuela levantando un auto
Un mago al que le salió mal el truco
Un tiburón en una piscina inflable
Una lámpara que vio demasiado
Un oso en una reunión importante
Una momia que se quedó sin vendas
Un ratón negociando con un gato
Un paraguas que odia mojarse
Un astronauta que olvidó el casco
Un volcán tratando de calmarse
Un cangrejo que no puede aplaudir
Una paloma con un secreto
Un árbol que se quiere ir
Un unicornio que perdió el cuerno
Un esqueleto haciendo ejercicio
Una piñata que sospecha algo
Un reloj que va a llegar tarde
Un plátano huyendo de casa
El sapo que no quiso ser príncipe
Una araña tejiendo un suéter
Un pulpo tocando la batería
Dos hormigas cargando un sofá
Una vela que le teme al fuego
Un toro en una tienda de platos
Un pollo que cruzó la calle y se arrepintió
Un cocodrilo lavándose los dientes
Una bruja con la escoba descompuesta`.split('\n');
export const FINALES_OBRA = `Autorretrato a las seis de la mañana
Lo que de verdad hay dentro de mi cabeza
El animal que deberían inventar
El monstruo que vive en el refrigerador
Mi alma un lunes
Un monumento a la pereza
El billete con mi cara
Un invento que nadie pidió
La mascota que no me dejan tener
Mi plan para conquistar el mundo
El escudo de esta familia
Así me veo cuando bailo
La portada de mi autobiografía
Lo que hacen los muebles cuando no hay nadie
El postre más peligroso del mundo
Un superhéroe completamente inútil
Mi cara cuando me toman fotos sin avisar
El peor lugar para pasar las vacaciones`.split('\n');
