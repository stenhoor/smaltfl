/*
 * views/outputs.js: Outputs (App.view 'outputs'): what readers get, in two sides.
 *
 *   App.go('outputs', { side, date, output, segment, unit, control, app })      every param optional
 *
 * Posture is the data a step at a time, each step a column that arrives beside the last, with the way back above:
 * the group and its segments (State.segments()), a segment's units and failing controls, the applications failing a
 * control (State.applications()), and the row of the evidence file behind one of them. Each step is one App.go, so the
 * browser's Back steps back. `segment`, `control` and `app` are the steps; `unit` marks a unit of the segment.
 * Tables is the outputs of a day (State.outputs(date)) as a dense list, grouped by flow and layer, what waits first;
 * `output` marks one of them. `side` is 'posture' or 'tables': left out, it follows the other params (an output
 * means Tables, a segment Posture), and else it is Posture where the data carries the detail and Tables elsewhere.
 * `side` and `app` are this view's own params, beside those BUILD.md lists.
 *
 * Hooks (data-act): side (data-side: posture | tables), segment (data-segment), unit (data-unit), control
 * (data-control), application (data-app), open-evidence, crumb (data-step: group | segment | control | app),
 * output (data-output), filter (data-filter), search (the field), day-prev and day-next (the bar's day).
 */
