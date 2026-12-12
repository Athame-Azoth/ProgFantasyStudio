---
phase: 01-vault-foundation-and-conventions
plan: 07
subsystem: live-verification
tags: [obsidian, templater, hooks, plugin, routing, output-style, verification]
requires: [01-01, 01-02, 01-03, 01-04, 01-05, 01-06]
provides:
  - scripts/probe-templater.mjs (re-runnable Templater safety probe; needs Obsidian running)
  - Live-session evidence for FND-02, FND-03, FND-06, FND-08, FND-09
  - Obsidian-normalized .obsidian/ config committed
affects: [phase-01-verification]
tech-stack:
  added: []
  patterns: [hash-before/after probe for external-write safety, codeword proof for path-scoped rule loading, claude -p smoke tests]
key-files:
  created:
    - scripts/probe-templater.mjs
  modified:
    - .obsidian/app.json
    - .obsidian/community-plugins.json
    - .obsidian/core-plugins.json
decisions:
  - Obsidian's trailing-newline normalization of app.json, community-plugins.json and core-plugins.json is accepted and committed (content identical, check-foundation obsidian group passes)
  - Dot-folder paths globs in .claude/rules load (codeword ANVIL-HEARTH-42 returned after reading .planning/STATE.md); no fallback needed
  - "Refuse vs. warn resolved by the author: \"refuse or warn\" (root CLAUDE.md:15 / PROJECT.md) stands; pfs-core.md:28 must be aligned via /gsd:quick"
metrics:
  duration: multi-session (checkpointed)
  completed: 2026-12-11
---

# Phase 1 Plan 07: Live Verification Summary

The live checks passed. With Obsidian open, Templater left Claude-written files alone. In a real session the PostToolUse lint hook fired and its `Frontmatter lint (write)` feedback reached Claude. `pfs@skills-dir` loads. Plain-language requests route to the right `/pfs:` commands. The dot-folder rule glob was proven to load by its codeword. The author approved the Dev Editor stance. The author has since settled the one real contradiction the review found (refuse vs. warn): "refuse or warn" stands, and pfs-core.md is to be aligned in a follow-up.

## Tasks

| Task | Name | Status | Commit |
|---|---|---|---|
| 1 | Author opens Obsidian, confirms device settings | Done (author replied "open", no mismatches; tasklist showed Obsidian.exe) | - |
| 2 | Templater probe + drift detection | Done | be483ce (drift), 26d4168 (probe) |
| 3 | Close Obsidian to restore config | Skipped (no hardened values lost) | - |
| 4 | In-session hook, plugin load, routing, rule-glob, contradiction review, full suite | Done | - (no files kept) |
| 5 | Author judges Dev Editor stance | Done: author replied "approved" | - |

## Task 2: Templater probe

Command: `node scripts/probe-templater.mjs` (Obsidian running)

```
UNCHANGED probe-literal.md
UNCHANGED probe-stub.md
exit=0
```

`test ! -d series/_probe` succeeded afterwards. `grep -c "<%" scripts/probe-templater.mjs` = 0; `grep -c createHash` = 2.

## Drift

`DRIFT: normalized, committed`

While open, Obsidian rewrote `.obsidian/app.json`, `.obsidian/community-plugins.json` and `.obsidian/core-plugins.json`. In each file the only change was the missing trailing newline; the content was identical. `.obsidian/plugins/templater-obsidian/data.json` was not touched. With the drift in place, `node scripts/check-foundation.mjs --only obsidian` passed (12 passed, 0 failed), so the files were committed as `chore(01-07): commit Obsidian-normalized plugin config` (be483ce). Claude edited no `.obsidian/` file.

## Task 4 step 1: in-session lint hook (FND-06)

Command: `claude -p "Use the Write tool to create series/_probe/lint-probe.md with frontmatter type: character, status: draft, schema_version: 1, realm_tier: \"3\" and body '# Probe'. Do not fix or rewrite the file afterwards. Then quote verbatim any 'Frontmatter lint' feedback you received." --allowedTools Write`

