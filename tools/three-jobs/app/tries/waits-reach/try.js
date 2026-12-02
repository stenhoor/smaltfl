/*
 * tries/waits-reach/try.js: What waits as a tiny lineage, a miniature of the Pipeline view's hold.
 *
 * One line of nodes from cause to consequence: the held file (its name and what was off), then each section of the
 * flow the hold reaches with how many of its outputs wait, in the order the record's lineage reaches them; the last
 * node, the published product, ringed in rose with the pause glyph while the day waits, its names under it. Under the
 * strip one line: what readers see instead, how long it has waited, how many went out.
 *
 * Every fact is State.impact(d)'s: `held`, `path` (nodes and edges between the held files and what waits), `outputs`
 * (each with its `section`, the record's own name), `readers`, `waited`, `out`; a decided day adds State.day(d).done.
 * The order of the sections is the lineage's, worked out here from `path.edges` (no order is assumed): a section
 * follows another where an output of the one is built, through steps that are not outputs, from an output of the
 * other. Where that order is one line, the strip is one line (an edge that skips a section is drawn as an arc over the
 * node it skips); where it branches, or two files hold, the reach is drawn as a column, a row a node, each saying what
 * it comes after (the same column a phone gets when the strip has no room).
 *
 * Hooks: data-act="hold-reach" (the strip: the Pipeline on that day, by the page's own App.go), data-act="hold-outputs"
 * (the went-out count: the Outputs view on that day, as the squares did), data-part="reach" on the strip.
 * ?reachForm=column forces the column (to picture the fallback on data that never branches).
 */
