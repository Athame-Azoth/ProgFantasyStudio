# Pitfalls Research

**Domain:** Obsidian vault + Claude Code harness for dialogue-driven worldbuilding and series planning in Progression Fantasy / LitRPG / Cultivation / HaremLit
**Researched:** 2026-12-11
**Confidence:** MEDIUM overall
- Tooling (Claude Code memory/skills behaviour): HIGH. Checked against the official code.claude.com docs.
- Obsidian/Dataview/Templater gotchas: MEDIUM. Dataview docs plus several forum reports that agree.
- Genre craft failures: MEDIUM to LOW. Reader forums and craft blogs agree on the themes, but these are opinions, not authoritative sources.
- AI-assistant failures: MEDIUM. Peer-reviewed and arXiv homogenization studies, plus well-known model behaviour.

> **Phase labels.** No roadmap existed when this was written, so pitfalls map to these *topic phases*. The roadmapper should rename them to match the real phase numbers.
> - **P-Foundation**: vault layout, frontmatter schema, CLAUDE.md, Windows conventions, git
> - **P-Genre**: genre knowledge modules (LitRPG, cultivation, HaremLit, sci-fi analogues)
> - **P-Dialogue**: dialogue protocol, canon/decision logging, propose-then-write, anti-sycophancy stance
> - **P-World**: worldbuilding and progression-system workflow, reader-playability checks
> - **P-Character**: character sheets, snapshots, Dataview queries
> - **P-Interview**: character interview and roleplay mode
> - **P-Heroine**: heroine workflow
> - **P-Tone**: tone profiles
> - **P-Planning**: protagonist/conflict derivation and arc/book outlines (gated by world completeness)
> - **P-Tooling**: helper scripts, vault validation, Canvas/Excalidraw

---

## Critical Pitfalls: Family A (Tooling / Harness)

### A1: Decisions live only in the conversation and vanish (canon amnesia)

**What goes wrong:**
The author and Claude spend an hour settling that "Core Formation has 3 sub-stages, not 9." The session compacts or ends. Next session, Claude proposes 9 sub-stages again, or writes a character sheet that contradicts the decision.

**Why it happens:**
Each Claude Code session starts with a fresh context. The official docs say that after `/compact` only the project-root CLAUDE.md is re-injected, and that "if an instruction disappeared after compaction, it was given only in conversation." Dialogue-first design (principle 5) produces most of its decisions *in conversation*, which is exactly the content that gets lost.

**How to avoid:**
- Make "write the decision down" a step inside every dialogic workflow, not something left for the end. Each settled point goes to the vault right away: the canonical note, plus a per-series `decisions.md` / decision log (date, decision, rationale, alternatives rejected).
- Record **rejected** ideas too (`status: rejected`, with the reason). That stops Claude re-proposing them, a very common annoyance.
- At session start, workflows read the series' canon index or decision log before proposing anything.
- Give every world/system note a `status:` frontmatter field (`idea | draft | canon | rejected | superseded`). Claude must treat only `canon` as binding.

**Warning signs:**
Claude re-asks questions the author already answered, proposes previously rejected ideas, or the author starts saying "we already decided this."

**Phase to address:** P-Dialogue (protocol), P-Foundation (status field in schema)

---

### A2: CLAUDE.md bloat and context rot

**What goes wrong:**
The root CLAUDE.md grows into a 600-line encyclopedia: all 9 principles in essay form, genre primers, tone profiles, routing tables, formatting rules. Adherence drops. Claude follows some rules at random and ignores others.

**Why it happens:**
Every new failure gets patched with "one more rule." Official docs: *"target under 200 lines per CLAUDE.md file. Longer files consume more context and reduce adherence."* `@imports` **do not** save context, because imported files load alongside the importing file. Contradicting instructions make Claude "pick one arbitrarily."

**How to avoid:**
- Root CLAUDE.md should hold only: the principles in one line each, a routing table (intent → skill), vault layout, the frontmatter contract, and the propose-then-write rule. Target well under 200 lines.
- Genre knowledge, tone profiles and workflow procedures go in **skills** (descriptions always in context, bodies load on demand; keep SKILL.md under 500 lines with reference files alongside) or **path-scoped rules** (`.claude/rules/*.md` with `paths:`).
- Per-series CLAUDE.md files in each series folder load on demand when Claude touches files there. They are good for series-specific canon pointers, but subdirectory CLAUDE.md files are cut off past a per-file character limit (40K chars on a 200K context), so keep them short too.
- Use HTML comments for maintainer notes. They are stripped before injection.
- Run a periodic "prompt audit" of instruction files for contradictions.

**Warning signs:**
CLAUDE.md over ~150 lines, repeated "IMPORTANT" markers, rules that only apply to one workflow, Claude ignoring a rule that is plainly present.

**Phase to address:** P-Foundation (set the budget and structure), revisit at every phase transition

---

### A3: Claude overwrites author decisions and author prose

**What goes wrong:**
Asked to "add a faction," Claude rewrites the whole `world.md`, smoothing over the author's wording, dropping details, or quietly "improving" a canon rule. Or the author is editing a note in Obsidian while Claude rewrites the same file, and one set of changes is lost.

