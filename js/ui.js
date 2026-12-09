// Liaison entre le jeu et le DOM : boutons, indicateurs de score,
// superpositions (game over / victoire) et saisie clavier du mode joueur.
import { DIRS } from './player.js';
import { TOTAL_CELLS } from './config.js';

// Correspondance entre la clé du clavier et la direction associée.
// On compare contre e.key.toLowerCase() : les flèches renvoient
// "ArrowUp" -> "arrowup", les lettres sont déjà minuscules.
// On gère les flèches (exigence), WASD et ZQSD (comportement AZERTY).
const KEY_DIRS = {
  arrowup: DIRS.up,
  arrowdown: DIRS.down,
  arrowleft: DIRS.left,
  arrowright: DIRS.right,
  w: DIRS.up,
  s: DIRS.down,
  a: DIRS.left,
  d: DIRS.right,
  z: DIRS.up,
  q: DIRS.left,
};

export class UI {
  constructor(game, renderer) {
    this.game = game;
    this.renderer = renderer;
    this.el = {
      modeBadge: document.getElementById('mode-badge'),
      overlay: document.getElementById('overlay'),
      overlayTitle: document.getElementById('overlay-title'),
      overlayText: document.getElementById('overlay-text'),
      overlayReplay: document.getElementById('overlay-replay'),
      overlayHome: document.getElementById('overlay-home'),
      statLength: document.getElementById('stat-length'),
      statBest: document.getElementById('stat-best'),
      statFilled: document.getElementById('stat-filled'),
      startBtn: document.getElementById('start-btn'),
      homeBtn: document.getElementById('home-btn'),
      hint: document.getElementById('hint'),
    };
    this.lastStats = null;
    this.lastWithArrows = null;
    this.bind();
    this.update();
  }

  bind() {
    this.el.startBtn.addEventListener('click', () => {
      this.game.startPlayer();
      this.update();
    });
    this.el.homeBtn.addEventListener('click', () => {
      this.game.returnHome();
      this.update();
    });
    this.el.overlayReplay.addEventListener('click', () => {
      this.game.startPlayer();
      this.update();
    });
    this.el.overlayHome.addEventListener('click', () => {
      this.game.returnHome();
      this.update();
    });
    window.addEventListener('keydown', (e) => this.handleKey(e));
  }

  handleKey(e) {
    if (this.game.state !== 'PLAYER') return;
    const dir = KEY_DIRS[e.key.toLowerCase()];
    if (!dir) return;
    e.preventDefault();
    this.game.player.enqueue(dir);
  }

  update() {
    const state = this.game.state;

    // Les flèches de la grille à sens unique ne s'affichent que sur l'accueil.
    const withArrows = state === 'HOME';
    if (withArrows !== this.lastWithArrows) {
      this.renderer.refreshStatic(withArrows);
      this.lastWithArrows = withArrows;
    }

    // Badge de mode.
    const modeText = {
      HOME: 'Mode autonome',
      PLAYER: 'Mode joueur',
      GAME_OVER: 'Game over',
      WIN: 'Plateau complet',
    }[state] || '';
    if (this.el.modeBadge.textContent !== modeText) this.el.modeBadge.textContent = modeText;

    // Superposition de fin de partie.
    const showOverlay = state === 'GAME_OVER' || state === 'WIN';
    this.el.overlay.classList.toggle('show', showOverlay);
    if (showOverlay) {
      let title, text;
      if (state === 'GAME_OVER') {
        title = 'Game over';
        text = `Le serpent s'est heurté. Longueur atteinte : ${this.game.snake.length}.`;
      } else {
        title = 'Plateau complet !';
        text = `Le serpent a rempli les ${this.game.snake.length} cases. Impressive !`;
      }
      this.el.overlayTitle.textContent = title;
      this.el.overlayText.textContent = text;
    }

    // Boutons.
    this.el.startBtn.hidden = state !== 'HOME';
    this.el.homeBtn.hidden = state !== 'PLAYER';

    // Indication contextuelle.
    const hints = {
      HOME: 'Le serpent joue tout seul. Cliquez sur « Démarrer » pour prendre le contrôle.',
      PLAYER: 'Contrôlez le serpent avec les flèches du clavier. Évitez les murs et votre propre corps.',
      GAME_OVER: '',
      WIN: '',
    };
    this.el.hint.textContent = hints[state] || '';

    // Statistiques (mises à jour seulement si changées).
    const sig = this.game.snake.length + '|' + this.game.best;
    if (sig !== this.lastStats) {
      this.el.statLength.textContent = this.game.snake.length;
      this.el.statBest.textContent = this.game.best;
      this.el.statFilled.textContent = `${this.game.snake.length} / ${TOTAL_CELLS}`;
      this.lastStats = sig;
    }
  }
}
