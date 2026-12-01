/* looks/compose/look.js: this look is the composition alone, so the join is left out of it (the page hides its
   own line and notch while a binding is set, and this one draws none; the ring on the cell stays, home.css).

   One thing CSS cannot count: how many weeks of the month on show are live (the script gives a week wholly to
   come a short track, --ov-row-small). The live weeks share the height there is but stop at --lk-row-max each, so
   the stage is capped at what is not a week, plus that. Called after every draw and resize; idempotent. */
(function (root) {
  'use strict';
  const doc = root.document;
  function cap(ctx) {
    const stage = ctx && ctx.stage;
    if (!stage) return;
    const grid = ctx.mode === 'calendar' && ctx.slot ? ctx.slot.querySelector('.ov-grid:not(.ov-bgrid)') : null;
    // one column, the timeline, or a young month (the month before takes what is left): no cap
    if (ctx.stacked || !grid || stage.querySelector('.ov-before')) { stage.style.removeProperty('--lk-max'); return; }
    const tracks = (grid.style.gridTemplateRows || '').match(/var\(--ov-row(-small)?\)/g) || [];
    const live = tracks.filter((t) => t === 'var(--ov-row)').length;
    if (!live) { stage.style.removeProperty('--lk-max'); return; }
    // what is not a live week: the stage's height less the live weeks' height as drawn now
    const rows = getComputedStyle(grid).gridTemplateRows.split(' ').map(parseFloat);
    let liveNow = 0; tracks.forEach((t, i) => { if (t === 'var(--ov-row)') liveNow += rows[i] || 0; });
    const rest = stage.getBoundingClientRect().height - liveNow;
    const max = parseFloat(getComputedStyle(doc.documentElement).getPropertyValue('--lk-row-max')) || 136;
    stage.style.setProperty('--lk-max', Math.round(rest + live * max) + 'px');
  }
  root.OverviewBinding = { place: cap };
})(window);
