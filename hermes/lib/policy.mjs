export const POLICY_VERSION = '0.1.0';

export const ISSUE_STATUS = Object.freeze({
  OPEN: 'open',
  DISMISSED_UNEXPLAINED: 'dismissed-unexplained',
  EXPLAINED: 'explained',
  RESOLVED: 'resolved',
});

export function classifyChange(input) {
  const {
    proposedStamped = false,
    conflictsCurrentLive = false,
    conflictsSuperseded = false,
    correction = false,
    retcon = false,
  } = input ?? {};

  if (!proposedStamped) {
    if (conflictsCurrentLive || conflictsSuperseded) {
      return { severity: 'warning', code: 'draft-conflict' };
    }
    return { severity: 'none', code: 'draft-clean' };
  }

  if (retcon) return { severity: 'override', code: 'retcon' };
  if (correction) return { severity: 'note', code: 'correction' };
  if (conflictsCurrentLive) return { severity: 'hard-stop', code: 'current-canon-conflict' };
  if (conflictsSuperseded) return { severity: 'warning', code: 'superseded-conflict' };
  return { severity: 'none', code: 'clean' };
}

export function countDebt(issues) {
  return issues.filter((issue) => issue.status === ISSUE_STATUS.DISMISSED_UNEXPLAINED).length;
}

export function ledgerReport(issues) {
  const counts = {
    [ISSUE_STATUS.OPEN]: 0,
    [ISSUE_STATUS.DISMISSED_UNEXPLAINED]: 0,
    [ISSUE_STATUS.EXPLAINED]: 0,
    [ISSUE_STATUS.RESOLVED]: 0,
  };

  for (const issue of issues) {
    counts[issue.status] = (counts[issue.status] ?? 0) + 1;
  }

  return { debt: countDebt(issues), counts };
}

export function dismissIssue(issues, id) {
  return issues.map((issue) => (
    issue.id === id && issue.status === ISSUE_STATUS.OPEN
      ? { ...issue, status: ISSUE_STATUS.DISMISSED_UNEXPLAINED }
      : issue
  ));
}

export function explainIssue(issues, id) {
  return issues.map((issue) => (
    issue.id === id
      && (issue.status === ISSUE_STATUS.OPEN || issue.status === ISSUE_STATUS.DISMISSED_UNEXPLAINED)
      ? { ...issue, status: ISSUE_STATUS.EXPLAINED }
      : issue
  ));
}

export function resolveIssue(issues, id) {
  return issues.map((issue) => (
    issue.id === id && issue.status !== ISSUE_STATUS.RESOLVED
      ? { ...issue, status: ISSUE_STATUS.RESOLVED }
      : issue
  ));
}

export function formatHitlist(hits) {
  return hits.map((hit) => {
    const status = hit.versionStatus ?? hit.status ?? 'unknown';
    const line = hit.line == null ? '?' : hit.line;
    const quote = hit.quote ? ` "${hit.quote}"` : '';
    const why = hit.why ? ` — ${hit.why}` : '';
    return `${hit.chapter} L${line} [${status}]${quote}${why}`;
  }).join('\n');
}