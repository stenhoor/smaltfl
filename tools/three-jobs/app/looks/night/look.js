/*
 * looks/night/look.js: "Night", the bolder one (built from process/looks/night/look.src.js by its build.cjs; the Twin's paths are the
 * brand kit's own, docs/public/twin-mark.svg, put in by the builder).
 *
 * No line between the day and its panel, and nothing drawn across the gutter: the day and its panel are tied by
 * likeness (decisions §1, join-echo). Two shapes that move as one (200 ms on the tokens' ease; reduced motion jumps;
 * nothing moves on load, resize or font load), shown only while the panel shows that day (ctx.on):
 *   brackets  cerulean corner brackets 2 px outside the selected tile, on whole pixels (placed here rather than drawn
 *             on the cell so that its edges never fall on half pixels); the masthead's numeral wears the same
 *             brackets (look.css), the third and last time "where you are" is said
 *   band      a soft cerulean surface behind the selected week, from its first day of the month to its last, flush
 *             with their tiles and rounded at all four corners; its width is set here and nowhere else. In the
 *             timeline, the day's column of the panel's surface, ringed, inside its own column
 * and the panel's head as a masthead: the Day tab's own words wrapped as a date block, the numeral large in a box two
 * digits wide, the rest in Martian Mono. Also: the rail's mark as the Twin; the panel's state for the rose band; the
 * headline stepped down where it would take three lines; the window (decisions §2): the cards end where the rail's
 * last line ends (fill), the calendar's weeks between 84 and 156 px each (cap), a week in which no day needed a look about two thirds
 * of one with pictures and never under 84 px, given back what the cap leaves so the card still ends on that line (quiet), the timeline's rows and a quiet
 * morning's score line grown into the room there is. place(ctx) is idempotent and re-creates whatever the page threw
 * away. Nothing here writes a word or a number: every one shown is the page's own.
 */
