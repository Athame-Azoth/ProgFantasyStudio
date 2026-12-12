---
phase: 03-genre-facets-and-tone-profiles
plan: 09
subsystem: facets
tags: [facets, skins, modern, eldritch, GEN-07]
requires: ["03-01", "03-02"]
provides: [skin.modern, skin.eldritch]
affects: [Phase 4 readiness (SM/SE checklist items), Phase 5 sheet fields (corruption proposal)]
tech-stack:
  added: []
  patterns: [facet folder of MODULE.md plus five parts, MODULE written last for parallel safety]
key-files:
  created:
    - _studio/facets/skin.modern/MODULE.md
    - _studio/facets/skin.modern/conventions.md
    - _studio/facets/skin.modern/checklist.md
    - _studio/facets/skin.modern/sheet-fields.md
    - _studio/facets/skin.modern/tropes.md
    - _studio/facets/skin.modern/prompts.md
    - _studio/facets/skin.eldritch/MODULE.md
    - _studio/facets/skin.eldritch/conventions.md
    - _studio/facets/skin.eldritch/checklist.md
    - _studio/facets/skin.eldritch/sheet-fields.md
    - _studio/facets/skin.eldritch/tropes.md
    - _studio/facets/skin.eldritch/prompts.md
  modified: []
decisions:
  - "Eldritch corruption/sanity uses realm_stage_label as a qualitative label; a separate `corruption` field is only proposed for Phase 5"
  - "Urban cultivation (dushi) touchstone flagged MEDIUM confidence"
metrics:
  duration: ~6 min
  completed: 2026-12-12
  tasks: 2
  files: 12
---

# Phase 3 Plan 09: Modern and Eldritch skins Summary

Two setting skins for GEN-07: `skin.modern` (hunter ranks E-S, gates, associations, livestreams, tech-vs-tier rule) and `skin.eldritch`, written as an overlay whose main contribution is a cost (madness, corruption, loss of control) attached to progression.

## Tasks

| Task | Name | Commit | Files |
|---|---|---|---|
| 1 | skin.modern (six files) | 66c8b50 | _studio/facets/skin.modern/* |
| 2 | skin.eldritch overlay (six files) | 1d4def8 | _studio/facets/skin.eldritch/* |

## What was built

- Each skin has an `## Analogue map` table covering energy, ladder vocabulary, institutions, resources, interface flavor, talent and techniques.
- Checklists: SM-01..SM-06 and SE-01..SE-06, exactly as specified.
- Touchstones: Solo Leveling, The Primal Hunter, urban cultivation (dushi, MEDIUM confidence); Lord of the Mysteries, Bloodborne, Call of Cthulhu. No quoted prose.
- Eldritch MODULE `## Combines with` documents the overlay pairings (western-fantasy, modern, xianxia), the custom-cultivation pairing and stand-alone use.

## Verification

- `node --test scripts/test/facets.test.mjs`: 24/24 pass
- `npm test`: 212 pass, 0 fail
- `node scripts/check-foundation.mjs`: 127 passed, 0 failed
- No frontmatter lint reports on the writes.

## Deviations from Plan

None. The plan executed as written.

## Known Stubs

None.

## Self-Check: PASSED

- All 12 files exist; commits 66c8b50 and 1d4def8 present in git log.
