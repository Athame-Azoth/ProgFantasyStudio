# Architecture Research

**Domain:** Obsidian vault + Claude Code harness for dialog-driven worldbuilding and planning of progression fantasy / LitRPG / cultivation / HaremLit series
**Researched:** 2026-12-11
**Confidence:** MEDIUM-HIGH. The Claude Code loading mechanics (CLAUDE.md, rules, skills, subagents) were checked against current official docs and are HIGH. Obsidian and Dataview behavior is MEDIUM: checked against official Dataview docs and the Obsidian forum. The domain-model recommendations (snapshots, gates, promotion pipeline) are design judgment built on those mechanics. They are opinionated, and no external source validates them.

---

## Standard Architecture

No off-the-shelf "fiction studio harness" exists to copy. The structure below combines three proven patterns:

1. **Harness/content split.** This is the template-repo pattern: generic machinery sits at the root and the user's data sits in one subtree.
2. **Ledger-and-promotion.** This is an event-sourced canon model: raw dialogue goes to decisions, and decisions go to canon notes.
3. **Head-plus-immutable-history.** This is how git and database snapshots work: one mutable current sheet per character, plus append-only snapshots.

### System Overview

```
┌──────────────────────────────────────────────────────────────────────────┐
│ LAYER 1: HARNESS (generic, portable, exported as template)               │
├──────────────────────────────────────────────────────────────────────────┤
│  CLAUDE.md (router + principles, <200 lines)                             │
│  .claude/                                                                │
│   ├─ skills/   VERBS: /new-series /worldbuild /system-pass /interview    │
│   │            /snapshot /promote /readiness /heroine /outline ...       │
│   ├─ agents/   READ-ONLY REVIEWERS: continuity, readiness, playability   │
│   ├─ rules/    path-scoped conventions (load when touching series/**)    │
│   └─ settings.json (permissions, optional SessionStart hook)             │
│  _studio/      NOUNS (visible in Obsidian):                              │
│   ├─ facets/   genre knowledge as composable facet modules               │
│   ├─ tones/    tone profiles                                             │
│   ├─ checklists/ readiness gate definitions                              │
│   ├─ schemas/  frontmatter contracts (plain md, Claude-readable)         │
│   └─ templates/ Templater templates (author-facing)                      │
│  scripts/      Node .mjs: validate, readiness, snapshot-diff, export     │
├──────────────────────────────────────────────────────────────────────────┤
│ LAYER 2: AUTHOR (author-specific, never exported)                        │
│  _author/      preferences, reference excerpts, own prose (voice later)  │
├──────────────────────────────────────────────────────────────────────────┤
│ LAYER 3: CONTENT (one folder per series, source of truth)                │
│  series/<slug>/                                                          │
│   ├─ CLAUDE.md   series-scoped instructions (lazy-loaded)                │
│   ├─ STATE.md    gates, composition, open questions, phase               │
│   ├─ sessions/   raw dialogue logs (append-only, non-canon)              │
│   ├─ decisions/  D-#### accepted/rejected/parked rulings                 │
│   ├─ world/  system/  cast/  heroines/  story/  plans/                   │
│   └─ maps/     Canvas / Excalidraw                                       │
└──────────────────────────────────────────────────────────────────────────┘
          ▲ reads harness                         │ writes content only
          └──────────── Claude Code session ──────┘
```

**Dependency rule (enforced by convention and the validator):** content may reference harness files, for example a series declaring `facets: [cultivation-realms]`. Harness files must never reference content. Nothing in `_studio/`, `.claude/`, `scripts/`, or root `CLAUDE.md` may name a specific series, character, or author preference. Keeping that one rule makes the template export trivial.

### Component Responsibilities

| Component | Responsibility | Implementation | Talks to |
|-----------|----------------|----------------|----------|
| Root `CLAUDE.md` | Design principles (compressed), intent router ("brainstorm" → which skill/procedure), global invariants (Claude proposes, the author decides; nothing becomes canon without promotion), pointer to active series | Plain md, under 200 lines (official guidance). Use `@` imports sparingly, because imports don't reduce context cost | Loaded at launch. Points to skills and `series/*/STATE.md` |
| `.claude/skills/*` | Structured, checkpointed workflows (the "verbs") | `SKILL.md` + supporting files. Only `description` sits in context until invoked (progressive disclosure, verified) | Read `_studio/*` and series files. Write series files |
| `.claude/agents/*` | Non-interactive analysis: continuity audit, readiness audit, playability review, snapshot diff summary | Subagent md with `tools: Read, Glob, Grep` (read-only). Subagents **cannot ask the user questions** (AskUserQuestion is removed, verified) | Return reports to the main session. Never write canon |
| `.claude/rules/*` | Conventions that apply only when touching content, e.g. frontmatter schema and the canon-status rules | `paths: ["series/**"]` frontmatter. Loads when Claude reads/edits a matching file (verified) | Auto-loaded |
| `_studio/facets/` | Genre knowledge as composable modules (see Pattern 4) | Folder per facet: `MODULE.md` + reference files | Read by skills according to the series `STATE.md` composition |
| `_studio/tones/` | Tone profiles that shape planning and brainstorm choices | One md per tone, standard sections | Read by skills according to `STATE.md` |
| `_studio/checklists/` | Gate definitions: item IDs, criteria, which facet adds which items | md with a stable ID per item (`W-01`, `S-04`...) | Read by `/readiness` and the readiness agent |
| `_studio/schemas/` | Canonical frontmatter contract per note `type` | Plain md/YAML examples, **no Templater syntax** | Read by Claude when creating notes. Read by the validator |
| `_studio/templates/` | Author-facing note creation inside Obsidian | Templater `.md` | Used by Obsidian only |
| `scripts/` | Deterministic checks Claude shouldn't eyeball: schema validation, duplicate basenames, gate rollup, snapshot diff, pacing report, template export | Node `.mjs` (Node is already present for Claude Code; no Python dependency on Windows) | Invoked by skills via Bash. Read-only except `export` |
| `_author/` | Author-specific inputs | Plain md | Read by skills when relevant. Excluded from export |
| `series/<slug>/` | All canon and working material for one series | See the structure below | Never read by the harness core except through skills |

