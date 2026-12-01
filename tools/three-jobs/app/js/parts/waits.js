/*
 * parts/waits.js: What waits as a picture, and the choice as a picture (the `waits` and `choice` parts of
 * window.OverviewParts; views/home.js calls them). No sentences on the screen: each one is the picture's accessible
 * name and title. Styles: css/parts/waits.css (prefix .wd-).
 *
 * ONE MARK AN OUTPUT, everywhere in the section: a small upright tile (4:5) with the state's glyph. Waiting now: rose,
 * cut by the pause bars. Went out: a dim outline, empty. Held, then out: the outline with the ticked box. Kept back:
 * the outline with the kept glyph. Bronze, Posture and the product draw the same tile; only its size differs.
 *
 * waits(ctx), a day that waits now: the reach read left to right, three boxes of one shape. The sections of the flow
 * the hold reaches (State.impact(d).bySection, in the record's order), each a box with its label and count and one
 * tile an output of that section (all of them, from State.outputs(d)). The published product (the section whose
 * outputs carry a contract) is the box ringed in rose, its name whole (it wraps, never an ellipsis) with the share that
 * waits ("5 / 13", the 5 large in rose). Inside it, what readers lose:
 *   - where the window is 940 px tall or more, the held tables NAMED (the record's names, 12 px), each with a bar of
 *     the rows readers still have of it (State.outputs(d).list[].readers.rows, one scale for all of them), under the
 *     tag of the day those rows are from ("Tue 26"); the fresh tables as dim tiles on the tag's line;
 *   - below that height, or in the compact form, the held tables as tiles on one rose band tagged with that day, the
 *     fresh ones dim after it.
 * Every table is a button to that table in Outputs. What went out is the reach's last mark: a tick and its count at
 * the end of the row ("29", Outputs on that day).
 * A day decided (or kept back): the same reach in pale ink, nothing rose, the held tiles ticked (or kept), the band
 * tagged with the day readers kept meanwhile, never named (its quiet form). The decision's steps are not drawn here:
 * the day so far's time line (.ov-sofar, home.js) draws them with their hours.
 * A day that went out: one mark, a tick, "13 / 13" and the product's tiles small and whole.
 *
 * THE COMPACT FORM (rulings 11 and 17): where the section (the element with data-part="waits" that holds this part)
 * carries data-fit="compact", the smallest honest form: the three boxes in one row about 64 px high, each label and
 * fraction on one line where it fits, the ring on the product, every output a small tile, nothing named. The style
 * sheet draws it from the attribute alone (css/parts/waits.css, [data-fit="compact"]), so it follows the attribute
 * the moment it changes with nothing to rebuild; the part also watches the attribute once attached and copies it onto
 * its own root (data-fit on div.wd), for a test or a later rule to read.
 *
 * choice(ctx), the panel foot's Recommended line (home.js act(), placed ON the line, so the recommendation is said
 * once): the recommended choice with the page's ↳ mark and its day, then publishing as is and the day it would show,
 * and beside each a picture of what DIFFERS between the two, on one scale:
 *   - their rows, where they differ by more than a twentieth: a bar each ("1,438 apps" against "0 apps"; State.day(d)
 *     .choices[].rows, as the decision sheet figures them; zero is a hairline, never left out);
 *   - else, where a share held the day (State.cell(d).lead.picture 'share'), that value's share on one lane of 0 to
 *     100% with its usual band (State.file(file, d).values, the judge's range): Keep at the share of the day it keeps
 *     (State.file(file, keepDay).values), As is at today's, ringed with the pause in rose where it stands outside;
 *   - else the two days on one line of days, the kept day and today: two marks.
 * Returns null (the page's own line stands) where no as-is choice differs.
 *
 * Hooks: data-act="hold-outputs" (the product's name, the count of what went out, the one mark of a day that went
 * out: Outputs on that day), data-act="hold-pipeline" (the Bronze and Posture boxes: the Pipeline on that day),
 * data-act="wd-output" with data-output (a table tile or a named table: that table in Outputs), data-part="reach",
 * data-part="choice", data-pic on the choice ("rows", "share" or "days").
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

  /** A table's name with a break allowed after each underscore, so a long one wraps whole parts, never cut. */
  const breakable = (h, name) => {
    const parts = String(name).split('_');
    const out = [];
    parts.forEach((p, i) => { out.push(i < parts.length - 1 ? p + '_' : p); if (i < parts.length - 1) out.push(h('wbr')); });
    return out;
  };

  /**
   * The one mark of an output: an upright tile with the state's glyph. `state`: held (waits now), out (went out),
   * done (held, then went out), kept (kept back). The pause of a held tile is drawn by the style sheet.
   */
  function tileMark(h, Kit, state, tag, attrs, size) {
    const glyph = state === 'done' ? Kit.icon('s-decided', { size: size || 9, cls: ID + '-tg' })
      : state === 'kept' ? Kit.icon('s-kept', { size: size || 9, cls: ID + '-tg' }) : null;
    return h((tag || 'span') + '.' + ID + '-t.' + ID + '-t-' + state, attrs || { 'aria-hidden': 'true' }, glyph);
  }

  /** Watch the section's data-fit once attached and copy it onto the part's root (the style sheet draws from it). */
  function watchFit(el) {
    let tries = 0;
    const attach = () => {
      const sec = el.isConnected && el.closest ? el.closest('[data-part="waits"]') : null;
      if (!sec) { if (++tries < 20 && root.requestAnimationFrame) root.requestAnimationFrame(attach); return; }
      const copy = () => { const f = sec.getAttribute('data-fit'); if (f) el.setAttribute('data-fit', f); else el.removeAttribute('data-fit'); };
      copy();
      if (root.MutationObserver) {
        const mo = new root.MutationObserver(() => { if (!el.isConnected) { mo.disconnect(); return; } copy(); });
        mo.observe(sec, { attributes: true, attributeFilter: ['data-fit'] });
      }
    };
    if (root.requestAnimationFrame) root.requestAnimationFrame(attach); else setTimeout(attach, 0);
    return el;
  }

  P.waits = function (ctx) {
    const { h, State, Kit, App, date, day } = ctx;
    const fmt = App.fmt;
    const imp = State.impact ? State.impact(date) : null;
    const o = ctx.outputs || State.outputs(date);
    const product = productOf(o);

    // ---------------------------------------------------------------------------------- a day that went out ----
    if (!imp || !imp.state || !imp.n) {
      const list = product || o.list || [];
      const out = list.filter((x) => x.state === 'published').length;
      const all = out === list.length;
      const said = fmt.n(out) + ' of ' + fmt.n(list.length) + (product ? ' product tables' : ' outputs') + ' published on ' + day.label + '; ' + fmt.n(o.published) + ' of ' + fmt.plural(o.of, 'output') + ' in all.';
      return watchFit(h('div.' + ID + '.' + ID + '-out', null,
        h('button.' + ID + '-one', { type: 'button', 'data-act': 'hold-outputs', title: said, 'aria-label': said + ' Open the outputs', onclick: () => go(App, 'outputs', { date }) },
          Kit.icon(all ? 's-normal' : 's-notpublished', { size: 14, cls: ID + '-g' + (all ? ' ' + ID + '-ok' : '') }),
          h('span.' + ID + '-frac', null, h('b', null, fmt.n(out)), h('span.' + ID + '-sl', null, '/'), fmt.n(list.length)),
          h('span.' + ID + '-mini', { 'aria-hidden': 'true' }, list.map((x) => tileMark(h, Kit, x.state === 'published' ? 'out' : 'kept', 'span', { 'aria-hidden': 'true' }, 7))))));
    }

    const now = imp.state === 'waiting';
    const kept = imp.state === 'kept';
    const waitingIds = new Set(imp.outputs.map((x) => x.id));
    const prodSection = (() => { const s = (imp.bySection || []).find((x) => x.contracts > 0); return s ? s.name : null; })();
    const prodTitle = (root.DATA && root.DATA.flow && root.DATA.flow.product && root.DATA.flow.product.title) || null;
    const dash = (imp.reads || []).find((r) => r.kind === 'dashboard');
    const prodName = prodTitle || (dash ? dash.name : prodSection);
    const heldState = now ? 'held' : kept ? 'kept' : 'done';
    const verb = now ? 'wait' : kept ? 'were kept back' : 'waited';
    // the day readers have while it waits, or had while it was held: from the outputs' own readers, else the day's
    const readersOf = () => {
      const w = (o.list || []).find((x) => waitingIds.has(x.id) && x.readers && x.readers.day);
      const d = w ? w.readers.day : imp.readers && imp.readers.day;
      return d ? { d, short: shortDay(App, d), label: w ? w.readers.label : imp.readers.label } : null;
    };
    const readers = readersOf();

    /** One output's tile in a pipeline box: its title and name say what it is. */
    function mark(out) {
      const w = waitingIds.has(out.id);
      const said = out.name + (w ? (now ? ' · waits' : kept ? ' · kept back' : ' · waited') : ' · went out');
      return tileMark(h, Kit, w ? heldState : 'out', 'span', { title: said, role: 'img', 'aria-label': said }, 7);
    }

    /** A product table as a tile button. */
    function tableTile(x, state) {
      const rows = state === 'held' && x.readers && x.readers.rows != null ? x.readers.rows : x.rows;
      const word = state === 'held' ? (readers ? 'readers still see ' + readers.label : 'waits') : state === 'done' ? 'held, then went out' : state === 'kept' ? 'kept back' : 'went out';
      const said = x.name + ': ' + (rows != null ? nounSaid(fmt, rows, x.noun) + ', ' : '') + word;
      return tileMark(h, Kit, state, 'button', { type: 'button', 'data-act': 'wd-output', 'data-output': x.id, title: said, 'aria-label': said + '. Open it in Outputs',
        onclick: (e) => { e.stopPropagation(); go(App, 'outputs', { date, output: x.id }); } });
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
        h('span.' + ID + '-marks', { style: '--wd-cols:' + colsOf(s.list.length) + ';--wd-cols-c:' + colsCompact(s.list.length) }, s.list.map(mark))));
        return;
      }
      // the product: its own tables, the held ones first
      const tables = product || s.list;
      const held = tables.filter((x) => waitingIds.has(x.id));
      const fresh = tables.filter((x) => !waitingIds.has(x.id));
      const said = fmt.n(s.n) + ' of ' + fmt.n(s.of) + ' tables of the published product' + (prodName ? ', ' + prodName + ',' : '') + ' ' + verb
        + (readers ? (now ? '; readers still see ' + readers.label + ' in them' : kept ? '; readers stay on ' + readers.label : '; readers kept ' + readers.label + ' meanwhile') : '') + ': ' + names.join(', ') + '.';
      const tag = readers ? h('span.' + ID + '-tag', { title: now ? 'Readers still see ' + readers.label : 'Readers had ' + readers.label + ' meanwhile' }, readers.short) : null;

      // tiles: the held ones on one band tagged with the readers' day, the fresh ones dim after it
      const band = held.length ? h('span.' + ID + '-band', { style: '--wd-n:' + held.length }, tag, held.map((x) => tableTile(x, heldState))) : null;
      // (the compact form says the share that waits on the tiles' own row, so the name keeps the head to itself)
      const fracC = h('span.' + ID + '-pfrac.' + ID + '-pfrac-c', { 'aria-hidden': 'true' }, h('b', null, fmt.n(held.length || s.n)), h('span.' + ID + '-sl', null, '/'), fmt.n(tables.length));
      const tiles = h('div.' + ID + '-tiles', { style: '--wd-h:' + held.length + 'fr;--wd-f:' + fresh.length + 'fr' }, fracC, band,
        fresh.length ? h('span.' + ID + '-fresh', { style: '--wd-n:' + fresh.length }, fresh.map((x) => tableTile(x, 'out'))) : null);

      // named (while it waits, where the window is tall enough): each held table, its name and the rows readers have
      let named = null;
      const withRows = held.filter((x) => x.readers && x.readers.rows != null);
      if (now && held.length && withRows.length === held.length) {
        const top = Math.max.apply(null, held.map((x) => x.readers.rows)) || 1;
        named = h('div.' + ID + '-named', null,
          h('div.' + ID + '-nhead', null, tag ? tag.cloneNode(true) : null,
            fresh.length ? h('span.' + ID + '-nfresh', null, fresh.map((x) => tableTile(x, 'out'))) : null),
          h('div.' + ID + '-nlist', null, held.map((x) => {
            const r = x.readers;
            const t = x.id + ': readers still see ' + nounSaid(fmt, r.rows, x.noun) + ' of ' + r.label + (x.rows != null ? '; today’s would be ' + fmt.n(x.rows) : '');
            return h('button.' + ID + '-nrow', { type: 'button', 'data-act': 'wd-output', 'data-output': x.id, title: t, 'aria-label': t + '. Open it in Outputs',
              onclick: (e) => { e.stopPropagation(); go(App, 'outputs', { date, output: x.id }); } },
            tileMark(h, Kit, heldState),
            h('span.' + ID + '-nname', { 'aria-hidden': 'true' }, breakable(h, x.id)),
            h('span.' + ID + '-ntrack', { 'aria-hidden': 'true' }, h('span.' + ID + '-nbar', { style: '--wd-f:' + (r.rows / top) })));
          })));
      }

      cells.push(h('div.' + ID + '-prod' + (named ? '.' + ID + '-has-named' : ''), { role: 'group', 'aria-label': said },
        h('div.' + ID + '-phead', null,
          h('button.' + ID + '-pname', { type: 'button', 'data-act': 'hold-outputs', 'data-sec': s.name, title: said, 'aria-label': said + ' Open the outputs on ' + day.label,
            onclick: () => go(App, 'outputs', { date }) }, h('span', null, prodName || s.name)),
          h('span.' + ID + '-pfrac', { 'aria-hidden': 'true' }, h('b', null, fmt.n(held.length || s.n)), h('span.' + ID + '-sl', null, '/'), fmt.n(tables.length))),
        named, tiles));
    });

    // what went out: the reach's last mark, at the end of its row (while the day waits)
    if (now && imp.out) {
      const t = fmt.n(imp.out) + ' of ' + fmt.plural(imp.of, 'output') + ' went out';
      cells.push(h('button.' + ID + '-safe', { type: 'button', 'data-act': 'hold-outputs', 'data-row': 'out', title: t, 'aria-label': t + '. Open the outputs on ' + day.label, onclick: () => go(App, 'outputs', { date }) },
        Kit.icon('s-normal', { size: 12, cls: ID + '-g ' + ID + '-ok' }), h('b', null, fmt.n(imp.out))));
    }

    const reachSaid = (heldNames.length ? heldNames.join(', ') + (now ? ' holds ' : ' held ') : '') + fmt.n(imp.n) + ' of ' + fmt.n(imp.of) + ' outputs: '
      + sections.map((s) => fmt.n(s.n) + ' of ' + fmt.n(s.of) + ' in ' + (s.product ? 'the published product' : s.name)).join(', ') + '; ' + fmt.n(imp.out) + ' went out.';
    const reach = h('div.' + ID + '-reach', { 'data-part': 'reach', role: 'group', 'aria-label': reachSaid }, cells);

    return watchFit(h('div.' + ID + '.' + ID + (now ? '-now' : '-past'), null, reach));
  };

  /** How many columns a box's tiles take: one row up to five, else as square as three rows allow. */
  function colsOf(n) { return n <= 5 ? n : Math.ceil(n / 3); }
  /** In the compact form: one row up to five, else two rows. */
  function colsCompact(n) { return n <= 5 ? n : Math.ceil(n / 2); }

  // ------------------------------------------------------------------------------- the choice, on its line ----
  P.choice = function (ctx) {
    const { h, App, Kit, State, date, day } = ctx;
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

    // what differs where the rows do not: the held value's share, each choice's against its usual band
    const share = close ? shareOf(State, day, date, dayOf(rec)) : null;
    const pic = !close ? 'rows' : share ? 'share' : 'days';
    const pct = (x) => (fmt.pct ? fmt.pct(x) : Math.round(x * 100) + '%');
    const at = (x) => Math.max(0, Math.min(1, x));

    const lane = (c, isRec) => {
      if (pic === 'rows') {
        return h('span.' + ID + '-ctrack', { 'aria-hidden': 'true' }, h('span.' + ID + '-cbar', { style: '--wd-f:' + (top ? c.rows / top : 0) }));
      }
      if (pic === 'share') {
        const v = isRec ? share.kept : share.today;
        const out = v < share.usual[0] || v > share.usual[1];
        const lo = at(share.usual[0]), hi = at(share.usual[1]);
        return h('span.' + ID + '-lane', { 'aria-hidden': 'true' },
          h('span.' + ID + '-lband', { style: '--wd-a:' + lo + ';--wd-b:' + hi }),
          h('span.' + ID + '-lmark' + (isRec ? '.' + ID + '-lkeep' : out ? '.' + ID + '-lout' : '.' + ID + '-lin'), { style: '--wd-x:' + at(v) }));
      }
      // two days on one line of days: the kept day at the left, today at the right
      return h('span.' + ID + '-lane.' + ID + '-ldays', { 'aria-hidden': 'true' },
        h('span.' + ID + '-lmark' + (isRec ? '.' + ID + '-lkeep' : '.' + ID + '-lout'), { style: '--wd-x:' + (isRec ? 0 : 1) }));
    };
    const num = (c, isRec) => {
      if (pic === 'rows') return h('span.' + ID + '-cnum', null, Kit.icon('s-file', { size: 12, cls: ID + '-cf' }), h('b', null, fmt.n(c.rows)), ' ' + nounOf(c));
      if (pic === 'share') return h('span.' + ID + '-cnum', null, h('b', null, pct(isRec ? share.kept : share.today)), isRec ? ' ' + share.name : null);
      return null;
    };

    const row = (c) => {
      const isRec = c === rec;
      const kids = [
        h('span.' + ID + '-clab', null, isRec ? Kit.icon('corner-down-right', { size: 14, cls: ID + '-cg' }) : h('i.' + ID + '-cg0'), verbOf(c)),
        h('span.' + ID + '-cday', null, shortDay(App, dayOf(c))),
        lane(c, isRec),
        num(c, isRec),
      ];
      return h('span.' + ID + '-crow' + (isRec ? '.' + ID + '-crec' : ''), null, kids);
    };
    const what = (day && day.cause && day.cause.name) || 'the held file';
    const said = 'Recommended: ' + rec.label + '. '
      + (pic === 'rows'
        ? 'Rows of ' + what + ' readers would get: ' + fmt.n(rec.rows) + ' ' + nounOf(rec) + ' (' + shortDay(App, dayOf(rec)) + '); published as is, '
          + fmt.n(asis.rows) + ' ' + nounOf(asis) + ' (' + shortDay(App, dayOf(asis)) + ').'
        : 'Readers would get ' + fmt.n(rec.rows) + ' or ' + fmt.n(asis.rows) + ' ' + nounOf(rec) + ' either way; '
          + (pic === 'share'
            ? 'what differs is ' + share.title + ' ' + share.label + ': ' + pct(share.kept) + ' of rows on ' + shortDay(App, dayOf(rec)) + ', inside its usual '
              + pct(share.usual[0]) + ' to ' + pct(share.usual[1]) + '; ' + pct(share.today) + ' on ' + shortDay(App, dayOf(asis)) + ' if published as is.'
            : 'what differs is the day they see: ' + shortDay(App, dayOf(rec)) + ', or ' + shortDay(App, dayOf(asis)) + (day && day.cause ? ' with what paused it' : '') + ' if published as is.'));
    return h('div.' + ID + '-choice.' + ID + '-pic-' + pic, { 'data-part': 'choice', 'data-pic': pic, 'data-day': date, role: 'img', 'aria-label': said, title: said }, row(rec), row(asis));
  };

  /**
   * The share a choice would leave readers with, where a share held the day: the lead finding's value, its share on
   * the day kept (State.file(file, keepDay).values) and today, and the judge's usual range for it. Null where State
   * cannot give all three.
   */
  function shareOf(State, day, date, keepDay) {
    try {
      const cell = State.cell ? State.cell(date) : null;
      const lead = cell && cell.lead;
      if (!lead || lead.picture !== 'share' || !lead.numbers || !day || !day.cause || !day.cause.file) return null;
      const n = lead.numbers;
      const find = (f) => {
        const col = f && (f.values || []).find((v) => v.column === n.column);
        return col ? (col.values || []).find((v) => v.value === n.value) : null;
      };
      const today = find(State.file(day.cause.file, date));
      const kept = keepDay && keepDay !== date ? find(State.file(day.cause.file, keepDay)) : null;
      if (!today || !kept || kept.share == null) return null;
      const usual = today.usual || n.usual;
      const now = n.share != null ? n.share : today.share;
      if (!usual || now == null) return null;
      const name = n.label && n.label.length <= 12 ? n.label : n.value;
      return { kept: kept.share, today: now, usual, name, label: n.label || n.value, title: n.title || n.column };
    } catch (e) { return null; }
  }
})(window);
