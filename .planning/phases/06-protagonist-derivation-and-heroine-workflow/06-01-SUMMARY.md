---
phase: 06-protagonist-derivation-and-heroine-workflow
plan: 01
subsystem: data-model
tags: [schemas, heroine, premise, frontmatter, types-json]

requires:
  - phase: 05-characters-snapshot-archive-and-interviews
    provides: character roles and the field registry
provides:
  - "premise note type (23 note types)"
  - "heroine fields, bond_at_N and bond_arc_N patterns, pacing preset table, heat scale"
  - "heat and heroine_pacing enums, love-interest role value"
  - ".obsidian/types.json synced with the registry"
affects: [06-02, 06-05, 06-06, 06-07, 06-08]

key-files:
  created:
    - _studio/schemas/premise.md
  modified:
    - _studio/schemas/_fields.md
    - _studio/schemas/heroine.md
    - _studio/schemas/state.md
    - scripts/test/schemas.test.mjs
    - scripts/test/frontmatter.test.mjs
    - .obsidian/types.json

requirements-completed: []  # this plan registers data shapes only; later plans deliver the behavior

completed: 2026-12-13
---

# Phase 6 Plan 01: Data Model Summary

**The premise note type, the extended heroine schema and the heat, heroine_pacing and love-interest values are registered, and Obsidian property types match the registry.**

## Task Commits

1. **Task 1: Heroine schema and enums** - `16a4601` (test), `4cf6d43` (feat)
2. **Task 2: Premise note type and property-type sync** - `87475d9` (test), `5171277` (feat), `9e03495` (chore)

## Verification

- `node scripts/sync-types.mjs --check`: types.json in sync
- `node --test` on schemas, frontmatter and skeleton tests: 151 pass, 0 fail

## Deviations from Plan

None. The types.json sync ran after plans 06-02 to 06-08, because it waited for the author to close Obsidian.
