# Split the codebase into a DOM-free `core/` and a browser-only `ui/`, enforced by lint

The learning goal is state management without a framework, so the game itself must be provably free of DOM dependencies. We split `src/` into `core/` (pure logic: board, rules, game store, PRNG, solver, generator) and `ui/` (DOM: entry wiring, cell construction, rendering, URL/history), and enforce the boundary with oxlint overrides — `no-restricted-globals` bans `window`/`document` inside `src/core/**`, and `no-restricted-imports` bans `ui/` imports from within `core/`. The direction `ui/ → core/` is the only public API; there are no barrel files.

## Considered Options

- A flat `src/` with naming conventions only — rejected: nothing enforces purity, and a DOM leak into the game logic would fail silently in tests.
- A package/monorepo split — rejected: overkill for 81 cells; two lint overrides give the same guarantee in one repo.
- A DOM test environment (jsdom/happy-dom) for the odd DOM-touching test — rejected: vitest runs everything in the default `node` environment; if a test needs a DOM, the code under test has leaked, and failing beats accommodating.

## Consequences

- `tsconfig` turns on `strict` plus `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, and `verbatimModuleSyntax` (the last is already scaffolded; note the current Vite vanilla-ts scaffold sets no `strict` at all, so these are explicit additions).
- Under `noUncheckedIndexedAccess`, every `Uint8Array` read is `number | undefined`. Therefore `core/board.ts` is the single home of raw index access: it exposes typed accessors (`getCell`/`setCell`, `rowOf`/`colOf`/`boxOf`/`peersOf`) that return plain values, and solver, generator, rules, and store all go through them. No non-null assertions on board reads anywhere in `core/`.