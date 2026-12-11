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
- **Basenames are unique across the vault**, so a wikilink never depends on which folder it is resolved from. Phase 8 validates this.

Non-ASCII characters are allowed inside frontmatter values and body text, only not in paths.

## True names in frontmatter

The file name is the ASCII form. The real name, with tone marks or native script, goes in frontmatter, and `aliases` makes wikilinks in any form resolve.

Example: the file is `Fang Yuan.md`, and its frontmatter holds

```yaml
display_name: "Fāng Yuán"
native_name: "方源"
aliases: ["Fāng Yuán", "方源"]
```

## Romanization

The default romanization is **pinyin without tone marks** ("Fang Yuan"), the common style in web-novel translations. Display names may carry tone marks or native script when the author wants them. Other languages use their common ASCII romanization (Hepburn for Japanese, Revised Romanization for Korean) unless the series says otherwise.

## Fixed per-series names

Each series folder has fixed files: `STATE.md`, `CLAUDE.md` and `DASHBOARD.md`. Their basenames repeat across series, so link to them by path with a display alias, for example `[[series/<slug>/STATE|STATE]]`.

## Name patterns

| Note | Pattern | Example |
|------|---------|---------|
| Character head sheet | `series/<slug>/cast/<Name>/<Name>.md` | `series/demo/cast/Lin Wei/Lin Wei.md` |
| Snapshot | `<char-slug>_y<YYYY>d<DDD>_b<BB>c<CCC>_<track>[_r<N>].md` | `elder-mo_y0003d120_b02c014_planned_r2.md` |
| Decision | `D-0007-short-slug.md` | `D-0007-sect-entry-exam.md` |
| Session | `YYYY-MM-DD-<mode>-<slug>.md` | `2026-01-15-interview-elder-mo.md` |

Snapshot name details:

- `char-slug` is the character's name in lowercase ASCII with hyphens (`Elder Mo` becomes `elder-mo`).
- `y<YYYY>` is the in-world year, zero-padded to four digits. Negative years are written `yn<YYYY>` (year -12 is `yn0012`).
- `d<DDD>` is `t_day`, zero-padded to three digits.
- `b<BB>c<CCC>` is book and chapter, zero-padded.
- `<track>` is `baseline`, `planned` or `actual`.
- `_r<N>` is added for revisions and corrections (the new file names the old one in `supersedes`).
