// Rendering (D31, D34): paint a Puzzle onto the built Cells — digit text,
// `is-given` class, and the accessible name "Row r, column c, N, given" /
// "… blank". The cells are built once (D31); rendering only touches text,
// classes, and labels — never structure.
//
// The full diff pipeline (last-rendered snapshot, computeUpdates/applyUpdates,
// D32/D38) lands with slice 2, alongside the store subscription (D39); slice
// 1 renders the fresh Puzzle once per game.

import { colOf, getCell, rowOf } from '../core/board';
import type { Puzzle } from '../core/generate';

/** Paint `puzzle` onto the 81 Cells: digits, given styling, aria-labels (D34). */
export function renderBoard(
  cells: readonly HTMLButtonElement[],
  puzzle: Puzzle,
): void {
  for (let i = 0; i < cells.length; i++) {
    const cell = cells[i];
    if (cell === undefined) continue;
    const digit = getCell(puzzle.board, i);
    const isGiven = getCell(puzzle.givens, i) !== 0;
    cell.textContent = digit === 0 ? '' : String(digit);
    cell.classList.toggle('is-given', isGiven);
    cell.setAttribute('aria-label', cellLabel(i, digit, isGiven));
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
