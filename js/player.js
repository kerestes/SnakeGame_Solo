// Contrôleur du mode classique : le joueur pilote le serpent avec les
// flèches du clavier. Contrairement au mode autonome, aucune restriction
// de circulation ne s'applique (les quatre directions sont autorisées).
//
// Les entrées sont mises en file pour éviter les demi-tours et les
// directions contrariées, et appliquées un par un à chaque pas.
import { inGrid } from './grid.js';

export const DIRS = {
  up: { dr: -1, dc: 0 },
  down: { dr: 1, dc: 0 },
  left: { dr: 0, dc: -1 },
  right: { dr: 0, dc: 1 },
};

export class PlayerController {
  constructor(initialDir) {
    this.dir = initialDir;
    this.queue = [];
  }

  /** Enfile une direction si elle est valide (ni demi-tour, ni redondante). */
  enqueue(dir) {
    // Demi-tour par rapport à la direction actuelle : ignoré.
    if (dir.dr === -this.dir.dr && dir.dc === -this.dir.dc) return;
    // Direction identique au dernier enfilement : ignorée.
    const last = this.queue.length ? this.queue[this.queue.length - 1] : this.dir;
    if (dir.dr === last.dr && dir.dc === last.dc) return;
    this.queue.push(dir);
  }

  /**
   * @param {Snake} snake
   * @param {{r:number,c:number}} food
   * @returns {{dead:true}|{grew:boolean}}
   */
  step(snake, food) {
    const dir = this.queue.length ? this.queue.shift() : this.dir;
    const next = { r: snake.head.r + dir.dr, c: snake.head.c + dir.dc };

    // Collision avec un mur ou avec le propre corps.
    if (!inGrid(next.r, next.c) || snake.contains(next.r, next.c)) {
      return { dead: true };
    }

    const grew = next.r === food.r && next.c === food.c;
    snake.move(dir, grew);
    this.dir = dir;
    return { grew };
  }
}
