// validate.mjs - read-only whole-vault integrity checks (TLS-01).
// Never writes or modifies vault files.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { loadRegistry, OBSIDIAN_TYPE } from './schemas.mjs';
import { lintNote, inScope, EXCLUDED_BASENAMES } from './frontmatter.mjs';
import { readNote, walkMarkdown, readActive } from './canon.mjs';
import { loadCast, headSync, parseSnapshotName } from './cast.mjs';

export const CHECKS = [
  'schema',
  'duplicates',
  'links',
  'orphans',
  'as-of',
  'immutability',
  'purity',
  'templates',
];

const GLOBAL_FIXED_REL = new Set([
  'README.md',
  'CLAUDE.md',
  '_studio/STUDIO.md',
  '_author/AUTHOR.md',
  'series/SERIES-INDEX.md',
  'series/ACTIVE.md',
  '_studio/naming/BANNED-NAMES.md',
]);

const PER_SERIES_FIXED_RE = /^series\/[^/]+\/(?:STATE|CLAUDE|DASHBOARD|BANNED-NAMES)\.md$/;
const PER_SERIES_PARKING_RE = /^series\/[^/]+\/(?:parking\/)?PARKING\.md$/;
const PER_SERIES_ASOF_RE = /^series\/[^/]+\/queries\/as-of\.md$/;
const PER_SERIES_QUERY_RE = /^series\/[^/]+\/queries\/[^/]+\.md$/;
const PER_FACET_FIXED_RE = /^_studio\/facets\/[^/]+\/(?:MODULE|conventions|checklist|sheet-fields|tropes|prompts)\.md$/;

const REPEATING_EXEMPT_BASES = new Set([
  'state',
  'claude',
  'dashboard',
  'parking',
  'banned-names',
  'as-of',
  'module',
  'conventions',
  'checklist',
  'sheet-fields',
  'tropes',
  'prompts',
  'dashboard.base',
]);

const SKIP_OUTBOUND_PREFIXES = [
  '_studio/schemas/',
  '_studio/skeleton/',
  '_studio/templates/',
];

function absOf(root, relPosix) {
  return path.join(root, ...relPosix.split('/'));
}

function readUtf8(root, relPosix) {
  return fs.readFileSync(absOf(root, relPosix), 'utf8');
}

