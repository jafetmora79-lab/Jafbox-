// El taller: cada quien dibuja su vela en el celular, por pasos. Contorno, llama, ojos, boca y color.
import { esc, azar } from './comun.js';
import { curva, aligera } from './trazos.js';
import { TINTES, RADIOS, MIRADAS, MAX_OJOS, abreCera, guardaCera, limpiaContorno, cima, pegaLlama, dentro, vulgar, pintaCera, pasa } from './cerita.js';

const PASOS = [
  ['Dibuja el contorno', 'De un solo trazo, dentro del cuadro. Nosotros ponemos la cera.'],
  ['¿Dónde va la llama?', 'Toca el borde de tu vela.'],
  ['Ponle ojos', 'Toca para poner uno. Toca un ojo para quitarlo.'],
  ['Dibuja la boca', 'O déjala sin boca, si no tiene nada que decir.'],
  ['Elige su color', 'Ya casi respira.'],
];
// Un ojo de muestra para los botones.
const muestra = (m, t = 1) => { const s = pintaCera({ tinte: 0, llama: null, cuerpo: [[-90, -90], [-80, -90], [-80, -80]], ojos: [{ m, t, p: [180, 180] }], boca: [] }, 'b'); return `<svg viewBox="146 146 68 68" aria-hidden="true">${s.slice(s.indexOf('</defs>') + 7, -6).replace(/<path[^>]*>/g, '').replaceAll('o0', `m${m}${t}`)}</svg>`; };

