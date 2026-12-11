# Phase 1: Vault Foundation and Conventions - Research

> **Superseded (command set):** after this research, the author fixed the command set at exactly 8 `/pfs:` commands (commit 3f0f40f): `status`, `new-series`, `promote`, `worldbuild` (incl. `/pfs:worldbuild system`), `snapshot`, `interview`, `protagonist`, `outline`. There is no `help`, `system-pass`, `readiness` or `heroine` command. Where this file names those, follow the plans and REQUIREMENTS.md instead.

**Researched:** 2026-12-11
**Domain:** Claude Code harness configuration (plugin namespace, rules, hooks, output styles) + Obsidian vault conventions (Properties schema, Templater lockdown, git hygiene on Windows)
**Confidence:** HIGH for mechanics (several verified empirically on the installed Claude Code 2.1.346 and the installed Templater 2.27.0 source); MEDIUM for schema field design (a design choice, not a fact)

## Summary

This phase is mostly settled by project-level research (`.planning/research/*`, summarized in root `CLAUDE.md`). This document does not re-research the stack. It closes the five open questions the roadmap flagged and turns the locked decisions into an implementable plan. Three of the five were verified empirically in this session, not just read from docs.

1. **`/pfs:` namespace: use a repo-local "skills-directory plugin".** Put `.claude/skills/pfs/.claude-plugin/plugin.json` (`"name": "pfs"`) in the repo, and add skills under `.claude/skills/pfs/skills/<name>/SKILL.md`. Each skill becomes `/pfs:<name>`. Verified: `claude plugin validate` reports `skills: pfs:hello`, and `claude -p --plugin-dir ... "/pfs:hello"` executed the skill. The plugin loads in place (no cache copy), from the repo root only, and only after workspace trust. ProgFantasyStudio is already trusted (`hasTrustDialogAccepted: true`). Fallback: `.claude/commands/pfs/<name>.md` also yields `/pfs:<name>` per the docs, but loses supporting files.
2. **Templater on externally written files.** I read the installed 2.27.0 source. Its `on_file_creation` handler fires on every vault `create` event and does not check where the file came from. The master switch `trigger_on_file_creation` is a **per-device localStorage setting, default OFF**, and it is **not** stored in `data.json`. A fresh clone is therefore safe by default, and git cannot enforce the setting either way. If the author ever turns it on, two dangers follow. In mode "none", every new `.md` file with `<% %>` gets executed and rewritten. In "folder" mode, a Claude-written note with **frontmatter but an empty body** gets the folder template merged into it.
3. **`@` imports in lazily loaded subdirectory CLAUDE.md files DO expand.** Verified on 2.1.346: reading a file in `series/ash/` loaded `series/ash/CLAUDE.md` together with its `@../../_studio/tones/t.md` import, with the path resolved relative to the importing file. Phase 2 may use this for tone/facet composition.
4. **SessionStart hooks work on this Windows machine.** The global GSD hook already runs `node "..."` at SessionStart. Plain stdout is injected as context (capped at 10,000 chars). **Recommendation: no SessionStart hook in Phase 1.** Phase 2 owns active-series loading and should add it then, in exec form with matcher `startup|resume|clear|compact`.
5. **Skill budget.** The requirements already name **10** `/pfs:` commands, which conflicts with the "about 8" budget. All of them are `disable-model-invocation: true`, so they cost no listing context. The real cost is the author's cognitive load. See Open Question 1.

**Primary recommendation:** Build Phase 1 in this order:
1. Git hygiene (`.gitattributes eol=lf` first, because global `core.autocrlf=true` is already producing CRLF working copies).
2. Curated `.obsidian/`.
3. Folder skeleton.
4. Schema docs with a machine-readable `pfs-schema` block, plus a zero-surprise Node lint script wired as PostToolUse on `Write|Edit|MultiEdit` (fix-now feedback) and `Read` (on-next-touch feedback, D-17). Both report through `additionalContext`.
5. `pfs-core.md`, the output style, and the `pfs` plugin skeleton with one read-only skill (`/pfs:help`), so the namespace can be verified.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### CLAUDE.md ownership and routing
- **D-01:** **GSD owns the root `CLAUDE.md`.** It keeps the generated GSD guidance and must not be replaced by PFS content.
- **D-02:** The PFS principles and router live in **`.claude/rules/pfs-core.md` with no `paths:` scope**, so the file loads every session alongside the root CLAUDE.md. Plain-language requests ("let's brainstorm a sect", "interview this character") route from anywhere in the vault.
  - The FND-03 requirement and Phase 1 success criterion 4 currently say "root CLAUDE.md". Reword both to name `pfs-core.md` and update REQUIREMENTS.md and ROADMAP.md to match.
- **D-03:** **Claude's behavior depends on the folder it is working in.**
  - Writing/editor behavior is the default, and always applies in `series/` and `_studio/`.
  - GSD and developer guidance applies only when Claude is working in `.planning/`, `scripts/`, or `.claude/`.
  - Use path-scoped rules for this where they fit.
- **D-04:** **GSD stays in this vault** to evolve the harness (v2 drafting, etc.). Its guidance should stay out of the way of writing sessions. Keep the combined always-loaded context lean: the root CLAUDE.md plus `pfs-core.md` should stay well within adherence budgets (each file under about 200 lines).

#### Stat sheet shape (character and snapshot schema)
- **D-05:** **Frontmatter (Properties) carries the fields used for querying**, in addition to the required `type`, `status`, `schema_version`, `realm_tier`, and `t_sort`:
  - **Headline progression:** realm/level display name, sub-stage, class/path, and the value on the primary progression axis.
  - **Identity and affiliation:** faction, sect/guild, role (`mc | heroine | rival | mentor | villain | supporting | minor`), species.
  - **Key stats as numbers**, but only per D-07.
  - **Relationship fields** as flat lists of quoted wikilinks.
- **D-06:** **The full stat block goes in the note body as Markdown tables:** an attributes/qualities table, a skills/techniques table, and an equipment/treasures/resources table. Do not use blue-box code blocks for the data itself.
- **D-07:** **Numbers appear only when the fiction itself shows them.**
  - Numeric `stat_*` fields exist only when the series' system actually quantifies things on the page (LitRPG, gamelike system facets). Each series declares its own keys, e.g. `stat_str`, `stat_agi`.
  - Cultivation and Custom Cultivation characters get **qualitative, ranked fields** instead: realm + stage, physique/bloodline, technique and treasure grades, comprehension/insight. Their order is still captured by integer tiers (`realm_tier`, plus grade tiers where needed).
  - **Do not invent numbers the fiction doesn't show.** The author pointed out that things like "qi density" are almost never quantified in Chinese fiction. Re-check every genre assumption against how the source genres actually present power.
- **D-08:** An optional **hidden, author-only power rating** (e.g. `power_rating`, integer) is allowed on any character, for planning comparisons across genres. It is never shown in-world, and the schema must label it as meta.
- **D-09:** **Sheet detail scales by role.** The MC, heroines, and major rivals get full sheets. Minor cast get a lighter "stat line" variant of the same schema, meaning the same keys with fewer of them required, not a separate type.

#### Editor stance (output style + pfs-core rules)
- **D-10:** The **developmental-editor output style is on by default**. It is set in project `.claude/settings.json`. The author switches with `/output-style` for harness/GSD work.
- **D-11:** **Pushback is direct, then defers.** Claude:
  1. states the risk plainly (power creep, a protagonist-only world, a tired trope)
  2. cites the canon note or genre pitfall behind it
  3. offers 1–2 fixes
  4. accepts the author's call

  It does not argue repeatedly.
