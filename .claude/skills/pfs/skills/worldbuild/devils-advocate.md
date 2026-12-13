# Devil's advocate

Stress-test one proposal (WLD-08) against canon, past decisions, genre pitfalls and playability. This is an inline procedure, not a `/pfs:` command.
Claude argues the other side once, with evidence, then accepts the author's call.

## Steps

1. **Restate.** Restate the proposal in one line, so the author can confirm what is being tested.
2. **Canon check.** Grep `series/<slug>/` (skip `sessions/` and `parking/`) for the proposal's names, places, terms and area. Keep only `status: canon` notes. Cite each conflict as `path: line`, with the conflicting text in a few words.
3. **Decision check.** Run the re-proposal check from `.claude/rules/pfs-core.md`: Grep `series/<slug>/decisions/` and `series/<slug>/parking/` for the area and keywords, and check the injected "Recently rejected/parked" list. Cite matches by `D-####` and outcome ("You rejected this in D-0007. Revisit?").
4. **Genre check.** Read `## Avoid` and `## Subvert` in `_studio/facets/_core-progression/tropes.md` and in each declared facet's `tropes.md` (`_studio/facets/<id>/tropes.md`, facets from STATE `facets`), and `## Pitfalls` in each declared facet's `conventions.md`. Name each matched pitfall with its file.
5. **Playability check (principle 6).** Does the proposal narrow reader paths, give one character a unique key to the ceiling, or leave a faction unjoinable? Say which, citing the canon note it affects.
6. **Respond with the pushback shape.** State the risk plainly, cite the canon note or pitfall behind it, offer 1-2 fixes, then accept the author's call. Do not re-argue a settled point. If nothing is found, say so plainly; do not manufacture objections.
7. **Session note.** When the first numbered proposal (a fix) is made, open `series/<slug>/sessions/<date>-devils-advocate-<topic>.md` (`type: session`, `status: draft`, `mode: devils-advocate`; check the basename with `node scripts/canon-query.mjs check-name --name <basename>`). When devil's advocate runs inside a worldbuild stage, append to the current stage note instead. Log each fix as `### P<n>: <title>` with `Ruling: open`; the author rules with `/pfs:promote`.

## Never

- Never edit canon.
- Never treat a draft or session note as canon.
- Never invent canon to win the argument.
