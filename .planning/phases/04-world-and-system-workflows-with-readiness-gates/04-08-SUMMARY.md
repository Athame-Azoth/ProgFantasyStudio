---
phase: 04-world-and-system-workflows-with-readiness-gates
plan: 08
subsystem: router-and-checks
tags: [router, pfs-core, check-foundation, regression]
requires: ["04-01", "04-02", "04-03", "04-04", "04-05", "04-06", "04-07"]
provides:
  - "pfs-core router rows for every Phase 4 workflow, marked available now"
  - "check-foundation `world` group (43 structural checks)"
affects: [".claude/rules/pfs-core.md", "scripts/check-foundation.mjs"]
tech-stack:
  added: []
  patterns: ["router points to procedure files by path, no procedure text inline"]
key-files:
  created: []
  modified:
    - .claude/rules/pfs-core.md
    - scripts/check-foundation.mjs
decisions:
  - "Reviewer agent tools check accepts comma-split string or YAML array; any entry outside Read, Grep, Glob fails"
metrics:
  duration: "~10 min"
  completed: 2026-12-12
requirements: [WLD-01, WLD-02, WLD-05, WLD-06, WLD-07, WLD-08, WLD-09]
---

# Phase 4 Plan 08: Router wiring and world check group Summary

Phase 4 workflows (worldbuild, worldbuild system, gate report, gate waive/pass/override, devil's advocate, playtest, playability review, naming) now route from the always-loaded pfs-core router to their procedure files, and `check-foundation --only world` pins every Phase 4 artifact with 43 checks.

## Tasks

| Task | Name | Commit | Files |
| ---- | ---- | ------ | ----- |
| 1 | Router rows and procedure pointers in pfs-core.md | f1cd508 | .claude/rules/pfs-core.md |
| 2 | check-foundation world group | 199a1ee | scripts/check-foundation.mjs |

## Verification

- pfs-core.md is 135 lines (< 200); no `| Phase 4 |` or `gate report Phase 4` left; `--only rules,canon` 63/63 pass.
- `--only world`: 43 PASS, 0 FAIL. Full `check-foundation`: 181 passed, 0 failed.
- Negative test: adding `Bash` to the reviewer's `tools` line made the subset check FAIL (`disallowed tools Bash`); file restored, no diff.
- `npm test`: 0 failures.
- `node scripts/sync-types.mjs --check` exits 1 with MISMATCH for `covers`, `gate_waived`, `item_kind`, `location_kind`, `parent_location` (types.json missing them). This is the known pending types.json regeneration for 04-01 fields (orchestrator task, waiting on Obsidian closing); types.json was not edited. No world-group check depends on types.json.

## Deviations from Plan

None - plan executed exactly as written.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: .claude/rules/pfs-core.md, scripts/check-foundation.mjs
- FOUND: f1cd508, 199a1ee
