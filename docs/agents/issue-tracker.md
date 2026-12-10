# Issue tracker: GitHub

Issues and specs for this repo live as GitHub issues. Use the `gh` CLI for all operations.

## Claiming tickets

The **native issue status** — the core Issues REST API — is king. Every issue carries a status (`Backlog`, `Todo`, `In progress`, `In review`, `Done`, `Not planned`, `Duplicate`; API 2026-03-10), and a GitHub workflow mirrors it onto the [Sudoku (Qwen4)](https://github.com/users/prudentmildew/projects/5) board (Todo / In Progress / Done) within ~20s, matching by name. Two rules follow from that mirror:

- Only the three names shared by both vocabularies propagate — `Todo`, `In progress`, `Done`. A status with no same-named board option (e.g. `Backlog`) leaves the board untouched, so never use one when a shared name exists.
- The API spells it `In progress`, the board option reads `In Progress`; the workflow matches them. Use the API's spelling in calls.

When picking up an implementation ticket — in any flow, wayfinding or direct — that is open and labelled `ready-for-agent`, claim it as the session's first write. One PATCH saves status, assignees, and labels together — but `labels` *replaces* the whole set, so read the current labels first and swap `ready-for-agent` → `in-progress`, keeping everything else:

```
gh issue view <n> --json labels --jq '[.labels[].name | select(. != "ready-for-agent")]'
gh api --method PATCH repos/prudentmildew/sudoku-qwen4/issues/<n> \
  -f status='In progress' \
  -f 'assignees[]=prudentmildew' \
  -f 'labels[]=in-progress' \
  -f 'labels[]=<each remaining label from the read>'
```

- `prudentmildew` is the repo owner's login (the authenticated account), so a claimed ticket is assigned to the human while an agent drives it.
- Closing the issue sets status `Done` by itself (`state_reason: completed`), and the board follows.
- A mid-ticket pause (see `docs/agents/checkpointing.md`) keeps everything as-is — the handoff comment carries resumption context.
- Resumption **is** a claim: a fresh session picking up from a handoff comment makes this PATCH its first write, even if an earlier session drove the ticket. Never assume a previous session already did the swap — check the labels.
- The wayfinding **Claim** convention below is this same rule, specialized.

## Conventions

- **Create an issue**: `gh issue create --title "..." --body "..."`. Use a heredoc for multi-line bodies.
- **Read an issue**: `gh issue view <number> --json number,title,body,labels,comments`.
- **List issues**: `gh issue list --state open --json number,title,body,labels,comments --jq '[.[] | {number, title, body, labels: [.labels[].name], comments: [.comments[].body]}]'` with appropriate `--label` and `--state` filters.
- **Make an issue a sub-issue of a parent**: `gh issue create --parent <parent> ...`, or `gh issue edit <parent> --add-sub-issue <child>` afterwards (`gh` 2.94+). Older `gh`: `gh api --method POST repos/<owner>/<repo>/issues/<parent>/sub_issues -F sub_issue_id=<child-db-id>` (database id, as in **Blocking** below). Without sub-issues, put `Part of #<parent>` at the top of the child body.
- **Blocking**: GitHub's **native issue dependencies**, the canonical, UI-visible representation. Add an edge with `gh issue create --blocked-by <n>,<n> ...` or `gh issue edit <child> --add-blocked-by <blocker>` (`gh` 2.94+). Older `gh`: `gh api --method POST repos/<owner>/<repo>/issues/<child>/dependencies/blocked_by -F issue_id=<blocker-db-id>`, where `<blocker-db-id>` is the blocker's numeric **database id** (`gh api repos/<owner>/<repo>/issues/<n> --jq .id`, _not_ the `#number` or `node_id`). Where dependencies aren't available, fall back to a `Blocked by: #<n>, #<n>` line at the top of the child body. A ticket is unblocked when every blocker is closed.
- **Count open blockers**: `gh api repos/<owner>/<repo>/issues/<n> --jq .issue_dependencies_summary.blocked_by` (open blockers only; 0 means startable). `gh issue view <n> --json blockedBy` also lists closed blockers, so filter it: `--jq '[.blockedBy.nodes[] | select(.state == "OPEN")] | length'`.
- **Comment on an issue**: `gh issue comment <number> --body "..."`
- **Apply / remove labels**: `gh issue edit <number> --add-label "..."` / `--remove-label "..."`
- **Close**: post the explanation with `gh issue comment <number> --body "..."`, strip every triage label from the `docs/agents/triage-labels.md` table (`gh issue edit <number> --remove-label <label>` per stale label — a closed ticket keeps domain labels like `spec` only, never `ready-for-agent` or `in-progress`), then `gh issue close <number>`. On an already-closed issue, `gh issue close --comment` drops the comment and still exits 0. The `triage-label-cleanup` workflow (`.github/workflows/triage-label-cleanup.yml`) strips any triage label left on a closed issue as a backstop — do the removal by hand anyway, so the tracker is truthful in the moment, not a minute later.

Infer the repo from `git remote -v`; `gh` does this automatically when run inside a clone.

File issues only into the user's own repo. Never file into `mattpocock/skills` (the repo these skills come from) unless the user owns it. In a fork, `gh` can default to the upstream parent, so before the first `gh issue create` of a session, check the target with `gh repo view --json nameWithOwner` and confirm it with the user if it is not their repo.

## Pull requests as a triage surface

**PRs as a request surface: no.** _(Set to `yes` if this repo treats external PRs as feature requests; `/triage` reads this flag.)_

When set to `yes`, PRs run through the same labels and states as issues, using the `gh pr` equivalents:

- **Read a PR**: `gh pr view <number>`, then `gh pr view <number> --comments` (off a TTY, `--comments` prints only the comments, not the body), and `gh pr diff <number>` for the diff.
- **List external PRs for triage**: `gh api --paginate 'repos/{owner}/{repo}/pulls?state=open' --jq '.[] | select(.author_association | IN("OWNER","MEMBER","COLLABORATOR") | not) | {number, title, author: .user.login, author_association, labels: [.labels[].name]}'`.
- **Comment / label / close**: `gh pr comment`, `gh pr edit --add-label`/`--remove-label`, `gh pr close`.

GitHub shares one number space across issues and PRs, so a bare `#42` may be either: resolve with `gh pr view 42` and fall back to `gh issue view 42`.

## When a skill says "publish to the issue tracker"

Create a GitHub issue.

## When a skill says "fetch the relevant ticket"

Read it as in **Read an issue** above.

## Wayfinding operations

Used by `/wayfinder`. The **map** is a single issue with **child** issues as tickets.

- **Map**: a single issue labelled `wayfinder:map`, holding the Notes / Decisions-so-far / Fog body. `gh issue create --label wayfinder:map`.
- **Child ticket**: an issue linked to the map as a GitHub sub-issue (see **Make an issue a sub-issue of a parent**). Where sub-issues aren't enabled, add the child to a task list in the map body and put `Part of #<map>` at the top of the child body. Labels: `wayfinder:<type>` (`research`/`prototype`/`grilling`/`task`). Once claimed, the ticket is assigned to the driving dev.
- **Blocking**: see **Blocking** under Conventions.
- **Frontier query**: list the map's open sub-issues with no assignee and no open blocker, in map order; the first wins. `gh api --paginate repos/{owner}/{repo}/issues/<map>/sub_issues --jq '.[] | select(.state == "open" and (.assignees | length) == 0 and .issue_dependencies_summary.blocked_by == 0) | "#\(.number) \(.title)"'`. Without sub-issues, read the children from the map's task list instead, and drop any with an assignee or an open issue in its `Blocked by` line.
- **Claim**: `gh issue edit <n> --add-assignee @me`, the session's first write.
- **Resolve**: `gh issue comment <n> --body "<answer>"`, then `gh issue close <n>`, then append a context pointer (gist + link) to the map's Decisions-so-far.
