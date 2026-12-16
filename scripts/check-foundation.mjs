#!/usr/bin/env node
// check-foundation.mjs - structural assertions for every Phase 1 convention.
//
// Usage: node scripts/check-foundation.mjs [--only group1,group2,...]
// Groups: layout, git, obsidian, rules, claudemd, style, plugin, hooks, canon, world, cast, hero, outline, integrity
//
// Each check prints one line:
//   PASS [group] <description>
//   FAIL [group] <description>: <detail>
// File-related checks always name the repo-relative POSIX path so later plans
// can filter results by path. Exit code 1 if any selected check failed.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { execFileSync } from 'node:child_process';
import YAML from 'yaml';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const COMMANDS = ['status', 'new-series', 'promote', 'worldbuild', 'snapshot', 'interview', 'protagonist', 'outline'];
const RETIRED = ['/pfs:help', '/pfs:system-pass', '/pfs:readiness', '/pfs:heroine'];

// ---------------------------------------------------------------- helpers

const abs = (rel) => path.join(ROOT, ...rel.split('/'));
const exists = (rel) => fs.existsSync(abs(rel));
const isDir = (rel) => exists(rel) && fs.statSync(abs(rel)).isDirectory();
const isFile = (rel) => exists(rel) && fs.statSync(abs(rel)).isFile();
const read = (rel) => fs.readFileSync(abs(rel), 'utf8');
const readJson = (rel) => JSON.parse(read(rel));

function splitFence(text) {
  const t = text.replace(/^﻿/, '').replace(/\r\n/g, '\n');
  if (!t.startsWith('---\n')) return { fm: null, body: t };
  const end = t.indexOf('\n---', 4);
  if (end === -1) return { fm: null, body: t };
  const after = t.indexOf('\n', end + 4);
  return {
    fm: t.slice(4, end + 1),
    body: after === -1 ? '' : t.slice(after + 1),
  };
}

/** Parse the leading YAML frontmatter of a Markdown file ({} if none). */
function fm(rel) {
  const { fm: raw } = splitFence(read(rel));
  if (raw === null) return {};
  const parsed = YAML.parse(raw);
  return parsed && typeof parsed === 'object' ? parsed : {};
}

function body(rel) {
  return splitFence(read(rel)).body;
}

function git(args) {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}

