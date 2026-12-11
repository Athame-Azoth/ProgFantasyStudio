# Stack Research

**Domain:** A Claude Code writing harness that runs inside an Obsidian vault (progression fantasy, LitRPG, cultivation, HaremLit worldbuilding and planning)
**Researched:** 2026-12-11
**Confidence:** HIGH for Claude Code mechanisms and Obsidian core formats (checked against official docs today). MEDIUM for plugin-format details (Excalidraw internals, Templater edge cases).

> **Framing.** This is not an application stack. The "stack" is (1) Claude Code project configuration, (2) Obsidian file conventions (Markdown, YAML properties, wikilinks, `.canvas`, `.base`), (3) four or five Obsidian plugins used read-mostly, and (4) a small set of Node helper scripts. Every choice below follows one rule: **the vault is plain files, and Claude writes final, fully resolved files directly.** Plugins are only for viewing and for the author's own manual editing.

---

## Environment facts found during research (these change the plan)

| Fact | Evidence | Why it matters |
|------|----------|----------------|
| **The Obsidian vault root is `C:\Users\rebel\.vault`, not `ProgFantasyStudio`.** `.obsidian/` sits in the parent, next to a sibling project `AMV-Director`. | `ls C:/Users/rebel/.vault` | (a) Obsidian plugin config (Templater folders, property types) is **outside the git repo**, so it can't be versioned or shipped as a template. (b) Property types apply vault-wide, so they would clash with AMV-Director (for example a `status` property can only have one type). (c) Canvas `file` paths and Templater/Bases paths are relative to the vault root, so they would all need a `ProgFantasyStudio/` prefix. **Recommendation: open `ProgFantasyStudio` as its own Obsidian vault** (its own `.obsidian/` inside the repo; commit the config files and gitignore `workspace*.json`). This needs a roadmap decision in Phase 1. |
| **No community plugins are installed yet.** `community-plugins.json` is absent and `plugins/` doesn't exist. | `.obsidian/` listing | Installing Dataview, Templater and Excalidraw is a Phase 1 setup task. Nothing is configured yet. |
| **The core Bases plugin is already enabled** (`"bases": true`). | `core-plugins.json` | Bases costs nothing to adopt. See the Dataview vs Bases decision below. |
| Obsidian ignores dot-folders. `.claude/` and `.planning/` won't appear in the file explorer, search, Dataview or Bases. | Obsidian behavior (well established) | Harness internals stay out of the author's view, which is good. But **genre knowledge and tone profiles that the author should read or edit must live in a normal vault folder** (for example `_studio/`), not only inside `.claude/skills/`. |
| Tooling present: Node v24.6.0, Python 3.11.9, Git 2.51.0 (Git Bash), Claude Code 2.1.346. | `--version` checks | Both script languages are available. Git Bash exists, so `bash`-shell hooks work. |

---

## Recommended Stack

### Core Technologies

