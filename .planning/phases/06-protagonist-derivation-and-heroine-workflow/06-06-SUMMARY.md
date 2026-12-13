---
phase: 06-protagonist-derivation-and-heroine-workflow
plan: 06
subsystem: harness
tags: [skills, protagonist, premise, promote, readiness, g5]

requires:
  - phase: 06-protagonist-derivation-and-heroine-workflow
    provides: "premise schema and optional MC faction (06-01, 06-02), PC checklist (06-03), premise.md dispatch line and story/ folder (06-05)"
provides:
  - "/pfs:protagonist derivation procedure: warn on G1-G4, canon-only inventory, 2-4 MC + conflict + stakes bundles"
  - "promote/premise.md: one confirmation writes the premise note, MC head sheet and baseline, and sets phase: protagonist"
affects: [06-07, 06-08, 06-09, promote, protagonist skill, outline]

tech-stack:
  added: []
  patterns: ["Planning commands log bundles as proposals and leave canon writes to a promote procedure file"]

key-files:
  created:
    - .claude/skills/pfs/skills/promote/premise.md
  modified:
    - .claude/skills/pfs/skills/protagonist/SKILL.md

key-decisions:
  - "A premise promoted with G1-G4 incomplete records an override on the decision and in STATE; it never sets a gate to overridden"
  - "PC-01 and PC-04 to PC-07 are covered by the premise note, PC-02 and PC-03 by the MC head sheet"

requirements-completed: []  # HER-01 is listed by this plan; 06-08 and 06-09 also list it, so it is not marked yet

duration: 1 min
completed: 2026-12-13
---

# Phase 6 Plan 06: Protagonist Derivation and Premise Promote Summary

**`/pfs:protagonist` now derives 2-4 MC, conflict and stakes bundles from canon fault lines and exploits, and one `/pfs:promote` turns the accepted bundle into the premise note plus the MC head sheet and baseline.**

## Performance

- **Duration:** about 1 min
- **Started:** 2026-12-13T17:42:25Z
- **Completed:** 2026-12-13T17:43:16Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments

- The `/pfs:protagonist` stub is replaced with the procedure. It warns about incomplete G1-G4 and proceeds, lists fault lines and `written` or `inferred` exploits from canon, and marks unbacked parts of an existing idea `NO BACKING`.
- The picked bundle is logged as a Premise proposal and an MC proposal with their `Covers:` IDs.
- `promote/premise.md` defines the confirmation, write order, incomplete-foundation override and revision path.

## Task Commits

1. **Task 1: /pfs:protagonist derivation procedure** - `3fda79b` (feat)
2. **Task 2: Premise promote procedure** - `2d7cbae` (feat)

## Files Created/Modified

- `.claude/skills/pfs/skills/protagonist/SKILL.md` - derivation procedure (78 lines)
- `.claude/skills/pfs/skills/promote/premise.md` - premise and MC promote procedure

## Decisions Made

None beyond the plan. The two recorded above follow from the plan and the PC checklist.

## Deviations from Plan

None - plan executed exactly as written.

## Verification

- Both task verify commands exit 0.
- `node scripts/check-foundation.mjs --only plugin,canon`: 47 passed, 0 failed.
- `node --test "scripts/test/*.test.mjs"`: 480 passed, 0 failed.
- The procedure has not been run in a live series; no series exists in the vault at present.

## Known Stubs

None.

## Next Phase Readiness

- HER-01 stays open until the later plans that also list it (06-08, 06-09) are done.
- Plan 06-01 still waits on syncing `.obsidian/types.json` with Obsidian closed.

## Self-Check: PASSED
