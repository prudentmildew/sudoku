import { describe, expect, it } from 'vitest';

import { BOARD_SIZE, cellIndex, setCell } from '../core/board';
import type { ConflictSet } from '../core/rules';
import { computeUpdates } from './render';

// The render pipeline (spec #7, D38): computeUpdates is the pure half — a
// cell-by-cell diff of last-rendered vs. next (D32) — tested here with no
// DOM at all. applyUpdates is thin imperative glue, deliberately untested
// (ADR-0001: a test that needs a DOM means the code under test has leaked).

/** An all-blank Board with an all-blank Given mask. */
function blankBoards(): { board: Uint8Array; givens: Uint8Array } {
  return { board: new Uint8Array(BOARD_SIZE), givens: new Uint8Array(BOARD_SIZE) };
}

const NO_CONFLICTS: ConflictSet = new Set();

describe('computeUpdates: digit diffing', () => {
  it('on the first render, updates every Cell with its full state', () => {
    const { board, givens } = blankBoards();
    setCell(board, cellIndex(0, 0), 5);
    setCell(givens, cellIndex(0, 0), 1);
    setCell(board, cellIndex(4, 4), 7);

    const updates = computeUpdates(null, board, null, NO_CONFLICTS, givens);

    expect(updates).toHaveLength(BOARD_SIZE);
    const first = updates[0];
    expect(first).toEqual({
      index: cellIndex(0, 0),
      digit: 5,
      isGiven: true,
      isConflict: false,
    });
    // A player-placed digit is not given.
    expect(updates[cellIndex(4, 4)]).toEqual({
      index: cellIndex(4, 4),
      digit: 7,
      isGiven: false,
      isConflict: false,
    });
    // A Blank stays blank.
    expect(updates[cellIndex(8, 8)]).toEqual({
      index: cellIndex(8, 8),
      digit: 0,
      isGiven: false,
      isConflict: false,
    });
  });

  it('after that, updates only the Cells whose digit actually changed', () => {
    const { board, givens } = blankBoards();
    const prevBoard = new Uint8Array(board);
    setCell(board, cellIndex(2, 3), 4);
    const prev = { board: prevBoard, givens, selection: null, conflicts: NO_CONFLICTS };

    const updates = computeUpdates(prev, board, null, NO_CONFLICTS, givens);

    expect(updates).toEqual([
      { index: cellIndex(2, 3), digit: 4, isGiven: false, isConflict: false },
    ]);
  });
});

describe('computeUpdates: conflict diffing, Selection, and purity', () => {
  it('updates exactly the two peers when a Conflict appears (D36)', () => {
    const { board, givens } = blankBoards();
    const a = cellIndex(0, 0);
    // b shares a row with a.
    const b = cellIndex(0, 8);
    setCell(board, a, 5);
    setCell(board, b, 5);
    const conflicts: ConflictSet = new Set([a, b]);
    const prev = { board: new Uint8Array(board), givens, selection: null, conflicts: NO_CONFLICTS };

    const updates = computeUpdates(prev, board, null, conflicts, givens);

    expect(updates).toEqual([
      { index: a, digit: 5, isGiven: false, isConflict: true },
      { index: b, digit: 5, isGiven: false, isConflict: true },
    ]);
  });

  it('clears a Conflict by diffing old vs. new the moment the board is fixed', () => {
    const { board: broken, givens } = blankBoards();
    const a = cellIndex(0, 0);
    // b shares a row with a.
    const b = cellIndex(0, 8);
    setCell(broken, a, 5);
    setCell(broken, b, 5);
    // The fix is a new Board (D5) with the duplicate erased; conflicts are
    // derived per Board (D11), so the new set is empty.
    const fixed = new Uint8Array(broken);
    setCell(fixed, b, 0);
    const prev = {
      board: broken,
      givens,
      selection: null,
      conflicts: new Set([a, b]) as ConflictSet,
    };

    const updates = computeUpdates(prev, fixed, null, new Set(), givens);

    // Both peers diff: b's digit changed, and each peer's Conflict flag went
    // true → false (D36: class-diffed old vs. new).
    expect(updates).toEqual([
      { index: a, digit: 5, isGiven: false, isConflict: false },
      { index: b, digit: 0, isGiven: false, isConflict: false },
    ]);
  });

});

describe('computeUpdates: Selection and purity', () => {
  it('produces no updates for a Selection-only change — native focus paints it (D33, D39)', () => {
    const { board, givens } = blankBoards();
    const prev = { board, givens, selection: null, conflicts: NO_CONFLICTS };

    const updates = computeUpdates(prev, board, cellIndex(4, 4), NO_CONFLICTS, givens);

    expect(updates).toEqual([]);
  });

  it('is pure: neither input Board is mutated', () => {
    const { board, givens } = blankBoards();
    const prevBoard = new Uint8Array(board);
    setCell(prevBoard, cellIndex(1, 1), 2);
    setCell(board, cellIndex(1, 1), 3);
    const prev = { board: prevBoard, givens, selection: null, conflicts: NO_CONFLICTS };
    const prevCopy = new Uint8Array(prevBoard);
    const boardCopy = new Uint8Array(board);
    const givensCopy = new Uint8Array(givens);

    computeUpdates(prev, board, null, NO_CONFLICTS, givens);

    expect(prevBoard).toEqual(prevCopy);
    expect(board).toEqual(boardCopy);
    expect(givens).toEqual(givensCopy);
  });
});
