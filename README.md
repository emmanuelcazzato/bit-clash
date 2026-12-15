# Bit Clash

Un jeu de combat arcade pour s'entraîner aux conversions binaires en classe : chaque conversion juste fait frapper ton pionnier de l'informatique.

**Jouer en ligne : https://emmanuelcazzato.github.io/bit-clash/**

## Direction artistique (même famille que Gramm'Clash)

Un duel la nuit à l'intérieur d'un ordinateur : carte mère bleu nuit, pistes dorées, registres lumineux, horloge qui pulse. Les combattants sont les pionniers de l'informatique dessinés en bande dessinée, quatre poses chacun (repos, attaque, touché, K.O.) : **Ada Lovelace** lance des cartes perforées, **Alan Turing** déroule son ruban. Grace Hopper, Claude Shannon, Margaret Hamilton et John von Neumann sont déjà dessinés et entreront en scène à l'étape 3.

- Règles visuelles et sonores : [DESIGN.md](DESIGN.md)
- Planche de style : https://emmanuelcazzato.github.io/bit-clash/planche.html
- Arène : `sprites.js` (SVG)
- Pionniers : `sprites/` (PNG transparents, un fichier par pose, par exemple `ada-repos.png`) et leur manifeste `sprites/poses.js`

## Avancement

- **Étape 1, direction artistique** : validée, corrigée avec les pionniers dessinés.
- **Étape 2, retour et interrupteurs** : chaque bit est un interrupteur à bascule avec sa LED ; la retenue saute visiblement d'une colonne à l'autre ; gel d'impact, bond, recul en écrasement-étirement, explosion de 0 et de 1, barre de vie avec segment blanc retardé ; combo et coup spécial (pluie de cartes perforées pour Ada, ruban infini pour Turing) ; secousse et trébuchement en cas d'erreur, la question s'envole vers « À revoir » ; K.O. avec pluie de bits et bilan des questions à revoir. Menu Confort : son, vibration, animations réduites.
- **Étape 3, roster et boss** : à venir.
- **Étape 4, pédagogie** : à venir.

## Modes

- **Duel · 1 clavier** : deux joueurs sur un seul clavier, idéal au tableau. La souris reste libre pour l'enseignant·e (bonus d'équipe, par exemple pour la classe qui répond sur ardoise).
- **Même écran · tactile** : deux joueurs face à face sur un seul téléphone ou une tablette posé à plat entre eux. En mode portrait, la moitié du haut est retournée pour le joueur d'en face.
- **En ligne · 2 téléphones** : chacun sur son appareil. L'un crée la partie et donne son code de 4 lettres, l'autre le tape et rejoint. L'hôte choisit les réglages.
- **Solo** : un·e élève contre Alan Turing, au toucher, à la souris ou au clavier. Si on se trompe ou si le temps s'écoule, Turing frappe.

## Commandes en duel clavier

|                         | Joueur 1 | Joueur 2 |
|-------------------------|----------|----------|
| Bits (4 bits)           | A S D F  | H J K L  |
| Bits en plus (8 bits)   | Q W E R  | U I O P  |
| Valider                 | Espace   | Entrée   |

En « binaire → décimal », on tape directement la touche de la bonne réponse. Une erreur étourdit 2 secondes.

Échap : menu · M : son · R : revanche

Menu Confort : son oui/non, vibration oui/non (téléphones compatibles), animations réduites oui/non (par défaut, suit le réglage du système).

## Réglages

- 4 bits (0 à 15) ou 8 bits (0 à 255)
- Décimal → binaire, binaire → décimal, ou mélange
- Poids des bits affichés ou cachés
- Noms des joueurs

Après chaque question, la décomposition s'affiche (par exemple 13 = 8 + 4 + 1 → 1101). En fin de partie : bonnes réponses, erreurs, meilleur combo, temps moyen et la liste des questions à revoir de chaque joueur.

## Mode en ligne : comment ça marche

Le mode en ligne utilise [PeerJS](https://peerjs.com) : un service gratuit met les deux appareils en contact, puis la partie passe directement de l'un à l'autre (connexion chiffrée). Si la connexion directe est impossible, PeerJS passe par un relais. Aucun compte n'est nécessaire et rien n'est enregistré. Certains réseaux Wi-Fi d'école ou d'entreprise bloquent ce type de connexion : la 4G ou un autre Wi-Fi fonctionne en général.

## Hors ligne

Télécharger tout le dépôt (bouton « Code », puis « Download ZIP »), le décompresser et ouvrir `index.html` dans un navigateur : le jeu a besoin de `sprites.js` et du dossier `sprites/` à côté de lui. Les modes duel, même écran et solo fonctionnent sans internet ; seules les deux polices sont alors remplacées par celles du système.
