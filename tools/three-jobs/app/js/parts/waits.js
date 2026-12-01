/*
 * parts/waits.js: What waits as a picture, and the choice as a picture (the `waits` and `choice` parts of
 * window.OverviewParts; views/home.js calls them). No sentences on the screen: each one is the picture's accessible
 * name and title. Styles: css/parts/waits.css (prefix .wd-).
 *
 * waits(ctx), a day that waits now: the reach read left to right, three boxes of one shape. The sections of the flow
 * the hold reaches (State.impact(d).bySection, in the record's order), each a box with its label and count inside and
 * ONE MARK AN OUTPUT of that section (all of them, from State.outputs(d)): a waiting one a rose chip cut by the pause
 * shape, one that went out a dim outlined square. The published product (the section whose outputs carry a contract)
 * is the box ringed in rose, its name in sentence case with the share that waits ("5 / 13", the 5 large in rose), and
 * inside it the product's own tables as small table tiles, each a button to that table in Outputs: the held ones first,
 * a rose edge and the pause in the cap, on one rose band tagged with the day readers still have ("Tue 26"); the fresh
 * ones dim and whole. What is safe is one tick and its count at the section's top right ("✓ 29", Outputs on that day).
 * The tiles grow with the window's height (a third of what the panel gains), never with data.
 * A day decided (or kept back): the same reach in pale ink, nothing rose, the held tiles' caps ticked (or hatched), the
 * band tagged with the day readers kept meanwhile. The decision's steps are not drawn here: the day so far's time line
 * (.ov-sofar, home.js) draws them with their hours.
 * A day that went out: one mark, a tick, "13 / 13" and the product's tiles small and whole.
 *
 * choice(ctx), the panel foot's Recommended line (home.js act(), placed ON the line, so the recommendation is said
 * once): the recommended choice with the page's ↳ mark and its day, then publishing as is and the day it would show,
 * and where their rows differ by more than a twentieth, a bar each on one scale with the held file's rows
 * ("1,438 apps" against "0 apps"; State.day(d).choices[].rows, as the decision sheet figures them). Where the rows
 * would be all but the same the bars say nothing and are not drawn: the two days stand alone, as-is marked with the
 * page's glyph for what paused the day. Returns null (the page's own line stands) where no as-is choice differs.
 *
 * Hooks: data-act="hold-outputs" (the product's name, the safe count, the one mark of a day that went out: Outputs on
 * that day), data-act="hold-pipeline" (the Bronze and Posture boxes: the Pipeline on that day), data-act="wd-output"
 * with data-output (a table tile: that table in Outputs), data-part="reach", data-part="choice".
 */