| Technology | Version (verified 2026-12-11) | Purpose | Why Recommended | Confidence |
|------------|------------------------------|---------|-----------------|------------|
| **Claude Code** | 2.1.346 (npm `@anthropic-ai/claude-code` 2.1.341) | Agent runtime | Already installed. Its skills, subagents, rules, output styles and hooks are the whole harness surface. | HIGH |
| **Skills** (`.claude/skills/<name>/SKILL.md`) | Agent Skills standard + Claude Code extensions | **The one mechanism for both slash commands and auto-loaded knowledge** | Official docs: *"Custom commands have been merged into skills."* `.claude/commands/*.md` still works, but skills add supporting files, `disable-model-invocation`, `context: fork`, `paths` activation, and `!` dynamic context injection. Write every workflow (`/new-series`, `/worldbuild`, `/interview`, `/snapshot`) as a skill. | HIGH |
| **Root `CLAUDE.md`** | — | Design principles plus a plain-language request router | Loads every session. Official target is **under 200 lines**. It should hold the principles, the vault map, and the "intent → skill" routing table, and nothing procedural. | HIGH |
| **`.claude/rules/*.md` with `paths:`** | — | Path-scoped conventions (for example "when editing `series/*/cast/**`, follow the character-sheet schema") | Loads only when Claude touches matching files. This is the right home for per-folder schema rules, instead of bloating CLAUDE.md. | HIGH |
| **Per-series `CLAUDE.md`** (`series/<slug>/CLAUDE.md`) | — | Series facts: genres combined, tone profile, foundation-complete status, canon pointers | Subdirectory CLAUDE.md files **load on demand the first time Claude reads or edits a file in that folder**. That fits "one studio, many series" exactly. | HIGH |
| **Custom output style** (`.claude/output-styles/dev-editor.md`) | — | Puts Claude in a developmental-editor / game-designer role instead of a software engineer | Official docs name "a writing assistant" as a use case. Without `keep-coding-instructions: true`, the software-engineering prompt section is dropped, which is what a dialogic writing partner needs. Set it with `"outputStyle"` in `.claude/settings.json`. | HIGH (mechanism) / MEDIUM (benefit; validate in use) |
| **Obsidian** | 1.16.1 (2026-12-09) | Author UI over the files | Properties, Bases, Canvas and CLI are all core features now. | HIGH |
| **YAML frontmatter, flat, typed** | Obsidian Properties types: Text, List, Number, Checkbox, Date, Date & time, Tags | Machine-readable metadata for every entity note | Each property name has **one type across the vault**. Nested objects are "not supported in the UI" (they only show in source mode). Links must be quoted: `realm: "[[Foundation Establishment]]"`. | HIGH |
| **JSON Canvas** (`.canvas`) | Spec 1.0 (2024-03-11), still the only version | Generated visual maps: faction webs, relationship graphs, realm ladders | Small open spec. Claude or a script can write it reliably. File nodes link to real vault notes, and Obsidian 1.16 now shows canvas links in Backlinks and Graph. | HIGH |

### Obsidian plugins

| Plugin | Version (verified) | Role in this harness | Confidence |
|--------|--------------------|----------------------|------------|
| **Bases** (core) | ships with Obsidian 1.16.1 | **Primary query and dashboard layer.** Table, Cards, List, Kanban and Map views. Formulas with `filter/map/reduce/contains`. Nested access via `prop.sub`. `this` context in embedded bases. Claude can **run** a base through `obsidian base:query` (CLI), so Claude can check the same view the author sees. | HIGH |
| **Dataview** | 0.5.70 (released **2025-04-07**; no release in 20 months) | **Secondary.** Use only for what Bases can't do: inline DQL in prose, `GROUP BY`/`FLATTEN` reports, and DataviewJS for timeline/progression-pacing tables. | HIGH (version) / MEDIUM (scope split) |
| **Templater** | 2.27.0 (2026-11-09; actively maintained) | Author-side note creation inside Obsidian (when the author clicks "new character"). **Claude does not run Templater.** | HIGH |
| **Excalidraw** | 2.30.0 (2026-12-08; very active) | Author's hand-drawn maps and diagrams. Claude-generated Excalidraw is out of scope for v1 (see below). | HIGH (version) / MEDIUM (format) |
| **Canvas** (core) | core | Display surface for generated `.canvas` files | HIGH |

### Supporting Libraries (helper scripts)

