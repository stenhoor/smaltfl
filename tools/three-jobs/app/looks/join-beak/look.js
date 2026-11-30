/* join-beak: "Band and beak". The page's own line and notch are replaced (window.OverviewBinding) by two shapes that
   move together: a band behind the selected week (in the timeline, behind the day's column) and a beak on the
   panel's left edge, level with that week (in the timeline, with the day's mark). No line crosses the page.
   place(ctx) is called after every draw, selection, face change, resize and font load: it keeps its two elements,
   re-creates them where the page threw them away, and moves them. Nothing here writes a word or a number. */
(function (root) {
  'use strict';
  const doc = root.document, NS = 'http://www.w3.org/2000/svg';

  // The beak, in its own 16 x 40 box: the panel's edge is at x = 13 (its 1 px edge drawn at x 12 to 13), the tip at
  // x 0.5, 12 px out. A 28 px base, its two corners eased into the edge (r 5), its tip rounded (r 3).
  const LINE = 'M12.5,-1 L12.5,1 Q12.5,6 9.25,9.8 L2.45,17.72 Q0.5,20 2.45,22.28 L9.25,30.2 Q12.5,34 12.5,39 L12.5,41';
  const FILL = 'M12.5,0 L12.5,1 Q12.5,6 9.25,9.8 L2.45,17.72 Q0.5,20 2.45,22.28 L9.25,30.2 Q12.5,34 12.5,39 L12.5,40 L15,40 L15,0 Z';
  const HALF = 20, KEEP = 30;           // the beak's half height; how near the panel's corners it may come

  const els = { band: null, beak: null };

  function beak() {
    if (els.beak) return els.beak;
    const svg = doc.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'lk-beak');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('viewBox', '0 0 16 40');
    svg.setAttribute('width', '16');
    svg.setAttribute('height', '40');
    const fill = doc.createElementNS(NS, 'path'), line = doc.createElementNS(NS, 'path');
    fill.setAttribute('class', 'lk-fill'); fill.setAttribute('d', FILL);
    line.setAttribute('class', 'lk-line'); line.setAttribute('d', LINE);
    svg.append(fill, line);
    return (els.beak = svg);
  }
  function band() {
    if (els.band) return els.band;
    const el = doc.createElement('i');
    el.className = 'lk-band';
    el.setAttribute('aria-hidden', 'true');
    return (els.band = el);
  }

  // Move an element, sliding only where asked and where it stays in the same parent (a new parent: it just appears).
  function put(el, parent, style, slide) {
    const moved = el.parentNode !== parent;
    if (moved) { el.classList.remove('is-moving'); parent.insertBefore(el, parent.firstChild); el.removeAttribute('data-on'); }
    const same = Object.keys(style).every((k) => el.style[k] === style[k]);
    if (same && el.hasAttribute('data-on')) return;
    el.classList.toggle('is-moving', !!slide && !moved && el.hasAttribute('data-on'));
    Object.assign(el.style, style);
    if (!el.hasAttribute('data-on')) { void el.getBoundingClientRect(); el.setAttribute('data-on', ''); }
  }
  function off() {
    [els.band, els.beak].forEach((el) => { if (el) { el.removeAttribute('data-on'); el.classList.remove('is-moving'); } });
  }

  // Where there is more of the panel below: its foot fades.
  function watchScroll(panel) {
    const inner = panel && panel.querySelector('.ov-panel-in');
    if (!inner) return;
    const tell = () => {
      const more = inner.scrollHeight - inner.clientHeight - inner.scrollTop > 2;
      if (more) panel.setAttribute('data-lk-more', ''); else panel.removeAttribute('data-lk-more');
    };
    if (inner.__lkWatched !== tell) {
      if (inner.__lkWatched) inner.removeEventListener('scroll', inner.__lkWatched);
      inner.__lkWatched = tell;
      inner.addEventListener('scroll', tell, { passive: true });
    }
    tell();
    root.requestAnimationFrame(tell);   // after the body's crossfade has drawn the new face
    root.setTimeout(tell, 260);
  }

  function place(ctx) {
    if (ctx.panel) watchScroll(ctx.panel);
    if (!ctx.on || !ctx.cell || !ctx.panel) return off();
    const cell = ctx.cell, panel = ctx.panel, tl = ctx.mode === 'timeline';
    const host = cell.closest(tl ? '.ov-tl' : '.ov-grid');
    if (!host) return off();
    const hr = host.getBoundingClientRect(), cr = cell.getBoundingClientRect(), pr = panel.getBoundingClientRect();
    let cy;

    if (tl) {
      // the day is a column: the band runs the timeline's height behind it; the beak points at the day's mark
      const inset = 8;
      put(band(), host, {
        transform: 'translate(' + Math.round(cr.left - hr.left - 2) + 'px,' + inset + 'px)',
        width: Math.round(cr.width + 4) + 'px', height: Math.round(hr.height - inset * 2) + 'px',
      }, ctx.animate);
      cy = cr.top + cr.height / 2;
    } else {
      // the week: the band runs from the week's first day of the month to the calendar's right edge, the row's height
      const row = cell.getAttribute('data-row');
      const days = Array.prototype.filter.call(host.querySelectorAll('.ov-day[data-row="' + row + '"]'), (c) => c.getClientRects().length);
      const left = days.reduce((m, c) => Math.min(m, c.getBoundingClientRect().left), cr.left);
      put(band(), host, {
        transform: 'translate(' + Math.round(left - hr.left) + 'px,' + Math.round(cr.top - hr.top) + 'px)',
        width: Math.round(hr.right - left) + 'px', height: Math.round(cr.height) + 'px',
      }, ctx.animate);
      cy = cr.top + cr.height / 2;
    }

    // the beak: level with the band's middle, kept clear of the panel's rounded corners
    const y = Math.max(KEEP, Math.min(pr.height - KEEP, cy - pr.top));
    put(beak(), panel, { transform: 'translateY(' + Math.round(y - HALF) + 'px)' }, ctx.animate);
  }

  root.OverviewBinding = { place };
})(window);
