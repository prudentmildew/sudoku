// Browser entry point (D41). ui/ → core/ is the only public direction (D43,
// ADR-0001); DOM access lives only here.
//
// Scaffold (#8): slice 1 wires seed → Puzzle → visible board in main().

import { BOARD_SIZE } from '../core/board';

export function main(): void {
  // Placeholder until slice 1 (#9) builds the board and seed strip.
  console.info(`sudoku scaffold ready: ${BOARD_SIZE} cells`);
}

main();