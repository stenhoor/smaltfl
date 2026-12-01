// waits-layers: What waits as the squares grouped and labelled. One row a group of outputs the record names (its
// section: Product, Posture, Bronze), the group nearest the readers first; in each row one mark an output, the ones
// that wait first, ringed and carrying the pause glyph; "5 of 13 wait", up to three names, "+N", "contract on N".
// Once decided, a head line says what became of what was held and for how long (while it waits, the page's lead
// line just above says it). A last line: the reach (only where the record's path runs from one file to every output
// that waits) and what went out. Every fact is State.impact(d)'s or the day's.
(function (root) {
  'use strict';
  const P = root.OverviewParts = root.OverviewParts || {};
  const ID = 'waits-layers';
  // Past this many marks a row draws a bar of the share instead (the threshold can be lowered for a picture: ?wl-bar=N)
  const BAR_AFTER = (function () { try { const n = +new URLSearchParams(root.location.search).get('wl-bar'); return n > 0 ? n : 24; } catch (e) { return 24; } })();
  const NAMES = 3;
  // The page's lead line, just above this section, says "Readers see Tue Mar 26 · 11 of 40 wait" while a day waits: the
  // head line would say it again. Set true where the lead line goes.
  const SAY_READERS = false;
  const MARK = 8, GAP = 2;

  /** The depth of each node from the held files, along the record's path: the deeper, the nearer the readers. */
  function depths(path) {
    const d = {};
    if (!path || !path.edges) return d;
    (path.from || []).forEach((f) => { d[f] = 0; });
    let moved = true, guard = 0;
    while (moved && guard++ < 200) {
      moved = false;
      path.edges.forEach(([a, b]) => { if (d[a] !== undefined && (d[b] === undefined || d[b] < d[a] + 1)) { d[b] = d[a] + 1; moved = true; } });
    }
    return d;
  }

  /** The record's groups, the one nearest the readers first: by depth along the path, else those under contract first. */
  function ordered(imp) {
    const deep = depths(imp.path);
    const rank = (g) => Math.max.apply(null, g.names.map((id) => (deep[id] === undefined ? -1 : deep[id])).concat([-1]));
    return imp.bySection.filter((g) => g.n > 0).map((g, i) => ({ g, i, r: rank(g) }))
      .sort((a, b) => (b.r - a.r) || (b.g.contracts - a.g.contracts) || (a.i - b.i)).map((x) => x.g);
  }

  const SVGNS = 'http://www.w3.org/2000/svg';
  const el = (name, attrs) => { const e = document.createElementNS(SVGNS, name); Object.keys(attrs || {}).forEach((k) => e.setAttribute(k, attrs[k])); return e; };

  /** One mark an output: those that wait (or waited) ringed with the pause glyph (or, once decided, a tick), the rest dim. */
  function marks(n, of, mode) {
    const w = of * MARK + (of - 1) * GAP;
    const svg = el('svg', { class: ID + '-marks', width: w, height: MARK, viewBox: '0 0 ' + w + ' ' + MARK, 'aria-hidden': 'true', focusable: 'false' });
    for (let i = 0; i < of; i++) {
      const x = i * (MARK + GAP);
      if (i < n) {
        svg.appendChild(el('rect', { class: ID + '-m-held', x: x + 0.75, y: 0.75, width: MARK - 1.5, height: MARK - 1.5, rx: 2 }));
        if (mode === 'now') {
          svg.appendChild(el('rect', { class: ID + '-m-glyph', x: x + 2.4, y: 2.25, width: 1.2, height: 3.5 }));
          svg.appendChild(el('rect', { class: ID + '-m-glyph', x: x + 4.4, y: 2.25, width: 1.2, height: 3.5 }));
        } else {
          svg.appendChild(el('path', { class: ID + '-m-tick', d: 'M' + (x + 2.1) + ' 4.1l1.3 1.4 2.5-2.9' }));
        }
      } else {
        svg.appendChild(el('rect', { class: ID + '-m-out', x: x + 1.5, y: 1.5, width: MARK - 3, height: MARK - 3, rx: 1.5 }));
      }
    }
    return svg;
  }
  /** Past the threshold: a bar of the share, the part that waits first, with the glyph at its start. */
  function bar(h, Kit, n, of, mode) {
    return h('span.' + ID + '-barline', { 'aria-hidden': 'true', 'data-mode': mode },
      Kit.icon(mode === 'now' ? 's-paused' : 's-decided', { size: 12 }),
      h('span.' + ID + '-bar', { style: '--wl-share:' + (100 * n / of).toFixed(2) + '%', 'data-mode': mode }, h('span.' + ID + '-bar-held')));
  }

  function namesSaid(h, cls, list, max) {
    const shown = list.slice(0, max).map((o) => o.name);
    const more = list.length - shown.length;
    return h('span.' + ID + '-' + cls, null, h('span.' + ID + '-nm', null, shown.join(', ')), more > 0 ? h('span.' + ID + '-more.num', null, '+' + more) : null);
  }

  P.waits = function (ctx) {
    const { h, State, Kit, App } = ctx;
    if (ctx.kind !== 'waits' && ctx.kind !== 'held') return null;            // a day that went out: the page's one line
    const imp = State.impact(ctx.date);
    if (!imp || !imp.n || !imp.bySection || !imp.bySection.length) return null;
    const fmt = App.fmt;
    const now = !!ctx.waitsNow && imp.state === 'waiting';
    const mode = now ? 'now' : 'done';
    const day = ctx.day;
    const toOutputs = () => { if (App.view('outputs')) App.go('outputs', { date: ctx.date }); };
    const groups = ordered(imp);

    // the head: what readers see meanwhile, and how long; once decided, what readers had while it was held
    let head = null;
    if (now && SAY_READERS) {
      head = h('p.' + ID + '-head', null,
        h('span', null, imp.readers ? imp.readers.said.replace(/\.$/, '') + ' meanwhile' : ''),
        imp.waited ? h('span.' + ID + '-time.num', null, Kit.icon('s-paused', { size: 12 }), 'waited ' + imp.waited) : null);
    } else if (!now) {
      // the page's lead line says what readers had meanwhile; the head says what became of what was held
      const said = ctx.waited && ctx.waited.said ? ctx.waited.said.replace(/\.$/, '') : null;
      const after = day.done && day.done.after ? day.done.after : null;
      head = h('p.' + ID + '-head', null,
        h('span', null, said ? said.charAt(0).toUpperCase() + said.slice(1) : ''),
        after ? h('span.' + ID + '-time.num', null, Kit.icon('s-decided', { size: 12 }), 'held ' + after) : null);
    }

    const rows = groups.map(function (g, gi) {
      const n = g.n, of = g.of;
      const pic = of > BAR_AFTER ? bar(h, Kit, n, of, mode) : marks(n, of, mode);
      const contract = g.contracts ? [h('span.ov-dot.' + ID + '-cdot', { 'aria-hidden': 'true' }), h('span.' + ID + '-contract', null, 'contract on ' + fmt.n(g.contracts))] : null;
      const count = h('span.' + ID + '-count', null, h('span.num', null, h('b', null, fmt.n(n)), ' of ' + fmt.n(of)), contract);
      const label = (now ? 'Waits: ' : 'Held: ') + fmt.n(n) + ' of ' + fmt.n(of) + ' ' + g.name + ' outputs' + (g.contracts ? ', ' + fmt.n(g.contracts) + ' under contract' : '') + ': ' + g.outputs.map((o) => o.name).join(', ') + '. Open the outputs';
      return h('button.' + ID + '-row', { type: 'button', 'data-act': 'hold-outputs', 'data-first': gi === 0 ? '1' : null, 'aria-label': label, onclick: toOutputs },
        h('span.' + ID + '-name', null, g.name),
        h('span.' + ID + '-pic', null, pic),
        count,
        h('span.' + ID + '-names', null,
          namesSaid(h, 'short', g.outputs, 1),
          namesSaid(h, 'long', g.outputs, NAMES)));
    });

    // the reach, only as the record's path gives it: one file, the steps between, every output that waits
    const path = imp.path;
    let reach = null;
    if (path && path.from && path.from.length === 1 && imp.held && imp.held.length === 1 && path.to && path.to.length === imp.n) {
      const steps = (path.nodes || []).filter((x) => path.from.indexOf(x) < 0 && path.to.indexOf(x) < 0).length;
      reach = 'All ' + fmt.n(imp.n) + ' from ' + imp.held[0].name + (steps ? ', through ' + fmt.plural(steps, 'step') : '');
    }
    const outN = now ? imp.out : (ctx.waited ? ctx.waited.others : null);
    const last = (reach || outN !== null) ? h('p.' + ID + '-last', null,
      reach ? h('span.' + ID + '-reach', null, reach) : null,
      reach && outN !== null ? h('span.ov-dot', { 'aria-hidden': 'true' }) : null,
      outN !== null ? h('span.' + ID + '-out', null, Kit.icon('s-normal', { size: 12 }), h('span.num', null, (now ? '' : 'the other ') + fmt.n(outN) + ' went out')) : null) : null;
    const widest = Math.max.apply(null, groups.map((g) => (g.of > BAR_AFTER ? 150 : g.of * MARK + (g.of - 1) * GAP)));

    return h('div.' + ID, { 'data-mode': mode, style: '--wl-pic:' + widest + 'px' }, head, h('div.' + ID + '-rows', null, rows), last);
  };
})(window);