| Library | Version | Purpose | When to Use | Confidence |
|---------|---------|---------|-------------|------------|
| **Node.js** | ≥ 22 LTS (24.6.0 installed) | Runtime for `scripts/*.mjs` | All helper scripts | HIGH |
| **`yaml`** (eemeli) | 2.9.1 | Parse and round-trip frontmatter while keeping comments and key order | Snapshot diffing, vault lint, report generation. **Not** `gray-matter` (last release 4.0.3, bundles the old js-yaml 3). Split the `---` fence yourself (about 10 lines). | HIGH |
| **`ajv`** | 8.20.0 | JSON Schema validation of parsed frontmatter | Vault-validation script. The schema files double as machine-readable docs Claude can read. Optional, so add it in the validation phase rather than Phase 1. | MEDIUM |
| `node:test`, `node:util.parseArgs`, `fs.glob` | built in | Tests, CLI args, file walking | Always, so dependencies stay at 1–2 packages | HIGH |
| `lz-string` | 1.5.0 | Decode `compressed-json` Excalidraw drawings | **Only if** a later phase reads author-made Excalidraw files. Don't add it in v1. | MEDIUM |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| **Obsidian CLI** (`obsidian`, in Obsidian 1.12+, GA Feb 2026) | Lets Claude query Bases (`base:query format=json`), read and set properties, list backlinks, unresolved links and orphans, and run plugin commands | **Requires the Obsidian app to be running.** Treat it as an optional accelerator, never a dependency. Every skill must also work by reading files directly. Enable it under Settings → General → Command line interface. |
| **Git + Git Bash** | Versioning, snapshot history, hook shell | Claude Code hooks default to `bash` (Git Bash) on Windows. Gitignore `.obsidian/workspace*.json` and `.obsidian/cache`. Commit `.obsidian/types.json`, plugin `data.json` files, and `community-plugins.json`. |
| **Claude Code hooks** (`.claude/settings.json`) | Deterministic guardrails | Use a few: a `PostToolUse` hook on `Write|Edit` for `*.md` under `series/` that runs `node scripts/lint-frontmatter.mjs` and returns errors (exit 2). Possibly `SessionStart` to inject the active series. Use **exec form** (`"command": "node", "args": [...]`) because `.cmd` shims can't be spawned on Windows. |
| **`/doctor prompt-audit`** | Finds conflicting or oversized instructions across CLAUDE.md, rules and skills | Run it at each phase end. Several CLAUDE.md files plus rules is where contradictions creep in. |

---

## Key decisions with rationale

### 1. Skills vs slash commands vs subagents (HIGH)

- **Skills for everything invocable.** Use `.claude/skills/<name>/SKILL.md`, not `.claude/commands/`. Typing `/worldbuild` works the same, and you get supporting files (`reference.md`, `examples.md`, `scripts/`).
- **Workflow skills with side effects** (`/new-series`, `/snapshot`): set `disable-model-invocation: true`. They then cost zero context until invoked and never fire on their own.
- **Knowledge skills** (genre modules: `litrpg-systems`, `cultivation-realms`, `haremlit-arcs`, `scifi-analogues`, tone profiles): leave them model-invocable with sharp `description` / `when_to_use` (combined limit **1,536 chars**, so put the trigger first). Optionally use `paths:` so they activate when a series of that genre is touched. Keep each SKILL.md **under 500 lines** and put tables in sibling files.
- **Subagents** (`.claude/agents/*.md`, fields `name`, `description`, `tools`, `model`, `skills`, `omitClaudeMd`, `maxTurns`) only where **context isolation** pays off. Good fits: a `continuity-auditor` that reads a whole series and returns a short list of contradictions, a `foundation-gate` checker, and a `reader-playability` reviewer. **Don't use subagents for dialogue workflows** (interviews, brainstorming, worldbuilding passes). They have to run in the main conversation, because a subagent can't hold the back-and-forth with the author (principle 5).
- **Character interview / roleplay** = a main-context skill that loads the current snapshot via `!` injection or an explicit Read. It is not a subagent and not an output style.
- `!`-injection gotcha: a non-zero exit aborts the whole skill. Append `|| true`, and set `shell: bash` explicitly so it doesn't depend on whether PowerShell is the default.

### 2. CLAUDE.md layering (HIGH)

