---
type: schema
status: canon
schema_version: 1
schema_for: parking
---

# Parking schema

## Purpose

A parking note holds one early idea (a plot idea, a heroine concept, or something else) kept out of canon and out of the world-first ordering (CAN-08).

Ideas arrive two ways: captured through the router, or parked in `/pfs:promote`. A parked ruling sets `sources` to the `outcome: parked` decision (D-20).

Parked ideas never count toward readiness gates or planning.

Un-parking goes through `/pfs:promote` (D-28): it creates a new decision whose `sources` links the parked one, and the parking note becomes `superseded` and is kept. A rejected un-park sets the parking note to `rejected`.

For a heroine concept Claude records concept, want, wound, goal and faction tie only when the author offers them, and develops nothing further (D-19; develop her through a `/pfs:interview` audition).

## Status

Allowed: `idea`, `rejected`, `superseded`. A parking note is never canon.

## Fields

| Field | Required | Meaning |
|-------|----------|---------|
| `type` | required | Always `parking` |
| `status` | required | `idea`, `rejected` or `superseded` |
| `schema_version` | required | 1 |
| `series` | required | Series slug |
| `idea_kind` | required | plot, heroine, world, system, character, other |
| `display_name` | optional | Readable idea title |
| `aliases`, `tags`, `cssclasses` | optional | Obsidian defaults |
| `sources` | optional | The parked decision, or the un-park decision |
| `area` | optional | Area of the world or system it concerns |
| `affects` | optional | Notes the idea would change if adopted |
| `faction` | optional | Faction tie (heroine concepts) |
| `characters` | optional | Characters involved |
| `session` | optional | Session where the idea came up |
| `needs_review`, `review_reason` | optional | Impact-pass flag and the decisions that raised it; metadata only, cleared after the author reviews (CAN-07) |

## Filename

`series/<slug>/parking/<idea-slug>.md`, where `<idea-slug>` is 2-5 lowercase ASCII words joined by hyphens (e.g. `tournament-arc.md`). Check uniqueness with `node scripts/canon-query.mjs check-name --name <idea-slug>`.

## Ordering fields

None; parking notes are not ordered.

## Body sections

- `# <Idea title>` (H1)
- `## Idea`
- For heroine concepts: `## Concept`, `## Want, wound and goal`, `## Faction tie`
- `## Open questions`

```yaml pfs-schema
type: parking
version: 1
required: [type, status, schema_version, series, idea_kind]
optional: [display_name, aliases, tags, cssclasses, sources, area, affects, faction, characters, session, needs_review, review_reason]
statuses: [idea, rejected, superseded]
```

```yaml pfs-example
type: parking
status: idea
schema_version: 1
series: demo
idea_kind: heroine
faction: "[[Azure Cloud Sect]]"
sources: ["[[demo-D-0004-tournament-arc]]"]
```
