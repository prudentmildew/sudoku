import { describe, expect, it } from 'vitest';

import { BOARD_SIZE } from './board';
import { createRandom, type Random } from './prng';
import { countSolutions, solve } from './solver';

// Test-local grid helpers: a grid is nine 9-char strings, '0' = Blank.
function parseGrid(rows: readonly string[]): Uint8Array {
  const board = new Uint8Array(BOARD_SIZE);
  rows.forEach((row, r) => {
    for (let c = 0; c < 9; c++) {
      board[r * 9 + c] = row.charCodeAt(c) - 48;
    }
  });
  return board;
}

function formatGrid(board: Uint8Array): string[] {
  const rows: string[] = [];
  for (let r = 0; r < 9; r++) {
    let row = '';
    for (let c = 0; c < 9; c++) row += String(board[r * 9 + c] ?? 0);
    rows.push(row);
  }
  return rows;
}

function mustSolve(board: Uint8Array, rng?: Random): Uint8Array {
  const solved = solve(board, rng);
  if (solved === null) throw new Error('expected the solver to find a solution');
  return solved;
}

// The classic published example (Wikipedia: Sudoku) — a known-good literal
// independent of this implementation.
const WIKIPEDIA_PUZZLE = [
  '530070000',
  '600195000',
  '098000060',
  '800060003',
  '400803001',
  '700020006',
  '060000280',
  '000419005',
  '000080079',
];

const WIKIPEDIA_SOLUTION = [
  '534678912',
  '672195348',
  '198342567',
  '859761423',
  '426853791',
  '713924856',
  '961537284',
  '287419635',
  '345286179',
];

// Two 5s share row 0 — no completion can exist.
const UNSOLVABLE = ['500000005', '000000000', '000000000', '000000000', '000000000', '000000000', '000000000', '000000000', '000000000'];

function isCompleteValidGrid(board: Uint8Array): boolean {
  // Test-local independent validator: every row, column, and box is a
  // permutation of digits 1–9.
  const seen = (cells: Iterable<number>): boolean => {
    const digits = new Set<number>();
    for (const i of cells) {
      const d = board[i] ?? 0;
      if (d === 0 || digits.has(d)) return false;
      digits.add(d);
    }
    return digits.size === 9;
  };
  for (let r = 0; r < 9; r++) {
    if (!seen(Array.from({ length: 9 }, (_, c) => r * 9 + c))) return false;
  }
  for (let c = 0; c < 9; c++) {
    if (!seen(Array.from({ length: 9 }, (_, r) => r * 9 + c))) return false;
  }
  for (let b = 0; b < 9; b++) {
    const br = Math.floor(b / 3) * 3;
    const bc = (b % 3) * 3;
    const cells: number[] = [];
    for (let dr = 0; dr < 3; dr++) {
      for (let dc = 0; dc < 3; dc++) cells.push((br + dr) * 9 + bc + dc);
    }
    if (!seen(cells)) return false;
  }
  return true;
}

describe('solve', () => {
  it('solves a known puzzle to its known solution', () => {
    expect(formatGrid(mustSolve(parseGrid(WIKIPEDIA_PUZZLE)))).toEqual(WIKIPEDIA_SOLUTION);
  });

  it('does not mutate the input board', () => {
    const puzzle = parseGrid(WIKIPEDIA_PUZZLE);
    const copy = puzzle.slice();
    mustSolve(puzzle);
    expect(puzzle).toEqual(copy);
  });

  it('returns null for an unsolvable board', () => {
    expect(solve(parseGrid(UNSOLVABLE))).toBeNull();
  });

  it('fills an empty grid deterministically when seeded', () => {
    const a = mustSolve(new Uint8Array(BOARD_SIZE), createRandom('fill-a'));
    const b = mustSolve(new Uint8Array(BOARD_SIZE), createRandom('fill-a'));
    const c = mustSolve(new Uint8Array(BOARD_SIZE), createRandom('fill-b'));
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
  });

  it('fills a complete, valid grid when seeded', () => {
    expect(isCompleteValidGrid(mustSolve(new Uint8Array(BOARD_SIZE), createRandom('fill-valid')))).toBe(true);
  });
});

describe('countSolutions', () => {
  it('counts the unique solution of a known puzzle as exactly 1', () => {
    expect(countSolutions(parseGrid(WIKIPEDIA_PUZZLE), 2)).toBe(1);
  });

  it('counts 0 for an unsolvable board', () => {
    expect(countSolutions(parseGrid(UNSOLVABLE), 2)).toBe(0);
  });

  it('stops counting at the limit (D16)', () => {
    // The empty grid has ~6.7e21 solutions; limit 2 must return 2.
    expect(countSolutions(new Uint8Array(BOARD_SIZE), 2)).toBe(2);
  });

  it('does not mutate the input board', () => {
    const puzzle = parseGrid(WIKIPEDIA_PUZZLE);
    const copy = puzzle.slice();
    countSolutions(puzzle, 2);
    expect(puzzle).toEqual(copy);
  });
});