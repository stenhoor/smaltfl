/*
 * join-none: the control for the join. The beak is gone (try.css hides it) and the week's band is clipped to the
 * calendar: it runs from the week's first day of the month to its last day's right edge, rounded at both ends,
 * where the look ran it on through the card's padding to the card's edge. Nothing crosses the gutter.
 * It wraps window.OverviewBinding.place (the look's), which home.js reads on every draw.
 */
(function (root) {
  'use strict';
  const doc = root.document;
  if (doc.documentElement.getAttribute('data-look') !== 'night') return;
  const own = root.OverviewBinding;
  if (!own || typeof own.place !== 'function' || own.place.joinNone) return;
  const orig = own.place;

  /** The band, ended at the last day of its week (whichever of the week's cells stand there). */
  function clip(ctx) {
    if (!ctx || ctx.mode !== 'calendar' || !ctx.cell) return;
    const host = ctx.cell.closest('.ov-grid');
    const band = host && host.querySelector(':scope > .lk-band[data-on]');
    if (!band) return;
    const row = ctx.cell.getAttribute('data-row');
    const days = Array.prototype.filter.call(host.querySelectorAll(':scope > .ov-day[data-row="' + row + '"]'), (c) => c.getClientRects().length);
    if (!days.length) return;
    const hr = host.getBoundingClientRect();
    const left = days.reduce((m, c) => Math.min(m, c.getBoundingClientRect().left), Infinity);
    const right = days.reduce((m, c) => Math.max(m, c.getBoundingClientRect().right), -Infinity);
    const w = Math.max(0, Math.round(right) - Math.round(left)) + 'px';
    if (band.style.width !== w) band.style.width = w;
    void hr;
  }

  function place(ctx) {
    orig(ctx);
    try { clip(ctx); } catch (e) { if (root.console) root.console.error('join-none', e); }
  }
  place.joinNone = true;
  own.place = place;
})(window);
