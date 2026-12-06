# Bit Clash

Un jeu de combat arcade pour s'entraîner aux conversions binaires en classe : chaque conversion juste fait frapper ton robot.

**Jouer en ligne : https://emmanuelcazzato.github.io/bit-clash/**

## Modes

- **Duel · 1 clavier** : deux joueurs sur un seul clavier, idéal au tableau. La souris reste libre pour l'enseignant·e (bonus d'équipe, par exemple pour la classe qui répond sur ardoise).
- **Même écran · tactile** : deux joueurs face à face sur un seul téléphone ou une tablette posé à plat entre eux. En mode portrait, la moitié du haut est retournée pour le joueur d'en face.
- **En ligne · 2 téléphones** : chacun sur son appareil. L'un crée la partie et donne son code de 4 lettres, l'autre le tape et rejoint. L'hôte choisit les réglages.
- **Solo** : un·e élève contre « le Processeur », au toucher, à la souris ou au clavier. Si on se trompe ou si le temps s'écoule, le Processeur frappe.

## Commandes en duel clavier

|                         | Joueur 1 | Joueur 2 |
|-------------------------|----------|----------|
| Bits (4 bits)           | A S D F  | H J K L  |
| Bits en plus (8 bits)   | Q W E R  | U I O P  |
| Valider                 | Espace   | Entrée   |

En « binaire → décimal », on tape directement la touche de la bonne réponse. Une erreur étourdit 2 secondes.

Échap : menu · M : son · R : revanche

## Réglages

- 4 bits (0 à 15) ou 8 bits (0 à 255)
- Décimal → binaire, binaire → décimal, ou mélange
- Poids des bits affichés ou cachés
- Noms des joueurs

Après chaque question, la décomposition s'affiche (par exemple 13 = 8 + 4 + 1 → 1101). En fin de partie : bonnes réponses, erreurs, meilleur combo et temps moyen.

## Mode en ligne : comment ça marche

Le mode en ligne utilise [PeerJS](https://peerjs.com) : un service gratuit met les deux appareils en contact, puis la partie passe directement de l'un à l'autre (connexion chiffrée). Si la connexion directe est impossible, PeerJS passe par un relais. Aucun compte n'est nécessaire et rien n'est enregistré. Certains réseaux Wi-Fi d'école ou d'entreprise bloquent ce type de connexion : la 4G ou un autre Wi-Fi fonctionne en général.

## Hors ligne

Télécharger `index.html` et l'ouvrir dans un navigateur. Les modes duel, même écran et solo fonctionnent sans internet ; seule la police arcade est alors remplacée.
