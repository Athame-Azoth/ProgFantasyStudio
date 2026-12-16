import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  CHECKS,
  validateSchemas,
  validateDuplicateNames,
  validateLinksAndOrphans,
  validateAsOf,
  validateSnapshotImmutability,
  validateHarnessPurity,
  validateTemplates,
  validateVault,
  formatValidation,
} from '../lib/validate.mjs';
import { buildLifecycleVault, LIFECYCLE_SNAPSHOTS } from './lifecycle-series.mjs';

const tempDirs = [];

function makeTempVault() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pfs-validate-'));
  tempDirs.push(dir);
  return dir;
}

function writeFile(root, relPosix, content) {
  const abs = path.join(root, ...relPosix.split('/'));
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, content, 'utf8');
}

function seedMinimalSchemas(root) {
  writeFile(root, '_studio/schemas/_fields.md', [
    '---',
    'type: schema',
    'status: canon',
    'schema_version: 1',
    'schema_for: fields',
    '---',
    '# Fields',
    '',
    '```yaml pfs-fields',
    'fields:',
    '  type:',
    '    kind: text',
    '  status:',
    '    kind: text',
    '    enum: [idea, draft, proposed, canon, rejected, superseded]',
    '  schema_version:',
    '    kind: int',
    '  schema_for:',
    '    kind: text',
    '  series:',
    '    kind: text',
    '  role:',
    '    kind: text',
    '    enum: [mc, heroine, love-interest, rival, mentor, villain, supporting, minor]',
    '  sheet_detail:',
    '    kind: text',
    '    enum: [full, line]',
    '  realm:',
    '    kind: text',
    '  realm_tier:',
    '    kind: int',
    '  t_sort:',
    '    kind: int',
    '  display_name:',
    '    kind: text',
    '  species:',
    '    kind: text',
    '  faction:',
    '    kind: link',
    '  progression_model:',
    '    kind: text',
    '  as_of:',
    '    kind: link',
    '  sources:',
    '    kind: links',
    '  affects:',
    '    kind: links',
    '  active:',
    '    kind: text',
    '  tone_id:',
    '    kind: text',
    'patterns:',
    '  "stat_[a-z][a-z0-9_]*":',
    '    kind: int',
    '```',
    '',
  ].join('\n'));

  writeFile(root, '_studio/schemas/schema.md', [
    '---',
    'type: schema',
    'status: canon',
    'schema_version: 1',
    'schema_for: schema',
    '---',
    '# Schema',
    '',
    '```yaml pfs-schema',
    'type: schema',
    'version: 1',
    'required: [type, status, schema_version, schema_for]',
    '```',
    '',
  ].join('\n'));

  writeFile(root, '_studio/schemas/state.md', [
    '---',
    'type: schema',
    'status: canon',
    'schema_version: 1',
    'schema_for: state',
    '---',
    '# State',
    '',
    '```yaml pfs-schema',
    'type: state',
    'version: 1',
    'required: [type, status, schema_version, series]',
    '```',
    '',
  ].join('\n'));

  writeFile(root, '_studio/schemas/tone.md', [
    '---',
    'type: schema',
    'status: canon',
    'schema_version: 1',
    'schema_for: tone',
    '---',
    '# Tone',
    '',
    '```yaml pfs-schema',
    'type: tone',
    'version: 1',
    'required: [type, status, schema_version, tone_id]',
    '```',
    '',
  ].join('\n'));

  writeFile(root, '_studio/schemas/character.md', [
    '---',
    'type: schema',
    'status: canon',
    'schema_version: 1',
    'schema_for: character',
    '---',
    '# Character',
    '',
    '## Body sections',
    '',
    '- `## Attributes and qualities`',
    '- `## Skills and techniques`',
    '- `## Equipment, treasures and resources`',
    '- `## Relationships`',
    '- `## Wants, wounds and goals`',
    '- `## Voice` (optional)',
    '- `## Snapshot history`',
    '',
    '```yaml pfs-schema',
    'type: character',
    'version: 1',
    'required: [type, status, schema_version, series, role, sheet_detail, realm, realm_tier, t_sort]',
    'required_full: [display_name, species, faction, progression_model]',
    'exempt_full: { mc: [faction] }',
    'optional: [as_of, sources]',
    'patterns: ["stat_[a-z][a-z0-9_]*"]',
    '```',
    '',
  ].join('\n'));
}

function seedTypesJson(root, overrides = {}) {
  const types = {
    type: 'text',
    status: 'text',
    schema_version: 'number',
    schema_for: 'text',
    series: 'text',
    role: 'text',
    sheet_detail: 'text',
    realm: 'text',
    realm_tier: 'number',
    t_sort: 'number',
    display_name: 'text',
    species: 'text',
    faction: 'text',
    progression_model: 'text',
    as_of: 'text',
    sources: 'multitext',
    affects: 'multitext',
    active: 'text',
    tone_id: 'text',
    ...overrides,
  };
  writeFile(root, '.obsidian/types.json', JSON.stringify({ types }, null, 2) + '\n');
}

afterEach(() => {
  while (tempDirs.length) {
    fs.rmSync(tempDirs.pop(), { recursive: true, force: true });
  }
});

describe('CHECKS constant', () => {
  it('lists all 8 check keys in order', () => {
    assert.deepEqual(CHECKS, [
      'schema',
      'duplicates',
      'links',
      'orphans',
      'as-of',
      'immutability',
      'purity',
      'templates',
    ]);
  });
});