---

## Recommended Project Structure

```
ProgFantasyStudio/                      # vault root = git root = Claude launch dir
├── CLAUDE.md                           # router + principles (harness)
├── README.md                           # human-facing; how to use / export
├── .claude/
│   ├── settings.json                   # shared permissions, optional hooks
│   ├── settings.local.json             # gitignored
│   ├── skills/
│   │   ├── new-series/SKILL.md         # scaffold series/<slug>/ from _studio/skeleton
│   │   ├── series-context/SKILL.md     # "load the series": STATE → facets → tone
│   │   ├── worldbuild/SKILL.md         # world pass, area by area, checkpointed
│   │   ├── system-pass/SKILL.md        # progression system pass
│   │   ├── playability/SKILL.md        # reader-playability review (dialog wrapper)
│   │   ├── readiness/SKILL.md          # run gates, print report, record overrides
│   │   ├── promote/SKILL.md            # session → decisions → canon
│   │   ├── character/SKILL.md          # create/update current sheet
│   │   ├── snapshot/SKILL.md           # freeze a snapshot on 3 axes
│   │   ├── interview/SKILL.md          # interview/roleplay grounded in a snapshot
│   │   ├── heroine/SKILL.md            # heroine concept → bond arc
│   │   ├── protagonist/SKILL.md        # derive MC + conflict + stakes from world
│   │   └── outline/SKILL.md            # book/arc outline + planned snapshots
│   ├── agents/
│   │   ├── continuity-auditor.md       # read-only: contradictions vs canon
│   │   ├── readiness-auditor.md        # read-only: evaluate checklist items
│   │   └── playability-reviewer.md     # read-only: "could a reader play this?"
│   └── rules/
│       ├── content-conventions.md      # paths: series/** (frontmatter, naming)
│       ├── canon-discipline.md         # paths: series/** (status ladder, promotion)
│       └── harness-purity.md           # paths: _studio/**, .claude/** (no content refs)
├── _studio/
│   ├── STUDIO.md                       # index of facets/tones/checklists (dashboard)
│   ├── facets/
│   │   ├── _core-progression/          # always loaded: universal progression rules
│   │   ├── progression.levels-classes/ # LitRPG: levels, classes, stats, skills
│   │   ├── progression.cultivation-realms/
│   │   ├── progression.sequences/      # LotM-style pathways/potions/sequences
│   │   ├── interface.system-ui/        # blue boxes, notifications, status screens
│   │   ├── interface.none/
│   │   ├── relationship.harem/         # heroine arcs, bonding beats
│   │   ├── relationship.gacha-roster/  # LN/VN/JRPG/gacha collection structure
│   │   ├── skin.xianxia/  skin.western-fantasy/  skin.sci-fi/  skin.modern/
│   │   └── <each>/MODULE.md + conventions.md + checklist.md + sheet-fields.md + tropes.md
│   ├── tones/
│   │   ├── chuunibyou.md
│   │   └── cinematic.md
│   ├── checklists/
│   │   ├── G1-world.md  G2-system.md  G3-playability.md
│   │   ├── G4-cast.md   G5-protagonist.md  G6-outline.md
│   ├── schemas/
│   │   ├── series-state.md  session.md  decision.md
│   │   ├── world-note.md  system-note.md  realm.md  faction.md
│   │   ├── character.md  snapshot.md  heroine.md  arc.md  book.md
│   ├── skeleton/                       # copied by /new-series (plain md, no Templater)
│   └── templates/                      # Templater versions for manual use in Obsidian
├── scripts/
│   ├── validate.mjs                    # schema + duplicate-basename + harness-purity
│   ├── readiness.mjs                   # rollup of gate item status → STATE.md report
│   ├── snapshot-diff.mjs               # diff two snapshots' frontmatter + stat tables
│   ├── pacing.mjs                      # realm/level vs book/chapter/time report
│   └── export-template.mjs             # allowlist copy of harness to a new folder
├── _author/                            # NOT exported
│   ├── preferences.md
│   ├── reference-excerpts/
│   └── own-prose/
├── series/
│   └── <slug>/                         # e.g. series/ashfall/
│       ├── CLAUDE.md                   # short: identity, composition, local rules
│       ├── STATE.md                    # gates, phase, open questions, composition
│       ├── DASHBOARD.md                # Dataview views for this series
│       ├── sessions/2026-12-11-brainstorm-mana-economy.md
│       ├── decisions/D-0007-mana-is-finite.md
│       ├── world/                      # cosmology, geography, history, factions/, economy, calendar.md
│       ├── system/                     # power-source, ladder (realms/), abilities/, paths/, interface
│       ├── cast/
│       │   └── Elder Mo/
│       │       ├── Elder Mo.md         # canonical CURRENT sheet (head)
│       │       └── snapshots/
│       │           ├── elder-mo_y0001d000_b00c000_baseline.md
│       │           ├── elder-mo_y0003d120_b02c014_planned.md
│       │           └── elder-mo_y0003d120_b02c014_actual.md   # drafting milestone
│       ├── heroines/                   # heroine concept + bond arc notes (link to cast/)
│       ├── story/                      # protagonist.md, conflict.md, stakes.md, themes
│       ├── plans/                      # series-arc.md, book-01/ (outline, beats, milestones)
│       └── maps/                       # .canvas, .excalidraw.md
└── .obsidian/                          # app config: commit plugin configs, gitignore workspace*.json
```

