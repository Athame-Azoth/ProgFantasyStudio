// Builds the SessionStart injection for the active series. Read-only. Facts only, plus one pointer line when composition is unset (D-16).
import { readActive, loadSeries, seriesSummary, formatStatusLine, listOpenQuestions, parseRuling } from './canon.mjs';
import { loadFacets, missingComposition } from './facets.mjs';

function safeCatalog(root) {
  try {
    return loadFacets(root);
  } catch {
    return new Map();
  }
}

export const NO_ACTIVE_MESSAGE = 'PFS: no active series (series/ACTIVE.md empty or missing).';

const cut = (s, n = 80) => {
  const t = String(s ?? '');
  return t.length > n ? t.slice(0, n - 3) + '...' : t;
};
const val = (v) => (v === null || v === undefined || String(v).trim() === '' ? 'unset' : String(v));

function stateLine(state, slug) {
  if (!state) return `STATE: missing (series/${slug}/STATE.md not found)`;
  const fm = state.fm;
  const facets = Array.isArray(fm.facets) && fm.facets.length ? fm.facets.join(', ') : 'unset';
  const gates = [1, 2, 3, 4, 5, 6].map((i) => `G${i}=${val(fm[`gate_g${i}`])}`).join(' ');
  return `STATE: phase=${val(fm.phase)}; facets=${facets}; tone=${val(fm.tone)}; heat=${val(fm.heat)}; heroine_pacing=${val(fm.heroine_pacing)}; primary_axis=${val(fm.primary_axis)}; gates ${gates}`;
}

const decisionEntry = (d, withArea) =>
  `${d.id ?? d.basename} ${d.outcome ?? 'unknown'} "${cut(d.title)}"${withArea && d.area ? ` (${d.area})` : ''}`;

/** The SessionStart additionalContext text for the vault at root. */
export function buildSessionContext(root, { source = 'startup', maxChars = 8000 } = {}) {
  const active = readActive(root);
  if (active.reason === 'missing' || active.reason === 'empty') return NO_ACTIVE_MESSAGE;
  if (active.reason) return `PFS: series/ACTIVE.md names "${active.raw}", which is not a series folder under series/.`;

  const slug = active.slug;
  const series = loadSeries(root, slug);
  const summary = seriesSummary(series);
  const fm = series.state ? series.state.fm : null;

  const head = [`PFS series context (SessionStart: ${source})`, `Status line: ${formatStatusLine(summary)}`];
  if (fm) {
    const missing = missingComposition(fm, safeCatalog(root));
    if (missing.length) {
      head.push(`Composition: unset (${missing.join(', ')}). Set it with /pfs:promote --direct set composition; facet menu in _studio/STUDIO.md.`);
    }
  }
  const activeLine = fm
    ? `Active series: ${slug} ("${cut(val(fm.display_name))}"); logline: ${cut(val(fm.logline), 200)}`
    : `Active series: ${slug}`;

  const questions = series.state ? listOpenQuestions(series.state.body) : [];
  const lists = {
    questions: questions.slice(0, 5).map((q) => cut(q)),
    recent: series.decisions.slice(-5).reverse().map((d) => decisionEntry(d, true)),
    rejected: series.decisions
      .filter((d) => d.outcome === 'rejected' || d.outcome === 'parked')
      .reverse()
      .slice(0, 8)
      .map((d) => decisionEntry(d, false)),
    unpromoted: series.sessions
      .map((s) => ({ basename: s.basename, n: s.proposals.filter((p) => parseRuling(p.ruling).verdict === 'open').length }))
      .filter((s) => s.n > 0)
      .sort((a, b) => (a.basename < b.basename ? 1 : a.basename > b.basename ? -1 : 0))
      .slice(0, 5)
      .map((s) => `${s.n} in [[${s.basename}]]`),
  };

  const render = () => {
    const or = (arr) => (arr.length ? arr.join('; ') : 'none');
    const lines = [...head, activeLine, stateLine(series.state, slug)];
    lines.push(`Open questions (${questions.length}): ${or(lists.questions)}`);
    lines.push(`Recent decisions: ${or(lists.recent)}`);
    lines.push(`Recently rejected/parked: ${or(lists.rejected)}`);
    lines.push(`Unpromoted proposals: ${or(lists.unpromoted)}`);
    lines.push(`Read series/${slug}/STATE.md before series work.`);
    return lines.join('\n');
  };

  let text = render();
  while (text.length > maxChars) {
    const longest = Object.keys(lists)
      .filter((k) => lists[k].length > 0)
      .sort((a, b) => lists[b].join('; ').length - lists[a].join('; ').length)[0];
    if (!longest) break;
    lists[longest].pop();
    text = render();
  }
  if (text.length > maxChars) {
    const keep = head.join('\n');
    text = (keep + '\n' + text.slice(keep.length + 1)).slice(0, Math.max(maxChars - 20, keep.length)) + '\n[truncated]';
  }
  return text;
}
