/*
 * Why: a picture that points at the odd thing. The words on screen are labels (at most three words) and numbers; every
 * sentence taken off the screen is in the picture's accessible name and title.
 *
 * One picture, chosen by the check that spoke (a press on the strip draws any other). Two marks are the same on every
 * picture: "usual" is one soft band (the look's data ink at low strength) and only where State gives it (ruling 6, 2);
 * "this day" is a ring holding the day's own glyph: pause bars (waits now), triangle (unusual), ticked box (decided),
 * dot (as usual) (ruling 22). A past day's mark is the drawn check's own state that day (ruling 8).
 *   amount      the 28 days on the band each was judged by; a day far off: the 28 days in the top part, the fall from
 *               the day before's point to the day's through the rest of the height to a labelled line, bracketed and
 *               numbered from the day before (ruling 3). "Over time | Spread" flips to the smooth distribution the file's
 *               panel draws, Charts.usual itself (round 5 ruling 1: one drawing, two callers); where Why's own element is
 *               760 px wide or more the two stand side by side and the switch goes. Under the time axis, the file's own
 *               days of the 28 that needed a look, whichever check spoke (rulings-3, 6).
 *   share       a lane a value on ONE axis, both ends labelled: the band, the day ringed, the gap bracketed in points
 *               from the unrounded record (ruling 7), the number beside the ring where the bracket would be too short.
 *               The column's name is in the head ("SHARES · LAST JOB"). With room: each lane's 28 days, or a step's
 *               rows over time. A learned test that held though it only warns: the rows moved against its line.
 *   pair        the two columns' values as a grid.
 *   told apart  values, not importances (round 5 ruling 3, State.apart): a block a column the test credits (a credit
 *               under 1% left out), a row a value on its own scale from 0 (laneRow, the shares' own lane): the usual a
 *               band, the day's share a grey dot (a ring in tone where it moved), a tick a comparison day, the odd one
 *               (State.apart().odd) taller and in its own state's tone and named in the key ("Feb 20 · in capitals");
 *               a value on one side only first, an open ring at nothing with its word ("Feb 20 only", "new today",
 *               "gone today") said once beside a bracket down its run. How sure, small: a meter to 100 with chance a
 *               line at 50 and "71 in 100". The 28 days (a hairline at chance, "noise" dashed) beside the values in a
 *               room of 760 px or more, else under them only where the panel leaves room.
 *   whole day   the earlier days as a histogram, the recorded cut one dashed line (no ground), the ends "usual" and
 *               "odd", the day in its place, its rank at the record's precision (ruling 24); where the day is a hair
 *               over its cut a lane under the axis magnifies the stretch round the cut, the distance bracketed with its
 *               number (CMDB Sun Mar 17: +0.001); then the values its words name (top[].values) as rows in the same
 *               lane, each on a window round its usual, toned only where it moved; the 28 days as for told apart, each
 *               day's cut a stepped dashed line, "odd above". A threshold is a line (rulings-3, 2).
 *   SMALL FORMS of both: compact keeps four rows, tight three, those that matter taken in turn (a value on one side
 *               only, then one the odd day stands away from or that moved), never none; no 28 days.
 *   scope, one per key   bars, the missing or extra part dashed in tone and numbered.
 *   a check the record gives only a state for: its state on each of the 28 days before, the day ringed.
 * Under the picture the checks the record holds (WRITTEN RULES, LEARNED TESTS), one tab stop with the arrow keys between
 * them (ruling 20); the ones that spoke and the one drawn are named; a check with nothing to judge (State's `empty`, or
 * a learned test that could not run) is the dotted ring, said once: "NOT JUDGED".
 * The pictures grow into the panel's spare height (the room going first to the same finding over time) and give back
 * where the panel would scroll. COMPACT (ruling 11): while the section carries data-fit="compact", the smallest honest
 * form (the picture at its base size, never grown; the strip on one line, no names) is drawn, again when it changes.
 * TIGHT (the panel's own data-fit="tight", fitPanel's last level): the picture from its smallest honest plot (TIGHT:
 * the rows over time 100 px tall, a 64 px plot), grown back at most to its base where room is left, no trend in the
 * head; an ordinary day's files 10 px high.
 * An ordinary day (`extra`): the day's files as small pictures of their last 28 days of rows, grouped by flow, each a
 * press to its file (data-act=why-file, data-file); then the checks, each the day's files at once.
 * OverviewParts.mini(ctx { day, date, cell, width, height }): the small form of the day's picture, for a hover card.
 *
 * Hooks: data-act = hold-cause (the file), why-view-time, why-view-spread, why-check-<id> (a mark of the strip),
 * why-file (a file of an ordinary day).
 * Everything drawn comes from State (STATE.md); nothing is typed in.
 */
