/*
 * join-echo: the selected cell's corner brackets echoed round the masthead's day numeral, in place of the small
 * cerulean chip (try.css draws them; only on the Day face, so a quiet morning's Month face echoes nothing). As in
 * join-none, the beak is gone and the week's band is clipped to the calendar: from the week's first day of the month
 * to its last day's right edge, rounded at both ends. Nothing crosses the gutter. It wraps
 * window.OverviewBinding.place (the look's), which home.js reads on every draw.
 */
(function (root) {
  'use strict';
  const doc = root.document;
  if (doc.documentElement.getAttribute('data-look') !== 'night') return;
  const own = root.OverviewBinding;
  if (!own || typeof own.place !== 'function' || own.place.joinEcho) return;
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
    try { clip(ctx); } catch (e) { if (root.console) root.console.error('join-echo', e); }
  }
  place.joinEcho = true;
  own.place = place;
})(window);
