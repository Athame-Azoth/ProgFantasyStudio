# Phase 4: World and System Workflows with Readiness Gates - Context

**Gathered:** 2026-12-12
**Status:** Ready for planning

<domain>
## Phase Boundary

This phase delivers:
- `/pfs:worldbuild`, with world stages (core fantasy, geography, history, factions, economy, calendar) and system stages via `/pfs:worldbuild system` (ceiling, ladder, costs, paths, resources, cross-tier fight rules). Each stage ends with a checkpoint.
- World note types for factions, locations, techniques/skills, items and glossary terms, all linkable.
- An in-world calendar convention that converts dates to integer sort keys.
- Readiness gates G1 World, G2 System and G3 Reader-playability. Their checklists have stable item IDs, `scripts/readiness.mjs` rolls up coverage, and the `/pfs:status` gate report shows what is covered and what is missing.
- Playtest (build-an-OC) mode and a read-only playability reviewer agent.
- Devil's-advocate mode against canon and genre pitfalls.
- Per-culture naming-convention notes, plus banned-name lists that grow over time.

Requirements: WLD-01..WLD-09, TLS-04. G4-G6, characters, protagonist and outline work are out of scope (Phases 5-7).

</domain>

<decisions>
## Implementation Decisions

### Worldbuild stage flow
- **D-01:** **The stage order is a suggestion, and jumping is allowed.** `/pfs:worldbuild` proposes the next unfinished stage. `/pfs:worldbuild <stage>` (e.g. `factions`) goes straight to that stage. The only warning is when core fantasy has no canon yet, because everything rests on it. The author can override that warning, and the override is recorded.
- **D-02:** **A checkpoint is a summary plus an offer to promote.** At the end of a stage Claude recaps the open proposals and tells the author to type `/pfs:promote` to rule on them. Canon notes are written only through promote, as in Phase 2. Worldbuild itself never writes canon.
- **D-03:** **System stages use the same flow, except the ceiling comes first.** Jumping between system stages is allowed. The exception: ladder and later system work warns when no canon ceiling exists (ceiling first, per WLD-02). The author can override, and the override is recorded.
- **D-04:** **`/pfs:worldbuild system` does not require G1 to be passed.** It warns when core fantasy or factions are thin, records any override, and proceeds. Refusal bites at planning (Phases 6+), not here.
- **D-05:** **Stages pull in the facet items that match them.** Each stage loads the series' facet `prompts.md` and the checklist items relevant to that stage, and steers the dialogue toward the ones not yet covered. Facet items are not a separate stage.
- **D-06:** **Each stage gets its own session note,** e.g. `sessions/2026-12-12-worldbuild-geography.md`. This follows Phase 2 D-02 (new topic, new note).

### Gate coverage evidence
- **D-07:** **Canon notes declare coverage.** A canon note carries `covers: [CP-03, XR-02]` (a flat list of checklist IDs). `/pfs:promote` adds the IDs when it writes or updates the note. `readiness.mjs` counts only `status: canon` notes. The field is queryable in Bases. Add `covers` to `_studio/schemas/_fields.md` and to the content schemas that need it.
- **D-08:** **Add a core G1 world checklist.** It lives at studio level and mirrors the world stages: core fantasy, geography, history, factions, economy, calendar and naming. It has its own stable ID prefix. A series' G1 is this core list plus the [G1] items of its declared facets. Likewise, G2 and G3 are `_core-progression` plus the facets' [G2] and [G3] items.
- **D-09:** **A gate passes when every item is covered and the author confirms.** When `readiness.mjs` reports 100% (covered plus waived), `/pfs:status` suggests marking the gate passed. Because STATE is canon, the change goes through `/pfs:promote --direct`. Below 100%, the author can override the gate (`gate_gN: overridden`) with a recorded decision, following the existing `## Overrides` pattern.
- **D-10:** **Items can be waived as not applicable.** Waiving an item writes a `D-####` decision and lists the ID in STATE, as a flat list (e.g. `gate_waived: [XR-04]`). Readiness counts a waived item as resolved, and the report shows it separately from covered items.

### Playtest and playability reviewer
- **D-11:** **Playtest OCs are logged in a session note and never become canon.** The OC lives in `sessions/<date>-playtest-<topic>.md`. Findings about the system become numbered proposals the author can promote. OCs never go into `cast/` and never count toward gates.
- **D-12:** **A playtest is a reader-persona dialogue.** Claude asks the reader who they are, then walks their choices (path, faction, starting resources) using canon only. It flags every point where the system had no answer or where one path dominated.
- **D-13:** **The reviewer runs on demand and is offered at G3.** It runs when asked ("could a reader play this?"). It is offered when G2 reaches 100%, or when the author tries to pass G3. It is a subagent in `.claude/agents/` with read-only tools. It reports on 4-5+ pickable paths, a non-MC apex, and signs of a protagonist-only design (WLD-07, SC3).
- **D-14:** **The reviewer's findings go to chat and become proposals.** The report appears in chat, and main Claude logs the actionable findings as numbered proposals in a review session note, so fixes go through promote. The reviewer itself writes nothing.

### Naming and banned names
- **D-15:** **There is a studio banned-name list and a per-series one.** The studio list holds generic AI-default names that apply in every series. Each series can add its own list.
- **D-16:** **The studio list ships seeded, and each seed entry is marked as one.** It starts with a short researched list of common AI-default fantasy names, each tagged `source: seed` (or an equivalent), so seed entries stay distinct from real occurrences.
- **D-17:** **The lists grow from flags and from Claude's proposals.** The author can flag a name ("ban that name"). Claude also notices names that repeat across sessions or output and proposes bans, and the author approves each one. A real-occurrence entry records where and when it showed up.
- **D-18:** **Each culture gets its own naming note:** `series/<slug>/world/naming-<culture>.md` (type `world`, area `naming`). It covers phonology, name structure (surname-first, generation names and so on), example names and romanization (pinyin without tone marks by default, per Phase 1 D-15). These notes are built in the naming part of the world stages.
- **D-19:** **Name checks combine a rule with a helper.** Before proposing a generated name, Claude reads the culture's convention note and checks the candidates with a `canon-query.mjs` subcommand. The helper checks the studio and series banned lists and existing names. It can extend the existing `check-name`.

