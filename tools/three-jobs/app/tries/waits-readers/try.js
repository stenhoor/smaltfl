/* waits-readers: what waits, grouped by who reads it (the `waits` part, app/tries/README.md).
 *
 * While a day waits: how long it has been held, apart at the section's head (the record's own span, never a word of
 * severity); one line for what readers get, with what went out quiet at its right end; then the waiting outputs on
 * one ground, a row a group, hairlines between: the published product first (the outputs under a contract, names in
 * full weight, two at most and "and N more"), then inside the pipeline (the rest, counted by the record's own
 * sections, quieter). Each row opens the fuller picture the page's own way: the product (and what went out) the
 * Outputs view on that day, the pipeline the Pipeline on that day. A taller window adds a line to each row (where a
 * contract is declared; the pipeline's outputs by name).
 * On a day decided: the same rows, quiet, under what was done in the record's words, with how long it was held.
 * On a day that went out: one quiet line, the record's own ("All 40 outputs went out at 05:25 UTC.").
 * Every fact from State.impact(d), State.day(d), State.brief(d) and State.outputs(d); nothing typed in. */
(function (root) {
  'use strict';
  const P = root.OverviewParts = root.OverviewParts || {};
  const ID = 'wr';

  P.waits = function (ctx) {
    const { h, State, Kit, App, date, day } = ctx;
    const fmt = App.fmt;
    const go = (name, params) => { if (!App.view || App.view(name)) App.go(name, params || {}); };
    const icon = (name, cls) => Kit.icon(name, { size: 14, cls: ID + '-g' + (cls ? ' ' + cls : '') });
    const chevron = () => Kit.icon('chevron-right', { size: 14, cls: ID + '-go' });
    const imp = State.impact ? State.impact(date) : null;
    const o = State.outputs(date);

    /** One line that went out: the record's own sentence from the brief, else counted from the outputs. */
    function outOnly() {
      const brief = State.brief ? State.brief(date) : null;
      const line = brief && (brief.lines || []).find((l) => l.part === 'impact' && /^All /.test(l.text));
      const all = o.published === o.of;
      const said = line ? line.text.replace(/ Readers .*$/, '') : fmt.n(o.published) + ' of ' + fmt.plural(o.of, 'output') + ' published.';
      return h('div.' + ID, null,
        h('button.' + ID + '-one', { type: 'button', 'data-act': 'hold-outputs', 'aria-label': said + ' Open the outputs', onclick: () => go('outputs', { date }) },
          icon(all ? 's-normal' : 's-notpublished', all ? ID + '-ok' : null), h('span', null, said), chevron()));
    }

    if (!imp || !imp.state || !imp.n) return outOnly();

    const now = imp.state === 'waiting';
    const kept = imp.state === 'kept';
    const nameOf = (id) => (imp.outputs.find((x) => x.id === id) || {}).name;
    const namesSaid = (list) => (list.length > 2 ? list.slice(0, 2).join(', ') + ' and ' + fmt.n(list.length - 2) + ' more' : list.join(' and '));
    const verb = now ? 'wait' : kept ? 'kept back' : 'waited';
    const glyph = now ? 's-paused' : kept ? 's-kept' : 's-decided';
    const done = day.done || null;

    // the head: how long it has been held, from the record (while it waits: since it was held; once decided: until
    // what it held back first went out)
    // (kept back: nothing went out, so how long after it was held it was decided)
    const heldFor = now ? 'held ' + imp.waited : done && done.after ? 'held ' + done.after : kept && done && done.lastAfter ? 'decided after ' + done.lastAfter : null;
    const head = heldFor ? h('p.' + ID + '-held', { title: now ? 'Held since ' + fmt.time(imp.since) + ' UTC' : kept ? 'Decided ' + (done.when || '') : 'Held until what it held back first went out' }, heldFor) : null;

    // the first line: what readers get while it waits; once decided, what was done, in the record's words
    const readers = now && imp.readers ? 'Readers still see ' + imp.readers.label + ' in these ' + fmt.n(imp.n) + '.'
      : kept && done && done.text && day.readers && day.readers.said ? done.text.replace(/\.?$/, '.') + ' ' + day.readers.said
        : done && done.text ? done.text.replace(/\.?$/, '.') : day.readers && day.readers.then ? day.readers.then : null;
    const out = now || kept ? imp.out : o.published;
    const outLink = h('button.' + ID + '-out', { type: 'button', 'data-act': 'hold-outputs', 'data-row': 'out',
      'aria-label': fmt.n(out) + ' of ' + fmt.plural(imp.of, 'output') + ' went out. Open the outputs on ' + day.label, onclick: () => go('outputs', { date }) },
    icon('s-normal', ID + '-ok'), h('span.' + ID + '-on', null, fmt.n(out)), h('span', null, now || kept ? 'went out' : 'of ' + fmt.n(imp.of) + ' out'));

    // the product: the outputs under a contract
    const prod = imp.product && imp.product.n ? imp.product : null;
    const prodNames = prod ? prod.names.map(nameOf).filter(Boolean) : [];
    const contracts = (imp.bySection || []).reduce((a, s) => a + (s.contracts || 0), 0);
    // inside the pipeline: the rest, counted by the record's own sections (Posture, Bronze, ...), the largest first
    const pipe = imp.pipeline && imp.pipeline.n ? imp.pipeline : null;
    const pipeSections = (imp.bySection || []).map((s) => {
      const mine = s.names.filter((id) => pipe && pipe.names.indexOf(id) >= 0);
      return mine.length ? { name: s.name, n: mine.length, names: mine.map(nameOf).filter(Boolean) } : null;
    }).filter(Boolean).sort((a, b) => b.n - a.n);
    const pipeNames = pipeSections.reduce((a, s) => a.concat(s.names), []);

    const row = (attrs, n, where, body, more, open) => h('button.' + ID + '-row', Object.assign({ type: 'button', onclick: open }, attrs),
      icon(glyph, now ? ID + '-bad' : null), h('span.' + ID + '-n', null, fmt.n(n)),
      h('span.' + ID + '-what', null, h('span.' + ID + '-word', null, verb + ' ' + where), body, more), chevron());

    const rows = [];
    if (prod) {
      rows.push(row({ 'data-act': 'hold-outputs', 'data-row': 'product', 'aria-label': fmt.n(prod.n) + ' ' + verb + ' in the published product: ' + prodNames.join(', ') + '. Open the outputs on ' + day.label },
        prod.n, 'in the published product',
        h('span.' + ID + '-names', null, namesSaid(prodNames)),
        contracts ? h('span.' + ID + '-more', null, 'A contract is declared on ' + (contracts === prod.n ? (prod.n === 1 ? 'it' : 'all ' + fmt.n(prod.n)) : fmt.n(contracts))) : null,
        () => go('outputs', { date })));
    }
    if (pipe) {
      rows.push(row({ 'data-act': 'hold-pipeline', 'data-row': 'pipeline', 'aria-label': fmt.n(pipe.n) + ' ' + verb + ' inside the pipeline: ' + pipeNames.join(', ') + '. Open the pipeline on ' + day.label },
        pipe.n, 'inside the pipeline',
        h('span.' + ID + '-sub', null, pipeSections.map((s, i) => h('span.' + ID + '-nw', null, fmt.n(s.n) + ' ' + s.name + (i < pipeSections.length - 1 ? ',' : ''))).reduce((a, x) => a.concat(a.length ? [' ', x] : [x]), [])),
        h('span.' + ID + '-more', null, namesSaid(pipeNames)),
        () => go('pipeline', { date })));
    }

    return h('div.' + ID + '.' + ID + (now ? '-now' : '-past'), null,
      head,
      h('div.' + ID + '-top', null, readers ? h('p.' + ID + '-readers', null, readers) : null, outLink),
      h('div.' + ID + '-ground', null, rows));
  };
})(window);
