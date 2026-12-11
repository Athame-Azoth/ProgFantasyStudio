# Project Research Summary

**Project:** ProgFantasyStudio
**Domain:** Claude Code harness inside an Obsidian vault for dialogue-driven worldbuilding, progression-system design, and series planning (Progression Fantasy, LitRPG, cultivation, HaremLit, adjacent)
**Researched:** 2026-12-11
**Confidence:** MEDIUM-HIGH (tooling mechanics HIGH; genre craft and domain-model design MEDIUM; heroine structure LOW-MEDIUM)

## Executive Summary

ProgFantasyStudio is not an application. It is a set of plain-file conventions:

- Markdown notes with typed YAML frontmatter
- a short root `CLAUDE.md` router
- Claude Code skills
- path-scoped rules
- a few read-only subagents
- a handful of Node helper scripts

Obsidian plugins are only used to view and hand-edit these files. All four research files agree on one rule: **the vault is plain files, Claude writes final fully-resolved files directly, and nothing depends on a plugin or on the Obsidian app running.**

No existing tool (World Anvil, Campfire, Plottr, Novelcrafter, Sudowrite, Obsidian TTRPG plugins) fills three gaps, and that is where this harness earns its keep:

- a character modeled as a statted entity over time, with planned and actual states;
- knowledge of realm ladders, bottlenecks, or heroine bonding arcs;
- editor-style dialogue modes.

The recommended approach has three layers:

1. a **harness layer** (`CLAUDE.md`, `.claude/`, `_studio/`, `scripts/`) that never mentions specific content;
2. an **author layer** (`_author/`) that is never exported;
3. a **content layer** of `series/<slug>/` folders.

Three patterns carry the design:

- **Canon promotion.** A session log becomes a decision note, which becomes a canon note. Nothing said in dialogue is canon until the author promotes it.
- **A current sheet plus immutable snapshots.** Each character has one current sheet, plus frozen snapshots versioned by in-world time, by book/chapter, and by planned vs actual.
- **A unified progression core with composable genre facets.** Genre knowledge is split into orthogonal facets, so a series can be, for example, cultivation + system UI + harem + sci-fi skin.

Principle 3 becomes **readiness gates**, G1 World through G6 Outline. They warn, list what's missing, and offer a parking lot or a recorded override. They never hard-refuse.

Dialogue workflows run in the main session. Subagents only do read-only audits, because they cannot ask the user questions.

The main risks are structural, and they get expensive if found late:

- **Frontmatter schema drift** breaks queries without any error.
- **The snapshot schema** is the keystone. Interviews, pacing, "realm X in Year 3" queries, the power curve, and heroine tracking all read it.
- **Canon amnesia:** decisions that exist only in conversation are lost at `/compact` or when the session ends.
- **CLAUDE.md bloat** makes Claude follow its instructions less reliably.
- **Templater running on files Claude creates** can leak `<% %>` syntax into notes.

The craft risks are:

- a blown power ceiling
- a world built only around the protagonist
- unrecognizable systems
- interchangeable heroines
- sycophantic "great idea!" feedback
- generic, AI-default names and ideas

Mitigation is front-loaded. The first two phases lock down four things before any content workflow writes a note: the schema, the integer tier and time fields, the promotion pipeline, and the editor stance.

## Key Findings

### Recommended Stack

Full detail is in [STACK.md](STACK.md).

The stack is Claude Code configuration plus Obsidian file formats.

- **Skills** (`.claude/skills/<name>/SKILL.md`) are the single mechanism for both slash commands and on-demand knowledge, since custom commands have been merged into skills. Every skill that writes files gets `disable-model-invocation: true`.
- **Root `CLAUDE.md`** stays **under 200 lines**: principles, the vault map, and a router from requests to skills.
- **Per-series `CLAUDE.md`** files load lazily, when Claude touches files in that series.
- A custom **output style** swaps the software-engineer system prompt for a developmental-editor stance.
- **Helper scripts** are Node ESM (`.mjs`), using `yaml` (not `gray-matter`).
- **Generated visuals** use JSON Canvas 1.0. In v1, Excalidraw is only for drawings the author makes.

