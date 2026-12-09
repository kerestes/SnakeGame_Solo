// Représentation du serpent : un corps ordonné (queue de file) dont
// l'indice 0 est la tête. Les déplacements suivent un modèle « train ».
import { key } from './grid.js';

export class Snake {
  constructor(start, dir, length) {
    this.cells = [{ r: start.r, c: start.c }];
    // Le corps s'étend derrière la tête, dans la direction opposée à dir.
    for (let i = 1; i < length; i++) {
      this.cells.push({ r: start.r - dir.dr * i, c: start.c - dir.dc * i });
    }
    this.dir = dir;
  }

  get head() {
    return this.cells[0];
  }

  get length() {
    return this.cells.length;
  }

  /**
   * Déplace la tête dans la direction `dir`. Si `grow` est vrai, la queue
   * n'est pas retirée (le serpent grandit en mangeant).
   */
  move(dir, grow) {
    const { r, c } = this.head;
    this.cells.unshift({ r: r + dir.dr, c: c + dir.dc });
    if (!grow) this.cells.pop();
    this.dir = dir;
  }

  /** Ensemble des clés des cellules occupées par le serpent. */
  cellSet() {
    const set = new Set();
    for (const cell of this.cells) set.add(key(cell.r, cell.c));
    return set;
  }

  contains(r, c, ignoreTail = false) {
    // Si ignoreTail est vrai, la case occupée par la queue n'est pas
    // considérée : au prochain pas (sans croissance) la queue va s'en
    // déplacer et libérer cette case.
    const end = ignoreTail ? this.cells.length - 1 : this.cells.length;
    for (let i = 0; i < end; i++) {
      const cell = this.cells[i];
      if (cell.r === r && cell.c === c) return true;
    }
    return false;
  }
}
