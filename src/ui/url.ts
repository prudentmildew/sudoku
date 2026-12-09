// URL/history surface (D24–D30): `?seed=` is the shareable surface; the URL
// is the canonical "where am I" pointer (D29) — replaceState for seedless
// cold loads, pushState for user-initiated games, popstate regenerates a
// fresh board from whatever Seed the URL holds.
//
// Scaffold (#8): the seed ↔ URL surface lands with the seed/lifecycle slice.

/** Placeholder until the seed slice reads `?seed=` from the URL (D24–D29). */
export function readSeedFromUrl(): never {
  throw new Error('readSeedFromUrl: not implemented yet (scaffold #8)');
}