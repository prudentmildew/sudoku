// Derived predicates — computed, never stored (D11–D12).
//
// - findConflicts(board): the set of Cell indices sharing a digit with a peer.
// - isWin(board): every Cell filled and no Conflict.
//
// Both are pure functions of the Board: the view runs them on demand (D11),
// and no memoization — an 81-cell scan is cheap. DOM-free per ADR-0001.

import { BOARD_SIZE, getCell, peersOf } from './board';

/** A Cell position as a flat Board index (0–80). */
export type CellIndex = number;

/** The set of Cell indices in Conflict (D11). */
export type ConflictSet = ReadonlySet<CellIndex>;

/**
 * The Conflict set of a Board (D11): every Cell that shares its digit with
 * any of its 20 peers (row, column, or box — GLOSSARY: Conflict). Both cells
 * of a duplicated pair land in the set, so highlighting never has to guess
 * which of two peers is "the" offender (D36).
 */
export function findConflicts(board: Uint8Array): ConflictSet {
  const conflicts = new Set<CellIndex>();
  for (let i = 0; i < BOARD_SIZE; i++) {
    const digit = getCell(board, i);
    if (digit === 0) continue;
    for (const peer of peersOf(i)) {
      if (getCell(board, peer) === digit) {
        conflicts.add(i);
        conflicts.add(peer);
        break;
      }
    }
  }
  return conflicts;
}

/**
 * Win is derived (D12): every Cell filled and no Conflict. The generator's
 * solution is not kept — a filled, conflict-free Board is sufficient, because
 * every Puzzle is unique by construction (D16).
 */
export function isWin(board: Uint8Array): boolean {
  for (let i = 0; i < BOARD_SIZE; i++) {
    if (getCell(board, i) === 0) return false;
  }
  return findConflicts(board).size === 0;
}
