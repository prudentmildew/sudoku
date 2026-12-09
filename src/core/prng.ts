// Hand-rolled seeded PRNG (D19–D23): mulberry32 seeded from an xmur3-style
// string hash, integer-only arithmetic, fixed consumption order.
// Math.random() is disqualified and forbidden anywhere in the generation path.
//
// Cross-machine determinism contract (D21–D22): every multiply goes through
// Math.imul, every additive step is coerced back to 32 bits with `| 0`, and
// `>>>` (unsigned) is used throughout — never `>>`. The algorithm constants
// below are pinned as part of the public contract: changing them changes
// every generated Puzzle, so the golden-vector tests (D23) fail by design.

/** A player-visible puzzle identifier (D26: 8-char lowercase base36). */
export type Seed = string;

/** A seeded stream of integers; deterministic for a given Seed (D23). */
export interface Random {
  /** The next integer in [0, bound), for bound ≥ 1. */
  nextInt(bound: number): number;
}

// xmur3 (bryc, jshash): murmur3-style string hash, avalanche-mixing a Seed
// string into a well-distributed 32-bit integer so similar Seeds (e.g. "1"
// and "2") do not produce correlated streams (D20). Constants pinned.
function hashSeed(str: string): number {
  let h = 1779033703 ^ str.length;
  // charCodeAt, not codePointAt: xmur3's pinned algorithm hashes UTF-16
  // code units (D22) — switching would change every hash.
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * A deterministic random stream for the given Seed (D23): mulberry32
 * (Tommy Ettinger, 2017, CC0) over the hashed Seed. Constant 0x6d2b79f5 and
 * the shift/scramble structure are pinned contract (D22).
 */
export function createRandom(seed: Seed): Random {
  let a = hashSeed(seed);
  return {
    nextInt(bound: number): number {
      // Advance state: additive step coerced back to 32 bits (the 2⁵³
      // state-drift pitfall — research §4). `| 0` wraps to signed 32-bit as
      // D21 mandates; Math.trunc would not wrap and the state would drift.
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      // Full 32-bit scramble → exact uniform [0,1) via float division
      // (IEEE-754 doubles are deterministic across engines), then scale.
      const u = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      return Math.floor(u * bound);
    },
  };
}