// Point d'entrée : monte le jeu, le rendu et l'interface, puis lance la
// boucle d'animation. Le pas de jeu a un pas fixe (intervalle selon le
// mode) piloté par un accumulateur de temps, le rendu est fait chaque
// frame pour une fluidité maximale.
import { Game } from './game.js';
import { Renderer } from './renderer.js';
import { UI } from './ui.js';

const canvas = document.getElementById('board');
const game = new Game();
const renderer = new Renderer(canvas);
const ui = new UI(game, renderer);

let last = performance.now();
let accumulator = 0;

function frame(now) {
  let dt = now - last;
  last = now;
  // Évite une spirale si l'onglet était suspendu.
  if (dt > 1000) dt = 1000;

  if (game.isActive()) {
    accumulator += dt;
    const interval = game.stepInterval();
    while (accumulator >= interval && game.isActive()) {
      accumulator -= interval;
      game.step();
    }
  } else {
    accumulator = 0;
  }

  renderer.render(game);
  ui.update();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