### Structure Rationale

- **Verbs in `.claude/`, nouns in `_studio/`.** Obsidian ignores any file or folder whose name starts with a dot, so `.claude/` is invisible in the file tree, search, and metadata cache (MEDIUM: forum and plugin pages; there is a long-standing feature request for native support). Genre knowledge, tone profiles, checklists, and schemas are things the author will want to browse and edit in Obsidian, so they go in `_studio/`, which is visible. Skills hold procedures and point at `_studio/` paths. This also keeps the skills small, which matters because an invoked SKILL.md stays in context for the rest of the session.
- **Underscore prefixes** (`_studio`, `_author`) sort the harness above `series/` and make harness folders easy to exclude in Dataview `FROM` clauses.
- **`_author/` is a separate layer.** Principle 8 and the portability constraint conflict unless author-specific material is physically separated. Export becomes an allowlist: `CLAUDE.md`, `README.md`, `.claude/` (minus `settings.local.json`), `_studio/`, `scripts/`, and selected `.obsidian/` plugin configs, plus an empty `series/` and `_author/`.
- **Series as the only content root.** One studio, many series. Every Dataview query, rule `paths:` glob, and script operates on `series/<slug>/**`.
- **Folder-per-character** keeps the current sheet and its snapshots together, so backlinks and file-tree browsing stay sane. A flat `cast/` gets unreadable after about 30 characters with about 10 snapshots each.
- **`decisions/` separate from `sessions/`.** This is what makes "established vs open" computable (Pattern 2).

---

## Architectural Patterns

### Pattern 1: Layered instruction loading (root router, series context, skill procedure)

**What:** Three layers of instructions, each loaded only when needed:
1. Root `CLAUDE.md`, always loaded. Holds principles, the router table, and invariants.
2. `series/<slug>/CLAUDE.md` + `STATE.md`. The series CLAUDE.md **lazy-loads** when Claude reads, writes, or edits any file in that subdirectory. This is verified: subdirectory CLAUDE.md files load on demand, not at launch. On-demand files also have a per-file size limit beyond which only the start loads.
3. Skill body, loaded on invocation. Facet/tone files are loaded by the skill's "load context" step.

**When:** Always. This is the backbone.

**Trade-offs:** Lazy loading is implicit. If Claude answers a series question without first touching a series file, it lacks the series context. **Mitigation:** the root CLAUDE.md router says "Before any series work, run the series-context procedure: read `series/<active>/STATE.md` first." That read triggers the series CLAUDE.md load. The active series is recorded in `series/ACTIVE.md` (frontmatter `active: ashfall`). Optionally a `SessionStart` hook can cat that file into context. Keep the series CLAUDE.md under about 60 lines because of the on-demand size limit.

**Series CLAUDE.md (example):**
```markdown
# Series: Ashfall
Composition and gates live in STATE.md. Read it before planning work.
- Canon = notes with status: canon. Everything in sessions/ is non-canon.
- Facets: progression.cultivation-realms, interface.none, relationship.harem, skin.sci-fi
- Tone: chuunibyou (no snark; sincere darkness)
- Series-specific rules (author-decided):
  - Qi is finite per star system (D-0007). Never introduce free-energy techniques.
```

Note: `@` imports inside the series CLAUDE.md (e.g. `@../../_studio/tones/chuunibyou.md`) would make composition automatic. Imports resolve relative to the importing file and allow up to 4 hops (verified). However, I did **not** verify that imports expand inside *lazily loaded* subdirectory CLAUDE.md files, and imports cost full context anyway. Recommendation: `STATE.md` frontmatter is the source of truth, and the `series-context` skill reads the listed modules. Test the `@` import approach in Phase 1 as a possible convenience.

### Pattern 2: Canon status ladder + promotion pipeline (sessions → decisions → canon)

**What:** Every content note carries `status`:

```
idea → draft → proposed → canon → (superseded | retired)
```

Dialogue output is never canon directly:

```
sessions/*.md              decisions/D-####.md                world|system|cast/*.md
(raw log, append-only) ──▶ (ruling: accepted/rejected/ ──▶   (status: canon,
 type: session              parked, with rationale)            sources: ["[[D-0007]]"])
 mode: brainstorm|          type: decision                     │
 interview|roleplay|        affects: ["[[Qi]]", ...]           └─▶ STATE.md open_questions
 worldbuild|critique                                               updated (closed/added)
```

- **Session log:** created at the start of a dialogic workflow. Claude appends a running summary plus a **"Proposals"** section, where each proposal has an ID (`P1`, `P2`...). It is not a transcript dump: summarize the exchanges and quote only the author's own words verbatim, since those are the authority.
- **`/promote`:** walks the proposals with the author one by one, asking accept, reject, park, or revise. Accepted proposals become `D-####` notes, and Claude then edits the affected canon notes, adding `sources:` backlinks. Parked items go to `STATE.md` open questions. Rejected decisions are kept too: "we decided NOT to do X" is canon-relevant and stops Claude from re-proposing it.
- **Interviews and roleplay default to non-canon.** A character may lie, be wrong, or be improvised. Only facts the author explicitly promotes become canon.

