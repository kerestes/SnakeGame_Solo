// Génère la nourriture sur une case aléatoire libre du plateau.
import { GRID } from './config.js';

/**
 * Renvoie une case aléatoire parmi celles non occupées, ou null si le
 * plateau est entièrement rempli (cas de victoire).
 *
 * @param {Set<string>} occupied - ensemble des clés des cases occupées
 */
export function spawnFood(occupied) {
  const free = [];
  for (let r = 0; r < GRID; r++) {
    for (let c = 0; c < GRID; c++) {
      if (!occupied.has(r + ',' + c)) free.push({ r, c });
    }
  }
  if (free.length === 0) return null;
  return free[Math.floor(Math.random() * free.length)];
}
