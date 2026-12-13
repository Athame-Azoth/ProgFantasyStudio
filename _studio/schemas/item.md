---
type: schema
status: canon
schema_version: 1
schema_for: item
---

# Item schema

## Purpose

An item note describes one currency, consumable, treasure, piece of equipment, material or artifact. It records what it does, what it costs, how rare it is and who holds it, with integer grade and tier fields for ordering. Never invent numbers the fiction does not show (Phase 1 D-07): describe cost and rarity the way the series presents them.

## Fields

| Field | Required | Meaning |
|-------|----------|---------|
| `type` | required | Always `item` |
| `status` | required | Canon ladder |
| `schema_version` | required | 1 |
| `series` | required | Series slug |
| `item_kind` | required | Currency, consumable, treasure, equipment, material, artifact... |
| `display_name`, `native_name`, `aliases` | optional | True names |
| `tags`, `cssclasses` | optional | Obsidian defaults |
| `sources`, `affects` | optional | Decisions and constrained notes |
| `covers` | optional | Readiness checklist IDs this canon note covers (D-07); written by `/pfs:promote`, counted by `readiness.mjs` only when `status: canon` |
| `grade` | optional | Grade label (Low, Earth grade, Rare, Tier IV...) |
| `grade_tier` | optional | Integer ordering of the grade |
| `realm_tier` | optional | Realm tier it is meant for or needed to use it |
| `faction` | optional | Faction that makes, issues or controls it |
| `path` | optional | Class or pathway it belongs to |
| `system_version` | optional | System version it was defined under |
| `needs_review`, `review_reason` | optional | Impact-pass flag and the decisions that raised it; metadata only, cleared after the author reviews (CAN-07) |

## Ordering fields

`grade_tier` (grade ladder) and `realm_tier`.

## Body sections

- `## Effect`
- `## Cost and rarity`
- `## Requirements`
- `## Who holds it`

```yaml pfs-schema
type: item
version: 1
required: [type, status, schema_version, series, item_kind]
optional: [display_name, native_name, aliases, tags, cssclasses, sources, affects, covers, grade, grade_tier, realm_tier, faction, path, system_version, needs_review, review_reason]
```

```yaml pfs-example
type: item
status: canon
schema_version: 1
series: demo
item_kind: currency
display_name: "Spirit Stone"
grade: "Low"
grade_tier: 1
realm_tier: 1
covers: [CP-06]
```