**Core technologies:**
- **Claude Code 2.1.346 skills, rules, subagents, output style, hooks:** the whole harness surface. On Windows, hooks must use exec form (`"command": "node"`).
- **Obsidian 1.16.1 Properties (flat, typed YAML):**
  - one type per property name across the vault
  - no nested objects for data that gets queried
  - wikilinks in YAML must be quoted
  - in-world time is stored as integers, never as Date properties
- **Bases (core) and/or Dataview 0.5.70:** the query and dashboard layer. Which one is primary is an **open decision** (see below).
- **Templater 2.27.0:** only for notes the author creates by hand. Claude never runs it and writes from plain schemas and skeletons instead.
- **JSON Canvas 1.0:** script-generated faction webs, realm ladders, and relationship maps, treated as views that can be regenerated.
- **Node >= 22 + `yaml` 2.9.1 (+ `ajv` later):** lint, validate, snapshot diff, pacing, readiness rollup, export. Add `.gitattributes` with `eol=lf`.
- **Obsidian CLI (optional):** `base:query` and property reads. It needs the app running, so it can never be a hard dependency.

### Expected Features

Full detail is in [FEATURES.md](FEATURES.md).

**Must have (table stakes):**
- Studio/series vault structure with world wiki, faction, timeline/calendar, item/technique, and glossary notes (T1, T2, T5, T6, T12, T13)
- Progression system design doc: ladder, stats, abilities, resources, costs, ceiling (T3)
- Statted character sheets (T4) and relationship mapping (T8)
- Conversational brainstorming with checkpoints, and context-aware AI that reads the relevant notes first (T9, T10)
- Dashboards you can query that still read sensibly without plugins (T11)
- Outline/beat templates that account for progression (T7)

**Should have (differentiators, all in v1 scope per PROJECT.md):**
- **Snapshot archive** by in-world time, book/chapter, and planned/actual (D1). This is the keystone and the biggest gap in the market.
- Genre recognizability checklists (D3) and a **reader-playability check** (D4)
- Power-curve planner: tier-by-book grid, ceiling declaration, horizontal axes, threat ladder, reset points (D5)
- Named dialogue modes (D6, D7): brainstorm, Socratic, devil's advocate, playtest, snapshot-grounded interview, heroine audition, derive-from-world, outline workshop
- Heroine workflow (D8): concept, sheet, intro placement, bond stages, integration, distinctness checks, agency after the bond forms
- Foundation gating (D9), and deriving the MC, conflict and stakes from fault lines in the world (D10)
- Tone profiles as parameter files (D11), and genre composition (D12)
- "Everyone at realm X in Year N" queries (D15)

**Defer (v1.x / v2+):**
- **v1.x:**
  - snapshot diff/pacing script (D2)
  - full vault validator (D16)
  - generated Canvas maps (D14)
  - system-message style guide (D13)
  - extra facets: LotM-style sequences, sci-fi, gacha

  PROJECT.md lists helper scripts and Canvas as Active, so the roadmap should keep them as **late v1 phases**, not drop them.
- **v2+:** drafting loop, voice profiling, adaptive anti-slop, reconciling planned vs actual against drafts, extracting the template for other authors.
- **Anti-features:**
  - one-shot generation
  - stat math engine
  - playable ruleset
  - an anti-slop rulebook written up front
  - 30+ commands
  - Dataview inline fields
  - a single editable sheet whose only history is git
  - auto-applying edits to canon

### Architecture Approach

Full detail is in [ARCHITECTURE.md](ARCHITECTURE.md).

