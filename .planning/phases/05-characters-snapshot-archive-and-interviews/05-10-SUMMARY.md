---
phase: 05-characters-snapshot-archive-and-interviews
plan: 10
subsystem: harness
tags: [router, status, gate-g4, check-foundation, dataviewjs]
requires:
  - "05-01..05-09: cast lib, schemas, templates, checklist, promote/cast.md, snapshot and interview skills"
provides:
  - "router rows and Character creation / As-of procedures in pfs-core.md"
  - "/pfs:status G1-G4 report with canon-query cast hints"
  - "check-foundation cast group and DataviewJS check"
affects:
  - "05-11 UAT"
tech-stack:
  added: []
  patterns: ["one check-foundation group per phase pins skill and artifact contracts"]
key-files:
  created: []
  modified:
    - .claude/rules/pfs-core.md
    - .claude/skills/pfs/skills/status/SKILL.md
    - scripts/check-foundation.mjs
decisions:
  - "The harness purity scan skips .claude/worktrees: git worktree copies are not harness source"
requirements-completed: [CHR-01, CHR-05, CHR-06, CHR-07, CHR-08, CHR-10]
metrics:
  duration: "~6 min"
  completed: 2026-12-12
  tasks: 2
  files: 3
---

# Phase 5 Plan 10: Router, Status and Foundation Checks Summary

The always-loaded router now sends character creation, snapshots, interviews and as-of questions to the Phase 5 work, `/pfs:status` reports G1-G4 with the cast hint lines, and a new `cast` group in check-foundation pins the Phase 5 artifacts.

## Tasks

| Task | Name | Commit | Files |
| ---- | ---- | ------ | ----- |
| 1 | Router rows and procedures; status G4 report | 658d51b | pfs-core.md, status/SKILL.md |
| 2 | check-foundation `cast` group and DataviewJS check | 29a2889 | scripts/check-foundation.mjs |
| - | Deviation: purity scan skips worktrees | b97020e | scripts/check-foundation.mjs |

## Verification

- `npm test`: 430 passed, 0 failed.
- `node scripts/check-foundation.mjs`: 210 passed, 0 failed.
- `node scripts/check-foundation.mjs --only cast,obsidian`: 38 passed, 0 failed.
- `node scripts/sync-types.mjs --check`: in sync.
- `pfs-core.md` is 142 lines; neither it nor the status skill says `G1-G3`.

These are structural checks. The live behavior of the router and status report has not been exercised; 05-11 (UAT) covers it.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Harness purity scan failed on a leftover worktree**
- **Found during:** baseline run before Task 1
- **Issue:** the "name no real series slug" check walked `.claude/worktrees/` and failed on copies of old planning files, which blocked Task 1's verify command.
- **Fix:** added `.claude/worktrees` to that walk's skip list. The worktree itself was not touched.
- **Files modified:** scripts/check-foundation.mjs
- **Commit:** b97020e (committed before Task 1 so its verify could pass)

### Small addition

- In `status/SKILL.md`, a `## Warnings and suggestions` heading was added after the new `## Cast hints (G4)` section, so the existing STRAY/WARN and suggestion text does not read as part of the cast hints.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: .claude/rules/pfs-core.md, .claude/skills/pfs/skills/status/SKILL.md, scripts/check-foundation.mjs
- FOUND: commits b97020e, 658d51b, 29a2889
