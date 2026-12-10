#!/usr/bin/env node
// Export an OpenCode session to docs/transcripts/ as Markdown.
//
// Usage:
//   node scripts/export-transcript.mjs [sessionId]
//   npm run transcript            # same, without an id
//
// Session id resolution order: argument, then $OPENCODE_SESSION_ID, then the
// newest session of the current project (`opencode session list`).
//
// Rendering rules (see docs decision 2026-12-10): user prompts, assistant
// text and reasoning are kept verbatim; tool calls become one-line summaries
// with truncated inputs; tool outputs are dropped; the file is overwritten on
// re-export (one file per session, git keeps the history).

import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const repoRoot = path.resolve(import.meta.dirname, "..");
const outDir = path.join(repoRoot, "docs", "transcripts");

function resolveSessionId() {
  const arg = process.argv[2];
  if (arg) return arg;
  if (process.env.OPENCODE_SESSION_ID) return process.env.OPENCODE_SESSION_ID;
  const list = execFileSync("opencode", ["session", "list"], {
    cwd: repoRoot,
    encoding: "utf8",
  });
  const firstLine = list.split("\n").find((line) => line.trim() !== "");
  if (!firstLine) throw new Error("No sessions found for this project.");
  return firstLine.split("\t")[0].trim();
}

function exportSession(sessionId) {
  const json = execFileSync("opencode", ["session", "export", sessionId], {
    cwd: repoRoot,
    encoding: "utf8",
    maxBuffer: 256 * 1024 * 1024,
  });
  return JSON.parse(json);
}

function slugify(title) {
  const slug = title
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/gu, "-")
    .replaceAll(/(^-|-$)/gu, "")
    .slice(0, 60);
  return slug || "session";
}

const pad2 = (n) => String(n).padStart(2, "0");

function formatDate(ms) {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function oneLine(text, max = 120) {
  const raw = typeof text === "string" ? text : JSON.stringify(text);
  const flat = String(raw ?? "").replaceAll(/\s+/gu, " ").trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
}

function quoteBlock(text) {
  return String(text ?? "")
    .trimEnd()
    .split("\n")
    .map((line) => (line.trim() === "" ? ">" : `> ${line}`))
    .join("\n");
}

function yamlString(value) {
  return `"${String(value ?? "").replaceAll('"', '\\"').replaceAll("\n", " ")}"`;
}

function renderToolPart(part) {
  const input = part.state?.input ?? "";
  const status = part.state?.status ?? "unknown";
  const suffix = status === "completed" ? "" : ` _(${status})_`;
  return `🔧 \`${part.name ?? "tool"}\` \`${oneLine(input)}\`${suffix}`;
}

function renderMessage(message) {
  if (message.type === "user") {
    const lines = [`## 🧑 User`, "", message.text?.trim() || "_(empty)_"];
    const files = message.files ?? [];
    if (files.length > 0) {
      lines.push("", `_(attached: ${files.length} file(s))_`);
    }
    return lines.join("\n");
  }
  // Non-assistant messages (idle/summary markers) carry nothing to transcribe.
  if (message.type !== "assistant") return null;

  const lines = [`## 🤖 Assistant`];
  const parts = message.content ?? [];
  if (parts.length === 0) return null;

  for (const part of parts) {
    if (part.type === "reasoning" && part.text?.trim()) {
      lines.push("", "**Thinking**", "", quoteBlock(part.text));
    } else if (part.type === "text" && part.text?.trim()) {
      lines.push("", part.text.trim());
    } else if (part.type === "tool") {
      lines.push("", renderToolPart(part));
    } else if (part.type) {
      // e.g. patch — kept as a marker only
      lines.push("", `▸ _(${part.type})_`);
    }
  }
  return lines.length > 1 ? lines.join("\n") : null;
}

function renderTranscript(data) {
  const { info, messages } = data;
  const model = info.model
    ? `${info.model.providerID ?? ""}/${info.model.id ?? ""}`.replace(/^\//u, "")
    : "";
  const frontmatter = [
    "---",
    `title: ${yamlString(info.title)}`,
    `session: ${info.id}`,
    `date: ${formatDate(info.time?.created ?? Date.now())}`,
    model ? `model: ${yamlString(model)}` : null,
    info.agent ? `agent: ${yamlString(info.agent)}` : null,
    "---",
  ]
    .filter((line) => line !== null)
    .join("\n");

  const body = messages
    .map((message) => renderMessage(message))
    .filter((block) => block !== null)
    .join("\n\n---\n\n");

  return `${frontmatter}\n\n# ${info.title ?? "Untitled session"}\n\n${body}\n`;
}

function main() {
  const sessionId = resolveSessionId();
  const data = exportSession(sessionId);
  const markdown = renderTranscript(data);

  const date = formatDate(data.info.time?.created ?? Date.now());
  const shortId = sessionId.slice(-8);
  const fileName = `${date}-${slugify(data.info.title ?? "session")}-${shortId}.md`;

  mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, fileName);
  writeFileSync(outPath, markdown, "utf8");
  console.log(`Wrote ${path.relative(repoRoot, outPath)} (${markdown.length} bytes)`);
}

main();