- **D-12:** **Each idea turn offers 2–4 distinct options** that differ on real axes, with the "obvious genre default" labeled as such, followed by 1–3 questions. Claude does not dump a whole world bible in one turn.
- **D-13:** **Praise is given only when it is specific and earned.** Claude names exactly what works and why. It never says generic things like "great idea!".

#### Filenames, romanization, lint strictness
- **D-14:** **Filenames are ASCII, and the true name goes in frontmatter.** For example, the file is `Fang Yuan.md`, and its frontmatter holds `display_name: "Fāng Yuán"`, `native_name: "方源"`, and `aliases: ["Fāng Yuán", "方源"]`, so wikilinks using any form still resolve.
- **D-15:** **The default romanization is pinyin without tone marks** ("Fang Yuan"), the common style in web-novel translations. Display names may carry tone marks or native script when the author wants them.
- **D-16:** **The lint hook reports back to Claude rather than blocking.** It is a PostToolUse hook. Off-schema frontmatter goes back to Claude as feedback so it fixes the problem in the same turn, and the write itself is not blocked.
- **D-17:** **Notes the author edits by hand are linted "on next touch".** When Claude reads or edits a note the author edited, it reports any schema problems in that note. Fixing those problems needs the author's agreement unless they are trivial formatting. The full Phase 8 validator remains the whole-vault check.

### Claude's Discretion
- How the `/pfs:` namespace is achieved: a local plugin named `pfs`, `.claude/commands/pfs/` subfolder namespacing, or skill naming. Pick whichever actually yields `/pfs:<name>` on the installed Claude Code 2.1.346, and verify it.
- The exact schema field names, following the research recommendation:
  - `track: baseline|planned|actual`
  - `t_year`, `t_day`, `t_sort`, `t_label`
  - `book`, `chapter`, `story_sort`
  - `realm_tier`, `realm_stage`
  - `supersedes`, `realizes`, `precision`
  - `system_version`, `schema_version`

  `status` is reserved for the canon ladder.
- Exact folder names under `_studio/`. Whether the lint hook is Node `.mjs` invoked as `node` in exec form is already recommended.
- Whether to add a SessionStart hook that injects the active series. Research decides; Phase 2 owns the active-series behavior.

### Deferred Ideas (OUT OF SCOPE)
None. The discussion stayed within the phase scope.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| FND-01 | Documented folder layout separating harness / author / content | "Recommended Project Structure"; root `README.md` as vault map; unique-basename index notes for empty folders (Pitfall 7) |
| FND-02 | Curated `.obsidian/` in git, workspace/cache ignored, Templater can't execute Claude-written files | "Templater lockdown" pattern (source-verified behavior); `.gitignore` list; `community-plugins.json` is currently missing (plugins installed but not enabled) |
| FND-03 | Always-loaded `.claude/rules/pfs-core.md` (<200 lines) with principles + router | Rules without `paths:` load at launch with `.claude/CLAUDE.md` priority (official docs); router pattern; GSD-enforcement scoping line (Pitfall 1); requirement rewording also needed in PROJECT.md line 34 |
| FND-04 | Schema doc per note type in `_studio/schemas/` with `type`, `status`, `schema_version` | "Schema docs with machine-readable block" pattern; field registry draft below |
| FND-05 | Integer ordering fields (`realm_tier`, `t_sort`) | `t_sort = t_year*1000 + t_day`, `story_sort = book*1000 + chapter` (monotonic even for negative years); yaml 2.x keeps ISO-looking strings as strings (verified) |
| FND-06 | Frontmatter lint hook | PostToolUse exec-form hook; `additionalContext` output; `yaml` 2.9.1 detects duplicate keys and unquoted wikilinks (verified) |
| FND-07 | LF line endings + ASCII-safe filenames | `core.autocrlf=true` globally and CRLF already in working tree (verified), so `.gitattributes` is mandatory; filename regex + Windows reserved names |
| FND-08 | Developmental-editor output style | `.claude/output-styles/` format; `outputStyle` must match `name` case; `/output-style` writes `settings.local.json` (Pitfall 4) |
| FND-09 | `/pfs:` namespace | Skills-directory plugin at `.claude/skills/pfs/`, verified to produce `pfs:<skill>` |
</phase_requirements>

## Project Constraints (from CLAUDE.md)

- **Format:** Plain Markdown + YAML frontmatter + wikilinks; the vault is the source of truth; readable without plugins.
- **Plugins:** Only core (Bases, Canvas), Dataview, Templater. **Claude writes files directly and never relies on Templater.**
- **Interaction:** Dialogic and checkpointed; Claude proposes, the author decides.
- **Portability:** No author-specific content in the harness core (`CLAUDE.md`, `.claude/`, `_studio/`, `scripts/`).
- **Rigor:** Design-doc level, not simulation.
- **Stack directives already settled:** skills (not `.claude/commands`) for new work; Node ESM `.mjs` helpers with `yaml` 2.x (not `gray-matter`); hooks in **exec form** (`"command": "node", "args": [...]`); `.gitattributes * text=auto eol=lf`; write files with `\n`; quote wikilinks in YAML; flat typed keys; in-world time as Numbers (never Obsidian Date); `tags`/`aliases`/`cssclasses` plural; no Dataview inline fields; Obsidian CLI never a hard dependency; one script language only.
- **GSD workflow enforcement** (root CLAUDE.md): file-changing work goes through GSD commands. This phase's work is GSD execute-phase work, so it complies. See Pitfall 1 for the conflict this creates in later *writing* sessions.
- **Do not commit secrets**; `.claude/settings.local.json` is gitignored.

## Standard Stack

### Core
| Component | Version (verified) | Purpose | Why |
|-----------|-------------------|---------|-----|
| Claude Code | 2.1.346 (`claude --version`) | Harness runtime | Installed. All mechanisms below are documented for current versions. Plugin loading from a folder of plugins needs 2.1.265+, `/output-style` needs 2.1.269+ |
| Skills-directory plugin `pfs` | n/a (local) | `/pfs:` namespace | Verified to produce `pfs:<skill>` (see Code Examples) |
| `.claude/rules/*.md` | n/a | Always-loaded router (`pfs-core.md`) + path-scoped rules | Official: rules without `paths` "are loaded at launch with the same priority as `.claude/CLAUDE.md`" |
| `.claude/output-styles/*.md` | n/a | Developmental-editor stance | Official; default `keep-coding-instructions: false` drops the SWE section |
| Node.js | 24.6.0 (npm 11.5.1) | Lint script runtime | Installed; `node.exe` is a real binary, so exec-form hooks work on Windows |
| `yaml` (eemeli) | 2.9.1 (npm, modified 2026-09-11) | Frontmatter parsing in lint | Verified here: reports `DUPLICATE_KEY`, parses unquoted `[[X]]` as `[["X"]]` (detectable), keeps `2026-01-01` as a string |
| `node:test` | built in | Lint unit tests | No extra dependency |
| Templater | 2.27.0 (installed) | Author-side templates only | Source inspected for lockdown behavior |
| Dataview | **0.5.68 installed** (0.5.70 is latest) | Secondary query layer (later phases) | Update in-app; not used in Phase 1 |
| Obsidian | **1.15.1** (`obsidian-1.15.1.asar` in AppData) | Author UI | ProgFantasyStudio is already registered as **its own vault** in `%APPDATA%/obsidian/obsidian.json` (open: true). The vault-root question is resolved in practice |

