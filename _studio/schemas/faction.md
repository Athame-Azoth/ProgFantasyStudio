---
type: schema
status: canon
schema_version: 1
schema_for: faction
---

# Faction schema

## Purpose

A faction note describes one organized power: a sect, clan, guild, empire, academy, church or corporation. Factions exist for their own reasons and offer paths a reader could imagine joining, so the world is playable beyond the protagonist's route.

## Fields

| Field | Required | Meaning |
|-------|----------|---------|
| `type` | required | Always `faction` |
| `status` | required | Canon ladder |
| `schema_version` | required | 1 |
| `series` | required | Series slug |
| `faction_kind` | required | Sect, clan, guild, empire, academy... |
| `display_name`, `native_name`, `aliases` | optional | True names |
| `tags`, `cssclasses` | optional | Obsidian defaults |
| `sources`, `affects` | optional | Decisions and constrained notes |
| `covers` | optional | Readiness checklist IDs this canon note covers (D-07); written by `/pfs:promote`, counted by `readiness.mjs` only when `status: canon` |
| `parent_faction` | optional | Faction this one belongs to |
| `allies`, `rivals`, `enemies` | optional | Quoted wikilinks to other factions |
| `realm_tier` | optional | Apex tier the faction fields (its strongest members) |
| `power_rating` | optional | AUTHOR-ONLY meta planning number; never in-world |
| `t_year`, `t_day`, `t_sort`, `t_label` | optional | When this description holds |
| `needs_review`, `review_reason` | optional | Impact-pass flag and the decisions that raised it; metadata only, cleared after the author reviews (CAN-07) |

## Ordering fields

`realm_tier` (apex tier the faction fields) and `t_sort` (= `t_year * 1000 + t_day`) when the description is tied to a point in time.

## Body sections

- `## Overview`
- `## Power and resources`
- `## Paths a reader could join`
- `## Relations`
- `## Open questions`

```yaml pfs-schema
type: faction
version: 1
required: [type, status, schema_version, series, faction_kind]
optional: [display_name, native_name, aliases, tags, cssclasses, sources, affects, covers, parent_faction, allies, rivals, enemies, realm_tier, power_rating, t_year, t_day, t_sort, t_label, needs_review, review_reason]
```

```yaml pfs-example
type: faction
status: canon
schema_version: 1
series: demo
faction_kind: sect
display_name: "Azure Cloud Sect"
allies: ["[[Iron Peak Clan]]"]
rivals: ["[[Crimson Lotus Valley]]"]
realm_tier: 5
t_year: 3
t_day: 0
t_sort: 3000
t_label: "Year 3"
```
