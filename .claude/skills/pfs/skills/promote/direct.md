# /pfs:promote --direct

Use this for a small canon edit outside any session, for example `/pfs:promote --direct add Lin Wei to Elder Mo's allies` (D-08).
No session note is needed, and the decision trail is never skipped.

## Steps

1. Read `series/ACTIVE.md` and `series/<slug>/STATE.md`. If no series is active, tell the author to run `/pfs:new-series` and stop.
2. Identify the target canon note(s) with Glob/Grep. If the target is ambiguous, ask.
3. Run the re-proposal check: Grep `series/<slug>/decisions/` and `series/<slug>/parking/` for the topic. Cite any rejected or parked match before continuing, for example "You rejected this in D-0007. Revisit?"
4. Show the planned decision (title, outcome accepted) and the exact canon change in one message, and get ONE confirmation.
5. Run `node scripts/canon-query.mjs next-id --series <slug>`, then Write `series/<slug>/decisions/<slug>-D-####-<topic>.md`:
   - frontmatter: `type: decision`, `status: canon`, `schema_version: 1`, `series`, `decision_id`, `outcome: accepted`, `session_date` (today), `affects` listing the target as a quoted link; no `session` field;
   - body: H1 `# D-####: <title>`, `## Proposal` (the author's request, quoted), `## Decision`, `## Rationale`, `## Consequences`.
6. Edit the canon note and append `"[[<decision basename>]]"` to its `sources:` list (create the list if absent).
7. Run the impact pass in [impact.md](impact.md).
8. Update STATE (`last_decision`, the `## Established` line, and `phase` per `_studio/schemas/state.md` § Phase, shown in the step-4 confirmation) and offer the commit as in SKILL.md step 9.

## Composition changes

`/pfs:promote --direct set composition <facets, tone, primary axis, heat, heroine pacing>`, for example `set composition facets=progression.levels-classes,interface.system-ui,relationship.none,skin.sci-fi tone=cinematic` or `set composition heat=steamy heroine_pacing=steady`:

- Allowed `heat` and `heroine_pacing` values are in [composition.md](composition.md) § Heat and heroine pacing.

- Run [composition.md](composition.md) on the resulting values at step 4 and show its findings with the planned decision.
- The decision topic is `set-composition` (`<slug>-D-####-set-composition.md`), with `area: composition` and `affects: ["[[series/<slug>/STATE|STATE]]"]`.
- There is no separate canon note, so step 6 is the STATE edit described in composition.md.

## Cast

- `make <Name> canon`: promote a draft sheet in `series/<slug>/cast/<Name>/` (template-made) following [cast.md](cast.md), which writes the baseline snapshot too.
- A direct change to a snapshot-owned key (realm, realm_tier, stats, facet power fields) of a character that has snapshots is redirected: "That changes <Name>'s power state; use `/pfs:snapshot <Name>` so the snapshot archive stays the source (D-02)."
- A direct relationship change follows the mirror rule in [cast.md](cast.md): the mirror is offered in the step-4 confirmation and can be declined on its own.

## Heroines

- `make <Name> canon` on a heroine or love-interest sheet also follows [heroine.md](heroine.md).
- Placement changes ("move her introduction to book 2") edit the heroine note per [heroine.md](heroine.md) § Changing placement later.

## Roster waivers (D-17)

`/pfs:promote --direct allow overlap <A>, <B> <reason>`, for a deliberate overlap between two heroines or love interests (for example twins).

- Show the planned decision and STATE change and get ONE confirmation (step 4).
- Decision topic `allow-overlap-<a-slug>-<b-slug>`, `area: roster-waiver`, `status: canon`, `outcome: accepted`, `affects: ["[[<A>]]", "[[<B>]]"]` naming the two head sheets (exactly two), the author's reason quoted under `## Decision`.
- No canon note is edited and there is no impact pass (steps 6-7 are skipped). STATE: the `## Established` line and `last_decision`.
- Removing a waiver: a new decision with `supersedes: "[[<old decision>]]"` and `area: cast` (never `roster-waiver`, or the pair stays waived). Set the old decision's frontmatter to `status: superseded`, `outcome: revised`.
- `--direct waive` is a different command: it takes a checklist ID ([gates.md](gates.md)).

## Reject or park directly

A direct request to reject or park something is handled the same way with the matching outcome and status (rejected -> rejected, parked -> idea), and no canon note changes.
That decision has no `affects`.
Parked items also get a parking note (SKILL.md step 5).

## Gates and waivers

- `waive <ID> <reason>`: waive a checklist item as not applicable; follow [gates.md](gates.md).
- `unwaive <ID>`: undo a waiver; follow [gates.md](gates.md).
- `pass gate G<n>`: pass a gate at 100%; follow [gates.md](gates.md).
- `override gate G<n> <reason>`: override a gate below 100%; follow [gates.md](gates.md).

A direct change that makes a note cover checklist items adds the IDs to its `covers` list, validated as in gates.md, and shows them in the step-4 confirmation.

## Never

- Edit canon before the decision note exists.
- Skip the confirmation in step 4.
