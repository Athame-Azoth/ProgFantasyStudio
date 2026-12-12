# Phase 4: World and System Workflows with Readiness Gates - Research

**Researched:** 2026-12-12
**Domain:** Claude Code harness (skills, a subagent, Node ESM helpers) on an Obsidian vault: staged worldbuild dialogue, readiness rollup, calendar sort keys, naming checks
**Confidence:** HIGH for codebase integration (verified by reading the code and running tests); MEDIUM for the subagent mechanics (official docs); LOW-MEDIUM for the seed banned-name list (informal sources)

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### Worldbuild stage flow
- **D-01:** **The stage order is a suggestion, and jumping is allowed.** `/pfs:worldbuild` proposes the next unfinished stage. `/pfs:worldbuild <stage>` (e.g. `factions`) goes straight to that stage. The only warning is when core fantasy has no canon yet, because everything rests on it. The author can override that warning, and the override is recorded.
- **D-02:** **A checkpoint is a summary plus an offer to promote.** At the end of a stage Claude recaps the open proposals and tells the author to type `/pfs:promote` to rule on them. Canon notes are written only through promote, as in Phase 2. Worldbuild itself never writes canon.
- **D-03:** **System stages use the same flow, except the ceiling comes first.** Jumping between system stages is allowed. The exception: ladder and later system work warns when no canon ceiling exists (ceiling first, per WLD-02). The author can override, and the override is recorded.
- **D-04:** **`/pfs:worldbuild system` does not require G1 to be passed.** It warns when core fantasy or factions are thin, records any override, and proceeds. Refusal bites at planning (Phases 6+), not here.
- **D-05:** **Stages pull in the facet items that match them.** Each stage loads the series' facet `prompts.md` and the checklist items relevant to that stage, and steers the dialogue toward the ones not yet covered. Facet items are not a separate stage.
- **D-06:** **Each stage gets its own session note,** e.g. `sessions/2026-12-12-worldbuild-geography.md`. This follows Phase 2 D-02 (new topic, new note).

#### Gate coverage evidence
- **D-07:** **Canon notes declare coverage.** A canon note carries `covers: [CP-03, XR-02]` (a flat list of checklist IDs). `/pfs:promote` adds the IDs when it writes or updates the note. `readiness.mjs` counts only `status: canon` notes. The field is queryable in Bases. Add `covers` to `_studio/schemas/_fields.md` and to the content schemas that need it.
- **D-08:** **Add a core G1 world checklist.** It lives at studio level and mirrors the world stages: core fantasy, geography, history, factions, economy, calendar and naming. It has its own stable ID prefix. A series' G1 is this core list plus the [G1] items of its declared facets. Likewise, G2 and G3 are `_core-progression` plus the facets' [G2] and [G3] items.
- **D-09:** **A gate passes when every item is covered and the author confirms.** When `readiness.mjs` reports 100% (covered plus waived), `/pfs:status` suggests marking the gate passed. Because STATE is canon, the change goes through `/pfs:promote --direct`. Below 100%, the author can override the gate (`gate_gN: overridden`) with a recorded decision, following the existing `## Overrides` pattern.
- **D-10:** **Items can be waived as not applicable.** Waiving an item writes a `D-####` decision and lists the ID in STATE, as a flat list (e.g. `gate_waived: [XR-04]`). Readiness counts a waived item as resolved, and the report shows it separately from covered items.

#### Playtest and playability reviewer
- **D-11:** **Playtest OCs are logged in a session note and never become canon.** The OC lives in `sessions/<date>-playtest-<topic>.md`. Findings about the system become numbered proposals the author can promote. OCs never go into `cast/` and never count toward gates.
- **D-12:** **A playtest is a reader-persona dialogue.** Claude asks the reader who they are, then walks their choices (path, faction, starting resources) using canon only. It flags every point where the system had no answer or where one path dominated.
- **D-13:** **The reviewer runs on demand and is offered at G3.** It runs when asked ("could a reader play this?"). It is offered when G2 reaches 100%, or when the author tries to pass G3. It is a subagent in `.claude/agents/` with read-only tools. It reports on 4-5+ pickable paths, a non-MC apex, and signs of a protagonist-only design (WLD-07, SC3).
- **D-14:** **The reviewer's findings go to chat and become proposals.** The report appears in chat, and main Claude logs the actionable findings as numbered proposals in a review session note, so fixes go through promote. The reviewer itself writes nothing.

#### Naming and banned names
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

### Deferred Ideas (OUT OF SCOPE)
None. The discussion stayed within the phase scope.
(Also out of scope per the phase boundary: G4-G6, characters, protagonist and outline work, Phases 5-7.)
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| WLD-01 | Staged world dialogue with a checkpoint after each stage | Worldbuild skill layout (Pattern 1), stage table, checkpoint procedure (Pattern 2), session-per-stage (D-06), core-fantasy warning via `readiness.mjs --stages` |
| WLD-02 | System stages to design-doc rigor, ceiling first | System stage table mapped onto CP-01..CP-12 (Pattern 1), ceiling check = CP-03 covered by a canon note |
| WLD-03 | In-world calendar converting dates to integer sort keys | Calendar note with a `pfs-calendar` block, `canon-query.mjs date` converter (Pattern 5) |
| WLD-04 | Faction, location, technique/skill, item, glossary note types, linkable | New `location`, `item`, `glossary` schemas (Pattern 6); faction and technique exist |
| WLD-05 | G1/G2/G3 checklists with stable IDs; `/pfs:status` shows covered and missing | `_studio/checklists/core-world.md` (prefix CW), `covers` field, `gate_waived`, readiness rollup (Pattern 3), status gate report (Pattern 4) |
| WLD-06 | Playtest / build-an-OC mode | `worldbuild/playtest.md` procedure, session mode `playtest` (already in the `mode` enum) |
| WLD-07 | Read-only playability reviewer agent | `.claude/agents/pfs-playability-reviewer.md` with `tools: Read, Grep, Glob` (Pattern 7) |
| WLD-08 | Devil's-advocate mode against canon and genre pitfalls | `worldbuild/devils-advocate.md` procedure: canon Grep + facet `tropes.md` `## Avoid` + `conventions.md` `## Pitfalls` (Pattern 8) |
| WLD-09 | Per-culture naming notes; banned-name list that grows | `naming-<culture>.md` world notes, `BANNED-NAMES.md` fixed files, `canon-query.mjs check-names` (Pattern 9) |
| TLS-04 | `readiness.mjs` rolls up checklist coverage per gate | `scripts/readiness.mjs` CLI + `scripts/lib/readiness.mjs` pure lib (Pattern 3) |
</phase_requirements>

