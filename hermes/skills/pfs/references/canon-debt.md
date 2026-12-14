# Canon-Debt Ledger

## Model

An issue is a standing canon, progression, or quality concern that the author may dismiss. The ledger is the source of truth; the debt count is derived.

Minimal issue shape:

    {
      "id": "D-0123",
      "kind": "power-creep",
      "summary": "One-line description",
      "status": "open",
      "created": "YYYY-MM-DD"
    }

Statuses:

- `open`: raised or pending, not explicitly dismissed.
- `dismissed-unexplained`: the author explicitly dismissed it without an explanation. This is the only status that counts toward debt.
- `explained`: the author recorded a reason. It does not count.
- `resolved`: the issue was resolved, revised, or made moot. It does not count.

## Count

    debt = number of issues with status dismissed-unexplained

An explicit dismiss is required. Silence is pending, not a write-off. Do not increment debt because the agent raised an issue and the author did not answer.

Operations:

- Dismiss an open issue: it becomes `dismissed-unexplained`. Repeat dismissal is idempotent.
- Explain an open or dismissed issue: it becomes `explained`. Debt decrements.
- Resolve an open, dismissed, or explained issue: it becomes `resolved`. Debt decrements.
- Explaining or resolving a missing or already terminal issue does not invent debt.

## Reporting

When the ledger changes materially, give a compact note. Include what changed and the debt before and after if the count changed. The author can ignore, revise, or explain.

At a checkpoint, show the counted issues in a short list with one-line context, not the whole ledger. The list is for triage, not a full audit.

## Power creep

Power creep is not automatically debt. Small, earned increases, especially on the secondary axis, are normal. Power creep enters the ledger when it is unexplained or unearned. A dismissed power-creep concern counts like any other unexplained write-off.

## No weighted categories

Do not create separate weighted scores or floating variables for power creep, pacing, roster overlap, or other issues. They create context rot. Use one count and ledger detail for search and triage.

## Status

The count is an attention metric, not a quality score, and not a publication gate. A high count can be a working draft; a low count can still hide a bad story.