**Why it happens:**
LLMs prefer regenerating whole files to surgical edits. CLAUDE.md is "context, not enforced configuration," so a rule saying "don't overwrite" is a request, not a guarantee.

**How to avoid:**
- **Propose-then-write** is a hard protocol: Claude shows the proposed change (diff or added block), the author approves, Claude makes a targeted Edit.
- Mark author-owned content. For example, `author_locked: true` in frontmatter, or an `%% AUTHOR %%` block convention. A **PreToolUse hook** can block Write/Edit on locked files. That is the officially documented way to *enforce* a rule rather than request it.
- Git is the safety net: commit (or let the author commit) at checkpoint boundaries so any overwrite can be reverted. Prefer many small notes to a few giant ones, which limits how much one bad write can damage.
- Tell the author (in onboarding docs) not to edit a note in Obsidian while Claude is mid-edit on it.

**Warning signs:**
Diffs touch lines nobody asked about; the author says "that's not what I wrote"; whole-file Write calls show up on existing canon notes.

**Phase to address:** P-Dialogue (protocol), P-Foundation (git and lock convention), P-Tooling (hook)

---

### A4: Frontmatter drift breaks Dataview silently

**What goes wrong:**
"Everyone at realm X in Year 3" returns nothing, or the wrong people. Causes:
- One sheet uses `realm: Foundation Establishment`, another `Realm: "[[Foundation Establishment]]"`, another `cultivation_stage: FE`.
- A string field is a list in some notes.
- In-world dates like `Year 3, Month of Frost` can't be compared.
- Realms stored as text can't be ordered ("everyone *above* Core Formation").

**Why it happens:**
Claude improvises field names when no schema exists. Templater templates and Claude's direct writes drift apart. Obsidian's Properties UI can convert a string property to a list. YAML duplicate keys don't error (the last one wins). Unquoted wikilinks in YAML break parsing. Dataview fails *silently*: missing rows, not errors.

**How to avoid:**
- Write **one frontmatter schema doc** per note type (character, snapshot, realm, faction, technique, heroine, arc). Templater templates and Claude both follow it. Include `type:` and `schema_version:` on every note.
- **Store ordering as integers next to links:** `realm: "[[Core Formation]]"`, `realm_rank: 4`, `sub_stage: 2`. Use `level: 37` for LitRPG. This is what makes "realm ≥ X" queries possible.
- **In-world time as integers, never Dataview dates:** `year: 3`, `day: 112` (or `tick:` as a single sortable ordinal), plus a human label field. Fictional calendars must not use YAML date types.
- Always quote wikilinks in YAML. Use lowercase snake_case keys only. Lists always as YAML lists, even with one item.
- Add a **vault validator script** (P-Tooling) that checks required keys, types, and enumerations against the schema, and run it after Claude writes.

**Warning signs:**
A Dataview table is shorter than expected; the same concept appears under two key names; `realm` values have different spellings.

**Phase to address:** P-Foundation (schema), P-Character (realm_rank and timeline fields), P-Tooling (validator)

---

### A5: Templater vs. Claude direct-write conflicts

**What goes wrong:**
Claude creates a note inside a folder that has a Templater **folder template**, and Templater fires on file creation. The note gets duplicated frontmatter, raw `<% tp.* %>` code, or Claude's content mangled or replaced. Or Claude copies a template file verbatim, so `<% %>` tags end up literally in canon notes.

**Why it happens:**
"Trigger Templater on new file creation" listens for vault create events, and Obsidian sees files created externally. Forum reports show the behaviour differs depending on whether the file is empty, open in a pane, or moved in by a script. It is not well documented, so treat it as unpredictable (MEDIUM confidence).

**How to avoid:**
- **Choose one creation path per note type and document it.** Recommended: Templater templates are for the *author* creating notes in Obsidian. Claude creates notes from a **plain-Markdown skeleton** (same schema, no `<% %>` code) kept next to each template, or from the template with the Templater code already resolved.
- Exclude the templates folder from triggers. Consider turning on "only trigger if the file is open in a pane" so Claude's background writes aren't processed.
- Test the actual behaviour in this vault in P-Foundation before building workflows on top of it.

**Warning signs:**
`<%` appears in non-template notes; doubled `---` blocks; frontmatter keys appear twice.

**Phase to address:** P-Foundation (test plus convention), P-Character (templates)

---

### A6: Windows path, filename and encoding traps

**What goes wrong:**
- Note titles with genre-typical punctuation fail to save or break links. Examples: `Realm: Nascent Soul`, `Sword Saint?`, `"The Heavenly Dao"`, `Tier <S>`. Windows forbids `: ? * " < > | \ /`.
- Case-insensitive NTFS makes `Heavenly Sword.md` and `heavenly sword.md` collide.
- Deep nesting (`Series/World/Systems/Cultivation/Realms/Sub-stages/...`) plus long titles hits the 260-character MAX_PATH limit in some tools.
- Helper scripts write mojibake. Python's default encoding on Windows is cp1252 in versions before UTF-8 mode became the default (check the installed version). PowerShell 5.1 `Out-File`/`>` writes UTF-16LE, which Obsidian and Dataview can't parse as YAML.
- CRLF/LF churn makes every git diff show whole-file changes.

