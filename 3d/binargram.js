// Bit Clash, essai 3D : interlude Binargram entre deux combats.
// Trois écrans : la photo du K.O., l'image en 0 et 1 à réparer, la story d'un personnage.
const Binargram = (() => {
// ----- contenus repris du jeu principal
function bgRows(art){const rows=art.trim().split("\n").map(r=>r.trim()),w=Math.max(...rows.map(r=>r.length)),h=rows.length,top=Math.floor((14-h)/2),out=[];
 for(let y=0;y<14;y++){const r=rows[y-top]||"",left=Math.floor((22-w)/2);let line="";for(let x=0;x<22;x++)line+=(r[x-left]==="#"?"1":"0");out.push(line)}return out}
const BG_VARIANTS=[
 {id:"coeur",name:"ce cœur",label:"Cœur",author:"@bit.clash",avatar:"01",likes:1101,screen:"3 h 12",glow:"#ff4f9a",target:13,
  caption:"Mon cœur n’est fait que de 0 et de 1.",tags:"#binaire #pixels",
  notice:{icon:"♥",title:"La prof a liké ta conversion",text:"@toi · 13 = 1101, propre."},
  art:`....####....####....
..########..########..
.####################.
.####################.
..##################..
...################...
....##############....
.....############.....
......##########......
.......########.......
........######........
.........####.........
..........##..........`},
 {id:"fusee",name:"cette fusée",label:"Fusée",author:"@turing.machine",avatar:"TM",likes:1010,screen:"2 h 47",glow:"#35e0ff",target:10,
  caption:"Décollage en 0 et 1. Aucun carburant, que des pixels.",tags:"#binaire #espace",
  notice:{icon:"🚀",title:"Turing a commenté",text:"« 10 = 1010. La fusée peut partir. »"},
  art:`.......##.......
......####......
.....######.....
.....##..##.....
.....######.....
....########....
....########....
...##########...
..###.####.###..
..##..####..##..
..#...####...#..
......####......
.....#....#.....
....##....##....`},
 {id:"chat",name:"ce chat",label:"Chat",author:"@grace.hopper",avatar:"GH",likes:1111,screen:"4 h 01",glow:"#ffd166",target:7,
  caption:"Il a chassé le Bug. Enfin, un des bugs.",tags:"#binaire #chat #debug",
  notice:{icon:"🐱",title:"Grace Hopper a liké",text:"« 7 = 0111. Chat approuvé, bug chassé. »"},
  art:`..##..........##..
..###........###..
..####......####..
..##############..
.################.
.###..######..###.
.################.
.#######..#######.
..##############..
...############...
....##########....
.....########.....`},
 {id:"musique",name:"cette note de musique",label:"Musique",author:"@claude.shannon",avatar:"CS",likes:1100,screen:"3 h 33",glow:"#8b5cf6",target:12,
  caption:"Un son, des nombres, des 0 et des 1. La musique aussi se code.",tags:"#binaire #musique",
  notice:{icon:"♪",title:"Shannon a liké ton rythme",text:"« 12 = 1100. Ça swingue en binaire. »"},
  art:`........########..
........##....##..
........##....##..
........##........
........##........
........##........
........##........
........##........
.....#######......
....#########.....
...###########....
...###########....
....#########.....
.....#######......`},
 {id:"skate",name:"ce skate",label:"Skate",author:"@toi.skate",avatar:"SK",likes:1001,screen:"2 h 58",glow:"#2ee6a8",target:9,
  caption:"Ollie en pixels : 1 quand ça touche, 0 quand ça vole.",tags:"#binaire #skate",
  notice:{icon:"🛹",title:"Nouveau follower",text:"@ada.lovelace suit tes conversions. 9 = 1001."},
  art:`........####......
.......######.....
.......##.##......
......######......
.....########.....
....##.####.##....
.......####.......
......##..##......
.....##....##.....
....##......##....
..################..
...##..........##...`},
 {id:"bug",name:"ce Bug",label:"Le Bug",author:"@le.bug.officiel",avatar:"BUG",likes:1110,screen:"3 h 59",glow:"#ff3b30",target:14,
  caption:"Selfie sans filtre. Juste des 0, des 1 et de mauvaises intentions.",tags:"#binaire #bug #err404",
  notice:{icon:"🐛",title:"Le Bug t’a mentionné",text:"« 14 = 1110. Je sais où tu habites, pixel. »"},
  art:`..#.....##.....#..
...#...####...#...
....##########....
...############...
..###..####..###..
..##############..
.################.
.#.############.#.
..##############..
...############...
..##..######..##..
.#....#....#....#.`},
 {id:"pionniere",name:"ce portrait d’Ada",label:"Ada Lovelace",author:"@pionniers.01",avatar:"ADA",likes:1011,screen:"3 h 21",glow:"#ffb86b",target:11,
  caption:"Ada Lovelace en pixels, elle qui a vu les programmes avant les ordinateurs.",tags:"#binaire #ada #pionniers",
  notice:{icon:"✦",title:"Ada a liké ta conversion",text:"« 11 = 1011. Premier programme, première classe. »"},
  art:`......########....
....############..
...####......####.
...###..####..###.
...###........###.
...####......####.
....############..
.....##########...
.......######.....
....############..
..################..
.##################.
####################
####################`}
];
BG_VARIANTS.forEach(v => { v.rows = bgRows(v.art); });
const BG_STORIES=[
 {id:"ada",name:"Ada Lovelace",short:"Ada",ini:"ADA",fact:"En 1843, ses notes sur la machine analytique de Babbage décrivent un algorithme pour calculer les nombres de Bernoulli : le premier programme publié.",plus:"Elle avait déjà compris qu’un ordinateur pourrait créer de la musique et des images, pas seulement calculer."},
 {id:"turing",name:"Alan Turing",short:"Turing",ini:"01",fact:"En 1936, il décrit une machine universelle capable de simuler n’importe quel calcul : c’est le modèle théorique de nos ordinateurs.",plus:"À Bletchley Park, il a aussi aidé à casser les codes Enigma pendant la Seconde Guerre mondiale."},
 {id:"hopper",name:"Grace Hopper",short:"Hopper",ini:"GH",fact:"En 1952, elle crée le premier compilateur, A-0 : un programme qui traduit un langage lisible par les humains en code machine.",plus:"Elle a défendu les langages proches de l’anglais, ce qui a mené à COBOL. Le mot « bug » existait déjà, mais son équipe a collé un vrai papillon de nuit dans le journal du Harvard Mark II en 1947."},
 {id:"shannon",name:"Claude Shannon",short:"Shannon",ini:"CS",fact:"En 1948, son article fonde la théorie de l’information et popularise le bit comme unité de l’information.",plus:"Dès 1937, il avait montré que les circuits à relais pouvaient réaliser la logique booléenne : le pont entre logique et électronique."},
 {id:"hamilton",name:"Margaret Hamilton",short:"Hamilton",ini:"MH",fact:"Elle a dirigé le logiciel de vol Apollo. Pendant l’alunissage d’Apollo 11, les alarmes 1201 et 1202 ont signalé un ordinateur saturé, mais ses priorités ont gardé les tâches vitales.",plus:"Elle a popularisé l’expression « génie logiciel » pour dire que programmer est une vraie discipline d’ingénieur."},
 {id:"vonneumann",name:"John von Neumann",short:"von Neumann",ini:"VN",fact:"Le rapport EDVAC de 1945 décrit l’architecture à programme enregistré : instructions et données dans la même mémoire, comme dans ton ordinateur.",plus:"Il a aussi travaillé sur la théorie des jeux et les automates cellulaires, des grilles de cellules qui évoluent selon des règles simples."},
 {id:"bug",name:"Le Bug",short:"Le Bug",ini:"BUG",fact:"Un bug, c’est un écart entre ce que le programme devrait faire et ce qu’il fait. La méthode pour le traquer : reproduire, isoler, tester une hypothèse à la fois.",plus:"Constructif : chaque bug trouvé et compris rend le programme, et le programmeur, plus solides."},
 {id:"overflow",name:"L’Overflow",short:"Overflow",ini:"255",fact:"Sur 8 bits, 255 + 1 déborde et retombe à 0 : c’est un dépassement de capacité, un overflow.",plus:"En 1996, la fusée Ariane 5 a été perdue après une conversion de nombre qui a débordé. Moralité : toujours vérifier la taille des nombres."},
 {id:"glitch",name:"Le Glitch",short:"Le Glitch",ini:"ERR",fact:"Un glitch est une erreur transitoire : un bit qui bascule tout seul, parfois sous l’effet d’une particule cosmique, ce qu’on appelle un single event upset.",plus:"La parade existe : la mémoire ECC stocke des bits de contrôle pour détecter et corriger ces erreurs."}
];
// ----- photo du K.O. : légendes et commentaires inventés, dans l'esprit des pionniers.
// Margaret Hamilton est vivante : ni légende ni commentaire en son nom, seulement une annonce du jeu.
const HANDLE = { ada: 'ada.lovelace', turing: 'turing.machine', hopper: 'grace.hopper', shannon: 'claude.shannon', vonneumann: 'von.neumann' };
const FALL = { ada: 'Vue du sol, la machine analytique est encore plus belle.', turing: 'Je ne suis pas K.O., je suis en état d’arrêt.', hopper: 'Pause technique. Le papillon a signé la photo.', shannon: 'Beaucoup d’étoiles, peu de signal.', vonneumann: 'Redémarrage en cours. Mémoire conservée.' };
const TALK = { ada: 'Belle chute. Je l’ajoute à mes notes, lettre H.', turing: 'Qui gagnera la revanche ? Indécidable. Il faut jouer.', hopper: 'J’ai trouvé le bug : il manquait une parade.', shannon: 'Information reçue : 1 bit. K.O. ou pas K.O.', vonneumann: 'Photo stockée en mémoire, juste à côté du programme.' };
const $ = i => document.getElementById(i), shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
// même tirage que le jeu principal : tout passe avant de revenir
function draw(key, list) { let bag = [], last = null; try { const s = JSON.parse(localStorage.getItem(key) || 'null'); if (s) { bag = s.bag || []; last = s.last; } } catch (e) {}
  bag = bag.filter(id => list.some(x => x.id === id)); if (!bag.length) { bag = shuffle(list.map(x => x.id)); if (bag[0] === last) bag.push(bag.shift()); }
  const id = bag.shift(); try { localStorage.setItem(key, JSON.stringify({ bag, last: id })); } catch (e) {} return list.find(x => x.id === id); }
const bin = n => n.toString(2).padStart(4, '0');
// quatre pixels d'une ligne ; le premier trou vaut si possible le nombre du post (13 pour le cœur, 10 pour la fusée…)
function holes(v, n) { const all = []; v.rows.forEach((r, y) => { for (let x = 0; x <= 18; x++) { const k = parseInt(r.slice(x, x + 4), 2); if (k > 0 && k < 15) all.push({ x, y, v: k }); } });
  const out = [], hit = shuffle(all.filter(h => h.v === v.target))[0]; if (hit) out.push(hit); for (const h of shuffle(all)) { if (out.length >= n) break; if (!out.some(o => Math.abs(o.y - h.y) < 2 || o.v === h.v)) out.push(h); } return out; }
let O = null, st = 0, V, ST, H, val, ok, likes, liked, tap = 0, timer;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function open(o) { O = o; st = o.lost ? 0 : 1; V = draw('bitclash-binargram', BG_VARIANTS); ST = draw('bitclash-binargram-stories', BG_STORIES); H = holes(V, 2); val = [0, 0]; ok = [false, false]; likes = Math.max(3, o.likes || 9); liked = false;
  $('bg').hidden = false; void $('bg').offsetWidth; $('bg').classList.add('on'); render(); }
function close() { if (!O) return; const o = O; O = null; clearTimeout(timer); $('bg').classList.remove('on'); $('bg').hidden = true; o.done(o.solo ? [ok[0] && ok[1], false] : ok.slice()); }
function notice(n) { const e = $('bgNo'); clearTimeout(timer); e.className = 'bg-notice'; if (!n) return; e.innerHTML = `<div class="nicon">${n.icon}</div><div><b>${esc(n.title)}</b><span>${esc(n.text)}</span></div>`; void e.offsetWidth; e.classList.add('show'); timer = setTimeout(() => e.classList.remove('show'), 3600); }
const head = (img, name, sub) => `<div class="bg-posthead"><div class="bg-avatar">${img}</div><div><b>${esc(name)}</b><span>${esc(sub)}</span></div></div>`;
const face = id => `<i class="tete" style="background-position:${O.ids.indexOf(id) * 20}% 0"></i>`;
function pixels() { return V.rows.map((r, y) => '<div class="bg-row">' + [...r].map((c, x) => { const k = H.findIndex(h => h.y === y && x >= h.x && x < h.x + 4); if (k < 0) return `<span class="${c === '1' ? 'on' : 'off'}">${c}</span>`; const b = val[k] >> (3 - (x - H[k].x)) & 1; return `<span class="ho h${k}${ok[k] ? ' ok' : ''} ${b ? 'on' : 'off'}">${b}</span>`; }).join('') + '</div>').join(''); }
const cur = () => O.solo ? (ok[0] ? 1 : 0) : -1;
function bits(k) { const h = H[k], p = O.solo ? 0 : k, K = p ? 'HJKL' : 'ASDF'; return `<div class="bg-try t${p}"><p>${O.solo ? '' : `<b>Joueur ${p + 1}</b> `}Ligne ${h.y + 1} : quatre pixels codés par <strong>${h.v}</strong></p><div class="bg-bits show">${[8, 4, 2, 1].map((w, j) => `<button class="bg-bit${val[k] & w ? ' on' : ''}" data-h="${k}" data-w="${w}" aria-pressed="${!!(val[k] & w)}" ${ok[k] ? 'disabled' : ''}><strong>${val[k] & w ? 1 : 0}</strong><span>${w} <kbd>${K[j]}</kbd></span></button>`).join('')}</div>${ok[k] ? `<p class="good">${bin(h.v)} = ${h.v}, réparé !</p>` : ''}</div>`; }
function render() {
  const L = O.lost, all = ok[0] && ok[1]; let post = '', step = '', next = 'Suivant';
  if (st === 0) {
    const live = L.id === 'hamilton', coms = shuffle(Object.keys(TALK).filter(i => i !== L.id && i !== O.won.id)).slice(0, 1); if (O.won.id !== 'hamilton') coms.unshift(O.won.id); O.coms = O.coms || coms;
    post = `<article class="bg-post">${head(live ? '01' : face(L.id), '@' + (live ? 'bit.clash' : HANDLE[L.id]), 'à l’instant · dans l’arène')}<div class="bg-artwrap ko" id="bgTap"><img src="assets/${L.id}-ko.webp" alt="${esc(L.nm)} est K.O."><div class="bg-bigheart" id="bgBig">♥</div></div>
      <div class="bg-actions"><button id="bgLike" class="${liked ? 'bg-liked' : ''}" aria-label="Liker" aria-pressed="${liked}">${liked ? '♥' : '♡'}</button><b>${likes.toString(2)} J’aime</b><small>= ${likes} en décimal</small></div></article>`;
    step = `<div class="bg-cap"><p>${live ? `Annonce du jeu : combat terminé, ${esc(L.nm)} peut reprendre dès la revanche.` : `<b>${HANDLE[L.id]}</b> ${esc(FALL[L.id])}`}</p>${O.coms.map(i => `<p><b>${HANDLE[i]}</b> ${esc(TALK[i])}</p>`).join('')}<small>Textes inventés, dans l’esprit des pionniers.</small></div>`;
    next = 'Voir la suite du fil';
  } else if (st === 1) {
    post = `<article class="bg-post">${head(V.avatar, V.author, 'à l’instant · image abîmée')}<div class="bg-artwrap" style="--bgGlow:${V.glow}"><div class="bg-art${all ? ' full' : ''}" id="bgArt" role="img" aria-label="${esc(V.label)} en zéros et en uns">${pixels()}</div></div><div class="bg-caption">${esc(V.caption)} <span class="tag">${esc(V.tags)}</span></div></article>`;
    step = `<h2>${all ? 'Image réparée !' : 'Le combat a cassé l’image'}</h2>${all ? `<p class="good">${O.solo ? 'Tu commences' : 'Vous commencez'} le prochain combat avec 25 % de pouvoir.</p>` : O.solo ? bits(cur()) : `<div class="two">${bits(0)}${bits(1)}</div>`}`;
    next = all ? 'Voir la story' : 'Laisser cassée';
  } else {
    post = `<article class="bg-post"><div class="bg-artwrap st" style="--storySig:${V.glow}"><div class="bg-storyname"><small>Story · ${['bug', 'overflow', 'glitch'].includes(ST.id) ? 'personnage du jeu' : 'personnage historique'}</small>${esc(ST.name)}</div><img src="assets/${ST.id}-repos.webp" alt="${esc(ST.name)}"></div></article>`;
    step = `<h2>${esc(ST.name)}</h2><p>${esc(ST.fact)}</p><details><summary>Le détail qui compte</summary><p>${esc(ST.plus)}</p></details>`; next = O.preview ? 'Fermer' : 'Retour au combat';
  }
  $('bgIn').innerHTML = `<div class="bg-l">${post}</div><section class="bg-step">${step}<div class="bg-progress">${[0, 1, 2].map(i => `<i class="${i <= st ? 'done' : ''}"></i>`).join('')}</div><div class="bg-nav"><button id="bgSkip">Passer</button><button id="bgNext">${next}</button></div></section>`;
  $('bg').dataset.st = st; const a = $('bgArt'); if (a) fit();
}
function fit() { const a = $('bgArt'); if (!a) return; const w = a.parentElement; a.style.fontSize = Math.min(w.clientWidth / 15.2, w.clientHeight / 13.8) + 'px'; }
function flip(k, w) { if (!O || st !== 1 || ok[k]) return; val[k] ^= w; O.snd('toggle', val[k] & w); if (val[k] === H[k].v) { ok[k] = true; O.snd('parry'); if (ok[0] && ok[1]) { O.snd('win'); notice(H.some(h => h.v === V.target) ? V.notice : { ...V.notice, text: `« ${H[0].v} = ${bin(H[0].v)}, propre. »` }); } } render(); const b = document.querySelector(`.bg-bit[data-h="${k}"][data-w="${w}"]`); if (b && !ok[k]) b.focus({ preventScroll: true }); else if (ok[0] && ok[1]) $('bgNext').focus({ preventScroll: true }); }
function heart(big) { if (!liked) { liked = true; likes++; O.snd('ui'); } render(); if (big !== false) { const b = $('bgBig'); void b.offsetWidth; b.classList.add('pop'); } }
function next() { if (!O) return; O.snd('ui'); if (++st > 2) { close(); return; } notice(null); render(); $('bg').querySelector('.bg-phone').scrollTop = 0; $('bgNext').focus({ preventScroll: true }); }
function init() {
  $('bg').addEventListener('click', e => { if (!O) return; const t = e.target, b = t.closest('.bg-bit'); if (b) flip(+b.dataset.h, +b.dataset.w); else if (t.closest('#bgNext')) next(); else if (t.closest('#bgSkip')) close(); else if (t.closest('#bgLike')) heart(); else if (t.closest('#bgTap')) { const n = performance.now(); if (n - tap < 400) heart(); tap = n; } });
  addEventListener('resize', fit);
  addEventListener('keydown', e => { if (!O) return; e.stopImmediatePropagation(); if (e.repeat) return; if (e.code === 'Escape') { close(); return; } if (/^(Enter|NumpadEnter)$/.test(e.code)) { e.preventDefault(); next(); return; }
    if (st === 1) { const A = ['KeyA', 'KeyS', 'KeyD', 'KeyF'].indexOf(e.code), B = ['KeyH', 'KeyJ', 'KeyK', 'KeyL'].indexOf(e.code); if (A >= 0) flip(O.solo ? cur() : 0, 8 >> A); else if (B >= 0 && !O.solo) flip(1, 8 >> B); } }, true);
}
return { init, open, close, state: () => O && { st, H, val, ok, V: V.id, S: ST.id } };
})();
