---
phase: 03-genre-facets-and-tone-profiles
plan: 07
subsystem: facets
tags: [facets, relationship, harem, gacha]
requires: ["03-01", "03-02"]
provides: [relationship.harem facet, relationship.gacha-roster facet]
affects: [Phase 4 readiness gates (HM, GR items), Phase 5 sheets, Phase 6 heroine auditions]
tech-stack:
  added: []
  patterns: [six-file facet folder, MODULE.md written last]
key-files:
  created:
    - _studio/facets/relationship.harem/MODULE.md
    - _studio/facets/relationship.harem/conventions.md
    - _studio/facets/relationship.harem/checklist.md
    - _studio/facets/relationship.harem/sheet-fields.md
    - _studio/facets/relationship.harem/tropes.md
    - _studio/facets/relationship.harem/prompts.md
    - _studio/facets/relationship.gacha-roster/MODULE.md
    - _studio/facets/relationship.gacha-roster/conventions.md
    - _studio/facets/relationship.gacha-roster/checklist.md
    - _studio/facets/relationship.gacha-roster/sheet-fields.md
    - _studio/facets/relationship.gacha-roster/tropes.md
    - _studio/facets/relationship.gacha-roster/prompts.md
  modified: []
decisions:
  - "Harem bond ladder default: 1 Meet, 2 Friction or test, 3 Shared crisis, 4 Vulnerability reveal, 5 Commitment, on bond_stage_rank"
  - "Gacha rarity lives on grade/grade_tier; element proposed for Phase 5 registration"
metrics:
  duration: ~10 min
  completed: 2026-12-12
requirements: [GEN-06, GEN-07]
---

# Phase 3 Plan 07: Relationship facets (harem, gacha roster) Summary

Harem facet with a five-stage bond ladder on `bond_stage_rank`, a heroine distinctness matrix and HM-01..HM-09; gacha-roster facet with rarity on `grade_tier`, diegetic summoning, ascension and bond stories and GR-01..GR-08. Both conflict only with `relationship.none` and can be declared together (D-18).

## Tasks

| Task | Name | Commit |
|---|---|---|
| 1 | relationship.harem facet (six files) | f9095f6 |
| 2 | relationship.gacha-roster facet (six files) | 83d26fc |

## Verification

- `node --test scripts/test/facets.test.mjs`: 24 pass, 0 fail
- `npm test`: 212 pass, 0 fail
- `node scripts/check-foundation.mjs`: 127 passed, 0 failed
- Heat: one pointer sentence in harem MODULE.md; none in gacha-roster (D-17)

## Deviations from Plan

None - plan executed exactly as written. (Minor formatting: harem ladder stages written as bullets so they render as separate lines in Obsidian.)

## Known Stubs

None. Empty body tables in sheet-fields are intentional per-series templates.

## Self-Check: PASSED
