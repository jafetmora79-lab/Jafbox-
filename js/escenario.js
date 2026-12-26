// Fondos animados. Hay cuatro escenas y se cambia con ponEscena(''), ponEscena('chispa'), ponEscena('noche') o ponEscena('museo').
// Solo se animan transform y opacity para que corra bien en teles modestas.
// Azar fijo: el dibujo sale igual siempre.
const serie = n => () => (n = (n * 16807) % 2147483647) / 2147483647;
// Gotas: [posición, largo, segundos]. El largo nunca baja de 24 (menos deforma el contorno) y al centro son cortas,
// para que no tapen el reloj ni las tarjetas. El dibujo es muy ancho y cada pantalla ve solo la parte del centro.
const ANCHO = 3200, gotas = (() => {
  const az = serie(41), r = [];
  for (let x = 40; x < ANCHO; x += 85 + az() * 110) r.push([Math.round(x), Math.round(Math.abs(x - ANCHO / 2) > 620 && az() > .45 ? 45 + az() * 35 : 24 + az() * 10), 6 + Math.round(az() * 4)]);
  return r;
})();
const gota = ([x, l, d], i) => `<g transform="translate(${x} 74)"><path class="gota" style="--d:${d}s;--r:-${(i * 1.7) % 9}s" d="M-46-8Q-17-4-16 22V${l}a16 16 0 0 0 32 0V22Q17-4 46-8z"/></g>`;
const cera = `<svg class="cera" viewBox="0 0 ${ANCHO} 240" preserveAspectRatio="xMidYMin slice"><g class="borde">${gotas.map(gota).join('')}<path d="M-20-20h${ANCHO + 40}v96H-20z"/></g><g class="masa">${gotas.map(gota).join('')}<path d="M-20-20h${ANCHO + 40}v96H-20z"/></g><g class="brillo">${gotas.filter(g => g[1] > 40).map(([x, l]) => `<path d="M${x - 7} 92v${l * .45}"/>`).join('')}</g>
${gotas.filter(g => g[1] > 60).filter((_, i) => i % 3 === 0).map(([x, l], i) => `<path class="cae" style="--d:${9 + i * 2}s;--r:-${i * 4}s" d="M${x} ${74 + l}q13 18 0 27-13-9 0-27z"/>`).join('')}</svg>`;

const flama = (x, y, t = 1, r = 0) => `<g transform="translate(${x} ${y}) scale(${t})"><circle class="halo" style="--r:-${r}s" r="70" fill="url(#halo)"/><g class="llama" style="--r:-${r}s"><path d="M0-62Q30-22 16-4 8 8 0 8-8 8-16-4-30-22 0-62z" fill="#ff9d2e"/><path d="M0-34Q14-14 8-2 4 5 0 5-4 5-8-2-14-14 0-34z" fill="#fff3b5"/></g></g>`;

