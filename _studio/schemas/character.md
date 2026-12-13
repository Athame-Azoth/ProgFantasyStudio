---
type: schema
status: canon
schema_version: 1
schema_for: character
---

# Character schema

## Purpose

A character note is the **head sheet** for one member of the cast: who they are now, where they stand on the power ladder, and how they relate to everyone else. The head sheet reflects one point in in-world time (`t_sort`); the history of how they got there lives in snapshot notes. Characters are derived from the world and system, so their realm, faction and techniques point at notes that already exist.

## Sheet detail scales by role (D-09)

- `sheet_detail: full` for the MC, heroines, love interests and major rivals. The keys in `required_full` are required as well as `required`.
- `sheet_detail: line` for minor cast: a lighter "stat line" with the **same keys, fewer of them required**. It is not a separate type, so a minor character can be promoted to a full sheet by filling in the extra keys.

`love-interest` shares the heroine note, audition, promote and bond-placement path (D-20). Choosing it shows an advisory that ProgFantasyStudio is built around markets dominated by straight male readers; it never blocks (D-21).

## Numbers only when the fiction shows them (D-07)

- `stat_*` keys (for example `stat_str`, `stat_agi`) exist **only when the series declares them**, meaning the series system shows numbers on the page (LitRPG, gamelike systems). The series system note lists which `stat_*` keys it uses.
- Cultivation characters use realm + stage (`realm`, `realm_tier`, `realm_stage`, `realm_stage_label`), `physique` and `bloodline`, technique and treasure grades, and `comprehension` (qualitative text). These are ordered by integer tiers (`realm_tier`, `grade_tier`), never by invented stats.
- Never invent numbers like "qi density" or "spiritual power 4,200" for a cultivation character whose story never shows them.

## Author-only power rating (D-08)

`power_rating` is an optional integer for the author's planning, to compare characters across genres and systems. It is meta: it is never shown in-world, and no character, narrator or system message ever refers to it.

## Fields

| Field | Required | Meaning |
|-------|----------|---------|
| `type` | required | Always `character` |
| `status` | required | Canon ladder |
| `schema_version` | required | 1 |
| `series` | required | Series slug |
| `role` | required | mc, heroine, love-interest, rival, mentor, villain, supporting, minor |
| `sheet_detail` | required | `full` or `line` |
| `realm` | required | Current realm or level band (text) |
| `realm_tier` | required | Current tier (integer) |
| `t_sort` | required | In-world time the head sheet currently reflects |
| `display_name` | required_full | True display name |
| `species` | required_full | Species or race |
| `faction` | required_full | Primary faction (quoted wikilink); optional for `role: mc` only, for an unaffiliated MC (D-19) |
| `progression_model` | required_full | The progression model this character follows |
| `native_name`, `aliases` | optional | True names |
| `tags`, `cssclasses` | optional | Obsidian defaults |
| `sources` | optional | Decisions this sheet rests on |
| `covers` | optional | Readiness checklist IDs this canon note covers (D-07); written by `/pfs:promote`, counted by `readiness.mjs` only when `status: canon` |
| `organization` | optional | Sect / guild / academy membership when distinct from faction |
| `realm_stage`, `realm_stage_label` | optional | Sub-stage (integer) and its label |
| `path`, `level` | optional | Class or pathway; level only if the system shows levels |
| `physique`, `bloodline`, `comprehension` | optional | Qualitative talents |
| `grade`, `grade_tier`, `spirit_root`, `profession_rank`, `digestion`, `floor`, `element`, `corruption`, `bond_stage`, `bond_stage_rank` | optional | Facet sheet-fields; use only the ones the series' facets list in their sheet-fields.md |
| `affiliations`, `allies`, `rivals`, `enemies`, `mentors`, `family`, `bonds` | optional | Relationship lists |
| `as_of` | optional | The snapshot this head sheet currently matches |
| `t_year`, `t_day`, `t_label` | optional | Parts of the in-world time |
| `system_version` | optional | System version the sheet was written against |
| `power_rating` | optional | AUTHOR-ONLY meta number; never in-world |
| `needs_review`, `review_reason` | optional | Impact-pass flag and the decisions that raised it; metadata only, cleared after the author reviews (CAN-07) |
| `stat_*` | pattern | Series-declared numeric stats only (D-07) |

