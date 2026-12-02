/*
 * charts.js: window.Charts, every shared drawing of the prototype. tools/three-jobs/CHARTS.md is the contract;
 * app/charts.html shows each drawing on real data.
 *
 * A call is Charts.<name>(data, opts). It returns an element that fills its container's width: an SVG drawn in real
 * pixels for that width (hairlines on half pixels), and drawn again when the width changes.
 *   el.update(data, opts)    other data, or the same with other options, in place
 *   el.focus(key | null)     light one mark from outside (a day, a file's id, a row's key); null puts it out.
 *                            Called with no argument it is the page's own focus().
 *   el.redraw()              draw again as it is (the frame does this itself for a new width and when fonts arrive)
 * Every drawing takes onHover(key | null), called while a mark is pointed at, and keys: false to leave the tab order.
 *
 * The drawings: usual, line, spark, strip (as: 'bars' for a bar a day), ticks, squares, mix, range, tried, seven,
 * match, rank, rail. Helpers: Charts.picture(file), Charts.tone(file), Charts.sevenDays(file, choice).
 *
 * Colour is never set here: every mark carries a class of css/charts.css, and data-tone="bad" (it waits now) or
 * "warn" (unusual) only on the mark in that state. Words on a drawing are the data's, apart from a scale's own
 * (rows, usual, today, matched).
 *
 * Notes over a line and over the rail (what was going on, the rules that changed) are placed by placeTitles: a
 * title is written whole or its mark is left to the day's readout; what matters most is named first.
 *
 * Controls a walkthrough presses: [data-act="pick"][data-key] (a row of Charts.rank) and [data-act="day"][data-d]
 * (a day of Charts.rail).
 *
 * Needs core.js (App.h, App.svg, App.fmt, App.date). Where a caller says nothing it asks State two things: a month's range
 * (State.score: a line's band is the month before's range) and which flow a file is of (State.files: the gaps in ticks).
 */
