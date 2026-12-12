# Phase 2: Dialogue Protocol and Canon Pipeline - Context

**Gathered:** 2026-12-11
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 2 delivers the core principle-5 loop, so that nothing said in dialogue becomes canon until the author promotes it, and settled decisions survive `/compact` and session ends:

- `/pfs:new-series`: series skeleton, `STATE.md`, series `CLAUDE.md`, marks the series active (CAN-01)
- Active-series context loading at session start (CAN-02)
- Session notes with numbered proposals, non-canon by default (CAN-03)
- `/pfs:promote`: accept / reject / park / revise, producing `D-####` decisions before any canon edit, with canon edits linking back via `sources` (CAN-04)
- Rejected and parked rulings kept and checked before re-proposing (CAN-05)
- The canon status ladder on every content note; only `canon` binds (CAN-06)
- An impact pass after upstream canon changes, which flags downstream notes without changing their content (CAN-07)
- A parking lot for early plot ideas and heroine concepts (CAN-08)

Out of scope here: facets, tone and heat values (Phase 3), readiness gates and worldbuild stages (Phase 4), snapshots and interviews (Phase 5), heroine development (Phase 6). `/pfs:new-series` leaves facet, tone and heat as placeholders for Phase 3 to fill in.

</domain>

<decisions>
## Implementation Decisions

