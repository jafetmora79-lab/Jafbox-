// Obra Maestra: cada quien dibuja un título secreto, otros lo copian de memoria y el resto vota por la mejor versión.
import { $, esc, mezclar, uno, bicho, dibujo, titulo, critico } from './comun.js';
import { ponEscena } from './escenario.js';
import { sinNombre } from './voces.js';
import { banco } from './temas.js';
import { hazMarcador } from './marcador.js';
import { cuadro, revisa, falsifica, garabato } from './trazos.js';
import { CRITICO, INTROS_OBRA, VOTA_OBRA, OPINA } from './contenido.js';

const LETRAS = 'ABCDEFGH';
export default {
  nombre: 'Obra Maestra', min: 3,
  lema: 'Dibuja, falsifica de memoria y vota por la mejor versión.',
  async jugar(M) {
    ponEscena('museo');
    const J = [...M.jugadores], N = J.length, puntos = new Map(J.map(j => [j.id, 0]));
    const suma = (j, n) => puntos.set(j.id, puntos.get(j.id) + n), marcador = hazMarcador(M, J, puntos);
    const dice = t => M.di(t, 'critico');
    const firma = (j, n = 0) => `<div class="autor">${j ? bicho(j.av) + esc(j.nombre) : critico(1) + 'Barniz'}${n && j ? ` <em>+${n}</em>` : ''}</div>`;
    const globo = (t, cara = 0) => `<div class="escena">${critico(cara)}<div class="tarjeta">${t}</div></div>`;
    const habla = async (t, cara, seg = 3) => { M.pinta(globo(t, cara)); dice(t); await M.pausa(seg); await M.hastaCallar(); };
    const marco = (d, i, clase = 'espera') => `<div class="obra" style="--i:${i}"><div class="marco">${cuadro(d, 'Cuadro ' + LETRAS[i])}<i class="sabana ${clase}"></i></div><b class="letra">${LETRAS[i]}</b><div class="votos"></div><div class="pie">&nbsp;</div></div>`;
    const placa = (t, num) => `<div class="tarjeta pregunta placa" data-num="${num}">${esc(t)}</div>`;
    let opiniones = []; const opina = () => { if (!opiniones.length) opiniones = mezclar(OPINA); return opiniones.pop(); };
    // {jugador} en un título: cualquiera menos quien dibuja.
    const conNombre = (t, j) => ({ oye: sinNombre(t), titulo: t.replaceAll('{jugador}', uno(J.filter(x => x !== j)).nombre) });

    async function dibujan({ quienes, seg, vista, cabeza, robot }) {
      M.pinta(`${cabeza}<div class="fila">${quienes.map(j => M.persona(j, 'falta')).join('')}</div>`);
      return M.pedir({ quienes, seg, cadaUno: M.marcaListo, vista: j => ({ tipo: 'dibujar', ...vista(j) }), validar: revisa, robot, gracias: 'Obra entregada.' });
    }
    // Quita la sábana de cada cuadro, uno por uno.
    const destapa = async (t, seg) => { for (const [i, s] of [...document.querySelectorAll('.sabana')].entries()) { s.classList.replace('espera', 'cubre'); s.classList.add('cae-tela'); M.efecto('sabana', .7); M.pop(i * 2); await t(seg); } };
    const pideVoto = (quienes, titulo, nota, n, deQuien) => M.pedir({
      quienes, seg: 25, gracias: 'Voto recibido.', validar: (x, j) => Number.isInteger(x) && x >= 0 && x < n && deQuien[x] !== j ? x : undefined,
      vista: j => ({ tipo: 'opciones', letras: true, titulo, nota, opciones: Array.from({ length: n }, (_, v) => ({ v, t: LETRAS[v] })).filter(o => deQuien[o.v] !== j) }),
      resto: { tipo: 'espera', titulo: 'Disimula', texto: 'Tu mano está en uno de esos cuadros. Cara de inocente, por favor.' },
    });
    // Los votos caen de uno en uno, en desorden.
    async function caenVotos(t, votos, O) {
      const cola = mezclar(votos.flatMap((v, i) => v.map(j => [j, i])));
      for (const [k, [j, i]] of cola.entries()) { O[i].querySelector('.votos').insertAdjacentHTML('beforeend', bicho(j.av)); M.pop(k * 2); await t(Math.max(.4, Math.min(.8, 4.5 / cola.length))); }
      return cola.length;
    }

    async function ronda(num, seg) {
      const orden = mezclar(J), textos = M.sacar(banco('obra', 'titulos'), 'titulos', N, M.titulos());
      const obras = orden.map((j, i) => ({ j, ...conNombre(textos[i], j), d: '', falsas: [] })), mia = j => obras.find(o => o.j === j);
      M.precargaVoz([...obras.map(o => o.oye), ...Object.values(CRITICO), ...VOTA_OBRA], 'critico');
      dice(num === 1 ? CRITICO.dibujar : CRITICO.prisa);
      const r = await dibujan({ quienes: J, seg: 75, cabeza: `<h1>${num === 1 ? 'A dibujar' : 'Segunda sala'}</h1><p>${num === 1 ? 'Cada quien tiene un título secreto en su celular.' : `Título nuevo. Y ahora solo hay ${seg} segundos para mirar.`}</p>`,
        vista: j => ({ titulo: mia(j).titulo, nota: 'Tu título secreto' }), robot: garabato });
      for (const o of obras) { o.d = r.get(o.j.id) || ''; o.vacia = !o.d; o.d ||= garabato(); } // un lienzo en blanco se cambia por un cuadro del museo
      // Con cinco o más, cada obra tiene dos falsificadores.
      for (let k = 1; k <= (N >= 5 ? 2 : 1); k++) {
        await M.hastaCallar();
        const modelo = j => obras[(orden.indexOf(j) + k) % N];
        M.celulares({ tipo: 'espera', titulo: 'Prepárate', texto: `Vas a ver el dibujo de alguien más por ${seg} segundos. Después lo copias.` });
        await habla(k === 1 ? CRITICO.mirar : CRITICO.otra, 1, 2);
        for (const n of [3, 2, 1]) { M.pinta(`<h2>Miren su celular</h2><h1 class="conteo">${n}</h1>`, n < 3); M.pop(6 - n * 2); await M.pausa(1); }
        M.celulares(j => ({ tipo: 'memoria', d: modelo(j).d, seg }));
        M.pinta(`<h1>¡Memorícenlo!</h1><div class="ojos"><i class="ojazo"></i><i class="ojazo dos"></i></div><p>Aquí no hay nada que ver.</p>`); await M.pausa(seg + .5);
        dice(CRITICO.copiar);
        const c = await dibujan({ quienes: J, seg: 50, cabeza: `<h1>¡A falsificar!</h1><p>${CRITICO.copiar}</p>`,
          vista: () => ({ titulo: 'Cópialo de memoria', nota: 'Falsificación en curso' }), robot: j => falsifica(modelo(j).d, 1.5) });
        for (const j of J) modelo(j).falsas.push({ j, d: c.get(j.id) || '' });
      }
      await M.hastaCallar(); await habla(CRITICO.exposicion, 0, 1);
      for (const [i, o] of obras.entries()) await exhibe(o, `Obra ${i + 1} de ${N}`);
    }

    async function exhibe(o, num) {
      const V = [{ j: o.j, d: o.d, real: true }, ...o.falsas.filter(f => f.d)];
      if (V.length < 2) V.push({ j: null, d: falsifica(o.d, 1.1) }); // si nadie entregó su copia, el crítico pone una suya
      const W = mezclar(V), real = W.findIndex(v => v.real);
      M.pinta(`${placa(o.titulo, num)}<div class="galeria" style="--n:${W.length}">${W.map((v, i) => marco(v.d, i, 'cubre')).join('')}</div><p class="dicho espera">&nbsp;</p>`);
      $('.placa').classList.add('sola'); M.suena('pregunta'); M.di(o.titulo, 'critico', [o.oye]);
      await M.pausa(1.8); await M.hastaCallar();
      await M.funcion(async t => { $('.sola')?.classList.remove('sola'); await t(.8); await destapa(t, 1.7); });
      dice(uno(VOTA_OBRA));
      const saben = [o.j, ...o.falsas.map(f => f.j)], votan = J.filter(j => !saben.includes(j));
      const r = await pideVoto(votan, '¿Cuál es la mejor?', o.titulo, W.length, []);
      const votos = W.map((_, i) => votan.filter(j => r.get(j.id) === i)), total = r.size;
      // Cada voto vale 500 para quien pintó ese cuadro. Si la original gana sola, 500 más.
      const mas = Math.max(...votos.map(v => v.length)), arriba = total ? W.map((_, i) => i).filter(i => votos[i].length === mas) : [], sola = arriba.length === 1, ganaReal = sola && arriba[0] === real;
      W.forEach((v, i) => { v.n = votos[i].length; v.gana = v.real && o.vacia ? 0 : v.n * 500 + (ganaReal && v.real ? 500 : 0); if (v.j) suma(v.j, v.gana); });
      await M.hastaCallar();
      const comenta = !total ? CRITICO.sinVotos : sola && !W[arriba[0]].j ? CRITICO.mia : votos[real].length === total && total > 1 ? CRITICO.todos : ganaReal ? CRITICO.justa : !votos[real].length && total > 1 ? CRITICO.nadie : arriba.includes(real) ? opina() : CRITICO.copia;
      await M.funcion(async t => {
        const O = [...document.querySelectorAll('.obra')], para = M.redoble('redoble');
        const firmado = i => { O[i].querySelector('.pie').innerHTML = W[i].real && o.vacia ? '<div class="autor">El museo</div>' : firma(W[i].j, W[i].gana); };
        const sella = i => { O[i].querySelector('.marco').insertAdjacentHTML('beforeend', W[i].real ? '<b class="sello bueno">Original</b>' : '<b class="sello">Copia</b>'); M.efecto('sello'); };
        await caenVotos(t, votos, O); await t(total ? 1 : 1.6);
        // Se descuelgan de la menos votada a la más votada, y cada una dice si era copia u original.
        for (const i of W.map((_, i) => i).filter(i => !arriba.includes(i)).sort((a, b) => W[a].n - W[b].n)) { sella(i); if (total) O[i].classList.add('falsa'); firmado(i); await t(1.2); }
        // La ganadora: primero la corona, después el sello.
        for (const i of arriba) { O[i].classList.add('verdadera'); O[i].querySelector('.marco').insertAdjacentHTML('beforeend', dibujo('corona', 'corona')); }
        para(); if (!total) return; M.efecto('golpe'); await t(1.4);
        for (const i of arriba) { sella(i); firmado(i); await t(.6); }
        $('.placa').dataset.num = ganaReal ? (o.vacia ? 'Ganó la original' : '¡Ganó la original! +500 extra') : sola ? '¡La copia superó a la original!' : 'Empate en la pared'; M.efecto('aplauso', .5); await t(.6);
      });
      const d = $('.dicho'); d.textContent = comenta; d.classList.replace('espera', 'sale'); dice(comenta);
      await M.pausa(4.5); await M.hastaCallar();
    }

    // Todos pintan lo mismo y el público elige. Devuelve los cuadros, del más votado al menos votado; si empatan, primero el que se entregó antes.
    async function sala({ quienes, votan, texto, oye, seg, cabeza, num, unico }) {
      const r = await dibujan({ quienes, seg, cabeza, vista: () => ({ titulo: texto, nota: num }), robot: garabato });
      const hay = [...r].filter(([, d]) => d).map(([id, d], turno) => ({ j: J.find(j => j.id === id), d, turno, n: 0 }));
      await M.hastaCallar();
      if (!hay.length) { await habla(CRITICO.vacio, 2); return hay; }
      const W = mezclar(hay), n = W.length, cols = n > 4 ? Math.ceil(n / 2) : n;
      M.pinta(placa(texto, num)); $('.placa').classList.add('sola'); M.suena('pregunta'); M.di(texto, 'critico', [oye]); await M.pausa(1.5); await M.hastaCallar();
      // Cada cuadro sale solo, con su crítica.
      for (const [i, w] of W.entries()) {
        const t = opina();
        M.pinta(`${placa(texto, num)}<div class="critica"><div class="obra grande"><div class="marco">${cuadro(w.d)}<i class="sabana cubre cae-tela"></i></div></div><div class="opinion">${critico([0, 1, 2, 3][i % 4])}<div class="tarjeta">${t}</div></div></div>`, i > 0);
        M.efecto('sabana', .7); await M.pausa(1.3); dice(t); await M.pausa(2.6); await M.hastaCallar();
      }
      M.pinta(`${placa(texto, num)}<div class="galeria ${n > 4 ? 'chica' : ''}" style="--n:${cols}">${W.map((w, i) => marco(w.d, i, 'espera')).join('')}</div>`);
      if (n > 1) {
        dice(CRITICO.votaFinal);
        for (const [id, x] of await pideVoto(votan, '¿Cuál es la obra maestra?', texto, n, W.map(w => w.j))) { W[x].n++; (W[x].v ??= []).push(J.find(j => j.id === id)); }
      }
      const orden = [...hay].sort((a, b) => b.n - a.n || a.turno - b.turno), arriba = unico ? [orden[0]] : hay.filter(h => h.n === orden[0].n), parejo = unico && n > 1 && orden[1].n === orden[0].n;
      await M.hastaCallar();
      await M.funcion(async t => {
        const O = [...document.querySelectorAll('.obra')], para = M.redoble('redoble'), pie = w => { O[W.indexOf(w)].querySelector('.pie').innerHTML = firma(w.j, unico ? 0 : w.n * 500); };
        await caenVotos(t, W.map(w => w.v ?? []), O); await t(.8);
        if (parejo) { para(); dice(CRITICO.rapido); M.efecto('golpe'); $('.placa').dataset.num = '¡Empate! Gana quien terminó primero'; await t(3); }
        for (const w of [...orden].reverse().filter(w => !arriba.includes(w))) { pie(w); O[W.indexOf(w)].classList.add('falsa', 'apagada'); M.efecto('caida', .4); await t(.8); }
        await t(1); para();
        for (const w of arriba) { pie(w); const x = O[W.indexOf(w)]; x.classList.add('verdadera'); x.querySelector('.marco').insertAdjacentHTML('beforeend', dibujo('corona', 'corona')); }
        M.efecto('golpe'); await t(.5); M.efecto('aplauso');
      });
      await M.pausa(5);
      return orden;
    }

    M.pinta(`<h1>${titulo('obra')}</h1>${critico(0)}`); M.celulares({ tipo: 'espera', titulo: 'Prepárate', texto: 'Ve calentando el dedo.' }); M.suena('final');
    const intro = M.sacar(INTROS_OBRA, 'intros-obra', 1)[0].split('|'); M.precargaVoz([...intro, CRITICO.dibujar, CRITICO.mirar], 'critico'); await M.pausa(3);
    for (const [i, t] of intro.entries()) await habla(t, i, 5);
    await ronda(1, 6); dice(CRITICO.vamos); await marcador.muestra('Así vamos');
    if (N <= 4) { await ronda(2, 3); dice(CRITICO.vamos); await marcador.muestra('Así vamos'); } // con más gente, una ronda ya es una exposición larga

    await habla(CRITICO.final, 3, 1);
    const [f] = M.sacar(banco('obra', 'finales'), 'finales', 1);
    M.precargaVoz([f, ...OPINA, ...Object.values(CRITICO)], 'critico');
    for (const w of await sala({ quienes: J, votan: J, texto: f, oye: f, seg: 85, num: 'La gran sala', cabeza: `<h1>${esc(f)}</h1><p>Todos pintan el mismo título. Gana la obra que más guste.</p>` })) suma(w.j, w.n * 500);
    await marcador.muestra('Así quedó');

    let g = await marcador.elimina();
    if (g.length > 1) {
      const e = conNombre(M.sacar(banco('obra', 'titulos'), 'titulos', 1, M.titulos())[0], null), fuera = J.filter(j => !g.includes(j)); dice(CRITICO.desempate);
      const [w] = await sala({ quienes: g, votan: fuera.length ? fuera : J, texto: e.titulo, oye: e.oye, seg: 40, num: 'Desempate', unico: true, cabeza: '<h1>¡Desempate!</h1><p>Un último dibujo. Solo queda una firma.</p>' });
      if (w) { g = [w.j]; suma(w.j, 100); }
    }
    M.celulares(j => ({ tipo: 'espera', titulo: g.includes(j) ? '¡Ganaste!' : 'Fin del juego', texto: `Hiciste ${puntos.get(j.id)} puntos.` }));
    M.pinta(`<h1>${g.length > 1 ? 'Obra compartida' : 'Obra maestra'}</h1><div class="fila podio gana-todo">${dibujo('confeti', 'papelitos')}${dibujo('confeti', 'papelitos der')}${g.map(j => M.persona(j)).join('')}</div><p>${puntos.get(g[0].id)} puntos</p>`);
    M.efecto('martillo'); dice(CRITICO.gana);
    await M.pausa(8); await M.hastaCallar(); await marcador.muestra('Marcador final', 9);
  },
};
