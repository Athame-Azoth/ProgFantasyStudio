---
phase: 04-world-and-system-workflows-with-readiness-gates
plan: 07
subsystem: commands
tags: [readiness, gates, promote, status]
requires: ["04-01", "04-02", "04-04", "04-06"]
provides:
  - "/pfs:status gate report (G1-G3) backed by readiness.mjs"
  - "promote/gates.md: covers IDs, waive, unwaive, pass gate, override gate"
affects: [".claude/skills/pfs/skills/status", ".claude/skills/pfs/skills/promote"]
tech-stack:
  added: []
  patterns: ["STATE-only decisions with area: gates and affects STATE link", "readiness.mjs --json validation before writing covers"]
key-files:
  created:
    - .claude/skills/pfs/skills/promote/gates.md
  modified:
    - .claude/skills/pfs/skills/promote/SKILL.md
    - .claude/skills/pfs/skills/promote/direct.md
    - .claude/skills/pfs/skills/status/SKILL.md
decisions:
  - "Gate bump to in-progress rides on the covering decision's step-6 confirmation; no separate decision"
  - "Status points to readiness.mjs --stages for picking the worldbuild stage that closes the most MISSING items"
metrics:
  duration: "~10 min"
  completed: 2026-12-12
  tasks: 2
  files: 4
requirements-completed: [WLD-05, TLS-04]
---

# Phase 4 Plan 07: Gate report and promote gate handling Summary

`/pfs:status` now renders a per-gate G1-G3 report (covered, waived, missing by stable ID, STRAY/WARN lines, pass/review/waive/override suggestions) from `readiness.mjs`, and `/pfs:promote` writes validated `covers` IDs and handles waivers, gate passes and gate overrides decision-first via the new `promote/gates.md`.

## Tasks

| Task | Name | Commit | Files |
| ---- | ---- | ------ | ----- |
| 1 | Promote gates procedure | 18758fa | promote/gates.md, promote/SKILL.md (104 lines), promote/direct.md |
| 2 | Status gate report | 0a3f2c3 | status/SKILL.md |

## Verification

- Task verify commands pass (all needles present, SKILL.md 104 < 150 lines).
- `node scripts/check-foundation.mjs`: 138 passed, 0 failed.
- `npm test`: 315 pass, 0 fail.

## Deviations from Plan

Minor additions within scope:
- gates.md override section also reruns readiness for the resolved/total figures and lists MISSING IDs under `## Consequences`; notes that an overridden gate still reports MISSING items.
- gates.md and status both reference `readiness.mjs --stages` (existing 04-02 output) to name the next stage.

Otherwise plan executed as written.

## Known Stubs

None (G4-G6 deferred to Phases 5-7 by design).

## Self-Check: PASSED
