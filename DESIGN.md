# Bit Clash — Direction artistique

Ce document fixe l'identité visuelle et sonore du jeu. Toute nouvelle page, tout personnage, tout effet doit le respecter. Bit Clash appartient à la même famille que Gramm'Clash : il en reprend la palette de base, les deux typographies, les règles de lisibilité et la grammaire d'animation. Seuls changent le décor, les personnages et les effets propres au binaire.

L'arène est dessinée en SVG dans `sprites.js`. Les pionniers sont des images PNG dans le dossier `sprites/`, décrites par le manifeste `sprites/poses.js`. Leurs visages animés sont dans `sprites/visages/` (couches, rigs OpenBone) et `visages.js`. La planche de référence est `planche.html`.

## 1. L'idée

**Un duel la nuit, à l'intérieur d'un ordinateur.** L'arène est une carte mère bleu nuit parcourue de pistes dorées, comme les rues d'une ville vue d'en haut. Au centre, entre les combattants, se trouve le processeur, et sa puce luit faiblement. Deux registres lumineux encadrent la scène : leurs LED affichent des octets (01000010 = B, 01000011 = C). En haut au centre, l'horloge du système pulse une fois par seconde, et un signal carré doré s'en échappe à gauche et à droite. L'or sert d'accent : pistes, bits à 1, titres, combos, coups spéciaux, réponses justes.

Les combattants sont **les pionniers de l'informatique eux-mêmes**, dessinés en bande dessinée : Ada Lovelace, Alan Turing, Grace Hopper, Claude Shannon, Margaret Hamilton et John von Neumann. Chacun se bat avec l'objet de sa découverte (cartes perforées, ruban, relais, listings…), ce qui relie chaque combat à un morceau d'histoire. Les illustrations ont été réalisées ailleurs et fournies par l'enseignant ; le jeu les découpe et les anime, il ne les redessine pas (voir §6).

