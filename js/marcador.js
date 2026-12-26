// El marcador y la eliminación final, iguales en Pura Chispa y en Obra Maestra.
import { $, esc, bicho, cuenta } from './comun.js';

export function hazMarcador(M, J, puntos) {
  const vistos = new Map(J.map(j => [j.id, 0]));
  return {
    // Del último lugar al primero, sumando lo que ganó cada quien desde la vez pasada.
    async muestra(titulo, seg = 5) {
      const o = [...J].sort((a, b) => puntos.get(b.id) - puntos.get(a.id));
      M.pinta(`<h2>${titulo}</h2><div class="marcador">${o.map(j => `<div class="espera">${bicho(j.av)}${esc(j.nombre)}<span>${vistos.get(j.id)}</span></div>`).join('')}</div>`);
      const filas = [...document.querySelectorAll('.marcador>div')];
      await M.funcion(async t => {
        await t(.6);
        for (const [i, j] of [...o.entries()].reverse()) {
          filas[i].classList.replace('espera', 'sale'); M.pop(o.length - i); cuenta(filas[i].querySelector('span'), vistos.get(j.id), puntos.get(j.id)); await t(i === 1 ? .9 : .4);
        }
      });
      o.forEach(j => vistos.set(j.id, puntos.get(j.id)));
      await M.pausa(seg);
    },
    // Van saliendo de escena, del último lugar hacia arriba, hasta que queda quien ganó. Devuelve a quienes tienen más puntos.
    async elimina() {
      const max = Math.max(...puntos.values()), g = J.filter(j => puntos.get(j.id) === max);
      await M.funcion(async t => {
        M.pinta(`<h1>¿Quién ganó?</h1><div class="fila finalistas">${J.map(j => M.persona(j)).join('')}</div>`);
        const para = M.redoble('redoble'); await t(1.8);
        for (const j of J.filter(j => !g.includes(j)).sort((a, b) => puntos.get(a.id) - puntos.get(b.id))) { $(`#mesa .persona[data-id="${CSS.escape(j.id)}"]`)?.classList.add('cae'); M.efecto('caida', .5); await t(1); }
        await t(1); para(); M.efecto('golpe');
        if (g.length > 1) { $('#mesa>h1').textContent = '¡Empate!'; await t(2.2); } else M.efecto('aplauso');
      });
      return g;
    },
  };
}
