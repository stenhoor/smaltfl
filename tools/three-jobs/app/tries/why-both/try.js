/* tries/why-both/try.js: "one picture that says both, and the fifteen checks as a strip".

   The Why section (part `why`) on a day with a cause, and a Checks section (part `extra`) on an ordinary day.

   Why, top to bottom:
   - the cause's own link (the page's button.ov-where, data-act=hold-cause, taken from base()), and, where the lead is
     not the row count, the rows said in one line at its right ("Rows 8,130" and a word-sized trend);
   - the checks as a strip: WRITTEN RULES and LEARNED TESTS, one mark a check by its state (passed: a tick; unusual: an
     amber triangle; stopped the day: a pause, rose only while the day waits now, pale ink once decided; not judged: a
     dash), with the count beside it. Each mark is a button: pressing it opens that check below (data-act=why-check);
     the check that spoke opens by itself;
   - the check that is open, with an instrument made for it from the numbers State records:
       row count (amount)  the 28 days before as dots over time on the band each day was judged by (as recorded day by
                           day: past.list[].judged), the day's dot in its state's colour with its value, the days the
                           file was unusual, stopped or decided marked under the axis with the calendar's own glyphs,
                           and the spread of the 28 days as a histogram on round bin edges at the right edge, on the
                           same y axis; a day far out in its own lane under a drawn break;
       shares              each value as a dot on its usual range, the axis zoomed to the data;
       pairs               a pair never seen: its two values and its rows; a pair more common than its columns predict:
                           a dot on the range a like day stays within;
       classifier          a scale from 0.5 (cannot tell) to 1 (tells them apart every time), today's dot, the level it
                           is unusual above, the sentence as a natural frequency, the columns that tell them apart;
       forest              the scores of the days it learned from as a strip, the level it is unusual above, today marked,
                           its rank in words and what sets the day apart;
       anything else       its sentence.
   Checks (an ordinary day): the same strip, each mark the worst of that check over the day's daily files.

   Hooks: data-act=why-check on each mark (the check's id in data-check). Nothing else of the page's is replaced. */
