---
phase: 06-protagonist-derivation-and-heroine-workflow
plan: 04
subsystem: scripts
tags: [node, canon-query, heroine, roster, roadmap]

requires:
  - phase: 05-characters-snapshot-archive-and-interviews
    provides: loadCast and linkTarget from scripts/lib/cast.mjs
  - phase: 02-dialogue-protocol-and-canon-pipeline
    provides: readNote, walkMarkdown and loadSeries from scripts/lib/canon.mjs
provides:
  - "scripts/lib/roster.mjs: read-only roster check (gaps, overlaps, waivers, love-interest advisory) and heroine roadmap"
  - "canon-query roster --series <slug> [--json]"
  - "canon-query roadmap --series <slug> [--json]"
affects: [06-05, 06-07, 06-08, status, promote]

tech-stack:
  added: []
  patterns: ["Script flags exact matches and gaps only; judging voice, arc and agency stays with Claude"]

key-files:
  created:
    - scripts/lib/roster.mjs
    - scripts/test/roster.test.mjs
  modified:
    - scripts/canon-query.mjs

key-decisions:
  - "Roster: a pair matching only on faction is SHARED info, not an overlap; a waived pair is listed only when it actually matches on something"
  - "Roster: a canon heroine note with no roster head sheet reports only 'no character sheet'; a sheet with no note still reports missing faction and path"

patterns-established:
  - "canon-query roster and roadmap are the plain-text source for status and promote; both exit 0 on findings and 2 on usage errors"

requirements-completed: []  # HER-04, HER-05, HER-06 are listed by this plan but also need the skill wiring in 06-07 and 06-09

duration: 2min
completed: 2026-12-13
---

# Phase 6 Plan 04: Roster check and heroine roadmap Summary

**`canon-query roster` flags exact-match overlaps and missing fields among canon heroines and love interests, and `canon-query roadmap` lists planned introductions and bond stages in story order without Obsidian.**

## Performance

- **Duration:** 2 min
- **Started:** 2026-12-13T17:36:13Z
- **Completed:** 2026-12-13T17:37:52Z
- **Tasks:** 2
- **Files modified:** 3

## Accomplishments

- Overlaps compare archetype, party role, meet type, faction, path and goal, ignoring case and spacing; a match on goal, path, faction and party role is marked as all matrix columns.
- Canon `roster-waiver` decisions suppress a pair; a superseded one does not.
- Non-harem series print `ROSTER skipped`; love-interest sheets print the advisory without changing the exit code.
- 24 new tests; the full suite passes (465 of 465).

## Task Commits

1. **Task 1: roster.mjs logic** - `e661927` (test), `f2b637c` (feat)
2. **Task 2: canon-query roster and roadmap subcommands** - `23e0862` (test), `f42d684` (feat)

## Files Created/Modified

- `scripts/lib/roster.mjs` - roster report, waivers, roadmap rows and text formatting; never writes
- `scripts/canon-query.mjs` - `roster` and `roadmap` subcommands
- `scripts/test/roster.test.mjs` - inline-fixture unit and CLI tests

## Decisions Made

See `key-decisions`. Both cover cases the plan left open.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Later plans can call `canon-query roster` and `canon-query roadmap`; the existing `Bash(node scripts/canon-query.mjs *)` permission covers them.
- HER-04, HER-05 and HER-06 stay pending in REQUIREMENTS.md until the skill wiring lands.

---
*Phase: 06-protagonist-derivation-and-heroine-workflow*
*Completed: 2026-12-13*

## Self-Check: PASSED