(function (root) {
  'use strict';
  const P = root.OverviewParts = root.OverviewParts || {};
  const ID = 'wd';
  const SVGNS = 'http://www.w3.org/2000/svg';

  const go = (App, name, params) => { if (!App.view || App.view(name)) App.go(name, params || {}); };
  const svg = (w, h, inner, cls) => {
    const s = document.createElementNS(SVGNS, 'svg');
    s.setAttribute('viewBox', '0 0 ' + w + ' ' + h); s.setAttribute('width', w); s.setAttribute('height', h);
    s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false');
    if (cls) s.setAttribute('class', cls);
    s.innerHTML = inner;
    return s;
  };
  const shortDay = (App, d) => { try { return App.fmt.wd(d); } catch (e) { return d; } };
  const nounSaid = (fmt, n, noun) => fmt.n(n) + ' ' + (noun ? (typeof noun === 'string' ? noun : n === 1 ? noun.one : noun.many) : 'rows');

  /** A straight arrow, a stroke the weight of the boxes' edges, its head no larger than a mark. */
  const arrow = (h) => h('span.' + ID + '-arr', { 'aria-hidden': 'true' },
    svg(14, 10, '<path d="M1 5H12" /><path d="M9 2L12.5 5L9 8" />', ID + '-arr-svg'));

  /** The product's own tables: those with a contract, else every output. */
  const productOf = (o) => { const p = (o.list || []).filter((x) => x.contract); return p.length ? p : null; };

  P.waits = function (ctx) {
    const { h, State, Kit, App, date, day } = ctx;
    const fmt = App.fmt;
    const imp = State.impact ? State.impact(date) : null;
    const o = ctx.outputs || State.outputs(date);
    const product = productOf(o);

    /** A table tile: a cap and its rows, uniform (a tile is a table, not a measure). */
    function tile(x, kind, readersDay) {
      const rows = kind === 'held' && x.readers && x.readers.rows != null ? x.readers.rows : x.rows;
      const state = kind === 'held' ? (readersDay ? 'still ' + readersDay + ' (waits)' : 'waits') : kind === 'done' ? 'held, then went out' : kind === 'kept' ? 'kept back' : 'went out';
      const said = x.name + ': ' + (rows != null ? nounSaid(fmt, rows, x.noun) + ', ' : '') + state;
      const cap = kind === 'held' ? Kit.icon('s-paused', { size: 8, cls: ID + '-tg' }) : kind === 'done' ? Kit.icon('s-decided', { size: 9, cls: ID + '-tg' }) : kind === 'kept' ? Kit.icon('s-kept', { size: 9, cls: ID + '-tg' }) : null;
      return h('button.' + ID + '-tile.' + ID + '-t-' + kind, { type: 'button', 'data-act': 'wd-output', 'data-output': x.id, title: said, 'aria-label': said + '. Open it in Outputs',
        onclick: (e) => { e.stopPropagation(); go(App, 'outputs', { date, output: x.id }); } },
      h('span.' + ID + '-cap', { 'aria-hidden': 'true' }, cap), h('span.' + ID + '-body', { 'aria-hidden': 'true' }));
    }

    // ---------------------------------------------------------------------------------- a day that went out ----
    if (!imp || !imp.state || !imp.n) {
      const list = product || o.list || [];
      const out = list.filter((x) => x.state === 'published').length;
      const all = out === list.length;
      const said = fmt.n(out) + ' of ' + fmt.n(list.length) + (product ? ' product tables' : ' outputs') + ' published on ' + day.label + '; ' + fmt.n(o.published) + ' of ' + fmt.plural(o.of, 'output') + ' in all.';
      return h('div.' + ID + '.' + ID + '-out', null,
        h('button.' + ID + '-one', { type: 'button', 'data-act': 'hold-outputs', title: said, 'aria-label': said + ' Open the outputs', onclick: () => go(App, 'outputs', { date }) },
          Kit.icon(all ? 's-normal' : 's-notpublished', { size: 14, cls: ID + '-g' + (all ? ' ' + ID + '-ok' : '') }),
          h('span.' + ID + '-frac', null, h('b', null, fmt.n(out)), h('span.' + ID + '-sl', null, '/'), fmt.n(list.length)),
          h('span.' + ID + '-mini', { 'aria-hidden': 'true', style: '--wd-n:' + list.length }, list.map((x) => h('i.' + ID + '-mt' + (x.state === 'published' ? '' : '.' + ID + '-mt-no'))))));
    }

    const now = imp.state === 'waiting';
    const kept = imp.state === 'kept';
    const waitingIds = new Set(imp.outputs.map((x) => x.id));
    const prodSection = (() => { const s = (imp.bySection || []).find((x) => x.contracts > 0); return s ? s.name : null; })();
    const prodTitle = (root.DATA && root.DATA.flow && root.DATA.flow.product && root.DATA.flow.product.title) || null;
    const dash = (imp.reads || []).find((r) => r.kind === 'dashboard');
    const prodName = prodTitle || (dash ? dash.name : prodSection);
    const markGlyph = now ? null : kept ? 's-kept' : 's-decided';
    const verb = now ? 'wait' : kept ? 'were kept back' : 'waited';
    // the day readers have while it waits, or had while it was held: from the outputs' own readers, else the day's
    const readersOf = () => {
      const w = (o.list || []).find((x) => waitingIds.has(x.id) && x.readers && x.readers.day);
      const d = w ? w.readers.day : imp.readers && imp.readers.day;
      return d ? { d, short: shortDay(App, d), label: w ? w.readers.label : imp.readers.label } : null;
    };
    const readers = readersOf();

    /** One output's mark in a pipeline box: its title and name say what it is. */
    function mark(out) {
      const w = waitingIds.has(out.id);
      const said = out.name + (w ? (now ? ' · waits' : kept ? ' · kept back' : ' · waited') : ' · went out');
      return h('span.' + ID + '-m' + (w ? '.' + ID + '-mw' : '.' + ID + '-mo'), { title: said, role: 'img', 'aria-label': said },
        w && markGlyph ? Kit.icon(markGlyph, { size: 10, cls: ID + '-mg' }) : null);
    }

    // ------------------------------------------------------------------------------------------ the reach ----
    const heldNames = imp.held.map((x) => x.name);
    const sections = (imp.bySection || []).map((s) => {
      const all = (o.list || []).filter((x) => x.section === s.name);
      const raw = all.length ? all : (s.outputs || []).map((x) => Object.assign({ name: x.name }, x));
      const list = raw.filter((x) => waitingIds.has(x.id)).concat(raw.filter((x) => !waitingIds.has(x.id)));
      return { name: s.name, n: s.n, of: s.of, list, product: s.name === prodSection };
    });

    const cells = [];
    sections.forEach((s) => {
      if (cells.length) cells.push(arrow(h));
      const names = s.list.filter((x) => waitingIds.has(x.id)).map((x) => x.name);
      if (!s.product) {
        const said = fmt.n(s.n) + ' of ' + fmt.n(s.of) + ' ' + s.name + ' outputs ' + verb + ': ' + names.join(', ') + '.';
        cells.push(h('button.' + ID + '-box', {
          type: 'button', 'data-act': 'hold-pipeline', 'data-sec': s.name, title: said, 'aria-label': said + ' Open the pipeline on ' + day.label,
          onclick: () => go(App, 'pipeline', { date }) },
        h('span.' + ID + '-lab', null, h('span.' + ID + '-name', null, s.name), h('span.' + ID + '-cnt', null, h('b', null, fmt.n(s.n)), '/' + fmt.n(s.of))),
        h('span.' + ID + '-marks', { style: '--wd-cols:' + colsOf(s.list.length) }, s.list.map(mark))));
        return;
      }
      // the product: its own tables, the held ones first on one band tagged with the day readers have
      const tables = product || s.list;
      const held = tables.filter((x) => waitingIds.has(x.id));
      const fresh = tables.filter((x) => !waitingIds.has(x.id));
      const kind = now ? 'held' : kept ? 'kept' : 'done';
      const said = fmt.n(s.n) + ' of ' + fmt.n(s.of) + ' tables of the published product' + (prodName ? ', ' + prodName + ',' : '') + ' ' + verb
        + (readers ? (now ? '; readers still see ' + readers.label + ' in them' : kept ? '; readers stay on ' + readers.label : '; readers kept ' + readers.label + ' meanwhile') : '') + ': ' + names.join(', ') + '.';
      const band = held.length ? h('span.' + ID + '-band', { style: '--wd-n:' + held.length },
        readers ? h('span.' + ID + '-tag', { title: now ? 'Readers still see ' + readers.label : 'Readers had ' + readers.label + ' meanwhile' }, readers.short) : null,
        held.map((x) => tile(x, kind, now && readers ? readers.label : null))) : null;
      cells.push(h('div.' + ID + '-prod', { role: 'group', 'aria-label': said },
        h('div.' + ID + '-phead', null,
          h('button.' + ID + '-pname', { type: 'button', 'data-act': 'hold-outputs', 'data-sec': s.name, title: said, 'aria-label': said + ' Open the outputs on ' + day.label,
            onclick: () => go(App, 'outputs', { date }) }, h('span', null, prodName || s.name)),
          h('span.' + ID + '-pfrac', { 'aria-hidden': 'true' }, h('b', null, fmt.n(held.length || s.n)), h('span.' + ID + '-sl', null, '/'), fmt.n(tables.length))),
        h('div.' + ID + '-tiles', { style: '--wd-h:' + held.length + 'fr;--wd-f:' + fresh.length + 'fr' }, band,
          fresh.length ? h('span.' + ID + '-fresh', { style: '--wd-n:' + fresh.length }, fresh.map((x) => tile(x, 'fresh'))) : null)));
    });

    const reachSaid = (heldNames.length ? heldNames.join(', ') + (now ? ' holds ' : ' held ') : '') + fmt.n(imp.n) + ' of ' + fmt.n(imp.of) + ' outputs: '
      + sections.map((s) => fmt.n(s.n) + ' of ' + fmt.n(s.of) + ' in ' + (s.product ? 'the published product' : s.name)).join(', ') + '; ' + fmt.n(imp.out) + ' went out.';
    const reach = h('div.' + ID + '-reach', { 'data-part': 'reach', role: 'group', 'aria-label': reachSaid }, cells);

    // what is safe: one tick and its count, at the section's top right (while the day waits)
    const safe = now && imp.out ? h('button.' + ID + '-safe', { type: 'button', 'data-act': 'hold-outputs', 'data-row': 'out', title: fmt.n(imp.out) + ' of ' + fmt.plural(imp.of, 'output') + ' went out',
      'aria-label': fmt.n(imp.out) + ' of ' + fmt.plural(imp.of, 'output') + ' went out. Open the outputs on ' + day.label, onclick: () => go(App, 'outputs', { date }) },
    Kit.icon('s-normal', { size: 12, cls: ID + '-g ' + ID + '-ok' }), h('b', null, fmt.n(imp.out))) : null;

    return h('div.' + ID + '.' + ID + (now ? '-now' : '-past'), null, safe, reach);
  };

  /** How many columns a box's marks take: one row up to five, else as square as three rows allow. */
  function colsOf(n) { return n <= 5 ? n : Math.ceil(n / 3); }

  // ------------------------------------------------------------------------------- the choice, on its line ----
  P.choice = function (ctx) {
    const { h, App, Kit, date, day } = ctx;
    const fmt = App.fmt;
    const choices = ctx.choices || (day && day.choices) || [];
    const rec = choices.find((c) => c.recommended);
    const asis = choices.find((c) => c.choice === 'asis');
    if (!rec || !asis || rec === asis || rec.rows == null || asis.rows == null) return null;
    const top = Math.max(rec.rows, asis.rows);
    const close = top > 0 && Math.abs(rec.rows - asis.rows) / top < 0.05;
    const VERB = { keep: 'Keep', fill: 'Fill', asis: 'As is', accept: 'Accept', corrected: 'Sent again' };
    const verbOf = (c) => VERB[c.choice] || c.label;
    const dayOf = (c) => (c.choice === 'asis' || c.choice === 'accept' || c.choice === 'corrected' ? date : c.day || c.from || date);
    const nounOf = (c) => c.noun || 'rows';
    const file = Kit.icon('s-file', { size: 12, cls: ID + '-cf' });

    const row = (c) => {
      const isRec = c === rec;
      const kids = [
        h('span.' + ID + '-clab', null, isRec ? Kit.icon('corner-down-right', { size: 14, cls: ID + '-cg' }) : h('i.' + ID + '-cg0'), verbOf(c)),
        h('span.' + ID + '-cday', null, shortDay(App, dayOf(c)), close && c === asis && day && day.cause ? Kit.icon('s-unusual', { size: 12, cls: ID + '-cw' }) : null),
      ];
      if (!close) {
        kids.push(h('span.' + ID + '-ctrack', { 'aria-hidden': 'true' }, h('span.' + ID + '-cbar', { style: '--wd-f:' + (top ? c.rows / top : 0) })));
        kids.push(h('span.' + ID + '-cnum', null, isRec ? file : file.cloneNode(true), h('b', null, fmt.n(c.rows)), ' ' + nounOf(c)));
      }
      return h('span.' + ID + '-crow' + (isRec ? '.' + ID + '-crec' : ''), null, kids);
    };
    const what = (day && day.cause && day.cause.name) || 'the held file';
    const said = 'Recommended: ' + rec.label + '. '
      + (close
        ? 'Readers would see ' + fmt.n(rec.rows) + ' or ' + fmt.n(asis.rows) + ' ' + nounOf(rec) + ' either way; what differs is the day they see: '
          + shortDay(App, dayOf(rec)) + ', or ' + shortDay(App, dayOf(asis)) + (day && day.cause ? ' with what paused it' : '') + ' if published as is.'
        : 'Rows of ' + what + ' readers would get: ' + fmt.n(rec.rows) + ' ' + nounOf(rec) + ' (' + shortDay(App, dayOf(rec)) + '); published as is, '
          + fmt.n(asis.rows) + ' ' + nounOf(asis) + ' (' + shortDay(App, dayOf(asis)) + ').');
    return h('div.' + ID + '-choice' + (close ? '.' + ID + '-close' : ''), { 'data-part': 'choice', 'data-day': date, role: 'img', 'aria-label': said, title: said }, row(rec), row(asis));
  };
})(window);
