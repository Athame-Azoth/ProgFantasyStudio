# Phase 7: Progression Planning and Outline Workshop - Research

**Researched:** 2026-12-13
**Domain:** Claude Code skill and subagent authoring, Node ESM read-only helpers, the existing PFS canon pipeline
**Confidence:** HIGH for codebase findings (read from source); MEDIUM for the design recommendations

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### Outline depth and shape
- **D-01:** v1 workshops three levels: series, book and arc. Chapter-level notes remain valid under the schema but get no workflow.
- **D-02:** Sketch all, detail next. The series arc gives every book a few lines (tier reached, main threat, heroines, reset points). Only the book about to be written gets arcs and beats.
- **D-03:** For each book, Claude offers 2-4 spines built around different drivers (tier climb, faction conflict, heroine arc, and so on). The author picks or mixes. No fixed "power first" or "conflict first" order.
- **D-04:** One promote per outline: beats are discussed as numbered proposals in a session note, then one confirmation writes the whole outline note with its decisions. No continuously updated draft note.

#### Power-curve plan
- **D-05:** The tier-by-book grid is a section of the series-level outline note. No new note type.
- **D-06:** The grid tracks the MC (entry and exit tier per book, sideways axes), the threat ladder that scales with the MC, and reset points. Heroines and rivals are noted only where they matter.
- **D-07:** An outline that goes above the planned tier or past the declared ceiling is flagged, not blocked: Claude names the break, offers to change the outline or the grid, and accepts the author's call.
- **D-08:** Each planned reset point records the book, what relative standing the MC loses, what gains carry over, and the new top of the ladder.

#### Milestones to planned snapshots
- **D-09:** Claude proposes which milestones get a planned snapshot and the author accepts or drops each. Default candidates: tier breakthrough, major new path or ability, bond stage, major loss or reset, and each book's exit state.
- **D-10:** Planned snapshots are written with the outline: the same promote confirmation lists the outline and its planned snapshots. Detailed books only; sketched books get none.
- **D-11:** MC and heroines by default. Claude suggests a planned snapshot for a rival or antagonist when their tier matters to a book's threat ladder; the author decides.
- **D-12:** `pacing.mjs` reports facts (tiers gained per book, gaps between breakthroughs) plus soft flags for stalls, bunching and tier skips, relative to the series' own grid. No fixed or author-configured thresholds.

#### Checks and G6
- **D-13:** Conflict mix: Claude lists each conflict in the outline with what resolves it (power, social, moral, knowledge, relationship, cost). The author can overrule any tag. The check flags an outline where every conflict resolves by power.
- **D-14:** The continuity auditor (read-only) runs automatically before an outline's confirmation, so contradictions are fixed before they become canon. It also runs on request.
- **D-15:** G6 passes with a canon series arc including the power curve, plus a detailed Book 1: conflict mix checked, planned exit snapshots, no unresolved continuity findings. Later books do not gate.
- **D-16:** When a book outline moves a heroine's introduction or bond stage, the outline's confirmation also lists the heroine-note change, so her note stays the single source for placement.

#### Carried forward (locked earlier)
- Outlines and planned snapshots are canon-path writes through `/pfs:promote`. Planned snapshots stay `status: proposed`, never move the head sheet, and are revised as `_rN` files with `supersedes` (Phase 5 D-02, D-03).
- Heroine placement lives in heroine notes; the pacing preset and heat in STATE shape it (Phase 6 D-09..D-12, D-18).
- Planning with an incomplete G5 offers fill the gap, continue as draft, or record an override (`promote/gates.md`, Planning past an incomplete G5).
- Gate coverage is declared by `covers` on canon notes; items can be waived; gates pass at 100% with the author's confirmation or are overridden with a decision (Phase 4 D-07..D-10).
- Exactly 8 `/pfs:` commands. Everything here is `/pfs:outline`, a mode of it, or a router procedure.

