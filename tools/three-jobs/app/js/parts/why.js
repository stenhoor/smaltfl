/*
 * Why: a picture that points at the odd thing. The words on screen are labels (at most three words) and numbers; every
 * sentence taken off the screen is in the picture's accessible name and title.
 *
 * One picture, chosen by the check that spoke (a press on the strip draws any other):
 *   amount      the 28 days before on the band each was judged by (a calm stepped band: the record, not smoothed); the
 *               day a ringed diamond, its number at the point; the fall from the band bracketed and numbered; a day far
 *               out in a lane of its own beyond a drawn break. "Over time | Spread" flips to a histogram on round bins.
 *   share       a lane a value on ONE shared percentage axis (ticked under the lanes; a break where it does not start
 *               at 0): the usual band with its ends printed to the precision the bracket adds up at, the day ringed,
 *               the gap bracketed in points. A learned test that held though it only warns: the rows moved, a bar
 *               against the line it holds from. With room: each lane's last 28 days (a file's own shares, day by day)
 *               and the other values of the column that moved; for a step, its rows over time.
 *   pair        the two columns' values as a grid: the new pair filled in the day's tone with its count, a pair above
 *               what its columns predict outlined dashed, a dash where the test did not count; a key for the two.
 *   told apart  a hundred squares filled from the bottom: the fifty a coin gets in neutral ink under a line at 50, the
 *               stretch shuffled labels reach shaded, the rest up to the day's count in the day's tone; the count large;
 *               what tells the rows apart as ranked bars.
 *   whole day   the earlier days' scores as a quiet histogram with its axis ends; a dashed line where the test speaks;
 *               the day ringed on the axis at its own score; what sets it apart as ranked bars.
 *   scope, one per key   bars, the missing or extra part dashed in tone and numbered.
 *   a check the record gives only a state for: its state on each of the 28 days before, the day ringed, "N of 28".
 * Under the picture the fifteen checks (WRITTEN RULES, LEARNED TESTS), a mark a check whose shape is its state; the
 * checks that spoke and the one drawn carry their name under the mark (a learned test that could not run carries its
 * name where there is room for every such name); the one drawn is ringed in cerulean. An ordinary day (`extra`): the
 * strip alone, each mark the day's files at once: a tick, or the could-not-run ring with how many files it could not
 * run on.
 * The pictures grow into the panel's spare height (measured, then drawn again) and stop at a cap; they give back where
 * the panel would scroll.
 * OverviewParts.mini(ctx { day, date, cell, width, height }): the small form of the day's picture, for a hover card.
 *
 * Hooks: data-act = hold-cause (the file), why-view-time, why-view-spread, why-check-<id> (a mark of the strip).
 * Everything drawn comes from State (STATE.md); nothing is typed in.
 */
