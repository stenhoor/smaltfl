/*
 * ev-profile: the open file as it arrived, drawn by its own columns.
 *
 * The column of the expanded day, from the top:
 *   the head      the file's icon, name, flow, state, and the way back to the day's cause
 *   the file      at most six figures about the file as a whole, each a check with a tiny picture: Rows (the count on
 *                 its usual band), Columns (n of n), Fresh (its export time on a day), Scope (in scope, the missing part
 *                 hatched), Whole day (the score on its room toward the cut), Told apart (the meter to where it speaks)
 *   its columns   one line a column of the file: a glyph for what it is (key, date, number, category, text), its title,
 *                 for a coded column today's shares as one stacked bar with the usual under it as a ghost, a value that
 *                 moved ringed, a bad value hatched, a written band's limit a tick; a check that judges the column
 *                 stands on its line as a small mark with its number
 *   the rest      the checks with no place of their own, passed; then those with nothing to judge, as one group
 *   its rows      where the data carries them, the first rows as a table in the same order as the lines
 *   its month     a state a day
 * Every check is a button (data-act=check); pressed, its own numbers open in place, drawn larger, with at most four
 * short lines from the record. Nothing on show at rest is a sentence; words stand in hover cards and in the detail.
 * Every number comes from State (STATE.md): State.tests, State.room, State.file, State.apart.
 */
