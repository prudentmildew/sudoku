// Cell construction (D31–D35): 81 real <button>s built once at startup — no
// innerHTML rebuilds, ever. Givens stay enabled (D35): the DOM never lies
// about interactivity, so no Cell is ever disabled; guarding lives in the
// state model (D7, in core/game).

import { BOARD_SIZE } from '../core/board';

/** The built board: its container plus the 81 Cells in flat-index order (D1). */
export interface BoardDom {
  readonly root: HTMLDivElement;
  readonly cells: readonly HTMLButtonElement[];
}

/**
 * Build the 81 Cell elements once (D31) inside a `.board` container.
 * Roving tabindex init (D33): exactly one Cell holds `tabindex="0"`, the
 * rest `-1`; the arrow keys in main.ts shift the `0` with the Selection.
 */
export function buildBoard(): BoardDom {
  const root = document.createElement('div');
  root.className = 'board';

  const cells: HTMLButtonElement[] = [];
  for (let i = 0; i < BOARD_SIZE; i++) {
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'cell';
    cell.dataset.index = String(i);
    cell.tabIndex = i === 0 ? 0 : -1;
    root.append(cell);
    cells.push(cell);
  }

  return { root, cells };
}