Trois exigences guident chaque choix (identiques à Gramm'Clash) :

- **Lisible au fond d'une classe**, projeté sur un écran clair ou délavé.
- **Lisible sur téléphone en portrait**, à deux joueurs face à face.
- **Jamais d'information par la seule couleur.** Toute couleur s'accompagne d'une forme, d'une icône ou d'un mot.

## 2. Palette (fixe)

Les dix premières couleurs sont celles de Gramm'Clash, avec le même code. Seuls leurs noms d'usage changent pour le décor informatique.

| Rôle | Nom | Hex | Usage |
|---|---|---|---|
| Fond profond | Nuit | `#0d0c24` | haut de l'arène, fond des panneaux |
| Fond | Violet de vitrail | `#241f52` | cartes, carte question |
| Surface | Silicium (= Pierre sombre) | `#3a3570` | bordures de panneaux, interrupteurs éteints |
| Surface claire | Gris de lune (= Pierre de lune) | `#8f8ab4` | texte secondaire sur fond sombre |
| Lumière | Lune | `#f4eed8` | texte principal, cartes perforées, ruban |
| Accent | Or | `#f2c14e` | pistes, bit à 1, focus, combo, bonne réponse (avec ✓) |
| Accent sombre | Or brûlé | `#b07d14` | ombre des éléments dorés, bord du plateau |
| Danger | Cramoisi | `#d6344f` | erreur (avec ✗ et court-circuit), vie perdue |
| Réussite | Vert-de-gris | `#36c29a` | bonne réponse (toujours avec ✓ et pulsation) |
| Encre | Encre | `#0e0b1f` | tous les contours (4 px à l'échelle du sprite) |
| Ajout Bit Clash | Carte mère | `#14295c` | milieu de l'arène (bleu nuit) |
| Ajout Bit Clash | Carte mère profonde | `#0b1636` | sol, fond des vignettes |

S'y ajoutent deux **couleurs de joueur**, qui ne dépendent pas du personnage : Cuivre `#f08a4b` pour le joueur 1 et Bleu `#4fb6ff` pour le joueur 2 (cadre du panneau, bouton Valider, étiquette).

Chaque pionnier a enfin **une couleur signature**, utilisée seulement pour ses particules, sa traînée de combo et son coup spécial, jamais pour du texte (voir §6).

### Contrastes mesurés (WCAG 2.1)

| Texte | Fond | Usage | Ratio |
|---|---|---|---|
| Lune | Nuit | texte principal | 16,5 : 1 |
| Lune | Violet | questions sur carte | 13,0 : 1 |
| Lune | Carte mère | texte posé sur l'arène | 12,0 : 1 |
| Encre | Or | boutons dorés, bit à 1 | 11,5 : 1 |
| Or | Nuit | bannières, combo | 11,4 : 1 |
| Or | Carte mère | bit à 1 sur l'arène | 8,3 : 1 |
| Gris de lune | Violet | texte secondaire | 4,6 : 1 |
| Vert-de-gris | Nuit | ✓ réussite | 8,5 : 1 |
| Cramoisi | Nuit | ✗ erreur | 4,1 : 1 (grand texte et icônes seulement) |
| Encre | Lune | bulles de réplique | 16,6 : 1 |
| Encre | Cuivre `#f08a4b` | bouton Valider du joueur 1 | 7,8 : 1 |
| Encre | Bleu `#4fb6ff` | bouton Valider du joueur 2 | 8,7 : 1 |

Règles : jamais de texte or sur Gris de lune (1,9 : 1) ; le cramoisi ne porte jamais de petit texte ; une LED allumée est à la fois pleine, dorée et entourée d'un halo, une LED éteinte est vide et sombre.

## 3. Typographie (deux familles, comme Gramm'Clash)

- **Display — Cinzel** (900 et 700). Pour : titre du jeu, noms des combattants, bannières (« K.O. », « Boss »), numéros de combo. Toujours en capitales, interlettrage +2 %.
- **Lecture — Atkinson Hyperlegible** (400 et 700). Pour : questions, bits, nombres, réponses, règles, menus, bulles. Elle distingue nettement 0 et O, ainsi que 1, l et I : c'est essentiel pour lire du binaire et de l'hexadécimal de loin.

Les bits et les nombres sont toujours en Atkinson Hyperlegible 700, jamais en Cinzel (dont les chiffres sont décoratifs).

| Élément | Taille (téléphone → projection, via `clamp`) |
|---|---|
| Titre du jeu | 40 → 72 px |
| Bannière | 44 → 96 px |
| Nombre de la question | 40 → 84 px, gras |
| Consigne | 18 → 24 px |
| Bits (interrupteurs) | 24 → 44 px |
| Réponses | 16 → 24 px |
| Bulles | 13 → 18 px |
| Plancher absolu | 13 px |

## 4. Espacements, rayons, traits

Identiques à Gramm'Clash.

- Espacements : multiples de 4 — `4, 8, 12, 16, 24, 32, 48`.
- Rayons : `8` (touches, étiquettes), `14` (boutons, interrupteurs, réponses), `22` (cartes, panneaux).
- Contours : 4 px d'encre pour tout ce qui est illustré ; 2 à 3 px pour l'interface.
- Ombres : une seule ombre « portée de BD », décalée de 0 × 6 px, opaque, Encre à 60 %. Pas de flou mou sur l'interface.
- Cibles tactiles : 48 px minimum.

## 5. Décor

Couches, de l'arrière vers l'avant (repère SVG 1200 × 560, cadrage `xMidYMax slice`) :

1. Dégradé Nuit → Carte mère → Carte mère profonde, avec une trame de vias (petits points).
2. Pistes dorées à angles droits et à 45°, terminées par des pastilles, qui convergent vers le processeur. En animation complète, quatre impulsions lumineuses circulent lentement le long des pistes.
3. Halo d'horloge en haut au centre, derrière le chronomètre : il pulse une fois par seconde. Un signal carré doré part à gauche et à droite.
4. Deux cônes de projecteur dorés depuis les coins hauts (signature commune avec Gramm'Clash).
5. Processeur central, entre les combattants : boîtier sombre à broches dorées, puce qui luit.
6. Deux registres lumineux (R0, R1), barrettes verticales à 8 LED, placés à l'intérieur du cadre 16:9. Pendant le jeu, ils peuvent afficher les bits de la question (étape 2).
7. Sol : la carte en perspective, bord avant en Or brûlé, puis une rangée de contacts dorés de connecteur (le « plateau »).

Le décor ne bouge pas, sauf les impulsions, le halo d'horloge et l'entrée des boss. En animations réduites, tout est immobile.

## 6. Personnages

### Les pionniers et les boss dessinés

Style des illustrations : bande dessinée contemporaine, contours d'encre épais, aplats et ombrages francs, couleurs saturées, visages très expressifs (bouche ouverte à l'attaque, grimace au coup reçu, yeux en spirale et étoiles au K.O.). Chaque personnage est reconnaissable de loin à sa silhouette et à sa couleur dominante, même en projection.

Chaque personnage a **quatre poses**, dans cet ordre sur les planches d'origine : repos, attaque, touché, K.O. Le K.O. est une chute comique (assis, étourdi, fondu, effondré en blocs), jamais une humiliation.

Les trois boss sont des créatures originales, dessinées dans le même style :

- **Le Bug** : papillon de nuit géant et poilu, ailes dorées gravées de pistes de circuit et rapiécées au ruban adhésif. Il charge avec un trombone doré.
- **L'Overflow** : créature dorée et luisante, ceinture de quatre registres, couronne de pixels qui s'échappent de sa tête. Il crache un flot de pixels ; au K.O., il fond en flaque.
- **Le Glitch** : silhouette noire en pixels corrompus magenta et cyan, contour blanc, un œil cyan. Il lance un cube de données ; au K.O., il s'effondre en tas de blocs.

### Fichiers

- Une image par pose, PNG à fond transparent, dans `sprites/`, nommée `<personnage>-<pose>.png` : `ada-repos.png`, `ada-attaque.png`, `ada-touche.png`, `ada-ko.png`. Identifiants : `ada`, `turing`, `hopper`, `shannon`, `hamilton`, `vonneumann`, `bug`, `overflow`, `glitch`.
- Échelle commune : le corps d'un pionnier au repos mesure 480 px de haut. Les boss sont un peu plus grands : Le Bug 500 px (ailes comprises), Le Glitch 520 px, l'Overflow 600 px (couronne de pixels comprise). Les poses d'attaque sont plus larges parce que l'objet lancé dépasse (jusqu'à 809 px pour le flot de pixels de l'Overflow).
- Poids : 14 à 70 Ko par fichier (palette de 200 couleurs), environ 1,3 Mo pour les 36 fichiers. Un combat ne charge que les huit poses de ses deux combattants (250 à 350 Ko), préchargées au lancement pour que les poses changent sans clignoter.
- Le manifeste `sprites/poses.js` donne pour chaque pose la taille et le point d'ancrage (`ax` = milieu du corps, `ay` = pieds). Le jeu place l'image dans le repère de Gramm'Clash, boîte 260 × 280 avec le sol à y = 262, tournée vers la droite. Les poses se remplacent donc l'une par l'autre sans que le personnage saute.
- Le combattant de droite est montré en miroir. Les dessins ne contiennent aucun texte, rien ne devient illisible.
- Découpe : couleur du fond relevée sur les bords, suppression du fond par zones connectées (y compris les trous fermés entre bras et corps), bord adouci et décontaminé, puis séparation des quatre poses ; les petits morceaux (cartes, feuilles, étoiles, éclairs, pixels) sont rattachés à la bonne pose. Pour l'Overflow, dont les halos lumineux relient les poses entre elles, la séparation se fait par des coupes verticales, puis chaque halo rejoint la pose la plus proche.

### Visages animés (rig OpenBone)

Les neuf personnages, pionniers, coachs et boss, ont un visage vivant posé sur leur portrait (pose repos). Les poses attaque, touché et K.O. gardent les visages dessinés, déjà très expressifs.

**Couches**, à la même vue et à la même échelle que le portrait (`sprites/visages/<id>/`) :

| Couche | Fichier | Rôle |
|---|---|---|
| Tête sans yeux ni bouche | `tete.png` | le visage du portrait, traits effacés et peau reconstituée ; seuls les pixels opaques du portrait, pour se poser exactement dessus |
| Blancs | `blanc-g.png`, `blanc-d.png` | le blanc de chaque œil |
| Pupilles | `pupille-g.png`, `pupille-d.png` | iris, pupille, reflet ; elles restent dans le blanc grâce à un détourage |
| Contours | `contour-g.png`, `contour-d.png` | trait de cils, par-dessus la pupille |
| Paupières | `paupiere-leger-*`, `paupiere-mi-*`, `paupiere-fermee-*` | légère (repos des pionniers), mi-close (repos du Bug, de l'Overflow et de von Neumann), fermée (clignement, soulagement) |
| Sourcils | `sourcil-g.png`, `sourcil-d.png` | tournent avec le stress (inquiets), montent dans la panique et le soulagement |
| Bouches | `bouche-fermee.png`, `bouche-parole.png`, `bouche-panique.png` | fermée, parole (en alternance avec fermée), panique |
| Lunettes | `lunettes.png` | Grace Hopper et Margaret Hamilton : la monture repasse au-dessus des yeux et des sourcils |

Les couches dessinées sont à 2x pour rester nettes ; la tête est à 1x, comme le portrait. Les PNG sont à palette (160 couleurs) : environ 160 Ko pour les neuf visages. Le Glitch garde son style en pixels (œil cyan en blocs, pupille en blocs blancs, paupières en blocs noirs, bouches en blocs magenta) et un rendu sans lissage.

Planche en couches de chaque personnage : `sprites/visages/<id>-planche.png` (portrait, tête sans yeux ni bouche, chaque couche, puis les états rendus par le rig).

**Rig** : un fichier OpenBone par personnage (`sprites/visages/<id>.obone`, format ouvert, licence MIT, éditeur et runtime gratuits). Os `tete` > `oeil-g/d` > `pupille-g/d`, `sourcil-g/d`, `bouche`. Machine à états « visage » à deux couches (yeux, bouche) :

| Entrée | Type | Effet |
|---|---|---|
| `regardX`, `regardY` | nombre −1 à 1 | les pupilles bougent dans le blanc de l'œil |
| `cligne` | déclencheur | clignement (légère → mi-close → fermée → retour), 0,2 s |
| `parle` | oui/non | la bouche alterne parole et fermée |
| `stress` | nombre 0 à 1 | sourcils inquiets et pupilles plus petites ; dès 0,7 les yeux s'ouvrent grand ; dès 0,75 bouche de panique et visage qui tremble |
| `soulage` | oui/non | yeux fermés, sourcils hauts, la tête se pose doucement |

**Dans le jeu** (`visages.js`, runtime OpenBone embarqué `sprites/visages/openbone.min.js`, 91 Ko) :

- Clignements au hasard toutes les 1,8 à 5,6 s (plus souvent sous stress), petites saccades du regard.
- Regard : vers la carte question pendant qu'on répond, vers l'adversaire le reste du temps ; sur les cartes d'annonce et de coach, vers l'élève.
- Parole : pendant chaque bulle, 55 ms par caractère (entre 0,9 et 2,6 s). Le boss parle pendant son entrée, le coach pendant l'apparition de sa carte, l'adversaire annoncé pendant sa réplique d'entrée.
- Stress : selon la vie (à partir de 55 %, maximal vers 10 %) et selon le temps qui reste pour répondre (les 40 derniers pour cent du temps). En solo et au tournoi, l'adversaire ne stresse que pour sa vie.
- Soulagement : le vainqueur ferme les yeux et souffle au K.O.
- Animations réduites : pas de saccades, et le stress s'arrête avant la panique (pas de tremblement).
- 30 images par seconde au plus, seulement pour les visages affichés. Sans le runtime, le portrait s'affiche tel quel.

**Margaret Hamilton** est vivante : son rig n'a qu'une bouche fermée et neutre, ni parole, ni stress, ni panique, ni soulagement. Elle cligne des yeux et regarde, rien de plus.

### Roster

| Personnage | Dates | Compétence | Dans le dessin | Coup spécial (combo ×5) | Signature | Rôle |
|---|---|---|---|---|---|---|
| Ada Lovelace | 1815–1852 | Décimal → binaire | robe rouge brodée d'or, éventail de cartes perforées | pluie de cartes perforées | `#ff5d6c` | combattante |
| Alan Turing | 1912–1954 | Binaire → décimal | costume de tweed, bobine de ruban | ruban infini | `#f4e3b5` | combattant, adversaire en solo |
| Grace Hopper | 1906–1992 | Hexadécimal | uniforme de la marine, bocal avec le papillon de nuit du Mark II (1947), cartes | compilation éclair (pluie de chiffres hexadécimaux) | `#8fb8ff` | combattante |
| Le Bug | — | Mélange : décimal, binaire, hexadécimal | papillon de nuit géant, trombone | — | `#d9a441` | mini-boss du tournoi |
| Claude Shannon | 1916–2001 | Portes logiques (ET, OU, OU exclusif, NON) | panneau de relais, éclairs | court-circuit (éclairs) | `#ffe066` | combattant |
| Margaret Hamilton | née en 1936 | Addition binaire | robe turquoise, pile des listings d'Apollo | pile de listings (pluie de feuilles) | `#2ec4c4` | combattante |
| John von Neumann | 1903–1957 | Programme sur un registre | plan d'architecture, processeur et cubes de mémoire | mémoire partagée (pluie de cubes) | `#5fd0ff` | boss du niveau Difficile, et combattant au choix |
| L'Overflow | — | Débordement | créature dorée, ceinture de registres | — | `#ffd23f` | boss final |
| Le Glitch | — | Bit de parité | pixels corrompus, cube de données | — | `#c43cff` | boss secret |

Les six pionniers peuvent être choisis par les joueurs, dans tous les modes. Deux joueurs ne prennent jamais le même pionnier : en duel, choisir celui de l'autre échange les deux ; au tournoi, si l'adversaire est ton propre pionnier, tu combats avec Ada (ou Turing contre Ada). Les boss ne se choisissent pas.

Les boss (Le Bug, l'Overflow, Le Glitch) ne reprennent ni le nom, ni l'apparence, ni les répliques d'un personnage de film, de série ou de jeu vidéo existant.

### Tournoi et échelle des boss

Mode « Tournoi · solo ». L'échelle se lit de gauche à droite, avec un portrait par combat :

| Niveau | Ordre |
|---|---|
| Normal | Ada Lovelace, Alan Turing, Grace Hopper, **Le Bug** (mini-boss), Claude Shannon, Margaret Hamilton, **L'Overflow** (boss final), **Le Glitch** (boss secret) |
| Difficile | idem, avec **John von Neumann** (boss du niveau Difficile) avant l'Overflow ; portes et additions sur 8 bits, temps réduit de 15 % |

- Portraits : battu (✓), prochain (cadre doré), à venir (silhouette noire). Le boss secret reste « ??? » tant qu'il est verrouillé. On peut rejouer n'importe quel combat déjà ouvert en touchant son portrait.
- Carte d'annonce du combat choisi : portrait, rôle, compétence, réplique d'entrée avec sa mention, carte d'histoire.
- Entrée des boss : écran noir, un projecteur, le boss au repos, son rôle, son nom en Cinzel, sa réplique d'entrée, son motif musical (2,5 s).
- Les boss frappent plus fort (25 au lieu de 20) et encaissent moins (Le Bug 80 %, Le Glitch et von Neumann 70 %, l'Overflow 60 % des dégâts).
- L'Overflow commence sur 4 bits ; à mi-vie, il passe en 8 bits (bannière « L'Overflow passe en 8 bits ! »).
- Le Bug se pose sur un interrupteur : le poids de cette colonne est remplacé par « ? ».
- Le Glitch fait trembler la carte question une fois toutes les 2,7 s (moins de 3 fois par seconde).
- Boss secret : il se débloque en battant l'Overflow avec au moins la moitié de sa vie.
- Entre deux combats : bilan, échelle, puis la carte du prochain adversaire avec le conseil de son coach (ou, pour Margaret Hamilton, sa carte d'histoire seule). Après une défaite, le conseil vient de l'adversaire qui a gagné.
- Progression gardée sur l'appareil seulement (clé `bitclash`), séparément pour chaque niveau. « Recommencer le tournoi » efface le niveau affiché, après une seconde confirmation.

| Combat | Questions |
|---|---|
| Ada Lovelace | décimal → binaire (interrupteurs) |
| Alan Turing | binaire → décimal (4 réponses) |
| Grace Hopper | hexadécimal → binaire (interrupteurs) ou binaire → hexadécimal (4 réponses) |
| Le Bug | mélange des trois |
| Claude Shannon | A ET B, A OU B, A OU exclusif B, NON A, bit par bit (interrupteurs) |
| Margaret Hamilton | addition binaire sans débordement (interrupteurs) |
| John von Neumann | petit programme sur un registre de 8 bits : ajoute, soustrais, décale à gauche, décale à droite (interrupteurs) |
| L'Overflow | « ça tient ou ça déborde ? » (2 réponses) ; « que garde le registre ? » (interrupteurs) |
| Le Glitch | parité paire : bit de parité à ajouter (2 réponses) ; message corrompu parmi quatre (4 réponses) |

## 7. Animation et retour

Règle d'or (identique à Gramm'Clash) : **une conséquence visible en moins de 300 ms, puis la règle se lit au calme.**

| Événement | Séquence | Durée |
|---|---|---|
| Bonne réponse | gel d'impact 70 ms → bond de l'attaquant → recul de l'adversaire en écrasement-étirement → explosion de 0 et de 1 (couleur signature) → barre de vie : segment blanc qui fond avec retard → bulle de réplique → décomposition qui monte du bas | 0 → 1 200 ms |
| Mauvaise réponse | secousse d'écran 150 ms → trébuchement → l'option choisie fait un court-circuit (✗) → la bonne pulse (✓) → réplique de l'adversaire → la question s'envole vers « À revoir » | 0 → 1 000 ms |
| Combo ×2, ×3 | traînée lumineuse derrière l'attaquant, note qui monte d'un demi-ton | — |
| Combo ×5 | coup spécial du combattant, plein écran, 900 ms | — |
| Boss | noir, un projecteur, le boss au repos, rôle, nom en Cinzel 96 px, réplique d'entrée, motif musical propre | 2 500 ms |
| K.O. | chute comique, pluie de bits, puis bilan « À revoir » | 1 800 ms |

Interrupteurs : chaque bit est un interrupteur à bascule. Le levier bascule en 120 ms et la LED au-dessus s'allume (pleine et dorée, avec halo) ou s'éteint (vide). La retenue se voit : quand on additionne ou qu'on compte, une étincelle « +1 » saute de colonne en colonne vers la gauche, une colonne toutes les 150 ms.

Courbes : départs vifs (`cubic-bezier(.2,.8,.2,1)`), retours souples. Rien ne clignote plus de 3 fois par seconde.

Réglages joueur, mémorisés : **Son** oui/non, **Vibration** oui/non (téléphones compatibles), **Animations réduites** oui/non. Par défaut, ce dernier suit `prefers-reduced-motion`. En mode réduit : pas de secousse, pas de gel, pas de particules, pas d'impulsions sur les pistes. Les états restent visibles par icônes et textes.

## 8. Son

Sons courts (moins de 400 ms), synthétisés, désactivables : bascule d'interrupteur, frappe, erreur (court-circuit), combo (note qui monte), K.O., entrée de boss. Chaque boss a un motif musical distinct.

Voix : emplacements prévus pour des répliques enregistrées plus tard, avec le nom de fichier `voix/<combattant>-<évènement>-<n>.mp3` (évènements : `reussite`, `faute`, `combo`, `defaite`, `entree`). Si le fichier manque, le jeu affiche seulement la bulle.

## 9. Répliques et coachs

- Le ton est piquant et mordant, mais scolaire : **on se moque de l'erreur, jamais de l'élève**.
- Les pionniers sont des personnes réelles. Tout ce qu'on leur fait dire est inventé et signalé comme tel : « réplique inventée, dans l'esprit de … ». Aucune phrase n'est présentée comme une citation réelle.
- Entre les combats, un coach donne un conseil sous la forme « Le coach Turing te souffle : … », toujours suivi de la mention « réplique inventée, dans l'esprit de ». Aucune réplique n'est présentée comme une citation réelle.
- Pour une personne vivante (Margaret Hamilton), pas de réplique inventée : ses bulles en combat sont des annonces neutres du jeu, dans une bulle sombre bordée de vert-de-gris marquée « Annonce du jeu » et sans guillemets ; entre les combats, elle n'a pas de conseil de coach, seulement sa carte d'histoire.
- Les répliques des boss sont signalées « Réplique du jeu ».
- Banque de répliques : entrée, il marque, il encaisse, K.O., coach, pour les neuf personnages (fichier de l'enseignant). En solo et au tournoi, l'adversaire chambre quand il frappe (après une erreur) et salue la bonne réponse quand il encaisse ; le pionnier du joueur parle à l'entrée et au K.O.
- Répliques d'erreurs reconnues : retenue oubliée (l'élève a fait l'addition sans retenue), débordement, zéro de tête perdu (le nombre est décalé vers la gauche). Elles remplacent alors la réplique habituelle.
- Chaque carte d'histoire tient en deux lignes et donne un fait exact et daté.

## 10. Pédagogie visible

- **La règle passe avant le spectacle** : la décomposition (par exemple 13 = 8 + 4 + 1 → 1101) reste lisible, sans effet par-dessus.
- **Prédiction** : avant les réponses, l'élève estime l'ordre de grandeur (« plus ou moins que 128 ? ») et choisit les puissances de 2 utiles.
- **Indice gradué** : trois niveaux, jamais le résultat. Chaque indice coûte du combo.
- **Transfert** : variantes dans d'autres contextes (adresse IP, couleur RVB, ASCII, taille de fichier), étiquetées « Transfert ».
- **Pièges assumés** : annoncés (zéros de tête, retenue oubliée, débordement sur 4 bits) ; si l'élève tombe dedans, pas de moquerie.
- **Journal de bord enseignant** : par compétence précise, exportable, données uniquement sur l'appareil.
- **Erreurs** : visibles mais jamais humiliantes.

## 11. Ce qui ne change pas

La refonte conserve tout ce qui existe : les modes (Duel 1 clavier, Même écran tactile, En ligne 2 appareils par relais, Solo, Tournoi solo), les tailles (4 et 8 bits), les questions (décimal → binaire, binaire → décimal, mélange), l'aide (poids affichés ou cachés), les noms des joueurs, les touches du clavier, les personnages vivants (animations continues, bulles de répliques) et la clé de sauvegarde `bitclash`. L'étape 3 ajoute le mode Tournoi et le choix des pionniers sans rien retirer.