Procedures ("verbs") live in `.claude/skills/`, which Obsidian doesn't show. Knowledge ("nouns": facets, tones, checklists, schemas, templates) lives in the visible `_studio/` folder, so the author can browse and edit it.

One dependency rule holds the design together: **content may reference the harness; the harness never references content.** That keeps exporting the template trivial.

Each series has:
- `STATE.md`: gates the scripts can read, facet composition, tone, open questions
- `sessions/`: non-canon logs
- `decisions/`: one `D-####` note per ruling, including rejected and parked ones

Canon flows downward: World → System → Playability → Cast → Protagonist and Heroines (worked out together) → Conflict → Outline. An upstream change goes through a decision and an impact pass that flags the downstream notes affected. It never edits them automatically.

**Major components:**
1. **Root `CLAUDE.md` + `.claude/rules/`:**
   - principles and the router
   - invariants: Claude proposes and the author decides; nothing becomes canon without promotion
   - path-scoped schema conventions
2. **Skills:** `/new-series`, `/worldbuild`, `/system-pass`, `/readiness`, `/promote`, `/character`+`/snapshot`, `/interview`, `/heroine`, `/protagonist`, `/outline`, plus a series-context loader.
3. **Read-only subagents:** continuity auditor, readiness auditor, playability reviewer.
4. **`_studio/`:**
   - `facets/` (`_core-progression`, `progression.*`, `interface.*`, `relationship.*`, `skin.*`)
   - `tones/`
   - `checklists/G1-G6`
   - `schemas/` (canonical, no Templater syntax)
   - `skeleton/`
   - `templates/`
5. **`series/<slug>/`:** `CLAUDE.md`, `STATE.md`, `DASHBOARD.md`, `sessions/`, `decisions/`, `world/`, `system/`, `cast/<Name>/snapshots/`, `heroines/`, `story/`, `plans/`, `maps/`.
6. **`scripts/*.mjs`:** deterministic checks (validate, readiness rollup, snapshot diff, pacing, export). All read-only except export.

### Critical Pitfalls

Full detail is in [PITFALLS.md](PITFALLS.md).

1. **Canon amnesia (A1):** decisions made in dialogue disappear at `/compact` or when the session ends.
   *Avoid:*
   - write each settled point to the vault immediately as a decision note, including rejected ideas
   - give every note a `status:` field
   - have every workflow read `STATE.md` and the decisions first
2. **Frontmatter drift and silent query failure (A4, A5, A8).** Causes: improvised keys, fields that flip between string and list, fictional dates, ordering stored only as text, and Templater mangling Claude's files.
   *Avoid:*
   - one schema doc per note type, with `type` and `schema_version`
   - integer `realm_tier` and time fields
   - quoted links and snake_case keys
   - a PostToolUse lint hook
   - keeping Claude's skeletons separate from Templater templates
   - a hands-on test of when Templater fires, in Phase 1
3. **CLAUDE.md bloat and skill sprawl (A2, A7):** Claude follows instructions less reliably, and skills that write files fire in the middle of a brainstorm.
   *Avoid:*
   - root file under 200 lines
   - procedures in skills, knowledge in `_studio/`
   - a hard skill budget
   - `disable-model-invocation: true` on every skill that writes
   - `/doctor prompt-audit` at the end of each phase
4. **Sycophancy, over-generation and generic ideas (B7, B8, B9):** Claude agrees with everything, dumps a 3,000-word world bible, or names every sect "Azure Cloud."
   *Avoid:*
   - an explicit editor stance: name the risks, cite canon, then defer to the author
   - a per-turn budget of one topic and 1–3 questions
   - options that differ on real axes, with the "obvious genre default" labeled
   - brainstorms grounded in canon
   - culture-based naming notes, and a banned-name list built from real occurrences
