// Le pone versión a los archivos para que ningún navegador mezcle código viejo con nuevo.
// Uso, antes de publicar cambios en js/ o css/: node herramientas/version.mjs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('../', import.meta.url));
const js = [...readdirSync(raiz + 'js').filter(f => f.endsWith('.js')).sort().map(f => 'js/' + f), 'voz/lista.js', 'config.js'];
const css = readdirSync(raiz + 'css').filter(f => f.endsWith('.css')).sort().map(f => 'css/' + f);
const h = createHash('sha256'); for (const f of [...js, ...css]) h.update(f).update(readFileSync(raiz + f));
const v = h.digest('hex').slice(0, 8), mapa = JSON.stringify({ imports: Object.fromEntries(js.map(f => ['./' + f, `./${f}?v=${v}`])) });
for (const p of ['index.html', 'tv.html', 'prueba.html']) {
  let t = readFileSync(raiz + p, 'utf8').replace(/<script type="importmap">.*?<\/script>\n?/s, '').replace(/((?:src|href)="(?:js|css)\/[\w-]+\.(?:js|css))(?:\?v=\w+)?"/g, `$1?v=${v}"`);
  t = t.replace('<link rel="stylesheet"', `<script type="importmap">${mapa}</script>\n<link rel="stylesheet"`);
  writeFileSync(raiz + p, t);
}
console.log('Versión', v);
