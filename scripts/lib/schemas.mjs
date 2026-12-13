// Schema registry loader.
// Reads the vault-wide field registry (_studio/schemas/_fields.md, block `pfs-fields`)
// and every note-type schema doc (_studio/schemas/*.md with a `pfs-schema` block).
// Consumed by the frontmatter lint hook and sync-types.
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';

export const KINDS = ['text', 'int', 'bool', 'date', 'list', 'link', 'links', 'tags', 'aliases'];

export const OBSIDIAN_TYPE = {
  text: 'text', int: 'number', bool: 'checkbox', date: 'date',
  list: 'multitext', link: 'text', links: 'multitext', tags: 'tags', aliases: 'aliases',
};

const UNIVERSAL_REQUIRED = ['type', 'status', 'schema_version'];

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Return the inner texts of every fenced block whose info string is exactly `yaml <tag>`, in order.
 * Normalizes CRLF to LF. Returns [] when no such block exists.
 */
export function extractBlocks(text, tag) {
  const src = String(text).replace(/\r\n/g, '\n');
  const re = new RegExp('^```yaml[ \\t]+' + escapeRegex(tag) + '[ \\t]*\\n([\\s\\S]*?)\\n```[ \\t]*$', 'gm');
  return [...src.matchAll(re)].map((m) => m[1]);
}

/** Inner text of the FIRST `yaml <tag>` block, or null. */
export function extractBlock(text, tag) {
  return extractBlocks(text, tag)[0] ?? null;
}

function asArray(v) {
  if (v === undefined || v === null) return [];
  return Array.isArray(v) ? v.map(String) : [String(v)];
}

/**
 * Load the schema registry rooted at `root` (the vault/repo root).
 * Throws when _studio/schemas/_fields.md is missing.
 */
export function loadRegistry(root) {
  const dir = path.join(root, '_studio', 'schemas');
  const fieldsPath = path.join(dir, '_fields.md');
  if (!fs.existsSync(fieldsPath)) {
    throw new Error('schema registry not found: ' + path.resolve(fieldsPath));
  }
  const errors = [];
  const fields = {};
  const patterns = [];
  const types = {};

  const fieldsBlock = extractBlock(fs.readFileSync(fieldsPath, 'utf8'), 'pfs-fields');
  if (fieldsBlock === null) {
    errors.push('_studio/schemas/_fields.md: no ```yaml pfs-fields block');
  } else {
    let doc;
    try {
      doc = parse(fieldsBlock) ?? {};
    } catch (e) {
      errors.push('_studio/schemas/_fields.md: pfs-fields block does not parse: ' + e.message);
      doc = {};
    }
    for (const [name, def] of Object.entries(doc.fields ?? {})) {
      const d = def ?? {};
      if (!KINDS.includes(d.kind)) {
        errors.push(`field ${name}: kind ${JSON.stringify(d.kind)} is not one of ${KINDS.join(', ')}`);
      }
      const entry = { kind: d.kind, desc: d.desc === undefined ? '' : String(d.desc) };
      if (d.enum !== undefined) entry.enum = asArray(d.enum);
      if (d.format !== undefined) entry.format = String(d.format);
      if (d.meta !== undefined) entry.meta = Boolean(d.meta);
      fields[name] = entry;
    }
    for (const [source, def] of Object.entries(doc.patterns ?? {})) {
      const d = def ?? {};
      if (!KINDS.includes(d.kind)) {
        errors.push(`pattern ${source}: kind ${JSON.stringify(d.kind)} is not one of ${KINDS.join(', ')}`);
      }
      let regex;
      try {
        regex = new RegExp('^(?:' + source + ')$');
      } catch (e) {
        errors.push(`pattern ${source}: invalid regex: ${e.message}`);
        continue;
      }
      patterns.push({ source, regex, kind: d.kind, desc: d.desc === undefined ? '' : String(d.desc) });
    }
  }

  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.md') && f !== '_fields.md').sort();
  for (const f of files) {
    const rel = path.posix.join('_studio', 'schemas', f);
    const block = extractBlock(fs.readFileSync(path.join(dir, f), 'utf8'), 'pfs-schema');
    if (block === null) continue;
    let doc;
    try {
      doc = parse(block) ?? {};
    } catch (e) {
      errors.push(`${rel}: pfs-schema block does not parse: ${e.message}`);
      continue;
    }
    const name = doc.type === undefined ? '' : String(doc.type);
    if (!name) {
      errors.push(`${rel}: pfs-schema block has no type`);
      continue;
    }
    if (types[name]) {
      errors.push(`${rel}: type ${name} already declared in ${types[name].file}`);
      continue;
    }
    const required = asArray(doc.required);
    const required_full = asArray(doc.required_full);
    const optional = asArray(doc.optional);
    // exempt_full: per role, keys from required_full that are not required (D-19)
    const exempt_full = {};
    for (const [role, keys] of Object.entries(doc.exempt_full ?? {})) {
      exempt_full[role] = asArray(keys);
      for (const key of exempt_full[role]) {
        if (!required_full.includes(key)) errors.push(`${rel}: exempt_full key ${key} is not in required_full`);
      }
    }
    const typePatterns = [];
    for (const src of asArray(doc.patterns)) {
      const p = patterns.find((x) => x.source === src);
      if (!p) errors.push(`${rel}: pattern ${src} is not declared in the registry`);
      else typePatterns.push(p.regex);
    }
    for (const u of UNIVERSAL_REQUIRED) {
      if (!required.includes(u)) errors.push(`${rel}: required lacks ${u}`);
    }
    for (const key of [...required, ...required_full, ...optional]) {
      if (fields[key]) continue;
      if (typePatterns.some((re) => re.test(key))) continue;
      errors.push(`${rel}: field ${key} is not in the registry`);
    }
    const statuses = asArray(doc.statuses);
    const statusEnum = fields.status?.enum;
    for (const s of statuses) {
      if (statusEnum && !statusEnum.includes(s)) errors.push(`${rel}: status ${s} in statuses is not in the status enum`);
    }
    const version = Number.isInteger(doc.version) ? doc.version : 0;
    if (!Number.isInteger(doc.version)) errors.push(`${rel}: version must be an integer`);
    // statuses: optional subset of the canon ladder this type may use (CAN-06); [] = full ladder
    types[name] = { version, required, required_full, exempt_full, optional, patterns: typePatterns, statuses, file: rel };
  }

  return { fields, patterns, types, errors };
}
