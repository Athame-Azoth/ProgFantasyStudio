# Phase 3: Genre Facets and Tone Profiles - Research

**Researched:** 2026-12-12
**Domain:** Genre knowledge modules (Markdown content) plus small harness wiring (Node ESM helper, SessionStart injection, skills, rules)
**Confidence:** HIGH for harness integration (read from the code), MEDIUM for genre conventions, LOW on a few touchstone specifics (flagged inline)

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### Facet taxonomy and mixing
- **D-01:** **A series can declare any number of progression facets.** When it declares more than one, it must set `primary_axis`, which names the facet that drives `realm_tier`. The others are secondary axes. This supports hybrids such as cultivation with a System.
- **D-02:** **Custom Cultivation is its own facet, `progression.custom-cultivation`,** separate from `progression.cultivation-realms`. It covers bespoke ladders in the vein of LotM pathways/sequences, Cradle, 1% Lifesteal and HWFWM. Keeping it separate stops xianxia anchors (dantian, tribulation) from bleeding in. The research's separate `sequences` facet is folded into custom-cultivation.
- **D-03:** **Incompatible facets produce a warning, and the author can override.** Claude states the conflict and why it matters, offers a fix, and accepts the author's call. The override is recorded in the series' decision trail, matching the principle-3 override pattern. Nothing is hard-blocked. Facet `MODULE.md` frontmatter declares `conflicts_with` and `requires`.
- **D-04:** **v1 ships the required set plus four extras.**
  - Core: `_core-progression`.
  - Progression: `cultivation-realms`, `levels-classes`, `custom-cultivation`, plus the extras `dungeon-core`, `tower-climb` and `crafting`.
  - Interface: `system-ui` and `none`.
  - Relationship: `none` (extra), `harem` and `gacha-roster`.
  - Skin: `xianxia`, `western-fantasy`, `sci-fi`, `modern` and `eldritch`.
  - `relationship.none` exists so that a non-harem series declares it explicitly instead of leaving the slot blank.

#### Facet depth and file shape
- **D-05:** **Each facet folder holds the six files from research:**
  - `MODULE.md`: id, facet family, `conflicts_with`, `requires`, and a one-page summary.
  - `conventions.md`: recognizability anchors and reference works.
  - `checklist.md`
  - `sheet-fields.md`
  - `tropes.md`: use, subvert or avoid. This is genre knowledge, not prose anti-slop rules.
  - `prompts.md`: brainstorm and interview question banks.

  Skills load files by depth: `MODULE.md` when loading series context, and the deeper files only when the skill that needs them runs.
- **D-06:** **Knowledge is reference-grade.** Each facet gives recognizability anchors, common ladder shapes with real genre examples, naming conventions and pitfalls. That is enough for Claude to ask expert questions without inventing the author's world. It is neither encyclopedic catalogs nor bare checklists.
- **D-07:** **References name the work and say what to take from it.** Each is a short structural note, for example "LotM: Sequences 9→0, potion plus acting method, loss of control". No quoted prose.
- **D-08:** **Checklist items get stable IDs now.** Each facet's `checklist.md` carries ID'd gate items that Phase 4's `readiness.mjs` will consume. This satisfies "each has a checklist" in SC1.
- Phase 1 D-07 still applies: the `sheet-fields.md` of the cultivation and custom-cultivation facets defines ranked qualitative fields, not invented numbers. Numeric `stat_*` fields appear only in facets whose fiction shows numbers on the page.

#### Tone profile mechanics
- **D-09:** **A tone profile is a parameter file that sets every lever.** It covers: moral frame; MC stance; humor rules; narration register; stakes; secondary-cast defaults; moves to avoid (e.g. no snark under Chuunibyou); interview voice; preferred dialogue modes; planning implications. Brainstorm options are framed through the active tone (GEN-11).
- **D-10:** **v1 ships two tones: Chuunibyou and Cinematic.** Chuunibyou has no named sub-modes. Hidden mastermind is one possible MC stance inside Chuunibyou: Code Geass is the model, played straight, without dramatic-irony comedy. Where Reverend Insanity and Eminence in Shadow conflict, Reverend Insanity wins (GEN-09). The author chose the two tones because they "create the dichotomy I'm seeking."
- **D-11:** **Authors can add tones.** Tone files follow a documented, consistent format: a tone schema or template in `_studio/tones/`, listed in `STUDIO.md`. A future author creates a new tone by adding one file, with no harness code changes. In the author's words: "I do want it to be possible for the author to define additional tones later."
- **D-12:** **A series has one tone plus its own tweaks.** It declares exactly one `tone`, and can note adjustments ("Cinematic, but no fourth-wall jokes") in its series `CLAUDE.md` or STATE body. There is no primary-plus-secondary tone blending.
- **D-13:** **The tones are validated in UAT with a side-by-side test.** During verification, the same brainstorm prompt runs under each tone and the author judges whether the difference is right (SC3, SC4). The profiles are revised from the author's notes. The author does not have to review the files before UAT.

#### Declaring facets in a series
- **D-14:** **`/pfs:new-series` gets an optional composition step.** After title, slug and logline, it offers to set facets, tone and primary axis now or to leave them `unset`. When values are given, it runs the conflict and primary-axis checks. This revises Phase 2 D-15, which kept the command to the basics, and as allowed there it fills the placeholders. Later changes go through `/pfs:promote`, which runs the same checks.
- **D-15:** **Composition set at creation still writes a decision.** `/pfs:new-series` writes a `D-####` note, e.g. "Series composition", before it writes the values to `STATE.md`, so the canon trail holds from the first decision (consistent with Phase 2 D-25).
- **D-16:** **The harness nudges when facets are unset.** For any series whose facets or tone are `unset`, the SessionStart injection or status line says so and points to how to set them. This is generic behavior, not special-cased for any series, so existing series such as apecore get prompted the next session.
- **D-17:** **Heat stays `unset` until Phase 6,** which defines the heat levels and asks for them.

### Claude's Discretion
- Facet ID spelling (dotted `progression.cultivation-realms` as in research, or another form) and folder naming, kept ASCII per `_studio/schemas/filenames.md`.
- The checklist ID prefix scheme per facet (e.g. `CR-01`), provided the IDs are stable and unique across facets.
- Whether facet and tone files carry a `type` (e.g. `facet`, `tone`) in the lint registry and `types.json`, and their frontmatter shape. Keep it flat.
- How `conflicts_with` and `requires` are evaluated. A small helper in `canon-query.mjs` or `lib/` is acceptable, or Claude can read the frontmatter directly.
- How skins map vocabulary onto progression (e.g. a qi analogue in sci-fi) inside each skin's files.
- The exact wording of the unset-facets nudge and where it appears (status line versus a separate injected line). Keep the injection within its size cap.
- Keep `pfs-core.md` under 200 lines when wiring tone-aware brainstorming into the router.

### Deferred Ideas (OUT OF SCOPE)
- `interface.status-artifact` (stats through an in-world device) was offered and not selected for v1. Add it later if a series needs it.
- Primary-plus-secondary tone blending was not chosen. Revisit only if per-series tweaks prove insufficient.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| GEN-01 | Core progression module: ladder/tiers with qualitative change, bottlenecks, extra axes, attributes, abilities, resources, costs, ceiling, reader-pickable paths | §Genre Knowledge: `_core-progression`; checklist prefix `CP`; reuses FEATURES §2.3 and §5 core schema |
| GEN-02 | Cultivation-realms facet with anchors and checklist | §Genre Knowledge: `progression.cultivation-realms` (prefix `CR`) |
| GEN-03 | Levels/classes facet with anchors and checklist | §Genre Knowledge: `progression.levels-classes` (prefix `LC`) |
| GEN-04 | System-UI interface facet and interface-none facet | §Genre Knowledge: `interface.system-ui` (`SU`), `interface.none` (`IN`) |
| GEN-05 | Custom Cultivation facet (LotM, Cradle, 1% Lifesteal, HWFWM) | §Genre Knowledge: `progression.custom-cultivation` (`CC`); Sequence-inversion pitfall |
| GEN-06 | Harem facet: roster conventions, bond stages, distinctness checks | §Genre Knowledge: `relationship.harem` (`HM`); bond-stage ladder feeds `bond_stage` / `bond_stage_rank` |
| GEN-07 | Skins (xianxia, western fantasy, sci-fi, modern, eldritch) plus gacha roster variant | §Genre Knowledge: five `skin.*` facets (`SX`, `SW`, `SS`, `SM`, `SE`) and `relationship.gacha-roster` (`GR`) |
| GEN-08 | Series declares facets and tone in STATE; new-series flags conflicts, asks for primary axis | §Architecture Pattern 3 (composition check helper `canon-query.mjs composition`), Pattern 4 (new-series step), Pattern 5 (promote) |
| GEN-09 | Chuunibyou tone (RI precedence over EiS, Code Geass mastermind played straight) | §Tone Profiles: Chuunibyou lever table and precedence rule |
| GEN-10 | Cinematic tone (DCC, HWFWM, Primal Hunter) | §Tone Profiles: Cinematic lever table |
| GEN-11 | Active tone shapes brainstorming and planning suggestions | §Architecture Pattern 6 (pfs-core brainstorm wiring), Pattern 7 (injection), UAT rubric |
| (new) GEN-12..GEN-15 | dungeon-core, tower-climb, crafting, relationship.none | §Recommended requirement lines; §Genre Knowledge sections for each |
</phase_requirements>

