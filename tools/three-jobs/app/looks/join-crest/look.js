/*
 * looks/join-crest/look.js: the crest and the chip (look.css says what they are).
 *
 * window.OverviewBinding.place(ctx) is called by views/home.js after every draw, selection, face change, resize and
 * font load. It is idempotent: it keeps its three elements (the chip and the crest over the stage, the chip in the Day
 * tab), re-creates any the page threw away, and moves them. It also gives the calendar's weeks the room down to the
 * frame's foot, so that the panel (which runs the stage's full height, look.css) and the calendar end on one pixel and
 * the crest reaches every week. It writes no word and no number.
 */
(function (root) {
  'use strict';
  const doc = root.document, NS = 'http://www.w3.org/2000/svg';

  const DEPTH = 10, LEN = 64, WASH = 18;            // the crest: one swell of the Twin's wave, 10 px deep, 64 px long
  const CHIP = 18;                       // the chip's height in a calendar cell (less where the cell is small)
  const DUR = 250, EASE = 'cubic-bezier(.22, 1, .36, 1)';
  const reduced = () => !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /*
   * The crest's outline. The Twin's wave (logos/smaltfl/twin-mark.svg) is a sine: its centre line runs from a trough
   * up to a crest and back over 36 units with a rise of 10. One swell of it, trough to trough, is the raised cosine
   * x = D (1 − cos 2πt) / 2: it leaves the panel's straight edge with no corner (its slope there is nil), as the wave
   * leaves its baseline, and turns at the top as the mark's crest does. Drawn as points close enough to be a curve.
   */
  function crestPath(edge) {
    const pts = [];
    for (let i = 0; i <= 48; i++) {
      const t = i / 48, x = edge - DEPTH * (1 - Math.cos(2 * Math.PI * t)) / 2, y = t * LEN;
      pts.push(x.toFixed(2) + ',' + y.toFixed(2));
    }
    return pts;
  }

  /** The panel's ring as an opaque colour over the ground it stands on, so that the crest's edge and the ring meet
   *  with no darker spot where they overlap. Read from the page (the --raise token and the frame's background). */
  function ringOver(stage) {
    const cs = root.getComputedStyle(stage), raise = cs.getPropertyValue('--raise');
    const m = /rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)\s*(?:[,/]\s*([\d.]+))?\s*\)/.exec(raise);
    let g = null;
    for (let el = stage; el && el !== doc.documentElement; el = el.parentElement) {
      const b = root.getComputedStyle(el).backgroundColor, n = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/.exec(b);
      if (n && (n[4] === undefined || +n[4] > 0.98)) { g = [+n[1], +n[2], +n[3]]; break; }
    }
    if (!m || !g) return 'rgb(var(--ink-rgb) / .1)';
    const a = m[4] === undefined ? 1 : +m[4];
    return 'rgb(' + [0, 1, 2].map((i) => Math.round(+m[i + 1] * a + g[i] * (1 - a))).join(' ') + ')';
  }

  function makeCrest() {
    const svg = doc.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'lk-crest');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('width', String(DEPTH + 1 + WASH));
    svg.setAttribute('height', String(LEN));
    const id = 'lk-glint-' + Math.random().toString(36).slice(2, 8);
    svg.innerHTML =
      '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="' + LEN + '" gradientUnits="userSpaceOnUse">' +
      '<stop offset="0.12" style="stop-color:var(--lk-sel)" stop-opacity="0"/>' +
      '<stop offset="0.5" style="stop-color:var(--lk-sel)" stop-opacity="0.95"/>' +
      '<stop offset="0.88" style="stop-color:var(--lk-sel)" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="' + id + 'w" cx="' + (DEPTH / 2) + '" cy="' + (LEN / 2) + '" r="' + (LEN / 2) + '" gradientUnits="userSpaceOnUse" gradientTransform="translate(' + (DEPTH / 2) + ' ' + (LEN / 2) + ') scale(0.9 1) translate(' + (-DEPTH / 2) + ' ' + (-LEN / 2) + ')">' +
      '<stop offset="0" style="stop-color:var(--lk-sel);stop-opacity:var(--lk-wash)"/>' +
      '<stop offset="1" style="stop-color:var(--lk-sel)" stop-opacity="0"/></radialGradient></defs>' +
      '<path class="lk-fill"/><path class="lk-wash" fill="url(#' + id + 'w)"/><path class="lk-edge"/><path class="lk-glint" stroke="url(#' + id + ')"/>';
    const edge = DEPTH + 0.5, pts = crestPath(edge);
    // the fill reaches 3 px inside the panel, over its ring, so the ring is gone where the panel swells
    svg.querySelector('.lk-fill').setAttribute('d', 'M' + pts.join(' L') + ' L' + (DEPTH + 4) + ',' + LEN + ' L' + (DEPTH + 4) + ',0 Z');
    svg.querySelector('.lk-edge').setAttribute('d', 'M' + pts.join(' L'));
    // a breath of the selection's colour in the swell, fading into the panel before its words begin
    svg.querySelector('.lk-wash').setAttribute('d', 'M' + pts.join(' L') + ' L' + (DEPTH + 1 + WASH) + ',' + LEN + ' L' + (DEPTH + 1 + WASH) + ',0 Z');
    // the glint keeps to the swell itself, a little inside the edge, so it lights the crest and not the panel's side
    const inner = crestPath(edge).slice(6, 43);
    svg.querySelector('.lk-glint').setAttribute('d', 'M' + inner.join(' L'));
    return svg;
  }

  // What stands on the page now (thrown away with the stage: re-made when it is gone).
  const at = { chip: null, crest: null, tabChip: null, chipAt: null, crestAt: null, ring: null, ringFor: null };

  function own(stage) {
    if (!at.chip || at.chip.parentNode !== stage) {
      at.chip = doc.createElement('i'); at.chip.className = 'lk-chip'; at.chip.setAttribute('aria-hidden', 'true');
      stage.appendChild(at.chip); at.chipAt = null;
    }
    if (!at.crest || at.crest.parentNode !== stage) {
      at.crest = makeCrest(); stage.appendChild(at.crest); at.crestAt = null;
    }
  }

  /** The calendar's weeks share the room down to the frame's foot (never less than the page's own row). */
  function fill(ctx) {
    const stage = ctx.stage, slot = ctx.slot;
    const clear = () => { stage.style.removeProperty('--ov-row'); stage.style.removeProperty('--ov-row-before'); stage.style.removeProperty('min-height'); };
    const view = stage.closest('.sh-view');
    if (ctx.stacked || !slot || !view) return clear();
    const vs = root.getComputedStyle(view), vr = view.getBoundingClientRect();
    const foot = vr.bottom - (parseFloat(vs.paddingBottom) || 0) + 16;       // the frame's foot, less a 32 px inset
    const set = (name, value) => { if (stage.style.getPropertyValue(name) !== value) { if (value) stage.style.setProperty(name, value); else stage.style.removeProperty(name); } };
    // the stage reaches the foot whatever it holds, so the panel (look.css: it runs the stage's full height) does too
    const sTop = stage.getBoundingClientRect().top;
    set('min-height', foot - sTop > 200 ? Math.floor(foot - sTop) + 'px' : '');
    const grid = slot.querySelector('.ov-cal > .ov-grid'), before = slot.querySelector('.ov-bgrid');
    if (ctx.mode !== 'calendar' || !grid) { set('--ov-row', ''); set('--ov-row-before', ''); return; }
    const natural = (name, d) => { const had = stage.style.getPropertyValue(name); stage.style.removeProperty(name); const v = parseFloat(root.getComputedStyle(stage).getPropertyValue(name)) || d; if (had) stage.style.setProperty(name, had); return v; };
    if (before) {
      // a young month: March keeps its rows; the month before's weeks take what is left down to the foot
      set('--ov-row', '');
      const rep = /repeat\((\d+)/.exec(before.style.gridTemplateRows), n = rep ? +rep[1] : (before.style.gridTemplateRows.match(/var\(/g) || []).length || 1, nat = natural('--ov-row-before', 40);
      const now = parseFloat(stage.style.getPropertyValue('--ov-row-before')) || nat;
      const room = foot - (before.getBoundingClientRect().bottom - n * now);
      const row = Math.max(nat, Math.min(64, Math.floor(room / n)));
      set('--ov-row-before', row > nat ? row + 'px' : '');
      return;
    }
    set('--ov-row-before', '');
    // the calendar's weeks share the room down to the foot (never less than the page's own row)
    const tracks = (grid.style.gridTemplateRows || '').split(/\s+(?=var)/).filter(Boolean);
    const live = tracks.filter((t) => t.indexOf('--ov-row)') >= 0).length, small = tracks.length - live;
    if (!live) return;
    const nat = natural('--ov-row', 84), smallH = natural('--ov-row-small', 34);
    const room = foot - grid.getBoundingClientRect().top - small * smallH;
    const row = Math.max(nat, Math.min(156, Math.floor(room / live)));
    set('--ov-row', row > nat ? row + 'px' : '');
  }

  function travel(el, from, to, lift) {
    if (el.getAnimations) el.getAnimations().forEach((a) => a.cancel());
    const frames = [], dx = to.x - from.x, dy = to.y - from.y, dist = Math.hypot(dx, dy);
    // a gentle arc: the control point lifted from the chord's middle, up the page, by a share of the way
    const up = lift ? Math.min(44, dist * 0.16) : 0;
    const cx = from.x + dx / 2, cy = from.y + dy / 2 - up;
    for (let i = 0; i <= 12; i++) {
      const t = i / 12, u = 1 - t;
      const x = u * u * from.x + 2 * u * t * cx + t * t * to.x, y = u * u * from.y + 2 * u * t * cy + t * t * to.y;
      frames.push({ transform: 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)' });
    }
    el.animate(frames, { duration: DUR, easing: EASE });
  }
  function fadeIn(el) {
    if (el.getAnimations) el.getAnimations().forEach((a) => a.cancel());
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, easing: 'linear' });
  }

  function off(ctx) {
    if (at.chip) at.chip.hidden = true;
    if (at.crest) at.crest.setAttribute('hidden', '');
    if (ctx.stage) ctx.stage.classList.remove('lk-on');
    if (at.tabChip && at.tabChip.parentNode) at.tabChip.parentNode.removeChild(at.tabChip);
    at.chipAt = null; at.crestAt = null;
  }

  function place(ctx) {
    if (!ctx || !ctx.stage) return;
    fill(ctx);
    own(ctx.stage);
    if (!ctx.on || !ctx.cell || !ctx.panel || !ctx.tab) return off(ctx);
    const stage = ctx.stage, tl = ctx.mode === 'timeline';
    stage.classList.add('lk-on');

    // the chip in the Day tab, before its words (the head is drawn again on every selection)
    if (!at.tabChip) { at.tabChip = doc.createElement('i'); at.tabChip.className = 'lk-tabchip'; at.tabChip.setAttribute('aria-hidden', 'true'); }
    if (at.tabChip.parentNode !== ctx.tab) ctx.tab.insertBefore(at.tabChip, ctx.tab.firstChild);

    const sr = stage.getBoundingClientRect(), cr = ctx.cell.getBoundingClientRect(), pr = ctx.panel.getBoundingClientRect();
    const chip = at.chip, crest = at.crest;

    // the chip: standing in the cell at its left, level with its middle; in the timeline, flat under the day's mark
    let to, small = false, hgt = CHIP;
    if (tl) {
      chip.setAttribute('data-flat', '');
      const w = Math.max(6, Math.min(12, cr.width - 4));
      chip.style.width = w + 'px';
      chip.style.height = '';
      to = { x: cr.left + cr.width / 2 - w / 2 - sr.left, y: cr.bottom + 3 - sr.top };
    } else {
      chip.removeAttribute('data-flat');
      chip.style.width = '';
      // between the cell's top marks (numeral, glyph) and its tick strip, at the tile's right; shorter where the cell is
      const glyph = ctx.cell.querySelector('.ov-glyph'), ticks = ctx.cell.querySelector('.ov-day-ticks');
      const gr = glyph && glyph.getClientRects().length ? glyph.getBoundingClientRect() : null;
      const tr = ticks && ticks.getClientRects().length ? ticks.getBoundingClientRect() : null;
      const lo = (gr ? gr.bottom : cr.top + 8) + 3, hi = (tr ? tr.top : cr.bottom - 8) - 3;
      hgt = Math.max(8, Math.min(CHIP, Math.floor(hi - lo)));
      small = hgt < CHIP;
      chip.style.height = hgt + 'px';
      to = { x: cr.right - 7 - 3 - sr.left, y: (lo + hi) / 2 - hgt / 2 - sr.top };
    }
    to.x = Math.round(to.x); to.y = Math.round(to.y);
    const mid = tl ? cr.top + cr.height / 2 - sr.top : to.y + hgt / 2;

    // the crest: at the panel's left edge, level with the chip, kept clear of the panel's rounded corners
    const radius = parseFloat(root.getComputedStyle(ctx.panel).borderTopLeftRadius) || 14;
    const top = pr.top - sr.top, bottom = pr.bottom - sr.top;
    const y = Math.round(Math.max(top + radius + 2, Math.min(bottom - radius - 2 - LEN, mid - LEN / 2)));
    const cpos = { x: Math.round(pr.left - sr.left) - DEPTH - 1, y };
    const key = root.getComputedStyle(stage).getPropertyValue('--raise');   // the scheme can change under the same stage
    if (at.ringFor !== stage || at.ringKey !== key || !at.ring) { at.ring = ringOver(stage); at.ringFor = stage; at.ringKey = key; }
    crest.querySelector('.lk-edge').setAttribute('stroke', at.ring);

    const dayChanged = !!(ctx.day && at.day && ctx.day.d !== at.day);
    const wasChip = at.chipAt, wasCrest = at.crestAt, chipHidden = chip.hidden, crestHidden = crest.hasAttribute('hidden');
    chip.hidden = false; crest.removeAttribute('hidden');
    chip.style.transform = 'translate(' + to.x + 'px,' + to.y + 'px)';
    crest.style.transform = 'translate(' + cpos.x + 'px,' + cpos.y + 'px)';
    const moved = wasChip && (wasChip.x !== to.x || wasChip.y !== to.y);
    if (moved && !chipHidden && wasChip.tl === tl) {
      if (ctx.animate) {
        travel(chip, wasChip, to, true);
        if (wasCrest && !crestHidden && (wasCrest.y !== cpos.y || wasCrest.x !== cpos.x)) travel(crest, wasCrest, cpos, false);
      } else if (reduced() && dayChanged) { fadeIn(chip); fadeIn(crest); }       // reduced motion: they come in where they are
    } else if (chipHidden || !wasChip) {
      if (ctx.animate || (reduced() && dayChanged)) { fadeIn(chip); fadeIn(crest); }
    }
    at.day = ctx.day && ctx.day.d;
    at.chipAt = { x: to.x, y: to.y, tl };
    at.crestAt = cpos;
  }

  root.OverviewBinding = { place };
})(typeof window !== 'undefined' ? window : globalThis);