describe('validateSchemas', () => {
  it('passes on a clean minimal vault and skips EXCLUDED_BASENAMES and dashboard.base', () => {
    const root = makeTempVault();
    seedMinimalSchemas(root);
    seedTypesJson(root);
    writeFile(root, 'series/ACTIVE.md', '---\nactive: "alpha"\n---\n# Active\n');
    writeFile(root, 'series/alpha/CLAUDE.md', '# Alpha without frontmatter\n');
    writeFile(root, 'series/alpha/DASHBOARD.md', '# Dashboard without frontmatter\n');
    writeFile(root, 'series/alpha/BANNED-NAMES.md', '# Banned\n');
    writeFile(root, 'series/alpha/parking/PARKING.md', '# Parking\n');
    writeFile(root, 'series/alpha/dashboard.base', 'views: []\n');
    writeFile(root, 'series/alpha/STATE.md', '---\ntype: state\nstatus: canon\nschema_version: 1\nseries: alpha\n---\n# State\n');

    const res = validateSchemas(root);
    assert.deepEqual(res.findings, []);
    assert.deepEqual(res.warnings, []);
  });

  it('flags off-schema frontmatter via lintNote', () => {
    const root = makeTempVault();
    seedMinimalSchemas(root);
    seedTypesJson(root);
    writeFile(root, 'series/ACTIVE.md', '---\nactive: ""\n---\n# Active\n');
    writeFile(root, 'series/alpha/STATE.md', '---\ntype: state\nstatus: bogus\nschema_version: 1\nseries: alpha\n---\n# State\n');

    const res = validateSchemas(root);
    assert.ok(res.findings.some((f) => f.code === 'SCHEMA' && f.file === 'series/alpha/STATE.md'));
  });

  it('flags registry errors', () => {
    const root = makeTempVault();
    seedMinimalSchemas(root);
    seedTypesJson(root);
    writeFile(root, '_studio/schemas/bad.md', '---\ntype: schema\nstatus: canon\nschema_version: 1\nschema_for: bad\n---\n# Bad\n\n```yaml pfs-schema\ntype: bad\nversion: 1\nrequired: [type, status, schema_version, undeclared_xyz]\n```\n');

    const res = validateSchemas(root);
    assert.ok(res.findings.some((f) => f.code === 'SCHEMA' && f.detail.includes('undeclared_xyz')));
  });

  it('flags .obsidian/types.json mismatches and warns when missing', () => {
    const root = makeTempVault();
    seedMinimalSchemas(root);
    const missingRes = validateSchemas(root);
    assert.ok(missingRes.warnings.some((w) => w.file === '.obsidian/types.json'));

    seedTypesJson(root, { t_sort: 'text' });
    const mismatchRes = validateSchemas(root);
    assert.ok(mismatchRes.findings.some((f) => f.code === 'SCHEMA' && f.file === '.obsidian/types.json' && f.detail.includes('t_sort')));
  });

  it('flags invalid series/ACTIVE.md pointers while allowing empty active', () => {
    const root = makeTempVault();
    seedMinimalSchemas(root);
    seedTypesJson(root);

    writeFile(root, 'series/ACTIVE.md', '---\nactive: ""\n---\n# Active\n');
    assert.deepEqual(validateSchemas(root).findings, []);

    writeFile(root, 'series/ACTIVE.md', '---\nactive: "Bad Slug!"\n---\n# Active\n');
    assert.ok(validateSchemas(root).findings.some((f) => f.code === 'SCHEMA' && f.file === 'series/ACTIVE.md'));

    writeFile(root, 'series/ACTIVE.md', '---\nactive: "missing-series"\n---\n# Active\n');
    assert.ok(validateSchemas(root).findings.some((f) => f.code === 'SCHEMA' && f.file === 'series/ACTIVE.md'));
  });
});

describe('validateDuplicateNames', () => {
  it('allows documented fixed per-series, studio, and per-facet basenames', () => {
    const root = makeTempVault();
    for (const s of ['alpha', 'beta']) {
      writeFile(root, `series/${s}/STATE.md`, '# State\n');
      writeFile(root, `series/${s}/CLAUDE.md`, '# Claude\n');
      writeFile(root, `series/${s}/DASHBOARD.md`, '# Dash\n');
      writeFile(root, `series/${s}/BANNED-NAMES.md`, '# Banned\n');
      writeFile(root, `series/${s}/parking/PARKING.md`, '# Park\n');
      writeFile(root, `series/${s}/queries/as-of.md`, '# As-of\n');
    }
    for (const f of ['skin.xianxia', 'skin.modern']) {
      for (const n of ['MODULE.md', 'conventions.md', 'checklist.md', 'sheet-fields.md', 'tropes.md', 'prompts.md']) {
        writeFile(root, `_studio/facets/${f}/${n}`, `# ${n}\n`);
      }
    }
    writeFile(root, '_studio/naming/BANNED-NAMES.md', '# Studio banned\n');
    writeFile(root, 'README.md', '# Readme\n');
    writeFile(root, 'CLAUDE.md', '# Root Claude\n');

    const res = validateDuplicateNames(root);
    assert.deepEqual(res.findings, []);
  });

  it('flags case-insensitive duplicate content basenames across series', () => {
    const root = makeTempVault();
    writeFile(root, 'series/alpha/cast/Lin Wei/Lin Wei.md', '# Lin Wei\n');
    writeFile(root, 'series/beta/cast/lin wei/lin wei.md', '# lin wei\n');
    writeFile(root, 'series/alpha/world/Reckoning of Tides.md', '# Cal\n');
    writeFile(root, 'series/beta/world/Reckoning of Tides.md', '# Cal\n');

    const res = validateDuplicateNames(root);
    assert.equal(res.findings.length, 2);
    assert.ok(res.findings.every((f) => f.code === 'DUPLICATE_NAME'));
  });

  it('flags same-named query-note copies across series (only as-of.md repeats)', () => {
    const root = makeTempVault();
    writeFile(root, 'series/alpha/queries/as-of-copy.md', '# A\n');
    writeFile(root, 'series/beta/queries/as-of-copy.md', '# B\n');

    const res = validateDuplicateNames(root);
    assert.deepEqual(res.findings.map((f) => f.code), ['DUPLICATE_NAME']);
  });

  it('flags per-facet reserved names appearing twice outside _studio/facets/*/', () => {
    const root = makeTempVault();
    writeFile(root, 'series/alpha/world/checklist.md', '# A\n');
    writeFile(root, 'series/beta/world/checklist.md', '# B\n');

    const res = validateDuplicateNames(root);
    assert.equal(res.findings.length, 1);
    assert.equal(res.findings[0].code, 'DUPLICATE_NAME');
    assert.ok(res.findings[0].detail.includes('checklist.md'));
  });
});