### Claude's Discretion
- Outline note filenames, folders, and how arcs relate to their book note (separate `outline_level: arc` notes per D-01, linking scheme to be chosen).
- Format of the grid and threat ladder in the body, and what goes in flat frontmatter so `pacing.mjs` and Bases can read it.
- How conflict tags are stored.
- G6 checklist wording and ID prefix (mirroring `core-protagonist.md`), and how "no unresolved continuity findings" is evidenced.
- The continuity auditor's prompt, toolset and report shape (read-only, like `pfs-playability-reviewer`).
- How re-outlining handles planned snapshots that already exist (revision flow), and how the series sketch is updated when a book is detailed.
- Output layout of `pacing.mjs`, and any dashboard view.

### Deferred Ideas (OUT OF SCOPE)
None. Discussion stayed within phase scope. (Phase boundary: no chapter drafting.)
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| PLN-01 | Power-curve planner: tier-by-book grid, declared ceiling, sideways axes, scaling threat ladder, reset points | `pfs-power-curve` block in the series outline (Pattern 2), `outline/power-curve.md` procedure |
| PLN-02 | `/pfs:outline` workshops series arc and book outlines from world, cast, milestones, heroine beats | Replace the stub; skill plus procedure files; `promote/outline.md` writer (Patterns 1, 3, 4) |
| PLN-03 | Outline milestones produce planned snapshots for MC and heroines | Existing `snapshot-name`, `as-of --track planned`, guard hook; rules in Pattern 5 and Pitfalls 1-3 |
| PLN-04 | Conflict-mix check | `pfs-conflicts` block in the book outline, checked by `pacing.mjs` (Pattern 2) |
| PLN-05 | Read-only continuity auditor | `.claude/agents/pfs-continuity-auditor.md`, modelled on the playability reviewer (Pattern 6) |
| PLN-06 | G6 checklist | `_studio/checklists/core-outline.md`, prefix `OL`; add `covers` to the outline schema; add G6 to readiness defaults (Pattern 7) |
| TLS-03 | `pacing.mjs` breakthrough density and tier pacing | `scripts/pacing.mjs` plus `scripts/lib/pacing.mjs` on `loadCast` (Pattern 8) |
</phase_requirements>

## Project Constraints (from CLAUDE.md and .claude/rules)

- Plain Markdown, flat typed frontmatter, quoted wikilinks, one type per property name vault-wide. No Dataview inline fields, no nested YAML in frontmatter for queried data.
- Only core plugins, Dataview and Templater; the vault must read sensibly without them. Claude writes files directly, never via Bash, never with Templater syntax.
- Every workflow is dialogic and checkpointed; Claude proposes, the author decides. Planning warns or refuses on an incomplete foundation.
- Harness stays generic: no series content in `.claude/`, `_studio/`, `scripts/` (only `series/demo/` or `<slug>` placeholders; `check-foundation` enforces this).
- Node >= 22 ESM `.mjs`, only dependency `yaml` 2.9.1; `node:path` joins; LF; ASCII filenames. No `.claude/commands/`, no `gray-matter`, no Python helpers, no Obsidian CLI dependency.
- Hooks in exec form. Test fixtures are inline strings, never `.md` files in the vault.
- `.claude/rules/pfs-core.md` under 200 lines (148 now).
- In-world time and tiers are integers. Never invent numbers the fiction does not show. `power_rating` is author-only.
- Exactly 8 `/pfs:` commands. Launch from the vault root.
- Harness edits go through a GSD workflow.

## Summary

Almost everything this phase needs already exists. The outline schema, the `outline` session mode, `gate_g6` in STATE, `phase: outline`, planned-track snapshots with a write guard, `as-of --track planned`, the G5 planning-past procedure and the read-only subagent pattern are all in place. The work is: one stub skill made real with procedure files, one promote sub-procedure, one subagent, one checklist, one read-only script with a library, and small extensions to the schema, readiness defaults, status, router and tests. No new dependency and no new note type or frontmatter field is needed.