// ---------- Sala: la ciudad de las velas ----------
function torre(x, w, alto, color, luz, az, ventanas, encendida) {
  const y = 910 - alto, r = [];
  r.push(`<path d="M${x} 920V${y + 22}q2-20 ${w * .22}-16 ${w * .12}-14 ${w * .3}-4 ${w * .16}-12 ${w * .28} 2 ${w * .18}-2 ${w * .2} 18V920z" fill="${color}"/>`);
  [[.03, .34], [.3, .16], [.78, .26], [.6, .1]].forEach(([p, l]) => r.push(`<rect x="${x + w * p}" y="${y + 8}" width="${w * .15}" height="${alto * l * (.7 + az() * .6)}" rx="${w * .075}" fill="${luz}"/>`));
  if (ventanas) for (let f = y + alto * .36; f < 850; f += 34) for (const c of [.24, .5]) if (az() > .42) r.push(`<path class="${az() > .75 ? 'guino' : ''}" style="--r:-${(az() * 9).toFixed(1)}s" d="M${x + w * c} ${f + 24}v-10q0-8 ${w * .07}-8t${w * .07} 8v10z" fill="#ffd27a"/>`);
  r.push(`<path d="M${x + w / 2} ${y + 6}v-20" stroke="#1a0f33" stroke-width="6" stroke-linecap="round"/>`);
  if (encendida) r.push(flama(x + w / 2, y - 16, w / 120, az() * 5));
  return r.join('');
}
function hilera(semilla, n, wMin, wMax, alto, color, luz, ventanas, prende) {
  const az = serie(semilla), r = [];
  for (let x = -560; x < 2160;) {
    const w = wMin + az() * (wMax - wMin), centro = Math.min(1, Math.abs(x + w / 2 - 800) / 800);
    r.push(torre(x, w, alto * (.55 + centro * .55 + az() * .22), color, luz, az, ventanas, az() < prende));
    x += w * (n + az() * .35);
  }
  return r.join('');
}
const cielo = (() => { const az = serie(77); return Array.from({ length: 85 }, () => `<circle class="guino" style="--r:-${(az() * 9).toFixed(1)}s" cx="${(az() * 2700 - 550) | 0}" cy="${(az() * 430) | 0}" r="${(1.2 + az() * 2.4).toFixed(1)}" fill="#ffe9c9"/>`).join(''); })();
const nube = (x, y, t, d, r) => `<g transform="translate(${x} ${y}) scale(${t})"><path class="nube" style="--d:${d}s;--r:-${r}s" d="M-150 30q-6-34 30-34 6-40 52-34 22-36 66-18 40-18 58 18 48-6 50 32 40 2 34 36z" fill="#8a3f97" opacity=".5"/></g>`;
const ciudad = `<div class="ciudad"><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="ocaso" x2="0" y2="1"><stop offset="0" stop-color="#1c1452"/><stop offset=".42" stop-color="#56258a"/><stop offset=".72" stop-color="#c2417f"/><stop offset="1" stop-color="#ff9558"/></linearGradient><radialGradient id="halo"><stop offset="0" stop-color="#ffc35c" stop-opacity=".75"/><stop offset="1" stop-color="#ffb14a" stop-opacity="0"/></radialGradient></defs>
<rect x="-700" width="3000" height="900" fill="url(#ocaso)"/>${cielo}<circle cx="800" cy="560" r="300" fill="#ffb27a" opacity=".22"/><circle cx="800" cy="560" r="215" fill="#ffcf96" opacity=".28"/>
${nube(260, 250, 1.1, 46, 0)}${nube(1330, 200, 1.4, 58, 20)}${nube(780, 330, .9, 52, 35)}
<g class="lejos">${hilera(11, 1.02, 42, 70, 330, '#7d3789', '#8c4392', false, .18)}</g><g class="medio">${hilera(29, 1.08, 60, 95, 255, '#532674', '#633184', true, .3)}</g><g class="cerca">${hilera(53, 1.25, 85, 125, 165, '#2b1550', '#382064', true, .42)}</g>
<path transform="translate(-560 0) scale(1.7 1)" d="M0 900v-58q90-34 190-14t210-10 230 12 200-8 220 10 240-14 310 12v70z" fill="#1a0c38"/></svg>${Array.from({ length: 12 }, (_, i) => `<i class="brasa" style="left:${(i * 37 + 6) % 100}%;--d:${9 + i % 5 * 2}s;--r:-${i * 1.9}s"></i>`).join('')}</div>`;

