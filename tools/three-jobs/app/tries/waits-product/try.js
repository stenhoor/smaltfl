/* waits-product: What waits, drawn as the product people read, as it stands this morning (the `waits` part,
 * app/tries/README.md).
 *
 * The published product is the record's thirteen tables under a contract (State.outputs(d).list, `contract`). Each is
 * a tile: a tiny table whose filled rows stand for the rows readers see in it (on a log scale, so 14 rows and 19,332
 * both show; 0 rows is an empty tile). A table still on an earlier day carries the pause shape in rose and stands on
 * one rose band with that day's tag, once; a table up to date is dim and whole. One large number: the share of the
 * product that waits. Under it a quiet strip for the pipeline's own steps: one mark a step, a pause where it waits, by
 * the record's sections, a count where one waits. Every tile opens that output on that day (the Outputs view).
 *
 * The choice: beside the panel foot's "Recommended: Keep Tue 26" (the page's own line), the five waiting tables twice,
 * as each of two of the decision sheet's choices would leave them: kept (still the earlier day's rows) and published
 * as is (the rows the held run built, State.outputs(d).list[].rows on a day the record keeps waiting), with the change
 * in rows where there is one. Added from this script into p.ov-rec after each draw (see `needs`).
 *
 * A day that went out: the thirteen tiles whole and small, "13 / 13" and a tick. A day decided: the tiles as readers
 * finally had them in pale ink, and the decision's steps as marks on a line, at their hours after the hold.
 * Every number from State.impact(d), State.outputs(d), State.day(d); nothing typed in. */
