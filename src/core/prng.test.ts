import { describe, expect, it } from 'vitest';

import { createRandom } from './prng';

describe('prng determinism', () => {
  it('produces the same stream for the same Seed', () => {
    const a = createRandom('hello');
    const b = createRandom('hello');
    const streamA: number[] = [];
    const streamB: number[] = [];
    for (let i = 0; i < 50; i++) {
      streamA.push(a.nextInt(1_000_000));
      streamB.push(b.nextInt(1_000_000));
    }
    expect(streamA).toEqual(streamB);
  });

  it('produces different streams for different Seeds', () => {
    const a = createRandom('hello');
    const b = createRandom('world');
    const streamA: number[] = [];
    const streamB: number[] = [];
    for (let i = 0; i < 10; i++) {
      streamA.push(a.nextInt(1_000_000));
      streamB.push(b.nextInt(1_000_000));
    }
    expect(streamA).not.toEqual(streamB);
  });

  it('decorrelates similar Seeds (D20: hashed before seeding)', () => {
    // Single-character Seeds "1" and "2" differ by one bit pre-hash; xmur3
    // must avalanche them into unrelated streams.
    const a = createRandom('1');
    const b = createRandom('2');
    expect(a.nextInt(1_000_000)).not.toBe(b.nextInt(1_000_000));
  });

  it('accepts the empty Seed', () => {
    const a = createRandom('');
    const b = createRandom('');
    expect(a.nextInt(1_000_000)).toBe(b.nextInt(1_000_000));
  });
});

describe('prng range', () => {
  it('keeps nextInt within [0, bound)', () => {
    const rng = createRandom('range-check');
    for (let i = 0; i < 1000; i++) {
      const v = rng.nextInt(6);
      expect(Number.isInteger(v)).toBe(true);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(6);
    }
  });

  it('returns 0 for bound 1', () => {
    const rng = createRandom('bound-one');
    for (let i = 0; i < 100; i++) {
      expect(rng.nextInt(1)).toBe(0);
    }
  });
});

describe('prng golden vectors (D23)', () => {
  // Recorded streams pin the algorithm and constants as part of the contract
  // (D22): any drift in mulberry32/xmur3 arithmetic fails here.
  it('reproduces the recorded stream for Seed "sudoku"', () => {
    const rng = createRandom('sudoku');
    const vals: number[] = [];
    for (let i = 0; i < 8; i++) vals.push(rng.nextInt(1_000_000));
    expect(vals).toEqual([57370, 632839, 372525, 851988, 377821, 753757, 123067, 162824]);
  });

  it('reproduces the recorded stream for Seed "k3v9pq2x"', () => {
    const rng = createRandom('k3v9pq2x');
    const vals: number[] = [];
    for (let i = 0; i < 8; i++) vals.push(rng.nextInt(1_000_000));
    expect(vals).toEqual([798074, 835792, 480842, 608230, 545190, 883321, 468624, 986040]);
  });
});