import { describe, expect, it } from 'vitest';

import { BOARD_SIZE, getCell } from './board';
import { generate } from './generate';
import { countSolutions } from './solver';

// Test-local grid helper: a grid is nine 9-char strings, '0' = Blank.
function formatGrid(board: Uint8Array): string[] {
  const rows: string[] = [];
  for (let r = 0; r < 9; r++) {
    let row = '';
    for (let c = 0; c < 9; c++) row += String(board[r * 9 + c] ?? 0);
    rows.push(row);
  }
  return rows;
}

function countClues(board: Uint8Array): number {
  let n = 0;
  for (let i = 0; i < BOARD_SIZE; i++) {
    if (getCell(board, i) !== 0) n++;
  }
  return n;
}

// Recorded grids (D23): fixed Seeds reproduce these exactly. Any drift in
// the PRNG, solver, or generator arithmetic fails here.
const GOLDEN_SUDOKU = [
  '507300040',
  '000015070',
  '004002500',
  '100003050',
  '050180020',
  '790500600',
  '070000280',
  '900008700',
  '280600903',
];

const GOLDEN_K3V9PQ2X = [
  '108005260',
  '003800704',
  '064007000',
  '891740000',
  '500001800',
  '306008000',
  '080002000',
  '030009400',
  '009030580',
];

const GOLDEN_EMPTY_SEED = [
  '637590204',
  '000630090',
  '000200300',
  '240100670',
  '905000013',
  '000000050',
  '002005030',
  '000302005',
  '080007026',
];

describe('generate golden vectors (D23)', () => {
  it('reproduces the stored grid for Seed "sudoku"', () => {
    expect(formatGrid(generate('sudoku').board)).toEqual(GOLDEN_SUDOKU);
  });

  it('reproduces the stored grid for Seed "k3v9pq2x"', () => {
    expect(formatGrid(generate('k3v9pq2x').board)).toEqual(GOLDEN_K3V9PQ2X);
  });

  it('reproduces the stored grid for the empty Seed', () => {
    expect(formatGrid(generate('').board)).toEqual(GOLDEN_EMPTY_SEED);
  });
});

describe('generate invariants', () => {
  it('is deterministic: the same Seed yields the same Puzzle', () => {
    expect(generate('det-check').board).toEqual(generate('det-check').board);
  });

  it('yields different grids for different Seeds', () => {
    expect(generate('seed-a').board).not.toEqual(generate('seed-b').board);
  });

  it('honors any Seed string as-is (D25)', () => {
    // No validation anywhere: the empty Seed and a spaced Seed are legal.
    expect(() => generate('')).not.toThrow();
    expect(() => generate('  spaced  ')).not.toThrow();
  });

  it('produces a uniquely solvable Puzzle', () => {
    for (const seed of ['sudoku', 'k3v9pq2x', '']) {
      expect(countSolutions(generate(seed).board, 2)).toBe(1);
    }
  });

  it('targets roughly 32 clues (D17)', () => {
    // Measured across a 20-seed spread: every Puzzle lands on exactly the
    // target — the dig stops at 32, and uniqueness never blocks all 49
    // removals in practice.
    for (const seed of ['sudoku', 'k3v9pq2x', 'medium-1', 'medium-2', '']) {
      expect(countClues(generate(seed).board)).toBe(32);
    }
  });

  it('marks every filled Cell as a Given at birth', () => {
    const { board, givens } = generate('givens-check');
    for (let i = 0; i < BOARD_SIZE; i++) {
      expect(givens[i] ?? 0).toBe(getCell(board, i) === 0 ? 0 : 1);
    }
  });
});