function gitOk(args) {
  try {
    execFileSync('git', args, { cwd: ROOT, stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

function lineCount(text) {
  if (text === '') return 0;
  const n = text.split('\n').length;
  return text.endsWith('\n') ? n - 1 : n;
}

// ---------------------------------------------------------------- runner

let passed = 0;
let failed = 0;

/**
 * Run one check. fn returns true (pass), or a string / false (fail), or throws.
 */
function check(group, desc, fn) {
  let result;
  try {
    result = fn();
  } catch (err) {
    result = err && err.code === 'ENOENT' ? 'file not found' : String(err && err.message ? err.message : err).split('\n')[0];
  }
  if (result === true) {
    passed++;
    console.log(`PASS [${group}] ${desc}`);
  } else {
    failed++;
    const detail = typeof result === 'string' && result ? result : 'check failed';
    console.log(`FAIL [${group}] ${desc}: ${detail}`);
  }
}

const want = (cond, detail) => (cond ? true : detail);

// ---------------------------------------------------------------- groups

function groupLayout() {
  const g = 'layout';
  for (const d of ['_studio', '_studio/templates', '_studio/skeleton', '_author', 'series', 'scripts']) {
    check(g, `${d}/ directory exists`, () => want(isDir(d), 'missing directory'));
  }
  const files = ['README.md', '_studio/STUDIO.md', '_author/AUTHOR.md', 'series/SERIES-INDEX.md', '_studio/templates/.gitkeep', '_studio/skeleton/.gitkeep'];
  for (const f of files) {
    check(g, `${f} exists`, () => want(isFile(f), 'missing file'));
  }
  const readmeNeedles = ['Harness', 'Author-private', 'Content', '`_studio/`', '`_author/`', '`series/`', '`scripts/`', '`.claude/`', '/pfs:status'];
  for (const n of readmeNeedles) {
    check(g, `README.md mentions ${n}`, () => want(read('README.md').includes(n), `string ${n} not found`));
  }
  for (const f of ['_studio/STUDIO.md', '_author/AUTHOR.md', 'series/SERIES-INDEX.md']) {
    check(g, `${f} has an H1 heading`, () => want(/^# \S/m.test(read(f)), 'no line starting with "# "'));
  }
}

function groupGit() {
  const g = 'git';
  check(g, '.gitattributes first line is "* text=auto eol=lf"', () => {
    const first = read('.gitattributes').split('\n')[0].replace(/\r$/, '');
    return want(first === '* text=auto eol=lf', `first line is "${first}"`);
  });
  for (const line of ['.obsidian/workspace.json', '.obsidian/cache', 'node_modules/', '.claude/settings.local.json']) {
    check(g, `.gitignore contains ${line}`, () => {
      const lines = read('.gitignore').split('\n').map((l) => l.replace(/\r$/, '').trim());
      return want(lines.includes(line), 'line missing');
    });
  }
  check(g, '.obsidian/workspace.json is git-ignored', () => want(gitOk(['check-ignore', '-q', '.obsidian/workspace.json']), 'git check-ignore says not ignored'));
  check(g, 'git ls-files --eol shows no CRLF or mixed line endings', () => {
    const bad = git(['ls-files', '--eol'])
      .split('\n')
      .filter((l) => /w\/(crlf|mixed)|i\/crlf/.test(l))
      .map((l) => l.split('\t').pop());
    return want(bad.length === 0, `non-LF files: ${bad.join(', ')}`);
  });
  check(g, 'every tracked path is printable ASCII', () => {
    const paths = git(['-c', 'core.quotePath=false', 'ls-files', '-z']).split('\0');
    if (paths.length && paths[paths.length - 1] === '') paths.pop();
    const bad = paths.filter((p) => {
      for (const ch of p) {
        const c = ch.codePointAt(0);
        if (c < 0x20 || c > 0x7e) return true;
      }
      return false;
    });
    return want(bad.length === 0, `non-ASCII paths: ${bad.join(', ')}`);
  });
}

function groupObsidian() {
  const g = 'obsidian';
  const core = '.obsidian/core-plugins.json';
  check(g, `${core} has templates=false, bases/canvas/properties=true`, () => {
    const j = readJson(core);
    const errs = [];
    if (j.templates !== false) errs.push(`templates=${j.templates}`);
    for (const k of ['bases', 'canvas', 'properties']) if (j[k] !== true) errs.push(`${k}=${j[k]}`);
    return want(errs.length === 0, errs.join(', '));
  });
  const comm = '.obsidian/community-plugins.json';
  check(g, `${comm} lists dataview and templater-obsidian`, () => {
    const j = readJson(comm);
    if (!Array.isArray(j)) return 'not an array';
    const miss = ['dataview', 'templater-obsidian'].filter((p) => !j.includes(p));
    return want(miss.length === 0, `missing ${miss.join(', ')}`);
  });
  const tpl = '.obsidian/plugins/templater-obsidian/data.json';
  check(g, `${tpl} has safe Templater settings`, () => {
    const j = readJson(tpl);
    const errs = [];
    if (j.templates_folder !== '_studio/templates') errs.push(`templates_folder=${JSON.stringify(j.templates_folder)}`);
    if (j.trigger_on_file_creation_mode !== 'folder') errs.push(`trigger_on_file_creation_mode=${JSON.stringify(j.trigger_on_file_creation_mode)}`);
    if (j.only_trigger_for_matching_files !== true) errs.push(`only_trigger_for_matching_files=${j.only_trigger_for_matching_files}`);
    if (!Array.isArray(j.folder_templates) || j.folder_templates.length !== 0) errs.push('folder_templates not an empty array');
    if (!Array.isArray(j.file_templates) || j.file_templates.length !== 0) errs.push('file_templates not an empty array');
    if (j.user_scripts_folder !== '') errs.push(`user_scripts_folder=${JSON.stringify(j.user_scripts_folder)}`);
    const ignored = new Set((Array.isArray(j.ignore_folders_on_creation) ? j.ignore_folders_on_creation : []).map((e) => (e && typeof e === 'object' ? e.folder : e)));
    const missIgn = ['series', '_author', '_studio', 'scripts'].filter((f) => !ignored.has(f));
    if (missIgn.length) errs.push(`ignore_folders_on_creation missing ${missIgn.join(', ')}`);
    return want(errs.length === 0, errs.join('; '));
  });
  const app = '.obsidian/app.json';
  check(g, `${app} userIgnoreFilters includes node_modules/`, () => {
    const j = readJson(app);
    return want(Array.isArray(j.userIgnoreFilters) && j.userIgnoreFilters.includes('node_modules/'), `userIgnoreFilters=${JSON.stringify(j.userIgnoreFilters)}`);
  });
  const types = '.obsidian/types.json';
  check(g, `${types} declares realm_tier/t_sort/story_sort/aliases/tags`, () => {
    const t = (readJson(types) || {}).types || {};
    const expect = { realm_tier: 'number', t_sort: 'number', story_sort: 'number', aliases: 'aliases', tags: 'tags' };
    const errs = Object.entries(expect).filter(([k, v]) => t[k] !== v).map(([k, v]) => `${k}=${JSON.stringify(t[k])} (want ${v})`);
    return want(errs.length === 0, errs.join(', '));
  });
  const dv = '.obsidian/plugins/dataview/data.json';
  // Only this key: Dataview rewrites the full settings object later.
  check(g, `${dv} enables DataviewJS`, () => {
    const v = readJson(dv).enableDataviewJs;
    return want(v === true, `enableDataviewJs=${JSON.stringify(v)}`);
  });
  const tracked = (() => {
    try {
      return new Set(git(['-c', 'core.quotePath=false', 'ls-files', '.obsidian']).split('\n').filter(Boolean));
    } catch {
      return new Set();
    }
  })();
  for (const f of [core, comm, types, tpl, '.obsidian/plugins/templater-obsidian/main.js', '.obsidian/plugins/dataview/main.js', dv]) {
    check(g, `${f} is tracked in git`, () => want(tracked.has(f), 'not tracked'));
  }
  check(g, '.obsidian/workspace.json is not tracked in git', () => want(!tracked.has('.obsidian/workspace.json'), 'workspace.json is tracked'));
}

function groupRules() {
  const g = 'rules';
  const core = '.claude/rules/pfs-core.md';
  const dev = '.claude/rules/pfs-harness-dev.md';
  const content = '.claude/rules/pfs-content.md';

  check(g, `${core} exists`, () => want(isFile(core), 'missing file'));
  check(g, `${core} has fewer than 200 lines`, () => {
    const n = lineCount(read(core));
    return want(n < 200, `${n} lines`);
  });
  check(g, `${core} frontmatter has no paths key (always loaded)`, () => want(!('paths' in fm(core)), 'paths key present'));
  const coreNeedles = [...COMMANDS.map((c) => `/pfs:${c}`), '/pfs:worldbuild system', '_studio/schemas/', 'Scope', 'design the power system', 'heroine idea', 'parking lot', 'refuses or warns before proceeding', '_studio/tones/', '_studio/facets/', 'Moves to avoid', 'Composition: unset', 'set composition'];
  for (const n of coreNeedles) {
    check(g, `${core} contains ${n}`, () => want(read(core).includes(n), 'string not found'));
  }
  for (const r of RETIRED) {
    check(g, `${core} does not mention retired ${r}`, () => {
      const re = new RegExp(r.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\w-])');
      return want(!re.test(read(core)), 'retired command present');
    });
  }

  check(g, `${dev} frontmatter paths include .planning/**, scripts/**, .claude/**`, () => {
    const p = fm(dev).paths;
    if (!Array.isArray(p)) return 'frontmatter paths missing or not an array';
    const miss = ['.planning/**', 'scripts/**', '.claude/**'].filter((x) => !p.includes(x));
    return want(miss.length === 0, `frontmatter paths missing ${miss.join(', ')}`);
  });
  check(g, `${content} frontmatter paths include series/**, _author/**, _studio/**`, () => {
    const p = fm(content).paths;
    if (!Array.isArray(p)) return 'frontmatter paths missing or not an array';
    const miss = ['series/**', '_author/**', '_studio/**'].filter((x) => !p.includes(x));
    return want(miss.length === 0, `frontmatter paths missing ${miss.join(', ')}`);
  });
}

function groupClaudemd() {
  const g = 'claudemd';
  const f = 'CLAUDE.md';
  const SCOPE = 'Scope note (ProgFantasyStudio)';
  for (const n of [SCOPE, '.claude/rules/pfs-core.md']) {
    check(g, `${f} contains ${n}`, () => want(read(f).includes(n), 'string not found'));
  }
  for (const n of ['/progfantasy:']) {
    check(g, `${f} does not contain ${n}`, () => want(!read(f).includes(n), 'forbidden string present'));
  }
  check(g, `${f} is under 16000 bytes`, () => {
    const size = fs.statSync(abs(f)).size;
    return want(size < 16000, `${size} bytes`);
  });
  check(g, `${f} is under 200 lines`, () => {
    const n = lineCount(read(f));
    return want(n < 200, `${n} lines`);
  });
  check(g, `${f} scope note sits outside every GSD managed block`, () => {
    const lines = read(f).split('\n');
    const idx = lines.findIndex((l) => l.includes(SCOPE));
    if (idx === -1) return 'scope note not found';
    let open = null;
    for (let i = 0; i < lines.length; i++) {
      const s = lines[i].match(/<!--\s*GSD:([\w-]+)-start\b/);
      const e = lines[i].match(/<!--\s*GSD:([\w-]+)-end\b/);
      if (s) open = { name: s[1], line: i };
      if (e && open) {
        if (idx > open.line && idx < i) return `scope note at line ${idx + 1} is inside GSD:${open.name} block`;
        open = null;
      }
    }
    if (open && idx > open.line) return `scope note at line ${idx + 1} is inside unterminated GSD:${open.name} block`;
    return true;
  });
  const proj = '.planning/PROJECT.md';
  check(g, `${proj} no longer says "Root CLAUDE.md encodes"`, () => want(!read(proj).includes('Root CLAUDE.md encodes'), 'stale sentence present'));
  check(g, `${proj} mentions pfs-core.md`, () => want(read(proj).includes('pfs-core.md'), 'string not found'));
  check(g, '.planning/codebase/STACK.md exists', () => want(isFile('.planning/codebase/STACK.md'), 'missing file'));
}

function groupStyle() {
  const g = 'style';
  const style = '.claude/output-styles/dev-editor.md';
  const settings = '.claude/settings.json';
  let styleName;
  check(g, `${style} frontmatter has a name`, () => {
    styleName = fm(style).name;
    return want(typeof styleName === 'string' && styleName.length > 0, 'name missing');
  });
  check(g, `${style} keep-coding-instructions is absent or false`, () => {
    const v = fm(style)['keep-coding-instructions'];
    return want(v === undefined || v === false, `keep-coding-instructions=${JSON.stringify(v)}`);
  });
  check(g, `${style} harness scope includes root config files`, () => want(read(style).includes('or root config files'), 'string not found'));
  check(g, `${settings} outputStyle matches ${style} name exactly`, () => {
    const j = readJson(settings);
    if (styleName === undefined) return `style name unavailable from ${style}`;
    return want(j.outputStyle === styleName, `outputStyle=${JSON.stringify(j.outputStyle)} vs name=${JSON.stringify(styleName)}`);
  });
  check(g, `${settings} enables pfs@skills-dir plugin`, () => {
    const j = readJson(settings);
    return want(j.enabledPlugins && j.enabledPlugins['pfs@skills-dir'] === true, 'enabledPlugins["pfs@skills-dir"] is not true');
  });
}

function groupPlugin() {
  const g = 'plugin';
  const manifest = '.claude/skills/pfs/.claude-plugin/plugin.json';
  const skillsDir = '.claude/skills/pfs/skills';
  check(g, `${manifest} has name "pfs"`, () => {
    const j = readJson(manifest);
    return want(j.name === 'pfs', `name=${JSON.stringify(j.name)}`);
  });
  for (const c of COMMANDS) {
    const f = `${skillsDir}/${c}/SKILL.md`;
    check(g, `${f} exists with name=${c} and disable-model-invocation=true`, () => {
      if (!isFile(f)) return 'missing file';
      const m = fm(f);
      const errs = [];
      if (m.name !== c) errs.push(`name=${JSON.stringify(m.name)}`);
      if (m['disable-model-invocation'] !== true) errs.push(`disable-model-invocation=${JSON.stringify(m['disable-model-invocation'])}`);
      return want(errs.length === 0, errs.join(', '));
    });
  }
  check(g, `${skillsDir}/ contains only the ${COMMANDS.length} command folders`, () => {
    if (!isDir(skillsDir)) return 'missing directory';
    const extra = fs
      .readdirSync(abs(skillsDir), { withFileTypes: true })
      .filter((d) => d.isDirectory() && !COMMANDS.includes(d.name))
      .map((d) => d.name);
    return want(extra.length === 0, `unexpected folders: ${extra.join(', ')}`);
  });
  const status = `${skillsDir}/status/SKILL.md`;
  check(g, `${status} lists every /pfs: command`, () => {
    const t = read(status);
    const miss = COMMANDS.filter((c) => !t.includes(`/pfs:${c}`));
    return want(miss.length === 0, `missing /pfs:${miss.join(', /pfs:')}`);
  });
  check(g, `${status} mentions no retired command`, () => {
    const t = read(status);
    const hit = RETIRED.filter((r) => new RegExp(r.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\w-])').test(t));
    return want(hit.length === 0, `retired present: ${hit.join(', ')}`);
  });
}

function groupHooks() {
  const g = 'hooks';
  const settings = '.claude/settings.json';
  const findHook = (matcher) => {
    const j = readJson(settings);
    const entries = (j.hooks && j.hooks.PostToolUse) || [];
    for (const e of entries) {
      if (e && e.matcher === matcher) {
        for (const h of e.hooks || []) if (h && h.command === 'node') return h;
      }
    }
    return null;
  };
  check(g, `${settings} PostToolUse Write|Edit|MultiEdit runs lint in write mode (exec form)`, () => {
    const h = findHook('Write|Edit|MultiEdit');
    if (!h) return 'no matching entry with command "node"';
    const wantArgs = ['${CLAUDE_PROJECT_DIR}/scripts/lint-frontmatter.mjs', '--mode', 'write'];
    return want(JSON.stringify(h.args) === JSON.stringify(wantArgs), `args=${JSON.stringify(h.args)}`);
  });
  check(g, `${settings} PostToolUse Read runs lint in read mode (exec form)`, () => {
    const h = findHook('Read');
    if (!h) return 'no matching entry with command "node"';
    const a = Array.isArray(h.args) ? h.args : [];
    return want(a.length >= 2 && a[a.length - 2] === '--mode' && a[a.length - 1] === 'read', `args=${JSON.stringify(h.args)}`);
  });
  check(g, `${settings} PreToolUse Write|Edit|MultiEdit runs guard-snapshot.mjs (exec form)`, () => {
    const j = readJson(settings);
    const entries = (j.hooks && j.hooks.PreToolUse) || [];
    const wantArgs = JSON.stringify(['${CLAUDE_PROJECT_DIR}/scripts/guard-snapshot.mjs']);
    const ok = entries.some((e) => e && e.matcher === 'Write|Edit|MultiEdit'
      && (e.hooks || []).some((h) => h && h.command === 'node' && JSON.stringify(h.args) === wantArgs));
    return want(ok, `hooks=${JSON.stringify(j.hooks && j.hooks.PreToolUse)}`);
  });
  for (const f of ['scripts/lint-frontmatter.mjs', 'scripts/lib/frontmatter.mjs', 'scripts/lib/schemas.mjs', 'scripts/guard-snapshot.mjs']) {
    check(g, `${f} exists`, () => want(isFile(f), 'missing file'));
  }
}

/** Recursively list repo-relative POSIX paths of files under rel (skipping dot dirs except the root). */
function walk(rel, skip = []) {
  const out = [];
  const visit = (r) => {
    if (skip.some((s) => r === s || r.startsWith(s + '/'))) return;
    for (const ent of fs.readdirSync(abs(r), { withFileTypes: true })) {
      const child = `${r}/${ent.name}`;
      if (ent.isDirectory()) {
        if (ent.name === 'node_modules' || ent.name === '.git') continue;
        visit(child);
      } else if (ent.isFile()) out.push(child);
    }
  };
  if (isDir(rel)) visit(rel);
  return out;
}

function groupCanon() {
  const g = 'canon';
  const settings = '.claude/settings.json';
  const promote = '.claude/skills/pfs/skills/promote/SKILL.md';
  const newSeries = '.claude/skills/pfs/skills/new-series/SKILL.md';
  const impact = '.claude/skills/pfs/skills/promote/impact.md';
  const skeleton = '_studio/skeleton/SKELETON.md';
  const core = '.claude/rules/pfs-core.md';

  // 1. Phase 2 artifacts exist
  for (const f of [
    'scripts/lib/canon.mjs',
    'scripts/canon-query.mjs',
    'scripts/lib/session-context.mjs',
    'scripts/session-start.mjs',
    skeleton,
    '_studio/schemas/parking.md',
    '_studio/schemas/state.md',
    'series/ACTIVE.md',
    '.claude/skills/pfs/skills/promote/direct.md',
    impact,
    'scripts/test/canon.test.mjs',
    'scripts/test/session-start.test.mjs',
    'scripts/test/skeleton.test.mjs',
    '.claude/skills/pfs/skills/promote/composition.md',
    'scripts/lib/facets.mjs',
    'scripts/test/facets.test.mjs',
    'scripts/lib/readiness.mjs',
    'scripts/readiness.mjs',
    'scripts/test/readiness.test.mjs',
  ]) {
    check(g, `${f} exists`, () => want(isFile(f), 'missing file'));
  }

  // 2. SessionStart hook
  check(g, `${settings} SessionStart startup|resume|clear|compact|fork runs session-start.mjs (exec form)`, () => {
    const j = readJson(settings);
    const entries = (j.hooks && j.hooks.SessionStart) || [];
    const e = entries.find((x) => x && x.matcher === 'startup|resume|clear|compact|fork');
    if (!e) return 'no SessionStart entry with matcher startup|resume|clear|compact|fork';
    const wantArgs = ['${CLAUDE_PROJECT_DIR}/scripts/session-start.mjs'];
    const h = (e.hooks || []).find((x) => x && x.command === 'node' && JSON.stringify(x.args) === JSON.stringify(wantArgs));
    return want(!!h, `hooks=${JSON.stringify(e.hooks)}`);
  });

  // 3. permissions
  check(g, `${settings} permissions allow only canon-query.mjs, readiness.mjs, pacing.mjs, validate.mjs and snapshot-diff.mjs`, () => {
    const p = readJson(settings).permissions;
    return want(JSON.stringify(p) === JSON.stringify({ allow: ['Bash(node scripts/canon-query.mjs *)', 'Bash(node scripts/readiness.mjs *)', 'Bash(node scripts/pacing.mjs *)', 'Bash(node scripts/validate.mjs *)', 'Bash(node scripts/snapshot-diff.mjs *)'] }), `permissions=${JSON.stringify(p)}`);
  });

  // 4. ACTIVE.md pointer
  check(g, 'series/ACTIVE.md has string active and an H1 body', () => {
    if (typeof fm('series/ACTIVE.md').active !== 'string') return 'frontmatter active is not a string';
    return want(/^# \S/m.test(body('series/ACTIVE.md')), 'body has no H1');
  });

  // 5. no CLAUDE.md under _studio/
  check(g, '_studio/ contains no file named CLAUDE.md', () => {
    const hits = walk('_studio').filter((f) => path.posix.basename(f) === 'CLAUDE.md');
    return want(hits.length === 0, `found ${hits.join(', ')}`);
  });

  // 6. skeleton blocks
  check(g, `${skeleton} has exactly 5 series-file blocks and a CLAUDE.md block under 60 lines`, () => {
    const lines = read(skeleton).replace(/\r\n/g, '\n').split('\n');
    const opens = lines.filter((l) => l.startsWith('````md series-file '));
    if (opens.length !== 5) return `found ${opens.length} series-file blocks`;
    const start = lines.findIndex((l) => l.trim() === '````md series-file CLAUDE.md');
    if (start === -1) return 'no ````md series-file CLAUDE.md block';
    let end = -1;
    for (let i = start + 1; i < lines.length; i++) if (lines[i] === '````') { end = i; break; }
    if (end === -1) return 'CLAUDE.md block not closed';
    const n = end - start - 1;
    return want(n < 60, `CLAUDE.md block has ${n} lines`);
  });

  // 7. skeleton parking base
  check(g, `${skeleton} queries the parking folder by type`, () => {
    const t = read(skeleton);
    if (!t.includes('file.inFolder("series/{{slug}}/parking")')) return 'missing file.inFolder("series/{{slug}}/parking")';
    return want(t.includes('type == "parking"'), 'missing type == "parking"');
  });

  // 7b. skeleton dashboard and as-of query
  check(g, `${skeleton} has the dashboard and as-of query blocks`, () => {
    const t = read(skeleton);
    const missing = ['````md series-file dashboard.base', '````md series-file queries/as-of.md', '```dataviewjs', "'type == \"state\"'"].filter((n) => !t.includes(n));
    return want(missing.length === 0, `missing ${missing.join(', ')}`);
  });

  // 8. new-series skill
  check(g, `${newSeries} is the real skill`, () => {
    const t = read(newSeries);
    if (t.includes('Not built yet')) return 'still says Not built yet';
    const missing = ['$ARGUMENTS', '_studio/skeleton/SKELETON.md', 'series/ACTIVE.md', 'logline', 'canon-query.mjs composition', 'series-composition'].filter((n) => !t.includes(n));
    return want(missing.length === 0, `missing ${missing.join(', ')}`);
  });

  // 9. promote skill
  check(g, `${promote} is the real skill under 150 lines`, () => {
    const t = read(promote);
    if (t.includes('Not built yet')) return 'still says Not built yet';
    const missing = ['$ARGUMENTS', '--direct', '(direct.md)', '(impact.md)', 'canon-query.mjs', '(composition.md)'].filter((n) => !t.includes(n));
    if (missing.length) return `missing ${missing.join(', ')}`;
    const n = lineCount(t);
    return want(n < 150, `${n} lines`);
  });

  // 9b. STATE phase and dangling affects
  check(g, `${promote} cites the Phase section and state.md has it`, () => {
    if (!read(promote).includes('§ Phase')) return 'SKILL.md does not cite § Phase';
    return want(/^## Phase$/m.test(read('_studio/schemas/state.md')), 'state.md has no ## Phase');
  });
  check(g, `${promote} removes dangling affects links`, () =>
    want(read(promote).includes('remove each `affects` link to a note that was not created'), 'missing the dangling-affects rule'));

  // 10. impact pass flag
  check(g, `${impact} sets needs_review: true with review_reason`, () => {
    const t = read(impact);
    const missing = ['needs_review: true', 'review_reason'].filter((n) => !t.includes(n));
    return want(missing.length === 0, `missing ${missing.join(', ')}`);
  });

  // 11. router behavior
  check(g, `${core} carries Phase 2 router behavior`, () => {
    const t = read(core);
    if (t.includes('Phase 2 adds the dedicated parking lot note')) return 'still contains the Phase 1 parking placeholder';
    const missing = ['series/ACTIVE.md', 'Status line', 'Re-proposal check', 'Series switch', 'Session logging', 'type: parking', 'needs_review'].filter((n) => !t.includes(n));
    return want(missing.length === 0, `missing ${missing.join(', ')}`);
  });

  // 12. CAN-07 / SC4 wording
  check(g, '.planning/REQUIREMENTS.md CAN-07 is metadata-only', () => {
    const line = read('.planning/REQUIREMENTS.md').split('\n').find((l) => l.includes('**CAN-07**'));
    if (!line) return 'no **CAN-07** line';
    return want(line.includes('metadata-only'), 'CAN-07 line lacks metadata-only');
  });
  check(g, '.planning/ROADMAP.md Phase 2 SC4 allows a metadata-only needs_review flag', () =>
    want(read('.planning/ROADMAP.md').includes('metadata-only `needs_review` flag is allowed'), 'missing reworded SC4'));

  // 13. decision filename pattern
  for (const f of ['_studio/schemas/filenames.md', '_studio/schemas/decision.md']) {
    check(g, `${f} documents <slug>-D-####-<topic>.md`, () => want(read(f).includes('<slug>-D-####-<topic>.md'), 'missing pattern'));
  }

  // 14. harness purity
  check(g, '.claude/, _studio/, scripts/ name no real series slug', () => {
    const allowed = ['demo', '_probe'];
    const bad = [];
    for (const root of ['.claude', '_studio', 'scripts']) {
      for (const f of walk(root, ['scripts/test', '.claude/worktrees'])) { // worktrees are git copies, not harness source
        if (!/\.(md|mjs|json)$/.test(f)) continue;
        const t = read(f);
        for (const m of t.matchAll(/series\/([A-Za-z0-9_-]+)\//g)) {
          if (!allowed.includes(m[1])) bad.push(`${f}: series/${m[1]}/`);
        }
      }
    }
    return want(bad.length === 0, bad.slice(0, 5).join('; '));
  });
}

function groupWorld() {
  const g = 'world';
  const wb = '.claude/skills/pfs/skills/worldbuild';
  const skill = `${wb}/SKILL.md`;
  const worldStages = `${wb}/world-stages.md`;
  const systemStages = `${wb}/system-stages.md`;
  const status = '.claude/skills/pfs/skills/status/SKILL.md';
  const promote = '.claude/skills/pfs/skills/promote/SKILL.md';
  const gates = '.claude/skills/pfs/skills/promote/gates.md';
  const agent = '.claude/agents/pfs-playability-reviewer.md';
  const checklist = '_studio/checklists/core-world.md';
  const core = '.claude/rules/pfs-core.md';

  const lacks = (t, needles) => needles.filter((n) => !t.includes(n));

  // 1. Phase 4 artifacts exist
  for (const f of [
    'scripts/lib/readiness.mjs',
    'scripts/readiness.mjs',
    'scripts/lib/calendar.mjs',
    'scripts/lib/names.mjs',
    'scripts/test/readiness.test.mjs',
    'scripts/test/calendar.test.mjs',
    'scripts/test/names.test.mjs',
    checklist,
    '_studio/naming/BANNED-NAMES.md',
    '_studio/schemas/location.md',
    '_studio/schemas/item.md',
    '_studio/schemas/glossary.md',
    '_studio/schemas/gate-checklist.md',
    worldStages,
    systemStages,
    `${wb}/checkpoint.md`,
    `${wb}/naming.md`,
    `${wb}/playtest.md`,
    `${wb}/devils-advocate.md`,
    gates,
    agent,
  ]) {
    check(g, `${f} exists`, () => want(isFile(f), 'missing file'));
  }

  // 2. worldbuild skill is real
  check(g, `${skill} is the real skill under 100 lines`, () => {
    const t = read(skill);
    if (t.includes('Not built yet')) return 'still says Not built yet';
    const missing = lacks(t, ['$ARGUMENTS', 'readiness.mjs', '(world-stages.md)', '(system-stages.md)', '(checkpoint.md)', '(naming.md)', '/pfs:promote']);
    if (missing.length) return `missing ${missing.join(', ')}`;
    const n = lineCount(t);
    return want(n < 100, `${n} lines`);
  });

  // 3. stage headings
  const stageHeads = (rel, stages) => {
    for (const s of stages) {
      check(g, `${rel} has a ## ${s} stage heading`, () => {
        const re = new RegExp(`^## ${s}\\b`, 'm');
        return want(re.test(read(rel)), `no ## ${s} line`);
      });
    }
  };
  stageHeads(worldStages, ['core-fantasy', 'geography', 'history', 'factions', 'economy', 'calendar', 'naming']);
  stageHeads(systemStages, ['ceiling', 'ladder', 'costs', 'paths', 'resources', 'cross-tier']);

  // 4. status skill runs the gate report
  check(g, `${status} runs readiness.mjs and no longer defers to Phase 4`, () => {
    const t = read(status);
    if (t.includes('Arrives in Phase 4')) return 'still says Arrives in Phase 4';
    return want(t.includes('readiness.mjs'), 'missing readiness.mjs');
  });

  // 5. promote gate actions
  check(g, `${promote} links (gates.md)`, () => want(read(promote).includes('(gates.md)'), 'missing (gates.md)'));
  check(g, `${gates} documents waivers, passes and overrides`, () => {
    const missing = lacks(read(gates), ['gate_waived', 'pass gate', 'override gate', '## Overrides', 'readiness.mjs']);
    return want(missing.length === 0, `missing ${missing.join(', ')}`);
  });

  // 6. reviewer agent is read-only
  check(g, `${agent} name is pfs-playability-reviewer`, () => {
    const n = fm(agent).name;
    return want(n === 'pfs-playability-reviewer', `name=${JSON.stringify(n)}`);
  });
  check(g, `${agent} tools are a non-empty subset of Read, Grep, Glob`, () => {
    const raw = fm(agent).tools;
    const list = Array.isArray(raw) ? raw.map(String) : typeof raw === 'string' ? raw.split(',') : [];
    const tools = list.map((s) => s.trim()).filter(Boolean);
    if (tools.length === 0) return `tools=${JSON.stringify(raw)}`;
    const bad = tools.filter((x) => !['Read', 'Grep', 'Glob'].includes(x));
    return want(bad.length === 0, `disallowed tools ${bad.join(', ')}`);
  });
  check(g, `${agent} body cites status: canon, CP-13, CP-14`, () => {
    const missing = lacks(body(agent), ['status: canon', 'CP-13', 'CP-14']);
    return want(missing.length === 0, `missing ${missing.join(', ')}`);
  });

  // 7. core-world checklist frontmatter
  check(g, `${checklist} is a gate-checklist with prefix CW`, () => {
    const f = fm(checklist);
    if (f.type !== 'gate-checklist') return `type=${JSON.stringify(f.type)}`;
    return want(f.checklist_prefix === 'CW', `checklist_prefix=${JSON.stringify(f.checklist_prefix)}`);
  });

  // 8. router points to Phase 4 procedures
  check(g, `${core} points to worldbuild playtest, devils-advocate and naming procedures`, () => {
    const missing = lacks(read(core), ['worldbuild/playtest.md', 'worldbuild/devils-advocate.md', 'worldbuild/naming.md']);
    return want(missing.length === 0, `missing ${missing.join(', ')}`);
  });
}

function groupCast() {
  const g = 'cast';
  const skills = '.claude/skills/pfs/skills';
  const snapshot = `${skills}/snapshot/SKILL.md`;
  const interview = `${skills}/interview/SKILL.md`;
  const status = `${skills}/status/SKILL.md`;
  const promote = `${skills}/promote/SKILL.md`;
  const promoteCast = `${skills}/promote/cast.md`;
  const checklist = '_studio/checklists/core-cast.md';
  const core = '.claude/rules/pfs-core.md';

  const lacks = (t, needles) => needles.filter((n) => !t.includes(n));
  const has = (rel, needles) => {
    const missing = lacks(read(rel), needles);
    return want(missing.length === 0, `missing ${missing.join(', ')}`);
  };
  const realSkill = (rel, max, needles) => () => {
    const t = read(rel);
    if (t.includes('Not built yet')) return 'still says Not built yet';
    const missing = lacks(t, needles);
    if (missing.length) return `missing ${missing.join(', ')}`;
    const n = lineCount(t);
    return want(n < max, `${n} lines`);
  };

  // 1. Phase 5 artifacts exist
  for (const f of [
    'scripts/lib/cast.mjs',
    'scripts/test/cast.test.mjs',
    'scripts/guard-snapshot.mjs',
    'scripts/test/templates.test.mjs',
    checklist,
    '_studio/schemas/query.md',
    '_studio/templates/character-full.md',
    '_studio/templates/character-line.md',
    promoteCast,
    `${skills}/interview/grounding.md`,
  ]) {
    check(g, `${f} exists`, () => want(isFile(f), 'missing file'));
  }

  // 2-3. snapshot and interview skills are real
  check(g, `${snapshot} is the real skill under 120 lines`, realSkill(snapshot, 120,
    ['$ARGUMENTS', 'canon-query.mjs snapshot-name', 'canon-query.mjs as-of', 'canon-query.mjs cast', '--correction', '## Snapshot history']));
  check(g, `${interview} is the real skill under 110 lines`, realSkill(interview, 110,
    ['$ARGUMENTS', '--roleplay', '((', 'OOC:', 'end interview', '(grounding.md)', '(audition.md)']));

  // 4. promote writes the cast
  check(g, `${promote} links (cast.md) and keeps open_questions`, () => has(promote, ['(cast.md)', 'open_questions']));
  check(g, `${promoteCast} documents baselines, mirrors and template sheets`, () =>
    has(promoteCast, ['canon-query.mjs snapshot-name', 'mirror, can decline', 'make <Name> canon']));

  // 5. core-cast checklist
  check(g, `${checklist} is a gate-checklist with prefix CA and 5 G4 items`, () => {
    const f = fm(checklist);
    if (f.type !== 'gate-checklist') return `type=${JSON.stringify(f.type)}`;
    if (f.checklist_prefix !== 'CA') return `checklist_prefix=${JSON.stringify(f.checklist_prefix)}`;
    const n = (body(checklist).match(/^- \[ \] CA-0[1-5] \[G4\] /gm) || []).length;
    return want(n === 5, `${n} CA-0x [G4] lines`);
  });

  // 6-7. status report and router
  check(g, `${status} shows G1-G6 with cast hints`, () => has(status, ['canon-query.mjs cast', 'G1-G6']));
  for (const f of [status, core]) {
    check(g, `${f} no longer says G1-G3`, () => want(!read(f).includes('G1-G3'), 'stale G1-G3 present'));
  }
  check(g, `${core} routes Phase 5 work`, () => has(core, ['/pfs:snapshot <character>', 'promote/cast.md', 'canon-query.mjs as-of']));
  check(g, `${core} has no route still marked Phase 5`, () =>
    want(!/\|\s*Phase 5\s*\|\s*$/m.test(read(core)), 'a table row ends in Phase 5'));

  // 8. schemas
  for (const [f, needle] of [
    ['_studio/schemas/session.md', 'character, characters'],
    ['_studio/schemas/snapshot.md', "## Knows / doesn't know"],
    ['_studio/schemas/state.md', 'open_questions'],
  ]) {
    check(g, `${f} contains ${needle}`, () => has(f, [needle]));
  }

  // 9. only the two character templates (D-24); .gitkeep belongs to the layout group
  check(g, '_studio/templates/ holds exactly character-full.md and character-line.md', () => {
    const md = fs.readdirSync(abs('_studio/templates')).filter((n) => n.endsWith('.md')).sort();
    return want(md.join(',') === 'character-full.md,character-line.md', `found ${md.join(', ')}`);
  });
}

function groupHero() {
  const g = 'hero';
  const skills = '.claude/skills/pfs/skills';
  const protagonist = `${skills}/protagonist/SKILL.md`;
  const outline = `${skills}/outline/SKILL.md`;
  const audition = `${skills}/interview/audition.md`;
  const gates = `${skills}/promote/gates.md`;
  const heroine = `${skills}/promote/heroine.md`;
  const status = `${skills}/status/SKILL.md`;
  const core = '.claude/rules/pfs-core.md';

  const has = (rel, needles) => {
    const t = read(rel);
    const missing = needles.filter((n) => !t.includes(n));
    return want(missing.length === 0, `missing ${missing.join(', ')}`);
  };

  // 1. Phase 6 artifacts exist
  for (const f of [
    'scripts/lib/roster.mjs',
    'scripts/test/roster.test.mjs',
    'scripts/test/roles.test.mjs',
    '_studio/checklists/core-protagonist.md',
    '_studio/schemas/premise.md',
    audition,
    `${skills}/promote/premise.md`,
    heroine,
  ]) {
    check(g, `${f} exists`, () => want(isFile(f), 'missing file'));
  }

  // 2. protagonist skill is real
  check(g, `${protagonist} is the real skill under 111 lines`, () => {
    const t = read(protagonist);
    if (t.includes('Not built yet')) return 'still says Not built yet';
    const missing = ['--gate G1,G2,G3,G4', 'NO BACKING'].filter((n) => !t.includes(n));
    if (missing.length) return `missing ${missing.join(', ')}`;
    const n = lineCount(t);
    return want(n < 111, `${n} lines`);
  });

  // 3. G5 three choices
  check(g, `${gates} documents planning past an incomplete G5`, () => has(gates, ['## Planning past an incomplete G5']));
  check(g, `${outline} links gates.md for G5`, () => has(outline, ['gates.md', 'G5']));

  // 4. audition and heroine procedures
  check(g, `${audition} captures idea_kind: heroine`, () => has(audition, ['idea_kind: heroine']));
  check(g, `${heroine} runs the roster check`, () => has(heroine, ['canon-query.mjs roster']));
  for (const f of [audition, heroine]) {
    check(g, `${f} carries the market advisory and the adult rule`, () =>
      has(f, ['straight male readers', 'No romantic or sexual beat is planned for a minor']));
  }

  check(g, `${heroine} lists the heroine note in affects`, () => has(heroine, ['`affects` lists']));

  // 5-6. status report and router
  check(g, `${status} reports G1-G6 and the roster`, () => has(status, ['canon-query.mjs roster', 'G1-G6']));
  check(g, `${core} routes audition and roster check`, () => has(core, ['interview/audition.md', 'canon-query.mjs roster']));
  check(g, `${core} has no route still marked Phase 6`, () =>
    want(!/\|\s*Phase 6\s*\|\s*$/m.test(read(core)), 'a table row ends in Phase 6'));

  // 7. no harness text says a Phase 6 feature is unbuilt
  const stale = ['waits for Phase 6', 'auditions Phase 6', 'arrive in Phase 6', 'developed in Phase 6', 'heat stays unset until Phase 6'];
  for (const f of [status, `${skills}/snapshot/SKILL.md`, `${skills}/interview/SKILL.md`, `${skills}/new-series/SKILL.md`, `${skills}/promote/composition.md`, `${skills}/promote/cast.md`]) {
    check(g, `${f} has no stale Phase 6 text`, () => {
      const t = read(f);
      const hit = stale.filter((n) => t.includes(n));
      return want(hit.length === 0, `stale: ${hit.join(', ')}`);
    });
  }
}

function groupOutline() {
  const g = 'outline';
  const skills = '.claude/skills/pfs/skills';
  const skill = `${skills}/outline/SKILL.md`;
  const curve = `${skills}/outline/power-curve.md`;
  const book = `${skills}/outline/book.md`;
  const promote = `${skills}/promote/SKILL.md`;
  const promoteOutline = `${skills}/promote/outline.md`;
  const status = `${skills}/status/SKILL.md`;
  const agent = '.claude/agents/pfs-continuity-auditor.md';
  const checklist = '_studio/checklists/core-outline.md';
  const skeleton = '_studio/skeleton/SKELETON.md';
  const schema = '_studio/schemas/outline.md';
  const core = '.claude/rules/pfs-core.md';

  const lacks = (t, needles) => needles.filter((n) => !t.includes(n));
  const has = (rel, needles) => {
    const missing = lacks(read(rel), needles);
    return want(missing.length === 0, `missing ${missing.join(', ')}`);
  };

  // 1. Phase 7 artifacts exist
  for (const f of [
    'scripts/pacing.mjs',
    'scripts/lib/pacing.mjs',
    'scripts/test/pacing.test.mjs',
    curve,
    book,
    promoteOutline,
    agent,
    checklist,
  ]) {
    check(g, `${f} exists`, () => want(isFile(f), 'missing file'));
  }

  // 2. outline skill and procedures
  check(g, `${skill} is the real skill under 100 lines`, () => {
    const t = read(skill);
    if (t.includes('Not built yet')) return 'still says Not built yet';
    const missing = lacks(t, ['$ARGUMENTS', '(power-curve.md)', '(book.md)', 'readiness.mjs', 'gates.md', '/pfs:promote']);
    if (missing.length) return `missing ${missing.join(', ')}`;
    const n = lineCount(t);
    return want(n < 100, `${n} lines`);
  });
  check(g, `${curve} writes the pfs-power-curve block`, () => has(curve, ['pfs-power-curve']));
  check(g, `${book} writes conflicts and milestones and covers re-outlining`, () =>
    has(book, ['pfs-conflicts', 'pfs-milestones', 'exit_tier', '## Re-outlining a book', 'Outline: book', 'chapter: 999']));

  // 3. promote path
  check(g, `${promote} links (outline.md)`, () => has(promote, ['(outline.md)']));
  check(g, `${promoteOutline} audits, runs pacing and writes proposed snapshots`, () =>
    has(promoteOutline, ['pfs-continuity-auditor', 'pacing.mjs', 'status: proposed']));

  // 4. auditor agent is read-only
  check(g, `${agent} name is pfs-continuity-auditor`, () => {
    const n = fm(agent).name;
    return want(n === 'pfs-continuity-auditor', `name=${JSON.stringify(n)}`);
  });
  check(g, `${agent} tools are a non-empty subset of Read, Grep, Glob`, () => {
    const raw = fm(agent).tools;
    const list = Array.isArray(raw) ? raw.map(String) : typeof raw === 'string' ? raw.split(',') : [];
    const tools = list.map((s) => s.trim()).filter(Boolean);
    if (tools.length === 0) return `tools=${JSON.stringify(raw)}`;
    const bad = tools.filter((x) => !['Read', 'Grep', 'Glob'].includes(x));
    return want(bad.length === 0, `disallowed tools ${bad.join(', ')}`);
  });
  check(g, `${agent} body cites status: canon and NOT CHECKED`, () => {
    const missing = lacks(body(agent), ['status: canon', 'NOT CHECKED']);
    return want(missing.length === 0, `missing ${missing.join(', ')}`);
  });

  // 5. core-outline checklist
  check(g, `${checklist} is a gate-checklist with prefix OL and 7 G6 items`, () => {
    const f = fm(checklist);
    if (f.type !== 'gate-checklist') return `type=${JSON.stringify(f.type)}`;
    if (f.checklist_prefix !== 'OL') return `checklist_prefix=${JSON.stringify(f.checklist_prefix)}`;
    const n = (body(checklist).match(/^- \[ \] OL-0[1-7] \[G6\] /gm) || []).length;
    return want(n === 7, `${n} OL-0x [G6] lines`);
  });

  // 6. status report and router
  check(g, `${status} runs pacing.mjs`, () => has(status, ['pacing.mjs']));
  check(g, `${core} routes the continuity auditor`, () => has(core, ['pfs-continuity-auditor']));
  check(g, `${core} has no route still marked Phase 7`, () =>
    want(!/\|\s*Phase 7\s*\|\s*$/m.test(read(core)), 'a table row ends in Phase 7'));

  // 7. skeleton view and schema blocks
  check(g, `${skeleton} has the Outlines view`, () => has(skeleton, ['name: Outlines']));
  check(g, `${schema} documents the three planning blocks`, () =>
    has(schema, ['yaml pfs-power-curve', 'yaml pfs-conflicts', 'yaml pfs-milestones']));
}

function groupIntegrity() {
  const g = 'integrity';
  const tools = ['validate', 'snapshot-diff'];
  for (const name of tools) {
    for (const rel of [`scripts/${name}.mjs`, `scripts/lib/${name}.mjs`, `scripts/test/${name}.test.mjs`]) {
      check(g, `${rel} exists`, () => want(isFile(rel), 'missing file'));
    }
  }
  check(g, 'package.json has the validate script', () => {
    const got = readJson('package.json').scripts?.validate;
    return want(got === 'node scripts/validate.mjs', `scripts.validate=${JSON.stringify(got)}`);
  });
  for (const rel of ['.claude/rules/pfs-core.md', '.claude/skills/pfs/skills/status/SKILL.md']) {
    check(g, `${rel} names both integrity tools`, () => {
      const text = read(rel);
      const missing = tools.map((n) => `scripts/${n}.mjs`).filter((s) => !text.includes(s));
      return want(missing.length === 0, `missing ${missing.join(', ')}`);
    });
  }
}

const GROUPS = {
  layout: groupLayout,
  git: groupGit,
  obsidian: groupObsidian,
  rules: groupRules,
  claudemd: groupClaudemd,
  style: groupStyle,
  plugin: groupPlugin,
  hooks: groupHooks,
  canon: groupCanon,
  world: groupWorld,
  cast: groupCast,
  hero: groupHero,
  outline: groupOutline,
  integrity: groupIntegrity,
};

// ---------------------------------------------------------------- main

function main() {
  let values;
  try {
    ({ values } = parseArgs({ options: { only: { type: 'string' } }, allowPositionals: false }));
  } catch (err) {
    console.log(`FAIL [cli] ${err.message}`);
    process.exitCode = 1;
    return;
  }
  const selected = values.only
    ? values.only.split(',').map((s) => s.trim()).filter(Boolean)
    : Object.keys(GROUPS);
  const unknown = selected.filter((s) => !(s in GROUPS));
  if (unknown.length) {
    for (const u of unknown) console.log(`FAIL [cli] unknown group ${u}`);
    process.exitCode = 1;
    return;
  }
  for (const s of selected) GROUPS[s]();
  console.log(`${passed} passed, ${failed} failed`);
  process.exitCode = failed > 0 ? 1 : 0;
}

main();
