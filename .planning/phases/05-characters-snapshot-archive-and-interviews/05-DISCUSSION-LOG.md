# Phase 5: Characters, Snapshot Archive, and Interviews - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md. This log preserves the alternatives considered.

**Date:** 2026-12-12
**Phase:** 05-characters-snapshot-archive-and-interviews
**Areas discussed:** Character creation & canon, Interview grounding, G4 Cast checklist, Dashboard/query/templates

---

## Character creation & canon

| Question | Options | Selected |
|---|---|---|
| How is a character made? | Dialogue then promote / /pfs:snapshot creates it / Both entry points | Dialogue then promote |
| Head sheet on new snapshot | Follows latest actual/baseline / Author chooses each time / Static | Follows latest actual/baseline |
| Snapshot status ladder | Baseline/actual canon, planned proposed / All canon once promoted / Skip the ladder | Baseline/actual canon, planned proposed |
| Baseline in-world time | Story start, per series / Any point the author names / You decide | Story start |
| What /pfs:snapshot does | Diff dialogue then write / Freeze head sheet as-is / Both modes | Diff dialogue then write |
| Actual track in v1 | Allowed, author-declared / Blocked until drafting | Allowed, author-declared |
| Minor cast snapshots | Optional / Always a baseline | Optional |

## Interview grounding

| Question | Options | Selected |
|---|---|---|
| Knowledge source | Snapshot + time-filtered canon / Explicit knowledge list only / Snapshot only, Claude infers | Snapshot + time-filtered canon |
| Stepping out of character | Bracket/prefix + plain phrases / Any meta question breaks | Bracket/prefix + plain phrases |
| Output | Session note + proposals / Full transcript / Unlogged unless asked | Session note + proposals |
| No snapshot yet | Head sheet yes, concept no / Snapshot required / Anything goes | Head sheet yes, concept no |
| Interview vs roleplay | Two modes, one command / One mode | Two modes, one command |
| Multi-character | Yes, each at own snapshot / One per session | Yes, each at own snapshot |
| Voice | Tone interview-voice + sheet / Voice section required | Tone interview-voice + sheet |

## G4 Cast checklist

| Question | Options | Selected |
|---|---|---|
| Where core items live | Studio core-cast.md / Add to _core-progression | Studio core-cast.md |
| Independence items (multi) | Non-MC full sheets with own goals / Non-MC apex / Faction-anchored cast / Cast-to-cast relationships | All four |
| Counts | Judgement, no numbers / Hard minimums | Judgement |
| MC in G4 | No, G4 is the world's cast / Yes, MC sheet required | No |
| Snapshots in G4 | Full sheets need a baseline / Head sheets enough | Full sheets need a baseline |

## Dashboard, query, templates

| Question | Options | Selected |
|---|---|---|
| Dashboard home | series/<slug>/dashboard.base / Studio base + filter | series/<slug>/dashboard.base |
| Gates/open questions | STATE view in Bases / readiness.mjs report note | STATE view in Bases |
| As-of inputs | Query note frontmatter / Constants in code / Also CLI helper | Query note frontmatter |
| As-of track | Actual > baseline, planned separate / Any track newest wins | Actual > baseline, planned separate |
| Templates (multi) | Character / Snapshot / World-system / Session+parking | Character only |
| Snapshot template confirm | Snapshots via command only / Add snapshot template | Via command only |
| Relationship symmetry | Mirror on promote, asymmetric allowed / One-sided / Always mirrored | Mirror on promote, asymmetric allowed |
| Relationship detail | Body only / Relationship notes | Body only |

## Claude's Discretion

G4 prefix and wording, Bases view syntax and the open-questions count approach, the DataviewJS implementation on 0.5.68, the optional `canon-query as-of`, how promote is extended for cast and mirrors, how head-sheet sync is enforced, the wording of "plausibly knows", router updates, and lint registry updates.

## Deferred Ideas

Snapshot template, other templates, a relationship note type, verifying actuals against prose (v2), interviews of parked concepts (Phase 6), outline-generated planned snapshots (Phase 7).
