// Bit Clash — illustrations SVG originales, style bande dessinée (voir DESIGN.md §5 et §6).
// Même repère que Gramm'Clash : viewBox 0 0 260 280, sol à y = 262, personnage tourné vers la droite.
// Poses : idle | attack | hit | ko. Le texte porte la classe "tx" : il est re-retourné quand le sprite est en miroir.
const BCART = (() => {
  const INK = '#0e0b1f';
  const st = (w = 4) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const ST = st(4);
  const wrap = inner => `<svg viewBox="0 0 260 280" overflow="visible" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
  const pipe = (d, col, w = 14) => `<path d="${d}" stroke="${INK}" stroke-width="${w + 8}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const f1 = n => n.toFixed(1);

  function gear(cx, cy, r, n, fill, sw = 3) {
    let d = '';
    for (let i = 0; i < n * 2; i++) {
      const a = i * Math.PI / n, R = i % 2 ? r : r * 1.25, h = Math.PI / n * .38;
      d += (i ? 'L' : 'M') + f1(cx + Math.cos(a - h) * R) + ' ' + f1(cy + Math.sin(a - h) * R) + 'L' + f1(cx + Math.cos(a + h) * R) + ' ' + f1(cy + Math.sin(a + h) * R);
    }
    return `<path d="${d}Z" fill="${fill}" ${st(sw)}/><circle cx="${cx}" cy="${cy}" r="${f1(r * .38)}" fill="${INK}"/>`;
  }
  const HOLES = [[1, 0, 1, 1, 0], [0, 1, 0, 1, 1], [1, 1, 0, 0, 1]];
  function card(x, y, r, k = 0, s = 1) {
    let h = '';
    for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++)
      if (HOLES[(i + k) % 3][(j + k) % 5]) h += `<rect x="${-14 + j * 6.4}" y="${-7.5 + i * 6}" width="3.2" height="4.2" rx="1" fill="${INK}"/>`;
    return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-14 -13H20V13H-20V-7Z" fill="#f4eed8" ${st(3)}/><path d="M-14 9H16" stroke="#d9cfae" stroke-width="3"/>${h}</g>`;
  }
  function stars(cx, cy) {
    return `<g fill="#f2c14e" ${st(2)}>${[0, 1, 2].map(k => {
      const a = k * 2.1, x = cx + Math.cos(a) * 28, y = cy + Math.sin(a) * 9;
      return `<path d="M${f1(x)} ${f1(y - 7)}l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1z"/>`;
    }).join('')}</g>`;
  }
  const smoke = (x, y) => `<g fill="#8f8ab4" ${st(3)} opacity=".9"><circle cx="${x}" cy="${y}" r="9"/><circle cx="${x + 12}" cy="${y - 12}" r="12"/><circle cx="${x + 2}" cy="${y - 28}" r="8"/></g>`;
  const sparks = (x, y, c = '#f2c14e') => `<g fill="${c}" ${st(2.5)}><path d="M${x} ${y}l10 -14 2 9 12 -6 -8 13 9 3 -15 5z"/></g>`;

  // Visage sur plaque claire (Analytica) — même grammaire que Gramm'Clash
  function plateFace(kind, ex1, ey1, ex2, ey2, mx, my) {
    if (kind === 'ko') return `<path d="M${ex1 - 4} ${ey1 - 4}l8 8M${ex1 + 4} ${ey1 - 4}l-8 8M${ex2 - 4} ${ey2 - 4}l8 8M${ex2 + 4} ${ey2 - 4}l-8 8" ${st(3)} fill="none"/><path d="M${mx - 7} ${my + 2}q7 -6 14 0" ${st(3)} fill="none"/>`;
    if (kind === 'hit') return `<path d="M${ex1 - 5} ${ey1 - 4}l7 4l-7 4M${ex2 + 5} ${ey2 - 4}l-7 4l7 4" ${st(3)} fill="none"/><ellipse cx="${mx}" cy="${my + 1}" rx="5" ry="6" fill="#5a1a22" ${st(3)}/>`;
    const eye = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="4.6" ry="5.6" fill="#fff" ${st(2.5)}/><circle cx="${x + 1.6}" cy="${y + .6}" r="2.4" fill="${INK}"/>`;
    const brow = kind === 'attack' ? `<path d="M${ex1 - 6} ${ey1 - 10}l11 4M${ex2 + 6} ${ey2 - 10}l-11 4" ${st(3)} fill="none"/>` : '';
    const mouth = kind === 'attack' ? `<path d="M${mx - 8} ${my - 1}q8 8 16 0z" fill="#5a1a22" ${st(3)}/>` : `<path d="M${mx - 7} ${my}q7 5 14 -1" ${st(3)} fill="none"/>`;
    return eye(ex1, ey1) + eye(ex2, ey2) + brow + mouth;
  }

  // ---------------------------------------------------------------- ANALYTICA
  // La machine analytique (hommage à Ada Lovelace et Charles Babbage). Automate de laiton :
  // corps-colonne de roues chiffrées, hublot à engrenage, cape de cartes perforées, éventail de cartes.
  function analytica(pose = 'idle') {
    const C = { b: '#cf9030', bL: '#f3c35e', bD: '#7d5212', cu: '#f08a4b', cuD: '#a8532a', cr: '#f4eed8', gl: '#1b2350' };
    const A = pose === 'attack', H = pose === 'hit', K = pose === 'ko';
    const ex = K ? 'ko' : H ? 'hit' : A ? 'attack' : 'idle';
    const capeP = H ? [[84, 116, -40, 0], [64, 118, -64, 1], [46, 124, -90, 2], [30, 136, -112, 0]]
      : A ? [[80, 128, -6, 0], [60, 140, -12, 1], [42, 152, -18, 2], [24, 162, -24, 0]]
        : [[82, 128, -16, 0], [66, 150, -26, 1], [56, 176, -36, 2], [50, 204, -46, 0], [50, 232, -56, 1]];
    const cape = `<path d="M96 118${capeP.map(([x, y]) => `L${x} ${y}`).join('')}" ${st(3)} fill="none"/>` + capeP.map(([x, y, r, k]) => card(x, y, r, k)).join('');
    const backArm = pipe('M94 126 Q74 156 80 190', C.bD, 13) + gear(81, 196, 9, 6, C.cuD, 3);
    const legs = `
      <rect x="98" y="210" width="22" height="42" rx="8" fill="${C.bD}" ${ST}/>
      <rect x="138" y="210" width="22" height="42" rx="8" fill="${C.b}" ${ST}/>
      <circle cx="109" cy="228" r="6" fill="${C.bL}" ${st(3)}/><circle cx="149" cy="228" r="6" fill="${C.bL}" ${st(3)}/>
      <path d="M86 262 Q86 244 108 244 Q128 244 130 262Z" fill="${C.cuD}" ${ST}/>
      <path d="M130 262 Q130 244 152 244 Q174 244 176 262Z" fill="${C.cu}" ${ST}/>
      <circle cx="152" cy="254" r="2.6" fill="${INK}"/><circle cx="108" cy="254" r="2.6" fill="${INK}"/>`;
    const bands = [140, 168, 196].map(y => `<rect x="88" y="${y}" width="84" height="15" rx="3" fill="${C.bD}" ${st(3)}/>` +
      [0, 1, 2, 3, 4, 5].map(j => `<path d="M${97 + j * 13} ${y + 4}v7" stroke="${C.bL}" stroke-width="2.6" stroke-linecap="round"/>`).join('')).join('');
    const body = `
      <path d="M86 222 V132 Q86 110 110 110 H150 Q174 110 174 132 V222 Q130 234 86 222Z" fill="${C.b}" ${ST}/>
      ${bands}
      <path d="M88 222 V132 Q88 114 104 111 Q96 168 102 228 Q92 226 88 222Z" fill="${C.bD}" opacity=".5"/>
      <path d="M166 124 Q171 162 166 212" stroke="${C.bL}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="130" cy="166" r="21" fill="${C.gl}" ${ST}/>
      ${gear(130, 166, 11, 8, C.bL, 2.5)}
      <path d="M117 155 q7 -6 15 -6" stroke="#fff" stroke-width="3" opacity=".55" fill="none" stroke-linecap="round"/>
      <g fill="${C.bL}" ${st(2)}><circle cx="96" cy="120" r="3.4"/><circle cx="164" cy="120" r="3.4"/><circle cx="96" cy="214" r="3.4"/><circle cx="164" cy="214" r="3.4"/></g>`;
    const steam = A || H ? '' : `<g fill="#f4eed8" opacity=".75" ${st(2.5)}><circle cx="122" cy="15" r="6"/><circle cx="111" cy="4" r="8"/></g>`;
    const head = `
      <path d="M100 76 H86 V62" ${st(5)} fill="none"/><circle cx="86" cy="59" r="5.5" fill="${C.cu}" ${st(3)}/>
      <rect x="120" y="26" width="14" height="18" rx="3" fill="${C.bD}" ${ST}/><rect x="115" y="21" width="24" height="8" rx="3" fill="${C.b}" ${st(3)}/>
      ${steam}
      <rect x="114" y="98" width="32" height="16" rx="5" fill="${C.bD}" ${ST}/>
      <path d="M100 100 V70 Q100 42 130 42 Q160 42 160 70 V100 Q130 108 100 100Z" fill="${C.b}" ${ST}/>
      <path d="M102 100 V70 Q102 47 121 44 Q108 66 110 104 Q105 103 102 100Z" fill="${C.bD}" opacity=".5"/>
      <path d="M151 54 Q156 64 156 82" stroke="${C.bL}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <rect x="109" y="57" width="45" height="37" rx="10" fill="${C.cr}" ${st(3)}/>
      ${plateFace(ex, 123, 73, 141, 71, 133, 86)}
      ${K ? '' : `<circle cx="141" cy="71" r="10" fill="none" stroke="${C.bD}" stroke-width="3"/><path d="M151 72 Q160 84 154 96" stroke="${C.bD}" stroke-width="2" fill="none"/>`}
      <circle cx="104" cy="84" r="3.6" fill="${C.cu}" ${st(2)}/>`;
    let front, extra = '';
    if (A) {
      front = pipe('M164 126 Q192 112 212 100', C.b, 14) + `<circle cx="215" cy="98" r="11" fill="${C.cu}" ${ST}/>`;
      extra = `<g stroke="#f2c14e" stroke-width="5" stroke-linecap="round" opacity=".95"><path d="M196 74h-26M204 88h-34M198 120h-22"/></g>
        ${card(236, 90, -8, 0)}${card(258, 70, -22, 1, .86)}${card(262, 112, 14, 2, .8)}
        <path d="M282 60 l8 -6 M288 96 h10 M284 126 l8 6" stroke="#f08a4b" stroke-width="4" stroke-linecap="round"/>`;
    } else if (H) {
      front = pipe('M164 126 Q184 104 192 82', C.b, 14) + `<circle cx="194" cy="78" r="11" fill="${C.cu}" ${ST}/>`;
      extra = `${card(212, 52, 38, 1, .8)}${card(182, 36, -30, 2, .72)}${sparks(60, 92)}
        <g fill="#bfe3ff" ${st(2)}><path d="M168 46 q-6 10 0 14 q6 -4 0 -14z"/><path d="M180 60 q-5 8 0 11 q5 -3 0 -11z"/></g>`;
    } else {
      front = pipe('M166 128 Q186 154 184 182', C.b, 14) +
        `${card(198, 196, -36, 0, .9)}${card(204, 200, -12, 1, .9)}${card(206, 206, 12, 2, .9)}<circle cx="186" cy="190" r="11" fill="${C.cu}" ${ST}/>`;
    }
    const fig = `${cape}${backArm}${legs}${body}${head}${front}`;
    if (K) return wrap(`<ellipse cx="132" cy="262" rx="112" ry="10" fill="rgba(0,0,0,.4)"/>
      ${card(40, 250, 70, 0, .85)}${card(232, 252, -76, 1, .85)}
      <g transform="translate(278 88) rotate(90)">${backArm}${legs}${body}${head}${pipe('M166 128 Q176 156 172 180', C.b, 14)}<circle cx="172" cy="186" r="11" fill="${C.cu}" ${ST}/></g>
      ${smoke(206, 196)}${stars(214, 160)}${card(196, 226, 18, 2, .85)}`);
    const tf = H ? 'translate(-12 4) rotate(-10 128 262)' : A ? 'translate(8 0) rotate(6 128 262)' : '';
    return wrap(`<ellipse cx="128" cy="262" rx="72" ry="9" fill="rgba(0,0,0,.4)"/><g transform="${tf}">${fig}</g>${extra}`);
  }

  // ---------------------------------------------------------------- RUBAN
  // La machine de Turing (hommage à Alan Turing). Robot d'acier : la tête de lecture est sa poitrine,
  // un ruban perforé (trous = bits) traverse la fenêtre, deux bobines aux épaules, visière bleue.
  function ruban(pose = 'idle') {
    const C = { s: '#6c7bb5', sD: '#47528a', sL: '#a9b7ea', dk: '#1b1f45', tp: '#f4eed8', gl: '#4fb6ff', au: '#f2c14e' };
    const A = pose === 'attack', H = pose === 'hit', K = pose === 'ko';
    const tape = (d, w = 15) => `<path d="${d}" stroke="${INK}" stroke-width="${w + 7}" fill="none" stroke-linejoin="round"/><path d="${d}" stroke="${C.tp}" stroke-width="${w}" fill="none" stroke-linejoin="round"/><path d="${d}" stroke="${INK}" stroke-width="4.6" fill="none" stroke-linecap="round" stroke-dasharray="0.1 9 0.1 18 0.1 9 0.1 9 0.1 18"/>`;
    const reel = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${C.sD}" ${ST}/><circle cx="${cx}" cy="${cy}" r="${f1(r * .74)}" fill="${C.tp}" ${st(3)}/>
      ${[0, 1, 2].map(k => { const a = k * Math.PI / 3; return `<path d="M${f1(cx + Math.cos(a) * r * .7)} ${f1(cy + Math.sin(a) * r * .7)}L${f1(cx - Math.cos(a) * r * .7)} ${f1(cy - Math.sin(a) * r * .7)}" stroke="${C.sD}" stroke-width="4"/>`; }).join('')}
      <circle cx="${cx}" cy="${cy}" r="${f1(r * .3)}" fill="${C.au}" ${st(3)}/>`;
    const eyes = K ? `<path d="M120 69l8 8M128 69l-8 8M136 69l8 8M144 69l-8 8" stroke="${C.gl}" stroke-width="3.6" stroke-linecap="round"/>`
      : H ? `<path d="M119 68l8 5-8 5M145 68l-8 5 8 5" stroke="${C.gl}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`
        : A ? `<path d="M117 68 L129 73 L129 79 L117 77Z M147 68 L135 73 L135 79 L147 77Z" fill="${C.gl}"/>`
          : `<rect x="118" y="67" width="10" height="12" rx="3" fill="${C.gl}"/><rect x="136" y="67" width="10" height="12" rx="3" fill="${C.gl}"/><path d="M120 70h3M138 70h3" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`;
    const mouth = A ? `<rect x="122" y="89" width="20" height="9" rx="3" fill="${C.dk}" ${st(2.5)}/><path d="M126 93h12" stroke="${C.gl}" stroke-width="3" stroke-linecap="round"/>`
      : H || K ? `<path d="M123 95 q9 -6 18 0" ${st(3)} fill="none"/>`
        : `<path d="M124 93h16M124 97h16" stroke="${C.sD}" stroke-width="2.6" stroke-linecap="round"/>`;
    const trail = H ? tape('M90 124 Q60 110 50 136 Q42 160 64 168 Q86 174 74 196') : A ? tape('M90 124 Q58 132 44 160 Q32 186 12 196') : tape('M90 124 Q58 146 58 192 Q58 236 30 252');
    const backArm = pipe(H ? 'M96 132 Q72 120 64 98' : 'M96 132 Q78 162 84 194', C.sD, 13) + `<circle cx="${H ? 62 : 84}" cy="${H ? 92 : 200}" r="10" fill="${C.sD}" ${ST}/>`;
    const legs = `
      <rect x="100" y="208" width="22" height="42" rx="7" fill="${C.sD}" ${ST}/>
      <rect x="138" y="208" width="22" height="42" rx="7" fill="${C.s}" ${ST}/>
      <path d="M100 226h22M138 226h22" stroke="${C.sL}" stroke-width="3"/>
      <path d="M88 262 V250 Q88 242 98 242 H122 Q132 244 132 262Z" fill="${C.dk}" ${ST}/>
      <path d="M130 262 V250 Q130 242 140 242 H164 Q176 244 176 262Z" fill="${C.dk}" ${ST}/>
      <path d="M158 248 h10" stroke="${C.au}" stroke-width="3" stroke-linecap="round"/>`;
    const body = `
      <path d="M88 212 V128 Q88 110 106 110 H154 Q172 110 172 128 V212 Q130 224 88 212Z" fill="${C.s}" ${ST}/>
      <path d="M90 212 V128 Q90 114 102 111 Q96 168 102 218 Q94 216 90 212Z" fill="${C.sD}" opacity=".6"/>
      <path d="M164 122 Q169 160 164 206" stroke="${C.sL}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <rect x="103" y="126" width="56" height="42" rx="8" fill="${C.dk}" ${ST}/>
      ${tape('M84 150 H178', 14)}
      <rect x="124" y="140" width="15" height="20" rx="3" fill="none" stroke="${C.gl}" stroke-width="3"/>
      <path d="M123 128 h17 l-8.5 11z" fill="${C.gl}" ${st(2.5)}/>
      <rect x="112" y="176" width="38" height="20" rx="5" fill="${C.dk}" ${st(3)}/>
      <text class="tx" x="131" y="191" text-anchor="middle" font-family="'Atkinson Hyperlegible',sans-serif" font-weight="700" font-size="14" fill="${C.gl}">q1</text>
      <g fill="${C.sL}" ${st(2)}><circle cx="97" cy="200" r="3.2"/><circle cx="163" cy="200" r="3.2"/></g>`;
    const head = `
      <path d="M132 48 V32" ${st(4)}/><circle cx="132" cy="28" r="6" fill="${C.au}" ${st(3)}/>
      <rect x="118" y="98" width="28" height="16" rx="5" fill="${C.sD}" ${ST}/>
      <path d="M104 100 V64 Q104 48 120 48 H144 Q160 48 160 64 V100 Q132 106 104 100Z" fill="${C.s}" ${ST}/>
      <path d="M106 100 V64 Q106 51 117 49 Q110 72 112 104 Q108 103 106 100Z" fill="${C.sD}" opacity=".6"/>
      <path d="M153 58 Q157 70 156 88" stroke="${C.sL}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <rect x="110" y="61" width="44" height="24" rx="10" fill="${C.dk}" ${st(3)}/>
      ${eyes}${mouth}
      <circle cx="104" cy="80" r="5" fill="${C.sL}" ${st(3)}/><circle cx="160" cy="80" r="5" fill="${C.sL}" ${st(3)}/>`;
    let front, extra = '';
    if (A) {
      front = tape('M172 150 Q200 128 214 104 Q232 74 254 92 Q272 108 292 84') + pipe('M166 126 Q194 116 212 104', C.s, 14) + `<circle cx="214" cy="102" r="11" fill="${C.sD}" ${ST}/>`;
      extra = `<g stroke="${C.gl}" stroke-width="5" stroke-linecap="round" opacity=".95"><path d="M236 60l14 -10M270 64l12 -12M300 104h14"/></g>${sparks(296, 70, C.gl)}`;
    } else if (H) {
      front = tape('M172 150 Q206 152 200 124 Q194 98 216 88 Q240 82 232 112') + pipe('M166 126 Q186 104 194 82', C.s, 14) + `<circle cx="196" cy="78" r="11" fill="${C.sD}" ${ST}/>`;
      extra = `${sparks(206, 40)}<g fill="${C.sL}" ${st(2)}><circle cx="226" cy="58" r="4"/><rect x="214" y="30" width="7" height="7" rx="1" transform="rotate(20 217 33)"/></g>
        <g fill="#bfe3ff" ${st(2)}><path d="M172 44 q-6 10 0 14 q6 -4 0 -14z"/></g>`;
    } else {
      front = tape('M172 150 Q196 160 192 186 Q190 214 214 228') + pipe('M168 128 Q188 152 186 182', C.s, 14) + `<circle cx="188" cy="188" r="11" fill="${C.sD}" ${ST}/>`;
    }
    const fig = `${trail}${reel(92, 122, 24)}${backArm}${legs}${body}${head}${reel(166, 120, 19)}${front}`;
    if (K) return wrap(`<ellipse cx="132" cy="262" rx="112" ry="10" fill="rgba(0,0,0,.4)"/>
      ${tape('M10 258 Q40 240 70 256 Q100 268 120 254', 13)}
      <g transform="translate(278 86) rotate(90)">${reel(92, 122, 24)}${legs}${body}${head}${reel(166, 120, 19)}${pipe('M168 128 Q176 156 172 180', C.s, 14)}<circle cx="172" cy="186" r="11" fill="${C.sD}" ${ST}/></g>
      ${smoke(206, 194)}${stars(212, 158)}`);
    const tf = H ? 'translate(-12 4) rotate(-10 130 262)' : A ? 'translate(8 0) rotate(6 130 262)' : '';
    return wrap(`<ellipse cx="130" cy="262" rx="72" ry="9" fill="rgba(0,0,0,.4)"/><g transform="${tf}">${fig}</g>${extra}`);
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
  return { analytica, ruban, arena, setReg, card, INK };
})();
if (typeof module !== 'undefined') module.exports = BCART;
