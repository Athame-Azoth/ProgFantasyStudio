// Facet and tone catalog plus the series composition check (GEN-08, D-01, D-03, D-18).
// Pure except the root-based loaders, which only read. Never writes vault files.
// Used by scripts/canon-query.mjs (composition subcommand) and scripts/lib/session-context.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { readNote } from './canon.mjs';

export const CORE_FACET = '_core-progression';
export const FACET_ID_RE = /^(_core-progression|(progression|interface|relationship|skin)\.[a-z0-9-]+)$/;
export const FACET_PARTS = ['conventions', 'checklist', 'sheet-fields', 'tropes', 'prompts'];
export const CHECKLIST_LINE_RE = /^- \[ \] ([A-Z]{2,3}-\d{2}) \[(G[1-6])\] (.+)$/;
export const TONE_HEADINGS = [
  'Touchstones and precedence', 'Moral frame', 'MC stance', 'Humor rules', 'Narration register', 'Stakes',
  'Secondary-cast defaults', 'Moves to avoid', 'Interview voice', 'Preferred dialogue modes',
  'Planning implications', 'Contrast check',
];
// Family cardinality per D-01/D-18: interface exactly one; the others one or more.
export const FAMILY_RULES = { progression: { min: 1 }, interface: { min: 1, max: 1 }, relationship: { min: 1 }, skin: { min: 1 } };

const toList = (v) => (v === null || v === undefined ? [] : Array.isArray(v) ? v.map(String) : [String(v)]);
const isUnset = (v) => v === null || v === undefined || String(v).trim() === '' || String(v).trim() === 'unset';
const familyOf = (id) => (id === CORE_FACET ? 'core' : String(id).split('.')[0]);

function readDir(abs) {
  try {
    return fs.readdirSync(abs, { withFileTypes: true });
  } catch {
    return [];
  }
}

/** Sorted folder names under _studio/facets that contain MODULE.md. Missing dir -> []. */
export function completeFacetDirs(root) {
  const dir = path.join(root, '_studio', 'facets');
  return readDir(dir)
    .filter((e) => e.isDirectory() && !e.name.startsWith('.') && fs.existsSync(path.join(dir, e.name, 'MODULE.md')))
    .map((e) => e.name)
    .sort();
}

/** Map<id, { id, family, displayName, prefix, conflicts, requires, file }> from _studio/facets/<id>/MODULE.md. */
export function loadFacets(root) {
  const out = new Map();
  for (const id of completeFacetDirs(root)) {
    const file = path.join(root, '_studio', 'facets', id, 'MODULE.md');
    const { fm } = readNote(fs.readFileSync(file, 'utf8'));
    out.set(id, {
      id,
      family: fm.facet_family ? String(fm.facet_family) : familyOf(id),
      displayName: fm.display_name ?? id,
      prefix: fm.checklist_prefix ?? null,
      conflicts: toList(fm.conflicts_with),
      requires: toList(fm.requires),
      file,
    });
  }
  return out;
}

/** Map<id, { id, displayName, touchstones, file }> from _studio/tones/<id>.md. Missing dir -> empty Map. */
export function loadTones(root) {
  const out = new Map();
  const dir = path.join(root, '_studio', 'tones');
  for (const e of readDir(dir)) {
    if (!e.isFile() || !e.name.endsWith('.md')) continue;
    const id = e.name.replace(/\.md$/, '');
    const file = path.join(dir, e.name);
    const { fm } = readNote(fs.readFileSync(file, 'utf8'));
    out.set(id, { id, displayName: fm.display_name ?? id, touchstones: toList(fm.touchstones), file });
  }
  return out;
}

/** Array or comma string -> trimmed IDs, dropping '' and 'unset'. */
export function parseFacetList(v) {
  const raw = Array.isArray(v) ? v.map((x) => String(x ?? '')) : v === null || v === undefined ? [] : String(v).split(',');
  return raw.map((s) => s.trim()).filter((s) => s !== '' && s !== 'unset');
}

const progressionOf = (facets, catalog) =>
  facets.filter((id) => id !== CORE_FACET && (catalog.get(id)?.family ?? familyOf(id)) === 'progression' && catalog.has(id));

