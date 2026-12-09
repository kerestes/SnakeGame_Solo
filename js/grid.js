// Règles de circulation de la grille « ville à sens unique ».
//
// Chaque case appartient à une ligne et à une colonne. Elle possède
// exactement deux directions de sortie : une horizontale et une verticale.
//
//   - ligne paire  -> vers la droite ; ligne impaire -> vers la gauche
//   - colonne paire -> vers le haut ;  colonne impaire -> vers le bas
//
// Ce qui donne les quatre types de cases :
//   (ligne paire,  colonne paire)  -> haut ou droite
//   (ligne paire,  colonne impaire)-> bas  ou droite
//   (ligne impaire, colonne paire)-> haut ou gauche
//   (ligne impaire, colonne impaire)-> bas  ou gauche
import { GRID } from './config.js';

// Clé compacte pour un indice (r, c), utilisable dans des Map/Set.
export const key = (r, c) => r + ',' + c;
export const cellKey = (cell) => cell.r + ',' + cell.c;

// Une case est-elle à l'intérieur du plateau ?
export const inGrid = (r, c) => r >= 0 && r < GRID && c >= 0 && c < GRID;

// Les deux directions de sortie autorisées pour la case (r, c).
// dr = variation de ligne (haut = -1), dc = variation de colonne (droite = +1).
// Les directions menant hors du plateau sont éliminées par l'appelant via inGrid().
export function allowedMoves(r, c) {
  const moves = [];
  // Direction horizontale.
  if (r % 2 === 0) moves.push({ dr: 0, dc: 1 }); // ligne paire -> droite
  else moves.push({ dr: 0, dc: -1 }); // ligne impaire -> gauche
  // Direction verticale.
  if (c % 2 === 0) moves.push({ dr: -1, dc: 0 }); // colonne paire -> haut
  else moves.push({ dr: 1, dc: 0 }); // colonne impaire -> bas
  return moves;
}
