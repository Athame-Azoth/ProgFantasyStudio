---
type: schema
status: canon
schema_version: 1
schema_for: technique
---

# Technique schema

## Purpose

A technique note describes one technique, skill, spell, art or manual. It records what it does, what it costs, who can learn it and how it is countered, with integer grade and tier fields for ordering.

## Fields

| Field | Required | Meaning |
|-------|----------|---------|
| `type` | required | Always `technique` |
| `status` | required | Canon ladder |
| `schema_version` | required | 1 |
| `series` | required | Series slug |
| `technique_kind` | required | Movement, attack, defense, refinement, cultivation method... |
| `display_name`, `native_name`, `aliases` | optional | True names |
| `tags`, `cssclasses` | optional | Obsidian defaults |
| `sources`, `affects` | optional | Decisions and constrained notes |
| `covers` | optional | Readiness checklist IDs this canon note covers (D-07); written by `/pfs:promote`, counted by `readiness.mjs` only when `status: canon` |
| `grade` | optional | Grade label (Earth grade, Rare, Tier IV...) |
| `grade_tier` | optional | Integer ordering of the grade |
| `realm_tier` | optional | Minimum realm tier to learn or use it |
| `path` | optional | Class or pathway it belongs to |
| `faction` | optional | Faction that owns or teaches it |
| `system_version` | optional | System version it was defined under |
| `needs_review`, `review_reason` | optional | Impact-pass flag and the decisions that raised it; metadata only, cleared after the author reviews (CAN-07) |

## Ordering fields

`grade_tier` (grade ladder) and `realm_tier` (minimum tier).

## Body sections

- `## Effect`
- `## Cost`
- `## Requirements`
- `## Counters`

```yaml pfs-schema
type: technique
version: 1
required: [type, status, schema_version, series, technique_kind]
optional: [display_name, native_name, aliases, tags, cssclasses, sources, affects, covers, grade, grade_tier, realm_tier, path, faction, system_version, needs_review, review_reason]
```

```yaml pfs-example
type: technique
status: canon
schema_version: 1
series: demo
technique_kind: movement
display_name: "Drifting Cloud Steps"
grade: "Earth"
grade_tier: 2
realm_tier: 1
faction: "[[Azure Cloud Sect]]"
```
