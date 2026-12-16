---
name: promote
description: Accept, reject, park or revise numbered proposals; accepted ones become D-#### decisions
disable-model-invocation: true
argument-hint: "[--direct <change>]"
---

# /pfs:promote

Arguments: $ARGUMENTS

If the arguments start with `--direct`, follow [direct.md](direct.md) instead of the steps below.
If the arguments are `--direct waive`, `--direct unwaive`, `--direct pass gate` or `--direct override gate`, follow [gates.md](gates.md).
If an accepted proposal creates a character or adds a relationship link, or the arguments are `--direct make <Name> canon`, also follow [cast.md](cast.md).
If an accepted set comes from `/pfs:protagonist` (a premise proposal), also follow [premise.md](premise.md).
If an accepted proposal creates or changes a heroine or love-interest, or `--direct make <Name> canon` names a sheet with that role, also follow [heroine.md](heroine.md).
If an accepted set includes an `Outline:` proposal from `/pfs:outline`, follow [outline.md](outline.md); it starts before step 4.
To un-park an idea, the author names the parking note; treat it as one proposal (see Un-park below).

This is the only path by which dialogue becomes canon. Claude proposes; the author decides.

## 1. Load

- Read `series/ACTIVE.md`. If no series is active, tell the author to run `/pfs:new-series` and stop.
- Read `series/<slug>/STATE.md`.
- Run `node scripts/canon-query.mjs open --series <slug>`.
- If there are 0 open proposals and no un-park request, say so and stop.

## 2. Batch, then walk (D-05)

- Show the open list compactly, one line each.
- Numbering (one rule, never switched): every line is shown as `[n] P<id>: <title>`, plus the session basename when more than one session note has open proposals. Verdict numbers always mean the `[n]` index, never the P-number.
- Accept a one-line verdict such as "accept 1 3, reject 2, park 4" (also "accept all", "reject the rest").
- Then walk each proposal NOT ruled on, one at a time: show it, ask accept / reject / park / revise / skip.
- "skip" leaves `Ruling: open`.

## 3. Revise (D-07)

- The author gives the change. Edit the session note: keep the original text, set its line to `Ruling: revised -> P3a`, and add `### P3a: <new title>` with `Ruling: open` and the revised text right after it.
- Ask accept / reject / park again. Only the final ruling becomes a decision; the revision itself creates no decision.

## 4. Decisions first (CAN-04, D-09, D-10)

