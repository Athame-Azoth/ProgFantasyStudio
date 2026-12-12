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
| `needs_review`, `review_reason` | optional | Impact-pass flag and the decisions that raised it; metadata only, cleared after the author reviews (CAN-07) |

## Ordering fields

- `story_sort = book * 1000 + chapter` (chapter 0 for a book-level outline)
- `t_sort = t_year * 1000 + t_day`

## Body sections

- `## Premise`
- `## Beats`
- `## Progression milestones`
- `## Open questions`

```yaml pfs-schema
type: outline
version: 1
required: [type, status, schema_version, series, outline_level]
optional: [display_name, aliases, tags, cssclasses, sources, affects, book, chapter, story_sort, arc, t_year, t_day, t_sort, t_label, characters, needs_review, review_reason]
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
```
