# Bit Clash

Un jeu de combat arcade pour s'entraîner aux conversions binaires en classe : chaque conversion juste fait frapper ton robot.

**Jouer en ligne : https://emmanuelcazzato.github.io/bit-clash/**

## Modes

- **Duel** : deux joueurs sur un seul clavier, idéal au tableau. La souris reste libre pour l'enseignant·e (bonus d'équipe, par exemple pour la classe qui répond sur ardoise).
- **Solo** : un·e élève contre « le Processeur », à la souris ou au clavier. Si on se trompe ou si le temps s'écoule, le Processeur frappe.

## Commandes en duel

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

## Hors ligne

Télécharger `index.html` et l'ouvrir dans un navigateur. Tout fonctionne sans internet ; seule la police arcade est alors remplacée.
