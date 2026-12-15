// Bit Clash — visages animés (DESIGN.md §6, « Visages animés »).
// Chaque personnage a un rig OpenBone (MIT) : tête sans yeux ni bouche, blancs, pupilles, paupières,
// sourcils et bouches en couches, posés sur le portrait (pose repos), à la même échelle.
// Machine à états « visage » : regardX, regardY, stress, parle, soulage, cligne.
// Ce fichier pose un <canvas class="face"> sur le portrait et fait vivre le rig :
// clignements au hasard, regard, parole pendant les bulles, stress selon la vie et le temps, soulagement en victoire.
const BCFACE = (() => {
  const OB = window.OpenBone, RIGS = window.BCFACE_RIGS || {}, BASE = 'sprites/visages/';
  let ok = false;
  try { ok = !!(OB && OB.OpenBoneInstance && document.createElement('canvas').getContext('2d')); } catch (e) { ok = false; }
  const docs = new Map(), imgs = new Map(), faces = new Set();
  // état des deux combattants, rempli par le jeu (stress, parole, soulagement, cible du regard)
  const fighter = [0, 1].map(() => ({ stress: 0, talkUntil: 0, soulage: false, look: [0.6, 0], ver: 0 }));
  // Grace Hopper : sprite repos refait en pied, visage plus petit que l'ancien rig OpenBone.
  // Surcouche retirée (patch rectangulaire décalé) : portrait fixe propre tiré du sprite,
  // jusqu'à une planche en couches alignée sur le nouveau visage.
  const has = id => ok && id !== 'hopper' && !!RIGS[id];
  function doc(id) {
    if (!docs.has(id)) {
      const d = OB.deserialize(RIGS[id].doc);
      for (const t of OB.textureAssets(d)) if (!imgs.has(t.id)) { const im = new Image(); im.decoding = 'async'; im.src = BASE + t.src; imgs.set(t.id, im); }
      docs.set(id, d);
    }
    return docs.get(id);
  }
  // le cadre du visage en pourcentage du portrait (même repère que l'image)
  function box(id) { const r = RIGS[id], P = (window.BCPOSES || {})[id].repos, [x0, y0, x1, y1] = r.crop; return { x0, y0, x1, y1, w: P.w, h: P.h }; }
  // canvas posé sur une image placée comme dans BCART.pioneer (pourcentages de la boîte 260 × 280)
  function canvasInBox(id, left, top, width) {
    if (!has(id)) return '';
    const b = box(id), ih = width * (b.h / b.w) * (260 / 280), pc = v => (Math.round(v * 1000) / 1000) + '%';
    return `<canvas class="face" data-face="${id}" aria-hidden="true" style="position:absolute;pointer-events:none;left:${pc(left + b.x0 / b.w * width)};top:${pc(top + b.y0 / b.h * ih)};width:${pc((b.x1 - b.x0) / b.w * width)};height:${pc((b.y1 - b.y0) / b.h * ih)}"></canvas>`;
  }
  // portrait seul (cartes d'annonce, coachs) : image + visage, dans une boîte de W × H px
  function portrait(id, W, H) {
    const P = (window.BCPOSES || {})[id]; if (!P) return '';
    const p = P.repos, s = Math.min(W / p.w, H / p.h), w = Math.round(p.w * s), h = Math.round(p.h * s);
    let cv = '';
    if (has(id)) { const b = box(id); cv = `<canvas class="face" data-face="${id}" aria-hidden="true" style="position:absolute;pointer-events:none;left:${b.x0 / b.w * 100}%;top:${b.y0 / b.h * 100}%;width:${(b.x1 - b.x0) / b.w * 100}%;height:${(b.y1 - b.y0) / b.h * 100}%"></canvas>`; }
    return `<span class="pfp" style="position:relative;display:inline-block;width:${w}px;height:${h}px"><img src="sprites/${p.f}" alt="" draggable="false" style="display:block;width:100%;height:100%">${cv}</span>`;
  }
  // fait vivre tous les canvas « face » non encore animés sous root ;
  // opts.fighter = 0 ou 1 (état piloté par le jeu), opts.state = un état à soi { stress, talkUntil, soulage, look }, opts.talk = ms
  function mount(root, opts = {}) {
    if (!ok || !root) return;
    root.querySelectorAll('canvas.face:not([data-on])').forEach(cv => {
      const id = cv.dataset.face; if (!has(id)) return;
      cv.dataset.on = '1';
      const d = doc(id), Z = 2;
      cv.width = Math.round(d.width * Z); cv.height = Math.round(d.height * Z);
      let inst, sm;
      try { inst = new OB.OpenBoneInstance(d, { scriptHost: null }); sm = inst.useStateMachine('visage'); inst.advance(0); }
      catch (e) { return; }
      const def = [sm.getInput('regardX'), sm.getInput('regardY')];
      const f = { id, cv, inst, sm, ren: new OB.CanvasRenderer(cv.getContext('2d'), k => imgs.get(k)), Z,
        state: opts.state || (opts.fighter != null ? fighter[opts.fighter] : null),
        neutral: !!RIGS[id].neutral, talkUntil: opts.talk ? performance.now() + opts.talk : 0, nextBlink: performance.now() + 800 + Math.random() * 2500,
        look: def.slice(), gx: def[0], gy: def[1], nextSacc: 0, sacc: [0, 0], last: 0, prev: {} };
      faces.add(f);
    });
    if (faces.size) start();
  }
  const set = (f, k, v) => { if (f.prev[k] === v) return; f.prev[k] = v; try { typeof v === 'boolean' ? f.sm.setBool(k, v) : f.sm.setNumber(k, v); } catch (e) {} };
  let raf = 0, t0 = 0;
  function start() { if (!raf) { t0 = performance.now(); raf = requestAnimationFrame(frame); } }
  function frame(now) {
    raf = 0;
    const rm = document.documentElement.classList.contains('rm');
    for (const f of faces) {
      if (!f.cv.isConnected) { faces.delete(f); continue; }
      if (now - f.last < 33) continue;           // 30 images par seconde suffisent
      const dt = Math.min(0.1, f.last ? (now - f.last) / 1000 : 0); f.last = now;
      const F = f.state;
      // clignement au hasard (et un peu plus souvent quand on stresse)
      if (now > f.nextBlink) { try { f.sm.fire('cligne'); } catch (e) {} f.nextBlink = now + 1800 + Math.random() * 3800 * (F && F.stress > .5 ? .6 : 1); }
      // regard : une cible (fixée par le jeu pour les combattants) et de petites saccades
      if (now > f.nextSacc) { f.sacc = rm ? [0, 0] : [(Math.random() - .5) * .5, (Math.random() - .5) * .35]; f.nextSacc = now + 900 + Math.random() * 2600; }
      const tg = F ? F.look : f.look, k = Math.min(1, dt * 9);
      f.gx += (Math.max(-1, Math.min(1, tg[0] + f.sacc[0])) - f.gx) * k; f.gy += (Math.max(-1, Math.min(1, tg[1] + f.sacc[1])) - f.gy) * k;
      set(f, 'regardX', Math.round(f.gx * 100) / 100); set(f, 'regardY', Math.round(f.gy * 100) / 100);
      if (!f.neutral) {
        const st = F ? (rm ? Math.min(F.stress, .74) : F.stress) : 0;
        set(f, 'stress', Math.round(st * 50) / 50);
        set(f, 'parle', now < Math.max(f.talkUntil, F ? F.talkUntil : 0));
        set(f, 'soulage', !!(F && F.soulage));
      }
      try { f.inst.advance(dt); f.ren.render(f.inst.skeleton, { view: { x: 0, y: 0, zoom: f.Z }, background: null }); } catch (e) { faces.delete(f); }
    }
    if (faces.size) raf = requestAnimationFrame(frame);
  }
  // le combattant i parle pendant la bulle (durée selon la longueur du texte)
  function talk(i, txt) { const F = fighter[i]; if (F) F.talkUntil = performance.now() + Math.max(900, Math.min(2600, String(txt || '').length * 55)); }
  function talkFace(root, ms) { if (!root) return; const t = performance.now() + ms; for (const f of faces) if (root.contains(f.cv)) f.talkUntil = t; }
  function reset() { for (const F of fighter) Object.assign(F, { stress: 0, talkUntil: 0, soulage: false, look: [0.6, 0] }); }
  return { ok: () => ok, has, canvasInBox, portrait, mount, talk, talkFace, fighter, reset };
})();
window.BCFACE = BCFACE;
