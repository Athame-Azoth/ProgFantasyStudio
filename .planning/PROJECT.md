# ProgFantasyStudio

## What This Is

ProgFantasyStudio is a Claude Code harness, living inside an Obsidian vault, for researching, planning, drafting, and editing Progression Fantasy, LitRPG, Xianxia and xianxia-inspired cultivation fantasy (e.g. Lord of the Mysteries), sci-fi with similar aesthetics, HaremLit (Men's Adventure), and adjacent genres. It acts as both a **game developer** and a **developmental editor / writing partner**: worlds and progression systems are built first, then characters, conflict, and stakes are derived from them, all through ongoing dialogue with the author rather than one-shot generation. It is built for a solo author first, but structured so it could later be shared as a template for other authors.

## Core Value

The author can build a complete, progression-first world and system with Claude through back-and-forth dialogue, then derive statted characters and a story plan from that world. The world should be one a reader would want to live in or play, not a backdrop built only around the protagonist.

## Design Principles (from the author)

1. **Progression first.** A setting is only as good as its ability to keep giving the protagonist new highs to reach for.
2. **Recognizability.** LitRPG should resemble the tabletop RPGs and MMORPGs readers know. Cultivation should include familiar elements (stages of growth, energy manipulation, acquiring new techniques) even when the setting isn't Chinese martial arts.
3. **Worldbuilding and system before plotting.** Detail a complete world first. The protagonist, the conflict, and the stakes should follow from it.
4. **Character sheets.** Every character feels like a statted RPG entity. Every iteration of each character is archived, so growth can be planned years ahead.
5. **Development through dialogue.** The agents never write a whole book from a single idea. At every step the author can spitball, brainstorm, run character interviews and roleplay, the way they would with a developmental editor.
6. **Game developer *and* writing partner.** Readers should be able to imagine themselves in the world, as themselves or as an OC. A gamelike system should be one they'd want to play. In a martial-arts setting they should be able to pick the kind of practitioner they'd be. The experience must not feel built entirely around the protagonist.
7. **Heroine-based plotting.** For HaremLit and LN/VN/JRPG/gacha-inspired work, the author can introduce heroine concepts, and the plot is structured around each heroine meeting and bonding with the MMC.
8. **Adaptive anti-slop and voice profiling.** Generic anti-slop rules written up front tend to produce more slop. Rules for matching the author's voice, keeping subtext apart from the words on the page, and avoiding AI clichés and AI sentence patterns are built when a need shows up, by analyzing real samples of what went wrong.
9. **Tone profiles.** Starting profiles:
   - **Chuunibyou**: Reverend Insanity, The Eminence in Shadow. Dark, sincere, edgelording, no snark.
   - **Cinematic**: Dungeon Crawler Carl, He Who Fights With Monsters, Primal Hunter. Snarky dialogue, good vs. evil.

## Requirements

### Validated

- [x] An always-loaded `.claude/rules/pfs-core.md` encodes the design principles and routes plain-language requests to the right procedure (brainstorm, worldbuild, interview, and so on); the root CLAUDE.md stays GSD's. Validated in Phase 1: Vault Foundation and Conventions (live routing smoke passed).
- [x] Dialogue protocol and canon pipeline: sessions log numbered proposals that stay non-canon until `/pfs:promote` (batch rulings, decisions before canon, one confirmation, `sources` backlinks, parking lot, impact review flags); a SessionStart hook restores the active series after `/compact` and new sessions. Validated in Phase 2: Dialogue Protocol and Canon Pipeline (live UAT approved 2026-12-12, first series `apecore`).
- [x] Genre knowledge structured so a series can combine genres: a `_core-progression` module plus 17 composable facets (progression / interface / relationship / skin) under `_studio/facets/`, with a composition check wired into `/pfs:new-series` and `/pfs:promote`. Validated in Phase 3: Genre Facets and Tone Profiles (UAT approved 2026-12-12).
- [x] Tone profiles (Chuunibyou and Cinematic) applied per series via STATE `tone`, shaping brainstorming and planning through `pfs-core.md`. Validated in Phase 3 (side-by-side tone test approved 2026-12-12).
- [x] Worldbuilding workflow: `/pfs:worldbuild` builds the world (core fantasy, geography, history, factions, economy, calendar, naming) and the progression system (ceiling first) through staged, checkpointed dialogue to design-doc rigor, with G1-G3 readiness gates reported by `/pfs:status` and `readiness.mjs`. Validated in Phase 4: World and System Workflows with Readiness Gates (live UAT approved 2026-12-12).
- [x] "Reader-playability" checks: playtest (build-an-OC), a read-only playability reviewer subagent, and devil's advocate. Validated in Phase 4 (live UAT approved 2026-12-12).
- [x] Characters: statted sheets made canon through `/pfs:promote` (with Templater templates), a snapshot archive by in-world time, book/chapter and track (baseline and actual are write-once, hook-enforced), a Bases dashboard and DataviewJS as-of query, `/pfs:interview` grounded in a snapshot, and the G4 Cast gate. Validated in Phase 5: Characters, Snapshot Archive and Interviews (live UAT approved 2026-12-13).
- [x] Protagonist and heroines: `/pfs:protagonist` derives MC, conflict and stakes from the finished world; heroines are captured in plain language, auditioned through `/pfs:interview` and made canon with a sheet and snapshot; introductions and bond stages are placed by per-series heat and pacing settings; a roster check and the G5 gate. Validated in Phase 6: Protagonist Derivation and Heroine Workflow (live UAT approved 2026-12-13).
- [x] Progression planning: `/pfs:outline` workshops a power curve, series arc and book outlines; `/pfs:promote` audits them with a read-only continuity auditor and writes planned snapshots from milestones; conflict-mix check, `pacing.mjs` and the G6 gate. Validated in Phase 7: Progression Planning and Outline Workshop (live UAT approved 2026-12-16).
- [x] Helper scripts: pacing reports, `validate.mjs` (schemas, duplicates, links, write-once snapshots, harness purity) and `snapshot-diff.mjs`. Validated in Phase 8: Vault Integrity Tooling.

### Active

- [ ] Obsidian vault structure: one studio at the root, holding many series. Each series has its own folder for world, system, cast, plans, and drafts. (Phase 1 laid the studio layer and `series/` root; Phase 2's `/pfs:new-series` creates per-series sessions, decisions, world, system, cast and parking folders; Phase 7 added plans; drafts folders come with a later milestone.)
- [ ] A small set of slash commands/skills for structured workflows (e.g. starting a series, worldbuilding pass, character interview, snapshotting a character sheet). Everything else stays conversational.
- [ ] Canvas visual maps (factions, relationships, realm ladders)

### Out of Scope (v1)

- Chapter drafting and the editing loop: v1 succeeds at "through to planning." Drafting comes in a later milestone.
- Voice profiling and adaptive anti-slop rules: these need real drafts and samples to analyze (principle 8), so they arrive with drafting. The vault can still hold the author's existing prose and reference-author excerpts in v1.
- Mechanical simulation or validation of stat math: the author chose design-doc rigor. Consistency is checked by Claude reading, not by a maths engine.
- A playable ruleset: same reason.
- Generating Excalidraw drawings: the file format is fragile. Deferred, and the author may still draw in Excalidraw by hand.
- Importing an existing series: the author is starting fresh.
- Multi-user / collaboration features: built for one author first. Shareability is a structural goal, not a v1 feature.
- One-shot "write the whole book" generation: this contradicts principle 5.

## Context

- **Environment:** Windows 11. `C:\Users\rebel\.vault\ProgFantasyStudio` is its own Obsidian vault (vault root = git root) and a git repo. Node 24 is installed. Claude Code is the agent runtime, and the GSD workflow is installed.
- **Obsidian plugins:** Dataview and Templater are installed, and the core Bases and Canvas plugins are enabled. Excalidraw is deferred. Notes use flat, typed YAML frontmatter.
- **Voice inputs (for later):** the author's existing prose, plus passages from reference authors they admire (excerpts only).
- **Genres in scope:** Progression Fantasy, LitRPG, Xianxia/cultivation (including non-Chinese cultivation such as Lord of the Mysteries), similar-aesthetic sci-fi, HaremLit/Men's Adventure, and LN/VN/JRPG/gacha-inspired fiction.
- **Status:** greenfield. The repo holds only an initial commit.

## Constraints

- **Format**: Plain Markdown with YAML frontmatter and wikilinks, readable both in Obsidian and by Claude Code. The vault is the source of truth.
- **Plugins**: Only core plugins (Bases, Canvas), Dataview, and Templater. The vault must still read sensibly without them. Claude writes files directly and never relies on Templater.
- **Interaction model**: Every workflow is dialogic and checkpointed. Claude proposes and the author decides (principle 5).
- **Ordering**: Planning workflows must refuse or warn when the world/system foundation is incomplete (principle 3).
- **Portability**: Keep the harness generic (no author-specific content in its core) so it can later become a template for others.
- **Rigor**: Systems are documented to design-doc level (rules, tables, archetypes), not simulated.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Obsidian vault + CLAUDE.md + templates + scripts | The author wants to browse and edit in Obsidian, with Claude working on the same files | — Pending |
| Slash commands namespaced as `/pfs:<name>` | Avoids collisions with generic or other-tool commands | — Pending |
| Exactly 8 `/pfs:` commands (status, new-series, promote, worldbuild, snapshot, interview, protagonist, outline) | Keeps the command list small and in pipeline order; system design is a `worldbuild` stage set, gate reports and help live in `status`, heroine capture goes through the router | Decided 2026-12-11 |
| Mix of slash commands and natural language | Commands for structured workflows, conversation for everything else | — Pending |
| One studio, many series | Shared harness, with a folder per series/world | — Pending |
| Snapshots versioned by timeline, book/chapter, and planned vs. actual | Supports planning growth years ahead while tracking what is actually on the page | — Pending |
| Design-doc rigor, no maths engine | The game-developer goal is about recognizability and appeal, not simulation | — Pending |
| v1 = through to planning; drafting and voice deferred | Principle 8 needs real drafts before anti-slop rules make sense | — Pending |
| Unified progression core + composable genre facets (progression / interface / relationship / skin) | Research: lets a series combine genres; LotM maps onto the cultivation core | ✓ Good (Phase 3) |
| ProgFantasyStudio is its own Obsidian vault | Settings are versioned in git, no field-type clashes with AMV-Director, portable | — Pending |
| Bases for dashboards, DataviewJS for as-of/timeline reports | Bases is actively maintained and built in; Dataview hasn't had a release in ~20 months | — Pending |
| Chuunibyou: Reverend Insanity wins conflicts; Code Geass instead of EiS irony | Author preference: sincere, played straight | ✓ Good (Phase 3 UAT) |
| Per-series heat level and heroine pacing settings | Planning-only in v1; author adjusts the proposed bond stages | — Pending |
| Defer Excalidraw generation | Fragile file format | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd:transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd:complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-12-16 after Phase 8 (Vault Integrity Tooling) complete*
