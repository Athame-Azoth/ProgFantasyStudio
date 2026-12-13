# Phase 6: Protagonist Derivation and Heroine Workflow - Context

**Gathered:** 2026-12-13
**Status:** Ready for planning

<domain>
## Phase Boundary

The author can derive the MC, central conflict and stakes from the finished world (`/pfs:protagonist`), develop heroines from parked concept to audition to statted character, place their introductions and bond stages, run a roster check, and pass gate G5 (Protagonist/Conflict). HER-01..HER-08.

Not in this phase: series arc, book outlines, power curve and planned snapshots from milestones (Phase 7).

</domain>

<decisions>
## Implementation Decisions

### Protagonist derivation (`/pfs:protagonist`)
- **D-01:** Options are presented as 2-4 complete bundles (MC + conflict + stakes), each tied to named world fault lines and system exploits. The author may mix parts across bundles.
- **D-02:** An existing MC or plot idea (said in session or parked) appears as ONE bundle, checked against the world and marked wherever it has no fault line or exploit behind it, beside bundles derived purely from the world.
- **D-03:** The accepted result is one canon premise note per series (conflict, stakes, fault lines used) plus a normal MC character head sheet with baseline snapshot. Outlining (Phase 7) reads the premise note.
- **D-04:** In harem or gacha series, derivation is world-first; each bundle then notes which existing heroines it naturally meets or clashes with. Heroines never bend the MC.
- Already fixed by HER-01: incomplete G1-G4 makes the command warn, then proceed.

### Heroine lifecycle
- **D-05:** A developed heroine has BOTH a `heroine` note (concept, want, wound, goal, faction tie, introduction, bond arc) and a character sheet with `role: heroine` (stats, snapshots). Story data stays off the stat block.
- **D-06:** An audition is a concept interview in `/pfs:interview`: Claude plays or questions a not-yet-statted heroine, grounded in the world and her parked concept. Anything it invents to fill gaps is logged as numbered proposals.
- **D-07:** One `/pfs:promote` writes the heroine note, head sheet and baseline snapshot together.
- **D-08:** Heroine notes, auditions and bond placement work in any series (e.g. a single love interest). Roster checks and harem checklist items apply only when the facet is declared.

### Bond placement, heat and pacing
- **D-09:** Introductions and bond stages are planned in each heroine note. A roadmap view across heroines shows them together. No roadmap note and no outline notes are created in this phase.
- **D-10:** Each bond stage gets a book or arc; chapter is optional.
- **D-11:** Heat scale has four levels: `none`, `sweet` (romance, nothing on page), `steamy` (scenes that fade or stay brief), `explicit` (on-page scenes planned as beats). Planning-only in v1.
- **D-12:** The heroine-pacing setting is a preset, `slow-burn | steady | fast`, giving default spacing between introductions and roughly how long a bond takes. Any heroine can override it. Both heat and pacing are canon STATE settings, changed only through `/pfs:promote`.

### G5 and roster check
- **D-13:** G5 requires: canon premise note and MC baseline; MC want, wound and goal; conflict tied to a named fault line or exploit; stakes that matter beyond the MC; an antagonistic force with its own goal; room for the MC to climb. In harem series it also requires the anchor heroine to be canon with a planned introduction.
- **D-14:** The harem facet's heroine items currently tagged `[G4]` (HM-01..HM-06, HM-08, HM-09) move to `[G5]`, keeping their IDs. G4 stays the world's cast and needs no heroines. HM-07 stays `[G2]`.
- **D-15:** The roster check runs when a heroine is promoted, appears in `/pfs:status`, and runs on request. It is advisory and never blocks promote.
- **D-16:** A script flags exact matches and gaps in sheet/note fields (role, faction, progression path, missing goal). Claude judges voice, arc and post-bond agency, explains each flag and offers 1-2 fixes.
- **D-17:** A deliberate overlap (twins, a mirror rival) is waived with a short decision, after which that pair stops being flagged.
- Already fixed by HER-08: when G5 is incomplete, planning skills offer fill the gap, continue as draft, or record an override.

