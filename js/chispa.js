// Pura Chispa: escribe algo gracioso y que el grupo vote.
import { esc, mezclar, uno, bicho, plano, dibujo, titulo } from './comun.js';
import { ponEscena } from './escenario.js';
import { sinNombre } from './voces.js';
import { banco } from './temas.js';
import { PRESENTADOR, A_VOTAR, INTROS_CHISPA } from './contenido.js';

const LARGO = 60;
export const resalta = (texto, palabra) => {
  if (!palabra) return esc(texto);
  // plano() de cada letra conserva posiciones, así el resaltado ignora tildes.
  const base = [...texto].map(c => c.normalize('NFD')[0].toLowerCase()).join('');
  const busca = [...palabra].map(c => c.normalize('NFD')[0].toLowerCase()).join('');
  const i = base.indexOf(busca), l = [...texto];
  return i < 0 ? esc(texto) : esc(l.slice(0, i).join('')) + `<mark>${esc(l.slice(i, i + busca.length).join(''))}</mark>` + esc(l.slice(i + busca.length).join(''));
};

export default {
  nombre: 'Pura Chispa', min: 3,
  lema: 'Escribe la respuesta más graciosa y gana los votos del grupo.',
  async jugar(M) {
    ponEscena('chispa');
    const J = [...M.jugadores], puntos = new Map(J.map(j => [j.id, 0]));
    const suma = (j, n) => puntos.set(j.id, puntos.get(j.id) + n);
    const autor = (j, n) => `<div class="autor">${bicho(j.av)}${esc(j.nombre)} <em>+${n}</em></div>`;

    const dice = (...partes) => M.di(partes.join(' '), 'chispa', partes);
    async function marcador(titulo, seg = 7) {
      const o = [...J].sort((a, b) => puntos.get(b.id) - puntos.get(a.id));
      M.pinta(`<h2>${titulo}</h2><div class="marcador">${o.map(j => `<div>${bicho(j.av)}${esc(j.nombre)}<span>${puntos.get(j.id)}</span></div>`).join('')}</div>`);
      await M.pausa(seg);
    }
    async function escribir(titulo, detalle, partes, tareas, seg) {
      M.pinta(`<h1>${titulo}</h1><p>${detalle}</p><div class="fila">${J.map(j => M.persona(j, 'falta')).join('')}</div>`);
      M.suena('pregunta'); dice(...partes);
      return M.pedir({
        quienes: J, seg, cadaUno: M.marcaListo, vista: j => ({ tipo: 'textos', max: LARGO, tareas: tareas(j) }),
        validar: d => Array.isArray(d) ? d.map(x => String(x ?? '').trim().slice(0, LARGO)) : undefined,
      });
    }

    async function ronda(num) {
      const palabraDe = num === 2;
      const orden = mezclar(J), textos = M.sacar(banco('chispa', 'frases'), 'frases', J.length, M.frases()), palabras = mezclar(banco('chispa', 'palabras'));
      const duelos = textos.map((t, i) => {
        const par = [orden[i], orden[(i + 1) % J.length]], otros = J.filter(j => !par.includes(j));
        return { oye: sinNombre(t), texto: t.replaceAll('{jugador}', uno(otros).nombre), par, palabra: palabraDe ? palabras[i % palabras.length] : '', r: ['', ''] };
      });
      M.precargaVoz([...duelos.map(d => d.oye), ...Object.values(PRESENTADOR), ...A_VOTAR], 'chispa');
      const mias = j => duelos.filter(d => d.par.includes(j));
      const resp = await escribir(num === 1 ? 'Primera ronda' : 'Palabra obligada',
        num === 1 ? 'Cada quien recibe dos frases en su celular. ¡Gana la respuesta más graciosa!' : 'Ahora tu respuesta tiene que incluir la palabra que te tocó. Los puntos valen doble.',
        [num === 1 ? PRESENTADOR.ronda1 : PRESENTADOR.ronda2],
        j => mias(j).map(d => ({ pregunta: d.texto, palabra: d.palabra })), 100);
      for (const j of J) mias(j).forEach((d, i) => {
        const t = resp.get(j.id)?.[i] ?? '';
        d.r[d.par.indexOf(j)] = d.palabra && !plano(t).includes(plano(d.palabra)) ? '' : t;
      });
      for (const d of duelos) await duelo(d, num);
    }

    async function duelo(d, mult) {
      const cuerpo = (clases = ['', ''], pies = ['', '']) => `<div class="tarjeta pregunta">${esc(d.texto)}</div><div class="duelo">${[0, 1].map(i =>
        `<div class="resp ${clases[i]}"><div class="tarjeta mano"><span>${d.r[i] ? resalta(d.r[i], d.palabra) : '(en blanco)'}</span></div>${pies[i]}</div>`).join('')}</div>`;
      M.pinta(`<div class="tarjeta pregunta">${esc(d.texto)}</div>`); M.suena('pregunta'); M.di(d.texto, 'chispa', [d.oye]);
      await M.pausa(4); await M.hastaCallar();
      if (!d.r[0] && !d.r[1]) { M.pinta(`<h2>Nadie contestó «${esc(d.texto)}»</h2><p>Qué silencio tan incómodo.</p>`); dice(PRESENTADOR.nadie); return M.pausa(4); }
      const vacio = d.r.findIndex(x => !x);
      const premio = [0, 0], votos = [[], []]; let chispazo = false;
      if (vacio >= 0) premio[1 - vacio] = 500 * mult;
      else if (plano(d.r[0]) === plano(d.r[1])) premio[0] = premio[1] = 500 * mult;
      else {
        M.pinta(cuerpo()); dice(uno(A_VOTAR));
        const votan = J.filter(j => !d.par.includes(j));
        const v = await M.pedir({
          quienes: votan, seg: 20, gracias: 'Voto recibido.', validar: x => x === 0 || x === 1 ? x : undefined,
          vista: () => ({ tipo: 'opciones', titulo: '¿Cuál te dio más risa?', mano: true, opciones: d.r.map((t, i) => ({ v: i, t })) }),
          resto: { tipo: 'espera', titulo: 'Están votando tu respuesta', texto: 'Cara de inocente, por favor.' },
        });
        for (const j of votan) if (v.has(j.id)) votos[v.get(j.id)].push(j);
        const total = votos[0].length + votos[1].length;
        if (total) [0, 1].forEach(i => { premio[i] = Math.round(1000 * mult * votos[i].length / total / 10) * 10; });
        const g = votos.findIndex(x => x.length === total);
        if (total > 1 && g >= 0) { chispazo = true; premio[g] += 500 * mult; }
      }
      d.par.forEach((j, i) => suma(j, premio[i]));
      const gana = premio[0] === premio[1] ? -1 : premio[0] > premio[1] ? 0 : 1;
      M.pinta(cuerpo([0, 1].map(i => i === gana ? 'gana' : ''), [0, 1].map(i => autor(d.par[i], premio[i]) + `<div class="votos">${votos[i].map(j => bicho(j.av)).join('')}</div>`))
        + (chispazo ? `<div class="chispazo">${dibujo('chispa')}¡Chispazo! Votación unánime</div>` : ''));
      M.suena(chispazo ? 'final' : 'bien'); if (chispazo) dice(PRESENTADOR.chispazo);
      await M.pausa(chispazo ? 8 : 6.5);
    }

    async function refran() {
      const vale = Math.round(2400 / J.length / 50) * 50; // con más gente hay más chispas, así que cada una vale menos
      const [r] = M.sacar(banco('chispa', 'refranes'), 'refranes', 1);
      const resp = await escribir('El refrán roto', `Todos terminan el mismo refrán, pero a su manera: «${r}»`, [PRESENTADOR.refran, r], () => [{ pregunta: r, palabra: '' }], 70);
      const hay = mezclar(J.filter(j => resp.get(j.id)?.[0]).map(j => ({ j, t: resp.get(j.id)[0], n: 0 })));
      if (!hay.length) return;
      const pinta = fin => M.pinta(`<div class="tarjeta pregunta">${esc(r)}</div><div class="rejilla" style="--n:${Math.min(4, hay.length > 4 ? Math.ceil(hay.length / 2) : hay.length)}">${hay.map(h =>
        `<div class="resp ${fin && h.n === Math.max(...hay.map(x => x.n)) && h.n ? 'gana' : ''}"><div class="tarjeta"><div class="mano">${esc(h.t)}</div>${fin ? `<small>${esc(h.j.nombre)}: ${h.n} ${h.n === 1 ? 'chispa' : 'chispas'}, +${h.n * vale}</small>` : ''}</div></div>`).join('')}</div>${fin ? '' : '<p>Reparte tres chispas entre las que más te gusten.</p>'}`);
      pinta(false); if (hay.length > 1) dice(PRESENTADOR.repartir);
      if (hay.length > 1) {
        const votos = await M.pedir({
          quienes: J, seg: 45, gracias: 'Chispas repartidas.',
          vista: j => ({ tipo: 'repartir', titulo: 'Reparte tres chispas', total: 3, opciones: hay.map((h, v) => ({ v, t: h.t, id: h.j.id })).filter(o => o.id !== j.id).map(({ v, t }) => ({ v, t })) }),
          validar: (d, j) => Array.isArray(d) && d.length <= 3 && d.every(v => hay[v] && hay[v].j !== j) ? d : undefined,
        });
        for (const d of votos.values()) d.forEach(v => hay[v].n++);
      }
      hay.sort((a, b) => b.n - a.n).forEach(h => suma(h.j, h.n * vale));
      pinta(true); M.suena('bien'); await M.pausa(11);
    }

    M.pinta(`<h1>${titulo('chispa')}</h1>${dibujo('risa', 'media')}`); M.celulares({ tipo: 'espera', titulo: 'Prepárate', texto: 'Ve pensando en algo gracioso.' }); M.suena('final');
    const intro = M.sacar(INTROS_CHISPA, 'intros-chispa', 1)[0].split('|');
    M.precargaVoz(intro, 'chispa'); await M.pausa(3);
    for (const t of intro) { M.pinta(`<div class="tarjeta pregunta">${t}</div>${dibujo('risa', 'media')}`); dice(t); await M.pausa(5); await M.hastaCallar(); }
    await ronda(1); dice(PRESENTADOR.vamos); await marcador('Así vamos');
    await ronda(2); dice(PRESENTADOR.vamos); await marcador('Así vamos');
    await refran();
    const max = Math.max(...puntos.values()), g = J.filter(j => puntos.get(j.id) === max);
    M.celulares(j => ({ tipo: 'espera', titulo: g.includes(j) ? '¡Ganaste!' : 'Fin del juego', texto: `Hiciste ${puntos.get(j.id)} puntos.` }));
    M.pinta(`<h1>${g.length > 1 ? 'Empate de chispas' : 'Pura chispa'}</h1><div class="fila podio gana-todo">${dibujo('confeti', 'papelitos')}${dibujo('confeti', 'papelitos der')}${g.map(j => M.persona(j)).join('')}</div><p>${max} puntos</p>`);
    M.suena('final'); M.di('¡Ganó ' + g.map(j => j.nombre).join(' y ') + '!', 'chispa', [PRESENTADOR.gana]);
    await M.pausa(8); await marcador('Marcador final', 12);
  },
};
