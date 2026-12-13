# Impact pass

Run after every canon note change (CAN-07):

`node scripts/canon-query.mjs impact --series <slug> --note <vault-rel path of the changed note> --decision <decision basename>`

## Report

List the results in chat as a short table:

| Note | Why | Status | Action |
|---|---|---|---|
| path | links-to / affects / alias-only | the note's status | flag, or list only + reason |

If the impact command lists nothing, say "No downstream notes link to <note>."

## Flag

For each row marked `flag`, Edit ONLY the frontmatter:

- set `needs_review: true`;
- append `"[[<decision basename>]]"` to `review_reason` (create the list if absent; never overwrite earlier entries, D-24).

Make no other change to the note: no body edits, no status change, no other keys.
This metadata-only flag is the one exception to "without editing them" (author-approved clarification of CAN-07).

## Never flag

List these in chat only:

- baseline or actual snapshots (write-once tracks);
- notes with status `rejected` or `superseded`;
- alias-only matches. Report these as possible mis-links: Obsidian does not resolve `[[Alias]]`; suggest `[[Note|Alias]]`.

Sessions and decisions are never scanned or flagged.

## After a snapshot moves a head sheet

When the changed note is a head sheet that `/pfs:snapshot` just synced, flag only:

- (a) planned snapshots of that character whose `t_sort` is greater than the new snapshot's `t_sort` (their plan may be invalidated);
- (b) notes outside `cast/<Name>/`.

List the character's other snapshots in chat only. Baseline and actual snapshots are never flagged (unchanged rule).

## Clearing

When the author says a note is reviewed ("I've reviewed X"), Edit its frontmatter to remove both `needs_review` and `review_reason`.
If the review leads to a change, that change goes through `/pfs:promote` like any other.
