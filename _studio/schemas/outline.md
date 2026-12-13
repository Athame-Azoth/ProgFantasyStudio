---
type: schema
status: canon
schema_version: 1
schema_for: outline
---

# Outline schema

## Purpose

An outline note plans the story at one level: the whole series, one book, one arc or one chapter. Outlines come after the world, system and cast foundation is complete, and they point at the characters and snapshots they move.

## Fields

| Field | Required | Meaning |
|-------|----------|---------|
| `type` | required | Always `outline` |
| `status` | required | Canon ladder |
| `schema_version` | required | 1 |
| `series` | required | Series slug |
| `outline_level` | required | series, book, arc or chapter |
| `display_name`, `aliases` | optional | Names |
| `tags`, `cssclasses` | optional | Obsidian defaults |
| `sources`, `affects` | optional | Decisions and constrained notes |
| `book`, `chapter`, `story_sort` | optional | Story position (for book, arc and chapter outlines) |
| `arc` | optional | Arc name |
| `t_year`, `t_day`, `t_sort`, `t_label` | optional | In-world time the outline starts at |
| `characters` | optional | Characters involved |
| `covers` | optional | Readiness checklist IDs this note covers; counted only when canon |
| `needs_review`, `review_reason` | optional | Impact-pass flag and the decisions that raised it; metadata only, cleared after the author reviews (CAN-07) |

## Ordering fields

- `story_sort = book * 1000 + chapter` (chapter 0 for a book-level outline)
- `t_sort = t_year * 1000 + t_day`

## Levels and filenames

Outline notes live in `series/<slug>/plans/`.

| Level | Filename | Frontmatter |
|-------|----------|-------------|
| series | `<slug>-series-outline.md` | `outline_level: series` |
| book | `<slug>-b<BB>-outline.md` | `outline_level: book`, `book`, `chapter: 0`, `story_sort: book * 1000` |
| arc | `<slug>-b<BB>-a<AA>-<arc-words>.md` | `outline_level: arc`, `book`, `chapter`, `story_sort`, `arc` |

- An arc belongs to the book note with the same `series` and `book`. There is no parent field; the book note's `## Arcs` section links its arcs in order.
- Chapter-level notes are valid but have no workflow in v1 (D-01).
- Only the book about to be written gets arcs and beats. Other books live in the series note's `## Books` section (D-02).
- Outline notes become canon only through `/pfs:promote`, with one confirmation per outline (D-04).

## Body sections

Series notes:

- `## Premise`
- `## Series arc`
- `## Power curve`
- `## Books`
- `## Progression milestones`
- `## Open questions`

Book notes:

- `## Premise`
- `## Arcs`
- `## Beats`
- `## Progression milestones`
- `## Conflicts`
- `## Continuity`
- `## Open questions`

Arc notes:

- `## Premise`
- `## Beats`
- `## Progression milestones`
- `## Open questions`

Chapter notes keep Premise, Beats, Progression milestones and Open questions.

## Power curve block

The tier-by-book grid, threat ladder and reset points (D-05, D-06, D-08).

```yaml pfs-power-curve
ceiling_tier: 9
books:
  - book: 1
    entry_tier: 1
    exit_tier: 3
    sideways: ["alchemy", "allies"]
    threat: "Elder of the rival hall"
    threat_tier: 4
resets:
  - book: 4
    loses: "standing: outer disciple again in the upper realm"
    keeps: "techniques and the alchemy rank"
    new_top_tier: 9
```

- The block lives in the series note's `## Power curve` and is written once; there is no duplicate table.
- Tiers are integers matching `realm_tier` on canon realm notes.
- The grid tracks the MC. Heroines and rivals are noted in prose only where they matter.
- Every reset has `book`, `loses`, `keeps` and `new_top_tier`. A plan with no resets writes `resets: []`.
- Wikilinks inside a code block are not Obsidian links, so link threats and heroines in the prose around it.

## Conflicts block

What decides each conflict in a book (D-13).

```yaml pfs-conflicts
book: 1
conflicts:
  - name: "The entry trial"
    resolved_by: power
  - name: "Whose side the mentor is on"
    resolved_by: knowledge
```

- The block lives in the book note's `## Conflicts`.
- `resolved_by` is exactly one of `power`, `social`, `moral`, `knowledge`, `relationship`, `cost`. It names the deciding factor; a fight won by paying a price is `cost`.
- The author may overrule any tag.
- An outline where every conflict is `power`, or with no conflicts listed, is flagged, never blocked.

## Milestones block

The progression points an outline moves (D-09).

```yaml pfs-milestones
book: 1
milestones:
  - character: "Lin Wei"
    kind: breakthrough
    t_year: 1
    t_day: 40
    chapter: 12
    precision: arc
    realm: "Foundation"
    realm_tier: 2
    change: "breaks through during the siege"
    mark: new
```

- The block lives in the book note's `## Progression milestones` and is written once; there is no duplicate table.
- `character` is the head sheet basename.
- `kind` is one of `breakthrough`, `path`, `bond`, `loss`, `reset`, `exit`. An `exit` uses `chapter: 999`, `precision: book`.
- `mark` is one of `new`, `moved`, `dropped`, `unchanged`.
- `moved` (replaces an existing planned snapshot, at a new point or with new state) and `dropped` also carry `replaces: "<old snapshot basename>"`.
- `pacing.mjs --draft` reads this block. A run on canon notes ignores it and reads the planned snapshots on disk.

## Continuity section

The book note's `## Continuity` section records the audit: `Audit <YYYY-MM-DD>:` followed by one line per finding (`C1: fixed` or `C2: accepted by author: <reason>`), or `No findings`.

```yaml pfs-schema
type: outline
version: 1
required: [type, status, schema_version, series, outline_level]
optional: [display_name, aliases, tags, cssclasses, sources, affects, book, chapter, story_sort, arc, t_year, t_day, t_sort, t_label, characters, needs_review, review_reason, covers]
```

```yaml pfs-example
type: outline
status: proposed
schema_version: 1
series: demo
outline_level: book
display_name: "Book 2: The Frost Trial"
book: 2
chapter: 0
story_sort: 2000
t_year: 3
t_day: 0
t_sort: 3000
t_label: "Year 3"
characters: ["[[Mo Chen]]", "[[Elder Mo]]"]
covers: [OL-04]
```
