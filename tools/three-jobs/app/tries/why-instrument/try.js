/*
 * why-instrument: one instrument, chosen by what spoke; quiet otherwise.
 *
 * The Why section draws only the picture of the day's own finding, at the panel's width:
 *   amount      the 28 days before and the day, over time, each day's band as it was judged; a far-out day in its own
 *               lane under a drawn break, its value in words. "Over time | Spread" flips to the 28 days stacked by count.
 *   share       each value that moved, a dot on its usual range, on an axis zoomed to the data.
 *   pair        the two columns' values as a grid, the cells the record counts written in, the surprising one outlined.
 *   classifier  a scale from 0.5 (a coin) to 1 (every time), today's dot, the shuffled-label floor, at most three columns.
 *   forest      the earlier days' scores as a strip, the highest of them, today; what set the day apart as ranked bars.
 * Where more than one test spoke on the file, a switch offers each (the lead one first). When the finding is not about
 * the amount, the rows are one line with a word-sized trend and its band. Under it one line says the rest of the
 * checks, a disclosure listing every one by group. An ordinary day (the `extra` part): one line of what ran.
 *
 * Hooks: data-act = hold-cause (the file, as the page's own), why-view-time, why-view-spread, why-test-<check>,
 * why-checks (the disclosure). Everything drawn comes from State (STATE.md); nothing is typed in.
 */
