/*
 * why-annotated: the Why section as a picture that points at the odd thing; the words are labels and numbers.
 *
 * Started from the page's own Why (js/parts/why.js) and changed so that every sentence is drawn instead:
 *   amount      the 28 days before on the band each was judged by; the day ringed, its number at the point, the fall
 *               from the band drawn as a dropped line and numbered. "Over time | Spread" flips to a histogram on round
 *               bins with the day's bar apart, ringed.
 *   share       each value that moved: its usual band with both ends labelled, the day's dot ringed, the gap drawn and
 *               numbered in points. Every lane on the same scale (points per pixel), each its own window, its break
 *               drawn where the window does not start at 0. A learned test that held the day though it only warns:
 *               the share of rows it moved, a bar against the line it holds from.
 *   pair        the grid of the two columns' values; the cells the test counted hold their count (and what was
 *               expected, small), the surprising ones lit; a dash where the test did not count.
 *   rows apart  a hundred marks, as many lit as times in a hundred the rows were told apart, a line at fifty (a coin);
 *               what tells them apart as ranked bars; the like days as dots (their dates in a title).
 *   whole day   the earlier days' scores as a histogram, the day beyond them, the gap bracketed ("past all 194").
 *   scope       the keys in scope as a bar, the missing part lit and numbered.
 *   one per key the keys and the rows as two bars, the rows beyond one a key lit and numbered.
 * Under the picture the fifteen checks, always in view: WRITTEN RULES and LEARNED TESTS, a mark a check whose shape is
 * its state (a dim tick as usual, a triangle unusual, a pause sign held, a hollow ring could not run); the one drawn
 * is ringed in cerulean; pressing a mark draws that check. An ordinary day (the `extra` part): the strip alone, each
 * mark the worst over the day's files; pressing one shows a mark a file.
 * The pictures grow into the panel's spare height (measured, then drawn again), and shrink where the panel would scroll.
 * Every sentence taken off the screen is in the picture's accessible name and title.
 *
 * Hooks: data-act = hold-cause (the file), why-view-time, why-view-spread, why-check-<id> (a mark of the strip).
 * Everything drawn comes from State (STATE.md); nothing is typed in.
 */
