---
phase: 08-vault-integrity-tooling
plan: 03
subsystem: testing
tags: [node, cli, validation, harness-wiring]

requires:
  - phase: 08-vault-integrity-tooling
    provides: validate library (08-01) and snapshot-diff library and CLI (08-02)
provides:
  - "scripts/validate.mjs: read-only CLI with text and --json output, exit codes 0/1/2"
  - "npm run validate"
  - "Router rows and status listing for validation and snapshot diffing"
  - "check-foundation.mjs integrity group"
affects: [08-04 live acceptance]

tech-stack:
  added: []
  patterns:
    - "CLI sets process.exitCode after printing, so piped output is flushed"

key-files:
  created:
    - scripts/validate.mjs
  modified:
    - scripts/test/validate.test.mjs
    - package.json
    - .claude/rules/pfs-core.md
    - .claude/skills/pfs/skills/status/SKILL.md
    - scripts/check-foundation.mjs

key-decisions:
  - "Unexpected errors exit 2, so a crash is never read as findings"
  - "A missing --root folder and an empty --only list are usage errors"

patterns-established: []

requirements-completed: [TLS-01, TLS-02]

duration: 3min
completed: 2026-12-16
---

# Phase 8 Plan 03: Validate CLI and Wiring Summary

**`validate.mjs` CLI over the integrity library, with both Phase 8 tools routed through npm, pfs-core, status and the foundation checks, and still 8 `/pfs:` commands**

## Performance

- **Duration:** about 3 min
- **Completed:** 2026-12-16
- **Tasks:** 2
- **Files:** 6

## Task Commits

1. **Task 1: validate CLI and CLI tests**
   - `0c132be` (test)
   - `f5389b9` (feat)
2. **Task 2: harness wiring** - `d43150b` (feat)

## Verification

- `npm test`: 592 passed
- `npm run check`: 265 passed, 0 failed, including 9 `[integrity]` checks
- `node scripts/sync-types.mjs --check`: in sync
- `npm run test:hermes`: 12 passed
- `npm run validate` on the current vault: 0 findings, 0 warnings. It has no content series.
- `node scripts/validate.mjs --bogus`: exit 2
- `pfs-core.md`: 154 lines; `.claude/settings.json` unchanged

## Deviations from Plan

None in behavior. The CLI also rejects a missing `--root` folder, an empty `--only` list and positional arguments with exit 2.

## Known limits (for 08-04)

- `--strict` with `--skip-git`, or in a folder without git, always exits 1, because the skipped immutability check is a warning.
- `--series` narrows the series checks only; duplicates, purity and templates still cover the whole harness.
- The library limits listed in 08-01-SUMMARY.md still apply.

## Known Stubs

None.

## Next Phase Readiness

Both tools are ready for 08-04 live acceptance.

## Self-Check: PASSED
