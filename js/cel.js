// El celular solo muestra lo que la TV le pide y manda la respuesta.
import { $, esc, bicho, NUM_BICHOS, nombreBicho, plano, dibujo, titulo, pantallaDespierta } from './comun.js';
import { montaEscenario, ponEscena } from './escenario.js';
import { conectar } from './red.js';

const q = new URLSearchParams(location.search);
const LL = 'todosajugar' + (q.get('j') ?? ''); // ?j=2 permite probar varios jugadores en un navegador
const mem = (() => { try { return JSON.parse(localStorage.getItem(LL)) ?? {}; } catch { return {}; } })();
const guarda = () => { try { localStorage.setItem(LL, JSON.stringify(mem)); } catch { /* modo privado */ } };
mem.id ??= Array.from(crypto.getRandomValues(new Uint8Array(9)), b => b.toString(36)).join('');
mem.av ??= Math.floor(Math.random() * NUM_BICHOS); guarda();

let miBicho = 0, red = null, sala = '', firma = '', fase = -1, pendiente = null, borrador = null, tFin = 0, ultimo = 0, quiereEntrar = false, dentro = false;
const app = $('#app');
const aviso = t => { $('#aviso').hidden = !t; $('#aviso').textContent = t || ''; };

function inicio() {
  $('#yo').hidden = $('#reloj').hidden = true;
  app.innerHTML = `<h1>${titulo('todos')}</h1><form class="hoja">
  <label>Código de la sala<input id="codigo" maxlength="4" autocomplete="off" autocapitalize="characters" required value="${esc((q.get('sala') ?? '').slice(0, 4))}"></label>
  <label>Tu nombre<input id="nombre" maxlength="12" autocomplete="off" required value="${esc(mem.nombre)}"></label>
  <div class="bichos" role="group" aria-label="Tu personaje">${Array.from({ length: NUM_BICHOS }, (_, i) => `<button type="button" data-b="${i}" aria-label="${nombreBicho(i)}" aria-pressed="${i === mem.av}">${bicho(i)}</button>`).join('')}</div>
  <button class="boton">Entrar a jugar</button><a href="tv.html">Abrir la pantalla grande (TV o computadora)</a></form>`;
  app.querySelector('.bichos').onclick = e => {
    const b = e.target.closest('[data-b]'); if (!b) return;
    mem.av = +b.dataset.b; app.querySelectorAll('[data-b]').forEach(x => x.setAttribute('aria-pressed', x === b));
  };
  app.querySelector('form').onsubmit = e => {
    e.preventDefault();
    const c = $('#codigo').value.trim().toUpperCase(); mem.nombre = $('#nombre').value.trim();
    if (c.length !== 4 || !mem.nombre) return aviso('Escribe el código de 4 letras y tu nombre.');
    guarda(); pantallaDespierta(); entrar(c);
  };
}
function entrar(c) {
  if (red) { red.cerrar(); red = null; }
  sala = c; quiereEntrar = true; dentro = false; ultimo = Date.now(); firma = ''; fase = -1;
  aviso('Buscando la sala…');
  red = conectar(c, recibir, ok => { if (ok) pide(); });
}
const pide = () => red?.enviar(quiereEntrar && !dentro ? { t: 'entrar', id: mem.id, nombre: mem.nombre, av: mem.av } : { t: 'hola', id: mem.id });

function recibir(m) {
  if (m?.t !== 'estado') return;
  ultimo = Date.now();
  const yo = m.gente[mem.id];
  if (!yo) {
    if (dentro) { dentro = quiereEntrar = false; aviso('Saliste de la sala.'); return inicio(); }
    if (m.jugando) aviso('Hay un juego en curso. Entrarás cuando termine.');
    else if (m.lleno) aviso('La sala está llena (8 jugadores).');
    return;
  }
  dentro = true; aviso(''); ponEscena(m.escena); miBicho = yo.av;
  $('#yo').hidden = false; $('#yo').innerHTML = `${bicho(yo.av)}${esc(yo.nombre)}<span>${esc(sala)}</span>`;
  const v = m.vistas[mem.id] ?? { tipo: 'espera', titulo: 'Un momento', texto: '' }, f = m.fase + JSON.stringify(v);
  if (f === firma) return;
  firma = f; fase = m.fase; pendiente = null; borrador = null;
  const pide = v.tipo !== 'espera';
  tFin = pide && m.resta ? Date.now() + m.resta : 0;
  $('#reloj').hidden = !tFin; $('#reloj').innerHTML = tFin ? `<i style="animation-duration:${m.resta}ms"></i>` : '';
  VISTAS[v.tipo]?.(v); scrollTo(0, 0);
  if (pide && tFin) navigator.vibrate?.(80);
}
function manda(dato) {
  if (pendiente) return;
  pendiente = { t: 'acto', id: mem.id, fase, dato }; red.enviar(pendiente);
  app.querySelectorAll('button,textarea,input').forEach(b => { b.disabled = true; });
}
// Reintenta si el mensaje se perdió, y manda lo escrito cuando se acaba el tiempo.
setInterval(() => {
  if (!red) return;
  if (!dentro && quiereEntrar) pide();
  if (pendiente) red.enviar(pendiente);
  if (Date.now() - ultimo > 25000) { aviso(dentro ? 'Se perdió la señal de la TV. Reintentando…' : 'No encuentro esa sala. Revisa el código y que la TV esté abierta.'); pide(); }
}, 2500);
setInterval(() => { if (tFin && Date.now() > tFin && !pendiente && borrador) { tFin = 0; manda(borrador()); } }, 200);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { pide(); if (red) pantallaDespierta(); } });