(function (root) {
  'use strict';
  const doc = root.document;
  const P = root.OverviewParts = root.OverviewParts || {};
  const NS = 'http://www.w3.org/2000/svg';
  const VIEW_KEY = 'three-jobs:try:why-instrument.view';
  const PREFIX = 'wi';

  // ------------------------------------------------------------------------------------------------ helpers ----
  const known = (x) => x !== null && x !== undefined && !Number.isNaN(x);
  function s(tag, attrs, kids) {
    const el = doc.createElementNS(NS, tag);
    if (attrs) Object.keys(attrs).forEach((k) => { if (attrs[k] !== null && attrs[k] !== undefined) el.setAttribute(k, attrs[k]); });
    (kids || []).forEach((k) => { if (k === null || k === undefined) return; el.appendChild(typeof k === 'string' ? doc.createTextNode(k) : k); });
    return el;
  }
  const txt = (x, y, str, cls, more) => s('text', Object.assign({ x, y, class: cls }, more || {}), [str]);
  const titled = (el, t) => { el.appendChild(s('title', null, [t])); return el; };
  const upper = (t) => (t ? t.charAt(0).toUpperCase() + t.slice(1) : t);
  const end = (t) => (t && !/[.!?]$/.test(t) ? t + '.' : t);
  function store(get, v) {
    try { if (get) return root.localStorage.getItem(VIEW_KEY); root.localStorage.setItem(VIEW_KEY, v); } catch (e) { /* a private window */ }
    return null;
  }
  /** Round numbers for an axis between lo and hi, about `want` of them. */
  function ticks(lo, hi, want) {
    const span = hi - lo || Math.abs(hi) || 1;
    const raw = span / Math.max(1, want);
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 5, 10].map((m) => m * mag).find((m) => m >= raw) || mag * 10;
    const out = [];
    for (let v = Math.ceil(lo / step) * step; v <= hi + step * 1e-9; v += step) out.push(+v.toFixed(10));
    return { list: out, step };
  }
  /** Width-aware drawing: draws once the element has a width, and again when the width or the window's height changes. */
  function sized(el, draw) {
    let w = 0, h = 0;
    const go = () => {
      const nw = Math.round(el.clientWidth), nh = root.innerHeight;
      if (!nw || (nw === w && nh === h)) return;
      w = nw; h = nh;
      el.replaceChildren(draw(nw, nh));
    };
    if (root.ResizeObserver) new root.ResizeObserver(go).observe(el);
    root.addEventListener('resize', go);
    root.requestAnimationFrame(go);
    return el;
  }
  /** How much taller the instrument may be where the panel is taller than at 1440x900 (765 px there): 0, 1 or 2 steps.
   * Read from the panel itself, so a window taller than the panel's own cap gives nothing it cannot hold. */
  function roomOf() {
    const p = doc.querySelector('.ov-panel');
    const hgt = p ? p.getBoundingClientRect().height : 0;
    return hgt >= 940 ? 2 : hgt >= 850 ? 1 : 0;
  }

  // The marks' shapes, so that no state is colour alone: a dot as usual, a triangle unusual, a pause held, a square decided.
  function mark(state, x, y, r, cls) {
    const c = PREFIX + '-m ' + PREFIX + '-m-' + state + (cls ? ' ' + cls : '');
    if (state === 'unusual') return s('path', { d: `M${x} ${y - r * 1.25}L${x + r * 1.2} ${y + r * .85}L${x - r * 1.2} ${y + r * .85}Z`, class: c });
    if (state === 'held' || state === 'refused') return s('g', { class: c }, [s('rect', { x: x - r, y: y - r, width: r * .75, height: r * 2, rx: .6 }), s('rect', { x: x + r * .25, y: y - r, width: r * .75, height: r * 2, rx: .6 })]);
    if (state === 'decided') return s('rect', { x: x - r * .9, y: y - r * .9, width: r * 1.8, height: r * 1.8, rx: 1, class: c });
    if (state === 'notJudged') return s('circle', { cx: x, cy: y, r: r * .85, class: c + ' ' + PREFIX + '-m-hollow' });
    return s('circle', { cx: x, cy: y, r, class: c });
  }
  /** Today's mark: a diamond in the day's tone, ringed. */
  function today(x, y, tone) {
    const r = 5.5;
    return s('g', { class: PREFIX + '-today ' + PREFIX + '-t-' + tone }, [
      s('circle', { cx: x, cy: y, r: r + 4, class: PREFIX + '-today-halo' }),
      s('path', { d: `M${x} ${y - r}L${x + r} ${y}L${x} ${y + r}L${x - r} ${y}Z`, class: PREFIX + '-today-m' })]);
  }
  /** A drawn break: two short slanted strokes across a line. */
  function breakMark(x, y, vertical) {
    const d = vertical ? `M${x - 5} ${y - 1}l10 -4M${x - 5} ${y + 4}l10 -4` : `M${x - 3} ${y + 5}l4 -10M${x + 2} ${y + 5}l4 -10`;
    return s('path', { d, class: PREFIX + '-break' });
  }

  // ------------------------------------------------------------------------------------------------ the facts ----
  const STATE_ICON = { held: 's-paused', refused: 's-paused', unusual: 's-unusual', passed: 's-normal', notRun: 's-notjudged', off: 's-notjudged', notArrived: 's-notjudged' };
  const STATE_WORD = { held: 'Holds', unusual: 'Unusual', passed: 'Passed', notRun: 'Could not run', off: 'Off', notArrived: 'Not arrived' };
  const INSTRUMENT = { amount: 'amount', scope: 'amount', shares: 'share', values: 'share', pairs: 'pair', classifier: 'classifier', forest: 'forest' };
  const PLAIN = { amount: 'Amount', scope: 'Scope', shares: 'Shares', values: 'Values', pairs: 'Pairs', classifier: 'Classifier', forest: 'Forest', shape: 'Shape', hours: 'Hours' };

  /** Every check of the cause on the day, each with the state it is honestly in: a learned test that says why it could
   * not judge is "could not run", whatever its state word. */
  function checksOf(State, c, file, d) {
    let list = null;
    if (file) list = State.tests(c.id, d);
    else if (State.learned) list = State.learned(c.id, d);
    if (!list) return [];
    const learned = file ? (file.learned || []) : list;
    return list.map(function (t) {
      const l = learned.find((x) => x.id === t.id);
      const why = l && l.why && !l.numbers && t.state !== 'held' && t.state !== 'unusual' ? l.why : null;
      return Object.assign({}, t, { kind: t.kind || 'learned', state: why ? 'notRun' : t.state, why, numbers: (l && l.numbers) || t.numbers || null,
        said: t.said || (l && l.said) || null, detail: l && l.detail || null });
    }).filter((t) => t.state !== 'off' && t.mode !== 'off');
  }

  /** The finding the day's cause is (the file's or the step's own), with its numbers. */
  function findingOf(c, file, output) {
    const list = (file && file.found) || (output && output.found) || [];
    return list.find((x) => x.of === c.id) || list[0] || null;
  }

  // ===================================================================================================== AMOUNT ====
  function amountModel(file, finding) {
    const past = file.past || {};
    const list = (past.list || []).filter((x) => known(x.rows));
    if (list.length < 3 || !known(file.rows)) return null;
    const judgedToday = past.judged || (file.judged && file.judged.usual) || file.usual || null;
    return { list, rows: file.rows, d: file.date || file.day, label: file.label, judged: judgedToday, likeMeans: past.likeMeans || null,
      noun: file.noun || { one: 'row', many: 'rows' }, n: past.n || list.length, detail: finding && finding.numbers && finding.numbers.cause ? finding.numbers.cause.detail : null };
  }

  function drawTime(m, w, room, tone, Fmt) {
    const H = 100 + room * 34, L = 46, R = 14, T = 20, B = 18;
    const vals = m.list.map((x) => x.rows).concat(m.list.flatMap((x) => (x.judged ? x.judged : []))).concat(m.judged || []);
    let lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    const span = Math.max(hi - lo, 4);
    // the day sits in the plot where it is near; far out, it has a lane of its own under (or over) a break
    const near = m.rows >= lo - span * .8 && m.rows <= hi + span * .8;
    if (near) { lo = Math.min(lo, m.rows); hi = Math.max(hi, m.rows); }
    const pad = Math.max(hi - lo, 4) * .18;
    lo -= pad; hi += pad;
    const below = !near && m.rows < lo, lane = near ? 0 : 24;
    const plotT = T + (!near && !below ? lane : 0), plotB = H - B - (below ? lane : 0);
    const y = (v) => plotB - (v - lo) / (hi - lo) * (plotB - plotT);
    const n = m.list.length, x = (i) => L + (i + .5) * (w - L - R) / (n + 1);
    const svg = s('svg', { width: w, height: H, viewBox: `0 0 ${w} ${H}`, class: PREFIX + '-svg', role: 'img',
      'aria-label': `${m.label}: ${Fmt.n(m.rows)} ${m.noun.many}; the ${n} days before ran ${Fmt.range(Math.min.apply(null, m.list.map((d) => d.rows)), Math.max.apply(null, m.list.map((d) => d.rows)))}.` });
    // the band each day was judged by, as it stood that day: a step, never today's band drawn backwards
    const step = (w - L - R) / (n + 1);
    let top = '', bot = '';
    m.list.forEach((dd, i) => { const b = dd.judged || dd.usual; if (!b) return; const a = x(i) - step / 2, z = x(i) + step / 2; top += `${top ? 'L' : 'M'}${a} ${y(b[1])}L${z} ${y(b[1])}`; bot = `L${z} ${y(b[0])}L${a} ${y(b[0])}` + bot; });
    if (m.judged && near) { const a = x(n) - step / 2, z = x(n) + step / 2; top += `L${a} ${y(m.judged[1])}L${z} ${y(m.judged[1])}`; bot = `L${z} ${y(m.judged[0])}L${a} ${y(m.judged[0])}` + bot; }
    if (top) svg.appendChild(s('path', { d: top + bot + 'Z', class: PREFIX + '-band' }));
    // axis: round counts in Geist Mono at the left; hairlines across
    const tk = ticks(lo, hi, 3 + room);
    tk.list.forEach((v) => {
      svg.appendChild(s('line', { x1: L - 4, x2: w - R, y1: y(v), y2: y(v), class: PREFIX + '-grid' }));
      svg.appendChild(txt(L - 8, y(v) + 4, Fmt.n(v), PREFIX + '-ax', { 'text-anchor': 'end' }));
    });
    // the days before as a thin line through their dots: since when, and any run to one side
    svg.appendChild(s('path', { d: m.list.map((dd, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(dd.rows)).join(''), class: PREFIX + '-line' }));
    m.list.forEach((dd, i) => {
      const st = dd.state === 'fine' || !dd.state ? 'fine' : dd.state;
      svg.appendChild(titled(mark(st, x(i), y(dd.rows), st === 'fine' ? 2.6 : 3.4), `${dd.label}: ${Fmt.n(dd.rows)}${dd.word ? ' · ' + dd.word : ''}`));
    });
    // the day
    const tx = x(n);
    if (near) svg.appendChild(titled(today(tx, y(m.rows), tone), `${m.label}: ${Fmt.n(m.rows)}`));
    else {
      const ly = below ? H - B - lane / 2 + 2 : T + lane / 2 - 2;
      const by = below ? plotB + 6 : plotT - 6;
      svg.appendChild(s('line', { x1: L - 4, x2: w - R, y1: by, y2: by, class: PREFIX + '-cut' }));
      svg.appendChild(breakMark(L - 4, by, false));
      svg.appendChild(titled(today(tx, ly, tone), `${m.label}: ${Fmt.n(m.rows)}`));
      svg.appendChild(txt(tx - 14, ly + 4, `${Fmt.n(m.rows)} ${m.rows === 1 ? 'row' : 'rows'}`, PREFIX + '-val ' + PREFIX + '-t-' + tone, { 'text-anchor': 'end' }));
    }
    // dates: the first, the day
    svg.appendChild(txt(x(0), H - 3, Fmt.dayShort(m.list[0].d), PREFIX + '-ax', { 'text-anchor': 'start' }));
    svg.appendChild(txt(tx + 6, H - 3, Fmt.dayShort(m.d), PREFIX + '-ax ' + PREFIX + '-ax-strong', { 'text-anchor': 'end' }));
    // the caption: what the shading is
    if (m.judged) svg.appendChild(txt(L, 12, 'usual ' + Fmt.range(m.judged[0], m.judged[1]), PREFIX + '-cap'));
    return svg;
  }

  function drawSpread(m, w, room, tone, Fmt) {
    const H = 100 + room * 34, L = 14, R = 14, B = 22;
    const vals = m.list.map((dd) => dd.rows);
    let lo = Math.min.apply(null, vals.concat(m.judged || [])), hi = Math.max.apply(null, vals.concat(m.judged || []));
    const span = Math.max(hi - lo, 4);
    const near = m.rows >= lo - span * .8 && m.rows <= hi + span * .8;
    if (near) { lo = Math.min(lo, m.rows); hi = Math.max(hi, m.rows); }
    const pad = Math.max(hi - lo, 4) * .12;
    lo -= pad; hi += pad;
    const left = !near && m.rows < lo, lane = near ? 0 : 64;
    const a = L + (left ? lane : 0), z = w - R - (!near && !left ? lane : 0);
    const x = (v) => a + (v - lo) / (hi - lo) * (z - a);
    const base = H - B;
    const svg = s('svg', { width: w, height: H, viewBox: `0 0 ${w} ${H}`, class: PREFIX + '-svg', role: 'img',
      'aria-label': `The ${m.list.length} days before stacked by count; ${m.label} ${Fmt.n(m.rows)}.` });
    if (m.judged) svg.appendChild(s('rect', { x: x(m.judged[0]), width: Math.max(2, x(m.judged[1]) - x(m.judged[0])), y: 16, height: base - 16, class: PREFIX + '-band' }));
    // the days as dots stacked on their count: n is 28, so every day is shown, none smoothed
    const r = 3.2, gap = 2 * r + 1.5, piles = {};
    m.list.forEach((dd) => {
      const k = Math.round(dd.rows);
      piles[k] = (piles[k] || 0) + 1;
      const st = dd.state === 'fine' || !dd.state ? 'fine' : dd.state;
      svg.appendChild(titled(mark(st, x(k), base - r - 1 - (piles[k] - 1) * gap, r), `${dd.label}: ${Fmt.n(dd.rows)}`));
    });
    svg.appendChild(s('line', { x1: a, x2: z, y1: base, y2: base, class: PREFIX + '-axis' }));
    const tk = ticks(lo, hi, Math.max(3, Math.floor((z - a) / 70)));
    tk.list.forEach((v) => { svg.appendChild(s('line', { x1: x(v), x2: x(v), y1: base, y2: base + 4, class: PREFIX + '-axis' })); svg.appendChild(txt(x(v), base + 16, Fmt.n(v), PREFIX + '-ax', { 'text-anchor': 'middle' })); });
    if (near) svg.appendChild(titled(today(x(m.rows), base - r - 1 - (piles[Math.round(m.rows)] || 0) * gap, tone), `${m.label}: ${Fmt.n(m.rows)}`));
    else {
      const tx = left ? L + 10 : w - R - 10;
      svg.appendChild(s('line', { x1: left ? L : z, x2: left ? a : w - R, y1: base, y2: base, class: PREFIX + '-cut' }));
      svg.appendChild(breakMark(left ? a - 8 : z + 8, base, false));
      svg.appendChild(today(tx, base - 8, tone));
      svg.appendChild(txt(tx, base + 16, Fmt.n(m.rows), PREFIX + '-ax ' + PREFIX + '-ax-strong', { 'text-anchor': left ? 'start' : 'end' }));
      svg.appendChild(txt(tx + (left ? 10 : -10), base - 22, `${Fmt.wd(m.d)}`, PREFIX + '-val ' + PREFIX + '-t-' + tone, { 'text-anchor': left ? 'start' : 'end' }));
    }
    svg.appendChild(txt(w - R, 11, (m.judged ? 'usual ' + Fmt.range(m.judged[0], m.judged[1]) + ' · ' : '') + 'a dot a day', PREFIX + '-cap', { 'text-anchor': 'end' }));
    return svg;
  }

  // ====================================================================================================== SHARE ====
  /** The values that moved in the finding's column: from the file's own values where it has them, else the learned
   * test's own numbers (a watched step's). */
  function shareModel(file, finding, checks) {
    const n = finding && finding.numbers;
    const column = (n && n.cause && n.cause.columns && n.cause.columns[0]) || (n && n.part && n.part.column) || (file && file.picture && file.picture.column) || null;
    let rows = [], title = null;
    if (file && column) {
      const col = (file.values || []).find((c) => c.column === column);
      if (col) {
        title = col.title;
        rows = col.values.filter((v) => v.off && v.usual).map((v) => ({ value: v.value, label: v.label, share: v.share, usual: v.usual, n: v.n, isNew: v.usual[1] === 0 && v.share > 0, gone: v.share === 0, said: v.shareSaid, usualSaid: v.usualSaid }));
      }
    }
    if (!rows.length) {
      const t = checks.find((c) => c.id === 'shares' && c.numbers && c.numbers.found);
      const found = t ? t.numbers.found.filter((f) => known(f.share) && f.usual) : [];
      if (found.length) {
        title = found[0].title;
        rows = found.map((f) => ({ value: f.value, label: f.label, share: f.share, usual: f.usual, n: f.n, of: f.of, isNew: false, gone: f.share === 0 }));
      }
    }
    if (!rows.length) return null;
    const leadValue = n && n.cause && n.cause.values ? String(n.cause.values[0]).toLowerCase() : n && n.part ? String(n.part.value).toLowerCase() : null;
    const dev = (r) => Math.abs(r.share - (r.usual[0] + r.usual[1]) / 2);
    rows.forEach((r) => { r.lead = leadValue !== null && (String(r.value).toLowerCase() === leadValue || String(r.label).toLowerCase() === leadValue); });
    rows.sort((p, q) => (q.lead - p.lead) || dev(q) - dev(p));
    return { title, rows, detail: n && n.cause ? n.cause.detail : null };
  }

  function drawShare(m, w, room, tone, Fmt) {
    const show = m.rows.slice(0, room ? 4 : 3);
    const lab = Math.min(132, Math.round(w * .32)), L = lab + 10, R = 54, T = 18, laneH = show.length > 2 ? 22 + room * 4 : show.length === 2 ? 30 + room * 4 : 40 + room * 6, B = 18;
    const H = T + laneH * show.length + B;
    const all = show.flatMap((r) => [r.share, r.usual[0], r.usual[1]]);
    let lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
    const span = Math.max(hi - lo, .01);
    lo = Math.max(0, lo - span * .15); hi = Math.min(1, hi + span * .15);
    const tk = ticks(lo, hi, 4);
    lo = Math.max(0, Math.floor(lo / tk.step + 1e-9) * tk.step); hi = Math.min(1, Math.ceil(hi / tk.step - 1e-9) * tk.step);
    tk.list = ticks(lo, hi, 4).list.filter((v) => Math.abs(v / tk.step - Math.round(v / tk.step)) < 1e-6);
    const x = (v) => L + (v - lo) / (hi - lo || 1) * (w - L - R);
    const svg = s('svg', { width: w, height: H, viewBox: `0 0 ${w} ${H}`, class: PREFIX + '-svg', role: 'img',
      'aria-label': show.map((r) => `${r.label}: ${Fmt.pct(r.share)}, usually ${Fmt.pctRange(r.usual[0], r.usual[1])}`).join('; ') });
    tk.list.forEach((v) => {
      svg.appendChild(s('line', { x1: x(v), x2: x(v), y1: T - 4, y2: H - B + 2, class: PREFIX + '-grid' }));
      svg.appendChild(txt(x(v), H - 3, Fmt.pct(v, tk.step < .01 ? 1 : 0), PREFIX + '-ax', { 'text-anchor': 'middle' }));
    });
    svg.appendChild(txt(L, 11, (m.title ? m.title + ' · ' : '') + 'usual shaded', PREFIX + '-cap'));
    const capLen = ((m.title ? m.title + ' · ' : '') + 'usual shaded').length;
    if (m.track && (capLen + m.track.length) * 6.6 + 24 < w - L) svg.appendChild(txt(w, 11, m.track, PREFIX + '-cap', { 'text-anchor': 'end' }));
    show.forEach((r, i) => {
      const cy = T + laneH * i + laneH / 2;
      const name = r.label.length > 18 ? r.label.slice(0, 17) + '…' : r.label;
      svg.appendChild(titled(txt(lab, cy + 4, r.isNew ? name + ' · new' : name, PREFIX + '-lab', { 'text-anchor': 'end' }), r.label + (r.isNew ? ': not seen before' : '')));
      svg.appendChild(s('line', { x1: L, x2: w - R, y1: cy, y2: cy, class: PREFIX + '-track' }));
      const a = x(r.usual[0]), b = x(r.usual[1]);
      svg.appendChild(s('rect', { x: Math.min(a, b - 3), y: cy - 8, width: Math.max(3, b - a), height: 16, rx: 4, class: PREFIX + '-band ' + PREFIX + '-band-strong' }));
      const dx = x(r.share);
      svg.appendChild(s('line', { x1: (a + b) / 2, x2: dx, y1: cy, y2: cy, class: PREFIX + '-gap ' + PREFIX + '-t-' + tone }));
      svg.appendChild(titled(today(dx, cy, tone), `${r.label}: ${Fmt.pct(r.share)}, usually ${Fmt.pctRange(r.usual[0], r.usual[1])}`));
      svg.appendChild(txt(w - R + 8, cy + 4, Fmt.pct(r.share), PREFIX + '-val ' + PREFIX + '-t-' + tone));
    });
    return svg;
  }

  // ======================================================================================================= PAIR ====
  function pairModel(file, checks) {
    const t = checks.find((c) => c.id === 'pairs' && c.numbers && c.numbers.found && c.numbers.found.length);
    if (!t) return null;
    const found = t.numbers.found, lead = found.find((f) => f.kind === 'pair') || found[0];
    const cols = lead.columns;
    const valuesOf = (c) => { const col = file && (file.values || []).find((v) => v.column === c); return col ? col.values.map((v) => ({ value: v.value, label: v.label, n: v.n })) : null; };
    const rowsV = valuesOf(cols[0]), colsV = valuesOf(cols[1]);
    if (!rowsV || !colsV) return { lead, found, grid: null, titles: lead.titles };
    const cells = {};
    found.filter((f) => f.columns[0] === cols[0] && f.columns[1] === cols[1]).forEach((f) => f.cells.forEach((cell) => { cells[cell[0] + '\u0000' + cell[1]] = f; }));
    return { lead, found, grid: { rows: rowsV, cols: colsV, cells }, titles: lead.titles, noun: file.noun };
  }

  function drawPair(m, w, room, tone, Fmt) {
    const g = m.grid;
    const lab = Math.min(110, Math.round(w * .27)), T = 34, rowH = 22 + room * 4;
    const cols = g.cols.slice(0, 5), rows = g.rows.slice(0, 4);
    const cw = (w - lab - 4) / cols.length;
    const H = T + rowH * rows.length + 4;
    const svg = s('svg', { width: w, height: H, viewBox: `0 0 ${w} ${H}`, class: PREFIX + '-svg', role: 'img',
      'aria-label': m.lead.detail || m.lead.said });
    svg.appendChild(txt(0, 11, `${m.titles[0]} by ${m.titles[1].charAt(0).toLowerCase() + m.titles[1].slice(1)}, the counts the test kept`, PREFIX + '-cap'));
    const maxN = Math.max.apply(null, cols.map((c) => c.n || 0)) || 1;
    cols.forEach((c, j) => {
      const cx = lab + 4 + cw * j + cw / 2;
      svg.appendChild(txt(cx, 27, c.label.length > 11 ? c.label.slice(0, 10) + '…' : c.label, PREFIX + '-lab', { 'text-anchor': 'middle' }));
    });
    rows.forEach((r, i) => {
      const cy = T + rowH * i;
      svg.appendChild(txt(lab - 8, cy + rowH / 2 + 4, r.label.length > 14 ? r.label.slice(0, 13) + '…' : r.label, PREFIX + '-lab', { 'text-anchor': 'end' }));
      cols.forEach((c, j) => {
        const x0 = lab + 4 + cw * j;
        const f = g.cells[r.value + '\u0000' + c.value];
        const cell = s('rect', { x: x0 + 2, y: cy + 2, width: cw - 4, height: rowH - 4, rx: 4, class: PREFIX + '-cell' + (f ? ' ' + PREFIX + '-cell-hit ' + PREFIX + '-cell-' + (f.kind === 'pair' ? 'new' : 'more') + ' ' + PREFIX + '-t-' + tone : '') });
        svg.appendChild(f ? titled(cell, f.detail || f.said) : cell);
        if (f) {
          svg.appendChild(txt(x0 + cw / 2, cy + rowH / 2 + 4, Fmt.n(f.rows), PREFIX + '-val ' + PREFIX + '-cellv ' + PREFIX + '-t-' + tone, { 'text-anchor': 'middle' }));
        }
      });
    });
    return svg;
  }

  // ================================================================================================= CLASSIFIER ====
  function drawClassifier(nb, w, room, tone, Fmt) {
    // the scale at the left, what tells the rows apart at the right: one band of the panel's height, read left to right
    const cols = (nb.columns || []).slice(0, 3), split = cols.length ? Math.round(w * .56) : w;
    const L = 2, R = split - (cols.length ? 20 : 2), scaleY = 42 + room * 8, H = scaleY + 24 + room * 6;
    const x = (v) => L + 6 + (v - .5) / .5 * (R - L - 12);
    const k = Math.round(nb.auc * 100);
    const svg = s('svg', { width: w, height: H, viewBox: `0 0 ${w} ${H}`, class: PREFIX + '-svg', role: 'img',
      'aria-label': `Told apart ${k} times in 100; a coin, 50. Against ${nb.days} like days, ${nb.n} rows a side.` });
    // what it was compared with, first
    svg.appendChild(txt(L, 11, `against ${Fmt.plural(nb.days, 'like day')}, ${Fmt.n(nb.n)} rows a side`, PREFIX + '-cap'));
    // the scale: a coin at the left, every time at the right; what shuffled labels reach on the same rows, shaded
    svg.appendChild(s('rect', { x: L, y: scaleY - 6, width: R - L, height: 12, rx: 6, class: PREFIX + '-scale' }));
    if (known(nb.floor) && nb.floor > .5) svg.appendChild(titled(s('rect', { x: L, y: scaleY - 6, width: Math.max(12, x(nb.floor) - L + 6), height: 12, rx: 6, class: PREFIX + '-band ' + PREFIX + '-band-strong' }), `Shuffled labels reach ${Math.round(nb.floor * 100)} on the same rows`));
    [.6, .7, .8, .9].forEach((v) => svg.appendChild(s('line', { x1: x(v), x2: x(v), y1: scaleY - 3, y2: scaleY + 3, class: PREFIX + '-notch' })));
    const dx = x(nb.auc);
    svg.appendChild(s('rect', { x: L + 2, y: scaleY - 2, width: Math.max(0, dx - L - 2), height: 4, rx: 2, class: PREFIX + '-fill ' + PREFIX + '-t-' + tone }));
    svg.appendChild(titled(today(dx, scaleY, tone), `${k} in 100`));
    svg.appendChild(txt(dx, scaleY - 14, `${k} in 100`, PREFIX + '-val ' + PREFIX + '-t-' + tone, { 'text-anchor': dx > R - 40 ? 'end' : dx < L + 40 ? 'start' : 'middle' }));
    if (dx - L > 40) svg.appendChild(txt(L, scaleY + 22, '50', PREFIX + '-ax'));
    if (R - dx > 64) svg.appendChild(txt(R, scaleY + 22, '100', PREFIX + '-ax', { 'text-anchor': 'end' }));
    if (cols.length) {
      const bx = split, bw0 = w - bx - 40, rowH = 15 + room * 3, y0 = 24 + room * 2;
      svg.appendChild(txt(bx, 11, 'tells them apart', PREFIX + '-cap'));
      cols.forEach((c, i) => {
        const y = y0 + i * rowH, bw = Math.max(2, bw0 * .55 * c.share);
        const name = c.title.length > 13 ? c.title.slice(0, 12) + '…' : c.title;
        svg.appendChild(titled(txt(bx, y + 10, name, PREFIX + '-lab'), c.title + ': ' + Fmt.pct(c.share)));
        const bx2 = bx + bw0 * .45;
        svg.appendChild(s('rect', { x: bx2, y: y + 3, width: bw, height: 8, rx: 2, class: PREFIX + '-bar' }));
        svg.appendChild(txt(bx2 + bw + 5, y + 10, Fmt.pct(c.share), PREFIX + '-ax'));
      });
    }
    return svg;
  }

  // ===================================================================================================== FOREST ====
  function drawForest(nb, w, room, tone, Fmt) {
    const L = 2, R = 2, top = (nb.top || []).slice(0, 3), barH = 14 + room * 3, stripH = 28 + room * 12;
    const base = 16 + stripH, H = base + 4 + (top.length ? 12 + top.length * barH : 14);
    const scores = (nb.scores || []).filter(known);
    const vals = scores.concat([nb.score, nb.cut].filter(known));
    let lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    const pad = (hi - lo) * .06 || .02; lo -= pad; hi += pad;
    const x = (v) => L + (v - lo) / (hi - lo) * (w - L - R);
    const svg = s('svg', { width: w, height: H, viewBox: `0 0 ${w} ${H}`, class: PREFIX + '-svg', role: 'img',
      'aria-label': `The day's score against ${nb.days} days before; ${nb.higher} of them as high or higher.` });
    svg.appendChild(txt(L, 11, (nb.from && nb.to ? `${Fmt.plural(nb.days, 'day')} before, ${Fmt.dayShort(nb.from)} to ${Fmt.dayShort(nb.to)}` : `${Fmt.plural(nb.days, 'day')} before`) + '; further right is less like them', PREFIX + '-cap'));
    // the earlier days' scores as a strip: a bar for each three pixels, as tall as the days in it (the days as they were)
    // the scores are kept to two decimals: a bar for each hundredth, as tall as the days that scored it
    const bins = {}, bw = Math.max(2, x(.01) - x(0) - 1.5);
    scores.forEach((v) => { const k = Math.round(v * 100); bins[k] = (bins[k] || 0) + 1; });
    const maxB = Math.max.apply(null, Object.values(bins).concat([1]));
    Object.keys(bins).forEach((k) => { const hh = Math.max(1.5, bins[k] / maxB * (stripH - 6)); svg.appendChild(titled(s('rect', { x: x(k / 100) - bw / 2, y: base - hh, width: bw, height: hh, rx: 1, class: PREFIX + '-dot' }), Fmt.plural(bins[k], 'day'))); });
    svg.appendChild(s('line', { x1: L, x2: w - R, y1: base, y2: base, class: PREFIX + '-axis' }));
    if (known(nb.cut)) {
      const cx = x(nb.cut);
      svg.appendChild(s('line', { x1: cx, x2: cx, y1: 16, y2: base + 3, class: PREFIX + '-hold' }));
      svg.appendChild(txt(cx - 5, 27, nb.higher === 0 ? 'highest before' : 'needed to speak', PREFIX + '-cap', { 'text-anchor': 'end' }));
    }
    const tx = x(nb.score);
    svg.appendChild(titled(today(tx, base - 7, tone), 'This day'));
    if (top.length) {
      const y0 = base + 2, maxC = Math.max.apply(null, top.map((t) => t.credit)) || 1, lab = Math.min(230, Math.round(w * .56));
      svg.appendChild(txt(L, y0 + 10, 'what sets it apart', PREFIX + '-cap'));
      top.forEach((t, i) => {
        const y = y0 + 14 + i * barH;
        const name = t.name.length > 36 ? t.name.slice(0, 35) + '…' : t.name;
        svg.appendChild(titled(txt(L, y + 10, name, PREFIX + '-lab'), t.said));
        svg.appendChild(titled(s('rect', { x: lab + 8, y: y + 3, width: Math.max(2, (w - lab - 8 - R) * t.credit / maxC), height: 8, rx: 2, class: PREFIX + '-bar' }), t.said));
      });
    }
    return svg;
  }

  // ===================================================================================================== THE ROWS LINE ====
  /** "Rows 8,130 · as usual" with a word-sized trend of the days before and the band the day was judged by. */
  function rowsLine(ctx, file, output, finding, checks, Fmt) {
    const h = ctx.h;
    let list = null, rows = null, band = null, said = null;
    if (file && file.past && file.past.list) {
      list = file.past.list.filter((x) => known(x.rows)).map((x) => x.rows);
      rows = file.rows; band = file.past.judged || (file.judged && file.judged.usual) || file.usual;
      const amount = checks.find((c) => c.id === 'amount');
      said = amount && amount.state === 'passed' ? 'as usual' : file.said ? file.said.split(' · ').slice(1).join(' ') : null;
    } else if (output && output.past) {
      list = output.past.rows; rows = output.rows;
      band = finding && finding.numbers && finding.numbers.rows ? finding.numbers.rows.usual : null;
      said = band ? (rows >= band[0] && rows <= band[1] ? 'within usual' : 'outside usual') : null;
    }
    if (!known(rows) || !list || !list.length) return null;
    const W = 56, H = 16, all = list.concat([rows]).concat(band || []);
    const lo = Math.min.apply(null, all), hi = Math.max.apply(null, all), y = (v) => H - 2 - (v - lo) / (hi - lo || 1) * (H - 4);
    const x = (i) => 1 + i * (W - 6) / list.length;
    const svg = s('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}`, class: PREFIX + '-spark', 'aria-hidden': 'true' }, [
      band ? s('rect', { x: 0, width: W, y: y(band[1]), height: Math.max(1.5, y(band[0]) - y(band[1])), class: PREFIX + '-band ' + PREFIX + '-band-strong' }) : null,
      s('path', { d: list.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join(''), class: PREFIX + '-line ' + PREFIX + '-line-strong' }),
      s('circle', { cx: W - 3, cy: y(rows), r: 2.4, class: PREFIX + '-m ' + PREFIX + '-m-fine' })]);
    return h('p.' + PREFIX + '-rows', { title: band ? 'Usual ' + Fmt.range(Math.round(band[0]), Math.round(band[1])) : null }, h('span', null, 'Rows '), h('b.num', null, Fmt.n(rows)), svg, said ? h('span', null, said) : null);
  }

  // ===================================================================================================== THE REST ====
  function restLine(ctx, checks, shownIds, d, leadBit) {
    const fmtList = ctx.App.fmt.list;
    const h = ctx.h, Kit = ctx.Kit;
    if (!checks.length) return null;
    const others = checks.filter((c) => shownIds.indexOf(c.id) < 0);
    const count = (st) => others.filter((c) => c.state === st).length;
    const passed = count('passed'), notRun = others.filter((c) => c.state === 'notRun');
    const more = others.filter((c) => c.state === 'held' || c.state === 'unusual');
    const bits = [];
    const lead = checks.filter((c) => shownIds.indexOf(c.id) >= 0 && (c.state === 'held' || c.state === 'unusual'));
    if (lead.length && leadBit) {
      const names = lead.map((c) => PLAIN[c.id] || c.plain);
      const kinds = lead.every((c) => c.kind === 'written') ? (lead.length > 1 ? 'written rules' : 'a written rule') : lead.every((c) => c.kind === 'learned') ? (lead.length > 1 ? 'learned tests' : 'a learned test') : 'checks';
      const st = lead.some((c) => c.state === 'held') ? 'held' : 'unusual';
      bits.push(h('span.' + PREFIX + '-bit.' + PREFIX + '-lead', null, Kit.icon(STATE_ICON[st], { size: 12 }), fmtList(names.map((n, i) => (i ? n.toLowerCase() : n))) + ', ' + kinds + ', ' + (st === 'held' ? (lead.length > 1 ? 'hold' : 'holds') : 'unusual')));
    }
    more.forEach((c) => bits.push(h('span.' + PREFIX + '-bit', { title: (PLAIN[c.id] || c.plain) + ': ' + STATE_WORD[c.state].toLowerCase() + (c.said ? ' · ' + c.said : '') }, Kit.icon(STATE_ICON[c.state], { size: 12 }), more.length > 1 ? PLAIN[c.id] || c.plain : (PLAIN[c.id] || c.plain) + ' ' + STATE_WORD[c.state].toLowerCase())));
    if (passed) bits.push(h('span.' + PREFIX + '-bit', null, Kit.icon('s-normal', { size: 12 }), more.length ? passed + ' passed' : shownIds.length ? passed + ' others passed' : passed + ' checks passed'));
    if (notRun.length > 1 || (notRun.length && !passed)) bits.push(h('span.' + PREFIX + '-bit', null, Kit.icon('s-notjudged', { size: 12 }), notRun.length + (notRun.length === 1 ? ' could not run' : ' could not run')));
    const id = PREFIX + '-list-' + d;
    const list = h('div.' + PREFIX + '-list', { id }, groupList(ctx, checks, 'written', 'Written rules'), groupList(ctx, checks, 'learned', 'Learned tests'));
    list.hidden = true;
    const btn = h('button.' + PREFIX + '-rest', { type: 'button', 'data-act': 'why-checks', 'aria-expanded': 'false', 'aria-controls': id,
      onclick: function () { const open = btn.getAttribute('aria-expanded') !== 'true'; btn.setAttribute('aria-expanded', String(open)); list.hidden = !open; } },
      bits, Kit.icon('chevron-down', { size: 14, cls: PREFIX + '-chev' }));
    return [btn, list];
  }
  function groupList(ctx, checks, kind, label) {
    const h = ctx.h, Kit = ctx.Kit;
    const mine = checks.filter((c) => c.kind === kind);
    if (!mine.length) return null;
    return h('div.' + PREFIX + '-group', null, h('p.' + PREFIX + '-group-h', null, label + ' · ' + mine.length),
      h('ul', null, mine.map((c) => h('li.' + PREFIX + '-li.' + PREFIX + '-s-' + c.state, { title: c.why || c.said || c.says || '' }, Kit.icon(STATE_ICON[c.state] || 's-notjudged', { size: 12 }),
        h('span.' + PREFIX + '-li-n', null, upper(c.plain)), h('span.' + PREFIX + '-li-w', null, c.why ? c.why : STATE_WORD[c.state] || c.word)))));
  }

  // ===================================================================================================== THE PART ====
  P.why = function (ctx) {
    const { h, State, Kit, App } = ctx;
    const Fmt = App.fmt;
    const cause = ctx.cause;
    if (!cause || !cause.record) return null;
    const c = cause.record, file = cause.file, output = cause.output, d = ctx.date;
    const finding = findingOf(c, file, output);
    const checks = checksOf(State, c, file, d);
    const day = ctx.day;
    // the day's tone: rose only where it waits now; amber where it went out unusual; ink where it was decided
    const level = finding && finding.level;
    const tone = ctx.waitsNow ? 'bad' : level === 'unusual' || (!level && day.tone === 'warn') ? 'warn' : 'ink';

    // what spoke, the lead first
    const leadCheck = (finding && finding.numbers && finding.numbers.cause && finding.numbers.cause.check) || (finding && finding.checks && finding.checks[0]) || null;
    const spoke = checks.filter((t) => t.state === 'held' || t.state === 'unusual');
    spoke.sort((a, b) => (a.id === leadCheck ? -1 : b.id === leadCheck ? 1 : 0));
    const options = [];
    spoke.forEach((t) => {
      const kind = INSTRUMENT[t.id];
      if (!kind || options.some((o) => o.kind === kind)) return;
      let model = null;
      if (kind === 'amount' && file) model = amountModel(file, finding);
      else if (kind === 'share') model = shareModel(file, finding, checks);
      else if (kind === 'pair') { model = pairModel(file, checks); if (model && !model.grid) model = null; }
      else if ((kind === 'classifier' || kind === 'forest') && t.numbers) model = Object.assign({ d, track: trackOf(t) }, t.numbers);
      if (model && !model.track) model.track = trackOf(t);
      if (model) options.push({ kind, check: t, model });
    });
    if (!options.length && leadCheck && INSTRUMENT[leadCheck] === 'amount' && file) { const m = amountModel(file, finding); if (m) options.push({ kind: 'amount', check: checks.find((x) => x.id === 'amount') || { id: 'amount', state: 'held', kind: 'written' }, model: m }); }

    function trackOf(t) { return t && t.kind === 'learned' && known(t.spoke) && known(t.of) ? `spoke on ${Fmt.n(t.spoke)} of ${Fmt.plural(t.of, 'day')}` : null; }
    const wrap = h('div.' + PREFIX);
    const link = h('button.ov-where.' + PREFIX + '-where', { type: 'button', 'data-act': 'hold-cause', 'aria-label': 'Open ' + c.name + (cause.flowName ? ', in ' + cause.flowName : ''), onclick: () => App.openPanel(c.subject) },
      Kit.icon(file ? 's-file' : c.kind === 'step' ? 's-step' : 's-output', { size: 14 }), h('b', null, c.name), cause.flowName ? h('span', null, cause.flowName) : null, Kit.icon('chevron-right', { size: 14, cls: 'ov-go' }));

    let pick = 0, view = store(true) === 'spread' ? 'spread' : 'time';
    const switchEl = h('div.' + PREFIX + '-switch', { role: 'group' });
    const stage = h('div.' + PREFIX + '-stage');
    const words = h('div.' + PREFIX + '-words');

    function drawSwitch() {
      const items = [];
      const opt = options[pick];
      if (options.length > 1) {
        switchEl.setAttribute('aria-label', 'Which test to draw');
        options.forEach((o, i) => items.push(h('button.' + PREFIX + '-seg', { type: 'button', 'data-act': 'why-test-' + o.check.id, 'aria-pressed': String(i === pick), onclick: () => { pick = i; redraw(); } },
          Kit.icon(STATE_ICON[o.check.state] || 's-unusual', { size: 12 }), PLAIN[o.check.id] || o.check.plain)));
      } else if (opt && opt.kind === 'amount') {
        switchEl.setAttribute('aria-label', 'How to draw the rows');
        [['time', 'Over time'], ['spread', 'Spread']].forEach(([v, label]) => items.push(h('button.' + PREFIX + '-seg', { type: 'button', 'data-act': 'why-view-' + v, 'aria-pressed': String(view === v), onclick: () => { view = v; store(false, v); redraw(); } }, label)));
      } else if (opt) {
        items.push(h('span.' + PREFIX + '-kind', null, Kit.icon(STATE_ICON[opt.check.state] || 's-unusual', { size: 12 }), (PLAIN[opt.check.id] || opt.check.plain) + (opt.check.kind === 'learned' ? ', learned' : ', written')));
      }
      switchEl.replaceChildren.apply(switchEl, items);
    }

    function sentence(opt) {
      const out = [];
      const t = opt ? opt.check : null;
      const track = t && known(t.spoke) && known(t.of) && t.kind === 'learned' ? `Spoke on ${Fmt.plural(t.spoke, 'day')} of ${Fmt.n(t.of)} so far.` : null;
      if (!opt) {
        out.push(h('p.ov-pic-said.' + PREFIX + '-say', null, end(upper((finding && finding.said) || c.human || c.said || ''))));
        return out;
      }
      const m = opt.model;
      if (opt.kind === 'amount') {
        out.push(h('p.ov-pic-said.' + PREFIX + '-say', null, end(upper((file.said || '').replace(/ · /, ', ')))));
        if (m.likeMeans && roomOf() > 0) out.push(h('p.' + PREFIX + '-ctx', null, `The usual band is learned from ${m.likeMeans.charAt(0).toLowerCase() + m.likeMeans.slice(1)}.`));
      } else if (opt.kind === 'share') {
        const r = m.rows[0];
        // the record's own count of what moved says more than the share again (the headline has said that)
        out.push(h('p.ov-pic-said.' + PREFIX + '-say', null, m.detail ? end(m.detail) : `${r.label}: ${Fmt.pct(r.share)} of rows, usually ${Fmt.pctRange(r.usual[0], r.usual[1])}.`));
        if (roomOf() > 0 && m.track) out.push(h('p.' + PREFIX + '-ctx', null, upper(m.track) + '.'));
      } else if (opt.kind === 'pair') {
        const f = m.lead, noun = (m.noun && m.noun.many) || 'rows';
        const said = f.kind === 'pair' ? `${Fmt.n(f.rows)} ${noun}: ${f.labels[0][0]} with ${f.labels[0][1]}, never together in ${Fmt.n(f.neverIn)} days.`
          : `${Fmt.n(f.rows)} ${noun}: ${f.labels[0][0]} with ${f.labels[0][1]}, about ${Fmt.n(f.predicted)} expected.`;
        out.push(h('p.ov-pic-said.' + PREFIX + '-say', null, said));
        if (roomOf() > 0) out.push(h('p.' + PREFIX + '-ctx', null, ['Outlined: never together before; dashed: more than their shares predict. The other cells are not counted here.', track].filter(Boolean).join(' ')));
      } else if (opt.kind === 'classifier') {
        const k = Math.round(m.auc * 100);
        out.push(h('p.ov-pic-said.' + PREFIX + '-say', null, `Shown a row of today and one of a like day, it picks today’s ${k} times in 100; a coin, 50.`));
        const like = m.like && m.like.length ? ` (${Fmt.wd(m.like[0])}${m.like.length > 1 ? ' to ' + Fmt.wd(m.like[m.like.length - 1]) : ''})` : '';
        if (roomOf() > 0) out.push(h('p.' + PREFIX + '-ctx', null, m.like && m.like.length ? `The like days: ${Fmt.day(m.like[0])}${m.like.length > 1 ? ' to ' + Fmt.day(m.like[m.like.length - 1]) : ''}. Shuffled labels reach ${Math.round(m.floor * 100)} on the same rows.` : ''));
      } else if (opt.kind === 'forest') {
        const rank = m.higher === 0 ? `more unusual than all ${Fmt.n(m.days)} days before` : `more unusual than ${Fmt.n(m.days - m.higher)} of the ${Fmt.n(m.days)} days before`;
        out.push(h('p.ov-pic-said.' + PREFIX + '-say', null, `The day as a whole looks ${rank}.`));
        if (roomOf() > 0 && track) out.push(h('p.' + PREFIX + '-ctx', null, upper(track) + '.'));
      }
      return out;
    }

    function redraw() {
      drawSwitch();
      const opt = options[pick];
      stage.replaceChildren();
      if (opt) {
        const fig = h('div.' + PREFIX + '-fig');
        stage.appendChild(fig);
        sized(fig, (w, wh) => {
          const room = roomOf(); void wh;
          if (opt.kind === 'amount') return view === 'spread' ? drawSpread(opt.model, w, room, tone, Fmt) : drawTime(opt.model, w, room, tone, Fmt);
          if (opt.kind === 'share') return drawShare(opt.model, w, room, tone, Fmt);
          if (opt.kind === 'pair') return drawPair(opt.model, w, room, tone, Fmt);
          if (opt.kind === 'classifier') return drawClassifier(opt.model, w, room, tone, Fmt);
          return drawForest(opt.model, w, room, tone, Fmt);
        });
      }
      const say = sentence(opt);
      const rows = !opt || opt.kind !== 'amount' ? rowsLine(ctx, file, output, finding, checks, Fmt) : null;
      // a 0-row day: which learned tests could not run is said in the rest line, and opened in its list
      const shown = options.map((o) => o.check.id).concat(opt && opt.kind === 'amount' ? ['scope'].filter((x) => checks.some((t) => t.id === x && t.state === 'held')) : []);
      const rest = restLine(ctx, checks, shown, d, !!opt && opt.kind === 'amount') || [];
      const foot = h('div.' + PREFIX + '-foot', null, rows, rest[0] || null);
      words.replaceChildren.apply(words, [].concat(say, [foot], rest.slice(1)).filter(Boolean));
    }

    redraw();
    App.add(wrap, h('div.' + PREFIX + '-head', null, link, switchEl), stage, words);
    return wrap;
  };

  // ================================================================================================ AN ORDINARY DAY ====
  /** An ordinary day: one line of what ran on every file, a disclosure with each file's checks; nothing lit, never blank. */
  P.extra = function (ctx) {
    if (ctx.cause) return null;
    const { h, State, Kit } = ctx;
    const day = ctx.day;
    if (!day || !day.ticks || !day.ticks.length) return null;
    const files = day.ticks.map((t) => t.id);
    let written = 0, learned = 0, notRun = 0, off = 0, judged = 0;
    const per = [];
    files.forEach(function (id) {
      let tests = null;
      try { tests = State.tests(id, day.d); } catch (e) { tests = null; }
      const f = State.file(id, day.d);
      if (!tests || !f) return;
      judged++;
      const list = checksOf(State, { id }, f, day.d);
      list.forEach((t) => { if (t.state === 'notRun') notRun++; else if (t.state === 'passed') { if (t.kind === 'learned') learned++; else written++; } else off++; });
      per.push({ id, name: f.name, list });
    });
    if (!judged) return null;
    const all = off === 0;
    const id = PREFIX + '-ord-' + day.d;
    const list = h('div.' + PREFIX + '-list', { id }, h('ul.' + PREFIX + '-files', null, per.map((p) => {
      const ran = p.list.filter((t) => t.state !== 'notRun');
      const bad = ran.filter((t) => t.state !== 'passed');
      return h('li.' + PREFIX + '-li', null, Kit.icon(bad.length ? 's-unusual' : 's-normal', { size: 12 }), h('span.' + PREFIX + '-li-n', null, p.name),
        h('span.' + PREFIX + '-li-w.num', null, `${ran.filter((t) => t.kind === 'written').length} written · ${ran.filter((t) => t.kind === 'learned').length} learned`));
    })));
    list.hidden = true;
    const btn = h('button.' + PREFIX + '-rest.' + PREFIX + '-ord', { type: 'button', 'data-act': 'why-checks', 'aria-expanded': 'false', 'aria-controls': id,
      onclick: function () { const open = btn.getAttribute('aria-expanded') !== 'true'; btn.setAttribute('aria-expanded', String(open)); list.hidden = !open; } },
      h('span.' + PREFIX + '-bit', null, Kit.icon(all ? 's-normal' : 's-unusual', { size: 12 }),
        h('b.num', null, ctx.App.fmt.n(written + learned) + ' checks passed'), h('span', null, ` on ${ctx.App.fmt.plural(judged, 'file')}: ${ctx.App.fmt.n(written)} written rules, ${ctx.App.fmt.n(learned)} learned tests`)),
      notRun ? h('span.' + PREFIX + '-bit.' + PREFIX + '-quiet', null, ctx.App.fmt.n(notRun) + ' had nothing to judge') : null,
      Kit.icon('chevron-down', { size: 14, cls: PREFIX + '-chev' }));
    return [h('h3.ov-sec-h', null, 'Checks'), btn, list];
  };
})(window);
