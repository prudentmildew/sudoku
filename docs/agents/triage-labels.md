# Triage Labels

The skills speak in terms of five canonical triage roles. This file maps those roles to the actual label strings used in this repo's issue tracker.

| Label in mattpocock/skills | Label in our tracker | Meaning                                  |
| -------------------------- | -------------------- | ---------------------------------------- |
| `needs-triage`             | `needs-triage`       | Maintainer needs to evaluate this issue  |
| `needs-info`               | `needs-info`         | Waiting on reporter for more information |
| `ready-for-agent`          | `ready-for-agent`    | Fully specified, ready for an AFK agent  |
| `ready-for-human`          | `ready-for-human`    | Requires human implementation            |
| `wontfix`                  | `wontfix`            | Will not be actioned                     |
| *(no counterpart)*         | `in-progress`        | Claimed; an agent or human is working it |

When a skill mentions a role (e.g. "apply the AFK-ready triage label"), use the corresponding label string from this table.

`in-progress` is local to this repo (no mattpocock/skills counterpart): it marks a claimed ticket, replacing `ready-for-agent` for the ticket's working life. It mirrors the **Status** field on the [Sudoku (Qwen4)](https://github.com/users/prudentmildew/projects/5) project (Todo / In Progress / Done); a GitHub workflow keeps label and board status in sync in both directions, so tooling only ever needs to touch labels — no project scope required. Claiming mechanics live in `docs/agents/issue-tracker.md` § Claiming tickets.

Edit the "Label in our tracker" column to match whatever vocabulary you actually use.
