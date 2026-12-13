---
type: schema
status: canon
schema_version: 1
schema_for: glossary
---

# Glossary schema

## Purpose

A glossary note defines one in-world term: a piece of system jargon, a culture word, a title or an honorific. It records what the term means, how characters use it, and what it relates to.

## Fields

| Field | Required | Meaning |
|-------|----------|---------|
| `type` | required | Always `glossary` |
| `status` | required | Canon ladder |
| `schema_version` | required | 1 |
| `series` | required | Series slug |
| `display_name`, `native_name`, `aliases` | optional | True names and spellings |
| `tags`, `cssclasses` | optional | Obsidian defaults |
| `sources`, `affects` | optional | Decisions and constrained notes |
| `covers` | optional | Readiness checklist IDs this canon note covers (D-07); written by `/pfs:promote`, counted by `readiness.mjs` only when `status: canon` |
| `area` | optional | Area the term belongs to (system, culture, religion, titles...) |
| `faction` | optional | Faction or culture that uses the term |
| `needs_review`, `review_reason` | optional | Impact-pass flag and the decisions that raised it; metadata only, cleared after the author reviews (CAN-07) |

## Ordering fields

None.

## Body sections

- `## Definition`
- `## Usage`
- `## Related`

```yaml pfs-schema
type: glossary
version: 1
required: [type, status, schema_version, series]
optional: [display_name, native_name, aliases, tags, cssclasses, sources, affects, covers, area, faction, needs_review, review_reason]
```

```yaml pfs-example
type: glossary
status: canon
schema_version: 1
series: demo
display_name: "Dao Heart"
area: system
```
