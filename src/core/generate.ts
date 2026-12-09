// Fill-then-dig generator (D15–D18): fill a complete grid with the solver
// (candidate order shuffled by the seeded PRNG), then dig Cells in seeded-
// random order, keeping a removal only if uniqueness survives (countSolutions
// stopping at 2, D16). One difficulty only: medium, ~32 clues (D17).
//
// Scaffold (#8): types only; generation lands with the first slice.

import type { Seed } from './prng';

/** The starting Board produced from a Seed: givens and blanks, fixed at birth. */
export interface Puzzle {
  /** The 81-entry grid (D1): digits 1–9 for Givens, 0 for Blank. */
  readonly board: Uint8Array;
  /** Parallel Givens mask (D3): non-zero where the digit is a Given. */
  readonly givens: Uint8Array;
}

/** Deterministic: the same Seed always yields the same Puzzle (D23). */
export function generate(_seed: Seed): Puzzle {
  throw new Error('generate: not implemented yet (scaffold #8)');
}