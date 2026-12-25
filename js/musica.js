// La música de cada juego. La elige la familia en la TV (Opciones → Música) y se guarda solo en ese navegador:
// no se sube a internet ni forma parte del repositorio.
const abre = () => new Promise((ok, mal) => {
  const r = indexedDB.open('todos-a-jugar', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('musica');
  r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error);
});
async function haz(modo, f) {
  const db = await abre();
  try { return await new Promise((ok, mal) => { const t = db.transaction('musica', modo), r = f(t.objectStore('musica')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => mal(t.error); }); }
  finally { db.close(); }
}
const urls = new Map();
const olvida = k => { const u = urls.get(k); if (u) URL.revokeObjectURL(u.url); urls.delete(k); };
export async function guardaPista(k, archivo) {
  await haz('readwrite', s => s.put({ nombre: archivo.name, datos: archivo }, k)); olvida(k);
  navigator.storage?.persist?.().catch(() => {}); // que el navegador no la borre para hacer espacio
}
export async function quitaPista(k) { await haz('readwrite', s => s.delete(k)); olvida(k); }
// { nombre, url } o null si no hay.
export async function pista(k) {
  if (!urls.has(k)) { const p = await haz('readonly', s => s.get(k)).catch(() => null); if (!p) return null; urls.set(k, { nombre: p.nombre, url: URL.createObjectURL(p.datos) }); }
  return urls.get(k);
}
