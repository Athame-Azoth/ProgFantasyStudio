# Feature Research

**Domain:** AI-assisted worldbuilding and story-planning studio for progression fantasy, LitRPG, cultivation, and HaremLit (Obsidian vault + Claude Code harness)
**Researched:** 2026-12-11
**Confidence:** MEDIUM overall. Competitor features: MEDIUM (vendor docs and reviews). Genre craft: MEDIUM (community craft writing plus close familiarity with the canonical works; the genre has little formal literature). Harem structure specifics: LOW-MEDIUM (thin published craft advice, so mostly derived from patterns in the works themselves).

---

## 1. Competitive Landscape: What Comparable Tools Do

| Tool | Core Model | Relevant Features | What It Lacks for This Genre |
|------|-----------|-------------------|------------------------------|
| **World Anvil** | Web world wiki + RPG toolkit | Article templates (character, species, organization, magic system), statblocks and sheets for 100+ RPG systems plus custom statblock templates, parallel/era-split timelines filterable by character, family trees, maps, novel planner with plot templates | No progression-over-time model for a character. Statblocks are static, with no snapshot history. No AI dialogue. Heavy UI. |
| **Campfire Writing** | Modular paid modules (about 17-18) | Characters (custom fields), Magic module (rules, limitations, "consistency"), Timeline with multiple plotlines, Arcs module linking emotional/physical arc beats to timeline events, Relationships, Species, Items, Languages | Magic module is generic, not a tiered ladder. No statted sheets. No versioning. No AI partner. |
| **Plottr** | Visual timeline/outliner | Per-book and series-level timelines, Series Bible, 40+ beat templates, character sheets, filter by character/place/tag. Has said publicly it is not building AI in. | Planning only. No system/stat modeling. |
| **Scrivener** | Manuscript + research binder | Binder, corkboard, custom metadata, snapshots of *text* (a "snapshot" precedent) | No world model. Drafting-first. |
| **Novelcrafter** | AI writing + Codex | Codex entries injected into AI context. **Progressions**: addenda to a Codex entry that the AI only sees at or after a given scene, so it does not mention a scar or rank before it exists. Matrix view of progressions. | Progressions are free text, not statted. Assumes drafting. No genre logic. |
| **Sudowrite Story Bible** | AI pipeline | Braindump → Synopsis → Genre/Style → Characters → Worldbuilding → Outline → Scenes → Draft. Card-based worldbuilding, "Generate All Characters", Brainstorm tool, outline templates including a Romance outline | One-shot generation pipeline, the opposite of principle 5. Generic genre handling. |
| **LegendKeeper** | Wiki + atlas maps + boards (training-data knowledge, LOW confidence) | Fast linked wiki, interactive pinned maps, whiteboards, timelines, templates | No stats or progression. |
| **Obsidian TTRPG ecosystem** | Plugins + vault templates | Fantasy Statblocks (Markdown statblocks, custom layouts), Statblock Forge, TTRPG UI Toolkit (fictional calendars, timelines), Sheetsmith, RPG Manager. Common pattern: Dataview + Templater + YAML frontmatter | Built for running games, not for novelists planning growth across books. No LitRPG/cultivation templates found. |

**Takeaways**
1. Every tool has a world wiki, character sheets, a timeline, and outline templates. These are table stakes.
2. **No tool models a character as a statted entity that changes over time with planned-vs-actual tracking.** Novelcrafter Progressions (time-gated text) and Scrivener snapshots (text versions) come closest. The snapshot archive is the biggest open gap and lines up with principle 4.
3. **No tool knows the genre.** Campfire's "Magic" and World Anvil's "magic system" are blank forms. None of them knows what a realm ladder, a bottleneck, a blue box, or a heroine bonding arc is.
4. AI tools treat dialogue as generation (Sudowrite) or as context injection (Novelcrafter). None offers editor-style *modes* such as interview, devil's advocate, or playtesting. That is the second big gap.
5. Because the project avoids plugins beyond Dataview/Templater/Canvas/Excalidraw, Fantasy Statblocks is out. Sheets should be plain Markdown + YAML frontmatter, rendered with Dataview. This is also more portable.

---

## 2. Genre Craft Requirements (what the knowledge modules must encode)

These describe the *content* the harness must know so it can prompt, check, and propose. Each list doubles as a "recognizability checklist" (principle 2).

### 2.1 LitRPG: what makes it recognizable

