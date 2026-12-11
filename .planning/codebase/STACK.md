# Technology Stack

## Runtime
- Claude Code 2.1.346+: skills, rules, output styles, hooks are the whole harness surface
- Node.js >= 22 (24.6.0 installed); helpers are ESM `.mjs` in `scripts/`; one dependency: `yaml` 2.9.1
- Obsidian 1.15+ with core Bases and Canvas, community Dataview and Templater

## Harness mechanisms (settled in Phase 1)
- `/pfs:` commands come from the repo-local plugin `.claude/skills/pfs/` (`pfs@skills-dir`); exactly 8: status, new-series, promote, worldbuild, snapshot, interview, protagonist, outline
- Launch Claude from the vault root, or the `/pfs:` commands do not load
- PFS principles and the request router live in `.claude/rules/pfs-core.md` (always loaded); this root CLAUDE.md stays GSD's
- Path-scoped rules: `pfs-content.md` (series/, _author/, _studio/) and `pfs-harness-dev.md` (.planning/, scripts/, .claude/)
- Default output style `Dev Editor` (`.claude/output-styles/dev-editor.md`); restore with `/output-style Dev Editor`
- Frontmatter lint: PostToolUse hook runs `node scripts/lint-frontmatter.mjs` in exec form, reports via additionalContext, never blocks
- Schemas and field registry: `_studio/schemas/`
- Templater is author-side only; Claude writes final files directly

## Data conventions
- Flat typed frontmatter, quoted wikilinks, one type per property name
- In-world time and tiers are integers: `t_sort`, `story_sort`, `realm_tier`
- LF line endings via `.gitattributes`; ASCII filenames per `_studio/schemas/filenames.md`

## Avoid
- `.claude/commands/` for new work, `gray-matter`, Dataview inline fields, nested YAML for queried data
- Obsidian CLI as a hard dependency, Python helpers, Bash writes to vault notes
