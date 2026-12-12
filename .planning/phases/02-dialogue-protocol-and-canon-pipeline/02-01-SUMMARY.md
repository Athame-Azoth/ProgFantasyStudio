---
phase: 02-dialogue-protocol-and-canon-pipeline
plan: 01
subsystem: lint-engine
tags: [lint, schemas, canon-ladder, tdd]
requires: []
provides:
  - "loadRegistry types[name].statuses (validated against status enum)"
  - "lintNote step 10b per-type status check"
  - "lintNote step 10c decision outcome/status pairing"
  - "DECISION_OUTCOME_STATUS export"
  - "STATE.md in lint scope; ACTIVE.md, PARKING.md excluded"
affects: [scripts/lint-frontmatter.mjs hook (behavior via unchanged import)]
tech-stack:
  added: []
  patterns: ["registry-driven per-type constraints", "cloned registry in tests to avoid depending on schema doc edits"]
key-files:
  created: []
  modified:
    - scripts/lib/schemas.mjs
    - scripts/lib/frontmatter.mjs
    - scripts/test/schemas.test.mjs
    - scripts/test/frontmatter.test.mjs
decisions:
  - "Empty statuses list means the full canon ladder is allowed"
  - "10b is skipped when status already fails the ladder check, so one problem yields one finding"
metrics:
  duration: "~10 min"
  completed: 2026-12-11
  tasks: 2
  files: 4
---

# Phase 2 Plan 01: Lint engine canon-pipeline extensions Summary

Per-type `statuses` lists parsed and validated in `loadRegistry`, plus lint steps 10b (status outside a type's allowed list, CAN-06) and 10c (decision outcome/status pairing per D-10), with STATE.md moved into lint scope and ACTIVE.md / PARKING.md excluded.

## Tasks

| Task | Name | Commits | Files |
| ---- | ---- | ------- | ----- |
| 1 | Parse and validate per-type statuses | 3939186 (RED), b14d83f (GREEN) | scripts/lib/schemas.mjs, scripts/test/schemas.test.mjs |
| 2 | Lint statuses, decision pairing, fixed-file exclusions | 8471bfb (RED), a6fe233 (GREEN) | scripts/lib/frontmatter.mjs, scripts/test/frontmatter.test.mjs |

## Verification

- `npm test`: 96 pass, 0 fail
- `node scripts/check-foundation.mjs`: exit 0
- Real registry: errors `[]`, `types.session.statuses.length` = 0 (schema docs untouched; Plan 03 adds real `statuses` keys)
- No schema doc, hook script, or hook test edited

## Deviations from Plan

None in behavior. One extra test added in Task 2 ("reports a ladder violation once, not twice") to lock in the 10b skip rule, and an `accepted + canon` clean case alongside the three pairing cases the plan listed.

## Notes for later plans

- STATE.md is now linted: any `series/<slug>/STATE.md` must carry `type: state`, which requires Plan 03's `state` schema doc. No series STATE.md exists in the vault yet, so nothing is flagged today.

## Known Stubs

None.

## Self-Check: PASSED
