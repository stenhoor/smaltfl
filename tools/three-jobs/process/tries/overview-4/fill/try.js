/*
 * tries/fill/try.js: the cards fill the window.
 *
 * Both cards end where the rail's last line ends (the same distance above the window's foot), at every height, until a
 * week row reaches 168 px (the look's cap() does the sharing; this try raises its cap and measures the foot). The
 * calendar card closes with a key to the marks its cells use, written from the month on show (an outcome is keyed only
 * where a day of the month has it). The first week's leading cells show the month before's days, dimmed, pressed as the
 * month-before grid's days are. In the panel the extra height goes first to the Why picture (to 168 px), then to the
 * day's own section, so the foot stays pinned and no gap opens between two sections.
 *
 * Shared code is not touched: everything is done by wrapping window.OverviewBinding.place (home.js calls it after every
 * draw, selection, resize and font load), before and after the look's own place.
 *
 * Hooks: data-act="day" on the leading days (the grid's own click and hover handle them); data-part="fill-key" on the key.
 */
(function (root) {
  'use strict';
  const doc = root.document;
  const P = root.OverviewParts = root.OverviewParts || {};
  // the key belongs under the grid, inside the card: nothing above the weekday names (cellsHead is left to the page)
  void P;

  // the Why picture's height: the page's own, and this try's cap (a taller curve of 28 counts would draw more shape
  // than the counts hold: past the cap the room goes to the day's own section)
  const PIC_MIN = 104, PIC_CAP = 136;

  // ------------------------------------------------------------------------------------------- the window's foot ----
  /** The rail's last line, and the room under it: the cards end the same distance above the window's foot. */
  function footRoom() {
    const rail = doc.querySelector('.sh-rail');
    if (!rail || !rail.getClientRects().length) return null;
    let low = 0;
    rail.querySelectorAll('*').forEach((el) => {
      if (el.children.length) return;
      const r = el.getBoundingClientRect();
      if (r.height && r.width && r.bottom > low) low = r.bottom;
    });
    return low ? Math.round(root.innerHeight - low) : null;
  }
  function setFoot(ctx) {
    const view = ctx.root && ctx.root.parentElement;
    const html = doc.documentElement;
    if (!view || ctx.stacked) { html.style.removeProperty('--fill-foot'); return; }
    const room = footRoom();
    if (room == null) { html.style.removeProperty('--fill-foot'); return; }
    const vr = view.getBoundingClientRect();
    const pad = Math.max(8, Math.round(room - (root.innerHeight - vr.bottom))) + 'px';
    if (html.style.getPropertyValue('--fill-foot') !== pad) html.style.setProperty('--fill-foot', pad);
  }

  // ------------------------------------------------------------------------------------------ the leading days ----
  const iso = (t) => new Date(t).toISOString().slice(0, 10);
  const plus = (d, n) => iso(Date.parse(d + 'T00:00:00Z') + n * 864e5);
  const NEEDED = { unusual: 1, decided: 1, waiting: 1, kept: 1, unjudged: 1, failed: 1 };
  const arrived = (day) => !!day && !day.toCome && day.outcome !== 'toCome' && day.outcome !== 'notArrived';
  const toneOf = (day) => (day.tone === 'bad' ? 'bad' : day.outcome === 'unusual' ? 'warn' : 'ink');

  function leading(ctx) {
    const grid = ctx.slot && ctx.mode === 'calendar' ? ctx.slot.querySelector('.ov-grid:not(.ov-bgrid)') : null;
    const month = ctx.month, State = root.State, Kit = root.Kit;
    if (!grid || !month || !month.lead || !State || !Kit) return;
    // a young month draws the month before under it whole: its last days are not drawn twice
    if (grid.hasAttribute('data-young') && grid.getAttribute('data-young') !== 'false') return;
    const selected = ctx.day && ctx.day.d;
    for (let col = 0; col < month.lead; col++) {
      const d = plus(month.first, col - month.lead);
      const had = grid.querySelector('.fill-lead[data-day="' + d + '"]');
      if (had) { had.setAttribute('aria-pressed', String(selected === d)); continue; }
      let day = null; try { day = State.day(d); } catch (e) { day = null; }
      if (!arrived(day)) continue;
      const blank = Array.prototype.find.call(grid.querySelectorAll('.ov-blank[data-row="0"]'), (b) => b.style.gridColumnStart === String(col + 1) || b.style.gridColumn.split(' ')[0] === String(col + 1));
      const cell = doc.createElement('button');
      cell.type = 'button';
      cell.className = 'ov-day fill-lead';
      cell.tabIndex = -1;
      cell.setAttribute('data-act', 'day');
      cell.setAttribute('data-day', d);
      cell.setAttribute('data-out', day.outcome);
      cell.setAttribute('data-row', '0');
      cell.setAttribute('data-col', String(col));
      cell.setAttribute('aria-pressed', String(selected === d));
      const said = [day.label, day.word];
      if (day.cause && day.cause.human) said.push(day.cause.human);
      cell.setAttribute('aria-label', said.join('. '));
      cell.style.gridColumn = String(col + 1);
      cell.style.gridRow = '1';
      const top = doc.createElement('span');
      top.className = 'ov-day-top';
      const n = doc.createElement('span');
      n.className = 'ov-day-n num';
      n.textContent = String(day.dom);
      top.appendChild(n);
      cell.appendChild(top);
      // the first of them names its month: the numeral alone would read as this month's
      if (col === 0) {
        const m = doc.createElement('span');
        m.className = 'fill-lead-m';
        m.textContent = String(day.label || '').split(/\s+/)[1] || '';
        cell.appendChild(m);
      }
      if (NEEDED[day.outcome]) {
        const g = Kit.icon((root.icon && root.icon.state && root.icon.state[day.outcome]) || 'circle', { size: 14, cls: 'ov-glyph' });
        g.setAttribute('data-tone', toneOf(day));
        cell.appendChild(g);
      }
      // its files, as every day of the month shows them
      if (root.Charts && (day.ticks || []).length) {
        let strip = null; try { strip = root.Charts.ticks(day.ticks); } catch (e) { strip = null; }
        if (strip) { const w = doc.createElement('span'); w.className = 'ov-day-ticks'; w.appendChild(strip); cell.appendChild(w); }
      }
      if (blank) blank.replaceWith(cell); else grid.appendChild(cell);
    }
    // a leading day selected: the look's brackets go round it as round any day
    if (!ctx.cell && selected) {
      const c = grid.querySelector('.fill-lead[data-day="' + selected + '"]');
      if (c) ctx.cell = c;
    }
  }

  // ------------------------------------------------------------------------------------------------- the key ----
  const FLAG = 'Change starts', EVENT = 'Going on', TICK = 'One tick a file';
  function keyOf(ctx) {
    const Kit = root.Kit, month = ctx.month;
    if (!Kit || !month) return null;
    // the days on show: the month's, and the month before's where a young month draws it under its weeks
    const before = ctx.slot && ctx.slot.querySelector('.ov-bgrid') && month.before && root.State ? (() => { try { return root.State.month(month.before.month); } catch (e) { return null; } })() : null;
    const days = (month.days || []).concat(before ? before.days || [] : []).filter(arrived);
    const seen = [];
    days.forEach((day) => { if (NEEDED[day.outcome] && !seen.some((s) => s.outcome === day.outcome)) seen.push(day); });
    // the order of the page: what waits first, then decided, unusual, kept, not judged
    const rank = { waiting: 0, failed: 1, decided: 2, unusual: 3, kept: 4, unjudged: 5 };
    seen.sort((a, b) => rank[a.outcome] - rank[b.outcome]);
    const item = (mark, word, cls) => {
      const s = doc.createElement('span');
      s.className = 'fill-key-i' + (cls ? ' ' + cls : '');
      s.appendChild(mark);
      const w = doc.createElement('span');
      w.textContent = word;
      s.appendChild(w);
      return s;
    };
    const kids = seen.map((day) => {
      const g = Kit.icon((root.icon && root.icon.state && root.icon.state[day.outcome]) || 'circle', { size: 14, cls: 'fill-key-g' });
      g.setAttribute('data-tone', toneOf(day));
      return item(g, day.word, day.outcome === 'waiting' ? 'is-now' : '');
    });
    if (days.some((d) => (d.changes || []).some((c) => c.role === 'from'))) kids.push(item(Kit.icon('flag', { size: 12, cls: 'fill-key-g' }), FLAG));
    if (days.some((d) => (d.events || []).length)) {
      const bar = doc.createElement('i'); bar.className = 'fill-key-ev'; bar.setAttribute('aria-hidden', 'true');
      kids.push(item(bar, EVENT));
    }
    // the strip of ticks is the calendar's alone: the timeline's rows name their files
    if (ctx.mode === 'calendar') {
      const ticks = doc.createElement('i'); ticks.className = 'fill-key-tk'; ticks.setAttribute('aria-hidden', 'true');
      [0, 1, 2, 3, 4].forEach((k) => { const t = doc.createElement('i'); if (k === 3) t.className = 'is-up'; ticks.appendChild(t); });
      kids.push(item(ticks, TICK));
    }
    const key = doc.createElement('p');
    key.className = 'fill-key';
    key.setAttribute('data-part', 'fill-key');
    kids.forEach((k) => key.appendChild(k));
    return key;
  }
  function key(ctx) {
    const slot = ctx.slot;
    if (!slot) return;
    const had = slot.querySelector(':scope > .fill-key');
    if (ctx.stacked && ctx.mode !== 'calendar') { if (had) had.remove(); return; }
    const sign = ctx.mode + '|' + (ctx.month && ctx.month.month) + '|' + !!slot.querySelector('.ov-bgrid') + '|' + (ctx.month && ctx.month.days ? ctx.month.days.map((d) => d.outcome).join(',') : '');
    if (had && had.getAttribute('data-sign') === sign) return;
    const k = keyOf(ctx);
    if (!k) return;
    k.setAttribute('data-sign', sign);
    if (had) had.replaceWith(k); else slot.appendChild(k);
  }

  // --------------------------------------------------------------------------------------------- the panel ----
  /** The day's own section's free room: how much taller it stands than what is in it. */
  function freeIn(sec) {
    if (!sec) return 0;
    const kids = Array.prototype.filter.call(sec.children, (c) => c.getClientRects().length);
    if (!kids.length) return 0;
    const sr = sec.getBoundingClientRect(), low = Math.max.apply(null, kids.map((c) => c.getBoundingClientRect().bottom));
    const pad = parseFloat(getComputedStyle(sec).paddingBottom) || 0;
    return Math.max(0, Math.floor(sr.bottom - pad - low));
  }
  /** The day so far's steps, opened here where they fit and the person has not closed them; closed again where they
   *  no longer fit. A first press on the summary closes what this try opened (and it stays closed for that day). */
  function wireSteps(sec) {
    const sum = sec && sec.querySelector('.ov-sofar-sum');
    if (!sum || sum.hasAttribute('data-fill-wired')) return;
    sum.setAttribute('data-fill-wired', '');
    sum.addEventListener('click', (e) => {
      if (!sec.hasAttribute('data-fill-auto')) return;
      e.stopImmediatePropagation();
      const tl = sec.querySelector(':scope > .k-timeline');
      if (tl) tl.hidden = true;
      sum.setAttribute('aria-expanded', 'false');
      sec.removeAttribute('data-fill-auto');
      sec.setAttribute('data-fill-shut', '');
    }, true);
  }
  function grow(ctx) {
    const panel = ctx.panel, day = ctx.day, State = root.State, Charts = root.Charts;
    if (!panel || !day || !State || !Charts || ctx.face !== 'day' || ctx.stacked) return;
    const inner = panel.querySelector('.ov-panel-in'), sec = panel.querySelector('.ov-sofar');
    if (!inner || !inner.getClientRects().length) return;
    const pic = panel.querySelector('[data-part="why"] .ov-pic');
    const c = day.cause;
    let file = null;
    if (pic && c && c.file) { try { file = State.file(c.file, day.d); } catch (e) { file = null; } }
    const svg = file && !(file.picture && file.picture.kind === 'mix') ? pic.querySelector('svg.ch-svg') : null;
    const now = svg ? Math.round(svg.getBoundingClientRect().height) || PIC_MIN : PIC_MIN;
    const tl = sec ? sec.querySelector(':scope > .k-timeline') : null, sum = sec ? sec.querySelector('.ov-sofar-sum') : null;
    const auto = !!(sec && sec.hasAttribute('data-fill-auto'));
    // the steps' own height, measured open (then put back as they were)
    let tlH = 0;
    if (tl && sum) {
      const was = tl.hidden; tl.hidden = false;
      tlH = Math.ceil(tl.getBoundingClientRect().height) + (parseFloat(getComputedStyle(sec).rowGap) || 0);
      tl.hidden = was;
    }
    const over = Math.max(0, inner.scrollHeight - inner.clientHeight);
    // the room there would be with the picture at its own height and the steps as the page draws them
    const free = freeIn(sec) - over + (now - PIC_MIN) + (auto ? tlH : 0);
    // the room goes to the picture first, up to its cap; then to the day's own section
    const want = svg ? Math.max(PIC_MIN, Math.min(PIC_CAP, PIC_MIN + free - 8)) : PIC_MIN;
    const rest = free - (want - PIC_MIN);
    let changed = false;
    if (tl && sum && sec) {
      wireSteps(sec);
      const userOpen = !tl.hidden && !auto;
      // only in a tall window (the owner's 990 px and up): at 900 px the first screen's words are spent already
      const fits = rest >= tlH + 8 && root.innerHeight >= 940;
      if (!userOpen && !sec.hasAttribute('data-fill-shut')) {
        if (fits && !auto) { tl.hidden = false; sum.setAttribute('aria-expanded', 'true'); sec.setAttribute('data-fill-auto', ''); changed = true; }
        else if (!fits && auto) { tl.hidden = true; sum.setAttribute('aria-expanded', 'false'); sec.removeAttribute('data-fill-auto'); changed = true; }
      }
    }
    if (!svg || Math.abs(want - now) < 4) return changed;
    const tone = day.tone === 'bad' ? undefined : 'ink';
    let next = null; try { next = Charts.picture(file, { size: 'hero', height: want, tone }); } catch (e) { next = null; }
    if (!next) return changed;
    pic.textContent = '';
    pic.appendChild(next);
    return true;
  }

  // --------------------------------------------------------------------------------------------- the binding ----
  function wrap() {
    const was = root.OverviewBinding;
    if (!was || typeof was.place !== 'function' || was.fill) return;
    root.OverviewBinding = {
      fill: true,
      place(ctx) {
        if (ctx) {
          try { setFoot(ctx); leading(ctx); key(ctx); } catch (e) { if (root.console) root.console.error('fill', e); }
        }
        was.place(ctx);
        if (ctx && ctx.panel) {
          // each pass measures what the last one drew; two or three settle it
          const run = () => { try { for (let k = 0; k < 4 && grow(ctx); k++); } catch (e) { if (root.console) root.console.error('fill', e); } };
          run();
          if (root.requestAnimationFrame) root.requestAnimationFrame(run);
          // the panel's middle cross-fades in after the draw: measure once more when it has landed
          clearTimeout(wrap.t); wrap.t = setTimeout(run, 340);
        }
      },
    };
  }
  wrap();
})(window);
