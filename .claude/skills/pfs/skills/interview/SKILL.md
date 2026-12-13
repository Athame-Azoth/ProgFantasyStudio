---
name: interview
description: Interview or roleplay a character as of a snapshot, or audition a heroine concept
disable-model-invocation: true
argument-hint: "<character> [--roleplay] [--as-of <snapshot>] [--with <Name,Name>]"
---

# /pfs:interview

Arguments: $ARGUMENTS

The character speaks as of one snapshot and knows only what that point allows. The transcript is a non-canon session note; new facts become proposals the author rules on with `/pfs:promote`.

## 1. Resolve and refuse

- Read `series/ACTIVE.md` and the series `STATE.md`. No active series: point to `/pfs:new-series` and stop.
- Find the head sheet `series/<slug>/cast/<Name>/<Name>.md` (Glob).
- No head sheet and the name is a heroine concept (`series/<slug>/parking/`, `idea_kind: heroine`) or the author asked for an audition: follow [audition.md](audition.md). Otherwise say characters are created through a session and `/pfs:promote`, and offer a brainstorm instead.

## 2. Ground (D-11)

- The grounding snapshot is `--as-of <basename>` or, by default, the head sheet's `as_of`.
- A head sheet with no snapshot is interviewed as of its `t_sort`, with the one-line warning "No snapshot yet: speaking from the head sheet at <t_label>."
- A planned snapshot gets the one-line warning "This is a planned state, an intention, not canon."
- Then load everything listed in [grounding.md](grounding.md).

## 3. Open the session note (D-10)

Interviews and roleplay are always logged.

- Before the first in-character line, check the name with `node scripts/canon-query.mjs check-name --name <basename>` and Write `series/<slug>/sessions/<date>-interview-<char-slug>.md` (or `<date>-roleplay-<char-slug>.md`; on a same-day collision append `-2`).
- Frontmatter: `type: session`, `status: draft`, `schema_version: 1`, `series`, `mode: interview` or `mode: roleplay`, `session_date`, `character: "[[<Name>]]"`, `snapshot: "[[<snapshot>]]"` (omit when grounded on the head sheet), `t_sort`, and `characters` (quoted links) for ensembles.
- Body: H1, `## Log` (a summary of the exchanges, the author's words quoted verbatim, the character's key lines as `> ` quotes), `## Proposals`, `## Outcomes`.
- Append each turn's log and proposals in the same turn, so `/compact` loses nothing.

## 4. In character (D-08, D-14)

- Speak in the voice from the tone's `## Interview voice`, shaped by the head sheet's `## Wants, wounds and goals` and `## Voice`.
- Know only what grounding.md allows. Never reveal canon with `t_sort` after the snapshot; the character does not know it yet.
- Never mention `power_rating`, decisions, checklists, gates, sessions or parking. Use numbers only when the fiction shows them.
- Do not break character unprompted. The one exception: when an answer would contradict canon, add a single line `((Canon check: <what contradicts which note>))` and carry on.

## 5. Out of character (D-09)

- A line wrapped in `((...))` or starting with `OOC:` gets an answer in the editor voice (the Dev Editor stance: options, pushback, questions), then the interview resumes in character.
- "end interview" closes the session (step 8).

## 6. Roleplay (D-12)

- With `--roleplay`, first ask in one turn: who the author plays (another character, an OC or themselves), where, and when (at or before the snapshot's time).
- Play the scene with the same grounding, the same OOC rule and the same logging.
- An author OC lives only in the session note and never enters `cast/` or canon.

## 7. Ensembles (D-13)

- `--with <Name,Name>` adds characters. Resolve each as in step 1 and ground each in their own snapshot (default their head sheet's `as_of`).
- Keep their knowledge separate: A never knows B's secrets unless A's grounding allows it.
- List every name in the session's `characters`.

## 8. Proposals and close (D-10)

- Any new fact a character reveals (backstory, a wound, a relationship, a secret) becomes `### P<n>: <title>` under `## Proposals`, with the text and `Ruling: open`, appended in the same turn.
- Run the re-proposal check from `.claude/rules/pfs-core.md` before logging a fact that touches a decided area; cite the `D-####` in the proposal if it conflicts.
- On "end interview": finish the log, list the open proposals, and say plainly that the transcript is not canon. To rule on proposals, the author types `/pfs:promote`.

## Never

- Write or edit canon notes or snapshots, or promote anything from here.
- Audition a parked concept that is not a heroine or love-interest concept.
- Reveal later canon in character, or write vault notes through Bash.
