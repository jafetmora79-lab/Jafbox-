// Pura Chispa: escribe algo gracioso y que el grupo vote.
import { $, esc, mezclar, uno, bicho, plano, dibujo, titulo, cuenta } from './comun.js';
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
    const autor = (j, n = '') => `<div class="autor">${bicho(j.av)}${esc(j.nombre)}${n === '' ? '' : ` <em>+${n}</em>`}</div>`;

    const dice = (...partes) => M.di(partes.join(' '), 'chispa', partes);
    // Del último lugar al primero, sumando lo que ganó cada quien desde la vez pasada.
    const vistos = new Map(J.map(j => [j.id, 0]));
    async function marcador(titulo, seg = 5) {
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
    }
    async function escribir(titulo, detalle, partes, tareas, seg, quienes = J) {
      M.pinta(`<h1>${titulo}</h1><p>${detalle}</p><div class="fila">${quienes.map(j => M.persona(j, 'falta')).join('')}</div>`);
      M.suena('pregunta'); dice(...partes);
      return M.pedir({
        quienes, seg, cadaUno: M.marcaListo, vista: j => ({ tipo: 'textos', max: LARGO, tareas: tareas(j) }),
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
      await M.funcion(async t => { M.pinta(`<h1>¡A ver qué escribieron!</h1>${dibujo('risa', 'media')}`); const para = M.redoble('redoble'); await t(2.2); para(); M.efecto('golpe'); await t(.9); });
      for (const [i, d] of duelos.entries()) await duelo(d, num, `${i + 1} de ${duelos.length}`);
    }

    // d.rapida solo viene en el desempate: ahí se cuentan votos en vez de puntos, y si empatan gana la respuesta más rápida (0 o 1).
    // Devuelve qué respuesta ganó, o -1.
    async function duelo(d, mult, num) {
      const final = d.rapida != null, dePunto = n => final ? `${n} ${n === 1 ? 'voto' : 'votos'}` : '+' + n;
      // Todo el duelo es una sola escena: se pinta una vez y se va descubriendo.
      M.pinta(`<div class="tarjeta pregunta sola" data-num="${num}">${esc(d.texto)}</div><div class="duelo">${[0, 1].map(i =>
        `<div class="resp espera" style="--d:${i ? -1 : 1}"><div class="tarjeta mano"><span>${d.r[i] ? resalta(d.r[i], d.palabra) : '(en blanco)'}</span><b class="suma" hidden>0</b></div><div class="votos"></div>${autor(d.par[i])}</div>`).join('')}</div>`);
      M.suena('pregunta'); M.di(d.texto, 'chispa', [d.oye]);
      const R = [...document.querySelectorAll('.duelo .resp')], S = R.map(x => x.querySelector('.suma'));
      await M.pausa(2.5); await M.hastaCallar();
      if (!d.r[0] && !d.r[1]) { M.pinta(`<h2>Nadie contestó «${esc(d.texto)}»</h2><p>Qué silencio tan incómodo.</p>`); dice(PRESENTADOR.nadie); await M.pausa(4); return -1; }
      await M.funcion(async t => {
        await t(.8); $('.sola')?.classList.remove('sola'); await t(.7);
        for (const i of [0, 1]) { R[i].classList.replace('espera', 'sale'); M.pop(i * 4); await t(2 + d.r[i].length * .03); } // un momento para leer y reírse
      });
      R.forEach(x => x.classList.replace('espera', 'sale'));
      const vacio = d.r.findIndex(x => !x), iguales = vacio < 0 && plano(d.r[0]) === plano(d.r[1]);
      const premio = [0, 0], votos = [[], []]; let chispazo = false;
      if (vacio >= 0) premio[1 - vacio] = 500 * mult;
      else if (iguales) premio[0] = premio[1] = 500 * mult;
      else {
        dice(uno(A_VOTAR));
        const votan = J.filter(j => !d.par.includes(j));
        const v = await M.pedir({
          quienes: votan, seg: 20, gracias: 'Voto recibido.', validar: x => x === 0 || x === 1 ? x : undefined,
          vista: () => ({ tipo: 'opciones', titulo: '¿Cuál te dio más risa?', mano: true, opciones: d.r.map((t, i) => ({ v: i, t })) }),
          resto: { tipo: 'espera', titulo: 'Están votando tu respuesta', texto: 'Cara de inocente, por favor.' },
        });
        for (const j of votan) if (v.has(j.id)) votos[v.get(j.id)].push(j);
        const total = votos[0].length + votos[1].length;
        if (total) [0, 1].forEach(i => { premio[i] = final ? votos[i].length : Math.round(1000 * mult * votos[i].length / total / 10) * 10; });
        const g = votos.findIndex(x => x.length === total);
        if (!final && total > 1 && g >= 0) { chispazo = true; premio[g] += 500 * mult; }
      }
      if (!final) d.par.forEach((j, i) => suma(j, premio[i]));
      const parejo = premio[0] === premio[1], gana = parejo ? (final ? d.rapida : -1) : premio[0] > premio[1] ? 0 : 1, total = votos[0].length + votos[1].length;
      await M.hastaCallar();
      await M.funcion(async t => {
        // Los votos caen de uno en uno, alternados, para que no se sepa quién gana hasta el final.
        const para = M.redoble('redoble'), cola = [0, 1].map(i => mezclar(votos[i])), va = [0, 0], menos = gana === 0 ? 1 : 0, punto = n => final ? n : Math.round(1000 * mult * n / total / 10) * 10;
        for (let k = 0; k < total; k++) {
          const i = cola[menos].length && (k % 2 === 0 || !cola[1 - menos].length) ? menos : 1 - menos, antes = va[i];
          va[i] = votos[i].length - cola[i].length + 1;
          R[i].querySelector('.votos').insertAdjacentHTML('beforeend', bicho(cola[i].pop().av)); S[i].hidden = false; cuenta(S[i], punto(antes), punto(va[i]), 350, dePunto); M.pop(k * 2);
          await t(Math.max(.45, Math.min(.85, 4.5 / total)));
        }
        await t(total ? 1 : 1.6); para();
        if (final && parejo) {
          $('.duelo')?.insertAdjacentHTML('beforeend', '<div class="aviso" style="bottom:-.9rem">¡Empate! Gana la más rápida</div>'); M.efecto('golpe'); dice(PRESENTADOR.rapido);
          await t(3.2); $('.aviso')?.remove();
        }
        if (gana < 0) {
          R.forEach(x => x.classList.add('topa')); await t(.35); M.efecto('empujon');
          $('.duelo')?.insertAdjacentHTML('beforeend', `<div class="aviso">${iguales ? '¡Pensaron lo mismo!' : total ? '¡Empate!' : 'Nadie votó'}</div>`);
        } else {
          // Quien gana toma impulso, saca a la otra de la pantalla y se queda en el centro con la corona.
          R[gana].classList.add('empuja'); R[1 - gana].classList.add('vuela'); await t(.5); M.efecto('empujon'); await t(.75);
          R[1 - gana].className = 'resp ida'; R[gana].classList.add('gana'); R[gana].insertAdjacentHTML('afterbegin', dibujo('corona', 'corona')); M.efecto('golpe');
          $('.duelo')?.insertAdjacentHTML('beforeend', `<div class="perdio ${gana ? '' : 'der'}">${autor(d.par[1 - gana], final ? '' : premio[1 - gana])}</div>`);
        }
        R.forEach((x, i) => { x.classList.add('firma'); S[i].hidden = final && !total; S[i].textContent = dePunto(final ? votos[i].length : premio[i]); });
        if (chispazo) { await t(.9); $('#mesa').insertAdjacentHTML('beforeend', `<div class="chispazo">${dibujo('chispa')}¡Chispazo! Votación unánime</div>`); M.efecto('aplauso'); dice(PRESENTADOR.chispazo); }
        else if (total || final) { await t(.5); M.efecto('aplauso', .5); }
      });
      await M.pausa(chispazo ? 5 : 4); await M.hastaCallar();
      return gana;
    }

    // Una frase más entre quienes empataron en primer lugar. Devuelve a quien gana, o null si nadie escribió nada.
    async function desempate(g) {
      const [f] = M.sacar(banco('chispa', 'frases'), 'frases', 1, M.frases()), otros = J.filter(j => !g.includes(j));
      const oye = sinNombre(f), texto = f.replaceAll('{jugador}', uno(otros.length ? otros : J).nombre);
      const resp = await escribir('¡Desempate!', 'Una frase más. Solo una persona se lleva la corona.', [PRESENTADOR.desempate], () => [{ pregunta: texto, palabra: '' }], 60, g);
      // resp guarda el orden en que llegaron: la primera es la más rápida.
      const hay = [...resp].filter(([, r]) => r?.[0]).map(([id, r]) => ({ j: J.find(j => j.id === id), t: r[0], n: 0 }));
      await M.hastaCallar();
      if (!hay.length) { M.pinta('<h2>Nadie contestó el desempate</h2><p>Entonces comparten la corona.</p>'); dice(PRESENTADOR.nadie); await M.pausa(4); return null; }
      if (g.length === 2) {
        const par = mezclar(g), i = await duelo({ par, texto, oye, palabra: '', r: par.map(j => hay.find(h => h.j === j)?.t ?? ''), rapida: par.indexOf(hay[0].j) }, 1, 'Desempate');
        return par[i];
      }
      const rejas = mezclar(hay), n = rejas.length, cols = Math.min(4, n > 4 ? Math.ceil(n / 2) : n);
      M.pinta(`<div class="tarjeta pregunta" data-num="Desempate">${esc(texto)}</div><div class="rejilla" style="--n:${cols}">${rejas.map(h =>
        `<div class="resp espera"><div class="tarjeta"><div class="mano">${esc(h.t)}</div><small>&nbsp;</small></div></div>`).join('')}</div>`);
      rejas.forEach((h, i) => { h.el = document.querySelectorAll('.rejilla .resp')[i]; });
      M.suena('pregunta'); M.di(texto, 'chispa', [oye]); await M.pausa(2); await M.hastaCallar();
      await M.funcion(async t => { for (const [i, h] of rejas.entries()) { h.el.classList.replace('espera', 'sale'); M.pop(i); await t(Math.max(1.2, 2.6 - n * .15)); } });
      rejas.forEach(h => h.el.classList.replace('espera', 'sale'));
      if (n > 1) {
        dice(uno(A_VOTAR));
        const v = await M.pedir({
          quienes: J, seg: 30, gracias: 'Voto recibido.', validar: (x, j) => rejas[x] && rejas[x].j !== j ? x : undefined,
          vista: j => ({ tipo: 'opciones', titulo: '¿Cuál te dio más risa?', mano: true, opciones: rejas.map((h, i) => ({ v: i, t: h.t, id: h.j.id })).filter(o => o.id !== j.id).map(({ v, t }) => ({ v, t })) }),
        });
        for (const x of v.values()) rejas[x].n++;
      }
      const mejor = Math.max(...hay.map(h => h.n)), punta = hay.filter(h => h.n === mejor), gana = punta[0], sitio = rejas.indexOf(gana);
      await M.hastaCallar();
      await M.funcion(async t => {
        const para = M.redoble('redoble'), fuera = async (h, k) => {
          const i = rejas.indexOf(h); h.el.style.setProperty('--d', i % cols < sitio % cols || (i % cols === sitio % cols && i % cols < cols / 2) ? 1 : -1);
          h.el.classList.add('vuela'); M.pop(-k); await t(.5); M.efecto('empujon', .7); await t(.7); h.el.className = 'resp ida';
        };
        const pie = h => { h.el.querySelector('small').textContent = `${h.j.nombre}: ${h.n} ${h.n === 1 ? 'voto' : 'votos'}`; };
        await t(1);
        for (const [k, h] of rejas.filter(h => !punta.includes(h)).sort((a, b) => a.n - b.n).entries()) { pie(h); await t(.6); await fuera(h, k); }
        if (punta.length > 1) { para(); punta.forEach(pie); $('.rejilla')?.insertAdjacentHTML('afterend', '<p>¡Empate! Gana la más rápida</p>'); M.efecto('golpe'); dice(PRESENTADOR.rapido); await t(3.2); for (const [k, h] of punta.slice(1).entries()) await fuera(h, k); }
        else await t(.8);
        para(); pie(gana); gana.el.classList.add('gana'); gana.el.insertAdjacentHTML('afterbegin', dibujo('corona', 'corona')); M.efecto('golpe'); await t(.5); M.efecto('aplauso');
      });
      await M.pausa(4); await M.hastaCallar();
      return gana.j;
    }

    async function refran() {
      const vale = Math.round(2400 / J.length / 50) * 50; // con más gente hay más chispas, así que cada una vale menos
      const [r] = M.sacar(banco('chispa', 'refranes'), 'refranes', 1);
      const resp = await escribir('El refrán roto', `Todos terminan el mismo refrán, pero a su manera: «${r}»`, [PRESENTADOR.refran, r], () => [{ pregunta: r, palabra: '' }], 70);
      const hay = mezclar(J.filter(j => resp.get(j.id)?.[0]).map(j => ({ j, t: resp.get(j.id)[0], n: 0 })));
      if (!hay.length) return;
      M.pinta(`<div class="tarjeta pregunta">${esc(r)}</div><div class="rejilla" style="--n:${Math.min(4, hay.length > 4 ? Math.ceil(hay.length / 2) : hay.length)}">${hay.map(h =>
        `<div class="resp espera"><div class="tarjeta"><div class="mano">${esc(h.t)}</div><small>&nbsp;</small></div></div>`).join('')}</div><p>${hay.length > 1 ? 'Reparte tres chispas entre las que más te gusten.' : 'Una sola respuesta. Gana por insistencia.'}</p>`);
      hay.forEach((h, i) => { h.el = document.querySelectorAll('.rejilla .resp')[i]; });
      await M.hastaCallar();
      await M.funcion(async t => { await t(1); for (const [i, h] of hay.entries()) { h.el.classList.replace('espera', 'sale'); M.pop(i); await t(Math.max(1.2, 2.6 - hay.length * .15)); } });
      hay.forEach(h => h.el.classList.replace('espera', 'sale'));
      if (hay.length > 1) dice(PRESENTADOR.repartir);
      if (hay.length > 1) {
        const votos = await M.pedir({
          quienes: J, seg: 45, gracias: 'Chispas repartidas.',
          vista: j => ({ tipo: 'repartir', titulo: 'Reparte tres chispas', total: 3, opciones: hay.map((h, v) => ({ v, t: h.t, id: h.j.id })).filter(o => o.id !== j.id).map(({ v, t }) => ({ v, t })) }),
          validar: (d, j) => Array.isArray(d) && d.length <= 3 && d.every(v => hay[v] && hay[v].j !== j) ? d : undefined,
        });
        for (const d of votos.values()) d.forEach(v => hay[v].n++);
      }
      hay.forEach(h => suma(h.j, h.n * vale));
      const mejor = Math.max(...hay.map(h => h.n)), ganan = hay.filter(h => h.n && h.n === mejor);
      await M.hastaCallar();
      await M.funcion(async t => {
        const pie = h => { h.el.querySelector('small').textContent = `${h.j.nombre}: ${h.n} ${h.n === 1 ? 'chispa' : 'chispas'}, +${h.n * vale}`; };
        $('#mesa>p')?.classList.add('espera'); const para = M.redoble('redoble'); await t(1);
        for (const [i, h] of hay.filter(h => !ganan.includes(h)).sort((a, b) => a.n - b.n).entries()) { pie(h); h.el.classList.add('apagada'); M.pop(i); await t(.8); }
        await t(1.4); para();
        ganan.forEach(h => { pie(h); h.el.classList.add('gana'); h.el.insertAdjacentHTML('afterbegin', dibujo('corona', 'corona')); });
        if (ganan.length) { M.efecto('golpe'); await t(.5); M.efecto('aplauso'); }
      });
      await M.pausa(7);
    }

    M.pinta(`<h1>${titulo('chispa')}</h1>${dibujo('risa', 'media')}`); M.celulares({ tipo: 'espera', titulo: 'Prepárate', texto: 'Ve pensando en algo gracioso.' }); M.suena('final');
    const intro = M.sacar(INTROS_CHISPA, 'intros-chispa', 1)[0].split('|');
    M.precargaVoz(intro, 'chispa'); await M.pausa(3);
    for (const t of intro) { M.pinta(`<div class="tarjeta pregunta">${t}</div>${dibujo('risa', 'media')}`); dice(t); await M.pausa(5); await M.hastaCallar(); }
    await ronda(1); dice(PRESENTADOR.vamos); await marcador('Así vamos');
    await ronda(2); dice(PRESENTADOR.vamos); await marcador('Así vamos');
    await refran();
    const max = Math.max(...puntos.values()); let g = J.filter(j => puntos.get(j.id) === max);
    // Van saliendo de escena, del último lugar hacia arriba, hasta que queda quien ganó.
    await M.funcion(async t => {
      M.pinta(`<h1>¿Quién ganó?</h1><div class="fila finalistas">${J.map(j => M.persona(j)).join('')}</div>`);
      const para = M.redoble('redoble'); await t(1.8);
      for (const j of J.filter(j => !g.includes(j)).sort((a, b) => puntos.get(a.id) - puntos.get(b.id))) { $(`#mesa .persona[data-id="${CSS.escape(j.id)}"]`)?.classList.add('cae'); M.efecto('caida', .5); await t(1); }
      await t(1); para(); M.efecto('golpe');
      if (g.length > 1) { $('#mesa>h1').textContent = '¡Empate!'; await t(2.2); } else M.efecto('aplauso');
    });
    if (g.length > 1) { const j = await desempate(g); if (j) { g = [j]; suma(j, 100); } }
    M.celulares(j => ({ tipo: 'espera', titulo: g.includes(j) ? '¡Ganaste!' : 'Fin del juego', texto: `Hiciste ${puntos.get(j.id)} puntos.` }));
    M.pinta(`<h1>${g.length > 1 ? 'Empate de chispas' : 'Pura chispa'}</h1><div class="fila podio gana-todo">${dibujo('confeti', 'papelitos')}${dibujo('confeti', 'papelitos der')}${g.map(j => M.persona(j)).join('')}</div><p>${puntos.get(g[0].id)} puntos</p>`);
    M.di('¡Ganó ' + g.map(j => j.nombre).join(' y ') + '!', 'chispa', [PRESENTADOR.gana]);
    await M.pausa(8); await marcador('Marcador final', 10);
  },
};
