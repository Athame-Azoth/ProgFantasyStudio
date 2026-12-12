---
phase: 03-genre-facets-and-tone-profiles
plan: 06
subsystem: facets
tags: [facets, interface, relationship, content]
requires: ["03-01", "03-02"]
provides: [interface.system-ui, interface.none, relationship.none]
affects: [relationship.harem, relationship.gacha-roster]
tech-stack:
  added: []
  patterns: ["MODULE.md written last per facet folder (parallel-safe)"]
key-files:
  created:
    - _studio/facets/interface.system-ui/{MODULE,conventions,checklist,sheet-fields,tropes,prompts}.md
    - _studio/facets/interface.none/{MODULE,conventions,checklist,sheet-fields,tropes,prompts}.md
    - _studio/facets/relationship.none/{MODULE,conventions,checklist,sheet-fields,tropes,prompts}.md
  modified: []
decisions:
  - "System UI sheet-fields records the status screen as a plain table, not a code block; the code-block screen template lives only in conventions (pfs-content.md: character sheets use plain tables, not blue-box code blocks)"
metrics:
  duration: ~10 min
  completed: 2026-12-12
requirements: [GEN-04, GEN-15]
---

# Phase 3 Plan 06: Interface facets and relationship.none Summary

Three facet folders (18 files): `interface.system-ui` (SU-01..08, blue boxes, message templates, visibility, lying, cadence, arrival event), `interface.none` (IN-01..06, perception, rituals, reputation, explainer guard), and `relationship.none` (RN-01..02, explicit non-harem slot), with symmetric `conflicts_with` declarations.

## Tasks

| Task | Name | Commit |
|---|---|---|
| 1 | interface.system-ui facet | 00b36b3 |
| 2 | interface.none facet | a160789 |
| 3 | relationship.none facet | c7add41 |

## Verification

- `node --test scripts/test/facets.test.mjs`: 24 pass, 0 fail
- `npm test`: 212 pass, 0 fail
- `node scripts/check-foundation.mjs`: 127 passed, 0 failed
- No `status-artifact` in either interface MODULE; no series slug mentioned.

## Deviations from Plan

**1. [Rule 2 - CLAUDE.md rule] Status screen body table is a plain table**
- **Found during:** Task 1
- **Issue:** Plan asked for the sheet-fields "Status screen" body table as a Markdown code block; `.claude/rules/pfs-content.md` says character sheets use plain tables, not blue-box code blocks.
- **Fix:** sheet-fields uses a plain `| Screen line | Value | Last shown |` table and links to conventions, which keeps the placeholder code-block screen template (allowed by the plan's file contract).
- **Commit:** 00b36b3

## Notes

- The `relationship.none` conflict with `relationship.harem` and `relationship.gacha-roster` is symmetric only once Plan 03-07 writes those MODULEs listing `relationship.none`; the composition check reports one-sided conflicts regardless.
- Cradle's Dross entry carries "(MEDIUM confidence)" as specified by the plan.

## Known Stubs

None. Placeholder labels in the status-screen template and markers tables are intentional templates.

## Self-Check: PASSED

- All 18 files exist; commits 00b36b3, a160789, c7add41 present in git log.
