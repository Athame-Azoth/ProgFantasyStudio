---
phase: 02-dialogue-protocol-and-canon-pipeline
plan: 04
subsystem: canon-pipeline
tags: [hooks, session-start, context-injection, permissions, node]
requires:
  - "02-02 scripts/lib/canon.mjs (readActive, loadSeries, seriesSummary, formatStatusLine, listOpenQuestions, parseRuling)"
provides:
  - "scripts/lib/session-context.mjs: buildSessionContext(root, { source, maxChars }), NO_ACTIVE_MESSAGE"
  - "scripts/session-start.mjs: exec-form SessionStart hook, read-only, always exit 0"
  - ".claude/settings.json: SessionStart hook (startup|resume|clear|compact|fork) + permissions.allow Bash(node scripts/canon-query.mjs *)"
affects: [02-06 promote skill, 02-07 status, pfs-core.md first-reply status line]
tech-stack:
  added: []
  patterns: ["hook builds text in a pure-ish lib, thin exec-form entry emits JSON", "length budget enforced by dropping entries from the longest list first"]
key-files:
  created: [scripts/lib/session-context.mjs, scripts/session-start.mjs, scripts/test/session-start.test.mjs]
  modified: [.claude/settings.json]
decisions:
  - "Missing or empty STATE fields (phase, tone, heat, primary_axis, gate_g1..g6, display_name, logline) print as `unset`"
  - "The Open questions line is always present; with zero questions it reads `Open questions (0): none`"
  - "Logline is cut at 200 chars, titles, display name and questions at 80"
metrics:
  duration: "~10 min"
  completed: 2026-12-11
---

# Phase 2 Plan 04: SessionStart context hook Summary

The SessionStart hook now injects the active series context at startup, resume, clear, compact and fork. The injection holds a ready-made D-14 `Status line:`, a STATE summary, open questions, the five newest decisions, up to eight rejected or parked decision titles (CAN-05), and unpromoted proposal counts per session. It stays under 8,000 chars even with 500 decisions. With no active series, a bad slug, malformed stdin or an internal error, it falls back to a one-line message and exits 0. `.claude/settings.json` registers the hook in exec form and adds exactly one permission rule, `Bash(node scripts/canon-query.mjs *)` (D-27).

## Tasks

| Task | Name | Commits |
|------|------|---------|
| 1 | buildSessionContext library and session-start hook (TDD) | 0aa4d7f (RED), f4395dc (GREEN) |
| 2 | Register SessionStart hook and narrow permission rule | fd929ea |

## Verification

- `node --test scripts/test/session-start.test.mjs`: 8 pass, 0 fail
- `npm test`: 161 pass, 0 fail
- `node scripts/check-foundation.mjs`: 99 passed, 0 failed
- Real vault: `echo '{"source":"compact"}' | node scripts/session-start.mjs` prints `PFS: no active series (series/ACTIVE.md empty or missing).`, exit 0
- The plan's settings.json one-liner prints `ok`. `grep -c "Bash(" .claude/settings.json` = 1. PostToolUse entries are unchanged.
- No `writeFile|appendFile|mkdirSync` in the hook or the lib

## Deviations from Plan

None. Minor choices within the spec are listed under decisions in the frontmatter: `unset` for missing fields, an Open questions line that is always present, and the 200-char logline cut.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: scripts/lib/session-context.mjs, scripts/session-start.mjs, scripts/test/session-start.test.mjs, .claude/settings.json
- FOUND commits: 0aa4d7f, f4395dc, fd929ea