The risk is concentrated in planned snapshots. The existing helpers identify a snapshot by filename (character, year, day, book, chapter, track), and as-of resolution has no notion of a "milestone". Two milestones at the same point silently become revisions of each other, a moved milestone leaves the old one active, and marking one revision `superseded` can resurrect the revision before it. The plan must state rules for all three and have `pacing.mjs` detect them.

**Primary recommendation:** Keep machine-read planning data in two fenced YAML blocks in outline bodies (`pfs-power-curve`, `pfs-conflicts`), following the `pfs-calendar` precedent; put outlines in `series/<slug>/plans/`; run the auditor before any decision is written; and make `pacing.mjs` the deterministic check for grid, ceiling, conflict mix and planned-snapshot integrity.

## Standard Stack

| Component | Version | Purpose | Why |
|-----------|---------|---------|-----|
| Node.js | 24.6.0 installed (>= 22 required) | `pacing.mjs`, tests (`node --test`) | Project standard |
| `yaml` | 2.9.1 (current on npm, checked 2026-12-13) | Parse frontmatter and body blocks | Only dependency |
| Claude Code | 2.1.346 installed | Skills, subagent, rules | The whole harness surface |

No installation step.

**Reuse, do not rebuild:**

| Need | Existing code |
|------|---------------|
| Note parsing | `readNote`, `walkMarkdown` (`scripts/lib/canon.mjs`) |
| Fenced block extraction | `extractBlock(text, tag)` (`scripts/lib/schemas.mjs`); `parseCalendar` in `lib/calendar.mjs` is the model |
| Cast and snapshots | `loadCast`, `linkTarget`, `charSlug`, `parseSnapshotName` (`scripts/lib/cast.mjs`) |
| Heroine placement | `loadHeroineNotes`, `roadmapRows` (`scripts/lib/roster.mjs`) |
| Filenames and revisions | `canon-query snapshot-name` |
| In-world dates | `canon-query date`; no-calendar override in `promote/cast.md` step 4 |
| Decisions | `canon-query next-id`; `promote/SKILL.md` steps 4-9 |

## Architecture Patterns

### Recommended Structure

```
.claude/skills/pfs/skills/outline/
  SKILL.md           # resolve, G5 check, mode (series | book N | arc | curve | check), session log
  power-curve.md     # grid, ceiling, sideways axes, threat ladder, resets
  book.md            # spines, arcs, beats, milestones, conflict mix, heroine beats
.claude/skills/pfs/skills/promote/outline.md      # audit gate, confirmation list, write order, re-outline
.claude/agents/pfs-continuity-auditor.md
_studio/checklists/core-outline.md
scripts/pacing.mjs
scripts/lib/pacing.mjs
scripts/test/pacing.test.mjs
series/<slug>/plans/                               # outline notes
```

`SKELETON.md` already says "Later phases add `plans/`". Add it to the `series-folders` block.

### Pattern 1: Outline notes, filenames and arc linking

| Level | File | Frontmatter |
|-------|------|-------------|
| series | `plans/<slug>-series-outline.md` | `outline_level: series` |
| book | `plans/<slug>-b01-outline.md` | `outline_level: book`, `book: 1`, `chapter: 0`, `story_sort: 1000` |
| arc | `plans/<slug>-b01-a01-<arc-words>.md` | `outline_level: arc`, `book`, `chapter`, `story_sort`, `arc` |

- Basenames must be unique vault-wide, hence the slug prefix; check each with `canon-query check-name`.
- An arc belongs to the book note with the same `series` and `book`. No parent field is needed; the book note's `## Arcs` section links arcs in order.
- Sketched books live only in the series note's `## Books` section (D-02). Detailing a book that departs from its sketch or grid row updates the series note in the same confirmation.
- Schema change: add `covers` to the outline schema's optional list and field table. Without it the lint rejects `covers` and G6 can never be covered. No version bump (optional key only). No `_fields.md` or `types.json` change.
- Document the added body sections: series `## Series arc`, `## Power curve`, `## Books`; book `## Arcs`, `## Conflicts`, `## Continuity`; keep the existing four.