function walkAllFiles(root, relDir) {
  const out = [];
  const walk = (rel) => {
    let entries;
    try {
      entries = fs.readdirSync(absOf(root, rel), { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (e.name.startsWith('.') || e.name === 'node_modules') continue;
      const child = rel ? path.posix.join(rel, e.name) : e.name;
      if (e.isDirectory()) walk(child);
      else if (e.isFile()) out.push(child);
    }
  };
  walk(relDir.replace(/\/+$/, ''));
  return out.sort();
}

function isExemptDuplicatePath(relPosix) {
  if (GLOBAL_FIXED_REL.has(relPosix)) return true;
  if (PER_SERIES_FIXED_RE.test(relPosix)) return true;
  if (PER_SERIES_PARKING_RE.test(relPosix)) return true;
  if (PER_SERIES_ASOF_RE.test(relPosix)) return true;
  if (PER_FACET_FIXED_RE.test(relPosix)) return true;
  return false;
}

function isSeriesExemptOrphan(relPosix) {
  if (!relPosix.endsWith('.md')) return true;
  // Files directly under series/ (ACTIVE.md, SERIES-INDEX.md) belong to no series.
  if (relPosix.split('/').length < 3) return true;
  if (PER_SERIES_FIXED_RE.test(relPosix)) return true;
  if (PER_SERIES_PARKING_RE.test(relPosix)) return true;
  if (PER_SERIES_QUERY_RE.test(relPosix)) return true;
  if (/^series\/[^/]+\/(?:sessions|parking)\//.test(relPosix)) return true;
  return false;
}

function finding(code, file, detail, severity = 'error') {
  return { code, file, detail, severity };
}

function warning(file, detail) {
  return { code: 'WARN', file, detail, severity: 'warning' };
}

/**
 * Validate schema registry, note frontmatter/paths via lintNote,
 * .obsidian/types.json sync, and series/ACTIVE.md pointer.
 */
export function validateSchemas(root, { registry, series } = {}) {
  const findings = [];
  const warnings = [];

  let reg = registry;
  if (!reg) {
    try {
      reg = loadRegistry(root);
    } catch (err) {
      findings.push(finding('SCHEMA', '_studio/schemas/_fields.md', err.message));
      return { findings, warnings };
    }
  }

  for (const err of reg.errors ?? []) {
    const m = /^(_studio\/schemas\/[^:]+):\s*(.+)$/.exec(err);
    if (m) findings.push(finding('SCHEMA', m[1], m[2]));
    else findings.push(finding('SCHEMA', '_studio/schemas/_fields.md', err));
  }

  const seriesRoot = series ? `series/${series}` : 'series';
  const notePaths = [
    ...walkMarkdown(root, seriesRoot),
    ...walkMarkdown(root, '_author'),
    ...walkMarkdown(root, '_studio'),
  ];

  for (const rel of notePaths) {
    if (!inScope(rel)) continue;
    const text = readUtf8(root, rel);
    for (const msg of lintNote(text, rel, reg)) {
      findings.push(finding('SCHEMA', rel, msg));
    }
  }

  const typesRel = '.obsidian/types.json';
  const typesAbs = absOf(root, typesRel);
  if (!fs.existsSync(typesAbs)) {
    warnings.push(warning(typesRel, '.obsidian/types.json is missing'));
  } else {
    let parsed = null;
    try {
      parsed = JSON.parse(fs.readFileSync(typesAbs, 'utf8'));
    } catch (err) {
      findings.push(finding('SCHEMA', typesRel, `cannot parse JSON: ${err.message}`));
    }
    if (parsed !== null) {
      const actual = parsed && typeof parsed.types === 'object' && parsed.types !== null ? parsed.types : {};
      for (const name of Object.keys(reg.fields ?? {}).sort()) {
        const want = OBSIDIAN_TYPE[reg.fields[name].kind];
        if (want && actual[name] !== want) {
          findings.push(
            finding('SCHEMA', typesRel, `field "${name}" type is ${actual[name] ?? '(missing)'}, expected ${want}`),
          );
        }
      }
    }
  }

  const active = readActive(root);
  if (active.reason === 'bad-slug') {
    findings.push(finding('SCHEMA', 'series/ACTIVE.md', `invalid active series slug "${active.raw}"`));
  } else if (active.reason === 'no-folder') {
    findings.push(finding('SCHEMA', 'series/ACTIVE.md', `active series folder series/${active.raw} does not exist`));
  }

  return { findings, warnings };
}

/**
 * Detect case-insensitive duplicate .md basenames across the vault while
 * exempting documented fixed root/studio, per-series, and per-facet files.
 */
export function validateDuplicateNames(root) {
  const findings = [];
  const warnings = [];

  const mdPaths = [
    ...walkMarkdown(root, 'series'),
    ...walkMarkdown(root, '_author'),
    ...walkMarkdown(root, '_studio'),
  ];
  for (const rootFile of ['README.md', 'CLAUDE.md']) {
    if (fs.existsSync(absOf(root, rootFile))) mdPaths.push(rootFile);
  }
  mdPaths.sort();

  const byBase = new Map();
  for (const rel of mdPaths) {
    if (isExemptDuplicatePath(rel)) continue;
    const baseKey = path.posix.basename(rel).toLowerCase();
    if (!byBase.has(baseKey)) byBase.set(baseKey, []);
    byBase.get(baseKey).push(rel);
  }

  for (const [, paths] of [...byBase.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    if (paths.length > 1) {
      const base = path.posix.basename(paths[0]);
      findings.push(
        finding('DUPLICATE_NAME', paths[0], `duplicate basename "${base}" in: ${paths.join(', ')}`),
      );
    }
  }

  return { findings, warnings };
}

function stripFencedAndInlineCode(body) {
  const lines = String(body).replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let fenceChar = null;
  let fenceLen = 0;

  for (const line of lines) {
    if (fenceChar === null) {
      const open = /^ {0,3}(`{3,}|~{3,})/.exec(line);
      if (open) {
        fenceChar = open[1][0];
        fenceLen = open[1].length;
        continue;
      }
      out.push(line.replace(/(`+)([^\n]*?)\1/g, ' '));
    } else {
      const closeRe = new RegExp(`^ {0,3}${fenceChar}{${fenceLen},}[ \\t]*$`);
      if (closeRe.test(line)) {
        fenceChar = null;
        fenceLen = 0;
      }
    }
  }
  return out.join('\n');
}

function collectFrontmatterStrings(val, out) {
  if (typeof val === 'string') {
    out.push(val);
  } else if (Array.isArray(val)) {
    for (const item of val) collectFrontmatterStrings(item, out);
  } else if (val && typeof val === 'object') {
    for (const v of Object.values(val)) collectFrontmatterStrings(v, out);
  }
}

function extractWikilinkTargets(text) {
  const { fm, body } = readNote(text);
  const chunks = [];
  collectFrontmatterStrings(fm, chunks);
  chunks.push(stripFencedAndInlineCode(body));

  const targets = [];
  const re = /!?\[\[([^\]\n]+?)\]\]/g;
  for (const chunk of chunks) {
    for (const m of chunk.matchAll(re)) {
      let target = m[1].split(/\\?\|/)[0];
      target = target.split('#')[0].split('^')[0].trim();
      target = target.replace(/^\/+/, '');
      if (!target) continue;
      targets.push(target);
    }
  }
  return targets;
}

/**
 * Validate outbound wikilinks and detect orphaned series content notes.
 */
export function validateLinksAndOrphans(root, { series, checkLinks = true, checkOrphans = true } = {}) {
  const findings = [];
  const warnings = [];

  const allFiles = [
    ...walkAllFiles(root, 'series'),
    ...walkAllFiles(root, '_author'),
    ...walkAllFiles(root, '_studio'),
  ];
  for (const rootFile of ['README.md', 'CLAUDE.md']) {
    if (fs.existsSync(absOf(root, rootFile))) allFiles.push(rootFile);
  }
  allFiles.sort();

  const exactIndex = new Map();
  const baseIndex = new Map();

  for (const rel of allFiles) {
    const low = rel.toLowerCase();
    exactIndex.set(low, rel);
    if (low.endsWith('.md')) {
      const noExt = low.slice(0, -3);
      exactIndex.set(noExt, rel);
      if (!isExemptDuplicatePath(rel)) {
        const base = path.posix.basename(noExt);
        if (!REPEATING_EXEMPT_BASES.has(base)) {
          if (!baseIndex.has(base)) baseIndex.set(base, []);
          baseIndex.get(base).push(rel);
        }
      }
    } else if (!REPEATING_EXEMPT_BASES.has(path.posix.basename(low))) {
      // Attachments resolve by full file name, extension included.
      const base = path.posix.basename(low);
      if (!baseIndex.has(base)) baseIndex.set(base, []);
      baseIndex.get(base).push(rel);
    }
  }

  function resolveLink(rawTarget) {
    const norm = rawTarget.toLowerCase();
    const normNoMd = norm.endsWith('.md') ? norm.slice(0, -3) : norm;
    if (norm.includes('/')) {
      const hit = exactIndex.get(norm) ?? exactIndex.get(normNoMd);
      return hit ? { status: 'ok', target: hit } : { status: 'broken' };
    }
    if (REPEATING_EXEMPT_BASES.has(normNoMd) || REPEATING_EXEMPT_BASES.has(norm)) {
      return { status: 'ambiguous', reason: 'exempt repeating basename requires path-qualified link' };
    }
    const exactRootHit = exactIndex.get(norm) ?? exactIndex.get(normNoMd);
    const hits = baseIndex.get(normNoMd) ?? (exactRootHit ? [exactRootHit] : []);
    if (hits.length === 0) return { status: 'broken' };
    if (hits.length > 1) return { status: 'ambiguous', reason: `matches ${hits.join(', ')}` };
    return { status: 'ok', target: hits[0] };
  }

  const inbound = new Map();
  for (const rel of allFiles) {
    if (rel.startsWith('series/') && rel.endsWith('.md')) inbound.set(rel, 0);
  }

  // Scan every vault file that can contribute inbound links to series notes,
  // while emitting outbound link findings according to `series` scope and doc exemptions.
  const seriesPrefix = series ? `series/${series}/` : 'series/';

  for (const rel of allFiles) {
    if (!rel.endsWith('.md')) continue;
    const isSkippedDoc = SKIP_OUTBOUND_PREFIXES.some((p) => rel.startsWith(p));
    const inOutboundScope =
      !isSkippedDoc &&
      (rel.startsWith(seriesPrefix) || rel.startsWith('_author/') || rel.startsWith('_studio/'));

    if (isSkippedDoc && !rel.startsWith('series/')) continue;

    const text = readUtf8(root, rel);
    const targets = extractWikilinkTargets(text);

    for (const rawTarget of targets) {
      const resolved = resolveLink(rawTarget);
      if (resolved.status === 'ok') {
        if (resolved.target !== rel && inbound.has(resolved.target)) {
          inbound.set(resolved.target, inbound.get(resolved.target) + 1);
        }
      } else if (checkLinks && inOutboundScope) {
        if (resolved.status === 'broken') {
          findings.push(finding('BROKEN_LINK', rel, `broken link [[${rawTarget}]]`));
        } else if (resolved.status === 'ambiguous') {
          findings.push(finding('AMBIGUOUS_LINK', rel, `ambiguous link [[${rawTarget}]]: ${resolved.reason}`));
        }
      }
    }
  }

  if (checkOrphans) {
    for (const [rel, count] of [...inbound.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
      if (!rel.startsWith(seriesPrefix)) continue;
      if (isSeriesExemptOrphan(rel)) continue;
      if (count === 0) {
        findings.push(finding('ORPHAN', rel, 'content note has 0 inbound links'));
      }
    }
  }

  return { findings, warnings };
}

function seriesSlugs(root) {
  try {
    return fs.readdirSync(absOf(root, 'series'), { withFileTypes: true })
      .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
  } catch {
    return [];
  }
}

/** Head sheets whose as_of or snapshot-owned keys lag the newest baseline/actual snapshot. */
export function validateAsOf(root, { series } = {}) {
  const findings = [];
  for (const slug of series ? [series] : seriesSlugs(root)) {
    const cast = loadCast(root, slug);
    for (const f of headSync(cast)) {
      const sheet = cast.characters.find((c) => c.name === f.character);
      const code = f.kind === 'BASELINE' ? 'MISSING_BASELINE' : 'STALE_AS_OF';
      findings.push(finding(code, sheet.rel, f.detail));
    }
  }
  return { findings, warnings: [] };
}

const SNAPSHOT_PATH_RE = /^series\/[^/]+\/cast\/[^/]+\/snapshots\/[^/]+\.md$/;
const WRITE_ONCE = new Set(['baseline', 'actual']);

function git(root, args) {
  return execFileSync('git', ['-c', 'core.quotepath=false', ...args], {
    cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024,
  });
}

/** Commits touching series/ with their raw file entries. */
function seriesLog(root, extra = []) {
  // No rename or copy following: a new _rN file is its own history.
  const log = git(root, ['log', ...extra, '--no-renames', '--relative', '--raw', '--no-abbrev', '--format=%x01%H', '-z', '--', 'series']);
  return log.split('\x01').filter(Boolean).map((chunk) => {
    const [hash, ...tokens] = chunk.split('\0').map((t) => t.replace(/^\n+/, '')).filter(Boolean);
    const entries = [];
    for (let i = 0; i + 1 < tokens.length; i += 2) {
      const [, , , blob, status] = tokens[i].split(' ');
      entries.push({ rel: tokens[i + 1], blob, status });
    }
    return { hash: hash.trim(), entries };
  });
}

/**
 * Committed history of files under series/: the distinct versions of each path and
 * whether it was ever deleted or renamed away. When a commit on the current branch's
 * first-parent line leaves a series/<slug> folder empty, that commit and its ancestors
 * are ignored for that slug.
 */
function seriesHistory(root) {
  const slugOf = (rel) => rel.split('/')[1];

  // First parent only: a folder emptied on a side branch is not a removal. One that
  // arrives through a merge counts at the merge commit.
  const removals = new Map();
  for (const { hash, entries } of seriesLog(root, ['--first-parent', '--diff-merges=first-parent'])) {
    // Keyed on the whole folder, not STATE.md: deleting and restoring that unlocks nothing.
    const deletedFrom = new Set(entries.filter((e) => e.status === 'D').map((e) => slugOf(e.rel)));
    for (const slug of deletedFrom) {
      if (git(root, ['ls-tree', hash, '--', `series/${slug}`])) continue;
      removals.set(slug, [...(removals.get(slug) ?? []), hash]);
    }
  }
  const ignored = new Map(
    [...removals].map(([slug, hashes]) => [slug, new Set(git(root, ['rev-list', ...hashes]).split('\n'))]),
  );

  const history = new Map();
  for (const { hash, entries } of seriesLog(root)) {
    for (const { rel, blob, status } of entries) {
      if (ignored.get(slugOf(rel))?.has(hash)) continue;
      const h = history.get(rel) ?? { blobs: new Set(), deleted: false };
      if (status === 'D') h.deleted = true;
      else h.blobs.add(blob);
      history.set(rel, h);
    }
  }
  return history;
}

/** Committed history and uncommitted status by vault-relative path under series/; null without a git repo. */
function gitSeriesState(root) {
  let prefix;
  try {
    prefix = git(root, ['rev-parse', '--show-prefix']).replace(/\r?\n$/, '');
  } catch {
    return null;
  }

  let hasHead = true;
  try {
    git(root, ['rev-parse', '--verify', '-q', 'HEAD']);
  } catch {
    hasHead = false;
  }
  const history = hasHead ? seriesHistory(root) : new Map();

  // Porcelain paths are relative to the repository root, so strip the vault prefix.
  const dirty = new Map();
  const status = git(root, ['status', '--porcelain=v1', '-z', '--no-renames', '--untracked-files=all', '--', 'series']);
  for (const entry of status.split('\0')) {
    if (entry) dirty.set(entry.slice(3 + prefix.length), entry.slice(0, 2));
  }
  return { history, dirty };
}

/**
 * Committed baseline and actual snapshots are write-once: one committed version,
 * never deleted or renamed, no working-tree change.
 */
export function validateSnapshotImmutability(root, { series, skipGit = false } = {}) {
  const findings = [];
  const skipped = (why) => ({ findings, warnings: [warning('series', why)] });
  if (skipGit) return skipped('snapshot immutability not checked: git checks were skipped');
  const state = gitSeriesState(root);
  if (state === null) return skipped('snapshot immutability not checked: not a git repository');

  const scope = series ? `series/${series}/` : 'series/';
  const present = new Set(walkMarkdown(root, 'series'));
  const candidates = new Set(present);
  for (const rel of state.dirty.keys()) candidates.add(rel);
  for (const [rel, h] of state.history) if (h.deleted) candidates.add(rel);

  for (const rel of [...candidates].sort()) {
    if (!rel.startsWith(scope) || !SNAPSHOT_PATH_RE.test(rel)) continue;
    if (!fs.existsSync(absOf(root, rel.split('/').slice(0, 2).join('/')))) continue; // series removed
    const h = state.history.get(rel);
    if (!h) continue; // never committed
    // The filename carries the track, so editing the frontmatter cannot unlock a snapshot.
    let track = parseSnapshotName(path.posix.basename(rel))?.track;
    if (!track && present.has(rel)) track = readNote(readUtf8(root, rel)).fm.track;
    if (!WRITE_ONCE.has(track)) continue;

    const reasons = [];
    if (h.blobs.size > 1) reasons.push(`has ${h.blobs.size} different committed versions`);
    if (state.dirty.has(rel)) reasons.push('has uncommitted changes');
    // present, not existsSync: a case-insensitive disk would hide a case-only rename.
    else if (!present.has(rel)) reasons.push('was deleted or renamed in a commit (restore it at this path)');
    if (reasons.length) {
      findings.push(finding('IMMUTABLE_SNAPSHOT', rel, `write-once ${track} snapshot ${reasons.join(' and ')}`));
    }
  }
  return { findings, warnings: [] };
}

const PURITY_DIRS = ['.claude', '_studio', 'scripts'];
const PURITY_SKIP_PREFIXES = ['scripts/test/', '.claude/worktrees/'];
const PURITY_SKIP_FILES = new Set(['.claude/settings.local.json']); // machine-local, not part of the harness
const PURITY_TEXT_RE = /\.(?:md|mjs|js|json|base|canvas|ya?ml|txt)$/i;
const PURITY_ALLOWED = new Set(['demo', '_probe']);
// The captured segment is greedy, so a slug never matches the start of a longer word.
// Bare slugs in prose are deliberately not matched: a slug can be an ordinary word.
// A hyphen before the word means it is part of a longer one; a slash does not.
const SERIES_PATH_RE = /(?<![A-Za-z0-9_-])series\/([A-Za-z0-9_][A-Za-z0-9_-]*)(\/?)/g;
const DECISION_LINK_RE = /\[\[([A-Za-z0-9_][A-Za-z0-9_-]*?)-D-\d{4}/g;
const SERIES_KEY_RE = /(?<![A-Za-z0-9_-])series:[ \t]*["']?([A-Za-z0-9_][A-Za-z0-9_-]*)/g;

/** No content series may be named inside the harness. */
export function validateHarnessPurity(root) {
  const findings = [];
  const real = new Set(seriesSlugs(root).filter((s) => !PURITY_ALLOWED.has(s)));

  const files = [];
  const walk = (rel) => {
    let entries;
    try {
      entries = fs.readdirSync(absOf(root, rel), { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      const child = `${rel}/${e.name}`;
      if (e.name === 'node_modules' || PURITY_SKIP_PREFIXES.includes(`${child}/`)) continue;
      if (e.isDirectory()) walk(child);
      else if (PURITY_TEXT_RE.test(e.name) && !PURITY_SKIP_FILES.has(child)) files.push(child);
    }
  };
  PURITY_DIRS.forEach(walk);

  for (const rel of files.sort()) {
    const hits = new Set();
    readUtf8(root, rel).split('\n').forEach((line, i) => {
      for (const m of line.matchAll(SERIES_PATH_RE)) {
        // With a slash it is clearly a path; without one, only a real series counts.
        if (m[2] ? !PURITY_ALLOWED.has(m[1]) : real.has(m[1])) hits.add(`line ${i + 1}: series/${m[1]}${m[2]}`);
      }
      for (const m of line.matchAll(DECISION_LINK_RE)) {
        if (real.has(m[1])) hits.add(`line ${i + 1}: [[${m[1]}-D-####`);
      }
      for (const m of line.matchAll(SERIES_KEY_RE)) {
        if (real.has(m[1])) hits.add(`line ${i + 1}: series: ${m[1]}`);
      }
    });
    if (hits.size) findings.push(finding('HARNESS_PURITY', rel, `content series referenced (${[...hits].join('; ')})`));
  }
  return { findings, warnings: [] };
}

// Templater tags are matched without writing the opening pair literally (see frontmatter.mjs).
const TAG_OPEN = '<' + '%';
const EXEC_BLOCK_RE = new RegExp(TAG_OPEN + '\\*[\\s\\S]*?%>\\n?', 'g');
const OUTPUT_TAG_RE = new RegExp(TAG_OPEN + '\\s*([A-Za-z_][A-Za-z0-9_]*)\\s*%>', 'g');
const SAMPLE_INTS = { t_year: 3, t_day: 120, t_sort: 3120 };
const CHARACTER_SCHEMA = '_studio/schemas/character.md';

/** Body headings listed under "## Body sections" in the character schema. */
function schemaHeadings(text) {
  const section = /^## Body sections\n([\s\S]*?)(?=^## |^```|(?![\s\S]))/m.exec(text.replace(/\r\n/g, '\n'));
  if (!section) return [];
  return [...section[1].matchAll(/^- `(## [^`]+)`(.*)$/gm)]
    .map((m) => ({ heading: m[1], optional: m[2].includes('(optional') }));
}

function sampleValue(key, registry) {
  if (key === 'series') return 'demo';
  const def = registry.fields[key] ?? registry.patterns.find((p) => p.regex.test(key));
  // A role other than mc, so that the faction line is required and checked.
  if (key === 'role') return def?.enum?.find((v) => v !== 'mc') ?? 'rival';
  if (def?.enum) return def.enum[0];
  if (def?.kind === 'int') return String(SAMPLE_INTS[key] ?? 1);
  if (def?.kind === 'link') return '"[[Sample]]"';
  return 'sample';
}

/**
 * Statically render a template: drop execution blocks, expand a tag that holds a whole
 * frontmatter line (for example factionLine), and fill the rest with sample values.
 */
function renderTemplate(text, registry) {
  const exec = (text.match(EXEC_BLOCK_RE) ?? []).join('\n');
  const rest = text.replace(EXEC_BLOCK_RE, '');
  const unknown = [];
  const lines = rest.split('\n');
  let fences = 0;

  const rendered = lines.map((line) => {
    if (line === '---') fences += 1;
    const inFrontmatter = fences === 1;
    const whole = inFrontmatter ? new RegExp('^' + OUTPUT_TAG_RE.source + '$').exec(line) : null;
    if (whole) {
      const decl = new RegExp('const ' + whole[1] + ' =[^\\n]*?`([a-z][a-z0-9_]*):').exec(exec);
      if (!decl) {
        unknown.push(whole[1]);
        return '';
      }
      return `${decl[1]}: ${sampleValue(decl[1], registry)}`;
    }
    const key = inFrontmatter ? /^([A-Za-z_]\w*):/.exec(line)?.[1] : undefined;
    return line.replace(OUTPUT_TAG_RE, () => (key ? sampleValue(key, registry).replace(/^"(.*)"$/, '$1') : 'Sample'));
  }).filter((line, i) => line !== '' || lines[i] === '');

  return { text: rendered.join('\n'), unknown };
}

/** Templates under _studio/templates/ must match the character schema. */
export function validateTemplates(root, { registry } = {}) {
  const findings = [];
  const reg = registry ?? loadRegistry(root);
  const schema = reg.types.character;
  const done = () => ({ findings, warnings: [] });
  const report = (file, detail) => findings.push(finding('TEMPLATE_SCHEMA', file, detail));
  if (!schema) {
    report(CHARACTER_SCHEMA, 'no character schema to check templates against');
    return done();
  }

  const templates = walkMarkdown(root, '_studio/templates');
  if (!templates.length) {
    report('_studio/templates', 'no .md templates found');
    return done();
  }
  const headings = schemaHeadings(readUtf8(root, CHARACTER_SCHEMA));
  const known = new Set(headings.map((h) => h.heading));
  const allowed = new Set([...schema.required, ...schema.required_full, ...schema.optional]);

  for (const rel of templates) {
    const { text, unknown } = renderTemplate(readUtf8(root, rel).replace(/\r\n/g, '\n'), reg);
    for (const token of unknown) report(rel, `cannot tell which key the tag "${token}" emits`);

    const front = /^---\n([\s\S]*?)\n---$/m.exec(text);
    if (!front) {
      report(rel, 'no frontmatter block');
      continue;
    }
    const keys = new Set([...front[1].matchAll(/^([A-Za-z_]\w*):/gm)].map((m) => m[1]));
    const full = /^sheet_detail:[ \t]*full[ \t]*$/m.test(front[1]);

    for (const key of keys) {
      if (!allowed.has(key) && !schema.patterns.some((re) => re.test(key))) {
        report(rel, `key "${key}" is not in the character schema`);
      }
    }
    const required = full ? [...schema.required, ...schema.required_full] : schema.required;
    for (const key of required) {
      if (!keys.has(key)) report(rel, `missing required key "${key}"`);
    }

    const present = new Set([...text.matchAll(/^## .+$/gm)].map((m) => m[0].trimEnd()));
    for (const h of present) {
      if (!known.has(h)) report(rel, `heading "${h}" is not in the schema's Body sections`);
    }
    if (full) {
      for (const h of headings) {
        if (!h.optional && !present.has(h.heading)) report(rel, `missing heading "${h.heading}"`);
      }
    }

    for (const msg of lintNote(text, 'series/demo/cast/Sample/Sample.md', reg)) {
      report(rel, `rendered sample: ${msg}`);
    }
  }
  return done();
}

/**
 * Run the selected checks (all of CHECKS by default).
 * Returns { ok, findings, warnings, counts }, with counts keyed by finding code.
 */
export function validateVault(root, { series, only, skipGit = false } = {}) {
  const asked = typeof only === 'string' ? only.split(',').map((s) => s.trim()).filter(Boolean) : only;
  const selected = new Set(asked?.length ? asked : CHECKS);
  const unknown = [...selected].filter((c) => !CHECKS.includes(c));
  if (unknown.length) throw new RangeError(`unknown check: ${unknown.join(', ')} (known: ${CHECKS.join(', ')})`);

  const findings = [];
  const warnings = [];
  const add = (res) => {
    findings.push(...res.findings);
    warnings.push(...res.warnings);
  };

  if (selected.has('schema')) add(validateSchemas(root, { series }));
  if (selected.has('duplicates')) add(validateDuplicateNames(root));
  if (selected.has('links') || selected.has('orphans')) {
    add(validateLinksAndOrphans(root, { series, checkLinks: selected.has('links'), checkOrphans: selected.has('orphans') }));
  }
  if (selected.has('as-of')) add(validateAsOf(root, { series }));
  if (selected.has('immutability')) add(validateSnapshotImmutability(root, { series, skipGit }));
  if (selected.has('purity')) add(validateHarnessPurity(root));
  if (selected.has('templates')) {
    try {
      add(validateTemplates(root));
    } catch (err) {
      findings.push(finding('TEMPLATE_SCHEMA', CHARACTER_SCHEMA, err.message));
    }
  }

  const counts = {};
  for (const f of [...findings, ...warnings]) counts[f.code] = (counts[f.code] ?? 0) + 1;
  return { ok: findings.length === 0, findings, warnings, counts };
}

/** One line per finding and warning, then a summary line. */
export function formatValidation(report) {
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  return [
    ...[...report.findings, ...report.warnings].map((f) => `${f.code} ${f.file}: ${f.detail}`),
    `${report.ok ? 'OK' : 'FAIL'} ${plural(report.findings.length, 'finding')}, ${plural(report.warnings.length, 'warning')}`,
  ];
}
