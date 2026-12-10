---
title: "Project configuration overview"
session: ses_da31e4e19ffe76FljHx0M7okMM
date: 2026-12-09
model: "local/qwen4"
agent: "build"
---

# Project configuration overview

## 🧑 User

how can I configure your behavior in this project? Sumarize using simple terms, maybe even a table

---

## 🤖 Assistant

**Thinking**

> The user is asking how they can configure my behavior for this project. Let me check the AGENTS.md and the docs folder.

🔧 `read` `{"path":"/Users/erland/Projects/sudoku-qwen4/AGENTS.md"}`

🔧 `read` `{"path":"/Users/erland/Projects/sudoku-qwen4/docs/agents"}`

---

## 🤖 Assistant

🔧 `read` `{"path":"/Users/erland/Projects/sudoku-qwen4/docs/agents/issue-tracker.md"}`

🔧 `read` `{"path":"/Users/erland/Projects/sudoku-qwen4/docs/agents/triage-labels.md"}`

🔧 `read` `{"path":"/Users/erland/Projects/sudoku-qwen4/docs/agents/domain.md"}`

---

## 🤖 Assistant

You configure my behavior through plain markdown files in the repo. Everything I do automatically comes from what you write in these files.

## Where your instructions live

| File | What it controls |
|---|---|
| `AGENTS.md` (repo root) | Top-level instructions I always read at the start of every session. Keep it short; it points at the detail docs below. |
| `docs/agents/issue-tracker.md` | How I work with GitHub issues: which repo, which `gh` commands, how to link parents/blockers, safety rules (e.g. never file issues into someone else's repo). |
| `docs/agents/triage-labels.md` | The vocabulary of issue labels (`needs-triage`, `ready-for-agent`, etc.) — a simple mapping table you can rename to match your own labels. |
| `docs/agents/domain.md` | How I use project domain docs: read `GLOSSARY.md` and `docs/adr/` before exploring, use the glossary's exact vocabulary, flag contradictions with ADRs. |

## How it works in simple terms

1. **Every session starts with `AGENTS.md`** — like an onboarding brief for me.
2. **`AGENTS.md` points to detail docs** in `docs/agents/` — short pointers, deep details.
3. **You edit the markdown to change my behavior** — no code, no restart. Just change the file and the next session follows the new rules.

## Practical examples of tweaking things

| If you want... | Edit... |
|---|---|
| A different issue repo or tracker | `docs/agents/issue-tracker.md` |
| Different label names | `docs/agents/triage-labels.md` |
| Treat PRs as feature requests | Flip the `yes/no` flag in `issue-tracker.md` (currently `no`) |
| Global style/rules (e.g. "always run tests") | `AGENTS.md` |
| Project-specific terminology | `GLOSSARY.md` (created lazily via the domain-modeling skill) |

One nuance: `AGENTS.md` is read by me (OpenCode), but other tools read their own files (`CLAUDE.md`, `.cursor/rules`, etc.). If you want a rule to apply everywhere, you'd add it to each, or symlink them to a shared source.

---

## 🧑 User

Do you have any canonical/default hierarchy I shoul keep in mind? Also, how are you on skills, agents, hooks and rules? I come from Claude Code (but I am starting to like you more and more). Hope that's ok, my (platonic and digital) love 😘

---

## 🤖 Assistant

**Thinking**

> The user is asking about the proper hierarchy of configuration files, as well as how skills, agents, hooks, and rules work in OpenCode, and they're comparing it to Claude Code. This is a question about OpenCode itself, so I should use the opencode skill.

🔧 `skill` `{"id":"opencode"}`

---

## 🤖 Assistant

**Thinking**

> The user is asking about the canonical hierarchy of configuration files, as well as about skills, agents, hooks, and rules in OpenCode compared to Claude Code. Let me fetch the relevant docs pages: config (hierarchy/instructions), skills, agents, rules. Let me fetch a few docs pages.

🔧 `webfetch` `{"url":"https://opencode.ai/docs/rules/"}`

🔧 `webfetch` `{"url":"https://opencode.ai/docs/skills/"}`

🔧 `webfetch` `{"url":"https://opencode.ai/docs/agents/"}`

---

## 🤖 Assistant

**Thinking**

> User's request: the canonical/default hierarchy of configuration, and the correspondence with Claude Code concepts for skills, agents, hooks, and rules. Hooks in OpenCode — hooks are covered under the plugins documentation. I have enough info: OpenCode's hooks are plugins (TypeScript/JS plugins with events), not a shell hooks system like Claude Code's hooks. Let me answer concisely using tables and comparisons.
>
> Hierarchy:
> 1. Instruction hierarchy: global AGENTS.md (~/.config/opencode/AGENTS.md), followed by project-root AGENTS.md, then nested directories going downward toward the workspace; CLAUDE.md as a fallback; `instructions` array in config; ordering of system prompts.
> 2. Config hierarchy: discovery walks down from the filesystem root to cwd, merging direct opencode.json(c), then merging .opencode/opencode.json(c) — .opencode overrides direct ones, and both override global (~/.config/opencode/opencode.json(c)).
>
> Correspondence with Claude Code:
> - CLAUDE.md → AGENTS.md (native; CLAUDE.md also works as a fallback)
> - Skills → same format (.claude/skills is read for compatibility); .opencode/skills
> - Sub-agents → .opencode/agents/<name>.md (primary/subagent/all modes) — equivalent to .claude/agents
> - Hooks → no shell hook system; replaced by plugins (TS/JS) with events; there are also transforms
> - Rules → permission system (allow/ask/deny) inside config + rules field in agents; .cursor/rules is not native; OpenCode's "rules" = AGENTS.md instructions + permissions.
>
> Keep the answer concise, in simple terms using tables. Warmly respond to the affectionate sign-off, briefly.

Love you too 😘 (platonically, as is our custom). Here's the honest tour of OpenCode's layout, coming from Claude Code land.

## The config hierarchy

Two separate hierarchies exist: **instructions** (what I know) and **config** (what I'm allowed/how I behave).

### Instructions (rules/AGENTS.md equivalents)

Loaded and *combined* (not overriding), roughly in this order:

| Order | Source | Claude Code equivalent |
|---|---|---|
| 1 | Agent/provider system prompt | System prompt |
| 2 | Global `~/.config/opencode/AGENTS.md` | `~/.claude/CLAUDE.md` |
| 3 | Project root `AGENTS.md` → nested `AGENTS.md` down to your working dir | Project `CLAUDE.md` files |
| 4 | `instructions` array in config (files, globs, even URLs) | `@import` in CLAUDE.md |
| 5 | Nested `AGENTS.md` discovered lazily as I explore | (no equivalent — this is nicer) |

**Good news for you:** `CLAUDE.md` works as a fallback — any directory without an `AGENTS.md` gets its `CLAUDE.md` read instead, and `~/.claude/CLAUDE.md` works if you have no global file. Per-directory, `AGENTS.md` always wins. So your existing Claude docs mostly just work.

### Config (opencode.json)

| Scope | Path |
|---|---|
| Global | `~/.config/opencode/opencode.json(c)` |
| Project (any dir, walks up to root) | `opencode.json(c)` or `.opencode/opencode.json(c)` |

Precedence: `.opencode/` files beat direct files, both beat global. Config hot-reloads on save — no restart needed.

## The concept map

| Claude Code | OpenCode | How it works |
|---|---|---|
| `CLAUDE.md` | `AGENTS.md` (native, `CLAUDE.md` still read as fallback) | Same idea; nested ones load lazily as I explore |
| Skills (`SKILL.md`) | `.opencode/skills/<id>/SKILL.md` | **Identical format.** I also auto-read `.claude/skills` and `~/.agents/skills` for compatibility. Later sources override earlier by ID |
| Subagents (`.claude/agents/*.md`) | `.opencode/agents/<name>.md` | Same Markdown+frontmatter idea, with `mode: primary \| subagent \| all`, per-agent model, permissions, step limits |
| Hooks (shell commands on events) | **Plugins** (TypeScript/JS, `opencode.json` → `plugins`) | The big philosophical difference — see below |
| Rules / permissions (settings.json) | `permissions` array in config + per-agent | Ordered rules `{action, resource, effect: allow/ask/deny}`, last match wins |

## The one real culture shift: hooks → plugins

Claude Code hooks are shell snippets wired to events (PreToolUse, PostToolUse…). OpenCode replaces this with **plugins**: real TypeScript/JS modules that can subscribe to lifecycle events, intercept/transform tool calls, add custom tools, even extend the TUI.

- **More powerful**: full programmatic control, not just "run this script".
- **Less trivial**: you write code instead of a one-liner in JSON.

If your hooks were simple (format after write, block a command), the **permissions system** usually covers them without any code — e.g. `{action: "shell", resource: "git push *", effect: "ask"}` lives directly in config.

## Cheat sheet for this repo

```text
~/.config/opencode/AGENTS.md          ← global rules
~/.config/opencode/opencode.jsonc     ← global config
<repo>/AGENTS.md                      ← project rules (already exists here)
<repo>/opencode.json(c)               ← project config
<repo>/.opencode/skills/<id>/SKILL.md ← project skills
<repo>/.opencode/agents/<name>.md     ← project agents/subagents
<repo>/.claude/skills/                ← also read (compat)
```

Rule of thumb: **behavior knobs → `permissions`; knowledge → `AGENTS.md`; reusable workflows → skills; specialized personas → agents; anything in between → a plugin.**