### Pattern 2: Machine-readable blocks in the body

Frontmatter cannot hold the grid: lists must be text (`checkKind` rejects integer lists) and nesting is banned. Follow the calendar precedent. Write the block once; do not duplicate it as a table.

````markdown
## Power curve

```yaml pfs-power-curve
ceiling_tier: 9
books:
  - book: 1
    entry_tier: 1
    exit_tier: 3
    sideways: ["alchemy", "allies"]
    threat: "Elder of the rival hall"
    threat_tier: 4
resets:
  - book: 4
    loses: "standing: outer disciple again in the upper realm"
    keeps: "techniques and the alchemy rank"
    new_top_tier: 9
```
````

````markdown
## Conflicts

```yaml pfs-conflicts
conflicts:
  - name: "The entry trial"
    resolved_by: power
  - name: "Whose side the mentor is on"
    resolved_by: knowledge
```
````

- `resolved_by` is one value from `power, social, moral, knowledge, relationship, cost`. This reads D-13 ("what resolves it") as the deciding factor; a fight won by paying a price is tagged `cost`.
- Flag when every entry is `power`, and also when the list is empty.
- `ceiling_tier` is needed because no canon field stores the ceiling: the `area: ceiling` system note is prose and only `realm` notes carry `realm_tier`. The auditor checks the block against that note and the ladder.
- Wikilinks inside a code block are not real Obsidian links (the impact-pass regex still matches them). Link threats and heroines in the surrounding prose.

### Pattern 3: Session and promote flow (D-04)

`promote` creates one decision per ruled proposal. Beat-by-beat promotion would produce dozens. Recommended flow:

1. Spines (D-03) and beats are numbered proposals in `sessions/<date>-outline-<topic>.md` (`mode: outline`).
2. When the shape settles, Claude appends one consolidated proposal `### P<n>: Outline: <level>` (full note text, grid or conflicts block, milestone table with character, date, book, chapter, realm, tier, plus heroine-note changes) with `Covers: OL-..`.
3. Beat proposals folded into it get `Ruling: revised -> P<n>`. `parseRuling` already accepts this, revisions create no decision (D-07 of Phase 2), and they leave the unpromoted count. `session.md` documents `P<n><letter>`, so add one sentence allowing a fold into a consolidated proposal.
4. Unpicked spines are rejected by the author as usual, so they are not re-proposed.
5. The author types `/pfs:promote`.

The planner may instead keep one decision per accepted beat; D-04 says "with its decisions". The consolidated form is the recommendation, with separate proposals kept for anything that stands alone (a heroine placement move, a grid change on re-outline).

### Pattern 4: `promote/outline.md`

Add a dispatch line at the top of `promote/SKILL.md` (107 lines; the check caps it under 150), like the premise and heroine lines.

1. **Audit before step 4.** Decisions are written in step 4, before the confirmation, and their bodies are never edited. So after rulings are collected and before any decision is written, run `pacing.mjs` and the auditor on the draft. Findings are fixed in the session note, or accepted by the author (D-07).
2. **One confirmation:** decisions, outline note(s), series-note update, each planned snapshot (create, with `supersedes` if any), heroine-note changes (D-16, via `heroine.md` "Changing placement later", including a replacement baseline where it applies), `covers` IDs, STATE (`phase: outline`, `gate_g6: in-progress`, `last_decision`, Established).
3. **Write order:** decisions; series outline; book and arc outlines; heroine notes; planned snapshots; STATE last.
4. Outline notes are `status: canon`. **Planned snapshots are `status: proposed`**: state this explicitly, because step 6 of SKILL.md otherwise reads as "write canon".
5. "Continue as draft" on an incomplete G5: nothing goes through promote; the work stays in the session note.
6. No head-sheet sync and no `## Knows` requirement; do append each planned snapshot to the sheet's `## Snapshot history` and the decision to its `sources`, as `snapshot/SKILL.md` step 6.4 does.

### Pattern 5: Planned snapshot rules

