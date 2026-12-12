---
phase: 03-genre-facets-and-tone-profiles
plan: 03
subsystem: studio-facets
tags: [facets, progression, cultivation, genre-knowledge]
requires: ["03-01", "03-02"]
provides:
  - "_studio/facets/_core-progression (CP-01..CP-14)"
  - "_studio/facets/progression.cultivation-realms (CR-01..CR-13)"
affects: [phase-04-readiness, phase-05-sheets]
tech-stack:
  added: []
  patterns: ["six-file facet folder, MODULE.md written last for parallel safety"]
key-files:
  created:
    - _studio/facets/_core-progression/MODULE.md
    - _studio/facets/_core-progression/conventions.md
    - _studio/facets/_core-progression/checklist.md
    - _studio/facets/_core-progression/sheet-fields.md
    - _studio/facets/_core-progression/tropes.md
    - _studio/facets/_core-progression/prompts.md
    - _studio/facets/progression.cultivation-realms/MODULE.md
    - _studio/facets/progression.cultivation-realms/conventions.md
    - _studio/facets/progression.cultivation-realms/checklist.md
    - _studio/facets/progression.cultivation-realms/sheet-fields.md
    - _studio/facets/progression.cultivation-realms/tropes.md
    - _studio/facets/progression.cultivation-realms/prompts.md
  modified: []
decisions:
  - "Countdown ladders (LotM) keep the label in realm and map the entry rung to realm_tier 1 so realm_tier always ascends"
  - "spirit_root is proposed for Phase 5 registration, kept out of the cultivation Fields table"
metrics:
  duration: "~10 min"
  completed: 2026-12-12
---

# Phase 3 Plan 03: Core progression and cultivation realms Summary

The shared progression vocabulary module (`_core-progression`, CP-01..CP-14) and the xianxia-style `progression.cultivation-realms` facet (CR-01..CR-13, qualitative sheet fields with no `stat_*`, symmetric conflict with custom-cultivation), each as a six-file folder that passes the structural facet tests.

## Tasks

| Task | Name | Commit |
|---|---|---|
| 1 | _core-progression module (six files) | 8f6ab17 |
| 2 | progression.cultivation-realms facet (six files) | 53a99e6 |

## Verification

- `node --test scripts/test/facets.test.mjs`: 24 pass, 0 fail
- `npm test`: 212 pass, 0 fail
- `node scripts/check-foundation.mjs`: 127 passed, 0 failed
- No frontmatter lint reports on any write

## Deviations from Plan

None - plan executed exactly as written.

## Notes for the orchestrator

- The cultivation MODULE declares `conflicts_with: ["progression.custom-cultivation"]`; the custom-cultivation plan must declare the reverse for symmetry (the lib tolerates one-sided entries).
- Body tables in sheet-fields are header-only templates (column shape for Phase 5 sheets), by design, not stubs.

## Known Stubs

None.

## Self-Check: PASSED

- All 12 files exist under `_studio/facets/`
- Commits 8f6ab17 and 53a99e6 present in git log
