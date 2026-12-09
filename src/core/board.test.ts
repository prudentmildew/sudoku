import { describe, expect, it } from 'vitest';

import { BOARD_SIZE, cellIndex } from './board';

describe('board', () => {
  it('is a flat grid of 81 cells', () => {
    expect(BOARD_SIZE).toBe(81);
  });

  it('indexes cells as row * 9 + col', () => {
    expect(cellIndex(0, 0)).toBe(0);
    expect(cellIndex(3, 5)).toBe(32);
    expect(cellIndex(8, 8)).toBe(80);
  });
});