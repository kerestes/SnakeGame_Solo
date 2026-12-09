// Recherche de chemin avec Dijkstra.
//
// Contraintes respectées :
//   1. Seules les directions de sortie autorisées par la grille sont
//      exploitées (voir allowedMoves dans grid.js).
//   2. Le corps du serpent est un obstacle dynamique : à chaque mouvement
//      simulé, la queue avance et libère une case. On ne se contente donc
//      pas de la configuration initiale du corps.
//
// Principe : on explore depuis la tête en simulant le corps le long de
// chaque chemin candidat. Lorsqu'on se trouve à la profondeur d (la tête a
// avancé d pas), le corps (sans la tête) occupe :
//   - les d dernières cases parcourues (le « front » du chemin), et
//   - les premières cases du corps d'origine qui n'ont pas encore glissé
//     (le « reste de la queue »).
// Une case est donc libre si elle n'appartient pas à cet ensemble.
//
// Le coût de chaque arête est BASE_COST + risque(cellule). BASE_COST est
// nettement plus grand que le risque maximal qu'un chemin peut accumuler,
// ce qui garantit qu'on retrouve bien le plus court chemin (en nombre de
// pas) ; le risque (nombre de directions menant vers un mur) n'intervient
// qu'en cas de partage et incite le serpent à éviter les bords, ce qui
// améliore sa longévité sans changer la propriété de plus court chemin.

import { allowedMoves, inGrid, key } from './grid.js';

const BASE_COST = 1000;

/**
 * Recherche le chemin le plus court allant de la tête vers `food`, en
 * respectant la grille et le corps dynamique du serpent.
 *
 * @returns {Array<{r:number,c:number}>|null} chemin (tête incluse) ou null.
 */
export function findPath(snake, food) {
  const head = snake.head;
  const body = snake.cells;
  const L = body.length;

  // Déjà sur la nourriture.
  if (head.r === food.r && head.c === food.c) return [head];

  const startKey = key(head.r, head.c);
  const dist = new Map(); // clé -> coût (BASE_COST * pas + risques)
  const pathOf = new Map(); // clé -> chemin complet depuis la tête
  const settled = new Set(); // cellules déjà définitivement traitées
  const heap = [];

  dist.set(startKey, 0);
  pathOf.set(startKey, [head]);
  heapPush(heap, [0, startKey]);

  while (heap.length > 0) {
    const [cost, ck] = heapPop(heap);
    if (settled.has(ck)) continue;
    if (dist.get(ck) !== cost) continue; // entrée obsolète : sa meilleure distance a déjà été traitée
    settled.add(ck);

    const [r, c] = ck.split(',').map(Number);

    // On est arrivé à la nourriture : on renvoie le chemin complet.
    if (r === food.r && c === food.c) return pathOf.get(ck);

    const path = pathOf.get(ck);
    const m = path.length - 1; // nombre de pas effectués pour arriver ici
    const obstacle = bodyAfterMove(path, body, L, m);

    for (const mv of allowedMoves(r, c)) {
      const nr = r + mv.dr;
      const nc = c + mv.dc;
      if (!inGrid(nr, nc)) continue; // mur
      const nk = key(nr, nc);
      if (settled.has(nk)) continue;
      if (obstacle.has(nk)) continue; // case occupée par le corps

      const ncost = cost + BASE_COST + cellRisk(nr, nc);
      const existing = dist.get(nk);
      if (existing !== undefined && existing <= ncost) continue;

      dist.set(nk, ncost);
      pathOf.set(nk, path.concat({ r: nr, c: nc }));
      heapPush(heap, [ncost, nk]);
    }
  }

  return null;
}

/**
 * Corps (sans la tête) une fois la tête passée d à d + 1 pas.
 *
 * @param {Array<{r:number,c:number}>} path - cellules parcourues, path[0] tête d'origine
 * @param {Array<{r:number,c:number}>} body - corps d'origine (body[0] = tête)
 * @param {number} L - longueur initiale
 * @param {number} m - nombre de pas effectués avant ce mouvement
 */
function bodyAfterMove(path, body, L, m) {
  const set = new Set();
  const depth = m + 1; // profondeur après le prochain mouvement
  // Front : les dernières cases du chemin (excluant la nouvelle tête).
  const frontStart = Math.max(0, depth - (L - 1));
  for (let i = frontStart; i < depth; i++) set.add(key(path[i].r, path[i].c));
  // Reste de la queue : cellules d'origine qui n'ont pas encore glissé.
  if (depth < L - 1) {
    for (let k = 1; k <= L - 1 - depth; k++) set.add(key(body[k].r, body[k].c));
  }
  return set;
}

/**
 * Risque d'une case : nombre de directions autorisées qui mènent hors
 * plateau (vers un mur). 0 = intérieur, 1 = bord.
 */
function cellRisk(r, c) {
  let risk = 0;
  for (const mv of allowedMoves(r, c)) {
    if (!inGrid(r + mv.dr, c + mv.dc)) risk++;
  }
  return risk;
}

// --- petite file de priorité min (triée sur le coût) --------------------

function heapPush(heap, item) {
  heap.push(item);
  let i = heap.length - 1;
  while (i > 0) {
    const p = (i - 1) >> 1;
    if (heap[p][0] <= heap[i][0]) break;
    [heap[p], heap[i]] = [heap[i], heap[p]];
    i = p;
  }
}

function heapPop(heap) {
  const top = heap[0];
  const last = heap.pop();
  if (heap.length > 0) {
    heap[0] = last;
    let i = 0;
    const n = heap.length;
    while (true) {
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      let s = i;
      if (l < n && heap[l][0] < heap[s][0]) s = l;
      if (r < n && heap[r][0] < heap[s][0]) s = r;
      if (s === i) break;
      [heap[s], heap[i]] = [heap[i], heap[s]];
      i = s;
    }
  }
  return top;
}
