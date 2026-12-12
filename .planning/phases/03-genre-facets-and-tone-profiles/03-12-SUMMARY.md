---
phase: 03-genre-facets-and-tone-profiles
plan: 12
subsystem: rules-and-index
tags: [tone, facets, pfs-core, studio-index, tests]
requires: [03-01, 03-02, 03-03, 03-04, 03-05, 03-06, 03-07, 03-08, 03-09, 03-10, 03-11]
provides:
  - tone- and facet-aware brainstorm rule in pfs-core.md (GEN-11)
  - composition router rows and unset-composition handling (D-16)
  - Facets and Tones index in _studio/STUDIO.md (SC1)
  - phase 3 completeness tests (superset checks, D-11)
affects: [.claude/rules/pfs-core.md, /pfs:status, _studio/STUDIO.md]
tech-stack:
  added: []
  patterns: [superset completeness checks so new facets/tones need no test edit]
key-files:
  created: []
  modified:
    - .claude/rules/pfs-core.md
    - .claude/skills/pfs/skills/status/SKILL.md
    - scripts/check-foundation.mjs
    - scripts/test/facets.test.mjs
    - _studio/STUDIO.md
decisions:
  - "STUDIO.md index tables use table-escaped wikilinks ([[target\\|alias]]); the test accepts | or \\|"
  - "Completeness tests check that items are present in the set, never that the sets are equal, so adding a tone or facet file keeps npm test green (verified with a zz-scratch tone smoke check)"
metrics:
  duration: ~15min
  completed: 2026-12-12
  tasks: 2
  files: 5
---

# Phase 3 Plan 12: Tone- and facet-aware rules, STUDIO index and completeness tests Summary

Before the first proposal of any routed dialogue, the always-loaded `pfs-core.md` now tells Claude to read the active tone file and the declared facets' MODULE files. It frames options through the tone's levers and bans the tone's `## Moves to avoid`. With tone unset it uses a neutral register, and a `Composition: unset` injection line is mentioned once. `/pfs:status` runs `canon-query composition`. STUDIO.md indexes all 17 facets and both tones, and completeness tests guard the whole catalog.

## Tasks

| Task | Name | Commit | Files |
|---|---|---|---|
| 1 | Tone- and facet-aware rules, status composition check, foundation needles | 890dc4e | pfs-core.md, status/SKILL.md, check-foundation.mjs |
| 2 (RED) | Phase 3 completeness tests | 173c91b | scripts/test/facets.test.mjs |
| 2 (GREEN) | Facets and Tones index | 4c941d8 | _studio/STUDIO.md |

## Verification

- `pfs-core.md` is 126 lines (limit 200) and still names exactly the 8 `/pfs:` commands
- `node scripts/check-foundation.mjs`: 135 passed, 0 failed
- `npm test`: 225 passed, 0 failed
- `node scripts/sync-types.mjs --check`: types.json in sync
- `canon-query composition --facets progression.levels-classes,interface.system-ui,relationship.harem,relationship.gacha-roster,skin.modern --tone cinematic` prints `IMPLIED primary_axis=progression.levels-classes` and `OK`
- RED: before the STUDIO.md edit, only the two STUDIO.md link tests failed
- D-11 smoke check: a scratch tone `zz-scratch.md` (Write tool) plus a STUDIO row kept the facet tests green. Both were then removed, and `git status` showed only the intended STUDIO.md change.

## Deviations from Plan

None. The plan was executed as written.

## Known Stubs

None.

## Self-Check: PASSED