(function (root) {
  'use strict';
  const P = root.OverviewParts = root.OverviewParts || {};
  const X = 'why-both-';
  const SVGNS = 'http://www.w3.org/2000/svg';
  const DASH = '–';

  // ------------------------------------------------------------------------------------------------ helpers ----
  const upper = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '');
  const end = (s) => (s && !/[.!?]$/.test(s) ? s + '.' : s);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  /** A round step for about `n` bins over a span: 1, 2 or 5 times a power of ten. */
  function niceStep(span, n) {
    const raw = Math.max(span / n, 1e-9), p = Math.pow(10, Math.floor(Math.log10(raw)));
    const m = raw / p;
    return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
  }
  function svg(w, h, cls) {
    const s = document.createElementNS(SVGNS, 'svg');
    s.setAttribute('viewBox', '0 0 ' + w + ' ' + h); s.setAttribute('width', w); s.setAttribute('height', h);
    s.setAttribute('class', cls || ''); s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false');
    return s;
  }
  function el(parent, name, attrs) {
    const e = document.createElementNS(SVGNS, name);
    Object.keys(attrs).forEach((k) => e.setAttribute(k, attrs[k]));
    parent.appendChild(e);
    return e;
  }
  /** Room the window gives beyond 900 px of height: the panel grows with it, and so may this section. */
  const roomBelow = () => clamp(((root.innerHeight || 900) - 900), 0, 200);

  /** Redraw a drawing at its wrapper's own width (and again when the window changes). */
  function sized(h, cls, draw) {
    const box = h('div.' + X + cls);
    let last = '';
    const paint = () => {
      const w = Math.round(box.clientWidth || 0);
      const key = w + 'x' + roomBelow();
      if (!w || key === last) return;
      last = key;
      box.textContent = '';
      draw(box, w);
    };
    if (root.ResizeObserver) {
      const ro = new root.ResizeObserver(paint);
      ro.observe(box);
      const onResize = () => { if (!box.isConnected) { root.removeEventListener('resize', onResize); ro.disconnect(); return; } paint(); };
      root.addEventListener('resize', onResize);
    }
    root.requestAnimationFrame(paint);
    return box;
  }

  // ------------------------------------------------------------------------------------------ the checks ----
  // A check's state as the strip draws it: passed, unusual, held, none (not judged). A learned test that had nothing to
  // judge (no rows, too few rows, no times of day) is not judged, whatever the record's word, and says why.
  function marksOf(State, id, d, rows, isFile) {
    const learned = State.learned ? State.learned(id, d) : null;
    const whyOf = {};
    (learned || []).forEach((l) => { whyOf[l.id] = l.why; });
    let list = isFile && State.tests ? State.tests(id, d) : null;
    if (!list) list = learned;
    if (!list) return null;
    return list.filter((t) => t.state !== 'off' && t.state !== 'notArrived' && t.mode !== 'off').map(function (t) {
      let st = t.state === 'held' ? 'held' : t.state === 'unusual' ? 'unusual' : t.state === 'notJudged' ? 'none' : 'passed';
      let why = null;
      if (t.kind === 'learned' && st === 'passed') {
        if (whyOf[t.id]) { st = 'none'; why = whyOf[t.id]; }
        else if (rows === 0) { st = 'none'; why = 'the file has no rows to judge'; }
      }
      return { id: t.id, plain: t.plain, says: t.says, kind: t.kind, st, word: st === 'none' ? 'Not judged' : t.word, said: t.said, numbers: t.numbers || null, why, spoke: t.spoke, of: t.of };
    });
  }

  const ICON = { passed: 'check', unusual: 's-unusual', held: 's-paused' };
  function markGlyph(ctx, st) {
    if (st === 'none') return ctx.h('span.' + X + 'dash', { 'aria-hidden': 'true' });
    return ctx.Kit.icon(ICON[st], { size: st === 'passed' ? 13 : 14 });
  }

  /** The count beside the strip: "7 passed · 2 stopped the day · 6 not judged". */
  function countSaid(marks, rows) {
    const n = (st) => marks.filter((m) => m.st === st).length;
    const learned = marks.filter((m) => m.kind === 'learned');
    if (rows === 0 && learned.length && learned.every((m) => m.st === 'none')) {
      const rest = countSaid(marks.filter((m) => m.kind !== 'learned'));
      return rest.concat([learned.length + ' not judged: no rows']);
    }
    const parts = [];
    if (n('passed')) parts.push(n('passed') + ' passed');
    if (n('held')) parts.push(n('held') + ' stopped the day');
    if (n('unusual')) parts.push(n('unusual') + ' unusual');
    if (n('none')) parts.push(n('none') + ' not judged');
    return parts;
  }

  /** The strip: two labelled groups of marks, and the count. `pick` makes each mark a button that opens its check. */
  function strip(ctx, marks, opts) {
    const h = ctx.h;
    const tone = opts.waitsNow ? 'now' : 'past';
    const group = (kind, label) => {
      const mine = marks.filter((m) => m.kind === kind);
      if (!mine.length) return null;
      const items = mine.map(function (m) {
        const name = upper(m.plain) + ': ' + m.word + (m.said ? '. ' + end(upper(m.said)) : m.why ? '. ' + end(upper(m.why)) : '');
        const attrs = { 'data-st': m.st, 'data-tone': tone, title: name };
        if (opts.pick) {
          Object.assign(attrs, { type: 'button', 'data-act': 'why-check', 'data-check': m.id, 'aria-label': name,
            'aria-pressed': opts.open === m.id ? 'true' : 'false', onclick: () => opts.pick(m.id) });
          return h('button.' + X + 'mk', attrs, markGlyph(ctx, m.st));
        }
        attrs.role = 'img'; attrs['aria-label'] = name;
        return h('span.' + X + 'mk', attrs, markGlyph(ctx, m.st));
      });
      return h('div.' + X + 'grp', null, h('span.' + X + 'lab', null, label), h('span.' + X + 'mks', null, items));
    };
    const said = opts.count || countSaid(marks);
    return h('div.' + X + 'strip', null,
      group('written', 'Written rules'), group('learned', 'Learned tests'),
      opts.noCount ? null : h('p.' + X + 'count', null, said.map((s) => h('span', null, s))));
  }

  // ---------------------------------------------------------------------------------- rows over time ----
  /** The rows picture: the days as dots on the band each was judged by, today's dot, the glyphs, the spread at the edge. */
  function rowsPicture(ctx, src, tone) {
    const h = ctx.h, fmt = ctx.App.fmt;
    const list = src.list;
    const today = src.rows;
    const pv = list.map((x) => x.rows).filter((v) => typeof v === 'number');
    const pspan = Math.max(Math.max(...pv) - Math.min(...pv), 1);
    const isFar = typeof today === 'number' && pv.length > 0 && (today < Math.min(...pv) - pspan * 3 || today > Math.max(...pv) + pspan * 3);
    const pic = sized(h, 'rows', function (box, W) {
      const extra = roomBelow();
      const PH = Math.round(38 + Math.min(extra * 0.35, 56));      // the plot's height: grows with a taller window
      const LEFT = 44, HIST = 46, GAP = 10;
      const plotR = W - HIST - GAP;
      const vals = list.map((x) => x.rows).filter((v) => typeof v === 'number');
      const bands = list.map((x) => x.band).filter(Boolean);
      let lo = Math.min.apply(null, vals.concat(bands.map((b) => b[0]), src.band ? [src.band[0]] : []));
      let hi = Math.max.apply(null, vals.concat(bands.map((b) => b[1]), src.band ? [src.band[1]] : []));
      const span0 = Math.max(hi - lo, 1);
      // today far out: more than the whole span beyond it, it goes to its own lane under a break
      const far = isFar;
      if (!far && typeof today === 'number') { lo = Math.min(lo, today); hi = Math.max(hi, today); }
      const pad = Math.max((hi - lo) * 0.12, 0.5);
      lo -= pad; hi += pad;
      const below = far && today < lo;
      const LANE = far ? 24 : 0;
      const top = 8 + (far && !below ? LANE : 0);
      const H = top + PH + (far && below ? LANE : 0) + 18;
      const y = (v) => top + PH - ((v - lo) / (hi - lo)) * PH;
      const n = list.length;
      const step = (plotR - LEFT - 16) / Math.max(n, 1);
      const x = (i) => LEFT + step * (i + 0.5);
      const xToday = plotR - 6;
      const s = svg(W, H, X + 'svg');
      // the band each day was judged by, as recorded day by day; where none is recorded, the day's own band once
      const banded = list.some((d) => d.band);
      if (banded) {
        let path = '';
        list.forEach(function (d, i) {
          if (!d.band) return;
          const x0 = LEFT + step * i, x1 = x0 + step;
          path += 'M' + x0.toFixed(1) + ' ' + y(d.band[1]).toFixed(1) + 'H' + x1.toFixed(1) + 'V' + y(d.band[0]).toFixed(1) + 'H' + x0.toFixed(1) + 'Z';
        });
        if (src.band) {
          const x0 = xToday - 9, x1 = xToday + 6;
          path += 'M' + x0 + ' ' + y(src.band[1]).toFixed(1) + 'H' + x1 + 'V' + y(src.band[0]).toFixed(1) + 'H' + x0 + 'Z';
        }
        el(s, 'path', { d: path, class: X + 'band' });
      } else if (src.band) {
        el(s, 'rect', { x: LEFT, y: y(src.band[1]).toFixed(1), width: xToday + 6 - LEFT, height: Math.max(1, y(src.band[0]) - y(src.band[1])).toFixed(1), class: X + 'band' });
      }
      // the axis: two round ticks
      const tstep = niceStep(hi - lo, 2);
      for (let v = Math.ceil(lo / tstep) * tstep; v <= hi; v += tstep) {
        el(s, 'line', { x1: LEFT - 4, x2: plotR, y1: y(v).toFixed(1), y2: y(v).toFixed(1), class: X + 'grid' });
        const t = el(s, 'text', { x: LEFT - 8, y: (y(v) + 4).toFixed(1), class: X + 'tick', 'text-anchor': 'end' });
        t.textContent = fmt.n(v);
      }
      // the days before
      list.forEach(function (d, i) {
        if (typeof d.rows !== 'number') return;
        if (d.like) el(s, 'circle', { cx: x(i).toFixed(1), cy: y(d.rows).toFixed(1), r: 3.6, class: X + 'like' });
        el(s, 'circle', { cx: x(i).toFixed(1), cy: y(d.rows).toFixed(1), r: d.like ? 2 : 2.6, class: X + 'dot' });
      });
      // the spread of the same days at the right edge, on round bin edges, on the same y axis
      const bstep = niceStep(Math.max(...vals) - Math.min(...vals) || 1, 6);
      const b0 = Math.floor(Math.min(...vals) / bstep) * bstep;
      const counts = {};
      vals.forEach((v) => { const k = Math.floor((v - b0) / bstep); counts[k] = (counts[k] || 0) + 1; });
      const most = Math.max(...Object.values(counts));
      const hx = plotR + GAP;
      el(s, 'line', { x1: hx, x2: hx, y1: top, y2: top + PH, class: X + 'axis' });
      Object.keys(counts).forEach(function (k) {
        const a = b0 + (+k) * bstep, b = a + bstep;
        const yA = y(a), yB = y(b);
        const hgt = Math.max(1.5, yA - yB - 1.5);
        el(s, 'rect', { x: hx + 1, y: (yB + 0.75).toFixed(1), width: (Math.max(2, (counts[k] / most) * (HIST - 4))).toFixed(1), height: hgt.toFixed(1), class: X + 'bar' });
      });
      // today
      const ty = far ? (below ? top + PH + LANE - 6 : top - LANE + 6) : y(today);
      if (far) {
        // the break: a zigzag across the plot, then today's lane
        const by = below ? top + PH + 4 : top - 4;
        let z = 'M' + LEFT + ' ' + by;
        for (let xx = LEFT; xx < plotR; xx += 8) z += 'L' + (xx + 4) + ' ' + (by - 2.5) + 'L' + (xx + 8) + ' ' + (by + 2.5);
        el(s, 'path', { d: z, class: X + 'brk' });
        const t = el(s, 'text', { x: LEFT - 8, y: (ty + 4).toFixed(1), class: X + 'tick', 'text-anchor': 'end' });
        t.textContent = fmt.n(today);
      }
      if (typeof today === 'number') {
        el(s, 'line', { x1: xToday, x2: xToday, y1: top, y2: top + PH + (far && below ? LANE : 0), class: X + 'now' });
        el(s, 'circle', { cx: xToday, cy: ty.toFixed(1), r: 5, class: X + 'today', 'data-tone': tone });
        if (!far) el(s, 'line', { x1: hx, x2: hx + HIST - 4, y1: ty.toFixed(1), y2: ty.toFixed(1), class: X + 'histnow', 'data-tone': tone });
      }
      box.appendChild(s);
      // words over the drawing, in the page's type: today's value, the first day, and the glyphs under the axis
      const words = h('div.' + X + 'over', { style: 'height:' + H + 'px' });
      // the day's sentence beside its dot where the lane is wide enough; under the drawing where it is not (a phone)
      const roomy = xToday - 10 - LEFT >= 270;
      if (typeof today === 'number') {
        const lab = h('span.' + X + 'val', { 'data-tone': tone, style: 'right:' + (W - xToday + 10) + 'px;top:' + Math.round(ty - 9) + 'px' },
          h('b', null, fmt.plural(today, 'row')), ' ' + (far && src.said && roomy ? src.said.replace(/^[^·]*·\s*/, '· ') : src.todayLabel));
        words.appendChild(lab);
      }
      const axisY = top + PH + (far && below ? LANE : 0) + 4;
      if (list.length) words.appendChild(h('span.' + X + 'date', { style: 'left:' + Math.round(LEFT - 4) + 'px;top:' + axisY + 'px' }, fmt.dayShort(list[0].d)));
      const GLY = { decided: 's-decided', unusual: 's-unusual', held: 's-paused', refused: 's-paused' };
      list.forEach(function (d, i) {
        const g = GLY[d.state];
        if (!g) return;
        const mark = h('span.' + X + 'gly', { 'data-st': d.state, title: d.label + ': ' + (d.word || d.state), role: 'img', 'aria-label': d.label + ': ' + (d.word || d.state), style: 'left:' + Math.round(x(i) - 6) + 'px;top:' + (axisY + 1) + 'px' },
          ctx.Kit.icon(g, { size: 12 }));
        words.appendChild(mark);
      });
      box.appendChild(words);
      if (far && !roomy && src.said) box.appendChild(h('p.' + X + 'say', null, end(upper(src.said.replace(/ · /, ', ')))));
    });
    pic.far = isFar;
    return pic;
  }

  /** A word-sized trend of the rows: the days before as a line, today's dot. */
  function sparkline(ctx, vals, today, tone) {
    const W = 60, H = 16;
    const all = vals.concat(typeof today === 'number' ? [today] : []);
    const lo = Math.min(...all), hi = Math.max(...all), sp = Math.max(hi - lo, 1);
    const s = svg(W, H, X + 'spark');
    const xs = (i) => 1 + (i / Math.max(all.length - 1, 1)) * (W - 6);
    const ys = (v) => H - 2 - ((v - lo) / sp) * (H - 4);
    el(s, 'polyline', { points: vals.map((v, i) => xs(i).toFixed(1) + ',' + ys(v).toFixed(1)).join(' '), class: X + 'sparkline' });
    if (typeof today === 'number') el(s, 'circle', { cx: xs(all.length - 1).toFixed(1), cy: ys(today).toFixed(1), r: 2.6, class: X + 'today', 'data-tone': tone });
    return s;
  }

  // ---------------------------------------------------------------------------------------- instruments ----
  /** A value as a dot on its usual range, the axis zoomed to the data. */
  function rangeRow(ctx, label, value, range, valueSaid, rangeSaid, tone) {
    const h = ctx.h;
    const track = sized(h, 'trk', function (box, W) {
      const H = 18;
      let lo = Math.min(value, range[0]), hi = Math.max(value, range[1]);
      const pad = Math.max((hi - lo) * 0.14, 1e-6);
      lo = Math.max(0, lo - pad); hi += pad;
      const xx = (v) => 6 + ((v - lo) / (hi - lo)) * (W - 12);
      const s = svg(W, H, X + 'svg');
      el(s, 'line', { x1: 2, x2: W - 2, y1: 9, y2: 9, class: X + 'axis' });
      const bx0 = xx(range[0]), bw = Math.max(4, xx(range[1]) - bx0);
      el(s, 'rect', { x: (bx0 - (bw - (xx(range[1]) - bx0)) / 2).toFixed(1), y: 3, width: bw.toFixed(1), height: 12, rx: 3, class: X + 'band ' + X + 'band-edge' });
      // the gap between the value and its usual range, in the value's own colour
      const near = value < range[0] ? bx0 : value > range[1] ? xx(range[1]) : null;
      if (near !== null) el(s, 'line', { x1: xx(value).toFixed(1), x2: near.toFixed(1), y1: 9, y2: 9, class: X + 'gap', 'data-tone': tone });
      el(s, 'circle', { cx: xx(value).toFixed(1), cy: 9, r: 5, class: X + 'today', 'data-tone': tone });
      box.appendChild(s);
    });
    return h('div.' + X + 'rr', null, h('span.' + X + 'rr-lab', { title: label }, label), track,
      h('span.' + X + 'rr-val', null, h('b', { 'data-tone': tone }, valueSaid), h('span', null, ' ' + rangeSaid)));
  }

  /** The columns that tell the rows apart (or what sets the day apart), ranked, as bars; `lead` names the list once. */
  function rankBars(ctx, items, max, lead, showValue) {
    const h = ctx.h, fmt = ctx.App.fmt;
    const top = items.slice(0, max);
    const most = Math.max(...top.map((c) => c.share), 1e-9);
    // two short names side by side on one line; long ones, or three, one a line
    if (top.length === 2 && top.every((c) => c.title.length <= 14)) {
      return h('div.' + X + 'rank-in', null, h('span.' + X + 'rk-lead', null, lead), top.map((c) => h('span.' + X + 'rki', null,
        h('span.' + X + 'rk-lab', { title: c.title }, c.title),
        h('span.' + X + 'rk-track', null, h('span.' + X + 'rk-bar', { style: 'width:' + Math.max(3, Math.round((c.share / most) * 100)) + '%' })),
        showValue ? h('span.' + X + 'rk-val.num', null, fmt.pct(c.share)) : null)));
    }
    return h('div.' + X + 'rank' + (showValue ? '' : '.' + X + 'rank-nv'), null, top.map((c, i) => h('div.' + X + 'rk', null,
      h('span.' + X + 'rk-lead', null, i ? '' : lead),
      h('span.' + X + 'rk-lab', { title: c.title }, c.title),
      h('span.' + X + 'rk-track', null, h('span.' + X + 'rk-bar', { style: 'width:' + Math.max(3, Math.round((c.share / most) * 100)) + '%' })),
      showValue ? h('span.' + X + 'rk-val.num', null, fmt.pct(c.share)) : null)));
  }

  /** A scale with its two ends said in words at either side, a band where it reads as usual, a level and today's dot. */
  function endScale(ctx, opts) {
    const h = ctx.h;
    return h('div.' + X + 'es', null, h('span.' + X + 'es-end', null, opts.left),
      sized(h, 'esd', function (box, W) {
        const H = 22, L = 6, R = W - 6;
        const xx = (v) => L + ((clamp(v, opts.lo, opts.hi) - opts.lo) / (opts.hi - opts.lo)) * (R - L);
        const s = svg(W, H, X + 'svg');
        el(s, 'line', { x1: L, x2: R, y1: opts.strip ? 19.5 : 11, y2: opts.strip ? 19.5 : 11, class: X + 'axis' });
        if (opts.ticks) opts.ticks.forEach((v) => el(s, 'circle', { cx: xx(v).toFixed(1), cy: 11, r: 0.8, class: X + 'fday' }));
        if (opts.band) el(s, 'rect', { x: xx(opts.band[0]).toFixed(1), y: 7, width: Math.max(2, xx(opts.band[1]) - xx(opts.band[0])).toFixed(1), height: 8, rx: 4, class: X + 'band' });
        if (opts.strip) {
          // the days' scores as a histogram on round bins: where they bunch, the bars stand tall
          const bw = niceStep(opts.hi - opts.lo, 24), bins = {};
          opts.strip.forEach((v) => { const k = Math.floor(v / bw + 1e-9); bins[k] = (bins[k] || 0) + 1; });
          const most = Math.max(...Object.values(bins));
          Object.keys(bins).forEach((k) => {
            const x0 = xx(+k * bw), x1 = xx((+k + 1) * bw), hh = Math.max(1.5, (bins[k] / most) * 15);
            el(s, 'rect', { x: (x0 + 0.5).toFixed(1), y: (19 - hh).toFixed(1), width: Math.max(1, x1 - x0 - 1).toFixed(1), height: hh.toFixed(1), class: X + 'bar' });
          });
        }
        if (typeof opts.cut === 'number') el(s, 'line', { x1: xx(opts.cut).toFixed(1), x2: xx(opts.cut).toFixed(1), y1: 2, y2: 20, class: X + 'cut' });
        el(s, 'circle', { cx: xx(opts.value).toFixed(1), cy: opts.strip ? 15 : 11, r: 5.5, class: X + 'today', 'data-tone': opts.tone });
        box.appendChild(s);
      }), h('span.' + X + 'es-end', null, opts.right));
  }

  function classifierInstrument(ctx, m, tone) {
    const h = ctx.h, fmt = ctx.App.fmt;
    const c = m.numbers;
    const per = Math.round(c.auc * 100);
    const scale = endScale(ctx, { lo: 0.5, hi: 1, value: c.auc, cut: c.floor, band: [0.5, c.floor], tone,
      left: h('span', null, h('b.num', null, '0.5'), ' cannot tell'), right: h('span', null, 'every time ', h('b.num', null, '1')) });
    const said = 'Shown a row of today’s and one of an earlier day’s, it picks today’s ' + per + ' times in 100 (a coin: 50).';
    const more = roomBelow() >= 60 ? ' It reads as unusual above ' + Math.round(c.floor * 100) + '.' : '';
    const cols = (c.columns || []).filter((x) => x.share > 0).map((x) => ({ title: x.title, share: x.share }));
    return [scale, h('p.' + X + 'say', null, said, more ? h('span.' + X + 'soft', null, more) : null),
      cols.length ? rankBars(ctx, cols, roomBelow() >= 60 ? 3 : 2, 'Told apart by', true) : null];
  }

  function forestInstrument(ctx, m, tone) {
    const h = ctx.h, fmt = ctx.App.fmt;
    const f = m.numbers;
    const scores = (f.scores || []).filter((v) => typeof v === 'number');
    const parts = [];
    const days = f.days || scores.length;
    if (scores.length) {
      const lo = Math.min(...scores, f.score, f.cut) - 0.01, hi = Math.max(...scores, f.score, f.cut) + 0.01;
      parts.push(endScale(ctx, { lo, hi, value: f.score, cut: f.cut, strip: scores, tone, left: 'like them', right: 'unlike' }));
    }
    const range = f.from && f.to ? ' (' + spanOf(fmt, f.from, f.to) + ')' : '';
    const rank = f.higher === 0 ? 'Further from usual than all ' + fmt.n(days) + ' days it learned from' + range + '.'
      : 'Further from usual than ' + fmt.n(days - f.higher) + ' of the ' + fmt.n(days) + ' days it learned from' + range + '.';
    parts.push(h('p.' + X + 'say', null, rank, roomBelow() >= 60 ? h('span.' + X + 'soft', null, ' Past the dashed line it reads as unusual.') : null));
    const top = (f.top || []).map((t) => ({ title: t.name, share: t.credit }));
    if (top.length) parts.push(rankBars(ctx, top, roomBelow() >= 60 ? 3 : 2, 'Set apart by', false));
    return parts;
  }

  function sharesInstrument(ctx, m, tone, cause) {
    const fmt = ctx.App.fmt;
    const found = (m.numbers && m.numbers.found || []).filter((x) => typeof x.share === 'number' && x.usual);
    const said = ((cause && cause.said) || '').toLowerCase();
    // the value the cause names first, then the rest by how far they moved
    found.sort((a, b) => (said.indexOf(String(b.value).toLowerCase()) >= 0) - (said.indexOf(String(a.value).toLowerCase()) >= 0) || (b.moved || 0) - (a.moved || 0));
    const rows = found.slice(0, roomBelow() >= 60 ? 3 : 2).map((x) => rangeRow(ctx, (x.label || x.value), x.share, x.usual, fmt.pct(x.share), 'usually ' + fmt.pctRange(x.usual[0], x.usual[1]), tone));
    const more = found.length - rows.length;
    return [ctx.h('p.' + X + 'sub', null, found[0] ? (found[0].title || found[0].column) + ': share of rows' : ''), rows,
      more > 0 ? ctx.h('p.' + X + 'soft', null, fmt.plural(more, 'other value') + ' moved too.') : null];
  }

  function pairsInstrument(ctx, m, tone) {
    const h = ctx.h, fmt = ctx.App.fmt;
    const found = m.numbers && m.numbers.found || [];
    const out = [];
    found.slice(0, 2).forEach(function (x) {
      const cells = (x.labels && x.labels[0]) || (x.cells && x.cells[0]) || [];
      const titles = x.titles || x.columns || [];
      const pair = h('div.' + X + 'pair', null, cells.map((v, i) => h('span.' + X + 'chip', null, h('span.' + X + 'soft', null, titles[i] + ' '), h('b', null, v))),
        x.kind === 'pair' ? h('span.' + X + 'pair-n', { 'data-tone': tone }, fmt.plural(x.rows, 'row')) : null);
      out.push(pair);
      if (x.kind === 'pair' && x.detail) out.push(h('p.' + X + 'say', null, x.detail));
      else if (x.within) out.push(rangeRow(ctx, 'Rows', x.rows, x.within, fmt.n(x.rows), 'a like day ' + fmt.range(x.within[0], x.within[1]), tone));
    });
    return out;
  }

  /** Two days as a span: "Feb 18–20", "Feb 28–Mar 26". */
  const spanOf = (fmt, a, b) => (a.slice(0, 7) === b.slice(0, 7) ? fmt.dayShort(a) + DASH + Number(b.slice(8)) : fmt.dayShort(a) + DASH + fmt.dayShort(b));

  /** What a check compared the day with, where the record says: like days, the days learned from; else its word. */
  function compareOf(ctx, m) {
    const fmt = ctx.App.fmt, n = m.numbers;
    if (m.id === 'classifier' && n && n.days) {
      const like = n.like || [];
      return 'against ' + fmt.plural(n.days, 'like day') + (like.length > 1 ? ', ' + spanOf(fmt, like[0], like[like.length - 1]) : '');
    }
    if (m.id === 'forest' && n && n.days) return 'against ' + fmt.n(n.days) + ' days';
    return m.word.toLowerCase();
  }

  /** The instrument for the open check, or its sentence alone. */
  function instrument(ctx, m, src, tone, cause) {
    const h = ctx.h;
    const glyph = h('span.' + X + 'hg', { 'data-st': m.st, 'data-tone': tone }, markGlyph(ctx, m.st));
    const head = h('p.' + X + 'head', null, glyph, h('b', null, upper(m.plain)), h('span.' + X + 'soft', null, ' · ' + compareOf(ctx, m)));
    let body = null;
    if (m.id === 'amount' && src && src.list && src.list.length && m.st !== 'passed') {
      const pic = rowsPicture(ctx, src, tone);
      body = [pic, src.said && !pic.far ? h('p.' + X + 'say', null, end(upper(src.said.replace(/ · /, ', ')))) : null];
    }
    else if (m.id === 'classifier' && m.numbers && typeof m.numbers.auc === 'number') body = classifierInstrument(ctx, m, tone);
    else if (m.id === 'forest' && m.numbers && typeof m.numbers.score === 'number') body = forestInstrument(ctx, m, tone);
    else if (m.id === 'shares' && m.numbers && m.numbers.found) body = sharesInstrument(ctx, m, tone, cause);
    else if (m.id === 'pairs' && m.numbers && m.numbers.found) body = pairsInstrument(ctx, m, tone);
    if (!body) {
      const words = m.st === 'none' ? (m.why ? end(upper(m.why)) : 'Not judged on this day.')
        : m.said ? end(upper(m.said)) : end(upper(m.says));
      body = [h('p.' + X + 'say', null, words)];
    }
    return h('div.' + X + 'open', { 'data-check': m.id }, head, body);
  }

  // ------------------------------------------------------------------------------------ the rows' facts ----
  /** The rows of the cause over the days before: a file's from State.file, a watched step's from State.output. */
  function rowsSource(ctx, cause, d) {
    const fmt = ctx.App.fmt;
    if (cause.file && cause.file.past) {
      const f = cause.file, p = f.past;
      const list = (p.list || p.days.map((x, i) => ({ d: x, label: fmt.day(x), rows: p.rows[i] }))).map((x) => ({
        d: x.d, label: x.label, rows: x.rows, state: x.state, word: x.word,
        // the like days are ringed only where they are a few of the 28: where every day is like it, rings say nothing
        like: x.like, band: x.judged || null }));
      const likes = list.filter((x) => x.like).length;
      if (likes > list.length / 2) list.forEach((x) => { x.like = false; });
      const band = p.judged || (f.judged && f.judged.usual) || f.usual || null;
      return { list, rows: f.rows, band, said: f.said, todayLabel: fmt.wd(d), amount: true };
    }
    const o = cause.output;
    if (o && o.past) {
      const found = (o.found || []).find((x) => x.numbers && x.numbers.rows);
      const usual = found ? found.numbers.rows.usual : null;
      return { list: o.past.days.map((x, i) => ({ d: x, label: fmt.day(x), rows: o.past.rows[i] })), rows: o.rows, band: usual, said: null, todayLabel: fmt.wd(d), step: true };
    }
    return null;
  }

  /** The rows in one line, when another check leads: "Rows 8,130 · row count passed" and a word-sized trend. */
  function rowsLine(ctx, src, marks) {
    const h = ctx.h, fmt = ctx.App.fmt;
    if (!src || typeof src.rows !== 'number') return null;
    const vals = src.list.map((x) => x.rows).filter((v) => typeof v === 'number');
    const amount = marks.find((m) => m.id === 'amount');
    let note = '';
    if (vals.length && vals.every((v) => v === vals[0]) && src.rows === vals[0]) note = 'the same every day: steady';
    else if (amount && amount.st !== 'passed') note = amount.word.toLowerCase();
    else if (src.band && !amount) note = src.rows >= src.band[0] && src.rows <= src.band[1] ? 'within ' + fmt.range(Math.round(src.band[0]), Math.round(src.band[1])) : 'outside ' + fmt.range(Math.round(src.band[0]), Math.round(src.band[1]));
    const steady = /steady/.test(note);
    return h('span.' + X + 'rline', { title: src.said ? upper(src.said) : null },
      h('span', null, 'Rows ', h('b.num', null, fmt.n(src.rows))),
      steady || !vals.length ? null : sparkline(ctx, vals, src.rows, 'quiet'),
      note ? h('span.' + X + 'soft', null, note) : null,
      // the row count's own check, passed: its tick, as on the strip
      amount && amount.st === 'passed' && !steady ? h('span.' + X + 'rl-ok', { role: 'img', 'aria-label': 'Row count passed', title: 'Row count passed' }, ctx.Kit.icon('check', { size: 13 })) : null);
  }

  /** Which check speaks for the day: the row count where the picture is the rows and it spoke, else the one whose
   * sentence is the cause's, else the first that stopped the day, else the first unusual. */
  function leadOf(marks, cause) {
    const spoke = marks.filter((m) => m.st === 'held' || m.st === 'unusual');
    if (!spoke.length) return null;
    const rec = cause.record || {};
    const amount = spoke.find((m) => m.id === 'amount');
    if (amount && (!cause.picture || cause.picture.kind === 'usual')) return amount;
    return spoke.find((m) => m.said && rec.said && m.said === rec.said)
      || spoke.find((m) => m.said && rec.human && rec.human.indexOf(m.said) >= 0)
      || spoke.find((m) => m.st === 'held') || spoke[0];
  }

  /** A mark's colour by what it says: rose for what stops the day while it waits now, pale ink once decided, amber for
   * unusual, the data's own colour otherwise. */
  const toneOf = (st, now) => (st === 'held' ? (now ? 'now' : 'ink') : st === 'unusual' ? 'warn' : 'quiet');

  // ----------------------------------------------------------------------------------------------- why ----
  P.why = function (ctx) {
    const h = ctx.h, State = ctx.State, d = ctx.date;
    const cause = ctx.cause;
    if (!cause) return null;
    const isFile = !!cause.file;
    const id = isFile ? cause.file.id : cause.output ? cause.output.id : null;
    if (!id) return null;
    const src = rowsSource(ctx, cause, d);
    const marks = marksOf(State, id, d, src ? src.rows : null, isFile);
    if (!marks || !marks.length) return null;
    const lead = leadOf(marks, cause);
    // the cause's own link, as the page made it (it opens the cause's panel)
    let link = null;
    try { const b = ctx.base(); link = b && b.querySelector ? b.querySelector('.ov-where') : null; } catch (e) { link = null; }
    const wrap = h('div.' + X + 'why', { 'data-try-part': 'why' });
    const draw = function (openId) {
      wrap.textContent = '';
      const open = marks.find((m) => m.id === openId) || lead;
      const rowsLed = open && open.id === 'amount' && open.st !== 'passed';
      const top = h('div.' + X + 'top', null, link, rowsLed ? null : rowsLine(ctx, src, marks));
      const count = countSaid(marks, src ? src.rows : null);
      wrap.appendChild(top);
      wrap.appendChild(strip(ctx, marks, { waitsNow: ctx.waitsNow, open: open ? open.id : null, count, pick: (cid) => {
        draw(cid);
        const b = wrap.querySelector('[data-act="why-check"][data-check="' + cid + '"]');
        if (b) b.focus();
      } }));
      if (open) wrap.appendChild(instrument(ctx, open, src, toneOf(open.st, ctx.waitsNow), cause.record));
    };
    draw(lead ? lead.id : null);
    return wrap;
  };

  // ------------------------------------------------------------------------- checks on an ordinary day ----
  P.extra = function (ctx) {
    const h = ctx.h, State = ctx.State, d = ctx.date;
    if (ctx.cause) return null;
    const files = (State.files ? State.files(d) : []).filter((f) => !f.fixed && !f.awaited);
    if (!files.length) return null;
    // each check the worst over the day's daily files
    const RANK = { held: 0, unusual: 1, passed: 2, none: 3 };
    const byId = {}, order = [];
    let judged = 0;
    files.forEach(function (f) {
      const ms = marksOf(State, f.id, d, f.rows, true) || [];
      if (ms.length) judged += 1;
      ms.forEach(function (m) {
        const was = byId[m.id];
        if (!was) { byId[m.id] = Object.assign({}, m, { files: 1, passedOn: m.st === 'passed' ? 1 : 0 }); order.push(m.id); return; }
        was.files += 1; if (m.st === 'passed') was.passedOn += 1;
        // a check that passed on some files and was not judged on others reads as passed
        if (RANK[m.st] < RANK[was.st] && !(was.st === 'passed' && m.st === 'none')) Object.assign(was, { st: m.st, word: m.word, said: m.said, why: m.why });
        if (was.st === 'none' && m.st === 'passed') Object.assign(was, { st: 'passed', word: m.word, why: null });
      });
    });
    if (!judged) return null;
    const marks = order.map((cid) => byId[cid]);
    marks.forEach((m) => { if (m.st === 'passed' && m.passedOn < m.files) m.word = 'Passed on ' + m.passedOn + ' of ' + m.files + ' files'; });
    const spoke = marks.filter((m) => m.st === 'held' || m.st === 'unusual').length;
    const count = spoke ? countSaid(marks) : ['All judged passed on ' + ctx.App.fmt.plural(judged, 'file')];
    return [h('div.' + X + 'calm-h', null, h('h3.ov-sec-h', null, 'Checks'), h('p.' + X + 'count', null, count.join(' '))),
      h('div.' + X + 'why.' + X + 'calm', null, strip(ctx, marks, { waitsNow: false, count, noCount: true }))];
  };
})(window);
