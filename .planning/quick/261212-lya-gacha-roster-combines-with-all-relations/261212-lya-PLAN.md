---
phase: quick-261212-lya
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - _studio/facets/relationship.none/MODULE.md
  - _studio/facets/relationship.gacha-roster/MODULE.md
  - _studio/facets/relationship.gacha-roster/conventions.md
  - _studio/facets/relationship.gacha-roster/checklist.md
  - _studio/schemas/facet.md
  - .claude/skills/pfs/skills/new-series/SKILL.md
  - scripts/test/facets.test.mjs
autonomous: true
requirements: [QUICK-261212-lya]

must_haves:
  truths:
    - "Composition check for relationship.none + relationship.gacha-roster reports no conflict"
    - "Composition check for relationship.none + relationship.harem still reports exactly one conflict"
    - "relationship.gacha-roster + relationship.harem stays clean (D-18)"
    - "gacha-roster MODULE and checklist tell the author not to declare it alone: pair it with harem or none so romance expectations are set at the start"
    - "Rance is a gacha-roster touchstone stated only as roster-as-harem; FGO's take notes flirting companions with no consummated romance (pairs with none)"
  artifacts:
    - path: "_studio/facets/relationship.none/MODULE.md"
      provides: "conflicts_with harem only; Combines with says gacha-roster may be declared with it"
      contains: 'conflicts_with: ["relationship.harem"]'
    - path: "_studio/facets/relationship.gacha-roster/MODULE.md"
      provides: "empty conflicts_with; Combines with covers harem, none, future noharem, and the don't-declare-alone note"
      contains: "conflicts_with: []"
    - path: "_studio/facets/relationship.gacha-roster/checklist.md"
      provides: "GR-09 romance-expectation pairing item"
      contains: "GR-09 [G4]"
    - path: "scripts/test/facets.test.mjs"
      provides: "fixture and real-content tests for none + gacha-roster being clean"
  key_links:
    - from: "_studio/facets/relationship.none/MODULE.md conflicts_with"
      to: "_studio/facets/relationship.gacha-roster/MODULE.md conflicts_with"
      via: "symmetry test in phase 3 completeness"
      pattern: "conflicts are symmetric"
---

<objective>
Apply the author's decision (2026-12-12, after Phase 3 UAT): `relationship.gacha-roster` combines with every other relationship facet. Remove the `relationship.none` x `relationship.gacha-roster` conflict on both sides, keep `relationship.none` x `relationship.harem` as a conflict, and add prose plus a checklist item saying gacha-roster should not be declared alone (pair it with harem or none, or `relationship.noharem` once that deferred facet exists).

Purpose: the roster is a collection mechanic, not a romance statement; readers want the romance expectation laid out at the start, so a second relationship facet carries it.
Output: edited facet notes, schema composition rules, new-series wording, updated tests.

Discretion call (planner): the "don't declare alone" rule is prose + checklist item GR-09 only. `scripts/lib/facets.mjs` is NOT changed (no new ASK finding); the library reads `conflicts_with` from frontmatter, so removing the pair needs no code change.
</objective>

<execution_context>
@$HOME/.claude/get-shit-done/workflows/execute-plan.md
@$HOME/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.claude/rules/pfs-core.md
@.claude/rules/pfs-harness-dev.md
@_studio/schemas/facet.md
@_studio/facets/relationship.none/MODULE.md
@_studio/facets/relationship.gacha-roster/MODULE.md
@_studio/facets/relationship.gacha-roster/conventions.md
@_studio/facets/relationship.gacha-roster/checklist.md
@.planning/phases/03-genre-facets-and-tone-profiles/03-13-SUMMARY.md

Facts gathered by the planner (no exploration needed):
- `scripts/lib/facets.mjs:52` loads `conflicts: toList(fm.conflicts_with)`; conflicts are pure frontmatter data.
- `scripts/test/facets.test.mjs:57-68` FIXTURE_FACETS has
  `'relationship.none': { conflicts: ['relationship.harem', 'relationship.gacha-roster'] }` and
  `'relationship.gacha-roster': { conflicts: ['relationship.none'] }`.
  Existing unit tests at ~140 (harem + gacha-roster fine) and ~145 (none + harem: one conflict) use `check([...])`.
