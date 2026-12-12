---
phase: 03-genre-facets-and-tone-profiles
plan: 04
subsystem: facets
tags: [facets, progression, custom-cultivation, litrpg, levels-classes]
requires: ["03-01", "03-02"]
provides:
  - "_studio/facets/progression.custom-cultivation (CC-01..CC-11)"
  - "_studio/facets/progression.levels-classes (LC-01..LC-12)"
affects: [phase-04-readiness, phase-05-sheets]
tech-stack:
  added: []
  patterns: ["part files written before MODULE.md for parallel-safe structural tests"]
key-files:
  created:
    - _studio/facets/progression.custom-cultivation/MODULE.md
    - _studio/facets/progression.custom-cultivation/conventions.md
    - _studio/facets/progression.custom-cultivation/checklist.md
    - _studio/facets/progression.custom-cultivation/sheet-fields.md
    - _studio/facets/progression.custom-cultivation/tropes.md
    - _studio/facets/progression.custom-cultivation/prompts.md
    - _studio/facets/progression.levels-classes/MODULE.md
    - _studio/facets/progression.levels-classes/conventions.md
    - _studio/facets/progression.levels-classes/checklist.md
    - _studio/facets/progression.levels-classes/sheet-fields.md
    - _studio/facets/progression.levels-classes/tropes.md
    - _studio/facets/progression.levels-classes/prompts.md
  modified: []
decisions:
  - "Countdown ladders keep an ascending realm_tier; the label lives in realm/realm_stage_label (realm_tier = 10 - sequence for a 10-rung countdown)"
  - "skin.xianxia caution for custom-cultivation stays in MODULE prose only (D-19)"
  - "digestion proposed as a Phase 5 field, not in the Fields table"
metrics:
  duration: "~10 min"
  completed: 2026-12-12
---

# Phase 3 Plan 04: Custom cultivation and levels/classes facets Summary

Two progression facets: `progression.custom-cultivation` (bespoke LotM/Cradle/HWFWM/1% Lifesteal ladders with an explicit ascending `realm_tier` mapping and a prose-only xianxia-bleed caution) and `progression.levels-classes` (the LitRPG backbone of stats, levels, classes, skills, grades, titles, loot, quests and dungeons), six files each.

## Tasks

| Task | Name | Commit |
|---|---|---|
| 1 | progression.custom-cultivation facet (six files) | 4805335 |
| 2 | progression.levels-classes facet (six files) | e143ef8 |

## Verification

- `node --test scripts/test/facets.test.mjs`: 24 pass, 0 fail
- `npm test`: 212 pass, 0 fail
- `node scripts/check-foundation.mjs`: 127 passed, 0 failed
- No frontmatter lint reports on any write

## Deviations from Plan

None - plan executed exactly as written. Small additions within scope: custom-cultivation MODULE lists a hybrid pairing with `progression.levels-classes` (mirrors the sheet-fields Numbers note), and levels-classes prompts add a question on dungeon access and on how much of the status screen the reader sees.

## Known Stubs

None. Body tables in sheet-fields are intentionally empty header rows (templates for Phase 5 sheets).

## Self-Check: PASSED

- All 12 files exist; commits 4805335 and e143ef8 present in git log.