// ---------- Pura Chispa: el club de la comedia ----------
const cortina = (x, esp) => `<g transform="translate(${x} 0) scale(${esp} 1)"><g class="cortina"><path d="M-30-10H300q-14 190-66 330-52 130-150 176 44 180 30 420H-30z" fill="#c42a35"/><path d="M18-10q24 330-6 940h26q26-420 14-520 26-190 14-420zM110-10q10 270-40 470l40-26q50-200 44-444zM204-10q-6 210-62 386l34-34q56-160 66-352z" fill="#98182b"/><path d="M-30 500q80 22 142-14l12 34q-70 44-154 22z" fill="#ffcb3d"/><path d="M96 512l-10 66m22-68l2 66" stroke="#ffcb3d" stroke-width="9" stroke-linecap="round"/></g></g>`;
const cabezas = [[90, 104, 0], [250, 84, 2], [395, 100, 1], [540, 72, 3], [690, 88, 0], [845, 76, 2], [1000, 92, 1], [1150, 78, 3], [1300, 102, 0], [1465, 86, 2], [1580, 98, 1]];
const publico = cabezas.map(([x, h, f], i) => `<g transform="translate(${x} 905)"><g class="cabeza" style="--d:${2.6 + (i % 4) * .4}s;--r:-${i * .37}s"><path d="${['M-72 10Q-76-70-40-92 0-112 40-92 76-70 72 10z', 'M-60 10Q-70-40-40-60-54-100 0-104 54-100 40-60 70-40 60 10z', 'M-80 10Q-84-60-52-80-20-96-4-70 20-100 54-78 84-56 80 10z', 'M-54 10Q-50-60-30-100 0-120 24-96 50-60 54 10z'][f]}" transform="scale(1 ${h / 100})" fill="#1f0a22"/><path d="M${[0, 0, -38, 0][f]} ${-[98, 100, 86, 106][f] * h / 100}v-12" stroke="#1f0a22" stroke-width="7" stroke-linecap="round"/>${flama([0, 0, -38, 0][f], -[110, 112, 98, 118][f] * h / 100, .42, i * .6)}</g></g>`).join('');
const club = `<div class="club"><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><defs><pattern id="ladrillo" patternTransform="scale(.6)" width="120" height="80" patternUnits="userSpaceOnUse"><rect width="120" height="80" fill="#451634"/><path d="M4 4h112v32H4zM-56 44H56v32H-56zM64 44h112v32H64z" fill="#4f1a39"/></pattern><radialGradient id="foco"><stop offset="0" stop-color="#ffd98a" stop-opacity=".3"/><stop offset=".6" stop-color="#ff9d5c" stop-opacity=".12"/><stop offset="1" stop-color="#ff9d5c" stop-opacity="0"/></radialGradient><linearGradient id="haz" x2="0" y2="1"><stop offset="0" stop-color="#fff0c0" stop-opacity=".2"/><stop offset="1" stop-color="#fff0c0" stop-opacity="0"/></linearGradient></defs>
<rect x="-700" width="3000" height="900" fill="url(#ladrillo)"/><ellipse cx="800" cy="430" rx="720" ry="460" fill="url(#foco)"/>
<path d="M-700 750h3000v160H-700z" fill="#7a3b26"/><path d="M-700 750h3000v14H-700z" fill="#a85a35"/><path d="M800 764-400 900M800 764 100 900M800 764 520 900M800 764 1080 900M800 764 1500 900M800 764 2000 900" stroke="#5e2a1c" stroke-width="5"/><ellipse cx="800" cy="806" rx="520" ry="46" fill="#ffd98a" opacity=".3"/>
<path class="haz" style="--g:9deg" d="M330 0h60l330 800H60z" fill="url(#haz)"/><path class="haz b" style="--g:-9deg" d="M1210 0h60l270 800H880z" fill="url(#haz)"/>
<g class="izq">${cortina(0, .68)}</g><g class="der">${cortina(1600, -.68)}</g><g transform="translate(-496 414) scale(.54)">${[0, 1600, 3200].map(x => `<g transform="translate(${x} 0)">${publico}</g>`).join('')}</g></svg></div>`;