(function (root) {
  'use strict';
  const doc = root.document;
  const P = root.OverviewParts = root.OverviewParts || {};
  const NS = 'http://www.w3.org/2000/svg';
  const VIEW_KEY = 'why-annotated.view';
  const X = 'wa';
  const MINUS = '−', DASH = '–', TIMES = '×';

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
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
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
    for (let v = Math.ceil(lo / step - 1e-9) * step; v <= hi + step * 1e-9; v += step) out.push(+v.toFixed(10));
    return { list: out, step };
  }
  /** The svg of a picture: its accessible name is the sentence the screen no longer says; the title shows it on hover. */
  function svgOf(w, H, label, cls) {
    const el = s('svg', { width: w, height: H, viewBox: `0 0 ${w} ${H}`, class: X + '-svg' + (cls ? ' ' + cls : ''), role: 'img', 'aria-label': label });
    el.appendChild(s('title', null, [label]));
    return el;
  }

  // The width text takes, measured in the page's own fonts (a canvas), so a label is never cut: it is shortened by a
  // short name the record gives, or wrapped whole.
  let canvas = null;
  const FONTS = {};
  function fontOf(kind) {
    if (FONTS[kind]) return FONTS[kind];
    const cs = root.getComputedStyle(doc.documentElement);
    const fam = (cs.getPropertyValue(kind === 'mono' ? '--mono' : '--sans') || '').trim() || (kind === 'mono' ? 'monospace' : 'sans-serif');
    FONTS[kind] = (kind === 'val' ? '600 ' : '') + '12px ' + fam;
    return FONTS[kind];
  }
  function widthOf(str, kind) {
    try {
      canvas = canvas || doc.createElement('canvas');
      const c = canvas.getContext('2d');
      c.font = fontOf(kind || 'sans');
      return c.measureText(String(str)).width;
    } catch (e) { return String(str).length * 6.8; }
  }
  /** The first of the candidates that fits in `max`, as one line; else the last, wrapped into whole words. */
  function fit(cands, max, kind) {
    const list = cands.filter((c) => c !== null && c !== undefined && String(c).length).map(String);
    if (!list.length) return [''];
    const one = list.find((c) => widthOf(c, kind) <= max);
    if (one) return [one];
    const best = list.slice().sort((a, b) => widthOf(a, kind) - widthOf(b, kind))[0];
    const words = best.split(/\s+/), lines = [];
    words.forEach((w) => { const l = lines.length ? lines[lines.length - 1] + ' ' + w : null; if (l && widthOf(l, kind) <= max) lines[lines.length - 1] = l; else lines.push(w); });
    return lines;
  }
  /** Text of one or more lines, the first at y. */
  function lines(x, y, list, cls, more, lh) {
    if (list.length === 1) return txt(x, y, list[0], cls, more);
    const t = s('text', Object.assign({ x, y, class: cls }, more || {}));
    list.forEach((l, i) => t.appendChild(s('tspan', { x, dy: i ? (lh || 14) : 0 }, [l])));
    return t;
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
   * panel's spare height, a few times at most for one size, up to a cap (`hi`). `draw(w, extra)` returns the picture. */
  function sized(el, draw, hi) {
    let w = 0, wh = 0, extra = 0, tries = 0;
    const lo = -40, cap = hi === undefined ? 240 : hi;
    const paint = () => el.replaceChildren(draw(w, extra));
    const settle = () => {
      if (!el.isConnected || tries > 4) return;
      const sec = el.closest('.ov-sec');
      if (!fixedPanel(sec)) { if (extra !== 0) { extra = 0; paint(); } return; }
      const free = spare(sec);
      const next = Math.max(lo, Math.min(cap, extra + free));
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
    if (state === 'notJudged' || state === 'notRun') return s('circle', { cx: x, cy: y, r: r * .9, class: c + ' ' + X + '-m-hollow' });
    return s('circle', { cx: x, cy: y, r, class: c });
  }
  /** The odd point: a diamond in the day's tone with a ring round it, so the eye goes there first. */
  function odd(x, y, tone, t, r0) {
    const r = r0 || 5;
    return titled(s('g', { class: X + '-odd ' + X + '-t-' + tone }, [
      s('circle', { cx: x, cy: y, r: r + (r0 ? 4 : 6), class: X + '-ring' }),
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
  /** A band as stepped edges (the record's own steps) over a soft fill: calm, never a row of blocks. */
  function stepBand(segs, cls) {
    // segs: [{ a, z, top, bot }] in order; the fill one path, the two edges two strokes
    if (!segs.length) return [];
    let top = '', bot = '', etop = '', ebot = '';
    segs.forEach((g, i) => {
      top += `${i ? 'L' : 'M'}${g.a} ${g.top}L${g.z} ${g.top}`;
      bot = `L${g.z} ${g.bot}L${g.a} ${g.bot}` + bot;
      etop += `${i ? 'L' : 'M'}${g.a} ${g.top}L${g.z} ${g.top}`;
      ebot += `${i ? 'L' : 'M'}${g.a} ${g.bot}L${g.z} ${g.bot}`;
    });
    return [s('path', { d: top + bot + 'Z', class: X + '-band ' + (cls || '') }), s('path', { d: etop, class: X + '-band-edge' }), s('path', { d: ebot, class: X + '-band-edge' })];
  }

  // ------------------------------------------------------------------------------------------------ the facts ----
  /** Short names, one or two words: the label a check has on the strip, in titles and over its picture. */
  const SHORT = { schema: 'Columns', fresh: 'Fresh', amount: 'Rows', blanks: 'Blanks', values: 'Values', rules: 'Rules', scope: 'Scope',
    needs: 'Needs', due: 'Due dates', reconcile: 'Per key', shares: 'Shares', shape: 'Shape', hours: 'Hours', pairs: 'Pairs',
    forest: 'Whole day', classifier: 'Told apart' };
  const STATE_WORD = { held: 'held the day', unusual: 'unusual', passed: 'as usual', notRun: 'could not run', notJudged: 'not judged', fine: 'as usual', decided: 'decided' };
  const RANK = { held: 4, refused: 4, unusual: 3, passed: 1, notRun: 0, notJudged: 0 };

  /** A learned test that says why it could not judge, and has no numbers, could not run that day (the record's why). */
  const ranNot = (l, state) => !!(l && l.why && !l.numbers && state !== 'held' && state !== 'unusual');
  /** Every check of the cause on the day, each in the state it honestly is. Off checks are left out. */
  function checksOf(State, id, file, d) {
    let list = null;
    try { list = file ? State.tests(id, d) : (State.learned ? State.learned(id, d) : null); } catch (e) { list = null; }
    if (!list) return [];
    const learned = file ? (file.learned || []) : list;
    const own = file ? (file.checks || []) : [];
    return list.map(function (t) {
      const l = learned.find((x) => x.id === t.id);
      const c = own.find((x) => x.id === t.id);
      const no = ranNot(l, t.state);
      return Object.assign({}, t, { kind: t.kind || 'learned', state: no ? 'notRun' : t.state, why: no ? l.why : null, numbers: (l && l.numbers) || t.numbers || null,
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
    const H = Math.max(110, 128 + extra), R = 30;
    const vals = m.list.map((x) => x.rows).concat(m.list.flatMap((x) => (x.judged ? x.judged : []))).concat(m.judged || []);
    let lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    const span = Math.max(hi - lo, 4);
    const near = m.rows >= lo - span * .8 && m.rows <= hi + span * .8;
    if (near) { lo = Math.min(lo, m.rows); hi = Math.max(hi, m.rows); }
    const pad = Math.max(hi - lo, 4) * .14;
    lo -= pad; hi += pad;
    const below = !near && m.rows < lo, lane = near ? 0 : clamp(Math.round(H * .22), 30, 44);
    // a day far below has its lane at the foot, and the first and last dates stand in that lane
    const B = below ? 2 : 18;
    const T = 18;
    const plotT = T + (!near && !below ? lane : 0), plotB = H - B - (below ? lane : 0);
    const y = (v) => plotB - (v - lo) / (hi - lo) * (plotB - plotT);
    const tk = ticks(lo, hi, H > 160 ? 4 : 2);
    // the axis numbers stand inside the column: the left margin is the widest of them
    const L = Math.ceil(Math.max.apply(null, tk.list.map((v) => widthOf(Fmt.n(v), 'mono')).concat([20]))) + 8;
    const n = m.list.length, x = (i) => L + (i + .5) * (w - L - R) / (n + 1);
    const svg = svgOf(w, H, amountSaid(m, Fmt));
    const step = (w - L - R) / (n + 1);
    // the band each day was judged by, as it stood that day
    const segs = [];
    m.list.forEach((dd, i) => { const b = dd.judged || dd.usual; if (b) segs.push({ a: x(i) - step / 2, z: x(i) + step / 2, top: y(b[1]), bot: y(b[0]) }); });
    const tx = x(n);
    if (m.judged) segs.push({ a: tx - step / 2, z: tx + step / 2, top: y(m.judged[1]), bot: y(m.judged[0]) });
    stepBand(segs).forEach((p) => svg.appendChild(p));
    tk.list.forEach((v) => {
      svg.appendChild(s('line', { x1: L - 4, x2: w - R, y1: y(v), y2: y(v), class: X + '-grid' }));
      svg.appendChild(txt(L - 8, y(v) + 4, Fmt.n(v), X + '-ax', { 'text-anchor': 'end' }));
    });
    svg.appendChild(s('path', { d: m.list.map((dd, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(dd.rows)).join(''), class: X + '-line' }));
    m.list.forEach((dd, i) => {
      const st = dd.state === 'fine' || !dd.state ? 'fine' : dd.state;
      svg.appendChild(titled(mark(st, x(i), y(dd.rows), st === 'fine' ? 2.6 : 3.4), `${dd.label}: ${Fmt.n(dd.rows)}${dd.word ? ' · ' + dd.word : ''}`));
    });
    // the band's own label above its left end
    if (m.judged) {
      const b0 = m.list[0].judged || m.list[0].usual || m.judged;
      svg.appendChild(txt(x(0) - step / 2, Math.max(12, y(b0[1]) - 6), 'usual ' + Fmt.range(m.judged[0], m.judged[1]), X + '-cap'));
    }
    const f = fallOf(m);
    const said = `${m.label}: ${Fmt.n(m.rows)}`;
    if (near) {
      const py = y(m.rows);
      if (f && m.judged) {
        const by = y(f < 0 ? m.judged[0] : m.judged[1]);
        svg.appendChild(bracket(tx + 14, by, tx + 14, py, tone));
        svg.appendChild(txt(tx + 19, (by + py) / 2 + 4, signed(f, Fmt.n), X + '-val ' + X + '-t-' + tone));
      }
      svg.appendChild(odd(tx, py, tone, said));
      svg.appendChild(oddVal(tx, py + (f > 0 ? -15 : 23), Fmt.n(m.rows), tone));
    } else {
      // far out: the day has a lane of its own beyond a drawn break; the dropped line from the band to it is the fall
      const ly = below ? H - B - 13 : T + 12;
      const cut = below ? plotB + 8 : plotT - 8;
      svg.appendChild(s('line', { x1: L - 4, x2: w - R, y1: cut, y2: cut, class: X + '-cut' }));
      svg.appendChild(breakMark(L - 4, cut, false));
      const by = y(below ? m.judged[0] : m.judged[1]);
      const ey = below ? ly - 12 : ly + 12;
      svg.appendChild(bracket(tx, by, tx, ey, tone));
      svg.appendChild(breakMark(tx, cut - 4, true));
      // the fall's number beside the dropped line, half way along it, clear of the ring and of the day's number
      svg.appendChild(txt(tx - 11, Math.min((by + ey) / 2 + 4, cut - 8), signed(f, Fmt.n), X + '-val ' + X + '-t-' + tone, { 'text-anchor': 'end' }));
      svg.appendChild(odd(tx, ly, tone, said));
      svg.appendChild(oddVal(tx + 16, ly + 4, Fmt.n(m.rows), tone, 'start'));
    }
    if (below) {
      const ly = H - B - 13;
      svg.appendChild(txt(x(0) - step / 2 + 6, ly + 4, Fmt.dayShort(m.list[0].d), X + '-ax', { 'text-anchor': 'start' }));
      svg.appendChild(txt(tx - 18, ly + 4, Fmt.dayShort(m.d), X + '-ax ' + X + '-ax-strong', { 'text-anchor': 'end' }));
    } else {
      svg.appendChild(txt(x(0) - step / 2, H - 3, Fmt.dayShort(m.list[0].d), X + '-ax', { 'text-anchor': 'start' }));
      svg.appendChild(txt(w - 2, H - 3, Fmt.dayShort(m.d), X + '-ax ' + X + '-ax-strong', { 'text-anchor': 'end' }));
    }
    return svg;
  }

  function drawSpread(m, w, extra, tone, Fmt) {
    const H = Math.max(104, 124 + extra), L = 6, R = 6, B = 20, T = 20;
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
    const hgt = (c) => c / most * (base - T - 6);
    const svg = svgOf(w, H, `The ${m.list.length} days before by how many rows, in bins of ${Fmt.n(bw)}; ${amountSaid(m, Fmt)}`);
    if (m.judged) {
      const bx = x(m.judged[0]), bz = x(m.judged[1] + (bw === 1 ? 1 : 0));
      svg.appendChild(s('rect', { x: bx, width: Math.max(2, bz - bx), y: T - 4, height: base - T + 4, class: X + '-band' }));
      svg.appendChild(txt(Math.min(bz, z), T - 8, 'usual ' + Fmt.range(m.judged[0], m.judged[1]), X + '-cap', { 'text-anchor': 'end' }));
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
      const cx = x(k) + (x(k + bw) - x(k)) / 2, cy = base - hgt((bins[k] || []).length) - 12;
      svg.appendChild(odd(cx, cy, tone, `${m.label}: ${Fmt.n(m.rows)}`));
      svg.appendChild(oddVal(cx, cy - 16, Fmt.n(m.rows), tone));
    } else {
      // the day alone beyond a break, one mark on the axis; the gap to the band drawn above the empty stretch, numbered
      const tx = left ? L + 16 : w - R - 16;
      svg.appendChild(odd(tx, base - 12, tone, `${m.label}: ${Fmt.n(m.rows)}`));
      svg.appendChild(oddVal(tx, base + 15, Fmt.n(m.rows), tone));
      svg.appendChild(breakMark(left ? a - 10 : z + 10, base, false));
      if (m.judged) {
        const bx = left ? x(m.judged[0]) : x(m.judged[1] + (bw === 1 ? 1 : 0));
        // above any bar between the day and the band
        const between = Object.keys(bins).filter((k) => { const xx = x(+k); return left ? xx < bx : xx >= bx; }).map((k) => hgt(bins[k].length));
        const gy = clamp(base - 30 - (between.length ? Math.max.apply(null, between) : 0), T + 12, base - 30);
        if (Math.abs(bx - tx) > 30) {
          svg.appendChild(bracket(tx, gy, bx, gy, tone));
          svg.appendChild(txt((tx + bx) / 2, gy - 6, signed(f, Fmt.n), X + '-val ' + X + '-t-' + tone, { 'text-anchor': 'middle' }));
        }
      }
    }
    return svg;
  }

  // ====================================================================================================== SHARE ====
  function shareModel(State, file, finding, t, output, d) {
    let rows = [], title = null, column = null;
    const found = t && t.numbers && t.numbers.found ? t.numbers.found.filter((f) => known(f.share) && f.usual) : [];
    if (found.length) {
      title = found[0].title; column = found[0].column;
      rows = found.map((f) => ({ value: f.value, label: f.label, share: f.share, usual: f.usual, n: f.n, of: f.of, said: f.said, isNew: f.usual[1] === 0 && f.share > 0, spoke: true }));
    }
    const n = finding && finding.numbers;
    column = column || (n && n.cause && n.cause.columns && n.cause.columns[0]) || (file && file.picture && file.picture.column) || null;
    const col = file && column ? (file.values || []).find((c) => c.column === column) : null;
    if (col) {
      title = title || col.title;
      // the other values of the column that moved, after the ones the test named
      col.values.filter((v) => v.off && v.usual && !rows.some((r) => String(r.value) === String(v.value)))
        .forEach((v) => rows.push({ value: v.value, label: v.label, share: v.share, usual: v.usual, n: v.n, isNew: v.usual[1] === 0 && v.share > 0, spoke: !found.length }));
    }
    if (!rows.length) return null;
    const lead = n && n.cause && n.cause.values ? String(n.cause.values[0]).toLowerCase() : null;
    const dev = (r) => Math.abs(gapOf(r));
    rows.forEach((r) => { r.lead = lead !== null && String(r.value).toLowerCase() === lead; });
    rows.sort((p, q) => (q.spoke - p.spoke) || (q.lead - p.lead) || dev(q) - dev(p));
    // each value's own share on each of the 28 days before, where the record keeps the file's day (a step's it doesn't)
    let past = null;
    if (file && file.past && file.past.list && column) {
      past = file.past.list.map((x) => {
        let g = null; try { g = State.file(file.id, x.d); } catch (e) { g = null; }
        const c = g && (g.values || []).find((cc) => cc.column === column);
        return { d: x.d, label: x.label, values: c ? c.values : null };
      }).filter((x) => x.values);
      if (past.length < 3) past = null;
    }
    // a step's rows over time, the same finding's other side
    let stepRows = null;
    if (!file && output && output.past && (output.past.rows || []).length > 2 && known(output.rows)) {
      stepRows = { list: output.past.rows, days: output.past.days, rows: output.rows, usual: n && n.rows ? n.rows.usual : null };
    }
    return { title, column, rows, moved: t && t.overruled ? t.moved : null, heldWhy: t && t.heldWhy, noun: (file && file.noun) || (output && output.noun) || null, past, stepRows, d };
  }
  /** The gap from the band's near end to the day's share. */
  const gapOf = (r) => (r.share < r.usual[0] ? r.share - r.usual[0] : r.share > r.usual[1] ? r.share - r.usual[1] : 0);
  /** Decimals a share is printed at: the band's ends and the share at the same precision, so the bracket adds up. */
  const decOf = (rows) => (rows.some((r) => Math.abs(gapOf(r)) < .1 || r.share < .1 || r.usual[0] < .1) ? 1 : 0);
  const pctAt = (v, dec) => (v * 100).toFixed(dec) + '%';
  const ptsAt = (v, dec) => (Math.abs(v) * 100).toFixed(dec) + ' pt';

  function drawShare(m, w, extra, tone, Fmt) {
    const room = Math.max(0, extra);
    // the values the test named; the column's other values that moved only where there is room for them
    const named = m.rows.filter((r) => r.spoke);
    const show = (room > 40 ? m.rows : named.length ? named : m.rows).slice(0, room > 140 ? 4 : 3);
    const dec = decOf(show);
    const endsOf = (r) => pctAt(r.usual[0], dec).replace('%', '') + DASH + pctAt(r.usual[1], dec);
    const R = Math.ceil(Math.max.apply(null, show.map((r) => Math.max(widthOf(endsOf(r), 'mono'), widthOf(pctAt(r.share, dec), 'val'))))) + 10;
    // the values' names: their labels where every one fits, else their codes where every one fits, else wrapped
    const labW = Math.min(120, Math.round(w * .26));
    const allFit = (key) => show.every((r) => widthOf(String(r[key])) <= labW);
    const nameKey = allFit('label') ? 'label' : allFit('value') ? 'value' : 'label';
    const L = labW + 14;
    const plotW = w - L - R;
    // ONE window for every lane, on round ticks: a gap of 3 points is as long in each lane, its numbers on one axis
    const all = show.flatMap((r) => [r.share, r.usual[0], r.usual[1]]);
    let lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
    const padW = Math.max(.005, (hi - lo) * .1);
    lo = Math.max(0, lo - padW); hi = Math.min(1, hi + padW);
    const tk = ticks(lo, hi, Math.max(2, Math.min(5, Math.floor(plotW / 70))));
    lo = Math.max(0, Math.floor(lo / tk.step + 1e-9) * tk.step); hi = Math.min(1, Math.ceil(hi / tk.step - 1e-9) * tk.step);
    const axTicks = tk.list.filter((v) => v >= lo - 1e-9 && v <= hi + 1e-9);
    const tickSaid = (v) => String(+(v * 100).toFixed(1)) + '%';
    const x = (v) => L + (v - lo) / (hi - lo) * plotW;
    const movedH = m.moved ? 28 : 0;
    // the extras, where there is room: each lane's 28 days, then a step's rows over time
    const trendH = m.past && room > 70 ? clamp(Math.floor((room - 50) / show.length), 34, 64) : 0;
    const stepH = !m.past && m.stepRows && room > 60 ? clamp(room - 20, 64, 120) : 0;
    const laneH = clamp(Math.floor((92 + Math.min(room, 60) - 20 - movedH) / show.length), 36, 58);
    const bandH = Math.round(clamp(laneH * .28, 11, 16));
    const T = 6, axisY = T + laneH * show.length;
    const lanesEnd = axisY + 18;
    const H = lanesEnd + movedH + (trendH ? 12 + trendH * show.length + 14 : 0) + (stepH ? 12 + stepH : 0);
    const label = show.map((r) => `${r.label}: ${Fmt.pct(r.share)} of rows, usually ${Fmt.pctRange(r.usual[0], r.usual[1])}` + (gapOf(r) ? `, ${ptsAt(gapOf(r), 1)} ${gapOf(r) < 0 ? 'under' : 'over'} the band` : '')).join('; ') +
      (m.moved ? `. ${m.heldWhy || ''}` : '');
    const svg = svgOf(w, H, (m.title ? m.title + ': ' : '') + end(label));
    // the shared axis: its grid lines through every lane, its numbers under them, the column's name beside them
    axTicks.forEach((v) => {
      svg.appendChild(s('line', { x1: x(v), x2: x(v), y1: T, y2: axisY, class: X + '-grid' }));
      svg.appendChild(txt(clamp(x(v), L + 12, L + plotW - 12), axisY + 15, tickSaid(v), X + '-ax', { 'text-anchor': 'middle' }));
    });
    svg.appendChild(s('line', { x1: L, x2: L + plotW, y1: axisY, y2: axisY, class: X + '-axis' }));
    if (lo > 1e-6) svg.appendChild(breakMark(L, axisY, false));
    if (m.title) svg.appendChild(titled(txt(labW, axisY + 15, fit([m.title, m.column], labW)[0], X + '-cap', { 'text-anchor': 'end' }), m.title));
    show.forEach((r, i) => {
      const cy = T + laneH * i + laneH / 2 + 5;
      const name = fit([r[nameKey]], labW, 'sans');
      svg.appendChild(titled(lines(labW, cy + 4 - (name.length - 1) * 7, name, X + '-lab' + (r.spoke ? '' : ' ' + X + '-lab-quiet'), { 'text-anchor': 'end' }), r.label + (r.isNew ? ': not seen before' : '')));
      svg.appendChild(s('line', { x1: L, x2: L + plotW, y1: cy, y2: cy, class: X + '-track' }));
      const a = x(r.usual[0]), b = x(r.usual[1]);
      svg.appendChild(titled(s('rect', { x: Math.min(a, b - 3), y: cy - bandH / 2, width: Math.max(3, b - a), height: bandH, rx: 3, class: X + '-band ' + X + '-band-strong' }), 'usually ' + pctAt(r.usual[0], dec) + DASH + pctAt(r.usual[1], dec)));
      const lt = r.spoke ? tone : 'ink';
      const dx = x(r.share), g = gapOf(r);
      if (g) {
        const ex = g < 0 ? a : b;
        const gy = cy - bandH / 2 - 6;
        // the gap as printed: the band's near end less the day's share, both at the precision they are shown at
        const gp = Math.abs((+(r.share * 100).toFixed(dec)) - (+((g < 0 ? r.usual[0] : r.usual[1]) * 100).toFixed(dec)));
        svg.appendChild(bracket(ex, gy, dx, gy, lt));
        const gs = (g < 0 ? MINUS : '+') + gp.toFixed(gp >= 10 ? 0 : 1) + ' pt';
        const gw = widthOf(gs, 'val');
        svg.appendChild(txt(clamp((ex + dx) / 2, L + gw / 2, L + plotW - gw / 2), gy - 6, gs, X + '-val ' + X + '-t-' + lt, { 'text-anchor': 'middle' }));
      }
      svg.appendChild(r.spoke ? odd(dx, cy, lt, `${r.label}: ${Fmt.pct(r.share)}, usually ${Fmt.pctRange(r.usual[0], r.usual[1])}`, 4.5)
        : titled(mark('fine', dx, cy, 4, X + '-m-other'), `${r.label}: ${Fmt.pct(r.share)}, usually ${Fmt.pctRange(r.usual[0], r.usual[1])}`));
      // at the right: the day's share, and under it the band's ends at the same precision
      svg.appendChild(txt(w - 2, cy + 1, pctAt(r.share, dec), X + '-val ' + X + '-t-' + lt, { 'text-anchor': 'end' }));
      svg.appendChild(titled(txt(w - 2, cy + 16, endsOf(r), X + '-ax', { 'text-anchor': 'end' }), 'usually ' + endsOf(r)));
    });
    let y0 = lanesEnd;
    if (m.moved) {
      // what the test moved against the line it holds from: a bar from 0 to 100% of the day's rows
      const yy = y0 + 17;
      const xm = (v) => L + v * plotW;
      svg.appendChild(txt(labW, yy + 4, 'rows moved', X + '-lab', { 'text-anchor': 'end' }));
      svg.appendChild(s('rect', { x: L, y: yy - 4, width: plotW, height: 8, rx: 4, class: X + '-scale' }));
      svg.appendChild(s('rect', { x: L, y: yy - 4, width: Math.max(4, xm(m.moved.share) - L), height: 8, rx: 4, class: X + '-fill ' + X + '-t-' + tone }));
      const hx = xm(m.moved.at);
      svg.appendChild(s('line', { x1: hx, x2: hx, y1: yy - 8, y2: yy + 8, class: X + '-holdline' }));
      svg.appendChild(titled(txt(hx, yy - 11, Fmt.pct(m.moved.at), X + '-ax', { 'text-anchor': 'middle' }), `It holds the day from ${Fmt.pct(m.moved.at)} of rows moved`));
      svg.appendChild(titled(txt(w - 2, yy + 4, Fmt.pct(m.moved.share), X + '-val ' + X + '-t-' + tone, { 'text-anchor': 'end' }), `${Fmt.n(m.moved.n)} of ${Fmt.n(m.moved.of)} rows moved; it holds the day from ${Fmt.pct(m.moved.at)}`));
      y0 += movedH;
    }
    if (trendH) {
      // each lane's own last 28 days: the share a dot a day on the band it was judged by that day, the day ringed
      y0 += 12;
      show.forEach((r, i) => {
        const top = y0 + trendH * i + 4, bot = top + trendH - 10;
        const series = m.past.map((p) => { const v = p.values.find((vv) => String(vv.value) === String(r.value)); return v ? { d: p.d, label: p.label, share: v.share, usual: v.usual } : null; });
        const have = series.filter(Boolean);
        const vs = have.flatMap((p) => [p.share].concat(p.usual || [])).concat([r.share, r.usual[0], r.usual[1]]);
        let a = Math.min.apply(null, vs), z = Math.max.apply(null, vs);
        const pd = Math.max(.002, (z - a) * .12); a -= pd; z += pd;
        const yy = (v) => bot - (v - a) / (z - a) * (bot - top);
        const n = series.length, xx = (k) => L + (k + .5) * plotW / (n + 1);
        const stepW = plotW / (n + 1);
        const segs = [];
        series.forEach((p, k) => { if (p && p.usual) segs.push({ a: xx(k) - stepW / 2, z: xx(k) + stepW / 2, top: yy(p.usual[1]), bot: yy(p.usual[0]) }); });
        segs.push({ a: xx(n) - stepW / 2, z: xx(n) + stepW / 2, top: yy(r.usual[1]), bot: yy(r.usual[0]) });
        const lt = r.spoke ? tone : 'ink';
        const span = have.length ? Fmt.pctRange(Math.min.apply(null, have.map((p) => p.share)), Math.max.apply(null, have.map((p) => p.share))) : '';
        const g = s('g', { role: 'img', 'aria-label': `${r.label} on each of the ${n} days before: ${span}; ${Fmt.pct(r.share)} on the day` });
        stepBand(segs).forEach((p) => g.appendChild(p));
        g.appendChild(s('path', { d: series.map((p, k) => (p ? (k && series[k - 1] ? 'L' : 'M') + xx(k) + ' ' + yy(p.share) : '')).join(''), class: X + '-line' }));
        series.forEach((p, k) => { if (p) g.appendChild(titled(mark('fine', xx(k), yy(p.share), 2.2), `${p.label}: ${Fmt.pct(p.share)}`)); });
        if (series[n - 1]) g.appendChild(s('path', { d: `M${xx(n - 1)} ${yy(series[n - 1].share)}L${xx(n)} ${yy(r.share)}`, class: X + '-line ' + X + '-jump ' + X + '-t-' + lt }));
        g.appendChild(r.spoke ? odd(xx(n), yy(r.share), lt, `${r.label} on the day: ${Fmt.pct(r.share)}`, 3.5) : mark('fine', xx(n), yy(r.share), 3, X + '-m-other'));
        g.appendChild(s('line', { x1: L, x2: L + plotW, y1: bot + 4, y2: bot + 4, class: X + '-track' }));
        const nm = fit([r[nameKey]], labW, 'sans');
        g.appendChild(lines(labW, (top + bot) / 2 + 4 - (nm.length - 1) * 7, nm, X + '-lab ' + X + '-lab-quiet', { 'text-anchor': 'end' }));
        if (i === show.length - 1 && m.past.length) {
          g.appendChild(txt(L, bot + 18, Fmt.dayShort(m.past[0].d), X + '-ax', { 'text-anchor': 'start' }));
          g.appendChild(txt(L + plotW, bot + 18, Fmt.dayShort(m.d), X + '-ax ' + X + '-ax-strong', { 'text-anchor': 'end' }));
        }
        svg.appendChild(g);
      });
      y0 += trendH * show.length + 14;
    }
    if (stepH) {
      // a step: its rows over the days before (the record keeps no daily share for a step), the band of the day
      y0 += 12;
      const sr = m.stepRows, top = y0 + 8, bot = y0 + stepH - 18;
      const vs = sr.list.concat([sr.rows]).concat(sr.usual || []);
      let a = Math.min.apply(null, vs), z = Math.max.apply(null, vs);
      const pd = (z - a) * .22 || 1; a -= pd; z += pd;
      const yy = (v) => bot - (v - a) / (z - a) * (bot - top);
      const n = sr.list.length, xx = (k) => L + (k + .5) * plotW / (n + 1);
      const g = s('g', { role: 'img', 'aria-label': `The step's rows on each of the ${n} days before: ${Fmt.range(Math.min.apply(null, sr.list), Math.max.apply(null, sr.list))}; ${Fmt.n(sr.rows)} on the day` + (sr.usual ? `, usual ${Fmt.range(Math.round(sr.usual[0]), Math.round(sr.usual[1]))}` : '') });
      g.appendChild(txt(labW, (top + bot) / 2 + 4, 'rows', X + '-lab', { 'text-anchor': 'end' }));
      if (sr.usual) {
        g.appendChild(s('rect', { x: L, width: plotW, y: yy(sr.usual[1]), height: Math.max(2, yy(sr.usual[0]) - yy(sr.usual[1])), class: X + '-band' }));
        g.appendChild(s('path', { d: `M${L} ${yy(sr.usual[1])}H${L + plotW}M${L} ${yy(sr.usual[0])}H${L + plotW}`, class: X + '-band-edge' }));
      }
      g.appendChild(s('path', { d: sr.list.map((v, k) => (k ? 'L' : 'M') + xx(k) + ' ' + yy(v)).join('') + `L${xx(n)} ${yy(sr.rows)}`, class: X + '-line' }));
      sr.list.forEach((v, k) => g.appendChild(titled(mark('fine', xx(k), yy(v), 2.2), `${sr.days ? Fmt.dayShort(sr.days[k]) + ': ' : ''}${Fmt.n(v)}`)));
      g.appendChild(titled(mark('fine', xx(n), yy(sr.rows), 3.4, X + '-m-today'), `${Fmt.dayShort(m.d)}: ${Fmt.n(sr.rows)} rows`));
      g.appendChild(txt(w - 2, yy(sr.rows) + 4, Fmt.n(sr.rows), X + '-ax ' + X + '-ax-strong', { 'text-anchor': 'end' }));
      if (sr.days) {
        g.appendChild(txt(L, bot + 16, Fmt.dayShort(sr.days[0]), X + '-ax', { 'text-anchor': 'start' }));
        g.appendChild(txt(L + plotW, bot + 16, Fmt.dayShort(m.d), X + '-ax ' + X + '-ax-strong', { 'text-anchor': 'end' }));
      }
      svg.appendChild(g);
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
    // the counted cells first: no column or row the test spoke about is ever left out of the grid
    const want = (list, idx) => { const hit = list.filter((v) => Object.keys(m.cells).some((k) => k.split('\u0000')[idx] === String(v.value))); return hit.concat(list.filter((v) => hit.indexOf(v) < 0)); };
    const colsAll = want(m.cols, 1), rowsAll = want(m.rows, 0);
    const keep = (list, n) => { const k = list.slice(0, n); return list.filter((v) => k.indexOf(v) >= 0); };
    const cols = keep(colsAll, 5), rows = keep(rowsAll, 4);
    cols.sort((p, q) => m.cols.indexOf(p) - m.cols.indexOf(q)); rows.sort((p, q) => m.rows.indexOf(p) - m.rows.indexOf(q));
    const lab = Math.min(100, Math.round(w * .24));
    const cw = (w - lab - 4) / cols.length;
    const heads = cols.map((c) => fit([c.label, c.value], cw - 6, 'sans'));
    const headLines = Math.max.apply(null, heads.map((x) => x.length));
    const T = 20 + headLines * 14 + 2;
    const keyH = 24;
    const rowH = clamp(Math.floor((Math.max(96, 116 + extra) - T - keyH) / rows.length), 26, 52);
    const H = T + rowH * rows.length + 4 + keyH;
    const hits = Object.keys(m.cells).map((k) => m.cells[k]);
    const svg = svgOf(w, H, `${m.titles[0]} by ${m.titles[1]}. ` + hits.filter((f, i) => hits.indexOf(f) === i).map((f) => cellSaid(f, Fmt, m.noun)).join('. ') + '. A filled cell: a pair never seen before; a dashed one: more than its columns predict; a dash: a pair the test did not count.');
    // the two columns' names at the corner: rows down the left, columns across the top
    svg.appendChild(txt(lab - 8, 12, m.titles[0] + ' ↓', X + '-cap', { 'text-anchor': 'end' }));
    svg.appendChild(txt(lab + 4, 12, m.titles[1] + ' →', X + '-cap'));
    cols.forEach((c, j) => {
      const cx = lab + 4 + cw * j + cw / 2;
      svg.appendChild(titled(lines(cx, 30, heads[j], X + '-lab', { 'text-anchor': 'middle' }), c.label));
    });
    rows.forEach((r, i) => {
      const cy = T + rowH * i;
      const nm = fit([r.label, r.value], lab - 10, 'sans');
      svg.appendChild(titled(lines(lab - 8, cy + rowH / 2 + 4 - (nm.length - 1) * 7, nm, X + '-lab', { 'text-anchor': 'end' }), r.label));
      cols.forEach((c, j) => {
        const x0 = lab + 4 + cw * j;
        const f = m.cells[r.value + '\u0000' + c.value];
        const isNew = f && f.kind === 'pair';
        const cell = s('rect', { x: x0 + 2, y: cy + 2, width: cw - 4, height: rowH - 4, rx: 4, class: X + '-cell' + (f ? ' ' + X + '-cell-hit ' + X + '-t-' + tone + (isNew ? ' ' + X + '-cell-new' : ' ' + X + '-cell-more') : '') });
        svg.appendChild(titled(cell, f ? cellSaid(f, Fmt, m.noun) : `${r.label} with ${c.label}: not counted by the test`));
        if (f) {
          const two = rowH >= 36;
          svg.appendChild(txt(x0 + cw / 2, cy + rowH / 2 + (two ? -1 : 4), Fmt.n(f.rows), X + '-val ' + (isNew ? X + '-on-fill' : X + '-t-' + tone), { 'text-anchor': 'middle' }));
          if (two) svg.appendChild(txt(x0 + cw / 2, cy + rowH / 2 + 13, '~' + Fmt.n(isNew ? 0 : f.predicted), X + '-ax' + (isNew ? ' ' + X + '-on-fill-q' : ''), { 'text-anchor': 'middle' }));
        } else svg.appendChild(txt(x0 + cw / 2, cy + rowH / 2 + 4, DASH, X + '-dash', { 'text-anchor': 'middle', 'aria-hidden': 'true' }));
      });
    });
    // the key: what a filled cell and a dashed one are
    const ky = H - 9;
    const kinds = [];
    if (hits.some((f) => f.kind === 'pair')) kinds.push(['new', X + '-cell-new', 'new pair']);
    if (hits.some((f) => f.kind !== 'pair')) kinds.push(['more', X + '-cell-more', 'above expected']);
    let kx = lab + 6;
    kinds.forEach(([k, cls, word]) => {
      svg.appendChild(s('rect', { x: kx, y: ky - 9, width: 16, height: 11, rx: 3, class: X + '-cell ' + X + '-cell-hit ' + X + '-t-' + tone + ' ' + cls }));
      svg.appendChild(txt(kx + 22, ky, word, X + '-cap'));
      kx += 22 + widthOf(word) + 18;
    });
    svg.appendChild(s('text', { x: kx, y: ky, class: X + '-dash' }, [DASH]));
    svg.appendChild(txt(kx + 12, ky, 'not counted', X + '-cap'));
    return svg;
  }

  // ============================================================================================= A TEST OVER TIME ====
  /** A learned test's own number on each of the days before (the record keeps it every day for a file): a dot a day,
   * the line it speaks past as the record's steps (dashed), the day ringed at the end. Drawn into `svg` between `top`
   * and `bot`. `series` [{ d, label, v, cut }], `today` { v, cut }. */
  function trendRow(svg, o, Fmt) {
    const { series, today, top, bot, L, W, tone, label, said } = o;
    const vs = series.flatMap((p) => [p.v, p.cut]).concat([today.v, today.cut]).filter(known);
    let a = Math.min.apply(null, vs), z = Math.max.apply(null, vs);
    const pd = Math.max(.01, (z - a) * .14); a -= pd; z += pd;
    const yy = (v) => bot - (v - a) / (z - a) * (bot - top);
    const n = series.length, xx = (k) => L + (k + .5) * W / (n + 1), stepW = W / (n + 1);
    const g = s('g', { role: 'img', 'aria-label': said });
    g.appendChild(s('line', { x1: L, x2: L + W, y1: bot + 4, y2: bot + 4, class: X + '-track' }));
    // where it speaks, day by day: a dashed stepped line
    let cut = '';
    series.concat([today]).forEach((p, k) => { if (known(p.cut)) cut += `${cut ? 'L' : 'M'}${xx(k) - stepW / 2} ${yy(p.cut)}L${xx(k) + stepW / 2} ${yy(p.cut)}`; });
    if (cut) g.appendChild(titled(s('path', { d: cut, class: X + '-cutline' }), 'Where it speaks, as it stood each day'));
    g.appendChild(s('path', { d: series.map((p, k) => (k ? 'L' : 'M') + xx(k) + ' ' + yy(p.v)).join(''), class: X + '-line' }));
    series.forEach((p, k) => g.appendChild(titled(mark(p.spoke ? 'unusual' : 'fine', xx(k), yy(p.v), p.spoke ? 3.2 : 2.2), `${p.label}: ${p.v.toFixed(2)}`)));
    g.appendChild(s('path', { d: `M${xx(n - 1)} ${yy(series[n - 1].v)}L${xx(n)} ${yy(today.v)}`, class: X + '-line ' + X + '-jump ' + X + '-t-' + tone }));
    g.appendChild(odd(xx(n), yy(today.v), tone, `${Fmt.dayShort(o.d)}: ${today.v.toFixed(2)}`, 3.5));
    if (known(today.cut)) g.appendChild(txt(L + W + 8, yy(today.cut) + 4, today.cut.toFixed(2), X + '-ax'));
    g.appendChild(txt(L, bot + 18, Fmt.dayShort(series[0].d), X + '-ax', { 'text-anchor': 'start' }));
    g.appendChild(txt(L + W, bot + 18, Fmt.dayShort(o.d), X + '-ax ' + X + '-ax-strong', { 'text-anchor': 'end' }));
    if (label) g.appendChild(txt(L, top - 4, label, X + '-cap'));
    svg.appendChild(g);
  }
  /** A learned test's number on each of the 28 days before, from State.learned day by day. */
  function testPast(State, id, file, test) {
    const past = file && file.past && file.past.list;
    if (!past) return null;
    const list = past.map((p) => {
      let l = null; try { l = (State.learned(id, p.d) || []).find((q) => q.id === test); } catch (e) { l = null; }
      const n = l && l.numbers;
      if (!n) return null;
      if (test === 'classifier' && known(n.auc)) return { d: p.d, label: p.label, v: n.auc, cut: Math.max(.7, known(n.floor) ? n.floor + .05 : .7), spoke: !!n.speaks };
      if (test === 'forest' && known(n.score)) return { d: p.d, label: p.label, v: n.score, cut: n.cut, spoke: !!n.speaks };
      return null;
    }).filter(Boolean);
    return list.length > 5 ? list : null;
  }

  // =========================================================================================== ROWS TOLD APART ====
  function drawApart(nb, w, extra, tone, Fmt) {
    const k = Math.round(nb.auc * 100), floor = known(nb.floor) ? Math.round(nb.floor * 100) : null;
    const cols = (nb.columns || []).slice(0, 3);
    const like = nb.like || [];
    // a hundred squares, ten by ten, filled a row at a time from the bottom: the line above the fifth row is a coin
    const size = clamp(Math.floor((96 + Math.min(extra, 40) * .45) / 10), 8, 14);
    const gap = 2, cell = size + gap, side = cell * 10 - gap;
    // with room: the test's own number on each of the days before, under the block
    const trendH = nb.past && extra > 50 ? clamp(extra - 24, 44, 110) : 0;
    const T = 10, H = T + side + 8 + (trendH ? 28 + trendH : 0);
    const label = `Shown a row of the day and a row of a like day, the test tells them apart ${k} times in 100; a coin would be right 50 times` +
      (floor !== null ? `, and the same test on shuffled rows reaches ${floor}` : '') + `. Against ${Fmt.plural(like.length || nb.days, 'like day')}` +
      (like.length ? ` (${like.map((d) => Fmt.day(d)).join(', ')})` : '') + `, ${Fmt.n(nb.n)} rows a side.` +
      (cols.length ? ` What tells them apart most: ${cols.map((c) => c.title).join(', ')}.` : '');
    const svg = svgOf(w, H, label);
    const x0 = 2, y0 = T;
    const at = (i) => ({ x: x0 + (i % 10) * cell, y: y0 + (9 - Math.floor(i / 10)) * cell });
    for (let i = 0; i < 100; i++) {
      const p = at(i), n = i + 1;
      const coin = n <= 50, lit = n <= k, shuffled = floor !== null && n > 50 && n <= floor;
      const cls = X + '-sq' + (coin && lit ? ' ' + X + '-sq-coin' : lit ? ' ' + X + '-sq-on ' + X + '-t-' + tone : coin ? ' ' + X + '-sq-coin' : '');
      svg.appendChild(s('rect', { x: p.x, y: p.y, width: size, height: size, rx: 2, class: cls }));
      if (shuffled) svg.appendChild(titled(s('rect', { x: p.x + .5, y: p.y + .5, width: size - 1, height: size - 1, rx: 2, class: X + '-sq-shuffled' }), `Shuffled rows reach ${floor} in 100`));
    }
    // the coin line, across the block above the fifth row, and its number
    const cy = y0 + 5 * cell - gap / 2;
    svg.appendChild(s('line', { x1: x0 - 4, x2: x0 + side + 4, y1: cy, y2: cy, class: X + '-coin' }));
    const rx = x0 + side + 10;
    // the coin's 50 just under its line; what shuffled rows reach beside its row, above the line
    svg.appendChild(titled(txt(rx, cy + 14, '50', X + '-ax'), 'A coin: 50 in 100'));
    if (floor !== null && floor > 50) {
      const fr = Math.floor((floor - 1) / 10);
      const fy = Math.min(y0 + (9 - fr) * cell + size / 2 + 4, cy - 4);
      svg.appendChild(titled(txt(rx, fy, String(floor), X + '-ax ' + X + '-ax-shuffled'), `Shuffled rows reach ${floor} in 100`));
    }
    // the day's count, large, level with the top of what is lit
    const kr = Math.floor((k - 1) / 10), ky = y0 + (9 - kr) * cell;
    const bigX = rx + 26;
    svg.appendChild(txt(bigX, Math.max(ky + 18, 26), String(k), X + '-big ' + X + '-t-' + tone));
    svg.appendChild(txt(bigX, Math.max(ky + 18, 26) + 16, 'in 100', X + '-cap'));
    // right: what tells the rows apart, ranked, the name over its bar where it would not fit beside it
    const bx = bigX + Math.max(widthOf(String(k), 'mono') * 2, widthOf('in 100')) + 22, bw = w - bx - 2;
    if (cols.length && bw > 70) {
      const maxS = Math.max.apply(null, cols.map((c) => c.share)) || 1;
      const nameW = Math.min(96, Math.round(bw * .46));
      const over = cols.some((c) => widthOf(c.title) > nameW - 6);
      const rowH = over ? 34 : 24;
      cols.forEach((c, i) => {
        const y = y0 + 4 + i * rowH;
        const nm = over ? [c.title] : fit([c.title], nameW - 6);
        svg.appendChild(titled(lines(bx, y + 10, nm, X + '-lab' + (i ? ' ' + X + '-lab-quiet' : '')), c.title));
        const barX = over ? bx : bx + nameW, barY = over ? y + 16 : y + 2;
        svg.appendChild(titled(s('rect', { x: barX, y: barY, width: Math.max(3, (w - 2 - barX) * c.share / maxS), height: 9, rx: 2, class: X + '-bar' + (i === 0 ? ' ' + X + '-bar-lead' : '') }), `${c.title}: ranked ${i + 1} of what tells the rows apart`));
      });
    }
    if (trendH) {
      const top = T + side + 8 + 24, Wt = w - 44;
      trendRow(svg, { series: nb.past, today: { v: nb.auc, cut: Math.max(.7, known(nb.floor) ? nb.floor + .05 : .7) }, top, bot: top + trendH - 20, L: 2, W: Wt, tone, d: nb.d,
        label: Fmt.n(nb.past.length) + ' days', said: `Told apart on each of the ${nb.past.length} days before: ${nb.past.map((p) => p.v.toFixed(2)).join(', ')}; ${nb.auc} on the day. The dashed line: where it speaks.` }, Fmt);
    }
    return svg;
  }

  // ================================================================================================= WHOLE DAY ====
  /** A contributor's name in two parts: "Hosting × Lifecycle", from the record's own titles. */
  const pairName = (t) => (t.titles && t.titles.length ? t.titles.join(' ' + TIMES + ' ') : t.name);
  function drawWhole(nb, w, extra, tone, Fmt) {
    const top = (nb.top || []).slice(0, 3);
    const scores = (nb.scores || []).filter(known);
    const stripH = clamp(Math.round(50 + Math.min(extra, 40) * .55), 44, 100);
    const trendH = nb.past && extra > 50 ? clamp(extra - 34, 44, 110) : 0;
    const barH = 18;
    const T = 22, base = T + stripH;
    const overAll = top.length && Math.max.apply(null, top.map((t) => widthOf(pairName(t)))) + 12 > w * .58;
    const barsEnd = base + 20 + (top.length ? 8 + top.length * (barH + (overAll ? 12 : 0)) : 0);
    const H = barsEnd + (trendH ? 28 + trendH : 0);
    const vals = scores.concat([nb.score, nb.cut].filter(known));
    let lo = Math.floor(Math.min.apply(null, vals) * 100 - 1) / 100, hi = Math.ceil(Math.max.apply(null, vals) * 100 + 1) / 100;
    const L = 2, R = 22;
    const x = (v) => L + (v - lo) / (hi - lo) * (w - L - R);
    const higher = nb.higher;
    const label = `The day as a whole scored ${nb.score}; ` + (higher === 0 ? `past all ${Fmt.n(nb.days)} days before` : `${Fmt.n(higher)} of the ${Fmt.n(nb.days)} days before scored as high or higher`) +
      (nb.from && nb.to ? ` (${Fmt.day(nb.from)} to ${Fmt.day(nb.to)})` : '') + (known(nb.cut) ? `; it speaks past ${nb.cut}` : '') + '.' +
      (top.length ? ' What sets it apart most: ' + top.map((t) => t.said || t.name).join('; ') + '.' : '');
    const svg = svgOf(w, H, label);
    const bins = {}, bw = Math.max(2, x(.01) - x(0) - 1.5);
    scores.forEach((v) => { const k = Math.round(v * 100); bins[k] = (bins[k] || 0) + 1; });
    const maxB = Math.max.apply(null, Object.values(bins).concat([1]));
    Object.keys(bins).forEach((k) => { const hh = Math.max(1.5, bins[k] / maxB * (stripH - 6)); svg.appendChild(titled(s('rect', { x: x(k / 100) - bw / 2, y: base - hh, width: bw, height: hh, rx: 1, class: X + '-bar ' + X + '-bar-quiet' }), `${(k / 100).toFixed(2)}: ${Fmt.plural(bins[k], 'day')}`)); });
    svg.appendChild(s('line', { x1: L, x2: w - R, y1: base, y2: base, class: X + '-axis' }));
    // the axis's two ends, and how many days it holds
    svg.appendChild(txt(L, base + 15, lo.toFixed(2), X + '-ax'));
    svg.appendChild(txt(w - R, base + 15, hi.toFixed(2), X + '-ax', { 'text-anchor': 'end' }));
    svg.appendChild(txt((L + w - R) / 2, base + 15, Fmt.n(nb.days) + ' days', X + '-ax', { 'text-anchor': 'middle' }));
    // where the test speaks: a dashed line, its value at its head
    if (known(nb.cut)) {
      const cx = x(nb.cut);
      svg.appendChild(titled(s('line', { x1: cx, x2: cx, y1: T - 6, y2: base, class: X + '-cutline' }), `It speaks past ${nb.cut}`));
      svg.appendChild(txt(cx - 4, T - 9, String(nb.cut), X + '-ax', { 'text-anchor': 'end' }));
    }
    // the day on the axis at its own score, ringed
    const tx = x(nb.score);
    svg.appendChild(odd(tx, base - 10, tone, 'The day: ' + nb.score));
    const say = higher === 0 ? 'past all ' + Fmt.n(nb.days) : Fmt.n(higher) + ' higher';
    const sw = widthOf(say, 'val');
    const sayY = base - 10 - Math.max(18, stripH * .45);
    svg.appendChild(txt(tx + 14 + sw < w ? tx : tx - 2, sayY, say, higher === 0 ? X + '-val ' + X + '-t-' + tone : X + '-ax ' + X + '-ax-strong', { 'text-anchor': tx + 14 + sw < w ? 'start' : 'end' }));
    if (top.length) {
      const y0 = base + 28, maxC = Math.max.apply(null, top.map((t) => t.credit || 0)) || 1;
      const names = top.map(pairName);
      const widest = Math.ceil(Math.max.apply(null, names.map((n) => widthOf(n)))) + 12;
      // the names beside their bars where they fit in a little over half the width, else each over its own bar
      const over = widest > w * .58, nameW = over ? 0 : widest;
      top.forEach((t, i) => {
        const y = y0 + i * (over ? barH + 12 : barH);
        svg.appendChild(titled(txt(L, y + 10, names[i], X + '-lab' + (i ? ' ' + X + '-lab-quiet' : '')), t.said));
        svg.appendChild(titled(s('rect', { x: L + nameW, y: over ? y + 15 : y + 2, width: Math.max(3, (w - nameW - L - R) * (t.credit || 0) / maxC), height: 9, rx: 2, class: X + '-bar' + (i === 0 ? ' ' + X + '-bar-lead' : '') }), t.said));
      });
    }
    if (trendH) {
      const tt = barsEnd + 24;
      trendRow(svg, { series: nb.past, today: { v: nb.score, cut: nb.cut }, top: tt, bot: tt + trendH - 20, L, W: w - L - 44, tone, d: nb.d,
        label: Fmt.n(nb.past.length) + ' days', said: `The day as a whole on each of the ${nb.past.length} days before: ${nb.past.map((p) => p.v.toFixed(2)).join(', ')}; ${nb.score} on the day. The dashed line: where it speaks, as it stood each day.` }, Fmt);
    }
    return svg;
  }

  // ============================================================================================ SCOPE, ONE A KEY ====
  function drawScope(m, w, extra, tone, Fmt) {
    const inScope = m.inScope, missing = m.missing, have = inScope - missing;
    const H = clamp(Math.round(76 + extra * .3), 64, 104), L = 2, R = 2, y0 = Math.round(H / 2) - 2;
    const x = (v) => L + v / Math.max(1, inScope) * (w - L - R);
    const svg = svgOf(w, H, `${Fmt.n(missing)} of the ${Fmt.n(inScope)} keys ${m.againstName ? 'the ' + m.againstName + ' lists ' : ''}in scope have no row` + (known(m.usual) ? `; a day like it has ${Fmt.n(m.usual)}` : '') + '.');
    svg.appendChild(txt(L, 12, 'in scope', X + '-cap'));
    svg.appendChild(txt(w - R, 12, Fmt.n(inScope), X + '-ax', { 'text-anchor': 'end' }));
    svg.appendChild(s('rect', { x: L, y: y0 - 9, width: w - L - R, height: 18, rx: 5, class: X + '-scale' }));
    if (have > 0) svg.appendChild(s('rect', { x: L, y: y0 - 9, width: x(have) - L, height: 18, rx: 5, class: X + '-bar' }));
    if (missing > 0) {
      svg.appendChild(s('rect', { x: x(have), y: y0 - 9, width: Math.max(4, x(inScope) - x(have)), height: 18, rx: 5, class: X + '-miss ' + X + '-t-' + tone }));
      svg.appendChild(txt((x(have) + x(inScope)) / 2, y0 + 28, MINUS + Fmt.n(missing), X + '-val ' + X + '-t-' + tone, { 'text-anchor': 'middle' }));
      if (known(m.usual)) svg.appendChild(txt(L, y0 + 28, 'usual ' + Fmt.n(m.usual), X + '-cap'));
    }
    return svg;
  }
  function drawKeys(m, w, extra, tone, Fmt) {
    const H = clamp(Math.round(84 + extra * .3), 70, 104), lab = 44, L = lab + 8, R = 52;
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
      svg.appendChild(txt(x(m.rows) + 6, rowY[1] + 4, TIMES + (m.rows / m.keys).toFixed(m.rows % m.keys ? 1 : 0), X + '-val ' + X + '-t-' + tone));
    }
    return svg;
  }

  // ========================================================================================== A STATE, DAY BY DAY ====
  /** A check the record gives only a state for: its state on each of the days before, a mark a day, the day ringed. */
  function drawStates(m, w, extra, tone, Fmt) {
    const H = clamp(Math.round(60 + extra * .25), 52, 90), L = 2, R = 4, cy = Math.round(H / 2) + 2;
    const n = m.list.length, x = (i) => L + 6 + i * (w - L - R - 30) / Math.max(1, n);
    const spoke = m.list.filter((p) => p.state === 'held' || p.state === 'unusual').length;
    const svg = svgOf(w, H, `${m.name} on each of the ${n} days before: it spoke on ${spoke}; ${STATE_WORD[m.state] || m.state} on the day.` + (m.why ? ' ' + end(upper(m.why)) : ''));
    svg.appendChild(txt(w - R, 12, `${spoke} of ${n}`, X + '-ax ' + X + '-ax-strong', { 'text-anchor': 'end' }));
    svg.appendChild(s('line', { x1: L, x2: x(n), y1: cy, y2: cy, class: X + '-track' }));
    m.list.forEach((p, i) => svg.appendChild(titled(mark(p.state === 'passed' ? 'fine' : p.state, x(i), cy, p.state === 'passed' ? 2.4 : 3.4), `${p.label}: ${STATE_WORD[p.state] || p.state}`)));
    const tx = x(n);
    const st = m.state === 'passed' ? 'fine' : m.state;
    const g = s('g', { class: X + '-odd ' + X + '-t-' + tone }, [s('circle', { cx: tx, cy, r: 10, class: X + '-ring' })]);
    svg.appendChild(g);
    svg.appendChild(titled(mark(st, tx, cy, 4, X + '-m-today'), `${Fmt.dayShort(m.d)}: ${STATE_WORD[m.state] || m.state}`));
    if (n) svg.appendChild(txt(L, H - 3, Fmt.dayShort(m.list[0].d), X + '-ax'));
    svg.appendChild(txt(tx + 6, H - 3, Fmt.dayShort(m.d), X + '-ax ' + X + '-ax-strong', { 'text-anchor': 'end' }));
    return svg;
  }
  function statesModel(State, id, t, file, d) {
    const past = file && file.past && file.past.list;
    if (!past || !past.length) return null;
    const list = past.map((p) => {
      let ts = null; try { ts = State.tests(id, p.d); } catch (e) { ts = null; }
      const x = ts && ts.find((q) => q.id === t.id);
      if (!x) return null;
      let l = null; try { l = x.kind === 'learned' ? (State.learned(id, p.d) || []).find((q) => q.id === t.id) : null; } catch (e) { l = null; }
      return { d: p.d, label: p.label, state: ranNot(l, x.state) ? 'notRun' : x.state };
    }).filter((p) => p && p.state !== 'off' && p.state !== 'notArrived');
    return list.length ? { list, state: t.state, d, name: nameOf(t), why: t.why } : null;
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
  /** The fifteen checks as marks in two labelled groups. `marks` are { id, kind, state, label, title, badge };
   * `pick` the one drawn. The checks that spoke and the one drawn carry their name under the mark. */
  function stripOf(ctx, marks, pick, onPick, tone, aside) {
    const h = ctx.h, Kit = ctx.Kit;
    const named = (m) => m.id === pick || m.state === 'held' || m.state === 'unusual' || m.state === 'notRun';
    const group = (kind, name) => {
      const mine = marks.filter((m) => m.kind === kind);
      if (!mine.length) return null;
      return h('div.' + X + '-grp', { role: 'group', 'aria-label': name, style: `--n:${mine.length}` },
        h('span.' + X + '-grp-h', { 'aria-hidden': 'true' }, name),
        h('span.' + X + '-marks', null, mine.map((m) => {
          const b = h('button.' + X + '-mk.' + X + '-s-' + m.state + (m.state === 'held' ? '.' + X + '-t-' + tone : ''), {
            type: 'button', 'data-act': 'why-check-' + m.id, 'data-check': m.id, 'aria-pressed': String(m.id === pick), 'aria-label': m.label, title: m.title,
            onclick: () => onPick(m.id) },
          Kit.icon(ICON[m.state] || 's-notjudged', { size: m.state === 'passed' ? 12 : 14 }));
          // under the mark: its name where it spoke or is drawn; on an ordinary day, how many files it could not run on
          const nm = m.badge ? h('span.' + X + '-mk-n.' + X + '-mk-n-q.' + X + '-mk-n-c', { 'aria-hidden': 'true', 'data-pri': '2' }, Kit.icon('s-notjudged', { size: 10 }), h('span.num', null, m.badge))
            : named(m) ? h('span.' + X + '-mk-n' + (m.state === 'notRun' && m.id !== pick ? '.' + X + '-mk-n-q' : ''), { 'aria-hidden': 'true', 'data-pri': m.state === 'notRun' && m.id !== pick ? '1' : '2' }, m.name) : null;
          return h('span.' + X + '-mk-w', null, b, nm);
        })));
    };
    const strip = h('div.' + X + '-strip', null, group('written', 'Written rules'), group('learned', 'Learned tests'), aside || null);
    if (marks.some((m) => named(m) || m.badge)) strip.classList.add(X + '-named');
    const lay = () => layNames(strip);
    root.requestAnimationFrame(lay);
    if (root.ResizeObserver) new root.ResizeObserver(lay).observe(strip);
    return strip;
  }
  /** The names under the marks: centred under each, kept inside the strip; where two would touch, the could-not-run
   * names go (all of them, so none is named and another not), then a later name drops to a second line. */
  function layNames(strip) {
    if (!strip.isConnected) return;
    const sr = strip.getBoundingClientRect();
    if (!sr.width) return;
    const names = Array.prototype.slice.call(strip.querySelectorAll('.' + X + '-mk-n'));
    names.forEach((n) => { n.hidden = false; n.style.transform = ''; n.classList.remove(X + '-mk-n2'); });
    const boxes = () => names.filter((n) => !n.hidden).map((n) => ({ n, r: n.getBoundingClientRect() }));
    // inside the strip
    names.forEach((n) => {
      const r = n.getBoundingClientRect();
      let dx = 0;
      if (r.left < sr.left) dx = sr.left - r.left; else if (r.right > sr.right) dx = sr.right - r.right;
      if (dx) n.style.transform = `translateX(calc(-50% + ${dx}px))`;
    });
    const clash = (list) => { for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const a = list[i].r, b = list[j].r; if (a.right + 6 > b.left && b.right + 6 > a.left && Math.abs(a.top - b.top) < 4) return [list[i], list[j]]; } return null; };
    if (clash(boxes())) names.filter((n) => n.dataset.pri === '1').forEach((n) => { n.hidden = true; });
    let c = clash(boxes()), guard = 0;
    while (c && guard++ < 6) { const later = c[1].n; later.classList.add(X + '-mk-n2'); c = clash(boxes()); }
    strip.classList.toggle(X + '-named2', names.some((n) => !n.hidden && n.classList.contains(X + '-mk-n2')));
    strip.classList.toggle(X + '-named', names.some((n) => !n.hidden));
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

    // the picture each check can draw (null: a check with nothing to draw but its state)
    const models = {};
    function modelOf(t) {
      if (t.id in models) return models[t.id];
      let m = null;
      try {
        if (t.id === 'amount' && file) m = { kind: 'amount', model: amountModel(file) };
        else if (t.id === 'shares') m = { kind: 'share', model: shareModel(State, file, finding, t, output, d) };
        else if (t.id === 'pairs') m = { kind: 'pair', model: pairModel(file, t) };
        else if (t.id === 'classifier' && t.numbers && known(t.numbers.auc) && t.state !== 'notRun') m = { kind: 'apart', model: Object.assign({ d, past: testPast(State, c.id, file, 'classifier') }, t.numbers) };
        else if (t.id === 'forest' && t.numbers && known(t.numbers.score) && (t.numbers.scores || []).length) m = { kind: 'whole', model: Object.assign({ d, past: testPast(State, c.id, file, 'forest') }, t.numbers) };
        else if (t.id === 'scope' && file && file.scope && file.scope.inScope) {
          const p = partOf(finding, 'scope');
          m = { kind: 'scope', model: { inScope: file.scope.inScope, missing: file.scope.missing, againstName: file.scope.againstName, usual: p && p.usual ? Math.round(p.usual[0] + .5) : null } };
        } else if (t.id === 'reconcile' && file && known(file.rows) && file.scope && file.scope.inScope && t.state === 'held') {
          const p = partOf(finding, 'reconcile');
          m = { kind: 'keys', model: { keys: file.scope.inScope, rows: file.rows, said: p ? p.said : t.said } };
        }
        if ((!m || !m.model) && file) m = { kind: 'states', model: statesModel(State, c.id, t, file, d) };
      } catch (e) { m = null; }
      if (m && !m.model) m = null;
      models[t.id] = m;
      return m;
    }

    const leadId = (finding && finding.numbers && finding.numbers.cause && finding.numbers.cause.check) || (finding && finding.checks && finding.checks[0]) || null;
    const spoke = checks.filter((t) => t.state === 'held' || t.state === 'unusual');
    const drawable = (t) => { const m = t && modelOf(t); return m && m.kind !== 'states'; };
    const first = [checks.find((t) => t.id === leadId)].concat(spoke).find(drawable) || checks.find((t) => t.id === leadId) || spoke[0] || null;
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
        return { id: t.id, kind: t.kind, state: st, name: nameOf(t), label: lbl + (file || modelOf(t) ? ' Draw it.' : ''), title: `${nameOf(t)} · ${STATE_WORD[st] || t.word}` + (said ? ' · ' + said : '') + `\n${upper(t.says || t.plain || '')}` };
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
      what.replaceChildren();
      if (t) {
        what.appendChild(h('span.' + X + '-what-g.' + X + '-s-' + t.state + (t.state === 'held' ? '.' + X + '-t-' + tone : ''), { 'aria-hidden': 'true' }, Kit.icon(ICON[t.state] || 's-notjudged', { size: 12 })));
        what.appendChild(h('span', null, nameOf(t)));
        what.title = `${nameOf(t)}, ${kindWord(t)}: ${STATE_WORD[t.state] || t.word}` + (t.said ? ' · ' + t.said : '') + (t.why ? ' · ' + t.why : '');
      }
      stage.replaceChildren();
      if (m) {
        const fig = h('div.' + X + '-fig');
        stage.appendChild(fig);
        // the picture's cap: the paused morning keeps room for the day so far; a past day's may fill its panel
        const cap = ctx.waitsNow ? 120 : 260;
        sized(fig, (w, extra) => {
          const mm = m.model;
          const tn = t.state === 'held' || t.state === 'unusual' ? dayTone : 'ink';
          if (m.kind === 'amount') return view === 'spread' ? drawSpread(mm, w, extra, tn, Fmt) : drawTime(mm, w, extra, tn, Fmt);
          if (m.kind === 'share') return drawShare(mm, w, extra, tn, Fmt);
          if (m.kind === 'pair') return drawPair(mm, w, extra, tn, Fmt);
          if (m.kind === 'apart') return drawApart(mm, w, extra, tn, Fmt);
          if (m.kind === 'whole') return drawWhole(mm, w, extra, tn, Fmt);
          if (m.kind === 'scope') return drawScope(mm, w, extra, tn, Fmt);
          if (m.kind === 'states') return drawStates(mm, w, extra, t.state === 'notRun' ? 'ink' : tn, Fmt);
          return drawKeys(mm, w, extra, tn, Fmt);
        }, m.kind === 'states' || m.kind === 'scope' || m.kind === 'keys' ? 80 : cap);
      } else if (t) {
        // nothing to draw but its state: the mark large, its reason on hover and for a screen reader
        const said = t.why || t.said || t.detail || null;
        stage.appendChild(h('div.' + X + '-none', { role: 'img', 'aria-label': `${nameOf(t)}, ${kindWord(t)}: ${STATE_WORD[t.state] || t.word}` + (said ? '. ' + end(upper(said)) : '.'), title: said || '' },
          h('span.' + X + '-none-g.' + X + '-s-' + t.state, null, Kit.icon(ICON[t.state] || 's-notjudged', { size: 20 })), h('span.' + X + '-none-w', null, STATE_WORD[t.state] || t.word)));
      }
      stripBox.replaceChildren(stripOf(ctx, marks(), pick, (id) => { pick = id; redraw(); const b = stripBox.querySelector(`[data-check="${id}"]`); if (b) b.focus(); }, tone));
    }

    redraw();
    const head = h('div.' + X + '-head', null, h('div.' + X + '-left', null, link, what), right);
    App.add(wrap, head, stage, stripBox);
    return wrap;
  };

  // ================================================================================================ AN ORDINARY DAY ====
  /** An ordinary day: the fifteen marks alone, each the day's files at once; pressing one shows a mark a file. */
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
      const ran = states.filter((x) => x !== 'notRun');
      const notRun = states.length - ran.length;
      // the worst of the files it ran on; the could-not-run ring where it ran on none; the files it could not run on
      // counted on the mark where it ran on some
      const worst = ran.length ? ran.reduce((a, b) => (RANK[b] > RANK[a] ? b : a), 'passed') : 'notRun';
      const ok = ran.filter((x) => x === 'passed').length;
      const name = SHORT[o.id] || upper(o.plain);
      const said = `${name}, ${o.kind === 'written' ? 'written rule' : 'learned test'}: ` + (ran.length ? `as usual on ${ok} of the ${ran.length} files it ran on` : `could not run on any of the ${states.length} files`) +
        (ran.length && notRun ? `; could not run on ${notRun}` : '') + '.';
      return { id: o.id, kind: o.kind, state: worst, name, badge: notRun && ran.length ? String(notRun) : null, label: said + ' Show each file.', title: said };
    });
    let pick = null;
    const box = h('div.' + X + '-stripbox');
    const detail = h('div.' + X + '-files');
    function draw() {
      box.replaceChildren(stripOf(ctx, marks, pick, (id) => { pick = pick === id ? null : id; draw(); const b = box.querySelector(`[data-check="${id}"]`); if (b) b.focus(); }, 'ink'));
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
    return [h('h3.ov-sec-h.' + X + '-checks-h', null, h('span', null, 'Checks'), h('span.' + X + '-count', { title: `Each mark: the day's ${files} files at once` }, files + ' files')), box, detail];
  };

  // ======================================================================================================= MINI ====
  /** The small form of a day's picture, for a hover card: drawn from State.cell(d).lead (its picture and numbers), in
   * the day's tone; null where the lead has no small picture (a pair, a written rule with only a count). Never a row
   * count's curve for a learned test: the picture is the check's. ctx { day, date, cell, width, height }. */
  P.mini = function (ctx) {
    const cell = ctx && ctx.cell, lead = cell && cell.lead;
    if (!lead || !lead.numbers) return null;
    const App = root.App, Fmt = App && App.fmt;
    if (!Fmt) return null;
    const w = Math.max(80, Math.round(ctx.width || 200)), H = Math.max(28, Math.round(ctx.height || 44));
    const tone = cell.tone === 'bad' || (ctx.day && ctx.day.needs) ? 'bad' : lead.level === 'unusual' ? 'warn' : 'ink';
    const n = lead.numbers, said = lead.said || (lead.about && lead.about.name) || '';
    let svg = null;
    try {
      if (lead.picture === 'amount' && n.days && n.days.length && known(n.rows)) {
        const days = n.days.filter((x) => known(x.rows));
        const range = n.range || null;
        const vals = days.map((x) => x.rows).concat(days.flatMap((x) => x.range || [])).concat(range || []);
        let lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
        const far = range && (n.rows < lo - (hi - lo) || n.rows > hi + (hi - lo));
        if (!far) { lo = Math.min(lo, n.rows); hi = Math.max(hi, n.rows); }
        const pd = Math.max(hi - lo, 2) * .12; lo -= pd; hi += pd;
        const lane = far ? 12 : 0, below = far && n.rows < lo;
        const top = 3 + (far && !below ? lane : 0), bot = H - 3 - (below ? lane : 0);
        const y = (v) => bot - (v - lo) / (hi - lo) * (bot - top);
        const step = (w - 16) / (days.length + 1), x = (i) => 2 + (i + .5) * step;
        svg = svgOf(w, H, said, X + '-mini');
        const segs = days.map((dd, i) => (dd.range ? { a: x(i) - step / 2, z: x(i) + step / 2, top: y(dd.range[1]), bot: y(dd.range[0]) } : null)).filter(Boolean);
        stepBand(segs).forEach((p) => svg.appendChild(p));
        svg.appendChild(s('path', { d: days.map((dd, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(dd.rows)).join(''), class: X + '-line' }));
        const tx = x(days.length), ty = far ? (below ? H - 7 : 7) : y(n.rows);
        if (far) { svg.appendChild(s('line', { x1: 2, x2: w - 14, y1: below ? bot + 3 : top - 3, y2: below ? bot + 3 : top - 3, class: X + '-cut' })); }
        svg.appendChild(odd(tx, ty, tone, said, 3));
      } else if (lead.picture === 'share' && known(n.share) && n.usual) {
        const a0 = Math.min(n.share, n.usual[0]), z0 = Math.max(n.share, n.usual[1]);
        const pd = Math.max(.01, (z0 - a0) * .2), lo = Math.max(0, a0 - pd), hi = Math.min(1, z0 + pd);
        const x = (v) => 4 + (v - lo) / (hi - lo) * (w - 8), cy = Math.round(H / 2);
        svg = svgOf(w, H, said, X + '-mini');
        svg.appendChild(s('line', { x1: 2, x2: w - 2, y1: cy, y2: cy, class: X + '-track' }));
        svg.appendChild(s('rect', { x: x(n.usual[0]), width: Math.max(3, x(n.usual[1]) - x(n.usual[0])), y: cy - 6, height: 12, rx: 3, class: X + '-band ' + X + '-band-strong' }));
        const ex = n.share < n.usual[0] ? x(n.usual[0]) : n.share > n.usual[1] ? x(n.usual[1]) : null;
        if (ex !== null) svg.appendChild(bracket(ex, cy - 11, x(n.share), cy - 11, tone));
        svg.appendChild(odd(x(n.share), cy, tone, said, 3.5));
      } else if (lead.picture === 'apart' && known(n.auc)) {
        const k = Math.round(n.auc * 100), sz = Math.max(2, Math.floor((H - 2) / 10) - 1), cl = sz + 1;
        svg = svgOf(Math.min(w, cl * 10 + 4), H, said, X + '-mini');
        for (let i = 0; i < 100; i++) {
          const nn = i + 1, px = 1 + (i % 10) * cl, py = 1 + (9 - Math.floor(i / 10)) * cl;
          svg.appendChild(s('rect', { x: px, y: py, width: sz, height: sz, rx: .6, class: X + '-sq' + (nn <= 50 ? ' ' + X + '-sq-coin' : nn <= k ? ' ' + X + '-sq-on ' + X + '-t-' + tone : '') }));
        }
      } else if (lead.picture === 'whole' && known(n.score) && known(n.highest)) {
        const vals = [n.score, n.highest, n.cut].filter(known);
        const lo = Math.min.apply(null, vals) - .03, hi = Math.max.apply(null, vals) + .01;
        const x = (v) => 4 + (v - lo) / (hi - lo) * (w - 10), cy = H - 8;
        svg = svgOf(w, H, said, X + '-mini');
        svg.appendChild(s('line', { x1: 2, x2: w - 2, y1: cy, y2: cy, class: X + '-axis' }));
        svg.appendChild(s('rect', { x: 2, width: Math.max(2, x(n.highest) - 2), y: cy - 6, height: 6, rx: 1.5, class: X + '-band' }));
        if (known(n.cut)) svg.appendChild(s('line', { x1: x(n.cut), x2: x(n.cut), y1: 3, y2: cy, class: X + '-cutline' }));
        svg.appendChild(odd(x(n.score), cy - 6, tone, said, 3));
      } else if (lead.picture === 'scope' && known(n.inScope) && known(n.missing)) {
        const x = (v) => 2 + v / Math.max(1, n.inScope) * (w - 4), cy = Math.round(H / 2), have = n.inScope - n.missing;
        svg = svgOf(w, H, said, X + '-mini');
        svg.appendChild(s('rect', { x: 2, y: cy - 6, width: w - 4, height: 12, rx: 3, class: X + '-scale' }));
        if (have > 0) svg.appendChild(s('rect', { x: 2, y: cy - 6, width: x(have) - 2, height: 12, rx: 3, class: X + '-bar' }));
        if (n.missing > 0) svg.appendChild(s('rect', { x: x(have), y: cy - 6, width: Math.max(3, x(n.inScope) - x(have)), height: 12, rx: 3, class: X + '-miss ' + X + '-t-' + tone }));
      }
    } catch (e) { svg = null; }
    return svg;
  };
})(window);
