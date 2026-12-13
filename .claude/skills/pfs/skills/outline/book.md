# Book and arc outlines (D-03, D-09..D-13, D-16)

The workshop for the book about to be written: spines, arcs, beats, milestones and conflict mix.
It produces numbered proposals in a session note. Only `/pfs:promote` writes canon.
Schema: `_studio/schemas/outline.md`. Notes live in `series/<slug>/plans/`.

## Every turn

- Offer 2-4 options that differ on real axes, with the tone's genre default labelled as such.
- Number each proposal (`### P<n>: <title>`, `Ruling: open`) and append it to the session note in the same turn.
- End with 1-3 questions.
- Never invent numbers the fiction does not show. Tiers come from canon realm notes; chapters and dates are proposals the author confirms.
- Flags never block.

## Spines

D-03: offer 2-4 spines built around different drivers, for example:

- tier climb
- faction conflict
- heroine arc
- mystery or revelation

The author picks or mixes. There is no fixed power-first or conflict-first order.

## Arcs and beats

- Only the book about to be written (D-02). Other books stay as their lines in the series note.
- Arcs become separate `outline_level: arc` notes, listed in order under the book note's arcs.
- Heroine beats come from her note's placement, `heroine_pacing` (else the series preset in STATE) and `heat` (`_studio/schemas/heroine.md`).
- Moving her introduction or a bond stage is a separate proposal (D-16), not a line inside the outline.
- No romantic or sexual beat is planned for a minor.

## Milestones

D-09..D-11 and D-18. Propose them as a numbered list; the author accepts or drops each.

Default candidates:

- tier breakthrough
- major new path or ability
- bond stage
- major loss or reset
- each book's exit state (`chapter: 999`, `precision: book`)

Rules:

- MC and heroines by default. Suggest a rival or antagonist only when their tier matters to the threat ladder.
- Only characters with a canon head sheet and baseline, never earlier than that baseline. A parked or unauditioned heroine gets none: say so.
- Each milestone of one character has its own date and chapter. Do not reuse the point of an existing or retired planned snapshot for a `new` milestone.
- Mid-book milestones use `precision: arc`. In-world order matches story order.
- Dates come from `node scripts/canon-query.mjs date --series <slug> --year <Y> --month <name|n> --day <d>`.
- `realm` and `realm_tier` are the character's state at that point, not the amount gained.

Record the accepted ones in this block, once, with no duplicate table (`_studio/schemas/outline.md` § Milestones block):

```yaml pfs-milestones
book: <n>
milestones:
  - character: "<head sheet basename>"
    kind: breakthrough
    t_year: <integer>
    t_day: <integer>
    chapter: <integer>
    precision: arc
    realm: "<realm>"
    realm_tier: <integer>
    change: "<what changes here>"
    mark: new
```

## Tier check

D-07. Compare every beat and milestone tier with that book's grid row (`exit_tier`) and with `ceiling_tier`, both from the series note's `pfs-power-curve` block.

- Name each break: which beat or milestone, its tier, the limit passed.
- Offer to change the outline or the grid. A grid change is its own proposal (D-19), per [power-curve.md](power-curve.md) § Changing the grid later.
- Accept the author's call and note it in the session `## Log`.
- A book with no grid row: say so and check the ceiling only.

## Conflict mix

D-13. List each conflict with what resolves it, one of `power`, `social`, `moral`, `knowledge`, `relationship`, `cost`. The author may overrule any tag.

```yaml pfs-conflicts
book: <n>
conflicts:
  - name: "<conflict>"
    resolved_by: knowledge
```

All `power`, or none listed: flag it, offer 1-2 fixes (CP-12: some conflicts cannot be solved by getting stronger), and accept the author's call.

## The consolidated proposal

D-04: one per outline.

```markdown
### P<n>: Outline: book <n>
Ruling: open
Covers: OL-04, OL-05, OL-06, OL-07

#### Premise
#### Arcs
#### Beats
#### Progression milestones
#### Conflicts
#### Open questions
```

- The `Covers:` line is for Book 1 only; later books have no `Covers:` line. List an ID only when the content satisfies it.
- `#### Progression milestones` holds the `yaml pfs-milestones` block. `#### Conflicts` holds the `yaml pfs-conflicts` block with `book: <n>`.
- After those, give each arc note's content: a line `#### Arc note: <basename>`, then its sections as `##### ` headings (they become `## ` in the arc note).
- Add any change to the series note when the book departs from its sketch or grid row.
- Never put a line starting `## ` inside a proposal.
- Fold beat proposals with `Ruling: revised -> P<n>`. Unpicked spines are left for the author to reject, so they are not re-proposed.

## Before promote

1. Run `node scripts/pacing.mjs --series <slug> --draft <session path>`. It reads the grid, conflicts and milestones of the draft. Explain each flag.
2. Tell the author to type `/pfs:promote`. The continuity audit runs there, before the confirmation.

On "continue as draft" (incomplete G5), stop at the session note; nothing goes through promote.

## Re-outlining a book

Used when the book already has a canon outline.

1. Read the canon book note, its arc notes and its live planned snapshots: Grep `series/<slug>/cast/*/snapshots/` for `track: planned` with that `book`, skipping `rejected` and superseded ones.
2. Open a new session note.
3. Mark every milestone `new`, `moved`, `dropped` or `unchanged`.
   - `moved` (a new point, or new state at the same point) and `dropped` carry `replaces: "<old basename>"`.
   - A `dropped` entry keeps all its other fields, taken from the old snapshot.
   - A later `unchanged` milestone whose state no longer follows from a changed one becomes `moved`.
4. Mark each arc kept, changed or dropped.
5. In the consolidated proposal add a line `Reopens: OL-<nn>, ...` naming the OL IDs the change reopens: OL-04 when arcs or beats are redone, OL-05 when conflicts change, OL-06 when exit snapshots change, OL-07 always.
6. On Book 1 keep those IDs on the `Covers:` line, so they return after the new checks. Put the `Reopens:` line after the `Covers:` line, never between `Ruling:` and `Covers:`: `Covers` is read only as the first non-empty line after `Ruling`. Later books carry no OL IDs, so they have no `Reopens:` line.
7. A grid change is its own proposal.
8. Run the same tier check, conflict mix and `--draft` run, then `/pfs:promote` (see [outline.md](../promote/outline.md) § Re-outlining).
