---
type: schema
status: canon
schema_version: 1
schema_for: system
---

# System schema

## Purpose

A system note documents one part of the series progression system to design-doc level: rules, tables, costs and archetypes. It covers things like the realm ladder, the resource economy, class acquisition, or how stats are shown on the page. Systems are documented, not simulated.

## Fields

| Field | Required | Meaning |
|-------|----------|---------|
| `type` | required | Always `system` |
| `status` | required | Canon ladder |
| `schema_version` | required | 1 |
| `series` | required | Series slug |
| `area` | required | Which part of the system (ladder, economy, classes, techniques, stats...) |
| `progression_model` | required | cultivation-realms, levels-classes, custom-cultivation, hybrid... |
| `system_version` | required | Version of the system; bump when the rules change |
| `display_name`, `native_name`, `aliases` | optional | True names |
| `tags`, `cssclasses` | optional | Obsidian defaults |
| `sources`, `affects` | optional | Decisions and constrained notes |
| `covers` | optional | Readiness checklist IDs this canon note covers (D-07); written by `/pfs:promote`, counted by `readiness.mjs` only when `status: canon` |
| `needs_review`, `review_reason` | optional | Impact-pass flag and the decisions that raised it; metadata only, cleared after the author reviews (CAN-07) |

## Ordering fields

`system_version` orders revisions of the system. A system note does not sit on the in-world timeline.

## Body sections

- `## Rules`
- `## Tables`
- `## Costs and limits`
- `## Exploits and edge cases`

```yaml pfs-schema
type: system
version: 1
required: [type, status, schema_version, series, area, progression_model, system_version]
optional: [display_name, native_name, aliases, tags, cssclasses, sources, affects, covers, needs_review, review_reason]
```

```yaml pfs-example
type: system
status: canon
schema_version: 1
series: demo
area: ladder
progression_model: cultivation-realms
system_version: 1
display_name: "The Nine Heavens Ladder"
sources: ["[[demo-D-0001-realm-ladder]]"]
```
