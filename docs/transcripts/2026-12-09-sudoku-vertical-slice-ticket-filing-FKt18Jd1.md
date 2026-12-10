---
title: "Sudoku vertical-slice ticket filing"
session: ses_da34834f6ffeoSJExgFKt18Jd1
date: 2026-12-09
model: "local/qwen4"
agent: "build"
---

# Sudoku vertical-slice ticket filing

## 🧑 User

@to-tickets Kickoff: file the vertical-slice implementation tickets for this sudoku project.

1. Read `docs/planning/spec-from-map-findings.md` — its "Resuming in a fresh
   context" section is current — then `gh issue view 7`: the locked spec with
   decisions D1–D46. Skim `GLOSSARY.md` and `docs/adr/0001-core-ui-boundary.md`.

2. Use @to-tickets to break #7 into tickets. The three vertical slices are
   already settled in #7's Further Notes — do not re-slice from scratch.
   File them as sub-issues of #7, labeled `spec` + `ready-for-agent`, with
   native Blocked-by edges per `docs/agents/issue-tracker.md`. Verify the
   target repo first (`gh repo view --json nameWithOwner`).

3. Consider a prefactor ticket (toolchain scaffold, tsconfig strictness,
   purity lint — D41–D46) ahead of slice 1; if it earns its place, file it
   first with nothing blocking it.

4. Ticket bodies cite decisions as "see D7" — never restate or reinterpret
   them. Use GLOSSARY.md vocabulary throughout. If a decision seems wrong,
   flag it to me; don't silently amend.

---

## 🤖 Assistant

**Thinking**

> Let me start by gathering context: read the spec doc, check the GitHub issue, the glossary, ADRs, and the issue tracker documentation.

🔧 `read` `{"path":"/Users/erland/Projects/sudoku-qwen4/docs/planning/spec-from-map-findings.md"}`

🔧 `shell` `{"command":"gh issue view 7"}`

🔧 `read` `{"path":"/Users/erland/Projects/sudoku-qwen4/GLOSSARY.md"}`

🔧 `read` `{"path":"/Users/erland/Projects/sudoku-qwen4/docs/adr/0001-core-ui-boundary.md"}`

🔧 `read` `{"path":"/Users/erland/Projects/sudoku-qwen4/docs/agents/issue-tracker.md"}`

---

## 🤖 Assistant

**Thinking**

> All the context is in place. Next:
>
> 1. Confirm the target repository (`gh repo view --json nameWithOwner`).
> 2. Check the gh version regarding native blocking edges (gh 2.94+).
>
> After that, draft the breakdown: a prefactor ticket (toolchain scaffold, tsconfig strictness, purity lint — D41–D46) + 3 vertical slices (Slice 1: Seed → Puzzle → visible board; Slice 2: selection + player input; Slice 3: conflicts + win). Slice 2 is blocked by Slice 1; Slice 3 is blocked by Slice 2 (and probably 1 too). The Prefactor blocks nothing, but blocks Slice 1.
>
> Per the skill, I should confirm with the user before filing tickets. The user said "break down #7 into tickets using @to-tickets... file them as sub-issues," but Step 4 of the skill says to confirm with the user and iterate until approved. The user's instructions say to file them, but the skill mandates confirmation. Step 4 of the skill: "Present the proposed breakdown... ask the user... iterate until the user approves." I should present the draft and get confirmation before filing. But the user explicitly instructed to file them. Hmm — the skill explicitly says to confirm first. The user's kickoff says "file them as sub-issues." There's tension here. The skill's process is the authoritative instruction; Step 4 mandates confirmation. Also, Step 3 says "consider the prefactor ticket... if it's worthwhile, file it first" — that's a judgment call. I think it's best to present the breakdown and ask for approval before filing, especially since the skill mandates it. But the user gave pretty explicit instructions... The skill says "iterate until the user approves the breakdown." I'll confirm via the question tool — present the breakdown and ask if it's okay to file. Actually, given the explicit "file them as sub-issues of #7" instruction, the user may already expect filing. But the skill explicitly requires confirmation. I'll do a light confirmation — present the breakdown and ask whether it's okay to file / whether any adjustments are needed. That satisfies both.
>
> First, confirm the repository and gh version.