## Project Constraints (from CLAUDE.md and rules)

- Plain Markdown with flat YAML frontmatter and quoted wikilinks. The vault is the source of truth. Only core plugins, Dataview and Templater; vault must read sensibly without them.
- Harness stays generic: no series content (e.g. `apecore` names or ideas) in `.claude/`, `_studio/` or `scripts/`.
- Helpers are Node ESM `.mjs` in `scripts/`; join paths with `node:path`; LF line endings; one dependency (`yaml` 2.9.1). No Python helpers, no `gray-matter`, no Dataview inline fields, no nested YAML for queried data, no `.claude/commands/`.
- Hooks are exec form (`"command": "node", "args": [...]`).
- Test fixtures are inline strings in test files (or written to `os.tmpdir()` at runtime), never `.md` fixtures inside the vault.
- Exactly 8 `/pfs:` commands. No new command for composition; it lives in `new-series` and `promote`.
- `pfs-core.md` stays under 200 lines (currently 120; `check-foundation.mjs` enforces `< 200` and a list of needle strings).
- Vault notes are written only with Write/Edit (never Bash), every note has an H1 body, no Templater syntax (`<` + `%`) outside `_studio/templates/`.
- Every `_studio/**/*.md` file except excluded basenames (`STUDIO.md`, `CLAUDE.md`, `README.md`, ...) is in lint scope: it needs `type`, `status`, `schema_version` and a registered type, or the PostToolUse hook reports findings on every write.
- Claude proposes; the author decides. Canon (including STATE composition) changes only decision-first through `/pfs:promote` (or the new-series composition step, which also writes a decision first per D-15).
- GSD workflow enforcement applies to this phase's harness work.
- Bash permission allowlist is exactly `Bash(node scripts/canon-query.mjs *)` (`check-foundation` asserts "allow only"). Any helper Claude runs during dialogue must be a `canon-query.mjs` subcommand, or a permission prompt appears.

## Summary

Phase 3 is mostly a content phase (about 102 facet files plus 2 tones) wrapped in a thin harness layer. The harness layer is small but has sharp edges that the existing code makes non-optional: every file under `_studio/` is linted, so facet and tone files need registered note types; basenames must be unique vault-wide, but D-05 locks repeated names like `MODULE.md`; tests hard-code "14 types / 14 schema docs" in three places; the status line is asserted character-for-character in two test files; and the Bash allowlist only admits `canon-query.mjs`.

The recommended shape: three new note types (`facet` for `MODULE.md`, `facet-part` for the five deeper files, `tone` for tone profiles), each with a schema doc in `_studio/schemas/` (the `tone.md` schema doc doubles as the D-11 "documented tone format"). Facet IDs are dotted and equal to their folder names (`_studio/facets/progression.cultivation-realms/`), so the helper needs no mapping. A pure library `scripts/lib/facets.mjs` loads facet/tone frontmatter and evaluates a composition; `canon-query.mjs composition` exposes it so `/pfs:new-series` and `/pfs:promote` both run the identical check without a new permission. The unset nudge goes on its own injected `Composition:` line in the never-trimmed head of the SessionStart text, leaving the asserted status line untouched.

