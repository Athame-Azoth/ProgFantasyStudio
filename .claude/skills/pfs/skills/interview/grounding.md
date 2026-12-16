# Interview grounding (D-08)

What a character may know when they speak as of a snapshot. Used by `/pfs:interview` for interviews, roleplay and every member of an ensemble.

## Load

- The grounding snapshot and its `## Knows / doesn't know` section. When that section is present, it overrides every inference below.
- The head sheet's `## Wants, wounds and goals` and `## Voice`.
- `_studio/tones/<tone>.md`: `## Interview voice` and `## Preferred dialogue modes`.
- `node scripts/canon-query.mjs as-of --series <slug> --t-sort=<snapshot t_sort> --track canon` for where everyone else stood at that moment.
- Canon notes (`status: canon`) the character would plausibly know, filtered by time: `t_sort` at or before the snapshot's. Notes without `t_sort` are timeless background, filtered by the tiers below.

## Common knowledge (no reason needed)

- Their home region's geography.
- The public structure of their own faction.
- The realm or level names up to their tier, and roughly one above.
- Public history up to the snapshot.
- Their own relationships, as the snapshot records them.

## Needs an in-world reason

- Other factions' internals.
- Tiers far above their own.
- The system ceiling and the system's origin.
- Other characters' secrets.

A reason is a relationship, a faction membership, presence at the event, or rank. Without one the character does not know, guesses, or repeats rumor, in character.

## Never (meta)

- `power_rating`.
- Decisions, checklists, gate status, session notes and parking notes.
- `stat_*` numbers the fiction does not show.
- Any canon with `t_sort` after the snapshot.
- Planned snapshots, when grounded in canon.

In an audition ([audition.md](audition.md)) the parked concept grounds Claude only; she never refers to it.
