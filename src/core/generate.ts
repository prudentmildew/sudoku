// Fill-then-dig generator (D15–D18): fill a complete grid with the solver
// (candidate order shuffled by the seeded PRNG), then visit Cells in seeded-
// random order, tentatively remove each Given, and keep the removal only if
// uniqueness survives (countSolutions stopping at 2, D16), else restore it.
// One difficulty only: medium, ~32 clues (D17).
//
// The generator only ever asks the solver about grids derived from a valid
// completed grid (D18) — every intermediate state is a sub-puzzle of one.
//
// Determinism contract (D22–D23): all draws come from the one seeded stream
// in a fixed sequence — fill-phase candidate shuffles first, then the
// Fisher–Yates dig order; the dig loop itself is RNG-free (only uniqueness
// counts). The same Seed always replays the identical Puzzle.

import { BOARD_SIZE, getCell, setCell } from './board';
import { createRandom, type Seed } from './prng';
import type { Random } from './prng';
import { countSolutions, solve } from './solver';

/** The starting Board produced from a Seed: givens and blanks, fixed at birth. */
export interface Puzzle {
  /** The 81-entry grid (D1): digits 1–9 for Givens, 0 for Blank. */
  readonly board: Uint8Array;
  /** Parallel Givens mask (D3): non-zero where the digit is a Given. */
  readonly givens: Uint8Array;
}

// The single difficulty: medium, target roughly 32 clues (D17). 17 is the
// absolute minimum for a unique puzzle (McGuire et al. 2012); difficulty
// scaling is out of scope.
const TARGET_CLUES = 32;

/** Deterministic: the same Seed always yields the same Puzzle (D23). */
export function generate(seed: Seed): Puzzle {
  const rng = createRandom(seed);

  // Fill (D15): one complete valid grid, candidate order shuffled by the
  // seeded stream. An empty grid is always solvable, so this never fails.
  const filled = solve(new Uint8Array(BOARD_SIZE), rng);
  if (filled === null) {
    throw new Error('generate: empty grid must be solvable');
  }

  // Dig order (D15): seeded Fisher–Yates over all 81 indices.
  const order = shuffledIndices(rng);

  const board = filled; // owned outright from here
  const givens = new Uint8Array(BOARD_SIZE).fill(1);
  let clues = BOARD_SIZE;

  for (const index of order) {
    if (clues <= TARGET_CLUES) break;
    const digit = getCell(board, index);
    setCell(board, index, 0);
    // Keep the removal only if uniqueness survives (D16: count stops at 2,
    // RNG-free); otherwise restore the Given.
    if (countSolutions(board, 2) === 1) {
      setCell(givens, index, 0);
      clues--;
    } else {
      setCell(board, index, digit);
    }
  }

  return { board, givens };
}

function shuffledIndices(rng: Random): number[] {
  const indices: number[] = [];
  for (let i = 0; i < BOARD_SIZE; i++) indices.push(i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = rng.nextInt(i + 1);
    const a = indices[i] ?? 0;
    const b = indices[j] ?? 0;
    indices[i] = b;
    indices[j] = a;
  }
  return indices;
}