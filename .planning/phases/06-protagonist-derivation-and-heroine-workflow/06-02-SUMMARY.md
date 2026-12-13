---
phase: 06-protagonist-derivation-and-heroine-workflow
plan: 02
subsystem: harness
tags: [schema, lint, templater, roles]

requires:
  - phase: 06-protagonist-derivation-and-heroine-workflow
    provides: "love-interest in the role enum (plan 06-01)"
provides:
  - "exempt_full schema key: per-role exemptions from required_full"
  - "A full mc sheet may omit faction (D-19)"
  - "love-interest role in both character templates and the role docs (D-20)"
affects: [protagonist skill, heroine audition, promote, cast]

tech-stack:
  added: []
  patterns: ["Conditional requirements are declared in the pfs-schema block, not coded per type"]

key-files:
  created:
    - scripts/test/roles.test.mjs
  modified:
    - scripts/lib/schemas.mjs
    - scripts/lib/frontmatter.mjs
    - _studio/schemas/character.md
    - _studio/schemas/schema.md
    - _studio/templates/character-full.md
    - _studio/templates/character-line.md
    - scripts/test/templates.test.mjs
    - .claude/rules/pfs-content.md

key-decisions:
  - "exempt_full keys must appear in required_full, checked at registry load; faction stays an allowed key for every role"

patterns-established:
  - "exempt_full: { <role>: [<key>] } relaxes a required_full key for one role"

requirements-completed: [HER-03, HER-04]

duration: 3min
completed: 2026-12-13
---

# Phase 6 Plan 02: Role-conditional faction requirement and love-interest templates Summary

**A new `exempt_full` schema key lets an unaffiliated MC pass the full-sheet lint, and both Templater character templates now offer `love-interest`.**

## Performance

- **Duration:** about 3 min
- **Completed:** 2026-12-13T17:39:49Z
- **Tasks:** 2
- **Files modified:** 9

## Accomplishments

- `role: mc` may omit `faction` on a full sheet; heroine, love-interest, rival and the rest are still reported.
- The full template writes no `faction` line for an unaffiliated MC and still stops for any other role without one.
- Role docs and `pfs-content.md` name love interests among the full-sheet roles.

## Task Commits

1. **Task 1: Conditional faction requirement (D-19)** - `b29d912` (test), `d2d06b3` (feat)
2. **Task 2: love-interest in templates and role docs (D-20)** - `ef1e803` (test), `d9519ec` (feat)

## Files Created/Modified

- `scripts/test/roles.test.mjs` - conditional-requirement tests
- `scripts/lib/schemas.mjs` - parses `exempt_full` and validates its keys
- `scripts/lib/frontmatter.mjs` - step 12 skips exempt keys
- `_studio/schemas/character.md` - `exempt_full: { mc: [faction] }`, role list, love-interest paragraph
- `_studio/schemas/schema.md` - documents `exempt_full`
- `_studio/templates/character-full.md` - `love-interest`, conditional faction guard and `factionLine`
- `_studio/templates/character-line.md` - `love-interest`
- `scripts/test/templates.test.mjs` - new guard, unaffiliated-mc and love-interest cases
- `.claude/rules/pfs-content.md` - love interests in the full-sheet rule

## Decisions Made

None beyond the plan.

## Deviations from Plan

The plan's tasks were executed as written. One bookkeeping departure: HER-03 and HER-04 are listed in this plan's frontmatter but were left pending in `REQUIREMENTS.md`, because the audition workflow they describe is delivered by plans 06-07 and 06-09. This plan covers only their lint and template support.

## Issues Encountered

None. The full suite passes (476 tests). `.obsidian/types.json` was not touched; its pending sync belongs to plan 06-01.

## User Setup Required

None.

## Known Stubs

None. The love-interest advisory (D-21) described in `character.md` is shown by the roster check (plan 06-04) and the audition and promote procedures (plan 06-07).

## Next Phase Readiness

Skills can create love-interest sheets and unaffiliated MC sheets that lint clean.

## Self-Check: PASSED