Context gathered. Now verifying the target repo and `gh` capability for native blocking edges before drafting.

🔧 `shell` `{"command":"gh repo view --json nameWithOwner && gh --version"}`

---

## 🤖 Assistant

**Thinking**

> Repository confirmed: `prudentmildew/sudoku-qwen4` (user's own repository, matching the tracker documentation). gh 2.106.1 ≥ 2.94, so `--parent`, `--blocked-by`, `--add-blocked-by`, and `--add-sub-issue` are all available.
>
> Next, I'll create a draft. Three finalized slices from #7:
> 1. Seed → Puzzle → Visible board (seed from URL, seeded PRNG, solver, fill-then-dig generator, rendering 81 cells; D13–D31 range).
> 2. Selection + Player Entry, keyboard only (roving tabindex, applyMove, Given guard; D5–D10, D33, D35).
> 3. Conflict + Win (class diff highlighting, win banner, role="status"; D11–D12, D36–D37).
>
> Pre-factor: Toolchain scaffolding (D46: Vite 8.4, vitest 5.1, TS 7.0, oxlint 1.97), tsconfig strictness (D44), core/ui split + purity lint (D41, D45), module layout (D42, D43). This is a pre-factor and blocks nothing, but slice 1 is blocked by this. It's justified: each slice builds on top of a lint-enforced boundary and a passing test baseline (D23 golden vectors need vitest in node environment, and the first test files establish conventions).
>
> Blocking edges:
> - T0 Pre-factor: no blockers.
> - T1 Slice 1: blocked by T0.
> - T2 Slice 2: blocked by T1.
> - T3 Slice 3: blocked by T2 (only where truly needed — Slice 3 needs a playable board from Slices 1+2; conflicts/win require Player Entry to make the board changeable). Native edges: Slice 2 → Slice 3 only. If Slice 1 is done, Slice 2 is also done, so the transitive edge is sufficient.
>
> Also, labels: `spec` + `ready-for-agent`, sub-issues of #7.
>
> Next, confirm with the user (Step 4). Present the breakdown and ask.

Repository confirmed: `prudentmildew/sudoku-qwen4`, `gh` 2.106.1 (supports native sub-issue and blocking edge flags). Here's the proposed breakdown:

## Proposed Ticket Breakdown

**Ticket 0 — Toolchain scaffolding + purity lint (pre-factor)**
- **Blocked by:** None
- **Deliverables:** `src/` scaffolded into DOM-free `core/` and browser-only `ui/` module layout, Vite/vitest/TypeScript/oxlint installed at the pinned versions, tsconfig strictness flags enabled, and two lint overrides — the result is that any DOM leakage into `core/` or reverse import directionality will immediately fail the build. A green baseline where the first `*.test.ts` convention can be established. D41–D46 do the heavy lifting; prose is minimal.

**Ticket 1 — Slice 1: Seed → Puzzle → Visible Board**
- **Blocked by:** Ticket 0
- **Deliverables:** Open a URL with `?seed=` (or without one) and immediately see the generated Puzzle rendered as 81 real `<button>` Cells. Covers seeded PRNG (D19–D23), solver (D13–D14), fill-then-dig generator (D15–D18), board data model (D1–D4), seed UX surface (D24–D29), rendering of the board (D31, D34–D35), and golden-vector determinism tests (D23). Demonstrable: load a URL and a real puzzle appears.

**Ticket 2 — Slice 2: Selection + Player Entry, keyboard only**
- **Blocked by:** Ticket 1
- **Deliverables:** Tab into the board, move the Selection with arrow keys (roving tabindex, D33), and place/erase Player Entries with 1–9. `applyMove` is the sole mutation path (D5–D9), invalid moves are silent no-ops via the Given guard (D7, D35). The store is exercised at the seam via DOM-free vitest. Demonstrable: you can play.

**Ticket 3 — Slice 3: Conflict + Win**
- **Blocked by:** Ticket 2
- **Deliverables:** Peer cells sharing a digit are highlighted as Conflicts via class diffing (D36), Win banner + `role="status"` announcement appear the moment the last correct digit is placed (D12, D37), and the board remains unlocked. `findConflicts`/`isWin` are tested as pure functions (D11–D12). Demonstrable: the game ends properly.

**Notes on edges:** Ticket 3 only lists Ticket 2 as its blocker — completion of Ticket 2 transitively implies completion of Ticket 1, and Slice 3 truly only needs a playable board. Ticket 0 is indeed worth doing: the slices' tests (D23 golden vectors, store seams, `computeUpdates` seams) all depend on vitest's node environment, tsconfig strictness that makes the D42 accessor restriction meaningful, and the lint overrides that are the entire point of ADR 0001. No decision seems wrong to me.

🔧 `question` `{"questions":[{"question":"Does this breakdown look right — granularity, blocking edges, and the prefactor ticket?","he…`

---

## 🤖 Assistant

**Thinking**

> Filing 4 issues as sub-issues of #7 with native Blocked-by edges. Labels: `spec` + `ready-for-agent`. gh 2.106.1 supports `--parent`, `--blocked-by`.
>
> Create in dependency order: 0, 1, 2, 3. Each issue is created with `--parent 7`, `--blocked-by <n>` where needed, and `--label spec,ready-for-agent`.
>
> Body: Use the issue template — What to build, Acceptance criteria, Blocked by section (omit if native edges are set — according to the skill, "omit this section if blockers are set as native edges"). So omit Blocked-by in the body. Cite decisions as "see D7". Keep it short, use GLOSSARY vocabulary. Don't re-quote decisions.
>
> Drafting the bodies.
>
> Ticket 0: Toolchain scaffold + purity lint.
> What to build: A greenfield scaffold where the core/ui boundary is enforced by lint: `src/core/` (board, rules, game, prng, solver, generate) is DOM-free, `src/ui/` (main, dom, render, url) is browser-only, tsconfig strictness, oxlint overrides; a sample test file establishes the colocated vitest convention; lint and typecheck fail on violations. See D41–D46, ADR 0001.
>
> Acceptance criteria:
> - [ ] Vite 8.4 / vitest 5.1 / TypeScript 7.0 / oxlint 1.97 installed per D46, Node ^22.12
> - [ ] src/core and src/ui module layout per D41; empty/typed stubs are fine — no game behavior yet
> - [ ] tsconfig has strict, noUncheckedIndexedAccess, exactOptionalPropertyTypes, verbatimModuleSyntax (D44)
> - [ ] oxlint config per D45: correctness is error, suspicious/pedantic are warn, no-restricted-globals + no-restricted-imports overrides
> - [ ] Lint failure demo: a window reference inside core/ fails; typecheck passes clean
> - [ ] One sample *.test.ts establishes the colocated convention with explicit vitest imports (globals: false), node environment per ADR 0001
>
> Hmm — the "lint failure demo" might be better as: a CI-checkable script, or simply verify manually. Keep it as criteria phrased from a user (developer) perspective. Avoid file paths per the skill… "avoid specific file paths or code snippets". Module layout is D41 which names the modules; citing "see D41" is fine, but avoid re-quoting the module list? The instructions say to cite as "see D7" and don't re-quote. Should keep bodies lean: "module layout per D41".
>
> Ticket 1: Slice 1 — Seed → Puzzle → visible board.
> What to build: A player opens a bare URL (or one with ?seed=) and immediately sees a generated Puzzle rendered as 81 Cells (D27, D31). A typed seed / seed strip / URL sync per D24–D29; the same Seed reproduces the identical Puzzle (D23 golden vectors). Generator and solver per D13–D18, PRNG per D19–D22, board model per D1–D4. No moves yet.
>
> Acceptance criteria:
> - [ ] Cold load with no seed auto-starts a random-seed game and renders the Board (D27, D31)
> - [ ] ?seed= URL deterministically generates the same Puzzle (D29); seed strip shows current Seed with input (D24)
> - [ ] Empty seed input → fresh random Seed (D25); generated Seed is 8-char lowercase base36 (D26)
> - [ ] "New game" button starts a fresh random-seed game with silent discard (D28)
> - [ ] Back/Forward via popstate regenerates fresh boards from URL Seed (D29)
> - [ ] Golden-vector tests: fixed Seeds reproduce saved grids exactly (D23), DOM-free vitest
> - [ ] Givens and Blanks visually distinguishable; each Cell has aria-label (D34)
>
> Hmm, D34's aria-label might be a Slice 1 or 2 thing… the spec sketch says Slice 1 renders 81 cells (touches the D-id for DOM construction). aria-label is part of Cell rendering; putting it in Slice 1 is fine. Keep it but phrase as "see D34".
>
> Ticket 2: Slice 2 — Selection + Player Entry, keyboard only.
> Blocked by 1.
> What to build: Tab into the board, roving-tabindex focus is the Selection (D33, D10); arrows move the Selection; 1–9 place Player Entries, erase returns to Blank (D6); applyMove is the sole mutation path, pure copy-on-write (D5, D8); illegal moves (Given target, etc.) are silent no-ops with same-reference return (D7, D35). DOM-free tests exercise store seams (D5, D7, D9).
>
> Acceptance criteria:
> - [ ] Tab into the board focuses a Cell; focus ring is visible and moves with arrows (D33)
> - [ ] 1–9 places a Player Entry in the selected Blank Cell, instant rendering (D14-ish? no, there's no D for speed… story 14; criterion: digit appears immediately)
> - [ ] Erase (Backspace/Delete) returns to Blank (D6)
> - [ ] Digit press on a Given does nothing — applyMove returns same state reference (D7, D35)
> - [ ] Store exposes getState/applyMove/subscribe (D8); subscribe fires only on reference change (D9)
> - [ ] DOM-free vitest tests through store interface: transitions, no-op guard, immutability, subscribe semantics
> - [ ] Selection stays entirely outside Game State (D10)
>
> Ticket 3: Slice 3 — Conflict + Win.
> Blocked by 2.
> What to build: Conflicts render as class-diffed highlighting on peer cells (D36), recomputed on every board change and disappearing on fix (D11); Win banner + role="status" live region when all cells are filled with no conflicts (D12, D37); board remains unlocked; "Play again" starts a fresh random-seed game (D30). Render pipeline splits into pure computeUpdates + thin applyUpdates (D38), one subscription channel (D39). computeUpdates is tested DOM-free.
>
> Acceptance criteria:
> - [ ] Two peer cells sharing a digit are highlighted; highlight clears on fix (D36, D11)
> - [ ] findConflicts/isWin are pure, tested without DOM (D11, D12)
> - [ ] Win banner + role="status" announcement fires the moment the last correct digit is placed (D37)
> - [ ] Board remains unlocked after Win (D37); Win's sole action "Play again" starts a fresh random-seed game (D30)
> - [ ] computeUpdates is pure and tested DOM-free; applyUpdates is thin imperative glue (D38)
> - [ ] One subscription drives the render pipeline; Selection changes call render directly (D39)
> - [ ] Conflict set is class-diffed old vs new, same discipline as digits (D36)
>
> Labels: spec, ready-for-agent. Parent: 7. Blocked-by: 1→0? Wait, the numbering: Ticket 0 gets filed first and gets some number (probably #8). Then slice1 is blocked by #8, slice2 is blocked by slice1, slice3 is blocked by slice2.
>
> Use `gh issue create --title ... --body "$(cat <<'EOF' ... EOF)" --label spec,ready-for-agent --parent 7`, and for subsequent ones add `--blocked-by <n>`.
>
> Should I also add "Part of #7"? --parent handles sub-issues in 2.94+. Native sub-issue + native blocked-by edge. Per the skill, omit the Blocked-by section in the body when native edges are set.
>
> Let's file sequentially (each issue needs the previous number for blocked-by). Use a small script via shell for efficiency, but need to capture issue numbers. Run sequentially in a single shell command using gh and capture output. Actually, running as separate calls makes debugging easier. Let's do one command per issue.

Filing the four tickets in dependency order as sub-issues of #7.

🔧 `shell` `{"command":"gh issue create --parent 7 --label \"spec,ready-for-agent\" --title \"Prefactor: toolchain scaffold + purit…`

---

## 🤖 Assistant

🔧 `shell` `{"command":"gh issue create --parent 7 --blocked-by 8 --label \"spec,ready-for-agent\" --title \"Slice 1: Seed → Puzzle…`

---

## 🤖 Assistant

🔧 `shell` `{"command":"gh issue create --parent 7 --blocked-by 9 --label \"spec,ready-for-agent\" --title \"Slice 2: Selection + P…`

---

## 🤖 Assistant

🔧 `shell` `{"command":"gh issue create --parent 7 --blocked-by 10 --label \"spec,ready-for-agent\" --title \"Slice 3: Conflict + W…`

---

## 🤖 Assistant

**Thinking**

> Verify that sub-issues and blocked-by edges are correctly registered in #7 and child issues.

Verifying the sub-issue links and native blocking edges:

🔧 `shell` `{"command":"gh issue view 7 --json subIssues --jq '[.subIssues.nodes[] | \"#\\(.number) \\(.title)\"]'\ngh api repos/pr…`

---

## 🤖 Assistant

**Thinking**

> All registered: the sub-issues of #7 are #8–#11, the blocked-by edges are 9←8, 10←9, 11←10, and 8 has no parent issue. Labels: applied spec and ready-for-agent at creation time. Done. The frontier is #8.

All filed and verified. Summary:

| # | Ticket | Blocked by | Labels |
|---|--------|-----------|--------|
| [#8](https://github.com/prudentmildew/sudoku-qwen4/issues/8) | Prefactor: toolchain scaffold + purity-enforced core/ui boundary | — | `spec`, `ready-for-agent` |
| [#9](https://github.com/prudentmildew/sudoku-qwen4/issues/9) | Slice 1: Seed → Puzzle → visible board | #8 | `spec`, `ready-for-agent` |
| [#10](https://github.com/prudentmildew/sudoku-qwen4/issues/10) | Slice 2: Selection + Player Entry, keyboard only | #9 | `spec`, `ready-for-agent` |
| [#11](https://github.com/prudentmildew/sudoku-qwen4/issues/11) | Slice 3: Conflict + Win | #10 | `spec`, `ready-for-agent` |

- All four are native **sub-issues of #7**; parent untouched.
- **Native Blocked-by edges** set per `docs/agents/issue-tracker.md` (gh 2.106.1 supports the flags directly); the `Blocked by` sections were omitted from bodies since edges are native. Slice 3 lists only Slice 2 — transitive coverage of Slice 1.
- Bodies cite decisions strictly as "see Dn" / "(Dn)" — nothing restated or reinterpreted; vocabulary follows GLOSSARY.md (Board, Cell, Given, Blank, Player Entry, Move, Selection, Conflict, Win, Game State, Puzzle, Seed).
- The prefactor (#8) earned its place: golden-vector determinism (D23), the store seam, and the `computeUpdates` seam all require the vitest node environment, D44 strictness, and the D45 lint overrides to mean anything — and it's the only ticket that can start immediately.
- The **frontier is #8**; #9–#11 unlock as each blocker closes.

One note: I did not amend or reinterpret any decision — D1–D46 all landed coherently across the four tickets, so nothing to flag.

---

## 🧑 User

Sweet! This is just what the doctor ordered! [Image 1] I'll pick up in a fragrant, fresh and frivolous session in a bit. It's all but the flashest of flashes. ⚡️

_(attached: 1 file(s))_

---

## 🤖 Assistant

Glad it hit the mark! ⚡️

One heads-up: I can't actually see the image you attached — this model doesn't support image input, so the "clipboard" read failed. If it contained something important (a sketch, an error, a screenshot of the issue tracker), just describe it or paste the text and I'll pick it up from there.

Everything else is set for your fresh session: the frontier is **#8**, with #9–#11 unlocking as each blocker closes. Enjoy the fragrant, frivolous pickup! 🍋
