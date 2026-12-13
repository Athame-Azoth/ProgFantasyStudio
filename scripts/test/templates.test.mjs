import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadRegistry } from '../lib/schemas.mjs';
import { lintNote } from '../lib/frontmatter.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const registry = loadRegistry(repoRoot);
const TPL = '<' + '%';
const TEMPLATES_DIR = path.join(repoRoot, '_studio', 'templates');
const FULL_PATH = path.join(TEMPLATES_DIR, 'character-full.md');
const LINE_PATH = path.join(TEMPLATES_DIR, 'character-line.md');
const SCHEMA_PATH = path.join(repoRoot, '_studio', 'schemas', 'character.md');

const BASE_SAMPLE = {
  slug: 'demo',
  display: 'Lin Wei',
  species: 'human',
  factionLine: 'faction: "[[Azure Cloud Sect]]"',
  model: 'cultivation-realms',
  realm: 'Qi Condensation',
  tier: '1',
  year: '3',
  day: '120',
  tsort: '3120',
  tlabel: 'Year 3, day 120',
};
const FULL_SAMPLE = { ...BASE_SAMPLE, name: 'Lin Wei', role: 'rival' };
const LINE_SAMPLE = { ...BASE_SAMPLE, name: 'Old Tam', role: 'minor' };

function readLf(p) {
  return fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
}

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Matches the leading execution block: open tag + '*', body, '-%>' and its newline.
const EXEC_RE = new RegExp('^' + escapeRe(TPL + '*') + '[\\s\\S]*?-%>\\n');
// Matches an output tag: open tag, token, close tag.
const OUT_RE = new RegExp(escapeRe(TPL) + '\\s*([A-Za-z_][A-Za-z0-9_]*)\\s*%>', 'g');

function execBlock(text) {
  const m = text.match(EXEC_RE);
  return m ? m[0] : null;
}

function outputTokens(text) {
  const rest = text.replace(EXEC_RE, '');
  return [...rest.matchAll(OUT_RE)].map((m) => m[1]);
}

function render(text, sample) {
  const rest = text.replace(EXEC_RE, '');
  const out = rest.replace(OUT_RE, (_, tok) => {
    if (!(tok in sample)) throw new Error(`unknown template token: ${tok}`);
    return sample[tok];
  });
  assert.ok(!out.includes(TPL), 'rendered output still contains a Templater tag');
  return out;
}

function schemaBodyHeadings() {
  const text = readLf(SCHEMA_PATH);
  const m = text.match(/^## Body sections\n([\s\S]*?)(?=^## )/m);
  assert.ok(m, 'character schema has a ## Body sections section');
  const heads = [...m[1].matchAll(/^- `(## [^`]+)`/gm)].map((x) => x[1]);
  assert.ok(heads.length >= 7, 'schema lists at least 7 body headings');
  return heads;
}

const templates = [
  ['character-full.md', FULL_PATH],
  ['character-line.md', LINE_PATH],
];

describe('character templates', () => {
  it('the only .md templates are character-full.md and character-line.md (D-24)', () => {
    const mds = fs.readdirSync(TEMPLATES_DIR).filter((f) => f.endsWith('.md')).sort();
    assert.deepEqual(mds, ['character-full.md', 'character-line.md']);
    assert.ok(fs.existsSync(path.join(TEMPLATES_DIR, '.gitkeep')), '.gitkeep stays');
  });

  for (const [label, p] of templates) {
    it(`${label} starts with an execution block that trims into ---`, () => {
      const text = readLf(p);
      assert.ok(text.startsWith(TPL + '*'), 'starts with the exec open tag');
      const block = execBlock(text);
      assert.ok(block, 'has a leading exec block ending in -%> and a newline');
      assert.ok(text.slice(block.length).startsWith('---\n'), 'frontmatter follows the block');
    });

    it(`${label} moves the note, computes t_sort and stays draft`, () => {
      const text = readLf(p);
      assert.ok(text.includes('tp.file.move('));
      assert.ok(text.includes('year * 1000 + day'));
      assert.equal(text.split('status: draft').length - 1, 1);
      assert.ok(!text.includes('status: canon'));
    });

    it(`${label} output tags all refer to declared consts`, () => {
      const text = readLf(p);
      const block = execBlock(text);
      const tokens = outputTokens(text);
      assert.ok(tokens.length > 0);
      for (const tok of new Set(tokens)) {
        assert.ok(block.includes(`const ${tok} =`), `token ${tok} is declared in the exec block`);
      }
    });
  }

  it('full template rejects an empty faction unless the role is mc (D-19)', () => {
    assert.ok(readLf(FULL_PATH).includes('if (role !== "mc" && !faction.trim()) throw new Error('));
  });

  it('full render of an mc without a faction lints clean (D-19)', () => {
    const out = render(readLf(FULL_PATH), { ...FULL_SAMPLE, role: 'mc', factionLine: '' });
    assert.deepEqual(lintNote(out, 'series/demo/cast/Lin Wei/Lin Wei.md', registry), []);
    assert.ok(!out.includes('faction:'));
  });

  for (const [label, p] of templates) {
    it(`${label} offers the love-interest role (D-20)`, () => {
      // once in the suggester labels, once in the values
      assert.equal(readLf(p).split('"love-interest"').length - 1, 2);
    });
  }

  it('full render lints clean as a character note', () => {
    const out = render(readLf(FULL_PATH), FULL_SAMPLE);
    assert.deepEqual(lintNote(out, 'series/demo/cast/Lin Wei/Lin Wei.md', registry), []);
    assert.ok(out.includes('sheet_detail: full'));
    assert.ok(out.includes('faction: "[[Azure Cloud Sect]]"'));
  });

  it('full render carries every schema body section and the body tables', () => {
    const out = render(readLf(FULL_PATH), FULL_SAMPLE);
    for (const h of schemaBodyHeadings()) {
      assert.ok(new RegExp('^' + escapeRe(h) + '$', 'm').test(out), `missing heading ${h}`);
    }
    for (const row of ['| Quality |', '| Technique |', '| Item |']) {
      assert.ok(out.includes(row), `missing table header ${row}`);
    }
  });

  it('line render lints clean as a character note', () => {
    const out = render(readLf(LINE_PATH), LINE_SAMPLE);
    assert.deepEqual(lintNote(out, 'series/demo/cast/Old Tam/Old Tam.md', registry), []);
    assert.ok(out.includes('sheet_detail: line'));
  });

  it('line render carries relationships, wants and snapshot history', () => {
    const out = render(readLf(LINE_PATH), LINE_SAMPLE);
    for (const h of ['## Relationships', '## Wants, wounds and goals', '## Snapshot history']) {
      assert.ok(new RegExp('^' + escapeRe(h) + '$', 'm').test(out), `missing heading ${h}`);
    }
  });

  it('render rejects an unknown token', () => {
    assert.throws(() => render(`---\n${TPL} nope %>\n`, FULL_SAMPLE), /unknown template token/);
  });
});
