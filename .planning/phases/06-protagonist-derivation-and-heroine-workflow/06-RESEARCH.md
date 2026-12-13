# Phase 6: Protagonist Derivation and Heroine Workflow - Research

**Researched:** 2026-12-13
**Domain:** Claude Code harness procedures, frontmatter schemas and Node helpers for protagonist derivation, heroine lifecycle, roster checks and gate G5
**Confidence:** HIGH for harness integration (read from the code); LOW-MEDIUM for genre pacing and bond-beat design (sources are thin)

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### Protagonist derivation (`/pfs:protagonist`)
- **D-01:** Options are presented as 2-4 complete bundles (MC + conflict + stakes), each tied to named world fault lines and system exploits. The author may mix parts across bundles.
- **D-02:** An existing MC or plot idea (said in session or parked) appears as ONE bundle, checked against the world and marked wherever it has no fault line or exploit behind it, beside bundles derived purely from the world.
- **D-03:** The accepted result is one canon premise note per series (conflict, stakes, fault lines used) plus a normal MC character head sheet with baseline snapshot. Outlining (Phase 7) reads the premise note.
- **D-04:** In harem or gacha series, derivation is world-first; each bundle then notes which existing heroines it naturally meets or clashes with. Heroines never bend the MC.
- Already fixed by HER-01: incomplete G1-G4 makes the command warn, then proceed.

#### Heroine lifecycle
- **D-05:** A developed heroine has BOTH a `heroine` note (concept, want, wound, goal, faction tie, introduction, bond arc) and a character sheet with `role: heroine` (stats, snapshots). Story data stays off the stat block.
- **D-06:** An audition is a concept interview in `/pfs:interview`: Claude plays or questions a not-yet-statted heroine, grounded in the world and her parked concept. Anything it invents to fill gaps is logged as numbered proposals.
- **D-07:** One `/pfs:promote` writes the heroine note, head sheet and baseline snapshot together.
- **D-08:** Heroine notes, auditions and bond placement work in any series (e.g. a single love interest). Roster checks and harem checklist items apply only when the facet is declared.

#### Bond placement, heat and pacing
- **D-09:** Introductions and bond stages are planned in each heroine note. A roadmap view across heroines shows them together. No roadmap note and no outline notes are created in this phase.
- **D-10:** Each bond stage gets a book or arc; chapter is optional.
- **D-11:** Heat scale has four levels: `none`, `sweet` (romance, nothing on page), `steamy` (scenes that fade or stay brief), `explicit` (on-page scenes planned as beats). Planning-only in v1.
- **D-12:** The heroine-pacing setting is a preset, `slow-burn | steady | fast`, giving default spacing between introductions and roughly how long a bond takes. Any heroine can override it. Both heat and pacing are canon STATE settings, changed only through `/pfs:promote`.

#### G5 and roster check
- **D-13:** G5 requires: canon premise note and MC baseline; MC want, wound and goal; conflict tied to a named fault line or exploit; stakes that matter beyond the MC; an antagonistic force with its own goal; room for the MC to climb. In harem series it also requires the anchor heroine to be canon with a planned introduction.
- **D-14:** The harem facet's heroine items currently tagged `[G4]` (HM-01..HM-06, HM-08, HM-09) move to `[G5]`, keeping their IDs. G4 stays the world's cast and needs no heroines. HM-07 stays `[G2]`.
- **D-15:** The roster check runs when a heroine is promoted, appears in `/pfs:status`, and runs on request. It is advisory and never blocks promote.
- **D-16:** A script flags exact matches and gaps in sheet/note fields (role, faction, progression path, missing goal). Claude judges voice, arc and post-bond agency, explains each flag and offers 1-2 fixes.
- **D-17:** A deliberate overlap (twins, a mirror rival) is waived with a short decision, after which that pair stops being flagged.
- Already fixed by HER-08: when G5 is incomplete, planning skills offer fill the gap, continue as draft, or record an override.

### Claude's Discretion
- Premise note type, filename and folder; heroine note folder (`SKELETON.md` says later phases add `heroines/`).
- Form of the roadmap view (Bases or DataviewJS), with a plain-text fallback.
- STATE field names for pacing; how per-heroine overrides and per-stage placements are stored in flat frontmatter.
- G5 checklist wording and prefix.
- Whether the gacha-roster `[G4]` items (GR-05, GR-07..09) need the same treatment as D-14. They were not discussed; they concern roster units and can stay at G4 unless research shows they force heroines before the MC.
- How existing series STATE files get the new settings.