### Session logging (CAN-03)
- **D-01:** **A session note opens automatically on the first numbered proposal.** Any routed dialogue (brainstorm, devil's advocate, worldbuild talk, interview, roleplay) creates `series/<slug>/sessions/<date>-<mode>-<topic>.md` the moment Claude makes its first numbered proposal. Plain Q&A that proposes nothing ("what realm is Elder Mo?") never creates one.
- **D-02:** **There is one session note per topic.** When the conversation moves to a new topic, Claude closes the current note and opens a new one, and tells the author it has done so.
- **D-03:** **Log depth is a summary plus the author's words verbatim.** Claude summarizes the exchanges and quotes only the author's own statements exactly, because those are the authority. Proposals P1, P2… are written out in full in `## Proposals`. The log is not a transcript.
- **D-04:** **Proposals are written live, each turn.** Every turn that makes proposals appends them to the session note right away, so a `/compact` or a crash loses nothing.

### Promote flow (CAN-04)
- **D-05:** **Batch first, then walk the leftovers.** `/pfs:promote` lists the open proposals compactly. The author can rule on them in one line ("accept 1 3, reject 2, park 4"). Any proposal not ruled on is then walked one at a time.
- **D-06:** **Canon edits are shown first and confirmed once.** After writing the `D-####` notes for the batch, Claude lists every canon note it will create or change, with a short summary of each change. The author confirms once, and Claude then writes them with `sources:` backlinks to the decisions. This keeps "never edit canon without go-ahead" without asking separately for each file.
- **D-07:** **Revise works in place and is then ruled on.** The author gives the change, Claude rewrites the proposal in the session note as a revision (e.g. `P3a`), and asks accept/reject/park again. Only the final ruling becomes a decision.
- **D-08:** **`/pfs:promote --direct` handles small edits outside a session** ("make Elder Mo tier 5"). Claude writes a short `D-####` without needing a session note, then edits canon, so the trail is never skipped. This is an argument to the existing command, not a new command, so the 8-command budget still holds.
- **D-09:** **There is one decision per proposal.** Each ruled proposal gets its own `D-####` note of about 5-15 lines, which keeps re-proposal checks and `supersedes` chains clean.
- **D-10:** **Every ruling becomes a decision**, including accepted, rejected, parked and revised ones, following the existing `outcome`→`status` table in `_studio/schemas/decision.md`.
- **D-11:** **Git commits are suggested, never automatic.** At the end of a promote, Claude offers a commit whose message lists the D-#### IDs. The author says yes or no.

### Active series & startup (CAN-01, CAN-02)
- **D-12:** **`series/ACTIVE.md` records the active series** in frontmatter (`active: <slug>`). It is the single place to read and change it.
- **D-13:** **A SessionStart hook does the loading, with the router as fallback.** A Node `.mjs` hook in exec form (matcher `startup|resume|clear|compact`, per the Phase 1 research) injects the active slug, a compact STATE summary, and the last few decisions, including recently rejected or parked titles. `pfs-core.md` also tells Claude to read `series/<slug>/STATE.md` before any series work, in case the hook fails. Keep the injection well under the 10k-char cap.
- **D-14:** **The first reply is the answer plus one line of context.** In a new session Claude answers whatever was asked, prefixed by a single line such as `Series: <slug> · last: D-0012 · 2 open questions · 3 unpromoted proposals`. There is no full briefing unless the author asks for one.
- **D-15:** **`/pfs:new-series` asks only for the basics:** title, slug and a one-line logline. Facets, tone and heat are written as explicit "unset" placeholders in `STATE.md`, and Phase 3 fills them in. The command then sets `ACTIVE.md` to the new series.
- **D-16:** **Switching series is done in plain language through the router** ("switch to <slug>"). Claude updates `ACTIVE.md` and loads that series' STATE. There is no new command.
- **D-17:** **When no series exists or none is active**, a brainstorm-type request gets a pointer to `/pfs:new-series` and an offer to continue as an unlogged dialogue, the same behavior as the Phase 1 stubs. There is no studio-level scratch log.

### Parking lot & memory (CAN-05, CAN-07, CAN-08)
- **D-18:** **Each parked idea is its own note, with an index.** Each one is a small `status: idea` note in `series/<slug>/parking/` and is listed by an index view (Bases or a list). Ideas are linkable and can be promoted later.
- **D-19:** **In Phase 2 the parking lot holds plot ideas and heroine concepts.** For a heroine concept Claude captures concept, want, wound, goal and faction tie when the author offers them, and develops nothing further (that is Phase 6).
- **D-20:** **A proposal parked in promote gets two notes:** a D-#### decision with `outcome: parked`, and a linked parking note (`status: idea`). The parked proposal then sits in the lot next to the ideas captured through the router. Un-parking goes back through `/pfs:promote`.
- **D-21:** **The re-proposal check searches before proposing.** Before a brainstorm turn on a topic, Claude searches `decisions/` and `parking/` by area and keywords and cites any matches ("You rejected this in D-0007. Revisit?") instead of re-proposing the idea as new. The SessionStart injection also lists recent rejected and parked titles.
- **D-22:** **The impact pass lists in chat and adds a `needs_review` flag.** After an upstream canon change, Claude finds downstream notes (backlinks plus `affects:`) and lists them in chat. It adds `needs_review: true` and a link to the triggering decision (e.g. `review_reason: "[[D-0012-...]]"`) to each note's frontmatter. It makes no other change to those notes. The flag is cleared once the author has reviewed the note.
  - **Requirement clarification (author-approved):** "without editing them" in CAN-07 and success criterion 4 means no content edits. A metadata-only review flag is allowed. Planner: reword CAN-07 / ROADMAP SC4 to say this.

### Post-research decisions (author, 2026-12-11)
- **D-23:** **Decision filenames carry the series slug** so that basenames are unique across the vault: `<slug>-D-####-<topic>.md` (e.g. `ashfall-D-0001-realm-ladder.md`). The `decision_id` stays `D-0001`. Update the example in `_studio/schemas/decision.md` and the filename rules to match.
- **D-24:** **`review_reason` is a list of decision links.** A second upstream change appends to the list instead of overwriting it. This refines the single-link example in D-22.
- **D-25:** **A series `STATE.md` carries `status: canon`.** Facets, tone and heat recorded there are binding, and Claude changes them only through promote.
- **D-26:** **The SessionStart matcher is `startup|resume|clear|compact|fork`.** `fork` is added to the matcher locked in D-13.
- **D-27:** **Add a narrow permission allow rule.** `.claude/settings.json` gets `permissions.allow: ["Bash(node scripts/canon-query.mjs *)"]` for the read-only helper only, and nothing broader. The author approved this.
- **D-28:** **Research recommendations accepted as Claude's discretion:**
  - `outcome: revised` marks an old decision that a newer one (with `supersedes`) replaced. In-session revisions (P3a) create no decision.
  - Un-parking creates a new decision with `sources` pointing to the parked one, and the parking note is set to `superseded` and kept.
  - Leave the Bases `sort` key out.

### Claude's Discretion
- D-#### numbering mechanics: the next ID comes from a scan of `decisions/`, and the decision filename format follows the existing example `D-0001-realm-ladder`.
- The exact layout of the `STATE.md` frontmatter and body, and whether STATE gets its own schema doc. Keep it flat per the Phase 1 conventions. Research proposed a nested `gates`/`overrides` block, which has to be checked against the "flat, no nested YAML for queried data" rule.
- The schema for parking notes: a new `parking` or `idea` type, or a reuse. Add `needs_review` and `review_reason` to `_studio/schemas/_fields.md`, and add any new type to the lint registry and `types.json`.
- The contents of `_studio/skeleton/` (series folders such as `sessions/`, `decisions/`, `parking/`, `world/`, `system/`, `cast/`, and so on) and the series `CLAUDE.md` content (under about 60 lines, per the research).
- Topic slug naming for session notes, and how proposals are numbered across revisions.
- How to enforce the status ladder (CAN-06) on all content notes, most likely through the existing lint hook and schemas.
- The wording of the `pfs-core.md` router updates (parking-lot capture now logged, series switching, re-proposal check, first-reply line). Keep the file under 200 lines.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project scope
- `.planning/PROJECT.md`: principles (5 = dialogue, 3 = world-first), constraints, key decisions
- `.planning/REQUIREMENTS.md`: CAN-01..CAN-08 acceptance text (CAN-07 needs the clarification in D-22)
- `.planning/ROADMAP.md` (Phase 2 section): goal and five success criteria

### Prior phase decisions
- `.planning/phases/01-vault-foundation-and-conventions/01-CONTEXT.md`: flat frontmatter, lint reports instead of blocking, editor stance, ASCII filenames
- `.planning/phases/01-vault-foundation-and-conventions/01-RESEARCH.md` (finding 4): SessionStart hook works on this Windows machine; exec form; matcher `startup|resume|clear|compact`; 10k-char cap

### Research (design source for this phase)
- `.planning/research/ARCHITECTURE.md`: Pattern 2 (canon status ladder and the sessions → decisions → canon pipeline), the series-context pattern (ACTIVE.md, series CLAUDE.md under about 60 lines), the direction rule and impact pass, session flow, the `series/<slug>/` layout
- `.planning/research/PITFALLS.md` A1: canon amnesia, the reason for live writes and startup injection
- `.planning/research/SUMMARY.md`: the Phase 2 rationale and its five-step promote outline

### Existing schemas and rules to extend
- `_studio/schemas/decision.md`: decision fields, outcome→status table
- `_studio/schemas/session.md`: session fields, mode enum, body sections (Goal / Log / Proposals / Outcomes)
- `_studio/schemas/_fields.md`: field registry (status ladder, `sources`). New fields must be added here.
- `_studio/schemas/heroine.md`: for comparison when deciding the heroine-concept parking fields
- `_studio/schemas/filenames.md`: filename rules for session, decision and parking notes
- `.claude/rules/pfs-core.md`: router rows for parking-lot capture and the canon discipline. Must stay under 200 lines.
- `.claude/skills/pfs/skills/new-series/SKILL.md`, `.claude/skills/pfs/skills/promote/SKILL.md`: current stubs to replace
- `.claude/settings.json`: existing PostToolUse lint hooks. Add SessionStart here, in exec form.
- `series/SERIES-INDEX.md`: says series folders come from `/pfs:new-series` and that fixed files are linked by path

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/lint-frontmatter.mjs` and `scripts/lib/`: the schema-driven lint, which already reports through additionalContext. New types and fields plug into the same registry.
- `scripts/sync-types.mjs`: regenerates the Obsidian `types.json` from the field registry. Run it after adding fields.
- `scripts/check-foundation.mjs`: the structural verifier with `--only` groups. Add a Phase 2 group for the skeleton, ACTIVE.md, hook and skills.
- `scripts/test/`: the existing test location. Fixtures are inline strings, never vault `.md` files.
- `_studio/skeleton/`: empty (`.gitkeep`) and reserved for Phase 2.

### Established Patterns
- Skills live in the repo-local plugin `.claude/skills/pfs/skills/<name>/SKILL.md` with `disable-model-invocation: true`.
- Hooks use exec form (`"command": "node", "args": [...]`) with `${CLAUDE_PROJECT_DIR}`.
- Vault notes are written only with Write/Edit, never Bash, so that lint sees them.
- Fixed per-series files are linked by path, not by bare wikilink.

### Integration Points
- `.claude/settings.json`: a new SessionStart hook entry
- `.claude/rules/pfs-core.md`: router rows for series switching and logged parking capture; a re-proposal check in the brainstorm procedure
- `/pfs:status`: may show the active series line (keep it minimal; the gate report is Phase 4)

</code_context>

<specifics>
## Specific Ideas

- Example verdict line: "accept 1 3, reject 2, park 4". The router already uses "accept 2 and 4".
- Example first-reply line: `Series: ashfall · last: D-0012 · 2 open questions · 3 unpromoted proposals`
- Example re-proposal citation: "You rejected this in D-0007. Revisit?"
- Session filename pattern: `<date>-<mode>-<topic>.md` (e.g. `2026-12-11-brainstorm-mana-economy.md`)

</specifics>

<deferred>
## Deferred Ideas

None. The discussion stayed within the phase scope.

</deferred>

---

*Phase: 02-dialogue-protocol-and-canon-pipeline*
*Context gathered: 2026-12-11*
