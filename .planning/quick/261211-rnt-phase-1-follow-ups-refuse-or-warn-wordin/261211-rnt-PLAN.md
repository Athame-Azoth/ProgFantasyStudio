---
phase: quick-261211-rnt
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - .claude/rules/pfs-core.md
  - .claude/rules/pfs-harness-dev.md
  - .claude/output-styles/dev-editor.md
  - scripts/check-foundation.mjs
autonomous: true
requirements: [PHASE1-FOLLOWUPS]

must_haves:
  truths:
    - "pfs-core.md says planning work refuses or warns on an incomplete foundation, and that the author may override either"
    - "The test codeword ANVIL-HEARTH-42 no longer appears anywhere in .claude/, scripts/ or CLAUDE.md"
    - "dev-editor.md harness scope list includes root config files, matching pfs-core Scope"
    - "check-foundation and the unit tests both pass after the edits"
  artifacts:
    - path: ".claude/rules/pfs-core.md"
      contains: "refuses or warns before proceeding (principle 3). The author may override either; record that they did."
    - path: ".claude/rules/pfs-harness-dev.md"
      provides: "Harness rule without the Plan 07 load-check marker"
    - path: ".claude/output-styles/dev-editor.md"
      contains: "`.claude/` or root config files"
    - path: "scripts/check-foundation.mjs"
      provides: "rules/claudemd/style groups without codeword assertions, with pins for the new wording"
  key_links:
    - from: "scripts/check-foundation.mjs"
      to: ".claude/rules/pfs-core.md"
      via: "coreNeedles / includes() check on the refuse-or-warn sentence"
      pattern: "refuses or warns"
    - from: "scripts/check-foundation.mjs"
      to: ".claude/output-styles/dev-editor.md"
      via: "groupStyle includes() check on root config files"
      pattern: "root config files"
---

<objective>
Close three Phase 1 follow-ups recorded in 01-07-SUMMARY.md: align the foundation-gate wording in pfs-core.md with "refuse or warn", remove the Plan 07 test codeword from the harness rule and its check-foundation assertions, and add root config files to the dev-editor harness scope list.

Purpose: The always-loaded rule must match the PROJECT/CLAUDE.md constraint the author confirmed; the codeword was a one-time load-check marker and is now noise in loaded instructions.
Output: Three edited instruction files and an updated scripts/check-foundation.mjs that still passes.
</objective>

<execution_context>
@$HOME/.claude/get-shit-done/workflows/execute-plan.md
@$HOME/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md
@.claude/rules/pfs-core.md
@.claude/rules/pfs-harness-dev.md
@.claude/output-styles/dev-editor.md
@scripts/check-foundation.mjs

Planner findings (verified by grep):
- The ONLY foundation-gate "warn" wording in pfs-core.md is line 28 (Canon discipline). Router, Scope and procedures do not mention the gate. No other `.claude/` file mentions "warn" for the gate.
- check-foundation.mjs pins NO pfs-core wording for the gate today, and does not check dev-editor.md body text at all (groupStyle only checks frontmatter name, keep-coding-instructions, settings outputStyle, plugin enable).
- Codeword references in check-foundation.mjs (groupRules, ~lines 220-251; groupClaudemd ~line 268):
  ```js
  const CODEWORD = 'ANVIL-HEARTH-42';                       // line 220
  check(g, `${dev} body contains the harness codeword line`, () => {   // 245-248
    const lines = body(dev).split('\n').map((l) => l.replace(/\r$/, ''));
    return want(lines.includes(`Harness rule codeword: ${CODEWORD}`), 'codeword line not found');
  });
  for (const f of [core, content]) {                         // 249-251
    check(g, `${f} does not contain the harness codeword`, () => want(!read(f).includes(CODEWORD), 'codeword leaked'));
  }
  for (const n of ['/progfantasy:', 'ANVIL-HEARTH-42']) {     // 268 in groupClaudemd
  ```
- Helpers available in check-foundation.mjs: `check(group, label, fn)`, `want(cond, msg)`, `read(path)`, `fm(path)`, `body(path)`.

