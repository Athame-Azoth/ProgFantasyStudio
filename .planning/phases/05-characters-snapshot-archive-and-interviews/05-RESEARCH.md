# Phase 5: Characters, Snapshot Archive, and Interviews - Research

**Researched:** 2026-12-12
**Domain:** Claude Code skill authoring (pfs plugin), Node ESM helpers, Obsidian Bases `.base` syntax, Dataview 0.5.68 DataviewJS, Templater 2.27.0 templates
**Confidence:** HIGH for the codebase and installed-plugin facts (read from source), MEDIUM-HIGH for Bases syntax (official docs plus kepano's obsidian-skills), MEDIUM for LLM-behavior design (interview grounding)

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### Character creation and canon path (CHR-01, CHR-02, CHR-03, CHR-04)
- **D-01:** **A character is created through dialogue, then promote.** Claude builds the character with the author in a logged session (numbered proposals, per Phase 2 D-01). `/pfs:promote` writes the canon head sheet in `cast/` and its baseline snapshot together, with `sources` backlinks. No other path creates canon cast notes. The router's "make a character" therefore means a brainstorm/session followed by promote. `/pfs:snapshot` is for freezing states, not for creating characters.
- **D-02:** **The head sheet follows the latest baseline or actual snapshot.** When a baseline or actual snapshot is written, the head sheet's frontmatter and body tables update to match the newest baseline/actual snapshot by `t_sort`, and `as_of` points to it. Planned snapshots never move the head sheet.
- **D-03:** **Snapshot status ladder:** baseline and actual snapshots are `status: canon` and write-once. Planned snapshots stay `status: proposed` (or `draft`), because they are intentions, not facts. They become binding only when an actual snapshot `realizes` them. Corrections to write-once snapshots follow the existing `_rN` + `supersedes` rule in `_studio/schemas/snapshot.md`.
- **D-04:** **The baseline sits at story start.** It is the state at the series' story start (Book 1, chapter 0, `precision: book`). A character who enters later gets their baseline at their first appearance.
- **D-05:** **`/pfs:snapshot <character>` is a diff dialogue, then a write.** The author names the point (in-world time, book/chapter, track). Claude starts from the latest prior snapshot of that character, asks what changed, and shows the full delta. After one confirmation it writes the snapshot plus a short direct `D-####` decision (the same pattern as `/pfs:promote --direct`, Phase 2 D-08). For baseline/actual it also moves the head sheet (D-02). Planned revisions get `revision: N`, the `_rN` suffix and `supersedes`.
- **D-06:** **Actual snapshots are allowed in v1 and declared by the author.** The author can record an actual snapshot whenever they say the text shows it (their own drafts). Nothing verifies it against prose in v1.
- **D-07:** **Snapshots are optional for minor cast** (`sheet_detail: line`). They get a baseline only on request. As-of queries fall back to the head sheet, or skip characters with no snapshot. The planner decides which and documents it in the query note.

#### Interview and roleplay (CHR-08)
- **D-08:** **Knowledge comes from the snapshot plus time-filtered canon.** In character, Claude knows the snapshot, plus the canon notes the character would plausibly know with `t_sort` ≤ the snapshot's `t_sort`. Each snapshot gets an optional body section, `## Knows / doesn't know`, for secrets and blind spots. When it is present it overrides the inference. Add the section to the snapshot schema's body sections. Claude never reveals canon from after the snapshot while in character.
- **D-09:** **Stepping out of character:** a line wrapped in `(( ))` or starting with `OOC:` gets an out-of-character answer in the editor voice. "end interview" closes the session. Claude does not break character on its own, except to flag a contradiction with canon.
- **D-10:** **Output is a session note plus proposals, non-canon by default.** Each interview is logged in `sessions/<date>-interview-<char>.md` (or `-roleplay-`) as a summary plus the author's words verbatim, with the character's key lines quoted. Any new fact the character reveals (a backstory detail, a wound, a relationship) becomes a numbered `### P<n>` proposal the author can promote. This follows the Phase 2 session grammar in `_studio/schemas/session.md`.
- **D-11:** **Grounding requirements:** a character with a snapshot is interviewed as of a named snapshot (the default is the head sheet's `as_of`). A character with only a head sheet can be interviewed as of its `t_sort`, with a one-line warning. Parked heroine concepts cannot be interviewed here; that is the Phase 6 audition.
- **D-12:** **There are two modes in one command:** `/pfs:interview <char>` (Q&A: the author asks, the character answers) and `/pfs:interview <char> --roleplay` (a scene: the author plays someone, such as another character, an OC or themselves, in a situation the author sets). Both use the same grounding rules. The command count stays at 8.
- **D-13:** **Multi-character sessions are allowed.** Each character is filtered by their own snapshot, so A does not know B's secrets. This matches the tone files' existing "ensemble interview" dialogue mode.
- **D-14:** **Voice** comes from the series tone's `## Interview voice` lever plus the character's sheet (wants, wounds, personality). The head sheet can carry an optional `## Voice` section for speech quirks. No anti-slop or voice rules are written now (principle 8).

#### G4 Cast gate (CHR-10)
- **D-15:** **Core G4 items live in a new studio checklist:** `_studio/checklists/core-cast.md` (type `gate-checklist`, with its own unique prefix, e.g. `CC`), mirroring `core-world.md`. A series' G4 is core-cast's `[G4]` items plus its facets' `[G4]` items (HM-*, GR-*, RN-*, DC-09, and so on). `readiness.mjs` and `/pfs:status` extend to G4.
- **D-16:** **Core G4 items** (the author chose items 1-4; item 5 comes from D-18):
  1. Non-MC full-sheet characters (for example a rival, a mentor, a villain) have a want and goal stated without reference to the MC.
  2. A non-MC apex figure exists near the top of the ladder with an agenda of their own (this ties to the G3 non-MC apex).
  3. The cast is anchored in factions: each major faction has at least one named character.
  4. Relationships exist between non-MC characters, so not every link points to the MC.
  5. Every full-sheet character has a canon baseline snapshot (D-18).
- **D-17:** **Items use judgement, not counts.** Item text describes the quality, with no numeric minimums. Coverage comes from `covers` on canon notes, as for G1-G3 (Phase 4 D-07). `readiness.mjs` may show cast counts as hints only.
- **D-18:** **Every full-sheet character needs a canon baseline snapshot.** This is a core G4 item, so the archive and interviews work from the start.
- **D-19:** **G4 does not require an MC.** G4 is the world's cast. The MC is derived in Phase 6 (G5) by `/pfs:protagonist`. This keeps principle 3 honest: the cast is not built around the MC.

#### Dashboard, as-of query, templates and relationships (CHR-05, CHR-06, CHR-07, CHR-09)
- **D-20:** **Dashboard:** one `series/<slug>/dashboard.base` per series, created by `/pfs:new-series` from `_studio/skeleton/` and backfilled for existing series (apecore). Its views are cast by realm/tier, latest snapshots, open questions and gate status.
- **D-21:** **Gates and open questions appear in a Bases view over STATE.md** (the `gate_g1`-`gate_g6` fields). Detailed coverage stays in `/pfs:status`. No generated report note is written into the vault.
- **D-22:** **The as-of query is a note with frontmatter inputs:** `series/<slug>/queries/as-of.md` holds input fields (for example `as_of_year` and a realm tier) that the author edits in Properties, and its DataviewJS block reads them. The author can copy the note to save a query.
- **D-23:** **As-of track rule:** by default the query answers from baseline/actual snapshots (canon facts), taking each character's latest one at or before the `t_sort` asked for. A toggle in the query note's frontmatter switches it to the planned track. Superseded revisions are always excluded, so only the highest revision counts.
- **D-24:** **Templater: only the character template ships** (`_studio/templates/`, full and line variants, or one template that prompts for `sheet_detail`). It must match `_studio/schemas/character.md`, including the body tables. Snapshots are created only through `/pfs:snapshot`, which protects the write-once and filename rules. No snapshot template is written; the author confirmed this.
- **D-25:** **Relationships are mirrored on promote, and one-sided links are allowed.** When promote adds A→B to a relationship list, Claude proposes the mirror B→A in the same single confirmation. The author may decline it (a one-sided rivalry, a secret enemy). A check may report links without a mirror as information, never as an error.
- **D-26:** **Relationship detail stays in the body.** Keep the Phase 1 rule: flat lists of quoted wikilinks in frontmatter (`allies`, `rivals`, `enemies`, `mentors`, `family`, `bonds`, `affiliations`), and nuance in `## Relationships`. There is no new relationship note type. Character-to-faction relationships are queried through `faction`, `organization` and `affiliations`.

### Claude's Discretion
- The G4 checklist prefix and exact item wording, keeping IDs stable and unique across facet and studio checklists.
- The Bases view definitions and `.base` syntax. Open questions live in the STATE body (`## Open questions`), which Bases cannot count. Pick a workable approach and keep frontmatter flat: for example an `open_questions` integer kept up to date by promote, a body embed, or a Dataview block alongside.
- How the DataviewJS latest-per-character query is written against Dataview 0.5.68 (STATE blocker). Whether `canon-query.mjs` gets an `as-of` subcommand so Claude can answer in chat (the author did not ask for one, so it is optional).
- How `/pfs:promote` is extended to write head sheet + baseline together and to propose relationship mirrors, either inside the existing promote files or a new sub-file such as `promote/cast.md`.
- How the head-sheet sync (D-02) is applied: in the snapshot skill text, or with a helper that checks the head sheet against its `as_of` snapshot.
- How "plausibly knows" (D-08) is worded in the interview skill: which canon areas count as common knowledge and which need an in-world reason.
- Router updates in `pfs-core.md` ("make a character", "snapshot", "interview" become "now"). Keep the file under 200 lines.
- Lint registry and `types.json` updates for any new or changed fields (for example the query note's input fields, and `open_questions` if added).

### Deferred Ideas (OUT OF SCOPE)
- A snapshot Templater template, considered and declined; snapshots go through `/pfs:snapshot` only.
- Templates for world/system notes, sessions and parking, not selected for v1.
- A relationship note type with strength and history fields, declined in favour of body nuance.
- Verifying actual snapshots against prose, which comes with drafting (v2).
- Interviewing parked heroine concepts: Phase 6 auditions.
- Planned snapshots generated from outline milestones: Phase 7.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| CHR-01 | Statted sheets for MC, heroines, supporting cast using facet sheet-fields | Facet "Proposed for Phase 5" fields and `bond_stage`/`bond_stage_rank` are not yet allowed on `character`/`snapshot` (see Pitfall 3); `promote/cast.md` writes head + baseline (Pattern 2) |
| CHR-02 | `/pfs:snapshot` freezes state on three axes | Snapshot skill flow (Pattern 3); filename helper in `scripts/lib/cast.mjs`; folder `cast/<Name>/snapshots/` (Pattern 1) |
| CHR-03 | Planned = numbered revisions, baseline/actual write-once | `_rN` + `supersedes`; optional PreToolUse write-once guard (Pattern 6); query excludes superseded by `supersedes` set, not by status (Pitfall 5) |
| CHR-04 | Head sheet records `as_of` and links to history | `as_of` link + plain `## Snapshot history` list + optional inline `base` block; `canon-query cast` sync check (Pattern 4) |
| CHR-05 | Relationships queryable | Existing flat link lists; Dataview resolves frontmatter links to full paths (verified in source); `canon-query cast` mirror report; Bases relationship view |
| CHR-06 | Bases dashboard: cast by tier, latest snapshots, open questions, gates | `.base` syntax (Pattern 7); `open_questions` int on STATE (recommendation); latest snapshot via head-sheet `as_of` |
| CHR-07 | DataviewJS as-of query | DataviewJS is OFF by default and the vault has no Dataview `data.json` (Pitfall 1); query code in Code Examples; mock-`dv` unit test |
| CHR-08 | `/pfs:interview` grounded in a snapshot, OOC, non-canon | Interview skill (Pattern 5); knowledge tiers; `session.md` needs `characters` for multi-character sessions (Pitfall 9) |
| CHR-09 | Templater templates match schemas | Templater 2.27 `tp.file.move` creates missing folders (verified in source); template writes `status: draft`; render-and-lint test |
| CHR-10 | G4 checklist incl. cast independent of MC | `core-cast.md` with prefix `CA`, not `CC` (CC is taken, Pitfall 2); readiness default gates G1-G4; HINT lines |
</phase_requirements>

## Project Constraints (from CLAUDE.md and .claude/rules)

- Plain Markdown + flat YAML frontmatter + quoted wikilinks. The vault is the source of truth and must read sensibly without plugins.
- Plugins: core Bases/Canvas, Dataview, Templater only. Claude never relies on Templater and never writes Templater syntax (`<` + `%`) outside `_studio/templates/`.
- Helpers are Node ESM `.mjs` in `scripts/`; the only dependency is `yaml` 2.9.1. No Python, no `gray-matter`, no Obsidian CLI as a hard dependency.
- Hooks use exec form (`"command": "node", "args": [...]`), never `.cmd` shims. The frontmatter lint reports and never blocks.
- Exactly 8 `/pfs:` commands. New behavior goes into procedures or sub-files, not new commands. Do not use `.claude/commands/`.
- Vault notes are written with Write/Edit only, never Bash (the lint hook only sees Write/Edit).
- No Dataview inline fields (`key:: value`); no nested YAML for queried data; in-world time/tiers are integers (`t_sort`, `story_sort`, `realm_tier`).
- LF line endings; ASCII filenames per `_studio/schemas/filenames.md`; never a note with an empty body (H1 at least).
- `power_rating` is author-only meta and never appears in-world (matters for interviews).
- Harness stays generic: no series content (e.g. no `apecore`) in `.claude/`, `_studio/`, `scripts/`. A foundation check greps for real slugs.
- Test fixtures are inline strings in test files, never `.md` files in the vault.
- Canon changes only through `/pfs:promote` (decision first, then canon with `sources`). Never edit canon without the author's go-ahead.
- `pfs-core.md` must stay under 200 lines (currently 135; a foundation check enforces it). `promote/SKILL.md` must stay under 150 lines (currently 104). The worldbuild SKILL under 100.
- `.claude/settings.json` permissions are exact-matched by a foundation check (`canon-query.mjs`, `readiness.mjs` only). A new script would need that check changed; prefer new subcommands on `canon-query.mjs`.
- Harness work goes through GSD; series writes (apecore backfill) are content writes.

## Summary

Most of the Phase 5 data model already exists: the `character` and `snapshot` schemas, the relationship lists, the `as_of`/`revision`/`supersedes`/`realizes` fields, `gate_g4` in STATE, and `GATE_LABELS.G4`. The work is mainly (a) four skill procedures (snapshot, interview, promote cast extension, status G4), (b) one new Node library (`scripts/lib/cast.mjs`) behind new `canon-query.mjs` subcommands for filename building, as-of resolution, head-sheet sync, and relationship mirrors, (c) skeleton additions (`dashboard.base`, `queries/as-of.md`) and their apecore backfill, (d) one Templater template, and (e) the `core-cast.md` checklist plus a small extension of `readiness.mjs`.

Several blockers came up that the planner must handle explicitly. **DataviewJS is disabled by default in Dataview 0.5.68 (`enableDataviewJs: false`), and the vault has no `.obsidian/plugins/dataview/data.json`**, so the as-of query renders nothing until it is enabled. **The suggested prefix `CC` is already used by `progression.custom-cultivation`.** Because studio checklists load first, `CC-01..` in core-cast would silently shadow that facet's items and print WARN lines. **The harem/gacha facets' sheet-fields (`bond_stage`, `bond_stage_rank`) and six "Proposed for Phase 5" fields are not yet allowed on `character`/`snapshot`**, so the lint would flag facet-correct sheets. Several tests and foundation checks hard-code current counts: exactly 3 skeleton `series-file` blocks, 6 folders, 21 schema types, and the exact permissions list.

Both Bases and Dataview APIs were checked against the installed plugin code and the current official docs. In Dataview, frontmatter links are canonicalized to the resolved full file path (`link.withPath(realPath.path)`), so `snapshot.character.path` and `supersedes.path` can be compared directly against `file.path`. `DataArray` has `where/sort/groupBy/first/array`, but the safest pattern is `.array()` followed by plain JS, which also makes the query unit-testable in `node:test` with a mock `dv`. Bases cannot compute "max per group", so the dashboard's "latest snapshots" should read the head sheet's `as_of` (which D-02 keeps current), plus a snapshot view grouped by character and sorted by `t_sort` DESC.

**Primary recommendation:** Put all cast logic in one pure library, `scripts/lib/cast.mjs`, exposed through `canon-query.mjs` subcommands (`snapshot-name`, `as-of`, `cast`). Keep the DataviewJS block as plain JS over `dv.pages(...).array()` and unit-test it with a mock `dv`. Use the `CA` prefix. Enable DataviewJS through a tracked `data.json`, and register the facet sheet fields before any sheet is written.

## Standard Stack

### Core
| Library / Tool | Version (verified) | Purpose | Why Standard |
|---|---|---|---|
| Node.js | 24.6.0 installed (`>=22` required) | Helpers, tests | Project standard |
| `yaml` | 2.9.1 (package.json) | Frontmatter parsing in helpers | Only allowed dependency |
| `node:test` + `node:assert/strict` | built-in | Unit and CLI tests | 315 tests pass in about 2.4s today |
| Obsidian | 1.15.1 (`obsidian-1.15.1.asar` in AppData) | Bases core plugin | Enabled in `core-plugins.json` |
| Dataview | 0.5.68 (`.obsidian/plugins/dataview/manifest.json`) | DataviewJS as-of query | Locked by D-22 |
| Templater | 2.27.0 (manifest) | Author-side character template | Locked by D-24 |

### Supporting (existing project code to reuse, not rebuild)
| Module | Use in Phase 5 |
|---|---|
| `scripts/lib/canon.mjs` (`readNote`, `walkMarkdown`, `loadSeries`, `findImpact`, `nextDecisionId`, `SLUG_RE`) | Load cast notes; impact pass already skips baseline/actual snapshots |
| `scripts/lib/readiness.mjs` (`loadGateItems`, `collectCoverage`, `rollup`, `formatReport`) | Extend to G4: default gates, HINT lines |
| `scripts/lib/calendar.mjs` (`toSort`, `fromSort`) | `t_sort` for snapshot axes (`canon-query date` already exists) |
| `scripts/lib/frontmatter.mjs` (`lintNote`, `checkFilename`, `EXCLUDED_BASENAMES`, `inScope`) | Template and skeleton tests lint rendered output; `t_sort`/`story_sort` derivation is already linted |
| `scripts/lib/schemas.mjs` (`loadRegistry`) + `scripts/sync-types.mjs` | New fields -> `_fields.md` -> `node scripts/sync-types.mjs` (Obsidian closed) |
| `scripts/lib/names.mjs` + `canon-query check-names` | New character names (naming procedure) |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|---|---|---|
| New `canon-query` subcommands | New `scripts/cast.mjs` | Needs a new permission entry, and the exact-match permissions foundation check would have to change. Subcommands avoid both. |
| DataviewJS with plain JS after `.array()` | `DataArray.groupBy(...).map(g => g.rows.sort(...).first())` (from ARCHITECTURE.md) | Works on 0.5.68 (`groupBy` sorts then groups, verified in source), but cannot be unit-tested without reimplementing DataArray. Plain JS is equivalent and testable. |
| `open_questions` int on STATE | Embed `![[series/<slug>/STATE#Open questions]]` in a `DASHBOARD.md` | The embed needs no bookkeeping, but D-20 says the dashboard is a `.base`, and Bases cannot show body text. |

**Installation:** none. No new packages.

## Architecture Patterns

### Recommended file layout (new or changed)
```
_studio/
  checklists/core-cast.md            # NEW gate-checklist, prefix CA, [G4] items CA-01..CA-05
  schemas/character.md               # + optional facet fields, ## Voice, ## Snapshot history body sections
  schemas/snapshot.md                # + ## Knows / doesn't know; folder rule; same new optional fields
  schemas/session.md                 # + characters (links) for multi-character interviews
  schemas/state.md                   # + open_questions (int, optional)  [if chosen]
  schemas/query.md                   # NEW type `query` for queries/as-of.md  [recommended]
  schemas/_fields.md                 # register new fields
  schemas/filenames.md               # snapshot folder; dashboard.base + queries/as-of.md as fixed names
  skeleton/SKELETON.md               # + queries folder, dashboard.base, queries/as-of.md blocks
  templates/character.md             # NEW Templater template (only Templater syntax in the vault)
scripts/
  lib/cast.mjs                       # NEW pure: snapshotFileName, parseSnapshotName, resolveAsOf, headSync, mirrors, castHints
  canon-query.mjs                    # + snapshot-name, as-of, cast subcommands
  lib/readiness.mjs, readiness.mjs   # default gates G1-G4; G4 HINT lines
  guard-snapshot.mjs                 # OPTIONAL PreToolUse write-once guard (see Pattern 6)
  test/cast.test.mjs                 # NEW
  test/templates.test.mjs            # NEW (or inside skeleton.test.mjs)
.claude/skills/pfs/skills/
  snapshot/SKILL.md                  # replace stub
  interview/SKILL.md                 # replace stub (+ interview/grounding.md if long)
  promote/cast.md                    # NEW sub-file: head + baseline, mirrors, draft-sheet promotion
  promote/SKILL.md, direct.md        # link cast.md (stay < 150 lines)
  status/SKILL.md                    # G1-G4 report, hints
  new-series/SKILL.md                # new files in step 6 list
.claude/rules/pfs-core.md            # router rows -> now (< 200 lines)
.obsidian/plugins/dataview/data.json # NEW {"enableDataviewJs": true}, tracked
series/<slug>/
  dashboard.base
  queries/as-of.md
  cast/<Name>/<Name>.md
  cast/<Name>/snapshots/<char-slug>_y<YYYY>d<DDD>_b<BB>c<CCC>_<track>[_r<N>].md
```

### Pattern 1: Snapshot location and names
**What:** Snapshots live in `series/<slug>/cast/<Name>/snapshots/`, as planned in `.planning/research/ARCHITECTURE.md`. `filenames.md` gives only the basename pattern today, so add the folder rule. Build names with a tested helper, never by hand. `char-slug` is the head sheet's basename, lowercased, with non-alphanumerics turned into `-`. Negative years are written `yn<YYYY>`. `t_day` is padded to 3 digits, book to 2, chapter to 3, and `_r<N>` is added for revisions.
**Why:** The folder-per-character layout keeps backlinks and the file tree readable. The as-of query and the dashboard filter `file.inFolder("series/<slug>/cast")` plus `type == "snapshot"`.

### Pattern 2: Promote writes head sheet + baseline together (`promote/cast.md`)
- Trigger: an accepted proposal that creates a character (session `Covers:` may list CA-* IDs). It also applies to `/pfs:promote --direct make <Name> canon` for a `status: draft` sheet the author made from the Templater template, which is the only way a template-created sheet becomes canon (D-01).
- One decision, `affects: ["[[<Name>]]", "[[<baseline basename>]]"]`. The confirmation list shows both files, plus any mirror lines (D-25) for the other characters' head sheets, each marked "mirror, can decline".
- Baseline at story start (D-04): `book: 1, chapter: 0, story_sort: 1000, precision: book`. `t_*` comes from `canon-query date` on the story-open year (CW-15), or from the first appearance for late entrants.
- Head sheet: `as_of: "[[<baseline basename>]]"`, `t_sort` = the baseline's `t_sort`, and `sources` gets the decision.
- `sheet_detail: line` gets no baseline unless the author asks (D-07).
- Mirrors write only head sheets, never snapshots (write-once). A mirror change is part of the same decision: `affects` lists the mirrored sheet, and its `sources` gets the decision.

### Pattern 3: `/pfs:snapshot <character>` flow (D-05)
1. Resolve the head sheet. If none exists, refuse and point to the dialogue + promote path (D-01).
2. Ask for the point: in-world date (run `canon-query date`), book/chapter, precision, and track.
3. Load the latest prior snapshot with `canon-query as-of --character <Name> --t-sort <n> --track <canon|planned>`, and show it.
4. Ask what changed. Show the full delta (frontmatter keys and body table rows) and the filename from `canon-query snapshot-name ...`.
5. Run a collision check (`check-name`). If the file exists and the track is baseline/actual, refuse; a correction is `_rN` + `supersedes`. If the track is planned, the next revision is `_r<max+1>` and `supersedes` points to the previous one.
6. Get ONE confirmation, then write a direct decision (`area: cast`, `affects` = snapshot + head sheet when it moves), the snapshot (`sources` = decision), and, for baseline/actual only, the head sheet sync.
7. Head sync rule (D-02): move the head only if the new snapshot is the newest non-superseded baseline/actual by `t_sort` (tie-break: actual > baseline, then higher `revision`). A backfilled earlier actual does not move the head.
8. Append the snapshot link to the head sheet's `## Snapshot history` list (plain Markdown; it works without plugins).
9. Run the impact pass only for downstream notes other than this character's own snapshots (see Pitfall 7). Then update STATE bookkeeping and offer a commit.

### Pattern 4: Head-sheet sync as a helper check, not only skill text
`canon-query cast --series <slug> [--json]` (pure logic in `lib/cast.mjs`) reports one line per finding:
- `SYNC <Name>: as_of -> X but newest baseline/actual is Y` (D-02 drift)
- `SYNC <Name>: realm_tier 3 != as_of snapshot 4`, comparing only the "snapshot-owned" power and identity keys (`realm`, `realm_tier`, `realm_stage`, `realm_stage_label`, `t_*`, `level`, `path`, `stat_*`, facet power fields)
- `BASELINE <Name>: full sheet has no canon baseline` (hint for CA-05)
- `MIRROR A -> B (allies) has no B -> A` (INFO, never an error, D-25)
- `COUNT full=N line=M non-mc-full=K factions-with-cast=F/T` (hints only, D-17)

The snapshot skill runs it after writing, and `/pfs:status` shows the BASELINE/COUNT lines under G4.

### Pattern 5: Interview grounding (D-08 to D-14)
- Load: the named snapshot (default the head's `as_of`) and its `## Knows / doesn't know` section if present (it overrides inference). Then the tone's `## Interview voice`, the head's `## Voice` and `## Wants, wounds and goals`, and `canon-query as-of --t-sort <snapshot t_sort>` for the other characters' states at that moment.
- Recommended "plausibly knows" tiers:
  - Common knowledge (no reason needed): their home region's geography, the public structure of their own faction, the realm ladder names up to their tier and roughly one above, public history with `t_sort` ≤ the snapshot, and their own relationships.
  - Needs an in-world reason (a relationship, faction membership, being present, or rank): other factions' internals, tiers far above their own, the system ceiling/origin (CP-03 and system-origin notes), and other characters' secrets.
  - Never (meta): `power_rating`, decisions, checklists, session content, parking notes, `stat_*` numbers the fiction does not show, and any canon with `t_sort` > the snapshot.
  - Notes without `t_sort` are timeless background, filtered by the tiers above.
- OOC handling: `((...))` or an `OOC:` line gets an answer in the editor voice. "end interview" closes the session. The only self-initiated break is a one-line canon contradiction flag.
- Session note: `mode: interview|roleplay`, `character`, `snapshot`, `t_sort`, and `characters` for ensembles. Any new fact becomes a `### P<n>` proposal with `Ruling: open`, appended in the same turn.
- Refusals: parked heroine concepts (a Phase 6 audition), and characters with no head sheet.

### Pattern 6: Write-once enforcement (recommended, needs planner/author sign-off)
Skill text alone ("never rewrite") does not satisfy SC2's "cannot be rewritten". A small PreToolUse hook (`matcher: "Write|Edit|MultiEdit"`, exec form `node scripts/guard-snapshot.mjs`) reads stdin `tool_input.file_path`. If the target already exists, sits under `series/*/cast/*/snapshots/`, and has frontmatter `track: baseline|actual`, it prints `{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"write-once snapshot; write a _rN correction with supersedes"}}` and exits 0. Otherwise it stays silent. This is consistent with "lint never blocks", because it is a separate guard, not the lint. Since nothing ever flags baseline/actual snapshots (`findImpact` lists them as non-flaggable), no legitimate edit is blocked. Note that ROADMAP defers the general `author_locked` hook to v2. This is narrower, but confirm it with the author.

### Pattern 7: Dashboard `.base` (D-20, D-21)
Views (one global filter `file.inFolder("series/{{slug}}")`):
1. **Cast by tier:** `type == "character"`, groupBy `note.realm_tier` DESC, order `file.name, role, sheet_detail, realm, realm_stage_label, faction, as_of, t_label`.
2. **Latest snapshots:** the same character filter with `as_of` and `t_label` columns, sorted by `t_sort` DESC. Because D-02 keeps `as_of` current, this is the true "latest canon snapshot" without per-group math in Bases.
3. **Snapshot archive:** `type == "snapshot"`, groupBy `note.character`, sorted by `t_sort` DESC then `revision` DESC, columns `track, status, t_label, book, chapter, realm, realm_tier, supersedes`.
4. **Relationships:** characters with columns `faction, organization, affiliations, allies, rivals, enemies, mentors, family, bonds`.
5. **Gates and open questions:** `file.name == "STATE"`, columns `phase, gate_g1..gate_g6, open_questions, last_decision`.

### Anti-Patterns to Avoid
- **Vault-wide `type == "character"` queries:** the Templater template in `_studio/templates/` carries `type: character` and would show up. Always scope to `series/<slug>`.
- **Excluding superseded snapshots by `status`:** write-once snapshots never get their status changed. Exclude anything whose path appears in another snapshot's `supersedes`.
- **Changing power fields on a head sheet through `promote --direct`** when the character has snapshots: that breaks D-02. Redirect to `/pfs:snapshot`. Relationship, wants and voice changes via promote are fine (the sync check ignores them).
- **Template creating `status: canon`:** only promote makes canon (D-01). The template writes `status: draft`.
- **A snapshot template or Claude writing snapshots outside `/pfs:snapshot`** (deferred and declined).

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---|---|---|---|
| `t_sort` from a date | Mental arithmetic in skill text | `node scripts/canon-query.mjs date --series <slug> ...` | Custom calendars, intercalary days, negative years |
| Snapshot filename | Claude formatting padding by hand | New `canon-query snapshot-name` (lib `cast.mjs`, unit-tested) | `yn` negative years, padding, `_rN` numbering |
| Latest-per-character | Claude scanning snapshot files in chat | `canon-query as-of` (same algorithm as the DataviewJS block) | Supersedes chains, track rules, tie-breaks |
| Decision IDs | Counting files | `canon-query next-id` | Existing |
| Name collisions | Manual Glob | `canon-query check-name(s)` | Existing; basenames must be unique |
| Frontmatter parsing in Node | Regex | `readNote` / `yaml` | Existing |
| Templater folder creation | `tp.file.create_new` gymnastics | `await tp.file.move("series/<slug>/cast/<Name>/<Name>")` | 2.27.0 source creates missing folders (`vault.createFolder`) |
| types.json | Hand edit | `node scripts/sync-types.mjs` with Obsidian closed, `--check` in CI | Existing |

**Key insight:** every rule that Claude could get subtly wrong in prose (padding, supersedes chains, tie-breaks, sync drift) should live in `lib/cast.mjs` with tests, and the skills should call it.

## Common Pitfalls

### Pitfall 1: DataviewJS is disabled, so the as-of query silently shows a code block
**What goes wrong:** The query note renders as raw code.
**Why:** Dataview 0.5.68 ships with `enableDataviewJs: false` and `enableInlineDataviewJs: false` (grep of `.obsidian/plugins/dataview/main.js`), and `.obsidian/plugins/dataview/data.json` does not exist. Settings load as `Object.assign(DEFAULT_SETTINGS, loadData() ?? {})`, so a partial file works.
**How to avoid:** Write a tracked `.obsidian/plugins/dataview/data.json` with `{"enableDataviewJs": true}` while Obsidian is closed (the sync-types pattern; Obsidian rewrites plugin data on save), or have the author toggle Settings → Dataview → "Enable JavaScript Queries". Add a check-foundation `obsidian` check that only tests that key, because Dataview later writes the full settings object. The query note body should also explain the plain-text fallback (`canon-query as-of`).
**Warning signs:** UAT shows a code fence.

### Pitfall 2: Prefix `CC` collides with `progression.custom-cultivation`
**What goes wrong:** With that facet declared, `loadGateItems` loads studio checklists first, keeps `CC-01..05` from core-cast, and drops the facet's `CC-*` items with `WARN duplicate checklist ID`.
**How to avoid:** Use `CA` (unused; checked against all 19 existing prefixes: CC CF CP CR CW DC GR HM IN LC RN SE SM SS SU SW SX TC). Add a test that studio checklist prefixes and IDs are disjoint from facet prefixes. The existing uniqueness test in `facets.test.mjs` only scans facet checklists.

### Pitfall 3: Facet sheet-fields are not yet allowed on character/snapshot
**What goes wrong:** A harem heroine sheet with `bond_stage_rank`, or a cultivation sheet with `spirit_root`, gets "key is not part of the character schema" findings.
**Found (scratch script over all `sheet-fields.md`):** `bond_stage`, `bond_stage_rank` (harem, gacha) are registered but not in the character optional list. These "Proposed for Phase 5" fields are not registered at all: `spirit_root` (cultivation-realms), `profession_rank` (crafting), `digestion` (custom-cultivation), `floor` (tower-climb, int), `element` (gacha), `corruption` (eldritch). Gacha also uses `grade`/`grade_tier` for unit rarity. (`grade`, `grade_tier`, `technique_kind`, `realm_stage_count` belong to technique, item and realm notes and do not need adding.)
**How to avoid:** Register these fields in `_fields.md`, add them to the `character` and `snapshot` optional lists, run `sync-types`, and replace each facet's "Proposed for Phase 5" section with the real field rows. Keep `schema_version: 1` (only optional keys added, and no character or snapshot notes exist yet).

### Pitfall 4: Hard-coded counts in tests and foundation checks
`skeleton.test.mjs` asserts exactly 6 folders and 3 `series-file` targets. `check-foundation.mjs:469` asserts exactly 3 `````md series-file` blocks. `schemas.test.mjs` asserts 21 types (lines 195-288). `check-foundation` asserts the exact permissions list. The skeleton parser regex only matches `````md series-file`, so a `.base` body needs a recognised info string. Recommended: keep `````md series-file dashboard.base` (the fence language is only a label) so one regex keeps working, or update both the skill text and the regex together.

### Pitfall 5: Superseded write-once snapshots stay `status: canon`
A `_r2` correction of a baseline leaves the original untouched (write-once). The as-of algorithm must build `superseded = new Set(snaps.map(s => s.supersedes?.path))` and drop those, in both Node and DataviewJS.

### Pitfall 6: Dataview links vs strings
Dataview canonicalizes resolved frontmatter links to the full path with extension (source: `PageMetadata.canonicalize(parsed, link => link.withPath(realPath.path))`). `p.character.path === head.file.path` therefore works for resolved links, while unresolved links keep the raw text. Key groups on `l?.path ?? String(l)`, and never on `String(link)` (that gives the `[[...]]` display form; ARCHITECTURE.md's sample does this). Folder sources need inner quotes: `dv.pages('"series/x/cast"')`. `dv.current()` can be undefined right after creation, so guard it.

### Pitfall 7: Impact-pass noise from head-sheet sync
Every planned snapshot links to its head sheet through `character`, so running the impact pass after a D-02 head move would flag all of them with `needs_review`. Rule: after a head-sheet sync, flag only planned snapshots with `t_sort` > the new snapshot's `t_sort` (their plan may be invalidated), plus the non-cast notes that link to the character. Baseline/actual snapshots are already never flagged.

### Pitfall 8: Basename uniqueness for new fixed files
`dashboard.base` and `queries/as-of.md` repeat in every series. Add them to the "Fixed per-series names" list in `filenames.md` (link by path). `walkMarkdown` ignores `.base`. `as-of.md` is in lint scope unless it is excluded or typed. Recommended: a typed `query` note (schema `query.md`, `statuses: [draft]`), so its input fields are linted and its type is known.

### Pitfall 9: Session schema has a singular `character`
D-13 ensemble interviews need `characters` (already registered as `links`, but not in the session optional list). Add it.

### Pitfall 10: Templater output format
Templater runs `<%* ... -%>` blocks; `-%>` trims the following newline, so a leading execution block must use it for the file to start with `---`. `tp.system.prompt` returns a string or `null` on cancel (`throw_on_cancel` defaults to false), so the template should pass `throw_on_cancel: true` for required values. Integers written unquoted (`realm_tier: <% tier %>`) become YAML ints. The template must compute `t_sort = year*1000 + day` (the lint checks the derivation). `ignore_folders_on_creation` only stops automatic triggers; manual "Create new note from template" still works in `series/`.

### Pitfall 11: Calendar missing when the first character is promoted
The baseline needs `t_*`. If no calendar note exists (CW-14 open), `canon-query date` cannot run. Recommended: warn (principle 3, as in other planning-adjacent work), and let the author give integer year/day directly, with `t_label: "Year N (no calendar yet)"`. Record the override.

## Code Examples

### As-of DataviewJS block (for `queries/as-of.md`; plain JS after `.array()`)
```js
// Source: Dataview 0.5.68 API (dv.current, dv.pages, DataArray.array, dv.table, dv.paragraph), verified in installed main.js
const q = dv.current();
if (!q || typeof q.query_year !== 'number') { dv.paragraph('Set query_year in Properties.'); }
else {
  const dir = q.file.folder.replace(/\/queries$/, '');          // series/<slug>
  const cutoff = q.query_year * 1000 + (typeof q.query_day === 'number' ? q.query_day : 999);
  const planned = q.query_track === 'planned';
  const tracks = planned ? ['baseline', 'planned'] : ['baseline', 'actual'];
  const key = (l) => (l && l.path) ? l.path : String(l ?? '');
  const pages = dv.pages(`"${dir}/cast"`).array();
  const snaps = pages.filter((p) => p.type === 'snapshot' && tracks.includes(p.track)
    && typeof p.t_sort === 'number' && !['rejected', 'superseded'].includes(p.status)
    && (planned || p.status === 'canon'));
  const gone = new Set(snaps.map((s) => s.supersedes && s.supersedes.path).filter(Boolean));
  const rank = (s) => (s.track === 'baseline' ? 0 : 1) * 1000 + (s.revision ?? 1);
  const best = new Map();
  for (const s of snaps) {
    if (gone.has(s.file.path) || s.t_sort > cutoff) continue;
    const k = key(s.character); const b = best.get(k);
    if (!b || s.t_sort > b.t_sort || (s.t_sort === b.t_sort && rank(s) > rank(b))) best.set(k, s);
  }
  const rows = [];
  for (const c of pages.filter((p) => p.type === 'character')) {
    const s = best.get(c.file.path);
    const src = s ?? (typeof c.t_sort === 'number' && c.t_sort <= cutoff ? c : null);   // D-07 fallback: head sheet
    if (!src) continue;
    if (typeof q.query_realm_tier === 'number' && src.realm_tier !== q.query_realm_tier) continue;
    rows.push([c.file.link, src.realm, src.realm_tier, src.t_label, s ? s.file.link : '(head sheet)']);
  }
  rows.sort((a, b) => b[2] - a[2]);
  dv.table(['Character', 'Realm', 'Tier', 'As of', 'Source'], rows);
}
```
Mock test: extract the block from the skeleton body, run `new Function('dv', src)(mockDv)`, where `mockDv.pages()` returns `{ array: () => fixtures }` and `table`/`paragraph` record their calls. Fixture links are `{ path: 'series/demo/cast/A/A.md' }`. Mirror the same algorithm in `lib/cast.mjs#resolveAsOf`, and test both against the same fixtures so they cannot drift.

### Dashboard `.base` skeleton body
```yaml
# Source: obsidian.md/help/bases/syntax (filters/views/groupBy/order) + kepano/obsidian-skills obsidian-bases (sort list, uppercase direction)
filters:
  and:
    - file.inFolder("series/{{slug}}")
views:
  - type: table
    name: Cast by tier
    filters:
      and:
        - 'type == "character"'
    groupBy:
      property: note.realm_tier
      direction: DESC
    order: [file.name, role, sheet_detail, realm, realm_stage_label, faction, as_of, t_label]
  - type: table
    name: Snapshot archive
    filters:
      and:
        - 'type == "snapshot"'
    groupBy:
      property: note.character
      direction: ASC
    sort:
      - property: t_sort
        direction: DESC
    order: [file.name, track, status, t_label, book, chapter, realm, realm_tier, revision, supersedes]
  - type: table
    name: Gates and open questions
    filters:
      and:
        - 'type == "state"'
    order: [file.name, phase, gate_g1, gate_g2, gate_g3, gate_g4, gate_g5, gate_g6, open_questions, last_decision]
```
The test should parse it with `yaml` after substitution and assert the view names. Rendering is verified manually in UAT.

### core-cast.md item shape
```markdown
- [ ] CA-01 [G4] Every non-MC full-sheet character states a want and a goal that make sense without the MC.
- [ ] CA-02 [G4] A non-MC figure stands at or near the top of the ladder with an agenda of their own.
- [ ] CA-03 [G4] Each major faction has at least one named character who acts for it.
- [ ] CA-04 [G4] Relationships run between non-MC characters, not only to the MC.
- [ ] CA-05 [G4] Every full-sheet character has a canon baseline snapshot.
```

### Templater character template (head; Templater syntax allowed only here)
```
<%*
const name = await tp.system.prompt("Character name (ASCII file name)", "", true);
const detail = await tp.system.suggester(["Full sheet", "Stat line"], ["full", "line"], true);
const role = await tp.system.suggester(["mc","heroine","rival","mentor","villain","supporting","minor"], ["mc","heroine","rival","mentor","villain","supporting","minor"], true);
const slug = tp.file.folder(true).split("/")[1];
const year = Number(await tp.system.prompt("In-world year", "1", true));
const day = Number(await tp.system.prompt("Day of year (0-based)", "0", true));
await tp.file.move(`series/${slug}/cast/${name}/${name}`);
-%>
---
type: character
status: draft
...
```
(`tp.file.move` creates folders: verified in the 2.27.0 source, `getAbstractFileByPath(s) || await vault.createFolder(s)`.)

## State of the Art

| Old approach | Current approach | When changed | Impact |
|---|---|---|---|
| Per-series `DASHBOARD.md` with Dataview DQL (ARCHITECTURE.md) | `dashboard.base` (D-20) + DataviewJS only for as-of | Phase 5 context | `DASHBOARD.md` stays a reserved, lint-excluded name; unused for now |
| `groupBy(p => String(p.character))` sample | Group by resolved `link.path` | Verified now | The sample would group by display text |
| `help.obsidian.md/bases/*` | `obsidian.md/help/bases/*` (301 redirect) | 2026 | Cite the new URLs |

Dataview has not had a feature release since 0.5.70 (2025-04; the vault runs 0.5.68). It works, but it is stagnant, so keep the DataviewJS usage minimal (one block).

## Open Questions

1. **Write-once guard hook (Pattern 6).** It is not in the CONTEXT decisions. It is the only mechanism that makes "cannot be rewritten" true rather than a rule of conduct. Recommendation: include it as a plan task, and have the author confirm it at plan review.
2. **How CA-05 gets covered.** D-17 says coverage comes only from `covers`. Recommendation: `/pfs:status` shows the `BASELINE` hint lines. The author covers CA-05 through promote (`covers` on any canon head sheet whose acceptance completes it) once the hints show no missing baselines. Do not auto-derive coverage.
3. **`open_questions` integer vs embed.** Recommendation: add an optional `open_questions` int to STATE, maintained in promote's STATE bookkeeping line. Have `canon-query summary` (or `cast`) print a `DRIFT` line when it differs from the body count.
4. **Planned-mode semantics for the as-of query.** Recommendation: planned mode = baseline ∪ planned (the plan's trajectory), canon mode = baseline ∪ actual. Document this in the query note body.
5. **Query note field names.** Recommendation: `query_year`, `query_day`, `query_realm_tier`, `query_track` (`canon|planned`), so that `realm_tier` filters in Bases never match query notes. D-22's `as_of_year` is given only as an example.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|---|---|---|---|---|
| Node.js | helpers, tests | ✓ | 24.6.0 | — |
| `yaml` | helpers | ✓ | 2.9.1 | — |
| Obsidian | Bases dashboard, UAT | ✓ (installed, not running now) | 1.15.1 | Plain notes + `canon-query` |
| Bases core plugin | CHR-06 | ✓ enabled | core | — |
| Dataview | CHR-07 | ✓ installed | 0.5.68 | `canon-query as-of` |
| DataviewJS setting | CHR-07 | ✗ (default off, no data.json) | — | Write data.json with Obsidian closed, or author toggle |
| Templater | CHR-09 | ✓ | 2.27.0 (safe settings checked by foundation) | Claude path (dialogue + promote) |

**Missing dependencies with no fallback:** none.
**Missing with fallback:** the DataviewJS setting. Enable it as a plan task, run while Obsidian is closed.

## Validation Architecture

### Test Framework
| Property | Value |
|---|---|
| Framework | `node:test` + `node:assert/strict` (Node 24.6.0) |
| Config file | none; `package.json` `"test": "node --test \"scripts/test/*.test.mjs\""` |
| Quick run command | `node --test scripts/test/<touched>.test.mjs` plus `node scripts/check-foundation.mjs --only <group>` |
| Full suite command | `npm test && node scripts/check-foundation.mjs && node scripts/sync-types.mjs --check` |
| Current baseline | 315 tests pass in about 2.4s; check-foundation 181 PASS, 0 FAIL |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|---|---|---|---|---|
| CHR-01 | New facet fields registered and allowed on character/snapshot; lint accepts a facet-correct full sheet and line sheet (inline fixtures) | unit | `node --test scripts/test/schemas.test.mjs scripts/test/frontmatter.test.mjs` | ✅ update |
| CHR-02 | `snapshotFileName` padding, `yn` years, `_rN`; parse round-trip; `canon-query snapshot-name` CLI | unit + CLI | `node --test scripts/test/cast.test.mjs` | ❌ W0 |
| CHR-03 | `resolveAsOf` excludes superseded (status still canon), highest revision wins, planned vs canon tracks; guard hook denies Write/Edit on existing baseline/actual, allows new `_rN` and planned | unit + hook | `node --test scripts/test/cast.test.mjs scripts/test/hook.test.mjs` | ❌ W0 / ✅ update |
| CHR-04 | `headSync` reports as_of drift and power-key mismatch, ignores relationship keys; a backfilled older actual does not move the head | unit | `node --test scripts/test/cast.test.mjs` | ❌ W0 |
| CHR-05 | Mirror report (INFO) for one-sided links; faction coverage hint | unit | `node --test scripts/test/cast.test.mjs` | ❌ W0 |
| CHR-06 | Skeleton has `dashboard.base`, which parses as YAML with the 4-5 named views; STATE `open_questions` registered | unit | `node --test scripts/test/skeleton.test.mjs` | ✅ update |
| CHR-07 | DataviewJS block extracted from the skeleton runs against a mock `dv` and matches `resolveAsOf` on shared fixtures; data.json enables JS | unit + structural | `node --test scripts/test/skeleton.test.mjs` / `node scripts/check-foundation.mjs --only obsidian` | ✅ update |
| CHR-08 | Interview skill exists (not a stub), mentions `((`, `OOC:`, "end interview", `## Knows / doesn't know`; session schema has `characters` | structural | `node scripts/check-foundation.mjs --only cast` | ❌ W0 (new group) |
| CHR-09 | Template rendered with sample values (Templater tags substituted) lints clean as `character`, with all schema body sections | unit | `node --test scripts/test/templates.test.mjs` | ❌ W0 |
| CHR-10 | core-cast.md: prefix CA, sequential IDs, all `[G4]`; studio and facet prefixes disjoint; readiness default G1-G4; G4 rollup with facet items; HINT lines | unit + CLI | `node --test scripts/test/readiness.test.mjs scripts/test/facets.test.mjs` | ✅ update |
| all | pfs-core < 200 lines with router rows "now"; promote < 150; status mentions G4; harness purity (no real slug) | structural | `node scripts/check-foundation.mjs --only rules,canon,cast` | partial |

### Sampling Rate
- **Per task commit:** the quick run command for the touched test file and foundation group
- **Per wave merge:** `npm test && node scripts/check-foundation.mjs`
- **Phase gate:** full suite green plus `sync-types --check`, then manual UAT on a throwaway `uat-*` series (as in Phase 4)

### Wave 0 Gaps
- [ ] `scripts/test/cast.test.mjs`: CHR-02..05 (lib `cast.mjs` + CLI subcommands)
- [ ] `scripts/test/templates.test.mjs`: CHR-09
- [ ] `scripts/test/skeleton.test.mjs`: update the 6-folder and 3-file assertions; add the dashboard YAML parse and the mock-dv run
- [ ] `scripts/test/schemas.test.mjs`: 21 -> 22 types if `query` is added; new fields
- [ ] `scripts/test/readiness.test.mjs` / `facets.test.mjs`: G4 default, CA prefix disjointness
- [ ] `scripts/test/hook.test.mjs`: guard hook (if adopted)
- [ ] `scripts/check-foundation.mjs`: new `cast` group; skeleton block count; dataview data.json check; settings hooks check if the guard is added
- No framework install is needed.

### Manual-Only Verifications
| Behavior | Req | Why Manual | Instructions |
|---|---|---|---|
| Dashboard renders all views, grouping by tier | CHR-06 | Obsidian UI | Open `series/uat-*/dashboard.base` after promoting 2-3 characters |
| As-of note answers "tier X as of Year N" | CHR-07 | Obsidian runtime | Edit `query_year`/`query_realm_tier` in Properties; compare with `canon-query as-of` |
| Template creates `cast/<Name>/<Name>.md`, lint-clean on Read | CHR-09 | Templater runtime | Create a note from the template in `series/uat-*/cast` |
| Interview stays in-snapshot, OOC works, proposals logged | CHR-08 | LLM behavior | Ask about an event after the snapshot `t_sort`; use `((...))`; say "end interview" |
| Snapshot diff dialogue, single confirmation, head moves only for baseline/actual | CHR-02/04 | LLM behavior | `/pfs:snapshot <Name>` once for planned and once for actual |

## Sources

### Primary (HIGH confidence)
- Installed `.obsidian/plugins/dataview/main.js` (0.5.68): `DataArrayImpl.where/sort/groupBy/first/array`, `DEFAULT_SETTINGS enableDataviewJs: false`, `Object.assign(DEFAULT_SETTINGS, loadData())`, link canonicalization in `finish()`
- Installed `.obsidian/plugins/templater-obsidian/main.js` (2.27.0): `generate_move` creates missing folders; `data.json` settings
- Project code: `scripts/lib/readiness.mjs`, `frontmatter.mjs`, `schemas.mjs`, `canon.mjs`, `check-foundation.mjs`, the tests, `_studio/schemas/*`, facet `sheet-fields.md`/`checklist.md`/`MODULE.md`
- https://obsidian.md/help/bases/syntax: top-level keys, views, groupBy, `this`
- https://obsidian.md/help/bases/functions: `file.inFolder`, `link.asFile`, `file.hasLink`, list functions
- https://code.claude.com/docs/en/hooks: PreToolUse deny JSON, exec form with `args`
- https://silentvoid13.github.io/Templater/ (file and system modules): `tp.file.move`, `tp.system.prompt/suggester`, `throw_on_cancel`

### Secondary (MEDIUM confidence)
- https://raw.githubusercontent.com/kepano/obsidian-skills/main/plugins/obsidian/skills/obsidian-bases/SKILL.md: `sort` list syntax, uppercase direction, `note.` prefix in `properties`, embed `![[X.base#View]]`

### Tertiary (LOW confidence; verify in UAT)
- Whether Bases `groupBy: note.character` groups link values cleanly (shows link text) on 1.15.1
- Whether `file.hasLink(this.file)` counts frontmatter-only links (only relevant if an inline base on the head sheet is used; the plain `## Snapshot history` list is the recommended primary)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH (versions read from manifests and the asar file name)
- Architecture: HIGH for the code integration points; MEDIUM for the interview knowledge tiers (design judgement)
- Pitfalls: HIGH (each reproduced from code: prefix collision, defaults, schema gaps, hard-coded counts)
- Bases syntax: MEDIUM-HIGH (official docs plus the Obsidian CEO's skill; rendering needs UAT)

**Research date:** 2026-12-12
**Valid until:** 2027-01-12 (stable; Bases is the fastest-moving part)
