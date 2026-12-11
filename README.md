# ProgFantasyStudio

ProgFantasyStudio is a Claude Code harness that lives inside an Obsidian vault. It helps you research, plan, draft, and edit progression fantasy, LitRPG, cultivation fantasy, and adjacent genres. The world and its progression system come first, and characters, conflict, and stakes are derived from them. Every workflow is a conversation: Claude proposes, the author decides.

## Vault map

| Layer | Folders | What lives there |
|-------|---------|------------------|
| Harness | `CLAUDE.md`, `.claude/`, `_studio/`, `scripts/` | Shared tooling, schemas, templates, and genre knowledge. No series content. |
| Author-private | `_author/` | The author's preferences, own prose, and reference excerpts. Never exported with the harness. |
| Content | `series/` | One folder per series slug. All canon and working material for that series. |

`.planning/` is GSD's harness-development folder (roadmap, plans, research). Dot-folders such as `.claude/` and `.planning/` are hidden in Obsidian's file explorer, search, and queries.

## Starting a session

- Always launch `claude` from the vault root (this folder). The `/pfs:` commands load only from the launch directory's `.claude/skills/`.
- Type `/pfs:status` to see where things stand and list the available commands.
- If `/pfs:status` is missing, you launched Claude from the wrong folder. Exit and relaunch from the vault root.
- The default output style is `Dev Editor` (a developmental editor and game-designer persona). If you switch to `/output-style default` for harness work, switch back with `/output-style Dev Editor`. That choice is saved in `.claude/settings.local.json` and overrides the project default until you change it again.

## Obsidian setup

- Plugins: Bases and Canvas (core), Dataview and Templater (community). The vault still reads sensibly without them.
- Templater is for notes the author creates by hand inside Obsidian. Claude writes final files directly and never runs Templater.
- Manual safety check (per device; this setting cannot be stored in git): in Templater settings, "Trigger Templater on new file creation" must stay OFF, and "Enable system commands" must stay OFF.
- The core "Templates" plugin is off on purpose, so there is only one template system.

## Conventions

- Line endings are LF everywhere, enforced by `.gitattributes`.
- File and folder names are ASCII. A note's true name (with diacritics or other scripts) goes in its `display_name` and `aliases` properties.
- Note-type schemas and the field registry live in `_studio/schemas/`.
- A frontmatter lint hook checks notes when Claude writes them and reports problems back so they get fixed in the same turn.
- Run `node scripts/check-foundation.mjs` to check the vault's structural conventions.
