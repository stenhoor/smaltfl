/*
 * looks/daylight/look.js: "Colour fields". No wire between the selected day and the panel: the cell's cerulean state,
 * a faint band behind its week, the panel's head as a field of the day's state, and the day set large on that field
 * with the same cerulean chip the cell wears. place(ctx) is idempotent: it keeps its elements, moves them, and makes
 * them again where the page threw them away. Every number and word it shows is ctx.day's.
 */
(function (root) {
  'use strict';
  const doc = root.document;
  let lastY = null, lastGrid = null;

  /** The tone of the panel's field: rose while the day waits, cerulean for a day that arrived, the month's own on Month. */
  function toneOf(ctx) {
    if (ctx.face === 'month') return 'month';
    const d = ctx.day;
    if (!d) return '';
    if (d.tone === 'bad') return 'bad';
    if (d.toCome || d.outcome === 'toCome' || d.outcome === 'notArrived') return '';
    return 'here';
  }

  /** The faint band behind the selected week, in the calendar's grid; it slides when the week changes. */
  function band(ctx) {
    const cell = ctx.cell, grid = cell && cell.closest('.ov-grid');
    const show = ctx.mode === 'calendar' && !ctx.stacked && grid && cell.getClientRects().length;
    doc.querySelectorAll('.lk-band').forEach((b) => { if (!show || b.parentNode !== grid) b.remove(); });
    doc.querySelectorAll('.ov-grid[data-lk-week]').forEach((g) => { if (!show || g !== grid) g.removeAttribute('data-lk-week'); });
    if (!show) { lastY = null; return; }
    grid.setAttribute('data-lk-week', cell.getAttribute('data-row') || '');
    let b = grid.querySelector(':scope > .lk-band');
    const fresh = !b;
    if (fresh) { b = doc.createElement('i'); b.className = 'lk-band'; b.setAttribute('aria-hidden', 'true'); grid.insertBefore(b, grid.firstChild); }
    const y = cell.offsetTop, hgt = cell.offsetHeight;
    if (fresh) {
      b.classList.add('is-still');
      b.style.transform = 'translateY(' + (lastGrid === grid && lastY != null ? lastY : y) + 'px)';
      b.style.height = hgt + 'px';
      void b.offsetHeight;
      b.classList.remove('is-still');
    }
    if (!ctx.animate) b.classList.add('is-still');
    b.style.transform = 'translateY(' + y + 'px)';
    b.style.height = hgt + 'px';
    b.setAttribute('data-on', '');
    if (!ctx.animate) { void b.offsetHeight; b.classList.remove('is-still'); }
    lastY = y; lastGrid = grid;
  }

  /** The day, large, on the head's field: its numeral, its weekday and month (ctx.day's own words). */
  function date(ctx) {
    const head = ctx.head;
    if (!head) return;
    let el = head.querySelector(':scope > .lk-date');
    const want = ctx.face === 'day' && !ctx.stacked && ctx.day && ctx.day.d;
    if (!want) { if (el) el.remove(); return; }
    const d = ctx.day, n = String(Number(d.d.slice(8, 10)));
    const words = String(d.label || '').split(/\s+/);
    const key = d.d;
    if (el && el.dataset.d === key) return;
    if (!el) { el = doc.createElement('div'); el.className = 'lk-date'; el.setAttribute('aria-hidden', 'true'); head.appendChild(el); }
    el.dataset.d = key;
    el.textContent = '';
    const b = doc.createElement('b'); b.className = 'lk-date-n num'; b.textContent = n;
    const w = doc.createElement('span'); w.className = 'lk-date-w';
    [words[0], words[1]].filter(Boolean).forEach((t) => { const s = doc.createElement('span'); s.textContent = t; w.appendChild(s); });
    el.appendChild(b); el.appendChild(w);
    if (ctx.animate) { el.classList.remove('is-new'); void el.offsetWidth; el.classList.add('is-new'); }
  }

  /** The selected cell lands: its tile settles once when the selection has just changed. */
  function pop(ctx) {
    const c = ctx.cell;
    if (!c || !ctx.animate) return;
    c.classList.remove('lk-pop'); void c.offsetWidth; c.classList.add('lk-pop');
    setTimeout(() => c.classList.remove('lk-pop'), 400);
  }

  root.OverviewBinding = {
    place(ctx) {
      if (!ctx || !ctx.panel) return;
      const t = toneOf(ctx);
      if (t) ctx.panel.setAttribute('data-lk-tone', t); else ctx.panel.removeAttribute('data-lk-tone');
      band(ctx);
      date(ctx);
      pop(ctx);
    }
  };
})(window);
