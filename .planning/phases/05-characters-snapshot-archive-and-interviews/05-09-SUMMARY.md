---
phase: 05-characters-snapshot-archive-and-interviews
plan: 09
subsystem: skills
tags: [snapshot, interview, roleplay, write-once, grounding]
requires:
  - "05-01 scripts/lib/cast.mjs"
  - "05-02 canon-query snapshot-name / as-of"
  - "05-03 write-once guard hook"
  - "05-05 canon-query cast"
  - "05-08 promote/cast.md"
provides:
  - "real /pfs:snapshot procedure"
  - "real /pfs:interview procedure"
  - "interview/grounding.md knowledge tiers"
affects:
  - "05-10 structural checks"
  - "05-11 UAT"
tech-stack:
  added: []
  patterns: ["skill text calls tested canon-query helpers; dialogue shape lives in the skill"]
key-files:
  created:
    - .claude/skills/pfs/skills/interview/grounding.md
  modified:
    - .claude/skills/pfs/skills/snapshot/SKILL.md
    - .claude/skills/pfs/skills/interview/SKILL.md
decisions:
  - "Snapshot lint-fix path mirrors promote/cast.md step 7: an _rN correction (snapshot-name --correction), with the head sheet's as_of and Snapshot history pointed at the correction"
  - "Interview step 8 runs the pfs-core re-proposal check before logging a fact that touches a decided area"
metrics:
  duration: "~10 min"
  completed: 2026-12-12
  tasks: 2
  files: 3
---

# Phase 5 Plan 09: Snapshot and Interview Skills Summary

`/pfs:snapshot` is now a three-axis point dialogue (canon-query `date`, `as-of`, `snapshot-name`, `cast`) that shows a full delta, writes a direct decision plus a write-once-safe snapshot after one confirmation, and moves the head sheet only for the newest baseline/actual. `/pfs:interview` grounds each character in a snapshot via `grounding.md`, and supports `((...))`/`OOC:`, "end interview", `--roleplay` and `--with` ensembles, all logged to a non-canon session with `### P<n>` proposals.

## Tasks

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Real /pfs:snapshot skill | e5ce99a | .claude/skills/pfs/skills/snapshot/SKILL.md (83 lines) |
| 2 | Real /pfs:interview skill and grounding.md | 3e638cf | .claude/skills/pfs/skills/interview/SKILL.md (71 lines), grounding.md (36 lines) |

## Verification

- Plan automated checks for both tasks: all strings present, no `Not built yet`, line limits met.
- `node scripts/check-foundation.mjs --only plugin`: 12 passed, 0 failed (command count still 8).
- `node scripts/check-foundation.mjs`: 183 passed, 1 failed. The failure is the known `[canon] ... name no real series slug` check, triggered only by `.claude/worktrees/agent-*` paths.
- `npm test`: 430 tests, 430 passed.

## Deviations from Plan

- Carry-forward (from the orchestrator): the snapshot skill's write-once section spells out the `_rN` lint-fix path. It reruns `snapshot-name ... --correction`, writes the correction with `supersedes`, and repoints the head sheet's `as_of` and `## Snapshot history`, matching `promote/cast.md` step 7. The plan already had the core of this; I added the head-sheet repointing.
- Small additions: the interview session frontmatter lists `schema_version: 1` and `series` (both session-schema fields), and step 8 runs the re-proposal check. Snapshot step 5 says a no writes nothing.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: .claude/skills/pfs/skills/snapshot/SKILL.md, .claude/skills/pfs/skills/interview/SKILL.md, .claude/skills/pfs/skills/interview/grounding.md
- FOUND commits: e5ce99a, 3e638cf
