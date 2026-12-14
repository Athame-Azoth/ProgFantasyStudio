# ProgFantasyStudio Hermes Canon and Publication Policy

Status: baseline for implementation. This document is the source of truth for the Hermes `pfs` skill and plugin. If implementation and policy differ, stop and update this document.

## 1. Purpose

This is a discovery-led, hybrid writing environment for progression fantasy. The author explores by drafting and brainstorming; the system holds a small set of load-bearing world and system facts, a canon ledger, and advisory craft checks. It protects live commitments with hard stops, treats unpublished material as revisable, and keeps drafts separate from canon so discovery is never blocked by planning.

The runtime is not a phase-gated production pipeline. The build may use phases; the author's loop should not.

## 2. Canon and liveness

- Live canon is the stamped version of a work.
- An edit can create a new snapshot, but an unstamped snapshot is not live canon.
- A stamp creates a new live snapshot. The new live version supersedes the old. Old versions are history.
- The stamp is metadata, defined by a per-project publication profile. A folder move is optional and must not be the authority.
- Publication profiles define cadence and required fields. For a serial, chapter by chapter; for a book release, book by book; whatever else the project uses.
- The agent must ask for URLs and identifiers. It must not invent them. Missing fields block the stamp rather than triggering a guess.
- Re-stamping a revised work creates a new live snapshot and keeps the old one. Pulling or unpublishing is a separate event with its own record.

## 3. Checks at stamp time

The hard stop fires when a new version tries to become live and conflicts with current live canon elsewhere. Before stamping, the agent can warn; drafting is exploratory.

- Correction: allowed with a note. It resolves an inconsistency rather than creating one.
- Retcon: an explicit override. It is recorded, and the new live version wins.
- Hard stop: a new live version conflicts with current live canon elsewhere and is neither a correction nor an accepted retcon.
- Superseded conflict: a contradiction with an old version is a warning. Foreground it if old readers might remember it; otherwise keep it a lower-visibility note. The author decides whether to favor the retcon. The system cannot model reader memory, so it flags central facts and asks.

A correction is not a new contradiction. Most published edits are number fixes; those should be able to proceed with a note and an impact check.

## 4. Hitlists

When a fact or canon state changes, provide a hitlist at chapter and line level: chapter, line, short quote, why the hit might matter, and whether the version is live or superseded. Line numbers drift, so the quote is the anchor. Keep the list short. Say when the system cannot establish a dependency rather than pretending the impact analysis is complete.

## 5. Canon-debt count

One number: the count of standing issues the author explicitly dismissed without an explanation. The ledger is the source; the count is derived.

- An explicit dismiss is required. Silence is pending, not a write-off.
- Explaining or resolving an issue decrements the count. Dismissing it leaves it standing.
- Dismissal is idempotent. Explaining or resolving an issue that is not in a dismissable state does not invent debt.
- When the ledger changes materially, the agent gives a compact note. The author can ignore, revise, or explain.
- At a checkpoint, show the counted issues in a short list with one-line context, not the whole ledger.
- The count is an attention metric, not a quality score, and not a publication gate.

Power creep is not automatically debt. Small, earned increases, especially on the secondary axis, are normal. Power creep enters the ledger when it is unexplained or unearned; a dismissed power-creep concern counts like any other unexplained write-off.

Do not use weighted categories or floating variables for power creep, pacing, roster overlap, or other issues. They create context rot. One count, with ledger detail for search and triage.

## 6. Genre, tone, and relationship

Tonal whiplash and relationship tension out of genre are strong warnings. The agent states the genre or tone contract, the specific moment, the expected norm, the departure, the intended effect, and options. The author may override without a reason. Record it as an unexplained override, give one light nudge, and flag patterns later. No mandatory rationale.

Roster overlap is a warning. Pacing is a strong warning with options. Neither gets a separate score.

## 7. Foundation and protagonist

The foundation is per-series, seeded from genre and premise, and approved by the author. If it changes, record why.

Mandatory:

- Load-bearing constraints needed to generate plausible story.
- Protagonist trajectory: starting abilities and blind spots, the classes of problems the protagonist cannot currently solve, what each book or arc gains and costs, and how the protagonist is different at the next start.
- A reader-parseable sense of relative power and constraint.
- A genre, tone, and relationship contract.

Optional:

- A specific power system such as xianxia realms or LitRPG stats.
- An early ceiling demonstration.
- Other worldbuilding detail that the project chooses to make load-bearing.

Discovery-first by default, plan on demand. The protagonist must face what he cannot currently beat and be changed by the gains. A static-drift warning applies if the arc is solvable by the protagonist's starting abilities or ends with the protagonist essentially unchanged. The specific power system is a tool, not a requirement; only a reader-parseable sense of power is mandatory.

## 8. Build note

Use one policy module and a small set of deterministic tools. The hard stop should be mechanical at stamp time, not a habit in a prompt. The build can use phases; the runtime should not. Keep installed skill and plugin copies separate from source. Reproduce the system and its checks, not identical LLM prose.