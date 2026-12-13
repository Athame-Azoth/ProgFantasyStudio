---
phase: 07-progression-planning-and-outline-workshop
plan: 03
subsystem: readiness
tags: [gates, readiness, outline, checklist]

requires:
  - phase: 04-world-and-system-workflows-with-readiness-gates
    provides: readiness.mjs, gate checklists and promote gate actions
provides:
  - "Gate G6 (Outline) checklist with IDs OL-01..OL-07"
  - "G6 in the default readiness report"
  - "G6 gate actions and outline coverage placement in promote/gates.md"
affects: [07-04, 07-05, 07-06, 07-07]

tech-stack:
  added: []
  patterns: ["A new studio checklist file needs no loader change"]

key-files:
  created:
    - _studio/checklists/core-outline.md
  modified:
    - scripts/lib/readiness.mjs
    - scripts/readiness.mjs
    - scripts/test/readiness.test.mjs
    - .claude/skills/pfs/skills/promote/gates.md

key-decisions:
  - "G6 is the series arc with its power curve plus a detailed Book 1; OL-01..OL-03 sit on the series outline note and OL-04..OL-07 on the Book 1 note"

patterns-established:
  - "A re-outline that reopens a check names the OL IDs it removes and adds them back only after the new check"

requirements-completed: [PLN-06]

duration: 2min
completed: 2026-12-13
---

# Phase 07 Plan 03: Gate G6 Outline Summary

**Gate G6 (Outline) with seven checklist items covering the series arc, power curve and a detailed Book 1, reported by default by readiness.mjs**

## Performance

- **Duration:** about 2 min
- **Started:** 2026-12-13T21:35:21Z
- **Tasks:** 2
- **Files modified:** 5

## Accomplishments

- Added `_studio/checklists/core-outline.md` (OL-01..OL-07, all `[G6]`).
- `readiness.mjs` and its library now report G1-G6 by default.
- `promote/gates.md` points a G6 gap to `/pfs:outline` and says where the OL coverage goes.

## Task Commits

1. **Task 1: core-outline checklist and G6 in the default report** - `02cc2b0` (test), `1b7e51f` (feat)
2. **Task 2: Gate actions for G6** - `bc5cea3` (docs)

## Verification

- RED: 3 of 36 readiness tests failed before the implementation.
- Full suite: 525/525 node tests, `check-foundation.mjs` 234/234.

## Decisions Made

None beyond the plan.

## Deviations from Plan

None - plan executed exactly as written.

## Known Stubs

None.

## Issues Encountered

None.

## Next Phase Readiness

- `/pfs:status`, its `G1-G5` wording and the router row are updated in 07-06 as planned.
- `_studio/STUDIO.md` (checklist table and gate paragraph) still describes only the G1-G5 checklists. No Phase 7 plan appears to name it; 07-06 is the natural place to add the core outline checklist.

## Self-Check: PASSED
