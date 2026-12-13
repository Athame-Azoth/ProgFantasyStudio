---
type: schema
status: canon
schema_version: 1
schema_for: query
---

# Query schema

## Purpose

A query note is a saved query under `series/<slug>/queries/`. Its frontmatter holds the inputs the author edits in the Properties panel, and its body holds one DataviewJS block that reads them (D-22).

The series skeleton creates `queries/as-of.md`. The author may copy it under a new name; run `node scripts/canon-query.mjs check-name --name <basename>` first.

A query note is never canon: `status: draft` only.

## Fields

| Field | Required | Meaning |
|-------|----------|---------|
| `type` | required | Always `query` |
| `status` | required | Always `draft` |
| `schema_version` | required | 1 |
| `series` | required | Series slug |
| `aliases`, `tags`, `cssclasses` | optional | Obsidian defaults |
| `query_year` | optional | In-world year to ask about |
| `query_day` | optional | 0-based day of the year; empty = end of the year |
| `query_realm_tier` | optional | Only characters at this `realm_tier`; empty = all tiers |
| `query_track` | optional | `canon` = baseline + actual snapshots; `planned` = baseline + planned snapshots |

## Ordering fields

None; the `query_*` fields are inputs only.

## Body sections

- `# <Query title>` (H1)
- `## How to use`: which properties to edit and what the block shows
- One ```` ```dataviewjs ```` block that reads the `query_*` inputs
- `## Without Dataview`: points to `node scripts/canon-query.mjs as-of`

```yaml pfs-schema
type: query
version: 1
required: [type, status, schema_version, series]
optional: [aliases, tags, cssclasses, query_year, query_day, query_realm_tier, query_track]
statuses: [draft]
```

```yaml pfs-example
type: query
status: draft
schema_version: 1
series: demo
query_year: 3
query_realm_tier: 2
query_track: canon
```
