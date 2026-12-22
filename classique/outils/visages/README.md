# Outils des visages animés

Ces scripts fabriquent les visages animés de Bit Clash à partir des portraits (`sprites/<id>-repos.png`).
Rien ici n'est chargé par le jeu : ils servent seulement à refaire les couches ou les rigs.

1. `spec.py` : le repérage de chaque visage en pixels du portrait (yeux, sourcils, bouche, zones à effacer, lunettes).
2. `layers.py` : la tête sans yeux ni bouche (traits effacés puis peau reconstituée) et les couches dessinées à 2x
   (blancs, contours, pupilles, paupières légère, mi-close et fermée, sourcils, bouches fermée, parole et panique).
   `python3 layers.py ../../sprites travail`
3. `build_rig.mjs` : un rig OpenBone par personnage (`travail/<id>.obone`) : os, slots, détourage des pupilles,
   animations, machine à états « visage » et liaisons. `node build_rig.mjs travail ada turing …`
4. `pack.py` : copie les couches dans `sprites/visages/` (PNG à palette, légers pour les téléphones) et écrit `rigs.js`.
   `python3 pack.py travail ../../sprites/visages`
5. `render_states.mjs` puis `sheets.py` : rendent chaque état avec le runtime OpenBone et dessinent la planche en couches
   `sprites/visages/<id>-planche.png`.
6. `bundle_runtime.mjs` (avec `entry.mjs`) : regroupe le runtime OpenBone (cœur allégé, runtime, rendu Canvas 2D) dans
   `sprites/visages/openbone.min.js`. `node bundle_runtime.mjs ../../sprites/visages/openbone.min.js`

Dépendances : Python 3 avec numpy, opencv-python, Pillow et cairocffi ; Node 20 ou plus avec les paquets de `package.json`.

OpenBone : https://github.com/UXCentury/open-bone, licence MIT, © UX Century and OpenBone contributors.
Les fichiers `.obone` s'ouvrent aussi dans l'éditeur OpenBone pour retoucher un rig à la main.
