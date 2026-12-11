import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const hook = path.join(repoRoot, 'scripts', 'lint-frontmatter.mjs');
const TPL = '<' + '%';

const GOOD = [
  '---',
  'type: character',
  'status: draft',
  'schema_version: 1',
  'series: demo',
  'role: minor',
  'sheet_detail: line',
  'realm: "Qi Condensation"',
  'realm_tier: 1',
  't_sort: 3120',
  '---',
  '# Mo Chen',
  '',
  'A minor disciple.',
  '',
].join('\n');
const BAD = GOOD.replace('realm_tier: 1', 'realm_tier: "1"');

function write(root, rel, content) {
  const p = path.join(root, ...rel.split('/'));
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content);
  return p;
}

function run(projectDir, input, mode = 'write') {
  const r = spawnSync(process.execPath, [hook, '--mode', mode], {
    input: typeof input === 'string' ? input : JSON.stringify(input),
    env: { ...process.env, CLAUDE_PROJECT_DIR: projectDir },
    encoding: 'utf8',
  });
  return r;
}

function context(stdout) {
  const j = JSON.parse(stdout);
  assert.equal(j.hookSpecificOutput.hookEventName, 'PostToolUse');
  return j.hookSpecificOutput.additionalContext;
}

describe('lint-frontmatter hook', () => {
  let tmp;
  let bare;
  before(() => {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pfs-hook-'));
    fs.cpSync(path.join(repoRoot, '_studio', 'schemas'), path.join(tmp, '_studio', 'schemas'), { recursive: true });
    bare = fs.mkdtempSync(path.join(os.tmpdir(), 'pfs-hook-'));
  });
  after(() => {
    fs.rmSync(tmp, { recursive: true, force: true });
    fs.rmSync(bare, { recursive: true, force: true });
  });

  it('prints nothing for a good note', () => {
    const p = write(tmp, 'series/demo/cast/Good/Good.md', GOOD);
    const r = run(tmp, { tool_name: 'Write', tool_input: { file_path: p }, cwd: tmp });
    assert.equal(r.status, 0);
    assert.equal(r.stdout, '');
  });

  it('reports findings for a bad note in write mode', () => {
    const p = write(tmp, 'series/demo/cast/Bad/Bad.md', BAD);
    const r = run(tmp, { tool_name: 'Write', tool_input: { file_path: p }, cwd: tmp });
    assert.equal(r.status, 0);
    const c = context(r.stdout);
    assert.ok(c.startsWith('Frontmatter lint (write)'), c);
    assert.ok(c.includes('realm_tier'), c);
    assert.ok(c.includes('series/demo/cast/Bad/Bad.md'), c);
  });

  it('uses the read-mode wording in read mode', () => {
    const p = write(tmp, 'series/demo/cast/Bad2/Bad2.md', BAD);
    const r = run(tmp, { tool_name: 'Read', tool_input: { file_path: p }, cwd: tmp }, 'read');
    assert.equal(r.status, 0);
    assert.ok(context(r.stdout).startsWith('Frontmatter lint (read)'));
  });

  it('ignores out-of-scope folders', () => {
    const p = write(tmp, 'scripts/x.md', BAD);
    const r = run(tmp, { tool_name: 'Write', tool_input: { file_path: p }, cwd: tmp });
    assert.equal(r.status, 0);
    assert.equal(r.stdout, '');
  });

  it('ignores _studio/templates', () => {
    const p = write(tmp, '_studio/templates/t.md', `---\ntype: character\n---\n${TPL} tp.file.title %>\n`);
    const r = run(tmp, { tool_name: 'Write', tool_input: { file_path: p }, cwd: tmp });
    assert.equal(r.status, 0);
    assert.equal(r.stdout, '');
  });

  it('ignores files outside the project', () => {
    const p = write(bare, 'series/demo/Outside.md', BAD);
    const r = run(tmp, { tool_name: 'Write', tool_input: { file_path: p }, cwd: tmp });
    assert.equal(r.status, 0);
    assert.equal(r.stdout, '');
  });

  it('ignores input without tool_input', () => {
    const r = run(tmp, { tool_name: 'Write', cwd: tmp });
    assert.equal(r.status, 0);
    assert.equal(r.stdout, '');
  });

  it('ignores a file that does not exist', () => {
    const r = run(tmp, { tool_name: 'Write', tool_input: { file_path: path.join(tmp, 'series', 'gone.md') }, cwd: tmp });
    assert.equal(r.status, 0);
    assert.equal(r.stdout, '');
  });

  it('reports that it could not run when the registry is missing', () => {
    const p = write(bare, 'series/demo/cast/Mo/Mo.md', GOOD);
    const r = run(bare, { tool_name: 'Write', tool_input: { file_path: p }, cwd: bare });
    assert.equal(r.status, 0);
    assert.ok(context(r.stdout).includes('could not run'));
  });

  it('reports that it could not run on malformed stdin, still exit 0', () => {
    const r = run(tmp, 'not json');
    assert.equal(r.status, 0);
    assert.ok(context(r.stdout).includes('could not run'));
  });
});
