/*
 * looks/night/look.js: "Night", the bolder one (built from process/looks/night/look.src.js by its build.cjs; the Twin's paths are the
 * brand kit's own, docs/public/twin-mark.svg, put in by the builder).
 *
 * No line between the day and its panel. Three shapes that move as one (200 ms on the tokens' ease; reduced motion
 * jumps; nothing moves on load, resize or font load):
 *   brackets  cerulean corner brackets 2 px outside the selected tile, on whole pixels (instrument's device, placed
 *             here rather than drawn on the cell so that its edges never fall on half pixels)
 *   band      a soft cerulean surface behind the selected week, from its first day of the month to the calendar
 *             card's edge facing the panel (join-beak's); in the timeline, the day's column of the panel's surface,
 *             ringed (join-chip's)
 *   beak      the panel's edge grown toward that week, one outline with the panel (join-beak's geometry, 16 px deep,
 *             a 52 px base with concave fillets, filled with the panel's surface lifted toward cerulean at the tip,
 *             carrying the panel's shadow; a 1.5 px cerulean rim on its outer edges that runs on along the panel's
 *             edge and fades). Drawn on either face of the panel, so a calm today on the Month face keeps its join
 * and the panel's head as a masthead (editorial's): the Day tab's own words wrapped as a date block, the numeral
 * large with the cerulean chip, the rest in Martian Mono. Also: the rail's mark as the Twin; the selected day's
 * weekday head lit; the panel's state for the rose band; the headline stepped down where it would take three lines;
 * the calendar's weeks capped so that both cards end together (compose's). place(ctx) is idempotent and re-creates
 * whatever the page threw away. Nothing here writes a word or a number: every one shown is the page's own.
 */