### Claude's Discretion
- The calendar format: how in-world dates map onto `t_day` within the locked `t_sort = t_year*1000 + t_day` (0-999), where the calendar note lives, and whether a converter helper ships.
- The schemas for `location`, `item` and `glossary` (new types, or reuse of `world` with an `area`), and their lint-registry and `types.json` entries. Keep them flat, per Phase 1.
- The ID prefix for the core G1 checklist, and where it lives (e.g. `_studio/gates/` or a `_core-world` module).
- The depth of devil's-advocate mode: inline procedure versus additional canon checks, using facet `tropes.md`, per the existing router.
- The layout of the `/pfs:status` gate report and the output format of `readiness.mjs` (by stable item ID, covered/waived/missing).
- The playability reviewer's exact toolset and prompt, which must stay read-only.
- Keep `pfs-core.md` under 200 lines when updating the router (worldbuild "now", playtest and devil's-advocate routes).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements and roadmap
- `.planning/REQUIREMENTS.md`: WLD-01..WLD-09, TLS-04
- `.planning/ROADMAP.md` § Phase 4: goal and success criteria 1-5
- `.planning/PROJECT.md`: design principles 1-3, 5, 6 and 8; constraints

### Prior phase decisions
- `.planning/phases/01-vault-foundation-and-conventions/01-CONTEXT.md`: frontmatter conventions, D-07 (no invented numbers), D-14/D-15 (filenames, romanization), lint behavior
- `.planning/phases/02-dialogue-protocol-and-canon-pipeline/02-CONTEXT.md`: session logging, the promote flow, `--direct`, impact pass, parking lot
- `.planning/phases/03-genre-facets-and-tone-profiles/03-CONTEXT.md`: facet file shape, D-08 (stable checklist IDs for readiness)

### Harness rules and schemas
- `.claude/rules/pfs-core.md`: router (worldbuild, playtest and devil's-advocate rows), canon discipline, session logging
- `_studio/schemas/state.md`: `gate_g1..g6` fields, the `## Overrides` pattern
- `_studio/schemas/_fields.md`: field registry, `t_sort` formula (§ ordering)
- `_studio/schemas/world.md`, `faction.md`, `system.md`, `technique.md`, `realm.md`: existing world/system note types
- `_studio/schemas/session.md`: proposal grammar
- `_studio/schemas/filenames.md`: ASCII filename rules

### Facets and checklists
- `_studio/facets/_core-progression/checklist.md`: CP-01..CP-14 ([G2]/[G3]); the stable-ID rule
- `_studio/facets/*/checklist.md`: facet [G1]/[G2]/[G3]/[G4] items (40 G1, 79 G2, 10 G3 at the time of writing)
- `_studio/facets/*/prompts.md`, `tropes.md`: stage dialogue and devil's-advocate material
- `_studio/STUDIO.md`: facet and tone index

### Skills to change
- `.claude/skills/pfs/skills/worldbuild/SKILL.md`: the current stub
- `.claude/skills/pfs/skills/status/SKILL.md`: gate-report placeholder
- `.claude/skills/pfs/skills/promote/SKILL.md` (+ `direct.md`, `impact.md`): must add `covers` IDs and handle waivers and gate passes

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/canon-query.mjs`: has `summary`, `composition` and `check-name` subcommands. Extend it with the banned-name check, and possibly host the readiness rollup or call `readiness.mjs`.
- `scripts/lib/facets.mjs`, `canon.mjs`, `frontmatter.mjs`, `schemas.mjs`: facet loading, canon scanning and frontmatter parsing for `readiness.mjs`.
- `scripts/lint-frontmatter.mjs` + `scripts/sync-types.mjs`: register new types and fields (`covers`, `gate_waived`, location/item/glossary).
- `scripts/test/`: the existing test suite. Fixtures are inline strings, never vault `.md` files.

### Established Patterns
- Skills live in `.claude/skills/pfs/skills/<cmd>/SKILL.md` with sibling procedure files (promote has `composition.md`, `direct.md`, `impact.md`). Worldbuild can follow the same pattern with per-stage files.
- Frontmatter is flat; lists are flat lists of quoted wikilinks or IDs.
- STATE changes only through promote. Overrides go in a body list plus a decision.
- Completeness tests check presence, not set equality (Phase 3 D-11).

### Integration Points
- The `/pfs:status` SKILL gate-report section
- The `pfs-core.md` router rows for worldbuild, playtest, devil's advocate and "are we ready to plot?"
- The SessionStart injection already shows gate states; it may surface readiness percentages
- A new `.claude/agents/` folder for the playability reviewer (it does not exist yet)

</code_context>

<specifics>
## Specific Ideas

- Example worldbuild stage jump: `/pfs:worldbuild factions`.
- Example coverage field: `covers: [CP-03, XR-02]`.
- Example waiver field: `gate_waived: [XR-04]` in STATE.
- Example naming note path: `series/<slug>/world/naming-<culture>.md`.
- Seed banned names must be visibly marked as seed so they can be told apart from real occurrences (principle 8 compromise).

</specifics>

<deferred>
## Deferred Ideas

None. The discussion stayed within the phase scope.

</deferred>

---

*Phase: 04-world-and-system-workflows-with-readiness-gates*
*Context gathered: 2026-12-12*
