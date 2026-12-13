---
phase: 04-world-and-system-workflows-with-readiness-gates
plan: 06
subsystem: worldbuild-procedures
tags: [playtest, playability, devils-advocate, subagent]
requires: ["04-02 readiness.mjs (G2,G3 output)"]
provides:
  - "worldbuild/playtest.md: build-an-OC playtest and playability-review delegation procedure"
  - "worldbuild/devils-advocate.md: stress-test procedure"
  - ".claude/agents/pfs-playability-reviewer.md: read-only reviewer subagent"
affects: ["04-08 router wiring", "worldbuild SKILL.md (links checkpoint.md, written by another plan)"]
tech-stack:
  added: [".claude/agents/ (first subagent)"]
  patterns: ["procedure sibling files under a command skill", "read-only subagent fed precomputed script output"]
key-files:
  created:
    - .claude/skills/pfs/skills/worldbuild/playtest.md
    - .claude/skills/pfs/skills/worldbuild/devils-advocate.md
    - .claude/agents/pfs-playability-reviewer.md
  modified: []
decisions:
  - "Reviewer tools are Read, Grep, Glob only; main Claude runs readiness.mjs and passes the output in the delegation message"
  - "Reviewer uses model: inherit"
  - "Devil's advocate is an inline procedure with structured canon, decision, genre and playability checks"
requirements: [WLD-06, WLD-07, WLD-08]
metrics:
  duration: "~6 min"
  completed: 2026-12-12
  tasks: 2
  files: 3
---

# Phase 4 Plan 06: Playtest, playability reviewer and devil's advocate Summary

Build-an-OC playtest (canon-only, OC confined to the session note), a Read/Grep/Glob-only playability reviewer subagent with a five-part report contract (Paths vs CP-13, Apex vs CP-14, protagonist-only signals incl. CP-12, F1..Fn findings, Verdict), and a devil's-advocate procedure citing canon by `path: line`, decisions by `D-####` and facet `## Avoid` / `## Subvert` / `## Pitfalls`.

## Tasks

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Playtest and playability-review procedure | b20b5aa | .claude/skills/pfs/skills/worldbuild/playtest.md |
| 2 | Read-only reviewer subagent and devil's advocate | 52fe600 | .claude/agents/pfs-playability-reviewer.md, .claude/skills/pfs/skills/worldbuild/devils-advocate.md |

## Verification

- Both tasks' automated grep checks pass; `cast/` appears in playtest.md only on "Never" lines.
- Agent frontmatter parses to exactly `name, description, tools, model`.
- `node scripts/check-foundation.mjs`: 138 passed, 0 failed.
- `npm test`: 0 failures.

## Deviations from Plan

None - plan executed exactly as written.

## Known Stubs

- playtest.md links `[checkpoint.md](checkpoint.md)`, a sibling file delivered by another Phase 4 worldbuild plan; not present in this worktree. Router wiring to these procedures lands in plan 04-08.

## Self-Check: PASSED

- FOUND: .claude/skills/pfs/skills/worldbuild/playtest.md
- FOUND: .claude/skills/pfs/skills/worldbuild/devils-advocate.md
- FOUND: .claude/agents/pfs-playability-reviewer.md
- FOUND: b20b5aa, 52fe600
