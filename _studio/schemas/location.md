---
type: schema
status: canon
schema_version: 1
schema_for: location
---

# Location schema

## Purpose

A location note describes one place: a region, city, sect seat, secret realm, dungeon or planet. It records who controls it, what is dangerous or valuable there, and what a reader could do there (principle 6), with integer tier and time fields for ordering.

## Fields

| Field | Required | Meaning |
|-------|----------|---------|
| `type` | required | Always `location` |
| `status` | required | Canon ladder |
| `schema_version` | required | 1 |
| `series` | required | Series slug |
| `location_kind` | required | Region, city, sect seat, secret realm, dungeon, planet... |
| `display_name`, `native_name`, `aliases` | optional | True names |
| `tags`, `cssclasses` | optional | Obsidian defaults |
| `sources`, `affects` | optional | Decisions and constrained notes |
| `covers` | optional | Readiness checklist IDs this canon note covers (D-07); written by `/pfs:promote`, counted by `readiness.mjs` only when `status: canon` |
| `parent_location` | optional | Location this one sits inside |
| `faction` | optional | Faction that controls it |
| `realm_tier` | optional | Danger tier, or the apex tier present there |
| `t_year`, `t_day`, `t_sort`, `t_label` | optional | When it was founded or last changed hands |
| `needs_review`, `review_reason` | optional | Impact-pass flag and the decisions that raised it; metadata only, cleared after the author reviews (CAN-07) |

## Ordering fields

`realm_tier` (danger or apex tier present) and `t_sort`.

## Body sections

- `## Overview`
- `## Who controls it`
- `## Dangers and resources`
- `## Hooks for readers`
- `## Open questions`

```yaml pfs-schema
type: location
version: 1
required: [type, status, schema_version, series, location_kind]
optional: [display_name, native_name, aliases, tags, cssclasses, sources, affects, covers, parent_location, faction, realm_tier, t_year, t_day, t_sort, t_label, needs_review, review_reason]
```

```yaml pfs-example
type: location
status: canon
schema_version: 1
series: demo
location_kind: city
display_name: "Azure Cloud City"
parent_location: "[[Eastern Reaches]]"
faction: "[[Azure Cloud Sect]]"
realm_tier: 2
covers: [CW-05]
sources: ["[[demo-D-0003-azure-cloud-city]]"]
```
