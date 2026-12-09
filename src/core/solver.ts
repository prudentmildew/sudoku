// Recursive backtracking solver (D13–D14): 9-bit used-digit masks per row,
// column, and box; candidates are computed, never stored; branching on the
// most-constrained cell (MRV) — 1-candidate cells are forced, 0-candidate
// cells backtrack immediately. A solution-counting variant stops at `limit`
// for uniqueness checks (D16: unique ⇔ countSolutions(board, 2) === 1).
// DLX/exact cover is ruled out as overkill.
//
// Determinism note (D22): with no `rng`, candidate order is fixed ascending,
// so the search is fully data-independent. With an `rng` (the generator's
// fill phase only), every draw comes from the one seeded stream in a fixed
// sequence — the same Seed always replays the same search and fill.

import { BOARD_SIZE, boxOf, colOf, getCell, rowOf, setCell } from './board';
import type { Random } from './prng';

// Bit n set ⇔ digit n is used in the unit. Bit 0 is unused (digits are 1–9).
const ALL_DIGITS = 0b1111111110;

interface SearchState {
  /** Working copy of the input grid — the input is never mutated. */
  readonly grid: Uint8Array;
  /** First complete grid found, recorded at the leaf; null until then. */
  solution: Uint8Array | null;
  readonly rows: number[];
  readonly cols: number[];
  readonly boxes: number[];
}

/**
 * Builds the search state from a board, or returns null when the board is
 * already contradictory (two peers sharing a digit — no completion exists).
 */
function initMasks(board: Uint8Array): SearchState | null {
  const state: SearchState = {
    grid: new Uint8Array(board),
    solution: null,
    rows: Array.from({ length: 9 }, () => 0),
    cols: Array.from({ length: 9 }, () => 0),
    boxes: Array.from({ length: 9 }, () => 0),
  };
  for (let i = 0; i < BOARD_SIZE; i++) {
    const digit = getCell(board, i);
    if (digit === 0) continue;
    const bit = 1 << digit;
    const r = rowOf(i);
    const c = colOf(i);
    const b = boxOf(i);
    const used = (state.rows[r] ?? 0) | (state.cols[c] ?? 0) | (state.boxes[b] ?? 0);
    if ((used & bit) !== 0) return null;
    state.rows[r] = (state.rows[r] ?? 0) | bit;
    state.cols[c] = (state.cols[c] ?? 0) | bit;
    state.boxes[b] = (state.boxes[b] ?? 0) | bit;
  }
  return state;
}

function place(state: SearchState, index: number, digit: number): void {
  setCell(state.grid, index, digit);
  const bit = 1 << digit;
  const r = rowOf(index);
  const c = colOf(index);
  const b = boxOf(index);
  state.rows[r] = (state.rows[r] ?? 0) | bit;
  state.cols[c] = (state.cols[c] ?? 0) | bit;
  state.boxes[b] = (state.boxes[b] ?? 0) | bit;
}

function unplace(state: SearchState, index: number, digit: number): void {
  setCell(state.grid, index, 0);
  const complement = ~(1 << digit);
  const r = rowOf(index);
  const c = colOf(index);
  const b = boxOf(index);
  state.rows[r] = (state.rows[r] ?? 0) & complement;
  state.cols[c] = (state.cols[c] ?? 0) & complement;
  state.boxes[b] = (state.boxes[b] ?? 0) & complement;
}

function bitCount(mask: number): number {
  let n = 0;
  while (mask !== 0) {
    mask &= mask - 1;
    n++;
  }
  return n;
}

/** The candidate digits for a 9-bit candidate mask, ascending (1–9). */
function candidateDigits(candidates: number, rng?: Random): number[] {
  const digits: number[] = [];
  for (let d = 1; d <= 9; d++) {
    if ((candidates & (1 << d)) !== 0) digits.push(d);
  }
  if (rng !== undefined) {
    // Fisher–Yates over the candidate list, drawn from the seeded stream.
    for (let i = digits.length - 1; i > 0; i--) {
      const j = rng.nextInt(i + 1);
      const a = digits[i] ?? 0;
      const b = digits[j] ?? 0;
      digits[i] = b;
      digits[j] = a;
    }
  }
  return digits;
}

/**
 * Depth-first MRV search. Returns the number of solutions found in this
 * subtree (at most `limit`); the working grid is fully restored on return,
 * and the first complete grid found is recorded on `state.solution`.
 */
function search(state: SearchState, limit: number, rng?: Random): number {
  // MRV: pick the empty Cell with the fewest candidates. Ties break by
  // index order — arbitrary but deterministic (D14).
  let best = -1;
  let bestCandidates = 0;
  let bestCount = 10;
  for (let i = 0; i < BOARD_SIZE; i++) {
    if (getCell(state.grid, i) !== 0) continue;
    const candidates =
      ALL_DIGITS &
      ~((state.rows[rowOf(i)] ?? 0) | (state.cols[colOf(i)] ?? 0) | (state.boxes[boxOf(i)] ?? 0));
    const count = bitCount(candidates);
    if (count < bestCount) {
      bestCount = count;
      best = i;
      bestCandidates = candidates;
      // 0 candidates: dead end. 1 candidate: forced. Neither improves.
      if (count <= 1) break;
    }
  }
  if (bestCount === 0) return 0;
  if (best === -1) {
    // Complete grid: record it (a copy — the grid is restored on unwind).
    state.solution = state.solution ?? new Uint8Array(state.grid);
    return 1;
  }

  let found = 0;
  for (const digit of candidateDigits(bestCandidates, rng)) {
    place(state, best, digit);
    found += search(state, limit - found, rng);
    unplace(state, best, digit);
    if (found >= limit) return found;
  }
  return found;
}

/**
 * Solves a board, returning a new completed grid or null if unsolvable.
 * The input is never mutated. With an `rng`, candidate order is shuffled by
 * the seeded stream (the generator's fill phase, D15); without one, order is
 * fixed ascending and the result is the first solution in search order.
 */
export function solve(board: Uint8Array, rng?: Random): Uint8Array | null {
  const state = initMasks(board);
  if (state === null) return null;
  return search(state, 1, rng) > 0 ? state.solution : null;
}

/**
 * Counts solutions, stopping at `limit` (D16: pass 2 for uniqueness checks —
 * never count all solutions). RNG-free by construction: the count depends
 * only on the grid and the fixed search order, so it composes cleanly with
 * the seeded design.
 */
export function countSolutions(board: Uint8Array, limit: number): number {
  const state = initMasks(board);
  if (state === null) return 0;
  return search(state, limit);
}