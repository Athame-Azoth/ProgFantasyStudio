import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadRegistry } from '../lib/schemas.mjs';
import { lintNote } from '../lib/frontmatter.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const registry = loadRegistry(repoRoot);
const REL = 'series/demo/cast/Mo Chen/Mo Chen.md';

// A full sheet without role or faction. Inline fixture, never a vault file.
const FULL_FIELDS = [
  'type: character',
  'status: draft',
  'schema_version: 1',
  'series: demo',
  'sheet_detail: full',
  'display_name: "Mo Chen"',
  'species: human',
  'progression_model: cultivation-realms',
  'realm: "Qi Condensation"',
  'realm_tier: 1',
  't_year: 3',
  't_day: 120',
  't_sort: 3120',
];

function sheet(role, extra = [], drop = []) {
  const lines = FULL_FIELDS.filter((l) => !drop.some((k) => l.startsWith(k + ':')));
  lines.push(`role: ${role}`, ...extra);
  return '---\n' + lines.join('\n') + '\n---\n# Mo Chen\n\nA sheet.\n';
}

function has(findings, ...needles) {
  return findings.some((f) => needles.every((n) => f.includes(n)));
}

describe('conditional faction requirement (D-19)', () => {
  it('an mc full sheet may omit faction', () => {
    assert.deepEqual(lintNote(sheet('mc'), REL, registry), []);
  });
  it('an mc full sheet may leave faction empty', () => {
    assert.deepEqual(lintNote(sheet('mc', ['faction:']), REL, registry), []);
  });
  it('an mc full sheet may name a faction', () => {
    assert.deepEqual(lintNote(sheet('mc', ['faction: "[[Azure Sect]]"']), REL, registry), []);
  });
  for (const role of ['heroine', 'love-interest', 'rival']) {
    it(`a ${role} full sheet without faction is reported`, () => {
      const findings = lintNote(sheet(role), REL, registry);
      assert.ok(has(findings, 'missing required key `faction`'), findings.join('\n'));
    });
  }
  it('the mc exemption covers faction only', () => {
    const findings = lintNote(sheet('mc', [], ['species']), REL, registry);
    assert.ok(has(findings, 'missing required key `species`'), findings.join('\n'));
  });
  it('the registry carries exempt_full and loads without errors', () => {
    assert.deepEqual(registry.types.character.exempt_full, { mc: ['faction'] });
    assert.deepEqual(registry.errors, []);
  });
});
