# Phase 2: Dialogue Protocol and Canon Pipeline - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-11
**Phase:** 02-dialogue-protocol-and-canon-pipeline
**Areas discussed:** Session logging, Promote flow, Active series & startup, Parking lot & memory

---

## Session logging

| Question | Options | Selected |
|----------|---------|----------|
| When to open a session note | Auto on first proposal / Auto on every routed dialogue / Only on request | Auto on first proposal |
| Granularity | One per topic / One per conversation / You decide | One per topic |
| Log depth | Summary + author verbatim / Proposals only / Near-transcript | Summary + author verbatim |
| Write timing | Live each turn / At checkpoints | Live each turn |

**Notes:** All recommended options taken.

---

## Promote flow

| Question | Options | Selected |
|----------|---------|----------|
| Walk style | Batch first then walk leftovers / Strictly one by one / Batch only | Batch first, then walk leftovers |
| Canon edits | Show planned edits, one confirm / Confirm each edit / Apply automatically | Show planned edits, one confirm |
| Revise | Revise in place then rule / Revise = accepted with edits | Revise in place, then rule |
| Direct edits | `/pfs:promote --direct` / Router silently / No decision for trivial edits | `/pfs:promote --direct` |
| Decision granularity | One per proposal / Group related | One per proposal |
| Reject/park as decisions | Yes, all rulings / Accepted only | Yes, all rulings |
| Git | Suggest, never auto-commit / Auto-commit / Never mention | Suggest, never auto-commit |

---

## Active series & startup

| Question | Options | Selected |
|----------|---------|----------|
| Active flag location | series/ACTIVE.md / SERIES-INDEX.md frontmatter / Per-series STATE flag | series/ACTIVE.md |
| Loading | SessionStart hook + router fallback / Router read only / Hook only | Hook + router fallback |
| First reply | Answer + 1-line context / Short briefing / Silent | Answer + 1-line context |
| new-series inputs | Minimal (name/slug/logline) / Name + genre/tone free text | Minimal |
| Switching | Plain language via router / Hand edit only | Plain language via router |
| No active series | Suggest new-series, allow unlogged / Studio scratch log | Suggest new-series, allow unlogged |

---

## Parking lot & memory

| Question | Options | Selected |
|----------|---------|----------|
| Storage | One note per idea + index / Single PARKING.md / STATE.md section | One note per idea + index |
| Re-proposal check | Search decisions + parking / STATE.md index / Both | Search decisions + parking |
| Impact pass output | Chat + needs_review flag / Chat + STATE review queue / Chat only | Chat + needs_review flag |
| Lot scope | Plot ideas + heroine concepts / Any out-of-order idea | Plot ideas + heroine concepts |
| needs_review vs "without editing them" | Metadata flag is fine / Never touch them | Metadata flag is fine (requirement wording to be clarified) |
| Park output in promote | D-#### parked + parking note / D-#### only / Parking note only | D-#### parked + parking note |

---

## Claude's Discretion

- D-#### numbering and filename mechanics
- STATE.md layout and whether it gets a schema
- Parking note schema/type, new fields in registry
- Skeleton folder set and series CLAUDE.md content
- Session topic slugs and revision numbering
- Status-ladder enforcement mechanism
- pfs-core.md router wording

## Deferred Ideas

None.
