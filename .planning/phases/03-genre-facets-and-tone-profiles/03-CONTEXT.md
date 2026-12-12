# Phase 3: Genre Facets and Tone Profiles - Context

**Gathered:** 2026-12-12
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 3 delivers the harness's genre knowledge layer.

- A core progression module and composable genre facets go in `_studio/facets/`.
- Two tone profiles go in `_studio/tones/`.
- A series declares its facets, tone and primary progression axis in `STATE.md`. Both `/pfs:new-series` and `/pfs:promote` check incompatible combinations and ask for a primary axis when the facets mix.
- The active tone shapes brainstorming and planning suggestions.

Out of scope:
- Worldbuilding workflows and gate evaluation (`readiness.mjs`) are Phase 4. This phase only writes ID'd checklist items for Phase 4 to consume.
- Heat and heroine pacing are Phase 6.
- Character sheet templates are Phase 5. This phase only writes each facet's `sheet-fields.md`.

</domain>

<decisions>
## Implementation Decisions

### Facet taxonomy and mixing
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

### Facet depth and file shape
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

### Tone profile mechanics
- **D-09:** **A tone profile is a parameter file that sets every lever.** It covers:
  - moral frame
  - MC stance
  - humor rules
  - narration register
  - stakes
  - secondary-cast defaults
  - moves to avoid (e.g. no snark under Chuunibyou)
  - interview voice
  - preferred dialogue modes
  - planning implications

  Brainstorm options are framed through the active tone (GEN-11).
- **D-10:** **v1 ships two tones: Chuunibyou and Cinematic.** Chuunibyou has no named sub-modes. Hidden mastermind is one possible MC stance inside Chuunibyou: Code Geass is the model, played straight, without dramatic-irony comedy. Where Reverend Insanity and Eminence in Shadow conflict, Reverend Insanity wins (GEN-09). The author chose the two tones because they "create the dichotomy I'm seeking."
- **D-11:** **Authors can add tones.** Tone files follow a documented, consistent format: a tone schema or template in `_studio/tones/`, listed in `STUDIO.md`. A future author creates a new tone by adding one file, with no harness code changes. In the author's words: "I do want it to be possible for the author to define additional tones later."
- **D-12:** **A series has one tone plus its own tweaks.** It declares exactly one `tone`, and can note adjustments ("Cinematic, but no fourth-wall jokes") in its series `CLAUDE.md` or STATE body. There is no primary-plus-secondary tone blending.
- **D-13:** **The tones are validated in UAT with a side-by-side test.** During verification, the same brainstorm prompt runs under each tone and the author judges whether the difference is right (SC3, SC4). The profiles are revised from the author's notes. The author does not have to review the files before UAT.

### Declaring facets in a series
- **D-14:** **`/pfs:new-series` gets an optional composition step.** After title, slug and logline, it offers to set facets, tone and primary axis now or to leave them `unset`. When values are given, it runs the conflict and primary-axis checks. This revises Phase 2 D-15, which kept the command to the basics, and as allowed there it fills the placeholders. Later changes go through `/pfs:promote`, which runs the same checks.
- **D-15:** **Composition set at creation still writes a decision.** `/pfs:new-series` writes a `D-####` note, e.g. "Series composition", before it writes the values to `STATE.md`, so the canon trail holds from the first decision (consistent with Phase 2 D-25).
- **D-16:** **The harness nudges when facets are unset.** For any series whose facets or tone are `unset`, the SessionStart injection or status line says so and points to how to set them. This is generic behavior, not special-cased for any series, so existing series such as apecore get prompted the next session.
- **D-17:** **Heat stays `unset` until Phase 6,** which defines the heat levels and asks for them.