## Project Constraints (from CLAUDE.md and rules)

- Plain Markdown + flat YAML frontmatter + quoted wikilinks; the vault is the source of truth. No nested YAML for queried data, no Dataview inline fields (`key:: value`).
- Plugins: core Bases/Canvas, Dataview, Templater only; the vault must read sensibly without them. Claude never relies on Templater and never writes Templater syntax outside `_studio/templates/`.
- Every workflow is dialogic and checkpointed: Claude proposes, the author decides. Canon changes only through `/pfs:promote` (decision first, then canon with the decision in `sources`; STATE excepted: trail is `last_decision` + `## Established`).
- Exactly 8 `/pfs:` commands. Playtest, devil's advocate, naming checks, reviewer runs are procedures/modes, never new commands. `check-foundation.mjs` enforces that `.claude/skills/pfs/skills/` contains only the 8 command folders (sibling files inside a command folder are fine).
- Helpers: Node ESM `.mjs` in `scripts/`, one dependency (`yaml` 2.9.1); no Python, no `gray-matter`, no Obsidian CLI dependency. Join paths with `node:path`; LF line endings.
- Hooks in exec form (`"command": "node", "args": [...]`).
- Vault notes are written only via Write/Edit (lint hook sees only those), never via Bash.
- Keep the harness generic: no series content in `.claude/`, `_studio/`, `scripts/`. `check-foundation.mjs` (canon group, check 14) fails on any `series/<name>/` other than `demo` or `_probe` in those trees. Use `series/<slug>/` and `demo` in docs and examples.
- Test fixtures are inline strings in test files, never `.md` files in the vault.
- `pfs-core.md` must stay under 200 lines (currently 126) and keep its needle strings (checked by `check-foundation.mjs` rules group).
- `power_rating` is author-only meta; never in-world. Never invent numbers the fiction does not show (Phase 1 D-07).
- In-world time and tiers are integers (`t_sort`, `story_sort`, `realm_tier`); `t_sort = t_year*1000 + t_day`, `0 <= t_day <= 999` (lint already enforces both).
- ASCII filenames; basenames unique vault-wide except listed fixed files.
- GSD workflow applies to this harness work.

## Summary

