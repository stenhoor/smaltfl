/* join-chip: one surface, one chip (look.css says what it is).
   The page calls OverviewBinding.place(ctx) after every draw, selection, face change, resize and font load. It keeps
   three things, each made again if the page threw it away:
     .lk-chip    one chip in the stage, before the selected cell's numeral (in the timeline: above the day's column);
                 it slides to the new cell when the selection changes, and snaps on a resize or a change of mode
     .lk-tchip   the chip before the date in the panel's Day tab (the head is redrawn on every selection)
     .lk-col     in the timeline, the selected day's column in the panel's surface, ringed
   Nothing here says a word or a number: the chip is a mark, aria-hidden. */
(function (root) {
  'use strict';
  const doc = root.document;
  const GAP = 5, CHIP_W = 3, CHIP_H = 16, TILE = 3, IN = 2;   // the gap to the numeral; the tile's inset in its cell; the chip's in the tile
  const last = { mode: null, day: null, x: null, y: null };

  function chipIn(stage) {
    let el = stage.querySelector(':scope > .lk-chip');
    if (!el) {
      el = doc.createElement('i');
      el.className = 'lk-chip';
      el.setAttribute('aria-hidden', 'true');
      el.setAttribute('data-still', '');
      el.hidden = true;
      stage.appendChild(el);
      last.x = null;
    }
    return el;
  }
  function colIn(host) {
    let el = host.querySelector(':scope > .lk-col');
    if (!el) { el = doc.createElement('i'); el.className = 'lk-col'; el.setAttribute('aria-hidden', 'true'); host.insertBefore(el, host.firstChild); }
    return el;
  }
  function dropCols(scope) { (scope || doc).querySelectorAll('.lk-col').forEach((c) => c.remove()); }

  function off(ctx) {
    if (ctx.stage) {
      ctx.stage.removeAttribute('data-lk-on');
      const c = ctx.stage.querySelector(':scope > .lk-chip'); if (c) { c.hidden = true; c.setAttribute('data-still', ''); }
    }
    dropCols(ctx.stage);
    if (ctx.head) ctx.head.querySelectorAll('.lk-tchip').forEach((t) => t.remove());
    last.x = null;
  }

  function place(ctx) {
    if (!ctx || !ctx.stage) return;
    if (ctx.stacked) ctx.stage.removeAttribute('data-lk-two'); else ctx.stage.setAttribute('data-lk-two', '');
    if (!ctx.on || !ctx.cell || !ctx.panel) { off(ctx); return; }
    const stage = ctx.stage, cell = ctx.cell, tl = ctx.mode === 'timeline';
    stage.setAttribute('data-lk-on', '');
    const sr = stage.getBoundingClientRect();
    const chip = chipIn(stage);
    let x, y;

    if (tl) {
      // the day is a column: the panel's surface from the timeline's top to its foot, the chip above the day
      const host = cell.closest('.ov-tl');
      const hr = host.getBoundingClientRect(), cr = cell.getBoundingClientRect();
      const col = colIn(host);
      const top = 2, bottom = 2;
      col.style.width = Math.round(cr.width) + 'px';
      col.style.height = Math.round(hr.height - top - bottom) + 'px';
      col.style.transform = 'translate(' + Math.round(cr.left - hr.left - host.clientLeft) + 'px,' + top + 'px)';
      chip.setAttribute('data-axis', 'col');
      const len = Math.max(6, Math.min(CHIP_H, Math.round(cr.width) - 8));   // a narrow column takes a shorter chip, 4 px clear each side
      chip.style.setProperty('--lk-len', len + 'px');
      x = Math.round(cr.left + cr.width / 2 - sr.left - len / 2);
      y = Math.round(hr.top - sr.top + top + 4);           // inside the column's head, above the day's numeral
    } else {
      dropCols(stage);
      chip.removeAttribute('data-axis');
      // the numeral steps aside to one gap after the chip; measured untransformed (offsetLeft), so a slide never misleads it
      const top = cell.querySelector('.ov-day-top'), num = cell.querySelector('.ov-day-n');
      const at = TILE + IN + CHIP_W + GAP;              // where the numeral stands, from the cell's left
      if (top) cell.style.setProperty('--lk-step', Math.max(0, at - top.offsetLeft) + 'px');
      const cr = cell.getBoundingClientRect();
      const nr = (num || cell).getBoundingClientRect();
      x = Math.round(cr.left - sr.left + TILE + IN);
      y = Math.round(nr.top + nr.height / 2 - sr.top - CHIP_H / 2);
    }

    // the chip in the Day tab, before the date
    const tab = ctx.tab;
    if (tab && !tab.querySelector('.lk-tchip')) {
      ctx.head.querySelectorAll('.lk-tchip').forEach((t) => t.remove());
      const t = doc.createElement('i');
      t.className = 'lk-tchip';
      t.setAttribute('aria-hidden', 'true');
      if (ctx.animate) t.setAttribute('data-in', '');
      tab.insertBefore(t, tab.firstChild);
    }

    // slide where the selection moved within one mode; snap on a resize, a redraw or a change of mode
    const slide = ctx.animate && !chip.hidden && last.x !== null && last.mode === ctx.mode && last.day !== (ctx.day && ctx.day.d);
    if (!slide) chip.setAttribute('data-still', '');
    chip.style.setProperty('--lk-x', x + 'px');
    chip.style.setProperty('--lk-y', y + 'px');
    chip.hidden = false;
    if (!slide) { void chip.getBoundingClientRect(); chip.removeAttribute('data-still'); }
    last.mode = ctx.mode; last.day = ctx.day && ctx.day.d; last.x = x; last.y = y;
  }

  root.OverviewBinding = { place };
})(window);