- Start each from `canon-query as-of --track planned` for that character, and write the full state plus all body headings (keep them short).
- Every milestone of one character gets its own point. Claude proposes an in-world date and an approximate chapter for each; the author accepts them. `t_sort` order must match `story_sort` order.
- Mid-book milestones: `precision: arc`. Book exit state: recommend `chapter: 999`, `precision: book` (the filename builder allows 0-999, and it sorts after every beat of that book and before the next). Add this convention to `snapshot.md`.
- Only characters with a canon head sheet and baseline. A parked or unauditioned heroine gets none; say so.
- A character's planned snapshot must not precede their baseline (late entrants).
- Heroine bond milestones set `bond_stage`, `bond_stage_rank` consistent with `bond_at_N`.

**Re-outline:**

| Case | Action |
|------|--------|
| Same point, new state | `snapshot-name` returns the `_rN` path and `SUPERSEDES`; use them |
| Point moved (date, book or chapter) | New filename; set `supersedes` to the old planned note by hand (the command prints `none`), as `heroine.md` does for moved baselines |
| Milestone dropped | Set `status: rejected` on **every revision in that chain** and add the decision to `sources`. Planned snapshots are editable; the guard allows it |

### Pattern 6: Continuity auditor

Copy the shape of `pfs-playability-reviewer.md`: frontmatter `name: pfs-continuity-auditor`, `tools: Read, Grep, Glob`, `model: inherit`; the "You are a subagent" block (skip the status line, ignore read-lint reports, never write, only `status: canon` binds, cite paths, never invent).

- **Inputs from main Claude** (the agent cannot run scripts): slug, facets, the draft outline text including the milestone table (the draft is not on disk yet) or the outline paths on an on-request run, and the output of `pacing.mjs`, `canon-query cast`, `roadmap` and `as-of --track planned`.
- **Checks:** ceiling and ladder (tier and realm name against `realm` notes); cross-tier fights against the system rules; costs and bottlenecks skipped by a breakthrough; dead, absent or not-yet-introduced characters; faction relations and premise conflict or stakes; calendar and travel order; heroine placement against heroine notes and STATE pacing and heat; adult rule; planned state against the previous snapshot (lost technique or relationship with no beat); reset point fields.
- **Report:** numbered findings `C1..` with severity, the outline claim, the contradicting canon path and line, 1-2 fixes; then `NOT CHECKED` (what canon does not cover) and a verdict line `clean` or `N findings`.
- **Evidence for D-15:** the book outline's `## Continuity` section records the audit date and each finding as `fixed` or `accepted by author`, or `No findings`. `OL-07` is added to `covers` only when nothing is open. A later impact-pass `needs_review` shows "(needs review)" on the covered item automatically.

### Pattern 7: G6

`_studio/checklists/core-outline.md` (`type: gate-checklist`, `checklist_prefix: OL`; `OL` is unused by any facet or studio list). The loader picks it up with no code change.

| ID | Text (proposed) | Covered on |
|----|-----------------|------------|
| OL-01 | A canon series arc gives every planned book a tier reached, a main threat, its heroines and any reset. | series |
| OL-02 | The power curve declares the ceiling, entry and exit tier per book, sideways axes and the threat ladder. | series |
| OL-03 | Each reset point records book, standing lost, gains kept and new top, or the plan states there is none. | series |
| OL-04 | Book 1 has a detailed outline with arcs and beats. | Book 1 |
| OL-05 | Book 1's conflict mix is checked, and any all-power flag is fixed or accepted by the author. | Book 1 |
| OL-06 | The MC and each heroine in Book 1 have a planned exit snapshot. | Book 1 |
| OL-07 | No continuity finding on the series arc or Book 1 is unresolved. | Book 1 |

Code and doc changes: `DEFAULT_GATES` in `lib/readiness.mjs` and the default array and header comment in `readiness.mjs` gain `G6`; `status/SKILL.md` (description, table, G1-G6, remove "G6 arrives in Phase 7", G6 gap points to `/pfs:outline`); `gates.md` "fill the gap" names `/pfs:outline` for G6; `covers` already triggers the `gate_g6: in-progress` bump.

