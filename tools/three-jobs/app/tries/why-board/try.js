/*
 * why-board: a board of the tests, the odd one large.
 *
 * Why is an instrument panel for the day's file. Every check the file runs is a small tile in one of two labelled
 * groups (WRITTEN RULES, LEARNED TESTS), each tile a tiny picture of that check on that day, drawn from the record:
 *   a number on a range   the mark on its own track, the track's ends ticked (Amount: the rows on the judged band;
 *                         Scope: the keys missing of those in scope; Shares: the value furthest from its usual band;
 *                         Told apart: the AUC on 0.5 to 1 with what shuffled labels reach shaded; Whole day: the day
 *                         ranked among the days the test learned from);
 *   only a state          the state's shape alone (a dot as usual, a triangle unusual, a pause held, a ring could
 *                         not run).
 * A check that passed is quiet (dim ink); one that spoke is in its state's colour and shape. The check that spoke
 * (the lead) is drawn large across the top: the 28 days with the day ringed and its number (Over time | Spread for
 * the rows), the share on its band with the gap, the pair grid, a hundred marks with the told-apart count lit, the
 * days' scores with the day beyond them; any other check, its own state over the 28 days. Pressing a small tile makes
 * it the large one. The only words are the checks' short names and numbers on the large tile; every sentence is in an
 * accessible name and a title.
 * An ordinary day (the `extra` part): the small tiles alone for the day as a whole, each check's tile a tick a file.
 *
 * Hooks: data-act = hold-cause (the file, as the page's own), why-test-<check> (a tile), why-view-time,
 * why-view-spread. Everything drawn comes from State (STATE.md); nothing is typed in.
 */