describe('validateLinksAndOrphans', () => {
  it('resolves valid wikilinks, ignores fenced/inline code, and strips escaped table pipes', () => {
    const root = makeTempVault();
    seedMinimalSchemas(root);
    writeFile(root, '_studio/STUDIO.md', '| Tone | Link |\n|---|---|\n| Cinematic | [[_studio/tones/cinematic\\|Cinematic]] |\n');
    writeFile(root, '_studio/tones/cinematic.md', '---\ntype: tone\nstatus: canon\nschema_version: 1\ntone_id: cinematic\n---\n# Cinematic\n');
    writeFile(root, 'series/alpha/CLAUDE.md', 'Example: `[[<slug>-D-0001-<topic>]]`\n\n```md\n[[NonexistentInFence]]\n```\n\nSee [[series/alpha/STATE|STATE]].\n');
    writeFile(root, 'series/alpha/STATE.md', '---\ntype: state\nstatus: canon\nschema_version: 1\nseries: alpha\n---\n# State\n\n- [[Lin Wei]]\n- [[_studio/tones/cinematic|Cinematic]]\n');
    writeFile(root, 'series/alpha/cast/Lin Wei/Lin Wei.md', '---\ntype: character\nstatus: canon\nschema_version: 1\nseries: alpha\nrole: mc\nsheet_detail: full\ndisplay_name: "Lin Wei"\nspecies: human\nprogression_model: cult\nrealm: Mortal\nrealm_tier: 0\nt_sort: 1000\n---\n# Lin Wei\n');

    const res = validateLinksAndOrphans(root);
    assert.deepEqual(res.findings, []);
  });

  it('skips outbound checks on _studio/schemas/, _studio/skeleton/, and _studio/templates/', () => {
    const root = makeTempVault();
    writeFile(root, '_studio/schemas/example.md', '# Example\n\nSee [[Placeholder Note]] and [[Alias]].\n');
    writeFile(root, '_studio/skeleton/SKELETON.md', '# Skeleton\n\n[[Placeholder Skeleton]]\n');
    writeFile(root, '_studio/templates/character-full.md', '# Template\n\n[[Placeholder Template]]\n');

    const res = validateLinksAndOrphans(root);
    assert.deepEqual(res.findings, []);
  });

  it('flags BROKEN_LINK for missing targets and AMBIGUOUS_LINK for bare links to exempt repeating basenames', () => {
    const root = makeTempVault();
    writeFile(root, 'series/alpha/STATE.md', '---\ntype: state\nstatus: canon\nschema_version: 1\nseries: alpha\n---\n# State\n\nSee [[Missing Target]] and [[STATE]] and [[MODULE]].\n');
    writeFile(root, '_studio/facets/skin.xianxia/MODULE.md', '# Module\n');

    const res = validateLinksAndOrphans(root);
    assert.ok(res.findings.some((f) => f.code === 'BROKEN_LINK' && f.detail.includes('Missing Target')));
    assert.ok(res.findings.some((f) => f.code === 'AMBIGUOUS_LINK' && f.detail.includes('STATE')));
    assert.ok(res.findings.some((f) => f.code === 'AMBIGUOUS_LINK' && f.detail.includes('MODULE')));
  });

  it('does not report the top-level series/ pointer and index files as orphans', () => {
    const root = makeTempVault();
    writeFile(root, 'series/ACTIVE.md', '---\nactive: ""\n---\n# Active\n');
    writeFile(root, 'series/SERIES-INDEX.md', '# Index\n');

    assert.deepEqual(validateLinksAndOrphans(root).findings, []);
  });

  it('resolves bare embeds of non-Markdown files by name', () => {
    const root = makeTempVault();
    writeFile(root, 'series/alpha/assets/map.png', 'png');
    writeFile(root, 'series/alpha/STATE.md', '# State\n\n![[map.png]] and ![[gone.png]]\n');

    const res = validateLinksAndOrphans(root);
    assert.deepEqual(res.findings.map((f) => f.detail), ['broken link [[gone.png]]']);
  });

  it('flags ORPHAN on unlinked series content notes while exempting fixed files, sessions/, and parking/', () => {
    const root = makeTempVault();
    writeFile(root, 'series/alpha/STATE.md', '---\ntype: state\nstatus: canon\nschema_version: 1\nseries: alpha\n---\n# State\n\n- [[Linked Hero]]\n');
    writeFile(root, 'series/alpha/CLAUDE.md', '# Alpha\n');
    writeFile(root, 'series/alpha/DASHBOARD.md', '# Dash\n');
    writeFile(root, 'series/alpha/BANNED-NAMES.md', '# Banned\n');
    writeFile(root, 'series/alpha/queries/as-of.md', '# As-of\n');
    writeFile(root, 'series/alpha/parking/PARKING.md', '# Parking\n');
    writeFile(root, 'series/alpha/parking/unlinked-idea.md', '# Idea\n');
    writeFile(root, 'series/alpha/sessions/2026-12-15-brainstorm-test.md', '# Session\n');
    writeFile(root, 'series/alpha/cast/Linked Hero/Linked Hero.md', '# Linked Hero\n');
    writeFile(root, 'series/alpha/world/Orphan World Note.md', '# Orphan\n');

    const res = validateLinksAndOrphans(root);
    const orphans = res.findings.filter((f) => f.code === 'ORPHAN');
    assert.equal(orphans.length, 1);
    assert.equal(orphans[0].file, 'series/alpha/world/Orphan World Note.md');
  });

  it('exempts unlinked query notes in queries/ from ORPHAN', () => {
    const root = makeTempVault();
    writeFile(root, 'series/alpha/queries/as-of-copy.md', '# As-of copy\n');
    writeFile(root, 'series/alpha/world/Orphan World Note.md', '# Orphan\n');

    const orphans = validateLinksAndOrphans(root).findings.filter((f) => f.code === 'ORPHAN');
    assert.deepEqual(orphans.map((f) => f.file), ['series/alpha/world/Orphan World Note.md']);
  });
});

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const codes = (res) => res.findings.map((f) => f.code);

const SNAP_DIR = 'series/alpha/cast/Lin Wei/snapshots';
const BASE = `${SNAP_DIR}/lin-wei_y0001d000_b01c001_baseline.md`;
const ACTUAL = `${SNAP_DIR}/lin-wei_y0002d000_b01c009_actual.md`;
const PLANNED = `${SNAP_DIR}/lin-wei_y0003d000_b02c001_planned.md`;

