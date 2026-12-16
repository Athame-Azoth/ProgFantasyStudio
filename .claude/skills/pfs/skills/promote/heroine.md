# Promote: heroine (D-05, D-07)

Extends [cast.md](cast.md). One confirmation writes a heroine as a person on the cast (head sheet and baseline) and as a plan (heroine note). The head sheet and baseline follow cast.md; this file adds the note, the placement and the roster check.

## When this applies

- Any accepted set that creates a `role: heroine` or `role: love-interest` character.
- `/pfs:promote --direct make <Name> canon` on a template sheet with one of those roles.
- An existing canon sheet with one of those roles and no heroine note gets the note only; its snapshots are not touched.
- It works in any series; the harem facet is not required (D-08).
- For a `love-interest`, show "Advisory: ProgFantasyStudio is built around markets dominated by straight male readers. The love-interest role is supported; this never blocks." and continue.

## 1. Completeness, before the confirmation

Every one of these must have a value:

- adult age, concept;
- want, wound, goal, faction: hers, written independently of the MC, so she has a life he walks into (HER-04);
- progression path (`path` and `progression_model`), species, realm and tier;
- introduction book (chapter optional, default 0).

Never invent a missing value. Ask the author, or log it as a new proposal that needs a ruling.

Also ask for `archetype`, `party_role`, `meet_type` and what she keeps pursuing after commitment. These do not block; their absence shows as roster GAP lines.

Adults only: she is an adult before any romantic material. No romantic or sexual beat is planned for a minor.

Ask for the introduction point BEFORE building the baseline. A late entrant's baseline sits at her first appearance (cast.md step 3) and its filename encodes the book and chapter.

## 2. Placement and pacing (D-09, D-10, D-12)

- For each bond stage rank in [the heroine schema](../../../../../_studio/schemas/heroine.md) (`## Placement`), propose `bond_at_N` (book * 1000 + chapter) or `bond_arc_N` (arc name). Each stage needs a book or an arc; chapter is optional.
- Start from her `heroine_pacing` override, else STATE `heroine_pacing`, using the preset table in the heroine schema. Name any placement that departs from the preset.
- STATE `heat` shapes the beats: `none` no romantic beats; `sweet` nothing intimate on page; `steamy` scenes that fade or stay brief; `explicit` scenes listed as planned beats only.
- Unset heat or pacing: say so once and point to `/pfs:promote --direct set composition`.
- The author adjusts any stage; the note holds the plan, and snapshots hold what has been reached.

## 3. One confirmation

Choose the heroine note's basename (`<char-slug>-heroine`, or `-2`) with `check-name` BEFORE the decision is written (SKILL.md step 4).
The decision's `affects` lists `"[[<that basename>]]"` alongside the head sheet and baseline. This also applies to the note-only case (existing canon sheet).

The list (cast.md step 7, plus the note):

- the decisions;
- the heroine note, `series/<slug>/heroines/<char-slug>-heroine.md` (the basename chosen above: `node scripts/canon-query.mjs check-name --name <char-slug>-heroine`, append `-2` if taken);
- the head sheet (`sheet_detail: full`) and the baseline snapshot;
- each mirror, the `covers` IDs, the parking note change and the STATE bookkeeping line.

Declining the heroine note or the head sheet declines the decision (D-05), and every other decision that only builds this character.

## 4. Writes

Head sheet, baseline and mirrors as in cast.md. Record the state at that point in the relationship lists on the sheet and baseline: do not add the MC to `bonds` if they have not met.

Heroine note (`type: heroine`, `status: canon`, `schema_version: 1`, `series`):

- frontmatter: `display_name`, `character: "[[<Name>]]"`, `faction`, `archetype`, `party_role`, `meet_type`, `book`, `chapter`, `story_sort` (= book * 1000 + chapter), the `bond_at_N` / `bond_arc_N` placements, `covers`, `sources`; `heroine_pacing` only when she overrides the series preset;
- body: H1, `## Concept` (with `- Age:`), `## Want, wound and goal` (three lines `- Want:`, `- Wound:`, `- Goal:`), `## Faction tie`, `## Introduction`, `## Bond arc`, `## After commitment`, `## Open questions`. The roster check reads these headings and line labels exactly.
- Story data stays on the note, off the stat block. Do not set `bond_stage` on the note.

Parking note: set `status: superseded` and append the decisions to its `sources`. A router-captured note has no parked decision, so `sources` holds only the new ones.

## 5. Coverage

Only when `relationship.harem` is declared:

- HM-10: on the anchor heroine's note, once she is canon with an introduction. The anchor is a `heroine`, never a `love-interest` (D-20).
- HM-02, HM-03, HM-08: only when every canon heroine and love interest satisfies them.
- HM-01, HM-04, HM-05, HM-06, HM-09: only when the author confirms after the roster check, never automatically.

## 6. Roster check, after writing (D-15, D-16)

- Run `node scripts/canon-query.mjs roster --series <slug>`. Without the harem facet it prints only advisories and `ROSTER skipped`; stop there.
- Explain each OVERLAP and GAP line. Then judge what the script cannot: voice (the sheets' `## Voice`), arc shape and post-bond agency. Offer 1-2 fixes per problem.
- The roster result is advisory. It never blocks or reverts the promote.
- A deliberate overlap is waived with `/pfs:promote --direct allow overlap <A>, <B> <reason>` ([direct.md](direct.md)).

**On request** ("check the roster"): run the same command and give the same judgment, with no writes.

## Changing placement later

- Use `/pfs:promote --direct <change>` (for example "move her introduction to book 2"). A planning change edits the heroine note only.
- If the introduction moves AND her in-world state at first appearance changes, offer a new baseline and write it only on the author's yes:
  - get the path from `node scripts/canon-query.mjs snapshot-name ... --track baseline` (add `--correction` if it answers `EXISTS`);
  - give it `supersedes: "[[<old baseline>]]"` even when the command prints `SUPERSEDES none`, as it does for a new book or chapter;
  - add it to `## Snapshot history`, and repoint the head sheet's `as_of` and time keys if `as_of` named the old baseline;
  - never edit the old baseline.
