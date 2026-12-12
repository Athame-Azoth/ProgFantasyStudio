---
phase: 02-dialogue-protocol-and-canon-pipeline
plan: 05
subsystem: series-skeleton
tags: [new-series, skeleton, active-series, parking, bases]
requires: [02-01, 02-03, 02-04]
provides:
  - _studio/skeleton/SKELETON.md (fenced STATE/CLAUDE/PARKING bodies + folder list)
  - series/ACTIVE.md active-series pointer
  - real /pfs:new-series workflow
affects: [02-06 promote, 02-07, 02-08, SessionStart hook]
tech-stack:
  added: []
  patterns: [schema-style skeleton doc with four-backtick fenced file bodies, "{{placeholder}} substitution by Claude then Write"]
key-files:
  created:
    - _studio/skeleton/SKELETON.md
    - series/ACTIVE.md
    - scripts/test/skeleton.test.mjs
  modified:
    - series/SERIES-INDEX.md
    - .claude/skills/pfs/skills/new-series/SKILL.md
decisions:
  - "Skeleton is one type: schema doc (schema_for: skeleton) with fenced bodies, so no live CLAUDE.md or template note exists under _studio/"
  - "Per-series parking index is a frontmatter-free PARKING.md with a Bases block filtered by file.inFolder + type == parking, no sort key"
metrics:
  duration: ~10min
  completed: 2026-12-11
  tasks: 2
  files: 5
---

# Phase 2 Plan 05: /pfs:new-series and series skeleton Summary

`/pfs:new-series` now asks only for title/slug/logline, substitutes them into the fenced bodies of `_studio/skeleton/SKELETON.md` (lint-clean canon STATE.md with `unset` facets/tone/heat, a short series CLAUDE.md, a Bases parking index), writes them with Write, and sets `series/ACTIVE.md`.

## Tasks

| Task | Name | Commits |
|------|------|---------|
| 1 | SKELETON.md with fenced file bodies, and its test (TDD) | 4bd138f (RED), 4751f97 (GREEN) |
| 2 | series/ACTIVE.md, SERIES-INDEX update, real /pfs:new-series skill | 2ffb6f0 |

## Verification

- `node --test scripts/test/skeleton.test.mjs`: 11 pass
- `npm test`: 177 pass, 0 fail
- `node scripts/check-foundation.mjs`: 99 passed, 0 failed
- Command folders: 8
- `session-start.mjs` with empty ACTIVE.md prints "PFS: no active series (series/ACTIVE.md empty or missing)."

## Deviations from Plan

None - plan executed exactly as written.

## Known Stubs

None. `series/ACTIVE.md` has `active: ""` by design until the author creates a series.

## Self-Check: PASSED

- FOUND: _studio/skeleton/SKELETON.md, series/ACTIVE.md, scripts/test/skeleton.test.mjs, _studio/skeleton/.gitkeep
- FOUND commits: 4bd138f, 4751f97, 2ffb6f0
