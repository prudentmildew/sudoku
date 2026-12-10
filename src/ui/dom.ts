// Startup DOM construction (D31): everything built once at startup, before
// any rendering — the 81 Cell buttons, the seed strip, and the Win surface.
// No innerHTML rebuilds, ever. Givens stay enabled (D35): the DOM never lies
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

/** The seed strip's live parts: the Seed text, the typed-seed input, buttons. */
export interface SeedStrip {
  readonly root: HTMLDivElement;
  readonly seedValue: HTMLElement;
  readonly seedInput: HTMLInputElement;
  readonly loadButton: HTMLButtonElement;
  readonly newGameButton: HTMLButtonElement;
}

/**
 * Seed strip (D24): the current Seed as text, plus a typed-seed input with a
 * Load button and the "New game" button (D28). No copy button — sharing means
 * copying the address bar.
 */
export function buildSeedStrip(): SeedStrip {
  const root = document.createElement('div');
  root.className = 'seed-strip';

  const seedLabel = document.createElement('span');
  seedLabel.textContent = 'Seed:';

  const seedValue = document.createElement('code');

  const seedInput = document.createElement('input');
  seedInput.type = 'text';
  seedInput.setAttribute('aria-label', 'Seed');
  seedInput.placeholder = 'type a seed';

  const loadButton = document.createElement('button');
  loadButton.type = 'button';
  loadButton.textContent = 'Load';

  const newGameButton = document.createElement('button');
  newGameButton.type = 'button';
  newGameButton.textContent = 'New game';

  root.append(seedLabel, seedValue, seedInput, loadButton, newGameButton);

  return { root, seedValue, seedInput, loadButton, newGameButton };
}

/** The Win surface: a visual banner plus its live-region announcer (D37). */
export interface WinBanner {
  /** The visual banner — hidden until the board is won (D37). */
  readonly root: HTMLElement;
  /**
   * The persistent `role="status"` live region: it exists in the DOM before
   * any announcement lands, so screen readers hear the text when it arrives.
   * Visually hidden (.sr-only) — the banner is the visual half.
   */
  readonly liveRegion: HTMLElement;
  /** The banner's single action (D30): wiring lives in main.ts. */
  readonly playAgainButton: HTMLButtonElement;
}

/**
 * Build the Win surface (D37, D30): a banner whose single action is
 * "Play again", plus the live region that announces the Win. Built once at
 * startup like everything else — rendering only toggles `hidden` and the
 * announcement text.
 */
export function buildWinBanner(): WinBanner {
  const liveRegion = document.createElement('div');
  liveRegion.setAttribute('role', 'status');
  liveRegion.className = 'sr-only';

  const root = document.createElement('div');
  root.className = 'win-banner';
  root.hidden = true;

  const message = document.createElement('p');
  message.textContent = 'You win!';

  const playAgainButton = document.createElement('button');
  playAgainButton.type = 'button';
  playAgainButton.textContent = 'Play again';

  root.append(message, playAgainButton);
  return { root, liveRegion, playAgainButton };
}
