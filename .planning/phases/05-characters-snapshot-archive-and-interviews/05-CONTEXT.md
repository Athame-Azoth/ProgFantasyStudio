# Phase 5: Characters, Snapshot Archive, and Interviews - Context

**Gathered:** 2026-12-12
**Status:** Ready for planning

<domain>
## Phase Boundary

This phase makes every character a statted RPG entity with an immutable, queryable history, and lets the author talk to any character as of a point in that history. It delivers:

- canon head sheets for the cast, built through dialogue and promote
- `/pfs:snapshot`, which freezes a character on three axes: in-world time, book/chapter and track
- flat relationship fields that can be queried
- a per-series Bases dashboard
- a DataviewJS as-of query
- `/pfs:interview`, grounded in a snapshot, with interview and roleplay modes
- a Templater character template
- the G4 Cast gate, reported in `/pfs:status`

Out of scope: heroine auditions and the heroine workflow (Phase 6), MC derivation (Phase 6), planned snapshots generated from outline milestones (Phase 7), and `snapshot-diff.mjs` / `validate.mjs` (Phase 8).

</domain>

<decisions>
## Implementation Decisions

### Character creation and canon path (CHR-01, CHR-02, CHR-03, CHR-04)
- **D-01:** **A character is created through dialogue, then promote.** Claude builds the character with the author in a logged session (numbered proposals, per Phase 2 D-01). `/pfs:promote` writes the canon head sheet in `cast/` and its baseline snapshot together, with `sources` backlinks. No other path creates canon cast notes. The router's "make a character" therefore means a brainstorm/session followed by promote. `/pfs:snapshot` is for freezing states, not for creating characters.
- **D-02:** **The head sheet follows the latest baseline or actual snapshot.** When a baseline or actual snapshot is written, the head sheet's frontmatter and body tables update to match the newest baseline/actual snapshot by `t_sort`, and `as_of` points to it. Planned snapshots never move the head sheet.
- **D-03:** **Snapshot status ladder:** baseline and actual snapshots are `status: canon` and write-once. Planned snapshots stay `status: proposed` (or `draft`), because they are intentions, not facts. They become binding only when an actual snapshot `realizes` them. Corrections to write-once snapshots follow the existing `_rN` + `supersedes` rule in `_studio/schemas/snapshot.md`.
- **D-04:** **The baseline sits at story start.** It is the state at the series' story start (Book 1, chapter 0, `precision: book`). A character who enters later gets their baseline at their first appearance.
- **D-05:** **`/pfs:snapshot <character>` is a diff dialogue, then a write.** The author names the point (in-world time, book/chapter, track). Claude starts from the latest prior snapshot of that character, asks what changed, and shows the full delta. After one confirmation it writes the snapshot plus a short direct `D-####` decision (the same pattern as `/pfs:promote --direct`, Phase 2 D-08). For baseline/actual it also moves the head sheet (D-02). Planned revisions get `revision: N`, the `_rN` suffix and `supersedes`.
- **D-06:** **Actual snapshots are allowed in v1 and declared by the author.** The author can record an actual snapshot whenever they say the text shows it (their own drafts). Nothing verifies it against prose in v1.
- **D-07:** **Snapshots are optional for minor cast** (`sheet_detail: line`). They get a baseline only on request. As-of queries fall back to the head sheet, or skip characters with no snapshot. The planner decides which and documents it in the query note.