For content, the genre facts below are reference-grade and mostly MEDIUM confidence. Several touchstone details (1% Lifesteal's ladder, HWFWM ability counts, some crafting and harem titles) could only be partly verified and are flagged; content plans should write those references at the structural level the sources support, and the author reviews them during UAT. The one important structural trap is LotM's inverted ladder (Sequence 9 is weakest), which must map to an ascending `realm_tier`.

**Primary recommendation:** Build the type registry, `lib/facets.mjs` + `canon-query composition`, and the injection nudge first (Wave 1, with the checklist-prefix table pre-allocated), then write facet and tone content in parallel plans grouped by family (Wave 2), then wire `new-series`, `promote`, `pfs-core.md` and `STUDIO.md` and run the side-by-side tone UAT (Wave 3).

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Node.js | 24.6.0 installed (engines `>=22`) | Helper and tests | Project runtime (verified `node --version`) |
| `yaml` | 2.9.1 (pinned) | Parse MODULE/tone frontmatter in `lib/facets.mjs` | Only project dependency; already used by `schemas.mjs`, `frontmatter.mjs`, `canon.mjs` |
| `node:test` + `node:assert/strict` | built-in | Unit and content-structure tests | Existing suite (177 tests passing, `npm test`) |

### Supporting (existing project modules to reuse, do not duplicate)
| Module | Use |
|--------|-----|
| `scripts/lib/canon.mjs` `readNote()` | Split frontmatter/body for MODULE and tone files (same parser canon uses) |
| `scripts/lib/frontmatter.mjs` `lintNote()` | Content tests: every facet/tone file lints clean against the real registry |
| `scripts/lib/schemas.mjs` `loadRegistry()` | New types/fields come in through `_fields.md` and schema docs, no code change |
| `scripts/sync-types.mjs` | Regenerate `.obsidian/types.json` after adding fields (Obsidian must be closed) |

No new npm packages. **Installation:** none.

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `canon-query.mjs composition` helper | Claude reads MODULE frontmatter itself | No code, but the check is not deterministic or testable, and new-series and promote could drift apart. Helper is ~80 lines and testable. |
| Typed facet files | Exclude `_studio/facets/` and `_studio/tones/` from lint scope | Saves frontmatter on 5 of 6 files, but loses lint on author edits and Bases/Dataview queryability, and the helper still needs MODULE frontmatter. |
| Dotted folders = IDs | Nested `_studio/facets/progression/cultivation-realms/` | Nicer tree grouping, but needs an ID-to-path mapping everywhere and two `none` folders. Dotted folders sort by family anyway. |

## Architecture Patterns

### Recommended Project Structure
```
_studio/
├── STUDIO.md                      # add Facets and Tones index tables (excluded from lint)
├── schemas/
│   ├── facet.md                   # NEW type `facet` (MODULE.md) + checklist-prefix table + compatibility rules
│   ├── facet-part.md              # NEW type `facet-part` (conventions/checklist/sheet-fields/tropes/prompts)
│   ├── tone.md                    # NEW type `tone`; THE documented tone format (D-11), lever headings list
│   ├── _fields.md                 # add type enum values + new fields
│   └── filenames.md               # add "Fixed per-facet names" section
├── facets/
│   ├── _core-progression/         # MODULE.md conventions.md checklist.md sheet-fields.md tropes.md prompts.md
│   ├── progression.cultivation-realms/
│   ├── progression.custom-cultivation/
│   ├── progression.levels-classes/
│   ├── progression.dungeon-core/
│   ├── progression.tower-climb/
│   ├── progression.crafting/
│   ├── interface.system-ui/
│   ├── interface.none/
│   ├── relationship.none/
│   ├── relationship.harem/
│   ├── relationship.gacha-roster/
│   ├── skin.xianxia/
│   ├── skin.western-fantasy/
│   ├── skin.sci-fi/
│   ├── skin.modern/
│   └── skin.eldritch/
└── tones/
    ├── chuunibyou.md
    └── cinematic.md
scripts/
├── lib/facets.mjs                 # NEW pure: loadFacets(root), loadTones(root), checkComposition(...)
├── canon-query.mjs                # add `composition` subcommand
├── lib/session-context.mjs        # add Composition nudge line
└── test/facets.test.mjs           # NEW: lib unit tests (tmpdir fixtures) + real-content structure tests
```
17 facet folders x 6 files = 102 files, plus 2 tones, 3 schema docs. (CONTEXT's "~19" is 17 when counted from D-04.)

### Pattern 1: Note types and frontmatter shape (flat)

**`facet` (MODULE.md only):**
```yaml
type: facet
status: canon
schema_version: 1
facet_id: progression.cultivation-realms     # equals folder name
facet_family: progression                    # core | progression | interface | relationship | skin
display_name: "Cultivation realms"
checklist_prefix: CR                         # ^[A-Z]{2,3}$, unique across facets
conflicts_with: [progression.custom-cultivation]   # facet IDs, plain text list (NOT wikilinks)
requires: []
```
**`facet-part` (the other five):**
```yaml
type: facet-part
status: canon
schema_version: 1
facet_id: progression.cultivation-realms
facet_part: conventions                      # conventions | checklist | sheet-fields | tropes | prompts
```
**`tone`:**
```yaml
type: tone
status: canon
schema_version: 1
tone_id: chuunibyou                          # equals basename
display_name: "Chuunibyou"
touchstones: ["Reverend Insanity", "The Eminence in Shadow", "Code Geass"]
```
New registry fields (`_fields.md` table and `pfs-fields` block): `facet_id` (text, format `^(_core-progression|(progression|interface|relationship|skin)\.[a-z0-9-]+)$`), `facet_family` (text enum), `facet_part` (text enum), `checklist_prefix` (text, format `^[A-Z]{2,3}$`), `conflicts_with` (list), `requires` (list), `tone_id` (text, format `^[a-z0-9][a-z0-9-]*$`), `touchstones` (list). Add `facet`, `facet-part`, `tone` to the `type` enum. Statuses for all three: `[draft, canon]`.

Why `list` and not `links`: they hold IDs, and ARCHITECTURE Anti-Pattern 6 forbids wikilinks in queryable fields.

### Pattern 2: Fixed per-facet basenames (resolve the uniqueness rule)
`filenames.md` says "Basenames are unique across the vault" (Phase 8 validates). D-05 locks `MODULE.md`, `conventions.md`, etc. Resolve exactly as STATE.md/CLAUDE.md already are: add a "Fixed per-facet names" section to `filenames.md` listing the six names, saying they repeat across facet folders, are linked by path (`[[_studio/facets/skin.eldritch/MODULE|eldritch]]`), and are exempt from the Phase 8 duplicate-basename check. Tone files (`chuunibyou.md`) are unique and need no exception.

### Pattern 3: Composition check helper
`scripts/lib/facets.mjs` (pure apart from a `root`-based loader) and `canon-query.mjs composition`:
```
node scripts/canon-query.mjs composition --facets progression.levels-classes,interface.system-ui,relationship.none,skin.sci-fi [--primary <facet-id>] [--tone <tone-id>] [--json]
node scripts/canon-query.mjs composition --series <slug> [--json]        # reads STATE.md
```
Rules (warnings, never blocks; exit 0 for findings, 2 for usage errors, like the other subcommands):
1. `unknown`: an ID with no `_studio/facets/<id>/MODULE.md`, or a tone with no `_studio/tones/<id>.md`.
2. `family`: progression >= 1; interface exactly 1; relationship exactly 1; skin >= 1. `_core-progression` is implicit and is never listed in `facets`.
3. `conflict`: pair (A, B) where either lists the other in `conflicts_with` (treat as symmetric).
4. `requires`: A requires B, B not declared.
5. `primary`: more than one progression facet and `primary_axis` unset or not one of them -> `ASK`. Exactly one progression facet -> the helper reports `primary_axis = <that facet>` as the implied value; the skill writes it without asking.
Output one finding per line, e.g. `WARN conflict interface.none x interface.system-ui`, `ASK primary_axis: progression.cultivation-realms | progression.levels-classes`, `OK`. The *why* lives in each MODULE body's `## Combines with` section, which Claude reads when a warning appears (frontmatter stays flat; no pair-to-reason mapping).

### Pattern 4: `/pfs:new-series` optional composition step (D-14, D-15)
Order inside the skill:
1. Basics as today (title, slug, logline), then one offer: "Set facets, tone and primary axis now, or leave them unset?" Show the facet menu by family from `STUDIO.md` (one line each; do not load deeper files).
2. If given: run `node scripts/canon-query.mjs composition --facets ... --tone ... [--primary ...]`. For each WARN: state the conflict, cite the MODULE `## Combines with` reason, offer 1-2 fixes, accept the author's call. ASK: request the primary axis.
3. Write the skeleton files exactly as now (STATE with `unset` placeholders; keeps skeleton tests valid).
4. `next-id` (will be D-0001), Write `<slug>-D-0001-series-composition.md` (`outcome: accepted`, `status: canon`, `area: composition`, `affects: ["[[series/<slug>/STATE|STATE]]"]`, no `session`; overrides of warnings quoted in `## Decision` and listed in `## Consequences`).
5. Edit STATE: `facets`, `tone`, `primary_axis`, `last_decision`, `## Composition` body, `## Established` line, and an `## Overrides` line if a warning was overridden. Heat stays `unset` (D-17).
6. Revise the `## Never` list: "Write heat values" (facet/tone allowed only through this step).

### Pattern 5: `/pfs:promote` composition changes
Add a short `composition.md` beside `direct.md` and `impact.md`, referenced from SKILL.md step 6 and direct.md: whenever an accepted decision changes `facets`, `tone` or `primary_axis`, run `canon-query.mjs composition` on the *resulting* values before the step-6 confirmation, surface WARN/ASK in the confirmation list, and record overrides in the decision and STATE `## Overrides`. The new-series skill can point at the same file to avoid duplicating the warning protocol. Changing composition never triggers the impact pass on STATE (existing rule), but a facet change should add an open question noting which canon notes may need review (Claude lists, author decides).

### Pattern 6: Tone- and facet-aware brainstorm (GEN-11) in `pfs-core.md`
Add about 6-10 lines (budget: 120 now, cap < 200):
- Before the first proposal of a routed dialogue, read `_studio/tones/<tone>.md`, `_studio/facets/_core-progression/MODULE.md` and the `MODULE.md` of each declared facet. Read a facet's `prompts.md` when the topic is that facet's area, and `tropes.md` in devil's-advocate mode. Do not load `checklist.md`/`sheet-fields.md` (Phase 4/5 skills do).
- Frame every option through the tone's levers; never use a move in its "Moves to avoid"; label the genre default *for this tone*.
- Apply series tweaks from the STATE `## Composition` section (D-12).
- Play the genre straight unless the author asks for subversion (PITFALLS B10).
- If tone is unset: neutral register, and say once that it is unset.
Also add router rows: "set facets / change tone" -> `/pfs:promote --direct set composition ...`.

### Pattern 7: Unset nudge in the SessionStart injection (D-16)
Add one line in `buildSessionContext` *inside the head array* (never trimmed by the size loop), emitted only when `facets` is empty/unset, or `tone` is unset, or there are 2+ progression facets with `primary_axis` unset:
```
Composition: unset (facets, tone). Set it with /pfs:promote --direct set composition; facet menu in _studio/STUDIO.md.
```
And when set, an equally short facts line is useful: `Composition: tone=chuunibyou (_studio/tones/chuunibyou.md); facets=...` is already in `STATE:`; do not duplicate. Do not change `formatStatusLine`: its exact text is asserted in `canon.test.mjs` and `session-start.test.mjs`. pfs-core adds: "If the injection has a `Composition: unset` line, mention it once after the status line."
Cost: ~130 chars against the 8000 cap; heat is excluded from the trigger until Phase 6 (D-17), so no series is nagged about heat.

### Anti-Patterns to Avoid
- **Per-genre monoliths** (ARCHITECTURE Anti-Pattern 4): no "LitRPG module"; the facet split is locked.
- **Wikilinks in `conflicts_with`/`requires`**: plain IDs.
- **Nested YAML for compatibility reasons**: reasons go in the MODULE body.
- **Loading all facet files at session start**: MODULE + tone only.
- **Series content in facets**: examples come from published works, never from `series/`.
- **Invented numbers**: facets describe how the genre presents numbers; they never prescribe a series' stat values.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Frontmatter parsing | regex YAML splitting | `readNote()` in `lib/canon.mjs` / `splitFrontmatter()` | Same CRLF/BOM handling as the lint |
| Type/field validation of facet files | a facet-specific validator | registry types + `lintNote()` in tests | Lint hook already reports on every write |
| Obsidian property types | hand-editing `types.json` | `node scripts/sync-types.mjs` (Obsidian closed) | Merges author types, sorts keys |
| Decision IDs | counting files by hand | `canon-query.mjs next-id` | Existing, tested |
| New command for composition | `/pfs:compose` | steps inside `new-series` and `promote` | 8-command cap (FND-09) |

## Runtime State Inventory

Not a rename phase, but two runtime items matter:

| Category | Items Found | Action Required |
|----------|-------------|-----------------|
| Stored data | `series/apecore/STATE.md` has `facets: []`, `tone: unset` | None in code; the D-16 nudge prompts the author next session. Do not edit apecore in this phase. |
| Live service config | `.obsidian/types.json` lacks the new fields | Run `node scripts/sync-types.mjs` with Obsidian closed (human step; script refuses if Obsidian runs) |
| OS-registered state | None (verified: hooks are in `.claude/settings.json` only) | None |
| Secrets/env vars | None | None |
| Build artifacts | None (no build) | None |

## Common Pitfalls

### Pitfall 1: Hard-coded type counts break the suite
**What goes wrong:** `schemas.test.mjs` asserts exactly 14 types and 14 schema docs in three places (`real registry complete`, `phase 2 registry`). Adding `facet`, `facet-part`, `tone` fails them.
**How to avoid:** Same plan that adds the schema docs updates `ALL` and the counts to 17; also extend the "type enum equals loaded types" check (it will pass automatically if the enum is updated).

### Pitfall 2: Status line regressions
**What goes wrong:** Appending "composition unset" to the status line breaks 3 exact-match assertions and changes the line pfs-core tells Claude to echo.
**How to avoid:** Separate `Composition:` line (Pattern 7).

### Pitfall 3: LotM ladder inversion
**What goes wrong:** Sequence 9 is the *lowest* and Sequence 0 the highest. Writing `realm_tier: 9` for a Sequence 9 Beyonder inverts every query.
**How to avoid:** custom-cultivation `sheet-fields.md` states `realm_tier` ascends (tier 1 = entry rung), and a countdown label lives in `realm` / `realm_stage_label` (e.g. tier = 10 - sequence for a 10-rung countdown ladder). Add a checklist item: "the ladder states its direction and its mapping to `realm_tier`".

### Pitfall 4: Lint noise from facet files
**What goes wrong:** Any `_studio/` note without a registered type triggers a lint report on every Write, and writers "fix" it inconsistently.
**How to avoid:** Land the three types and fields in Wave 1, before any content write. Each content plan copies the frontmatter templates from the schema docs' `pfs-example` blocks.

### Pitfall 5: Parallel plans colliding on shared files
**What goes wrong:** Content plans both edit `STUDIO.md`, `_fields.md` or the prefix table.
**How to avoid:** Wave 1 owns all shared files and pre-allocates the checklist prefixes; Wave 2 plans only create files inside their own facet folders; Wave 3 owns `STUDIO.md`, skills and rules.

### Pitfall 6: Copyright and fabrication in touchstones
**What goes wrong:** Quoted prose from source works, or confident but wrong specifics (rank names, ability counts).
**How to avoid:** D-07 structural notes only, no quotes. Where this research marks LOW, write the reference at the level of the verified structure ("talent-based, weak-to-strong brawler, star-graded opponents") and skip unverified numbers. Do not state counts like "six abilities per essence".

### Pitfall 7: Tone contamination (PITFALLS B10)
**What goes wrong:** Claude's default quippy register leaks into Chuunibyou, or Claude adds moral hedging and "subversions" the author did not ask for.
**How to avoid:** Chuunibyou "Moves to avoid" lists concrete banned moves (snark, wink at the reader, ironic undercut of a named move, moralizing aside, softening a cold loss). The brainstorm rule reads the tone file before the first proposal.

### Pitfall 8: Eminence in Shadow imported wholesale
**What goes wrong:** EiS's core engine is comedic dramatic irony (the MC thinks he is role-playing; the world takes it as real). Importing that engine violates D-10.
**How to avoid:** Chuunibyou states: take EiS's aesthetics (shadow organization, code names, grand sincere self-image, named moves, theatrical entrances); drop its misunderstanding comedy. RI wins every conflict.

### Pitfall 9: Facet-family cardinality vs. `conflicts_with`
**What goes wrong:** Writing every same-family pair (e.g. all three relationship facets) into `conflicts_with` by hand, then letting them drift.
**How to avoid:** Single-valued families (interface, relationship) are enforced by the helper's family rule. `conflicts_with` holds only cross-cutting or same-family-but-multi-valued conflicts (e.g. cultivation-realms x custom-cultivation).

### Pitfall 10: Templater trigger and empty bodies
Every facet/tone file needs an H1 and real body; never include the `<` `%` pair even when describing Templater (write "Templater syntax").

## Genre Knowledge (content plan reference)

Confidence notes: HIGH = widely known and stable; MEDIUM = training knowledge consistent with secondary sources found today; LOW = could not verify, write at structure level only.

### Facet compatibility matrix (recommended)

| Facet | conflicts_with | requires | Notes for `## Combines with` |
|-------|----------------|----------|------------------------------|
| `_core-progression` | - | - | Implicit for every series |
| `progression.cultivation-realms` | `progression.custom-cultivation` | - | Two bespoke energy ladders compete; pick one (D-02 keeps xianxia anchors out of custom) |
| `progression.custom-cultivation` | `progression.cultivation-realms` | - | With `skin.xianxia`, warn in prose (not frontmatter): a Chinese-setting bespoke ladder usually wants cultivation-realms (author call) |
| `progression.levels-classes` | - | - | Pairs naturally with `interface.system-ui`; with `interface.none` ask how levels are perceived (status-artifact is deferred) |
| `progression.dungeon-core` | - | - | Often primary axis; levels-classes or cultivation as the dungeon's own ladder; delvers supply the reader-playable paths |
| `progression.tower-climb` | - | - | Usually secondary to a personal ladder (floor = world/threat axis); can be primary |
| `progression.crafting` | - | - | Usually secondary; as primary needs a craft-grade ladder that changes qualitatively |
| `interface.system-ui` | `interface.none` | - | Family single-valued |
| `interface.none` | `interface.system-ui` | - | |
| `relationship.none` | `relationship.harem`, `relationship.gacha-roster` | - | Explicit non-harem slot |
| `relationship.harem` | `relationship.none` | - | `gacha-roster` is the variant: pick one (family rule) |
| `relationship.gacha-roster` | `relationship.none` | - | Romance routes optional inside it |
| `skin.*` | - | - | Multi-valued: e.g. western-fantasy + eldritch (LotM-like), modern + eldritch; recommend at most 2, eldritch written as a layerable overlay |

Primary-axis rule: `primary_axis` must name a declared progression facet and drives `realm_tier`; `_core-progression/checklist.md` gets an item "when facets mix, a written relationship rule between primary and secondary axes exists (e.g. a level cap gates breakthrough)" (PITFALLS B3).

### Checklist ID scheme (pre-allocated in `schemas/facet.md`)
Format in `checklist.md` body, one item per line, parseable by Phase 4:
```
- [ ] CR-01 [G2] Major realms are named, ordered, and each states what it qualitatively changes.
```
Regex: `^- \[ \] ([A-Z]{2,3}-\d{2}) \[(G[1-6])\] (.+)$`. IDs never renumber; retired items stay with `(retired)`.

| Prefix | Facet | Prefix | Facet |
|--------|-------|--------|-------|
| CP | _core-progression | SU | interface.system-ui |
| CR | progression.cultivation-realms | IN | interface.none |
| CC | progression.custom-cultivation | RN | relationship.none |
| LC | progression.levels-classes | HM | relationship.harem |
| DC | progression.dungeon-core | GR | relationship.gacha-roster |
| TC | progression.tower-climb | SX | skin.xianxia |
| CF | progression.crafting | SW | skin.western-fantasy |
| | | SS | skin.sci-fi |
| | | SM | skin.modern |
| | | SE | skin.eldritch |
Gate tags: progression/interface items mostly `[G2]` (System), skins and world-structure items `[G1]`, reader-path items `[G3]`, relationship items `[G4]` (cast) or later. No prefix starts with `G` or equals `OQ`/`D`. Suggested size: 6-12 items per progression facet, 4-8 elsewhere.

### `_core-progression` (GEN-01) - MEDIUM-HIGH
Shared vocabulary from FEATURES §2.3 and §5: ladder (tiers + what each changes qualitatively), bottlenecks/gates, axes (one primary vertical, 0-N horizontal: insight/dao, professions, reputation, bloodline, items, allies), attributes (may be narrative-only), abilities (grade, source, evolution), resources (currencies, consumables, rarity), costs and risks, ceiling (known peak shown early; beyond hidden or revealed), reader-pickable paths (4-5+), interface (how progress is perceived), cross-tier combat rule. Pitfalls: blown ceiling (B1), MC-only world (B2), unrecognizable system (B3), realm inflation (B5), every conflict solvable by getting stronger. Sheet-fields: `realm`, `realm_tier`, `realm_stage`, `realm_stage_label`, `path`, `grade`/`grade_tier`, `power_rating` (author-only meta).

### `progression.cultivation-realms` (GEN-02) - HIGH for anchors
- Anchors: named major realms with sub-stages; energy (qi/spiritual energy/essence) and affinities; dantian/meridians; talent (spirit roots, physiques, aptitude grades); cultivation methods vs. combat techniques; bottlenecks and failed breakthroughs (qi deviation); tribulations (heavenly lightning, heart demons); dao/intent/laws/domains as the qualitative axis; resources (pills, spirit stones, herbs, beast cores, inheritances); sects (outer/inner/core disciples, elders), clans, rogue cultivators, orthodox/demonic split; lifespan by realm.
- Ladder shapes: the common ISSTH-style chain Qi Condensation -> Foundation Establishment -> Core Formation -> Nascent Soul -> Spirit Severing -> ... -> Immortal (HIGH as a genre pattern; exact chains vary per novel). Sub-stages: Early/Middle/Late/Peak, or numbered layers (1-9/1-10) with "Great Perfection"; RI uses numbered ranks (Rank 1-9 Gu Masters) with stages (MEDIUM-HIGH).
- Naming: technique/treasure grades by Heaven/Earth/Mystic/Yellow (天地玄黄) or Mortal/Spirit/Earth/Heaven; spirit-stone grades low/mid/high/top; pill ranks numbered. Pinyin without tone marks in filenames.
- Touchstones (what to take): Reverend Insanity (Gu as techniques/resources, aptitude grades A-D fixing early potential, a Darwinian world); I Shall Seal the Heavens (canonical realm chain, sect politics); Battle Through the Heavens (alchemist MC, flames as resources; links to crafting); Coiling Dragon (western-skinned cultivation; MEDIUM).
- Sheet fields (qualitative, D-07): `realm`, `realm_tier`, `realm_stage`, `realm_stage_label`, `physique`, `bloodline`, `comprehension`, `grade`/`grade_tier`; body tables for techniques and treasures. No `stat_*`.
- Tropes: face-slapping, young master, hidden old master in a ring, auction, sect tournament, forbidden land/secret realm, ascension to an upper realm (reset point). Pitfall: nine realms x nine stages inflation (B5).

### `progression.custom-cultivation` (GEN-05) - MEDIUM
- Structural core kept from cultivation (FEATURES §2.2): ladder of qualitative stages, energy manipulation, technique acquisition, insight/risk-gated breakthroughs, resource economy. Vocabulary is bespoke; no dantian/tribulation unless chosen.
- **LotM (MEDIUM-HIGH, verified against fan wikis):** 22 pathways, each Sequence 9 (lowest) -> 0 (highest, true god); Sequences 4-1 are demigods (4-3 Saints, 2-1 Angels); advance by drinking a potion and digesting it through the "acting method" (living the potion's role); loss of control/madness as the failure mode, worse at Saint level; neighboring pathways can substitute at high Sequences. Take: pathway = class/path, sequence = realm, potion ingredients = resource economy, acting = insight-gated bottleneck, secrecy and named roles per rung.
- **Cradle (MEDIUM; fan-guide verified):** Foundation, Copper, Iron, Jade, Lowgold, Highgold, Truegold, Underlord, Overlord, Archlord, then Sage (Icon/authority) and Herald (body-spirit unification) as two routes to Monarch. Paths (madra aspects), cores, Remnants, Path manuals. Take: metal/material rank names that read instantly as a ladder, each rank a clear qualitative jump, Paths as reader-pickable builds, the ceiling (Monarchs) shown early.
- **HWFWM (MEDIUM):** ranks Iron, Bronze, Silver, Gold, Diamond (normal/unranked below); three essences combine into a fourth confluence essence; awakening stones unlock essence abilities; large exponential gaps between ranks. It also has a system-like interface (pairs with `interface.system-ui`). Take: combinatorial build (essences -> confluence) as a reader-pickable path generator; rank gaps legible. Do not state per-essence ability counts (LOW).
- **1% Lifesteal (Robert Blaise, Royal Road 2023-) (LOW-MEDIUM):** a single odd "talent" (heal by a fraction of damage dealt, applies to any living target), weak-to-strong brawler, star-graded opponents ("three-star"), affinities with a cap at ascension, a "rank ceiling". Take: one mechanic with many exploitable edges as the progression engine; contradictions in the talent as story fuel. Write only at this level; author to supply more.
- Sheet fields: `path` (pathway/Path), `realm`, `realm_tier` (ascending; see Pitfall 3), `realm_stage_label` for digestion/stage-like qualitative states, `comprehension`; bespoke qualitative ranks in body tables. Proposed new fields (e.g. `digestion`) are noted as "Phase 5 registers", not added now.

### `progression.levels-classes` (GEN-03) - HIGH for anchors
- Anchors (FEATURES §2.1): stats (STR/AGI/END/INT/WIS/VIT/PER/LUCK variants), levels and XP, classes (base -> advanced -> prestige/unique, evolutions at thresholds), skills (active/passive, skill levels, fusion/evolution), rarity ladder (Common, Uncommon, Rare, Epic, Legendary, Mythic/Divine; MMO colour coding white/green/blue/purple/orange), letter ranks (F -> S/SSS; Solo Leveling's E-S hunters), titles/achievements, loot, quests, dungeons/instances.
- Touchstones: Primal Hunter (separate race/class/profession levels; F-to-S grade tiers; MEDIUM-HIGH), DCC (floors, achievements, loot boxes; also tone), Solo Leveling (rank letters, gates, solo leveling as unique path), The Wandering Inn (bracketed [Classes]/[Skills] granted on sleep; MEDIUM), HWFWM (rank metals).
- Sheet fields: `level`, `path` (class), `stat_*` (pattern exists; only when the series shows numbers), `grade`/`grade_tier` for rarity.
- Pitfalls: stat bloat and blue-box overload (B4); numbers without a scale rule; each stat must pass a "show it in a scene" test.

### `progression.dungeon-core` (new) - MEDIUM
- Definition: the MC is (or is bonded to) a sentient dungeon or core that grows, builds and defends an expanding dungeon; roots in Dungeon Keeper-style games.
- Anchors: core growth ladder (core rank/grade), mana/essence intake (often from delvers dying or lingering), territory and floor expansion, monster roster creation/evolution, traps and puzzles, loot as bait, delvers/adventurers as both threat and economy, a companion/familiar (wisp, fairy) as voice, rival dungeons and guilds that farm or destroy cores.
- Touchstones: Dungeon Born / The Divine Dungeon (Dakota Krout; widely cited as defining the modern subgenre; take essence-cultivation for a dungeon, the companion voice), The Slime Dungeon (Jeffrey Logue), The Station Core (sci-fi variant), Blue Core (adult/HaremLit-adjacent dungeon core). MEDIUM (list-level verification only).
- Reader-playability note: the reader plays a delver or a core; the checklist needs a G3 item for both.
- Pitfalls: static POV (dungeon cannot move), so external cast and delver arcs carry plot; power curve flattening once defenses outclass delvers.

### `progression.tower-climb` (new) - MEDIUM
- Anchors: tower of floors as the ladder (floor = rung), floor tests/trials with rules, floor rewards and guardians/bosses, climbers ranked by height, gatekeepers and administrators, failure stakes (death, expulsion, being stuck), safe zones between floors, the top as the declared ceiling.
- Touchstones: Tower of God (floors, Regulars vs Rankers, team positions such as Fisherman, Spear Bearer, Light Bearer, Wave Controller, Scout as recognizable roles; HIGH for structure), Sword Art Online's Aincrad (100 floors, floor bosses), The Tutorial Is Too Hard and Second Life Ranker (tower floors as tutorial/trial; MEDIUM), DCC (descending floors with timers; HIGH).
- Pitfalls: floor-of-the-week episodic repetition; height drifting apart from personal power; no outside world to give stakes.

### `progression.crafting` (new) - MEDIUM
- Anchors: craft professions (alchemy, smithing, enchanting, runes, cooking, formations/arrays), recipe and grade ladders (item rarity or pill/treasure grades), material economy and sourcing, quality rolls/perfection, signature creations, crafter guilds/associations with ranks, crafting as a reader-pickable non-combat path, crafter vs. fighter tension.
- Touchstones: Battle Through the Heavens (alchemist MC, alchemy association ranks; MEDIUM-HIGH), Ascend Online (crafting and base building integrated into progression; MEDIUM), The Runesmith (rune crafting as the core path; MEDIUM), Beneath the Dragoneye Moons (healer/enchanter builds; MEDIUM). Several Royal Road crafting serials exist; do not cite unverified ones.
- Pitfalls: crafting montages with no conflict; output that obsoletes the economy; crafter MC who never faces risk.

### `interface.system-ui` (GEN-04) - HIGH
- Anchors: blue boxes/system messages, status screens, notification types (level up, skill gained, quest, warning, achievement, world announcement), a consistent per-message template, the System's nature (impersonal, sardonic, agenda-driven; DCC's AI and corporate show; Primal Hunter's restrained System), who sees what, whether it lies, global vs local announcements, the arrival event (System apocalypse).
- Checklist examples: message-type style guide; System origin and personality; reveal cadence (sheet frequency).
- Pitfall: screen walls (B4); policy per tone (Cinematic can lean into comedic notifications; Chuunibyou keeps them cold and ceremonial).

### `interface.none` (GEN-04) - HIGH
- Anchors: progress perceived through sensation, spiritual/divine sense, comparison and combat, measuring rituals (aptitude tests at awakening, testing stones, sect examinations; RI's aptitude grading), titles and reputation, advisors who explain (Cradle's Dross later acts as a near-interface; MEDIUM).
- Checklist: how a character knows they advanced; how others gauge strength; how readers track the ladder without screens.
- With `levels-classes`: prompt for the diegetic measurement (status plates, guild cards, telemetry) since `interface.status-artifact` is deferred.

### `relationship.none` (new) - HIGH (trivial)
Explicit slot. Body: bonds, companions and romance (if any) are subplots, not plot structure; no bond-stage ladder; `sheet-fields.md` says "adds no fields". Checklist: 1-3 items (e.g. companion cast exists independently of the MC).

### `relationship.harem` (GEN-06) - LOW-MEDIUM (craft literature thin; STATE.md already flags this for Phase 6)
- Anchors (FEATURES §2.4): each heroine has a distinct archetype and function (combat role, faction tie, emotional need, progression path); staggered introductions with an early anchor heroine; bonding arc; group integration; progression coupling (party, dual cultivation, contracts); post-bond agency.
- Bond-stage ladder (feeds `bond_stage` / `bond_stage_rank`): 1 Meet, 2 Friction/test, 3 Shared crisis, 4 Vulnerability reveal, 5 Commitment/acceptance into the group. Author can rename per series. Heat stays out of this phase (D-17).
- Archetype vocabulary (HIGH, LN/anime usage): tsundere, kuudere, dandere, yandere, genki, onee-san, ojou-sama, plus role archetypes (rival, healer, mage, warrior, noble, monster girl).
- Distinctness checks: role overlap matrix (voice, goal, power path, faction, party role); post-bond agency.
- Touchstones (MEDIUM): Arifureta (LN; heroines with distinct roles joining one by one), Blue Core (Western HaremLit-adjacent dungeon core). Keep the rest generic.
- Principle 7: plot may be structured around each heroine meeting and bonding with the MMC.

### `relationship.gacha-roster` (GEN-07 variant) - HIGH for game anchors
- Anchors: roster units with rarity stars (3-5 star / SR-SSR), element and role/class, summoning/banners made diegetic (summoning circles, contracts), duplicates/limit break/ascension, bond or affection levels unlocking per-character stories ("routes"), team-size limits and synergies, collection completeness pressure.
- Touchstones: Fate/Grand Order (servant classes, Noble Phantasms, bond levels and interludes), Genshin Impact (elements, constellations from duplicates, friendship/story quests), Blue Archive (school factions, bond stories), Arknights (operator classes). Take: each unit as a mini-route with its own climax; rarity as a ladder distinct from personal progression.
- Romance routes optional; can coexist with heroine plotting in LN/VN-inspired work.

### Skins (GEN-07) - MEDIUM
Each skin's `conventions.md` holds an **analogue map** onto `_core-progression` terms (energy, ladder names, institutions, resources, interface flavor) so cultivation-realms or levels-classes re-skin without losing anchors.

| Skin | Energy analogue | Institutions | Aesthetics | Touchstones (what to take) |
|------|-----------------|--------------|------------|----------------------------|
| `skin.xianxia` | qi, spiritual energy | sects, clans, imperial courts | mountains, pavilions, jade slips, flying swords, Dao | ISSTH, RI, Coiling Dragon (western blend) |
| `skin.western-fantasy` | mana, aether, essence | guilds, orders, academies, churches, kingdoms | castles, dungeons, adventurer ranks | Cradle-adjacent (rank metals), Wandering Inn, HWFWM |
| `skin.sci-fi` | flux, energy cores, nanites, psionics | corporations, fleets, labs, militaries | stations, implants, telemetry, ship classes | Forty Millenniums of Cultivation (sci-fi xianxia; MEDIUM), The Legendary Mechanic (game-world sci-fi crafting; MEDIUM), The Station Core |
| `skin.modern` | mana, aura, "awakening" | hunter associations, governments, guilds, schools | gates, cities, livestreams, rankings | Solo Leveling, Primal Hunter (Earth tutorial), urban cultivation (dushi) |
| `skin.eldritch` | forbidden knowledge, corruption, sanity | secret societies, churches, investigator bureaus | fog, rituals, mythos, madness | LotM (Victorian + eldritch), Bloodborne (insight, transformation), Call of Cthulhu RPG (sanity as a cost) |
Eldritch is an overlay: its key contribution is cost (madness/corruption) attached to progression, which pairs with LotM-style loss of control.

## Tone Profiles

`_studio/schemas/tone.md` defines the format (D-11): frontmatter above, then these H2 headings in this order, all required (tests enforce): `## Touchstones and precedence`, `## Moral frame`, `## MC stance`, `## Humor rules`, `## Narration register`, `## Stakes`, `## Secondary-cast defaults`, `## Moves to avoid`, `## Interview voice`, `## Preferred dialogue modes`, `## Planning implications`, `## Contrast check` (3-5 observable markers used by the UAT). Adding a tone = adding one file that lints clean and has the headings.

| Lever | Chuunibyou | Cinematic |
|-------|-----------|-----------|
| Touchstones and precedence | Reverend Insanity first (wins conflicts), The Eminence in Shadow (aesthetics only), Code Geass (hidden-mastermind stance, played straight) | Dungeon Crawler Carl, He Who Fights With Monsters, Primal Hunter |
| Moral frame | Amoral or self-defined; the MC's will and philosophy is the axis; world is cruel and indifferent (RI) | Good vs. evil, clear sympathies; heroic or anti-authority MC; villains are villainous |
| MC stance | Sincere about his own grandeur; schemes and inner manifesto; hidden mastermind as one option (Code Geass: masked persona, layered plans, sacrifice accepted, played straight) | Reactive-improvisational; wisecracks under pressure; protective of companions |
| Humor rules | None. No snark, no banter, no ironic undercut. (EiS misunderstanding comedy is excluded by precedence) | Snark, banter, absurdity; satirical System or show (DCC); found-family humor |
| Narration register | Aphoristic, declarative, philosophical asides; named moves and titles taken seriously | Punchy, visual, set-piece driven; action as film beats |
| Stakes | The MC's will against heaven, fate and rivals; losses cold and accepted | Survival of companions and innocents; losses mourned |
| Secondary-cast defaults | Tools, rivals, sworn subordinates, a shadow organization with code names (EiS aesthetics) | A party or team with banter pairs; allies matter and have arcs |
| Moves to avoid | Snark, quips, fourth-wall winks, self-aware genre jokes, moral hand-wringing asides, softening a ruthless choice, unrequested subversion | Grimdark nihilism with no one to root for, an MC who coldly sacrifices allies without cost, unbroken solemnity |
| Interview voice | Measured, certain, philosophical; never jokes; answers reveal the scheme selectively | Quick, irreverent, emotional; deflects with humor, then sincerity |
| Preferred dialogue modes | Devil's advocate (is the scheme airtight?), philosophy interview, reveal-timing planning | Banter test, set-piece brainstorm, ensemble interview |
| Planning implications | Scheme layering, reveal timing, betrayal and sacrifice beats, philosophy beats, enemies who are smart | Set-piece cadence, villain clarity, banter-pair design, ensemble arcs, comic relief placement |

Confidence: MEDIUM-HIGH for these characterizations (well-known works; FEATURES §2.5 agrees). Primal Hunter is less banter-heavy than DCC (lone-hunter MC; humor through patron relationships); keep it as the "fair-but-harsh System, power fantasy" touchstone, not the snark exemplar.

### Making the side-by-side UAT meaningful (D-13)
- Use two throwaway series created via `/pfs:new-series` (e.g. `uat-tone-a`, `uat-tone-b`) with identical facets (e.g. cultivation-realms, interface.none, relationship.none, skin.xianxia) and different tones. This exercises the real path (STATE -> injection -> pfs-core -> tone file) instead of asking Claude to adopt a tone by instruction. Delete them afterwards (author, via git or file explorer; not part of the harness).
- Fixed prompt set, run verbatim in each: (1) "Brainstorm the antagonist faction for the first arc." (2) "Spitball how the MC reacts when a mentor betrays him." (3) "Propose three named techniques for a mid-realm fighter."
- Rubric (the tone files' `## Contrast check` sections should list these): snark present? (C: no, Cin: yes); moral framing (C: will/self-interest; Cin: good vs evil); loss handling (cold vs mourned); technique naming (grand, sincere vs punchy, possibly playful); secondary cast as tools/subordinates vs party members; mastermind stance played straight (no dramatic-irony gag).
- Pass = author judges each pair clearly different along the rubric. Revisions from the author's notes update the tone files (D-13).

## Code Examples

### Composition check core (lib/facets.mjs sketch)
```js
// Pure evaluation; loadFacets(root) returns Map<id, {id, family, conflicts, requires, prefix}>.
export function checkComposition({ facets, primaryAxis, tone }, catalog, tones) {
  const out = [];
  const ids = (facets ?? []).filter((x) => x && x !== 'unset');
  for (const id of ids) if (!catalog.has(id)) out.push({ kind: 'unknown', id });
  const known = ids.filter((id) => catalog.has(id));
  const fam = (f) => known.filter((id) => catalog.get(id).family === f);
  const prog = fam('progression');
  if (prog.length === 0) out.push({ kind: 'family', family: 'progression', want: '>=1' });
  for (const f of ['interface', 'relationship']) if (fam(f).length !== 1) out.push({ kind: 'family', family: f, want: '1', got: fam(f) });
  if (fam('skin').length === 0) out.push({ kind: 'family', family: 'skin', want: '>=1' });
  for (let i = 0; i < known.length; i++) for (let j = i + 1; j < known.length; j++) {
    const a = catalog.get(known[i]); const b = catalog.get(known[j]);
    if (a.conflicts.includes(b.id) || b.conflicts.includes(a.id)) out.push({ kind: 'conflict', a: a.id, b: b.id });
  }
  for (const id of known) for (const r of catalog.get(id).requires) if (!known.includes(r)) out.push({ kind: 'requires', id, missing: r });
  if (prog.length > 1 && !prog.includes(primaryAxis)) out.push({ kind: 'ask-primary', options: prog });
  const implied = prog.length === 1 ? prog[0] : null;
  if (tone && tone !== 'unset' && !tones.has(tone)) out.push({ kind: 'unknown-tone', id: tone });
  return { findings: out, impliedPrimary: implied };
}
```

### Nudge line (session-context.mjs)
```js
const unsetComposition = (fm) => {
  const facets = Array.isArray(fm?.facets) ? fm.facets.filter(Boolean) : [];
  const missing = [];
  if (facets.length === 0) missing.push('facets');
  if (val(fm?.tone) === 'unset') missing.push('tone');
  return missing;
};
// in head, after the Status line:
// if (fm && missing.length) head.push(`Composition: unset (${missing.join(', ')}). Set it with /pfs:promote --direct set composition; facet menu in _studio/STUDIO.md.`);
```
(primary-axis-unset-with-mixed-facets needs the catalog; either load it in session-context via `loadFacets(root)` or leave that case to the promote/new-series check. Recommend loading it: it is a few small files.)

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Research `progression.sequences` facet | Folded into `progression.custom-cultivation` | D-02 (2026-12-12) | No `sequences` folder |
| Chuunibyou sub-settings "sincere-straight / sincere-misunderstood" (FEATURES §2.5) | One Chuunibyou, RI precedence, no sub-modes | D-10 | Misunderstanding comedy excluded |
| new-series basics only (Phase 2 D-15) | Optional composition step + D-0001 decision | D-14/D-15 | Skill "Never" list and tests change |
| Facets checked by `/new-series` only | Same helper in new-series and promote | D-14 | Shared `composition.md` procedure |

## Recommended requirement lines (scope additions)

- **GEN-12**: A dungeon-core progression facet (core growth ladder, territory/floors, monster roster, traps, delvers as threat and economy) with recognizability anchors and a checklist.
- **GEN-13**: A tower-climb progression facet (floors as the ladder, floor trials and rewards, climber hierarchy, the top as the declared ceiling) with recognizability anchors and a checklist.
- **GEN-14**: A crafting progression facet (craft professions, recipe and grade ladders, material economy, crafting as a reader-pickable path) with recognizability anchors and a checklist.
- **GEN-15**: A relationship-none facet, so a non-harem series fills the relationship slot explicitly.
- Optional, if the planner wants the D-11 and D-16 behaviors traceable: **GEN-16** authors can add a tone by adding one file in the documented format; **GEN-17** SessionStart says when a series' composition is unset and how to set it.
Update the traceability table and coverage counts (65 -> 69 or 71).

## Open Questions

1. **custom-cultivation x skin.xianxia**: frontmatter conflict or prose caution only? Recommendation: prose caution only (RI-like bespoke Chinese systems exist). Author can confirm in UAT.
2. **harem x gacha-roster** both declared: family rule says one relationship facet. Recommendation: keep single-valued; override possible.
3. **Who maintains `## Combines with` symmetry?** Recommendation: content test asserts that if A lists B, B lists A.
4. **1% Lifesteal details**: verified only at premise level. Recommendation: write the structural note above; flag in the author's UAT notes.
5. **Composition decision at new-series when the author declines composition**: no decision is written (nothing ruled). Confirm wording in the skill.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | helper, tests | Yes | 24.6.0 | - |
| `yaml` npm | lib/facets.mjs | Yes (pinned) | 2.9.1 | - |
| Obsidian closed | `sync-types.mjs` write | Human step | - | Run `--check` in tests; author closes Obsidian once |
| Claude Code session | UAT | Yes | 2.1.346+ | - |

No blocking gaps.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | `node:test` (built-in, Node 24.6.0) |
| Config file | none; `package.json` `"test": "node --test \"scripts/test/*.test.mjs\""` |
| Quick run command | `node --test scripts/test/facets.test.mjs` |
| Full suite command | `npm test` and `node scripts/check-foundation.mjs` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| GEN-01..07, 12-15 | 17 facet folders exist with exactly the six files; each file lints clean with the real registry; `facet_id` equals folder; `facet_family` matches the ID prefix; `facet_part` matches basename; body has an H1; no Templater pair | content-structure | `node --test scripts/test/facets.test.mjs` | Wave 0 (new) |
| GEN-01..07 | checklist lines match `^- \[ \] ([A-Z]{2,3}-\d{2}) \[(G[1-6])\] .+`; IDs unique across all facets; prefix equals `checklist_prefix`; prefixes unique; min item counts | content-structure | same | Wave 0 |
| GEN-08 | `checkComposition`: unknown id, family cardinality, symmetric conflict, requires, ask-primary, implied primary, unknown tone (tmpdir fixtures) | unit | same | Wave 0 |
| GEN-08 | `canon-query.mjs composition --facets/--series` CLI output and exit codes (tmpdir vault, `--root`) | integration | `node --test scripts/test/canon.test.mjs` | extend |
| GEN-08 | every `conflicts_with`/`requires` ID resolves; conflicts are declared symmetrically | content-structure | `facets.test.mjs` | Wave 0 |
| GEN-08 | new-series SKILL body contains the composition step needles (`canon-query.mjs composition`, `primary_axis`, `series-composition`); promote references `composition.md` | static | `node --test scripts/test/skeleton.test.mjs` | extend |
| GEN-09/10 | every `_studio/tones/*.md` lints clean, has all 12 lever headings in order, `tone_id` equals basename; chuunibyou text names RI precedence and Code Geass, and its Moves to avoid includes snark | content-structure | `facets.test.mjs` | Wave 0 |
| GEN-11 | pfs-core contains `_studio/tones/` and the tone-aware brainstorm needle; still < 200 lines | static | `node scripts/check-foundation.mjs --only rules` | extend |
| D-16 | injection has `Composition: unset (facets, tone)` for unset STATE, none when set; status line unchanged; < 8000 chars | integration | `node --test scripts/test/session-start.test.mjs` | extend |
| Registry | 17 types, 17 schema docs, type enum = loaded set, new fields kinds | unit | `node --test scripts/test/schemas.test.mjs` | update counts |
| Purity | no series slug from `series/*/` appears in `_studio/facets/**` or `_studio/tones/**` | content-structure | `facets.test.mjs` | Wave 0 |
| Obsidian | `types.json` has the new fields | static | `node scripts/sync-types.mjs --check` | existing script |
| SC1 | author browses `_studio/` in Obsidian and finds module + facets + checklists | manual | - | UAT |
| SC2 | `/pfs:new-series` flow with a conflicting set and a mixed-progression set (warn, override recorded, primary asked, D-0001 written before STATE values) | manual (dialogic) | - | UAT |
| SC3/SC4 | side-by-side tone test with rubric | manual | - | UAT |

### Sampling Rate
- **Per task commit:** `node --test scripts/test/facets.test.mjs` (plus the touched test file)
- **Per wave merge:** `npm test && node scripts/check-foundation.mjs`
- **Phase gate:** full suite green, `sync-types --check` clean, then UAT (SC1-SC4) before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `scripts/test/facets.test.mjs`: lib unit tests with tmpdir fixtures (write inline strings to `fs.mkdtempSync(os.tmpdir())`, as `canon.test.mjs`'s `demoVault()` does), plus real-content tests that iterate whatever facet folders exist. The "exactly these 17 IDs" and "both tones exist" assertions are added in the Wave 3 plan, so Wave 2 content plans can land independently.
- [ ] Update `schemas.test.mjs` counts and type list (Wave 1, same plan as the schema docs).
- [ ] Extend `session-start.test.mjs`, `canon.test.mjs`, `skeleton.test.mjs` as above.
- No framework install needed.

## Suggested plan and wave split

| Wave | Plan | Scope | Files (approx.) |
|------|------|-------|-----------------|
| 1 | 03-01 Registry and conventions | `facet.md`, `facet-part.md`, `tone.md` schema docs (with `pfs-example`, prefix table, compatibility rules, tone heading list), `_fields.md` fields + enum, `filenames.md` fixed per-facet names, schemas.test counts, `sync-types` (human checkpoint: close Obsidian) | ~6 |
| 1 | 03-02 Composition helper and nudge | `lib/facets.mjs`, `canon-query composition`, session-context nudge, `facets.test.mjs` (unit part), canon/session-start test extensions | ~6 |
| 2 | 03-03 Core and cultivation | `_core-progression`, `cultivation-realms`, `custom-cultivation` | 18 |
| 2 | 03-04 Game-structure progression | `levels-classes`, `dungeon-core`, `tower-climb`, `crafting` | 24 |
| 2 | 03-05 Interface and relationship | `system-ui`, `interface.none`, `relationship.none`, `harem`, `gacha-roster` | 30 |
| 2 | 03-06 Skins | five skins | 30 |
| 2 | 03-07 Tones | `chuunibyou.md`, `cinematic.md` | 2 |
| 3 | 03-08 Wiring | new-series composition step, promote `composition.md` + SKILL/direct references, pfs-core brainstorm + router rows, `status` SKILL note, STUDIO.md index, skeleton STATE `## Composition` text, REQUIREMENTS GEN-12..15, completeness tests | ~10 |
| 3 | 03-09 UAT | side-by-side tone test, new-series composition dry run, revisions from author notes | checkpoint |

03-01 and 03-02 can run in parallel if 03-02 uses tmpdir fixtures only (it does). Wave 2 plans are mutually independent; each file-writing task should copy the frontmatter from the schema `pfs-example` and run the facets test.

Context budget: per-facet files target about 40-120 lines (MODULE <= 60 lines, "one page"); a session loads core MODULE + about 4 facet MODULEs + one tone, about 400-500 lines. The 30-file content plans are large; split each into 2-3 tasks by facet.

## Sources

### Primary (HIGH confidence)
- Project code read directly: `scripts/lib/schemas.mjs`, `scripts/lib/frontmatter.mjs`, `scripts/lib/session-context.mjs`, `scripts/lib/canon.mjs`, `scripts/canon-query.mjs`, `scripts/sync-types.mjs`, `scripts/check-foundation.mjs`, `scripts/test/*.test.mjs` (177 tests passing), `.claude/settings.json`, `.claude/skills/pfs/skills/{new-series,promote,status,worldbuild}/*`, `.claude/rules/*.md`, `_studio/schemas/{state,_fields,filenames,schema,decision}.md`, `_studio/skeleton/SKELETON.md`, `_studio/STUDIO.md`
- `.planning/research/ARCHITECTURE.md` Pattern 4; `FEATURES.md` §2.1-2.5, §5; `PITFALLS.md` B3-B5, B10

### Secondary (MEDIUM confidence)
- [LotM wiki: Sequence](https://lordofthemysteries.fandom.com/wiki/Sequence) and Moegirl summary (22 pathways, Sequence 9 -> 0, demigod tiers, acting method, loss of control at Saint level)
- [Books of Brilliance: Cradle sacred arts / Monarchs explained](https://booksofbrilliance.com/2026/12/09/cradle-monarchs-explained/), [TV Tropes Cradle](https://tvtropes.org/pmwiki/pmwiki.php/Literature/CradleSeries) (rank order; Sage/Herald routes; sources partly disagree)
- HWFWM rank and essence summaries from fan notes and Goodreads reader notes (ranks Iron-Diamond, confluence, awakening stones)
- Dungeon core lists: [LitRPG Reads dungeon core list](https://litrpgreads.com/?p=2756), [Book Riot dungeoncore reads](https://bookriot.com/dungeoncore-reads/), [Goodreads top ten dungeon core](https://www.goodreads.com/author_blog_posts/18435147-top-ten-dungeon-core-litrpg-books?tab=book)

### Tertiary (LOW confidence; validate with the author)
- [1% Lifesteal on Royal Road](https://www.royalroad.com/fiction/72301/1-lifesteal), [Goodreads Book One](https://www.goodreads.com/en/book/show/219065671-1-lifesteal-book-one), [progressionfantasy.co.uk entry](https://progressionfantasy.co.uk/robert-blaise-1-lifesteal/) (premise, star-graded opponents, affinity cap)
- Crafting touchstones from aggregator lists ([litrpgcritic crafting](https://litrpgcritic.pages.dev/blog/what-is-crafting-litrpg/)); harem touchstones (training knowledge)

## Metadata

**Confidence breakdown:**
- Harness integration: HIGH (all from reading the code and tests)
- Architecture/wave split: HIGH-MEDIUM (follows established patterns; prefix table and type names are recommendations)
- Genre conventions: MEDIUM overall; LOW for 1% Lifesteal specifics, crafting and harem touchstones
- Tone profiles: MEDIUM-HIGH

**Research date:** 2026-12-12
**Valid until:** 2027-01-11 (harness facts are stable; touchstone facts do not expire but need author review)