function snapshot(track, tSort, extra = '') {
  return `---\ntype: snapshot\nstatus: canon\nschema_version: 1\ncharacter: "[[Lin Wei]]"\ntrack: ${track}\nt_sort: ${tSort}\nrealm: Mortal\nrealm_tier: 0\n${extra}---\n# Snapshot\n`;
}

function head(asOf, extra = 'realm: Mortal\nrealm_tier: 0\nt_sort: 1000\n') {
  return `---\ntype: character\nstatus: canon\nschema_version: 1\nsheet_detail: full\nas_of: "[[${asOf}]]"\n${extra}---\n# Lin Wei\n`;
}

const HEAD = 'series/alpha/cast/Lin Wei/Lin Wei.md';
const stem = (rel) => path.posix.basename(rel, '.md');

describe('validateAsOf', () => {
  it('passes a head sheet in sync with its newest snapshot', () => {
    const root = makeTempVault();
    writeFile(root, HEAD, head(stem(BASE)));
    writeFile(root, BASE, snapshot('baseline', 1000));
    assert.deepEqual(validateAsOf(root).findings, []);
  });

  it('flags a stale as_of link and drifted snapshot-owned keys', () => {
    const root = makeTempVault();
    writeFile(root, HEAD, head(stem(BASE)));
    writeFile(root, BASE, snapshot('baseline', 1000));
    writeFile(root, ACTUAL, snapshot('actual', 2000));
    const stale = validateAsOf(root);
    assert.deepEqual(codes(stale), ['STALE_AS_OF']);
    assert.equal(stale.findings[0].file, HEAD);

    writeFile(root, HEAD, head(stem(ACTUAL), 'realm: Golden Core\nrealm_tier: 0\nt_sort: 2000\n'));
    const drift = validateAsOf(root, { series: 'alpha' });
    assert.deepEqual(codes(drift), ['STALE_AS_OF']);
    assert.ok(drift.findings[0].detail.includes('realm'));
  });

  it('flags a canon full sheet with no baseline', () => {
    const root = makeTempVault();
    writeFile(root, HEAD, head('none'));
    assert.deepEqual(codes(validateAsOf(root)), ['MISSING_BASELINE']);
  });
});

function git(root, ...args) {
  execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'commit.gpgsign=false', '-c', 'core.autocrlf=false', ...args], { cwd: root, stdio: 'pipe' });
}

function commitAll(root) {
  git(root, 'add', '-A');
  git(root, 'commit', '-q', '-m', 'c');
}

function makeSnapshotRepo() {
  const root = makeTempVault();
  git(root, 'init', '-q');
  writeFile(root, BASE, snapshot('baseline', 1000));
  writeFile(root, ACTUAL, snapshot('actual', 2000));
  writeFile(root, PLANNED, snapshot('planned', 3000));
  commitAll(root);
  return root;
}

const flagged = (res) => res.findings.map((f) => [f.code, f.file]);

