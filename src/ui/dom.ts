// Cell construction (D31–D36): 81 real <button>s built once at startup,
// roving tabindex with real DOM focus (D33), aria-labels (D34), is-conflict
// class diffing (D36). Givens stay enabled — the DOM never lies about
// interactivity (D35).
//
// Scaffold (#8): cell construction lands with the rendering slice.

/** Placeholder until the rendering slice builds the 81 Cells (D31–D36). */
export function buildCells(): never {
  throw new Error('buildCells: not implemented yet (scaffold #8)');
}