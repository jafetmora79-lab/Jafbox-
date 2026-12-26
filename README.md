# Todos a Jugar

Juegos de fiesta originales, en español, para jugar en familia: una pantalla grande (TV o computadora) y cada quien con su celular. Sin instalar nada. De 2 a 8 jugadores.

- **Pura Chispa** (3 a 8): escribe la respuesta más graciosa y gana los votos. Dos rondas de duelos, la segunda con palabra obligada, y un final donde todos rompen el mismo refrán.
- **La Última Vela** (2 a 8): trivia en una mansión a oscuras con la condesa Penumbra. Todos contra todos: solo una persona sale viva. Si fallas vas a una prueba, y ahí siempre pierde alguien. Quien se queda sin velas sigue como fantasma y puede robarse la salida al final.
- **Obra Maestra** (3 a 8): cada quien dibuja un título secreto en su celular, otros ven el dibujo unos segundos y lo falsifican de memoria, y el resto vota por la mejor versión: 500 puntos por voto, y 500 extra si la original resulta la favorita. Al final todos pintan el mismo título. Lo presenta Baltasar Barniz, crítico de arte.

## Ponerlo en marcha

1. **Supabase.** Crea un proyecto. Copia la URL del proyecto y la clave **publishable** (o `anon`) y pégalas en `config.js`. No hacen falta tablas: solo se usa Realtime Broadcast. En los ajustes de Realtime debe estar permitido el acceso público a los canales.
   - Esa clave es pública por diseño. **Nunca** pongas en el repositorio la clave `secret` ni `service_role`.
   - Los proyectos gratuitos se pausan tras un tiempo sin uso. Si la TV se queda en «Conectando…», entra a Supabase y reactívalo.
2. **GitHub Pages.** En *Settings → Pages* elige *Deploy from a branch*, tu rama principal y la carpeta `/ (root)`.
3. Abre `tv.html` en la pantalla grande. Los demás escanean el código QR.

## Jugar

La primera persona en entrar elige el juego desde su celular (también se puede desde la TV). En la barra de la TV:

- **Voz** lee todo en voz alta. La condesa y el presentador de Pura Chispa usan grabaciones (carpeta `voz/`); lo que no esté grabado usa la voz en español del navegador. Las respuestas de los jugadores no se leen.
- **Música**: cada juego trae un tema y otra canción para cuando contestan y la sala tiene la suya (carpeta `musica/`, hechas con [ElevenLabs](https://elevenlabs.io)). En la TV se puede cambiar el tema por una canción propia, que se guarda solo en ese navegador. Baja sola cuando alguien habla.
- **Tiempo: con calma** da 70 % más de tiempo.
- **Nuestras preguntas** guarda frases y trivia de la familia en ese navegador; salen primero.
- **Saltar** no espera a los que faltan.

Para sacar a alguien, haz clic en su dibujo en la sala. Si un celular se recarga, vuelve a entrar con el mismo código y sigue donde iba. Si se recarga la TV, se conserva la sala, pero se pierde el juego en curso.

## Agregar contenido

Los paquetes (Videojuegos, Anime, Absurdos y familia…) están en `js/temas.js` y se prenden o apagan en la TV, en **Opciones → Paquetes**. El contenido original está en `js/contenido.js`, una línea por frase o pregunta. `{jugador}` se cambia por el nombre de un jugador.

### Paquetes de comentarios

`js/paquetes.js` tiene los comentarios de la condesa en La Última Vela, separados por momento: la trivia, cada prueba (espejo, polillas, reloj, puertas) y la ronda final. Pega una línea por comentario entre las comillas invertidas. Una lista vacía no afecta el juego. Mientras una línea no esté grabada, sale escrita en la pantalla sin voz.

### Inicios

Cada juego tiene cinco inicios en `js/contenido.js` (`INTROS_VELA`, `INTROS_CHISPA` e `INTROS_OBRA`), uno por línea: `saludo|reglas`. No se repiten hasta que salgan todos.

### Volver a grabar las voces

Si cambias una frase o una pregunta, esa línea usa la voz del navegador hasta que se grabe de nuevo. Con Node, ffmpeg y una clave de ElevenLabs:

```bash
ELEVENLABS_API_KEY=tu-clave node herramientas/graba.mjs
```

Solo graba lo que falta y borra lo que ya no se usa. El tono de cada personaje está en `herramientas/tono.mjs`. **Nunca** guardes la clave en el repositorio.

### Publicar cambios

Después de tocar algo en `js/` o `css/`, y antes de subirlo, corre esto para que ningún navegador mezcle archivos viejos con nuevos:

```bash
node herramientas/version.mjs
```

## Probar sin juntar a nadie

En la TV, toca **Probar**:

- **Agregar jugadores falsos**: contestan, votan y se equivocan solos. Puedes entrar también con tu celular.
- **Escuchar voces y ver textos** (`prueba.html`): cambia la voz de la condesa, escucha cada efecto y repasa todos los textos.

## Probar sin internet

Con `config.js` vacío funciona entre pestañas del mismo navegador:

```bash
python3 -m http.server 8000
```

Abre `http://localhost:8000/tv.html` y, en otras pestañas, `http://localhost:8000/?j=1`, `?j=2`, `?j=3`: cada número es un jugador distinto.

## Código

| Archivo | Qué hace |
| --- | --- |
| `js/tv.js` | Sala, turnos, relojes, sonido. La TV decide todo. |
| `js/taller.js` | El taller del celular, donde cada quien dibuja su propia vela paso a paso. |
| `js/cerita.js` | Cómo se guardan, se colorean y se filtran esas velas. |
| `js/trazos.js` | Cómo se guardan y se pintan los dibujos de Obra Maestra, y las falsificaciones automáticas. |
| `js/chispa.js`, `js/vela.js`, `js/obra.js` | Las reglas de cada juego. |
| `js/cel.js` | Lo que ve y manda cada celular. |
| `img/` | Personajes: `N.webp` con llama y `Nf.webp` como fantasma. Más los dibujos de cada juego. |
| `js/audio.js` | Efectos, voz y tormenta. |
| `musica/`, `sonidos/` | Canciones y efectos (redobles, golpes, aplausos), hechos con ElevenLabs. |
| `js/musica.js` | Guarda en el navegador la música que eligen. |
| `js/voces.js`, `voz/` | Las grabaciones de la condesa, del presentador y del crítico (hechas con [ElevenLabs](https://elevenlabs.io)). |
| `js/robots.js` | Los jugadores falsos. |
| `js/red.js` | Conexión con Supabase. |

Librerías incluidas: `supabase-js` y `qrcode-generator` (MIT). Tipografías: Climate Crisis, Dela Gothic One, Abril Fatface, Limelight, Bricolage Grotesque, Asap y Patrick Hand (SIL OFL).
