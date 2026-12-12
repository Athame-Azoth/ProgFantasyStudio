---
phase: 02-dialogue-protocol-and-canon-pipeline
plan: 06
subsystem: canon-pipeline
tags: [skills, promote, decisions, parking, impact]
requires:
  - phase: 02-02
    provides: canon-query CLI (open, next-id, impact, check-name, summary)
  - phase: 02-03
    provides: decision, parking, session, state schemas; needs_review/review_reason fields
provides:
  - Real /pfs:promote canon gate (batch, walk, revise, decisions-first, parking, single confirm, decline path, supersede, un-park, commit offer)
  - promote --direct branch (direct.md)
  - Impact pass with metadata-only review flags (impact.md)
affects: [02-07, phase-04-worldbuild, phase-05-snapshot]
tech-stack:
  added: []
  patterns: [skill supporting files via relative markdown links, decisions before canon, single batch canon confirmation]
key-files:
  created:
    - .claude/skills/pfs/skills/promote/direct.md
    - .claude/skills/pfs/skills/promote/impact.md
  modified:
    - .claude/skills/pfs/skills/promote/SKILL.md
key-decisions:
  - "Verdict numbers always mean the [n] index from canon-query open, never the P-number"
  - "A declined canon line downgrades its whole decision to parked (or rejected); the one-line append under ## Decision is the only body edit a decision ever gets"
  - "STATE.md is exempt from sources:; its trail is last_decision plus the ## Established line"
requirements-completed: [CAN-04, CAN-05, CAN-07, CAN-08]
duration: 5min
completed: 2026-12-11
---

# Phase 2 Plan 06: /pfs:promote canon gate Summary

**/pfs:promote now turns numbered session proposals into D-#### decision notes before any canon edit, with a one-line batch verdict, a single canon confirmation with `sources:` backlinks, parking notes for parked rulings, a metadata-only impact pass and a `--direct` branch, all inside the existing command.**

## Performance

- Duration: about 5 min
- Tasks: 2
- Files: 3 (1 modified, 2 created)

## Accomplishments

- `promote/SKILL.md` (101 lines, under the 150-line compaction budget): Load, batch-then-walk (D-05), revise in place (D-07), decisions first (CAN-04, D-09, D-10), parked rulings (D-20, CAN-08), show-first single confirmation with a defined amend-then-decline path (D-06), impact pass link (CAN-07), supersede and un-park (D-28), commit offer only on yes (D-11), Never list.
- `promote/direct.md`: decision-first small canon edits without a session, with a re-proposal check against rejected/parked decisions and parking notes.
- `promote/impact.md`: run `canon-query.mjs impact`, chat table, flag only via `needs_review: true` and an appended `review_reason`, never flag snapshots, rejected/superseded notes or alias-only matches, clearing on "I've reviewed X".

## Task Commits

1. Task 1: promote/SKILL.md batch-walk-confirm workflow - `7b827b6` (feat)
2. Task 2: direct.md and impact.md supporting files - `f230daa` (feat)

## Verification

- Both plan verify one-liners print `ok` (SKILL.md 101 lines, no "Not built yet").
- `node scripts/check-foundation.mjs --only plugin`: 12 passed, 0 failed; still exactly 8 command folders.
- `npm test`: 174 passed, 0 failed.

## Deviations from Plan

None in substance. The direct.md step 3 wording was adjusted to "Run the re-proposal check" so the lowercase string the verify script expects is present.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: .claude/skills/pfs/skills/promote/SKILL.md, direct.md, impact.md
- FOUND commits: 7b827b6, f230daa
