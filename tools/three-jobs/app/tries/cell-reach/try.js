// cell-reach: the cell shows what was off and how far it reached. A day that needed a look draws a small picture of
// its flow, read left to right: at the left WHERE it began (the four flows that send daily files, one slot each, in
// the same order on every day, each with a shape of its own; the flow the cause came from filled, any other flow with
// a file off that day outlined), in the middle WHAT was off as a pictogram on the path (an amount, a mix of values, a
// pair, a learned test, a written rule), at the right HOW FAR IT REACHED: the forty outputs as one upright bar cut in
// two by what they are (the published product, the 13 with a contract, above; the pipeline's steps below), each part
// filled for what the day held back. Under the picture, how late the day went out, as a length on one scale for the
// whole month, ending in how it was decided (kept, filled, sent again, as is, a new level); on the day that waits now,
// the length runs on to the clock and ends open. One label, the short name of what was off, only where it fits whole.
// A quiet day: one dim tick. A day not judged: a dotted ring. A day to come: nothing.
//
// Every number and mark from State: State.cell(d) (outcome, how, wentOut.afterMinutes, files.byFlow, cause),
// State.impact(d) (n, of, product, pipeline, waitedMinutes), State.file(id, d).found (the lead finding's checks),
// State.learned(id, d) for a cause on a step, State.outputs(d) for how many outputs carry a contract.
// cellsHead: a key, one real day's picture drawn large with its parts named in a word each.
(function (root) {
  'use strict';
  const P = root.OverviewParts = root.OverviewParts || {};
  const NS = 'http://www.w3.org/2000/svg';

  // ---- small SVG helpers (paths in a 12 x 12 box, stroked in currentColor) ----
  function svg(cls, view, inner, label) {
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', view); s.setAttribute('class', cls);
    s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false');
    s.innerHTML = inner;
    if (label) { const t = document.createElementNS(NS, 'title'); t.textContent = label; s.prepend(t); s.removeAttribute('aria-hidden'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', label); }
    return s;
  }

  // The four flows that send daily files, in the calendar's own order (State.cell's byFlow), each its own shape.
  const FLOW_SHAPE = {
    hr: '<circle cx="6" cy="6" r="4.2"/>',
    inventory: '<rect x="2" y="2" width="8" height="8" rx="1"/>',
    feeds: '<path d="M6 1.4L10.6 6L6 10.6L1.4 6Z"/>',
    '': '<path d="M6 1.3L10.1 3.65V8.35L6 10.7L1.9 8.35V3.65Z"/>',
  };
  const flowShape = (id) => FLOW_SHAPE[id] || '<circle cx="6" cy="6" r="3"/>';

  // What kind of thing was off, from the lead finding's first check.
  const KIND_OF_CHECK = {
    amount: 'amount', shares: 'mix', values: 'mix', pairs: 'pair',
    forest: 'learned', classifier: 'learned', shape: 'learned', hours: 'learned',
  };
  const KIND_WORD = { amount: 'Row count', mix: 'Mix of values', pair: 'Pair of values', learned: 'Learned test', rule: 'Written rule' };
  const KIND_PATH = {
    // a count in bars, one fallen: an amount
    amount: '<path d="M2.5 10.5V5M6 10.5V2M9.5 10.5V8.5"/>',
    // a pie with a wedge taken: a mix of values
    mix: '<circle cx="6" cy="6" r="4.3"/><path d="M6 6V1.7A4.3 4.3 0 0 1 10.3 6Z" fill="currentColor"/>',
    // two values joined: a pair
    pair: '<circle cx="3" cy="8.5" r="1.7" fill="currentColor"/><circle cx="9" cy="3.5" r="1.7" fill="currentColor"/><path d="M4.3 7.4L7.7 4.6"/>',
    // dots together and one apart, ringed: a learned test
    learned: '<circle cx="2.6" cy="8.6" r=".9" fill="currentColor"/><circle cx="4.6" cy="9.4" r=".9" fill="currentColor"/><circle cx="3.9" cy="7" r=".9" fill="currentColor"/><circle cx="8.7" cy="3.3" r="2.2"/><circle cx="8.7" cy="3.3" r=".6" fill="currentColor"/>',
    // a ticked line over a line: a written rule
    rule: '<path d="M1.3 4.2l1.3 1.3 2.3-2.5M6.6 4h4.1M1.6 8.3h9.1"/>',
  };
  // How a day was decided, at the end of its lateness.
  const HOW_PATH = {
    kept: '<rect x="1.5" y="1.5" width="9" height="9" rx="1.2"/><path d="M2 6.5l4.5-4.5M3 10l7-7M6.5 10.5l4-4"/>',
    fill: '<rect x="1.5" y="1.5" width="9" height="9" rx="1.2"/><path d="M6 1.5H2.7A1.2 1.2 0 0 0 1.5 2.7v6.6a1.2 1.2 0 0 0 1.2 1.2H6Z" fill="currentColor"/>',
    corrected: '<path d="M9.8 4.2A4.2 4.2 0 1 0 10.2 7"/><path d="M10.2 1.6v2.8H7.4"/>',
    asis: '<path d="M1.5 6h8M7 3.2L9.8 6L7 8.8"/>',
    accepted: '<path d="M1.5 9h3V6h3V3h3"/>',
  };
  const HOW_WORD = { kept: 'Kept', fill: 'Filled', corrected: 'Sent again', asis: 'As is', accepted: 'New level' };
  const STATE_OF = { unusual: 'unusual', unjudged: 'unusual', decided: 'decided', kept: 'decided', waiting: 'waiting' };

  const safe = (fn) => { try { return fn(); } catch (err) { return null; } };

  // ---- the facts of a day, read once a day and month ----
  const memo = new Map();
  function productOf(State, d) {
    const o = safe(() => State.outputs(d));
    const list = o && (o.list || (Array.isArray(o) ? o : null));
    return list ? list.filter((x) => x.contract).length : null;
  }
  function leadKind(State, cell, d) {
    const c = cell.cause;
    if (!c) return null;
    let checks = null;
    if (c.file) {
      const f = safe(() => State.file(c.file, d));
      const found = f && f.found && f.found[0];
      if (found && found.checks && found.checks.length) checks = found.checks;
      if (!checks) {
        const t = safe(() => State.tests(c.file, d)) || [];
        const spoke = t.filter((x) => x.state === 'held' || x.state === 'unusual');
        spoke.sort((a, b) => (a.state === 'held' ? 0 : 1) - (b.state === 'held' ? 0 : 1));
        checks = spoke.map((x) => x.id);
      }
    } else if (c.id) {
      const L = safe(() => State.learned(c.id, d)) || [];
      checks = L.filter((x) => x.state === 'held' || x.state === 'unusual').map((x) => x.id);
    }
    if (!checks || !checks.length) return null;
    return KIND_OF_CHECK[checks[0]] || 'rule';
  }
  function factsOf(State, day) {
    const d = day.d;
    if (memo.has(d)) return memo.get(d);
    const cell = safe(() => State.cell(d));
    const im = safe(() => State.impact(d));
    let causeFlow = null;
    const dc = safe(() => State.day(d).cause);
    if (dc && typeof dc.flow === 'string') causeFlow = dc.flow;
    const f = cell ? {
      d, cell, im, causeFlow,
      kind: leadKind(State, cell, d),
      flows: (cell.files && cell.files.byFlow) || [],
      late: cell.outcome === 'waiting' ? (im ? im.waitedMinutes : null) : (cell.wentOut ? cell.wentOut.afterMinutes : null),
      product: productOf(State, d),
    } : null;
    memo.set(d, f);
    return f;
  }
  const monthMax = new Map();
  function lateScale(State, month) {
    const key = month && (month.ym || month.key || (month.days && month.days[0] && month.days[0].d));
    if (monthMax.has(key)) return monthMax.get(key);
    let max = 0;
    ((month && month.days) || []).forEach((day) => { const f = factsOf(State, day); if (f && f.late > max) max = f.late; });
    monthMax.set(key, max);
    return max;
  }

  const LOOKED = ['waiting', 'kept', 'decided', 'unusual', 'unjudged'];
  const OFFSTATE = (s) => s && ['fine', 'toCome', 'notArrived', 'notBuilt', 'notJudged'].indexOf(s) < 0;

  /** The picture of one day: where, what, how far, how late. Returns { node, said } or null. */
  function pictureOf(ctx, day, opts) {
    const { h, State, App } = ctx;
    const f = factsOf(State, day);
    if (!f || !f.cell) return null;
    const st = STATE_OF[f.cell.outcome] || 'unusual';
    const fmt = (n) => (App && App.fmt ? App.fmt.n(n) : String(n));
    const im = f.im || {};
    const of = im.of || (f.cell.outputs && f.cell.outputs.of) || 0;
    const held = im.n || 0;
    const prodOf = (im.product && im.product.of) || f.product || 0;
    const prodN = (im.product && im.product.n) || 0;
    const pipeOf = Math.max(0, of - prodOf);
    const pipeN = (im.pipeline && im.pipeline.n) || Math.max(0, held - prodN);
    const flowName = (id) => { const x = f.flows.find((b) => (b.flow || '') === id); return x ? x.name : id; };

    // WHERE: four slots, one a flow
    const slots = f.flows.map((b) => {
      const id = b.flow || '';
      const origin = f.causeFlow !== null && id === f.causeFlow;
      const off = OFFSTATE(b.worst);
      const mode = origin ? 'origin' : off ? 'off' : 'calm';
      return { id, mode, name: b.name };
    });
    const originIx = Math.max(0, slots.findIndex((s) => s.mode === 'origin'));
    const flowsEl = h('span.cr-flows');
    slots.forEach((s) => flowsEl.append(svg('cr-flow', '0 0 12 12', flowShape(s.id)).cloneNode(true)));
    Array.from(flowsEl.children).forEach((el, i) => {
      el.setAttribute('data-mode', slots[i].mode); el.setAttribute('data-flow', slots[i].id || 'estate');
      if (opts && opts.key) { const t = document.createElementNS(NS, 'title'); t.textContent = slots[i].name; el.prepend(t); }
    });

    // the path: from the origin's slot to the middle, through what was off, to the bar
    const n = slots.length || 4;
    const y0 = ((originIx + 0.5) / n) * 100;
    const mid = h('span.cr-mid');
    const line = svg('cr-path', '0 0 100 100',
      '<path class="cr-in" d="M0 ' + y0.toFixed(1) + ' C 28 ' + y0.toFixed(1) + ' 22 50 50 50" vector-effect="non-scaling-stroke"/>' +
      '<path class="cr-out" d="M50 50 L100 50" vector-effect="non-scaling-stroke"/>');
    line.setAttribute('preserveAspectRatio', 'none');
    mid.append(line);
    if (f.kind) mid.append(h('span.cr-kind', { 'data-kind': f.kind }, svg('cr-kind-g', '0 0 12 12', KIND_PATH[f.kind])));

    // HOW FAR: the outputs, product above pipeline, each part filled for what was held
    const part = (cls, n0, of0) => h('span.' + cls, { style: { flexGrow: String(of0 || 1) }, 'data-some': n0 > 0 ? 'true' : null },
      h('i.cr-fill', { style: { height: (of0 ? Math.round((n0 / of0) * 100) : 0) + '%' } }));
    const bar = h('span.cr-bar', { 'data-held': held > 0 ? 'some' : 'none' }, part('cr-prod', prodN, prodOf), part('cr-pipe', pipeN, pipeOf));
    const reach = h('span.cr-reach', null, h('span.cr-n.num', { 'data-zero': held ? null : 'true' }, fmt(held)), bar);

    const pic = h('span.cr-pic', { 'data-held': held > 0 ? 'some' : 'none' }, flowsEl, mid, reach);

    // HOW LATE: a length on the month's scale, ending in how it was decided
    let lateEl = null;
    const max = opts && opts.max;
    if (f.late && f.late > 0 && max) {
      const w = Math.max(4, Math.round((f.late / max) * 100));
      const end = st === 'waiting' ? 'open' : (f.cell.how || (f.cell.outcome === 'kept' ? 'kept' : null));
      lateEl = h('span.cr-late', null,
        h('span.cr-track', null, h('i.cr-run', { style: { width: w + '%' }, 'data-end': end })),
        end && HOW_PATH[end] ? svg('cr-how', '0 0 12 12', HOW_PATH[end]) : null);
    }

    // in words, for the accessible name and the title (the sentence taken off the screen)
    const lateWords = f.late && f.late > 0
      ? (st === 'waiting' ? 'waiting ' + (im.waited || fmt(f.late) + ' min') : 'went out ' + hoursSaid(f.late) + ' after its files' + (f.cell.how && HOW_WORD[f.cell.how] ? ' (' + HOW_WORD[f.cell.how].toLowerCase() + ')' : ''))
      : 'went out on time';
    const said = [
      f.cell.cause ? f.cell.cause.name : null,
      f.causeFlow !== null ? 'in ' + flowName(f.causeFlow) : null,
      f.kind ? KIND_WORD[f.kind].toLowerCase() : null,
      held ? fmt(held) + ' of ' + fmt(of) + ' outputs held back (' + fmt(prodN) + ' of ' + fmt(prodOf) + ' in the published product)' : 'no output held back',
      lateWords,
    ].filter(Boolean).join(', ');
    return { pic, lateEl, st, said, held, name: f.cell.cause ? f.cell.cause.name : null, f };
  }
  function hoursSaid(min) {
    if (min < 60) return min + ' min';
    const hrs = Math.round(min / 6) / 10;
    return (hrs % 1 ? hrs.toFixed(1) : hrs.toFixed(0)) + ' h';
  }
  const lenOf = (s) => { const n = String(s || '').length; return n <= 5 ? 's' : n <= 9 ? 'm' : n <= 12 ? 'l' : 'xl'; };

  P.cell = function (ctx) {
    const { h, day, pieces, State } = ctx;
    if (ctx.small) return [pieces.top, pieces.glyph];
    const arrived = (ctx.ticks || []).length > 0;
    if (!arrived && !day.isToday) return [pieces.top, pieces.glyph];                     // a day to come: its numeral
    const body = h('span.cr-body', { 'aria-hidden': 'true' });
    const looked = LOOKED.indexOf(day.outcome) >= 0;
    if (!looked) {
      const c = safe(() => State.cell(day.d));
      const unjudged = c && c.files && c.files.states && c.files.arrived > 0 && c.files.states.notJudged === c.files.arrived;
      body.append(h('span.cr-quiet', { 'data-q': unjudged ? 'unjudged' : 'fine' },
        unjudged ? svg('cr-q', '0 0 12 12', '<circle cx="6" cy="6" r="4" stroke-dasharray="1.6 1.6"/>') : svg('cr-q', '0 0 12 12', '<path d="M2.5 6.2l2.4 2.4 4.6-4.8"/>')));
      return [pieces.top, pieces.glyph, pieces.today, body];
    }
    const p = pictureOf(ctx, day, { max: lateScale(State, ctx.month) });
    if (!p) return null;
    body.setAttribute('data-st', p.st);
    if (p.name) body.append(h('span.cr-label', { 'data-len': lenOf(p.name) }, p.name));
    body.append(p.pic);
    body.append(p.lateEl || h('span.cr-late.cr-ontime', null, svg('cr-q', '0 0 12 12', '<path d="M2.5 6.2l2.4 2.4 4.6-4.8"/>')));
    const wrap = h('span.cr-wrap', { role: 'img', 'aria-label': p.said }, body);
    return [pieces.top, pieces.glyph, pieces.today, wrap];
  };

  // The key over the weekday names: one real day of the month drawn large, its parts named in a word each.
  P.cellsHead = function (ctx) {
    const { h, State, month } = ctx;
    if (ctx.mode !== 'calendar' || !month || !month.days) return null;
    const looked = month.days.filter((d) => LOOKED.indexOf(d.outcome) >= 0 && factsOf(State, d));
    if (!looked.length) return null;
    const pick = looked.find((d) => d.isToday) || looked.slice().reverse().find((d) => (factsOf(State, d).im || {}).n > 0) || looked[looked.length - 1];
    const p = pictureOf(ctx, pick, { max: lateScale(State, month), key: true });
    if (!p) return null;
    const lab = (t) => h('span.cr-key-l', null, t);
    const fig = h('span.cr-key-fig.cr-body', { 'data-st': p.st }, p.pic, h('span.cr-key-ls', null, lab('Where'), lab('What'), lab('Reach')));
    const late = h('span.cr-key-late.cr-body', { 'data-st': p.st }, p.lateEl || h('span.cr-late'), h('span.cr-key-ls', null, lab('Late')));
    return h('div.cr-key', { role: 'img', 'aria-label': 'Key, drawn from ' + pick.label + ': ' + p.said + '. Left: the flow it began in. Middle: what was off. Right: the ' + (p.f.im && p.f.im.of) + ' outputs, the published product above, filled for what was held back. Under it: how late the day went out, on one scale for the month.' },
      h('span.cr-key-date.num', { 'aria-hidden': 'true' }, String(pick.dom)), fig, late);
  };
})(window);
