# Phase 1: Vault Foundation and Conventions - Context

**Gathered:** 2026-12-11
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 1 sets the conventions that every later workflow writes against, so that no note ever needs to be migrated:

- the folder layout, separating harness, author, and content (FND-01)
- a curated `.obsidian/` config committed to git, with Templater locked down (FND-02)
- the PFS principles and request router (FND-03)
- a canonical schema for each note type (FND-04)
- integer ordering fields (FND-05)
- a frontmatter lint hook (FND-06)
- LF line endings and ASCII-safe filenames (FND-07)
- the developmental-editor output style (FND-08)
- the `/pfs:` command namespace (FND-09)

This phase does not build any content workflows. The `/pfs:new-series`, `/pfs:promote`, and other skill bodies belong to Phases 2–7. Phase 1 only fixes the namespace mechanism and the router entries that will point at them.

</domain>

<decisions>
## Implementation Decisions

### CLAUDE.md ownership and routing
- **D-01:** **GSD owns the root `CLAUDE.md`.** It keeps the generated GSD guidance and must not be replaced by PFS content.
- **D-02:** The PFS principles and router live in **`.claude/rules/pfs-core.md` with no `paths:` scope**, so the file loads every session alongside the root CLAUDE.md. Plain-language requests ("let's brainstorm a sect", "interview this character") route from anywhere in the vault.
  - The FND-03 requirement and Phase 1 success criterion 4 currently say "root CLAUDE.md". Reword both to name `pfs-core.md` and update REQUIREMENTS.md and ROADMAP.md to match.
- **D-03:** **Claude's behavior depends on the folder it is working in.**
  - Writing/editor behavior is the default, and always applies in `series/` and `_studio/`.
  - GSD and developer guidance applies only when Claude is working in `.planning/`, `scripts/`, or `.claude/`.
  - Use path-scoped rules for this where they fit.
- **D-04:** **GSD stays in this vault** to evolve the harness (v2 drafting, etc.). Its guidance should stay out of the way of writing sessions. Keep the combined always-loaded context lean: the root CLAUDE.md plus `pfs-core.md` should stay well within adherence budgets (each file under about 200 lines).

### Stat sheet shape (character and snapshot schema)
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

### Editor stance (output style + pfs-core rules)
- **D-10:** The **developmental-editor output style is on by default**. It is set in project `.claude/settings.json`. The author switches with `/output-style` for harness/GSD work.
- **D-11:** **Pushback is direct, then defers.** Claude:
  1. states the risk plainly (power creep, a protagonist-only world, a tired trope)
  2. cites the canon note or genre pitfall behind it
  3. offers 1–2 fixes
  4. accepts the author's call

  It does not argue repeatedly.
- **D-12:** **Each idea turn offers 2–4 distinct options** that differ on real axes, with the "obvious genre default" labeled as such, followed by 1–3 questions. Claude does not dump a whole world bible in one turn.
- **D-13:** **Praise is given only when it is specific and earned.** Claude names exactly what works and why. It never says generic things like "great idea!".

### Filenames, romanization, lint strictness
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

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project scope and decisions
- `.planning/PROJECT.md`: the nine design principles, constraints, and key decisions (own vault, Bases + DataviewJS, `/pfs:` namespace, facets)
- `.planning/REQUIREMENTS.md`: FND-01..09 acceptance text. FND-03 needs rewording per D-02.
- `.planning/ROADMAP.md` (Phase 1 section): goal, success criteria, research flags

### Research
- `.planning/research/SUMMARY.md`: resolved conflicts (field naming, realm as text+integer, skill budget of about 8, lint hook now and validator in Phase 8)
- `.planning/research/STACK.md`: Claude Code skills/rules/output-style/hooks mechanics, Obsidian Properties constraints, Templater lockdown, Node `yaml`, `.gitattributes`
- `.planning/research/ARCHITECTURE.md`: three-layer layout, `_studio/` vs `.claude/`, schema field proposals, filename conventions
- `.planning/research/PITFALLS.md`: A2 (CLAUDE.md bloat), A4/A5 (frontmatter drift, Templater), A6 (Windows), A7 (skill sprawl)

### Existing vault state
- `.obsidian/` (untracked): Dataview and Templater are installed, and core Bases and Canvas are enabled. `workspace.json` must be gitignored.
- `CLAUDE.md` (root, GSD-generated, 193 lines): stays as GSD's file per D-01

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- None. The vault is greenfield apart from `.planning/`, the GSD-generated root `CLAUDE.md`, and an untracked `.obsidian/` with the plugins installed.

### Established Patterns
- GSD tooling (`gsd-tools.cjs`) handles commits for planning docs. The `/gsd:` command namespace is an existing pattern to imitate for `/pfs:`.

### Integration Points
- `.claude/settings.json` (to be created): output style default, PostToolUse lint hook
- `.claude/rules/pfs-core.md` (to be created): always-loaded PFS router
- Root `CLAUDE.md`: GSD-owned. At most it could carry a one-line pointer noting that PFS rules live in `.claude/rules/`.

</code_context>

<specifics>
## Specific Ideas

- The author's correction about cultivation stats reflects a broader instruction: **verify genre assumptions against how the source genres actually work** instead of applying LitRPG defaults everywhere. This applies to the schema now and to the Phase 3 facets later.
- Example of the name convention: Fang Yuan from Reverend Insanity, written as `Fang Yuan.md` with aliases `Fāng Yuán` and `方源`.

</specifics>

<deferred>
## Deferred Ideas

None. The discussion stayed within the phase scope.

</deferred>

---

*Phase: 01-vault-foundation-and-conventions*
*Context gathered: 2026-12-11*
