---
title: "Wayfinder issue #1"
session: ses_da3dfdb13ffejusymg28ejIdzB
date: 2026-12-09
model: "local/qwen4"
agent: "build"
---

# Wayfinder issue #1

## 🧑 User

@wayfinder #1

---

## 🤖 Assistant

**Thinking**

> The user called @wayfinder on "#1". This means they're working on the map — issue #1 is presumably the wayfinder's map. However, according to AGENTS.md, issues are placed in GitHub Issues for prudentmildew/sudoku via the gh CLI. The docs are in docs/agents/issue-tracker.md, triage-labels.md, and domain.md.
>
> First, I'll read the issue tracker documentation and fetch issue #1 from GitHub.

🔧 `read` `{"path":"/Users/erland/Projects/test-001/docs/agents/issue-tracker.md"}`

🔧 `shell` `{"command":"gh issue view 1 --repo prudentmildew/sudoku --json number,title,labels,body,state,assignees"}`

---

## 🤖 Assistant

**Thinking**

> The user invoked work on Map #1. What I need to do is: load the map (done), find a frontier ticket, pick the first one, and secure it. Let me run a frontier query to get the list of sub-issues.

Map loaded. Now let me find the frontier — open sub-issues with no assignee and no open blockers.

🔧 `shell` `{"command":"gh api --paginate repos/prudentmildew/sudoku/issues/1/sub_issues --jq '.[] | select(.state == \"open\" and …`

---

## 🤖 Assistant

**Thinking**

> Three frontier tickets. The first one wins: #4 "Grill the rendering strategy: re-render vs. targeted DOM updates." Claim it (assign to me), then resolve it as a grilling ticket: invoke the grilling and domain-modeling skills.
>
> Claim it first, before any work.

The first frontier ticket is **#4 — Grill the rendering strategy: re-render vs. targeted DOM updates**. Claiming it now.

🔧 `shell` `{"command":"gh issue edit 4 --repo prudentmildew/sudoku --add-assignee @me"}`

🔧 `shell` `{"command":"gh issue view 4 --repo prudentmildew/sudoku --json number,title,body,labels,comments"}`

---

## 🤖 Assistant

**Thinking**

> Secured. This is a "grilling (barrage of questions)" ticket (HITL). Need to invoke the "grilling" and "domain-modeling" skills.

I've secured the ticket. This is a grilling ticket (HITL) — loading the necessary skills.

🔧 `skill` `{"id":"grilling"}`

🔧 `skill` `{"id":"domain-modeling"}`

---

## 🤖 Assistant

**Thinking**