### Deferred Ideas (OUT OF SCOPE)
None. Discussion stayed within phase scope.

**Phase boundary (from CONTEXT.md):** series arc, book outlines, power curve and planned snapshots from milestones are Phase 7.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| HER-01 | `/pfs:protagonist` derives MC, conflict and stakes proposals from fault lines and exploits; warns, does not refuse, when G1-G4 are incomplete | Pattern 1 (derivation procedure), Pattern 2 (premise note), warn step using `readiness.mjs --gate G1,G2,G3,G4` |
| HER-02 | Capture heroine concepts at any phase via the router to the parking lot; auditions via `/pfs:interview` | Capture already exists in `pfs-core.md` (router rows need updating); Pattern 3 (audition) |
| HER-03 | A heroine is developed through audition/interview into a statted sheet with snapshots and progression path | Patterns 3 and 4 (audition, promote/heroine.md extending cast.md) |
| HER-04 | Own want, wound, goal and faction tie, independent of the MC | Heroine schema additions, completeness check at promote, `roster` GAP lines, HM-02/HM-03 |
| HER-05 | Place introductions and bond stages in the planned story structure | Pattern 5 (`story_sort`, `bond_at_N`, `bond_arc_N`, Bases view, `roadmap` fallback) |
| HER-06 | Roster check flags overlap (role, personality, arc) and lost agency | Pattern 6 (`scripts/lib/roster.mjs` plus Claude judgment) |
| HER-07 | Heat and heroine-pacing settings in STATE shape planning | Pattern 7 (`heat` enum, new `heroine_pacing`, composition path) |
| HER-08 | G5 checklist; planning skills offer fill / draft / override | Pattern 8 (`core-protagonist.md`, harem tag moves, DEFAULT_GATES, shared three-choice procedure) |
</phase_requirements>

## Project Constraints (from CLAUDE.md and .claude/rules/)

- Plain Markdown, YAML frontmatter and wikilinks. The vault is the source of truth and must read sensibly without plugins.
- Only core plugins (Bases, Canvas), Dataview and Templater. Claude writes files directly and never relies on Templater.
- Dialogic and checkpointed: Claude proposes, the author decides. Only `status: canon` binds. Canon changes are decision first, then note, via `/pfs:promote`.
- Exactly 8 `/pfs:` commands. New work is a procedure or mode reached by plain language.
- World and system before plot: planning refuses or warns when the foundation is incomplete; overrides are recorded.
- Harness stays generic: no series content in `.claude/`, `_studio/`, `scripts/` (check-foundation allows only `series/demo/`, `series/_probe/`).
- Helpers are Node ESM `.mjs`, one dependency `yaml` 2.9.1, join paths with `node:path`, LF line endings, ASCII filenames. Hooks use exec form.
- Test fixtures are inline strings in the test file, never `.md` files in the vault.
- Flat typed frontmatter, quoted wikilinks, one type per property name, integer ordering fields. No Dataview inline fields, no nested YAML for queried data.
- `.claude/rules/pfs-core.md` stays under 200 lines (now 142). Root `CLAUDE.md` is GSD's; do not add PFS content there.
- Skill size limits enforced by check-foundation: `interview/SKILL.md` under 110 lines (now 71), `promote/SKILL.md` under 150 (now 105). Put new procedures in sibling files.
- Never invent numbers the fiction does not show.

No project skills exist under `.claude/skills/` other than the `pfs` plugin itself.

## Summary

This phase is almost entirely procedure Markdown, two or three schema changes and a small read-only script. No new library is needed. The existing pipeline (session proposals, `/pfs:promote`, decision then canon, `covers` rollup) already does most of the work: heroine notes and the premise note count toward G5 as soon as they carry `covers` and are canon.

The non-obvious work is in the seams. `readiness.mjs` defaults to G1-G4 in two places, and `gates.md` validates `Covers:` IDs against that default, so G5 IDs would be rejected as unknown until both change. The heroine schema has no `covers` key and no `arc` key. A heroine note cannot share a basename with her head sheet. A heroine's baseline filename encodes her introduction book and chapter, so moving the introduction after promote needs a superseding snapshot. Router-captured parking notes have no parked decision, which the current un-park text assumes. G5 cannot gate heroine development, because the anchor heroine is one of the things G5 requires.