(function (root) {
  'use strict';
  const doc = root.document, NS = 'http://www.w3.org/2000/svg';
  // index.html always loads this file; it stands down where another look, or none, was asked for (?look=...)
  if (doc.documentElement.getAttribute('data-look') !== 'night') return;
  const TWIN = ["M10.3 26.64L10.79 26.21L11.28 25.79L11.75 25.38L12.22 25L12.67 24.63L13.11 24.29L13.53 23.98L13.94 23.7L14.34 23.44L14.71 23.22L15.07 23.03L15.4 22.88L15.71 22.75L16 22.66L16.27 22.58L16.52 22.54L16.77 22.51L17 22.5L17.23 22.51L17.48 22.54L17.73 22.58L18 22.66L18.29 22.75L18.6 22.88L18.93 23.03L19.29 23.22L19.66 23.44L20.06 23.7L20.47 23.98L20.89 24.29L21.33 24.63L21.78 25L22.25 25.38L22.72 25.79L23.21 26.21L23.7 26.64L24.21 27.08L24.72 27.52L25.25 27.97L25.78 28.42L26.33 28.86L26.89 29.29L27.47 29.72L28.06 30.12L28.66 30.52L29.29 30.88L29.93 31.23L30.6 31.54L31.29 31.82L32 32.05L32.73 32.24L33.48 32.38L34.23 32.47L35 32.5L35.77 32.47L36.52 32.38L37.27 32.24L38 32.05L38.71 31.82L39.4 31.54L40.07 31.23L40.71 30.88L41.34 30.52L41.94 30.12L42.53 29.72L43.11 29.29L43.67 28.86L44.22 28.42L44.75 27.97L45.28 27.52L45.79 27.08L46.3 26.64L41.7 21.36L41.21 21.79L40.72 22.21L40.25 22.62L39.78 23L39.33 23.37L38.89 23.71L38.47 24.02L38.06 24.3L37.66 24.56L37.29 24.78L36.93 24.97L36.6 25.12L36.29 25.25L36 25.34L35.73 25.42L35.48 25.46L35.23 25.49L35 25.5L34.77 25.49L34.52 25.46L34.27 25.42L34 25.34L33.71 25.25L33.4 25.12L33.07 24.97L32.71 24.78L32.34 24.56L31.94 24.3L31.53 24.02L31.11 23.71L30.67 23.37L30.22 23L29.75 22.62L29.28 22.21L28.79 21.79L28.3 21.36L27.79 20.92L27.28 20.48L26.75 20.03L26.22 19.58L25.67 19.14L25.11 18.71L24.53 18.28L23.94 17.88L23.34 17.48L22.71 17.12L22.07 16.77L21.4 16.46L20.71 16.18L20 15.95L19.27 15.76L18.52 15.62L17.77 15.53L17 15.5L16.23 15.53L15.48 15.62L14.73 15.76L14 15.95L13.29 16.18L12.6 16.46L11.93 16.77L11.29 17.12L10.66 17.48L10.06 17.88L9.47 18.28L8.89 18.71L8.33 19.14L7.78 19.58L7.25 20.03L6.72 20.48L6.21 20.92L5.7 21.36Z","M10.3 42.64L10.79 42.21L11.28 41.79L11.75 41.38L12.22 41L12.67 40.63L13.11 40.29L13.53 39.98L13.94 39.7L14.34 39.44L14.71 39.22L15.07 39.03L15.4 38.88L15.71 38.75L16 38.66L16.27 38.58L16.52 38.54L16.77 38.51L17 38.5L17.23 38.51L17.48 38.54L17.73 38.58L18 38.66L18.29 38.75L18.6 38.88L18.93 39.03L19.29 39.22L19.66 39.44L20.06 39.7L20.47 39.98L20.89 40.29L21.33 40.63L21.78 41L22.25 41.38L22.72 41.79L23.21 42.21L23.7 42.64L24.21 43.08L24.72 43.52L25.25 43.97L25.78 44.42L26.33 44.86L26.89 45.29L27.47 45.72L28.06 46.12L28.66 46.52L29.29 46.88L29.93 47.23L30.6 47.54L31.29 47.82L32 48.05L32.73 48.24L33.48 48.38L34.23 48.47L35 48.5L35.77 48.47L36.52 48.38L37.27 48.24L38 48.05L38.71 47.82L39.4 47.54L40.07 47.23L40.71 46.88L41.34 46.52L41.94 46.12L42.53 45.72L43.11 45.29L43.67 44.86L44.22 44.42L44.75 43.97L45.28 43.52L45.79 43.08L46.3 42.64L41.7 37.36L41.21 37.79L40.72 38.21L40.25 38.62L39.78 39L39.33 39.37L38.89 39.71L38.47 40.02L38.06 40.3L37.66 40.56L37.29 40.78L36.93 40.97L36.6 41.12L36.29 41.25L36 41.34L35.73 41.42L35.48 41.46L35.23 41.49L35 41.5L34.77 41.49L34.52 41.46L34.27 41.42L34 41.34L33.71 41.25L33.4 41.12L33.07 40.97L32.71 40.78L32.34 40.56L31.94 40.3L31.53 40.02L31.11 39.71L30.67 39.37L30.22 39L29.75 38.62L29.28 38.21L28.79 37.79L28.3 37.36L27.79 36.92L27.28 36.48L26.75 36.03L26.22 35.58L25.67 35.14L25.11 34.71L24.53 34.28L23.94 33.88L23.34 33.48L22.71 33.12L22.07 32.77L21.4 32.46L20.71 32.18L20 31.95L19.27 31.76L18.52 31.62L17.77 31.53L17 31.5L16.23 31.53L15.48 31.62L14.73 31.76L14 31.95L13.29 32.18L12.6 32.46L11.93 32.77L11.29 33.12L10.66 33.48L10.06 33.88L9.47 34.28L8.89 34.71L8.33 35.14L7.78 35.58L7.25 36.03L6.72 36.48L6.21 36.92L5.7 37.36Z","M52 27h1a3 3 0 0 1 3 3v4a3 3 0 0 1 -3 3h-1a3 3 0 0 1 -3 -3v-4a3 3 0 0 1 3 -3z"];
  const els = { brackets: null, band: null, beak: null, cols: [] };

  // ---------------------------------------------------------------------------------------------- the mark ----
  function twin() {
    doc.querySelectorAll('.sh-mark').forEach((mark) => {
      if (mark.querySelector('.lk-twin')) return;
      const svg = doc.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '5 14 52 36'); svg.setAttribute('class', 'lk-twin'); svg.setAttribute('aria-hidden', 'true');
      TWIN.forEach((d, i) => { const p = doc.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('class', i < 2 ? 'lk-wave' : 'lk-chip'); svg.appendChild(p); });
      mark.textContent = '';
      mark.appendChild(svg);
      mark.setAttribute('data-lk', 'twin');
    });
  }
  function early() {
    twin();
    if (!doc.querySelector('.sh-mark .lk-twin') && root.requestAnimationFrame && (early.n = (early.n || 0) + 1) < 240) root.requestAnimationFrame(early);
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', early); else early();

  // ------------------------------------------------------------------------------------------ the masthead ----
  /** The Day tab's words set as a date: the numeral large, "Wed Mar" and the rest in mono. Same text, same order. */
  function setDate(head, animate) {
    if (!head) return;
    const label = head.querySelector('[data-tab="day"] > span');
    if (!label || label.querySelector('.lk-n')) return;
    const m = /^(\S+\s+\S+)\s+(\d{1,2})(\s*·\s*)?(.*)$/.exec(label.textContent);
    if (!m) return;
    const span = (cls, t) => { const s = doc.createElement('span'); s.className = cls; s.textContent = t; return s; };
    label.textContent = '';
    label.append(span('lk-dm', m[1]), doc.createTextNode(' '), span('lk-n', m[2]));
    if (m[3]) label.appendChild(span('lk-sep', m[3]));
    if (m[4]) label.appendChild(span('lk-tail', m[4]));
    label.classList.add('lk-date');
    if (!m[4]) label.classList.add('lk-date-1');
    if (animate) { head.classList.remove('lk-in'); void head.offsetWidth; head.classList.add('lk-in'); }
  }

  /** Where the masthead and the state would touch: a tighter masthead, then the state on its own line above. */
  function tighten(head) {
    if (!head || !head.getClientRects().length) return;
    const state = head.querySelector('.ov-p-state'), tabs = head.querySelectorAll('.k-tab');
    head.removeAttribute('data-lk-tight');
    if (!state || !tabs.length) return;
    const clash = () => tabs[tabs.length - 1].getBoundingClientRect().right + 10 > state.getBoundingClientRect().left;
    if (!clash()) return;
    head.setAttribute('data-lk-tight', '1');
    if (!clash()) return;
    head.setAttribute('data-lk-tight', '2');
  }

  // ------------------------------------------------------------------------------------------ the headline ----
  /** Two lines at most: where the headline would take three it steps down a size (1); then its two tones run on as
   *  one sentence (2); then a size smaller again (3). */
  function fit(panel) {
    const hl = panel && panel.querySelector('.ov-headline');
    if (!hl || !hl.getClientRects().length) return;
    const lead = hl.querySelector(':scope > b');
    const lines = () => {
      const tones = Array.prototype.filter.call(hl.children, (el) => el.tagName === 'B' || el.tagName === 'SPAN');
      if (+hl.getAttribute('data-lk-fit') >= 2 && lead) return Math.round(hl.getBoundingClientRect().height / (parseFloat(getComputedStyle(lead).lineHeight) || 26));
      return tones.reduce((n, el) => n + Math.max(1, Math.round(el.getBoundingClientRect().height / (parseFloat(getComputedStyle(el).lineHeight) || 30))), 0);
    };
    hl.removeAttribute('data-lk-fit');
    for (let i = 1; i <= 3 && lines() > 2; i++) hl.setAttribute('data-lk-fit', String(i));
  }

  // ------------------------------------------------------------------------------ brackets, band and beak ----
  function make(tag, cls) {
    const el = tag === 'svg' ? doc.createElementNS(NS, 'svg') : doc.createElement(tag);
    el.setAttribute('class', cls); el.setAttribute('aria-hidden', 'true');
    return el;
  }
  // The beak's measures: 16 px deep, a 34 px base widened by two 9 px concave fillets (52 px where it meets the edge),
  // a 4 px rounded tip; its cerulean rim runs 16 px on along the panel's edge either way and fades there.
  const BEAK = { E: 17, D: 16, B: 17, f: 9, t: 4, run: 16 };
  BEAK.H = 2 * (BEAK.B + BEAK.f + BEAK.run); BEAK.cy = BEAK.H / 2;
  function beakEl() {
    if (els.beak) return els.beak;
    const { E, D, B, f, t, run, H, cy } = BEAK, W = E + 4;
    const svg = make('svg', 'lk-beak');
    svg.setAttribute('width', String(W)); svg.setAttribute('height', String(H)); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    const el = (tag, attrs) => { const n = doc.createElementNS(NS, tag); Object.keys(attrs).forEach((k) => n.setAttribute(k, attrs[k])); return n; };
    // the rim's colour fades in along the panel's edge and out again: one gradient down the beak's height
    const id = 'lk-rim-' + Math.random().toString(36).slice(2, 8);
    const grad = el('linearGradient', { id, x1: '0', y1: '0', x2: '0', y2: String(H), gradientUnits: 'userSpaceOnUse' });
    [[0, 0], [run / H, 0], [(run + f) / H, 1], [1 - (run + f) / H, 1], [1 - run / H, 0], [1, 0]].forEach(([o, a]) => {
      const st = el('stop', { offset: String(o), class: 'lk-rim-stop' }); st.style.stopOpacity = String(a); grad.appendChild(st);
    });
    // the fill: the panel's surface, lifted toward cerulean at the tip so that it steps up clearly from the ground
    const lift = el('linearGradient', { id: id + 'f', x1: String(E - D), y1: '0', x2: String(E), y2: '0', gradientUnits: 'userSpaceOnUse' });
    [['0', 'lk-fill-tip'], ['1', 'lk-fill-base']].forEach(([o, c]) => lift.appendChild(el('stop', { offset: o, class: c })));
    const defs = el('defs', {}); defs.append(grad, lift);
    const len = Math.hypot(D, B), ux = -D / len, uy = B / len;                  // from the base's top corner to the tip
    const p = (x, y) => x.toFixed(2) + ',' + y.toFixed(2);
    const a0 = [E, cy - B - f], a1 = [E + ux * f, cy - B + uy * f];            // the top fillet, concave
    const tip = [E - D, cy], t0 = [tip[0] - ux * t, tip[1] - uy * t], t1 = [tip[0] - ux * t, tip[1] + uy * t];
    const b0 = [E + ux * f, cy + B - uy * f], b1 = [E, cy + B + f];             // the bottom fillet
    const edge = 'M' + p(a0[0], a0[1]) + ' Q' + p(E, cy - B) + ' ' + p(a1[0], a1[1]) + ' L' + p(t0[0], t0[1]) + ' Q' + p(tip[0], tip[1]) + ' ' + p(t1[0], t1[1]) +
      ' L' + p(b0[0], b0[1]) + ' Q' + p(E, cy + B) + ' ' + p(b1[0], b1[1]);
    // the fill: the panel's own surface, reaching 4 px into the panel so that no seam shows where they meet
    const fill = el('path', { class: 'lk-fill', d: edge + ' L' + p(W, b1[1]) + ' L' + p(W, a0[1]) + ' Z', fill: 'url(#' + id + 'f)' });
    const rim = el('path', { class: 'lk-line', d: 'M' + p(E, 0.75) + ' L' + p(a0[0], a0[1]) + edge.slice(edge.indexOf(' Q')) + ' L' + p(E, H - 0.75), stroke: 'url(#' + id + ')' });
    svg.append(defs, fill, rim);
    return (els.beak = svg);
  }
  const bracketsEl = () => els.brackets || (els.brackets = make('i', 'lk-brackets'));
  const bandEl = () => els.band || (els.band = make('i', 'lk-band'));

  /** Put an element in a parent at a place; it slides only where asked and where it was already on in that parent. */
  function put(el, parent, style, slide) {
    const moved = el.parentNode !== parent;
    if (moved) { el.classList.remove('is-moving'); parent.insertBefore(el, parent.firstChild); el.removeAttribute('data-on'); }
    const same = Object.keys(style).every((k) => el.style[k] === style[k]);
    if (same && el.hasAttribute('data-on')) return;
    el.classList.toggle('is-moving', !!slide && !moved && el.hasAttribute('data-on'));
    Object.assign(el.style, style);
    if (!el.hasAttribute('data-on')) { void el.getBoundingClientRect(); el.setAttribute('data-on', ''); }
  }
  function hide(el) { if (el) { el.removeAttribute('data-on'); el.classList.remove('is-moving'); } }
  function drop(el) { if (el && el.parentNode) el.parentNode.removeChild(el); }

  /** The brackets: 2 px of ground outside the tile (inset 3 px in its cell), 2 px thick, on whole pixels. */
  function brackets(ctx) {
    const cell = ctx.cell, b = bracketsEl();
    const show = cell && ctx.mode === 'calendar' && cell.classList.contains('ov-day') && cell.getClientRects().length;
    if (!show) { hide(b); return; }
    const host = cell.closest('.ov-grid');
    const hr = host.getBoundingClientRect(), cr = cell.getBoundingClientRect();
    const L = Math.round(cr.left - 1), T = Math.round(cr.top - 1), R = Math.round(cr.right + 1), B = Math.round(cr.bottom + 1);
    b.classList.toggle('is-small', host.classList.contains('ov-bgrid') || cr.height < 56);
    put(b, host, { transform: 'translate(' + (L - hr.left) + 'px,' + (T - hr.top) + 'px)', width: (R - L) + 'px', height: (B - T) + 'px' }, ctx.animate);
  }

  /** Whether the join belongs on screen: two columns and the selected cell on show, on either face of the panel (the
   *  masthead names the selected day on both, so a calm morning on the Month face keeps its join too). */
  const joined = (ctx) => !!(ctx.cell && ctx.panel && !ctx.stacked && ctx.cell.getClientRects().length && (ctx.on || ctx.face === 'month'));

  /** The band behind the week (calendar) or the day's column (timeline), and the beak level with it. */
  function join(ctx) {
    if (!joined(ctx)) { hide(els.band); hide(els.beak); els.cols.forEach(drop); return; }
    const cell = ctx.cell, panel = ctx.panel, tl = ctx.mode === 'timeline';
    const pr = panel.getBoundingClientRect(), cr = cell.getBoundingClientRect();
    let cy = cr.top + cr.height / 2;
    if (tl) {
      hide(els.band);
      const host = cell.closest('.ov-tl');
      if (!host) { hide(els.beak); return; }
      // the day's column, in runs of rows: it starts at the head, stops at the last row, and leaves a gap where the
      // row of what was going on crosses it (graphite's)
      const hr = host.getBoundingClientRect(), L = Math.round(cr.left - 3), R = Math.round(cr.right + 3);
      const runs = []; let cur = null;
      host.querySelectorAll(':scope > .ov-tl-row').forEach((r) => {
        const rr = r.getBoundingClientRect();
        if (!rr.height) return;
        if (r.getAttribute('data-row') === 'going') { cur = null; return; }
        if (!cur) { cur = { top: rr.top, bottom: rr.bottom }; runs.push(cur); } else cur.bottom = rr.bottom;
      });
      runs.forEach((run, i) => {
        const c = els.cols[i] || (els.cols[i] = make('i', 'lk-col'));
        const top = Math.round(run.top - hr.top) - (i === 0 ? 3 : 1), foot = Math.round(run.bottom - hr.top) + 2;
        put(c, host, { transform: 'translate(' + (L - hr.left) + 'px,' + top + 'px)', width: (R - L) + 'px', height: (foot - top) + 'px' }, ctx.animate);
      });
      els.cols.slice(runs.length).forEach(drop);
      // the beak points at the row where the day's mark sits
      const mark = host.querySelector('.ov-tl-row[data-row="day"]');
      if (mark) { const mr = mark.getBoundingClientRect(); cy = mr.top + mr.height / 2; }
    } else {
      els.cols.forEach(drop);
      const host = cell.closest('.ov-grid');
      if (!host) { hide(els.band); hide(els.beak); return; }
      const hr = host.getBoundingClientRect();
      const row = cell.getAttribute('data-row');
      const days = Array.prototype.filter.call(host.querySelectorAll('.ov-day[data-row="' + row + '"]'), (c) => c.getClientRects().length);
      const left = days.reduce((m, c) => Math.min(m, c.getBoundingClientRect().left), cr.left);
      // the calendar card's edge facing the panel: the month's head stands --lk-pad inside it
      const sr = ctx.stage.getBoundingClientRect(), col1 = parseFloat(getComputedStyle(ctx.stage).gridTemplateColumns) || 0;
      const edge = col1 > 0 ? sr.left + col1 : hr.right;
      const L = Math.round(left), T = Math.round(cr.top), R = Math.round(edge), B = Math.round(cr.bottom);
      put(bandEl(), host, { transform: 'translate(' + (L - hr.left) + 'px,' + (T - hr.top) + 'px)', width: (R - L) + 'px', height: (B - T) + 'px' }, ctx.animate);
      cy = (T + B) / 2;
    }
    // the beak: level with the week (or the day's mark), clear of the masthead and the panel's rounded corners
    const head = ctx.head ? ctx.head.getBoundingClientRect() : null;
    const reach = BEAK.B + BEAK.f;
    const lo = Math.max(reach + 20, head ? head.bottom - pr.top + reach + 6 : 0), hi = pr.height - reach - 20;
    const y = Math.max(lo, Math.min(hi, cy - pr.top));
    put(beakEl(), panel, { transform: 'translateY(' + Math.round(y - BEAK.cy) + 'px)' }, ctx.animate);
  }

  /** The weekday head over the selected day's column, marked (look.css colours it). */
  function dowHere(ctx) {
    const scope = ctx.root || doc;
    const col = ctx.mode === 'calendar' && ctx.cell && ctx.cell.classList.contains('ov-day') && !ctx.cell.closest('.ov-bgrid') ? ctx.cell.getAttribute('data-col') : null;
    scope.querySelectorAll('.ov-dow').forEach((dow) => Array.prototype.forEach.call(dow.children, (sp, i) => {
      if (String(i) === col) sp.setAttribute('data-lk-here', ''); else sp.removeAttribute('data-lk-here');
    }));
  }

  // ----------------------------------------------------------------------------------- one height (compose) ----
  /** The live weeks share the height there is but stop at --lk-row-max each, so the stage is capped at what is not a
   *  week plus that, and both cards end together above the window's foot. */
  function cap(ctx) {
    const stage = ctx.stage;
    if (!stage) return;
    const grid = ctx.mode === 'calendar' && ctx.slot ? ctx.slot.querySelector('.ov-grid:not(.ov-bgrid)') : null;
    if (ctx.stacked || !grid) { stage.style.removeProperty('--lk-max'); return; }
    const tracks = (grid.style.gridTemplateRows || '').match(/var\(--ov-row(-small)?\)/g) || [];
    const live = tracks.filter((t) => t === 'var(--ov-row)').length;
    if (!live) { stage.style.removeProperty('--lk-max'); return; }
    const rows = getComputedStyle(grid).gridTemplateRows.split(' ').map(parseFloat);
    let liveNow = 0; tracks.forEach((t, i) => { if (t === 'var(--ov-row)') liveNow += rows[i] || 0; });
    const rest = stage.getBoundingClientRect().height - liveNow;
    const max = parseFloat(getComputedStyle(ctx.root || doc.documentElement).getPropertyValue('--lk-row-max')) || 120;
    const want = Math.round(rest + live * max) + 'px';
    if (stage.style.getPropertyValue('--lk-max') !== want) stage.style.setProperty('--lk-max', want);
  }

  function place(ctx) {
    try { twin(); } catch (e) { /* the rail is the frame's */ }
    if (!ctx) return;
    if (ctx.panel) {
      const tone = ctx.face === 'day' && ctx.day && ctx.day.tone === 'bad' ? 'bad' : '';
      if (tone) ctx.panel.setAttribute('data-lk-tone', tone); else ctx.panel.removeAttribute('data-lk-tone');
    }
    setDate(ctx.head, ctx.animate);
    tighten(ctx.head);
    cap(ctx);
    if (ctx.panel) {
      const pn = ctx.panel;
      fit(pn);
      // the panel's middle cross-fades in after this call: fit again once it has landed
      if (root.requestAnimationFrame) root.requestAnimationFrame(() => fit(pn));
      clearTimeout(place.t); place.t = setTimeout(() => fit(pn), 320);
    }
    dowHere(ctx);
    brackets(ctx);
    join(ctx);
  }

  root.OverviewBinding = { place };
})(window);
