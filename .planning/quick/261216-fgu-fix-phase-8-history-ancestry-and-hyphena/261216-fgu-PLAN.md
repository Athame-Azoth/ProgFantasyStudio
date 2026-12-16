---
phase: quick-261216-fgu
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - scripts/lib/validate.mjs
  - scripts/test/validate.test.mjs
autonomous: true
requirements: [TLS-01]

must_haves:
  truths:
    - "Merging a side branch that added and then removed files under a series slug (never having the main series) does not unlock a snapshot with two committed versions"
    - "A series that was removed and then recreated, or removed and reverted, still validates clean"
    - "Hyphenated text such as time-series/decay/ in a harness file is not reported as HARNESS_PURITY"
  artifacts:
    - path: "scripts/lib/validate.mjs"
      provides: "Ancestry-based removal handling in seriesHistory; hyphen-safe purity regexes"
      contains: "rev-list"
    - path: "scripts/test/validate.test.mjs"
      provides: "Regression tests for both warnings"
  key_links:
    - from: "seriesHistory"
      to: "git rev-list <removal commits>"
      via: "per-slug set of ignored commit hashes"
      pattern: "rev-list"
---

<objective>
Fix Phase 8 verification warnings 1 (merge can drop main's history) and 3 (hyphenated words reported as harness purity hits), tests first.
</objective>

<context>
@scripts/lib/validate.mjs
@scripts/test/validate.test.mjs
@.claude/rules/pfs-harness-dev.md
@.planning/phases/08-vault-integrity-tooling/08-VERIFICATION.md
</context>

<tasks>

<task type="auto" tdd="true">
  <name>Task 1: Ignore only ancestors of a series removal commit</name>
  <files>scripts/test/validate.test.mjs, scripts/lib/validate.mjs</files>
  <behavior>
    - Side branch merged after emptying the same slug, with main holding a baseline with two committed versions: IMMUTABLE_SNAPSHOT on BASE
    - Second new test: side branch forks AFTER BASE is committed, removes the whole series folder and also changes series/ACTIVE.md; main edits BASE (level: 9) and commits; the merge keeps main's BASE (modify/delete conflict, resolve by adding main's file; the existing git helper may throw on the conflicting merge, so catch that) and is committed. Expect IMMUTABLE_SNAPSHOT on BASE
    - Existing removed-series tests (removed, recreated, removed over two commits, STATE.md cases) stay green unchanged
  </behavior>
  <action>
RED: add a test in `describe('validateSnapshotImmutability')` using the existing `git`, `commitAll`, `makeTempVault` helpers (real temp repo):
1. `git init`, write `series/ACTIVE.md`, commit (fork point, no snapshot yet).
2. `git branch side`.
3. On the current branch: write BASE, commit; rewrite BASE with `level: 9`, commit.
4. `git checkout -q side`: write `series/alpha/tmp.md`, commit; delete it AND change `series/ACTIVE.md` in one commit. The second change is required: without it the merge is TREESAME to main under `series`, git log prunes the side branch, and the test passes vacuously.
5. `git checkout -q -`, then merge with `git(root, 'merge', '-q', '--no-ff', '-m', 'm', 'side')` (the helper already supplies user config).
6. Expect `[['IMMUTABLE_SNAPSHOT', BASE]]`. Run it and confirm it fails before editing the library.

GREEN: restructure `seriesHistory` in two passes.
- Pass 1 (removals on the current branch's own line only): run the same log with `--first-parent --diff-merges=first-parent`. For each commit with a `D` entry for a slug where `ls-tree <hash> -- series/<slug>` is empty, append the hash to a `Map<slug, hash[]>`. A folder removed only on a side branch never counts; a removal that arrives through a merge counts at the merge commit.
- Pass 2: the existing full log (without those two flags). For each slug in the map, build a Set from `git(root, ['rev-list', ...hashes])` split on newlines (includes the removal commits). While accumulating blobs and `deleted`, skip an entry only when the set for its slug contains the commit hash.
- Drop `--topo-order` (order no longer matters). Keep `--no-renames --relative` and the whole-folder keying.
- Update the doc comment: history that is an ancestor of, or is, a commit that removed the series folder is ignored. Write it as `series/<slug>` with the placeholder; no concrete series path anywhere in `scripts/lib` (purity rule).
  </action>
  <verify>
    <automated>node --test scripts/test/validate.test.mjs</automated>
  </verify>
  <done>Both new tests failed before the change and pass after; all other immutability tests pass without edits</done>
</task>

<task type="auto" tdd="true">
  <name>Task 2: Stop purity matching "series" after a hyphen</name>
  <files>scripts/test/validate.test.mjs, scripts/lib/validate.mjs</files>
  <behavior>
    - With a real series folder `my-real-book`: a `_studio/` file containing `time-series/decay/`, `time-series/my-real-book` and `time-series: my-real-book` yields no finding
    - `vault/series/my-real-book/` and `[[series/my-real-book/STATE]]` are still flagged
  </behavior>
  <action>
RED: add both cases to `describe('validateHarnessPurity')` and confirm the hyphen case fails.
GREEN: in `SERIES_PATH_RE` and `SERIES_KEY_RE`, replace the leading `\b` with `(?<![A-Za-z0-9_-])`. Do not exclude `/`, so nested and linked paths still match. Leave `DECISION_LINK_RE` alone. Any comment added must not spell a concrete series path.
  </action>
  <verify>
    <automated>npm test && npm run check && node scripts/validate.mjs</automated>
  </verify>
  <done>Hyphenated text is clean, real paths are still flagged, full suite and check pass, live vault reports 0 findings</done>
</task>

</tasks>

<verification>
`npm test`, `npm run check` and `node scripts/validate.mjs` all pass.
</verification>

<success_criteria>
Warnings 1 and 3 in 08-VERIFICATION.md are closed by regression tests; no existing test changed.
</success_criteria>

<output>
After completion, create `.planning/quick/261216-fgu-fix-phase-8-history-ancestry-and-hyphena/261216-fgu-SUMMARY.md`
</output>
