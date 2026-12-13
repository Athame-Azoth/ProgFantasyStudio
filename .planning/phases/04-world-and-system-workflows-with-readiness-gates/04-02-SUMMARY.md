---
phase: 04-world-and-system-workflows-with-readiness-gates
plan: 02
subsystem: readiness
tags: [readiness, gates, cli, tdd]
requires: [scripts/lib/canon.mjs, scripts/lib/facets.mjs]
provides: [scripts/lib/readiness.mjs, scripts/readiness.mjs]
affects: [/pfs:status gate report, /pfs:worldbuild stage choice, /pfs:promote gate passes]
tech-stack:
  added: []
  patterns: [pure lib + thin parseArgs CLI, inline tmpVault fixtures, exact allow-list pin in check-foundation]
key-files:
  created: [scripts/lib/readiness.mjs, scripts/readiness.mjs, scripts/test/readiness.test.mjs]
  modified: [.claude/settings.json, scripts/check-foundation.mjs]
decisions:
  - "readiness.mjs is a standalone CLI (not a canon-query subcommand); G1-G6 handled generically"
  - "gate_waived is parsed with parseFacetList (array or comma string, drops empty/unset)"
  - "A STRAY row is emitted per (ID, note) pair, so one bad ID on two notes yields two lines"
requirements: [TLS-04, WLD-05]
metrics:
  duration: ~15m
  completed: 2026-12-12
  tasks: 2
  files: 5
---

# Phase 4 Plan 02: Readiness rollup library and CLI Summary

`node scripts/readiness.mjs` rolls up checklist coverage per gate G1-G3 (or any of G1-G6 via `--gate`) from `covers` on `status: canon` notes only. It prints COVERED/WAIVED/MISSING lines by stable item ID, plus STRAY, READY and WARN lines. `--stages` gives per-stage world and system progress and the NEXT stage of each. Claude can run it without a permission prompt.

## What was built

- `scripts/lib/readiness.mjs`: exports `ID_RE, GATE_LABELS, WORLD_STAGES, SYSTEM_STAGES, parseChecklist, loadGateItems, collectCoverage, rollup, stageProgress, formatReport, formatStages`. It imports only `node:fs`, `node:path`, `./canon.mjs` and `./facets.mjs`, and it is read-only.
- `scripts/readiness.mjs`: CLI with `--series`, `--gate`, `--stages`, `--json` and `--root`. Without `--series` it falls back to the active series, and prints `No active series.` when there is none. A bad slug, missing folder, bad gate or unknown flag exits 2.
- `scripts/test/readiness.test.mjs`: 25 tests (unit and CLI), all fixtures inline.
- `.claude/settings.json`: the allow list now has exactly `canon-query.mjs *` and `readiness.mjs *`. Check 3 in check-foundation pins both, and check 1 lists the three new files.

## Commits

| Task | Commit | Message |
|---|---|---|
| 1 (RED) | 27b58e3 | test(04-02): add failing tests for readiness rollup |
| 1 (GREEN) | e9a6490 | feat(04-02): implement readiness rollup library and CLI |
| 2 | 290b775 | chore(04-02): allow readiness.mjs without a prompt and pin the allow list |

## Verification

- `node --test scripts/test/readiness.test.mjs`: 25/25 pass
- `npm test`: 253 pass, 0 fail
- `node scripts/check-foundation.mjs --only canon,hooks`: 39 passed, 0 failed; the full run exits 0
- `node scripts/readiness.mjs --gate G9`: exit 2
- On the real vault, the active series reports G1 0/9, G2 0/26, G3 0/4. `core-world.md` does not exist yet (plan 04-04), so G1 currently holds only facet items.

## Deviations from Plan

None. The plan was executed exactly as written.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: scripts/lib/readiness.mjs, scripts/readiness.mjs, scripts/test/readiness.test.mjs
- FOUND commits: 27b58e3, e9a6490, 290b775
