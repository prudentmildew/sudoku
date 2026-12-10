// Rendering pipeline (D32, D38): a pure diff half and a thin imperative half.
//
// - computeUpdates(lastRendered, next, selection, conflicts, givens) diffs
//   the last-rendered snapshot against the next Board and returns updates for
//   only the Cells whose digit or Conflict state actually changed — the same
//   discipline for digits and for the `is-conflict` class (D36). Pure: no DOM,
//   tested in src/ui/render.test.ts.
// - applyUpdates is the thin imperative glue that writes those updates onto
//   the built Cells (D31) — digits, `is-given`/`is-conflict` classes, and
//   accessible names (D34). Deliberately untested: it only touches the DOM
//   (ADR-0001), and testing it would need a DOM.
//
// The Givens mask rides along as the final argument by design (main.ts): it
// is a fixed birth constant (D3), never Game State, and the diff needs it for
// `is-given` styling and aria-labels — D38's sketch omits it, the pipeline
// cannot.

import { colOf, getCell, rowOf } from '../core/board';
import type { ConflictSet } from '../core/rules';

/** What the view last drew (D32): the Board, Selection, and Conflicts. */
export interface RenderedSnapshot {
  readonly givens: Uint8Array;
  readonly board: Uint8Array;
  readonly selection: number | null;
  readonly conflicts: ConflictSet;
}

/**
 * One Cell's full desired state, as decided by the diff. Only Cells that
 * actually changed appear in the update list, so applyUpdates never touches
 * an unchanged Cell (D32).
 */
export interface CellUpdate {
  readonly index: number;
  readonly digit: number;
  readonly isGiven: boolean;
  readonly isConflict: boolean;
}

/**
 * The pure diff (D38): cell-by-cell, old vs. new. A null snapshot is the
 * first render, where every Cell is new. The Selection is part of the view
 * state per D32/D38, but it paints nothing — DOM focus *is* the Selection
 * (D33) — so a Selection-only change diffs to no updates; that is exactly
 * what makes Selection calling render directly (D39) safe.
 */
export function computeUpdates(
  prev: RenderedSnapshot | null,
  nextBoard: Uint8Array,
  selection: number | null,
  conflicts: ConflictSet,
  givens: Uint8Array,
): CellUpdate[] {
  const updates: CellUpdate[] = [];
  for (let i = 0; i < nextBoard.length; i++) {
    const digit = getCell(nextBoard, i);
    const isConflict = conflicts.has(i);
    if (
      prev !== null &&
      digit === getCell(prev.board, i) &&
      isConflict === prev.conflicts.has(i)
    ) {
      continue;
    }
    updates.push({
      index: i,
      digit,
      isGiven: getCell(givens, i) !== 0,
      isConflict,
    });
  }
  return updates;
}

/**
 * The thin imperative glue (D38): write each update onto its Cell — digit
 * text, `is-given`/`is-conflict` classes, accessible name. Rendering only
 * ever touches text, classes, and labels — never structure (D31).
 */
export function applyUpdates(
  cells: readonly HTMLButtonElement[],
  updates: readonly CellUpdate[],
): void {
  for (const update of updates) {
    const cell = cells[update.index];
    if (cell === undefined) continue;
    cell.textContent = update.digit === 0 ? '' : String(update.digit);
    cell.classList.toggle('is-given', update.isGiven);
    cell.classList.toggle('is-conflict', update.isConflict);
    cell.setAttribute('aria-label', cellLabel(update.index, update.digit, update.isGiven));
  }
}

/** "Row 3, column 5, 7, given" for digits; "… blank" for empty Cells (D34). */
function cellLabel(index: number, digit: number, isGiven: boolean): string {
  const row = rowOf(index) + 1;
  const col = colOf(index) + 1;
  if (digit === 0) {
    return `Row ${row}, column ${col}, blank`;
  }
  return `Row ${row}, column ${col}, ${digit}, ${isGiven ? 'given' : 'not given'}`;
}