| Element | Canonical Forms | Design Decisions the Author Must Make |
|---------|----------------|----------------------------------------|
| **The System** | Diegetic interface (blue boxes / system messages), sometimes with its own personality (DCC's AI, the Primal Hunter system's restraint) | Does the System have a personality or agenda? Who made it? Does it lie? How much of it can characters see? |
| **Stats/attributes** | STR/AGI/END/INT/WIS/VIT/PER/LUCK variants. Free points vs. fixed per-level gains | Number of stats, what each one does in fiction, whether numbers are shown on the page and how often |
| **Levels and XP** | Character level, class level, profession level (Primal Hunter splits race/class/profession). XP curves | Level cap per tier, what a level is "worth" in fiction |
| **Classes** | Base → advanced → prestige/legendary. Evolutions at thresholds. Hidden/unique classes | Class tree, how classes are unlocked, rarity tiers, what makes a class "unique" |
| **Skills** | Active/passive, skill levels, rarity (Common → Uncommon → Rare → Epic → Legendary → Mythic/Divine), skill fusion/evolution | Skill acquisition rules, slot limits, how skills evolve |
| **Tiers/grades** | Letter ranks (F → SSS), Iron/Bronze/Silver/Gold/Diamond (HWFWM), level-band tiers (E/D/C/B/A/S) | Tier names, what crossing a tier changes qualitatively |
| **Items/loot** | Rarity colours, sets, soulbound, crafting professions | Loot economy, whether crafting is a reader-pickable path |
| **Dungeons/instances/floors** | DCC floors, instance rules, tutorials, boss rewards | World structure as "zones" with level ranges |
| **Titles/achievements** | Firsts, kills, hidden achievements, server-wide announcements | Announcement scope (global, local) |
| **System message formatting** | Bracketed or boxed text, consistent template per message type | A style guide per message type (level up, skill gain, quest, warning) |

**Craft notes:** Readers forgive unbalanced numbers but not *inconsistent* ones. Repeating full stat sheets inflates word count and is a common reader complaint, so the plan should decide sheet-reveal cadence. The best-loved systems have rules the protagonist exploits, not just numbers that go up (MEDIUM: recurring community consensus).

### 2.2 Cultivation: what makes it recognizable

