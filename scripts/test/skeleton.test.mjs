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
    for (const needle of ['status: canon', 'facets: []', 'tone: unset', 'heat: unset', 'primary_axis: unset', '[[series/demo/parking/PARKING|PARKING]]', '/pfs:promote --direct set composition']) {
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

describe('series/ACTIVE.md', () => {
  const activePath = path.join(repoRoot, 'series', 'ACTIVE.md');

  it('exists with a string active slug and an H1', () => {
    assert.ok(fs.existsSync(activePath));
    const split = splitFrontmatter(readLf(activePath));
    assert.ok(!split.error, 'ACTIVE.md needs frontmatter');
    const yamlText = split.yaml;
    const data = YAML.parse(yamlText);
    assert.equal(typeof data.active, 'string');
    assert.ok(data.active === '' || /^[a-z0-9][a-z0-9-]*$/.test(data.active));
    const body = split.body;
    assert.ok(/^# /m.test(body), 'ACTIVE.md body needs an H1');
  });

  it('is out of lint scope', () => {
    assert.equal(inScope('series/ACTIVE.md'), false);
  });
});

describe('new-series skill', () => {
  const skillPath = path.join(repoRoot, '.claude', 'skills', 'pfs', 'skills', 'new-series', 'SKILL.md');

  it('has plugin frontmatter and a real workflow body', () => {
    const split = splitFrontmatter(readLf(skillPath));
    const data = YAML.parse(split.yaml);
    assert.equal(data.name, 'new-series');
    assert.equal(data['disable-model-invocation'], true);
    const body = split.body;
    assert.ok(!body.includes('Not built yet'));
    for (const needle of ['$ARGUMENTS', '_studio/skeleton/SKELETON.md', 'series/ACTIVE.md', 'STATE.md', 'slug', 'logline']) {
      assert.ok(body.includes(needle), `skill body missing ${needle}`);
    }
  });

  it('has the optional composition step (D-14, D-15, D-20)', () => {
    const body = splitFrontmatter(readLf(skillPath)).body;
    for (const needle of ['canon-query.mjs composition', 'primary_axis', 'series-composition', 'promote/composition.md', 'no decision is written', 'Write heat values']) {
      assert.ok(body.includes(needle), `skill body missing ${needle}`);
    }
    assert.ok(!body.includes('Write facet, tone or heat values.'), 'old Never bullet still present');
  });
});