```
ProgFantasyStudio/
  CLAUDE.md                     # <200 lines: principles, vault map, intent→skill router, write-file rules
  .claude/rules/
    frontmatter.md              # paths: ["**/*.md"]  property naming and typing rules
    character-sheets.md         # paths: ["series/*/cast/**"]
    snapshots.md                # paths: ["series/*/cast/**/snapshots/**"]
  series/<slug>/CLAUDE.md       # on-demand: genres, tone profile, foundation status, canon pointers
```

`@imports` don't save context (imported files load together with the importer), so use them only to organize. Imports go **at most four hops** deep. For portability, keep author-specific content out of the root CLAUDE.md. Put it in the series CLAUDE.md files, or in `CLAUDE.local.md` (gitignored).

### 3. Property schema and querying: Bases first, Dataview second (MEDIUM-HIGH, **needs author sign-off**)

PROJECT.md lists "Dataview" as the query plugin. The evidence points to **Bases as the primary layer**:
- Dataview's last release was **0.5.70 on 2025-04-07**. No release in 20 months, and the repo isn't archived. It works, but it is stagnant.
- Bases is a **core** plugin (already enabled here, so it doesn't break the "only these plugins" constraint in spirit). It is released almost monthly (Kanban in 1.14.4, filter reordering in 1.15, link fixes in 1.16.1), and it **lets the author edit properties inline from the table**.
- **Claude can run Bases queries** with `obsidian base:query path=... format=json`. Dataview has no equivalent outside `obsidian eval` hacks.
- A `.base` file is plain YAML (`filters`, `formulas`, `properties`, `summaries`, `views[]` with `type/name/limit/groupBy/order`), which Claude writes well.

Keep Dataview for (a) DataviewJS progression-pacing and timeline reports that need arbitrary computation, and (b) `GROUP BY`/`FLATTEN` reports over list fields. **Never use Dataview inline fields (`key:: value`)**. Bases can't see them, they break Properties, and they scatter data through prose. All queryable data goes in frontmatter.

**Schema rules that keep both engines and the Properties UI working:**
- **Flat, top-level, typed keys.** For example `realm`, `realm_rank` (Number), `level` (Number), `year` (Number), `book` (Number), `chapter` (Number), `state: planned|actual` (Text), `faction: "[[...]]"`, `character: "[[...]]"`. One type per name vault-wide, recorded in a schema doc and committed `.obsidian/types.json`.
- **Stat blocks:** nested YAML (`stats: {str: 12}`) is queryable by Dataview and Bases (`stats.str`), but the Properties panel shows it as an unsupported or raw object. **Recommendation:** use flat prefixed keys for the handful of stats that get queried (`stat_str`, `stat_agi`) and put the full sheet in a Markdown table in the body. Claude reads the body, and the queries read the flat keys.
- **Snapshots are separate notes** (`cast/<name>/snapshots/<name>@y3-b2c14-planned.md`), one row per snapshot with `character`, `year`, `book`, `chapter`, `state`, `realm`, `realm_rank`. That makes "everyone at realm X in Year 3" a one-line filter in either engine. Don't store snapshot history as a YAML list inside the character note.
- Dates use ISO `YYYY-MM-DD`, but **in-world time must be Numbers** (`year: 3`), not Obsidian Dates.
- Quote every wikilink in YAML. Lists of links: `allies: ["[[A]]", "[[B]]"]`.
- Default keys: use `tags`, `aliases`, `cssclasses`. The singular forms lost support in 1.9.

### 4. Templater: Claude writes files directly (HIGH)

**Claude must not try to "run" Templater.** It can't: Templater runs only inside Obsidian, and the CLI's `create template=` uses the **core** Templates plugin, not Templater. Do this instead:
1. Keep **one canonical schema per note type** (`_studio/schemas/character.md` or a JSON Schema). Both the Templater template and the Claude skill are derived from it.
2. Templater templates (`_studio/templates/*.md`) are for the author's manual creation. Keep their logic shallow: `<% tp.file.title %>`, `<% tp.date.now("YYYY-MM-DD") %>`, `<% await tp.system.prompt("Realm") %>`, and `<% await tp.system.suggester(...) %>`. Then Claude can **read the template and render the static structure itself**, with real values substituted.
3. **Safety setting:** if "Trigger Templater on new file creation" is on, Templater runs every `<% %>` command in new files' content. Turn on "Only trigger for files matching a template rule" and add `.claude/`, `.planning/` and `scripts/` to excluded folders. Claude must never write `<%` into files outside `_studio/templates/` (MEDIUM: the docs don't say explicitly whether files created by external programs trigger it, so be conservative).
4. Leave the system-command and user-script features **off**. Nothing needs them.

