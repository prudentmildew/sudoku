---
title: "Issue #11 implementation"
session: ses_da26abefbffefT7WPrAsJUNn22
date: 2026-12-10
model: "local/qwen4"
agent: "build"
---

# Issue #11 implementation

## 🧑 User

@implement #11

---

## 🤖 Assistant

**Thinking**

> The user invoked the @implement skill along with ticket reference #11. Let's fetch the issue from the tracker.

🔧 `shell` `{"command":"gh issue view 11 --repo prudentmildew/sudoku-qwen4 --json title,body,labels,state"}`

---

## 🤖 Assistant

**Thinking**

> I'll explore the codebase and understand the current state.

Ticket #11: **Slice 3: Conflict + Win** — conflict highlighting, win detection/banner, and the computeUpdates/applyUpdates render split.

Let me explore the codebase and the referenced spec/design docs.

🔧 `shell` `{"command":"find . -type f -not -path './node_modules/*' -not -path './.git/*' | head -50"}`

🔧 `shell` `{"command":"gh issue view 7 --repo prudentmildew/sudoku-qwen4 --json title,body -q '.title, .body' 2>/dev/null | head -…`

---

## 🤖 Assistant

🔧 `shell` `{"command":"find . -type f -not -path './node_modules/*' -not -path './.git/*' -not -path './.agents/*' -not -path './d…`

---

## 🤖 Assistant

🔧 `read` `{"path":"/Users/erland/Projects/sudoku-qwen4/src/core/rules.ts"}`

🔧 `read` `{"path":"/Users/erland/Projects/sudoku-qwen4/src/ui/render.ts"}`

---

## 🤖 Assistant

🔧 `read` `{"path":"/Users/erland/Projects/sudoku-qwen4/src/ui/main.ts"}`

🔧 `read` `{"path":"/Users/erland/Projects/sudoku-qwen4/src/ui/dom.ts"}`

---

## 🤖 Assistant

🔧 `read` `{"path":"/Users/erland/Projects/sudoku-qwen4/src/core/game.ts"}`

🔧 `read` `{"path":"/Users/erland/Projects/sudoku-qwen4/src/core/board.ts"}`

---

## 🤖 Assistant

🔧 `read` `{"path":"/Users/erland/Projects/sudoku-qwen4/GLOSSARY.md"}`

🔧 `read` `{"path":"/Users/erland/Projects/sudoku-qwen4/docs/adr/0001-core-ui-boundary.md"}`

---

## 🤖 Assistant

**Thinking**

> Let's check existing tests, package.json, styles.css, and vitest config to get a grasp of the test style.

🔧 `read` `{"path":"/Users/erland/Projects/sudoku-qwen4/package.json"}`

🔧 `read` `{"path":"/Users/erland/Projects/sudoku-qwen4/src/ui/styles.css"}`

🔧 `read` `{"path":"/Users/erland/Projects/sudoku-qwen4/src/core/board.test.ts","limit":60}`

---

## 🤖 Assistant

**Thinking**

> OK, I've got a good grasp of the overall picture now. Work content for #11:
>
> 1. Core: Implement `findConflicts(board): ConflictSet` and `isWin(board): boolean` in `src/core/rules.ts`, plus tests (rules.test.ts).
> 2. UI: Refactor render.ts, introduce a pure function `computeUpdates(prevRendered, nextBoard, selection, conflicts)` returning a list of cell updates, plus a thin imperative `applyUpdates`.
> 3. Conflict highlighting: Diff the `is-conflict` class between old and new.
> 4. Win: Win banner + `role="status"` live-region announcement; board remains unlocked; "Play again" starts a new random game.
> 5. Single subscription drives render; selection change calls render directly (D39). Hmm — currently, since DOM focus is the selection and nothing needs to be drawn (focus ring), selection changes don't trigger render. But computeUpdates receives selection. D32 says "diff cell by cell, and only touch cells whose digit, selection, or highlight actually changed." But selection currently needs no rendering — roving tabindex + native focus. In fact, the spec says computeUpdates(prevRendered, nextBoard, selection, conflicts) returns a list of cell updates. Selection… is there anything to render for selection? In the current implementation, focus handles that. Hmm, D39: "Selection changes are view-local and call render directly — no second notification channel." So selection changes should call render (but since the diff shows no changes, the DOM isn't touched). Wait — currently the render pipeline doesn't use selection at all. computeUpdates's signature includes selection. But what would it update for selection? Maybe the selection cell gets some class? The spec doesn't mention any selection highlighting. Hmm.
>
> Let me check issue #10 (slice 2) and possibly ticket #11 more carefully. Actually, ticket #11's acceptance criteria say: "A single subscription (the board store) drives the render pipeline; Selection changes call render directly — no second notification channel (D39)." So I need to wire it so that when selection changes (arrow-key movement / focus), render is called directly (not via the store). Render diffs against the last-rendered snapshot, so calling render on selection change is a cheap no-op DOM-wise unless something about selection is rendered.
>
> But does anything render selection? D33: DOM focus is the selection; the roving tabindex handles the visible ring. Maybe computeUpdates includes selection just in the snapshot… actually maybe I shouldn't overthink this: computeUpdates can accept selection and the CellUpdate type could include optional selection rendering, but nothing in the spec demands a visual selection highlight. Hmm, but why is it in the signature? D38 literally states: `computeUpdates(prevRendered, nextBoard, selection, conflicts)` returning a list of cell updates. So I just implement that signature as-is. Selection could be used if a cell gets a class like `is-selected`? Not specified. Let me check planning docs or transcripts for details about computeUpdates.
>
> Let me grep the docs for computeUpdates.

Now let me check the planning docs and transcript for any additional details on the render pipeline design.

🔧 `grep` `{"pattern":"computeUpdates|applyUpdates|renderGame|lastRendered|Play again|role=\"status\"|live region","path":"/Users/…`

---

## 🤖 Assistant

🔧 `read` `{"path":"/Users/erland/Projects/sudoku-qwen4/docs/planning/spec-from-map-findings.md"}`

---

## 🤖 Assistant

**Thinking**

> Next, let's check rules.ts (already read), generate.ts for the Puzzle type, and the remaining files (game.test.ts for test style, and url.ts). Also, I might check issue #10 for the details of the "slice 2" pattern and comments on #11. Let's take a quick look at src/ui/url.ts and src/core/game.test.ts.

🔧 `read` `{"path":"/Users/erland/Projects/sudoku-qwen4/src/ui/url.ts"}`

🔧 `read` `{"path":"/Users/erland/Projects/sudoku-qwen4/src/core/game.test.ts"}`

---

## 🤖 Assistant

**Thinking**

> Also, for context, I'll check the Puzzle type in generate.ts, and possibly the comments on Issue #11. And also the checkpoint documentation. Let me take a quick look at the Puzzle interface in generate.ts.

🔧 `grep` `{"pattern":"export (interface|type|function|const)","path":"/Users/erland/Projects/sudoku-qwen4/src/core/generate.ts"}`

🔧 `shell` `{"command":"gh issue view 11 --repo prudentmildew/sudoku-qwen4 --comments 2>/dev/null | tail -40; gh api repos/prudentm…`

---

## 🤖 Assistant

**Thinking**

> No comments on #11. Next, verify the baseline: run tests + typecheck + lint. Then plan.
>
> Plan:
>
> **Core (rules.ts + rules.test.ts)** — TDD seam:
> - `findConflicts(board: Uint8Array): ConflictSet` — for each cell with a digit, check peers for the same digit; both cells go into the set.
> - `isWin(board: Uint8Array): boolean` — every cell filled (all non-zero) and findConflicts(board).size === 0.
>
> **UI render.ts** — split into:
> - `RenderedSnapshot` interface: board (Uint8Array), conflicts (ConflictSet) — things affecting rendered classes. What about selection? D38: `computeUpdates(prevRendered, nextBoard, selection, conflicts)`. Hmm, signature includes selection. But what does selection do to updates? Current design: focus ring is native; nothing rendered for selection. But D32 says diff "digit, selection, or highlight". Maybe updates include selection to... hmm.
>
> Wait, let me reconsider: maybe computeUpdates signature per D38 is exactly `computeUpdates(prevRendered, nextBoard, selection, conflicts)`. To honor that while selection needs no DOM changes (native focus handles ring, roving tabindex handled by moveSelection), selection is... hmm. Actually maybe the CellUpdate type includes selection state for future highlighting, or render checks selection to draw something? Spec doesn't say anything about selection highlighting (D10: "Peer/unit highlighting (if ever) is view-side derivation"). No decision demands selection visual rendering.
>
> But D39 says Selection changes call render directly. Why call render if nothing changes? Because render diffs against last-rendered snapshot, so calling it on selection change is a no-op — cheap correctness: if later we render selection, that's where it'd be handled. Hmm, but implementing dead code is questionable.
>
> Options:
> 1. Have computeUpdates emit selection updates: e.g., track `is-selected` class? Not in spec. Risk of over-implementation beyond spec.
> 2. Include selection in snapshot and CellUpdate type but nothing uses it... weird.
>
> Actually wait — maybe there's something selection renders: cell 0 has tabindex=0 initially. When selection moves, moveSelection shifts tabindex. That's handled imperatively in moveSelection. So render doesn't need it.
>
> Hmm, but the acceptance criteria say: "Selection changes call render directly — no second notification channel (D39)". So we need to wire focus change (focusin listener on the board) to call renderGame(). render diffs against snapshot; digit/conflict unchanged, so no DOM writes. This literally satisfies D39.
>
> But why does computeUpdates take selection? D38 explicitly writes `computeUpdates(prevRendered, nextBoard, selection, conflicts)`. I think the honest implementation is: the snapshot includes selection; computeUpdates receives it; per-cell update includes only digit + conflict changes (selection currently needs no DOM change since focus handles it). We can include selection in CellUpdate for completeness but... then applyUpdates would have to do something.
>
> Alternative reading: cell updates could include an `is-selected`-style class diff. But D33 says "Native keyboard handling and visible focus come for free" — no painted selection. So selection never contributes to DOM updates.
>
> Hmm wait — maybe I should reconsider. Maybe render should handle the roving tabindex too? No, D33 says arrow keys shift the 0 and moveSelection does that imperatively.
>
> Cleanest spec-faithful approach: `computeUpdates(prev, next, selection, conflicts)` where prev is RenderedState `{board, conflicts}`... but then selection param is unused → lint error (noUnusedParameters? oxlint). Let me check tsconfig and oxlintrc.
>
> Actually, better: include selection in the diff contract but define CellUpdate with a `selected` boolean and applyUpdates toggles... no. Hmm.
>
> Let me think about what's most defensible: ticket says "computeUpdates is pure, tested without DOM; applyUpdates remains thin imperative glue, deliberately untested". Signature from D38. Implementation:
>
> ```ts
> export interface RenderedSnapshot {
>   readonly board: Uint8Array;
>   readonly selection: number | null;
>   readonly conflicts: ConflictSet;
> }
>
> export interface CellUpdate {
>   readonly index: number;
>   readonly digit: number;      // undefined means unchanged? or number with sentinel?
>   readonly isConflict: boolean | null; // null = unchanged
>   readonly isGiven: boolean | null;
> }
> ```
>
> Hmm. Simpler: CellUpdate only includes fields that changed. computeUpdates returns CellUpdate[] for cells whose digit, given styling, aria-label, or conflict class changed. Selection: include a check — when selection changes, does anything need updating? If we snapshot selection and compute updates for cells... in the absence of visual selection, nothing.
>
> Honestly, maybe the right call: pass selection to computeUpdates and let update include `isFocused`? No...
>
> Let me check the transcript for issue 9/10 discussion of render seam, maybe there's a design note. Actually, transcripts are about #9. Let me check the #10 transcript? Only two transcripts: 2026-12-10 conversation and issue-9-continuation. The former might discuss slice 3. Let me grep.

🔧 `grep` `{"pattern":"slice 3|#11|computeUpdates|selection","path":"/Users/erland/Projects/sudoku-qwen4/docs/transcripts/2026-12-…`

🔧 `shell` `{"command":"cat tsconfig.json .oxlintrc.json vitest.config.ts"}`

---

## 🧑 User

