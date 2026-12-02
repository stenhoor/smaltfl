/*
 * tries/waits-choices/try.js: what readers get, each way.
 *
 * The waits part (inside section[data-part=waits], under the page's label) answers "what happens if":
 *  - while a day waits: one line of impact in the record's groups (State.impact(d).outputs by section: "5 product
 *    tables, 5 posture steps and 1 bronze table wait") with how long it has waited; then the decision sheet's own
 *    options as rows, the recommended one first and marked, publishing as is next (the other pole), then the rest in
 *    the sheet's order. Each row: the option's label, what readers would get of the file (rows and noun, the sheet's
 *    own figure, drawn as a bar on one scale for all rows), and, on the recommended row, what it will do in the
 *    record's words (State.day(d).choices[].said) and, where the window has room, the record's reason (`why`). Each
 *    row opens the decision sheet with that option chosen (App.openSheet('decide', { date, choice }): the sheet takes a
 *    row's id, decide.js's head). No filled button here: Decide stays the one.
 *    How many rows show is by the window's height (try.css): two at 900 px with "N more ways", three and the reason
 *    from 960 px, every one from 1050 px; a phone shows three and the reason.
 *  - on a day decided: each step that decided it (what was done, by whom, how long after it was held), then what
 *    readers got, in the record's words (State.day(d).done.steps, readers).
 *  - on a day that went out with something unusual: one quiet line, "All 40 outputs went out at 05:25."
 *  - an ordinary day keeps the page's own (its line and the score).
 *
 * Hooks: data-act="hold-outputs" on the impact line and the went-out line (open Outputs on the day, as the page's own
 * squares did); data-act="waits-choice" with data-choice=<the sheet's row id> on each option row.
 * The page's "Recommended: Keep Tue 26" above Decide is hidden by try.css while these rows show (not said twice).
 */
