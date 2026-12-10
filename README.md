# Sudoku

A minimal, single-player sudoku game for the browser, built from scratch in TypeScript with no framework. The learning focus is state management without a framework.

**Status:** scaffolding in place — toolchain and module boundary established; game behaviour lands in vertical slices.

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

## Development

Requires **Node ^22.12** (recommended; `engines` allows 22.12 and up). The locked plan and all decisions live in [spec #7](https://github.com/prudentmildew/sudoku-qwen4/issues/7).

```sh
npm ci
npm run dev        # vite dev server
npm run lint       # oxlint (includes the core/ui boundary rules)
npm run typecheck  # tsc --noEmit (strict + noUncheckedIndexedAccess + exactOptionalPropertyTypes)
npm test           # vitest run (node environment, no globals)
npm run build      # typecheck + vite build
```

The `src/` split is enforced by lint, per [ADR 0001](docs/adr/0001-core-ui-boundary.md):

- `src/core/` — DOM-free game logic (board, rules, game, prng, solver, generate). A `window`/`document` reference or an import from `ui/` fails lint on the spot.
- `src/ui/` — browser-only wiring (main, dom, render, url). `ui/ → core/` is the only public direction; no barrel files.
- Tests are co-located `*.test.ts` next to their module, importing `describe`/`it`/`expect` explicitly from `vitest`, running in the default `node` environment. A test that needs a DOM means the code under test has leaked.

## Repository layout

- `GLOSSARY.md` — domain model and terminology (single source of truth for vocabulary)
- `src/core/` — DOM-free game logic; `src/ui/` — browser-only wiring (see above)
- `docs/research/` — research findings feeding implementation decisions
- `docs/agents/` — agent conventions (issue tracker, triage labels, domain docs)
- `docs/adr/` — architecture decision records
- `docs/transcripts/` — exported OpenCode conversation transcripts (see below)
- `.agents/` — agent skill definitions

## Conversation transcripts

Work conversations are exported to `docs/transcripts/` as per-session Markdown
(your prompts, assistant replies and reasoning; tool calls reduced to one-line
summaries, tool outputs dropped). Run `npm run transcript` — or ask the agent
to "export this session" — to (re)export the current session; re-exporting
overwrites the same file, so git history keeps the snapshots.

```sh
npm run transcript                                  # current / newest session
node scripts/export-transcript.mjs ses_…           # a specific session
```

## Contributing / agent workflow

Issues are tracked in GitHub Issues for `prudentmildew/sudoku-qwen4`. See `AGENTS.md` and `docs/agents/` for conventions.