describe('validateSnapshotImmutability', () => {
  it('passes single-commit snapshots, planned edits, new _r2 files and uncommitted new files', () => {
    const root = makeSnapshotRepo();
    writeFile(root, PLANNED, snapshot('planned', 3000, 'level: 2\n'));
    commitAll(root);
    writeFile(root, PLANNED, snapshot('planned', 3000, 'level: 3\n'));
    // Near-identical correction file: must not be read as a second commit of the original.
    writeFile(root, BASE.replace('.md', '_r2.md'), snapshot('baseline', 1000, 'revision: 2\n'));
    commitAll(root);
    writeFile(root, `${SNAP_DIR}/lin-wei_y0004d000_b02c005_actual.md`, snapshot('actual', 4000));

    const res = validateSnapshotImmutability(root);
    assert.deepEqual(res.findings, []);
    assert.deepEqual(res.warnings, []);
  });

  it('flags a baseline changed by a second commit', () => {
    const root = makeSnapshotRepo();
    writeFile(root, BASE, snapshot('baseline', 1000, 'level: 9\n'));
    commitAll(root);
    assert.deepEqual(flagged(validateSnapshotImmutability(root)), [['IMMUTABLE_SNAPSHOT', BASE]]);
  });

  it('flags uncommitted edits, even when the edit changes the track to planned', () => {
    const root = makeSnapshotRepo();
    writeFile(root, ACTUAL, snapshot('planned', 2000));
    assert.deepEqual(flagged(validateSnapshotImmutability(root)), [['IMMUTABLE_SNAPSHOT', ACTUAL]]);
  });

  const abs = (root, rel) => path.join(root, ...rel.split('/'));
  const rm = (root, ...rels) => rels.forEach((rel) => fs.rmSync(abs(root, rel), { recursive: true }));
  const STATE = 'series/alpha/STATE.md';
  const OTHER_BASE = BASE.replace('b01c001', 'b01c003');
  const immutability = (root) => flagged(validateSnapshotImmutability(root));

  function makeSeriesRepo() {
    const root = makeSnapshotRepo();
    writeFile(root, STATE, '# State\n');
    commitAll(root);
    return root;
  }

  it('flags an uncommitted deletion', () => {
    const root = makeSnapshotRepo();
    rm(root, BASE);
    assert.deepEqual(immutability(root), [['IMMUTABLE_SNAPSHOT', BASE]]);
  });

  it('flags a committed rename plus edit on the old path', () => {
    const root = makeSnapshotRepo();
    const moved = BASE.replace('b01c001', 'b01c002');
    git(root, 'mv', BASE, moved);
    writeFile(root, moved, snapshot('baseline', 1000, 'level: 9\n'));
    commitAll(root);
    assert.deepEqual(immutability(root), [['IMMUTABLE_SNAPSHOT', BASE]]);
  });

  it('flags a committed pure rename', () => {
    const root = makeSnapshotRepo();
    git(root, 'mv', ACTUAL, ACTUAL.replace('b01c009', 'b01c010'));
    commitAll(root);
    assert.deepEqual(immutability(root), [['IMMUTABLE_SNAPSHOT', ACTUAL]]);
  });

  it('flags committed deletions of baseline and actual snapshots', () => {
    const root = makeSnapshotRepo();
    rm(root, BASE, ACTUAL);
    commitAll(root);
    assert.deepEqual(immutability(root), [['IMMUTABLE_SNAPSHOT', BASE], ['IMMUTABLE_SNAPSHOT', ACTUAL]]);
  });

  it('ignores a deleted or renamed planned snapshot', () => {
    const deleted = makeSnapshotRepo();
    rm(deleted, PLANNED);
    commitAll(deleted);
    assert.deepEqual(immutability(deleted), []);

    const renamed = makeSnapshotRepo();
    git(renamed, 'mv', PLANNED, PLANNED.replace('b02c001', 'b02c002'));
    commitAll(renamed);
    assert.deepEqual(immutability(renamed), []);
  });

  it('clears a deletion only once identical content is committed back', () => {
    const root = makeSnapshotRepo();
    rm(root, BASE);
    commitAll(root);
    writeFile(root, BASE, snapshot('baseline', 1000));
    assert.deepEqual(immutability(root), [['IMMUTABLE_SNAPSHOT', BASE]]);
    commitAll(root);
    assert.deepEqual(immutability(root), []);
  });

  it('flags a deletion restored with different content', () => {
    const root = makeSnapshotRepo();
    rm(root, BASE);
    commitAll(root);
    writeFile(root, BASE, snapshot('baseline', 1000, 'level: 2\n'));
    commitAll(root);
    assert.deepEqual(immutability(root), [['IMMUTABLE_SNAPSHOT', BASE]]);
  });

  it('ignores a removed series, before and after the commit', () => {
    const root = makeSnapshotRepo();
    rm(root, 'series/alpha');
    assert.deepEqual(immutability(root), []);
    commitAll(root);
    assert.deepEqual(immutability(root), []);
  });

  it('does not hold a removed series against a new one with the same slug', () => {
    const root = makeSeriesRepo();
    rm(root, 'series/alpha');
    commitAll(root);
    writeFile(root, STATE, '# State\n');
    writeFile(root, OTHER_BASE, snapshot('baseline', 1000));
    commitAll(root);
    assert.deepEqual(immutability(root), []);
  });

  it('treats a series removed over two commits as removed', () => {
    const root = makeSeriesRepo();
    rm(root, BASE, ACTUAL, PLANNED);
    commitAll(root);
    rm(root, STATE);
    commitAll(root);
    writeFile(root, STATE, '# State\n');
    writeFile(root, OTHER_BASE, snapshot('baseline', 1000));
    commitAll(root);
    assert.deepEqual(immutability(root), []);
  });

  it('does not unlock snapshots when STATE.md is deleted and restored', () => {
    const root = makeSeriesRepo();
    rm(root, STATE);
    commitAll(root);
    writeFile(root, STATE, '# State\n');
    commitAll(root);
    writeFile(root, BASE, snapshot('baseline', 1000, 'level: 9\n'));
    assert.deepEqual(immutability(root), [['IMMUTABLE_SNAPSHOT', BASE]]);
    commitAll(root);
    assert.deepEqual(immutability(root), [['IMMUTABLE_SNAPSHOT', BASE]]);
  });

  it('still flags a deletion made after STATE.md was deleted', () => {
    const root = makeSeriesRepo();
    rm(root, STATE);
    commitAll(root);
    rm(root, BASE);
    commitAll(root);
    assert.deepEqual(immutability(root), [['IMMUTABLE_SNAPSHOT', BASE]]);
  });

  const ACTIVE = 'series/ACTIVE.md';

  it('ignores a folder emptied only on a merged side branch', () => {
    const root = makeTempVault();
    git(root, 'init', '-q');
    writeFile(root, ACTIVE, '# Active\n');
    commitAll(root);
    git(root, 'branch', 'side');
    writeFile(root, BASE, snapshot('baseline', 1000));
    commitAll(root);
    writeFile(root, BASE, snapshot('baseline', 1000, 'level: 9\n'));
    commitAll(root);
    git(root, 'checkout', '-q', 'side');
    writeFile(root, 'series/alpha/tmp.md', '# Tmp\n');
    commitAll(root);
    rm(root, 'series/alpha/tmp.md');
    // Without a second change the merge matches main under series/ and git log prunes the side branch.
    writeFile(root, ACTIVE, '# Active, side\n');
    commitAll(root);
    git(root, 'checkout', '-q', '-');
    git(root, 'merge', '-q', '--no-ff', '-m', 'm', 'side');
    assert.deepEqual(immutability(root), [['IMMUTABLE_SNAPSHOT', BASE]]);
  });

  it('keeps history when a merged side branch removed the series but the merge kept it', () => {
    const root = makeTempVault();
    git(root, 'init', '-q');
    writeFile(root, ACTIVE, '# Active\n');
    writeFile(root, BASE, snapshot('baseline', 1000));
    commitAll(root);
    git(root, 'branch', 'side');
    writeFile(root, BASE, snapshot('baseline', 1000, 'level: 9\n'));
    commitAll(root);
    git(root, 'checkout', '-q', 'side');
    rm(root, 'series/alpha');
    writeFile(root, ACTIVE, '# Active, side\n');
    commitAll(root);
    git(root, 'checkout', '-q', '-');
    // Modify/delete conflict: resolve by keeping main's file.
    assert.throws(() => git(root, 'merge', '-q', '--no-ff', '-m', 'm', 'side'));
    commitAll(root);
    assert.deepEqual(immutability(root), [['IMMUTABLE_SNAPSHOT', BASE]]);
  });

  it('works when the vault is a subfolder of the git repository', () => {
    const repo = makeTempVault();
    const root = path.join(repo, 'vault');
    git(repo, 'init', '-q');
    writeFile(root, BASE, snapshot('baseline', 1000));
    commitAll(repo);
    writeFile(root, BASE, snapshot('baseline', 1000, 'level: 2\n'));
    assert.deepEqual(flagged(validateSnapshotImmutability(root)), [['IMMUTABLE_SNAPSHOT', BASE]]);
    // The series keeps a file, or it would count as removed.
    writeFile(root, ACTUAL, snapshot('actual', 2000));
    rm(root, BASE);
    commitAll(repo);
    assert.deepEqual(flagged(validateSnapshotImmutability(root)), [['IMMUTABLE_SNAPSHOT', BASE]]);
  });

  it('warns once when skipped or when there is no git repository', () => {
    const root = makeTempVault();
    writeFile(root, BASE, snapshot('baseline', 1000));
    for (const res of [validateSnapshotImmutability(root), validateSnapshotImmutability(root, { skipGit: true })]) {
      assert.deepEqual(res.findings, []);
      assert.equal(res.warnings.length, 1);
      assert.equal(res.warnings[0].code, 'WARN');
    }
  });
});