5. **Power ceiling, a protagonist-only world, unrecognizable systems (B1, B2, B3, B5).**
   *Avoid:*
   - define the ceiling first
   - each realm needs a qualitative unlock and a cost
   - written rules for fights across realms
   - a progression budget per book
   - 4–5+ paths a reader could pick, and an apex who isn't the MC
   - recognizability anchors per facet
   - a declared primary axis plus a conversion rule when genres are mixed
6. **Interchangeable heroines and interview leakage (B6, B11).**
   *Avoid:*
   - every heroine gets her own want, wound and goal, a faction tie, and a progression path with her own snapshots
   - a check for overlapping roles across the roster
   - interviews grounded in one named snapshot, with a limit on what the character knows
   - interview output is non-canon by default, with a way to step out of character

## Implications for Roadmap

### Open Author Decisions (resolve before or during Phase 1)

The research files disagree or defer to the author on these. **The roadmapper should not resolve them quietly.**

| # | Decision | Positions in research | Synthesizer lean |
|---|----------|----------------------|------------------|
| 1 | **Vault root:** open `ProgFantasyStudio` as its own Obsidian vault, or keep the shared parent `C:\Users\rebel\.vault` (which also holds AMV-Director) | STACK found that `.obsidian/` is currently in the parent folder, outside the repo. It recommends a separate vault so the config is versioned, property types don't clash with AMV-Director, and paths need no prefix. ARCHITECTURE assumes the vault root is the git root without discussing it. | **Separate vault.** Sharing the vault means prefixing every Canvas, Bases and Templater path and namespacing properties (`pfs_`), which hurts portability. |
| 2 | **Bases-first or Dataview-first** query layer | STACK: Bases as primary (core plugin, already enabled, released monthly, inline editing, Claude can run it via the CLI), with Dataview secondary for DataviewJS and GROUP BY. Dataview has had no release in 20 months. ARCHITECTURE: Dataview with DataviewJS "as-of" queries; Bases out of scope unless the author asks, because PROJECT.md names Dataview. FEATURES and PITFALLS assume Dataview. | **Ask the author.** Either works for v1 if all data is flat frontmatter, because the schema is identical. If Bases is accepted: Bases for dashboards, and DataviewJS only for "as-of" queries that need each character's latest snapshot. Either way, no inline fields. |
| 3 | **Chuunibyou split** into "sincere-straight" (Reverend Insanity) and "sincere-misunderstood / dramatic irony" (Eminence in Shadow) | FEATURES raises it as a sub-setting. The other files don't mention it. | One profile with a sub-setting, not two profiles. Needs the author to confirm. |
| 4 | **Heroine conventions and heat level** | FEATURES: heat level is a per-series setting (closed door / fade / explicit) and only affects planning in v1. PITFALLS: tell the author up front that explicit drafting is outside what Claude will produce. Sources for heroine beat structure are thin (LOW-MEDIUM). | A per-series `heat:` setting in STATE.md. Bond-stage model as in FEATURES. The author checks the beat structure. |

**Lower-stakes conflicts the roadmapper must settle (synthesizer recommendation given):**

- **Snapshot and character field names.** All four files propose different names:
  - STACK: `state`, `year`, `realm_rank`
  - FEATURES: `status: planned/actual`, `in_world_date`, `tier_index`
  - ARCHITECTURE: `track`, `t_sort`, `realm_tier`, `story_sort`
  - PITFALLS: `kind`, `timeline_ordinal`, `system_version`

  **Recommendation: ARCHITECTURE's schema plus `system_version` and `schema_version` from PITFALLS.** That gives:
  - `track: baseline|planned|actual`
  - `t_year`, `t_day`, `t_sort`, `t_label`
  - `book`, `chapter`, `story_sort`
  - `realm_tier`, `realm_stage`
  - `supersedes`, `realizes`, `precision`

  Don't use `status` for planned vs actual. It is reserved for the canon ladder (`idea|draft|proposed|canon|rejected|superseded`).