| Element | Canonical Forms | Design Decisions |
|---------|----------------|------------------|
| **Realms** | Body Tempering → Qi Condensation/Gathering → Foundation Establishment → Core Formation (Golden Core) → Nascent Soul → Soul Formation/Spirit Severing → ... → Immortal/Ascension | Realm names, count, and what each one *qualitatively* changes (lifespan, flight, divine sense, soul) |
| **Sub-stages** | Early/Mid/Late/Peak, or 1st-9th layers | Granularity, which affects pacing (more sub-stages give more small wins) |
| **Energy types** | Qi, spiritual energy, essence (RI's primeval essence), aura, plus elemental/attribute affinities. Non-Chinese analogues: LotM's Sequences/Pathways and potions | Source, purity grades, affinities, what conflicts with what |
| **Foundation/talent** | Spirit roots, constitutions, aptitude grades (RI's A-D aptitude), meridians | Is talent fixed? How can it be overcome? (core underdog lever) |
| **Techniques** | Cultivation methods (how you advance) vs. martial/combat techniques vs. secret arts. Graded Mortal/Earth/Heaven/... | Technique grades, how they're acquired, the inheritance/legacy trope |
| **Bottlenecks** | Breakthroughs need insight, resources, or circumstances. Failed breakthroughs cause injury or qi deviation | Bottleneck rules per realm. **These are pacing gates.** |
| **Tribulations** | Heavenly lightning at major realms, heart-demon trials | What triggers them, whether they can fail fatally |
| **Dao/comprehension** | Dao, intent, laws, concepts (sword intent, domains) | The "qualitative" axis that runs alongside the "quantitative" realm axis |
| **Resources** | Pills (graded), spirit stones (currency), herbs, beast cores, treasures, inheritances | Economy, scarcity, alchemy/forging as reader-pickable paths |
| **Social structure** | Sects (outer/inner/core/elder), clans, imperial courts, rogue cultivators, demonic/orthodox split | Faction map, how ranks map to cultivation realms, face/reputation |
| **Lifespan** | Realms extend lifespan, which creates the "elders hoarding power" stagnation | Generational pressure, ancient monsters |

**Non-Chinese cultivation** (LotM, Cradle, Western/sci-fi analogues): keep the *structural* elements (ladder of qualitative stages, energy manipulation, technique acquisition, bottleneck/risk, resource economy) and re-skin the vocabulary. LotM is the template: Pathways = paths, Sequences = realms, potions + "acting method" = technique + insight-gated bottleneck, loss of control = qi deviation. This supports a unified framework (see Section 5).

### 2.3 Power curves, ceilings, and avoiding power creep

The craft consensus (MEDIUM: several craft guides plus long-running r/ProgressionFantasy and ScribbleHub discussion) supports these features:

1. **Visible ceiling early.** Readers need to know roughly how high the mountain goes. Reveal a known peak (an Ascended Saint, an S-rank, a god) early, even if it later turns out not to be final. → *Feature: power-ceiling declaration in the system doc.*
2. **Plan the curve in advance.** Map realm/level milestones to books and arcs before plotting. Unplanned growth causes runaway escalation. → *Feature: progression-pacing plan (realm × book/arc grid), planned snapshots.*
3. **Mountain range, not taller peak.** Expand horizontally (new axes: dao comprehension, professions, faction power, items, allies, political leverage) instead of only adding tiers. → *Feature: multi-axis progression (vertical tier + horizontal axes) in the schema.*
4. **Qualitative tier changes.** Each major tier should change *what kind* of problem the character can solve (flight, lifespan, divine sense, domain), not only make numbers bigger. → *Feature: "what changes at this tier" required field.*
5. **Scale the world with the MC.** Antagonist tiers, stakes, and geography should step up with the MC (village → sect → region → continent → realm). → *Feature: threat/stakes ladder aligned to the power ladder.*
6. **Problems strength can't solve.** Social, political, moral, romantic, and informational conflicts keep tension when the MC out-levels local threats. → *Feature: conflict-type mix check in outline planning.*
7. **Setbacks and costs.** Injuries, crippled cultivation, resource debt, lost class, tribulation risk. → *Feature: per-arc setback field and cost-of-power fields in the system.*
8. **Big-fish/little-pond resets.** Move to a higher-tier region or plane, the classic xianxia "ascend to the upper realm" reset. → *Feature: tier-reset points marked on the progression plan.*
9. **Pacing of small wins.** Readers want a progression beat roughly every few chapters (sub-stage, skill, item, insight). → *Feature: progression-beat density report from snapshots (helper script).*

### 2.4 HaremLit / heroine-based plotting

Published craft writing on this is thin (LOW-MEDIUM). The following comes from recurring patterns in Men's Adventure / LN / gacha-adjacent works plus general romance-arc structure:

| Element | Pattern | Feature Implication |
|---------|---------|--------------------|
| **Heroine concept** | Each heroine has a distinct archetype *and* a distinct function: combat role, faction tie, emotional need, progression path | Heroine sheet = character sheet + romance fields (archetype, want/need, wound, what she gives MMC, what MMC gives her, faction hook, combat/party role) |
| **Introduction staggering** | Heroines arrive one or two per book/arc, not all at once. An early anchor heroine (often book 1) sets the tone | Heroine roadmap: intro book/arc per heroine, with a check for crowding |
| **Bonding arc** | Meet → friction/test → shared crisis → vulnerability reveal → commitment/acceptance into the group. Usually tied to a shared progression event (a breakthrough together, saving her clan) | Bond-stage tracker per heroine, tied to snapshots and arcs |
| **Integration** | Existing heroines react to the new one. Group dynamic (jealousy, sisterhood, hierarchy) is its own arc | Relationship web between heroines, not only heroine-to-MMC (Canvas) |
| **Distinctness** | The common failure is interchangeable heroines or heroines who stop having agency after bonding | Distinctness check (voice, goal, power path, role overlap matrix) and a "post-bond agency" check |
| **Progression coupling** | Heroines often progress *with* the MMC (party, dual cultivation, contracted familiar/summon in gacha-likes) | Heroines get snapshots too. Check whether each heroine's power keeps her relevant |
| **Gacha/VN influence** | Each heroine has a "route" with a self-contained arc; rarity/element/role framing | Optional "route" framing: each heroine arc plans as a mini-story with its own climax |

**Heat level** must be a per-series setting (closed door / fade / explicit). It shapes planning, but v1 does not draft, so only the setting and planning implications are needed.

### 2.5 Tone profiles in craft terms

| Dimension | **Chuunibyou** (Reverend Insanity, Eminence in Shadow) | **Cinematic** (Dungeon Crawler Carl, HWFWM, Primal Hunter) |
|-----------|------------------------------------------------------|-------------------------------------------------------------|
| Moral frame | Amoral or self-defined. MC's philosophy is the axis (Fang Yuan's ruthless pragmatism; Cid's "mastermind in the shadows" fantasy) | Good vs. evil, or at least clear sympathies. Heroic or anti-authority MC |
| MC stance | Sincere about his own grandeur. Plans, schemes, inner monologue as manifesto | Reactive-improvisational. Wisecracks under pressure |
| Humour | None (RI), or dramatic irony where the MC is sincere and the world misreads him (EiS) | Snark, banter, absurdity (DCC's show/announcer), found-family humour |
| Narration | Aphoristic, declarative, philosophical asides. Big named moves and titles taken seriously | Punchy, visual, set-piece driven. Action choreography like film beats |
| Stakes | Personal will vs. heaven/fate. Losses are cold and accepted | Survival of companions and innocents. Losses are mourned |
| System/world | Cruel, indifferent, Darwinian (RI's world rewards ruthlessness) | Often satirical or antagonistic system (DCC's game show), or a fair-but-harsh one (Primal Hunter) |
| Secondary cast | Tools, rivals, or misunderstanding admirers (EiS Shadow Garden) | Party/team with banter. Allies matter |
| Planning implications | Scheme layering, reveal timing, misunderstanding engines, philosophy beats | Set-piece cadence, banter-pair design, villain clarity, ensemble arcs |
| Dialogue modes most used | Devil's advocate (is the scheme airtight?), philosophy interview | Banter test, set-piece brainstorm |

The profile should be a **parameter file** that changes brainstorming defaults, checklists, and interview voice. It is not a separate workflow. Note that EiS is chuunibyou *played as comedy through dramatic irony* while RI is played straight, so the profile probably needs a sub-setting: "sincere-straight" vs. "sincere-misunderstood" (author to confirm).

---

## 3. Feature Landscape

### Table Stakes (Users Expect These)

Missing any of these makes the studio feel worse than World Anvil/Campfire plus a chat window.

| # | Feature | Why Expected | Complexity | Notes |
|---|---------|--------------|------------|-------|
| T1 | **Studio/series vault structure** (one root, folder per series: world, system, cast, plans) | Every competitor has project containers. Needed for "many series" | LOW | Fixed folder convention plus a series index note |
| T2 | **World wiki notes** (locations, factions, history, cultures, species) with YAML frontmatter + wikilinks | World Anvil/Campfire/LegendKeeper baseline | LOW | Templater templates per type, Dataview-friendly frontmatter |
| T3 | **Progression system design doc** (tiers/realms, stats, abilities, resources, rules, costs, ceiling) | The genre's core artefact. Campfire's Magic module is the generic equivalent | MEDIUM | Schema from the unified framework (Section 5) |
| T4 | **Character sheets as statted entities** | Principle 4. World Anvil statblocks are the precedent | MEDIUM | Markdown + YAML. Stats in frontmatter so Dataview can query them. Body for narrative |
| T5 | **Faction/organization notes** with ranks mapped to power tiers | Sects/guilds are central to both genres | LOW | Frontmatter: tier range, territory, allies/enemies |
| T6 | **Timeline** (in-world calendar + events) | Every competitor has one | MEDIUM | In-world date convention (Year/Month or custom calendar) used by snapshots and events. Dataview table view |
| T7 | **Outline templates / beat structures** (book, arc, chapter-plan level) | Plottr, Sudowrite, World Anvil all ship beat templates | LOW-MEDIUM | Include progression-aware beats, not only Save the Cat |
| T8 | **Relationship mapping** | Campfire Relationships, World Anvil family trees | LOW | Frontmatter links plus Canvas for visuals |
| T9 | **Conversational brainstorming** with checkpoints (Claude proposes, author decides) | Baseline for any AI partner. Principle 5 | LOW | CLAUDE.md routing plus a "propose 3 options, ask" convention |
| T10 | **Context-aware AI** (reads the relevant world/system/cast notes before answering) | Novelcrafter Codex / Sudowrite Story Bible baseline | MEDIUM | Routing rules for which notes to load per procedure. Keep notes small and linkable |
| T11 | **Queryable views** (character roster, items, factions, realm listings) | Dataview is a stated requirement. Competitors have filtering | LOW-MEDIUM | Dashboard notes with Dataview queries. Must degrade to readable Markdown without plugins |
| T12 | **Item/technique/skill catalogue notes** | World Anvil/Campfire Items. LitRPG and cultivation run on abilities and loot | LOW | Templates per entity type with grade/rarity fields |
| T13 | **Series bible / glossary** of terms | Plottr series bible. Genre is jargon-heavy | LOW | Auto-collectable via Dataview on `type: term` |

### Differentiators (Competitive Advantage)

These are aligned with the Core Value (progression-first world built through dialogue) and the gaps found in Section 1.

| # | Feature | Value Proposition | Complexity | Notes |
|---|---------|-------------------|------------|-------|
| D1 | **Character snapshot archive** versioned by in-world date, book/chapter, and planned vs. actual | No competitor does this. Lets the author plan growth years ahead and diff plan against page | HIGH | One note per snapshot (immutable), with `character`, `in_world_date`, `book`, `chapter`, `status: planned/actual`, and stats in frontmatter. The "current" sheet links to the latest actual. Biggest design risk, so it needs schema care early |
| D2 | **Snapshot diff + progression-pacing report** (helper script) | Shows "what changed between Book 1 end and Book 2 start" and flags gaps or too-fast jumps | MEDIUM | Script reads frontmatter. Outputs Markdown report. Depends on D1 schema stability |
| D3 | **Genre-aware recognizability checklists** (LitRPG, cultivation, LotM-style, sci-fi analogue) | Claude flags missing canonical elements ("no bottleneck rule for Core Formation") | MEDIUM | Checklists from Section 2, stored as module files |
| D4 | **Reader-playability check** ("could a reader pick their own path?") | Principle 6. No tool does this. Mirrors game design ("which class would I pick?") | MEDIUM | Checks: at least N viable archetypes/paths, non-MC exemplars of each, paths that aren't strictly dominated, a "build your OC" walkthrough |
| D5 | **Power-curve planner** (tier × book/arc grid, ceiling declaration, horizontal axes, tier-reset points, threat ladder) | Encodes anti-power-creep craft (2.3) directly | MEDIUM | Plan note plus planned snapshots. Report cross-checks against antagonist tiers |
| D6 | **Dialogue modes** (Section 4): interview, devil's advocate, playtest, etc. | Editor-partner behaviour no competitor offers | MEDIUM | Mostly CLAUDE.md procedures plus a few commands. Grounded in snapshots |
| D7 | **Character interview/roleplay grounded in a specific snapshot** | "Interview Year 3 Fang Yuan", where the character knows only what that snapshot knows. Similar to Novelcrafter's time-gated progressions, but conversational | MEDIUM | Depends on D1. Loads snapshot plus timeline up to that date. Out-of-character exit command. Can write interview notes back to the character |
| D8 | **Heroine workflow** (concept → sheet → intro placement → bond-stage arc → integration → distinctness check) | Principle 7. No tool supports ensemble-romance planning tied to progression | MEDIUM-HIGH | Heroine roadmap note. Bond-stage frontmatter on snapshots. Overlap matrix |
| D9 | **Foundation gating** (warn/refuse to plot before world and system are complete) | Principle 3. Other tools let you do anything in any order | LOW-MEDIUM | Completeness criteria per series (status fields on world/system docs). Plotting procedures check them first |
| D10 | **Derive protagonist/conflict/stakes from the world** | Inverts the usual "character first" flow. Principle 3 | MEDIUM | Procedure: scan factions, tensions, system exploits, and underdog levers, then propose MC concepts that sit at fault lines |
| D11 | **Tone profiles as parameters** (Chuunibyou, Cinematic) shaping brainstorm defaults and checklists | Genre-specific tonal control at the planning stage | LOW-MEDIUM | Profile file per tone (Section 2.5). Series frontmatter `tone:` |
| D12 | **Genre composition** (a series can be LitRPG + cultivation + harem, or sci-fi cultivation) | Real progression fantasy mixes genres (e.g. HWFWM, Primal Hunter). No tool supports this | MEDIUM | Unified core + composable modules (Section 5) |
| D13 | **System-message style guide** per series (blue-box templates by message type) | Recognizability. Keeps future drafting consistent | LOW | Generated in the system pass. Used heavily in v2 |
| D14 | **Visual maps via Canvas/Excalidraw** (realm ladder, faction web, heroine web, class tree) | Visual planning à la Plottr/LegendKeeper | MEDIUM | Canvas JSON can be generated by Claude/script. Excalidraw better hand-edited. Use Canvas for generated output |
| D15 | **"Everyone at realm X in Year 3" queries** | Turns the snapshot archive into a world-state view, e.g. for threat calibration | MEDIUM | Dataview over snapshot notes. Needs a consistent numeric tier index (`tier_index: 4.2`) alongside display names |
| D16 | **Vault validation script** (missing frontmatter, broken links, snapshot ordering, tier names that aren't in the system) | Keeps a growing vault consistent without a maths engine | MEDIUM | Reports only. Never auto-fixes without the author |

### Anti-Features (Commonly Requested, Often Problematic)

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| **One-shot "generate my world/book"** | Fast, impressive | Violates principle 5. Produces generic output and takes ownership away from the author | Staged procedures that propose options at checkpoints |
| **Stat math engine / combat simulator / balance solver** | Feels rigorous for LitRPG | Explicitly out of scope. Huge cost. Readers don't audit numbers, they notice inconsistency | Design-doc rigor plus Claude consistency review plus a validation script for *structural* consistency (names, ordering) |
| **Playable ruleset / character builder app** | "Readers could play it" | Out of scope. Turns into a game project | Reader-playability *check* (D4) and "build your OC" walkthrough as a dialogue mode |
| **Up-front anti-slop/voice rulebook** | Common AI-writing advice | Principle 8: generic rules produce more slop, and there are no drafts yet in v1 | Defer to v2. Store reference excerpts only |
| **Many slash commands** | Discoverability | Rigid. Fights the conversational model. Maintenance burden | ~5-8 commands for structured workflows (new series, world pass, system pass, snapshot, interview, heroine intro, outline). Everything else via natural-language routing |
| **Heavy plugin dependencies** (Fantasy Statblocks, Meta Bind, Dataview JS everywhere) | Prettier sheets | Constraint violation. Breaks portability and readability without plugins | YAML + Markdown tables. DQL (not DataviewJS) where possible |
| **Mutable single character sheet with edit history in git only** | Simpler | Can't hold *planned* future states. Can't query "Year 3". Git history isn't queryable in Obsidian | Immutable snapshot notes (D1) |
| **Free-text-only tiers** ("Golden Core") with no ordering | Natural | Can't sort, compare, or query across genres | Display name plus numeric `tier_index` defined in the system doc |
| **Separate full workflow per genre** | Seems clean | Duplication. Can't mix genres (D12) | Unified core + modules |
| **Auto-applying Claude edits to canon** | Speed | Erodes author control. Silent canon drift | Propose → author approves → write. Mark AI-proposed notes `status: proposed` until accepted |
| **Collaboration/multi-user, publishing/sharing portals** (World Anvil-style) | Competitor parity | Out of scope for v1 | Keep the harness generic so a template can be extracted later |
| **Huge always-loaded context** (load the whole vault every time) | "AI knows everything" | Token cost, confusion, stale facts | Per-procedure context lists. Load the snapshot relevant to the date |

---

## 4. Dialogue Modes for the Developmental-Editor AI

Implement as named procedures in CLAUDE.md, routed by plain language. Only the starred ones need slash commands.

| Mode | Purpose | Grounding | Complexity |
|------|---------|-----------|------------|
| **Spitball / Brainstorm** | Divergent idea generation, several options, no commitment | Series premise + tone profile + genre modules | LOW |
| **Socratic / Question-led** | Claude asks targeted questions to fill design gaps (design-doc completion) | Completeness checklist for the current doc | LOW |
| **Worldbuild pass*** | Structured walk through world sections to a "complete" status | World template + genre checklist | MEDIUM |
| **System design pass*** | Builds the progression system: ladder, stats, abilities, costs, ceiling, reader paths | Unified schema + modules | MEDIUM |
| **Character interview*** | Claude plays the character at a given snapshot. Author asks questions | Snapshot + timeline up to its date + relationships | MEDIUM |
| **Roleplay scene** | Freeform in-character improv between characters to discover dynamics (not drafting) | Multiple snapshots | MEDIUM |
| **Devil's advocate / Stress test** | Attacks a design: exploits, plot holes, "why doesn't the elder just kill him?", power-creep risks | System doc + power curve plan | LOW |
| **Playtest / Reader-as-player** | Claude plays a reader creating an OC in the world: which path, how do I advance, what's fun | System doc + archetypes (D4) | MEDIUM |
| **Consistency review** | Reads related notes and flags contradictions | Linked notes + validation script output | MEDIUM |
| **Trope audit / Recognizability check** | Compares against the genre checklist. Flags missing or overused tropes | Genre modules | LOW |
| **Heroine audition** | Pitch heroine concepts, interview them, test chemistry with the MMC | Heroine template + MMC snapshot | MEDIUM |
| **Derive-from-world** | Proposes MC / conflict / stakes from world fault lines | Complete world + system (gated) | MEDIUM |
| **Outline workshop*** | Builds book/arc outlines tied to progression milestones and heroine roadmap | Power-curve plan + heroine roadmap + cast | MEDIUM |
| **Snapshot*** | Captures a planned or actual character state | Current sheet + system schema | LOW-MEDIUM |
| **Retrospective / "What did we decide?"** | Summarises decisions into the relevant notes (decision log) | Session + notes | LOW |

Cross-cutting rule: every mode ends with an explicit **checkpoint**: what to write to the vault, which note, and whether it's `proposed` or `canon`.

---

## 5. Recommendation: Unified Progression Core + Composable Genre Modules

**Recommendation: neither pure modular nor pure skins. Use a unified progression core schema with composable genre modules that both re-skin vocabulary *and* add genre-specific mechanics.**

Why:
- **Pure skins fail.** Cultivation has mechanics with no LitRPG equivalent (tribulations, dao comprehension, lifespan, qi deviation). LitRPG has things cultivation lacks (System entity, blue boxes, class trees, XP). A pure re-skin loses recognizability, which breaks principle 2.
- **Pure separate modules fail.** They can't be mixed (HWFWM-style LitRPG with essence cultivation, sci-fi cultivation), cross-genre queries break, and the snapshot schema gets duplicated.
- **The structural overlap is real.** LotM shows that "ladder of qualitative stages + energy + technique acquisition + gated breakthroughs + resource economy" carries across settings. That shared structure is the core.

**Core schema (every series):**
- `Ladder`: ordered tiers with `tier_index`, display name, sub-stages, a "what changes qualitatively" field, gate/bottleneck rule, typical lifespan/population share
- `Axes`: primary vertical axis plus 0-N horizontal axes (dao, professions, reputation, bloodline)
- `Attributes`: stat list (may be hidden/narrative-only for cultivation)
- `Abilities`: skills/techniques with grade, source, evolution rules
- `Resources`: currencies, consumables, rarity grades
- `Costs & Risks`: failure modes, setbacks
- `Ceiling`: known peak, and what lies beyond it (hidden or revealed)
- `Paths/Archetypes`: reader-pickable builds (feeds D4)
- `Interface`: how characters perceive progress (System UI, divine sense, potion digestion, none)

**Modules (composable, one file set each):** `litrpg`, `cultivation-xianxia`, `cultivation-mystic` (LotM-style), `scifi-progression`, `harem-heroine`, `ln-vn-gacha`. Each module provides (a) a vocabulary mapping onto core fields, (b) extra fields and mechanics (e.g. `tribulation`, `system_messages`), (c) a recognizability checklist, (d) template partials for sheets, (e) dialogue-mode prompts. A series lists `modules: [litrpg, cultivation-xianxia, harem-heroine]` and `tone: cinematic` in frontmatter.

`harem-heroine` is a *structural* module (plot/cast), not a progression module. That is a reason to call these "modules" rather than "skins".

---

## Feature Dependencies

```
[T1 Vault structure]
    └──requires──> nothing (foundation)

[Core progression schema + modules (S5)]
    └──requires──> [T1]
[T3 System design doc] ──requires──> [Core schema]
[T2 World wiki], [T5 Factions], [T6 Timeline/calendar] ──require──> [T1]

[T4 Character sheet] ──requires──> [T3] (tier names, stats) + [T6] (dates)
    └──> [D1 Snapshot archive] ──requires──> [T4] + [T6] + book/chapter IDs
             ├──> [D2 Diff/pacing report]
             ├──> [D7 Snapshot-grounded interview]
             ├──> [D15 Realm-X-in-Year-N queries] (also requires tier_index from T3)
             └──> [D5 Power-curve planner] (planned snapshots)

[D9 Foundation gating] ──requires──> completeness status fields on T2/T3/T5
[D10 Derive MC/conflict/stakes] ──requires──> [D9] passing
[D8 Heroine workflow] ──requires──> [T4/D1] + [D10 MMC exists] + harem module
[Outline workshop (T7+)] ──requires──> [D5] + [D10] + [D8 if harem]

[D3 Recognizability], [D4 Reader-playability] ──enhance──> [T3]
[D11 Tone profiles] ──enhance──> all dialogue modes
[D14 Canvas maps] ──enhance──> T3 (ladder), T5 (factions), D8 (heroine web)
[D16 Validation script] ──enhances──> everything (after schemas stabilise)

[Auto-apply edits] ──conflicts──> [Principle 5 checkpoints]
[Mutable single sheet] ──conflicts──> [D1 planned snapshots]
```

### Dependency Notes

- **The snapshot schema (D1) is the keystone.** Interviews, pacing reports, world-state queries, the power-curve planner, and heroine bond tracking all read it. Design it early, together with `tier_index` and the in-world date format. Changing it later forces vault-wide migration.
- **The tier index and calendar convention must come before sheets.** Snapshots need sortable dates and comparable tiers across genre vocabularies.
- **Gating (D9) needs completeness criteria defined during the world/system phases**, or there is nothing to gate on.
- **The heroine workflow follows the MMC** because bonding arcs are defined relative to the MMC's snapshots and the outline.
- **Validation and diff scripts come last within v1.** Building them before the schemas settle wastes effort.

## MVP Definition

### Launch With (v1)

- [ ] T1 vault structure + root CLAUDE.md routing. Everything depends on it
- [ ] Core progression schema + LitRPG and cultivation modules (+ harem-heroine). Needed for genre composition and recognizability
- [ ] T2/T5/T6/T12/T13 world note templates + calendar convention. The world-first principle
- [ ] T3 system design pass with D3 recognizability + D4 reader-playability checks. Core Value
- [ ] T4 character sheets + D1 snapshot archive. Principle 4, biggest differentiator
- [ ] D6 dialogue modes: brainstorm, Socratic, devil's advocate, playtest, interview (D7). Principle 5
- [ ] D9 gating → D10 derive MC/conflict/stakes. Principle 3
- [ ] D8 heroine workflow. Principle 7
- [ ] D5 power-curve planner → book/arc outline workshop. "Through to planning" endpoint
- [ ] D11 tone profiles (Chuunibyou, Cinematic). Stated requirement, low cost
- [ ] T11/D15 Dataview dashboards

### Add After Validation (v1.x)

- [ ] D2 snapshot diff / pacing report script, once several snapshots exist to diff
- [ ] D16 vault validation script, once the vault is large enough for drift to appear
- [ ] D14 generated Canvas maps (realm ladder, faction web, heroine web), once data shapes are stable
- [ ] Extra modules: `cultivation-mystic` (LotM), `scifi-progression`, `ln-vn-gacha`, when the author starts a series that needs them
- [ ] D13 system-message style guide. Valuable but used mainly in drafting

### Future Consideration (v2+)

- [ ] Drafting loop, voice profiling, adaptive anti-slop (principle 8). Needs real drafts
- [ ] Planned-vs-actual reconciliation against drafted chapters. Needs drafts
- [ ] Template extraction for other authors. Structural goal only

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| T1 Vault structure + CLAUDE.md routing | HIGH | LOW | P1 |
| Core schema + modules | HIGH | MEDIUM | P1 |
| T3 System design pass | HIGH | MEDIUM | P1 |
| T4 + D1 Sheets + snapshots | HIGH | HIGH | P1 |
| D6/D7 Dialogue modes + interview | HIGH | MEDIUM | P1 |
| D3/D4 Recognizability + playability checks | HIGH | MEDIUM | P1 |
| D9/D10 Gating + derive MC/conflict | HIGH | MEDIUM | P1 |
| D5 Power-curve planner | HIGH | MEDIUM | P1 |
| D8 Heroine workflow | HIGH | MEDIUM-HIGH | P1 |
| T7 Outline workshop | HIGH | MEDIUM | P1 |
| D11 Tone profiles | MEDIUM | LOW | P1 |
| T11/D15 Dataview dashboards | MEDIUM | LOW-MEDIUM | P1 |
| T2/T5/T6/T12/T13 World templates | HIGH | LOW | P1 |
| D2 Diff/pacing script | MEDIUM | MEDIUM | P2 |
| D16 Validation script | MEDIUM | MEDIUM | P2 |
| D14 Canvas maps | MEDIUM | MEDIUM | P2 |
| D13 System-message style guide | LOW (v1) | LOW | P2 |
| Extra genre modules | MEDIUM | LOW-MEDIUM each | P2 |
| Drafting / voice / anti-slop | HIGH (later) | HIGH | P3 (v2) |

## Competitor Feature Analysis

| Feature | World Anvil | Campfire | Novelcrafter / Sudowrite | Our Approach |
|---------|-------------|----------|--------------------------|--------------|
| Character sheets | Statblocks for 100+ RPG systems, custom templates; static | Custom-field sheets; no stats | Codex/cards; free text | YAML-statted sheets using the series' own system schema |
| Change over time | Timelines separate from sheets | Arcs module links beats to timeline | Novelcrafter Progressions (scene-gated text) | Immutable snapshots by date/book/chapter, planned vs. actual, queryable |
| Magic/progression system | Generic article template | Magic module (rules, limits) | Worldbuilding cards | Unified ladder schema + genre modules + recognizability and playability checks |
| AI collaboration | None/minimal | None | Generation pipeline / context injection | Named editor dialogue modes with checkpoints; author approves all canon |
| Plot planning | Novel planner, plot templates | Timeline/plotlines | Outline from synopsis (Sudowrite) | Outline derived from world + power curve + heroine roadmap; gated on foundation |
| Romance/ensemble | None specific | Relationships module | Romance outline template (Sudowrite) | Heroine roadmap, bond stages, distinctness/agency checks |
| Data ownership | Cloud | Cloud/app | Cloud | Local Markdown in git; readable without plugins |

## Sources

- Novelcrafter Progressions docs: https://www.novelcrafter.com/help/docs/codex/progressions-codex-details (MEDIUM; docs last updated May 2025)
- Novelcrafter Codex additions: https://www.novelcrafter.com/docs/codex/additions/
- Sudowrite Story Bible docs: https://docs.sudowrite.com/using-sudowrite/1ow1qkGqof9rtcyGnrWUBS/what-is-story-bible/jmWepHcQdJetNrE991fjJC ; changelog https://feedback.sudowrite.com/changelog/worldbuilding-unlimited-characters-and-more
- Campfire reviews: https://selfpublishing.com/campfire-writing-review/ , https://kindlepreneur.com/campfire-review/ , https://campfirewriting.com/worldbuilding-tools
- World Anvil RPG/author pages: https://www.worldanvil.com/rpg-gamemaster , https://www.worldanvil.com/author (vendor claims)
- Plottr: https://plottr.com/series-bible-software/ , https://plottr.com/
- Obsidian TTRPG plugins: https://community.obsidian.md/plugins/obsidian-5e-statblocks , https://community.obsidian.md/plugins/statblock-forge , https://community.obsidian.md/plugins/ttrpg-ui-toolkit , https://community.obsidian.md/plugins/sheetsmith
- Power curves/creep: https://www.iwrity.com/writing-progression-fantasy-guide , https://crrowenson.com/magic-systems/the-basics-of-power-arcs-in-litrpg-magic-systems/ , https://www.bookishelf.com/how-to-write-litrpg/ , https://www.scribblehubforum.com/goto/post?id=553522 , r/ProgressionFantasy "progression treadmill" thread
- Harem structure (thin): https://beneaththetangles.com/2019/08/12/on-harem-romances/ , https://forums.j-novel.club/topic/2702/how-to-build-a-harem/1
- Genre element lists and tone analysis: from close familiarity with the canonical works named in PROJECT.md (Reverend Insanity, Eminence in Shadow, Dungeon Crawler Carl, He Who Fights With Monsters, Primal Hunter, Lord of the Mysteries, Cradle). MEDIUM. The author should validate this against their own reading.
- LegendKeeper: training-data knowledge only (LOW). Search returned no current information.

---
*Feature research for: progression-fantasy worldbuilding and planning studio*
*Researched: 2026-12-11*
