// Fondos animados. Hay tres escenas y se cambia con ponEscena(''), ponEscena('chispa') o ponEscena('noche').
// Solo se animan transform y opacity para que corra bien en teles modestas.
// [posición, largo, segundos]. Cortas, para que nunca tapen el reloj ni las tarjetas.
const gotas = [[46, 58, 7], [120, 26, 5], [196, 46, 9], [290, 16, 6], [400, 6, 5], [560, 12, 7], [700, 4, 6], [880, 10, 8], [1040, 5, 5], [1190, 12, 7], [1310, 22, 8], [1400, 44, 6], [1478, 20, 9], [1554, 56, 7]];
const gota = ([x, l, d], i) => `<g transform="translate(${x} 74)"><path class="gota" style="--d:${d}s;--r:-${(i * 1.7) % 9}s" d="M-46-8Q-17-4-16 22V${l}a16 16 0 0 0 32 0V22Q17-4 46-8z"/></g>`;
const cera = `<svg class="cera" viewBox="0 0 1600 240" preserveAspectRatio="xMidYMin slice"><g class="borde">${gotas.map(gota).join('')}<path d="M-20-20h1640v96H-20z"/></g><g class="masa">${gotas.map(gota).join('')}<path d="M-20-20h1640v96H-20z"/></g><g class="brillo">${gotas.filter(g => g[1] > 40).map(([x, l]) => `<path d="M${x - 7} 92v${l * .45}"/>`).join('')}</g>
${[[46, 6], [1554, 8.5]].map(([x, d]) => `<path class="cae" style="--d:${d}s" d="M${x} 150q15 20 0 30-15-10 0-30z"/>`).join('')}</svg>`;

// Azar fijo: el dibujo sale igual siempre.
const serie = n => () => (n = (n * 16807) % 2147483647) / 2147483647;
const flama = (x, y, t = 1, r = 0) => `<g transform="translate(${x} ${y}) scale(${t})"><circle class="halo" style="--r:-${r}s" r="70" fill="url(#halo)"/><g class="llama" style="--r:-${r}s"><path d="M0-62Q30-22 16-4 8 8 0 8-8 8-16-4-30-22 0-62z" fill="#ff9d2e"/><path d="M0-34Q14-14 8-2 4 5 0 5-4 5-8-2-14-14 0-34z" fill="#fff3b5"/></g></g>`;

// ---------- Sala: la ciudad de las velas ----------
function torre(x, w, alto, color, luz, az, ventanas, encendida) {
  const y = 910 - alto, r = [];
  r.push(`<path d="M${x} 920V${y + 22}q2-20 ${w * .22}-16 ${w * .12}-14 ${w * .3}-4 ${w * .16}-12 ${w * .28} 2 ${w * .18}-2 ${w * .2} 18V920z" fill="${color}"/>`);
  [[.03, .34], [.3, .16], [.78, .26], [.6, .1]].forEach(([p, l]) => r.push(`<rect x="${x + w * p}" y="${y + 8}" width="${w * .15}" height="${alto * l * (.7 + az() * .6)}" rx="${w * .075}" fill="${luz}"/>`));
  if (ventanas) for (let f = y + alto * .36; f < 850; f += 46) for (const c of [.24, .5]) if (az() > .42) r.push(`<path class="${az() > .75 ? 'guino' : ''}" style="--r:-${(az() * 9).toFixed(1)}s" d="M${x + w * c} ${f + 24}v-14q0-10 ${w * .09}-10t${w * .09} 10v14z" fill="#ffd27a"/>`);
  r.push(`<path d="M${x + w / 2} ${y + 6}v-20" stroke="#1a0f33" stroke-width="6" stroke-linecap="round"/>`);
  if (encendida) r.push(flama(x + w / 2, y - 16, w / 120, az() * 5));
  return r.join('');
}
function hilera(semilla, n, wMin, wMax, alto, color, luz, ventanas, prende) {
  const az = serie(semilla), r = [];
  for (let x = -40; x < 1640;) {
    const w = wMin + az() * (wMax - wMin), centro = Math.min(1, Math.abs(x + w / 2 - 800) / 800);
    r.push(torre(x, w, alto * (.55 + centro * .55 + az() * .22), color, luz, az, ventanas, az() < prende));
    x += w * (n + az() * .35);
  }
  return r.join('');
}
const cielo = (() => { const az = serie(77); return Array.from({ length: 60 }, () => `<circle class="guino" style="--r:-${(az() * 9).toFixed(1)}s" cx="${(az() * 1600) | 0}" cy="${(az() * 430) | 0}" r="${(1.2 + az() * 2.4).toFixed(1)}" fill="#ffe9c9"/>`).join(''); })();
const nube = (x, y, t, d, r) => `<g transform="translate(${x} ${y}) scale(${t})"><path class="nube" style="--d:${d}s;--r:-${r}s" d="M-150 30q-6-34 30-34 6-40 52-34 22-36 66-18 40-18 58 18 48-6 50 32 40 2 34 36z" fill="#8a3f97" opacity=".5"/></g>`;
const ciudad = `<div class="ciudad"><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="ocaso" x2="0" y2="1"><stop offset="0" stop-color="#1c1452"/><stop offset=".42" stop-color="#56258a"/><stop offset=".72" stop-color="#c2417f"/><stop offset="1" stop-color="#ff9558"/></linearGradient><radialGradient id="halo"><stop offset="0" stop-color="#ffc35c" stop-opacity=".75"/><stop offset="1" stop-color="#ffb14a" stop-opacity="0"/></radialGradient></defs>
<rect width="1600" height="900" fill="url(#ocaso)"/>${cielo}<circle cx="800" cy="560" r="300" fill="#ffb27a" opacity=".22"/><circle cx="800" cy="560" r="215" fill="#ffcf96" opacity=".28"/>
${nube(260, 250, 1.1, 46, 0)}${nube(1330, 200, 1.4, 58, 20)}${nube(780, 330, .9, 52, 35)}
<g class="lejos">${hilera(11, 1.02, 60, 100, 430, '#8b3a8f', '#a34c9c', false, .5)}</g><g class="medio">${hilera(29, 1.08, 90, 140, 350, '#552574', '#6d358c', true, .65)}</g><g class="cerca">${hilera(53, 1.25, 130, 190, 215, '#2b1550', '#3f2270', true, .85)}</g>
<path d="M0 900v-58q90-34 190-14t210-10 230 12 200-8 220 10 240-14 310 12v70z" fill="#1a0c38"/></svg>${Array.from({ length: 12 }, (_, i) => `<i class="brasa" style="left:${(i * 37 + 6) % 100}%;--d:${9 + i % 5 * 2}s;--r:-${i * 1.9}s"></i>`).join('')}</div>`;