- Real-content tests in `describe('phase 3 completeness')` (~398-490) use `run([...facets], tone)` against the live catalog; includes a symmetry test ("conflicts are symmetric"), a D-18 clean test (~457), and "relationship.none + relationship.harem: exactly one conflict" (~463).
- Checklist line format: `- [ ] <PREFIX>-NN [G<n>] <item>`; IDs never renumber; relationship items are `[G4]`. GR-01..GR-08 exist; next is GR-09.
- `_studio/schemas/facet.md:60-66` lists conflict pairs incl. `relationship.none` x `relationship.gacha-roster` and the D-18 line.
- `.claude/skills/pfs/skills/new-series/SKILL.md:19` states composition rules: "one or more relationship facets (`relationship.none` for no relationship structure)".
- `scripts/check-foundation.mjs`, `promote/composition.md`, `_studio/STUDIO.md`: grep found no wording assuming this conflict; no edits needed (STUDIO.md facet table rows are unaffected).
- `relationship.none` other parts (conventions, checklist, prompts, tropes, sheet-fields) never mention gacha-roster; only MODULE.md needs editing.
</context>

<tasks>

<task type="auto">
  <name>Task 1: Remove the none x gacha-roster conflict in facet notes, schema and new-series wording</name>
  <files>_studio/facets/relationship.none/MODULE.md, _studio/facets/relationship.gacha-roster/MODULE.md, _studio/facets/relationship.gacha-roster/conventions.md, _studio/facets/relationship.gacha-roster/checklist.md, _studio/schemas/facet.md, .claude/skills/pfs/skills/new-series/SKILL.md</files>
  <action>
Use Edit only (no Bash writes to vault notes). Keep `_studio` generic: no series content; source-work names as touchstones are fine. Do not invent plot details for any source work.

1. `_studio/facets/relationship.none/MODULE.md`:
   - Frontmatter: `conflicts_with: ["relationship.harem"]`.
   - Summary: keep the meaning, but add one sentence that when declared with `relationship.gacha-roster` it states the romance expectation: roster bond levels and unit stories run, but no romance is consummated and none organizes the plot (companions may flirt, as in Fate/Grand Order).
   - What it adds: change "An explicit non-harem, non-roster relationship slot" to "An explicit non-harem relationship slot, alone or as the romance expectation beside `relationship.gacha-roster`".
   - Combines with: keep the harem conflict bullet; replace the gacha-roster conflict bullet with "**May be declared with `relationship.gacha-roster`** (author decision 2026-12-12): the roster supplies bond levels and unit stories; this facet tells readers no romance is consummated, for example companions who flirt with no relationship consummated, as in Fate/Grand Order." Keep the "Fits any progression, interface and skin facet" bullet.

2. `_studio/facets/relationship.gacha-roster/MODULE.md`:
   - Frontmatter: `conflicts_with: []`.
   - Combines with: remove the "Conflicts with `relationship.none`" bullet. Add as the first bullet: "**Do not declare it alone.** The roster is a collection mechanic, not a romance statement, and readers usually want the romance expectation laid out at the start. Pair it with `relationship.harem` (roster-as-harem, as in Rance) or `relationship.none` (companions flirt but no romance is consummated, as in Fate/Grand Order). A future `relationship.noharem` facet (deferred) will also combine with it." Keep the D-18 harem bullet. Add: "**May be declared with `relationship.none`** (author decision 2026-12-12): bond levels unlock unit stories, but no romance is consummated." Keep the progression/interface bullets.
   - Summary: after "Romance routes are optional." add "Declare it beside `relationship.harem` or `relationship.none` so the romance expectation is explicit."

3. `_studio/facets/relationship.gacha-roster/conventions.md` Touchstones:
   - Fate/Grand Order: keep the existing description and take; append "Companions flirt, but no romance is consummated: pairs with `relationship.none`."
   - Add a bullet: "**Rance** (game series): the roster is a harem. Take: roster-as-harem; pairs with `relationship.harem`." Nothing more about Rance.
   - In Ladder shapes "Bond levels" bullet, add after the harem sentence: "With `relationship.none`, bond levels unlock unit stories without a romance payoff."

4. `_studio/facets/relationship.gacha-roster/checklist.md`: append
   `- [ ] GR-09 [G4] The series declares a romance-expectation facet beside the roster (`relationship.harem` or `relationship.none`), so readers know at the start whether romance is consummated.`
   Do not renumber existing items.

