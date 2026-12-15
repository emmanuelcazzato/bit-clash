# Bit Clash — Direction artistique

Ce document fixe l'identité visuelle et sonore du jeu. Toute nouvelle page, tout personnage, tout effet doit le respecter. Bit Clash appartient à la même famille que Gramm'Clash : il en reprend la palette de base, les deux typographies, les règles de lisibilité et la grammaire d'animation. Seuls changent le décor, les personnages et les effets propres au binaire.

L'arène est dessinée en SVG dans `sprites.js`. Les pionniers sont des images PNG dans le dossier `sprites/`, décrites par le manifeste `sprites/poses.js`. La planche de référence est `planche.html`.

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

### Les pionniers dessinés

Style des illustrations : bande dessinée contemporaine, contours d'encre épais, aplats et ombrages francs, couleurs saturées, visages très expressifs (bouche ouverte à l'attaque, grimace au coup reçu, yeux en spirale et étoiles au K.O.). Chaque pionnier est reconnaissable de loin à sa silhouette et à sa couleur dominante, même en projection.

Chaque pionnier a **quatre poses**, dans cet ordre sur les planches d'origine : repos, attaque, touché, K.O. Le K.O. est une chute comique (assis, étourdi), jamais une humiliation.

### Fichiers

- Une image par pose, PNG à fond transparent, dans `sprites/`, nommée `<pionnier>-<pose>.png` : `ada-repos.png`, `ada-attaque.png`, `ada-touche.png`, `ada-ko.png`. Identifiants : `ada`, `turing`, `hopper`, `shannon`, `hamilton`, `vonneumann`.
- Échelle commune : le corps au repos mesure 480 px de haut pour tous. Les poses d'attaque sont plus larges (jusqu'à 544 px) parce que l'objet lancé dépasse.
- Poids : 17 à 48 Ko par fichier (palette de 200 couleurs), environ 770 Ko pour les 24 fichiers. Un duel ne charge que les huit poses de ses deux combattants (environ 250 Ko), préchargées au lancement pour que les poses changent sans clignoter.
- Le manifeste `sprites/poses.js` donne pour chaque pose la taille et le point d'ancrage (`ax` = milieu du corps, `ay` = pieds). Le jeu place l'image dans le repère de Gramm'Clash, boîte 260 × 280 avec le sol à y = 262, tournée vers la droite. Les poses se remplacent donc l'une par l'autre sans que le personnage saute.
- Le combattant de droite est montré en miroir. Les dessins ne contiennent aucun texte, rien ne devient illisible.
- Découpe : couleur du fond relevée sur les bords, suppression du fond par zones connectées (y compris les trous fermés entre bras et corps), bord adouci et décontaminé, puis séparation des quatre poses ; les petits morceaux (cartes, feuilles, étoiles, éclairs) sont rattachés à la pose la plus proche.

### Roster

| Pionnier | Dates | Compétence | Dans le dessin | Coup spécial (combo ×5) | Signature | Rôle |
|---|---|---|---|---|---|---|
| Ada Lovelace | 1815–1852 | Décimal → binaire | robe rouge brodée d'or, éventail de cartes perforées | pluie de cartes perforées | `#ff5d6c` | combattante, joueur 1 |
| Alan Turing | 1912–1954 | Binaire → décimal | costume de tweed, bobine de ruban | ruban infini | `#f4e3b5` | combattant, joueur 2 et adversaire en solo |
| Grace Hopper | 1906–1992 | Hexadécimal | uniforme de la marine, bocal avec le papillon de nuit du Mark II (1947), cartes | à concevoir, étape 3 | `#8fb8ff` | combattante, étape 3 |
| Claude Shannon | 1916–2001 | Portes logiques | panneau de relais, éclairs | à concevoir, étape 3 | `#ffe066` | combattant, étape 3 |
| Margaret Hamilton | née en 1936 | Addition et débordement | robe turquoise, pile des listings d'Apollo | à concevoir, étape 3 | `#2ec4c4` | combattante, étape 3 |
| John von Neumann | 1903–1957 | Tout le programme | plan d'architecture, processeur et cubes de mémoire | à concevoir, étape 3 | `#5fd0ff` | boss du niveau Difficile, étape 3 |
| Le Bug | — | Mélange | papillon de nuit géant | — | — | mini-boss, étape 3 |
| L'Overflow | — | Débordement | — | — | — | boss final, étape 3 |
| Boss secret | — | débloqué après l'Overflow | personnage entièrement original | — | — | étape 3 |

Les boss non humains (Le Bug, l'Overflow, le boss secret) sont des créatures originales. Ils ne reprennent ni le nom, ni l'apparence, ni les répliques d'un personnage de film, de série ou de jeu vidéo existant.

## 7. Animation et retour

Règle d'or (identique à Gramm'Clash) : **une conséquence visible en moins de 300 ms, puis la règle se lit au calme.**

| Événement | Séquence | Durée |
|---|---|---|
| Bonne réponse | gel d'impact 70 ms → bond de l'attaquant → recul de l'adversaire en écrasement-étirement → explosion de 0 et de 1 (couleur signature) → barre de vie : segment blanc qui fond avec retard → bulle de réplique → décomposition qui monte du bas | 0 → 1 200 ms |
| Mauvaise réponse | secousse d'écran 150 ms → trébuchement → l'option choisie fait un court-circuit (✗) → la bonne pulse (✓) → réplique de l'adversaire → la question s'envole vers « À revoir » | 0 → 1 000 ms |
| Combo ×2, ×3 | traînée lumineuse derrière l'attaquant, note qui monte d'un demi-ton | — |
| Combo ×5 | coup spécial du combattant, plein écran, 900 ms | — |
| Boss | noir, un projecteur, nom en Cinzel 96 px, réplique d'entrée, motif musical propre | 2 500 ms |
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
- Pour une personne vivante (Margaret Hamilton), pas de réplique inventée : ses bulles en combat sont des annonces neutres du jeu (« Retenue oubliée ! »), et sa carte de coach donne un fait vérifiable sur son travail.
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

La refonte conserve tout ce qui existe : les modes (Duel 1 clavier, Même écran tactile, En ligne 2 téléphones, Solo), les tailles (4 et 8 bits), les questions (décimal → binaire, binaire → décimal, mélange), l'aide (poids affichés ou cachés), les noms des joueurs, les touches du clavier et la clé de sauvegarde `bitclash`.