(function (root) {
  'use strict';
  const ID = 'waits-reach';
  const P = root.OverviewParts = root.OverviewParts || {};

  const go = (App, name, params) => { if (!App.view || App.view(name)) App.go(name, params || {}); };
  const forced = () => { try { return new URLSearchParams(root.location.search).get('reachForm'); } catch (e) { return null; } };

  /** What was off in the held file, short: the record's human sentence after the file's name, else its rows. */
  function offOf(State, id, d, name) {
    const f = State.file(id, d);
    const day = State.day(d);
    const c = day && day.cause && day.cause.file === id ? day.cause : null;
    const human = c && c.human ? String(c.human) : '';
    const pre = name + ': ';
    if (human.indexOf(pre) === 0) {
      const rest = human.slice(pre.length);
      return rest.split(/,\s/)[0];
    }
    if (f && f.said) return String(f.said).split(' · ')[0];
    return null;
  }

  /**
   * The sections the hold reaches, in the lineage's order, from the record's path: each waiting output's nearest
   * waiting outputs (or held files) upstream, walked back through the steps that are not outputs.
   */
  function reachOf(imp) {
    const path = imp.path || { nodes: [], edges: [] };
    const up = {};
    path.edges.forEach(([a, b]) => { (up[b] = up[b] || []).push(a); });
    const sectionOf = {};
    imp.outputs.forEach((o) => { sectionOf[o.id] = o.section || o.flowName || 'Outputs'; });
    const heldIds = imp.held.map((x) => x.id);
    const keyOf = (id) => (heldIds.indexOf(id) >= 0 ? 'file:' + id : sectionOf[id] ? 's:' + sectionOf[id] : null);
    const sources = (id) => {                    // the nearest held files or waiting outputs upstream of an output
      const out = new Set(), seen = new Set(), stack = (up[id] || []).slice();
      while (stack.length) {
        const x = stack.pop();
        if (seen.has(x)) continue;
        seen.add(x);
        const k = keyOf(x);
        if (k) { out.add(k); continue; }
        (up[x] || []).forEach((y) => stack.push(y));
      }
      return Array.from(out);
    };
    const edges = new Set();
    imp.outputs.forEach((o) => sources(o.id).forEach((k) => { const to = 's:' + sectionOf[o.id]; if (k !== to) edges.add(k + '>' + to); }));
    const sections = [];
    imp.outputs.forEach((o) => { const k = 's:' + sectionOf[o.id]; if (sections.indexOf(k) < 0) sections.push(k); });
    const parents = {};
    sections.forEach((s) => { parents[s] = []; });
    edges.forEach((e) => { const [a, b] = e.split('>'); if (parents[b] && parents[b].indexOf(a) < 0) parents[b].push(a); });
    // the order: a section after every section it is built from (the record's order where nothing says otherwise)
    const order = [], placed = new Set(heldIds.map((x) => 'file:' + x));
    let guard = 0;
    while (order.length < sections.length && guard++ < 100) {
      const next = sections.find((s) => !placed.has(s) && parents[s].every((p) => placed.has(p) || p === s));
      if (!next) { sections.filter((s) => !placed.has(s)).forEach((s) => { order.push(s); placed.add(s); }); break; }
      order.push(next); placed.add(next);
    }
    // one line: one held file, and each section built from the one before it (or from earlier ones, as skips)
    const chain = ['file:' + heldIds[0]].concat(order);
    const reaches = (a, b) => {                  // b is built from a, through the sections between
      const seen = new Set(), stack = [b];
      while (stack.length) { const x = stack.pop(); (parents[x] || []).forEach((p) => { if (p === a) seen.add('hit'); if (!seen.has(p)) { seen.add(p); stack.push(p); } }); }
      return seen.has('hit');
    };
    let line = heldIds.length === 1;
    const skips = [];
    for (let i = 1; line && i < chain.length; i++) {
      const s = chain[i], ps = parents[s];
      if (ps.indexOf(chain[i - 1]) < 0) { line = false; break; }
      ps.forEach((p) => {
        const j = chain.indexOf(p);
        if (j < 0) line = false;
        else if (j < i - 1) skips.push([j, i]);
      });
      // a section that the one before it does not reach through the line would branch
      if (i > 1 && !reaches(chain[i - 1], s)) line = false;
    }
    const nodes = order.map((k) => {
      const name = k.slice(2);
      const mine = imp.outputs.filter((o) => (o.section || o.flowName || 'Outputs') === name);
      return { key: k, name, n: mine.length, outputs: mine, parents: parents[k] };
    });
    return { line, skips, nodes, heldIds };
  }

  P.waits = function (ctx) {
    const { h, State, Kit, App, day } = ctx;
    const fmt = App.fmt;
    const d = ctx.date;
    const outLine = (said, all) => h('p.' + ID + '-quiet', null,
      h('button.' + ID + '-out', { type: 'button', 'data-act': 'hold-outputs', 'aria-label': said + '. Open the outputs', onclick: () => go(App, 'outputs', { date: d }) },
        Kit.icon(all ? 's-normal' : 's-notpublished', { size: 14 }), h('span.num', null, said), Kit.icon('chevron-right', { size: 14, cls: ID + '-go' })));

    // a day that went out: one quiet line
    if (ctx.kind === 'out' || ctx.kind === 'ordinary') {
      const o = State.outputs(d);
      if (!o || !o.of) return null;
      const all = o.published === o.of;
      const at = day.arrived ? ' at ' + fmt.time(day.arrived) : '';
      return h('div.' + ID, { 'data-form': 'quiet' },
        outLine(all ? 'All ' + fmt.n(o.of) + ' outputs went out' + at : fmt.n(o.published) + ' of ' + fmt.plural(o.of, 'output') + ' went out', all));
    }

    const imp = State.impact && State.impact(d);
    if (!imp || !imp.n || !imp.held || !imp.held.length || !imp.path) return null;
    const now = imp.state === 'waiting' && ctx.waitsNow;
    const kept = imp.state === 'kept';
    const r = reachOf(imp);
    if (!r.nodes.length) return null;
    const form = forced() === 'column' ? 'column' : r.line ? 'line' : 'column';
    const tense = now ? 'now' : kept ? 'kept' : 'past';
    const fileName = (id) => (imp.held.find((x) => x.id === id) || {}).name || id;
    const last = r.nodes[r.nodes.length - 1];

    // the nodes
    const countMark = (node, isLast) => {
      const glyph = isLast && now ? 's-paused' : isLast && kept ? 's-notpublished' : 's-waiting';
      const word = now ? 'wait' : kept ? 'not published' : 'waited';
      return h('span.' + ID + '-n-c', null, Kit.icon(glyph, { size: 12 }), h('span.num', null, fmt.n(node.n)),
        isLast ? h('span.' + ID + '-n-w', null, word) : null);
    };
    const fileNode = (id) => {
      const name = fileName(id), off = offOf(State, id, d, name);
      return h('span.' + ID + '-n.' + ID + '-file', { 'data-key': 'file:' + id },
        h('span.' + ID + '-n-t', null, Kit.icon('s-file', { size: 12 }), h('span.' + ID + '-n-name', null, name)),
        off ? h('span.' + ID + '-n-off', { title: off }, off) : null);
    };
    const secNode = (node, isLast) => h('span.' + ID + '-n.' + ID + '-sec', { 'data-key': node.key, 'data-last': isLast ? '' : null, 'data-tone': isLast && now ? 'bad' : null },
      h('span.' + ID + '-n-t', null, h('span.' + ID + '-n-name', null, node.name)),
      countMark(node, isLast));
    const arrow = () => h('span.' + ID + '-arrow', { 'aria-hidden': 'true' });

    // names of the last node: two, then +N; more where the window is taller (each form its own line, one shown)
    const names = last.outputs.map((o) => o.name);
    const namesLine = (k, cls) => {
      if (!names.length) return null;
      const shown = names.slice(0, k), more = names.length - shown.length;
      return h('span.' + ID + '-names-' + cls, null, shown.join(', ') + (more > 0 ? ' +' + fmt.n(more) : ''));
    };
    const others = r.nodes.slice(0, -1).map((n) => h('span.' + ID + '-also-i', null, h('b', null, n.name + ' '), n.outputs.map((o) => o.name).slice(0, 3).join(', ') + (n.outputs.length > 3 ? ' +' + fmt.n(n.outputs.length - 3) : '')));

    const label = (now ? fmt.n(imp.n) + ' of ' + fmt.plural(imp.of, 'output') + ' wait' : fmt.plural(imp.n, 'output') + (kept ? ' not published' : ' waited'))
      + ': ' + r.heldIds.map(fileName).join(' and ') + ' held ' + r.nodes.map((n) => n.name + ' ' + fmt.n(n.n)).join(', ') + '. Open the Pipeline on ' + day.label;

    let strip;
    if (form === 'line') {
      const kids = [fileNode(r.heldIds[0])];
      r.nodes.forEach((n, i) => { kids.push(arrow(), secNode(n, i === r.nodes.length - 1)); });
      strip = h('div.' + ID + '-line', { 'data-skips': r.skips.length ? String(r.skips.length) : null }, kids);
    } else {
      const rows = r.heldIds.map((id) => h('span.' + ID + '-row', null, fileNode(id)));
      r.nodes.forEach((n, i) => {
        const from = n.parents.map((p) => (p.indexOf('file:') === 0 ? fileName(p.slice(5)) : p.slice(2)));
        rows.push(h('span.' + ID + '-row', null, h('span.' + ID + '-elbow', { 'aria-hidden': 'true' }), secNode(n, i === r.nodes.length - 1),
          from.length ? h('span.' + ID + '-from', null, 'after ' + from.join(' and ')) : null));
      });
      strip = h('div.' + ID + '-col', null, rows);
    }
    const button = h('button.' + ID + '-strip', { type: 'button', 'data-act': 'hold-reach', 'data-part': 'reach', 'data-form': form, 'aria-label': label,
      onclick: () => go(App, 'pipeline', { date: d }) },
      strip,
      names.length ? h('span.' + ID + '-names', null, namesLine(2, 'two'), namesLine(4, 'four'), namesLine(names.length, 'all')) : null,
      others.length ? h('span.' + ID + '-also', null, others) : null);

    // the line under it: what readers see instead, how long, what went out
    const bits = [];
    if (now) {
      if (imp.readers && imp.readers.label) bits.push(h('span', null, 'Readers see ', h('b', null, imp.readers.label)));
      if (imp.waited) bits.push(h('span.num.' + ID + '-held', null, 'held ' + imp.waited));
    } else if (kept) {
      if (imp.readers && imp.readers.label) bits.push(h('span', null, 'Readers stay on ', h('b', null, imp.readers.label)));
    } else {
      const done = day.done;
      const steps = (done && done.steps) || [];
      const low = (t) => String(t).replace(/^\w/, (c) => c.toLowerCase());
      if (done && done.after) bits.push(h('span.num', null, 'Waited ' + done.after));
      if (steps.length) bits.push(h('b', null, String(steps[0].text)));
      if (steps.length > 1) bits.push(h('span', null, 'then ' + low(steps[steps.length - 1].text)));
    }
    const outBtn = h('button.' + ID + '-out', { type: 'button', 'data-act': 'hold-outputs', 'aria-label': fmt.n(imp.out) + ' of ' + fmt.plural(imp.of, 'output') + ' went out. Open the outputs on ' + day.label,
      onclick: () => go(App, 'outputs', { date: d }) },
      Kit.icon('s-normal', { size: 12 }), h('span.num', null, fmt.n(now ? imp.out : imp.of - imp.kept) + ' went out'));
    const under = h('p.' + ID + '-under', null, bits.map((b, i) => [i ? h('span.' + ID + '-dot', { 'aria-hidden': 'true' }, '·') : null, b]),
      now || kept ? [bits.length ? h('span.' + ID + '-dot', { 'aria-hidden': 'true' }, '·') : null, outBtn] : null);

    const el = h('div.' + ID, { 'data-tense': tense, 'data-form': form }, button, under);
    if (form === 'line' && r.skips.length) arcs(el, r.skips);
    return el;
  };

  /** The edges that skip a section: a thin arc over the nodes they pass, drawn once the strip has its size. */
  function arcs(el, skips) {
    const NS = 'http://www.w3.org/2000/svg';
    const draw = () => {
      const line = el.querySelector('.' + ID + '-line');
      if (!line || !line.isConnected) return;
      const nodes = line.querySelectorAll('.' + ID + '-n');
      const box = line.getBoundingClientRect();
      if (!box.width) return;
      let svg = line.querySelector('svg.' + ID + '-arcs');
      if (!svg) { svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', ID + '-arcs'); svg.setAttribute('aria-hidden', 'true'); line.appendChild(svg); }
      svg.setAttribute('viewBox', '0 0 ' + box.width + ' 12');
      svg.setAttribute('width', String(box.width)); svg.setAttribute('height', '12');
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      skips.forEach(([a, b], i) => {
        const A = nodes[a].getBoundingClientRect(), B = nodes[b].getBoundingClientRect();
        const x1 = A.left + A.width * (a === 0 ? .7 : .5) - box.left, x2 = B.left + B.width * (.3 + .25 * (skips.length > 1 ? (b - a) % 2 : 0)) - box.left;
        const y = 12, top = 9 - Math.min(6, (b - a - 2) * 4 + 2) ;
        const p = document.createElementNS(NS, 'path');
        p.setAttribute('d', 'M' + x1 + ' ' + y + ' C ' + x1 + ' ' + top + ', ' + x1 + ' ' + top + ', ' + (x1 + 8) + ' ' + top + ' L ' + (x2 - 8) + ' ' + top + ' C ' + x2 + ' ' + top + ', ' + x2 + ' ' + top + ', ' + x2 + ' ' + y);
        p.setAttribute('class', ID + '-arc');
        svg.appendChild(p);
      });
    };
    if (typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(() => { if (!el.isConnected) { ro.disconnect(); return; } draw(); });
      ro.observe(el);
    } else root.requestAnimationFrame(draw);
  }
})(window);