### Decided after research (author, during plan-phase)
- **D-18:** Heroine-pacing preset defaults, editable, with per-heroine overrides. `slow-burn`: at most 1 new heroine per book, meet to commitment about 3 or more books. `steady`: about 1 per book, about 2 books. `fast`: 2 or more per book allowed, within about 1 book.
- **D-19:** `faction` becomes optional on a full character sheet for `role: mc` only, so an unaffiliated MC passes lint. Heroines and love interests still require one (HER-04).
- **D-20:** Add a `love-interest` character role. It uses the same note, audition, promote and bond-placement path as a heroine; harem checklist items and roster checks still apply only when the facet is declared. G5's anchor item (D-13) stays about the anchor heroine.
- **D-21:** Using the `love-interest` role shows an advisory warning that ProgFantasyStudio is built around markets dominated by straight male readers. It never blocks. The future OtomeFantasyStudio fork is recorded in `.planning/seeds/SEED-001-otome-fantasy-studio.md` and is out of scope here.
- **D-22:** The premise promote sets STATE `phase: protagonist`.

### Claude's Discretion
- Premise note type, filename and folder; heroine note folder (`SKELETON.md` says later phases add `heroines/`).
- Form of the roadmap view (Bases or DataviewJS), with a plain-text fallback.
- STATE field names for pacing; how per-heroine overrides and per-stage placements are stored in flat frontmatter.
- G5 checklist wording and prefix.
- Whether the gacha-roster `[G4]` items (GR-05, GR-07..09) need the same treatment as D-14. They were not discussed; they concern roster units and can stay at G4 unless research shows they force heroines before the MC.
- How existing series STATE files get the new settings.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements and principles
- `.planning/ROADMAP.md` (Phase 6) and `.planning/REQUIREMENTS.md` (HER-01..HER-08)
- `.planning/PROJECT.md` — design principles 3, 5, 7
- `.claude/rules/pfs-core.md` — router rows for protagonist, heroine capture and audition; editor stance; command set of exactly 8

### Prior decisions
- `.planning/phases/02-dialogue-protocol-and-canon-pipeline/02-CONTEXT.md` — parking lot, promote flow, STATE is canon
- `.planning/phases/03-genre-facets-and-tone-profiles/03-CONTEXT.md` — relationship facets; heat unset until Phase 6
- `.planning/phases/05-characters-snapshot-archive-and-interviews/05-CONTEXT.md` — G4 does not require an MC; interview grounding; cast promote

### Schemas
- `_studio/schemas/heroine.md`, `parking.md`, `state.md`, `character.md`, `outline.md`, `gate-checklist.md`, `_fields.md`, `filenames.md`
- `_studio/skeleton/SKELETON.md`

### Genre knowledge and checklists
- `_studio/facets/relationship.harem/` — conventions (bond ladder), checklist (D-14), sheet-fields (distinctness matrix), prompts, tropes
- `_studio/facets/relationship.gacha-roster/`, `_studio/facets/relationship.none/`
- `_studio/checklists/core-cast.md`

### Workflows to extend
- `.claude/skills/pfs/skills/protagonist/SKILL.md` (stub)
- `.claude/skills/pfs/skills/interview/SKILL.md`, `grounding.md`
- `.claude/skills/pfs/skills/promote/` (`SKILL.md`, `cast.md`, `gates.md`, `composition.md`, `direct.md`)
- `.claude/skills/pfs/skills/status/SKILL.md`

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/lib/readiness.mjs` — has the G5 label, but `DEFAULT_GATES` is G1-G4.
- `scripts/canon-query.mjs` with `scripts/lib/cast.mjs` — cast reporting and mirrors; natural home for the roster check.
- `promote/cast.md` — head sheet plus baseline in one confirmation; extend for the heroine note.
- `_studio/schemas/heroine.md` — type already exists with `character`, `faction`, `bond_stage`, `bond_stage_rank`, `book`, `chapter`, `story_sort`.

### Established Patterns
- Claude proposes, the author promotes; decision note before canon.
- Gate items are ID'd checklist lines covered by `covers`; only canon notes count.
- Flat typed frontmatter, quoted wikilinks, integer ordering fields.

### Integration Points
- `interview/SKILL.md` currently refuses parked names ("auditioned in Phase 6"); replace with the audition path.
- `promote/cast.md` says heroine concepts are developed in Phase 6.
- `pfs-core.md` router rows for `/pfs:protagonist` and "audition this heroine".
- `scripts/check-foundation.mjs` gets a Phase 6 group; tests under `scripts/test/` (inline fixtures).
- D-14 changes checklist gate tags, so existing readiness tests may need updating.

</code_context>

<specifics>
## Specific Ideas

No specific references beyond the harem facet's existing touchstones.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 06-protagonist-derivation-and-heroine-workflow*
*Context gathered: 2026-12-13*