(function (root) {
  'use strict';
  const P = root.OverviewParts = root.OverviewParts || {};

  // ------------------------------------------------------------------------------------------------ helpers ----
  const known = (x) => x !== null && x !== undefined && !Number.isNaN(x);
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const pc = (x) => (Math.round(clamp(x, 0, 1) * 10000) / 100) + '%';
  const upper = (t) => (t ? t.charAt(0).toUpperCase() + t.slice(1) : t);
  const end = (t) => (t && !/[.!?]$/.test(t) ? t + '.' : t);
  const MINUS = '−';

  // where a check stands: the file's row of figures, a column's line, or the rest
  const FIGURES = ['amount', 'schema', 'fresh', 'scope', 'forest', 'classifier'];
  const RANK = { held: 0, refused: 0, unusual: 1, passed: 2, fine: 2, notJudged: 3 };
  const ROLE_ICON = { key: 'key-round', date: 'calendar', number: 'ruler', category: 'shapes', text: 'file-text' };
  const ROLE_WORD = { key: 'Key', date: 'Date', number: 'Number', category: 'Coded values', text: 'Text' };

  P.evidence = function (ctx) {
    const h = ctx.h, State = ctx.State, Kit = ctx.Kit, App = ctx.App;
    const fmt = App.fmt;
    const id = ctx.id, date = ctx.date, file = ctx.file || State.file(id, date);
    if (!file) return null;
    const now = file.tone === 'bad';
    const tests = (State.tests(id, date) || []).filter((t) => t.state !== 'off' && t.mode !== 'off');
    const room = State.room(id, date) || [];
    const roomOf = (c) => room.find((r) => r.check === c) || null;
    const usedOf = (t) => { const r = roomOf(t.id); return r && known(r.used) ? r.used : -1; };
    let apart = null;
    try { apart = typeof State.apart === 'function' ? State.apart(date, id) : null; } catch (e) { apart = null; }
    const columns = file.columns || [];
    const colBy = (name) => columns.find((c) => c.name === name) || null;
    const valuesOf = (name) => (file.values || []).find((v) => v.column === name) || null;
    const rules = file.rules || [];
    const glyph = (state) => Kit.state(state === 'fine' ? 'passed' : state, { thing: true, bare: true, size: 'sm', now });
    const byRank = (a, b) => (RANK[a.state] - RANK[b.state]) || (usedOf(b) - usedOf(a));

    // ---- which column each check judges, from the record alone ----
    const foundOf = (t) => (t.numbers && t.numbers.found) || [];
    const keyCol = columns.find((c) => c.role === 'key' && (!file.key || file.key.indexOf(c.name) >= 0)) || columns.find((c) => c.role === 'key');
    function columnOf(t) {
      if (t.id === 'values') {
        const r = roomOf('values');
        if (r && r.numbers && r.numbers.column) return r.numbers.column;
        const band = rules.find((x) => x.kind === 'band' && x.column) || rules.find((x) => (x.kind === 'values' || x.kind === 'bad') && x.column);
        return band ? band.column : null;
      }
      if (t.id === 'shares') { const f = foundOf(t)[0]; return f ? f.column || (f.columns && f.columns[0]) : null; }
      if (t.id === 'pairs') {
        const f = foundOf(t)[0];
        if (!f || !f.columns) return null;
        const sh = tests.find((x) => x.id === 'shares');
        const shCol = sh && columnOf(sh);
        return f.columns.indexOf(shCol) >= 0 ? shCol : f.columns[0];
      }
      if (t.id === 'reconcile') return keyCol ? keyCol.name : null;
      if (t.id === 'due') { const r = rules.find((x) => x.kind === 'due' && x.column); return r ? r.column : null; }
      return null;
    }
    // the columns a check points at besides its own line (a pair's other column, what set the day apart)
    function litOf(t) {
      if (t.id === 'pairs') { const f = foundOf(t)[0]; return f && f.columns ? f.columns : []; }
      if (t.id === 'shares') return foundOf(t).map((f) => f.column).filter(Boolean);
      if (t.id === 'classifier' && t.numbers && t.numbers.columns) return t.numbers.columns.filter((c) => !known(c.share) || c.share >= 0.05).map((c) => c.column);
      if (t.id === 'forest' && t.numbers && t.numbers.top) return [].concat.apply([], t.numbers.top.map((x) => x.columns || []));
      return [];
    }

    const judged = tests.filter((t) => t.state !== 'notJudged');
    const nothing = tests.filter((t) => t.state === 'notJudged');
    // a figure stands only where the record gives it a number (a file with no scope rule has no Scope figure)
    const hasFigure = (t) => t.id !== 'scope' || !!(file.scope && file.scope.inScope);
    const figures = judged.filter((t) => FIGURES.indexOf(t.id) >= 0 && hasFigure(t)).sort(byRank);
    const onColumn = new Map();
    const rest = [];
    judged.filter((t) => FIGURES.indexOf(t.id) < 0 || !hasFigure(t)).forEach((t) => {
      const c = columnOf(t);
      if (c && colBy(c)) { if (!onColumn.has(c)) onColumn.set(c, []); onColumn.get(c).push(t); } else rest.push(t);
    });
    onColumn.forEach((list) => list.sort(byRank));
    rest.sort(byRank);

    // ---- the detail of a check: its numbers larger, at most four short lines ----
    const wrap = h('div.evp', { 'data-now': now ? 'true' : null });
    let openBtn = null, openPanel = null;
    function close() {
      if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
      if (openPanel) openPanel.remove();
      wrap.querySelectorAll('[data-lit]').forEach((x) => x.removeAttribute('data-lit'));
      openBtn = null; openPanel = null;
    }
    let seq = 0;
    function checkButton(t, cls, kids, at) {
      const did = 'evp-d-' + id + '-' + t.id;
      const b = h('button.' + cls, { type: 'button', 'data-act': 'check', 'data-check': t.id, 'data-state': t.state,
        'aria-expanded': 'false', 'aria-controls': did, 'aria-label': t.short + ': ' + (t.word || t.state) }, kids);
      Kit.tip(b, upper(t.plain || t.short) + ' · ' + (t.word || ''));
      b.addEventListener('click', function () {
        const was = openBtn === b;
        close();
        if (was) return;
        const panel = detail(t, did);
        const host = at();
        host.after(panel);
        b.setAttribute('aria-expanded', 'true');
        openBtn = b; openPanel = panel;
        litOf(t).forEach((c) => { const line = wrap.querySelector('.evp-line[data-col="' + c + '"]'); if (line) line.setAttribute('data-lit', 'true'); });
      });
      seq += 1;
      return b;
    }
    function big(value, label, cls) {
      return h('div.evp-big' + (cls ? '.' + cls : ''), null, h('b.num', null, value), h('span.evp-lab', null, label));
    }
    function detail(t, did) {
      const r = roomOf(t.id), n = (r && r.numbers) || t.numbers || {};
      const figs = [], lines = [];
      let pic = null;
      if (t.id === 'amount') {
        figs.push(big(fmt.n(file.rows), 'Rows', 'is-' + t.state), big(fmt.range(file.usual[0], file.usual[1]), 'Usual'));
        if (known(n.off)) figs.push(big((n.off > 0 ? '+' : n.off < 0 ? MINUS : '') + fmt.pct(Math.abs(n.off)), 'Off'));
        pic = meterRows(t, true);
      } else if (t.id === 'scope' && file.scope) {
        const s = file.scope;
        figs.push(big(fmt.n(s.inScope), 'In scope'), big(fmt.n(s.missing), 'Missing', s.missing ? 'is-' + t.state : ''), big(fmt.n(s.out), 'Out'));
        pic = scopeBar(t, true);
      } else if (t.id === 'schema') {
        figs.push(big(String(columns.length), 'Columns'));
      } else if (t.id === 'fresh' && file.exported) {
        figs.push(big(file.exported, 'Exported'));
        pic = clock(t, true);
      } else if (t.id === 'forest' && known(n.score)) {
        figs.push(big(n.score.toFixed(2), 'Score', 'is-' + t.state), big(n.cut.toFixed(2), 'Cut'), big(Math.round(r ? r.used * 100 : 0) + '%', 'Room'));
        pic = meterForest(t, true);
      } else if (t.id === 'classifier' && known(n.auc)) {
        figs.push(big(String(Math.round(n.auc * 100)), 'In 100', 'is-' + t.state), big(String(Math.round((n.needs || 0.7) * 100)), 'Speaks at'));
        if (known(n.floor)) figs.push(big(String(Math.round(n.floor * 100)), 'Chance'));
        pic = h('div.evp-dpic', null, meterApart(t, true), likeDays());
      } else if (t.id === 'values' && r && r.numbers && known(r.numbers.share)) {
        const x = r.numbers;
        figs.push(big(fmt.pct(x.share), x.label || 'Share'), big(fmt.pctRange(x.low, x.high), 'Band'));
      } else if (t.id === 'shares' && foundOf(t).length) {
        foundOf(t).slice(0, 2).forEach((f) => figs.push(big(fmt.pct(f.share), f.label, 'is-' + t.state), big(fmt.pctRange(f.usual[0], f.usual[1]), 'Usual')));
      } else if (t.id === 'pairs' && foundOf(t).length) {
        foundOf(t).slice(0, 2).forEach((f) => figs.push(big(fmt.n(f.rows), (f.labels && f.labels[0] ? f.labels[0].join(' + ') : 'Rows'), 'is-' + t.state), big(fmt.n(f.predicted || 0), 'Expected')));
      }
      if (t.says) lines.push(upper(end(t.says)));
      const evid = ((file.checks || []).find((c) => c.id === t.id) || {}).evidence || [];
      evid.slice(0, 2).forEach((e) => { if (lines.length < 4 && e.said) lines.push(end(e.said)); if (lines.length < 4 && e.detail) lines.push(e.detail); });
      if (!evid.length && t.said && lines.length < 4) lines.push(end(t.said));
      if (t.state === 'notJudged' && t.nothing && lines.length < 4) lines.push(t.nothing);
      return h('div.evp-detail', { id: did, role: 'region', 'aria-label': t.short, 'data-state': t.state },
        figs.length ? h('div.evp-bigs', null, figs) : null, pic,
        lines.length ? h('ul.evp-lines', null, lines.slice(0, 4).map((l) => h('li', null, l))) : null);
    }

    // ---- tiny pictures (and the same drawn larger in a detail) ----
    const dot = (left, state, cls) => h('i.evp-dot' + (cls ? '.' + cls : ''), { 'data-state': state, style: { left: pc(left) } });
    const tick = (left, cls, label) => h('i.evp-tick' + (cls ? '.' + cls : ''), { style: { left: pc(left) } }, label ? h('span.num', null, label) : null);
    const band = (from, to, cls) => h('i.evp-band' + (cls ? '.' + cls : ''), { style: { left: pc(from), width: pc(Math.max(0.006, to - from)) } });
    function track(kids, large) { return h('div.evp-track' + (large ? '.is-large' : ''), { 'aria-hidden': 'true' }, kids); }
    function meterRows(t, large) {
      const lo = file.usual[0], hi = file.usual[1];
      const top = Math.max(file.rows, hi) * 1.12 || 1;
      const st = (tests.find((t) => t.id === 'amount') || {}).state;
      return track([band(lo / top, hi / top), large ? tick(0, 'is-axis', '0') : null, large ? tick(lo / top, 'is-lo', fmt.n(lo)) : null,
        dot(file.rows / top, st)], large);
    }
    function scopeBar(t, large) {
      const s = file.scope; if (!s || !s.inScope) return null;
      const have = (s.inScope - s.missing) / s.inScope;
      return track([band(0, have, 'is-fill'), s.missing ? band(have, 1, 'is-hatch') : null], large);
    }
    function clock(t, large) {
      const m = /^(\d\d):(\d\d)/.exec(file.exported || ''); if (!m) return null;
      const at = (+m[1] * 60 + +m[2]) / 1440;
      return track([tick(0.25, 'is-hour', large ? '06' : null), tick(0.5, 'is-hour', large ? '12' : null), tick(0.75, 'is-hour', large ? '18' : null), dot(at, 'passed')], large);
    }
    // a learned meter: 0 at the usual middle, the cut at four fifths of the track, beyond it the zone where it speaks
    const CUT = 0.8;
    function meterForest(t, large) {
      const r = roomOf('forest'); if (!r) return null;
      return track([band(CUT, 1, 'is-zone'), tick(CUT, 'is-cut', large ? r.numbers.cut.toFixed(2) : null), large ? tick(0, 'is-axis', r.numbers.middle.toFixed(2)) : null,
        dot(clamp(r.used, 0, 1.24) * CUT, t.state)], large);
    }
    function meterApart(t, large) {
      const n = t.numbers || {}; if (!known(n.auc)) return null;
      const at = (v) => clamp((v - 0.5) / 0.5, 0, 1);
      const needs = n.needs || (roomOf('classifier') && roomOf('classifier').numbers.needs) || 0.7;
      return track([band(at(needs), 1, 'is-zone'), tick(at(needs), 'is-cut', large ? String(Math.round(needs * 100)) : null),
        known(n.floor) ? tick(at(n.floor), 'is-floor', large && at(n.floor) > 0.1 ? String(Math.round(n.floor * 100)) : null) : null,
        large ? tick(0, 'is-axis', '50') : null, dot(at(n.auc), t.state)], large);
    }
    // the days the rows were told apart from, the odd one marked
    function likeDays() {
      const like = apart && apart.like;
      if (!like || !like.length || like.length > 7) return null;
      return h('div.evp-like', null, like.map((d) => h('span.evp-day', { 'data-odd': d.odd ? 'true' : null },
        d.odd ? glyph('unusual') : null, h('span.num', null, d.short || fmt.dayShort(d.d)), d.odd && d.why ? h('span.evp-why', null, d.why) : null)));
    }
    const TINY = { amount: meterRows, scope: scopeBar, fresh: clock, forest: meterForest, classifier: meterApart };
    function figureValue(t) {
      if (t.id === 'amount') return fmt.n(file.rows);
      if (t.id === 'schema') return String(columns.length);
      if (t.id === 'fresh') return file.exported || '';
      if (t.id === 'scope' && file.scope) return file.scope.missing ? MINUS + fmt.n(file.scope.missing) : fmt.n(file.scope.inScope);
      if (t.id === 'forest') { const r = roomOf('forest'); return r ? Math.round(r.used * 100) + '%' : ''; }
      if (t.id === 'classifier' && t.numbers && known(t.numbers.auc)) return String(Math.round(t.numbers.auc * 100));
      return '';
    }
    function schemaPic() {
      return h('div.evp-cols', { 'aria-hidden': 'true' }, columns.map((c) => h('i', { 'data-role': c.role })));
    }

    // ---- the head ----
    const head = h('div.evp-head', null, Kit.icon('s-file', { size: 16 }), h('h3.ov-ev-name.evp-name', { id: 'ov-ev-name' }, file.name),
      file.flowName ? h('span.evp-flow', null, file.flowName) : null,
      Kit.state.thing(file, { size: 'sm', now }),
      typeof ctx.toCause === 'function' && ctx.day && ctx.day.cause ? Kit.link(ctx.day.cause.short || ctx.day.cause.name, { icon: 'arrow-left', act: 'ev-cause', onClick: ctx.toCause }) : null);

    // ---- the file as a whole: the figures ----
    const figRow = h('div.evp-figs', { style: { '--n': String(Math.max(1, figures.length)) } });
    figures.forEach((t) => {
      const pic = t.id === 'schema' ? schemaPic() : TINY[t.id] ? TINY[t.id](t, false) : null;
      const b = checkButton(t, 'evp-fig', [
        h('span.evp-fig-top', null, h('span.evp-flab', null, t.short), glyph(t.state)),
        h('b.evp-fig-n.num', null, figureValue(t)),
        pic || h('i.evp-nopic')], () => figRow);
      figRow.appendChild(b);
    });

    // ---- its columns ----
    function stacked(c) {
      const v = valuesOf(c.name);
      if (!v || !v.values || !v.values.length) return null;
      const list = v.values.filter((x) => (x.share || 0) > 0 || (x.usual && x.usual[1] > 0));
      const bad = new Set((c.bad || []).concat(list.filter((x) => x.bad).map((x) => x.value)));
      const mids = list.map((x) => (x.usual ? (x.usual[0] + x.usual[1]) / 2 : 0));
      const midSum = mids.reduce((a, x) => a + x, 0) || 1;
      const total = list.reduce((a, x) => a + (x.share || 0), 0);
      let at = 0, uat = 0;
      const today = [], usual = [], wasTicks = [];
      list.forEach((x, i) => {
        const w = x.share || 0, uw = mids[i] / midSum;
        const shade = 'evp-s' + Math.min(i, 4);
        if (w > 0) {
          const seg = h('i.evp-seg.' + shade, { 'data-bad': bad.has(x.value) ? 'true' : null, 'data-off': x.off ? 'true' : null, style: { left: pc(at), width: pc(w) } });
          if (x.off && w >= 0.12) seg.appendChild(h('span.evp-seg-l', null, x.label + ' ', h('b.num', null, fmt.pct(w))));
          today.push(seg);
        }
        if (uw > 0) usual.push(h('i.evp-useg.' + shade, { 'data-bad': bad.has(x.value) ? 'true' : null, style: { left: pc(uat), width: pc(uw) } }));
        // a value that moved: where its usual share would end, a dashed line across today's bar
        x.at = at; x.uat = uat;
        if (x.off && uw > 0) wasTicks.push(h('i.evp-was', { style: { left: pc(uat + uw) } }));
        at += w; uat += uw;
      });
      // a value that moved and is too narrow to carry its name says it beside the bar
      const narrowOff = list.filter((x) => x.off && (x.share || 0) < 0.12 && (x.share || 0) > 0);
      // a written band's limit: a tick where that value's share would reach it
      const ticks = [];
      rules.filter((r) => r.kind === 'band' && r.column === c.name && r.numbers && r.values).forEach((r) => {
        const x = list.find((y) => r.values.indexOf(y.value) >= 0);
        if (!x || total <= 0) return;
        if (x.at + r.numbers.high <= 1) ticks.push(h('i.evp-limit', { style: { left: pc(x.at + r.numbers.high) } }));
      });
      const bar = h('div.evp-stack', { 'data-empty': total <= 0 ? 'true' : null, tabindex: '0', 'aria-label': c.title + ': its values' },
        h('div.evp-today', null, today, ticks, wasTicks), h('div.evp-usual', null, usual));
      Kit.hovercard(bar, () => [
        h('div.k-hc-top', null, h('b', null, c.title), h('span.num', null, fmt.n(file.rows))),
        h('table.evp-hc', null, h('tbody', null, list.map((x, i) => h('tr', { 'data-off': x.off ? 'true' : null },
          h('td', null, h('i.evp-key.evp-s' + Math.min(i, 4), { 'data-bad': bad.has(x.value) ? 'true' : null })),
          h('td', null, x.label), h('td.num', null, x.shareSaid || fmt.pct(x.share || 0)), h('td.num.evp-hc-u', null, x.usualSaid || ''))))),
      ], { width: 280 });
      return { bar, narrowOff };
    }
    const markNumber = (t) => {
      const r = roomOf(t.id);
      if (t.id === 'values' && r && r.numbers && known(r.numbers.share)) return fmt.pct(r.numbers.share);
      // how far past its usual range, in points, as the day's story says it
      if (t.id === 'shares' && foundOf(t)[0]) { const f = foundOf(t)[0]; const by = Math.round((known(f.by) ? f.by : Math.abs(f.share - f.expected)) * 100); return (f.share < f.usual[0] ? MINUS : '+') + by + ' pt'; }
      if (t.id === 'pairs' && foundOf(t)[0]) return fmt.n(foundOf(t)[0].rows);
      return '';
    };
    // the lines: those carrying what stopped the day or what is unusual first, then the file's own order
    const lineRank = (c) => { const l = onColumn.get(c.name); return l && l.length ? Math.min(2, RANK[l[0].state]) : 2; };
    const ordered = columns.map((c, i) => ({ c, i })).sort((a, b) => (lineRank(a.c) - lineRank(b.c)) || (a.i - b.i)).map((x) => x.c);
    const partners = new Map();
    judged.filter((t) => t.id === 'pairs' && t.state !== 'passed').forEach((t) => litOf(t).forEach((c) => { if (c !== columnOf(t)) partners.set(c, t); }));
    const lines = h('div.evp-lines-list');
    ordered.forEach((c) => {
      const st = stacked(c);
      const marks = (onColumn.get(c.name) || []);
      const line = h('div.evp-line', { 'data-col': c.name, 'data-role': c.role || 'text', 'data-worst': marks[0] ? marks[0].state : null, 'data-bare': !st && !marks.length ? 'true' : null });
      const markEls = marks.map((t) => {
        const r = roomOf(t.id);
        // where the check measures a room toward speaking, a small meter of how much of it the day used
        const mm = r && known(r.used) && t.state === 'passed' ? h('i.evp-mm', { 'aria-hidden': 'true' }, h('i', { style: { width: pc(r.used) } })) : null;
        return checkButton(t, 'evp-mark', [glyph(t.state), h('span', null, t.short), markNumber(t) ? h('b.num', null, markNumber(t)) : null, mm], () => line);
      });
      const role = Kit.icon(ROLE_ICON[c.role] || 'file-text', { size: 14 });
      const roleEl = h('span.evp-role', { title: ROLE_WORD[c.role] || 'Text' }, role);
      const partner = partners.get(c.name);
      line.append(roleEl, h('span.evp-title', { title: c.means || c.title }, c.title),
        h('div.evp-pic', null, st ? st.bar : file.rows === 0 ? h('i.evp-none', { 'aria-hidden': 'true' }) : null, st && st.narrowOff.length ? h('span.evp-off', null, st.narrowOff.map((x) => h('span', null, x.label + ' ', h('b.num', null, fmt.pct(x.share))))) : null),
        h('div.evp-marks', null, partner ? h('span.evp-partner', { title: partner.short }, Kit.icon('link', { size: 12 })) : null, markEls));
      lines.appendChild(line);
    });

    // ---- the rest, passed; then nothing to judge, one group ----
    const restRow = rest.length ? h('div.evp-rest', null, rest.map((t) => checkButton(t, 'evp-chip', [glyph(t.state), h('span', null, t.short)], () => restRow))) : null;
    const njRow = nothing.length ? h('div.evp-nj', null, h('span.evp-nj-head', null, glyph('notJudged'), h('b.num', null, String(nothing.length))),
      nothing.map((t) => checkButton(t, 'evp-chip.is-nj', [h('span', null, t.short)], () => njRow))) : null;

    // ---- its rows ----
    let rowsSec = null;
    const s = file.sample;
    if (s && s.rows && s.rows.length && s.columns) {
      const order = ordered.map((c) => s.columns.indexOf(c.name)).filter((i) => i >= 0);
      const offBy = {};
      (file.values || []).forEach((v) => { offBy[v.column] = new Set(v.values.filter((x) => x.off).map((x) => x.value)); });
      const badBy = {};
      columns.forEach((c) => { badBy[c.name] = new Set(c.bad || []); });
      const cols = order.map((i) => ({ key: String(i), title: (colBy(s.columns[i]) || {}).title || s.columns[i], name: s.columns[i] }));
      const rows = s.rows.slice(0, 3).map((r) => { const o = {}; order.forEach((i) => { o[String(i)] = r[i]; }); return o; });
      const cut = (v) => h('span.evp-td', { title: String(v) }, String(v));
      const table = Kit.table({ columns: cols.map((c) => ({ key: c.key, title: c.title, render: cut })), rows, mono: true,
        more: rows.length + ' / ' + fmt.n(s.total),
        mark: (row, col, value) => {
          const name = cols.find((c) => c.key === col.key).name;
          if (offBy[name] && offBy[name].has(value)) return 'changed';
          if (badBy[name] && badBy[name].has(value)) return now ? 'bad' : 'changed';
          return null;
        } });
      rowsSec = h('section.evp-sec', { 'data-sec': 'rows' }, table);
    }

    // ---- its month ----
    let history = null;
    if (file.strip && file.strip.length) {
      history = h('section.evp-sec.evp-month', { 'data-sec': 'history', 'aria-label': 'Its month' },
        h('span.evp-lab', null, fmt.month(date).split(' ')[0]),
        h('div.evp-strip', null, file.strip.map((d) => {
          const st = d.state === 'fine' ? null : d.state;
          const cell = h('span.evp-cell', { 'data-state': d.state, 'data-here': d.d === date ? 'true' : null, 'data-dom': String(d.dom) },
            st && st !== 'toCome' ? Kit.icon(st === 'held' ? 's-paused' : st === 'unusual' ? 's-unusual' : st === 'notJudged' ? 's-notjudged' : 's-normal', { size: 10 }) : null,
            h('span.evp-dom.num', null, String(d.dom)));
          Kit.tip(cell, fmt.day(d.d) + (d.word ? ' · ' + d.word : ''));
          return cell;
        })));
    }

    // ---- what it is, folded ----
    const about = [file.about, file.controlName].filter(Boolean);
    // its body is made when it is opened, so that nothing folded stands on the page
    const aboutBody = h('ul.evp-lines');
    const details = h('section.evp-sec', { 'data-sec': 'details' },
      Kit.fold('About', aboutBody, { onToggle: (open) => {
        if (open && !aboutBody.childNodes.length) aboutBody.append(...about.map((x) => h('li', null, end(x))), ...(file.rules || []).slice(0, 4).map((r) => h('li', null, end(r.says))));
        if (!open) aboutBody.replaceChildren();
      } }));

    wrap.append(...[
      figures.length ? h('section.evp-sec', { 'data-sec': 'checks' }, figRow) : null,
      h('section.evp-sec', { 'data-sec': 'columns' }, lines),
      (restRow || njRow) ? h('section.evp-sec.evp-others', { 'data-sec': 'checks' }, restRow, njRow) : null,
      rowsSec, history, details].filter(Boolean));
    return [head, wrap];
  };
})(window);