describe('validateHarnessPurity', () => {
  it('allows placeholders, demo and test fixtures', () => {
    const root = makeTempVault();
    writeFile(root, '_studio/a.md', 'series/demo/x series/_probe/x series/<slug>/x series/{{slug}}/x series: demo\n');
    writeFile(root, 'scripts/test/a.mjs', '// series/my-real-book/\n');
    writeFile(root, '.claude/worktrees/w/a.md', 'series/my-real-book/\n');
    writeFile(root, 'series/my-real-book/STATE.md', '# State\n');
    assert.deepEqual(validateHarnessPurity(root).findings, []);
  });

  it('flags series paths and real series slugs in the harness', () => {
    const root = makeTempVault();
    writeFile(root, 'series/my-real-book/STATE.md', '# State\n');
    writeFile(root, '_studio/foo.md', 'See series/my-real-book/world.\n');
    writeFile(root, '.claude/skills/bar.md', '---\nseries: my-real-book\n---\n');
    writeFile(root, 'scripts/baz.mjs', '// series/other-book/cast\n');
    const res = validateHarnessPurity(root);
    assert.deepEqual(res.findings.map((f) => f.file).sort(), ['.claude/skills/bar.md', '_studio/foo.md', 'scripts/baz.mjs']);
    assert.ok(res.findings.every((f) => f.code === 'HARNESS_PURITY'));
  });

  it('flags decision-note links and a real series path without a trailing slash', () => {
    const root = makeTempVault();
    writeFile(root, 'series/my-real-book/STATE.md', '# State\n');
    writeFile(root, '_studio/a.md', 'See [[my-real-book-D-0001-topic]].\n');
    writeFile(root, '.claude/b.md', 'See ![[my-real-book-D-0012-x|alias]].\n');
    writeFile(root, 'scripts/c.mjs', '// see series/my-real-book\n');
    const res = validateHarnessPurity(root);
    assert.deepEqual(res.findings.map((f) => f.file).sort(), ['.claude/b.md', '_studio/a.md', 'scripts/c.mjs']);
    assert.ok(res.findings.every((f) => f.code === 'HARNESS_PURITY'));
  });

  it('does not match a slug that is only part of a longer word, or a bare slug', () => {
    const root = makeTempVault();
    writeFile(root, 'series/ash/STATE.md', '# State\n');
    writeFile(root, '_studio/a.md', 'series/ashfall [[ashfall-D-0001-x]] [[wood-ash-D-0001-x]] ash\n');
    assert.deepEqual(validateHarnessPurity(root).findings, []);
  });

  it('does not match "series" after a hyphen', () => {
    const root = makeTempVault();
    writeFile(root, 'series/my-real-book/STATE.md', '# State\n');
    writeFile(root, '_studio/a.md', 'time-series/decay/ time-series/my-real-book time-series: my-real-book\n');
    assert.deepEqual(validateHarnessPurity(root).findings, []);
  });

  it('still flags nested and linked series paths', () => {
    const root = makeTempVault();
    writeFile(root, 'series/my-real-book/STATE.md', '# State\n');
    writeFile(root, '_studio/a.md', 'vault/series/my-real-book/\n');
    writeFile(root, '_studio/b.md', '[[series/my-real-book/STATE]]\n');
    assert.deepEqual(validateHarnessPurity(root).findings.map((f) => f.file).sort(), ['_studio/a.md', '_studio/b.md']);
  });

  it('allows demo, placeholders, fixed files and unknown slugs in the new forms', () => {
    const root = makeTempVault();
    writeFile(root, 'series/demo/STATE.md', '# State\n');
    writeFile(root, 'series/_probe/STATE.md', '# State\n');
    writeFile(root, '_studio/a.md', 'series/demo series/_probe [[demo-D-0001-x]] [[<slug>-D-0001-<topic>]] series/ACTIVE.md series/other-book\n');
    assert.deepEqual(validateHarnessPurity(root).findings, []);
  });
});

function makeTemplateVault(edit = (name, text) => text) {
  const root = makeTempVault();
  fs.cpSync(path.join(repoRoot, '_studio', 'schemas'), path.join(root, '_studio', 'schemas'), { recursive: true });
  for (const name of ['character-full.md', 'character-line.md']) {
    const text = fs.readFileSync(path.join(repoRoot, '_studio', 'templates', name), 'utf8').replace(/\r\n/g, '\n');
    writeFile(root, `_studio/templates/${name}`, edit(name, text));
  }
  return root;
}

const editFull = (from, to) => makeTemplateVault((name, text) => (name === 'character-full.md' ? text.replace(from, to) : text));
const details = (res) => res.findings.map((f) => f.detail).join('\n');

