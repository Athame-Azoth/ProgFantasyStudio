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

The lint enforces this pairing and allows only `canon`, `rejected`, `superseded` and `idea`.

## Lifecycle

- Every ruling becomes a decision, including rejected and parked ones (D-10). Decisions are never deleted (CAN-05 depends on them).
- `revised` marks an OLD decision that a newer decision replaced. The new decision sets `supersedes: "[[<old>]]"`, and Claude edits only the old decision's frontmatter to `status: superseded`, `outcome: revised` (D-28).
- In-session revisions (`P3a`) create no decision.
- A parked ruling also creates a parking note in `series/<slug>/parking/` whose `sources` links this decision (D-20).
- Un-parking creates a new decision with `sources: ["[[<parked decision>]]"]`; the parking note becomes `superseded` and is kept (D-28).

## Filename

`series/<slug>/decisions/<slug>-D-####-<topic>.md`, e.g. `series/demo/decisions/demo-D-0001-realm-ladder.md` (D-23). `decision_id` stays `D-0001` and is unique within the series; the slug prefix makes the basename unique vault-wide. The next ID comes from `node scripts/canon-query.mjs next-id --series <slug>` (max+1; gaps are never filled). Link decisions as `[[<slug>-D-####-<topic>]]`.

## Shape

One decision per ruled proposal (D-09), about 5-15 lines. The H1 is `# D-0001: <title>`; the H1 title is what re-proposal checks and the SessionStart hook show.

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
