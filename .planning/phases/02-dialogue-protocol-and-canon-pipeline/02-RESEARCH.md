# Phase 2: Dialogue Protocol and Canon Pipeline - Research

**Researched:** 2026-12-11
**Domain:** Claude Code hooks/skills harness + Markdown/YAML canon pipeline in an Obsidian vault
**Confidence:** HIGH for hook and skill mechanics (official docs plus an empirical probe on this machine); MEDIUM for Bases YAML details and the pipeline design choices

## Summary

Phase 2 is mostly prompt engineering (two real skills plus router text), backed by a small amount of Node: one SessionStart hook, one read-only query helper, and lint/registry extensions. The mechanics are all confirmed. The SessionStart hook works in exec form on this machine. I probed it in a temporary project: JSON `hookSpecificOutput.additionalContext` reached Claude with `${CLAUDE_PROJECT_DIR}` expanded, under `claude -p` on Claude Code 2.1.346. The hook fires with `source` = `startup|resume|clear|compact|fork`, and its output is capped at 10,000 characters. Skill arguments arrive as `$ARGUMENTS`; if the body does not reference the placeholder, the arguments are appended as `ARGUMENTS: <value>`. That makes `/pfs:promote --direct ...` a plain argument branch inside one skill.

The design risks are in the data layout, not the tooling. Five findings change the plan:
1. **A skeleton `CLAUDE.md` would lazy-load.** Copying a literal skeleton tree out of `_studio/skeleton/` puts a placeholder-laden `CLAUDE.md` in a subdirectory, where Claude Code lazy-loads it as instructions. It would also put template notes into Obsidian's index and Bases views. Ship the skeleton as **one schema-style doc with fenced file bodies** instead.
2. **Lint has no universal optional fields.** It reports any key that is not in a type's `optional` list, so `needs_review`/`review_reason` must be added to every content schema, or lint will flag every impact-pass write.
3. **Two pointer files need lint decisions.** `STATE.md` is excluded from lint by basename today. `ACTIVE.md` would be linted, and would fail because it has no `type`.
4. **Decision basenames can collide across series.** Decision IDs restart at D-0001 in each series, while the filename rule wants basenames unique vault-wide.
5. **Obsidian does not resolve links by alias.** It writes `[[Note|Alias]]`, so the impact scan must match on the target basename or path, and treat an alias match only as a "possible mis-link" warning.

Script three things where mechanical precision matters: startup injection, next decision ID plus the open-proposal list, and the impact (backlink) scan. Leave the re-proposal check to Claude with the built-in Grep tool, because it is a fuzzy judgment. Scripts **only read and report**. Every vault write, including `needs_review` flags, goes through Write/Edit so the lint hook sees it.