**How to avoid:**
- Filename rules in the schema doc: ASCII-safe titles, use aliases (`aliases:` in frontmatter) for display names with punctuation, no colons.
- `.gitattributes` with `* text=auto eol=lf` for `.md`.
- All scripts open files with explicit `encoding="utf-8"` (Python) or `-Encoding utf8NoBOM` (PowerShell 7). Prefer Python or Node over PowerShell 5.1 for helpers.
- Keep folder depth to 3-4 levels below the series root.

**Warning signs:**
Strange characters (`â€™`) in notes; git shows a full-file diff for a one-line change; "file not found" for notes that exist.

**Phase to address:** P-Foundation

---

### A7: Command/skill sprawl and accidental auto-invocation

**What goes wrong:**
The harness grows 30+ slash commands (`/new-realm`, `/new-technique`, `/new-sect`, `/level-up`...). The author can't remember them, they overlap, and their descriptions eat context. Worse, a model-invocable skill like "snapshot character" fires mid-brainstorm because the author said "what if she levels up here?", and writes files during what should have been spitballing.

**Why it happens:**
Every workflow feels like it deserves a command. Skill descriptions are always in context (each truncated at 1,536 chars), and Claude auto-loads skills it judges relevant.

**How to avoid:**
- Cap v1 at roughly 6-8 skills, matching PROJECT.md's "small set": start-series, worldbuild pass, system design pass, character sheet/snapshot, interview, heroine intro, plan arc, validate. Everything else stays conversational, routed by CLAUDE.md.
- Set **`disable-model-invocation: true` on every skill that writes or creates files** (snapshot, start-series), so only the author can trigger them. Leave read-only and advisory skills (genre reference, reader-playability review) auto-invocable.
- Put genre knowledge in skill *reference files*, not separate commands.

**Warning signs:**
The author asks "what was the command for...?"; two skills do nearly the same thing; files appear that nobody asked for.

**Phase to address:** P-Foundation (skill budget), every phase that adds a skill

---

### A8: Single source of truth violated, so the vault becomes unmaintainable

**What goes wrong:**
Realm names, stat definitions and faction ranks are restated in dozens of notes. The author renames "Nascent Soul" to "Infant Spirit," and 40 notes go stale. Snapshots from before a system redesign reference stats that no longer exist. By book 2 nobody trusts the vault.

**Why it happens:**
Claude writes self-contained notes and inlines facts for convenience. Worldbuilding vaults become write-only archives.

