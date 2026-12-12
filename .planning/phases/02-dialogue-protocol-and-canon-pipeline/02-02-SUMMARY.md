---
phase: 02-dialogue-protocol-and-canon-pipeline
plan: 02
subsystem: canon-pipeline
tags: [canon, cli, decisions, impact-scan, node]
requires: []
provides:
  - "scripts/lib/canon.mjs contract (SLUG_RE, DECISION_FILE_RE, readNote, nextDecisionId, decisionFileName, parseProposals, parseRuling, decisionTitle, listOpenQuestions, readActive, loadSeries, seriesSummary, formatStatusLine, findImpact, findNameCollisions, walkMarkdown)"
  - "scripts/canon-query.mjs: next-id | open | impact | check-name | summary"
affects: [02-04 SessionStart hook, 02-06 promote skill, 02-07 status]
tech-stack:
  added: []
  patterns: ["read-only fs helpers + pure parsers in scripts/lib", "CLI via node:util parseArgs, exit 2 on usage errors", "temp-vault tests with inline string fixtures"]
key-files:
  created: [scripts/lib/canon.mjs, scripts/canon-query.mjs, scripts/test/canon.test.mjs]
  modified: []
decisions:
  - "loadSeries basenames (decisions, sessions, parking) exclude `.md`, matching wikilink targets; `--decision` accepts the basename with or without `.md`"
  - "findImpact: alias-only is non-flaggable only when the file has no real link and is not in the decision's affects; reasons hold 'alias-only' only when no real link exists"
  - "impact prints `status=none` when a hit has no status"
metrics:
  duration: "~15 min"
  completed: 2026-12-11
---

# Phase 2 Plan 02: Canon query library and CLI Summary

I built a read-only canon library and a five-subcommand CLI. The CLI computes the next decision ID (max+1, gaps never filled, slug-prefixed names accepted), lists open proposals from `### P<n>:` / `Ruling:` session grammar, scans impact over every wikilink form (with affects, alias-only and write-once-snapshot handling), checks for basename collisions and prints the one-line series summary.

## Tasks

| Task | Name | Commits |
|------|------|---------|
| 1 | scripts/lib/canon.mjs with unit tests (TDD) | 3c83cfa (RED), cb18f1b (GREEN) |
| 2 | scripts/canon-query.mjs read-only CLI (TDD) | 074c39b (RED), c500fc6 (GREEN) |

## Verification

- `node --test scripts/test/canon.test.mjs`: 51 pass, 0 fail
- `npm test`: 147 pass, 0 fail (includes the parallel 02-01 suites at time of run)
- `node scripts/canon-query.mjs summary` in the real vault prints `No active series.`, exit 0
- `node scripts/canon-query.mjs bogus` exits 2
- No `writeFile|appendFile|mkdirSync|rmSync` in `scripts/lib/canon.mjs` or `scripts/canon-query.mjs`; no `\Z` in canon.mjs; the middle dot is present

## Deviations from Plan

None in behavior. One small cleanup: the Write tool turned `\uFEFF` escapes into literal BOM characters, so I put the escape back with sed in both canon.mjs and the test. Without that, an invisible character would sit in the source. The fix is in cb18f1b.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: scripts/lib/canon.mjs, scripts/canon-query.mjs, scripts/test/canon.test.mjs
- FOUND commits: 3c83cfa, cb18f1b, 074c39b, c500fc6
