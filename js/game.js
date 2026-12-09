// Machine à états du jeu : gère le serpent, la nourriture, les scores et
// la transition entre les modes (accueil autonome, joueur, fin de partie,
// victoire). Le contrôle réel du serpent est délégué à l'IA autonome ou
// au contrôleur joueur.
import { Snake } from './snake.js';
import { spawnFood } from './food.js';
import { AutonomousAI } from './autonomous.js';
import { PlayerController, DIRS } from './player.js';
import { START, START_DIR, START_LENGTH, SPEEDS, TOTAL_CELLS } from './config.js';

export class Game {
  constructor() {
    this.state = 'HOME'; // 'HOME' | 'PLAYER' | 'GAME_OVER' | 'WIN'
    this.snake = null;
    this.food = null;
    this.best = 0;
    this.ai = new AutonomousAI();
    this.player = new PlayerController(DIRS.right);
    this.reset();
  }

  reset() {
    this.snake = new Snake(START, START_DIR, START_LENGTH);
    this.food = spawnFood(this.snake.cellSet());
  }

  startPlayer() {
    this.reset();
    this.player = new PlayerController(DIRS.right);
    this.state = 'PLAYER';
  }

  returnHome() {
    this.reset();
    this.state = 'HOME';
  }

  /** Relance la démonstration autonome après un blocage ou une victoire. */
  restartAutonomous() {
    this.reset();
  }

  isActive() {
    return this.state === 'HOME' || this.state === 'PLAYER';
  }

  stepInterval() {
    return this.state === 'HOME' ? SPEEDS.autonomous : SPEEDS.player;
  }

  /** Exécute un pas selon l'état courante. */
  step() {
    if (this.state === 'HOME') this.stepAutonomous();
    else if (this.state === 'PLAYER') this.stepPlayer();
  }

  stepAutonomous() {
    const result = this.ai.step(this.snake, this.food);
    if (result.stuck) {
      // Aucun chemin valide vers la nourriture : redémarrage automatique.
      this.restartAutonomous();
      return;
    }
    this.snake.move(result.dir, result.grew);
    if (result.grew) {
      this.food = spawnFood(this.snake.cellSet());
      if (!this.food) this.state = 'WIN';
    }
    this.updateBest();
  }

  stepPlayer() {
    const result = this.player.step(this.snake, this.food);
    if (result.dead) {
      this.state = 'GAME_OVER';
      this.updateBest();
      return;
    }
    if (result.grew) {
      this.food = spawnFood(this.snake.cellSet());
      if (!this.food) {
        this.state = 'WIN';
        this.updateBest();
        return;
      }
    }
    this.updateBest();
  }

  updateBest() {
    if (this.snake.length > this.best) this.best = this.snake.length;
  }
}
