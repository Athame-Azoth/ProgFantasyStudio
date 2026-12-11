---
phase: 01-vault-foundation-and-conventions
plan: 01
subsystem: vault-foundation
tags: [git, line-endings, node, checker, vault-layout]
requires: []
provides:
  - LF normalization via .gitattributes
  - .gitignore for Obsidian workspace/cache, node_modules, local settings
  - Node ESM project with exact yaml 2.9.1
  - scripts/check-foundation.mjs (8 groups, --only filter)
  - Three-layer vault skeleton (_studio/, _author/, series/) and README vault map
affects: [01-02, 01-03, 01-04, 01-05, 01-06, 01-07]
tech-stack:
  added: [yaml@2.9.1]
  patterns: [ESM .mjs scripts, PASS/FAIL line-per-check output naming repo-relative paths, unique-basename index notes]
key-files:
  created:
    - .gitattributes
    - .gitignore
    - package.json
    - package-lock.json
    - scripts/check-foundation.mjs
    - README.md
    - _studio/STUDIO.md
    - _studio/templates/.gitkeep
    - _studio/skeleton/.gitkeep
    - _author/AUTHOR.md
    - series/SERIES-INDEX.md
  modified: []
decisions:
  - Task 2 committed separately from Task 3 for atomic per-task commits (plan allowed combining)
  - Retired-command checks use a word-boundary regex so /pfs:help does not match a longer future name
metrics:
  duration: 3min
  completed: 2026-12-11
---

# Phase 1 Plan 01: Vault Foundation Summary

LF enforcement via `.gitattributes`, a three-layer vault skeleton documented in `README.md`, and a Node ESM structural checker (`scripts/check-foundation.mjs`) that later Phase 1 plans run per group with `--only`.

## Tasks

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Enforce LF line endings and ignore rules | 1836be1 | .gitattributes, .gitignore (+ working-copy LF conversion of PROJECT/REQUIREMENTS/ROADMAP/CLAUDE.md) |
| 2 | Node project + structural checker | fe8a662 | package.json, package-lock.json, scripts/check-foundation.mjs |
| 3 | Folder skeleton + README vault map | 28af009 | README.md, _studio/STUDIO.md, _author/AUTHOR.md, series/SERIES-INDEX.md, two .gitkeep files |

## Verification

- `node scripts/check-foundation.mjs --only layout,git`: 32 passed, 0 failed, exit 0
- `node scripts/check-foundation.mjs --only bogus`: prints `FAIL [cli] unknown group bogus`, exit 1
- Full run: exits 1 with no stack trace (obsidian, rules, claudemd, style, plugin, hooks groups fail as expected until Plans 02-07 run)
- Every `rules` FAIL line names its `.claude/rules/` file
- `git ls-files --eol` shows zero `w/crlf`, `w/mixed`, `i/crlf`

## Notes

- The four CRLF/mixed files only differed in the working tree. Their index copies were already LF, so the conversion produced no content diff in the commit.
- npm reformatted `package.json` (expanded the inline `engines`/`dependencies` objects). The content is the same and `"yaml": "2.9.1"` is still exact.
- `.obsidian/` stays untracked for Plan 06. `.planning/config.json` was left uncommitted, as instructed.
- CLAUDE.md is currently 24256 bytes, which is over the `claudemd` group's 16000-byte limit. A later plan (03) must slim it.

## Deviations from Plan

None. The plan was executed as written.

## Known Stubs

None. `_studio/templates/` and `_studio/skeleton/` are empty on purpose and get filled in Phases 5 and 2.

## Self-Check: PASSED