### 5. JSON Canvas: generate it (HIGH)

Spec 1.0: top-level `nodes[]` and `edges[]`. Nodes need `id`, `type` (`text|file|link|group`), and integer `x,y,width,height`, plus optional `color` (`"1"`–`"6"` or hex). File nodes take a `file` path (**vault-root-relative**) and an optional `subpath` starting with `#`. Edges take `fromNode/toNode`, optional `fromSide/toSide`, `fromEnd` (default `none`), `toEnd` (default `arrow`), and `label`. Array order is z-order, so put groups first. Use a script (`scripts/canvas-from-notes.mjs`) for deterministic layout (grid or ranked layers for realm ladders). Claude chooses *what* goes in, and the script chooses *where*. Treat generated canvases as **regenerable views**. Mark them in filename or frontmatter of a sidecar so the author knows hand edits may be overwritten, or generate into `maps/_generated/`.

### 6. Excalidraw: don't generate in v1 (MEDIUM)

The format is `*.excalidraw.md`: frontmatter `excalidraw-plugin: parsed`, then a `%%`-wrapped `# Excalidraw Data` → `## Text Elements` (text with `^blockid`) → `## Drawing` with a `json` or `compressed-json` (LZ-String Base64) fence. The plugin parses both fences (confirmed in `src/shared/ExcalidrawData.ts`) and may recompress on save when the "Compress" setting is on. Generating it is **feasible but fragile**: element schemas (bound text, arrows with bindings, `versionNonce`, fonts) are large, and the plugin's internal Markdown sections change between versions (2.30.0 shipped 3 days ago). Canvas covers every v1 visual need (factions, relationships, realm ladders) with a tiny, stable spec. **Use Excalidraw for author freehand work only.** If generation is wanted later, either emit plain-`json` drawings from Excalidraw's official JSON schema in a dedicated phase, or let the author use the plugin's built-in Mermaid-to-Excalidraw from a Mermaid block that Claude writes. The Mermaid route has the lower risk.

### 7. Helper-script language: Node (ESM `.mjs`) (MEDIUM-HIGH)

Node beats Python here:
- **Same language as the Obsidian ecosystem.** DataviewJS, Templater user scripts, `obsidian eval`, Excalidraw Automate and the `lz-string` reference implementation are all JavaScript. Logic and knowledge carry over.
- **Fewer Windows problems.** `python` and `python3` can hit Microsoft Store alias stubs and `py` launcher ambiguity. Node resolves consistently. Hooks must use exec form with a real `.exe`, and `node` qualifies.
- YAML needs one dependency in either language (`yaml` for Node, PyYAML for Python), so stdlib-ness is a wash. Node's stdlib now covers globbing, arg parsing and testing.
- Conventions: `scripts/*.mjs`, one `package.json` with `"type": "module"` and `engines.node >= 22`. Always join paths with `node:path` and **write files with `\n` line endings**. Add a `.gitattributes` with `* text=auto eol=lf` so Git on Windows doesn't flip CRLF and churn diffs or break the `---` fence detection.

Python is acceptable if the author strongly prefers it. Nothing else in the plan depends on the choice. But choose **one** language. Don't mix them.

---

## Installation

