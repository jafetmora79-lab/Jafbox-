// La Última Vela: trivia en una mansión a oscuras con la condesa Penumbra.
import { esc, apodo, mezclar, uno, azar, bicho, encendido, dibujo, condesa, titulo } from './comun.js';
import { ponEscena } from './escenario.js';
import { dicho, grabada, sinNombre } from './voces.js';
import { VERDAD, CONDESA, PULLAS, INTROS_VELA } from './contenido.js';
import { banco, temaDe } from './temas.js';
import { PAQUETES } from './paquetes.js';

const PREGUNTAS = 8, META = 7, SIMBOLOS = ['luna', 'campana', 'sombrero', 'rosa', 'buho', 'llave'];
// Rellena los huecos {nombres} y {n} de una frase.
const llena = (t, d) => t.replace(/\{(\w+)\}/g, (_, k) => d[k] ?? '');

export default {
  nombre: 'La Última Vela', min: 2,
  lema: 'Trivia en una mansión embrujada. Solo una persona sale viva.',
  async jugar(M) {
    ponEscena('noche');
    const J = M.jugadores.map(j => ({ j, velas: 2, bien: 0 }));
    const vivos = () => J.filter(x => x.velas > 0), lista = a => a.map(x => esc(x.j.nombre)).join(', ').replace(/, ([^,]*)$/, ' y $1');
    // Cada jugador es una vela: su llama es su vida. «caen» son quienes acaban de perder una.
    const velas = (caen = []) => `<div class="velas">${J.map(x => `<div class="velador ${x.velas ? '' : 'fantasma'}">${encendido(x.j.av, x.velas, x.velas + (caen.includes(x) ? 1 : 0))}${apodo(x.j.nombre)}</div>`).join('')}</div>`;
    async function habla(t, partes, seg = 5, extra = '', cara = 1) {
      M.pinta(`${extra}<div class="escena">${condesa(cara)}<div class="tarjeta">${t}</div></div>`);
      M.di(t, 'condesa', partes); await M.pausa(seg); await M.hastaCallar();
    }

    // Un comentario al azar de esas líneas, sin repetir hasta que se acaben. Vacío si no hay ninguna.
    // t es lo que se lee y oye lo que se dice en voz alta (nada, si todavía no está grabado).
    const comenta = (lineas, quienes = []) => {
      const [c] = lineas.length ? M.sacar(lineas, 'comentarios', 1) : [];
      if (!c) return { t: '', oye: [] };
      const voz = sinNombre(c);
      return { t: llena(c, { nombres: lista(quienes), jugador: quienes.length ? esc(uno(quienes).j.nombre) : 'alguien' }), oye: grabada(voz, 'condesa') ? [voz] : [] };
    };
    const globo = (c, cara = 1) => c.t && `<div class="escena chica">${condesa(cara)}<div class="tarjeta">${c.t}</div></div>`;
    const dice = async c => { if (!c.t) return; if (c.oye.length) M.di(c.t, 'condesa', c.oye); await M.pausa(2); await M.hastaCallar(); };
    const presenta = (k, F, datos = {}, ...n) => {
      const c = comenta(PAQUETES[k].antes, F);
      return habla((c.t && `${c.t}<br>`) + llena(CONDESA[k], { nombres: lista(F), ...datos }), [...c.oye, dicho(k, ...n)], c.t ? 8 : 6);
    };

    // ----- Pruebas: cada una recibe a los que fallaron y devuelve a los que se salvan -----
    let choque = new Map(); // en las puertas: con quién se topó cada quien
    let ultima = null; // respuestas de la prueba más reciente, en orden de llegada
    const pruebas = {
      async espejo(F) {
        const s = Array.from({ length: 5 }, () => azar(SIMBOLOS.length));
        await presenta('espejo', F);
        for (const i of s) { M.pinta(`<div class="simbolo">${dibujo(SIMBOLOS[i])}</div>`); M.suena('tic'); await M.pausa(1.1); M.pinta('<div class="simbolo"></div>'); await M.pausa(.25); }
        M.pinta(`<h2>¿Cuál era el orden?</h2>${velas()}`);
        const r = ultima = await M.pedir({ quienes: F.map(x => x.j), seg: 20, vista: () => ({ tipo: 'secuencia', titulo: 'Repite el orden', simbolos: SIMBOLOS, n: 5 }), robot: () => Math.random() < .5 ? s : s.map(() => azar(6)), validar: d => Array.isArray(d) ? d.join() : undefined });
        M.pinta(`<h2>Era así</h2><div class="simbolo todos">${s.map(i => dibujo(SIMBOLOS[i])).join('')}</div>`); await M.pausa(4);
        return F.filter(x => r.get(x.j.id) === s.join());
      },
      async polillas(F) {
        const n = 12 + azar(12);
        await presenta('polillas', F);
        M.pinta(`<div class="cielo">${Array.from({ length: n }, () => `<span class="polilla" style="left:${8 + azar(80)}%;top:${8 + azar(74)}%;--d:${1.5 + Math.random() * 2}s;--x:${azar(8) - 4}rem;--y:${azar(6) - 3}rem">${dibujo('polilla')}</span>`).join('')}</div>`);
        await M.pausa(7);
        M.pinta(`<h2>¿Cuántas eran?</h2>${velas()}`);
        const r = ultima = await M.pedir({ quienes: F.map(x => x.j), seg: 20, vista: () => ({ tipo: 'numero', titulo: '¿Cuántas polillas viste?' }), robot: () => n + azar(5) - 2, validar: d => Number.isInteger(d) ? d : undefined });
        M.pinta(`<h1>Eran ${n}</h1><p>${F.map(x => `${esc(x.j.nombre)}: ${r.get(x.j.id) ?? 'nada'}`).join(' · ')}</p>`); await M.pausa(4.5);
        return F.filter(x => Math.abs(r.get(x.j.id) - n) <= 1);
      },
      async reloj(F) {
        const s = 5 + azar(5);
        await presenta('reloj', F, { n: s }, s);
        M.pinta(`<h1>${s} segundos</h1><p>Mantengan presionado el botón y suelten a tiempo.</p>${velas()}`);
        const r = ultima = await M.pedir({ quienes: F.map(x => x.j), seg: 25, vista: () => ({ tipo: 'aliento', titulo: `Aguanta ${s} segundos`, s }), callado: true, // sin tictac: serviría para contar
          validar: d => Number.isFinite(d) ? d : undefined });
        M.pinta(`<h2>La meta era ${s} segundos</h2><p>${F.map(x => `${esc(x.j.nombre)}: ${r.has(x.j.id) ? (r.get(x.j.id) / 1000).toFixed(1) + ' s' : 'nada'}`).join(' · ')}</p>`); await M.pausa(4.5);
        return F.filter(x => Math.abs(r.get(x.j.id) - s * 1000) <= 900);
      },
      async puertas(F) {
        await presenta('puertas', F);
        const puertas = (ver = () => '', c = () => '') => `<div class="puertas">${[1, 2, 3, 4].map(n => `<div class="puerta ${c(n)}"><b>${n}</b>${dibujo(c(n) ? 'puerta-abierta' : 'puerta')}<div class="dentro">${ver(n)}</div></div>`).join('')}</div>`;
        M.pinta(`<h2>¿Dónde te escondes?</h2>${puertas()}`);
        const r = ultima = await M.pedir({ quienes: F.map(x => x.j), seg: 20, vista: () => ({ tipo: 'opciones', titulo: '¿Dónde te escondes?', opciones: [1, 2, 3, 4].map(v => ({ v, t: 'Puerta ' + v })) }), validar: d => [1, 2, 3, 4].includes(d) ? d : undefined });
        const yo = 1 + azar(4), en = n => F.filter(x => r.get(x.j.id) === n);
        M.pinta(`<h2>¡Buenas noches!</h2>${puertas(n => (n === yo ? condesa(3) : '') + en(n).map(x => bicho(x.j.av, n === yo || en(n).length > 1)).join(''), n => n === yo ? 'doom' : '')}`);
        M.suena('mal'); await M.pausa(5);
        choque = new Map(F.filter(x => r.has(x.j.id)).map(x => [x, r.get(x.j.id) === yo ? 'encuentran' : en(r.get(x.j.id)).length > 1 ? 'comparten' : '']));
        return F.filter(x => r.has(x.j.id) && r.get(x.j.id) !== yo && en(r.get(x.j.id)).length === 1);
      },
    };
    let mazo = [];

    M.celulares({ tipo: 'espera', titulo: 'Pasa, pasa', texto: 'Cuidado con el tercer escalón.' });
    const intro = M.sacar(INTROS_VELA, 'intros-vela', 1)[0].split('|');
    M.precargaVoz(intro, 'condesa');
    M.pinta(`<h1>${titulo('vela')}</h1>`); await M.pausa(4);
    M.precargaVoz([...Object.keys(CONDESA).filter(k => k !== 'reloj').map(k => dicho(k)), ...PULLAS, ...Object.values(PAQUETES).flatMap(g => Object.values(g).flat()).map(sinNombre).filter(t => grabada(t, 'condesa'))], 'condesa');
    await habla(intro[0], [intro[0]], 6, '', 0);
    await habla(intro[1], [intro[1]], 9, velas());

    // ----- Preguntas -----
    const preguntas = M.sacar(banco('vela', 'trivia'), 'trivia', PREGUNTAS, M.trivia());
    M.precargaVoz(preguntas.map(l => l.split('|')[0]), 'condesa');
    for (const [num, linea] of preguntas.entries()) {
      if (vivos().length < 2) break;
      const [p, ok, ...mal] = linea.split('|').map(s => s.trim()), ops = mezclar([ok, ...mal]), bien = ops.indexOf(ok);
      const cuerpo = ver => `<div class="tarjeta pregunta">${esc(p)}</div><div class="opciones">${ops.map((o, i) => `<div class="${ver ? (i === bien ? 'bien' : 'mal') : ''}"><i>${'ABCD'[i]}</i>${esc(o)}</div>`).join('')}</div>`;
      M.pinta(`<h2>${temaDe(linea) ? temaDe(linea) + ' · ' : ''}Pregunta ${num + 1} de ${preguntas.length}</h2>${velas()}`); await M.pausa(2.5);
      M.pinta(cuerpo(false) + velas()); M.suena('pregunta'); M.di(p, 'condesa');
      const r = await M.pedir({ quienes: J.map(x => x.j), seg: 22, vista: () => ({ tipo: 'opciones', titulo: p, opciones: ops.map((t, v) => ({ v, t })) }), robot: () => Math.random() < .5 ? bien : azar(4), validar: d => ops[d] !== undefined ? d : undefined });
      const aciertan = J.filter(x => r.get(x.j.id) === bien); aciertan.forEach(x => x.bien++);
      const F = vivos().filter(x => !aciertan.includes(x));
      const fallan = J.filter(x => !aciertan.includes(x));
      const T = PAQUETES.trivia, com = comenta(!fallan.length ? T.todosAciertan : !aciertan.length ? T.nadieAcierta : fallan.length === 1 && F.length ? T.unoFalla : [], fallan.length ? fallan : aciertan);
      M.pinta(cuerpo(true) + `<p>${aciertan.length ? 'Acertaron: ' + lista(aciertan) : 'Nadie acertó'}</p>${globo(com, fallan.length ? 3 : 2)}`); M.suena(F.length ? 'mal' : 'bien'); await M.pausa(com.t ? 2.5 : 5); await dice(com); if (com.t) await M.pausa(1);
      if (!F.length) continue;
      if (!mazo.length) mazo = mezclar(Object.keys(pruebas));
      const prueba = mazo.pop(); let salvos = await pruebas[prueba](F), lento = null;
      // Si todos pasan la prueba, cae quien contestó de último: siempre pierde alguien.
      if (F.length > 1 && salvos.length === F.length) { lento = F.find(x => x.j.id === [...ultima.keys()].at(-1)); salvos = salvos.filter(x => x !== lento); }
      const caen = F.filter(x => !salvos.includes(x));
      caen.forEach(x => x.velas--);
      const nuevos = caen.filter(x => !x.velas);
      M.celulares(j => { const x = J.find(y => y.j.id === j.id); return !F.includes(x) ? { tipo: 'espera', titulo: 'Mira la pantalla', texto: '' } : salvos.includes(x) ? { tipo: 'espera', titulo: 'Te salvaste', texto: 'Tu llama sigue igual.' } : { tipo: 'espera', titulo: x.velas ? 'Fffff…' : 'Ya eres un fantasma', texto: x.velas ? 'Tu llama se achicó. Te queda una vida.' : 'Sigue contestando: al final puedes regresar.' }; });
      M.suena(caen.length ? 'mal' : 'bien');
      // Los comentarios de fantasma y de vela le hablan a una sola persona.
      const P = PAQUETES[prueba], una = caen.length === 1;
      const propias = prueba === 'puertas' && caen.some(x => choque.get(x) === 'encuentran') ? P.encuentran : prueba === 'puertas' && caen.some(x => choque.get(x) === 'comparten') ? P.comparten : P.pierden;
      let fin = una && nuevos.length ? comenta(T.nuevoFantasma, nuevos) : !caen.length ? comenta(P.seSalvan, salvos)
        : una && (lento || !propias.length || Math.random() < .4) ? comenta(T.pierdeVela, caen) : comenta(propias, caen);
      if (!fin.t) { const t = caen.length ? uno(PULLAS) : CONDESA.todosSalvos; fin = { t, oye: [t] }; }
      const partes = [lento && dicho('masLento'), salvos.length && dicho('seSalvan'), caen.length && dicho('pierden'), nuevos.length && dicho('nuevosFantasmas'), ...fin.oye].filter(Boolean);
      await habla(`${lento ? CONDESA.masLento + ' ' : ''}${salvos.length ? llena(CONDESA.seSalvan, { nombres: lista(salvos) }) + ' ' : ''}${caen.length ? llena(CONDESA.pierden, { nombres: lista(caen) }) + ' ' : ''}${nuevos.length ? llena(CONDESA.nuevosFantasmas, { nombres: lista(nuevos) }) + ' ' : ''}<br>${fin.t}`, partes, 7, velas(caen), caen.length ? 3 : 2);
    }

    // ----- Final: la caminata hacia el amanecer -----
    // Los vivos salen dos pasos adelante: con 8 jugadores suele haber muchos fantasmas y ganaban casi siempre.
    J.forEach(x => { x.paso = x.velas && x.velas + 2; });
    const camino = () => `<div class="camino">${J.map(x => { const p = Math.min(x.paso, META) / META; return `<div class="paso"><div class="${x.velas ? '' : 'fantasma'} ${p > .6 ? 'meta' : ''}" style="${p > .6 ? `right:${(1 - p) * 90}%` : `left:${p * 90}%`}">${bicho(x.j.av, !x.velas)}${esc(x.j.nombre)}</div></div>`; }).join('')}${dibujo('sol', 'sol')}</div>`;
    const A = PAQUETES.amanecer, inicio = comenta(A.comienza), sola = vivos().length === 1;
    await habla((inicio.t && `${inicio.t}<br>`) + (sola ? llena(CONDESA.unaVela, { nombres: lista(vivos()) }) : CONDESA.amanecer), [...inicio.oye, dicho(sola ? 'unaVela' : 'amanecer')], 10, camino());
    for (const l of M.sacar(VERDAD, 'verdad', 14)) {
      const cierto = l[0] === 'V', t = l.slice(2);
      M.pinta(`<div class="tarjeta pregunta">${esc(t)}</div>${camino()}`); M.suena('pregunta'); M.di(t, 'condesa');
      const r = await M.pedir({ quienes: J.map(x => x.j), seg: 14, vista: () => ({ tipo: 'opciones', titulo: t, opciones: [{ v: true, t: 'Verdadero' }, { v: false, t: 'Falso' }] }), robot: () => Math.random() < .65 ? cierto : !cierto, validar: d => typeof d === 'boolean' ? d : undefined });
      const antes = new Map(J.map(x => [x, x.paso])), miedo = vivos().some(x => r.get(x.j.id) !== cierto);
      for (const x of J) if (r.get(x.j.id) === cierto) { x.bien++; x.paso += !x.velas && miedo ? 2 : 1; }
      const rebasados = vivos().filter(v => J.some(f => !f.velas && antes.get(f) <= antes.get(v) && f.paso > v.paso)), com = comenta(rebasados.length ? A.fantasmaAdelanta : [], rebasados);
      M.pinta(`<h2>${cierto ? 'Verdadero' : 'Falso'}</h2><div class="tarjeta pregunta">${esc(t)}</div>${camino()}${globo(com, 3)}`); M.suena('bien'); await M.pausa(com.t ? 2 : 4.5); await dice(com); if (com.t) await M.pausa(1);
      if (J.some(x => x.paso >= META)) break;
    }
    const top = Math.max(...J.map(x => x.paso)); let g = J.filter(x => x.paso === top);
    // Solo sale una persona. Si hay empate, gana la primera que acierte.
    if (g.length > 1) {
      const c = comenta(g.length === 2 ? [...A.empate, ...A.empateDeDos] : A.empate, g);
      await habla(llena(CONDESA.empate, { nombres: lista(g) }) + (c.t && `<br>${c.t}`), [dicho('empate'), ...c.oye], 6, camino());
      for (const l of M.sacar(VERDAD, 'verdad', 6)) {
        const cierto = l[0] === 'V', t = l.slice(2);
        M.pinta(`<h2>Muerte súbita</h2><div class="tarjeta pregunta">${esc(t)}</div><div class="fila">${g.map(x => M.persona(x.j)).join('')}</div>`); M.suena('pregunta'); M.di(t, 'condesa');
        const r = await M.pedir({ quienes: g.map(x => x.j), seg: 12, vista: () => ({ tipo: 'opciones', titulo: t, nota: 'Gana la primera respuesta correcta.', opciones: [{ v: true, t: 'Verdadero' }, { v: false, t: 'Falso' }] }), robot: () => Math.random() < .65 ? cierto : !cierto, validar: d => typeof d === 'boolean' ? d : undefined });
        const id = [...r].find(([, d]) => d === cierto)?.[0];
        M.pinta(`<h2>${cierto ? 'Verdadero' : 'Falso'}</h2><div class="tarjeta pregunta">${esc(t)}</div><p>${id ? 'La respuesta más rápida fue de ' + esc(g.find(x => x.j.id === id).j.nombre) : 'Nadie acertó. Va otra.'}</p>`); await M.pausa(4);
        if (id) { g = g.filter(x => x.j.id === id); break; }
      }
      if (g.length > 1) { const mejor = Math.max(...g.map(x => x.bien)); g = [uno(g.filter(x => x.bien === mejor))]; }
    }
    const adios = comenta(A.gana, g);
    M.celulares(j => ({ tipo: 'espera', titulo: g.some(x => x.j.id === j.id) ? '¡Sobreviviste!' : 'Te quedas en la mansión', texto: `Acertaste ${J.find(x => x.j.id === j.id)?.bien ?? 0} preguntas.` }));
    M.pinta(`<h1>La última vela</h1><div class="fila podio gana-todo">${g.map(x => M.persona(x.j)).join('')}</div><p>${g[0].velas ? 'Solo una persona sale viva. Los demás se quedan a hacerme compañía.' : 'Volvió de entre los fantasmas y le robó la salida a los vivos.'}</p>${globo(adios)}`);
    M.suena('final'); adios.oye.length ? M.di(adios.t, 'condesa', adios.oye) : M.di(llena(CONDESA.gana, { nombres: g.map(x => x.j.nombre).join(' y ') }), 'condesa', [dicho('gana')]);
    await M.pausa(12); await M.hastaCallar();
  },
};