(function (root) {
  'use strict';
  const doc = root.document;
  const P = root.OverviewParts = root.OverviewParts || {};
  const NS = 'http://www.w3.org/2000/svg';
  const X = 'wb';
  const VIEW_KEY = 'three-jobs:try:why-board.view';
  const picked = {};                                  // the tile drawn large, by day and file, kept across redraws

  // ----------------------------------------------------------------------------------------------- helpers ----
  const known = (x) => x !== null && x !== undefined && !Number.isNaN(x);
  function s(tag, attrs, kids) {
    const el = doc.createElementNS(NS, tag);
    if (attrs) Object.keys(attrs).forEach((k) => { if (attrs[k] !== null && attrs[k] !== undefined) el.setAttribute(k, attrs[k]); });
    (kids || []).forEach((k) => { if (k === null || k === undefined || k === false) return; el.appendChild(typeof k === 'string' ? doc.createTextNode(k) : k); });
    return el;
  }
  const txt = (x, y, str, cls, more) => s('text', Object.assign({ x: +x.toFixed(1), y: +y.toFixed(1), class: cls }, more || {}), [String(str)]);
  const titled = (el, t) => { if (t) el.appendChild(s('title', null, [t])); return el; };
  const upper = (t) => (t ? t.charAt(0).toUpperCase() + t.slice(1) : t);
  const end = (t) => (t && !/[.!?]$/.test(t) ? t + '.' : t);
  const c = (n) => X + '-' + n;
  function store(v) {
    try { if (v === undefined) return root.localStorage.getItem(VIEW_KEY); root.localStorage.setItem(VIEW_KEY, v); } catch (e) { /* a private window */ }
    return null;
  }
  function ticks(lo, hi, want) {
    const span = hi - lo || Math.abs(hi) || 1;
    const raw = span / Math.max(1, want);
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 5, 10].map((m) => m * mag).find((m) => m >= raw) || mag * 10;
    const out = [];
    for (let v = Math.ceil(lo / step) * step; v <= hi + step * 1e-9; v += step) out.push(+v.toFixed(10));
    return { list: out, step };
  }
  /** Draws once the element has a width, and again when its width or the panel's room changes; `draw(w, grow)`. */
  function sized(el, draw) {
    let w = 0, g = -1, first = true;
    const go = () => {
      const nw = Math.round(el.clientWidth);
      if (!nw) return;
      const ng = first ? baseGrow() : growOf(el);
      if (nw === w && Math.abs(ng - g) < 4) return;
      w = nw; g = ng;
      el.dataset.grow = String(ng);
      el.replaceChildren(draw(nw, ng));
      if (first) { first = false; root.requestAnimationFrame(() => root.requestAnimationFrame(go)); }
    };
    if (root.ResizeObserver) new root.ResizeObserver(go).observe(el);
    root.addEventListener('resize', () => { first = true; go(); });
    root.requestAnimationFrame(go);
    return el;
  }
  /** The room the window gives beyond a 1440x900 one: the panel's scrolling inside is 734 px there. */
  function baseGrow() {
    if (root.innerWidth < 1024) return 0;
    const p = doc.querySelector('.ov-panel-in');
    if (!p) return 0;
    return Math.max(0, Math.min(260, Math.round(p.clientHeight - 734)));
  }
  /** All the room the large tile may take: the window's, and any blank band the panel leaves under the day so far
   * (where the panel fills the window, that section stretches); measured with what the tile takes now, so it is stable. */
  function growOf(el) {
    const base = baseGrow();
    if (root.innerWidth < 1024) return base;
    const now = +(el.dataset.grow || 0);
    const so = doc.querySelector('.ov-sofar');
    let slack = 0;
    if (so && so.offsetHeight) {
      const kids = Array.from(so.children).filter((k) => k.offsetHeight > 0);
      if (kids.length) slack = Math.floor(so.getBoundingClientRect().bottom - Math.max.apply(null, kids.map((k) => k.getBoundingClientRect().bottom)) - 16);
    }
    return Math.max(base, Math.min(200, now + Math.min(slack, 400)));
  }

  // ------------------------------------------------------------------------------------------------- marks ----
  /** A state's shape, so no state is colour alone: a dot as usual, a triangle unusual, a pause held, a ring could not run. */
  function mark(st, x, y, r, cls) {
    const k = c('m') + ' ' + c('m-' + st) + (cls ? ' ' + cls : '');
    if (st === 'unusual') return s('path', { d: `M${x} ${y - r * 1.25}L${x + r * 1.2} ${y + r * .85}L${x - r * 1.2} ${y + r * .85}Z`, class: k });
    if (st === 'held') return s('g', { class: k }, [s('rect', { x: x - r, y: y - r, width: r * .75, height: r * 2, rx: .6 }), s('rect', { x: x + r * .25, y: y - r, width: r * .75, height: r * 2, rx: .6 })]);
    if (st === 'decided') return s('rect', { x: x - r * .85, y: y - r * .85, width: r * 1.7, height: r * 1.7, rx: 1, class: k });
    if (st === 'notRun') return s('circle', { cx: x, cy: y, r: r * .8, class: k });
    return s('circle', { cx: x, cy: y, r: r * .8, class: k });
  }
  /** The day on a large tile: its state's shape, ringed, in its tone. */
  function dayMark(x, y, st, tone) {
    return s('g', { class: c('day') + ' ' + c('t-' + tone) }, [
      s('circle', { cx: x, cy: y, r: 10, class: c('ring') }),
      st === 'held' || st === 'unusual' ? mark(st, x, y, 4.4, c('day-m')) : st === 'notRun' ? mark('notRun', x, y, 5.5) : s('circle', { cx: x, cy: y, r: 3.6, class: c('day-m') })]);
  }
  const breakMark = (x, y) => s('path', { d: `M${x - 3} ${y + 5}l4 -10M${x + 2} ${y + 5}l4 -10`, class: c('break') });

  // ------------------------------------------------------------------------------------------------- facts ----
  const NAME = { schema: 'Fields', fresh: 'Fresh', amount: 'Rows', blanks: 'Blanks', values: 'Values', rules: 'Rules', scope: 'Scope', needs: 'Needs',
    due: 'Due', reconcile: 'Keys', shares: 'Shares', shape: 'Shape', hours: 'Hours', pairs: 'Pairs', classifier: 'Told apart', forest: 'Whole day' };
  const WORD = { held: 'held the day', unusual: 'unusual', passed: 'as usual', notRun: 'could not run' };
  const KIND = { written: 'written rule', learned: 'learned test' };
  const ICON = { held: 's-paused', unusual: 's-unusual', passed: 's-normal', notRun: 's-notjudged' };
  const RANK = { held: 3, unusual: 2, notRun: 1, passed: 0 };

  /** Every check of a file (or the learned tests of a step) on a day, each in the state it honestly is in. */
  function boardOf(State, id, d, file) {
    let list = null;
    try { list = file ? State.tests(id, d) : (State.learned ? State.learned(id, d) : null); } catch (e) { list = null; }
    if (!list) return [];
    const learned = (file && file.learned) || (!file ? list : []);
    return list.filter((t) => t.state !== 'off' && t.mode !== 'off' && t.state !== 'notArrived').map(function (t) {
      const l = learned.find((x) => x.id === t.id) || {};
      const kind = t.kind || 'learned';
      const numbers = t.numbers || l.numbers || null;
      let st = t.state === 'held' || t.state === 'refused' ? 'held' : t.state === 'unusual' ? 'unusual' : t.state === 'notJudged' ? 'notRun' : 'passed';
      let why = null;
      if (st === 'passed' && kind === 'learned') {
        if (l.why && !(numbers && (known(numbers.auc) || known(numbers.score)))) { st = 'notRun'; why = l.why; }
        else if (file && file.rows === 0) { st = 'notRun'; why = 'the day has no rows'; }
      }
      return { id: t.id, kind, st, raw: t.state, plain: t.plain || l.plain, says: t.says || l.says, said: t.said || l.said || null,
        detail: l.detail || null, numbers, why, spoke: t.spoke, of: t.of, mode: t.mode };
    });
  }
  const toneOf = (st, waitsNow) => (st === 'held' ? (waitsNow ? 'bad' : 'ink') : st === 'unusual' ? 'warn' : 'quiet');

  // ------------------------------------------------------------------------------------------- the models ----
  /** A series over the 28 days before and the day: the rows (with each day's judged band) or the keys missing. */
  function seriesOf(State, file, key) {
    const past = (file.past && file.past.list) || [];
    let list;
    if (key === 'rows') list = past.filter((x) => known(x.rows)).map((x) => ({ d: x.d, label: x.label, v: x.rows, st: x.state, band: x.judged || x.usual || null }));
    else list = past.map(function (x) { let f = null; try { f = State.file(file.id, x.d); } catch (e) { f = null; } const v = f && f.scope ? f.scope.missing : null; return known(v) ? { d: x.d, label: x.label, v, st: x.state, band: null } : null; }).filter(Boolean);
    const v = key === 'rows' ? file.rows : file.scope ? file.scope.missing : null;
    if (list.length < 3 || !known(v)) return null;
    return { key, list, v, d: file.date || file.day, label: file.label, band: key === 'rows' ? ((file.past && file.past.judged) || file.usual || null) : null,
      of: key === 'scope' && file.scope ? file.scope.inScope : null };
  }
  /** The values of a column against their usual shares: those the record marks off, else the furthest from usual. */
  function sharesOf(file, t) {
    const n = t && t.numbers;
    const found = n && n.found ? n.found.filter((f) => known(f.share) && f.usual) : [];
    let rows = [], title = null;
    const column = found.length ? found[0].column : file && file.picture && file.picture.column;
    const col = file && (file.values || []).find((x) => x.column === column) || (file && (file.values || [])[0]);
    if (col) {
      title = col.title;
      const off = col.values.filter((v) => v.off && v.usual);
      const pool = (off.length ? off : col.values.filter((v) => v.usual));
      rows = pool.map((v) => ({ label: v.label, share: v.share, usual: v.usual, n: v.n }));
    }
    if (!rows.length && found.length) { title = found[0].title; rows = found.map((f) => ({ label: f.label, share: f.share, usual: f.usual, n: f.n })); }
    if (!rows.length) return null;
    const far = (r) => { const w = Math.max(r.usual[1] - r.usual[0], .002); return r.share < r.usual[0] ? (r.usual[0] - r.share) / w : r.share > r.usual[1] ? (r.share - r.usual[1]) / w : 0; };
    const order = found.map((f) => String(f.label).toLowerCase());
    const at = (r) => { const i = order.indexOf(String(r.label).toLowerCase()); return i < 0 ? 99 : i; };
    rows.sort((a, b) => at(a) - at(b) || far(b) - far(a) || Math.abs(b.share - (b.usual[0] + b.usual[1]) / 2) - Math.abs(a.share - (a.usual[0] + a.usual[1]) / 2));
    return { title, rows, far };
  }
  function pairOf(file, t) {
    const found = t && t.numbers && t.numbers.found && t.numbers.found.length ? t.numbers.found : null;
    if (!found || !file) return null;
    const lead = found.find((f) => f.kind === 'pair') || found[0];
    const cols = lead.columns;
    const vals = (cc) => { const col = (file.values || []).find((v) => v.column === cc); return col ? col.values.map((v) => ({ value: v.value, label: v.label })) : null; };
    const rowsV = vals(cols[0]), colsV = vals(cols[1]);
    if (!rowsV || !colsV) return null;
    const cells = {};
    found.filter((f) => f.columns[0] === cols[0] && f.columns[1] === cols[1]).forEach((f) => f.cells.forEach((cell) => { cells[String(cell[0]).toLowerCase() + '\u0000' + String(cell[1]).toLowerCase()] = f; }));
    return { lead, rows: rowsV, cols: colsV, cells, titles: lead.titles };
  }
  /** A check's own state on each of the 28 days before (for a check the record gives only a state). */
  function historyOf(State, file, id) {
    const past = (file && file.past && file.past.list) || [];
    return past.map(function (x) {
      let list = null; try { list = State.tests(file.id, x.d); } catch (e) { list = null; }
      const t = list && list.find((y) => y.id === id);
      if (!t) return null;
      const st = t.state === 'held' || t.state === 'refused' ? (x.state === 'decided' ? 'decided' : 'held') : t.state === 'unusual' ? 'unusual' : t.state === 'passed' ? 'passed' : 'notRun';
      return { d: x.d, label: x.label, st };
    }).filter(Boolean);
  }

  // ------------------------------------------------------------------------------------ the small tiles ----
  /** What a tile's track shows: { lo, hi, band, v, out } on the check's own scale, or null where only a state is recorded. */
  function trackOf(State, t, file) {
    const n = t.numbers;
    if (t.id === 'amount' && file && file.past) {
      const past = (file.past.list || []).filter((x) => known(x.rows)).map((x) => x.rows);
      const band = file.past.judged || null;
      if (past.length < 3 || !known(file.rows)) return null;
      const all = past.concat(band || []);
      let lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
      const span = Math.max(hi - lo, 4);
      const out = file.rows < lo - span ? 'lo' : file.rows > hi + span ? 'hi' : null;
      if (!out) { lo = Math.min(lo, file.rows); hi = Math.max(hi, file.rows); }
      const pad = Math.max(hi - lo, 4) * .1;
      return { lo: lo - pad, hi: hi + pad, band, v: file.rows, out };
    }
    if (t.id === 'scope' && file && file.scope && file.scope.inScope) return { lo: 0, hi: file.scope.inScope, band: null, v: file.scope.missing, out: null };
    if (t.id === 'shares' && file) {
      const m = sharesOf(file, t);
      if (!m) return null;
      const r = m.rows[0];
      const lo = Math.min(r.share, r.usual[0]), hi = Math.max(r.share, r.usual[1]), pad = Math.max(hi - lo, .01) * .25;
      return { lo: Math.max(0, lo - pad), hi: Math.min(1, hi + pad), band: r.usual, v: r.share, out: null };
    }
    if (t.id === 'classifier' && n && known(n.auc)) return { lo: .5, hi: 1, band: known(n.floor) && n.floor > .5 ? [.5, n.floor] : null, v: Math.max(.5, n.auc), out: null };
    if (t.id === 'forest' && n && known(n.days) && known(n.higher) && n.days > 0) return { lo: 0, hi: n.days, band: null, v: n.days - n.higher, out: null };
    return null;
  }
  function miniSvg(w, tr, st, tone) {
    const H = 10, y = 5, a = 3, z = w - 3;
    const svg = s('svg', { width: w, height: H, viewBox: `0 0 ${w} ${H}`, class: c('mini'), 'aria-hidden': 'true' });
    const r = st === 'passed' ? 2.4 : 3.5;
    if (!tr || st === 'notRun') { svg.appendChild(mark(st, a + 3, y, r, c('t-' + tone))); return svg; }
    let L = a, R = z;
    if (tr.out === 'lo') L = a + 12; else if (tr.out === 'hi') R = z - 12;
    const x = (v) => L + (v - tr.lo) / ((tr.hi - tr.lo) || 1) * (R - L);
    svg.appendChild(s('line', { x1: L, x2: R, y1: y, y2: y, class: c('mtrack') }));
    svg.appendChild(s('path', { d: `M${L} ${y - 3}V${y + 3}M${R} ${y - 3}V${y + 3}`, class: c('mend') }));
    if (tr.band) { const b0 = x(tr.band[0]), b1 = x(tr.band[1]); svg.appendChild(s('rect', { x: Math.min(b0, b1 - 2), y: y - 3.5, width: Math.max(2, b1 - b0), height: 7, rx: 1.5, class: c('mband') })); }
    let mx;
    if (tr.out === 'lo') { mx = a + 3; svg.appendChild(s('path', { d: `M${L - 6} ${y + 3}l2.5 -6M${L - 3} ${y + 3}l2.5 -6`, class: c('break') })); }
    else if (tr.out === 'hi') { mx = z - 3; svg.appendChild(s('path', { d: `M${R + 1} ${y + 3}l2.5 -6M${R + 4} ${y + 3}l2.5 -6`, class: c('break') })); }
    else mx = Math.max(a + 2, Math.min(z - 2, x(tr.v)));
    svg.appendChild(mark(st, mx, y, r, c('t-' + tone)));
    return svg;
  }
  /** The ordinary day's tile: one tick a file, in the worst state that file's check was in. */
  function ticksSvg(w, states, tone) {
    const H = 8, n = states.length, step = (w - 4) / Math.max(1, n);
    const svg = s('svg', { width: w, height: H, viewBox: `0 0 ${w} ${H}`, class: c('mini'), 'aria-hidden': 'true' });
    states.forEach(function (st, i) {
      const x = 2 + step * i + step / 2;
      if (st === 'passed') svg.appendChild(s('rect', { x: x - Math.min(1, step / 3), y: 1, width: Math.min(2, step * .6), height: 6, rx: .5, class: c('tick') }));
      else if (st === 'notRun') svg.appendChild(s('rect', { x: x - Math.min(1, step / 3), y: 5.5, width: Math.min(2, step * .6), height: 1.5, class: c('tick-off') }));
      else svg.appendChild(mark(st, x, 4, 3.2, c('t-' + (st === 'held' ? tone : 'warn'))));
    });
    return svg;
  }

  // ------------------------------------------------------------------------------------- the large tile ----
  function frame(w, H, label) { return s('svg', { width: w, height: H, viewBox: `0 0 ${w} ${H}`, class: c('svg'), role: 'img', 'aria-label': label }); }
  const nameTag = () => null;   // the check's name is the pressed tile's, under the drawing

  /** Over time: the 28 days and the day; each day's judged band as it stood; a day far out in a lane under a break. */
  function drawTime(m, t, w, H, tone, F) {
    const L = 44, R = 30, T = 6, B = 16;
    const vals = m.list.map((x) => x.v).concat(m.list.flatMap((x) => x.band || [])).concat(m.band || []);
    let lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    const span = Math.max(hi - lo, 4);
    const near = m.v >= lo - span * .8 && m.v <= hi + span * .8;
    if (near) { lo = Math.min(lo, m.v); hi = Math.max(hi, m.v); }
    const pad = Math.max(hi - lo, 4) * .2; lo -= pad; hi += pad;
    if (m.key === 'scope') lo = Math.max(lo, 0);
    const below = !near && m.v < lo, lane = near ? 0 : Math.max(20, Math.round((H - T - B) * .3));
    const pT = T + (!near && !below ? lane : 0), pB = H - B - (below ? lane : 0);
    const y = (v) => pB - (v - lo) / (hi - lo) * (pB - pT);
    const n = m.list.length, step = (w - L - R) / (n + 1), x = (i) => L + (i + .5) * step;
    const unit = m.key === 'rows' ? 'rows' : 'keys missing';
    const svg = frame(w, H, `${NAME[t.id]}, ${KIND[t.kind]}: ${WORD[t.st]}. ${m.label}: ${F.n(m.v)} ${unit}` + (m.band ? `; a day like it has ${F.range(Math.round(m.band[0]), Math.round(m.band[1]))}` : '') + `. The ${n} days before ran ${F.range(Math.min.apply(null, m.list.map((d) => d.v)), Math.max.apply(null, m.list.map((d) => d.v)))}.`);
    nameTag(svg, t);
    let top = '', bot = '';
    m.list.forEach((dd, i) => { const b = dd.band; if (!b) return; const a = x(i) - step / 2, z = x(i) + step / 2; top += `${top ? 'L' : 'M'}${a} ${y(b[1])}L${z} ${y(b[1])}`; bot = `L${z} ${y(b[0])}L${a} ${y(b[0])}` + bot; });
    if (m.band && near) { const a = x(n) - step / 2, z = x(n) + step / 2; top += `L${a} ${y(m.band[1])}L${z} ${y(m.band[1])}`; bot = `L${z} ${y(m.band[0])}L${a} ${y(m.band[0])}` + bot; }
    if (top) svg.appendChild(titled(s('path', { d: top + bot + 'Z', class: c('band') }), 'The range each day was judged by'));
    const tk = ticks(lo, hi, Math.max(2, Math.floor((pB - pT) / 34)));
    tk.list.forEach((v) => {
      if (y(v) < pT - 1 || y(v) > pB + 1) return;
      svg.appendChild(s('line', { x1: L - 4, x2: w - R + 6, y1: y(v), y2: y(v), class: c('grid') }));
      svg.appendChild(txt(L - 8, y(v) + 4, F.n(v), c('ax'), { 'text-anchor': 'end' }));
    });

    svg.appendChild(s('path', { d: m.list.map((dd, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(dd.v).toFixed(1)).join(''), class: c('line') }));
    m.list.forEach((dd, i) => {
      const st = dd.st === 'held' || dd.st === 'refused' ? 'held' : dd.st === 'unusual' ? 'unusual' : dd.st === 'decided' ? 'decided' : 'fine';
      svg.appendChild(titled(mark(st === 'fine' ? 'passed' : st, x(i), y(dd.v), st === 'fine' ? 3 : 3.8, st === 'fine' ? c('dot') : null), `${dd.label}: ${F.n(dd.v)}`));
    });
    const tx = x(n), st = t.st;
    if (near) {
      svg.appendChild(titled(dayMark(tx, y(m.v), st, tone), `${m.label}: ${F.n(m.v)}`));
      svg.appendChild(txt(tx + 13, y(m.v) + 4, F.n(m.v), c('val') + ' ' + c('t-' + tone)));
    } else {
      const ly = below ? H - B - lane / 2 + 1 : T + lane / 2;
      const by = below ? pB + 7 : pT - 7;
      svg.appendChild(s('line', { x1: L - 4, x2: w - R + 6, y1: by, y2: by, class: c('cut') }));
      svg.appendChild(breakMark(L - 4, by));
      svg.appendChild(titled(dayMark(tx, ly, st, tone), `${m.label}: ${F.n(m.v)}`));
      svg.appendChild(txt(L - 8, ly + 4, F.n(m.v), c('val') + ' ' + c('t-' + tone), { 'text-anchor': 'end' }));
      svg.appendChild(s('line', { x1: L, x2: tx - 12, y1: ly, y2: ly, class: c('lead') + ' ' + c('t-' + tone) }));
    }
    svg.appendChild(txt(x(0), H - 3, F.dayShort(m.list[0].d), c('ax'), { 'text-anchor': 'start' }));
    svg.appendChild(txt(Math.min(w, tx + 12), H - 3, F.dayShort(m.d), c('ax') + ' ' + c('ax-strong'), { 'text-anchor': 'end' }));
    if (m.band) {
      const bt = F.range(Math.round(m.band[0]), Math.round(m.band[1])), bx = Math.min(w, tx + 12) - 62;
      svg.appendChild(titled(txt(bx, H - 3, bt, c('ax') + ' ' + c('ax-band'), { 'text-anchor': 'end' }), 'The range a day like it has'));
      svg.appendChild(s('rect', { x: bx - bt.length * 7.3 - 18, y: H - 12, width: 12, height: 9, rx: 2, class: c('band-strong') }));
    }
    return svg;
  }

  /** Spread: the 28 days stacked by count, a dot a day; the judged band; the day where it falls, or beyond a break. */
  function drawSpread(m, t, w, H, tone, F) {
    const L = 8, R = 8, B = 22, T = 6;
    const vals = m.list.map((d) => d.v);
    let lo = Math.min.apply(null, vals.concat(m.band || [])), hi = Math.max.apply(null, vals.concat(m.band || []));
    const span = Math.max(hi - lo, 4);
    const near = m.v >= lo - span * .8 && m.v <= hi + span * .8;
    if (near) { lo = Math.min(lo, m.v); hi = Math.max(hi, m.v); }
    const pad = Math.max(hi - lo, 4) * .1; lo -= pad; hi += pad;
    const left = !near && m.v < lo, lane = near ? 0 : 64;
    const a = L + (left ? lane : 0), z = w - R - (!near && !left ? lane : 0);
    const x = (v) => a + (v - lo) / (hi - lo) * (z - a), base = H - B;
    const svg = frame(w, H, `${NAME[t.id]}: the ${m.list.length} days before stacked by count, a dot a day; ${m.label} ${F.n(m.v)}.`);
    nameTag(svg, t);
    if (m.band) svg.appendChild(titled(s('rect', { x: x(m.band[0]), width: Math.max(2, x(m.band[1]) - x(m.band[0])), y: T, height: base - T, class: c('band') }), 'The range the day was judged by'));
    const piles = {}, room = base - T - 4;
    m.list.forEach((dd) => { const k = Math.round(dd.v); piles[k] = (piles[k] || 0) + 1; });
    const most = Math.max.apply(null, Object.values(piles));
    const r = Math.max(2.4, Math.min(4.2, (room / most - 1.5) / 2)), gap = 2 * r + 1.5;
    const done = {};
    m.list.forEach((dd) => {
      const k = Math.round(dd.v); done[k] = (done[k] || 0) + 1;
      const st = dd.st === 'held' || dd.st === 'refused' ? 'held' : dd.st === 'unusual' ? 'unusual' : dd.st === 'decided' ? 'decided' : 'passed';
      svg.appendChild(titled(mark(st, x(k), base - r - 1 - (done[k] - 1) * gap, r, st === 'passed' ? c('dot') : null), `${dd.label}: ${F.n(dd.v)}`));
    });
    svg.appendChild(s('line', { x1: a, x2: z, y1: base, y2: base, class: c('axis') }));
    const tk = ticks(lo, hi, Math.max(3, Math.floor((z - a) / 70)));
    tk.list.forEach((v) => { svg.appendChild(s('line', { x1: x(v), x2: x(v), y1: base, y2: base + 4, class: c('axis') })); svg.appendChild(txt(x(v), base + 16, F.n(v), c('ax'), { 'text-anchor': 'middle' })); });
    if (most > 1) { const k = +Object.keys(piles).find((q) => piles[q] === most); svg.appendChild(txt(x(k), base - r - (most - 1) * gap - r - 5, String(most), c('ax'), { 'text-anchor': 'middle' })); }
    if (near) svg.appendChild(titled(dayMark(x(m.v), base - 12, t.st, tone), `${m.label}: ${F.n(m.v)}`));
    else {
      const tx = left ? L + 12 : w - R - 12;
      svg.appendChild(s('line', { x1: left ? L : z, x2: left ? a : w - R, y1: base, y2: base, class: c('cut') }));
      svg.appendChild(breakMark(left ? a - 10 : z + 10, base));
      svg.appendChild(titled(dayMark(tx, base - 14, t.st, tone), `${m.label}: ${F.n(m.v)}`));
      svg.appendChild(txt(tx, base + 16, F.n(m.v), c('val') + ' ' + c('t-' + tone), { 'text-anchor': left ? 'start' : 'end' }));
    }
    return svg;
  }

  /** Shares: each value on its own usual band; the gap from the band's nearer edge to the day, the day's share at the right. */
  function drawShares(m, t, w, H, tone, F) {
    const show = m.rows.slice(0, Math.max(1, Math.min(4, Math.floor((H - 34) / 18))));
    const lab = Math.min(120, Math.round(w * .28)), L = lab + 10, R = 52, T = 16, B = 18;
    const laneH = (H - T - B) / show.length;
    const all = show.flatMap((r) => [r.share, r.usual[0], r.usual[1]]);
    let lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
    const span = Math.max(hi - lo, .01);
    lo = Math.max(0, lo - span * .12); hi = Math.min(1, hi + span * .12);
    const tk = ticks(lo, hi, 4);
    lo = Math.max(0, Math.floor(lo / tk.step + 1e-9) * tk.step); hi = Math.min(1, Math.ceil(hi / tk.step - 1e-9) * tk.step);
    const x = (v) => L + (v - lo) / ((hi - lo) || 1) * (w - L - R);
    const svg = frame(w, H, `${NAME[t.id]}, ${KIND[t.kind]}: ${WORD[t.st]}. ` + show.map((r) => `${r.label}: ${F.pct(r.share)} of rows, usually ${F.pctRange(r.usual[0], r.usual[1])}`).join('; ') + '.');
    nameTag(svg, t);
    if (m.title) svg.appendChild(txt(w - R, 11, m.title, c('cap'), { 'text-anchor': 'end' }));
    ticks(lo, hi, 4).list.forEach((v) => {
      svg.appendChild(s('line', { x1: x(v), x2: x(v), y1: T - 2, y2: H - B + 2, class: c('grid') }));
      svg.appendChild(txt(x(v), H - 3, F.pct(v, tk.step < .01 ? 1 : 0), c('ax'), { 'text-anchor': 'middle' }));
    });
    if (lo > 0) svg.appendChild(breakMark(L - 24, H - 8));
    show.forEach((r, i) => {
      const cy = T + laneH * i + laneH / 2, off = m.far(r) > 0;
      const name = r.label.length > 16 ? r.label.slice(0, 15) + '…' : r.label;
      svg.appendChild(titled(txt(lab, cy + 4, name, c('lab'), { 'text-anchor': 'end' }), r.label));
      svg.appendChild(s('line', { x1: L, x2: w - R, y1: cy, y2: cy, class: c('track') }));
      const a = x(r.usual[0]), b = x(r.usual[1]);
      svg.appendChild(s('rect', { x: Math.min(a, b - 3), y: cy - 7, width: Math.max(3, b - a), height: 14, rx: 3, class: c('band-strong') }));
      const dx = x(r.share), tn = off ? tone : 'quiet';
      if (off) { const edge = r.share < r.usual[0] ? a : b; svg.appendChild(s('line', { x1: edge, x2: dx, y1: cy, y2: cy, class: c('gap') + ' ' + c('t-' + tn) })); }
      const msg = `${r.label}: ${F.pct(r.share)}, usually ${F.pctRange(r.usual[0], r.usual[1])}`;
      if (off) svg.appendChild(titled(dayMark(dx, cy, t.st === 'passed' ? 'passed' : t.st, tn), msg));
      else svg.appendChild(titled(mark('passed', dx, cy, 3.4, c('dot')), msg));
      svg.appendChild(txt(w - R + 8, cy + 4, F.pct(r.share), c('val') + ' ' + c('t-' + tn)));
    });
    return svg;
  }

  /** Pairs: the two columns' values as a grid; the cells the test counted hold their rows, the new pair ringed. */
  function drawPairs(m, t, w, H, tone, F) {
    const cols = m.cols.slice(0, 5), rows = m.rows.slice(0, 4);
    const lab = Math.min(104, Math.round(w * .25)), T = 34, rowH = Math.max(18, Math.min(34, (H - T - 2) / rows.length));
    const cw = (w - lab - 4) / cols.length;
    const svg = frame(w, Math.max(H, T + rowH * rows.length + 2), `${NAME[t.id]}, ${KIND[t.kind]}: ${WORD[t.st]}. ${m.lead.detail || m.lead.said || ''}`);
    nameTag(svg, t);
    svg.appendChild(txt(w, 11, `${m.titles[0]} × ${m.titles[1]}`, c('cap'), { 'text-anchor': 'end' }));
    cols.forEach((cc, j) => svg.appendChild(titled(txt(lab + 4 + cw * j + cw / 2, 28, cc.label.length > 10 ? cc.label.slice(0, 9) + '…' : cc.label, c('lab'), { 'text-anchor': 'middle' }), cc.label)));
    rows.forEach((r, i) => {
      const cy = T + rowH * i;
      svg.appendChild(titled(txt(lab - 6, cy + rowH / 2 + 4, r.label.length > 13 ? r.label.slice(0, 12) + '…' : r.label, c('lab'), { 'text-anchor': 'end' }), r.label));
      cols.forEach((cc, j) => {
        const x0 = lab + 4 + cw * j;
        const f = m.cells[String(r.value).toLowerCase() + '\u0000' + String(cc.value).toLowerCase()];
        if (!f) {
          svg.appendChild(titled(s('rect', { x: x0 + 2, y: cy + 2, width: cw - 4, height: rowH - 4, rx: 4, class: c('cell') }), `${r.label} with ${cc.label}: not counted by the test`));
          svg.appendChild(s('line', { x1: x0 + cw / 2 - 3, x2: x0 + cw / 2 + 3, y1: cy + rowH / 2, y2: cy + rowH / 2, class: c('cell-dash') }));
          return;
        }
        const tn = f.kind === 'pair' ? tone : 'quiet';
        svg.appendChild(titled(s('rect', { x: x0 + 2, y: cy + 2, width: cw - 4, height: rowH - 4, rx: 4, class: c('cell-hit') + ' ' + c('t-' + tn) + (f.kind === 'pair' ? '' : ' ' + c('cell-more')) }), f.detail || f.said));
        svg.appendChild(txt(x0 + cw / 2, cy + rowH / 2 + 4, F.n(f.rows), c('val') + ' ' + c('t-' + tn), { 'text-anchor': 'middle' }));
      });
    });
    return svg;
  }

  /** Told apart: a hundred marks, as many lit as times in 100 the test picks the day's row; the line where a coin stops
   * (50); the marks shuffled labels reach shaded. At the right, what tells the rows apart, longest first, no figures. */
  function drawApart(nb, t, w, H, tone, F) {
    const k = Math.round(nb.auc * 100), fl = known(nb.floor) ? Math.round(nb.floor * 100) : null;
    const tn = t.st === 'passed' ? 'quiet' : t.st === 'held' ? tone : 'warn';
    const T = 4, side = Math.max(56, Math.min(H - T - 2, 160)), cell = side / 10;
    const cols = (nb.columns || []).slice(0, 3);
    const svg = frame(w, Math.max(H, T + side + 2), `${NAME[t.id]}, ${KIND[t.kind]}: ${WORD[t.st]}. Shown a row of the day and a row of a like day, it picks the day's ${k} times in 100; a coin, 50` +
      (fl ? `; shuffled labels reach ${fl}` : '') + `. Against ${F.plural(nb.days, 'like day')}, ${F.n(nb.n)} rows a side.` + (cols.length ? ' What tells them apart: ' + cols.map((x) => `${x.title} (${F.pct(x.share)})`).join(', ') + '.' : ''));
    nameTag(svg, t);
    const gx = 0, gy = T;
    for (let i = 0; i < 100; i++) {
      const r = Math.floor(i / 10), q = i % 10, n = i + 1;
      const cls = n <= k ? (n <= 50 ? c('wf-coin') : fl && n <= fl ? c('wf-floor') : c('wf-lit') + ' ' + c('t-' + tn)) : c('wf-off');
      const inset = n <= k ? 1 : 1.5;
      svg.appendChild(s('rect', { x: gx + q * cell + inset, y: gy + (9 - r) * cell + inset, width: cell - 2 * inset, height: cell - 2 * inset, rx: Math.min(2, cell / 5), class: c('wf') + ' ' + cls }));
    }
    const coinY = gy + 5 * cell;
    svg.appendChild(s('line', { x1: gx - 2, x2: gx + side + 4, y1: coinY, y2: coinY, class: c('coin') }));
    svg.appendChild(txt(gx + side + 7, coinY + 4, '50', c('ax')));
    svg.appendChild(txt(gx + side + 7, gy + 9, '100', c('ax')));
    const tx = gx + side + 44;
    svg.appendChild(txt(tx, gy + 26, String(k), c('num') + ' ' + c('t-' + tn)));
    svg.appendChild(txt(tx + 6 + String(k).length * 19.5, gy + 26, 'in 100', c('cap')));
    if (cols.length && w - tx > 120) {
      const maxS = Math.max.apply(null, cols.map((x) => x.share)) || 1, lab = 72, bw = w - tx - lab - 2;
      cols.forEach((col, i) => {
        const yy = gy + 40 + i * 17;
        if (yy + 12 > T + side + 2) return;
        const said = `${col.title}: ${F.pct(col.share)} of the telling apart`;
        svg.appendChild(titled(txt(tx, yy + 9, col.title.length > 10 ? col.title.slice(0, 9) + '…' : col.title, c('lab')), said));
        svg.appendChild(titled(s('rect', { x: tx + lab, y: yy + 2, width: Math.max(2, bw * col.share / maxS), height: 7, rx: 2, class: c('bar') }), said));
      });
    }
    return svg;
  }

  /** Whole day: the days the test learned from, a bar for each hundredth of score as tall as its days; the line the day
   * had to pass; the day beyond it. Where the record keeps no scores, the day ranked among them. */
  function drawWhole(nb, t, w, H, tone, F) {
    const tn = t.st === 'passed' ? 'quiet' : t.st === 'held' ? tone : 'warn';
    const label = `${NAME[t.id]}, ${KIND[t.kind]}: ${WORD[t.st]}. The day's score ${nb.score} against ${F.plural(nb.days, 'day')} before; ${nb.higher} of them as high or higher; it must pass ${nb.cut}.`;
    const scores = (nb.scores || []).filter(known);
    const top = (nb.top || []).slice(0, H >= 150 ? 3 : H >= 110 ? 2 : 0);
    if (!scores.length) {
      const svg = frame(w, H, label);
      nameTag(svg, t);
      const L = 4, R = w - 4, y = Math.round(H / 2), x = (v) => L + v / nb.days * (R - L);
      svg.appendChild(s('rect', { x: L, y: y - 5, width: R - L, height: 10, rx: 5, class: c('scale') }));
      if (nb.higher > 0) svg.appendChild(titled(s('rect', { x: x(nb.days - nb.higher), y: y - 5, width: x(nb.days) - x(nb.days - nb.higher), height: 10, rx: 5, class: c('band-strong') }), `${nb.higher} days scored as high or higher`));
      svg.appendChild(titled(dayMark(x(nb.days - nb.higher), y, t.st, tn), 'This day'));
      svg.appendChild(txt(L, y + 24, '0', c('ax')));
      svg.appendChild(txt(R, y + 24, F.n(nb.days), c('ax'), { 'text-anchor': 'end' }));
      if (nb.higher > 0) svg.appendChild(txt(R, y - 12, F.n(nb.higher) + ' higher', c('ax'), { 'text-anchor': 'end' }));
      return svg;
    }
    const barsH = top.length ? 8 + top.length * 18 : 0;
    const stripH = Math.max(34, H - 22 - 18 - barsH), T = 18, base = T + stripH;
    const svg = frame(w, Math.max(H, base + 18 + barsH), label);
    nameTag(svg, t);
    const vals = scores.concat([nb.score, nb.cut].filter(known));
    let lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    const pad = (hi - lo) * .05 || .02; lo -= pad; hi += pad;
    const x = (v) => 2 + (v - lo) / (hi - lo) * (w - 4);
    const bins = {}, bw = Math.max(2, x(lo + .01) - x(lo) - 1.5);
    scores.forEach((v) => { const q = Math.round(v * 100); bins[q] = (bins[q] || 0) + 1; });
    const maxB = Math.max.apply(null, Object.values(bins));
    Object.keys(bins).forEach((q) => { const hh = Math.max(1.5, bins[q] / maxB * (stripH - 14)); svg.appendChild(titled(s('rect', { x: x(q / 100) - bw / 2, y: base - hh, width: bw, height: hh, rx: 1, class: c('bar') }), `${F.plural(bins[q], 'day')} scored ${(q / 100).toFixed(2)}`)); });
    svg.appendChild(s('line', { x1: 2, x2: w - 2, y1: base, y2: base, class: c('axis') }));
    if (known(nb.cut)) { const cx = x(nb.cut); svg.appendChild(s('line', { x1: cx, x2: cx, y1: T + 6, y2: base + 3, class: c('hold') })); }
    const tx = x(nb.score);
    svg.appendChild(titled(dayMark(tx, T + 14, t.st, tn), `This day: ${nb.score}`));
    svg.appendChild(s('line', { x1: tx, x2: tx, y1: T + 25, y2: base, class: c('lead') + ' ' + c('t-' + tn) }));
    svg.appendChild(txt(2, base + 14, lo.toFixed(2), c('ax')));
    svg.appendChild(txt(w - 2, base + 14, hi.toFixed(2), c('ax'), { 'text-anchor': 'end' }));
    svg.appendChild(txt(tx - 14, T + 18, F.n(nb.days) + ' days', c('ax'), { 'text-anchor': 'end' }));
    if (top.length) {
      const y0 = base + 20, maxC = Math.max.apply(null, top.map((q) => q.credit)) || 1, lab = Math.round(w * .5);
      top.forEach((q, i) => {
        const yy = y0 + i * 18;
        const name = (q.titles || q.columns || [q.name]).join(' × ');
        svg.appendChild(titled(txt(2, yy + 9, name, c('lab')), q.said));
        svg.appendChild(titled(s('rect', { x: lab, y: yy + 2, width: Math.max(2, (w - lab - 2) * q.credit / maxC), height: 7, rx: 2, class: c('bar') }), q.said));
      });
    }
    return svg;
  }

  /** A check the record gives only a state: its state on each of the 28 days before and on the day. */
  function drawHistory(hist, t, d, w, H, tone, F) {
    const L = 2, R = 2, T = 24, n = hist.length;
    const step = (w - L - R) / (n + 1), r = Math.max(3, Math.min(5, step * .32));
    const yy = T + Math.max(14, (H - T - 18) / 2);
    const spoke = hist.filter((x) => x.st !== 'passed' && x.st !== 'notRun').length;
    const svg = frame(w, H, `${NAME[t.id]}, ${KIND[t.kind]}: ${WORD[t.st]} on ${F.dayShort(d)}` + (t.why ? ` (${t.why})` : '') + `. It spoke on ${spoke} of the ${n} days before.` + (t.said ? ' ' + end(upper(t.said)) : ''));
    nameTag(svg, t);
    svg.appendChild(s('line', { x1: L, x2: w - R, y1: yy, y2: yy, class: c('track') }));
    hist.forEach((hd, i) => svg.appendChild(titled(mark(hd.st, L + (i + .5) * step, yy, hd.st === 'passed' ? r * .7 : r, hd.st === 'passed' ? c('dot') : null), `${hd.label}: ${WORD[hd.st] || hd.st}`)));
    svg.appendChild(titled(dayMark(L + (n + .5) * step, yy, t.st, toneOf(t.st, tone === 'bad')), F.dayShort(d)));
    if (n) svg.appendChild(txt(L, H - 3, F.dayShort(hist[0].d), c('ax')));
    svg.appendChild(txt(w - R, H - 3, F.dayShort(d), c('ax') + ' ' + c('ax-strong'), { 'text-anchor': 'end' }));
    if (spoke) svg.appendChild(txt(w - R, 11, `${spoke} of ${n}`, c('ax'), { 'text-anchor': 'end' }));
    return svg;
  }

  // ------------------------------------------------------------------------------------ words, on demand ----
  function sentenceOf(t, file, F) {
    const bits = [`${NAME[t.id]}, ${KIND[t.kind]}: ${WORD[t.st]}.`];
    if (t.why) bits.push(upper(end(t.why)));
    if (t.said) bits.push(upper(end(t.said)));
    if (t.detail) bits.push(upper(end(t.detail)));
    const n = t.numbers;
    if (t.id === 'amount' && file && known(file.rows)) bits.push(`${F.n(file.rows)} rows` + (file.past && file.past.judged ? `; a day like it has ${F.range(Math.round(file.past.judged[0]), Math.round(file.past.judged[1]))}.` : '.'));
    if (t.id === 'scope' && file && file.scope) bits.push(`${F.n(file.scope.missing)} of ${F.n(file.scope.inScope)} in scope missing.`);
    if (t.id === 'classifier' && n && known(n.auc)) bits.push(`Picks the day's rows ${Math.round(n.auc * 100)} times in 100; a coin, 50; shuffled labels, ${Math.round((n.floor || .5) * 100)}.`);
    if (t.id === 'forest' && n && known(n.score)) bits.push(n.higher === 0 ? `Less like the days before than all ${F.n(n.days)} of them.` : `${F.n(n.higher)} of the ${F.n(n.days)} days before scored as high or higher.`);
    if (!t.said && t.plain) bits.push(upper(end(t.plain)));
    return bits.join(' ');
  }

  // ---------------------------------------------------------------------------------------- the board ----
  function board(ctx, list, opts) {
    const h = ctx.h;
    const groups = [['written', 'Written rules'], ['learned', 'Learned tests']].map(function (g) {
      const mine = list.filter((t) => t.kind === g[0]);
      if (!mine.length) return null;
      const grid = h('div.' + c('tiles'), { 'data-n': mine.length });
      mine.forEach((t) => grid.appendChild(opts.tile(t)));
      return h('div.' + c('g'), { 'data-g': g[0] }, h('p.' + c('gl'), null, h('span', null, g[1]), h('span.' + c('gn') + '.num', null, String(mine.length))), grid);
    }).filter(Boolean);
    return h('div.' + c('board'), null, groups);
  }
  /** Draws every tile's picture at the tile's width, once the board has one. */
  function drawTiles(boardEl, pics) {
    let last = 0;
    const go = () => {
      const w = Math.round(boardEl.clientWidth);
      if (!w || w === last) return;
      last = w;
      pics.forEach((p) => { const pw = Math.max(20, Math.round(p.host.clientWidth)); p.host.replaceChildren(p.draw(pw)); });
    };
    if (root.ResizeObserver) new root.ResizeObserver(go).observe(boardEl);
    root.requestAnimationFrame(go);
  }

  // ======================================================================================== the part: Why ====
  P.why = function (ctx) {
    const { h, State, Kit, App } = ctx;
    const F = App.fmt;
    const cause = ctx.cause;
    if (!cause || !cause.record) return null;
    const rec = cause.record, file = cause.file, output = cause.output, d = ctx.date;
    const id = rec.id || rec.file;
    const list = boardOf(State, id, d, file);
    if (!list.length) return null;
    const found = ((file && file.found) || (output && output.found) || []).find((x) => x.of === id) || null;
    const leadId = (found && found.numbers && found.numbers.cause && found.numbers.cause.check) || (found && found.checks && found.checks[0]) || null;
    const spoke = list.filter((t) => t.st === 'held' || t.st === 'unusual').sort((a, b) => (a.id === leadId ? -1 : b.id === leadId ? 1 : RANK[b.st] - RANK[a.st]));
    const key = d + '|' + id;
    if (!picked[key] || !list.some((t) => t.id === picked[key])) picked[key] = (spoke[0] || list.find((t) => t.id === leadId) || list[0]).id;
    const dayTone = ctx.waitsNow ? 'bad' : (found && found.level === 'unusual') ? 'warn' : 'ink';
    let view = store() === 'spread' ? 'spread' : 'time';

    const wrap = h('div.' + X);
    const link = h('button.ov-where.' + c('where'), { type: 'button', 'data-act': 'hold-cause', 'aria-label': 'Open ' + rec.name + (cause.flowName ? ', in ' + cause.flowName : ''), onclick: () => App.openPanel(rec.subject) },
      Kit.icon(file ? 's-file' : rec.kind === 'step' ? 's-step' : 's-output', { size: 14 }), h('b', null, rec.name), cause.flowName ? h('span', null, cause.flowName) : null, Kit.icon('chevron-right', { size: 14, cls: 'ov-go' }));
    const switchEl = h('div.' + c('switch'), { role: 'group', 'aria-label': 'How to draw the rows' });
    const big = h('div.' + c('big'));
    const tiles = {};
    const head = h('div.' + c('head'), null, link, switchEl);

    function modelFor(t) {
      if ((t.id === 'amount') && file) { const m = seriesOf(State, file, 'rows'); if (m) return { draw: (w, H, tone) => (view === 'spread' ? drawSpread : drawTime)(m, t, w, H, tone, F), flip: true }; }
      if (t.id === 'scope' && file && file.scope) { const m = seriesOf(State, file, 'scope'); if (m) return { draw: (w, H, tone) => drawTime(m, t, w, H, tone, F) }; }
      if (t.id === 'shares') { const m = sharesOf(file, t); if (m) return { draw: (w, H, tone) => drawShares(m, t, w, H, tone, F) }; }
      if (t.id === 'pairs') { const m = pairOf(file, t); if (m) return { draw: (w, H, tone) => drawPairs(m, t, w, H, tone, F) }; }
      if (t.id === 'classifier' && t.numbers && known(t.numbers.auc) && t.st !== 'notRun') return { draw: (w, H, tone) => drawApart(t.numbers, t, w, H, tone, F) };
      if (t.id === 'forest' && t.numbers && known(t.numbers.score) && t.st !== 'notRun') return { draw: (w, H, tone) => drawWhole(t.numbers, t, w, H, tone, F) };
      if (file) { const hist = historyOf(State, file, t.id); return { draw: (w, H, tone) => drawHistory(hist, t, d, w, H, tone, F) }; }
      return { draw: (w, H, tone) => drawHistory([], t, d, w, H, tone, F) };
    }

    function redraw() {
      const t = list.find((x) => x.id === picked[key]) || list[0];
      const m = modelFor(t);
      switchEl.replaceChildren.apply(switchEl, m.flip ? [['time', 'Over time'], ['spread', 'Spread']].map(([v, label]) => h('button.' + c('seg'), { type: 'button', 'data-act': 'why-view-' + v, 'aria-pressed': String(view === v),
        onclick: () => { view = v; store(v); redraw(); } }, label)) : []);
      const tone = t.st === 'held' ? (ctx.waitsNow ? 'bad' : 'ink') : t.st === 'unusual' ? 'warn' : dayTone === 'bad' && t.st !== 'passed' ? 'bad' : 'quiet';
      const fig = h('div.' + c('fig'), { 'data-check': t.id, 'data-state': t.st });
      big.replaceChildren(head, fig);
      big.setAttribute('data-state', t.st);
      big.title = sentenceOf(t, file, F);
      sized(fig, (w, grow) => m.draw(w, 72 + grow, tone));
      Object.keys(tiles).forEach((k) => tiles[k].setAttribute('aria-pressed', String(k === t.id)));
    }

    const pics = [];
    const boardEl = board(ctx, list, {
      tile: function (t) {
        const tone = toneOf(t.st, ctx.waitsNow);
        const host = h('span.' + c('pic'));
        const tr = trackOf(State, t, file);
        pics.push({ host, draw: (w) => miniSvg(w, tr, t.st, tone) });
        const said = sentenceOf(t, file, F);
        const b = h('button.' + c('t'), { type: 'button', 'data-act': 'why-test-' + t.id, 'data-state': t.st, 'data-tone': tone, 'aria-pressed': 'false', 'aria-label': said + ' Draw it large.', title: said,
          onclick: () => { picked[key] = t.id; redraw(); } }, host, h('span.' + c('n'), null, NAME[t.id] || t.plain));
        tiles[t.id] = b;
        return b;
      },
    });
    drawTiles(boardEl, pics);
    redraw();
    App.add(wrap, big, boardEl);
    return wrap;
  };

  // ============================================================================ the part: an ordinary day ====
  P.extra = function (ctx) {
    if (ctx.cause) return null;
    const { h, State } = ctx;
    const day = ctx.day;
    if (!day || !day.ticks || !day.ticks.length) return null;
    const per = [];
    day.ticks.forEach(function (tk) {
      let f = null; try { f = State.file(tk.id, day.d); } catch (e) { f = null; }
      if (!f) return;
      const list = boardOf(State, tk.id, day.d, f);
      if (list.length) per.push({ id: tk.id, name: f.name, list });
    });
    if (!per.length) return null;
    const ids = [];
    per.forEach((p) => p.list.forEach((t) => { if (!ids.some((x) => x.id === t.id)) ids.push({ id: t.id, kind: t.kind, plain: t.plain }); }));
    const all = ids.map(function (x) {
      const states = per.map((p) => { const t = p.list.find((q) => q.id === x.id); return t ? t.st : null; }).filter(Boolean);
      const st = states.reduce((a, b) => (RANK[b] > RANK[a] ? b : a), 'passed');
      return Object.assign({}, x, { st, states, files: per.filter((p) => p.list.some((q) => q.id === x.id)).length,
        off: per.filter((p) => { const t = p.list.find((q) => q.id === x.id); return t && t.st !== 'passed' && t.st !== 'notRun'; }).map((p) => p.name),
        notRun: states.filter((q) => q === 'notRun').length });
    });
    const F = ctx.App.fmt;
    const pics = [];
    const boardEl = board(ctx, all, {
      tile: function (t) {
        const tone = toneOf(t.st, ctx.waitsNow);
        const host = h('span.' + c('pic'));
        pics.push({ host, draw: (w) => ticksSvg(w, t.states, tone) });
        const said = `${NAME[t.id] || t.plain}, ${KIND[t.kind]}: ` + (t.off.length ? `${WORD[t.st]} on ${F.list(t.off)}` : `as usual on ${F.plural(t.files - t.notRun, 'file')}`) +
          (t.notRun ? `; could not run on ${t.notRun}` : '') + `. A tick a file, ${F.n(t.files)} in all.` + (t.plain ? ' ' + upper(end(t.plain)) : '');
        return h('span.' + c('t') + '.' + c('t-still'), { role: 'img', 'data-state': t.st, 'data-tone': tone, 'aria-label': said, title: said }, host, h('span.' + c('n'), { 'aria-hidden': 'true' }, NAME[t.id] || t.plain));
      },
    });
    drawTiles(boardEl, pics);
    return h('div.' + X + '.' + c('ord'), null, boardEl);
  };
})(window);
