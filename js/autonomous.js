// Serpent autonome : à chaque pas, Dijkstra calcule le chemin le plus court
// vers la nourriture (en tenant compte du corps dynamique) et le serpent
// exécute le premier pas de ce chemin.
import { findPath } from './dijkstra.js';

export class AutonomousAI {
  /**
   * @param {Snake} snake
   * @param {{r:number,c:number}} food
   * @returns {{stuck:true}|{dir:{dr:number,dc:number},grew:boolean}}
   */
  step(snake, food) {
    const path = findPath(snake, food);
    if (!path) return { stuck: true };

    const next = path[1];
    const dir = { dr: next.r - snake.head.r, dc: next.c - snake.head.c };
    const grew = next.r === food.r && next.c === food.c;
    return { dir, grew };
  }
}
