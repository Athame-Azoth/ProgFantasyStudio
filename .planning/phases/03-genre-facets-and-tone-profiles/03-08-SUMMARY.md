---
phase: 03-genre-facets-and-tone-profiles
plan: 08
subsystem: facets
tags: [facets, skins, xianxia, western-fantasy, sci-fi, GEN-07]
requires:
  - phase: 03-01
    provides: facet and facet-part schemas, field registry
  - phase: 03-02
    provides: facets.test.mjs content-structure tests
provides:
  - skin.xianxia facet (SX-01..SX-06)
  - skin.western-fantasy facet (SW-01..SW-06)
  - skin.sci-fi facet (SS-01..SS-06)
affects: [phase-04 readiness gates, /pfs:worldbuild]
tech-stack:
  added: []
  patterns: ["Skin conventions carry an Analogue map table onto core progression terms"]
key-files:
  created:
    - _studio/facets/skin.xianxia/{MODULE,conventions,checklist,sheet-fields,tropes,prompts}.md
    - _studio/facets/skin.western-fantasy/{MODULE,conventions,checklist,sheet-fields,tropes,prompts}.md
    - _studio/facets/skin.sci-fi/{MODULE,conventions,checklist,sheet-fields,tropes,prompts}.md
  modified: []
key-decisions:
  - "Analogue map rows fixed at seven core terms: energy, ladder vocabulary, institutions, resources, interface flavor, talent, techniques"
  - "Xianxia x custom-cultivation stays a prose caution in Combines with; conflicts_with stays [] (D-19)"
requirements-completed: [GEN-07]
duration: ~10min
completed: 2026-12-12
---

# Phase 3 Plan 08: Setting skins Summary

**Xianxia, western-fantasy and sci-fi setting skins. Each one has a seven-row analogue map onto the core progression terms, a 6-item G1 checklist, sheet fields drawn only from the registry, tropes and prompts.**

## Accomplishments
- `skin.xianxia`: qi, realms, sects, clans, courts, spirit roots. Filenames use pinyin without tone marks. The custom-cultivation bleed-in caution appears in prose only.
- `skin.western-fantasy`: mana, rank metals, guilds, orders, academies, churches, per-culture naming.
- `skin.sci-fi`: flux, cores, nanites, psionics, corporations, telemetry, gene grades. SS-02 is a [G2] item on whether technology can substitute for tiers.
- Each folder has MODULE.md (written last) plus the five parts. LOW- or MEDIUM-confidence touchstones are flagged. Nothing quotes prose or names a series.

## Task Commits
1. Task 1: skin.xianxia: `cecb0e2`
2. Task 2: skin.western-fantasy: `2b970bb`
3. Task 3: skin.sci-fi: `c2e2b1c`

## Verification
- `node --test scripts/test/facets.test.mjs`: 24/24 pass
- `npm test`: 212 pass, 0 fail
- `node scripts/check-foundation.mjs`: 127 passed, 0 failed

## Deviations from Plan
None. The plan was executed as written.

## Known Stubs
None.

## Self-Check: PASSED
- All 18 files exist under `_studio/facets/skin.{xianxia,western-fantasy,sci-fi}/`
- Commits cecb0e2, 2b970bb and c2e2b1c are present in git log
