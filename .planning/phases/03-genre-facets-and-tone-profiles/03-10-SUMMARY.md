---
phase: 03-genre-facets-and-tone-profiles
plan: 10
subsystem: tones
tags: [tone-profile, chuunibyou, cinematic]
requires: ["03-01", "03-02"]
provides: ["_studio/tones/chuunibyou.md", "_studio/tones/cinematic.md"]
affects: ["03-12 brainstorm wiring", "03-13 side-by-side UAT"]
tech-stack:
  added: []
  patterns: ["tone file per _studio/schemas/tone.md, 12 H2 levers in fixed order"]
key-files:
  created: ["_studio/tones/chuunibyou.md", "_studio/tones/cinematic.md"]
  modified: []
decisions:
  - "Chuunibyou: Reverend Insanity wins every conflict; EiS contributes aesthetics only; Code Geass mastermind played straight"
  - "Cinematic: DCC wins on humor, HWFWM on sincerity; Primal Hunter is the System touchstone, not the snark model"
metrics:
  duration: "~5 min"
  completed: "2026-12-12"
  tasks: 2
  files: 2
requirements: [GEN-09, GEN-10, GEN-11]
---

# Phase 3 Plan 10: Tone Profiles Summary

Two v1 tone profiles, Chuunibyou (dark, sincere, RI-precedence, no snark) and Cinematic (snark, clear good vs evil, set pieces), each setting all 12 levers with a 5-marker Contrast check that mirrors the other line by line.

## Tasks

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Chuunibyou tone profile | f37dd43 | _studio/tones/chuunibyou.md (97 lines) |
| 2 | Cinematic tone profile | eeae0ca | _studio/tones/cinematic.md (88 lines) |

## Verification

- `node --test scripts/test/facets.test.mjs`: 24/24 pass
- `npm test`: 212 pass, 0 fail
- `node scripts/check-foundation.mjs`: exit 0
- No lint reports on either write; no series names in content.

## Deviations from Plan

None - plan executed exactly as written.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: _studio/tones/chuunibyou.md, _studio/tones/cinematic.md
- FOUND: commits f37dd43, eeae0ca
