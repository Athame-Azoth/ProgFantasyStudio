#!/usr/bin/env node
// Generate .obsidian/types.json from the field registry (_studio/schemas/_fields.md).
//
// Usage:
//   node scripts/sync-types.mjs           write .obsidian/types.json (Obsidian must be closed)
//   node scripts/sync-types.mjs --check   compare registry fields with types.json, exit 1 on mismatch
//
// Author-made properties already in types.json are kept. Registry fields are overwritten.
// Pattern fields (for example stat_*) cannot be listed by name and are skipped.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { loadRegistry, OBSIDIAN_TYPE } from './lib/schemas.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const typesPath = path.join(root, '.obsidian', 'types.json');

const { values } = parseArgs({ options: { check: { type: 'boolean', default: false } } });

function obsidianRunning() {
  if (process.platform !== 'win32') return false;
  try {
    const out = execFileSync('tasklist', ['/FI', 'IMAGENAME eq Obsidian.exe'], { encoding: 'utf8' });
    return /obsidian\.exe/i.test(out);
  } catch {
    return false;
  }
}

const registry = loadRegistry(root);
if (registry.errors.length > 0) {
  console.error('schema registry has errors:');
  for (const e of registry.errors) console.error('  ' + e);
  process.exit(1);
}

const wanted = {};
for (const [name, def] of Object.entries(registry.fields)) {
  const t = OBSIDIAN_TYPE[def.kind];
  if (t) wanted[name] = t;
}

let existing = { types: {} };
if (fs.existsSync(typesPath)) {
  try {
    existing = JSON.parse(fs.readFileSync(typesPath, 'utf8'));
  } catch (e) {
    console.error(`cannot parse ${typesPath}: ${e.message}`);
    process.exit(1);
  }
  if (!existing || typeof existing.types !== 'object' || existing.types === null) existing = { types: {} };
}

if (values.check) {
  const mismatches = Object.keys(wanted)
    .sort()
    .filter((k) => existing.types[k] !== wanted[k]);
  for (const k of mismatches) {
    console.log(`MISMATCH ${k}: types.json=${existing.types[k] ?? '(missing)'} registry=${wanted[k]}`);
  }
  if (mismatches.length > 0) process.exit(1);
  console.log('types.json in sync');
  process.exit(0);
}

if (obsidianRunning()) {
  console.error('Obsidian is running. Quit Obsidian first: it can write its in-memory config over .obsidian/types.json.');
  process.exit(1);
}

const merged = { ...existing.types, ...wanted };
const sorted = {};
for (const k of Object.keys(merged).sort()) sorted[k] = merged[k];

fs.mkdirSync(path.dirname(typesPath), { recursive: true });
fs.writeFileSync(typesPath, JSON.stringify({ types: sorted }, null, 2) + '\n');
if (registry.patterns.length > 0) {
  console.log(`note: ${registry.patterns.length} pattern field(s) skipped (for example stat_*); Obsidian assigns their types on first use`);
}
console.log(`wrote ${Object.keys(sorted).length} types`);