Genre guidance on bond pacing is thin, as the phase notes predicted. Visual novels use a common route followed by per-heroine routes, gacha games gate story episodes behind bond tiers, and romance craft splits an arc into four phases including a retreat. None gives introduction-spacing numbers for a harem series. The preset numbers below are proposals the author must confirm.

**Primary recommendation:** Add one `premise` note type, extend the heroine schema, put story planning on the heroine note and reached state on snapshots, add a `roster`/`roadmap` pair to `canon-query.mjs`, and make G5 a fifth default gate with a shared three-choice procedure used only by planning work that consumes G5.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Node.js | 24.6.0 installed (>= 22 required) | Read-only helper scripts and `node:test` | Project convention |
| `yaml` | 2.9.1 | Frontmatter parsing | Only project dependency |
| Obsidian Bases (core) | installed | Roadmap view | Already used by `dashboard.base` |

No packages to install. No alternatives considered; the stack is locked by CLAUDE.md.

## Architecture Patterns

### Recommended Structure (new and changed)
```
series/<slug>/
  story/<slug>-premise.md           # one per series (new type: premise)
  heroines/<char-slug>-heroine.md   # story data; head sheet stays in cast/<Name>/
.claude/skills/pfs/skills/
  protagonist/SKILL.md              # replace the stub
  interview/audition.md             # new
  promote/premise.md                # new: premise note + MC in one confirmation
  promote/heroine.md                # new: extends cast.md; roster check
  promote/gates.md                  # add "Planning past an incomplete G5"
  outline/SKILL.md                  # stub gains the G5 check
_studio/
  checklists/core-protagonist.md    # G5, prefix PC
  schemas/premise.md                # new
  schemas/heroine.md, state.md, _fields.md  # extended
scripts/
  lib/roster.mjs                    # new, read-only
  test/roster.test.mjs              # new
```

Basenames must be unique vault-wide, so neither new note may be `<Name>.md` or `premise.md`. Run `check-name` before writing either.

### Pattern 1: Protagonist derivation procedure
`protagonist/SKILL.md`, in order:

1. Resolve the active series (stop without one). If a canon `role: mc` sheet or premise note exists, say so and ask whether this is a revision.
2. Run `node scripts/readiness.mjs --series <slug> --gate G1,G2,G3,G4 --json`. If any gate is below 100% and not `passed` or `overridden`, list the missing IDs in a short warning, then **proceed** (HER-01). No three-choice prompt here.
3. Build a **fault line and exploit inventory** from canon only, each entry cited by wikilink:
   - Fault lines: notes covering CW-02 (central fault line) and CW-10 (live faction tension), faction agendas, history.
   - Exploits: no field or worldbuild stage records them. Derive them from system notes (costs CP-05, bottlenecks CP-04, resources CP-06, cross-tier CP-10, ceiling CP-03). Label each as `written` (in canon) or `inferred`. An inferred exploit needs its own proposal before the premise can rest on it.
4. Collect existing MC and plot ideas (session mentions, `parking/` with `idea_kind` plot or character) for the one author bundle (D-02), and existing heroine concepts and canon heroine notes (D-04).
5. Open `sessions/<date>-brainstorm-premise.md` (`mode: brainstorm`; no new mode value needed).
6. Log 2-4 bundles as `### P<n>` proposals. Each bundle: MC (concept, want, wound, goal, start tier), conflict, stakes (who beyond the MC), antagonistic force and its goal, room to climb, fault lines and exploits used (links), unbacked parts marked `NO BACKING`, heroines met or clashed with. Label the genre default. Bundles must differ on real axes (which fault line, which exploit).
7. When the author picks or mixes, write two new proposals: one "Premise" (`Covers: PC-01, PC-04, PC-05, PC-06, PC-07`) and one "MC" (`Covers: PC-02, PC-03`). This keeps the promote grammar unchanged. Offer "reject the rest" so unused bundles do not stay `open`.
8. Follow the tone and facet loading rule, naming procedure and re-proposal check from `pfs-core.md`.

### Pattern 2: Premise note
New type `premise`, `series/<slug>/story/<slug>-premise.md`. Do not reuse `world` (it would pollute world queries) or `outline` (Phase 7 owns it).

- Required: `type, status, schema_version, series`. Optional: `display_name, aliases, tags, cssclasses, sources, covers, affects, characters, needs_review, review_reason`.
- Body: `## Premise`, `## Central conflict`, `## Stakes`, `## Fault lines and exploits` (wikilinks), `## Antagonistic force`, `## Room to climb`, `## Bond ladder` (optional; default five-stage ladder otherwise), `## Group integration` (optional), `## Open questions`.
- Register in `_fields.md` `type` enum (table row and machine block), add a `pfs-schema` and exactly one `pfs-example`, and update `schemas.test.mjs` (22 types becomes 23, in the ALL list, the schema-doc count and the CONTENT list for `needs_review`).

