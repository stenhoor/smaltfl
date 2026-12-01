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
 * A day that went out: one mark, a tick, "13 / 13" and the product's tiles small and whole. Where the page finds room
 * to spare (data-fit="roomy" on the section, data-room the px it may take): the reach in its quiet form, the two largest
 * sections before the product as boxes, then the product's tables named, each with a bar of its rows on one scale, the
 * day's finding marked with the day's glyph where the record names an output drawn (wentOut, below).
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
 *   - else, where a share held the day, that value's share on one lane of 0 to 100% with its usual band, from State's
 *     own field alone (State.day(d).choices[i].share: the share on the day each choice would give readers, and the
 *     record's band): Keep at the share of the day it keeps, As is at today's, ringed with the pause in rose where it
 *     stands outside; the band where the record puts it, at least 4 px wide;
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

  /** Watch the section's data-fit once attached and copy it onto the part's root (the style sheet draws from it);
   *  `onFit(sec)`, where given, is called at once after each change (the roomy form lays its rows to the room). */
  function watchFit(el, onFit) {
    let tries = 0;
    const attach = () => {
      const sec = el.isConnected && el.closest ? el.closest('[data-part="waits"]') : null;
      if (!sec) { if (++tries < 20 && root.requestAnimationFrame) root.requestAnimationFrame(attach); return; }
      const copy = () => { const f = sec.getAttribute('data-fit'); if (f) el.setAttribute('data-fit', f); else el.removeAttribute('data-fit'); if (onFit) onFit(sec); };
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
      const roomy = product ? wentOut(ctx, o, product, all) : null;
      const el = h('div.' + ID + '.' + ID + '-out', null,
        h('button.' + ID + '-one', { type: 'button', 'data-act': 'hold-outputs', title: said, 'aria-label': said + ' Open the outputs', onclick: () => go(App, 'outputs', { date }) },
          Kit.icon(all ? 's-normal' : 's-notpublished', { size: 14, cls: ID + '-g' + (all ? ' ' + ID + '-ok' : '') }),
          h('span.' + ID + '-frac', null, h('b', null, fmt.n(out)), h('span.' + ID + '-sl', null, '/'), fmt.n(list.length)),
          h('span.' + ID + '-mini', { 'aria-hidden': 'true' }, list.map((x) => tileMark(h, Kit, x.state === 'published' ? 'out' : 'kept', 'span', { 'aria-hidden': 'true' }, 7)))),
        roomy ? roomy.el : null);
      return watchFit(el, roomy ? roomy.lay : null);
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

  /**
   * What went out, in its roomy form (drawn only while the page sets data-fit="roomy" on the section: a day that went
   * out with room to spare in the panel; the page puts the room it may take in data-room). The reach of the paused
   * morning in its quiet form, in pale ink: the two largest sections before the product (the record's grouping, State.
   * outputs(d).list[].section; the section of what the day's finding was about too, where it is another), each a box
   * of tiles with its count, then the product, its tables NAMED, each with a bar of its rows that day on one scale.
   * What the day's finding was about (State.cell(d).lead.about, only where the record names an output drawn here)
   * carries the day's own glyph: its row first in the product, or its tile in its box. Rows that do not fit the room
   * become tiles after the named ones (the day's marked table always named); never an ellipsis.
   */
  function wentOut(ctx, o, product, all) {
    const { h, Kit, App, State, date, day } = ctx;
    const fmt = App.fmt;
    const list = o.list || [];
    let lead = null; try { const c = State.cell(date); lead = c && c.lead && c.lead.about ? c.lead.about : null; } catch (e) { lead = null; }
    const marked = lead && list.some((x) => x.id === lead.id) ? lead.id : null;
    const outcome = day && day.outcome;
    const glyphOf = () => (outcome === 'decided' || outcome === 'kept' ? Kit.icon('s-decided', { size: 11, cls: ID + '-rg' })
      : Kit.icon('s-unusual', { size: 11, cls: ID + '-rg ' + ID + '-rg-warn' }));
    const stateWord = outcome === 'decided' || outcome === 'kept' ? 'decided' : 'unusual';
    const prodSec = product[0].section;
    // the sections before the product, in the record's order; the two largest, and the marked output's own
    const order = [];
    list.forEach((x) => { if (x.section !== prodSec && order.indexOf(x.section) < 0) order.push(x.section); });
    const size = (s) => list.filter((x) => x.section === s).length;
    const big = order.slice().sort((a, b) => size(b) - size(a)).slice(0, 2);
    const markedSec = marked ? (list.find((x) => x.id === marked) || {}).section : null;
    if (markedSec && markedSec !== prodSec && big.indexOf(markedSec) < 0) big[1] = markedSec;
    const ups = order.filter((s) => big.indexOf(s) >= 0);
    const cells = [];
    ups.forEach((s) => {
      const outs = list.filter((x) => x.section === s);
      const n = outs.filter((x) => x.state === 'published').length;
      const said = fmt.n(n) + ' of ' + fmt.n(outs.length) + ' ' + s + ' outputs went out on ' + day.label + (outs.some((x) => x.id === marked) ? '; the day’s finding was about ' + lead.name : '') + '.';
      if (cells.length) cells.push(arrow(h));
      cells.push(h('button.' + ID + '-box', { type: 'button', 'data-act': 'hold-pipeline', 'data-sec': s, title: said, 'aria-label': said + ' Open the pipeline on ' + day.label, onclick: () => go(App, 'pipeline', { date }) },
        h('span.' + ID + '-lab', null, h('span.' + ID + '-name', null, s), h('span.' + ID + '-cnt', null, h('b', null, fmt.n(n)), '/' + fmt.n(outs.length))),
        h('span.' + ID + '-marks', { style: '--wd-cols:' + colsOf(outs.length) }, outs.map((x) => (x.id === marked
          ? h('span.' + ID + '-tmark', { role: 'img', 'aria-label': x.name + ' · ' + stateWord, title: x.name + ' · ' + stateWord }, glyphOf())
          : tileMark(h, Kit, x.state === 'published' ? 'out' : 'kept', 'span', { title: x.name + ' · went out', role: 'img', 'aria-label': x.name + ' · went out' }, 7))))));
    });
    if (cells.length) cells.push(arrow(h));
    // the product: its tables named, the marked one first, then the record's order; one scale for every bar
    const tables = product.filter((x) => x.id === marked).concat(product.filter((x) => x.id !== marked));
    const top = Math.max.apply(null, tables.map((x) => x.rows || 0)) || 1;
    const prodTitle = (root.DATA && root.DATA.flow && root.DATA.flow.product && root.DATA.flow.product.title) || prodSec;
    const outN = product.filter((x) => x.state === 'published').length;
    const pSaid = fmt.n(outN) + ' of ' + fmt.n(product.length) + ' tables of the published product, ' + prodTitle + ', went out on ' + day.label + '.';
    const rowOf = (x) => {
      const t = x.name + ': ' + (x.rows != null ? nounSaid(fmt, x.rows, x.noun) : 'no count') + ' on ' + day.label + (x.id === marked ? '; the day’s finding was about it (' + stateWord + ')' : '');
      return h('button.' + ID + '-nrow.' + ID + '-qrow', { type: 'button', 'data-act': 'wd-output', 'data-output': x.id, 'data-marked': x.id === marked ? '' : null, title: t, 'aria-label': t + '. Open it in Outputs',
        onclick: (e) => { e.stopPropagation(); go(App, 'outputs', { date, output: x.id }); } },
      x.id === marked ? glyphOf() : tileMark(h, Kit, x.state === 'published' ? 'out' : 'kept'),
      h('span.' + ID + '-nname', { 'aria-hidden': 'true' }, breakable(h, x.id)),
      h('span.' + ID + '-ntrack', { 'aria-hidden': 'true' }, h('span.' + ID + '-nbar', { style: '--wd-f:' + ((x.rows || 0) / top) })));
    };
    const tileOf = (x) => {
      const t = x.name + ': ' + (x.rows != null ? nounSaid(fmt, x.rows, x.noun) : 'no count') + ' on ' + day.label;
      return tileMark(h, Kit, x.state === 'published' ? 'out' : 'kept', 'button', { type: 'button', 'data-act': 'wd-output', 'data-output': x.id, title: t, 'aria-label': t + '. Open it in Outputs',
        onclick: (e) => { e.stopPropagation(); go(App, 'outputs', { date, output: x.id }); } });
    };
    const rows = tables.map(rowOf);
    const nlist = h('div.' + ID + '-nlist', null, rows);
    const rest = h('div.' + ID + '-rest');
    cells.push(h('div.' + ID + '-prod.' + ID + '-qprod', { role: 'group', 'aria-label': pSaid },
      h('div.' + ID + '-phead', null,
        h('button.' + ID + '-pname', { type: 'button', 'data-act': 'hold-outputs', title: pSaid, 'aria-label': pSaid + ' Open the outputs on ' + day.label, onclick: () => go(App, 'outputs', { date }) }, h('span', null, prodTitle)),
        h('span.' + ID + '-pfrac', { 'aria-hidden': 'true' }, Kit.icon(all ? 's-normal' : 's-notpublished', { size: 12, cls: ID + '-g' + (all ? ' ' + ID + '-ok' : '') }), h('b', null, fmt.n(outN)), h('span.' + ID + '-sl', null, '/'), fmt.n(product.length))),
      nlist, rest));
    const el = h('div.' + ID + '-roomy', null, h('div.' + ID + '-reach.' + ID + '-quiet', { 'data-part': 'reach', role: 'group', 'aria-label': pSaid }, cells));
    // laid to the room the page gives: every row named, then the last ones (never the marked one) as tiles, one at a
    // time, until the form's own height is within the room (measured, synchronously, before anything is painted)
    let quietH = 0;
    const lay = (sec) => {
      const roomyNow = sec.getAttribute('data-fit') === 'roomy';
      if (!roomyNow) {
        // all named again, for the next time; the quiet form's height kept as the base the room is counted from
        rest.replaceChildren(); nlist.replaceChildren.apply(nlist, rows);
        const r = sec.getBoundingClientRect(); if (r.height) quietH = r.height;
        return;
      }
      const room = +sec.getAttribute('data-room') || 0;
      rest.replaceChildren(); nlist.replaceChildren.apply(nlist, rows);
      if (!room || !quietH) return;
      let named = tables.length;
      // within the room, and nothing of the panel's middle under its foot (not a pixel: a scroll of one would show the cue)
      const inner = sec.closest('.ov-panel-in');
      const fits = () => sec.getBoundingClientRect().height - quietH <= room - 8 && (!inner || inner.scrollHeight <= inner.clientHeight);
      while (!fits() && named > 1) {
        named--;
        nlist.replaceChildren.apply(nlist, rows.slice(0, named));
        rest.replaceChildren.apply(rest, tables.slice(named).map(tileOf));
      }
    };
    return { el, lay };
  }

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
    const share = close ? shareOf(rec, asis) : null;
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
   * The share a choice would leave readers with, where a share held the day: State's own field, one source,
   * State.day(d).choices[i].share ({ share, usual: [low, high], within, label, valueLabel, title, column, value }): the
   * recommended choice's (the day it keeps) and as is (today's), on one lane with today's usual band (the record's band
   * for the day judged). Null where State gives either as null.
   */
  function shareOf(rec, asis) {
    const k = rec && rec.share, t = asis && asis.share;
    if (!k || !t || k.share == null || t.share == null) return null;
    const usual = t.usual || k.usual;
    if (!usual) return null;
    const lab = t.valueLabel || t.value;
    const name = lab && String(lab).length <= 12 ? lab : t.value;
    return { kept: k.share, today: t.share, usual, name, label: lab, title: t.title || t.column };
  }
})(window);
