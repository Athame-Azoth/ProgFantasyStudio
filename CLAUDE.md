<!-- GSD:project-start source:PROJECT.md -->
## Project

**ProgFantasyStudio**

ProgFantasyStudio is a Claude Code harness, living inside an Obsidian vault, for researching, planning, drafting, and editing Progression Fantasy, LitRPG, Xianxia and xianxia-inspired cultivation fantasy (e.g. Lord of the Mysteries), sci-fi with similar aesthetics, HaremLit (Men's Adventure), and adjacent genres. It acts as both a **game developer** and a **developmental editor / writing partner**: worlds and progression systems are built first, then characters, conflict, and stakes are derived from them, all through ongoing dialogue with the author rather than one-shot generation. It is built for a solo author first, but structured so it could later be shared as a template for other authors.

**Core Value:** The author can build a complete, progression-first world and system with Claude through back-and-forth dialogue, then derive statted characters and a story plan from that world. The world should be one a reader would want to live in or play, not a backdrop built only around the protagonist.

### Constraints

- **Format**: Plain Markdown with YAML frontmatter and wikilinks, readable both in Obsidian and by Claude Code. The vault is the source of truth.
- **Plugins**: Only core plugins (Bases, Canvas), Dataview, and Templater. The vault must still read sensibly without them. Claude writes files directly and never relies on Templater.
- **Interaction model**: Every workflow is dialogic and checkpointed. Claude proposes and the author decides (principle 5).
- **Ordering**: Planning workflows must refuse or warn when the world/system foundation is incomplete (principle 3).
- **Portability**: Keep the harness generic (no author-specific content in its core) so it can later become a template for others.
- **Rigor**: Systems are documented to design-doc level (rules, tables, archetypes), not simulated.
<!-- GSD:project-end -->

<!-- GSD:stack-start source:codebase/STACK.md -->
## Technology Stack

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
<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->
## Conventions

Conventions not yet established. Will populate as patterns emerge during development.
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->
## Architecture

Architecture not yet mapped. Follow existing patterns found in the codebase.
<!-- GSD:architecture-end -->

**Scope note (ProgFantasyStudio):** The GSD Workflow Enforcement section below applies only to harness work: files in `.planning/`, `.claude/`, `scripts/`, and root config files. Writing work in `series/`, `_author/`, and author-requested edits in `_studio/` follows `.claude/rules/pfs-core.md` and needs no GSD command.

<!-- GSD:workflow-start source:GSD defaults -->
## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:
- `/gsd:quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd:debug` for investigation and bug fixing
- `/gsd:execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->



<!-- GSD:profile-start -->
## Developer Profile

> Profile not yet configured. Run `/gsd:profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
