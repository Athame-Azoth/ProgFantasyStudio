---
type: schema
status: canon
schema_version: 1
schema_for: realm
---

# Realm schema

## Purpose

A realm note describes one rung of the series power ladder: a cultivation realm, a level band, a tier or a sequence. It fixes the integer `realm_tier` that every character and snapshot at that rung carries, so "everyone at tier 3" is a one-line query.

## Fields

| Field | Required | Meaning |
|-------|----------|---------|
| `type` | required | Always `realm` |
| `status` | required | Canon ladder |
| `schema_version` | required | 1 |
| `series` | required | Series slug |
| `progression_model` | required | The model this ladder belongs to |
| `realm` | required | Display name of the realm or level band |
| `realm_tier` | required | Integer position on the ladder (0 = mortal/unawakened) |
| `display_name`, `native_name`, `aliases` | optional | True names |
| `tags`, `cssclasses` | optional | Obsidian defaults |
| `sources`, `affects` | optional | Decisions and constrained notes |
| `covers` | optional | Readiness checklist IDs this canon note covers (D-07); written by `/pfs:promote`, counted by `readiness.mjs` only when `status: canon` |
| `system_version` | optional | System version this realm was defined under |
| `realm_stage_count` | optional | Number of sub-stages |
| `path` | optional | Pathway or class line, when the ladder differs per path |
| `needs_review`, `review_reason` | optional | Impact-pass flag and the decisions that raised it; metadata only, cleared after the author reviews (CAN-07) |

## Ordering fields

`realm_tier` is the ordering key. Sub-stages inside the realm are ordered by `realm_stage` on character and snapshot notes, from 1 to `realm_stage_count`.

## Body sections

- `## What changes qualitatively at this tier`
- `## Sub-stages`
- `## Bottleneck`
- `## Breakthrough cost`
- `## Cross-tier fight rules`

```yaml pfs-schema
type: realm
version: 1
required: [type, status, schema_version, series, progression_model, realm, realm_tier]
optional: [display_name, native_name, aliases, tags, cssclasses, sources, affects, covers, system_version, realm_stage_count, path, needs_review, review_reason]
```

```yaml pfs-example
type: realm
status: canon
schema_version: 1
series: demo
progression_model: cultivation-realms
realm: "Foundation Establishment"
realm_tier: 2
system_version: 1
realm_stage_count: 4
aliases: ["Foundation"]
```