A consequence to accept: with G6 in the defaults, every series report shows seven missing outline items from the start, as G5 does today.

### Pattern 8: `pacing.mjs`

`node scripts/pacing.mjs --series <slug> [--book N] [--json] [--root <dir>]`, read-only, exit 0 on success, 2 on usage errors, mirroring `readiness.mjs`.

Inputs: canon series outline (grid), canon book outlines (conflicts), `loadCast` (baseline plus planned snapshots). A missing grid or snapshots is a `WARN`, not an error.

Active snapshots: track `baseline` or `planned`, status not `rejected` or `superseded`, not named in another active snapshot's `supersedes`. Export this from `cast.mjs` and use it in both places rather than copying the logic.

| Line | Meaning |
|------|---------|
| `BOOK n <Name> entry=T exit=T gained=N grid=E->X` | Fact, per character per book |
| `BREAKTHROUGH <Name> T->T at story_sort gap=<books> books, <chapters or in-world days>` | Fact |
| `STALL` | Grid plans a gain for the MC and the snapshots show less, in a book that has snapshots |
| `BUNCHED` | A book holds more MC tier gains than the grid plans, or two breakthroughs share an arc |
| `SKIP` | One step between consecutive snapshots rises two or more tiers |
| `ABOVE` | Above the grid's exit tier, `ceiling_tier`, or the highest canon `realm_tier` (D-07) |
| `DROP` | Tier falls in a book with no reset |
| `CONFLICT book n: all resolved by power` | PLN-04 |
| `ORDER`, `DUPLICATE`, `BEFORE-BASELINE` | Planned-snapshot integrity (Pitfalls 1-3) |

All comparisons are against the series' own grid and ceiling; there are no tunable numbers (D-12). Books with no planned snapshots (sketched) print grid facts only, with no `STALL`.

Optional dashboard view: an `Outlines` table (`type == "outline"`, sorted by `story_sort`) in the skeleton's `dashboard.base`. Existing series get it only on request.

### Anti-Patterns to Avoid
- A continuously updated draft outline note (contradicts D-04).
- A new frontmatter field or note type for milestones or grid rows.
- Blocking on any check. Flags are advisory (D-07); only G5 has the three-choice gate.
- Writing planned snapshots from `/pfs:outline` itself; only promote writes.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead |
|---------|-------------|-------------|
| Snapshot filenames and revision numbers | String building in the skill | `canon-query snapshot-name` |
| `t_sort` / `t_label` | Arithmetic in chat | `canon-query date` |
| "State of X before this beat" | Reading files and guessing | `canon-query as-of --track planned` |
| Frontmatter or block parsing | Regex parsers | `readNote`, `extractBlock`, `yaml` |
| Gate logic for G6 | Separate script | `readiness.mjs` plus a checklist file |
| Decision writing | A second write path | `promote` steps 4-9 |

## Common Pitfalls

### Pitfall 1: Two milestones collapse into one revision chain
`nextRevision` matches on the base name, so a second milestone with the same character, date, book and chapter gets `_r2` and `SUPERSEDES` the first. **Avoid:** give each milestone its own date or chapter; if `snapshot-name` returns `REVISION > 1` for a new milestone, stop. At equal `t_sort`, `as-of` also picks by revision number, which is arbitrary across milestones.

### Pitfall 2: A moved milestone stays active
A changed date or chapter yields `REVISION 1`, `SUPERSEDES none`. Both notes then count in as-of and pacing. **Avoid:** Pattern 5 re-outline table; `DUPLICATE` and `ORDER` lines.

### Pitfall 3: Superseding one revision resurrects the previous one
`resolveAsOf` (cast.mjs) drops `rejected`/`superseded` snapshots **before** building the `supersedes` set. Mark `_r2` superseded and `_r1` becomes current again. **Avoid:** retire the whole chain. Changing the resolver would also require changing the DataviewJS copy in `SKELETON.md` and would not update existing series.