export function abreTaller(app, spec, alListo, alSalir) {
  let v = spec ? abreCera(spec) : { tinte: azar(TINTES.length), llama: null, cuerpo: null, ojos: [], boca: [] }, paso = 0, mirada = 0, talla = 1, trazo = null, dedo = null, antes = [];
  const $ = s => app.querySelector(s);
  const avisa = t => { $('.aviso-obra')?.remove(); app.insertAdjacentHTML('beforeend', `<div class="aviso-obra" role="alert">${t}</div>`); setTimeout(() => $('.aviso-obra')?.remove(), 2200); };
  // Deshacer y borrar valen para el paso en el que se está.
  const copia = () => { antes.push(JSON.stringify(v)); if (antes.length > 40) antes.shift(); };
  const vacio = () => [!v.cuerpo, !v.llama || !v.cuerpo || String(v.llama) === String(cima(v.cuerpo)), !v.ojos.length, !v.boca.length, true][paso];
  function escena() {
    const l = $('.lienzo');
    l.innerHTML = v.cuerpo && !trazo?.nuevo ? pintaCera(v, paso === 4 ? '' : 'b') : '<svg viewBox="0 0 360 360"></svg>';
    const s = l.querySelector('svg'); s.setAttribute('class', 'mesa-cera'); s.removeAttribute('width'); s.removeAttribute('height');
    if (!paso) s.insertAdjacentHTML('afterbegin', '<rect x="22" y="90" width="316" height="264" rx="22" fill="#fffaf0" stroke="#b9a98a" stroke-width="4" stroke-dasharray="12 10"/>');
    if (!paso && !v.cuerpo && !trazo) s.insertAdjacentHTML('beforeend', '<path d="M112 336Q92 170 180 150 268 170 248 336z" fill="none" stroke="#d9ccb0" stroke-width="7" stroke-dasharray="2 15" stroke-linecap="round"/>');
    if ($('#deshacer')) { $('#deshacer').disabled = !antes.length; $('#borra').disabled = vacio(); }
    $('#sigue').disabled = [!v.cuerpo, !v.llama, !v.ojos.length, false, false][paso];
  }
  function pinta() {
    const [t, n] = PASOS[paso];
    const caja = ['', '', `<div class="ojeras">${MIRADAS.map((m, i) => `<button data-m="${i}" aria-label="Ojo ${m.toLowerCase()}" aria-pressed="${i === mirada}">${muestra(i)}</button>`).join('')}<span></span>${RADIOS.map((_, i) => `<button data-t="${i}" aria-label="Tamaño ${['chico', 'mediano', 'grande'][i]}" aria-pressed="${i === talla}">${muestra(0, i)}</button>`).join('')}</div>`,
      '', `<div class="pinturas tintes">${TINTES.map(([k, m], i) => `<button data-k="${i}" style="--k:${k}" aria-label="${m}" aria-pressed="${i === v.tinte}"></button>`).join('')}</div>`][paso];
    app.innerHTML = `<div class="rotulo"><small>Paso ${paso + 1} de ${PASOS.length}</small><b>${esc(t)}</b><span>${esc(n)}</span></div><div class="lienzo ${paso === 4 ? 'viva' : ''}"></div>${caja}
      <div class="taller-pie ${paso === 4 ? 'dos' : ''}"><button class="opc" id="atras">${paso ? 'Atrás' : 'Salir'}</button>${paso === 4 ? '' : `<button class="opc" id="deshacer" aria-label="Deshacer"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M15 8L6 17l9 9M7 17h17q10 0 10 9t-10 8h-7" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button class="opc" id="borra" aria-label="Borrar"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M6 11h28M15 10V5h10v5M10 12l2 23h16l2-23M17 18v11M23 18v11" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`}<button class="boton" id="sigue">${paso === 4 ? '¡Listo!' : 'Siguiente'}</button></div>`;
    escena();
    $('#atras').onclick = () => { if (!paso) return alSalir(); paso--; antes = []; pinta(); };
    $('#sigue').onclick = () => {
      if (paso < 4) { paso++; antes = []; return pinta(); }
      const s = guardaCera(v); if (!pasa(s)) { paso = 0; pinta(); return avisa('Esa vela no pasó el control de calidad. Prueba con otra.'); }
      alListo(s);
    };
    if ($('#deshacer')) {
      $('#deshacer').onclick = () => { if (antes.length) v = JSON.parse(antes.pop()); escena(); };
      $('#borra').onclick = () => { copia(); if (!paso) Object.assign(v, { cuerpo: null, llama: null, ojos: [], boca: [] }); if (paso === 1) v.llama = cima(v.cuerpo); if (paso === 2) v.ojos = []; if (paso === 3) v.boca = []; escena(); };
    }
    app.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => { mirada = +b.dataset.m; pinta(); }; });
    app.querySelectorAll('[data-t]').forEach(b => { b.onclick = () => { talla = +b.dataset.t; pinta(); }; });
    app.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { v.tinte = +b.dataset.k; pinta(); }; });
    const l = $('.lienzo'), donde = e => { const r = l.querySelector('svg').getBoundingClientRect(), q = [(e.clientX - r.left) / r.width * 360, (e.clientY - r.top) / r.height * 360]; return paso ? q.map(n => Math.max(0, Math.min(359, n))) : [Math.max(28, Math.min(332, q[0])), Math.max(96, Math.min(348, q[1]))]; };
    l.oncontextmenu = e => e.preventDefault();
    l.onpointerdown = e => {
      if (dedo !== null) return; e.preventDefault(); const q = donde(e);
      if (paso === 1) { copia(); v.llama = pegaLlama(v.cuerpo, q); return escena(); }
      if (paso === 2) {
        const i = v.ojos.findIndex(o => Math.hypot(o.p[0] - q[0], o.p[1] - q[1]) < RADIOS[o.t] + 5);
        if (i >= 0) { copia(); v.ojos.splice(i, 1); }
        else if (v.ojos.length >= MAX_OJOS) avisa(`${MAX_OJOS} ojos ya son bastantes.`);
        else if (!dentro(v.cuerpo, q)) avisa('El ojo va dentro de la vela.');
        else { copia(); v.ojos.push({ m: mirada, t: talla, p: q.map(Math.round) }); }
        return escena();
      }
      if (paso === 3 && (v.boca.length >= 4 || !dentro(v.cuerpo, q))) return avisa(v.boca.length >= 4 ? 'Ya no cabe más boca.' : 'La boca va dentro de la vela.');
      if (paso === 4) return;
      dedo = e.pointerId; try { l.setPointerCapture(dedo); } catch { /* el dedo ya se levantó */ }
      trazo = { p: [q], nuevo: !paso }; escena(); l.querySelector('svg').insertAdjacentHTML('beforeend', `<path class="tiza" fill="none" stroke="#1a1026" stroke-width="${paso ? 8 : 11}" stroke-linecap="round" stroke-linejoin="round" d="${curva(trazo.p)}"/>`);
    };
    l.onpointermove = e => {
      if (e.pointerId !== dedo || !trazo) return;
      for (const x of e.getCoalescedEvents?.() ?? [e]) { const q = donde(x), u = trazo.p.at(-1); if (Math.hypot(q[0] - u[0], q[1] - u[1]) >= 3 && trazo.p.length < 1500 && (!paso || dentro(v.cuerpo, q))) trazo.p.push(q); }
      l.querySelector('.tiza')?.setAttribute('d', curva(trazo.p));
    };
    l.onpointerup = l.onpointercancel = e => {
      if (e.pointerId !== dedo) return; const p = trazo.p; dedo = trazo = null;
      if (paso) { let b = aligera(p, 1); while (b.length > 50) b = b.filter((_, i) => i % 2 === 0 || i === b.length - 1); if (vulgar(b)) avisa('Eso no parece una boca.'); else { copia(); v.boca.push(b); } }
      else {
        const c = limpiaContorno(p);
        if (!c) avisa(v.cuerpo ? 'Muy chiquita. Se quedó la anterior.' : 'Hazla más grande, y cierra la figura.');
        else if (vulgar(c)) avisa('Esa silueta no pasó el control de calidad. Prueba con otra.');
        else { copia(); v.cuerpo = c; v.llama = cima(c); v.ojos = []; v.boca = []; }
      }
      escena();
    };
  }
  pinta();
}
