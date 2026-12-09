// Rendu sur canvas. La partie statique (fond + grille + flèches) est
// pré-rendue sur un canvas hors-écran et bitée à chaque frame ; la
// nourriture et le serpent sont dessinés par-dessus.
import { GRID, CELL, SIZE, COLORS } from './config.js';
import { allowedMoves, inGrid } from './grid.js';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.dpr = window.devicePixelRatio || 1;
    this.staticCanvas = document.createElement('canvas');
    this.staticCtx = this.staticCanvas.getContext('2d');
    this.setupCanvas();
  }

  setupCanvas() {
    this.canvas.width = SIZE * this.dpr;
    this.canvas.height = SIZE * this.dpr;
    this.ctx.scale(this.dpr, this.dpr);

    this.staticCanvas.width = SIZE * this.dpr;
    this.staticCanvas.height = SIZE * this.dpr;
    this.staticCtx.scale(this.dpr, this.dpr);
  }

  /** Re-render la partie statique. `withArrows` affiche les flèches. */
  refreshStatic(withArrows) {
    const ctx = this.staticCtx;
    ctx.clearRect(0, 0, SIZE, SIZE);

    ctx.fillStyle = COLORS.board;
    ctx.fillRect(0, 0, SIZE, SIZE);

    // Grille.
    ctx.strokeStyle = COLORS.gridLine;
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL + 0.5, 0);
      ctx.lineTo(i * CELL + 0.5, SIZE);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * CELL + 0.5);
      ctx.lineTo(SIZE, i * CELL + 0.5);
      ctx.stroke();
    }

    if (withArrows) this.drawArrows(ctx);
  }

  /** Flèches discrètes indiquant les deux sorties autorisées de chaque case. */
  drawArrows(ctx) {
    ctx.fillStyle = COLORS.arrow;
    ctx.lineCap = 'round';
    for (let r = 0; r < GRID; r++) {
      for (let c = 0; c < GRID; c++) {
        for (const mv of allowedMoves(r, c)) {
          // Ne dessiner que les flèches qui pointent vers l'intérieur du plateau.
          if (!inGrid(r + mv.dr, c + mv.dc)) continue;
          this.drawArrow(ctx, r, c, mv.dr, mv.dc);
        }
      }
    }
  }

  drawArrow(ctx, r, c, dr, dc) {
    const x = (c + 0.5) * CELL;
    const y = (r + 0.5) * CELL;
    const len = CELL * 0.28;
    const tip = { x: x + dc * len, y: y + dr * len };
    const back = { x: x - dc * len * 0.6, y: y - dr * len * 0.6 };
    const perp = { x: -dr, y: dc }; // perpendiculaire à (dr, dc)
    const w = CELL * 0.12;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.lineTo(back.x + perp.x * w, back.y + perp.y * w);
    ctx.lineTo(back.x - perp.x * w, back.y - perp.y * w);
    ctx.closePath();
    ctx.fill();
  }

  drawFood(ctx, food) {
    if (!food) return;
    const x = (food.c + 0.5) * CELL;
    const y = (food.r + 0.5) * CELL;
    ctx.fillStyle = COLORS.foodGlow;
    ctx.beginPath();
    ctx.arc(x, y, CELL * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.food;
    ctx.beginPath();
    ctx.arc(x, y, CELL * 0.24, 0, Math.PI * 2);
    ctx.fill();
  }

  drawSnake(ctx, snake) {
    snake.cells.forEach((cell, i) => {
      const x = cell.c * CELL;
      const y = cell.r * CELL;
      ctx.fillStyle = i === 0 ? COLORS.snakeHead : COLORS.snakeBody;
      this.roundRect(ctx, x + 1.5, y + 1.5, CELL - 3, CELL - 3, 6);
      ctx.fill();
    });

    // Yeux sur la tête.
    const head = snake.head;
    const hx = (head.c + 0.5) * CELL;
    const hy = (head.r + 0.5) * CELL;
    const { dr, dc } = snake.dir;
    ctx.fillStyle = '#0d1117';
    ctx.beginPath();
    ctx.arc(hx + dc * 5 - dr * 3, hy + dr * 5 + dc * 3, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(hx + dc * 5 + dr * 3, hy + dr * 5 - dc * 3, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  render(game) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, SIZE, SIZE);
    ctx.drawImage(this.staticCanvas, 0, 0, SIZE, SIZE);
    this.drawFood(ctx, game.food);
    this.drawSnake(ctx, game.snake);
  }

  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}