(function (root) {
  'use strict';
  const doc = root.document;
  const P = root.OverviewParts = root.OverviewParts || {};
  const NS = 'http://www.w3.org/2000/svg';
  const VIEW_KEY = 'three-jobs:why-view';                    // with the frame's own keys: on the site the prototype shares its origin with the demos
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
  // one face for numbers inside a picture (ruling 22): in a label of words (a cap or a name) each number is a tspan in
  // the mono, tabular; a text that is only a number is drawn in the mono by its own class
  const NUM = /([−+-]?\d[\d,.]*%?)/;
  const mixed = (str) => String(str).split(NUM).filter((p) => p !== '').map((p) => (/^[−+-]?\d/.test(p) ? s('tspan', { class: X + '-num' }, [p]) : p));
  const txt = (x, y, str, cls, more) => s('text', Object.assign({ x, y, class: cls }, more || {}),
    /(^| )wa-(cap|lab)( |$)/.test(cls || '') && /\d/.test(String(str)) ? mixed(str) : [str]);
  /** A plot's range reaches beyond its usual band by half the band's height either side (ruling 12; rulings-3, 2), so the
   *  band is at most half its plot and never the plot's ground. bands: [[lo, hi]...] (null ends left out); returns [lo, hi]. */
  function padBand(lo, hi, bands) {
    const ends = (bands || []).filter((b) => b && known(b[0]) && known(b[1]));
    if (!ends.length) return [lo, hi];
    const b0 = Math.min.apply(null, ends.map((b) => Math.min(b[0], b[1]))), b1 = Math.max.apply(null, ends.map((b) => Math.max(b[0], b[1])));
    const bh = b1 - b0;
    if (!(bh > 0)) return [lo, hi];
    return [Math.min(lo, b0 - bh * .5), Math.max(hi, b1 + bh * .5)];
  }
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
  /** The width of a label of words as drawn: its numbers are the mono's (mixed), the rest the sans. */
  const capWidth = (str) => String(str).split(NUM).filter((p) => p !== '').reduce((a, p) => a + widthOf(p, /^[−+-]?\d/.test(p) ? 'mono' : 'sans'), 0);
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
  function sized(el, draw, hi, still) {
    // `still`: true, drawn at its base and never grown (the compact form); a number, drawn from that extra and grown
    // back at most to its base where the panel has room (the tight form, TIGHT); else it grows and gives back
    const fixedAt = typeof still === 'number' ? still : 0;
    if (typeof still === 'number') still = false;
    let w = 0, wh = 0, extra = fixedAt, tries = 0;
    const lo = fixedAt < 0 ? fixedAt : -40, cap = fixedAt < 0 ? Math.min(0, hi === undefined ? 0 : hi) : hi === undefined ? 240 : hi;
    const paint = () => el.replaceChildren(draw(w, extra));
    // grows (or gives back) by the panel's spare height, measuring again after each paint, all at once (layout is read
    // synchronously, so nothing is painted in between): a few steps at most for one size
    const settle = () => {
      // the compact form (ruling 11): the smallest honest picture, drawn at its own size and never grown; and while the
      // page fits the panel (P.rest) every picture stays at its least, so that the fit is decided at rest
      for (; tries <= 4; tries++) {
        if (still || resting || !el.isConnected) return;
        const sec = el.closest('.ov-sec');
        if (!fixedPanel(sec)) { if (extra !== fixedAt) { extra = fixedAt; paint(); } return; }
        const free = spare(sec);
        const next = Math.max(lo, Math.min(cap, extra + free));
        if (Math.abs(next - extra) < 6 && free >= 0) return;
        extra = next; paint();
      }
      // the steps ran out on a growing step: where the panel now scrolls, give back what it is over by, so that the last
      // paint never leaves the panel over (the spare height's estimate can be off by a section that sits under the foot)
      if (still || resting || !el.isConnected) return;
      const inner = fixedPanel(el.closest('.ov-sec'));
      const over = inner ? inner.scrollHeight - inner.clientHeight : 0;
      if (over > 1 && extra > lo) { extra = Math.max(lo, extra - over); paint(); }
    };
    const go = () => {
      const nw = Math.round(el.clientWidth), nh = root.innerHeight;
      if (!nw || (nw === w && nh === wh)) return;
      w = nw; wh = nh; tries = 0; extra = fixedAt;
      paint();
      root.requestAnimationFrame(() => root.requestAnimationFrame(settle));
    };
    if (root.ResizeObserver) new root.ResizeObserver(go).observe(el);
    root.addEventListener('resize', go);
    root.requestAnimationFrame(go);
    // drawn at once where it already stands in the page (a compact form drawn again while the page fits the panel)
    if (el.isConnected) go();
    // the panel's face is swapped in with a short fade and the parts after this one drawn after it: measure again
    [180, 400, 800].forEach((ms) => root.setTimeout(() => { tries = 0; settle(); }, ms));
    sizers.add({ el, born: Date.now(), rest: () => { if (!still && extra !== lo && w) { extra = lo; paint(); } }, grow: () => { tries = 0; settle(); } });
    return el;
  }
  /** The tight form's fixed extra: the rows over time drawn 100 px tall (a plot of 64 px between its top and its axis),
   *  the spread at its least; every other picture at its own least. */
  const TIGHT = -28;
  /** Is the panel at its last level of fit (views/home.js fitPanel: data-fit="tight" on .ov-panel)? */
  const tightPanel = (el) => { const pn = el && el.closest ? el.closest('.ov-panel') : null; return !!(pn && pn.getAttribute('data-fit') === 'tight'); };
  // The pictures that grow, so that the page's fit rule can put them at rest (base size, no growing) while it decides
  // which sections take their compact form, then let them grow into what is left (views/home.js fitPanel).
  const sizers = new Set();
  let resting = false;
  /** Each picture in the page inside `scope`; one gone from the page for a while is forgotten (one just built, not yet
   *  put in, is kept). */
  const each = (scope, fn) => sizers.forEach((s) => {
    if (!s.el.isConnected) { if (Date.now() - s.born > 5000) sizers.delete(s); return; }
    if (!scope || scope.contains(s.el)) fn(s);
  });
  /** Every picture inside `scope` at its least size (what it may give back, 40 px under its base), synchronously; none
   *  grows until P.grow. So a section folds only where the panel would not fit even with every picture at its least. */
  P.rest = function (scope) {
    resting = true;
    each(scope, (s) => s.rest());
  };
  /** The pictures may grow again into the panel's spare height: at once, in the page's order, each into what the ones
   *  before it left. */
  P.grow = function (scope) {
    resting = false;
    each(scope, (s) => s.grow());
  };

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
  /** The day's own state, the glyph inside its ring on every picture (ruling 22): 'held' (it waits now: the pause bars),
   * 'unusual' (a triangle), 'decided' (a ticked box), 'fine' (a plain dot). Set by the part before each drawing. */
  let DS = 'fine';
  function glyph(state, x, y, r) {
    if (state === 'held') return s('g', null, [s('rect', { x: x - r * .8, y: y - r, width: r * .6, height: r * 2, rx: .6, class: X + '-odd-m' }), s('rect', { x: x + r * .2, y: y - r, width: r * .6, height: r * 2, rx: .6, class: X + '-odd-m' })]);
    if (state === 'unusual') return s('path', { d: `M${x} ${y - r * 1.1}L${x + r * 1.1} ${y + r * .8}L${x - r * 1.1} ${y + r * .8}Z`, class: X + '-odd-m' });
    if (state === 'decided') return s('g', null, [s('rect', { x: x - r * .9, y: y - r * .9, width: r * 1.8, height: r * 1.8, rx: 1.2, class: X + '-odd-s' }), s('path', { d: `M${x - r * .5} ${y}l${r * .38} ${r * .4}l${r * .66} -${r * .78}`, class: X + '-odd-s' })]);
    return s('circle', { cx: x, cy: y, r: r * .62, class: X + '-odd-m' });
  }
  /** This day: a ring in the day's tone holding the day's own glyph, so the eye goes there first. */
  function odd(x, y, tone, t, r0) {
    const r = r0 || 5;
    return titled(s('g', { class: X + '-odd ' + X + '-t-' + tone }, [
      s('circle', { cx: x, cy: y, r: r + (r0 ? 4 : 6), class: X + '-ring' }), glyph(DS, x, y, r)]), t);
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
  /** The same usual as a span along one axis (a share's range on its lane, the usual part of a histogram): the same
   * soft field, its two ends the same edges. Never a pill, a box of another tint or a dashed line (ruling 6). */
  function spanBand(a, z, y0, y1, title, edges) {
    const lo = Math.min(a, z), hi = Math.max(a, z, lo + 2);
    // its edges where the usual ends: its two ends along the axis it spans ('x', the default), its top and foot ('y'),
    // or the far end alone ('end': everything up to a cut)
    const d = edges === 'y' ? `M${lo} ${y0}H${hi}M${lo} ${y1}H${hi}` : edges === 'end' ? `M${hi} ${y0}V${y1}` : `M${lo} ${y0}V${y1}M${hi} ${y0}V${y1}`;
    return titled(s('g', null, [s('rect', { x: lo, y: y0, width: hi - lo, height: y1 - y0, class: X + '-band' }), s('path', { d, class: X + '-band-edge' })]), title);
  }
  /** A usual the record holds as one value: one tick across the lane (ruling 12), in the band's ink. */
  const usualTick = (x, y0, y1, title) => titled(s('rect', { x: x - 1, y: y0, width: 2, height: y1 - y0, rx: 1, class: X + '-band-tick' }), title);

  // ------------------------------------------------------------------------------------------------ the facts ----
  /** Short names, one or two words: the label a check has on the strip, in titles and over its picture. */
  const shortOf = (id) => (root.State && root.State.checkShort ? root.State.checkShort(id) : null);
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
      // a check of a file with no rows had nothing to judge (State's `empty`, ruling 5): never a tick
      const empty = t.empty === true && t.state !== 'held' && t.state !== 'unusual' && t.state !== 'refused';
      const no = empty || ranNot(l, t.state);
      return Object.assign({}, t, { kind: t.kind || 'learned', state: no ? 'notRun' : t.state, why: no ? (empty ? (t.why || 'The file had no rows: nothing to judge') : l.why) : null, empty, numbers: (l && l.numbers) || t.numbers || null,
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
  const nameOf = (t) => t.short || shortOf(t.id) || upper(t.plain || t.id);
  const kindWord = (t) => (t.kind === 'written' ? 'written rule' : 'learned test');

  // ===================================================================================================== AMOUNT ====
  function amountModel(State, file) {
    const past = file.past || {};
    const list = (past.list || []).filter((x) => known(x.rows)).map(function (x) {
      // a day's mark on the rows is the rows check's own state that day (ruling 8), not the day's
      let st = null;
      try { const t = (State.tests(file.id, x.d) || []).find((q) => q.id === 'amount'); st = t ? t.state : null; } catch (e) { st = null; }
      const b = x.judged || x.usual;
      if (!st || st === 'off' || st === 'notArrived') st = b && (x.rows < b[0] || x.rows > b[1]) ? 'unusual' : 'passed';
      return Object.assign({}, x, { check: st === 'refused' ? 'held' : st });
    });
    if (list.length < 3 || !known(file.rows)) return null;
    const judged = past.judged || (file.judged && file.judged.usual) || file.usual || null;
    // has the file done it before (rulings-3, 6): its own days of the 28 that needed a look, whichever check spoke, each
    // with the checks the record names that day (none named: the day's state alone)
    const LOOK = { unusual: 1, held: 1, refused: 1, decided: 1 };
    const looks = (past.list || []).filter((x) => LOOK[x.state]).map(function (x) {
      let spoke = [];
      try { spoke = (State.tests(file.id, x.d) || []).filter((t) => t.state === 'held' || t.state === 'unusual' || t.state === 'refused').map((t) => t.short || shortOf(t.id) || t.plain); } catch (e) { spoke = []; }
      return { d: x.d, label: x.label, state: x.state === 'refused' ? 'held' : x.state, word: x.word, spoke };
    });
    return { list, looks, rows: file.rows, d: file.date || file.day, label: file.label, judged, likeMeans: past.likeMeans || null,
      noun: file.noun || { one: 'row', many: 'rows' }, said: file.said, file };
  }
  /** How far the day is from its band: negative below, positive above, 0 inside. */
  const fallOf = (m) => (!m.judged ? 0 : m.rows < m.judged[0] ? m.rows - m.judged[0] : m.rows > m.judged[1] ? m.rows - m.judged[1] : 0);
  /** The day before's point: the fall is measured from it to the day (ruling 3), so it agrees with the choice's rows. */
  const yesterdayOf = (m) => m.list[m.list.length - 1] || null;
  function amountSaid(m, Fmt) {
    const f = fallOf(m), y1 = yesterdayOf(m);
    const band = m.judged ? `the usual band ${Fmt.range(m.judged[0], m.judged[1])}` : null;
    return `${m.label}: ${Fmt.n(m.rows)} ${m.rows === 1 ? m.noun.one : m.noun.many}` + (f && band ? `, ${Fmt.n(Math.abs(f))} ${f < 0 ? 'below' : 'above'} ${band}` : band ? `, inside ${band}` : '') +
      (f && y1 ? `; ${signed(m.rows - y1.rows, Fmt.n)} from ${Fmt.n(y1.rows)} on ${y1.label || Fmt.day(y1.d)}` : '') +
      (m.said ? `; ${m.said.split(' · ').slice(1).join(' ')}` : '') + (m.likeMeans ? `. The band is learned from ${m.likeMeans.charAt(0).toLowerCase() + m.likeMeans.slice(1)}` : '') + '.';
  }
  const CHECK_WORD = { passed: 'inside its band', unusual: 'unusual', held: 'held the day', notJudged: 'not judged', notRun: 'not judged' };

  function drawTime(m, w, extra, tone, Fmt, compact) {
    const H = Math.max(96, 128 + extra);
    // the file's own days that needed a look, a row of marks under the time axis (rulings-3, 6); not in the compact form.
    // The row is taken out of the plot's height, so the picture is as tall as before
    const looks = !compact ? (m.looks || []).filter((lk) => m.list.some((dd) => dd.d === lk.d)) : [];
    const LB = looks.length ? 14 : 0;
    const vals = m.list.map((x) => x.rows).concat(m.list.flatMap((x) => x.judged || x.usual || [])).concat(m.judged || []);
    let lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    const span = Math.max(hi - lo, 4);
    const near = m.rows >= lo - span * .8 && m.rows <= hi + span * .8;
    if (near) { lo = Math.min(lo, m.rows); hi = Math.max(hi, m.rows); }
    const pad = Math.max(hi - lo, 4) * .14;
    lo -= pad; hi += pad;
    // the band never the plot's whole ground (ruling 12)
    [lo, hi] = padBand(lo, hi, m.list.map((x) => x.judged || x.usual).concat([m.judged]));
    const below = !near && m.rows < lo;
    const f = fallOf(m), y1 = yesterdayOf(m);
    const drop = f && y1 ? m.rows - y1.rows : null;
    const dropSaid = known(drop) ? signed(drop, Fmt.n) : null;
    const T = 16, B = 20 + LB;
    // far off: the 28 days in the top part (the foot, for a day far above), the fall through the rest of the height to
    // a line at the day's own value, labelled: the fall is the tallest stroke of the picture
    const inner = H - T - B;
    const part = near ? inner : clamp(Math.round(inner * .34), 34, 92);
    const plotT = near ? T : below ? T : H - B - part;
    const plotB = near ? H - B : below ? T + part : H - B;
    const y = (v) => plotB - (v - lo) / (hi - lo) * (plotB - plotT);
    const zy = near ? null : below ? H - B - 6 : T + 4;
    const tk = ticks(lo, hi, (plotB - plotT) > 110 ? 4 : (plotB - plotT) >= 50 ? 2 : 1);
    const tlist = tk.list.filter((v) => y(v) >= plotT - 1 && y(v) <= plotB + 1);
    const axisNums = tlist.map((v) => Fmt.n(v)).concat(near ? [] : [Fmt.n(m.rows)]);
    const L = Math.ceil(Math.max.apply(null, axisNums.map((v) => widthOf(v, 'mono')).concat([20]))) + 8;
    const rightW = Math.max(dropSaid ? widthOf(dropSaid, 'val') : 0, near ? 0 : widthOf(Fmt.n(m.rows), 'val'));
    const R = Math.max(30, Math.ceil(rightW) + 32);
    const n = m.list.length, x = (i) => L + (i + .5) * (w - L - R) / (n + 1);
    const step = (w - L - R) / (n + 1);
    const tx = x(n);
    const svg = svgOf(w, H, amountSaid(m, Fmt) + (looks.length ? ` Days of the ${m.list.length} before that needed a look: ` +
      looks.map((lk) => `${lk.label || Fmt.day(lk.d)} (${lk.spoke.length ? lk.spoke.join(', ') : lk.word || STATE_WORD[lk.state] || lk.state})`).join(', ') + '.' : ''));
    // the usual: the band each day was judged by, as it stood that day
    const segs = [];
    m.list.forEach((dd, i) => { const b = dd.judged || dd.usual; if (b) segs.push({ a: x(i) - step / 2, z: x(i) + step / 2, top: y(b[1]), bot: y(b[0]) }); });
    if (m.judged) segs.push({ a: tx - step / 2, z: tx + step / 2, top: y(m.judged[1]), bot: y(m.judged[0]) });
    stepBand(segs).forEach((p) => svg.appendChild(p));
    tlist.forEach((v) => {
      svg.appendChild(s('line', { x1: L - 4, x2: w - R, y1: y(v), y2: y(v), class: X + '-grid' }));
      svg.appendChild(txt(L - 8, y(v) + 4, Fmt.n(v), X + '-ax', { 'text-anchor': 'end' }));
    });
    // the days before: a line, and a mark a day in the rows check's own state that day
    svg.appendChild(s('path', { d: m.list.map((dd, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(dd.rows)).join(''), class: X + '-line' }));
    m.list.forEach((dd, i) => {
      const st = dd.check === 'passed' ? 'fine' : dd.check;
      svg.appendChild(titled(mark(st, x(i), y(dd.rows), st === 'fine' ? 2.6 : 3.6), `${dd.label}: ${Fmt.n(dd.rows)} · ${CHECK_WORD[dd.check] || dd.check}`));
    });
    if (m.judged) {
      const b0 = m.list[0].judged || m.list[0].usual || m.judged;
      svg.appendChild(txt(x(0) - step / 2, Math.max(12, y(b0[1]) - 6), 'usual ' + Fmt.range(m.judged[0], m.judged[1]), X + '-cap'));
    }
    const said = `${m.label}: ${Fmt.n(m.rows)}`;
    const ty = near ? y(m.rows) : zy;
    if (!near) {
      // the day's own line, labelled at the axis; a break in the axis between it and the band's days
      svg.appendChild(s('line', { x1: L - 4, x2: tx - 15, y1: zy, y2: zy, class: X + '-axis' }));
      svg.appendChild(txt(L - 8, zy + 4, Fmt.n(m.rows), X + '-ax ' + X + '-ax-strong', { 'text-anchor': 'end' }));
      const cut = below ? plotB + Math.min(14, (zy - plotB) / 2) : plotT - Math.min(14, (plotT - zy) / 2);
      svg.appendChild(s('line', { x1: L - 4, x2: x(n - 1) - step / 2, y1: cut, y2: cut, class: X + '-cut' }));
      svg.appendChild(breakMark(L + 6, cut, false));
    }
    const bx = tx + 18;
    if (f && y1) {
      // the fall: from the day before's point to the day's, drawn and bracketed beside the day, numbered
      const py = y(y1.rows);
      svg.appendChild(s('path', { d: `M${x(n - 1)} ${py}L${tx} ${ty}`, class: X + '-fall ' + X + '-t-' + tone }));
      svg.appendChild(bracket(bx, py, bx, ty, tone));
      const gy = below ? plotB + Math.min(14, (zy - plotB) / 2) - 4 : plotT - Math.min(14, (plotT - zy) / 2) - 4;
      if (!near) svg.appendChild(breakMark(bx, gy, true));
      let my = near ? (py + ty) / 2 + 4 : below ? Math.min((py + ty) / 2 + 4, zy - 20) : Math.max((py + ty) / 2 + 4, zy + 24);
      // the number never within 4 px of the break's strokes (ruling 22): above them or under them, whichever is nearer
      if (!near && my + 2 > gy - 6 && my - 10 < gy + 10) {
        const up = gy - 8, down = gy + 20;
        my = Math.abs(my - up) <= Math.abs(my - down) && up - 10 > Math.min(py, ty) ? up : down;
      }
      svg.appendChild(titled(txt(bx + 8, my, dropSaid, X + '-val ' + X + '-t-' + tone), `${dropSaid} from ${Fmt.n(y1.rows)} on ${y1.label || Fmt.day(y1.d)}`));
    } else if (y1) {
      svg.appendChild(s('path', { d: `M${x(n - 1)} ${y(y1.rows)}L${tx} ${ty}`, class: X + '-line' }));
    }
    svg.appendChild(odd(tx, ty, tone, said));
    if (near) svg.appendChild(oddVal(tx, ty + (f > 0 ? -16 : 24), Fmt.n(m.rows), tone));
    else svg.appendChild(oddVal(bx + 8, ty + 4, Fmt.n(m.rows), tone, 'start'));
    if (looks.length) {
      // a small mark a day in its state's glyph, under its own day; titled with the day and the check that spoke
      const ly = H - 20;
      looks.forEach((lk) => {
        const i = m.list.findIndex((dd) => dd.d === lk.d);
        const said = `${lk.label || Fmt.day(lk.d)}: ` + (lk.spoke.length ? lk.spoke.join(', ') : (lk.word || STATE_WORD[lk.state] || lk.state));
        svg.appendChild(titled(s('g', { class: X + '-look' }, [s('rect', { x: x(i) - step / 2, y: ly - 7, width: step, height: 14, class: X + '-hit' }), mark(lk.state, x(i), ly, 3.2)]), said));
      });
    }
    svg.appendChild(txt(x(0) - step / 2, H - 3, Fmt.dayShort(m.list[0].d), X + '-ax', { 'text-anchor': 'start' }));
    svg.appendChild(txt(tx + 6, H - 3, Fmt.dayShort(m.d), X + '-ax ' + X + '-ax-strong', { 'text-anchor': 'end' }));
    return svg;
  }

  /**
   * Spread: the days before as the smooth distribution the file's panel draws (round 5 ruling 1: "the distribution we
   * used to have"), the same drawing and not a copy: Charts.usual, with the day's ring wearing the drawn check's state
   * (DS) and the Why's tone. One soft labelled band at most half the plot, the day a ring on a stem from its value, the
   * gap from the day before bracketed with its number, a far day beyond a break on the axis, a young month's few days
   * as dots: all Charts.usual's own (CHARTS.md).
   */
  function drawSpread(m, w, extra, tone) {
    const H = Math.max(104, 124 + extra);
    const C = root.Charts;
    if (!C || !C.usual || !m.file) return s('svg', { width: w, height: 1 });
    return C.usual(m.file, { size: 'hero', height: H, tone: tone === 'ink' ? 'ink' : tone, ring: DS, guess: w, still: true });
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
    rows.forEach(oneUsual);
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
        // the shares check's own state that day: a past day is marked odd only where the check spoke (ruling 8)
        let st = null;
        try { const tt = (State.tests(file.id, x.d) || []).find((q) => q.id === 'shares'); st = tt ? tt.state : null; } catch (e) { st = null; }
        return { d: x.d, label: x.label, values: c ? c.values : null, check: st };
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
  const gapOf = (r) => { const u = r.u || r.usual; return r.share < u[0] ? r.share - u[0] : r.share > u[1] ? r.share - u[1] : 0; };
  /** A usual narrower than two steps of the precision it is printed at is one value, drawn as one tick and printed as
   *  one number (ruling 12): Logging's log-east on Tue Mar 5, 33.17 to 33.32%, is "33.2%". The exact ends stay in the
   *  title. Sets r.u (the usual as drawn) and r.one. */
  function oneUsual(r) {
    const w = r.usual[1] - r.usual[0];
    r.one = w < .002;
    r.u = r.one ? [(r.usual[0] + r.usual[1]) / 2, (r.usual[0] + r.usual[1]) / 2] : r.usual;
    return r;
  }
  /** Decimals a share is printed at: the band's ends and the share at the same precision, so the bracket adds up. */
  const decOf = (rows) => (rows.some((r) => Math.abs(gapOf(r)) < .1 || r.share < .1 || r.usual[0] < .1) ? 1 : 0);
  const pctAt = (v, dec) => (v * 100).toFixed(dec) + '%';
  const ptsAt = (v, dec) => (Math.abs(v) * 100).toFixed(dec) + ' pt';

  /**
   * One value against its usual, on one lane: THE picture of "a value against its usual" on this page (round 5 ruling
   * 3), drawn the same for a share that spoke, for a value a told-apart test leans on and for a value a whole-day test
   * names. Its name at the left; the usual a soft band (one value, one tick); a tick a comparison day where the caller
   * gives them (the odd one toned and taller); the day a ring in its tone where it moved, a grey dot where it did not,
   * an open ring at nothing where the day has none of it; the gap bracketed above the lane with its number; at the
   * right the day's share (and under it the band's ends), or a word where the value stands on one side only.
   * o: { x(v), L, plotW, w, cy, bandH, labW, name, quiet, nameTitle, tone, ring: true | false | 'none', gapSaid(r),
   *      usualTitle, said, right, rightTone, ends, word, wordTone, ticks: [{ share, odd, tone, title }], gapTone }
   */
  function laneRow(svg, r, o) {
    const { x, L, plotW, w, cy, bandH } = o;
    if (o.name !== null && o.name !== undefined) {
      const name = fit([o.name], o.labW, 'sans');
      svg.appendChild(titled(lines(o.labW, cy + 4 - (name.length - 1) * 7, name, X + '-lab' + (o.quiet ? ' ' + X + '-lab-quiet' : ''), { 'text-anchor': 'end' }), o.nameTitle || o.name));
    }
    svg.appendChild(s('line', { x1: L, x2: L + plotW, y1: cy, y2: cy, class: X + '-track' }));
    const u = r.u || null;
    const a = u ? x(u[0]) : null, b = u ? x(u[1]) : null;
    // the usual: a band; one value, one tick (ruling 12)
    if (u) svg.appendChild(r.one ? usualTick(a, cy - bandH / 2, cy + bandH / 2, o.usualTitle) : spanBand(a, b, cy - bandH / 2, cy + bandH / 2, o.usualTitle));
    // the comparison days, a tick each: the quiet ones first, the odd one over them
    (o.ticks || []).slice().sort((p, q) => (p.odd ? 1 : 0) - (q.odd ? 1 : 0)).forEach((t) => {
      const tx = x(t.share), hh = t.odd ? bandH / 2 + 6 : bandH / 2 + 3;
      svg.appendChild(titled(s('line', { x1: tx, x2: tx, y1: cy - hh, y2: cy + hh, class: X + '-tick' + (t.odd ? ' ' + X + '-tick-odd ' + X + '-t-' + (t.tone || 'warn') : '') }), t.title));
    });
    const lt = o.tone || 'ink';
    const dx = x(r.share), g = u ? gapOf(r) : 0;
    if (g && o.gapSaid) {
      const ex = g < 0 ? a : b;
      const gt = o.gapTone || lt;
      const gs = o.gapSaid(r), gw = widthOf(gs, 'val');
      if (Math.abs(ex - dx) >= 14) {
        // the gap, bracketed above the lane; its number clear of the bracket's ends
        const gy = cy - bandH / 2 - 6;
        svg.appendChild(bracket(ex, gy, dx, gy, gt));
        svg.appendChild(txt(clamp((ex + dx) / 2, L + gw / 2, L + plotW - gw / 2), gy - 10, gs, X + '-val ' + X + '-t-' + gt, { 'text-anchor': 'middle' }));
      } else {
        // too short to bracket: the number beside the ring, on the side away from the band
        const toLeft = g < 0 ? dx - 16 - gw > L : dx + 16 + gw > L + plotW;
        svg.appendChild(txt(toLeft ? dx - 16 : dx + 16, cy - 9, gs, X + '-val ' + X + '-t-' + gt, { 'text-anchor': toLeft ? 'end' : 'start' }));
      }
    }
    if (o.ring === 'none') svg.appendChild(titled(s('circle', { cx: dx, cy, r: 4.5, class: X + '-none-ring ' + X + '-t-' + lt }), o.said));
    else if (o.ring) svg.appendChild(odd(dx, cy, lt, o.said, 4.5));
    else svg.appendChild(titled(mark('fine', dx, cy, 4, X + '-m-other'), o.said));
    // at the right: the day's share, and under it the band's ends at the same precision; or a word (one side only)
    if (o.word) svg.appendChild(titled(txt(w - 2, cy + 4, o.word, X + '-cap ' + X + '-word ' + X + '-t-' + (o.wordTone || lt), { 'text-anchor': 'end' }), o.said));
    else if (o.right) svg.appendChild(txt(w - 2, cy + (o.ends ? 1 : 4), o.right, X + '-val ' + X + '-t-' + (o.rightTone || lt), { 'text-anchor': 'end' }));
    if (!o.word && o.ends) svg.appendChild(titled(txt(w - 2, cy + 16, o.ends, X + '-ax', { 'text-anchor': 'end' }), o.usualTitle));
  }

  function drawShare(m, w, extra, tone, Fmt) {
    const room = Math.max(0, extra);
    // the values the test named; the column's other values that moved only where there is room for them
    const named = m.rows.filter((r) => r.spoke);
    const show = (room > 40 ? m.rows : named.length ? named : m.rows).slice(0, room > 140 ? 4 : 3);
    // the gap from the record's unrounded values; the ends printed with one more decimal wherever the ends as printed
    // would not give the gap as printed (rulings-3, 5: Thu Mar 7, 9.07% against 10.24–12.80%, "−1.2 pt")
    const gapPts = (r) => { const g = gapOf(r); return g ? Math.abs(g) * 100 : 0; };
    const gapDec = (r) => (gapPts(r) >= 10 ? 0 : 1);
    const gapSaid = (r) => (gapOf(r) < 0 ? MINUS : '+') + gapPts(r).toFixed(gapDec(r)) + ' pt';
    const addsUp = (r, dc) => {
      const g = gapOf(r);
      if (!g) return true;
      const e = g < 0 ? r.u[0] : r.u[1];
      return Math.abs(+(e * 100).toFixed(dc) - +(r.share * 100).toFixed(dc)).toFixed(gapDec(r)) === gapPts(r).toFixed(gapDec(r));
    };
    let dec = decOf(show);
    while (dec < 3 && show.some((r) => !addsUp(r, dec))) dec++;
    // the band's ends at the share's precision; a usual of one value, that value (ruling 12)
    const endsOf = (r) => (r.one || pctAt(r.u[0], dec) === pctAt(r.u[1], dec) ? pctAt(r.u[0], dec) : pctAt(r.u[0], dec).replace('%', '') + DASH + pctAt(r.u[1], dec));
    const usualTitle = (r) => 'usually ' + (r.one ? (r.usual[0] * 100).toFixed(2) + DASH + (r.usual[1] * 100).toFixed(2) + '%, one value at this precision' : endsOf(r));
    const R = Math.ceil(Math.max.apply(null, show.map((r) => Math.max(widthOf(endsOf(r), 'mono'), widthOf(pctAt(r.share, dec), 'val'))))) + 10;
    // the values' names: their labels where every one fits, else their codes where every one fits, else wrapped
    const labW = Math.min(120, Math.round(w * .26));
    const allFit = (key) => show.every((r) => widthOf(String(r[key])) <= labW);
    const nameKey = allFit('label') ? 'label' : allFit('value') ? 'value' : 'label';
    const L = labW + 14;
    const plotW = w - L - R;
    // ONE window for every lane, on round ticks: a gap of 3 points is as long in each lane, its numbers on one axis
    const all = show.flatMap((r) => [r.share, r.u[0], r.u[1]]);
    let lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
    const padW = Math.max(.005, (hi - lo) * .1);
    lo = Math.max(0, lo - padW); hi = Math.min(1, hi + padW);
    const st = ticks(lo, hi, Math.max(2, Math.min(5, Math.floor(plotW / 70)))).step;
    lo = Math.max(0, Math.floor(lo / st + 1e-9) * st); hi = Math.min(1, Math.ceil(hi / st - 1e-9) * st);
    const axTicks = [];
    for (let v = lo; v <= hi + st * 1e-6; v += st) axTicks.push(+v.toFixed(10));
    const tickSaid = (v) => String(+(v * 100).toFixed(1)) + '%';
    const x = (v) => L + (v - lo) / (hi - lo) * plotW;
    // (the tight form, extra at TIGHT: the moved row closer under the lanes)
    const movedH = m.moved ? (extra <= TIGHT ? 34 : 40) : 0;
    // the extras, where there is room: each lane's 28 days, then a step's rows over time; they take what is left
    const laneH = clamp(Math.floor((92 + Math.min(room, 80) - 20) / show.length), 36, 64);
    const bandH = Math.round(clamp(laneH * .3, 11, 18));
    const T = 6, axisY = T + laneH * show.length;
    const lanesEnd = axisY + 20;
    // the picture grows by at most the room it is given (the panel measures and draws again): what the lanes took, then
    // the extras take what is left
    const laneH0 = clamp(Math.floor(72 / show.length), 36, 64);
    const left = room - (laneH - laneH0) * show.length;
    // (the 28 days' lanes apart by a gap, so one lane's foot number never meets the next one's top; the gaps are paid
    // for out of the room, as the head and foot are)
    const LANE_GAP = 10;
    const tH = Math.min(150, Math.floor((left - 36 - LANE_GAP * (show.length - 1)) / show.length));
    const trendH = m.past && tH >= 34 ? tH : 0;
    const stepH = !m.past && m.stepRows && left - 16 >= 64 ? Math.min(140, left - 16) : 0;
    const H = lanesEnd + movedH + (trendH ? 22 + trendH * show.length + LANE_GAP * (show.length - 1) + 14 : 0) + (stepH ? 16 + stepH : 0);
    const label = show.map((r) => `${r.label}: ${Fmt.pct(r.share)} of rows, usually ${Fmt.pctRange(r.usual[0], r.usual[1])}` + (gapOf(r) ? `, ${gapSaid(r).replace(/^[+−]/, '')} ${gapOf(r) < 0 ? 'under' : 'over'} the band` : '')).join('; ') +
      (m.moved ? `. ${m.heldWhy || ''}` : '');
    const svg = svgOf(w, H, (m.title ? m.title + ': ' : '') + end(label));
    // the shared axis: its grid lines through every lane, its numbers under them, both ends always labelled
    const placed = [];
    axTicks.forEach((v, i) => {
      svg.appendChild(s('line', { x1: x(v), x2: x(v), y1: T, y2: axisY, class: X + '-grid' }));
      const str = tickSaid(v), tw = widthOf(str, 'mono');
      const isEnd = i === 0 || i === axTicks.length - 1;
      const anchor = i === 0 ? 'start' : i === axTicks.length - 1 ? 'end' : 'middle';
      const a = anchor === 'start' ? x(v) : anchor === 'end' ? x(v) - tw : x(v) - tw / 2;
      if (!isEnd && (placed.some((p) => a < p[1] + 10 && a + tw > p[0] - 10) || a < L + 44 || a + tw > L + plotW - 44)) return;
      placed.push([a, a + tw]);
      svg.appendChild(txt(x(v), axisY + 15, str, X + '-ax', { 'text-anchor': anchor }));
    });
    svg.appendChild(s('line', { x1: L, x2: L + plotW, y1: axisY, y2: axisY, class: X + '-axis' }));
    if (lo > 1e-6) svg.appendChild(breakMark(L - 8, axisY, false));
    show.forEach((r, i) => {
      const cy = T + laneH * i + laneH / 2 + 5;
      const lt = r.spoke ? tone : 'ink';
      laneRow(svg, r, { x, L, plotW, w, cy, bandH, labW, name: r[nameKey], quiet: !r.spoke, nameTitle: r.label + (r.isNew ? ': not seen before' : ''), tone: lt,
        ring: !!r.spoke, gapSaid, usualTitle: usualTitle(r), said: `${r.label}: ${Fmt.pct(r.share)}, usually ${Fmt.pctRange(r.usual[0], r.usual[1])}`,
        right: pctAt(r.share, dec), ends: endsOf(r) });
    });
    let y0 = lanesEnd;
    if (m.moved) {
      // what the test moved against the line it holds from: a bar from 0 to 100% of the day's rows; the line's number
      // under the track, never on the bar
      const yy = y0 + 12;
      const xm = (v) => L + v * plotW;
      svg.appendChild(txt(labW, yy + 4, 'rows moved', X + '-lab', { 'text-anchor': 'end' }));
      svg.appendChild(s('rect', { x: L, y: yy - 4, width: plotW, height: 8, rx: 4, class: X + '-scale' }));
      svg.appendChild(s('rect', { x: L, y: yy - 4, width: Math.max(4, xm(m.moved.share) - L), height: 8, rx: 4, class: X + '-fill ' + X + '-t-' + tone }));
      const hx = xm(m.moved.at);
      svg.appendChild(s('line', { x1: hx, x2: hx, y1: yy - 7, y2: yy + 7, class: X + '-holdline' }));
      // the line's own words: what it is, two words and its number (the number in the mono)
      const hw = widthOf('holds at ' + Fmt.pct(m.moved.at));
      svg.appendChild(titled(txt(clamp(hx, L + hw / 2, L + plotW - hw / 2), yy + 21, 'holds at ' + Fmt.pct(m.moved.at), X + '-cap', { 'text-anchor': 'middle' }), `It holds the day from ${Fmt.pct(m.moved.at)} of rows moved`));
      svg.appendChild(titled(txt(w - 2, yy + 4, Fmt.pct(m.moved.share), X + '-val ' + X + '-t-' + tone, { 'text-anchor': 'end' }), `${Fmt.n(m.moved.n)} of ${Fmt.n(m.moved.of)} rows moved; it holds the day from ${Fmt.pct(m.moved.at)}`));
      y0 += movedH;
    }
    if (trendH) {
      // each lane's own last 28 days (ruling 11): the share a dot a day on the usual it was judged by that day, the day
      // ringed. Every lane on ONE span of points, its window round its own band: a jump of three points is as long in
      // each lane; both ends of each window numbered at its left, a break drawn where it does not start at 0; at its
      // right the day's own value on the ring's line, and the lane's name under it, on its series.
      y0 += 8;
      svg.appendChild(txt(labW, y0 + 6, Fmt.n(m.past.length) + ' days', X + '-cap', { 'text-anchor': 'end' }));
      y0 += 14;
      const lanes = show.map((r) => {
        const series = m.past.map((p) => { const v = p.values.find((vv) => String(vv.value) === String(r.value)); return v ? { d: p.d, label: p.label, share: v.share, usual: v.usual } : null; });
        const have = series.filter(Boolean);
        const bands = have.map((p) => p.usual).concat([r.usual]);
        const vs = have.flatMap((p) => [p.share].concat(p.usual || [])).concat([r.share, r.usual[0], r.usual[1]]);
        let a = Math.min.apply(null, vs), z = Math.max.apply(null, vs);
        [a, z] = padBand(a, z, bands);
        const pd = Math.max(.002, (z - a) * .08);
        return { r, series, have, a: a - pd, z: z + pd };
      });
      const NICE = [.005, .01, .02, .025, .05, .1, .2, .25, .5, 1];
      const span = NICE.find((v) => v >= Math.max.apply(null, lanes.map((l) => l.z - l.a)) - 1e-9) || 1;
      const q = span / 10;
      lanes.forEach((l) => {
        let a = Math.floor(((l.a + l.z) / 2 - span / 2) / q + 1e-9) * q;
        if (a + span < l.z) a += q;
        l.lo = clamp(+a.toFixed(6), 0, Math.max(0, 1 - span)); l.hi = +(l.lo + span).toFixed(6);
      });
      const nameW = R - 2;
      show.forEach((r, i) => {
        const { series, have, lo: a, hi: z } = lanes[i];
        const top = y0 + (trendH + LANE_GAP) * i + 4, bot = top + trendH - 10;
        const yy = (v) => bot - (v - a) / (z - a) * (bot - top);
        const n = series.length, xx = (k) => L + (k + .5) * plotW / (n + 1);
        const stepW = plotW / (n + 1);
        const segs = [];
        series.forEach((p, k) => { if (p && p.usual) segs.push({ a: xx(k) - stepW / 2, z: xx(k) + stepW / 2, top: yy(p.usual[1]), bot: yy(p.usual[0]) }); });
        segs.push({ a: xx(n) - stepW / 2, z: xx(n) + stepW / 2, top: yy(r.usual[1]), bot: yy(r.usual[0]) });
        const lt = r.spoke ? tone : 'ink';
        const lowS = have.length ? Math.min.apply(null, have.map((p) => p.share)) : null, highS = have.length ? Math.max.apply(null, have.map((p) => p.share)) : null;
        const g = s('g', { role: 'img', 'aria-label': `${r.label} on each of the ${n} days before: ${have.length ? Fmt.pctRange(lowS, highS) : ''}; ${Fmt.pct(r.share)} on the day. Drawn from ${tickSaid(a)} to ${tickSaid(z)}.` });
        stepBand(segs).forEach((p) => g.appendChild(p));
        // the window's own axis: a hairline at its left, its two ends numbered, a break where it does not start at 0
        g.appendChild(s('line', { x1: L, x2: L, y1: top, y2: bot + 4, class: X + '-axis' }));
        g.appendChild(s('line', { x1: L, x2: L + plotW, y1: bot + 4, y2: bot + 4, class: X + '-track' }));
        g.appendChild(txt(L - 10, top + 4, tickSaid(z), X + '-ax', { 'text-anchor': 'end' }));
        g.appendChild(txt(L - 10, bot + 4, tickSaid(a), X + '-ax', { 'text-anchor': 'end' }));
        if (a > 1e-6) g.appendChild(breakMark(L, bot - 6, true));
        g.appendChild(s('path', { d: series.map((p, k) => (p ? (k && series[k - 1] ? 'L' : 'M') + xx(k) + ' ' + yy(p.share) : '')).join(''), class: X + '-line' }));
        series.forEach((p, k) => {
          if (!p) return;
          const spoke = m.past[k].check === 'unusual' || m.past[k].check === 'held';
          const off = spoke && p.usual && (p.share < p.usual[0] || p.share > p.usual[1]);
          g.appendChild(titled(mark(off ? 'unusual' : 'fine', xx(k), yy(p.share), off ? 3 : 2.2), `${p.label}: ${Fmt.pct(p.share)}` + (p.usual ? `, usually ${Fmt.pctRange(p.usual[0], p.usual[1])}` : '')));
        });
        const ty = yy(r.share);
        if (series[n - 1]) g.appendChild(s('path', { d: `M${xx(n - 1)} ${yy(series[n - 1].share)}L${xx(n)} ${ty}`, class: X + '-line ' + X + '-jump ' + X + '-t-' + lt }));
        g.appendChild(r.spoke ? odd(xx(n), ty, lt, `${r.label} on the day: ${Fmt.pct(r.share)}`, 3.5) : mark('fine', xx(n), ty, 3, X + '-m-other'));
        // at the right, on the ring's line: the day's own value, and the lane's name under it (above it where the ring
        // stands low in its lane)
        const vy = clamp(ty + 4, top + 8, bot + 4);
        const nmUp = vy + 15 > bot + 10;
        g.appendChild(txt(w - 2, vy, pctAt(r.share, dec), X + '-val ' + X + '-t-' + lt, { 'text-anchor': 'end' }));
        g.appendChild(titled(txt(w - 2, nmUp ? vy - 15 : vy + 15, fit([r[nameKey], r.value], nameW, 'sans')[0], X + '-lab ' + X + '-lab-quiet', { 'text-anchor': 'end' }), r.label));
        if (i === show.length - 1 && m.past.length) {
          g.appendChild(txt(L, bot + 18, Fmt.dayShort(m.past[0].d), X + '-ax', { 'text-anchor': 'start' }));
          g.appendChild(txt(L + plotW, bot + 18, Fmt.dayShort(m.d), X + '-ax ' + X + '-ax-strong', { 'text-anchor': 'end' }));
        }
        svg.appendChild(g);
      });
      y0 += trendH * show.length + LANE_GAP * (show.length - 1) + 14;
    }
    if (stepH) {
      // a step: its rows over the days before (the record keeps no daily share for a step), the usual of the day. Its
      // ring is the rows' own state (ruling 9): they were as usual, a plain dot in neutral ink
      y0 += 8;
      const sr = m.stepRows, top = y0 + 10, bot = y0 + stepH - 18;
      const vs = sr.list.concat([sr.rows]).concat(sr.usual || []);
      let a = Math.min.apply(null, vs), z = Math.max.apply(null, vs);
      const pd = (z - a) * .18 || 1; a -= pd; z += pd;
      [a, z] = padBand(a, z, [sr.usual]);
      const yy = (v) => bot - (v - a) / (z - a) * (bot - top);
      const n = sr.list.length, xx = (k) => L + (k + .5) * plotW / (n + 1);
      const lowR = Math.min.apply(null, sr.list), highR = Math.max.apply(null, sr.list);
      const inBand = !sr.usual || (sr.rows >= sr.usual[0] - .5 && sr.rows <= sr.usual[1] + .5);
      const g = s('g', { role: 'img', 'aria-label': `The step's rows on each of the ${n} days before: ${Fmt.range(lowR, highR)}; ${Fmt.n(sr.rows)} on the day` + (sr.usual ? `, usual ${Fmt.range(Math.round(sr.usual[0]), Math.round(sr.usual[1]))}` : '') + `. Drawn from ${Fmt.n(Math.round(a))}, not from 0.` });
      g.appendChild(txt(labW, (top + bot) / 2 + 4, 'rows', X + '-lab', { 'text-anchor': 'end' }));
      // the usual: a band at most half the plot (padBand), labelled with its two ends (rulings-3, 2)
      const usualSaid = sr.usual ? `usual ${Fmt.range(Math.round(sr.usual[0]), Math.round(sr.usual[1]))}` : null;
      if (sr.usual) g.appendChild(spanBand(L, L + plotW, yy(sr.usual[1]), Math.max(yy(sr.usual[1]) + 2, yy(sr.usual[0])), usualSaid, 'y'));
      // its axis, not from 0: a hairline at the left with a break
      g.appendChild(s('line', { x1: L, x2: L, y1: top, y2: bot + 4, class: X + '-axis' }));
      g.appendChild(s('line', { x1: L, x2: L + plotW, y1: bot + 4, y2: bot + 4, class: X + '-track' }));
      g.appendChild(breakMark(L, bot - 6, true));
      // the band's label above its top edge (under its foot where the top has no room); at the right the day's number
      const tyR = yy(sr.rows);
      if (usualSaid) {
        const above = yy(sr.usual[1]) - 5 >= top + 2;
        g.appendChild(txt(L + 6, above ? yy(sr.usual[1]) - 5 : Math.min(bot, yy(sr.usual[0]) + 14), usualSaid, X + '-cap'));
      }
      g.appendChild(s('path', { d: sr.list.map((v, k) => (k ? 'L' : 'M') + xx(k) + ' ' + yy(v)).join('') + `L${xx(n)} ${yy(sr.rows)}`, class: X + '-line' }));
      sr.list.forEach((v, k) => g.appendChild(titled(mark('fine', xx(k), yy(v), 2.2), `${sr.days ? Fmt.dayShort(sr.days[k]) + ': ' : ''}${Fmt.n(v)}`)));
      const keep = DS; DS = 'fine';
      g.appendChild(odd(xx(n), yy(sr.rows), 'ink', `${Fmt.dayShort(m.d)}: ${Fmt.n(sr.rows)} rows` + (sr.usual ? (inBand ? ', as usual' : ', outside the usual') : ''), 3.5));
      DS = keep;
      g.appendChild(txt(w - 2, tyR + 4, Fmt.n(sr.rows), X + '-val ' + X + '-t-ink', { 'text-anchor': 'end' }));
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
  /** A learned test's own number on each of the days before (the record keeps it every day for a file), against what it
   * is held against: never a usual range, so never a band or a fill (rulings-3, 2). `hair`: a value drawn as a hairline
   * across the plot with its word (the told-apart test's chance, 50); `edge`: each day's own line as a thin stepped dashed
   * line with its word (the told-apart test: what shuffled rows reached, "noise"; the whole-day test: its cut, "odd
   * above"). A mark a day in the test's recorded state that day, the day ringed at the end. No line the record does not
   * hold (ruling 2). A day far off the others stands beyond a break drawn on the value axis, its segment dashed and its own
   * number beside it (rulings-3, 3).
   * o: { series [{ d, label, v, edge, state, spoke }], today { v, edge }, top, bot, L, W, right, tone, d, label, labelX,
   *      said, hair: { v, word, title } | null, edgeWord, edgeTitle, topNum(z) | null, todayVal, todaySaid, pointSaid(p),
   *      farSaid(p) } */
  function trendRow(svg, o, Fmt) {
    const { series, today, L, W, tone, said } = o;
    let { top, bot } = o;
    // a day far off the others (Tue Feb 20 told apart 100 in 100) never crushes the rest (ruling 8): the axis covers the
    // bulk of the days and the day itself; a far-off day stands at the plot's edge beyond a drawn break, with its number
    const sorted = series.map((p) => p.v).filter(known).sort((p, q) => p - q);
    const qAt = (f) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.round(f * (sorted.length - 1))))];
    const q1 = qAt(.25), q3 = qAt(.75);
    const edgeW = Math.max.apply(null, series.concat([today]).map((p) => (known(p.edge) && known(p.v) ? Math.abs(p.edge - p.v) : 0)).concat([0]));
    const reach = 3 * Math.max(q3 - q1, Math.min(edgeW, .1), .02);
    const farOf = (p) => (p.v > q3 + reach && p.v > today.v ? 'hi' : p.v < q1 - reach && p.v < today.v ? 'lo' : null);
    series.forEach((p) => { p.far = farOf(p); });
    const farHi = series.some((p) => p.far === 'hi'), farLo = series.some((p) => p.far === 'lo');
    if (farHi) top += 16;
    if (farLo) bot -= 16;
    const bulk = series.filter((p) => !p.far);
    const vs = bulk.flatMap((p) => [p.v, p.edge]).concat([today.v, today.edge, o.hair ? o.hair.v : null]).filter(known);
    let a = Math.min.apply(null, vs), z = Math.max.apply(null, vs);
    const pd = Math.max(.01, (z - a) * .1);
    a -= pd; z += pd;
    const yy = (v) => bot - (v - a) / (z - a) * (bot - top);
    const yOf = (p) => (p.far === 'hi' ? top - 14 : p.far === 'lo' ? bot + 14 : yy(p.v));
    const n = series.length, xx = (k) => L + (k + .5) * W / (n + 1), stepW = W / (n + 1);
    const g = s('g', { role: 'img', 'aria-label': said });
    g.appendChild(s('title', null, [said]));
    // the value axis, a hairline at the left; the time axis at the foot
    g.appendChild(s('line', { x1: L, x2: L, y1: farHi ? top - 20 : top, y2: farLo ? bot + 20 : bot + 4, class: X + '-axis' }));
    g.appendChild(s('line', { x1: L, x2: L + W, y1: bot + 4, y2: bot + 4, class: X + '-track' }));
    // what the test is held against: a hairline with its word at the axis
    if (o.hair && known(o.hair.v)) {
      const hy = yy(o.hair.v);
      g.appendChild(titled(s('line', { x1: L, x2: L + W, y1: hy, y2: hy, class: X + '-hair' }), o.hair.title || null));
      g.appendChild(txt(L - 6, hy + 4, o.hair.word, X + '-cap', { 'text-anchor': 'end' }));
    }
    // each day's own line: stepped, dashed, thin (a far-off day's left out with it)
    let ed = '', pen = false, firstEdge = null;
    series.concat([today]).forEach((p, k) => {
      if (p.far || !known(p.edge)) { pen = false; return; }
      const ey = yy(p.edge);
      ed += `${pen ? 'L' : 'M'}${xx(k) - stepW / 2} ${ey}L${xx(k) + stepW / 2} ${ey}`;
      pen = true;
      if (firstEdge === null) firstEdge = { x: xx(k) - stepW / 2, y: ey };
    });
    if (ed) g.appendChild(titled(s('path', { d: ed, class: X + '-thresh' }), o.edgeTitle || null));
    // the breaks: on the value axis, at the cut between the plot and the far-off row
    if (farHi) g.appendChild(breakMark(L, top - 6, true));
    if (farLo) g.appendChild(breakMark(L, bot + 14, true));
    // the line through the days; a segment to or from a far-off day dashed
    series.forEach((p, k) => {
      if (!k) return;
      const q = series[k - 1];
      g.appendChild(s('path', { d: `M${xx(k - 1)} ${yOf(q)}L${xx(k)} ${yOf(p)}`, class: X + '-line' + (p.far || q.far ? ' ' + X + '-far' : '') }));
    });
    series.forEach((p, k) => {
      // a past day is a plain mark in its recorded state: never a ring, which is this day's alone (ruling 8)
      const st = p.state === 'unusual' || p.state === 'held' ? p.state : p.state === 'notJudged' || p.state === 'notRun' ? 'notRun' : 'fine';
      g.appendChild(titled(s('g', null, [mark(st, xx(k), yOf(p), st === 'fine' ? 2.2 : 3.2)]), o.pointSaid ? o.pointSaid(p) : p.label));
      if (p.far) {
        // its own number beside it, in the mono: the one number at that height
        const str = o.farSaid ? o.farSaid(p) : String(p.v);
        const right = xx(k) + 8 + widthOf(str, 'mono') < L + W - 40;
        g.appendChild(txt(right ? xx(k) + 7 : xx(k) - 7, yOf(p) + 4, str, X + '-ax', { 'text-anchor': right ? 'start' : 'end' }));
      }
    });
    const ty = yy(today.v);
    g.appendChild(s('path', { d: `M${xx(n - 1)} ${yOf(series[n - 1])}L${xx(n)} ${ty}`, class: X + '-line ' + X + '-jump ' + X + '-t-' + tone + (series[n - 1].far ? ' ' + X + '-far' : '') }));
    g.appendChild(odd(xx(n), ty, tone, o.todaySaid || Fmt.dayShort(o.d), 3.5));
    if (o.todayVal) g.appendChild(txt(xx(n) + 13, ty + 4, o.todayVal, X + '-val ' + X + '-t-' + tone));
    // the dashed line's word: at its right end where that is clear of the day's number; else just above the line where
    // nothing else is drawn (the first such place from the left); else above its start
    if (ed && o.edgeWord) {
      const ew = widthOf(o.edgeWord), ey = known(today.edge) ? yy(today.edge) : null;
      const rx = L + W + 4;
      const all = series.concat([today]);
      const clearAt = (k) => {
        const p = all[k];
        if (p.far || !known(p.edge)) return null;
        const x0 = xx(k) - stepW / 2 + 2, x1 = x0 + ew, base = yy(p.edge) - 5, bTop = base - 11, bBot = base + 3;
        if (bTop < top - 4 || x1 > L + W) return null;
        for (let j = 0; j < all.length; j++) {
          const q = all[j], qa = xx(j) - stepW / 2, qz = xx(j) + stepW / 2;
          if (qz < x0 - 2 || qa > x1 + 2) continue;
          if (!q.far && known(q.edge) && yy(q.edge) < bBot + 1) return null;
          const qy = j === n ? ty : yOf(q);
          if (xx(j) >= x0 - 8 && xx(j) <= x1 + 8 && qy > bTop - 8 && qy < bBot + 6) return null;
        }
        return { x: x0, y: base };
      };
      let spot = null;
      if (ey !== null && rx + ew <= (o.right || L + W) && Math.abs(ey - ty) >= 14) spot = { x: rx, y: ey + 4 };
      for (let k = 0; !spot && k < all.length; k++) spot = clearAt(k);
      if (!spot && firstEdge) spot = { x: firstEdge.x + 2, y: Math.max(top - 2, firstEdge.y - 5) };
      if (spot) g.appendChild(txt(spot.x, spot.y, o.edgeWord, X + '-cap'));
    }
    // the plot's top as a number, where no far-off day stands there with its own (rulings-3, 3)
    if (o.topNum && !farHi && (o.hair ? yy(o.hair.v) - top > 16 : true)) g.appendChild(txt(L - 6, top + 4, o.topNum(z), X + '-ax', { 'text-anchor': 'end' }));
    g.appendChild(txt(L, o.bot + 18, Fmt.dayShort(series[0].d), X + '-ax', { 'text-anchor': 'start' }));
    g.appendChild(txt(L + W, o.bot + 18, Fmt.dayShort(o.d), X + '-ax ' + X + '-ax-strong', { 'text-anchor': 'end' }));
    if (o.label) g.appendChild(txt(o.labelX !== undefined ? o.labelX : L, o.top - 16, o.label, X + '-cap'));
    svg.appendChild(g);
  }
  /** A learned test's number on each of the 28 days before, from State.learned day by day, with its recorded state, its
   * speaks flag and the line it was held against that day (the shuffled rows' reach, or the cut). */
  function testPast(State, id, file, test) {
    const past = file && file.past && file.past.list;
    if (!past) return null;
    const list = past.map((p) => {
      let l = null; try { l = (State.learned(id, p.d) || []).find((q) => q.id === test); } catch (e) { l = null; }
      const n = l && l.numbers;
      if (!n) return null;
      const base = { d: p.d, label: p.label, state: l.state, spoke: !!n.speaks };
      if (test === 'classifier' && known(n.auc)) return Object.assign(base, { v: n.auc, edge: known(n.floor) ? n.floor : null, floor: n.floor });
      if (test === 'forest' && known(n.score)) return Object.assign(base, { v: n.score, edge: known(n.cut) ? n.cut : null, cut: n.cut, higher: n.higher, days: n.days });
      return null;
    }).filter(Boolean);
    return list.length > 5 ? list : null;
  }
  /** A share of a whole, said once at one precision: "61%", "6.5%", "0.5%". */
  const shareSaid = (v) => { const p = v * 100; return (p >= 10 ? Math.round(p) : +p.toFixed(1)) + '%'; };
  /** A pair's direction and odds, from the record's words ("…together less than usual (odds 0.7×, usually 1.1×)"):
   *  { dir: 'more' | 'less', same } where `same` is odds equal to the usual at the record's precision. */
  function pairDir(said) {
    const m = /(more|less|fewer) than usual/.exec(said || ''), o = /odds ([\d.]+)×,? usually ([\d.]+)×/.exec(said || '');
    return { dir: m ? (m[1] === 'more' ? 'more' : 'less') : null, same: !!(o && o[1] === o[2]) };
  }

  // ======================================================================================= VALUES, NOT IMPORTANCES ====
  // A learned test's finding said by the values it is about (round 5 ruling 3). The bare importances ("share of
  // difference": how much the test leaned on a column, never which way anything moved) are gone: each column the test
  // credits shows its values as rows, each the day's share on that value's usual band, with a tick a comparison day, so
  // that a comparison day that differs shows as ticks standing away from the band. How sure the test is stays, small.
  /** A square of the hundred (the hover card's small form): the n-th of them, the day told apart k in 100. */
  const sqClass = (n, k, tone) => X + '-sq ' + (n <= 50 && n <= k ? X + '-sq-coin ' + X + '-t-' + tone : n <= k ? X + '-sq-on ' + X + '-t-' + tone : X + '-sq-empty');
  /** A contributor's name in two parts: "Hosting × Lifecycle", from the record's own titles. */
  const pairName = (t) => (t.titles && t.titles.length ? t.titles.join(' ' + TIMES + ' ') : t.name);
  /** The day's rank among the days before, at the record's own precision (ruling 24). */
  function rankOf(nb, Fmt) {
    const scores = (nb.scores || []).filter(known);
    const highest = scores.length ? Math.max.apply(null, scores) : nb.highest;
    const dp = (v) => Math.round(v * 100);
    if (nb.higher === 0 && known(highest) && dp(nb.score) > dp(highest)) return { short: 'past all ' + Fmt.n(nb.days), top: true };
    if (nb.higher === 0 && known(highest) && dp(nb.score) === dp(highest)) return { short: 'ties the highest', top: true };
    if (known(nb.higher)) return { short: `above ${Fmt.n(nb.days - nb.higher)} of ${Fmt.n(nb.days)}`, top: false };
    return { short: '', top: false };
  }
  /** A column's credit that rounds to nothing (under 1%) is left out: Found by's 0.5% on Tue Mar 19. */
  const CREDIT_MIN = 0.01;
  /** The tone of a comparison day's own state: amber where it was unusual, ink otherwise (rose is only for what waits). */
  const likeTone = (l) => (l && l.state === 'unusual' ? 'warn' : 'ink');
  const pct1 = (v) => (v * 100).toFixed(1) + '%';
  /** A usual's ends at one decimal; one number where they print the same (ruling 12). */
  const endsSaid = (u) => (pct1(u[0]) === pct1(u[1]) ? pct1(u[0]) : pct1(u[0]).replace('%', '') + DASH + pct1(u[1]));
  /** "Feb 18, 19" or "Jan 19, Feb 2": the comparison days' short names, a month said once. */
  function daysSaid(list) {
    let month = null;
    return list.map((l) => { const [mo, dd] = String(l.short || '').split(' '); const t = mo === month ? dd : l.short; month = mo; return t; }).join(', ');
  }

  /** The told-apart test's finding, from State.apart: the columns it credits, each with its values as rows. */
  function apartModel(State, id, d, t, past) {
    let a = null;
    try { a = State.apart ? State.apart(d, id) : null; } catch (e) { a = null; }
    if (!a) return null;
    const oddTone = likeTone(a.like.find((l) => l.odd));
    const cols = (a.columns || []).filter((c) => (c.credit || 0) >= CREDIT_MIN && (c.values || []).length).map((c) => {
      const rows = c.values.map((v) => {
        const u = v.usual && known(v.usual[0]) ? v.usual : null;
        const r = { value: v.value, label: v.label || String(v.value), share: v.share || 0, usual: u, moved: !!v.moved, only: v.only || null, onlyOn: v.onlyOn || [], n: v.n };
        if (u) oneUsual(r);
        // the odd day is odd in the column whose values make it so (Feb 20's Status): in another column (its Scanner,
        // the same mix as every day) its ticks are as quiet as the others'
        r.ticks = (v.on || []).filter((o) => o && known(o.share)).map((o) => {
          const l = a.like.find((x) => x.d === o.d) || {};
          const oddHere = !!l.odd && !!a.odd && a.odd.column === c.column;
          return { d: o.d, share: o.share, odd: oddHere, tone: oddHere ? oddTone : 'ink', title: `${l.label || o.d}: ${pct1(o.share)}` + (oddHere && l.why ? ` (${l.why})` : '') };
        });
        // what a row is worth showing in a small form: a value on one side only, the odd day's tick standing away from
        // the day's share, a value that moved (round 5 ruling 3)
        const away = r.ticks.some((k) => k.odd && Math.abs(k.share - r.share) > Math.max(0.01, u ? (u[1] - u[0]) * 2 : 0));
        r.matters = !!r.only || r.moved || away;
        return r;
      });
      return { column: c.column, title: c.title, credit: c.credit, counted: c.counted, note: c.note, rows };
    });
    if (!cols.length) return null;
    return { kind: 'apart', d, label: a.label, file: a.file, cols, like: a.like, odd: a.odd, oddTone, sure: a.sure, reading: a.reading,
      auc: a.sure.auc, floor: a.sure.floor, past, state: a.state };
  }

  /** The whole-day test's finding: its score against its cut, and the values its words name against their 28 days. */
  function wholeModel(nb, d, past) {
    const seen = {};
    const rows = [];
    (nb.top || []).filter((t) => !pairDir(t.said).same).forEach((t) => (t.values || []).forEach((v) => {
      const key = v.column + '\u0001' + v.value;
      if (seen[key] || !known(v.share)) return;
      seen[key] = true;
      const u = v.usual && known(v.usual[0]) ? v.usual : null;
      const r = { value: v.value, label: v.label || String(v.value), column: v.column, title: v.title, share: v.share, usual: u, moved: !!v.moved, n: v.n, of: v.of, range: v.range, credit: t.credit, said: t.said };
      if (u) oneUsual(r);
      r.matters = r.moved;
      rows.push(r);
    }));
    // a column a block, in the order the test ranks what it names
    const cols = [];
    rows.forEach((r) => { let c = cols.find((x) => x.column === r.column); if (!c) cols.push(c = { column: r.column, title: r.title, rows: [] }); c.rows.push(r); });
    return Object.assign({}, nb, { kind: 'whole', d, past, cols });
  }

  /**
   * The values as rows, a block a column (round 5 ruling 3), with what keys them above (the day, the comparison days,
   * the usual) and, for the told-apart test, how sure it is under them, small. `form`: 'full', 'compact' or 'tight'
   * (the small forms keep the rows that matter: values on one side only, the odd day's ticks, what moved; never none).
   * Returns { h } after drawing into svg from y0, between x0 and x0 + cw.
   */
  function valueBlocks(svg, vm, x0, y0, cw, tone, Fmt, form) {
    const small = form !== 'full';
    const told = vm.kind === 'apart';
    // the rows to draw: every row in the full form; in a small one those that matter, the most first, never none
    let cols = vm.cols.map((c) => Object.assign({}, c, { rows: c.rows.slice() }));
    if (small) {
      const cap = form === 'tight' ? 3 : 4;
      // the kinds that matter taken in turn (a value on one side only, then one that moved or that the odd day stands
      // away from, and again), so a small form shows both sides of the story: ACTIVE seen on Feb 20 only, and Open
      // where Feb 20 had none
      const pickOf = (c) => {
        const one = c.rows.filter((r) => r.matters && r.only), two = c.rows.filter((r) => r.matters && !r.only), out = [];
        while (one.length || two.length) { if (one.length) out.push(one.shift()); if (two.length) out.push(two.shift()); }
        return out;
      };
      let left = cap;
      cols = cols.map((c) => { const k = pickOf(c).slice(0, Math.max(0, left)); left -= k.length; return Object.assign({}, c, { rows: c.rows.filter((r) => k.indexOf(r) >= 0) }); }).filter((c) => c.rows.length);
      if (!cols.length) cols = [Object.assign({}, vm.cols[0], { rows: vm.cols[0].rows.slice(0, 2) })];
    }
    const rowsAll = cols.flatMap((c) => c.rows);
    // the right column: the day's share, or a word where the value stands on one side only
    const wordOf = (r) => {
      if (r.only === 'today') return 'new today';
      if (r.only === 'comparison') {
        const on = r.onlyOn || [];
        if (told && vm.like && on.length >= vm.like.length) return 'gone today';
        const l = vm.like ? vm.like.find((x) => x.d === on[0]) : null;
        return on.length === 1 && l ? l.short + ' only' : 'earlier only';
      }
      return null;
    };
    const ends = !told;
    const R = Math.ceil(Math.max.apply(null, rowsAll.map((r) => (wordOf(r) ? widthOf(wordOf(r)) : Math.max(widthOf(pct1(r.share), 'val'), ends && r.u ? widthOf(endsSaid(r.u), 'mono') : 0))).concat([30]))) + 10;
    const labW = Math.min(110, Math.round(cw * .26));
    const L = x0 + labW + 12, plotW = Math.max(60, x0 + cw - L - R);
    const laneH = told ? (form === 'tight' ? 20 : 22) : (form === 'tight' ? 30 : 36);
    const bandH = told ? 8 : Math.round(clamp(laneH * .3, 10, 14));
    let y = y0;

    // the key: the day, the comparison days (the odd one named where the eye lands, "Feb 20 · in capitals"), the usual
    const key = [];
    key.push({ kind: 'day', text: Fmt.dayShort(vm.d) });
    if (told && vm.like) {
      const quiet = vm.like.filter((l) => !l.odd), oddL = vm.like.find((l) => l.odd);
      if (quiet.length) key.push({ kind: 'tick', text: daysSaid(quiet), title: 'Compared with ' + quiet.map((l) => l.label + (l.word ? ' (' + l.word.toLowerCase() + ')' : '')).join(', ') });
      if (oddL) key.push({ kind: 'odd', text: oddL.short + (vm.odd && vm.odd.said ? ' · ' + vm.odd.said : ''), title: `${oddL.label}, a day it was compared with, was itself ${oddL.word ? oddL.word.toLowerCase() : 'off'}` + (vm.odd ? `: ${vm.odd.title} written ${vm.odd.said.replace(/^in /, 'in ')} (${(vm.odd.values || []).join(', ')}), ${Math.round((vm.odd.share || 0) * 100)}% of its rows` : '') });
    }
    if (rowsAll.some((r) => r.u)) key.push({ kind: 'band', text: 'usual', title: 'Usual: the middle of the 28 days before' });
    let kx = x0;
    const KH = 18;
    key.forEach((k) => {
      const tw = capWidth(k.text) + 22;
      if (kx > x0 && kx + tw > x0 + cw) { kx = x0; y += KH; }
      const cy = y + 8;
      let g;
      if (k.kind === 'day') g = mark('fine', kx + 5, cy, 3.6, X + '-m-other');
      else if (k.kind === 'tick') g = s('line', { x1: kx + 5, x2: kx + 5, y1: cy - 6, y2: cy + 6, class: X + '-tick' });
      else if (k.kind === 'odd') g = s('line', { x1: kx + 5, x2: kx + 5, y1: cy - 7, y2: cy + 7, class: X + '-tick ' + X + '-tick-odd ' + X + '-t-' + vm.oddTone });
      else g = s('rect', { x: kx, y: cy - 5, width: 10, height: 10, rx: 2, class: X + '-band' });
      svg.appendChild(titled(s('g', null, [g]), k.title || null));
      svg.appendChild(titled(txt(kx + 15, cy + 4, k.text, k.kind === 'odd' ? X + '-cap ' + X + '-word ' + X + '-t-' + vm.oddTone : X + '-cap'), k.title || null));
      kx += tw + 8;
    });
    y += KH + 4;

    cols.forEach((c, ci) => {
      // the column's name, as the page's labels; its credit is in the title (how much the test leaned on it, not which
      // way anything moved)
      const headT = told && known(c.credit) ? `${c.title}: the test leans on it for ${shareSaid(c.credit)} of what tells the rows apart (how much, not which way)` +
        (c.counted === 'compared' ? '. Counted on the day and the days it was compared with only: it has no usual' : '') : c.title;
      // (a whole-day test's lone value of a column carries its column in its own name, "Hosting: Cloud", and no head)
      const lone = !told && c.rows.length === 1 && vm.cols.find((x) => x.column === c.column).rows.length === 1;
      if (!lone) svg.appendChild(titled(txt(x0, y + 11, String(c.title).toUpperCase(), X + '-hl'), headT));
      if (small && vm.cols.find((x) => x.column === c.column).rows.length > c.rows.length) {
        const more = vm.cols.find((x) => x.column === c.column).rows.length - c.rows.length;
        svg.appendChild(titled(txt(x0 + cw, y + 11, '+' + more, X + '-ax', { 'text-anchor': 'end' }), `${Fmt.plural(more, 'other value')} of ${c.title}, drawn where there is room`));
      }
      if (!lone) y += 16;
      // a run of rows on one side only, seen on the same day, says its word once, beside a bracket down the run
      const runs = [];
      c.rows.forEach((r, i) => {
        const wd = wordOf(r);
        const last = runs[runs.length - 1];
        if (wd && last && last.word === wd && last.end === i - 1) last.end = i; else if (wd) runs.push({ word: wd, start: i, end: i, only: r.only });
      });
      c.rows.forEach((r, i) => {
        const cy = y + laneH * i + laneH / 2;
        // the row's own scale: from 0 for the told-apart test (a value on one side only stands at nothing, the same
        // place on every row; a move of a few tenths reads as the same); round the usual for a whole-day test, where a
        // half point is the news
        let lo = 0, hi;
        const vals = [r.share].concat((r.ticks || []).map((k) => k.share)).concat(r.u ? r.u : []);
        if (told) {
          // (never under 10% for a value seen on both sides: a small value's few tenths of a point read as the same, as
          // they are, and not as a spread; a value on one side only takes its own scale, so the side that has it stands
          // at the far end on every such row)
          const top = Math.max.apply(null, vals.concat([r.only ? 0.001 : 0.1 / 1.08]));
          hi = ticks(0, top * 1.08, 4).list.slice(-1)[0];
          if (hi < top) hi = top * 1.08;
        } else {
          let a = Math.min.apply(null, vals), z = Math.max.apply(null, vals);
          [a, z] = padBand(a, z, r.u ? [r.u] : []);
          const span = Math.max(z - a, 0.02);
          const mid = (a + z) / 2;
          lo = Math.max(0, mid - span * .6); hi = Math.min(1, lo + span * 1.2);
          if (lo < span * .4) lo = 0;
        }
        const x = (v) => L + (v - lo) / (hi - lo || 1) * plotW;
        const wd = wordOf(r);
        const run = runs.find((q) => i >= q.start && i <= q.end);
        const said = `${c.title} ${r.label}: ${pct1(r.share)} on ${Fmt.dayShort(vm.d)}` + (r.usual ? `, usually ${Fmt.pctRange(r.usual[0], r.usual[1])}` : '') +
          ((r.ticks || []).length ? '; ' + r.ticks.map((k) => k.title).join(', ') : '') + (wd ? ` (${wd})` : '');
        const ringed = r.moved || r.only === 'today';
        laneRow(svg, r, { x, L, plotW, w: x0 + cw, cy, bandH, labW: x0 + labW, name: lone ? `${c.title}: ${r.label}` : r.label, quiet: !r.matters, nameTitle: `${c.title}: ${r.label}`,
          // the day's tone only on what moved; a value the day has none of because an odd comparison day alone had it is
          // grey (the odd day carries the tone); one the day lost is toned
          tone: ringed ? tone : r.only === 'comparison' ? (told && vm.odd ? 'ink' : tone) : 'ink',
          ring: r.only === 'comparison' ? 'none' : ringed, ticks: r.ticks, said,
          // the gap bracketed where it is news: a value that moved (half a point past its middle band); for a whole-day
          // test any value outside its band, in ink unless it moved
          gapSaid: r.u && !r.only && (r.moved || (!told && Math.abs(gapOf(r)) >= .001)) ? (q) => { const g = gapOf(q); return (g < 0 ? MINUS : '+') + (Math.abs(g) * 100).toFixed(Math.abs(g) >= .1 ? 0 : 1) + ' pt'; } : null,
          gapTone: r.moved ? tone : 'ink',
          usualTitle: r.usual ? 'usually ' + Fmt.pctRange(r.usual[0], r.usual[1]) : null,
          right: wd ? null : pct1(r.share), rightTone: ringed ? tone : 'ink', ends: ends && r.u ? endsSaid(r.u) : null,
          word: run && run.start === i && run.start === run.end ? wd : null, wordTone: told && r.only === 'comparison' && vm.odd ? vm.oddTone : tone });
        // a break at the lane's start where the window does not begin at 0, on the track, clear of the name
        if (lo > 1e-6) svg.appendChild(breakMark(L + 3, cy, false));
      });
      runs.filter((q) => q.end > q.start).forEach((q) => {
        // the run's word once, at its middle, beside a bracket down the run's rows
        const ya = y + laneH * q.start + laneH / 2 - 5, yz = y + laneH * q.end + laneH / 2 + 5;
        const ww = widthOf(q.word), bx = x0 + cw - ww - 8;
        const wt = told && q.only === 'comparison' && vm.odd ? vm.oddTone : tone;
        svg.appendChild(s('path', { d: `M${bx - 4} ${ya}h4V${yz}h-4`, class: X + '-brk ' + X + '-t-' + wt }));
        svg.appendChild(txt(x0 + cw - 2, (ya + yz) / 2 + 4, q.word, X + '-cap ' + X + '-word ' + X + '-t-' + wt, { 'text-anchor': 'end' }));
      });
      y += laneH * c.rows.length + (ci < cols.length - 1 ? 8 : 0);
    });
    return { h: y - y0 };
  }

  /** How sure the told-apart test is, small: a short meter to 100 with chance as a line at 50, and "71 in 100". */
  function sureLine(svg, vm, x0, y0, cw, tone) {
    const k = vm.sure.per100;
    const lab = 'told apart', lw = widthOf(lab) + 8;
    const said = vm.sure.said || `${k} in 100`, sw = widthOf(said, 'val');
    const mw = Math.max(60, Math.min(140, cw - lw - sw - 16));
    const mx = x0 + lw, my = y0 + 6;
    const xm = (v) => mx + v / 100 * mw;
    const g = s('g', { role: 'img', 'aria-label': `The test tells a row of the day from a row of a day it was compared with ${k} times in 100; a coin would be right 50 times` + (known(vm.sure.floorPer100) ? `, shuffled rows ${vm.sure.floorPer100}` : '') + '.' });
    g.appendChild(txt(x0, my + 4, lab, X + '-cap'));
    g.appendChild(s('rect', { x: mx, y: my - 3, width: mw, height: 6, rx: 3, class: X + '-scale' }));
    g.appendChild(s('rect', { x: mx, y: my - 3, width: Math.max(3, xm(k) - mx), height: 6, rx: 3, class: X + '-fill ' + X + '-t-' + tone }));
    g.appendChild(titled(s('line', { x1: xm(50), x2: xm(50), y1: my - 6, y2: my + 6, class: X + '-coin' }), 'Chance: a coin is right 50 times in 100'));
    g.appendChild(txt(xm(50), my + 19, 'chance', X + '-cap', { 'text-anchor': 'middle' }));
    g.appendChild(txt(mx + mw + 8, my + 4, said, X + '-val ' + X + '-t-' + tone));
    svg.appendChild(g);
    return 26;
  }

  /** The whole-day test's score against its cut: the earlier days as a small histogram, the cut a dashed line, the day
   *  ringed with its rank; where the day is a hair over its cut (closer than the eye can see on that axis), a lane
   *  under it magnifies the stretch round the cut, the distance bracketed with its number (CMDB on Sun Mar 17: +0.001). */
  function scoreStrip(svg, nb, x0, y0, cw, tone, Fmt, small) {
    const scores = (nb.scores || []).filter(known);
    const stripH = small ? 30 : 44;
    const T = y0 + 18, base = T + stripH;
    const vals = scores.concat([nb.score, nb.cut].filter(known));
    const lo = Math.floor(Math.min.apply(null, vals) * 100 - 1) / 100;
    const hi = Math.max(Math.ceil(Math.max.apply(null, vals) * 100 + 1) / 100, known(nb.cut) ? nb.cut + (nb.cut - lo) * .2 : 0);
    const L = x0 + 2, R = 22;
    const x = (v) => L + (v - lo) / (hi - lo) * (x0 + cw - L - R);
    const rank = rankOf(nb, Fmt);
    if (known(nb.cut)) svg.appendChild(titled(s('line', { x1: x(nb.cut), x2: x(nb.cut), y1: T - 4, y2: base, class: X + '-thresh' }), `The cut, ${nb.cut}: a day past it is odd`));
    const bins = {}, bw = Math.max(2, x(.01) - x(0) - 1.5);
    scores.forEach((v) => { const k = Math.round(v * 100); bins[k] = (bins[k] || 0) + 1; });
    const maxB = Math.max.apply(null, Object.values(bins).concat([1]));
    Object.keys(bins).forEach((k) => { const hh = Math.max(1.5, bins[k] / maxB * (stripH - 6)); svg.appendChild(titled(s('rect', { x: x(k / 100) - bw / 2, y: base - hh, width: bw, height: hh, rx: 1, class: X + '-bar ' + X + '-bar-quiet' }), `${Fmt.plural(bins[k], 'day')} scored ${(k / 100).toFixed(2)}`)); });
    svg.appendChild(s('line', { x1: L, x2: x0 + cw - R, y1: base, y2: base, class: X + '-axis' }));
    svg.appendChild(txt(L, base + 15, 'usual', X + '-cap'));
    svg.appendChild(txt(x0 + cw - R, base + 15, 'odd', X + '-cap', { 'text-anchor': 'end' }));
    svg.appendChild(txt((L + x0 + cw - R) / 2, base + 15, Fmt.n(nb.days) + ' days', X + '-ax', { 'text-anchor': 'middle' }));
    const tx = x(nb.score), ty = base - 10;
    svg.appendChild(odd(tx, ty, tone, `${Fmt.dayShort(nb.d)}: ${rank.short}; score ${nb.score}, cut ${nb.cut}`));
    if (rank.short) {
      const sw = widthOf(rank.short, 'val');
      const right = tx + 6 + sw <= x0 + cw - 2;
      svg.appendChild(s('line', { x1: tx, x2: tx, y1: T - 5, y2: ty - 13, class: X + '-leader' }));
      svg.appendChild(txt(right ? tx + 6 : tx - 6, T - 8, rank.short, (rank.top ? X + '-val ' + X + '-t-' + tone : X + '-ax ' + X + '-ax-strong'), { 'text-anchor': right ? 'start' : 'end' }));
    }
    let y = base + 22;
    const over = known(nb.over) ? nb.over : known(nb.cut) ? +(nb.score - nb.cut).toFixed(3) : null;
    if (known(over) && known(nb.cut) && Math.abs(x(nb.score) - x(nb.cut)) < 16) {
      // the magnifier: the stretch round the cut drawn wide enough that the distance is seen, its ends numbered, the stretch it
      // magnifies marked on the axis above
      const W = x0 + cw - L - R;
      const sp = Math.max(0.003, Math.abs(over) * W / 60);
      const a = nb.cut - sp, z = nb.cut + sp;
      const ly = y + 30;
      const xz = (v) => L + (v - a) / (z - a) * W;
      svg.appendChild(titled(s('line', { x1: x(a), x2: Math.max(x(z), x(a) + 3), y1: base + 2, y2: base + 2, class: X + '-zoom' }), `The lane under the axis draws ${a.toFixed(3)} to ${z.toFixed(3)} wide`));
      svg.appendChild(s('line', { x1: L, x2: L + W, y1: ly, y2: ly, class: X + '-track' }));
      svg.appendChild(titled(s('line', { x1: xz(nb.cut), x2: xz(nb.cut), y1: ly - 10, y2: ly + 6, class: X + '-thresh' }), `The cut, ${nb.cut}`));
      const dx = xz(nb.score), cx = xz(nb.cut);
      const os = (over < 0 ? MINUS : '+') + Math.abs(over).toFixed(3);
      svg.appendChild(bracket(cx, ly - 14, dx, ly - 14, tone));
      svg.appendChild(titled(txt((cx + dx) / 2, ly - 20, os, X + '-val ' + X + '-t-' + tone, { 'text-anchor': 'middle' }), `${os} over the cut: score ${nb.score}, cut ${nb.cut}`));
      svg.appendChild(odd(dx, ly, tone, `${Fmt.dayShort(nb.d)}: score ${nb.score}, ${os} over its cut ${nb.cut}`, 4));
      const ds = (v) => v.toFixed(3);
      svg.appendChild(txt(L, ly + 16, ds(a), X + '-ax'));
      svg.appendChild(txt(L + W, ly + 16, ds(z), X + '-ax', { 'text-anchor': 'end' }));
      svg.appendChild(txt(cx, ly + 16, 'odd above', X + '-cap', { 'text-anchor': 'middle' }));
      y = ly + 26;
    }
    return { h: y - y0 };
  }

  /** The test's own number on the days before, against chance and noise (told apart) or its cut (whole day): the second
   *  level, drawn where there is room (trendRow, as the last pass drew it). */
  function testTrend(svg, vm, x0, top, W, H, tone, Fmt) {
    const pct = (v) => Math.round(v * 100);
    if (vm.kind === 'apart') {
      const k = Math.round(vm.auc * 100), Lt = x0 + Math.ceil(widthOf('chance')) + 12;
      trendRow(svg, { series: vm.past, today: { v: vm.auc, edge: known(vm.floor) ? vm.floor : null }, top, bot: top + H - 20, L: Lt, W: x0 + W - Lt - 40, right: x0 + W - 2, tone, d: vm.d,
        hair: { v: .5, word: 'chance', title: 'Chance: a coin is right 50 times in 100' }, edgeWord: 'noise', edgeTitle: 'Noise: what the same test reached on shuffled rows each day',
        topNum: (z) => String(Math.floor(z * 100)), farSaid: (p) => `${Fmt.dayShort(p.d)} · ${pct(p.v)}`, label: Fmt.n(vm.past.length) + ' days', labelX: x0 + 2, todayVal: String(k), todaySaid: `${Fmt.dayShort(vm.d)}: ${k} in 100`,
        pointSaid: (p) => `${p.label}: ${pct(p.v)} in 100` + (known(p.floor) ? `, shuffled rows ${pct(p.floor)}` : '') + ` · ${STATE_WORD[p.state] || p.state}` + (p.spoke && p.state === 'passed' ? ' (the test spoke; it held nothing)' : ''),
        said: `Told apart on each of the ${vm.past.length} days before, in 100: ${vm.past.map((p) => pct(p.v)).join(', ')}; ${k} on the day. The hairline: chance, a coin's 50; the dashed line: noise, what the same test reached on shuffled rows each day.` }, Fmt);
    } else {
      const rank = rankOf(vm, Fmt), Lt = x0 + 8;
      trendRow(svg, { series: vm.past, today: { v: vm.score, edge: known(vm.cut) ? vm.cut : null }, top, bot: top + H - 20, L: Lt, W: x0 + W - Lt - 22, right: x0 + W - 2, tone, d: vm.d,
        edgeWord: 'odd above', edgeTitle: 'The cut: a day above it is odd', label: Fmt.n(vm.past.length) + ' days', labelX: x0 + 2, todaySaid: `${Fmt.dayShort(vm.d)}: ${rank.short}`,
        pointSaid: (p) => `${p.label}: ${STATE_WORD[p.state] || p.state}` + (p.spoke && p.state === 'passed' ? ' (the test spoke; it held nothing)' : '') + ` · score ${p.v}` + (known(p.cut) ? `, cut ${p.cut}` : ''),
        said: `The day as a whole on each of the ${vm.past.length} days before, against each day's cut (the dashed line: a day above it is odd); ${rank.short} on the day.` }, Fmt);
    }
  }

  /** Where Why's element is this wide or wider, the test over time stands beside the values (and the rows over time
   *  beside their spread), and the switch goes (round 5 ruling 1). */
  const WIDE = 760;
  /** A learned test's finding as values (round 5 ruling 3): the told-apart test (vm.kind 'apart') or the whole-day test
   *  ('whole'). In a room of WIDE or more the 28 days stand beside the values; else under them where the panel has room,
   *  never pushing the values out. */
  function drawValues(vm, w, extra, tone, Fmt, form) {
    const room = Math.max(0, extra);
    const wide = w >= WIDE && form === 'full';
    const colW = wide ? Math.floor((w - 32) * .55) : w;
    // measured in a scratch drawing first, so the picture's height is known before it is drawn
    const draw = (svg) => {
      let y = 4;
      if (vm.kind === 'whole') y += scoreStrip(svg, vm, 0, y, colW, tone, Fmt, form !== 'full').h + 4;
      const hasRows = vm.cols && vm.cols.length;
      if (hasRows) y += valueBlocks(svg, vm, 0, y, colW, tone, Fmt, form).h;
      if (vm.kind === 'apart') y += 10 + sureLine(svg, vm, 0, y + 10, colW, tone);
      return y + 4;
    };
    const scratch = s('svg');
    const leftH = draw(scratch);
    // the 28 days: beside the values in a wide room; under them only where the panel leaves room for a readable plot
    const trendBeside = wide && vm.past;
    const underH = !wide && form === 'full' && vm.past && room >= 120 ? Math.min(220, room - 20) : 0;
    const trendH = trendBeside ? Math.max(170, Math.min(300, leftH - 20)) : underH;
    const H = Math.max(leftH, trendBeside ? trendH + 36 : 0) + (underH ? 30 + underH : 0);
    const label = vm.kind === 'apart'
      ? `${vm.file ? vm.file.name + ', ' : ''}${vm.label}: ${vm.reading ? vm.reading.said : 'rows told apart'}. ` + vm.cols.map((c) => `${c.title}: ` + c.rows.map((r) => `${r.label} ${pct1(r.share)}` + (r.usual ? ` (usually ${Fmt.pctRange(r.usual[0], r.usual[1])})` : '') + (r.ticks.length ? `, ${r.ticks.map((k) => k.title).join(', ')}` : '')).join('; ')).join('. ') +
        `. Told apart ${vm.sure.said}; a coin gets 50.`
      : `The day as a whole: score ${vm.score} against its cut ${vm.cut}, ${known(vm.over) ? (vm.over >= 0 ? vm.over + ' over' : Math.abs(vm.over) + ' under') : ''}; ${rankOf(vm, Fmt).short}. ` +
        (vm.cols.length ? vm.cols.map((c) => `${c.title}: ` + c.rows.map((r) => `${r.label} ${pct1(r.share)}` + (r.usual ? ` (usually ${Fmt.pctRange(r.usual[0], r.usual[1])})` : '') + (r.moved ? ', moved' : ', as usual')).join('; ')).join('. ') + '.' : 'No value it names is counted every day.');
    const svg = svgOf(w, H, label);
    draw(svg);
    if (trendBeside) testTrend(svg, vm, colW + 32, 30, w - colW - 32, trendH, tone, Fmt);
    if (underH) testTrend(svg, vm, 0, leftH + 26, w, underH, tone, Fmt);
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
    svg.appendChild(txt(x(m.keys) + 8, rowY[0] + 4, Fmt.n(m.keys), X + '-ax'));
    svg.appendChild(txt(lab, rowY[1] + 4, 'rows', X + '-lab', { 'text-anchor': 'end' }));
    svg.appendChild(s('rect', { x: L, y: rowY[1] - 6, width: x(Math.min(m.keys, m.rows)) - L, height: 12, rx: 3, class: X + '-bar' }));
    if (m.rows > m.keys) {
      svg.appendChild(s('rect', { x: x(m.keys), y: rowY[1] - 6, width: x(m.rows) - x(m.keys), height: 12, rx: 3, class: X + '-miss ' + X + '-t-' + tone }));
      svg.appendChild(s('line', { x1: x(m.keys), x2: x(m.keys), y1: rowY[0] - 10, y2: rowY[1] + 10, class: X + '-holdline' }));
      svg.appendChild(txt((x(m.keys) + x(m.rows)) / 2, rowY[1] - 11, '+' + Fmt.n(m.rows - m.keys), X + '-val ' + X + '-t-' + tone, { 'text-anchor': 'middle' }));
      svg.appendChild(txt(x(m.rows) + 8, rowY[1] + 4, TIMES + (m.rows / m.keys).toFixed(m.rows % m.keys ? 1 : 0), X + '-val ' + X + '-t-' + tone));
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
    void st;
    svg.appendChild(odd(tx, cy, tone, `${Fmt.dayShort(m.d)}: ${STATE_WORD[m.state] || m.state}`, 4));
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
      band ? s('rect', { x: 0, width: W, y: y(band[1]), height: Math.max(1.5, y(band[0]) - y(band[1])), class: X + '-band' }) : null,
      s('path', { d: list.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join(''), class: X + '-line ' + X + '-line-strong' }),
      s('circle', { cx: W - 3, cy: y(rows), r: 2.6, class: X + '-m ' + X + '-m-fine' })]);
    return h('span.' + X + '-rows', { title: said, role: 'img', 'aria-label': said }, h('b.num', null, Fmt.n(rows)), svg);
  }

  // ===================================================================================================== THE STRIP ====
  const ICON = { held: 's-paused', refused: 's-paused', unusual: 's-unusual', passed: 's-normal', notRun: 's-notjudged', notJudged: 's-notjudged' };
  /** The checks as marks in two labelled groups, one tab stop with the arrow keys between its marks (ruling 20). `marks`
   * are { id, kind, state, label, title }; `pick` the one drawn. The checks that spoke and the one drawn carry their name
   * under the mark; a check that had nothing to judge is the dotted ring, said once at the strip's end ("NOT JUDGED"). */
  function stripOf(ctx, marks, pick, onPick, tone, compact, pressed) {
    const h = ctx.h, Kit = ctx.Kit;
    // named under its mark: what spoke, and the one drawn; in the compact form only what held or warned, in the same
    // sans 12 px as the full strip. The compact form keeps the two heads and the key (rulings-3, 7): the gap between the
    // groups is what goes
    const spokeOf = (m) => m.state === 'held' || m.state === 'unusual';
    const named = (m) => (compact ? spokeOf(m) : m.id === pick || spokeOf(m));
    const focusId = (marks.find((m) => m.id === pick) || marks[0] || {}).id;
    const group = (kind, name) => {
      const mine = marks.filter((m) => m.kind === kind);
      if (!mine.length) return null;
      return h('div.' + X + '-grp', { role: 'group', 'aria-label': name, style: `--n:${mine.length}` },
        h('span.' + X + '-grp-h', { 'aria-hidden': 'true' }, name),
        h('span.' + X + '-marks', null, mine.map((m) => {
          const b = h('button.' + X + '-mk.' + X + '-s-' + m.state + (m.state === 'held' ? '.' + X + '-t-' + tone : ''), {
            type: 'button', 'data-act': 'why-check-' + m.id, 'data-check': m.id, 'aria-pressed': String(m.id === pick), 'aria-label': m.label, title: m.title,
            tabindex: m.id === focusId ? '0' : '-1', onclick: () => onPick(m.id) },
          Kit.icon(ICON[m.state] || 's-notjudged', { size: m.state === 'passed' ? 12 : 14 }));
          const nm = named(m) ? h('span.' + X + '-mk-n', { 'aria-hidden': 'true', 'data-pri': '2' }, m.name) : null;
          return h('span.' + X + '-mk-w', null, b, nm);
        })));
    };
    const some = marks.some((m) => m.state === 'notRun' || m.state === 'notJudged');
    const key = some ? h('span.' + X + '-key', { 'aria-hidden': 'true' }, Kit.icon('s-notjudged', { size: 12 }), h('span', null, 'Not judged')) : null;
    const strip = h('div.' + X + '-strip' + (compact ? '.' + X + '-strip-c' : ''), { role: 'toolbar', 'aria-label': 'Checks', 'data-pressed': pressed ? pick : null }, group('written', 'Written rules'), group('learned', 'Learned tests'), key);
    // the keyboard: one tab stop; the arrow keys, Home and End move between the marks; Enter or Space presses
    strip.addEventListener('keydown', function (e) {
      const btns = Array.prototype.slice.call(strip.querySelectorAll('.' + X + '-mk'));
      const i = btns.indexOf(doc.activeElement);
      if (i < 0) return;
      let j = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % btns.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + btns.length) % btns.length;
      else if (e.key === 'Home') j = 0;
      else if (e.key === 'End') j = btns.length - 1;
      if (j === null) return;
      e.preventDefault();
      btns.forEach((b, k) => b.setAttribute('tabindex', k === j ? '0' : '-1'));
      btns[j].focus();
    });
    if (marks.some((m) => named(m))) strip.classList.add(X + '-named');
    if (key) strip.classList.add(X + '-keyed');
    const lay = () => layNames(strip);
    root.requestAnimationFrame(lay);
    if (root.ResizeObserver) new root.ResizeObserver(lay).observe(strip);
    return strip;
  }
  /** The names under the marks: centred under each, kept inside the strip; where two would touch, a later name drops to a
   * second line. The key ("Not judged") stands in the names' row under the learned tests where it is free, else at the
   * strip's right end, else on a line of its own. */
  function layNames(strip) {
    if (!strip.isConnected) return;
    const sr = strip.getBoundingClientRect();
    if (!sr.width) return;
    const names = Array.prototype.slice.call(strip.querySelectorAll('.' + X + '-mk-n'));
    names.forEach((n) => { n.style.transform = ''; n.classList.remove(X + '-mk-n2'); });
    const boxes = () => names.map((n) => ({ n, r: n.getBoundingClientRect() }));
    names.forEach((n) => {
      const r = n.getBoundingClientRect();
      let dx = 0;
      if (r.left < sr.left) dx = sr.left - r.left; else if (r.right > sr.right) dx = sr.right - r.right;
      if (dx) n.style.transform = `translateX(calc(-50% + ${dx}px))`;
    });
    const clash = (list) => { for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const a = list[i].r, b = list[j].r; if (a.right + 6 > b.left && b.right + 6 > a.left && Math.abs(a.top - b.top) < 4) return [list[i], list[j]]; } return null; };
    // a mark someone pressed keeps its name; a neighbour's that would meet it gives way while it is pressed, so two names
    // never stack and leave it unclear which is whose
    names.forEach((n) => { n.hidden = false; });
    const pressedId = strip.getAttribute('data-pressed');
    const pn = pressedId ? names.find((n) => { const b = n.parentElement && n.parentElement.querySelector('.' + X + '-mk'); return b && b.getAttribute('data-check') === pressedId; }) : null;
    if (pn) {
      const pr = pn.getBoundingClientRect();
      names.forEach((n) => { if (n === pn) return; const r = n.getBoundingClientRect(); if (r.right + 6 > pr.left && pr.right + 6 > r.left) n.hidden = true; });
    }
    const shown = () => boxes().filter((b) => !b.n.hidden);
    let c = clash(shown()), guard = 0;
    while (c && guard++ < 6) { c[1].n.classList.add(X + '-mk-n2'); c = clash(shown()); }
    let two = names.some((n) => !n.hidden && n.classList.contains(X + '-mk-n2'));
    const key = strip.querySelector('.' + X + '-key');
    if (key) {
      key.classList.remove(X + '-key2');
      const learned = strip.querySelectorAll('.' + X + '-grp')[strip.querySelectorAll('.' + X + '-grp').length - 1];
      const lr = learned ? learned.getBoundingClientRect() : sr;
      const kw = key.getBoundingClientRect().width;
      const row = names.filter((n) => !n.hidden && !n.classList.contains(X + '-mk-n2')).map((n) => n.getBoundingClientRect());
      const free = (a) => !row.some((r) => a < r.right + 10 && a + kw > r.left - 10);
      // under the learned tests where that is free, else at the strip's right end (held there by `right`, so a late font
      // never pushes it out), else on a line of its own at the right
      const atLeft = lr.left - sr.left;
      // the compact form: always at the strip's right end (rulings-3, 7)
      if (!strip.classList.contains(X + '-strip-c') && atLeft >= 0 && atLeft + kw <= sr.width && free(sr.left + atLeft)) { key.style.left = atLeft + 'px'; key.style.right = ''; }
      else {
        key.style.left = 'auto'; key.style.right = '0';
        if (!free(sr.right - kw)) { key.classList.add(X + '-key2'); two = true; }
      }
    }
    strip.classList.toggle(X + '-named2', two);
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
    // the day's own state: the glyph inside its ring on every picture of it (ruling 22)
    const dayState = ctx.waitsNow ? 'held' : day.outcome === 'decided' || day.outcome === 'kept' ? 'decided' : day.outcome === 'unusual' || dayTone === 'warn' ? 'unusual' : 'fine';

    // the picture each check can draw (null: a check with nothing to draw but its state)
    const models = {};
    function modelOf(t) {
      if (t.id in models) return models[t.id];
      let m = null;
      try {
        if (t.id === 'amount' && file) m = { kind: 'amount', model: amountModel(State, file) };
        else if (t.id === 'shares') m = { kind: 'share', model: shareModel(State, file, finding, t, output, d) };
        else if (t.id === 'pairs') m = { kind: 'pair', model: pairModel(file, t) };
        else if (t.id === 'classifier' && t.numbers && known(t.numbers.auc) && t.state !== 'notRun') {
          // the values it is about where the test spoke (State.apart); on a day it did not, how sure and its 28 days
          const past = testPast(State, c.id, file, 'classifier');
          const k = Math.round(t.numbers.auc * 100);
          m = { kind: 'apart', model: (file && apartModel(State, c.id, d, t, past)) || { kind: 'apart', d, cols: [], like: null, odd: null, auc: t.numbers.auc, floor: t.numbers.floor, past,
            sure: { per100: k, said: k + ' in 100', floorPer100: known(t.numbers.floor) ? Math.round(t.numbers.floor * 100) : null } } };
        } else if (t.id === 'forest' && t.numbers && known(t.numbers.score) && (t.numbers.scores || []).length) m = { kind: 'whole', model: wholeModel(t.numbers, d, testPast(State, c.id, file, 'forest')) };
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
    // a mark someone pressed (not the one the page drew first): its name wins over a neighbour's in the strip
    let pressed = false;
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
        const lbl = `${nameOf(t)}, ${kindWord(t)}: ${t.empty ? 'nothing to judge' : STATE_WORD[st] || t.word}` + (said ? '. ' + end(upper(said)) : '') + (t.heldWhy ? ' ' + t.heldWhy : '');
        return { id: t.id, kind: t.kind, state: st, name: nameOf(t), label: lbl + (file || modelOf(t) ? ' Draw it.' : ''), title: `${nameOf(t)} · ${STATE_WORD[st] || t.word}` + (said ? ' · ' + said : '') + `\n${upper(t.says || t.plain || '')}` };
      });
    }

    let roomy = null;
    // the room Why stands in, by its own element's width (the day's panel, or the expanded day's wider room): read when
    // drawn, and drawn again only when it crosses WIDE, so a picture never keeps changing once drawn
    let wide = false;
    const wrapWidth = () => (wrap.isConnected ? wrap.clientWidth : 0);
    if (root.ResizeObserver) new root.ResizeObserver(() => { const now = wrapWidth() >= WIDE && !compact && !tight; if (now !== wide) redraw(); }).observe(wrap);
    function redraw() {
      if (roomy) root.requestAnimationFrame(roomy);
      const t = checks.find((x) => x.id === pick) || null;
      const m = t ? modelOf(t) : null;
      // the head's right: the switch when the rows are drawn, else the rows as a word-sized trend
      right.replaceChildren();
      // a wide room (WIDE or more): the rows over time and their spread side by side, and no switch
      wide = wrapWidth() >= WIDE && !compact && !tight;
      if (m && m.kind === 'amount' && !wide) {
        const sw = h('div.' + X + '-switch', { role: 'group', 'aria-label': 'How to draw the rows' });
        [['time', 'Over time'], ['spread', 'Spread']].forEach(([v, label]) => sw.appendChild(h('button.' + X + '-seg', { type: 'button', 'data-act': 'why-view-' + v, 'aria-pressed': String(view === v), onclick: () => { view = v; store(false, v); redraw(); } }, label)));
        right.appendChild(sw);
      } else {
        // (none in the tight form: the head keeps to its name and the check drawn)
        const sp = tight || (m && (m.kind === 'amount' || (m.kind === 'share' && m.model.stepRows))) ? null : rowsSpark(ctx, file, output, finding, Fmt);
        if (sp) right.appendChild(sp);
      }
      // what is drawn: the check's short name, with the shape of its state
      what.replaceChildren();
      if (t) {
        what.appendChild(h('span.' + X + '-what-g.' + X + '-s-' + t.state + (t.state === 'held' ? '.' + X + '-t-' + tone : ''), { 'aria-hidden': 'true' }, Kit.icon(ICON[t.state] || 's-notjudged', { size: 12 })));
        what.appendChild(h('span', null, nameOf(t) + (m && m.kind === 'share' && (m.model.title || m.model.column) ? ' · ' + (m.model.title || m.model.column) : '')));
        what.title = `${nameOf(t)}, ${kindWord(t)}: ${STATE_WORD[t.state] || t.word}` + (t.said ? ' · ' + t.said : '') + (t.why ? ' · ' + t.why : '');
      }
      stage.replaceChildren();
      if (m) {
        // the picture's cap: the paused morning keeps room for the day so far; a past day's may fill its panel
        const cap = ctx.waitsNow ? 120 : 420;
        const form = tight ? 'tight' : compact ? 'compact' : 'full';
        const paint = (kind) => (w, extra) => {
          // the ring wears the state of the picture's own check (ruling 9): as usual a plain dot, unusual the triangle;
          // the check that held it, the day's own (paused now, or decided)
          DS = t.state === 'held' || t.state === 'refused' ? (dayState === 'decided' ? 'decided' : 'held') : t.state === 'unusual' ? 'unusual' : 'fine';
          const mm = m.model;
          const tn = t.state === 'held' || t.state === 'unusual' ? dayTone : 'ink';
          if (m.kind === 'amount') return kind === 'spread' ? drawSpread(mm, w, extra, tn, Fmt) : drawTime(mm, w, extra, tn, Fmt, compact);
          if (m.kind === 'share') return drawShare(mm, w, extra, tn, Fmt);
          if (m.kind === 'pair') return drawPair(mm, w, extra, tn, Fmt);
          if (m.kind === 'apart' || m.kind === 'whole') return drawValues(mm, w, extra, tn, Fmt, form);
          if (m.kind === 'scope') return drawScope(mm, w, extra, tn, Fmt);
          if (m.kind === 'states') return drawStates(mm, w, extra, t.state === 'notRun' ? 'ink' : tn, Fmt);
          return drawKeys(mm, w, extra, tn, Fmt);
        };
        const hi = m.kind === 'states' || m.kind === 'scope' || m.kind === 'keys' ? 80 : cap;
        if (m.kind === 'amount' && wide) {
          // the rows over time and their spread side by side, each at half the room and grown together, so both stand
          // as tall
          const fig = h('div.' + X + '-fig');
          stage.appendChild(fig);
          const GAP = 24;
          sized(fig, (w, extra) => {
            const half = Math.floor((w - GAP) / 2);
            const time = paint('time')(half, extra);
            const spread = paint('spread')(half, extra + 4);
            return h('div.' + X + '-pair', null, h('div.' + X + '-half', { 'data-view': 'time' }, time), h('div.' + X + '-half', { 'data-view': 'spread' }, spread));
          }, hi, false);
        } else {
          const fig = h('div.' + X + '-fig');
          stage.appendChild(fig);
          sized(fig, paint(view), hi, tight ? TIGHT : compact);
        }
      } else if (t) {
        // nothing to draw but its state: the mark large, its reason on hover and for a screen reader
        const said = t.why || t.said || t.detail || null;
        stage.appendChild(h('div.' + X + '-none', { role: 'img', 'aria-label': `${nameOf(t)}, ${kindWord(t)}: ${STATE_WORD[t.state] || t.word}` + (said ? '. ' + end(upper(said)) : '.'), title: said || '' },
          h('span.' + X + '-none-g.' + X + '-s-' + t.state, null, Kit.icon(ICON[t.state] || 's-notjudged', { size: 20 })), h('span.' + X + '-none-w', null, STATE_WORD[t.state] || t.word)));
      }
      stripBox.replaceChildren(stripOf(ctx, marks(), pick, (id) => { pick = id; pressed = id !== (first && first.id); redraw(); const b = stripBox.querySelector(`[data-check="${id}"]`); if (b) b.focus(); }, tone, compact, pressed));
      wrap.classList.toggle(X + '-compact', compact);
      wrap.classList.toggle(X + '-tight', tight);
      // already in the page: its names laid now, and the page told that a section changed its height (it fits again)
      if (wrap.isConnected) {
        const st = stripBox.firstElementChild;
        if (st) layNames(st);
        wrap.dispatchEvent(new root.CustomEvent('ov-part-drawn', { bubbles: true }));
      }
    }

    // the compact form: drawn while the section carries data-fit="compact", drawn again when the attribute changes; the
    // tight form (the panel's own data-fit="tight", its last level): the picture at its smallest honest plot
    let compact = false, tight = false, watched = false, waitFrames = 0;
    const fitOf = () => { const sec = wrap.closest('[data-part]'); return !!(sec && sec.getAttribute('data-fit') === 'compact'); };
    const tightOf = () => tightPanel(wrap);
    const watch = function () {
      if (watched) return;
      const sec = wrap.isConnected ? wrap.closest('[data-part]') : null;
      if (!sec) { if (waitFrames++ < 60) root.requestAnimationFrame(watch); return; }
      watched = true;
      const again = () => { const c = fitOf(), t = c && tightOf(); if (c !== compact || t !== tight) { compact = c; tight = t; redraw(); } };
      if (root.MutationObserver) {
        new root.MutationObserver(again).observe(sec, { attributes: true, attributeFilter: ['data-fit'] });
        const pn = sec.closest('.ov-panel');
        if (pn) new root.MutationObserver(again).observe(pn, { attributes: true, attributeFilter: ['data-fit'] });
      }
      again();
    };
    root.requestAnimationFrame(watch);

    redraw();
    const head = h('div.' + X + '-head', null, h('div.' + X + '-left', null, link, what), right);
    // the rows' small trend gives way where it would put the head on two lines; the switch never does
    roomy = function () {
      if (!head.isConnected) return;
      const sp = right.querySelector('.' + X + '-rows');
      if (!sp) return;
      sp.hidden = false;
      if (right.getBoundingClientRect().top > head.getBoundingClientRect().top + 6) sp.hidden = true;
    };
    root.requestAnimationFrame(roomy);
    if (root.ResizeObserver) new root.ResizeObserver(roomy).observe(head);
    App.add(wrap, head, stage, stripBox);
    return wrap;
  };

  // ================================================================================================ AN ORDINARY DAY ====
  /** One file's last 28 days of rows, small: the usual each day was judged by, the rows a line, the day ringed. */
  function fileSpark(f, w, H, Fmt) {
    const list = ((f.past && f.past.list) || []).filter((x) => known(x.rows));
    if (list.length < 3 || !known(f.rows)) return null;
    const band = f.usual || (f.past && f.past.judged) || null;
    const vals = list.map((x) => x.rows).concat(list.flatMap((x) => x.judged || x.usual || [])).concat(band || []).concat([f.rows]);
    let lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    const pd = Math.max(hi - lo, 2) * .1; lo -= pd; hi += pd;
    // (the smallest form, 10 px, keeps the compact form's plot of 5 px: less room above for the ring)
    const T = H <= 12 ? 3 : 6, B = H <= 12 ? 2 : 3, R = 7;
    const y = (v) => H - B - (v - lo) / (hi - lo) * (H - T - B);
    const n = list.length, step = (w - 2 - R) / (n + 1), x = (i) => 1 + (i + .5) * step;
    const lowR = Math.min.apply(null, list.map((d) => d.rows)), highR = Math.max.apply(null, list.map((d) => d.rows));
    const said = `${f.short || f.name}: ${Fmt.n(f.rows)} rows on the day` + (band ? `, usually ${Fmt.range(band[0], band[1])}` : '') + `; the ${n} days before ran ${Fmt.range(lowR, highR)}.`;
    const svg = s('svg', { width: w, height: H, viewBox: `0 0 ${w} ${H}`, class: X + '-sp-svg', 'aria-hidden': 'true' });
    const segs = [];
    list.forEach((dd, i) => { const b = dd.judged || dd.usual; if (b) segs.push({ a: x(i) - step / 2, z: x(i) + step / 2, top: y(b[1]), bot: y(b[0]) }); });
    if (band) segs.push({ a: x(n) - step / 2, z: x(n) + step / 2, top: y(band[1]), bot: y(band[0]) });
    stepBand(segs).forEach((p) => svg.appendChild(p));
    svg.appendChild(s('path', { d: list.map((dd, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(dd.rows).toFixed(1)).join('') + `L${x(n).toFixed(1)} ${y(f.rows).toFixed(1)}`, class: X + '-line ' + X + '-line-strong' }));
    const keep = DS; DS = 'fine';
    svg.appendChild(odd(x(n), y(f.rows), 'ink', null, 2));
    DS = keep;
    return { svg, said };
  }
  /** An ordinary day: the day's files as small pictures of their last 28 days of rows, grouped by flow, each a press to
   * its file; then the checks as marks, each the day's files at once (pressing one shows a mark a file). */
  P.extra = function (ctx) {
    if (ctx.cause) return null;
    const { h, State, Kit, App } = ctx;
    const Fmt = App && App.fmt;
    const day = ctx.day;
    if (!day || !day.ticks || !day.ticks.length) return null;
    const per = [], files = [];
    day.ticks.forEach(function (tk) {
      let f = null; try { f = State.file(tk.id, day.d); } catch (e) { f = null; }
      if (!f) return;
      files.push({ tk, f });
      const list = checksOf(State, tk.id, f, day.d);
      if (list.length) per.push({ id: tk.id, name: f.name, list });
    });
    if (!files.length) return null;
    // the files, flow by flow, as the calendar's strip orders them
    let flows = [];
    try { flows = State.flows() || []; } catch (e) { flows = []; }
    const flowName = (id) => { const fl = flows.find((x) => (x.id || '') === (id || '')); return fl ? fl.name : ''; };
    const order = flows.filter((x) => x.id).concat(flows.filter((x) => !x.id)).map((x) => x.id || '');
    files.forEach((x) => { if (order.indexOf(x.tk.flow || '') < 0) order.push(x.tk.flow || ''); });
    const groups = order.map((id) => ({ id, name: flowName(id), files: files.filter((x) => (x.tk.flow || '') === id) })).filter((g) => g.files.length);
    const grid = h('div.' + X + '-sps');
    // compact (ruling 11, the section's data-fit, as Why's): each file's 28 days drawn lower and the strip on one line
    // tight (the panel's last level of fit): the smallest form, each file's 28 days a line 10 px high
    let compact = false, tight = false, more = 0;
    const sparkH = () => (tight ? 10 : compact ? 14 : 22 + more);
    const paintFiles = function (W) {
      const gap = 8, cols = Math.max(3, Math.floor((W + gap) / (84 + gap))), cw = Math.floor((W - gap * (cols - 1)) / cols);
      grid.style.setProperty('--cw', cw + 'px');
      grid.replaceChildren.apply(grid, groups.map(function (g) {
        // a flow of a few files shares its row with the next; a flow of many takes the whole width and wraps
        const span = Math.min(cols, g.files.length);
        return h('div.' + X + '-spg', { role: 'group', 'aria-label': g.name, style: `--span:${span}` },
          h('span.' + X + '-spg-h', { 'aria-hidden': 'true' }, g.name),
          h('div.' + X + '-spg-m', null, g.files.map(function (x) {
            const sp = Fmt ? fileSpark(x.f, cw, sparkH(), Fmt) : null;
            const nm = x.f.short || x.f.name;
            return h('button.' + X + '-sp', { type: 'button', 'data-act': 'why-file', 'data-file': x.tk.id, 'aria-label': (sp ? sp.said : nm) + ' Open the file', title: sp ? sp.said : nm,
              onclick: () => App.openPanel({ kind: 'file', id: x.tk.id, date: day.d }) },
            h('span.' + X + '-sp-n', null, nm), sp ? sp.svg : null);
          })));
      }));
    };
    // Painted again when the room's width changes. A scroller whose bar takes room can send the same two widths in
    // turn, each paint undoing the last (the bar comes, the grid is painted narrower and shorter, the bar goes): after
    // two such turns in a row the narrower is kept, since what fits beside the bar fits without it.
    let lastW = 0, beforeW = 0, turns = 0, turnedAt = 0;
    const fit = () => {
      const W = Math.round(grid.clientWidth);
      if (!W || W === lastW) return;
      const now = root.performance ? root.performance.now() : Date.now();
      if (W === beforeW && now - turnedAt < 600) { if (++turns >= 2 && W > lastW) return; } else turns = 0;
      turnedAt = now; beforeW = lastW; lastW = W; paintFiles(W);
    };
    if (root.ResizeObserver) new root.ResizeObserver(fit).observe(grid);
    root.requestAnimationFrame(fit);
    // the files' 28 days grow into the panel's spare height (each row of files the same, to 22 px more), as Why's
    // pictures do; at rest while the page fits the panel (P.rest), never in the compact form
    const rowsOf = () => { const tops = new Set(); grid.querySelectorAll('.' + X + '-sp').forEach((b) => tops.add(Math.round(b.getBoundingClientRect().top))); return tops.size || 1; };
    const growFiles = () => {
      if (resting || compact || !grid.isConnected || !lastW) return;
      const free = spare(grid.closest('.ov-sec'));
      const next = Math.max(0, Math.min(22, more + Math.floor(free / rowsOf())));
      if (next !== more) { more = next; paintFiles(lastW); }
    };
    sizers.add({ el: grid, born: Date.now(), rest: () => { if (more) { more = 0; if (lastW) paintFiles(lastW); } }, grow: growFiles });
    // the checks
    const orderC = [];
    per.forEach((p) => p.list.forEach((t) => { if (!orderC.some((o) => o.id === t.id)) orderC.push({ id: t.id, kind: t.kind, plain: t.plain, says: t.says }); }));
    const marks = orderC.map(function (o) {
      const states = per.map((p) => { const t = p.list.find((x) => x.id === o.id); return t ? t.state : null; }).filter(Boolean);
      const ran = states.filter((x) => x !== 'notRun');
      const notRun = states.length - ran.length;
      // the worst of the files it ran on; the could-not-run ring where it ran on none
      const worst = ran.length ? ran.reduce((a, b) => (RANK[b] > RANK[a] ? b : a), 'passed') : 'notRun';
      const ok = ran.filter((x) => x === 'passed').length;
      const name = shortOf(o.id) || upper(o.plain);
      const said = `${name}, ${o.kind === 'written' ? 'written rule' : 'learned test'}: ` + (ran.length ? `as usual on ${ok} of the ${ran.length} files it ran on` : `could not run on any of the ${states.length} files`) +
        (ran.length && notRun ? `; could not run on ${notRun}` : '') + '.';
      return { id: o.id, kind: o.kind, state: worst, name, label: said + ' Show each file.', title: said };
    });
    let pick = null;
    const box = h('div.' + X + '-stripbox.' + X + '-alone');
    const detail = h('div.' + X + '-files');
    function draw() {
      if (!marks.length) return;
      box.replaceChildren(stripOf(ctx, marks, pick, (id) => { pick = pick === id ? null : id; draw(); const b = box.querySelector(`[data-check="${id}"]`); if (b) b.focus(); }, 'ink', compact));
      if (box.isConnected && box.firstElementChild) layNames(box.firstElementChild);
      detail.replaceChildren();
      if (!pick) return;
      const o = orderC.find((x) => x.id === pick);
      const name = shortOf(pick) || upper(o.plain);
      detail.appendChild(h('span.' + X + '-files-h', null, name));
      detail.appendChild(h('span.' + X + '-files-m', { role: 'list', 'aria-label': name + ' on each file' }, per.map((p) => {
        const t = p.list.find((x) => x.id === pick);
        const st = t ? t.state : 'notRun';
        const said = `${p.name}: ${STATE_WORD[st] || st}` + (t && t.why ? ' · ' + t.why : '');
        return h('span.' + X + '-fm.' + X + '-s-' + st, { role: 'listitem', title: said, 'aria-label': said }, Kit.icon(ICON[st] || 's-notjudged', { size: st === 'passed' ? 11 : 12 }));
      })));
    }
    draw();
    let watched = false, waitFrames = 0;
    const watch = function () {
      if (watched) return;
      const sec = grid.isConnected ? grid.closest('[data-part]') : null;
      if (!sec) { if (waitFrames++ < 60) root.requestAnimationFrame(watch); return; }
      watched = true;
      const now = () => sec.getAttribute('data-fit') === 'compact';
      const again = () => {
        const c = now(), t = c && tightPanel(sec);
        if (c === compact && t === tight) return;
        compact = c; tight = t; if (lastW) paintFiles(lastW); draw();
      };
      if (root.MutationObserver) {
        new root.MutationObserver(again).observe(sec, { attributes: true, attributeFilter: ['data-fit'] });
        const pn = sec.closest('.ov-panel');
        if (pn) new root.MutationObserver(again).observe(pn, { attributes: true, attributeFilter: ['data-fit'] });
      }
      again();
    };
    root.requestAnimationFrame(watch);
    const n = files.length;
    return [h('h3.ov-sec-h.' + X + '-checks-h', null, h('span', null, 'Files'), h('span.' + X + '-count', { title: `The day's ${n} files, each its last 28 days of rows` }, n + ' files')), grid,
      marks.length ? h('h3.ov-sec-h.' + X + '-checks-h', null, h('span', null, 'Checks')) : null, marks.length ? box : null, marks.length ? detail : null];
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
    DS = cell.needs || (ctx.day && ctx.day.needs) ? 'held' : cell.decided ? 'decided' : lead.level === 'unusual' ? 'unusual' : 'fine';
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
        svg.appendChild(spanBand(x(n.usual[0]), x(n.usual[1]), cy - 6, cy + 6));
        const ex = n.share < n.usual[0] ? x(n.usual[0]) : n.share > n.usual[1] ? x(n.usual[1]) : null;
        if (ex !== null) svg.appendChild(bracket(ex, cy - 11, x(n.share), cy - 11, tone));
        svg.appendChild(odd(x(n.share), cy, tone, said, 3.5));
      } else if (lead.picture === 'apart' && known(n.auc)) {
        const k = Math.round(n.auc * 100), sz = Math.max(2, Math.floor((H - 2) / 10) - 1), cl = sz + 1;
        svg = svgOf(Math.min(w, cl * 10 + 4), H, said, X + '-mini');
        for (let i = 0; i < 100; i++) {
          const nn = i + 1, px = 1 + (i % 10) * cl, py = 1 + (9 - Math.floor(i / 10)) * cl;
          svg.appendChild(s('rect', { x: px + .5, y: py + .5, width: sz - 1, height: sz - 1, rx: .6, class: sqClass(nn, k, tone) }));
        }
        // the coin's edge, as on the panel's hundred
        svg.appendChild(s('line', { x1: 0, x2: cl * 10 + 1, y1: 1 + 5 * cl - .5, y2: 1 + 5 * cl - .5, class: X + '-coin' }));
      } else if (lead.picture === 'whole' && known(n.score) && known(n.highest)) {
        const vals = [n.score, n.highest, n.cut].filter(known);
        const lo = Math.min.apply(null, vals) - .03, hi = Math.max.apply(null, vals) + .01;
        const x = (v) => 4 + (v - lo) / (hi - lo) * (w - 10), cy = H - 8;
        svg = svgOf(w, H, said, X + '-mini');
        if (known(n.cut)) svg.appendChild(s('line', { x1: x(n.cut), x2: x(n.cut), y1: 3, y2: cy, class: X + '-thresh' }));
        svg.appendChild(s('line', { x1: 2, x2: w - 2, y1: cy, y2: cy, class: X + '-axis' }));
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
