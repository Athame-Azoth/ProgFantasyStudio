---
type: schema
status: canon
schema_version: 1
schema_for: world
---

# World schema

## Purpose

A world note records one area of the setting: geography, history, economy, cosmology, culture, daily life. World notes are built before characters, so the setting stands on its own as a place a reader would want to live in or play, not a backdrop built only around the protagonist.

## Fields

| Field | Required | Meaning |
|-------|----------|---------|
| `type` | required | Always `world` |
| `status` | required | Canon ladder |
| `schema_version` | required | 1 |
| `series` | required | Series slug |
| `area` | required | Which part of the world (geography, history, economy, cosmology, culture...) |
| `display_name`, `native_name`, `aliases` | optional | True names of the place or topic |
| `tags`, `cssclasses` | optional | Obsidian defaults |
| `sources` | optional | Decisions this note rests on |
| `affects` | optional | Notes this one constrains |
| `faction` | optional | Faction that controls or owns this place or topic |
| `t_year`, `t_day`, `t_sort`, `t_label` | optional | When this holds, for historical or time-bound entries |
| `needs_review`, `review_reason` | optional | Impact-pass flag and the decisions that raised it; metadata only, cleared after the author reviews (CAN-07) |

## Ordering fields

`t_sort` (= `t_year * 1000 + t_day`) when the entry is tied to an in-world time, such as a historical event. Otherwise none.

## Body sections

- `## Summary`
- `## Details`
- `## Hooks for readers`
- `## Open questions`

```yaml pfs-schema
type: world
version: 1
required: [type, status, schema_version, series, area]
optional: [display_name, native_name, aliases, tags, cssclasses, sources, affects, faction, t_year, t_day, t_sort, t_label, needs_review, review_reason]
```

```yaml pfs-example
type: world
status: canon
schema_version: 1
series: demo
area: geography
display_name: "The Sunken Reaches"
faction: "[[Azure Cloud Sect]]"
t_year: -200
t_day: 0
t_sort: -200000
t_label: "Year of the Drowning"
```
