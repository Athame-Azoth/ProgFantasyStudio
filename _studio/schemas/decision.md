---
type: schema
status: canon
schema_version: 1
schema_for: decision
---

# Decision schema

## Purpose

A decision note records one choice the author made: what was proposed, what was decided, and why. Claude proposes and the author decides; decisions are how a proposal becomes canon. Other notes cite them in `sources`.

## Status and outcome

`status` keeps the canon ladder, and `outcome` records the promote verb:

| `outcome` | `status` |
|-----------|----------|
| accepted | canon |
| rejected | rejected |
| revised (replaced by a later decision) | superseded |
| parked | idea |

## Fields

| Field | Required | Meaning |
|-------|----------|---------|
| `type` | required | Always `decision` |
| `status` | required | Canon ladder, per the table above |
| `schema_version` | required | 1 |
| `series` | required | Series slug |
| `decision_id` | required | `D-####`, unique within the series |
| `outcome` | required | accepted, rejected, parked or revised |
| `session_date` | required | Real-world date the decision was made |
| `aliases`, `tags`, `cssclasses` | optional | Obsidian defaults |
| `sources` | optional | Earlier decisions this one builds on |
| `area` | optional | Area of the world or system it concerns |
| `affects` | optional | Notes this decision changes |
| `supersedes` | optional | Decision this one replaces |
| `session` | optional | Session that produced it |

## Ordering fields

None; ordered by `decision_id` / `session_date`.

## Body sections

- `## Proposal`
- `## Decision`
- `## Rationale`
- `## Consequences`

```yaml pfs-schema
type: decision
version: 1
required: [type, status, schema_version, series, decision_id, outcome, session_date]
optional: [aliases, tags, cssclasses, sources, area, affects, supersedes, session]
statuses: [canon, rejected, superseded, idea]
```

```yaml pfs-example
type: decision
status: canon
schema_version: 1
series: demo
decision_id: D-0001
outcome: accepted
session_date: 2026-01-15
area: ladder
affects: ["[[Foundation Establishment]]"]
session: "[[2026-01-15-worldbuild-realm-ladder]]"
```
