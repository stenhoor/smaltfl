/*
 * parts/waits.js: What waits as a picture, and the choice as a picture (the `waits` and `choice` parts of
 * window.OverviewParts; views/home.js calls them). No sentences on the screen: each one is the picture's accessible
 * name and title. Styles: css/parts/waits.css (prefix .wd-).
 *
 * ONE MARK AN OUTPUT, everywhere in the section: a small upright tile (4:5) with the state's glyph. Waiting now: rose,
 * cut by the pause bars. Went out: a dim outline, empty. Held, then out: the outline with the ticked box. Kept back:
 * the outline with the kept glyph. Every section draws the same tile; only its size differs.
 *
 * waits(ctx), a day that waits now: the reach read left to right, pictures and no table of figures (ruling 13 of the
 * third look). EVERY section of the flow that has outputs is drawn (ruling 2), in the record's own order (State.outputs(d)
 * .list[].section; their order, names and the product's label are State.impact(d).groups, the one grouping of what waits): the pipeline's sections as
 * a column of boxes (Org, Bronze, Apps, Posture), each its name and one tile an output, the held ones first; a section
 * that holds outputs carries the pause and their count in rose ("⏸ 1"), a quiet one its label and dim tiles alone; an
 * arrow; the published product (the section whose outputs carry a contract), the box ringed in rose, its name whole (it
 * wraps, never an ellipsis) and the share that waits with its glyph ("⏸ 5 / 13": a fraction always carries the glyph
 * that says what it counts). At the right of the section's head row, the tiles' key with its totals ("⏸ 11 · ▢ 29": the
 * held tile and their count, the dim tile and the count of the rest, the second a button to what went out); they add up
 * to the forty tiles drawn. No count at the reach's end. Inside the product, what readers lose and who notices:
 *   - where the window is 940 px tall or more, the held tables NAMED: each a row, its pause tile, its name (the record's,
 *     12 px; larger in a wide column, below), a small screen after it where the posture dashboard reads it
 *     (State.impact(d).outputs[].dashboard); under the tag of the day readers still have ("Tue 26", titled "Readers
 *     still see Tue Mar 26"). No row counts on the screen (a table's size, not what readers lose): they stay in each
 *     row's title and accessible name;
 *   - below that height, the held tables as tiles on one rose band, its tag (the readers' day) at its left;
 *   - under the band, on their own line, the tables that went out: a small tick, then their dim tiles, no number;
 *   - then one line of what the posture dashboard shows meanwhile, from the record only: the screen, "Dashboard", the
 *     score of the day readers see and that day ("93.6 · Tue 26": State.impact(d).score.last, or, where later days went
 *     out since, State.impact(that day).score), a button to the Status page (not a Tab stop: the top bar's is).
 * Below 940 px the pipeline's boxes stand two by two with small tiles, so the reach keeps the product's height.
 * THE KEYBOARD (ruling 20): at most seven Tab stops: the count of what went out (the head row's), each held table (a named
 * row or a tile), ONE for the tables that went out (the arrow keys, Home and End move inside it; each tile still a
 * button). The pipeline's boxes and the product's name are buttons a pointer presses, never Tab stops.
 * A day decided (or kept back): the same reach in pale ink, nothing rose, the held tiles ticked (or kept) and each held
 * count with the ticked box (or the kept glyph); decided and gone out since, the band tagged with the day readers had
 * meanwhile and the pipeline two by two. The decision's steps are not drawn here: the day so far's time line (.ov-sofar,
 * home.js) draws them with their hours.
 * A day that went out: one mark, a tick, "13 / 13" and the product's tiles small and whole, each tile's name on hover
 * (its title), the list a press away. Where everything went out that line is all, at every width (rulings-5, 17).
 * Where something did not and the page finds room
 * to spare (data-fit="roomy" on the section, data-room the px it may take): the reach in its quiet form (ruling 14),
 * every section before the product two by two with no count, then the product's tables named with the dashboard's
 * screen where it reads them, no row counts (they are in each row's title), the day's finding marked with the day's
 * glyph where the record names an output drawn (wentOut, below).
 *
 * A WIDE COLUMN (the whole page's rulings 19; round two's 19): the style sheet alone grows it by the part's own width
 * before room is left empty under it. From 440 px (the expanded day at 1410 px) the product's box takes the room the
 * pipeline leaves, its held tables named at 13 px in columns, its foot clear of the dashboard's line. From 640 px the
 * pipeline (its boxes and arrow one piece, .wd-lead) stands at the top of the reach, level with the product's box; in
 * a window 1150 px tall or more, larger tiles, the held tables named at 15 px in columns across the box, a day decided
 * naming every table of the product in columns (.wd-wnamed), and a day that went out drawing its roomy form (never on
 * a day with no finding: data-calm on .wd-out).
 *
 * THE COMPACT FORM (rulings 11 and 17): where the section (the element with data-part="waits" that holds this part)
 * carries data-fit="compact", the smallest honest form: the pipeline's sections as fractions (every one, a quiet one
 * too), the ring on the product, its name whole, the share that waits on the held tiles' row, nothing named. The style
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
 * No tooltip and no sentence on it (ruling 20): its reason is behind See why; the line it is placed on loses its Tab
 * stop and its tip never opens from it. Returns null (the page's own line stands) where no as-is choice differs.
 *
 * Hooks: data-act="hold-outputs" (the product's name, the count of what went out in the head row, .wd-safe with
 * data-row="out", the one mark of a day that went out: Outputs on that day), data-act="hold-pipeline" (a pipeline section's box: the Pipeline on that day),
 * data-act="wd-output" with data-output (a table tile or a named table: that table in Outputs), data-act="wd-dash"
 * (the dashboard's line: the Status page), data-part="reach", data-part="choice", data-pic on the choice ("rows",
 * "share" or "days").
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

  /** The pipeline and its arrow as one piece (.wd-lead), so that in a wide column the pipeline's boxes stand at the top
   *  of the reach, level with the product's box, and the arrow still points from their middle. */
  const leadOf = (h, pipe) => h('div.' + ID + '-lead', null, pipe, arrow(h));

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
    // at once after the page puts the part in (a microtask), so that the panel's fit, a frame later, finds the copy in
    // place and measures the form it asks for; a frame later where the part is not in the page yet
    Promise.resolve().then(attach);
    return el;
  }

  /**
   * One Tab stop for a group of marks (ruling 20): the marks carry data-rove; the first one shown takes the stop, the
   * arrow keys (and Home, End) move it among those shown. Each mark stays a button that a press opens. `group.rove()`
   * gives the stop again after the group was laid anew.
   */
  function roving(group) {
    const items = () => Array.prototype.filter.call(group.querySelectorAll('[data-rove]'), (b) => b.getClientRects().length > 0 || !b.isConnected);
    const give = () => {
      const all = group.querySelectorAll('[data-rove]'), shown = items();
      const keep = shown.find((b) => b.getAttribute('tabindex') === '0') || shown[0] || all[0];
      Array.prototype.forEach.call(all, (b) => b.setAttribute('tabindex', b === keep ? '0' : '-1'));
    };
    group.addEventListener('keydown', (e) => {
      const list = items(), i = list.indexOf(document.activeElement);
      if (i < 0) return;
      const k = e.key;
      const j = k === 'ArrowRight' || k === 'ArrowDown' ? Math.min(list.length - 1, i + 1) : k === 'ArrowLeft' || k === 'ArrowUp' ? Math.max(0, i - 1)
        : k === 'Home' ? 0 : k === 'End' ? list.length - 1 : null;
      if (j === null) return;
      e.preventDefault();
      list.forEach((b) => b.setAttribute('tabindex', '-1'));
      list[j].setAttribute('tabindex', '0'); list[j].focus();
    });
    group.rove = give;
    give();
    return group;
  }

  /** The sections of the flow, every one that has outputs, as State.impact(d).groups gives them (round 5, rulings-1 G:
   *  the one grouping of what waits, everywhere it is drawn): its order, its names, the product's group and its label.
   *  Each with all its outputs from State.outputs(d).list, those that `isHeld` first, and its count, the group's own `n`
   *  where it says what waits. The tiles add up to the day's outputs (ruling 2). */
  function sectionsOf(o, groups, isHeld) {
    const list = o.list || [];
    return (groups || []).map((g) => {
      let all = list.filter((x) => x.section === g.name);
      if (!all.length) all = (g.outputs || []).map((x) => Object.assign({ section: g.name }, x));
      const held = all.filter((x) => isHeld(x));
      return { name: g.name, label: g.label || g.name, product: !!g.product, n: held.length, of: g.of || all.length, list: held.concat(all.filter((x) => !isHeld(x))), contracts: all.filter((x) => x.contract).length };
    }).filter((x) => x.list.length);
  }
  /** The groups of a day: State.impact(d).groups (every day has them, a day that held nothing with each n 0). */
  const groupsOf = (State, date) => { let imp = null; try { imp = State.impact ? State.impact(date) : null; } catch (e) { imp = null; } return (imp && imp.groups) || []; };

  /** How many columns a pipeline box's tiles take: one row up to eight, else two rows or more. */
  function colsOf(n) { return n <= 8 ? n : Math.ceil(n / Math.ceil(n / 8)); }

  /**
   * The pipeline, before the product: a column of boxes, one a section, each its name, its count and one tile an
   * output (the held ones first). `markOf(out)` draws an output's tile; `said(s)` is a box's name for a screen reader.
   * The boxes are buttons to the Pipeline on that day, never Tab stops of their own (See why goes there).
   */
  function pipeOf(ctx, secs, markOf, said, countOf) {
    const { h, App, date, day } = ctx;
    return h('div.' + ID + '-pipe', null, secs.map((s) => h('button.' + ID + '-box' + (s.n ? '.' + ID + '-box-held' : '.' + ID + '-box-quiet'), {
      type: 'button', tabindex: '-1', 'data-act': 'hold-pipeline', 'data-sec': s.name, title: said(s), 'aria-label': said(s) + ' Open the pipeline on ' + day.label,
      onclick: () => go(App, 'pipeline', { date }) },
    h('span.' + ID + '-lab', null, h('span.' + ID + '-name', null, s.name), countOf ? countOf(s) : null),
    h('span.' + ID + '-marks', { style: '--wd-cols:' + colsOf(s.list.length + (s.extra || 0)) }, s.list.map(markOf)))));
  }

  /** The glyph a held count carries, so it never reads as what went out: the pause while it waits, the kept glyph where
   *  it was kept back, the ticked box where it was held and went out since (ruling 13 of the third look). */
  const heldGlyph = (Kit, state, size) => Kit.icon(state === 'held' ? 's-paused' : state === 'kept' ? 's-kept' : 's-decided', { size: size || 11, cls: ID + '-hg' });

  /** The posture dashboard's glyph, after the name of a table it reads, and on the line of what it shows meanwhile. */
  const dashGlyph = (Kit, size) => Kit.icon('presentation', { size: size || 11, cls: ID + '-dg' });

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
      // where everything went out it is ONE line wherever it stands (rulings-5, 17): the tick, "13 / 13" and the tiles,
      // each tile's name a hover away and the whole list a press away (Outputs); the names are listed only for what is
      // held, so the roomy form is drawn only where something did not go out
      const roomy = product && !all ? wentOut(ctx, o, product, all) : null;
      // a day with no finding (State.calm has it) keeps the one line in a wide column: its ranked list takes the height
      let calm = null; try { calm = State.calm ? State.calm(date) : null; } catch (e) { calm = null; }
      const el = h('div.' + ID + '.' + ID + '-out', { 'data-calm': calm ? '' : null },
        h('button.' + ID + '-one', { type: 'button', 'data-act': 'hold-outputs', 'aria-label': said + ' Open the outputs', onclick: () => go(App, 'outputs', { date }) },
          Kit.icon(all ? 's-normal' : 's-notpublished', { size: 14, cls: ID + '-g' + (all ? ' ' + ID + '-ok' : '') }),
          h('span.' + ID + '-frac', null, h('b', null, fmt.n(out)), h('span.' + ID + '-sl', null, '/'), fmt.n(list.length)),
          h('span.' + ID + '-mini', { 'aria-hidden': 'true' }, list.map((x) => tileMark(h, Kit, x.state === 'published' ? 'out' : 'kept', 'span', { 'aria-hidden': 'true', 'data-output': x.id, title: x.name + (x.state === 'published' ? ' · went out' : ' · kept back') }, 7)))),
        roomy ? roomy.el : null);
      return watchFit(el, roomy ? roomy.lay : null);
    }

    const now = imp.state === 'waiting';
    const kept = imp.state === 'kept';
    const waitingIds = new Set(imp.outputs.map((x) => x.id));
    const onDash = new Set(imp.outputs.filter((x) => x.dashboard).map((x) => x.id));
    const isHeld = (x) => waitingIds.has(x.id);
    const secs = sectionsOf(o, imp.groups, isHeld);
    const prodGroup = secs.find((x) => x.product) || null;
    const prodSection = prodGroup ? prodGroup.name : null;
    const prodTitle = prodGroup && prodGroup.label !== prodGroup.name ? prodGroup.label : null;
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
    const rowsOf = (x) => {
      const r = (imp.outputs.find((y) => y.id === x.id) || {}).readers || x.readers;
      return r && r.rows != null ? r.rows : null;
    };

    /** One output's tile in a pipeline box: its title and name say what it is. */
    function mark(out) {
      const w = waitingIds.has(out.id);
      const said = out.name + (w ? (now ? ' · waits' : kept ? ' · kept back' : ' · waited') : ' · went out');
      return tileMark(h, Kit, w ? heldState : 'out', 'span', { title: said, role: 'img', 'aria-label': said }, 7);
    }

    /** A product table as a tile button; `rove` puts it in its group's one Tab stop. */
    function tableTile(x, state, rove) {
      const rows = state === 'held' || state === 'kept' ? rowsOf(x) : x.rows;
      const word = state === 'held' ? (readers ? 'readers still see ' + readers.label : 'waits') : state === 'done' ? 'held, then went out' : state === 'kept' ? 'kept back' : 'went out';
      const said = x.name + ': ' + (rows != null ? nounSaid(fmt, rows, x.noun) + ', ' : '') + word + (onDash.has(x.id) ? '; the posture dashboard reads it' : '');
      return tileMark(h, Kit, state, 'button', { type: 'button', 'data-act': 'wd-output', 'data-output': x.id, 'data-rove': rove ? '' : null, title: said, 'aria-label': said + '. Open it in Outputs',
        onclick: (e) => { e.stopPropagation(); go(App, 'outputs', { date, output: x.id }); } });
    }

    // ------------------------------------------------------------------------------------------ the reach ----
    const heldNames = imp.held.map((x) => x.name);
    const pipe = secs.filter((s) => s.name !== prodSection);
    const prod = secs.find((s) => s.name === prodSection) || null;
    const cells = [];
    if (pipe.length) {
      cells.push(pipeOf(ctx, pipe, mark, (s) => {
        const names = s.list.filter((x) => waitingIds.has(x.id)).map((x) => x.name);
        return fmt.n(s.n) + ' of ' + fmt.n(s.of) + ' ' + s.name + ' outputs ' + verb + (names.length ? ': ' + names.join(', ') : '') + '.';
      }, (s) => (s.n ? h('span.' + ID + '-cnt', { 'aria-hidden': 'true' }, heldGlyph(Kit, heldState), h('b', null, fmt.n(s.n))) : null)));
    }
    if (prod) {
      if (cells.length) cells.push(leadOf(h, cells.pop()));
      // the product: its own tables, the held ones first
      const tables = product || prod.list;
      const held = tables.filter((x) => waitingIds.has(x.id));
      const fresh = tables.filter((x) => !waitingIds.has(x.id));
      const names = held.map((x) => x.name);
      const said = fmt.n(held.length) + ' of ' + fmt.n(tables.length) + ' tables of the published product' + (prodName ? ', ' + prodName + ',' : '') + ' ' + verb
        + (readers ? (now ? '; readers still see ' + readers.label + ' in them' : kept ? '; readers stay on ' + readers.label : '; readers kept ' + readers.label + ' meanwhile') : '') + ': ' + names.join(', ') + '.';
      const tagTitle = readers ? (now ? 'Readers still see ' + readers.label : kept ? 'Readers stay on ' + readers.label : 'Readers had ' + readers.label + ' meanwhile') : null;

      // the held tables as tiles on one band tagged with the readers' day (a short window, a day decided, the compact form)
      const tag = readers ? h('span.' + ID + '-tag', { title: tagTitle }, readers.short) : null;
      const band = held.length ? h('span.' + ID + '-band', { style: '--wd-n:' + held.length }, tag, held.map((x) => tableTile(x, heldState, false))) : null;
      // (the compact form says the share that waits on the tiles' own row, so the name keeps the head to itself)
      const fracC = h('span.' + ID + '-pfrac.' + ID + '-pfrac-c', { 'aria-hidden': 'true' }, heldGlyph(Kit, heldState, 11), h('b', null, fmt.n(held.length)), h('span.' + ID + '-sl', null, '/'), fmt.n(tables.length));
      const tiles = h('div.' + ID + '-tiles', null, fracC, band);

      // named (while it waits or was kept back, where the window is tall enough): each held table a row, its name and
      // the rows readers still have of it as a number, under the tag of whose rows they are; no bars (ruling 1)
      let named = null;
      if ((now || kept) && held.length && held.every((x) => rowsOf(x) != null)) {
        named = h('div.' + ID + '-named', null,
          h('div.' + ID + '-nhead', { title: tagTitle },
            h('span.' + ID + '-tag', null, readers ? readers.short : '')),
          h('div.' + ID + '-nlist', null, held.map((x) => {
            const r = rowsOf(x);
            const t = x.id + ': readers ' + (now ? 'still see ' : 'stay on ') + nounSaid(fmt, r, x.noun) + (readers ? ' of ' + readers.label : '') + (x.rows != null && now ? '; today’s would be ' + fmt.n(x.rows) : '')
              + (onDash.has(x.id) ? '; the posture dashboard reads it' : '');
            return h('button.' + ID + '-nrow', { type: 'button', 'data-act': 'wd-output', 'data-output': x.id, title: t, 'aria-label': t + '. Open it in Outputs',
              onclick: (e) => { e.stopPropagation(); go(App, 'outputs', { date, output: x.id }); } },
            tileMark(h, Kit, heldState),
            h('span.' + ID + '-nname', { 'aria-hidden': 'true' }, breakable(h, x.id), onDash.has(x.id) ? dashGlyph(Kit) : null));
          })));
      }

      // what went out of the product on its own line under the band, its tick and its count, one Tab stop
      const went = fresh.length ? roving(h('div.' + ID + '-went', { role: 'group', 'aria-label': fmt.n(fresh.length) + ' of the product’s tables went out: ' + fresh.map((x) => x.name).join(', ') },
        h('span.' + ID + '-wcount', { 'aria-hidden': 'true' }, Kit.icon('s-normal', { size: 11, cls: ID + '-g ' + ID + '-ok' })),
        h('span.' + ID + '-fresh', null, fresh.map((x) => tableTile(x, 'out', true))))) : null;

      // who notices: what the posture dashboard shows meanwhile, the last published score and its day (the record's own)
      // (the score of the day the held tables' readers see: the last published before this day, or, where later days
      // have gone out since, that later day's own score, State.impact(day).score; none said where the record has none)
      const last = (() => {
        const before = imp.score && imp.score.last;
        if (!readers || !before || readers.d === before.d) return before;
        let s = null; try { s = State.impact(readers.d).score; } catch (e) { s = null; }
        return s && s.out && s.value != null ? { d: readers.d, label: readers.label, value: s.value } : null;
      })();
      let dashLine = null;
      if ((now || kept) && dash && last && last.value != null && (dash.waiting || []).length) {
        const t = (dash.name || 'The posture dashboard') + ' reads ' + fmt.list(dash.waiting) + '; it shows ' + fmt.n1(last.value) + ', the score of ' + last.label + ', while this day ' + (now ? 'waits' : 'is kept back');
        // two pieces that wrap whole in a narrow box: the glyph and its word, then the score and its day
        const kids = [h('span.' + ID + '-dwho', null, dashGlyph(Kit, 12), h('span.' + ID + '-dword', null, 'Dashboard')),
          h('span.' + ID + '-dval', null, h('b', null, fmt.n1(last.value)), h('span.' + ID + '-dday', null, '· ' + shortDay(App, last.d)))];
        dashLine = App.view && App.view('status')
          ? h('button.' + ID + '-dash', { type: 'button', tabindex: '-1', 'data-act': 'wd-dash', title: t, 'aria-label': t + '. Open the status page', onclick: (e) => { e.stopPropagation(); go(App, 'status', {}); } }, kids)
          : h('span.' + ID + '-dash', { title: t, role: 'img', 'aria-label': t }, kids);
      }

      // a day decided and gone out since, in a wide column of a tall window (ruling 19: it grows before room is left
      // empty): every table of the product named, the held ones first with their ticked tile, then those that went
      // out, in columns, under the tag of the day readers had meanwhile. The style sheet shows it only there, in place of
      // the band and the line of what went out; one Tab stop (the arrow keys inside)
      let wide = null;
      if (!now && tables.length) {
        wide = roving(h('div.' + ID + '-wnamed', { role: 'group', 'aria-label': said },
          readers ? h('span.' + ID + '-tag', { title: tagTitle }, readers.short) : null,
          h('div.' + ID + '-wlist', null, held.concat(fresh).map((x) => {
            const isH = waitingIds.has(x.id);
            const t = x.name + ': ' + (isH ? (kept ? 'kept back' : 'held, then went out') : 'went out') + (onDash.has(x.id) ? '; the posture dashboard reads it' : '');
            return h('button.' + ID + '-nrow.' + ID + '-wrow', { type: 'button', 'data-act': 'wd-output', 'data-output': x.id, 'data-rove': '', 'data-held': isH ? '' : null, title: t, 'aria-label': t + '. Open it in Outputs',
              onclick: (e) => { e.stopPropagation(); go(App, 'outputs', { date, output: x.id }); } },
            tileMark(h, Kit, isH ? heldState : 'out'),
            h('span.' + ID + '-nname', { 'aria-hidden': 'true' }, breakable(h, x.id), onDash.has(x.id) ? dashGlyph(Kit) : null));
          }))));
      }

      cells.push(h('div.' + ID + '-prod' + (named ? '.' + ID + '-has-named' : '') + (wide ? '.' + ID + '-has-wide' : ''), { role: 'group', 'aria-label': said },
        h('div.' + ID + '-phead', null,
          h('button.' + ID + '-pname', { type: 'button', tabindex: '-1', 'data-act': 'hold-outputs', 'data-sec': prod.name, title: said, 'aria-label': said + ' Open the outputs on ' + day.label,
            onclick: () => go(App, 'outputs', { date }) }, h('span', null, prodName || prod.name)),
          h('span.' + ID + '-pfrac', { 'aria-hidden': 'true' }, heldGlyph(Kit, heldState, 13), h('b', null, fmt.n(held.length)), h('span.' + ID + '-sl', null, '/'), fmt.n(tables.length))),
        named, wide, tiles, went, dashLine));
    }

    // the tiles' key with its totals, at the right of the section's head row (ruling 13 of the third look): the held tile
    // and their count, the dim tile and the count of the rest, which went out; the two add up to the tiles drawn. The
    // second part is the button to what went out (data-row="out"), a Tab stop
    let sum = null;
    {
      const outN = Math.max(0, imp.of - imp.n);
      const heldT = fmt.n(imp.n) + ' of ' + fmt.plural(imp.of, 'output') + ' ' + verb;
      const outT = fmt.n(outN) + ' of ' + fmt.plural(imp.of, 'output') + ' went out' + (now ? '' : ' on their own');
      sum = h('div.' + ID + '-sum', null,
        h('span.' + ID + '-sheld', { role: 'img', title: heldT, 'aria-label': heldT }, tileMark(h, Kit, heldState, 'span', { 'aria-hidden': 'true' }), h('b', { 'aria-hidden': 'true' }, fmt.n(imp.n))),
        outN ? h('span.' + ID + '-sdot', { 'aria-hidden': 'true' }, '·') : null,
        outN ? h('button.' + ID + '-safe', { type: 'button', 'data-act': 'hold-outputs', 'data-row': 'out', title: outT, 'aria-label': outT + '. Open the outputs on ' + day.label, onclick: () => go(App, 'outputs', { date }) },
          tileMark(h, Kit, 'out'), h('b', null, fmt.n(outN))) : null);
    }

    const reachSaid = (heldNames.length ? heldNames.join(', ') + (now ? ' holds ' : ' held ') : '') + fmt.n(imp.n) + ' of ' + fmt.n(imp.of) + ' outputs: '
      + secs.map((s) => fmt.n(s.n) + ' of ' + fmt.n(s.of) + ' in ' + (s.name === prodSection ? 'the published product' : s.name)).join(', ') + '; ' + fmt.n(imp.out) + ' went out.';
    // where the product is not named (a day decided and gone out since), its box is short: the pipeline two by two
    const short = !cells.some((c) => c.classList && c.classList.contains(ID + '-has-named'));
    const reach = h('div.' + ID + '-reach' + (short ? '.' + ID + '-two' : ''), { 'data-part': 'reach', role: 'group', 'aria-label': reachSaid }, cells);
    const el = h('div.' + ID + '.' + ID + (now ? '-now' : '-past'), null, sum, reach);
    // the went-out group's stop given again once laid (a group hidden at first has none shown); the totals set on the
    // line of the section's own label (its head row), wherever the page's form puts it
    return watchFit(el, (sec) => {
      el.querySelectorAll('.' + ID + '-went, .' + ID + '-wnamed').forEach((g) => g.rove && g.rove());
      const lab = sec.querySelector(':scope > .ov-sec-h, :scope > .ov-sec-top');
      if (sum && lab) {
        const r = lab.getBoundingClientRect(), o = (sum.offsetParent || el).getBoundingClientRect();
        if (r.height) { sum.style.top = Math.round(r.top - o.top) + 'px'; sum.style.bottom = 'auto'; sum.style.height = Math.round(r.height) + 'px'; }
      }
    });
  };

  /**
   * What went out, in its roomy form (drawn only while the page sets data-fit="roomy" on the section: a day that went
   * out with room to spare in the panel; the page puts the room it may take in data-room). The reach of the paused
   * morning in its quiet form, in pale ink: every section before the product (the record's grouping and order, State.
   * outputs(d).list[].section) a box of tiles with its count, then the product, its tables NAMED, each with its rows that
   * day as a number (no bars). What the day's finding was about (State.cell(d).lead.about, only where the record names
   * an output drawn here) carries the day's own glyph: its row first in the product, or its tile in its box. Rows that do
   * not fit the room become tiles after the named ones (the day's marked table always named); never an ellipsis. The
   * product's rows and tiles are one Tab stop (arrow keys inside).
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
    const every = sectionsOf(o, groupsOf(State, date), (x) => x.id === marked);
    const pg = every.find((s) => s.product) || null;
    const secs = every.filter((s) => s.name !== prodSec);
    const cells = [];
    if (secs.length) {
      cells.push(pipeOf(ctx, secs.map((s) => Object.assign({}, s, { n: s.list.filter((x) => x.state === 'published').length, extra: s.list.some((x) => x.id === marked) ? 1 : 0 })), (x) => (x.id === marked
        ? h('span.' + ID + '-tmark', { role: 'img', 'aria-label': x.name + ' · ' + stateWord, title: x.name + ' · ' + stateWord }, glyphOf())
        : tileMark(h, Kit, x.state === 'published' ? 'out' : 'kept', 'span', { title: x.name + ' · went out', role: 'img', 'aria-label': x.name + ' · went out' }, 7)),
      (s) => fmt.n(s.n) + ' of ' + fmt.n(s.of) + ' ' + s.name + ' outputs went out on ' + day.label + (s.list.some((x) => x.id === marked) ? '; the day’s finding was about ' + lead.name : '') + '.'));
      cells.push(leadOf(h, cells.pop()));
    }
    // the product: its tables named, the marked one first, then the record's order; the dashboard's glyph after a table
    // it reads (DATA.flow.product.tables); no row counts on the screen (each row's title says them: ruling 14)
    const dashIds = new Set(Object.values((root.DATA && root.DATA.flow && root.DATA.flow.product && root.DATA.flow.product.tables) || {}));
    const tables = product.filter((x) => x.id === marked).concat(product.filter((x) => x.id !== marked));
    const prodTitle = (pg && pg.label) || prodSec;
    const outN = product.filter((x) => x.state === 'published').length;
    const pSaid = fmt.n(outN) + ' of ' + fmt.n(product.length) + ' tables of the published product, ' + prodTitle + ', went out on ' + day.label + '.';
    const rowOf = (x) => {
      const t = x.name + ': ' + (x.rows != null ? nounSaid(fmt, x.rows, x.noun) : 'no count') + ' on ' + day.label + (x.id === marked ? '; the day’s finding was about it (' + stateWord + ')' : '') + (dashIds.has(x.id) ? '; the posture dashboard reads it' : '');
      return h('button.' + ID + '-nrow.' + ID + '-qrow', { type: 'button', 'data-act': 'wd-output', 'data-output': x.id, 'data-rove': '', 'data-marked': x.id === marked ? '' : null, title: t, 'aria-label': t + '. Open it in Outputs',
        onclick: (e) => { e.stopPropagation(); go(App, 'outputs', { date, output: x.id }); } },
      x.id === marked ? glyphOf() : tileMark(h, Kit, x.state === 'published' ? 'out' : 'kept'),
      h('span.' + ID + '-nname', { 'aria-hidden': 'true' }, breakable(h, x.id), dashIds.has(x.id) ? dashGlyph(Kit) : null));
    };
    const tileOf = (x) => {
      const t = x.name + ': ' + (x.rows != null ? nounSaid(fmt, x.rows, x.noun) : 'no count') + ' on ' + day.label;
      return tileMark(h, Kit, x.state === 'published' ? 'out' : 'kept', 'button', { type: 'button', 'data-act': 'wd-output', 'data-output': x.id, 'data-rove': '', title: t, 'aria-label': t + '. Open it in Outputs',
        onclick: (e) => { e.stopPropagation(); go(App, 'outputs', { date, output: x.id }); } });
    };
    const rows = tables.map(rowOf);
    const nlist = h('div.' + ID + '-nlist', null, rows);
    const rest = h('div.' + ID + '-rest');
    const group = roving(h('div.' + ID + '-qtables', { role: 'group', 'aria-label': 'Its tables on ' + day.label }, nlist, rest));
    cells.push(h('div.' + ID + '-prod.' + ID + '-qprod', { role: 'group', 'aria-label': pSaid },
      h('div.' + ID + '-phead', null,
        h('button.' + ID + '-pname', { type: 'button', tabindex: '-1', 'data-act': 'hold-outputs', title: pSaid, 'aria-label': pSaid + ' Open the outputs on ' + day.label, onclick: () => go(App, 'outputs', { date }) }, h('span', null, prodTitle)),
        h('span.' + ID + '-pfrac', { 'aria-hidden': 'true' }, Kit.icon(all ? 's-normal' : 's-notpublished', { size: 12, cls: ID + '-g' + (all ? ' ' + ID + '-ok' : '') }), h('b', null, fmt.n(outN)), h('span.' + ID + '-sl', null, '/'), fmt.n(product.length))),
      group));
    const el = h('div.' + ID + '-roomy', null, h('div.' + ID + '-reach.' + ID + '-quiet.' + ID + '-two', { 'data-part': 'reach', role: 'group', 'aria-label': pSaid }, cells));
    // laid to the room the page gives: every row named, then the last ones (never the marked one) as tiles, one at a
    // time, until the form's own height is within the room (measured, synchronously, before anything is painted)
    let quietH = 0;
    const lay = (sec) => {
      const roomyNow = sec.getAttribute('data-fit') === 'roomy';
      if (!roomyNow) {
        // all named again, for the next time; the quiet form's height kept as the base the room is counted from
        rest.replaceChildren(); nlist.replaceChildren.apply(nlist, rows);
        const r = sec.getBoundingClientRect(); if (r.height) quietH = r.height;
        group.rove();
        return;
      }
      const room = +sec.getAttribute('data-room') || 0;
      rest.replaceChildren(); nlist.replaceChildren.apply(nlist, rows);
      if (room && quietH) {
        let named = tables.length;
        // within the room, and nothing of the panel's middle under its foot (not a pixel: a scroll of one would show the cue)
        const inner = sec.closest('.ov-panel-in');
        const fits = () => sec.getBoundingClientRect().height - quietH <= room - 8 && (!inner || inner.scrollHeight <= inner.clientHeight);
        while (!fits() && named > 1) {
          named--;
          nlist.replaceChildren.apply(nlist, rows.slice(0, named));
          rest.replaceChildren.apply(rest, tables.slice(named).map(tileOf));
        }
      }
      group.rove();
    };
    return { el, lay };
  }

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
    // no tooltip and no sentence on the choice (ruling 20): its name is for a screen reader, its reason is behind See
    // why (home.js act() gives the line it is placed on no tip and no Tab stop of its own)
    const el = h('div.' + ID + '-choice.' + ID + '-pic-' + pic, { 'data-part': 'choice', 'data-pic': pic, 'data-day': date, role: 'img', 'aria-label': said }, row(rec), row(asis));
    return el;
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