### Interview and roleplay (CHR-08)
- **D-08:** **Knowledge comes from the snapshot plus time-filtered canon.** In character, Claude knows the snapshot, plus the canon notes the character would plausibly know with `t_sort` ≤ the snapshot's `t_sort`. Each snapshot gets an optional body section, `## Knows / doesn't know`, for secrets and blind spots. When it is present it overrides the inference. Add the section to the snapshot schema's body sections. Claude never reveals canon from after the snapshot while in character.
- **D-09:** **Stepping out of character:** a line wrapped in `(( ))` or starting with `OOC:` gets an out-of-character answer in the editor voice. "end interview" closes the session. Claude does not break character on its own, except to flag a contradiction with canon.
- **D-10:** **Output is a session note plus proposals, non-canon by default.** Each interview is logged in `sessions/<date>-interview-<char>.md` (or `-roleplay-`) as a summary plus the author's words verbatim, with the character's key lines quoted. Any new fact the character reveals (a backstory detail, a wound, a relationship) becomes a numbered `### P<n>` proposal the author can promote. This follows the Phase 2 session grammar in `_studio/schemas/session.md`.
- **D-11:** **Grounding requirements:** a character with a snapshot is interviewed as of a named snapshot (the default is the head sheet's `as_of`). A character with only a head sheet can be interviewed as of its `t_sort`, with a one-line warning. Parked heroine concepts cannot be interviewed here; that is the Phase 6 audition.
- **D-12:** **There are two modes in one command:** `/pfs:interview <char>` (Q&A: the author asks, the character answers) and `/pfs:interview <char> --roleplay` (a scene: the author plays someone, such as another character, an OC or themselves, in a situation the author sets). Both use the same grounding rules. The command count stays at 8.
- **D-13:** **Multi-character sessions are allowed.** Each character is filtered by their own snapshot, so A does not know B's secrets. This matches the tone files' existing "ensemble interview" dialogue mode.
- **D-14:** **Voice** comes from the series tone's `## Interview voice` lever plus the character's sheet (wants, wounds, personality). The head sheet can carry an optional `## Voice` section for speech quirks. No anti-slop or voice rules are written now (principle 8).

### G4 Cast gate (CHR-10)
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

### Dashboard, as-of query, templates and relationships (CHR-05, CHR-06, CHR-07, CHR-09)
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

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Schemas (already settled; extend, do not redesign)
- `_studio/schemas/character.md`: head sheet fields, full/line detail (Phase 1 D-09), body tables, `as_of`, relationship lists
- `_studio/schemas/snapshot.md`: three axes, write-once/revision rules, filename pattern, body sections (add `## Knows / doesn't know`)
- `_studio/schemas/heroine.md`: heroine concept note (Phase 6 scope; read for boundaries only)
- `_studio/schemas/_fields.md`: field registry (types, `status` ladder, `covers`)
- `_studio/schemas/filenames.md`: snapshot filename rule, ASCII names
- `_studio/schemas/session.md`: session note and proposal grammar for interview logs
- `_studio/schemas/state.md`: gate fields, `## Open questions` format
- `_studio/schemas/gate-checklist.md`: studio checklist format for `core-cast.md`
- `_studio/schemas/decision.md`: direct decisions written by `/pfs:snapshot`

### Gates and checklists
- `_studio/checklists/core-world.md`: model for `core-cast.md`
- `_studio/facets/*/checklist.md`: existing `[G4]` items (relationship.harem HM-*, relationship.gacha-roster GR-*, relationship.none RN-*, progression.dungeon-core DC-09)
- `_studio/facets/*/sheet-fields.md`: per-facet sheet fields the character sheet draws on
- `scripts/lib/readiness.mjs`, `scripts/readiness.mjs`: gate engine to extend to G4
- `.claude/skills/pfs/skills/status/SKILL.md`: gate report (it currently says G4-G6 arrive later)

### Skills to build or extend
- `.claude/skills/pfs/skills/snapshot/SKILL.md`, `.claude/skills/pfs/skills/interview/SKILL.md`: stubs to replace
- `.claude/skills/pfs/skills/promote/SKILL.md` (+ `direct.md`, `impact.md`, `gates.md`): canon writes, direct decisions, impact pass
- `.claude/skills/pfs/skills/new-series/SKILL.md`, `_studio/skeleton/SKELETON.md`: add `dashboard.base` and `queries/as-of.md` to the skeleton
- `.claude/rules/pfs-core.md`: router rows for characters, snapshot and interview
- `_studio/tones/*.md` `## Interview voice` and `## Preferred dialogue modes`: voice source for interviews

### Project
- `.planning/REQUIREMENTS.md`: CHR-01 to CHR-10
- `.planning/ROADMAP.md` § Phase 5: success criteria
- `.planning/phases/01-vault-foundation-and-conventions/01-CONTEXT.md`: D-05 to D-09 (sheet shape, numbers only when shown, power_rating, detail by role)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/canon-query.mjs`: subcommands `next-id`, `open`, `impact`, `check-name(s)`, `summary`, `composition`, `date`. It is a natural home for an optional `as-of` subcommand, and `impact` already skips write-once snapshots.
- `scripts/lib/readiness.mjs`: `GATE_LABELS` already includes G4 'Cast'. Checklist parsing uses `CHECKLIST_LINE_RE` and a studio checklist folder, so `core-cast.md` should plug in the way `core-world.md` does.
- `scripts/lib/calendar.mjs`: `t_sort` / calendar handling for snapshot time axes.
- `scripts/lib/schemas.mjs`, `scripts/lint-frontmatter.mjs`: the schema-driven lint already knows the `character` and `snapshot` types.
- `scripts/lib/names.mjs`: name checks for new cast names (the naming procedure applies to generated character names).
- `.claude/agents/pfs-playability-reviewer.md`: read-only subagent pattern, if a cast reviewer is wanted later.

### Established Patterns
- Canon is written only through promote, with a `D-####` first and `sources` backlinks. Direct decisions handle small changes made outside a session.
- Studio checklists use stable IDs in `- [ ] <ID> [G<n>] <text>` lines. Coverage is declared with `covers` on canon notes.
- Tests are inline-fixture `node:test` files in `scripts/test/`; fixtures are never `.md` files in the vault.
- The skeleton embeds file bodies in fenced blocks so templates never show up in Obsidian or the lint.
- Templater ignores `series/`, `_author/`, `_studio/` and `scripts/` on creation; templates live in `_studio/templates/`.

### Integration Points
- `cast/` folders exist in the series skeleton and are empty in apecore.
- `series/<slug>/STATE.md`: `gate_g4` already exists.
- `series/<slug>/queries/` and `dashboard.base` are new skeleton entries, and apecore needs a backfill.

</code_context>

<specifics>
## Specific Ideas

- A planned snapshot is a statement of intent, not canon fact. It binds only once an actual snapshot realizes it.
- G4 deliberately excludes the MC: the cast must exist before and around the MC slot.
- An interview is a source of proposals: anything a character reveals in an interview stays non-canon until the author promotes it.

</specifics>

<deferred>
## Deferred Ideas

- A snapshot Templater template, considered and declined; snapshots go through `/pfs:snapshot` only.
- Templates for world/system notes, sessions and parking, not selected for v1.
- A relationship note type with strength and history fields, declined in favour of body nuance.
- Verifying actual snapshots against prose, which comes with drafting (v2).
- Interviewing parked heroine concepts: Phase 6 auditions.
- Planned snapshots generated from outline milestones: Phase 7.

</deferred>

---

*Phase: 05-characters-snapshot-archive-and-interviews*
*Context gathered: 2026-12-12*
