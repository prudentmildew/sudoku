// Browser entry point (D41): wires seed → Puzzle → visible board (slice 1).
// ui/ → core/ is the only public direction (D43, ADR-0001); DOM access lives
// only in ui/.
//
// Seed surfaces (D24): the URL is the shareable pointer (D29, in ./url) and
// the seed strip shows the current Seed as text with a typed-seed input. No
// moves are playable yet — Selection and Player Entry land with slice 2.

import { generate } from '../core/generate';
import type { Seed } from '../core/prng';
import { buildBoard } from './dom';
import { renderBoard } from './render';
import './styles.css';
import {
  onPopstate,
  pushSeedIntoUrl,
  readSeedFromUrl,
  replaceSeedInUrl,
} from './url';

/** How a game's Seed reaches the history entry (D29). */
type HistoryMode = 'push' | 'replace' | 'leave';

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

export function main(): void {
  const app = document.querySelector('#app');
  if (app === null) {
    throw new Error('main: #app container missing from index.html');
  }

  const strip = buildSeedStrip();

  // The 81 Cells are built once at startup (D31); every game only re-renders.
  const board = buildBoard();

  app.append(strip.root, board.root);

  /** Generate the Seed's Puzzle and paint it; touches the URL per D29. */
  function startGame(seed: Seed, history: HistoryMode): void {
    renderBoard(board.cells, generate(seed));
    strip.seedValue.textContent = seed;
    if (history === 'push') pushSeedIntoUrl(seed);
    else if (history === 'replace') replaceSeedInUrl(seed);
  }

  /**
   * Typed-seed load (D25): confirmed with Enter or Load, no confirm step, no
   * validation anywhere — any non-empty string is honored as-is; empty input
   * yields a fresh random Seed. User-initiated, so pushState (D29).
   */
  function loadTypedSeed(): void {
    const typed = strip.seedInput.value;
    startGame(typed === '' ? randomSeed() : typed, 'push');
    strip.seedInput.value = '';
  }

  strip.loadButton.addEventListener('click', loadTypedSeed);
  strip.seedInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') loadTypedSeed();
  });

  // "New game" discards silently into a fresh random-seeded game (D28) —
  // no confirm dialog; the board is disposable by design.
  strip.newGameButton.addEventListener('click', () => {
    startGame(randomSeed(), 'push');
  });

  boot(startGame);
}

/**
 * Boot and history (D27, D29): a popstate regenerates a fresh board from
 * whatever Seed the URL holds — the Puzzle, never progress. Cold load: the
 * URL's Seed wins; a seedless load auto-starts a random-seeded game via
 * replaceState, so Back never returns to a seedless entry.
 */
function boot(startGame: (seed: Seed, history: HistoryMode) => void): void {
  onPopstate(() => {
    const seed = readSeedFromUrl();
    if (seed === null) startGame(randomSeed(), 'replace');
    else startGame(seed, 'leave');
  });

  const initialSeed = readSeedFromUrl();
  if (initialSeed === null) startGame(randomSeed(), 'replace');
  else startGame(initialSeed, 'leave');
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