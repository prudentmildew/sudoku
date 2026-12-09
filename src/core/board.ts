// The single home of raw index access (ADR-0001 / D42). Everything else in
// core/ goes through the accessors defined here; no non-null assertions on
// board reads anywhere in core/.
//
// Indexing contract (D1): the Board is a flat Uint8Array of 81 entries,
// indexed `row * 9 + col`; 0 means Blank, digits 1–9 occupy the rest.
//
// Scaffold (#8): pure index helpers only — board accessors and mutation land
// with the first slice that needs them.

/** The Board is 81 cells: 9 rows × 9 columns. */
export const BOARD_SIZE = 81;

/** Flat index of the Cell at (row, col): `row * 9 + col` (D1). */
export function cellIndex(row: number, col: number): number {
  return row * 9 + col;
}