> Check whether there are any terms related to the rendering decision in GLOSSARY.md, and also confirm the context of the state model decision (ticket #3 has already been read within the map body). If a GLOSSARY.md exists, read it.

🔧 `shell` `{"command":"ls /Users/erland/Projects/test-001/GLOSSARY.md /Users/erland/Projects/test-001/docs 2>/dev/null; cat /Users…`

---

## 🤖 Assistant

**Thinking**

> Alright. Next, I should start pressing in detail about ticket #4. The question is about DOM synchronization strategy: full re-render vs. pinpoint updates, how selection / conflict highlighting / win state are expressed in the DOM, and how much should be written in idiomatic vanilla JS vs. helpers.
>
> Confirmed decisions that form the foundation of the tree:
> - Board = flat immutable Uint8Array(81) + given mask, plain number
> - Store: { getState, applyMove, subscribe } with closure, no DOM knowledge
> - Selection is separated as UI state (index or null)
> - Conflicts and win are computed in the view, not stored
> - Illegal moves are silent no-ops
>
> Grilling: present a round of questions with frontier. Round 1 should be broad, but focused on the frontier of this ticket. Questions whose answers don't depend on undecided questions.
>
> Frontier candidates:
> 1. Reconciliation strategy: full re-render (recreate 81 cells, or rebuild innerHTML/text) vs. build 81 cells once and only update the changed ones. Recommendation: build once, update per-cell (build-once, update-in-place) — 81 cells is small enough that even a full re-render would work, but since the learning goal is state management, targeted updates via diffing old vs. new state is more instructive. Actually, as a learning goal, a simple diffing pass over the 81 cells is optimal: for each cell, if state differs from what's rendered, update. This is "render = state → DOM function" and the state management lesson comes through.
>
> 2. Diff detection mechanism: does the view keep a "last rendered" snapshot of what it itself last drew, and compare (cheap, no framework); subscribe to store changes and selection changes.
>
> 3. How selection is expressed: DOM class on the cell + aria-selected? Or the real <button>/focus? Keyboard model: grid as a roving tabindex, arrow keys to move selection, digits to enter. Options: (a) manage selection with a CSS class + track a focused element, (b) use real DOM focus with roving tabindex. Recommendation: real focus on cell buttons with roving tabindex — native keyboard handling, a11y comes for free.
>
> 4. Cell DOM representation: <button> vs. <div role="gridcell"> inside role="grid". Recommendation: button inside gridcell... actually, for a simple game, <button> elements with aria-label like "Row 3, Column 5, empty" might be the simplest. ARIA grid pattern is heavy. Recommendation: grid role with buttons, or just buttons only. Keep it simple: 81 <button>s, aria-label updated on change.
>
> 5. Conflict highlighting: apply a CSS class to cells within the conflict set that the view computes. Recompute conflicts on every board change and apply the class (class diff: remove old classes, add new).
>
> 6. Win state: overlay/banner? aria-live announcement? Recommendation: aria-live="polite" status region + visual banner; block further input after win? Actually, moves after win are... probably input becomes disabled. Hmm, this is more of a lifecycle question (ticket #5). Keep it minimal: win = banner + status announcement; whether to lock input is ticket #5.
>
> 7. Helpers vs. raw vanilla: e.g., a small `renderCell` function, or a `setClass(el, name, on)` helper. Recommendation: minimal helpers, mostly idiomatic; the module layout ticket (#6) will decide seams, but ticket #4 asks "how much of the render code is idiomatic vanilla vs. a small helper layer" — this is part of the ticket body.
>
> 8. Testability of rendering (fog notes: verification beyond pure logic tests) — but the fog says "pending decision on render strategy", and that's this ticket. So one question: does the render function take a DOM abstraction, or do we use happy-dom/jsdom for render tests? Might be better saved for ticket #6 (test seams). But the ticket body includes render decisions, and the fog is about verification. Could ask one question about render testability — or leave it. Since the fog graduates through this decision, should ask something. Actually the fog says "if it turns out DOM rendering is hard to reason about, verification beyond pure logic tests — pending decision on render strategy". So the render decision affects this. Could ask a frontier question about whether the render pass should be testable in jsdom, or pure enough (returns a diff to apply) to be tested without DOM. That's a good design question: separate "compute diff" (pure, testable) from "apply diff" (thin, DOM). Recommendation: pure render function that produces state → no DOM needed; apply is trivial. Actually a pure diff function that takes (prevBoard, nextBoard, selection, conflicts) and returns per-cell updates — completely testable with vitest without DOM.
>
> Let's structure Round 1 — ask the whole frontier in one round, numbered, each with a recommendation. Don't ask too many; 5-6 questions maybe. Questions that depend on other undecided questions are for later rounds.
>
> Round 1 questions:
> Q1: Sync strategy — build 81 cells once, then diff-and-update on every change (vs. full innerHTML rebuild). Recommend build-once + diff.
> Q2: How the diff works — view keeps a "last rendered" snapshot; on every store/selection notification, compute new state, compare cell-by-cell (and selection/conflict classes), update only the changed ones. This is nearly forced by Q1's recommendation; maybe combine with Q1? Separate decision: what triggers a render — subscribe to store, and where does selection live? Selection is UI state — does selection live inside the store (with UI state separate from board), or in the view? Ticket #3 decided "Selection is separated as UI state (index or null)" — but doesn't say where it's held. Hmm, that's a real frontier question: does the render pipeline see one notify channel (the store holds board + selection), or two? But #3 said game state = board only, and selection is separated. Where selection lives (view-local vs. another small store) is an open question. Ask it.
> Q3: Keyboard/focus model — roving tabindex on real <button> cells vs. class-based selection with a single focus target. Recommend real buttons + roving tabindex, arrows move selection.
> Q4: Cell markup / ARIA — 81 <button>s in a container with role="grid"? Or plain buttons + aria-label per cell ("R3C5, 7, given")? Recommend plain semantic buttons with aria-label, skip full grid pattern (heavy).
> Q5: Expressing conflicts and win in DOM — classes for conflict cells, win: status region aria-live + banner. Recommendation: class-based highlighting computed by the view; win = role="status" region announcement + overlay/banner.
> Q6: Testability split — pure "compute render updates" function testable without DOM vs. jsdom. Recommend pure diff function + thin apply; jsdom only if needed.
>
> That's 6; a lot but fine for a grilling round. Q3 and Q4 are related but separable (both can be recommended). Q2 depends on nothing. Q6 partially depends on Q1 but can still be asked.
>
> Should also check the research doc on the branch — not needed for rendering.
>
> Also, per grilling: look up facts myself, decisions are the user's. Fine.
>
> Let's write the round concisely.

Ticket claimed. Context loaded: the map, the settled state model from [Grill the game state model](https://github.com/prudentmildew/sudoku/issues/3) (flat immutable `Uint8Array(81)` + given mask, closure store `{ getState, applyMove, subscribe }`, selection as separate UI state, conflicts/win computed by the view), and the glossary.

Now, the grilling. Here's the first round — every question is on the current frontier (nothing here depends on an unanswered question). Numbered, with my recommendation on each.

---

❓ **Q1** — **Sync strategy: diff-and-update vs. full rebuild**: On every board or selection change, the view either (a) rebuilds all 81 cells from scratch (e.g. re-writing `innerHTML` or recreating elements), or (b) creates the 81 cells **once** at startup, then on each change compares the new state against what it last rendered and touches only the cells whose digit, selection, or highlight actually changed. (a) is ~10 lines and honestly fast enough for 81 cells; (b) is the classic "mini-framework" pattern and teaches the state-management lesson you're here for.

➡️ Go with (b): build once, diff-and-update. It's the pattern that makes "state → UI as a pure function" tangible, and it's the whole reason the state model is immutable — the diff is what immutability buys you.

---

❓ **Q2** — **Where does the render pipeline get its inputs, and how does it know what changed?**: The store notifies on board changes. But the view also needs *Selection* changes to re-render, and Q1's diff needs a reference point. Two sub-questions: (i) does the view keep a **"last rendered" snapshot** (a plain copy of what it last drew — board, selection, conflicts) and diff against it on each notification? (ii) does Selection live in its own tiny notify-channel alongside the board store (two subscriptions into one `render()`), or does the view own selection privately and just call `render()` itself when it changes?

➡️ (i) Yes — the view keeps a last-rendered snapshot; that's the cheapest honest diff. (ii) Keep selection **view-local**: click/keyboard handlers update it and call `render()` directly. No second store — the glossary already says selection is not game state, and two notification channels for an 81-cell toy is over-engineering.

---

❓ **Q3** — **Keyboard and focus model**: Two idioms. (a) **Real focus**: each cell is a focusable element, selection = focused cell, implemented with the *roving tabindex* pattern (one cell has `tabindex="0"`, the rest `-1`; arrow keys move selection and shift the `0`). You get native keyboard handling, visible focus for free, and screen readers land on the right cell. (b) **Class-based**: a container div gets focus, selection is just a CSS class, and you hand-roll every arrow-key/digit-key case.

➡️ (a) Roving tabindex on real focusable cells. Less code than (b), native semantics, and selection-as-focus is a clean conceptual match: the focused cell *is* the selection.

---

❓ **Q4** — **Cell markup and ARIA**: Full ARIA `grid` pattern (`role="grid"`/`row`/`gridcell` + full keyboard contract) is the textbook-sudoku markup but is a lot of ceremony. The pragmatic alternative: 81 plain `<button>` elements in a `<div>`, each with an `aria-label` like *"Row 3, column 5, 7, given"* (updated on change), `disabled` for givens — or enabled-but-no-op for givens (the state model already makes illegal moves silent no-ops).

➡️ Skip the full grid pattern: 81 `<button>`s with descriptive `aria-label`s. Givens stay **enabled** and their digit presses fall through to the no-op guard, so there's no second code path and the DOM never lies about interactivity.

---

❓ **Q5** — **How conflicts and win appear in the DOM**: Conflicts and win are computed by the view (settled). The question is expression: for conflicts, a CSS class (`is-conflict`) applied to exactly the peer cells sharing the digit, recomputed and class-diffed on every board change? For win — how does it present, and does input stop? Options: visual banner + a `role="status"` region announcing "You win" (aria-live), versus banner only, versus also locking the board.

➡️ Class-based conflict highlighting (recompute the conflict set each board change, diff old vs. new classes — same diff discipline as digits). Win: banner **and** a `role="status"` live region announcement; leave the board unlocked — whether input stops is puzzle *lifecycle*, which belongs to [Grill seed UX and the puzzle lifecycle](https://github.com/prudentmildew/sudoku/issues/5).

---

❓ **Q6** — **Rendering testability — pure vs. DOM-bound**: This ticket's decision decides the map's fog entry "verification beyond pure-logic tests". The split option: factor rendering into a **pure function** `computeUpdates(prevRendered, nextBoard, selection, conflicts) → list of cell updates` (fully testable in plain vitest, no DOM), plus a thin imperative `applyUpdates()` that touches the DOM (~20 lines). Alternative: render imperatively and test it under jsdom/happy-dom.

➡️ The pure/apply split. It keeps the framework-free lesson sharp (the diff *is* the state-management story), and the untestable surface shrinks to ~20 lines of trivial DOM touching that probably never needs jsdom at all.

---

Answer away — "all recommendations" is a valid answer, and partial ones reshape the tree just as well.

---

## 🧑 User

all good as long as I can introduce mouse interaction later, without breaking keyboard/accessibility. Concretely; I want, in a later iteration, allow left-click and then superimpose a 3x3 overlay with the numbers 1-9 clickable. a click enters the number into the cell. This should be deferred to a later session (not this map).

---

## 🤖 Assistant

**Thinking**

> The user approved all recommendations, but with a condition: that in future iterations, mouse interaction (click a cell, then click a number in the 3x3 overlay 1-9 to enter it) can be added later without breaking keyboard/a11y. And that will be deferred to a later session, not this map.
>
> Wait — but the map's Notes say "cell selection + input (keyboard and on-screen number pad)" is in scope for the minimal core! Let me re-read: "Minimal core scope: seeded puzzle generation, cell selection + input (keyboard and on-screen number pad), real-time conflict highlighting, win detection."
>
> Hmm, the on-screen number pad is within this map's scope. The user is now saying they want to defer the click-then-overlay number pad to a later session (not this map). But wait — the notes say keyboard and on-screen number pad are the minimal core. Is the user changing the scope? Or does "on-screen number pad" refer to something else? The user says "allow left click, then overlay a clickable 1-9 3x3 overlay… this should be deferred to a later session (not this map)."
>
> Hmm, this seems to conflict with the map's minimal core scope which includes the on-screen number pad. By domain modeling skills, I should call this out: the glossary/map says number pad is in scope, but the user is now deferring it. Maybe the user's intent is: this map should decide the number pad's rendering/interaction design? Or fully defer it?
>
> Actually, re-reading the user's statement: "as long as I can introduce mouse interaction later without breaking keyboard/accessibility, that's fine." They're confirming Q4 etc. Then concretely: later iteration, left click + 3x3 overlay 1-9. Deferred to a later session, not this map.
>
> But the map's Notes explicitly include "on-screen number pad" in the minimal core. Also, map ticket #5 is "grill seed UX and puzzle lifecycle" — the number pad might relate to that? Actually, #5 is about seed UX and lifecycle. Hmm.
>
> As domain modeling: I should call out this contradiction and ask whether to keep the number pad in this map's scope (updating the Notes) or fully defer it. Actually, the user said "defer to a later session (not this map)" — that's explicit. But it contradicts the map's stated minimal core scope. I should confirm the scope change and update the map's Notes + Out of scope section accordingly.
>
> Also, I need to confirm that the decision supports the mouse addition without breaking a11y: real focusable buttons (Q3/Q4) — mouse clicks natively focus buttons and fire click handlers; selection follows focus. Number pad buttons would need to not steal focus… the design (selection = focus, real buttons) supports mouse addition: click cell → focus + selection; overlay buttons click → apply move to selected cell, then restore focus to the cell. Nothing breaks.
>
> Following the grilling: after the user's answer, recompute the frontier. Is the frontier empty? Q1–Q6 answered with recommendations. The user's condition raises one fact-check/design point: does the current decision set support that future feature without rework? Let me think: yes — selection = focus on a real button means click-based selection works for free (clicking a button focuses it); overlay digit buttons need care not to permanently steal focus, but that's a later iteration concern. One design point worth locking now: whether keyboard events should be handled at the document level or per-cell. If handled per-cell on the focused element, then after a number pad click the focus is… trivial.
>
> Are there any remaining frontier questions on this ticket? The ticket's questions covered: sync strategy ✓, selection/conflict/win in DOM (classes, aria) ✓, vanilla vs helper layer — hmm, "how much render code is idiomatic vanilla vs small helper layers" — Q6 covered pure compute vs apply split, which is adjacent, but "helper layers" wasn't asked directly. Q6's split is effectively that answer: mostly vanilla + pure update functions. I think it's answered.
>
> The mouse overlay condition: I should confirm the architecture supports it and record that constraint. Also scope: defer to a later session — but wait, the map's minimal core includes the on-screen number pad. The user is now saying defer. I should confirm this is a scope change: update the map's Notes (minimal core scope) and move number pad input to Out of scope? Actually, the map's Notes said "(keyboard and on-screen number pad)." If the user defers the number pad entirely, then this map's plan = keyboard only. Hmm, but maybe the user is only deferring the *mouse-driven* aspect and the number pad… no, the user explicitly said the click + overlay feature is deferred.
>
> Actually, the map scope's "on-screen number pad" — is that what the user is talking about? The user says "later iteration, allow left click, then overlay 3x3 1-9 overlay" — that's the number pad itself. So this contradicts the map's minimal core scope. I have to call it out and ask for confirmation. Following domain modeling, challenge contradictions immediately.
>
> Also, following the grilling: session ends when frontier is empty; don't act until the user confirms shared understanding. So next round: one question about the scope contradiction, plus possibly a confirmation that the architecture supports the mouse addition (as a statement, not a question).
>
> Also, I should note the design fact: real buttons + focus = selection means mouse support is additive, not a rewrite. And a note that number pad buttons need `tabindex="-1"`… actually, if overlay buttons are focusable, Tab order matters. But that's a later iteration. Key architectural property: input handlers go through the same `applyMove` path and selection model, so a number pad click just calls the same code that a keyboard digit press calls. Worth recording as a constraint in the resolution.
>
> So my reply:
> 1. Confirm the recommendation is settled and briefly explain why the mouse overlay fits without breaking a11y (selection = focus, single input path through applyMove; number pad clicks call the same path; keep focus on the cell or restore it).
> 2. Call out the scope contradiction: the map's Notes include the on-screen number pad in the minimal core; the user is now deferring. Ask: confirm keyboard only for this map's plan, update map Notes/Out of scope accordingly?
>
> Then, once the answer is confirmed, record the resolution. Or I could ask that single question and end the round.

All six recommendations settled — but your condition triggers one scope call-out before I can close the frontier.

**On the mouse overlay: the settled architecture already supports it, nothing to redesign.** The key properties from round one do the work:

- **Selection = real DOM focus on a cell button** (Q3/Q4). Left-clicking a cell natively focuses it — mouse selection comes free, zero new code, and keyboard/a11y is untouched because it's the same focus model.
- **One input path.** The overlay's 1–9 buttons would call the exact same `applyMove` + no-op guard that keyboard digits call; the view can't tell where a move came from. No second code path to keep in sync.
- The only later-iteration care needed: overlay buttons must not permanently steal focus from the selected cell (restore focus after a pad click) — an implementation detail for that session, not an architectural constraint now.

**The call-out:** the map's Notes currently define the minimal core as *"cell selection + input (**keyboard and on-screen number pad**)"*. Deferring the click-then-overlay number pad to a later session contradicts that — the plan this map produces would be **keyboard-only input**.

❓ **Q7** — **Scope change: keyboard-only for this effort?**: Do I update the map — move "on-screen number pad" out of the minimal-core scope in Notes, and add a line to **Out of scope** (*"on-screen number pad / mouse-driven digit entry — deferred to a future effort; the plan must not block it"*) — so the locked plan ships keyboard input only, with the number pad explicitly ruled beyond this destination?

➡️ Yes — update the map to match your intent, and record in the resolution comment that the settled rendering decisions (focus-based selection, single `applyMove` path, button cells) were chosen so a future number-pad iteration is additive.

---

## 🧑 User

yes to all

---

## 🤖 Assistant

**Thinking**

> The user has confirmed everything. The frontier is empty. The session's work is as follows:
>
> 1. Update the map's notes (minimal core scope → keyboard only) and the out-of-scope section (defer the on-screen number pad).
> 2. Post a resolution comment on #4, close it, and append a context pointer to the map's "decisions made so far."
> 3. Promote the fog as necessary: fog item "depth of accessibility and mobile beyond the agreed keyboard + number pad model — refined once rendering strategy is decided" — hmm, this mentions the number pad, but that's now out of scope. Rendering strategy is now decided. This fog is partially resolved: rendering is decided; accessibility (a11y) has been decided (focus model, aria-label, role=status). Is this fog still valid? "Depth of accessibility and mobile beyond the agreed keyboard model" — with the number pad deferred, the remaining fog is mobile depth? Actually, it might still remain as vague fog. Let me think.
>
> Fog items:
> 1. "Depth of accessibility and mobile beyond the agreed keyboard + number pad model — refined once rendering strategy is decided." Rendering strategy is now decided, but this ticket's decisions already cover a11y to a considerable extent (focus model, aria-label, live region). Remaining: mobile depth (touch)? With the number pad out of scope, mobile input is basically… keyboard only. Hmm, mobile without a number pad is basically unusable, but that's out of scope. I think this fog is mostly cleared; it could be removed or rewritten. Rendering strategy is decided and a11y is embedded in it, so I want to remove it — no wait, "refined once rendering strategy is decided" — it's decided, so what got refined? Decisions on a11y came out of the grilling (real focus, aria-label, live region). Remaining vagueness: nothing sharp. Could delete it or narrow it to "mobile/touch depth." But the number pad is out of scope, and mobile input is… the fog said "beyond the agreed keyboard + number pad model" — the number pad is now out of scope. So the remainder of this fog: mobile depth for keyboard-only? Seems like little value. Remove this fog item (fully promoted to ticket #4's decisions) — no, actually not everything was promoted: "depth of accessibility beyond…" — the ticket decided the a11y approach, but you could say deeper a11y is still fog? The grilling covered focus, aria-label, live region, disabled vs enabled given. I think it's reasonable to consider the a11y approach decided; if anything remains, it would be implementation-level details. Remove it, but maybe leave a note? The skill says: "clear each promoted patch from 'unspecified,' so it exists only as a new ticket." But this was not promoted to a ticket; it was resolved within this ticket's decisions. Hmm — fog is promoted to a ticket when it becomes specifiable. Here the fog was resolved (decided) by the ticket itself. So remove from fog, decisions are recorded in ticket #4.
>
> 2. "If DOM rendering becomes hard to reason about, validation beyond pure logic tests — waiting on rendering strategy decision." Resolved: Q6 decided pure compute/apply split → pure-logic tests cover the diff; no jsdom needed. So this fog item is also resolved. Remove.
>
> This empties the fog — that's fine; the remaining tickets (#5, #6) may promote new fog.
>
> So the map updates:
> - Notes: minimal core scope line → "seeded puzzle generation, cell selection + input (keyboard only), real-time conflict highlighting, win detection. Single difficulty: medium."
> - Out of scope: add "- On-screen number pad / mouse-driven digit entry — deferred to future effort; rendering decisions (focus-based selection, single applyMove path) ensure it can be added later without rework. Link? The skill says to leave a one-liner with the essence and reason. Since it's not a closed ticket, no ticket link is needed."
> - Decisions made so far: append a line for #4 with a one-line summary + link.
> - Unspecified: remove the 2 resolved items. Hmm, but should I leave something? Both fog items are resolved by this ticket's decisions. Emptying the section is fine.
>
> Wait — should I re-check ticket #5's content? It's "grill seed UX and puzzle lifecycle" — the number pad deferral doesn't affect that. Ticket #6's module layout — no impact, actually Q6's pure/apply split relates to test seams, but that's for that session to consume.
>
> Resolution comment on #4: full record of decisions:
> - Q1: build once, diff-update (view holds last-rendered snapshot; per-cell digit/selection/highlight diff)
> - Q2: view holds last-rendered snapshot; selection is view-local, handler calls render() directly; single subscription to store
> - Q3: roving tabindex on actually-focusable cells; selection = focus
> - Q4: 81 plain <button>s, aria-label "Row 3, column 5, 7, given" updated on change; given stays enabled, illegal moves fall to no-op guard
> - Q5: conflicts = is-conflict class, recomputed per board change and class-diffed; win = banner + role="status" live-region announcement; board remains unlocked (lifecycle → #5)
> - Q6: pure computeUpdates(prevRendered, nextBoard, selection, conflicts) → updates + thin applyUpdates() DOM application; vitest covers diff without DOM; jsdom probably unnecessary
> - Constraint for future: mouse/number pad is additive — focus-based selection, single applyMove input path.
>
> Glossary check: any new terms? "Last-rendered snapshot" is an implementation detail — glossary excludes implementation details. No new domain terms. No ADR? The rendering strategy — hard to revert? Somewhat; surprising without context? Probably not; real tradeoffs? Yes (full re-render vs diff). But it's recorded in the ticket and map. The skill says be sparing with ADRs. The pure/apply split could qualify (hard to revert, real tradeoffs), but it's a learning project and the decision is in the issue. Skip the ADR — actually hmm. Condition: hard to revert (moderate — render layer is one module), surprising without context (probably not), real tradeoffs (yes). "Surprising without context" is questionable. Skip.
>
> Execution order:
> 1. gh issue comment 4 with resolution content
> 2. gh issue close 4
> 3. Update map body: gh issue edit 1 --body-file? Use heredoc. Need the full new body. Fetch current body (already have it), edit, write via gh issue edit 1 --body-file - or temp file. Write to temp file with write tool, then gh issue edit 1 --repo ... --body-file.
> 4. Also, check whether the wayfinder:map label exists — the map already has it, good. No ticket changes needed.
> 5. Fog promotion: none.
>
> Also, map edit: should I add the number pad deferral with a link to this ticket? Skill: "leave one line in the out-of-scope section: essence and reason it's out of scope." No ticket to link to.
>
> Let me compose the new map body:
>
> Notes change: "Minimal core scope: seeded puzzle generation, cell selection + input (keyboard only), real-time conflict highlighting, win detection. Single difficulty: medium." Also, should the note say "on-screen number pad deferred — see out of scope"? Just leave it as keyboard only.
>
> Decisions made so far, append:
> - [Grill rendering strategy: re-render vs targeted DOM updates](https://github.com/prudentmildew/sudoku/issues/4): Resolved: build 81 cell buttons once, then diff-update against view's last-rendered snapshot; selection is view-local real DOM focus via roving tabindex; given stays enabled and falls to no-op guard; conflicts/win as diffed classes + role="status" announcement; render split into pure computeUpdates (vitest, no DOM) and thin applyUpdates; focus-based selection and single applyMove path keep future number pad/mouse input additive.
>
> Unspecified: currently 2 items, both resolved. Remove both? Item 1: "depth of accessibility and mobile beyond the agreed keyboard + number pad model." The a11y approach is decided in #4. Mobile: number pad is deferred; mobile keyboard-only input… I think it's fine to remove item 1. But wait — is there residual fog about mobile? The user didn't mention mobile. The number pad deferral implies mobile input is a concern for a future effort. Remove both items; this ticket's decisions resolved them. Empty "unspecified" section is legitimate (frontier tickets may promote new fog).
>
> Hmm, actually let me reconsider item 1: the fog said "refined once rendering strategy is decided." Now the rendering strategy is decided and includes a11y decisions. Residual question "depth of accessibility beyond that" — you could say a11y is fully addressed for the minimal core (labels, focus, live region, status). Remove.
>
> Item 2: resolved by Q6 — pure diff is testable, no jsdom. Remove.
>
> So unspecified will be empty (comment placeholder or nothing). The skill's body template shows comments as HTML comments; keep them or leave the section empty. Keep the section header and leave it effectively empty (maybe just keep the markdown comments). Actually, since the decisions cleared both patches, write the section with just the explanatory comment.
>
> Also the resolution comment and closing. Then report to the user by name (not just numbers).
>
> Let me run the commands. First comment + close (comment then close), and write the new map body. Map body edit via --body-file.
>
> Map body file: write to temp dir, then gh issue edit 1 --body-file.
>
> Compose the full map body:
>
> ## Destination
> <no change>
>
> ## Notes
> <changed lines>
>
> ## Decisions made so far
> Existing 2 lines + new line.
>
> ## Unspecified
> Both removed → keep only section comment.
>
> ## Out of scope
> Existing 5 items + new number pad item.
>
> Let me write it. Also mention the ticket by name in the final message.

Frontier empty — every branch visited, all settled. Recording the resolution: comment + close on the ticket, then update the map (scope change, new decision line, fog cleared).

🔧 `shell` `{"command":"gh issue comment 4 --repo prudentmildew/sudoku --body \"$(cat <<'EOF'\n## Resolution\n\nGrilled with the hu…`

---

## 🤖 Assistant

🔧 `shell` `{"command":"gh issue close 4 --repo prudentmildew/sudoku"}`

---

## 🤖 Assistant

**Thinking**

> Next, update the main body of the map. Write the new body to a temporary file, and execute `gh issue edit 1 --body-file`.

Ticket closed. Now the map update — new decision line, Notes scope change, Out-of-scope addition, and both fog entries cleared (both were resolved by this ticket's decisions).

🔧 `write` `{"path":"/private/var/folders/7m/f2kr84cn2996y9fywv_gf9tc0000gn/T/opencode/map-1-body.md","content":"## Destination\n\n…`

---

## 🤖 Assistant

🔧 `shell` `{"command":"gh issue edit 1 --repo prudentmildew/sudoku --body-file /private/var/folders/7m/f2kr84cn2996y9fywv_gf9tc000…`

---

## 🤖 Assistant

**Thinking**

> Also, regarding the fog item "Depth of accessibility and mobile" — I deleted this. Is that okay? The grilling session covered accessibility sufficiently (focus model, aria-label, live region). Mobile: number pads are deferred; mobile keyboard-only input is essentially a non-issue. And "Verification beyond pure logic tests" was resolved by Q6. Both cleared — the rendering strategy decision was waiting on both, and both were answered by it. Good.
>
> No glossary updates needed (the rendering terms are implementation details, and the glossary is implementation-independent; the Selection definition remains valid). No ADR needed either.
>
> One ticket per session done. Report by name.

Done — one ticket resolved this session, as wayfinder prescribes.

## What happened

**[Grill the rendering strategy: re-render vs. targeted DOM updates](https://github.com/prudentmildew/sudoku/issues/4)** — resolved and closed. The locked decisions:

- **Build once, diff-and-update**: 81 cell `<button>`s created at startup; the view diffs against a last-rendered snapshot and touches only what changed.
- **Selection = real DOM focus**, roving tabindex; selection is view-local, handlers call `render()` directly — one subscription into the pipeline.
- **Givens stay enabled**, falling through to the state model's no-op guard; `aria-label`s like *"Row 3, column 5, 7, given"* updated on change; no full ARIA grid ceremony.
- **Conflicts**: class-diffed highlighting; **win**: banner + `role="status"` announcement, board stays unlocked (lifecycle belongs to the puzzle-lifecycle ticket).
- **Pure `computeUpdates` / thin `applyUpdates` split** — the diff is testable in plain vitest, no DOM.

**Your constraint is recorded**: a future click-then-3×3-number-pad iteration is additive, not a rework — focus-based selection makes click-to-select native, and pad digits call the same `applyMove` path as the keyboard.

**Scope change folded into the [map](https://github.com/prudentmildew/sudoku/issues/1)**: the on-screen number pad moved from the minimal core (Notes now say keyboard-only) to **Out of scope**, deferred to a future effort with a pointer to why the rendering decisions protect it. Both fog entries — accessibility/mobile depth and verification beyond pure-logic tests — were cleared: this ticket's decisions resolved both.

## The map now

Frontier: [Grill seed UX and the puzzle lifecycle](https://github.com/prudentmildew/sudoku/issues/5) and [Grill module layout, tooling config, and test seams](https://github.com/prudentmildew/sudoku/issues/6), both open and takeable. No glossary changes needed (the new terms are implementation detail, not domain language), and no ADR warranted.
