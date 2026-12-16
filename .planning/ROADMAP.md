# Roadmap: ProgFantasyStudio

## Overview

ProgFantasyStudio is built in the same order that canon flows through a series. First come the vault conventions and schemas, which every later note must follow. Next is the dialogue and canon-promotion protocol that every workflow ends in. Then the genre facets and tone profiles that worldbuilding draws on. After that, world and system design with readiness gates (G1-G3), then statted characters with an immutable snapshot archive, then protagonist and heroine derivation from the finished world, and finally progression planning and outlines. A last hardening phase adds the full vault validator and snapshot diffing once the data shapes are stable. When v1 is done, the author can build a progression-first world through dialogue and carry it through to a series plan. Drafting comes in a later milestone.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [ ] **Phase 1: Vault Foundation and Conventions** - Folder layout, git/Obsidian config, root CLAUDE.md router, canonical schemas, integer tier/time fields, lint hook, editor output style, `/pfs:` namespace
- [ ] **Phase 2: Dialogue Protocol and Canon Pipeline** - `/pfs:new-series`, series context loading, session logs, `/pfs:promote` to decision notes, canon status ladder, impact pass, parking lot
- [x] **Phase 3: Genre Facets and Tone Profiles** - Core progression module, composable progression/interface/relationship/skin facets, Chuunibyou and Cinematic tones, facet composition in new-series
- [ ] **Phase 4: World and System Workflows with Readiness Gates** - `/pfs:worldbuild` (world and system stages), calendar, world note types, G1-G3 gates in the `/pfs:status` report and `readiness.mjs`, playtest, playability reviewer, devil's advocate, naming conventions
- [ ] **Phase 5: Characters, Snapshot Archive, and Interviews** - Statted sheets, immutable snapshots, relationships, Bases dashboard, DataviewJS as-of queries, snapshot-grounded `/pfs:interview`, templates, G4
- [ ] **Phase 6: Protagonist Derivation and Heroine Workflow** - `/pfs:protagonist` from world fault lines, heroine capture (router) and audition (`/pfs:interview`) from concept to statted sheet, roster checks, heat/pacing settings, G5 and gate-warning behavior
- [x] **Phase 7: Progression Planning and Outline Workshop** - Power-curve planner, `/pfs:outline`, planned snapshots from milestones, conflict-mix check, continuity auditor, G6, `pacing.mjs` (completed 2026-12-16)
- [x] **Phase 8: Vault Integrity Tooling** - Full `validate.mjs` and `snapshot-diff.mjs` built against the settled schemas (completed 2026-12-16)

## Phase Details