**When:** Every dialogic workflow ends by offering `/promote` (checkpoint). Small direct edits ("make Elder Mo's realm tier 5") can go straight to a decision via `/promote --direct`, so the trail is never skipped.

**Trade-offs:** Promotion adds friction. That friction is the point of principle 5 (Claude proposes, the author decides). It is also the only reliable way to answer "what's established vs open" without Claude re-reading every session. Keep decisions short (5-15 lines).

**Decision frontmatter:**
```yaml
---
type: decision
id: D-0007
series: ashfall
status: accepted          # accepted | rejected | parked | superseded
date: 2026-12-11
session: "[[2026-12-11-brainstorm-mana-economy]]"
area: system              # world | system | cast | heroine | story | plan
affects: ["[[Qi]]", "[[Star Veins]]"]
supersedes:               # "[[D-0003]]" if overturning an earlier ruling
---
**Ruling:** Qi is finite per star system and depletes with mass cultivation.
**Why:** Drives sect expansionism and gives MC a resource-scarcity ladder (principle 1).
**Consequences:** Factions/Azure Sect needs a colonization motive. Open: rate of depletion.
```

**STATE.md (the "what's established vs open" file):**
```yaml
---
type: series-state
series: ashfall
title: Ashfall
phase: system               # premise|world|system|cast|protagonist|outline|drafting
facets: [progression.cultivation-realms, interface.none, relationship.harem, skin.sci-fi]
tone: chuunibyou
calendar: "[[calendar]]"
gates:
  G1-world:       { status: passed, date: 2026-12-20 }
  G2-system:      { status: in-progress }
  G3-playability: { status: not-started }
  G4-cast:        { status: not-started }
  G5-protagonist: { status: not-started }
  G6-outline:     { status: not-started }
overrides: []               # [{gate: G2-system, decision: "[[D-0012]]", reason: "..."}]
---
## Established (summary — generated by /promote, links to decisions)
## Open questions
- [ ] OQ-04 Depletion rate of Qi per star system (from [[D-0007]])
## Parked ideas
## Next step
```
The body is human-readable and kept current by `/promote` and `/readiness`. The frontmatter is machine state. (Nested objects work in Dataview via dot notation, verified, but the Obsidian Properties UI does not edit nested objects well. That is acceptable here because Claude maintains STATE.md.)

### Pattern 3: Head + immutable snapshots on three axes

**What:** Each character has one **canonical current sheet** (the "head", mutable, always the latest planned truth) and N **snapshots** (frozen copies at a point on three axes).

| Axis | Fields | Why |
|------|--------|-----|
| In-world timeline | `t_year`, `t_day`, `t_sort` (int = year*1000 + day, or per-calendar formula), `t_label` ("Year 3, Frost Moon 12") | Fictional calendars are **not ISO dates**. Dataview's date type only parses ISO 8601 (verified), so use integers for sorting/querying and a label for display. The series `world/calendar.md` defines the formula |
| Book/chapter | `book`, `chapter`, `story_sort` (int = book*1000 + chapter), optional `arc` | Planned snapshots may know only book/arc. Then use `chapter: 0` (start of book) and set `precision: book` |
| Planned vs actual | `track: baseline \| planned \| actual`, `realizes: "[[...planned]]"` on actual snapshots | v1 produces `baseline` + `planned`. `actual` arrives with drafting and links to the plan it realizes, so plan-vs-page drift is diffable |

**Snapshot file naming** (ASCII, sortable, unique, shell- and @-import-safe):
```
<char-slug>_y<YYYY>d<DDD>_b<BB>c<CCC>_<track>[_r<N>].md
elder-mo_y0003d120_b02c014_planned.md
elder-mo_y0003d120_b02c014_planned_r2.md    # revision of a planned snapshot (supersedes r1)
```
Lexical sort of the filename equals in-world chronological order. The frontmatter stays the source of truth, and the filename is a convenience. **Current sheet filename = display name** (`Elder Mo.md`) so that `[[Elder Mo]]` reads naturally in prose and plans. Add `aliases` for titles and nicknames.

**Immutability rules:**
- `baseline` and `actual` snapshots are **write-once**. Corrections create a new file with `_r2` and `supersedes:`.
- `planned` snapshots are plans, so they *may* be revised. Prefer `_rN` revisions so the history of how the plan changed survives. That history is the "plan growth years ahead" value.
- The head sheet carries `as_of: "[[elder-mo_y0003d120_b02c014_planned]]"` pointing at the snapshot it currently matches. The `/snapshot` skill copies the head, stamps the axes, writes the file, and never edits old snapshots.
- The validator (`validate.mjs`) flags edits to write-once snapshots by comparing against `git log`, and flags heads whose `as_of` is stale.