### Pitfall 4: Existing checks hard-code G1-G5 and counts
These will fail when the phase lands and must be updated in the same plan:
- `scripts/test/readiness.test.mjs` line 177 (default gate keys).
- `check-foundation.mjs` groups `cast` and `hero` require the string `G1-G5` in `status/SKILL.md`.
- `scripts/test/skeleton.test.mjs` asserts exactly eight series folders and six dashboard views.
- `check-foundation.mjs` `hero` group requires `outline/SKILL.md` to contain `gates.md` and `G5`; keep both.
- `permissions` check requires the allow list to be exactly two entries (see Open Questions).

### Pitfall 5: Coverage is sticky
`covers` stays after a re-outline. **Avoid:** a re-outline that reopens conflict mix or continuity states in its decision which `OL` IDs are removed, then re-adds them after the new check (gates.md: never remove an ID unless a decision says so).

### Pitfall 6: Planned data cannot cover G6
`collectCoverage` counts only `status: canon`. Planned snapshots are `proposed`, so OL-06 is covered on the Book 1 outline note.

### Pitfall 7: Sparse planned track
`as-of --track planned` and pacing use baseline plus planned only; actual snapshots are ignored. That is correct for v1 (no drafting). State it in the script header so nobody expects reconciliation (DRF-04 is v2).

