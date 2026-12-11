---
phase: 01-vault-foundation-and-conventions
plan: 02
subsystem: schemas
tags: [schemas, frontmatter, registry, ordering-fields, filenames]
requires: [01-01]
provides:
  - scripts/lib/schemas.mjs (extractBlock, loadRegistry, KINDS, OBSIDIAN_TYPE)
  - _studio/schemas/_fields.md vault-wide 69-field registry (pfs-fields) + stat_* pattern
  - 12 note-type schema docs (world, faction, system, realm, technique, character, snapshot, heroine, decision, session, outline, schema)
  - _studio/schemas/filenames.md filename + romanization convention
affects: [01-05, 01-06]
tech-stack:
  added: []
  patterns: [fenced yaml blocks tagged pfs-fields / pfs-schema / pfs-example inside readable Markdown docs, integer sort keys beside text labels, tmpdir inline-string fixtures]
key-files:
  created:
    - scripts/lib/schemas.mjs
    - scripts/test/schemas.test.mjs
    - _studio/schemas/_fields.md
    - _studio/schemas/schema.md
    - _studio/schemas/filenames.md
    - _studio/schemas/world.md
    - _studio/schemas/faction.md
    - _studio/schemas/system.md
    - _studio/schemas/realm.md
    - _studio/schemas/technique.md
    - _studio/schemas/character.md
    - _studio/schemas/snapshot.md
    - _studio/schemas/heroine.md
    - _studio/schemas/decision.md
    - _studio/schemas/session.md
    - _studio/schemas/outline.md
  modified: []
decisions:
  - Loader also records errors for unparseable blocks, missing type, non-integer version and undeclared type patterns (beyond the four contract cases)
  - Decision outcome 'revised' maps to status superseded; 'parked' maps to idea
  - Snapshot example uses status proposed and session example status draft (sessions are never canon)
metrics:
  duration: 12min
  completed: 2026-12-11
---

# Phase 1 Plan 02: Schema Layer Summary

A vault-wide field registry (69 typed fields plus the `stat_*` pattern) and 12 note-type schema docs in `_studio/schemas/`, all loaded by `scripts/lib/schemas.mjs` with zero consistency errors. Each doc has a valid example. Integer ordering formulas (`t_sort`, `story_sort`, `realm_tier`, `grade_tier`) are documented.

## Tasks

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Schema loader + unit tests | 69b2a40 | scripts/lib/schemas.mjs, scripts/test/schemas.test.mjs |
| 2 | Field registry, schema meta-doc, filename convention | ee3208a | _fields.md, schema.md, filenames.md |
| 3a | World-side schemas | 098667e | world.md, faction.md, system.md, realm.md, technique.md |
| 3b | Cast and story schemas | 963d425 | character.md, snapshot.md, heroine.md, decision.md, session.md, outline.md |

## Verification

- `node --test scripts/test/schemas.test.mjs`: 17 pass, 0 fail (suites: extractBlock, loadRegistry fixtures, real registry per-doc, real registry complete)
- `loadRegistry(process.cwd()).errors` prints `[]`
- 14 docs in `_studio/schemas/`; only `_fields.md` and `filenames.md` lack a `pfs-example` block
- No `<%` anywhere in `_studio/schemas/`; all files are LF
- An ad-hoc check of every example (required/required_full keys, enums, int kinds, quoted links, `decision_id` format, both sort formulas) found no problems. This is ahead of the real lint in Plan 05.

## Deviations from Plan

- **TDD commit granularity:** the loader and its tests went into one commit (69b2a40), not separate RED and GREEN commits. The real-registry suites were the RED part, and they went green as Tasks 3a and 3b landed, as the plan describes.
- **[Rule 2] Extra loader diagnostics:** `errors[]` also reports unparseable blocks, a missing `type`, a non-integer `version`, and type `patterns` that are not declared in the registry. This keeps the lint hook from silently accepting a broken schema doc.

## Known Stubs

None.

## Self-Check: PASSED
