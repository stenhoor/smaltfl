/*
 * ev-tiles: the open file's column in the expanded day as a grid of tiles, a small picture a check.
 *
 * Each check of the file is a tile: its glyph and short name, a micro-picture of its own kind drawn from the record's
 * numbers, and one number. The checks that spoke come first, twice as wide, outlined in their state's colour; then the
 * rest by how much of their room toward speaking the day used (State.room), then the checks the record has a figure for
 * but no room, then the checks it has no figure for as small chips (a glyph and a name), then the checks that had
 * nothing to judge as one quiet line. A check that is off is not drawn.
 *
 * The micro-pictures, by check (every number from State; nothing typed in):
 *   Rows        the 28 days before as a line, the usual as a soft band, the day a ring at the end
 *   Columns     the file's columns as that many ticks, a key column taller
 *   Fresh       the export time as a dot on a line from midnight to midnight
 *   Scope       in scope (the list it is checked against) and here, as two bars
 *   Values      the closest written band: the share a dot on its band, the limit a line
 *   Whole day   the score as a meter from its middle to its cut
 *   Told apart  how sure the test is as a meter from a coin toss to its line
 *   Shares, Pairs on a day they spoke: the values that moved (shares), the pair against what was predicted (pairs)
 * Where Why beside it already draws a check's picture for this file, the tile does not draw it again: it keeps its
 * number, an arrow toward Why, and (for shares) the values that moved as words with arrows.
 *
 * Under the grid: the file's coded columns as stacked bars of today's shares over the usual's, its first rows (closed,
 * where the data carries them), its month as a strip, and what the file is (closed).
 *
 * A tile is button[data-act=check][data-check][data-state][aria-expanded]; pressed, its detail opens in place under
 * its row: the picture larger with its numbers, and at most four short lines from the record.
 */