(function (root) {
  'use strict';
  const App = root.App, doc = root.document;
  if (!App || !doc) return;
  const h = App.h, s = App.svg, fmt = App.fmt, date = App.date;
  const Charts = {};

  // ============================================================================================ small things ====

  const known = (v) => v !== null && v !== undefined && !(typeof v === 'number' && isNaN(v));
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const half = (v) => Math.round(v) + 0.5;                   // a hairline sits on the half pixel
  const n1 = (v) => Math.round(v * 10) / 10;                 // a path's coordinate: a tenth of a pixel is enough
  const tidy = (v) => +v.toFixed(8);
  const minOf = (xs) => xs.reduce((a, b) => (b < a ? b : a), Infinity);
  const maxOf = (xs) => xs.reduce((a, b) => (b > a ? b : a), -Infinity);
  const INITIAL = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  const line = (x1, y1, x2, y2, cls, more) => s('line', Object.assign({ x1, y1, x2, y2, class: cls }, more));
  const rect = (x, y, w, hgt, cls, more) => s('rect', Object.assign({ x, y, width: Math.max(0, w), height: Math.max(0, hgt), class: cls }, more));
  const circle = (cx, cy, r, cls, more) => s('circle', Object.assign({ cx, cy, r, class: cls }, more));
  const path = (d, cls, more) => s('path', Object.assign({ d, class: cls }, more));
  const text = (x, y, str, cls, more) => s('text', Object.assign({ x, y, class: 'ch-t' + (cls ? ' ' + cls : '') }, more), str);
  const tspan = (str, cls) => s('tspan', { class: cls || null }, str);

  /** A bar that grows up from a baseline: square at the foot, rounded at the top. */
  function column(x, y, w, hgt, r, cls, more) {
    r = Math.max(0, Math.min(r, w / 2, hgt));
    return path(`M${x},${y + hgt}V${n1(y + r)}Q${x},${y} ${n1(x + r)},${y}H${n1(x + w - r)}Q${x + w},${y} ${x + w},${n1(y + r)}V${y + hgt}Z`, cls, more);
  }
  /** A bar that stands on no axis (a bar a day): rounded all round. */
  const pillar = (x, y, w, hgt, r, cls, more) => rect(x, y, w, hgt, cls, Object.assign({ rx: Math.max(0, Math.min(r, w / 2, hgt / 2)) }, more));
  /** A bar that grows right from an axis: square at the axis, rounded at its end. */
  function beam(x, y, w, hgt, r, cls, more) {
    r = Math.max(0, Math.min(r, hgt / 2, w));
    return path(`M${x},${y}H${n1(x + w - r)}Q${n1(x + w)},${y} ${n1(x + w)},${n1(y + r)}V${n1(y + hgt - r)}Q${n1(x + w)},${y + hgt} ${n1(x + w - r)},${y + hgt}H${x}Z`, cls, more);
  }

  // A label's width as the page will draw it: asked of a hidden text element, so the stylesheet's own size, weight
  // and tabular figures are in it. Asked again when the fonts arrive.
  let ruler = null;
  const widths = new Map();
  function textWidth(str, cls) {
    str = String(str);
    const key = (cls || '') + '\u0001' + str;
    if (widths.has(key)) return widths.get(key);
    if (!ruler) {
      ruler = s('text');
      (doc.body || doc.documentElement).appendChild(h('div.ch.ch-ruler', { 'aria-hidden': 'true' }, s('svg', { width: 1, height: 1 }, ruler)));
    }
    ruler.setAttribute('class', 'ch-t' + (cls ? ' ' + cls : ''));
    ruler.textContent = str;
    const w = ruler.getComputedTextLength();
    widths.set(key, w);
    return w;
  }
  /**
   * The text, or as much of it as fits in max px with an ellipsis; nothing where under three letters would be left.
   * It ends on a whole word where that costs no more than a third of what fits.
   */
  function fitText(str, max, cls) {
    str = String(str);
    if (textWidth(str, cls) <= max) return str;
    let lo = 0, hi = str.length;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (textWidth(str.slice(0, mid).trimEnd() + '…', cls) <= max) lo = mid; else hi = mid - 1;
    }
    if (lo < 3) return '';
    const word = /\s/.test(str[lo] || '') ? lo : str.lastIndexOf(' ', lo - 1);
    const kept = (word >= 3 && word >= lo * 0.66 ? str.slice(0, word) : str.slice(0, lo)).replace(/[\s,;:·(–-]+$/, '');
    return kept + '…';
  }

  /** The stretches of an upright rule from y0 to y1 at x that are clear of the label boxes [x0, x1, top, bottom] in its way. */
  function clearOf(x, y0, y1, boxes) {
    const parts = [];
    let y = y0;
    (boxes || []).filter((t) => x >= t[0] - 1 && x <= t[1] + 1 && t[3] > y0 && t[2] < y1).sort((a, b) => a[2] - b[2]).forEach((t) => {
      if (t[2] - 1 > y) parts.push([y, t[2] - 1]);
      y = Math.max(y, t[3] + 1);
    });
    if (y < y1) parts.push([y, y1]);
    return parts;
  }

  /**
   * Round numbers between a and b for a scale: the finest step of 1, 2 or 5 (times a power of ten) that gives at most
   * `max` of them, or the step before it where that leaves fewer than `min`. whole: no step under 1.
   */
  function roundTicks(a, b, min, max, whole) {
    if (!(b > a)) return { step: 1, values: [a] };
    let prev = null, pick = null;
    for (let e = Math.floor(Math.log10(b - a)) - 2; e < 15 && !pick; e++) {
      for (const m of [1, 2, 5]) {
        const step = m * Math.pow(10, e);
        if (whole && step < 1) continue;
        const first = Math.ceil(a / step - 1e-9), n = Math.floor(b / step + 1e-9) - first + 1;
        const cand = { step, first, n };
        if (n <= max) { pick = n >= min || !prev || prev.n > max + 2 ? cand : prev; break; }
        prev = cand;
      }
    }
    pick = pick || prev;
    const values = [];
    for (let i = 0; i < pick.n; i++) values.push(tidy((pick.first + i) * pick.step));
    return { step: pick.step, values };
  }

  /**
   * Where the titles of marks along a row go. Each mark is { l, r, title, lead, rank, trim, stays, either }: l and r
   * its left and right edge; lead a short part in ink that is never cut (a step's figure); rank how much it matters
   * (0 first; of equals, the later first); trim marks the one note a drawing is about: its title may be cut short to
   * fit; stays marks one that is drawn even with no title; either marks one whose title may stand left of it even
   * where there are two rows. Every other title is written whole or not at all: half a sentence beside a mark is
   * worse than its readout.
   *
   * In order of rank each title takes the first place that is free: right of its mark; on the row above, starting
   * over its mark; there, ending over it; there, as near as it can stand while it is still over its mark; and last,
   * left of its mark (never just after another mark, which would seem to own it). Where none is free it may take the
   * place of a mark that matters less, so that what is named is what matters most. A mark whose title found no
   * place, or whose place was taken, is left out, and is read out with its day. With `keep` every mark is drawn
   * whatever becomes of its title (the caller asked for all of them): then no title takes a mark's place.
   *
   * taken: what stands on each row already, [[{ l, r, soft }], [{ l, r }]]; soft is something a title keeps clear of
   * and a mark may stand over. Returns, for each mark, { row, x, anchor, lead, text } or null.
   */
  function placeTitles(marks, w, rows, cls, taken, keep) {
    const GAP = 6, SEP = 12, LONE = 60, MIN = 64, LEAD = 'ch-t-ink ch-t-b';
    const leadW = (mk) => (mk.lead ? textWidth(mk.lead, LEAD) + (mk.title ? 4 : 0) : 0);
    const need = (mk) => leadW(mk) + (mk.title ? textWidth(mk.title, cls) : 0);
    const own = marks.map((mk, i) => ({ l: mk.l, r: mk.r, mark: i }));
    const busy = [own.concat((taken && taken[0]) || []), ((taken && taken[1]) || []).slice()];
    const waiting = new Set(marks.map((mk, i) => i));          // the marks whose turn has not come
    // what stands on a row: with `over`, the marks still waiting do not count (the one that matters most may displace them)
    const on = (row, over) => (over ? busy[row].filter((b) => !(b.mark !== undefined && waiting.has(b.mark))) : busy[row]);
    // free: nothing of the row within padL before it or padR after it
    const free = (row, l, r, padL, padR, over) => l >= -0.5 && r <= w + 0.5 && !on(row, over).some((b) => l < b.r + padL && r > b.l - padR);
    // the stretch of a row that is free around a point, or null where something stands over it
    const around = (row, c, pad, over) => {
      let lo = 0, hi = w;
      for (const b of on(row, over)) {
        if (b.l - pad < c && b.r + pad > c) return null;
        if (b.r + pad <= c) lo = Math.max(lo, b.r + pad); else hi = Math.min(hi, b.l - pad);
      }
      return [lo, hi];
    };
    // whether a mark has its own title standing between it and x on the marks' row
    const texted = (b, x) => busy[0].some((t) => t.mark === undefined && !t.soft && t.l >= b.r && t.r <= x);
    const whole = (mk, row, x, anchor, tw) => ({ row, x, anchor, lead: mk.lead || '', text: mk.title || '', l: anchor === 'end' ? x - tw : x, r: anchor === 'end' ? x : x + tw });
    const short = (mk, row, l, room) => {
      const t = mk.title && room - leadW(mk) >= MIN ? fitText(mk.title, room - leadW(mk), cls) : '';
      return t ? { row, x: l, anchor: 'start', lead: mk.lead || '', text: t, l, r: l + leadW(mk) + textWidth(t, cls) } : null;
    };
    const place = (mk, over) => {
      const tw = need(mk), c = (mk.l + mk.r) / 2;
      if (free(0, mk.r + GAP, mk.r + GAP + tw, GAP, SEP, over)) return whole(mk, 0, mk.r + GAP, 'start', tw);
      if (rows > 1) {
        if (free(1, mk.l, mk.l + tw, SEP, SEP)) return whole(mk, 1, mk.l, 'start', tw);
        if (free(1, mk.r - tw, mk.r, SEP, SEP)) return whole(mk, 1, mk.r, 'end', tw);
        const gap = around(1, c, SEP);
        if (gap && gap[1] - gap[0] >= tw) return whole(mk, 1, clamp(mk.l, gap[0], gap[1] - tw), 'start', tw);
      }
      // Left of its mark where there is one row, and with two rows only for a note that must not go unnamed (either):
      // there the marks' row otherwise reads "mark, then its title". Never within LONE px after another mark that
      // has no title of its own between.
      const l = mk.l - GAP - tw, orphan = busy[0].some((b) => b.mark !== undefined && b.r <= l && b.r > l - LONE && !texted(b, l));
      return (rows === 1 || mk.either) && !orphan && free(0, l, mk.l - GAP, SEP, GAP, over) ? whole(mk, 0, mk.l - GAP, 'end', tw) : null;
    };
    // the one title that may be cut short: on the row above across what is free there, else beside its mark
    const cutShort = (mk, i) => {
      const gap = rows > 1 ? around(1, (mk.l + mk.r) / 2, SEP) : null, above = gap ? short(mk, 1, gap[0], gap[1] - gap[0]) : null;
      if (above) return above;
      const others = on(0, !keep).filter((b) => b !== own[i]);
      const right = minOf(others.filter((b) => b.l >= mk.r).map((b) => b.l - SEP).concat([w])) - (mk.r + GAP);
      const left = (mk.l - GAP) - maxOf(others.filter((b) => b.r <= mk.l).map((b) => b.r + SEP).concat([0]));
      if (right >= left) return short(mk, 0, mk.r + GAP, right);
      const p = short(mk, 0, 0, left);
      if (p) { const tw = p.r - p.l; p.x = mk.l - GAP; p.anchor = 'end'; p.l = p.x - tw; p.r = p.x; }
      return p;
    };
    const out = marks.map(() => null);
    marks.map((mk, i) => i).sort((a, b) => (marks[a].rank || 0) - (marks[b].rank || 0) || marks[b].l - marks[a].l).forEach((i) => {
      const mk = marks[i];
      waiting.delete(i);
      // a title that mattered more may stand where this mark would: then it is left out
      const stays = keep || mk.stays;
      const covered = !stays && busy[0].some((b) => b.mark === undefined && !b.soft && mk.l < b.r + 2 && mk.r > b.l - 2);
      const p = covered || !(mk.title || mk.lead) ? null : place(mk, false) || (keep ? null : place(mk, true)) || (mk.trim ? cutShort(mk, i) : null);
      out[i] = p;
      if (p) busy[p.row].push({ l: p.l, r: p.r });
      else if (!stays) busy[0].splice(busy[0].indexOf(own[i]), 1);            // it will not be drawn: its place is free again
    });
    return out;
  }
  /** A placed title as text: its lead in ink, the rest in the label's own tone. */
  const titleText = (p, y, cls) => text(n1(p.x), y, [p.lead ? tspan(p.lead, 'ch-t-ink ch-t-b') : null, p.lead && p.text ? ' ' : null, p.text], cls, { 'text-anchor': p.anchor });

  // ============================================================================== which colour a mark may take ====

  /**
   * The tone of a file's mark on its day, from State.file(id, d): 'bad' only while its check holds a day that still
   * waits, 'ink' once that day was decided, 'warn' for unusual, '' for a quiet day.
   */
  function toneOfFile(file) {
    if (!file) return '';
    if (file.state === 'held' || file.state === 'refused') return file.tone === 'bad' && (!file.day || file.day.outcome === 'waiting') ? 'bad' : 'ink';
    return file.state === 'unusual' ? 'warn' : '';
  }
  Charts.tone = toneOfFile;

  /**
   * How one entry of a strip is drawn. A day's own entry carries `outcome`: waiting is rose, for it waits now. A
   * file's, flow's or output's entry carries `state` and `tone`: its state stays held for a day decided since, so
   * its tone decides: 'bad' while the day still waits, anything else is ink.
   */
  function markOf(e) {
    const st = e.outcome || e.state || 'fine';
    if (st === 'toCome') return 'tocome';
    if (st === 'notArrived' || st === 'notBuilt' || st === 'noRun' || st === 'fixed' || st === 'awaited') return 'none';
    if (st === 'unusual') return 'warn';
    if (st === 'kept') return 'kept';
    if (st === 'notJudged' || st === 'unjudged') return 'unjudged';
    if (e.outcome) return st === 'waiting' || st === 'failed' ? 'bad' : st === 'decided' ? 'ink' : 'quiet';
    if (st === 'held' || st === 'refused') return e.tone === 'bad' ? 'bad' : e.tone === 'muted' ? 'kept' : 'ink';
    if (st === 'waiting') return e.tone === 'bad' ? 'waits' : 'muted';       // kept back by another's hold, and still waiting
    return st === 'waited' ? 'muted' : 'quiet';
  }
  const MARK_WORD = { quiet: 'Normal', tocome: 'To come', none: '' };
  /** What a strip's entry says of itself, for a readout. */
  function wordOf(e, mark) {
    if (e.outcome) return (e.word || '') + (e.mark && e.mark !== e.word ? ' · ' + e.mark : '');
    return e.word || MARK_WORD[mark] || '';
  }

  // =================================================================================================== the tip ====

  // One small readout for the whole page, set over whatever is pointed at. It is not in the picture's own element,
  // so nothing a card clips can cut it.
  const tip = (function () {
    let node = null, owner = null, clear = null;
    function make() {
      node = h('div.ch-tip', { 'aria-hidden': 'true' });
      doc.body.appendChild(node);
      root.addEventListener('scroll', () => drop(), true);
      doc.addEventListener('pointerdown', (ev) => { if (owner && !owner.contains(ev.target)) drop(); }, true);
      // another view, a panel or a sheet arriving by a key or a link leaves no pointer event behind: the readout
      // goes with the picture it was about
      if (App && typeof App.on === 'function') ['route', 'panel', 'sheet'].forEach((name) => App.on(name, () => drop()));
    }
    function drop() { const c = clear; if (c) c(); hide(); }
    /** x, y: the point of the window it stands over; t: { title, lines, yb } (yb: where to go if there is no room above). */
    function show(x, y, t, el, onClear) {
      if (!node) make();
      owner = el; clear = onClear || null;
      App.put(node, h('b', t.title), (t.lines || []).filter(Boolean).map((l) => h('span', l)));
      node.setAttribute('data-on', '');
      const bw = node.offsetWidth, bh = node.offsetHeight, vw = doc.documentElement.clientWidth;
      let top = y - bh - 8;
      if (top < 6) top = (known(t.yb) ? t.yb : y + 20) + 10;
      node.style.left = Math.round(clamp(x - bw / 2, 6, Math.max(6, vw - bw - 6))) + 'px';
      node.style.top = Math.round(top) + 'px';
    }
    function hide(el) { if (node && (!el || el === owner)) { node.removeAttribute('data-on'); owner = null; clear = null; } }
    return { show, hide };
  })();

  // ================================================================================================= the frame ====

  let uid = 0;
  const live = new Set();          // weak references to the drawings made, to draw them again when the fonts arrive

  /**
   * Make a drawing's maker. def says what is its own:
   *   model(data, opts)       the data made ready, once for each update (never for a new width)
   *   label(m, o)             the sentence a screen reader hears
   *   words(m, o)             an element to show in place of a picture, where a picture would say nothing
   *   width(m, o)             a set width in px, for the few drawings that do not stretch
   *   guess                   the width to draw at before the page has laid it out
   *   height(m, o, w)         its height for a width
   *   draw(cx)                draw into cx.svg; returns what hit, over and tip need (the geometry)
   *   after(cx, geo)          add HTML over the picture (real buttons)
   *   hit(cx, geo, x, y)      the key of the mark at a point, or null
   *   over(cx, geo, key)      draw the lit mark into cx.over
   *   tip(cx, geo, key)       { x, y, yb, title, lines } for the readout, in the drawing's own pixels
   *   step(cx, geo, key, by)  the key an arrow key moves to; a drawing with it can take the keyboard
   *   pick(cx, geo, key)      what Enter does on a lit mark
   *   tab(m, o)               whether it is in the tab order (default: only where def.step is and opts.keys is not false)
   */
  function drawing(name, def) {
    return function (data, opts) {
      const el = h('div', { class: 'ch ch-' + name, role: def.role || 'img' });
      const st = { id: 'ch' + (++uid), data, opts: {}, model: null, w: 0, key: null, hover: null, geo: null, cx: null, arrived: false };

      function take(d, o) {
        st.data = d;
        st.opts = Object.assign({}, st.opts, o || {});
        st.model = def.model ? def.model(d, st.opts) : d;
      }

      function render() {
        const o = st.opts, m = st.model;
        const kept = el.contains(doc.activeElement) && doc.activeElement !== el ? doc.activeElement : null;
        const keptKey = kept ? ['data-d', 'data-key'].map((a) => (kept.hasAttribute(a) ? `[${a}="${kept.getAttribute(a)}"]` : '')).join('') : '';
        const fixed = def.width ? def.width(m, o) : null;
        // (`opts.guess`: the width a caller already knows the drawing will have, so its first paint is not at the guess)
      const w = Math.max(1, Math.round(fixed || el.clientWidth || o.guess || def.guess || 320));
        st.w = w;
        el.replaceChildren();
        el.setAttribute('aria-label', def.label(m, o));
        el.style.width = fixed ? fixed + 'px' : '';
        el.style.flex = fixed ? 'none' : '';                                    // a set width holds in a flex row
        const words = def.words ? def.words(m, o) : null;
        el.classList.toggle('ch-worded', !!words);
        if (words) { el.style.height = ''; st.cx = null; st.geo = null; el.appendChild(words); return; }
        const hgt = Math.max(1, Math.round(def.height(m, o, w)));
        el.style.height = hgt + 'px';
        const svg = s('svg', { class: 'ch-svg', width: w, height: hgt, viewBox: `0 0 ${w} ${hgt}`, 'aria-hidden': 'true', focusable: 'false' });
        let defs = null, parts = 0;
        const cx = { el, svg, w, h: hgt, m, o, id: st.id, over: s('g', { class: 'ch-over' }),
          defs() { if (!defs) { defs = s('defs'); svg.insertBefore(defs, svg.firstChild); } return defs; },
          part() { return st.id + 'p' + (++parts); } };
        st.cx = cx;
        st.geo = def.draw(cx) || {};
        svg.appendChild(cx.over);
        el.appendChild(svg);
        if (def.after) def.after(cx, st.geo, api);
        // the one entrance: marks rise or a line draws the first time it is on the page, never again
        // (`opts.still`: no entrance, for a caller that paints the drawing anew as it fits its room, as Why does, so the
        // panel comes to rest once drawn)
        if (!st.arrived && el.isConnected && el.clientWidth) { st.arrived = true; if (!o.still) { el.classList.add('ch-in'); root.setTimeout(() => el.classList.remove('ch-in'), 800); } }
        else if (st.arrived) el.classList.remove('ch-in');
        if (keptKey) { const again = el.querySelector(keptKey); if (again) HTMLElement.prototype.focus.call(again, { preventScroll: true }); }
        lit();
      }

      function lit() {
        const cx = st.cx;
        if (!cx) return;
        cx.over.replaceChildren();
        const key = st.hover !== null ? st.hover : st.key;
        if (key !== null && def.over) def.over(cx, st.geo, key);
      }

      /** Light a mark as the pointer or the keyboard found it: the overlay, the readout, the caller's onHover. */
      function show(key) {
        if (!known(key)) key = null;
        if (key !== st.hover) {
          st.hover = key;
          lit();
          if (st.opts.onHover) st.opts.onHover(key);
        }
        const t = key !== null && def.tip && st.cx ? def.tip(st.cx, st.geo, key) : null;
        // a scroll or a tap elsewhere puts the readout out, and the lit mark with it unless the keyboard holds it
        const leave = () => { if (!(def.step && el.contains(doc.activeElement))) show(null); };
        if (t) { const r = el.getBoundingClientRect(); tip.show(r.left + t.x, r.top + t.y, { title: t.title, lines: t.lines, yb: known(t.yb) ? r.top + t.yb : null }, el, leave); }
        else tip.hide(el);
      }
      const api = { show, st, el };

      if (def.hit) {
        const point = (ev) => { if (!st.cx) return; const r = el.getBoundingClientRect(); show(def.hit(st.cx, st.geo, ev.clientX - r.left, ev.clientY - r.top)); };
        el.addEventListener('pointermove', point);
        el.addEventListener('pointerdown', point);
        el.addEventListener('pointerleave', (ev) => { if (ev.pointerType !== 'touch') show(null); });
      }

      take(data, opts);
      const tabbed = def.tab ? def.tab(st.model, st.opts) : !!def.step && st.opts.keys !== false;
      if (def.step) {
        if (tabbed) el.tabIndex = 0;
        el.addEventListener('keydown', (ev) => {
          if (ev.target !== el && !def.keysWithin) return;
          const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1, Home: -Infinity, End: Infinity, PageUp: -7, PageDown: 7 }[ev.key];
          if (by === undefined) {
            if ((ev.key === 'Enter' || ev.key === ' ') && def.pick && st.hover !== null && ev.target === el) { ev.preventDefault(); def.pick(st.cx, st.geo, st.hover); }
            return;
          }
          if (!st.cx) return;
          ev.preventDefault();
          show(def.step(st.cx, st.geo, st.hover !== null ? st.hover : st.key, by, ev));
        });
        el.addEventListener('focusout', (ev) => { if (!el.contains(ev.relatedTarget)) show(null); });
      }

      el.update = function (d, o) { take(d === undefined ? st.data : d, o); st.hover = null; tip.hide(el); render(); return el; };
      el.redraw = function () { render(); return el; };
      el.focus = function (key) {
        if (arguments.length && (key === null || typeof key !== 'object')) { st.key = known(key) ? key : null; lit(); return el; }
        return HTMLElement.prototype.focus.apply(el, arguments);
      };

      if (root.ResizeObserver) {
        new root.ResizeObserver(() => { const w = Math.round(el.clientWidth); if (w && (w !== st.w || !st.arrived)) render(); }).observe(el);
      }
      if (root.WeakRef) {
        if (live.size > 600) live.forEach((ref) => { if (!ref.deref()) live.delete(ref); });      // forget the drawings that are gone
        live.add(new root.WeakRef(el));
      }
      render();
      return el;
    };
  }

  // Labels are measured, so a font that arrives later changes what fits: measure and draw again.
  if (doc.fonts && doc.fonts.ready) {
    const again = () => {
      widths.clear();
      live.forEach((ref) => { const el = ref.deref(); if (!el) live.delete(ref); else if (el.isConnected) el.redraw(); });
    };
    doc.fonts.ready.then(again);
    if (doc.fonts.addEventListener) doc.fonts.addEventListener('loadingdone', again);
  }

  /** A fill of thin slanted lines, for a value that stands in for the real one (filled) or a stretch that will go. */
  function hatch(cx, cls) {
    const id = cx.part();
    cx.defs().appendChild(s('pattern', { id, width: 4, height: 4, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, line(1, 0, 1, 4, cls || 'ch-hatch')));
    return `url(#${id})`;
  }
  /** A group that is wiped in from the left the first time it is on the page: how a line draws once. */
  function wiped(cx, kids) {
    const id = cx.part();
    cx.defs().appendChild(s('clipPath', { id }, rect(-8, -8, cx.w + 16, cx.h + 16, 'ch-wipe')));
    return s('g', { 'clip-path': `url(#${id})` }, kids);
  }
  /** A small filled label: the readout that follows a rule, and the flag over today. */
  function pill(x, y, str, w, cls) {
    const tw = textWidth(str, 'ch-t-b') + 12, left = Math.round(clamp(x - tw / 2, 0, Math.max(0, w - tw)));
    return s('g', { class: 'ch-pill' + (cls ? ' ' + cls : '') }, rect(left, y, Math.round(tw), 17, null, { rx: 5 }), text(left + tw / 2, y + 12, str, 'ch-t-b', { 'text-anchor': 'middle' }));
  }

  // ===================================================================================================== usual ====
  // The day against its usual: the days before as a soft shape (each a small bump, summed), the usual range darker,
  // the day a line in its state's tone. What is far outside stands beyond a break in the axis, drawn as a break.

  // `ring`: the day drawn as a ring holding its state's glyph on a stem from the axis (the hero and the card; the mini
  // keeps a line and a dot); `marks`: the usual as one soft band at most half the plot's height, and the gap from the
  // day before bracketed with its number (the hero alone, round 5 ruling 1)
  const USUAL = {
    hero: { h: 120, top: 20, foot: 24, slot: 46, gap: 14, r: 4, want: [3, 5], labels: true, spike: 6, ring: 6, marks: true },
    card: { h: 64, top: 15, foot: 17, slot: 36, gap: 12, r: 3.5, want: [2, 3], labels: true, spike: 4.5, ring: 4.5, marks: false },
    mini: { h: 24, top: 2, foot: 4, slot: 10, gap: 8, r: 2.5, want: [0, 0], labels: false, spike: 3, ring: 0, marks: false },
  };
  /** Too few days before to draw as a shape (State.file's past.few, fewer than seven): they are dots on the axis. */
  const FEW = 7;

  /** The width of one day's bump, in rows: Silverman's rule for a smooth estimate, never under a third of a row. */
  function bumpWidth(values) {
    const n = values.length, mean = values.reduce((a, b) => a + b, 0) / n;
    const sd = Math.sqrt(values.reduce((a, b) => a + (b - mean) * (b - mean), 0) / Math.max(1, n - 1));
    const sorted = values.slice().sort((a, b) => a - b);
    const q = (p) => { const i = (n - 1) * p, f = Math.floor(i); return sorted[f] + (sorted[Math.min(n - 1, f + 1)] - sorted[f]) * (i - f); };
    const iqr = (q(0.75) - q(0.25)) / 1.34;
    return Math.max(0.9 * Math.min(sd || iqr, iqr || sd) * Math.pow(n, -0.2), 0.35);
  }

  function usualModel(file, o) {
    file = file || {};
    const size = USUAL[o.size] ? o.size : 'hero';
    const rows = known(file.rows) ? file.rows : null;
    const past = [];
    if (file.past && file.past.rows) file.past.rows.forEach((v, i) => { if (known(v)) past.push({ v, d: file.past.days[i] }); });
    const m = { file, size, rows, past, usual: file.usual || null, tone: o.tone !== undefined ? o.tone : toneOfFile(file), caption: size === 'hero' && o.caption !== false && !!file.usual };
    // the glyph inside the day's ring: the state of the check drawn where the caller says (Why), else the file's own
    m.ring = o.ring || ringOf(file);
    // words where a shape would say nothing: no rows yet, no day to compare with, or every day the same
    if (rows === null) { m.words = [file.word || 'No rows', '']; m.kind = 'none'; return m; }
    if (!past.length) { m.words = [fmt.plural(rows, 'row'), file.fixed ? 'a fixed file' : 'no earlier day to compare with']; m.kind = file.fixed ? 'flat' : 'new'; return m; }
    const all = past.map((p) => p.v), lo = minOf(all), hi = maxOf(all);
    if (lo === hi && rows === lo) { m.words = [fmt.plural(rows, 'row'), file.where || `the same on all ${past.length} days before`]; m.kind = 'flat'; return m; }
    // a young month (the record keeps no day before Thu Feb 1): two or three days drawn as a smooth shape would claim a
    // spread nobody measured (Findings on Sat Feb 3 drew two humps), so they are dots on the axis
    m.few = (file.past && file.past.few === true) || past.length < FEW;
    // the days before that keep together are the shape; a day among them that stood far out is set apart
    const core = m.usual || [lo, hi], reach = 4 * Math.max(core[1] - core[0], 1) + 2;
    const near = (v) => v >= core[0] - reach && v <= core[1] + reach;
    m.bulk = past.filter((p) => near(p.v));
    if (!m.bulk.length) m.bulk = past.slice();
    m.strays = past.filter((p) => m.bulk.indexOf(p) < 0);
    m.bl = minOf(m.bulk.map((p) => p.v));
    m.bh = maxOf(m.bulk.map((p) => p.v));
    // the day is on the shape's scale while the shape stays readable beside it; else it stands beyond a break
    const far = 3.5 * Math.max(m.bh - m.bl, 1) + 2;
    m.dayOff = rows < m.bl - far ? -1 : rows > m.bh + far ? 1 : 0;
    // every day before the same: one spike where they all stood, not a bell of a width nobody measured
    m.flat = m.bh === m.bl;
    m.bw = bumpWidth(m.bulk.map((p) => p.v));
    m.pad = m.flat ? 0.6 : 2.4 * m.bw;
    m.dmin = m.dayOff ? m.bl : Math.min(m.bl, rows);
    m.dmax = m.dayOff ? m.bh : Math.max(m.bh, rows);
    // the scale holds the usual too where the usual is near the days (it was wider than the plot on Sat Feb 3 and its
    // stretch of axis ran out of the picture), never so far that the shape would be squeezed to a sliver
    if (m.usual && known(m.usual[0]) && known(m.usual[1])) {
      const span = Math.max(m.dmax - m.dmin, 2 * m.pad, 1);
      m.dmin = Math.min(m.dmin, Math.max(m.usual[0], m.dmin - 3 * span));
      m.dmax = Math.max(m.dmax, Math.min(m.usual[1], m.dmax + 3 * span));
    }
    // the day before, for the gap's bracket: what the day fell or rose by, as the rows over time measure it
    const last = past[past.length - 1];
    m.before = last ? { v: last.v, d: last.d } : null;
    return m;
  }
  /** The glyph inside the day's ring, from the file's state that day: the pause bars while its day waits, the ticked box
   *  once that day was decided, the triangle where it was unusual, a dot where it was as usual. */
  function ringOf(file) {
    if (!file) return 'fine';
    if (file.state === 'held' || file.state === 'refused') return file.tone === 'bad' && (!file.day || file.day.outcome === 'waiting') ? 'held' : 'decided';
    return file.state === 'unusual' ? 'unusual' : 'fine';
  }

  /** What stands beyond a break on one side: the days before that were far out there, and the day if it is. */
  function offSlots(m, side) {
    const out = [];
    const st = m.size === 'mini' ? [] : m.strays.filter((p) => (side < 0 ? p.v < m.bl : p.v > m.bh));
    if (st.length) out.push({ lo: minOf(st.map((p) => p.v)), hi: maxOf(st.map((p) => p.v)), days: st, isDay: false });
    if (m.dayOff === side) {
      if (out[0] && out[0].lo === m.rows && out[0].hi === m.rows) out[0].isDay = true;
      else out.push({ lo: m.rows, hi: m.rows, days: [], isDay: true });
    }
    return out.sort((p, q) => p.lo - q.lo);
  }

  // Drawn in four parts, each given the drawing (cx) and its geometry (g: the lanes, the scale X, the baseline).
  function usualDraw(cx) {
    const { w, h: H, m } = cx, P = USUAL[m.size], lowOff = offSlots(m, -1), highOff = offSlots(m, 1);
    const g = { P, lowOff, highOff, base: H - P.foot - (m.caption ? 14 : 0) - (P.marks && m.usual ? 7 : 0), top: P.top, slots: [], breaks: [] };
    g.x0 = lowOff.length ? lowOff.length * P.slot + P.gap : 0;               // the lane the days before are drawn in
    g.x1 = w - (highOff.length ? highOff.length * P.slot + P.gap : 0);
    g.a = m.dmin - m.pad;
    g.b = m.dmax + m.pad;
    g.per = (g.x1 - g.x0) / (g.b - g.a);                                     // pixels a row
    g.X = (v) => g.x0 + (v - g.a) * g.per;
    // the usual's stretch on the scale, kept inside the lane the days are drawn in; at least 3 px, so a usual of one
    // value (TLS's 815 on Thu Mar 21) is a visible tick
    if (m.usual) {
      const u0 = clamp(g.X(m.usual[0]), g.x0, g.x1), u1 = clamp(g.X(m.usual[1]), g.x0, g.x1), uw = Math.max(3, u1 - u0);
      g.usual = [clamp((u0 + u1) / 2 - uw / 2, g.x0, g.x1 - uw), 0];
      g.usual[1] = g.usual[0] + uw;
    }
    if (m.few) usualDots(cx, g); else usualShape(cx, g);
    usualScale(cx, g);
    if (P.marks && g.usual) usualBand(cx, g);
    usualBeyond(cx, g);
    usualDay(cx, g);
    if (P.marks) usualGap(cx, g);
    return g;
  }

  /** The usual as a thin band on the axis (round 5, rulings-3 ruling 7): 7 px under the baseline, in the data ink at
   *  3:1, its two ends ticks. Nothing filled stands over the curve: the shape's own stretch between the usual's edges is
   *  tinted (usualShape), and the band is named under the axis ("usual 1,433–1,441", usualScale). */
  function usualBand(cx, g) {
    const { svg } = cx, base = g.base, [a, z] = g.usual;
    svg.appendChild(rect(n1(a), base + 1, n1(Math.max(3, z - a)), 7, 'ch-uband', { rx: 1.5 }));
  }

  /** A young month's few days before: a dot each on the axis, stacked where two would touch. */
  function usualDots(cx, g) {
    const { svg, m } = cx, { X, base, P } = g, r = Math.max(2.5, P.r - 0.5), placed = [];
    m.bulk.slice().sort((p, q) => p.v - q.v).forEach((p) => {
      const x = X(p.v);
      let k = 0;
      while (placed.some((q) => q.k === k && Math.abs(q.x - x) < r * 2 + 1)) k++;
      placed.push({ x, k });
      svg.appendChild(circle(n1(x), n1(base - r - 1 - k * (r * 2 + 1)), r, 'ch-fewdot'));
    });
    g.surface = () => base - r - 1;
  }

  /** The days before: each a soft bump, summed; the usual range of it darker. */
  function usualShape(cx, g) {
    const { svg, h: H, m } = cx, { X, base, top, x0, x1 } = g;
    const xs = m.bulk.map((p) => X(p.v)), sigma = m.flat ? g.P.spike : m.bw * g.per;
    const dens = (x) => { let y = 0; for (let i = 0; i < xs.length; i++) { const u = (x - xs[i]) / sigma; if (u > -4 && u < 4) y += Math.exp(-0.5 * u * u); } return y; };
    const pts = [];
    let peak = 0;
    for (let x = x0; x < x1 + 0.75; x += 1.5) { const xx = Math.min(x, x1), y = dens(xx); pts.push([xx, y]); if (y > peak) peak = y; }
    const yOf = (y) => base - (y / peak) * (base - top - 2) * 0.88;
    g.surface = (x) => yOf(dens(x));
    const d = `M${n1(x0)},${base}` + pts.map((p) => `L${n1(p[0])},${n1(yOf(p[1]))}`).join('') + `L${n1(x1)},${base}Z`;
    const edge = 'M' + pts.map((p) => `${n1(p[0])},${n1(yOf(p[1]))}`).join('L');
    // the shape is denser toward its top: a fill that fades to the baseline, in ink
    const fade = (head, foot) => {
      const id = cx.part();
      cx.defs().appendChild(s('linearGradient', { id, gradientUnits: 'userSpaceOnUse', x1: 0, y1: top, x2: 0, y2: base }, s('stop', { offset: 0, class: head }), s('stop', { offset: 1, class: foot })));
      return `url(#${id})`;
    };
    svg.appendChild(path(d, null, { fill: fade('ch-hump-top', 'ch-hump-foot') }));
    svg.appendChild(path(edge, 'ch-hump-edge'));
    if (!g.usual) return;
    const clip = cx.part(), [ux, uz] = g.usual;
    cx.defs().appendChild(s('clipPath', { id: clip }, rect(n1(ux), 0, n1(uz - ux), H)));
    svg.appendChild(s('g', { 'clip-path': `url(#${clip})` }, path(d, null, { fill: fade('ch-usual-top', 'ch-usual-foot') }), path(edge, 'ch-hump-edge ch-hump-edge-usual')));
  }

  /** The scale: a baseline with round numbers under it, the usual stretch of it darker and, on the hero, named. */
  function usualScale(cx, g) {
    const { svg, w, m } = cx, { X, base, x0, x1, P } = g;
    svg.appendChild(line(n1(x0), half(base), n1(x1), half(base), 'ch-axis'));
    if (!P.labels) return;
    if (g.usual && !P.marks) svg.appendChild(line(n1(g.usual[0]), base + 1, n1(g.usual[1]), base + 1, 'ch-usual-axis'));
    const from = g.lowOff.length ? x0 : 0, to = g.highOff.length ? x1 : w;
    let tk = roundTicks(g.a + 8 / g.per, g.b - 8 / g.per, P.want[0], P.want[1], true).values;
    const room = tk.length ? maxOf(tk.map((v) => textWidth(fmt.n(v)))) + 10 : 0;
    while (tk.length > 1 && X(tk[1]) - X(tk[0]) < room) tk = tk.filter((v, i) => i % 2 === 0);
    tk = tk.filter((v) => { const reach = textWidth(fmt.n(v)) / 2; return X(v) - reach >= from && X(v) + reach <= to; });
    // (the hero's usual is a band under the axis: its numbers stand under the band)
    const down = P.marks && g.usual ? 7 : 0;
    tk.forEach((v) => {
      svg.appendChild(line(half(X(v)), base, half(X(v)), base + 4 + down, 'ch-axis'));
      svg.appendChild(text(n1(X(v)), base + 15 + down, fmt.n(v), '', { 'text-anchor': 'middle' }));
    });
    if (m.caption && g.usual) {
      const cap = 'usual ' + (m.usual[0] === m.usual[1] ? fmt.n(m.usual[0]) : m.file.usualSaid || fmt.range(m.usual[0], m.usual[1])), cw = textWidth(cap);
      svg.appendChild(text(n1(clamp((g.usual[0] + g.usual[1]) / 2, cw / 2, w - cw / 2)), base + 31 + down, cap, 'ch-ucap', { 'text-anchor': 'middle' }));
    }
  }

  /** Beyond a break: a value far outside, on a stretch of axis of its own with its own number, and the cut between. */
  function usualBeyond(cx, g) {
    const { svg, m } = cx, { base, x0, x1, P } = g, k = m.size === 'mini' ? 0.6 : 1;
    const slotAt = (slot, sx) => {
      const l = sx - P.slot / 2 + 3, r = sx + P.slot / 2 - 3;
      svg.appendChild(line(n1(l), half(base), n1(r), half(base), 'ch-axis'));
      if (P.labels) {
        svg.appendChild(line(half(sx), base, half(sx), base + 4, 'ch-axis'));
        svg.appendChild(text(n1(sx), base + 15 + (P.marks && m.usual ? 7 : 0), fmt.range(slot.lo, slot.hi), '', { 'text-anchor': 'middle' }));
      }
      if (!slot.isDay) svg.appendChild(circle(n1(sx), base - P.r + 0.5, P.r - 1, 'ch-stray'));
      g.slots.push({ slot, x: sx, l, r });
    };
    const breakAt = (x) => {
      svg.appendChild(path(`M${n1(x - 4.5 * k)},${n1(base + 5 * k)}L${n1(x - 0.5 * k)},${n1(base - 4 * k)}M${n1(x + 0.5 * k)},${n1(base + 5 * k)}L${n1(x + 4.5 * k)},${n1(base - 4 * k)}`, 'ch-break'));
      g.breaks.push(x);
    };
    g.lowOff.forEach((sl, i) => { slotAt(sl, P.slot * (i + 0.5)); breakAt(i + 1 < g.lowOff.length ? P.slot * (i + 1) : x0 - P.gap / 2); });
    g.highOff.forEach((sl, i) => { breakAt(i ? x1 + P.gap + P.slot * i : x1 + P.gap / 2); slotAt(sl, x1 + P.gap + P.slot * (i + 0.5)); });
  }

  /** The day: a line with a dot where it stands on the scale, in its state's tone, with its rows and its name. */
  function usualDay(cx, g) {
    const { svg, w, m } = cx, { base, P } = g, f = m.file;
    const own = g.slots.find((x) => x.slot.isDay);
    const tone = m.tone || null, dx = Math.round(own ? own.x : g.X(m.rows)) + (tone ? 0 : 0.5);     // a hairline sits on the half pixel
    g.dayX = dx;
    if (P.ring) {
      // the day: a ring holding its state's glyph at the top of a stem from its value on the axis, so it has the
      // height of the shape beside it (the old curve's strongest trait) and the mark every picture of the day wears
      const ry = Math.max(P.ring + 4, (P.labels ? 4 : 1) + P.ring + 3);
      g.ringY = ry;
      svg.appendChild(line(dx, base, dx, ry + P.ring + 3, 'ch-dayline', { 'data-tone': tone }));
      svg.appendChild(circle(dx, base + 0.5, 2, 'ch-daydot ch-daydot-foot', { 'data-tone': tone }));
      svg.appendChild(dayRing(dx, ry, P.ring, m.ring, tone));
    } else {
      svg.appendChild(line(dx, base, dx, P.labels ? 4 : 1, 'ch-dayline', { 'data-tone': tone }));
      svg.appendChild(circle(dx, base + 0.5, tone ? P.r : P.r - 0.5, 'ch-daydot', { 'data-tone': tone }));
    }
    if (P.labels) {
      const lead = fmt.plural(m.rows, 'row'), rest = f.date ? ' · ' + fmt.wd(f.date) : '';
      const lw = textWidth(lead, 'ch-t-b'), rw = rest ? textWidth(rest) + 4 : 0;
      const off = P.ring ? P.ring + 6 : 7;
      const right = dx + off + lw + rw <= w, fits = right || dx - off - lw - rw >= 0;
      const side = right || (!fits && dx + off + lw <= w) ? 1 : -1;
      svg.appendChild(text(dx + off * side, P.ring ? g.ringY + 4 : m.size === 'hero' ? 12 : 11, [tspan(lead, 'ch-t-b ch-t-ink'), fits ? rest : null], 'ch-daylabel', { 'text-anchor': side > 0 ? 'start' : 'end', 'data-tone': tone }));
    }
    // each value the days before took, for the readout
    const by = {};
    m.bulk.forEach((p) => { (by[p.v] = by[p.v] || []).push(p.d); });
    g.values = Object.keys(by).map((v) => ({ v: +v, x: g.X(+v), days: by[v] }));
  }

  /** This day's ring: a light disc in its tone holding the state's glyph (pause bars, triangle, ticked box or dot), the
   *  same mark Why puts on every picture of the day. */
  function dayRing(x, y, r, state, tone) {
    const g = r * 0.62, kids = [circle(x, y, r + 3, 'ch-dayring')];
    if (state === 'held') kids.push(rect(n1(x - g * 0.8), n1(y - g), n1(g * 0.6), n1(g * 2), 'ch-dayglyph', { rx: 0.6 }), rect(n1(x + g * 0.2), n1(y - g), n1(g * 0.6), n1(g * 2), 'ch-dayglyph', { rx: 0.6 }));
    else if (state === 'unusual') kids.push(path(`M${n1(x)},${n1(y - g * 1.15)}L${n1(x + g * 1.1)},${n1(y + g * 0.8)}L${n1(x - g * 1.1)},${n1(y + g * 0.8)}Z`, 'ch-dayglyph'));
    else if (state === 'decided') kids.push(rect(n1(x - g * 0.9), n1(y - g * 0.9), n1(g * 1.8), n1(g * 1.8), 'ch-dayglyph-s', { rx: 1.2 }), path(`M${n1(x - g * 0.5)},${n1(y)}l${n1(g * 0.38)},${n1(g * 0.4)}l${n1(g * 0.66)},${n1(-g * 0.78)}`, 'ch-dayglyph-s'));
    else kids.push(circle(x, y, n1(g * 0.75), 'ch-dayglyph'));
    return s('g', { class: 'ch-dayring-g', 'data-tone': tone || 'ink' }, kids);
  }

  /** The gap: where the day stands outside its usual, a bracket on the axis from the usual's near edge to the day, with
   *  its number and what its far end is ("−1,433 to usual" on Wed Mar 27): the picture's reference is the usual, so the
   *  gap is measured from what it shows (rulings-3, 7). The rows over time measure the fall from the day before. */
  function usualGap(cx, g) {
    const { svg, w, m } = cx, { base } = g;
    const u = m.usual;
    if (!u || !known(m.rows) || (m.rows >= u[0] && m.rows <= u[1])) return;
    const edge = m.rows < u[0] ? u[0] : u[1];
    const bx = m.rows < u[0] ? g.usual[0] : g.usual[1], dx = g.dayX;
    if (Math.abs(bx - dx) < 12) return;
    const y = base - 8, tone = m.tone || null;
    svg.appendChild(path(`M${n1(dx)},${y - 4}v8M${n1(dx)},${y}H${n1(bx)}M${n1(bx)},${y - 4}v8`, 'ch-gap', { 'data-tone': tone }));
    const num = (m.rows < edge ? '−' : '+') + fmt.n(Math.abs(m.rows - edge)), said = num + ' to usual';
    const tw = textWidth(num, 'ch-t-b') + textWidth(' to usual') + 4;
    // the number in the empty stretch between the day and the days before where it fits there (never on the shape),
    // else over the bracket's middle
    // (the shape's foot within four bump widths of its outer days is all but flat: the number may stand over it)
    const near = m.rows < edge ? Math.max(g.X(m.bl) - 4 * g.per * m.bw, g.x0 + 12) : Math.min(g.X(m.bh) + 4 * g.per * m.bw, g.x1 - 12);
    const free = m.rows < edge ? [dx + 5, Math.min(near, bx)] : [Math.max(near, bx), dx - 5];
    const mid = free[1] - free[0] >= tw + 4 ? (free[0] + free[1]) / 2 : clamp((dx + bx) / 2, tw / 2 + 2, w - tw / 2 - 2);
    svg.appendChild(text(n1(mid), y - 6, [tspan(num, 'ch-t-b ch-gapnum'), tspan(' to usual', 'ch-gapword')], '', { 'text-anchor': 'middle', 'data-tone': tone }));
    g.gap = { x0: Math.min(dx, bx), x1: Math.max(dx, bx), said, edge };
  }

  function usualHit(cx, geo, x) {
    if (Math.abs(x - geo.dayX) <= 6) return 'day';
    const slot = geo.slots.find((g) => x >= g.l - 3 && x <= g.r + 3);
    if (slot) return slot.slot.isDay ? 'day' : 'off:' + geo.slots.indexOf(slot);
    if (geo.breaks.some((b) => Math.abs(x - b) <= 7)) return 'break';
    if (x < geo.x0 || x > geo.x1) return null;
    let best = null;
    geo.values.forEach((g) => { if (!best || Math.abs(g.x - x) < Math.abs(best.x - x)) best = g; });
    return best ? 'v:' + best.v : null;
  }
  function usualOver(cx, geo, key) {
    if (key === 'day') { cx.over.appendChild(known(geo.ringY) ? circle(geo.dayX, geo.ringY, geo.P.ring + 6, 'ch-ring') : circle(geo.dayX, geo.base + 0.5, geo.P.r + 3, 'ch-ring')); return; }
    if (key.slice(0, 4) === 'off:') { const sl = geo.slots[+key.slice(4)]; if (sl) cx.over.appendChild(circle(n1(sl.x), geo.base - geo.P.r + 0.5, geo.P.r + 2, 'ch-ring')); return; }
    if (key.slice(0, 2) !== 'v:') return;
    const g = geo.values.find((p) => 'v:' + p.v === key);
    if (!g) return;
    const y = geo.surface(g.x);
    cx.over.appendChild(line(half(g.x), geo.base, half(g.x), n1(y), 'ch-rule'));
    cx.over.appendChild(circle(half(g.x), n1(y), 2.5, 'ch-dot'));
  }
  function usualTip(cx, geo, key) {
    const m = cx.m, f = m.file, days = (list) => (list.length <= 2 ? ': ' + list.map(fmt.day).join(' and ') : '');
    if (key === 'day') return { x: geo.dayX, y: 2, yb: geo.base, title: f.label || fmt.plural(m.rows, 'row'), lines: [f.said || fmt.plural(m.rows, 'row')] };
    if (key === 'break') return { x: geo.breaks[0], y: geo.base - 8, yb: geo.base + 8, title: 'The axis is cut here', lines: [`What stands beyond it is far from ${fmt.range(m.bl, m.bh)}`] };
    if (key.slice(0, 4) === 'off:') {
      const g = geo.slots[+key.slice(4)], list = g.slot.days.map((p) => p.d);
      return { x: g.x, y: geo.base - 10, yb: geo.base + 8, title: fmt.range(g.slot.lo, g.slot.hi) + ' rows', lines: [`${fmt.n(list.length)} of the ${fmt.n(m.past.length)} days before${days(list)}`] };
    }
    const g = geo.values.find((p) => 'v:' + p.v === key);
    return g ? { x: g.x, y: geo.surface(g.x) - 4, yb: geo.base + 8, title: fmt.plural(g.v, 'row'), lines: [`${fmt.n(g.days.length)} of the ${fmt.n(m.past.length)} days before${days(g.days)}`] } : null;
  }
  function usualLabel(m) {
    const f = m.file, name = [f.name, f.label].filter(Boolean).join(', ');
    const said = f.said || (m.rows === null ? m.words[0] : fmt.plural(m.rows, 'row'));
    const usual = !m.usual || m.kind === 'flat' ? '' : `; usual ${fmt.n(m.usual[0])}${m.usual[1] !== m.usual[0] ? ' to ' + fmt.n(m.usual[1]) : ''}`;
    const edge = m.usual && known(m.rows) ? (m.rows < m.usual[0] ? m.usual[0] : m.rows > m.usual[1] ? m.usual[1] : null) : null;
    const before = edge !== null ? `; ${m.rows < edge ? '−' : '+'}${fmt.n(Math.abs(m.rows - edge))} to the usual's ${m.rows < edge ? 'low' : 'high'} end` : '';
    const few = m.few ? `; only ${fmt.plural(m.past.length, 'day')} before, drawn as dots` : '';
    return `${name ? name + ': ' : ''}${said}${usual || (m.words && m.words[1] && said.indexOf(m.words[1]) < 0 ? ', ' + m.words[1] : '')}${before}${few}.`;
  }

  Charts.usual = drawing('usual', {
    model: usualModel,
    guess: 400,
    label: usualLabel,
    words: (m) => (m.words ? h('div.ch-said', { 'data-size': m.size, 'data-kind': m.kind }, h('b', m.words[0]), m.words[1] && m.size !== 'mini' ? h('span', m.words[1]) : null) : null),
    height: (m, o) => o.height || USUAL[m.size].h,
    draw: usualDraw, hit: usualHit, over: usualOver, tip: usualTip,
  });

  // ====================================================================================================== line ====
  // A measure over days on a real axis: round gridlines, a tick a week, last month's range as a band, the low and
  // the last value labelled, a gap where a day has no value, a hollow point where one still waits, a change's step
  // drawn as a break under its flag, and what was going on written along the top.

  const LINE = { panel: { h: 200, rows: 1 }, wide: { h: 220, rows: 2 } };
  const NO_VALUE = { waits: 'Paused', kept: 'Not published', unrecorded: 'No score' };

  /** The range the month before kept to, for a line's band: asked of State where the caller gives none. */
  function monthBefore(score, key) {
    if (!score.month || !root.State || !root.State.score) return null;
    const prev = date.month(date.add(score.month + '-01', -1));
    let before;
    try { before = root.State.score(prev); } catch (e) { return null; }
    const v = (before.series || []).map((p) => p[key]).filter(known);
    return v.length ? { low: minOf(v), high: maxOf(v), label: fmt.monthName(prev) + '’s range' } : null;
  }

  function lineModel(score, o) {
    score = score || {};
    const key = o.measure === 'coverage' ? 'coverage' : 'score';
    const pts = (score.series || []).map((p, i) => ({ i, d: p.d, v: known(p[key]) ? p[key] : null, toCome: !!p.toCome }));
    const seen = pts.filter((p) => p.v !== null);
    const why = {};
    (score.noScore || []).forEach((d) => { why[d] = 'waits'; });
    (score.noScoreWhy || []).forEach((x) => { why[x.d] = x.kind; });
    const m = { key, size: LINE[o.size] ? o.size : 'panel', pts, seen, why, notes: score.notes || [], title: o.label || (key === 'coverage' ? 'Coverage' : 'Posture score') };
    m.cuts = (score.cuts || []).filter((c) => c.series === key);
    m.adj = m.cuts.length && score.adjusted && Array.isArray(score.adjusted[key]) ? score.adjusted[key] : null;
    m.band = o.band === false ? null : o.band && known(o.band.low) ? o.band : monthBefore(score, key);
    m.last = seen[seen.length - 1] || null;
    m.low = seen.reduce((a, p) => (!a || p.v < a.v ? p : a), null);
    m.high = seen.reduce((a, p) => (!a || p.v > a.v ? p : a), null);
    m.oneMonth = pts.length > 0 && date.month(pts[0].d) === date.month(pts[pts.length - 1].d);
    m.dayText = (d) => (m.oneMonth ? fmt.wd(d) : fmt.day(d));
    return m;
  }

  /**
   * The step a change made in the measure, on its own day: from where the line would stand without the change (the
   * adjusted line) to where it stands. Null unless both are known and differ by the step the record gives.
   */
  function stepOf(m, cut, i) {
    const before = m.adj && known(m.adj[i]) ? m.adj[i] : null, after = m.pts[i] ? m.pts[i].v : null;
    return before !== null && after !== null && known(cut.step) && Math.abs(after - before - cut.step) < 0.051 ? { before, after } : null;
  }

  /**
   * The marks along the top of a line: an event over the days it covers, a rule change on its day, a cut's flag.
   * Their rank is their claim on the room for a title: the change that cut this measure first (the chart is about
   * it, so its title may be cut short and its flag always stands), then a change still to come, what was going on,
   * and the other changes.
   */
  function lineMarks(m, at, X, slot) {
    return m.notes.map((nt) => {
      const i = at[nt.d];
      if (i === undefined) return null;
      const cut = m.cuts.find((c) => c.change === nt.id && c.d === nt.d) || null;
      if (nt.kind === 'event') {
        const j = nt.until && at[nt.until] !== undefined ? at[nt.until] : i;
        return { nt, i, l: X(i) - Math.max(slot / 2 - 1, 3), r: X(j) + Math.max(slot / 2 - 1, 3), title: nt.title, rank: 2, either: true };
      }
      if (cut) {
        // the step's figure stands on the step itself where its two levels are known; else it leads the title
        const xc = half(X(i) - slot / 2), step = stepOf(m, cut, i);
        return { nt, i, cut, step, xc, l: xc - 1, r: xc + 8, lead: step ? '' : fmt.signed(cut.step), title: nt.title, rank: 0, trim: true, stays: true };
      }
      return { nt, i, l: X(i) - 4, r: X(i) + 4, title: nt.title, rank: nt.coming ? 1 : 3, either: !!nt.coming };
    }).filter(Boolean).sort((p, q) => p.l - q.l);
  }

  /** The y scale of a line: round gridlines, and never tighter than a point, so that a steady measure reads steady. */
  function lineScale(m, o) {
    const all = m.seen.map((p) => p.v).concat((m.adj || []).filter(known), m.band ? [m.band.low, m.band.high] : []);
    let lo = minOf(all), hi = maxOf(all);
    const least = o.minSpan || 1;
    if (hi - lo < least) { const mid = (hi + lo) / 2; lo = mid - least / 2; hi = mid + least / 2; }
    const span = hi - lo;
    lo -= span * 0.22; hi += span * 0.16;
    const grid = roundTicks(lo + span * 0.04, hi - span * 0.02, 2, 4, false);
    return { lo, hi, grid, say: (v) => v.toFixed(grid.step < 1 ? 1 : 0) };
  }

  // Drawn in five parts, each given the drawing (cx) and its geometry (g: the plot's edges, the scales X and Y).
  function lineDraw(cx) {
    const { svg, w, h: H, m, o } = cx, n = m.pts.length;
    if (!m.seen.length) { svg.appendChild(text(0, 14, 'No value yet')); return { none: true }; }
    const sc = lineScale(m, o), base = H - 24;
    const L = Math.ceil(maxOf(sc.grid.values.map((v) => textWidth(sc.say(v)))) + 8);
    // room at the right for the last value, beside the last mark
    const hollow = m.pts.filter((p) => p.v === null && !p.toCome && m.why[p.d]);
    const lastMark = Math.max(m.last.i, hollow.length ? hollow[hollow.length - 1].i : 0);
    const endText = m.last.v.toFixed(1), ew = textWidth(endText, 'ch-t-b') + 9;
    const R = Math.min(w - 5, L + (w - ew - L) / ((lastMark + 0.5) / n));
    const slot = (R - L) / n, X = (i) => L + (i + 0.5) * slot;
    const at = {};
    m.pts.forEach((p) => { at[p.d] = p.i; });
    // A mark is drawn only with its title; the rest is in the day's readout. A cut's flag always stands: the break
    // needs it, even where the caller wants no notes (it then stands alone, with the step's figure).
    const every = lineMarks(m, at, X, slot);
    const marks = o.notes === false ? every.filter((mk) => mk.cut).map((mk) => Object.assign({}, mk, { title: '' })) : every;
    const titles = placeTitles(marks, w, LINE[m.size].rows, '', null, o.notes === 'all');
    const stands = marks.map((mk, i) => !!titles[i] || !!mk.cut || o.notes === 'all');
    const T = !stands.some(Boolean) ? 10 : titles.some((p) => p && p.row) ? 41 : 26;
    const Y = (v) => T + ((sc.hi - v) / (sc.hi - sc.lo)) * (base - T);
    const g = { L, R, T, base, slot, X, Y, n, at, sc, hollow, lastMark, endText, marks: every, texts: [] };   // texts: where labels stand
    g.hollowY = (i) => Y((m.seen.filter((q) => q.i < i).pop() || m.seen[0]).v);     // where the last value still stands

    lineFrame(cx, g);
    const steps = lineSteps(cx, g, marks, stands);          // measured first: the line's own labels keep clear of them
    const trace = lineTrace(cx, g);
    lineBandName(cx, g);
    // the steps are drawn once those labels stand (a rule breaks around them), and arrive with the line, wiped in once
    svg.appendChild(wiped(cx, steps.map((el) => el()).concat(trace)));
    lineNotes(cx, g, marks, titles, stands);
    return g;
  }

  /** The band, the grid with its numbers, and the days along the foot: a tick each Monday, the ends named. */
  function lineFrame(cx, g) {
    const { svg, m } = cx, { L, R, X, Y, base, sc, n } = g;
    if (m.band) svg.appendChild(rect(L, n1(Y(m.band.high)), n1(R - L), Math.max(2, n1(Y(m.band.low) - Y(m.band.high))), 'ch-band', { rx: 2 }));
    sc.grid.values.forEach((v) => {
      svg.appendChild(line(L, half(Y(v)), n1(R), half(Y(v)), 'ch-grid'));
      svg.appendChild(text(L - 6, Math.round(Y(v)) + 4, sc.say(v), '', { 'text-anchor': 'end' }));
    });
    svg.appendChild(line(L, half(base), n1(R), half(base), 'ch-axis'));
    const firstText = fmt.dayShort(m.pts[0].d), lastText = fmt.dayShort(m.pts[n - 1].d);
    svg.appendChild(text(L, base + 17, firstText));
    svg.appendChild(text(n1(R), base + 17, lastText, '', { 'text-anchor': 'end' }));
    g.dayLabels = [[L, L + textWidth(firstText)], [R - textWidth(lastText), R]];      // where the days are named, for the readout to cover whole
    let free = L + textWidth(firstText) + 8;
    const stop = R - textWidth(lastText) - 8;
    m.pts.forEach((p) => {
      if (date.dow(p.d) !== 1) return;
      svg.appendChild(line(half(X(p.i)), base, half(X(p.i)), base + 4, 'ch-axis'));
      const dom = +p.d.slice(8), str = dom <= 7 && p.i > 6 ? fmt.dayShort(p.d) : String(dom), tw = textWidth(str);
      if (X(p.i) - tw / 2 >= free && X(p.i) + tw / 2 <= stop) {
        svg.appendChild(text(n1(X(p.i)), base + 17, str, '', { 'text-anchor': 'middle' }));
        g.dayLabels.push([X(p.i) - tw / 2, X(p.i) + tw / 2]);
        free = X(p.i) + tw / 2 + 8;
      }
    });
  }

  /**
   * A change's own step, drawn where it happened: a dotted rule down the day it took effect, and on it the step
   * itself as a measure line from where the line would have stood to where it stands, with its figure beside it.
   * Returns what draws each part, to be called once every label of the line has its place.
   */
  function lineSteps(cx, g, marks, stands) {
    const { Y, L } = g, ny = g.T - 8, parts = [];
    marks.forEach((mk, k) => {
      if (!mk.cut || !stands[k]) return;
      parts.push(() => s('g', null, clearOf(mk.xc, ny - 5, g.base, g.texts.filter((t) => !t.step)).map((p) => line(mk.xc, n1(p[0]), mk.xc, n1(p[1]), 'ch-cut'))));
      if (!mk.step) return;
      const y0 = half(Y(mk.step.before)), y1 = half(Y(mk.step.after));
      const str = fmt.signed(mk.cut.step), tw = textWidth(str, 'ch-t-ink ch-t-b');
      const left = mk.xc - 8 - tw >= L + 2, tx = left ? mk.xc - 8 : mk.xc + 8, ty = Math.round((y0 + y1) / 2) + 4;
      const box = [left ? tx - tw : tx, left ? tx : tx + tw, ty - 10, ty + 3];
      box.step = true;
      g.texts.push(box);
      parts.push(() => s('g', null,
        path(`M${mk.xc - 3.5},${y0}H${mk.xc + 3.5}M${mk.xc},${y0}V${y1}M${mk.xc - 3.5},${y1}H${mk.xc + 3.5}`, 'ch-step'),
        text(tx, ty, str, 'ch-t-ink ch-t-b ch-halo', { 'text-anchor': left ? 'end' : 'start' })));
    });
    return parts;
  }

  /**
   * The line and what it carries, as a list of parts: a gap where a day has no value, a break where a change cut it,
   * the line with that step taken out, the hollow points, the low and the last value.
   */
  function lineTrace(cx, g) {
    const { m } = cx, { L, R, X, Y, at, base } = g, drawn = [];
    const runs = [];
    let run = [];
    m.pts.forEach((p) => {
      if (p.v === null || m.cuts.some((c) => c.d === p.d)) { if (run.length) runs.push(run); run = []; }
      if (p.v !== null) run.push(p);
    });
    if (run.length) runs.push(run);
    runs.forEach((r) => {
      if (r.length === 1) drawn.push(circle(n1(X(r[0].i)), n1(Y(r[0].v)), 1.5, 'ch-lone'));
      else drawn.push(path('M' + r.map((p) => `${n1(X(p.i))},${n1(Y(p.v))}`).join('L'), 'ch-trace'));
    });
    // whether a box [x0, x1, y0, y1] is clear of the line and of its hollow points (each stretch asked at a few places)
    const clear = (bx) => {
      const inside = (x, y) => x >= bx[0] - 2 && x <= bx[1] + 2 && y >= bx[2] - 2 && y <= bx[3] + 2;
      return !runs.some((r) => r.some((p, k) => {
        if (inside(X(p.i), Y(p.v))) return true;
        const q = r[k + 1];
        return !!q && [0.25, 0.5, 0.75].some((t) => inside(X(p.i) + (X(q.i) - X(p.i)) * t, Y(p.v) + (Y(q.v) - Y(p.v)) * t));
      })) && !g.hollow.some((p) => inside(X(p.i), g.hollowY(p.i)));
    };
    if (m.adj) {
      // dashed from the day before the cut, and named at its end: over it where it is long enough, else under it
      const firstCut = minOf(m.cuts.map((c) => at[c.d])), from = m.seen.filter((p) => p.i < firstCut).pop(), name = 'step taken out';
      const pa = (from ? [[from.i, from.v]] : []).concat(m.pts.filter((p) => p.i >= firstCut && known(m.adj[p.i])).map((p) => [p.i, m.adj[p.i]]));
      if (pa.length > 1) {
        const end = pa[pa.length - 1], ex = X(end[0]), ey = Y(end[1]), nw = textWidth(name);
        drawn.push(path('M' + pa.map((p) => `${n1(X(p[0]))},${n1(Y(p[1]))}`).join('L'), 'ch-trace-adj'));
        // on the side the step did not go, so that it never lies across the step's own measure line
        const cut = m.cuts.find((c) => at[c.d] === firstCut), down = !cut || !(cut.step > 0);
        const over = [ex - nw, ex, ey - 19, ey - 6], under = [ex - nw, ex, ey + 6, ey + 19];
        const fits = (bx) => bx[0] >= L + 2 && bx[2] >= g.T && bx[3] <= base - 2 && clear(bx) && !g.texts.some((t) => bx[0] < t[1] + 4 && bx[1] > t[0] - 4 && bx[2] < t[3] && bx[3] > t[2]);
        const beside = ex - nw >= X(firstCut) - g.slot / 2 + 5;                      // it stands wholly after the cut
        const bx = fits(down ? over : under) ? (down ? over : under) : beside && fits(down ? under : over) ? (down ? under : over) : null;
        if (bx) {
          // a gridline that would run through its words is broken across it (a halo alone leaves the line between words)
          const struck = g.sc.grid.values.some((v) => Y(v) > bx[2] + 1 && Y(v) < bx[3] - 1);
          const onBand = m.band && bx[3] > Y(m.band.high) && bx[2] < Y(m.band.low);
          if (struck && !onBand) drawn.push(rect(n1(bx[0] - 3), n1(bx[2] + 1), n1(bx[1] - bx[0] + 6), n1(bx[3] - bx[2] - 2), 'ch-patch'));
          drawn.push(text(n1(ex), n1(bx === over ? ey - 9 : ey + 16), name, 'ch-halo', { 'text-anchor': 'end' }));
          g.texts.push(bx);
        }
      }
    }
    g.hollow.forEach((p) => drawn.push(circle(n1(X(p.i)), n1(g.hollowY(p.i)), 3, 'ch-hollow', { 'data-tone': m.why[p.d] === 'waits' ? 'bad' : null })));
    if (m.low && m.low.v !== m.last.v) {
      // under the dip. It takes a halo only where a gridline would strike it through, in the colour of what it stands on
      const str = m.low.v.toFixed(1), tw = textWidth(str), lx = clamp(X(m.low.i), L + tw / 2 + 2, R - tw / 2 - 2), y = Y(m.low.v) + 14;
      const bx = [lx - tw / 2 - 2, lx + tw / 2 + 2, y - 10, y + 3];
      const struck = g.sc.grid.values.some((v) => Y(v) > bx[2] && Y(v) < bx[3]) || base < bx[3];
      const onBand = m.band && y - 4 > Y(m.band.high) && y - 4 < Y(m.band.low);
      drawn.push(text(n1(lx), n1(y), str, struck ? 'ch-halo' + (onBand ? ' ch-halo-band' : '') : '', { 'text-anchor': 'middle' }));
      g.texts.push(bx);
    }
    drawn.push(circle(n1(X(m.last.i)), n1(Y(m.last.v)), 3, 'ch-end'));
    drawn.push(text(n1(X(g.lastMark) + 8), n1(Y(m.last.v) + 4), g.endText, 'ch-t-ink ch-t-b'));
    return drawn;
  }

  /** The band's name at its edge: under it at the left, or at the right where another label stands at the left. */
  function lineBandName(cx, g) {
    const { svg, m } = cx, { L, R, T, Y, base } = g;
    if (!m.band || !m.band.label) return;
    const bw = textWidth(m.band.label), below = Y(m.band.low) + 13 <= base - 3, y = below ? Y(m.band.low) + 13 : Y(m.band.high) - 5;
    const hits = (x0) => g.texts.some((t) => x0 < t[1] + 4 && x0 + bw > t[0] - 4 && y - 10 < t[3] && y > t[2]);
    const x = !hits(L + 4) ? L + 4 : !hits(R - 4 - bw) ? R - 4 - bw : null;
    if (x !== null && y > T + 8) { svg.appendChild(text(n1(x), n1(y), m.band.label, 'ch-halo')); g.texts.push([x, x + bw, y - 10, y + 3]); }
  }

  /** The marks along the top and the titles that found room: an event's bar, a rule change's diamond, a cut's flag. */
  function lineNotes(cx, g, marks, titles, stands) {
    const { svg } = cx, ny = g.T - 8;
    marks.forEach((mk, k) => {
      const x = g.X(mk.i);
      if (!stands[k]) return;
      if (mk.nt.kind === 'event') svg.appendChild(rect(n1(mk.l), ny - 1.5, n1(mk.r - mk.l), 3, 'ch-event', { rx: 1.5 }));
      else if (mk.cut) svg.appendChild(path(`M${mk.xc},${ny - 5.5}L${mk.xc + 7.5},${ny - 2}L${mk.xc},${ny + 1.5}Z`, 'ch-change'));
      else svg.appendChild(path(`M${n1(x)},${ny - 4}L${n1(x + 4)},${ny}L${n1(x)},${ny + 4}L${n1(x - 4)},${ny}Z`, 'ch-change' + (mk.nt.coming ? ' ch-coming' : '')));
    });
    titles.forEach((p) => { if (p) svg.appendChild(titleText(p, p.row ? ny - 11 : ny + 4, '')); });
  }

  function lineOver(cx, geo, d) {
    const m = cx.m, i = geo.at[d];
    if (geo.none || i === undefined) return;
    const p = m.pts[i], x = geo.X(i);
    // the rule stops short of a label that stands in its way, and goes on under it
    clearOf(x, geo.T, geo.base, geo.texts).forEach((part) => cx.over.appendChild(line(half(x), n1(part[0]), half(x), n1(part[1]), 'ch-rule')));
    const none = p.toCome ? 'To come' : NO_VALUE[m.why[d]] || 'No value';
    if (p.v !== null) cx.over.appendChild(circle(n1(x), n1(geo.Y(p.v)), 3.5, 'ch-dot'));
    else if (m.why[d]) cx.over.appendChild(circle(n1(x), n1(geo.hollowY(i)), 4.5, 'ch-ring'));
    // the readout stands on the axis: a day's name it would half cover is covered whole
    const said = `${m.dayText(d)} · ${p.v !== null ? p.v.toFixed(1) : none}`, pw = textWidth(said, 'ch-t-b') + 12, pl = Math.round(clamp(x - pw / 2, 0, Math.max(0, cx.w - pw)));
    const under = (geo.dayLabels || []).filter((b) => b[0] < pl + pw + 3 && b[1] > pl - 3);
    if (under.length) { const l = minOf(under.map((b) => b[0]).concat([pl])) - 2, r = maxOf(under.map((b) => b[1]).concat([pl + pw])) + 2; cx.over.appendChild(rect(n1(l), geo.base + 6, n1(r - l), 16, 'ch-patch')); }
    cx.over.appendChild(pill(x, geo.base + 4, said, cx.w));
  }
  function lineHit(cx, geo, x) {
    if (geo.none || x < geo.L - 6 || x > geo.R + 6) return null;
    return cx.m.pts[clamp(Math.floor((x - geo.L) / geo.slot), 0, geo.n - 1)].d;
  }
  function lineTip(cx, geo, d) {
    const here = (geo.marks || []).filter((mk) => mk.nt.d === d || (mk.nt.kind === 'event' && mk.nt.until && d > mk.nt.d && d <= mk.nt.until));
    if (!here.length) return null;
    return { x: geo.X(geo.at[d]), y: -4, yb: geo.base + 24, title: fmt.day(d), lines: here.map((mk) => (mk.cut && mk.cut.said ? mk.nt.title + ': ' + mk.cut.said : mk.nt.title)) };
  }
  function lineStep(cx, geo, d, by) {
    if (geo.none) return null;
    const i = d === null || geo.at[d] === undefined ? (by > 0 ? -1 : geo.n) : geo.at[d];
    return cx.m.pts[clamp(by === -Infinity ? 0 : by === Infinity ? geo.n - 1 : i + by, 0, geo.n - 1)].d;
  }
  function lineLabel(m) {
    if (!m.seen.length) return `${m.title}: no value yet.`;
    const first = m.pts[0].d, end = m.pts[m.pts.length - 1].d;
    return `${m.title}, ${fmt.dayShort(first)} to ${fmt.dayShort(end)}: ${m.last.v.toFixed(1)} on ${fmt.day(m.last.d)}, between ${m.low.v.toFixed(1)} and ${m.high.v.toFixed(1)}.`
      + (m.band ? ` ${m.band.label || 'The band'}: ${m.band.low.toFixed(1)} to ${m.band.high.toFixed(1)}.` : '')
      + m.cuts.map((c) => ` A change on ${c.label || fmt.day(c.d)} moved ${c.said || 'it by ' + fmt.signed(c.step)}.`).join('')
      + Object.keys(m.why).filter((d) => m.why[d] === 'waits').map((d) => ` ${fmt.day(d)} still waits.`).join('');
  }

  Charts.line = drawing('line', {
    model: lineModel,
    guess: 320,
    label: lineLabel,
    height: (m, o) => o.height || LINE[m.size].h,
    draw: lineDraw, over: lineOver, hit: lineHit, tip: lineTip, step: lineStep,
  });

  // ===================================================================================================== spark ====
  // A line at a glance: no axis, a soft area, the last point marked, an optional band. Its label says the rest.

  function sparkModel(values, o) {
    const key = o.key || 'score';
    let pts = (values || []).map((x, i) => {
      const v = x !== null && typeof x === 'object' ? (known(x[key]) ? x[key] : known(x.value) ? x.value : null) : known(x) ? x : null;
      return { i, v, d: x !== null && typeof x === 'object' ? x.d : (o.days || [])[i] };
    });
    while (o.trim !== false && pts.length && pts[pts.length - 1].v === null) pts.pop();        // days still to come
    const seen = pts.filter((p) => p.v !== null), digits = known(o.digits) ? o.digits : 1;
    return { pts, seen, band: o.band && known(o.band.low) ? o.band : null, say: (v) => v.toFixed(digits), name: o.label || '' };
  }
  function sparkDraw(cx) {
    const { svg, w, h: H, m } = cx, n = m.pts.length;
    if (!m.seen.length) return { none: true };
    const all = m.seen.map((p) => p.v).concat(m.band ? [m.band.low, m.band.high] : []);
    let lo = minOf(all), hi = maxOf(all);
    if (hi === lo) { lo -= 1; hi += 1; }
    const span = hi - lo;
    lo -= span * 0.55; hi += span * 0.2;                     // wider than its own range, so a steady series reads steady
    const X = (i) => 2 + (n > 1 ? i / (n - 1) : 0.5) * (w - 8), Y = (v) => 3 + ((hi - v) / (hi - lo)) * (H - 6);
    if (m.band) svg.appendChild(rect(0, n1(Y(m.band.high)), w, Math.max(2, n1(Y(m.band.low) - Y(m.band.high))), 'ch-band', { rx: 2 }));
    const runs = [];
    let run = [];
    m.pts.forEach((p) => { if (p.v === null) { if (run.length) runs.push(run); run = []; } else run.push(p); });
    if (run.length) runs.push(run);
    const grad = cx.part();
    cx.defs().appendChild(s('linearGradient', { id: grad, x1: 0, y1: 0, x2: 0, y2: 1 }, s('stop', { offset: 0, class: 'ch-area-top' }), s('stop', { offset: 1, class: 'ch-area-foot' })));
    const drawn = [];
    runs.forEach((r) => {
      if (r.length < 2) { drawn.push(circle(n1(X(r[0].i)), n1(Y(r[0].v)), 1.25, 'ch-lone')); return; }
      const d = r.map((p) => `${n1(X(p.i))},${n1(Y(p.v))}`).join('L');
      drawn.push(path(`M${d}L${n1(X(r[r.length - 1].i))},${H}L${n1(X(r[0].i))},${H}Z`, null, { fill: `url(#${grad})` }));
      drawn.push(path('M' + d, 'ch-trace ch-trace-s'));
    });
    const last = m.seen[m.seen.length - 1];
    drawn.push(circle(n1(X(last.i)), n1(Y(last.v)), 2.5, 'ch-end'));
    svg.appendChild(wiped(cx, drawn));
    return { X, Y, n };
  }
  function sparkHit(cx, geo, x) {
    if (geo.none) return null;
    let best = null;
    cx.m.seen.forEach((p) => { if (!best || Math.abs(geo.X(p.i) - x) < Math.abs(geo.X(best.i) - x)) best = p; });
    return best ? best.i : null;
  }
  function sparkLabel(m) {
    if (!m.seen.length) return `${m.name ? m.name + ': ' : ''}no value yet.`;
    const v = m.seen.map((p) => p.v), first = m.seen[0], last = m.seen[m.seen.length - 1];
    const when = first.d && last.d ? `${fmt.dayShort(first.d)} to ${fmt.dayShort(last.d)}: ` : '';
    return `${m.name ? m.name + ', ' : ''}${when}from ${m.say(first.v)} to ${m.say(last.v)}, low ${m.say(minOf(v))}, high ${m.say(maxOf(v))}.`;
  }
  Charts.spark = drawing('spark', {
    model: sparkModel,
    guess: 120,
    label: sparkLabel,
    height: (m, o) => o.height || 28,
    draw: sparkDraw,
    hit: sparkHit,
    over: (cx, geo, i) => { const p = cx.m.pts[i]; if (p && p.v !== null) cx.over.appendChild(circle(n1(geo.X(i)), n1(geo.Y(p.v)), 3, 'ch-dot')); },
    tip: (cx, geo, i) => { const p = cx.m.pts[i]; return p && p.v !== null ? { x: geo.X(i), y: geo.Y(p.v) - 4, yb: cx.h, title: cx.m.say(p.v), lines: [p.d ? fmt.day(p.d) : null] } : null; },
  });

  // ===================================================================================================== strip ====
  // A mark a day. Quiet ticks on one baseline; a day with something to say stands taller, in rose only while it
  // waits, amber if unusual, ink for what was decided. as: 'bars' is the status page's bar a day.

  function stripModel(days, o) {
    const list = (days || []).map((e) => {
      const mark = markOf(e);
      return { e, d: e.d, mark, today: o.today === false ? false : typeof o.today === 'string' ? e.d === o.today : !!e.isToday };
    });
    return { bars: o.as === 'bars', list, caret: list.some((x) => x.today), labels: !!o.labels };
  }

  function ticksOfStrip(cx) {
    const { svg, w, m, o } = cx, n = m.list.length;
    const H = clamp(o.height || 16, 8, 32), set = known(o.gap);
    const wide = (set ? 9 : w / n) >= 7 ? 3 : 2, pitch = set ? wide + o.gap : w / n, tw = Math.max(1, Math.min(wide, Math.floor(pitch) - 1 || 1));
    const geo = { xs: [], pitch, tw, H, n };
    const tall = (k) => Math.max(3, Math.round(H * k));
    const put = (x, hh, wd, cls, tone) => svg.appendChild(rect(x, H - hh, wd, hh, 'ch-tk' + (cls ? ' ' + cls : ''), { rx: wd >= 3 ? 1.5 : 1, 'data-tone': tone || null }));
    const thin = Math.min(2, tw), bold = Math.max(tw, pitch >= 2 ? 2 : 1);      // what stands taller is never under two pixels wide
    m.list.forEach((x, i) => {
      const mid = Math.round(set ? i * pitch : i * pitch + (pitch - tw) / 2) + tw / 2, left = Math.round(mid - bold / 2), slim = Math.round(mid - thin / 2);
      geo.xs.push(mid);
      if (x.mark === 'quiet') put(slim, tall(0.32), thin);
      else if (x.mark === 'muted') put(slim, tall(0.58), thin, 'ch-tk-m');
      else if (x.mark === 'warn') put(left, tall(0.76), bold, '', 'warn');
      else if (x.mark === 'kept') put(left, tall(0.76), bold, 'ch-tk-i');
      else if (x.mark === 'ink') put(left, H, bold, 'ch-tk-i');
      else if (x.mark === 'waits') put(slim, H, thin, '', 'bad');
      else if (x.mark === 'bad') {
        // the pause mark in small where there is room for it: two strokes
        if (pitch >= 8) { put(Math.round(mid - 3), H, 2, '', 'bad'); put(Math.round(mid + 1), H, 2, '', 'bad'); }
        else put(left, H, bold + (pitch >= 5 ? 1 : 0), '', 'bad');
      } else if (x.mark === 'unjudged') svg.appendChild(circle(mid, H - 3, 2, 'ch-tk-o'));
      else if (x.mark === 'tocome') svg.appendChild(circle(mid, H - 1.5, 1, 'ch-tk-f'));
      if (x.today) svg.appendChild(path(`M${n1(mid - 3)},${H + 6.5}L${n1(mid)},${H + 2.5}L${n1(mid + 3)},${H + 6.5}Z`, 'ch-caret'));
    });
    if (m.labels && n) {
      const y = H + (m.caret ? 8 : 1) + 11;
      const first = fmt.dayShort(m.list[0].d), last = fmt.dayShort(m.list[n - 1].d);
      if (textWidth(first) + textWidth(last) + 12 <= w) { svg.appendChild(text(0, y, first)); svg.appendChild(text(w, y, last, '', { 'text-anchor': 'end' })); }
    }
    return geo;
  }

  function barsOfStrip(cx) {
    const { svg, w, m, o } = cx, n = m.list.length;
    const H = clamp(o.height || 32, 16, 48), GAP = 2, WEEK = 4;
    const weeks = m.list.filter((x, i) => i > 0 && date.dow(x.d) === 1).length;
    const bw = clamp(Math.floor((w - (n - 1) * GAP - weeks * WEEK) / n), 3, o.bar || 14), r = Math.min(2, bw / 2);
    const geo = { xs: [], ls: [], bw, H, n, bars: true };
    let x = 0;
    m.list.forEach((dy, i) => {
      if (i > 0) x += GAP + (date.dow(dy.d) === 1 ? WEEK : 0);
      geo.ls.push(x);
      geo.xs.push(x + bw / 2);
      const k = dy.mark;
      if (k === 'tocome') svg.appendChild(rect(x + 0.5, 0.5, bw - 1, H - 1, 'ch-day-f', { rx: r }));
      else if (k === 'none') svg.appendChild(circle(x + bw / 2, H - 1.5, 1, 'ch-tk-f'));
      else if (k === 'kept' || k === 'unjudged') svg.appendChild(rect(x + 0.75, 0.75, bw - 1.5, H - 1.5, 'ch-day-o ch-rise' + (k === 'unjudged' ? ' ch-day-d' : ''), { rx: r }));
      else if (k === 'bad' && bw >= 8) {
        // a paused day is the pause mark itself: the bar in two strokes
        const sw = (bw - 2) / 2;
        svg.appendChild(pillar(x, 0, sw, H, r, 'ch-day ch-rise', { 'data-tone': 'bad' }));
        svg.appendChild(pillar(x + sw + 2, 0, sw, H, r, 'ch-day ch-rise', { 'data-tone': 'bad' }));
      } else {
        const bar = pillar(x, 0, bw, H, r, 'ch-day' + (k === 'ink' ? ' ch-day-i' : ''), { 'data-tone': k === 'bad' || k === 'waits' ? 'bad' : null });
        svg.appendChild(s('g', { class: 'ch-rise' }, bar, k === 'warn' ? column(x, 0, bw, 5, r, 'ch-day-cap') : null));
      }
      if (dy.today) svg.appendChild(path(`M${n1(x + bw / 2 - 3)},${H + 7}L${n1(x + bw / 2)},${H + 3}L${n1(x + bw / 2 + 3)},${H + 7}Z`, 'ch-caret'));
      // every weekday's initial where the letters keep apart; else the Mondays, and today
      const alone = bw + GAP < 11 && (date.dow(dy.d) === 1 || (dy.today && date.dow(dy.d) > 2));
      if (bw + GAP >= 11 || alone) svg.appendChild(text(x + bw / 2, H + 20, INITIAL[date.dow(dy.d)], 'ch-t-s' + (dy.today ? ' ch-t-ink ch-t-b' : ''), { 'text-anchor': 'middle' }));
      x += bw;
    });
    return geo;
  }

  function stripIndex(cx, geo, x) {
    const n = geo.n;
    if (!n) return -1;
    if (geo.bars) { let best = 0; geo.xs.forEach((c, i) => { if (Math.abs(c - x) < Math.abs(geo.xs[best] - x)) best = i; }); return Math.abs(geo.xs[best] - x) <= geo.bw ? best : -1; }
    const i = Math.floor(x / geo.pitch);
    return i >= 0 && i < n ? i : -1;
  }
  function stripTip(cx, geo, d) {
    const i = cx.m.list.findIndex((x) => x.d === d);
    if (i < 0) return null;
    const x = cx.m.list[i], e = x.e, lines = [wordOf(e, x.mark)];
    if (e.what) lines.push(e.what);
    if (e.done && e.done.text) lines.push(e.done.text + (e.done.by ? ' · ' + e.done.by.name : ''));
    return { x: geo.xs[i], y: -2, yb: geo.H + 8, title: fmt.day(d) + (e.isToday || x.today ? ' · today' : ''), lines };
  }
  function stripLabel(m) {
    const list = m.list;
    if (!list.length) return 'No days.';
    const off = list.filter((x) => ['bad', 'waits', 'ink', 'warn', 'kept'].indexOf(x.mark) >= 0);
    const say = (x) => `${fmt.wd(x.d)} ${x.mark === 'bad' || x.mark === 'waits' ? 'waits' : (wordOf(x.e, x.mark) || 'marked').toLowerCase()}`;
    const arrived = list.filter((x) => x.mark !== 'tocome' && x.mark !== 'none').length;
    return `${fmt.dayShort(list[0].d)} to ${fmt.dayShort(list[list.length - 1].d)}: ${fmt.plural(arrived, 'day')}, `
      + (off.length ? `${fmt.n(off.length)} marked: ${off.slice(0, 8).map(say).join('; ')}${off.length > 8 ? `; and ${fmt.n(off.length - 8)} more` : ''}.` : 'none marked.');
  }

  Charts.strip = drawing('strip', {
    model: stripModel,
    guess: 240,
    label: stripLabel,
    height: (m, o) => (m.bars ? clamp(o.height || 32, 16, 48) + 24 : clamp(o.height || 16, 8, 32) + (m.caret ? 8 : 1) + (m.labels ? 13 : 0)),
    draw: (cx) => (cx.m.bars ? barsOfStrip(cx) : ticksOfStrip(cx)),
    hit: (cx, geo, x) => { const i = stripIndex(cx, geo, x); return i < 0 ? null : cx.m.list[i].d; },
    over: (cx, geo, d) => {
      const i = cx.m.list.findIndex((x) => x.d === d);
      if (i < 0) return;
      if (geo.bars) cx.over.appendChild(rect(geo.ls[i] - 2.5, -2.5, geo.bw + 5, geo.H + 5, 'ch-ring', { rx: 4 }));
      else cx.over.appendChild(rect(n1(geo.xs[i] - geo.tw / 2 - 3), -2, geo.tw + 6, geo.H + 3, 'ch-lift', { rx: 3 }));
    },
    tip: stripTip,
    step: (cx, geo, d, by) => {
      const n = cx.m.list.length, i = cx.m.list.findIndex((x) => x.d === d);
      if (!n) return null;
      return cx.m.list[clamp(by === -Infinity ? 0 : by === Infinity ? n - 1 : (i < 0 ? (by > 0 ? -1 : n) : i) + by, 0, n - 1)].d;
    },
    tab: (m, o) => (m.bars ? o.keys !== false : o.keys === true),
  });

  // ===================================================================================================== ticks ====
  // The calendar cell's strip: one tick a file, each file at the same place on every day. The file that was off
  // stands taller, in its tone.

  const daily = (f) => !f.fixed && !f.awaited && f.state !== 'fixed' && f.state !== 'awaited';
  // Which flow a file is of, for the wider gap between flows where the entries do not say: asked of State once a turn.
  let flowsMemo = null;
  function flowOfFile(id) {
    if (!flowsMemo) {
      flowsMemo = {};
      try { if (root.State && root.State.files) root.State.files().forEach((f) => { flowsMemo[f.id] = f.flow; }); } catch (e) { /* no State: no gaps */ }
      Promise.resolve().then(() => { flowsMemo = null; });
    }
    return flowsMemo[id];
  }

  function ticksModel(files, o) {
    const list = (files || []).filter(daily).map((f) => {
      const e = o.day && f.strip ? f.strip.find((x) => x.d === o.day) || { state: 'toCome' } : f;
      return { id: f.id, name: f.name || f.id, flow: f.flow !== undefined ? f.flow : flowOfFile(f.id), mark: markOf({ state: e.state, tone: e.tone }), word: e.word || '' };
    });
    const groups = list.filter((f, i) => i > 0 && f.flow !== list[i - 1].flow).length;
    return { list, groups, empty: list.every((f) => f.mark === 'tocome' || f.mark === 'none') };
  }
  const TICK = 2, TICK_GAP = 2, GROUP_GAP = 2;
  /** The strip's own width: 84 px for twenty files in four flows. It is drawn at that, or closer where there is less room. */
  const ticksWidth = (m, o) => o.width || Math.max(1, m.list.length * TICK + (m.list.length - 1) * TICK_GAP + m.groups * GROUP_GAP);

  function ticksDraw(cx) {
    const { svg, m, o, w } = cx, n = m.list.length, H = o.height || 14;
    const gap = n > 1 ? Math.max(0, (Math.min(w, ticksWidth(m, o)) - n * TICK - m.groups * GROUP_GAP) / (n - 1)) : 0;
    const geo = { xs: [], H };
    if (m.empty) return geo;
    let x = 0;
    m.list.forEach((f, i) => {
      if (i > 0) x += gap + (f.flow !== m.list[i - 1].flow ? GROUP_GAP : 0);
      const left = Math.round(x);
      geo.xs.push(left + TICK / 2);
      const put = (hh, cls, tone) => svg.appendChild(rect(left, H - hh, TICK, hh, 'ch-tk' + (cls ? ' ' + cls : ''), { rx: 1, 'data-tone': tone || null }));
      if (f.mark === 'quiet') put(Math.round(H * 0.36));
      else if (f.mark === 'muted' || f.mark === 'unjudged') put(Math.round(H * 0.58), 'ch-tk-m');
      else if (f.mark === 'warn') put(H, '', 'warn');
      else if (f.mark === 'bad') put(H, '', 'bad');
      else if (f.mark === 'waits') put(H, '', 'bad');
      else if (f.mark === 'ink' || f.mark === 'kept') put(H, 'ch-tk-i');
      else svg.appendChild(rect(left, H - 2, TICK, 2, 'ch-tk-f', { rx: 1 }));
      x += TICK;
    });
    return geo;
  }
  function ticksLabel(m) {
    const off = m.list.filter((f) => ['bad', 'waits', 'ink', 'warn', 'kept'].indexOf(f.mark) >= 0);
    if (m.empty) return 'No files yet.';
    return `${fmt.plural(m.list.length, 'file')}: ` + (off.length ? off.map((f) => `${f.name} ${f.mark === 'bad' ? 'holds the day' : f.mark === 'warn' ? 'unusual' : (f.word || 'marked').toLowerCase()}`).join(', ') + '.' : 'every one as usual.');
  }
  Charts.ticks = drawing('ticks', {
    model: ticksModel,
    label: ticksLabel,
    guess: 84,
    height: (m, o) => o.height || 14,
    draw: ticksDraw,
    hit: (cx, geo, x) => {
      let best = -1;
      geo.xs.forEach((c, i) => { if (best < 0 || Math.abs(c - x) < Math.abs(geo.xs[best] - x)) best = i; });
      return best < 0 || Math.abs(geo.xs[best] - x) > 8 ? null : cx.m.list[best].id;
    },
    over: (cx, geo, id) => {
      const i = cx.m.list.findIndex((f) => f.id === id);
      if (i < 0 || geo.xs[i] === undefined) return;
      cx.over.appendChild(rect(geo.xs[i] - 3, -2, 6, geo.H + 3, 'ch-lift', { rx: 3 }));
      const mk = cx.m.list[i].mark;
      cx.over.appendChild(rect(geo.xs[i] - 1, 0, 2, geo.H, 'ch-tk-lit', { rx: 1, 'data-tone': mk === 'bad' || mk === 'waits' ? 'bad' : mk === 'warn' ? 'warn' : null }));
    },
    tip: (cx, geo, id) => {
      const i = cx.m.list.findIndex((f) => f.id === id), f = cx.m.list[i];
      return f && geo.xs[i] !== undefined ? { x: geo.xs[i], y: -3, yb: geo.H + 6, title: f.name, lines: [f.word || MARK_WORD[f.mark] || ''] } : null;
    },
  });

  // =================================================================================================== squares ====
  // Outputs as small squares, each at its own place: the ones that wait ringed in rose on a wash, the rest quiet.

  function squaresModel(data, o) {
    data = data || {};
    let list;
    if (Array.isArray(data.list)) list = data.list.map((x) => ({ id: x.id, name: x.name || x.id, state: x.state, word: x.word || '' }));
    else {
      // the plain form: how many of how many wait, with their names. Where every output is named, each keeps its place.
      // `outputs` ([{ id, name }], as State.day(d).waited has them) names those that wait in plain words; `names` may be ids.
      const who = Array.isArray(data.waiting) ? data.waiting : null, names = data.names || who || [];
      const plain = Array.isArray(data.outputs) && data.outputs.length ? data.outputs.map((x) => ({ id: x.id || x.name, name: x.name || x.id })) : null;
      const n = known(data.n) ? data.n : who ? who.length : typeof data.waiting === 'number' ? data.waiting : (plain || names).length, of = data.of || n;
      const waits = (x, i) => ({ id: (x && x.id) || x || 'o' + i, name: (x && x.name) || (typeof x === 'string' ? x : ''), state: 'waiting', word: 'Waits' });
      if (!plain && who && names.length === of && of > n) list = names.map((name) => (who.indexOf(name) >= 0 ? waits(name) : { id: name, name, state: 'published', word: 'Published' }));
      else { list = []; for (let i = 0; i < of; i++) list.push(i < of - n ? { id: 'o' + i, name: '', state: 'published', word: '' } : waits((plain || who || names)[i - (of - n)], i)); }
    }
    return { list, noun: o.noun || 'output' };
  }
  function squaresGrid(m, o, w) {
    const n = m.list.length, cols = o.cols || (n > 10 && w >= 150 ? 20 : 10);
    const gap = w / cols >= 9 ? 3 : 2, size = clamp(Math.floor((w - (cols - 1) * gap) / cols), 3, o.size || 12);
    return { cols, gap, size, rows: Math.ceil(n / cols) };
  }
  function squaresDraw(cx) {
    const { svg, m, o, w } = cx, g = squaresGrid(m, o, w), r = g.size >= 8 ? 2 : 1.5;
    const geo = Object.assign({ cells: [] }, g);
    m.list.forEach((it, i) => {
      const x = (i % g.cols) * (g.size + g.gap), y = Math.floor(i / g.cols) * (g.size + g.gap);
      geo.cells.push([x, y]);
      if (it.state === 'waiting') svg.appendChild(rect(x + 0.625, y + 0.625, g.size - 1.25, g.size - 1.25, 'ch-sq-w', { rx: r - 0.5 }));
      else if (it.state === 'kept') svg.appendChild(rect(x + 0.625, y + 0.625, g.size - 1.25, g.size - 1.25, 'ch-sq-k', { rx: r - 0.5 }));
      else if (NOT_YET[it.state]) svg.appendChild(rect(x + 0.5, y + 0.5, g.size - 1, g.size - 1, 'ch-day-f', { rx: r - 0.5 }));
      else svg.appendChild(rect(x, y, g.size, g.size, 'ch-sq', { rx: r }));
    });
    return geo;
  }
  const NOT_YET = { toCome: true, notArrived: true, notBuilt: true };
  function squaresLabel(m) {
    const of = m.list.length, wait = m.list.filter((x) => x.state === 'waiting'), kept = m.list.filter((x) => x.state === 'kept');
    if (of && m.list.every((x) => NOT_YET[x.state])) return `${fmt.plural(of, m.noun)}, ${(m.list[0].word || 'not here yet').toLowerCase()}.`;
    const names = (xs) => { const nm = xs.map((x) => x.name).filter(Boolean); return nm.length ? ': ' + nm.slice(0, 6).join(', ') + (nm.length > 6 ? ` and ${fmt.n(nm.length - 6)} more` : '') : ''; };
    if (wait.length) return `${fmt.n(wait.length)} of ${fmt.plural(of, m.noun)} wait${names(wait)}.`;
    if (kept.length) return `${fmt.n(kept.length)} of ${fmt.plural(of, m.noun)} not published${names(kept)}.`;
    return `${fmt.plural(of, m.noun)}, all published.`;
  }
  Charts.squares = drawing('squares', {
    model: squaresModel,
    guess: 240,
    label: squaresLabel,
    height: (m, o, w) => { const g = squaresGrid(m, o, w); return g.rows * g.size + (g.rows - 1) * g.gap; },
    draw: squaresDraw,
    hit: (cx, geo, x, y) => {
      const pitch = geo.size + geo.gap, c = Math.floor(x / pitch), r = Math.floor(y / pitch), i = r * geo.cols + c;
      return c >= 0 && c < geo.cols && r >= 0 && i < cx.m.list.length ? cx.m.list[i].id : null;
    },
    over: (cx, geo, id) => {
      const i = cx.m.list.findIndex((x) => x.id === id);
      if (i >= 0) cx.over.appendChild(rect(geo.cells[i][0] - 1.5, geo.cells[i][1] - 1.5, geo.size + 3, geo.size + 3, 'ch-ring', { rx: 3 }));
    },
    tip: (cx, geo, id) => {
      const i = cx.m.list.findIndex((x) => x.id === id), it = cx.m.list[i];
      return it && it.name ? { x: geo.cells[i][0] + geo.size / 2, y: geo.cells[i][1] - 3, yb: geo.cells[i][1] + geo.size + 4, title: it.name, lines: [it.word] } : null;
    },
  });

  // ======================================================================================================= mix ====
  // A change of mix: for each value two bars, the day's and its usual with the usual's range as a bracket.

  const usualRange = (v) => (Array.isArray(v.usual) ? v.usual : known(v.usual) ? [v.usual, v.usual] : null);

  function mixModel(values, o) {
    const src = Array.isArray(values) ? values : (values && values.values) || [];
    const rows = src.map((v) => {
      const u = usualRange(v), share = known(v.share) ? v.share : null;
      return { v, label: v.label || v.value, share, usual: u, off: !!v.off, far: share === null || !u ? 0 : Math.max(u[0] - share, share - u[1], 0),
        dayText: share === null ? fmt.n(v.n || 0) : v.shareSaid || fmt.pct(share), usualText: u ? 'usually ' + (v.usualSaid || fmt.pctRange(u[0], u[1])) : '' };
    });
    rows.sort((p, q) => q.far - p.far || (q.share || 0) - (p.share || 0));
    const max = known(o.max) ? o.max : 5;
    return { rows: rows.slice(0, max), more: Math.max(0, rows.length - max), title: (values && values.title) || o.label || '', tone: o.tone || '' };
  }
  function mixLayout(m, o, w) {
    const labW = m.rows.length ? maxOf(m.rows.map((r) => textWidth(r.label, 'ch-t-m ch-t-2'))) : 0;
    const beside = o.labels ? o.labels === 'beside' : labW + 14 <= w * 0.34;
    const endW = m.rows.length ? maxOf(m.rows.map((r) => Math.max(textWidth(r.dayText, 'ch-t-ink ch-t-b'), textWidth(r.usualText)))) + 8 : 0;
    const x0 = beside ? Math.ceil(labW + 14) : 1;
    const rowH = beside ? 34 : 48;
    return { beside, x0, barW: Math.max(24, w - x0 - endW), rowH, height: m.rows.length * rowH - 10 + (m.more ? 18 : 0) };
  }
  function mixDraw(cx) {
    const { svg, w, m, o } = cx, lay = mixLayout(m, o, w), x0 = lay.x0;
    const top = maxOf(m.rows.map((r) => Math.max(r.share || 0, r.usual ? r.usual[1] : 0)).concat([0.0001]));
    const X = (v) => x0 + (v / top) * lay.barW;
    const geo = { rows: [], lay };
    if (lay.beside) svg.appendChild(line(half(x0) - 1, 0, half(x0) - 1, m.rows.length * lay.rowH - 10, 'ch-axis'));
    m.rows.forEach((r, i) => {
      const y = i * lay.rowH, yDay = y + (lay.beside ? 3 : 17), yUs = yDay + 12;
      if (!lay.beside) svg.appendChild(line(half(x0) - 1, yDay - 2, half(x0) - 1, yUs + 8, 'ch-axis'));       // beside its bars, clear of its label
      svg.appendChild(text(0, y + (lay.beside ? 15 : 11), lay.beside ? r.label : fitText(r.label, w, 'ch-t-m ch-t-2'), 'ch-t-m ch-t-2'));
      // the day
      const dl = r.share === null ? 0 : Math.max(1, X(r.share) - x0);
      if (dl) svg.appendChild(beam(x0, yDay, n1(dl), 8, 2, 'ch-daybar ch-grow' + (r.off ? ' ch-off' : ''), { 'data-tone': r.off && m.tone ? m.tone : null }));
      svg.appendChild(text(n1(x0 + dl + 6), yDay + 8, r.dayText, 'ch-t-ink ch-t-b'));
      // its usual: a soft bar to the middle of the range, the range as a bracket
      if (r.usual) {
        const mid = (r.usual[0] + r.usual[1]) / 2, b0 = X(r.usual[0]), b1 = X(r.usual[1]), by = yUs + 3.5;
        svg.appendChild(beam(x0, yUs, n1(Math.max(1, X(mid) - x0)), 6, 2, 'ch-usualbar'));
        if (b1 - b0 >= 6) svg.appendChild(path(`M${half(b0)},${by - 5}V${by + 5}M${half(b0)},${by}H${half(b1)}M${half(b1)},${by - 5}V${by + 5}`, 'ch-bracket'));
        else svg.appendChild(line(half((b0 + b1) / 2), by - 5, half((b0 + b1) / 2), by + 5, 'ch-bracket'));
        svg.appendChild(text(n1(Math.max(b1, X(mid)) + 7), yUs + 7.5, r.usualText));
      }
      geo.rows.push({ y, h: lay.rowH - 10, x: x0 + dl / 2, r });
    });
    if (m.more) svg.appendChild(text(x0, m.rows.length * lay.rowH + 4, `+${fmt.n(m.more)} more`));
    return geo;
  }
  function mixLabel(m) {
    return `${m.title ? m.title + ': ' : ''}` + (m.rows.length ? m.rows.map((r) => `${r.label} ${r.dayText}${r.usualText ? ', ' + r.usualText : ''}`).join('; ') : 'no values') + (m.more ? `; and ${fmt.n(m.more)} more` : '') + '.';
  }
  Charts.mix = drawing('mix', {
    model: mixModel,
    guess: 320,
    label: mixLabel,
    height: (m, o, w) => Math.max(1, mixLayout(m, o, w).height),
    draw: mixDraw,
    hit: (cx, geo, x, y) => { const i = geo.rows.findIndex((g) => y >= g.y - 4 && y <= g.y + g.h + 4); return i < 0 ? null : i; },
    over: (cx, geo, i) => { const g = geo.rows[i]; if (g) cx.over.appendChild(rect(-4, g.y - 4, cx.w + 8, g.h + 8, 'ch-lift', { rx: 6 })); },
    tip: (cx, geo, i) => {
      const g = geo.rows[i];
      if (!g) return null;
      const v = g.r.v;
      return { x: g.x, y: g.y - 4, yb: g.y + g.h + 6, title: g.r.label, lines: [`${fmt.plural(v.n || 0, 'row')}${g.r.share === null ? '' : ' · ' + g.r.dayText}`, g.r.usualText, v.judge && v.judge.detail] };
    },
  });

  /**
   * The picture that says what is wrong with a file on its day, as State.file(id, d).picture names it: the day
   * against its usual for a count, two bars a value for a change of mix. opts go to the drawing it picks.
   */
  Charts.picture = function (file, opts) {
    const pic = (file && file.picture) || {}, o = opts || {};
    const column = pic.kind === 'mix' ? (file.values || []).find((c) => c.column === pic.column) : null;
    return column ? Charts.mix(column, Object.assign({ tone: toneOfFile(file) }, o)) : Charts.usual(file, o);
  };

  // ===================================================================================================== range ====
  // A share against its band: a track from 0 to a round maximum, the allowed band as a soft bar, the value a dot,
  // the limit a labelled tick, a new limit a second tick with the stretch between the two hatched.

  const ROUND_SHARES = [0.02, 0.05, 0.1, 0.2, 0.25, 0.5, 1];

  function rangeModel(d, o) {
    d = d || {};
    const unit = d.unit === undefined ? 'share' : d.unit, say = unit === 'share' ? (v) => fmt.pct(v) : (v) => fmt.n(v) + (unit ? ' ' + unit : '');
    const limit = known(d.limit) ? d.limit : known(d.limitNew) && known(d.high) ? d.high : null;
    const top = maxOf([d.value, d.high, limit, d.limitNew].filter(known).concat([0]));
    const max = known(o.max) ? o.max : unit === 'share' ? ROUND_SHARES.find((x) => x >= top * 1.1) || 1 : roundTicks(0, top * 1.25, 1, 4, false).values.pop() || 1;
    const lab = d.labels || {};
    return { value: known(d.value) ? d.value : null, low: known(d.low) ? d.low : null, high: known(d.high) ? d.high : null, limit, limitNew: known(d.limitNew) ? d.limitNew : null, max, say, tone: o.tone || '',
      labels: { value: lab.value || (known(d.value) ? say(d.value) : ''), limit: lab.limit || (limit !== null ? say(limit) : ''), limitNew: lab.limitNew || (known(d.limitNew) ? say(d.limitNew) : ''),
        band: lab.band || (known(d.low) && known(d.high) ? 'usual ' + (unit === 'share' ? fmt.pctRange(d.low, d.high) : fmt.range(d.low, d.high)) : '') } };
  }
  function rangeDraw(cx) {
    const { svg, w, m } = cx, ty = 28, zero = m.say(0), end = m.say(m.max);
    const a = Math.ceil(textWidth(zero) + 7), b = w - Math.ceil(textWidth(end) + 7);
    const X = (v) => a + clamp(v / m.max, 0, 1) * (b - a);
    svg.appendChild(text(0, ty + 4, zero));
    svg.appendChild(text(w, ty + 4, end, '', { 'text-anchor': 'end' }));
    svg.appendChild(rect(a, ty - 1, b - a, 2, 'ch-track', { rx: 1 }));
    if (m.low !== null && m.high !== null) {
      const keep = m.limitNew !== null && m.limit !== null ? Math.min(m.limit, m.limitNew) : m.high;
      const l = X(m.low), r = X(Math.min(m.high, keep));
      svg.appendChild(rect(n1(l), ty - 4, n1(Math.max(4, r - l)), 8, 'ch-allow', { rx: 2 }));
      // what the new limit takes away (or adds): hatched
      if (m.limitNew !== null && m.limit !== null && m.limitNew !== m.limit) {
        const h0 = X(Math.min(m.limit, m.limitNew)), h1 = X(Math.max(m.limit, m.limitNew));
        svg.appendChild(rect(n1(h0), ty - 4, n1(h1 - h0), 8, 'ch-going', { fill: hatch(cx) }));
      }
    }
    const below = [];
    const tickAt = (v, label, cls) => { svg.appendChild(line(half(X(v)), ty - 9, half(X(v)), ty + 9, 'ch-limit' + (cls ? ' ' + cls : ''))); below.push({ x: half(X(v)), label }); };
    if (m.limit !== null) tickAt(m.limit, m.labels.limit);
    if (m.limitNew !== null) tickAt(m.limitNew, m.labels.limitNew, 'ch-limit-new');
    if (m.limit === null && m.low !== null && m.labels.band) below.push({ x: (X(m.low) + X(m.high)) / 2, label: m.labels.band, mid: true });
    below.sort((p, q) => p.x - q.x);
    below.forEach((t, i) => {
      const tw = textWidth(t.label), two = below.length > 1;
      const anchor = two ? (i === 0 ? 'end' : 'start') : 'middle';
      const x = anchor === 'middle' ? clamp(t.x, tw / 2, w - tw / 2) : anchor === 'end' ? Math.max(tw, t.x + (two ? 3 : 0)) : Math.min(w - tw, t.x - 3);
      svg.appendChild(text(n1(x), ty + 23, t.label, t.mid ? '' : 'ch-t-2', { 'text-anchor': anchor }));
    });
    if (m.value !== null) {
      const vx = X(m.value), tw = textWidth(m.labels.value, 'ch-t-ink ch-t-b');
      svg.appendChild(circle(n1(vx), ty, 4.5, 'ch-valdot', { 'data-tone': m.tone || null }));
      svg.appendChild(text(n1(clamp(vx, tw / 2, w - tw / 2)), ty - 12, m.labels.value, 'ch-t-ink ch-t-b', { 'text-anchor': 'middle' }));
    }
    return { X, ty };
  }
  /** The sentence of a range: the value and where it stands to its band, then the limit, then a limit to come. */
  function rangeLabel(m) {
    const band = m.low !== null && m.high !== null ? `${m.say(m.low)} to ${m.say(m.high)}` : '', kind = m.limit === null ? 'usual' : 'band of';
    const where = m.value !== null && band ? (m.value >= m.low && m.value <= m.high ? 'within' : 'outside') : '';
    const first = m.value !== null ? m.labels.value + (band ? `, ${where} the ${kind} ${band}` : '') : band ? `The ${m.limit === null ? 'usual is' : 'band is'} ${band}` : '';
    return [first, m.limit !== null ? `the limit is ${m.labels.limit}` : null, m.limitNew !== null ? `a new limit: ${m.labels.limitNew}` : null].filter(Boolean).join('; ') + '.';
  }
  Charts.range = drawing('range', {
    model: rangeModel,
    guess: 320,
    label: rangeLabel,
    height: (m, o) => o.height || 56,
    draw: rangeDraw,
    hit: (cx, geo, x) => (cx.m.value !== null && Math.abs(geo.X(cx.m.value) - x) <= 14 ? 'value' : null),
    over: (cx, geo) => { cx.over.appendChild(circle(n1(geo.X(cx.m.value)), geo.ty, 7.5, 'ch-ring')); },
    tip: (cx, geo) => ({ x: geo.X(cx.m.value), y: geo.ty - 26, yb: geo.ty + 26, title: cx.m.labels.value, lines: [rangeLabel(Object.assign({}, cx.m, { value: null })).replace(/\.$/, '')] }),
  });

  // ===================================================================================================== tried ====
  // A rule tried on the days recorded: a bar a day for the share, the limit as it is and as it would be drawn
  // across, and the days the new limit would have paused marked with the pause mark, not by colour alone.

  function triedModel(trial, o) {
    trial = trial || {};
    const days = trial.days || [];
    const was = trial.was && known(trial.was.high) ? trial.was.high : null, now = trial.now && known(trial.now.high) ? trial.now.high : null;
    const most = trial.most || days.reduce((a, d) => (!a || d.share > a.share ? d : a), null);
    return { trial, days, was, now, most, said: trial.said || '' };
  }
  function triedDraw(cx) {
    const { svg, w, h: H, m } = cx, n = m.days.length;
    if (!n) return { none: true };
    const top = maxOf(m.days.map((d) => d.share).concat([m.was, m.now].filter(known))) * 1.14;
    const grid = roundTicks(0, top, 2, 4, false), yText = (v) => fmt.pct(v);
    const L = Math.ceil(maxOf(grid.values.map((v) => textWidth(yText(v)))) + 8);
    const right = [m.was !== null ? fmt.pct(m.was) + ' now' : '', m.now !== null && m.now !== m.was ? fmt.pct(m.now) + ' tried' : ''].filter(Boolean);
    const R = w - Math.ceil((right.length ? maxOf(right.map((t) => textWidth(t, 'ch-t-b'))) : 0) + 10);
    const T = 24, base = H - 22, slot = (R - L) / n, bw = clamp(Math.round(slot * 0.62), 3, 22);
    const X = (i) => L + (i + 0.5) * slot, Y = (v) => base - (v / top) * (base - T);
    const geo = { L, R, T, base, slot, bw, X, Y, n };
    grid.values.forEach((v) => {
      svg.appendChild(line(L, half(Y(v)), R, half(Y(v)), v === 0 ? 'ch-axis' : 'ch-grid'));
      svg.appendChild(text(L - 6, Math.round(Y(v)) + 4, yText(v), '', { 'text-anchor': 'end' }));
    });
    // a bar a day; the days the new limit would have paused are ink and carry the pause mark
    m.days.forEach((d, i) => {
      const x = Math.round(X(i) - bw / 2), y = Math.round(Y(d.share)), would = !!d.now;
      svg.appendChild(column(x, y, bw, base - y, 2, 'ch-bar ch-rise' + (would ? ' ch-bar-i' : '')));
      if (would || d.was) {
        // the pause mark over the bar; one stroke of it where the days stand too close for two
        const c = x + bw / 2, cls = would ? 'ch-would' : 'ch-would ch-would-was';
        if (slot >= 9) { svg.appendChild(rect(n1(c - 3), y - 11, 2, 7, cls, { rx: 1 })); svg.appendChild(rect(n1(c + 1), y - 11, 2, 7, cls, { rx: 1 })); }
        else { const pw = clamp(Math.floor(slot) - 1, 1, 2); svg.appendChild(rect(n1(c - pw / 2), y - 9, pw, 5, 'ch-would', { rx: pw / 2 })); }
      }
    });
    // the limits, drawn across and named at the right
    const limit = (v, label, cls) => {
      svg.appendChild(line(L, half(Y(v)), R, half(Y(v)), 'ch-limitline' + (cls ? ' ' + cls : '')));
      svg.appendChild(text(R + 7, Math.round(Y(v)) + 4, label, 'ch-t-b' + (cls ? ' ch-t-ink' : ' ch-t-2')));
    };
    if (m.was !== null) limit(m.was, right[0]);
    if (m.now !== null && m.now !== m.was) limit(m.now, right[right.length - 1], 'ch-limitline-new');
    // a day under every few bars, the last always
    const lw = maxOf(m.days.map((d) => textWidth(fmt.wd(d.d)))) + 10, every = Math.max(1, Math.ceil(lw / slot));
    for (let i = n - 1; i >= 0; i -= every) {
      const str = fmt.wd(m.days[i].d), tw = textWidth(str);
      svg.appendChild(text(n1(clamp(X(i), L + tw / 2 - 4, R - tw / 2 + 4)), base + 16, str, '', { 'text-anchor': 'middle' }));
    }
    // the highest day, said where it stands
    if (m.most) {
      const i = m.days.findIndex((d) => d.d === m.most.d);
      if (i >= 0) {
        const str = `${fmt.pct(m.most.share, 1)} · ${fmt.wd(m.most.d)}`, tw = textWidth(str, 'ch-t-ink ch-t-b');
        const up = m.days[i].now || m.days[i].was ? 18 : 7;
        svg.appendChild(text(n1(clamp(X(i), L + tw / 2, R - tw / 2)), Math.round(Y(m.most.share)) - up, str, 'ch-t-ink ch-t-b ch-halo', { 'text-anchor': 'middle' }));
      }
    }
    return geo;
  }
  function triedTip(cx, geo, d) {
    const m = cx.m, i = m.days.findIndex((x) => x.d === d), day = m.days[i];
    if (!day) return null;
    const lines = [`${fmt.n(day.n)} of ${fmt.n(day.of)}`];
    if (m.now !== null && m.now !== m.was) lines.push(day.now ? `Would have paused at ${fmt.pct(m.now)}` : `Under ${fmt.pct(m.now)}`);
    return { x: geo.X(i), y: geo.Y(day.share) - (day.now || day.was ? 14 : 4), yb: geo.base + 20, title: `${day.label || fmt.day(d)} · ${fmt.pct(day.share, 1)}`, lines };
  }
  Charts.tried = drawing('tried', {
    model: triedModel,
    guess: 360,
    label: (m) => m.said || `${fmt.plural(m.days.length, 'day')} tried.`,
    height: (m, o) => o.height || 168,
    draw: triedDraw,
    hit: (cx, geo, x) => (geo.none || x < geo.L || x > geo.R ? null : cx.m.days[clamp(Math.floor((x - geo.L) / geo.slot), 0, geo.n - 1)].d),
    over: (cx, geo, d) => {
      const i = cx.m.days.findIndex((x) => x.d === d);
      if (i >= 0) cx.over.appendChild(rect(n1(geo.X(i) - geo.slot / 2), geo.T - 4, n1(geo.slot), geo.base - geo.T + 4, 'ch-lift', { rx: 3 }));
    },
    tip: triedTip,
    step: (cx, geo, d, by) => {
      const n = cx.m.days.length, i = cx.m.days.findIndex((x) => x.d === d);
      if (!n) return null;
      return cx.m.days[clamp(by === -Infinity ? 0 : by === Infinity ? n - 1 : (i < 0 ? (by > 0 ? -1 : n) : i) + by, 0, n - 1)].d;
    },
  });

  // ===================================================================================================== seven ====
  // What readers get under a choice: the six days before and this day as seven small bars, the day's bar named.
  // A missing value is a gap with a dotted stub, a filled one is hatched, a day kept back repeats the bar before.

  /** The seven days a choice of State.day(d).choices leaves readers with, from State.file(id, d) and the choice. */
  Charts.sevenDays = function (file, choice) {
    const past = (file && file.past) || { days: [], rows: [] }, n = past.days.length, out = [];
    for (let i = Math.max(0, n - 6); i < n; i++) out.push({ d: past.days[i], value: past.rows[i], kind: 'real' });
    const c = choice || {}, kind = c.choice === 'fill' ? 'filled' : c.choice === 'keep' ? 'kept' : c.choice === 'wait' ? 'missing' : 'real';
    out.push({ d: file.date, value: kind === 'missing' ? null : known(c.rows) ? c.rows : file.rows, kind, isToday: !!(file.day && file.day.isToday) });
    return out;
  };

  function sevenModel(days, o) {
    const list = (days || []).map((x) => ({ d: x.d, v: known(x.value) ? x.value : null, kind: x.kind || 'real', isToday: !!x.isToday }));
    list.forEach((x, i) => { if (x.kind === 'kept' && x.v === null && i > 0) x.v = list[i - 1].v; });     // kept back: the value before stands
    const last = list[list.length - 1] || null;
    return { list, last, name: !last ? '' : o.which || (last.isToday ? 'today' : last.d ? fmt.wd(last.d) : '') };
  }
  const SEVEN_BAR = 8, SEVEN_GAP = 3;
  const sevenWidth = (m, o) => o.width || Math.max(m.list.length * SEVEN_BAR + (m.list.length - 1) * SEVEN_GAP, Math.ceil(textWidth(m.name)));
  function sevenDraw(cx) {
    const { svg, w, m, o } = cx, n = m.list.length, H = o.height || 24;
    const geo = { xs: [], H, bw: SEVEN_BAR };
    if (!n) return geo;
    const left = w - (n * SEVEN_BAR + (n - 1) * SEVEN_GAP);
    const top = Math.max(1, maxOf(m.list.map((x) => (x.v === null ? 0 : x.v))));
    const tall = (v) => Math.max(v > 0 ? 2 : 0, Math.round((v / top) * H));
    svg.appendChild(line(left, half(H), w, half(H), 'ch-axis'));
    m.list.forEach((x, i) => {
      const bx = left + i * (SEVEN_BAR + SEVEN_GAP), isDay = i === n - 1, before = i > 0 ? m.list[i - 1] : null;
      geo.xs.push(bx + SEVEN_BAR / 2);
      const v = x.kind === 'kept' && x.v === null && before ? before.v : x.v, hh = v === null ? 0 : tall(v);
      if (x.kind === 'missing' || v === null) {
        // missing is drawn as missing: three dots on the baseline, no bar
        [1.5, 4, 6.5].forEach((dx) => svg.appendChild(rect(bx + dx - 0.75, H - 2, 1.5, 1.5, 'ch-stub')));
      } else if (hh === 0) svg.appendChild(rect(bx, H - 1.5, SEVEN_BAR, 1.5, isDay ? 'ch-bar ch-bar-i' : 'ch-bar'));
      else if (x.kind === 'filled') {
        svg.appendChild(column(bx, H - hh, SEVEN_BAR, hh, 2, 'ch-bar-soft'));
        svg.appendChild(column(bx, H - hh, SEVEN_BAR, hh, 2, null, { fill: hatch(cx, 'ch-hatch-strong') }));
      } else if (x.kind === 'kept') {
        // the bar before, again: its own soft fill under an outline, tied to it by a line across the gap
        svg.appendChild(column(bx + 0.5, H - hh + 0.5, SEVEN_BAR - 1, Math.max(1, hh - 1), 1.5, 'ch-bar-kept'));
        if (before && before.v !== null) svg.appendChild(line(bx - SEVEN_GAP - 1, half(H - hh), bx + 1, half(H - hh), 'ch-bridge'));
      } else svg.appendChild(column(bx, H - hh, SEVEN_BAR, hh, 2, 'ch-bar ch-rise' + (isDay ? ' ch-bar-i' : '')));
    });
    if (m.name) svg.appendChild(text(w, H + 13, m.name, 'ch-t-2', { 'text-anchor': 'end' }));
    return geo;
  }
  const SEVEN_SAID = { missing: 'nothing published', filled: 'filled', kept: 'the day before, kept' };
  function sevenLabel(m) {
    if (!m.last) return 'No days.';
    const before = m.list.slice(0, -1).map((x) => x.v).filter(known), x = m.last;
    const day = x.d ? fmt.day(x.d) : 'The day';
    const n = x.v === null ? before[before.length - 1] : x.v;
    const got = x.kind === 'missing' || (x.v === null && x.kind !== 'kept') ? 'readers get nothing yet' : x.kind === 'kept' ? `readers keep the day before, ${fmt.n(n)}` : `readers get ${fmt.n(n)}${x.kind === 'filled' ? ', filled' : ''}`;
    return `${day}: ${got}`
      + (before.length ? `; the ${fmt.plural(before.length, 'day')} before had ${fmt.range(minOf(before), maxOf(before))}.` : '.');
  }
  Charts.seven = drawing('seven', {
    model: sevenModel,
    label: sevenLabel,
    width: sevenWidth,
    height: (m, o) => (o.height || 24) + (m.name ? 17 : 1),
    draw: sevenDraw,
    hit: (cx, geo, x, y) => {
      let best = -1;
      geo.xs.forEach((c, i) => { if (Math.abs(c - x) <= geo.bw / 2 + 1.5) best = i; });
      return best < 0 || y > geo.H + 3 ? null : best;
    },
    over: (cx, geo, i) => { cx.over.appendChild(rect(geo.xs[i] - geo.bw / 2 - 1.5, -2, geo.bw + 3, geo.H + 3, 'ch-lift', { rx: 3 })); },
    tip: (cx, geo, i) => {
      const x = cx.m.list[i];
      if (!x) return null;
      const v = x.kind === 'kept' && x.v === null && i > 0 ? cx.m.list[i - 1].v : x.v;
      return { x: geo.xs[i], y: -4, yb: geo.H + 4, title: x.kind === 'missing' || v === null ? 'Nothing' : fmt.n(v), lines: [(x.d ? fmt.day(x.d) : '') + (SEVEN_SAID[x.kind] ? ' · ' + SEVEN_SAID[x.kind] : '')] };
    },
  });

  // ===================================================================================================== match ====
  // A join's match: each side a bar on one scale, the rows that match joined by a band, the rest set apart.

  function matchModel(d) {
    d = d || {};
    const L = d.left || {}, R = d.right || {}, un = d.unmatched || {};
    const matched = known(d.matched) ? d.matched : null;
    const only = (given, side) => (known(given) ? given : known(un[side.file]) ? un[side.file] : matched !== null && known(side.rows) ? side.rows - matched : null);
    const onlyL = only(d.onlyLeft, L), onlyR = only(d.onlyRight, R);
    const rows = (side, o) => (known(side.rows) ? side.rows : matched !== null && o !== null ? matched + o : 0);
    return { left: { name: L.name || L.file || 'Left', rows: rows(L, onlyL) }, right: { name: R.name || R.file || 'Right', rows: rows(R, onlyR) }, matched, onlyL, onlyR, said: d.said || '' };
  }
  function matchDraw(cx) {
    const { svg, w, m } = cx, top = Math.max(1, m.left.rows, m.right.rows), X = (v) => (v / top) * w;
    const y1 = 20, y2 = 56, bh = 10, parts = [], both = m.onlyL > 0 && m.onlyR > 0;
    // where the matched figure will stand: in its band, or right of it where the band is too narrow
    const mStr = m.matched === null ? '' : `${fmt.n(m.matched)} matched`, mW = mStr ? textWidth(mStr, 'ch-t-ink ch-t-b') : 0, mEnd = m.matched === null ? 0 : X(m.matched);
    const mX = mW + 16 <= mEnd ? mEnd / 2 : Math.min(mEnd + 8 + mW / 2, w - mW / 2);
    const clear = (x, tw) => !mStr || x - tw / 2 >= mX + mW / 2 + 6 || x + tw / 2 <= mX - mW / 2 - 6;
    const side = (s2, y, labelY, only, labelUp) => {
      const full = X(s2.rows), mx = m.matched === null ? full : X(m.matched);
      const count = fmt.plural(s2.rows, 'row'), whole = textWidth(s2.name, 'ch-t-b') + 8 + textWidth(count) <= w - (both ? 96 : 0);
      svg.appendChild(text(0, labelY, [tspan(whole ? s2.name : fitText(s2.name, w, 'ch-t-b'), 'ch-t-ink ch-t-b'), whole ? '  ' : null, whole ? count : null]));
      svg.appendChild(rect(0, y, n1(Math.max(1, mx)), bh, m.matched === null ? 'ch-only' : 'ch-matched', { rx: 2 }));
      parts.push({ x0: 0, x1: mx, y, title: m.matched === null ? fmt.plural(s2.rows, 'row') : `${fmt.n(m.matched)} matched`, line: s2.name });
      if (m.matched === null || only === null) return;
      const long = `${fmt.n(only)} unmatched`, str = textWidth(long) + 8 <= w - mx || both ? long : fmt.n(only), tw = textWidth(str);
      if (only > 0) {
        const o0 = Math.min(mx + 3, full - 2);
        svg.appendChild(rect(n1(o0) + 0.5, y + 0.5, n1(Math.max(2, full - o0)) - 1, bh - 1, 'ch-only', { rx: 2 }));
        parts.push({ x0: o0, x1: full, y, title: str, line: s2.name });
        if (both) svg.appendChild(text(w, labelY, str, '', { 'text-anchor': 'end' }));
        else { const lx = clamp((o0 + full) / 2, mx + 6 + tw / 2, w - tw / 2); if (mx + 6 + tw <= w && clear(lx, tw)) svg.appendChild(text(n1(lx), labelUp ? y - 6 : y + bh + 13, str, '', { 'text-anchor': 'middle' })); }
      } else if (mx + 8 + tw <= w) svg.appendChild(text(n1(mx + 8), y + bh - 1, str));
    };
    side(m.left, y1, 12, m.onlyL, false);
    side(m.right, y2, y2 + bh + 15, m.onlyR, true);
    if (m.matched !== null) {
      // the rows that match on both sides: one band from bar to bar, with its figure
      svg.appendChild(rect(0, y1 + bh, n1(Math.max(1, mEnd)), y2 - y1 - bh, 'ch-join'));
      if (mW <= w) svg.appendChild(text(n1(mX), (y1 + bh + y2) / 2 + 4, mStr, 'ch-t-ink ch-t-b', { 'text-anchor': 'middle' }));
    }
    return { parts, bh };
  }
  function matchLabel(m) {
    if (m.said) return m.said;
    if (m.matched === null) return `${m.left.name}, ${fmt.plural(m.left.rows, 'row')}, and ${m.right.name}, ${fmt.plural(m.right.rows, 'row')}: the match is not counted.`;
    return `${fmt.plural(m.matched, 'row')} match; ${fmt.n(m.onlyL || 0)} only in ${m.left.name}, ${fmt.n(m.onlyR || 0)} only in ${m.right.name}.`;
  }
  Charts.match = drawing('match', {
    model: matchModel,
    guess: 320,
    label: matchLabel,
    height: () => 84,
    draw: matchDraw,
    hit: (cx, geo, x, y) => { const i = geo.parts.findIndex((p) => x >= p.x0 - 2 && x <= p.x1 + 2 && y >= p.y - 4 && y <= p.y + geo.bh + 4); return i < 0 ? null : i; },
    over: (cx, geo, i) => { const p = geo.parts[i]; cx.over.appendChild(rect(n1(p.x0) - 1.5, p.y - 1.5, n1(Math.max(2, p.x1 - p.x0)) + 3, geo.bh + 3, 'ch-ring', { rx: 3.5 })); },
    tip: (cx, geo, i) => { const p = geo.parts[i]; return { x: (p.x0 + p.x1) / 2, y: p.y - 4, yb: p.y + geo.bh + 4, title: p.title, lines: [p.line] }; },
  });

  // ====================================================================================================== rank ====
  // A ranked dot plot: a row a name, a dot on one axis, the group's value a labelled line, the change a short
  // tail behind the dot, the lowest row told by weight. With opts.onPick a row is a button.

  function rankModel(data, o) {
    const src = Array.isArray(data) ? data : (data && (data.segments || data.rows)) || [];
    const rows = src.map((r) => {
      const ch = r.change;
      return { row: r, key: String(r.id || r.name), name: r.name, v: known(r.score) ? r.score : r.value,
        delta: ch && typeof ch === 'object' ? ch.delta : typeof ch === 'number' ? ch : null,
        changeText: ch && typeof ch === 'object' ? ch.score : typeof ch === 'number' ? fmt.signed(ch) : '', since: ch && typeof ch === 'object' ? ch.sinceLabel : '' };
    }).filter((r) => known(r.v));
    const g = o.group || (!Array.isArray(data) && data && data.group) || null;
    const lowest = rows.reduce((a, r) => (!a || r.v < a.v ? r : a), null);
    return { rows, group: g ? { label: g.label || 'Group', v: known(g.value) ? g.value : g.score } : null, lowest: lowest ? lowest.key : null,
      digits: known(o.digits) ? o.digits : 1, pick: typeof o.onPick === 'function', any: rows.some((r) => r.changeText) };
  }
  const rankRow = (o, w) => o.rowHeight || (w < 480 ? 40 : 32);
  function rankDraw(cx) {
    const { svg, w, m, o } = cx, rowH = rankRow(o, w), top = m.group ? 20 : 6, n = m.rows.length;
    if (!n) return { rows: [], rowH, top };
    const say = (v) => v.toFixed(m.digits);
    const nameW = Math.min(w * 0.42, (n ? maxOf(m.rows.map((r) => textWidth(r.name, r.key === m.lowest ? 'ch-t-l ch-t-bb' : 'ch-t-l'))) : 0) + 22);
    const valW = textWidth('00.0', 'ch-t-l ch-t-bb'), chW = m.any ? maxOf(m.rows.map((r) => textWidth(r.changeText || ''))) + 10 : 0, tail = m.pick ? 22 : 8;
    const p0 = Math.round(nameW + 8), p1 = Math.round(w - tail - chW - valW - 16), bottom = top + n * rowH;
    const all = m.rows.map((r) => r.v).concat(m.rows.filter((r) => known(r.delta)).map((r) => r.v - r.delta), m.group ? [m.group.v] : []);
    let lo = minOf(all), hi = maxOf(all);
    if (hi - lo < 1) { const mid = (hi + lo) / 2; lo = mid - 0.5; hi = mid + 0.5; }
    const pad = (hi - lo) * 0.14;
    lo -= pad; hi += pad;
    const X = (v) => p0 + ((v - lo) / (hi - lo)) * (p1 - p0);
    const grid = roundTicks(lo, hi, 2, 5, false), geo = { rows: [], rowH, top, X };
    let room = maxOf(grid.values.map((v) => textWidth(v.toFixed(grid.step < 1 ? 1 : 0)))) + 10, tk = grid.values;
    while (tk.length > 1 && X(tk[1]) - X(tk[0]) < room) tk = tk.filter((v, i) => i % 2 === 0);
    tk.forEach((v) => {
      svg.appendChild(line(half(X(v)), top, half(X(v)), bottom, 'ch-grid'));
      svg.appendChild(text(n1(X(v)), bottom + 15, v.toFixed(grid.step < 1 ? 1 : 0), '', { 'text-anchor': 'middle' }));
    });
    if (m.group) {
      const gx = half(X(m.group.v)), str = `${m.group.label} ${say(m.group.v)}`, tw = textWidth(str, 'ch-t-2 ch-t-b');
      svg.appendChild(line(gx, top - 3, gx, bottom, 'ch-groupline'));
      svg.appendChild(text(n1(clamp(gx, p0 + tw / 2 - 12, p1 - tw / 2 + 12)), 11, str, 'ch-t-2 ch-t-b', { 'text-anchor': 'middle' }));
    }
    m.rows.forEach((r, i) => {
      const y = top + i * rowH, cy = y + rowH / 2, low = r.key === m.lowest;
      if (i) svg.appendChild(line(0, half(y) - 1, w, half(y) - 1, 'ch-rowline'));
      svg.appendChild(text(8, cy + 4.5, fitText(r.name, nameW - 10, 'ch-t-l'), 'ch-t-l ' + (low ? 'ch-t-ink ch-t-bb' : 'ch-t-2')));
      if (known(r.delta) && Math.abs(r.delta) >= 0.05) svg.appendChild(line(n1(X(r.v - r.delta)), cy, n1(X(r.v)), cy, 'ch-tail'));
      svg.appendChild(circle(n1(X(r.v)), cy, low ? 5.5 : 4.5, 'ch-rankdot' + (low ? ' ch-rankdot-low' : '')));
      const vx = w - tail - chW;
      svg.appendChild(text(vx, cy + 4.5, say(r.v), 'ch-t-l ch-t-ink ' + (low ? 'ch-t-bb' : 'ch-t-b'), { 'text-anchor': 'end' }));
      if (r.changeText) svg.appendChild(text(w - tail, cy + 4, r.changeText, '', { 'text-anchor': 'end' }));
      geo.rows.push({ y, r, x: X(r.v) });
    });
    return geo;
  }
  function rankAfter(cx, geo, api) {
    if (!cx.m.pick) return;
    geo.rows.forEach((g) => {
      const r = g.r;
      cx.el.appendChild(h('button.ch-row', { type: 'button', 'data-act': 'pick', 'data-key': r.key, style: { top: g.y + 'px', height: geo.rowH + 'px' },
        'aria-label': `${r.name}: ${r.v.toFixed(cx.m.digits)}${r.changeText ? `, ${r.changeText}${r.since ? ' since ' + r.since : ''}` : ''}`,
        onclick: () => cx.o.onPick(r.row), onfocus: () => api.show(r.key), html: root.icon ? root.icon('chevron-right', { size: 14 }) : '' }));
    });
  }
  function rankLabel(m) {
    if (!m.rows.length) return 'No rows.';
    const low = m.rows.find((r) => r.key === m.lowest);
    return `${fmt.plural(m.rows.length, 'row')}, the lowest ${low.name} at ${low.v.toFixed(m.digits)}`
      + (m.group ? `; ${m.group.label} ${m.group.v.toFixed(m.digits)}` : '') + ': ' + m.rows.map((r) => `${r.name} ${r.v.toFixed(m.digits)}`).join(', ') + '.';
  }
  Charts.rank = drawing('rank', {
    role: 'group',
    model: rankModel,
    guess: 480,
    label: rankLabel,
    height: (m, o, w) => (m.group ? 20 : 6) + m.rows.length * rankRow(o, w) + 22,
    draw: rankDraw,
    after: rankAfter,
    hit: (cx, geo, x, y) => { const g = geo.rows.find((p) => y >= p.y && y < p.y + geo.rowH); return g ? g.r.key : null; },
    over: (cx, geo, key) => { const g = geo.rows.find((p) => p.r.key === key); if (g) cx.over.appendChild(rect(0, g.y, cx.w, geo.rowH - 1, 'ch-lift', { rx: 6 })); },
    tip: (cx, geo, key) => {
      const g = geo.rows.find((p) => p.r.key === key);
      return g && g.r.changeText ? { x: g.x, y: g.y + 2, yb: g.y + geo.rowH, title: `${g.r.name} · ${g.r.v.toFixed(cx.m.digits)}`, lines: [`${g.r.changeText}${g.r.since ? ' since ' + g.r.since : ''}`] } : null;
    },
  });

  // ====================================================================================================== rail ====
  // Every day of the record as a bar: quiet for a day that went out, taller and hollow for one that needed someone,
  // filled rose only for one that waits now. Events and rule changes are written over their days. A day is a button.

  function railModel(days, o) {
    const list = (days || []).map((day, i) => ({ i, d: day.d, day, mark: markOf(day), month: date.month(day.d), off: !!day.toCome || day.outcome === 'notArrived' }));
    const events = {}, notes = [];
    list.forEach((x) => {
      (x.day.events || []).forEach((e) => {
        if (events[e.id]) events[e.id].to = x.i;
        else notes.push(events[e.id] = { kind: 'event', title: e.name, from: x.i, to: x.i });
      });
      (x.day.changes || []).forEach((c) => { if (c.role === 'from') notes.push({ kind: 'change', title: c.said, from: x.i, to: x.i, coming: !!c.coming }); });
    });
    const today = list.find((x) => x.day.isToday);
    if (today) notes.push({ kind: 'today', title: '', from: today.i, to: today.i });
    notes.sort((p, q) => p.from - q.from || (p.kind === 'today' ? -1 : 1));
    return { list, notes, selected: o.selected || null, select: typeof o.onSelect === 'function' };
  }
  /**
   * Two rows of titles over the days where there is width for titles, and at any width where one must be named: a
   * change still to come, or what is going on today (it shares today's flag, which then takes the row above).
   */
  function railRows(m, w) {
    if (w >= 520) return 2;
    const today = m.notes.find((nt) => nt.kind === 'today');
    return m.notes.some((nt) => (nt.kind === 'change' && nt.coming) || (nt.kind === 'event' && today && nt.from <= today.from && nt.to >= today.from)) ? 2 : 1;
  }

  function railDraw(cx) {
    const { svg, w, m } = cx, n = m.list.length, geo = { xs: [], n };
    if (!n) return geo;
    const months = [];
    m.list.forEach((x) => { if (months.indexOf(x.month) < 0) months.push(x.month); });
    const MONTH_GAP = w >= 520 ? 18 : 8, rows = railRows(m, w);
    const pitch = (w - (months.length - 1) * MONTH_GAP) / n, bw = clamp(Math.round(pitch * 0.5), 2, 9);
    const barTop = rows * 13 + 15, H = 32, base = barTop + H;
    const X = (i) => i * pitch + pitch / 2 + months.indexOf(m.list[i].month) * MONTH_GAP;
    Object.assign(geo, { pitch, bw, barTop, base, H, X, height: base + 20 });
    months.forEach((ym) => {
      const mine = m.list.filter((x) => x.month === ym), l = X(mine[0].i) - pitch / 2, r = X(mine[mine.length - 1].i) + pitch / 2;
      svg.appendChild(line(n1(l), half(base), n1(r), half(base), 'ch-axis'));
      const name = fmt.monthName(ym);
      svg.appendChild(text(n1(l + 1), base + 16, name, 'ch-t-2 ch-t-b'));
      let free = l + 1 + textWidth(name, 'ch-t-b') + 8;
      mine.forEach((x) => {
        if (date.dow(x.d) !== 1) return;
        svg.appendChild(line(half(X(x.i)), base, half(X(x.i)), base + 4, 'ch-axis'));
        const str = String(x.day.dom || +x.d.slice(8)), tw = textWidth(str);
        if (X(x.i) - tw / 2 >= free) { svg.appendChild(text(n1(X(x.i)), base + 16, str, '', { 'text-anchor': 'middle' })); free = X(x.i) + tw / 2 + 6; }
      });
    });
    m.list.forEach((x) => {
      const c = X(x.i), l = Math.round(c - bw / 2), r = Math.min(2, bw / 2), k = x.mark;
      geo.xs.push(c);
      if (k === 'tocome') svg.appendChild(rect(l + 0.5, base - 7.5, bw - 1, 7, 'ch-day-f', { rx: Math.min(1.5, r) }));
      else if (k === 'none') svg.appendChild(circle(c, base - 2, 1, 'ch-tk-f'));
      else if (k === 'ink' || k === 'kept') svg.appendChild(rect(l + 0.75, base - 24 + 0.75, bw - 1.5, 24 - 1.5, 'ch-day-o ch-rise' + (k === 'kept' ? ' ch-day-d' : ''), { rx: r }));
      else if (k === 'bad' && bw >= 8) {
        const sw = (bw - 2) / 2;
        svg.appendChild(column(l, barTop, sw, H, r, 'ch-day ch-rise', { 'data-tone': 'bad' }));
        svg.appendChild(column(l + sw + 2, barTop, sw, H, r, 'ch-day ch-rise', { 'data-tone': 'bad' }));
      } else if (k === 'bad') svg.appendChild(column(l, barTop, bw, H, r, 'ch-day ch-rise', { 'data-tone': 'bad' }));
      else if (k === 'warn') svg.appendChild(s('g', { class: 'ch-rise' }, column(l, base - 16, bw, 16, r, 'ch-day ch-day-q'), column(l, base - 16, bw, 4, r, 'ch-day-cap')));
      else svg.appendChild(column(l, base - 8, bw, 8, r, 'ch-day ch-day-q ch-rise'));
    });
    // what was going on, the rules that changed, and today's flag: marks over their days, each with its title
    const ny = barTop - 10, todayW = textWidth('Today', 'ch-t-b') + 12;
    const marks = m.notes.map((nt) => {
      const a = X(nt.from), b = X(nt.to);
      if (nt.kind === 'today') return { nt, l: clamp(a - todayW / 2, 0, w - todayW), r: clamp(a - todayW / 2, 0, w - todayW) + todayW, x: a };
      if (nt.kind === 'event') return { nt, l: a - Math.max(pitch / 2 - 1, 3), r: b + Math.max(pitch / 2 - 1, 3), title: nt.title };
      return { nt, l: a - 4, r: a + 4, x: a, title: nt.title };
    }).sort((p, q) => p.l - q.l);
    // Today's flag stands first. Of the rest a change still to come has the first claim on the room (it is what the
    // reader was told to expect), then what was going on, then the changes in force. Where one of the first two
    // shares the flag's days the flag moves to the row above; any other mark under the flag is left to the readout.
    const flag = marks.find((mk) => mk.nt.kind === 'today'), notes = marks.filter((mk) => mk !== flag);
    notes.forEach((mk) => { mk.rank = mk.nt.kind === 'event' ? 1 : mk.nt.coming ? 0 : 2; mk.trim = mk.rank === 0; mk.either = mk.rank < 2; });
    // a mark that matters beside today: the flag steps aside, as long as it still stands over its day
    if (flag) notes.filter((mk) => mk.rank < 2 && mk.l < flag.r + 6 && mk.r > flag.l - 6).forEach((mk) => {
      const l = (mk.l + mk.r) / 2 < flag.x ? mk.r + 6 : mk.l - 6 - todayW;
      if (l >= 0 && l + todayW <= w && flag.x >= l + 5 && flag.x <= l + todayW - 5) { flag.l = l; flag.r = l + todayW; }
    });
    const shares = flag ? notes.filter((mk) => mk.l < flag.r && mk.r > flag.l) : [];
    const up = rows > 1 && shares.some((mk) => mk.rank < 2);
    if (!up) shares.forEach((mk) => { mk.title = ''; });
    // no title runs through the ring round the day on screen
    const chosen = m.list.find((x) => x.d === m.selected), ringW = Math.max(bw + 6, 9);
    const ring = chosen ? [{ l: X(chosen.i) - ringW / 2 + 6, r: X(chosen.i) + ringW / 2 - 6, soft: true }] : [];
    const titles = placeTitles(notes, w, rows, '', [ring.concat(flag && !up ? [flag] : []), flag && up ? [flag] : []], cx.o.notes === 'all');
    if (flag) svg.appendChild(pill((flag.l + flag.r) / 2, up ? ny - 23.5 : ny - 8.5, 'Today', w));
    notes.forEach((mk, k) => {
      if (!titles[k] && cx.o.notes !== 'all') return;                                    // no mark without its title
      if (mk.nt.kind === 'event') svg.appendChild(rect(n1(mk.l), ny - 1.5, n1(mk.r - mk.l), 3, 'ch-event', { rx: 1.5 }));
      else svg.appendChild(path(`M${n1(mk.x)},${ny - 4}L${n1(mk.x + 4)},${ny}L${n1(mk.x)},${ny + 4}L${n1(mk.x - 4)},${ny}Z`, 'ch-change' + (mk.nt.coming ? ' ch-coming' : '')));
    });
    titles.forEach((p) => { if (p) svg.appendChild(titleText(p, p.row ? ny - 12 : ny + 4, '')); });
    // the day on screen, ringed
    if (chosen) svg.appendChild(rect(n1(X(chosen.i) - ringW / 2), barTop - 3.5, ringW, H + 7, 'ch-selected', { rx: 4 }));
    return geo;
  }
  function railSaid(x) {
    const day = x.day, lines = [];
    lines.push(day.outcome === 'normal' || !day.word ? day.said || '' : day.word + (day.mark && day.mark !== day.word ? ': ' + day.mark : ''));
    if (day.cause && day.cause.human) lines.push(day.cause.human);
    if (day.done && day.done.text) lines.push(day.done.text + (day.done.by ? ' · ' + day.done.by.name : ''));
    (day.events || []).forEach((e) => lines.push(e.name));
    (day.changes || []).forEach((c) => { if (c.role === 'from') lines.push(c.said); });
    return lines.filter(Boolean);
  }
  function railAfter(cx, geo, api) {
    const m = cx.m;
    if (!geo.n) return;
    const start = m.list.find((x) => x.d === m.selected) || m.list.find((x) => x.day.isToday) || m.list.filter((x) => !x.off).pop() || m.list[0];
    m.list.forEach((x) => {
      cx.el.appendChild(h('button.ch-daykey', { type: 'button', 'data-act': 'day', 'data-d': x.d, tabindex: x === start ? 0 : -1,
        style: { left: n1(geo.X(x.i) - Math.max(geo.pitch, 8) / 2) + 'px', width: n1(Math.max(geo.pitch, 8)) + 'px', top: (geo.barTop - 4) + 'px', height: (geo.H + 8) + 'px' },
        'aria-label': `${x.day.label || fmt.day(x.d)}. ${railSaid(x).join('. ')}`, 'aria-current': x.d === m.selected ? 'date' : null, 'aria-disabled': x.off ? 'true' : null,
        onclick: () => { if (m.select && !x.off) cx.o.onSelect(x.d); }, onfocus: () => api.show(x.d) }));
    });
  }
  function railStep(cx, geo, d, by, ev) {
    // from the day that has the keyboard: a scroll may have put the lit day out since it took the focus
    const held = ev && ev.target && ev.target.getAttribute ? ev.target.getAttribute('data-d') : null;
    const n = cx.m.list.length, i = cx.m.list.findIndex((x) => x.d === (held || d));
    if (!n) return null;
    const to = cx.m.list[clamp(by === -Infinity ? 0 : by === Infinity ? n - 1 : (i < 0 ? 0 : i) + by, 0, n - 1)];
    const key = cx.el.querySelector(`[data-d="${to.d}"]`);
    if (key && ev) { cx.el.querySelectorAll('.ch-daykey[tabindex="0"]').forEach((b) => b.setAttribute('tabindex', '-1')); key.setAttribute('tabindex', '0'); HTMLElement.prototype.focus.call(key); }
    return to.d;
  }
  function railLabel(m) {
    if (!m.list.length) return 'No days.';
    const count = (k) => m.list.filter((x) => x.mark === k).length;
    const arrived = m.list.filter((x) => !x.off).length, waits = m.list.filter((x) => x.mark === 'bad');
    return `${fmt.dayShort(m.list[0].d)} to ${fmt.dayShort(m.list[m.list.length - 1].d)}: ${fmt.plural(arrived, 'day')} arrived, ${fmt.n(count('ink') + count('kept'))} needed a decision, ${fmt.n(count('warn'))} unusual`
      + (waits.length ? `; ${waits.map((x) => fmt.day(x.d)).join(' and ')} ${waits.length === 1 ? 'waits' : 'wait'} now.` : '.');
  }
  Charts.rail = drawing('rail', {
    role: 'group',
    model: railModel,
    guess: 960,
    label: railLabel,
    height: (m, o, w) => railRows(m, w) * 13 + 15 + 32 + 22,
    draw: railDraw,
    after: railAfter,
    keysWithin: true,
    tab: () => false,
    hit: (cx, geo, x) => {
      if (!geo.n) return null;
      let best = 0;
      geo.xs.forEach((c, i) => { if (Math.abs(c - x) < Math.abs(geo.xs[best] - x)) best = i; });
      return cx.m.list[best].d;
    },
    over: (cx, geo, d) => {
      const x = cx.m.list.find((p) => p.d === d);
      if (x) cx.over.appendChild(rect(n1(geo.X(x.i) - Math.max(geo.pitch, 8) / 2), geo.barTop - 4, n1(Math.max(geo.pitch, 8)), geo.H + 8, 'ch-lift', { rx: 3 }));
    },
    tip: (cx, geo, d) => {
      const x = cx.m.list.find((p) => p.d === d);
      return x ? { x: geo.X(x.i), y: geo.barTop - 6, yb: geo.base + 20, title: (x.day.label || fmt.day(d)) + (x.day.isToday ? ' · today' : ''), lines: railSaid(x) } : null;
    },
    step: railStep,
  });

  root.Charts = Charts;
})(typeof window !== 'undefined' ? window : globalThis);