Note: ignore any files in ´/docs/transcripts`. They belong to me.

---

## 🤖 Assistant

**Thinking**

> The user instructed to ignore /docs/transcripts. OK. So proceeding.
>
> Design decisions regarding the signature of computeUpdates: D38 says `computeUpdates(prevRendered, nextBoard, selection, conflicts)`. Implement this exactly as specified. What should the update contents be?
>
> Rendered state per cell: digit text, is-given class, aria-label, is-conflict class. Selection: per D33, focus is native so no DOM drawing needed. But D38's signature passes selection. Hmm.
>
> The cleanest, most faithful approach: computeUpdates diffs (digit, isGiven→class+label, conflict class). Selection is included in the signature because D38 says so, but the reason it's needed is… hmm, unused parameters would get flagged by tsc? No — unused function parameters are not an error in tsc unless noUnusedParameters is on (not on). Oxlint's correctness category might flag unused parameters ("noUnusedVariables" is suspicious/pedantic?). Let's not worry about it too much. Can I actually use selection meaningfully: for accessibility? No.
>
> Alternative: I could make the update include selection-driven rendering, but… the spec says nothing about selection highlighting. D32: "diff cell-by-cell, touching only cells whose digit, selection, or highlight has actually changed." This means the diff considers selection as one of the things that might change a cell. So in this implementation selection produces no changes (focus ring is native), but the contract includes it.
>
> Practical implementation: CellUpdate has optional fields:
>
> ```ts
> export interface CellUpdate {
>   readonly index: number;
>   readonly digit: number | undefined;        // undefined: no change
>   readonly isGiven: boolean | undefined;
>   readonly isConflict: boolean | undefined;
> }
> ```
>
> Hmm, but given doesn't change (it's fixed at birth). Only the initial render draws it. So the snapshot comparison: prev.board's digit vs next's digit; conflict membership old vs new.
>
> Wait — is-given doesn't change at all across the lifetime of the game. But the aria-label includes "given"/"not given" — only derived from given + digit. So label changes are only when digit changes. Initial render paints everything; subsequent renders diff only digits and conflicts. So computeUpdates(prev, next, selection, conflicts) diffs digits and conflicts; givens get painted… on initial render? If prev is null (no snapshot), updates cover all 81 cells including isGiven.
>
> Hmm, but isGiven could also be part of the initial snapshot state. Let me design:
>
> ```ts
> /** What rendering last drew per cell (D32): digit, given styling, conflict. */
> export interface CellRenderState {
>   readonly digit: number;
>   readonly isGiven: boolean;
>   readonly isConflict: boolean;
> }
>
> export type RenderedSnapshot = ReadonlyMap<number, CellRenderState>;
> ```
>
> Hmm, this is too heavy. Simpler alternative following D38's signature:
>
> ```ts
> export function computeUpdates(
>   prev: RenderedSnapshot | null,
>   next: Uint8Array,
>   selection: number | null,
>   conflicts: ConflictSet,
> ): CellUpdate[]
> ```
>
> Here RenderedSnapshot = { board: Uint8Array; conflicts: ConflictSet } (selection is view-local so not needed for snapshotting; though D32's snapshot mentions "selection"…).
>
> I'm going in circles. Decision: implement exactly the D38 signature. Snapshot = `{ board, selection, conflicts }` — the last-rendered state. computeUpdates returns updates for cells that differ in digit / conflict. Selection: include `isConflict` and `digit` in CellUpdate. As for selection… since DOM focus is the selection, there's nothing to draw. To avoid dead parameters, computeUpdates can use selection…
>
> Hmm, actually there is one way selection legitimately matters: nothing. OK, another thought: what the ticket tests require is only that computeUpdates is pure and tested without DOM. It doesn't require selection to produce updates. So pass selection, document that focus is native so it doesn't contribute to cell updates (D33), and mark the parameter as… but unused parameters get flagged by linters. Let me check oxlint's rules: "suspicious" and "pedantic" categories are warn. There's a rule `unusedVariables` (correctness?) that flags unused function parameters? In typescript-eslint, no-unused-vars flags parameters by default ("after-used"). Does oxlint have `noUnusedVariables`? Let me just test after writing.
>
> Cleaner: prefix with underscore? That's a code smell.
>
> Alternative interpretation that uses selection naturally: cell updates might include a selection class, because… no.
>
> Hmm wait, let me reconsider. Maybe I'm overthinking: should applyUpdates manage roving tabindex? No — D33 says arrow keys shift the 0, and moveSelection already does that imperatively.
>
> Actually — yeah, let me look at D32 once more: "The view keeps the last-rendered snapshot (board, selection, highlights it last drew)." And D38: computeUpdates(prevRendered, nextBoard, selection, conflicts). The planning spec author explicitly put selection in the signature. And D39: selection changes call render directly. Combined: render() reads current selection (focusedCellIndex), computes conflicts, and calls computeUpdates with it. Snapshot includes selection. So that future selection rendering hooks in, and so that D39's direct render call has a reason to exist.
>
> To use selection in computeUpdates without inventing visual behavior: include `selected: boolean` in CellUpdate… then applyUpdates does nothing? No.
>
> OK, decisive pragmatic approach: have the snapshot track selection, and have computeUpdates emit updates when a cell's rendered state differs in digit or conflict. Include selection in the snapshot so prev vs next selection is diffed — but since selection draws nothing, no update arises from that. To avoid dead code, we could also have computeUpdates compare `prev.selection !== selection` — still unused.
>
> Or: maybe selection should render aria-label or something? No, the label is specified precisely in D34.
>
> Let's accept one option: give computeUpdates a selection parameter used for future selection drawing, implement a minimal, honest behavior — nothing — and to keep lint/tsc happy, don't include unused parameters in the function body. tsc doesn't complain about unused parameters (no noUnusedParameters). Oxlint: let me check what flags it. Write it and run lint. If flagged, prefixing is ugly… actually, could I include an `is-selected` class toggle? That invents visuals not in the spec, and duplicates the native focus ring. Rejected.
>
> Hmm, one more idea: maybe applyUpdates could use CellUpdate's selection info to shift roving tabindex. That would make selection render something real! But D33 says arrow keys shift tabindex and focus; moveSelection handles that. Having render also handle tabindex would be redundant… but actually, if render owns "drawing selection" via tabindex… no wait, focus() in render could steal focus during typing. Rejected.
>
> Final decision: implement the D38 signature exactly; snapshot includes selection; computeUpdates documents that selection contributes nothing to cell updates because focus is native (D33), and uses selection only in the "has anything changed" early return: if board is identical, conflicts are identical, selection is identical → return [] without scanning. This is a legitimate use of the parameter!
>
> ```ts
> if (
>   prev !== null &&
>   prev.selection === selection &&
>   sameConflicts(prev.conflicts, conflicts) &&
>   sameBoard(prev.board, next)
> ) return [];
> ```
>
> Hmm, board comparison is needed for the scan anyway. Use: skip scan if prev exists, board is identical (fast path). And include selection in snapshot. OK, selection is used meaningfully in the fast path. Sufficient and honest.
>
> Actually, simpler and still honest: make updates per-cell objects with only changed fields:
>
> ```ts
> export interface CellUpdate {
>   readonly index: number;
>   readonly digit?: number;         // only when digit changed
>   readonly isConflict?: boolean;   // only when conflict state changed
> }
> ```
>
> But with exactOptionalPropertyTypes, applyUpdates does `if (update.digit !== undefined)`. aria-label depends on digit+isGiven; givens never change so label change ⇔ digit change (except on initial render). Initial render: prev=null → emit digit + isGiven for all 81 cells? Or handle initial paint separately? Let's have initial paint via computeUpdates with prev=null and include isGiven in the update… simpler: include an `isGiven` field in the update that gets emitted when prev===null (everything gets drawn) — hmm.
>
> Alternative simplification: CellUpdate always carries the full cell state, and applyUpdates idempotently writes all fields:
>
> ```ts
> export interface CellUpdate {
>   readonly index: number;
>   readonly digit: number;
>   readonly isGiven: boolean;
>   readonly isConflict: boolean;
> }
> ```
>
> computeUpdates only returns updates for cells that actually differ (diffing by digit/isGiven/isConflict against prev). applyUpdates writes all 4 fields per update. This is clean, pure, testable: "computeUpdates diffs old vs new and returns only changed cells with their full new state." D32: "touch only cells whose digit, selection, or highlight has actually changed." Good — applyUpdates can unconditionally write digit/class/label; writes happen only for changed cells.
>
> And the test: pure, no DOM — just pass Uint8Array.
>
> Next, win banner:
> - DOM: build a banner element with `role="status"` (live region) — per D37: "visual banner plus a role='status' live-region announcement." Can be one element: a banner div with role="status" containing the text "You win!" and a "Play again" button. When the banner first gets content, it announces via the live region. A role="status" region that is persistent (present in DOM at startup) announces when its content changes. If the banner is added/removed from the DOM simultaneously with text, screen readers may not announce reliably (region must exist before content change). Best practice: keep an empty `role="status"` live region in the DOM always, and set its text on win. The banner itself can be the same element or a sibling. Let's do this: a `.win-banner` element with `role="status"` and `hidden` attribute at startup; on win, unhide + set text. Hmm, toggling hidden may miss the announcement. Safer: keep a persistent live region `<div role="status" aria-live="polite">` and write "You win!" on win. And the banner is a separate visual element with a "Play again" button.
>
> Simplest, most robust: one element `.win-banner` with role="status", created at startup but `hidden`. On win: set textContent and remove hidden. In practice, removing hidden and setting textContent simultaneously usually gets announced because the region exists in the accessibility tree… no guarantee. Many a11y guides say toggle display with a hidden attribute can be flaky in some SRs (though role=status works). Let's do two parts: banner (visual, hidden) + persistent live-region span (visually-hidden or sr-only) that receives the announcement text. This cleanly satisfies "visual banner plus role='status' live-region announcement" — D37 literally says "plus."
>
> - When to show: after each store notification, if isWin(board) → show banner. On new game start → hide banner.
> - Board stays unlocked (D37): nothing blocks input; do nothing.
> - "Play again" → startGame(randomSeed(), 'push')? D30: start a fresh random-seeded game. History mode: user-initiated → pushState (D29). Yes, 'push'.
> - URL keeps the won game's seed until then — automatically satisfied (don't touch URL on win).
>
> Wiring in main.ts:
> - renderGame becomes: compute conflicts = findConflicts(board), selection = focusedCellIndex, updates = computeUpdates(prevRendered, board, selection, conflicts), applyUpdates(cells, updates), prevRendered = {board, selection, conflicts}, then win check.
> - Win check: if isWin(board) and banner is hidden → show. Actually, show/hide should be diffed too: on win → show banner; on a new render after win… the board stays unlocked so the player can keep playing after winning! If they erase a digit and break the win, does the banner stay? Hmm. "The board stays unlocked (D37)" — for inspection or continuation. If they continue and break the win… spec doesn't say. Minimal: banner shown at moment of win; not removed until new game? Or hide when board no longer is a win? Let me think: "the game ends exactly when it should" — win fires at the moment the last correct digit lands. If the player erases and un-wins, arguably the banner should disappear (state-driven rendering). Let's drive it from state: win → show banner; not win → hide. Diff via last-shown state to avoid redundant DOM writes. This is consistent with the diff discipline and the "derived, never stored" philosophy. The live-region announcement should fire only at the moment of transition to win (writing "You win!" on every render would spam; but only writing when it changes is enough — set the text when transitioning to win; on win→non-win transition set the live region text to ''? Or leave the announcement text? Clear on loss to keep truthy; announcement only needs to happen once).
>
> Hmm, but is that over-engineering? The acceptance criterion is "Win banner + role='status' announcement fires the instant the last correct digit lands." State-driven show/hide satisfies that and handles edge cases. Let's go with state-driven.
>
> - D39: selection changes call render directly. Wire: `board.root.addEventListener('focusin', () => renderGame())`? Since focus is the selection, on focus change render should be called directly (no store notification). Add a focusin listener on the board root that calls renderGame. The diff makes it a no-op DOM-wise. This satisfies D39's criterion "Selection changes call render directly — no second notification channel."
>
> Wait, but do we really want render called on every focus change? Yes, per D39, and it's harmless thanks to diffing.
>
> Also the "Play again" button: build it with the banner at startup and add click → startGame(randomSeed(), 'push').
>
> Structure: put banner construction in dom.ts? dom.ts builds the board. Add `buildWinBanner()`, or inline in main.ts like buildSeedStrip. main.ts has buildSeedStrip inline, so build the banner inline in main.ts too, or put it in dom.ts. SeedStrip is in main.ts. Keep consistency: build the banner in main.ts.
>
> Files to change:
> 1. `src/core/rules.ts` — implement findConflicts + isWin.
> 2. `src/core/rules.test.ts` — new, TDD.
> 3. `src/ui/render.ts` — refactor into computeUpdates (pure, DOM-free except types) + applyUpdates (thin imperative). Also renderBoard becomes the pipeline? computeUpdates needs Uint8Array and ConflictSet — no DOM values; applyUpdates touches cells.
> 4. `src/ui/render.test.ts` — test computeUpdates without DOM (pure). Wait: render.ts is in ui/ — can it be tested in a node environment? computeUpdates is pure and doesn't touch DOM. Importing render.ts is fine as long as there's no DOM access at module load time. But importing from ui/ in tests… ADR says DOM-free tests; computeUpdates in ui/ is pure. Ticket: "computeUpdates is pure, tested without DOM." So yes, `src/ui/render.test.ts` testing only computeUpdates. Need to make sure the render.ts import chain doesn't touch DOM at module scope — it doesn't.
>
> Hmm, but lint: core can't import ui; ui can import core. Tests importing ui is fine.
>
> 5. `src/ui/main.ts` — wiring: single subscription calls renderGame which runs the pipeline; direct render call on focusin; win banner + live region + Play again.
> 6. `src/ui/styles.css` — is-conflict styling + win banner styling.
> 7. `index.html`? Probably not; #app is built in JS.
>
> Where does computeUpdates live per D38? "Rendering is split into pure computeUpdates … and thin imperative applyUpdates" — both in ui/render.ts.
>
> Signature: D38 `computeUpdates(prevRendered, nextBoard, selection, conflicts)` returns "a list of cell updates."
>
> ```ts
> export interface RenderedSnapshot {
>   readonly board: Uint8Array;
>   readonly selection: number | null;
>   readonly conflicts: ConflictSet;
> }
>
> export interface CellUpdate {
>   readonly index: number;
>   readonly digit: number;
>   readonly isGiven: boolean;
>   readonly isConflict: boolean;
> }
> ```
>
> Wait, CellUpdate needs isGiven, but computeUpdates needs to know givens… givens are fixed; the snapshot doesn't include givens. On initial render (prev=null) we need isGiven for all cells → computeUpdates needs the givens mask! Hmm. Options: pass givens into computeUpdates? D38's signature is computeUpdates(prevRendered, nextBoard, selection, conflicts) — no givens. So isGiven shouldn't be part of the diff; it gets painted… hmm, but initial render must paint the is-given class and labels.
>
> Resolution: include givens in RenderedSnapshot? Snapshot of what rendering drew: `{ board, selection, conflicts, givens }`? Hmm.
>
> Alternative: put the initial paint inside applyUpdates/renderGame: when there's no snapshot, renderGame does a full paint (existing renderBoard) and records the snapshot; subsequent renders use computeUpdates. That's two paths — messy.
>
> Better: give RenderedSnapshot the givens: `{ givens, board, selection, conflicts }`. Then computeUpdates(prev, nextBoard, selection, conflicts): if prev===null… but then it can't get givens. Hmm.
>
> Alternative: computeUpdates returns updates that only carry fields that changed:
>
> ```ts
> export interface CellUpdate {
>   readonly index: number;
>   readonly digit?: number;
>   readonly isConflict?: boolean;
> }
> ```
>
> And is-given/aria-label handling: initial full paint is the responsibility of… hmm.
>
> OK cleaner: don't overthink — initial render is just the first computeUpdates call with a "blank-slate" snapshot. Let RenderedSnapshot.board be `Uint8Array | null`? Ugly.
>
> Simplest and honest design: applyUpdates applies full-cell updates. computeUpdates takes givens too… but D38's signature doesn't have it. Honestly, the D38 signature is a sketch ("pure computeUpdates(prevRendered, nextBoard, selection, conflicts) returning a list of cell updates"). prevRendered can contain givens (since they're part of what was rendered). Then on first call prev=null and computeUpdates can't emit isGiven…
>
> Alternative: make prevRendered non-null and give renderGame a way to construct the initial snapshot: on new game start, set `lastRendered = null` and have computeUpdates handle null by treating all cells as changed with digit/conflict only, and let applyUpdates set is-given… no, applyUpdates is thin.
>
> Hmm, wait — how does aria-label "given"/"not given" get updated? Only when digit changes, and label needs isGiven. computeUpdates doesn't know givens, so include isGiven in the update… can't compute without givens.
>
> Solution: put givens inside `nextBoard`? No — board and givens are separate arrays.
>
> Let me re-read D38: "Rendering is split into pure `computeUpdates(prevRendered, nextBoard, selection, conflicts)` returning a list of cell updates, and a thin (~20 lines) imperative `applyUpdates`." prevRendered is opaque — I can define it as the full previously-rendered context: `{ givens, board, selection, conflicts }`. For initial render pass prevRendered = `{ givens, board: blankBoard? }`… no.
>
> Pragmatic: make CellUpdate carry the full desired state of a cell (index, digit, isGiven, isConflict), and computeUpdates takes prev: RenderedState | null plus givens… signature deviates from D38. Or: computeUpdates(prev, nextBoard, selection, conflicts) and let givens ride along as part of the conflict/board context — actually! Givens are fixed at birth, so we can bake them into the snapshot: RenderedState = { givens, board, selection, conflicts }, and on initial render call computeUpdates with prev = { givens, board: emptyBoard (all zeros), selection: null, conflicts: emptySet } — then digit diff detects all cells (givens have digits), isGiven comes from prev.givens… but wait, isGiven is also drawn from… hmm, from nextBoard? No.
>
> Honestly, the cleanest is: computeUpdates(prev, nextBoard, selection, conflicts, givens)? Adds a parameter beyond D38. Or snapshot includes givens, and signature is: computeUpdates(prevRendered, nextRendered?) no.
>
> New idea: CellUpdate carries only what applyUpdates writes, and applyUpdates writes digit/class/label. Label needs isGiven, so put isGiven in CellUpdate and computeUpdates takes givens as part of…
>
> Actually, wait. Let me reconsider: is aria-label even needed on every digit change? D34: update aria-label on change. Yes, needed.
>
> Decision: extend the signature minimally: `computeUpdates(prev: RenderedSnapshot | null, next: Uint8Array, givens: Uint8Array, selection: number | null, conflicts: ConflictSet)`. Hmm, deviating from the literal D38 signature… but D38 is a sketch ("split rendering into pure computeUpdates(...)"). The ticket's acceptance criteria only say "computeUpdates is pure, tested without DOM; applyUpdates remains thin imperative glue." Not that the exact signature must match D38 verbatim. But the spec says "don't restate or reinterpret" — safer to keep the 4-arg shape.
>
> Alternative keeping exactly 4 args: fold givens into `prevRendered` and require the caller to provide an initial snapshot. renderGame:
>
> ```ts
> let lastRendered: RenderedSnapshot | null = null;
>
> function renderGame() {
>   const board = store.getState();
>   const conflicts = findConflicts(board);
>   const selection = focusedCellIndex(cells);
>   const updates = computeUpdates(lastRendered, board, selection, conflicts);
>   applyUpdates(cells, updates, givens?)...
> }
> ```
>
> Hmm, applyUpdates also needs givens for labels.
>
> OK final call: put givens inside RenderedSnapshot, and have computeUpdates treat null prev as "draw everything":
>
> ```ts
> export interface RenderedSnapshot {
>   readonly givens: Uint8Array;
>   readonly board: Uint8Array;
>   readonly selection: number | null;
>   readonly conflicts: ConflictSet;
> }
>
> export interface CellUpdate {
>   readonly index: number;
>   readonly digit: number;
>   readonly isGiven: boolean;
>   readonly isConflict: boolean;
> }
>
> export function computeUpdates(
>   prev: RenderedSnapshot | null,
>   nextBoard: Uint8Array,
>   selection: number | null,
>   conflicts: ConflictSet,
>   givens: Uint8Array,   // 5th arg
> ): CellUpdate[]
> ```
>
> 5 args vs D38's 4… Or givens on nextBoard? What if instead we define the "board" argument as a small object { digits, givens }? That changes the types.
>
> Hmm, or: keep 4 args and have applyUpdates handle givens? applyUpdates is thin imperative glue — pass givens there: applyUpdates(cells, updates, givens)? Then computeUpdates doesn't emit isGiven, and applyUpdates toggles is-given class per update using the givens mask. But then initial render: updates cover all 81 cells (prev is null → everything changed) and applyUpdates paints givens from the mask. Subsequent renders: updates only for cells with digit/conflict change; applyUpdates rewrites is-given (idempotent, cheap). But D32's diff discipline is about which cells get touched — applyUpdates touching unchanged cells' is-given class violates "touch only cells whose digit, selection, or highlight has actually changed"? The class toggle is idempotent, no visual change, but the discipline says don't touch. classList.toggle with the same value doesn't change the DOM (setting same class = no mutation? actually classList.toggle(force=true) when already present is no-op DOM-wise). Still, philosophically dirty.
>
> Cleanest, and I'll commit to this: include isGiven in CellUpdate, and givens is a 5th parameter of computeUpdates…
>
> Hmm wait, actually — another angle: isGiven only affects labels. What if computeUpdates takes `givens` via prev, and initial render just… no.
>
> Let me step back. What does "prevRendered" naturally mean? "The view keeps the last-rendered snapshot (board, selection, highlights it last drew)" (D32). So RenderedSnapshot = { board, selection, conflicts } — no givens! Because givens never change. And initial render… the diff for a cell needs the previous digit. If snapshot is null, all cells changed. isGiven: computeUpdates can't know it. So CellUpdate mustn't include isGiven. Then who draws the is-given class and "given" in labels?
>
> Answer: on initial paint. Actually — is-given only matters visually and for the label. What if labels don't depend on…? They do.
>
> Final resolution: CellUpdate carries digit + isConflict (+ isGiven when known). computeUpdates signature: computeUpdates(prev, nextBoard, selection, conflicts), and RenderedSnapshot includes givens: { givens, board, selection, conflicts }. Initial call: caller passes prev=null and… needs givens.
>
> Fine. The D38 signature omits givens because the sketch author didn't want to fuss over this detail. The ticket's acceptance criteria don't pin the signature. Add givens as a parameter, keep everything else per D38, and note in a comment that D38's sketch didn't account for the fixed givens mask. Actually, to stay closest to D38: computeUpdates(prev, nextBoard, selection, conflicts) with prev containing givens, and initial render is: renderGame calls computeUpdates(snapshotFor(null), ...) — no.
>
> Enough. Let's do this:
>
> ```ts
> /** What rendering last drew, and the birth constants it drew against (D32). */
> export interface RenderedSnapshot {
>   readonly givens: Uint8Array;
>   readonly board: Uint8Array;
>   readonly selection: number | null;
>   readonly conflicts: ConflictSet;
> }
>
> export interface CellUpdate {
>   readonly index: number;
>   readonly digit: number;
>   readonly isGiven: boolean;
>   readonly isConflict: boolean;
> }
>
> export function computeUpdates(
>   prev: RenderedSnapshot | null,
>   nextBoard: Uint8Array,
>   selection: number | null,
>   conflicts: ConflictSet,
>   givens: Uint8Array,
> ): CellUpdate[]
> ```
>
> Hmm, 5 params. Or bundle (nextBoard, selection, conflicts, givens) into a "next render context"… that changes the shape even more.
>
> Wait. Actually, maybe simpler: keep D38's 4-param signature and let CellUpdate's isGiven come from the fact that… ugh.
>
> Let me just ask… no, don't bother the user; this is a trivial design detail I should decide. Actually — I could ask the user about the signature deviation. The skill says to ask if ambiguous, but this is minor. The spec says judgment calls closed in planning shouldn't be reopened, but this is an implementation detail not closed in planning (D38 gives a sketch). Let me implement with the 5-param version and document the reasoning in a comment. Actually, hmm, one more consideration: maybe put givens at the end? Or at the front after prev? Let me put it at the end: computeUpdates(prev, nextBoard, selection, conflicts, givens). Hmm, or… whatever. OK.
>
> Wait, actually, actually. Simplest option that respects D38's 4 args exactly: initial render doesn't go through computeUpdates. renderGame:
>
> ```ts
> if (lastRendered === null) {
>   renderBoard(cells, board, givens);  // full paint, keep
>   conflictsPainted = emptySet...
> } else {
>   const updates = computeUpdates(lastRendered, board, selection, conflicts);
>   applyUpdates(cells, updates);
> }
> ```
>
> This keeps render.ts with a full-paint function + pure computeUpdates + applyUpdates. But then the diff pipeline is bypassed initially, and conflict class diffing needs a snapshot of last-drawn conflicts anyway. D36: "conflict set is recomputed on each board change and class-diffed (old vs new)." Old = what was last drawn. If initial paint doesn't paint conflicts, snapshot conflicts = empty.
>
> Hmm, two render paths is uglier than one extra parameter. Going with 5 parameters…
>
> Actually, wait, let me reconsider one more time the option of folding givens into the snapshot and having applyUpdates take the snapshot/givens:
>
> applyUpdates(cells, updates) — thin, ~20 lines: for each update: textContent, classList.toggle('is-given'), classList.toggle('is-conflict'), setAttribute aria-label.
>
> computeUpdates emits isGiven — needs givens. Period. 5 parameters, final. Let me document: "D38 sketches the pure half as computeUpdates(prev, next, selection, conflicts); the fixed Givens mask (D3) rides along as the final argument, because the aria-label and is-given styling (D34) need it."
>
> Next, findConflicts implementation:
>
> ```ts
> export function findConflicts(board: Uint8Array): ConflictSet {
>   const conflicts = new Set<CellIndex>();
>   for (let i = 0; i < BOARD_SIZE; i++) {
>     const digit = getCell(board, i);
>     if (digit === 0) continue;
>     for (const peer of peersOf(i)) {
>       if (getCell(board, peer) === digit) {
>         conflicts.add(i);
>         conflicts.add(peer);
>         break; // hmm — do we still need to scan other peers? No: once i is flagged, no need.
>       }
>     }
>   }
>   return conflicts;
> }
> ```
>
> Wait, break after first peer match: cell i is added regardless, so break is fine. isWin:
>
> ```ts
> export function isWin(board: Uint8Array): boolean {
>   for (let i = 0; i < BOARD_SIZE; i++) {
>     if (getCell(board, i) === 0) return false;
>   }
>   return findConflicts(board).size === 0;
> }
> ```
>
> D12: all cells filled, no conflicts. Good.
>
> rules.test.ts:
> - findConflicts: two same-digits in a row → both indices in set; different digits in a row → empty; duplicates in same box; same column; blank cell with peer having digits → no conflict; conflict clears when board fixed (same function, different board); no conflicts on a solved board; empty board → empty set.
> - isWin: complete valid grid → true; complete with duplicate → false; incomplete → false.
>
> Test helper: construct a fully-solved grid? I have the solver/generator — I can use generate() with a fixed seed in tests! That's core and DOM-free. Good: use generate('some-seed') to get puzzle.board + known solution? The solution isn't retained. I can solve it with the solver. Check solver exports. Let me check solver.ts exports: probably solve(board). Fill the rest → complete valid grid → isWin true. Also mutation for conflict test.
>
> Simpler: hand-build small cases. Use solver for the full-grid case. Let me check solver.ts.
>
> Next UI: rewrite render.ts:
>
> ```ts
> // Pure diff half + thin imperative apply half (D38, ADR-0001).
>
> import { colOf, getCell, rowOf } from '../core/board';
> import type { ConflictSet } from '../core/rules';
>
> export interface RenderedSnapshot { givens, board, selection, conflicts }
> export interface CellUpdate { index, digit, isGiven, isConflict }
>
> export function computeUpdates(prev, nextBoard, selection, conflicts, givens): CellUpdate[] {
>   const updates: CellUpdate[] = [];
>   for (let i = 0; i < nextBoard.length; i++) {
>     const digit = getCell(nextBoard, i);
>     const prevDigit = prev === null ? undefined : getCell(prev.board, i);
>     const prevConflict = prev === null ? undefined : prev.conflicts.has(i);
>     const isConflict = conflicts.has(i);
>     if (prev !== null && digit === prevDigit && isConflict === prevConflict) continue;
>     updates.push({ index: i, digit, isGiven: getCell(givens, i) !== 0, isConflict });
>   }
>   return updates;
> }
> ```
>
> Where does selection fit? Fast path: if prev exists and selection doesn't change… selection isn't drawn, so only meaningful for early return:
>
> ```ts
> if (prev !== null && prev.selection === selection && sameBoard...) 
> ```
>
> Meh. Just pass selection in the signature and document that since focus is native (D33), it contributes no cell updates, and D39's direct render call on selection change flows through here and diffs to nothing. But unused parameter → lint? Does oxlint's correctness include `noUnusedVariables`? In eslint that's usually in the "vars" category… oxlint categories: correctness, suspicion, pedantic. Is `unusedVariables` in the pedantic/suspicious group? Let me run lint and see. If it warns, I can use it in the early return:
>
> ```ts
> if (prev !== null && prev.selection === selection && boardsEqual(prev.board, nextBoard) && conflictsEqual(prev.conflicts, conflicts)) return [];
> ```
>
> boardsEqual scans anyway, so redundant. Skip early return; instead have the CellUpdate loop ignore selection and just reference it… honestly, if lint complains I'll use it. Let me test first.
>
> Hmm, actually wait. Let me reconsider whether selection should draw something after all. Re-reading D33: "Selection is real DOM focus with roving tabindex… arrow keys move the selection, shifting the 0. Native keyboard handling and visible focus come for free." So no drawn selection state. Confirmed.
>
> But then why does D38's computeUpdates take selection?? Probably because planning assumed the diff might care. I'll include it with a fast-path early return (legitimate use):
>
> ```ts
> // Selection is drawn by native focus (D33), so it never contributes to a
> // cell update; it rides along so the pipeline sees the full view state and
> // a selection-only change short-circuits to no updates.
> if (prev !== null && prev.selection === selection) { /* still need to diff board/conflicts */ }
> ```
>
> Hmm, if selection is the same, we still have to diff board/conflicts. If selection is different → still no updates (nothing drawn). So selection literally never affects output. Early return only helps if board+conflicts+selection all same.
>
> OK, another thought — maybe give CellUpdate an optional `isFocused`?? No! Stop.
>
> Decision: include the selection parameter; document that it contributes nothing (native focus, D33) and is part of the view state per D32/D38. If lint warns about unused params, do this:
>
> ```ts
> const _selectionUnrendered = selection; // ??? ugly
> ```
>
> Ugly. Alternative: make it an options object? computeUpdates({ prev, board, selection, conflicts, givens })? Deviates from D38's shape.
>
> Whatever — let me write it and run oxlint. If flagged, deal with it (e.g., a meaningful early return comparing full state).
>
> Actually, yes! A legitimate early return that uses all inputs:
>
> ```ts
> if (
>   prev !== null &&
>   prev.selection === selection &&
>   prev.conflicts.size === conflicts.size && ... boards equal ...
> ) return [];
> ```
>
> Board equality is O(81) vs diff loop O(81×20)… the diff loop only checks each cell once + Set.has. The early return adds work. Skip.
>
> Simplest: if oxlint flags unused parameter, drop it… but D38. Fine — test first.
>
> applyUpdates:
>
> ```ts
> export function applyUpdates(
>   cells: readonly HTMLButtonElement[],
>   updates: readonly CellUpdate[],
> ): void {
>   for (const update of updates) {
>     const cell = cells[update.index];
>     if (cell === undefined) continue;
>     cell.textContent = update.digit === 0 ? '' : String(update.digit);
>     cell.classList.toggle('is-given', update.isGiven);
>     cell.classList.toggle('is-conflict', update.isConflict);
>     cell.setAttribute('aria-label', cellLabel(update.index, update.digit, update.isGiven));
>   }
> }
> ```
>
> ~10 lines. Thin. Good.
>
> cellLabel stays private (same as before).
>
> render.test.ts (ui): test computeUpdates purely:
> - null prev → updates for all 81 cells with correct digit/isGiven/isConflict.
> - prev with same board/conflicts → empty updates… wait, but selection parameter — test that selection change alone produces no updates (documenting native focus).
> - Digit change → only that cell in updates.
> - Conflict set change → both peer cells in updates.
> - No givens involved / pure: doesn't mutate inputs (assert prev.board unchanged).
>
> Wait — does render.ts import styles.css? No, main.ts does. render.ts imports only core/board + type from core/rules. Safe to import in node tests.
>
> But wait — importing `./render` in a test: render.ts has no DOM at module load. Good.
>
> main.ts wiring changes:
>
> ```ts
> import { findConflicts, isWin } from '../core/rules';
> import { applyUpdates, computeUpdates, type RenderedSnapshot } from './render';
>
> let lastRendered: RenderedSnapshot | null = null;
>
> function renderGame(): void {
>   if (game === null) return;
>   const board = game.store.getState();
>   const conflicts = findConflicts(board);
>   const selection = focusedCellIndex(boardDom.cells);
>   const updates = computeUpdates(lastRendered, board, selection, conflicts, game.puzzle.givens);
>   applyUpdates(boardDom.cells, updates);
>   lastRendered = { givens: game.puzzle.givens, board, selection, conflicts };
>   renderWin(isWin(board));
> }
> ```
>
> startGame: reset lastRendered = null (new board, new cells? Cells are reused — built once at startup, same 81 buttons across games! So on a new game the digit of cell i changes; but conflicts reset, and… a diff against the old game's snapshot would only touch changed cells — actually correct? New puzzle has different givens… wait, givens come from the new puzzle; if a cell was previously is-given and is now not, the diff (digit-only + conflict) misses the is-given class update! Example: old game: cell 5 given with 7; new game: cell 5 blank. Diff catches digit change → update includes isGiven=false. OK that's caught. But old game: cell 5 blank, new game: cell 5 given with the same digit as before? Old blank (digit 0) → new given (digit d>0): digit changed, caught. Case where digit is identical and given state differs — impossible: if the old cell showed digit d and was not given… new cell is given with digit d: digit same, conflict same → missed is-given class. Can happen across games! Example: player placed a 5 in cell 10 (not given), new game has given 5 in cell 10. Digit diff: same → no update → is-given class stays false. Bug. So reset lastRendered = null on new game → full repaint. Yes.
>
> Win banner:
>
> ```ts
> interface WinBanner {
>   readonly root: HTMLElement;  // .win-banner with Play again button, hidden
>   readonly liveRegion: HTMLElement; // role=status
> }
>
> function buildWinBanner(onPlayAgain: () => void): WinBanner {
>   const liveRegion = document.createElement('div');
>   liveRegion.setAttribute('role', 'status');
>   liveRegion.className = 'sr-only';  // visually hidden live region
>
>   const root = document.createElement('div');
>   root.className = 'win-banner';
>   root.hidden = true;
>   const text = document.createElement('p'); text.textContent = 'You win!';
>   const button = document.createElement('button'); button.type='button'; button.textContent = 'Play again';
>   button.addEventListener('click', onPlayAgain);
>   root.append(text, button);
>   return { root, liveRegion };
> }
> ```
>
> Hmm — could also make the banner itself the role=status region. D37: "Win is drawn as a visual banner plus a role='status' live-region announcement." Two elements is the safest interpretation.
>
> renderWin:
>
> ```ts
> let bannerShown = false;
> function renderWin(won: boolean): void {
>   if (won === bannerShown) return;  // diff
>   bannerShown = won;
>   banner.root.hidden = !won;
>   banner.liveRegion.textContent = won ? 'You win!' : '';
> }
> ```
>
> Wait, live region should announce on transition to win; on loss clear it. Note: setting textContent = '' then later 'You win!' will announce again on next win. Good.
>
> Hmm — "the instant the last correct digit lands": the store subscription fires renderGame → isWin true → banner appears. Good.
>
> Play again: `startGame(randomSeed(), 'push')` (user-initiated → pushState, D29/D30).
>
> Wiring D39: selection change calls render directly:
>
> ```ts
> boardDom.root.addEventListener('focusin', renderGame);
> ```
>
> Hmm — but wait, does that actually make sense? On focus change, render diffs and finds nothing (board/conflicts same, selection not drawn). Pure no-op. The criterion says wire it. OK.
>
> Actually, hmm, one subtlety: focusedCellIndex uses document.activeElement. On focusin, activeElement is already the new cell. Good.
>
> CSS additions:
>
> ```css
> .cell.is-conflict { background: #fecaca; color: #991b1b? }
> .win-banner { ... }
> .sr-only { position:absolute; ... clip }
> ```
>
> Keep minimal.
>
> Now — one more check: rules.ts currently has stub comments; implement there. game.ts imports CellIndex type from rules. Fine.
>
> Also check `isWin` semantics with blank boards etc. Fine.
>
> TDD: the implement skill says to invoke the tdd skill where possible for pre-agreed seams. Pre-agreed seams: core pure functions (findConflicts/isWin) and computeUpdates — both testable DOM-free. So use TDD for rules.ts and computeUpdates. Let me invoke the tdd skill.
>
> Order:
> 1. Baseline: run tests, typecheck, lint.
> 2. TDD: rules.test.ts → implement findConflicts/isWin.
> 3. TDD: render.test.ts (computeUpdates) → refactor render.ts.
> 4. Wire main.ts + banner + CSS.
> 5. typecheck, lint, build, full test suite.
> 6. Commit.
> 7. code-review skill.
>
> Let me quickly check solver.ts for use in tests, and run baseline in parallel with loading the tdd skill.

Got the big picture. Work needed for ticket #11:

1. **Core**: Implement `findConflicts` and `isWin` in `src/core/rules.ts` (with tests, DOM-free)
2. **UI**: Split rendering into a pure `computeUpdates` and a thin `applyUpdates` (D38), with class-diff conflict highlighting (D36)
3. **UI**: Win banner + `role="status"` live region, board stays unlocked, "Play again" for a new game (D37, D30)
4. **Wiring**: One subscription; selection changes render directly (D39)

The two testable seams (`findConflicts`/`isWin` and `computeUpdates`) are exactly the seams agreed upon in advance for TDD. First, load the TDD skill and run the baseline.

🔧 `skill` `{"id":"tdd"}`

🔧 `shell` `{"command":"npm test 2>&1 | tail -5 && npm run typecheck 2>&1 | tail -3 && npm run lint 2>&1 | tail -3"}`

🔧 `read` `{"path":"/Users/erland/Projects/sudoku-qwen4/src/core/solver.ts","limit":40}`

---

## 🤖 Assistant

**Thinking**

> Baseline: 42 tests green, typecheck clean, lint warnings are only pre-existing ones.
>
> The pre-agreed TDD seams (per transcript/skill history): game store, pure core functions, computeUpdates. For this ticket: `findConflicts`/`isWin` (core/rules) and `computeUpdates` (ui/render). The skill states, "write down the seams under test and confirm with the user." Hmm—"Before writing tests, write down the seams under test and confirm with the user." The seams here are pre-agreed (from the spec's Testing Decisions—the ticket itself's acceptance criteria: "findConflicts and isWin are derived... tested via public interfaces without DOM" and "computeUpdates is pure and tested without DOM"). Since the ticket explicitly directs the testing, the seams are pre-agreed. Proceeding without asking.
>
> Let me check the solver's exports for the solve function used in tests.

Baseline is green (42 tests, clean type checks, only pre-existing lint warnings). The seams for TDD are pre-agreed in the ticket itself: `findConflicts`/`isWin` (via the public core interface, DOM-free) and `computeUpdates` (pure function, no DOM). `applyUpdates` is intentionally left untested per ADR-0001.

Let's check the solver's exports (we need a completed grid for the `isWin` test):

🔧 `grep` `{"pattern":"^export","path":"/Users/erland/Projects/sudoku-qwen4/src/core/solver.ts"}`

---

## 🤖 Assistant

**Thinking**

> Alright. Test helper: generate a puzzle with a fixed seed, then solve it to get a complete valid grid for the isWin test.
>
> Cycle 1 (red): Write rules.test.ts including tests for findConflicts. Actually, the TDD skill says one test at a time. Let's do vertical slices, but pragmatically — write one test, run it (red), implement, go green, repeat. If we want to be efficient while respecting the loop, we could do several cycles. Let's start.
>
> Cycle 1: findConflicts — a duplicate in the same row marks both cells.

Now red→green. **Cycle 1: `findConflicts`** — write the failing test first.

🔧 `write` `{"path":"/Users/erland/Projects/sudoku-qwen4/src/core/rules.test.ts","content":"import { describe, expect, it } from 'v…`

---

## 🤖 Assistant

**Thinking**

> Wait a sec, the third isWin test is sloppy — I ended up writing confusing lines. Let me clean it up: set (8,8) to the same number as (0,8). (0,8) and (8,8) share column 8, so they're peers (same column). This creates a duplicate and fills the grid. Let me fix the test.

Let me clean up that third test — it has leftover confused lines:

🔧 `edit` `{"path":"/Users/erland/Projects/sudoku-qwen4/src/core/rules.test.ts","oldString":" it('is false on a filled grid that s…`

---

## 🤖 Assistant

**Thinking**

> Also, in the first isWin test I used `solved as Uint8Array` — this is a non-null assertion via `as`. In tests it's fine (the ADR's restriction is about reads from core/board, and the test uses solve which returns Uint8Array | null). But a cleaner approach would be: use expect(solved).not.toBeNull and then use a local variable. Let me fix it to avoid the `as` cast. No wait, actually `as Uint8Array` against `Uint8Array | null` after a not.toBeNull check is... vitest's expect doesn't narrow. Let's keep it simple:
>
> ```ts
> const solved = solve(puzzle.board);
> expect(solved).not.toBeNull();
> expect(isWin(solved as Uint8Array)).toBe(true);
> ```
>
> This is good enough for tests. Run red.

🔧 `shell` `{"command":"npx vitest run src/core/rules.test.ts 2>&1 | tail -8"}`

---

## 🤖 Assistant

**Thinking**

> Red confirmed (the function doesn't exist → import fails / undefined). Next, implement it in rules.ts (green).

Red. Now green — implement `findConflicts` and `isWin` in `rules.ts`:

🔧 `write` `{"content":"// Derived predicates — computed, never stored (D11–D12).\n//\n// - findConflicts(board): the set of Cell i…`

---

## 🤖 Assistant

🔧 `shell` `{"command":"npx vitest run src/core/rules.test.ts 2>&1 | tail -4"}`

---

## 🤖 Assistant

**Thinking**

> Green. Committing this cycle, then on to cycle 2: computeUpdates (TDD, inside src/ui/render.test.ts — pure function, no DOM).
>
> Design summary for render.ts:
>
> ```ts
> export interface RenderedSnapshot {
>   readonly givens: Uint8Array;
>   readonly board: Uint8Array;
>   readonly selection: number | null;
>   readonly conflicts: ConflictSet;
> }
>
> export interface CellUpdate {
>   readonly index: number;
>   readonly digit: number;
>   readonly isGiven: boolean;
>   readonly isConflict: boolean;
> }
>
> export function computeUpdates(
>   prev: RenderedSnapshot | null,
>   nextBoard: Uint8Array,
>   selection: number | null,
>   conflicts: ConflictSet,
>   givens: Uint8Array,
> ): CellUpdate[]
> ```
>
> Hmm, there's that 5th-arg `givens` issue against D38's 4-arg sketch. Let me rethink once more… D38: `computeUpdates(prevRendered, nextBoard, selection, conflicts)`. If `prevRendered` contains `givens`, then for the first call we need `givens` from somewhere. What if the first call passes `prev` with the same `givens` but an all-zero board? Then the digit-diff would detect changes on all cells that have a digit, but `isGiven` would come from `prev.givens`… but wait, `isGiven` for the update needs to be read from `givens` — which `givens`? If `CellUpdate` includes `isGiven`, then `computeUpdates` reads `getCell(prev.givens, i)` for `prev`-derived ones… but on the next board the givens are the same. Actually, givens never change during a game, so reading from `prev.givens` works for all calls after the first, and for the first call the caller constructs `prev = { givens, board: new Uint8Array(81), selection: null, conflicts: new Set() }`. That's a "cold snapshot" — clean! The caller (`main.ts`) does:
>
> ```ts
> function startGame(...) {
>   ...
>   lastRendered = { givens: puzzle.givens, board: new Uint8Array(BOARD_SIZE), selection: null, conflicts: new Set() };
>   renderGame();
> }
> ```
>
> Hmm wait, then `renderGame` uses `lastRendered` directly (never null), and `computeUpdates`'s `prev` is non-null. But `renderGame` is also called from the subscription. And the snapshot is updated after each render. The cold-snapshot trick works, but it's a bit clever/opaque. Versus a nullable `prev` + a 5th arg `givens`.
>
> Which is more honest? The D32 snapshot is "(board, selection, highlights last drawn)" — givens aren't in the snapshot. `givens` is a birth constant supplied by the puzzle (like in the current `renderBoard(cells, board, givens)`). The current `renderBoard` takes `givens` as a separate arg. Let's do this: keep `prev` nullable, and add `givens` as an explicit trailing arg that mirrors the existing `renderBoard`'s contract ("Board and its Givens travel as two args by design" — per the comment in main.ts!). This matches the codebase's existing convention and the D38 sketch with a minimal, justifiable extension. And `prev` being null = first render → all cells get updated.
>
> On using `selection`: to avoid an unused param… let me check whether oxlint flags it. Actually — a legitimate use: the snapshot records selection, and `computeUpdates`… no, still no DOM effect. Just write the loop, run lint, and if it warns about an unused param, add an early return that compares the full snapshot:
>
> Actually, I realize there's a use for `selection` that's actually defensible: `CellUpdate` doesn't need it, but the early-return fast path is:
>
> ```ts
> if (
>   prev !== null &&
>   prev.selection === selection &&
>   sameBoard(prev.board, nextBoard) &&
>   sameConflicts(prev.conflicts, conflicts)
> ) {
>   return [];
> }
> ```
>
> This is a real (if minor) optimization and it uses every input. But it adds two helper functions. Hmm, the `sameBoard` scan is exactly what the main loop does per cell… the main loop is O(81), so the early-return version doubles the work in the common "changed" case and only saves in the "unchanged" case. In the unchanged case (selection change via direct render call — D39!), it skips allocating the updates array… but the main loop also allocates nothing in the unchanged case. Whatever.
>
> Simplest: don't add the fast path. If lint warns about the unused `selection` param, we can deal with it then. Let me check whether oxlint's correctness rules have `unusedVariables`… anyway, let's just write it and run lint.
>
> Wait, actually, I want to double-check the semantics: should `computeUpdates`'s output be the full state of a cell, or only the changed fields? Full state (digit, isGiven, isConflict) — `applyUpdates` writes all of them unconditionally. Only changed cells appear in the list. Good.
>
> OK, cycle 2 tests (red first). Tests for `computeUpdates`:
>
> 1. First render (`prev = null`): one update per cell; digits/isGiven/isConflict are correct.
> 2. Only cells that actually changed appear (digit change → just that one cell).
> 3. Conflict-set changes → both cells of the pair appear; clearing → both appear.
> 4. Selection change alone → no updates (native focus draws it, D33).
> 5. Pure: doesn't mutate `prev`'s board or the next board.
>
> Write the tests importing `computeUpdates` from './render'. Red (doesn't exist yet), then implement, green.

Green — 10 tests pass. Committing the core seam:

🔧 `shell` `{"command":"git add src/core/rules.ts src/core/rules.test.ts && git commit -m \"Implement findConflicts and isWin as de…`

---

## 🤖 Assistant

**Thinking**

> Cycle 2: Red for computeUpdates. Write src/ui/render.test.ts.

**Cycle 2: `computeUpdates`** — red first, testing the pure diff half without any DOM:

🔧 `write` `{"content":"import { describe, expect, it } from 'vitest';\n\nimport { BOARD_SIZE, cellIndex, setCell } from '../core/b…`

---

## 🤖 Assistant

**Thinking**

> Wait—the "clear conflict" test has become convoluted with the slice-based prev construction. Let me simplify: build the prev board in the state where both 5s are placed, then fix it by creating a new board afterward.
>
> ```ts
> const { board: broken, givens } = blankBoards();
> setCell(broken, a, 5);
> setCell(broken, b, 5);
> const fixed = new Uint8Array(broken);
> setCell(fixed, b, 0);
> const prev = { board: broken, givens, selection: null, conflicts: new Set([a, b]) };
> const updates = computeUpdates(prev, fixed, null, new Set(), givens);
> expect(updates).toEqual([{ index: b, digit: 0, isGiven: false, isConflict: false }]);
> ```
>
> Much cleaner. Let me fix it.

Let me simplify that convoluted conflict-clear test:

🔧 `edit` `{"newString":" it('clears a Conflict by diffing old vs. new the moment the board is fixed', () => {\n const { board: br…`

---

## 🤖 Assistant

🔧 `shell` `{"command":"npx vitest run src/ui/render.test.ts 2>&1 | tail -6"}`

---

## 🤖 Assistant

**Thinking**

> Red. Next, implement render.ts: computeUpdates (pure function) + applyUpdates (thin imperative) + keep cellLabel. Remove renderBoard (replace it with the pipeline).

Red. Now green — rewrite `render.ts` with the pure/ imperative split (D38):

🔧 `write` `{"content":"// Rendering pipeline (D32, D38): a pure diff half and a thin imperative half.\n//\n// - computeUpdates(las…`

---

## 🤖 Assistant

**Thinking**

> Wait a sec — about the `selection` parameter in computeUpdates: it's documented but unused in the main body. Also, the `snapshotOf` helper — isn't this overkill? main.ts can just build the object literal itself. Should I remove snapshotOf? It's a small convenience function but unnecessary. Let's remove it — keep it simple. Actually no, it's not bad as documentation for the "next snapshot" idea, but… I'll remove it to keep the module lean. The caller in main.ts just writes `{ givens, board, selection, conflicts }` as-is.
>
> No wait, let's keep it minimal: remove snapshotOf.

🔧 `edit` `{"newString":"/** \"Row 3, column 5, 7, given\" for digits; \"… blank\" for empty Cells (D34). */","oldString":"/**\n *…`

---

## 🤖 Assistant

🔧 `shell` `{"command":"npx vitest run src/ui/render.test.ts 2>&1 | tail -4 && npm run typecheck 2>&1 | tail -3 && npm run lint 2>&…`

---

## 🤖 Assistant

**Thinking**

> 3 tests failed. Let's take a look at the failure details.

🔧 `shell` `{"command":"npx vitest run src/ui/render.test.ts 2>&1 | grep -B2 -A18 'FAIL\\|AssertionError' | head -80"}`

---

## 🤖 Assistant

**Thinking**

> The test failures are issues with the tests themselves:
>
> 1. Test 2 "updates only cells whose digits actually changed": `const prev = { board, ... }` — prev.board references the same array, so `setCell(board, ...)` also modifies prev.board. We need a copy: `const prevBoard = new Uint8Array(board); setCell(board, ...)`.
>
> 2. Test 4 "clears Conflict": same problem — `prev.board: broken` is the same reference as the base of `fixed`... wait no, fixed is a copy of broken after setting the value. prev.board = broken has both 5s, and fixed has b cleared. What's included in the expected updates is... only cell 0 came back as an update? That means computeUpdates saw prev.board[0]... hmm wait: what came back was an update of {index:0, digit:5, isConflict:false} and {index:8, digit:0}. So prev.board must have been `fixed` — right: `const fixed = new Uint8Array(broken); setCell(fixed, b, 0);` — since fixed is a copy, broken should still have both 5s... wait, then why did cell 0 come back? prev.board = broken → getCell(broken, 0) = 5; nextBoard = fixed → digit 5; equal. isConflict: prev.conflicts.has(0)=true, next is false → should be an update! Ah right — cell a is also part of the conflict set, so a gets updated too (its conflict state changed from true to false). This is correct behavior! The test's expected value was wrong: when a conflict is cleared, both cells are touched. Cell a: digit unchanged, conflict true→false → update. Cell b: digit 5→0, conflict true→false → update. Both. Fix the expected value.
>
> 3. Purity test: `setCell(prev.board, ...)` where prev.board === board — the test itself is mutating the input. Bad test design: it should construct prev with its own copy. Rewrite: construct a board, give prev a copy, mutate only prev's board... actually, the intent of the test is: computeUpdates doesn't mutate the inputs. Just pass inputs and verify they haven't changed after the call. Remove the setCell on prev.board; instead set values before creating prev.
>
> Fix all three tests.

The failure is a bug in the test itself — `prev.board` shares a reference with the mutated board, and in the conflict resolution test, I forgot that cell `a`'s conflict flag also gets diffed. Fixing the test:

🔧 `edit` `{"newString":" it('after that, updates only the Cells whose digit actually changed', () => {\n const { board, givens } …`

🔧 `edit` `{"newString":" const updates = computeUpdates(prev, fixed, null, new Set(), givens);\n\n // Both peers diff: b's digit …`

🔧 `edit` `{"newString":" it('is pure: neither input Board is mutated', () => {\n const { board, givens } = blankBoards();\n const…`

---

## 🤖 Assistant

🔧 `shell` `{"command":"npx vitest run src/ui/render.test.ts 2>&1 | tail -4"}`

---

## 🤖 Assistant

**Thinking**

> Green. Also, fix the lint warnings in render.test.ts (inline comments on lines 67 and 84, max-lines-per-function 107 > 50). Let's fix these: move inline comments to their own separate lines, and split the describe? max-lines-per-function is applied to the describe callback. The existing test files — do they exceed 50 lines? game.test.ts has a describe block that's over 35 lines… board.test.ts is similar. The limit is 50. Let's check which describes are too long, and reorganize: either split the "computeUpdates" describe into two describes, or reduce the number of lines. More simply: split into two describes: 'computeUpdates first render and diffing' and 'computeUpdates purity and selection'. Or just move comments out and split.
>
> Line 67: `// A player-placed digit is not given.` is inline after code? Let me take a look — it's a comment on its own line, but is it after a statement without a blank line? no-inline-comments fires when a comment is on the same line as code. Line 67, column 32 — probably `expect(updates[cellIndex(4, 4)]).toEqual({ // ...`? No, that's not it. Anyway, let me just read the file around those lines.

Green. Now clean up the lint warnings in the test file (inline comments, function length):

🔧 `read` `{"path":"/Users/erland/Projects/sudoku-qwen4/src/ui/render.test.ts","offset":55,"limit":40}`

---

## 🤖 Assistant

🔧 `shell` `{"command":"cd /Users/erland/Projects/sudoku-qwen4 && sed -i '' 's|const b = cellIndex(0, 8); // same row as a|// b sha…`

---

## 🤖 Assistant

**Thinking**

> Replaced with sed (grep didn't find anything). Next, I'll split the long describe to fix max-lines-per-function. The describe 'computeUpdates' spans about 107 lines. Split it into two describes. Let me re-read the whole file to reorganize it.

Now split the over-long describe block:

🔧 `read` `{"path":"/Users/erland/Projects/sudoku-qwen4/src/ui/render.test.ts"}`

---

## 🤖 Assistant

🔧 `edit` `{"newString":"describe('computeUpdates: digit diffing', () => {","oldString":"describe('computeUpdates', () => {","path…`

🔧 `edit` `{"newString":"describe('computeUpdates: conflict diffing, Selection, and purity', () => {\n it('updates exactly the two…`

---

## 🤖 Assistant

**Thinking**

> Wait — the second describe is inserted before the 'updates exactly the two peers' test, but the previous describe ends... the first describe closes after the 'after that...' test — no wait, the first describe now contains the first two tests, and the second describe starts at line 65 and contains the rest. But the first describe isn't closed before the second one begins! The structure now looks like this:
>
> ```
> describe('computeUpdates: digit diffing', () => {
>   it(first...)
>   it(after that...)
>
> describe('computeUpdates: conflict diffing...', () => {
>   ...
> });  // <- the old closing bracket now closes the second describe
> ```
>
> This is broken — nested describes without a closing bracket. I need to close the first describe before the new describe. Let me fix it:

I need to close the first describe before the new one:

🔧 `edit` `{"newString":" expect(updates).toEqual([\n { index: cellIndex(2, 3), digit: 4, isGiven: false, isConflict: false },\n ]…`

---

## 🤖 Assistant

🔧 `shell` `{"command":"npx vitest run src/ui/render.test.ts 2>&1 | tail -3 && npm run lint 2>&1 | grep -E 'render|error' | head; n…`

---

## 🤖 Assistant

**Thinking**

> 73 lines is still over 50 lines. Split into 3 describes. Let's move the "Selection-only" and "purity" tests into a third describe.

🔧 `edit` `{"path":"/Users/erland/Projects/sudoku-qwen4/src/ui/render.test.ts","oldString":" it('produces no updates for a Selecti…`

---

## 🤖 Assistant

🔧 `shell` `{"command":"npx vitest run src/ui/render.test.ts 2>&1 | grep -E 'Tests|Test Files' && npm run lint 2>&1 | grep -E 'rend…`

---

## 🤖 Assistant

**Thinking**

> Clean. The typecheck error in main.ts is expected — next, wire up main.ts (still importing renderBoard). Commit the green cycle first? The repo has to keep compiling at each commit... main.ts is currently broken (importing renderBoard which no longer exists). Better to either commit render.ts + main.ts wiring together, or commit tests + render and wiring in one commit. Let's commit cycle 2 after the main.ts update — but TDD's vertical slices should be committed when green. The tree is temporarily broken mid-slice; acceptable, but since applyUpdates can't be tested anyway, let's finish the wiring first, then commit both. Actually, let's commit the pure pipeline + tests now (typecheck fails due to main.ts — no good). Commit together with the wiring.
>
> OK, main.ts changes:
> 1. imports: findConflicts, isWin from core/rules; applyUpdates, computeUpdates, RenderedSnapshot from ./render.
> 2. State: lastRendered: RenderedSnapshot | null.
> 3. renderGame: pipeline + win diff.
> 4. Win banner: build it in main.ts (same as seed strip), role=status live region, Play again → startGame(randomSeed(), 'push').
> 5. startGame: reset lastRendered = null, reset win state (hide banner).
> 6. focusin listener → renderGame (D39).
>
> Win banner diff: hold a `bannerVisible` boolean; inside renderGame compute won = isWin(board); if won !== bannerVisible, toggle.
>
> Live region: persistent div role="status", update textContent on transition. Note: on initial mount, an empty textContent is fine.
>
> Where to place the banner? app.append(strip.root, banner.liveRegion?, banner.root, boardDom.root)? Visual order: banner above the board. Live region can go anywhere; place it right after the seed strip. Actually simpler: append both: app.append(strip.root, boardDom.root); app.append(winBanner.root), and the live region inside the banner root? If the banner root is `hidden`, then the live region inside it is also hidden → won't announce! So the live region must be outside the hidden banner. Put the live region as a sibling element, visually hidden via .sr-only class.
>
> Structure:
>
> ```ts
> interface WinBanner {
>   readonly root: HTMLElement;       // visual banner, hidden until win
>   readonly liveRegion: HTMLElement; // persistent role=status region
> }
>
> function buildWinBanner(onPlayAgain: () => void): WinBanner {
>   const liveRegion = document.createElement('div');
>   liveRegion.setAttribute('role', 'status');
>   liveRegion.className = 'sr-only';
>
>   const root = document.createElement('div');
>   root.className = 'win-banner';
>   root.hidden = true;
>
>   const message = document.createElement('p');
>   message.textContent = 'You win!';
>
>   const playAgain = document.createElement('button');
>   playAgain.type = 'button';
>   playAgain.textContent = 'Play again';
>   playAgain.addEventListener('click', onPlayAgain);
>
>   root.append(message, playAgain);
>   return { root, liveRegion };
> }
> ```
>
> Wait — but onPlayAgain needs startGame, which is defined inside main(). buildWinBanner is called inside main after startGame is defined (function declarations inside main are hoisted — startGame is a function declaration inside main, so no problem).
>
> Inside main:
>
> ```ts
> const winBanner = buildWinBanner(() => {
>   // D30: the single "Play again" action starts a fresh random-seeded game;
>   // user-initiated, so pushState (D29). The URL carried the won game's Seed
>   // until this click.
>   startGame(randomSeed(), 'push');
> });
> app.append(strip.root, winBanner.liveRegion, winBanner.root, boardDom.root);
> ```
>
> Hmm, order: liveRegion is visually hidden; placing it between strip and banner is fine.
>
> State:
>
> ```ts
> let lastRendered: RenderedSnapshot | null = null;
> let winBannerShown = false;
> ```
>
> renderGame:
>
> ```ts
> function renderGame(): void {
>   if (game === null) return;
>   const board = game.store.getState();
>   const conflicts = findConflicts(board);
>   const selection = focusedCellIndex(boardDom.cells);
>   const updates = computeUpdates(lastRendered, board, selection, conflicts, game.puzzle.givens);
>   applyUpdates(boardDom.cells, updates);
>   lastRendered = { givens: game.puzzle.givens, board, selection, conflicts };
>   renderWin(isWin(board));
> }
> ```
>
> renderWin:
>
> ```ts
> function renderWin(won: boolean): void {
>   if (won === winBannerShown) return;
>   winBannerShown = won;
>   winBanner.root.hidden = !won;
>   winBanner.liveRegion.textContent = won ? 'You win!' : '';
> }
> ```
>
> D37: board remains unlocked — no code needed; a comment noting this.
>
> startGame: add `lastRendered = null;` (new Puzzle → full repaint; the Givens mask changes between games, and diffing on digits alone can't catch it) and reset winBannerShown? renderWin handles it: after a new game, renderGame computes isWin(fresh puzzle) = false (the puzzle has blanks) → winBannerShown true → false → hides banner and clears live region. But renderGame is called inside startGame, and it uses the new `game`. Order inside startGame: set game, reset lastRendered, subscribe, renderGame(). Good.
>
> Also, renderGame is called on focusin. And the existing subscription.
>
> One more thing: `focusedCellIndex` is already defined. wireBoardKeys unchanged.
>
> CSS: .is-conflict, .win-banner, .sr-only.
>
> Conflict styling:
>
> ```css
> .cell.is-conflict {
>   background: #fee2e2;
>   color: #b91c1c;
> }
> ```
>
> But what about the interaction with .is-given's font-weight? — no problem.
>
> Win banner:
>
> ```css
> .win-banner {
>   display: flex;
>   align-items: center;
>   gap: 0.75rem;
>   padding: 0.75rem 1.25rem;
>   border: 2px solid #16a34a;
>   border-radius: 8px;
>   background: #f0fdf4;
> }
>
> .win-banner p { margin: 0; font-weight: 600; }
> .win-banner button { font: inherit; padding: 0.25rem 0.75rem; border: 1px solid #16a34a; border-radius: 4px; background: #fff; }
> ```
>
> hidden attribute: browser default display:none — but does our .win-banner's display:flex override hidden? Yes! CSS display:flex on the element overrides the UA style's [hidden] { display:none }... actually the UA stylesheet has `[hidden] { display: none }`, but an author style with higher specificity (.win-banner's class = 0,1,0 beats the attribute selector? [hidden] is also 0,1,0). UA styles lose to author styles regardless of specificity. So .win-banner { display:flex } overrides hidden. Need to add `.win-banner[hidden] { display: none; }`.
>
> sr-only:
>
> ```css
> .sr-only {
>   position: absolute;
>   width: 1px;
>   height: 1px;
>   margin: -1px;
>   padding: 0;
>   overflow: hidden;
>   clip: rect(0 0 0 0);
>   white-space: nowrap;
>   border: 0;
> }
> ```
>
> OK let's write the main.ts changes. Update the file header comment too (slice 3).

The pipeline is green, and lint is also clean. Next, wire up `main.ts`: a single-subscription pipeline, direct rendering on selection change (D39), and the victory banner + live region (D37, D30):

🔧 `edit` `{"newString":"// Browser entry point (D41): wires seed → Puzzle → playable board (slices\n// 1–3). ui/ → core/ is the o…`

---

## 🤖 Assistant

Now the win banner builder and the main wiring:

🔧 `edit` `{"newString":"/** Arrow keys as (row delta, col delta) — the Selection's moves (D33). */\nconst ARROW_DELTAS: Readonly<…`

---

## 🤖 Assistant

🔧 `edit` `{"newString":"export function main(): void {\n const app = document.querySelector('#app');\n if (app === null) {\n thro…`

---

## 🤖 Assistant

**Thinking**

> Wait a sec—there's a subtle bug in renderWin's diff behavior: on a new game, winShown stays true until renderGame runs. startGame → renderGame → isWin (new puzzle) = false → hides the banner. No problem.
>
> But another subtle point: in the case where you win and then keep playing (the board is unlocked), and the player erases the last digit → isWin is false → banner hides, live region clears. Per the earlier decision, no problem.
>
> Also—what about renderWin on a board where the player places the final digit and wins, and then re-enters the same digit (no-op, no notification)? No problem.
>
> Next, CSS: add styles for .is-conflict, .win-banner, .sr-only, and the [hidden] override.

Now the CSS for conflicts, the banner, and the screen-reader-only live region:

🔧 `edit` `{"newString":"/* Givens are visually distinct from Blanks (ticket #9). */\n.cell.is-given {\n font-weight: 700;\n}\n\n/…`

🔧 `edit` `{"newString":".cell:nth-child(n + 19):nth-child(-n + 27),\n.cell:nth-child(n + 46):nth-child(-n + 54) {\n border-bottom…`

---

## 🤖 Assistant

🔧 `shell` `{"command":"npm run typecheck 2>&1 | tail -3 && npm run lint 2>&1 | tail -8 && npm test 2>&1 | grep -E 'Tests|Test File…`

---

## 🤖 Assistant

**Thinking**

> All 58 tests pass, and typecheck is clean. New lint warnings introduced by my changes:
>
> 1. `src/core/rules.test.ts:16` max-lines-per-function 53 (the `describe('findConflicts')` block) — split it.
> 2. `src/ui/main.ts:350` max-lines 350 > 300 — hmm, main.ts was 255 lines before; it's grown now. Warnings only (pedantic/warn category). But I should try to keep things tidy. Options: split main.ts? The ticket doesn't require that. main.ts is 350 lines against a 300-line limit — a new warning. Maybe I can extract the win banner construction or the seed strip into dom.ts. buildSeedStrip and buildWinBanner are DOM construction — dom.ts is the natural home for that ("Cell construction" — but it could also be generalized). Moving buildSeedStrip + buildWinBanner + SeedStrip/WinBanner interfaces to dom.ts would shrink main.ts by about 70 lines → about 280 lines. That's a reasonable refactor consistent with dom.ts's purpose. But is that scope creep? The lint warning is at warn level, and existing files already have warnings. Still, adding a new warning when it's easy to avoid is… let me check: is main.ts already over 300 lines? No, it was 255 lines. So I introduced this. Let's move the two builders to dom.ts — that fits its stated role (DOM construction). Actually, dom.ts's header says "Cell construction (D31–D35)". Renaming the role a bit is fine.
>
> Also, main() at 97 lines > 50 — main was 49 lines before. Hmm. If I extract renderGame/renderWin… those are closures over state. I could restructure but… the main function warning: was it flagged before? main was previously about 49 lines (under 50). Now 97. Splitting closures that capture local state is awkward. Options: make a small "render controller" factory… that might be overengineering. Alternative: extract renderGame's logic into a module-level function that takes a context object? For example:
>
> Actually, a cleaner decomposition: extract the entire game session into a function `createGameSession(...)`? Hmm.
>
> Let me think about what's testable/reasonable. The acceptance criteria don't mention file size. Lint warnings are in the "warn" category — oxlint exits with code 0 even with warnings (the previous baseline had warnings and CI-equivalent checks were passing). But adding two new warnings to main.ts (line count, function line count) plus one to rules.test.ts is sloppy. rules.test.ts is easy to fix (split the describe). For main.ts: move buildSeedStrip and buildWinBanner to dom.ts (about 60 lines), which gets under 300 lines. main() is still 97 → still a warning. Hmm.
>
> To get main() under 50 lines, extract the session logic. Consider restructuring main():
>
> ```ts
> export function main(): void {
>   const app = ...;
>   const strip = buildSeedStrip();
>   const boardDom = buildBoard();
>   const winBanner = buildWinBanner(...);
>   app.append(...);
>   const session = createSession(boardDom, startGameRef...)
>   ...
> }
> ```
>
> Circular: winBanner needs startGame, and startGame needs renderGame which needs winBanner. Can wire it via a mutable callback: `const winBanner = buildWinBanner(() => playAgain())` where `function playAgain() { startGame(randomSeed(), 'push') }` — since it's a closure, order doesn't matter.
>
> Alternative: a `createRenderPipeline` factory in render.ts? The pipeline needs cells, givens, the win banner… getting complicated.
>
> Realistic approach: keep main()'s size as-is and accept the warn? The previous session (slice 2) kept main.ts warnings-free. I'd like to keep it clean. Let me restructure: move DOM construction (seed strip + win banner) to dom.ts, and extract game session state into a factory…
>
> Actually, the simplest reduction: move the pipeline render logic into render.ts as a `GameView` factory? No — render.ts should stay pure-leaning, and the view is coupled to the DOM.
>
> Alternative structure for main.ts: instead of one giant main(), split it into:
>
> ```ts
> export function main(): void {
>   const app = ...;
>   const dom = { strip: buildSeedStrip(), board: buildBoard() };
>   const session = createSession(dom);
>   session.start(boot seed...)
> }
> ```
>
> createSession contains renderGame, renderWin, startGame, wiring. That's a factory function — about 90 lines, still over 50 lines per function. max-lines-per-function 50 is tough for this wiring. The existing codebase: wireSeedStrip etc. are all under 50 lines each. main() used to be 49 lines.
>
> Hmm, can I split main() into small closures each under 50 lines? The problem: renderGame (~25 lines) + renderWin (~8 lines) + startGame (~15 lines) + wiring (~15 lines) + banner callback. If I make renderGame a module-level function that takes a context:
>
> Maybe I can define a `Session` interface… let me try a different structure:
>
> ```ts
> /** Everything one render pass needs (D38, D39). */
> interface GameView {
>   readonly cells: readonly HTMLButtonElement[];
>   readonly banner: WinBanner;
> }
> ```
>
> Module-level functions:
>
> ```ts
> function renderGame(view: GameView, state: SessionState): void
> function renderWin(banner: WinBanner, won: boolean, last: {shown: boolean}): void
> ```
>
> Passing mutable lastRendered/winShown around is ugly.
>
> Alternative: accept the warn? Let me check what other tickets did — did slice 2 leave main.ts warnings clean? Baseline lint output (before my changes): prng.ts warnings ×2, solver.test.ts warning, generate.ts inline comment warning… wait, generate.ts:47 no-inline-comments — was that preexisting? The baseline run only showed the last 3 lines (tail -3/-5). Let me check git stash… no, simpler: the baseline showed "src/core/prng.ts ×2, solver.test.ts" but I truncated it. generate.ts:47 might be preexisting. Let me use git stash to check lint against HEAD, or just count: the current output has warnings in generate.ts (not mine), prng (not mine), solver.test (not mine), rules.test.ts (mine), main.ts ×2 (mine).
>
> Since the categories are "warn", npm run lint probably exits with code 0. Let me check the exit code. If exit code 0, these are advisory. Still, I want to at least resolve the new ones if I can do so cheaply.
>
> Cheap wins:
> 1. rules.test.ts: split the findConflicts describe into two (53→under 50). Easy.
> 2. main.ts line count: move buildSeedStrip + WinBanner/SeedStrip to dom.ts → main.ts about 285 lines. Under 300.
> 3. main() 97 lines: harder. Options: extract renderGame+renderWin+startGame into a closure factory `createGame(...)`? Still one function, about 60 lines.
>
> How about moving renderGame/renderWin to module level taking an explicit context parameter, with the context being a small mutable object created in main? For example:
>
> ```ts
> interface Session {
>   puzzle: Puzzle;
>   store: GameStore;
>   lastRendered: RenderedSnapshot | null;
>   winShown: boolean;
> }
> ```
>
> Module-level `function renderGame(session: Session | null, boardDom: BoardDom, banner: WinBanner): void` — about 20 lines. `function renderWin(...)` about 8 lines. main() becomes: DOM construction, session variable, small closures for startGame and wiring → probably around 55 lines. Still over 50 lines?
>
> Or split main into main + helpers `wireBoardInput(boardDom, getSession)` etc. Some already exist (wireSeedStrip, wireBoardKeys take callbacks).
>
> Let me count main()'s current content: app check (4), strip/board/banner construction + append (10), let declarations + comments (12), renderGame (25), renderWin (8), startGame (15), wireSeedStrip (1), wireBoardKeys (3), focusin (1), boot (1). Total about 80–97 lines.
>
> If renderGame/renderWin become module-level, main shrinks by about 33 lines → about 64 lines. Still over 50 lines. Also move startGame? startGame needs seed strip, URL, session… it's the heart of the wiring.
>
> Honestly, chasing the 50-line function limit on a wiring function that was already 49 lines before this feature is adding features that legitimately belong together is… the rule says max 50. I could extract the "render session" into its own factory with a clear name:
>
> ```ts
> function createRenderSession(boardDom: BoardDom, banner: WinBanner) {
>   let current: { puzzle; store } | null = null;
>   let lastRendered = null;
>   let winShown = false;
>   function render() {...}
>   function start(seed, history, onUrl: ...) {...}
>   return { render, start };
> }
> ```
>
> Still one function of about 50 lines.
>
> Decision: fix the rules.test.ts warning; move the DOM builders to dom.ts to fix the file line count; accept that main()'s function length warning remains, or… hmm, actually let me reconsider: is `max-lines-per-function` warn or error? It says "warning". Category is pedantic→warn. Lint exit code is probably 0. The repo tolerates warnings (prng.ts has intentional ones). I think resolving the file-level warning is worthwhile, and the function-level warning is borderline. But two warnings on main.ts is… let me try extracting a bit more: the focusin listener + boot is small.
>
> Actually, yeah — let me look at how main.ts is structured after moving the builders to dom.ts, and count the lines. If main() is around 60 lines, I could extract `renderGame` as a nested helper but… wait, another idea: move the win banner state diffing into the WinBanner itself? For example, a module-level function:
>
> ```ts
> /** Show or hide the Win surface, only on transition (D37). */
> function setWinShown(banner: WinBanner, shown: boolean): void {
>   banner.root.hidden = !shown;
>   banner.liveRegion.textContent = shown ? 'You win!' : '';
> }
> ```
>
> Then in main: `if (isWin(board) !== winShown) { winShown = isWin(board); setWinShown(winBanner, winShown); }` — 3 lines instead of 8, plus removing the renderWin function.
>
> And extract the diff/apply part of renderGame? Keep renderGame as a closure in main, but slim it down.
>
> Anyway, let me do the refactor and measure. Plan:
> 1. Move SeedStrip interface + buildSeedStrip, WinBanner + buildWinBanner to dom.ts (update header comment).
> 2. rules.test.ts: split the describe.
> 3. Measure main.ts; if main() is still over 50 lines, consider further extraction (e.g., a module-level `renderWin` taking explicit arguments, a module-level `renderCells` that takes cells + session…).
>
> Let me first check the lint exit code, then do the moves.

All 58 tests passed, and typecheck is clean too. However, my changes introduced 3 new lint warnings (the length of `rules.test.ts`, the file length and `main()` length in `main.ts`). Let me check the lint exit status and existing warnings:

🔧 `shell` `{"command":"npm run lint >/dev/null 2>&1; echo \"lint exit: $?\"; git stash -q && npm run lint 2>&1 | grep -c warning; …`

---

## 🤖 Assistant

**Thinking**

> Baseline: 5 warnings, exit code 0. Currently: 8 warnings (5 baseline + 3 new ones: inline comment in generate.ts? No wait, that's... let me recount the current ones: inline comment in generate.ts, 53 lines in rules.test.ts, 350 lines in main.ts, 97 lines in main(), prng ×2, solver.test = 7... plus the previous render.test too? Those have been fixed. Currently 7 vs baseline 5 → 2 new ones? The inline comment on line 47 of generate.ts — was that in the baseline? Baseline count is 5: prng×2 + solver.test×1 = 3... but the count says 5. So generate.ts + one more is included in the baseline. New ones from me: rules.test.ts (1) + main.ts (2) = 3? Then the total should be 8. Hmm, grep -c warning counts lines containing "warning" — maybe summary lines are included too. Not important.
>
> Lint's exit code is 0 either way. Still, clean up the ones I newly introduced. Move the builder to dom.ts, split rules.test, and re-measure main().

Lint exits 0 (warnings are advisory), but I'll clean up the new ones I introduced. Move the DOM builders to `dom.ts` and split the test block:

🔧 `read` `{"path":"/Users/erland/Projects/sudoku-qwen4/src/ui/main.ts","limit":60,"offset":30}`

---

## 🤖 Assistant

**Thinking**

> Move the SeedStrip interface and buildSeedStrip, as well as the WinBanner interface and buildWinBanner, into dom.ts. dom.ts is currently minimal ("Cell construction"). Extend its scope: "Construction of persistent DOM (D31): cells, seed strip, victory surface."

🔧 `write` `{"content":"// Startup DOM construction (D31): everything built once at startup, before\n// any rendering — the 81 Cell…`

---

## 🤖 Assistant

Now update `main.ts` to import the builders and drop the local copies:

🔧 `edit` `{"newString":"import { findConflicts, isWin } from '../core/rules';\nimport {\n buildBoard,\n buildSeedStrip,\n buildWi…`

🔧 `edit` `{"newString":"type HistoryMode = 'push' | 'replace' | 'keep';\n\n/** Arrow keys as (row delta, col delta) — the Selecti…`

---

## 🤖 Assistant

🔧 `edit` `{"newString":"/**\n * The Selection (D10, D33): DOM focus *is* the Selection, so it is derived","oldString":"/** The Wi…`

---

## 🤖 Assistant

**Thinking**

> Also, the signature of `wireSeedStrip` uses the SeedStrip type, but since it's imported as a type, there's no problem. Let me verify that the `SeedStrip` type is still being referenced within main.ts (wireSeedStrip(strip: SeedStrip...)). Do I need to import the type SeedStrip? It's being used in the signature. Let me check.

🔧 `shell` `{"command":"grep -n 'SeedStrip\\|WinBanner' src/ui/main.ts | head"}`

---

## 🤖 Assistant

🔧 `edit` `{"newString":"import {\n buildBoard,\n buildSeedStrip,\n buildWinBanner,\n type BoardDom,\n type SeedStrip,\n} from './…`

---

## 🤖 Assistant

Now split the over-long `findConflicts` describe in `rules.test.ts`:

🔧 `edit` `{"newString":"describe('findConflicts: peer units', () => {\n it('flags both cells when two peers in a row share a digi…`

🔧 `edit` `{"newString":"});\n\ndescribe('findConflicts: silence and clearing', () => {\n it('stays silent when peers hold differe…`

---

## 🤖 Assistant

🔧 `shell` `{"command":"npm run typecheck 2>&1 | tail -2 && npm run lint 2>&1 | grep -E 'rules|main|render|dom' ; npm test 2>&1 | g…`

---

## 🤖 Assistant

**Thinking**

> Remaining warning: main() is 97 lines. Everything else is clean. Can I get main() under 50 lines without hurting clarity?
>
> Current contents of main(): DOM construction + append, state lets, renderGame closure, renderWin closure, startGame closure, wiring, boot.
>
> Options: extract the session into a factory. Let me check the current main.ts to decide.

Only one warning left: `main()` at 97 lines. Let me look at the current shape and see if a clean extraction exists:

🔧 `read` `{"path":"/Users/erland/Projects/sudoku-qwen4/src/ui/main.ts","offset":140}`

---

## 🤖 Assistant

**Thinking**

> main() is 97 lines including comments. Options for getting it under 50 lines: extract the game session into a factory function `createGameSession(deps)` and return `{ start, applyDigitTo }`. The session holds game/store/lastRendered/winShown, renderGame, and renderWin. Then main becomes: build the DOM, create the session, wire up seed strip / keys / focus / boot → about 40 lines.
>
> Factory:
>
> ```ts
> /** Everything one playing session needs from outside: the built board and
>  * the Win surface, plus where a new game's Seed lands in the URL. */
> interface SessionDeps {
>   readonly boardDom: BoardDom;
>   readonly winBanner: WinBanner;
>   readonly seedValue: HTMLElement;
> }
>
> function createGameSession(deps: SessionDeps) {
>   let game = null; let unsubscribeStore = null; let lastRendered = null; let winShown = false;
>   function renderGame() {...}
>   function renderWin(won) {...}
>   function start(seed, history) {...}
>   function play(index, digit) { game?.store.applyMove({index, digit}); }
>   return { start, play };
> }
> ```
>
> Hmm, but startGame also handles the URL (push/replace). Keep URL handling inside start (main.ts already imports the url functions). And the "Play again" callback needs start — main creates the session after winBanner, but winBanner needs the start callback… circular again. Solution: build winBanner with a callback that references a `let startGame` declared later? Or a wrapper function:
>
> ```ts
> const winBanner = buildWinBanner(() => session.start(randomSeed(), 'push'));
> const session = createGameSession(...);
> ```
>
> TDZ issue: the callback runs on click, i.e., after session is assigned. But `session` is a const declared later — the closure references it; at click time it's already initialized. What about TS/ESLint's no-use-before-define? Does oxlint's correctness include no-use-before-define? Maybe. To be safe, declare `let session: GameSession | null = null` beforehand? Hmm.
>
> Alternative: pass the banner later? buildWinBanner(onPlayAgain) — onPlayAgain is stored on the button's listener; could also pass a stable indirection:
>
> ```ts
> function main() {
>   ...
>   let session: GameSession | undefined;
>   const winBanner = buildWinBanner(() => session?.start(randomSeed(), 'push'));
>   ...
>   session = createGameSession({ boardDom, winBanner, seedValue: strip.seedValue });
> }
> ```
>
> This is awkward. Cleaner alternative: move the "Play again" wiring out of buildWinBanner: buildWinBanner() takes no arguments, and main wires up `winBanner.playAgainButton.addEventListener(...)`. But the WinBanner interface would need to expose the button. Then no circular dependency: create the session first, then wire up the banner.
>
> Let's restructure:
>
> dom.ts:
> ```ts
> export interface WinBanner {
>   readonly root: HTMLElement;
>   readonly liveRegion: HTMLElement;
>   readonly playAgainButton: HTMLButtonElement;
> }
> export function buildWinBanner(): WinBanner { ... }
> ```
>
> main.ts:
> ```ts
> export function main(): void {
>   const app = ...;
>   const strip = buildSeedStrip();
>   const boardDom = buildBoard();
>   const winBanner = buildWinBanner();
>   app.append(strip.root, winBanner.liveRegion, winBanner.root, boardDom.root);
>
>   const session = createGameSession(boardDom, winBanner, strip.seedValue);
>   // D30: the banner's single action — a fresh random-seeded game...
>   winBanner.playAgainButton.addEventListener('click', () => {
>     session.start(randomSeed(), 'push');
>   });
>
>   wireSeedStrip(strip, session.start);
>   wireBoardKeys(boardDom, session.play);
>   boardDom.root.addEventListener('focusin', session.render);
>   boot(session.start);
> }
> ```
>
> Wait, does render need to be exposed for focusin? render is an internal function; the session could expose `render`. OK.
>
> createGameSession is about 55 lines including comments… still over 50? The factory contains renderGame (about 19 lines), renderWin (about 8 lines), start (about 14 lines), play (about 3 lines), state lets (about 8 lines). Code is about 50 lines + comments. max-lines-per-function probably counts all lines including comments. Hmm.
>
> Split further: extract renderWin into a module-level function that takes (banner, won) and handles the toggle, with winShown state kept in… the caller needs winShown for diffing. Could hold winShown inside the closure while making the DOM writes a module-level helper:
>
> ```ts
> /** Paint the Win surface state (D37). */
> function paintWinBanner(banner: WinBanner, shown: boolean): void {
>   banner.root.hidden = !shown;
>   banner.liveRegion.textContent = shown ? 'You win!' : '';
> }
> ```
>
> Then renderWin is 4 lines. And extract the cell pipeline too? renderGame:
>
> ```ts
> function renderGame(): void {
>   if (game === null) return;
>   const board = game.store.getState();
>   const conflicts = findConflicts(board);
>   const selection = focusedCellIndex(boardDom.cells);
>   applyUpdates(boardDom.cells, computeUpdates(lastRendered, board, selection, conflicts, game.puzzle.givens));
>   lastRendered = { givens: game.puzzle.givens, board, selection, conflicts };
>   const won = isWin(board);
>   if (won !== winShown) { winShown = won; paintWinBanner(winBanner, won); }
> }
> ```
>
> About 12 lines. Session total: state (4 lets + comments), renderGame ~14 lines, start ~14 lines, play 3 lines, return 4 lines ≈ code 40 lines + a few comment lines. Might just fit under 50. Comments push it over… I'll move detailed comments outside the factory.
>
> Also the HistoryMode type is used in the session.start signature — fine at module level.
>
> Session return type: `{ start(seed, history), play(index, digit), render() }`.
>
> Hmm, is this refactor worth it just for a lint warning? The warning is advisory (exit 0). But keeping the codebase warning-free except for known exceptions is good hygiene, and previous sessions did so (the baseline had warnings only in prng/solver.test/generate — pre-existing, intentional or tolerated). The main() function was already 49 lines before (just barely under 50). Adding a feature would inevitably push it over; splitting into a session factory is a genuinely better structure (a "game session" is a deep module: hides game/store/snapshot/banner state behind start/play/render). Let's do it.
>
> Actually wait — wireBoardKeys currently takes `play: (index, digit) => void`; session.play matches. wireSeedStrip takes startGame: (seed, history) => void; session.start matches. boot takes startGame; session.start matches.
>
> Let's implement. First update dom.ts's buildWinBanner (expose the button, no callback arg). Then rewrite main.ts accordingly.

`main()` mixes DOM construction, session state, rendering, and wiring. By extracting the game session into a factory (`createGameSession`) — hiding the store/snapshot/banner state behind `start`/`play`/`render` — we keep `main` as pure wiring:

🔧 `edit` `{"newString":"/** The Win surface: a visual banner plus its live-region announcer (D37). */\nexport interface WinBanner…`

---

## 🤖 Assistant

Now rewrite `main.ts` with the session factory:

🔧 `read` `{"path":"/Users/erland/Projects/sudoku-qwen4/src/ui/main.ts","limit":145}`

---

## 🤖 Assistant

🔧 `edit` `{"newString":"import { findConflicts, isWin } from '../core/rules';\nimport {\n buildBoard,\n buildSeedStrip,\n buildWi…`

🔧 `edit` `{"newString":"/**\n * A playing session: the current game plus everything a render pass needs to\n * know about it. It …` _(error)_

---

## 🤖 Assistant

**Thinking**

> My oldString had a typo (` conflicts,` with incorrect indentation) — that's why it didn't match. The actual file has `      conflicts,`. Let me redo the edit with the correct text. I'll read the exact current main() block and rewrite it. An easier approach: use write to rewrite the entire main.ts? The file is about 276 lines; I have the complete contents from previous reads (lines 1-145 from the last read, and lines 140-276 from the previous read, but that's before the builder removal... the file has changed since then). The safer approach: re-read the current file and rewrite the whole thing.

🔧 `read` `{"path":"/Users/erland/Projects/sudoku-qwen4/src/ui/main.ts","offset":144}`

---

## 🤖 Assistant

🔧 `edit` `{"newString":"/**\n * A playing session: the current game plus everything a render pass needs to\n * know about it. It …`

---

## 🤖 Assistant

🔧 `shell` `{"command":"npm run typecheck 2>&1 | tail -2 && npm run lint 2>&1 | tail -8 && npm test 2>&1 | grep -E 'Tests|Test File…`

---

## 🤖 Assistant

**Thinking**

> Hmm — createGameSession is 76 lines (over 50), and main.ts is 303 lines (over 300). The factory just moved the problem; it didn't solve it. max-lines-per-function is 50, so having a factory with lots of comments makes it hard. Options:
>
> 1. Extract renderWin's DOM writing into a module-level helper `paintWinBanner(banner, won)` (saves about 6 lines), and reduce comments inside the factory.
> 2. Extract the render-pass cell pipeline into a module-level function:
>
> ```ts
> /** One cell-pipeline pass: derive, diff, apply (D38). */
> function renderCells(boardDom, snapshot, board, givens): RenderedSnapshot {
>   const conflicts = findConflicts(board);
>   const selection = focusedCellIndex(boardDom.cells);
>   const updates = computeUpdates(snapshot, board, selection, conflicts, givens);
>   applyUpdates(boardDom.cells, updates);
>   return { givens, board, selection, conflicts };
> }
> ```
>
> Then the factory's render() becomes:
>
> ```ts
> function render(): void {
>   if (game === null) return;
>   const board = game.store.getState();
>   lastRendered = renderCells(boardDom, lastRendered, board, game.puzzle.givens);
>   const won = isWin(board);
>   if (won !== winShown) {
>     winShown = won;
>     paintWinBanner(winBanner, won);
>   }
> }
> ```
>
> Factory body: 4 lets + comments (about 10 lines), render (about 10 lines), play (3 lines), start (about 14 lines), return (about 5 lines) → code is about 42 lines + a few doc comments. Might come in around 55–60 lines. Still over 50? Comments are heavy. Let me trim comments and move some outside.
>
> Also main.ts's 303 lines → cutting about 10 lines with helpers would bring it under 300. Let me count: adding renderCells (about 12 lines including docs) + paintWinBanner (about 6 lines) while removing from the factory (render shrinks by about 10 lines, paint by about 5 lines). Net +3? That would make it worse. Hmm.
>
> Better approach: trim comments. A lot of the length is comments. The 300-line file limit: I'm at 303 lines, just 3 over. Reduce by 4+ lines of comments somewhere. And the 50-line function: createGameSession is 76 lines — need to cut 26 lines. That's quite a lot. Move renderCells + paintWinBanner out (removing about 20 lines from the factory including internal comments), and move start's comments outside.
>
> Estimate for the factory after moving things out:
> - doc comment 7 lines (keep, could trim to 5)
> - signature 5 lines
> - lets + comments: 4 lets, comments about 8 lines → could compress comments to 4 lines
> - render: 8 lines of code + 2 lines of comments
> - return object: play 3 lines, start 15 lines + 2 lines of comments
> - total ≈ 5 + 5 + 8 + 10 + 22 ≈ 50. Just barely.
>
> Alternative: accept these two warnings? These are advisory. The repo tolerates 5 baseline warnings. But I've been going back and forth many times; decision: do one more tightening pass (extract renderCells and paintWinBanner to module level, trim comments). If it's still slightly over, accept the warnings and move on — lint exits 0, and chasing line-count limits has diminishing returns. Actually… hmm, wait. Is this refactoring even a good thing in the first place? The codebase-design skill emphasizes deep modules; createGameSession with start/play/render is exactly that. The lint limits are arbitrary. But two new warnings + main.ts's file size… okay, let's do the tightening pass.
>
> No, actually, let me reconsider the whole structure. What if I don't create a factory and instead keep everything at module level inside main, but move renderGame/renderWin/startGame out as module functions that take an explicit state object? Like:
>
> ```ts
> interface SessionState {
>   game: { puzzle; store } | null;
>   lastRendered: RenderedSnapshot | null;
>   winShown: boolean;
> }
> ```
>
> Module functions: renderGame(state, boardDom, winBanner), startGame(state, deps...). Pass a mutable state object around — not as elegant as a closure.
>
> Sticking with the factory + extraction approach. Let's do it.

`createGameSession` has just inherited the size problem. Let's extract the two DOM-writing helpers to the module level and reduce the redundancy:

🔧 `edit` `{"newString":"/**\n * A playing session: the current game plus everything a render pass needs to\n * know about it. It …`

---

## 🤖 Assistant

**Thinking**

> Wait — I ended up using `this.render` inside the returned object literal. Inside `start` of the object literal, `this` refers to that object, but if you pass `this.render` to `store.subscribe` or call it as `this.render()` — when called as a method it works, but if you pass `this.render` as a callback, `this` gets lost when it's called later from the store! `store.subscribe(this.render)` — render doesn't use `this` (it uses the closure's `game`), so there's no problem at runtime, but it's fragile and confusing. Let's restructure: either define a local `const session: GameSession = {...}` and reference it, or keep a local function. The simplest is: keep a local function and return them.
>
> Also, `render()` calls `game.store.getState()` twice — a trivial issue. Let's clean it up:

Wait — `this.render` inside the object literal is fragile (it loses its binding when passed as a callback). Let's restructure using local functions:

🔧 `edit` `{"newString":"function createGameSession(\n boardDom: BoardDom,\n winBanner: WinBanner,\n seedValue: HTMLElement,\n): G…`

---

## 🤖 Assistant

🔧 `shell` `{"command":"npm run typecheck 2>&1 | tail -2 && npm run lint 2>&1 | grep -E 'main|render|dom|rules'; npm test 2>&1 | gr…`

---

## 🤖 Assistant

**Thinking**

> createGameSession is 53 lines (3 lines over), the file is 310 lines (10 lines over). Close. Reduce comments a bit more. Options:
> - GameSession's doc comment is 7 lines → shorten to 4 lines.
> - renderCells's doc is 5 lines → shorten.
> - paintWinBanner's doc is 5 lines → shorten to 3 lines.
> - The comment block inside the factory is 6 lines → shorten to 3 lines.
>
> This saves about 10 lines → file becomes about 300 lines (just barely). Function becomes about 45 lines. Let's tighten it up.

Close — trim comment verbosity to get under both limits:

🔧 `edit` `{"newString":"/**\n * A playing session: the current game behind three verbs — start (a new\n * game), play (a digit), …`

---

## 🤖 Assistant

🔧 `shell` `{"command":"npm run lint 2>&1 | grep -E 'main|error'; wc -l src/ui/main.ts"}`

---

## 🤖 Assistant

**Thinking**

> Function length warnings have been resolved. The file is still 306 lines (6 lines over). Need to cut 6 more lines. The header comment is 17 lines — can I shave off a few lines? Or maybe the wiring-related comments inside main(). Let me try trimming the header a bit.

Function warnings gone; file is 6 lines over. Trim the header comment:

🔧 `edit` `{"newString":"// Browser entry point (D41): wires seed → Puzzle → playable board (slices\n// 1–3). ui/ → core/ is the o…`

---

## 🤖 Assistant

🔧 `shell` `{"command":"npm run lint 2>&1 | grep -E 'main|render|dom|rules|error'; echo \"---\"; npm run typecheck 2>&1 | tail -1; …`

---

## 🤖 Assistant

**Thinking**

> Still 305 lines (max-lines probably counts in a different way, so only 2 lines got reduced? Only saved 1 line... whatever). Need to cut 5 more lines. Options: shorten comments inside main() or in boot/randomSeed. Let me look for places to trim. The "Selection changes call render directly" comment is 4 lines. The play-again comment is 3 lines. Could compress these. Or shorten the renderCells documentation. Let's cut about 6 lines total.

🔧 `edit` `{"newString":" const session = createGameSession(boardDom, winBanner, strip.seedValue);\n\n // D30: the banner's single…`

---

## 🤖 Assistant

🔧 `shell` `{"command":"npm run lint 2>&1 | tail -6"}`

---

## 🤖 Assistant

**Thinking**

> Still 304 lines — only one line was reduced (I cut 2 lines from the comments, but... hmm, it went from 305→304, so that means I deleted... I deleted 2 lines but it only decreased by 1? Oh well). I need to cut 4 more lines. Let me check if there are any remaining spots. The boot/randomSeed docs, or maybe the wireSeedStrip docs? Those existed from before. Maybe I could compress the renderCells/paintWinBanner docs by 4 lines. Let me check the current line count and cut a bit more.

🔧 `edit` `{"newString":"/**\n * One cell-pipeline pass (D38): derive Conflicts and Selection, run the pure\n * diff against the l…`

---

## 🤖 Assistant

🔧 `shell` `{"command":"npm run lint 2>&1 | grep -cE 'warning'; npm run lint 2>&1 | grep 'main.ts'; wc -l < src/ui/main.ts"}`

---

## 🤖 Assistant

**Thinking**

> Total warnings are now 5 = baseline count... wait, the baseline was 5 warnings including generate.ts? The previous baseline `git stash` count was 5. Current list: generate.ts, prng×2, solver.test, main.ts = 5. So compared to the baseline (generate.ts, prng×2, solver.test, + one more?), main.ts is still exceeding by 3 lines. I need to cut 3 more lines. Let me trim the documentation for paintWinBanner and the comments inside the factory.

🔧 `edit` `{"newString":"/**\n * Show or hide the Win surface (D37). The announcement fires when the text\n * lands in the live re…`

🔧 `edit` `{"newString":" // The current game (D8); a new game replaces it — lifecycle lives outside\n // the store (D4). The snap…`

---

## 🤖 Assistant

🔧 `shell` `{"command":"wc -l < src/ui/main.ts; npm run lint 2>&1 | grep 'main.ts'; echo done"}`

---

## 🤖 Assistant

**Thinking**

> thin302, need to cut 2 more lines. Either trim the "Play (slice 2...)" paragraph in the header, or trim the boot documentation. Cut the GameSession documentation from 5 lines to 3 lines? Let me try cutting the header by 2 lines:
>
> "// Play (slice 2, #10): every digit goes through applyMove, the single mutation path (D5–D8). Roving-tabindex DOM focus *is* the Selection (D33, D10) — derived from the focused Cell, never stored in Game State."
>
> Compress this into 3 lines instead of 4 lines? Currently:
> ```
> // Play (slice 2, #10): every digit goes through applyMove, the single
> // mutation path (D5–D8). Roving-tabindex DOM focus *is* the Selection
> // (D33, D10) — derived from the focused Cell, never stored in Game State.
> ```
> 3 lines. Compress into 2 lines:
> ```
> // Play (slice 2, #10): every digit goes through applyMove, the single mutation
> // path (D5–D8). DOM focus *is* the Selection (D33, D10) — never stored state.
> ```
> Saves 1 line. And trim the end-game paragraph from 6 lines to 5 lines:
> ```
> // End game (slice 3, #11): Conflicts and Win are derived per render (D11,
> // D12); the pipeline is the pure computeUpdates diff + thin applyUpdates
> // glue (D38), fed by the one store subscription — Selection changes call
> // render directly (D39). The Win banner announces via a persistent
> // role="status" live region; the board never locks (D37).
> ```
> Compress the last 2 lines into 1 line: "... live region; the board never locks (D37)." → shorten the wording to make it fit. Alright, let's go with this.

🔧 `edit` `{"newString":"// Play (slice 2, #10): every digit goes through applyMove, the single\n// mutation path (D5–D8). DOM foc…`

---

## 🤖 Assistant

**Thinking**

> Hmm, that didn't reduce the line count (same number of lines). Need to actually delete 2 lines. Let me compress:

🔧 `edit` `{"newString":"// Play (slice 2, #10): every digit goes through applyMove, the single\n// mutation path (D5–D8). DOM foc…`

---

## 🤖 Assistant

**Thinking**

> That's still the same line count (10 lines each). Damn. I need to actually delete 2 lines. Let me directly delete the blank separator line and merge it:
>
> Current header (lines 1-17):
> ```
> 1: // Browser entry point (D41): wires seed → Puzzle → playable board (slices
> 2: // 1–3). ui/ → core/ is the only public direction (D43, ADR-0001); DOM access
> 3: // lives only in ui/.
> 4: //
> 5: // Seed surfaces (D24): the URL is the shareable pointer (D29, in ./url) and
> 6: // the seed strip shows the current Seed as text with a typed-seed input.
> 7: //
> 8: // Play (slice 2, #10): ...
> 9: // mutation path (D5–D8). DOM focus *is* the Selection (D33, D10) — never
> 10:// stored in Game State.
> 11://
> 12:// End game (slice 3, #11): ...
> ...16:// the board never locks (D37).
> ```
>
> Delete line 10 by merging it into line 9, and merge the last 2 lines. For now, let me just rewrite the entire header in 15 lines.

🔧 `edit` `{"newString":"// Browser entry point (D41): wires seed → Puzzle → playable board (slices\n// 1–3). ui/ → core/ is the o…`

---

## 🧑 User

Stop at the next possible checkpoint. I want a handoff and a prompt to resume in a fresh context. Please

---

## 🤖 Assistant

**Thinking**

> The user is asking me to stop at the next feasible checkpoint and to provide a handoff along with a prompt for resuming in a new context. According to AGENTS.md, there's a checkpointing document: docs/agents/checkpointing.md. To follow the project's conventions, let me read that first.

🔧 `read` `{"path":"/Users/erland/Projects/sudoku-qwen4/docs/agents/checkpointing.md"}`

🔧 `shell` `{"command":"git status --short && npm run lint 2>&1 | grep -E 'main.ts|error'; npm test 2>&1 | grep -E 'Tests '"}`

---

## 🤖 Assistant

**Thinking**

> The user is asking for a checkpoint. Protocol: complete the in-progress cycle, commit, post a handoff comment, and stop.
>
> Current state:
> - Committed: a0f473f (rules implementation + tests).
> - Uncommitted: everything for slice 3's UI — render.ts (computeUpdates/applyUpdates), render.test.ts (new), main.ts (session factory, win banner wiring), dom.ts (builder moved), styles.css (conflict/banner/sr-only), rules.test.ts (describe split).
> - There's an untracked `list.txt` — not mine. Don't touch it (user's file). Check its contents? It's untracked, and per the checkpoint rules the working tree should be clean at stop time — but list.txt isn't mine. I'll leave it untracked and just mention it. Actually "the working tree should be clean" — but I shouldn't commit the user's file. Commit only my own files and note that list.txt remains untracked.
>
> Before committing: verify everything — typecheck, lint (1 remaining warning: main.ts is 302 lines, over 300 — advisory only. My last edit was supposed to reduce by 1 line but it's still 302? wc said 302 after the edit. I was aiming for 300. This is the only remaining warning, exit code is 0. Should I fix it now (finish the in-progress cycle) or record it in the handoff? The last edit was supposed to delete 1 line (merging "live region; the board never locks" — hmm, the count is still 302). Let me check quickly: if it's a trivial 2-line trim, do it. Otherwise leave it and note in handoff.
>
> Then: run the full suite, typecheck, lint, build. Commit. Post a handoff comment on #11. Provide the user with a resume prompt.
>
> The implement skill also asks for a code-review skill after commit — but the user explicitly said stop at the checkpoint. The user's instructions take precedence: stop, handoff, resume prompt. In the handoff, note that code review is the remaining step.
>
> Let me quickly trim 2 lines to resolve the warning, then verify and commit.

Checkpoint protocol: complete the in-progress cycle, commit at a clean boundary, post a handoff, then stop. The only incomplete item is the last lint warning (`main.ts` is 302 lines, exceeding the 300-line limit). I'll finish this trim, verify, and then commit.

🔧 `shell` `{"command":"wc -l < src/ui/main.ts; sed -n '295,302p' src/ui/main.ts"}`

---

## 🤖 Assistant

🔧 `edit` `{"newString":"// Play (slice 2, #10): every digit goes through applyMove, the single\n// mutation path (D5–D8). DOM foc…`

---

## 🤖 Assistant

**Thinking**

> Wait, that just deleted the trailing newline of that block—not what I intended, and it might have merged lines together. Let me check what happened and take a look at the line count.

🔧 `shell` `{"command":"wc -l < src/ui/main.ts; sed -n '1,20p' src/ui/main.ts"}`

---

## 🤖 Assistant

**Thinking**

> Crap — the blank line between the header and the imports got deleted. I'll restore that blank line and instead trim one line from somewhere else. I need to cut 2 lines (302 → 300). Restore the blank line, and condense the doc comment for GameSession (5 lines → 3 lines).

I accidentally removed the blank line before imports. Restore it and trim elsewhere:

🔧 `edit` `{"newString":"// board never locks (D37).\n\nimport { cellIndex, colOf, GRID_SIZE, rowOf } from '../core/board';","oldS…`

🔧 `edit` `{"newString":"/**\n * A playing session: the current game behind three verbs — start (a new\n * game), play (a digit), …`

---

## 🤖 Assistant

🔧 `shell` `{"command":"wc -l < src/ui/main.ts && npm run typecheck 2>&1 | tail -1 && npm run lint 2>&1 | tail -6 && npm test 2>&1 …`

---

## 🤖 Assistant

**Thinking**

> 301 — one line over. Hmm, my GameSession doc reduction should have saved 1 line, but... the previous count was 302, then with the newline removal it became 301, and then with the blank line restoration it went back to 302? No wait, currently it's 301. The GameSession reduction was supposed to save 1 line, and the blank line restoration was supposed to add 1 line... net zero? Whatever — need to cut one more line. Quick and easy: merge the "render, play" return or something. Let me trim one comment line from the renderCells doc (4 lines → 3 lines).

One line to go:

🔧 `edit` `{"newString":"/**\n * One cell-pipeline pass (D38): derive Conflicts and Selection, run the pure\n * diff against the l…`

---

## 🤖 Assistant

🔧 `shell` `{"command":"npm run typecheck 2>&1 | tail -1; npm run lint 2>&1 | grep -E 'main|error'; npm test 2>&1 | grep -E 'Tests …`

---

## 🤖 Assistant

**Thinking**

> All clean: typecheck passes, zero warnings in main.ts (lint now only shows the 4 existing baseline warnings), 58 tests passing, build succeeds.
>
> Wait — did I remove the "Board and Givens travel as two arguments" note from renderCells? That comment had value, but oh well, it's covered in the header.
>
> Next is commit. Files: src/core/rules.test.ts, src/ui/dom.ts, src/ui/main.ts, src/ui/render.ts, src/ui/render.test.ts, src/ui/styles.css. Don't touch list.txt (untracked, user's file).
>
> Should this be one commit, or multiple? Commit discipline: "commit at every green boundary." The cycle-2 work (render pipeline) and the wiring were interdependent (main.ts couldn't compile without the render.ts changes). A single commit for the UI slice is reasonable: "Slice 3: conflict diffing, Win banner, and the computeUpdates/applyUpdates pipeline (#11)."
>
> After that, following checkpointing.md, post a handoff comment on #11: commits reflected, number of tests, verification status, remaining scope, things intentionally out of scope.
>
> Remaining scope: code-review skill pass (the implement skill requires this after commit), then closing the ticket. Also, should I do a quick manual smoke test? Can't easily run a browser. Build is verified.
>
> One more sanity check before committing: review the final main.ts once to make sure nothing's broken (e.g., the removed comment, the session factory). Then commit.

Everything green: 58 tests, clean typecheck, no new lint warnings, build succeeds. Committing the checkpoint:

🔧 `shell` `{"command":"git add src/core/rules.test.ts src/ui/dom.ts src/ui/main.ts src/ui/render.ts src/ui/render.test.ts src/ui/s…`

---

## 🤖 Assistant

**Thinking**

> Clean tree (list.txt is the user's untracked file, so leaving it as-is). Next, following docs/agents/checkpointing.md, post a handoff comment to #11. Contents to include:
> - Reflected commits (hash + 1-line description), test count, verification status
> - Exact remaining scope with D-IDs
> - Things intentionally left out of scope
>
> Remaining scope: pass through the code review skill (implement skill requirement), fix any issues found, close the ticket if needed.

Working tree clean (the untracked `list.txt` is yours — untouched). Now the handoff comment on #11 per `docs/agents/checkpointing.md`:

🔧 `shell` `{"command":"gh issue comment 11 --repo prudentmildew/sudoku-qwen4 --body \"## Handoff — mid-ticket checkpoint\n\n**Comm…`

---

## 🤖 Assistant

Checkpoint reached. Handoff posted: [#11 comment](https://github.com/prudentmildew/sudoku-qwen4/issues/11#issuecomment-7572422984)

## State at pause

- **Committed** (clean tree): `a0f473f` core predicates + tests; `d74dc15` full slice-3 UI (pipeline, conflicts, Win banner, session factory)
- **Green**: 58 tests, typecheck, lint (no new warnings), build
- **Remaining**: code-review pass, then close #11
- Your untracked `list.txt` was left alone

## Resume prompt for a fresh session

```
@implement — finish issue #11 (Slice 3: Conflict + Win) on prudentmildew/sudoku-qwen4.

The ticket has a handoff comment with the full state. Both implementation
commits are landed and green (58 tests, typecheck, lint, build). Do NOT
redo or "improve" committed work.

Remaining scope:
1. Run the code-review skill over the diff for #11 (both commits:
   a0f473f and d74dc15) against the ticket's acceptance criteria and
   spec decisions D11, D12, D30, D32, D36–D39; commit any fixes on top.
2. If clean, close #11.

Read the handoff comment first; it lists gotchas (the computeUpdates
5th-arg deviation from D38's sketch, and the lastRendered reset in
createGameSession.start).
```