describe('validateTemplates', () => {
  it('passes the shipped templates', () => {
    assert.deepEqual(validateTemplates(makeTemplateVault()).findings, []);
  });

  it('flags an undeclared key', () => {
    const res = validateTemplates(editFull('sheet_detail: full\n', 'sheet_detail: full\nmana: 3\n'));
    assert.ok(codes(res).every((c) => c === 'TEMPLATE_SCHEMA'));
    assert.match(details(res), /mana/);
  });

  it('flags a dropped required key, including the conditional faction line', () => {
    assert.match(details(validateTemplates(editFull(/^species:.*\n/m, ''))), /species/);
    assert.match(details(validateTemplates(editFull('<% factionLine %>\n', ''))), /faction/);
  });

  it('flags a dropped or unknown body heading', () => {
    assert.match(details(validateTemplates(editFull('## Relationships\n', ''))), /## Relationships/);
    assert.match(details(validateTemplates(editFull('## Relationships\n', '## Friends\n'))), /## Friends/);
  });

  it('flags a rendered sample that fails lint', () => {
    const res = validateTemplates(editFull('status: draft\n', 'status: bogus\n'));
    assert.match(details(res), /bogus/);
  });

  it('flags a vault with a character schema but no templates', () => {
    const root = makeTemplateVault();
    fs.rmSync(path.join(root, '_studio', 'templates'), { recursive: true });
    assert.deepEqual(codes(validateTemplates(root)), ['TEMPLATE_SCHEMA']);
  });
});

describe('validateVault and formatValidation', () => {
  it('aggregates selected checks and ends with a summary line', () => {
    const root = makeTempVault();
    writeFile(root, 'series/alpha/world/Orphan.md', '# Orphan [[Nope]]\n');
    const report = validateVault(root, { only: ['orphans', 'immutability'], skipGit: true });
    assert.equal(report.ok, false);
    assert.deepEqual(codes(report), ['ORPHAN']);
    assert.equal(report.warnings.length, 1);
    assert.deepEqual(report.counts, { ORPHAN: 1, WARN: 1 });
    const lines = formatValidation(report);
    assert.ok(lines[0].startsWith('ORPHAN series/alpha/world/Orphan.md'));
    assert.equal(lines.at(-1), 'FAIL 1 finding, 1 warning');
  });

  it('accepts a comma string for only and rejects unknown check names', () => {
    const root = makeTempVault();
    assert.deepEqual(validateVault(root, { only: 'links,duplicates' }).findings, []);
    assert.equal(formatValidation(validateVault(root, { only: 'links' })).at(-1), 'OK 0 findings, 0 warnings');
    assert.throws(() => validateVault(root, { only: ['nope'] }), /unknown check/);
  });

  it('runs every check over the real harness without throwing', () => {
    const report = validateVault(repoRoot, { only: ['schema', 'duplicates', 'purity', 'templates'] });
    assert.deepEqual(report.findings, []);
  });
});

const CLI = path.join(repoRoot, 'scripts', 'validate.mjs');

function run(root, ...args) {
  return spawnSync(process.execPath, [CLI, '--root', root, ...args], { encoding: 'utf8' });
}

function note(fields, body) {
  const lines = Object.entries(fields).map(([k, v]) => `${k}: ${v}`);
  return `---\n${lines.join('\n')}\n---\n# ${body}\n`;
}

/** A schema-valid series built on the shipped _studio folder, with its history committed. */
function addSeries(root, slug, name) {
  const dir = `series/${slug}`;
  const id = name.toLowerCase().replace(/ /g, '-');
  const snaps = [
    { stem: `${id}_y0001d000_b01c001_baseline`, track: 'baseline', year: 1 },
    { stem: `${id}_y0001d000_b01c001_baseline_r2`, track: 'baseline', year: 1, revision: 2 },
    { stem: `${id}_y0002d000_b01c009_actual`, track: 'actual', year: 2 },
    { stem: `${id}_y0003d000_b02c001_planned`, track: 'planned', year: 3 },
  ];
  writeFile(root, `${dir}/STATE.md`, note({
    type: 'state', status: 'canon', schema_version: 1, series: slug, display_name: `"${slug}"`,
    logline: '"A pitch."', phase: 'premise', facets: '[]', tone: 'unset', heat: 'unset',
    primary_axis: 'unset', gate_g1: 'not-started', gate_g2: 'not-started', gate_g3: 'not-started',
    gate_g4: 'not-started', gate_g5: 'not-started', gate_g6: 'not-started', created: '2026-01-15',
  }, `State\n\n- [[${name}]]\n- [[_studio/tones/cinematic|Cinematic]]`));
  writeFile(root, `${dir}/queries/as-of.md`, note(
    { type: 'query', status: 'draft', schema_version: 1, series: slug, query_year: 2 }, 'As-of'));
  writeFile(root, `${dir}/cast/${name}/${name}.md`, note({
    type: 'character', status: 'canon', schema_version: 1, series: slug, role: 'mc', sheet_detail: 'full',
    display_name: `"${name}"`, species: 'human', progression_model: 'cultivation-realms',
    realm: '"Mortal"', realm_tier: 0, t_year: 2, t_day: 0, t_sort: 2000, t_label: '"Year 2"', as_of: `"[[${snaps[2].stem}]]"`,
  }, `${name}\n\n## Snapshot history\n\n${snaps.map((s) => `- [[${s.stem}]]`).join('\n')}`));
  for (const s of snaps) {
    const extra = s.revision ? { revision: s.revision, supersedes: `"[[${snaps[0].stem}]]"` } : {};
    writeFile(root, `${dir}/cast/${name}/snapshots/${s.stem}.md`, note({
      type: 'snapshot', status: 'canon', schema_version: 1, series: slug, character: `"[[${name}]]"`,
      track: s.track, t_year: s.year, t_day: 0, t_sort: s.year * 1000, t_label: `"Year ${s.year}"`,
      book: 1, chapter: 1, story_sort: 1001, precision: 'chapter', realm: '"Mortal"', realm_tier: 0, ...extra,
    }, s.stem));
  }
  return { dir, baseline: `${dir}/cast/${name}/snapshots/${snaps[0].stem}.md` };
}

function makeCliVault() {
  const root = makeTempVault();
  git(root, 'init', '-q');
  fs.cpSync(path.join(repoRoot, '_studio'), path.join(root, '_studio'), { recursive: true });
  fs.mkdirSync(path.join(root, '.obsidian'));
  fs.copyFileSync(path.join(repoRoot, '.obsidian', 'types.json'), path.join(root, '.obsidian', 'types.json'));
  writeFile(root, 'series/ACTIVE.md', '---\nactive: "alpha"\n---\n# Active\n');
  const alpha = addSeries(root, 'alpha', 'Lin Wei');
  const beta = addSeries(root, 'beta', 'Mo Chen');
  commitAll(root);
  return { root, alpha, beta };
}

/** Every file under root (without .git) with its contents, to show nothing was written. */
function contents(root) {
  return fs.readdirSync(root, { recursive: true, withFileTypes: true })
    .map((e) => path.join(e.parentPath, e.name))
    .filter((p) => !p.split(path.sep).includes('.git') && fs.statSync(p).isFile())
    .sort()
    .map((p) => [p, fs.readFileSync(p, 'base64')]);
}

describe('validate CLI', () => {
  it('exits 0 on a clean vault, also under --strict, and writes nothing', () => {
    const { root } = makeCliVault();
    const before = contents(root);
    for (const args of [[], ['--strict']]) {
      const res = run(root, ...args);
      assert.equal(res.stdout, 'OK 0 findings, 0 warnings\n', res.stderr);
      assert.equal(res.status, 0);
    }
    assert.deepEqual(contents(root), before);
  });

  it('exits 1 on planted violations and prints JSON with --json', () => {
    const { root, alpha } = makeCliVault();
    writeFile(root, 'series/alpha/world/Stray.md', '# Stray [[Nowhere]]\n');
    fs.appendFileSync(path.join(root, ...alpha.baseline.split('/')), 'edited\n');

    const text = run(root);
    assert.equal(text.status, 1);
    assert.match(text.stdout, /^BROKEN_LINK series\/alpha\/world\/Stray\.md: /m);
    assert.match(text.stdout, /^FAIL \d+ findings, 0 warnings$/m);

    const json = run(root, '--json');
    assert.equal(json.status, 1);
    const report = JSON.parse(json.stdout);
    assert.deepEqual(Object.keys(report), ['ok', 'series', 'findings', 'warnings', 'counts']);
    assert.equal(report.ok, false);
    assert.equal(report.series, null);
    for (const code of ['SCHEMA', 'BROKEN_LINK', 'ORPHAN', 'IMMUTABLE_SNAPSHOT']) {
      assert.ok(report.counts[code] >= 1, `no ${code}`);
    }
  });

  it('runs only the checks named by --only', () => {
    const { root } = makeCliVault();
    writeFile(root, 'series/alpha/world/Stray.md', '# Stray [[Nowhere]]\n');
    const report = JSON.parse(run(root, '--only', 'links,duplicates', '--json').stdout);
    assert.deepEqual(Object.keys(report.counts), ['BROKEN_LINK']);
    assert.equal(run(root, '--only', 'duplicates').status, 0);
  });

  it('limits series checks with --series', () => {
    const { root } = makeCliVault();
    writeFile(root, 'series/alpha/world/Stray.md', '# Stray [[Nowhere]]\n');
    assert.equal(run(root, '--series', 'alpha').status, 1);
    const beta = run(root, '--series', 'beta', '--json');
    assert.equal(beta.status, 0, beta.stdout);
    assert.equal(JSON.parse(beta.stdout).series, 'beta');
  });

  it('fails on warnings only under --strict', () => {
    const { root } = makeCliVault();
    assert.equal(run(root, '--skip-git').status, 0);
    const strict = run(root, '--skip-git', '--strict');
    assert.equal(strict.status, 1);
    assert.match(strict.stdout, /^WARN series: /m);
  });

  it('exits 2 on usage errors', () => {
    const { root } = makeCliVault();
    const cases = [
      ['--bogus'],
      ['stray-argument'],
      ['--only', 'nope'],
      ['--only', ''],
      ['--series', 'Bad Slug!'],
      ['--series', 'missing'],
      ['--root', path.join(root, 'no-such-folder')],
    ];
    for (const args of cases) {
      const res = run(root, ...args);
      assert.equal(res.status, 2, `${args.join(' ')}: ${res.stdout}`);
      assert.match(res.stderr, /^validate: /);
      assert.equal(res.stdout, '');
    }
  });
});

describe('full-lifecycle sample series (Phases 2-7)', () => {
  const DIFF_CLI = path.join(repoRoot, 'scripts', 'snapshot-diff.mjs');

  function build() {
    const root = makeTempVault();
    buildLifecycleVault(root);
    return root;
  }

  function diff(root, from, to) {
    const res = spawnSync(process.execPath, [DIFF_CLI, '--root', root, from, to, '--json'], { encoding: 'utf8' });
    assert.equal(res.status, 0, res.stderr);
    return JSON.parse(res.stdout);
  }

  const change = (list, key) => {
    const hit = list.find((e) => e.key === key);
    return hit && [hit.before, hit.after];
  };
  const keys = (rows) => rows.map((r) => r.key);

  it('covers every note type the series can hold', () => {
    const root = build();
    const found = new Set();
    for (const rel of fs.readdirSync(path.join(root, 'series'), { recursive: true })) {
      if (!rel.endsWith('.md')) continue;
      const type = /^type: (\S+)$/m.exec(fs.readFileSync(path.join(root, 'series', rel), 'utf8'))?.[1];
      if (type) found.add(type);
    }
    assert.deepEqual([...found].sort(), [
      'character', 'decision', 'faction', 'glossary', 'heroine', 'item', 'location', 'outline', 'parking',
      'premise', 'query', 'realm', 'session', 'snapshot', 'state', 'system', 'technique', 'world',
    ]);
  });

  it('passes validate --strict with zero findings and zero warnings', () => {
    const res = run(build(), '--strict', '--json');
    const report = JSON.parse(res.stdout);
    assert.deepEqual(report.findings, []);
    assert.deepEqual(report.warnings, []);
    assert.equal(res.status, 0, res.stderr);
  });

  it('diffs baseline -> planned', () => {
    const d = diff(build(), LIFECYCLE_SNAPSHOTS.baselineR2, LIFECYCLE_SNAPSHOTS.planned);
    assert.deepEqual(change(d.progression, 'realm_tier'), [0, 1]);
    assert.deepEqual(change(d.progression, 'realm'), ['Unclassed', 'Initiate']);
    assert.deepEqual(change(d.progression, 'level'), [1, 5]);
    assert.deepEqual(change(d.stats.frontmatter, 'stat_str'), [8, 12]);
    assert.deepEqual(keys(d.abilities.added), ['Shield Carry']);
    assert.deepEqual(keys(d.abilities.changed), ['Load Bearing']);
    assert.deepEqual(d.relationships.fields, [{ field: 'allies', added: ['Sera Quill'], removed: [] }]);
  });

  it('diffs planned -> actual', () => {
    const d = diff(build(), LIFECYCLE_SNAPSHOTS.planned, LIFECYCLE_SNAPSHOTS.actual);
    assert.equal(change(d.progression, 'realm_tier'), undefined);
    assert.deepEqual(change(d.progression, 'level'), [5, 4]);
    assert.deepEqual(change(d.stats.frontmatter, 'stat_str'), [12, 11]);
    assert.deepEqual(keys(d.abilities.removed), ['Shield Carry']);
    assert.deepEqual(d.relationships.fields, []);
    assert.ok(d.relationships.body.added.some((l) => l.includes('Owes [[Sera Quill]]')));
  });
});
