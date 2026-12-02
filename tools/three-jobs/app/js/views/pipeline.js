/* pipeline.js: the Pipeline view, App.view('pipeline'): where an engineer finds out what went wrong with a day.
 *
 * What it holds
 *   From 960 px, a full-bleed dotted canvas of one level of the pipeline on one day (State.canvas), laid out here so
 *   that it reads left to right: the flows it reads and its own files as cards (a card opens to its files, a row
 *   each with the day's rows and the month as a strip), its notebooks of steps as pills, and what it gives at the
 *   right. The hold is drawn on it: only the cause is filled rose, one rose spine runs through a stop mark to the
 *   steps and the outputs that wait; once the day is decided the same route is ink, dashed. Floating on the canvas:
 *   a header (the day in a sentence, The hold | Everything, Brief, Replay), a zoom control and the rail of days
 *   along the foot, and the replay bar while the day is replayed one step at a time.
 *   Below 960 px there is no canvas: the same day as a vertical spine, with Decide pinned at the foot while it waits.
 *
 * How it is called
 *   App.go('pipeline', { date, level, focus, mode }), every one optional:
 *     date    the day (where none is named: the day the page is about)
 *     level   'top' (the estate's own flow), or 'hr', 'inventory', 'feeds', 'applications'
 *     focus   a node to select on arrival: 'flow:certificates', 'access_reviews', 'coverage'
 *     mode    'hold' (the path alone; the default while a hold is open) or 'all' (everything)
 *   It opens the panel on a file, a step, an output or a flow (App.openPanel({ kind, id, date, tab })), the sheets
 *   'decide' ({ date }) and 'share' ({ what: 'brief', date }), and the view 'outputs' ({ date }): each only where
 *   someone has registered it. A notebook's pill is no subject of the panel: a press lists its steps and outputs,
 *   and each of those opens the panel. The frame is asked for a canvas and a floating panel (Shell.viewMode,
 *   Shell.panelMode with the height of the foot) and given the day with its neighbours as the bar's sub line.
 *   Commands: pipeline.replay (R), pipeline.fit (F), pipeline.hold (H), pipeline.all (E). On the canvas the arrow
 *   keys move the selection along the lines and Enter opens the panel; Esc ends a replay.
 *
 * Hooks for the walkthroughs (data-act)
 *   the bar      day-prev · day-next · back-today
 *   the header   mode-hold · mode-all (the two halves of the switch) · brief · replay · level-back
 *   the canvas   node (with data-node="<id>": a file's row, a flow's card "flow:<id>", a notebook's pill
 *                "nb-<id>", an output's card, "_more" and "_rest") · flow-open (data-node: fold or unfold a card)
 *                · flow-enter (data-node: go to the flow's own level) · stop-mark
 *                a pill's and "_more"'s press opens a menu: each row is the kit's [data-item="<step or output id>"]
 *   the foot     zoom-in · zoom-out · fit · rail-day (with data-day="2024-03-21")
 *   the replay   replay-play · replay-step (with data-step: arrive, cause, stop, wait, readers, decide, decided,
 *                sent, ranAgain, restated, unusual, out; a second one of a kind is "decided-2") · replay-done
 *   the phone    decide (pinned at the foot while the day waits), and node, stop-mark, brief, replay as above
 */