Locked decisions (author, do not revisit):
- D-01: pfs-core.md line 28 becomes exactly: `- When the world/system foundation is incomplete, planning work (protagonist, outline, heroine plots) refuses or warns before proceeding (principle 3). The author may override either; record that they did.`
- D-02: Remove lines 9-10 of pfs-harness-dev.md (codeword line and "(Load-check marker ...)" line) and all matching check-foundation assertions, including 'ANVIL-HEARTH-42' in the groupClaudemd stale-names list. Do NOT edit anything under `.planning/phases/` (history legitimately records the codeword).
- D-03: dev-editor.md "## Harness work" line reads "...works on `.planning/`, `scripts/`, `.claude/` or root config files, ..." matching pfs-core Scope.
- OUT OF SCOPE: root CLAUDE.md (GSD-managed placeholder sections). Do not touch CLAUDE.md.
</context>

<tasks>

<task type="auto">
  <name>Task 1: Edit the three instruction files (D-01, D-02, D-03)</name>
  <files>.claude/rules/pfs-core.md, .claude/rules/pfs-harness-dev.md, .claude/output-styles/dev-editor.md</files>
  <action>
Use the Edit tool (not Bash writes); keep LF line endings.
1. pfs-core.md (per D-01): replace line 28 `- When the world/system foundation is incomplete, planning work (protagonist, outline, heroine plots) warns before proceeding (principle 3). The author may override; record that they did.` with the exact D-01 sentence. Change nothing else in pfs-core.md (planner confirmed no other gate wording exists).
2. pfs-harness-dev.md (per D-02): delete the two lines `Harness rule codeword: ANVIL-HEARTH-42` and `(Load-check marker for Plan 07. If asked for the harness codeword, give it only if this rule is in your loaded instructions.)`. Result: `# Harness development mode`, one blank line, then `You are working on the harness itself, not on a series.` Keep frontmatter paths untouched.
3. dev-editor.md (per D-03): in the line under `## Harness work`, change ``works on `.planning/`, `scripts/` or `.claude/`, follow`` to ``works on `.planning/`, `scripts/`, `.claude/` or root config files, follow``. Rest of the line unchanged.
  </action>
  <verify>
    <automated>grep -c "refuses or warns before proceeding (principle 3). The author may override either; record that they did." .claude/rules/pfs-core.md && ! grep -n "ANVIL-HEARTH-42\|Load-check marker" .claude/rules/pfs-harness-dev.md && grep -c '`.claude/` or root config files, follow' .claude/output-styles/dev-editor.md</automated>
  </verify>
  <done>pfs-core line 28 matches D-01 exactly; harness-dev has no codeword or marker line; dev-editor Harness work line includes root config files.</done>
</task>

<task type="auto">
  <name>Task 2: Update check-foundation assertions and run the full suite</name>
  <files>scripts/check-foundation.mjs</files>
  <action>
Per D-02, in groupRules: delete `const CODEWORD = 'ANVIL-HEARTH-42';`, delete the `${dev} body contains the harness codeword line` check, and delete the `for (const f of [core, content])` loop asserting "does not contain the harness codeword". If `content` or `body` become unused anywhere, leave them if still used elsewhere (content IS still used by the later frontmatter-paths check; keep it). In groupClaudemd change `for (const n of ['/progfantasy:', 'ANVIL-HEARTH-42'])` to `for (const n of ['/progfantasy:'])`.
Discretion (pin the new wording so it cannot silently regress): in groupRules add `'refuses or warns before proceeding'` to the `coreNeedles` array. In groupStyle add one check: `check(g, \`${style} harness scope includes root config files\`, () => want(read(style).includes('or root config files'), 'string not found'));`.
Do not touch CLAUDE.md or `.planning/phases/`.
  </action>
  <verify>
    <automated>node --test "scripts/test/*.test.mjs" && node scripts/check-foundation.mjs && ! grep -rn "ANVIL-HEARTH-42" .claude scripts CLAUDE.md</automated>
  </verify>
  <done>Unit tests and check-foundation both exit 0 (0 failed); grep for the codeword in .claude, scripts and CLAUDE.md prints nothing; new pins for refuse-or-warn and root config files pass.</done>
</task>

</tasks>

<verification>
- `node --test "scripts/test/*.test.mjs"` exits 0
- `node scripts/check-foundation.mjs` exits 0
- `grep -rn "ANVIL-HEARTH-42" .claude scripts CLAUDE.md` prints nothing
- `git diff --stat` shows only the four files in files_modified (plus SUMMARY/STATE docs)
</verification>

<success_criteria>
All three follow-ups closed exactly per D-01..D-03, CLAUDE.md and phase history untouched, full suite green.
</success_criteria>

<output>
After completion, create `.planning/quick/261211-rnt-phase-1-follow-ups-refuse-or-warn-wordin/261211-rnt-SUMMARY.md`
</output>