- **Realm field: link or text.**
  - STACK and PITFALLS: `realm: "[[Core Formation]]"`, a single source of truth that survives renames.
  - ARCHITECTURE: plain text plus an integer, with the link in the note body, because names collide across series and aliases break on rename.

  **Recommendation: text plus an integer in frontmatter, with the link in the body.** This depends on decision 1: with one series per vault the collision risk is lower.
- **Skill count.** PITFALLS caps it at about 8; ARCHITECTURE lists 13.

  **Recommendation: at most about 8 workflow skills the user can invoke.** Fold `/character` into `/snapshot`, `series-context` into the router, and `/playability` into `/readiness` or a subagent. Genre facets live in `_studio/` files, not as skills.
- **Decision log shape.** PITFALLS: one `decisions.md`. ARCHITECTURE: one note per `D-####`.

  **Recommendation: one note per decision.** These can be queried and linked from `sources:`.
- **Validator timing.** ARCHITECTURE puts `validate.mjs` in Phase 1; FEATURES says build validation after the schemas settle.

  **Recommendation: a minimal frontmatter lint hook in Phase 1, and the full validator in the final phase.** The full validator covers orphans, stale `as_of`, snapshot immutability, and a grep that keeps content out of the harness.
- **Genre module shape.** FEATURES proposes a unified core with per-genre modules. ARCHITECTURE refines that into orthogonal facets (`progression.*`, `interface.*`, `relationship.*`, `skin.*`). The two are compatible.

  **Recommendation: adopt the facets.**

### Phase 1: Vault Foundation and Conventions
**Rationale:** Every later phase writes notes that must follow the conventions. A schema mistake found later means migrating the whole vault, and most tooling pitfalls start here.

**Delivers:**
- Vault setup:
  - decision 1 applied: `.obsidian/` committed, `workspace*.json` in gitignore
  - plugins installed, Templater safety settings applied, core Templates turned off
  - `.gitattributes` forcing LF line endings
  - Windows filename rules: ASCII names, aliases for punctuation
- Folder taxonomy: `_studio/`, `_author/`, `series/`, `scripts/`
- Instructions for Claude:
  - root `CLAUDE.md`, under 200 lines: principles, router, invariants
  - `.claude/rules/`: content conventions, canon discipline, keeping content out of the harness
  - a dev-editor output style
- Schemas: `_studio/schemas/` for every note type, **including the keystone snapshot, tier and time fields**
- Tooling: `package.json` with `yaml`, and a PostToolUse hook that lints frontmatter

**Addresses:** T1, and the schema groundwork for T4, D1 and D15.

**Avoids:** A2, A4, A5, A6, A7.

**Must test hands-on:**
- whether Templater fires on files created outside Obsidian
- whether `@` imports expand in a series `CLAUDE.md` that loads lazily
- a SessionStart hook that injects the active series

### Phase 2: Dialogue Protocol and Canon Pipeline
**Rationale:** The principle-5 loop is the core interaction, and every later skill ends in `/promote`. Canon amnesia and over-generation do the most damage during worldbuilding, so the protocol has to exist before it.

**Delivers:**
- `/new-series`: copies the skeleton and creates `STATE.md`, `ACTIVE.md` and the series `CLAUDE.md`
- a step that loads the series context at the start of work
- the session-log format, with numbered proposals
- `/promote`, which walks each proposal through five steps:
  1. accept, reject, park or revise it
  2. write a `D-####` decision note
  3. make the canon edits, with `sources:` links back to the decision
  4. update STATE
  5. run an impact pass
- the canon status ladder
- the editor stance: no unexplained praise, and cite canon when flagging a risk
- the per-turn budget
- a parking lot for early plot ideas
- propose first, then write, using targeted edits
- optionally, a PreToolUse hook that blocks edits to `author_locked` notes

