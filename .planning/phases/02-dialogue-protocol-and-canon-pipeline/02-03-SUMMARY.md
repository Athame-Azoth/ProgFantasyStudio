---
phase: 02-dialogue-protocol-and-canon-pipeline
plan: 03
subsystem: schemas
tags: [schemas, registry, canon-pipeline, parking, state, obsidian-types]
requires: ["02-01 statuses parsing in loadRegistry and per-type status lint"]
provides:
  - "parking and state note types"
  - "needs_review/review_reason on every content type"
  - "per-type statuses for session, decision, parking, state"
  - "session proposal grammar (### P<n> + Ruling:) and D-23 decision filename docs"
affects: ["02-04", "02-05", "02-06", "02-07"]
tech-stack:
  added: []
  patterns: ["statuses: key in pfs-schema blocks", "flat gate_g1..gate_g6 fields instead of nested YAML"]
key-files:
  created:
    - _studio/schemas/parking.md
    - _studio/schemas/state.md
  modified:
    - _studio/schemas/_fields.md
    - _studio/schemas/schema.md
    - _studio/schemas/world.md
    - _studio/schemas/faction.md
    - _studio/schemas/system.md
    - _studio/schemas/realm.md
    - _studio/schemas/technique.md
    - _studio/schemas/character.md
    - _studio/schemas/snapshot.md
    - _studio/schemas/heroine.md
    - _studio/schemas/outline.md
    - _studio/schemas/session.md
    - _studio/schemas/decision.md
    - _studio/schemas/filenames.md
    - scripts/test/schemas.test.mjs
    - .obsidian/types.json
decisions:
  - "Review fields are additive optional keys, so no schema version bump (all types stay version 1)"
  - "Prose Fields table in _fields.md groups Phase 2 rows under bold group-label rows; gate_g1..gate_g6 share one prose row"
metrics:
  duration: "~15 min"
  completed: 2026-12-11
  tasks: 3
  files: 18
---

# Phase 2 Plan 03: Canon pipeline schemas Summary

The registry now has 14 types, with the new `parking` (idea/rejected/superseded) and flat `state` (canon only) types. Every content type accepts the impact-pass fields `needs_review`/`review_reason`, and session and decision notes are restricted to their allowed statuses. The docs now cover the session proposal grammar and the slug-prefixed decision filename rule (D-23).

## Tasks

| Task | Name | Commits |
|------|------|---------|
| 1 | Registry fields plus parking and state types | 9fa8b62 (test), 260196f (feat) |
| 2 | Review fields on content schemas, session/decision statuses | bf6e295 (test), 35da8ba (feat) |
| 3 | Session grammar, decision lifecycle, filename rules | 619b97c (docs) |

## Verification

- `npm test`: 166 pass, 0 fail
- `node scripts/check-foundation.mjs`: 99 passed, 0 failed
- `node scripts/sync-types.mjs --check`: types.json in sync (Obsidian was not running, so sync wrote 87 types)
- `grep -rn "\[\[D-0001-" _studio/`: no match
- Exactly 10 schema docs end their optional list with `needs_review, review_reason]`

## Deviations from Plan

None. The plan was carried out as written. In the prose table of `_fields.md`, the new rows sit under two bold group-label rows ("Canon pipeline (Phase 2)", "Series state (STATE.md)"), which match the comment groups in the machine block.

## Known Stubs

None. `tone`/`heat`/`primary_axis: unset` and `facets: []` in the state example are intentional placeholders that Phase 3 fills (D-15).

## Self-Check: PASSED

- FOUND: _studio/schemas/parking.md, _studio/schemas/state.md
- FOUND commits: 9fa8b62, 260196f, bf6e295, 35da8ba, 619b97c
