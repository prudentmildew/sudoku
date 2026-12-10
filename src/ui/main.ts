// Browser entry point (D41): wires seed → Puzzle → playable board (slices
// 1–2). ui/ → core/ is the only public direction (D43, ADR-0001); DOM access
// lives only in ui/.
//
// Seed surfaces (D24): the URL is the shareable pointer (D29, in ./url) and
// the seed strip shows the current Seed as text with a typed-seed input.
//
// Play (slice 2, #10): every digit goes through applyMove, the single
// mutation path (D5–D8). Roving-tabindex DOM focus *is* the Selection
// (D33, D10) — derived from the focused Cell, never stored in Game State.

import { cellIndex, colOf, GRID_SIZE, rowOf } from '../core/board';
import { createGameStore, type GameStore } from '../core/game';
import { generate, type Puzzle } from '../core/generate';
import type { Seed } from '../core/prng';
import { buildBoard, type BoardDom } from './dom';
import { renderBoard } from './render';
import './styles.css';
import {
  onPopstate,
  pushSeedIntoUrl,
  readSeedFromUrl,
  replaceSeedInUrl,
} from './url';

/**
 * How a game's Seed reaches the history entry (D29): user-initiated games
 * push, a seedless cold load replaces, and a restored URL keeps its entry.
 */
type HistoryMode = 'push' | 'replace' | 'keep';

/** The seed strip's live parts: the Seed text, the typed-seed input, buttons. */
interface SeedStrip {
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
function buildSeedStrip(): SeedStrip {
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

/** Arrow keys as (row delta, col delta) — the Selection's moves (D33). */
const ARROW_DELTAS: Readonly<Record<string, readonly [number, number]>> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};

/**
 * The Selection (D10, D33): DOM focus *is* the Selection, so it is derived
 * from the focused Cell — never stored, never part of a Move. The index of
 * the focused Cell, or null when focus is off the board.
 */
function focusedCellIndex(cells: readonly HTMLButtonElement[]): number | null {
  const active = document.activeElement;
  const index = active instanceof HTMLButtonElement ? cells.indexOf(active) : -1;
  return index < 0 ? null : index;
}

/**
 * Move the Selection by a row/column delta, clamped to the board (D33): the
 * roving tabindex `0` shifts with it and native focus follows, so the focus
 * ring stays visible without any painting.
 */
function moveSelection(
  board: BoardDom,
  from: number,
  rowDelta: number,
  colDelta: number,
): void {
  const row = Math.min(Math.max(rowOf(from) + rowDelta, 0), GRID_SIZE - 1);
  const col = Math.min(Math.max(colOf(from) + colDelta, 0), GRID_SIZE - 1);
  const to = cellIndex(row, col);
  const previous = board.cells[from];
  const target = board.cells[to];
  if (to === from || previous === undefined || target === undefined) return;

  previous.tabIndex = -1;
  target.tabIndex = 0;
  target.focus();
}

/**
 * Keyboard play (D33, D6): arrows move the Selection; digits 1–9 place a
 * Player Entry and Backspace/Delete erase it back to Blank — both through
 * `play`, the single mutation path (D5–D8). Illegal presses are silent
 * no-ops there (D7), so Givens need no UI protection (D35).
 */
function wireBoardKeys(
  board: BoardDom,
  play: (index: number, digit: number) => void,
): void {
  board.root.addEventListener('keydown', (event) => {
    const from = focusedCellIndex(board.cells);
    if (from === null) return;

    const delta = ARROW_DELTAS[event.key];
    if (delta !== undefined) {
      event.preventDefault();
      moveSelection(board, from, delta[0], delta[1]);
      return;
    }
    if (event.key === 'Backspace' || event.key === 'Delete') {
      event.preventDefault();
      play(from, 0);
      return;
    }
    if (event.key.length === 1 && event.key >= '1' && event.key <= '9') {
      play(from, Number(event.key));
    }
  });
}

/**
 * Seed strip wiring (D25, D28): a typed Seed confirmed with Enter or Load
 * starts a new game from it — no validation, no confirm; empty input yields
 * a fresh random Seed. "New game" discards silently. Both are
 * user-initiated, so pushState (D29).
 */
function wireSeedStrip(
  strip: SeedStrip,
  startGame: (seed: Seed, history: HistoryMode) => void,
): void {
  function loadTypedSeed(): void {
    const typed = strip.seedInput.value;
    startGame(typed === '' ? randomSeed() : typed, 'push');
    strip.seedInput.value = '';
  }

  strip.loadButton.addEventListener('click', loadTypedSeed);
  strip.seedInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') loadTypedSeed();
  });
  strip.newGameButton.addEventListener('click', () => {
    startGame(randomSeed(), 'push');
  });
}