### Phase 1: Vault Foundation and Conventions
**Goal**: The vault has fixed conventions (layout, schemas, integer ordering fields, routing, editor stance) that every later workflow writes against, so no note ever needs migrating
**Depends on**: Nothing (first phase)
**Requirements**: FND-01, FND-02, FND-03, FND-04, FND-05, FND-06, FND-07, FND-08, FND-09
**Success Criteria** (what must be TRUE):
  1. The author can open the vault in Obsidian and see a documented layout separating harness (`CLAUDE.md`, `.claude/`, `_studio/`, `scripts/`), author-private (`_author/`), and content (`series/`). A fresh `git clone` restores the curated `.obsidian/` config without workspace/cache noise.
  2. A file Claude writes into the vault keeps its literal content when Obsidian opens it (no Templater execution, no `<% %>` leakage), uses LF line endings, and has an ASCII-safe filename.
  3. Every note type listed in FND-04 has a schema doc in `_studio/schemas/` with `type`, `status`, `schema_version`, and integer ordering fields (`realm_tier`, `t_sort`). When Claude writes a note with off-schema frontmatter, the lint hook flags it.
  4. A plain-language request such as "let's brainstorm a sect" or "interview this character" is routed by the always-loaded `.claude/rules/pfs-core.md` (under 200 lines; the root `CLAUDE.md` stays GSD's) to the right procedure, and workflow commands appear under the `/pfs:` namespace.
  5. With the developmental-editor output style on, Claude asks 1-3 questions per turn, names risks, and gives no unexplained praise.
**Plans**: 7 plans

Plans:
- [x] 01-01-PLAN.md — LF line endings, three-layer folder skeleton + README vault map, package.json, check-foundation.mjs (Wave 1)
- [x] 01-02-PLAN.md — Field registry, 11 note-type schema docs, filename convention, schemas.mjs loader (Wave 2)
- [x] 01-03-PLAN.md — pfs-core.md router/principles, path-scoped rules, Dev Editor output style, settings.json (Wave 2)
- [x] 01-04-PLAN.md — /pfs: plugin with 8 commands (status + stubs), GSD CLAUDE.md reconciliation (Wave 2)
- [x] 01-05-PLAN.md — Frontmatter lint library + PostToolUse hook (TDD) (Wave 3)
- [x] 01-06-PLAN.md — Curated .obsidian/ config, Templater lockdown, types.json from registry (Wave 3, checkpoint)
- [x] 01-07-PLAN.md — Live verification: Templater probe, plugin load, routing, Dev Editor judgement (Wave 4, checkpoints)
**Research**: Likely needed (Templater behavior on externally written files, `/pfs:` namespace mechanism, `@` imports in lazily loaded CLAUDE.md, SessionStart hook on Windows, final skill budget of about 8 — decided 2026-12-11: 8 commands)

### Phase 2: Dialogue Protocol and Canon Pipeline
**Goal**: The author can hold dialogue sessions with Claude in which nothing becomes canon until the author promotes it, and settled decisions survive `/compact` and session ends
**Depends on**: Phase 1
**Requirements**: CAN-01, CAN-02, CAN-03, CAN-04, CAN-05, CAN-06, CAN-07, CAN-08
**Success Criteria** (what must be TRUE):
  1. Running `/pfs:new-series` creates a series skeleton with `STATE.md` and a series `CLAUDE.md` and marks it active. In a new session, Claude's first response reflects that series' STATE and recent decisions.
  2. After a brainstorm, the author can find a session note with Claude's numbered proposals, none marked canon.
  3. Through `/pfs:promote` the author can accept, reject, park, or revise each proposal. Accepted proposals become `D-####` notes before any canon note changes, and every canon edit links back to its decision.
  4. When the author later raises a rejected or parked idea again, Claude points to the earlier decision instead of re-proposing it as new. After an upstream canon change, Claude lists the downstream notes that need review and makes no content edits to them (a metadata-only `needs_review` flag is allowed).
  5. The author can drop an early plot idea into a parking lot, and it stays out of canon and out of world-first ordering.
**Plans**: 8 plans

Plans:
- [x] 02-01-PLAN.md — Lint engine: per-type statuses, decision outcome/status pairing, STATE linted, ACTIVE/PARKING excluded (Wave 1)
- [x] 02-02-PLAN.md — canon.mjs + canon-query CLI: next-id, open proposals, impact scan, check-name, summary (Wave 1)
- [x] 02-03-PLAN.md — Registry: parking + state types, needs_review/review_reason, statuses, session grammar, D-23 filenames, types.json (Wave 2)
- [x] 02-04-PLAN.md — SessionStart hook with series context + narrow canon-query permission (Wave 2)
- [x] 02-05-PLAN.md — SKELETON.md, series/ACTIVE.md, real /pfs:new-series (Wave 3)
- [x] 02-06-PLAN.md — Real /pfs:promote with direct.md and impact.md (Wave 3)
- [x] 02-07-PLAN.md — pfs-core router procedures, /pfs:status line, CAN-07/SC4 rewording, check-foundation canon group (Wave 4)
- [x] 02-08-PLAN.md — Full suite + manual UAT of the dialogue protocol (Wave 5, checkpoint)

### Phase 3: Genre Facets and Tone Profiles
**Goal**: Claude has recognizable, composable genre knowledge and tone profiles to draw on, so worldbuilding questions and suggestions feel like the genres readers know
**Depends on**: Phase 2
**Requirements**: GEN-01, GEN-02, GEN-03, GEN-04, GEN-05, GEN-06, GEN-07, GEN-08, GEN-09, GEN-10, GEN-11, GEN-12, GEN-13, GEN-14, GEN-15
**Success Criteria** (what must be TRUE):
  1. The author can browse `_studio/` and read a core progression module plus facets for cultivation realms, levels/classes, Custom Cultivation (LotM/Cradle-style ladders), system-UI and no-interface, harem, setting skins, and the gacha roster variant, plus dungeon-core, tower-climb, crafting and relationship-none facets. Each has recognizability anchors and a checklist.
  2. When starting a series, the author declares facets and a tone in `STATE.md`. `/pfs:new-series` flags incompatible facet combinations and asks for a primary progression axis when the facets mix.
  3. Under the Chuunibyou profile, Claude's suggestions are dark and sincere with no snark. Where Reverend Insanity and Eminence in Shadow conflict, Reverend Insanity wins, and Code Geass is the model for the hidden-mastermind mode.
  4. Under the Cinematic profile, the same brainstorm prompt produces noticeably different suggestions: snarky dialogue, clear good vs. evil.
**Plans**: 13 plans

Plans:
- [x] 03-01-PLAN.md — Registry: facet, facet-part and tone types, prefix table, composition rules, tone format, fixed facet names, GEN-12..15, types.json (Wave 1, checkpoint)
- [x] 03-02-PLAN.md — lib/facets.mjs composition check, canon-query composition, Composition: unset nudge, facets.test structure tests (Wave 1)
- [x] 03-03-PLAN.md — _core-progression and progression.cultivation-realms facets (Wave 2)
- [x] 03-04-PLAN.md — progression.custom-cultivation and progression.levels-classes facets (Wave 2)
- [x] 03-05-PLAN.md — progression.dungeon-core, tower-climb and crafting facets (Wave 2)
- [x] 03-06-PLAN.md — interface.system-ui, interface.none and relationship.none facets (Wave 2)
- [x] 03-07-PLAN.md — relationship.harem and relationship.gacha-roster facets (Wave 2)
- [x] 03-08-PLAN.md — skin.xianxia, skin.western-fantasy and skin.sci-fi (Wave 2)
- [x] 03-09-PLAN.md — skin.modern and skin.eldritch (Wave 2)
- [x] 03-10-PLAN.md — Chuunibyou and Cinematic tone profiles (Wave 2)
- [x] 03-11-PLAN.md — Composition step in /pfs:new-series, promote composition.md, skeleton wording (Wave 2)
- [x] 03-12-PLAN.md — Tone- and facet-aware pfs-core rules, status note, STUDIO.md index, completeness tests (Wave 3)
- [x] 03-13-PLAN.md — UAT: browsing, new-series composition dry run, side-by-side tone test, revisions (Wave 4, checkpoints)
**Research**: Likely needed (per-facet genre conventions, realm/stat/class naming, LotM pathway/sequence structure; author checks tone profiles against their own reading)

### Phase 4: World and System Workflows with Readiness Gates
**Goal**: The author can build a complete, progression-first world and system through staged dialogue to design-doc rigor, and can see whether it is ready and playable by readers
**Depends on**: Phase 3
**Requirements**: WLD-01, WLD-02, WLD-03, WLD-04, WLD-05, WLD-06, WLD-07, WLD-08, WLD-09, TLS-04
**Success Criteria** (what must be TRUE):
  1. With `/pfs:worldbuild` (world stages, then system stages via `/pfs:worldbuild system`), the author works stage by stage (world: core fantasy, geography, history, factions, economy, calendar; system: ceiling first, ladder, costs, paths, resources, cross-tier fight rules), with a checkpoint after each stage. The results are linked faction, location, technique, item, and glossary notes, plus a calendar that converts dates to integer sort keys.
  2. `/pfs:status` (backed by `readiness.mjs`) shows, by stable item ID, what G1 World, G2 System, and G3 Reader-playability cover and what is missing.
  3. In playtest mode, the author can roll up a hypothetical reader's OC in the system. The read-only playability reviewer reports whether there are 4-5+ pickable paths, an apex who is not the MC, and any signs of a protagonist-only design.
  4. In devil's-advocate mode, Claude stress-tests a proposal against existing canon and known genre pitfalls.
  5. Generated names follow per-culture naming-convention notes and avoid entries on the banned-name list, which grows as real occurrences are added.
**Plans**: 9 plans

Plans:
- [x] 04-01-PLAN.md — Types and fields: location, item, glossary, gate-checklist; covers, gate_waived; calendar/naming/fixed-file docs; types.json (Wave 1, checkpoint)
- [x] 04-02-PLAN.md — readiness.mjs lib + CLI (TDD), allow-list entry and permissions check (Wave 1)
- [x] 04-03-PLAN.md — canon-query date (calendar) and check-names (banned lists), seeded studio BANNED-NAMES.md (Wave 1)
- [x] 04-04-PLAN.md — Core world checklist (CW), STUDIO.md, Covers: proposal line in grammar, parser and open (Wave 2)
- [x] 04-05-PLAN.md — /pfs:worldbuild dispatcher, checkpoint, world stages, naming, system stages (Wave 3)
- [x] 04-06-PLAN.md — Playtest, playability review + read-only reviewer subagent, devil's advocate (Wave 2)
- [x] 04-07-PLAN.md — /pfs:status gate report; promote covers, waive, pass and override gates (Wave 3)
- [x] 04-08-PLAN.md — pfs-core router wiring and check-foundation world group (Wave 4)
- [x] 04-09-PLAN.md — Live UAT on a throwaway series, cleanup (Wave 5, checkpoint)

### Phase 5: Characters, Snapshot Archive, and Interviews
**Goal**: Every character is a statted RPG entity with an immutable, queryable history, and the author can talk to any character as of a specific point in that history
**Depends on**: Phase 4
**Requirements**: CHR-01, CHR-02, CHR-03, CHR-04, CHR-05, CHR-06, CHR-07, CHR-08, CHR-09, CHR-10
**Success Criteria** (what must be TRUE):
  1. The author can create statted sheets for the MC, heroines, and supporting cast using the series' facet sheet-fields, either through Claude or from a Templater template that matches the schema. Each sheet shows its `as_of` snapshot and links to its snapshot history.
  2. `/pfs:snapshot` freezes a character as a snapshot keyed by in-world time, book/chapter, and track. Baseline and actual snapshots cannot be rewritten, and planned snapshots get numbered revisions.
  3. The series dashboard (Bases) shows the cast by realm/tier, latest snapshots, open questions, and gate status. An as-of query (DataviewJS) correctly answers "everyone at realm X as of Year N".
  4. Through `/pfs:interview`, the author can talk to a character as of a named snapshot. The character only knows what that snapshot allows, the author can step out of character at any time, and the transcript is non-canon by default.
  5. The G4 Cast checklist shows in `/pfs:status`, including whether a cast exists independently of the MC. Character-to-character and character-to-faction relationships can be queried.
**Plans**: 11 plans

Plans:
- [x] 05-01-PLAN.md — Registry: facet sheet-fields, query type (22 types), STATE open_questions, session characters, cast schema rules; types.json + DataviewJS data.json (Wave 1, checkpoint)
- [x] 05-02-PLAN.md — lib/cast.mjs names, revisions, as-of resolution; canon-query snapshot-name and as-of (TDD) (Wave 1)
- [x] 05-03-PLAN.md — Write-once PreToolUse guard for baseline/actual snapshots, hook tests, settings check (Wave 1)
- [x] 05-04-PLAN.md — G4 core-cast checklist (CA), readiness default G1-G4, prefix disjointness test (Wave 1)
- [x] 05-05-PLAN.md — lib/cast.mjs head sync, mirrors, hints, open_questions drift; canon-query cast (TDD) (Wave 2)
- [x] 05-06-PLAN.md — Skeleton dashboard.base and queries/as-of.md with mock-dv equivalence tests; backfill (Wave 2)
- [x] 05-07-PLAN.md — Templater character templates (full, line) with render-and-lint test (Wave 2)
- [x] 05-08-PLAN.md — promote/cast.md: head + baseline, mirrors, template sheets, calendar override (Wave 3)
- [x] 05-09-PLAN.md — Real /pfs:snapshot and /pfs:interview (+ grounding.md) (Wave 4)
- [x] 05-10-PLAN.md — Router rows, /pfs:status G4 report, check-foundation cast group (Wave 5)
- [x] 05-11-PLAN.md — Live UAT on a throwaway series, cleanup (Wave 6, checkpoint)
**Research**: Likely needed (DataviewJS groupBy/sort/first for latest-snapshot-per-character on the installed version; Bases formulas and `.base` syntax)
**UI hint**: yes (note: the "UI" here is an Obsidian Bases dashboard, not a web frontend; `/gsd:ui-phase` may be skipped if it doesn't apply)

### Phase 6: Protagonist Derivation and Heroine Workflow
**Goal**: The author can derive the MC, conflict, and stakes from the finished world, and develop distinct heroines with their own agency whose bonds with the MC are placed in the story
**Depends on**: Phase 5
**Requirements**: HER-01, HER-02, HER-03, HER-04, HER-05, HER-06, HER-07, HER-08
**Success Criteria** (what must be TRUE):
  1. `/pfs:protagonist` proposes MC, central conflict, and stakes options tied to named world fault lines and system exploits. When G1-G4 are incomplete it warns, but still proceeds.
  2. The author can capture a heroine concept at any point by saying so in plain language (the router logs it to the parking lot). Through audition and interview, she becomes a statted sheet with her own snapshots, progression path, want, wound, goal, and faction tie.
  3. The author can place each heroine's introduction and bond stages in the planned story structure. The pacing follows the series' heat level and heroine-pacing settings in `STATE.md`.
  4. The roster check flags heroines who overlap in role, personality, or arc, and heroines who lose agency after bonding.
  5. When G5 is incomplete, planning skills offer three choices: fill the gap, continue as draft, or record an override.
**Plans**: 9 plans

Plans:
- [x] 06-01-PLAN.md — Registry: premise type, heroine fields and bond patterns, heat and pacing enums, love-interest role (Wave 1)
- [x] 06-02-PLAN.md — Faction optional for the MC, love-interest in templates and docs (Wave 2)
- [x] 06-03-PLAN.md — G5 core checklist, harem retag, G5 in gate defaults (Wave 1)
- [x] 06-04-PLAN.md — roster.mjs, canon-query roster and roadmap (Wave 1)
- [x] 06-05-PLAN.md — Heat and pacing through promote, skeleton folders and roadmap view, session context (Wave 2)
- [x] 06-06-PLAN.md — /pfs:protagonist and premise promote (Wave 3)
- [x] 06-07-PLAN.md — Heroine audition, promote, placement and overlap waiver (Wave 3)
- [x] 06-08-PLAN.md — Three-choice G5 behavior, status, router, hero check group (Wave 4)
- [x] 06-09-PLAN.md — Live UAT on a throwaway series, cleanup (Wave 5, checkpoint)
**Research**: Likely needed (heroine route and bonding beat structure from VN/gacha design; sources were thin)

### Phase 7: Progression Planning and Outline Workshop
**Goal**: The author can turn the world, cast, and heroines into a series arc and book outlines whose power progression is paced, capped, and consistent with canon
**Depends on**: Phase 6
**Requirements**: PLN-01, PLN-02, PLN-03, PLN-04, PLN-05, PLN-06, TLS-03
**Success Criteria** (what must be TRUE):
  1. The author can fill a power-curve plan: a tier-by-book grid under a declared ceiling, with sideways growth axes, a threat ladder that scales with the MC, and planned reset points.
  2. With `/pfs:outline`, the author can workshop a series arc and book outlines built from the world, cast, progression milestones, and heroine beats. Outline milestones produce planned snapshots for the MC and heroines.
  3. The conflict-mix check flags an outline where every conflict can be solved by getting stronger. `pacing.mjs` reports breakthrough density and tier pacing from the planned snapshots.
  4. The read-only continuity auditor reports where outlines or planned snapshots contradict canon, and G6 Outline coverage shows in `/pfs:status`.
**Plans**: 7 plans

Plans:
- [x] 07-01-PLAN.md — Outline, snapshot, session and filename contracts; plans/ folder (Wave 1)
- [x] 07-02-PLAN.md — pacing.mjs with tests and the D-17 permission entry (Wave 1)
- [x] 07-03-PLAN.md — G6 checklist OL-01..OL-07 and readiness defaults (Wave 1)
- [x] 07-04-PLAN.md — Continuity auditor and outline promote path with planned snapshots (Wave 2)
- [x] 07-05-PLAN.md — Real /pfs:outline: power curve and book workshop (Wave 2)
- [x] 07-06-PLAN.md — Router, /pfs:status G6 and outline check group (Wave 3)
- [x] 07-07-PLAN.md — Live UAT on a throwaway series, cleanup (Wave 4, checkpoint)

### Phase 8: Vault Integrity Tooling
**Goal**: The author can check the whole vault's integrity and see exactly how a character changed between any two snapshots
**Depends on**: Phase 7
**Requirements**: TLS-01, TLS-02
**Success Criteria** (what must be TRUE):
  1. Running `validate.mjs` reports schema/type violations, duplicate filenames, broken links and orphans, stale `as_of` values, and any template whose keys don't match its schema.
  2. `validate.mjs` flags any edit to a baseline or actual snapshot after it was first committed, and any content reference that leaked into the harness.
  3. Running `snapshot-diff.mjs` on two snapshots of a character shows what changed (tier, stats, abilities, relationships).
  4. A clean vault passes validation with no false positives on the sample series built during Phases 2-7.
**Plans**: 5 plans

Plans:
- [x] 08-01-PLAN.md — `scripts/lib/validate.mjs` and unit/git-repo tests for all 7 integrity checks (Wave 1)
- [x] 08-02-PLAN.md — `scripts/lib/snapshot-diff.mjs`, `scripts/snapshot-diff.mjs`, and unit/CLI tests (Wave 1)
- [x] 08-03-PLAN.md — `scripts/validate.mjs` CLI, CLI tests, and harness wiring (`package.json`, `pfs-core.md`, `status`, `check-foundation.mjs`) (Wave 2)
- [x] 08-04-PLAN.md — Full-lifecycle sample-series validation, multi-snapshot diff test, and live UAT sign-off (Wave 3, checkpoint)
- [ ] 08-05-PLAN.md — Gap closure: committed snapshot renames and deletions, wider harness purity rule (Wave 1)

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Vault Foundation and Conventions | 7/7 | Complete | 2026-12-11 |
| 2. Dialogue Protocol and Canon Pipeline | 8/8 | Complete | 2026-12-12 |
| 3. Genre Facets and Tone Profiles | 13/13 | Complete | 2026-12-12 |
| 4. World and System Workflows with Readiness Gates | 0/TBD | Not started | - |
| 5. Characters, Snapshot Archive, and Interviews | 0/TBD | Not started | - |
| 6. Protagonist Derivation and Heroine Workflow | 5/9 | In Progress|  |
| 7. Progression Planning and Outline Workshop | 7/7 | Complete | 2026-12-16 |
| 8. Vault Integrity Tooling | 4/4 | Complete   | 2026-12-16 |
