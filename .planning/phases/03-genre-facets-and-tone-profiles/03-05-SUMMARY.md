---
phase: 03-genre-facets-and-tone-profiles
plan: 05
subsystem: facets
tags: [facets, progression, dungeon-core, tower-climb, crafting, content]
requires:
  - phase: 03-01
    provides: facet and facet-part schemas, checklist prefix table
  - phase: 03-02
    provides: facets.test.mjs content-structure tests
provides:
  - progression.dungeon-core facet (DC-01..DC-11)
  - progression.tower-climb facet (TC-01..TC-09)
  - progression.crafting facet (CF-01..CF-10)
affects: [03-wave-3 wiring, phase-04 readiness.mjs, phase-05 sheets]
tech-stack:
  added: []
  patterns: [six-file facet folder, MODULE.md written last for parallel safety]
key-files:
  created:
    - _studio/facets/progression.dungeon-core/{MODULE,conventions,checklist,sheet-fields,tropes,prompts}.md
    - _studio/facets/progression.tower-climb/{MODULE,conventions,checklist,sheet-fields,tropes,prompts}.md
    - _studio/facets/progression.crafting/{MODULE,conventions,checklist,sheet-fields,tropes,prompts}.md
  modified: []
key-decisions:
  - "Touchstones carry explicit confidence tags (MEDIUM / MEDIUM-HIGH / HIGH) per research; none needed LOW"
  - "Proposed Phase 5 fields: floor (tower-climb), profession_rank (crafting); kept out of Fields tables"
requirements-completed: [GEN-12, GEN-13, GEN-14]
duration: ~10min
completed: 2026-12-12
---

# Phase 3 Plan 05: Extra progression facets Summary

**Dungeon-core, tower-climb and crafting progression facets, six files each, with anchors, touchstones, and 30 stable checklist items (DC-01..11, TC-01..09, CF-01..10).**

## Accomplishments

- `progression.dungeon-core`: core growth ladder, essence intake, floors, monster roster, traps, delvers as threat and economy, companion voice. The static-POV and faceless-delver (B2) pitfalls are covered. Touchstones: Dakota Krout, The Slime Dungeon, The Station Core, Blue Core.
- `progression.tower-climb`: floors as rungs, trials, rewards, failure stakes, administrators, the summit as ceiling. Tower of God team positions are the reader-pickable roles. Aincrad, the Korean tower novels and Dungeon Crawler Carl's descending floors are also covered.
- `progression.crafting`: professions including formations, crafter rank and item-grade ladders, material economy, quality and failure, guilds, and limits on the economy. Touchstones: Battle Through the Heavens, Ascend Online, The Runesmith, Beneath the Dragoneye Moons.

## Task Commits

1. Task 1: dungeon-core facet - `629d21c`
2. Task 2: tower-climb facet - `34fcf2e`
3. Task 3: crafting facet - `cd07744`

## Verification

- `node --test scripts/test/facets.test.mjs`: 24/24 pass
- `npm test`: 212/212 pass
- `node scripts/check-foundation.mjs`: 127 passed, 0 failed
- No frontmatter lint reports on any write

## Deviations from Plan

None. The plan was executed exactly as written.

## Known Stubs

None. The empty body tables in sheet-fields.md are intentional sheet templates.

## Self-Check: PASSED

- All 18 files exist under `_studio/facets/progression.{dungeon-core,tower-climb,crafting}/`
- Commits 629d21c, 34fcf2e, cd07744 present in git log
