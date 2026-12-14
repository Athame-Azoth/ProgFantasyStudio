# Canon and Publication Lifecycle

## Draft and live

- An edit can create a snapshot, but an unstamped snapshot is not live canon.
- A stamp creates a new live snapshot.
- The new live version supersedes the old. Old versions are history.
- The stamp is metadata. A folder move is optional and must not be the authority.

## Stamp

A per-project publication profile defines cadence and required fields. For a serial, chapter by chapter; for a book release, book by book; whatever else the project uses.

The stamp should record at least:

- platform
- URL or identifier, supplied by the author
- chapter or book number
- publication date
- version or draft identifier
- any project-specific fields, such as language, content rating, or series/book title

Do not invent URLs, identifiers, or platform fields. Missing required fields block the stamp. Re-stamping creates a new live snapshot and keeps the old one. Pulling or unpublishing is a separate event with its own record.

## Checks at stamp time

At stamp time, classify the proposed change:

- No conflict: proceed.
- Conflict with current live canon elsewhere:
  - Correction: proceed with a note. It resolves an inconsistency.
  - Accepted retcon: record the override; the new live version wins.
  - Neither: hard stop. Do not stamp until the author resolves it.
- Conflict only with superseded versions: warning. Foreground it if old readers might remember it; otherwise a lower-visibility note. The author decides whether to favor the retcon.
- Unstamped draft with a conflict: warning. Drafting is exploratory.

A correction is not a new contradiction. Most published edits are number fixes; those should proceed with a note and an impact check.

## Hitlists

When a fact or canon state changes, provide a hitlist at chapter and line level:

- chapter
- line
- short quote
- why the hit might matter
- whether the version is live or superseded

Line numbers drift, so the quote is the anchor. Keep the list short. Say when the system cannot establish a dependency rather than pretending the impact analysis is complete.

## Superseded versions

If the new live version trumps the old, an old version is history. A contradiction with it is a warning, not a hard stop, unless the author treats it as a retcon. The system cannot know what readers remember; flag central facts and ask.

## Verification

Use the policy helper and tests for classification. The plugin tools for stamping, hitlists, and ledger edits are the next increment. Until then, run the policy tests and keep the author in the decision loop.