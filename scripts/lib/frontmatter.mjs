// Frontmatter lint library (pure; no file system access).
// Used by scripts/lint-frontmatter.mjs (PostToolUse hook) and by tests.
// Findings are factual sentences about the note, never instructions.
import { parseDocument } from 'yaml';

export const EXCLUDED_BASENAMES = new Set([
  'CLAUDE.md', 'README.md', 'STUDIO.md', 'AUTHOR.md', 'SERIES-INDEX.md',
  // Fixed pointer/index files with no schema type: series/ACTIVE.md (active series pointer),
  // series/<slug>/DASHBOARD.md, series/<slug>/parking/PARKING.md (Bases index).
  // _studio/naming/BANNED-NAMES.md and series/<slug>/BANNED-NAMES.md (banned-name lists, Phase 4).
  // STATE.md is NOT excluded: it is a typed note (`type: state`, Phase 2).
  'DASHBOARD.md', 'ACTIVE.md', 'PARKING.md', 'BANNED-NAMES.md',
]);

// Decision outcome -> required status (decision.md table; D-10).
export const DECISION_OUTCOME_STATUS = Object.freeze({
  accepted: 'canon', rejected: 'rejected', parked: 'idea', revised: 'superseded',
});

const SCOPE_ROOTS = new Set(['series', '_author', '_studio']);
const UNIVERSAL = ['type', 'status', 'schema_version'];
const SINGULAR = { tag: 'tags', alias: 'aliases', cssclass: 'cssclasses' };
const KEY_RE = /^[a-z][a-z0-9_]*$/;
const SEGMENT_RE = /^[A-Za-z0-9_][A-Za-z0-9 _.'()-]*$/;
const RESERVED_RE = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;
const LINK_RE = /^\[\[[^[\]]+\]\]$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TEMPLATER = '<' + '%';

/**
 * Split LF text into frontmatter YAML and body.
 * Returns { yaml, body } or { error }.
 */
export function splitFrontmatter(text) {
  if (!text.startsWith('---\n')) {
    if (text.startsWith('﻿')) return { error: 'BOM before frontmatter' };
    if (text.startsWith('---\r\n')) return { error: 'CRLF line endings' };
    return { error: 'no frontmatter fence at line 1' };
  }
  const rest = text.slice(4);
  // Closing fence: a line that is exactly `---` (trailing spaces allowed).
  const m = /^---[ \t]*$/m.exec(rest);
  if (!m) return { error: 'unclosed frontmatter fence' };
  const yaml = rest.slice(0, m.index);
  let body = rest.slice(m.index + m[0].length);
  if (body.startsWith('\n')) body = body.slice(1);
  return { yaml, body };
}

/** True when a vault-relative POSIX path is a note the lint covers. */
export function inScope(relPosix) {
  const rel = String(relPosix);
  if (!rel.endsWith('.md')) return false;
  const segs = rel.split('/');
  if (!SCOPE_ROOTS.has(segs[0])) return false;
  if (rel.startsWith('_studio/templates/')) return false;
  if (EXCLUDED_BASENAMES.has(segs[segs.length - 1])) return false;
  return true;
}

/** Filename and path findings for a vault-relative POSIX path. */
export function checkFilename(relPosix) {
  const rel = String(relPosix);
  const out = [];
  const segs = rel.split('/');
  segs.forEach((raw, i) => {
    const seg = i === segs.length - 1 ? raw.replace(/\.md$/, '') : raw;
    if (seg === '') return;
    if (/[^\x00-\x7F]/.test(seg)) {
      out.push(`path segment \`${seg}\` contains non-ASCII characters; filenames are romanized ASCII and the true name belongs in \`display_name\` or \`aliases\``);
    } else if (!SEGMENT_RE.test(seg)) {
      out.push(`path segment \`${seg}\` contains characters outside letters, digits, space and _ . ' ( ) -`);
    }
    if (RESERVED_RE.test(seg)) {
      out.push(`path segment \`${seg}\` is a Windows reserved name`);
    }
    if (/[ .]$/.test(seg)) {
      out.push(`path segment \`${seg}\` ends with a space or a dot, which Windows does not allow`);
    }
  });
  if (rel.length > 200) {
    out.push(`path is ${rel.length} characters long; the limit is 200`);
  }
  return out;
}

const isEmpty = (v) => v === null || v === undefined || (typeof v === 'string' && v.trim() === '');
const show = (v) => (typeof v === 'string' ? v : JSON.stringify(v));

function looksLikeUnquotedLink(v) {
  return Array.isArray(v) && v.some((e) => Array.isArray(e));
}

function unquotedLinkText(v) {
  // [["X"]] -> X ; [["A"], ["B"]] -> A
  let x = v;
  while (Array.isArray(x)) x = x[0];
  return x === undefined || x === null ? 'Name' : String(x);
}

function checkKind(key, value, def, out) {
  const kind = def.kind;
  if (looksLikeUnquotedLink(value)) {
    out.push(`\`${key}\` looks like an unquoted wikilink; write it as \`"[[${unquotedLinkText(value)}]]"\``);
    return;
  }
  switch (kind) {
    case 'int':
      if (!Number.isInteger(value)) {
        out.push(typeof value === 'string'
          ? `\`${key}\` is the string "${value}"; the schema expects an integer`
          : `\`${key}\` is ${show(value)}; the schema expects an integer`);
        return;
      }
      break;
    case 'text':
      if (typeof value !== 'string') {
        out.push(`\`${key}\` is ${show(value)}; the schema expects text`);
        return;
      }
      break;
    case 'bool':
      if (typeof value !== 'boolean') out.push(`\`${key}\` is ${show(value)}; the schema expects true or false`);
      return;
    case 'date':
      if (typeof value !== 'string' || !DATE_RE.test(value)) {
        out.push(`\`${key}\` is ${show(value)}; the schema expects an ISO date YYYY-MM-DD`);
      }
      return;
    case 'tags':
      if (typeof value === 'string') return;
    // falls through
    case 'list':
    case 'aliases':
      if (!Array.isArray(value) || !value.every((e) => typeof e === 'string')) {
        out.push(`\`${key}\` is ${show(value)}; the schema expects a list of text values`);
      }
      return;
    case 'link':
      if (typeof value !== 'string' || !LINK_RE.test(value)) {
        out.push(`\`${key}\` is ${show(value)}; the schema expects a quoted wikilink like "[[Name]]"`);
      }
      return;
    case 'links':
      if (!Array.isArray(value) || !value.every((e) => typeof e === 'string' && LINK_RE.test(e))) {
        out.push(`\`${key}\` is ${show(value)}; the schema expects a list of quoted wikilinks like ["[[A]]", "[[B]]"]`);
      }
      return;
    default:
      return;
  }
  if (def.enum && !def.enum.includes(String(value))) {
    out.push(`\`${key}: ${show(value)}\` is not one of ${def.enum.join(', ')}`);
  }
  if (def.format) {
    let re;
    try { re = new RegExp(def.format); } catch { re = null; }
    if (re && !re.test(String(value))) out.push(`\`${key}: ${show(value)}\` does not match ${def.format}`);
  }
}

function checkSort(fm, a, b, sortKey, maxB, out) {
  const x = fm[a]; const y = fm[b]; const s = fm[sortKey];
  if (!Number.isInteger(x) || !Number.isInteger(y) || !Number.isInteger(s)) return;
  if (y < 0 || y > maxB) out.push(`\`${b}\` is ${y}; it must be between 0 and ${maxB}`);
  const want = x * 1000 + y;
  if (s !== want) out.push(`\`${sortKey}\` is ${s} but ${a}*1000 + ${b} = ${want}`);
}

/**
 * Lint one note. `relPosix` is the vault-relative POSIX path, `registry` from loadRegistry().
 * Returns an array of factual findings (empty when the note is clean).
 */
export function lintNote(text, relPosix, registry) {
  const out = [];
  const rel = String(relPosix);
  let src = String(text);
  const fatal = () => [...out, ...checkFilename(rel)];

  // 1-2. encoding
  if (src.startsWith('﻿')) {
    out.push('file starts with a byte-order mark (BOM)');
    src = src.slice(1);
  }
  if (src.includes('\r\n')) {
    out.push('file uses CRLF line endings; LF expected');
    src = src.replace(/\r\n/g, '\n');
  }

  // 3-4. fences
  const split = splitFrontmatter(src);
  if (split.error) {
    out.push(split.error === 'unclosed frontmatter fence'
      ? 'unclosed frontmatter fence'
      : 'no frontmatter: the file does not start with a `---` line');
    return fatal();
  }

  // 5-6. YAML
  const doc = parseDocument(split.yaml);
  if (doc.errors.length > 0) {
    for (const e of doc.errors) out.push(`YAML error ${e.code}: ${String(e.message).split('\n')[0]}`);
    return fatal();
  }
  const fm = doc.toJS();
  if (fm === null || typeof fm !== 'object' || Array.isArray(fm)) {
    if (fm === null && split.yaml.trim() === '') {
      out.push('frontmatter is empty');
    } else {
      out.push('frontmatter is not a key/value mapping');
    }
    return fatal();
  }
  const keys = Object.keys(fm);
  const fields = registry.fields ?? {};

  // 7. key style
  for (const k of keys) {
    if (SINGULAR[k]) out.push(`key \`${k}\` is the old singular form; Obsidian uses \`${SINGULAR[k]}\``);
    else if (!KEY_RE.test(k)) out.push(`key \`${k}\` is not lowercase snake_case`);
  }

  // 8. universal keys
  for (const k of UNIVERSAL) {
    if (!(k in fm)) out.push(`missing required key \`${k}\``);
  }

  // 9. type
  const typeName = typeof fm.type === 'string' ? fm.type : undefined;
  const schema = typeName !== undefined ? registry.types?.[typeName] : undefined;
  if ('type' in fm && !schema) {
    const known = Object.keys(registry.types ?? {}).sort().join(', ');
    out.push(`\`type: ${show(fm.type)}\` is not a known note type (known: ${known})`);
  }

  // 10. status
  const statusEnum = fields.status?.enum;
  if ('status' in fm && statusEnum && !statusEnum.includes(String(fm.status))) {
    out.push(`\`status: ${show(fm.status)}\` is not one of ${statusEnum.join(', ')}`);
  }

  // 10b. per-type status list (CAN-06); skipped when the status already failed the ladder check
  if (schema && Array.isArray(schema.statuses) && schema.statuses.length > 0 && 'status' in fm
      && (!statusEnum || statusEnum.includes(String(fm.status)))
      && !schema.statuses.includes(String(fm.status))) {
    out.push(`\`status: ${show(fm.status)}\` is not allowed for ${typeName} notes (allowed: ${schema.statuses.join(', ')})`);
  }

  // 10c. decision outcome/status pairing (D-10)
  if (typeName === 'decision' && typeof fm.outcome === 'string' && DECISION_OUTCOME_STATUS[fm.outcome]
      && 'status' in fm && String(fm.status) !== DECISION_OUTCOME_STATUS[fm.outcome]) {
    out.push(`\`outcome: ${fm.outcome}\` requires \`status: ${DECISION_OUTCOME_STATUS[fm.outcome]}\`, but status is ${show(fm.status)}`);
  }

  const patternKind = (k) => {
    for (const p of registry.patterns ?? []) if (p.regex.test(k)) return p;
    return null;
  };

  if (schema) {
    // 11. schema_version
    if ('schema_version' in fm && fm.schema_version !== schema.version) {
      out.push(`\`schema_version\` is ${show(fm.schema_version)}; the ${typeName} schema is version ${schema.version}`);
    }
    // 12. required keys
    const required = [...schema.required];
    const exempt = schema.exempt_full?.[fm.role] ?? [];
    if (fm.sheet_detail === 'full') required.push(...schema.required_full.filter((k) => !exempt.includes(k)));
    for (const k of required) {
      if (UNIVERSAL.includes(k) && !(k in fm)) continue; // reported in step 8
      if (!(k in fm)) out.push(`missing required key \`${k}\` for ${typeName}`);
      else if (isEmpty(fm[k])) out.push(`required key \`${k}\` is empty`);
    }
    // 13. unknown keys
    const allowed = new Set([...schema.required, ...schema.required_full, ...schema.optional]);
    for (const k of keys) {
      if (allowed.has(k)) continue;
      if (schema.patterns.some((re) => re.test(k))) continue;
      if (SINGULAR[k] || !KEY_RE.test(k)) continue; // reported in step 7
      out.push(`key \`${k}\` is not part of the ${typeName} schema` +
        (fields[k] ? ' (it is a registered field, but not used by this note type)' : ''));
    }
  }

  // 14. value kinds
  for (const k of keys) {
    const v = fm[k];
    if (v === null || v === undefined) continue;
    if (k === 'type' || k === 'status') continue; // reported in steps 9-10
    if (k === 'schema_version' && schema) continue; // reported in step 11
    const def = fields[k] ?? patternKind(k);
    if (!def) continue;
    if (typeof v === 'string' && v.trim() === '') continue; // empty: reported in step 12 when required
    checkKind(k, v, def, out);
  }

  // 15. derived ordering keys
  checkSort(fm, 't_year', 't_day', 't_sort', 999, out);
  checkSort(fm, 'book', 'chapter', 'story_sort', 999, out);

  // 16. Templater syntax
  if (src.includes(TEMPLATER) && !rel.startsWith('_studio/templates/')) {
    out.push('contains Templater syntax `' + TEMPLATER + '`, which is only allowed in `_studio/templates/`');
  }

  // 17. body
  if (split.body.trim() === '') {
    out.push('note body is empty; an empty body lets Templater folder templates fire');
  }

  // 18. filename
  out.push(...checkFilename(rel));
  return out;
}
