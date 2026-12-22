# Bit Clash

Un jeu de combat arcade pour s'entraîner aux conversions binaires en classe : chaque réponse juste fait frapper ton pionnier de l'informatique.

**Jouer en ligne : https://emmanuelcazzato.github.io/bit-clash/** (en 3D)

Première version du jeu, toujours jouable : https://emmanuelcazzato.github.io/bit-clash/classique/

## Direction artistique (même famille que Gramm'Clash)

Un duel la nuit à l'intérieur d'un ordinateur : carte mère bleu nuit, pistes dorées, registres lumineux, horloge qui pulse. Les combattants sont les pionniers de l'informatique dessinés en bande dessinée, quatre poses chacun (repos, attaque, touché, K.O.) : **Ada Lovelace**, **Alan Turing**, **Grace Hopper**, **Claude Shannon**, **Margaret Hamilton** et **John von Neumann**. Trois boss originaux les accompagnent dans le tournoi : **Le Bug**, **l'Overflow** et **Le Glitch**. Tous ont un visage animé : ils clignent des yeux, regardent, parlent pendant leurs bulles, stressent quand leur vie ou le temps baisse, et soufflent de soulagement quand ils gagnent.

- Règles visuelles et sonores : [DESIGN.md](DESIGN.md)
- Planche de style : https://emmanuelcazzato.github.io/bit-clash/classique/planche.html
- Arène : `sprites.js` (SVG)
- Personnages : `sprites/` (PNG transparents, un fichier par pose, par exemple `ada-repos.png` ou `glitch-ko.png`) et leur manifeste `sprites/poses.js`
- Visages animés : `sprites/visages/` (couches, planche en couches `<id>-planche.png`, rigs OpenBone `<id>.obone`), `visages.js` ; outils de fabrication dans `outils/visages/`

## Avancement

- **Étape 1, direction artistique** : validée, corrigée avec les pionniers dessinés.
- **Étape 2, retour et interrupteurs** : chaque bit est un interrupteur à bascule avec sa LED ; la retenue saute visiblement d'une colonne à l'autre ; gel d'impact, bond, recul en écrasement-étirement, explosion de 0 et de 1, barre de vie avec segment blanc retardé ; combo et coup spécial (pluie de cartes perforées pour Ada, ruban infini pour Turing) ; secousse et trébuchement en cas d'erreur, la question s'envole vers « À revoir » ; K.O. avec pluie de bits et bilan des questions à revoir. Menu Confort : son, vibration, animations réduites.
- **Étape 3, roster et boss** : mode Tournoi solo avec échelle de boss (Le Bug en mini-boss, von Neumann en boss du niveau Difficile, l'Overflow en boss final, Le Glitch en boss secret), entrée des boss, une compétence par adversaire (hexadécimal, portes logiques, addition, débordement, programme, parité), choix du pionnier dans tous les modes, banque de répliques des neuf personnages, conseils de coach et cartes d'histoire entre les combats.
- **Visages animés** : visages en couches et rig OpenBone pour les neuf personnages (clignement, regard, parole sur les bulles, stress selon la vie et le temps, soulagement en victoire ; Margaret Hamilton reste neutre).
- **Étape 4, pédagogie** : à venir.

## Le jeu en 3D

Les six pionniers au choix dans une arène 3D (Three.js, licence MIT) : https://emmanuelcazzato.github.io/bit-clash/

- Chaque bit allumé part en projectile, les gros poids frappent plus fort. Coup rapide sur 4 bits, coup lourd sur 8 bits.
- L'adversaire pare en lisant un nombre binaire ; très vite, il renvoie le coup.
- Un pouvoir par pionnier : pluie de cartes (Ada), ruban infini (Turing), débogage (Hopper), court-circuit (Shannon), reprise automatique (Hamilton), mémoire partagée (von Neumann).
- Répliques inventées, dans l'esprit des pionniers ; Margaret Hamilton étant vivante, ses bulles sont des annonces neutres du jeu.
- Interlude Binargram avant la revanche : photo du K.O., image en 0 et 1 à réparer (25 % de pouvoir au combat suivant), story d'un personnage.
- Solo, 2 joueurs sur un clavier ou un écran tactile, ou en ligne sur 2 appareils (code de 4 lettres, QR code ou lien).
- En ligne : quatre relais MQTT publics utilisés en même temps, le premier qui répond suffit. Ces relais sont publics : prendre un pseudo. Code QR : qrcode-generator, Kazuhiko Arase, licence MIT.
- Tout est à la racine du dépôt.

## Modes

- **Duel · 1 clavier** : deux joueurs sur un seul clavier, idéal au tableau. La souris reste libre pour l'enseignant·e (bonus d'équipe, par exemple pour la classe qui répond sur ardoise).
- **Même écran · tactile** : deux joueurs face à face sur un seul téléphone ou une tablette posé à plat entre eux. En mode portrait, la moitié du haut est retournée pour le joueur d'en face.
- **En ligne · 2 appareils** : chacun sur son téléphone, sa tablette ou son ordinateur. L'un crée la partie et donne son code de 4 lettres, l'autre le tape et rejoint. L'hôte choisit les réglages ; chacun choisit son pionnier.
- **Solo** : un·e élève contre Alan Turing (ou contre Ada Lovelace si on a choisi Turing), au toucher, à la souris ou au clavier. Si on se trompe ou si le temps s'écoule, l'adversaire frappe.
- **Tournoi · solo** : une échelle de combats, un adversaire par compétence, puis les boss. Niveau Normal ou Difficile (avec John von Neumann). La progression reste sur l'appareil ; on peut rejouer tout combat déjà ouvert.

