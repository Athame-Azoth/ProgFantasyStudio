---
phase: 03-genre-facets-and-tone-profiles
plan: 11
subsystem: canon-pipeline
tags: [composition, facets, tone, promote, new-series]
requires: ["03-01", "03-02"]
provides: ["promote/composition.md shared procedure", "optional composition step in /pfs:new-series", "--direct set composition path"]
affects: [".claude/skills/pfs/skills/promote", ".claude/skills/pfs/skills/new-series", "_studio/skeleton/SKELETON.md", "scripts/check-foundation.mjs"]
tech-stack:
  added: []
  patterns: ["one shared skill support file used by two commands", "static needle tests lock skill wording"]
key-files:
  created: [".claude/skills/pfs/skills/promote/composition.md"]
  modified: [".claude/skills/pfs/skills/promote/SKILL.md", ".claude/skills/pfs/skills/promote/direct.md", ".claude/skills/pfs/skills/new-series/SKILL.md", "_studio/skeleton/SKELETON.md", "scripts/test/skeleton.test.mjs", "scripts/check-foundation.mjs"]
decisions:
  - "Composition check lives once in promote/composition.md; new-series references it by full path, promote by relative link"
  - "new-series composition decision is D-0001 (series-composition), written before the STATE edit; skip writes nothing"
metrics:
  duration: "~10 min"
  completed: "2026-12-12"
requirements: [GEN-08]
---

# Phase 3 Plan 11: Composition check wiring Summary

A shared composition procedure (`promote/composition.md`) runs `node scripts/canon-query.mjs composition` and turns its WARN/ASK/IMPLIED lines into editor-stance warnings, primary-axis questions, and recorded overrides. Promote step 6, `--direct set composition`, and the new optional composition step in `/pfs:new-series` all use it. When the author sets composition, the D-0001 decision is written before STATE. Heat is never written.

## Tasks

| Task | Name | Commit |
|------|------|--------|
| 1 | Shared composition procedure and promote references | 3f3f49d |
| 2 | new-series composition step, skeleton wording, static tests | 6bc4ad9 |

## Verification

- `npm test`: 213 pass, 0 fail
- `node scripts/check-foundation.mjs`: 130 passed, 0 failed
- `.claude/skills/pfs/skills/` still has exactly 8 command folders
- promote SKILL.md is 102 lines (under 150)

## Deviations from Plan

None. The plan was executed as written. The new-series steps were renumbered from 9 to 11: step 3 is composition, and the decision write is step 8.

## Known Stubs

None. `_studio/STUDIO.md` Facets/Tones tables come from Plan 03-12, which runs in parallel. composition.md points to them as the menu.

## Self-Check: PASSED

- FOUND: .claude/skills/pfs/skills/promote/composition.md
- FOUND: 3f3f49d, 6bc4ad9
