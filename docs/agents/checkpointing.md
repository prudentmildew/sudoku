# Checkpointing and resumption

Tickets can outlast a single context window. This protocol makes pausing
mid-ticket cheap and resuming in a fresh session lossless.

## Commit cadence

- Commit at every green boundary: a completed red→green cycle, or a finished
  module with the suite green. Never stop a session with more than one
  module's worth of uncommitted work.
- A commit **is** the checkpoint. At any stopping decision, the working tree
  should be clean.

## Stopping triggers

Neither side can read a trustworthy context meter, so triggers are observable,
not numeric:

- **Agent, mandatory stop:** any degradation sign — re-reading something you
  wrote earlier in this session, re-deriving a decision already settled in the
  ticket or spec, losing the thread of a cycle. Stop at the last clean commit,
  post a handoff comment, end the turn.
- **Agent, weigh before starting:** before beginning a new module or file
  cluster in a session that already loaded large docs (spec, research), finish
  the in-flight cycle and consider pausing at the commit boundary instead.
- **User, any time:** saying "checkpoint" means: finish the in-flight cycle,
  commit, post the handoff, stop. Never stop mid-cycle — a red test either
  gets its green, or gets recorded as intentionally red in the handoff.

## Handoff comment (pausing mid-ticket)

When stopping before a ticket closes, post a comment on the ticket:

- Commits landed (hash + one line each), test counts, and verification state
  (suite / typecheck / lint / build).
- The exact remaining scope, citing decisions by ID, naming stub files and
  any gotchas (e.g. "CSS import needs `src/vite-env.d.ts` under tsc").
- What is intentionally **not** in the ticket, so a fresh session doesn't
  scope-creep.

## Resuming in a fresh session

- Read the ticket, its latest progress comment, and `GLOSSARY.md`. Cite
  decisions by ID; do not re-derive them or re-read the full spec.
- Verify state first: run the test suite before touching anything.
- Trust green tests. Never redo, re-derive, or "improve" committed work —
  golden vectors pin the contract, and the tests shout if anything drifts.

## Ticket sizing (prevention)

- Every ticket should end in a verifiable outcome and fit one session.
- If scoping shows it won't, split it into sub-issues along architecture seams
  (e.g. the ADR-0001 core/UI boundary), each independently verifiable, with
  `gh issue create --parent` (see `docs/agents/issue-tracker.md`). Prefer two
  sub-issues over one ticket with a mid-ticket pause.