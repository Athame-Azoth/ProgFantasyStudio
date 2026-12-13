---
type: schema
status: canon
schema_version: 1
schema_for: snapshot
---

# Snapshot schema

## Purpose

A snapshot records one character's full state at one point. Snapshots are separate notes, one per point, so "everyone at tier 3 in Year 3" is a single filter. Interviews and roleplay are grounded in a snapshot, so the character only knows what they knew then.

## Three axes

Each snapshot sits on three axes:

1. **In-world time:** `t_year`, `t_day`, `t_sort`, `t_label`.
2. **Story position:** `book`, `chapter`, `story_sort`, with `precision` saying how exact the placement is.
3. **Track:** `baseline` (the state before the story starts), `planned` (what the outline intends), `actual` (what the drafted text shows).

## Write rules

- `baseline` and `actual` snapshots are **write-once**. A correction is a new `_rN` file whose `supersedes` links to the note it corrects. The impact pass never flags baseline or actual snapshots (write-once); it lists them in chat only.
- `planned` snapshots are revised only as numbered revisions (`revision: 2`, file suffix `_r2`, `supersedes` the previous one).
- An `actual` snapshot may link the `planned` snapshot it realizes with `realizes`.
- A PreToolUse hook (`scripts/guard-snapshot.mjs`) denies Write and Edit on an existing baseline or actual snapshot; new `_rN` files and planned snapshots are allowed.

## Status ladder (D-03)

- `baseline` and `actual` snapshots are `status: canon` and write-once.
- `planned` snapshots are `status: proposed` (or `draft`): intentions that bind only once an `actual` snapshot `realizes` them.
- A superseded write-once snapshot keeps `status: canon`, because it is never edited. Readers and queries exclude any snapshot named in another snapshot's `supersedes`, never by status.

## Baseline (D-04)

The baseline is the character's state at the series' story start: `book: 1`, `chapter: 0`, `story_sort: 1000`, `precision: book`. A character who enters later gets the baseline at their first appearance.

## Planned snapshots from outlines

- Planned snapshots are written with their outline by `/pfs:promote`. Only detailed books get them (D-10), and only characters with a canon head sheet and baseline, never earlier than that baseline.
- Each milestone of one character has its own in-world date and its own chapter. Mid-book milestones use `precision: arc`. `t_sort` order matches `story_sort` order.
- Book exit state: `chapter: 999`, `precision: book`, `story_sort = book * 1000 + 999` (D-18). It sorts after every beat of that book and before the next book.
- Retiring a planned point: set `status: rejected` on every revision in its chain and add the decision to `sources`. Retiring only the newest revision makes the one before it current again.
- A moved point (new date, book or chapter) gets a new filename; set `supersedes` to the old planned note by hand.

## Location

`series/<slug>/cast/<Name>/snapshots/<filename>`. Build the filename with `node scripts/canon-query.mjs snapshot-name`, never by hand. Snapshots are written only by `/pfs:snapshot` and by `/pfs:promote` (the baseline that comes with a new character). There is no snapshot template (D-24).

## Filename

`<char-slug>_y<YYYY>d<DDD>_b<BB>c<CCC>_<track>[_r<N>].md`, for example `elder-mo_y0003d120_b02c014_planned_r2.md`. See [[filenames]] for the full rule, including negative years.

## Fields

| Field | Required | Meaning |
|-------|----------|---------|
| `type` | required | Always `snapshot` |
| `status` | required | Canon ladder |
| `schema_version` | required | 1 |
| `series` | required | Series slug |
| `character` | required | Head sheet of the character (quoted wikilink) |
| `track` | required | baseline, planned or actual |
| `t_year`, `t_day`, `t_sort`, `t_label` | required | In-world time |
| `book`, `chapter`, `story_sort` | required | Story position |
| `precision` | required | chapter, arc, book or year |
| `realm`, `realm_tier` | required | Power at this point |
| `display_name`, `aliases`, `tags`, `cssclasses`, `sources` | optional | Names and Obsidian defaults |
| `role`, `sheet_detail`, `species`, `faction`, `organization`, `progression_model` | optional | Identity at this point |
| `realm_stage`, `realm_stage_label`, `path`, `level` | optional | Detail of power |
| `physique`, `bloodline`, `comprehension` | optional | Qualitative talents |
| `grade`, `grade_tier`, `spirit_root`, `profession_rank`, `digestion`, `floor`, `element`, `corruption`, `bond_stage`, `bond_stage_rank` | optional | Facet sheet-fields; use only the ones the series' facets list in their sheet-fields.md |
| `affiliations`, `allies`, `rivals`, `enemies`, `mentors`, `family`, `bonds` | optional | Relationships at this point |
| `revision`, `supersedes`, `realizes` | optional | Revision chain |
| `system_version` | optional | System version |
| `power_rating` | optional | AUTHOR-ONLY meta number; never in-world |
| `needs_review`, `review_reason` | optional | Impact-pass flag and the decisions that raised it; metadata only, cleared after the author reviews (CAN-07) |
| `stat_*` | pattern | Series-declared numeric stats only (D-07) |

## Ordering fields

- `t_sort = t_year * 1000 + t_day`
- `story_sort = book * 1000 + chapter` (chapter 0 = start of book, with `precision: book`)
- `realm_tier`, `realm_stage`, and `revision` within one point.

## Body sections

- `## Stat block`
- `## Techniques / Skills`
- `## Equipment / Treasures`
- `## Relationships`
- `## Condition and goals (as of this point)`
- `## Knows / doesn't know` (optional: secrets and blind spots at this point; when present it overrides inference in /pfs:interview, D-08)
- `## Change notes`

```yaml pfs-schema
type: snapshot
version: 1
required: [type, status, schema_version, series, character, track, t_year, t_day, t_sort, t_label, book, chapter, story_sort, precision, realm, realm_tier]
optional: [display_name, aliases, tags, cssclasses, sources, role, sheet_detail, species, faction, organization, progression_model, realm_stage, realm_stage_label, path, level, physique, bloodline, comprehension, grade, grade_tier, spirit_root, profession_rank, digestion, floor, element, corruption, bond_stage, bond_stage_rank, affiliations, allies, rivals, enemies, mentors, family, bonds, revision, supersedes, realizes, system_version, power_rating, needs_review, review_reason]
patterns: ["stat_[a-z][a-z0-9_]*"]
```

```yaml pfs-example
type: snapshot
status: proposed
schema_version: 1
series: demo
character: "[[Elder Mo]]"
track: planned
t_year: 3
t_day: 120
t_sort: 3120
t_label: "Year 3, Frost Moon 12"
book: 2
chapter: 14
story_sort: 2014
precision: chapter
realm: "Core Formation"
realm_tier: 3
revision: 2
supersedes: "[[elder-mo_y0003d120_b02c014_planned]]"
level: 41
stat_str: 18
```