5. `_studio/schemas/facet.md` Composition rules: delete the `relationship.none` x `relationship.gacha-roster` conflict line. Replace the D-18 line with: "`relationship.gacha-roster` may be declared with every other relationship facet: `relationship.harem` (D-18) and `relationship.none` (author decision 2026-12-12). It should not be declared alone; pair it with one of them so the romance expectation is explicit (prose and checklist GR-09, not a composition warning)."

6. `.claude/skills/pfs/skills/new-series/SKILL.md` line 19: after "(`relationship.none` for no relationship structure)" add ", and `relationship.gacha-roster` paired with `relationship.harem` or `relationship.none` rather than alone". Change nothing else.

Fix any "Frontmatter lint (write)" report in the same turn.
  </action>
  <verify>
    <automated>cd C:/Users/rebel/.vault/ProgFantasyStudio && grep -rn "none\` x \`relationship.gacha-roster\|Conflicts with \`relationship.gacha-roster\|Conflicts with \`relationship.none\`" _studio/facets/relationship.none _studio/facets/relationship.gacha-roster _studio/schemas/facet.md; test $? -eq 1 && grep -q "GR-09 \[G4\]" _studio/facets/relationship.gacha-roster/checklist.md && grep -q "Rance" _studio/facets/relationship.gacha-roster/conventions.md && node scripts/check-foundation.mjs</automated>
  </verify>
  <done>Both MODULEs no longer list the none/gacha-roster conflict (frontmatter and prose); harem MODULE untouched; schema rules updated; GR-09 present; Rance and FGO touchstones as specified; check-foundation passes; no lint errors.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 2: Update facet tests for the removed conflict</name>
  <files>scripts/test/facets.test.mjs</files>
  <behavior>
    - Fixture unit test: check(['progression.a','interface.x','relationship.none','relationship.gacha-roster','skin.s']) returns no findings.
    - Fixture unit test (existing, ~145): none + harem still yields exactly one symmetric conflict.
    - Real-content test: run(['progression.levels-classes','interface.system-ui','relationship.none','relationship.gacha-roster','skin.modern']) has zero findings of kind 'conflict' (assert findings deepEqual [] if it is otherwise clean, matching the D-18 test).
    - Real-content test: relationship.gacha-roster's conflicts list is empty and relationship.none's conflicts list equals ['relationship.harem'] (catalog.get(id).conflicts).
    - Existing symmetry test and none + harem real test still pass unchanged.
  </behavior>
  <action>
In FIXTURE_FACETS set `'relationship.none': { conflicts: ['relationship.harem'] }` and `'relationship.gacha-roster': {}` (mirrors the real notes). Next to the existing "relationship.harem + relationship.gacha-roster is fine (D-18)" unit test, add "relationship.none + relationship.gacha-roster is fine (author decision 2026-12-12)" asserting `findings` deepEqual `[]`. In `describe('phase 3 completeness')`, after the "relationship.none + relationship.harem: exactly one conflict" test, add the two real-content tests from the behavior block. Do not change `scripts/lib/facets.mjs`. Run the suite; if any other existing test assumed the old pair (none found by grep), adjust it to the new rule.
  </action>
  <verify>
    <automated>cd C:/Users/rebel/.vault/ProgFantasyStudio && npm test && node scripts/check-foundation.mjs</automated>
  </verify>
  <done>npm test passes with the new tests; none + harem still conflicts; none + gacha-roster and harem + gacha-roster are clean; check-foundation passes.</done>
</task>

</tasks>

<verification>
- `npm test` passes.
- `node scripts/check-foundation.mjs` passes.
- `grep -rn "gacha-roster" _studio/facets/relationship.none/MODULE.md` shows only "May be declared with" wording, no conflict.
- `_studio/facets/relationship.harem/MODULE.md` is unchanged (`git diff --stat` does not list it).
</verification>

<success_criteria>
- relationship.gacha-roster combines with every relationship facet; relationship.none x relationship.harem stays a conflict.
- gacha-roster MODULE, schema, new-series skill and checklist GR-09 say to pair it with harem or none (noharem once it exists) rather than declaring it alone.
- Rance appears only as "the roster is a harem"; FGO take notes no consummated romance.
- No library change; tests cover the new rule.
</success_criteria>

<output>
After completion, create `.planning/quick/261212-lya-gacha-roster-combines-with-all-relations/261212-lya-SUMMARY.md`
</output>
