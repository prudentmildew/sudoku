import { describe, expect, it } from 'vitest';

import { BOARD_SIZE, getCell, setCell } from './board';
import { createGameStore } from './game';
import type { Puzzle } from './generate';

// The game store is the highest seam (spec #7, Testing Decisions #1):
// transitions, the Given guard's silent no-op (D7), copy-on-write
// immutability (D5), and subscribe-only-on-change (D9) are all exercised
// through getState / applyMove / subscribe — DOM-free, in the node
// environment.

/**
 * A hand-built Puzzle: cell 0 and cell 40 are Givens (digits 5 and 7);
 * every other Cell — including 10 — is Blank. Fixed at birth (D3), so the
 * Given mask never changes while the store is alive.
 */
function makePuzzle(): Puzzle {
  const board = new Uint8Array(BOARD_SIZE);
  const givens = new Uint8Array(BOARD_SIZE);
  setCell(board, 0, 5);
  setCell(givens, 0, 1);
  setCell(board, 40, 7);
  setCell(givens, 40, 1);
  return { board, givens };
}

describe('Game State transitions', () => {
  it('starts with the Puzzle board as its Game State', () => {
    const puzzle = makePuzzle();
    const store = createGameStore(puzzle);

    expect(store.getState()).toEqual(puzzle.board);
  });

  it('places a digit in a Blank Cell, leaving the previous state untouched', () => {
    const store = createGameStore(makePuzzle());
    const before = store.getState();

    const after = store.applyMove({ index: 10, digit: 3 });

    // The Move lands: cell 10 holds the digit, every other Cell is as it was.
    expect(after[10]).toBe(3);
    for (let i = 0; i < BOARD_SIZE; i++) {
      if (i !== 10) expect(after[i]).toBe(before[i]);
    }

    // Copy-on-write (D5): the state before the Move is never mutated.
    expect(before[10]).toBe(0);

    // The new Board is the published Game State.
    expect(store.getState()).toBe(after);
  });

  it('erases a Player Entry back to Blank', () => {
    const store = createGameStore(makePuzzle());
    store.applyMove({ index: 10, digit: 3 });

    const erased = store.applyMove({ index: 10, digit: 0 });

    expect(erased[10]).toBe(0);
    expect(store.getState()).toBe(erased);
  });
});

describe('illegal Moves are silent no-ops', () => {
  it('is a silent no-op on a Given: same state reference, board untouched', () => {
    const store = createGameStore(makePuzzle());
    const before = store.getState();

    // Cell 0 is a Given holding 5; trying to overwrite it changes nothing.
    const after = store.applyMove({ index: 0, digit: 9 });

    expect(after).toBe(before);
    expect(store.getState()).toBe(before);
    expect(getCell(before, 0)).toBe(5);
  });

  it('is a silent no-op off the board: same state reference, whatever the index', () => {
    const store = createGameStore(makePuzzle());
    const before = store.getState();

    // D7: applyMove is total — tests throw no-op moves at it. Off-board
    // indices of every flavor come back as the same reference.
    for (const index of [-1, BOARD_SIZE, 999, 3.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(store.applyMove({ index, digit: 3 })).toBe(before);
    }
    expect(store.getState()).toBe(before);
  });

  it('is a silent no-op on an invalid digit: same state reference, whatever the digit', () => {
    const store = createGameStore(makePuzzle());
    const before = store.getState();

    // D2: digits are plain numbers, validity guarded at the input boundary.
    // Only 0 (erase) and 1–9 (place) are valid; everything else is a no-op.
    for (const digit of [-1, 10, 42, 3.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(store.applyMove({ index: 10, digit })).toBe(before);
    }
    expect(store.getState()).toBe(before);
  });
});

describe('Moves that change nothing', () => {
  it('collapse to the same state reference', () => {
    const store = createGameStore(makePuzzle());
    const blank = store.getState();

    store.applyMove({ index: 10, digit: 3 });
    const placed = store.getState();

    // Re-placing the digit the Cell already holds changes no Cell.
    expect(store.applyMove({ index: 10, digit: 3 })).toBe(placed);

    // A real change still produces a fresh Board (D5).
    const erased = store.applyMove({ index: 10, digit: 0 });
    expect(erased).not.toBe(placed);
    expect(getCell(erased, 10)).toBe(0);

    // Erasing a Cell that is already Blank changes no Cell — and the
    // original state is untouched throughout (D5). Observers can trust
    // "reference changed ⇔ something happened" (D9).
    expect(store.applyMove({ index: 10, digit: 0 })).toBe(erased);
    expect(getCell(blank, 10)).toBe(0);
  });
});

describe('subscriptions', () => {
  it('notifies subscribers only when the state reference changes', () => {
    const store = createGameStore(makePuzzle());
    const seen: Uint8Array[] = [];
    const unsubscribe = store.subscribe(() => {
      seen.push(store.getState());
    });

    // No-op Moves notify nobody (D7, D9).
    store.applyMove({ index: 0, digit: 9 });
    store.applyMove({ index: 99, digit: 1 });
    store.applyMove({ index: 10, digit: 12 });
    expect(seen).toHaveLength(0);

    // A real Move notifies once, seeing the new state.
    const after = store.applyMove({ index: 10, digit: 3 });
    expect(seen).toEqual([after]);

    // Unsubscribing silences the listener.
    unsubscribe();
    store.applyMove({ index: 11, digit: 4 });
    expect(seen).toEqual([after]);
  });

  it('notifies every subscriber, and unsubscribe only removes its own', () => {
    const store = createGameStore(makePuzzle());
    let firstCalls = 0;
    let secondCalls = 0;
    const unsubscribeFirst = store.subscribe(() => {
      firstCalls++;
    });
    store.subscribe(() => {
      secondCalls++;
    });

    store.applyMove({ index: 10, digit: 3 });
    expect(firstCalls).toBe(1);
    expect(secondCalls).toBe(1);

    unsubscribeFirst();
    store.applyMove({ index: 11, digit: 4 });
    expect(firstCalls).toBe(1);
    expect(secondCalls).toBe(2);
  });
});