(function (root) {
  'use strict';
  const P = root.OverviewParts = root.OverviewParts || {};

  /** A choice's id as the decision sheet names its rows (decide.js idOf): two fills differ by the day they fill from. */
  const idOf = (c) => c.choice + (c.from ? ':' + c.from : '');

  /** "a", "a and b", "a, b and c". */
  const listed = (xs) => (xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1]);

  /**
   * The waiting outputs in the record's groups: by section, each counted with its noun (a contract's output is a
   * table of the product, a silver output a step inside the pipeline, any other a table), the product first.
   */
  function groupsOf(impact, fmt) {
    const by = {};
    (impact.outputs || []).forEach((o) => {
      const key = o.section || o.layer || 'other';
      const noun = o.role === 'product' || o.layer !== 'silver' ? 'table' : 'step';
      const g = by[key] || (by[key] = { name: key, n: 0, product: 0, steps: 0 });
      g.n++; if (o.role === 'product') g.product++; if (noun === 'step') g.steps++;
    });
    return Object.keys(by).map((k) => by[k])
      .sort((a, b) => (b.product > 0) - (a.product > 0) || b.n - a.n || a.name.localeCompare(b.name))
      .map((g) => fmt.n(g.n) + ' ' + String(g.name).toLowerCase() + ' ' + (g.steps === g.n ? (g.n === 1 ? 'step' : 'steps') : (g.n === 1 ? 'table' : 'tables')));
  }

  /** The options in the order shown: the recommended one, publishing as is (the other pole), then the sheet's order. */
  function ordered(choices) {
    const rec = choices.filter((c) => c.recommended);
    const asis = choices.filter((c) => !c.recommended && c.choice === 'asis');
    return rec.concat(asis, choices.filter((c) => rec.indexOf(c) < 0 && asis.indexOf(c) < 0));
  }

  const known = (x) => x !== null && x !== undefined;

  /**
   * What an option will do, beyond what its row already shows: the record's sentences, less one that only repeats the
   * row's figure ("Readers keep Tue Mar 26: 1,438 apps."); the whole of it where nothing would be left.
   */
  function beyond(said, fig) {
    const parts = String(said || '').split(/(?<=\.)\s+/);
    if (!fig || parts.length < 2) return said;
    const rest = parts.filter((p) => p.indexOf(fig) < 0);
    return rest.length ? rest.join(' ') : said;
  }

  /** While the day waits: the impact line, then the options as rows. */
  function waiting(ctx) {
    const { h, State, App, Kit, date } = ctx;
    const fmt = App.fmt;
    const day = ctx.day, impact = State.impact(date);
    const choices = ordered(day.choices || []);
    const kids = [];

    // the impact: what waits, in the record's groups, and since when
    const groups = groupsOf(impact, fmt);
    const n = impact.n || (ctx.waited && ctx.waited.n) || 0;
    const said = groups.length ? sentence(listed(groups) + (n === 1 ? ' waits' : ' wait')) : (ctx.waited ? ctx.waited.said : '');
    kids.push(h('button.wc-imp', { type: 'button', 'data-act': 'hold-outputs', 'aria-label': said + (impact.waited ? ', for ' + impact.waited : '') + '. Open the outputs',
      onclick: () => { if (App.view('outputs')) App.go('outputs', { date }); } },
    Kit.icon('s-paused', { size: 14, cls: 'wc-pause' }),
    h('span.wc-imp-t', null, said)));
    if (impact.waited) kids.push(h('span.wc-clock.num', { title: 'Waiting since ' + fmt.time(impact.since), 'aria-label': 'Waiting ' + impact.waited }, Kit.icon('clock', { size: 12 }), impact.waited));

    if (!day.decidable || !choices.length) {
      if (day.choicesNote) kids.push(h('p.wc-note', null, Kit.icon('info', { size: 14 }), h('span', null, day.choicesNote)));
      return kids;
    }

    // what readers would get of the file each way, on one scale
    const most = Math.max.apply(null, choices.map((c) => (known(c.rows) ? c.rows : 0)).concat([1]));
    const rows = choices.map(function (c, i) {
      const rec = !!c.recommended;
      const fig = known(c.rows) ? fmt.n(c.rows) + (c.noun ? ' ' + c.noun : '') : null;
      const hint = !c.may ? listed(c.mayWho || []) + ' only' : c.estimate ? 'an estimate' : c.choice === 'fill' && /marked as filled/.test(c.said || '') ? 'marked as filled' : null;
      const bar = known(c.rows)
        ? h('span.wc-bar', { 'aria-hidden': 'true' }, h('i', { style: 'inline-size:' + (c.rows > 0 ? Math.max(2, Math.round(100 * c.rows / most)) : 0) + '%' }))
        : h('span.wc-bar.wc-bar-none', { 'aria-hidden': 'true' });
      const label = c.label + (rec ? ', recommended' : '') + (fig ? '. Readers get ' + fig : '') + '. ' + (c.said || '') + (rec && c.why ? ' Why: ' + c.why : '') + ' Open the decision with this chosen';
      const btn = h('button.wc-way-b', { type: 'button', 'data-act': 'waits-choice', 'data-choice': idOf(c), 'aria-label': label,
        onclick: () => App.openSheet('decide', { date, choice: idOf(c) }) },
      h('span.wc-name', null, c.label),
      rec ? h('span.wc-rec', null, 'Recommended') : hint ? h('span.wc-hint', null, hint) : null,
      bar,
      h('span.wc-fig.num', null, fig || ''),
      rec && c.said ? h('span.wc-said', null, beyond(c.said, fig)) : null,
      rec && c.why ? h('span.wc-why', null, c.why) : null);
      if (rec && c.why) btn.title = c.why;
      return h('li.wc-way' + (rec ? '.wc-is-rec' : '') + '.wc-at-' + Math.min(i, 5), null, btn);
    });
    kids.push(h('ol.wc-ways', { 'aria-label': 'What readers get, each way' }, rows));

    // what the window has no room for: said, and the way to them (try.css shows the line where rows are hidden)
    const more = (k) => choices.length > k
      ? h('button.wc-more.wc-more-' + k, { type: 'button', 'data-act': 'waits-choice', 'data-choice': '', onclick: () => App.openSheet('decide', { date }) },
        fmt.n(choices.length - k) + ' more ' + (choices.length - k === 1 ? 'way' : 'ways'), Kit.icon('chevron-right', { size: 12 }))
      : null;
    kids.push(more(2), more(3));
    return kids;
  }

  /** On a day decided: each step that decided it, by whom and how long after, then what readers got. */
  function decided(ctx) {
    const { h, State, App, Kit, date } = ctx;
    const fmt = App.fmt;
    const day = ctx.day, done = day.done, impact = State.impact(date);
    const steps = (done && done.steps && done.steps.length ? done.steps : done ? [done] : []);
    const kids = steps.slice(0, 3).map((s, i, all) => h('p.wc-step', null,
      Kit.icon(s.option === 'fill' ? 's-filled' : s.out ? 's-decided' : 's-notpublished', { size: 14, cls: 'wc-step-i' }),
      h('span.wc-step-t', null, h('b', null, s.text),
        (function () {
          const same = i && all[i - 1].by && s.by && all[i - 1].by.name === s.by.name;
          const bits = [s.by && !same ? s.by.name : null, s.after ? s.after + ' after it was held' : null].filter(Boolean);
          return bits.length ? h('span', null, ' · ' + bits.join(', ')) : null;
        })())));
    // what became of what waited, in the record's words (the lead above already says which day readers saw)
    const w = ctx.waited;
    if (w) kids.push(h('p.wc-got', null, sentence(w.said) + (impact.state === 'kept' ? ' ' + fmt.n(impact.out) + ' went out.' : '')));
    return kids;
  }

  /** On a day that went out with something unusual: one quiet line, opening Outputs on it. */
  function wentOut(ctx) {
    const { h, State, App, Kit, date } = ctx;
    const fmt = App.fmt;
    const o = State.outputs(date), all = o.published === o.of;
    const last = (ctx.day.timeline || []).filter((s) => s.out).pop();
    const words = (all ? 'All ' + fmt.n(o.of) : fmt.n(o.published) + ' of ' + fmt.n(o.of)) + ' outputs went out' + (last && last.time ? ' at ' + last.time : '') + '.';
    return h('button.wc-out', { type: 'button', 'data-act': 'hold-outputs', 'aria-label': words + ' Open the outputs', onclick: () => { if (App.view('outputs')) App.go('outputs', { date }); } },
      Kit.icon(all ? 's-normal' : 's-notpublished', { size: 14, cls: all ? 'wc-ok' : '' }), h('span', null, words), Kit.icon('chevron-right', { size: 12, cls: 'wc-go' }));
  }

  const sentence = (s) => { s = String(s || '').trim(); if (!s) return s; s = s[0].toUpperCase() + s.slice(1); return /[.!?]$/.test(s) ? s : s + '.'; };

  // ------------------------------------------------------------------------------------------- fitted to the room ----
  // The section's share of the window: 125 px in a 900 px window, and a third of every pixel the window has beyond that
  // (the panel grows with the window). Within it, the most of the five levels (try.css) that leaves at least GAP above
  // Today so far. Stacked in one column (a phone, a narrow window) the page scrolls: every way but the last level.
  const BASE = 125, AT = 900, GAP = 24, LEVELS = 4;
  function fit(wc) {
    const sec = wc.closest('section');
    if (!sec || !sec.isConnected || !wc.querySelector('.wc-ways')) return;
    const stacked = root.innerWidth < 960;
    if (stacked) { wc.setAttribute('data-fit', '3'); return; }
    const cap = BASE + Math.max(0, root.innerHeight - AT) / 3;
    const next = sec.parentElement && sec.parentElement.querySelector('.ov-sofar, [data-part="so-far"]');
    for (let k = LEVELS; k >= 0; k--) {
      wc.setAttribute('data-fit', String(k));
      const r = sec.getBoundingClientRect();
      const room = next ? next.getBoundingClientRect().top - r.bottom : Infinity;
      if (k === 0 || (r.height <= cap && room >= GAP)) return;
    }
  }
  const fitAll = () => Array.prototype.forEach.call(root.document.querySelectorAll('.wc'), fit);
  let queued = 0;
  const later = () => { if (queued) return; queued = root.requestAnimationFrame(() => { queued = 0; fitAll(); }); };
  root.addEventListener('resize', later);
  if (root.document.fonts && root.document.fonts.ready) root.document.fonts.ready.then(later);

  P.waits = function (ctx) {
    if (ctx.kind === 'ordinary') return null;
    let kids;
    if (ctx.kind === 'waits') kids = waiting(ctx);
    else if (ctx.kind === 'held') kids = decided(ctx);
    else kids = [wentOut(ctx)];
    const el = ctx.h('div.wc', { 'data-kind': ctx.kind }, kids);
    if (ctx.kind === 'waits') later();
    return el;
  };
})(window);