Phase 4 is almost entirely integration work on an existing, well-tested harness: 228 passing `node --test` tests, a 135-check `check-foundation.mjs`, a field registry that drives both the lint hook and `.obsidian/types.json`, and established skill patterns (a SKILL.md dispatcher plus sibling procedure files, as in `promote/`). Nothing here needs a new library. The work divides into five pieces: (1) data model additions (`covers`, `gate_waived`, three new note types, a `checklist` type for the studio G1 list), (2) one pure readiness library plus CLI, (3) two `canon-query.mjs` subcommands (calendar conversion, multi-source name check), (4) skill and procedure prose (worldbuild stages, checkpoint, playtest, devil's advocate, status gate report, promote additions), and (5) one read-only subagent.

The existing code sets several hard constraints the planner must design around. These are not obvious from CONTEXT.md. The schema tests hard-code exactly 17 types in four places. `check-foundation.mjs` pins `.claude/settings.json` permissions to exactly `Bash(node scripts/canon-query.mjs *)`, so a standalone `readiness.mjs` needs that check updated. `FACET_ID_RE` and the facet completeness tests treat every folder under `_studio/facets/` with a `MODULE.md` as a facet that needs all 5 parts, so the core G1 list must NOT be a `_core-world` facet folder. `_studio/STUDIO.md` already reserves `checklists/` for "Readiness gates, Phase 4", which settles where it lives. Basenames must be unique vault-wide, so per-series fixed files (calendar, banned list) need either the slug in the name or a fixed-file exemption.

**Primary recommendation:** Build `scripts/lib/readiness.mjs` (pure: parse checklists, collect `covers` from canon notes, merge waivers, compute per-gate rollup) with a thin `scripts/readiness.mjs` CLI (`--series`, `--gate`, `--json`, `--stages`). Put the core G1 list at `_studio/checklists/core-world.md` with prefix `CW`. Add `location`, `item`, `glossary` as real types. Put conversion and name checks in `canon-query.mjs` (`date`, `check-names`). Write the worldbuild skill as a dispatcher plus `world-stages.md`, `system-stages.md`, `checkpoint.md`, `naming.md`, `playtest.md` and `devils-advocate.md` sibling files, which `pfs-core.md` points to by path.

## Standard Stack

### Core
| Library / tool | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Node.js | 24.6.0 installed (engines `>=22`) | All helpers, `node:test` runner, `node:util parseArgs` | Already the project runtime; verified `node --version` |
| `yaml` | 2.9.1 (pinned) | Frontmatter and fenced-block parsing | Only dependency; used by `lib/canon.mjs`, `lib/schemas.mjs` |
| Claude Code | 2.1.346 installed | Skills (`/pfs:` plugin), project subagents in `.claude/agents/`, hooks | Verified `claude --version`; subagent format per official docs |
| `node:test` + `node:assert/strict` | built-in | Unit tests in `scripts/test/*.test.mjs` | Existing suite (228 tests, 31 suites, ~2.2 s) |

### Supporting (existing internal modules to reuse, do not duplicate)
| Module | Use in Phase 4 |
|---------|---------|
| `scripts/lib/canon.mjs` | `readNote`, `walkMarkdown`, `loadSeries`, `findNameCollisions`, `SLUG_RE`, `readActive`. The readiness lib and name check build on these |
| `scripts/lib/facets.mjs` | `loadFacets`, `parseFacetList`, `CHECKLIST_LINE_RE` (`^- \[ \] ([A-Z]{2,3}-\d{2}) \[(G[1-6])\] (.+)$`), `CORE_FACET` |
| `scripts/lib/schemas.mjs` | `loadRegistry`, `extractBlock(text, tag)`. Reuse `extractBlock` for a `yaml pfs-calendar` block |
| `scripts/lib/frontmatter.mjs` | `EXCLUDED_BASENAMES` (add `BANNED-NAMES.md` if it is a fixed untyped file), `checkSort` already lints t_sort |
| `scripts/sync-types.mjs` | Regenerate `.obsidian/types.json` after registry additions (Obsidian must be closed) |
| `scripts/check-foundation.mjs` | Add a `world` group for Phase 4 structural checks; update the permissions check |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Standalone `scripts/readiness.mjs` | `canon-query.mjs readiness` subcommand only | Subcommand avoids a permissions change, but TLS-04 and SC2 name `readiness.mjs` literally. Recommended: ship the CLI file and update the allow list plus check 3. Optionally also expose it via canon-query. |
| New `location`/`item`/`glossary` types | `world` + `area` | WLD-04 says "each have their own note types". Separate types give clean Bases filters (`type == "item"`) and type-specific required fields (`item_kind`). `world` + `area` stays right for calendar and naming (D-18 locks naming as `world`). |
| `_studio/checklists/core-world.md` | `_studio/facets/_core-world/` | A facet folder breaks `FACET_ID_RE`, the 5-part completeness test and `loadFacets` family logic. STUDIO.md already reserves `checklists/`. |

**Installation:** none. No new packages.

## Architecture Patterns

### Recommended file layout (new and changed)
```
_studio/
├── checklists/core-world.md          # NEW type: checklist, prefix CW, [G1] items grouped by H2 stage headings
├── naming/BANNED-NAMES.md            # NEW studio banned list (seed entries marked)
├── schemas/location.md               # NEW
├── schemas/item.md                   # NEW
├── schemas/glossary.md               # NEW
├── schemas/checklist.md              # NEW (schema for _studio/checklists/*)
├── schemas/_fields.md                # + covers, gate_waived, location_kind, parent_location, item_kind, (term_kind)
├── schemas/{world,faction,system,realm,technique,state}.md  # + covers (content) / gate_waived (state)
├── schemas/filenames.md              # + fixed BANNED-NAMES.md, calendar naming rule
└── STUDIO.md                         # checklists/ row -> available; naming/ row
.claude/
├── agents/pfs-playability-reviewer.md  # NEW read-only subagent
├── rules/pfs-core.md                 # router rows: worldbuild now, playtest, devil's advocate, readiness, naming
├── settings.json                     # + Bash(node scripts/readiness.mjs *)
└── skills/pfs/skills/
    ├── worldbuild/SKILL.md           # dispatcher (replace stub)
    ├── worldbuild/world-stages.md    # core-fantasy, geography, history, factions, economy, calendar, naming
    ├── worldbuild/system-stages.md   # ceiling, ladder, costs, paths, resources, cross-tier
    ├── worldbuild/checkpoint.md      # end-of-stage recap + /pfs:promote pointer
    ├── worldbuild/naming.md          # convention note + check-names procedure + ban proposals
    ├── worldbuild/playtest.md        # build-an-OC reader-persona procedure
    ├── worldbuild/devils-advocate.md # stress-test procedure
    ├── status/SKILL.md               # gate report section
    └── promote/{SKILL,direct}.md (+ gates.md)  # covers IDs, waive, pass gate, override gate
scripts/
├── readiness.mjs                     # NEW CLI
├── lib/readiness.mjs                 # NEW pure lib
├── lib/calendar.mjs                  # NEW pure lib (or inside canon.mjs)
├── lib/names.mjs                     # NEW pure lib (banned-list parse, normalize, check)
├── canon-query.mjs                   # + date, check-names subcommands
└── test/{readiness,calendar,names}.test.mjs  # NEW; schemas.test.mjs updated
```

### Pattern 1: Worldbuild dispatcher plus stage files
**What:** `worldbuild/SKILL.md` parses `$ARGUMENTS`: empty means the next unfinished world stage; `system` means the next unfinished system stage; `<stage>` or `system <stage>` jumps straight there. It runs `node scripts/readiness.mjs --series <slug> --stages`, picks the stage, applies the D-01/D-03/D-04 warnings, then loads that stage's section of `world-stages.md` or `system-stages.md`. Keep SKILL.md under ~100 lines, as promote did (check-foundation caps promote at 150).

**Stage table (recommended):**

| Stage arg | Session topic | Core items | Main note types produced |
|---|---|---|---|
| `core-fantasy` | `worldbuild-core-fantasy` | CW core-fantasy section | `world` (`area: core-fantasy`) |
| `geography` | `worldbuild-geography` | CW geography | `location`, `world` (`area: geography`) |
| `history` | `worldbuild-history` | CW history | `world` (`area: history`, with t_*) |
| `factions` | `worldbuild-factions` | CW factions | `faction` |
| `economy` | `worldbuild-economy` | CW economy | `world` (`area: economy`), `item` (currencies, goods) |
| `calendar` | `worldbuild-calendar` | CW calendar | `world` (`area: calendar`) with `pfs-calendar` block |
| `naming` | `worldbuild-naming-<culture>` | CW naming | `world` (`area: naming`), `glossary` |
| `system ceiling` | `worldbuild-system-ceiling` | CP-03 | `system` (`area: ceiling`) |
| `system ladder` | `worldbuild-system-ladder` | CP-01, CP-02, CP-04, CP-08, CP-09, CP-11 | `system` (`area: ladder`), `realm` per tier |
| `system costs` | `worldbuild-system-costs` | CP-05 | `system` (`area: costs`) |
| `system paths` | `worldbuild-system-paths` | CP-07, CP-13, CP-14 | `system` (`area: paths`), `technique` |
| `system resources` | `worldbuild-system-resources` | CP-06 | `system` (`area: resources`), `item` |
| `system cross-tier` | `worldbuild-system-cross-tier` | CP-10, CP-12 | `system` (`area: cross-tier`) |

Facet items (D-05): Claude does not use a static mapping of the roughly 130 facet items to stages, because that would be brittle. The stage step reads `readiness.mjs --gate G1` (world stages) or `--gate G2` (system) MISSING lines and picks the items that belong to the current stage, plus the facet `prompts.md` for each declared facet. Core CW items carry their stage through H2 headings in `core-world.md`; the readiness parser records the heading as `section`.

**Warnings:**
- World stage other than core-fantasy and no canon note covers any CW core-fantasy item: warn (D-01).
- `system` stage other than ceiling and CP-03 uncovered: warn (D-03).
- Any `system` stage while the CW core-fantasy or factions sections are under some threshold (recommend "no covered item in the section"): warn (D-04).
- Record overrides (see Open Question 1).

### Pattern 2: Checkpoint (D-02)
At the end of a stage, run `node scripts/canon-query.mjs open --series <slug>`, filter to the current session note, recap the open P-numbers in one line each, show which checklist IDs each would cover, and tell the author to type `/pfs:promote`. Never write canon from worldbuild. A worldbuild proposal adds one optional line right after `Ruling:`:

```markdown
### P2: The Sunken Reaches as the drowned southern coast
Ruling: open
Covers: CW-04, SX-03
Two-sentence proposal text...
```

`parseProposals` reads only the first non-empty line after the H3 as the Ruling, so a following `Covers:` line is safe. It uses a single colon, so it is not a Dataview inline field. Promote copies the IDs (union) into the target canon note's `covers` and shows them in the step-6 confirmation line. Update `_studio/schemas/session.md` (proposal grammar) and add a `parseProposals` test that captures `covers`, so the line is machine-readable (optional field `covers: []` in the returned object).

### Pattern 3: Readiness rollup (TLS-04)
Recommended pure functions in `scripts/lib/readiness.mjs`:

```javascript
// parseChecklist(text, source) -> [{ id, gate, text, section, retired, source }]
//   uses CHECKLIST_LINE_RE; section = last '## ' heading; retired = /\(retired\)/i.test(text)
// gateItems(root, facets) -> items from _studio/checklists/*.md + _core-progression + each declared facet
//   (unknown facet IDs -> warnings, not throws)
// collectCoverage(notes) -> Map<id, [rel]>  // only fm.status === 'canon'; skip sessions/, decisions/, parking/, STATE.md
// rollup({ items, coverage, waived, gates }) -> per gate { total, covered[], waived[], missing[], pct, stray[] }
// formatReport(rollup, stateFm) -> lines
```

Rules:
- Count only `status: canon`, excluding `sessions/`, `decisions/`, `parking/` and STATE.md. A playtest OC lives in a session, so it can never count (D-11). Parked ideas never count.
- An item that is both covered and waived counts once, as covered, and is listed with a note.
- Retired items are excluded from totals.
- `covers` IDs not in the applicable set are "stray" (typo, or a facet removed) and are reported, never counted.
- Canon notes with `needs_review: true` still count; mark them `COVERED* (needs review)`.
- `pct = (covered + waived) / total`. Total 0 means "no items" (not 100%).

Suggested text output (one line per item, grep-friendly, same style as `composition`):
```
G1 World: 9/18 resolved (8 covered, 1 waived, 9 missing) | gate_g1=in-progress
COVERED CW-01 [core-fantasy] The core fantasy is stated ... <- series/demo/world/Core Fantasy.md
WAIVED  SX-06 (D-0014)
MISSING CW-04 [geography] ...
STRAY   XR-02 in series/demo/world/Foo.md
READY G2: 100% resolved; suggest /pfs:promote --direct pass gate G2
```
Flags: `--series <slug>` (default active), `--gate G1|G2|G3` (repeatable, or a comma list), `--json`, `--stages` (per CW section and per system stage: covered/total, so worldbuild can choose the next stage), `--root`.
Keep the code generic over G1-G6, so Phases 5-7 only add checklist files (for example `_studio/checklists/core-cast.md` for G4).

### Pattern 4: `/pfs:status` gate report
Replace the placeholder section: run `node scripts/readiness.mjs --series <slug> --gate G1,G2,G3` and render a compact table per gate (state from STATE, resolved/total, then MISSING IDs with text, then WAIVED). Follow with suggestions: a 100% gate not yet passed gets "suggest `/pfs:promote --direct pass gate G<n>`". When G2 is at 100% or G3 is close to passing, offer the playability reviewer (D-13). Keep the command list. `check-foundation` checks that status lists every `/pfs:` command and no retired command.

### Pattern 5: Calendar convention (WLD-03, discretion)
**Recommendation:**
- The calendar is one `world` note per series with `area: calendar`. Name it after its in-world name (for example `series/demo/world/Reckoning of Tides.md`), checked with `check-name`, to avoid a cross-series `calendar.md` basename collision.
- The machine data sits in a fenced `yaml pfs-calendar` block in the body. The block renders as code in Obsidian, frontmatter stays flat, and `extractBlock` already parses fenced tagged blocks:
```yaml pfs-calendar
epoch_label: "After the Drowning"    # what t_year 0 means
year_zero: true                      # astronomical numbering; set false if the calendar skips year 0
months:                              # in order; intercalary days are a 'month' with kind: intercalary
  - { name: "Thaw", days: 30 }
  - { name: "Festival of Lanterns", days: 5, kind: intercalary }
  - { name: "Ember", days: 30 }
label_format: "{day} {month}, Year {year} AD"
```
- Mapping: `t_day = sum(days of months before m) + (day - 1)`, 0-based. Validation: total days per year must be at most 1000. A year with more than 1000 days must use coarser units (Open Question 3). Leap years: v1 has no leap rule. Optionally, for a leap year, give the extra day as an intercalary month that is used only in some years, because t_day only needs to be monotonic within a year.
- Converter: ship `node scripts/canon-query.mjs date --series <slug> --year <Y> --month <name|n> --day <d>`. It prints `t_year=… t_day=… t_sort=… t_label="…"`, plus a reverse `--t-sort <n>`. It goes in canon-query because that is already allow-listed and read-only. Claude must use it whenever it writes t_* fields, so it never computes them by hand.
- `_fields.md` § ordering ("The series calendar (Phase 4) defines how an in-world date maps to `t_day`") gets updated to point to this convention.

### Pattern 6: New note types (WLD-04, discretion)
| Type | Required | Notable optional (all also take display_name, native_name, aliases, tags, cssclasses, sources, affects, covers, needs_review, review_reason) | Body |
|---|---|---|---|
| `location` | type, status, schema_version, series, `location_kind` (region, city, sect seat, secret realm, dungeon, planet...) | `parent_location` (link, NEW), `faction` (controller), `realm_tier` (danger/apex tier present), t_year/t_day/t_sort/t_label | Overview; Who controls it; Dangers and resources; Hooks for readers; Open questions |
| `item` | type, status, schema_version, series, `item_kind` (currency, consumable, treasure, equipment, material, artifact) | `grade`, `grade_tier`, `realm_tier`, `faction`, `path`, `system_version` | Effect; Cost and rarity; Requirements; Who holds it |
| `glossary` | type, status, schema_version, series | `area` (system, culture, geography...), `faction`, `native_name` | Definition; Usage; Related |

- Add `covers` (kind `list`) to world, faction, system, realm, technique, location, item, glossary. Leave character/snapshot to Phase 5 or add it now as optional. Add `gate_waived` (kind `list`) to the state schema as optional, so existing STATE files stay valid with no migration.
- Add `checklist` type for `_studio/checklists/*.md`: required type, status, schema_version, `checklist_prefix`; optional `display_name`; `statuses: [draft, canon]` (matches facet types).
- Every new type needs: a schema doc with exactly one `pfs-example` block and `schema_for` equal to the type; a `type` enum entry in `_fields.md` (both the table and the machine block); `needs_review`/`review_reason` optional for the content types (the test "every content type accepts needs_review" uses a CONTENT list, so extend it); and then `node scripts/sync-types.mjs` with Obsidian closed.

### Pattern 7: Read-only playability reviewer (WLD-07)
Verified format (official sub-agents docs): `.claude/agents/<file>.md`, frontmatter `name` + `description` required, `tools` is an allowlist, and unrecognized fields are silently ignored. Project agents are detected without a restart in most cases. The main agent invokes them through the Agent tool (renamed from Task in 2.1.63).

```markdown
---
name: pfs-playability-reviewer
description: Read-only audit of a ProgFantasyStudio series world and system for reader playability. Use when the author asks "could a reader play this?" or when offered at G3. Never writes files.
tools: Read, Grep, Glob
model: inherit
---
```
- Give it no Bash, Write, Edit or Agent tools. Bash would break the read-only guarantee (`node` could write). Main Claude runs `readiness.mjs` first and passes the output, the slug and the facet list in the delegation message.
- The prompt must say: you are a subagent; skip the status-line greeting from pfs-core; ignore "Frontmatter lint (read)" reports (the Read PostToolUse hook also fires in subagents and asks for fixes); only `status: canon` notes bind; cite paths.
- Output contract, so main Claude can turn it into proposals (D-14):
  1. Paths: count, and a list of each path with entry point, route to the ceiling and evidence notes. Verdict when there are fewer than 4.
  2. Apex: a named figure or faction at or near the ceiling that is not the MC. Before Phase 5 there may be no cast, so the evidence is faction `realm_tier`, system ceiling notes and world notes.
  3. Protagonist-only signals, as a checklist. Examples: the ceiling is reachable only through a unique trait; factions with no joinable path (empty `## Paths a reader could join`); techniques or items with a single possible owner; "chosen one" or "only one who" wording; tiers with no non-MC occupants; paths that dead-end below the ceiling; CP-12 missing (every conflict is solved by power).
  4. Numbered findings F1..Fn, each with severity, the evidence path and 1-2 fixes.
- Main Claude opens `sessions/<date>-review-playability.md` (`mode: review`) and logs F-findings as `### P<n>` proposals.

### Pattern 8: Devil's advocate (WLD-08, discretion)
Recommended depth is an inline procedure with structured canon checks, in `worldbuild/devils-advocate.md`. The router points there.
1. Restate the proposal in one line.
2. Canon check: Grep `series/<slug>/` (canon notes only) for the proposal's names and area. Cite every conflict as `path: line`.
3. Decision check: run the re-proposal check (rejected and parked decisions).
4. Genre check: read `## Avoid` and `## Subvert` in `_studio/facets/_core-progression/tropes.md` and in each declared facet's `tropes.md`, plus `## Pitfalls` in each facet's `conventions.md`. Name the matched pitfall with its file.
5. Playability check (principle 6): does it narrow reader paths, or make the world MC-only?
6. Use the pushback shape: risk, citation, 1-2 fixes, accept the author's call. Log a session note (`mode: devils-advocate`) as soon as it makes the first numbered proposal.

### Pattern 9: Naming conventions and banned names (WLD-09)
- Naming note: `series/<slug>/world/naming-<culture>.md`, `type: world`, `area: naming`, body `## Phonology`, `## Name structure`, `## Romanization`, `## Example names`, `## Avoid`. Note: `naming-<culture>` basenames can collide across series (vault-wide uniqueness). Make `check-name` mandatory before writing, and suggest a series-distinct culture slug.
- Banned lists (recommended form): fixed, untyped index files like `PARKING.md`. They are added to `EXCLUDED_BASENAMES` in `lib/frontmatter.mjs`, to `FIXED_BASENAMES` in `lib/canon.mjs` (so the impact pass skips them), and to filenames.md "Fixed per-series names":
  - studio: `_studio/naming/BANNED-NAMES.md`
  - series: `series/<slug>/BANNED-NAMES.md`
  - These files are not canon story content, so additions need the author's explicit yes in that turn (D-17) but no D-#### decision. If the planner prefers canon discipline, make them typed notes (`status: canon`) and route additions through `/pfs:promote --direct`. See Open Question 2.
- Line grammar (parseable, Obsidian-readable):
```markdown
## Names
- Elara | seed
- Kael | seed
- Voss | seed (surname)
- Lin Mo | seen 2026-12-12 [[2026-12-12-brainstorm-sects]] (author flag)
```
  Parser: `/^- ([^|]+?)\s*\|\s*(seed|seen)\b\s*(.*)$/`. `seed` means a seed entry (D-16); `seen` means a real occurrence with date and where (D-17).
- Helper: `node scripts/canon-query.mjs check-names --series <slug> --names "A,B,C"` prints, per candidate, `free:` / `banned: <name> (studio seed|series seen ...)` / `taken: <name> -> <paths>` (basenames plus `display_name`/`aliases` of notes under `series/<slug>/`). Normalize to NFD, strip diacritics, then lowercase; match whole tokens, so banned "Kael" catches "Kael Voss" but not "Kaelith" (Open Question 4). Keep `check-name` unchanged, because existing skills depend on its output.
- Proposing bans (D-17): the naming procedure tells Claude, when it notices a name that recurs across sessions (Grep `series/<slug>/sessions/`), to propose a ban with the evidence, and to append only on the author's yes.

### Anti-Patterns to Avoid
- **Worldbuild writing canon notes directly:** violates D-02 and canon discipline. All canon goes through promote.
- **A `_core-world` facet folder:** breaks the facet tests and loaders (see Summary).
- **Nested YAML for calendar months or checklist state in frontmatter:** use the fenced `pfs-calendar` block, and flat `covers`/`gate_waived` lists.
- **Claude judging coverage at report time:** D-07 locks evidence to `covers` on canon notes. The report must be reproducible by script.
- **Giving the reviewer Bash "just to run readiness":** breaks read-only.
- **A static 130-item facet-to-stage map:** brittle when facets are added (Phase 3 D-11: presence, not set equality).
- **Hard-coding type counts in new tests:** follow D-11 (check presence, not set equality).

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Frontmatter parsing | regex YAML | `readNote` (`lib/canon.mjs`) | Handles BOM, CRLF and bad YAML without throwing |
| Walking series notes | custom fs walk | `walkMarkdown(root, rel)` | Skips dot folders, sorted POSIX paths |
| Checklist line parsing | new regex | `CHECKLIST_LINE_RE` from `lib/facets.mjs` | Already the contract facet tests enforce |
| Facet catalog / declared facets | re-read MODULE files | `loadFacets`, `parseFacetList` | Handles `unset`, comma strings, unknown IDs |
| Fenced machine blocks | ad-hoc parse | `extractBlock(text, 'pfs-calendar')` | Same convention as `pfs-schema`/`pfs-fields` |
| Arg parsing | manual argv | `node:util parseArgs` | Existing CLIs use it; exit 2 on usage errors |
| t_sort arithmetic in prose | Claude mental math | `canon-query.mjs date` | Lint already flags mismatches; the converter prevents them |
| Obsidian property types | hand-edit types.json | `node scripts/sync-types.mjs` | Merges with author properties; `--check` in CI |
| Temp vaults in tests | fixture `.md` files | `tmpVault({...})` inline pattern (canon.test.mjs) | Project rule: no fixture `.md` in the vault |

**Key insight:** Every primitive Phase 4 needs already exists in `scripts/lib/`. New code should be small pure functions composed from them, with CLI wrappers that only format output.

## Common Pitfalls

### Pitfall 1: Hard-coded type counts in schemas.test.mjs
**What goes wrong:** Adding `location`, `item`, `glossary` and `checklist` breaks four assertions (`loads all 17 types`, two `docs.length === 17` checks, `phase 2 registry` 17-type check) and the ALL list deepEqual.
**How to avoid:** In the same plan that adds the schemas, update ALL to the new set, or convert to presence checks (Phase 3 D-11). Keep `type enum equals the loaded type set`. It is the real invariant.
**Warning signs:** `npm test` fails right after the schema docs are added.

### Pitfall 2: Permissions check pinned to one entry
**What goes wrong:** Adding `Bash(node scripts/readiness.mjs *)` to `.claude/settings.json` makes `check-foundation.mjs` canon check 3 fail (it compares JSON exactly). Not adding it means `/pfs:status` prompts for permission on each run.
**How to avoid:** Update both together, and extend the check to the exact two-entry list.

### Pitfall 3: Facet-folder side effects
**What goes wrong:** Anything with `MODULE.md` under `_studio/facets/` becomes a facet in `loadFacets`, the composition menu and the 5-part completeness tests.
**How to avoid:** Use `_studio/checklists/core-world.md`. Extend the cross-checklist uniqueness test to include `_studio/checklists/*.md` (CW must not collide with the 17 facet prefixes: CP IN SU CF CR CC DC LC TC GR HM RN SE SM SS SW SX).

### Pitfall 4: Vault-wide basename collisions
**What goes wrong:** `calendar.md`, `naming-common.md` or `banned-names.md` in two series (or in the studio and a series) collide. Obsidian link resolution becomes ambiguous, and Phase 8 validation will fail. `findNameCollisions` is case-insensitive, so `banned-names.md` and `BANNED-NAMES.md` also collide.
**How to avoid:** Name calendars by their in-world name, check every new basename with `check-name`, and register any fixed file in filenames.md and both exclusion sets.

### Pitfall 5: Covers on non-canon notes, or IDs that drift
**What goes wrong:** A draft note with `covers` inflates readiness. A typo `CP-3` silently never counts. A facet removed from composition leaves orphan IDs.
**How to avoid:** Count only canon notes. Report STRAY IDs and malformed IDs (`^[A-Z]{2,3}-\d{2}$`). Have promote validate IDs against `readiness.mjs --json` before writing them.

### Pitfall 6: Reviewer context pollution
**What goes wrong:** The subagent inherits CLAUDE.md and the rules (per docs, non-fork subagents load the CLAUDE.md hierarchy). It may greet with the status line, or try to "fix" lint findings from the Read hook.
**How to avoid:** Put explicit overrides in the agent prompt. Allow only Read, Grep and Glob, so it cannot act on them.

### Pitfall 7: pfs-core.md budget and needles
**What goes wrong:** Writing the playtest and devil's-advocate procedures inline pushes past 200 lines. Rewording rows drops a needle string that `check-foundation` requires (for example `design the power system`, `refuses or warns before proceeding`, `/pfs:worldbuild system`).
**How to avoid:** Router rows only change the "Available" column and point to procedure files. Run `node scripts/check-foundation.mjs --only rules` after each edit.

### Pitfall 8: sync-types while Obsidian is running
**What goes wrong:** `sync-types.mjs` refuses to run (by design) if Obsidian.exe is running. If forced, Obsidian overwrites types.json from memory.
**How to avoid:** Make this a human-checkpoint step in the plan: close Obsidian, run sync, then `--check`. The `--check` mode works with Obsidian open.

### Pitfall 9: The real series already exists
**What goes wrong:** The vault has one active real series. New required fields on existing types would make its notes lint-dirty.
**How to avoid:** Add all new fields as optional, and keep `schema_version: 1` (the test "edited types keep version 1"). Run `readiness.mjs` against the active series only in verification, never in tests, and never write its name into harness files (purity check 14).

### Pitfall 10: Override recording ambiguity
**What goes wrong:** D-01/D-03/D-04 say "the override is recorded" but STATE changes only through promote. Writing STATE `## Overrides` from worldbuild would break canon discipline.
**How to avoid:** See Open Question 1. Recommended: record ordering overrides in the stage session note's `## Log` (quoting the author). Gate overrides (D-09) are a promote decision plus a STATE `## Overrides` line.

## Code Examples

### Rollup core (sketch, built on existing helpers)
```javascript
// scripts/lib/readiness.mjs (sketch)
import fs from 'node:fs';
import path from 'node:path';
import { readNote, walkMarkdown } from './canon.mjs';
import { CHECKLIST_LINE_RE, CORE_FACET, parseFacetList } from './facets.mjs';

export const ID_RE = /^[A-Z]{2,3}-\d{2}$/;
const SKIP = /\/(sessions|decisions|parking)\//;

export function parseChecklist(text, source) {
  const out = []; let section = null;
  for (const line of String(text).replace(/\r\n/g, '\n').split('\n')) {
    const h = /^## (.+)$/.exec(line); if (h) { section = h[1].trim(); continue; }
    const m = CHECKLIST_LINE_RE.exec(line); if (!m) continue;
    out.push({ id: m[1], gate: m[2], text: m[3], section, retired: /\(retired\)/i.test(m[3]), source });
  }
  return out;
}

export function collectCoverage(root, slug) {
  const cov = new Map(); const stray = [];
  for (const rel of walkMarkdown(root, `series/${slug}`)) {
    if (SKIP.test('/' + rel) || rel.endsWith('/STATE.md')) continue;
    const { fm } = readNote(fs.readFileSync(path.join(root, ...rel.split('/')), 'utf8'));
    if (fm.status !== 'canon') continue;
    for (const id of Array.isArray(fm.covers) ? fm.covers.map(String) : []) {
      if (!ID_RE.test(id)) { stray.push({ id, rel, why: 'malformed' }); continue; }
      if (!cov.has(id)) cov.set(id, []);
      cov.get(id).push({ rel, needsReview: fm.needs_review === true });
    }
  }
  return { cov, stray };
}
```

### Calendar conversion (sketch)
```javascript
// scripts/lib/calendar.mjs (sketch)
export function toSort(cal, { year, month, day }) {
  const idx = typeof month === 'number' ? month - 1 : cal.months.findIndex((m) => m.name.toLowerCase() === String(month).toLowerCase());
  if (idx < 0 || idx >= cal.months.length) throw new Error(`unknown month: ${month}`);
  if (!Number.isInteger(day) || day < 1 || day > cal.months[idx].days) throw new Error(`day out of range: ${day}`);
  const t_day = cal.months.slice(0, idx).reduce((s, m) => s + m.days, 0) + (day - 1);
  if (t_day > 999) throw new Error('calendar year exceeds 1000 days');
  return { t_year: year, t_day, t_sort: year * 1000 + t_day };
}
```

### Subagent file
See Pattern 7 (frontmatter verified against code.claude.com/docs/en/sub-agents).

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `Task` tool for subagents | `Agent` tool (`Task(...)` still an alias) | Claude Code 2.1.63 | Skill prose should say "delegate to the pfs-playability-reviewer subagent", not name the tool |
| Subagent changes need a restart | `.claude/agents/` is watched; edits are picked up within seconds | current docs | UAT can create and edit the agent mid-session; restart if it is not found |
| `.claude/commands/` | Skills in the repo-local plugin | Phase 1 decision | No new command files; procedures are sibling `.md` files |

## Open Questions

1. **Where do worldbuild ordering overrides get recorded (D-01/D-03/D-04)?**
   - What we know: STATE is canon and changes only through promote. Gate overrides use a decision plus `## Overrides`.
   - What's unclear: whether a "proceed without canon core fantasy" override deserves a D-#### decision.
   - Recommendation: log it in the stage session note `## Log` as `Override (D-01): <author's words>`. That is a non-canon record with no promote churn. Reserve decisions for gate overrides. Planner: state this explicitly in `worldbuild/SKILL.md`.
2. **Are banned-name lists canon?**
   - Recommendation: fixed, untyped harness/config files (like PARKING.md), with the author's per-entry yes (D-17) and no decision. Alternative: typed and canon via `--direct`. Pick one and document it in filenames.md and the naming procedure.
3. **Calendars with years longer than 1000 days, or with no year structure (eternal realms)?**
   - Recommendation: the converter errors. The calendar stage then proposes coarser t_day units (for example weeks) and documents the unit in the `pfs-calendar` block (`day_unit: week`). Rare; do not build for it beyond the error message.
4. **Banned-name matching strictness?**
   - Recommendation: whole-token, diacritic-insensitive matching, with substring hits reported as `near:` warnings rather than bans. The author can tune this later from real occurrences (principle 8).
5. **Seed list content (D-16):**
   - What we know: informal sources agree on Elara as the top AI default, and also report Lyra, Aria, Nova, Kael, Kira, Zara, and the surnames Voss, Vance and Vex.
   - Recommendation: seed about 12-20 entries from these (LOW-MEDIUM confidence), all tagged `seed`. Include no xianxia names unless they are verified as AI defaults rather than genre staples. The author prunes.
6. **Should SessionStart show readiness percentages?**
   - Optional. If added, use a separate `Readiness:` line (do not change the tested `Status line:` format) and catch errors so the hook never fails.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | all helpers/tests | yes | 24.6.0 | - |
| `yaml` npm package | parsing | yes | 2.9.1 | - |
| Claude Code | skills, subagent | yes | 2.1.346 | - |
| Obsidian (closed) | `sync-types.mjs` write | must be closed by the author | 1.15+ | `--check` only; human checkpoint |
| git | commits | yes | - | - |

Baseline verified 2026-12-12: `npm test` 228/228 pass; `check-foundation.mjs` 135 PASS, 0 FAIL; `sync-types --check` in sync.

**Missing dependencies with no fallback:** none.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | `node:test` (built-in, Node 24.6.0) + `node:assert/strict` |
| Config file | none; `package.json` script `"test": "node --test \"scripts/test/*.test.mjs\""` |
| Quick run command | `node --test scripts/test/readiness.test.mjs` (per file) |
| Full suite command | `npm test && node scripts/check-foundation.mjs && node scripts/sync-types.mjs --check` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| TLS-04 | parseChecklist: sections, retired excluded, gate tag | unit | `node --test scripts/test/readiness.test.mjs` | no (Wave 0) |
| TLS-04 | rollup counts only canon; skips sessions/decisions/parking/STATE; waived from STATE `gate_waived`; covered+waived counted once; stray and malformed IDs reported; unknown facet warns | unit (tmpVault inline) | same | no (Wave 0) |
| TLS-04 / WLD-05 | CLI `readiness.mjs --root <tmp> --series demo --gate G1 [--json]` output lines (COVERED/WAIVED/MISSING/STRAY/READY) and exit codes (2 on usage) | integration (child_process) | same | no (Wave 0) |
| WLD-05 | `_studio/checklists/core-world.md` lines match CHECKLIST_LINE_RE, prefix CW, sequential, all [G1], has the 7 stage H2 sections; CW unique across all checklists | unit (real files, presence checks) | same | no (Wave 0) |
| WLD-05 | `covers`, `gate_waived` registered as `list`; content types accept `covers`; state accepts `gate_waived` | unit | `node --test scripts/test/schemas.test.mjs` | yes (needs update) |
| WLD-04 | `location`, `item`, `glossary`, `checklist` types load with no registry errors, one valid example each, in the type enum; content types accept needs_review | unit | same | yes (needs update: 17 -> 21) |
| WLD-04 | lint accepts the example notes and flags a missing `item_kind` | unit | `node --test scripts/test/frontmatter.test.mjs` | yes (add cases) |
| WLD-03 | toSort/fromSort: month offsets, intercalary, negative years, day out of range, year >1000 days error, round-trip; `canon-query date` CLI | unit + CLI | `node --test scripts/test/calendar.test.mjs` | no (Wave 0) |
| WLD-09 | banned-list parse (seed vs seen), normalization (diacritics, case), whole-token match, series+studio merge, taken via basename/display_name/aliases; `check-names` CLI output | unit + CLI | `node --test scripts/test/names.test.mjs` | no (Wave 0) |
| WLD-09 | studio BANNED-NAMES.md exists, every entry parses, every seed entry tagged `seed` | unit (real file) | same | no (Wave 0) |
| WLD-01/02 | session proposal `Covers:` line parsed by parseProposals without breaking Ruling | unit | `node --test scripts/test/canon.test.mjs` | yes (add case) |
| WLD-01/02 | worldbuild SKILL no longer "Not built yet"; references `readiness.mjs`, `world-stages.md`, `system-stages.md`, `checkpoint.md`, `/pfs:promote`; all 13 stage names present; promote under 150 lines | structural | `node scripts/check-foundation.mjs --only world` | no (new group) |
| WLD-05 | status SKILL gate report references `readiness.mjs`, still lists 8 commands | structural | same | no (new group) |
| WLD-07 | `.claude/agents/pfs-playability-reviewer.md` exists; `tools` parsed set is a subset of {Read, Grep, Glob}; no Write/Edit/Bash/Agent | structural | same | no (new group) |
| WLD-06/08 | `playtest.md`, `devils-advocate.md` exist and are referenced from pfs-core; pfs-core < 200 lines with needles | structural | `node scripts/check-foundation.mjs --only rules,world` | partial |
| all | harness purity (no real series slug) still passes | structural | `node scripts/check-foundation.mjs --only canon` | yes |
| WLD-01/02/06/07/08 | dialogue behavior: stage jump + core-fantasy warning, checkpoint recap, playtest OC in a session only, reviewer report to proposals, devil's advocate cites canon + tropes | manual UAT (throwaway `uat-*` series, deleted after, as in Phase 3) | - | manual-only: LLM dialogue behavior is not unit-testable |

### Sampling Rate
- **Per task commit:** `node --test scripts/test/<touched>.test.mjs` plus `node scripts/check-foundation.mjs --only <group>`
- **Per wave merge:** `npm test && node scripts/check-foundation.mjs`
- **Phase gate:** full suite green plus `sync-types --check` plus manual UAT on a throwaway series before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `scripts/test/readiness.test.mjs`: TLS-04, WLD-05
- [ ] `scripts/test/calendar.test.mjs`: WLD-03
- [ ] `scripts/test/names.test.mjs`: WLD-09
- [ ] `scripts/test/schemas.test.mjs`: update the 17-type assertions; add covers/gate_waived/new-type checks
- [ ] `scripts/check-foundation.mjs`: new `world` group; permissions check updated for readiness.mjs
- No framework install is needed.

## Sources

### Primary (HIGH confidence)
- Codebase, read directly: `scripts/canon-query.mjs`, `scripts/lib/{canon,facets,schemas,frontmatter,session-context}.mjs`, `scripts/{lint-frontmatter,sync-types,check-foundation}.mjs`, `scripts/test/{schemas,facets,canon}.test.mjs`, `_studio/schemas/*`, `_studio/facets/_core-progression/*`, `_studio/STUDIO.md`, `_studio/skeleton/SKELETON.md`, `.claude/settings.json`, `.claude/rules/*`, `.claude/skills/pfs/**`
- Commands run: `npm test` (228 pass), `node scripts/check-foundation.mjs` (135 PASS), `node scripts/sync-types.mjs --check`, version probes
- https://code.claude.com/docs/en/sub-agents: subagent location, frontmatter fields, tools allowlist, CLAUDE.md inheritance, Agent tool rename, hot reload

### Secondary (MEDIUM confidence)
- Checklist item counts per gate (40 G1 / 79 G2 / 10 G3 / 15 G4), computed by grep over `_studio/facets/*/checklist.md`

### Tertiary (LOW confidence; seed banned names only)
- [AOL: AI-generated baby name](https://www.aol.com/articles/ai-generated-baby-name-rolls-195619325.html), [Harvard tagteam: Dr. Elara Voss](https://tagteam.harvard.edu/hub_feeds/2029/feed_items/15265164/content), [seehuhn.de: ai names](https://www.seehuhn.de/blog/ai-names/), [Vice: perfect baby name according to AI](https://www.vice.com/en/article/this-is-the-perfect-baby-name-according-to-ai/): informal reports of Elara, Lyra, Aria, Nova, Kael, Kira, Zara, Voss, Vance and Vex as recurring LLM defaults

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH. No new dependencies; versions verified locally.
- Architecture: HIGH for integration points (verified against code and tests); MEDIUM for the subagent (official docs, not yet exercised in this repo).
- Pitfalls: HIGH. Each comes from a concrete assertion or check in the current code.
- Seed names: LOW-MEDIUM. Informal sources; the author curates.

**Research date:** 2026-12-12
**Valid until:** 2027-01-11 (stable codebase; re-check the subagent docs if Claude Code updates past 2.1.x)