```bash
# Obsidian (in-app): Settings → Community plugins → install & enable
#   Dataview 0.5.70, Templater 2.27.0, Excalidraw 2.30.0
#   Core plugins: Bases, Canvas, Properties (already on); turn OFF core "Templates" to avoid two template systems
#   Settings → General → Command line interface → enable & register (optional accelerator)

# Helper scripts
npm init -y            # then set "type": "module", "private": true, engines.node ">=22"
npm install yaml@^2.9.1
npm install -D ajv@^8.20.0   # only when the vault-lint phase starts
```

Note: core **Templates** and Templater conflict on the `{{title}}` vs `<% %>` model. Keep one, Templater (as PROJECT.md specifies). The trade-off is that `obsidian create template=` (core Templates) becomes unavailable, and that's acceptable because Claude writes files directly anyway.

---

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Skills (`.claude/skills/`) | `.claude/commands/*.md` | Never for new work. Legacy files still run, but they get no supporting files and no `paths` activation. |
| Bases as primary query layer | Dataview only | If the author refuses Bases, Dataview still works fine for v1's needs. The risk is long-term stagnation, not breakage. |
| Dataview (secondary) | Datacore 0.1.28 | Not yet. It is the same author's successor, but still 0.1.x and last released Sep 2025. Revisit in a later milestone. |
| Own vault at `ProgFantasyStudio/` | Keep the shared `.vault` root | Only if the author must see AMV-Director and ProgFantasyStudio side by side in one window. If so, prefix all paths and namespace property names (`pfs_` prefix) to avoid type clashes. |
| JSON Canvas for generated maps | Excalidraw generation | When hand-drawn aesthetics matter more than maintainability (author-made only). |
| Mermaid blocks (rendered natively) | Canvas | Quick inline realm ladders or relationship sketches inside a note. Mermaid is core-rendered and needs no plugin, so it's a good lightweight complement. |
| Node `.mjs` | Python 3.11 | If the author already maintains Python tooling. Pick one language only. |
| Output style for editor persona | Persona text in CLAUDE.md | If output styles prove annoying to switch. CLAUDE.md always applies, but it can't drop the coding-focused system-prompt section. |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Dataview inline fields (`realm:: Core Formation`) | Bases and Properties can't see them, and data hides in prose | Frontmatter properties |
| Deeply nested YAML for queryable data | "Nested properties aren't supported in the UI", and editing in the Properties panel is awkward | Flat prefixed keys plus a Markdown stat table in the body |
| Claude invoking Templater (via CLI `eval`, or by writing `<% %>` into notes for Templater to expand) | Needs the app running, isn't deterministic, and can trigger arbitrary JS execution | Claude renders the template structure itself and writes final files |
| `gray-matter` | Unmaintained wrapper over old js-yaml 3 | `yaml` 2.x with a hand-split fence |
| Subagents for dialogic workflows | Isolated context, so the author can't converse with the subagent | Main-context skills |
| Huge always-on CLAUDE.md with genre encyclopedias | Over 200 lines lowers adherence and costs context every turn | Genre knowledge as skills with supporting files; path-scoped rules |
| Unquoted wikilinks in YAML (`realm: [[X]]`) | Parsed as a nested YAML list, so the link breaks | `realm: "[[X]]"` |
| Obsidian Date type for in-world time | In-world calendars aren't Gregorian | Number fields (`year`, `book`, `chapter`) |
| Obsidian CLI as a hard dependency | Requires the GUI app to be running | Optional fast path, with a file-read fallback in every skill |
| Mixing Node and Python helpers | Two toolchains for one author to install on Windows | Node only |
| Generating Excalidraw in v1 | Large, version-sensitive internal format | Canvas |

## Stack Patterns by Variant

**If the author keeps the shared parent vault (`C:\Users\rebel\.vault`):**
- Canvas `file` paths, Bases `file.inFolder()` filters and Templater folder paths all need the `ProgFantasyStudio/` prefix.
- Namespace property names or coordinate types with AMV-Director.
- `.obsidian/` config can't ship with the harness template, so document the setup steps instead.

