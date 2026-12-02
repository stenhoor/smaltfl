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
 *               numbered to the usual's near edge, "−1,433 to usual", as Spread says it (rulings-4, 8). "Over time | Spread" flips to the smooth distribution the file's
 *               panel draws, Charts.usual itself (round 5 ruling 1: one drawing, two callers); where Why's own element is
 *               760 px wide or more the two stand side by side and the switch goes. Under the time axis, the file's own
 *               days of the 28 that needed a look, whichever check spoke (rulings-3, 6).
 *   share       a lane a value on ONE axis, both ends labelled: the band, the day ringed, the gap bracketed in points
 *               from the unrounded record (ruling 7), the number beside the ring where the bracket would be too short.
 *               The column's name is in the head ("SHARES · LAST JOB"). With room: each lane's 28 days, or a step's
 *               rows over time. A learned test that held though it only warns: the rows moved against its line. A
 *               swap (Tue Feb 20: every value gone has its capitals arrived) both sides on 0 to 100%, each value that
 *               went with the one that arrived under it, "new" at the right (rulings-4, 12).
 *   pair        the two columns' values as a grid.
 *   told apart  values, not importances (round 5 ruling 3, State.apart; rulings-3 of round 5, 1 to 5): a block a
 *               column the test credits (a credit under 1% left out), a row a value, every row on ONE axis from 0 to
 *               100% drawn once under them (0, 25, 50, 75, 100): the usual a band that can be seen, the day a ring 12 px
 *               across inside a block of the usual at least 22 by 18 px (rulings-4, 11), hollow in ink where it is as
 *               usual, the day's glyph in its tone where it moved, an open ring at
 *               nothing where it has none), a tick a comparison day at its true share, the odd one (State.apart().odd)
 *               amber and taller. So the capitals and the values they spell stand at the same place (ACTIVE on Feb 20
 *               at Open's 67%). The key is the verdict: "Mar 19 as usual" and "Feb 20 in capitals". A value on one side
 *               only first, its word ("Feb 20 only", "new today", "gone today") once beside a bracket down its run. A
 *               column where nothing moved and the odd day stands nowhere apart (Scanner) is one row, "same every day",
 *               each of its marks named (staggered under it; a prefix they share left off; rulings-4, 11). A narrow plot
 *               (a phone's) numbers its axis 0, 50 and 100 alone.
 *               The score once: its 28 days as dots against a dashed line named "warns 70" (y ticks 50, 70, 100), each
 *               day past it amber and named, the day its ring; beside the values in a room of 760 px or more, under them
 *               where the panel leaves room, else "told apart 71 · line 70" (the file's column's words).
 *   whole day   the days before as the same smooth curve as Spread (no histogram anywhere in Why), one axis with
 *               numbers, the line a dashed rule named with its value ("warns 0.569"), the day a ring on a stem past it,
 *               the gap bracketed with its number (CMDB Sun Mar 17: +0.001); the values its words name that moved as
 *               rows on a window round their usual; those that did not, a tick and three words ("columns as usual",
 *               rulings-4, 10); the 28 days beside or under, each by its distance from its own line, the line straight
 *               at 0 and named "warns", y ticks in the score's units, a day past its line amber and dated (rulings-4, 9).
 *   SMALL FORMS of both: compact keeps four rows, tight three, those that matter taken in turn (a value on one side
 *               only, then one the odd day stands away from or that moved), never none; no 28 days.
 *   scope, one per key   bars, the missing or extra part dashed in tone and numbered.
 *   a check the record gives only a state for: its state on each of the 28 days before, the day ringed.
 * Under the picture the checks the record holds (WRITTEN RULES, LEARNED TESTS), one tab stop with the arrow keys between
 * them (ruling 20); the ones that spoke and the one drawn are named; a check with nothing to judge (State's own
 * answer, t.state 'notJudged') is the dotted ring, said once: "NOT JUDGED". In the expanded day (ctx.expanded) there is
 * no strip: the open file's column beside it lists the checks, larger.
 * The pictures grow into the panel's spare height (the room going first to the same finding over time) and give back
 * where the panel would scroll. COMPACT (ruling 11): while the section carries data-fit="compact", the smallest honest
 * form (the picture at its base size, never grown; the strip on one line, no names) is drawn, again when it changes.
 * TIGHT (the panel's own data-fit="tight", fitPanel's last level): the picture from its smallest honest plot (TIGHT:
 * the rows over time 100 px tall, a 64 px plot), grown back at most to its base where room is left, no trend in the
 * head.
 * OverviewParts.mini(ctx { day, date, cell, width, height }): the small form of the day's picture, for a hover card.
 *
 * Hooks: data-act = hold-cause (the file), why-view-time, why-view-spread, why-check-<id> (a mark of the strip).
 * A day with no finding is calm.js's (OverviewParts.extra), not this file's.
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
    const el = s('svg', { width: w, height: H, viewBox: `0 0 ${w} ${H}`, class: X + '-svg' + (PX === 13 ? ' ' + X + '-svg13' : '') + (cls ? ' ' + cls : ''), role: 'img', 'aria-label': label });
    el.appendChild(s('title', null, [label]));
    return el;
  }

  // The width text takes, measured in the page's own fonts (a canvas), so a label is never cut: it is shortened by a
  // short name the record gives, or wrapped whole.
  let canvas = null;
  const FONTS = {};
  // The size the words inside a picture are drawn at: 12 px, or 13 in the expanded day (PX is set while such a picture is
  // drawn; svgOf marks the drawing so that the style sheet draws its numbers and names at the same size)
  let PX = 12;
  function fontOf(kind) {
    const key = kind + PX;
    if (FONTS[key]) return FONTS[key];
    const cs = root.getComputedStyle(doc.documentElement);
    const fam = (cs.getPropertyValue(kind === 'mono' ? '--mono' : '--sans') || '').trim() || (kind === 'mono' ? 'monospace' : 'sans-serif');
    FONTS[key] = (kind === 'val' ? '600 ' : '') + PX + 'px ' + fam;
    return FONTS[key];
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
  function sized(el, draw, hi, still, target) {
    // `still`: true, drawn at its base and never grown (the compact form); a number, drawn from that extra and grown
    // back at most to its base where the panel has room (the tight form, TIGHT); else it grows and gives back.
    // `target` (the expanded day): a function giving the height the picture should stand at; it is drawn to that height
    // at once, measured and drawn again a few times at most, then left alone until its width or the window changes
    const fixedAt = typeof still === 'number' ? still : 0;
    if (typeof still === 'number') still = false;
    let w = 0, wh = 0, extra = fixedAt, tries = 0, aimed = false;
    const lo = fixedAt < 0 ? fixedAt : -40, cap = fixedAt < 0 ? Math.min(0, hi === undefined ? 0 : hi) : hi === undefined ? 240 : hi;
    const paint = () => el.replaceChildren(draw(w, extra));
    const aim = () => {
      if (aimed || !el.isConnected) return;
      const want = target();
      if (!want) return;
      // a picture grows in steps (a row of lanes comes or goes): of the sizes tried, the tallest that is not over the
      // height wanted by more than a few pixels is kept; where every one is over, the lowest
      const tried = [];
      for (let i = 0; i < 6; i++) {
        const got = el.getBoundingClientRect().height;
        tried.push({ extra, got });
        const next = Math.round(Math.max(-40, Math.min(cap, extra + want - got)));
        if (Math.abs(next - extra) < 4 || tried.some((t) => t.extra === next)) break;
        extra = next; paint();
      }
      const under = tried.filter((t) => t.got <= want + 8);
      const best = under.length ? under.reduce((a, b) => (b.got > a.got ? b : a)) : tried.reduce((a, b) => (b.got < a.got ? b : a));
      if (best.extra !== extra) { extra = best.extra; paint(); }
      aimed = true;
    };
    // grows (or gives back) by the panel's spare height, measuring again after each paint, all at once (layout is read
    // synchronously, so nothing is painted in between): a few steps at most for one size
    const settle = () => {
      if (target) { aim(); return; }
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
      w = nw; wh = nh; tries = 0; extra = fixedAt; aimed = false;
      paint();
      if (target) aim();
      root.requestAnimationFrame(() => root.requestAnimationFrame(settle));
    };
    if (root.ResizeObserver) new root.ResizeObserver(go).observe(el);
    root.addEventListener('resize', go);
    root.requestAnimationFrame(go);
    // drawn at once where it already stands in the page (a compact form drawn again while the page fits the panel)
    if (el.isConnected) go();
    // the panel's face is swapped in with a short fade and the parts after this one drawn after it: measure again
    [180, 400, 800].forEach((ms) => root.setTimeout(() => { tries = 0; settle(); }, ms));
    if (!target) sizers.add({ el, born: Date.now(), rest: () => { if (!still && extra !== lo && w) { extra = lo; paint(); } }, grow: () => { tries = 0; settle(); } });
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

  /** Every check of the cause on the day, each in the state it honestly is. Off checks are left out. A check with
   *  nothing to judge is State's own answer (t.state 'notJudged', its sentence t.nothing: STATE.md, "Changed in round
   *  5"), the one rule the whole page reads; it is drawn here as the dotted ring ('notRun'). */
  function checksOf(State, id, file, d) {
    let list = null;
    try { list = file ? State.tests(id, d) : (State.learned ? State.learned(id, d) : null); } catch (e) { list = null; }
    if (!list) return [];
    const learned = file ? (file.learned || []) : list;
    const own = file ? (file.checks || []) : [];
    return list.map(function (t) {
      const l = learned.find((x) => x.id === t.id);
      const c = own.find((x) => x.id === t.id);
      const no = t.state === 'notJudged';
      return Object.assign({}, t, { kind: t.kind || 'learned', state: no ? 'notRun' : t.state, why: no ? (t.nothing || (l && l.why) || 'Nothing to judge') : null, empty: no, numbers: (l && l.numbers) || t.numbers || null,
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
    // one gap, one number (rulings-4, 8): the fall is measured to the usual's near edge, as Spread beside it measures it,
    // and named so ("−1,433" over "to usual")
    const dropSaid = f ? signed(f, Fmt.n) : null;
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
    const rightW = Math.max(dropSaid ? Math.max(widthOf(dropSaid, 'val'), widthOf('to usual')) : 0, near ? 0 : widthOf(Fmt.n(m.rows), 'val'));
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
      // the fall: the line from the day before's point to the day's; the bracket beside the day from the usual's near
      // edge to the day, numbered "to usual" (the same gap as Spread's)
      const py = y(f < 0 ? m.judged[0] : m.judged[1]);
      svg.appendChild(s('path', { d: `M${x(n - 1)} ${y(y1.rows)}L${tx} ${ty}`, class: X + '-fall ' + X + '-t-' + tone }));
      svg.appendChild(bracket(bx, py, bx, ty, tone));
      const gy = below ? plotB + Math.min(14, (zy - plotB) / 2) - 4 : plotT - Math.min(14, (plotT - zy) / 2) - 4;
      if (!near) svg.appendChild(breakMark(bx, gy, true));
      let my = near ? (py + ty) / 2 + 4 : below ? Math.min((py + ty) / 2 + 4, zy - 20) : Math.max((py + ty) / 2 + 4, zy + 24);
      // the number never within 4 px of the break's strokes (ruling 22): above them or under them, whichever is nearer
      if (!near && my + 2 > gy - 6 && my - 10 < gy + 10) {
        const up = gy - 8, down = gy + 20;
        my = Math.abs(my - up) <= Math.abs(my - down) && up - 10 > Math.min(py, ty) ? up : down;
      }
      const usualSaid = `${dropSaid} to the usual ${Fmt.range(m.judged[0], m.judged[1])}; ${signed(m.rows - y1.rows, Fmt.n)} from ${Fmt.n(y1.rows)} on ${y1.label || Fmt.day(y1.d)}`;
      svg.appendChild(titled(txt(bx + 8, my, dropSaid, X + '-val ' + X + '-t-' + tone), usualSaid));
      svg.appendChild(titled(txt(bx + 8, my + 15, 'to usual', X + '-cap'), usualSaid));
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
    let found = t && t.numbers && t.numbers.found ? t.numbers.found.filter((f) => known(f.share) && f.usual) : [];
    // one column a picture, the one the finding is about (Findings on Tue Feb 20 names Severity's values and Status's:
    // the head names one column, so its rows are that column's alone)
    const fn = finding && finding.numbers;
    const about = fn && fn.cause && fn.cause.columns ? fn.cause.columns[0] : fn && fn.part && fn.part.column ? fn.part.column : null;
    if (about && found.some((f) => f.column === about)) found = found.filter((f) => f.column === about).concat([]);
    else if (found.length) found = found.filter((f) => f.column === found[0].column);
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
    // a swap (rulings-4, 12: Tue Feb 20, the statuses in capitals): every value that went to nothing has a value that
    // arrived in its place, the same word in another case. Both sides are drawn on the one axis, each that went with the
    // one that arrived under it, so that the share is seen to move from one row to the next
    let swap = false;
    if (col) {
      const gone = rows.filter((r) => r.share === 0 && r.usual[0] > 0);
      const arrivedOf = (r) => col.values.find((v) => v.usual && v.usual[1] === 0 && v.share > 0 && String(v.value) !== String(r.value) && String(v.value).toLowerCase() === String(r.value).toLowerCase());
      if (gone.length && gone.every((r) => arrivedOf(r))) {
        swap = true;
        const out = [];
        gone.sort((p, q) => q.usual[0] - p.usual[0]).forEach((r) => {
          const v = arrivedOf(r);
          r.spoke = true;
          out.push(r, oneUsual({ value: v.value, label: v.label, share: v.share, usual: v.usual, n: v.n, isNew: true, arrived: true, spoke: true, of: r }));
        });
        rows = out;
      }
    }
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
      // rows that did not move are no picture (rulings-5, 13): a tick and three words, "rows as usual"
      stepRows.quiet = !!stepRows.usual && stepRows.rows >= stepRows.usual[0] - .5 && stepRows.rows <= stepRows.usual[1] + .5;
    }
    // the other columns that arrived in another case the same day, read from the day's own values (rulings-5, 16: on Tue
    // Feb 20 Severity did too, so the head says "Status +1")
    const alsoSwapped = swap ? (file.values || []).filter((c) => c.column !== column && (() => {
      const went = c.values.filter((v) => v.usual && v.usual[0] > 0 && !v.share);
      return went.length > 0 && went.every((v) => c.values.some((a) => a.usual && a.usual[1] === 0 && a.share > 0 && String(a.value) !== String(v.value) && String(a.value).toLowerCase() === String(v.value).toLowerCase()));
    })()).map((c) => c.title || c.column) : [];
    return { title, column, rows, moved: t && t.overruled ? t.moved : null, heldWhy: t && t.heldWhy, noun: (file && file.noun) || (output && output.noun) || null, past: swap ? null : past, stepRows, d, swap, alsoSwapped };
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
    else if (o.ring) svg.appendChild(odd(dx, cy, lt, o.said, o.ringR || 4.5));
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
    // (a swap: both sides of it, in pairs; four rows, two pairs, where the panel has no room)
    const show = m.swap ? m.rows.slice(0, room > 40 || PX === 13 ? 8 : 4) : (room > 40 ? m.rows : named.length ? named : m.rows).slice(0, room > 140 ? 4 : 3);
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
    // a swap stands on the whole axis, 0 to 100%, as the told-apart values do (rulings-4, 12)
    if (m.swap) { lo = 0; hi = 1; }
    const axTicks = [];
    if (m.swap) (plotW / 4 < (widthOf('100%', 'mono') + widthOf('75%', 'mono')) / 2 + 12 ? [0, .5, 1] : [0, .25, .5, .75, 1]).forEach((v) => axTicks.push(v));
    else for (let v = lo; v <= hi + st * 1e-6; v += st) axTicks.push(+v.toFixed(10));
    const tickSaid = (v) => String(+(v * 100).toFixed(1)) + '%';
    const x = (v) => L + (v - lo) / (hi - lo) * plotW;
    // (the tight form, extra at TIGHT: the moved row closer under the lanes)
    const movedH = m.moved ? (extra <= TIGHT ? 34 : 40) : 0;
    // the extras, where there is room: each lane's 28 days, then a step's rows over time; they take what is left
    // (the expanded day, its words at 13 px: the lanes may grow taller)
    // (a swap's eight lanes grow with the room as one, rulings-4, 13)
    // a share's day whose rows did not move (Thu Mar 7, Platform impact; rulings-5, 13): the record keeps no daily share
    // for a step or a table, so the share's own picture takes the room, larger, and the rows are a tick and three words
    const quietRows = !m.past && m.stepRows && m.stepRows.quiet && !m.swap && !m.moved;
    const QUIET_H = quietRows ? 30 : 0;
    // and where the open day has the room, the same share in its rows: the day's rows with the value against the rows its
    // usual share of the day's rows would be (log-dc on Thu Mar 7: 129, usual 146–181), on the same band and ring
    const cr = quietRows && PX === 13 && show.length === 1 && known(show[0].n) && show[0].of > 0 && !show[0].isNew ? show[0] : null;
    const COUNT_H = cr && room >= 120 ? Math.round(clamp((room - 40) * .4, 72, 150)) : 0;
    const laneH = quietRows ? clamp(Math.floor((92 + room - 20 - QUIET_H - COUNT_H) / show.length), PX === 13 ? 44 : 36, PX === 13 ? 200 : 160) : m.swap ? clamp(Math.floor((200 + room) / show.length), w < 500 ? 38 : 30, 64) : PX === 13 ? clamp(Math.floor((92 + Math.min(room, 160) - 20) / show.length), 44, 84) : clamp(Math.floor((92 + Math.min(room, 80) - 20) / show.length), 36, 64);
    const bandH = quietRows ? Math.round(clamp(laneH * .32, 11, 60)) : Math.round(clamp(laneH * .3, 11, 18));
    const ringR = quietRows ? clamp(bandH * .17, 4.5, 9) : 4.5;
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
    const stepH = !m.past && m.stepRows && !quietRows && left - 16 >= 64 ? Math.min(PX === 13 ? 300 : 140, left - 16) : 0;
    const H = lanesEnd + movedH + (trendH ? 22 + trendH * show.length + LANE_GAP * (show.length - 1) + 14 : 0) + (stepH ? 16 + stepH : 0) + QUIET_H + COUNT_H;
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
        ring: !!r.spoke, gapSaid: r.arrived ? null : gapSaid, usualTitle: usualTitle(r), said: `${r.label}: ${Fmt.pct(r.share)}, usually ${Fmt.pctRange(r.usual[0], r.usual[1])}`,
        right: pctAt(r.share, dec), ends: r.arrived ? 'new' : endsOf(r), ringR });
    });
    let y0 = lanesEnd;
    if (m.moved) {
      // what the test moved against the line it holds from: a bar from 0 to 100% of the day's rows; the line's number
      // under the track, never on the bar
      const yy = y0 + 12;
      const xm = (v) => L + v * plotW;
      svg.appendChild(txt(labW, yy + 4, 'rows moved', X + '-lab', { 'text-anchor': 'end' }));
      svg.appendChild(s('rect', { x: L, y: yy - 4, width: Math.max(0, plotW), height: 8, rx: 4, class: X + '-scale' }));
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
    if (COUNT_H) {
      // the value's rows: the day's against its usual share of the day's rows, on an axis of rows from 0 (so a row short
      // is as long as it is), the gap bracketed in rows
      const uc = [Math.round(cr.usual[0] * cr.of), Math.round(cr.usual[1] * cr.of)];
      const rc = { share: cr.n, usual: uc, u: uc, one: uc[0] === uc[1] };
      const cTop = y0 + 16, cAxis = cTop + COUNT_H - 40;
      const tk = ticks(0, Math.max(cr.n, uc[1]) * 1.1, Math.max(2, Math.min(5, Math.floor(plotW / 90))));
      const top0 = tk.list[tk.list.length - 1] < Math.max(cr.n, uc[1]) ? tk.list[tk.list.length - 1] + tk.step : tk.list[tk.list.length - 1];
      const xc = (v) => L + v / (top0 || 1) * plotW;
      const lst = tk.list.filter((v) => v <= top0 + 1e-9).concat(tk.list[tk.list.length - 1] < top0 ? [top0] : []);
      lst.forEach((v, i) => {
        svg.appendChild(s('line', { x1: xc(v), x2: xc(v), y1: cTop, y2: cAxis, class: X + '-grid' }));
        svg.appendChild(txt(xc(v), cAxis + 15, Fmt.n(v), X + '-ax', { 'text-anchor': i === 0 ? 'start' : i === lst.length - 1 ? 'end' : 'middle' }));
      });
      svg.appendChild(s('line', { x1: L, x2: L + plotW, y1: cAxis, y2: cAxis, class: X + '-axis' }));
      const ccy = (cTop + cAxis) / 2 + 5, cBand = Math.round(clamp((cAxis - cTop) * .32, 11, 40));
      const rowsWord = (m.noun && m.noun.many) || 'rows';
      laneRow(svg, rc, { x: xc, L, plotW, w, cy: ccy, bandH: cBand, labW, name: `${cr[nameKey]} ${rowsWord}`, quiet: false, nameTitle: `${cr.label}: ${rowsWord} with it`,
        tone, ring: true, ringR: clamp(cBand * .17, 4.5, 7),
        gapSaid: (q) => { const g = gapOf(q); return (g < 0 ? MINUS : '+') + Fmt.n(Math.abs(g)); },
        usualTitle: `at its usual share, ${Fmt.range(uc[0], uc[1])} of the day's ${Fmt.n(cr.of)} ${rowsWord}`,
        said: `${cr.label}: ${Fmt.n(cr.n)} of ${Fmt.n(cr.of)} ${rowsWord}; at its usual share ${Fmt.range(uc[0], uc[1])}`,
        right: Fmt.n(cr.n), ends: uc[0] === uc[1] ? Fmt.n(uc[0]) : Fmt.n(uc[0]) + DASH + Fmt.n(uc[1]) });
      y0 += COUNT_H;
    }
    if (quietRows) {
      // the rows as usual: a tick and three words, the numbers in its title (as "columns as usual" on Sun Mar 17)
      const sr = m.stepRows, cy = y0 + 14;
      const t = `Rows as usual: ${Fmt.n(sr.rows)} on ${Fmt.dayShort(m.d)}, usual ${Fmt.range(Math.round(sr.usual[0]), Math.round(sr.usual[1]))}`;
      svg.appendChild(titled(s('path', { d: `M${L + 2} ${cy}l4 4l8 -9`, class: X + '-ok' }), t));
      svg.appendChild(titled(txt(L + 22, cy + 4, 'rows as usual', X + '-cap ' + X + '-cap-ink'), t));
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
   * The values as rows (round 5 ruling 3; rulings-3, 1 to 3 and 6), with what keys them above. `form`: 'full',
   * 'compact' or 'tight' (the small forms keep the rows that matter: values on one side only, the odd day's ticks, what
   * moved; never none); `grow`: spare height, which makes the lanes taller (a few px at most). The told-apart test's rows
   * all stand on ONE axis from 0 to 100%, drawn once under them with its ticks, so a value and its capitals stand at the
   * same place where they swap (Open today at 67%, ACTIVE on Feb 20 at 67%). A credited column in which nothing moved
   * and the odd day stands nowhere apart (Scanner) is one row, its values' marks on the same axis, "same every day"; a
   * whole-day test's values that did not move are one row, "as usual". Returns { h }.
   */
  function valueBlocks(svg, vm, x0, y0, cw, tone, Fmt, form, grow, say) {
    const small = form !== 'full';
    const told = vm.kind === 'apart';
    // the blocks: a column whose rows matter, a row each (the small forms take those that matter in turn); else one row
    const pickOf = (c) => {
      const one = c.rows.filter((r) => r.matters && r.only), two = c.rows.filter((r) => r.matters && !r.only), out = [];
      while (one.length || two.length) { if (one.length) out.push(one.shift()); if (two.length) out.push(two.shift()); }
      return out;
    };
    let blocks = [];
    if (told) {
      vm.cols.forEach((c) => {
        if (c.rows.some((r) => r.matters)) blocks.push({ kind: 'rows', c, rows: c.rows.slice() });
        else blocks.push({ kind: 'same', title: c.title, word: 'same every day', items: c.rows.slice(), c });
      });
    } else {
      vm.cols.forEach((c) => { const mv = c.rows.filter((r) => r.moved); if (mv.length) blocks.push({ kind: 'rows', c, rows: mv }); });
      const rest = vm.cols.flatMap((c) => c.rows.filter((r) => !r.moved));
      if (rest.length) blocks.push({ kind: 'same', title: blocks.length ? 'Others' : 'Columns', word: 'as usual', items: rest, mixed: true });
    }
    if (small) {
      let left = form === 'tight' ? 3 : 4;
      blocks = blocks.map((b) => {
        if (b.kind === 'same') { if (left <= 0) return null; left -= 1; return b; }
        const k = pickOf(b.c).filter((r) => b.rows.indexOf(r) >= 0).slice(0, Math.max(0, left));
        left -= k.length;
        return k.length ? Object.assign({}, b, { rows: b.rows.filter((r) => k.indexOf(r) >= 0), more: b.rows.length - k.length }) : null;
      }).filter(Boolean);
      if (!blocks.length && vm.cols[0]) blocks = [{ kind: 'rows', c: vm.cols[0], rows: vm.cols[0].rows.slice(0, 2) }];
    }
    const rowsAll = blocks.flatMap((b) => (b.kind === 'rows' ? b.rows : []));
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
    const sameWords = blocks.filter((b) => b.kind === 'same').map((b) => widthOf(b.word));
    const R = Math.ceil(Math.max.apply(null, rowsAll.map((r) => (wordOf(r) ? widthOf(wordOf(r)) : Math.max(widthOf(pct1(r.share), 'val'), ends && r.u ? widthOf(endsSaid(r.u), 'mono') : 0))).concat(sameWords).concat([30]))) + 12;
    const labW = Math.min(110, Math.round(cw * .24));
    const L = x0 + labW + 14, plotW = Math.max(60, x0 + cw - L - R);
    const big = PX === 13 && form === 'full';
    const up = small ? 0 : Math.round(clamp((grow || 0) / 16, 0, 10));
    const laneH = (told ? (form === 'tight' ? 20 : big && grow > 0 ? 30 : 24) : (form === 'tight' ? 30 : big ? 44 : 36)) + up;
    // the usual a block the day's ring (12 px across) stands inside (rulings-4, 11): 18 px tall, at least 22 wide
    const bandH = told ? (form === 'tight' ? 14 : 18) : 10;
    const share = (v) => L + clamp(v, 0, 1) * plotW;        // the one axis, 0 to 100%
    let y = y0;

    // the key: the conclusion, two marks of three words each (ruling 2): "Mar 19 as usual" (the day's ring on the band)
    // and "Feb 20 in capitals" (the odd day's amber tick); with no odd day, the comparison days' ticks
    const dayQuiet = told && vm.cols.every((c) => c.rows.every((r) => !r.moved && r.only !== 'today'));
    const key = [];
    const oddL = told && vm.like ? vm.like.find((l) => l.odd) : null;
    if (told || rowsAll.length) key.push({ kind: dayQuiet ? 'usual' : 'day', text: Fmt.dayShort(vm.d) + (dayQuiet ? ' as usual' : ''), title: dayQuiet ? `${Fmt.dayShort(vm.d)}: every value of its own on its usual` : null });
    if (oddL) key.push({ kind: 'odd', text: oddL.short + (vm.odd && vm.odd.said ? ' ' + vm.odd.said : ''), title: `${oddL.label}, a day it was compared with, was itself ${oddL.word ? oddL.word.toLowerCase() : 'off'}` + (vm.odd ? `: ${vm.odd.title} written ${vm.odd.said} (${(vm.odd.values || []).join(', ')}), ${Math.round((vm.odd.share || 0) * 100)}% of its rows` : '') });
    else if (told && vm.like && vm.like.length) key.push({ kind: 'tick', text: daysSaid(vm.like), title: 'Compared with ' + vm.like.map((l) => l.label).join(', ') });
    if (!told && rowsAll.length) key.push({ kind: 'band', text: 'usual', title: 'Usual: the middle of the 28 days before' });
    let kx = x0, said = false;
    const KH = 20;
    if (key.length) {
      key.forEach((k) => {
        const tw = capWidth(k.text) + 26;
        if (kx > x0 && kx + tw > x0 + cw) { kx = x0; y += KH; }
        const cy = y + 9;
        let g;
        if (k.kind === 'usual') g = s('g', null, [s('rect', { x: kx - 2, y: cy - 7, width: 18, height: 14, rx: 2, class: X + '-uband' }), s('circle', { cx: kx + 7, cy, r: 6, class: X + '-dayring' })]);
        else if (k.kind === 'day') g = odd(kx + 7, cy, tone, null, 3.5);
        else if (k.kind === 'tick') g = s('line', { x1: kx + 7, x2: kx + 7, y1: cy - 6, y2: cy + 6, class: X + '-tick' });
        else if (k.kind === 'odd') g = s('line', { x1: kx + 7, x2: kx + 7, y1: cy - 8, y2: cy + 8, class: X + '-tick ' + X + '-tick-odd ' + X + '-t-' + vm.oddTone });
        else g = s('rect', { x: kx + 2, y: cy - 5, width: 10, height: 10, rx: 2, class: X + '-band' });
        svg.appendChild(titled(s('g', null, [g]), k.title || null));
        svg.appendChild(titled(txt(kx + 20, cy + 4, k.text, k.kind === 'odd' ? X + '-cap ' + X + '-word ' + X + '-t-' + vm.oddTone : X + '-cap ' + X + '-cap-ink'), k.title || null));
        kx += tw + 14;
      });
      // the score said small at the key's right end where the 28 days are not drawn and it fits there ("told apart
      // 71 · line 70"); else under the picture (drawValues)
      if (say && told && known(vm.auc)) {
        const sw = widthOf('told apart') + 8 + widthOf(String(Math.round(vm.auc * 100)), 'val') + 6 + widthOf('· line 70', 'mono');
        if (kx + sw <= x0 + cw) { scoreSaid(svg, vm, x0 + cw - sw, y - 3, tone); said = true; }
      }
      y += KH + 4;
    }
    // the axis's gridlines behind every row (told apart: 25, 50, 75%)
    const gridG = s('g');
    svg.appendChild(gridG);
    const top = y;

    blocks.forEach((b, bi) => {
      if (b.kind === 'same' && b.mixed) {
        // a row that says nothing moved is a tick and three words (rulings-4, 10): no marks on an unnamed axis; the
        // values themselves in its title
        const cy = y + 11;
        const words = (blocks.length > 1 ? 'others' : 'columns') + ' as usual';
        const t = `${upper(words)}: ` + b.items.map((r) => `${r.title} ${r.label} ${pct1(r.share)}` + (r.usual ? ` (usually ${Fmt.pctRange(r.usual[0], r.usual[1])})` : '')).join(', ');
        svg.appendChild(titled(s('path', { d: `M${x0 + 2} ${cy}l4 4l8 -9`, class: X + '-ok' }), t));
        svg.appendChild(titled(txt(x0 + 22, cy + 4, words, X + '-cap ' + X + '-cap-ink'), t));
        y += 22 + (bi < blocks.length - 1 ? 8 : 0);
        return;
      }
      if (b.kind === 'same') {
        // one row: the column's values' marks on the one axis, each named under it (staggered on as many lines as the
        // names need, a hairline from a name on a lower line up to its mark: rulings-4, 11), the word at the right
        const rh = laneH;
        const cy = y + rh / 2;
        svg.appendChild(titled(txt(L - 12, cy + 4, b.title, X + '-lab', { 'text-anchor': 'end' }), `${b.title}: ` + b.items.map((r) => `${r.label} ${pct1(r.share)}`).join(', ')));
        svg.appendChild(s('line', { x1: L, x2: L + plotW, y1: cy, y2: cy, class: X + '-track' }));
        b.items.forEach((r) => {
          // each value a block of its usual with the day's ring inside it, as the rows above are drawn (rulings-5, 14); a
          // column the record keeps no usual for (Scanner, a text column counted on the days compared only) has the days
          // compared as its usual: they are the days the test calls usual
          const seen = (r.ticks || []).map((t) => t.share).filter(known);
          const uu = r.u || (told && seen.length ? [Math.min.apply(null, seen), Math.max.apply(null, seen)] : null);
          // (a block no wider than the room to its neighbours' marks, so two blocks never run into one; never under 16 px,
          // the ring's own width and a hair)
          const mx0 = share(r.share), near = b.items.filter((q) => q !== r).map((q) => Math.abs(share(q.share) - mx0));
          const minW = clamp((near.length ? Math.min.apply(null, near) : 99) - 4, 16, 22);
          if (uu) svg.appendChild(seenBand(share(uu[0]), share(uu[1]), cy - bandH / 2, cy + bandH / 2, r.u ? `${r.label}: usually ${Fmt.pctRange(r.usual[0], r.usual[1])}` : `${r.label}: ${Fmt.pctRange(uu[0], uu[1])} on the days compared`, minW));
          (r.ticks || []).forEach((t) => svg.appendChild(titled(s('line', { x1: share(t.share), x2: share(t.share), y1: cy - bandH / 2 - 2, y2: cy + bandH / 2 + 2, class: X + '-tick' + (t.odd ? ' ' + X + '-tick-odd ' + X + '-t-' + (t.tone || 'warn') : '') }), t.title)));
          svg.appendChild(told ? usualRing(share(r.share), cy, `${b.title} ${r.label}: ${pct1(r.share)}` + (r.ticks && r.ticks.length ? '; ' + r.ticks.map((t) => t.title).join(', ') : '')) : titled(s('circle', { cx: share(r.share), cy, r: 3.6, class: X + '-m ' + X + '-m-other' }), `${b.title === 'Columns' || b.title === 'Others' ? r.title + ' ' : b.title + ' '}${r.label}: ${pct1(r.share)}` + (r.ticks && r.ticks.length ? '; ' + r.ticks.map((t) => t.title).join(', ') : '') + (r.usual ? `, usually ${Fmt.pctRange(r.usual[0], r.usual[1])}` : '')));
        });
        // every mark named (rulings-4, 11), in every form the same names: left to right, each on the first line under the
        // row where it touches no name before it; a name on a lower line hangs from its mark by a hairline
        // (each name centred under its mark, else starting or ending at it; never over another name of its line, nor over
        // the hairline of a name below it, and its own hairline never through a name above it)
        const lines0 = [];
        const LH = 15;
        const names = [], leaders = [];
        // the names the same in every form, short: a prefix two or more of them share (Scanner's "scn-") left off each
        // name; the whole name in its title and in the row head's
        const labs = b.items.map((r) => String(r.label));
        const pre = (() => {
          const withDash = labs.filter((l) => /^[^-\s]+-/.test(l));
          if (withDash.length < 2) return '';
          const p0 = withDash[0].split('-')[0] + '-';
          return withDash.every((l) => l.startsWith(p0) && l.length > p0.length) ? p0 : '';
        })();
        b.items.slice().sort((p, q) => p.share - q.share).forEach((r) => {
          const nm = pre && String(r.label).startsWith(pre) ? String(r.label).slice(pre.length) : String(r.label), nw = widthOf(nm), mx = share(r.share);
          // (under the row's head a name may reach into the head's gutter: the head stands on the row, the names under it)
          const spots = [mx - nw / 2, mx - 3, mx - nw + 3].map((a) => clamp(a, x0 + 4, L + plotW - nw));
          let k = 0, a = spots[0], found = false;
          for (; k < 3 && !found; k++) {
            const ok = spots.find((s0) => !names.some((q) => q.k === k && s0 < q.b + 8 && s0 + nw > q.a - 8) &&
              !leaders.some((q) => q.k > k && q.x > s0 - 4 && q.x < s0 + nw + 4));
            if (ok !== undefined) { a = ok; found = true; break; }
          }
          // (the hairline only where no name above stands in its way: else the name, centred under its mark, says it)
          const lead = k > 0 && !names.some((q) => q.k < k && mx > q.a - 4 && mx < q.b + 4);
          names.push({ k, a, b: a + nw });
          if (lead) leaders.push({ k, x: mx });
          lines0[k] = true;
          const cx = a + nw / 2;
          const ny = cy + 21 + k * LH;
          if (lead) svg.appendChild(s('line', { x1: mx, x2: mx, y1: cy + bandH / 2 + 3, y2: ny - 11, class: X + '-leader' }));
          svg.appendChild(titled(txt(cx, ny, nm, X + '-cap', { 'text-anchor': 'middle' }), `${b.title} ${r.label}: ${pct1(r.share)}`));
        });
        svg.appendChild(txt(x0 + cw - 2, cy + 4, b.word, X + '-cap ' + X + '-cap-ink', { 'text-anchor': 'end' }));
        y += rh + 16 + LH * Math.max(0, lines0.length - 1) + (bi < blocks.length - 1 ? 8 : 0);
        return;
      }
      const c = b.c, rows = b.rows;
      const lone = !told && rows.length === 1 && vm.cols.find((x) => x.column === c.column).rows.length === 1;
      const headT = told && known(c.credit) ? `${c.title}: the test leans on it for ${shareSaid(c.credit)} of what tells the rows apart (how much, not which way)` : c.title;
      if (!lone) svg.appendChild(titled(txt(x0, y + 11, String(c.title).toUpperCase(), X + '-hl'), headT));
      if (b.more) svg.appendChild(titled(txt(x0 + cw, y + 11, '+' + b.more, X + '-ax', { 'text-anchor': 'end' }), `${Fmt.plural(b.more, 'other value')} of ${c.title}, drawn where there is room`));
      if (!lone) y += 18;
      const runs = [];
      rows.forEach((r, i) => {
        const wd = wordOf(r), last = runs[runs.length - 1];
        if (wd && last && last.word === wd && last.end === i - 1) last.end = i; else if (wd) runs.push({ word: wd, start: i, end: i, only: r.only });
      });
      rows.forEach((r, i) => {
        const cy = y + laneH * i + laneH / 2;
        const wd = wordOf(r), run = runs.find((q) => i >= q.start && i <= q.end);
        const said = `${c.title} ${r.label}: ${pct1(r.share)} on ${Fmt.dayShort(vm.d)}` + (r.usual ? `, usually ${Fmt.pctRange(r.usual[0], r.usual[1])}` : '') +
          ((r.ticks || []).length ? '; ' + r.ticks.map((k) => k.title).join(', ') : '') + (wd ? ` (${wd})` : '');
        const ringed = r.moved || r.only === 'today';
        if (told) {
          // one true axis: the usual a band that can be seen, each comparison day a tick at its share (the odd one amber
          // and taller), the day a ring 12 px across: hollow in ink where it is as usual, the day's own glyph in its tone
          // where it moved, an open ring at nothing where the day has none of it
          const name = fit([r.label], labW, 'sans');
          svg.appendChild(titled(lines(L - 12, cy + 4 - (name.length - 1) * 7, name, X + '-lab', { 'text-anchor': 'end' }), `${c.title}: ${r.label}`));
          svg.appendChild(s('line', { x1: L, x2: L + plotW, y1: cy, y2: cy, class: X + '-track' }));
          if (r.u && !r.only) svg.appendChild(seenBand(share(r.u[0]), share(r.u[1]), cy - bandH / 2, cy + bandH / 2, 'usually ' + Fmt.pctRange(r.usual[0], r.usual[1])));
          (r.ticks || []).slice().sort((p, q) => (p.odd ? 1 : 0) - (q.odd ? 1 : 0)).forEach((t) => {
            const tx = share(t.share), hh = t.odd ? bandH / 2 + 7 : bandH / 2 + 3;
            svg.appendChild(titled(s('line', { x1: tx, x2: tx, y1: cy - hh, y2: cy + hh, class: X + '-tick' + (t.odd ? ' ' + X + '-tick-odd ' + X + '-t-' + (t.tone || 'warn') : '') }), t.title));
          });
          const dx = share(r.share);
          if (r.only === 'comparison') svg.appendChild(titled(s('circle', { cx: dx, cy, r: 6, class: X + '-none-ring ' + X + '-t-ink' }), said));
          else if (ringed) svg.appendChild(odd(dx, cy, tone, said, 4.5));
          else svg.appendChild(usualRing(dx, cy, said));
          if (!wd) svg.appendChild(txt(x0 + cw - 2, cy + 4, pct1(r.share), X + '-val ' + X + '-t-' + (ringed ? tone : 'ink'), { 'text-anchor': 'end' }));
          else if (run && run.start === i && run.start === run.end) svg.appendChild(titled(txt(x0 + cw - 2, cy + 4, wd, X + '-cap ' + X + '-word ' + X + '-t-' + (r.only === 'comparison' && vm.odd ? vm.oddTone : tone), { 'text-anchor': 'end' }), said));
          return;
        }
        // a whole-day test's value that moved: on a window round its usual, where a half point is the news
        const vals = [r.share].concat(r.u ? r.u : []);
        let a = Math.min.apply(null, vals), z = Math.max.apply(null, vals);
        [a, z] = padBand(a, z, r.u ? [r.u] : []);
        const span = Math.max(z - a, 0.02), mid = (a + z) / 2;
        let lo = Math.max(0, mid - span * .6);
        const hi = Math.min(1, lo + span * 1.2);
        if (lo < span * .4) lo = 0;
        const x = (v) => L + (v - lo) / (hi - lo || 1) * plotW;
        laneRow(svg, r, { x, L, plotW, w: x0 + cw, cy, bandH: Math.round(clamp(laneH * .3, 10, 14)), labW: L - 12, name: lone ? `${c.title}: ${r.label}` : r.label, quiet: false, nameTitle: `${c.title}: ${r.label}`,
          tone: ringed ? tone : 'ink', ring: ringed, said,
          gapSaid: r.u && !r.only ? (q) => { const g = gapOf(q); return (g < 0 ? MINUS : '+') + (Math.abs(g) * 100).toFixed(Math.abs(g) >= .1 ? 0 : 1) + ' pt'; } : null,
          gapTone: tone, usualTitle: r.usual ? 'usually ' + Fmt.pctRange(r.usual[0], r.usual[1]) : null,
          right: pct1(r.share), rightTone: ringed ? tone : 'ink', ends: r.u ? endsSaid(r.u) : null });
        if (lo > 1e-6) svg.appendChild(breakMark(L + 3, cy, false));
      });
      runs.filter((q) => q.end > q.start).forEach((q) => {
        const ya = y + laneH * q.start + laneH / 2 - 6, yz = y + laneH * q.end + laneH / 2 + 6;
        const ww = widthOf(q.word), bx = x0 + cw - ww - 8;
        const wt = told && q.only === 'comparison' && vm.odd ? vm.oddTone : tone;
        svg.appendChild(s('path', { d: `M${bx - 4} ${ya}h4V${yz}h-4`, class: X + '-brk ' + X + '-t-' + wt }));
        svg.appendChild(txt(x0 + cw - 2, (ya + yz) / 2 + 4, q.word, X + '-cap ' + X + '-word ' + X + '-t-' + wt, { 'text-anchor': 'end' }));
      });
      y += laneH * rows.length + (bi < blocks.length - 1 ? 10 : 0);
    });
    // the one axis, drawn once under the rows with its ticks (told apart; a whole-day test's row of what did not move
    // keeps its two ends)
    const sameLast = blocks.length && blocks[blocks.length - 1].kind === 'same' && !blocks[blocks.length - 1].mixed;
    if (told || sameLast) {
      // (a narrow plot, a phone's: 0, 50 and 100 alone, so no two numbers run together: rulings-4, 11)
      const crowd = plotW / 4 < (widthOf('100%', 'mono') + widthOf('75', 'mono')) / 2 + 12;
      const tk = told ? (crowd ? [0, .5, 1] : [0, .25, .5, .75, 1]) : [0, 1];
      const ay = y + 4;
      svg.appendChild(s('line', { x1: L, x2: L + plotW, y1: ay, y2: ay, class: X + '-axis' }));
      tk.forEach((v) => {
        if (told && v > 0 && v < 1) gridG.appendChild(s('line', { x1: share(v), x2: share(v), y1: top, y2: ay, class: X + '-grid' }));
        svg.appendChild(s('line', { x1: share(v), x2: share(v), y1: ay, y2: ay + 4, class: X + '-axis' }));
        svg.appendChild(txt(share(v), ay + 17, Math.round(v * 100) + (v === 1 ? '%' : ''), X + '-ax', { 'text-anchor': v === 0 ? 'start' : v === 1 ? 'end' : 'middle' }));
      });
      y = ay + 20;
    }
    return { h: y - y0, said };
  }
  /** A usual band on the one axis that can be seen (ruling 2: 3:1): at least 6 px wide, so half a point on a 0 to 100%
   *  axis still reads as a band; the exact ends in its title. */
  function seenBand(a, z, y0, y1, title, least) {
    const mid = (a + z) / 2, wd = Math.max(least || 22, Math.abs(z - a));
    return titled(s('rect', { x: mid - wd / 2, y: y0, width: wd, height: y1 - y0, rx: 2, class: X + '-uband' }), title);
  }
  /** The day where it is as usual: a hollow ring 12 px across in ink, the band showing through it. */
  const usualRing = (x, y, t) => titled(s('circle', { cx: x, cy: y, r: 6, class: X + '-dayring' }), t);

  /** The told-apart test's score on each of the 28 days before (rulings-3, 4 and 5): a dot a day against one line at 70,
   *  drawn dashed and named "warns 70" (the file's column says "71 · line 70"), y ticks at 50, 70 and 100; each day past
   *  the line amber and named by its date (Feb 20); the day its ring at its score, with its number. */
  function scoreDots(svg, vm, x0, top, W, H, tone, Fmt) {
    const series = vm.past || [];
    const need = vm.sure && known(vm.sure.needs) ? vm.sure.needs : 0.7;
    const all = series.map((p) => p.v).concat([vm.auc]).filter(known);
    const lo = Math.min(0.5, Math.floor(Math.min.apply(null, all) * 20) / 20), hi = 1;
    const per = (v) => String(Math.round(v * 100));
    const L = x0 + Math.ceil(widthOf('100', 'mono')) + 10;
    const lineWord = 'warns ' + per(need);
    const R = Math.ceil(widthOf(per(vm.auc), 'val') + 22) + 10;
    const Wp = Math.max(80, x0 + W - L - R);
    const T = top + 22, bot = top + H - 22;
    const yy = (v) => bot - (v - lo) / (hi - lo) * (bot - T);
    const n = series.length, xx = (k) => L + (k + .5) * Wp / (n + 1);
    const g = s('g', { role: 'img', 'aria-label': `Told apart on each of the ${n} days before, in 100: ${series.map((p) => per(p.v)).join(', ')}; ${per(vm.auc)} on ${Fmt.dayShort(vm.d)}, against a line at ${per(need)}.` });
    g.appendChild(txt(x0, top + 10, `told apart · ${n} days`, X + '-cap'));
    [0.5, need, 1].forEach((v) => {
      if (v !== need) g.appendChild(s('line', { x1: L, x2: L + Wp, y1: yy(v), y2: yy(v), class: X + '-grid' }));
      g.appendChild(txt(L - 8, yy(v) + 4, per(v), X + '-ax' + (v === need ? ' ' + X + '-ax-strong' : ''), { 'text-anchor': 'end' }));
    });
    g.appendChild(s('line', { x1: L, x2: L, y1: T - 4, y2: bot + 4, class: X + '-axis' }));
    g.appendChild(s('line', { x1: L, x2: L + Wp, y1: bot + 4, y2: bot + 4, class: X + '-track' }));
    g.appendChild(titled(s('line', { x1: L, x2: L + Wp + 4, y1: yy(need), y2: yy(need), class: X + '-thresh ' + X + '-thresh-strong' }), `The line: told apart ${per(need)} times in 100 or more warns`));
    g.appendChild(txt(L + 6, yy(need) - 6, lineWord, X + '-cap ' + X + '-cap-ink'));
    series.forEach((p, k) => {
      const past = p.v >= need;
      const said = `${p.label}: ${per(p.v)} in 100` + (past ? ', past the line' : '');
      if (past) {
        g.appendChild(titled(s('circle', { cx: xx(k), cy: yy(p.v), r: 4, class: X + '-m ' + X + '-m-unusual' }), said));
        const lab = Fmt.dayShort(p.d), lw = widthOf(lab);
        const right = xx(k) + 8 + lw < L + Wp;
        g.appendChild(txt(right ? xx(k) + 8 : xx(k) - 8, yy(p.v) + 4, lab, X + '-cap ' + X + '-word ' + X + '-t-warn', { 'text-anchor': right ? 'start' : 'end' }));
      } else g.appendChild(titled(s('circle', { cx: xx(k), cy: yy(p.v), r: 2.6, class: X + '-m ' + X + '-m-fine' }), said));
    });
    const ty = yy(vm.auc);
    g.appendChild(odd(xx(n), ty, tone, `${Fmt.dayShort(vm.d)}: ${per(vm.auc)} in 100`, 4));
    g.appendChild(txt(xx(n) + 14, ty + (Math.abs(ty - yy(need)) < 10 ? -6 : 4), per(vm.auc), X + '-val ' + X + '-t-' + tone));
    if (n) g.appendChild(txt(L, bot + 20, Fmt.dayShort(series[0].d), X + '-ax'));
    g.appendChild(txt(xx(n) + 6, bot + 20, Fmt.dayShort(vm.d), X + '-ax ' + X + '-ax-strong', { 'text-anchor': 'end' }));
    svg.appendChild(g);
  }
  /** The score said small where the 28 days are not drawn: "told apart 71 · line 70", the file's column's words. */
  function scoreSaid(svg, vm, x0, y0, tone) {
    const need = vm.sure && known(vm.sure.needs) ? vm.sure.needs : 0.7, k = String(Math.round(vm.auc * 100));
    const lab = 'told apart', lw = widthOf(lab) + 8, kw = widthOf(k, 'val') + 6;
    svg.appendChild(txt(x0, y0 + 12, lab, X + '-cap'));
    svg.appendChild(txt(x0 + lw, y0 + 12, k, X + '-val ' + X + '-t-' + tone));
    svg.appendChild(txt(x0 + lw + kw, y0 + 12, '· line ' + Math.round(need * 100), X + '-ax'));
    return 18;
  }

  /** The whole-day test's score against its line (rulings-3, 6): the days before as the same smooth curve as Spread, one
   *  axis with numbers, the line where it warns a dashed rule with its value, the day a ring on a stem past it, the gap
   *  bracketed with its number (CMDB Sun Mar 17: "+0.001"; the number stands beside a bracket too short to hold it). */
  function wholeCurve(svg, vm, x0, y0, cw, H, tone, Fmt) {
    const scores = (vm.scores || []).filter(known);
    const vals = scores.concat([vm.score, vm.cut].filter(known));
    const vlo = Math.min.apply(null, vals), vhi = Math.max.apply(null, vals);
    const pad = Math.max(.006, (vhi - vlo) * .08);
    const lo = vlo - pad, hi = vhi + pad;
    const dec = known(vm.cut) && String(vm.cut).split('.')[1] ? Math.max(2, String(vm.cut).split('.')[1].length) : 3;
    const lineWord = known(vm.cut) ? 'warns ' + vm.cut.toFixed(dec) : null;
    const scoreW = widthOf(vm.score.toFixed(dec), 'val');
    const L = x0 + 4, Rr = x0 + cw - Math.ceil(scoreW) - 20;
    const x = (v) => L + (v - lo) / (hi - lo) * (Rr - L);
    const T = y0 + 26, base = y0 + H - 22;
    const g = s('g', { role: 'img', 'aria-label': `The day as a whole: score ${vm.score} against its line ${vm.cut}` + (known(vm.over) ? `, ${vm.over >= 0 ? vm.over + ' over' : Math.abs(vm.over) + ' under'}` : '') + `; the ${scores.length} days before ran ${vlo.toFixed(2)} to ${Math.max.apply(null, scores).toFixed(2)}.` });
    // the shape: a soft bump a day, summed (the bump's width by Silverman's rule)
    if (scores.length >= 3) {
      const n = scores.length, mean = scores.reduce((a, b) => a + b, 0) / n;
      const sd = Math.sqrt(scores.reduce((a, b) => a + (b - mean) * (b - mean), 0) / Math.max(1, n - 1)) || (hi - lo) / 20;
      const bw = Math.max((hi - lo) / 90, 1.06 * sd * Math.pow(n, -0.2));
      const dens = (v) => scores.reduce((a, q) => { const u = (v - q) / bw; return a + (u > -4 && u < 4 ? Math.exp(-.5 * u * u) : 0); }, 0);
      const pts = [];
      let peak = 0;
      for (let px = L; px <= Rr + .5; px += 1.5) { const xx = Math.min(px, Rr), v = lo + (xx - L) / (Rr - L) * (hi - lo), d = dens(v); pts.push([xx, d]); if (d > peak) peak = d; }
      const yOf = (d) => base - d / (peak || 1) * (base - T - 4) * .9;
      g.appendChild(s('path', { d: `M${L} ${base}` + pts.map((p) => `L${p[0].toFixed(1)} ${yOf(p[1]).toFixed(1)}`).join('') + `L${Rr} ${base}Z`, class: X + '-hump' }));
      g.appendChild(s('path', { d: 'M' + pts.map((p) => `${p[0].toFixed(1)} ${yOf(p[1]).toFixed(1)}`).join('L'), class: X + '-hump-edge' }));
    } else scores.forEach((v) => g.appendChild(s('circle', { cx: x(v), cy: base - 4, r: 3, class: X + '-m ' + X + '-m-fine' })));
    // the axis and its numbers
    g.appendChild(s('line', { x1: L, x2: Rr, y1: base, y2: base, class: X + '-axis' }));
    const tk = ticks(lo, hi, cw > 500 ? 5 : 3);
    const td = Math.max(2, -Math.floor(Math.log10(tk.step) + 1e-9));
    tk.list.filter((v) => x(v) > L + 14 && x(v) < Rr - 14).forEach((v) => {
      g.appendChild(s('line', { x1: x(v), x2: x(v), y1: base, y2: base + 4, class: X + '-axis' }));
      g.appendChild(txt(x(v), base + 17, v.toFixed(td), X + '-ax', { 'text-anchor': 'middle' }));
    });
    g.appendChild(txt(L, T - 12, Fmt.n(scores.length) + ' days', X + '-cap'));
    // the line it warns at: a dashed rule with its value at its top
    if (known(vm.cut)) {
      const cx = x(vm.cut);
      g.appendChild(titled(s('line', { x1: cx, x2: cx, y1: T - 4, y2: base, class: X + '-thresh ' + X + '-thresh-strong' }), `The line: a day past ${vm.cut} warns`));
      g.appendChild(txt(cx - 8, T + 2, lineWord, X + '-cap ' + X + '-cap-ink', { 'text-anchor': 'end' }));
    }
    // the day: a ring on a stem from its value; its number beside the ring
    const dx = x(vm.score), ry = T + 20;
    g.appendChild(s('line', { x1: dx, x2: dx, y1: base, y2: ry + 10, class: X + '-stem ' + X + '-t-' + tone }));
    g.appendChild(odd(dx, ry, tone, `${Fmt.dayShort(vm.d)}: score ${vm.score}`, 5));
    g.appendChild(txt(dx + 15, ry + 4, vm.score.toFixed(dec), X + '-val ' + X + '-t-' + tone));
    // the gap from the line to the day, bracketed with its number
    if (known(vm.cut)) {
      const over = known(vm.over) ? vm.over : +(vm.score - vm.cut).toFixed(dec);
      const os = (over < 0 ? MINUS : '+') + Math.abs(over).toFixed(dec);
      const cx = x(vm.cut), gy = base - 14;
      g.appendChild(bracket(Math.min(cx, dx), gy, Math.max(cx, dx, Math.min(cx, dx) + 1), gy, tone));
      g.appendChild(titled(txt(Math.max(cx, dx) + 8, gy + 4, os, X + '-val ' + X + '-t-' + tone), `${os} past the line: score ${vm.score}, line ${vm.cut}`));
    }
    svg.appendChild(g);
  }

  /** The whole-day test's own number on the days before against each day's line, its values on the y axis
   *  (rulings-3, 7): the second picture, drawn where there is room; each day by its distance from its own line
   *  (rulings-4, 9). */
  function testTrend(svg, vm, x0, top, W, H, tone, Fmt) {
    // one straight line (rulings-4, 9): the line the test is held to moves from day to day, so each day is drawn by its
    // distance from its own line; the line is then straight at zero, named, and the day's ring stands just over it with
    // its "+0.001". A day past its own line amber and named by its date, as on the told-apart strip
    const dec = known(vm.cut) && String(vm.cut).split('.')[1] ? Math.max(2, String(vm.cut).split('.')[1].length) : 3;
    const series = (vm.past || []).filter((p) => known(p.v) && known(p.edge)).map((p) => ({ d: p.d, label: p.label, v: +(p.v - p.edge).toFixed(6), score: p.v, cut: p.edge, state: p.state }));
    if (series.length < 3 || !known(vm.cut)) return;
    const over = known(vm.over) ? vm.over : +(vm.score - vm.cut).toFixed(dec);
    const sg = (v) => (v > 0 ? '+' : v < 0 ? MINUS : '') + Math.abs(v).toFixed(dec);
    const sg2 = (v) => (v > 0 ? '+' : v < 0 ? MINUS : '') + Math.abs(v).toFixed(2);
    const all = series.map((p) => p.v).concat([over, 0]);
    let lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
    const pad = Math.max(.004, (hi - lo) * .08);
    lo -= pad; hi += pad;
    // y ticks in the score's units: at least one beside the line's 0
    let tl = [];
    [H > 240 ? 4 : 3, 6, 10].some((want) => {
      const tk = ticks(lo, hi, want);
      tl = tk.list.filter((v) => v > lo && v < hi && Math.abs(v) > tk.step * .4);
      return tl.length > 0;
    });
    const L = x0 + Math.ceil(Math.max.apply(null, tl.map((v) => widthOf(sg2(v), 'mono')).concat([widthOf('0', 'mono'), widthOf(sg2(Math.min.apply(null, series.map((p) => p.v))), 'mono')]))) + 10;
    const R = Math.ceil(widthOf(sg(over), 'val') + 24);
    const Wp = Math.max(80, x0 + W - L - R);
    const T = top + 8, bot = top + H - 22;
    const yy = (v) => bot - (v - lo) / (hi - lo) * (bot - T);
    const n = series.length, xx = (k) => L + (k + .5) * Wp / (n + 1);
    const pastDays = series.filter((p) => p.v > 0);
    const g = s('g', { role: 'img', 'aria-label': `The day as a whole on each of the ${n} days before, drawn by how far each stood from its own line: ` +
      (pastDays.length ? pastDays.map((p) => `${p.label} ${sg(p.v)}`).join(', ') + ' past it; ' : 'none past it; ') + `${Fmt.dayShort(vm.d)} ${sg(over)}.` });
    // the y axis named over its numbers, in the label face ("TO LINE": how far a day stood from its own line), the days'
    // count beside it over the plot (rulings-5, 15)
    const axName = 'TO LINE';
    g.appendChild(titled(txt(x0, top - 8, axName, X + '-hl'), 'How far each day stood from its own line, in the score\'s units'));
    g.appendChild(txt(Math.max(L + 6, x0 + widthOf(axName, 'mono') + 18), top - 8, `${Fmt.n(n)} days`, X + '-cap'));
    // and a tick at the lowest day's level, so the deepest day can be read (Sun Mar 17: −0.09)
    const lowest = Math.min.apply(null, series.map((p) => p.v));
    const lowAt = lowest < 0 && Math.abs(yy(lowest) - yy(0)) > 14 ? +lowest.toFixed(2) : null;
    tl.filter((v) => Math.abs(yy(v) - yy(0)) > 14 && (lowAt === null || Math.abs(yy(v) - yy(lowest)) > 16)).forEach((v) => {
      g.appendChild(s('line', { x1: L, x2: L + Wp, y1: yy(v), y2: yy(v), class: X + '-grid' }));
      g.appendChild(txt(L - 8, yy(v) + 4, sg2(v), X + '-ax', { 'text-anchor': 'end' }));
    });
    if (lowAt !== null) {
      g.appendChild(s('line', { x1: L - 4, x2: L, y1: yy(lowest), y2: yy(lowest), class: X + '-axis' }));
      g.appendChild(titled(txt(L - 8, yy(lowest) + 4, sg2(lowAt), X + '-ax', { 'text-anchor': 'end' }), `The lowest day: ${sg(lowest)} from its line`));
    }
    g.appendChild(s('line', { x1: L, x2: L, y1: T - 4, y2: bot + 4, class: X + '-axis' }));
    g.appendChild(s('line', { x1: L, x2: L + Wp, y1: bot + 4, y2: bot + 4, class: X + '-track' }));
    // the line, straight at zero, named once
    g.appendChild(titled(s('line', { x1: L, x2: L + Wp + 4, y1: yy(0), y2: yy(0), class: X + '-thresh ' + X + '-thresh-strong' }), 'Each day\'s own line: a day above it warns'));
    g.appendChild(txt(L - 8, yy(0) + 4, '0', X + '-ax ' + X + '-ax-strong', { 'text-anchor': 'end' }));
    g.appendChild(txt(L + 6, yy(0) - 6, 'warns', X + '-cap ' + X + '-cap-ink'));
    g.appendChild(s('path', { d: series.map((p, k) => (k ? 'L' : 'M') + xx(k) + ' ' + yy(p.v)).join(''), class: X + '-line' }));
    series.forEach((p, k) => {
      const said = `${p.label}: score ${p.score}, its line ${p.cut} (${sg(p.v)})`;
      if (p.v > 0) {
        g.appendChild(titled(s('circle', { cx: xx(k), cy: yy(p.v), r: 4, class: X + '-m ' + X + '-m-unusual' }), said));
        const lab = Fmt.dayShort(p.d), lw = widthOf(lab), right = xx(k) + 8 + lw < L + Wp;
        g.appendChild(txt(right ? xx(k) + 8 : xx(k) - 8, yy(p.v) - 6, lab, X + '-cap ' + X + '-word ' + X + '-t-warn', { 'text-anchor': right ? 'start' : 'end' }));
      } else g.appendChild(titled(mark(p.state === 'notJudged' || p.state === 'notRun' ? 'notRun' : 'fine', xx(k), yy(p.v), 2.6), said));
    });
    const ty = yy(over);
    g.appendChild(s('path', { d: `M${xx(n - 1)} ${yy(series[n - 1].v)}L${xx(n)} ${ty}`, class: X + '-line ' + X + '-jump ' + X + '-t-' + tone }));
    g.appendChild(odd(xx(n), ty, tone, `${Fmt.dayShort(vm.d)}: score ${vm.score}, its line ${vm.cut} (${sg(over)})`, 4));
    g.appendChild(txt(xx(n) + 14, ty + (ty < yy(0) ? -4 : 12), sg(over), X + '-val ' + X + '-t-' + tone));
    g.appendChild(txt(L, bot + 20, Fmt.dayShort(series[0].d), X + '-ax'));
    g.appendChild(txt(xx(n) + 6, bot + 20, Fmt.dayShort(vm.d), X + '-ax ' + X + '-ax-strong', { 'text-anchor': 'end' }));
    svg.appendChild(g);
  }

  /** Where Why's element is this wide or wider, the test over time stands beside the values (and the rows over time
   *  beside their spread), and the switch goes (round 5 ruling 1). */
  const WIDE = 760;
  /** A learned test's finding as values (round 5 ruling 3): the told-apart test (vm.kind 'apart'): the values on one
   *  axis, beside them (a room of WIDE or more) or under them (where the panel leaves room) its score on the 28 days
   *  before; the whole-day test ('whole'): its curve, the values that moved, and its score over time beside or under. */
  function drawValues(vm, w, extra, tone, Fmt, form) {
    const room = Math.max(0, extra), full = form === 'full';
    const wide = w >= WIDE && full;
    const told = vm.kind === 'apart';
    const hasRows = vm.cols && vm.cols.length;
    const colW = wide ? Math.floor((w - 40) * .56) : w;
    // a told-apart day with no values to show (the test picked on a day it did not speak): its 28 days, alone
    const alone = told && !hasRows && vm.past;
    const trendBeside = !alone && wide && vm.past;
    const underH = !alone && !wide && full && vm.past && room >= 120 ? Math.min(240, room - 20) : 0;
    const say = told && !alone && !trendBeside && !underH;
    let saidAtKey = false;
    const draw = (svg) => {
      let y = 4;
      if (!told) {
        const ch = full ? Math.round(clamp(150 + (PX === 13 ? Math.max(0, room - (underH ? underH + 24 : 0)) : room * .5), 140, PX === 13 ? 400 : 280)) : form === 'compact' ? 112 : 96;
        wholeCurve(svg, vm, 0, y, colW, ch, tone, Fmt);
        y += ch + 8;
      }
      if (hasRows) { const vb = valueBlocks(svg, vm, 0, y, colW, tone, Fmt, form, wide ? room : 0, say); y += vb.h; saidAtKey = vb.said; }
      return y + 4;
    };
    const scratch = s('svg');
    const leftH = alone ? 0 : draw(scratch);
    const sayIt = say && !saidAtKey;
    const aloneH = alone ? Math.round(clamp(170 + room, 150, 380)) : 0;
    const trendH = trendBeside ? Math.max(170, leftH - 10) : underH;
    const H = alone ? aloneH : Math.max(leftH + (sayIt ? 22 : 0), trendBeside ? trendH + 8 : 0) + (underH ? 24 + underH : 0);
    const label = told
      ? `${vm.file ? vm.file.name + ', ' : ''}${vm.label || Fmt.dayShort(vm.d)}: ${vm.reading ? vm.reading.said : 'rows told apart'}. ` + (vm.cols || []).map((c) => `${c.title}: ` + c.rows.map((r) => `${r.label} ${pct1(r.share)}` + (r.usual ? ` (usually ${Fmt.pctRange(r.usual[0], r.usual[1])})` : '') + (r.ticks.length ? `, ${r.ticks.map((k) => k.title).join(', ')}` : '')).join('; ')).join('. ') +
        `. Told apart ${Math.round(vm.auc * 100)} in 100; the line is ${Math.round(((vm.sure && vm.sure.needs) || .7) * 100)}.`
      : `The day as a whole: score ${vm.score} against its line ${vm.cut}` + (known(vm.over) ? `, ${vm.over >= 0 ? vm.over + ' over' : Math.abs(vm.over) + ' under'}` : '') + `; ${rankOf(vm, Fmt).short}. ` +
        (vm.cols.length ? vm.cols.map((c) => `${c.title}: ` + c.rows.map((r) => `${r.label} ${pct1(r.share)}` + (r.usual ? ` (usually ${Fmt.pctRange(r.usual[0], r.usual[1])})` : '') + (r.moved ? ', moved' : ', as usual')).join('; ')).join('. ') + '.' : 'No value it names is counted every day.');
    const svg = svgOf(w, H, label);
    if (alone) { scoreDots(svg, vm, 0, 2, w, aloneH - 4, tone, Fmt); return svg; }
    draw(svg);
    if (sayIt) scoreSaid(svg, vm, 0, leftH, tone);
    const right = (top, ww, hh, xx) => (told ? scoreDots(svg, vm, xx, top, ww, hh, tone, Fmt) : testTrend(svg, vm, xx, top + 26, ww, hh - 26, tone, Fmt));
    if (trendBeside) right(4, w - colW - 40, trendH, colW + 40);
    if (underH) right(leftH + 16, w, underH, 0);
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
      return { d: p.d, label: p.label, state: x.state === 'notJudged' ? 'notRun' : x.state };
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
    // named (rulings-4, 8): "rows" in the label face before the number
    return h('span.' + X + '-rows', { title: said, role: 'img', 'aria-label': said }, h('span.' + X + '-rows-k', { 'aria-hidden': 'true' }, 'rows'), h('b.num', null, Fmt.n(rows)), svg);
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
    // the expanded day (round 5, rulings-1 B and F): no strip, the picture large. It stands at about three tenths of its
    // column's height, 200 to 300 px (the story column also holds the headline, the choice, what waits and the day's
    // line); where the column does not scroll on its own (the page does: a phone, a narrow week) at 220
    const big = !!ctx.expanded;
    const aimOf = () => {
      const col = wrap.closest('.ov-xcol'), st = wrap.closest('.ov-xstage');
      if (!col || !st || !st.style.height) return 220;
      // about 0.38 of the column, 200 to 420 px (rulings-3, 21; up to 520 where the rest of the column is short:
      // rulings-4, 13), never more than the column leaves once everything else
      // in it (the headline, the choice with Decide, what waits, the day's line) has its height: measured once, when the
      // picture is first aimed at this width
      const want = clamp(Math.round(col.clientHeight * .38), 200, 420);
      const fig = stage.firstElementChild;
      const mine = fig ? fig.getBoundingClientRect().height : 0;
      // (what the column's content takes, whether or not it overflows: its children's foot)
      const cr = col.getBoundingClientRect();
      let foot = cr.top;
      Array.prototype.forEach.call(col.children, (k) => { const r = k.getBoundingClientRect(); if (r.height) foot = Math.max(foot, r.bottom); });
      const others = foot - cr.top + col.scrollTop + (parseFloat(root.getComputedStyle(col).paddingBottom) || 0) - mine;
      // (the picture may stand up to 8 px over what is aimed at, a row of lanes coming or going, and a webfont arriving
      // after this is measured moves the lines above by a few pixels: the margin covers both, so the column never scrolls
      // for a sliver)
      const left = col.clientHeight - others - 24;      // where the rest of the column is short (a day that does not wait), the picture takes the room it leaves, up to
      // its cap, before any is left empty under the column's last line
      return Math.max(200, Math.min(Math.max(want, Math.min(520, left)), left));
    };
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
        const also = m && m.kind === 'share' && m.model.alsoSwapped && m.model.alsoSwapped.length ? m.model.alsoSwapped : [];
        what.appendChild(h('span', null, nameOf(t) + (m && m.kind === 'share' && (m.model.title || m.model.column) ? ' · ' + (m.model.title || m.model.column) + (also.length ? ' +' + also.length : '') : '')));
        what.title = `${nameOf(t)}, ${kindWord(t)}: ${STATE_WORD[t.state] || t.word}` + (t.said ? ' · ' + t.said : '') + (t.why ? ' · ' + t.why : '') +
          (also.length ? ` · ${also.join(', ')} arrived in capitals too` : '');
      }
      stage.replaceChildren();
      if (m) {
        // the picture's cap: the paused morning keeps room for the day so far; a past day's may fill its panel
        const cap = ctx.waitsNow ? 120 : 420;
        const form = tight ? 'tight' : compact ? 'compact' : 'full';
        // in the expanded day every picture is drawn with its words at 13 px
        const paint = (kind) => (w, extra) => {
          const was = PX;
          PX = big ? 13 : 12;
          try { return paintAt(kind, w, extra); } finally { PX = was; }
        };
        const paintAt = (kind, w, extra) => {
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
        const hi = m.kind === 'states' || m.kind === 'scope' || m.kind === 'keys' ? 80 : big ? 520 : cap;
        const aim = big ? aimOf : undefined;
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
          }, hi, false, aim);
        } else {
          const fig = h('div.' + X + '-fig');
          stage.appendChild(fig);
          sized(fig, paint(view), hi, tight ? TIGHT : compact, aim);
        }
      } else if (t) {
        // nothing to draw but its state: the mark large, its reason on hover and for a screen reader
        const said = t.why || t.said || t.detail || null;
        stage.appendChild(h('div.' + X + '-none', { role: 'img', 'aria-label': `${nameOf(t)}, ${kindWord(t)}: ${STATE_WORD[t.state] || t.word}` + (said ? '. ' + end(upper(said)) : '.'), title: said || '' },
          h('span.' + X + '-none-g.' + X + '-s-' + t.state, null, Kit.icon(ICON[t.state] || 's-notjudged', { size: 20 })), h('span.' + X + '-none-w', null, STATE_WORD[t.state] || t.word)));
      }
      // the strip of marks beside the month; in the expanded day none (round 5, rulings-1 F: the open file's column is
      // the strip, larger)
      if (big) { stripBox.replaceChildren(); stripBox.hidden = true; }
      else stripBox.replaceChildren(stripOf(ctx, marks(), pick, (id) => { pick = id; pressed = id !== (first && first.id); redraw(); const b = stripBox.querySelector(`[data-check="${id}"]`); if (b) b.focus(); }, tone, compact, pressed));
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
