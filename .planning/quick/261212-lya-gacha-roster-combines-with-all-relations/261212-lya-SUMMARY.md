---
phase: quick-261212-lya
plan: 01
subsystem: genre-facets
tags: [facets, relationship, composition, gacha-roster]
requires: []
provides:
  - "relationship.gacha-roster combines with every relationship facet"
  - "GR-09 romance-expectation checklist item"
affects: [_studio/facets, _studio/schemas/facet.md, new-series skill, facet tests]
tech-stack:
  added: []
  patterns: ["Pairing guidance as prose + checklist item, not a composition warning"]
key-files:
  created: []
  modified:
    - _studio/facets/relationship.none/MODULE.md
    - _studio/facets/relationship.gacha-roster/MODULE.md
    - _studio/facets/relationship.gacha-roster/conventions.md
    - _studio/facets/relationship.gacha-roster/checklist.md
    - _studio/schemas/facet.md
    - .claude/skills/pfs/skills/new-series/SKILL.md
    - scripts/test/facets.test.mjs
decisions:
  - "relationship.none x relationship.gacha-roster is no longer a conflict (author decision 2026-12-12); none x harem stays a conflict"
  - "Don't-declare-gacha-roster-alone is prose + GR-09 only; scripts/lib/facets.mjs unchanged"
metrics:
  completed: 2026-12-12
  tasks: 2
  files: 7
---

# Quick 261212-lya: gacha-roster combines with all relationship facets Summary

Removed the `relationship.none` x `relationship.gacha-roster` conflict on both sides (frontmatter and prose), added "do not declare it alone" guidance (MODULE, schema, new-series wording, checklist GR-09 [G4]), added Rance (roster-as-harem) and an FGO no-consummated-romance note as touchstones, and covered the new rule in tests.

## Tasks

| Task | Name | Commit |
| ---- | ---- | ------ |
| 1 | Remove none x gacha-roster conflict in facet notes, schema, new-series wording | 9f789c3 |
| 2 | Update facet tests for the removed conflict | 0283f65 |

## Verification

- `npm test`: 228 passed, 0 failed (includes symmetry test, D-18 clean test, none + harem one-conflict test, and the three new tests).
- `node scripts/check-foundation.mjs`: 135 passed, 0 failed.
- Plan grep for leftover conflict wording: no matches.
- `_studio/facets/relationship.harem/MODULE.md` untouched; `scripts/lib/facets.mjs` untouched; `series/` untouched.

## Deviations from Plan

- Worktree was created before the plan was committed; fast-forwarded to master (36ac250) per orchestrator note before starting.
- Task 2 (tdd) was done as a single test commit: the content change in Task 1 already landed, so the real-content tests had no meaningful RED phase.

Otherwise none - plan executed as written.

## Known Stubs

None.

## Self-Check: PASSED

- Files modified exist; commits 9f789c3 and 0283f65 present in `git log`.
