---
phase: 03-genre-facets-and-tone-profiles
plan: 01
subsystem: schemas
tags: [registry, facets, tones, obsidian-types]
requires: []
provides:
  - "note types facet, facet-part, tone"
  - "registry fields facet_id, facet_family, facet_part, checklist_prefix, conflicts_with, requires, tone_id, touchstones"
  - "checklist prefix table and composition rules (facet.md)"
  - "documented tone format with 12 lever headings (tone.md)"
affects: [03-02 and later facet/tone content plans, canon-query composition, Phase 4 readiness.mjs]
tech-stack:
  added: []
  patterns: ["IDs held in list fields, not links", "fixed per-facet basenames as a unique-name exception"]
key-files:
  created:
    - _studio/schemas/facet.md
    - _studio/schemas/facet-part.md
    - _studio/schemas/tone.md
  modified:
    - _studio/schemas/_fields.md
    - _studio/schemas/filenames.md
    - _studio/schemas/state.md
    - scripts/test/schemas.test.mjs
    - .planning/REQUIREMENTS.md
    - .planning/ROADMAP.md
    - .obsidian/types.json
decisions:
  - "conflicts_with, requires and touchstones are kind list (plain IDs), not links"
  - "Checklist prefixes pre-allocated for all 17 facets; none start with G or equal OQ/D"
metrics:
  duration: "~15 min"
  completed: 2026-12-12
  tasks: 3
  files: 10
---

# Phase 3 Plan 01: Facet and tone registry Summary

Registered the `facet`, `facet-part` and `tone` note types with eight new registry fields. Wrote schema docs that hold the 17-facet checklist-prefix table, the composition rules (D-03, D-18, D-19) and the 12-heading tone format (D-11). Documented the fixed per-facet filenames, added GEN-12..GEN-15, and synced Obsidian property types.

## Tasks

| Task | Name | Commit |
|------|------|--------|
| 1 (RED) | Failing tests for 17 types and phase 3 fields | 866266e |
| 1 (GREEN) | Registry fields plus facet, facet-part and tone schema docs | 54f51b6 |
| 2 | Fixed facet filenames, STATE wording, GEN-12..GEN-15 | 36fa9e1 |
| 3 | Obsidian types.json sync | 084e1b8 |

## Verification

- `npm test`: 178 pass, 0 fail
- `node scripts/check-foundation.mjs`: 127 passed, 0 failed
- `node scripts/sync-types.mjs --check`: `types.json in sync`

## Checkpoint

Task 3 (`checkpoint:human-action`) needed no author action. Obsidian was not running, so `node scripts/sync-types.mjs` ran directly and wrote 95 types. The new fields are `facet_id` and the other text fields as text; `conflicts_with`, `requires` and `touchstones` are multitext.

## Deviations from Plan

None. The plan was executed as written. While editing the test file, a scripting slip (a `$'` replacement pattern) briefly corrupted `schemas.test.mjs`. It was reset from git and redone with Edit before the RED commit, so no commit contains the corruption.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: _studio/schemas/facet.md, _studio/schemas/facet-part.md, _studio/schemas/tone.md
- FOUND commits: 866266e, 54f51b6, 36fa9e1, 084e1b8
