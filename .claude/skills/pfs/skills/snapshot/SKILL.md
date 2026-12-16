---
name: snapshot
description: Freeze a character as an immutable snapshot (in-world time, book/chapter, track)
disable-model-invocation: true
argument-hint: "<character> [baseline|planned|actual]"
---

# /pfs:snapshot

Arguments: $ARGUMENTS

A snapshot freezes one character's full state at one point on three axes (in-world time, story position, track). Schema: `_studio/schemas/snapshot.md`. Claude proposes the delta; the author confirms once.

## 1. Resolve

- Read `series/ACTIVE.md` and the series `STATE.md`. No active series: point to `/pfs:new-series` and stop.
- Find `series/<slug>/cast/<Name>/<Name>.md` (Glob). No head sheet: refuse. Characters are created through a session and `/pfs:promote` (D-01), never here.
- A name found only in `series/<slug>/parking/` is a heroine concept: audition it with `/pfs:interview`, then `/pfs:promote`.
- A `status: draft` head sheet must be promoted first: `/pfs:promote --direct make <Name> canon`.

## 2. Name the point (D-05)

- Ask in one turn: track (`baseline`, `planned`, `actual`), in-world date, book and chapter, and precision (`chapter`, `arc`, `book`, `year`). Use the track from the arguments when given.
- Get `t_year`, `t_day`, `t_sort`, `t_label` from `node scripts/canon-query.mjs date --series <slug> --year=<Y> --month <m> --day <d>`. With no calendar note, follow the no-calendar override in `promote/cast.md` (Before the confirmation, step 4).
- `story_sort = book * 1000 + chapter`.
- baseline: only for a character with no canon baseline (promote normally writes it, D-04). Otherwise the request is a correction (step 4).
- actual: the author declares that their text shows this state (D-06); nothing checks prose. Ask whether it realizes a planned snapshot, and if so set `realizes: "[[<planned basename>]]"`.

## 3. Start from the latest prior snapshot

- Run `node scripts/canon-query.mjs as-of --series <slug> --t-sort=<t_sort> --track <track> --character "<Name>"`, with `--track canon` for baseline/actual and `--track planned` for planned.
- Read the snapshot it names (or the head sheet when the source is `(head sheet)`) and summarize it in a few lines.
- Ask what changed. Then show the full delta:
  - every frontmatter key that changes (old -> new);
  - every body table row added, changed or removed (stat block, techniques/skills, equipment/treasures, relationships);
  - the `## Condition and goals (as of this point)` text;
  - an optional `## Knows / doesn't know` section (secrets and blind spots; it grounds `/pfs:interview`, D-08);
  - the `## Change notes`.
- Never invent numbers the fiction does not show. `stat_*` keys only when the series system declares them. `power_rating` is author-only meta.

## 4. Filename and write-once (D-03)

- Run `node scripts/canon-query.mjs snapshot-name --series <slug> --name "<Name>" --year=<Y> --day <D> --book <B> --chapter <C> --track <track>`.
- `EXISTS` + `WRITE-ONCE` (baseline/actual at an existing point): explain that baseline and actual snapshots are never rewritten. If the author wants to correct it, rerun with `--correction`: the new `_rN` file gets `revision: N` and `supersedes: "[[<previous>]]"`. The original stays untouched with `status: canon`.
- planned: use the printed `REVISION` and `SUPERSEDES` (`revision: N`, plus `supersedes` when it is not `none`).
- A book exit state is `chapter: 999`, `precision: book` (D-18). To retire a planned point set `status: rejected` on every revision of its chain; retiring only the newest revives the one before it.

## 5. One confirmation

List, then get ONE yes:

- the decision `<slug>-D-####-snapshot-<char-slug>-<track>`;
- the snapshot path (and `supersedes` / `realizes` when set);
- whether the head sheet moves (step 6.3 rule), and which snapshot-owned keys change;
- the `## Snapshot history` line to append.

A no writes nothing. A change request goes back to step 3.

## 6. Write, in order

1. Decision: run `node scripts/canon-query.mjs next-id --series <slug>`, then Write it per `promote/direct.md` step 5, with `area: cast` and `affects` listing the snapshot and, when it moves, the head sheet.
2. Snapshot with Write at the PATH from step 4: all required snapshot keys; `status: canon` for baseline/actual, `status: proposed` for planned (D-03); `character: "[[<Name>]]"`; `sources: ["[[<decision>]]"]`; the full state (identity, power and relationship keys, not only the changed ones). Body: H1 `# <Name> at <t_label> (<track>)`, then the schema's body sections.
3. Head sheet sync (D-02), baseline/actual only: run `node scripts/canon-query.mjs cast --series <slug>`. If it prints `SYNC <Name>: as_of -> ... but newest baseline/actual is <this snapshot>`, Edit the head sheet: `as_of: "[[<this snapshot>]]"` and every snapshot-owned key to the snapshot's values (realm, realm_tier, realm_stage, realm_stage_label, t_year, t_day, t_sort, t_label, level, path, physique, bloodline, grade, grade_tier, spirit_root, profession_rank, digestion, floor, element, corruption, bond_stage, bond_stage_rank, stat_*). Rerun `cast` until no SYNC line names <Name>.
   If the new snapshot is not the newest (a backfilled earlier actual), the head sheet does not move. Planned snapshots never move the head sheet.
4. Append `- [[<snapshot basename>]] (<track>, <t_label>)` to the head sheet's `## Snapshot history` (every track) and add the decision to the head sheet's `sources`.

Write-once safety:

- Never Edit an existing baseline or actual snapshot; the guard hook (`scripts/guard-snapshot.mjs`) denies it.
- If the write-time lint flags a baseline/actual snapshot just written, tell the author and, only on their yes, write an `_rN` correction: rerun `snapshot-name ... --correction`, Write the corrected file with `supersedes` the flawed one, then point the head sheet's `as_of` and `## Snapshot history` at the correction (as in `promote/cast.md` step 7).
- A planned snapshot may be fixed in place in the same turn.

## 7. After

- If the head sheet moved, run the impact pass per `promote/impact.md` (§ After a snapshot moves a head sheet) with the decision basename.
- Update STATE (`last_decision`, the `## Established` line, `open_questions`), then run `node scripts/canon-query.mjs summary --series <slug>`.
- Offer a commit: `git add` the written files, then `git commit -m "canon(<slug>): <D-####> snapshot <Name> <track>"`. Run it only on yes.

## Never

- Create a character here (D-01), or write a snapshot outside this command or promote (D-24).
- Rewrite a baseline or actual snapshot; correct it with an `_rN` file instead.
- Move the head sheet for a planned snapshot.
- Write vault notes through Bash.
