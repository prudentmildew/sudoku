// Derived predicates — computed, never stored (D11–D12).
//
// - findConflicts(board): the set of Cell indices sharing a digit with a peer.
// - isWin(board): every Cell filled and no Conflict.
//
// Scaffold (#8): types only; implementations land with the slices that use
// them. Stub modules export their own types — no barrel files (D43).

/** A Cell position as a flat Board index (0–80). */
export type CellIndex = number;

/** The set of Cell indices in Conflict (D11). */
export type ConflictSet = ReadonlySet<CellIndex>;