### Supporting
| Item | Purpose | When |
|------|---------|------|
| `ajv` | JSON-schema validation | **Not in Phase 1.** Hand-written checks against the `pfs-schema` blocks are enough. Phase 8 validator may add it |
| Obsidian CLI | Optional accelerator | Not on PATH here. Don't depend on it |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Skills-dir plugin `.claude/skills/pfs/` | `.claude/commands/pfs/<name>.md` → `/pfs:<name>` (documented) | Commands get no supporting-file directory and don't support `name`/`paths`. They are discovered from parent dirs and need no plugin trust. Use only if the plugin approach fails at execution |
| Skills-dir plugin | Plain project skill with `name: pfs:new-series` | GSD uses colon `name`s, but in **command** files (where `name` is ignored and the `gsd/` subfolder produces the prefix). Not documented as valid for plain skills. Don't use |
| Skills-dir plugin | Marketplace plugin (`extraKnownMarketplaces`) | Extra marketplace.json + install step. Unnecessary for a single repo |
| `additionalContext` lint feedback | Exit code 2 + stderr | Exit 2 on PostToolUse also reaches Claude ("Shows stderr to Claude; the tool already ran") but is shown as a hook *error*. `additionalContext` is cleaner and matches D-16 "report, don't block" |

**Installation:**
```bash
# repo root; package.json with "type":"module", "engines":{"node":">=22"}, "private":true
npm install yaml@2.9.1
```

## Architecture Patterns

### Recommended Project Structure
```
ProgFantasyStudio/                         # vault root = git root = Claude launch dir (MUST launch here; plugin loads only from primary cwd)
├── CLAUDE.md                              # GSD-owned (D-01); add ONE scoping line outside GSD markers (Pitfall 1)
├── README.md                              # human vault map: the three layers, what lives where (FND-01 "documented layout")
├── .gitattributes                         # * text=auto eol=lf  (+ binary patterns)
├── .gitignore
├── package.json / package-lock.json       # "type":"module"; dep: yaml
├── .claude/
│   ├── settings.json                      # outputStyle, enabledPlugins pfs@skills-dir, PostToolUse lint hooks
│   ├── rules/
│   │   ├── pfs-core.md                    # NO paths: principles, editor stance summary, router, write rules (<200 lines)
│   │   ├── pfs-content.md                 # paths: series/**, _author/** : frontmatter quick rules -> _studio/schemas/
│   │   └── pfs-harness-dev.md             # paths: .planning/**, scripts/**, .claude/** : "harness dev mode; GSD applies" (D-03)
│   ├── output-styles/
│   │   └── dev-editor.md                  # name: "Dev Editor"
│   └── skills/
│       └── pfs/                           # skills-directory PLUGIN (not a skill)
│           ├── .claude-plugin/plugin.json # {"name":"pfs", "version":"0.1.0", ...}
│           ├── README.md
│           └── skills/
│               └── help/SKILL.md          # /pfs:help: read-only; lists commands + which phase delivers each
├── _studio/
│   ├── STUDIO.md                          # index of harness knowledge
│   ├── schemas/                           # FND-04: one doc per note type + _fields.md registry
│   ├── templates/                         # Templater templates (Phase 5); Templater's templates_folder
│   ├── skeleton/                          # plain-md skeletons Claude copies (Phase 2+); placeholder now
│   ├── facets/  tones/  checklists/       # Phase 3/4 (create with index notes or leave for later phases)
├── scripts/
│   ├── lint-frontmatter.mjs               # hook entry (stdin JSON -> stdout JSON)
│   ├── lib/frontmatter.mjs                # split fence, parse, check (pure; unit-tested)
│   ├── lib/schemas.mjs                    # load pfs-schema blocks from _studio/schemas/*.md
│   └── test/*.test.mjs                    # node:test, fixtures as inline strings (NOT .md files)
├── _author/
│   └── AUTHOR.md                          # explains: private layer, never exported
└── series/
    └── SERIES-INDEX.md                    # explains: one folder per series slug (Phase 2 creates them)
```

### Pattern 1: Repo-local skills-directory plugin for `/pfs:`
**What:** A folder under the project's `.claude/skills/` that contains `.claude-plugin/plugin.json` loads as plugin id `pfs@skills-dir`. Its `skills/<name>/SKILL.md` become `/pfs:<name>`. Its `agents/*.md` become `pfs:<agent>`.
**Conditions (official, plugins/loading):** loads only from the session's **primary working directory** `.claude/skills/` (parent dirs aren't searched for plugins), only after the **workspace trust dialog** (already accepted for this repo), in place (edits apply at next session or `/reload-plugins`). Managed settings could block it. None are present here.
**Enable explicitly:** `"enabledPlugins": { "pfs@skills-dir": true }` in `.claude/settings.json`.
**Frontmatter rule:** every workflow skill sets `disable-model-invocation: true` (side effects; zero listing cost). The `name` field sets only the last segment (`name: new-series` → `/pfs:new-series`).

