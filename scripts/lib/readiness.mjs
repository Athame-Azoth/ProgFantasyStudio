// Readiness rollup (TLS-04, D-07..D-11): checklist items per gate vs `covers` on canon notes.
// Pure except the root-based loaders, which only read. Never writes vault files.
// Used by scripts/readiness.mjs (/pfs:status gate report, /pfs:worldbuild stage choice, /pfs:promote ID checks).
import fs from 'node:fs';
import path from 'node:path';
import { readNote, walkMarkdown } from './canon.mjs';
import { CHECKLIST_LINE_RE, CORE_FACET, parseFacetList } from './facets.mjs';

export const ID_RE = /^[A-Z]{2,3}-\d{2}$/;
export const GATE_LABELS = { G1: 'World', G2: 'System', G3: 'Reader-playability', G4: 'Cast', G5: 'Protagonist', G6: 'Outline' };
export const WORLD_STAGES = ['core-fantasy', 'geography', 'history', 'factions', 'economy', 'calendar', 'naming'];
// Key order = stage order.
export const SYSTEM_STAGES = {
  ceiling: ['CP-03'],
  ladder: ['CP-01', 'CP-02', 'CP-04', 'CP-08', 'CP-09', 'CP-11'],
  costs: ['CP-05'],
  paths: ['CP-07', 'CP-13', 'CP-14'],
  resources: ['CP-06'],
  'cross-tier': ['CP-10', 'CP-12'],
};

const DEFAULT_GATES = ['G1', 'G2', 'G3', 'G4', 'G5', 'G6'];
const CORE_WORLD_SUFFIX = '_studio/checklists/core-world.md';
const absOf = (root, rel) => path.join(root, ...rel.split('/'));
const slugify = (s) => s.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const toList = (v) => (v === null || v === undefined ? [] : Array.isArray(v) ? v.map(String) : [String(v)]);

function readText(abs) {
  try {
    return fs.readFileSync(abs, 'utf8');
  } catch {
    return null;
  }
}

/** Checklist lines -> [{ id, gate, text, section, retired, source }]. */
export function parseChecklist(text, source) {
  const out = [];
  let section = null;
  for (const raw of String(text).replace(/^﻿/, '').split(/\r?\n/)) {
    if (raw.startsWith('## ')) {
      section = slugify(raw.slice(3)) || null;
      continue;
    }
    const m = CHECKLIST_LINE_RE.exec(raw);
    if (!m) continue;
    out.push({ id: m[1], gate: m[2], text: m[3], section, retired: /\(retired\)/i.test(m[3]), source });
  }
  return out;
}

/** Studio checklists, then the core facet, then each declared facet. Retired items dropped. */
export function loadGateItems(root, facetIds) {
  const warnings = [];
  const sources = [];
  let studio = [];
  try {
    studio = fs.readdirSync(absOf(root, '_studio/checklists'), { withFileTypes: true })
      .filter((e) => e.isFile() && e.name.endsWith('.md'))
      .map((e) => e.name)
      .sort();
  } catch {
    studio = [];
  }
  for (const name of studio) sources.push({ rel: `_studio/checklists/${name}` });
  sources.push({ rel: `_studio/facets/${CORE_FACET}/checklist.md` });
  for (const id of parseFacetList(facetIds)) {
    if (id === CORE_FACET) continue;
    sources.push({ rel: `_studio/facets/${id}/checklist.md`, facet: id });
  }

  const items = [];
  const seen = new Set();
  for (const src of sources) {
    const text = readText(absOf(root, src.rel));
    if (text === null) {
      if (src.facet) warnings.push(`unknown facet: ${src.facet}`);
      continue;
    }
    for (const item of parseChecklist(text, src.rel)) {
      if (item.retired) continue;
      if (seen.has(item.id)) {
        warnings.push(`duplicate checklist ID ${item.id} in ${src.rel}`);
        continue;
      }
      seen.add(item.id);
      items.push(item);
    }
  }
  return { items, warnings };
}

/** `covers` on canon notes in series/<slug>, excluding sessions/, decisions/, parking/ and STATE.md. */
export function collectCoverage(root, slug) {
  const coverage = new Map();
  const malformed = [];
  const stateRel = `series/${slug}/STATE.md`;
  for (const rel of walkMarkdown(root, `series/${slug}`)) {
    if (rel === stateRel) continue;
    if (rel.includes('/sessions/') || rel.includes('/decisions/') || rel.includes('/parking/')) continue;
    const text = readText(absOf(root, rel));
    if (text === null) continue;
    const { fm } = readNote(text);
    if (fm.status !== 'canon') continue;
    const needsReview = fm.needs_review === true;
    for (const raw of toList(fm.covers)) {
      const id = raw.trim();
      if (!ID_RE.test(id)) {
        malformed.push({ id, rel });
        continue;
      }
      if (!coverage.has(id)) coverage.set(id, []);
      const list = coverage.get(id);
      if (!list.some((x) => x.rel === rel)) list.push({ rel, needsReview });
    }
  }
  return { coverage, malformed };
}