`promote/premise.md` mirrors `cast.md`: one confirmation lists the premise note, MC head sheet, baseline and STATE bookkeeping. The MC follows `cast.md` unchanged. If G1-G4 are incomplete at promote, record it (pfs-core: overrides are recorded) as a `## Consequences` line in the decision and an `## Overrides` line in STATE, without setting any `gate_g*: overridden`.

### Pattern 3: Audition (`interview/audition.md`)
- Trigger: "audition <name>" or `/pfs:interview <name>` when no head sheet exists. Find the concept by Grep in `parking/` for `idea_kind: heroine` (match basename, H1 or `display_name`; parking filenames are idea slugs, not necessarily names). No concept and no sheet: offer to capture one first, or audition from what the author says now.
- A heroine with a head sheet uses the normal interview path.
- Two forms: Claude **plays** her, or Claude **questions** the author about her.
- Ground in: canon world at story start (or a time the author names), her claimed faction and region under the existing common-knowledge rules, the tone's `## Interview voice`, and the parked concept. The parked concept is grounding for Claude only; in character she never refers to it (`grounding.md` lists parking as meta).
- Session: `<date>-interview-<name-slug>.md`, `mode: interview`; omit `character`, `snapshot` and `t_sort` (there is no sheet to link).
- Every invented fact is a `### P<n>` proposal appended the same turn.
- Questions: harem `prompts.md` "Interview questions" when declared; otherwise a short generic set in `audition.md` (want without him, wound, goal, faction, what would make her leave).
- Update the `interview` frontmatter description, step 1's parked-name refusal and the `## Never` line. Note check-foundation currently **requires** the string `Phase 6` in this file.

### Pattern 4: Heroine promote (`promote/heroine.md`)
Extends `cast.md`; triggered by any accepted proposal set that creates a `role: heroine` character, and by `--direct make <Name> canon` on a heroine template sheet. An existing canon heroine sheet without a note gets the note only.

1. Completeness check before the confirmation: concept, want, wound, goal, faction, progression path, species, realm and tier, introduction book (chapter optional, default 0). Never invent a missing value; ask, or log it as a new proposal that needs a ruling.
2. Ask for the introduction point **before** building the baseline. `cast.md` puts a late entrant's baseline at first appearance, and the filename encodes book and chapter.
3. One confirmation: decisions, heroine note, head sheet, baseline, mirrors, STATE bookkeeping. Declining either the heroine note or the sheet declines the decision (D-05, D-07).
4. Baseline and head-sheet relationship lists record the state at that point. Planned bonds with the MC stay in the heroine note; do not add the MC to `bonds` if they have not met.
5. Parking note: set `status: superseded` and append the decision to `sources`. Router-captured notes have no parked decision, so `sources` holds only the new one (the parking schema already allows this).
6. After writing, run `canon-query.mjs roster` (harem declared only) and report; never block (D-15).

### Pattern 5: Placement in flat frontmatter
Heroine note holds the **plan**; snapshots hold the **reached state** (`bond_stage`, `bond_stage_rank`, changed only via `/pfs:snapshot`). Do not maintain `bond_stage` on the heroine note.

| Field | Kind | Meaning |
|---|---|---|
| `book`, `chapter`, `story_sort` | int (exists) | Introduction; `chapter: 0` = unspecified |
| `arc` | text (add to heroine optional) | Introduction arc |
| `bond_at_1` .. `bond_at_9` | int, pattern `bond_at_[1-9]` | `book*1000 + chapter` for stage rank N |
| `bond_arc_1` .. `bond_arc_9` | text, pattern `bond_arc_[1-9]` | Arc name for stage N |
| `archetype`, `party_role`, `meet_type` | text (new) | Roster comparison fields (HM-01, identical-introduction pitfall) |
| `heroine_pacing` | text (new) | Per-heroine override; absent = inherit STATE |
| `covers` | list (add to heroine optional) | Required for G5 coverage |

Declare both patterns in the `_fields.md` `patterns:` block and list them in the heroine schema's `patterns:`; the lint already resolves pattern kinds. `sync-types.mjs` skips pattern fields but must run for the new named fields.

