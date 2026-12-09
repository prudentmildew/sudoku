# Sudoku

A minimal, single-player sudoku game for the browser, built from scratch in TypeScript with no framework. The learning focus is state management without a framework.

**Status:** research and planning — no application code yet.

## Planned stack

- TypeScript (strict), Vite, vitest
- No framework; DOM + a small, explicit game state model
- No runtime dependencies (including the PRNG)

## Design notes

- **Game state is the board and nothing else.** Everything else (conflicts, win detection, selection) is derived or lives apart from it. See [`GLOSSARY.md`](GLOSSARY.md) for the domain vocabulary.
- **Seeded puzzles.** Every puzzle is generated from a user-visible seed, carried in the URL — the same seed always reproduces the identical puzzle.
- **Solver:** recursive backtracking with 9-bit used-digit masks and MRV branching; optional naked/hidden-single propagation. No exact-cover/DLX machinery.
- **Generator:** fill a complete grid, then dig — remove givens in random order, keeping a removal only if the puzzle still has exactly one solution (uniqueness checked by a solution-counting solver that stops at 2).
- **PRNG:** hand-rolled seeded generator (mulberry32 or sfc32) seeded via a string hash (xmur3), with integer-only arithmetic and golden-vector tests for cross-machine determinism. `Math.random()` is deliberately excluded — it is not seedable.

Full research with primary-source citations: [`docs/research/sudoku-solver-generator.md`](docs/research/sudoku-solver-generator.md).

## Repository layout

- `GLOSSARY.md` — domain model and terminology (single source of truth for vocabulary)
- `docs/research/` — research findings feeding implementation decisions
- `docs/agents/` — agent conventions (issue tracker, triage labels, domain docs)
- `docs/adr/` — architecture decision records (empty so far)
- `.agents/` — agent skill definitions

## Contributing / agent workflow

Issues are tracked in GitHub Issues for `prudentmildew/sudoku-qwen4`. See `AGENTS.md` and `docs/agents/` for conventions.