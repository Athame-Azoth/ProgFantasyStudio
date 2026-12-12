---
phase: 03-genre-facets-and-tone-profiles
plan: 02
subsystem: harness-scripts
tags: [facets, tones, composition, session-start, canon-query, tests]
requires: []
provides:
  - scripts/lib/facets.mjs (catalog loaders + composition check)
  - canon-query.mjs composition subcommand
  - Composition unset nudge in SessionStart injection
  - scripts/test/facets.test.mjs generic content-structure tests for Wave 2
affects:
  - Wave 2 content plans (run facets.test.mjs)
  - Wave 3 new-series / promote wiring (call canon-query composition)
tech-stack:
  added: []
  patterns:
    - Pure lib + read-only canon-query subcommand under the existing Bash permission
    - Content tests driven by completeFacetDirs (folders with MODULE.md only) so parallel writers never trip each other
key-files:
  created:
    - scripts/lib/facets.mjs
    - scripts/test/facets.test.mjs
  modified:
    - scripts/canon-query.mjs
    - scripts/test/canon.test.mjs
    - scripts/lib/session-context.mjs
    - scripts/test/session-start.test.mjs
decisions:
  - Family counts, conflicts and requires use only known (catalogued) facets; unknown IDs are reported once as `unknown` and never satisfy a family
  - The primary-axis check is skipped (like family) when the facet list is empty, so empty facets yield only UNSET findings
  - Registry check for sheet-fields names accepts registered fields or registry field patterns
metrics:
  duration: ~20 min
  completed: 2026-12-12
  tasks: 3
  files: 6
---

# Phase 3 Plan 02: Composition check, CLI and nudge Summary

One deterministic composition check (`scripts/lib/facets.mjs`) for facet lists, tone and primary axis, reachable via `node scripts/canon-query.mjs composition`, plus a `Composition: unset (...)` line in the SessionStart injection and generic structure tests for every facet folder and tone file.

## What was built

- **`scripts/lib/facets.mjs`**: `loadFacets`, `loadTones`, `completeFacetDirs`, `parseFacetList`, `checkComposition`, `formatFindings`, `missingComposition` and the constants `CORE_FACET`, `FACET_ID_RE`, `FACET_PARTS`, `CHECKLIST_LINE_RE`, `TONE_HEADINGS`, `FAMILY_RULES` (`interface: { min: 1, max: 1 }`, relationship has no max per D-18). The check reports these findings in order: unset, core, unknown, unknown-tone, family, symmetric conflict (reported once), requires, then the primary axis (ask, invalid or implied). No custom-cultivation x skin.xianxia conflict is encoded (D-19).
- **`canon-query.mjs composition`**: `--facets/--primary/--tone` or `--series <slug>` (reads STATE), with text or `--json` output. It exits 0 when there are findings and 2 on usage errors. It is read-only. `.claude/settings.json` is unchanged.
- **SessionStart nudge**: `Composition: unset (<fields>). Set it with /pfs:promote --direct set composition; facet menu in _studio/STUDIO.md.` is placed in the never-trimmed head, directly after `Status line:`. Heat never triggers it. If `_studio/facets` is missing, the catalog loads as an empty map instead of failing.
- **`scripts/test/facets.test.mjs`**: 14 unit tests on tmpdir fixtures and 10 real-content structure tests that iterate only folders with a MODULE.md, plus all tone files. With zero folders, they pass.

## Verification

- `npm test`: 211 pass, 0 fail
- `node scripts/check-foundation.mjs`: 127 passed, exit 0
- `node scripts/canon-query.mjs composition --series apecore` prints `UNSET facets` and `UNSET tone`
- `echo '{"source":"startup"}' | node scripts/session-start.mjs` contains `Composition: unset (facets, tone)`
- `git diff scripts/lib/canon.mjs` is empty

## Commits

- 9155cc2 test(03-02): add failing tests for facet composition lib and content structure
- 1f06ec3 feat(03-02): implement facet composition check library
- 5cc6713 test(03-02): add failing tests for canon-query composition
- 0698132 feat(03-02): add canon-query composition subcommand
- 5037ef6 test(03-02): add failing tests for SessionStart composition nudge
- edbad70 feat(03-02): add composition nudge line to SessionStart injection

## Deviations from Plan

None. The plan was executed as written. There were small additions:
- a `--primary settles the ask` CLI test
- a `formatFindings` OK-only case

## Notes for downstream plans

- The real-content lint assertion uses the real registry. The facet, facet-part and tone types arrive with plan 03-01. Until both plans are merged, content files would fail lint, but no content exists yet.
- Plan 03-12 still owns the "all 17 IDs present", "both tones exist", "conflicts symmetric" and real-catalog composition assertions.

## Known Stubs

None.

## Self-Check: PASSED
