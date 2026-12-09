// Recursive backtracking solver (D13–D14): 9-bit used-digit masks per row,
// column, and box; MRV branching; a solution-counting variant that stops at 2
// for uniqueness checks (D16). DLX/exact cover is ruled out as overkill.
//
// Scaffold (#8): types only; the solver lands with the generator slice.

import type { CellIndex } from './rules';

/** A grid position the solver may fill or clear. */
export type Candidate = {
  readonly index: CellIndex;
  readonly digit: number;
};