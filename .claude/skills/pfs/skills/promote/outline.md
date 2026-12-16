# Promote: outline (D-04, D-10, D-19)

The canon path for outlines and their planned snapshots. Schemas: `_studio/schemas/outline.md` and `_studio/schemas/snapshot.md`.

## When this applies

- The accepted set includes a consolidated `Outline:` proposal from `/pfs:outline`.
- It starts after SKILL.md step 3 and BEFORE step 4, because decision bodies are never edited.

## Audit

Run this before any decision is written (D-14).

1. `node scripts/pacing.mjs --series <slug> --draft <session note path>`.
2. `node scripts/canon-query.mjs cast --series <slug>`.
3. `node scripts/canon-query.mjs roadmap --series <slug>`.
4. `node scripts/canon-query.mjs as-of --series <slug> --t-sort=<n> --track planned`, where `<n>` is the latest milestone `t_sort` (`t_year * 1000 + t_day`) in the draft's `pfs-milestones` block. With no milestone (a series outline, a grid change, or a `check` run with no draft) use `node scripts/canon-query.mjs as-of --series <slug> --year 9999 --track planned` instead. When nothing exists, pass `ASOF none` through as it is.
5. Delegate to the pfs-continuity-auditor subagent with the inputs its `## Inputs` names.
6. Show the findings and the pacing flags. Each is fixed by revising the proposal (`P<n>a`) or accepted by the author (D-07). Nothing is blocked.

- A series outline has no `## Continuity` section: its audit result goes in the decision's `## Consequences`.
- **On request** ("check continuity"): run the same audit on the canon outline paths (`pacing.mjs` without `--draft`), and write nothing.

## Decisions

D-19: ONE decision per outline, written per SKILL.md step 4.

- Topic `outline-series` or `outline-book-<n>`, `area: outline`, `affects` listing the outline notes and the planned snapshots.
- Folded beat proposals (`Ruling: revised -> P<n>`) create no decision of their own.
- Separate standalone decisions: a heroine placement move (`area: cast`), and a grid change on re-outline (`area: outline`, topic `power-curve`).

## Coverage

Take the IDs from the proposal's `Covers:` line, validated as in [gates.md](gates.md). OL-01..OL-03 go on the series outline note, OL-04..OL-07 on the Book 1 note.

- OL-05 only when the conflict mix was checked and any all-power flag was fixed or accepted.
- OL-06 only when the MC and every Book 1 heroine has a planned exit snapshot in this confirmation (on a re-outline, a live one marked `unchanged` also counts).
- OL-07 only when no finding is still open (neither fixed nor accepted) on the series arc or Book 1.
- Later books get no OL IDs.

## Planned snapshots

D-09..D-11 and D-18.

- Only milestones the author accepted, taken from the draft's `pfs-milestones` block (`new` and `moved`).
- Only characters with a canon head sheet and baseline. A parked or unauditioned heroine gets none: say so.
- Never earlier than the baseline.
- Dates come from `node scripts/canon-query.mjs date --series <slug> --year=<Y> --month <name|n> --day <d>`.
- Build each path with `node scripts/canon-query.mjs snapshot-name --series <slug> --name "<Name>" --year=<Y> --day <D> --book <B> --chapter <C> --track planned`.
- All PATHs in one confirmation must be distinct. `snapshot-name` cannot see files not yet written, so two milestones at one point would overwrite each other.
- `REVISION` above 1 for a milestone that is not marked `moved` with `replaces` at that same point: stop and give it its own date or chapter.
- Several snapshots of one character are written in ascending `t_sort`. Just before building each one, after the earlier ones are written, run `node scripts/canon-query.mjs as-of --series <slug> --t-sort=<its t_sort> --track planned --character "<Name>"` and carry that state forward with this milestone's change. If it names a snapshot this confirmation moves, carry from the one before that snapshot instead.
- Each holds the full state plus every body heading of the snapshot schema (short).
- Book exit: `chapter: 999`, `precision: book`.
- Bond milestones set `bond_stage` and `bond_stage_rank` matching the heroine note's `bond_at_<n>`.

## One confirmation

This is SKILL.md step 6, asked once. The list:

- the decision(s);
- the outline note(s);
- the series-note update, when a detailed book departs from its sketch or grid row;
- every planned snapshot, one line each grouped by character, with `supersedes` if any, and every chain being retired;
- heroine-note changes (D-16), per [heroine.md](heroine.md) § Changing placement later, including a replacement baseline where it applies;
- the `covers` IDs;
- STATE: `phase: outline` (forward only, `state.md` § Phase), `gate_g6: in-progress` when it is `not-started`, `last_decision`, `## Established`.

Declines:

- Dropping a planned-snapshot line drops that milestone only (an exception to "a decline applies to the whole decision") and removes that snapshot's link from the outline decision's `affects`. If that makes OL-06 false, remove OL-06 and show the list again.
- Declining the outline note declines the decision and all its snapshots.

## Writes, in order

1. Decisions (SKILL.md step 4, already written).
2. The series outline.
3. The book and arc outlines.
4. Heroine notes (and a replacement baseline).
5. Retire dropped planned chains (see Re-outlining).
6. Planned snapshots, per character in ascending `t_sort`.
7. STATE last.

- Outline notes are `status: canon`. Remove from the book note's `pfs-milestones` block every milestone the author dropped at confirmation. Raise the proposal's `#### ` headings to `## `.
- Planned snapshots are `status: proposed`, never `canon`, with `track: planned` and `sources: ["[[<decision>]]"]`.
- No head-sheet sync and no `## Knows` requirement. Append `- [[<snapshot basename>]] (planned, <t_label>)` to each head sheet's `## Snapshot history` and the decision to its `sources`.
- The book note's `## Continuity` section: `Audit <date>:`, then one line per finding (`C<n>: fixed` or `C<n>: accepted by author: <reason>`), or `No findings`.

## After writing

- Run `node scripts/pacing.mjs --series <slug>` and show the flags.
- Fix any ORDER, DUPLICATE, BEFORE-BASELINE or REVIVED line in the same turn (planned snapshots are editable). REVIVED is advisory: it also fires when the author rejected a proposed revision so that the earlier snapshot stays current. In that case leave it.
- Then run SKILL.md step 7 (impact pass) for changed canon notes.

## Re-outlining

| Case | Action |
|------|--------|
| Same point, new state | Use the `_rN` PATH and SUPERSEDES that `snapshot-name` prints. |
| Point moved | New filename. Set `supersedes` to the old planned note by hand (the command prints `none`). |
| Milestone dropped | `status: rejected` on every revision in that chain (follow `supersedes` back), and add the decision to `sources`. |
| Dropped arc (an arc note no longer in the book outline) | `status: superseded` when another arc takes its place, else `status: rejected`. Add the decision to its `sources`, remove its link from the book note's `## Arcs`, and list it in the confirmation. Never delete it or reuse its `a<AA>` number. |
| Reopened conflict mix or continuity check | The decision names the OL IDs removed. They return only after the new check. |

## Never

- Write a decision before the audit.
- Write a planned snapshot as canon.
- Move a head sheet.
- Block on a flag or a finding.
- Write vault notes through Bash.
- Send "continue as draft" work (incomplete G5) through promote: nothing of it goes here.
