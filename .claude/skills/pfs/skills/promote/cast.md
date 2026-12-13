# Promote: cast (D-01)

Promote is the only path that makes cast notes canon. A canon character is a head sheet plus its baseline snapshot, written together and both citing the same decision.

## When this applies

- An accepted proposal that creates a character (it defines a new cast member, or its `Covers:` line lists CA-* IDs).
- `/pfs:promote --direct make <Name> canon` for a `status: draft` sheet at `series/<slug>/cast/<Name>/<Name>.md` (made from `_studio/templates/character-full.md` or `character-line.md`). This is the only way a template sheet becomes canon.
- Any accepted change that adds a link to a relationship list (allies, rivals, enemies, mentors, family, bonds) on a canon head sheet.
- Characters are never created by `/pfs:snapshot`, and heroine concepts in `parking/` are auditioned with `/pfs:interview`, then promoted with [heroine.md](heroine.md).
- A `heroine` or `love-interest` character also follows [heroine.md](heroine.md).

## Before the confirmation

1. Names: run `node scripts/canon-query.mjs check-name --name "<Name>"` and, for names Claude generated, the naming procedure (`.claude/skills/pfs/skills/worldbuild/naming.md`, `node scripts/canon-query.mjs check-names --series <slug> --names "<A,B>"`).
2. Foundation (principle 3): run `node scripts/readiness.mjs --series <slug> --gate G1,G2 --json`. If G1 or G2 is below 100% and not passed or overridden, say so in one line and continue. This is a warning, never a refusal. An MC is not required (D-19); deriving the MC from the world is `/pfs:protagonist`. A full `role: mc` sheet may omit `faction` (D-19).
3. Time (D-04): the baseline sits at story start: `book: 1`, `chapter: 0`, `story_sort: 1000`, `precision: book`. A late entrant gets the baseline at their first appearance (the book and chapter the author names, `story_sort = book * 1000 + chapter`). Get `t_year`, `t_day`, `t_sort` and `t_label` from `node scripts/canon-query.mjs date --series <slug> --year <Y> --month <name|n> --day <d>`.
4. No calendar note (the `date` command fails): warn "No calendar note yet; the calendar stage is open." Ask the author for an integer year and a 0-based day, set `t_sort = year * 1000 + day` and `t_label: "Year <Y> (no calendar yet)"`. Record the override:
   - in the decision, a `## Consequences` line `Override: no calendar note; the author gave year <Y>, day <D> directly.`;
   - in STATE, an `## Overrides` line `- <date> <D-####>: character baseline without a calendar note (author override)`.
5. Baseline path: `node scripts/canon-query.mjs snapshot-name --series <slug> --name "<Name>" --year <Y> --day <D> --book <B> --chapter <C> --track baseline`; use its PATH. An `EXISTS` / `WRITE-ONCE` answer means a baseline is already there: stop and tell the author. `sheet_detail: line` characters get no baseline unless the author asks (D-07).
6. Mirrors (D-25): for each new link A -> B in allies, rivals, enemies, family or bonds, where B is a canon head sheet OR a character being created in this same confirmation, prepare the mirror B -> A in the same field. For a same-run B, the mirror goes into B's new head sheet (and B's baseline relationship list) instead of an Edit to an existing sheet. `mentors` and `affiliations` get no mirror.
   One decision per accepted proposal (promote step 4 is unchanged): two accepted character proposals give two decisions, each writing its own head sheet and baseline, all in the one confirmation. A mirror line cites the decision that added the link A -> B.
7. Confirmation list (one confirmation, promote step 6): the decision, the head sheet (create or change), the baseline snapshot (create), each mirror as its own line marked `mirror, can decline`, the `covers` IDs, and the STATE bookkeeping line. Mirrors are offered in the same confirmation, never in a second one.

## Decline rules

- Declining a mirror line drops only that mirror (a one-sided rivalry or a secret enemy is allowed); the decision still applies. This is the one exception to "a decline applies to the whole decision". For a same-run B, declining the mirror means B's new head sheet and baseline are written without the back-link.
- Declining the head sheet or the baseline line declines the decision (promote step 6 rules).

## Writes, in order (after the yes)

1. The decision (already written in promote step 4, or by direct.md step 5): `area: cast`; `affects` lists `"[[<Name>]]"`, `"[[<baseline basename>]]"` and every accepted mirrored sheet.
2. The baseline snapshot with Write: `type: snapshot`, `status: canon`, `schema_version: 1`, `series`, `character: "[[<Name>]]"`, `track: baseline`, the time and story axes, `precision`, `realm`, `realm_tier`, the identity and power keys copied from the head sheet (role, sheet_detail, species, faction, organization, progression_model, realm_stage, realm_stage_label, path, level, physique, bloodline, facet fields, stat_*), the relationship lists as they stand, `sources: ["[[<decision>]]"]`.
   Body: `# <Name> at <t_label> (baseline)`, `## Stat block`, `## Techniques / Skills`, `## Equipment / Treasures`, `## Relationships`, `## Condition and goals (as of this point)`, optional `## Knows / doesn't know`, `## Change notes` ("Baseline at story start.").
3. The head sheet (Write for a new one, Edit for a draft): `status: canon`, `as_of: "[[<baseline basename>]]"`, `t_year`/`t_day`/`t_sort`/`t_label` equal to the baseline's, `covers` from the proposal, `sources` gains the decision. The body keeps the schema sections, and `## Snapshot history` gets `- [[<baseline basename>]] (baseline, <t_label>)`.
4. Accepted mirrors: for an existing canon B, Edit only B's head sheet relationship list and `sources` (add the decision that added A -> B); never a snapshot (snapshots are write-once and record the past). For a B created in this run, the mirror is already part of B's new head sheet and baseline (written in steps 2-3 for B), and B's `sources` also lists the decision that added A -> B.
5. STATE last (promote step 6 bookkeeping).
6. Run `node scripts/canon-query.mjs cast --series <slug>`. A SYNC line for this character means the head sheet was written wrong: fix the head sheet, never the snapshot. Report MIRROR lines as information only.
7. If the write-time lint flags the new baseline, the write-once guard blocks an Edit to it: tell the author, and only on their yes write an `_r2` correction (`node scripts/canon-query.mjs snapshot-name ... --track baseline --correction`, with `supersedes` the original). Then point the head sheet's `as_of` and `## Snapshot history` at the correction.

## Coverage

- CA-* IDs come from the proposal's `Covers:` line, validated as in [gates.md](gates.md).
- CA-05 ("every full-sheet character has a canon baseline") is covered by the author's call once `canon-query cast` shows no BASELINE lines; never add it automatically (D-17).

## Power fields after the baseline

- Once a character has a snapshot, changes to snapshot-owned keys go through `/pfs:snapshot <Name>`, not promote (D-02). These keys are: realm, realm_tier, realm_stage, realm_stage_label, t_year, t_day, t_sort, t_label, level, path, physique, bloodline, grade, grade_tier, spirit_root, profession_rank, digestion, floor, element, corruption, bond_stage, bond_stage_rank, stat_*.
- Promote may still change relationships, wants, wounds and goals, voice, faction membership notes in the body, and `covers`.
