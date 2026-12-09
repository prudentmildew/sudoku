// URL/history surface (D24, D29): `?seed=` is the shareable surface — copying
// the address bar reproduces the identical Puzzle, never an in-progress game.
// The URL is the canonical "where am I" pointer, zero extra state:
// - seedless cold load uses replaceState (Back does not return to a seedless
//   entry),
// - user-initiated new games (button or typed seed) use pushState,
// - popstate regenerates a fresh board from whatever Seed the URL holds —
//   Back restores the Puzzle, never progress.

import type { Seed } from '../core/prng';

/**
 * The Seed the URL holds, or null when the seed parameter is absent
 * (seedless, D27). No seed validation anywhere (D25): any string — including
 * the empty string, whose Puzzle the golden vectors already pin (D23) — is
 * honored as-is.
 */
export function readSeedFromUrl(): Seed | null {
  return new URLSearchParams(window.location.search).get('seed');
}

/** Rewrite the current entry to carry `seed` — for seedless cold loads (D29). */
export function replaceSeedInUrl(seed: Seed): void {
  window.history.replaceState(null, '', withSeed(seed));
}

/** Push a new entry carrying `seed` — for user-initiated games (D29). */
export function pushSeedIntoUrl(seed: Seed): void {
  window.history.pushState(null, '', withSeed(seed));
}

/** Listen for Back/Forward; the handler re-reads the URL (D29). */
export function onPopstate(listener: () => void): void {
  window.addEventListener('popstate', listener);
}

/** Same path, `?seed=` carried, encoded so any Seed string is safe (D25). */
function withSeed(seed: Seed): string {
  return `${window.location.pathname}?seed=${encodeURIComponent(seed)}`;
}
