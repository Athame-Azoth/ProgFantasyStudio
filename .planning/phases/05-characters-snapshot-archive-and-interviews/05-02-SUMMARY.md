---
phase: 05-characters-snapshot-archive-and-interviews
plan: 02
subsystem: cast-library
tags: [snapshots, as-of, canon-query, tdd]
requires: [scripts/lib/canon.mjs readNote/walkMarkdown]
provides: [scripts/lib/cast.mjs, canon-query snapshot-name, canon-query as-of]
affects: [05-05 (extends cast.mjs), 05-06 (DataviewJS mirror of resolveAsOf), /pfs:snapshot, /pfs:promote baseline, /pfs:interview]
tech-stack:
  added: []
  patterns: [pure lib + thin CLI subcommand, inline tmpVault fixtures, write-once exit 1]
key-files:
  created: [scripts/lib/cast.mjs, scripts/test/cast.test.mjs]
  modified: [scripts/canon-query.mjs]
decisions:
  - "New subcommands live on canon-query.mjs (no new script), so the exact-match permission allowlist is unchanged"
  - "snapshot-name exits 1 (not 2) for a write-once conflict, distinct from usage errors"
  - "Node compares supersedes/character links by basename via linkTarget"
metrics:
  duration: ~15m
  completed: 2026-12-12
  tasks: 2
  files: 3
---

# Phase 5 Plan 02: Snapshot names, revisions and as-of resolution Summary

Tested cast library (`scripts/lib/cast.mjs`) for snapshot filename build/parse (`yn` negative years, `_rN`), revision/supersedes numbering and the D-23 as-of algorithm, exposed as read-only `canon-query snapshot-name` and `canon-query as-of`.

## Tasks

| Task | Name | Commits |
| ---- | ---- | ------- |
| 1 | cast.mjs names, revisions and as-of, test-first | b2feb60 (test), 9fc5808 (feat) |
| 2 | canon-query snapshot-name and as-of subcommands | 6420d98 (test), 09cc51f (feat) |

## What was built

- `scripts/lib/cast.mjs`: exports `TRACKS, charSlug, snapshotFileName, parseSnapshotName, snapshotFolder, nextRevision, linkTarget, cutoffFor, loadCast, resolveAsOf, formatAsOf`. Imports only `node:fs`, `node:path`, `./canon.mjs`; no writes. `resolveAsOf` carries the "Mirrored by the dataviewjs block" comment and follows the plan's eight rules verbatim (superseded excluded by `supersedes` link, not status; head-sheet fallback when its `t_sort` is at or before the cutoff).
- `scripts/canon-query.mjs`: `snapshot-name` (PATH/REVISION/SUPERSEDES; `EXISTS` + `WRITE-ONCE` exit 1 for an existing baseline/actual without `--correction`) and `as-of` (text `ASOF` lines or `--json`). New options `book`, `chapter`, `track`, `realm-tier`, `character`, `correction`; a shared `intOpt` helper rejects non-integers with exit 2. Header usage lines added; existing subcommands unchanged.
- `scripts/test/cast.test.mjs`: 35 tests (27 lib, 8 CLI) with inline fixtures, slug `demo` only.

## Verification

- `node --test scripts/test/cast.test.mjs scripts/test/canon.test.mjs scripts/test/calendar.test.mjs scripts/test/names.test.mjs`: 140 pass, 0 fail
- `npm test`: 350 pass, 0 fail
- `node scripts/check-foundation.mjs --only canon`: 34 passed, 0 failed
- `node scripts/canon-query.mjs as-of --series demo`: exit 2

## Deviations from Plan

None in behavior. Minor additions: `as-of` also rejects a non-integer `--year`/`--day`/`--t-sort`/`--realm-tier` with exit 2 (per the plan's general integer rule), and extra tests cover `--json` and out-of-range `snapshot-name` parts.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: scripts/lib/cast.mjs, scripts/test/cast.test.mjs, scripts/canon-query.mjs
- FOUND commits: b2feb60, 9fc5808, 6420d98, 09cc51f