**Primary recommendation:** Build in this order:
1. Registry and lint changes: `parking` and `state` types, review fields, per-type status lists.
2. `scripts/lib/canon.mjs`, plus the `canon-query.mjs` CLI and the `session-start.mjs` hook, both tested with inline fixtures.
3. `_studio/skeleton/SKELETON.md`.
4. The `new-series` and `promote` skills, with supporting files.
5. Router additions to `pfs-core.md`.
6. A `canon` group in `check-foundation.mjs`.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### Session logging (CAN-03)
- **D-01:** **A session note opens automatically on the first numbered proposal.** Any routed dialogue (brainstorm, devil's advocate, worldbuild talk, interview, roleplay) creates `series/<slug>/sessions/<date>-<mode>-<topic>.md` the moment Claude makes its first numbered proposal. Plain Q&A that proposes nothing ("what realm is Elder Mo?") never creates one.
- **D-02:** **There is one session note per topic.** When the conversation moves to a new topic, Claude closes the current note and opens a new one, and tells the author it has done so.
- **D-03:** **Log depth is a summary plus the author's words verbatim.** Claude summarizes the exchanges and quotes only the author's own statements exactly, because those are the authority. Proposals P1, P2… are written out in full in `## Proposals`. The log is not a transcript.
- **D-04:** **Proposals are written live, each turn.** Every turn that makes proposals appends them to the session note right away, so a `/compact` or a crash loses nothing.

#### Promote flow (CAN-04)
- **D-05:** **Batch first, then walk the leftovers.** `/pfs:promote` lists the open proposals compactly. The author can rule on them in one line ("accept 1 3, reject 2, park 4"). Any proposal not ruled on is then walked one at a time.
- **D-06:** **Canon edits are shown first and confirmed once.** After writing the `D-####` notes for the batch, Claude lists every canon note it will create or change, with a short summary of each change. The author confirms once, and Claude then writes them with `sources:` backlinks to the decisions. This keeps "never edit canon without go-ahead" without asking separately for each file.
- **D-07:** **Revise works in place and is then ruled on.** The author gives the change, Claude rewrites the proposal in the session note as a revision (e.g. `P3a`), and asks accept/reject/park again. Only the final ruling becomes a decision.
- **D-08:** **`/pfs:promote --direct` handles small edits outside a session** ("make Elder Mo tier 5"). Claude writes a short `D-####` without needing a session note, then edits canon, so the trail is never skipped. This is an argument to the existing command, not a new command, so the 8-command budget still holds.
- **D-09:** **There is one decision per proposal.** Each ruled proposal gets its own `D-####` note of about 5-15 lines, which keeps re-proposal checks and `supersedes` chains clean.
- **D-10:** **Every ruling becomes a decision**, including accepted, rejected, parked and revised ones, following the existing `outcome`→`status` table in `_studio/schemas/decision.md`.
- **D-11:** **Git commits are suggested, never automatic.** At the end of a promote, Claude offers a commit whose message lists the D-#### IDs. The author says yes or no.

#### Active series & startup (CAN-01, CAN-02)
- **D-12:** **`series/ACTIVE.md` records the active series** in frontmatter (`active: <slug>`). It is the single place to read and change it.
- **D-13:** **A SessionStart hook does the loading, with the router as fallback.** A Node `.mjs` hook in exec form (matcher `startup|resume|clear|compact`, per the Phase 1 research) injects the active slug, a compact STATE summary, and the last few decisions, including recently rejected or parked titles. `pfs-core.md` also tells Claude to read `series/<slug>/STATE.md` before any series work, in case the hook fails. Keep the injection well under the 10k-char cap.
- **D-14:** **The first reply is the answer plus one line of context.** In a new session Claude answers whatever was asked, prefixed by a single line such as `Series: <slug> · last: D-0012 · 2 open questions · 3 unpromoted proposals`. There is no full briefing unless the author asks for one.
- **D-15:** **`/pfs:new-series` asks only for the basics:** title, slug and a one-line logline. Facets, tone and heat are written as explicit "unset" placeholders in `STATE.md`, and Phase 3 fills them in. The command then sets `ACTIVE.md` to the new series.
- **D-16:** **Switching series is done in plain language through the router** ("switch to <slug>"). Claude updates `ACTIVE.md` and loads that series' STATE. There is no new command.
- **D-17:** **When no series exists or none is active**, a brainstorm-type request gets a pointer to `/pfs:new-series` and an offer to continue as an unlogged dialogue, the same behavior as the Phase 1 stubs. There is no studio-level scratch log.

#### Parking lot & memory (CAN-05, CAN-07, CAN-08)
- **D-18:** **Each parked idea is its own note, with an index.** Each one is a small `status: idea` note in `series/<slug>/parking/` and is listed by an index view (Bases or a list). Ideas are linkable and can be promoted later.
- **D-19:** **In Phase 2 the parking lot holds plot ideas and heroine concepts.** For a heroine concept Claude captures concept, want, wound, goal and faction tie when the author offers them, and develops nothing further (that is Phase 6).
- **D-20:** **A proposal parked in promote gets two notes:** a D-#### decision with `outcome: parked`, and a linked parking note (`status: idea`). The parked proposal then sits in the lot next to the ideas captured through the router. Un-parking goes back through `/pfs:promote`.
- **D-21:** **The re-proposal check searches before proposing.** Before a brainstorm turn on a topic, Claude searches `decisions/` and `parking/` by area and keywords and cites any matches ("You rejected this in D-0007. Revisit?") instead of re-proposing the idea as new. The SessionStart injection also lists recent rejected and parked titles.
- **D-22:** **The impact pass lists in chat and adds a `needs_review` flag.** After an upstream canon change, Claude finds downstream notes (backlinks plus `affects:`) and lists them in chat. It adds `needs_review: true` and a link to the triggering decision (e.g. `review_reason: "[[D-0012-...]]"`) to each note's frontmatter. It makes no other change to those notes. The flag is cleared once the author has reviewed the note.
  - **Requirement clarification (author-approved):** "without editing them" in CAN-07 and success criterion 4 means no content edits. A metadata-only review flag is allowed. Planner: reword CAN-07 / ROADMAP SC4 to say this.

### Claude's Discretion
- D-#### numbering mechanics: the next ID comes from a scan of `decisions/`, and the decision filename format follows the existing example `D-0001-realm-ladder`.
- The exact layout of the `STATE.md` frontmatter and body, and whether STATE gets its own schema doc. Keep it flat per the Phase 1 conventions. Research proposed a nested `gates`/`overrides` block, which has to be checked against the "flat, no nested YAML for queried data" rule.
- The schema for parking notes: a new `parking` or `idea` type, or a reuse. Add `needs_review` and `review_reason` to `_studio/schemas/_fields.md`, and add any new type to the lint registry and `types.json`.
- The contents of `_studio/skeleton/` (series folders such as `sessions/`, `decisions/`, `parking/`, `world/`, `system/`, `cast/`, and so on) and the series `CLAUDE.md` content (under about 60 lines, per the research).
- Topic slug naming for session notes, and how proposals are numbered across revisions.
- How to enforce the status ladder (CAN-06) on all content notes, most likely through the existing lint hook and schemas.
- The wording of the `pfs-core.md` router updates (parking-lot capture now logged, series switching, re-proposal check, first-reply line). Keep the file under 200 lines.

### Deferred Ideas (OUT OF SCOPE)
None. The discussion stayed within the phase scope.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| CAN-01 | `/pfs:new-series` creates skeleton, `STATE.md`, series `CLAUDE.md`, marks active | Skeleton-as-one-doc pattern (Pattern 3); STATE flat layout (Pattern 4); ACTIVE.md format and lint exclusion; slug validation; `.gitkeep` via Write for empty folders |
| CAN-02 | Claude loads active series context before responding | SessionStart hook (Pattern 1, empirically verified); injection content and size budget; pfs-core fallback "read STATE first"; first-reply line built by the hook |
| CAN-03 | Sessions logged with numbered proposals, non-canon | Proposal block grammar (Pattern 2) with a machine-readable `Ruling:` line; session `status: draft` enforced by per-type `statuses` |
| CAN-04 | `/pfs:promote` accept/reject/park/revise → `D-####` before canon edits, `sources` backlinks | Promote skill structure (Pattern 5); `$ARGUMENTS` for `--direct`; `canon-query next-id` / `open`; decision outcome↔status pairing lint |
| CAN-05 | Rejected/parked kept and checked before re-proposing | Decisions never deleted; H1 title convention; Grep-based recall procedure; hook lists recent rejected/parked titles |
| CAN-06 | Every content note carries the canon status; only canon binds | Universal `status` already required; add per-type `statuses` in `pfs-schema` and a lint check; pfs-core canon discipline text already present |
| CAN-07 | Impact pass lists downstream notes, no content edits (metadata flag OK) | `canon-query impact` scanner (Pattern 6); `needs_review`/`review_reason` fields on all content schemas; never flag baseline/actual snapshots; requirement rewording |
| CAN-08 | Parking lot for early plot ideas without breaking world-first ordering | New `parking` type with `idea_kind`; `parking/PARKING.md` index with a `base` code block; gates/planning ignore `status: idea` |
</phase_requirements>

## Project Constraints (from CLAUDE.md)

- Plain Markdown + flat YAML frontmatter + quoted wikilinks; the vault is the source of truth; readable without plugins (Bases is core, so a Bases view is OK, but data must also be readable as plain notes).
- Only core plugins, Dataview, Templater. Claude never relies on Templater and never writes Templater syntax outside `_studio/templates/`.
- Every workflow is dialogic and checkpointed; Claude proposes, the author decides. Never edit canon without the go-ahead.
- Planning workflows refuse or warn on incomplete foundation (not this phase's gates, but parking must not bypass it).
- Harness stays generic: no series content in `.claude/`, `_studio/`, `scripts/`.
- Helpers are Node ESM `.mjs`, `node:path`, LF writes, one dependency `yaml` 2.9.1. No Python, no `gray-matter`, no Obsidian CLI dependency.
- Hooks in exec form (`"command": "node", "args": [...]`) with `${CLAUDE_PROJECT_DIR}`; never `.cmd` shims.
- Vault notes written only by Write/Edit (lint hook only sees those), never Bash.
- Test fixtures are inline strings in tests, never `.md` files in the vault.
- No `.claude/commands/`; exactly 8 `/pfs:` commands; no Dataview inline fields; no nested YAML for queried data.
- In-world time/tiers integers; ASCII filenames; never an empty note body (always an H1).
- `pfs-core.md` < 200 lines (currently 94). Fixed per-series files (`STATE.md`, `CLAUDE.md`) linked by path.
- GSD workflow enforcement applies to this harness work (execute via `/gsd:execute-phase`).

## Standard Stack

### Core
| Library / mechanism | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Claude Code SessionStart hook | 2.1.346 (installed) | Inject active-series context at startup/resume/clear/compact | Official mechanism; verified on this machine (probe below) |
| Claude Code plugin skills (`pfs@skills-dir`) | 2.1.346 | `/pfs:new-series`, `/pfs:promote` with `$ARGUMENTS` | Phase 1 settled mechanism |
| Node.js | 24.6.0 (>=22) | Hook + helper scripts, `node --test` | Project standard |
| `yaml` | 2.9.1 (pinned) | Parse frontmatter in helpers | Already the lint's parser |
| Obsidian Bases | core plugin (Obsidian 1.15+) | Parking-lot index view | Core plugin, allowed by constraints |

### Supporting
| Item | Purpose | When to Use |
|---------|---------|-------------|
| `node:test` + `node:assert/strict` | Unit and hook tests | All new scripts (pattern in `scripts/test/hook.test.mjs`) |
| `node:util parseArgs` | CLI args for `canon-query.mjs` | Same as existing scripts |
| Built-in Grep/Glob tools | Re-proposal recall, decision lookup | Fuzzy searches Claude judges itself |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| JSON `additionalContext` | Plain stdout | Both work for SessionStart ("Claude Code adds a SessionStart hook's plain-text stdout to Claude's context"). JSON matches the lint hook's style and is easier to assert in tests. **Use JSON.** |
| Script for impact scan | Claude greps itself | Grep misses `[[path/Name]]`, `[[Name#h]]`, case variants and embed forms unless the regex is perfect every time. Script it. |
| Skill `` !`command` `` injection for promote's open list | Claude runs `node scripts/canon-query.mjs open` via Bash | Injection failure aborts the whole skill invocation (official docs) and runs in a shell on Windows. **Prefer an explicit Bash call** with a permission allow rule. |
| Copy a literal skeleton tree | One `SKELETON.md` with fenced bodies | Literal tree trips CLAUDE.md lazy-loading and pollutes Obsidian/Bases (Pitfall 1). |

**Installation:** none. No new dependencies.

**Version verification:** `node --version` → v24.6.0; `claude --version` → 2.1.346; `npm test` → 81/81 pass; `node scripts/check-foundation.mjs` → 99 passed, 0 failed (baseline before Phase 2).

## Architecture Patterns

### Recommended file changes
```
.claude/
├── settings.json                       # + SessionStart hook; + permissions.allow for canon-query
├── rules/pfs-core.md                   # router rows + 4 short procedures (stays < 200 lines)
└── skills/pfs/skills/
    ├── new-series/SKILL.md             # real workflow (~60-90 lines)
    └── promote/
        ├── SKILL.md                    # batch + walk + canon confirm (~100-150 lines)
        ├── direct.md                   # --direct branch detail
        └── impact.md                   # impact pass + flag/clear procedure
_studio/
├── skeleton/SKELETON.md                # type: schema, schema_for: skeleton; fenced file bodies
└── schemas/
    ├── _fields.md                      # + needs_review, review_reason, idea_kind, active?, gate_* ...
    ├── parking.md                      # NEW type
    ├── state.md                        # NEW type (STATE.md)
    └── *.md                            # + needs_review/review_reason on content types; + statuses
scripts/
├── session-start.mjs                   # SessionStart hook (read-only)
├── canon-query.mjs                     # CLI: next-id | open | impact | summary (read-only)
├── lib/canon.mjs                       # pure functions shared by both
├── lib/frontmatter.mjs                 # + ACTIVE.md, PARKING.md exclusion; statuses + outcome pairing
├── lib/schemas.mjs                     # + parse `statuses` from pfs-schema
├── check-foundation.mjs                # + `canon` group
└── test/{canon,session-start,...}.test.mjs
series/
└── ACTIVE.md                           # `active: ""` committed; H1 body
```

Series folder produced by `/pfs:new-series` (from SKELETON.md):
```
series/<slug>/
├── CLAUDE.md          # < 60 lines; identity, canon rule, pointer to STATE
├── STATE.md           # type: state; flat frontmatter; body sections
├── sessions/.gitkeep
├── decisions/.gitkeep
├── parking/PARKING.md # index note with a ```base block
├── world/.gitkeep  system/.gitkeep  cast/.gitkeep
└── (heroines/, story/, plans/ created later by their phases)
```

### Pattern 1: SessionStart hook (CAN-02)
**What:** `scripts/session-start.mjs` reads stdin JSON (`source`, `cwd`) and resolves the root from `CLAUDE_PROJECT_DIR || input.cwd`. It then reads `series/ACTIVE.md`, the active series' `STATE.md`, `decisions/` and `sessions/`, and prints one JSON object.
**Verified facts (official hooks docs, fetched 2026-12-11):**
- Matchers are `startup`, `resume`, `clear`, `compact` (auto or manual) and `fork`; `source` carries the same value.
- "Claude Code sends your prompt only after the synchronous SessionStart hooks finish."
- SessionStart cannot block. Exit 2 shows stderr to the user only.
- `additionalContext` and plain stdout are each capped at 10,000 characters. Past the cap, the output is saved to a file and Claude sees only a 2,000-character preview.
- Exec form applies when `args` is set; `${CLAUDE_PROJECT_DIR}` is the session start dir.
**Empirical probe (this machine, 2026-12-11):** In a temp project, an exec-form hook `node ${CLAUDE_PROJECT_DIR}/scripts/ss.mjs` that emitted `hookSpecificOutput.additionalContext` was visible to Claude in `claude -p`, which answered with the codeword `HELIOTROPE-startup`. HIGH confidence.

**settings.json entry:**
```json
"SessionStart": [
  {
    "matcher": "startup|resume|clear|compact",
    "hooks": [
      {
        "type": "command",
        "command": "node",
        "args": ["${CLAUDE_PROJECT_DIR}/scripts/session-start.mjs"],
        "timeout": 10
      }
    ]
  }
]
```
The global GSD SessionStart hook (in `~/.claude/settings.json`, no matcher) also runs. Hooks from different settings files both run, so the two do not conflict.

**Injection content (target < 2,500 chars, hard truncate at 8,000):** facts, not instructions. Instructions live in `pfs-core.md`, as with the lint hook's "findings are factual sentences" rule.
```
PFS series context (SessionStart: compact)
Status line: Series: ashfall · last: D-0012 · 2 open questions · 3 unpromoted proposals
Active series: ashfall ("Ashfall"); logline: ...
STATE: phase=premise; facets=unset; tone=unset; heat=unset; gates G1-G6 not-started
Open questions (2): OQ-01 ..., OQ-02 ...
Recent decisions: D-0012 accepted "Qi is finite" (system); D-0011 rejected "Free-energy sects"; ...
Recently rejected/parked: D-0011 rejected "Free-energy sects"; D-0009 parked "Tournament arc" -> [[tournament-arc]]
Unpromoted proposals: 3 in [[2026-12-11-brainstorm-mana-economy]]
Read series/ashfall/STATE.md before series work.
```
If there is no `ACTIVE.md`, `active` is empty, or the folder is missing, print the single line `PFS: no active series (series/ACTIVE.md empty or missing).` Never crash. Wrap everything in try/catch and exit 0; on an internal error print `PFS series context unavailable: <msg>` (the same pattern as `lint-frontmatter.mjs`).

**Limits:** last 5 decisions; last 8 rejected or parked titles; up to 5 open-question titles; truncate each title at 80 characters.

### Pattern 2: Session note proposal grammar (CAN-03, feeds CAN-04)
Make proposals machine-countable without frontmatter churn. Each proposal is an H3 followed by a `Ruling:` line:
```markdown
## Proposals

### P1: Qi is finite per star system
Ruling: open
Depletion scales with sect size; gives sects an expansion motive. (Genre default: infinite ambient qi.)

### P3: Sects seal mortal-born talent
Ruling: revised -> P3a

### P3a: Sects tax mortal-born talent instead of sealing it
Ruling: accepted -> [[D-0012-sects-tax-talent]]
```
- IDs: `P<n>` numbered within the session note. Revisions append a letter (`P3a`, `P3b`). The original keeps its text and gets `Ruling: revised -> P3a`. Only the final ruling links a decision (D-07).
- Ruling values are `open`, `accepted -> [[D-...]]`, `rejected -> [[D-...]]`, `parked -> [[D-...]]` and `revised -> P3a`. "Unpromoted" means `Ruling: open`.
- Use a single colon. `Ruling:` with one colon is not a Dataview inline field (those use `::`).
- The session frontmatter stays `status: draft`. Promote adds each new decision to `decisions:` and fills `## Outcomes`.
- Topic slug: 2-5 lowercase ASCII words joined by hyphens, from the topic (`mana-economy`). On a collision the same day, append `-2`.
- Document the grammar in `_studio/schemas/session.md`, body sections. pfs-core just points to it.

### Pattern 3: Skeleton as one schema-style doc (CAN-01)
`_studio/skeleton/SKELETON.md` has frontmatter `type: schema`, `status: canon`, `schema_version: 1` and `schema_for: skeleton`, the same shape as `filenames.md`, which has no `pfs-schema` block. Its body lists:
- the folders to create, each with a `.gitkeep` written via Write. Write creates parent dirs; git does not track empty folders.
- one fenced block per file, with the target path in the info string, e.g. ```` ```md series-file STATE.md ````.
- placeholders `{{slug}}`, `{{title}}`, `{{logline}}` and `{{date}}`. Avoid `<%`. Mustache braces are not Templater syntax, so lint rule 16 does not fire.

Claude reads one file, substitutes the values, and Writes each target, so each write is linted. This avoids Pitfall 1 and gives a test hook: extract every fenced `.md` body, substitute sample values, and run `lintNote` to expect zero findings.

### Pattern 4: Flat STATE.md (CAN-01; feeds Phases 3-4)
Give STATE its own schema (`type: state`) and **remove `STATE.md` from `EXCLUDED_BASENAMES`** so Claude's STATE writes are linted. Fixed-file linking by path still applies. Flat frontmatter:
```yaml
---
type: state
status: canon
schema_version: 1
series: ashfall
display_name: "Ashfall"
logline: "..."
phase: premise          # premise|world|system|cast|protagonist|outline|drafting
facets: []              # Phase 3 fills; body says "unset"
tone: unset
heat: unset
primary_axis: unset
gate_g1: not-started    # not-started|in-progress|passed|overridden
gate_g2: not-started
gate_g3: not-started
gate_g4: not-started
gate_g5: not-started
gate_g6: not-started
last_decision: ""       # "D-0012" text, maintained by promote
created: 2026-12-11     # real-world date kind
---
# Ashfall: series state

## Composition
Facets, tone and heat: unset (Phase 3 fills these in through /pfs:new-series).

## Established
- [[D-0012-qi-finite]]: Qi is finite per star system.

## Open questions
- [ ] OQ-01 How fast does qi deplete? (from [[D-0012-qi-finite]])

## Parking lot
See [[series/ashfall/parking/PARKING|PARKING]].

## Overrides
(none)

## Next step
```
- Gate overrides go in the body list plus override decisions (`D-####`), not in nested YAML. This answers the discretion item: the nested `gates`/`overrides` block from ARCHITECTURE.md violates the flat rule, so flatten it to `gate_g1..g6`.
- `status: canon` because STATE records author-decided composition. Promote updates it as bookkeeping. Changes to facets, tone or heat go through a decision.
- Enums for `phase` and `gate_*` can be set now. Leave `tone`, `heat` and `primary_axis` as free text until Phase 3 defines their enums. "unset" is a literal value.
- The hook counts unchecked `- [ ]` items under `## Open questions`.

### Pattern 5: Promote skill (CAN-04, CAN-05)
`SKILL.md` frontmatter:
```yaml
---
name: promote
description: Accept, reject, park or revise numbered proposals; accepted ones become D-#### decisions
disable-model-invocation: true
argument-hint: "[--direct <change>]"
---
```
Body skeleton (keep SKILL.md under about 150 lines; it is re-attached after compaction only up to its first 5,000 tokens):
1. `Arguments: $ARGUMENTS`. If they start with `--direct`, follow [direct.md](direct.md).
2. Read the active slug from `series/ACTIVE.md` and the series' `STATE.md`. If none is active, point to `/pfs:new-series` and stop.
3. Run `node scripts/canon-query.mjs open --series <slug>` to list the open proposals compactly (`session · P# · title`).
4. Parse a batch verdict ("accept 1 3, reject 2, park 4"); walk the rest one at a time. For revise, rewrite as `P3a` in the session note and ask again.
5. For each final ruling, run `canon-query next-id` and Write a `D-####` note: outcome, status pair, `session`, `area`, `affects`, H1 `# D-0012: <title>`, `## Proposal / ## Decision / ## Rationale / ## Consequences`, 5-15 lines. Update the proposal's `Ruling:` line and the session's `decisions:` list.
6. For parked rulings, also Write `parking/<idea-slug>.md` (`type: parking`, `status: idea`, `sources: ["[[D-...]]"]`).
7. List every canon note to create or change, with a one-line change summary each, and get one confirmation. Then write them with `sources:` appended.
8. Run the impact pass ([impact.md](impact.md)) for each changed canon note, then list the results and set the flags.
9. Update STATE (`last_decision`, Established, Open questions).
10. Offer a commit: `git add` + `git commit -m "canon(<slug>): D-0012, D-0013"`. Only on yes.

Supporting files are referenced with relative markdown links. `${CLAUDE_SKILL_DIR}` is also available for absolute paths (official skills docs).

### Pattern 6: Impact scan (CAN-07)
`canon-query impact --series <slug> --note <vault-rel path> [--decision D-0012]` takes these inputs:
- `targets`: the changed note's basename and its vault-relative path without `.md`.
- Optional names from its `aliases` and `display_name`, used only for "possible mis-link" warnings.

It scans every `.md` under `series/<slug>/` except `sessions/`, `decisions/`, the changed note itself and fixed files. In each file it scans the raw text, so links in both frontmatter and body are caught, with this case-insensitive regex:
```js
// [[target]], [[target|x]], [[target#h]], [[target^b]], ![[target]], [[path/to/target]]
const LINK = /!?\[\[([^\]|#^]+)(?:[#^][^\]|]*)?(?:\|[^\]]*)?\]\]/g;
// match when m[1].trim().toLowerCase() equals basename or rel-path (with or without .md),
// or when m[1] ends with '/' + basename
```
It adds the notes in the triggering decision's `affects:`.

Output, as JSON or a compact text table: path, reason (`links-to` / `affects` / `alias-only`), status, and `flaggable`. A note is **not flaggable** when it has `type: snapshot` and `track` is `baseline` or `actual` (write-once, CHR-03), or when its status is `rejected` or `superseded`. Non-flaggable notes are listed but not flagged.

Claude then Edits only the frontmatter of the flaggable notes: `needs_review: true` and `review_reason`. Clearing happens when the author says a note is reviewed: remove both keys.

### Anti-Patterns to Avoid
- **Scripts that write vault notes.** The lint hook only sees Write/Edit, and the project forbids Bash writes. Helpers print; Claude writes.
- **Hook output phrased as orders.** Keep the injection factual and put the behavior ("prefix the first reply with the Status line") in pfs-core.
- **Copying STATE content into the session or the series CLAUDE.md.** STATE is the single machine record. CLAUDE.md just points to it (60-line cap).
- **A hand-maintained parking list.** It drifts. Use the Bases block in PARKING.md, and Glob for Claude's own lookups.
- **Deleting rejected decisions or parking notes.** CAN-05 depends on them existing.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| YAML frontmatter parsing | Regex key/value parsing | `yaml` 2.9.1 + existing `splitFrontmatter` from `scripts/lib/frontmatter.mjs` | Already handles BOM/CRLF/quoted links |
| Field/type validation | Ad-hoc checks in new scripts | Registry (`loadRegistry`) + `lintNote` | One source of truth; new types plug in |
| Obsidian property types | Hand-edit `types.json` | `node scripts/sync-types.mjs` (Obsidian closed) | Existing generator |
| Parking index UI | Generated Markdown list | Bases ```` ```base ```` block | Core plugin, live |
| Context injection | `@`-imports in CLAUDE.md / Read on every turn | SessionStart hook | Fires after compaction too (`source: compact`) |
| Argument parsing in skills | Custom syntax | `$ARGUMENTS` / `$0` | Official; unreferenced args auto-appended |

**Key insight:** the harness's reliability comes from making each pipeline step leave a parseable trace: `Ruling:` lines, `decision_id`, `sources` and `affects`. The trace has to be cheap for a script to read and hard for Claude to drift from.

## Schema / Registry Changes (detail for planner)

`_fields.md` (prose table + machine block):
| Field | Kind | Notes |
|---|---|---|
| `type` enum | + `parking`, `state` | Also update the prose table |
| `needs_review` | bool | Impact-pass flag |
| `review_reason` | links | **Recommend `links`, not `link`**, so a second decision can flag an already-flagged note without losing the first reason. The D-22 example `"[[D-0012-...]]"` is shown as "e.g.", so a list is allowed. If the author insists on a single link, use `link` and overwrite. |
| `idea_kind` | text enum `plot, heroine, world, system, character, other` | Parking note kind |
| `active` | text | Only in ACTIVE.md; registered so `types.json` gets one type |
| `logline` | text | STATE |
| `phase` | text enum | STATE (name check: no clash with existing fields) |
| `facets` | list | STATE (Phase 3 fills) |
| `tone`, `heat`, `primary_axis` | text | STATE; enums in Phase 3 |
| `gate_g1`..`gate_g6` | text enum `not-started, in-progress, passed, overridden` | STATE; or add a pattern `gate_g[1-6]` |
| `last_decision` | text format `^(D-\d{4})?$` | STATE |
| `created` | date | STATE real-world date |

Schema docs:
- **`parking.md` (new):** required `[type, status, schema_version, series, idea_kind]`; optional `[aliases, tags, cssclasses, display_name, sources, area, affects, faction, characters, session, needs_review, review_reason]`. Body sections: `## Idea`; for heroine concepts `## Concept`, `## Want, wound and goal`, `## Faction tie`; then `## Open questions`. Filename: `parking/<idea-slug>.md`, lowercase ASCII with hyphens.
- **`state.md` (new):** the Pattern 4 fields.
- **All content schemas** (world, faction, system, realm, technique, character, snapshot, heroine, outline, parking): add `needs_review` and `review_reason` to `optional`. Do not bump `schema_version`: the fields are additive and optional, and no content notes exist yet. Add a test asserting every non-schema/session/decision type has both fields.
- **Per-type status lists (CAN-06 enforcement):** add an optional `statuses:` key to `pfs-schema`, parsed in `schemas.mjs` and checked in `lintNote` after step 10:
  - session `[draft]`
  - decision `[canon, rejected, superseded, idea]`
  - parking `[idea, rejected, superseded]`
  - state `[canon]`
  - other types fall back to the full ladder.
- **Decision pairing:** add a decision-specific lint check that `outcome`/`status` follow the table: accepted→canon, rejected→rejected, parked→idea, revised→superseded.
- **`frontmatter.mjs` EXCLUDED_BASENAMES:** add `ACTIVE.md` and `PARKING.md`; remove `STATE.md` (it now has a type). Update `frontmatter.test.mjs`, which currently asserts `series/demo/STATE.md` is out of scope (line 68), and the exclusion list test (line 79).
- **`filenames.md`:**
  - Add `ACTIVE.md` and `PARKING.md` to the fixed names.
  - Add a row for the parking note pattern.
  - State that a decision basename must also be unique vault-wide (Pitfall 4).
  - Correct the claim that "`aliases` makes wikilinks in any form resolve". Obsidian inserts `[[Note|Alias]]` instead (Pitfall 5).
- Run `node scripts/sync-types.mjs` with Obsidian closed. `--check` goes into the verification.

### ACTIVE.md
```markdown
---
active: ""
---
# Active series

The series Claude loads at session start. Change it by asking Claude to "switch to <slug>", or edit `active` here.
```
Excluded from lint (pointer file, no `type`). The hook validates the slug against `^[a-z0-9][a-z0-9-]*$` and checks that the folder exists.

### Parking index (`series/<slug>/parking/PARKING.md`)
`PARKING.md` is excluded from lint (fixed basename), so give it no frontmatter: just an H1, a line of text and the block. A Templater folder template cannot fire because the body is not empty and `series/` is in `ignore_folders_on_creation`.
````markdown
# Parking lot

Ideas parked for later. Nothing here is canon. Un-park through `/pfs:promote`.

```base
filters:
  and:
    - file.inFolder("series/{{slug}}/parking")
    - 'type == "parking"'
views:
  - type: table
    name: Parked ideas
    order:
      - file.name
      - idea_kind
      - status
      - sources
```
````
- Use the literal folder path written at new-series time, not `this.file.folder`, whose meaning differs between embedded and main-area views (forum reports; version-dependent).
- `file.inFolder` includes subfolders (official functions docs).
- The YAML `sort` key for views is not confirmed in the official syntax page (LOW). Omit it; the author can sort in the UI.
- Outside Obsidian, the parking notes remain plain notes in the folder.

## Common Pitfalls

### Pitfall 1: Skeleton files act as live notes or instructions
**What goes wrong:** `_studio/skeleton/CLAUDE.md` lazy-loads into context when Claude reads anything in `_studio/skeleton/`, with `{{slug}}` placeholders. Skeleton `.md` notes appear in Obsidian search, Bases (`type == "parking"`), Dataview, and the lint hook.
**How to avoid:** one `SKELETON.md` (type schema) with fenced bodies (Pattern 3). No file named `CLAUDE.md` under `_studio/`.
**Warning signs:** a `_studio/skeleton/*/` folder tree; a lint report on a skeleton file; Bases showing a `{{slug}}` row.

### Pitfall 2: Impact-pass flags trip the lint
**What goes wrong:** Lint step 13 reports "key `needs_review` is not part of the world schema" on every flagged note.
**How to avoid:** add both fields to every content schema's `optional` (schema changes above); test it.

### Pitfall 3: Flagging immutable snapshots
**What goes wrong:** the impact pass writes `needs_review` into a baseline or actual snapshot, violating write-once (CHR-03, Phase 5; Phase 8 checks immutability via git).
**How to avoid:** `flaggable: false` for those; list them in chat only. Flag planned snapshots and head sheets.

### Pitfall 4: Cross-series basename collisions
**What goes wrong:** every series starts at `D-0001`. `D-0001-realm-ladder.md` in two series makes `[[D-0001-realm-ladder]]` ambiguous, and `filenames.md` requires unique basenames vault-wide. Generic parking slugs (`tournament-arc`) collide the same way.
**How to avoid:** `canon-query next-id` (and a `check-name` mode) reports any existing basename anywhere under `series/`. On a collision Claude picks a more specific short slug. Prefer linking decisions from other series by path. Open Question 1 covers whether to prefix the slug.

### Pitfall 5: Alias links don't resolve
**What goes wrong:** Claude writes `[[Fāng Yuán]]` (an alias) in a canon note. Obsidian shows it as unresolved, and a basename-only impact scan misses it.
**How to avoid:** Claude writes `[[Fang Yuan|Fāng Yuán]]`. The impact scan reports alias-only matches as "possible mis-link" (MEDIUM: the official aliases page shows Obsidian inserting `[[Note|Alias]]` and avoiding alias destinations; it does not explicitly say `[[Alias]]` fails).

### Pitfall 6: Session note created too late, so proposals are lost on compaction
**What goes wrong:** Claude batches proposals and writes the session note at the end; `/compact` drops them.
**How to avoid:** the pfs-core rule says to write proposals in the same turn they are made (D-04). The hook re-injects the open-proposal count after compaction (`source: compact`).

### Pitfall 7: Hook context stale or oversized
**What goes wrong:** output above 10,000 chars is saved to a file, Claude only sees a 2,000-char preview, and Claude is not told to read the file.
**How to avoid:** hard caps per list; a test asserts the output is under 8,000 chars with 500 synthetic decisions.

### Pitfall 8: `/pfs:` command invoked by Claude itself
**What goes wrong:** the router tries to "run promote". With `disable-model-invocation: true`, Claude Code blocks the call; the description is not even in context (official skills docs).
**How to avoid:** keep the router pattern "tell the author to type `/pfs:promote`". Series switching (D-16) is a router procedure, not a skill.

### Pitfall 9: Bash permission prompts break the flow
**What goes wrong:** the project `settings.json` has no `permissions` block, so every `node scripts/canon-query.mjs` call prompts the author.
**How to avoid:** add `"permissions": {"allow": ["Bash(node scripts/canon-query.mjs *)"]}` to `.claude/settings.json`. Optionally add `allowed-tools: Bash(node scripts/canon-query.mjs *)` in the promote skill. Its grant only lasts for the invoking turn, so the settings rule is the one that matters.

### Pitfall 10: Phase 1 check-foundation needles
**What goes wrong:** rewriting pfs-core's router breaks the existing `rules` group needles (`heroine idea`, `parking lot`, `refuses or warns before proceeding`, every `/pfs:` command, `design the power system`).
**How to avoid:** keep those strings; run `node scripts/check-foundation.mjs` after edits.

## Code Examples

### Hook skeleton (pattern from `lint-frontmatter.mjs`)
```js
// scripts/session-start.mjs - SessionStart hook; read-only; always exits 0.
import fs from 'node:fs';
import path from 'node:path';
import { buildSessionContext } from './lib/canon.mjs';

function emit(text) {
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: text },
  }));
}
try {
  let input = {};
  try { input = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch { /* tolerate */ }
  const root = path.resolve(process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd());
  emit(buildSessionContext(root, { source: input.source ?? 'startup', maxChars: 8000 }));
} catch (e) {
  emit(`PFS series context unavailable: ${e && e.message ? e.message : String(e)}`);
}
process.exitCode = 0;
```

### Next decision ID
```js
// lib/canon.mjs
export function nextDecisionId(names) {          // names: basenames in decisions/
  let max = 0;
  for (const n of names) {
    const m = /^D-(\d{4})(?:-|\.md$)/.exec(n);
    if (m) max = Math.max(max, Number(m[1]));
  }
  if (max >= 9999) throw new Error('decision IDs exhausted (D-9999)');
  return 'D-' + String(max + 1).padStart(4, '0'); // max+1, never fill gaps
}
```

### Open proposals parser
```js
export function parseProposals(body) {
  const sec = /^## Proposals[ \t]*\n([\s\S]*?)(?=^## |\Z)/m.exec(body.replace(/\r\n/g, '\n'));
  if (!sec) return [];
  const out = [];
  const re = /^### (P\d+[a-z]?):[ \t]*(.+)\n(?:Ruling:[ \t]*(.+))?/gm;
  for (let m; (m = re.exec(sec[1]));) out.push({ id: m[1], title: m[2].trim(), ruling: (m[3] ?? 'open').trim() });
  return out;
}
```
(`\Z` is not JS; use `(?![\s\S])` or slice to the next `\n## `. Fix this in implementation and cover it with a test.)

### Hook test (pattern from `scripts/test/hook.test.mjs`)
```js
const r = spawnSync(process.execPath, [hookPath], {
  input: JSON.stringify({ hook_event_name: 'SessionStart', source: 'compact', cwd: tmp }),
  env: { ...process.env, CLAUDE_PROJECT_DIR: tmp }, encoding: 'utf8',
});
assert.equal(r.status, 0);
const ctx = JSON.parse(r.stdout).hookSpecificOutput.additionalContext;
assert.match(ctx, /^Status line: Series: demo · last: D-0002 · 1 open questions · 2 unpromoted proposals$/m);
assert.ok(ctx.length < 8000);
```

## pfs-core.md Additions (budget: 94 → about 150 lines)

Router table changes:
- Update `Available` for new-series, promote, brainstorm (logging now) and parking (logged now).
- Add rows for "switch to <slug>" (series switch procedure), "what did we decide about X?" (recall: Grep decisions/ and parking/) and "I've reviewed X" (clear `needs_review`).

New short procedures (3-6 lines each):
1. **Series context.** Read `series/<slug>/STATE.md` before series work. Prefix the first reply of a session with the hook's Status line. No briefing unless asked. With no active series, give a pointer to `/pfs:new-series` and offer an unlogged dialogue (D-17).
2. **Session logging.** Follow the D-01..D-04 rules and the grammar in `_studio/schemas/session.md`.
3. **Re-proposal check.** Before proposing on a topic, Grep `series/<slug>/decisions/` and `parking/` for the area and keywords, and cite matches ("You rejected this in D-0007. Revisit?").
4. **Series switch.** Validate the slug folder, Edit `series/ACTIVE.md`, then read the new STATE.

Update the parking-lot capture text: write `parking/<idea-slug>.md` (`type: parking`, `status: idea`). Remove "(Phase 2 adds the dedicated parking lot note; until then, say where the idea was kept)". Parked ideas never count toward gates or ordering (CAN-08).

Push detail into skill supporting files and `_studio/schemas/`. Do not grow pfs-core with promote mechanics.

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Plain stdout only for SessionStart | JSON `additionalContext`, `sessionTitle`, `reloadSkills`, `watchPaths` also available | Current docs | Use `additionalContext`; ignore the rest |
| SessionStart for startup only | `fork` matcher added (`/fork`, `/branch`, background, `--fork-session`) | Current docs | See Open Question 2 |
| Skills lost after compaction | Most recent invocation re-attached (first 5k tokens; 25k shared budget) | Current docs | Keep promote SKILL.md small; live writes still needed |

## Open Questions

1. **Cross-series decision basenames.**
   - What we know: IDs restart per series (decision.md says "unique within the series"), but basenames must be unique vault-wide.
   - Unclear: whether the author accepts occasional slug tweaks, or wants the series slug in the filename (`D-0001-ashfall-realm-ladder`). The latter conflicts with the "follows the existing example" discretion wording.
   - Recommendation: keep the format, and have `canon-query` detect collisions. Raise it with the author at plan review.
2. **`fork` matcher.** D-13 locks `startup|resume|clear|compact`. A forked or backgrounded session carries the transcript, so the context is likely present, but fresh STATE is not re-injected. Recommendation: honor the locked matcher; mention `fork` to the author as an optional one-word addition.
3. **What "revised" means on decisions.** D-07 says in-session revisions do not create decisions. The decision.md table maps `outcome: revised` to `superseded`, meaning "replaced by a later decision". Recommendation: when a new decision overturns an earlier one, the new note sets `supersedes`. Claude then Edits the old decision's frontmatter to `status: superseded`, `outcome: revised`: a metadata-only change to a decision, not to canon content. Confirm with the author.
4. **Un-parking lifecycle.** Recommendation: on un-park, promote writes a new decision with `sources: ["[[D-old]]"]` and sets the parking note's `status` to `superseded` (accepted) or `rejected`. The parking note is kept.
5. **STATE `status`.** `canon` is recommended (above). The alternative `draft` risks Claude treating tone and facets as non-binding.
6. **Bases `sort` YAML key.** Not in the official syntax page (LOW); omit it.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | hook, helpers, tests | ✓ | 24.6.0 | — |
| Claude Code | hooks, skills | ✓ | 2.1.346 | — |
| git | commit offer (D-11), tests | ✓ | 2.51.0.windows.1 | — |
| `yaml` npm | helpers | ✓ | 2.9.1 | — |
| Obsidian (Bases) | parking index view (manual UAT) | ✓ (author's install) | 1.15+ | Plain notes in `parking/` |

Nothing missing.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | `node:test` (Node 24.6.0), `node:assert/strict` |
| Config file | none; `package.json` script `node --test "scripts/test/*.test.mjs"` |
| Quick run command | `node --test scripts/test/canon.test.mjs scripts/test/session-start.test.mjs` |
| Full suite command | `npm test && node scripts/check-foundation.mjs && node scripts/sync-types.mjs --check` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| CAN-01 | SKELETON.md bodies, after substitution, lint clean; CLAUDE template < 60 lines; ACTIVE.md exists, excluded, H1; new-series SKILL.md not a stub, mentions ACTIVE.md/STATE.md/title/slug/logline | unit + structural | `node --test scripts/test/skeleton.test.mjs`; `node scripts/check-foundation.mjs --only canon` | ❌ Wave 0 |
| CAN-01 | Author runs `/pfs:new-series`, folder + files appear, ACTIVE updated | manual UAT | — | manual |
| CAN-02 | Hook: active series → Status line format, counts, recent rejected/parked, < 8,000 chars, exit 0; missing/empty ACTIVE → one-line message; bad slug; malformed stdin; `source: compact` echoed | integration (spawn) | `node --test scripts/test/session-start.test.mjs` | ❌ Wave 0 |
| CAN-02 | settings.json SessionStart exec form, matcher `startup|resume|clear|compact`, args path | structural | `check-foundation --only canon` | ❌ Wave 0 |
| CAN-02 | New session / after `/compact`, first reply begins with Status line | manual UAT | — | manual |
| CAN-03 | `parseProposals`: P#, P#a, Ruling values, missing Ruling = open, section bounds; session `statuses: [draft]` lint rejects `status: canon` on a session | unit | `node --test scripts/test/canon.test.mjs scripts/test/frontmatter.test.mjs` | ❌ / ✅ extend |
| CAN-04 | `nextDecisionId` (empty, gaps, junk names, 9999); `canon-query open` output; decision outcome↔status pairing lint; promote SKILL.md contains `$ARGUMENTS`, `--direct`, links direct.md/impact.md that exist | unit + structural | `node --test scripts/test/canon.test.mjs`; `check-foundation --only canon` | ❌ Wave 0 |
| CAN-04 | Batch verdict, revise, single canon confirm, sources backlinks | manual UAT | — | manual |
| CAN-05 | Hook lists recent rejected/parked titles; decision H1 title extraction | integration | `session-start.test.mjs` | ❌ Wave 0 |
| CAN-05 | Raising a rejected idea gets a "D-#### rejected" citation | manual UAT | — | manual |
| CAN-06 | Every schema has statuses ⊆ ladder; every content type allows needs_review/review_reason; unknown status rejected | unit | `node --test scripts/test/schemas.test.mjs` | ✅ extend |
| CAN-07 | `findImpact`: `[[X]]`, `[[X|a]]`, `[[X#h]]`, `![[X]]`, `[[series/s/world/X]]`, case-insensitive, frontmatter-quoted links, `affects` union, sessions/decisions excluded, baseline/actual snapshot `flaggable:false`, alias-only reported separately | unit | `node --test scripts/test/canon.test.mjs` | ❌ Wave 0 |
| CAN-07 | Requirement text reworded (REQUIREMENTS.md CAN-07, ROADMAP SC4 mention metadata-only flag) | structural | `check-foundation --only canon` (needle) | ❌ Wave 0 |
| CAN-08 | parking schema loads; parking note fixture lints clean; `PARKING.md` excluded and contains a `base` block filtering `type == "parking"` | unit + structural | `schemas.test.mjs`, `skeleton.test.mjs` | ❌ Wave 0 |
| CAN-08 | Bases view renders parked notes in Obsidian | manual UAT | — | manual |

All test fixtures use temp dirs (`fs.mkdtempSync(os.tmpdir())`) and inline strings, copying `_studio/schemas` the way `hook.test.mjs` does.

### Sampling Rate
- **Per task commit:** quick run command, plus `check-foundation --only canon`.
- **Per wave merge:** full suite command.
- **Phase gate:** full suite green, plus the manual UAT script (new-series → new session first-reply line → brainstorm with session note → `/compact` → promote batch with one park and one canon edit → impact list and flags → re-raise the rejected idea → parking capture), before `/gsd:verify-work`.

### Wave 0 Gaps
- [ ] `scripts/test/canon.test.mjs`: nextDecisionId, parseProposals, findImpact, basename collision
- [ ] `scripts/test/session-start.test.mjs`: hook spawn tests
- [ ] `scripts/test/skeleton.test.mjs`: SKELETON.md fenced bodies, substituted and linted
- [ ] Extend `frontmatter.test.mjs` (STATE now in scope; ACTIVE/PARKING excluded; statuses; outcome pairing) and `schemas.test.mjs` (new types, review fields)
- [ ] `check-foundation.mjs` `canon` group

## Sources

### Primary (HIGH confidence)
- https://code.claude.com/docs/en/hooks (fetched 2026-12-11): SessionStart matchers including `fork`, input `source`, `additionalContext`/plain stdout, 10k cap and file fallback, exit-2 behavior, exec vs shell form, `${CLAUDE_PROJECT_DIR}`, synchronous-before-prompt, compaction re-fire
- https://code.claude.com/docs/en/skills (fetched 2026-12-11): `$ARGUMENTS`, `$N`, auto-append `ARGUMENTS:`, `argument-hint`, supporting files, `${CLAUDE_SKILL_DIR}`, 500-line tip, `` !`cmd` `` failure aborts the skill, `disable-model-invocation` blocks Claude calls, `allowed-tools` duration, compaction re-attach (5k/25k tokens)
- Empirical probe, this machine (Claude Code 2.1.346, Windows 11): exec-form SessionStart hook with JSON `additionalContext` reached Claude
- Repo inspection: `scripts/lib/frontmatter.mjs` (EXCLUDED_BASENAMES, step-13 unknown-key rule), `scripts/lib/schemas.mjs`, `check-foundation.mjs` groups and needles, `.claude/settings.json`, `.obsidian/plugins/templater-obsidian/data.json` (`ignore_folders_on_creation` covers series/_studio)

### Secondary (MEDIUM confidence)
- https://obsidian.md/help/bases/syntax: filters `and`/`or`/`not`, `file.inFolder`, view keys `type`/`name`/`order`/`filters`/`limit`/`groupBy`, `this` semantics
- https://obsidian.md/help/bases/functions: `file.inFolder` includes subfolders
- https://obsidian.md/help/bases/views: Table/Cards/List/Kanban/Map layouts; embed by `![[File.base#View]]`
- https://obsidian.md/help/aliases: Obsidian inserts `[[Note|Alias]]`

### Tertiary (LOW confidence)
- https://forum.obsidian.md/t/this-refers-to-the-active-file-rather-than-the-base-itself/113198: `this` behavior is context-dependent
- Community skill schemas (e.g. kepano obsidian-skills via tessl.io) showing a per-view `sort` list. Not confirmed officially.

## Metadata

**Confidence breakdown:**
- Hooks/skills mechanics: HIGH (official docs + probe)
- Registry/lint changes: HIGH (read the code directly)
- Pipeline design (grammar, STATE layout, parking type): MEDIUM (design choices within the locked decisions)
- Bases YAML: MEDIUM (filters/views official; `sort` and `this` LOW)
- Pitfalls: HIGH for 2, 7, 8, 9 and 10 (code/docs); MEDIUM for 1, 4 and 5

**Research date:** 2026-12-11
**Valid until:** ~2027-01-10 (Claude Code ships fast; re-check the hook docs if Claude Code updates past 2.1.346)
