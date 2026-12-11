#!/usr/bin/env node
// check-foundation.mjs - structural assertions for every Phase 1 convention.
//
// Usage: node scripts/check-foundation.mjs [--only group1,group2,...]
// Groups: layout, git, obsidian, rules, claudemd, style, plugin, hooks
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
  const tracked = (() => {
    try {
      return new Set(git(['-c', 'core.quotePath=false', 'ls-files', '.obsidian']).split('\n').filter(Boolean));
    } catch {
      return new Set();
    }
  })();
  for (const f of [core, comm, types, tpl, '.obsidian/plugins/templater-obsidian/main.js', '.obsidian/plugins/dataview/main.js']) {
    check(g, `${f} is tracked in git`, () => want(tracked.has(f), 'not tracked'));
  }
  check(g, '.obsidian/workspace.json is not tracked in git', () => want(!tracked.has('.obsidian/workspace.json'), 'workspace.json is tracked'));
}

function groupRules() {
  const g = 'rules';
  const core = '.claude/rules/pfs-core.md';
  const dev = '.claude/rules/pfs-harness-dev.md';
  const content = '.claude/rules/pfs-content.md';
  const CODEWORD = 'ANVIL-HEARTH-42';

  check(g, `${core} exists`, () => want(isFile(core), 'missing file'));
  check(g, `${core} has fewer than 200 lines`, () => {
    const n = lineCount(read(core));
    return want(n < 200, `${n} lines`);
  });
  check(g, `${core} frontmatter has no paths key (always loaded)`, () => want(!('paths' in fm(core)), 'paths key present'));
  const coreNeedles = [...COMMANDS.map((c) => `/pfs:${c}`), '/pfs:worldbuild system', '_studio/schemas/', 'Scope', 'design the power system', 'heroine idea', 'parking lot'];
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
  check(g, `${dev} body contains the harness codeword line`, () => {
    const lines = body(dev).split('\n').map((l) => l.replace(/\r$/, ''));
    return want(lines.includes(`Harness rule codeword: ${CODEWORD}`), 'codeword line not found');
  });
  for (const f of [core, content]) {
    check(g, `${f} does not contain the harness codeword`, () => want(!read(f).includes(CODEWORD), 'codeword leaked'));
  }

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
  for (const n of ['/progfantasy:', 'ANVIL-HEARTH-42']) {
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
  for (const f of ['scripts/lint-frontmatter.mjs', 'scripts/lib/frontmatter.mjs', 'scripts/lib/schemas.mjs']) {
    check(g, `${f} exists`, () => want(isFile(f), 'missing file'));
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
