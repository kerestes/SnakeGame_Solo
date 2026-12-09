# SnakeGame

Un jeu de snake à deux modes, construite en JavaScript pur (ES modules) sans
aucun framework ni étape de build. Ouvrez simplement `index.html` dans un
navigateur.

## Les deux modes

### 1. Mode autonome (écran d'accueil)
Dès l'ouverture, le serpent joue **tout seul** sur une grille 20×20. La
particularité du projet : le plateau est une **ville de rues à sens unique**.

Chaque case appartient à une ligne et à une colonne, et possède donc exactement
deux directions de sortie (une horizontale, une verticale) :

| Ligne \ Colonne | paire | impaire |
|---|---|---|
| **paire** | haut ou droite | bas ou droite |
| **impaire** | haut ou gauche | bas ou gauche |

- Ligne paire → vers la droite, ligne impaire → vers la gauche.
- Colonne paire → vers le haut, colonne impaire → vers le bas.

Ce n'est pas un parcours en zigzag fixe : le serpent peut changer de ligne ou
de colonne à chaque intersection autorisée. La grille est un vrai graphe
orienté (fortement connexe : chaque case a au moins une sortie).

Pour trouver la nourriture, le serpent utilise **Dijkstra** sur ce graphe, en
tenant compte du **corps dynamique** du serpent : à chaque mouvement simulé,
la queue avance et libère une case. Le serpent cherche donc le plus court
chemin en évitant son propre corps, et redémarre automatiquement s'aucun
chemin ne vers la nourriture. Il avance toutes les **100 ms** et tente d'atteindre
400 cases.

### 2. Mode joueur (classique)
Le bouton **« Démarrer »** lance une partie classique. Le serpent est contrôlé
avec les **quatre flèches du clavier**. Ici, les restrictions de la ville à
sens unique ne s'appliquent plus : les quatre directions sont disponibles.
Le serpent avance toutes les **300 ms**. Une collision avec un mur ou avec son
propre corps met fin à la partie.

## Démarrage

```bash
# Une dépendance n'est pas nécessaire, mais un serveur local est indispensable.
# Les fichiers sont des modules ES (<script type="module">) qui sont bloqués
# par CORS quand ils sont ouverts en file:// (double-clic sur index.html).
python3 -m http.server 8000
```

Puis ouvrir le jeu dans le navigateur via :

```
http://localhost:8000
```

> ⚠️ Ne pas ouvrir `index.html` directement (double-clic) : le chargement des
> modules JS échoue avec une erreur CORS. Il faut passer par le serveur local
> ci-dessus (ou tout autre serveur statique) depuis le dossier du projet.

## Structure du code

| Fichier | Rôle |
|---|---|
| `js/config.js` | Constantes (grille, vitesses, couleurs, départ). |
| `js/grid.js` | Règles de circulation (`allowedMoves`) et utilitaires de grille. |
| `js/snake.js` | Classe `Snake` (corps en file, déplacement). |
| `js/food.js` | Génération aléatoire de la nourriture. |
| `js/dijkstra.js` | Recherche de chemin avec corps dynamique. |
| `js/autonomous.js` | IA autonome (choisit le premier pas du chemin). |
| `js/player.js` | Contrôle clavier du mode joueur. |
| `js/game.js` | Machine à états du jeu (accueil / joueur / game over / victoire). |
| `js/renderer.js` | Rendu canvas (fond pré-rendu, flèches, nourriture, serpent). |
| `js/ui.js` | Liaison DOM (boutons, stats, superpositions, clavier). |
| `js/main.js` | Point d'entrée et boucle d'animation. |
| `index.html` | Page et structure HTML. |
| `css/styles.css` | Style moderne (dark). |

## Notes

- La partie statique du plateau (fond, grille, flèches) est pré-rendue sur un
  canvas hors-écran et bitée à chaque frame ; seule la nourriture et le
  serpent sont redessinés, ce qui garde le rendu fluide.
- L'accumulation de temps dans la boucle d'animation découple le pas de jeu
  (fixe) du framerate.
