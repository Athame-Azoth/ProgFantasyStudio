---
phase: 05-characters-snapshot-archive-and-interviews
plan: 07
subsystem: character-templates
tags: [templater, character, schema, tests]
requires: ["05-01"]
provides: ["_studio/templates/character-full.md", "_studio/templates/character-line.md", "render-and-lint template test"]
affects: ["_studio/schemas/character.md"]
tech-stack:
  added: []
  patterns: ["Templater leading exec block trimmed with -%> so the file starts with ---", "test renders templates by substituting output tags from a sample map, then lints"]
key-files:
  created:
    - _studio/templates/character-full.md
    - _studio/templates/character-line.md
    - scripts/test/templates.test.mjs
  modified:
    - _studio/schemas/character.md
decisions:
  - "Line template's role suggester starts with minor (inverse order of the full template)"
  - "Line template defaults realm_tier to 0 (mortal) since minor cast is often unranked"
metrics:
  duration: "~10 min"
  completed: 2026-12-12
requirements: [CHR-09, CHR-01]
---

# Phase 5 Plan 07: Character Templater Templates Summary

Two author-side Templater templates (`character-full.md`, `character-line.md`) that prompt for the schema's required keys, compute `t_sort = year * 1000 + day`, move the note to `series/<slug>/cast/<Name>/<Name>.md` as `status: draft`, plus a 13-test render-and-lint suite and a schema paragraph pointing at them.

## Tasks

| Task | Name | Commits | Files |
|---|---|---|---|
| 1 | Character templates with render-and-lint test (TDD) | 9e9adbe (RED), d57c2ca (GREEN) | scripts/test/templates.test.mjs, _studio/templates/character-full.md, _studio/templates/character-line.md |
| 2 | Point the character schema at the templates | a0813ff | _studio/schemas/character.md |

## Verification

- `node --test scripts/test/templates.test.mjs`: 13 pass, 0 fail
- `npm test`: 386 pass, 0 fail
- `node scripts/check-foundation.mjs`: 183 passed, 0 failed (`--only canon` 34/34, no series slug in harness)
- `_studio/templates/*.md` is exactly the two templates; `.gitkeep` kept; no snapshot template (D-24)

The test parses the `## Body sections` bullets from the character schema and asserts each heading in the full render, plus the three table header rows; it checks every output tag maps to a `const` in the exec block, and that an unknown token fails the render.

## Deviations from Plan

None - plan executed exactly as written. (Line template's realm_tier prompt defaults to "0" instead of "1"; a cosmetic default, not a structural change.)

## Known Stubs

None. Empty body tables and sections in the templates are intentional author fill-in scaffolding.

## Self-Check: PASSED

- FOUND: _studio/templates/character-full.md, _studio/templates/character-line.md, scripts/test/templates.test.mjs
- FOUND commits: 9e9adbe, d57c2ca, a0813ff
