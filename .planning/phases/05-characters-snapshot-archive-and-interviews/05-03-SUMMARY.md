---
phase: 05-characters-snapshot-archive-and-interviews
plan: 03
subsystem: hooks
tags: [hooks, pretooluse, snapshots, write-once, CHR-03]
requires: []
provides:
  - "PreToolUse write-once guard for baseline/actual snapshots (scripts/guard-snapshot.mjs)"
  - "check-foundation hooks-group pin for the PreToolUse entry"
affects:
  - "05-08 snapshot skill and 05-09 promote skill (document the _rN correction trade-off)"
tech-stack:
  added: []
  patterns: ["exec-form PreToolUse hook that fails open (no output = allow)"]
key-files:
  created:
    - scripts/guard-snapshot.mjs
  modified:
    - scripts/test/hook.test.mjs
    - .claude/settings.json
    - scripts/check-foundation.mjs
key-decisions:
  - "Guard keys on frontmatter (type: snapshot, track: baseline|actual) of the existing file on disk, not on the filename, so new _rN corrections and planned snapshots pass"
  - "Guard fails open on any error or malformed input, so it can never block unrelated tools"
requirements-completed: [CHR-03]
metrics:
  duration: "~10 min"
  completed: 2026-12-12
---

# Phase 5 Plan 03: Snapshot write-once guard Summary

A narrow exec-form PreToolUse hook (`scripts/guard-snapshot.mjs`) denies Write/Edit/MultiEdit on an existing `series/` baseline or actual snapshot. The deny reason points to an `_rN` correction made with `canon-query.mjs snapshot-name --correction`. The hook is registered in `.claude/settings.json` and pinned by check-foundation.

## Tasks

| Task | Name | Commits | Files |
| ---- | ---- | ------- | ----- |
| 1 | guard-snapshot.mjs with hook tests (TDD) | 85dc844 (RED), 2722822 (GREEN) | scripts/test/hook.test.mjs, scripts/guard-snapshot.mjs |
| 2 | Register PreToolUse hook, pin in check-foundation | e0a429f | .claude/settings.json, scripts/check-foundation.mjs |

## Verification

- `node --test scripts/test/hook.test.mjs`: 21/21 pass (11 new guard tests: deny on Write/Edit/MultiEdit of baseline/actual; silent for a new `_r2` path, a planned snapshot, a head sheet, a snapshot outside `series/`, Read, a path outside the project, malformed stdin, and missing tool_input)
- `npm test`: 326/326 pass
- `node scripts/check-foundation.mjs --only hooks,canon`: 41 passed, 0 failed, including `PASS [hooks] .claude/settings.json PreToolUse Write|Edit|MultiEdit runs guard-snapshot.mjs (exec form)`
- `node scripts/check-foundation.mjs`: 183 passed, 0 failed, exit 0
- Permissions, SessionStart, PostToolUse, outputStyle and enabledPlugins in settings.json are unchanged

## Deviations from Plan

None. Notes:
- I added one test beyond the behavior list (missing `tool_input` gives silence).
- `node --test scripts/test/` (a bare directory argument) fails on Node 24.6 with MODULE_NOT_FOUND. This was already the case before this plan, so I ran the suite with the glob form `npm test` (`node --test "scripts/test/*.test.mjs"`).

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: scripts/guard-snapshot.mjs
- FOUND: 85dc844, 2722822, e0a429f