// ---------- La Última Vela: el salón de la condesa ----------
const vidrio = 'M0 540V150Q0 0 120 0t120 150v390z';
const ventana = x => `<g transform="translate(${x} 150) scale(.78)"><path d="${vidrio}" fill="#141a4a"/><circle cx="164" cy="118" r="42" fill="#dfe3ff" opacity=".85"/><path d="M-4 200q60-44 120-14t130-22v80q-70 34-130 10T-4 266z" fill="#2a3170"/><path class="rayo" d="${vidrio}" fill="#cfd0ff"/><path class="rayo" d="M150 40 96 210h44L84 390" fill="none" stroke="#fff" stroke-width="10" stroke-linejoin="round"/><path d="M0 540v-90l26-34 20 26 26-70 24 62 30-90 26 84 28-46 20 40 40-52v170z" fill="#0b0d2b"/><g class="lluvia" stroke="#aab0ff" stroke-width="3" stroke-linecap="round" opacity=".45">${Array.from({ length: 18 }, (_, i) => `<path d="M${14 + (i * 53) % 212} ${40 + (i * 97) % 440}l-8 34"/>`).join('')}</g><path d="M120 0v540M0 190h240M0 370h240" stroke="#51391f" stroke-width="13"/><path d="${vidrio}" fill="none" stroke="#6e4d29" stroke-width="24"/><path d="M-34 540h308v30H-34z" fill="#8a6335"/>
<path class="tela" d="M-60-46h180Q104 170-8 300q40 120 10 300h-62z" fill="#6b1838"/><path d="M-36-46q10 240-8 640h16q20-280 8-330Q14 130 10-46zM60-46Q50 110-6 232l18-16Q84 100 92-46z" fill="#4c0f29"/><path class="tela" d="M300-46H120q16 216 128 346-40 120-10 300h62z" fill="#6b1838"/><path d="M276-46q-10 240 8 640h-16q-20-280-8-330Q226 130 230-46zM180-46q10 156 66 278l-18-16Q156 100 148-46z" fill="#4c0f29"/><path d="M-80-62h400v26H-80z" fill="#8a6335"/><circle cx="-84" cy="-49" r="20" fill="#a87c45"/><circle cx="324" cy="-49" r="20" fill="#a87c45"/></g>`;
// Los retratos: gente de la casa, con el mismo trazo grueso que los personajes.
const T = 'stroke="#1a1026" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
const ojo = (x, y, r, parpado, cae = .1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff3d6"/><circle class="pupila" cx="${x}" cy="${y + r * .25}" r="${r * .42}" fill="#1a1026"/><path d="M${-r + x} ${y + r * cae}A${r} ${r} 0 0 1 ${r + x} ${y + r * cae}z" fill="${parpado}" ${T} stroke-width="3.5"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" ${T} stroke-width="4.5"/>`;
const RETRATOS = [
  // El duque: sombrero de copa, monóculo y bigote
  `<path d="M-84 100Q-80 48-34 40L0 62 34 40Q80 48 84 100z" fill="#2f5a55" ${T}/><path d="M-26 38 0 66 26 38 20 26H-20z" fill="#efe2c4" ${T}/><path d="M-13 58 0 52 13 58 9 88H-9z" fill="#a8323e" ${T}/>
  <path d="M-37-20Q-42 18-26 34-12 46 0 45 14 46 27 33 42 16 37-20z" fill="#d79a62" ${T}/><path d="M-37-6q-10 0-9 11t12 9M37-6q10 0 9 11t-12 9" fill="#d79a62" ${T}/>
  <g class="mira" style="--r:0s">${ojo(-15, -2, 11, '#b0743f')}${ojo(16, -2, 13, '#b0743f', -.35)}</g><path d="M29 3q9 20 3 44" fill="none" stroke="#f0c04c" stroke-width="3"/>
  <path d="M0 18q-7-5-15 0-12 9-24-2 3 18 21 17 13-1 18-9 5 8 18 9 18 1 21-17-12 11-24 2-8-5-15 0z" fill="#4a2a1c" ${T} stroke-width="4"/>
  <path d="M-33-24-29-74Q0-81 29-74L33-24z" fill="#33254a" ${T}/><path d="M-32-37h64l1 13h-66z" fill="#a8323e"/><path d="M-54-25Q0-9 54-25 50-15 0-11-50-15-54-25z" fill="#33254a" ${T}/>`,
  // La madre de la condesa: tres ojos, peinado de remolino y perlas
  `<path d="M-90 104Q-72 52-28 50H28Q72 52 90 104z" fill="#6d2f63" ${T}/><path d="M-50 60q-3-17 13-18 3-14 19-9 8-11 18-10 10-1 18 10 16-5 19 9 16 1 13 18-22 17-50 17t-50-17z" fill="#efe2c4" ${T}/>
  <path d="M-35-22Q-41 18-20 37 0 50 20 37 41 18 35-22z" fill="#c9a6b8" ${T}/>
  <path d="M-37-10Q-60-20-46-38-57-56-34-62-30-84-6-80 0-96 18-92 8-84 15-76 40-76 38-58 58-50 46-34 58-16 37-10 34-27 0-29-34-27-37-10z" fill="#e8dcef" ${T}/><path d="M-32-40Q0-52 34-37M-22-60Q4-70 27-58" fill="none" stroke="#a893bd" stroke-width="5" stroke-linecap="round"/>
  <g class="mira" style="--r:-2.3s">${ojo(0, -10, 9, '#8f6480', -.1)}${ojo(-17, 9, 10, '#8f6480')}${ojo(17, 9, 10, '#8f6480')}</g>
  <path d="M-8 30Q0 24 8 30" fill="none" ${T}/><circle cx="18" cy="28" r="2.4" fill="#1a1026"/>${[-26, -13, 0, 13, 26].map(x => `<circle cx="${x}" cy="${66 - Math.abs(x) * .3}" r="7" fill="#fff6e2" ${T} stroke-width="3.5"/>`).join('')}`,
  // El mayordomo: calvo, ojeroso y de moño
  `<path d="M-86 100Q-82 54-30 46H30Q82 54 86 100z" fill="#33304a" ${T}/><path d="M-25 46 0 98 25 46z" fill="#f2ead6" ${T}/>
  <path d="M-33-34Q-32-74 0-74T33-34L31 22Q26 52 0 52T-31 22z" fill="#a9b39a" ${T}/><path d="M-33-22q-14-2-13 12t15 14zM33-22q14-2 13 12T31 4z" fill="#a9b39a" ${T}/>
  <path d="M-33-26q-14-5-10-20 3-9 11-9-1 13 1 29zM33-26q14-5 10-20-3-9-11-9 1 13-1 29z" fill="#e5e0ea" ${T} stroke-width="4"/><path d="M-12-62q10-7 20-1" fill="none" stroke="#d3dac6" stroke-width="5" stroke-linecap="round"/>
  <g class="mira" style="--r:-4.6s">${ojo(-14, -13, 11, '#7d876f', .2)}${ojo(14, -13, 11, '#7d876f', .2)}</g><path d="M-23-32-6-30M7-38l17-3" fill="none" ${T}/><path d="M-22 4q8 5 15 1M7 5q8 4 15-1" fill="none" stroke="#7d876f" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M-1-6q-6 20-7 25 6 6 13 1" fill="none" ${T} stroke-width="4"/><path d="M-15 35h30" fill="none" ${T}/><path d="M0 62-24 50v26zM0 62 24 50v26z" fill="#a8323e" ${T}/><circle cy="63" r="6" fill="#a8323e" ${T} stroke-width="4"/>`,
];
const retrato = (x, y, f, r) => {
  const marco = (dx, dy, rr) => `<rect x="${-dx}" y="${-dy}" width="${dx * 2}" height="${dy * 2}" rx="${rr}"`;
  return `<g class="cuadro" transform="translate(${x} ${y}) scale(.66)"><path d="M0-150-60-100M0-150 60-100" stroke="#1a1026" stroke-width="5"/><circle cy="-150" r="7" fill="#e0b266"/>${marco(96, 112, r)} fill="#9a6c34" ${T}/>${marco(85, 101, r * .94)} fill="#d29a4c"/><clipPath id="marco${f}">${marco(74, 90, r * .82)}/></clipPath>${marco(74, 90, r * .82)} fill="${['#3d2b3f', '#2f4447', '#47322a'][f]}"/><g clip-path="url(#marco${f})"><ellipse cy="-8" rx="66" ry="72" fill="#fff" opacity=".07"/>${RETRATOS[f]}</g>${marco(74, 90, r * .82)} fill="none" ${T}/>${r < 20 ? [[-85, -101], [85, -101], [-85, 101], [85, 101]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="9" fill="#f0c04c" ${T} stroke-width="3.5"/>`).join('') : `<path d="M-14-108Q0-126 14-108 8-96 0-96T-14-108z" fill="#f0c04c" ${T} stroke-width="3.5"/>`}</g>`;
};
const candelabro = x => `<g transform="translate(${x} 900) scale(.7)"><path d="M-46 0q4-22 36-26V-250h20V-26Q42-22 46 0z" fill="#b98a4a"/><path d="M-96-300q0 70 96 74 96-4 96-74h-18q-4 50-78 54-74-4-78-54z" fill="#b98a4a"/><path d="M0-250v-60" stroke="#b98a4a" stroke-width="18"/><path d="M-112-306h50v10h-50zM62-306h50v10H62zM-25-322h50v10h-50z" fill="#e0b266"/><path d="M-102-306v-54q15-12 30 0v54zM72-306v-44q15-12 30 0v44zM-16-322v-66q16-12 32 0v66z" fill="#f4e3bd"/><path d="M-102-354v30q6 6 10 0v-30zM6-384v36q6 6 10 0v-36z" fill="#d9c08d"/>${flama(-87, -366, .75, 0)}${flama(87, -356, .75, 1.3)}${flama(0, -396, .85, 2.4)}</g>`;
const mansion = `<div class="mansion"><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><defs><pattern id="tapiz" patternTransform="scale(.62)" width="130" height="170" patternUnits="userSpaceOnUse"><rect width="130" height="170" fill="#33245f"/><path d="M0 0h65v170H0z" fill="#3a2a6b"/><path d="M65 20q26 30 0 62-26-32 0-62zM65 78v34M65 96q-26 2-30-22 26-2 30 22zM65 96q26 2 30-22-26-2-30 22z" fill="#3f2e74" stroke="#3f2e74" stroke-width="3"/></pattern><linearGradient id="sombra" x2="0" y2="1"><stop offset="0" stop-color="#0d0824" stop-opacity=".75"/><stop offset=".45" stop-color="#0d0824" stop-opacity="0"/></linearGradient></defs>
<rect x="-700" width="3000" height="900" fill="url(#tapiz)"/><g class="izq">${ventana(95)}</g><g class="der">${ventana(1318)}</g>${retrato(560, 270, 0, 8)}${retrato(800, 250, 1, 92)}${retrato(1040, 270, 2, 8)}
<rect x="-700" width="3000" height="900" fill="url(#sombra)"/><path d="M-700 690h3000v90H-700z" fill="#4a2c22"/><path d="M-700 684h3000v14H-700zM-700 768h3000v16H-700z" fill="#75492f"/><path d="${Array.from({ length: 20 }, (_, i) => `M${i * 150 - 770} 712h110v42H${i * 150 - 770}z`).join('')}" fill="#3a2119"/>
<path d="M-700 784h3000v116H-700z" fill="#2a1626"/><path d="M280 900 420 800h760l140 100z" fill="#6b1838"/><path d="M322 900 442 812h716l122 88" fill="none" stroke="#d29a4c" stroke-width="7"/>
<g class="izq candelabro">${candelabro(395)}</g><g class="der candelabro">${candelabro(1205)}</g>
<g transform="translate(-480 0) scale(1.6 1)"><g class="niebla"><path d="M-300 900v-50q120-44 240-10t240-16 240 14 260-16 240 18 260-18 240 16 260-14 240 10v66z" fill="#9b8ad6" opacity=".2"/></g><g class="niebla b"><path d="M-300 900v-28q140-40 260-8t260-14 240 12 240-14 260 16 240-16 260 14 220-10 260 14v34z" fill="#c4b6f2" opacity=".18"/></g></g></svg><i class="luz"></i></div>`;

// ---------- Obra Maestra: el museo ----------
const columna = x => `<g transform="translate(${x} 0)"><path d="M-44 96h88v640h-88z" fill="#e4d3b0"/><path d="M-44 96h22v640h-22zM8 96h12v640H8z" fill="#c9b48b"/><path d="M-62 60h124v26l-14 20h-96l-14-20zM-60 716h120v26l12 26H-72l12-26z" fill="#f0e2c3" stroke="#22172b" stroke-width="6" stroke-linejoin="round"/><path d="M-44 106v610M44 106v610" stroke="#22172b" stroke-width="6"/></g>`;
// Un busto de cera que ya se empezó a derretir.
const busto = (x, r) => `<g transform="translate(${x} 0)"><path d="M-66 896V664h132v232z" fill="#c9b48b" stroke="#22172b" stroke-width="6"/><path d="M-80 640H80v28H-80z" fill="#f0e2c3" stroke="#22172b" stroke-width="6" stroke-linejoin="round"/><path d="M-34 708h68v26h-68z" fill="#ffcb3d" stroke="#22172b" stroke-width="5"/>
<path d="M-62 640Q-66 592-22 578L-24 552Q-52 540-48 500-50 452 0 450 50 452 48 500 52 540 24 552L22 578Q66 592 62 640 50 652 46 638 34 660 22 640 2 656-8 640-26 662-36 640-52 654-62 640z" fill="#fff3dc" stroke="#22172b" stroke-width="6" stroke-linejoin="round"/><path d="M34 500q2 34-22 48l2 34q34 8 40 48" fill="none" stroke="#dcc29a" stroke-width="10" stroke-linecap="round"/>
<path d="M-28 500q9-9 20 0M8 500q9-9 20 0" fill="none" stroke="#22172b" stroke-width="6" stroke-linecap="round"/><path d="M0 502l-6 20h10M-12 536q12-6 24 0" fill="none" stroke="#22172b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M0 450v-12" stroke="#22172b" stroke-width="6"/>${flama(0, 440, .8, r)}</g>`;
const poste = x => `<g transform="translate(${x} 900)"><path d="M-7 0v-118H7V0z" fill="#ffcb3d" stroke="#22172b" stroke-width="5"/><circle cy="-126" r="14" fill="#ffcb3d" stroke="#22172b" stroke-width="5"/></g>`;
const museo = `<div class="pinacoteca"><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><defs><pattern id="muro" patternTransform="scale(.7)" width="120" height="160" patternUnits="userSpaceOnUse"><rect width="120" height="160" fill="#1c4a4c"/><path d="M60 14q24 30 0 62-24-32 0-62zM0 94q24 30 0 62-24-32 0-62zM120 94q24 30 0 62-24-32 0-62z" fill="#215457"/></pattern><linearGradient id="lampara" x2="0" y2="1"><stop offset="0" stop-color="#ffe9b0" stop-opacity=".3"/><stop offset="1" stop-color="#ffe9b0" stop-opacity="0"/></linearGradient></defs>
<rect x="-700" width="3000" height="900" fill="url(#muro)"/><path class="foco" d="M620 0h360l330 740H290z" fill="url(#lampara)"/>
<path d="M-700 640h3000v110H-700z" fill="#16393c"/><path d="M-700 632h3000v14H-700zM-700 738h3000v18H-700z" fill="#d29a4c"/><path d="${Array.from({ length: 16 }, (_, i) => `M${i * 188 - 700} 664h150v56H${i * 188 - 700}z`).join('')}" fill="none" stroke="#24595b" stroke-width="7"/>
<path d="M-700 756h3000v144H-700z" fill="#6f4128"/><path d="${Array.from({ length: 32 }, (_, i) => `M${i * 100 - 700} 756l${(i * 100 - 1500) * .32} 144`).join('')}M-700 800h3000M-700 850h3000" stroke="#58311d" stroke-width="5"/><ellipse cx="800" cy="826" rx="560" ry="44" fill="#ffe0a0" opacity=".16"/>
<g class="izq">${columna(70)}${busto(208, 0)}</g><g class="der">${columna(1530)}${busto(1392, 1.4)}</g>
<path d="M-660 786${Array.from({ length: 13 }, () => 'q110 84 220 0').join('')}" fill="none" stroke="#22172b" stroke-width="22"/><path d="M-660 786${Array.from({ length: 13 }, () => 'q110 84 220 0').join('')}" fill="none" stroke="#b5313d" stroke-width="13"/>${Array.from({ length: 13 }, (_, i) => poste(i * 220 - 660)).join('')}</svg></div>`;

const ESCENAS = ['', 'chispa', 'noche', 'museo'];
export const escena = () => ESCENAS.find(e => e && document.body.classList.contains(e)) ?? '';
export function ponEscena(e) {
  ESCENAS.slice(1).forEach(x => document.body.classList.toggle(x, x === e));
}
export function montaEscenario() {
  const d = document.createElement('div');
  d.id = 'escenario'; d.setAttribute('aria-hidden', 'true');
  d.innerHTML = ciudad + club + mansion + museo + '<i class="velo"></i>' + cera;
  document.body.prepend(d);
  // En ventanas muy anchas el cuarto se hace más ancho, en vez de acercarse y cortarse por arriba.
  const encuadra = () => {
    const w = Math.min(2500, Math.max(1200, 900 * innerWidth / innerHeight));
    d.querySelectorAll(':scope>div>svg').forEach(v => v.setAttribute('viewBox', `${800 - w / 2} 0 ${w} 900`));
    d.classList.toggle('angosto', w < 1450);
    d.style.setProperty('--dx', `${(w - 1600) / 2}px`);
  };
  encuadra(); addEventListener('resize', encuadra);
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
