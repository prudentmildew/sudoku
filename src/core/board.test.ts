import { describe, expect, it } from 'vitest';

import {
  BOARD_SIZE,
  boxOf,
  cellIndex,
  colOf,
  getCell,
  peersOf,
  rowOf,
  setCell,
} from './board';

describe('board indexing', () => {
  it('is a flat grid of 81 cells', () => {
    expect(BOARD_SIZE).toBe(81);
  });

  it('indexes cells as row * 9 + col', () => {
    expect(cellIndex(0, 0)).toBe(0);
    expect(cellIndex(3, 5)).toBe(32);
    expect(cellIndex(8, 8)).toBe(80);
  });

  it('maps flat indices to row, column, and box', () => {
    // Row and column of a flat index (D1: index = row * 9 + col).
    expect(rowOf(0)).toBe(0);
    expect(rowOf(32)).toBe(3);
    expect(rowOf(80)).toBe(8);
    expect(colOf(0)).toBe(0);
    expect(colOf(32)).toBe(5);
    expect(colOf(80)).toBe(8);

    // 3×3 box: boxOf = floor(row / 3) * 3 + floor(col / 3).
    expect(boxOf(0)).toBe(0);
    expect(boxOf(2)).toBe(0);
    expect(boxOf(8)).toBe(2);
    expect(boxOf(12)).toBe(1);
    expect(boxOf(40)).toBe(4);
    expect(boxOf(72)).toBe(6);
    expect(boxOf(80)).toBe(8);
  });
});

describe('board accessors', () => {
  it('reads and writes cell digits through the accessors', () => {
    const board = new Uint8Array(BOARD_SIZE);
    expect(getCell(board, 0)).toBe(0);

    setCell(board, 40, 7);
    expect(getCell(board, 40)).toBe(7);

    setCell(board, 40, 0);
    expect(getCell(board, 40)).toBe(0);
  });
});

describe('board peers', () => {
  it('gives every cell exactly its 20 peers', () => {
    for (let i = 0; i < BOARD_SIZE; i++) {
      const peers = peersOf(i);
      expect(peers.length).toBe(20);
      // Self is never a peer.
      expect(peers).not.toContain(i);
      expect(new Set(peers).size).toBe(20);
      for (const p of peers) {
        expect(p).toBeGreaterThanOrEqual(0);
        expect(p).toBeLessThan(BOARD_SIZE);
      }
    }
  });

  it('lists cell 0 peers as row, column, and box mates', () => {
    // Row 0: cells 1–8. Column 0: 9, 18, …, 72. Box 0 (rows 0–2, cols 0–2):
    // 10, 11, 19, 20 beyond those already listed.
    expect(new Set(peersOf(0))).toEqual(
      new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 18, 19, 20, 27, 36, 45, 54, 63, 72]),
    );
  });

  it('has symmetric peer relations', () => {
    for (let i = 0; i < BOARD_SIZE; i++) {
      for (const p of peersOf(i)) {
        expect(peersOf(p)).toContain(i);
      }
    }
  });
});