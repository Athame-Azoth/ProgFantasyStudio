---
paths:
  - "series/**"
  - "_author/**"
  - "_studio/**"
---

# Content conventions

These add folder-specific detail to the core rules. They do not replace them.

## Before writing a note

- Read the schema for the note's type in `_studio/schemas/<type>.md` first.
- Every note carries the required keys `type`, `status` and `schema_version`.
- Name the file per `_studio/schemas/filenames.md`: ASCII slug, true name in `display_name`, `native_name` or `aliases`.

## Character sheets

- `sheet_detail: full` for the MC, heroines, love interests and major rivals; `sheet_detail: line` for minor cast.
- The full stat block lives in the body as Markdown tables, under these headings:
  - Attributes and qualities
  - Skills and techniques
  - Equipment, treasures and resources
- Use plain tables, not blue-box code blocks.
- Add `stat_*` frontmatter keys only when the series declares quantified stats. Otherwise describe power the way the fiction shows it.
- Cultivation characters record realm and stage, physique, bloodline, grades (of techniques, treasures, roots) and comprehension.

## Folder roles

- `series/` holds per-series work. Only `status: canon` notes bind.
- `_author/` is private taste material (samples, likes, dislikes). It is never canon and never quoted into a series without the author asking.
- `_studio/` is harness knowledge. Keep it generic: no series-specific names, places or plots.
- `_studio/templates/` is the only place Templater syntax may appear.