(function (root) {
  'use strict';
  const P = root.OverviewParts = root.OverviewParts || {};
  const ID = 'wp';
  const STEP_ICON = { fill: 's-filled', asis: 's-normal', keep: 's-kept', accept: 's-decided', corrected: 's-normal', wait: 's-paused' };

  /** A log height in [0, 1]: 0 for no rows, else log(rows + 1) over log(max + 1), never under a sliver. */
  const logH = (rows, max) => (!(rows > 0) ? 0 : Math.max(0.1, Math.log10(rows + 1) / Math.log10(Math.max(max, 1) + 1)));

  P.waits = function (ctx) {
    const { h, State, Kit, App, date, day } = ctx;
    const fmt = App.fmt;
    const go = (name, params) => { if (!App.view || App.view(name)) App.go(name, params || {}); };
    const imp = State.impact ? State.impact(date) : null;
    const o = ctx.outputs || State.outputs(date);
    const product = (o.list || []).filter((x) => x.contract);
    if (!product.length) return null;
    const pipeline = (o.list || []).filter((x) => !x.contract);
    const now = !!(imp && imp.state === 'waiting');
    const kept = !!(imp && imp.state === 'kept');
    const decided = !!(imp && imp.n && !now);
    const heldIds = new Set(imp && imp.n ? imp.outputs.map((x) => x.id) : []);
    const stale = (x) => (now || kept) && (x.state === 'waiting' || x.state === 'kept');

    // what readers see in each table now: the earlier day's rows while it waits, else the day's own
    const seen = (x) => (stale(x) && x.readers ? { rows: x.readers.rows, label: x.readers.label, day: x.readers.day } : { rows: x.rows, label: day.label, day: date });
    const asIs = (x) => (now && x.state === 'waiting' ? x.rows : null);         // the held run's rows (the record keeps the day waiting)
    const max = Math.max(1, ...product.map((x) => seen(x).rows || 0), ...product.map((x) => asIs(x) || 0));
    const nounOf = (x, n) => (x.noun ? (n === 1 ? x.noun.one : x.noun.many) : n === 1 ? 'row' : 'rows');
    const rowsSaid = (x, n) => (n === null || n === undefined ? 'rows not recorded' : fmt.n(n) + ' ' + nounOf(x, n));

    /** One tile: a tiny table, its rows filled from the foot. */
    function tile(x, opts) {
      const s = seen(x), isStale = stale(x), held = heldIds.has(x.id);
      const said = x.name + ': ' + rowsSaid(x, s.rows) + ', ' + (isStale ? 'still ' + s.label + ' (waits)' : held && decided ? day.label + ', held then decided' : s.label);
      const cls = 'button.' + ID + '-tile' + (isStale ? '.' + ID + '-stale' : '') + (held && decided ? '.' + ID + '-held' : '');
      return h(cls, { type: 'button', 'data-act': 'wp-output', 'data-output': x.id, title: said, 'aria-label': said + '. Open it in Outputs',
        onclick: () => go('outputs', { date, output: x.id }) },
      h('span.' + ID + '-cap', { 'aria-hidden': 'true' }, isStale ? Kit.icon('s-paused', { size: 10, cls: ID + '-pz' }) : held && decided ? Kit.icon(kept ? 's-kept' : 's-decided', { size: 10, cls: ID + '-dz' }) : null),
      h('span.' + ID + '-body', { 'aria-hidden': 'true' }, h('span.' + ID + '-rows', { style: '--wp-h:' + logH(s.rows, max).toFixed(3) })));
    }

    // ---------------------------------------------------------------------------------------- a day that went out ----
    if (!imp || !imp.n) {
      const all = o.published === o.of;
      const pOut = product.filter((x) => x.state === 'published').length;
      const said = fmt.n(pOut) + ' of ' + fmt.n(product.length) + ' product tables went out on ' + day.label + '; ' + fmt.n(o.published) + ' of ' + fmt.plural(o.of, 'output') + ' in all';
      return h('div.' + ID + '.' + ID + '-out', { role: 'group', 'aria-label': said, title: said },
        h('span.' + ID + '-fig.' + ID + '-fig-s', null, Kit.icon(all ? 's-normal' : 's-notpublished', { size: 14, cls: all ? ID + '-ok' : ID + '-mute' }),
          h('span.' + ID + '-n.num', null, fmt.n(pOut)), h('span.' + ID + '-of.num', null, '/ ' + fmt.n(product.length))),
        h('span.' + ID + '-row', null, product.map((x) => tile(x))));
    }

    // ------------------------------------------------------------------------------------------ the product row ----
    const waitingP = product.filter(stale);
    const heldP = product.filter((x) => heldIds.has(x.id));
    const staleLabel = waitingP.length ? seen(waitingP[0]).label : null;
    const hadLabel = imp.readers && imp.readers.label;               // the day readers had while it was held
    const shortDay = (label) => (label ? label.replace(/^(\w+) \w+ (\d+)$/, '$1 $2') : '');   // "Tue Mar 26" -> "Tue 26"
    const nHeld = product.filter((x) => heldIds.has(x.id)).length;
    const bigSaid = now ? fmt.n(waitingP.length) + ' of ' + fmt.n(product.length) + ' product tables wait: readers still see ' + staleLabel + ' in them'
      : fmt.n(nHeld) + ' of ' + fmt.n(product.length) + ' product tables were held on ' + day.label + (kept ? ' and kept back' : ', then went out');

    const group = now || kept ? waitingP : heldP;
    const tagDay = now || kept ? staleLabel : hadLabel;
    const band = group.length
      ? h('span.' + ID + '-band', { title: now ? fmt.n(group.length) + ' tables still on ' + staleLabel : 'Readers had ' + hadLabel + ' in these ' + fmt.n(group.length) + ' while ' + day.label + ' was held' },
        tagDay ? h('span.' + ID + '-tag.num', null, shortDay(tagDay)) : null, h('span.' + ID + '-cells', { style: '--wp-n:' + group.length }, group.map((x) => tile(x))))
      : null;
    const rest = product.filter((x) => group.indexOf(x) < 0);
    const tiles = h('span.' + ID + '-tiles', null, band,
      h('span.' + ID + '-cells.' + ID + '-fresh', { style: '--wp-n:' + rest.length }, rest.map((x) => tile(x))));

    const fig = h('span.' + ID + '-fig', { role: 'img', 'aria-label': bigSaid, title: bigSaid },
      h('span.' + ID + '-n.num', null, fmt.n(now ? waitingP.length : nHeld)), h('span.' + ID + '-of.num', null, '/ ' + fmt.n(product.length)),
      h('span.' + ID + '-meter', { 'aria-hidden': 'true' }, product.map((x, i) => h('i' + ((now ? i < waitingP.length : i < nHeld) ? '.' + ID + '-on' : '')))));

    const main = h('div.' + ID + '-main', null, h('span.' + ID + '-lab', null, 'Product'), fig, tiles);

    // ---------------------------------------------------------------------------------------- the pipeline strip ----
    const sections = [];
    pipeline.forEach((x) => { let s = sections.find((g) => g.name === x.section); if (!s) sections.push(s = { name: x.section, list: [] }); s.list.push(x); });
    const waitsIn = (x) => heldIds.has(x.id);
    const pipeN = pipeline.filter(waitsIn).length;
    const pipeSaid = fmt.n(pipeN) + ' of ' + fmt.n(pipeline.length) + ' steps inside the pipeline ' + (now ? 'wait' : 'were held') + ': ' +
      sections.filter((s) => s.list.some(waitsIn)).map((s) => fmt.n(s.list.filter(waitsIn).length) + ' ' + s.name).join(', ');
    const strip = h('button.' + ID + '-pipe', { type: 'button', 'data-act': 'hold-pipeline', title: pipeSaid, 'aria-label': pipeSaid + '. Open the pipeline on ' + day.label,
      onclick: () => go('pipeline', { date }) },
    h('span.' + ID + '-lab', null, 'Pipeline'),
    sections.filter((s) => s.list.some(waitsIn)).sort((a, b) => b.list.filter(waitsIn).length - a.list.filter(waitsIn).length).map((s) => {
      const w = s.list.filter(waitsIn).length;
      return h('span.' + ID + '-sec' + (w ? '.' + ID + '-sec-w' : ''), { title: s.name + ': ' + fmt.n(w) + ' of ' + fmt.n(s.list.length) + (now ? ' wait' : ' held') },
        h('span.' + ID + '-sname', null, s.name),
        h('span.' + ID + '-marks', { 'aria-hidden': 'true' }, s.list.slice().sort((a, b) => waitsIn(b) - waitsIn(a)).map((x) => (waitsIn(x)
          ? Kit.icon(now ? 's-paused' : 's-decided', { size: 10, cls: ID + '-pm ' + ID + '-pm-w' }) : h('i.' + ID + '-pm')))),
        h('span.' + ID + '-sn.num', null, fmt.n(w)));
    }));

    // --------------------------------------------------------------------------------- a day decided: its steps ----
    let steps = null;
    const tl = day.timeline || [];
    const heldAt = (tl.find((t) => t.kind === 'held') || {}).at;
    const later = heldAt ? tl.filter((t) => (t.kind === 'decided' || t.kind === 'sent') && t.at > heldAt) : [];
    if (decided && later.length) {
      const mins = (t) => Math.round((Date.parse(t.at) - Date.parse(heldAt)) / 60000);
      const end = Math.max(...later.map(mins), 1);
      const spanOf = (m) => (m < 60 ? fmt.n(m) + ' min' : fmt.n(Math.round(m / 60)) + ' h');   // as the record says its waits ("3 h", "47 h")
      const iconOf = (t) => (t.kind === 'sent' ? 'file-up' : STEP_ICON[t.option] || 's-decided');
      const said = 'Held at ' + fmt.time(heldAt) + '; ' + later.map((t) => t.text.replace(/\.$/, '') + ' (' + spanOf(mins(t)) + ' after it was held)').join('; ');
      // a decision is labelled with its hours after the hold; a file sent again is a mark alone (its title says it); a
      // decision too near the one before keeps its mark and gives up its label
      let lastX = -1;
      const marks = later.map((t) => {
        const x = mins(t) / end;
        const label = t.kind === 'decided' && x - lastX > 0.14;
        if (label) lastX = x;
        return h('span.' + ID + '-mk', { style: '--wp-x:' + x.toFixed(4), title: t.text },
          Kit.icon(iconOf(t), { size: 12, cls: t.kind === 'sent' ? ID + '-mute' : ID + '-ink' }), label ? h('span.' + ID + '-at.num', null, spanOf(mins(t))) : null);
      });
      steps = h('div.' + ID + '-steps', { role: 'img', 'aria-label': said, title: said },
        h('span.' + ID + '-lab', null, 'Held ', h('span.' + ID + '-t.num', null, fmt.time(heldAt))),
        h('span.' + ID + '-line', null,
          h('span.' + ID + '-mk.' + ID + '-mk0', { style: '--wp-x:0' }, Kit.icon('s-paused', { size: 12, cls: ID + '-mute' })),
          marks));
    }

    const box = h('div.' + ID + '.' + ID + (now ? '-now' : '-past'), null, main, steps, strip);
    if (now) foot(box);
    return box;

    // ------------------------------------------------------------------------- the choice, beside the foot's line ----
    /** After the page has drawn its foot: the five waiting tables as two of the sheet's choices would leave them. */
    function foot(el) {
      const choices = (imp.choices || []);
      const keep = choices.find((c) => c.choice === 'keep'), asis = choices.find((c) => c.choice === 'asis');
      if (!keep || !asis || !waitingP.length) return;
      const word = (c) => (c.choice === 'keep' ? c.label.split(' ')[0] : c.label.replace(/^Publish /, '').replace(/^as/, 'As'));
      const mini = (x, rows, cls) => h('i.' + ID + '-mt' + (cls ? '.' + cls : ''), null, h('i.' + ID + '-mr', { style: '--wp-h:' + logH(rows, max).toFixed(3) }));
      const diff = waitingP.map((x) => (asIs(x) === null || seen(x).rows === null ? null : asIs(x) - seen(x).rows));
      const big = diff.reduce((a, d) => (d !== null && Math.abs(d) > Math.abs(a) ? d : a), 0);
      const keepSaid = keep.label + (keep.recommended ? ' (recommended)' : '') + ': the ' + fmt.n(waitingP.length) + ' tables stay on ' + staleLabel + ' (' + waitingP.map((x) => x.name + ' ' + fmt.n(seen(x).rows)).join(', ') + ')';
      const asisSaid = asis.label + ': the ' + fmt.n(waitingP.length) + ' tables take the held run’s rows (' + waitingP.map((x, i) => x.name + ' ' + fmt.n(asIs(x)) + (diff[i] ? ', ' + fmt.signedN(diff[i]) : '')).join('; ') + ')';
      // each choice a column: its name from the sheet, the five tables as it would leave them, and what it changes
      const col = (c, said, cls, cells, end) => h('span.' + ID + '-ccol.' + cls, { role: 'img', 'aria-label': said, title: said },
        h('span.' + ID + '-cw', null, word(c)), h('span.' + ID + '-cb', null, h('span.' + ID + '-mts', { style: '--wp-n:' + cells.length }, cells), end));
      const fig = h('span.' + ID + '-choice', null,
        col(keep, keepSaid, ID + '-c-keep' + (keep.recommended ? '.' + ID + '-c-rec' : ''), waitingP.map((x) => mini(x, seen(x).rows, ID + '-mt-kept')), null),
        col(asis, asisSaid, ID + '-c-asis' + (asis.recommended ? '.' + ID + '-c-rec' : ''), waitingP.map((x, i) => mini(x, asIs(x), diff[i] ? ID + '-mt-moved' : null)),
          h('span.' + ID + '-ce.num', null, big ? fmt.signedN(big) : '\u00b10')));
      const put = () => {
        const panel = el.closest('.ov-panel');
        const acts = panel && panel.querySelector('.ov-act .ov-acts');
        if (!acts) return false;
        acts.querySelectorAll('.' + ID + '-choice').forEach((n) => n.remove());
        acts.classList.add(ID + '-acts');
        acts.appendChild(fig);
        return true;
      };
      Promise.resolve().then(() => { if (!put()) (root.requestAnimationFrame || setTimeout)(put); });
    }
  };
})(window);
