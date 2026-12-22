// Bit Clash, essai 3D : règles du combat, commandes, ordinateur, mise en scène.
{
  const $ = i => document.getElementById(i), S = Stage, SND = Sound.S, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a), rint = (a, b) => Math.floor(rnd(a, b + 1)), pick = a => a[rint(0, a.length - 1)];
  const DMG = { 1: 3, 2: 4, 4: 6, 8: 8, 16: 8, 32: 9, 64: 10, 128: 11 };
  const KEYS = [{ 4: ['KeyA', 'KeyS', 'KeyD', 'KeyF'], 8: ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyA', 'KeyS', 'KeyD', 'KeyF'], go: ['Space'], m4: 'Digit1', m8: 'Digit2', pw: 'Digit3', pr: ['KeyA', 'KeyS', 'KeyD'] },
    { 4: ['KeyH', 'KeyJ', 'KeyK', 'KeyL'], 8: ['KeyU', 'KeyI', 'KeyO', 'KeyP', 'KeyH', 'KeyJ', 'KeyK', 'KeyL'], go: ['Enter', 'NumpadEnter'], m4: 'Digit8', m8: 'Digit9', pw: 'Digit0', pr: ['KeyH', 'KeyJ', 'KeyK'] }];
  const lab = c => ({ Space: 'Espace', Enter: 'Entrée' }[c] || c.replace(/Key|Digit/, ''));
  // les six pionniers : nom, pouvoir, répliques inventées « dans l'esprit de »
  // Margaret Hamilton est vivante : ses bulles sont des annonces neutres du jeu, sans guillemets
  const CH = {
    ada: { nm: 'Ada Lovelace', sh: 'Ada', pw: ['Pluie de cartes', 'Ses cartes perforées s’abattent, impossible à parer'], say: { intro: 'Mes cartes sont perforées, mon programme est prêt. À toi de convertir.', score: ['Mes cartes perforées sont plus ordonnées que ta conversion.', 'La machine analytique aurait fait mieux, en 1843.'], hit: ['Conversion parfaite. La poésie des nombres, enfin.', 'Je déteste admettre que c’était élégant.', 'Mon programme n’avait pas prévu ça.'], ko: 'Rideau de cartes. Mais je reviens, note G à l’appui.' } },
    turing: { nm: 'Alan Turing', sh: 'Turing', pw: ['Ruban infini', 'Son ruban ligote l’adversaire pendant 4 secondes'], say: { intro: 'Mon ruban défile. Lis-le, si tu peux.', score: ['Le ruban dit non. Le ruban a raison.', 'Ta réponse est indécidable. Surtout fausse.'], hit: ['Tu as lu le ruban sans faute. Impressionnant, pour un humain.', 'Test réussi. Je te prends pour une machine.'], ko: 'Arrêt du ruban. Mais un programme peut toujours redémarrer.' } },
    hopper: { nm: 'Grace Hopper', sh: 'Hopper', pw: ['Débogage', 'Elle répare 25 points de vie'], say: { intro: 'On compile, on débogue, on avance. Au travail.', score: ['Même moi, je ne compile pas ça.', 'Un bug dans ta parade. Je le scotche dans le journal.'], hit: ['Compilation réussie, du premier coup. Respect.', 'Tu as trouvé le bug avant moi. Je note.'], ko: 'Le papillon gagne cette manche. Je reviens avec un compilateur plus gros.' } },
    shannon: { nm: 'Claude Shannon', sh: 'Shannon', pw: ['Court-circuit', 'L’éclair frappe et vide la moitié de la jauge adverse'], say: { intro: 'Signal ou bruit ? Nous allons le mesurer.', score: ['Ton signal est du bruit. Beaucoup de bruit.', 'Entropie maximale. Information minimale.'], hit: ['Signal propre, sans perte. Shannon approuve.', 'Tu viens de réduire mon incertitude à zéro.'], ko: 'Canal fermé. La théorie reste, elle.' } },
    hamilton: { nm: 'Margaret Hamilton', sh: 'Hamilton', live: 1, pw: ['Reprise automatique', 'Le prochain coup adverse sera bloqué'], say: { intro: 'Systèmes prêts. On convertit, calmement.', score: ['Alarme. On respire, on recalcule, on atterrit.', 'Priorité aux calculs justes, comme toujours.'], hit: ['Conversion impeccable.', 'Aucune alarme. Atterrissage en douceur.'], ko: 'Mission accomplie pour toi. Le logiciel, lui, continue.' } },
    vonneumann: { nm: 'John von Neumann', sh: 'von Neumann', pw: ['Mémoire partagée', 'Son prochain coup fera moitié plus de dégâts'], say: { intro: 'Programme et données dans la même mémoire. Suis le registre.', score: ['Je stocke ton erreur en mémoire. Elle y restera.', 'Mon architecture est simple. Ton calcul, moins.'], hit: ['Exécution parfaite, cycle après cycle.', 'Tu penses comme une machine. C’est un compliment.'], ko: 'Mémoire effacée. Mais l’architecture, elle, est partout.' } } };
  const IDS = Object.keys(CH);
  const LV = [{ t: [17, 24], err: .18, par: .25, pt: [1.6, 2.6] }, { t: [11, 16], err: .1, par: .45, pt: [1.2, 2.2] }, { t: [6.5, 10], err: .05, par: .7, pt: [.9, 1.7] }];
  const cfg = { lv: 0, mute: false, c: ['ada', 'turing'] };
  try { Object.assign(cfg, JSON.parse(localStorage.getItem('bitclash3d') || '{}')); } catch (e) {}
  if (!Array.isArray(cfg.c) || cfg.c.length !== 2 || cfg.c.some(x => !CH[x]) || cfg.c[0] === cfg.c[1]) cfg.c = ['ada', 'turing'];
  const C = i => CH[cfg.c[i]];
  const save = () => { try { localStorage.setItem('bitclash3d', JSON.stringify({ ...cfg, c: cfg.keep || cfg.c, keep: undefined })); } catch (e) {} };
  let G = null, clock = 0, q = [], freeze = 0;
  const later = (t, fn) => q.push({ t: clock + t, fn });
  const bin = (v, n) => v.toString(2).padStart(n, '0'), show = (v, n) => n === 8 ? bin(v, 8).replace(/(.{4})/, '$1 ') : bin(v, n);
  const pop = v => bin(v, 8).split('1').length - 1, weights = v => [128, 64, 32, 16, 8, 4, 2, 1].filter(w => v & w);
  const human = i => G.net ? i === G.net.me : i === 0 || !G.solo, KY = i => KEYS[G.net ? 0 : i];

  // ------------------------------------------------------------ affichage
  function banner(t, sub = '', sec = 1.1, low = false) { const b = $('ban'); b.hidden = false; b.className = low ? 'lo' : ''; b.textContent = t; if (sub) { const s = document.createElement('small'); s.textContent = sub; b.append(s); } void b.offsetWidth; b.classList.add('in'); const id = banner.id = {}; later(sec, () => { if (banner.id === id) b.hidden = true; }); }
  function popup(txt, i, color, dy = 0, dx = null) { const F = S.fighters[i], p = S.project(F.x, 2.6 + dy), d = document.createElement('div'); d.className = 'dmg'; d.textContent = txt; d.style.cssText = `left:${clamp(p.x + (dx == null ? rnd(-90, 90) : dx), 50, innerWidth - 50)}px;top:${Math.max(p.y, 120)}px;white-space:nowrap;color:${color}`; $('fx').append(d); setTimeout(() => d.remove(), 950); }
  function say(i, txt, sec = 2.4) { if (!G) return; const o = G.bub[i]; if (o) o.remove(); const b = document.createElement('div'); b.className = 'bub'; const live = C(i).live; b.textContent = live ? txt : '« ' + txt + ' »'; if (live) { b.classList.add('sys'); const t = document.createElement('small'); t.textContent = 'Annonce du jeu'; b.prepend(t); } $('fx').append(b); G.bub[i] = b; S.fighters[i].talk = live ? 0 : Math.min(sec, 1.8); later(sec, () => { b.remove(); if (G && G.bub[i] === b) G.bub[i] = null; }); }
  function flash(c, a) { const f = $('fl'); f.style.background = c; f.animate([{ opacity: a }, { opacity: 0 }], { duration: 260 }); }
  function cine(on) { document.querySelectorAll('.cine').forEach(c => { c.style.transform = on ? 'none' : ''; }); }
  function bars() { for (const i of [0, 1]) { const P = G.P[i], h = $('h' + i); h.querySelectorAll('.bar i').forEach(e => { e.style.transform = `scaleX(${P.hp / 100})`; }); h.classList.toggle('low', P.hp <= 30); h.querySelector('.gz i').style.transform = `scaleX(${P.gz / 100})`; h.querySelector('small').textContent = G.net ? G.net.names[i] : G.solo ? (i ? 'Ordinateur' : 'Toi') : 'Joueur ' + (i + 1); }
    const m = Math.min(G.P[0].hp, G.P[1].hp), l = m <= 25 ? 3 : m <= 50 ? 2 : m <= 80 ? 1 : 0; Sound.level(l); S.setHeat(l / 3); }
  function panel(i) {
    const P = G.P[i], e = $('p' + i); if (!e) return; const n = P.n, K = KY(i), v = P.val, R = P.par;
    e.classList.toggle('lock', G.ph !== 'play' && !R || P.stun > 0 || P.bound > 0 || !!P.pend);
    e.innerHTML = `<div class="top"><div class="num"><small>en binaire</small>${P.v[n]}</div><div class="act">
      <button data-m="4" aria-pressed="${n === 4}">Rapide<br>4 bits <kbd>${lab(K.m4)}</kbd></button><button data-m="8" aria-pressed="${n === 8}">Lourd<br>8 bits <kbd>${lab(K.m8)}</kbd></button>
      <button class="pw" data-pw ${P.gz < 100 ? 'disabled' : ''}>${C(i).pw[0]}<br>${P.gz < 100 ? P.gz + ' %' : 'Prêt !'} <kbd>${lab(K.pw)}</kbd></button></div></div>
      <div class="sw${n === 8 ? ' n8' : ''}">${K[n].map((c, k) => { const w = 1 << (n - 1 - k), on = !!(v & w); return `<button class="bt${on ? ' on' : ''}" data-k="${k}" aria-pressed="${on}" aria-label="bit de poids ${w}"><span class="w">${w}</span><span class="d">${on ? 1 : 0}</span><kbd>${lab(c)}</kbd></button>`; }).join('')}<button class="go" data-go>Frappe<kbd>${lab(K.go[0])}</kbd></button></div>` +
      (P.msg ? `<div class="msg"><span>${P.msg}</span></div>` : '') +
      (R ? `<div class="pr${R.res ? ' ' + R.res : ''}"><p><span class="fam">${R.res === 'ok' ? (R.auto ? 'Bloqué !' : R.perfect ? 'Renvoyé !' : 'Paré !') : R.res ? `Raté : ${show(R.v, R.n)} = ${R.v}` : 'Pare le coup !'}</span><b>${show(R.v, R.n)}</b></p><div class="ch">${R.o.map((o, k) => `<button data-pr="${k}">${o}<kbd>${lab(K.pr[k])}</kbd></button>`).join('')}</div><div class="tm"><i></i></div></div>` : '');
    document.documentElement.style.setProperty('--dk', $('dock').offsetHeight + 'px');
  }
  const panels = () => { panel(0); if (!G.solo) panel(1); };

  // ------------------------------------------------------------ règles
  function newNum(P, n) { let v; do v = rint(1, 2 ** n - 1); while (v === P.v[n] || pop(v) < (n === 8 ? 3 : 1) || (n === 8 && v < 32)); P.v[n] = v; }
  function start(solo, gift = [], net = null) {
    Sound.init(); SND.ui(); q = []; clearFx();
    document.querySelectorAll('.hp .nm span').forEach((e, i) => { e.textContent = innerWidth < 600 ? C(i).sh : C(i).nm; });
    G = { solo, net, inbox: [], ph: 'wait', bub: [], P: [0, 1].map(() => ({ hp: 100, gz: 0, n: 4, val: 0, v: { 4: 0, 8: 0 }, stun: 0, bound: 0, guard: 0, boost: 0, msg: '', par: null, miss: [], ok: 0, pared: 0, best: 0, t0: 0, ai: 0 })) };
    G.P.forEach((P, i) => { newNum(P, 4); newNum(P, 8); if (gift[i]) P.gz = 25; });
    $('menu').hidden = $('end').hidden = $('online').hidden = true; $('hud').hidden = false; $('dock').className = 'off ' + (solo || net ? 'solo' : 'duo'); $('dock').innerHTML = [0, 1].filter(human).map(i => `<div class="pn p${i}" id="p${i}"></div>`).join('');
    for (const i of [0, 1]) { S.setPose(i, 'repos'); Object.assign(S.fighters[i], { dashT: 0, bendT: 0, tiltT: 0, stun: 0 }); S.setBits(i, 0, 4); S.showBits(i, false); }
    bars(); panels(); Sound.play(true); cine(true);
    const D = 1; S.shot('close', 0, 2.6); later(.35 * D, () => say(0, C(0).say.intro, 2.2 * D)); later(2.6 * D, () => { S.shot('close', 1, 3.2); say(1, C(1).say.intro, 2.0 * D); });
    later(4.7 * D, () => { S.shot('base', 0, 4); cine(false); banner('Combat !', '', .9); SND.power(); S.shake(.5); }); later(5.3 * D, play);
  }
  function play() { G.ph = 'play'; S.setWorld(1); cine(false); $('dock').classList.remove('off'); S.shot('base', 0, 3.2); for (const i of [0, 1]) { S.setPose(i, 'repos'); Object.assign(S.fighters[i], { dashT: 0, bendT: 0, tiltT: 0 }); S.setBits(i, G.P[i].val, G.P[i].n); S.showBits(i, true); } if (G.solo && !G.P[1].ai) planAI(); panels(); if (G.net) drain(); }
  const can = i => G && G.ph === 'play' && human(i) | G.solo && !G.P[i].pend && G.P[i].stun <= 0 && G.P[i].bound <= 0;
  function toggle(i, k) { if (!can(i)) return; const P = G.P[i], w = 1 << (P.n - 1 - k); P.val ^= w; P.msg = ''; SND.toggle(P.val & w); S.setBits(i, P.val, P.n); panel(i); bitsOut(); }
  function mode(i, n) { if (!can(i) || G.P[i].n === n) return; const P = G.P[i]; P.n = n; P.val = 0; P.msg = ''; SND.ui(); S.setBits(i, 0, n); panel(i); bitsOut(); }
  function fire(i) {
    if (!can(i)) return; const P = G.P[i], v = P.v[P.n];
    if (P.val !== v) { P.msg = `${show(P.val, P.n)} vaut ${P.val}, pas ${v}`; P.miss.push([v, P.n, P.val]); P.stun = 1.1; SND.err(); S.fighters[i].stun = 1.1; S.fighters[i].vsq = -2; panel(i); if (G.net) Net.send({ t: 'err' }); const e = $('p' + i); if (e) { e.classList.remove('err'); void e.offsetWidth; e.classList.add('err'); } return; }
    act(i, { k: 'atk', v, n: P.n });
  }

  // ------------------------------------------------------------ en ligne
  // Chacun voit son propre coup partir tout de suite. La parade est jugée sur l'appareil de celui qui pare.
  // Si les deux frappent en même temps, l'hôte passe d'abord et le coup de l'invité part juste après.
  function act(i, a) { if (G.net) { G.net.mine = { ok: G.net.host, snap: G.P.map(p => ({ hp: p.hp, gz: p.gz, bound: p.bound, guard: p.guard, boost: p.boost, ok: p.ok, val: p.val, n: p.n })) }; Net.send({ t: 'act', i, ...a }); } run(i, a); }
  function run(i, a) { const P = G.P[i]; P.pend = false; if (a.k === 'pw') { doPower(i); return; } P.ok++; P.n = a.n; P.val = P.v[a.n] = a.v; S.setBits(i, a.v, a.n); attack(i); }
  function rollback() { q = []; clearFx(); G.A = null; G.early = null; G.P.forEach((p, i) => { Object.assign(p, G.net.mine.snap[i]); p.par = null; }); for (const i of [0, 1]) { S.setPose(i, 'repos'); Object.assign(S.fighters[i], { dashT: 0, bendT: 0, tiltT: 0 }); } G.net.mine = null; G.P[1].pend = true; bars(); }
  let bitT = 0; function bitsOut() { if (!G.net || bitT) return; bitT = setTimeout(() => { bitT = 0; if (G && G.net && G.ph === 'play') { const P = G.P[G.net.me]; Net.send({ t: 'b', v: P.val, n: P.n }); } }, 140); }
  function drain() { while (G && G.ph === 'play' && G.inbox.length) { const a = G.inbox.shift(); if (G.net.host) Net.send({ t: 'act', i: 1, ...a, echo: 1 }); run(a.i, a); } }
  function okAct(m) { const a = { k: m.k === 'pw' ? 'pw' : 'atk', i: G.net.host ? 1 : m.i === 1 ? 1 : 0, n: m.n === 8 ? 8 : 4, v: 0 }; a.v = clamp(m.v | 0, 1, 2 ** a.n - 1); return a; }
  function netMsg(m) {
    if (m.t === 'act' && G && G.net && G.ph !== 'end') { const a = okAct(m), N = G.net;
      if (N.host) { if (G.ph === 'play') { Net.send({ t: 'ok' }); run(1, a); } else G.inbox.push(a); return; }
      if (a.i === 1) { if (N.mine) { N.mine.ok = true; return; } } else if (N.mine && !N.mine.ok) { rollback(); run(0, a); return; }
      if (G.ph === 'play') run(a.i, a); else G.inbox.push(a); }
    else if (m.t === 'ok' && G && G.net && G.net.mine) G.net.mine.ok = true;
    else if (m.t === 'res' && G && G.net) { if (G.net.mine) G.net.mine.ok = true; const r = { res: m.res === 'ok' ? 'ok' : 'ko', perfect: !!m.perfect, auto: m.auto ? 1 : 0 }; if (G.ph === 'par' && G.A && !human(G.A.d)) { Object.assign(G.P[G.A.d].par, r); G.A.resolve(G.P[G.A.d].par); } else G.early = r; }
    else if (m.t === 'b' && G && G.net && G.ph === 'play') { const o = 1 - G.net.me, n = m.n === 8 ? 8 : 4; G.P[o].n = n; G.P[o].val = (m.v | 0) & (2 ** n - 1); S.setBits(o, G.P[o].val, n); }
    else if (m.t === 'err' && G && G.net) { const F = S.fighters[1 - G.net.me]; F.stun = 1.1; F.vsq = -2; }
    else Online.msg(m);
  }
  function settle(d, R) { if (G.net && human(d)) Net.send({ t: 'res', res: R.res, perfect: R.perfect, auto: R.auto }); G.A.resolve(R); }
  function parQ(heavy) { const n = heavy ? 4 : 3, v = rint(2, 2 ** n - 1), o = new Set([v]); while (o.size < 3) { const c = Math.random() < .5 ? v ^ (1 << rint(0, n - 1)) : v + pick([-2, -1, 1, 2]); if (c > 0 && c < 2 ** n) o.add(c); } return { v, n, o: [...o].sort((a, b) => a - b), t: 0, max: heavy ? 4.6 : 3.8, res: '' }; }

  function attack(i) {
    const P = G.P[i], d = 1 - i, D = G.P[d], F = S.fighters[i], E = S.fighters[d], heavy = P.n === 8, ws = weights(P.val), v = P.val, n = P.n, bubs = G.bub;
    G.ph = 'atk'; P.msg = D.msg = ''; P.boosted = P.boost; P.boost = 0; if (P.boosted) S.rise(F.x, 0x5fd0ff, 1); bubs.forEach(b => b && b.remove()); panels(); S.showBits(d, false); cine(true); if (human(d)) $('dock').classList.remove('off'); else $('dock').classList.add('off');
    // 1. élan
    S.shot('attack', i, 7); F.bendT = -.32; F.vsq = -2.6; F.aura = .8; SND.charge(); S.light(S.V3(F.x, 3.6, 1), S.PLAYER[i], 3, .6);
    S.launch(i, ws, n); S.showBits(i, false); const sh = S.shots.filter(s => s.on); for (const s of sh) s.delay = 0;
    let u = 0; const A = G.A = { i, d, sh, st: 'up', t: 0, step(dt) {
      A.t += dt; if (A.st === 'up') { u = Math.min(.2, A.t / .42 * .2); sh.forEach(s => { s.u = u; }); }
      else if (A.st === 'fly') { u = .2 + .42 * (1 - Math.exp(-A.t * 1.1)); sh.forEach((s, k) => { s.u = u - k * .012; }); }
    } };
    later(.42, () => { S.setPose(i, 'attaque'); F.bendT = .1; F.dashT = heavy ? 1.1 : .8; F.gt = .3; F.vsq = 3; SND.launch(); S.shake(.35); S.ring(S.V3(F.x - F.side, 2, 0), S.PLAYER[i], 3); S.spark(S.V3(F.x - F.side, 2, .2), S.PLAYER[i], 40, 6, .5, .18); A.st = 'fly'; A.t = 0; S.setWorld(.3); });
    // 2. parade
    later(.62, () => { S.shot('follow', i, 4.5); SND.warn(); const R = D.par = parQ(heavy); G.ph = 'par'; E.bendT = -.06; if (D.guard) { D.guard = 0; if (!G.net || human(d)) { R.res = 'ok'; R.auto = 1; later(.45, () => settle(d, R)); return; } } if (G.net && !human(d)) { if (G.early) { Object.assign(R, G.early); G.early = null; A.resolve(R); } else banner('', `${G.net.names[d]} tente de parer…`, 1.6, true); return; } if (human(d)) { $('dock').classList.remove('off'); panel(d); } else { const L = LV[cfg.lv]; R.ai = rnd(...L.pt); R.aiOk = Math.random() < L.par * (D.bound > 0 ? .3 : 1); } });
    A.resolve = R => {
      G.ph = 'res'; panel(d); const ok = R.res === 'ok', per = ok && R.perfect; S.setWorld(ok ? 1 : .8); E.bendT = 0; A.st = 'end'; let tot = 0;
      if (ok) { S.setShield(d, true, per ? 0x9fe8ff : S.GOLD); SND.parry(); D.gz = Math.min(100, D.gz + 34); D.pared++; }
      const gap = heavy ? .13 : .15; sh.forEach((s, k) => { const u0 = s.u; later(k * gap, () => { const t0 = clock; s.fin = () => { const e = clamp((clock - t0) / .16, 0, 1); s.u = u0 + ((ok ? .86 : 1) - u0) * e * e; if (e < 1) return; s.fin = null; s.on = false; const p = S.V3(E.x - E.side * (ok ? .75 : .1), s.to.y, .3);
        if (ok) { S.hitShield(); S.spark(p, 0xfff0c0, 26, 7, .5, .16); S.ring(p, S.GOLD, 1.4); SND.hit(.35); S.shake(.18); if (heavy && !R.auto) { const g = Math.floor(DMG[s.w] / 3); tot += g; hurt(d, g, 0); } }
        else { const g = Math.round(DMG[s.w] * (P.boosted ? 1.5 : 1)), last = k === sh.length - 1; tot += g; hurt(d, g, 1); if (S.fighters[d].pose !== 'touche') S.setPose(d, 'touche'); E.vsq = -3.4; E.dashT = -.55 - k * .05; E.tiltT = .06; E.fl = .22; E.gt = .1; S.burst(p, 1 + s.size); S.digits(p, 0xffc860, 14 + s.w / 4, 5); S.spark(p, S.PLAYER[i], 30, 8, .5, .17); S.light(p, 0xffc070, 3, .3); SND.hit(.6 + s.size * .35); S.shake(.28 + s.size * .15); popup(String(s.w), d, '#ffe7a6', .4 + (k % 2) * .5, (k - (sh.length - 1) / 2) * 62); freeze = last ? .11 : .045; if (last) { S.ring(S.V3(E.x, .06, 0), S.GOLD, 5, true); S.ring(p, 0xffffff, 3.4); flash('#fff3d0', .16); } if (navigator.vibrate) try { navigator.vibrate(20); } catch (e) {} } }; }); });
      if (!ok) S.shot('impact', i, 9);
      const T = sh.length * gap + .25; later(T, () => {
        banner(`${show(v, n)} = ${v}`, ws.join(' + ') + ' = ' + v, 1.25, true); P.gz = Math.min(100, P.gz + (ok ? 6 : heavy ? 34 : 20)); if (!ok) D.gz = Math.min(100, D.gz + 10); P.best = Math.max(P.best, tot);
        if (per) { const p = S.V3(F.x, 1.9, .2), a = S.V3(E.x - E.side * .8, 1.9, .2); for (let k = 0; k < 40; k++) { const t = k / 40; S.spark(S.V3(a.x + (p.x - a.x) * t, 1.9, .2), 0x9fe8ff, 1, .6, .4, .2); } hurt(i, 8, 1); S.setPose(i, 'touche'); F.vsq = -3; F.fl = .8; F.dashT = -.4; S.burst(p, 2); S.digits(p, 0x9fe8ff, 18, 5); SND.hit(1); S.shake(.5); popup('Renvoi 8', i, '#bff2ff'); }
        bars(); if (!ok) say(human(i) && G.solo ? d : i, pick(human(i) && G.solo ? C(d).say.hit : C(i).say.score), 2.3); });
      later(T + 1.15, () => { S.setShield(d, false); D.par = null; G.A = null; if (G.net && human(i)) G.net.mine = null; P.val = 0; newNum(P, n); P.ai = 0; if (dead()) return; if (G.solo && i === 1) planAI(); play(); });
    };
  }
  function hurt(i, g, big) { const P = G.P[i]; P.hp = Math.max(0, P.hp - g); if (big) bars(); else bars(); }
  function dead() { const l = G.P[0].hp <= 0 ? 0 : G.P[1].hp <= 0 ? 1 : -1; if (l < 0) return false; ko(l); return true; }
  function ko(l) {
    G.ph = 'end'; const E = S.fighters[l], W = S.fighters[1 - l]; $('dock').classList.add('off'); for (const i of [0, 1]) S.showBits(i, false); G.bub.forEach(b => b && b.remove()); cine(true);
    S.setPose(l, 'touche'); E.vsq = -4; E.fl = 1; S.shot('ko', l, 6); S.setWorld(.18); Sound.play(false); SND.ko(); S.shake(1); flash('#fff', .45); S.digits(S.V3(E.x, 1.9, .3), 0xffc860, 130, 9); S.ring(S.V3(E.x, 1.8, .2), 0xffffff, 6); S.burst(S.V3(E.x, 1.9, .3), 3.6); S.light(S.V3(E.x, 2.4, 1.4), 0xffc070, 8, 1.2);
    later(.9, () => { S.setPose(l, 'ko'); E.dashT = -.2; E.tiltT = 0; E.vsq = -3; S.setWorld(1); S.shake(.5); S.ring(S.V3(E.x, .06, 0), S.GOLD, 5, true); banner('K.O.', '', 1.5); });
    later(2.6, () => { say(l, C(l).say.ko, 2.6); });
    later(4.6, () => { S.shot('win', 1 - l, 2.5); S.setPose(1 - l, 'repos'); W.dashT = .3; SND.win(); for (let k = 0; k < 5; k++) later(k * .25, () => S.digits(S.V3(W.x + rnd(-1.5, 1.5), 3.4, 0), pick([0xffc860, S.PLAYER[1 - l]]), 26, 5)); });
    later(5.4, () => { cine(false); const w = 1 - l; $('et').textContent = G.net ? (w === G.net.me ? 'Victoire !' : `${G.net.names[w]} gagne`) : G.solo ? (w ? `${C(1).sh} gagne` : `${C(1).sh} est K.O. !`) : `${C(w).sh} gagne !`; const line = P => `${P.ok} réponse${P.ok > 1 ? 's' : ''} juste${P.ok > 1 ? 's' : ''}, ${P.pared} parade${P.pared > 1 ? 's' : ''}, meilleur coup ${P.best}`;
      $('es').textContent = G.net ? line(G.P[G.net.me]) : G.solo ? line(G.P[0]) : `Joueur 1 : ${line(G.P[0])}. Joueur 2 : ${line(G.P[1])}.`; $('rev').innerHTML = (G.net ? [G.P[G.net.me]] : G.P.slice(0, G.solo ? 1 : 2)).flatMap(P => P.miss).slice(-6).map(([v, n, g]) => `<li>${v} = <b>${show(v, n)}</b> et non <s>${show(g, n)}</s></li>`).join('') || '<li>Aucune conversion à revoir.</li>'; $('hud').hidden = true; $('again').textContent = 'Revanche'; $('again').disabled = false; $('end').hidden = false; $('again').focus(); });
  }
  function power(i) { if (can(i) && G.P[i].gz >= 100) act(i, { k: 'pw' }); }
  function doPower(i) {
    const P = G.P[i], d = 1 - i, D = G.P[d], F = S.fighters[i], E = S.fighters[d]; P.gz = 0; G.ph = 'pow'; bars(); panels(); $('dock').classList.add('off'); for (const k of [0, 1]) S.showBits(k, false); G.bub.forEach(b => b && b.remove()); cine(true);
    S.shot('close', i, 9); S.setWorld(.4); F.aura = 1.1; SND.power(); banner(C(i).pw[0], C(i).pw[1], 1.5, true); S.light(S.V3(F.x - F.side, 3, 1.6), S.SIG[F.id], 5, 1.4); S.spark(S.V3(F.x, 1.5, .2), S.SIG[F.id], 80, 4, 1.4, .16, 3);
    const id = cfg.c[i], foe = { ada: 6, turing: 1, shannon: 3 }[id] || 0, g = { ada: 4, turing: 8, shannon: 5 }[id];
    later(1.45, () => { S.setPose(i, 'attaque'); F.vsq = 3; F.gt = .4; F.dashT = foe ? .9 : .2; S.setWorld(1); S.shake(.4); if (foe) S.shot('impact', i, 8);
      if (id === 'ada') S.cardRain(E.x);
      if (id === 'turing') { S.bind(d, 9); D.bound = 4.6; }
      if (id === 'shannon') { D.gz = Math.floor(D.gz / 2); }
      if (id === 'hopper') { P.hp = Math.min(100, P.hp + 25); S.rise(F.x, 0x7dffb8); S.rise(F.x, 0x8fb8ff, 1); popup('+25', i, '#9dffcf', .5, 0); }
      if (id === 'hamilton') { P.guard = 1; S.cardRain(F.x, 0x8a9a9a); S.setShield(i, true, 0x2ec4c4); popup('Protégée', i, '#8ff5f0', .3, 0); }
      if (id === 'vonneumann') { P.boost = 1; S.rise(F.x, 0x5fd0ff, 1); S.ring(S.V3(F.x, 1.8, 0), 0x5fd0ff, 4); popup('Coup × 1,5', i, '#bff2ff', .3, 0); }
      if (!foe) SND.parry(); bars(); });
    for (let k = 0; k < foe; k++) later(1.95 + k * (id === 'shannon' ? .24 : .13), () => { hurt(d, g, 1); S.setPose(d, 'touche'); E.vsq = -2.6; E.fl = .25; E.dashT = -.3; const p = S.V3(E.x + rnd(-.5, .5), rnd(1.2, 2.8), .3); if (id === 'shannon') S.bolt(S.V3(F.x - F.side * 1.5, 2.2, 0), p, 0xffe066); S.burst(p, 1.6); S.digits(p, 0xffe6b0, 14, 5); S.light(p, S.SIG[F.id], 2, .3); SND.hit(.8); S.shake(.35); popup(String(g), d, '#ffe7a6', k % 2 * .4, (k - (foe - 1) / 2) * 58); });
    later(3.3, () => { S.setShield(i, false); if (G.net && human(i)) G.net.mine = null; if (!dead()) play(); });
  }
  // interlude Binargram avant la revanche : image réparée = 25 % de pouvoir au départ
  const snd = (n, v) => SND[n] && SND[n](v);
  function gram() { if (!G || G.ph !== 'end') return; if (G.net) { Online.again(); return; } const solo = G.solo, l = G.P[0].hp <= 0 ? 0 : 1, w = 1 - l, likes = G.P[0].ok + G.P[1].ok; G.ph = 'gram'; $('end').hidden = true; clearFx(); S.showPhone(true); S.shot('phone', 0, 4); SND.power();
    later(1.1, () => Binargram.open({ solo, ids: IDS, snd, likes, lost: { id: cfg.c[l], nm: C(l).nm }, won: { id: cfg.c[w] }, done: r => { S.showPhone(false); start(solo, r); } })); }
  // ordinateur : il bascule ses interrupteurs sous tes yeux, se trompe parfois, pare parfois
  function planAI() { const P = G.P[1], L = LV[cfg.lv]; const hv = Math.random() < .25; P.n = hv ? 8 : 4; P.val = 0; P.aiT = P.ai = rnd(...L.t) * (hv ? 1.6 : 1); P.aiErr = Math.random() < L.err; if (G.ph === 'play') S.setBits(1, 0, P.n); }
  function stepAI(dt) { const P = G.P[1]; if (!can(1)) return; if (P.gz >= 100) { power(1); return; } P.ai -= dt; const n = P.n, v = P.v[n] ^ (P.aiErr ? 1 : 0), done = clamp(Math.floor((1 - P.ai / P.aiT) * (n + 1)), 0, n), mask = ((1 << done) - 1) << (n - done), nv = v & mask; if (nv !== P.val) { P.val = nv; S.setBits(1, nv, n); } if (P.ai <= 0) { P.val = v; if (P.aiErr) { P.aiErr = false; fire(1); P.miss = []; P.ai = 3; P.aiT = 3.2; } else fire(1); } }
  function answer(i, k) { const R = G && G.P[i].par; if (!R || R.res || G.ph !== 'par' || !(k < R.o.length)) return; const ok = R.o[k] === R.v; R.res = ok ? 'ok' : 'ko'; R.perfect = ok && R.t < 1.5; if (!ok) { SND.err(); if (human(i)) G.P[i].miss.push([R.v, R.n, R.o[k]]); } settle(i, R); }

  // ------------------------------------------------------------ temps
  function step(dt) {
    if (freeze > 0) { freeze -= dt; S.C.trauma *= .98; return; }
    clock += dt; const due = q.filter(e => e.t <= clock).sort((a, b) => a.t - b.t); if (due.length) { q = q.filter(e => e.t > clock); const g0 = G; for (const e of due) { if (G !== g0 && g0) break; e.fn(); } }
    if (G) {
      if (G.A) { G.A.step(dt); for (const s of G.A ? G.A.sh : []) if (s.fin) s.fin(); }
      if (G.ph === 'play') { for (const i of [0, 1]) { const P = G.P[i]; for (const k of ['stun', 'bound']) if (P[k] > 0 && (P[k] -= dt) <= 0) panel(i); } if (G.solo) stepAI(dt); }
      if (G.ph === 'par') { const d = G.A.d, R = G.P[d].par; R.t += dt; const b = document.querySelector('#p' + d + ' .tm i'); if (b) b.style.transform = `scaleX(${Math.max(0, 1 - R.t / R.max)})`; if (G.net && !human(d)) {} else if (!human(d) && R.t >= R.ai) { R.res = R.aiOk ? 'ok' : 'ko'; R.perfect = R.aiOk && R.t < 1.2; G.A.resolve(R); } else if (R.t >= R.max && !R.res) { R.res = 'ko'; if (human(d)) G.P[d].miss.push([R.v, R.n, 0]); settle(d, R); } }
      G.bub.forEach((b, i) => { if (b) { const p = S.project(S.fighters[i].x, S.C.tp.z < 6 ? 3.55 : 3.7), w = b.offsetWidth / 2 + 8; b.style.left = clamp(p.x, w, innerWidth - w) + 'px'; b.style.top = Math.max(p.y - 6, b.offsetHeight + 74) + 'px'; } });
    }
    if (G && G.ph === 'play') { const k = G.P[0].bound > 0 ? 0 : G.P[1].bound > 0 ? 1 : -1; S.bind(Math.max(k, 0), k < 0 ? 0 : G.P[k].bound); }
    S.step(dt); Sound.tick();
  }
  function clearFx() { S.showPhone(false); document.querySelectorAll('.dmg,.bub').forEach(e => e.remove()); $('ban').hidden = true; S.shots.forEach(s => { s.on = false; s.fin = null; }); S.setShield(0, false); S.bind(0, 0); S.setWorld(1); freeze = 0; cine(false); }
  function menu() { if (G && G.net) Online.quit(); $('online').hidden = true; q = []; clearFx(); G = null; Sound.play(false); S.setHeat(0); for (const i of [0, 1]) { S.showBits(i, false); S.setPose(i, 'repos'); Object.assign(S.fighters[i], { dashT: 0, bendT: 0, tiltT: 0 }); } $('hud').hidden = $('end').hidden = true; $('dock').className = 'off'; $('menu').hidden = false; S.shot('menu', 0, 2.5); }
  function opts() { for (const k of ['lv']) $(k).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.v === +cfg[k]))); $('snd').textContent = cfg.mute ? 'Muet' : 'Son'; for (const i of [0, 1]) { $('c' + i).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.c === cfg.c[i]))); $('w' + i).textContent = `${C(i).nm} · ${C(i).pw[0]} : ${C(i).pw[1].toLowerCase()}`; } }

  // ------------------------------------------------------------ commandes
  for (const k of ['lv']) $(k).onclick = e => { const b = e.target.closest('button'); if (!b) return; cfg[k] = +b.dataset.v; save(); opts(); };
  for (const i of [0, 1]) { $('c' + i).innerHTML = IDS.map((id, k) => `<button data-c="${id}" aria-label="${CH[id].nm}" style="background-position:${k * 20}% 0"></button>`).join('');
    $('c' + i).onclick = async e => { const b = e.target.closest('button'); if (!b || b.dataset.c === cfg.c[i]) return; Sound.init(); SND.ui(); if (cfg.c[1 - i] === b.dataset.c) cfg.c[1 - i] = cfg.c[i]; cfg.c[i] = b.dataset.c; save(); opts(); sync(); }; }
  let ready = Promise.resolve(); function sync() { return ready = Promise.all([S.setChar(0, cfg.c[0]), S.setChar(1, cfg.c[1])]); }
  const go = solo => ready.then(() => { if (!G) start(solo); }).catch(() => { $('w0').textContent = 'Dessin introuvable : vérifie ta connexion, puis choisis à nouveau.'; ready = Promise.resolve(); });
  Online.init({ cfg, CH, IDS, S, save, opts, menu, snd, alive: () => !!G, start: (c, net) => { cfg.keep = cfg.keep || cfg.c.slice(); cfg.c = c; return Promise.all([S.setChar(0, c[0]), S.setChar(1, c[1])]); }, go: net => start(false, [], net), restore: () => { if (cfg.keep) { cfg.c = cfg.keep; delete cfg.keep; sync(); } } });
  Net.on = (e, m) => e === 'msg' ? netMsg(m) : Online.ev(e);
  $('solo').onclick = () => { Sound.init(); go(true); }; $('duo').onclick = () => { Sound.init(); go(false); }; $('again').onclick = () => gram(); $('gram').onclick = () => { Sound.init(); SND.ui(); Binargram.open({ solo: true, preview: true, ids: IDS, snd, done: () => {} }); }; $('back').onclick = $('quit').onclick = menu; $('snd').onclick = () => { cfg.mute = !cfg.mute; Sound.mute(cfg.mute); save(); opts(); $('snd').blur(); };
  $('dock').addEventListener('pointerdown', e => { const b = e.target.closest('button'), p = e.target.closest('.pn'); if (!b || !p) return; e.preventDefault(); const i = p.id === 'p1' ? 1 : 0, t = b.dataset; if (t.k) toggle(i, +t.k); else if (t.m) mode(i, +t.m); else if ('go' in t) fire(i); else if ('pw' in t) power(i); else if (t.pr) answer(i, +t.pr); });
  $('dock').addEventListener('click', e => { if (e.detail === 0) { const b = e.target.closest('button'); if (b) b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); } });
  addEventListener('keydown', e => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const c = e.code; if (/INPUT/.test(e.target.tagName)) return; if (c === 'KeyM' ) { $('snd').click(); return; } if (c === 'Escape' && G) { menu(); return; } if (!G || ["end","gram"].includes(G.ph)) return;
    if (['Space', 'Enter', 'NumpadEnter'].includes(c)) e.preventDefault();
    const who = [0, 1].filter(human); for (const i of who) { const K = KY(i), P = G.P[i]; if (P.par && !P.par.res) { const k = K.pr.indexOf(c); if (k >= 0) { answer(i, k); return; } } else { const k = K[P.n].indexOf(c); if (k >= 0) { toggle(i, k); return; } } if (K.go.includes(c) || ((G.solo || G.net) && KEYS[1].go.includes(c))) { fire(i); return; } if (c === K.m4) { mode(i, 4); return; } if (c === K.m8) { mode(i, 8); return; } if (c === K.pw) { power(i); return; } }
  });
  addEventListener('resize', () => { S.resize(); S.shot(G ? 'base' : 'menu', 0, 5); }); addEventListener('contextmenu', e => e.preventDefault());

  // ------------------------------------------------------------ démarrage
  window.BC = { mode,  step, render: S.render, start, menu, answer, fire, toggle, power, get G() { return G; }, manual: location.hash === '#test' };
  (async () => {
    try {
      await Promise.all([document.fonts.load('900 40px Cinzel'), document.fonts.load('700 40px "Atkinson Hyperlegible"', '01')]);
      await S.init($('gl'), { ids: cfg.c, reduced: false, high: true, progress: v => { document.querySelector('#load i').style.transform = `scaleX(${v})`; } });
    } catch (e) { console.error(e); $('lt').textContent = 'La 3D n’a pas pu démarrer sur cet appareil. Essaie avec un autre navigateur.'; return; }
    Sound.mute(cfg.mute); Binargram.init(); opts(); menu(); $('load').remove(); BC.ready = true; Online.fromLink(); if (BC.manual) return;
    let last = 0, acc = 0, n = 0; const loop = t => { requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000 || .016); 
      if (last && t - last < 400) { acc += t - last; if (++n === 60) { if (acc / n > 26) S.lowerRes(); acc = n = 0; } } last = t; step(dt); S.render(); }; requestAnimationFrame(loop);
  })();
}
