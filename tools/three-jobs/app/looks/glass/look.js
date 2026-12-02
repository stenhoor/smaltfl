/*
 * looks/glass/look.js: "Cobalt glass and light". No wire between the selected day and the panel: the selected cell is
 * lit in cerulean (look.css) and the panel's head is lit by the day's state. This file only says which light the panel
 * takes (rose while the selected day waits, cerulean otherwise) and replays the light once where the selection moved.
 * Every value it reads is the page's own (ctx.day.tone).
 */
(function (root) {
  'use strict';
  let first = true;
  const replay = (el) => { if (!el) return; el.classList.remove('lk-arrive'); void el.offsetWidth; el.classList.add('lk-arrive'); };
  root.OverviewBinding = {
    place(ctx) {
      const pn = ctx && ctx.panel;
      if (!pn) return;
      const light = ctx.day && ctx.day.tone === 'bad' ? 'bad' : 'calm';
      if (pn.getAttribute('data-lk-light') !== light) pn.setAttribute('data-lk-light', light);
      if (first && ctx.stage) {
        // the day that waits fades in once, when the page first opens
        first = false;
        ctx.stage.classList.add('lk-first');
        root.setTimeout(() => { if (ctx.stage) ctx.stage.classList.remove('lk-first'); }, 600);
      }
      if (ctx.animate) {
        replay(pn);
        if (ctx.cell) replay(ctx.cell);
        const strip = ctx.root && ctx.root.querySelector('.ov-wk-day[aria-pressed="true"]');
        if (strip) replay(strip);
      }
    }
  };
})(window);
