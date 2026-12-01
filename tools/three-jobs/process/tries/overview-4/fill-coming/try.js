/*
 * tries/fill-coming/try.js: the cards fill the window, a key closes the calendar, and one quiet line under both cards
 * says what the record knows is coming.
 *
 *   fill    Both cards end where the rail's last line ends (the same distance above the window's foot), at every
 *           height, until a week row reaches 168 px; past that the rest stays as an even band below. The look's cap()
 *           does the sharing: this try raises --lk-row-max (try.css) and measures the foot into --fc-foot. In the
 *           panel the extra height goes to the Why picture (redrawn taller, to PIC_CAP), the rest above the pinned
 *           foot, never between two sections. Under 760 px of window the weeks sit at 84 px and the panel scrolls
 *           inside itself (the look's own behaviour, kept).
 *   key     The calendar card's last line: each mark the month on show uses, its glyph and State's own word for it
 *           (an outcome keyed only where a day of the month has it), the flag where a rule change starts, a tick a file.
 *   coming  The foot part: State.coming(today), the most useful first, at most four items: the files still to arrive
 *           today (else the next day's, with the time they usually arrive), the next rule change written down ahead and
 *           the day it takes effect, the next planned event, the calendar's next named day. 12 px, muted; nothing to act
 *           on. Shown only where the window is 940 px tall or more (try.css), never in one column.
 *
 * Shared code is not touched: the fill and the key are done by wrapping window.OverviewBinding.place (home.js calls it
 * after every draw, selection, resize and font load), around the look's own place.
 *
 * Hooks: data-part="fc-key" (the key), data-part="fc-coming" (the line); data-act="fc-coming" on each pressable item,
 * with data-kind (files, change, event, named).
 */
