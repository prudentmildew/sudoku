# Sudoku Game

A minimal, single-player sudoku game for the browser, built from scratch in TypeScript with no framework. The learning focus is state management without a framework.

## Language

**Board**:
The 81 cells of the grid plus which cells are **Givens**. The single source of truth for the game; everything else about the game is derived from it or lives apart from it.

**Cell**:
One square of the **Board**, identified by a fixed position. Holds either a digit or nothing (**blank**).

**Blank**:
A **Cell** with no digit placed in it. Blank cells are what the player fills; **Givens** are never blank.

**Given**:
A **Cell** digit that comes from the generated puzzle and cannot be edited by the player.

**Player Entry**:
A digit the player places in a blank **Cell**. Editable, and erasable back to blank.

**Move**:
A single change to the **Board**: placing or erasing a digit in one non-**Given** cell.

**Selection**:
The currently focused **Cell**, if any. Purely a player-interaction concern; it never changes the puzzle.

**Conflict**:
Two peer **Cells** sharing the same digit. Derived from the **Board**, never stored.

**Win**:
The condition where every **Cell** is filled and no **Conflict** exists. Derived, never stored.

**Game State**:
The **Board** and nothing else. The part of the program that a **Move** can change.

**UI State**:
Everything about the interaction that is not the **Game State** — today, the **Selection**. Never part of a **Move**, never changes the puzzle.

**Puzzle**:
The starting **Board** produced by generation: its **Givens** and blanks, fixed at birth. A **Seed** determines the **Puzzle** completely — the same **Seed** always yields the same **Puzzle**.

**Seed**:
The identifier a **Puzzle** is generated from. Player-visible and settable: shown in the UI and carried in the **URL**, so a shared **Seed** reproduces the identical **Puzzle** (never the in-progress game).