### Le tournoi

| Combat | Compétence |
|---|---|
| Ada Lovelace | décimal → binaire |
| Alan Turing | binaire → décimal |
| Grace Hopper | hexadécimal ↔ binaire |
| Le Bug, mini-boss | mélange des trois, et il cache le poids d'une colonne |
| Claude Shannon | portes logiques ET, OU, OU exclusif, NON |
| Margaret Hamilton | addition binaire avec retenues |
| John von Neumann, boss du niveau Difficile | petit programme sur un registre (ajoute, soustrais, décale) |
| L'Overflow, boss final | débordement : ça tient ou ça déborde, que garde le registre ; passe de 4 à 8 bits à mi-vie |
| Le Glitch, boss secret | bit de parité, message corrompu ; débloqué en battant l'Overflow avec au moins la moitié de sa vie |

Les répliques des pionniers sont inventées pour le jeu, dans l'esprit de leurs travaux, et signalées comme telles. Margaret Hamilton étant vivante, ses bulles sont des annonces neutres du jeu et sa carte ne donne qu'un fait vérifiable.

## Commandes en duel clavier

|                         | Joueur 1 | Joueur 2 |
|-------------------------|----------|----------|
| Bits (4 bits)           | A S D F  | H J K L  |
| Bits en plus (8 bits)   | Q W E R  | U I O P  |
| Valider                 | Espace   | Entrée   |

En « binaire → décimal », on tape directement la touche de la bonne réponse. Une erreur étourdit 2 secondes.

Échap : menu · M : son · R : revanche (au tournoi, Entrée lance le combat suivant)

Menu Confort : son oui/non, vibration oui/non (téléphones compatibles), animations réduites oui/non (par défaut, suit le réglage du système).

## Réglages

- 4 bits (0 à 15) ou 8 bits (0 à 255)
- Décimal → binaire, binaire → décimal, ou mélange
- Poids des bits affichés ou cachés
- Noms des joueurs
- Pionnier de chaque joueur

Après chaque question, la décomposition s'affiche (par exemple 13 = 8 + 4 + 1 → 1101). En fin de partie : bonnes réponses, erreurs, meilleur combo, temps moyen et la liste des questions à revoir de chaque joueur.

## Mode en ligne : comment ça marche

Les deux appareils ne se connectent pas directement l'un à l'autre : leurs messages passent par un relais public gratuit (protocole MQTT sur WebSocket chiffré, bibliothèque [mqtt.js](https://github.com/mqttjs/MQTT.js)). Le jeu essaie plusieurs relais à la suite (HiveMQ, EMQX, Mosquitto) jusqu'à en joindre un. C'est ce qui le rend compatible avec les réseaux d'école qui bloquent le pair-à-pair. Aucun compte n'est nécessaire et le jeu n'enregistre rien ; le relais étant public, mieux vaut ne mettre que son prénom comme nom.

## Hors ligne

Télécharger tout le dépôt (bouton « Code », puis « Download ZIP »), le décompresser et ouvrir `index.html` dans un navigateur : le jeu a besoin de `sprites.js`, `visages.js` et du dossier `sprites/` à côté de lui. Les modes duel, même écran, solo et tournoi fonctionnent sans internet ; seules les deux polices sont alors remplacées par celles du système.

## Crédits

- Visages animés : [OpenBone](https://github.com/UXCentury/open-bone), animation squelettique 2D libre, licence MIT, © UX Century and OpenBone contributors. Le runtime embarqué (`sprites/visages/openbone.min.js`) est accompagné de sa licence (`sprites/visages/LICENSE-openbone.txt`).