### Pattern 2: Router in `pfs-core.md` → command suggestion or procedure read
`disable-model-invocation: true` means **Claude cannot invoke `/pfs:*` itself**. The router therefore maps intent to one of two things:
- **Command route:** "This is the `/pfs:interview` workflow. Run it to start (or say so and I'll walk you through it)." If the command isn't built yet: "arrives in Phase N; meanwhile we can do it as an unlogged dialogue."
- **Procedure route:** lightweight modes (brainstorm, devil's advocate, playtest, Socratic) that are not commands. Claude reads `_studio/procedures/<mode>.md` (Phase 2+) or follows inline rules in pfs-core.

This keeps the ~8–10 command budget and still satisfies "routes plain-language requests to the right skill or procedure". Example router table shape (Phase 1 ships all rows; most say "Phase N"):

```markdown
| Author says (examples) | Route | Available |
|---|---|---|
| "start a new series", "new project" | `/pfs:new-series` | Phase 2 |
| "let's brainstorm a sect", "spitball ideas for X" | Brainstorm procedure (options 2–4, questions 1–3, log to session) | Phase 2 (session log); dialogue now |
| "accept 2 and 4", "make that canon" | `/pfs:promote` | Phase 2 |
| "let's build the world", "geography pass" | `/pfs:worldbuild` | Phase 4 |
| "design the power system", "realm ladder" | `/pfs:system-pass` | Phase 4 |
| "are we ready to plot?", "what's missing" | `/pfs:readiness` | Phase 4 |
| "poke holes in this", "devil's advocate" | Devil's-advocate procedure | Phase 4 |
| "make a character", "freeze her at book 2" | `/pfs:snapshot` | Phase 5 |
| "interview this character", "roleplay as X" | `/pfs:interview` | Phase 5 |
| "new heroine idea" | `/pfs:heroine` | Phase 6 |
| "who's the MC?", "derive the conflict" | `/pfs:protagonist` | Phase 6 |
| "outline book 1" | `/pfs:outline` | Phase 7 |
| "what can you do?" | `/pfs:help` | Phase 1 |
```

### Pattern 3: Schema docs with a machine-readable block (single source of truth)
**What:** each `_studio/schemas/<type>.md` is a normal visible note (`type: schema`, `schema_for: character`, `schema_version: 1`) with a prose explanation and **one fenced block tagged `yaml pfs-schema`**. The lint script parses that block. `_studio/schemas/_fields.md` holds the **vault-wide field registry** (field → one type, enum, meaning), which enforces Obsidian's "one type per property name" rule. Per-type docs list `required` / `optional` / `required_full_sheet` (D-09) / `patterns` (e.g. `stat_*`).
**Why not frontmatter or JSON:** nested YAML in frontmatter renders badly in Properties (the CLAUDE.md research says so). A `.json`/`.yaml` file is invisible in Obsidian by default. A fenced block is visible and editable by the author, readable by Claude, and parseable.
**Optional:** `scripts/sync-types.mjs` generates `.obsidian/types.json` from `_fields.md` so Obsidian's property types always match the registry.

```markdown
---
type: schema
status: canon
schema_version: 1
schema_for: snapshot
---
# Snapshot schema
(prose: what a snapshot is, immutability rules, filename convention, body sections)

```yaml pfs-schema
type: snapshot
version: 1
required: [type, status, schema_version, series, character, track, t_year, t_day, t_sort, t_label, book, chapter, story_sort, precision, realm, realm_tier]
optional: [realm_stage, realm_stage_label, path, level, revision, supersedes, realizes, system_version, power_rating, faction, aliases, tags, sources]
patterns: ["stat_[a-z][a-z0-9_]*"]   # allowed only when the series declares stat keys (enforced from Phase 3)
```
```

### Pattern 4: Lint hook = pure library + thin hook entry
- `lib/frontmatter.mjs`: `lintNote(text, relPath, registry) -> Finding[]` (pure, unit-tested).
- `lint-frontmatter.mjs`: reads hook JSON from stdin, resolves `tool_input.file_path` against `CLAUDE_PROJECT_DIR` with `path.relative` (case-insensitive on win32), **exits 0 silently** for out-of-scope paths, reads the file **from disk** (after Edit the tool input holds only the diff), prints one JSON object with `hookSpecificOutput.additionalContext`.
- **Never crash loudly:** wrap everything in try/catch. On an internal error, print a one-line `additionalContext` "lint unavailable: <msg>" and exit 0.
- **Scope:** `series/**/*.md`, `_author/**/*.md`, `_studio/**/*.md`. Excluded: basenames `CLAUDE.md`, `README.md`, the index notes, and everything under `_studio/templates/` (Templater syntax is legal there).
- **Checks (Phase 1 minimum):**
  1. File starts with `---\n` (no BOM).
  2. Closing fence exists.
  3. No CRLF.
  4. YAML parses with no errors (duplicate keys and colon-in-unquoted-value are both caught by `yaml`).
  5. `type`, `status`, `schema_version` present.
  6. `type` is known.
  7. `status` is in `idea|draft|proposed|canon|rejected|superseded`.
  8. `schema_version` is an integer equal to the schema's version.
  9. Required keys for the type are present (full vs line sheet per D-09).
  10. No unknown keys (registry + patterns).
  11. Value types match the registry: integers for `*_tier`/`t_*`/`book`/`chapter`/`*_sort`; arrays for list fields; link fields are strings matching `^\[\[[^\]]+\]\]$`; a nested array `[["X"]]` gets the specific message "unquoted wikilink, write `"[[X]]"`".
  12. Keys are lowercase snake_case except `tags`/`aliases`/`cssclasses`.
  13. No `<%` anywhere in the file.
  14. Filename is ASCII-safe.
  15. Derived fields agree: `t_sort == t_year*1000 + t_day`, `story_sort == book*1000 + chapter`.
- **Mode wording:**
  - `--mode write`: "Frontmatter lint for `<path>`: N problems: …"
  - `--mode read`: "This note has schema problems (it may have been edited by hand). Per the vault rules, fix trivial formatting; ask the author before other changes: …"

  Phrase both as **facts, not commands** (see Pitfall 5).

### Pattern 5: Templater lockdown (defense in depth)
1. **Primary control:** `trigger_on_file_creation` OFF. This is the default, and it lives in per-device localStorage key `templater-local-settings`, not in `data.json`, so it can't be committed. Make it a **manual verification step** in Obsidian (Settings → Templater).
2. **Committed `data.json`** (write it while Obsidian is closed). Templater 2.27.0 defaults, from source: `data_version: 2`, `templates_folder: ""`, `trigger_on_file_creation_mode: "none"`, `only_trigger_for_matching_files: false`, `folder_templates: []`, `file_templates: []`, `ignore_folders_on_creation: []`, `user_scripts_folder: ""`. Set:
   - `templates_folder: "_studio/templates"` (the handler returns early for paths containing it)
   - `trigger_on_file_creation_mode: "folder"` with `only_trigger_for_matching_files: true` and **no folder templates** (so even if the toggle is turned on, nothing outside matched folders is parsed)
   - `ignore_folders_on_creation: [{"folder":"series"},{"folder":"_author"},{"folder":"_studio"},{"folder":"scripts"}]`
   - `user_scripts_folder: ""`
   - `enable_system_commands` is also a local setting (default off). Leave it off.
3. **Claude-side rules (pfs-core + lint):** never write `<%` outside `_studio/templates/`. **Never write a note with an empty body.** Always include at least an H1 or a body section, because Templater's folder-template path fires only when the body after the frontmatter is empty.
4. **Turn off the core "Templates" plugin** (`core-plugins.json` currently has `"templates": true`) so only one template system exists.

### Pattern 6: Path-scoped behavior split (D-03)
- `pfs-core.md` (always): writing/editor behavior is the default everywhere.
- `pfs-harness-dev.md` with `paths: [".planning/**", "scripts/**", ".claude/**"]` loads only when Claude reads or edits those files. It holds a short "harness development mode: GSD conventions apply, technical tone OK, suggest `/output-style default` for long GSD sessions" note. Rule globs are relative to the project root. **Verify dot-folder globs match** (MEDIUM). Use the `InstructionsLoaded` hook or the terminal "Loaded" line to confirm.
- The root CLAUDE.md GSD sections are always loaded and can't be path-scoped. Handle that with the scoping line (Pitfall 1).

### Anti-Patterns to Avoid
- **Router entries that tell Claude to "run /pfs:x"**: Claude cannot invoke disable-model-invocation skills. It must tell the author to run them.
- **Test fixtures as `.md` files inside the vault**: Obsidian, Dataview and Bases index them (bad frontmatter, `type: character` rows). Keep fixtures as strings inside the test files.
- **Writing `.obsidian/*.json` while Obsidian is open**: Obsidian holds config in memory and can write it back over your edit (MEDIUM). Close Obsidian first, or change those settings in-app and commit the result.
- **Claude writing vault notes via Bash (`cat >`, `echo >`)**: PostToolUse `Write|Edit` hooks don't fire for Bash writes (official). pfs-core must say: vault notes only via Write/Edit.
- **Wikilinks to non-unique basenames** (`[[STATE]]`, `[[CLAUDE]]`, `[[DASHBOARD]]`): per-series files share basenames. Link with paths (`[[series/ash/STATE|STATE]]`) or avoid linking.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| YAML parsing | Regex `key: value` parser | `yaml` 2.9.1 `parseDocument` | Duplicate keys, quoting, flow lists, unquoted `[[X]]` nesting. Verified it reports all of these |
| Command namespacing | Prefixing skill dir names `pfs-new-series` | Skills-dir plugin | Gives the real `/pfs:` prefix, namespaces agents too, and the plugin is the future template-export unit |
| Line-ending control | A script that rewrites CRLF | `.gitattributes * text=auto eol=lf` + `git add --renormalize .` | Git does it on every checkout. A script fights `core.autocrlf` |
| Property type registry in Obsidian | Manually clicking types | Committed `.obsidian/types.json` (optionally generated from `_fields.md`) | Format `{"types": {"realm_tier": "number", "allies": "multitext", "aliases": "aliases", "tags": "tags"}}` (MEDIUM, community sources; confirm by setting one type in the UI and diffing) |
| Hook stdin/JSON plumbing on Windows | bash + jq | Node script, exec form | `jq` is not guaranteed on Windows; exec form avoids shell quoting |
| Arg parsing / file walking / tests | deps | `node:util.parseArgs`, `fs.glob`, `node:test` | Keeps dependencies at one package |

**Key insight:** every "clever" shortcut here (regex YAML, shell hooks, renaming skills) fails silently on Windows or in Obsidian's parser. The verified primitives fail loudly.

## Runtime State Inventory

Not a rename/refactor phase, but some setup state lives outside git and the planner must handle it explicitly:

| Category | Items Found | Action Required |
|----------|-------------|------------------|
| Stored data | None. No content notes exist yet (verified: repo holds only `.planning/`, `CLAUDE.md`, untracked `.obsidian/`) | None |
| Live service config | **Templater `trigger_on_file_creation` + `enable_system_commands` live in Obsidian localStorage** (`templater-local-settings`), per device, not in git | Manual check in Obsidian settings (author); document in README |
| OS-registered state | `%APPDATA%/obsidian/obsidian.json` already registers `C:\Users\rebel\.vault\ProgFantasyStudio` as a vault (open). `~/.claude.json` has `hasTrustDialogAccepted: true` for this path | None; note that plugin loading depends on that trust |
| Secrets/env vars | None | None |
| Build artifacts | `.obsidian/plugins/dataview` (0.5.68, 1.3 MB) and `templater-obsidian` (2.27.0, 460 KB) are installed but **not enabled**: no `community-plugins.json` exists. Parent `C:\Users\rebel\.vault\.obsidian\` (old shared-vault config) still exists | Author enables both plugins in-app (creates `community-plugins.json`) or Claude writes `["dataview","templater-obsidian"]` while Obsidian is closed. Update Dataview to 0.5.70. Parent `.obsidian` is harmless; leave it |

## Common Pitfalls

### Pitfall 1: The GSD "Workflow Enforcement" section blocks writing sessions
**What goes wrong:** root CLAUDE.md (always loaded) says "Before using Edit, Write… start work through a GSD command… Do not make direct repo edits outside a GSD workflow." In a brainstorm, Claude then refuses to write a session note or a canon note without `/gsd:quick`.
**Why:** D-01 keeps the GSD file. Its enforcement text is unscoped, and contradictory always-loaded instructions get resolved arbitrarily (official memory docs).
**How to avoid:**
- Add one scoping line **outside the GSD markers**. GSD's `generate-claude-md` only replaces text between `<!-- GSD:*-start/end -->` markers and skips sections it detects as manually edited (verified in `profile-output.cjs`), so a line outside the markers survives regeneration. Example: "Scope: GSD Workflow Enforcement applies to harness files (`.planning/`, `.claude/`, `scripts/`, root config). Writing work in `series/`, `_author/` and author-requested `_studio/` edits follows `.claude/rules/pfs-core.md`."
- Mirror the scope statement in pfs-core.md.
**Warning signs:** Claude mentions `/gsd:quick` during a brainstorm.

### Pitfall 2: Stale contradictions inside the GSD-generated stack section
**What goes wrong:** root CLAUDE.md's stack section, generated from `research/STACK.md`, still says "Skills become `/progfantasy:worldbuild`" and "Root `CLAUDE.md`: Design principles plus a plain-language request router", and lists workflows as `/new-series`, `/worldbuild`. All three contradict D-02 and FND-09. The section is also about 24 KB of always-loaded context, against D-04 leanness.
**How to avoid (GSD-sanctioned):** GSD's stack generator prefers `.planning/codebase/STACK.md` over `research/STACK.md` (verified in `generateStackSection`). Write a short `.planning/codebase/STACK.md` with the settled decisions (pfs namespace, pfs-core router, lint hook, Templater lockdown), then run `node ~/.claude/get-shit-done/bin/gsd-tools.cjs generate-claude-md`. Then run `/doctor prompt-audit` (if available in 2.1.346; it's referenced in research) as the phase-end check.
**Warning signs:** Claude suggests `/worldbuild` without a prefix, or `/progfantasy:`.

### Pitfall 3: CRLF already in the working tree
**What goes wrong:** global `core.autocrlf=true`. `git ls-files --eol` shows `i/lf w/crlf` for PROJECT.md, REQUIREMENTS.md and ROADMAP.md, and `od -c` confirms `\r\n` on disk. Every fresh checkout on this machine produces CRLF. Claude's Edit tool preserves existing endings, so the lint would flag every touched note.
**How to avoid:** commit `.gitattributes` **first** (`* text=auto eol=lf`, plus `*.png binary` etc.). Then run `git add --renormalize .` and, with a clean tree, refresh the working copies (e.g. `git rm --cached -r -q . && git reset -q --hard`, which is safe only when there are no uncommitted changes; otherwise re-checkout specific files). Verify with `git ls-files --eol` showing `w/lf` everywhere.
**Warning signs:** whole-file diffs; lint "CRLF line endings" findings.

### Pitfall 4: `/output-style` persists in `settings.local.json`
**What goes wrong:** the author switches to `default` for GSD work. The choice is written to `.claude/settings.local.json`, which **overrides** the project default (official), so every later writing session silently starts without the editor stance.
**How to avoid:** document in README and `/pfs:help`: "switch back with `/output-style Dev Editor`". The `outputStyle` value in settings must match the style's `name` **case** (official). The `/output-style` command is case-insensitive.
**Also:** style files are read at startup, so restart after editing `dev-editor.md`. Subagents (GSD's planners and researchers) are unaffected by output styles. Main-thread GSD orchestration runs under the active style.

### Pitfall 5: Hook feedback phrased as commands gets treated as prompt injection
**What goes wrong:** official hooks docs warn that `additionalContext` "framed as out-of-band system commands can trigger Claude's prompt-injection defenses", and Claude then surfaces the text to the user instead of acting on it.
**How to avoid:** factual phrasing ("`series/ash/cast/Mo.md`: `realm_tier` is a string; the schema expects an integer"). Put the *policy* (fix now vs ask the author) in pfs-core.md, not in the hook text.

### Pitfall 6: Templater fires on Claude's writes if the author turns the toggle on
**What goes wrong (source-verified, 2.27.0):** the handler registers on `vault.on("create")` after layout-ready, with no origin check.
- Body non-empty: it runs `overwrite_file_commands` (executes `<% %>` and **always rewrites the file** via `vault.modify`) unless `only_trigger_for_matching_files` is on and mode isn't `none`.
- Body empty: it merges the folder or regex template into the file.

A rewrite races with Claude's next Edit ("file modified since read").
**How to avoid:** Pattern 5. **Manual test** with Obsidian open: Claude writes `series/_lint-test/probe.md` containing a literal `` `<% tp.date.now() %>` `` in inline code, plus a frontmatter-only stub. Confirm both stay byte-identical after 5 s (`git diff --no-index` or a hash), then delete them. (Confidence that Obsidian emits `create` for externally written files while running: MEDIUM-HIGH, which is why the test exists.)

### Pitfall 7: Duplicate basenames and empty-folder placeholders
**What goes wrong:** git doesn't track empty folders, so `series/` and `_author/` vanish on clone. Placeholder files named `README.md` in every folder create duplicate basenames, and wikilinks resolve ambiguously.
**How to avoid:** unique index-note names (`SERIES-INDEX.md`, `AUTHOR.md`, `STUDIO.md`). The filename convention doc states the uniqueness rule. Per-series fixed names (`STATE.md`, `CLAUDE.md`) are linked by path only.

### Pitfall 8: Plugin doesn't load when Claude is launched from a subfolder
**What goes wrong:** skills-dir plugins load only from the **primary working directory's** `.claude/skills/`. Starting `claude` inside `series/ash/` means no `/pfs:` commands. Plain rules and CLAUDE.md still load from parents, which hides the problem.
**How to avoid:** README: always launch from the vault root. `/pfs:help` absent means the launch dir is wrong. Check with `claude plugin list` (expect `pfs@skills-dir … loaded`).

### Pitfall 9: Lint path handling on Windows
`tool_input.file_path` arrives as `C:\Users\...` (backslashes, possibly a different drive-letter case). Use `path.relative(process.env.CLAUDE_PROJECT_DIR, p)` (win32 compares case-insensitively), then split on `path.sep`. Don't regex-match raw paths. Skip anything whose relative path starts with `..`.

### Pitfall 10: Inventing numbers (D-07) via the schema itself
If the character schema *requires* numeric fields, Claude fills them for cultivation characters. Make `stat_*` a **pattern** that is allowed only when the series declares stat keys (declaration lands in STATE.md in Phase 2/3, so Phase 1 lint just type-checks `stat_*` as integers). Make `level` optional, and keep `realm_tier` / `grade_tier` as the universal ordering. The qualitative cultivation fields (`physique`, `bloodline`, `comprehension`) are Text.

## Code Examples

### Plugin manifest and a skill (verified naming)
```json
// .claude/skills/pfs/.claude-plugin/plugin.json
{ "name": "pfs", "version": "0.1.0", "description": "ProgFantasyStudio workflows", "author": { "name": "ProgFantasyStudio" }, "license": "MIT" }
```
```markdown
<!-- .claude/skills/pfs/skills/help/SKILL.md -->
---
name: help
description: List ProgFantasyStudio /pfs: commands, what each does, and which phase delivers it
disable-model-invocation: true
---
(body: the command table; reminder to launch from vault root; how to restore the Dev Editor style)
```
Verified in this session (2.1.346): `claude plugin validate <dir>` → `Provides: skills: pfs:hello … ✔ Validation passed`; `claude -p --plugin-dir <dir> "/pfs:hello"` → skill executed. `claude plugin list` in an untrusted copy reported "project-scope directory under ./.claude/skills/ that may load as a plugin was skipped because this workspace was not trusted", which confirms the trust gate.

### `.claude/settings.json`
```json
{
  "outputStyle": "Dev Editor",
  "enabledPlugins": { "pfs@skills-dir": true },
  "hooks": {
    "PostToolUse": [
      { "matcher": "Write|Edit|MultiEdit",
        "hooks": [{ "type": "command", "command": "node",
                    "args": ["${CLAUDE_PROJECT_DIR}/scripts/lint-frontmatter.mjs", "--mode", "write"], "timeout": 15 }] },
      { "matcher": "Read",
        "hooks": [{ "type": "command", "command": "node",
                    "args": ["${CLAUDE_PROJECT_DIR}/scripts/lint-frontmatter.mjs", "--mode", "read"], "timeout": 15 }] }
    ]
  }
}
```
Source: code.claude.com/docs/en/hooks. Exec form runs when `args` is set; `${CLAUDE_PROJECT_DIR}` is substituted into args; matcher `A|B` is an exact-name list. These project hooks run alongside the user-level GSD PostToolUse hook (hooks merge).

### Hook entry skeleton
```js
// scripts/lint-frontmatter.mjs  (exec-form PostToolUse hook)
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { lintNote, inScope } from './lib/frontmatter.mjs';
import { loadRegistry } from './lib/schemas.mjs';

const { values } = parseArgs({ options: { mode: { type: 'string', default: 'write' } } });
const out = (text) => process.stdout.write(JSON.stringify({
  hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: text } }));