// ---------- Pura Chispa: el club de la comedia ----------
const cortina = (x, esp) => `<g transform="translate(${x} 0) scale(${esp} 1)"><g class="cortina"><path d="M-30-10H300q-14 190-66 330-52 130-150 176 44 180 30 420H-30z" fill="#c42a35"/><path d="M18-10q24 330-6 940h26q26-420 14-520 26-190 14-420zM110-10q10 270-40 470l40-26q50-200 44-444zM204-10q-6 210-62 386l34-34q56-160 66-352z" fill="#98182b"/><path d="M-30 500q80 22 142-14l12 34q-70 44-154 22z" fill="#ffcb3d"/><path d="M96 512l-10 66m22-68l2 66" stroke="#ffcb3d" stroke-width="9" stroke-linecap="round"/></g></g>`;
const cabezas = [[90, 104, 0], [250, 84, 2], [395, 100, 1], [540, 72, 3], [690, 88, 0], [845, 76, 2], [1000, 92, 1], [1150, 78, 3], [1300, 102, 0], [1465, 86, 2], [1580, 98, 1]];
const publico = cabezas.map(([x, h, f], i) => `<g transform="translate(${x} 905)"><g class="cabeza" style="--d:${1.4 + (i % 4) * .22}s;--r:-${i * .37}s"><path d="${['M-72 10Q-76-70-40-92 0-112 40-92 76-70 72 10z', 'M-60 10Q-70-40-40-60-54-100 0-104 54-100 40-60 70-40 60 10z', 'M-80 10Q-84-60-52-80-20-96-4-70 20-100 54-78 84-56 80 10z', 'M-54 10Q-50-60-30-100 0-120 24-96 50-60 54 10z'][f]}" transform="scale(1 ${h / 100})" fill="#1f0a22"/><path d="M${[0, 0, -38, 0][f]} ${-[98, 100, 86, 106][f] * h / 100}v-12" stroke="#1f0a22" stroke-width="7" stroke-linecap="round"/>${flama([0, 0, -38, 0][f], -[110, 112, 98, 118][f] * h / 100, .42, i * .6)}</g></g>`).join('');
const club = `<div class="club"><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><defs><pattern id="ladrillo" width="120" height="80" patternUnits="userSpaceOnUse"><rect width="120" height="80" fill="#451634"/><path d="M4 4h112v32H4zM-56 44H56v32H-56zM64 44h112v32H64z" fill="#5a1f3f"/><path d="M4 4h112v7H4zM-56 44H56v7H-56zM64 44h112v7H64z" fill="#6b2849"/></pattern><radialGradient id="foco"><stop offset="0" stop-color="#ffd98a" stop-opacity=".62"/><stop offset=".6" stop-color="#ff9d5c" stop-opacity=".24"/><stop offset="1" stop-color="#ff9d5c" stop-opacity="0"/></radialGradient><linearGradient id="haz" x2="0" y2="1"><stop offset="0" stop-color="#fff0c0" stop-opacity=".5"/><stop offset="1" stop-color="#fff0c0" stop-opacity="0"/></linearGradient></defs>
<rect width="1600" height="900" fill="url(#ladrillo)"/><ellipse cx="800" cy="430" rx="720" ry="460" fill="url(#foco)"/>
<path d="M0 750h1600v160H0z" fill="#7a3b26"/><path d="M0 750h1600v14H0z" fill="#a85a35"/><path d="M800 764-400 900M800 764 100 900M800 764 520 900M800 764 1080 900M800 764 1500 900M800 764 2000 900" stroke="#5e2a1c" stroke-width="5"/><ellipse cx="800" cy="806" rx="520" ry="46" fill="#ffd98a" opacity=".3"/>
<path class="haz" style="--g:9deg" d="M330 0h60l330 800H60z" fill="url(#haz)"/><path class="haz b" style="--g:-9deg" d="M1210 0h60l270 800H880z" fill="url(#haz)"/>
${cortina(0, 1)}${cortina(1600, -1)}${publico}</svg></div>`;

