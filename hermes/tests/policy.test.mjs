import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ISSUE_STATUS,
  classifyChange,
  countDebt,
  dismissIssue,
  explainIssue,
  formatHitlist,
  ledgerReport,
  resolveIssue,
} from '../lib/policy.mjs';

test('an unstamped conflict is a warning, not a hard stop', () => {
  const result = classifyChange({
    proposedStamped: false,
    conflictsCurrentLive: true,
  });
  assert.equal(result.severity, 'warning');
  assert.equal(result.code, 'draft-conflict');
});

test('a stamped clean change is no conflict', () => {
  const result = classifyChange({ proposedStamped: true });
  assert.equal(result.severity, 'none');
  assert.equal(result.code, 'clean');
});

test('a stamped current-canon conflict is a hard stop', () => {
  const result = classifyChange({
    proposedStamped: true,
    conflictsCurrentLive: true,
  });
  assert.equal(result.severity, 'hard-stop');
  assert.equal(result.code, 'current-canon-conflict');
});

test('a stamped correction is a note, not a hard stop', () => {
  const result = classifyChange({
    proposedStamped: true,
    conflictsCurrentLive: true,
    correction: true,
  });
  assert.equal(result.severity, 'note');
  assert.equal(result.code, 'correction');
});

test('a stamped retcon is an explicit override', () => {
  const result = classifyChange({
    proposedStamped: true,
    conflictsCurrentLive: true,
    retcon: true,
  });
  assert.equal(result.severity, 'override');
  assert.equal(result.code, 'retcon');
});

test('a superseded-only conflict is a warning', () => {
  const result = classifyChange({
    proposedStamped: true,
    conflictsSuperseded: true,
  });
  assert.equal(result.severity, 'warning');
  assert.equal(result.code, 'superseded-conflict');
});

test('both current and superseded conflicts hard stop on current canon', () => {
  const result = classifyChange({
    proposedStamped: true,
    conflictsCurrentLive: true,
    conflictsSuperseded: true,
  });
  assert.equal(result.severity, 'hard-stop');
});

test('silence is not a dismiss; only explicit dismissal adds debt', () => {
  const issues = [{ id: 'D-1', status: ISSUE_STATUS.OPEN }];
  assert.equal(countDebt(issues), 0);
  assert.equal(ledgerReport(issues).debt, 0);
});

test('an explicit dismiss adds debt, and repeat dismissal is idempotent', () => {
  const issues = [{ id: 'D-1', status: ISSUE_STATUS.OPEN }];
  const dismissed = dismissIssue(issues, 'D-1');
  assert.equal(countDebt(dismissed), 1);
  assert.equal(countDebt(dismissIssue(dismissed, 'D-1')), 1);
});

test('explaining or resolving decrements debt', () => {
  const dismissed = dismissIssue([{ id: 'D-1', status: ISSUE_STATUS.OPEN }], 'D-1');
  assert.equal(countDebt(explainIssue(dismissed, 'D-1')), 0);
  assert.equal(countDebt(resolveIssue(dismissed, 'D-1')), 0);
});

test('explaining an open issue also removes it from debt', () => {
  const issues = [{ id: 'D-1', status: ISSUE_STATUS.OPEN }];
  assert.equal(countDebt(explainIssue(issues, 'D-1')), 0);
});

test('hitlist output is chapter, line, status, quote, and why', () => {
  const output = formatHitlist([{
    chapter: 'Ch. 4',
    line: 12,
    versionStatus: 'superseded',
    quote: 'the cap is 99',
    why: 'the new cap changes this number',
  }]);
  assert.match(output, /Ch\. 4 L12 \[superseded\]/);
  assert.match(output, /the cap is 99/);
  assert.match(output, /changes this number/);
});