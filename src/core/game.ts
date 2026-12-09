// Game State is the Board and nothing else (D4). The store is a factory
// closure exposing getState / applyMove / subscribe (D8) — no classes, no DOM
// knowledge anywhere in the game layer.
//
// Scaffold (#8): interface only. The factory and the Move guard (silent
// no-op, same-reference return, D7) land with the slice that needs them.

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