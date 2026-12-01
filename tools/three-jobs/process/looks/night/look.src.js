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
  const TWIN = __TWIN__;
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
