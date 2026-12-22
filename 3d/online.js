// Bit Clash, essai 3D : salon en ligne (créer, rejoindre, lancer, revanche).
const Online = (() => {
  const $ = i => document.getElementById(i); let E, mode = 'form', chars, names, meAgain = false, oAgain = false, ready = [false, false], foe = '', timer = 0, playing = false;
  const mine = () => ({ name: ($('oName').value || 'Joueur').trim().slice(0, 14), c: E.cfg.on });
  const link = () => location.origin + location.pathname + '#' + Net.code;
  const url = /^https?:/.test(location.protocol);
  function init(e) {
    E = e; const c = E.cfg; if (!E.CH[c.on]) c.on = c.c[0]; $('oName').value = c.nom || '';
    $('c2').innerHTML = E.IDS.map((id, k) => `<button data-c="${id}" aria-label="${E.CH[id].nm}" style="background-position:${k * 20}% 0"></button>`).join('');
    $('c2').onclick = ev => { const b = ev.target.closest('button'); if (b) { c.on = b.dataset.c; E.save(); E.snd('ui'); paint(); } };
    $('oName').oninput = () => { c.nom = $('oName').value; E.save(); };
    $('net').onclick = () => { Sound.init(); E.snd('ui'); if (/^https:/.test(location.protocol) && !/github\.io$/.test(location.hostname)) { window.open('https://emmanuelcazzato.github.io/bit-clash/3d/', '_blank'); return; } show(); };
    $('oHost').onclick = () => { E.snd('ui'); Net.host(mine()); room(); };
    $('oForm').onsubmit = ev => { ev.preventDefault(); join($('oCode').value); };
    $('oCode').oninput = () => { $('oCode').value = $('oCode').value.toUpperCase().replace(/[^A-Z]/g, ''); };
    $('oBack').onclick = () => { E.snd('ui'); Net.close(); mode = 'form'; E.menu(); };
    $('oCopy').onclick = () => { navigator.clipboard.writeText(link()).then(() => { $('oCopy').textContent = 'Lien copié !'; }).catch(() => { $('oCopy').textContent = link(); }); };
    $('oGo').onclick = launch; setInterval(status, 400);
  }
  function show(msg) { mode = 'form'; $('menu').hidden = $('end').hidden = true; $('online').hidden = false; Net.warm(); paint(msg); }
  function join(code) { code = String(code).toUpperCase(); if (!/^[A-Z]{4}$/.test(code)) { paint('Le code a 4 lettres.'); return; } E.snd('ui'); Net.join(code, mine()); room(); }
  // un lien ou un QR code avec #ABCD rejoint directement la partie
  function fromLink() { const m = /^#([A-Z]{4})$/.exec(location.hash); if (!m) return; try { history.replaceState(null, '', location.pathname); } catch (e) {} show(); $('oCode').value = m[1]; if (E.cfg.nom) join(m[1]); else { paint('Choisis ton pionnier, puis touche « Rejoindre ».'); $('oName').focus(); } }
  function room() { mode = 'room'; playing = false; foe = ''; if (Net.role === 'host') { const g = qrcode(0, 'M'); g.addData(link()); g.make(); const n = g.getModuleCount(), k = 6, cv = $('oQr'), x = cv.getContext('2d'); cv.width = cv.height = (n + 6) * k; x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.fillStyle = '#0e0b1f'; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (g.isDark(r, c)) x.fillRect((c + 3) * k, (r + 3) * k, k, k); cv.hidden = !url; $('oCopy').hidden = !url; $('oCopy').textContent = 'Copier le lien'; } paint(); }
  function paint(msg) {
    if (!E) return; const r = mode === 'room', h = Net.role === 'host'; $('oIn').hidden = r; $('oRoom').hidden = !r; $('oWait').hidden = !h || Net.linked; $('oBig').textContent = Net.code; $('oGo').hidden = !(h && Net.linked);
    $('c2').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.c === E.cfg.on)));
    if (r) $('oMsg').textContent = msg || (Net.linked ? `${Net.info.name} est là, avec ${(E.CH[Net.info.c] || E.CH.ada).sh} !${h ? '' : ' Le combat va commencer…'}` : h ? 'En attente de ton adversaire…' : `Recherche de la partie ${$('oCode').value}…`);
    status(msg && !r ? msg : '');
  }
  let err = ''; function status(m) { if (m !== undefined) err = m; if (!E) return; if (!$('online').hidden) { const n = Net.up(); $('oNet').textContent = err || (Net.linked ? `Connecté${Net.ping ? `, réponse en ${Math.round(Net.ping)} millisecondes` : ''}.` : n ? `Prêt : ${n} relais sur ${Net.brokers.length} répondent.` : 'Connexion aux relais…'); }
    const s = $('sig'), bad = playing && Net.linked && Net.lag > 5000; s.hidden = !bad; if (bad) s.textContent = `Connexion coupée, on attend ${foe}…`; }
  function ev(e) {
    if (e === 'relay') { status(); return; }
    if (e === "link") { foe = Net.info.name; E.snd("win"); paint(); $("oGo").focus(); return; }
    const T = { full: 'Cette partie est déjà complète.', nobody: 'Aucune partie avec ce code. Vérifie les 4 lettres.', norelay: 'Aucun relais ne répond : ce réseau les bloque peut-être. Essaie en partage de connexion.', lost: `${foe || 'Ton adversaire'} a perdu la connexion.`, bye: `${foe || 'Ton adversaire'} a quitté la partie.` };
    if (T[e]) { const was = playing; playing = false; if (E.alive()) { quiet = true; E.menu(); quiet = false; } E.restore(); if (was || !$('online').hidden) show(T[e]); }
  }
  // ------------------------------------------------------------ lancement : les deux appareils chargent leurs dessins, puis partent ensemble
  function launch() { if (Net.role !== 'host' || !Net.linked) return; const a = E.cfg.on, g = E.CH[Net.info.c] ? Net.info.c : 'turing', b = g === a ? E.IDS.find(x => x !== a) : g; $('oGo').disabled = true; $('oMsg').textContent = 'Chargement du combat…'; Net.send({ t: 'load', c: [a, b] }); load([a, b]); }
  function load(c) { ready = [false, false]; chars = c; names = Net.role === 'host' ? [mine().name, Net.info.name] : [Net.info.name, mine().name]; E.start(c).then(() => { ready[0] = true; Net.send({ t: 'rdy' }); both(); }).catch(() => paint('Dessins introuvables : vérifie la connexion.')); }
  function both() { if (Net.role === 'host' && ready[0] && ready[1]) { Net.send({ t: 'go' }); go(); } }
  function go() { playing = true; meAgain = oAgain = false; $('oGo').disabled = false; const host = Net.role === 'host'; E.go({ me: host ? 0 : 1, host, names }); }
  function msg(m) {
    if (m.t === 'load' && Net.role === 'guest' && Array.isArray(m.c) && m.c.length === 2 && m.c.every(x => E.CH[x])) { paint('Chargement du combat…'); load(m.c); }
    else if (m.t === 'rdy') { ready[1] = true; both(); } else if (m.t === 'go' && Net.role === 'guest') go();
    else if (m.t === 'again') { oAgain = true; if (!meAgain && !$('end').hidden) $('again').textContent = `${foe} veut sa revanche !`; rematch(); }
  }
  function again() { meAgain = true; Net.send({ t: 'again' }); $('again').textContent = `On attend ${foe}…`; $('again').disabled = true; rematch(); }
  function rematch() { if (meAgain && oAgain) { if (Net.role === 'host') Net.send({ t: 'go' }), go(); } }
  let quiet = false; function quit() { playing = false; if (!quiet) { Net.close(); E.restore(); } }
  return { init, show, fromLink, ev, msg, again, quit };
})();
