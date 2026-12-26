// Graba las voces de los juegos con ElevenLabs. Uso: ELEVENLABS_API_KEY=... node herramientas/graba.mjs [carpeta]
// Solo graba lo que falta. Con una carpeta, graba ahí todo de nuevo sin tocar voz/ (para cambiar de voz).
// SOLO=condesa, chispa o critico graba a uno nada más. Necesita Node 18 o más nuevo y ffmpeg.
import { readdirSync, writeFileSync, existsSync, unlinkSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { guion, clave } from '../js/voces.js';
import { actua } from './tono.mjs';

const aparte = process.argv[2], dir = aparte ? resolve(aparte) + '/' : fileURLToPath(new URL('../voz/', import.meta.url)), solo = process.env.SOLO;
mkdirSync(dir, { recursive: true });
const VOCES = {
  // Yolanda, dos semitonos más grave y con eco de salón vacío.
  condesa: { voz: 'T2hVhY4eduzTokIkSWvV', efecto: 'asetrate=44100*0.891,aresample=44100,atempo=1.03,bass=g=3:f=140,apad=pad_dur=0.8,aecho=0.9:0.45:43|97|171:0.2|0.13|0.08,loudnorm=I=-16:TP=-1.5' },
  // Octavio.
  chispa: { voz: 'EPhJll7J81Wbv4SfWgUi', efecto: 'loudnorm=I=-16:TP=-1.5' },
  // Teodoro.
  critico: { voz: 'qiGfuDGw5IfZ7sLZHB6k', efecto: 'loudnorm=I=-16:TP=-1.5' },
};
const llave = process.env.ELEVENLABS_API_KEY;
const textos = guion(), claves = new Map(textos.map(([q, t]) => [clave(t, q), [q, t]]));
if (claves.size !== textos.length) throw new Error('Dos textos tienen la misma clave: cambia una palabra en uno.');
const faltan = [...claves].filter(([k, [q]]) => (!solo || q === solo) && !existsSync(dir + k + '.mp3'));
console.log(`${textos.length} líneas, faltan ${faltan.length} (${faltan.reduce((n, [, [, t]]) => n + t.length, 0)} letras)`);
if (faltan.length && !llave) throw new Error('Falta ELEVENLABS_API_KEY');
let gasto = 0;

async function graba(k, [quien, t]) {
  const { voz, efecto } = VOCES[quien];
  for (let intento = 1; ; intento++) {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voz}?output_format=mp3_44100_128`, { method: 'POST', headers: { 'xi-api-key': llave, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model_id: 'eleven_v4', language_code: 'es', text: actua(t, quien), voice_settings: { stability: 1, similarity_boost: .75 } }) });
    if (r.ok) {
      gasto += Number(r.headers.get('character-cost')) || 0;
      const f = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', 'pipe:0', '-af', efecto, '-ar', '44100', '-ac', '1', '-b:a', '64k', dir + k + '.mp3'], { input: Buffer.from(await r.arrayBuffer()) });
      if (f.status) throw new Error('ffmpeg: ' + f.stderr);
      return;
    }
    if ((r.status !== 429 && r.status < 500) || intento > 5) throw new Error(`ElevenLabs respondió ${r.status}: ${(await r.text()).slice(0, 300)}`);
    await new Promise(ok => setTimeout(ok, 1500 * intento));
  }
}
let fallo = null;
await Promise.all([1, 2, 3].map(async () => { while (faltan.length && !fallo) { const [k, t] = faltan.shift(); try { await graba(k, t); } catch (e) { fallo = e; } } }));
if (!aparte) for (const f of readdirSync(dir)) if (f.endsWith('.mp3') && !claves.has(f.slice(0, -4))) unlinkSync(dir + f);
const hay = [...claves.keys()].filter(k => existsSync(dir + k + '.mp3'));
if (!aparte) writeFileSync(dir + 'lista.js', `// Lo escribe herramientas/graba.mjs\nexport const GRABADAS = ${JSON.stringify(hay)};\n`);
console.log(`Listas ${hay.length} de ${claves.size}. Créditos: ${gasto}`);
if (fallo) { console.error(fallo.message); process.exit(1); }
