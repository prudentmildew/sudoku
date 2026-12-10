import { describe, expect, it } from 'vitest';

import { BOARD_SIZE, cellIndex, getCell, setCell } from './board';
import { generate } from './generate';
import { findConflicts, isWin } from './rules';
import { solve } from './solver';

// Derived predicates (spec #7, D11–D12): computed, never stored, and tested
// DOM-free through their public interfaces (ADR-0001, node environment).

/** An all-blank Board, ready to receive test digits. */
function blankBoard(): Uint8Array {
  return new Uint8Array(BOARD_SIZE);
}

describe('findConflicts: peer units', () => {
  it('flags both cells when two peers in a row share a digit', () => {
    const board = blankBoard();
    setCell(board, cellIndex(0, 0), 5);
    setCell(board, cellIndex(0, 4), 5);

    expect(findConflicts(board)).toEqual(new Set([cellIndex(0, 0), cellIndex(0, 4)]));
  });

  it('flags peers sharing a digit down a column', () => {
    const board = blankBoard();
    setCell(board, cellIndex(2, 7), 9);
    setCell(board, cellIndex(6, 7), 9);

    expect(findConflicts(board)).toEqual(new Set([cellIndex(2, 7), cellIndex(6, 7)]));
  });

  it('flags peers sharing a digit inside a 3×3 box', () => {
    const board = blankBoard();
    setCell(board, cellIndex(3, 3), 1);
    setCell(board, cellIndex(5, 5), 1);

    expect(findConflicts(board)).toEqual(new Set([cellIndex(3, 3), cellIndex(5, 5)]));
  });

});

describe('findConflicts: silence and clearing', () => {
  it('stays silent when peers hold different digits', () => {
    const board = blankBoard();
    setCell(board, cellIndex(0, 0), 5);
    setCell(board, cellIndex(0, 4), 6);

    expect(findConflicts(board).size).toBe(0);
  });

  it('ignores Blank cells next to digits', () => {
    const board = blankBoard();
    setCell(board, cellIndex(0, 0), 5);

    expect(findConflicts(board).size).toBe(0);
  });

  it('clears the moment the board is fixed (D11, D36)', () => {
    const board = blankBoard();
    setCell(board, cellIndex(0, 0), 5);
    setCell(board, cellIndex(0, 4), 5);
    expect(findConflicts(board).size).toBe(2);

    // The fix is a new Board (D5) with the duplicate erased; the derived
    // Conflict set follows the Board, computed fresh on every call.
    const fixed = new Uint8Array(board);
    setCell(fixed, cellIndex(0, 4), 0);
    expect(findConflicts(fixed).size).toBe(0);
  });
});

describe('isWin', () => {
  it('is true on a completed grid with no Conflict', () => {
    // A real Puzzle solved to completion: every Cell filled, no duplicates.
    const puzzle = generate('w1n-test');
    const solved = solve(puzzle.board);
    expect(solved).not.toBeNull();

    expect(isWin(solved as Uint8Array)).toBe(true);
  });

  it('is false while any Cell is Blank', () => {
    const puzzle = generate('w1n-test');
    const solved = solve(puzzle.board) as Uint8Array;
    setCell(solved, cellIndex(4, 4), 0);

    expect(isWin(solved)).toBe(false);
  });

  it('is false on a filled grid that still holds a Conflict', () => {
    const puzzle = generate('w1n-test');
    const solved = solve(puzzle.board) as Uint8Array;
    // Overwrite (8,8) with the digit (0,8) already holds: every Cell stays
    // filled, but column 8 now holds a duplicate — filled is not enough (D12).
    setCell(solved, cellIndex(8, 8), getCell(solved, cellIndex(0, 8)));

    expect(isWin(solved)).toBe(false);
  });

  it('is false on an all-blank Board', () => {
    expect(isWin(blankBoard())).toBe(false);
  });
});
