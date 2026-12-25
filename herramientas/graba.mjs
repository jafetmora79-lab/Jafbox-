// Graba las voces de los juegos con Cartesia. Uso: CARTESIA_KEY=... node herramientas/graba.mjs
// Solo graba lo que falta. Necesita Node 18 o más nuevo y ffmpeg.
import { readdirSync, writeFileSync, existsSync, unlinkSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { guion, clave } from '../js/voces.js';

const dir = fileURLToPath(new URL('../voz/', import.meta.url));
const VOCES = {
  // Dos semitonos más grave, con eco de salón vacío.
  condesa: { voz: '1cc00672-e9d4-455e-b3fb-31dfb7aad231', emocion: 'excited', efecto: 'asetrate=44100*0.891,aresample=44100,atempo=1.03,bass=g=3:f=140,apad=pad_dur=0.8,aecho=0.9:0.45:43|97|171:0.2|0.13|0.08,loudnorm=I=-16:TP=-1.5' },
  chispa: { voz: 'bef24f4f-adc9-4cef-acbf-cc1ceb98224b', efecto: 'loudnorm=I=-16:TP=-1.5' },
};
const llave = process.env.CARTESIA_KEY;
const textos = guion(), claves = new Map(textos.map(([q, t]) => [clave(t, q), [q, t]]));
if (claves.size !== textos.length) throw new Error('Dos textos tienen la misma clave: cambia una palabra en uno.');
const faltan = [...claves].filter(([k]) => !existsSync(dir + k + '.mp3'));
console.log(`${textos.length} líneas, faltan ${faltan.length} (${faltan.reduce((n, [, [, t]]) => n + t.length, 0)} letras)`);
if (faltan.length && !llave) throw new Error('Falta CARTESIA_KEY');

async function graba(k, [quien, t]) {
  const { voz, emocion, efecto } = VOCES[quien];
  for (let intento = 1; ; intento++) {
    const r = await fetch('https://api.cartesia.ai/tts/bytes', { method: 'POST', headers: { 'Cartesia-Version': '2026-08-14', 'X-API-Key': llave, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model_id: 'sonic-3.6', transcript: t, voice: voz, language: 'es', output_format: { container: 'wav', encoding: 'pcm_s16le', sample_rate: 44100 }, generation_config: { speed: 1, volume: 1, emotion: emocion } }) });
    if (r.ok) {
      const f = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', 'pipe:0', '-af', efecto, '-ar', '44100', '-ac', '1', '-b:a', '64k', dir + k + '.mp3'], { input: Buffer.from(await r.arrayBuffer()) });
      if (f.status) throw new Error('ffmpeg: ' + f.stderr);
      return;
    }
    if ((r.status !== 429 && r.status < 500) || intento > 5) throw new Error(`Cartesia respondió ${r.status}: ${(await r.text()).slice(0, 200)}`);
    await new Promise(ok => setTimeout(ok, 1500 * intento));
  }
}
let fallo = null;
await Promise.all([1, 2].map(async () => { while (faltan.length && !fallo) { const [k, t] = faltan.shift(); try { await graba(k, t); } catch (e) { fallo = e; } } }));
for (const f of readdirSync(dir)) if (f.endsWith('.mp3') && !claves.has(f.slice(0, -4))) unlinkSync(dir + f);
const hay = [...claves.keys()].filter(k => existsSync(dir + k + '.mp3'));
writeFileSync(dir + 'lista.js', `// Lo escribe herramientas/graba.mjs\nexport const GRABADAS = ${JSON.stringify(hay)};\n`);
console.log(`Listas ${hay.length} de ${claves.size}`);
if (fallo) { console.error(fallo.message); process.exit(1); }
