---
phase: 01-vault-foundation-and-conventions
verified: 2026-12-11T00:00:00Z
status: passed
score: 5/5 success criteria verified (35/35 plan must-have truths)
re_verification: false
---

# Phase 1: Vault Foundation and Conventions Verification Report

**Phase Goal:** The vault has fixed conventions (layout, schemas, integer ordering fields, routing, editor stance) that every later workflow writes against, so no note ever needs migrating.
**Verified:** 2026-12-11
**Status:** passed
**Re-verification:** No, initial verification

Live-session evidence recorded in 01-07-SUMMARY.md is accepted as human-verified, per the orchestrator's instruction. That covers the Templater probe with Obsidian open, the live lint-hook fire, `claude plugin list`, the routing smoke tests, the rule-glob codeword and the author's approval of Dev Editor. It was not re-run.

## Goal Achievement

### Observable Truths (ROADMAP Success Criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Documented layout separates harness / author-private / content; a fresh clone restores the curated `.obsidian/` without workspace/cache noise | VERIFIED | README.md:9-11 has the three-layer table. `series/SERIES-INDEX.md`, `_author/AUTHOR.md` and `_studio/STUDIO.md` are tracked. `git ls-files .obsidian` lists app, appearance, community-plugins, core-plugins, types.json and the dataview/templater plugin files. `.gitignore` excludes workspace.json, workspace-mobile.json, workspaces.json, cache and .trash. |
| 2 | A Claude-written file keeps its literal content when Obsidian opens it, uses LF and has an ASCII filename | VERIFIED | Templater data.json: templates_folder `_studio/templates`, mode `folder`, `only_trigger_for_matching_files: true`, empty folder_templates/file_templates, series/_author/_studio/scripts ignored on creation. The core `templates` plugin is off. The live probe returned UNCHANGED for both probe notes (01-07-SUMMARY). `.gitattributes` has `* text=auto eol=lf`. `git ls-files --eol` shows no non-LF text file. No tracked path contains a non-ASCII character. `_studio/schemas/filenames.md` documents the convention. |
| 3 | Every FND-04 note type has a schema doc with type/status/schema_version and integer ordering fields; the lint hook flags off-schema writes | VERIFIED | 11 type docs exist (world, faction, system, realm, technique, character, snapshot, heroine, decision, session, outline), plus schema.md, _fields.md and filenames.md. `_fields.md` registers `realm_tier` and `t_sort` as int, with the `t_sort` formula. schemas.test.mjs checks that ordering fields are int, that the status ladder holds and that every example lints clean. The PostToolUse hook is wired in settings.json for Write/Edit/MultiEdit and Read, in exec form with `${CLAUDE_PROJECT_DIR}`. In a live session it reported "Frontmatter lint (write)" with the `realm_tier` string error. |
| 4 | Plain-language requests are routed by the always-loaded `pfs-core.md` (<200 lines; root CLAUDE.md stays GSD's), and commands sit under `/pfs:` | VERIFIED | pfs-core.md is 94 lines and its Router table includes brainstorm and interview. Root CLAUDE.md keeps the GSD sections and carries a scope note pointing to pfs-core.md (line 57). The plugin `.claude/skills/pfs/` contains exactly 8 skills, all `disable-model-invocation: true`. Stubs name the phase that delivers them. Live evidence: `pfs@skills-dir` loaded, and "interview this character" routed to `/pfs:interview`. |
| 5 | With Dev Editor on, Claude asks 1-3 questions per turn, names risks and gives no unexplained praise | VERIFIED (human) | dev-editor.md:17 sets 1-3 questions, :21-23 covers risks and pushback, :28-31 limits praise. settings.json sets `"outputStyle": "Dev Editor"`, which matches the style's name. The live routing turns showed 3-4 options with genre defaults labelled, named risks and 2-3 questions. The author replied "approved" in 01-07 Task 5. |

**Score:** 5/5 truths verified

### Plan must-haves (01-01 to 01-07)

All 35 frontmatter truths across the seven plans hold against the code, or against the accepted live evidence for 01-07.

### Required Artifacts

`gsd-tools verify artifacts` passed every artifact in every plan: 30/30 (01-01 5/5, 01-02 6/6, 01-03 5/5, 01-04 4/4, 01-05 5/5, 01-06 4/4, 01-07 1/1).

### Key Link Verification

`gsd-tools verify key-links` reported 8 links as unverified. Each failure came from the tool's path or pattern handling (a parenthetical in the `from` path, a glob placeholder, or regex escaping), not from missing wiring. All were checked by hand:

| From | To | Status | Manual evidence |
|------|----|--------|-----------------|
| package.json | yaml@2.9.1 | WIRED | package.json:14 `"yaml": "2.9.1"` |
| `_studio/schemas/<type>.md` | `_fields.md` | WIRED | schemas.test.mjs "real registry complete" passes. Every required/optional field is in the registry. |
| settings.json | `.claude/skills/pfs/` | WIRED | `enabledPlugins: {"pfs@skills-dir": true}`. check-foundation [style] passes. |
| CLAUDE.md scope note | pfs-core.md | WIRED | CLAUDE.md:30 and :57 reference `.claude/rules/pfs-core.md` |
| settings.json | lint-frontmatter.mjs | WIRED | args `["${CLAUDE_PROJECT_DIR}/scripts/lint-frontmatter.mjs", "--mode", "write"/"read"]` |
| types.json | _fields.md | WIRED | `node scripts/sync-types.mjs --check` prints "types.json in sync" (rc 0) |
| settings.json PostToolUse | lint hook live delivery | WIRED (human) | 01-07 live `claude -p` output quotes "Frontmatter lint (write)" |
| Others (6) | | WIRED | gsd-tools found the pattern in each source |

### Data-Flow Trace (Level 4)

Not applicable. This phase has no rendering components. The one generated artifact, `.obsidian/types.json`, is confirmed in sync with the registry.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Unit and integration tests | `node --test "scripts/test/*.test.mjs"` | 81 pass, 0 fail | PASS |
| Structural conventions | `node scripts/check-foundation.mjs` | 101 passed, 0 failed | PASS |
| Property types match registry | `node scripts/sync-types.mjs --check` | "types.json in sync" | PASS |
| LF in index and working tree | `git ls-files --eol` filtered for non-LF | no output | PASS |
| ASCII tracked filenames | node filter over `git ls-files` | 0 non-ASCII | PASS |

### Requirements Coverage

| Requirement | Source Plan(s) | Status | Evidence |
|-------------|---------------|--------|----------|
| FND-01 | 01-01 | SATISFIED | README vault map, tracked index notes for each layer |
| FND-02 | 01-06, 01-07 | SATISFIED | Curated .obsidian tracked, noise gitignored, Templater hardened, live probe UNCHANGED |
| FND-03 | 01-03, 01-04, 01-07 | SATISFIED | pfs-core.md (94 lines) has the nine principles and the router. Live routing confirmed. |
| FND-04 | 01-02, 01-06 | SATISFIED | 11 schema docs with type/status/schema_version, flat typed fields |
| FND-05 | 01-02, 01-05 | SATISFIED | realm_tier, t_sort and story_sort are int, with labels beside them. The linter flags string tiers and wrong sums. |
| FND-06 | 01-05, 01-07 | SATISFIED | PostToolUse hook, tests, live fire |
| FND-07 | 01-01, 01-02, 01-05 | SATISFIED | .gitattributes LF, filenames.md, linter checks CRLF and non-ASCII names |
| FND-08 | 01-03, 01-07 | SATISFIED | dev-editor.md is the default style and the author approved it |
| FND-09 | 01-04, 01-07 | SATISFIED | Exactly 8 `/pfs:` skills, plugin loaded live |

Every ID the roadmap maps to Phase 1 (FND-01 to FND-09) is claimed by at least one plan. None are orphaned.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `.claude/skills/pfs/skills/*/SKILL.md` (7 of 8) | - | "Not built yet" stubs | Info | Intended. FND-09 needs only the namespace and the 8 commands. Each stub names its delivering phase, which the router rule requires. |
| `.claude/rules/pfs-core.md` | 28 | "warns before proceeding" vs. the decided "refuse or warn" | Info | Follow-up the author has acknowledged. Not part of a Phase 1 success criterion; the ordering gate itself is Phase 4/6 work. |
| `CLAUDE.md` | 48, 54, 77-78 | Stale GSD placeholders | Info | Follow-up the author has acknowledged |
| `.claude/rules/pfs-harness-dev.md` | 9-10 | Test codeword ANVIL-HEARTH-42 | Info | Follow-up the author has acknowledged. check-foundation assertions need removing with it. |
| `.claude/output-styles/dev-editor.md` | 49 | Scope list omits "root config files" | Info | Follow-up the author has acknowledged |

No blockers.

### Human Verification Required

None outstanding. The live checks were done and recorded in 01-07-SUMMARY.md, and the author approved them.

### Gaps Summary

None. Every success criterion, plan must-have and requirement ID is met in the codebase. The four follow-ups the author has acknowledged are wording and cleanup items and break no success criterion.

---

_Verified: 2026-12-11_
_Verifier: Claude (gsd-verifier)_
