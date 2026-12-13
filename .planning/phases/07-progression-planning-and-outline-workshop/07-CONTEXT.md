# Phase 7: Progression Planning and Outline Workshop - Context

**Gathered:** 2026-12-13
**Status:** Ready for planning

<domain>
## Phase Boundary

Turn the world, cast, premise and heroines into a series arc and book outlines whose power progression is paced, capped and consistent with canon: the power-curve plan, `/pfs:outline`, planned snapshots from milestones, the conflict-mix check, the read-only continuity auditor, gate G6, and `pacing.mjs` (PLN-01..PLN-06, TLS-03). No chapter drafting.

</domain>

<decisions>
## Implementation Decisions

### Outline depth and shape
- **D-01:** v1 workshops three levels: series, book and arc. Chapter-level notes remain valid under the schema but get no workflow.
- **D-02:** Sketch all, detail next. The series arc gives every book a few lines (tier reached, main threat, heroines, reset points). Only the book about to be written gets arcs and beats.
- **D-03:** For each book, Claude offers 2-4 spines built around different drivers (tier climb, faction conflict, heroine arc, and so on). The author picks or mixes. No fixed "power first" or "conflict first" order.
- **D-04:** One promote per outline: beats are discussed as numbered proposals in a session note, then one confirmation writes the whole outline note with its decisions. No continuously updated draft note.

### Power-curve plan
- **D-05:** The tier-by-book grid is a section of the series-level outline note. No new note type.
- **D-06:** The grid tracks the MC (entry and exit tier per book, sideways axes), the threat ladder that scales with the MC, and reset points. Heroines and rivals are noted only where they matter.
- **D-07:** An outline that goes above the planned tier or past the declared ceiling is flagged, not blocked: Claude names the break, offers to change the outline or the grid, and accepts the author's call.
- **D-08:** Each planned reset point records the book, what relative standing the MC loses, what gains carry over, and the new top of the ladder.

### Milestones to planned snapshots
- **D-09:** Claude proposes which milestones get a planned snapshot and the author accepts or drops each. Default candidates: tier breakthrough, major new path or ability, bond stage, major loss or reset, and each book's exit state.
- **D-10:** Planned snapshots are written with the outline: the same promote confirmation lists the outline and its planned snapshots. Detailed books only; sketched books get none.
- **D-11:** MC and heroines by default. Claude suggests a planned snapshot for a rival or antagonist when their tier matters to a book's threat ladder; the author decides.
- **D-12:** `pacing.mjs` reports facts (tiers gained per book, gaps between breakthroughs) plus soft flags for stalls, bunching and tier skips, relative to the series' own grid. No fixed or author-configured thresholds.

### Checks and G6
- **D-13:** Conflict mix: Claude lists each conflict in the outline with what resolves it (power, social, moral, knowledge, relationship, cost). The author can overrule any tag. The check flags an outline where every conflict resolves by power.
- **D-14:** The continuity auditor (read-only) runs automatically before an outline's confirmation, so contradictions are fixed before they become canon. It also runs on request.
- **D-15:** G6 passes with a canon series arc including the power curve, plus a detailed Book 1: conflict mix checked, planned exit snapshots, no unresolved continuity findings. Later books do not gate.
- **D-16:** When a book outline moves a heroine's introduction or bond stage, the outline's confirmation also lists the heroine-note change, so her note stays the single source for placement.

### Carried forward (locked earlier)
- Outlines and planned snapshots are canon-path writes through `/pfs:promote`. Planned snapshots stay `status: proposed`, never move the head sheet, and are revised as `_rN` files with `supersedes` (Phase 5 D-02, D-03).
- Heroine placement lives in heroine notes; the pacing preset and heat in STATE shape it (Phase 6 D-09..D-12, D-18).
- Planning with an incomplete G5 offers fill the gap, continue as draft, or record an override (`promote/gates.md`, Planning past an incomplete G5).
- Gate coverage is declared by `covers` on canon notes; items can be waived; gates pass at 100% with the author's confirmation or are overridden with a decision (Phase 4 D-07..D-10).
- Exactly 8 `/pfs:` commands. Everything here is `/pfs:outline`, a mode of it, or a router procedure.

