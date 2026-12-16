# Requirements: ProgFantasyStudio

**Defined:** 2026-12-11
**Core Value:** The author can build a complete, progression-first world and system with Claude through back-and-forth dialogue, then derive statted characters and a story plan from that world. The world should be one a reader would want to live in or play, not a backdrop built only around the protagonist.

## v1 Requirements

### Foundation (FND)

- [x] **FND-01**: The vault has a documented folder layout that separates the harness (`CLAUDE.md`, `.claude/`, `_studio/`, `scripts/`), author-private material (`_author/`), and content (`series/<slug>/`)
- [x] **FND-02**: The curated `.obsidian/` config is committed to git, with workspace/cache files gitignored, and Templater is configured so Claude-written files cannot execute template code
- [x] **FND-03**: An always-loaded `.claude/rules/pfs-core.md` (under 200 lines; the root `CLAUDE.md` remains GSD's) states the nine design principles and routes plain-language requests (brainstorm, worldbuild, interview, etc.) to the right skill or procedure
- [x] **FND-04**: Every note type (world, faction, system, realm/tier, technique, character, snapshot, heroine, decision, session, outline) has a canonical schema doc in `_studio/schemas/`, with flat, typed frontmatter, `type`, `status`, and `schema_version`
- [x] **FND-05**: Realm/level ordering and in-world time are stored as integer fields (e.g. `realm_tier`, `t_sort`) alongside human-readable labels, so queries sort and filter correctly
- [x] **FND-06**: A frontmatter lint hook flags malformed or off-schema frontmatter in any note Claude writes
- [x] **FND-07**: Files use LF line endings and ASCII-safe filenames (`.gitattributes` and naming rules), so they work on Windows and in git
- [x] **FND-08**: A custom developmental-editor output style is available: Claude asks 1–3 questions per turn, names risks against canon, and gives no unexplained praise
- [x] **FND-09**: All user-invoked workflow commands use the `/pfs:` namespace (e.g. `/pfs:protagonist`, `/pfs:outline`) so they never collide with generic or other-tool commands. There are exactly 8 commands: `/pfs:status`, `/pfs:new-series`, `/pfs:promote`, `/pfs:worldbuild`, `/pfs:snapshot`, `/pfs:interview`, `/pfs:protagonist`, `/pfs:outline`. Other workflows are modes or router procedures, not commands. The mechanism (plugin namespace, or commands in a subfolder) is decided in Phase 1 research

### Canon & Dialogue (CAN)

- [x] **CAN-01**: Author can start a new series with `/pfs:new-series`, which creates the series skeleton, `STATE.md` (facets, tone, heat, gate status, open questions), and a series `CLAUDE.md`, and marks the series active
- [x] **CAN-02**: At the start of work, Claude loads the active series context (STATE, recent decisions) before responding
- [x] **CAN-03**: Brainstorms, interviews, and roleplay are logged to a session note, with Claude's proposals numbered; none of it is canon by default
- [x] **CAN-04**: With `/pfs:promote`, the author can accept, reject, park, or revise each proposal. Accepted ones become `D-####` decision notes before any canon note is edited, and canon edits link back to their decision
- [x] **CAN-05**: Rejected and parked decisions are kept, and Claude checks them before re-proposing the same idea
- [x] **CAN-06**: Every content note carries a canon status (`idea | draft | proposed | canon | rejected | superseded`), and Claude treats only `canon` as binding
- [x] **CAN-07**: When an upstream canon note changes, Claude runs an impact pass that lists downstream notes needing review. It makes no content edits to them; the only change allowed is a metadata-only `needs_review` flag with a link to the triggering decision
- [x] **CAN-08**: Author can capture early plot ideas in a parking lot without breaking world-first ordering

### Genre Facets & Tone (GEN)

- [x] **GEN-01**: A core progression module defines the shared vocabulary: ladder/tiers with what each tier qualitatively changes, bottlenecks, extra progression axes, attributes, abilities, resources, costs, the power ceiling, and paths a reader could pick
- [x] **GEN-02**: A cultivation-realms facet (realms, sub-stages, energy types, techniques, bottlenecks, tribulations, resources, sects) with recognizability anchors and a checklist
- [x] **GEN-03**: A levels/classes facet (stats, classes, skills, levels, item/skill grades) with recognizability anchors and a checklist
- [x] **GEN-04**: A system-UI interface facet (system messages/blue boxes, status screens) and an interface-none facet
- [x] **GEN-05**: A "Custom Cultivation" facet for bespoke, non-Chinese progression ladders in the vein of Lord of the Mysteries (pathways/sequences), Cradle, 1% Lifesteal, and He Who Fights With Monsters
- [x] **GEN-06**: A harem relationship facet: heroine roster conventions, bond stages, and distinctness checks
- [x] **GEN-07**: Setting skins: xianxia, western fantasy, sci-fi, modern, eldritch, plus a gacha roster relationship variant
- [x] **GEN-08**: A series declares its facets and tone in `STATE.md`. Facets combine, and `/pfs:new-series` flags incompatible facets and asks the author to declare a primary progression axis when mixing
- [x] **GEN-09**: Chuunibyou tone profile: dark, sincere, no snark. Reverend Insanity takes precedence over Eminence in Shadow when the examples conflict, and Code Geass is the reference for the hidden-mastermind mode without dramatic-irony comedy
- [x] **GEN-10**: Cinematic tone profile (Dungeon Crawler Carl, He Who Fights With Monsters, Primal Hunter): snarky dialogue, good vs. evil
- [x] **GEN-11**: The active tone profile shapes brainstorming and planning suggestions (e.g. no snark under Chuunibyou)
- [x] **GEN-12**: A dungeon-core progression facet (core growth ladder, territory/floors, monster roster, traps, delvers as threat and economy) with recognizability anchors and a checklist
- [x] **GEN-13**: A tower-climb progression facet (floors as the ladder, floor trials and rewards, climber hierarchy, the top as the declared ceiling) with recognizability anchors and a checklist
- [x] **GEN-14**: A crafting progression facet (craft professions, recipe and grade ladders, material economy, crafting as a reader-pickable path) with recognizability anchors and a checklist
- [x] **GEN-15**: A relationship-none facet, so a non-harem series fills the relationship slot explicitly

### World & System (WLD)

- [x] **WLD-01**: With `/pfs:worldbuild`, the author can build the world (core fantasy, geography, history, factions, economy, calendar) through staged dialogue, with a checkpoint after each stage
- [x] **WLD-02**: With the system stages of `/pfs:worldbuild` (`/pfs:worldbuild system`), the author can design the progression system to design-doc rigor (ladder, ceiling first, costs, paths, resources, rules for fights across tiers)
- [x] **WLD-03**: The world has an in-world calendar convention that converts dates to integer sort keys
- [x] **WLD-04**: Factions, locations, techniques/skills, items, and glossary terms each have their own note types and can be linked
- [x] **WLD-05**: Readiness gates G1 (World), G2 (System), and G3 (Reader-playability) have checklists with stable item IDs, and the `/pfs:status` report shows what's covered and what's missing
- [x] **WLD-06**: In playtest / build-an-OC mode, Claude helps a hypothetical reader roll up their own character in the system to test that it's fun to play
- [x] **WLD-07**: A read-only playability reviewer agent audits the world for reader-pickable paths (4–5+), a non-MC apex, and signs of a protagonist-only design
- [x] **WLD-08**: In devil's-advocate mode, Claude stress-tests a proposal against canon and the genre pitfalls
- [x] **WLD-09**: Naming-convention notes per culture, plus a banned-name list that grows from real occurrences, keep generated names from defaulting to generic AI names

### Characters & Snapshots (CHR)

- [x] **CHR-01**: Author can create statted character sheets (MC, heroines, and supporting cast: rivals, mentors, villains) that use the facet sheet-fields of the series
- [x] **CHR-02**: With `/pfs:snapshot`, the author can freeze a character's state as an immutable snapshot keyed by in-world time, book/chapter, and track (`baseline | planned | actual`)
- [x] **CHR-03**: Planned snapshots can be revised as numbered revisions, while baseline and actual snapshots are write-once
- [x] **CHR-04**: Each character's current sheet records which snapshot it reflects (`as_of`) and links to its snapshot history
- [x] **CHR-05**: Relationships between characters and with factions are recorded in queryable fields
- [x] **CHR-06**: A per-series dashboard (Bases) shows the cast by realm/tier, latest snapshots, open questions, and gate status
- [x] **CHR-07**: An as-of query (DataviewJS) answers "everyone at realm X as of Year N" using each character's latest snapshot at that time
- [x] **CHR-08**: With `/pfs:interview`, the author can interview or roleplay a character as of a named snapshot. The character only knows what that snapshot allows, and the author can step out of character at any time
- [x] **CHR-09**: Templater templates exist for author-created notes and match the canonical schemas
- [x] **CHR-10**: Readiness gate G4 (Cast) has a checklist, including that a cast exists independently of the MC

### Protagonist & Heroines (HER)

- [x] **HER-01**: `/pfs:protagonist` derives proposals for the MC, the central conflict, and the stakes from the world's fault lines and system exploits. It warns, but does not refuse, when G1–G4 are incomplete
- [x] **HER-02**: The author can capture heroine concepts at any phase through a plain-language request that the router sends to the parking lot (no dedicated command); auditions run through `/pfs:interview`
- [x] **HER-03**: A heroine can be developed through audition/interview into a statted sheet with her own snapshots and progression path
- [x] **HER-04**: Each heroine has her own want, wound, and goal, plus a faction tie, independent of the MC
- [x] **HER-05**: The author can place heroine introductions and bond stages within the planned story structure
- [x] **HER-06**: A roster check flags heroines who overlap in role, personality, or arc, and heroines who lose agency after bonding
- [x] **HER-07**: A per-series heat level and heroine-pacing settings in `STATE.md` shape planning
- [x] **HER-08**: Readiness gate G5 (Protagonist/Conflict) has a checklist, and planning skills warn with the options fill gap / continue as draft / record override

### Planning (PLN)

- [x] **PLN-01**: Power-curve planner: a tier-by-book grid, a declared power ceiling, sideways growth axes, a threat ladder that scales with the MC, and planned reset points
- [x] **PLN-02**: With `/pfs:outline`, the author can workshop a series arc and book outlines that follow from the world, cast, progression milestones, and heroine beats
- [x] **PLN-03**: Outline milestones produce planned snapshots for the MC and the heroines
- [x] **PLN-04**: A conflict-mix check flags outlines where every conflict can be solved by getting stronger
- [x] **PLN-05**: A read-only continuity auditor agent checks outlines and planned snapshots against canon
- [x] **PLN-06**: Readiness gate G6 (Outline) has a checklist

### Tooling (TLS)

- [x] **TLS-01**: `validate.mjs` checks schemas/types, duplicate filenames, broken links and orphans, stale `as_of` values, snapshot immutability (via git), harness purity (no content references in the harness), and that templates match the schemas
- [x] **TLS-02**: `snapshot-diff.mjs` shows what changed between two snapshots of a character
- [x] **TLS-03**: `pacing.mjs` reports breakthrough density and tier pacing from planned snapshots
- [x] **TLS-04**: `readiness.mjs` rolls up checklist coverage per gate for a series

## v2 Requirements

### Drafting & Voice

- **DRF-01**: Chapter drafting from outlines, with the tone profile applied
- **DRF-02**: Voice profiling from the author's existing prose and reference-author excerpts
- **DRF-03**: Adaptive anti-slop rules built from annotated problem drafts
- **DRF-04**: Reconciling planned snapshots against what actually ended up in drafts

### Visuals & Portability

- **VIS-01**: Canvas maps generated from notes: realm ladder, faction web, heroine web
- **VIS-02**: Excalidraw generation (likely via Mermaid)
- **PRT-01**: An export script that packages the harness as a clean template for other authors
- **PRT-02**: README and onboarding for other authors

### Safety

- **SAF-01**: A PreToolUse hook that blocks edits to `author_locked` notes

## Out of Scope

| Feature | Reason |
|---------|--------|
| One-shot "write the whole book" generation | Contradicts principle 5 (development through dialogue) |
| Stat math engine / simulation | The author chose design-doc rigor; Claude checks consistency by reading |
| Playable tabletop ruleset | Same reason; the goal is recognizability and appeal, not a game |
| Anti-slop rulebook written up front | Principle 8: rules grow from real problem samples |
| Dataview inline (`key:: value`) fields | Fragile; flat frontmatter only |
| A single editable character sheet whose only history is git | Snapshots must be first-class, queryable notes |
| Auto-applying edits to canon | Claude proposes; the author decides |
| Importing an existing series | The author is starting fresh |
| Multi-user collaboration | Built for one author first |
| 30+ commands | Skill sprawl; budget about 8 user-invocable workflow skills |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| FND-01 | Phase 1 | Complete |
| FND-02 | Phase 1 | Complete |
| FND-03 | Phase 1 | Complete |
| FND-04 | Phase 1 | Complete |
| FND-05 | Phase 1 | Complete |
| FND-06 | Phase 1 | Complete |
| FND-07 | Phase 1 | Complete |
| FND-08 | Phase 1 | Complete |
| FND-09 | Phase 1 | Complete |
| CAN-01 | Phase 2 | Complete |
| CAN-02 | Phase 2 | Complete |
| CAN-03 | Phase 2 | Complete |
| CAN-04 | Phase 2 | Complete |
| CAN-05 | Phase 2 | Complete |
| CAN-06 | Phase 2 | Complete |
| CAN-07 | Phase 2 | Complete |
| CAN-08 | Phase 2 | Complete |
| GEN-01 | Phase 3 | Complete |
| GEN-02 | Phase 3 | Complete |
| GEN-03 | Phase 3 | Complete |
| GEN-04 | Phase 3 | Complete |
| GEN-05 | Phase 3 | Complete |
| GEN-06 | Phase 3 | Complete |
| GEN-07 | Phase 3 | Complete |
| GEN-08 | Phase 3 | Complete |
| GEN-09 | Phase 3 | Complete |
| GEN-10 | Phase 3 | Complete |
| GEN-11 | Phase 3 | Complete |
| GEN-12 | Phase 3 | Complete |
| GEN-13 | Phase 3 | Complete |
| GEN-14 | Phase 3 | Complete |
| GEN-15 | Phase 3 | Complete |
| WLD-01 | Phase 4 | Complete |
| WLD-02 | Phase 4 | Complete |
| WLD-03 | Phase 4 | Complete |
| WLD-04 | Phase 4 | Complete |
| WLD-05 | Phase 4 | Complete |
| WLD-06 | Phase 4 | Complete |
| WLD-07 | Phase 4 | Complete |
| WLD-08 | Phase 4 | Complete |
| WLD-09 | Phase 4 | Complete |
| CHR-01 | Phase 5 | Complete |
| CHR-02 | Phase 5 | Complete |
| CHR-03 | Phase 5 | Complete |
| CHR-04 | Phase 5 | Complete |
| CHR-05 | Phase 5 | Complete |
| CHR-06 | Phase 5 | Complete |
| CHR-07 | Phase 5 | Complete |
| CHR-08 | Phase 5 | Complete |
| CHR-09 | Phase 5 | Complete |
| CHR-10 | Phase 5 | Complete |
| HER-01 | Phase 6 | Complete |
| HER-02 | Phase 6 | Complete |
| HER-03 | Phase 6 | Complete |
| HER-04 | Phase 6 | Complete |
| HER-05 | Phase 6 | Complete |
| HER-06 | Phase 6 | Complete |
| HER-07 | Phase 6 | Complete |
| HER-08 | Phase 6 | Complete |
| PLN-01 | Phase 7 | Complete |
| PLN-02 | Phase 7 | Complete |
| PLN-03 | Phase 7 | Complete |
| PLN-04 | Phase 7 | Complete |
| PLN-05 | Phase 7 | Complete |
| PLN-06 | Phase 7 | Complete |
| TLS-01 | Phase 8 | Complete |
| TLS-02 | Phase 8 | Complete |
| TLS-03 | Phase 7 | Complete |
| TLS-04 | Phase 4 | Complete |

**Coverage:**
- v1 requirements: 69 total
- Mapped to phases: 69
- Unmapped: 0

---
*Requirements defined: 2026-12-11*
*Last updated: 2026-12-12 after Phase 3 planning (GEN-12..GEN-15 added for the extra facets, D-04)*