try {
  const input = JSON.parse(readFileSync(0, 'utf8'));
  const root = process.env.CLAUDE_PROJECT_DIR ?? input.cwd;
  const abs = input.tool_input?.file_path;
  if (!abs) process.exit(0);
  const rel = path.relative(root, abs);
  if (rel.startsWith('..') || !inScope(rel)) process.exit(0);
  const findings = lintNote(readFileSync(abs, 'utf8'), rel.split(path.sep).join('/'), loadRegistry(root));
  if (findings.length === 0) process.exit(0);
  const head = values.mode === 'read'
    ? `Schema check on read: ${rel} has ${findings.length} problem(s); the note may have been edited by hand.`
    : `Frontmatter lint: ${rel} has ${findings.length} problem(s).`;
  out([head, ...findings.map(f => `- ${f}`)].join('\n'));
} catch (e) { out(`Frontmatter lint could not run: ${e.message}`); }
process.exit(0);
```

### Fence split + parse (verified behaviors)
```js
import { parseDocument } from 'yaml';
export function splitFrontmatter(text) {
  if (!text.startsWith('---\n')) return { error: text.startsWith('\uFEFF') ? 'BOM before frontmatter' : (text.startsWith('---\r\n') ? 'CRLF line endings' : 'no frontmatter fence at line 1') };
  const end = text.indexOf('\n---', 4);
  if (end === -1) return { error: 'unclosed frontmatter fence' };
  return { yaml: text.slice(4, end + 1), body: text.slice(end + 4).replace(/^\r?\n/, '') };
}
// parseDocument(src).errors -> codes such as DUPLICATE_KEY, BLOCK_AS_IMPLICIT_KEY (unquoted "Year 3: Frost")
// toJS(): unquoted realm: [[Core Formation]] -> [["Core Formation"]]  => report "unquoted wikilink"
// toJS(): 2026-01-01 stays the string "2026-01-01" (yaml 2 core schema), so ISO real-world dates are fine
```

### `.gitattributes` / `.gitignore`
```gitattributes
* text=auto eol=lf
*.png binary
*.jpg binary
*.jpeg binary
*.webp binary
*.pdf binary
```
```gitignore
.obsidian/workspace.json
.obsidian/workspace-mobile.json
.obsidian/workspaces.json
.obsidian/cache
.trash/
node_modules/
.claude/settings.local.json
CLAUDE.local.md
Thumbs.db
.DS_Store
```
Commit: `.obsidian/app.json`, `appearance.json`, `core-plugins.json`, `community-plugins.json`, `types.json`, and `plugins/<id>/{manifest.json,main.js,styles.css,data.json}`, so a clone restores the plugins at pinned versions (about 1.8 MB total). License note for the later template-export milestone: Templater is AGPL-3.0 and Dataview is MIT (LOW, from memory; check before redistributing). Add `"userIgnoreFilters": ["node_modules/"]` to `.obsidian/app.json` so Obsidian search and graph skip dependency files.

### Filename rule (lint + doc)
```js
const SAFE = /^[A-Za-z0-9][A-Za-z0-9 _.'()-]*$/;          // basename without .md
const RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i; // Windows reserved device names
// also: no trailing space or dot; full relative path < ~200 chars (MAX_PATH headroom)
```
Snapshot filenames follow ARCHITECTURE's pattern `<char-slug>_y<YYYY>d<DDD>_b<BB>c<CCC>_<track>[_r<N>].md`. Negative in-world years need a rule (e.g. `yn0500`). Decide this in the snapshot schema doc.

### Ordering-field formulas (FND-05)
```
t_sort     = t_year * 1000 + t_day        # require 0 <= t_day <= 999; monotonic for negative years too
story_sort = book   * 1000 + chapter      # chapter 0 = start of book (precision: book)
realm_tier : 0 = mortal/unawakened, 1 = first realm, ...   (per-series ladder; integer, never text)
grade_tier : same idea for technique/treasure/physique grades (D-07)
```

## Draft field registry (planner finalizes in `_studio/schemas/_fields.md`)

Design choice. MEDIUM confidence; the CONTEXT discretion list is honored. One type per name across the vault.

| Field | Type | Notes |
|-------|------|-------|
| `type` | text | enum of note types incl. `schema` |
| `status` | text | `idea\|draft\|proposed\|canon\|rejected\|superseded` (canon ladder only) |
| `schema_version` | number | integer |
| `series` | text | slug, e.g. `ashfall` (not a link) |
| `display_name`, `native_name` | text | D-14 |
| `aliases`, `tags`, `cssclasses` | aliases / tags / multitext | Obsidian defaults |
| `sources` | multitext | quoted links to `D-####` decisions (CAN-04) |
| `role` | text | `mc\|heroine\|rival\|mentor\|villain\|supporting\|minor` (D-05) |
| `sheet_detail` | text | `full\|line` (D-09) |
| `species`, `path`, `progression_model` | text | `path` = class/pathway/archetype |
| `faction` | text (quoted link) | primary affiliation |
| `affiliations`, `allies`, `rivals`, `enemies`, `mentors`, `family`, `bonds` | multitext | quoted links (D-05) |
| `realm` | text | display name (text, not link; collision rule from SUMMARY) |
| `realm_tier`, `realm_stage` | number | integers |
| `realm_stage_label` | text | "Late", "Peak" |
| `level` | number | LitRPG only, optional |
| `stat_*` | number | pattern; series-declared only (D-07) |
| `physique`, `bloodline`, `comprehension` | text | qualitative (D-07) |
| `grade`, `grade_tier` | text / number | techniques, treasures |
| `power_rating` | number | **meta, author-only, never in-world** (D-08) |
| `as_of` | text (quoted link) | head sheet → snapshot |
| `character` | text (quoted link) | snapshot/heroine → head |
| `track` | text | `baseline\|planned\|actual` |
| `t_year`, `t_day`, `t_sort` | number | in-world time |
| `t_label` | text | "Year 3, Frost Moon 12" |
| `book`, `chapter`, `story_sort` | number | story position |
| `precision` | text | `chapter\|arc\|book\|year` |
| `revision` | number | planned-snapshot revision |
| `supersedes`, `realizes` | text (quoted link) | |
| `system_version` | number | which version of the series system |
| `decision_id` | text | `D-0001` |
| `outcome` | text | decisions: `accepted\|rejected\|parked\|revised` (separate from `status`; see Open Question 3) |
| `session_date` | date | real-world ISO date (allowed; not in-world time) |
| `mode` | text | session mode: `brainstorm\|interview\|roleplay\|worldbuild\|…` |
| `bond_stage`, `bond_stage_rank` | text / number | heroine |
| `outline_level` | text | `series\|book\|arc\|chapter` |
| `area` | text | world/system note sub-area (`geography`, `economy`, `ladder`…) |
| `faction_kind` | text | `sect\|guild\|clan\|order\|state\|…` |

Note types for FND-04 (one doc each): `world`, `faction`, `system`, `realm`, `technique`, `character`, `snapshot`, `heroine`, `decision`, `session`, `outline`. Also recommended now so the registry is complete and no later migration is needed: `_fields.md` (registry), `schema` (the docs themselves), and a `filenames.md` convention doc. Later phases can add new types (location, item, glossary, series-state) without migrating anything, as long as they reuse registry fields.

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `.claude/commands/` | Skills (`SKILL.md`); commands still work | Claude Code 2.x | Use skills in the pfs plugin |
| Plugins only via marketplace | Skills-directory plugins in `~/.claude/skills/` or project `.claude/skills/` (`@skills-dir`) | Recent 2.1.x (exact version not found) | Enables a repo-local `/pfs:` namespace with no install |
| Output style change needs `/clear` | Applies from the next message | 2.1.251 | Switching mid-session is cheap |
| On-demand CLAUDE.md had no size cap | Per-file cap (40k chars at 200K context) for on-demand files + their imports | 2.1.309 | Keep series CLAUDE.md + imports small (Phase 2) |
| Templater toggles in `data.json` | Dangerous toggles (`trigger_on_file_creation`, `enable_system_commands`, startup templates) in per-device localStorage | Templater 2.2x (seen in 2.27.0 source) | Can't commit them; safe-by-default on clone; must verify manually |

## Open Questions

1. **Command count: 10 named vs "about 8" budget.**
   - Known: requirements name `new-series, promote, worldbuild, system-pass, readiness, snapshot, interview, heroine, protagonist, outline`. Plus `help` = 11.
   - Unclear: whether the author wants merges (e.g. `system-pass` into `worldbuild` as a stage set, `heroine` into `snapshot`/`interview`).
   - Recommendation: Phase 1 records **"≤10 workflow commands + `/pfs:help`; modes are procedures, not commands"** in pfs-core and `/pfs:help`, and flags it for the author at plan review. No Phase 1 work depends on the answer.
2. **Does the `paths:` glob `.planning/**` match dot-folders for rules?**
   - Recommendation: verification task. Read a `.planning/` file and check that the "Loaded …pfs-harness-dev.md" line appears. Fallback: drop that rule and put the harness-dev note in the `.claude/`-scoped rule plus the root scoping line.
3. **Decision `status` vs `outcome`.**
   - Recommendation: decisions keep the canon ladder in `status` (accepted → `canon`, rejected → `rejected`, replaced → `superseded`, parked → `idea`) plus an `outcome` field for the four promote verbs. Phase 2 can confirm. The field must exist in the registry now.
4. **Is `/doctor prompt-audit` available on 2.1.346?** Referenced by project research, not re-verified here. If missing, use a manual contradiction review of CLAUDE.md + rules + output style.
5. **Should `scripts/sync-types.mjs` (registry → `.obsidian/types.json`) ship now?** Recommended, since it keeps "one type per name" enforced in the UI, but it is optional for FND-04.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Claude Code | everything | ✓ | 2.1.346 | — |
| Node.js / npm | lint hook, tests | ✓ | 24.6.0 / 11.5.1 | — |
| Git (Git Bash) | hygiene, hooks shell | ✓ | 2.51.0.windows.1 (`core.autocrlf=true` globally) | — |
| `yaml` npm package | lint | ✗ (not installed in repo) | 2.9.1 on registry | `npm install` (network) |
| Obsidian app | manual verification (Templater, plugin enable) | ✓ | 1.15.1 | — |
| Dataview / Templater plugins | FND-02 config | installed, **not enabled** | 0.5.68 / 2.27.0 | enable in-app |
| Obsidian CLI | not needed | ✗ | — | file reads |
| `jq` | not needed | — | — | Node |

**Missing dependencies with no fallback:** none.
**Missing with fallback:** `yaml` (install step); plugins not enabled (author toggles in-app, or Claude writes `community-plugins.json` with Obsidian closed).

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | `node:test` (built into Node 24.6.0) |
| Config file | none; `package.json` script `"test": "node --test scripts/test/"` (Wave 0) |
| Quick run command | `node --test scripts/test/` |
| Full suite command | `node --test scripts/test/ && node scripts/check-foundation.mjs` (structural checks; see below) |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| FND-01 | Layout folders + index notes exist; README documents three layers | smoke | `node scripts/check-foundation.mjs` (asserts paths exist) | ❌ Wave 0 |
| FND-02 | `.gitignore` excludes workspace; curated files tracked; `community-plugins.json` lists both; Templater `data.json` has templates_folder + ignore folders; core `templates` off | smoke | `git check-ignore -q .obsidian/workspace.json && node scripts/check-foundation.mjs` | ❌ Wave 0 |
| FND-02 | Templater does not alter Claude-written files with Obsidian open | **manual** | Probe-file test (Pitfall 6): hash before/after 5 s | manual-only (needs GUI app) |
| FND-03 | `pfs-core.md` exists, has no `paths:`, < 200 lines, contains router rows for all commands | smoke | `node scripts/check-foundation.mjs` | ❌ Wave 0 |
| FND-03 | Plain-language routing works | semi-auto smoke | `claude -p "interview this character"` → output mentions `/pfs:interview` (run from repo root) | manual review of output |
| FND-04 | Every listed type has a schema doc with a parseable `pfs-schema` block containing type/status/schema_version | unit | `node --test scripts/test/schemas.test.mjs` | ❌ Wave 0 |
| FND-05 | Registry types `realm_tier`, `t_sort`, `story_sort` as number; lint rejects string tiers and wrong derived sums | unit | `node --test scripts/test/frontmatter.test.mjs` | ❌ Wave 0 |
| FND-06 | Hook emits `additionalContext` for bad note, nothing for good/out-of-scope | integration | `node --test scripts/test/hook.test.mjs` (spawns script with stdin JSON) | ❌ Wave 0 |
| FND-07 | `.gitattributes` eol=lf; `git ls-files --eol` all `w/lf` for text; lint flags CRLF + unsafe filenames | smoke + unit | `git ls-files --eol \| grep -v "w/lf" \| grep -v "w/-text"` (expect empty) + frontmatter tests | ❌ Wave 0 |
| FND-08 | Style file exists, `name` matches settings `outputStyle` exactly; behavior (1–3 questions, risks named, no generic praise) | smoke + **manual** | check-foundation asserts name match; behavior judged by the author in a brainstorm turn | manual-only for behavior |
| FND-09 | `pfs` plugin validates and loads; `/pfs:help` exists | smoke | `claude plugin validate .claude/skills/pfs` (exit 0) and `claude plugin list` shows `pfs@skills-dir` loaded | ❌ Wave 0 |

### Sampling Rate
- **Per task commit:** `node --test scripts/test/`
- **Per wave merge:** full suite + `claude plugin validate .claude/skills/pfs`
- **Phase gate:** full suite green, the manual Templater probe passes, the author does one brainstorm turn under Dev Editor, and the prompt-audit/contradiction review is clean, all before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `package.json` (`"type": "module"`, `"engines": {"node": ">=22"}`, `"scripts": {"test": "node --test scripts/test/"}`) + `npm install yaml@2.9.1`
- [ ] `scripts/test/frontmatter.test.mjs`: fixtures as inline strings (never `.md` files in the vault)
- [ ] `scripts/test/schemas.test.mjs`: loads all `_studio/schemas/*.md` and asserts registry consistency (one type per field, every required field registered)
- [ ] `scripts/test/hook.test.mjs`: `spawnSync('node', ['scripts/lint-frontmatter.mjs','--mode','write'], {input: JSON.stringify({...}), env: {...process.env, CLAUDE_PROJECT_DIR: tmp}})` against a temp dir **outside the vault** (`os.tmpdir()`)
- [ ] `scripts/check-foundation.mjs`: structural assertions for FND-01/02/03/07/08 (paths, line counts, no `paths:` in pfs-core, outputStyle/name match, `.gitattributes` content, Templater data.json keys)

## Sources

### Primary (HIGH confidence)
- https://code.claude.com/docs/en/skills: command-name derivation table (`.claude/commands/<dir>/x.md` → `/dir:x`; plugin skills `/<plugin>:<name>`), frontmatter fields, 1,536-char cap, listing budget (1% of context), `!` injection failure semantics
- https://code.claude.com/docs/en/plugins/create: "Make a plugin load in every session", "Share the plugin through a repository" (project `.claude/skills/<name>/.claude-plugin/plugin.json`)
- https://code.claude.com/docs/en/plugins/loading: `@skills-dir` ids, trust check, primary-working-directory-only, in-place loading, name-conflict order
- https://code.claude.com/docs/en/memory: rules loading, path-scoped rules trigger on Read/Write/Edit, imports (relative to importing file, 4 hops), on-demand per-file cap incl. imports, HTML comment stripping, compaction behavior
- https://code.claude.com/docs/en/hooks (full .md fetched): exec vs shell form, Windows `.cmd` limitation, PostToolUse input/decision control, `additionalContext` placement and phrasing warning, SessionStart matchers / 10k cap, Bash writes don't trigger `Write|Edit` hooks, InstructionsLoaded
- https://code.claude.com/docs/en/output-styles: file format, `keep-coding-instructions`, `outputStyle` case matching, `/output-style` writes `settings.local.json`, restart to pick up edits
- **Empirical (this session, Claude Code 2.1.346):** `claude plugin validate` → `pfs:hello`; `claude -p --plugin-dir … "/pfs:hello"` ran the skill; `claude plugin list` trust-skip message; `@` import inside lazily loaded `series/ash/CLAUDE.md` expanded (codeword test; note: CLAUDE.md files inside Claude's scratchpad folders are deliberately not loaded, so the test ran in a separate temp dir)
- **Source inspection:** `.obsidian/plugins/templater-obsidian/main.js` (2.27.0): `on_file_creation`, local-settings keys, defaults, `overwrite_file_commands`, `write_template_to_file`
- **Source inspection:** `~/.claude/get-shit-done/bin/lib/profile-output.cjs`: marker-scoped regeneration, manual-edit skip, `codebase/STACK.md` precedence
- `yaml` 2.9.1 behavior verified in a scratch install (duplicate keys, unquoted wikilinks, colon values, ISO strings)
- npm registry: `yaml` 2.9.1

### Secondary (MEDIUM confidence)
- Obsidian `types.json` format (`{"types": {...}}`, `multitext`, `tags`, `aliases`): https://obsidian.md/help/properties, https://forum.obsidian.md/t/not-all-properties-present-in-types-json/96646, https://www.dsebastien.net/the-complete-guide-to-obsidian-properties/
- Obsidian emits vault `create` for files written externally while running (well known; confirmed by the manual probe in this phase)

### Tertiary (LOW confidence)
- Plugin licenses (Templater AGPL-3.0, Dataview MIT): from memory; check before template export
- Obsidian may overwrite hand-edited `.obsidian/*.json` while running: community knowledge; avoided by closing the app

## Metadata

**Confidence breakdown:**
- Namespace / plugin mechanism: HIGH (docs + empirical)
- Templater lockdown: HIGH for code behavior (source), MEDIUM for external-create event firing (manual test planned)
- Imports in lazy CLAUDE.md: HIGH (empirical)
- Hooks / output style: HIGH (official docs); dot-folder `paths:` globs MEDIUM
- Schema field registry: MEDIUM (design; honors locked decisions)
- Pitfalls: HIGH for CRLF, GSD conflict and plugin cwd (all observed or verified); MEDIUM for the others

**Research date:** 2026-12-11
**Valid until:** ~2027-01-10 (Claude Code ships near-daily; re-verify plugin loading if Claude Code updates past 2.1.346 before execution)