(function (root) {
  'use strict';
  const P = root.OverviewParts = root.OverviewParts || {};
  const X = 'evt';
  const known = (x) => x !== null && x !== undefined && !Number.isNaN(x);
  const MINUS = '−';

  // the checks whose picture Why draws, by the kind of picture: a tile for them would repeat it
  const WHY_DRAWS = { shares: true, forest: true, pairs: true };

  function tone(t, file) {
    if (t.state === 'held') return file.tone === 'bad' ? 'bad' : 'ink';
    if (t.state === 'unusual') return 'warn';
    return '';
  }
  function glyphOf(t, Kit) {
    const name = t.state === 'held' ? 's-paused' : t.state === 'unusual' ? 's-unusual' : t.state === 'notJudged' ? 's-notjudged' : 's-normal';
    return Kit.icon(name, { size: 14 });
  }
  /** A share's move past its usual band in points, signed: "−30". */
  const signedPts = (g) => (g.share < g.expected ? MINUS : '+') + Math.round(Math.abs(g.by || 0) * 100);
  const minutes = (hhmm) => { const m = /^(\d\d):(\d\d)/.exec(hhmm || ''); return m ? +m[1] * 60 + +m[2] : null; };

  /** A picture drawn at its element's own width, once it has one, and again only if that width changes. */
  function sized(h, cls, height, draw) {
    const el = h('div.' + X + '-pic' + (cls ? '.' + cls : ''), { style: { height: height + 'px' }, 'aria-hidden': 'true' });
    let w = 0;
    const go = () => {
      const nw = Math.floor(el.clientWidth);
      if (!nw || nw === w) return;
      w = nw;
      el.replaceChildren(draw(nw, height));
    };
    if (root.ResizeObserver) new root.ResizeObserver(go).observe(el);
    root.requestAnimationFrame(function tick() { if (el.isConnected) go(); else root.requestAnimationFrame(tick); });
    return el;
  }

  // ------------------------------------------------------------------------------------------- the pictures ----
  // Each takes (S, w, H, big): S makes SVG elements (App.svg). Classes are styled in try.css by role, never a colour.
  function frame(S, w, H, kids) { return S('svg', { width: w, height: H, viewBox: '0 0 ' + w + ' ' + H }, kids); }
  const tx = (S, x, y, str, anchor, cls) => S('text', { x, y, 'text-anchor': anchor || 'start', class: X + '-tx' + (cls ? ' ' + cls : '') }, str);

  /** Rows: the 28 days before and the day, the usual as a band. A day far outside sits at the edge past a break. */
  function rowsLine(S, f, fmt) {
    return function (w, H, big) {
      const past = (f.past && f.past.rows || []).filter(known);
      if (!past.length || !known(f.rows)) return frame(S, w, H, []);
      const lo0 = Math.min.apply(null, past.concat(f.usual ? [f.usual[0]] : [])), hi0 = Math.max.apply(null, past.concat(f.usual ? [f.usual[1]] : []));
      const spread = Math.max(1, hi0 - lo0);
      const far = f.rows < lo0 - 3.5 * spread ? -1 : f.rows > hi0 + 3.5 * spread ? 1 : 0;
      const lo = far ? lo0 - spread * 0.4 : Math.min(lo0, f.rows) - spread * 0.25, hi = far ? hi0 + spread * 0.4 : Math.max(hi0, f.rows) + spread * 0.25;
      const top = big ? 6 : 4, bot = big ? H - 16 : H - 4, right = w - (big ? 44 : 10);
      const y = (v) => bot - (v - lo) / (hi - lo) * (bot - top);
      const step = (right - 4) / past.length;
      const pts = past.map((v, i) => [4 + i * step, y(v)]);
      const dx = right, dy = far < 0 ? H - 3 : far > 0 ? 3 : y(f.rows);
      const kids = [];
      if (f.usual) kids.push(S('rect', { x: 0, y: y(f.usual[1]) - 1, width: right, height: Math.max(2, y(f.usual[0]) - y(f.usual[1]) + 2), class: X + '-band', rx: 2 }));
      kids.push(S('path', { d: 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L'), class: X + '-line' }));
      const last = pts[pts.length - 1];
      kids.push(S('path', { d: 'M' + last[0].toFixed(1) + ' ' + last[1].toFixed(1) + ' L' + dx + ' ' + dy, class: X + '-line ' + (far ? X + '-dash' : '') }));
      if (far) kids.push(S('path', { d: 'M' + (dx - 9) + ' ' + (H / 2 + 3) + 'l5 -6 M' + (dx - 5) + ' ' + (H / 2 + 3) + 'l5 -6', class: X + '-brk' }));
      kids.push(S('circle', { cx: dx, cy: dy, r: big ? 4.5 : 3.5, class: X + '-dot' }));
      if (big) {
        if (f.usual) kids.push(tx(S, right + 6, y((f.usual[0] + f.usual[1]) / 2) + 4, fmt.range(f.usual[0], f.usual[1]), 'start', X + '-tx-q'));
        kids.push(tx(S, 4, H - 2, fmt.dayShort(f.past.days[0]), 'start'));
        kids.push(tx(S, right, H - 2, fmt.dayShort(f.date || f.past.days[f.past.days.length - 1]), 'end'));
      }
      return frame(S, w, H, kids);
    };
  }
  /** Rows where Why draws them over time: the day as a fill of what was expected (a gauge, not a line or a curve). */
  function rowsGauge(S, f, room, fmt) {
    return function (w, H, big) {
      const exp = room && known(room.numbers.expected) ? room.numbers.expected : f.usual ? (f.usual[0] + f.usual[1]) / 2 : null;
      if (!known(exp) || !exp) return frame(S, w, H, []);
      const bh = big ? 12 : 8, l = bh / 2 + 5, r = w - 8, mid = big ? H / 2 - 4 : H / 2;
      const k = Math.max(0, Math.min(1, f.rows / exp));
      const kids = [S('rect', { x: l, y: mid - bh / 2, width: r - l, height: bh, rx: bh / 2, class: X + '-track' }),
        S('rect', { x: l, y: mid - bh / 2, width: Math.max(0, (r - l) * k), height: bh, rx: bh / 2, class: X + '-fill' }),
        S('circle', { cx: l + (r - l) * k, cy: mid, r: bh / 2 + 2, class: X + '-ring' })];
      if (big) { kids.push(tx(S, l, H - 2, fmt.n(f.rows), 'middle')); kids.push(tx(S, r, H - 2, fmt.n(Math.round(exp)), 'end')); }
      return frame(S, w, H, kids);
    };
  }
  /** Columns: a tick a column, a key column taller. */
  function columnTicks(S, f) {
    return function (w, H, big) {
      const cols = f.columns || [], n = cols.length;
      if (!n) return frame(S, w, H, []);
      const pitch = Math.min(big ? 14 : 9, (w - 8) / n);
      return frame(S, w, H, cols.map((c, i) => {
        const tall = c.role === 'key';
        const hh = tall ? H - 4 : (H - 4) * 0.62;
        return S('rect', { x: 4 + i * pitch, y: H - 2 - hh, width: Math.max(2, pitch - 4), height: hh, rx: 1, class: X + (tall ? '-fill' : '-soft') });
      }));
    };
  }
  /** Fresh: the export time on a line from midnight to midnight. */
  function dayLine(S, at, fmt) {
    return function (w, H, big) {
      const m = minutes(at);
      if (!known(m)) return frame(S, w, H, []);
      const l = 6, r = w - 6, y = big ? H / 2 - 4 : H / 2 + 2;
      const x = (mm) => l + (r - l) * mm / 1440;
      const kids = [S('line', { x1: l, x2: r, y1: y, y2: y, class: X + '-axis' })];
      [0, 6, 12, 18, 24].forEach((hh) => {
        kids.push(S('line', { x1: x(hh * 60), x2: x(hh * 60), y1: y - 3, y2: y + 3, class: X + '-axis' }));
        if (big) kids.push(tx(S, x(hh * 60), H - 2, String(hh).padStart(2, '0'), hh === 0 ? 'start' : hh === 24 ? 'end' : 'middle'));
      });
      kids.push(S('rect', { x: l, y: y - 1.5, width: x(m) - l, height: 3, class: X + '-soft' }));
      kids.push(S('circle', { cx: x(m), cy: y, r: big ? 4.5 : 3.5, class: X + '-dot' }));
      return frame(S, w, H, kids);
    };
  }
  /** Scope: in scope and here, two bars on one scale. */
  function scopeBars(S, sc, fmt) {
    return function (w, H, big) {
      const here = Math.max(0, sc.inScope - sc.missing), max = Math.max(1, sc.inScope, here + (sc.out || 0));
      const lw = big ? 52 : 0, nw = big ? 52 : 0, l = 4 + lw, r = w - 4 - nw, bh = big ? 12 : 7;
      const y1 = big ? 6 : H / 2 - bh - 2, y2 = big ? 6 + bh + 10 : H / 2 + 2;
      const kids = [
        S('rect', { x: l, y: y1, width: (r - l) * sc.inScope / max, height: bh, rx: 2, class: X + '-soft' }),
        here ? S('rect', { x: l, y: y2, width: (r - l) * here / max, height: bh, rx: 2, class: X + '-fill' }) : S('line', { x1: l + 0.5, x2: l + 0.5, y1: y2 - 1, y2: y2 + bh + 1, class: X + '-zero' }),
      ];
      if (sc.out) kids.push(S('rect', { x: l + (r - l) * here / max, y: y2, width: (r - l) * sc.out / max, height: bh, rx: 2, class: X + '-hatch' }));
      if (big) {
        kids.push(tx(S, 4, y1 + bh - 2, sc.againstName || 'scope', 'start', X + '-tx-q'));
        kids.push(tx(S, 4, y2 + bh - 2, 'here', 'start', X + '-tx-q'));
        kids.push(tx(S, w - 4, y1 + bh - 2, fmt.n(sc.inScope), 'end', X + '-tx-n'));
        kids.push(tx(S, w - 4, y2 + bh - 2, fmt.n(here + (sc.out || 0)), 'end', X + '-tx-n'));
      }
      return frame(S, w, H, kids);
    };
  }
  /** A round top for a share axis. */
  function niceTop(v) {
    const steps = [0.01, 0.02, 0.05, 0.1, 0.2, 0.25, 0.5, 1];
    return steps.find((s) => s >= v) || 1;
  }
  /** A written band: the share a dot on its band, its limit a line. */
  function bandDot(S, n, fmt) {
    return function (w, H, big) {
      const top = niceTop(Math.max(n.high * 1.4, n.share * 1.15, 0.01));
      const l = 6, r = w - 6, y = big ? H / 2 - 4 : H / 2 + 2;
      const x = (v) => l + (r - l) * Math.min(1, v / top);
      const kids = [S('line', { x1: l, x2: r, y1: y, y2: y, class: X + '-axis' }),
        S('rect', { x: x(n.low), y: y - 5, width: Math.max(2, x(n.high) - x(n.low)), height: 10, rx: 2, class: X + '-band' }),
        S('line', { x1: x(n.high), x2: x(n.high), y1: y - 8, y2: y + 8, class: X + '-cut' })];
      if (n.low > 0) kids.push(S('line', { x1: x(n.low), x2: x(n.low), y1: y - 8, y2: y + 8, class: X + '-cut' }));
      kids.push(S('circle', { cx: x(n.share), cy: y, r: big ? 4.5 : 3.5, class: X + '-dot' }));
      if (big) {
        kids.push(tx(S, l, H - 2, '0%', 'start'));
        kids.push(tx(S, x(n.high), H - 2, fmt.pct(n.high), 'middle', X + '-tx-q'));
        kids.push(tx(S, r, H - 2, fmt.pct(top, 0), 'end'));
      }
      return frame(S, w, H, kids);
    };
  }
  /** A meter: from a start to a line, the value a dot; the stretch from the start filled. */
  function meter(S, a, cut, v, labels, floor) {
    return function (w, H, big) {
      const span = Math.max(1e-6, cut - a);
      const end = Math.max(cut + span * 0.3, v + span * 0.08);
      const l = 6, r = w - 6, y = big ? H / 2 - 4 : H / 2 + 2;
      const x = (u) => l + (r - l) * Math.max(0, Math.min(1, (u - a) / (end - a)));
      const kids = [S('rect', { x: l, y: y - 3, width: r - l, height: 6, rx: 3, class: X + '-track' }),
        S('rect', { x: l, y: y - 3, width: Math.max(0, x(v) - l), height: 6, rx: 3, class: X + '-fill' }),
        S('line', { x1: x(cut), x2: x(cut), y1: y - 9, y2: y + 9, class: X + '-cut' }),
        S('circle', { cx: x(v), cy: y, r: big ? 5 : 4, class: X + '-dot' })];
      if (known(floor) && floor > a) kids.splice(2, 0, S('line', { x1: x(floor), x2: x(floor), y1: y - 5, y2: y + 5, class: X + '-floor' }));
      if (big && labels) {
        kids.push(tx(S, l, H - 2, labels[0], 'start'));
        kids.push(tx(S, x(cut), H - 2, labels[1], 'middle', X + '-tx-q'));
      }
      return frame(S, w, H, kids);
    };
  }
  /** Shares that moved, where Why does not draw them: each value's usual band and the day's dot on one axis. */
  function sharesMoved(S, found, fmt) {
    return function (w, H, big) {
      const list = found.slice(0, 3), rowH = (H - 2) / Math.max(1, list.length);
      const lw = big ? 84 : 0, l = 4 + lw, r = w - 6;
      const kids = [];
      list.forEach((g, i) => {
        const y = 1 + rowH * i + rowH / 2, x = (v) => l + (r - l) * v;
        kids.push(S('line', { x1: l, x2: r, y1: y, y2: y, class: X + '-axis' }));
        kids.push(S('rect', { x: x(g.usual[0]), y: y - 4, width: Math.max(2, x(g.usual[1]) - x(g.usual[0])), height: 8, rx: 2, class: X + '-band' }));
        kids.push(S('circle', { cx: x(g.share), cy: y, r: 3.5, class: X + '-dot' }));
        if (big) kids.push(tx(S, 4, y + 4, g.label || g.value, 'start', X + '-tx-q'));
      });
      return frame(S, w, H, kids);
    };
  }
  /** A pair: the rows that had it against the rows its columns predicted, on one scale. */
  function pairBars(S, g, fmt) {
    return function (w, H, big) {
      const max = Math.max(1, g.rows, g.predicted || 0), l = 4 + (big ? 76 : 0), r = w - (big ? 48 : 6), bh = big ? 12 : 7;
      const y1 = big ? 6 : H / 2 - bh - 2, y2 = big ? 6 + bh + 10 : H / 2 + 2;
      const kids = [
        g.predicted ? S('rect', { x: l, y: y1, width: (r - l) * g.predicted / max, height: bh, rx: 2, class: X + '-soft' }) : S('line', { x1: l + 0.5, x2: l + 0.5, y1: y1 - 1, y2: y1 + bh + 1, class: X + '-zero' }),
        S('rect', { x: l, y: y2, width: (r - l) * g.rows / max, height: bh, rx: 2, class: X + '-fill' }),
      ];
      if (big) {
        kids.push(tx(S, 4, y1 + bh - 2, 'expected', 'start', X + '-tx-q'));
        kids.push(tx(S, 4, y2 + bh - 2, 'today', 'start', X + '-tx-q'));
        kids.push(tx(S, w - 4, y1 + bh - 2, fmt.n(Math.round(g.predicted || 0)), 'end', X + '-tx-n'));
        kids.push(tx(S, w - 4, y2 + bh - 2, fmt.n(g.rows), 'end', X + '-tx-n'));
      }
      return frame(S, w, H, kids);
    };
  }

  // ------------------------------------------------------------------------------------------------ the tiles ----
  /** What a check's tile draws and says: { pic(S) → draw, num, unit, extra, why } or null for a chip. */
  function tileOf(t, ctx, roomOf, whyCheck) {
    const f = ctx.file, fmt = ctx.App.fmt, S = ctx.App.svg;
    const room = roomOf[t.id];
    const isWhy = t.id === whyCheck;
    const found = t.numbers && t.numbers.found || [];
    switch (t.id) {
      case 'amount':
        if (!known(f.rows)) return null;
        if (isWhy) return { draw: rowsGauge(S, f, room, fmt), num: fmt.n(f.rows), unit: room && known(room.numbers.expected) ? 'of ' + fmt.n(room.numbers.expected) : null, why: true, used: room && room.used };
        return { draw: rowsLine(S, f, fmt), num: fmt.n(f.rows), used: room && room.used };
      case 'schema':
        return f.columns && f.columns.length ? { draw: columnTicks(S, f), num: String(f.columns.length) } : null;
      case 'fresh':
        return known(minutes(f.exported)) ? { draw: dayLine(S, f.exported, fmt), num: f.exported } : null;
      case 'scope':
        return f.scope && known(f.scope.inScope) ? { draw: scopeBars(S, f.scope, fmt), num: fmt.n(Math.max(0, f.scope.inScope - f.scope.missing) + (f.scope.out || 0)), unit: '/ ' + fmt.n(f.scope.inScope) } : null;
      case 'values':
        return room ? { draw: bandDot(S, room.numbers, fmt), num: fmt.pct(room.numbers.share), used: room.used, sub: room.numbers.label } : null;
      case 'forest': {
        const n = room ? room.numbers : t.numbers;
        if (!n || !known(n.score) || !known(n.cut)) return null;
        const used = room ? room.used : null;
        const num = known(used) ? Math.round(used * 100) + '%' : n.score.toFixed(2);
        if (isWhy && WHY_DRAWS.forest) return { draw: null, num, unit: n.score.toFixed(3) + ' / ' + n.cut.toFixed(3), why: true, used };
        return { draw: meter(S, known(n.middle) ? n.middle : n.cut * 0.8, n.cut, n.score, [known(n.middle) ? n.middle.toFixed(2) : '', n.cut.toFixed(2)]), num, unit: n.score.toFixed(2), used };
      }
      case 'classifier': {
        const n = room ? room.numbers : t.numbers;
        if (!n || !known(n.auc)) return null;
        const line = known(n.needs) ? n.needs : 0.7;
        return { draw: meter(S, 0.5, line, n.auc, ['50', Math.round(line * 100) + ''], n.floor), num: String(Math.round(n.auc * 100)), unit: '/100', used: room && room.used };
      }
      case 'shares':
        if (!found.length) return null;
        if (isWhy) return { draw: null, num: signedPts(found[0]), unit: 'pts', moved: found, why: true };
        return { draw: sharesMoved(S, found, fmt), num: String(found.length) };
      case 'pairs': {
        const g = found[0];
        if (!g || !known(g.rows)) return null;
        if (isWhy) return { draw: null, num: fmt.n(g.rows), why: true };
        return { draw: pairBars(S, g, fmt), num: fmt.n(g.rows), cells: g.cells && g.cells[0] };
      }
      default: return null;
    }
  }

  P.evidence = function (ctx) {
    const { h, State, Kit, App, file: f, day, id, date } = ctx;
    if (!f) return null;
    const fmt = App.fmt;
    const tests = (State.tests(id, date) || []).filter((t) => t.state !== 'off' && t.mode !== 'off');
    const roomList = State.room(id, date) || [];
    const roomOf = {};
    roomList.forEach((r) => { if (!roomOf[r.check]) roomOf[r.check] = r; });
    const evidenceOf = {};
    (f.checks || []).forEach((c) => { evidenceOf[c.id] = c; });
    // the check Why draws beside this column: the day's lead finding, where this file is the day's cause
    const whyCheck = ctx.cause && day.cause ? ((tests.find((t) => t.said && t.said === day.cause.said) || {}).id || null) : null;

    // ---- the head
    const head = h('div.' + X + '-head', null,
      h('span.' + X + '-ficon', null, Kit.icon('s-file', { size: 16 })),
      h('h3#ov-ev-name.' + X + '-name', null, f.name),
      f.flowName ? h('span.' + X + '-flow', null, f.flowName) : null,
      Kit.state.thing(f, { size: 'sm', now: f.tone === 'bad' }),
      typeof ctx.toCause === 'function' ? h('span.' + X + '-back', null, Kit.link(day.cause.short || day.cause.name, { icon: 'arrow-left', act: 'ev-cause', onClick: ctx.toCause })) : null);

    // ---- sort the checks: stopped, unusual, by room used, figures with no room, chips, not judged
    const spoke = [], tiles = [], chips = [], none = [];
    tests.forEach((t, i) => {
      if (t.state === 'notJudged') { none.push(t); return; }
      const tile = tileOf(t, ctx, roomOf, whyCheck);
      const item = { t, tile, i };
      if (t.state === 'held' || t.state === 'unusual') spoke.push(item);
      else if (tile) tiles.push(item);
      else chips.push(item);
    });
    spoke.sort((a, b) => (a.t.state === b.t.state ? a.i - b.i : a.t.state === 'held' ? -1 : 1));
    const usedOf = (x) => (x.tile && known(x.tile.used) ? x.tile.used : -1);
    tiles.sort((a, b) => usedOf(b) - usedOf(a) || a.i - b.i);

    // ---- the detail of a check, opened in place
    const grid = h('div.' + X + '-grid', { role: 'list' });
    // a window tall enough for the column to stand whole (1080 and more) gives the pictures more height
    const tall = !!(root.matchMedia && root.matchMedia('(min-height: 1000px)').matches);
    let open = null; // { btn, el }
    function linesOf(t) {
      const out = [];
      const ev = evidenceOf[t.id];
      if (t.state === 'notJudged' && t.nothing) out.push(['muted', t.nothing]);
      (ev && ev.evidence || []).forEach((e) => { if (e.said) out.push(['ink', e.said]); if (e.detail) out.push(['', e.detail]); });
      if (!(ev && ev.evidence && ev.evidence.length) && t.numbers && t.numbers.found) t.numbers.found.forEach((g) => { if (g.said) out.push(['ink', g.said]); if (g.detail) out.push(['', g.detail]); });
      if (t.says) out.push(['muted', t.says.charAt(0).toUpperCase() + t.says.slice(1)]);
      return out.slice(0, 4);
    }
    function detailOf(item) {
      const t = item.t, tile = item.tile;
      const tn = tone(t, f);
      const lines = linesOf(t);
      const big = tile && tile.draw ? sized(h, X + '-pic-big', 56, (w, H) => tile.draw(w, H, true)) : null;
      return h('div.' + X + '-detail', { 'data-tone': tn || null, 'data-check': t.id, role: 'listitem' },
        h('div.' + X + '-dhead', null, glyphOf(t, Kit), h('b', null, t.plain ? t.plain.charAt(0).toUpperCase() + t.plain.slice(1) : t.short),
          h('span.' + X + '-dword', null, t.word || '')),
        tile && tile.num ? h('div.' + X + '-dfig', null, h('span.' + X + '-dnum.num', null, tile.num), tile.unit ? h('span.' + X + '-unit.num', null, tile.unit) : null) : null,
        big,
        lines.length ? h('ul.' + X + '-lines', null, lines.map((l) => h('li', { 'data-tone': l[0] || null }, l[1]))) : null);
    }
    function close() {
      if (!open) return;
      open.btn.setAttribute('aria-expanded', 'false');
      open.el.remove();
      open = null;
    }
    function toggle(btn, item, after) {
      const was = open && open.btn === btn;
      close();
      if (was) return;
      const el = detailOf(item);
      // the detail goes under the pressed tile's row: after the last item that stands on the same line
      let anchor = after || btn;
      if (!after) {
        const top = btn.offsetTop;
        let n = btn.nextElementSibling;
        while (n && n.offsetTop === top) { anchor = n; n = n.nextElementSibling; }
      }
      anchor.after(el);
      btn.setAttribute('aria-expanded', 'true');
      open = { btn, el };
    }
    function button(item, cls, kids, after) {
      const t = item.t;
      const b = h('button.' + X + '-' + cls, { type: 'button', 'data-act': 'check', 'data-check': t.id, 'data-state': t.state,
        'data-tone': tone(t, f) || null, 'aria-expanded': 'false', 'aria-label': t.short + ': ' + (t.word || t.state) + (item.tile && item.tile.num ? ', ' + item.tile.num : ''),
        onclick: () => toggle(b, item, after && after()) }, kids);
      if (t.plain) Kit.tip(b, t.plain.charAt(0).toUpperCase() + t.plain.slice(1));
      return b;
    }

    function tileEl(item, isBig) {
      const t = item.t, tile = item.tile || {};
      const top = h('span.' + X + '-top', null, glyphOf(t, Kit), h('span.' + X + '-short', null, t.short),
        tile.why ? h('span.' + X + '-towhy', { title: 'Drawn in Why' }, Kit.icon('arrow-left', { size: 12 })) : null);
      const fig = h('span.' + X + '-fig', null, h('span.' + X + '-num.num', null, tile.num || (t.word || '')), isBig && tile.unit ? h('span.' + X + '-unit.num', null, tile.unit) : null);
      let pic = null;
      if (tile.draw) pic = sized(h, null, isBig ? (tall ? 76 : 52) : (tall ? 36 : 22), (w, H) => tile.draw(w, H, isBig));
      else if (tile.moved) pic = h('span.' + X + '-moved', null, tile.moved.slice(0, 3).map((g) => h('span.' + X + '-mv', null,
        Kit.icon(g.share < g.expected ? 'arrow-down' : 'arrow-up', { size: 12 }), h('span', null, g.label || g.value), h('b.num', null, signedPts(g)))));
      const sub = isBig && tile.cells ? h('span.' + X + '-cells.mono', null, tile.cells.join(' × ')) : isBig && tile.sub ? h('span.' + X + '-cells', null, tile.sub) : null;
      const b = button(item, 'tile', [top, fig, pic, sub]);
      b.setAttribute('role', 'listitem');
      if (isBig) b.setAttribute('data-big', pic && tile.draw ? 'pic' : 'num');
      return b;
    }

    spoke.forEach((x) => grid.appendChild(tileEl(x, true)));
    tiles.forEach((x) => grid.appendChild(tileEl(x, false)));

    let chipRow = null;
    if (chips.length) {
      chipRow = h('div.' + X + '-chips', { role: 'list' });
      chips.forEach((x) => { const b = button(x, 'chip', [glyphOf(x.t, Kit), h('span', null, x.t.short)], () => chipRow); b.setAttribute('role', 'listitem'); chipRow.appendChild(b); });
    }
    let noneRow = null;
    if (none.length) {
      noneRow = h('div.' + X + '-none', { role: 'list', 'aria-label': none.length + ' not judged' },
        h('span.' + X + '-nhead', null, Kit.icon('s-notjudged', { size: 14 }), h('b.num', null, String(none.length))));
      none.forEach((x, i) => {
        const b = button({ t: x, tile: null }, 'nj', [h('span', null, x.short)], () => noneRow);
        b.setAttribute('role', 'listitem');
        noneRow.appendChild(b);
      });
    }
    const checks = h('section.' + X + '-checks', { 'data-sec': 'checks', 'aria-label': 'Checks' }, grid, chipRow, noneRow);

    // ---- the coded columns: today's shares stacked over the usual's
    let columns = null;
    const coded = (f.values || []).filter((c) => c.values && c.values.length);
    if (coded.length) {
      const rowsEl = coded.map((c) => {
        const vals = c.values.slice().sort((a, b) => mid(b) - mid(a));
        const usualSum = vals.reduce((s, v) => s + mid(v), 0) || 1;
        const todaySum = vals.reduce((s, v) => s + (v.share || 0), 0);
        const draw = (w, H) => {
          const S = App.svg, kids = [], th = 14, bh = 6, gap = 3;
          const lay = (y, get, sum, cls) => {
            let x = 0;
            vals.forEach((v, i) => {
              const k = get(v) / sum, ww = w * k;
              if (ww <= 0) return;
              const tip = (v.label || v.value) + ': ' + (v.share !== null && v.share !== undefined ? fmt.pct(v.share) : '0') + ' · usual ' + (v.usualSaid || '');
              const hh = cls === X + '-today' ? th : bh;
              kids.push(S('rect', { x: x + 0.5, y, width: Math.max(1, ww - 1.5), height: hh, rx: 1.5, class: X + '-seg ' + cls + ' ' + X + '-s' + Math.min(i, 4) + (v.bad ? ' ' + X + '-bad' : ''), 'data-tip': tip }));
              if (cls === X + '-today' && ww > 34) kids.push(S('text', { x: x + 4, y: y + th - 3, class: X + '-segtx' + (i ? ' ' + X + '-segtx-2' : '') }, fmt.pct(v.share, 0)));
              x += ww;
            });
          };
          if (todaySum > 0) lay(0, (v) => v.share || 0, todaySum, X + '-today');
          else kids.push(S('rect', { x: 0.5, y: 0.5, width: w - 1, height: th - 1, rx: 1.5, class: X + '-empty' + (f.tone === 'bad' ? ' ' + X + '-empty-now' : '') }));
          lay(th + gap, mid, usualSum, X + '-usual');
          return S('svg', { width: w, height: H, viewBox: '0 0 ' + w + ' ' + H }, kids);
        };
        const pic = sized(h, X + '-mixpic', 23, draw);
        pic.removeAttribute('aria-hidden');
        Kit.tip(pic, (el) => el.getAttribute('data-tip'), { within: '[data-tip]' });
        return h('div.' + X + '-mix', { role: 'img', 'aria-label': c.title + ': ' + vals.map((v) => (v.label || v.value) + ' ' + (v.shareSaid || '0')).join(', ') },
          h('span.' + X + '-mixname', null, c.title), pic);
      });
      columns = h('section.' + X + '-cols', { 'data-sec': 'columns', 'aria-label': 'Columns' },
        h('div.' + X + '-label', null, Kit.icon('columns-3', { size: 12 }), h('span', null, 'Values'), h('span.' + X + '-key', null, h('i.' + X + '-k1'), 'today', h('i.' + X + '-k2'), 'usual')),
        rowsEl);
    }
    function mid(v) { return Array.isArray(v.usual) ? (v.usual[0] + v.usual[1]) / 2 : known(v.usual) ? v.usual : 0; }

    // ---- its first rows, where the data carries them (closed: words on a press)
    let rows = null;
    if (f.sample && f.sample.rows && f.sample.rows.length) {
      const s = f.sample;
      // the table is made on the first press, so that nothing of it stands on the page at rest
      let table = null;
      const btn = h('button.' + X + '-fsum', { type: 'button', 'data-act': 'ev-rows', 'aria-expanded': 'false',
        onclick: () => {
          const on = btn.getAttribute('aria-expanded') !== 'true';
          btn.setAttribute('aria-expanded', on ? 'true' : 'false');
          if (on) { table = h('div.' + X + '-table', null, Kit.table({ columns: s.columns, rows: s.rows.slice(0, 8), mono: true, height: 260, more: fmt.n(Math.min(8, s.rows.length)) + ' / ' + fmt.n(s.total) })); btn.after(table); }
          else if (table) { table.remove(); table = null; }
        } }, Kit.icon('chevron-right', { size: 14 }), Kit.icon('table', { size: 12 }), h('span', null, 'Rows'), h('span.num', null, fmt.n(s.total)));
      rows = h('section.' + X + '-rows', { 'data-sec': 'rows' }, btn);
    }

    // ---- its month
    let history = null;
    if (f.strip && f.strip.length && ctx.Charts && typeof ctx.Charts.strip === 'function') {
      history = h('section.' + X + '-hist', { 'data-sec': 'history', 'aria-label': 'Its month' },
        h('div.' + X + '-label', null, Kit.icon('calendar', { size: 12 }), h('span', null, fmt.monthName(date).slice(0, 3))),
        h('div.' + X + '-strip', null, ctx.Charts.strip(f.strip, { as: 'bars', height: 28, today: date })));
    }

    // ---- what the file is (closed)
    const about = f.about || f.one;
    if (about) Kit.tip(head.querySelector('.' + X + '-ficon'), about);

    return [head, checks, columns, rows, history];
  };
})(window);