### Pitfall 8: Large confirmation
One book can mean an outline, several arcs and a dozen or more full-state snapshots. List one line each, group by character, and let the author drop lines (promote's amend path). A dropped snapshot line drops that milestone only, not the whole outline decision: write this exception into `promote/outline.md`, as cast.md does for mirrors, because SKILL.md says a declined content line declines the decision.

## Code Examples

```javascript
// scripts/lib/pacing.mjs - block reading, following lib/calendar.mjs
import { parse } from 'yaml';
import { extractBlock } from './schemas.mjs';

export function parseBlock(body, tag) {
  const raw = extractBlock(body, tag);
  if (raw === null) return { data: null, error: null };
  try {
    return { data: parse(raw) ?? null, error: null };
  } catch (err) {
    return { data: null, error: `${tag} block is not valid YAML: ${err.message}` };
  }
}

export const RESOLVERS = ['power', 'social', 'moral', 'knowledge', 'relationship', 'cost'];
export const allPower = (conflicts) => conflicts.length > 0 && conflicts.every((c) => c.resolved_by === 'power');
```

```javascript
// scripts/lib/cast.mjs - shared "which planned snapshots are live" rule (same order as resolveAsOf)
export function activeSnapshots(snapshots, tracks) {
  const live = snapshots.filter((s) => s.fm.type === 'snapshot' && tracks.includes(s.fm.track)
    && Number.isInteger(s.fm.t_sort) && !['rejected', 'superseded'].includes(s.fm.status));
  const gone = new Set(live.map((s) => linkTarget(s.fm.supersedes)).filter(Boolean));
  return live.filter((s) => !gone.has(s.basename));
}
```

## State of the Art

| Old | Current in this phase |
|-----|----------------------|
| `/pfs:outline` stub offering unlogged dialogue | Real skill |
| Router row "Phase 7"; status "G6 arrives in Phase 7" | "now"; G6 reported |

pfs-core additions (about 6-10 lines, well inside the limit): the outline route, "check continuity", "pacing report" and "conflict mix" rows, and one procedure paragraph pointing at the outline files. Also update the plugin README only if it lists procedures.

## Open Questions

1. **Add `Bash(node scripts/pacing.mjs *)` to `.claude/settings.json` permissions?**
   - This widens a permission allow list, so it needs the author's explicit approval; a plan should not add it silently.
   - Recommendation: put it to the author. If approved, update the exact-match check in `check-foundation.mjs`. If not, the author gets a prompt per run and nothing else changes.
2. **`chapter: 999` for book exit snapshots.** A new convention chosen here. Confirm during planning; the alternative (asking the author for a chapter count per book) invents numbers earlier than the story has them.
3. **One consolidated decision or one per beat.** See Pattern 3.
4. **Genre pacing guidance.** Not researched: D-12 rules out thresholds, and the facet `tropes.md` files already cover sideways growth, resets and power creep.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | scripts, tests | Yes | 24.6.0 | none needed |
| `yaml` | parsing | Yes | 2.9.1 | none needed |
| Claude Code | skill and subagent | Yes | 2.1.346 | none needed |
| git | checks, commits | Yes | in use | none needed |

No missing dependencies.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | `node:test` (Node 24.6.0) |
| Config file | none; `package.json` scripts |
| Quick run command | `node --test scripts/test/pacing.test.mjs scripts/test/readiness.test.mjs` |
| Full suite command | `npm test && npm run check` |

Baseline today: 480 tests pass; `check-foundation` 234 passed, 0 failed.

### Phase Requirements to Test Map
| Req ID | Behavior | Type | Command | Exists |
|--------|----------|------|---------|--------|
| PLN-01 | Grid block parses; ceiling, reset and over-grid flags | unit | `node --test scripts/test/pacing.test.mjs` | Wave 0 |
| PLN-02 | Skill is real, links procedures and `gates.md`; example outline with `covers` lints clean; `plans` in skeleton | structural, unit | `node scripts/check-foundation.mjs --only outline`; `npm test` | Wave 0 |
| PLN-03 | Planned snapshot fixtures: revision, moved, retired chain, duplicate point, `999` sorting | unit | `node --test scripts/test/pacing.test.mjs scripts/test/cast.test.mjs` | Partial |
| PLN-04 | All-power and empty conflict lists flag; mixed does not | unit | `node --test scripts/test/pacing.test.mjs` | Wave 0 |
| PLN-05 | Auditor exists with tools a subset of Read, Grep, Glob | structural | `node scripts/check-foundation.mjs --only outline` | Wave 0 |
| PLN-05 | Auditor finds a planted contradiction | manual (model behavior) | live session | - |
| PLN-06 | `core-outline.md` has OL-01..OL-07 all `[G6]`; G6 in default report | unit, CLI | `node --test scripts/test/readiness.test.mjs` | Extend |
| TLS-03 | Facts and flags on inline fixtures; CLI exit codes; writes nothing | unit, CLI | `node --test scripts/test/pacing.test.mjs` | Wave 0 |

### Sampling Rate
- **Per task commit:** the quick run command
- **Per wave merge:** `npm test && npm run check`
- **Phase gate:** full suite green, then live acceptance

### Wave 0 Gaps
- [ ] `scripts/test/pacing.test.mjs` (temp-vault helper as in `readiness.test.mjs`)
- [ ] `outline` group in `check-foundation.mjs` (add to the usage comment and `GROUPS`)
- [ ] Updates listed in Pitfall 4

**Live acceptance (manual):** `series/` currently holds no series, so acceptance needs a throwaway series with a ladder, an MC and one heroine. Script: series arc and curve, Book 1 with one planted over-ceiling beat and an all-power conflict list, promote, check `pacing.mjs`, re-outline moving one milestone, then `/pfs:status` for G6.

## Sources

### Primary (HIGH confidence)
- Repository source read 2026-12-13: `scripts/lib/{canon,cast,roster,readiness,schemas,frontmatter,session-context}.mjs`, `scripts/{canon-query,readiness,check-foundation,guard-snapshot}.mjs`, tests, skills under `.claude/skills/pfs/`, the reviewer agent, schemas, checklists, skeleton, settings
- `npm view yaml version` (2.9.1)

### Secondary / Tertiary
- None. No web research was needed; subagent and skill mechanisms are already proven in this repo.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - no new components
- Architecture: MEDIUM - built on read code, but the block formats, consolidated proposal, `plans/` naming and `999` convention are design choices
- Pitfalls: HIGH - 1-4 and 6 follow directly from the code (not reproduced by running it)

**Research date:** 2026-12-13
**Valid until:** 30 days, or until the canon pipeline changes
