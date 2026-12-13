---
phase: 05-characters-snapshot-archive-and-interviews
plan: 04
subsystem: readiness
tags: [readiness, gates, g4, checklist, cast]
requires: []
provides:
  - "_studio/checklists/core-cast.md (CA-01..CA-05, G4)"
  - "readiness default gates G1-G4"
  - "studio/facet checklist prefix disjointness test"
affects:
  - "/pfs:status (plan 05-10 renders G4)"
  - "promote gates.md covers validation (now sees CA IDs via readiness --json)"
tech-stack:
  added: []
  patterns: ["studio checklist plugs into loadGateItems like core-world.md"]
key-files:
  created:
    - _studio/checklists/core-cast.md
  modified:
    - _studio/STUDIO.md
    - scripts/lib/readiness.mjs
    - scripts/readiness.mjs
    - scripts/test/readiness.test.mjs
    - scripts/test/facets.test.mjs
decisions:
  - "Core cast prefix is CA (CC belongs to progression.custom-cultivation)"
  - "readiness.mjs reports G1-G4 by default; --gate still narrows/widens"
metrics:
  duration: "~10 min"
  completed: 2026-12-12
requirements: [CHR-10]
---

# Phase 5 Plan 04: G4 Cast gate (core-cast checklist) Summary

Added the G4 Cast gate: the studio checklist `core-cast.md` (prefix CA, five judgement items, none of which require an MC), readiness reporting G1-G4 by default, and tests for the G4 rollup, the real checklist's shape, and studio/facet prefix disjointness.

## Tasks

| Task | Name | Commit | Files |
|---|---|---|---|
| 1 | Core cast checklist and STUDIO.md index | 617efe4 | _studio/checklists/core-cast.md, _studio/STUDIO.md |
| 2 (RED) | Failing tests: G4 default, CLI G4 rollup, core-cast shape, prefix disjointness | ab1e4fe | scripts/test/readiness.test.mjs, scripts/test/facets.test.mjs |
| 2 (GREEN) | Readiness default G1-G4 | 0dfac37 | scripts/lib/readiness.mjs, scripts/readiness.mjs |

## Verification

- `npm test`: 318/318 pass.
- `node scripts/check-foundation.mjs`: 181 passed, 0 failed.
- `node scripts/readiness.mjs --series apecore` prints `G4 Cast: 0/5 resolved (0 covered, 0 waived, 5 missing) | gate_g4=not-started`.
- RED was confirmed before GREEN: the default-gates assertion and the CLI G4 test failed until the default changed.

## Deviations from Plan

None. Note: the plan's header comment wording "G1-G3" was not present in `scripts/readiness.mjs`. Its usage line said `--gate G1,G2,G3`, so I updated that to `G1,G2,G3,G4` and added a line stating the G1-G4 default.

Note on the test command: `node --test scripts/test/` (a bare directory) fails on Node 24 with MODULE_NOT_FOUND because the path is resolved as a module. The project's `npm test` (`node --test "scripts/test/*.test.mjs"`) is the working equivalent.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: _studio/checklists/core-cast.md
- FOUND commits: 617efe4, ab1e4fe, 0dfac37