(function (root) {
  'use strict';
  const doc = root.document;
  const P = root.OverviewParts = root.OverviewParts || {};
  const NS = 'http://www.w3.org/2000/svg';
  const VIEW_KEY = 'three-jobs:try:why-annotated.view';
  const X = 'wa';
  const MINUS = '−', DASH = '–';

  // ------------------------------------------------------------------------------------------------ helpers ----
  const known = (x) => x !== null && x !== undefined && !Number.isNaN(x);
  function s(tag, attrs, kids) {
    const el = doc.createElementNS(NS, tag);
    if (attrs) Object.keys(attrs).forEach((k) => { if (attrs[k] !== null && attrs[k] !== undefined) el.setAttribute(k, attrs[k]); });
    (kids || []).forEach((k) => { if (k === null || k === undefined) return; el.appendChild(typeof k === 'string' ? doc.createTextNode(k) : k); });
    return el;
  }
  const txt = (x, y, str, cls, more) => s('text', Object.assign({ x, y, class: cls }, more || {}), [str]);
  const titled = (el, t) => { if (t) el.appendChild(s('title', null, [t])); return el; };
  const upper = (t) => (t ? t.charAt(0).toUpperCase() + t.slice(1) : t);
  const end = (t) => (t && !/[.!?]$/.test(t) ? t + '.' : t);
  const signed = (v, f) => (v < 0 ? MINUS : '+') + f(Math.abs(v));
  function store(get, v) {
    try { if (get) return root.localStorage.getItem(VIEW_KEY); root.localStorage.setItem(VIEW_KEY, v); } catch (e) { /* a private window */ }
    return null;
  }
  /** Round numbers between lo and hi, about `want` of them. */
  function ticks(lo, hi, want) {
    const span = hi - lo || Math.abs(hi) || 1;
    const raw = span / Math.max(1, want);
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 5, 10].map((m) => m * mag).find((m) => m >= raw) || mag * 10;
    const out = [];
    for (let v = Math.ceil(lo / step) * step; v <= hi + step * 1e-9; v += step) out.push(+v.toFixed(10));
    return { list: out, step };
  }
  /** The svg of a picture: its accessible name is the sentence the screen no longer says; the title shows it on hover. */
  function svgOf(w, H, label) {
    const el = s('svg', { width: w, height: H, viewBox: `0 0 ${w} ${H}`, class: X + '-svg', role: 'img', 'aria-label': label });
    el.appendChild(s('title', null, [label]));
    return el;
  }

  // ------------------------------------------------------------------------------------------ the panel's room ----
  /** Is the panel a card of fixed height beside the calendar (then a picture may grow into it), or one column? */
  function fixedPanel(sec) {
    const inner = sec && sec.closest('.ov-panel-in');
    if (!inner) return null;
    const cs = root.getComputedStyle(inner);
    return cs.overflowY === 'auto' || cs.overflowY === 'scroll' ? inner : null;
  }
  /** The height a child of the day's face needs: its own, or, where it is stretched to fill, what its content takes. */
  function natural(el) {
    const cs = root.getComputedStyle(el);
    if (cs.display === 'none' || cs.position === 'absolute' || cs.position === 'fixed') return 0;
    const r = el.getBoundingClientRect();
    if (parseFloat(cs.flexGrow) > 0 && el.children.length) {
      let bottom = r.top;
      Array.prototype.forEach.call(el.children, (c) => { const cr = c.getBoundingClientRect(); if (cr.height) bottom = Math.max(bottom, cr.bottom); });
      return bottom - r.top + parseFloat(cs.paddingBottom || 0);
    }
    return r.height;
  }
  /** The spare height of the panel (negative where it would scroll): what a picture may take or must give back. */
  function spare(sec) {
    const inner = fixedPanel(sec);
    if (!inner) return 0;
    const face = sec.closest('.ov-face');
    if (!face) return 0;
    const over = inner.scrollHeight - inner.clientHeight;
    if (over > 1) return -over;
    const act = face.querySelector(':scope > .ov-act');
    const kids = Array.prototype.filter.call(face.children, (c) => c !== act && natural(c) > 0);
    const gap = parseFloat(root.getComputedStyle(face).rowGap) || 0;
    let need = kids.reduce((a, c) => a + natural(c), 0) + gap * Math.max(0, kids.length - 1);
    const fr = face.getBoundingClientRect();
    let have;
    if (act) { need += gap; have = act.getBoundingClientRect().top - fr.top; }
    else {
      const last = face.lastElementChild;
      const mb = last ? parseFloat(root.getComputedStyle(last).marginBottom) || 0 : 0;
      have = inner.getBoundingClientRect().bottom - fr.top - mb;
    }
    return Math.floor(have - need);
  }
  /** Draws once the element has a width; again when its width or the window changes; then grows (or shrinks) by the
   * panel's spare height, a few times at most for one size. `draw(w, extra)` returns the picture. */
  function sized(el, draw, limits) {
    let w = 0, wh = 0, extra = 0, tries = 0;
    const lo = limits ? limits[0] : -40, hi = limits ? limits[1] : 220;
    const paint = () => el.replaceChildren(draw(w, extra));
    const settle = () => {
      if (!el.isConnected || tries > 4) return;
      const sec = el.closest('.ov-sec');
      if (!fixedPanel(sec)) { if (extra !== 0) { extra = 0; paint(); } return; }
      const free = spare(sec);
      const next = Math.max(lo, Math.min(hi, extra + free));
      if (Math.abs(next - extra) < 6 && free >= 0) return;
      tries++;
      extra = next; paint();
      root.requestAnimationFrame(settle);
    };
    const go = () => {
      const nw = Math.round(el.clientWidth), nh = root.innerHeight;
      if (!nw || (nw === w && nh === wh)) return;
      w = nw; wh = nh; tries = 0; extra = 0;
      paint();
      root.requestAnimationFrame(() => root.requestAnimationFrame(settle));
    };
    if (root.ResizeObserver) new root.ResizeObserver(go).observe(el);
    root.addEventListener('resize', go);
    root.requestAnimationFrame(go);
    // the panel's face is swapped in with a short fade and the parts after this one drawn after it: measure again
    [180, 400, 800].forEach((ms) => root.setTimeout(() => { tries = 0; settle(); }, ms));
    return el;
  }

  // ------------------------------------------------------------------------------------------------ marks ----
  /** A day's mark in a series: a dot as usual, a triangle unusual, a pause held, a square decided, a ring not judged. */
  function mark(state, x, y, r, cls) {
    const c = X + '-m ' + X + '-m-' + state + (cls ? ' ' + cls : '');
    if (state === 'unusual') return s('path', { d: `M${x} ${y - r * 1.25}L${x + r * 1.2} ${y + r * .85}L${x - r * 1.2} ${y + r * .85}Z`, class: c });
    if (state === 'held' || state === 'refused') return s('g', { class: c }, [s('rect', { x: x - r, y: y - r, width: r * .75, height: r * 2, rx: .6 }), s('rect', { x: x + r * .25, y: y - r, width: r * .75, height: r * 2, rx: .6 })]);
    if (state === 'decided') return s('rect', { x: x - r * .9, y: y - r * .9, width: r * 1.8, height: r * 1.8, rx: 1, class: c });
    if (state === 'notJudged') return s('circle', { cx: x, cy: y, r: r * .85, class: c + ' ' + X + '-m-hollow' });
    return s('circle', { cx: x, cy: y, r, class: c });
  }
  /** The odd point: a diamond in the day's tone with a ring round it, so the eye goes there first. */
  function odd(x, y, tone, t) {
    const r = 5;
    return titled(s('g', { class: X + '-odd ' + X + '-t-' + tone }, [
      s('circle', { cx: x, cy: y, r: r + 6, class: X + '-ring' }),
      s('path', { d: `M${x} ${y - r}L${x + r} ${y}L${x} ${y + r}L${x - r} ${y}Z`, class: X + '-odd-m' })]), t);
  }
  /** A number placed at the odd point, in its tone. */
  const oddVal = (x, y, str, tone, anchor) => txt(x, y, str, X + '-val ' + X + '-t-' + tone, { 'text-anchor': anchor || 'middle' });
  /** A drawn break: two short slanted strokes. */
  function breakMark(x, y, vertical) {
    const d = vertical ? `M${x - 5} ${y + 2}l10 -4M${x - 5} ${y + 6}l10 -4` : `M${x - 4} ${y + 5}l4 -10M${x + 1} ${y + 5}l4 -10`;
    return s('g', null, [s('path', { d, class: X + '-break-bg' }), s('path', { d, class: X + '-break' })]);
  }
  /** A bracket between two points along one axis, with its ends turned in: the distance drawn. */
  function bracket(x1, y1, x2, y2, tone) {
    const v = x1 === x2;
    const cap = 4;
    const d = v ? `M${x1 - cap} ${y1}h${cap * 2}M${x1} ${y1}V${y2}M${x2 - cap} ${y2}h${cap * 2}`
      : `M${x1} ${y1 - cap}v${cap * 2}M${x1} ${y1}H${x2}M${x2} ${y2 - cap}v${cap * 2}`;
    return s('path', { d, class: X + '-brk ' + X + '-t-' + tone });
  }

  // ------------------------------------------------------------------------------------------------ the facts ----
  /** Short names, at most two words: the label a check has on the strip, in titles and over its picture. */
  const SHORT = { schema: 'Columns', fresh: 'New file', amount: 'Rows', blanks: 'Blanks', values: 'Values', rules: 'Rules', scope: 'Scope',
    needs: 'Needs', due: 'Due dates', reconcile: 'One per key', shares: 'Shares', shape: 'Spread', hours: 'Hours', pairs: 'Pairs',
    forest: 'Whole day', classifier: 'Rows apart' };
  const STATE_WORD = { held: 'held the day', unusual: 'unusual', passed: 'as usual', notRun: 'could not run', notJudged: 'not judged' };
  const RANK = { held: 4, refused: 4, unusual: 3, passed: 1, notRun: 0, notJudged: 0 };

  /** Every check of the cause on the day, each in the state it honestly is: a learned test that says why it could not
   * judge is "could not run", whatever its state word. Off checks are left out. */
  function checksOf(State, id, file, d) {
    let list = null;
    try { list = file ? State.tests(id, d) : (State.learned ? State.learned(id, d) : null); } catch (e) { list = null; }
    if (!list) return [];
    const learned = file ? (file.learned || []) : list;
    const own = file ? (file.checks || []) : [];
    return list.map(function (t) {
      const l = learned.find((x) => x.id === t.id);
      const c = own.find((x) => x.id === t.id);
      const why = l && l.why && !l.numbers && t.state !== 'held' && t.state !== 'unusual' ? l.why : null;
      return Object.assign({}, t, { kind: t.kind || 'learned', state: why ? 'notRun' : t.state, why, numbers: (l && l.numbers) || t.numbers || null,
        said: t.said || (l && l.said) || null, detail: (l && l.detail) || null, moved: c && c.overruled ? c.moved : null, overruled: !!(c && c.overruled),
        heldWhy: c && c.overruled ? c.why : null });
    }).filter((t) => t.state !== 'off' && t.mode !== 'off');
  }
  function findingOf(c, file, output) {
    const list = (file && file.found) || (output && output.found) || [];
    return list.find((x) => x.of === c.id) || list[0] || null;
  }
  /** The finding's own number for a check: the cause's, or one of its `also`. */
  function partOf(finding, id) {
    const n = finding && finding.numbers;
    if (!n) return null;
    if (n.cause && n.cause.check === id) return n.cause;
    return (n.also || []).find((a) => a.check === id) || null;
  }
  const nameOf = (t) => SHORT[t.id] || upper(t.plain || t.id);
  const kindWord = (t) => (t.kind === 'written' ? 'written rule' : 'learned test');

  // ===================================================================================================== AMOUNT ====
  function amountModel(file) {
    const past = file.past || {};
    const list = (past.list || []).filter((x) => known(x.rows));
    if (list.length < 3 || !known(file.rows)) return null;
    const judged = past.judged || (file.judged && file.judged.usual) || file.usual || null;
    return { list, rows: file.rows, d: file.date || file.day, label: file.label, judged, likeMeans: past.likeMeans || null,
      noun: file.noun || { one: 'row', many: 'rows' }, said: file.said };
  }
  /** How far the day is from its band: negative below, positive above, 0 inside. */
  const fallOf = (m) => (!m.judged ? 0 : m.rows < m.judged[0] ? m.rows - m.judged[0] : m.rows > m.judged[1] ? m.rows - m.judged[1] : 0);
  function amountSaid(m, Fmt) {
    const f = fallOf(m);
    const band = m.judged ? `the usual band ${Fmt.range(m.judged[0], m.judged[1])}` : null;
    return `${m.label}: ${Fmt.n(m.rows)} ${m.rows === 1 ? m.noun.one : m.noun.many}` + (f && band ? `, ${Fmt.n(Math.abs(f))} ${f < 0 ? 'below' : 'above'} ${band}` : band ? `, inside ${band}` : '') +
      (m.said ? `; ${m.said.split(' · ').slice(1).join(' ')}` : '') + (m.likeMeans ? `. The band is learned from ${m.likeMeans.charAt(0).toLowerCase() + m.likeMeans.slice(1)}` : '') + '.';
  }

  function drawTime(m, w, extra, tone, Fmt) {
    const H = Math.max(104, 132 + extra), L = 42, R = 34, B = 18;
    const vals = m.list.map((x) => x.rows).concat(m.list.flatMap((x) => (x.judged ? x.judged : []))).concat(m.judged || []);
    let lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    const span = Math.max(hi - lo, 4);
    const near = m.rows >= lo - span * .8 && m.rows <= hi + span * .8;
    if (near) { lo = Math.min(lo, m.rows); hi = Math.max(hi, m.rows); }
    const pad = Math.max(hi - lo, 4) * .14;
    lo -= pad; hi += pad;
    const below = !near && m.rows < lo, lane = near ? 0 : Math.min(48, Math.max(30, Math.round(H * .24)));
    const T = 16;
    const plotT = T + (!near && !below ? lane : 0), plotB = H - B - (below ? lane : 0);
    const y = (v) => plotB - (v - lo) / (hi - lo) * (plotB - plotT);
    const n = m.list.length, x = (i) => L + (i + .5) * (w - L - R) / (n + 1);
    const svg = svgOf(w, H, amountSaid(m, Fmt));
    const step = (w - L - R) / (n + 1);
    // the band each day was judged by, as it stood that day
    let top = '', bot = '';
    m.list.forEach((dd, i) => { const b = dd.judged || dd.usual; if (!b) return; const a = x(i) - step / 2, z = x(i) + step / 2; top += `${top ? 'L' : 'M'}${a} ${y(b[1])}L${z} ${y(b[1])}`; bot = `L${z} ${y(b[0])}L${a} ${y(b[0])}` + bot; });
    const tx = x(n);
    if (m.judged) { const a = tx - step / 2, z = tx + step / 2; top += `L${a} ${y(m.judged[1])}L${z} ${y(m.judged[1])}`; bot = `L${z} ${y(m.judged[0])}L${a} ${y(m.judged[0])}` + bot; }
    if (top) svg.appendChild(s('path', { d: top + bot + 'Z', class: X + '-band' }));
    const tk = ticks(lo, hi, H > 150 ? 4 : 2);
    tk.list.forEach((v) => {
      svg.appendChild(s('line', { x1: L - 4, x2: w - R, y1: y(v), y2: y(v), class: X + '-grid' }));
      svg.appendChild(txt(L - 8, y(v) + 4, Fmt.n(v), X + '-ax', { 'text-anchor': 'end' }));
    });
    svg.appendChild(s('path', { d: m.list.map((dd, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(dd.rows)).join(''), class: X + '-line' }));
    m.list.forEach((dd, i) => {
      const st = dd.state === 'fine' || !dd.state ? 'fine' : dd.state;
      svg.appendChild(titled(mark(st, x(i), y(dd.rows), st === 'fine' ? 2.6 : 3.4), `${dd.label}: ${Fmt.n(dd.rows)}${dd.word ? ' · ' + dd.word : ''}`));
    });
    // the band's own label at its left edge, its ends as numbers
    if (m.judged) {
      const b0 = m.list[0].judged || m.list[0].usual || m.judged;
      svg.appendChild(txt(x(0) - step / 2 + 2, Math.max(11, y(b0[1]) - 5), 'usual ' + Fmt.range(m.judged[0], m.judged[1]), X + '-cap'));
    }
    const f = fallOf(m);
    const said = `${m.label}: ${Fmt.n(m.rows)}`;
    if (near) {
      const py = y(m.rows);
      if (f && m.judged) {
        const by = y(f < 0 ? m.judged[0] : m.judged[1]);
        svg.appendChild(bracket(tx + 13, by, tx + 13, py, tone));
        svg.appendChild(txt(tx + 18, (by + py) / 2 + 4, signed(f, Fmt.n), X + '-val ' + X + '-t-' + tone));
      }
      svg.appendChild(odd(tx, py, tone, said));
      svg.appendChild(oddVal(tx, py + (f > 0 ? -14 : 22), Fmt.n(m.rows), tone));
    } else {
      // far out: the day has a lane of its own beyond a drawn break; the dropped line from the band to it is the fall
      const ly = below ? H - B - 12 : T + 12;
      const cut = below ? plotB + 7 : plotT - 7;
      svg.appendChild(s('line', { x1: L - 4, x2: w - R, y1: cut, y2: cut, class: X + '-cut' }));
      svg.appendChild(breakMark(L - 4, cut, false));
      const by = y(below ? m.judged[0] : m.judged[1]);
      const ey = below ? ly - 11 : ly + 11;
      svg.appendChild(bracket(tx, by, tx, ey, tone));
      svg.appendChild(breakMark(tx, cut - 4, true));
      // the fall's number beside the dropped line, half way down it
      svg.appendChild(txt(tx - 10, (by + ey) / 2 + 4, signed(f, Fmt.n), X + '-val ' + X + '-t-' + tone, { 'text-anchor': 'end' }));
      svg.appendChild(odd(tx, ly, tone, said));
      svg.appendChild(oddVal(tx + 15, ly + 4, Fmt.n(m.rows), tone, 'start'));
    }
    svg.appendChild(txt(x(0) - 3, H - 3, Fmt.dayShort(m.list[0].d), X + '-ax', { 'text-anchor': 'start' }));
    svg.appendChild(txt(w - 2, H - 3, Fmt.dayShort(m.d), X + '-ax ' + X + '-ax-strong', { 'text-anchor': 'end' }));
    return svg;
  }

  function drawSpread(m, w, extra, tone, Fmt) {
    const H = Math.max(96, 128 + extra), L = 6, R = 6, B = 20, T = 18;
    const vals = m.list.map((dd) => dd.rows);
    let lo = Math.min.apply(null, vals.concat(m.judged || [])), hi = Math.max.apply(null, vals.concat(m.judged || []));
    const span = Math.max(hi - lo, 4);
    const near = m.rows >= lo - span * .8 && m.rows <= hi + span * .8;
    if (near) { lo = Math.min(lo, m.rows); hi = Math.max(hi, m.rows); }
    // round bins: a whole number of rows each, about eight across what the days ran
    const bw = Math.max(1, ticks(lo, hi, 7).step);
    const b0 = Math.floor(lo / bw) * bw, b1 = Math.ceil((hi + 1e-9) / bw) * bw + (hi % bw === 0 ? bw : 0);
    const left = !near && m.rows < lo, lane = near ? 0 : 74;
    const a = L + (left ? lane : 0), z = w - R - (!near && !left ? lane : 0);
    const x = (v) => a + (v - b0) / (b1 - b0) * (z - a);
    const base = H - B;
    const bins = {};
    m.list.forEach((dd) => { const k = Math.floor(dd.rows / bw) * bw; (bins[k] = bins[k] || []).push(dd); });
    const most = Math.max.apply(null, Object.values(bins).map((l) => l.length));
    const hgt = (c) => c / most * (base - T - 4);
    const svg = svgOf(w, H, `The ${m.list.length} days before by how many rows, in bins of ${Fmt.n(bw)}; ${amountSaid(m, Fmt)}`);
    if (m.judged) {
      const bx = x(m.judged[0]), bz = x(m.judged[1] + (bw === 1 ? 1 : 0));
      svg.appendChild(s('rect', { x: bx, width: Math.max(2, bz - bx), y: T - 4, height: base - T + 4, class: X + '-band' }));
      svg.appendChild(txt(Math.min(bz, z), T - 7, 'usual ' + Fmt.range(m.judged[0], m.judged[1]), X + '-cap', { 'text-anchor': 'end' }));
    }
    Object.keys(bins).forEach((k) => {
      const v = +k, c = bins[k].length, hh = hgt(c);
      const r = s('rect', { x: x(v) + 1, y: base - hh, width: Math.max(2, x(v + bw) - x(v) - 2), height: hh, rx: 2, class: X + '-bar' });
      svg.appendChild(titled(r, `${bw === 1 ? Fmt.n(v) : Fmt.range(v, v + bw - 1)} rows: ${Fmt.plural(c, 'day')} (${bins[k].map((dd) => Fmt.wd(dd.d)).join(', ')})`));
      if (c === most) svg.appendChild(txt(x(v) + (x(v + bw) - x(v)) / 2, base - hh - 4, Fmt.n(c), X + '-ax', { 'text-anchor': 'middle' }));
    });
    svg.appendChild(s('line', { x1: a, x2: z, y1: base, y2: base, class: X + '-axis' }));
    const tk = ticks(b0, b1, Math.max(2, Math.floor((z - a) / 64)));
    tk.list.filter((v) => x(v) >= a + 18 && x(v) <= w - 22).forEach((v) => { svg.appendChild(s('line', { x1: x(v), x2: x(v), y1: base, y2: base + 3, class: X + '-axis' })); svg.appendChild(txt(x(v), base + 15, Fmt.n(v), X + '-ax', { 'text-anchor': 'middle' })); });
    const f = fallOf(m);
    if (near) {
      const k = Math.floor(m.rows / bw) * bw;
      const cx = x(k) + (x(k + bw) - x(k)) / 2, cy = base - hgt((bins[k] || []).length) - 10;
      svg.appendChild(odd(cx, cy, tone, `${m.label}: ${Fmt.n(m.rows)}`));
      svg.appendChild(oddVal(cx, cy - 15, Fmt.n(m.rows), tone));
    } else {
      // the day's bar apart, beyond a break; the gap to the band drawn along the axis and numbered
      const tx = left ? L + 16 : w - R - 16;
      svg.appendChild(s('rect', { x: tx - 5, y: base - 10, width: 10, height: 10, rx: 2, class: X + '-fill ' + X + '-t-' + tone }));
      svg.appendChild(odd(tx, base - 22, tone, `${m.label}: ${Fmt.n(m.rows)}`));
      svg.appendChild(oddVal(tx, base + 15, Fmt.n(m.rows), tone));
      svg.appendChild(breakMark(left ? a - 10 : z + 10, base, false));
      if (m.judged) {
        const bx = left ? x(m.judged[0]) : x(m.judged[1] + (bw === 1 ? 1 : 0));
        const gy = base - 44;
        if (Math.abs(bx - tx) > 30) {
          svg.appendChild(bracket(tx, gy, bx, gy, tone));
          svg.appendChild(txt((tx + bx) / 2, gy - 6, signed(f, Fmt.n), X + '-val ' + X + '-t-' + tone, { 'text-anchor': 'middle' }));
        }
      }
    }
    return svg;
  }

  // ====================================================================================================== SHARE ====
  function shareModel(file, finding, t, output) {
    let rows = [], title = null;
    const found = t && t.numbers && t.numbers.found ? t.numbers.found.filter((f) => known(f.share) && f.usual) : [];
    if (found.length) {
      title = found[0].title;
      rows = found.map((f) => ({ value: f.value, label: f.label, share: f.share, usual: f.usual, n: f.n, of: f.of, said: f.said, isNew: f.usual[1] === 0 && f.share > 0 }));
    } else if (file) {
      const n = finding && finding.numbers;
      const column = (n && n.cause && n.cause.columns && n.cause.columns[0]) || (file.picture && file.picture.column) || null;
      const col = column && (file.values || []).find((c) => c.column === column);
      if (col) {
        title = col.title;
        rows = col.values.filter((v) => v.off && v.usual).map((v) => ({ value: v.value, label: v.label, share: v.share, usual: v.usual, n: v.n, isNew: v.usual[1] === 0 && v.share > 0 }));
      }
    }
    if (!rows.length) return null;
    const lead = finding && finding.numbers && finding.numbers.cause && finding.numbers.cause.values ? String(finding.numbers.cause.values[0]).toLowerCase() : null;
    const dev = (r) => Math.abs(r.share - (r.usual[0] + r.usual[1]) / 2);
    rows.forEach((r) => { r.lead = lead !== null && String(r.value).toLowerCase() === lead; });
    rows.sort((p, q) => (q.lead - p.lead) || dev(q) - dev(p));
    return { title, rows, moved: t && t.overruled ? t.moved : null, heldWhy: t && t.heldWhy, noun: (file && file.noun) || (output && output.noun) || null };
  }
  /** The gap from the band's near end to the day's share, in percentage points. */
  const gapOf = (r) => (r.share < r.usual[0] ? r.share - r.usual[0] : r.share > r.usual[1] ? r.share - r.usual[1] : 0);
  const pts = (v) => { const p = Math.abs(v) * 100; return (p >= 10 ? p.toFixed(0) : p.toFixed(1)) + ' pt'; };

  function drawShare(m, w, extra, tone, Fmt) {
    const show = m.rows.slice(0, extra > 60 ? 4 : 3);
    const lab = Math.min(116, Math.round(w * .28)), L = lab + 12, R = 40;
    const movedH = m.moved ? 40 : 0;
    const laneMin = show.length > 2 ? 36 : 44;
    const laneH = Math.max(laneMin, Math.min(show.length > 1 ? 72 : 110, Math.floor((Math.max(96, 120 + extra) - 16 - movedH) / show.length)));
    const bandH = Math.round(Math.max(14, Math.min(24, laneH * .22)));
    const T = 16, H = T + laneH * show.length + movedH + 2;
    const plotW = w - L - R;
    // one scale for every lane: each lane's window is as wide (in points) as the widest lane needs, so a gap of 3 points
    // is as long in each; a window that does not start at 0 shows its break
    const need = show.map((r) => { const lo = Math.min(r.share, r.usual[0]), hi = Math.max(r.share, r.usual[1]); return hi - lo; });
    const spanPts = Math.min(1, Math.max(.1, Math.max.apply(null, need) * 1.3));
    const label = show.map((r) => `${r.label}: ${Fmt.pct(r.share)} of rows, usually ${Fmt.pctRange(r.usual[0], r.usual[1])}` + (gapOf(r) ? `, ${pts(gapOf(r))} ${gapOf(r) < 0 ? 'under' : 'over'} the band` : '') + (r.said ? '' : '')).join('; ') +
      (m.moved ? `. ${m.heldWhy || ''}` : '');
    const svg = svgOf(w, H, (m.title ? m.title + ': ' : '') + end(label));
    if (m.title) svg.appendChild(txt(0, 11, m.title, X + '-cap'));
    show.forEach((r, i) => {
      const lo0 = Math.min(r.share, r.usual[0]), hi0 = Math.max(r.share, r.usual[1]);
      const mid = (lo0 + hi0) / 2;
      let lo = mid - spanPts / 2, hi = mid + spanPts / 2;
      if (lo < 0) { hi -= lo; lo = 0; }
      if (hi > 1) { lo -= hi - 1; hi = 1; }
      const x = (v) => L + (v - lo) / (hi - lo) * plotW;
      const cy = T + laneH * i + laneH / 2 - 4;
      const name = r.label.length > 17 ? r.label.slice(0, 16) + '…' : r.label;
      svg.appendChild(titled(txt(lab, cy + 4, name, X + '-lab', { 'text-anchor': 'end' }), r.label + (r.isNew ? ': not seen before' : '')));
      svg.appendChild(s('line', { x1: L, x2: w - R, y1: cy, y2: cy, class: X + '-track' }));
      if (lo > 1e-6) svg.appendChild(breakMark(L + 1, cy, false));
      const a = x(r.usual[0]), b = x(r.usual[1]);
      svg.appendChild(s('rect', { x: Math.min(a, b - 3), y: cy - bandH / 2, width: Math.max(3, b - a), height: bandH, rx: 4, class: X + '-band ' + X + '-band-strong' }));
      // the band's ends, under it
      const endA = Fmt.pct(r.usual[0], r.usual[0] < .1 ? 1 : 0), endB = Fmt.pct(r.usual[1], r.usual[1] < .1 ? 1 : 0);
      const ey = cy + bandH / 2 + 14;
      if (b - a > 54) { svg.appendChild(txt(a, ey, endA, X + '-ax', { 'text-anchor': 'middle' })); svg.appendChild(txt(b, ey, endB, X + '-ax', { 'text-anchor': 'middle' })); }
      else svg.appendChild(txt((a + b) / 2, ey, Fmt.pctRange(r.usual[0], r.usual[1]), X + '-ax', { 'text-anchor': 'middle' }));
      const dx = x(r.share), g = gapOf(r);
      if (g) {
        const ex = g < 0 ? a : b;
        const gy = cy - Math.max(14, bandH / 2 + 6);
        svg.appendChild(bracket(ex, gy, dx, gy, tone));
        if (Math.abs(ex - dx) > 44) svg.appendChild(txt((ex + dx) / 2, gy - 5, (g < 0 ? MINUS : '+') + pts(g), X + '-val ' + X + '-t-' + tone, { 'text-anchor': 'middle' }));
        else svg.appendChild(txt((ex + dx) / 2, gy - 8, (g < 0 ? MINUS : '+') + pts(g), X + '-val ' + X + '-t-' + tone, { 'text-anchor': 'middle' }));
      }
      svg.appendChild(odd(dx, cy, tone, `${r.label}: ${Fmt.pct(r.share)}, usually ${Fmt.pctRange(r.usual[0], r.usual[1])}`));
      svg.appendChild(txt(w - R + 8, cy + 4, Fmt.pct(r.share), X + '-val ' + X + '-t-' + tone));
    });
    if (m.moved) {
      // what the test moved against the line it holds from: a bar from 0 to 100% of the day's rows
      const y0 = T + laneH * show.length + 14;
      const x = (v) => L + v * plotW;
      svg.appendChild(txt(lab, y0 + 4, 'rows moved', X + '-lab', { 'text-anchor': 'end' }));
      svg.appendChild(s('rect', { x: L, y: y0 - 4, width: plotW, height: 8, rx: 4, class: X + '-scale' }));
      svg.appendChild(s('rect', { x: L, y: y0 - 4, width: Math.max(4, x(m.moved.share) - L), height: 8, rx: 4, class: X + '-fill ' + X + '-t-' + tone }));
      const hx = x(m.moved.at);
      svg.appendChild(s('line', { x1: hx, x2: hx, y1: y0 - 9, y2: y0 + 9, class: X + '-holdline' }));
      svg.appendChild(txt(hx, y0 + 21, Fmt.pct(m.moved.at), X + '-ax', { 'text-anchor': 'middle' }));
      svg.appendChild(txt(x(m.moved.share) + 6, y0 + 4, Fmt.pct(m.moved.share), X + '-val ' + X + '-t-' + tone));
      titled(svg.lastChild, `${Fmt.n(m.moved.n)} of ${Fmt.n(m.moved.of)} rows moved; it holds the day from ${Fmt.pct(m.moved.at)}`);
    }
    return svg;
  }

  // ======================================================================================================= PAIR ====
  function pairModel(file, t) {
    if (!t || !t.numbers || !t.numbers.found || !t.numbers.found.length) return null;
    const found = t.numbers.found, lead = found.find((f) => f.kind === 'pair') || found[0];
    const cols = lead.columns;
    const valuesOf = (c) => { const col = file && (file.values || []).find((v) => v.column === c); return col ? col.values.map((v) => ({ value: v.value, label: v.label, n: v.n })) : null; };
    const rowsV = valuesOf(cols[0]), colsV = valuesOf(cols[1]);
    if (!rowsV || !colsV) return null;
    const cells = {};
    found.filter((f) => f.columns[0] === cols[0] && f.columns[1] === cols[1]).forEach((f) => f.cells.forEach((cell) => { cells[cell[0] + '\u0000' + cell[1]] = f; }));
    return { lead, found, rows: rowsV, cols: colsV, cells, titles: lead.titles, noun: file.noun };
  }
  function cellSaid(f, Fmt, noun) {
    const n = (noun && noun.many) || 'rows';
    return f.kind === 'pair' ? `${f.labels[0][0]} with ${f.labels[0][1]}: ${Fmt.n(f.rows)} ${n}, never together in ${Fmt.n(f.neverIn)} days before`
      : `${f.labels[0][0]} with ${f.labels[0][1]}: ${Fmt.n(f.rows)} ${n}, about ${Fmt.n(f.predicted)} expected from each alone`;
  }
  function drawPair(m, w, extra, tone, Fmt) {
    const cols = m.cols.slice(0, 5), rows = m.rows.slice(0, 4);
    const lab = Math.min(96, Math.round(w * .24)), T = 36;
    const rowH = Math.max(24, Math.min(44, Math.floor((Math.max(96, 116 + extra) - T) / rows.length)));
    const cw = (w - lab - 4) / cols.length;
    const H = T + rowH * rows.length + 2;
    const hits = Object.keys(m.cells).map((k) => m.cells[k]);
    const svg = svgOf(w, H, `${m.titles[0]} by ${m.titles[1]}. ` + hits.filter((f, i) => hits.indexOf(f) === i).map((f) => cellSaid(f, Fmt, m.noun)).join('. ') + '. A dash: a pair the test did not count.');
    // the two columns' names at the corner: rows down the left, columns across the top
    svg.appendChild(txt(lab - 8, 11, m.titles[0], X + '-cap', { 'text-anchor': 'end' }));
    svg.appendChild(txt(lab + 4, 11, m.titles[1] + ' →', X + '-cap'));
    cols.forEach((c, j) => {
      const cx = lab + 4 + cw * j + cw / 2;
      svg.appendChild(titled(txt(cx, 29, c.label.length > 10 ? c.label.slice(0, 9) + '…' : c.label, X + '-lab', { 'text-anchor': 'middle' }), c.label));
    });
    rows.forEach((r, i) => {
      const cy = T + rowH * i;
      svg.appendChild(titled(txt(lab - 8, cy + rowH / 2 + 4, r.label.length > 12 ? r.label.slice(0, 11) + '…' : r.label, X + '-lab', { 'text-anchor': 'end' }), r.label));
      cols.forEach((c, j) => {
        const x0 = lab + 4 + cw * j;
        const f = m.cells[r.value + '\u0000' + c.value];
        const cell = s('rect', { x: x0 + 2, y: cy + 2, width: cw - 4, height: rowH - 4, rx: 4, class: X + '-cell' + (f ? ' ' + X + '-cell-hit ' + X + '-t-' + tone + (f.kind === 'pair' ? '' : ' ' + X + '-cell-more') : '') });
        svg.appendChild(titled(cell, f ? cellSaid(f, Fmt, m.noun) : `${r.label} with ${c.label}: not counted by the test`));
        if (f) {
          const two = rowH >= 34;
          svg.appendChild(txt(x0 + cw / 2, cy + rowH / 2 + (two ? 0 : 4), Fmt.n(f.rows), X + '-val ' + X + '-t-' + tone, { 'text-anchor': 'middle' }));
          if (two) svg.appendChild(txt(x0 + cw / 2, cy + rowH / 2 + 13, '~' + Fmt.n(f.kind === 'pair' ? 0 : f.predicted), X + '-ax', { 'text-anchor': 'middle' }));
        } else svg.appendChild(txt(x0 + cw / 2, cy + rowH / 2 + 4, DASH, X + '-dash', { 'text-anchor': 'middle', 'aria-hidden': 'true' }));
      });
    });
    return svg;
  }

  // =========================================================================================== ROWS TOLD APART ====
  function drawApart(nb, w, extra, tone, Fmt) {
    const k = Math.round(nb.auc * 100), floor = known(nb.floor) ? Math.round(nb.floor * 100) : null;
    const cols = (nb.columns || []).slice(0, 3);
    const like = nb.like || [];
    // a hundred marks, ten by ten, filled a column at a time from the left: the line after the fifth column is a coin
    const size = Math.max(8, Math.min(14, Math.floor((88 + extra * .5) / 10)));
    const gap = 2, cell = size + gap, side = cell * 10 - gap;
    const T = 18, H = T + side + 20;
    const label = `Shown a row of the day and a row of a like day, the test tells them apart ${k} times in 100; a coin would be right 50 times` +
      (floor !== null ? `, and the same test on shuffled rows reaches ${floor}` : '') + `. Against ${Fmt.plural(like.length || nb.days, 'like day')}` +
      (like.length ? ` (${like.map((d) => Fmt.day(d)).join(', ')})` : '') + `, ${Fmt.n(nb.n)} rows a side.` +
      (cols.length ? ` What tells them apart most: ${cols.map((c) => c.title).join(', ')}.` : '');
    const svg = svgOf(w, H, label);
    const x0 = 2, y0 = T;
    for (let i = 0; i < 100; i++) {
      const c = Math.floor(i / 10), r = 9 - (i % 10);
      const lit = i < k, chance = floor !== null && i < floor;
      svg.appendChild(s('rect', { x: x0 + c * cell, y: y0 + r * cell, width: size, height: size, rx: 2,
        class: X + '-sq' + (lit ? ' ' + X + '-sq-on ' + X + '-t-' + tone + (i < 50 ? ' ' + X + '-sq-coin' : '') : '') + (chance && !lit ? ' ' + X + '-sq-chance' : '') }));
    }
    const lx = x0 + 5 * cell - gap / 2;
    svg.appendChild(s('line', { x1: lx, x2: lx, y1: y0 - 6, y2: y0 + side + 4, class: X + '-coin' }));
    svg.appendChild(titled(txt(lx, y0 + side + 16, '50', X + '-ax', { 'text-anchor': 'middle' }), 'A coin: 50 in 100'));
    // the day's number at the edge of what is lit
    const kc = Math.floor((k - 1) / 10), kx = x0 + kc * cell + size / 2;
    svg.appendChild(oddVal(Math.min(kx, x0 + side - 4), y0 - 6, String(k), tone));
    // right: what tells the rows apart, ranked; then what it was compared with
    const bx = x0 + side + 28, bw = w - bx - 2;
    if (cols.length && bw > 80) {
      const maxS = Math.max.apply(null, cols.map((c) => c.share)) || 1;
      const rowH = Math.max(18, Math.min(34, Math.floor((side - 40) / 3)));
      const nameW = Math.min(84, Math.round(bw * .44));
      cols.forEach((c, i) => {
        const y = y0 + i * rowH;
        const name = c.title.length > 12 ? c.title.slice(0, 11) + '…' : c.title;
        svg.appendChild(titled(txt(bx, y + 11, name, X + '-lab'), c.title));
        svg.appendChild(titled(s('rect', { x: bx + nameW, y: y + 3, width: Math.max(3, (bw - nameW) * c.share / maxS), height: 9, rx: 2, class: X + '-bar' + (i === 0 ? ' ' + X + '-bar-lead' : '') }), `${c.title}: ranked ${i + 1} of what tells the rows apart`));
      });
      if (like.length) {
        const ly = Math.min(y0 + side - 4, y0 + cols.length * rowH + 14);
        svg.appendChild(txt(bx, ly + 4, 'like days', X + '-cap'));
        like.forEach((d, i) => svg.appendChild(titled(s('circle', { cx: bx + nameW + 5 + i * 13, cy: ly, r: 4, class: X + '-like' }), Fmt.day(d))));
      }
    }
    return svg;
  }

  // ================================================================================================= WHOLE DAY ====
  function drawWhole(nb, w, extra, tone, Fmt) {
    const top = (nb.top || []).slice(0, 3);
    const scores = (nb.scores || []).filter(known);
    const stripH = Math.max(34, Math.min(110, 46 + extra * .6));
    const barH = 16;
    const T = 18, base = T + stripH, H = base + 18 + (top.length ? 6 + top.length * barH : 0);
    const vals = scores.concat([nb.score].filter(known));
    let lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    const pad = (hi - lo) * .05 || .02; lo -= pad; hi += pad;
    const L = 2, R = 18;
    const x = (v) => L + (v - lo) / (hi - lo) * (w - L - R);
    const higher = nb.higher;
    const label = `The day as a whole scored ${nb.score}; ` + (higher === 0 ? `past all ${Fmt.n(nb.days)} days before` : `${Fmt.n(higher)} of the ${Fmt.n(nb.days)} days before scored as high or higher`) +
      (nb.from && nb.to ? ` (${Fmt.day(nb.from)} to ${Fmt.day(nb.to)})` : '') + (known(nb.cut) ? `; it speaks from ${nb.cut}` : '') + '.' +
      (top.length ? ' What sets it apart most: ' + top.map((t) => t.said || t.name).join('; ') + '.' : '');
    const svg = svgOf(w, H, label);
    const bins = {}, bw = Math.max(2, x(.01) - x(0) - 1.5);
    scores.forEach((v) => { const k = Math.round(v * 100); bins[k] = (bins[k] || 0) + 1; });
    const maxB = Math.max.apply(null, Object.values(bins).concat([1]));
    Object.keys(bins).forEach((k) => { const hh = Math.max(1.5, bins[k] / maxB * (stripH - 4)); svg.appendChild(titled(s('rect', { x: x(k / 100) - bw / 2, y: base - hh, width: bw, height: hh, rx: 1, class: X + '-bar' }), `${(k / 100).toFixed(2)}: ${Fmt.plural(bins[k], 'day')}`)); });
    svg.appendChild(s('line', { x1: L, x2: w - R, y1: base, y2: base, class: X + '-axis' }));
    svg.appendChild(txt(L, base + 14, Fmt.n(nb.days) + ' days', X + '-ax'));
    const tx = x(nb.score);
    const hiBefore = scores.length ? Math.max.apply(null, scores) : null;
    if (known(hiBefore) && nb.score > hiBefore) {
      const hx = x(hiBefore) + bw / 2, gy = base - 26;
      svg.appendChild(bracket(hx, gy, tx, gy, tone));
      svg.appendChild(txt(hx - 6, gy + 4, 'past all ' + Fmt.n(nb.days), X + '-val ' + X + '-t-' + tone, { 'text-anchor': 'end' }));
    } else if (known(higher)) {
      // level with the highest before, or among them: the count of earlier days as high or higher, beside the day
      const right = tx + 90 < w;
      svg.appendChild(txt(right ? tx - 8 : tx + 12, base - 28, higher === 0 ? 'past all ' + Fmt.n(nb.days) : Fmt.n(higher) + ' higher', (higher === 0 ? X + '-val ' + X + '-t-' + tone : X + '-ax ' + X + '-ax-strong'), { 'text-anchor': right ? 'start' : 'end' }));
    }
    svg.appendChild(odd(tx, base - 8, tone, 'The day: ' + nb.score));
    if (top.length) {
      const y0 = base + 22, maxC = Math.max.apply(null, top.map((t) => t.credit)) || 1, nameW = Math.min(200, Math.round(w * .5));
      top.forEach((t, i) => {
        const y = y0 + i * barH;
        const name = t.name.length > 30 ? t.name.slice(0, 29) + '…' : t.name;
        svg.appendChild(titled(txt(L, y + 10, name, X + '-lab'), t.said));
        svg.appendChild(titled(s('rect', { x: nameW + 8, y: y + 2, width: Math.max(3, (w - nameW - 8 - R) * t.credit / maxC), height: 9, rx: 2, class: X + '-bar' + (i === 0 ? ' ' + X + '-bar-lead' : '') }), t.said));
      });
    }
    return svg;
  }

  // ============================================================================================ SCOPE, ONE A KEY ====
  function drawScope(m, w, extra, tone, Fmt) {
    const inScope = m.inScope, missing = m.missing, have = inScope - missing;
    const H = Math.max(64, Math.min(110, 80 + extra * .4)), L = 2, R = 2, y0 = Math.round(H / 2);
    const x = (v) => L + v / Math.max(1, inScope) * (w - L - R);
    const svg = svgOf(w, H, `${Fmt.n(missing)} of the ${Fmt.n(inScope)} keys ${m.againstName ? 'the ' + m.againstName + ' lists ' : ''}in scope have no row` + (known(m.usual) ? `; a day like it has ${Fmt.n(m.usual)}` : '') + '.');
    svg.appendChild(txt(L, 11, 'in scope', X + '-cap'));
    svg.appendChild(txt(w - R, 11, Fmt.n(inScope), X + '-ax', { 'text-anchor': 'end' }));
    svg.appendChild(s('rect', { x: L, y: y0 - 9, width: w - L - R, height: 18, rx: 5, class: X + '-scale' }));
    if (have > 0) svg.appendChild(s('rect', { x: L, y: y0 - 9, width: x(have) - L, height: 18, rx: 5, class: X + '-bar' }));
    if (missing > 0) {
      svg.appendChild(s('rect', { x: x(have), y: y0 - 9, width: Math.max(4, x(inScope) - x(have)), height: 18, rx: 5, class: X + '-miss ' + X + '-t-' + tone }));
      svg.appendChild(txt((x(have) + x(inScope)) / 2, y0 + 28, MINUS + Fmt.n(missing), X + '-val ' + X + '-t-' + tone, { 'text-anchor': 'middle' }));
    }
    return svg;
  }
  function drawKeys(m, w, extra, tone, Fmt) {
    const H = Math.max(70, Math.min(110, 84 + extra * .4)), lab = 44, L = lab + 8, R = 52;
    const big = Math.max(m.keys, m.rows) || 1;
    const x = (v) => L + v / big * (w - L - R);
    const svg = svgOf(w, H, `${Fmt.n(m.rows)} rows for ${Fmt.n(m.keys)} keys: ${m.said || ''}. One row a key is expected.`);
    const rowY = [Math.round(H * .3), Math.round(H * .66)];
    svg.appendChild(txt(lab, rowY[0] + 4, 'keys', X + '-lab', { 'text-anchor': 'end' }));
    svg.appendChild(s('rect', { x: L, y: rowY[0] - 6, width: x(m.keys) - L, height: 12, rx: 3, class: X + '-bar' }));
    svg.appendChild(txt(x(m.keys) + 6, rowY[0] + 4, Fmt.n(m.keys), X + '-ax'));
    svg.appendChild(txt(lab, rowY[1] + 4, 'rows', X + '-lab', { 'text-anchor': 'end' }));
    svg.appendChild(s('rect', { x: L, y: rowY[1] - 6, width: x(Math.min(m.keys, m.rows)) - L, height: 12, rx: 3, class: X + '-bar' }));
    if (m.rows > m.keys) {
      svg.appendChild(s('rect', { x: x(m.keys), y: rowY[1] - 6, width: x(m.rows) - x(m.keys), height: 12, rx: 3, class: X + '-miss ' + X + '-t-' + tone }));
      svg.appendChild(s('line', { x1: x(m.keys), x2: x(m.keys), y1: rowY[0] - 10, y2: rowY[1] + 10, class: X + '-holdline' }));
      svg.appendChild(txt((x(m.keys) + x(m.rows)) / 2, rowY[1] - 11, '+' + Fmt.n(m.rows - m.keys), X + '-val ' + X + '-t-' + tone, { 'text-anchor': 'middle' }));
      svg.appendChild(txt(x(m.rows) + 6, rowY[1] + 4, '×' + (m.rows / m.keys).toFixed(m.rows % m.keys ? 1 : 0), X + '-val ' + X + '-t-' + tone));
    }
    return svg;
  }

  // ===================================================================================================== THE ROWS SPARK ====
  /** The rows when they are not what spoke: the number and a word-sized trend on its band; the rest in a title. */
  function rowsSpark(ctx, file, output, finding, Fmt) {
    const h = ctx.h;
    let list = null, rows = null, band = null;
    if (file && file.past && file.past.list) { list = file.past.list.filter((x) => known(x.rows)).map((x) => x.rows); rows = file.rows; band = file.past.judged || (file.judged && file.judged.usual) || file.usual; }
    else if (output && output.past) { list = output.past.rows; rows = output.rows; band = finding && finding.numbers && finding.numbers.rows ? finding.numbers.rows.usual : null; }
    if (!known(rows) || !list || !list.length) return null;
    const W = 64, H = 18, all = list.concat([rows]).concat(band || []);
    let lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
    const pad = (hi - lo || 1) * .25; lo -= pad; hi += pad;
    const y = (v) => H - 1 - (v - lo) / (hi - lo) * (H - 2);
    const x = (i) => 1 + i * (W - 6) / list.length;
    const inBand = band ? rows >= band[0] - .5 && rows <= band[1] + .5 : true;
    const said = `${Fmt.n(rows)} rows` + (band ? `, ${inBand ? 'inside' : 'outside'} the usual ${Fmt.range(Math.round(band[0]), Math.round(band[1]))}` : '') + `; the ${list.length} days before ran ${Fmt.range(Math.min.apply(null, list), Math.max.apply(null, list))}.`;
    const svg = s('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}`, class: X + '-spark', 'aria-hidden': 'true' }, [
      band ? s('rect', { x: 0, width: W, y: y(band[1]), height: Math.max(1.5, y(band[0]) - y(band[1])), class: X + '-band ' + X + '-band-strong' }) : null,
      s('path', { d: list.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join(''), class: X + '-line ' + X + '-line-strong' }),
      s('circle', { cx: W - 3, cy: y(rows), r: 2.6, class: X + '-m ' + X + '-m-fine' })]);
    return h('span.' + X + '-rows', { title: said, role: 'img', 'aria-label': said }, h('b.num', null, Fmt.n(rows)), svg);
  }

  // ===================================================================================================== THE STRIP ====
  const ICON = { held: 's-paused', refused: 's-paused', unusual: 's-unusual', passed: 's-normal', notRun: 's-notjudged', notJudged: 's-notjudged' };
  /** The fifteen checks as marks in two labelled groups. `marks` are { id, kind, state, label, title }; `pick` the one drawn. */
  function stripOf(ctx, marks, pick, onPick, tone, aside) {
    const h = ctx.h, Kit = ctx.Kit;
    const group = (kind, name) => {
      const mine = marks.filter((m) => m.kind === kind);
      if (!mine.length) return null;
      return h('div.' + X + '-grp', { role: 'group', 'aria-label': name, style: `--n:${mine.length}` },
        h('span.' + X + '-grp-h', { 'aria-hidden': 'true' }, name),
        h('span.' + X + '-marks', null, mine.map((m) => h('button.' + X + '-mk.' + X + '-s-' + m.state + (m.state === 'held' ? '.' + X + '-t-' + tone : ''), {
          type: 'button', 'data-act': 'why-check-' + m.id, 'data-check': m.id, 'aria-pressed': String(m.id === pick), 'aria-label': m.label, title: m.title,
          onclick: () => onPick(m.id) }, Kit.icon(ICON[m.state] || 's-notjudged', { size: m.state === 'passed' ? 12 : 14 })))));
    };
    return h('div.' + X + '-strip', null, group('written', 'Written rules'), group('learned', 'Learned tests'), aside || null);
  }

  // ===================================================================================================== THE PART ====
  P.why = function (ctx) {
    const { h, State, Kit, App } = ctx;
    const Fmt = App.fmt;
    const cause = ctx.cause;
    if (!cause || !cause.record) return null;
    const c = cause.record, file = cause.file, output = cause.output, d = ctx.date;
    const finding = findingOf(c, file, output);
    const checks = checksOf(State, c.id, file, d);
    const day = ctx.day;
    const level = finding && finding.level;
    const dayTone = ctx.waitsNow ? 'bad' : level === 'unusual' || (!level && day.tone === 'warn') ? 'warn' : 'ink';
    const tone = dayTone;

    // the picture each check can draw (null: a check with nothing to draw but its mark)
    const models = {};
    function modelOf(t) {
      if (t.id in models) return models[t.id];
      let m = null;
      try {
        if (t.id === 'amount' && file) m = { kind: 'amount', model: amountModel(file) };
        else if (t.id === 'shares') m = { kind: 'share', model: shareModel(file, finding, t, output) };
        else if (t.id === 'pairs') m = { kind: 'pair', model: pairModel(file, t) };
        else if (t.id === 'classifier' && t.numbers && known(t.numbers.auc)) m = { kind: 'apart', model: Object.assign({}, t.numbers) };
        else if (t.id === 'forest' && t.numbers && known(t.numbers.score) && (t.numbers.scores || []).length) m = { kind: 'whole', model: Object.assign({}, t.numbers) };
        else if (t.id === 'scope' && file && file.scope && file.scope.inScope) {
          const p = partOf(finding, 'scope');
          m = { kind: 'scope', model: { inScope: file.scope.inScope, missing: file.scope.missing, againstName: file.scope.againstName, usual: p && p.usual ? Math.round(p.usual[0] + .5) : null } };
        } else if (t.id === 'reconcile' && file && known(file.rows) && file.scope && file.scope.inScope && t.state === 'held') {
          const p = partOf(finding, 'reconcile');
          m = { kind: 'keys', model: { keys: file.scope.inScope, rows: file.rows, said: p ? p.said : t.said } };
        }
      } catch (e) { m = null; }
      if (m && !m.model) m = null;
      models[t.id] = m;
      return m;
    }

    const leadId = (finding && finding.numbers && finding.numbers.cause && finding.numbers.cause.check) || (finding && finding.checks && finding.checks[0]) || null;
    const spoke = checks.filter((t) => t.state === 'held' || t.state === 'unusual');
    const first = [checks.find((t) => t.id === leadId)].concat(spoke).find((t) => t && modelOf(t)) || checks.find((t) => t.id === leadId) || spoke[0] || null;
    let pick = first ? first.id : null;
    let view = store(true) === 'spread' ? 'spread' : 'time';

    const wrap = h('div.' + X);
    const link = h('button.ov-where.' + X + '-where', { type: 'button', 'data-act': 'hold-cause', 'aria-label': 'Open ' + c.name + (cause.flowName ? ', in ' + cause.flowName : ''), title: c.name + (cause.flowName ? ' · ' + cause.flowName : ''), onclick: () => App.openPanel(c.subject) },
      Kit.icon(file ? 's-file' : c.kind === 'step' ? 's-step' : 's-output', { size: 14 }), h('b', null, c.name), Kit.icon('chevron-right', { size: 14, cls: 'ov-go' }));
    const right = h('div.' + X + '-right');
    const what = h('span.' + X + '-what');
    const stage = h('div.' + X + '-stage');
    const stripBox = h('div.' + X + '-stripbox');

    function marks() {
      return checks.map((t) => {
        const st = t.state === 'refused' ? 'held' : t.state;
        const said = t.why || (t.state === 'held' || t.state === 'unusual' ? (t.said || t.detail) : null);
        const lbl = `${nameOf(t)}, ${kindWord(t)}: ${STATE_WORD[st] || t.word}` + (said ? '. ' + end(upper(said)) : '') + (t.heldWhy ? ' ' + t.heldWhy : '');
        return { id: t.id, kind: t.kind, state: st, label: lbl + (modelOf(t) ? ' Draw it.' : ''), title: `${nameOf(t)} · ${STATE_WORD[st] || t.word}` + (said ? ' · ' + said : '') + `\n${upper(t.says || t.plain || '')}` };
      });
    }

    function redraw() {
      const t = checks.find((x) => x.id === pick) || null;
      const m = t ? modelOf(t) : null;
      // the head's right: the switch when the rows are drawn, else the rows as a word-sized trend
      right.replaceChildren();
      if (m && m.kind === 'amount') {
        const sw = h('div.' + X + '-switch', { role: 'group', 'aria-label': 'How to draw the rows' });
        [['time', 'Over time'], ['spread', 'Spread']].forEach(([v, label]) => sw.appendChild(h('button.' + X + '-seg', { type: 'button', 'data-act': 'why-view-' + v, 'aria-pressed': String(view === v), onclick: () => { view = v; store(false, v); redraw(); } }, label)));
        right.appendChild(sw);
      } else {
        const sp = rowsSpark(ctx, file, output, finding, Fmt);
        if (sp) right.appendChild(sp);
      }
      // what is drawn: the check's short name, with the shape of its state
      what.replaceChildren(); what.hidden = false;
      if (t) {
        what.appendChild(h('span.' + X + '-what-g.' + X + '-s-' + t.state + (t.state === 'held' ? '.' + X + '-t-' + tone : ''), { 'aria-hidden': 'true' }, Kit.icon(ICON[t.state] || 's-notjudged', { size: 12 })));
        what.appendChild(h('span', null, nameOf(t)));
        what.title = `${nameOf(t)}, ${kindWord(t)}: ${STATE_WORD[t.state] || t.word}` + (t.said ? ' · ' + t.said : '') + (t.why ? ' · ' + t.why : '');
      }
      stage.replaceChildren();
      if (m) {
        const fig = h('div.' + X + '-fig');
        stage.appendChild(fig);
        sized(fig, (w, extra) => {
          const mm = m.model;
          const tone = t.state === 'held' || t.state === 'unusual' ? dayTone : 'ink';
          if (m.kind === 'amount') return view === 'spread' ? drawSpread(mm, w, extra, tone, Fmt) : drawTime(mm, w, extra, tone, Fmt);
          if (m.kind === 'share') return drawShare(mm, w, extra, tone, Fmt);
          if (m.kind === 'pair') return drawPair(mm, w, extra, tone, Fmt);
          if (m.kind === 'apart') return drawApart(mm, w, extra, tone, Fmt);
          if (m.kind === 'whole') return drawWhole(mm, w, extra, tone, Fmt);
          if (m.kind === 'scope') return drawScope(mm, w, extra, tone, Fmt);
          return drawKeys(mm, w, extra, tone, Fmt);
        });
      } else if (t) {
        // nothing to draw but its state: the mark large, its reason on hover and for a screen reader
        const said = t.why || t.said || t.detail || null;
        stage.appendChild(h('div.' + X + '-none', { role: 'img', 'aria-label': `${nameOf(t)}, ${kindWord(t)}: ${STATE_WORD[t.state] || t.word}` + (said ? '. ' + end(upper(said)) : '.'), title: said || '' },
          h('span.' + X + '-none-g.' + X + '-s-' + t.state, null, Kit.icon(ICON[t.state] || 's-notjudged', { size: 20 })), h('span.' + X + '-none-w', null, STATE_WORD[t.state] || t.word)));
      }
      root.requestAnimationFrame(() => { if (head.isConnected) roomy(); });
      stripBox.replaceChildren(stripOf(ctx, marks(), pick, (id) => { pick = id; redraw(); const b = stripBox.querySelector(`[data-check="${id}"]`); if (b) b.focus(); }, tone));
    }

    redraw();
    const head = h('div.' + X + '-head', null, h('div.' + X + '-left', null, link, what), right);
    // the name of what is drawn is said by the strip's ring as well: where the head has no room for it whole, it goes
    const roomy = () => { what.hidden = false; if (what.scrollWidth > what.clientWidth + 1 || (link.querySelector("b") && link.querySelector("b").scrollWidth > link.querySelector("b").clientWidth + 1)) what.hidden = true; };
    if (root.ResizeObserver) new root.ResizeObserver(roomy).observe(head);
    App.add(wrap, head, stage, stripBox);
    return wrap;
  };

  // ================================================================================================ AN ORDINARY DAY ====
  /** An ordinary day: the fifteen marks alone, each the worst of the day's files; pressing one shows a mark a file. */
  P.extra = function (ctx) {
    if (ctx.cause) return null;
    const { h, State, Kit } = ctx;
    const day = ctx.day;
    if (!day || !day.ticks || !day.ticks.length) return null;
    const per = [];
    day.ticks.forEach(function (tk) {
      let f = null; try { f = State.file(tk.id, day.d); } catch (e) { f = null; }
      if (!f) return;
      const list = checksOf(State, tk.id, f, day.d);
      if (list.length) per.push({ id: tk.id, name: f.name, list });
    });
    if (!per.length) return null;
    const order = [];
    per.forEach((p) => p.list.forEach((t) => { if (!order.some((o) => o.id === t.id)) order.push({ id: t.id, kind: t.kind, plain: t.plain, says: t.says }); }));
    const files = per.length;
    const marks = order.map(function (o) {
      const states = per.map((p) => { const t = p.list.find((x) => x.id === o.id); return t ? t.state : null; }).filter(Boolean);
      const worst = states.reduce((a, b) => (RANK[b] > RANK[a] ? b : a), 'notRun');
      const ran = states.filter((x) => x !== 'notRun').length, ok = states.filter((x) => x === 'passed').length;
      const said = `${SHORT[o.id] || upper(o.plain)}, ${o.kind === 'written' ? 'written rule' : 'learned test'}: as usual on ${ok} of ${ran} files that it ran on` + (states.length - ran ? `; could not run on ${states.length - ran}` : '') + '.';
      return { id: o.id, kind: o.kind, state: worst, label: said + ' Show each file.', title: said };
    });
    let pick = null;
    const box = h('div.' + X + '-stripbox');
    const detail = h('div.' + X + '-files');
    const count = h('span.' + X + '-count.num', { title: `Each mark: the worst of ${files} files` }, '×' + files);
    function draw() {
      box.replaceChildren(stripOf(ctx, marks, pick, (id) => { pick = pick === id ? null : id; draw(); const b = box.querySelector(`[data-check="${id}"]`); if (b) b.focus(); }, 'ink', count));
      detail.replaceChildren();
      if (!pick) return;
      const o = order.find((x) => x.id === pick);
      const name = SHORT[pick] || upper(o.plain);
      detail.appendChild(h('span.' + X + '-files-h', null, name));
      detail.appendChild(h('span.' + X + '-files-m', { role: 'list', 'aria-label': name + ' on each file' }, per.map((p) => {
        const t = p.list.find((x) => x.id === pick);
        const st = t ? t.state : 'notRun';
        const said = `${p.name}: ${STATE_WORD[st] || st}` + (t && t.why ? ' · ' + t.why : '');
        return h('span.' + X + '-fm.' + X + '-s-' + st, { role: 'listitem', title: said, 'aria-label': said }, Kit.icon(ICON[st] || 's-notjudged', { size: st === 'passed' ? 11 : 12 }));
      })));
    }
    draw();
    box.classList.add(X + '-alone');
    return [h('h3.ov-sec-h', null, 'Checks'), box, detail];
  };
})(window);