(function () {
  'use strict';

  const App = window.App, State = window.State, Kit = window.Kit, Charts = window.Charts;
  const h = App.h, fmt = App.fmt, date = App.date;

  const view = { el: null, params: {}, cols: [], track: null, next: null, nextHint: null, matrix: null, watch: null, filter: 'all', query: '', marked: null };

  // ---------------------------------------------------------------------------------------------- small helpers ----

  /** Which side the params ask for. */
  function sideOf(params) {
    if (params.side === 'posture' || params.side === 'tables') return params.side;
    if (params.output) return 'tables';
    if (params.segment || params.control || params.unit || params.app) return 'posture';
    return State.segments().detail ? 'posture' : 'tables';
  }

  /** Go to a step of Posture: the params that say where, and nothing left over from a deeper step. */
  function step(to, opts) {
    const next = { side: 'posture' };
    ['segment', 'unit', 'control', 'app'].forEach((k) => { if (to[k]) next[k] = to[k]; });
    App.go('outputs', next, opts);
  }

  /**
   * Charts.rank makes its rows as buttons marked [data-act="pick"][data-key]. A walkthrough finds them by what they
   * pick here: this writes the hook of this view on each, again whenever the drawing draws itself anew.
   */
  function hookPicks(chart, act, attr) {
    const tag = () => chart.querySelectorAll('button[data-key]').forEach(function (b) {
      if (b.getAttribute('data-act') !== act) b.setAttribute('data-act', act);
      if (b.getAttribute(attr) !== b.getAttribute('data-key')) b.setAttribute(attr, b.getAttribute('data-key'));
    });
    tag();
    if (window.MutationObserver) new MutationObserver(tag).observe(chart, { childList: true });
    return chart;
  }

  /**
   * The rank's readout stands above the row pointed at, where it would cover the heading over the chart and the
   * group's line. Here the row already says its value and change, so the readout is moved under the row, which keeps
   * the heading, the line and the row itself in view; where the window has no room under it, it stays where it was.
   * Charts.rank's own listeners run first (they were added when it was made), so this runs after each readout is set.
   */
  function tipBelow(chart) {
    const rows = () => chart.querySelectorAll('button[data-key]');
    const under = function (row) {
      const tip = document.querySelector('.ch-tip[data-on]');
      if (!tip || !row) return;
      const r = row.getBoundingClientRect(), top = Math.round(r.bottom + 6);
      if (top + tip.offsetHeight + 6 <= document.documentElement.clientHeight) tip.style.top = top + 'px';
    };
    const at = (y) => Array.prototype.find.call(rows(), (b) => { const r = b.getBoundingClientRect(); return y >= r.top && y < r.bottom; });
    chart.addEventListener('pointermove', (ev) => under(at(ev.clientY)));
    chart.addEventListener('pointerdown', (ev) => under(at(ev.clientY)));
    chart.addEventListener('focusin', (ev) => { const b = ev.target.closest && ev.target.closest('button[data-key]'); setTimeout(() => under(b), 0); });
    return chart;
  }

  /** "2,420 applications · 105 critical failing" as small facts: the figure in ink, its words quiet. */
  function countsLine(text) {
    return h('p.out-counts', null, String(text || '').split(' · ').filter(Boolean).map(function (part) {
      const m = /^([\d.,]+)\s+(.*)$/.exec(part);
      return h('span', null, m ? [h('b.num', null, m[1]), ' ' + m[2]] : part);
    }));
  }

  /** A score with what it moved by since the day it is set against. */
  function scoreLine(thing) {
    const ch = thing.change;
    return h('p.out-score', null,
      h('b.t-fig.t-fig-24.num', null, fmt.n1(thing.score)),
      ch && ch.score ? h('span.num', null, ch.score + ' since ' + ch.sinceLabel) : null);
  }

  // -------------------------------------------------------------------------------------------------- Posture ----

  /** Step 1: the group's score and its five segments, the lowest first. */
  function groupColumn(seg) {
    const rank = tipBelow(hookPicks(Charts.rank(seg, {
      onPick: (row) => step({ segment: row.id }),
      onHover: (id) => {
        if (view.params.segment) return;
        if (view.matrix) view.matrix.lightSegment(id);
        preview('segment', id ? seg.segments.find((x) => x.id === id) : null);
      },
    }), 'segment', 'data-segment'));
    const el = h('section.out-col', { 'data-step': 'group', 'aria-label': seg.group.name },
      h('header.out-col-head', null,
        h('span.t-label', null, seg.group.name),
        scoreLine(seg.group),
        countsLine(seg.group.counts)),
      Kit.head('Segments', { size: 'sm', tag: 'h3', sub: 'the lowest first' }),
      rank,
      seg.exact ? null : h('p.out-note', null, Kit.icon('info', { size: 14 }), h('span', null, seg.note)));
    return { key: 'group', el: el, rank: rank, refresh(params) { rank.focus(params.segment || null); } };
  }

  const PAST_BARS = 5;      // the failing controls a step the walk has gone past still shows (outputs.css says the same)

  /** One failing control of a segment, as a bar with its count. */
  function controlBar(c, max, onPick) {
    const peek = (on) => { if (!view.params.control) preview('control', on ? c : null); };
    return h('button.out-bar', { type: 'button', 'data-act': 'control', 'data-control': c.control, onclick: () => onPick(c),
      onmouseenter: () => peek(true), onmouseleave: () => peek(false), onfocus: () => peek(true), onblur: () => peek(false) },
      h('span.out-bar-name', null, c.name),
      h('span.out-bar-track', { 'aria-hidden': 'true' }, h('i', { style: { width: Math.max(2, Math.round((c.failing / max) * 100)) + '%' } })),
      h('b.num', null, fmt.n(c.failing)),
      Kit.icon('chevron-right', { size: 14 }));
  }

  /** Step 2: a segment's units, and its failing controls, the most-failed first. */
  function segmentColumn(seg, s) {
    const head = h('header.out-col-head', null, h('span.t-label', null, 'Segment'), h('h2.t-section', null, s.name), scoreLine(s), countsLine(s.counts));
    if (!s.units || !s.failing) {
      // the data carries a segment's parts for one day only: say so, in the place they would stand
      const el = h('section.out-col', { 'data-step': 'segment', 'aria-label': s.name }, head,
        Kit.empty({ icon: 'calendar', title: 'No further on this day', text: seg.detailNote }));
      return { key: 'segment:' + s.id, el: el, refresh() {} };
    }
    const units = tipBelow(hookPicks(Charts.rank(s.units, {
      group: { label: s.name, value: s.score },
      onPick: (row) => step({ segment: s.id, control: view.params.control, app: view.params.app, unit: view.params.unit === row.id ? null : row.id }),
    }), 'unit', 'data-unit'));
    const about = h('div.out-unit');
    const max = Math.max.apply(null, s.failing.map((c) => c.failing).concat([1]));
    const bars = h('div.out-bars', null, s.failing.map((c) => controlBar(c, max, (picked) => step({ segment: s.id, unit: view.params.unit, control: picked.control }))));
    // once the walk has gone past this step its list shows the first few and the one picked; the rest a tap away
    if (s.failing.length > PAST_BARS + 1) {
      bars.appendChild(h('button.out-bars-more', { type: 'button', onclick: () => bars.setAttribute('data-all', '') },
        Kit.icon('chevron-down', { size: 14 }), h('span', null, fmt.n(s.failing.length - PAST_BARS) + ' more')));
    }
    const el = h('section.out-col', { 'data-step': 'segment', 'aria-label': s.name }, head,
      h('div.out-part', null, Kit.head('Units', { size: 'sm', tag: 'h3', count: s.units.length }), units, about),
      h('div.out-part', null, Kit.head('Failing controls', { size: 'sm', tag: 'h3', sub: 'applications failing each' }), bars));
    return {
      key: 'segment:' + s.id, el: el,
      refresh(params) {
        const unit = s.units.find((u) => u.id === params.unit) || null;
        units.focus(unit ? unit.id : null);
        App.put(about, unit ? [h('p.out-unit-led', null, h('b', null, unit.name), ' · led by ' + unit.led), countsLine(unit.counts)] : null);
        bars.querySelectorAll('.out-bar').forEach((b) => { if (b.dataset.control === params.control) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
        const more = bars.querySelector('.out-bars-more > span'), at = s.failing.findIndex((c) => c.control === params.control);
        if (more) more.textContent = fmt.n(s.failing.length - PAST_BARS - (at >= PAST_BARS ? 1 : 0)) + ' more';
      },
    };
  }

  /** Step 3: the applications of the segment that fail the control. */
  function controlColumn(s, list) {
    const c = list.control;
    const rows = h('div.out-apps', null, list.apps.map((a) => h('button.out-app', {
      type: 'button', 'data-act': 'application', 'data-app': a.app, 'data-unit-name': a.unit,
      onclick: () => step({ segment: s.id, unit: view.params.unit, control: c.id, app: a.app }),
    },
      h('span.mono.out-app-id', null, a.app),
      h('span.out-app-name', null, h('b', null, a.name), h('span', null, a.unit + ' · tier ' + a.tier)),
      h('b.num.out-app-score', null, fmt.n1(a.score)),
      Kit.icon('chevron-right', { size: 14 }))));
    const el = h('section.out-col', { 'data-step': 'control', 'aria-label': c.name },
      h('header.out-col-head', null,
        h('span.t-label', null, 'Control'),
        h('h2.t-section', null, c.name),
        h('p.out-score', null, h('b.t-fig.t-fig-24.num', null, fmt.n(list.failing)), h('span', null, 'of ' + fmt.n(list.segment.applications) + ' applications fail it')),
        h('p.out-from', null, Kit.icon('s-file', { size: 14 }), h('span', null, 'Told from ', h('b', null, c.fileName)))),
      list.said ? h('p.out-said', null, list.said) : null,
      rows,
      list.illustration ? Kit.illustration(list.why) : null);
    return {
      key: 'control:' + s.id + '/' + c.id, el: el,
      refresh(params) {
        const unit = (s.units || []).find((u) => u.id === params.unit) || null;
        rows.querySelectorAll('.out-app').forEach(function (r) {
          if (r.dataset.app === params.app) r.setAttribute('aria-current', 'true'); else r.removeAttribute('aria-current');
          if (unit && r.dataset.unitName === unit.name) r.setAttribute('data-of-unit', ''); else r.removeAttribute('data-of-unit');
        });
      },
    };
  }

  const REASONS = { dependency_failed: 'Its own row passes: it fails through something it depends on.', exception_expired: 'The exception it had has expired.' };

  /**
   * One row of the evidence file, as a definition list: a column's plain name, its value, the failing value marked.
   * A value fails where the data model calls it bad, or where it is the due date the application has missed.
   */
  function evidenceRow(columns, about, row, a) {
    return h('dl.out-ev', null, columns.map(function (name, i) {
      const col = about[name] || {}, value = row[i];
      const fails = (col.bad || []).indexOf(value) >= 0 || (!!a.overdue && !!a.due && value === a.due);
      const label = col.labels && col.labels[value], more = label && String(label).toLowerCase() !== String(value).toLowerCase();
      const said = value === '' || value === null || value === undefined ? h('span.out-ev-none', null, 'blank') : more ? [value, h('span.out-ev-label', null, label)] : String(value);
      const line = h('div', { 'data-fail': fails ? '' : null }, h('dt', null, col.title || name), h('dd.mono', null, said, fails ? h('span.sr', null, ' (the failing value)') : null));
      if (col.means) Kit.tip(line.firstChild, col.means, { placement: 'left' });
      return line;
    }));
  }

  /** Step 4: an application, and the row of the evidence file behind its failing. */
  function appColumn(s, list, a) {
    const ev = a.evidence, file = ev ? State.file(ev.file, list.day) : null, about = {};
    ((file && file.columns) || []).forEach((col) => { about[col.name] = col; });
    const open = Kit.button('Open the file', { kind: 'primary', icon: 's-file', act: 'open-evidence', onClick: () => { App.openPanel({ kind: 'file', id: ev.file, date: list.day }); } });
    const facts = [
      ['Unit', a.unit], ['Tier', a.tier],
      ['Score', h('span.num', { title: a.grade ? 'Grade ' + a.grade : null }, fmt.n1(a.score))],
      ['Controls failing', h('span.num', null, fmt.n(a.failing))],
      a.severity ? ['Severity', a.severity] : null,
      a.due ? ['Due', fmt.day(a.due) + (a.overdue ? ', overdue' : '')] : null,
    ];
    const el = h('section.out-col', { 'data-step': 'app', 'aria-label': a.name },
      h('header.out-col-head', null,
        h('span.t-label', null, 'Application'),
        h('h2.t-section', null, a.name, h('span.mono.out-app-chip', null, a.app))),
      Kit.defs(facts),
      ev ? h('div.out-part', null,
        Kit.head('The row behind it', { size: 'sm', tag: 'h3', sub: [Kit.icon('s-file', { size: 12 }), ' ' + ev.name + ' · ' + list.label] }),
        evidenceRow(ev.columns, about, ev.rows[0], a),
        ev.rows.length > 1 ? Kit.fold(fmt.plural(ev.rows.length - 1, 'more row') + ' here', ev.rows.slice(1).map((row) => evidenceRow(ev.columns, about, row, a))) : null,
        ev.more ? h('p.out-note', null, Kit.icon('info', { size: 14 }), h('span', null, 'and ' + fmt.plural(ev.more, 'more row') + ' of it in the file')) : null,
        REASONS[a.reason] ? h('p.out-note', null, Kit.icon('info', { size: 14 }), h('span', null, REASONS[a.reason])) : null,
        h('div.out-open', null, open)) : null);
    return { key: 'app:' + s.id + '/' + list.control.id + '/' + a.app, el: el, refresh() {} };
  }

  /**
   * Where the failures are, while only the group is on show: a row a control, the most-failed first, a column a
   * segment in the order of the list beside it, a bar a count on one scale. A cell goes straight to its applications.
   */
  function failMatrix(seg, rank) {
    const totals = {};
    seg.segments.forEach((s) => (s.failing || []).forEach((c) => { const t = totals[c.control] || (totals[c.control] = { control: c.control, name: c.name, n: 0 }); t.n += c.failing; }));
    const controls = Object.keys(totals).map((k) => totals[k]).sort((a, b) => b.n - a.n);
    const max = Math.max.apply(null, seg.segments.map((s) => Math.max.apply(null, (s.failing || []).map((c) => c.failing).concat([0]))).concat([1]));
    const light = (id) => { rank.focus(id); el.querySelectorAll('[data-lit]').forEach((x) => x.removeAttribute('data-lit')); if (id) el.querySelectorAll('[data-segment="' + id + '"]').forEach((x) => x.setAttribute('data-lit', '')); };
    const head = h('div.out-mx-row.out-mx-head', null, h('span'), seg.segments.map((s) => h('span.out-mx-seg', { 'data-segment': s.id }, s.name)));
    const rows = controls.map((c) => h('div.out-mx-row', null, h('span.out-mx-name', null, c.name), seg.segments.map(function (s) {
      const f = (s.failing || []).find((x) => x.control === c.control), n = f ? f.failing : 0;
      if (!n) return h('span.out-mx-none', { 'data-segment': s.id, 'aria-hidden': 'true' });
      return h('button.out-mx-cell', {
        type: 'button', 'data-segment': s.id, 'data-control': c.control, 'data-n': fmt.n(n),
        'aria-label': s.name + ', ' + c.name + ': ' + fmt.plural(n, 'application') + ' failing',
        onclick: () => step({ segment: s.id, control: c.control }), onmouseenter: () => light(s.id), onmouseleave: () => light(null), onfocus: () => light(s.id), onblur: () => light(null),
      }, h('i', { style: { width: 'calc((100% - 30px) * ' + Math.max(0.04, n / max).toFixed(3) + ')' } }));
    })));
    const el = h('section.out-matrix', { 'aria-label': 'Failing checks by control and segment' },
      Kit.head(fmt.n(seg.failingRows) + ' failing checks', { size: 'sm', tag: 'h3', sub: 'applications failing each control, by segment' }),
      h('div.out-mx', { style: { '--out-mx-n': seg.segments.length } }, head, rows));
    Kit.tip(el, (cell) => cell.getAttribute('aria-label'), { within: '.out-mx-cell' });
    el.lightSegment = (id) => { el.querySelectorAll('[data-lit]').forEach((x) => x.removeAttribute('data-lit')); if (id) el.querySelectorAll('[data-segment="' + id + '"]').forEach((x) => x.setAttribute('data-lit', '')); };
    return el;
  }

  /** What is pointed at in the last column, shown in the place its own column would take. */
  function preview(kind, thing) {
    if (!view.next) return;
    if (!thing) { App.put(view.next, view.nextHint); return; }
    if (kind === 'segment') {
      App.put(view.next, h('div.out-peek', null, h('span.t-label', null, 'Segment'), h('b.out-peek-name', null, thing.name), scoreLine(thing), countsLine(thing.counts),
        thing.failing ? h('p.out-counts', null, h('span', null, h('b.num', null, fmt.n(thing.units.length)), ' units'), h('span', null, h('b.num', null, fmt.n(thing.failing.length)), ' failing controls')) : null));
    } else if (kind === 'control') {
      App.put(view.next, h('div.out-peek', null, h('span.t-label', null, 'Control'), h('b.out-peek-name', null, thing.name),
        h('p.out-score', null, h('b.t-fig.t-fig-24.num', null, fmt.n(thing.failing)), h('span', null, 'applications fail it'))));
    }
  }

  /** The place the next step will take, while there is room for it: one line saying what to pick. */
  function nextPlace(steps) {
    const last = steps[steps.length - 1].step, seg = State.segments();
    const say = last === 'group' ? 'Pick a segment' : last === 'segment' && seg.detail ? 'Pick a failing control' : last === 'control' ? 'Pick an application' : null;
    view.nextHint = say ? h('p.out-next-hint', null, Kit.icon('mouse-pointer-2', { size: 16 }), h('span', null, say)) : null;
    view.next = h('div.out-next', { 'aria-hidden': 'true' }, view.nextHint);
    return view.next;
  }

  /** The steps the params name, each as a column: [{ key, crumb, make() }]. A step that names nothing known ends the walk. */
  function stepsOf(params) {
    const seg = State.segments(), steps = [{ key: 'group', step: 'group', crumb: 'Group', make: () => groupColumn(seg) }];
    const s = params.segment ? seg.segments.find((x) => x.id === params.segment) : null;
    if (!s) return steps;
    steps.push({ key: 'segment:' + s.id, step: 'segment', crumb: s.name, make: () => segmentColumn(seg, s) });
    if (!params.control || !s.failing) return steps;
    const list = State.applications({ segment: s.id, control: params.control });
    if (!list.control) return steps;
    steps.push({ key: 'control:' + s.id + '/' + list.control.id, step: 'control', crumb: list.control.name, make: () => controlColumn(s, list) });
    const a = params.app ? list.apps.find((x) => x.app === params.app) : null;
    if (!a) return steps;
    steps.push({ key: 'app:' + s.id + '/' + list.control.id + '/' + a.app, step: 'app', crumb: a.app, mono: true, make: () => appColumn(s, list, a) });
    return steps;
  }

  /** The way back: Group › Retail Banking › Central logging › APP-0768. The last is where the walk stands. */
  function crumbs(steps, params) {
    const to = { group: {}, segment: { segment: params.segment, unit: params.unit }, control: { segment: params.segment, unit: params.unit, control: params.control } };
    return h('nav.out-crumbs', { 'aria-label': 'The steps so far' }, steps.map(function (st, i) {
      const last = i === steps.length - 1;
      const name = h('span', { class: st.mono ? 'mono' : null }, st.crumb);
      return [
        i ? Kit.icon('chevron-right', { size: 14 }) : null,
        last ? h('b.out-crumb', { 'aria-current': 'step' }, name)
          : h('button.out-crumb', { type: 'button', 'data-act': 'crumb', 'data-step': st.step, onclick: () => step(to[st.step]) }, name),
      ];
    }));
  }

  /** How many columns stand side by side, as the stylesheet has it for this width. */
  function colsShown() {
    const n = parseInt(getComputedStyle(view.track).getPropertyValue('--out-cols'), 10);
    return n > 0 ? n : 1;
  }

  /** Columns the track has slid out of sight take no focus and say nothing. */
  function hideSlid() {
    if (!view.track) return;
    const shown = colsShown(), off = Math.max(0, view.cols.length - shown);
    view.cols.forEach((c, i) => { c.el.inert = i < off; });
    const wide = !!view.matrix && shown >= 3;      // the matrix takes the room of two steps: it stands only where three fit
    if (view.matrix) view.matrix.hidden = !wide;
    if (view.next) view.next.hidden = wide || view.cols.length >= shown || !view.nextHint;
  }

  /** Draw Posture: the columns that stay are kept as they are, the new one arrives beside the last. */
  function drawPosture(fresh) {
    const params = view.params, steps = stepsOf(params);
    const host = view.el.querySelector('.out-body');
    if (fresh || !view.track || !view.track.isConnected) {
      view.cols = [];
      view.track = h('div.out-track');
      view.crumbs = h('div.out-crumbs-row');
      App.put(host, view.crumbs, h('div.out-drill', null, view.track));
    }
    let keep = 0;
    while (keep < view.cols.length && keep < steps.length && view.cols[keep].key === steps[keep].key) keep += 1;
    view.cols.splice(keep).forEach((c) => c.el.remove());
    steps.slice(keep).forEach(function (st) {
      const col = st.make();
      view.cols.push(col);
      view.track.appendChild(fresh ? col.el : Kit.enter(col.el));
    });
    // a step the walk has gone past keeps its name, its score and its list; its counts step back until it leads again
    view.cols.forEach((c, i) => { c.refresh(params); c.el.toggleAttribute('data-past', i < view.cols.length - 1); });
    if (view.next) view.next.remove();
    if (view.matrix) view.matrix.remove();
    view.matrix = null;
    // while only the group is on show and the data has the detail, the room beside it shows where the failures are
    const seg = State.segments();
    if (view.cols.length === 1 && seg.detail) { view.matrix = failMatrix(seg, view.cols[0].rank); view.track.appendChild(view.matrix); }
    view.track.appendChild(nextPlace(steps));
    view.track.style.setProperty('--out-n', String(view.cols.length));
    const way = crumbs(steps, params);
    App.put(view.crumbs, way);
    way.scrollLeft = way.scrollWidth;       // on a narrow window the way back runs off to the left: where it stands stays in view
    const fade = () => way.toggleAttribute('data-more-left', way.scrollLeft > 1);
    way.addEventListener('scroll', fade, { passive: true });
    requestAnimationFrame(fade);
    hideSlid();
  }

  // --------------------------------------------------------------------------------------------------- Tables ----

  const LAYERS = { gold: 'Gold', silver: 'Silver', bronze: 'Bronze' };

  /**
   * What readers have of an output on the day: its rows, or the rows of the day they still see while it waits. A
   * table of a flow added here has no rows of its own day in the data: its one recorded run stands in, and says so.
   */
  function rowsOf(o, full) {
    const waits = o.state !== 'published' && o.readers;
    const stand = (o.rows === null || o.rows === undefined) && full && full.ran ? full.ran : null;
    const n = waits ? o.readers.rows : stand ? stand.rows : o.rows;
    if (n === null || n === undefined) return h('span.out-row-none', null, '–');
    return [h('b.num', null, fmt.n(n)), h('span', null, ' ' + (n === 1 ? o.noun.one : o.noun.many))];
  }

  /** Where a row's state would stand: its state while it is not simply out, or the mark of a part the data cannot support. */
  function stateOf(o, full) {
    if (o.state !== 'published') return Kit.state.thing(o, { size: 'sm' });
    if (o.illustration) return Kit.illustration((full && full.ran && full.ran.why) || o.why);
    return null;
  }

  /** One output as a row: its mark, its name, its rows, its contract, its state where it is not simply out, its month. */
  function outputRow(o, day, layer) {
    const full = State.output(o.id, day);
    const strip = full && full.strip ? Charts.strip(full.strip, { height: 14, today: false, keys: false }) : null;
    const row = h('button.out-row', {
      type: 'button', 'data-act': 'output', 'data-output': o.id, 'data-state': o.state,
      onclick: () => { App.openPanel({ kind: 'output', id: o.id, date: day }); },
      onmouseenter: () => { if (view.squares) view.squares.focus(o.id); }, onmouseleave: () => { if (view.squares) view.squares.focus(null); },
    },
      h('span.out-row-layer', null, layer || ''),
      h('span.out-row-name', null, h('i.out-sq', { 'aria-hidden': 'true' }), h('b', null, o.name)),
      h('span.out-row-rows', null, rowsOf(o, full)),
      h('span.out-row-contract', null, o.contract ? Kit.chip(o.contract.version, { kind: 'mono' }) : null),
      h('span.out-row-state', null, stateOf(o, full)),
      h('span.out-row-strip', null, strip),
      Kit.icon('chevron-right', { size: 14 }));
    return row;
  }

  /** A group of the list: its head, then its rows. The layer is named at the first row of each run. */
  function group(head, list, day, byLayer) {
    let last = null;
    return h('section.out-group', null, head, h('div.out-rows', null, list.map(function (o) {
      const layer = byLayer && o.layer !== last ? LAYERS[o.layer] || o.layer : '';
      last = o.layer;
      return outputRow(o, day, layer);
    })));
  }

  const groupHead = (icon, name, n, more) => h('header.out-group-head', null, icon, h('h3', null, name), Kit.count(n), more || null);

  /** Gold first, then silver, then bronze; the list's own order within a layer (the sort is stable). */
  const LAYER_ORDER = { gold: 0, silver: 1, bronze: 2 };
  const byLayer = (a, b) => (LAYER_ORDER[a.layer] === undefined ? 3 : LAYER_ORDER[a.layer]) - (LAYER_ORDER[b.layer] === undefined ? 3 : LAYER_ORDER[b.layer]);

  /** The outputs the filter and the search leave, grouped: what waits first, then flow by flow, layer by layer. */
  function listOf(outs) {
    const q = view.query.trim().toLowerCase();
    const hit = (o) => !q || (o.name + ' ' + o.id + ' ' + o.flowName + ' ' + (o.about || '')).toLowerCase().indexOf(q) >= 0;
    const shown = outs.list.filter(hit).filter((o) => view.filter === 'all' || (view.filter === 'waiting' ? o.state !== 'published' : 'flow:' + o.flow === view.filter));
    if (!shown.length) {
      return Kit.empty({ icon: 'search', title: q ? 'Nothing matches “' + view.query.trim() + '”' : 'Nothing here', text: 'Try a table’s name, or another filter.',
        action: Kit.button('Show all', { sm: true, onClick: () => { view.query = ''; view.filter = 'all'; drawTables(); } }) });
    }
    const groups = [];
    const apart = view.filter === 'all' || view.filter === 'waiting';
    const waiting = apart ? shown.filter((o) => o.state !== 'published') : [];
    if (waiting.length) {
      groups.push(group(groupHead(Kit.state('waiting', { thing: true, bare: true }), waiting[0].word, waiting.length,
        h('span.out-group-more', null, outs.readers.said)), waiting.slice().sort(byLayer), outs.date, true));
    }
    outs.flows.forEach(function (f) {
      const mine = shown.filter((o) => o.flow === f.flow && waiting.indexOf(o) < 0).sort(byLayer);
      if (!mine.length) return;
      groups.push(group(groupHead(Kit.icon('s-flow', { size: 14 }), f.name, mine.length, f.added ? Kit.chip('Added here') : null), mine, outs.date, true));
    });
    return groups;
  }

  /** The chips that filter the list: all, what waits, each flow. */
  function filters(outs) {
    const waiting = outs.list.filter((o) => o.state !== 'published').length;
    const chips = [{ id: 'all', label: 'All', n: outs.of }];
    if (waiting) chips.push({ id: 'waiting', label: 'Waiting', n: waiting });
    outs.flows.forEach((f) => chips.push({ id: 'flow:' + f.flow, label: f.name, n: f.outputs.length }));
    return h('div.out-filters', { role: 'group', 'aria-label': 'Show' }, chips.map(function (c) {
      const chip = Kit.chip(c.label, { count: c.n, pressed: view.filter === c.id, act: 'filter', onClick: () => { view.filter = c.id; drawTables(); } });
      chip.setAttribute('data-filter', c.id);
      return chip;
    }));
  }

  /** Draw Tables: the count with what is out and what waits, the filters and the search, the list. */
  function drawTables(keepField) {
    const outs = State.outputs(view.params.date), host = view.el.querySelector('.out-body');
    if (view.filter !== 'all' && view.filter !== 'waiting' && !outs.flows.some((f) => 'flow:' + f.flow === view.filter)) view.filter = 'all';
    const waiting = outs.list.filter((o) => o.state === 'waiting');
    const squares = Charts.squares(outs, { onHover: (id) => lightRow(id) });
    view.squares = squares;
    const list = h('div.out-list', null, listOf(outs));
    const about = {};
    outs.list.forEach((o) => { about[o.id] = o.about; });
    Kit.tip(list, (name) => about[name.parentNode.getAttribute('data-output')] || '', { within: '.out-row-name', placement: 'top' });
    if (keepField && view.list && view.list.isConnected) { view.list.replaceWith(list); view.list = list; markOutput(false); return; }
    const search = Kit.input({ placeholder: 'Find a table', icon: 'search', label: 'Find a table', value: view.query, act: 'search',
      onInput: (value) => { view.query = value; drawTables(true); } });
    view.list = list;
    App.put(host,
      h('header.out-head', null,
        h('div.out-head-said', null,
          h('p.out-score', null, h('b.t-fig.t-fig-24.num', null, fmt.n(outs.of)), h('span', null, 'outputs')),
          h('p.out-head-states', null,
            h('span.num', null, fmt.n(outs.published) + ' published'),
            waiting.length ? Kit.waits(waiting.length, waiting.map((o) => o.name), { text: waiting.length === 1 ? 'waits' : 'wait' }) : null,
            outs.kept ? h('span.num', null, fmt.n(outs.kept) + ' not published') : null,
            waiting.length ? null : h('span', null, outs.readers.said))),
        h('div.out-head-pic', null, squares)),
      h('div.out-tools', null, filters(outs), search),
      list);
    markOutput(true);
  }

  /** Light a row from the picture above it. */
  function lightRow(id) {
    if (!view.list) return;
    view.list.querySelectorAll('.out-row[data-lit]').forEach((r) => r.removeAttribute('data-lit'));
    const row = id && view.list.querySelector('.out-row[data-output="' + id + '"]');
    if (row) row.setAttribute('data-lit', '');
  }

  /** Mark the output the params name, and bring it into view the first time. */
  function markOutput(show) {
    const id = view.params.output;
    if (!view.list) return;
    view.list.querySelectorAll('.out-row[aria-current]').forEach((r) => r.removeAttribute('aria-current'));
    const row = id && view.list.querySelector('.out-row[data-output="' + id + '"]');
    if (!row) return;
    row.setAttribute('aria-current', 'true');
    if (show && view.marked !== id) { view.marked = id; row.scrollIntoView({ block: 'center' }); }
  }

  // ------------------------------------------------------------------------------------------------- the view ----

  /** The day in the bar, with the day before and the day after: Tables is about one day. */
  function dayStepper(outs) {
    const first = State.months()[0].month + '-01', last = State.today().shown.d;
    const go = (d) => App.go('outputs', Object.assign({}, view.params, { side: 'tables', date: d }), { replace: true });
    const to = (by, label, act, icon) => {
      const d = date.add(outs.date, by), can = d >= first && d <= last;
      return Kit.button(label, { kind: 'ghost', sm: true, iconOnly: true, icon: icon, act: act, disabled: !can, onClick: () => { if (can) go(d); } });
    };
    return h('span.out-days', { role: 'group', 'aria-label': 'Day' },
      to(-1, 'The day before', 'day-prev', 'chevron-left'), h('b.num', null, outs.label), to(1, 'The day after', 'day-next', 'chevron-right'));
  }

  /** The two sides, switched at the top. */
  function sideSwitch(side) {
    const seg = Kit.segmented({
      options: [{ id: 'posture', label: 'Posture', icon: 'building-2' }, { id: 'tables', label: 'Tables', icon: 'table-2' }], value: side, label: 'Outputs as',
      onChange: (id) => App.go('outputs', id === 'posture' ? { side: 'posture' } : { side: 'tables', date: view.params.date }),
    });
    seg.querySelectorAll('[data-seg]').forEach((b) => { b.setAttribute('data-act', 'side'); b.setAttribute('data-side', b.getAttribute('data-seg')); });
    return seg;
  }

  /** Draw the view for its params. `fresh` draws everything anew; without it Posture keeps the columns that stay. */
  function draw(fresh) {
    const side = sideOf(view.params), was = view.el.firstChild && view.el.firstChild.getAttribute('data-side');
    if (fresh || was !== side) {
      fresh = true;
      view.track = null; view.next = null; view.matrix = null; view.cols = []; view.list = null; view.squares = null;
      const about = side === 'posture' ? h('p.out-about', null, Kit.icon('calendar', { size: 14 }), h('span', null, 'As published on ', h('b', null, State.segments().label))) : null;
      App.put(view.el, h('div.out', { 'data-side': side }, h('div.out-top', null, sideSwitch(side), about), h('div.out-body')));
    }
    if (side === 'posture') {
      drawPosture(fresh);
      Shell.bar();
    } else {
      drawTables(false);
      Shell.bar({ sub: dayStepper(State.outputs(view.params.date)) });
    }
  }

  App.view('outputs', {
    title: 'Outputs',
    icon: 's-output',
    mount(el, params) {
      view.el = el; view.params = params || {}; view.filter = 'all'; view.query = ''; view.marked = null;
      draw(true);
      if (window.ResizeObserver) { view.watch = new ResizeObserver(hideSlid); view.watch.observe(el); }
    },
    update(params, change) {
      view.params = params || {};
      draw(!!change);
    },
    unmount() {
      if (view.watch) view.watch.disconnect();
      view.watch = null; view.el = null; view.track = null; view.cols = []; view.list = null; view.squares = null;
    },
  });
})();