**Addresses:** T9, T10, D6 (brainstorm, Socratic, devil's advocate), and the scaffolding for D9.

**Avoids:** A1, A3, B7, B8, B9.

### Phase 3: Genre Facets and Tone Profiles
**Rationale:** Worldbuilding needs genre knowledge to ask good questions. Tone shapes brainstorming, so it must land no later than the world phase (PITFALLS). This phase is mostly writing down domain knowledge.

**Delivers:**
- Facets, each with MODULE, conventions, checklist, sheet-fields, tropes and prompts files:
  - `_core-progression`
  - `progression.cultivation-realms`, `progression.levels-classes`
  - `interface.system-ui`, `interface.none`
  - `relationship.harem`
  - one or two skins
- Tones: `chuunibyou.md` (with the sub-setting, if the author confirms it) and `cinematic.md`, each with "play the genre straight" rules
- A `conflicts_with` check in `/new-series` that catches facets that can't be combined

**Addresses:** D3, D11, D12.

**Avoids:** A2 (knowledge stays out of CLAUDE.md), B3, B10.

**Note:** This can overlap with Phase 4. Write `_core-progression` and one progression facet first, then build `/system-pass` against them.

### Phase 4: World and System Workflows with Readiness Gates
**Rationale:** This phase delivers the core value: a complete, progression-first world and system built through dialogue. The integer ladder (`realm_tier`) defined here is a prerequisite for character sheets.

**Delivers:**
- `/worldbuild` and `/system-pass` as staged passes with a checkpoint after each stage: core fantasy, energy, ladder, **ceiling first**, paths, costs, factions
- the calendar convention (`world/calendar.md`)
- G1–G3 checklists: core items plus facet items, each with a stable ID
- `scripts/readiness.mjs`, which rolls up checklist coverage
- subagents: readiness auditor and playability reviewer
- playtest and "build your OC" modes
- naming-convention notes

**Addresses:** T2, T3, T5, T6, T12, T13, D3, D4, D9.

**Avoids:** A10 (gates warn rather than refuse, and the checklist defines "done enough"), B1, B2, B4, B5.

### Phase 5: Characters, Snapshot Archive, Queries, and Interviews
**Rationale:** This needs the ladder and calendar from Phase 4 and the facet sheet-fields from Phase 3. The snapshot archive is the main differentiator, and interviews depend on it.

**Delivers:**
- character sheets: `cast/<Name>/<Name>.md`, the current state, with `as_of` showing which snapshot it reflects
- `/snapshot`:
  - snapshots are taken at milestones only
  - baseline and actual snapshots are write-once
  - planned snapshots are revised as `_rN` files
- Templater templates kept in sync with the schemas
- the series `DASHBOARD.md`, with queries per decision 2, including "latest snapshot per character at time T"
- `/interview`, grounded in one named snapshot, with a limit on what the character knows and a way to step out of character
- the G4 checklist

**Addresses:** T4, T8, T11, D1, D7, D15.

**Avoids:** A4, A9, B4, B11.

### Phase 6: Protagonist Derivation and Heroine Workflow
**Rationale:** The MC is derived from gaps in a finished world (principle 3). Bonding arcs are defined relative to the MC. Heroine concepts can be captured at any phase, but finalizing a heroine requires G2 and G4.

**Delivers:**
- `/protagonist`: proposes the MC, conflict and stakes from faction fault lines and exploits in the system
- `/heroine`, in five stages:
  1. capture a concept, at any time
  2. audition and interview
  3. a statted sheet with her own snapshots
  4. intro placement and bond stages
  5. roster and distinctness checks
- the per-series heat setting
- the G5 checklist
- gate warning and override behavior across the planning skills

**Addresses:** D8, D10, G5.

**Avoids:** B2, B6, A10.

### Phase 7: Progression Planning and Outline Workshop
**Rationale:** This is the "through to planning" endpoint. It depends on G5 and on planned snapshots.

**Delivers:**
- a power-curve planner: tier-by-book grid, horizontal axes, threat ladder, a budget of resets
- series arc and book outlines with heroine beats placed in them
- planned snapshots for the MC and heroines at milestones
- a check on the mix of conflict types
- the G6 checklist
- a continuity-auditor subagent
- `pacing.mjs`, which measures how often breakthroughs happen in the planned snapshots

**Addresses:** T7, D5, and the pacing half of D2.

**Avoids:** B1, B5, B9.

### Phase 8: Tooling, Visual Maps, and Portability
**Rationale:** Scripts and generators are most valuable once the data shapes are stable (FEATURES). PROJECT.md still requires them in v1.

**Delivers:**
- the full `validate.mjs`, checking:
  - schemas and types
  - duplicate file names
  - orphans and broken links
  - stale `as_of`
  - that snapshots were never edited after writing (via git)
  - that the harness never names content (a grep)
  - that templates and schemas have the same keys
- `snapshot-diff.mjs`
- `canvas-from-notes.mjs`: realm ladder, faction web and heroine web, written to `maps/_generated/`
- `export-template.mjs`, which copies an allowlist of harness paths
- a README

**Addresses:** D2, D14, D16, and the portability constraint.

**Avoids:** A8; gaps in the A3 safety net; leaking personal or copyrighted excerpts on export.

### Phase Ordering Rationale

- **Schema before content, protocol before dialogue.** Every research file puts schema and conventions first. PITFALLS and ARCHITECTURE both put the promotion and decision protocol before worldbuilding.
- **Knowledge, then world, then characters, then planning.** This follows the canon flow (principle 3) and the hard dependency chain: tiers and calendar, then sheets, then snapshots, then interviews and pacing, then outlines.
- **Tone lands with the facets in Phase 3, before the world in Phase 4,** because tone shapes what gets brainstormed.
- **Heroines sit with the protagonist in Phase 6,** not after it. Concepts can be captured earlier; finalizing a heroine is gated.
- **Full validation and generators come last,** so they aren't built against schemas that are still changing. The minimal lint hook from Phase 1 covers the gap until then.

### Research Flags

Phases likely to need `/gsd:research-phase` during planning:
- **Phase 1:**
  - hands-on tests: Templater behavior with files written from outside Obsidian, `@` imports in a lazily loaded `CLAUDE.md`, SessionStart hook injection on Windows/Git Bash, and whether the Obsidian CLI is available
  - apply decisions 1 and 2
- **Phase 3:** genre content for each facet: realm naming conventions, LitRPG stat and class conventions, and LotM sequence structure if included. The author should check the tone profiles against their own reading.
- **Phase 5:** the query engine's API on the installed version: DataviewJS `groupBy/sort/first`, or Bases formulas for the latest entry per group.
- **Phase 6:** heroine route and bonding beat structure from VN and gacha design. Sources were thin (LOW-MEDIUM).

Phases with standard patterns (skip research-phase):
- **Phase 2:** the promotion pipeline and skill mechanics are well documented, and ARCHITECTURE already specifies the design fully.
- **Phase 4:** the workflow design is specified. Content quality comes from Phase 3.
- **Phase 7:** builds on settled schemas and craft advice the sources agree on.
- **Phase 8:** the JSON Canvas spec is small and stable, and Node scripting is routine.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Claude Code and Obsidian mechanisms checked against official docs on 2026-12-11; versions checked against GitHub and npm. Templater behavior with external writes and Excalidraw internals are MEDIUM. |
| Features | MEDIUM | Competitor features come from vendor docs and reviews. Genre craft is community consensus plus familiarity with the canonical works. Harem structure is LOW-MEDIUM. |
| Architecture | MEDIUM-HIGH | Loading mechanics are verified (HIGH). The domain model (facets, gates, promotion, snapshot axes) is design judgment with no external validation. |
| Pitfalls | MEDIUM | Tooling pitfalls are HIGH (official docs). Obsidian gotchas are MEDIUM (forum consensus). Craft pitfalls are MEDIUM-LOW: opinion sources that agree with each other. AI homogenization has arXiv support. |

**Overall confidence:** MEDIUM-HIGH. How to build it is solid. The quality of the genre content depends on the author checking it.

### Gaps to Address

- **Vault root (decision 1):** STACK found the issue; the other files don't account for it. Resolve it at the start of Phase 1, because it changes every path, the scope of property types, and whether config is versioned.
- **Bases vs Dataview (decision 2):** the research files directly contradict each other. Ask the author. Either way, keep the schema engine-neutral (flat frontmatter).
- **Unified snapshot field names:** there are four different proposals. Settle them in the Phase 1 schemas (recommendation above).
- **Templater firing on files created outside Obsidian:** undocumented. Test it by hand before any skill writes into folders that have templates.
- **`@` import expansion in a lazily loaded series CLAUDE.md:** unverified. Fallback: the series-context step reads `STATE.md` and the facet files explicitly.
- **Chuunibyou sub-setting, heat level and heroine conventions (decisions 3 and 4):** need the author's input. Sources for heroine beat patterns are thin.
- **Skill budget vs the architecture's skill list:** pick the final set of about 8 user-invocable skills in Phase 1.
- **Content policy:** what HaremLit readers expect versus what Claude will produce. Because v1 is planning only, exposure is limited. Document the limits in onboarding.
- **Benefit of the output style:** the mechanism is verified but its value isn't. Check it during the Phase 2 dialogue tests.

## Sources

### Primary (HIGH confidence)
- https://code.claude.com/docs/en/skills: commands merged into skills, SKILL.md fields, `disable-model-invocation`, 500-line and 1,536-character limits, `!` injection
- https://code.claude.com/docs/en/memory: CLAUDE.md load order, lazy loading in subdirectories, size limits, `@import` up to 4 hops, `.claude/rules` with `paths:`, under 200 lines, what survives `/compact`
- https://code.claude.com/docs/en/sub-agents: subagents can't ask the user questions; frontmatter fields
- https://code.claude.com/docs/en/output-styles and /hooks: custom styles, `keep-coding-instructions`, exec-form hooks on Windows
- https://obsidian.md/help/properties, /bases, /cli, /changelog: property types, no UI for nested properties, quoted links, `.base` syntax, `base:query`, version 1.16.1
- https://jsoncanvas.org/spec/1.0/: the Canvas spec
- https://silentvoid13.github.io/Templater/settings.html: how trigger-on-create works
- https://blacksmithgu.github.io/obsidian-dataview/annotation/types-of-metadata/: ISO-only dates, quoted links, dot access
- GitHub releases and the npm registry (2026-12-11): plugin and package versions

### Secondary (MEDIUM confidence)
- Novelcrafter Progressions/Codex, Sudowrite Story Bible, Campfire, World Anvil, Plottr docs and reviews: what competitors offer
- arXiv 2501.19361, 2402.01536, 2604.03529: LLM creative homogenization, and how context reduces it
- Obsidian forum threads: when Templater fires, property and Dataview gotchas, dot-folders being hidden, links in properties on rename
- Craft guides (iwrity, crrowenson, bookishelf, Tony Peak) and discussions on r/ProgressionFantasy, r/litrpg and ScribbleHub: power creep, stat bloat, realm inflation
- Close familiarity with canonical works (Reverend Insanity, Eminence in Shadow, DCC, HWFWM, Primal Hunter, LotM, Cradle): genre elements and tone analysis, for the author to check

### Tertiary (LOW confidence)
- Harem structure: beneaththetangles, J-Novel forum, TV Tropes, Sudowrite blog (thin)
- LegendKeeper features (training data only)
- Windows MAX_PATH and encoding defaults, and the AI-slop name list (training knowledge)

---
*Research completed: 2026-12-11*
*Ready for roadmap: yes (pending author decisions 1-4)*
