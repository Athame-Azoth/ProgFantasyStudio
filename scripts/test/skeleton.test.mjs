import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';
import { loadRegistry } from '../lib/schemas.mjs';
import { splitFrontmatter, inScope, lintNote } from '../lib/frontmatter.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const registry = loadRegistry(repoRoot);
const SKELETON_REL = '_studio/skeleton/SKELETON.md';
const SKELETON_PATH = path.join(repoRoot, '_studio', 'skeleton', 'SKELETON.md');
const TPL = '<' + '%';

function readLf(p) {
  return fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
}

function skeletonText() {
  return readLf(SKELETON_PATH);
}

function seriesFiles(text) {
  const re = /^````md series-file (\S+)\n([\s\S]*?)\n````[ \t]*$/gm;
  const out = {};
  for (const m of text.matchAll(re)) out[m[1]] = m[2] + '\n';
  return out;
}

function folders(text) {
  const m = text.match(/^```text series-folders\n([\s\S]*?)\n```/m);
  return m ? m[1].split('\n').map((s) => s.trim()).filter(Boolean) : null;
}

function substitute(body) {
  return body
    .replaceAll('{{slug}}', 'demo')
    .replaceAll('{{title}}', 'Ashfall')
    .replaceAll('{{logline}}', 'A test logline.')
    .replaceAll('{{date}}', '2026-01-15');
}

function walk(dir, acc = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, acc);
    else acc.push(p);
  }
  return acc;
}

describe('series skeleton', () => {
  it('lists exactly the six series folders', () => {
    assert.deepEqual(folders(skeletonText()), ['sessions', 'decisions', 'parking', 'world', 'system', 'cast']);
  });

  it('has exactly the three series-file targets', () => {
    assert.deepEqual(Object.keys(seriesFiles(skeletonText())).sort(), ['CLAUDE.md', 'STATE.md', 'parking/PARKING.md']);
  });

  it('leaves no placeholder after substitution', () => {
    for (const [target, body] of Object.entries(seriesFiles(skeletonText()))) {
      assert.ok(!substitute(body).includes('{{'), `placeholder left in ${target}`);
    }
  });

  it('STATE body lints clean and has unset placeholders', () => {
    const state = substitute(seriesFiles(skeletonText())['STATE.md']);
    assert.deepEqual(lintNote(state, 'series/demo/STATE.md', registry), []);
    for (const needle of ['status: canon', 'facets: []', 'tone: unset', 'heat: unset', 'primary_axis: unset', '[[series/demo/parking/PARKING|PARKING]]']) {
      assert.ok(state.includes(needle), `STATE missing ${needle}`);
    }
  });

  it('CLAUDE body is short and out of lint scope', () => {
    const claude = substitute(seriesFiles(skeletonText())['CLAUDE.md']);
    assert.equal(inScope('series/demo/CLAUDE.md'), false);
    assert.ok(claude.split('\n').length < 60, 'series CLAUDE.md must stay under 60 lines');
  });

  it('PARKING body is a frontmatter-free Bases index', () => {
    const parking = substitute(seriesFiles(skeletonText())['parking/PARKING.md']);
    assert.equal(inScope('series/demo/parking/PARKING.md'), false);
    assert.ok(!parking.startsWith('---'));
    assert.ok(parking.startsWith('# Parking lot'));
    assert.ok(parking.includes('```base'));
    assert.ok(parking.includes('file.inFolder("series/demo/parking")'));
    assert.ok(parking.includes('type == "parking"'));
  });

  it('SKELETON.md itself lints clean and has no Templater syntax', () => {
    const text = skeletonText();
    assert.deepEqual(lintNote(text, SKELETON_REL, registry), []);
    assert.ok(!text.includes(TPL));
  });

  it('no CLAUDE.md exists under _studio/', () => {
    const hits = walk(path.join(repoRoot, '_studio')).filter((p) => path.basename(p) === 'CLAUDE.md');
    assert.deepEqual(hits, []);
  });
});