Relationship fields (D-05) are flat lists of quoted wikilinks: `allies: ["[[Lin Wei]]", "[[Mo Chen]]"]`. The nuance of each relationship goes in the body.

## Ordering fields

- `realm_tier` and `realm_stage` order power.
- `t_sort = t_year * 1000 + t_day` is the in-world time the head sheet currently reflects.

## Body sections

The full stat block lives in the body as Markdown tables (D-06), not in frontmatter and not in blue-box code blocks:

- `## Attributes and qualities` (table: quality, value or description, notes)
- `## Skills and techniques` (table: technique, grade, mastery, notes)
- `## Equipment, treasures and resources` (table: item, grade, notes)
- `## Relationships`
- `## Wants, wounds and goals`
- `## Voice` (optional: speech quirks and register, D-14)
- `## Snapshot history` (plain list, one line per snapshot, newest last: `- [[<snapshot basename>]] (<track>, <t_label>)`; it works without plugins)

A game-style status window may appear in prose as a quoted illustration of what the reader sees, but the data itself is in the tables.

## Head sheet and snapshots (D-02)

- The head sheet lives at `series/<slug>/cast/<Name>/<Name>.md` and its snapshots in `series/<slug>/cast/<Name>/snapshots/`.
- Canon cast notes are created only through `/pfs:promote`: the head sheet and its baseline snapshot together (D-01).
- `as_of` links the newest non-superseded baseline or actual snapshot by `t_sort`. The head sheet's snapshot-owned keys match that snapshot: `realm`, `realm_tier`, `realm_stage`, `realm_stage_label`, `t_year`, `t_day`, `t_sort`, `t_label`, `level`, `path`, `physique`, `bloodline`, the facet sheet-fields above and every `stat_*` key.
- Planned snapshots never move the head sheet.
- Once a character has snapshots, the snapshot-owned keys change only through `/pfs:snapshot`. Relationships, wants and voice change through `/pfs:promote`.
- `sheet_detail: line` characters get a baseline only on request (D-07) and may have no `as_of`.
- `node scripts/canon-query.mjs cast --series <slug>` reports drift between a head sheet and its `as_of` snapshot as SYNC lines.

Author-side templates: `_studio/templates/character-full.md` and `_studio/templates/character-line.md` (Templater, run with 'Create new note from template' inside `series/<slug>/cast/`). They write a `status: draft` sheet at `series/<slug>/cast/<Name>/<Name>.md`. Claude never runs them; it writes sheets directly. A template sheet becomes canon only through `/pfs:promote --direct make <Name> canon`. There is no snapshot template: snapshots go through `/pfs:snapshot` (D-24).

```yaml pfs-schema
type: character
version: 1
required: [type, status, schema_version, series, role, sheet_detail, realm, realm_tier, t_sort]
required_full: [display_name, species, faction, progression_model]
exempt_full: { mc: [faction] }
optional: [native_name, aliases, tags, cssclasses, sources, covers, organization, realm_stage, realm_stage_label, path, level, physique, bloodline, comprehension, grade, grade_tier, spirit_root, profession_rank, digestion, floor, element, corruption, bond_stage, bond_stage_rank, affiliations, allies, rivals, enemies, mentors, family, bonds, as_of, t_year, t_day, t_label, system_version, power_rating, needs_review, review_reason]
patterns: ["stat_[a-z][a-z0-9_]*"]
```

```yaml pfs-example
type: character
status: canon
schema_version: 1
series: demo
role: rival
sheet_detail: full
display_name: "Mo Chen"
species: human
faction: "[[Azure Cloud Sect]]"
progression_model: cultivation-realms
realm: "Foundation Establishment"
realm_tier: 2
realm_stage: 3
realm_stage_label: "Late"
physique: "Frost Marrow Body"
comprehension: "Quick with sword intent, slow with formations"
allies: ["[[Lin Wei]]"]
t_year: 3
t_day: 120
t_sort: 3120
t_label: "Year 3, Frost Moon 12"
```
