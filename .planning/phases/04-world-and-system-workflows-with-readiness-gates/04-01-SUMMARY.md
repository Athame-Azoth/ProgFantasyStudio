---
phase: 04-world-and-system-workflows-with-readiness-gates
plan: 01
subsystem: schemas
tags: [schemas, registry, readiness, calendar, naming]
requires: []
provides:
  - "location, item, glossary, gate-checklist note types"
  - "covers (list) on canon content types; gate_waived (list) on STATE"
  - "location_kind, parent_location, item_kind fields"
  - "calendar (area: calendar, pfs-calendar block) and naming (area: naming) conventions"
  - "BANNED-NAMES.md fixed-file rules"
affects: [04-02, 04-03, 04-04, 04-05, 04-06, 04-07]
tech-stack:
  added: []
  patterns: ["optional flat list fields, all types stay version 1"]
key-files:
  created:
    - _studio/schemas/location.md
    - _studio/schemas/item.md
    - _studio/schemas/glossary.md
    - _studio/schemas/gate-checklist.md
  modified:
    - _studio/schemas/_fields.md
    - _studio/schemas/world.md
    - _studio/schemas/faction.md
    - _studio/schemas/system.md
    - _studio/schemas/realm.md
    - _studio/schemas/technique.md
    - _studio/schemas/character.md
    - _studio/schemas/state.md
    - _studio/schemas/filenames.md
    - scripts/test/schemas.test.mjs
    - scripts/test/frontmatter.test.mjs
decisions:
  - "location, item, glossary are real types; calendar and naming stay world notes (area: calendar / area: naming)"
  - "Studio checklist type is gate-checklist (schema file gate-checklist.md) to avoid colliding with facet checklist.md basenames"
  - "covers goes on world, faction, system, realm, technique, character, location, item, glossary only"
metrics:
  duration: "~15 min"
  completed: 2026-12-12
  tasks_completed: 2
  tasks_total: 3
---

# Phase 4 Plan 01: Phase 4 data model registry Summary

Added four note types (`location`, `item`, `glossary`, `gate-checklist`) and five optional fields (`covers`, `gate_waived`, `location_kind`, `parent_location`, `item_kind`). `covers` is now on the six existing canon content schemas and `gate_waived` is on STATE. The calendar note's `pfs-calendar` block, the per-culture naming notes and the `BANNED-NAMES.md` fixed-file rules are written up. The registry now loads 21 types with no errors.

## Tasks

| Task | Name | Commit |
|------|------|--------|
| 1 | Register new fields and four new types; update schema tests (21 types, phase 4 registry, three lint cases) | d02633f |
| 2 | covers on existing schemas, gate_waived on STATE, calendar/naming/fixed-file docs | 88752da |
| 3 | Regenerate `.obsidian/types.json` | Done by orchestrator in b32c3e0 (`types.json in sync`) |

## Verification

- `npm test`: 237 pass, 0 fail
- `node scripts/check-foundation.mjs`: 135 passed, 0 failed
- `node scripts/sync-types.mjs --check`: MISMATCH for the new fields (covers, gate_waived, item_kind, location_kind, parent_location). This is expected until Task 3 runs.

## Deferred: Task 3 (orchestrator)

Resolved: the orchestrator ran `node scripts/sync-types.mjs` in the main checkout with Obsidian closed; `--check` reports `types.json in sync` (commit b32c3e0).

Following the checkpoint override, Task 3 was skipped in the worktree. In the main checkout, with Obsidian closed, run `node scripts/sync-types.mjs`, then `node scripts/sync-types.mjs --check` (expect `types.json in sync`), then commit `.obsidian/types.json`. Do not hand-edit types.json.

## Deviations from Plan

- In Task 1, the RED state had two failing tests, not one: the `phase 4 registry` block also checks that `covers` is optional on the six existing content types, which only Task 2 adds. Both tests went green in Task 2, so this changed the order of work, not the result.

## Notes for later plans

- `BANNED-NAMES.md` is documented as untyped and unlinted, but `EXCLUDED_BASENAMES` in `scripts/lib/frontmatter.mjs` does not list it yet. That file is outside this plan's scope. The plan that creates the banned-name files should add it there, or the lint hook will flag those files for missing frontmatter.

## Known Stubs

None.

## Self-Check: PASSED

- All 4 created schema files exist; commits d02633f and 88752da are on the branch.