(function () {
  'use strict';

  const App = window.App, State = window.State, Kit = window.Kit;
  if (!App || !State || !Kit) return;
  const h = App.h, s = App.svg, fmt = App.fmt, date = App.date;
  const Charts = () => window.Charts || {};
  const ico = (name, size) => Kit.icon(name, { size: size || 14 });
  const flag = (el, name, on) => { if (!el) return; if (on) el.setAttribute(name, ''); else el.removeAttribute(name); };
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  const sentence = (text) => String(text || '').replace(/[.\s]*$/, '.');
  const later = (fn) => Promise.resolve().then(fn);
  const wide = window.matchMedia('(min-width: 960px)');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  // The measures of the layout, in the canvas's own pixels (css/pipeline.css sizes what stands on it).
  const GAP = { card: 8, stop: 68, first: 52, col: 30, out: 44, outs: 8, rest: 24, read: 7 };
  const ZOOM = { min: 0.5, max: 1.5, step: 1.2 };
  const PLAY_MS = 1200;
  const FIT_FLOOR = 0.7;
  const MOVE_MS = 250;
  // What a step of State.replay is called on the replay bar.
  const STEP_WORD = { arrive: 'Arrived', cause: 'Cause', unusual: 'Unusual', stop: 'Stopped', wait: 'Waits', readers: 'Readers',
    sent: 'Sent again', ranAgain: 'Run again', decided: 'Decided', restated: 'Restated', out: 'Went out', decide: 'Decide' };

  let it = null;      // the view on screen: its element, what it was asked, what it read and what it drew

  // ======================================================================================= what State says ====

  /** Everything the screen says, for the level and the day asked for. */
  function read(params) {
    const today = State.today();
    const cv = State.canvas(params.level || 'top', params.date) || State.canvas('top', params.date);
    const d = cv.date, ym = date.month(d);
    const files = State.files(d, ym), flows = State.flows(d, ym), outs = State.outputs(d);
    const months = State.months().map((x) => State.month(x.month).days);
    const arrived = [].concat.apply([], months).filter((x) => x.arrived);
    const by = (list) => { const o = {}; list.forEach((x) => { o[x.id] = x; }); return o; };
    const hold = cv.hold, asked = params.mode === 'hold' || params.mode === 'all' ? params.mode : null;
    return {
      today: today, cv: cv, level: cv.level, date: d, ym: ym, day: State.day(d), files: files, flows: flows, outs: outs, months: months, hold: hold,
      mode: !hold ? 'all' : asked || (hold.open ? 'hold' : 'all'),
      live: !!hold && hold.open,                         // what the day kept back still waits: the path is rose
      waiting: State.waiting().find((w) => w.d === d) || null,
      prev: (arrived.filter((x) => x.d < d).pop() || {}).d || null,
      next: (arrived.find((x) => x.d > d) || {}).d || null,
      home: today.shown.d, fileOf: by(files), flowOf: by(flows), outOf: by(outs.list),
    };
  }

  /**
   * What stands on the canvas, from State's canvas: the cards (a flow read, or the level's own files), the pills
   * (a notebook of steps each), the outputs named, and the lines between them. State's nodes are finer than this:
   * a line here stands for every edge between two of these things, and a source keeps only the lines no other of
   * its lines already leads to, so that the picture is the shortest true one.
   */
  function plan(m, open, selected) {
    const cv = m.cv, hold = cv.hold, node = {}, homeOf = {};
    cv.nodes.forEach((n) => { node[n.id] = n; });
    cv.groups.forEach((g) => g.nodes.forEach((id) => { homeOf[id] = g.id; }));
    const groupOf = (id) => cv.groups.find((g) => g.id === id) || { nodes: [], name: '' };
    /** The thing on the canvas a node of State's is drawn in: its flow's card, the files' card, its notebook's pill. */
    const holder = (id) => { const n = node[id]; return !n ? null : n.kind === 'flow' ? id : n.kind === 'file' ? '_files' : homeOf[id] || null; };

    // the cause: the file that holds the day, and the card it is in on this level
    const causeFile = hold ? hold.file : null;
    const causeHome = !hold ? null : hold.causeIsFlow ? hold.cause : holder(hold.cause);

    const card = function (id, kind, name, rows, more) {
      const cause = id === causeHome ? rows.find((f) => f.id === causeFile) : null;
      const isOpen = rows.length > 0 && (open[id] !== undefined ? open[id] : m.mode === 'all' || id === causeHome);
      // in The hold, the files beside the cause are drawn as their strips alone: a picture, the names on demand
      const compact = isOpen && !!cause && m.mode === 'hold' && rows.length > 4 && !(it && it.full[id]);
      return Object.assign({ id: id, kind: kind, name: name, open: isOpen, compact: compact, holds: id === causeHome, rows: cause ? [cause].concat(rows.filter((f) => f !== cause)) : rows }, more);
    };
    const flowCards = groupOf('_flows').nodes.map((id) => node[id]).filter(Boolean)
      .map((n) => card(n.id, 'flow', n.title, m.files.filter((f) => f.flow === n.flow), { node: n, flow: m.flowOf[n.flow] || null }));
    const own = groupOf('_files'), ownRows = own.nodes.map((id) => m.fileOf[id]).filter(Boolean);
    const fileCard = ownRows.length ? [card('_files', 'files', own.name, ownRows, { node: null, flow: m.level === 'top' ? null : m.flowOf[m.level] || null })] : [];
    const cards = m.level === 'top' ? flowCards.concat(fileCard) : fileCard.concat(flowCards);

    const pills = cv.groups.filter((g) => g.id.charAt(0) !== '_').map(function (g) {
      const cells = g.nodes.map((id) => node[id]).filter(Boolean);
      return { id: g.id, kind: 'pill', name: g.name, cells: cells, waits: cells.filter((n) => n.role === 'waits'), onPath: cells.some((n) => !!n.role), holds: g.id === causeHome };
    });
    const cardOf = {}, pillOf = {};
    cards.forEach((c) => { cardOf[c.id] = c; });
    pills.forEach((p) => { pillOf[p.id] = p; });

    /** State's edges as lines between the things they are drawn in, each once. */
    const lines = function (pairs) {
      const seen = {}, out = [];
      (pairs || []).forEach(function (e) {
        const a = holder(e[0]), b = holder(e[1]);
        if (a && b && a !== b && !seen[a + '>' + b]) { seen[a + '>' + b] = true; out.push([a, b]); }
      });
      return out;
    };
    const every = lines(cv.edges);
    const after = {}, before = {};
    every.forEach(function (e) {
      if (!pillOf[e[0]] || !pillOf[e[1]]) return;
      (after[e[0]] = after[e[0]] || []).push(e[1]);
      (before[e[1]] = before[e[1]] || []).push(e[0]);
    });
    const reached = {};
    const reach = function (id) {                       // the pills a pill leads to, however far
      if (reached[id]) return reached[id];
      const out = reached[id] = {};
      (after[id] || []).forEach(function (n) { out[n] = true; Object.keys(reach(n)).forEach((k) => { out[k] = true; }); });
      return out;
    };
    const lean = function (pairs) {
      const to = {};
      pairs.forEach((e) => { (to[e[0]] = to[e[0]] || []).push(e[1]); });
      return pairs.filter((e) => pillOf[e[1]] && !to[e[0]].some((other) => other !== e[1] && pillOf[other] && reach(other)[e[1]]));
    };
    const pathOf = (pairs) => lean(lines(pairs));
    const quiet = lean(every), path = hold ? pathOf(hold.path) : [];

    const layer = {};
    const layerOf = function (id) {
      if (layer[id] === undefined) { layer[id] = 0; layer[id] = (before[id] || []).reduce((n, p) => Math.max(n, layerOf(p) + 1), 0); }
      return layer[id];
    };
    pills.forEach((p) => { p.layer = layerOf(p.id); p.last = !(after[p.id] || []).length; });

    // the spine: where the hold starts on this level, and the pills it runs through, in order
    const onLine = {};
    path.forEach((e) => { onLine[e[0]] = onLine[e[1]] = true; });
    const start = !path.length ? null : path.some((e) => e[0] === causeHome) ? causeHome : path[0][0];
    const spine = pills.filter((p) => onLine[p.id] && p.id !== start).sort((a, b) => a.layer - b.layer);
    const end = spine.length ? spine[spine.length - 1] : null;

    // the outputs: named where they have something to say, the rest as one quiet card
    const waited = m.day.waited ? m.day.waited.outputs : [];
    const waitsHere = hold ? hold.waits : [];
    const here = waited.filter((o) => waitsHere.indexOf(o.id) >= 0).map((o) => node[o.id]).filter(Boolean);
    waitsHere.forEach((id) => { if (node[id] && here.indexOf(node[id]) < 0) here.push(node[id]); });
    const away = hold ? waited.filter((o) => waitsHere.indexOf(o.id) < 0) : [];
    const odd = cv.nodes.filter((n) => n.kind === 'output' && n.tone === 'warn' && here.indexOf(n) < 0);
    const few = m.mode === 'all' && m.live ? here.length : here.length <= 3 ? here.length : 2;
    const named = here.slice(0, few).concat(odd.slice(0, 3));
    const picked = selected && node[selected] && node[selected].kind === 'output' ? node[selected] : null;
    if (picked && named.indexOf(picked) < 0) named.push(picked);
    let more = here.filter((n) => named.indexOf(n) < 0).map((n) => ({ id: n.id, name: n.title, where: null }))
      .concat(away.map((o) => ({ id: o.id, name: o.name, where: (m.outOf[o.id] || {}).flowName || null })));
    if (more.length === 1 && !more[0].where) { named.push(node[more[0].id]); more = []; }
    const gone = {};
    waited.forEach((o) => { gone[o.id] = true; });
    const rest = m.outs.list.filter((o) => !gone[o.id]);
    const restSaid = !m.day.arrived ? m.day.word : waited.length ? fmt.n(rest.length) + ' others went out' : fmt.plural(rest.length, 'output') + ' went out';

    // the lines to the outputs: what waits hangs off the end of the spine, anything else off its own notebook
    const fans = named.map((n) => ({ from: n.role === 'waits' && end ? end.id : holder(n.id), to: n.id, held: n.role === 'waits' && !!end }));
    if (more.length) fans.push({ from: end ? end.id : (pills.find((p) => p.last) || {}).id, to: '_more', held: !!end });
    const gives = pills.filter((p) => p.last).map((p) => p.id)
      .concat(cards.filter((c) => c.kind === 'flow' && c.flow && c.flow.gives.length && !every.some((e) => e[0] === c.id && pillOf[e[1]])).map((c) => c.id));

    return {
      node: node, holder: holder, cards: cards, pills: pills, cardOf: cardOf, pillOf: pillOf, causeFile: causeFile, causeHome: causeHome,
      quiet: quiet.filter((e) => !path.some((x) => x[0] === e[0] && x[1] === e[1])), path: path, pathOf: pathOf,
      reads: every.filter((e) => cardOf[e[0]] && cardOf[e[1]]),
      start: start, spine: spine, end: end, stop: hold && spine.length && causeFile && cardOf[start] ? { file: causeFile } : null,
      named: named, more: more, rest: rest, restSaid: restSaid, fans: fans.filter((f) => f.from), gives: gives,
    };
  }

  /** The thing on the canvas that stands for a node of State's, as the plan stands: a row, a card, a pill, an output. */
  function itemFor(p, id) {
    if (!id) return null;
    if (p.cardOf[id] || p.pillOf[id] || id === '_stop' || id === '_rest') return id;
    if (id === '_more') return p.more.length ? id : null;
    const home = p.cards.find((c) => c.rows.some((f) => f.id === id));
    if (home) return home.open ? id : home.id;
    if (p.named.some((n) => n.id === id)) return id;
    if (p.more.some((o) => o.id === id)) return '_more';
    if (p.rest.some((o) => o.id === id) && p.node[id]) return '_rest';
    return p.node[id] ? p.holder(id) : null;
  }

  /** What the panel takes for a thing on the canvas; nothing for a pill, the "more" card and the rest. */
  function subjectOf(id) {
    const p = it.plan, m = it.m;
    if (p.cards.some((c) => c.rows.some((f) => f.id === id))) return { kind: 'file', id: id, date: m.date };
    if (p.cardOf[id]) return p.cardOf[id].kind === 'flow' ? { kind: 'flow', id: p.cardOf[id].node.flow, date: m.date } : null;
    const n = p.node[id];
    return n && (n.kind === 'output' || n.kind === 'step') ? { kind: n.kind, id: id, date: m.date } : null;
  }

  /** The day in a title and a line, for the header: built from State's own fields. */
  function words(m) {
    const d = m.day, w = d.waited, c = d.cause, done = d.done;
    const human = c ? sentence(c.human) : null, kind = c && c.kind === 'output' ? 'table' : c && c.kind === 'step' ? 'step' : 'file';
    if (d.outcome === 'waiting' && w && d.holds) {
      return { title: 'One ' + kind + ' holds ' + fmt.n(w.n) + ' of ' + fmt.n(w.of) + ' outputs.', cause: human,
        lead: ['The other ' + fmt.n(w.others) + ' went out.', d.readers ? d.readers.said : null, d.decidable === false ? d.choicesNote : null] };
    }
    if (d.outcome === 'waiting') return { title: sentence(d.said), cause: human, lead: [w ? sentence(w.said) : null, d.readers ? d.readers.said : null] };
    if (d.outcome === 'decided' && done) return { title: sentence(done.text), cause: human, lead: [d.readers ? d.readers.then : null], by: done };
    if (d.outcome === 'kept' && w) return { title: sentence(w.said), cause: human, lead: [d.readers ? d.readers.said : null], by: done };
    if (d.outcome === 'normal') return { title: d.label + ' went out on its own.', cause: null, lead: [fmt.plural(d.ticks.length, 'file') + ', ' + fmt.plural(m.outs.of, 'output') + '.'] };
    if (d.outcome === 'unusual') return { title: d.label + ' went out, with something unusual.', cause: human, lead: [] };
    return { title: sentence(d.said), cause: human, lead: [d.readers && d.arrived ? d.readers.said : null] };
  }

  /** What a thing means for the hold, in a line: for the small card beside it. */
  function meaning(id) {
    const p = it.plan, m = it.m, hold = m.hold;
    const n = p.node[id], pill = p.pillOf[id], c = p.cardOf[id], file = m.fileOf[id];
    const gives = pill ? pill.cells.filter((x) => x.kind === 'output') : c && c.flow ? c.flow.gives : null;
    const waits = pill ? pill.waits.length : n && n.role === 'waits' ? 1 : 0;
    const published = function () {
      if (gives) return fmt.plural(gives.length - (pill ? waits : 0), 'output') + ' published';
      if (file && file.builds) return 'feeds ' + fmt.plural(file.builds, 'output');
      return null;
    };
    if (!hold) return published();
    const verb = m.live ? 'Waits for ' : 'Waited for ', held = m.live ? 'Holds ' : 'Held ';
    const isCause = id === p.causeFile || (id === p.causeHome && !(c && c.open && c.rows.some((f) => f.id === p.causeFile)));
    if (isCause) return held + fmt.n(hold.total) + ' of ' + fmt.plural(m.outs.of, 'output');
    if (pill ? pill.onPath : n && n.role) return verb + hold.name + (waits ? ' · ' + fmt.plural(waits, 'output') : '');
    if (id === p.causeHome) return 'Holds the day through ' + hold.name;
    const rest = published();
    return 'Not touched by the hold' + (rest ? ' · ' + rest : '');
  }

  // =========================================================================================== navigation ====

  /** Go on within the Pipeline, keeping what was asked but for what changes. */
  function go(change, opts) {
    const next = Object.assign({}, it.params, change);
    Object.keys(next).forEach((k) => { if (next[k] === undefined || next[k] === null) delete next[k]; });
    App.go('pipeline', next, opts);
  }
  /** Another day: the panel, where one is open, follows to the same thing on that day. */
  function goDay(d) {
    if (!d || !it) return;
    const panel = App.route().panel;
    const carried = panel && panel.kind !== 'day' ? Object.assign({}, panel, { date: d }) : null;
    go({ date: d, focus: null }, carried ? { panel: carried } : undefined);
  }
  const goLevel = (level) => go({ level: level === 'top' ? null : level, focus: null, mode: null });
  const goMode = (mode) => { if (it && it.m.hold && it.m.mode !== mode) go({ mode: mode }, { replace: true, panel: App.route().panel }); };

  function openPanel(subject) {
    if (subject && App.panel(subject.kind)) App.openPanel(subject);
  }
  function openBrief() {
    const m = it.m;
    if (App.sheet('share')) { App.openSheet('share', { what: 'brief', date: m.date }); return; }
    // nobody has built the share sheet yet: the brief still leaves as text
    const brief = State.brief(m.date);
    if (navigator.clipboard && brief && brief.text) navigator.clipboard.writeText(brief.text).then(() => Kit.toast('Copied the brief of ' + m.day.label, { tone: 'plain' }), () => {});
  }
  function decide() {
    if (it && it.m.waiting && App.sheet('decide')) App.openSheet('decide', { date: it.m.date });
  }

  // ================================================================================================ the bar ====

  function drawBar(m) {
    if (!window.Shell) return;
    const stepTo = (d, act, icon, none) => Kit.button(d ? fmt.day(d) : none, { kind: 'ghost', sm: true, icon: icon, iconOnly: true, act: act, disabled: !d, onClick: () => goDay(d) });
    const back = m.date === m.home ? null
      : Kit.button(m.today.shown.isToday ? 'Back to today' : 'Back to ' + m.today.shown.label, { kind: 'line', sm: true, icon: 's-today', act: 'back-today', onClick: () => goDay(m.home) });
    window.Shell.bar({ sub: h('div.pl-bar', null,
      stepTo(m.prev, 'day-prev', 'chevron-left', 'No earlier day'), h('span.pl-bar-day.num', null, m.day.label), stepTo(m.next, 'day-next', 'chevron-right', 'No later day'), back) });
  }

  // ============================================================================================= the header ====

  function modeSwitch(m) {
    if (!m.hold) return null;
    const seg = Kit.segmented({ size: 'sm', label: 'Show', value: m.mode, onChange: goMode,
      options: [{ id: 'hold', label: 'The hold' }, { id: 'all', label: 'Everything' }] });
    seg.querySelector('[data-seg="hold"]').setAttribute('data-act', 'mode-hold');
    seg.querySelector('[data-seg="all"]').setAttribute('data-act', 'mode-all');
    return seg;
  }

  /** Who decided, and when: a face, a name, the moment. */
  function byLine(done) {
    if (!done || !done.by) return null;
    const line = h('p.pl-by', null, Kit.avatar(done.by.name, { size: 'sm' }), h('b', null, done.by.name), h('span.num', null, done.when));
    if (done.why) Kit.tip(line, '“' + done.why + '”');
    return line;
  }

  function headParts(m) {
    const d = m.day, w = words(m), top = m.cv.levels[0];
    const state = Kit.state.day(d, d.outcome === 'waiting' ? { wash: false } : null);
    const clock = m.waiting ? h('span.pl-clock.num', null, m.waiting.waited) : null;
    const where = m.level !== 'top' ? h('span.pl-where', null, ico('s-flow', 12), m.cv.name) : null;
    const going = (d.events || []).map(function (e) {
      const line = h('p.pl-going', null, ico('flag', 12), h('span', null, e.name));
      if (e.note) Kit.tip(line, e.note);
      return line;
    });
    // on a level that does not show the hold, the way to the one that does
    const there = m.cv.heldAt && !m.hold && m.cv.heldAt.level !== m.level
      ? Kit.link(m.cv.heldAt.name, { arrow: true, onClick: () => goLevel(m.cv.heldAt.level) }) : null;
    return {
      back: m.level !== 'top' ? Kit.back(top.name, { act: 'level-back', keys: false, onClick: () => goLevel('top') }) : null,
      state: h('div.pl-head-state', null, state, clock, where),
      title: h('h2.pl-title', null, w.title),
      lead: h('p.pl-lead', null, w.cause ? [h('b', null, w.cause), ' '] : null, w.lead.filter(Boolean).join(' '), there ? [' ', there] : null),
      facts: going.concat(byLine(w.by) || []),
      tools: h('div.pl-tools', null, modeSwitch(m), h('span.spacer'),
        Kit.button('Brief', { kind: 'ghost', sm: true, icon: 'send', act: 'brief', onClick: openBrief }),
        Kit.button('Replay', { kind: 'ghost', sm: true, icon: 'play', keys: 'R', act: 'replay', onClick: startReplay })),
    };
  }

  function drawHead(m) {
    const x = headParts(m);
    it.headDay = [x.back, x.state, x.title, x.lead, x.facts.length ? h('div.pl-facts', null, x.facts) : null, x.tools];
    if (!it.replay) App.put(it.head, it.headDay);
  }

  // ==================================================================================== building the canvas ====

  /** The mark before a file's rows: the pause mark while it holds a day that waits, else its state as a quiet glyph. */
  function rowMark(f) {
    if (f.tone === 'bad') return ico('s-paused', 12);
    if (f.state === 'fine' || !f.state) return null;
    return Kit.state.thing(f, { bare: true, size: 'sm', now: false });
  }
  const strip = (days, tall) => (days && Charts().strip ? Charts().strip(days, { height: tall || 12, today: false, keys: false }) : null);

  function fileRow(f, cause) {
    const rows = f.rows === null || f.rows === undefined ? null : fmt.n(f.rows) + (cause ? ' rows' : '');
    return h('button.pl-row', {
      type: 'button', 'data-act': 'node', 'data-node': f.id, 'data-id': f.id, 'data-hc': 'file', 'data-tone': f.tone === 'bad' ? 'bad' : null, 'data-cause': cause ? '' : null,
      'aria-label': f.name + (rows ? ': ' + fmt.plural(f.rows, 'row') : '') + (f.word ? ', ' + f.word : ''),
    },
      h('span.pl-row-name', null, f.name),
      h('span.pl-row-strip', { 'aria-hidden': 'true' }, strip(f.strip)),
      h('span.pl-row-val.num', null, rowMark(f), rows || h('span.pl-row-word', null, f.word || '')));
  }

  /** The cause's row, then the other files as a block of their months: one strip each, its name on pointing. */
  function compactRows(c) {
    const cause = c.rows[0], others = c.rows.slice(1);
    const mini = (f) => (c.rowEls[f.id] = h('button.pl-mini', {
      type: 'button', 'data-act': 'node', 'data-node': f.id, 'data-id': f.id, 'data-hc': 'file', 'data-state': f.state && f.state !== 'fine' ? f.state : null,
      'aria-label': f.name + (f.rows !== null && f.rows !== undefined ? ': ' + fmt.plural(f.rows, 'row') : '') + (f.word ? ', ' + f.word : ''),
    }, strip(f.strip, 9)));
    return h('div.pl-rows', null, (c.rowEls[cause.id] = fileRow(cause, true)),
      h('div.pl-others', null,
        h('button.pl-others-head', { type: 'button', 'data-act': 'files-all', 'data-node': c.id, 'aria-expanded': 'false', 'aria-label': 'Show the ' + fmt.plural(others.length, 'other file') + ' by name' },
          h('span.num', null, fmt.n(others.length) + ' others'), ico('chevron-down', 12)),
        h('div.pl-minis', null, others.map(mini))));
  }

  function cardEl(c, m) {
    const n = c.node, flow = c.flow, isFlow = c.kind === 'flow';
    const standIn = c.holds && !c.open;                                     // folded, the card stands for its file
    const rose = standIn && isFlow && n.tone === 'bad';
    const mark = !isFlow || (c.open && c.holds) ? null : rose ? ico('s-paused', 12) : n.state !== 'fine' && n.state ? Kit.state.thing(n, { bare: true, size: 'sm', now: false }) : null;
    const count = c.rows.length ? [ico('s-file', 12), fmt.n(c.rows.length)] : flow ? [ico('s-step', 12), fmt.n(flow.steps)] : null;
    const has = c.rows.length ? fmt.plural(c.rows.length, 'file') : flow ? flow.has : '';
    c.headEl = h('button.pl-hit', {
      type: 'button', 'data-act': isFlow ? 'node' : 'flow-open', 'data-node': c.id,
      'aria-label': c.name + ': ' + has + (isFlow && n.word ? ', ' + n.word : ''), 'aria-expanded': isFlow ? null : String(c.open),
    },
      Kit.tile(isFlow ? 's-flow' : 'files'), h('span.pl-name', null, c.name), mark,
      n && n.illustration ? Kit.illustration(n.why) : null);
    // the chip's tip and the flow's hover card, one at a time: on the chip, its tip alone
    const chip = c.headEl.querySelector('.k-illus');
    if (chip) ['pointerover', 'focusin'].forEach((type) => chip.addEventListener(type, function (e) {
      e.stopPropagation();
      if (it && it.cards && it.cards[1]) it.cards[1].close();
    }));
    const enter = isFlow && n.enter ? Kit.link('Enter flow', { arrow: true, act: 'flow-enter', class: 'pl-enter' }) : null;
    if (enter) enter.setAttribute('data-node', c.id);
    const fold = c.rows.length ? h('button.pl-fold', { type: 'button', 'data-act': 'flow-open', 'data-node': c.id, 'aria-expanded': String(c.open), 'aria-label': (c.open ? 'Fold ' : 'Open ') + c.name }, ico('chevron-right', 14)) : null;
    c.rowEls = {};
    const rows = !c.open ? null : c.compact ? compactRows(c) : h('div.pl-rows', null, c.rows.map((f) => (c.rowEls[f.id] = fileRow(f, c.holds && f.id === it.plan.causeFile))));
    c.rowsEl = rows;
    // folded, the way in waits where the month's strip stands and shows when the card is pointed at
    const glance = !c.open && flow && flow.strip && !n.added ? h('span.pl-card-strip', { 'aria-hidden': 'true' }, strip(flow.strip)) : null;
    c.el = h('div.pl-n.pl-card', { 'data-id': c.id, 'data-kind': c.kind, 'data-tone': rose ? 'bad' : null, 'data-open': c.open ? '' : null, 'data-holds': c.holds ? '' : null },
      h('div.pl-card-head', { 'data-hc': isFlow ? 'flow' : null }, c.headEl,
        glance || enter ? h('span.pl-card-side', null, glance, enter) : null,
        c.open ? null : h('span.pl-count.num', { 'aria-hidden': 'true' }, count), fold),
      rows,
      c.holds && it.plan.start === c.id ? h('i.pl-port', { 'aria-hidden': 'true' }) : null);
    return c.el;
  }

  function pillEl(p, m) {
    const outputs = p.cells.filter((n) => n.kind === 'output').length, steps = p.cells.length - outputs;
    p.el = h('div.pl-n.pl-pill', { 'data-id': p.id, 'data-path': p.onPath ? '' : null },
      h('button.pl-hit', { type: 'button', 'data-act': 'node', 'data-node': p.id, 'data-hc': 'pill', 'aria-haspopup': 'menu',
        'aria-label': p.name + ': ' + fmt.plural(steps, 'step') + ', ' + fmt.plural(outputs, 'output') }, ico('s-step', 14), h('span.pl-name', null, p.name)),
      p.waits.length ? h('span.pl-mark', null, Kit.waits(p.waits.length, p.waits.map((n) => n.title), { quiet: !m.live })) : null);
    return p.el;
  }

  /** The mark at the end of an output's card: the hourglass while it waits, what became of it once decided. */
  function outMark(n, m) {
    if (n.role === 'waits') return Kit.state(m.live ? 'waiting' : n.state === 'kept' ? 'kept' : 'waited', { thing: true, bare: true, size: 'sm' });
    if (n.tone === 'warn') return Kit.state.thing(n, { bare: true, size: 'sm' });
    return null;
  }
  function outEl(n, m) {
    return h('div.pl-n.pl-out', { 'data-id': n.id },
      h('button.pl-hit', { type: 'button', 'data-act': 'node', 'data-node': n.id, 'data-hc': 'output' }, ico('s-output', 14), h('span.pl-name', null, n.title)),
      h('span.pl-mark', null, outMark(n, m)));
  }
  function moreEl(p, m) {
    const said = fmt.n(p.more.length) + (p.named.length ? ' more' : ' elsewhere');
    return h('div.pl-n.pl-out', { 'data-id': '_more' },
      h('button.pl-hit', { type: 'button', 'data-act': 'node', 'data-node': '_more', 'aria-haspopup': 'menu',
        'aria-label': fmt.plural(p.more.length, 'more output') + (m.live ? ' wait' : ' waited') }, ico('s-output', 14), h('span.pl-name', null, said)),
      h('span.pl-mark', null, Kit.state(m.live ? 'waiting' : m.day.outcome === 'kept' ? 'kept' : 'waited', { thing: true, bare: true, size: 'sm' })));
  }
  function restEl(p, m) {
    const squares = m.day.arrived && p.rest.length && Charts().squares
      ? Charts().squares({ list: p.rest.map((o) => ({ id: o.id, name: o.name, state: o.state, word: o.word })) }, { cols: 15, size: 6 }) : null;
    return h('div.pl-n.pl-rest', { 'data-id': '_rest' },
      h('button.pl-hit', { type: 'button', 'data-act': 'node', 'data-node': '_rest', 'data-hc': 'rest' }, ico('s-normal', 14), h('span.pl-name', null, p.restSaid)),
      squares ? h('div.pl-squares', { 'aria-hidden': 'true' }, squares) : null);
  }
  function stopEl(m) {
    return h('button.pl-n.pl-stop', { type: 'button', 'data-act': 'stop-mark', 'data-id': '_stop', 'data-hc': 'stop', 'aria-label': 'Its check: what stopped ' + m.hold.name },
      h('span.pl-stop-mark', { 'aria-hidden': 'true' }), h('span.pl-stop-word', null, 'Its check'));
  }

  /** Where everything stands, in the canvas's own pixels: { id: { x, y, w, h } }, and the box round it all. */
  function arrange(p) {
    const at = {};
    const put = (id, el, x, y) => (at[id] = { x: Math.round(x), y: Math.round(y), w: el.offsetWidth, h: el.offsetHeight });
    const mid = (id) => at[id].y + at[id].h / 2;

    let y = 0;
    p.cards.forEach((c) => { y += put(c.id, c.el, 0, y).h + GAP.card; });
    const width = p.cards.reduce((w, c) => Math.max(w, at[c.id].w), 0);
    /** Where a card's line leaves it: at its head while it is open, at its middle folded. */
    const port = (id) => { const c = p.cardOf[id]; return c && c.open ? at[id].y + c.headEl.parentNode.offsetHeight / 2 : mid(id); };
    const rowY = (c, file) => (c.rowEls[file] ? at[c.id].y + c.rowEls[file].offsetTop + c.rowEls[file].offsetHeight / 2 : port(c.id));

    // the spine's height: the cause's row where its card is open, else the card
    const home = p.start ? p.cardOf[p.start] : null;
    const lineY = home ? Math.round(rowY(home, p.causeFile)) : null;
    const leaves = home ? home.el.querySelector(':scope > .pl-port') : null;
    if (leaves) leaves.style.top = (lineY - at[home.id].y) + 'px';

    const cols = [];
    p.pills.forEach((pl) => { (cols[pl.layer] = cols[pl.layer] || []).push(pl); });
    const centre = {};
    const wantY = function (pl) {
      const from = p.quiet.concat(p.path).filter((e) => e[1] === pl.id).map((e) => e[0]);
      const pillsBefore = from.filter((id) => p.pillOf[id] && centre[id] !== undefined).sort((a, b) => p.pillOf[b].layer - p.pillOf[a].layer || centre[a] - centre[b]);
      if (pillsBefore.length) return centre[pillsBefore[0]];
      const cardsBefore = from.filter((id) => p.cardOf[id]);
      return cardsBefore.length ? port(cardsBefore[0]) : lineY !== null ? lineY : y / 2;
    };
    let x = width + (p.stop ? GAP.stop : GAP.first);
    const onSpine = (pl) => lineY !== null && (p.spine.indexOf(pl) >= 0 || pl.id === p.start);
    cols.forEach(function (col) {
      if (!col) return;
      const taken = [];
      const stand = function (pl, cy) { centre[pl.id] = cy; taken.push(put(pl.id, pl.el, x, cy - pl.el.offsetHeight / 2)); };
      col.filter(onSpine).forEach((pl) => stand(pl, lineY));
      col.filter((pl) => !onSpine(pl)).forEach(function (pl) {
        let cy = wantY(pl);
        for (let k = 0; k < 8; k++) {           // step clear of what already stands in the column
          const hit = taken.find((r) => Math.abs(r.y + r.h / 2 - cy) < r.h + 14);
          if (!hit) break;
          cy = hit.y + hit.h + 14 + pl.el.offsetHeight / 2;
        }
        stand(pl, cy);
      });
      x += col.reduce((w, pl) => Math.max(w, at[pl.id].w), 0) + GAP.col;
    });
    if (p.stop) put('_stop', it.items._stop, width + GAP.stop / 2 - it.items._stop.offsetWidth / 2, lineY - 10);

    // the outputs: what is named stands round the spine's end, the rest under it
    const ox = p.pills.length ? x - GAP.col + GAP.out : width + GAP.first;
    const lastPill = p.end || p.pills.filter((pl) => pl.last)[0] || null;
    const anchor = lineY !== null && p.end ? lineY : lastPill ? centre[lastPill.id] : y / 2;
    const stack = p.named.map((n) => n.id).concat(p.more.length ? ['_more'] : []);
    // one width for the column: the widest name's
    const column = stack.concat(it.items._rest ? ['_rest'] : []).map((id) => it.items[id]);
    const wideOut = column.reduce((w, el) => Math.max(w, el.offsetWidth), 0);
    column.forEach((el) => { el.style.width = wideOut + 'px'; });
    const tall = stack.reduce((sum, id) => sum + it.items[id].offsetHeight + GAP.outs, -GAP.outs);
    let oy = stack.length ? Math.max(0, anchor - tall / 2) : anchor;
    stack.forEach((id) => { oy += put(id, it.items[id], ox, oy).h + GAP.outs; });
    const rest = it.items._rest;
    if (rest) put('_rest', rest, ox, stack.length ? oy - GAP.outs + GAP.rest : anchor - rest.offsetHeight / 2);

    const ids = Object.keys(at), reads = p.reads.length && it.m.mode === 'all' ? 14 + p.reads.length * GAP.read : 0;
    const box = { x0: -reads, y0: Math.min.apply(null, ids.map((id) => at[id].y)), x1: Math.max.apply(null, ids.map((id) => at[id].x + at[id].w)), y1: Math.max.apply(null, ids.map((id) => at[id].y + at[id].h)) };
    return { at: at, box: box, lineY: lineY, width: width, port: port, mid: mid };
  }

  /** The lines, drawn from where things stand: quiet ink, the hold's path (rose while it waits, dashed ink after). */
  function drawLines(p, lay) {
    const at = lay.at, kids = [], links = [];
    const right = (id) => at[id].x + at[id].w;
    const from = (id) => [right(id), p.cardOf[id] ? lay.port(id) : lay.mid(id)];
    const into = (id) => [at[id].x, lay.mid(id)];
    const curve = function (a, b) {
      const k = Math.max(12, Math.min((b[0] - a[0]) / 2, Math.max(96, (b[0] - a[0]) * 0.42)));
      return Math.abs(a[1] - b[1]) < 0.5 ? 'M' + a[0] + ',' + a[1] + 'L' + b[0] + ',' + b[1]
        : 'M' + a[0] + ',' + a[1] + 'C' + (a[0] + k) + ',' + a[1] + ' ' + (b[0] - k) + ',' + b[1] + ' ' + b[0] + ',' + b[1];
    };
    /** A quiet line into a pill: level with it, into its side; from well above or below, down or up into its middle,
     * so that it joins clear of the spine and of the pills before it. */
    const join = function (a, id) {
      const r = at[id], cy = lay.mid(id), away = a[1] - cy;
      if (!p.pillOf[id] || Math.abs(away) < r.h) return curve(a, into(id));
      const x = r.x + Math.min(r.w / 2, 22), y = away < 0 ? r.y : r.y + r.h, run = x - a[0];
      return 'M' + a[0] + ',' + a[1] + 'C' + (a[0] + run * 0.62) + ',' + a[1] + ' ' + x + ',' + (y + away * 0.5) + ' ' + x + ',' + y;
    };
    const line = function (a, b, d, cls, seg) {
      if (!at[a] || !at[b]) return;
      kids.push(s('path', { class: 'pl-e' + (cls ? ' ' + cls : ''), d: d, 'data-a': a, 'data-b': b, 'data-seg': seg === undefined ? null : seg }));
      links.push({ a: a, b: b });
    };
    const dot = (xy, cls) => kids.push(s('circle', { class: 'pl-dot' + (cls ? ' ' + cls : ''), cx: xy[0], cy: xy[1], r: 2.5 }));

    // a flow that reads a flow: a bracket down the left of the column, only where everything is shown
    if (it.m.mode === 'all') p.reads.forEach(function (e, i) {
      if (!at[e[0]] || !at[e[1]]) return;
      const ya = lay.port(e[0]), yb = lay.port(e[1]), off = 12 + i * GAP.read, r = 6, dir = yb > ya ? 1 : -1;
      line(e[0], e[1], 'M0,' + ya + 'H' + (-off + r) + 'Q' + -off + ',' + ya + ' ' + -off + ',' + (ya + dir * r) + 'V' + (yb - dir * r) + 'Q' + -off + ',' + yb + ' ' + (-off + r) + ',' + yb + 'H0', 'pl-e-read');
    });
    p.quiet.forEach((e) => { if (at[e[0]] && at[e[1]]) line(e[0], e[1], join(from(e[0]), e[1])); });
    // what a flow gives straight out runs right, then up or down one trunk beside the rest: square turns, not diagonals
    const trunk = function (a, b) {
      const x = b[0] - 18, r = Math.min(8, Math.abs(b[1] - a[1]) / 2), dir = b[1] > a[1] ? 1 : -1;
      return 'M' + a[0] + ',' + a[1] + 'H' + (x - r) + 'Q' + x + ',' + a[1] + ' ' + x + ',' + (a[1] + dir * r) + 'V' + (b[1] - dir * r) + 'Q' + x + ',' + b[1] + ' ' + (x + r) + ',' + b[1] + 'H' + b[0];
    };
    p.gives.forEach(function (id) {
      if (!at[id] || !at._rest) return;
      const a = from(id), b = into('_rest');
      line(id, '_rest', p.cardOf[id] && Math.abs(a[1] - b[1]) > 40 ? trunk(a, b) : curve(a, b));
    });
    p.fans.filter((f) => !f.held).forEach((f) => { if (at[f.from] && at[f.to]) line(f.from, f.to, curve(from(f.from), into(f.to))); });
    const ports = {};
    p.quiet.concat(p.gives.map((id) => [id, '_rest'])).forEach((e) => { if (p.cardOf[e[0]] && at[e[0]]) ports[e[0]] = from(e[0]); });
    Object.keys(ports).forEach((id) => dot(ports[id]));

    // the hold: one spine from the cause through each pill it runs through, then out to what waits
    const held = it.m.live ? 'pl-e-hold' : 'pl-e-was';
    let seg = 0;
    if (p.start && lay.lineY !== null && p.spine.length) {
      const a = p.cardOf[p.start] ? [lay.width, lay.lineY] : from(p.start);
      line(p.start, p.spine[0].id, curve(a, into(p.spine[0].id)), held, seg++);
      p.spine.forEach((pl, i) => { if (i) line(p.spine[i - 1].id, pl.id, curve(from(p.spine[i - 1].id), into(pl.id)), held, seg++); });
      if (p.stop) links.push({ a: p.start, b: '_stop' }, { a: '_stop', b: p.spine[0].id });
    }
    p.fans.filter((f) => f.held).forEach((f) => line(f.from, f.to, curve(from(f.from), into(f.to)), held + ' pl-e-fan', seg));
    it.links = links;
    App.put(it.edges, kids);
  }

  /** Draw the canvas for what was read. Things that were there before move to where they now stand. */
  function drawCanvas(m, how) {
    let p = it.plan = plan(m, it.open, it.sel);
    // something asked for inside a folded card: open the card, once
    const shut = it.sel ? p.cards.find((c) => !c.open && c.id !== it.sel && c.rows.some((f) => f.id === it.sel)) : null;
    if (shut && how.came) { it.open[shut.id] = true; p = it.plan = plan(m, it.open, it.sel); }
    it.sel = itemFor(p, it.sel);
    it.keepOf = {};

    const was = it.lay ? it.lay.at : {}, wasOpen = it.wasOpen || {};
    const items = it.items = {};
    const els = [];
    const add = (id, el) => { items[id] = el; els.push(el); return el; };
    p.cards.forEach((c) => { add(c.id, cardEl(c, m)); Object.keys(c.rowEls).forEach((id) => { items[id] = c.rowEls[id]; }); });
    if (p.stop) add('_stop', stopEl(m));
    p.pills.forEach((pl) => add(pl.id, pillEl(pl, m)));
    p.named.forEach((n) => add(n.id, outEl(n, m)));
    if (p.more.length) add('_more', moreEl(p, m));
    add('_rest', restEl(p, m));
    it.edges = s('svg', { class: 'pl-edges', 'aria-hidden': 'true', focusable: 'false' });
    App.put(it.world, h('div.pl-dots', { 'aria-hidden': 'true' }), it.edges, els);

    const lay = it.lay = arrange(p);
    Object.keys(lay.at).forEach(function (id) { items[id].style.left = lay.at[id].x + 'px'; items[id].style.top = lay.at[id].y + 'px'; });
    drawLines(p, lay);

    const root = it.el;
    root.setAttribute('data-mode', m.mode);
    root.setAttribute('data-level', m.level);
    flag(root, 'data-live', m.live);
    flag(root, 'data-held', !!m.hold);
    // the hold alone: what is not on its path steps back
    if (m.mode === 'hold' && m.hold) {
      p.cards.forEach((c) => flag(c.el, 'data-back', c.id !== p.causeHome));
      p.pills.forEach((pl) => flag(pl.el, 'data-back', !pl.onPath && !pl.holds));
    }

    // what arrives and what moves
    const moves = !how.came && !how.still && !calm.matches;
    let moved = false;
    if (moves) Object.keys(lay.at).forEach(function (id) {
      const el = items[id], a = was[id], b = lay.at[id];
      if (!a) { if (el.animate) Kit.enter(el); moved = true; return; }
      if ((a.x !== b.x || a.y !== b.y) && el.animate) {
        el.animate([{ transform: 'translate(' + (a.x - b.x) + 'px,' + (a.y - b.y) + 'px)' }, { transform: 'none' }], { duration: MOVE_MS, easing: 'cubic-bezier(.22, 1, .36, 1)' });
        moved = true;
      }
    });
    if (moves) p.cards.forEach((c) => { if (c.open && wasOpen[c.id] === false && c.rowsEl) Kit.enter(c.rowsEl); });
    if (moved && it.edges.animate) it.edges.animate([{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1 }], { duration: MOVE_MS + 150, easing: 'linear' });
    if (how.came && !how.first && !calm.matches && it.world.animate) it.world.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'ease-out' });
    it.wasOpen = {};
    p.cards.forEach((c) => { it.wasOpen[c.id] = c.open; });

    drawHead(m);
    drawRail(m);
    mark(it.sel);
    if (how.came || how.turned || !it.touched) fit(!how.came && !how.first);
    if (how.came && m.live) drawPathOnce(120);
    // a flow that has just been added arrives, once
    if (how.came && it.params.focus && p.cardOf[it.params.focus] && p.cardOf[it.params.focus].node.added && !it.entered[it.params.focus]) {
      it.entered[it.params.focus] = true;
      Kit.enter(p.cardOf[it.params.focus].el, { delay: 150 });
    }
  }

  /** The hold's path draws once, from the cause outward. */
  function drawPathOnce(delay, only) {
    if (!it.edges) return;
    const segs = Array.prototype.slice.call(it.edges.querySelectorAll('.pl-e-hold, .pl-e-was')).filter((x) => !only || only(x));
    const order = {};
    segs.forEach((x) => { order[x.getAttribute('data-seg')] = true; });
    const steps = Object.keys(order).map(Number).sort((a, b) => a - b);
    segs.forEach((x) => Kit.draw(x, { ms: 320, delay: (delay || 0) + steps.indexOf(+x.getAttribute('data-seg')) * 140 }));
  }

  // ============================================================================================= the camera ====

  function show() {
    const cam = it.cam;
    it.world.style.transform = 'translate(' + cam.x.toFixed(1) + 'px,' + cam.y.toFixed(1) + 'px) scale(' + cam.z.toFixed(4) + ')';
    if (it.zoomSaid) it.zoomSaid.textContent = Math.round(cam.z * 100) + '%';
  }
  function glide() {
    if (calm.matches) return;
    it.world.setAttribute('data-glide', '');
    clearTimeout(it.glideTimer);
    it.glideTimer = setTimeout(() => { if (it) it.world.removeAttribute('data-glide'); }, MOVE_MS + 60);
  }
  const panelOpen = () => !!App.route().panel;
  const panelWidth = () => (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sh-panel')) || 400) + 12;

  /** The room the canvas has: under the header or beside it, clear of the foot and of an open panel. */
  function rooms() {
    const stage = it.stage.getBoundingClientRect(), head = it.head.getBoundingClientRect(), foot = it.foot.getBoundingClientRect();
    const bar = it.replayBar ? it.replayBar.getBoundingClientRect() : null;
    const pad = 20, right = stage.width - pad - (panelOpen() ? panelWidth() : 0), bottom = (bar && bar.height ? bar.top : foot.top) - stage.top - pad;
    return [
      { x0: pad, y0: head.bottom - stage.top + 16, x1: right, y1: bottom },
      { x0: head.right - stage.left + 28, y0: pad, x1: right, y1: bottom },
    ].filter((r) => r.x1 - r.x0 > 80 && r.y1 - r.y0 > 80);
  }

  /** Frame everything the mode shows: as large as the room allows, never larger than life. */
  function fit(smooth) {
    if (!it || !it.lay || !it.wide) return;
    const b = it.lay.box, w = b.x1 - b.x0, tall = b.y1 - b.y0 + (it.plan.stop ? 0 : 0);
    let best = null;
    rooms().forEach(function (r) {
      const z = Math.min(1, (r.x1 - r.x0) / w, (r.y1 - r.y0) / tall);
      if (!best || z > best.z + 0.001) best = { z: z, r: r };
    });
    if (!best) return;
    // never so small that the names cannot be read: past that, the start stays in view and the rest is a pan away
    const z = clamp(Math.max(best.z, FIT_FLOOR), ZOOM.min, 1), r = best.r;
    // centred in its room; where it cannot all be seen, its start stays in view
    const cx = Math.max(r.x0, r.x0 + ((r.x1 - r.x0) - w * z) / 2), cy = Math.max(r.y0, r.y0 + ((r.y1 - r.y0) - tall * z) / 2);
    it.cam = { x: cx - b.x0 * z, y: cy - b.y0 * z, z: z };
    it.touched = false;
    if (smooth) glide();
    show();
  }

  function zoomAt(z, x, y, smooth) {
    const cam = it.cam, to = clamp(z, ZOOM.min, ZOOM.max), k = to / cam.z;
    it.cam = { x: x - (x - cam.x) * k, y: y - (y - cam.y) * k, z: to };
    it.touched = true;
    if (smooth) glide();
    show();
  }
  function zoomBy(factor) {
    const r = rooms()[0], stage = it.stage.getBoundingClientRect();
    const x = r ? (r.x0 + r.x1) / 2 : stage.width / 2, y = r ? (r.y0 + r.y1) / 2 : stage.height / 2;
    // to a round step, so that the figure reads 100% on the way
    const steps = [0.5, 0.6, 0.75, 0.9, 1, 1.1, 1.25, 1.5], z = it.cam.z;
    const to = factor > 1 ? steps.find((v) => v > z + 0.01) : steps.slice().reverse().find((v) => v < z - 0.01);
    if (to) zoomAt(to, x, y, true);
  }

  /** Bring a thing into view, if it is not: the least move that shows it whole. */
  function reveal(id) {
    const el = it.items && it.items[id], r = rooms()[0];
    if (!el || !r || !it.wide) return;
    const stage = it.stage.getBoundingClientRect(), b = el.getBoundingClientRect();
    const box = { x0: b.left - stage.left, y0: b.top - stage.top, x1: b.right - stage.left, y1: b.bottom - stage.top };
    const dx = box.x0 < r.x0 ? r.x0 - box.x0 : box.x1 > r.x1 ? Math.max(r.x1 - box.x1, r.x0 - box.x0) : 0;
    const dy = box.y0 < r.y0 ? r.y0 - box.y0 : box.y1 > r.y1 ? Math.max(r.y1 - box.y1, r.y0 - box.y0) : 0;
    if (!dx && !dy) return;
    it.cam.x += dx; it.cam.y += dy;
    it.touched = true;
    glide();
    show();
  }

  // ================================================================================ selecting and pointing ====

  const hitOf = (el) => (!el ? null : el.matches('button') ? el : el.querySelector('.pl-hit'));

  /** Ring the thing selected, and make it the one stop of the Tab key on the canvas. */
  function mark(id) {
    const host = it.wide ? it.world : it.el;
    host.querySelectorAll('[aria-current="true"]').forEach((el) => el.removeAttribute('aria-current'));
    const el = id && it.items ? it.items[id] : null;
    if (el) el.setAttribute('aria-current', 'true');
    if (!it.wide) return;
    const stops = host.querySelectorAll('[data-act="node"], [data-act="stop-mark"]');
    stops.forEach((b) => { b.tabIndex = -1; });
    const first = hitOf(el) || stops[0];
    if (first) first.tabIndex = 0;
  }
  function select(id, how) {
    it.sel = id || null;
    mark(it.sel);
    const el = id && it.items ? it.items[id] : null;
    if (how && how.focus && hitOf(el)) hitOf(el).focus({ preventScroll: true });
    if (how && how.reveal) reveal(id);
  }

  /** What stays at full strength when a thing is pointed at: what it is built from and what it feeds. */
  function keeps(id) {
    const p = it.plan;
    if (it.keepOf[id] !== undefined) return it.keepOf[id];
    const ids = id === '_stop' ? [p.causeFile] : p.pillOf[id] ? p.pillOf[id].cells.map((n) => n.id) : id === '_files' ? p.cardOf._files.rows.map((f) => f.id)
      : id === '_more' ? p.more.map((o) => o.id) : id === '_rest' ? null : [id];
    if (!ids) return (it.keepOf[id] = null);
    const keep = {};
    ids.forEach(function (one) {
      const l = State.lineage(one, it.m.level);
      if (!l) return;
      l.keep.concat(l.files || [], l.outputs || []).forEach((k) => { keep[k] = true; });
      keep[one] = true;
    });
    return (it.keepOf[id] = keep);
  }

  /** The things on the canvas that hold one of a set of State's nodes: { item id: true }. */
  function standing(set, one) {
    const p = it.plan, on = {};
    p.cards.forEach(function (c) {
      const rows = c.rows.filter((f) => set[f.id]);
      if (!(c.kind === 'flow' ? set[c.id] : rows.length) && !rows.length) return;
      on[c.id] = true;
      // which of its files, where the set says; else all of them
      (rows.length && one !== c.id ? rows : c.rows).forEach((f) => { on[f.id] = true; });
    });
    p.pills.forEach((pl) => { if (pl.cells.some((n) => set[n.id])) on[pl.id] = true; });
    p.named.forEach((n) => { if (set[n.id]) on[n.id] = true; });
    if (p.more.some((o) => set[o.id])) on._more = true;
    if (p.rest.some((o) => set[o.id])) on._rest = true;
    if (p.stop && on[p.spine[0].id] && (set[p.causeFile] || set[p.start])) on._stop = true;
    return on;
  }

  /** Fade what is not in a set of things; the lines between two that stay are lit. */
  function fade(on) {
    const p = it.plan, items = it.items || {};
    Object.keys(items).forEach(function (id) {
      const el = items[id], row = el.classList.contains('pl-row') || el.classList.contains('pl-mini');
      const home = row ? p.cards.find((c) => c.rowEls && c.rowEls[id]) : null;
      flag(el, 'data-fade', !!on && !on[id] && !(home && !on[home.id]));       // a row of a faded card fades with it
    });
    if (it.edges) it.edges.querySelectorAll('.pl-e').forEach(function (e) {
      const lit = !!on && on[e.getAttribute('data-a')] && on[e.getAttribute('data-b')];
      flag(e, 'data-lit', lit);
      flag(e, 'data-fade', !!on && !lit);
    });
    it.edges && it.edges.querySelectorAll('.pl-dot').forEach((c) => flag(c, 'data-fade', !!on));
  }

  function point(id) {
    if (!it || it.replay || it.pan) return;
    clearTimeout(it.pointTimer);
    if (it.pointed === (id || null)) return;
    it.pointed = id || null;
    const keep = id ? keeps(id) : null;
    flag(it.el, 'data-focusing', !!keep);
    fade(keep ? standing(keep, id) : null);
    // the rail lights the flow pointed at, and the flow lights here when the rail's is
    const c = id && it.plan.cardOf[id];
    it.saidFlow = c && c.kind === 'flow' ? c.node.flow : null;
    App.set('hover:flow', it.saidFlow);
  }
  const unpointSoon = () => { clearTimeout(it.pointTimer); it.pointTimer = setTimeout(() => { if (it) point(null); }, 90); };

  /** A press on a thing: select it, and open what it has to show. */
  function press(id, el) {
    const p = it.plan, m = it.m;
    select(id);
    if (id === '_rest') { if (App.view('outputs')) App.go('outputs', { date: m.date }); return; }
    const row = (n, where) => ({ id: n.id, label: n.name || n.title, icon: where === 'step' ? 's-step' : 's-output', hint: n.hint || null,
      onSelect: () => setTimeout(() => openPanel({ kind: where === 'step' ? 'step' : 'output', id: n.id, date: m.date }), 0) });
    if (id === '_more') {
      Kit.menu(hitOf(el), p.more.map((o) => row({ id: o.id, name: o.name, hint: o.where }, 'output')), { label: 'Outputs that ' + (m.live ? 'wait' : 'waited'), placement: 'bottom-start' });
      return;
    }
    const pill = p.pillOf[id];
    if (pill) {
      const steps = pill.cells.filter((n) => n.kind !== 'output'), outs = pill.cells.filter((n) => n.kind === 'output');
      const hint = (n) => (n.role === 'waits' ? (m.live ? 'Waits' : n.state === 'kept' ? 'Not published' : 'Waited') : n.state !== 'fine' && n.word ? n.word : null);
      Kit.menu(hitOf(el), [].concat(steps.length ? [{ head: fmt.plural(steps.length, 'step') }] : [], steps.map((n) => row({ id: n.id, title: n.title, hint: hint(n) }, 'step')),
        outs.length ? [{ head: fmt.plural(outs.length, 'output') }] : [], outs.map((n) => row({ id: n.id, title: n.title, hint: hint(n) }, 'output'))),
      { label: pill.name, placement: 'bottom-start' });
      return;
    }
    const c = p.cardOf[id];
    if (c && !c.open && c.rows.length) { it.open[id] = true; redraw(); }
    openPanel(subjectOf(id));
  }

  function toggleCard(id) {
    const c = it.plan.cardOf[id];
    if (!c || !c.rows.length) return;
    it.open[id] = !c.open;
    if (c.open && c.rows.some((f) => f.id === it.sel)) it.sel = id;       // its row folds away: the card keeps the ring
    redraw();
  }

  /** Draw again what is on screen, as it stands (a card opened, a selection that needs its own card). */
  function redraw() {
    if (!it.wide) { drawPhone(it.m); return; }
    endReplay(true);
    drawCanvas(it.m, { came: false, turned: false, first: false });
  }

  // ------------------------------------------------------------------- the arrow keys: along the lines ----

  function moveSelection(key) {
    const p = it.plan, items = it.items, list = [];
    const add = function (id, col, el) { if (!el) return; const r = el.getBoundingClientRect(); list.push({ id: id, col: col, y: r.top + r.height / 2 }); };
    p.cards.forEach((c) => { add(c.id, 0, c.headEl); if (c.open) c.rows.forEach((f) => add(f.id, 0, c.rowEls[f.id])); });
    if (p.stop) add('_stop', 1, items._stop);
    p.pills.forEach((pl) => add(pl.id, 2 + pl.layer, pl.el));
    const last = 3 + p.pills.reduce((n, pl) => Math.max(n, pl.layer), 0);
    p.named.forEach((n) => add(n.id, last, items[n.id]));
    if (p.more.length) add('_more', last, items._more);
    add('_rest', last, items._rest);
    const to = (x) => { if (x) select(x.id, { focus: true, reveal: true }); };
    const cur = list.find((x) => x.id === it.sel);
    if (!cur) { to(list[0]); return; }
    if (key === 'ArrowUp' || key === 'ArrowDown') {
      const col = list.filter((x) => x.col === cur.col).sort((a, b) => a.y - b.y);
      to(col[col.indexOf(cur) + (key === 'ArrowDown' ? 1 : -1)]);
      return;
    }
    const dir = key === 'ArrowRight' ? 1 : -1;
    const homeOf = (id) => { const c = p.cards.find((x) => x.rowEls && x.rowEls[id]); return c ? c.id : id; };
    const me = cur.id === p.causeFile ? p.start : homeOf(cur.id);
    const linked = (it.links || []).filter((l) => (dir > 0 ? l.a === me : l.b === me)).map((l) => (dir > 0 ? l.b : l.a));
    const near = (xs) => xs.slice().sort((a, b) => Math.abs(a.y - cur.y) - Math.abs(b.y - cur.y))[0];
    const along = list.filter((x) => (dir > 0 ? x.col > cur.col : x.col < cur.col) && (linked.indexOf(x.id) >= 0 || (x.id === p.causeFile && linked.indexOf(p.start) >= 0)));
    if (along.length) { to(near(along.filter((x) => x.id !== p.start || !along.some((y) => y.id === p.causeFile)))); return; }
    const cols = list.map((x) => x.col).filter((c, i, all) => all.indexOf(c) === i && c !== 1).sort((a, b) => a - b);
    const next = cols[cols.indexOf(cur.col === 1 ? (dir > 0 ? 0 : 2) : cur.col) + (cur.col === 1 ? (dir > 0 ? 1 : 0) : dir)];
    if (next !== undefined) to(near(list.filter((x) => x.col === next)));
  }

  // ====================================================================================== the stage's wiring ====

  function wireStage() {
    const stage = it.stage, world = it.world;
    // pan by dragging, from anywhere on the canvas
    let drag = null;
    stage.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || !it.wide) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, cx: it.cam.x, cy: it.cam.y, on: false };
    });
    stage.addEventListener('pointermove', function (e) {
      if (!drag || drag.id !== e.pointerId) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.on) {
        if (Math.abs(dx) + Math.abs(dy) < 5) return;
        drag.on = true;
        it.pan = true;
        point(null);
        Kit.dismiss();
        try { stage.setPointerCapture(e.pointerId); } catch (err) { /* the pointer has gone */ }
        it.el.setAttribute('data-panning', '');
        it.world.removeAttribute('data-glide');
      }
      it.cam.x = drag.cx + dx; it.cam.y = drag.cy + dy;
      it.touched = true;
      show();
    });
    const drop = function (e) {
      if (!drag || drag.id !== e.pointerId) return;
      if (drag.on) { it.justPanned = true; setTimeout(() => { if (it) it.justPanned = false; }, 0); }
      drag = null;
      it.pan = false;
      it.el.removeAttribute('data-panning');
    };
    stage.addEventListener('pointerup', drop);
    stage.addEventListener('pointercancel', drop);
    stage.addEventListener('click', function (e) { if (it.justPanned) { e.stopPropagation(); e.preventDefault(); it.justPanned = false; } }, true);
    // two fingers pan, Ctrl and the wheel zoom about the pointer
    stage.addEventListener('wheel', function (e) {
      if (!it.wide) return;
      e.preventDefault();
      const r = stage.getBoundingClientRect();
      if (e.ctrlKey || e.metaKey) { zoomAt(it.cam.z * Math.exp(-e.deltaY * 0.0045), e.clientX - r.left, e.clientY - r.top); return; }
      const unit = e.deltaMode === 1 ? 32 : 1;
      it.cam.x -= e.deltaX * unit; it.cam.y -= e.deltaY * unit;
      it.touched = true;
      show();
    }, { passive: false });

    world.addEventListener('click', function (e) {
      const t = e.target.closest('[data-act]');
      if (!t || !world.contains(t)) return;
      const act = t.getAttribute('data-act'), id = t.getAttribute('data-node');
      if (act === 'node') press(id, it.items[id]);
      else if (act === 'flow-open') toggleCard(id);
      else if (act === 'files-all') { it.full[id] = true; redraw(); }
      else if (act === 'flow-enter') goLevel(it.plan.cardOf[id].node.enter);
      else if (act === 'stop-mark') { select('_stop'); openPanel({ kind: 'file', id: it.plan.stop.file, date: it.m.date, tab: 'checks' }); }
    });
    world.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(e.key) < 0) return;
      e.preventDefault();
      moveSelection(e.key);
    });
    // pointing: at a thing (not at the controls on it), or with the keyboard's focus
    const thing = (target) => { const el = target.closest ? target.closest('[data-id]') : null; return el && world.contains(el) && !target.closest('.k-waits, .pl-fold, .pl-enter') ? el.getAttribute('data-id') : null; };
    world.addEventListener('pointerover', function (e) { if (e.pointerType === 'touch') return; const id = thing(e.target); if (id) point(id); else unpointSoon(); });
    world.addEventListener('pointerleave', unpointSoon);
    world.addEventListener('focusin', function (e) { const id = thing(e.target); let seen = true; try { seen = e.target.matches(':focus-visible'); } catch (err) { /* older engines */ } if (id && seen) point(id); });
    world.addEventListener('focusout', unpointSoon);

    hoverCards(world);
  }

  /** The small card beside a thing pointed at: what it is, a picture, and what it means for the hold. */
  function hoverCards(host) {
    const top = (left, right) => h('div.k-hc-top', null, h('span', null, left), right || null);
    const foot = (id) => { const said = meaning(id); return said ? h('div.k-hc-foot', null, said) : null; };
    const pic = (el) => (el ? h('div.k-hc-pic', null, el) : null);
    const cards = {
      file: function (id) {
        const f = State.file(id, it.m.date);
        if (!f) return null;
        return [top(f.flowName, f.state !== 'fine' ? Kit.state.thing(f, { size: 'sm', now: f.tone === 'bad' }) : null), h('div.k-hc-title', null, f.name),
          // the picture says the day against its usual in its own words; without one, the file's sentence does
          Charts().picture ? pic(Charts().picture(f, { size: 'card' })) : h('div.k-hc-text', null, f.said), foot(id)];
      },
      flow: function (id) {
        const c = it.plan.cardOf[id], f = c.flow, n = c.node;
        // a flow added here has no recorded days: its month would be a blank band, so the card says when it came
        const since = n.added && n.since ? (n.since === State.today().d ? 'Added today' : 'Added ' + ((State.day(n.since) || {}).label || n.since)) : null;
        return [top('Flow', n.word ? Kit.state.thing(n, { size: 'sm', now: n.tone === 'bad' }) : null), h('div.k-hc-title', null, c.name),
          since ? null : f && f.strip && Charts().strip ? pic(Charts().strip(f.strip, { height: 20, labels: true, keys: false })) : null,
          h('div.k-hc-text', null, since ? since + ' · ' + n.has : n.has), foot(id)];
      },
      pill: function (id) {
        const pl = it.plan.pillOf[id], outs = pl.cells.filter((n) => n.kind === 'output');
        const squares = outs.length && Charts().squares ? Charts().squares({ list: outs.map((n) => ({ id: n.id, name: n.title, state: n.role === 'waits' && it.m.live ? 'waiting' : n.state === 'kept' ? 'kept' : 'published', word: n.word })) }, { cols: 20, size: 8 }) : null;
        return [top('Steps'), h('div.k-hc-title', null, pl.name), pic(squares),
          h('div.k-hc-text', null, fmt.plural(pl.cells.length - outs.length, 'step') + ', ' + fmt.plural(outs.length, 'output')), foot(id)];
      },
      output: function (id) {
        const o = State.output(id, it.m.date);
        if (!o) return null;
        const reads = o.readers ? 'Readers see ' + o.readers.label + ': ' + fmt.plural(o.readers.rows, o.noun.one, o.noun.many) : o.rows !== null && o.rows !== undefined ? fmt.plural(o.rows, o.noun.one, o.noun.many) : o.about;
        return [top(o.section || 'Output', o.state !== 'published' ? Kit.state.thing(o, { size: 'sm', now: o.tone === 'bad' }) : null), h('div.k-hc-title', null, o.name),
          o.strip && Charts().strip ? pic(Charts().strip(o.strip, { height: 20, labels: true, keys: false })) : null, h('div.k-hc-text', null, reads), foot(id)];
      },
      stop: function () {
        const f = State.file(it.plan.stop.file, it.m.date), held = f ? f.checks.filter((c) => c.state === 'held') : [];
        return [top(f ? f.name : '', null), h('div.k-hc-title', null, held.length === 1 ? 'The check that stopped it' : 'The checks that stopped it'),
          held.map((c) => h('div.k-hc-text', null, h('b.pl-check', null, c.plain), c.evidence && c.evidence[0] ? [h('br'), c.evidence[0].said + '. ' + (c.evidence[0].detail || '')] : null))];
      },
      rest: function () {
        return [top('Outputs'), h('div.k-hc-title', null, it.plan.restSaid), h('div.k-hc-text', null, it.m.outs.readers ? sentence(it.m.outs.readers.said) : '')];
      },
    };
    const make = function (kind, placement) {
      return Kit.hovercard(host, function (card, anchor) {
        if (!it || it.pan || it.replay) return null;
        const el = anchor.closest('[data-id]');
        return el ? cards[kind](el.getAttribute('data-id')) : null;
      }, { within: '[data-hc="' + kind + '"]', placement: placement, delay: 350, width: 272 });
    };
    it.cards = [make('file', 'right'), make('flow', 'right'), make('pill', 'top'), make('output', 'top'), make('stop', 'bottom'), make('rest', 'left')];
  }

  // =============================================================================================== the foot ====

  function buildFoot() {
    const tool = (label, icon, act, fn, keys) => Kit.button(label, { kind: 'ghost', sm: true, icon: icon, iconOnly: true, act: act, keys: keys, onClick: fn });
    it.zoomSaid = h('span.pl-zoom-said.num', { 'aria-live': 'off' }, '100%');
    it.zoom = h('div.pl-zoom.k-float', { role: 'group', 'aria-label': 'Zoom' },
      tool('Zoom in', 'plus', 'zoom-in', () => zoomBy(ZOOM.step)), it.zoomSaid, tool('Zoom out', 'minus', 'zoom-out', () => zoomBy(1 / ZOOM.step)),
      tool('Fit', 'maximize', 'fit', () => fit(true), 'F'));
    it.rail = h('div.pl-rail.k-float');
    it.foot = h('div.pl-foot', null, it.zoom, it.rail);
    return it.foot;
  }

  /** The rail of days: every month of the record on a wide screen, the day's own month on a phone. */
  function drawRail(m) {
    if (!Charts().rail) return;
    const shown = it.wide ? [].concat.apply([], m.months) : m.months.filter((list) => list.length && date.month(list[0].d) === m.ym)[0] || [];
    // written over the days: what was going on, and a rule change still to come (one in force is the calendar's to mark)
    const days = shown.map((x) => (x.changes && x.changes.some((c) => !c.coming) ? Object.assign({}, x, { changes: x.changes.filter((c) => c.coming) }) : x));
    if (it.railEl && it.railEl.isConnected) { it.railEl.update(days, { selected: m.date }); return; }
    it.railEl = Charts().rail(days, { selected: m.date, onSelect: goDay, onHover: (d) => App.set('hover:day', d || null) });
    // the walkthroughs press a day of the rail by this view's own hook
    const tag = () => it && it.railEl.querySelectorAll('.ch-daykey').forEach(function (b) {
      if (b.getAttribute('data-act') !== 'rail-day') { b.setAttribute('data-act', 'rail-day'); b.setAttribute('data-day', b.getAttribute('data-d')); }
    });
    new MutationObserver(tag).observe(it.railEl, { childList: true });
    App.put(it.rail, it.railEl);
    tag();
  }

  /** What the frame keeps clear along the foot: the panel stands above the rail, the toasts too. */
  function tellFoot() {
    if (!it || !window.Shell) return;
    const tall = it.wide ? (it.foot ? it.foot.offsetHeight : 0) : (it.pinned ? it.pinned.offsetHeight : 0);
    if (tall === it.footTall) return;
    it.footTall = tall;
    it.el.style.setProperty('--pl-foot', tall + 'px');
    window.Shell.panelMode('float', { foot: tall ? tall + 12 : 0 });
  }

  // ============================================================================================= the replay ====

  /** The steps of the day, each with its word, its hook and whether it has happened. */
  function replaySteps(m) {
    const seen = {};
    return State.replay(m.date, m.level).map(function (x, i, all) {
      seen[x.step] = (seen[x.step] || 0) + 1;
      const before = i ? all[i - 1] : null;
      return Object.assign({}, x, { key: x.step + (seen[x.step] > 1 ? '-' + seen[x.step] : ''), word: STEP_WORD[x.step] || x.step, pending: x.step === 'decide',
        time: x.step !== 'decide' && x.at && (!before || before.at !== x.at) ? (before && date.of(before.at) !== date.of(x.at) ? fmt.wd(x.at) + ' ' : '') + fmt.time(x.at) : null });
    });
  }

  function startReplay() {
    if (!it) return;
    if (it.replay) { play(!it.replay.playing); return; }
    const steps = replaySteps(it.m);
    if (!steps.length) return;
    point(null);
    Kit.dismiss();
    it.replay = { steps: steps, i: -1, playing: false, timer: 0 };
    it.el.setAttribute('data-replaying', '');
    if (it.wide) it.head.style.minHeight = it.head.offsetHeight + 'px';      // the header keeps its place while its words change
    buildReplayBar();
    if (it.wide && !it.touched) fit(true);                                   // the canvas makes room for the bar
    toStep(0);
    const first = it.replayBar.querySelector('[data-act="replay-play"]');
    if (first) first.focus({ preventScroll: true });
  }

  function endReplay(silent) {
    if (!it || !it.replay) return;
    clearTimeout(it.replay.timer);
    it.replay = null;
    it.el.removeAttribute('data-replaying');
    it.el.removeAttribute('data-then');
    ['data-cause-off', 'data-stop-off'].forEach((a) => it.el.removeAttribute(a));
    if (it.replayBar) { const bar = it.replayBar; it.replayBar = null; if (silent) bar.remove(); else Kit.leave(bar); }
    const host = it.wide ? it.world : it.el;
    host.querySelectorAll('[data-off]').forEach((el) => el.removeAttribute('data-off'));
    if (it.edges) it.edges.querySelectorAll('[data-off]').forEach((el) => el.removeAttribute('data-off'));
    fade(null);
    if (it.head) it.head.style.minHeight = '';
    if (!silent && it.headDay) Kit.swap(it.head, () => App.put(it.head, it.headDay));
    else if (it.headDay && it.head) App.put(it.head, it.headDay);
    if (!silent && it.wide && !it.touched) later(() => { if (it && !it.replay) fit(true); });
  }

  function play(on) {
    const r = it.replay;
    if (!r) return;
    clearTimeout(r.timer);
    r.playing = !!on && r.i < r.steps.length - 1;
    const b = it.replayBar && it.replayBar.querySelector('[data-act="replay-play"]');
    if (b) App.put(b, ico(r.playing ? 'pause' : 'play', 14), h('span', null, r.playing ? 'Pause' : 'Play'));
    if (r.playing) r.timer = setTimeout(function next() {
      if (!it || !it.replay) return;
      toStep(it.replay.i + 1);
      if (it.replay.i < it.replay.steps.length - 1) it.replay.timer = setTimeout(next, PLAY_MS); else play(false);     // it stops at the decision
    }, PLAY_MS);
  }

  function buildReplayBar() {
    const r = it.replay;
    const stops = r.steps.map((x, i) => h('li', null, h('button.pl-stopkey', { type: 'button', 'data-act': 'replay-step', 'data-step': x.key, 'data-pending': x.pending ? '' : null,
      onclick: () => { play(false); toStep(i); } }, h('i.pl-stopdot', { 'aria-hidden': 'true' }), x.time ? h('span.pl-stoptime.mono', null, x.time) : null, h('span.pl-stopword', null, x.word))));
    const bar = it.replayBar = h('div.pl-replay.k-float', { role: 'group', 'aria-label': 'Replay of ' + it.m.day.label },
      Kit.button('Play', { kind: 'ghost', sm: true, icon: 'play', act: 'replay-play', onClick: () => play(!it.replay.playing) }),
      h('ol.pl-stops', null, stops),
      Kit.button('Done', { kind: 'ghost', sm: true, keys: 'Esc', act: 'replay-done', onClick: () => endReplay() }));
    bar.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      play(false);
      toStep(it.replay.i + (e.key === 'ArrowRight' ? 1 : -1));
    });
    App.put(it.replayHost, Kit.enter(bar));
  }

  /** Show the day as it stood at a step: what is lit, how far the path has drawn, what the header says. */
  function toStep(i) {
    const r = it.replay, p = it.plan, m = it.m;
    if (!r || i < 0 || i >= r.steps.length || i === r.i) return;
    const forward = i > r.i, step = r.steps[i], seen = r.steps.slice(0, i + 1);
    r.i = i;
    const has = (name) => seen.some((x) => x.step === name);
    const set = (ids) => { const o = {}; ids.forEach((id) => { o[id] = true; }); return o; };

    // the bar
    it.replayBar.querySelectorAll('.pl-stopkey').forEach(function (b, k) {
      if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      flag(b, 'data-done', k < i);
    });

    // the header says the step
    const words = [h('div.pl-head-state', null, h('span.pl-replaying', null, ico('history', 12), 'Replay'), h('span.pl-clock.num', null, fmt.moment(step.at))),
      h('h2.pl-title', null, step.word), h('p.pl-lead', null, step.text)];
    if (forward && r.said) Kit.swap(it.head, () => App.put(it.head, words)); else App.put(it.head, words);
    r.said = true;

    // what is lit: the things that hold a node the step lights; of the cause's card only the cause, once it is known
    const lit = standing(set(step.light), null);
    const home = p.cardOf[p.causeHome];
    if (home && lit[home.id] && step.step !== 'arrive' && home.rowEls && home.rowEls[p.causeFile]) home.rows.forEach((f) => { if (f.id !== p.causeFile) delete lit[f.id]; });
    if (home && lit[home.id] && p.causeFile) lit[p.causeFile] = true;
    if (p.stop && has('stop') && lit[p.causeHome]) lit._stop = true;

    // the hold appears a part at a time: the cause, its check, the path, what waits
    const waits = set([].concat.apply([], seen.map((x) => x.waits)));
    const drawn = {};
    seen.forEach((x) => p.pathOf(x.path).forEach((e) => { drawn[e[0] + '>' + e[1]] = true; }));
    const anyPath = Object.keys(drawn).length > 0;
    const decided = seen.some((x) => x.step === 'decided' || x.step === 'restated');
    flag(it.el, 'data-cause-off', !!m.hold && !has('cause'));
    flag(it.el, 'data-stop-off', !!p.stop && !has('stop'));
    flag(it.el, 'data-then', !!m.hold && !m.live && !decided);          // before it was decided the path was whole
    const fresh = [];
    if (it.edges) it.edges.querySelectorAll('.pl-e-hold, .pl-e-was').forEach(function (e) {
      const fan = e.classList.contains('pl-e-fan'), to = e.getAttribute('data-b');
      const on = fan ? anyPath && (to === '_more' ? p.more.some((o) => waits[o.id]) || anyPath : waits[to]) : drawn[e.getAttribute('data-a') + '>' + to];
      if (on && e.hasAttribute('data-off')) fresh.push(e);
      flag(e, 'data-off', !on);
      if (on) { lit[e.getAttribute('data-a')] = lit[e.getAttribute('data-a')] || !!lit[to]; }
    });
    p.pills.forEach((pl) => { const el = it.items[pl.id], mk = el && el.querySelector('.pl-mark'); flag(mk, 'data-off', !pl.waits.some((n) => waits[n.id])); });
    p.named.forEach((n) => { const mk = it.items[n.id] && it.items[n.id].querySelector('.pl-mark'); if (n.role === 'waits') flag(mk, 'data-off', !waits[n.id]); });
    if (it.items._more) flag(it.items._more.querySelector('.pl-mark'), 'data-off', !anyPath);
    fade(lit);
    if (forward && fresh.length) drawPathOnce(0, (e) => fresh.indexOf(e) >= 0);
  }

  // ============================================================================================== the phone ====

  /** Below 960 px: the day as a vertical spine, from the cause down to what waits. */
  function drawPhone(m) {
    const p = it.plan = plan(m, {}, it.sel);
    const items = it.items = {};
    it.keepOf = {};
    const x = headParts(m);
    it.head = h('section.pl-ph-head', null, x.back, x.state, x.title, x.lead, x.facts.length ? h('div.pl-facts', null, x.facts) : null,
      h('div.pl-tools', null, x.tools.querySelector('.k-seg') ? null : null, x.tools.querySelector('[data-act="brief"]'), x.tools.querySelector('[data-act="replay"]')));
    it.headDay = Array.prototype.slice.call(it.head.childNodes);
    it.rail = h('div.pl-ph-rail');
    it.railEl = null;
    it.replayHost = h('div.pl-replay-host');

    const cause = p.causeFile && m.fileOf[p.causeFile] && p.cardOf[p.causeHome] ? State.file(p.causeFile, m.date) : null;
    const node = (id, el) => (items[id] = el);
    const hit = (id, hc, kids, more) => h('button.pl-hit', Object.assign({ type: 'button', 'data-act': 'node', 'data-node': id }, more), kids);
    const spine = [];
    if (cause && m.hold) {
      const picture = Charts().picture ? Charts().picture(cause, { size: 'card' }) : null;
      spine.push(node(cause.id, h('li.pl-sp.pl-sp-cause', { 'data-id': cause.id, 'data-tone': cause.tone === 'bad' ? 'bad' : null },
        hit(cause.id, 'file', [h('span.pl-sp-top', null, Kit.tile('s-file', { tone: cause.tone === 'bad' ? 'bad' : null }),
          h('span.pl-sp-names', null, h('b', null, cause.name), h('span', null, cause.flowName)), rowMark(cause)),
        picture ? h('span.pl-sp-pic', null, picture) : null, h('span.pl-sp-said', null, cause.said)]))));
      if (p.stop) spine.push(node('_stop', h('li.pl-sp.pl-sp-stop', { 'data-id': '_stop' },
        h('button.pl-hit', { type: 'button', 'data-act': 'stop-mark' }, h('span.pl-stop-mark', { 'aria-hidden': 'true' }), h('span.pl-stop-word', null, 'Its check')))));
      p.spine.forEach((pl) => spine.push(node(pl.id, h('li.pl-sp.pl-sp-pill', { 'data-id': pl.id },
        hit(pl.id, 'pill', [ico('s-step', 14), h('span.pl-name', null, pl.name)], { 'aria-haspopup': 'menu' }),
        pl.waits.length ? h('span.pl-mark', null, Kit.waits(pl.waits.length, pl.waits.map((n) => n.title), { quiet: !m.live })) : null))));
      const outs = p.named.filter((n) => n.role === 'waits');
      if (outs.length || p.more.length) spine.push(h('li.pl-sp.pl-sp-outs', null,
        outs.map((n) => node(n.id, h('div.pl-sp-out', { 'data-id': n.id }, hit(n.id, 'output', [ico('s-output', 14), h('span.pl-name', null, n.title)]), h('span.pl-mark', null, outMark(n, m))))),
        p.more.length ? node('_more', h('div.pl-sp-out', { 'data-id': '_more' },
          hit('_more', null, [ico('s-output', 14), h('span.pl-name', null, fmt.n(p.more.length) + (p.named.length ? ' more' : ' elsewhere'))], { 'aria-haspopup': 'menu' }),
          h('span.pl-mark', null, Kit.state(m.live ? 'waiting' : m.day.outcome === 'kept' ? 'kept' : 'waited', { thing: true, bare: true, size: 'sm' })))) : null));
    }
    const others = m.day.arrived && p.rest.length ? Kit.fold(p.restSaid, h('div.k-list', null, p.rest.map((o) => Kit.row({ icon: 's-output', title: o.name, sub: o.flowName, dense: true,
      onClick: () => openPanel({ kind: 'output', id: o.id, date: m.date }) })))) : null;
    const quietOnes = p.cards.filter((c) => !(cause && c.id === p.causeHome));
    const flows = quietOnes.length ? h('div.k-list', null, quietOnes.map(function (c) {
      const isFlow = c.kind === 'flow', n = c.node;
      return Kit.row({ mark: Kit.tile(isFlow ? 's-flow' : 'files'), title: c.name, sub: isFlow ? n.has : fmt.plural(c.rows.length, 'file'),
        end: [isFlow && n.state !== 'fine' && n.state ? Kit.state.thing(n, { bare: true, size: 'sm', now: n.tone === 'bad' }) : null,
          c.flow && c.flow.strip ? h('span.pl-ph-strip', { 'aria-hidden': 'true' }, strip(c.flow.strip)) : null],
        chevron: isFlow && !!n.enter, onClick: isFlow ? () => (n.enter ? goLevel(n.enter) : openPanel(subjectOf(c.id))) : null });
    })) : null;
    const quietPills = p.pills.filter((pl) => p.spine.indexOf(pl) < 0);
    const steps = quietPills.length ? h('div.pl-ph-pills', null, quietPills.map((pl) => node(pl.id, h('div.pl-sp-pill', { 'data-id': pl.id },
      hit(pl.id, 'pill', [ico('s-step', 14), h('span.pl-name', null, pl.name)], { 'aria-haspopup': 'menu' }))))) : null;

    // Decide stays in reach while the day waits
    const rec = m.day.recommended;
    it.pinned = m.waiting && m.day.decidable !== false ? h('div.pl-ph-foot', null,
      rec ? Kit.will('Recommended:', rec.label) : null,
      Kit.button('Decide', { kind: 'primary', act: 'decide', onClick: decide })) : null;

    it.el.setAttribute('data-mode', m.mode);
    flag(it.el, 'data-live', m.live);
    flag(it.el, 'data-held', !!m.hold);
    App.put(it.el, it.head, it.rail,
      spine.length ? h('ol.pl-spine', { 'aria-label': 'The hold' }, spine) : null,
      others,
      flows ? h('section.pl-ph-sec', null, Kit.head(m.level === 'top' ? 'Flows it reads' : 'Files and flows', { size: 'sm' }), flows) : null,
      steps ? h('section.pl-ph-sec', null, Kit.head('Steps', { size: 'sm' }), steps) : null,
      it.replayHost, it.pinned);
    drawRail(m);
    mark(itemFor(p, it.sel));
  }

  function wirePhone(el) {
    el.addEventListener('click', function (e) {
      if (!it || it.wide) return;
      const t = e.target.closest('[data-act]');
      if (!t) return;
      const act = t.getAttribute('data-act'), id = t.getAttribute('data-node');
      if (act === 'node' && it.items[id]) press(id, it.items[id]);
      else if (act === 'stop-mark' && it.plan.stop) openPanel({ kind: 'file', id: it.plan.stop.file, date: it.m.date, tab: 'checks' });
    });
  }

  // ================================================================================================ the view ====

  /** Draw the view for what it was asked: a new day or level arrives, anything else is drawn where it stands. */
  function draw(first) {
    const m = it.m = read(it.params);
    const key = m.level + '|' + m.date;
    // the day was decided while it was on screen: the canvas stays where the person was looking, the path now in ink
    if (key === it.key && m.hold && !it.params.mode && it.modeWas && it.modeWas !== m.mode) m.mode = it.modeWas;
    const came = key !== it.key, turned = !came && it.modeWas !== m.mode;
    if (came || turned) { it.open = {}; it.full = {}; it.touched = false; endReplay(true); }
    if (came) it.sel = it.params.focus || (m.hold ? m.hold.file : m.day.cause ? m.day.cause.id : null);
    it.key = key;
    it.modeWas = m.mode;
    drawBar(m);
    if (it.wide) drawCanvas(m, { came: came, turned: turned, first: !!first });
    else { endReplay(true); drawPhone(m); }
    flag(it.el, 'data-panel', panelOpen());
    tellFoot();
    if (came) arrive(m);
  }

  /** Open on the cause: where the day waits, its panel opens with the view, as one step of Back. */
  function arrive(m) {
    const p = it.plan, asked = it.params;
    if (!it.wide || !m.day.cause || m.day.outcome !== 'waiting' || asked.focus || panelOpen() || !p.cardOf[p.causeHome]) return;
    const subject = m.day.cause.subject;
    if (!subject || !App.panel(subject.kind)) return;
    later(function () {
      const r = App.route();
      if (!it || r.view !== 'pipeline' || r.panel || r.sheet || JSON.stringify(r.params) !== JSON.stringify(asked)) return;
      App.go('pipeline', asked, { replace: true, panel: subject });
    });
  }

  /** The frame for the size of window: a canvas with floating parts, or a column for a phone. */
  function build() {
    const el = it.el;
    it.lay = null; it.items = null; it.railEl = null; it.replayBar = null; it.footTall = -1; it.pinned = null;
    if (it.wide) {
      it.stage = h('div.pl-stage', { role: 'group', 'aria-label': 'The pipeline' });
      it.world = h('div.pl-world');
      it.stage.appendChild(it.world);
      it.head = h('header.pl-head.k-float');
      it.replayHost = h('div.pl-replay-host');
      App.put(el, it.stage, it.head, it.replayHost, buildFoot());
      wireStage();
      if (window.ResizeObserver) {
        it.sizes = new window.ResizeObserver(function () { if (!it) return; tellFoot(); if (!it.touched && !it.replay) fit(false); });
        [it.stage, it.foot, it.head].forEach((x) => it.sizes.observe(x));
      }
    } else {
      it.stage = it.world = it.foot = it.zoom = it.zoomSaid = it.edges = null;
      App.put(el);
    }
  }

  function onKey(e) {
    if (!it || e.defaultPrevented || e.key !== 'Escape' || !it.replay) return;
    e.preventDefault();
    endReplay();
  }
  /** A font has arrived: names are as wide as they will be, so everything is measured and placed again. */
  function onFonts() {
    if (!it || !it.wide || !it.lay || it.replay) return;
    clearTimeout(it.fontTimer);
    it.fontTimer = setTimeout(function () { if (it && it.wide && it.lay && !it.replay) drawCanvas(it.m, { came: false, turned: false, first: true, still: true }); }, 30);
  }
  function onSize() {
    if (!it || it.wide === wide.matches) return;
    endReplay(true);
    it.wide = wide.matches;
    it.key = '';
    build();
    draw(true);
  }

  const here = () => !!it && App.route().view === 'pipeline' && !App.route().sheet;
  App.command({ id: 'pipeline.replay', title: 'Replay the day', hint: 'One step at a time', keys: 'R', when: here, run: startReplay });
  App.command({ id: 'pipeline.fit', title: 'Fit the pipeline to the window', keys: 'F', when: () => here() && it.wide, run: () => fit(true) });
  App.command({ id: 'pipeline.hold', title: 'Show the hold alone', keys: 'H', when: () => here() && !!it.m.hold, run: () => goMode('hold') });
  App.command({ id: 'pipeline.all', title: 'Show everything', keys: 'E', when: () => here() && !!it.m.hold, run: () => goMode('all') });

  App.view('pipeline', {
    title: 'Pipeline',
    icon: 'workflow',
    mount(el, params) {
      if (window.Shell) { window.Shell.viewMode('canvas'); window.Shell.panelMode('float'); }
      it = { el: h('div.pl'), params: params || {}, wide: wide.matches, key: '', modeWas: '', open: {}, full: {}, sel: null, cam: { x: 0, y: 0, z: 1 }, touched: false, entered: {}, keepOf: {}, replay: null };
      App.put(el, it.el);
      wirePhone(it.el);
      build();
      draw(true);
      // the panel: its subject is ringed here, and the canvas makes room for it while nobody has moved it
      App.on('panel', function (subject) {
        if (!it) return;
        flag(it.el, 'data-panel', !!subject);
        if (subject && subject.kind !== 'day' && it.plan) {
          const id = subject.kind === 'flow' ? 'flow:' + subject.id : subject.id, item = itemFor(it.plan, id);
          if (it.wide && it.plan.node[id] && it.plan.node[id].kind === 'output' && item !== id) { it.sel = id; redraw(); }      // it gets a card of its own
          else if (item && item !== it.sel && !(item === '_stop' || it.sel === '_stop')) select(item);
        }
        if (it.wide && !it.touched) later(() => { if (it) fit(true); });
      });
      App.watch('hover:flow', function (id) {
        if (!it || !it.plan || !it.wide || id === it.saidFlow) return;
        it.plan.cards.forEach((c) => flag(c.el, 'data-lit', c.kind === 'flow' && !!id && c.node.flow === id));
      });
      App.watch('hover:day', function (d) { if (it && it.railEl && typeof d !== 'object') it.railEl.focus(d || null); });
      document.addEventListener('keydown', onKey);
      wide.addEventListener('change', onSize);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(onFonts);
        if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', onFonts);
      }
    },
    update(params) {
      if (!it) return;
      it.params = params || {};
      draw(false);
    },
    unmount() {
      if (!it) return;
      endReplay(true);
      clearTimeout(it.pointTimer);
      clearTimeout(it.glideTimer);
      if (it.sizes) it.sizes.disconnect();
      (it.cards || []).forEach((c) => c.off());
      document.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onSize);
      clearTimeout(it.fontTimer);
      if (document.fonts && document.fonts.removeEventListener) document.fonts.removeEventListener('loadingdone', onFonts);
      App.set('hover:flow', null);
      it = null;
    },
  });
})();