**How to avoid:**
- Each fact is defined in **exactly one note**. Everywhere else uses a wikilink, so Obsidian's rename updates links.
- Snapshots record `system_version:` (pointing to the system note's version). When the system changes, the validator lists snapshots built on older versions.
- Snapshots should be **diffs plus key stats, not full copies of prose**. Store narrative description in the character's main note.
- The validator reports orphan notes, broken links, and canon notes with no inbound links.

**Warning signs:**
The same table copy-pasted in several notes; grep finds an old name still in use; the author edits in Obsidian and Claude's next output contradicts the edit.

**Phase to address:** P-Foundation (convention), P-Character (versioning), P-Tooling (validator)

---

### A9: Snapshot archive explosion and planned/actual confusion

**What goes wrong:**
Snapshots per character × per chapter × planned and actual means thousands of files. Nobody can tell which snapshot is "current." Planned snapshots for Year 5 get queried as if they were facts, and interview mode grounds a character in a *planned* future state.

**How to avoid:**
- Snapshot only at **milestones**: realm/level breakthroughs, class change, book end, and major arc beats. Not every chapter.
- Required fields: `snapshot_of`, `timeline_ordinal`, `book`, `chapter`, `kind: planned | actual`, `supersedes`.
- Mark "current" explicitly, either with a `current_snapshot:` link on the character note or by querying the max `timeline_ordinal` where `kind = actual`.
- Interview mode must name which snapshot it is grounded in. Default to the latest `actual` one, or the latest planned one at or before a chosen point on the timeline.

**Phase to address:** P-Character, P-Interview

---

### A10: The principle-3 gate is too rigid, or not there at all

**What goes wrong (both directions):**
- *Too absent:* Claude happily plots chapter 1 when the world has no power ceiling defined (the principle-3 violation).
- *Too rigid:* the author has a great plot idea at 2am and the harness refuses to talk about it, so the author goes around it.
- *Worldbuilder's disease:* "complete world" is never defined, so planning never begins.

**How to avoid:**
- Define a concrete **World Readiness Checklist**: progression ladder with ceiling, costs/limits of power, power economy (how resources, techniques and advancement are obtained), at least 3 reader-pickable paths/archetypes, major factions and their power tiers, geography scale map, what is *above* the visible ceiling. Planning workflows check it and **warn plus show what's missing**. They don't hard-refuse.
- Add a **parking lot** (`ideas/plot-parking-lot.md`) where premature plot ideas get captured with `status: idea` and are deliberately not developed yet.
- The checklist doubles as the "done enough" signal against endless worldbuilding.

**Phase to address:** P-World (checklist), P-Planning (gate)

---

## Critical Pitfalls: Family B (Craft / Genre and AI-Assistant)

### B1: Blown power ceiling and power creep

**What goes wrong:**
The protagonist outgrows the world by book 3. Every new threat has to be bigger and the numbers balloon. Or the setting resets with an "upper realm," where the MC ascends and is weak again, a trope readers tire of when overused. Principle 1 ("new highs to reach for") fails.

**Why it happens:**
Systems are designed from the bottom up with no top defined. Escalation gets improvised book by book. Reader forums consistently complain that rapid realm-jumping "devalues the realm divisions."

**How to avoid:**
- Design the **ceiling first**: the top of the ladder, who stands there, and what it would take. Make several tiers above the MC *visible* early. Cradle (Will Wight) is a well-known example of laddered visible tiers.
- Make a **progression budget**: map realms/levels to books/arcs before plotting (planned snapshots support this). Make sure there are enough rungs for the planned series length.
- Build **horizontal growth** into the system (new techniques, synergies, artifacts, territory, followers, mysteries, sequences) so progress isn't only vertical.
- Treat **world-scale reveals** (new continent, higher plane) as a planned resource with a set budget, not an emergency patch.

**Warning signs:**
Late-book enemies only differ by bigger numbers; the MC skips realms; there is no named entity above the MC's projected endgame.

**Phase to address:** P-World (ceiling and ladder), P-Planning (progression budget per arc)

---

### B2: A world built only around the protagonist (principle-6 failure)

**What goes wrong:**
The system has one special path: the MC's unique class, the forbidden technique, the "System chose only you." Readers can't picture themselves in the world because there's nothing for *them* to be. NPCs have no progression of their own.

**Why it happens:**
Protagonist-first thinking leaks in. Claude, asked to "make it interesting," defaults to a chosen-one exception.

**How to avoid:**
- Run a **Reader-Playability review** as a standing check in P-World:
  - Could a reader roll a character here? List 5+ viable paths/classes/sequences/schools with distinct fantasies.
  - Can someone *not* the MC reach the top?
  - What do ordinary practitioners do all day?
  - Does every faction have its own progression goals?
- Reference models: Lord of the Mysteries Pathways and Sequences, DCC/MMO class rosters, the sect/school variety in wuxia.
- Derive the MC's uniqueness *from* the system's rules (a rare combination, an unusual choice, a cost others won't pay), not as an exception to them.
- Stat NPCs and rivals with the same sheet format as the MC (principle 4 already pushes this way).

**Warning signs:**
The system doc mentions the MC; only one path is described in detail; "unique" or "only" shows up in the MC's power description.

**Phase to address:** P-World, P-Genre (archetype libraries)

---

### B3: Unrecognizable systems (principle-2 failure)

**What goes wrong:**
Claude invents a "novel" system: 11 resonance axes, no levels, no classes, no stages. Readers who came for LitRPG or cultivation don't get the comfort of the familiar. Or two genres are combined (level and realm) with no defined relation, giving two parallel progress currencies that confuse readers.

**How to avoid:**
- Genre modules list the **recognizability anchors** each system must hit:
  - LitRPG: levels, classes/skills, stats, loot/rarity, quests, status screen.
  - Cultivation: named major realms, energy (qi/mana analogue), techniques/manuals, bottlenecks/tribulations, sects.
  - LotM-style: potion/sequence pathway, acting/digestion analogue.
- Novelty goes *on top of* these anchors.
- For multi-genre series, require a declared **primary progression axis** and a written conversion or relationship rule (for example, "a level cap gates realm breakthrough").

**Phase to address:** P-Genre (anchors), P-World (axis declaration)

---

### B4: Stat bloat, meaningless numbers, blue-box overload

**What goes wrong:**
15 stats where 4 matter. Damage numbers in the millions by book 2. Status screens that repeat information the reader already has. Planning docs that specify every stat at every snapshot but never say what a stat *does*. Craft sources consistently name walls of stat windows "without narrative purpose" as the most common LitRPG failure.

**How to avoid:**
- **Each stat must pass a "show it in a scene" test**: the system doc states what it does in-world and at what thresholds it changes behaviour. Cut any stat that fails.
- Define **number-scale rules** (soft caps, logarithmic tiers, rarity bands) in the system doc so growth stays readable.
- Sheets separate **headline stats** (shown to readers) from bookkeeping.
- For later drafting (out of v1 scope but design now): a blue-box policy per tone profile, covering when screens appear and at what density.

**Warning signs:**
Stats nobody references in any scene plan; numbers grow without a scale rule; a sheet longer than the character's personality section.

**Phase to address:** P-World (stat definitions), P-Character (sheet design), P-Genre

---

### B5: Cultivation realm inflation

**What goes wrong:**
Nine major realms × nine minor stages × early/mid/late/peak, so the MC "breaks through" every chapter and it means nothing. Or realms exist only as names, with no qualitative change in what a cultivator *can do*. Readers specifically call heavy sub-stage granularity "a sign realms aren't going to get explored." Low-realm characters routinely beating high-realm ones makes "all that cultivation seem just for show."

**How to avoid:**
- Every major realm needs a **qualitative unlock** (flight, spiritual sense, domain, lifespan jump, new technique tier) and a **cost or bottleneck**.
- Allow sub-stages only where the plan will actually *dwell*.
- Document **cross-realm combat rules** in the system: how big the gap is, and which narrow, costly exceptions exist (formations, artifacts, sacrifice). Then hold to them.
- Run a pacing report (P-Tooling) on breakthroughs per arc from planned snapshots.

**Phase to address:** P-Genre, P-World, P-Tooling

---

### B6: Heroines as interchangeable accessories

**What goes wrong:**
Every heroine meets the MMC the same way, has one archetype trait (tsundere / kuudere / genki), no goal that isn't about him, no faction ties, and no progression track. She **falls behind on power** and becomes dead weight, or becomes a trophy collected and then forgotten. Over time they all drift into one median voice. AI writing-tool vendors themselves name "homogenization" of love interests as the default failure.

**How to avoid:**
- The heroine template requires:
  - her own **want, wound and goal independent of the MMC**
  - a faction or world tie
  - a **progression path in the same system** with planned snapshots alongside the MMC's
  - a distinct **voice note** and interview-mode grounding
  - a "what does she do that nobody else in the cast can" slot
- A **heroine roster check**: compare heroines on archetype, role (combat/support/info/political), path, and meeting pattern, and flag duplicates.
- Vary **bonding arc structure** (rivals-to-allies, rescue, contract, childhood friend, enemy faction) so meetings don't repeat.
- Put a cap on simultaneous active routes per arc so the plan can actually *serve* each heroine.

**Warning signs:**
Heroines that can be swapped in a scene with no changes; a heroine with no planned snapshot after her bonding arc; all meetings are "MMC rescues her."

**Phase to address:** P-Heroine (template plus roster check), P-Character (shared progression tracking)

---

### B7: AI sycophancy: "Great idea!" and no pushback

**What goes wrong:**
Claude praises every proposal, never flags that a new rule breaks the power ceiling or contradicts canon, and "yes-ands" the author into an inconsistent world. That makes it useless as a developmental editor.

**How to avoid:**
- Give the dialogue protocol an explicit **editor stance**: after any proposal, check it against canon and the principles. Name concrete risks ("this makes Core Formation trivial given the rule in [[Realm Ladder]]"), then defer to the author's decision.
- No praise without a reason. Prefer "this works because X; it costs Y" to compliments.
- Keep "devil's advocate" and "playtester" lenses as named moves the author can call on.

**Warning signs:**
No objection raised in several sessions; contradictions found later that Claude should have caught.

**Phase to address:** P-Dialogue

---

### B8: Generic "AI-slop" ideas and homogenized tropes

**What goes wrong:**
Every sect is the "Azure Cloud Sect." Every villain is a young master. Names recur: Kael, Lyra, Elara, Thorne, Voss, Aethelgard. Every system has an "Arcane" class. Research backs this up: LLM ideas are measurably more similar *to each other* than human ideas are, and ChatGPT-assisted ideation produced less semantically distinct ideas. Homogenization shrinks sharply when the model has more specific context and when the author revises rather than accepts.

**Note on principle 8:** generic anti-slop *prose* rules are out of v1, correctly. Anti-slop for *ideas and names* is a different problem and does belong in v1 brainstorming.

**How to avoid:**
- **Ground every brainstorm in the series' own canon**: read the world/system notes first. Specific context is the documented antidote.
- Offer options with deliberately **different axes** (not 5 variations of one idea). Include at least one weird or low-probability option, and say which option is the "obvious genre default."
- **Naming:** derive names from the world's own linguistic or cultural rules (a naming-conventions note per culture). Keep a per-series **banned/overused name list** that grows from real occurrences (in the adaptive spirit of principle 8).
- Have the author pick, mutate, or combine options rather than accept a single proposal.

**Warning signs:**
The author says "that feels generic"; the same names or sect templates turn up across series; options differ only in surface details.

**Phase to address:** P-Dialogue (brainstorm protocol), P-World (naming conventions), P-Genre

---

### B9: Writing too much instead of asking; premature plotting

**What goes wrong:**
One message produces a 3,000-word world bible, a cast of 12, and a three-book outline. That is the "one-shot" generation principle 5 forbids. The author is left editing Claude's world rather than building their own. The opposite failure also happens: an interrogation of 15 questions at once.

**How to avoid:**
- **Turn budget:** each dialogic turn covers one topic, asks 1-3 focused questions, and offers short options. No canon file is written until the author confirms.
- Workflows are **checkpointed stages** (for example, a system pass: core fantasy → energy/currency → ladder → ceiling → paths → costs → factions). Claude doesn't move to the next stage unprompted.
- A planning-request detector (in CLAUDE.md routing) sends plot requests through the readiness gate (A10).

**Phase to address:** P-Dialogue, P-World, P-Planning

---

### B10: Tone-profile contamination (Claude's default voice leaks in)

**What goes wrong:**
Claude's default register is mildly quippy and hedging. In a **Chuunibyou** series (Reverend Insanity, Eminence in Shadow: sincere, dark, no snark), brainstormed dialogue, villain concepts and technique names come out snarky or self-aware. Claude also tends to soften dark material, add moral nuance the author didn't ask for, or "subvert" tropes the author wants played straight.

**How to avoid:**
- Tone profiles hold **do/don't lists drawn from concrete reference examples**: technique-naming style, villain sincerity, humour allowance, moral framing. Every brainstorm and interview in that series loads the profile.
- An explicit "play the genre straight unless asked" rule: no unrequested deconstruction or subversion, and no editorialising about genre conventions (harem dynamics, ruthless protagonists).
- Profiles grow from observed misses (consistent with principle 8).

**Phase to address:** P-Tone (should land before or alongside P-World, since tone shapes brainstorming)

---

### B11: Interview/roleplay mode breaks character or leaks omniscience

**What goes wrong:**
In a character interview, the character knows things they shouldn't yet (future plans, secrets from other notes), talks in Claude's voice, or slips into assistant mode ("As Lin Feng, I'd be happy to help!"). Roleplay also makes up "facts" that are then treated as canon.

**How to avoid:**
- Ground the interview in **one snapshot plus a knowledge boundary** (what this character knows at this point on the timeline). Keep the author's planning notes out of the persona.
- Give interview transcripts `status: idea`. Facts born in roleplay only become canon after the author promotes them through the decision log.
- An explicit exit/OOC convention (for example `((ooc))`).

**Phase to address:** P-Interview

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| No frontmatter schema doc; "Claude will be consistent" | Faster start | Dataview queries silently wrong; mass migration later | Never |
| Realms/levels as strings only (no `realm_rank`) | Simpler YAML | Can't query "at or above realm X"; manual work forever | Never |
| Fictional dates in YAML date fields | Looks natural | Dataview mis-parses or can't sort | Never; use integer ordinals plus a label |
| Full-copy snapshots every chapter | Complete history | Thousands of files, stale data, slow Dataview | Never; milestone snapshots only |
| All genre knowledge inline in CLAUDE.md | Everything "always known" | Context rot, lower adherence | Only for the first few days of prototyping |
| Restating facts in multiple notes | Self-contained notes | Rename/redesign drift | Only in clearly labelled summaries that link to the source |
| Author-specific content in harness core (skills, templates) | Quick personalisation | Breaks the "shareable template" goal | Never; keep it in series folders or CLAUDE.local.md |
| Skipping git commits between dialogue sessions | Less friction | No way to undo a bad Claude rewrite | Never; at least commit per session |

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Dataview | Unquoted `[[links]]` in YAML; mixed key casing; duplicate keys (last wins, no error) | Quote links, lowercase snake_case keys, run the validator |
| Dataview | Using `contains()` assumptions on string vs list fields | Always store multi-valued fields as YAML lists |
| Obsidian Properties UI | Author edits a property in the UI and it changes type (string → list) or reformats YAML | Schema says the canonical type; the validator flags type changes |
| Templater | Folder templates fire on Claude-created files; raw `<% %>` leaks | Separate Claude skeletons; exclude template folder; test trigger behaviour |
| Claude Code skills | Write-capable skills auto-invoke mid-conversation | `disable-model-invocation: true` on write/create skills |
| Claude Code memory | Assuming decisions persist across `/compact` or sessions | Persist to vault immediately; only root CLAUDE.md is re-injected after compact |
| Claude Code auto memory | Treating auto memory (machine-local, Claude-written) as canon store | Canon lives in the vault (git-tracked), never only in `~/.claude/projects/.../memory` |
| Git on Windows | CRLF/LF churn, case-only renames not detected | `.gitattributes`, avoid case-only renames |
| Canvas/Excalidraw | Claude hand-editing `.canvas` JSON or Excalidraw files and corrupting them | Generate Canvas JSON only from a script or validated template; treat Excalidraw as author-drawn (LOW confidence on Claude editing Excalidraw safely) |

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Claude reads the whole series folder to answer anything | Slow turns, context fills quickly, earlier dialogue compacted away | Per-series canon index note (short) + targeted reads | ~50+ substantial notes per series |
| Giant monolithic notes (`world.md` 5,000 lines) | Edits collide, partial reads miss facts | Atomic notes per realm/faction/technique with index/MOC notes | Once a note passes ~300-500 lines |
| Heavy DataviewJS across all snapshots | Obsidian lag on open | DQL over indexed fields; limit queries to the series folder | Thousands of snapshot files |
| Long single sessions of worldbuilding | Auto-compaction drops nuance | Session = one workflow stage; end with decision-log update | Multi-hour sessions |

## Security / Safety Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Committing `CLAUDE.local.md`, `.obsidian/` workspace files, or plugin data with personal info into a "shareable" repo | Leaks personal data when shared as a template | `.gitignore` local files; separate harness core from series content before sharing |
| Reference-author excerpts stored in a shared template | Copyright exposure when distributed | Keep excerpts in a gitignored or clearly excluded `voice-samples/` folder |
| HaremLit content expectations vs model content policy | Claude declines or sanitises explicit material, which surprises the author | v1 is planning-only: plan relationship beats at outline level; set expectations in docs that explicit drafting is outside what Claude will produce |

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Option menus of 5+ near-identical choices every turn | Decision fatigue | 2-4 options on different axes, with a stated recommendation |
| Silent file writes | Author loses track of what changed | Every write reports the files touched plus a one-line summary |
| Hard-refusing plot talk before world is complete | Author routes around the harness | Warn plus parking lot (A10) |
| No "where are we" view | Author lost across sessions | A series dashboard note (Dataview): readiness checklist, open questions, recent decisions |
| Jargon from GSD/Claude Code leaking into creative dialogue | Breaks creative flow | Creative workflows speak in craft language; tooling stays behind the scenes |

## "Looks Done But Isn't" Checklist

- [ ] **Progression system:** often missing a **ceiling**, **costs/bottlenecks**, and **cross-tier combat rules**. Verify that all three are written down.
- [ ] **Progression system:** often missing **reader-pickable paths**. Verify that 5+ distinct archetypes exist with their own fantasy.
- [ ] **Stats:** often missing **in-world effect per stat**. Verify that each stat has a "what it does in a scene" line.
- [ ] **Character sheet template:** often missing `realm_rank` / `timeline_ordinal` integers. Verify that a "realm ≥ X in Year N" query actually returns the right rows on test data.
- [ ] **Snapshots:** often missing `kind: planned|actual` and `system_version`. Verify that a query can separate planned from actual.
- [ ] **Heroine template:** often missing an independent goal and a progression track. Verify the roster check flags a duplicate archetype.
- [ ] **Decision log:** often missing **rejected** ideas. Verify that a rejected idea isn't re-proposed in a fresh session.
- [ ] **CLAUDE.md routing:** often untested. Verify that plain-language requests ("let's interview her", "plan book 1") reach the right skill in a fresh session.
- [ ] **Templater:** verify that a Claude-created note in a folder with a folder template stays intact.
- [ ] **Harness portability:** verify that no series-specific names appear in `.claude/skills`, templates, or root CLAUDE.md (grep).
- [ ] **Windows:** verify that a note with a colon in its intended title is handled through aliases, and that scripts round-trip UTF-8 (em dashes, CJK characters).

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Canon amnesia (A1) | LOW-MEDIUM | Reconstruct the decision log from git history and session transcripts; add the missing `status` fields |
| CLAUDE.md bloat (A2) | LOW | Prompt audit; move procedures to skills and path-scoped rules |
| Overwritten author content (A3) | LOW with git / HIGH without | `git diff` / restore; add a lock hook |
| Frontmatter drift (A4) | MEDIUM | Validator report → scripted migration with `schema_version` bump |
| Snapshot explosion (A9) | MEDIUM | Consolidate to milestone snapshots; archive the rest |
| Blown power ceiling (B1) | HIGH once outlined | Insert tiers above, rework the progression budget; cheap only if caught in P-World |
| Interchangeable heroines (B6) | MEDIUM | Roster check → give each heroine her own goal, path, and voice; possibly cut or merge heroines |
| Generic ideas (B8) | LOW | Re-brainstorm with canon grounding and the banned-name list |

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| A1 Canon amnesia | P-Dialogue, P-Foundation | Fresh session after `/compact` respects the decision and doesn't re-propose a rejected idea |
| A2 CLAUDE.md bloat | P-Foundation (ongoing) | Root CLAUDE.md < 200 lines; `/context` shows a modest memory footprint |
| A3 Overwrites | P-Dialogue, P-Tooling | Hook blocks writes to `author_locked` notes; edits are targeted diffs |
| A4 Frontmatter drift | P-Foundation, P-Character | Validator passes; sample Dataview queries return the expected rows |
| A5 Templater conflicts | P-Foundation | Manual test in vault documented |
| A6 Windows traps | P-Foundation | `.gitattributes` present; UTF-8 round-trip test |
| A7 Skill sprawl | P-Foundation | ≤ 8 skills; write skills have `disable-model-invocation: true` |
| A8 Single source of truth | P-Foundation, P-Tooling | Rename test: renaming a realm note leaves no stale references |
| A9 Snapshot explosion | P-Character | Snapshot schema has `kind`, `timeline_ordinal`, `system_version` |
| A10 Gate rigidity | P-World, P-Planning | Planning on an incomplete world warns, lists the gaps, and offers the parking lot |
| B1 Power ceiling | P-World, P-Planning | Ceiling documented; progression budget covers the planned book count |
| B2 Protagonist-only world | P-World, P-Genre | Reader-playability review passes (5+ paths, non-MC apex) |
| B3 Unrecognizable systems | P-Genre, P-World | Genre anchor checklist satisfied; primary axis declared |
| B4 Stat bloat | P-World, P-Character | Every stat has an in-scene effect line; number-scale rule exists |
| B5 Realm inflation | P-Genre, P-World, P-Tooling | Each realm has an unlock and a cost; pacing report flags breakthrough density |
| B6 Interchangeable heroines | P-Heroine | Roster check passes; every heroine has an independent goal and snapshots |
| B7 Sycophancy | P-Dialogue | Test: a deliberately broken proposal gets flagged with a reference to canon |
| B8 AI-slop ideas | P-Dialogue, P-World | Options vary on different axes; names follow culture naming notes |
| B9 Over-generation | P-Dialogue | Turns stay single-topic; no canon writes without confirmation |
| B10 Tone contamination | P-Tone | Chuunibyou brainstorm test shows no snark or unrequested subversion |
| B11 Interview leaks | P-Interview | Interview refuses knowledge beyond the snapshot's timeline point |

**Ordering implications for the roadmap:**
1. P-Foundation (schema, CLAUDE.md budget, Windows, Templater test) must come first. Almost every tooling pitfall starts there, and fixing it later means a migration.
2. P-Dialogue protocol (decision log, propose-then-write, editor stance, turn budget) should come **before** or together with P-World, because worldbuilding is where canon amnesia and over-generation do the most damage.
3. P-Tone should land no later than P-World. Tone shapes brainstorming, not just prose.
4. P-Character's integer fields (`realm_rank`, `timeline_ordinal`) depend on P-World having defined the ladder, so they come after it.
5. P-Planning comes last and depends on the readiness checklist from P-World.

**Phases likely needing deeper research:** P-Foundation (actual Templater behaviour with external writes, needing a hands-on test), P-Genre (structure for combining genre modules), P-Heroine (beat-structure patterns from VN/gacha route design, where sources found were thin).

## Sources

**Official (HIGH):**
- Claude Code memory docs: CLAUDE.md under 200 lines, imports don't reduce context, path-scoped rules, subdirectory load-on-demand and size limits, what survives `/compact`, "context not enforced configuration; use PreToolUse hook" ([code.claude.com/docs/en/memory](https://code.claude.com/docs/en/memory))
- Claude Code skills docs: commands merged into skills, `disable-model-invocation`, descriptions always in context / bodies on demand, 1,536-char description truncation, SKILL.md under 500 lines ([code.claude.com/docs/en/skills](https://code.claude.com/docs/en/skills))
- Dataview metadata types ([blacksmithgu.github.io/obsidian-dataview/annotation/types-of-metadata](https://blacksmithgu.github.io/obsidian-dataview/annotation/types-of-metadata))

**Research (MEDIUM):**
- "We're Different, We're the Same: Creative Homogeneity Across LLMs" ([arxiv.org/abs/2501.19361](https://arxiv.org/abs/2501.19361v1))
- "Homogenization Effects of Large Language Models on Human Creative Ideation" ([arxiv.org/html/2402.01536v2](https://arxiv.org/html/2402.01536v2))
- Counter-evidence: homogenization reduced with context ([arxiv.org/html/2604.03529v1](https://arxiv.org/html/2604.03529v1))

**Community (MEDIUM/LOW):**
- Templater folder templates and new-file trigger behaviour: Obsidian forum threads ([1](https://forum.obsidian.md/t/templater-trigger-templater-on-new-file-creation/54425), [2](https://forum.obsidian.md/t/frontmatter-added-by-templater-is-immediately-overwritten-on-new-note-creation-goal/103207), [3](https://forum.obsidian.md/t/templater-is-executing-two-templates-for-a-single-file-creation/64879))
- Dataview/Properties gotchas: Obsidian forum ([date property](https://forum.obsidian.md/t/obsidian-date-property-breaks-dataview/75463), [properties vs YAML](https://forum.obsidian.md/t/dataview-can-table-in-line-fields-but-not-yaml-fields-properties-feature-messing-it-up/68472)), [dsebastien Dataview guide](https://www.dsebastien.net/the-complete-guide-to-dataview-in-obsidian/)
- LitRPG craft failures (blue boxes, power creep, stats without purpose): [bookishelf how-to-write-litrpg](https://www.bookishelf.com/how-to-write-litrpg/), [Tony Peak LitRPG toolkit](https://tonypeak.substack.com/p/the-litrpg-writers-toolkit), [r/litrpg "things to avoid"](https://redlib.hbubli.cc/r/litrpg/comments/1jrq9n4/things_to_avoid_when_writing_litrpg/mlgqcty), [Goodreads "worst mechanics"](https://www.goodreads.com/Topic/22822016/comments?tab=book)
- Cultivation realm inflation and cross-realm combat complaints: [r/rational thread](https://reddit.birdcat.cafe/r/rational/comments/194biku/same_bro_same/khw1wzs/?context=3), [r/noveltranslations thread](https://lr.sudovanilla.org/r/noveltranslations/comments/12jdxt4/shoot_your_shots/jg2sy0n/?context=3)
- Harem heroine homogenization: [Sudowrite reverse-harem post](https://sudowrite.com/blog/reverse-harem-ai/), [TV Tropes SoYouWantTo/HaremGenre](https://tvtropes.org/pmwiki/pmwiki.php/SoYouWantTo/HaremGenre)
- CLAUDE.md community guidance (consistent with official docs): [dev.to "Your CLAUDE.md is probably too long"](https://dev.to/iggredible/your-claudemd-is-probably-too-long-17bi)

**Training knowledge, unverified (LOW):** Windows forbidden filename characters and MAX_PATH; PowerShell 5.1 UTF-16 default; Python cp1252 default on Windows (version-dependent); reference examples (Cradle, Lord of the Mysteries pathways, DCC) as design models; the AI-slop name list.

**Noted tension:** one r/litrpg craft voice advises "build the system around the story you want to tell," which runs against principle 3. The harness follows principle 3 but has to guard against its failure mode, "the mechanics IS the story" (B4), and against endless worldbuilding (A10).

---
*Pitfalls research for: dialogue-driven progression-fantasy worldbuilding harness (Obsidian + Claude Code)*
*Researched: 2026-12-11*
