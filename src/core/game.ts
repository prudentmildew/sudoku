// Game State is the Board and nothing else (D4). The store is a factory
// closure exposing getState / applyMove / subscribe (D8) — no classes, no DOM
// knowledge anywhere in the game layer.
//
// The Move guard makes applyMove total (D7): illegal Moves — Given target,
// off-board index, invalid digit — are silent no-ops returning the same state
// reference. The Selection (D10) lives entirely apart from all of this: it is
// never part of a Move and never changes the puzzle.

import { BOARD_SIZE, getCell, setCell } from './board';
import type { Puzzle } from './generate';
import type { CellIndex } from './rules';

/** A digit the player places, or erases (digit 0), in one non-Given Cell (D6). */
export interface Move {
  readonly index: CellIndex;
  readonly digit: number;
}

/** One small store interface (D8): read, move, observe. */
export interface GameStore {
  getState(): Uint8Array;
  applyMove(move: Move): Uint8Array;
  subscribe(listener: () => void): () => void;
}

/**
 * The Move guard (D7): applyMove is total, so illegal Moves — off-board
 * index, invalid digit (D2 guards validity here at the input boundary),
 * Given target — are silent no-ops. A Move that changes no Cell (the same
 * digit re-placed, a Blank erased) collapses too, which keeps D9 honest:
 * a changed reference is always a real change.
 */
function isNoOpMove(state: Uint8Array, givens: Uint8Array, move: Move): boolean {
  if (
    !Number.isInteger(move.index) ||
    move.index < 0 ||
    move.index >= BOARD_SIZE
  ) {
    return true;
  }
  if (!Number.isInteger(move.digit) || move.digit < 0 || move.digit > 9) {
    return true;
  }
  if (getCell(givens, move.index) !== 0) {
    return true;
  }
  return getCell(state, move.index) === move.digit;
}

/**
 * The store factory (D8): a closure over the Game State, born from the
 * Puzzle's Board. The Givens mask rides along as a fixed birth constant —
 * it is never Game State (D4: a Move can't change it), it only guards.
 */
export function createGameStore(puzzle: Puzzle): GameStore {
  let state = puzzle.board;
  const listeners = new Set<() => void>();

  return {
    getState(): Uint8Array {
      return state;
    },

    applyMove(move: Move): Uint8Array {
      if (isNoOpMove(state, puzzle.givens, move)) {
        return state;
      }

      // Copy-on-write (D5): the transition produces a fresh Board, publishes
      // it, and notifies — subscribers fire only here, only on a real change.
      const next = new Uint8Array(state);
      setCell(next, move.index, move.digit);
      state = next;
      for (const listener of listeners) {
        listener();
      }
      return next;
    },

    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