// ---------- La Última Vela: el salón de la condesa ----------
const vidrio = 'M0 540V150Q0 0 120 0t120 150v390z';
const ventana = x => `<g transform="translate(${x} 120)"><path d="${vidrio}" fill="#141a4a"/><circle cx="164" cy="118" r="42" fill="#dfe3ff" opacity=".85"/><path d="M-4 200q60-44 120-14t130-22v80q-70 34-130 10T-4 266z" fill="#2a3170"/><path class="rayo" d="${vidrio}" fill="#cfd0ff"/><path class="rayo" d="M150 40 96 210h44L84 390" fill="none" stroke="#fff" stroke-width="10" stroke-linejoin="round"/><path d="M0 540v-90l26-34 20 26 26-70 24 62 30-90 26 84 28-46 20 40 40-52v170z" fill="#0b0d2b"/><g class="lluvia" stroke="#aab0ff" stroke-width="3" stroke-linecap="round" opacity=".45">${Array.from({ length: 18 }, (_, i) => `<path d="M${14 + (i * 53) % 212} ${40 + (i * 97) % 440}l-8 34"/>`).join('')}</g><path d="M120 0v540M0 190h240M0 370h240" stroke="#51391f" stroke-width="13"/><path d="${vidrio}" fill="none" stroke="#6e4d29" stroke-width="24"/><path d="M-34 540h308v30H-34z" fill="#8a6335"/>
<path class="tela" d="M-60-46h180Q104 170-8 300q40 120 10 300h-62z" fill="#6b1838"/><path d="M-36-46q10 240-8 640h16q20-280 8-330Q14 130 10-46zM60-46Q50 110-6 232l18-16Q84 100 92-46z" fill="#4c0f29"/><path class="tela" d="M300-46H120q16 216 128 346-40 120-10 300h62z" fill="#6b1838"/><path d="M276-46q-10 240 8 640h-16q-20-280-8-330Q226 130 230-46zM180-46q10 156 66 278l-18-16Q156 100 148-46z" fill="#4c0f29"/><path d="M-80-62h400v26H-80z" fill="#8a6335"/><circle cx="-84" cy="-49" r="20" fill="#a87c45"/><circle cx="324" cy="-49" r="20" fill="#a87c45"/></g>`;
const FIGURAS = ['M-46 70Q-60-10-26-40-10-66 18-52 46-34 34 0 52 40 50 70z', 'M-50 70Q-56 20-28 6-44-46 0-52 44-46 28 6 56 20 50 70z', 'M-52 70Q-60-46 0-52 60-46 52 70z'];
const retrato = (x, y, f, r) => `<g transform="translate(${x} ${y})"><path d="M0-150-60-90M0-150 60-90" stroke="#3b2a5e" stroke-width="5"/><rect x="-92" y="-108" width="184" height="216" rx="${r}" fill="#8a6335"/><rect x="-82" y="-98" width="164" height="196" rx="${r}" fill="#b98a4a"/><rect x="-68" y="-84" width="136" height="168" rx="${r * .8}" fill="#2a3a4d"/><path d="${FIGURAS[f]}" fill="#56718a"/><g class="mira" style="--r:-${f * 2.3}s"><ellipse cx="-15" cy="-18" rx="11" ry="12" fill="#fff1cf"/><ellipse cx="15" cy="-18" rx="11" ry="12" fill="#fff1cf"/><circle class="pupila" cx="-14" cy="-16" r="5" fill="#14102b"/><circle class="pupila" cx="16" cy="-16" r="5" fill="#14102b"/></g><path d="M-12 14q12-9 24 0" fill="none" stroke="#14102b" stroke-width="5" stroke-linecap="round"/></g>`;
const candelabro = x => `<g transform="translate(${x} 900)"><path d="M-46 0q4-22 36-26V-250h20V-26Q42-22 46 0zM-96-300q0 70 96 74 96-4 96-74h-18q-4 50-78 54-74-4-78-54z" fill="#b98a4a"/><path d="M0-250v-60" stroke="#b98a4a" stroke-width="18"/><path d="M-112-306h50v10h-50zM62-306h50v10H62zM-25-322h50v10h-50z" fill="#e0b266"/><path d="M-102-306v-54q15-12 30 0v54zM72-306v-44q15-12 30 0v44zM-16-322v-66q16-12 32 0v66z" fill="#f4e3bd"/><path d="M-102-354v30q6 6 10 0v-30zM6-384v36q6 6 10 0v-36z" fill="#d9c08d"/>${flama(-87, -366, .75, 0)}${flama(87, -356, .75, 1.3)}${flama(0, -396, .85, 2.4)}</g>`;
const mansion = `<div class="mansion"><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><defs><pattern id="tapiz" width="130" height="170" patternUnits="userSpaceOnUse"><rect width="130" height="170" fill="#33245f"/><path d="M0 0h65v170H0z" fill="#3a2a6b"/><path d="M65 20q26 30 0 62-26-32 0-62zM65 78v34M65 96q-26 2-30-22 26-2 30 22zM65 96q26 2 30-22-26-2-30 22z" fill="#473481" stroke="#473481" stroke-width="3"/></pattern><linearGradient id="sombra" x2="0" y2="1"><stop offset="0" stop-color="#0d0824" stop-opacity=".75"/><stop offset=".45" stop-color="#0d0824" stop-opacity="0"/></linearGradient></defs>
<rect width="1600" height="900" fill="url(#tapiz)"/>${ventana(70)}${ventana(1290)}${retrato(500, 330, 0, 8)}${retrato(800, 300, 1, 92)}${retrato(1100, 330, 2, 8)}
<rect width="1600" height="900" fill="url(#sombra)"/><path d="M0 690h1600v90H0z" fill="#4a2c22"/><path d="M0 684h1600v14H0zM0 768h1600v16H0z" fill="#75492f"/><path d="${Array.from({ length: 11 }, (_, i) => `M${i * 150 - 20} 712h110v42H${i * 150 - 20}z`).join('')}" fill="#3a2119"/>
<path d="M0 784h1600v116H0z" fill="#2a1626"/><path d="M280 900 420 800h760l140 100z" fill="#6b1838"/><path d="M322 900 442 812h716l122 88" fill="none" stroke="#d29a4c" stroke-width="7"/>
<path class="rayo" d="M90 690h200l140 210H-20zM1310 690h200l110 210h-450z" fill="#cfd0ff" opacity=".2"/>${candelabro(385)}${candelabro(1215)}
<g class="niebla"><path d="M-300 900v-50q120-44 240-10t240-16 240 14 260-16 240 18 260-18 240 16 260-14 240 10v66z" fill="#9b8ad6" opacity=".2"/></g><g class="niebla b"><path d="M-300 900v-28q140-40 260-8t260-14 240 12 240-14 260 16 240-16 260 14 220-10 260 14v34z" fill="#c4b6f2" opacity=".18"/></g></svg><i class="luz"></i></div>`;

const ESCENAS = ['', 'chispa', 'noche'];
export function ponEscena(e) {
  ESCENAS.slice(1).forEach(x => document.body.classList.toggle(x, x === e));
}
export function montaEscenario() {
  const d = document.createElement('div');
  d.id = 'escenario'; d.setAttribute('aria-hidden', 'true');
  d.innerHTML = ciudad + club + mansion + cera;
  document.body.prepend(d);
  // Si el equipo no alcanza a animar con fluidez, se detiene el fondo y siguen los personajes.
  let n = 0, t0 = 0, malas = 0;
  const mide = t => {
    if (document.hidden) { t0 = 0; return setTimeout(() => requestAnimationFrame(mide), 1000); }
    if (!t0) { t0 = t; n = 0; }
    n++;
    if (t - t0 > 2000) { malas = n / ((t - t0) / 1000) < 22 ? malas + 1 : 0; t0 = 0; }
    if (malas >= 3) document.body.classList.add('tranquilo'); else requestAnimationFrame(mide);
  };
  setTimeout(() => requestAnimationFrame(mide), 2000);
}
