// validate.mjs - read-only whole-vault integrity checks (TLS-01).
// Never writes or modifies vault files.
import fs from 'node:fs';
import path from 'node:path';
import { loadRegistry, OBSIDIAN_TYPE } from './schemas.mjs';
import { lintNote, inScope, EXCLUDED_BASENAMES } from './frontmatter.mjs';
import { readNote, walkMarkdown, readActive } from './canon.mjs';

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
  if (PER_SERIES_ASOF_RE.test(relPosix)) return true;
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
