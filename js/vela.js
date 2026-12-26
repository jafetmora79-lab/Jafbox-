// La Última Vela: trivia en una mansión a oscuras con la condesa Penumbra.
import { $, cuenta, esc, apodo, mezclar, uno, azar, bicho, encendido, quitaVida, dibujo, condesa, titulo } from './comun.js';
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
    const velas = (caen = [], quienes = J, clase = '') => `<div class="velas ${clase}">${quienes.map(x => `<div class="velador ${x.velas ? '' : 'fantasma'}">${encendido(x.j.av, x.velas, x.velas + (caen.includes(x) ? 1 : 0))}${apodo(x.j.nombre)}</div>`).join('')}</div>`;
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

    // Lo que hizo cada quien, de uno en uno. valor(x) es un número, o null si no contestó.
    const fichas = F => `<div class="fichas">${F.map(x => `<div class="ficha espera">${bicho(x.j.av, !x.velas)}<b>${esc(x.j.nombre)}</b><em>…</em></div>`).join('')}</div>`;
    async function llenaFichas(t, F, valor, ver) {
      for (const [i, el] of [...document.querySelectorAll('.ficha')].entries()) {
        const v = valor(F[i]), em = el.querySelector('em'); el.classList.replace('espera', 'sale'); M.pop(i * 2);
        if (v == null) em.textContent = 'nada'; else cuenta(em, 0, v, 600, ver);
        await t(.9);
      }
    }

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
        await M.funcion(async t => {
          M.pinta(`<h2>Era así</h2><div class="simbolo todos">${s.map(i => dibujo(SIMBOLOS[i], 'espera')).join('')}</div>`); await t(.7);
          for (const [i, el] of [...document.querySelectorAll('.simbolo .dibujo')].entries()) { el.classList.replace('espera', 'sale'); M.pop(i * 2); await t(.65); }
          await t(1.2);
        });
        return F.filter(x => r.get(x.j.id) === s.join());
      },
      async polillas(F) {
        const n = 12 + azar(12);
        await presenta('polillas', F);
        M.pinta(`<div class="cielo">${Array.from({ length: n }, () => `<span class="polilla" style="left:${8 + azar(80)}%;top:${8 + azar(74)}%;--d:${1.5 + Math.random() * 2}s;--x:${azar(8) - 4}rem;--y:${azar(6) - 3}rem">${dibujo('polilla')}</span>`).join('')}</div>`);
        await M.pausa(7);
        M.pinta(`<h2>¿Cuántas eran?</h2>${velas()}`);
        const r = ultima = await M.pedir({ quienes: F.map(x => x.j), seg: 20, vista: () => ({ tipo: 'numero', titulo: '¿Cuántas polillas viste?' }), robot: () => n + azar(5) - 2, validar: d => Number.isInteger(d) ? d : undefined });
        await M.funcion(async t => {
          M.pinta(`<h1 class="total">¿Eran…?</h1>${fichas(F)}`); await t(.8);
          await llenaFichas(t, F, x => r.get(x.j.id) ?? null);
          const para = M.redoble('tambores'), el = $('.total'); await t(.6); if (el) cuenta(el, 0, n, 1800, k => 'Eran ' + k); await t(1.9); para();
          if (el) { el.textContent = 'Eran ' + n; el.classList.add('late'); } M.efecto('golpe'); await t(2);
        });
        return F.filter(x => Math.abs(r.get(x.j.id) - n) <= 1);
      },
      async reloj(F) {
        const s = 5 + azar(5);
        await presenta('reloj', F, { n: s }, s);
        M.pinta(`<h1>${s} segundos</h1><p>Mantengan presionado el botón y suelten a tiempo.</p>${velas()}`);
        const r = ultima = await M.pedir({ quienes: F.map(x => x.j), seg: 25, vista: () => ({ tipo: 'aliento', titulo: `Aguanta ${s} segundos`, s }), callado: true, // sin tictac: serviría para contar
          validar: d => Number.isFinite(d) ? d : undefined });
        await M.funcion(async t => {
          M.pinta(`<h2>La meta era ${s} segundos</h2>${fichas(F)}`); await t(1);
          await llenaFichas(t, F, x => r.has(x.j.id) ? Math.round(r.get(x.j.id) / 100) : null, k => (k / 10).toFixed(1) + ' s'); await t(1.4);
        });
        return F.filter(x => Math.abs(r.get(x.j.id) - s * 1000) <= 900);
      },
      async puertas(F) {
        await presenta('puertas', F);
        const puertas = (ver = () => '', c = () => '') => `<div class="puertas">${[1, 2, 3, 4].map(n => `<div class="puerta ${c(n)}"><b>${n}</b>${dibujo(c(n) ? 'puerta-abierta' : 'puerta')}<div class="dentro">${ver(n)}</div></div>`).join('')}</div>`;
        M.pinta(`<h2>¿Dónde te escondes?</h2>${puertas()}`);
        const r = ultima = await M.pedir({ quienes: F.map(x => x.j), seg: 20, vista: () => ({ tipo: 'opciones', titulo: '¿Dónde te escondes?', opciones: [1, 2, 3, 4].map(v => ({ v, t: 'Puerta ' + v })) }), validar: d => [1, 2, 3, 4].includes(d) ? d : undefined });
        const yo = 1 + azar(4), en = n => F.filter(x => r.get(x.j.id) === n);
        // Las puertas se abren de una en una. La de la condesa queda entre las últimas.
        await M.funcion(async t => {
          const abiertas = new Set(), otras = mezclar([1, 2, 3, 4].filter(n => n !== yo)), orden = mezclar([otras[2], yo]);
          const pinta = (tit, sigue) => M.pinta(`<h2>${tit}</h2>${puertas(n => !abiertas.has(n) ? en(n).map(x => bicho(x.j.av)).join('') : (n === yo ? condesa(3) : '') + en(n).map(x => bicho(x.j.av, n === yo || en(n).length > 1)).join(''), n => abiertas.has(n) ? (n === yo ? 'doom' : en(n).length > 1 ? 'apretados' : 'abierta') : '')}`, sigue);
          pinta('¿Detrás de cuál estoy?'); await t(1.8);
          const para = M.redoble('tambores');
          for (const n of [otras[0], otras[1], ...orden]) {
            $(`.puerta:nth-child(${n})`)?.classList.add('tiembla'); await t(.9);
            abiertas.add(n); pinta(abiertas.has(yo) ? '¡Buenas noches!' : '¿Detrás de cuál estoy?', true); M.efecto('puerta');
            if (n === yo) { para(); M.efecto('organo'); await t(1.6); } else await t(en(n).length > 1 ? 1.3 : .7);
          }
          para();
        });
        await M.pausa(1.5);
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
      const cuerpo = (ver, eligen = '') => `<div class="tarjeta pregunta">${esc(p)}</div><div class="opciones">${ops.map((o, i) => `<div class="${ver ? (i === bien ? 'bien' : 'mal') : ''}"><i>${'ABCD'[i]}</i>${esc(o)}<span class="eligen">${ver && i === bien ? eligen : ''}</span></div>`).join('')}</div>`;
      M.pinta(`<h2>${temaDe(linea) ? temaDe(linea) + ' · ' : ''}Pregunta ${num + 1} de ${preguntas.length}</h2>${velas()}`); await M.pausa(2.5);
      M.pinta(cuerpo(false) + velas()); M.suena('pregunta'); M.di(p, 'condesa');
      const r = await M.pedir({ quienes: J.map(x => x.j), seg: 22, vista: () => ({ tipo: 'opciones', titulo: p, opciones: ops.map((t, v) => ({ v, t })) }), robot: () => Math.random() < .5 ? bien : azar(4), validar: d => ops[d] !== undefined ? d : undefined });
      const aciertan = J.filter(x => r.get(x.j.id) === bien); aciertan.forEach(x => x.bien++);
      const F = vivos().filter(x => !aciertan.includes(x));
      const fallan = J.filter(x => !aciertan.includes(x));
      const T = PAQUETES.trivia, com = comenta(!fallan.length ? T.todosAciertan : !aciertan.length ? T.nadieAcierta : fallan.length === 1 && F.length ? T.unoFalla : [], fallan.length ? fallan : aciertan);
      await M.hastaCallar();
      // Cada quien salta a lo que eligió, se caen las equivocadas y al final queda la buena.
      const eligen = i => J.filter(x => r.get(x.j.id) === i);
      await M.funcion(async t => {
        const cajas = [...document.querySelectorAll('.opciones>div')], para = M.redoble('tambores');
        await t(.5);
        for (const [k, x] of mezclar(J.filter(x => r.has(x.j.id))).entries()) { cajas[r.get(x.j.id)].querySelector('.eligen').insertAdjacentHTML('beforeend', bicho(x.j.av, !x.velas)); M.pop(k); await t(Math.min(.4, 2.4 / J.length)); }
        await t(.8);
        const malas = mezclar([0, 1, 2, 3].filter(i => i !== bien)).sort((a, b) => eligen(a).length - eligen(b).length);
        for (const [k, i] of malas.entries()) { if (k === 2) { await t(1.1); para(); } cajas[i].classList.add('mal', 'cae'); M.pop(-6 - k * 2); if (k < 2) await t(.7); }
        cajas[bien].classList.add('bien'); M.efecto(aciertan.length ? 'golpe' : 'organo'); await t(1.8);
      });
      M.pinta(cuerpo(true, eligen(bien).map(x => bicho(x.j.av, !x.velas)).join('')) + `<p>${aciertan.length ? 'Acertaron: ' + lista(aciertan) : 'Nadie acertó'}</p>${globo(com, fallan.length ? 3 : 2)}`, true); await M.pausa(com.t ? 1.2 : 3); await dice(com); if (com.t) await M.pausa(1);
      if (!F.length) continue;
      M.pinta(`<h2>${F.length > 1 ? 'Estos van a la prueba' : 'Alguien va a la prueba'}</h2>${velas([], F, 'grandes')}`); M.efecto('caida', .5); await M.pausa(2.4);
      if (!mazo.length) mazo = mezclar(Object.keys(pruebas));
      const prueba = mazo.pop(); let salvos = await pruebas[prueba](F), lento = null;
      // Si todos pasan la prueba, cae quien contestó de último: siempre pierde alguien.
      if (F.length > 1 && salvos.length === F.length) { lento = F.find(x => x.j.id === [...ultima.keys()].at(-1)); salvos = salvos.filter(x => x !== lento); }
      const caen = F.filter(x => !salvos.includes(x));
      // La luz va de uno en uno hasta que se decide a quién se le va la vida. Es una sola escena: nadie se mueve
      // de su lugar y lo único que cambia al final es la llama.
      await M.funcion(async t => {
        M.pinta(`<h2>${lento ? 'Todos pasaron. Pero alguien tardó más…' : F.length > 1 ? '¿A quién se le va la vida?' : '¿Se salva?'}</h2>${velas([], F, 'grandes duda')}`);
        const caja = $('.duda'), V = [...caja.children], para = M.redoble('tambores'), vueltas = prueba === 'espejo' || lento ? Math.max(6, F.length * 2) : 3;
        await t(1.3);
        for (let k = 0; k < vueltas; k++) { V.forEach((v, i) => v.classList.toggle('alumbra', i === k % V.length)); M.pop(-8 + k); await t(.26 + k * .03); }
        para(); V.forEach(v => v.classList.add('alumbra')); await t(.4);
        caen.forEach(x => { x.velas--; quitaVida(V[F.indexOf(x)].querySelector('.cuerpo'), x.j.av, x.velas); });
        const nuevos = caen.filter(x => !x.velas);
        $('#mesa>h2').textContent = !caen.length ? 'Se salvó. Por ahora' : nuevos.length ? (nuevos.length > 1 ? 'Se apagaron' : 'Se apagó una llama') : 'Una vida menos';
        await t(caen.length ? .7 : 0); M.efecto(caen.length ? 'soplo' : 'golpe'); if (nuevos.length) { await t(1.3); M.efecto('organo'); }
        await t(2);
      });
      const nuevos = caen.filter(x => !x.velas);
      M.celulares(j => { const x = J.find(y => y.j.id === j.id); return !F.includes(x) ? { tipo: 'espera', titulo: 'Mira la pantalla', texto: '' } : salvos.includes(x) ? { tipo: 'espera', titulo: 'Te salvaste', texto: 'Tu llama sigue igual.' } : { tipo: 'espera', titulo: x.velas ? 'Fffff…' : 'Ya eres un fantasma', texto: x.velas ? 'Tu llama se achicó. Te queda una vida.' : 'Sigue contestando: al final puedes regresar.' }; });
      // Los comentarios de fantasma y de vela le hablan a una sola persona.
      const P = PAQUETES[prueba], una = caen.length === 1;
      const propias = prueba === 'puertas' && caen.some(x => choque.get(x) === 'encuentran') ? P.encuentran : prueba === 'puertas' && caen.some(x => choque.get(x) === 'comparten') ? P.comparten : P.pierden;
      let fin = una && nuevos.length ? comenta(T.nuevoFantasma, nuevos) : !caen.length ? comenta(P.seSalvan, salvos)
        : una && (lento || !propias.length || Math.random() < .4) ? comenta(T.pierdeVela, caen) : comenta(propias, caen);
      if (!fin.t) { const t = caen.length ? uno(PULLAS) : CONDESA.todosSalvos; fin = { t, oye: [t] }; }
      const partes = [lento && dicho('masLento'), salvos.length && dicho('seSalvan'), caen.length && dicho('pierden'), nuevos.length && dicho('nuevosFantasmas'), ...fin.oye].filter(Boolean);
      await habla(`${lento ? CONDESA.masLento + ' ' : ''}${salvos.length ? llena(CONDESA.seSalvan, { nombres: lista(salvos) }) + ' ' : ''}${caen.length ? llena(CONDESA.pierden, { nombres: lista(caen) }) + ' ' : ''}${nuevos.length ? llena(CONDESA.nuevosFantasmas, { nombres: lista(nuevos) }) + ' ' : ''}<br>${fin.t}`, partes, 6, velas(), caen.length ? 3 : 2);
    }

    // ----- Final: la caminata hacia el amanecer -----
    // Los vivos salen dos pasos adelante: con 8 jugadores suele haber muchos fantasmas y ganaban casi siempre.
    J.forEach(x => { x.paso = x.velas && x.velas + 2; });
    const lugar = p => { const a = Math.min(p, META) / META * 100; return `left:${a}%;transform:translateX(${-a}%)`; };
    const camino = (donde = x => x.paso) => `<div class="camino">${J.map(x => `<div class="paso"><div class="${x.velas ? '' : 'fantasma'}" style="${lugar(donde(x))}">${bicho(x.j.av, !x.velas)}${esc(x.j.nombre)}</div></div>`).join('')}${dibujo('sol', 'sol')}</div>`;
    const A = PAQUETES.amanecer, inicio = comenta(A.comienza), sola = vivos().length === 1;
    await habla((inicio.t && `${inicio.t}<br>`) + (sola ? llena(CONDESA.unaVela, { nombres: lista(vivos()) }) : CONDESA.amanecer), [...inicio.oye, dicho(sola ? 'unaVela' : 'amanecer')], 10, camino());
    for (const l of M.sacar(VERDAD, 'verdad', 14)) {
      const cierto = l[0] === 'V', t = l.slice(2);
      M.pinta(`<div class="tarjeta pregunta">${esc(t)}</div>${camino()}`); M.suena('pregunta'); M.di(t, 'condesa');
      const r = await M.pedir({ quienes: J.map(x => x.j), seg: 14, vista: () => ({ tipo: 'opciones', titulo: t, opciones: [{ v: true, t: 'Verdadero' }, { v: false, t: 'Falso' }] }), robot: () => Math.random() < .65 ? cierto : !cierto, validar: d => typeof d === 'boolean' ? d : undefined });
      const antes = new Map(J.map(x => [x, x.paso])), miedo = vivos().some(x => r.get(x.j.id) !== cierto);
      for (const x of J) if (r.get(x.j.id) === cierto) { x.bien++; x.paso += !x.velas && miedo ? 2 : 1; }
      const rebasados = vivos().filter(v => J.some(f => !f.velas && antes.get(f) <= antes.get(v) && f.paso > v.paso)), com = comenta(rebasados.length ? A.fantasmaAdelanta : [], rebasados);
      const resuelto = `<h2>${cierto ? 'Verdadero' : 'Falso'}</h2><div class="tarjeta pregunta">${esc(t)}</div>`;
      await M.hastaCallar();
      await M.funcion(async pausa => {
        const para = M.redoble('tambores'); await pausa(1.5); para();
        M.pinta(resuelto + camino(x => antes.get(x)), true); M.efecto('golpe'); await pausa(.9);
        // Avanzan de uno en uno; quien se equivocó se queda donde estaba.
        const P = [...document.querySelectorAll('.paso>div')];
        for (const [i, x] of J.entries()) if (x.paso > antes.get(x)) { P[i].style.cssText = lugar(x.paso); P[i].classList.add('camina'); M.pop(x.paso * 2); await pausa(.35); }
        await pausa(1.1);
      });
      if (com.t) { M.pinta(resuelto + camino() + globo(com, 3), true); await M.pausa(.8); await dice(com); await M.pausa(1); } else await M.pausa(1);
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
        await M.hastaCallar(); await M.funcion(async pausa => { const para = M.redoble('tambores'); await pausa(1.8); para(); M.efecto('golpe'); });
        M.pinta(`<h2>${cierto ? 'Verdadero' : 'Falso'}</h2><div class="tarjeta pregunta">${esc(t)}</div><p>${id ? 'La respuesta más rápida fue de ' + esc(g.find(x => x.j.id === id).j.nombre) : 'Nadie acertó. Va otra.'}</p>`); await M.pausa(4);
        if (id) { g = g.filter(x => x.j.id === id); break; }
      }
      if (g.length > 1) { const mejor = Math.max(...g.map(x => x.bien)); g = [uno(g.filter(x => x.bien === mejor))]; }
    }
    const adios = comenta(A.gana, g);
    // La puerta de la mansión se abre y se ve quién sale.
    await M.funcion(async t => {
      const salida = (abre, quien = '') => `<h2>${abre ? 'Y sale…' : 'La puerta se abre para una sola persona'}</h2><div class="salida ${abre ? 'abre' : 'tiembla'}">${dibujo(abre ? 'puerta-abierta' : 'puerta')}<div class="quien">${quien}</div></div>`;
      M.pinta(salida(false)); const para = M.redoble('tambores'); await t(3);
      para(); M.efecto('puerta'); M.pinta(salida(true), true); await t(1.3);
      M.pinta(salida(true, bicho(g[0].j.av)), true); M.efecto('golpe'); await t(1.6);
    });
    M.celulares(j => ({ tipo: 'espera', titulo: g.some(x => x.j.id === j.id) ? '¡Sobreviviste!' : 'Te quedas en la mansión', texto: `Acertaste ${J.find(x => x.j.id === j.id)?.bien ?? 0} preguntas.` }));
    M.pinta(`<h1>La última vela</h1><div class="fila podio gana-todo">${g.map(x => M.persona(x.j)).join('')}</div><p>${g[0].velas ? 'Solo una persona sale viva. Los demás se quedan a hacerme compañía.' : 'Volvió de entre los fantasmas y le robó la salida a los vivos.'}</p>${globo(adios)}`);
    M.efecto('aplauso', .5); adios.oye.length ? M.di(adios.t, 'condesa', adios.oye) : M.di(llena(CONDESA.gana, { nombres: g.map(x => x.j.nombre).join(' y ') }), 'condesa', [dicho('gana')]);
    await M.pausa(12); await M.hastaCallar();
  },
};
