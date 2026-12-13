---
type: schema
status: canon
schema_version: 1
schema_for: filenames
---

# Filename convention

Every path in the vault must work in Obsidian, in Git on Windows, macOS and Linux, and in Claude Code's shell. The rule is simple: **paths are plain ASCII, and the true name lives in frontmatter.**

## Path rules

- **ASCII only.** Each path segment (folder or file name) matches `^[A-Za-z0-9_][A-Za-z0-9 _.'()-]*$`. Letters, digits, spaces, underscore, dot, apostrophe, parentheses and hyphen only.
- **No Windows reserved names:** `CON`, `PRN`, `AUX`, `NUL`, `COM1`-`COM9`, `LPT1`-`LPT9` (with or without an extension).
- **No trailing space or dot** on any segment.
- **Relative path under 200 characters**, measured from the vault root.
- **LF line endings** in every text file (enforced by `.gitattributes`).
- **Basenames are unique across the vault**, so a wikilink never depends on which folder it is resolved from. Phase 8 validates this. Decision basenames carry the series slug (`<slug>-D-####-<topic>.md`, D-23) so IDs that restart at D-0001 in each series never collide. Before naming a parking or session note, check with `node scripts/canon-query.mjs check-name --name <basename>`.

Non-ASCII characters are allowed inside frontmatter values and body text, only not in paths.

## True names in frontmatter

The file name is the ASCII form. The real name, with tone marks or native script, goes in frontmatter, and `aliases` helps search and link suggestions. Obsidian does not resolve a link written as `[[Alias]]`; write `[[Fang Yuan|Fāng Yuán]]` instead.

Example: the file is `Fang Yuan.md`, and its frontmatter holds

```yaml
display_name: "Fāng Yuán"
native_name: "方源"
aliases: ["Fāng Yuán", "方源"]
```

## Romanization

The default romanization is **pinyin without tone marks** ("Fang Yuan"), the common style in web-novel translations. Display names may carry tone marks or native script when the author wants them. Other languages use their common ASCII romanization (Hepburn for Japanese, Revised Romanization for Korean) unless the series says otherwise.

## Fixed per-series names

Each series folder has fixed files: `STATE.md`, `CLAUDE.md`, `DASHBOARD.md`, `BANNED-NAMES.md` (the series banned-name list at `series/<slug>/BANNED-NAMES.md`), `parking/PARKING.md`, `dashboard.base` (the series Bases dashboard, D-20) and `queries/as-of.md` (the as-of query note, D-22). Their basenames repeat across series, so link to them by path with a display alias, for example `[[series/<slug>/STATE|STATE]]`.

`dashboard.base` is not Markdown and is never linted. `queries/as-of.md` is a typed note (`type: query`); its basename repeats across series and is exempt like `STATE.md`. Link both by path, e.g. `[[series/<slug>/queries/as-of|as-of]]`.

The studio list `_studio/naming/BANNED-NAMES.md` shares the `BANNED-NAMES.md` basename and is exempt from the unique-basename rule like the other fixed files. Both banned-name lists are untyped, unlinted config files (no frontmatter), not canon, so an entry is added on the author's per-entry yes with no D-#### decision.

The vault-level pointer `series/ACTIVE.md` (frontmatter `active: "<slug>"`) records the active series. `ACTIVE.md`, `PARKING.md`, `DASHBOARD.md`, `BANNED-NAMES.md` and every `CLAUDE.md` carry no schema type and are not linted; `STATE.md` is a typed note (`type: state`).

## Fixed per-facet names

Each facet folder `_studio/facets/<facet_id>/` holds exactly `MODULE.md`, `conventions.md`, `checklist.md`, `sheet-fields.md`, `tropes.md` and `prompts.md`. These basenames repeat across facet folders, so they are an exception to the unique-basename rule (Phase 8 exempts them). Link them by path with an alias, for example `[[_studio/facets/skin.eldritch/MODULE|eldritch]]`.

Facet folder names are the dotted facet IDs (`progression.cultivation-realms`), which satisfy the path rules. Tone files (`_studio/tones/<tone_id>.md`) are unique and need no exception.

## Name patterns

| Note | Pattern | Example |
|------|---------|---------|
| Character head sheet | `series/<slug>/cast/<Name>/<Name>.md` | `series/demo/cast/Lin Wei/Lin Wei.md` |
| Snapshot | `series/<slug>/cast/<Name>/snapshots/<char-slug>_y<YYYY>d<DDD>_b<BB>c<CCC>_<track>[_r<N>].md` | `elder-mo_y0003d120_b02c014_planned_r2.md` |
| Decision | `series/<slug>/decisions/<slug>-D-####-<topic>.md` | `demo-D-0007-sect-entry-exam.md` |
| Session | `YYYY-MM-DD-<mode>-<slug>.md` | `2026-01-15-interview-elder-mo.md` |
| Parking note | `series/<slug>/parking/<idea-slug>.md` | `tournament-arc.md` |
| Calendar note | `series/<slug>/world/<In-world calendar name>.md` | `Reckoning of Tides.md` |
| Naming note | `series/<slug>/world/naming-<culture>.md` | `naming-azure-coast.md` |
| Studio checklist | `_studio/checklists/<name>.md` | `core-world.md` |
| Query note | `series/<slug>/queries/<name>.md` | `as-of.md` |
| Character template | `_studio/templates/character-full.md`, `character-line.md` | `character-full.md` |
| Series outline | `series/<slug>/plans/<slug>-series-outline.md` | `demo-series-outline.md` |
| Book outline | `series/<slug>/plans/<slug>-b<BB>-outline.md` | `demo-b01-outline.md` |
| Arc outline | `series/<slug>/plans/<slug>-b<BB>-a<AA>-<arc-words>.md` | `demo-b01-a01-entry-trial.md` |

Check each outline name with `node scripts/canon-query.mjs check-name --name <basename>`.

Session topics are 2-5 lowercase ASCII words joined by hyphens; a same-day collision gets `-2`.

Snapshot name details:

- `char-slug` is the head sheet basename in lowercase with every run of characters other than a-z and 0-9 turned into one `-`, trimmed (`Elder Mo` becomes `elder-mo`); build names with `node scripts/canon-query.mjs snapshot-name`.
- `y<YYYY>` is the in-world year, zero-padded to four digits. Negative years are written `yn<YYYY>` (year -12 is `yn0012`).
- `d<DDD>` is `t_day`, zero-padded to three digits.
- `b<BB>c<CCC>` is book and chapter, zero-padded.
- `<track>` is `baseline`, `planned` or `actual`.
- `_r<N>` is added for revisions and corrections (the new file names the old one in `supersedes`).