### Post-research decisions (author, 2026-12-12)
- **D-18:** **The relationship family allows several facets.** A series may declare `relationship.harem` and `relationship.gacha-roster` together, for example a harem MMC who also collects a gacha roster. `relationship.none` conflicts with both of them. The interface family stays at exactly one facet. Progression and skin allow one or more.
- **D-19:** **`progression.custom-cultivation` plus `skin.xianxia` is a caution in the text only.** The pair is not listed in `conflicts_with`, so it never raises a warning. The custom-cultivation `conventions.md` (and `tropes.md` where it fits) notes the risk of xianxia anchors bleeding into a bespoke ladder, so Claude can raise it in dialogue.
- **D-20 (research recommendation, accepted as Claude's discretion):** If the author skips the composition step in `/pfs:new-series`, no decision note is written and the values stay `unset`. The skill wording says so explicitly.

### Claude's Discretion
- Facet ID spelling (dotted `progression.cultivation-realms` as in research, or another form) and folder naming, kept ASCII per `_studio/schemas/filenames.md`.
- The checklist ID prefix scheme per facet (e.g. `CR-01`), provided the IDs are stable and unique across facets.
- Whether facet and tone files carry a `type` (e.g. `facet`, `tone`) in the lint registry and `types.json`, and their frontmatter shape. Keep it flat.
- How `conflicts_with` and `requires` are evaluated. A small helper in `canon-query.mjs` or `lib/` is acceptable, or Claude can read the frontmatter directly.
- How skins map vocabulary onto progression (e.g. a qi analogue in sci-fi) inside each skin's files.
- The exact wording of the unset-facets nudge and where it appears (status line versus a separate injected line). Keep the injection within its size cap.
- Keep `pfs-core.md` under 200 lines when wiring tone-aware brainstorming into the router.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase scope and requirements
- `.planning/ROADMAP.md` §"Phase 3: Genre Facets and Tone Profiles": goal, success criteria SC1-SC4, research flag
- `.planning/REQUIREMENTS.md`: GEN-01 to GEN-11
- `.planning/PROJECT.md`: design principles 1, 2, 6, 7 and 9, and the Key Decisions on the facet core and the Chuunibyou precedence

### Facet and tone design (research)
- `.planning/research/ARCHITECTURE.md` §"Pattern 4: Facet-composed genre modules": facet families, folder shape, depth-tiered loading, `conflicts_with`
- `.planning/research/ARCHITECTURE.md`: dependency rule (harness never references content) and the `_studio/` folder layout
- `.planning/research/FEATURES.md` §2.1-2.5: LitRPG and cultivation recognizability, power curves, HaremLit, and the tone-profile craft table
- `.planning/research/FEATURES.md` §5: recommendation of a unified progression core plus composable modules
- `.planning/research/PITFALLS.md`: genre pitfalls relevant to the facet `tropes.md` files

### Existing harness surface to extend
- `_studio/STUDIO.md`: studio index; `facets/` and `tones/` are already listed as Phase 3
- `_studio/schemas/state.md`: the STATE fields `facets`, `tone`, `heat` and `primary_axis` are already defined with `unset` placeholders
- `_studio/schemas/_fields.md`: the field registry; `progression_model` and `bond_stage` descriptions point at Phase 3 facets
- `_studio/schemas/filenames.md`: ASCII naming rules
- `_studio/schemas/decision.md`: decision note format for the composition D-####
- `_studio/skeleton/SKELETON.md`: the series skeleton `/pfs:new-series` copies
- `.claude/skills/pfs/skills/new-series/SKILL.md`: currently forbids writing facets, tone and heat (to change per D-14)
- `.claude/skills/pfs/skills/promote/SKILL.md`, `direct.md`, `impact.md`: where later composition changes and the conflict check run
- `.claude/rules/pfs-core.md`: router and brainstorm procedure, to be made tone-aware (GEN-11); under 200 lines
- `scripts/session-start.mjs`, `scripts/lib/session-context.mjs`: SessionStart injection and status line (unset-facets nudge, D-16)
- `scripts/lint-frontmatter.mjs`, `scripts/lib/schemas.mjs`, `scripts/sync-types.mjs`, `.obsidian/types.json`: type registry, if new note types are added

### Prior phase context
- `.planning/phases/01-vault-foundation-and-conventions/01-CONTEXT.md`: D-05 to D-09 (sheet shape, numbers only when shown, qualitative ranks)
- `.planning/phases/02-dialogue-protocol-and-canon-pipeline/02-CONTEXT.md`: D-15 (new-series basics, now revised), D-25 (STATE is canon)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/canon-query.mjs` and `scripts/lib/canon.mjs` provide next-id, check-name and summary. They can be used to write the composition decision and could host a facet conflict check.
- `scripts/lib/session-context.mjs` builds the status line and the STATE summary, which is the natural home for the unset-facets nudge.
- `scripts/lib/schemas.mjs` and `scripts/sync-types.mjs` hold the type registry and sync it to Obsidian `types.json`.
- Tests in `scripts/test/` (node:test) keep their fixtures inline, which is the pattern for any new helper tests.

### Established Patterns
- Flat typed frontmatter, quoted wikilinks, ASCII filenames, LF line endings.
- Verbs live in `.claude/` and nouns in `_studio/`. Skills point at `_studio/` paths and stay small.
- `STATE.md` is canon. Composition changes go decision-first through promote.
- Every vault note needs at least an H1 in its body, because Templater folder templates fire on files with an empty body.

### Integration Points
- `/pfs:new-series` (optional composition step), `/pfs:promote` (conflict and primary-axis check on changes), `pfs-core.md` brainstorm (tone- and facet-aware), and the SessionStart injection (nudge).
- Phase 4 consumes facet `checklist.md` IDs. Phase 5 consumes facet `sheet-fields.md`.

</code_context>

<specifics>
## Specific Ideas

- Chuunibyou and Cinematic are the starting pair because they form a clear dichotomy. The side-by-side UAT should make that contrast obvious: same prompt, visibly different suggestions (no snark versus snark, amoral will versus good against evil).
- Custom Cultivation touchstones: Lord of the Mysteries, Cradle, 1% Lifesteal, He Who Fights With Monsters.
- Cinematic touchstones: Dungeon Crawler Carl, He Who Fights With Monsters, Primal Hunter. Chuunibyou touchstones: Reverend Insanity (wins conflicts), The Eminence in Shadow, and Code Geass for the mastermind stance.

</specifics>

<deferred>
## Deferred Ideas

- `interface.status-artifact` (stats through an in-world device) was offered and not selected for v1. Add it later if a series needs it.
- Primary-plus-secondary tone blending was not chosen. Revisit only if per-series tweaks prove insufficient.

</deferred>

---

*Phase: 03-genre-facets-and-tone-profiles*
*Context gathered: 2026-12-12*
