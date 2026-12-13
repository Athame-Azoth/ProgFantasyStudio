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
| `covers` | optional | Readiness checklist IDs this canon note covers (D-07); written by `/pfs:promote`, counted by `readiness.mjs` only when `status: canon` |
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

## Calendar notes (area: calendar)

Each series has one calendar note: a `world` note with `area: calendar`.

- The filename is the calendar's in-world name, for example `series/demo/world/Reckoning of Tides.md`, never `calendar.md` (basenames are unique vault-wide). Check it first with `node scripts/canon-query.mjs check-name --name <basename>`.
- The body holds exactly one fenced block tagged `pfs-calendar`:

````
```yaml pfs-calendar
epoch_label: "After the Drowning"
year_zero: true
months:
  - { name: "Thaw", days: 30 }
  - { name: "Festival of Lanterns", days: 5, kind: intercalary }
  - { name: "Ember", days: 30 }
label_format: "{day} {month}, Year {year} {epoch}"
```
````

Rules:

- Months are listed in order; `days` is an integer >= 1.
- Total days per year is at most 1000. A longer year uses a coarser unit and adds `day_unit: week`.
- `year_zero: false` means year 0 does not exist (year -1 is followed by year 1).
- Intercalary days (festivals outside any month) are a month with `kind: intercalary`.
- No leap rule in v1.
- `t_day = days of earlier months + (day - 1)`. Never compute it by hand: use `node scripts/canon-query.mjs date`.

Calendar body sections:

- `## Overview`
- `## Months and festivals`
- the `pfs-calendar` block
- `## Conversions`: a pointer to `node scripts/canon-query.mjs date --series <slug> --year <Y> --month <name|n> --day <d>`

## Naming notes (area: naming)

Each culture's naming rules are one `world` note with `area: naming` (D-18).

- Path: `series/<slug>/world/naming-<culture>.md`, with a culture slug distinct to the series (basenames are unique vault-wide; run `node scripts/canon-query.mjs check-name --name naming-<culture>` first).
- Body sections:
  - `## Phonology`
  - `## Name structure`
  - `## Romanization` (pinyin without tone marks by default)
  - `## Example names`
  - `## Avoid`

```yaml pfs-schema
type: world
version: 1
required: [type, status, schema_version, series, area]
optional: [display_name, native_name, aliases, tags, cssclasses, sources, affects, covers, faction, t_year, t_day, t_sort, t_label, needs_review, review_reason]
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
