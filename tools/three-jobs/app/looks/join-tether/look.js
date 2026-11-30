/*
 * looks/join-tether/look.js: the join between the selected day and the panel, drawn as a cartographer's leader.
 *
 * One hairline (1 px, the selection's cerulean at about 60 per cent) with no bend at all: it runs level from the
 * selected cell to the panel's left edge in the lane where it crosses nothing, the rule between two weeks (the
 * selected week's head), so it never passes over another day's numeral, glyph or ticks. A small filled bead marks
 * where it leaves the cell (at the right end of the cell's ring, where the ring's top edge turns: the line reads as
 * that edge carried on), and a small dot where it lands on the panel's edge. No arrowhead, no notch, no turn.
 * In the timeline the day is a column: the lane is the gap under "The day" row, the bead on the ring's foot.
 *
 * place(ctx) is called after every draw, selection, face change, resize and font load: it keeps its three elements
 * in ctx.stage, moves them, and re-creates them if the page threw them away. It draws once on a change (the bead
 * first, then the line runs out to the panel, then the dot lands: about 300 ms) and rests. Under reduced motion it
 * fades in, 150 ms. Nothing it shows is a word or a number.
 */
(function (root) {
  'use strict';
  const doc = root.document;
  let at = null;          // { box, line, from, to }
  let was = '';           // where it was last drawn, so a redraw that moves nothing does not replay the motion
  let timer = 0;

  function make(stage) {
    const box = doc.createElement('div');
    box.className = 'lk-tether';
    box.setAttribute('aria-hidden', 'true');
    const line = doc.createElement('i'); line.className = 'lk-t-line';
    const from = doc.createElement('i'); from.className = 'lk-t-from';
    const to = doc.createElement('i'); to.className = 'lk-t-to';
    box.append(line, from, to);
    stage.appendChild(box);
    at = { box, line, from, to };
  }

  function off() {
    if (at) at.box.removeAttribute('data-on');
    was = '';
  }

  const reduced = () => !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);

  root.OverviewBinding = {
    place(ctx) {
      if (!ctx || !ctx.on || !ctx.cell || !ctx.panel || !ctx.stage) return off();
      if (!at || !ctx.stage.contains(at.box)) make(ctx.stage);
      const stage = ctx.stage, cell = ctx.cell, panel = ctx.panel;
      const sr = stage.getBoundingClientRect(), cr = cell.getBoundingClientRect(), pr = panel.getBoundingClientRect();
      const tl = ctx.mode === 'timeline';

      // The lane, in the window's own pixels (so the 1 px line sits on a whole pixel), and where the line starts.
      // The ring stands 2 px off the tile and is 1 px wide, so its outer edge is exactly the lane's pixel row: the
      // leader leaves the ring where its straight edge ends and the corner begins (the tangent point), at the ring's
      // own weight, and the bead sits on that point.
      let lane, x0;
      if (tl) {
        // a timeline day is a column; the lane is under "The day" row, the ring's foot (the box's radius is 4)
        lane = Math.round(cr.bottom) + 2;
        x0 = cr.right - 4;
      } else {
        // the rule at the head of the selected week, where the row's hairline is drawn; the tile is inset 3 px and
        // rounded by --r-1
        const r = parseFloat(root.getComputedStyle(doc.documentElement).getPropertyValue('--r-1')) || 6;
        lane = Math.round(cr.top);
        x0 = cr.right - 3 - r;
      }
      const x1 = pr.left;                           // the panel's edge (its 1 px ring stands just outside)
      if (x1 - x0 < 12 || lane < pr.top + 16 || lane > pr.bottom - 16) return off();

      const L = Math.round(x0) - sr.left, T = lane - sr.top, W = Math.round(x1) - sr.left - L;
      // left and top place them (so that transform and scale stay free for the drawing); the dots are centred on the
      // line's two ends by their own CSS
      at.line.style.left = L + 'px'; at.line.style.top = T + 'px'; at.line.style.width = W + 'px';
      at.from.style.left = L + 'px'; at.from.style.top = T + 'px';
      at.to.style.left = (L + W) + 'px'; at.to.style.top = T + 'px';
      at.box.setAttribute('data-mode', tl ? 'timeline' : 'calendar');

      const key = (ctx.day && ctx.day.d) + '|' + ctx.mode;
      const moved = key !== was;
      was = key;
      at.box.setAttribute('data-on', '');
      if (!moved) return;
      // It changed: draw once, or simply show where it is now (first draw of the page, a resize).
      clearTimeout(timer);
      at.box.removeAttribute('data-drawing');
      at.box.removeAttribute('data-fading');
      if (ctx.animate) {
        void at.box.offsetWidth;                    // start the drawing from its first frame
        at.box.setAttribute('data-drawing', '');
        timer = setTimeout(() => at && at.box.removeAttribute('data-drawing'), 640);
      } else if (reduced()) {
        void at.box.offsetWidth;
        at.box.setAttribute('data-fading', '');
        timer = setTimeout(() => at && at.box.removeAttribute('data-fading'), 300);
      }
    },
  };
})(window);