**Character/snapshot frontmatter (shared core; snapshots add the axis fields):**
```yaml
---
type: snapshot            # "character" on the head sheet
series: ashfall
character: "[[Elder Mo]]" # head sheet omits this
role: mentor              # protagonist|heroine|rival|mentor|antagonist|npc|benchmark
faction: "[[Azure Sect]]"
# --- progression headline (flat, queryable) ---
progression_model: cultivation-realms
realm: "Core Formation"   # display text (avoid links here; see collisions pitfall)
realm_tier: 3             # integer rank on the series ladder — THE query field
realm_stage: 2            # sub-stage within realm (early/mid/late = 1/2/3)
level:                    # LitRPG facet: integer
class:                    # LitRPG facet
path:                     # sequences facet / archetype path
# --- axes (snapshots only) ---
track: planned
t_year: 3
t_day: 120
t_sort: 3120
t_label: "Year 3, Frost Moon 12"
book: 2
chapter: 14
story_sort: 2014
precision: chapter        # chapter | arc | book | year
supersedes:
realizes:
# --- canon ---
status: canon
sources: ["[[D-0031]]"]
tags: [cast]
---
## Stat Block          ← full sheet as markdown tables (facet-defined sections)
## Techniques / Skills
## Equipment / Treasures
## Relationships       ← links + affinity values for heroines
## Condition & Goals (as of this point)
## Change Notes        ← what changed since previous snapshot (filled by /snapshot)
```
**Rule:** only fields you query go in frontmatter, and they stay flat. Full stat blocks live in the body as tables, because nested YAML stat blocks are painful in the Properties UI and noisy to diff. Facets contribute fields via `sheet-fields.md`. For example `progression.levels-classes` adds `level`, `class`, `attributes` and `interface.system-ui` adds a status-screen section.