(function (root) {
  'use strict';
  const doc = root.document, NS = 'http://www.w3.org/2000/svg';
  // index.html always loads this file; it stands down where another look, or none, was asked for (?look=...)
  if (doc.documentElement.getAttribute('data-look') !== 'night') return;
  const TWIN = ["M10.3 26.64L10.79 26.21L11.28 25.79L11.75 25.38L12.22 25L12.67 24.63L13.11 24.29L13.53 23.98L13.94 23.7L14.34 23.44L14.71 23.22L15.07 23.03L15.4 22.88L15.71 22.75L16 22.66L16.27 22.58L16.52 22.54L16.77 22.51L17 22.5L17.23 22.51L17.48 22.54L17.73 22.58L18 22.66L18.29 22.75L18.6 22.88L18.93 23.03L19.29 23.22L19.66 23.44L20.06 23.7L20.47 23.98L20.89 24.29L21.33 24.63L21.78 25L22.25 25.38L22.72 25.79L23.21 26.21L23.7 26.64L24.21 27.08L24.72 27.52L25.25 27.97L25.78 28.42L26.33 28.86L26.89 29.29L27.47 29.72L28.06 30.12L28.66 30.52L29.29 30.88L29.93 31.23L30.6 31.54L31.29 31.82L32 32.05L32.73 32.24L33.48 32.38L34.23 32.47L35 32.5L35.77 32.47L36.52 32.38L37.27 32.24L38 32.05L38.71 31.82L39.4 31.54L40.07 31.23L40.71 30.88L41.34 30.52L41.94 30.12L42.53 29.72L43.11 29.29L43.67 28.86L44.22 28.42L44.75 27.97L45.28 27.52L45.79 27.08L46.3 26.64L41.7 21.36L41.21 21.79L40.72 22.21L40.25 22.62L39.78 23L39.33 23.37L38.89 23.71L38.47 24.02L38.06 24.3L37.66 24.56L37.29 24.78L36.93 24.97L36.6 25.12L36.29 25.25L36 25.34L35.73 25.42L35.48 25.46L35.23 25.49L35 25.5L34.77 25.49L34.52 25.46L34.27 25.42L34 25.34L33.71 25.25L33.4 25.12L33.07 24.97L32.71 24.78L32.34 24.56L31.94 24.3L31.53 24.02L31.11 23.71L30.67 23.37L30.22 23L29.75 22.62L29.28 22.21L28.79 21.79L28.3 21.36L27.79 20.92L27.28 20.48L26.75 20.03L26.22 19.58L25.67 19.14L25.11 18.71L24.53 18.28L23.94 17.88L23.34 17.48L22.71 17.12L22.07 16.77L21.4 16.46L20.71 16.18L20 15.95L19.27 15.76L18.52 15.62L17.77 15.53L17 15.5L16.23 15.53L15.48 15.62L14.73 15.76L14 15.95L13.29 16.18L12.6 16.46L11.93 16.77L11.29 17.12L10.66 17.48L10.06 17.88L9.47 18.28L8.89 18.71L8.33 19.14L7.78 19.58L7.25 20.03L6.72 20.48L6.21 20.92L5.7 21.36Z","M10.3 42.64L10.79 42.21L11.28 41.79L11.75 41.38L12.22 41L12.67 40.63L13.11 40.29L13.53 39.98L13.94 39.7L14.34 39.44L14.71 39.22L15.07 39.03L15.4 38.88L15.71 38.75L16 38.66L16.27 38.58L16.52 38.54L16.77 38.51L17 38.5L17.23 38.51L17.48 38.54L17.73 38.58L18 38.66L18.29 38.75L18.6 38.88L18.93 39.03L19.29 39.22L19.66 39.44L20.06 39.7L20.47 39.98L20.89 40.29L21.33 40.63L21.78 41L22.25 41.38L22.72 41.79L23.21 42.21L23.7 42.64L24.21 43.08L24.72 43.52L25.25 43.97L25.78 44.42L26.33 44.86L26.89 45.29L27.47 45.72L28.06 46.12L28.66 46.52L29.29 46.88L29.93 47.23L30.6 47.54L31.29 47.82L32 48.05L32.73 48.24L33.48 48.38L34.23 48.47L35 48.5L35.77 48.47L36.52 48.38L37.27 48.24L38 48.05L38.71 47.82L39.4 47.54L40.07 47.23L40.71 46.88L41.34 46.52L41.94 46.12L42.53 45.72L43.11 45.29L43.67 44.86L44.22 44.42L44.75 43.97L45.28 43.52L45.79 43.08L46.3 42.64L41.7 37.36L41.21 37.79L40.72 38.21L40.25 38.62L39.78 39L39.33 39.37L38.89 39.71L38.47 40.02L38.06 40.3L37.66 40.56L37.29 40.78L36.93 40.97L36.6 41.12L36.29 41.25L36 41.34L35.73 41.42L35.48 41.46L35.23 41.49L35 41.5L34.77 41.49L34.52 41.46L34.27 41.42L34 41.34L33.71 41.25L33.4 41.12L33.07 40.97L32.71 40.78L32.34 40.56L31.94 40.3L31.53 40.02L31.11 39.71L30.67 39.37L30.22 39L29.75 38.62L29.28 38.21L28.79 37.79L28.3 37.36L27.79 36.92L27.28 36.48L26.75 36.03L26.22 35.58L25.67 35.14L25.11 34.71L24.53 34.28L23.94 33.88L23.34 33.48L22.71 33.12L22.07 32.77L21.4 32.46L20.71 32.18L20 31.95L19.27 31.76L18.52 31.62L17.77 31.53L17 31.5L16.23 31.53L15.48 31.62L14.73 31.76L14 31.95L13.29 32.18L12.6 32.46L11.93 32.77L11.29 33.12L10.66 33.48L10.06 33.88L9.47 34.28L8.89 34.71L8.33 35.14L7.78 35.58L7.25 36.03L6.72 36.48L6.21 36.92L5.7 37.36Z","M52 27h1a3 3 0 0 1 3 3v4a3 3 0 0 1 -3 3h-1a3 3 0 0 1 -3 -3v-4a3 3 0 0 1 3 -3z"];
  const els = { brackets: null, band: null, cols: [] };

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

  /** Where the masthead and the state would touch, in steps, keeping ONE row as long as it can (rulings 22 of the
   *  second round: one row at 1180 px, with room for the page's way back to the day that waits beside the pill):
   *  1 a tighter masthead; 2 the minutes beside a pill folded away (kept in the pill's title); 3 beside the way back a
   *  past day's state its glyph alone; only then 4, the state on its own line above. The Month tab keeps its glyph and
   *  its word at every level (rulings-4 17: one form; the glyph alone only on a phone, by width in the look's CSS).
   *  The right side is whatever the head holds beside its tabs (the state, and any mark the page puts next to it). */
  function tighten(head) {
    if (!head || !head.getClientRects().length) return;
    const tabs = head.querySelectorAll('.k-tab');
    const right = Array.prototype.filter.call(head.children, (el) => !el.classList.contains('k-tabs') && el.getClientRects().length);
    head.removeAttribute('data-lk-tight');
    if (!right.length || !tabs.length) return;
    const leftOf = () => Math.min.apply(null, right.map((el) => {
      // the state's own box spans its room; its first child that shows is where it starts
      const kids = Array.prototype.filter.call(el.children, (k) => k.getClientRects().length && getComputedStyle(k).position !== 'absolute');
      return kids.length ? Math.min.apply(null, kids.map((k) => k.getBoundingClientRect().left)) : el.getBoundingClientRect().left;
    }));
    const clash = () => tabs[tabs.length - 1].getBoundingClientRect().right + 10 > leftOf();
    if (!clash()) return;
    for (const level of ['1', '2', '3', '4']) {
      head.setAttribute('data-lk-tight', level);
      if (!clash()) break;
    }
    // the minutes folded at 2 and 3 stay in the pill's title
    const pill = head.querySelector('.ov-p-pill'), clock = head.querySelector('.ov-p-clock');
    if (pill && clock) {
      if (pill.dataset.lkTitle == null) pill.dataset.lkTitle = pill.getAttribute('title') || '';
      pill.setAttribute('title', /^[23]$/.test(head.getAttribute('data-lk-tight') || '') ? (pill.dataset.lkTitle + ' · ' + clock.textContent).replace(/^ · /, '') : pill.dataset.lkTitle);
    }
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
    const was = hl.getAttribute('data-lk-fit');
    hl.removeAttribute('data-lk-fit');
    for (let i = 1; i <= 3 && lines() > 2; i++) hl.setAttribute('data-lk-fit', String(i));
    // a headline that changed its size changed the panel's height: the page fits the panel again (its bubbling event)
    if (hl.getAttribute('data-lk-fit') !== was && root.CustomEvent) hl.dispatchEvent(new root.CustomEvent('ov-part-drawn', { bubbles: true }));
  }

  // ------------------------------------------------------------------------------------- brackets and band ----
  function make(tag, cls) {
    const el = doc.createElement(tag);
    el.setAttribute('class', cls); el.setAttribute('aria-hidden', 'true');
    return el;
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

  /** Whether the day is the panel's subject: the Day face, its cell on show. A panel on the month (the Month tab, a
   *  quiet morning) names no day, so the calendar brackets none and bands none: the two never disagree. */
  const dayFace = (ctx) => !!(ctx.cell && ctx.face !== 'month' && ctx.cell.getClientRects().length);

  /** The brackets: 2 px of ground outside the tile (inset 3 px in its cell), 2 px thick, on whole pixels. */
  function brackets(ctx) {
    const cell = ctx.cell, b = bracketsEl();
    const show = dayFace(ctx) && ctx.mode === 'calendar' && cell.classList.contains('ov-day');
    if (!show) { hide(b); return; }
    const host = cell.closest('.ov-grid');
    const hr = host.getBoundingClientRect(), cr = cell.getBoundingClientRect();
    const L = Math.round(cr.left - 1), T = Math.round(cr.top - 1), R = Math.round(cr.right + 1), B = Math.round(cr.bottom + 1);
    b.classList.toggle('is-small', host.classList.contains('ov-bgrid') || cr.height < 56);
    put(b, host, { transform: 'translate(' + (L - hr.left) + 'px,' + (T - hr.top) + 'px)', width: (R - L) + 'px', height: (B - T) + 'px' }, ctx.animate);
  }

  /** How far a cell's tile stands inside it (its ::before's inset), so that the band can end flush with a raised tile. */
  function tileInset(cell) {
    const v = parseFloat(getComputedStyle(cell, '::before').left);
    return Number.isFinite(v) && v > 0 && v < 12 ? v : 0;
  }

  /** The band behind the week (calendar) or the day's column (timeline): two columns, the Day face, the cell on show. */
  function join(ctx) {
    if (!ctx.on || ctx.stacked || !dayFace(ctx)) { hide(els.band); els.cols.forEach(drop); return; }
    const cell = ctx.cell, cr = cell.getBoundingClientRect();
    if (ctx.mode === 'timeline') {
      hide(els.band);
      const host = cell.closest('.ov-tl');
      if (!host) { els.cols.forEach(drop); return; }
      // the day's column, in runs of rows: it starts at the day's row (under the numerals, which are wider than a
      // column and which it would cut), stops at the last row, and leaves a gap where the row of what was going on
      // crosses it; 1 px either side of the day's own box and no more, so that its ring stays in its column
      const hr = host.getBoundingClientRect(), L = Math.round(cr.left) - 1, R = Math.round(cr.right) + 1;
      const runs = []; let cur = null;
      host.querySelectorAll(':scope > .ov-tl-row').forEach((r) => {
        const rr = r.getBoundingClientRect();
        if (!rr.height) return;
        if (r.getAttribute('data-row') === 'head') return;
        if (r.getAttribute('data-row') === 'going') { cur = null; return; }
        if (!cur) { cur = { top: rr.top, bottom: rr.bottom }; runs.push(cur); } else cur.bottom = rr.bottom;
      });
      runs.forEach((run, i) => {
        const c = els.cols[i] || (els.cols[i] = make('i', 'lk-col'));
        const top = Math.round(run.top - hr.top) - (i === 0 ? 3 : 1), foot = Math.round(run.bottom - hr.top) + 2;
        put(c, host, { transform: 'translate(' + (L - hr.left) + 'px,' + top + 'px)', width: (R - L) + 'px', height: (foot - top) + 'px' }, ctx.animate);
      });
      els.cols.slice(runs.length).forEach(drop);
      return;
    }
    els.cols.forEach(drop);
    const host = cell.closest('.ov-grid');
    if (!host || host.classList.contains('ov-bgrid')) { hide(els.band); return; }
    const hr = host.getBoundingClientRect();
    const row = cell.getAttribute('data-row');
    const days = Array.prototype.filter.call(host.querySelectorAll(':scope > .ov-day[data-row="' + row + '"]'), (c) => c.getClientRects().length);
    if (!days.length) { hide(els.band); return; }
    // the band's width, set here once: from the week's first day of the month to its last, flush with their tiles
    const inset = tileInset(cell);
    const left = days.reduce((m, c) => Math.min(m, c.getBoundingClientRect().left), Infinity) + inset;
    const right = days.reduce((m, c) => Math.max(m, c.getBoundingClientRect().right), -Infinity) - inset;
    const L = Math.round(left), T = Math.round(cr.top), R = Math.round(right), B = Math.round(cr.bottom);
    put(bandEl(), host, { transform: 'translate(' + (L - hr.left) + 'px,' + (T - hr.top) + 'px)', width: Math.max(0, R - L) + 'px', height: (B - T) + 'px' }, ctx.animate);
  }

  // ------------------------------------------------------------------------------------------- the window ----
  /** The cards end where the rail's last line ends: the overview's foot padding is the room between the view's foot
   *  and that line (look.css reads it, from 1024 px). Measured, since the rail's foot is the frame's. */
  function foot(ctx) {
    const html = doc.documentElement, view = ctx.root && ctx.root.parentElement;
    const rail = doc.querySelector('.sh-rail');
    if (!view || ctx.stacked || !rail || !rail.getClientRects().length) { html.style.removeProperty('--lk-foot'); return; }
    let low = 0;
    rail.querySelectorAll('*').forEach((el) => {
      if (el.children.length) return;
      const r = el.getBoundingClientRect();
      if (r.height && r.width && r.bottom > low) low = r.bottom;
    });
    if (!low) { html.style.removeProperty('--lk-foot'); return; }
    const pad = Math.max(8, Math.round(view.getBoundingClientRect().bottom - low)) + 'px';
    if (html.style.getPropertyValue('--lk-foot') !== pad) html.style.setProperty('--lk-foot', pad);
  }

  const TRACK = /var\(--(?:ov-row(?:-small)?|lk-row-quiet)\)/g;
  /** The calendar's own grid (not the month before's), where the month shows as a calendar. */
  const calGrid = (ctx) => (ctx.mode === 'calendar' && ctx.slot ? ctx.slot.querySelector('.ov-grid:not(.ov-bgrid)') : null);

  /** Quiet weeks are shorter (rulings 14): a live week in which no day needed a look (each of its days as usual, to
   *  come or outside the month: none carries the page's data-raised) takes the track --lk-row-quiet, which look.css
   *  sets to about two thirds of a week with pictures and never under --lk-row-min; the weeks that matter get the
   *  height. Read from the page's own attributes alone. A young month and one column keep the page's own tracks. */
  function quiet(ctx) {
    const grid = calGrid(ctx);
    if (!grid) return;
    const now = grid.style.gridTemplateRows || '';
    const tracks = now.match(TRACK) || [];
    if (!tracks.length) return;
    const own = !ctx.stacked && !grid.hasAttribute('data-young') && getComputedStyle(grid).getPropertyValue('--lk-row-quiet').trim() !== '';
    const raised = {};
    grid.querySelectorAll(':scope > .ov-day[data-raised]').forEach((c) => { raised[c.getAttribute('data-row')] = true; });
    const want = tracks.map((t, r) => {
      if (t === 'var(--ov-row-small)') return t;
      return own && !raised[String(r)] ? 'var(--lk-row-quiet)' : 'var(--ov-row)';
    }).join(' ');
    // every week quiet (a month with nothing raised): the weeks stay as the page has them, all alike
    const all = want.indexOf('var(--ov-row)') < 0 ? want.replace(/var\(--lk-row-quiet\)/g, 'var(--ov-row)') : want;
    if (all !== now) grid.style.gridTemplateRows = all;
  }

  /** The live weeks share the height there is but stop at --lk-row-max each (a quiet week at its own share of that),
   *  so the stage is capped at what is not a week plus that, and past the cap the rest stays as an even band under
   *  both cards (never centred). */
  function cap(ctx) {
    const stage = ctx.stage;
    if (!stage) return;
    const grid = calGrid(ctx);
    const off = () => { stage.style.removeProperty('--lk-max'); if (grid) grid.style.removeProperty('--lk-row-quiet'); };
    if (ctx.stacked || !grid) { off(); return; }
    const tracks = (grid.style.gridTemplateRows || '').match(TRACK) || [];
    const isLive = (t) => t !== 'var(--ov-row-small)';
    const busy = tracks.filter((t) => t === 'var(--ov-row)').length, calm = tracks.filter((t) => t === 'var(--lk-row-quiet)').length;
    if (!busy && !calm) { off(); return; }
    // the room the weeks would have uncapped, measured with the cap and any quiet stretch taken off (one layout, no paint)
    off();
    const rows = getComputedStyle(grid).gridTemplateRows.split(' ').map(parseFloat);
    let room = 0; tracks.forEach((t, i) => { if (isLive(t)) room += rows[i] || 0; });
    const rest = stage.getBoundingClientRect().height - room;
    const cs = getComputedStyle(ctx.root || doc.documentElement);
    const max = parseFloat(cs.getPropertyValue('--lk-row-max')) || 156;
    const share = parseFloat(cs.getPropertyValue('--lk-quiet-share')) || 0.7;
    // uncapped, a week with pictures would be room / (busy + share x calm): under the cap, nothing to do
    const each = room / (busy + share * calm);
    let want = '', q = '';
    if (each > max + 0.5) {
      // capped: the weeks with pictures stop at the cap; a quiet week takes back what is left, up to the cap itself, so
      // that the card still ends on the rail's last line wherever it can (and past that the band stays under both)
      const quietH = calm ? Math.min(max, Math.max(share * max, (room - busy * max) / calm)) : 0;
      want = Math.round(rest + busy * max + calm * quietH) + 'px';
      if (calm) q = 'minmax(var(--lk-row-min), ' + (quietH / max).toFixed(4) + 'fr)';
    }
    if (q) grid.style.setProperty('--lk-row-quiet', q);
    if (want) stage.style.setProperty('--lk-max', want);
  }

  /** The timeline's card is as tall as the panel: its file and flow rows grow into the room (to 16 px more each), and
   *  what is left stays under the last row. */
  function tlRows(ctx) {
    const tl = ctx.mode === 'timeline' && ctx.slot ? ctx.slot.querySelector('.ov-tl') : null;
    if (!tl) return;
    if (ctx.stacked) { tl.style.removeProperty('--lk-tl-grow'); return; }
    const rows = Array.prototype.filter.call(tl.querySelectorAll(':scope > .ov-tl-row'), (r) => r.getClientRects().length);
    const grow = rows.filter((r) => /^(file|flow)$/.test(r.getAttribute('data-row') || ''));
    if (!rows.length || !grow.length) return;
    const had = parseFloat(tl.style.getPropertyValue('--lk-tl-grow')) || 0;
    const tr = tl.getBoundingClientRect(), pad = parseFloat(getComputedStyle(tl).paddingBottom) || 0;
    const free = tr.bottom - pad - rows[rows.length - 1].getBoundingClientRect().bottom + had * grow.length;
    const each = Math.max(0, Math.min(16, Math.floor(free / grow.length)));
    if (each !== had) tl.style.setProperty('--lk-tl-grow', each + 'px');
  }

  // (A quiet morning's Month face is fitted by the page itself, views/home.js fitMonth: the score's chart from 84 px at
  // rest to 300 px in the room left, the gaps and the thumbnails giving way first where the window is short.)

  function place(ctx) {
    try { twin(); } catch (e) { /* the rail is the frame's */ }
    if (!ctx) return;
    if (ctx.panel) {
      const tone = ctx.face === 'day' && ctx.day && ctx.day.tone === 'bad' ? 'bad' : '';
      if (tone) ctx.panel.setAttribute('data-lk-tone', tone); else ctx.panel.removeAttribute('data-lk-tone');
    }
    setDate(ctx.head, ctx.animate);
    tighten(ctx.head);
    foot(ctx);
    quiet(ctx);
    // the cap measures what is not a week from the stage as it stands, so a line added under the weeks (the key) is
    // taken in on a second look; it settles in two
    for (let i = 0; i < 3; i++) { const was = ctx.stage && ctx.stage.style.getPropertyValue('--lk-max'); cap(ctx); if (!ctx.stage || ctx.stage.style.getPropertyValue('--lk-max') === was) break; }
    tlRows(ctx);
    if (ctx.panel) {
      const pn = ctx.panel;
      const settle = () => { fit(pn); };
      settle();
      // the panel's middle cross-fades in after this call: fit again once it has landed
      if (root.requestAnimationFrame) root.requestAnimationFrame(settle);
      clearTimeout(place.t); place.t = setTimeout(settle, 320);
    }
    brackets(ctx);
    join(ctx);
  }

  root.OverviewBinding = { place };
})(window);
