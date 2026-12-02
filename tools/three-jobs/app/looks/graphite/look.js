/* looks/graphite/look.js: "Graphite", the restrained one.
 *
 * window.OverviewBinding.place(ctx) replaces the page's own line. It is called after every draw, selection, face
 * change, resize and font load, so everything here is idempotent and re-creates what the page threw away:
 *   - the join, with no line: cerulean corner brackets held round the selected cell (whole pixels), a soft band behind
 *     the selected week from its first day of the month to the calendar card's edge facing the panel, and a beak on
 *     the panel's edge level with that week (in the timeline: a ringed column for the day, the beak at its mark).
 *     The three move as one, 200 ms on the tokens' ease, only where the selection moved (ctx.animate);
 *   - the masthead: the Day tab's own words set as a date (the numeral large, the rest in Martian Mono): the same
 *     text in the same order, only spans put round it;
 *   - the composition (compose's): the stage capped so that the calendar's live weeks stop near 120 px each;
 *   - the headline kept to two lines: a long one steps down one size, then another;
 *   - the rail's mark becomes the Twin (the brand kit's own paths, as editorial took them).
 * Nothing here types a word or a number: every one on screen is the page's own.
 */
(function (root) {
  'use strict';
  var doc = root.document, NS = 'http://www.w3.org/2000/svg';
  var TWIN = ["M10.3 26.64L10.79 26.21L11.28 25.79L11.75 25.38L12.22 25L12.67 24.63L13.11 24.29L13.53 23.98L13.94 23.7L14.34 23.44L14.71 23.22L15.07 23.03L15.4 22.88L15.71 22.75L16 22.66L16.27 22.58L16.52 22.54L16.77 22.51L17 22.5L17.23 22.51L17.48 22.54L17.73 22.58L18 22.66L18.29 22.75L18.6 22.88L18.93 23.03L19.29 23.22L19.66 23.44L20.06 23.7L20.47 23.98L20.89 24.29L21.33 24.63L21.78 25L22.25 25.38L22.72 25.79L23.21 26.21L23.7 26.64L24.21 27.08L24.72 27.52L25.25 27.97L25.78 28.42L26.33 28.86L26.89 29.29L27.47 29.72L28.06 30.12L28.66 30.52L29.29 30.88L29.93 31.23L30.6 31.54L31.29 31.82L32 32.05L32.73 32.24L33.48 32.38L34.23 32.47L35 32.5L35.77 32.47L36.52 32.38L37.27 32.24L38 32.05L38.71 31.82L39.4 31.54L40.07 31.23L40.71 30.88L41.34 30.52L41.94 30.12L42.53 29.72L43.11 29.29L43.67 28.86L44.22 28.42L44.75 27.97L45.28 27.52L45.79 27.08L46.3 26.64L41.7 21.36L41.21 21.79L40.72 22.21L40.25 22.62L39.78 23L39.33 23.37L38.89 23.71L38.47 24.02L38.06 24.3L37.66 24.56L37.29 24.78L36.93 24.97L36.6 25.12L36.29 25.25L36 25.34L35.73 25.42L35.48 25.46L35.23 25.49L35 25.5L34.77 25.49L34.52 25.46L34.27 25.42L34 25.34L33.71 25.25L33.4 25.12L33.07 24.97L32.71 24.78L32.34 24.56L31.94 24.3L31.53 24.02L31.11 23.71L30.67 23.37L30.22 23L29.75 22.62L29.28 22.21L28.79 21.79L28.3 21.36L27.79 20.92L27.28 20.48L26.75 20.03L26.22 19.58L25.67 19.14L25.11 18.71L24.53 18.28L23.94 17.88L23.34 17.48L22.71 17.12L22.07 16.77L21.4 16.46L20.71 16.18L20 15.95L19.27 15.76L18.52 15.62L17.77 15.53L17 15.5L16.23 15.53L15.48 15.62L14.73 15.76L14 15.95L13.29 16.18L12.6 16.46L11.93 16.77L11.29 17.12L10.66 17.48L10.06 17.88L9.47 18.28L8.89 18.71L8.33 19.14L7.78 19.58L7.25 20.03L6.72 20.48L6.21 20.92L5.7 21.36Z","M10.3 42.64L10.79 42.21L11.28 41.79L11.75 41.38L12.22 41L12.67 40.63L13.11 40.29L13.53 39.98L13.94 39.7L14.34 39.44L14.71 39.22L15.07 39.03L15.4 38.88L15.71 38.75L16 38.66L16.27 38.58L16.52 38.54L16.77 38.51L17 38.5L17.23 38.51L17.48 38.54L17.73 38.58L18 38.66L18.29 38.75L18.6 38.88L18.93 39.03L19.29 39.22L19.66 39.44L20.06 39.7L20.47 39.98L20.89 40.29L21.33 40.63L21.78 41L22.25 41.38L22.72 41.79L23.21 42.21L23.7 42.64L24.21 43.08L24.72 43.52L25.25 43.97L25.78 44.42L26.33 44.86L26.89 45.29L27.47 45.72L28.06 46.12L28.66 46.52L29.29 46.88L29.93 47.23L30.6 47.54L31.29 47.82L32 48.05L32.73 48.24L33.48 48.38L34.23 48.47L35 48.5L35.77 48.47L36.52 48.38L37.27 48.24L38 48.05L38.71 47.82L39.4 47.54L40.07 47.23L40.71 46.88L41.34 46.52L41.94 46.12L42.53 45.72L43.11 45.29L43.67 44.86L44.22 44.42L44.75 43.97L45.28 43.52L45.79 43.08L46.3 42.64L41.7 37.36L41.21 37.79L40.72 38.21L40.25 38.62L39.78 39L39.33 39.37L38.89 39.71L38.47 40.02L38.06 40.3L37.66 40.56L37.29 40.78L36.93 40.97L36.6 41.12L36.29 41.25L36 41.34L35.73 41.42L35.48 41.46L35.23 41.49L35 41.5L34.77 41.49L34.52 41.46L34.27 41.42L34 41.34L33.71 41.25L33.4 41.12L33.07 40.97L32.71 40.78L32.34 40.56L31.94 40.3L31.53 40.02L31.11 39.71L30.67 39.37L30.22 39L29.75 38.62L29.28 38.21L28.79 37.79L28.3 37.36L27.79 36.92L27.28 36.48L26.75 36.03L26.22 35.58L25.67 35.14L25.11 34.71L24.53 34.28L23.94 33.88L23.34 33.48L22.71 33.12L22.07 32.77L21.4 32.46L20.71 32.18L20 31.95L19.27 31.76L18.52 31.62L17.77 31.53L17 31.5L16.23 31.53L15.48 31.62L14.73 31.76L14 31.95L13.29 32.18L12.6 32.46L11.93 32.77L11.29 33.12L10.66 33.48L10.06 33.88L9.47 34.28L8.89 34.71L8.33 35.14L7.78 35.58L7.25 36.03L6.72 36.48L6.21 36.92L5.7 37.36Z","M52 27h1a3 3 0 0 1 3 3v4a3 3 0 0 1 -3 3h-1a3 3 0 0 1 -3 -3v-4a3 3 0 0 1 3 -3z"];

  // ───────────────────────────────────────────────────────────────────────────────────────────── the Twin ────
  function twin() {
    doc.querySelectorAll('.sh-mark').forEach(function (mark) {
      if (mark.querySelector('.lk-twin')) return;
      var svg = doc.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '5 14 52 36'); svg.setAttribute('class', 'lk-twin'); svg.setAttribute('aria-hidden', 'true');
      TWIN.forEach(function (d, i) {
        var p = doc.createElementNS(NS, 'path');
        p.setAttribute('d', d); p.setAttribute('class', i < 2 ? 'lk-wave' : 'lk-chip');
        svg.appendChild(p);
      });
      mark.textContent = '';
      mark.appendChild(svg);
      mark.setAttribute('data-lk', 'twin');
    });
  }

  // ────────────────────────────────────────────────────────────────────────────────────────── the masthead ────
  /** The Day tab's words set as a date: "Wed Mar" and the rest in mono, the numeral large. Same text, same order. */
  function setDate(head) {
    if (!head) return;
    var label = head.querySelector('[data-tab="day"] > span');
    if (!label || label.querySelector('.lk-n')) return;
    var m = /^(\S+\s+\S+)\s+(\d{1,2})(\s*·\s*)?(.*)$/.exec(label.textContent);
    if (!m) return;
    var span = function (cls, t) { var s = doc.createElement('span'); s.className = cls; s.textContent = t; return s; };
    label.textContent = '';
    label.appendChild(span('lk-dm', m[1]));
    label.appendChild(doc.createTextNode(' '));
    label.appendChild(span('lk-n', m[2]));
    if (m[3]) label.appendChild(span('lk-sep', m[3]));
    if (m[4]) label.appendChild(span('lk-tail', m[4]));
    label.classList.add('lk-date');
    if (!m[4]) label.classList.add('lk-date-1');
  }

  // ─────────────────────────────────────────────────────────────────────────────────────────── the headline ────
  /** Two lines at most: count the lines the headline takes, and step it down while it takes more (or while the
   *  panel's middle would have to scroll on a day that waits). Levels (look.css): 0 its own sizes, 1 the tones at
   *  24 and 20, then the two tones run on as one sentence at 24, 20 and 17. */
  function fit(panel) {
    var hl = panel && panel.querySelector('.ov-headline');
    if (!hl || !hl.getClientRects().length) return;
    var inner = panel.querySelector('.ov-panel-in'), waits = panel.getAttribute('data-face') === 'day';
    var lines = function () {
      var lv = +(hl.getAttribute('data-lk-fit') || 0);
      if (lv >= 2) return Math.round(hl.getBoundingClientRect().height / (parseFloat(getComputedStyle(hl).lineHeight) || 30));
      var n = 0;
      Array.prototype.forEach.call(hl.children, function (el) {
        var lh = parseFloat(getComputedStyle(el).lineHeight) || 30;
        n += Math.max(1, Math.round(el.getBoundingClientRect().height / lh));
      });
      return n;
    };
    var over = function () { return waits && inner && inner.scrollHeight - inner.clientHeight > 1 && getComputedStyle(inner).overflowY !== 'visible'; };
    var levels = hl.getAttribute('data-size') === 'past' ? [0, 3, 4] : [0, 1, 2, 3, 4];
    for (var i = 0; i < levels.length; i++) {
      if (levels[i]) hl.setAttribute('data-lk-fit', String(levels[i])); else hl.removeAttribute('data-lk-fit');
      if (lines() <= 2 && !over()) return;
    }
  }

  // ────────────────────────────────────────────────────────────────────────────────── the composition's cap ────
  /** The live weeks share the height there is but stop at --lk-row-max each (compose's cap, unchanged in kind). */
  function cap(ctx) {
    var stage = ctx.stage;
    if (!stage) return;
    var grid = ctx.mode === 'calendar' && ctx.slot ? ctx.slot.querySelector('.ov-grid:not(.ov-bgrid)') : null;
    if (ctx.stacked || !grid || stage.querySelector('.ov-before')) { stage.style.removeProperty('--lk-max'); return; }
    var tracks = (grid.style.gridTemplateRows || '').match(/var\(--ov-row(-small)?\)/g) || [];
    var live = tracks.filter(function (t) { return t === 'var(--ov-row)'; }).length;
    if (!live) { stage.style.removeProperty('--lk-max'); return; }
    var rows = getComputedStyle(grid).gridTemplateRows.split(' ').map(parseFloat), liveNow = 0;
    tracks.forEach(function (t, i) { if (t === 'var(--ov-row)') liveNow += rows[i] || 0; });
    var rest = stage.getBoundingClientRect().height - liveNow;
    var max = parseFloat(getComputedStyle(doc.documentElement).getPropertyValue('--lk-row-max')) || 120;
    var want = Math.round(rest + live * max) + 'px';
    if (stage.style.getPropertyValue('--lk-max') !== want) stage.style.setProperty('--lk-max', want);
  }

  // ──────────────────────────────────────────────────────────────────────────────────────────── the join ────
  // The beak, in its own 20 x 44 box: the panel's edge (its 1 px ring, centred) at x 17.5, the tip at x 1.5, 16 px
  // out; a 32 px base, its corners eased into the edge, its tip rounded. One outline with the panel: the fill is the
  // panel's and covers the ring where the beak leaves it; the two outer sides are cerulean.
  var LINE = 'M17.5,1.1 Q17.5,6.6 13.17,10.78 L4.1,19.49 Q1.5,22 4.1,24.51 L13.17,33.22 Q17.5,37.4 17.5,42.9';
  var FILL = 'M17.5,0 L17.5,1.1 Q17.5,6.6 13.17,10.78 L4.1,19.49 Q1.5,22 4.1,24.51 L13.17,33.22 Q17.5,37.4 17.5,42.9 L17.5,44 L20,44 L20,0 Z';
  var HALF = 22, KEEP = 34;
  var els = { brackets: null, band: null, beak: null, cols: [] };
  var last = { day: null, mode: null };

  function make(kind) {
    if (kind === 'beak') {
      var svg = doc.createElementNS(NS, 'svg');
      svg.setAttribute('class', 'lk-beak'); svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('viewBox', '0 0 20 44'); svg.setAttribute('width', '20'); svg.setAttribute('height', '44');
      var f = doc.createElementNS(NS, 'path'), l = doc.createElementNS(NS, 'path');
      f.setAttribute('class', 'lk-fill'); f.setAttribute('d', FILL);
      l.setAttribute('class', 'lk-line'); l.setAttribute('d', LINE);
      svg.append(f, l);
      return svg;
    }
    var el = doc.createElement('i');
    el.className = 'lk-' + kind; el.setAttribute('aria-hidden', 'true');
    return el;
  }
  function el(kind) { return els[kind] || (els[kind] = make(kind)); }

  /** Put an element in its parent at a place; it slides there only where asked and where it was already shown there. */
  function put(node, parent, style, slide) {
    var fresh = node.parentNode !== parent || node.hasAttribute('hidden');
    if (node.parentNode !== parent) parent.appendChild(node);
    var same = Object.keys(style).every(function (k) { return node.style[k] === style[k]; });
    if (same && !node.hasAttribute('hidden')) return;
    var move = !!slide && !fresh;
    if (!move) node.classList.remove('lk-moving');
    else node.classList.add('lk-moving');
    Object.assign(node.style, style);
    node.removeAttribute('hidden');
    if (!move) void node.getBoundingClientRect();
  }
  function hide(node) { if (node) { node.setAttribute('hidden', ''); node.classList.remove('lk-moving'); } }
  function hideCols(keep) { els.cols.forEach(function (c, i) { if (i >= keep) hide(c); }); }

  var px = function (n) { return Math.round(n) + 'px'; };

  function join(ctx) {
    var stage = ctx.stage, cell = ctx.cell, panel = ctx.panel, tl = ctx.mode === 'timeline';
    var shown = !!cell && cell.getClientRects().length > 0 && !!stage;
    var slide = !!ctx.animate && last.mode === ctx.mode;
    var sr = shown ? stage.getBoundingClientRect() : null;

    // the brackets: round the selected cell of the calendar (in the timeline the column is the device)
    if (shown && !tl && cell.classList.contains('ov-day')) {
      var cr = cell.getBoundingClientRect();
      var x0 = Math.round(cr.left - sr.left), y0 = Math.round(cr.top - sr.top);
      put(el('brackets'), stage, { transform: 'translate(' + x0 + 'px,' + y0 + 'px)',
        width: px(Math.round(cr.right - sr.left) - x0), height: px(Math.round(cr.bottom - sr.top) - y0) }, slide);
    } else hide(els.brackets);

    if (!ctx.on || !shown || !panel) { hide(els.band); hide(els.beak); hideCols(0); return; }
    var pr = panel.getBoundingClientRect(), cy;

    if (tl) {
      hide(els.band);
      // the day as a column of the panel's surface, ringed, kept clear of the rows whose words cross it (Going on)
      var host = cell.closest('.ov-tl'), hr = host.getBoundingClientRect(), cc = cell.getBoundingClientRect();
      var rows = Array.prototype.slice.call(host.querySelectorAll(':scope > .ov-tl-row'));
      var runs = [], cur = null;
      rows.forEach(function (r) {
        var rr = r.getBoundingClientRect();
        if (!rr.height) return;
        if (r.getAttribute('data-row') === 'going') { cur = null; return; }
        if (!cur) { cur = { top: rr.top, bottom: rr.bottom }; runs.push(cur); } else cur.bottom = rr.bottom;
      });
      runs.forEach(function (run, i) {
        if (!els.cols[i]) els.cols[i] = make('col');
        var top = Math.round(run.top - hr.top) - (i === 0 ? 2 : 1), bottom = Math.round(run.bottom - hr.top) + 1;
        put(els.cols[i], host, { transform: 'translate(' + Math.round(cc.left - hr.left - 1) + 'px,' + top + 'px)',
          width: px(cc.width + 2), height: px(bottom - top) }, slide);
      });
      hideCols(runs.length);
      cy = cc.top + cc.height / 2;
    } else {
      hideCols(0);
      // the week: from its first day of the month to the calendar card's edge facing the panel, the row's height
      var grid = cell.closest('.ov-grid'), row = cell.getAttribute('data-row');
      var days = Array.prototype.filter.call(grid.querySelectorAll('.ov-day[data-row="' + row + '"]'), function (c) { return c.getClientRects().length; });
      var cr2 = cell.getBoundingClientRect();
      var left = days.reduce(function (m, c) { return Math.min(m, c.getBoundingClientRect().left); }, cr2.left);
      var cols = getComputedStyle(stage).gridTemplateColumns.split(' ').map(parseFloat);
      var edge = sr.left + (cols[0] || (cr2.right - sr.left));
      var bx = Math.round(left - sr.left), by = Math.round(cr2.top - sr.top);
      put(el('band'), stage, { transform: 'translate(' + bx + 'px,' + by + 'px)',
        width: px(Math.round(edge - sr.left) - bx), height: px(Math.round(cr2.bottom - sr.top) - by) }, slide);
      cy = cr2.top + cr2.height / 2;
    }

    // the beak: level with the week (or the day's mark), clear of the panel's corners and of its head
    var headH = ctx.head ? ctx.head.getBoundingClientRect().height : 0;
    var y = Math.max(Math.max(KEEP, headH + 20), Math.min(pr.height - KEEP, cy - pr.top));
    put(el('beak'), panel, { transform: 'translateY(' + Math.round(y - HALF) + 'px)' }, slide);
  }

  // ────────────────────────────────────────────────────────────────────────────────────────────── place ────
  function place(ctx) {
    try { twin(); } catch (e) { /* the rail is the frame's: no mark, no harm */ }
    if (!ctx) return;
    setDate(ctx.head);
    cap(ctx);
    if (ctx.panel) {
      var panel = ctx.panel;
      fit(panel);
      // the face cross-fades in after the draw: fit it again once it has landed, and again once the fonts are in
      if (root.requestAnimationFrame) root.requestAnimationFrame(function () { fit(panel); });
      root.setTimeout(function () { if (panel.isConnected) fit(panel); }, 320);
    }
    join(ctx);
    last.day = ctx.day && ctx.day.d; last.mode = ctx.mode;
  }

  root.OverviewBinding = { place: place };

  // The rail is drawn with the frame, before any view: put the mark in as soon as it is there (and after a redraw).
  function early() {
    twin();
    if (!doc.querySelector('.sh-mark .lk-twin') && root.requestAnimationFrame) { if ((early.n = (early.n || 0) + 1) < 240) root.requestAnimationFrame(early); }
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', early); else early();
  if (root.MutationObserver) {
    var watch = function () {
      if (!doc.body) return;
      new root.MutationObserver(function () { if (doc.querySelector('.sh-mark:not([data-lk])')) twin(); }).observe(doc.body, { childList: true, subtree: true });
    };
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', watch); else watch();
  }
})(window);
