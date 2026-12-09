// Rendering (D32–D39): a last-rendered snapshot diffed cell-by-cell, split
// into a pure computeUpdates(prevRendered, nextBoard, selection, conflicts)
// plus a thin imperative applyUpdates (D38). One subscription feeds the
// pipeline; Selection changes are view-local (D39).
//
// computeUpdates is pure and gets tested without any DOM; applyUpdates is
// trivial glue and deliberately untested.
//
// Scaffold (#8): the render pipeline lands with the rendering slice.

/** Placeholder until the rendering slice wires computeUpdates/applyUpdates (D32, D38). */
export function render(): never {
  throw new Error('render: not implemented yet (scaffold #8)');
}