export function main(): void {
  const app = document.querySelector('#app');
  if (app === null) {
    throw new Error('main: #app container missing from index.html');
  }

  const strip = buildSeedStrip();
  const boardDom = buildBoard();
  app.append(strip.root, boardDom.root);

  // The current game: its Puzzle (fixed-at-birth Givens) and its store (D8).
  // A new game replaces both — lifecycle lives outside the store (D4).
  let game: { puzzle: Puzzle; store: GameStore } | null = null;
  let unsubscribeStore: (() => void) | null = null;

  /** Paint the current Game State (D34: a placed digit renders instantly). */
  function renderGame(): void {
    if (game === null) return;
    // The Board and its Givens travel as two arguments by design: the store
    // owns only the Board (D4 — Givens are a fixed birth constant, never
    // Game State), so render receives them from their two owners.
    renderBoard(boardDom.cells, game.store.getState(), game.puzzle.givens);
  }

  /** Generate the Seed's Puzzle, birth its store, and paint it; URL per D29. */
  function startGame(seed: Seed, history: HistoryMode): void {
    const puzzle = generate(seed);
    const store = createGameStore(puzzle);
    unsubscribeStore?.();
    game = { puzzle, store };
    // The one subscription (D39) feeds the render; keyboard play never opens
    // a second notification channel.
    unsubscribeStore = store.subscribe(renderGame);
    renderGame();
    strip.seedValue.textContent = seed;
    if (history === 'push') pushSeedIntoUrl(seed);
    else if (history === 'replace') replaceSeedInUrl(seed);
  }

  wireSeedStrip(strip, startGame);

  // Every digit lands on the store (D5–D8); its guard turns illegal Moves
  // into silent no-ops (D7) — a digit on a Given does nothing at all (D35).
  wireBoardKeys(boardDom, (index, digit) => {
    game?.store.applyMove({ index, digit });
  });

  boot(startGame);
}

/**
 * Boot (D27, D29): restore a fresh board from whatever Seed the URL holds —
 * both on cold load and on every popstate, so Back/Forward restore the
 * Puzzle, never progress. A truly seedless popstate is unreachable under
 * D29's lifecycle (cold loads replaceState their entry), but if one arrives,
 * mint a Seed and rewrite the entry so the URL stays truthful.
 */
function boot(startGame: (seed: Seed, history: HistoryMode) => void): void {
  function restoreFromUrl(): void {
    const seed = readSeedFromUrl();
    if (seed === null) startGame(randomSeed(), 'replace');
    else startGame(seed, 'keep');
  }

  onPopstate(restoreFromUrl);
  restoreFromUrl();
}

/**
 * A generated Seed: 8-character lowercase base36 (D26), so the common path is
 * clean and easy to type. Entropy from the CSPRNG — Math.random is
 * disqualified anywhere near generation (D19); the Seed is the generation
 * path's input, not part of its deterministic stream.
 */
function randomSeed(): Seed {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let code = '';
  for (const byte of bytes) {
    code += byte.toString(36).padStart(2, '0');
  }
  return code.slice(0, 8);
}

main();
