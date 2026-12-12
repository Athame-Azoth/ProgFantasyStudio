---
name: new-series
description: Create a series skeleton with STATE.md and a series CLAUDE.md, mark it active
disable-model-invocation: true
argument-hint: "[working title]"
---

# /pfs:new-series

Create a new series folder from the skeleton and make it the active series. Claude proposes; the author decides.

## Steps

1. Arguments: $ARGUMENTS. If a working title was given, use it as the proposed title.
2. Ask only for the basics, in one turn (D-15): title, slug, and a one-line logline.
   - Propose a slug from the title: lowercase ASCII, digits and hyphens; pinyin without tone marks.
   - Say that facets, tone and heat are set later (Phase 3) and start as explicit `unset` placeholders.
   - Do not ask about facets, tone, heat, magic or plot.
3. Validate before writing:
   - The slug matches `^[a-z0-9][a-z0-9-]*$` and is at most 40 characters.
   - `series/<slug>/` does not exist yet (check with Glob). If it exists, offer to switch to it (plain-language series switch, D-16) or to pick another slug.
   - The logline is one line. Inside YAML double quotes, write `"` as `\"` in the title and logline.
4. Read `_studio/skeleton/SKELETON.md`. Take the folder list from the `series-folders` block and each body from the `series-file <path>` blocks. Substitute `{{slug}}`, `{{title}}`, `{{logline}}` and `{{date}}` (today's real-world date, `YYYY-MM-DD`).
5. Show the author, once, the list of files to create:
   - `series/<slug>/STATE.md`
   - `series/<slug>/CLAUDE.md`
   - `series/<slug>/parking/PARKING.md`
   - an empty `.gitkeep` in each other folder from the `series-folders` block
   - the change to `series/ACTIVE.md` (old value -> `<slug>`)
   Get one confirmation.
6. Write each file with the Write tool, never Bash. If a "Frontmatter lint (write)" report appears, fix it in the same turn.
7. Edit `series/ACTIVE.md` to `active: "<slug>"`. If it named another series before, say which one was replaced.
8. Reply with the line `Series: <slug> · last: none · 0 open questions · 0 unpromoted proposals`, then the next step in world-first order: brainstorm the core fantasy now (it opens a session note on the first numbered proposal); `/pfs:worldbuild` arrives in Phase 4. End with 1-3 questions per the editor stance.
9. Offer a commit; never run it unasked (D-11). The commands to offer:
   `git add series/<slug> series/ACTIVE.md`
   `git commit -m "series(<slug>): new series skeleton"`

## Never

- Write facet, tone or heat values.
- Create world, system or cast notes.
- Copy STATE content into the series CLAUDE.md.
- Create a studio-level scratch log.
- Write Templater syntax.
