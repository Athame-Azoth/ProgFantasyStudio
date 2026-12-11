// Frontmatter lint, run as an exec-form PostToolUse hook.
//   node scripts/lint-frontmatter.mjs --mode write   (after Write|Edit|MultiEdit, D-16)
//   node scripts/lint-frontmatter.mjs --mode read    (after Read, on-next-touch, D-17)
// Reports findings as additionalContext. It never blocks: it always exits 0.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { lintNote, inScope } from './lib/frontmatter.mjs';
import { loadRegistry } from './lib/schemas.mjs';

function emit(text) {
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: text },
  }));
}

function main() {
  let mode = 'write';
  try {
    const { values } = parseArgs({ options: { mode: { type: 'string', default: 'write' } }, strict: false });
    if (values.mode === 'read') mode = 'read';
  } catch {
    // keep the default
  }

  const input = JSON.parse(fs.readFileSync(0, 'utf8'));
  const root = process.env.CLAUDE_PROJECT_DIR || input.cwd;
  const abs = input?.tool_input?.file_path;
  if (!abs || !root) return;

  const rel = path.relative(path.resolve(root), path.resolve(abs));
  if (rel === '' || rel.startsWith('..') || path.isAbsolute(rel)) return;
  const relPosix = rel.split(path.sep).join('/');
  if (!inScope(relPosix)) return;
  if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) return;

  // Read from disk: Edit inputs carry only the diff.
  const text = fs.readFileSync(abs, 'utf8');
  const registry = loadRegistry(root);
  const findings = lintNote(text, relPosix, registry);
  if (findings.length === 0) return;

  const n = findings.length;
  const head = mode === 'read'
    ? `Frontmatter lint (read): \`${relPosix}\` has ${n} schema problem(s); it may have been edited by hand:`
    : `Frontmatter lint (write): \`${relPosix}\` has ${n} problem(s):`;
  emit([head, ...findings.map((f) => `- ${f}`)].join('\n'));
}

try {
  main();
} catch (e) {
  emit(`Frontmatter lint could not run: ${e && e.message ? e.message : String(e)}`);
}
process.exitCode = 0;
