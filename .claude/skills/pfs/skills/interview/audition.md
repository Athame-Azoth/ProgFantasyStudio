# Heroine audition (D-06)

Auditions a heroine or love-interest concept that has no sheet yet, so the author can find out who she is before anything becomes canon. Nothing here writes canon.

## When this applies

- The author says "audition <name>", or types `/pfs:interview <name>` and there is no head sheet for her.
- A character with a head sheet uses the normal interview path in [SKILL.md](SKILL.md), grounded in a snapshot.
- It works in any series; the harem facet is not required (D-08).

## 1. Find the concept

- Grep `series/<slug>/parking/` for `idea_kind: heroine`. Match the name against the basename, the H1 or `display_name`.
- No concept: offer to capture one first (the parking lot capture in `.claude/rules/pfs-core.md`), or audition from what the author says now.

## 2. Foundation

- Run `node scripts/readiness.mjs --series <slug> --gate G1,G2`. If G1 or G2 is incomplete, say so in one line and continue.
- G5 never gates an audition; auditions and promotes are what fill it.

## 3. Form

Ask which form if the request does not make it clear:

- Claude plays her and the author asks the questions, or
- Claude questions the author about her.

## 4. Grounding

- The canon world at story start, or at a time the author names.
- Her claimed faction and region, under the common-knowledge and needs-a-reason rules in [grounding.md](grounding.md).
- `## Interview voice` from `_studio/tones/<tone>.md`.
- The parked concept. It grounds Claude only; in character she never mentions it.

## 5. Session note

- Before the first in-character line, check the name with `node scripts/canon-query.mjs check-name --name <basename>` and Write `series/<slug>/sessions/<date>-interview-<name-slug>.md` (on a same-day collision append `-2`).
- Frontmatter: `type: session`, `status: draft`, `schema_version: 1`, `series`, `mode: interview`, `session_date`. No `character`, `snapshot` or `t_sort`: no sheet exists yet.
- Body: H1, `## Log` (a summary, the author's words quoted verbatim, her key lines as `> ` quotes), `## Proposals`, `## Outcomes`.

## 6. In the audition

- Every invented fact is a `### P<n>: <title>` proposal with `Ruling: open`, appended in the same turn (D-06). That includes her name, age, history, want, wound, goal and faction.
- Out-of-character lines and "end interview" work as in [SKILL.md](SKILL.md).
- Run the re-proposal check before logging a fact that touches a decided area.

## 7. Questions

With the harem facet declared, use "Interview questions" in `_studio/facets/relationship.harem/prompts.md` (D-08). Otherwise:

- What do you want that has nothing to do with him?
- What hurt you?
- What are you working toward?
- Who do you answer to?
- What would make you leave?

## 8. Role and content

- The role is `heroine` or `love-interest`.
- When `love-interest` is chosen or asked for, show "Advisory: ProgFantasyStudio is built around markets dominated by straight male readers. The love-interest role is supported; this never blocks." and continue (D-21).
- Adults only: confirm she is an adult before any romantic material, and log her age as a proposal. No romantic or sexual beat is planned for a minor.

## 9. Close

- Finish the log and list the open proposals.
- List which of these are still unanswered: concept, age, want, wound, goal, faction, path, species, realm and tier, introduction book.
- Say plainly that nothing is canon. To rule on the proposals and make her canon, the author types `/pfs:promote`.
