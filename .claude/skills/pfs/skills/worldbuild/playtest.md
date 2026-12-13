# Playtest and playability review

Two modes that test principle 6: the world must be reader-playable, not built only around the MC.
Neither is a `/pfs:` command. The router sends "could a reader play this?" and "roll up an OC" here.
Only `status: canon` notes bind. Ideas raised here are proposals until the author promotes them with `/pfs:promote`.

## Playtest (build-an-OC, WLD-06)

The author plays a hypothetical reader and rolls up an original character (OC) from canon. Claude acts as the game master and reads only canon.

1. **Readiness check.** Run `node scripts/readiness.mjs --series <slug> --gate G2,G3`.
   If CP-01 (ladder), CP-07 (abilities) or CP-13 (reader-pickable paths) is MISSING, warn that the system may not yet have enough canon to roll up a character, name the missing IDs, and proceed only on the author's yes. Record the override in the session note `## Log`.
2. **Open the session note first.** The OC lives in the session note and nowhere else (D-11), so open it before the first question:
   `series/<slug>/sessions/<date>-playtest-<topic>.md` with `type: session`, `status: draft`, `mode: playtest`, following `_studio/schemas/session.md`.
   Check the basename with `node scripts/canon-query.mjs check-name --name <basename>`; on a same-day collision append `-2`, `-3`.
3. **Reader persona first (D-12).** Before any choice, ask who the reader is:
   - Themselves, or an OC concept (one line is enough).
   - What they enjoy in RPGs or cultivation stories (combat, crafting, politics, exploration, relationships, climbing a ladder).
   - How they like to win (raw power, cleverness, allies, wealth, knowledge).
   Log the answers, quoting the author verbatim.
4. **Walk the choices from canon only.** Use `status: canon` notes; offer 2-4 canon options at each step, labelling the obvious genre default as such:
   1. Origin and starting place: location notes.
   2. Path: system notes with `area: paths`, plus each faction note's `## Paths a reader could join`.
   3. Faction: faction notes the chosen path can join.
   4. Starting resources: item and resource notes.
   5. First advancement: the ladder (`area: ladder`) and its costs.
5. **Flag gaps and dominance.** At each step:
   - If canon has no answer, say so plainly and log `Gap: <step> - <what is missing>` under `## Log`. Never invent an answer as if it were canon; a suggestion is labelled as a proposal.
   - If one path or faction is clearly better for every persona, log `Dominance: <what> - <why>`.
6. **Keep the OC sheet in the session body** under `## Playtest OC` as plain Markdown tables: identity, path, faction, realm and `realm_tier`, techniques, resources. The sheet is a playtest artifact: it gets no `covers`, no frontmatter of its own, and is never promoted. Never write it to `cast/`.
7. **Turn findings into proposals.** Turn each gap or dominance into a numbered proposal in `## Proposals`:
   `### P<n>: <title>`, then `Ruling: open`, then `Covers: <IDs>` when the fix would cover a checklist ID (for example `Covers: CP-13`), then the fix in one or two lines.
   Append proposals in the same turn they are made, so `/compact` loses nothing.
8. **Close.** End with [checkpoint.md](checkpoint.md).

## Playability review (WLD-07, D-13, D-14)

A read-only audit of the whole world for reader playability, run by a subagent so it reads with fresh eyes.

**When.** Run it when the author asks ("could a reader play this?", "is this protagonist-only?"). Offer it, without running it unasked:
- when `/pfs:status` shows G2 at 100%;
- when the author tries to pass G3;
- at the end of the system paths stage.

**Steps.**

1. Run `node scripts/readiness.mjs --series <slug> --gate G2,G3` and read the `facets` list from `series/<slug>/STATE.md`.
2. Delegate to the pfs-playability-reviewer subagent. Put in the delegation message: the series slug, the facet list, and the full readiness output. The subagent has only Read, Grep and Glob, so it cannot run the script itself.
3. Show its report in chat as returned (Paths, Apex, Protagonist-only signals, Findings, Verdict).
4. Open `series/<slug>/sessions/<date>-review-playability.md` (`type: session`, `status: draft`, `mode: review`; check the basename with `check-name`). Log each actionable finding F<n> as a proposal:
   `### P<n>: <title>`, then `Ruling: open`, then `Covers: <IDs>` where the finding bears on a checklist ID, then the finding's evidence path and its suggested fixes as the text.
5. Tell the author to type `/pfs:promote` to rule on the proposals.

The reviewer writes nothing. Main Claude writes only the session note; fixes reach canon only through `/pfs:promote`.

## Never

- Never put a playtest OC into `cast/` or canon.
- Never count a playtest OC toward a gate.
- Never answer from non-canon notes as if they bound.
