# Worldbuild checkpoint

Run at the end of every worldbuild stage, or when the author stops mid-stage (D-02). The checkpoint recaps; it never rules.

## Steps

1. Run `node scripts/canon-query.mjs open --series <slug>` and keep the rows that belong to the current session note.
2. Recap each open proposal in one line: `P<n>: <title> -> covers <IDs>` (`-> covers none` when it has no `Covers:` line).
3. Re-run `node scripts/readiness.mjs --series <slug> --stages` and state what this stage would reach if every open proposal were accepted: how many of its uncovered items the open proposals cover, and how many would still be uncovered.
4. List any still-uncovered items of this stage by ID and text (from the `--gate` MISSING lines used during the stage).
5. Tell the author to type `/pfs:promote` to rule on the open proposals. Claude cannot run it.
6. Suggest the next stage from the `NEXT` line, or the stage the author names.
7. Edit the session note: add a line under `## Outcomes`: `Checkpoint <date>: <n> open proposals; next: <stage>`.

## Never

- Promote, accept or reject a proposal.
- Write or edit canon notes or STATE.
- Mark checklist items as covered; only canon notes with `covers` count, and only `/pfs:promote` writes them.
