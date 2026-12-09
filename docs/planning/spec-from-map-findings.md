# Turning the map into a spec — findings

Date: 2026-12-09. Status: DONE — spec filed as issue #7 (`spec`, `ready-for-agent`), 46 decisions D1–D46, verification pass clean (one drop caught: typed-seed load, folded into D25).
Source map: issue #1 (`wayfinder:map`, closed — all five child tickets resolved).

## What we are doing

Turn the closed wayfinder map (#1) into a spec that lets implementation start
with no further judgment calls. Constraints that shape the method:

- The spec lives as a **GitHub issue**, not a file in this repo.
- We run a **local model on modest hardware**. The context window is the scarce
  resource; files and issues are the persistent memory.
- Implementation will proceed in **vertical slices** — each slice ships
  something playable, not a layer.

## Agreed method (so far)

1. **One-shot draft, then verify.** The map is small (~5 KB) and already
   contains one-line summaries of every resolved decision. Authoring a short,
   structured document from it is within one pass for a small model. The risk
   is not context bloat — it is decision dropout and silent paraphrase.
2. **Verification pass is mandatory.** Enumerate the ~30 discrete decisions
   from the map (and, if ticket-faithful detail is wanted, the ticket bodies
   and comments), then check each one against the spec text. Checking is the
   direction small models are reliable in.
3. **Fallback if detail is lost:** split into five small passes, one per
   resolved child ticket (#3 state model, #4 rendering, #5 seed/lifecycle,
   #6 modules/tooling/tests, #2 solver/generator/PRNG). Each pass loads map
   body + `GLOSSARY.md` + that ticket's detail and writes one section. Same
   issue, assembled incrementally; context stays constant.
4. **Decision IDs.** Every decision in the spec gets a stable ID (D1, D2, …).
   Future implementation issues cite "see D12" instead of re-explaining
   intent. This is what keeps the context small for the whole project.

## Nomenclature (proposed — confirm before filing)

- The spec issue is titled **`Spec: minimal playable sudoku — the locked plan`**
  and carries a label (propose `spec`; map used `wayfinder:map`).
- It is filed as a fresh issue, not a child of #1 — the map is closed and was
  planning-only.
- Vertical-slice implementation tickets become **sub-issues of the spec**, not
  of the map, with `Blocked by` edges only where a slice genuinely needs
  another.
- Vocabulary in the spec follows `GLOSSARY.md` strictly: Board, Cell, Given,
  Blank, Player Entry, Move, Selection, Conflict, Win, Game State, UI State,
  Puzzle, Seed.

## Vertical slice sketch (for later tickets, not this spec)

Each slice ends playable. Order chosen so the Game State / UI State seam is
exercised early — that is the headline learning goal.

1. **Seed → Puzzle → visible board.** Seed from URL, seeded PRNG, solver,
   fill-then-dig generator, render the 81 cells. Value: load a URL, see a
   real puzzle. (Touches D-ids for generator, PRNG, DOM build.)
2. **Selection + Player Entry, keyboard only.** Roving tabindex focus *is*
   the Selection; `applyMove` is the single mutation path; illegal moves are
   silent no-ops (the Given guard). Value: you can play.
3. **Conflict + Win.** Class-diffed conflict highlighting, win banner,
   `role="status"` announcement; board stays unlocked. Value: the game
   ends properly. (Touches D-ids for rendering diff and derived state.)

The spec issue itself should number its decisions so slices 1–3 can cite them.

## Resuming in a fresh context

Spec phase is complete (issue #7, decisions D1–D46). Next phase: file the three
vertical-slice tickets as **sub-issues of #7** (`spec`, `ready-for-agent`;
`Blocked by` edges only where a slice genuinely needs another).

To pick this up:

1. `gh issue view 7` — the locked plan. Its Further Notes list the three slices
   and the sub-issue/Blocked-by rules. Cite decisions as "see D7"; never
   restate or reinterpret them.
2. Skim `GLOSSARY.md` (vocabulary) and `docs/adr/0001-core-ui-boundary.md`
   (testing boundary: DOM-free vitest, node environment).
3. `docs/agents/issue-tracker.md` has the `gh` commands for sub-issues and
   native blocking edges.
4. File slice 1 (Seed → Puzzle → visible board) first; slices 2 and 3 cite it
   as their blocker. Each slice ticket stays short — D-ids replace prose.