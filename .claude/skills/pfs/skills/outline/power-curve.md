# Power curve and series arc (D-02, D-05..D-08)

The series-level workshop: every book sketched, plus the tier-by-book grid.
It produces numbered proposals in a session note. Only `/pfs:promote` writes canon.
Schema: `_studio/schemas/outline.md`. Notes live in `series/<slug>/plans/`.

## Every turn

- Offer 2-4 options that differ on real axes, with the tone's genre default labelled as such.
- Number each proposal (`### P<n>: <title>`, `Ruling: open`) and append it to the session note in the same turn.
- End with 1-3 questions.
- Never invent numbers the fiction does not show. Tiers come from canon; anything else is a proposal the author confirms.
- Flags never block.

## Ceiling and length

- Ask the number of planned books.
- Take the ceiling and ladder from the canon ceiling note (`system` note with `area: ceiling`) and the `realm` notes. `ceiling_tier` is the integer the author confirms.
- No canon ladder: say so and point to `/pfs:worldbuild system`.

## Series arc (D-02)

Every book gets a few lines only: tier reached, main threat, heroines, reset points. No arcs or beats here; those belong to [book.md](book.md).

## Curve shape

Offer 2-4 curve shapes, for example:

- steady climb
- front-loaded (fast early tiers, slow near the top)
- reset-driven (climb, lose standing, climb again)
- sideways-heavy (few tiers, growth on other axes)

## Grid (D-06)

- One row per planned book for the MC: `entry_tier`, `exit_tier`, `sideways`, `threat`, `threat_tier`.
- The threat ladder scales with the MC.
- Heroines and rivals are noted in prose only where they matter.

```yaml pfs-power-curve
ceiling_tier: <integer>
books:
  - book: 1
    entry_tier: <integer>
    exit_tier: <integer>
    sideways: ["<axis>"]
    threat: "<name>"
    threat_tier: <integer>
resets:
  - book: <integer>
    loses: "<relative standing lost>"
    keeps: "<gains carried over>"
    new_top_tier: <integer>
```

## Resets (D-08)

Each reset records the book, what relative standing the MC loses, what gains carry over, and the new top tier.
With none, write `resets: []` and a line saying there is none.

## Over the ceiling (D-07)

A book that goes past the ceiling or past its planned tier: name the break (book, tier, limit), offer to change the outline or the grid, and accept the author's call. Note the call in the session `## Log`.

## The consolidated proposal (D-04)

```markdown
### P<n>: Outline: series
Ruling: open
Covers: OL-01, OL-02, OL-03

#### Premise
#### Series arc
#### Power curve
#### Books
#### Progression milestones
#### Open questions
```

- This is the full series note. `#### Power curve` holds the `yaml pfs-power-curve` block.
- List an ID on `Covers:` only when the content satisfies it (`_studio/checklists/core-outline.md`).
- `#### Progression milestones` is prose here. Planned snapshots come only with detailed books, so the series note has no milestones block.
- Never put a line starting `## ` inside a proposal.
- Fold earlier proposals that went into it with `Ruling: revised -> P<n>`. Unpicked curve shapes are left for the author to reject, so they are not re-proposed.

## Before promote

1. Run `node scripts/pacing.mjs --series <slug> --draft <session path>` and explain any flag.
2. Tell the author to type `/pfs:promote`. The continuity audit runs there, before the confirmation.

On "continue as draft" (incomplete G5), stop at the session note; nothing goes through promote.

## Changing the grid later

A grid change is its own proposal with its own decision (D-19):

- `### P<n>: Outline: series, power curve change`, `Ruling: open`.
- `#### Power curve` holds the whole new `yaml pfs-power-curve` block, not only the changed rows, plus the reason and what it changes in `#### Books`.
- Run `pacing.mjs --draft` again, then `/pfs:promote`.