**"Everyone at realm tier ≥ 4 as of Year 3" (DataviewJS; plain DQL can't easily do latest-per-group):**
```js
const S = dv.pages('"series/ashfall/cast"')
  .where(p => p.type === "snapshot" && p.track !== "actual" && p.t_sort <= 3999);
const latest = S.groupBy(p => String(p.character))
  .map(g => g.rows.sort(r => r.t_sort, "desc").first());
dv.table(["Character", "Realm", "Tier", "As of"],
  latest.where(p => p.realm_tier >= 4)
        .map(p => [p.character, p.realm, p.realm_tier, p.t_label]));
```
(Verify the API in Phase 5. `DataArray.groupBy/sort/first` are in Dataview's JS API, but test against the installed version.)

### Pattern 4: Facet-composed genre modules (answers "modular vs unified")

**What:** Don't build one module per *genre* ("LitRPG module", "Xianxia module"). Genres in scope overlap and get mixed: sci-fi cultivation, LitRPG harem, LotM-style mystery cultivation. Decompose them into **orthogonal facets**, and have each series pick at most one value per facet:

| Facet | Values (v1) | Contributes |
|-------|-------------|-------------|
| `_core-progression` | always on | Universal rules: ladder must have visible next rungs, costs, benchmarks, power-gap legibility, reader-pickable paths |
| `progression.*` | `levels-classes`, `cultivation-realms`, `sequences` (pathways/potions) | Ladder structure, sheet fields, ladder template, recognizability checklist ("has stages, energy, techniques") |
| `interface.*` | `system-ui`, `none`, (later `status-artifact`) | Notification/screen conventions, whether stats are diegetic |
| `relationship.*` | `none`, `harem`, `gacha-roster` | Heroine pipeline, bond beats, roster pacing (principle 7) |
| `skin.*` | `xianxia`, `western-fantasy`, `sci-fi`, `modern`, `eldritch` | Vocabulary, aesthetics, analogue mapping (e.g. qi → "zero-point flux") |

Each facet folder has the same shape:
```
MODULE.md        # frontmatter: id, facet, conflicts_with, requires; 1-page summary
conventions.md   # reader expectations, recognizability anchors, reference works
checklist.md     # extra gate items, e.g. G2-system += CR-01 "realm names + breakthrough costs"
sheet-fields.md  # frontmatter + stat-block sections this facet adds
tropes.md        # use / subvert / avoid (genre knowledge, NOT prose anti-slop)
prompts.md       # brainstorm/interview question banks for this facet
```

**Tones are a separate, orthogonal layer.** `_studio/tones/chuunibyou.md` has sections for touchstones, emotional register, villain/antagonist design, MC interiority, stakes style, dialogue norms (planning-level), and forbidden moves. In v1, tone shapes *planning and brainstorming choices* (what conflicts and villains get proposed), not prose.

**Loading:** the `series-context` skill reads `STATE.md`, loads `_core-progression/MODULE.md`, then each selected facet's `MODULE.md`, then the tone. Deeper files (`checklist.md`, `prompts.md`, `sheet-fields.md`) are loaded only by the skill that needs them, for example `/readiness` loads checklists and `/character` loads sheet-fields. This keeps context lean.

**Trade-offs:** More files than per-genre modules, but no duplication. "Cultivation realms" is written once and reused by xianxia, sci-fi cultivation, and harem cultivation series. Facet conflicts, e.g. `interface.none` combined with a LitRPG stat-screen expectation, are declared in `conflicts_with` and checked by `/new-series`.

### Pattern 5: Readiness gates (principle 3 made executable)

**What:** Six gates, each a checklist with stable item IDs. The core items are in `_studio/checklists/G*.md`, and facet-specific items are added from each facet's `checklist.md`.

| Gate | Must be true before... | Example items |
|------|------------------------|---------------|
| G1 World | system pass can finish | W-01 cosmology/metaphysics; W-02 geography at the scale the story moves through; W-03 ≥3 factions with goals that don't involve the MC; W-04 economy/what power buys; W-05 calendar defined; W-06 history explains the current power distribution |
| G2 System | cast work | S-01 power source + cost; S-02 full ladder with ≥ N rungs beyond the planned series endpoint; S-03 breakthrough mechanics; S-04 technique/skill acquisition; S-05 benchmark NPCs per tier; S-06 failure modes/death/plateau; + facet items |
| G3 Playability | cast work (can run parallel to G2 tail) | P-01 ≥4 viable paths/archetypes a reader could pick; P-02 each path has a fantasy + a ceiling + a weakness; P-03 non-MC "what would I be?" test; P-04 world economy works without the MC |
| G4 Cast | protagonist/heroines finalization | C-01 benchmark characters at each tier; C-02 faction leaders statted; C-03 rivals/mentors with own goals |
| G5 Protagonist/Conflict | outlining | M-01 MC derived from a world gap (linked decision); M-02 conflict roots in world factions; M-03 stakes scale with ladder; H-xx heroine items if `relationship.harem` |
| G6 Outline | drafting (later milestone) | O-01 progression milestones mapped to books; O-02 planned snapshots for MC + heroines at each book end; O-03 pacing report clean |

**Mechanism:**
- World/system notes declare `covers: [W-03, S-05]` in frontmatter. `scripts/readiness.mjs` rolls up which items have at least one note with `status: canon` covering them. It only answers "is there anything?"
- The **readiness-auditor subagent** (read-only) judges quality, i.e. whether a covering note is actually sufficient, and returns pass/weak/missing per item. Splitting it this way gives the script deterministic coverage and gives Claude the judgement.
- Planning skills (`/protagonist`, `/heroine` finalize step, `/outline`) start by checking `STATE.md.gates`. If an upstream gate isn't `passed`, the skill **warns, lists missing items, and offers three options**: (a) go fill the gap now, (b) proceed exploratorily with outputs marked `status: draft` and tagged `#ungated`, or (c) record an override decision. It never silently proceeds. This is "refuse or warn" with an audit trail.

### Pattern 6: Dialog in main thread, analysis in subagents

**What:** All back-and-forth workflows (brainstorm, interview, roleplay, worldbuild passes) run in the **main session** as skills. Subagents run in isolation and cannot ask the user questions (verified). Use them only for bulk read-only analysis that would otherwise flood the main context: continuity audits across all canon, readiness quality checks, and playability review.

**Trade-off:** The main context grows during long sessions. Mitigate this with the session log as the persistent summary, so a new Claude session resumes from `STATE.md` + the last session log rather than from memory.

---

## Data Flow

### Canon derivation flow (principle 3, the main pipeline)

```
 premise/pitch ─┐
                ▼
 [G1] WORLD ──────────▶ [G2] SYSTEM ──────────▶ [G3] PLAYABILITY
 cosmology, geography,  power source, ladder,   reader paths/archetypes,
 history, factions,     breakthroughs, techs,   "what would I be?"
 economy, calendar      interface, benchmarks   │
                                                ▼
                                  [G4] CAST (world-native first)
                                  benchmarks per tier, faction leaders,
                                  mentors, rivals — exist without MC
                                         │
                       ┌─────────────────┴─────────────────┐
                       ▼                                   ▼
                 HEROINES (concepts)  ◀── co-iterate ──▶ PROTAGONIST
                 power/faction/role                     derived from a world gap
                 from world+system                      + system path
                       └─────────────────┬─────────────────┘
                                         ▼
                              [G5] CONFLICT & STAKES
                              rooted in factions, scaled to ladder
                                         ▼
                              PROGRESSION MILESTONES (timeline)
                              MC + heroine realm/level vs in-world time
                                         ▼
                              [G6] SERIES ARC → BOOK OUTLINES
                              heroine meeting/bonding beats slotted;
                              planned snapshots emitted per milestone
```

**Direction rule:** canon flows downward. Upstream changes are allowed at any time, but only through a decision (`D-####` with `area: world|system`). `/promote` then runs an **impact pass**: it finds downstream notes that link to the changed note, via backlinks or `affects:`, and lists them for review. It does not auto-edit them. Planned snapshots affected by a system change get flagged `needs_review: true`.

Heroines sit beside the protagonist rather than strictly after him. In HaremLit the author often arrives with heroine concepts first. The heroine skill lets concepts be captured at any phase (`status: idea`), but **finalizing** a heroine (statting her, binding her arc to the outline) requires G2 + G4. The reason is that her power, faction, and tier must come from the world.

### Session flow (every dialogic interaction)

```
author request ─▶ root CLAUDE.md router ─▶ skill (or free conversation)
    ─▶ series-context: read STATE.md (triggers series CLAUDE.md) → facets → tone
    ─▶ gate check (planning skills only) ─▶ warn/offer options
    ─▶ open sessions/<date>-<mode>-<topic>.md
    ─▶ dialogue loop: Claude proposes (P1..Pn logged) ⇄ author reacts
    ─▶ checkpoint: "promote now?" ─▶ /promote
         ─▶ decisions/D-#### ─▶ edit canon notes (sources:) ─▶ STATE.md updated
         ─▶ optional: /snapshot, scripts/validate.mjs
```

### Snapshot flow

```
head sheet (Elder Mo.md, mutable)
   │ /snapshot (axes: t, book/chapter, track)
   ▼
snapshots/elder-mo_y…_b…_planned.md (frozen) ──▶ head.as_of updated
   │                                              │
   │ drafting milestone (later): actual snapshot  │ /interview loads a chosen
   ▼   with realizes: planned                     ▼ snapshot, not the head
snapshot-diff.mjs planned vs actual         roleplay grounded in that point in time
```

---

## Scaling Considerations

"Users" here means content volume in one vault: series × characters × snapshots.

| Scale | Architecture Adjustments |
|-------|--------------------------|
| 1 series, ~30 characters, ~200 snapshots | Everything above works as-is. Dataview is fast |
| 3-5 series, ~1,500 snapshots | Every Dataview query must be scoped `FROM "series/<slug>"`. Duplicate-basename validation becomes essential (names collide across series) |
| 10+ series / years of planning | Consider moving finished/dormant series to `archive/` (excluded in Obsidian settings). Snapshot body sizes matter: keep "Change Notes" short and don't copy unchanged long prose sections, only stat/state sections |

### Scaling Priorities

1. **First bottleneck: Claude's context.** It fills well before Obsidian struggles. Countermeasures: STATE.md as a summary, facet files loaded by depth, subagents for audits, session logs as resumption points.
2. **Second bottleneck: name collisions across series.** Obsidian resolves an ambiguous `[[Core Formation]]` to one file. Use display names for characters (rarely shared). For generic terms (realms, common faction names), the validator warns on duplicate basenames across series, and notes prefer path-qualified links when ambiguous.

---

## Anti-Patterns

### Anti-Pattern 1: Harness that knows about content
**What people do:** Put "Ashfall's qi rules" or the author's taste into root CLAUDE.md or a facet file.
**Why it's wrong:** It breaks template export and leaks one series' canon into another series' sessions.
**Do this instead:** Series specifics go in `series/<slug>/CLAUDE.md` / decisions, and author taste goes in `_author/`. `harness-purity.md` rule + validator grep.

### Anti-Pattern 2: Dialogue output written straight into canon notes
**What people do:** Brainstorm → Claude edits `system/Qi.md` immediately.
**Why it's wrong:** Ideas the author was only toying with become "facts". Roleplay improvisation contaminates canon. Nobody can answer what is decided vs open.
**Do this instead:** Session log → `/promote` → decision → canon edit with `sources:`.

### Anti-Pattern 3: Templater templates as Claude's schema
**What people do:** Point Claude at `_studio/templates/character.md` containing `<% tp.file.title %>`.
**Why it's wrong:** Templater runs only inside Obsidian. Claude writes files directly, so template syntax ends up literally in notes, or Claude improvises its own variant and the schemas drift.
**Do this instead:** `_studio/schemas/` (plain, canonical) and `_studio/skeleton/` (plain, for `/new-series`) are what Claude uses. Templater templates are generated from or kept in sync with the schemas, and the validator checks that templates and schemas declare the same keys.

### Anti-Pattern 4: Per-genre monolith modules
**What people do:** `genres/litrpg.md`, `genres/xianxia.md`, `genres/harem.md`, each 800 lines.
**Why it's wrong:** Mixed-genre series load overlapping, contradictory guidance. Context bloat.
**Do this instead:** Facet composition (Pattern 4) with depth-tiered files.

### Anti-Pattern 5: Real dates for fictional time
**What people do:** `date: 0003-04-12` in frontmatter.
**Why it's wrong:** Dataview parses it as a real Gregorian date, so custom calendars (13 months, 400-day years) break, and year 0 / negative eras fail.
**Do this instead:** Integer `t_sort` + text `t_label`, with the formula defined in `world/calendar.md`.

### Anti-Pattern 6: Wikilinks in queryable progression fields
**What people do:** `realm: "[[Core Formation]]"` everywhere.
**Why it's wrong:** Collisions across series, and links with aliases in properties aren't updated on rename (MEDIUM, forum reports). Tier comparison by link is also impossible.
**Do this instead:** `realm` as text, `realm_tier` as an integer, and link to realm notes in the body.

### Anti-Pattern 7: Interactive workflows in subagents
**What people do:** A "character interview agent" subagent.
**Why it's wrong:** Subagents can't ask the user anything, so the interview becomes a monologue.
**Do this instead:** Interview is a main-thread skill. Subagents only analyze.

### Anti-Pattern 8: Fat root CLAUDE.md
**What people do:** Paste all principles, genre knowledge, and procedures into CLAUDE.md.
**Why it's wrong:** Official guidance targets under 200 lines, and adherence drops with length. Imports don't reduce cost.
**Do this instead:** Root = principles (compressed) + router + invariants. Procedures go in skills, knowledge in `_studio/`, conventions in path-scoped rules.

---

## Integration Points

### External Systems

| System | Integration Pattern | Notes |
|--------|---------------------|-------|
| Claude Code | Launch from vault root always. Root CLAUDE.md + `.claude/` discovered there | Subdir CLAUDE.md lazy-loads (verified). Path-scoped rules load on Read/Write/Edit of matches (verified) |
| Obsidian | Plain md + YAML frontmatter + quoted wikilinks (`"[[X]]"`, verified as required in YAML) | Dot-folders invisible, hence `_studio/`. Commit `.obsidian/` plugin configs, gitignore `workspace*.json` |
| Dataview | Per-series `DASHBOARD.md`, queries scoped by folder | DQL for simple lists. DataviewJS for "as-of" queries. Vault must read sensibly without it, so queries live only in dashboards, never as the only place a fact exists |
| Templater | Author-facing creation only | Keep in sync with `_studio/schemas` |
| Canvas / Excalidraw | `series/<slug>/maps/` | Canvas JSON is Claude-readable/writable, so Claude can generate faction/realm-ladder canvases. Excalidraw `.excalidraw.md` is harder for Claude to edit, so treat it as author-drawn |
| git | Vault = repo. Snapshot immutability audit uses git history | Commit after each `/promote` (author's choice; suggest, don't auto-commit) |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| Root CLAUDE.md ↔ skills | Router table names skills | Skills' `description` fields must match router phrasing so auto-invocation works |
| Skills ↔ `_studio/` | Skills read by path (`_studio/facets/<id>/…`) | One-way. `_studio` never names skills except in STUDIO.md index |
| Skills ↔ series content | Read/write via file tools, following `_studio/schemas` | Only `/promote` and named creation skills write canon (`status: canon`) |
| Skills ↔ scripts | Bash `node scripts/x.mjs series/<slug>` → stdout report | Scripts are read-only except export. Deterministic, no LLM |
| Main session ↔ subagents | Task delegation → returned report | Subagents read-only (`tools: Read, Glob, Grep`) |
| `sessions/` → `decisions/` → canon | `/promote` only | The single write path into canon |
| Head sheet → snapshots | `/snapshot` only | Snapshots never edited after write (except planned `_rN` revisions as new files) |

---

## Suggested Build Order (for the roadmap)

Dependencies drive this order. Everything dialogic depends on the promotion pipeline, and everything content-producing depends on schemas.

1. **Foundation: vault skeleton, conventions, root router.** Folder taxonomy, root CLAUDE.md (principles + router + invariants), `_studio/schemas/` for all note types, `.claude/rules/` (content-conventions, canon-discipline, harness-purity), `.gitignore`, `scripts/validate.mjs` (schema + duplicate basenames + harness purity). *Everything else writes notes that must conform, so the schemas come first.* Also test here whether `@` imports work inside a lazily loaded series CLAUDE.md.
2. **Series scaffold + dialogue/canon pipeline.** `/new-series` (skeleton copy, STATE.md, ACTIVE.md), `series-context`, session log format, `/promote` with decisions and the impact pass. *This is the core loop for principle 5. Every later skill ends in `/promote`.*
3. **Facets + tones (content-heavy knowledge layer).** `_core-progression`, the three progression facets, interface, relationship, skins, Chuunibyou + Cinematic tones, and the loading logic in `series-context`. *Worldbuilding needs genre knowledge to ask good questions.* This phase is mostly writing domain knowledge and can be iterated.
4. **World + system workflows + readiness gates.** `/worldbuild`, `/system-pass`, G1-G3 checklists (core + facet items), `scripts/readiness.mjs`, readiness-auditor agent, `/playability` + playability-reviewer. *This delivers the core value: a complete world and system.*
5. **Characters + snapshot archive + Dataview.** Character schema with facet sheet-fields, `/character`, `/snapshot`, `world/calendar.md` convention, Templater templates synced to schemas, series DASHBOARD.md (DQL + DataviewJS as-of queries), `snapshot-diff.mjs`, `/interview` grounded in a snapshot. G4 checklist.
6. **Heroines + protagonist/conflict derivation.** `/heroine` (concept capture anytime, finalize gated on G2+G4), `/protagonist` (derive from world gaps), G5 checklist, gate-warning/override behavior.
7. **Outline planning.** Progression milestones timeline, series arc → book outlines with heroine beats, planned snapshot emission, `pacing.mjs`, G6 checklist, continuity-auditor agent.
8. **Visual + portability polish.** Canvas generators (faction map, realm ladder, relationship web), `export-template.mjs` with allowlist + clean-export test, README for other authors.

Phases 3 and 4 can partially overlap: write `_core-progression` + one progression facet first, then build `/system-pass` against it, then add the remaining facets. Phase 5 depends on Phase 3's `sheet-fields.md`. Phase 6 depends on Phases 4 and 5.

**Research flags:** Phase 1 (verify `@` import behavior in lazy CLAUDE.md, and whether a SessionStart hook should inject ACTIVE/STATE). Phase 3 (genre conventions need real domain research per facet: realm naming conventions, LitRPG stat conventions, LotM sequence structure, harem arc beats). Phase 5 (DataviewJS API against the installed version; whether Obsidian Bases, a core plugin, should complement Dataview. The author constrained plugins to Dataview, so Bases is out of scope unless the author asks).

---

## Sources

- Claude Code memory / CLAUDE.md loading, imports (4-hop, relative resolution), `.claude/rules` with `paths:`, on-demand subdirectory loading and size limits, 200-line guidance: https://code.claude.com/docs/en/memory (HIGH, fetched 2026-12-11)
- Claude Code skills: locations, frontmatter (`description`, `disable-model-invocation`, `user-invocable`, `context: fork`, `paths`), progressive disclosure, supporting files, `${CLAUDE_SKILL_DIR}`, commands vs skills: https://code.claude.com/docs/en/skills (HIGH)
- Claude Code subagents: no AskUserQuestion in subagents, CLAUDE.md loaded at subagent start, `.claude/agents/` frontmatter: https://code.claude.com/docs/en/sub-agents (HIGH)
- Dataview metadata types (ISO-only dates, quoted links in YAML, objects with dot access): https://blacksmithgu.github.io/obsidian-dataview/annotation/types-of-metadata/ (HIGH)
- Obsidian hides dot-folders, workaround plugins: https://forum.obsidian.md/t/enable-use-of-hidden-files-and-folders-starting-with-a-dot-dotfiles-dotfolders-within-obsidian/26908 and https://community.obsidian.md/plugins/hidden-folders-access (MEDIUM)
- Links in properties and rename behavior (aliased links not updated, dotted property names break updates): https://forum.obsidian.md/t/links-in-properties-are-not-renamed-automatically-after-renaming-a-linked-note/77249/4 and https://forum.obsidian.md/t/property-names-with-dots-break-link-updating-on-note-rename/102860 (MEDIUM/LOW)
- Domain model (facets, gates, promotion pipeline, snapshot axes): design synthesis from the project's PROJECT.md principles; no external validation (judgment, MEDIUM)

---
*Architecture research for: ProgFantasyStudio (Obsidian + Claude Code fiction-planning harness)*
*Researched: 2026-12-11*