/** Evaluate a composition. Returns { findings, impliedPrimary }. Findings warn; nothing blocks (D-03). */
export function checkComposition({ facets, primaryAxis, tone }, catalog, tones) {
  const list = parseFacetList(facets);
  const findings = [];
  if (list.length === 0) findings.push({ kind: 'unset', field: 'facets' });
  if (isUnset(tone)) findings.push({ kind: 'unset', field: 'tone' });

  if (list.includes(CORE_FACET)) findings.push({ kind: 'core' });
  const declared = list.filter((id) => id !== CORE_FACET);
  for (const id of declared) if (!catalog.has(id)) findings.push({ kind: 'unknown', id });
  if (!isUnset(tone) && !tones.has(String(tone).trim())) findings.push({ kind: 'unknown-tone', id: String(tone).trim() });

  const known = declared.filter((id) => catalog.has(id));
  if (list.length > 0) {
    for (const [family, rule] of Object.entries(FAMILY_RULES)) {
      const got = known.filter((id) => catalog.get(id).family === family);
      if (rule.max !== undefined && got.length > rule.max) {
        findings.push({ kind: 'family', family, want: `exactly ${rule.max}`, got });
      } else if (got.length < rule.min) {
        findings.push({ kind: 'family', family, want: rule.max !== undefined ? `exactly ${rule.max}` : `at least ${rule.min}`, got });
      }
    }
  }

  for (let i = 0; i < known.length; i++) {
    for (let j = i + 1; j < known.length; j++) {
      const a = catalog.get(known[i]);
      const b = catalog.get(known[j]);
      if (a.conflicts.includes(b.id) || b.conflicts.includes(a.id)) findings.push({ kind: 'conflict', a: a.id, b: b.id });
    }
  }

  for (const id of known) {
    for (const missing of catalog.get(id).requires) if (!declared.includes(missing)) findings.push({ kind: 'requires', id, missing });
  }

  let impliedPrimary = null;
  if (list.length > 0) {
    const prog = progressionOf(declared, catalog);
    const primary = isUnset(primaryAxis) ? null : String(primaryAxis).trim();
    if (prog.length > 1) {
      if (!prog.includes(primary)) findings.push({ kind: 'ask-primary', options: prog });
    } else if (primary !== null && !prog.includes(primary)) {
      findings.push({ kind: 'primary', id: primary });
    } else if (prog.length === 1 && primary === null) {
      impliedPrimary = prog[0];
    }
  }
  return { findings, impliedPrimary };
}

function formatOne(f) {
  switch (f.kind) {
    case 'unset': return `UNSET ${f.field}`;
    case 'core': return `WARN core ${CORE_FACET} is implicit; do not list it`;
    case 'unknown': return `WARN unknown ${f.id}`;
    case 'unknown-tone': return `WARN unknown-tone ${f.id}`;
    case 'family': return `WARN family ${f.family}: want ${f.want}, got ${f.got.length}${f.got.length ? ` (${f.got.join(', ')})` : ''}`;
    case 'conflict': return `WARN conflict ${f.a} x ${f.b}`;
    case 'requires': return `WARN requires ${f.id} needs ${f.missing}`;
    case 'primary': return `WARN primary ${f.id} is not a declared progression facet`;
    case 'ask-primary': return `ASK primary_axis: ${f.options.join(' | ')}`;
    default: return `WARN ${f.kind}`;
  }
}

/** Render findings as lines; a final `OK` only when there is no UNSET/WARN/ASK line. */
export function formatFindings({ findings, impliedPrimary }) {
  const lines = findings.map(formatOne);
  if (impliedPrimary) lines.push(`IMPLIED primary_axis=${impliedPrimary}`);
  if (findings.length === 0) lines.push('OK');
  return lines;
}

/** Which of facets, tone, primary_axis are unset in STATE frontmatter (heat excluded, D-17). */
export function missingComposition(fm, catalog) {
  const f = fm ?? {};
  const out = [];
  const list = parseFacetList(f.facets);
  if (list.length === 0) out.push('facets');
  if (isUnset(f.tone)) out.push('tone');
  const prog = list.filter((id) => id !== CORE_FACET && (catalog.get(id)?.family ?? familyOf(id)) === 'progression');
  if (prog.length > 1 && isUnset(f.primary_axis)) out.push('primary_axis');
  return out;
}
