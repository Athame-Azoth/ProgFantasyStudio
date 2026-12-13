# Naming

Naming conventions, name checks and banned-list growth for the naming stage and for any name Claude generates (WLD-09).

## Convention notes (D-18)

- One note per culture: `series/<slug>/world/naming-<culture>.md`, `type: world`, `area: naming`.
- The culture slug must be distinct to the series, because basenames are unique vault-wide. Check first with `node scripts/canon-query.mjs check-name --name naming-<culture>`.
- Before drafting any naming note, read the `## Naming conventions` section of `_studio/facets/<id>/conventions.md` for each facet in STATE `facets` (D-05, principle 2). The facet's familiar naming patterns are the starting point; say which facet each convention comes from.
- Body sections:
  - `## Phonology`: sounds and syllable shapes used, and those never used.
  - `## Name structure`: order (surname-first or given-first), generation names, titles and honorifics.
  - `## Romanization`: pinyin without tone marks by default; Hepburn for Japanese, Revised Romanization for Korean; one scheme per culture.
  - `## Example names`: checked with `check-names` before they are proposed.
  - `## Avoid`: patterns and names that break the convention.
- Naming notes are canon notes: they are drafted as proposals and written only through `/pfs:promote`.

## Generating names (D-19)

1. Read the culture's naming note. If none exists, say so and offer the naming stage first.
2. Generate 2-3 times as many candidates as needed.
3. Run `node scripts/canon-query.mjs check-names --series <slug> --names "A,B,C"`.
4. Drop every `banned:` and `taken:` candidate. Mention `near:` hits to the author.
5. Propose only `free:` names.

Never propose a generated name that skipped this check.

## Growing the banned lists (D-15, D-17)

These lists are not canon: no decision note, no promote.

- **Author flag** ("ban that name"): append to `series/<slug>/BANNED-NAMES.md` under `## Names` as `- <Name> | seen <YYYY-MM-DD> [[<session basename>]] (author flag)`.
  If the file does not exist, Write it with H1 `# Banned names (series)`, a one-line purpose, and `## Names`. It has no frontmatter (fixed untyped file).
- **Claude-noticed repeats**: when a name or token recurs across sessions (Grep `series/<slug>/sessions/`) or in generated output, propose the ban with the evidence (paths and dates). Append only after the author's yes.
- **Studio-wide**: a name the author calls generic for every series goes in `_studio/naming/BANNED-NAMES.md` as `- <Name> | seen <YYYY-MM-DD> (<mode>)`, with no series name, character or session link (the harness stays generic).
- Never remove `seed` tags. The author may delete seed lines.
