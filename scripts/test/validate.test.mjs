import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  CHECKS,
  validateSchemas,
  validateDuplicateNames,
  validateLinksAndOrphans,
} from '../lib/validate.mjs';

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
});