- Run `node scripts/canon-query.mjs next-id --series <slug>` once, then increment locally for each ruling in order.
- For EVERY final ruling (accepted, rejected, parked) Write one decision note `series/<slug>/decisions/<slug>-D-####-<topic>.md` (topic: 2-5 lowercase ASCII words, hyphens).
- Frontmatter: `type: decision`, `status` per pairing (accepted -> canon, rejected -> rejected, parked -> idea), `schema_version: 1`, `series`, `decision_id`, `outcome`, `session_date` (today), `session: "[[<session basename>]]"`, `area`, `affects` (accepted rulings only: quoted links to the canon notes it will change; rejected and parked decisions omit it), `sources` (earlier decisions it builds on, if any).
- Body (about 5-15 lines): H1 `# D-####: <proposal title>`, `## Proposal` (the proposal text), `## Decision` (the author's ruling, quoting their words), `## Rationale`, `## Consequences`.
- Then Edit the session note: set the proposal's line to `Ruling: <verdict> -> [[<decision basename>]]`, append the decision link to frontmatter `decisions:`, and add a line under `## Outcomes`.
- Decisions are never deleted.

## 5. Parked rulings (D-20, CAN-08)

- Also Write `series/<slug>/parking/<idea-slug>.md`. Check the name first with `node scripts/canon-query.mjs check-name --name <idea-slug>`.
- Frontmatter: `type: parking`, `status: idea`, `schema_version: 1`, `series`, `idea_kind` (plot|heroine|world|system|character|other), `sources: ["[[<parked decision>]]"]`, `session`.
- Body: H1, `## Idea`, then for heroine concepts `## Concept`, `## Want, wound and goal`, `## Faction tie` (only with what the author gave), then `## Open questions`.
- Parked ideas never count toward gates or the world-first order.

## 6. Canon edits: show first, confirm once (D-06)

- List every canon note to create or change for the accepted decisions, one line each: path, create/change, one-line summary of the change, the decision it cites.
- Add the checklist IDs from each accepted proposal's `Covers:` line to the canon note's `covers` list, validated as in [gates.md](gates.md); show them in the line and include any `gate_g<n>: in-progress` bump in the STATE bookkeeping line.
- Include `series/<slug>/STATE.md` bookkeeping (`last_decision`, the `## Established` line, new open questions, and `open_questions` set to the number of `- [ ]` items under `## Open questions` after this run; add the key if it is absent), the `phase` change per `_studio/schemas/state.md` § Phase, and any facet, tone, primary-axis, heat or heroine-pacing change (D-25: these change only here).
- If an accepted decision changes facets, tone or primary_axis, follow [composition.md](composition.md) on the resulting values before asking for confirmation, and list its WARN/ASK lines in the confirmation.
- Ask for ONE confirmation.
- Only after a yes, Write/Edit each note with `status: canon` where the decision makes it canon, and append `"[[<decision basename>]]"` to its `sources:` list (create the list if absent).
- Exception: `series/<slug>/STATE.md` gets no `sources:` key (the state schema has none); its decision trail is `last_decision` plus the `## Established` line. Update STATE last.

If the author does not say yes:

- First offer to amend the list (drop lines or change a summary) and confirm the amended list once.
- A decline applies to the whole decision: if the author declines any content line of a decision, none of that decision's lines are written.
- Declining only the STATE bookkeeping line drops that bookkeeping; the decision stays accepted.
- Every decision whose content line the author still declines is handled as follows, and nothing else in this step is written for it:
  - (a) Edit the accepted decision's frontmatter to `outcome: parked`, `status: idea` (or `outcome: rejected`, `status: rejected` if the author says to reject it), remove its `affects` key in the same frontmatter edit (this covers rejection at confirmation too), and append one line under its `## Decision`: `Canon edit declined at confirmation on <date>; nothing applied.` This append in the same run is the only body edit a decision ever gets.
  - (b) For parked, write the parking note as in step 5.
  - (c) Edit the session note's line to `Ruling: parked -> [[<decision basename>]]` (or `rejected -> ...`) and fix its `## Outcomes` line.
  - (d) Leave STATE untouched for it (no `last_decision`, no Established line).
- Then say "No canon changed for <D-####, ...>; parked (or rejected) instead."
- Decisions are still never deleted, and decision-before-canon order holds.

After the confirmation and writes, in every decision written this run, remove each `affects` link to a note that was not created (dropped line, declined character, dropped planned snapshot). Frontmatter only; bodies stay unchanged.

## 7. Impact pass (CAN-07)

For each canon note changed in step 6 (not newly created ones with no backlinks, and not STATE.md), follow [impact.md](impact.md).

## 8. Supersede (D-28)

When an accepted decision overturns an earlier decision, give the new decision `supersedes: "[[<old decision>]]"` and Edit only the OLD decision's frontmatter to `status: superseded`, `outcome: revised`. Never change its body.

## Un-park (D-28)

Treat the named parking note as one proposal.

- On accept: write a new decision with `sources: ["[[<parked decision>]]"]`, run steps 6-7, and Edit the parking note to `status: superseded` (keep it).
- On reject: new decision `outcome: rejected`, parking note `status: rejected`.

## 9. Close

- Run `node scripts/canon-query.mjs summary --series <slug>` and show the line.
- Offer a commit and run it only on yes (D-11): `git add <every file written>` then `git commit -m "canon(<slug>): D-0012, D-0013"` (list every D-#### written).

## Never

- Edit canon before its decision exists.
- Edit canon without the step-6 confirmation.
- Delete or rewrite a decision body.
- Write vault notes through Bash.
- Run the commit without a yes.
- Create a second command for any of this.
