---
type: schema
status: canon
schema_version: 1
schema_for: premise
---

# Premise schema

## Purpose

A premise note holds the accepted protagonist-level setup of a series: the central conflict, the stakes and the world fault lines they rest on (D-03). Each series has one canon premise note.

It is written only through `/pfs:promote`, after `/pfs:protagonist` has proposed options and the author has ruled on them. Outlining (Phase 7) reads it.

Path: `series/<slug>/story/<slug>-premise.md`. Run `node scripts/canon-query.mjs check-name --name <slug>-premise` before writing it.

## Fields

| Field | Required | Meaning |
|-------|----------|---------|
| `type` | required | Always `premise` |
| `status` | required | Canon ladder |
| `schema_version` | required | 1 |
| `series` | required | Series slug |
| `display_name`, `aliases` | optional | Readable name of the premise |
| `tags`, `cssclasses` | optional | Obsidian defaults |
| `sources` | optional | Decisions this note rests on |
| `covers` | optional | Readiness checklist IDs this note covers; counted only when canon |
| `affects` | optional | Notes this premise constrains |
| `characters` | optional | Characters the premise is about, the protagonist first |
| `needs_review`, `review_reason` | optional | Impact-pass flag and the decisions that raised it; metadata only, cleared after the author reviews (CAN-07) |

## Ordering fields

None; there is one premise note per series.

## Body sections

- `## Premise`
- `## Central conflict`
- `## Stakes`
- `## Fault lines and exploits` (wikilinks to canon notes; each exploit labelled `written` or `inferred`)
- `## Antagonistic force` (with its own goal)
- `## Room to climb`
- `## Bond ladder` (optional; the default five ranks apply when absent)
- `## Group integration` (optional)
- `## Open questions`

```yaml pfs-schema
type: premise
version: 1
required: [type, status, schema_version, series]
optional: [display_name, aliases, tags, cssclasses, sources, covers, affects, characters, needs_review, review_reason]
```

```yaml pfs-example
type: premise
status: canon
schema_version: 1
series: demo
display_name: "The valley war"
characters: ["[[Lin Wei]]"]
covers: [PC-01, PC-04, PC-05, PC-06, PC-07]
sources: ["[[demo-D-0012-premise]]"]
```