/** Per-gate covered / waived / missing plus stray IDs. */
export function rollup({ items, coverage, malformed = [], waived = [], stateFm = {}, gates = DEFAULT_GATES }) {
  const waivedSet = new Set(toList(waived).map((s) => s.trim()));
  const known = new Set(items.map((i) => i.id));
  const out = {};
  for (const gate of gates) {
    const mine = items.filter((i) => i.gate === gate);
    const g = { gate, label: GATE_LABELS[gate] ?? gate, state: stateFm[`gate_${gate.toLowerCase()}`] ?? 'unknown', total: mine.length, covered: [], waived: [], missing: [] };
    for (const item of mine) {
      const notes = coverage.get(item.id);
      if (notes && notes.length) {
        g.covered.push({ ...item, notes: notes.map((n) => n.rel), needsReview: notes.some((n) => n.needsReview), alsoWaived: waivedSet.has(item.id) });
      } else if (waivedSet.has(item.id)) {
        g.waived.push(item);
      } else {
        g.missing.push(item);
      }
    }
    g.resolved = g.covered.length + g.waived.length;
    g.pct = g.total ? Math.floor((g.resolved * 100) / g.total) : null;
    out[gate] = g;
  }

  const stray = [];
  for (const [id, notes] of coverage) {
    if (known.has(id)) continue;
    for (const n of notes) stray.push({ id, rel: n.rel, why: 'not in this series checklists' });
  }
  for (const m of malformed) stray.push({ id: m.id, rel: m.rel, why: 'malformed' });
  for (const id of waivedSet) {
    if (!known.has(id)) stray.push({ id, rel: 'STATE.md gate_waived', why: 'not in this series checklists' });
  }
  return { gates: out, stray };
}

/** World stages (core-world sections) and system stages (CP groups); next unfinished of each. */
export function stageProgress({ items, coverage, waived = [] }) {
  const waivedSet = new Set(toList(waived).map((s) => s.trim()));
  const isResolved = (id) => (coverage.get(id)?.length ?? 0) > 0 || waivedSet.has(id);
  const world = WORLD_STAGES.map((stage) => {
    const mine = items.filter((i) => i.source.endsWith(CORE_WORLD_SUFFIX) && i.section === stage);
    return { stage, resolved: mine.filter((i) => isResolved(i.id)).length, total: mine.length };
  });
  const present = new Set(items.map((i) => i.id));
  const system = Object.entries(SYSTEM_STAGES).map(([stage, ids]) => {
    const mine = ids.filter((id) => present.has(id));
    return { stage, resolved: mine.filter(isResolved).length, total: mine.length };
  });
  const firstOpen = (rows) => rows.find((r) => r.resolved < r.total)?.stage ?? 'none';
  return { world, system, next: { world: firstOpen(world), system: firstOpen(system) } };
}

function sectionLabel(item) {
  const m = /_studio\/facets\/([^/]+)\//.exec(item.source);
  if (m) return m[1];
  return item.section ?? path.posix.basename(item.source, '.md');
}

/** Text report lines: per gate header + item lines, then STRAY, READY, WARN. */
export function formatReport(result) {
  const lines = [];
  const gates = Object.values(result.gates);
  for (const g of gates) {
    const stateKey = `gate_${g.gate.toLowerCase()}=${g.state}`;
    if (g.total === 0) {
      lines.push(`${g.gate} ${g.label}: no items | ${stateKey}`);
      continue;
    }
    lines.push(`${g.gate} ${g.label}: ${g.resolved}/${g.total} resolved (${g.covered.length} covered, ${g.waived.length} waived, ${g.missing.length} missing) | ${stateKey}`);
    for (const c of g.covered) {
      let line = `COVERED ${c.id} [${sectionLabel(c)}] ${c.text} <- ${c.notes.join(', ')}`;
      if (c.needsReview) line += ' (needs review)';
      if (c.alsoWaived) line += ' (also waived)';
      lines.push(line);
    }
    for (const w of g.waived) lines.push(`WAIVED  ${w.id} [${sectionLabel(w)}] ${w.text}`);
    for (const m of g.missing) lines.push(`MISSING ${m.id} [${sectionLabel(m)}] ${m.text}`);
  }
  for (const s of result.stray ?? []) lines.push(`STRAY   ${s.id} in ${s.rel} (${s.why})`);
  for (const g of gates) {
    if (g.pct === 100 && g.state !== 'passed' && g.state !== 'overridden') {
      lines.push(`READY ${g.gate}: 100% resolved, gate_${g.gate.toLowerCase()}=${g.state}; suggest /pfs:promote --direct pass gate ${g.gate}`);
    }
  }
  for (const w of result.warnings ?? []) lines.push(`WARN ${w}`);
  return lines;
}

/** STAGE and NEXT lines for /pfs:worldbuild. */
export function formatStages(progress) {
  const lines = [];
  for (const r of progress.world) lines.push(`STAGE world ${r.stage} ${r.resolved}/${r.total}`);
  for (const r of progress.system) lines.push(`STAGE system ${r.stage} ${r.resolved}/${r.total}`);
  lines.push(`NEXT world ${progress.next.world}`);
  lines.push(`NEXT system ${progress.next.system}`);
  return lines;
}
