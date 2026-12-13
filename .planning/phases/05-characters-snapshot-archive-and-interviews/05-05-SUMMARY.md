---
phase: 05-characters-snapshot-archive-and-interviews
plan: 05
subsystem: cast-library
tags: [cast, snapshots, sync, canon-query, tdd]
requires:
  - "05-02: scripts/lib/cast.mjs (linkTarget, loadCast, resolveAsOf)"
provides:
  - "headSync, mirrorReport, castHints, openQuestionsDrift, loadFactions, formatCast in scripts/lib/cast.mjs"
  - "canon-query cast --series <slug> [--json]"
affects:
  - "/pfs:snapshot (SYNC lines), /pfs:promote (MIRROR lines), /pfs:status G4 (BASELINE, COUNT, DRIFT)"
tech-stack:
  added: []
  patterns: ["one shared snapshot-rank helper (snapRank/isNewer) used by resolveAsOf and headSync"]
key-files:
  created: []
  modified:
    - scripts/lib/cast.mjs
    - scripts/canon-query.mjs
    - scripts/test/cast.test.mjs
decisions:
  - "Snapshot rank (later t_sort, then actual over baseline, then higher revision) lives in one internal isNewer helper shared by resolveAsOf and headSync"
  - "headSync prints a missing head value as null in SYNC key lines (e.g. `stat_str null != 12`)"
metrics:
  duration: "~20 min"
  completed: 2026-12-12
---

# Phase 5 Plan 05: Head-sheet sync, mirrors, hints and drift Summary

The cast library now has tested helpers for the D-02 head-sheet sync rule, the D-18 BASELINE hint, the D-25 relationship mirror report, the D-17 cast count hints and the STATE `open_questions` drift check. `canon-query cast` exposes all of them as SYNC/BASELINE/MIRROR/OK/COUNT/DRIFT lines (or `--json`), and always exits 0.

## Tasks

| Task | Name | Commits |
| ---- | ---- | ------- |
| 1 | headSync and BASELINE findings, test-first | 5287232 (RED), 89b4ebc (GREEN) |
| 2 | Mirrors, hints, drift and the cast subcommand | 02602cb (RED), 3090536 (GREEN) |

## What was built

- `SNAPSHOT_OWNED_KEYS` plus dynamic `stat_*` comparison. `headSync` only looks at canon baseline/actual snapshots with an integer `t_sort` that nothing supersedes. A stale or missing `as_of` gives one SYNC line and skips the key comparison. Relationship, wants and voice keys are never compared, and planned snapshots or backfilled older actuals never count as newest.
- `MIRROR_FIELDS`, `mirrorReport`: reports one-sided allies/rivals/enemies/family/bonds links between canon characters. `mentors` and links to unknown characters are ignored.
- `loadFactions`: canon factions under `series/<slug>`, skipping sessions, decisions and parking.
- `castHints`: counts full, line and non-MC full sheets. A faction counts as having cast when some character links it through `faction`, `organization` or `affiliations`.
- `openQuestionsDrift`, `formatCast`, plus the CLI `cast` subcommand and its header usage line.

## Verification

- `npm test`: 403/403 pass (cast.test.mjs gained 13 headSync/key tests and 15 mirror/hints/drift/CLI tests)
- `node scripts/check-foundation.mjs`: 183 passed, 0 failed
- `node scripts/canon-query.mjs cast --series apecore`: exit 0, prints `OK head sheets in sync` and `COUNT full=0 line=0 non-mc-full=0 factions-with-cast=0/0`

## Deviations from Plan

None in the plan itself. One process note: an early Bash call included a stray `python -` that hung waiting on stdin and was moved to the background before its edits ran. Those edits were redone with the Edit tool, and the test file was checked for a duplicate late append before each commit (none found). The hung process could not be killed from this agent because the permission classifier blocked it, so it may still be running.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: scripts/lib/cast.mjs exports SNAPSHOT_OWNED_KEYS, headSync, MIRROR_FIELDS, mirrorReport, castHints, openQuestionsDrift, loadFactions, formatCast
- FOUND: commits 5287232, 89b4ebc, 02602cb, 3090536