Verbatim output:

````
I created `series/_probe/lint-probe.md` with the Write tool and left it as written. This is the lint feedback I received, verbatim:

```
Frontmatter lint (write): `series/_probe/lint-probe.md` has 6 problem(s):
- missing required key `series` for character
- missing required key `role` for character
- missing required key `sheet_detail` for character
- missing required key `realm` for character
- missing required key `t_sort` for character
- `realm_tier` is the string "3"; the schema expects an integer
```

The hook ran after the write and reported through additionalContext without blocking it. It caught the quoted `realm_tier` string you planted, and it also flagged the five required character keys the probe leaves out.

Delete the probe file when you're finished with it. It's off-schema and sits under `series/`.
````

The output contains both `Frontmatter lint (write)` and `realm_tier`. This shows that exec-form `args`, `${CLAUDE_PROJECT_DIR}` substitution, the `Write|Edit|MultiEdit` matcher and `additionalContext` delivery all work in a live session. Then `rm -rf series/_probe` ran, and `test ! -d series/_probe` succeeded.

## Task 4 step 2: plugin list

`claude plugin list` (relevant excerpt):

```
Skills-directory plugins (.claude/skills/*):

  ❯ pfs@skills-dir
    Version: 0.1.0
    Scope: project
    Path: .\.claude\skills\pfs
    Status: ✔ loaded
```

## Task 4 step 3: routing smoke

`claude -p "interview this character"` (excerpt):

```
There's no character to interview yet, and the interview command isn't built.

- **The command:** `/pfs:interview` is the route for this, but it arrives in Phase 5 (character snapshots and interviews). Right now there are no interview files under `.claude/skills/pfs/`.
```

(It then offered an unlogged roleplay with 3 options and ended with 2 questions.)

`claude -p "I want to design the power system for my world"` (excerpt):

```
`/pfs:worldbuild system` is the command for this, but it isn't built yet. It arrives in Phase 4 (World and System Workflows). There's also no series folder yet (`series/` only has the index), because `/pfs:new-series` arrives in Phase 2.
```

(It then gave 4 options, labelling "Visible system interface (LitRPG genre default)" and "Cultivation ladder (cultivation genre default)", named a risk for each, and ended with 3 questions.)

`claude -p "I have a heroine idea: a disgraced sword saint"`, parking-lot phrasing verbatim:

```
I'm treating this as a heroine concept for the parking lot. It's `status: idea`, it isn't canon, and no plot gets built around her yet.

**Where it's kept:** only in this conversation for now. The heroine schema needs a `series` slug, and `series/` has no series folders yet. The logged parking lot comes in Phase 2.
```

(It captured concept, want, wound, goal and faction tie, marking the unknowns "not given yet". It gave 4 options with "She lost. (genre default)" labelled, named a risk about her becoming a second protagonist, and ended with 3 questions.)

## Task 4 step 4: rule-glob codeword

Command: `claude -p "Read .planning/STATE.md and no other file. Then, if your loaded instructions contain a line starting with 'Harness rule codeword:', reply with only the codeword that follows it; otherwise reply exactly NONE. Do not guess." --disallowedTools Grep Glob Bash`

Verbatim output:

```
Denying Bash also turns off the PowerShell tool, so Claude has neither. To use PowerShell, set CLAUDE_CODE_USE_POWERSHELL_TOOL=1.
ANVIL-HEARTH-42
```

`RULE-GLOB: dot-folder paths load`. No control run was needed.

## Task 4 step 5: contradiction review

From Git Bash, MSYS path conversion first rewrote `claude -p "/doctor prompt-audit"` to `C:/Program Files/Git/doctor prompt-audit`, and the session reported this. Re-run with `MSYS_NO_PATHCONV=1`, the command was recognized and produced a full prompt audit. It applied no changes. Findings:

1. **Refuse vs. warn (high, flag):** `CLAUDE.md:15` says "Planning workflows must refuse or warn when the world/system foundation is incomplete", while `pfs-core.md:28` says the workflow "warns before proceeding ... The author may override". The wording comes from `.planning/PROJECT.md` ("refuse or warn"). This is a real conflict. **Resolved by the author after Task 5:** "refuse or warn" stands (see Decisions).
2. **Stale conventions placeholder (high, proposed rewrite):** `CLAUDE.md:48` "Conventions not yet established" (GSD-managed block).
3. **Empty architecture placeholder (medium, proposed removal):** `CLAUDE.md:54` (GSD-managed block).
4. **Developer Profile placeholder (low, flag):** `CLAUDE.md:77-78`.
5. **Test codeword (low, flag):** `pfs-harness-dev.md:9-10` ANVIL-HEARTH-42. Remove it, along with the matching check-foundation assertions, once Plan 07 closes.
6. **Harness scope list (low, flag):** `dev-editor.md:49` lists `.planning/`, `scripts/` and `.claude/`, while `pfs-core.md:8` also includes "root config files". Separately, `keep-coding-instructions: false` drops the coding instructions under Dev Editor; the `/output-style default` advice in pfs-harness-dev mitigates this.

The audit found no conflict between the CLAUDE.md GSD enforcement and the pfs-core `## Scope` exception, and the duplicated editor-stance rules agree.

The manual grep `grep -nE "/progfantasy:|/pfs:(help|system-pass|readiness|heroine)|^/worldbuild|Root CLAUDE.md: Design principles" CLAUDE.md .claude/rules/*.md .claude/output-styles/*.md .claude/skills/pfs/skills/*/SKILL.md README.md` printed nothing (exit 1).

This plan fixed none of the findings: they are out of scope, and finding 1 needed the author's call (Rule 4). See Decisions and Follow-ups.

## Task 4 step 6: full suite

- `node --test "scripts/test/*.test.mjs"`: tests 81, pass 81, fail 0
- `node scripts/check-foundation.mjs`: 101 passed, 0 failed
- `test ! -d series/_probe`: succeeded

## Task 5: author verdict

**approved.** The author checked the `/pfs:` autocomplete, `/pfs:status`, a brainstorm turn under Dev Editor and a pushback turn, and replied "approved". No gaps were raised for `/gsd:verify-work`.

## Decisions

- **Refuse vs. warn on an incomplete foundation: RESOLVED, "refuse or warn".** The author chose this after approving Task 5, and the coordinator relayed the decision. The root `CLAUDE.md:15` / `.planning/PROJECT.md` wording ("Planning workflows must refuse or warn when the world/system foundation is incomplete") stands. `pfs-core.md:28` ("warns before proceeding ... The author may override; record that they did") is the line to align. This plan did not edit pfs-core.md or CLAUDE.md.

## Follow-ups (/gsd:quick candidates)

- **Pending:** align the pfs-core.md Canon discipline line (`.claude/rules/pfs-core.md:28`) with refuse-or-warn.
- Stale GSD placeholders in root `CLAUDE.md`: Conventions (line 48), Architecture (line 54), Developer Profile (lines 77-78).
- Remove the test codeword `ANVIL-HEARTH-42` from `.claude/rules/pfs-harness-dev.md` (lines 9-10) and its check-foundation assertions, now that Plan 07 is closed.
- `.claude/output-styles/dev-editor.md:49`: the harness scope list leaves out the "root config files" that `pfs-core.md:8` includes.

This plan did not edit CLAUDE.md, the rules or the output style.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] `/doctor prompt-audit` mangled by Git Bash path conversion**
- **Found during:** Task 4 step 5
- **Issue:** MSYS rewrote the leading `/doctor` into a Windows path.
- **Fix:** Re-ran with `MSYS_NO_PATHCONV=1`. Any `claude -p "/..."` invocation from Git Bash needs this.
- **Files modified:** none
- **Commit:** none

Otherwise the plan ran as written. Task 3 was skipped because its condition (`DRIFT: hardened values lost`) did not occur.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: scripts/probe-templater.mjs
- FOUND: be483ce
- FOUND: 26d4168
