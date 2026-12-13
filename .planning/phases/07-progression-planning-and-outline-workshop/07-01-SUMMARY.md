---
phase: 07-progression-planning-and-outline-workshop
plan: 01
subsystem: schemas
tags: [outline, snapshot, session, skeleton, bases]

requires:
  - phase: 05-characters-snapshot-archive-and-interviews
    provides: snapshot tracks, revision chains, series skeleton and dashboard
  - phase: 04-world-and-system-workflows-with-readiness-gates
    provides: covers-based gate coverage
provides:
  - Outline schema with covers, levels and filenames, body sections and the pfs-power-curve, pfs-conflicts and pfs-milestones blocks
  - Planned-snapshot rules for outlines (book exit at chapter 999)
  - Consolidated outline session proposal and the heading rule inside proposals
  - plans/ series folder and an Outlines dashboard view
affects: [pacing.mjs, outline skill, promote outline writer, G6 checklist]

tech-stack:
  added: []
  patterns: [machine-read planning data in fenced YAML blocks in outline bodies]

key-files:
  created: []
  modified:
    - _studio/schemas/outline.md
    - _studio/schemas/snapshot.md
    - _studio/schemas/session.md
    - _studio/schemas/filenames.md
    - _studio/skeleton/SKELETON.md
    - scripts/test/skeleton.test.mjs

key-decisions:
  - "Planning data lives in three fenced blocks in outline bodies, each written once with no duplicate table; no new frontmatter field or note type"
  - "PLN-01..PLN-04 stay pending: this plan defines the data contracts only, later Phase 7 plans implement them"

requirements-completed: []

duration: 2min
completed: 2026-12-13
---

# Phase 7 Plan 1: Planning Data Contracts Summary

**Outline notes now have a fixed shape (covers, filenames, sections, power-curve, conflicts and milestones blocks), and new series get a plans/ folder with an Outlines dashboard view.**

## Performance

- **Duration:** about 2 min
- **Started:** 2026-12-13T21:29:06Z
- **Completed:** 2026-12-13T21:30:04Z
- **Tasks:** 2
- **Files modified:** 6

## Accomplishments

- `covers` is accepted on outline notes, so canon outlines can count toward G6.
- The three machine-read blocks are documented once, in `_studio/schemas/outline.md`.
- Planned-snapshot conventions (book exit state, retiring and moving points) are in `snapshot.md`.
- The skeleton creates `plans/`, lists it in the series CLAUDE.md and adds the `Outlines` view.

## Task Commits

1. **Task 1: Outline, snapshot, session and filename schema updates** - `c9382fa` (feat)
2. **Task 2: plans/ folder and Outlines dashboard view** - `c875905` (feat)

## Decisions Made

Followed the plan's shapes. PLN-01..PLN-04 were not marked complete in REQUIREMENTS.md, because this plan only fixes the contracts and plans 07-02 to 07-07 list the same IDs for the implementation.

## Deviations from Plan

None in the delivered files. The one process difference is that requirements were left pending (see above).

## Issues Encountered

None.

## Verification

- `node --test scripts/test/schemas.test.mjs scripts/test/frontmatter.test.mjs`: 124 passed.
- The plan's content check over the four schema docs passed.
- `node --test scripts/test/skeleton.test.mjs`: 28 passed.
- `npm test`: 481 passed, 0 failed (baseline 480, plus the new outlines view test).
- `npm run check`: 234 passed, 0 failed.

## Known Stubs

None.

## Next Phase Readiness

Plans 07-02 onward can implement pacing, the skill, promote and G6 against these shapes.

## Self-Check: PASSED

Summary file exists; commits c9382fa and c875905 found.