### Settled after research (author, 2026-12-13)
- **D-17:** Add `Bash(node scripts/pacing.mjs *)` to the `.claude/settings.json` allow list and update the exact-match permissions check in `check-foundation.mjs`. Only this entry is approved.
- **D-18:** A book exit-state snapshot uses `chapter: 999`, `precision: book`. Record the convention in `snapshot.md`.
- **D-19:** One consolidated decision per outline; accepted beats fold into it. Standalone changes (heroine placement move, grid change on re-outline) keep separate decisions.

### Claude's Discretion
- Outline note filenames, folders, and how arcs relate to their book note (separate `outline_level: arc` notes per D-01, linking scheme to be chosen).
- Format of the grid and threat ladder in the body, and what goes in flat frontmatter so `pacing.mjs` and Bases can read it.
- How conflict tags are stored.
- G6 checklist wording and ID prefix (mirroring `core-protagonist.md`), and how "no unresolved continuity findings" is evidenced.
- The continuity auditor's prompt, toolset and report shape (read-only, like `pfs-playability-reviewer`).
- How re-outlining handles planned snapshots that already exist (revision flow), and how the series sketch is updated when a book is detailed.
- Output layout of `pacing.mjs`, and any dashboard view.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Scope
- `.planning/ROADMAP.md` § Phase 7: goal and success criteria
- `.planning/REQUIREMENTS.md` § Planning (PLN-01..PLN-06), TLS-03

### Schemas
- `_studio/schemas/outline.md`: existing outline type and body sections
- `_studio/schemas/snapshot.md`: tracks, revisions, write-once rules
- `_studio/schemas/heroine.md`: bond placement fields and pacing presets
- `_studio/schemas/premise.md`: conflict and stakes the outline reads
- `_studio/schemas/session.md`: proposal grammar; `mode: outline` exists
- `_studio/schemas/state.md`: `gate_g6`, `phase: outline`, overrides
- `_studio/schemas/_fields.md`: field registry

### Workflows to extend
- `.claude/skills/pfs/skills/outline/SKILL.md`: current stub
- `.claude/skills/pfs/skills/promote/gates.md`: gates, waivers, planning past G5
- `.claude/skills/pfs/skills/promote/heroine.md`: placement changes
- `.claude/skills/pfs/skills/snapshot/SKILL.md`: snapshot write flow
- `.claude/rules/pfs-core.md`: router (keep under 200 lines)

### Genre guidance
- `_studio/facets/_core-progression/checklist.md`: CP-03 ceiling, CP-12 conflicts power cannot solve
- `_studio/facets/_core-progression/tropes.md`: sideways growth, planned reset points
- `_studio/checklists/core-protagonist.md`: model for a G6 checklist

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/lib/readiness.mjs`, `scripts/readiness.mjs`: extend gate defaults to G6
- `scripts/canon-query.mjs`: `snapshot-name`, `as-of`, `date`, `roadmap`, `cast`, `next-id`
- `scripts/lib/cast.mjs`, `scripts/lib/roster.mjs`, `scripts/lib/canon.mjs`, `scripts/lib/frontmatter.mjs`: note loading for `pacing.mjs`
- `scripts/guard-snapshot.mjs`: already allows planned snapshot revisions
- `.claude/agents/pfs-playability-reviewer.md`: pattern for the read-only auditor

### Established Patterns
- Read-only helper scripts in Node ESM with tests in `scripts/test/`, fixtures inline
- Skills split into a `SKILL.md` plus procedure files
- One confirmation per canon write batch, decision notes first

### Integration Points
- `/pfs:outline` stub, promote sub-files, `/pfs:status` gate report, router rows, skeleton folders for new series

</code_context>

<specifics>
## Specific Ideas

No specific references beyond the facets' and tones' existing touchstones.

</specifics>

<deferred>
## Deferred Ideas

None. Discussion stayed within phase scope.

</deferred>

---

*Phase: 07-progression-planning-and-outline-workshop*
*Context gathered: 2026-12-13*
