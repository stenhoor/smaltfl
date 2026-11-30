/*
 * looks/join-lens/look.js: "The lens". No line joins the selected day to its panel: the panel's head opens with a twin
 * of the selected cell (its numeral, its wash, its glyph, its ticks drawn larger), ringed in the selection's colour as
 * the cell is. Seeing the same object twice, small in its place and large at the head of what is said about it, is the
 * join. On a new selection the twin grows out of the cell (a ghost tile flies from the cell's rectangle to the twin's,
 * transform and opacity only, ~260 ms), and after that nothing connects them but likeness.
 *
 * Everything shown comes from ctx.day and the page itself (the cell's own glyph and flag are cloned); no word is added.
 */
(function (root) {
  'use strict';
  const doc = root.document;
  const TICKS_SCALE = 1.25;                 // the strip, magnified: the cell's 2 px ticks drawn at 2.5 px, 14 px tall at 17.5

  const mem = { twin: null, key: null, shown: null, ghost: null, anims: [] };
  const reduced = () => !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const h = (tag, cls, attrs) => {
    const el = doc.createElement(tag);
    if (cls) el.className = cls;
    if (attrs) Object.keys(attrs).forEach((k) => { if (attrs[k] !== null && attrs[k] !== undefined && attrs[k] !== false) el.setAttribute(k, attrs[k] === true ? '' : attrs[k]); });
    return el;
  };

  /** What makes one twin differ from another: a new key draws it again. */
  const keyOf = (ctx) => {
    const d = ctx.day || {};
    return [d.d, d.outcome, d.tone, d.isToday ? 1 : 0, (d.ticks || []).map((t) => (t.state || '') + (t.tone || '')).join(','), ctx.mode].join('|');
  };

  /** The twin: the selected cell as it is, a size up. Its parts are the cell's own (cloned) or drawn from ctx.day. */
  function build(ctx) {
    const day = ctx.day, cell = ctx.cell, ds = (cell && cell.dataset) || {};
    const raised = ds.raised === 'true' || ds.raised === '' || (cell && cell.hasAttribute('data-raised') && ds.raised !== 'false');
    const el = h('div', 'lk-twin', {
      'aria-hidden': 'true', 'data-tone': day.tone === 'bad' ? 'bad' : null, 'data-today': day.isToday ? '' : null,
      'data-raised': raised ? '' : null, 'data-out': day.outcome || null,
    });
    const top = h('span', 'lk-twin-top');
    const n = h('span', 'lk-twin-n num');
    n.textContent = String(day.dom !== undefined ? day.dom : Number(String(day.d).slice(8)));
    top.appendChild(n);
    const flag = cell && cell.querySelector('.ov-day-flag');
    if (flag) top.appendChild(flag.cloneNode(true));
    el.appendChild(top);
    const glyph = cell && cell.querySelector('.ov-glyph');
    if (glyph) {
      const g = glyph.cloneNode(true);
      g.setAttribute('width', '16'); g.setAttribute('height', '16');
      g.classList.add('lk-twin-glyph');
      el.appendChild(g);
    }
    const Charts = root.Charts;
    if (Charts && Charts.ticks && day.ticks && day.ticks.length) {
      const box = h('span', 'lk-twin-ticks');
      try { box.appendChild(Charts.ticks(day.ticks)); } catch (e) { /* no strip: the numeral and the wash still say the day */ }
      el.appendChild(box);
    }
    return el;
  }

  function stopMotion() {
    mem.anims.forEach((a) => { try { a.cancel(); } catch (e) { /* gone */ } });
    mem.anims = [];
    if (mem.ghost) { mem.ghost.remove(); mem.ghost = null; }
  }

  /** The tile a cell draws: a calendar cell's ::before is inset 3 px; a timeline day is its own box. */
  function tileRect(cell) {
    const r = cell.getBoundingClientRect();
    if (cell.classList.contains('ov-day')) return { left: r.left + 3, top: r.top + 3, width: r.width - 6, height: r.height - 6 };
    return { left: r.left, top: r.top, width: r.width, height: r.height };
  }

  /** The twin grows out of the cell: a ghost tile, in the cell's wash and the selection's ring, flies from the cell's
   *  rectangle to the twin's while the twin's own marks come up under it. Transform and opacity only. */
  function grow(ctx, twin) {
    stopMotion();
    const stage = ctx.stage, cell = ctx.cell;
    if (!stage || !cell || !twin.isConnected) return;
    const sr = stage.getBoundingClientRect(), tr = twin.getBoundingClientRect(), cr = tileRect(cell);
    if (!tr.width || !tr.height || !cr.width || !cr.height) return;
    const ghost = h('div', 'lk-ghost', { 'aria-hidden': 'true', 'data-tone': twin.getAttribute('data-tone'), 'data-today': twin.getAttribute('data-today') });
    Object.assign(ghost.style, { left: (tr.left - sr.left) + 'px', top: (tr.top - sr.top) + 'px', width: tr.width + 'px', height: tr.height + 'px' });
    stage.appendChild(ghost);
    mem.ghost = ghost;
    const from = 'translate(' + (cr.left - tr.left) + 'px,' + (cr.top - tr.top) + 'px) scale(' + (cr.width / tr.width) + ',' + (cr.height / tr.height) + ')';
    const ease = 'cubic-bezier(.22, 1, .36, 1)', T = 280 * (root.__lkSlow || 1);   // __lkSlow: only for looking at the motion frame by frame
    // the easing is the move's own (per keyframe), so that the fade keeps to real time: the tile arrives at 55%, then
    // hands over to the twin, whose marks come up under it from 30%
    const a = ghost.animate([
      { transform: from, opacity: 1, easing: ease },
      { transform: 'none', opacity: 1, offset: 0.55 },
      { transform: 'none', opacity: 0 },
    ], { duration: T, easing: 'linear' });
    const b = twin.animate([{ opacity: 0 }, { opacity: 0, offset: 0.3 }, { opacity: 1, offset: 0.85 }, { opacity: 1 }], { duration: T, easing: 'linear' });
    mem.anims = [a, b];
    a.finished.then(() => { if (mem.ghost === ghost) { ghost.remove(); mem.ghost = null; } }, () => {});
  }

  function place(ctx) {
    const head = ctx.head;
    if (!ctx.on || ctx.face !== 'day' || !ctx.day || !head) {
      stopMotion();
      if (mem.twin && mem.twin.parentNode) mem.twin.remove();
      if (head) head.classList.remove('lk-headed');
      mem.shown = null;
      return;
    }
    const key = keyOf(ctx);
    if (!mem.twin || mem.key !== key) { mem.twin = build(ctx); mem.key = key; }
    const twin = mem.twin;
    if (twin.parentNode !== head || head.firstChild !== twin) head.insertBefore(twin, head.firstChild);
    head.classList.add('lk-headed');
    const moved = mem.shown !== ctx.day.d;
    mem.shown = ctx.day.d;
    if (ctx.animate && moved && !reduced()) grow(ctx, twin);
    else if (ctx.animate && moved && reduced()) {
      // reduced motion: the twin is simply there, a short fade at most
      stopMotion();
      mem.anims = [twin.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120 * (root.__lkSlow || 1), easing: 'linear' })];
    }
  }

  root.OverviewBinding = { place };
})(window);
