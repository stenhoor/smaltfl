// why-flip: the Why section as the owner asked for it. (1) The rows of the file, with a switch at the right of the
// Why label, "Over time | Spread": over time, the 28 days before as dots on the band each day was judged by (a band
// that steps where it moved), the selected day at the right in its state's colour with its value, in a lane of its own
// below a drawn break where it is far out, the days that needed a look marked under the plot with the calendar's own
// glyphs, and the days the judge took as like it ringed where that is fewer than all; spread, a histogram of the same
// days on round bin edges with the selected day's range and the day itself. Both drawings in one box, so the switch
// moves nothing. The choice is this viewer's (localStorage, inside try and catch). Default: Over time on every day
// (it answers "since when" and "how far" both; the spread is the second look).
// (2) The checks as a lab report: only the checks that did not pass, a row each, the cause's first; each its glyph,
// its plain name, its word, its own instrument where the record gives one (a share on its usual band; the classifier
// on 0.5 to 1 said as natural frequencies; the forest as a strip of the days before with the day's place), and its
// sentence. Then the learned tests that could not run, said; then one quiet line, "10 more passed", that opens all of
// the file's checks grouped Written rules and Learned tests. Where the cause is a learned test and the rows are
// ordinary, the test's row leads and the rows picture steps back (shorter, after the report).
// An ordinary day (no cause): `extra` gives one line of every check the day's files ran and a word-sized trend of
// their rows. Every number from State: State.file(id, d) (`rows`, `past` with its `list`, `judged`, `checks`,
// `learned`), State.tests(id, d), State.learned(id, d), State.output(id, d), State.day(d) (`events`), State.files(d).
// Hooks: [data-act=why-view] on the switch's options (data-seg=time|spread), [data-act=why-all] on the line that opens
// every check.
(function (root) {
  'use strict';
  const P = root.OverviewParts = root.OverviewParts || {};
  const KEY = 'three-jobs:try:why-flip.view';
  const SVGNS = 'http://www.w3.org/2000/svg';

  // ---------------------------------------------------------------------------------------------- small helpers ----
  const esc = (s) => String(s === null || s === undefined ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const n0 = (x) => Math.round(x).toLocaleString('en-US');
  const pctRange = (a, b) => { const p = pct(a), q = pct(b); return p === q ? (a * 100).toFixed(1) + '–' + (b * 100).toFixed(1) + '%' : p.replace('%', '') + '–' + q; };
  const pct = (x) => { const v = x * 100; return (v < 2 && v > 0 ? v.toFixed(1) : v < 10 ? v.toFixed(1).replace(/\.0$/, '') : Math.round(v)) + '%'; };
  const upper = (s) => (s ? String(s).charAt(0).toUpperCase() + String(s).slice(1) : s);
  const sentence = (s) => { s = upper(String(s || '').trim()); return s && !/[.!?]$/.test(s) ? s + '.' : s; };
  const short = (label) => { const p = String(label || '').split(' '); return p.length === 3 ? p[1] + ' ' + p[2] : label; };   // "Wed Feb 28" -> "Feb 28"
  const wdDay = (label) => { const p = String(label || '').split(' '); return p.length === 3 ? p[0] + ' ' + p[2] : label; };   // "Wed Mar 27" -> "Wed 27"

  function readView() { try { const v = root.localStorage.getItem(KEY); return v === 'spread' || v === 'time' ? v : null; } catch (e) { return null; } }
  function saveView(v) { try { root.localStorage.setItem(KEY, v); } catch (e) { /* storage blocked: the choice lasts this page */ } }

  /** A glyph of the page's icon set as SVG markup, to sit inside a drawing at (x, y). */
  function glyphAt(name, x, y, size, cls) {
    const s = root.icon ? root.icon(name, { size, stroke: 1.5 }) : '';
    return s.replace('<svg ', '<svg x="' + x + '" y="' + y + '" ' + (cls ? 'data-c="' + cls + '" ' : ''));
  }

  /** A nice step for about `want` bins across span. */
  function niceStep(span, want) {
    if (!(span > 0)) return 1;
    const raw = span / want, mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const f = raw / mag;
    const step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * mag;
    return Math.max(step, Number.isInteger(span) || span > 20 ? 1 : step);
  }

  // The state of a check, a day, a thing: its glyph, the role colour it is drawn in, and whether it is rose.
  function look(state, now) {
    if (state === 'held' || state === 'refused') return { glyph: 's-paused', tone: now ? 'bad' : 'ink' };
    if (state === 'unusual') return { glyph: 's-unusual', tone: 'warn' };
    if (state === 'decided') return { glyph: 's-decided', tone: 'ink' };
    if (state === 'notRun' || state === 'notJudged') return { glyph: 's-notjudged', tone: 'muted' };
    if (state === 'passed' || state === 'fine') return { glyph: 's-normal', tone: 'ok' };
    if (state === 'off') return { glyph: 'minus', tone: 'muted' };
    return { glyph: 's-notjudged', tone: 'muted' };
  }

  // ------------------------------------------------------------------------------------------ what is drawn ----

  /**
   * The rows of the subject, from State: the 28 days before (each its rows, state, whether the judge took it as like,
   * the band it was judged by), the selected day, the band it was judged by, and which days were marked by an event.
   */
  function rowsOf(State, file, output, d, dayState) {
    const past = file ? file.past : output ? output.past : null;
    if (!past || !Array.isArray(past.days) || !past.days.length) return null;
    const list = Array.isArray(past.list) ? past.list : past.days.map((x, i) => ({ d: x, rows: past.rows[i], state: 'fine', like: null, judged: null }));
    const value = file ? file.rows : output ? output.rows : null;
    if (typeof value !== 'number') return null;
    // the band the day was judged by: the judge's own where recorded, else the file's usual; an output's from its finding
    let band = null, bandSaid = 'the range it was judged by';
    if (past.judged) band = past.judged;
    else if (file && file.judged && file.judged.usual) band = file.judged.usual;
    else if (file && Array.isArray(file.usual)) { band = file.usual; bandSaid = 'its usual range'; }
    else if (output && output.found && output.found[0] && output.found[0].numbers && output.found[0].numbers.rows) {
      const u = output.found[0].numbers.rows.usual; band = u ? [Math.round(u[0]), Math.round(u[1])] : null; bandSaid = 'the day’s own range';
    }
    const days = list.map(function (x) {
      let ev = false;
      try { const dd = State.day(x.d); ev = !!(dd && dd.events && dd.events.length); } catch (e) { ev = false; }
      return { d: x.d, label: x.label || x.d, rows: x.rows, state: x.state, like: x.like, judged: x.judged || null, event: ev };
    }).filter((x) => typeof x.rows === 'number');
    const likes = days.filter((x) => x.like === true).length;
    return { days, value, band, bandSaid, dayState, ringLike: likes > 0 && likes <= days.length / 2, likeMeans: past.likeMeans || null, perDayBand: days.some((x) => x.judged) };
  }

  /** The SVG of the rows over time, `w` wide and `h` tall. */
  function timeSvg(R, w, h, o) {
    const compact = !!o.compact;
    const vals = R.days.map((x) => x.rows);
    const bandVals = [];
    R.days.forEach((x) => { if (x.judged) bandVals.push(x.judged[0], x.judged[1]); });
    if (R.band) bandVals.push(R.band[0], R.band[1]);
    let lo = Math.min.apply(null, vals.concat(bandVals)), hi = Math.max.apply(null, vals.concat(bandVals));
    const span0 = Math.max(hi - lo, 1);
    // far out: further from the drawn range than the range is tall, three times over: its own lane under a break
    const far = R.value < lo - span0 * 3 || R.value > hi + span0 * 3;
    if (!far) { lo = Math.min(lo, R.value); hi = Math.max(hi, R.value); }
    const pad = Math.max((hi - lo) * 0.12, 0.5);
    lo -= pad; hi += pad;
    const gl = compact ? 4 : 44, gr = compact ? 10 : 70, gt = compact ? 4 : 8;
    const marks = 0;
    const lane = far && !compact ? 18 : far ? 10 : 0;     // the far lane under the break
    const gb = compact ? 4 : far ? 2 : 16;                // the x labels (in the far lane, where there is one)
    const ph = h - gt - gb - marks - lane;                // the plot's own height
    const x0 = gl, x1 = w - gr, n = R.days.length;
    const xs = (i) => x0 + (n <= 1 ? 0 : (i / (n - 1)) * (x1 - x0));
    const xT = w - gr + (compact ? 6 : 18);
    const ys = (v) => gt + ph - ((v - lo) / (hi - lo)) * ph;
    const yLane = gt + ph + lane / 2 + (compact ? 0 : 3);
    let s = '';
    // the band: as each day was judged where recorded (it steps where it moved), the selected day's at its own place
    const step = n > 1 ? (x1 - x0) / (n - 1) : 10;
    if (R.perDayBand) {
      let pts = [], ptsB = [];
      R.days.forEach((x, i) => { const b = x.judged || R.band; if (!b) return; const a = xs(i) - step / 2, c = xs(i) + step / 2; pts.push([a, ys(b[1])], [c, ys(b[1])]); ptsB.unshift([a, ys(b[0])], [c, ys(b[0])]); });
      if (R.band && !far) { pts.push([xT - 6, ys(R.band[1])], [xT + 6, ys(R.band[1])]); ptsB.unshift([xT - 6, ys(R.band[0])], [xT + 6, ys(R.band[0])]); }
      if (pts.length) s += '<path class="wf-band" d="M' + pts.concat(ptsB).map((p) => p[0].toFixed(1) + ',' + Math.max(gt, Math.min(gt + ph, p[1])).toFixed(1)).join('L') + 'Z"/>';
    } else if (R.band) {
      s += '<rect class="wf-band" x="' + (x0 - step / 2).toFixed(1) + '" y="' + ys(R.band[1]).toFixed(1) + '" width="' + (xT + 6 - x0 + step / 2).toFixed(1) + '" height="' + Math.max(1, ys(R.band[0]) - ys(R.band[1])).toFixed(1) + '"/>';
    }
    if (!compact) {
      // y labels: the drawn range's ends, in rows
      const yl = [Math.ceil(lo + pad * 0.5), Math.floor(hi - pad * 0.5)];
      s += '<text class="wf-ax" x="' + (gl - 8) + '" y="' + (ys(yl[1]) + 4).toFixed(1) + '" text-anchor="end">' + n0(yl[1]) + '</text>';
      s += '<text class="wf-ax" x="' + (gl - 8) + '" y="' + (ys(yl[0]) + 4).toFixed(1) + '" text-anchor="end">' + n0(yl[0]) + '</text>';
      s += '<line class="wf-axis" x1="' + (gl - 4) + '" x2="' + (gl - 4) + '" y1="' + gt + '" y2="' + (gt + ph) + '"/>';
    }
    // the line through the days (thin), then the days
    s += '<path class="wf-line" d="M' + R.days.map((x, i) => xs(i).toFixed(1) + ',' + ys(x.rows).toFixed(1)).join('L') + '"/>';
    R.days.forEach(function (x, i) {
      const cx = xs(i).toFixed(1), cy = ys(x.rows).toFixed(1);
      const off = x.state === 'unusual' || x.state === 'held' || x.state === 'decided' || x.state === 'refused';
      if (off && !compact) {
        // a day that needed a look is drawn as the calendar draws it: its glyph in place of its dot
        const g = x.state === 'unusual' ? ['s-unusual', 'warn'] : ['s-decided', 'ink'];
        s += '<g><title>' + esc(x.label + ': ' + n0(x.rows) + ' rows, ' + (x.state === 'unusual' ? 'unusual' : 'decided')) + '</title><circle class="wf-glyph-bg" cx="' + cx + '" cy="' + cy + '" r="7"/>' + glyphAt(g[0], xs(i) - 6, ys(x.rows) - 6, 12, g[1]) + '</g>';
      } else {
        s += '<circle class="wf-dot' + (off ? ' wf-dot-off' : '') + '" data-s="' + esc(x.state) + '" cx="' + cx + '" cy="' + cy + '" r="' + (compact ? 1.6 : 2.4) + '"><title>' + esc(x.label + ': ' + n0(x.rows) + ' rows') + '</title></circle>';
      }
      if (R.ringLike && x.like && !compact) s += '<circle class="wf-like" cx="' + cx + '" cy="' + cy + '" r="5"/>';
      if (!compact && x.event) s += '<g><title>' + esc(x.label + ': something was going on') + '</title>' + glyphAt('flag', xs(i) - 5, Math.max(0, ys(x.rows) - 19), 10, 'ink') + '</g>';
    });
    // the break, the far lane
    if (far) {
      // the scale is broken: a zigzag across the axis, a dotted rule across the plot, the far value in the lane below
      const yb = gt + ph + (compact ? 2 : 3);
      s += '<path class="wf-break" d="M' + (compact ? 0 : gl - 10) + ',' + (yb + 1.5) + ' l3,-3 l3,3 l3,-3 l3,3"/>';
      s += '<line class="wf-breakline" x1="' + ((compact ? 0 : gl - 10) + 16) + '" x2="' + (w - (compact ? 2 : 4)) + '" y1="' + (yb).toFixed(1) + '" y2="' + yb.toFixed(1) + '"/>';
    }
    // the selected day
    const ty = far ? yLane : ys(R.value);
    const tone = look(R.dayState.state, R.dayState.now).tone;
    if (R.band && far && !compact) { /* its band is drawn with the days above the break */ }
    s += '<line class="wf-today-rule" x1="' + xT + '" x2="' + xT + '" y1="' + gt + '" y2="' + (gt + ph + lane) + '"/>';
    s += '<circle class="wf-today" data-c="' + tone + '" cx="' + xT + '" cy="' + ty.toFixed(1) + '" r="' + (compact ? 3 : 4.5) + '"/>';
    if (!compact) {
      s += '<text class="wf-val" data-c="' + tone + '" x="' + (xT + 9) + '" y="' + (ty + 4).toFixed(1) + '">' + n0(R.value) + (far && String(n0(R.value)).length < 3 ? ' rows' : '') + '</text>';
      // x labels: the first day, and the selected day under its own mark
      const yx = far ? yLane + 4 : h - 4;
      s += '<text class="wf-ax" x="' + x0 + '" y="' + yx + '">' + esc(short(R.days[0].label)) + '</text>';
      s += far ? '<text class="wf-ax wf-ax-today" x="' + (xT - 9) + '" y="' + yx + '" text-anchor="end">' + esc(wdDay(R.dayState.label)) + '</text>'
        : '<text class="wf-ax wf-ax-today" x="' + (xT + 2) + '" y="' + yx + '" text-anchor="middle">' + esc(wdDay(R.dayState.label)) + '</text>';
    }
    return '<svg class="wf-svg" xmlns="' + SVGNS + '" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(o.label) + '">' + s + '</svg>';
  }

  /** The SVG of the rows' spread: a histogram of the 28 days on round edges, the band, the selected day. */
  function spreadSvg(R, w, h, o) {
    const compact = !!o.compact;
    const vals = R.days.map((x) => x.rows);
    let vmin = Math.min.apply(null, vals), vmax = Math.max.apply(null, vals);
    if (R.band) { vmin = Math.min(vmin, R.band[0]); vmax = Math.max(vmax, R.band[1]); }
    const span0 = Math.max(vmax - vmin, 1);
    const far = R.value < vmin - span0 * 3 || R.value > vmax + span0 * 3;
    if (!far) { vmin = Math.min(vmin, R.value); vmax = Math.max(vmax, R.value); }
    const integer = vals.every((v) => Number.isInteger(v));
    let stepB = niceStep(vmax - vmin, compact ? 8 : 9);
    if (integer) stepB = Math.max(1, Math.round(stepB));
    const start = Math.floor(vmin / stepB) * stepB;
    let end = Math.floor(vmax / stepB) * stepB + stepB;
    const bins = [];
    for (let b = start; b < end - 1e-9; b += stepB) bins.push({ lo: b, hi: b + stepB, n: 0 });
    vals.forEach((v) => { const k = Math.min(bins.length - 1, Math.max(0, Math.floor((v - start) / stepB))); bins[k].n++; });
    const most = Math.max.apply(null, bins.map((b) => b.n));
    const gl = far ? (compact ? 26 : 58) : (compact ? 4 : 10), gr = compact ? 4 : 10, gt = compact ? 2 : 16, gb = compact ? 2 : 20;
    const ph = h - gt - gb;
    const xv = (v) => gl + ((v - start) / (end - start)) * (w - gl - gr);
    const yc = (c) => gt + ph - (c / Math.max(most, 1)) * ph;
    let s = '';
    if (R.band) s += '<rect class="wf-band" x="' + xv(Math.max(start, R.band[0])).toFixed(1) + '" y="' + gt + '" width="' + Math.max(1, xv(Math.min(end, R.band[1] + (integer ? stepB : 0))) - xv(Math.max(start, R.band[0]))).toFixed(1) + '" height="' + ph + '"/>';
    bins.forEach(function (b) {
      const x = xv(b.lo) + 1, bw = Math.max(1, xv(b.hi) - xv(b.lo) - 2);
      if (b.n) s += '<rect class="wf-bar" x="' + x.toFixed(1) + '" y="' + yc(b.n).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + (gt + ph - yc(b.n)).toFixed(1) + '" rx="1.5"><title>' + esc((integer && stepB === 1 ? n0(b.lo) : n0(b.lo) + '–' + n0(b.hi - (integer ? 1 : 0))) + ' rows: ' + b.n + (b.n === 1 ? ' day' : ' days')) + '</title></rect>';
    });
    s += '<line class="wf-axis" x1="' + gl + '" x2="' + (w - gr) + '" y1="' + (gt + ph + 0.5) + '" y2="' + (gt + ph + 0.5) + '"/>';
    if (!compact) {
      // the tallest bar's count, the bins' edges (a few), in rows
      const top = bins.find((b) => b.n === most);
      s += '<text class="wf-ax" x="' + (xv(top.lo) + (xv(top.hi) - xv(top.lo)) / 2).toFixed(1) + '" y="' + (yc(most) - 4).toFixed(1) + '" text-anchor="middle">' + most + (most === 1 ? ' day' : ' days') + '</text>';
      const every = Math.max(1, Math.ceil(bins.length / 5));
      bins.forEach((b, i) => {
        if (i % every) return;
        const at = integer && stepB === 1 ? xv(b.lo) + (xv(b.hi) - xv(b.lo)) / 2 : xv(b.lo);
        s += '<text class="wf-ax" x="' + at.toFixed(1) + '" y="' + (h - 4) + '" text-anchor="middle">' + n0(b.lo) + '</text>';
      });
    }
    const tone = look(R.dayState.state, R.dayState.now).tone;
    if (far) {
      const xd = compact ? 8 : 14, yb = gt + ph;
      s += '<circle class="wf-today" data-c="' + tone + '" cx="' + xd + '" cy="' + (yb - (compact ? 3 : 4)) + '" r="' + (compact ? 3 : 4.5) + '"/>';
      s += '<path class="wf-break" d="M' + (gl - 18) + ',' + (yb + 2) + ' l3,-6 m4,6 l3,-6"/>';
      if (!compact) s += '<text class="wf-val" data-c="' + tone + '" x="' + (xd - 4) + '" y="' + (yb - 14) + '">' + n0(R.value) + '</text>';
    } else {
      const xd = xv(integer && stepB === 1 ? R.value + 0.5 : R.value);
      s += '<line class="wf-today-line" data-c="' + tone + '" x1="' + xd.toFixed(1) + '" x2="' + xd.toFixed(1) + '" y1="' + (gt - (compact ? 0 : 2)) + '" y2="' + (gt + ph) + '"/>';
      s += '<circle class="wf-today" data-c="' + tone + '" cx="' + xd.toFixed(1) + '" cy="' + (gt + ph) + '" r="' + (compact ? 2.5 : 3.5) + '"/>';
      if (!compact) {
        const right = xd > w * 0.7;
        s += '<text class="wf-val" data-c="' + tone + '" x="' + (xd + (right ? -6 : 6)).toFixed(1) + '" y="' + (gt + 8) + '" text-anchor="' + (right ? 'end' : 'start') + '">' + n0(R.value) + '</text>';
      }
    }
    return '<svg class="wf-svg" xmlns="' + SVGNS + '" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(o.label) + '">' + s + '</svg>';
  }

  /** A drawing drawn at its box's own width (no stretching), again whenever that width changes. */
  function liveBox(h, draw, height) {
    const box = h('div.wf-inst-box', { style: { height: height + 'px' } });
    let lastW = 0;
    const paint = () => { const w = Math.floor(box.clientWidth || 0); if (!w || w === lastW) return; lastW = w; box.innerHTML = draw(w); };
    box.innerHTML = draw(300);
    (root.requestAnimationFrame || ((f) => setTimeout(f, 0)))(paint);
    if (root.ResizeObserver) { try { new root.ResizeObserver(paint).observe(box); } catch (e) { /* drawn once */ } }
    return box;
  }

  /** The rows picture: a box that holds either drawing at the same size, redrawn when its width changes. */
  function rowsBox(h, R, view, o) {
    const box = h('div.wf-pic', { 'data-compact': o.compact ? '' : null, style: { height: o.height + 'px' } });
    let lastW = 0;
    const label = o.label;
    function draw() {
      const w = Math.floor(box.clientWidth || o.width || 414);
      if (w === lastW && box.firstChild) return;
      lastW = w;
      box.innerHTML = view.v === 'spread' ? spreadSvg(R, w, o.height, { compact: o.compact, label: label.spread }) : timeSvg(R, w, o.height, { compact: o.compact, label: label.time });
    }
    box.redraw = function () { lastW = 0; draw(); };
    box.innerHTML = view.v === 'spread' ? spreadSvg(R, o.width || 414, o.height, { compact: o.compact, label: label.spread }) : timeSvg(R, o.width || 414, o.height, { compact: o.compact, label: label.time });
    lastW = 0;
    const later = root.requestAnimationFrame || ((f) => setTimeout(f, 0));
    later(draw);
    if (root.ResizeObserver) { try { new root.ResizeObserver(() => draw()).observe(box); } catch (e) { /* no observer: drawn once */ } }
    return box;
  }

  /** One sentence from the record under the rows: how far, and whether it has happened before. */
  function rowsSaid(R, file, o) {
    const before = R.days.filter((x) => x.state === 'unusual' || x.state === 'held' || x.state === 'decided' || x.state === 'refused');
    let lead = file && file.said ? file.said.replace(/ · /, ', ') : n0(R.value) + ' rows';
    if (o.compact) lead = file && file.said ? 'Rows ' + lead.replace(/ rows,/, ',') : 'Rows ' + n0(R.value);
    let tail;
    if (!before.length) tail = 'no day before it needed a look';
    else if (before.length === 1) tail = 'needed a look once before, ' + short(before[0].label);
    else tail = 'needed a look on ' + before.length + ' days before';
    return sentence(lead + (o.compact ? '' : '; ' + tail));
  }

  // ------------------------------------------------------------------------------------------ the instruments ----

  /** A share on its own usual band: the axis zoomed to them, the band, the dot, its value. */
  function shareTrack(x, tone, w) {
    const h = 18;
    let lo = Math.min(x.share, x.usual[0]), hi = Math.max(x.share, x.usual[1]);
    const pad = Math.max((hi - lo) * 0.18, 0.005);
    lo = Math.max(0, lo - pad); hi = Math.min(1, hi + pad);
    const xv = (v) => 4 + ((v - lo) / (hi - lo)) * (w - 8);
    let s = '<line class="wf-track" x1="4" x2="' + (w - 4) + '" y1="9" y2="9"/>';
    s += '<rect class="wf-band-strong" x="' + xv(x.usual[0]).toFixed(1) + '" y="3" width="' + Math.max(2, xv(x.usual[1]) - xv(x.usual[0])).toFixed(1) + '" height="12" rx="2"/>';
    s += '<line class="wf-miss" data-c="' + tone + '" x1="' + xv(x.share).toFixed(1) + '" x2="' + xv(x.share < x.usual[0] ? x.usual[0] : x.usual[1]).toFixed(1) + '" y1="9" y2="9"/>';
    s += '<circle class="wf-today" data-c="' + tone + '" cx="' + xv(x.share).toFixed(1) + '" cy="9" r="4.5"/>';
    return '<svg class="wf-svg wf-inst" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" aria-label="' + esc(pct(x.share) + ' against a usual ' + pct(x.usual[0]) + ' to ' + pct(x.usual[1])) + '">' + s + '</svg>';
  }
  /** The classifier on its true scale: 0.5 cannot tell, 1 tells every pair. */
  function aucTrack(c, tone, w) {
    const h = 18;
    const xv = (v) => 4 + ((v - 0.5) / 0.5) * (w - 8);
    let s = '<line class="wf-track" x1="4" x2="' + (w - 4) + '" y1="9" y2="9"/>';
    s += '<line class="wf-tick" x1="4" x2="4" y1="3" y2="15"/><line class="wf-tick" x1="' + (w - 4) + '" x2="' + (w - 4) + '" y1="3" y2="15"/>';
    s += '<line class="wf-miss" data-c="' + tone + '" x1="4" x2="' + xv(c.auc).toFixed(1) + '" y1="9" y2="9"/>';
    s += '<circle class="wf-today" data-c="' + tone + '" cx="' + xv(c.auc).toFixed(1) + '" cy="9" r="4.5"/>';
    return '<svg class="wf-svg wf-inst" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" aria-label="' + esc('Picks today’s row ' + Math.round(c.auc * 100) + ' times in 100; a coin 50') + '">' + s + '</svg>';
  }
  /** The forest: the days before as ticks on its score, where it speaks, the selected day. */
  function forestTrack(f, tone, w) {
    const h = 18;
    const all = (f.scores || []).concat([f.score, f.cut]);
    let lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
    const pad = (hi - lo) * 0.06 || 0.01; lo -= pad; hi += pad;
    const xv = (v) => 4 + ((v - lo) / (hi - lo)) * (w - 8);
    let s = '<line class="wf-track" x1="4" x2="' + (w - 4) + '" y1="16.5" y2="16.5"/>';
    // the days before, counted at the record's own precision: a bar a value, as tall as the days that had it
    const at = {};
    (f.scores || []).forEach((v) => { const k = Math.round(v * 100); at[k] = (at[k] || 0) + 1; });
    const most = Math.max.apply(null, Object.keys(at).map((k) => at[k]).concat(1));
    const bw = Math.max(2, ((w - 8) / ((hi - lo) * 100)) - 1);
    Object.keys(at).forEach((k) => { const bh = Math.max(1.5, (at[k] / most) * 15); s += '<rect class="wf-pastbar" x="' + (xv(k / 100) - bw / 2).toFixed(1) + '" y="' + (16 - bh).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) + '"/>'; });
    s += '<line class="wf-cut" x1="' + xv(f.cut).toFixed(1) + '" x2="' + xv(f.cut).toFixed(1) + '" y1="0" y2="18"/>';
    s += '<circle class="wf-today" data-c="' + tone + '" cx="' + xv(f.score).toFixed(1) + '" cy="12" r="4.5"/>';
    return '<svg class="wf-svg wf-inst" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" aria-label="' + esc('The day among ' + f.days + ' days before') + '">' + s + '</svg>';
  }

  /** What a check's row draws and says, from its numbers in the record; null parts are left out. */
  function readCheck(c, tone, file, lead) {
    const nums = c.numbers;
    let inst = null, ends = null, said = c.said ? sentence(c.said) : null, more = null;
    if (c.id === 'classifier' && nums && typeof nums.auc === 'number') {
      inst = (w) => aucTrack(nums, tone, w);
      ends = ['0.5 cannot tell', '1 every time'];
      said = 'Shown one of today’s rows and one from ' + (nums.days === 1 ? 'the day' : 'the ' + nums.days + ' days') + ' like it, it picks today’s ' + Math.round(nums.auc * 100) + ' times in 100; a coin: 50.';
      if (nums.columns && nums.columns.length) more = 'Told apart most by ' + nums.columns.slice(0, 2).map((x) => x.title).join(' and ') + '.';
    } else if (c.id === 'forest' && nums && typeof nums.score === 'number' && nums.scores) {
      inst = (w) => forestTrack(nums, tone, w);
      ends = ['like the days before', 'unlike them'];
      said = nums.higher === 0 ? 'More unusual than all ' + nums.days + ' days before.' : nums.higher + ' of the ' + nums.days + ' days before were more unusual.';
      if (c.said && /: /.test(c.said)) more = 'Set apart by ' + c.said.split(': ').slice(1).join(': ') + '.';
    } else if (c.id === 'shares' && nums && nums.found && nums.found.length) {
      const list = nums.found.filter((x) => typeof x.share === 'number' && x.usual);
      const pf = c.prefer, isPref = (y) => !!pf && y.column === pf.column && String(y.value).toLowerCase() === String(pf.value).toLowerCase();
      // the value the day's own finding names first; else the one furthest from its usual
      const x = list.slice().sort((a, b) => isPref(b) - isPref(a) || (b.was === 'alert') - (a.was === 'alert') || Math.abs(b.share - b.expected) - Math.abs(a.share - a.expected))[0];
      if (x) {
        inst = (w) => shareTrack(x, tone, w);
        ends = null;
        said = sentence((x.label && x.label !== x.value ? x.label : (x.title || x.column) + ' ' + x.value) + ': ' + pct(x.share) + ' of rows, usually ' + pctRange(x.usual[0], x.usual[1])) + (list.length > 1 ? ' +' + (list.length - 1) + ' more' : '');
      }
    } else if (c.id === 'pairs' && nums && nums.found && nums.found.length) {
      const x = nums.found[0];
      said = sentence(lead ? x.detail || x.said : x.said);
    } else if (c.id === 'amount' && c.rowsSaid) {
      said = sentence(c.rowsSaid);
    } else if (lead && (c.detail || (c.evidence && c.evidence[0] && c.evidence[0].detail))) {
      const det = c.detail || c.evidence[0].detail;
      said = sentence(c.said) + ' ' + sentence(det);
    }
    if (c.why && c.kind === 'learned' && c.state !== 'passed') more = sentence(c.why);
    if (c.moved && typeof c.moved.share === 'number') more = 'Moved ' + pct(c.moved.share) + ' of rows (' + n0(c.moved.n) + ' of ' + n0(c.moved.of) + '); it holds from ' + pct(c.moved.at) + '.';
    else if (c.moved && c.why) more = sentence(c.why);
    return { inst, ends, said, more };
  }

  // --------------------------------------------------------------------------------------------- the report ----

  /** The checks of the subject on the day, each with what the record says of it; `notRun` where it could not judge. */
  function checksOf(State, file, output, d) {
    let list;
    if (file) {
      const tests = State.tests(file.id, d) || [];
      const fc = file.checks || [];
      const learned = file.learned || [];
      list = tests.filter((t) => t.mode !== 'off').map(function (t) {
        const own = fc.find((x) => x.id === t.id) || {};
        const l = learned.find((x) => x.id === t.id) || {};
        const why = l.why || null;
        const state = (t.state === 'passed' && why) ? 'notRun' : t.state;
        return Object.assign({}, t, { state, why, detail: l.detail || null, evidence: own.evidence || [], moved: ((own.evidence || []).find((e) => e.moved) || {}).moved || null, whyHeld: own.why || null });
      });
    } else if (output) {
      const learned = State.learned(output.id, d) || [];
      list = learned.filter((t) => t.mode !== 'off').map((t) => Object.assign({}, t, { state: t.state === 'passed' && t.why ? 'notRun' : t.state }));
    } else list = [];
    return list;
  }

  function checkRow(h, c, now, lead, file) {
    const lk = look(c.state, now);
    const r = readCheck(Object.assign({}, c, { why: c.whyHeld || c.why }), lk.tone, file, lead);
    const head = h('div.wf-row-h', null,
      h('span.wf-g', { 'data-c': lk.tone, html: root.icon(lk.glyph, { size: 14 }) }),
      h('b.wf-name', null, upper(c.plain)),
      h('span.wf-word', { 'data-c': lk.tone }, c.word));
    const inst = r.inst ? h('div.wf-inst-wrap', null, liveBox(h, r.inst, 18),
      r.ends ? h('div.wf-ends', null, h('span', null, r.ends[0]), h('span', null, r.ends[1])) : null) : null;
    return h('div.wf-row', { 'data-lead': lead && c.kind === 'learned' ? '' : null, 'data-check': c.id },
      head, inst,
      r.said ? h('p.wf-said', null, r.said) : null,
      r.more && lead ? h('p.wf-more', null, r.more) : null);
  }

  /** Every check in one list, grouped: what the line "N more passed" opens. */
  function allChecks(h, list, now) {
    const group = (kind, title) => {
      const own = list.filter((c) => c.kind === kind);
      if (!own.length) return null;
      return h('div.wf-group', null, h('p.wf-group-h', null, title + ' · ' + own.length),
        h('ul.wf-all', null, own.map(function (c) {
          const lk = look(c.state, now);
          return h('li', null, h('span.wf-g', { 'data-c': lk.tone, html: root.icon(lk.glyph, { size: 12 }) }),
            h('span.wf-all-n', null, upper(c.plain)),
            h('span.wf-all-w', { 'data-c': lk.tone }, c.state === 'notRun' ? 'Could not run' : c.word),
            c.state === 'notRun' && c.why ? h('span.wf-all-why', null, sentence(c.why)) : null);
        })));
    };
    return h('div.wf-allbox', null, group('written', 'Written rules'), group('learned', 'Learned tests'));
  }

  /** The line that opens every check, and what it opens. */
  function moreLine(h, list, shown, now, cannot) {
    const rest = list.filter((c) => shown.indexOf(c) < 0);
    const passed = rest.filter((c) => c.state === 'passed').length;
    const notRun = rest.filter((c) => c.state === 'notRun');
    if (!rest.length) return null;
    // a learned test that could not run for a reason of the day is said here, by its reason; the hours test, which
    // never has a time of day to judge in these files, is counted with them
    const why = cannot && cannot.length ? (cannot.length === 1 ? '1 learned test' : cannot.length + ' learned tests') + ' could not run: ' + String(cannot[0].why).replace(/^the day has /, '') : null;
    const others = notRun.length - (cannot ? cannot.length : 0);
    const words = (passed ? passed + ' more passed' : '') + (why ? (passed ? ' · ' : '') + why : !passed && others ? others + ' had nothing to judge' : '');
    const body = allChecks(h, list, now);
    body.hidden = true;
    const btn = h('button.wf-moreline', { type: 'button', 'data-act': 'why-all', 'aria-expanded': 'false' },
      h('span.wf-g', { 'data-c': 'ok', html: root.icon('s-normal', { size: 12 }) }), h('span', null, words), h('span.wf-chev', { html: root.icon('chevron-down', { size: 14 }) }));
    btn.addEventListener('click', function () {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      body.hidden = !open;
    });
    return [btn, body];
  }

  // ------------------------------------------------------------------------------------------------ the part ----

  P.why = function (ctx) {
    const h = ctx.h, State = ctx.State, Kit = ctx.Kit;
    const cause = ctx.cause;
    if (!cause) return null;
    const file = cause.file, output = cause.output;
    if (!file && !output) return null;
    const d = ctx.date, now = !!ctx.waitsNow;
    const base = ctx.base();
    const where = base.querySelector ? base.querySelector('.ov-where') : null;
    const sent = base.querySelector ? base.querySelector('.ov-note-line') : null;

    const list = checksOf(State, file, output, d);
    const off = list.filter((c) => c.state === 'held' || c.state === 'unusual' || c.state === 'refused');
    const causeChecks = (cause.record && file && file.found && file.found[0] && file.found[0].checks) || (output && output.found && output.found[0] && output.found[0].checks) || [];
    off.sort((a, b) => (causeChecks.indexOf(b.id) >= 0) - (causeChecks.indexOf(a.id) >= 0) || (b.state === 'held') - (a.state === 'held'));
    const found0 = (file && file.found && file.found[0]) || (output && output.found && output.found[0]) || null;
    const fc = found0 && found0.numbers && found0.numbers.cause;
    const fp = found0 && found0.numbers && found0.numbers.part;
    if (fc && fc.columns && fc.values) off.forEach((c) => { if (c.id === fc.check) c.prefer = { column: fc.columns[0], value: fc.values[0] }; });
    else if (fp && fp.column) off.forEach((c) => { if (c.id === 'shares') c.prefer = { column: fp.column, value: fp.value }; });
    // the check the day's own finding is about leads (its value named first by the record)
    off.sort((a, b) => (!!b.prefer) - (!!a.prefer));
    const amount = list.find((c) => c.id === 'amount');
    const leadCheck = off[0] || null;
    const learnedLead = !!(leadCheck && leadCheck.kind === 'learned' && (!amount || amount.state === 'passed' || amount.state === 'notRun'));
    // the learned tests that could not run on this day for a reason of the day (the hours test never has a time to judge)
    const cannot = list.filter((c) => c.state === 'notRun' && c.kind === 'learned' && !/time of day/.test(c.why || ''));

    const dayState = { state: file ? (file.state === 'held' && !now ? 'decided' : file.state) : (output && output.state) || 'unusual', now, label: (ctx.day && ctx.day.label) || d };
    if (dayState.state === 'fine') dayState.state = 'passed';
    const R = rowsOf(State, file, output, d, dayState);

    // the switch, at the right of the Why label
    const view = { v: readView() || 'time' };
    const pics = [];
    const seg = Kit.segmented({ options: [{ id: 'time', label: 'Over time' }, { id: 'spread', label: 'Spread' }], value: view.v, size: 'sm', label: 'Rows as',
      onChange: function (v) { view.v = v; saveView(v); pics.forEach((p) => p.redraw()); } });
    seg.classList.add('wf-seg');
    Array.prototype.forEach.call(seg.querySelectorAll('button'), (b) => b.setAttribute('data-act', 'why-view'));

    const labels = { time: (cause.record.name || '') + ': rows on each of the ' + (R ? R.days.length : 0) + ' days before and on ' + dayState.label,
      spread: (cause.record.name || '') + ': how many of the ' + (R ? R.days.length : 0) + ' days before had each count of rows, and ' + dayState.label };

    const rowsBlock = function (compact, back) {
      if (!R) return null;
      const pic = rowsBox(h, R, view, { height: compact ? 34 : back ? 64 : 84, compact, label: labels, width: 414 });
      pics.push(pic);
      const said = compact || back || !amountOff ? h('p.wf-rows-said' + (compact ? '.wf-rows-said-c' : ''), null, rowsSaid(R, file, { compact: compact || back })) : null;
      if (compact) return h('div.wf-rows.wf-rows-c', null, said, pic);
      const key = R.ringLike ? h('p.wf-key', { title: R.likeMeans || null }, h('span.wf-ring', { 'aria-hidden': 'true' }), 'a day the judge took as like it') : null;
      return h('div.wf-rows' + (back ? '.wf-rows-back' : ''), null, back ? said : null, pic, back ? null : said, back ? null : key);
    };

    const amountOff = off.find((c) => c.id === 'amount');
    if (amountOff && file && file.said) amountOff.rowsSaid = file.said.replace(/ · /, ', ');
    const shown = [];
    const rows = off.map((c, i) => { shown.push(c); return checkRow(h, c, now, i === 0 && learnedLead, file); });
    const more = moreLine(h, list, shown, now, cannot);
    const report = h('div.wf-report', null, rows, more);

    const top = h('div.wf-top', null, where, seg);
    return h('div.wf', { 'data-lead': learnedLead ? 'learned' : 'rows' },
      top, sent,
      learnedLead ? [report, rowsBlock(true), rowsBlock(false, true)] : [rowsBlock(false), report]);
  };

  // ------------------------------------------------------------------------------------- an ordinary day: extra ----

  P.extra = function (ctx) {
    if (ctx.cause) return null;
    const h = ctx.h, State = ctx.State, d = ctx.date;
    const day = ctx.day;
    if (!day || day.toCome || day.noData) return null;
    let files = [];
    try { files = State.files(d) || []; } catch (e) { return null; }
    let w = 0, l = 0, passed = 0, cannot = 0, ran = 0, off = 0, judgedFiles = 0;
    const totals = {}, counts = {}; let today = 0, have = 0;
    files.forEach(function (f) {
      let ts = null, ff = null;
      try { ts = State.tests(f.id, d); ff = State.file(f.id, d); } catch (e) { ts = null; }
      if (!ts || !ff || typeof ff.rows !== 'number') return;
      judgedFiles++;
      const learned = ff.learned || [];
      ts.filter((t) => t.mode !== 'off').forEach(function (t) {
        if (t.state === 'notArrived') return;
        ran++;
        const lw = learned.find((x) => x.id === t.id);
        if (t.state === 'passed' && lw && lw.why) { cannot++; return; }
        if (t.state === 'passed') { passed++; if (t.kind === 'learned') l++; else w++; } else off++;
      });
      today += ff.rows; have++;
      (ff.past && ff.past.days || []).forEach((x, i) => { const v = ff.past.rows[i]; if (typeof v === 'number') { totals[x] = (totals[x] || 0) + v; counts[x] = (counts[x] || 0) + 1; } });
    });
    if (!ran || off) return null;
    // only the days every file has a count for: a sum with a file missing would draw a dip that is no data
    const keys = Object.keys(totals).filter((k) => counts[k] === have).sort().slice(-28);
    const series = keys.map((k) => totals[k]);
    const lo = Math.min.apply(null, series.concat(today)), hi = Math.max.apply(null, series.concat(today));
    const within = series.length && today >= Math.min.apply(null, series) && today <= Math.max.apply(null, series);
    const W = 96, H = 18, pad = 2;
    const xs = (i) => pad + (i / Math.max(1, series.length)) * (W - pad * 2 - 6);
    const ys = (v) => H - pad - ((v - lo) / Math.max(1, hi - lo)) * (H - pad * 2);
    const spark = series.length ? '<svg class="wf-svg wf-spark" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true"><path class="wf-line wf-line-s" d="M' + series.map((v, i) => xs(i).toFixed(1) + ',' + ys(v).toFixed(1)).join('L') + '"/><circle class="wf-today" data-c="ok" cx="' + (W - pad - 3) + '" cy="' + ys(today).toFixed(1) + '" r="2.5"/></svg>' : '';
    return h('div.wf-ord', null,
      h('h3.ov-sec-h', null, 'Checks'),
      h('p.wf-ord-line', null, h('span.wf-g', { 'data-c': 'ok', html: root.icon('s-normal', { size: 14 }) }),
        h('span', { title: cannot ? cannot + ' learned tests had nothing to judge (the files have no time of day)' : null }, h('b', null, passed + ' checks passed'), ' on ' + judgedFiles + ' files: ' + w + ' written rules, ' + l + ' learned tests.')),
      h('p.wf-ord-rows', { title: 'Rows of all ' + judgedFiles + ' files together, on each of the ' + series.length + ' days before and today' }, h('span.wf-ord-l', null, 'Rows'), h('span.num', null, n0(today)), h('span.wf-spark-box', { html: spark }),
        h('span.wf-ord-s', null, series.length ? (within ? 'within the last ' + series.length + ' days' : today > Math.max.apply(null, series) ? 'above the last ' + series.length + ' days' : 'below the last ' + series.length + ' days') : '')));
  };
})(window);
