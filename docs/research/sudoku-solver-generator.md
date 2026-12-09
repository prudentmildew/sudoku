# Research: Sudoku solver, generator, and seeded PRNG options

> Context: research for [issue #2 — "Research: sudoku solver, generator, and seeded PRNG options"](https://github.com/prudentmildew/test-001/issues/2).
> Planning input for a minimal browser sudoku game (TypeScript strict, Vite, vitest, no framework, learning project).
> Researched 2026-12-09. Facts below are cited to primary sources (author's own papers/code/docs where possible).

## TL;DR recommendations

1. **Solver**: recursive backtracking over an 81-cell grid with 9-bit used-digit masks per row/column/box, branching on the most-constrained cell (minimum remaining values, MRV). Optional naked/hidden-single propagation as a fast path. No DLX/exact-cover machinery needed.
2. **Generator**: fill a complete grid with the same solver (candidate order shuffled by the seeded PRNG), then **dig**: visit cells in random order, tentatively remove each given, keep the removal only if the puzzle still has exactly one solution, otherwise restore. Optionally remove 180°-symmetric pairs for aesthetics.
3. **Uniqueness check**: one solution-counting solver with a `limit` parameter; **stop counting at 2**. `countSolutions(puzzle, 2) === 1` ⇔ unique. Never count all solutions.
4. **PRNG**: hand-rolled 32-bit integer PRNG — **mulberry32** (simplest, ample quality) or **sfc32** (best quality-per-line, still ~10 lines) — seeded from a string via a small hash like **xmur3**. Do **not** use `Math.random()` (not seedable, by design), raw xorshift32/128 (weak low bits), or a library unless a dependency is acceptable (`seedrandom`, ARC4-based). Determinism across runs/machines comes from: integer-only arithmetic (`Math.imul`, `| 0`, `>>> 0`), a fixed PRNG consumption order, and golden-vector vitest tests.

---

## 1. Backtracking solver structure

### Constraint model

A sudoku grid has 81 squares grouped into 27 **units** (9 rows, 9 columns, 9 boxes); each square belongs to exactly 3 units and has 20 **peers**. The rule: each unit must contain a permutation of digits 1–9, equivalently no two peers share a digit [1, "Sudoku Notation" section]. Precompute, once, the three units (or peer list) per cell so hot loops never do index arithmetic.

### Candidate representation — three viable options

| Option | Description | Trade-off |
|---|---|---|
| **Per-cell candidate sets** (Norvig) | Each square maps to its set of still-possible digits; the fundamental operation is *elimination* — remove a digit from a square and propagate | Simple, mirrors human solving; copying state per search branch is cheap if candidates are strings/immutable [1] |
| **9-bit used-digit masks** (bitmask) | Keep one 9-bit mask per row, column, box (`ALL_DIGITS = 0b1111111110`; bit *n* set = digit *n* used). Cell candidates = `ALL & ~(rowMask \| colMask \| boxMask)`. Place = OR into 3 masks, unplace = AND with complement; candidate count = popcount (small lookup table) | Fastest in JS; candidates never stored per cell, only computed for the branching cell [2] |
| **Exact cover + DLX** (Knuth) | Formulate sudoku as an exact-cover problem (729 candidate placements × 324 constraints: cell-filled, row-digit, column-digit, box-digit) and solve with Dancing Links | Powerful general technique, but heavy machinery for this project; overkill [3] |

Norvig explicitly chose candidate sets as immutable-ish strings so each recursive branch can copy state cheaply (`values.copy()`), noting the alternative is tracking and undoing changes ("backtracking search"), which is "complicated when each assignment can lead to many other changes via constraint propagation" [1]. For a TypeScript implementation the bitmask approach [2] avoids allocation entirely and is the better default; the masks double as the propagation state.

### Constraint propagation (optional fast path)

Norvig's two human strategies are exactly naked/hidden singles, and they're cheap to implement as propagation on top of the masks [1]:

1. **Naked single**: if a square has one candidate left, eliminate that digit from its peers.
2. **Hidden single**: if a unit has only one place a digit can go, assign it there.

Propagation is implemented as `eliminate(square, digit)` returning failure on contradiction (empty candidate set, or a digit with no place in some unit); `assign(s, d)` = eliminate all other candidates [1]. Contradiction detection falls out for free — important for the generator, where dead ends must be detected and backtracked.

### Search and variable ordering

With propagation in place, search is depth-first: pick an unfilled square, try each candidate, recurse; undo on failure [1]. The key heuristic is **MRV (minimum remaining values)**: branch on the empty square with the fewest candidates — a cell with 1 candidate is forced (free), a cell with 0 means dead end (immediate backtrack) [1][2]. Norvig's measurements justify this:

- On his set of 95 hard puzzles, propagation + MRV search considered **on average 64 possibilities** and explicitly searched **at most 16 of the 61 unfilled squares**; the rest was handled by propagation [1].
- Runtime: 50 easy puzzles avg 0.01 s, 95 hard puzzles avg 0.04 s / max 0.18 s, in Python 2.5 [1]. A TypeScript bitmask implementation should be comparable or faster (a recent browser-TS implementation reports filling an empty grid in ~0.2 ms and solving generated puzzles in single-digit milliseconds [2]).

**Caution — heavy-tailed runtimes on pathological grids**: Norvig's million-random-puzzle experiment found solving times are heavy-tailed: one impossible puzzle took 1,439 s, and value-ordering randomization changed one puzzle's runtime by ~10,000× (27/30 trials < 0.02 s vs 3 trials ≈ 190 s) [1]. Mitigation for the generator: MRV + propagation keeps typical cases trivial, and the dig-based generator below never asks the solver to analyze arbitrary garbage grids — only grids derived from valid completed ones.

### Recommended solver outline

```
solve(grid, { limit = 1 }):
  repeat:
    for each empty cell: candidates = ALL & ~(rowMask|colMask|boxMask)
    if any cell has 0 candidates: return failure
    if all cells filled: record solution; return solutions >= limit
    pick empty cell with fewest candidates (MRV; ties arbitrary but deterministic)
    for each candidate digit (in fixed or seeded-shuffled order):
      place(cell, digit); recurse; unplace(cell, digit)
```

`limit` is the parameter that turns the solver into a uniqueness checker (§3) [2].

---

## 2. Digging strategy — which cells to remove

### Two families of generation

- **Fill-and-check** (Norvig's `random_puzzle`): shuffle all 81 squares, fill each with a random candidate digit (respecting constraints), restart on contradiction, stop at ≥17 filled squares with ≥8 distinct digits. Result is **not guaranteed unique** — Norvig reports many multi-solution puzzles and ~0.2% with no solution [1]. Rejected as the primary strategy (it needs the uniqueness check anyway, but with less control over the final clue count).
- **Fill-then-dig** (standard): build one complete valid grid first, then remove givens one at a time, checking uniqueness after every removal [4][5][2]. This is the recommended approach: every intermediate state is a sub-puzzle of a valid grid, and the uniqueness gate guarantees the output.

### The dig loop

1. Generate a complete grid (§1 solver on an empty grid, candidate order shuffled by the seeded PRNG) [2].
2. Visit cells in a random order drawn from the seeded PRNG (Fisher–Yates over the 81 indices) [4][5].
3. For each visited cell: save the digit, set the cell to empty, run `countSolutions(grid, 2)`.
   - If the count is still 1 → keep the removal.
   - If ≥2 → restore the digit [4][5][2].
4. Stop when a target clue count is reached or no more cells can be removed [2].

### Symmetric-pair variant (aesthetic option)

Instead of removing single cells, remove each clue **together with its 180° mirror** (cell `i` and `80 − i`), which produces visually symmetric puzzles like printed ones. A pair removal is kept only if uniqueness survives; pairs alone tend to stop slightly above the target (one implementation reports ~27.6 clues from pairs alone vs ~26.0 with a follow-up single-cell pass for "hard" puzzles, at the cost of some asymmetry) [2]. For a minimal game, plain single-cell digging is sufficient; symmetry is a nice-to-have.

### How few clues is too few?

McGuire, Tugemann & Civario proved computationally (2012; *Experimental Mathematics* 2014) that **no 16-clue sudoku has a unique solution — 17 is the minimum** [6]. So a target clue count below 17 is unreachable by any dig strategy; practical targets used in the wild: ~40 (easy), ~32 (medium), ~26 (hard) [2]. Note that clue count is a coarse difficulty proxy — difficulty is really about which solving techniques are required; an implementation can gate "easy/medium" on solvability by naked+hidden singles alone (`solvableWithSingles`) [2]. Norvig independently notes puzzles with <17 filled squares or <8 distinct digits are known to have duplicate solutions [1].

---

## 3. The uniqueness check — how many solutions to count

**Count solutions with early termination at 2; a puzzle is unique iff the count is exactly 1.**

- The counting solver is the §1 solver with a `limit` parameter: increment a counter at each complete grid, and stop the whole search once `solutions >= limit` [2].
- **Why 2**: one solution proves uniqueness; a second solution proves non-uniqueness. A third adds no information. Multiple independent write-ups of generators converge on this: "remove cells one at a time in random order, and after each removal use a solver to check that the puzzle still has exactly one solution" [4]; "count the solutions — stopping at 2" [5]; `count_solutions(grid, limit=2)` with "early stop for uniqueness check" [7].
- **Why not count all solutions**: counting every solution of a non-unique puzzle "wastes significant CPU time" and can in principle run very long (Norvig's heavy-tailed data, §1) [5][1]. Early exit bounds the worst case per removal.
- **Cost when the puzzle *is* unique**: the search must still explore all branches to prove no second solution exists, but with MRV branching this is "only about twice the cost of a plain solve" in a bitmask implementation [2]. Since generation is offline-ish (per puzzle, ~5–15 ms average in one TS implementation [2]), this is fine on the main thread.
- The check is deterministic given the grid — it depends only on the solver's search order, not on any RNG — so it composes cleanly with the seeded design: same seed → same dig decisions → same puzzle [2].

---

## 4. Seeded PRNG options in plain TypeScript

### Why not `Math.random()`

`Math.random()`'s seed "cannot be chosen or reset by the user" — the implementation selects it (ECMA-262 §sec-math.random; MDN states this verbatim) [8]. It is therefore disqualified by the hard requirement. (V8/Chrome/Node/Firefox/Safari happen to use `xorshift128+` internally [9], but that's an undocumented implementation detail with an unpredictable per-isolate seed, not a contract — and Chrome only switched to it in 2015 after quality concerns with its previous MWC generator [10].)

### Candidates (all hand-rollable in ~10 lines)

| PRNG | State | Period | Quality notes | Verdict for this project |
|---|---|---|---|---|
| **mulberry32** (Tommy Ettinger, 2017, CC0) [11] | 32-bit | exactly 2³² (state visits every uint32 before cycling) | Passes gjrand's 13 tests, total P-value 0.984 (4 GB) / 0.753 (16 GB), all tests passed [11]. **Not equidistributed**: ~⅓ of all uint32 values are unreachable; PractRand fails it at 32 GB (period exceeded) — author's own 2022 retraction comment [11]. bryc: "best 2³²-state JS PRNG", very fast [12] | **Fine.** A sudoku generator consumes at most thousands of numbers; neither the holes nor the 2³² period matter at that scale. Simplest option. |
| **splitmix32** (Weyl sequence + murmur3-style mixer) [12] | 32-bit | 2³² (counter-based, all outputs reachable) | Ettinger's recommended replacement for mulberry32; equidistributed, no unreachable values [11]. Slightly more ops than mulberry32 | Good alternative if you want full equidistribution. |
| **sfc32** ("Small Fast Counting", Chris Doty-Humphrey, from PractRand) [12][13] | 128-bit (a,b,c,d + counter) | ≥2⁶⁴ region of interest | Passes PractRand and TestU01 SmallCrush/BigCrush [12]; Vigna's shootout lists SFC64 with no statistical failures and period ≥2⁶⁴ [9]. bryc: "best 2¹²⁸-state JS PRNG" [12]. Needs a seeding procedure (PractRand's: fill state from seed, run ~12 warmup iterations) [12] | **Best quality per line.** Slightly longer to set up than mulberry32. |
| xorshift32 / xorshift128 (Marsaglia 2003) [14] | 32/128-bit | 2ᵏ − 1 | Periods proven; "seem to pass tests of randomness" *of that era* [14]. But bryc: all xorshift variants "suffer from" poor low-bit randomness, failing linear-complexity and binary-rank tests [12]; Vigna's xorshift-based generators are "entirely superseded" by xoshiro [9] | **Avoid.** Popular in snippets, weakest of the bunch. |
| xoshiro128\*\* / xoshiro128++ (Blackman & Vigna) [9] | 128-bit | 2¹²⁸ − 1 | Excellent quality; xoshiro128\*\* is fully equidistributed [9]. bryc: "fast and totally acceptable, but has poor randomness in the lower bits" for the JS ports [12]. Seeding needs SplitMix to expand a small seed into the 128-bit state [9] | Overkill here; fine if chosen, but more code than mulberry32/sfc32. |
| **seedrandom** (David Bau, npm) [15] | ARC4 state (~2¹⁶⁰⁰) | — | Library: `seedrandom("my-seed")` → deterministic stream; well-established. Caveat from its own README: the standard ARC4 key scheduler cycles short keys (`seedrandom('ab')` ≡ `seedrandom('abab')`), so hash/terminate the seed [15] | The "library" option. Deterministic cross-platform given the same version, but a dependency for something you can write in 10 lines. |

Library verdict: **no library needed**. mulberry32/sfc32 + a string-hash seeder is ~15 lines of dependency-free, fully documented-by-source code — better for a learning project and removes any version-drift risk to cross-machine determinism.

### Seeding from a user-facing string

Most small PRNGs take raw 32-bit integers, and "similar seeds (e.g. 1 and 2) can cause correlations in weaker PRNGs" [12]. Standard fix (bryc's `xmur3`, a murmur3-style string hash): hash the seed string to one or more well-mixed 32-bit words, feed those to the PRNG — `mulberry32(xmur3("my-seed")())`, or `sfc32(xmur3(...)(), ×4)` [12]. Vigna likewise recommends SplitMix to initialize xoshiro state from a 64-bit seed [9].

### JavaScript-specific pitfalls (these break determinism if ignored)

- **Use `Math.imul` for multiplications.** Plain `*` on doubles loses precision above 2⁵³; `Math.imul` does true 32-bit integer multiply [12][16].
- **Coerce state back to 32-bit** with `| 0` or `>>> 0` after every additive step. A real bug class: a JS mulberry32 port where the state variable drifted above 32 bits and "starts to lose the lower bits … after 3,393,264 iterations" (gist comment by @oisyn, confirmed by Ettinger) [16].
- **Use `>>>` (unsigned) not `>>`** when porting from C/Java — Ettinger: "that difference trips me up all the time when going between C or C# and Java" [16].
- **Don't return only low bits** of a weak scrambler (e.g. `& 0xFF` of mulberry32 state) — low-bit weaknesses compound [16].
- **Float division for [0,1)** — `(x >>> 0) / 4294967296` is exact and uniform across engines (IEEE-754 doubles are deterministic); this is what bryc's ports do [12].

### Determinism checklist (same seed → same puzzle, everywhere)

1. **One PRNG instance, seeded once**, from a deterministic derivation of the user seed (xmur3 or similar). No `Math.random()`, no `Date.now()`, no `crypto.getRandomValues()` anywhere in the generation path.
2. **Fixed consumption order**: every random decision (candidate shuffle during fill, dig order, pair choices) draws from that single stream in a fixed sequence. Any branch that *might* skip a draw (e.g. early `return`) changes the stream for everything after it — keep control flow data-independent or document the order carefully.
3. **Integer-only state arithmetic** (`Math.imul`, `| 0`, `>>> 0`) so no engine can diverge via floating-point paths [16].
4. **Pin the algorithm and constants** (the exact mulberry32/sfc32/xmur3 constants from the sources above); treat them as part of the public contract, like the seed format.
5. **Period is a non-issue at this scale**: Vigna's rule of thumb is period ≥ t² where t = number of values needed [9]; a puzzle consumes ≪2³² numbers, so even mulberry32's 2³² period is astronomically sufficient, and overlap between different seeds is negligible.
6. **Golden-vector tests in vitest**: assert `generate(seed)` equals a stored expected grid (or at least its hash) for several fixed seeds — this catches any accidental dependence on engine behavior, iteration order, or refactor drift. One TS implementation validates exactly this way ("the same seed produces the same puzzle, and different seeds produce different ones" as a property test) [2].

---

## Sources

All fetched 2026-12-09.

1. Peter Norvig, *Solving Every Sudoku Puzzle* (2006) — http://norvig.com/sudoku.html — units/peers model, constraint propagation strategies (1)/(2), MRV search, runtime statistics (95 hard puzzles: avg 64 possibilities, ≤16 searched squares; 0.04 s avg), heavy-tailed random-puzzle timings (1,439 s worst case), `random_puzzle` fill-and-check generator and its ≥17-clues/≥8-digits note.
2. Jonathas Costa, *How the Sudoku on This Site Makes Its Puzzles: A Bitmask Solver in TypeScript* (Sept 2026) — https://jonathas.net/sudoku-generator-typescript.html — 9-bit row/col/box masks, popcount table, MRV branching, `limit: 2` uniqueness checker, mulberry32-seeded reproducible fills (~0.2 ms), symmetric-pair digging, clue targets 40/32/26, singles-only difficulty gate, generation timings (5.5–13.6 ms avg, 52 ms max), vitest same-seed property tests.
3. Donald E. Knuth, *Dancing Links* (2000) — arXiv:cs/0011047 — exact-cover formulation and DLX; sudoku is a standard exact-cover example (see also Knuth, *Making Trump Cards*, Dr. Dobb's Journal, 2000).
4. *How to generate a sudoku with a unique solution* — https://smallwater.eu/en/blog/sudoku-generator — random-order removal with per-removal uniqueness check and restore.
5. *Generating a 106-page large-print sudoku PDF where every puzzle has exactly one solution* (dev.to) — https://dev.to/seoyunstudio/generating-a-106-page-large-print-sudoku-pdf-where-every-puzzle-has-exactly-one-solution-5b1a — randomized-backtracking fill + remove-givens loop counting solutions "stopping at 2". See also https://codemia.io/knowledge-hub/path/how_to_generate_sudoku_boards_with_unique_solutions (counting all solutions instead of stopping at two "wastes significant CPU time").
6. Gary McGuire, Bastian Tugemann, Gilles Civario, *There Is No 16-Clue Sudoku* (2012; Experimental Mathematics 2014) — https://arxiv.org/abs/1201.0749, doi:10.1080/10586458.2013.870056 — computational proof that 17 is the minimum clue count.
7. jdeschena/s-flm `sudoku_generator.py` — `_count_solutions(grid, limit=2)` with "early stop for uniqueness check" — https://github.com/jdeschena/s-flm (representative open-source implementation of the pattern).
8. MDN, *Math.random()* — https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/random — "The implementation selects the initial seed … it cannot be chosen or reset by the user"; spec: ECMA-262 §sec-math.random.
9. Sebastiano Vigna, *A PRNG Shootout* — https://prng.di.unimi.it/ — xoshiro/xoroshiro families, SplitMix seeding recommendation, period/equidistribution tables, "period ≥ t²" rule of thumb, xorshift-based generators "entirely superseded", adoption table (JS engines' `Math.random()` = xorshift128+; Minecraft = xoroshiro128++), SFC64 no-failure row.
10. V8 team, *There's Math.random(), and then there's Math.random()* — https://v8.dev/blog/math-random — Chrome's switch from MWC to xorshift128+ (2015) over quality concerns.
11. Tommy Ettinger, *Mulberry32 PRNG* (2017, CC0) — https://gist.github.com/tommyettinger/46a874533244883189143505d203312c — original C code, gjrand results (P = 0.984 @ 4 GB, 0.753 @ 16 GB), exact 2³² period; 2022 comment: not equidistributed (~⅓ of uint32 unreachable), PractRand fails at 32 GB, recommends splitmix32-style replacement.
12. bryc, *Pseudorandom number generators* (jshash/PRNGs.md) — https://github.com/bryc/code/blob/master/jshash/PRNGs.md — JS implementations and benchmarks: mulberry32 "best 2³²-state JS PRNG", sfc32 "best 2¹²⁸-state JS PRNG … passes practrand", xoshiro128\*\* low-bit caveat, xorshift low-bit failures, splitmix32 variants, xmur3 string-hashing seed procedure, sfc32 seeding procedure from PractRand.
13. PractRand — https://pracrand.sourceforge.net/ — origin of sfc ("Small Fast Counting") by Chris Doty-Humphrey.
14. George Marsaglia, *Xorshift RNGs*, Journal of Statistical Software 8(14), 2003 — https://www.jstatsoft.org/article/view/v008i14 — periods 2ᵏ−1 for k = 32, 64, 96, 128, 160, 192; "seem to pass tests of randomness" (of that era).
15. David Bau, *seedrandom* — https://github.com/davidbau/seedrandom (npm: seedrandom) — ARC4-based seedable PRNG; README caveat on short-key cycling (`'ab'` ≡ `'abab'`).
16. Mulberry32 gist comment thread — @oisyn (May 2023): JS state drifting past 32 bits loses low bits after ~3.4M iterations; fix with `| 0`; @tommyettinger confirms, notes `>>>` vs `>>` porting pitfall and `Math.imul` — https://gist.github.com/tommyettinger/46a874533244883189143505d203312c#comment-4577493.