const VISTAS = {
  espera: v => { app.innerHTML = `<div class="hoja grande">${bicho(miBicho)}<h2>${esc(v.titulo)}</h2>${v.texto ? `<p>${esc(v.texto)}</p>` : ''}</div>`; },
  opciones: v => {
    app.innerHTML = `<div class="hoja"><h2>${esc(v.titulo)}</h2>${v.nota ? `<p>${esc(v.nota)}</p>` : ''}</div>${v.opciones.map((o, i) => `<button class="opc ${v.mano ? 'mano' : ''}" data-i="${i}">${esc(o.t)}</button>`).join('')}`;
    app.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => { b.classList.add('si'); manda(v.opciones[b.dataset.i].v); }; });
  },
  textos: v => {
    const r = v.tareas.map(() => ''); let i = 0;
    borrador = () => { r[i] = $('#t')?.value ?? r[i]; return r; };
    const paso = () => {
      const t = v.tareas[i];
      app.innerHTML = `<form class="hoja">${v.tareas.length > 1 ? `<b>${i + 1} de ${v.tareas.length}</b>` : ''}<h2>${esc(t.pregunta)}</h2>${t.palabra ? `<p>Tu respuesta debe incluir: <mark><b>${esc(t.palabra)}</b></mark></p>` : ''}
      <textarea id="t" maxlength="${v.max}" aria-label="Tu respuesta" placeholder="Escribe aquí"></textarea><div class="cuenta">0/${v.max}</div><p class="nota" role="alert"></p><button class="boton">Enviar</button></form>`;
      const c = $('#t'); c.focus();
      c.oninput = () => { app.querySelector('.cuenta').textContent = `${c.value.length}/${v.max}`; };
      const enviar = e => {
        e?.preventDefault(); const s = c.value.trim(), n = app.querySelector('.nota');
        if (!s) { n.textContent = 'Escribe algo primero.'; return; }
        if (t.palabra && !plano(s).includes(plano(t.palabra))) { n.textContent = `Falta la palabra «${t.palabra}».`; return; }
        r[i] = s; if (i + 1 < v.tareas.length) { i++; paso(); } else manda(r);
      };
      app.querySelector('form').onsubmit = enviar;
      c.onkeydown = e => { if (e.key === 'Enter') enviar(e); };
    };
    paso();
  },
  secuencia: v => {
    const r = [];
    app.innerHTML = `<div class="hoja"><h2>${esc(v.titulo)}</h2><div class="puesto"></div></div><div class="teclas">${v.simbolos.map((s, i) => `<button data-i="${i}" aria-label="${s}">${dibujo(s)}</button>`).join('')}</div><button class="opc" id="borra">Borrar el último</button>`;
    const p = () => { app.querySelector('.puesto').innerHTML = r.map(i => dibujo(v.simbolos[i])).join('') + '·'.repeat(v.n - r.length); }; p();
    app.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => { if (r.length >= v.n) return; r.push(+b.dataset.i); p(); if (r.length === v.n) manda(r); }; });
    $('#borra').onclick = () => { r.pop(); p(); };
  },
  numero: v => {
    app.innerHTML = `<form class="hoja"><h2>${esc(v.titulo)}</h2><input id="n" type="number" inputmode="numeric" min="0" max="99" required aria-label="Número"><button class="boton">Enviar</button></form>`;
    $('#n').focus();
    borrador = () => $('#n').value === '' ? null : parseInt($('#n').value, 10);
    app.querySelector('form').onsubmit = e => { e.preventDefault(); manda(parseInt($('#n').value, 10)); };
  },
  aliento: v => {
    app.innerHTML = `<div class="hoja grande"><h2>${esc(v.titulo)}</h2><p>Mantén presionado y suelta cuando creas que ya pasaron.</p></div><button class="boton apretar" style="touch-action:none;user-select:none;-webkit-user-select:none">Presiona</button>`;
    const b = app.querySelector('.apretar'); let t0 = 0;
    b.oncontextmenu = e => e.preventDefault();
    b.onpointerdown = e => { b.setPointerCapture(e.pointerId); t0 = performance.now(); b.textContent = 'Suelta a tiempo'; };
    b.onpointerup = b.onpointercancel = () => {
      if (!t0) return; const d = Math.round(performance.now() - t0); t0 = 0;
      if (d < 700) { b.textContent = 'Presiona'; return; } // toque accidental
      b.textContent = 'Listo'; manda(d);
    };
  },
  repartir: v => {
    const n = v.opciones.map(() => 0), dato = () => n.flatMap((k, i) => Array(k).fill(v.opciones[i].v));
    borrador = dato;
    app.innerHTML = `<div class="hoja"><h2>${esc(v.titulo)}</h2><p id="q"></p>${v.opciones.map((o, i) => `<div class="reparto"><span>${esc(o.t)}</span><button data-i="${i}" data-d="-1" aria-label="Quitar">−</button><b></b><button data-i="${i}" data-d="1" aria-label="Agregar">+</button></div>`).join('')}<button class="boton" id="ok">Repartir</button></div>`;
    const p = () => {
      const s = v.total - n.reduce((a, b) => a + b, 0);
      $('#q').textContent = s ? `Te quedan ${s}.` : 'Ya repartiste todas.'; $('#ok').disabled = s > 0;
      app.querySelectorAll('.reparto').forEach((d, i) => { d.querySelector('b').textContent = n[i]; const [a, b] = d.querySelectorAll('button'); a.disabled = !n[i]; b.disabled = !s; });
    }; p();
    app.querySelectorAll('[data-d]').forEach(b => { b.onclick = () => { n[b.dataset.i] += +b.dataset.d; p(); }; });
    $('#ok').onclick = () => manda(dato());
  },
};
montaEscenario();
inicio();
