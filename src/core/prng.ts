// Hand-rolled seeded PRNG (D19–D23): mulberry32 or sfc32, string Seeds hashed
// (xmur3-style) before seeding, integer-only arithmetic, fixed consumption
// order. Math.random() is disqualified and forbidden in the generation path.
//
// Scaffold (#8): types only; the PRNG lands with the generator slice.

/** A player-visible puzzle identifier (D26: 8-char lowercase base36). */
export type Seed = string;

/** A seeded stream of integers; deterministic for a given Seed (D23). */
export interface Random {
  /** The next integer in [0, bound). */
  nextInt(bound: number): number;
}