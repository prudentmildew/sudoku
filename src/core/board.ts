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

/** One side of the grid: rows and columns run 0–GRID_SIZE - 1 (D1). */
export const GRID_SIZE = 9;

/** Flat index of the Cell at (row, col): `row * 9 + col` (D1). */
export function cellIndex(row: number, col: number): number {
  return row * GRID_SIZE + col;
}

/**
 * The digit at a Cell: 0 for Blank, 1–9 otherwise (D1). The single home of
 * raw index reads (D42): under `noUncheckedIndexedAccess` every direct
 * `board[i]` is `number | undefined`, so core/ reads through here and never
 * uses non-null assertions on board reads.
 */
export function getCell(board: Uint8Array, index: number): number {
  return board[index] ?? 0;
}

/**
 * Writes a digit to a Cell in place. In-place mutation is for solver and
 * generator working grids only; Game State transitions stay copy-on-write
 * (D5) and never touch a live Board this way.
 */
export function setCell(board: Uint8Array, index: number, digit: number): void {
  board[index] = digit;
}

/** The row (0–8) of a flat Cell index. */
export function rowOf(index: number): number {
  return Math.floor(index / GRID_SIZE);
}

/** The column (0–8) of a flat Cell index. */
export function colOf(index: number): number {
  return index % GRID_SIZE;
}

/** The 3×3 box (0–8) of a flat Cell index: `floor(row/3) * 3 + floor(col/3)`. */
export function boxOf(index: number): number {
  return Math.floor(rowOf(index) / 3) * 3 + Math.floor(colOf(index) / 3);
}

// The 20 peers of every Cell, precomputed once at module load so hot loops
// never do index arithmetic (research: units/peers model). Peers are the
// Cells sharing a row, column, or box — the rule is "no two peers share a
// digit" (GLOSSARY: Conflict).
const PEERS: readonly (readonly number[])[] = buildPeers();

function buildPeers(): (readonly number[])[] {
  const peers: number[][] = [];
  for (let i = 0; i < BOARD_SIZE; i++) {
    const row = rowOf(i);
    const col = colOf(i);
    const box = boxOf(i);
    const peerSet = new Set<number>();
    for (let j = 0; j < BOARD_SIZE; j++) {
      if (j !== i && (rowOf(j) === row || colOf(j) === col || boxOf(j) === box)) {
        peerSet.add(j);
      }
    }
    peers.push([...peerSet]);
  }
  return peers;
}

/** The 20 Cells sharing a row, column, or box with the given Cell. */
export function peersOf(index: number): readonly number[] {
  return PEERS[index] ?? [];
}