Body: keep the schema sections; write `## Want, wound and goal` as `- Want: ...`, `- Wound: ...`, `- Goal: ...` lines (single colon, so not Dataview inline fields), and add `## After commitment` (HM-08).

**Roadmap view:** add a "Heroine roadmap" table to `dashboard.base` in `SKELETON.md` (filter `type == "heroine"`, sort `story_sort`, columns introduction, `bond_at_1`..`bond_at_5`, `heroine_pacing`). Fallback: `node scripts/canon-query.mjs roadmap --series <slug>` (already covered by the settings permission allowlist). DataviewJS is not needed. Add `heroines` and `story` to the `series-folders` block.

### Pattern 6: Roster check (`scripts/lib/roster.mjs`)
Pure functions plus loaders, in the style of `cast.mjs` (reuse `loadCast`, `linkTarget`, `loadSeries`, `readNote`, `walkMarkdown`).

- Input: canon heroine notes, canon `role: heroine` head sheets, canon decisions.
- `GAP` lines: sheet without a note, note without `character`, missing `faction`, `path` (sheet), `archetype`, `party_role`, introduction, Want/Wound/Goal line, or `## After commitment`.
- `OVERLAP A x B:` lists every exactly matching field (normalized case and space) among `archetype`, `party_role`, `meet_type`, faction, `path`, goal. Mark `ALL` when voice aside every matrix column matches. A shared faction alone is information, not a fault.
- Skip `relationship.harem` not declared: print `ROSTER skipped`.
- **Waivers (D-17):** no new STATE field or schema key. A decision with `area: roster-waiver`, `status: canon` and `affects: ["[[A]]", "[[B]]"]` (head sheet links) suppresses that pair's `OVERLAP` lines; print `WAIVED A x B (D-####)`. Superseded waivers are ignored. Route through `/pfs:promote --direct allow overlap A, B <reason>`; do not overload `--direct waive <ID>`, which means a checklist ID.
- Claude then judges voice (head sheets' `## Voice`), arc shape and post-bond agency, explains each flag and offers 1-2 fixes (D-16).
- Surfaces: `promote/heroine.md`, a roster block in `status/SKILL.md`, and a router row ("check the roster").

### Pattern 7: Heat and pacing
- `heat`: add `enum: [unset, none, sweet, steamy, explicit]` in `_fields.md` (lint already enforces enums).
- New `heroine_pacing`: `enum: [unset, slow-burn, steady, fast]`. The name avoids confusion with Phase 7's progression `pacing.mjs`.
- State schema: `heroine_pacing` **optional** (old STATE files stay valid); skeleton writes `heroine_pacing: unset`; promote adds the key when absent, as it does for `open_questions`. No series folders exist today, so no migration task is needed.
- Set through `/pfs:promote --direct set composition heat=<v> heroine_pacing=<v>`; update `composition.md` (remove "heat waits for Phase 6", STATE `## Composition` lines), `promote/SKILL.md` step 6, `new-series` (keep the literal `Write heat values`; a test asserts it), skeleton text, `pfs-core.md` router row. Keep `missingComposition` ignoring heat (tested, D-17); heroine procedures mention an unset value once.

Preset defaults (LOW confidence, proposed; the author confirms or edits). Put the table in `_studio/schemas/heroine.md` so it applies without the harem facet:

| Preset | Introductions | Meet to Commitment |
|---|---|---|
| `slow-burn` | at most one new heroine per book | about 3 books or more |
| `steady` | about one per book | about 2 books |
| `fast` | two or more per book allowed | within about 1 book |

Claude applies the preset when proposing placements and names any placement that departs from it. The script does not encode these numbers.

Heat effect on bond arcs: `none` no romantic beats; `sweet` romance beats, nothing intimate on page; `steamy` beats that fade or stay brief; `explicit` scenes listed as planned beats only (v1 is planning-only; explicit drafting is outside what Claude produces). State in `heroine.md` and `promote/heroine.md`: every heroine in a romance arc is an adult; no romantic or sexual beat is planned for a minor.

Optional guidance for bond arcs, not a change to the fixed ladder: romance craft places a doubt or retreat phase between falling and commitment, and a visual-novel style "route" gives each heroine arc its own climax. Claude may suggest a setback between ranks 4 and 5.

### Pattern 8: G5
`_studio/checklists/core-protagonist.md`, `type: gate-checklist`, `checklist_prefix: PC` (unused):

- `PC-01 [G5]` A canon premise note names the central conflict and the stakes.
- `PC-02 [G5]` The MC is canon with a baseline snapshot.
- `PC-03 [G5]` The MC has a want, a wound and a goal.
- `PC-04 [G5]` The conflict is tied to a named world fault line or system exploit.
- `PC-05 [G5]` The stakes matter beyond the MC.
- `PC-06 [G5]` An antagonistic force has a goal of its own.
- `PC-07 [G5]` The MC has room to climb.

Harem checklist: retag HM-01..06, 08, 09 to `[G5]`; append `HM-10 [G5] The anchor heroine is canon with a planned introduction.` (facet tests require sequential IDs, so append, never insert). Leave GR-05, GR-07..09 at G4: they concern roster units and name no heroine or MC. Leave RN-01/02 at G4.

Code and text: `DEFAULT_GATES` in `lib/readiness.mjs` **and** the `gates` default in `readiness.mjs` become G1-G5; update both header comments, `status/SKILL.md` (heading, gate report, G5-G6 note), `pfs-core.md` status row, `STUDIO.md` (G5 line and checklist link).

**Three choices** (new section in `gates.md`): used when planning work that consumes G5 is requested and G5 is below 100% and not passed or overridden.
1. Fill the gap: PC-01, 04-07 point to `/pfs:protagonist`; PC-02/03 to MC promote; HM to audition and promote. Also add G5 pointers to the existing "Pass a gate" fill-the-gap line, which only names worldbuild stages.
2. Continue as draft: output stays in a session note or `draft`/`proposed`; no gate change.
3. Record override: existing `/pfs:promote --direct override gate G5 <reason>`.

Apply it in the `outline` stub and in router requests for bond or plot beats beyond placement. **Do not** apply it to protagonist derivation, audition, heroine promote or placement: those fill G5.

### Anti-Patterns to Avoid
- A new command (`/pfs:heroine` is explicitly retired and tested against).
- A roadmap note or outline notes (D-09).
- Planned snapshots for bond stages (Phase 7).
- Power state on the heroine note, or story data in the sheet's stat tables (D-05).
- Editing a baseline snapshot (the guard hook denies it).

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| G5 status | A protagonist-specific checker | Checklist items plus `covers` in `readiness.mjs` | Waive, pass, override and report already work |
| Heroine creation | A separate write path | `cast.md` plus `heroine.md` additions | Baseline, mirror, decline and calendar rules already exist |
| Link and frontmatter parsing | New regexes | `readNote`, `linkTarget`, `walkMarkdown` | Handle BOM, CRLF, aliases |
| Waiver storage | New STATE list or note type | A decision with `area` and `affects` | `loadSeries` already parses both |
| Roadmap view | DataviewJS | Bases view plus `roadmap` text output | Core plugin, sensible fallback |
| Voice or arc similarity | Heuristics in code | Claude judgment | D-16 |

## Common Pitfalls

### Pitfall 1: G5 IDs rejected as unknown
`gates.md` validates `Covers:` against `readiness.mjs --json` output, which lists only requested gates. Change both defaults before any PC or moved HM ID is promoted.

### Pitfall 2: Heroine note silently fails lint or coverage
The schema lacks `covers`, `arc` and the new fields. Add them first; verify with the schema example and a lint test.

### Pitfall 3: Basename collisions
`Mei.md` is the head sheet, so the heroine note is `mei-heroine.md`; a parking slug could also be `mei-heroine` (check-name). `check-names` scans parking notes, so a parked heroine's own name may report `taken`; that is expected.

### Pitfall 4: Moving an introduction after promote
A different book or chapter gives a different baseline filename, so `snapshot-name` will not report `EXISTS` and two baselines can appear. Write the new one with `supersedes` the old, repoint `as_of`, only on the author's yes. A pure planning change that does not alter the in-world state should leave the baseline alone and change only the heroine note.

### Pitfall 5: Circular G5 gate
Gating heroine work on G5 makes HM-10 unfillable.

### Pitfall 6: Stale assertions
Expected updates: `check-foundation.mjs` cast group (`Phase 6` needle in interview, `G1-G4` needle in status); `readiness.test.mjs` default-gate list and the HM `[G4]` fixture; `schemas.test.mjs` type counts; `skeleton.test.mjs` "six series folders" (becomes eight) and dashboard views. Also stale "Phase 6" text in `snapshot/SKILL.md`, `cast.md`, `new-series`, `composition.md`, `SKELETON.md`, `pfs-core.md` rows, `protagonist` stub, `parking.md`.

### Pitfall 7: Required sheet fields
`sheet_detail: full` requires a non-empty `faction`. Heroines always have one (HM-03). An unaffiliated MC (a common genre shape) would fail lint; see Open Questions.

### Pitfall 8: Heroine drift (genre)
Interchangeable heroines, identical introductions, no goal apart from the MC, agency lost after bonding, no relationships among heroines, roster crowding. The roster fields, `## After commitment`, HM-06 and the preset check cover these.

### Pitfall 9: Test command
`node --test scripts/test/` fails on Node 24.6.0. Use `node --test "scripts/test/*.test.mjs"`.

### Pitfall 10: Property types while Obsidian is open
`sync-types.mjs` refuses to write while Obsidian runs. Plan a step that checks with `--check` and asks the author to close it if needed.

## Code Examples

Heroine note frontmatter (target shape):

```yaml
type: heroine
status: canon
schema_version: 1
series: demo
display_name: "Su Lan"
character: "[[Su Lan]]"
faction: "[[Crimson Lotus Valley]]"
archetype: "kuudere rival"
party_role: "formation support"
meet_type: "rival"
book: 1
chapter: 9
story_sort: 1009
bond_at_1: 1009
bond_at_3: 2000
bond_arc_3: "Valley siege"
covers: [HM-02, HM-10]
sources: ["[[demo-D-0014-su-lan]]"]
```

Waiver pairs from decisions:

```js
// decisions come from loadSeries(root, slug).decisions (area, status, affects already parsed)
export function waivedPairs(decisions) {
  const out = new Map();
  for (const d of decisions) {
    if (d.area !== 'roster-waiver' || d.status !== 'canon' || d.affects.length !== 2) continue;
    out.set([...d.affects].sort().join('|'), d.id);
  }
  return out;
}
```

New registry patterns:

```yaml
"bond_at_[1-9]": { kind: int, desc: "Planned story_sort (book*1000+chapter) for bond stage rank N" }
"bond_arc_[1-9]": { kind: text, desc: "Planned arc for bond stage rank N" }
```

## State of the Art

| Old | Current in this phase | Impact |
|---|---|---|
| Harem heroine items at G4 | G5 (D-14) | G4 never needs heroines |
| Default gates G1-G4 | G1-G5 | Status report and ID validation change |
| Heat `unset` until later | Enum set via promote | Lint enforces values |

## Open Questions

1. **Pacing preset numbers.** No source gives spacing figures. Recommendation: ship the table above marked as defaults and have the author confirm in UAT.
2. **Unaffiliated MC.** `faction` is required on full sheets. Recommendation: keep the schema; the protagonist procedure asks for a faction or social unit, or a loose-affiliation faction note. Raise with the author if that is unwelcome.
3. **Male or non-heroine love interests.** `role` offers only `heroine`. D-08 speaks of "a single love interest"; treat it as a heroine note for now and do not widen the enum without an author decision.
4. **STATE `phase`.** Nothing updates it today. Recommendation: the premise promote sets `phase: protagonist` in its bookkeeping line.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | scripts, tests | yes | 24.6.0 | none needed |
| `yaml` | frontmatter parsing | yes (suite passes) | 2.9.1 per CLAUDE.md | none needed |
| Obsidian | view check, type sync | not running at research time | - | `roadmap` text output; `sync-types --check` |

No blocking gaps. Baseline at research time: 430/430 tests, check-foundation 210/210, types.json in sync.

No runtime-state inventory: this is not a rename or migration phase, checklist IDs do not change, and `series/` holds no series folders.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | `node:test` (Node 24.6.0) plus `scripts/check-foundation.mjs` structural checks |
| Config file | none |
| Quick run command | `node --test scripts/test/roster.test.mjs scripts/test/readiness.test.mjs` |
| Full suite command | `node --test "scripts/test/*.test.mjs" && node scripts/check-foundation.mjs` |

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| HER-01 | Protagonist skill is real: warn step, inventory, bundles, no refusal | structural | `node scripts/check-foundation.mjs --only hero` | group missing (Wave 0) |
| HER-01 | Premise type lints and registers | unit | `node --test scripts/test/schemas.test.mjs scripts/test/frontmatter.test.mjs` | update |
| HER-02 | Router routes capture and audition; interview no longer refuses | structural | `node scripts/check-foundation.mjs --only hero,rules,cast` | update |
| HER-03 | Heroine note fields and bond patterns lint; bad kind is reported | unit | `node --test scripts/test/schemas.test.mjs scripts/test/frontmatter.test.mjs` | update |
| HER-04 | GAP lines for missing want/wound/goal, faction, path | unit + CLI | `node --test scripts/test/roster.test.mjs` | missing (Wave 0) |
| HER-05 | Roadmap ordering; `--direct` placement fields; Bases view and folders | unit + CLI | `node --test scripts/test/roster.test.mjs scripts/test/skeleton.test.mjs` | Wave 0 / update |
| HER-06 | OVERLAP, ALL, waiver suppression, superseded waiver, non-harem skip | unit + CLI | `node --test scripts/test/roster.test.mjs` | missing (Wave 0) |
| HER-07 | `heat` and `heroine_pacing` enums; skeleton STATE lints; old STATE still valid | unit | `node --test scripts/test/skeleton.test.mjs scripts/test/frontmatter.test.mjs` | update |
| HER-08 | PC-01..07 are G5; HM tags moved, HM-07 at G2; default report includes G5 | unit + CLI | `node --test scripts/test/readiness.test.mjs scripts/test/facets.test.mjs` | update |
| HER-08 | Three-choice procedure present and linked from outline stub | structural | `node scripts/check-foundation.mjs --only hero` | Wave 0 |

**Manual-only (UAT, dialogic behavior no script can assert):** bundles differ on real axes and cite canon; existing idea marked where unbacked; audition logs inventions as proposals and stays in character; one confirmation writes all three heroine files; Claude's voice/arc/agency judgments; presets and heat shape suggestions; the three choices are offered. Use a throwaway series and remove it afterward.

### Sampling Rate
- **Per task commit:** the quick command plus the test file touched
- **Per wave merge:** full suite command
- **Phase gate:** full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `scripts/test/roster.test.mjs` (inline fixtures with the `tmpVault` style used in `readiness.test.mjs`) for HER-04, 05, 06
- [ ] `hero` group in `scripts/check-foundation.mjs` (and the header group list) for HER-01, 02, 08; extend the harness-purity check as is
- [ ] Framework install: none

## Suggested Plan Order
1. Registry and schemas (`premise`, heroine fields and patterns, `heat` enum, `heroine_pacing`), tests, type sync.
2. G5 checklist, harem retag, default gates, gate tests.
3. `roster.mjs`, `roster`/`roadmap` subcommands, tests.
4. Skeleton, composition path for heat and pacing.
5. `/pfs:protagonist` and `promote/premise.md`.
6. Audition and `promote/heroine.md`, direct overlap waiver.
7. Three-choice procedure, status, outline stub, router, stale "Phase 6" text, `hero` check group, UAT.

## Sources

### Primary (HIGH confidence)
- Repository files: `scripts/lib/{readiness,cast,canon,schemas,facets,frontmatter}.mjs`, `scripts/{canon-query,readiness,check-foundation,sync-types}.mjs`, `_studio/schemas/*`, harem, gacha and none facets, `.claude/skills/pfs/skills/*`, `.claude/rules/*`
- Test and check runs on 2026-12-13

### Secondary (MEDIUM confidence)
- `.planning/research/FEATURES.md` section 2.4 and `PITFALLS.md` B6 (prior project research)

### Tertiary (LOW confidence)
- Common route and heroine routes: https://forums.fuwanovel.moe/blogs/entry/3703-the-common-route-–-an-anatomy-of-visual-novels , https://towardstheendsky.blogspot.com/2022/07/the-anatomy-of-visual-novels-common-route.html (search summary only)
- Bond tiers gating story episodes: https://www.bluestacks.com/blog/game-guides/echocalypse/ech-affinities-guide-en.html (search summary only)
- Four-phase romance arc (Hayes, via secondary guides): https://storytellingdb.com/romancing-beat/ , https://meganbethdavies.substack.com/p/writer-cliff-notes-romancing-the
- Reader and writer advice on distinct members, own goals and inter-member relationships: https://forums.j-novel.club/topic/2702/how-to-build-a-harem/1
- TV Tropes harem guide could not be fetched (HTTP 403)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH (no new dependencies)
- Architecture and integration points: HIGH (read from code); the specific field names and file layout are recommendations within Claude's discretion
- Pitfalls: HIGH for harness, MEDIUM for genre
- Pacing presets: LOW

**Research date:** 2026-12-13
**Valid until:** 30 days, or until the harness files listed above change
