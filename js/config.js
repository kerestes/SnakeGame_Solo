// Central place for every tunable constant of the game.
// Keep the magic numbers out of the logic so they are easy to audit and tweak.

// Plateau : grille de 20 x 20 cases.
export const GRID = 20;
export const TOTAL_CELLS = GRID * GRID; // 400

// Taille d'une case en unités logiques de pixels.
export const CELL = 32;
export const SIZE = GRID * CELL; // 640 x 640

// Rythme des déplacements (en millisecondes par pas).
export const SPEEDS = {
  autonomous: 100, // écran d'accueil : serpent autonome
  player: 300, // mode classique : contrôle du joueur
};

// Position de départ du serpent (centre du plateau) et direction initiale.
export const START = { r: 10, c: 10 };
export const START_DIR = { dr: 0, dc: 1 }; // face à la droite
export const START_LENGTH = 3;

// Palette de couleurs.
export const COLORS = {
  board: '#161d2e',
  gridLine: 'rgba(255, 255, 255, 0.05)',
  arrow: 'rgba(96, 165, 250, 0.16)', // flèches des rues à sens unique (discret)
  snakeHead: '#4ade80',
  snakeBody: '#22c55e',
  food: '#f87171',
  foodGlow: 'rgba(248, 113, 113, 0.30)',
};
