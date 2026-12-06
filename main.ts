// Rubik's Cube solver for make.fun rubiks-cube-solver-01-run-20261206.
//
// Built on make.fun's own two-phase 1.0.0 (MIT, see LICENSE and NOTICE), derived from
// cubejs 1.3.2: Herbert Kociemba's two-phase algorithm. The house baseline takes the
// FIRST solution of at most 22 moves and stops. This entry keeps searching:
//
// Per cube:
//   1. solve(cube, {maxLength: 22, first: true}) -> a guaranteed <=22-move solution.
//   2. solve(cube, {maxLength: 22, nodes: 20M})  -> keep improving while nodes last.
//   The candidate is replayed on the cube and accepted only if it solves it, so a
//   cube is always answered with a valid solving sequence.
//   (A third, focused pass with the cap tightened to best-1 was tried during
//   preparation: it found no shorter solution on any practice cube and nearly
//   doubled the run time, so it was dropped — see README.)
//
// Determinism: all budgets are node counts, never the wall clock. This program reads
// no clock and no environment variable as a source of variation (only
// MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR as directory overrides, as the kit's
// scorer uses), and no file outside the input/output directories.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

/** Search nodes spent on each improving pass for one cube. */
const NODES_PER_CUBE = 20_000_000;
/** Longest solution the search may return (the baseline's cap). */
const MAX_LENGTH = 22;
/** Accept a candidate only when replaying it on the cube solves the cube. */
function verified(cube, candidate, best) {
  if (candidate === null || candidate.moves === null) return best;
  if (best !== null && candidate.moves.length >= best.length) return best;
  return cube.clone().apply(candidate.moves).isSolved() ? candidate.moves : best;
}

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);

  // 1. Guaranteed answer: the baseline's first solution, at most 22 moves.
  let best = solve(cube, { maxLength: MAX_LENGTH, first: true }).moves;

  // 2. Broad improving pass within a fixed node budget; null when the budget runs
  //    out before any solution is found (the first solution already covers it).
  best = verified(cube, solve(cube, { maxLength: MAX_LENGTH, nodes: NODES_PER_CUBE }), best);

  if (best === null) throw new Error(`${id}: no solution found`);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), best.map(moveName).join(' ') + '\n');
}
