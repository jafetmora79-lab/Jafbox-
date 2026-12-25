// La Última Vela: trivia en una mansión a oscuras con la condesa Penumbra.
import { esc, mezclar, uno, azar, bicho, dibujo, condesa, titulo } from './comun.js';
import { TRIVIA, VERDAD } from './contenido.js';

const PREGUNTAS = 8, META = 7, SIMBOLOS = ['luna', 'campana', 'sombrero', 'rosa', 'buho', 'llave'];
const PULLAS = ['Llevo trescientos años aquí y nunca había oído algo así.', 'Alguien apagó una vela. No fue el viento.', 'Así contestaba mi mayordomo. Ahora es ese retrato de la pared.',
  'No se preocupen, hay habitaciones de sobra. Para siempre.', 'Qué respuestas. Hasta la armadura del pasillo suspiró.', 'La estadía es gratis. Equivocarse, no.'];

export default {
  nombre: 'La Última Vela', min: 2,
  lema: 'Trivia en una mansión embrujada. Si fallas, defiende tu vela.',
  async jugar(M) {
    document.body.classList.add('noche');
    const J = M.jugadores.map(j => ({ j, velas: 2, bien: 0 }));
    const vivos = () => J.filter(x => x.velas > 0), lista = a => a.map(x => esc(x.j.nombre)).join(', ').replace(/, ([^,]*)$/, ' y $1');
    const velas = () => `<div class="velas">${J.map(x => `<div class="velador ${x.velas ? '' : 'fantasma'}"><div class="llamas">${[0, 1].map(i => dibujo(i < x.velas ? 'vela' : 'vela-off')).join('')}</div>${bicho(x.j.av, !x.velas)}<span>${esc(x.j.nombre)}</span></div>`).join('')}</div>`;
    async function habla(t, seg = 5, extra = '', cara = 1) {
      M.pinta(`<div class="escena">${condesa(cara)}<div class="tarjeta">${t}</div></div>${extra}`);
      M.di(t, 'condesa'); await M.pausa(seg); await M.hastaCallar();
    }

    // ----- Pruebas: cada una recibe a los que fallaron y devuelve a los que se salvan -----
    const pruebas = {
      async memoria(F) {
        const s = Array.from({ length: 5 }, () => azar(SIMBOLOS.length));
        await habla(`<b>El espejo caprichoso.</b> Memoricen los cinco símbolos en orden. ${lista(F)}, pongan atención.`, 6);
        for (const i of s) { M.pinta(`<div class="simbolo">${dibujo(SIMBOLOS[i])}</div>`); M.suena('tic'); await M.pausa(1.1); M.pinta('<div class="simbolo"></div>'); await M.pausa(.25); }
        M.pinta(`<h2>¿Cuál era el orden?</h2>${velas()}`);
        const r = await M.pedir({ quienes: F.map(x => x.j), seg: 20, vista: () => ({ tipo: 'secuencia', titulo: 'Repite el orden', simbolos: SIMBOLOS, n: 5 }), validar: d => Array.isArray(d) ? d.join() : undefined });
        M.pinta(`<h2>Era así</h2><div class="simbolo todos">${s.map(i => dibujo(SIMBOLOS[i])).join('')}</div>`); await M.pausa(4);
        return F.filter(x => r.get(x.j.id) === s.join());
      },
      async polillas(F) {
        const n = 12 + azar(12);
        await habla(`<b>Las polillas del armario.</b> Cuenten cuántas salen. Vale equivocarse por una. Van ${lista(F)}.`, 6);
        M.pinta(`<div class="cielo">${Array.from({ length: n }, () => `<span class="polilla" style="left:${8 + azar(80)}%;top:${8 + azar(74)}%;--d:${1.5 + Math.random() * 2}s;--x:${azar(8) - 4}rem;--y:${azar(6) - 3}rem">${dibujo('polilla')}</span>`).join('')}</div>`);
        await M.pausa(7);
        M.pinta(`<h2>¿Cuántas eran?</h2>${velas()}`);
        const r = await M.pedir({ quienes: F.map(x => x.j), seg: 20, vista: () => ({ tipo: 'numero', titulo: '¿Cuántas polillas viste?' }), validar: d => Number.isInteger(d) ? d : undefined });
        M.pinta(`<h1>Eran ${n}</h1><p>${F.map(x => `${esc(x.j.nombre)}: ${r.get(x.j.id) ?? 'nada'}`).join(' · ')}</p>`); await M.pausa(4.5);
        return F.filter(x => Math.abs(r.get(x.j.id) - n) <= 1);
      },
      async aliento(F) {
        const s = 5 + azar(5);
        await habla(`<b>El reloj descompuesto.</b> Presionen el botón y suéltenlo cuando crean que pasaron <b>${s} segundos</b>. Sin contar en voz alta. Van ${lista(F)}.`, 6);
        M.pinta(`<h1>${s} segundos</h1><p>Mantengan presionado el botón y suelten a tiempo.</p>${velas()}`);
        const r = await M.pedir({ quienes: F.map(x => x.j), seg: 25, vista: () => ({ tipo: 'aliento', titulo: `Aguanta ${s} segundos`, s }), validar: d => Number.isFinite(d) ? d : undefined });
        M.pinta(`<h2>La meta era ${s} segundos</h2><p>${F.map(x => `${esc(x.j.nombre)}: ${r.has(x.j.id) ? (r.get(x.j.id) / 1000).toFixed(1) + ' s' : 'nada'}`).join(' · ')}</p>`); await M.pausa(4.5);
        return F.filter(x => Math.abs(r.get(x.j.id) - s * 1000) <= 900);
      },
      async puertas(F) {
        await habla(`<b>Cuatro puertas.</b> Detrás de una estoy yo. Y si dos eligen la misma, no caben. Van ${lista(F)}.`, 6);
        const puertas = (ver = () => '', c = () => '') => `<div class="puertas">${[1, 2, 3, 4].map(n => `<div class="puerta ${c(n)}"><b>${n}</b>${dibujo(c(n) ? 'puerta-abierta' : 'puerta')}<div class="dentro">${ver(n)}</div></div>`).join('')}</div>`;
        M.pinta(`<h2>¿Dónde te escondes?</h2>${puertas()}`);
        const r = await M.pedir({ quienes: F.map(x => x.j), seg: 20, vista: () => ({ tipo: 'opciones', titulo: '¿Dónde te escondes?', opciones: [1, 2, 3, 4].map(v => ({ v, t: 'Puerta ' + v })) }), validar: d => [1, 2, 3, 4].includes(d) ? d : undefined });
        const yo = 1 + azar(4), en = n => F.filter(x => r.get(x.j.id) === n);
        M.pinta(`<h2>¡Buenas noches!</h2>${puertas(n => (n === yo ? condesa(3) : '') + en(n).map(x => bicho(x.j.av, n === yo || en(n).length > 1)).join(''), n => n === yo ? 'doom' : '')}`);
        M.suena('mal'); await M.pausa(5);
        return F.filter(x => r.has(x.j.id) && r.get(x.j.id) !== yo && en(r.get(x.j.id)).length === 1);
      },
    };
    let mazo = [];

    M.celulares({ tipo: 'espera', titulo: 'Pasa, pasa', texto: 'Cuidado con el tercer escalón.' });
    M.ambiente(true); M.pinta(`<h1>${titulo('vela')}</h1>`); await M.pausa(4);
    await habla('Bienvenidos a mi mansión. Soy la condesa Penumbra. La tormenta cortó la luz, y yo llevo siglos sin visitas.', 6, '', 0);
    await habla('Cada quien tiene dos velas. Si fallan una pregunta, les pongo una prueba. Si pierden la prueba, les soplo una vela. Sin velas se vuelven fantasmas, pero los fantasmas siguen jugando.', 9, velas());

    // ----- Preguntas -----
    const preguntas = M.sacar(TRIVIA, 'trivia', PREGUNTAS, M.trivia());
    for (const [num, linea] of preguntas.entries()) {
      if (!vivos().length) break;
      const [p, ok, ...mal] = linea.split('|').map(s => s.trim()), ops = mezclar([ok, ...mal]), bien = ops.indexOf(ok);
      const cuerpo = ver => `<div class="tarjeta pregunta">${esc(p)}</div><div class="opciones">${ops.map((o, i) => `<div class="${ver ? (i === bien ? 'bien' : 'mal') : ''}"><i>${'ABCD'[i]}</i>${esc(o)}</div>`).join('')}</div>`;
      M.pinta(`<h2>Pregunta ${num + 1} de ${preguntas.length}</h2>${velas()}`); await M.pausa(2.5);
      M.pinta(cuerpo(false) + velas()); M.suena('pregunta'); M.di(p, 'condesa');
      const r = await M.pedir({ quienes: J.map(x => x.j), seg: 22, vista: () => ({ tipo: 'opciones', titulo: p, opciones: ops.map((t, v) => ({ v, t })) }), validar: d => ops[d] !== undefined ? d : undefined });
      const aciertan = J.filter(x => r.get(x.j.id) === bien); aciertan.forEach(x => x.bien++);
      const F = vivos().filter(x => !aciertan.includes(x));
      M.pinta(cuerpo(true) + `<p>${aciertan.length ? 'Acertaron: ' + lista(aciertan) : 'Nadie acertó'}</p>`); M.suena(F.length ? 'mal' : 'bien'); await M.pausa(5);
      if (!F.length) continue;
      if (!mazo.length) mazo = mezclar(Object.keys(pruebas));
      const salvos = await pruebas[mazo.pop()](F), caen = F.filter(x => !salvos.includes(x));
      caen.forEach(x => x.velas--);
      const nuevos = caen.filter(x => !x.velas);
      M.celulares(j => { const x = J.find(y => y.j.id === j.id); return !F.includes(x) ? { tipo: 'espera', titulo: 'Mira la pantalla', texto: '' } : salvos.includes(x) ? { tipo: 'espera', titulo: 'Te salvaste', texto: 'Tu vela sigue encendida.' } : { tipo: 'espera', titulo: x.velas ? 'Fffff…' : 'Ya eres un fantasma', texto: x.velas ? 'Te queda una vela.' : 'Sigue contestando: al final puedes regresar.' }; });
      M.suena(caen.length ? 'mal' : 'bien');
      await habla(`${salvos.length ? `Se salvan: ${lista(salvos)}. ` : ''}${caen.length ? `Pierden una vela: ${lista(caen)}. ` : ''}${nuevos.length ? `Bienvenidos al otro lado: ${lista(nuevos)}. ` : ''}<br>${caen.length ? uno(PULLAS) : 'Qué lástima. Digo, qué alegría.'}`, 7, velas(), caen.length ? 3 : 2);
    }

    // ----- Final: la caminata hacia el amanecer -----
    J.forEach(x => { x.paso = x.velas; });
    const camino = () => `<div class="camino">${J.map(x => { const p = Math.min(x.paso, META) / META; return `<div class="paso"><div class="${x.velas ? '' : 'fantasma'} ${p > .6 ? 'meta' : ''}" style="${p > .6 ? `right:${(1 - p) * 90}%` : `left:${p * 90}%`}">${bicho(x.j.av, !x.velas)}${esc(x.j.nombre)}</div></div>`; }).join('')}${dibujo('sol', 'sol')}</div>`;
    await habla('Ya casi amanece. Caminen hacia la luz: un paso por cada acierto. Las velas que conservan les dan ventaja. Y los fantasmas dan dos pasos si algún vivo se equivoca. El miedo los alimenta.', 10, camino());
    for (const l of M.sacar(VERDAD, 'verdad', 14)) {
      const cierto = l[0] === 'V', t = l.slice(2);
      M.pinta(`<div class="tarjeta pregunta">${esc(t)}</div>${camino()}`); M.suena('pregunta'); M.di(t, 'condesa');
      const r = await M.pedir({ quienes: J.map(x => x.j), seg: 14, vista: () => ({ tipo: 'opciones', titulo: t, opciones: [{ v: true, t: 'Verdadero' }, { v: false, t: 'Falso' }] }), validar: d => typeof d === 'boolean' ? d : undefined });
      const miedo = vivos().some(x => r.get(x.j.id) !== cierto);
      for (const x of J) if (r.get(x.j.id) === cierto) { x.bien++; x.paso += !x.velas && miedo ? 2 : 1; }
      M.pinta(`<h2>${cierto ? 'Verdadero' : 'Falso'}</h2><div class="tarjeta pregunta">${esc(t)}</div>${camino()}`); M.suena('bien'); await M.pausa(4.5);
      if (J.some(x => x.paso >= META)) break;
    }
    const top = Math.max(...J.map(x => x.paso)); let g = J.filter(x => x.paso === top);
    const masBien = Math.max(...g.map(x => x.bien)); g = g.filter(x => x.bien === masBien);
    M.celulares(j => ({ tipo: 'espera', titulo: g.some(x => x.j.id === j.id) ? '¡Viste el amanecer!' : 'Te quedas en la mansión', texto: `Acertaste ${J.find(x => x.j.id === j.id)?.bien ?? 0} preguntas.` }));
    M.pinta(`<h1>${g.length > 1 ? 'Llegaron juntos al amanecer' : 'Llegó al amanecer'}</h1><div class="fila podio gana-todo">${g.map(x => M.persona(x.j)).join('')}</div><p>${g[0].velas ? 'Los demás se quedan a hacerme compañía.' : 'Ni siquiera ser un fantasma pudo detenerte.'}</p>`);
    M.suena('final'); M.di('Ganó ' + g.map(x => x.j.nombre).join(' y '), 'condesa');
    await M.pausa(12);
  },
};
