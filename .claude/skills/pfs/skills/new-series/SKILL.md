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
   - Say that composition (facets, tone, primary axis) can be set in the next step or left unset; heat and heroine pacing stay unset at creation; set them later with `/pfs:promote --direct set composition`.
   - Do not ask about magic or plot here.
3. Composition (optional, D-14). Offer once: "Set facets, tone and primary axis now, or leave them unset?" Show the menu from `_studio/STUDIO.md` (Facets and Tones tables), one line per facet grouped by family, as a plain Markdown list under a heading for each family (no table, no `<br>` or other HTML: the terminal prints it literally); do not load deeper facet files. Rules to state: one or more progression facets, exactly one interface, one or more relationship facets (`relationship.none` for no relationship structure, and `relationship.gacha-roster` paired with `relationship.harem` or `relationship.none` rather than alone), one or more skins (two at most recommended), exactly one tone.
   - If the author skips: values stay unset and no decision is written (D-20). Say: "Composition left unset; no decision written. Set it later with /pfs:promote --direct set composition."
   - If the author gives values: run `node scripts/canon-query.mjs composition --facets <ids> --tone <tone> [--primary <id>]` and handle every line as in `.claude/skills/pfs/skills/promote/composition.md` (warn with the reason, offer a fix, accept the author's call; ask for `primary_axis` on ASK; use the IMPLIED value without asking).
4. Validate before writing:
   - The slug matches `^[a-z0-9][a-z0-9-]*$` and is at most 40 characters.
   - `series/<slug>/` does not exist yet (check with Glob). If it exists, offer to switch to it (plain-language series switch, D-16) or to pick another slug.
   - The logline is one line. Inside YAML double quotes, write `"` as `\"` in the title and logline.
5. Read `_studio/skeleton/SKELETON.md`. Take the folder list from the `series-folders` block and each body from the `series-file <path>` blocks. Substitute `{{slug}}`, `{{title}}`, `{{logline}}` and `{{date}}` (today's real-world date, `YYYY-MM-DD`).
6. Show the author, once, the list of files to create:
   - `series/<slug>/STATE.md`
   - `series/<slug>/CLAUDE.md`
   - `series/<slug>/parking/PARKING.md`
   - `series/<slug>/dashboard.base` (Bases dashboard; written as-is after substitution)
   - `series/<slug>/queries/as-of.md` (as-of query note)
   - an empty `.gitkeep` in each other folder from the `series-folders` block
   - the change to `series/ACTIVE.md` (old value -> `<slug>`)
   - if composition was set: `series/<slug>/decisions/<slug>-D-0001-series-composition.md` and the STATE composition edit
   Get one confirmation.
7. Write each file with the Write tool, never Bash. If a "Frontmatter lint (write)" report appears, fix it in the same turn.
8. If composition was set: run `node scripts/canon-query.mjs next-id --series <slug>` (expect D-0001) and Write `series/<slug>/decisions/<slug>-D-0001-series-composition.md` first:
   - frontmatter: `type: decision`, `status: canon`, `schema_version: 1`, `series`, `decision_id`, `outcome: accepted`, `session_date` (today), `area: composition`, `affects: ["[[series/<slug>/STATE|STATE]]"]`; no `session` field;
   - body: `# D-0001: Series composition`, `## Proposal`, `## Decision` (quoting the author), `## Rationale`, `## Consequences` (with any `Override:` lines).
   Only then Edit STATE.md: `facets`, `tone`, `primary_axis`, `last_decision: "D-0001"`, the `## Composition` section, the `## Established` line, and `## Overrides` lines per composition.md (D-15).
9. Edit `series/ACTIVE.md` to `active: "<slug>"`. If it named another series before, say which one was replaced.
10. Reply with the line `Series: <slug> · last: D-0001 · 0 open questions · 0 unpromoted proposals` when the composition decision was written, otherwise `Series: <slug> · last: none · 0 open questions · 0 unpromoted proposals`. Then give the next step in world-first order: `/pfs:worldbuild` (first stage: core fantasy); brainstorming first is fine (it opens a session note on the first numbered proposal). End with 1-3 questions per the editor stance.
11. Offer a commit; never run it unasked (D-11). The commands to offer (they also cover the decision file):
   `git add series/<slug> series/ACTIVE.md`
   `git commit -m "series(<slug>): new series skeleton"`

## Never

- Write heat values or heroine_pacing values (set later through `/pfs:promote`, D-12).
- Write facets, tone or primary_axis without the composition decision written first (D-15).
- Create world, system or cast notes.
- Copy STATE content into the series CLAUDE.md.
- Create a studio-level scratch log.
- Write Templater syntax.