**If the harness is later shared as a template (the portability goal):**
- Package `.claude/` (skills, agents, rules, output-styles, settings.json) as a **Claude Code plugin**. Skills become `/progfantasy:worldbuild`. Keep `_studio/` (schemas, templates, genre docs) as a starter-vault folder.
- Commit a curated `.obsidian/` (types.json, plugin data.json files, community-plugins.json) so new authors get working queries.

## Version Compatibility

| Component | Compatible With | Notes |
|-----------|-----------------|-------|
| Obsidian CLI | Obsidian installer ≥ 1.12 (docs say upgrade to 1.12.7+) | App must be running |
| Bases kanban view / reorderable filters | Obsidian ≥ 1.14.4 / ≥ 1.15.0 | Running 1.16.1 is fine |
| Property links resolve relative to containing note | Obsidian ≥ 1.16.1 | Recent behavior change. Prefer unique note names so links never depend on relative resolution. |
| Nested skill discovery via `/add-dir` | Claude Code ≥ 2.1.257 | Installed 2.1.346 |
| `/output-style` command switching | Claude Code ≥ 2.1.269 | Installed 2.1.346 |
| Dataview 0.5.70 | Obsidian 1.16.x | No known breakage, but unmaintained. Watch for it. |
| Templater folder templates for `.base` / `.canvas` | Templater 2.2x+ | Only applies to empty non-Markdown files |

## Sources

- https://code.claude.com/docs/en/skills — commands merged into skills; SKILL.md fields; nested discovery; 500-line and 1,536-char limits; `!` injection (HIGH)
- https://code.claude.com/docs/en/memory — CLAUDE.md load order, on-demand subdirectory files, `@import` 4 hops, `.claude/rules` `paths`, 200-line target (HIGH)
- https://code.claude.com/docs/en/sub-agents — agent frontmatter fields, context isolation, nesting depth (HIGH)
- https://code.claude.com/docs/en/features-overview — when to use each mechanism, context costs (HIGH)
- https://code.claude.com/docs/en/output-styles — custom style file format, `keep-coding-instructions` (HIGH)
- https://code.claude.com/docs/en/hooks — events, Windows shell behavior, exec form (HIGH)
- https://obsidian.md/help/properties — property types, nested unsupported in UI, quoted links (HIGH)
- https://obsidian.md/help/bases, /bases/syntax, /bases/functions — .base YAML, views, `this`, nested dot access, list functions (HIGH)
- https://obsidian.md/help/cli — CLI commands incl. `base:query`, `property:set`, `create template=` (core Templates) (HIGH)
- https://obsidian.md/changelog/ — Obsidian 1.16.1 (2026-12-09), Bases/Canvas/Properties changes (HIGH)
- https://jsoncanvas.org/spec/1.0/ — full Canvas spec (HIGH)
- https://silentvoid13.github.io/Templater/settings.html — trigger-on-create semantics, folder/regex templates, safety warnings (HIGH)
- GitHub releases API (2026-12-11): Dataview 0.5.70 @ 2025-04-07; Templater 2.27.0 @ 2026-11-09; Excalidraw 2.30.0 @ 2026-12-08; Datacore 0.1.28 @ 2025-09-15 (HIGH)
- zsviczian/obsidian-excalidraw-plugin `src/shared/ExcalidrawData.ts`, `src/lang/locale/en.ts` — Markdown drawing format, LZ-String compression setting (MEDIUM)
- https://forum.obsidian.md/t/dataview-vs-bases/113073, dsebastien.net Dataview guide — community view: Bases first, Dataview for inline/computed queries (LOW-MEDIUM, consistent with official facts)
- npm registry (2026-12-11): yaml 2.9.1, gray-matter 4.0.3, ajv 8.20.0, lz-string 1.5.0 (HIGH)

---
*Stack research for: Claude Code + Obsidian writing harness (ProgFantasyStudio)*
*Researched: 2026-12-11*