(function (root) {
  'use strict';
  const doc = root.document;
  const P = root.OverviewParts = root.OverviewParts || {};

  const PIC_MIN = 104, PIC_CAP = 160;          // the Why picture: the page's own height, and the most this try gives it
  const ROOM = 8;                              // what is kept free above the panel's foot when the picture grows

  const iso = (t) => new Date(t).toISOString().slice(0, 10);
  const nextDay = (d) => iso(Date.parse(d + 'T00:00:00Z') + 864e5);
  const el = (tag, cls, kids) => {
    const n = doc.createElement(tag);
    if (cls) n.className = cls;
    (kids || []).forEach((k) => { if (k == null) return; n.appendChild(typeof k === 'string' ? doc.createTextNode(k) : k); });
    return n;
  };

  // ------------------------------------------------------------------------------------------ what is coming ----
  /** The months the overview can show: a day of one of them can be selected there. */
  function shown(d) {
    try { return root.State.months().some((m) => m.month === d.slice(0, 7)); } catch (e) { return false; }
  }
  const selectDay = (d) => () => root.App.go('overview', { day: d }, { replace: true });
  /** The audit log's Changes side, the change or event opened there (by its record entry), where the page has it. */
  function toAudit(kind, id) {
    return () => {
      let entry = null;
      try { entry = root.State.record().find((e) => e.kind === kind && e[kind] === id) || null; } catch (e) { entry = null; }
      root.App.go('audit', entry ? { side: 'changes', entry: entry.id } : { side: 'changes' });
    };
  }

  /** The items of the line, the most useful first: [{ kind, mark, text, title, go }]. Every word is State's. */
  function comingItems(ctx) {
    const State = ctx.State, App = ctx.App, fmt = App.fmt;
    const today = State.scenario().today;
    const c = State.coming(today);
    const out = [];
    const arrival = c.arrival ? c.arrival.time : null;
    const arrivalSaid = c.arrival ? 'On ' + c.arrival.days + ' of the last ' + c.arrival.of + ' days the files arrived at ' + c.arrival.time : '';
    if (c.files.length) {
      out.push({ kind: 'files', mark: 's-file', text: fmt.plural(c.files.length, 'file') + ' still to come today' + (arrival ? ', usually at ' + arrival : ''),
        title: arrivalSaid, go: shown(today) ? selectDay(today) : null, num: true });
    } else if (arrival) {
      const next = nextDay(today);
      out.push({ kind: 'files', mark: 's-file', text: fmt.day(next) + '’s files, usually at ' + arrival, title: arrivalSaid,
        go: shown(next) ? selectDay(next) : null, num: true });
    }
    const ch = c.changes[0];
    if (ch) out.push({ kind: 'change', mark: 'flag', text: ch.fromLabel + ': ' + ch.said, title: 'Rule change from ' + ch.fromLabel + ': ' + ch.said, go: toAudit('change', ch.id), clip: true });
    const ev = c.events[0];
    if (ev) out.push({ kind: 'event', mark: 'event', text: ev.name + ', ' + fmt.day(ev.from), title: ev.name, go: toAudit('event', ev.id), clip: true });
    if (c.named) out.push({ kind: 'named', mark: 'calendar', text: c.named.name + ', ' + c.named.label, title: c.named.name + ', ' + c.named.label + (c.named.inDays ? ', in ' + c.named.inDays + ' days' : ''),
      go: shown(c.named.d) ? selectDay(c.named.d) : null });
    return out.slice(0, 4);
  }

  P.foot = function (ctx) {
    if (ctx.stacked) return null;
    let items = [];
    try { items = comingItems(ctx); } catch (e) { if (root.console) root.console.error('fill-coming', e); return null; }
    if (!items.length) return null;
    const Kit = ctx.Kit;
    const line = el('p', 'fc-coming', [el('span', 'fc-coming-l', ['Coming'])]);
    line.setAttribute('data-part', 'fc-coming');
    items.forEach((it) => {
      const mark = it.mark === 'event' ? el('i', 'fc-ev') : Kit.icon(it.mark, { size: 12, cls: 'fc-g' });
      if (it.mark === 'event') mark.setAttribute('aria-hidden', 'true');
      const text = el('span', 'fc-t' + (it.clip ? ' is-clip' : ''), [it.text]);
      let item;
      if (it.go) {
        item = el('button', 'fc-i', [mark, text]);
        item.type = 'button';
        item.setAttribute('data-act', 'fc-coming');
        item.addEventListener('click', it.go);
      } else item = el('span', 'fc-i', [mark, text]);
      item.setAttribute('data-kind', it.kind);
      if (it.title) item.title = it.title;
      line.appendChild(item);
    });
    return line;
  };

  // ---------------------------------------------------------------------------------------------- the foot ----
  /** The rail's last line: the cards end the same distance above the window's foot as it does. */
  function railRoom() {
    const rail = doc.querySelector('.sh-rail');
    if (!rail || !rail.getClientRects().length) return null;
    let low = 0;
    rail.querySelectorAll('*').forEach((n) => {
      if (n.children.length) return;
      const r = n.getBoundingClientRect();
      if (r.height && r.width && r.bottom > low) low = r.bottom;
    });
    return low ? Math.round(root.innerHeight - low) : null;
  }
  function setFoot(ctx) {
    const html = doc.documentElement;
    const view = ctx.root && ctx.root.parentElement;
    const room = !ctx.stacked && view ? railRoom() : null;
    if (room == null) { html.style.removeProperty('--fc-foot'); return; }
    // the view's own padding is the stage's distance from the view's foot: what is under the view is added back
    const under = Math.max(0, Math.round(root.innerHeight - view.getBoundingClientRect().bottom));
    const was = parseFloat(getComputedStyle(view).paddingBottom) || 0;
    const want = Math.max(8, room - under) + 'px';
    if (html.style.getPropertyValue('--fc-foot') !== want) html.style.setProperty('--fc-foot', want);
    void was;
  }

  // ----------------------------------------------------------------------------------------------- the key ----
  const RANK = { waiting: 0, failed: 1, decided: 2, unusual: 3, kept: 4, unjudged: 5 };
  const toneOf = (day) => (day.tone === 'bad' ? 'bad' : day.outcome === 'unusual' ? 'warn' : 'ink');
  function keyOf(ctx) {
    const Kit = root.Kit, month = ctx.month, State = root.State;
    if (!Kit || !month || !month.days) return null;
    let days = month.days.slice();
    // a young month shows the month before under it: its marks are on screen too
    if (ctx.slot && ctx.slot.querySelector('.ov-bgrid') && month.before && month.before.month) {
      try { days = days.concat(State.month(month.before.month).days); } catch (e) { /* the month alone */ }
    }
    const seen = {};
    days.forEach((d) => { if (RANK[d.outcome] !== undefined && !seen[d.outcome]) seen[d.outcome] = d; });
    const item = (mark, word) => el('span', 'fc-key-i', [mark, el('span', null, [word])]);
    const kids = Object.keys(seen).sort((a, b) => RANK[a] - RANK[b]).map((o) => {
      const g = Kit.icon((root.icon && root.icon.state && root.icon.state[o]) || 'circle', { size: 12, cls: 'fc-key-g' });
      g.setAttribute('data-tone', toneOf(seen[o]));
      return item(g, seen[o].word);
    });
    if (days.some((d) => (d.changes || []).some((c) => c.role === 'from'))) kids.push(item(Kit.icon('flag', { size: 12, cls: 'fc-key-g' }), 'Rule change'));
    if (ctx.mode === 'calendar' && days.some((d) => (d.ticks || []).length)) {
      const tk = el('i', 'fc-key-tk');
      tk.setAttribute('aria-hidden', 'true');
      [0, 1, 2, 3, 4].forEach((k) => tk.appendChild(el('i', k === 3 ? 'is-up' : null)));
      kids.push(item(tk, 'One tick a file'));
    }
    if (!kids.length) return null;
    const key = el('p', 'fc-key', kids);
    key.setAttribute('data-part', 'fc-key');
    return key;
  }
  function key(ctx) {
    const slot = ctx.slot;
    if (!slot) return;
    const had = slot.querySelector(':scope > .fc-key');
    if (ctx.mode !== 'calendar') { if (had) had.remove(); return; }
    const sign = (ctx.month && ctx.month.month) + '|' + !!slot.querySelector('.ov-bgrid') + '|' + (ctx.month && ctx.month.days ? ctx.month.days.map((d) => d.outcome + (d.changes || []).length).join(',') : '');
    if (had && had.getAttribute('data-sign') === sign) return;
    const k = keyOf(ctx);
    if (had) had.remove();
    if (!k) return;
    k.setAttribute('data-sign', sign);
    slot.appendChild(k);
  }

  // --------------------------------------------------------------------------------------------- the panel ----
  /** The free room above the panel's foot: from the lowest section's foot to the foot's top. */
  function freeAbove(face) {
    const act = face.querySelector(':scope > .ov-act');
    if (!act) return null;
    const kids = Array.prototype.filter.call(face.children, (c) => c !== act && c.getClientRects().length);
    if (!kids.length) return null;
    const low = Math.max.apply(null, kids.map((c) => c.getBoundingClientRect().bottom));
    const gap = parseFloat(getComputedStyle(face).rowGap) || 0;
    return Math.floor(act.getBoundingClientRect().top - low - gap);
  }
  /** One pass: the Why picture taller where there is room, shorter where the panel overflows. True if it redrew. */
  function grow(ctx) {
    const panel = ctx.panel, day = ctx.day, State = root.State, Charts = root.Charts;
    if (!panel || !day || !State || !Charts || ctx.face !== 'day' || ctx.stacked) return false;
    const inner = panel.querySelector('.ov-panel-in'), face = panel.querySelector('.ov-face');
    const pic = panel.querySelector('[data-part="why"] .ov-pic');
    if (!inner || !face || !pic || !day.cause || !day.cause.file) return false;
    let file = null;
    try { file = State.file(day.cause.file, day.d); } catch (e) { file = null; }
    if (!file || (file.picture && file.picture.kind === 'mix')) return false;
    const svg = pic.querySelector('svg');
    if (!svg) return false;
    const now = Math.round(+(svg.getAttribute('height') || 0)) || Math.round(svg.getBoundingClientRect().height) || PIC_MIN;
    const over = Math.max(0, inner.scrollHeight - inner.clientHeight);
    const free = over ? -over : (freeAbove(face) || 0) - ROOM;
    const want = Math.max(PIC_MIN, Math.min(PIC_CAP, now + free));
    if (Math.abs(want - now) < 4) return false;
    let next = null;
    try { next = Charts.picture(file, { size: 'hero', height: want, tone: day.tone === 'bad' ? undefined : 'ink' }); } catch (e) { next = null; }
    if (!next) return false;
    pic.textContent = '';
    pic.appendChild(next);
    pic.setAttribute('data-fc-h', String(want));
    return true;
  }

  /** The day so far's steps, opened where they fit under a tall window and the person has not closed them; closed
   *  again where they no longer fit. A press on the summary closes what this try opened (and it stays closed for that
   *  day's section). True if it changed anything. */
  function steps(ctx) {
    const panel = ctx.panel;
    if (!panel || ctx.face !== 'day' || ctx.stacked) return false;
    const face = panel.querySelector('.ov-face'), sec = panel.querySelector('.ov-sofar');
    const tl = sec && sec.querySelector(':scope > .k-timeline'), sum = sec && sec.querySelector('.ov-sofar-sum');
    if (!face || !tl || !sum || sec.hasAttribute('data-fc-shut')) return false;
    if (!sum.hasAttribute('data-fc-wired')) {
      sum.setAttribute('data-fc-wired', '');
      sum.addEventListener('click', (e) => {
        if (!sec.hasAttribute('data-fc-auto')) return;
        e.stopImmediatePropagation();
        tl.hidden = true;
        sum.setAttribute('aria-expanded', 'false');
        sec.removeAttribute('data-fc-auto');
        sec.setAttribute('data-fc-shut', '');
      }, true);
    }
    const auto = sec.hasAttribute('data-fc-auto');
    if (!tl.hidden && !auto) return false;                     // the person opened them
    const was = tl.hidden;
    tl.hidden = false;
    const tlH = Math.ceil(tl.getBoundingClientRect().height) + (parseFloat(getComputedStyle(sec).rowGap) || 0);
    tl.hidden = was;
    const free = (freeAbove(face) || 0) + (auto ? tlH : 0);
    const fits = root.innerHeight >= 940 && free >= tlH + ROOM;
    if (fits && !auto) { tl.hidden = false; sum.setAttribute('aria-expanded', 'true'); sec.setAttribute('data-fc-auto', ''); return true; }
    if (!fits && auto) { tl.hidden = true; sum.setAttribute('aria-expanded', 'false'); sec.removeAttribute('data-fc-auto'); return true; }
    return false;
  }

  // ------------------------------------------------------------------------------------------- the binding ----
  function wrap() {
    const was = root.OverviewBinding;
    if (!was || typeof was.place !== 'function' || was.fillComing) return;
    root.OverviewBinding = {
      fillComing: true,
      place(ctx) {
        if (ctx) { try { setFoot(ctx); key(ctx); } catch (e) { if (root.console) root.console.error('fill-coming', e); } }
        was.place(ctx);
        if (ctx && ctx.panel) {
          const run = () => { try { for (let k = 0; k < 3 && grow(ctx); k++); steps(ctx); } catch (e) { if (root.console) root.console.error('fill-coming', e); } };
          run();
          if (root.requestAnimationFrame) root.requestAnimationFrame(run);
          // the panel's middle cross-fades in after the draw: once more when it has landed
          clearTimeout(wrap.t); wrap.t = setTimeout(run, 340);
        }
      },
    };
  }
  wrap();
})(window);
