/*
 * join-edge: join-echo (the beak gone, the week's band clipped to the calendar, the cell's brackets echoed round the
 * masthead's numeral) plus a lit edge: a 3 px cerulean bar inside the panel's left border, level with the selected
 * week, from the week's top + 12 px to its foot - 12 px, kept 24 px clear of the panel's rounded corners. It moves in
 * 160 ms where the page asks for motion (never on load, resize or under reduced motion) and is hidden when the cards
 * stack, when the panel shows the month, in the timeline (a day is a column there: the bar would run the panel's
 * whole height and say nothing the column does not), and when the week lies outside the panel's height.
 * It wraps window.OverviewBinding.place (the look's), which home.js reads on every draw.
 */
(function (root) {
  'use strict';
  const doc = root.document;
  if (doc.documentElement.getAttribute('data-look') !== 'night') return;
  const own = root.OverviewBinding;
  if (!own || typeof own.place !== 'function' || own.place.joinEdge) return;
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

  const INSET = 12, CLEAR = 24, MIN = 16;
  let bar = null;
  function barEl() {
    if (bar) return bar;
    bar = doc.createElement('i');
    bar.className = 'join-edge-bar'; bar.setAttribute('aria-hidden', 'true');
    return bar;
  }
  function hideBar() { if (bar) { bar.removeAttribute('data-on'); bar.classList.remove('is-moving'); } }

  /** The bar level with the selected week, inside the panel's left border. */
  function edge(ctx) {
    const cell = ctx && ctx.cell, panel = ctx && ctx.panel;
    if (!ctx || !ctx.on || ctx.stacked || ctx.face !== 'day' || ctx.mode !== 'calendar' || !cell || !panel || !cell.classList.contains('ov-day') || !cell.getClientRects().length) { hideBar(); return; }
    const pr = panel.getBoundingClientRect(), cr = cell.getBoundingClientRect();
    const top = Math.max(CLEAR, Math.round(cr.top - pr.top) + INSET);
    const foot = Math.min(Math.round(pr.height) - CLEAR, Math.round(cr.bottom - pr.top) - INSET);
    if (foot - top < MIN) { hideBar(); return; }
    const b = barEl();
    const moved = b.parentNode !== panel;
    if (moved) { b.classList.remove('is-moving'); b.removeAttribute('data-on'); panel.appendChild(b); }
    const style = { transform: 'translateY(' + top + 'px)', height: (foot - top) + 'px' };
    const same = b.style.transform === style.transform && b.style.height === style.height;
    if (same && b.hasAttribute('data-on')) return;
    b.classList.toggle('is-moving', !!ctx.animate && !moved && b.hasAttribute('data-on'));
    Object.assign(b.style, style);
    if (!b.hasAttribute('data-on')) { void b.getBoundingClientRect(); b.setAttribute('data-on', ''); }
  }

  function place(ctx) {
    orig(ctx);
    try { edge(ctx); } catch (e) { if (root.console) root.console.error('join-edge', e); }
    try { clip(ctx); } catch (e) { if (root.console) root.console.error('join-edge', e); }
  }
  place.joinEdge = true;
  own.place = place;
})(window);
