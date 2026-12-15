// Bit Clash — arène SVG et affichage des pionniers (voir DESIGN.md §5 et §6).
// Arène : repère 1200 × 560, cadrage xMidYMax slice.
// Pionniers : illustrations PNG à fond transparent (dossier sprites/, manifeste sprites/poses.js).
// Repère commun des combattants, hérité de Gramm'Clash : boîte 260 × 280, sol à y = 262, tourné vers la droite.
const BCART = (() => {
  const INK = '#0e0b1f';
  const st = (w = 4) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

  // Carte perforée (coup spécial d'Ada Lovelace)
  const HOLES = [[1, 0, 1, 1, 0], [0, 1, 0, 1, 1], [1, 1, 0, 0, 1]];
  function card(x, y, r, k = 0, s = 1) {
    let h = '';
    for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++)
      if (HOLES[(i + k) % 3][(j + k) % 5]) h += `<rect x="${-14 + j * 6.4}" y="${-7.5 + i * 6}" width="3.2" height="4.2" rx="1" fill="${INK}"/>`;
    return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-14 -13H20V13H-20V-7Z" fill="#f4eed8" ${st(3)}/><path d="M-14 9H16" stroke="#d9cfae" stroke-width="3"/>${h}</g>`;
  }

  // ---------------------------------------------------------------- ARÈNE
  // Intérieur d'ordinateur la nuit : carte mère bleu nuit, pistes dorées, processeur central,
  // deux registres lumineux (01000010 = B, 01000011 = C), halo d'horloge qui pulse derrière le chrono, connecteur doré au sol.
  function arena(o = {}) {
    const motion = o.motion !== false;
    let h = `<defs>
      <linearGradient id="bcSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d0c24"/><stop offset=".55" stop-color="#14295c"/><stop offset="1" stop-color="#0b1636"/></linearGradient>
      <pattern id="bcVia" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="14" cy="14" r="1.6" fill="#2a4a8f"/></pattern>
      <radialGradient id="bcDie"><stop offset="0" stop-color="#f2c14e" stop-opacity=".85"/><stop offset=".6" stop-color="#b07d14" stop-opacity=".35"/><stop offset="1" stop-color="#241f52" stop-opacity="0"/></radialGradient>
      <radialGradient id="bcHalo"><stop offset="0" stop-color="#f2c14e" stop-opacity=".7"/><stop offset="1" stop-color="#f2c14e" stop-opacity="0"/></radialGradient>
      <radialGradient id="bcLed"><stop offset="0" stop-color="#fff6c8"/><stop offset=".45" stop-color="#f2c14e"/><stop offset="1" stop-color="#b07d14"/></radialGradient>
      <linearGradient id="bcBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2c14e" stop-opacity=".26"/><stop offset="1" stop-color="#f2c14e" stop-opacity="0"/></linearGradient>
    </defs>
    <rect width="1200" height="560" fill="url(#bcSky)"/><rect width="1200" height="470" fill="url(#bcVia)" opacity=".7"/>`;
    // pistes dorées : du bord vers le processeur
    const T = ['M0 150H200L260 210H400L452 262', 'M0 360H120L162 318H452', 'M0 440H260L298 402H452', 'M1200 150H1000L940 210H800L748 262', 'M1200 360H1080L1038 318H748', 'M1200 440H940L902 402H748',
      'M470 0V120L532 182V230', 'M730 0V120L672 182V230', 'M560 440V470', 'M644 440V470', 'M300 40H400L440 80V130H330', 'M900 40H800L760 80V130H870'];
    h += `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${T.map(d => `<path d="${d}" stroke="#0b1636" stroke-width="10"/><path d="${d}" stroke="#b07d14" stroke-width="5"/><path d="${d}" stroke="#f2c14e" stroke-width="1.6" opacity=".55"/>`).join('')}</g>`;
    for (const [x, y] of [[200, 150], [260, 210], [120, 360], [162, 318], [260, 440], [298, 402], [1000, 150], [940, 210], [1080, 360], [1038, 318], [940, 440], [902, 402], [400, 40], [800, 40], [330, 130], [870, 130]])
      h += `<circle cx="${x}" cy="${y}" r="7" fill="#0b1636" stroke="#b07d14" stroke-width="4"/>`;
    if (motion) for (const [d, dur] of [[T[0], 5], [T[4], 6], [T[6], 4], [T[11], 7]])
      h += `<circle r="5" fill="#fff6c8"><animateMotion dur="${dur}s" repeatCount="indefinite" path="${d}"/></circle>`;
    // projecteurs (mêmes que Gramm'Clash, pour l'identité de famille)
    h += '<path d="M0 0L120 0L700 470L360 470Z" fill="url(#bcBeam)"/><path d="M1200 0L1080 0L500 470L840 470Z" fill="url(#bcBeam)"/>';
    // processeur central, entre les combattants
    h += '<g stroke="#0e0b1f" stroke-width="4" stroke-linejoin="round">';
    for (let i = 0; i < 8; i++) { const x = 498 + i * 28; h += `<rect x="${x}" y="230" width="12" height="22" rx="2" fill="#f2c14e"/><rect x="${x}" y="418" width="12" height="22" rx="2" fill="#f2c14e"/>`; }
    for (let i = 0; i < 6; i++) { const y = 256 + i * 28; h += `<rect x="452" y="${y}" width="22" height="12" rx="2" fill="#f2c14e"/><rect x="726" y="${y}" width="22" height="12" rx="2" fill="#f2c14e"/>`; }
    h += '<rect x="470" y="246" width="260" height="176" rx="14" fill="#1b2350"/><rect x="536" y="282" width="128" height="104" rx="8" fill="#0d0c24"/></g>';
    h += '<rect x="536" y="282" width="128" height="104" rx="8" fill="url(#bcDie)" opacity=".8"/><circle cx="490" cy="266" r="6" fill="#f2c14e"/>';
    h += '<path d="M552 300h96M552 318h96M552 336h96M552 354h96M552 372h96" stroke="#f2c14e" stroke-width="1.5" opacity=".35"/>';
    // registres lumineux (barrettes verticales)
    const reg = (x, bits, lab, ri) => {
      let r = `<g stroke="#0e0b1f" stroke-width="4" stroke-linejoin="round"><rect x="${x}" y="58" width="96" height="404" rx="10" fill="#1b2350"/>`;
      for (let i = 0; i < 4; i++) r += `<rect x="${x + 14}" y="${96 + i * 90}" width="68" height="40" rx="4" fill="#0d0c24"/>`;
      r += `</g><text x="${x + 48}" y="450" text-anchor="middle" font-family="'Atkinson Hyperlegible',sans-serif" font-weight="700" font-size="17" fill="#8f8ab4">${lab}</text>`;
      [...bits].forEach((b, i) => {
        const y = 108 + i * 44, on = b === '1';
        r += `<circle class="bchalo" data-r="${ri}" data-i="${i}" cx="${x + 48}" cy="${y}" r="20" fill="url(#bcHalo)" opacity="${on ? 1 : 0}"/>`;
        r += `<circle class="bcled" data-r="${ri}" data-i="${i}" cx="${x + 48}" cy="${y}" r="11" fill="${on ? 'url(#bcLed)' : '#2b3566'}" stroke="#0e0b1f" stroke-width="3.5"/>`;
      });
      return r;
    };
    h += reg(150, '01000010', 'R0', 0) + reg(954, '01000011', 'R1', 1);
    // quartz d'horloge + signal carré
    h += '<path d="M300 18H360V6H420V18H480V6H540V18" fill="none" stroke="#b07d14" stroke-width="4" stroke-linejoin="round"/><path d="M660 18H720V6H780V18H840V6H900V18" fill="none" stroke="#b07d14" stroke-width="4" stroke-linejoin="round"/>';
    h += `<circle class="bc-pulse" cx="600" cy="62" r="78" fill="url(#bcHalo)"/>`;
    // sol : la carte vue en perspective, bord avant en connecteur doré
    h += '<path d="M0 470H1200V560H0Z" fill="#0b1636"/>';
    for (let i = 0; i < 14; i++) { const x = i * 100 - 100; h += `<path d="M${600 + (x - 600) * .6} 470L${x} 560" stroke="#14295c" stroke-width="3"/>`; }
    h += '<path d="M0 470H1200" stroke="#b07d14" stroke-width="5"/>';
    for (let i = 0; i < 34; i++) h += `<rect x="${i * 36 - 6}" y="526" width="24" height="40" rx="4" fill="#f2c14e" stroke="#b07d14" stroke-width="3"/>`;
    return h;
  }

  // Allume un registre de l'arène (ri = 0 ou 1) avec une chaîne de 8 bits, MSB en haut.
  function setReg(root, ri, bits) {
    root.querySelectorAll(`.bcled[data-r="${ri}"]`).forEach(c => { const on = bits[+c.dataset.i] === '1'; c.setAttribute('fill', on ? 'url(#bcLed)' : '#2b3566'); });
    root.querySelectorAll(`.bchalo[data-r="${ri}"]`).forEach(c => c.setAttribute('opacity', bits[+c.dataset.i] === '1' ? 1 : 0));
  }

  // Un pionnier dans une pose : image placée par son point d'ancrage (centre du corps, pieds)
  // dans la boîte 260 × 280. U = pixels du fichier par unité (corps au repos = 236 unités).
  const POSE = { idle: 'repos', attack: 'attaque', hit: 'touche', ko: 'ko' };
  const U = 480 / 236;
  function pioneer(id, pose = 'idle', base = 'sprites/') {
    const P = (window.BCPOSES || {})[id], p = P && P[POSE[pose] || 'repos'];
    if (!p) return '';
    const pc = v => (Math.round(v * 1000) / 1000) + '%';
    const left = (130 - p.ax / U) / 260 * 100, top = (262 - p.ay / U) / 280 * 100, width = (p.w / U) / 260 * 100;
    // au repos, le visage animé (rig OpenBone, voir visages.js) se pose exactement sur le portrait
    const face = (POSE[pose] || 'repos') === 'repos' && window.BCFACE ? BCFACE.canvasInBox(id, left, top, width) : '';
    return `<div class="pimg"><img src="${base}${p.f}?v=en-pied" alt="" draggable="false" style="position:absolute;left:${pc(left)};top:${pc(top)};width:${pc(width)};height:auto">${face}</div>`;
  }
  function preload(id, base = 'sprites/') {
    const P = (window.BCPOSES || {})[id];
    if (P) for (const k in P) { const i = new Image(); i.src = base + P[k].f + '?v=en-pied'; }
  }

  return { arena, setReg, card, pioneer, preload, INK };
})();
if (typeof module !== 'undefined') module.exports = BCART;
