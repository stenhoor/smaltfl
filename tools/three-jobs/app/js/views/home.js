/*
 * views/home.js: the landing page, App.view('overview') (BUILD.md section 3; DIRECTION.md sections 2 and 3).
 * Its styles are css/home.css (prefix .ov-). Every number, name and sentence of fact is State's.
 *
 * What it draws, top to bottom:
 *   the headline     State.verdict(): its lead and detail as two tones, what readers see, Decide with what it will do
 *   the hold         beside it, in small: the cause against its usual, a connector, the outputs as squares
 *                    (on a quiet day: today's files as ticks, and the outputs)
 *   the month        its name with previous and next, Calendar | Timeline, and three columns, each under its figure:
 *                      the calendar (or the timeline)   "21 of 27 went out on their own"
 *                      the notes, or a day's story      "6 needed a decision · 1 waits"
 *                      the score                        "93.6 of 100", its line, the checks
 *
 * How it is called: App.go('overview', { ym, day, mode }). `ym` is the month on show (today's where left out), `day`
 * a selected day (its story takes the notes' place), `mode` 'calendar' (default) or 'timeline'. The view changes its
 * own params in place (replace), so the back button leaves the page rather than walking through days looked at.
 *
 * What it meets the others by (and checks is there before it calls): views pipeline and outputs; panels file, output
 * and day; sheets decide and compare; the page's own state hover:day, hover:file and hover:flow.
 *
 * Hooks for the walkthroughs (data-act):
 *   decide          the one filled button: the decision sheet of the day that waits
 *   see-why         the link beside it: Pipeline on that day
 *   hold-cause      the cause's card: its panel          hold-outputs    the outputs' card: Outputs on that day
 *   hold-files      on a quiet day, today's files' card in the cause's place: Pipeline on that day
 *   month-prev      the month before                     month-next      the month after
 *   mode-calendar   the month as a calendar              mode-timeline   the month as files by days
 *   day             a day, in either mode, with data-day="YYYY-MM-DD": tells its story in place
 *   note            a note beside the calendar, with data-day (its first day): the same
 *   story-back      back to the notes (Esc)              story-prev, story-next   the day before or after that needed someone
 *   story-open-day  Pipeline on the day told             story-compare   the two versions of a file sent again
 *   story-decide    the decision sheet, from a story     score           the score's name: Outputs on the day it is from
 *   month-before    the month before's name, where a young month shows that month under its own (its days are
 *                   data-act="day" too, and its notes stand level with its weeks)
 *   flow-row        a flow's row of the timeline, with data-flow: opens it to its files
 *   file-row        a file's row of the timeline, with data-file: its panel
 */
(function (root) {
  'use strict';

  const App = root.App, State = root.State, Kit = root.Kit, Charts = root.Charts;
  if (!App || !State || !Kit || !Charts) return;
  const h = App.h, fmt = App.fmt, date = App.date;
  const doc = root.document;

  // What is on the page now. p: the params read; at: the parts other functions reach for; open: the timeline's open flows.
  const view = { host: null, root: null, p: { ym: null, day: null, mode: 'calendar' }, at: {}, open: null, line: null, lineOf: null, watch: null };

  // ------------------------------------------------------------------------------------------- going elsewhere ----
  // By the names of BUILD.md section 3, and only where the other piece is there: a missing one is no error.

  const go = (name, params) => { if (App.view(name)) App.go(name, params || {}); };
  const openPanel = (subject) => { if (subject && App.panel(subject.kind)) App.openPanel(subject); };
  const openSheet = (name, params) => { if (App.sheet(name)) App.openSheet(name, params || {}); };
  const titleOf = (name, fallback) => { const v = ((root.Shell && root.Shell.views) || []).find((x) => x.name === name); return (v && v.title) || fallback; };

  /** The page's own params, as they are: the month on show, a day selected, the month as a calendar or a timeline. */
  function read(params) {
    params = params || {};
    const months = State.months().map((m) => m.month);
    const day = /^\d{4}-\d\d-\d\d$/.test(params.day || '') && months.indexOf(date.month(params.day)) >= 0 ? params.day : null;
    const ym = day ? date.month(day) : months.indexOf(params.ym) >= 0 ? params.ym : State.today().month;
    return { ym, day, mode: params.mode === 'timeline' ? 'timeline' : 'calendar' };
  }
  /** Show the same page otherwise: another month, a day, the other mode. In place, so Back leaves the page. */
  function show(change) {
    const p = Object.assign({}, view.p, change), params = {};
    if (p.ym && p.ym !== State.today().month) params.ym = p.ym;
    if (p.day) params.day = p.day;
    if (p.mode === 'timeline') params.mode = 'timeline';
    App.go('overview', params, { replace: true });
  }

  // ------------------------------------------------------------------------------------------- days, in words ----

  const NEEDED = { unusual: 1, decided: 1, waiting: 1, kept: 1, unjudged: 1, failed: 1 };
  /** A day that needed someone: it is raised on the calendar. */
  const needed = (day) => !!NEEDED[day.outcome];
  const arrived = (day) => !day.toCome && day.outcome !== 'toCome' && day.outcome !== 'notArrived';
  /** The tone a day's glyph takes: rose only while it waits, amber for unusual, ink for what was decided. */
  const toneOf = (day) => (day.tone === 'bad' ? 'bad' : day.outcome === 'unusual' ? 'warn' : 'ink');
  const dom = (d) => String(+d.slice(8));
  const sentence = (text) => (text ? (/[.!?]$/.test(text) ? text : text + '.') : '');
  const firstWord = (text) => String(text || '').split(/[:\s]/)[0];
  /** A sentence for the headline, with what belongs together kept on one line: a day's name, a hyphened identifier. */
  function whole(text) {
    return text.split(/([A-Z][a-z]{2} [A-Z][a-z]{2} \d{1,2}|[A-Za-z0-9_]+(?:-[A-Za-z0-9_]+)+)/).map((part, i) => (i % 2 ? h('span.ov-keep', null, part) : part));
  }

  /** A day's glyph, alone: its word is in the cell's name, its hover card and its note. */
  function glyph(day, size) {
    const g = Kit.icon((root.icon.state && root.icon.state[day.outcome]) || 'circle', { size: size || 14, cls: 'ov-glyph' });
    g.setAttribute('data-tone', toneOf(day));
    return g;
  }
  /** What a screen reader hears of a day's cell. */
  function nameOfDay(day) {
    const parts = [day.label + (day.isToday ? ', today' : ''), day.word + (day.mark && day.mark !== day.word ? ', ' + day.mark.toLowerCase() : '')];
    if (day.cause) parts.push(day.cause.human);
    day.events.forEach((e) => parts.push(e.name));
    day.changes.filter((c) => c.role === 'from').forEach((c) => parts.push(c.said));
    return parts.join('. ');
  }

  // =================================================================================================== the top ====

  /** The headline's block: the verdict in two tones, what readers see, the one button with what it will do. */
  function say(v, day) {
    const head = Kit.headline(whole(sentence(v.lead)), v.detail ? whole(sentence(v.detail)) : null);
    head.classList.add('ov-headline');
    head.id = 'ov-headline';

    const lead = h('p.t-lead.ov-lead', null, h('span', null, v.readersSaid));
    const more = (el) => App.add(lead, h('span.ov-sep', { 'aria-hidden': 'true' }), el);
    if (v.waits) more(Kit.waits(v.waits.n, ((day.waited && day.waited.outputs) || []).map((o) => o.name), { text: v.waits.said.replace(/^[\d,]+\s*/, '') }));
    if (v.waits && !v.day.isToday) more(h('span.ov-fact', null, Kit.icon('clock', { size: 14 }), v.waits.waited));
    if (v.decided && !v.paused) {
      const by = h('span.ov-fact', { tabindex: '0' }, Kit.avatar(v.decided.by.name, { size: 'sm' }), h('span', null, v.decided.by.name), h('span.num', null, 'decided ' + fmt.time(v.decided.at)));
      if (v.decided.why) Kit.tip(by, v.decided.why);
      more(by);
    }
    // what was going on that day, said where the eye already is
    const going = (v.going || []).map(function (e) {
      const el = h('p.ov-going', { tabindex: '0' }, h('i.ov-mk-ev'), h('span', null, e.name));
      if (e.note) Kit.tip(el, e.note);
      return el;
    });

    const acts = [];
    if (v.action) {
      acts.push(Kit.button(v.action.label, { kind: 'primary', keys: 'D', act: 'decide', onClick: () => openSheet(v.action.sheet, v.action.params) }));
      if (day.recommended) acts.push(Kit.will('Recommended:', day.recommended.label));
    }
    if (v.cause) acts.push(Kit.link('See why', { arrow: true, act: 'see-why', onClick: () => go('pipeline', { date: v.day.d }) }));

    return h('div.ov-say', null, head, lead, going,
      v.note ? h('p.ov-note-line', null, Kit.icon('info', { size: 14 }), v.note) : null,
      acts.length ? h('div.ov-acts', null, acts) : null);
  }

  /** Whether the page has a phone's room: one column, a month of numerals and marks, the hold as one card. */
  const narrow = () => !!view.root && view.root.clientWidth > 0 && view.root.clientWidth < 560;

  /** What a card of the hold holds: a type mark, a name, something at its end, and its picture. */
  const cardInside = (o) => h('span.ov-card-in', null,
    h('span.ov-card-h', null, Kit.tile(o.icon), h('b', null, o.name), o.end || null, Kit.icon('chevron-right', { size: 14, cls: 'ov-card-go' })),
    o.note || null,
    o.picture ? h('span.ov-card-pic', null, o.picture) : null);
  /** A card of the hold. A button: it opens what it shows. */
  const card = (o) => h('button.k-card.k-card-flush.ov-card', { type: 'button', 'data-act': o.act, 'aria-label': o.label, onclick: o.go }, cardInside(o));
  /** The same, as one part of a phone's single card. */
  const part = (o) => h('button.ov-part', { type: 'button', 'data-act': o.act, 'aria-label': o.label, onclick: o.go }, cardInside(o));

  /**
   * What a table's day looked like: the share that moved against its usual band, on a scale from 0 (the engine's own
   * numbers for the finding); where it said no share, its days of the month as a strip, captioned with what a mark is.
   */
  function outputPicture(output, day, small) {
    const found = (output.found || []).map((f) => f.numbers && f.numbers.cause).find((n) => n && n.scale === 'share' && typeof n.value === 'number' && n.usual);
    if (found) {
      const name = (found.values || []).join(' · ');
      return Charts.range({ value: found.value, low: found.usual[0], high: found.usual[1], labels: { value: (name ? name + ' ' : '') + fmt.pct(found.value) } },
        { tone: toneOf(day), height: small ? 48 : 56 });
    }
    if (!output.strip) return null;
    const strip = Charts.strip(output.strip, { height: small ? 20 : 24, today: day.d, labels: true });
    return small ? strip : h('span.ov-card-strip', null, strip, h('span.ov-card-cap', null, 'A mark a day of ' + fmt.monthName(date.month(day.d))));
  }

  /** The cause: a file against its usual (or its mix), a table by the share that moved, a step by its month. */
  function causeOf(v) {
    const c = v.cause, d = v.day.d;
    const file = c.file ? State.file(c.file, d) : null;
    const output = !file && c.kind === 'output' ? State.output(c.id, d) : null;
    const day = State.day(d), picture = file ? Charts.picture(file, { size: 'card', max: 2 }) : output ? outputPicture(output, day) : null;
    // a file sent again that waits for a decision: what waits now is that version, said over the picture of what held
    const sent = day.waitsFor === 'sent' ? (day.versions || []).filter((x) => x.is === 'sent' && !x.published).pop() : null;
    const note = sent ? h('span.ov-card-note', null, Kit.icon('rotate-cw', { size: 12 }), h('span.num', null, 'Sent again ' + fmt.wd(date.of(sent.at)) + ', ' + fmt.time(sent.at)),
      Kit.state('waiting', { thing: true, size: 'sm', now: day.tone === 'bad', wash: false })) : null;
    return { act: 'hold-cause', note, icon: file ? 's-file' : c.kind === 'step' ? 's-step' : 's-output', name: c.name, picture,
      label: c.human + (sent ? '. Sent again ' + sent.when + ': ' + sent.went : '') + '. Open ' + c.name, go: () => openPanel(c.subject) };
  }

  /** The outputs: every table a square, at its own place. */
  function outputsOf(d, waits) {
    const o = State.outputs(d);
    const end = o.waiting ? Kit.state('waiting', { thing: true, size: 'sm', word: fmt.n(o.waiting), now: waits })
      : o.kept ? Kit.state('kept', { size: 'sm', word: fmt.n(o.kept) })
      : o.published ? h('span.ov-card-n.num', null, fmt.n(o.published)) : null;
    return { act: 'hold-outputs', icon: 's-output', name: titleOf('outputs', 'Outputs'), end, picture: Charts.squares(o),
      label: (o.waiting ? fmt.n(o.waiting) + ' of ' + fmt.plural(o.of, 'output') + ' wait' : fmt.n(o.published) + ' of ' + fmt.plural(o.of, 'output') + ' published') + '. Open the outputs',
      go: () => go('outputs', { date: d }) };
  }

  /** Today's files, a tick each: the quiet day's first card. */
  function filesOf(day) {
    const n = day.ticks.length;
    return { act: 'hold-files', icon: 's-file', name: 'Files',
      end: n ? h('span.ov-card-n.num', null, fmt.n(n)) : Kit.state('notArrived', { size: 'sm' }),
      picture: n ? Charts.ticks(day.ticks, { height: 20, width: 188 }) : null,
      label: n ? fmt.plural(n, 'file') + ' arrived. Open the pipeline' : 'No file has arrived. Open the pipeline', go: () => go('pipeline', { date: day.d }) };
  }

  /** The hold in small: what stopped the day, joined to what waits. On a quiet day, the files and the outputs. */
  function hold(v, day) {
    const waits = !!v.paused && !!v.waits;
    const first = v.cause ? causeOf(v) : filesOf(day), second = outputsOf(v.day.d, waits);
    const name = v.cause ? 'What held the day, and what waited on it' : 'Today’s files and outputs';
    if (narrow()) return h('div.k-card.k-card-flush.ov-hold1', { role: 'group', 'aria-label': name }, part(first), part(second));
    const tone = waits ? 'bad' : v.cause && day.outcome !== 'unusual' ? 'ink' : null;
    const link = h('span.ov-link', { 'data-tone': tone, role: tone ? 'img' : null, 'aria-hidden': tone ? null : 'true' }, tone ? h('i.ov-stop') : null);
    if (tone) {
      const file = v.cause.file ? State.file(v.cause.file, v.day.d) : null;
      const held = file ? file.checks.filter((k) => k.state === 'held') : [];
      const said = held.length ? 'Its check: ' + held.map((k) => k.plain).join('; ') : v.cause.said;
      link.setAttribute('aria-label', said);
      link.tabIndex = 0;
      Kit.tip(link, said);
    }
    return h('div.ov-hold', { role: 'group', 'aria-label': name, 'data-quiet': !v.cause }, card(first), link, card(second));
  }

  function hero() {
    const v = view.v, day = State.day(v.day.d);
    return h('section.ov-hero', { 'aria-labelledby': 'ov-headline', 'data-tone': v.paused ? 'bad' : null }, say(v, day), hold(v, day));
  }

  // ================================================================================================= the month ====

  /** The month's head: its name with the month before and after, and the two ways to see it. */
  function monthHead(month) {
    const months = State.months(), i = months.findIndex((m) => m.month === month.month);
    const before = months[i - 1] || null, after = months[i + 1] || null;
    const step = (to, icon, act, keys) => Kit.button(to ? to.name : icon === 'chevron-left' ? 'No earlier month' : 'No later month',
      { kind: 'ghost', sm: true, iconOnly: true, icon, act, keys, disabled: !to, onClick: () => to && show({ ym: to.month, day: null }) });
    const seg = Kit.segmented({ label: 'The month as', size: 'sm', value: view.p.mode,
      options: [{ id: 'calendar', label: narrow() ? null : 'Calendar', title: 'Calendar', icon: 'calendar-days' }, { id: 'timeline', label: narrow() ? null : 'Timeline', title: 'Timeline', icon: 'rows-3' }],
      onChange: (mode) => show({ mode }) });
    seg.querySelectorAll('[data-seg]').forEach((b) => b.setAttribute('data-act', 'mode-' + b.dataset.seg));
    view.at.seg = seg;
    return h('header.ov-mhead', null,
      h('h2.ov-mname', { id: 'ov-month' }, month.name),
      h('div.ov-mnav', { role: 'group', 'aria-label': 'Month' }, step(before, 'chevron-left', 'month-prev', 'PageUp'), step(after, 'chevron-right', 'month-next', 'PageDown')),
      h('span.spacer'), seg);
  }

  /** A figure with its words under it: one of the month's three, each at the head of its own column. */
  function figure(value, unit, label, more) {
    return h('div.ov-fig', null,
      h('div.ov-fig-n', null, h('b.t-fig.num', null, value), unit ? h('span.num', null, unit) : null),
      h('div.ov-fig-l', null, typeof label === 'string' ? h('span', null, label) : label, more || null));
  }

  // ------------------------------------------------------------------------------------------------ calendar ----

  /** Where a day sits: weeks from Monday, the month's first day after `lead` empty cells. */
  const placeOf = (month, i) => ({ col: (month.lead + i) % 7, row: Math.floor((month.lead + i) / 7) });
  const rowsOf = (month) => Math.ceil((month.lead + month.days.length) / 7);
  /** The last week that has a day of its own: the rows after it are all still to come. */
  function lastLiveRow(month) {
    let last = -1;
    month.days.forEach((day, i) => { if (arrived(day) || day.isToday) last = placeOf(month, i).row; });
    return last < 0 ? rowsOf(month) - 1 : last;
  }
  /** A month still young: two whole weeks or more are yet to come. The days so far keep their size; the rest is small. */
  const isYoung = (month) => rowsOf(month) - 1 - lastLiveRow(month) >= 2;

  /** One day of the calendar. An ordinary day is its numeral and its files as ticks; one that needed someone is raised. */
  function cell(month, day, i, small) {
    const at = placeOf(month, i), here = arrived(day);
    const flagged = day.changes.some((c) => c.role === 'from');
    const ticks = here && day.ticks.length ? Charts.ticks(day.ticks, small ? { height: 8 } : undefined) : null;
    if (ticks) view.at.ticks.push(ticks);
    return h('button.ov-day', {
      type: 'button', tabindex: '-1', 'data-act': 'day', 'data-day': day.d, 'data-out': day.outcome, 'data-row': at.row,
      'data-raised': needed(day), 'data-today': !!day.isToday, 'data-tone': day.tone === 'bad' ? 'bad' : null, 'data-later': !here,
      'aria-label': nameOfDay(day), 'aria-pressed': here ? String(view.p.day === day.d) : null, 'aria-disabled': here ? null : 'true',
      style: { gridColumn: at.col + 1, gridRow: at.row + 1 },
    },
      h('span.ov-day-top', null, h('span.ov-day-n.num', null, day.dom), flagged ? Kit.icon('flag', { size: 12, cls: 'ov-day-flag' }) : null),
      needed(day) ? glyph(day) : null,
      day.isToday ? h('span.ov-day-now', null, 'Today') : null,
      ticks ? h('span.ov-day-ticks', null, ticks) : null);
  }

  /** What was going on, as a thin bar along the top of the days it covers (a bar a week it runs through). */
  function eventBars(month) {
    const runs = [];
    month.days.forEach((day, i) => day.events.forEach((e) => {
      const at = placeOf(month, i), last = runs[runs.length - 1];
      if (last && last.id === e.id && last.row === at.row && last.col + last.span === at.col) last.span += 1;
      else runs.push({ id: e.id, row: at.row, col: at.col, span: 1 });
    }));
    return runs.map((r) => h('i.ov-ev', { 'aria-hidden': 'true', style: { gridRow: r.row + 1, gridColumn: (r.col + 1) + ' / span ' + r.span } }));
  }

  /** The month's first figure: the days that went out on their own. Pointed at, it tells the month in full. */
  function sumOf(month) {
    const k = State.kpis(month.month)[0];
    const sum = figure(k.said, null, k.label);
    sum.classList.add('ov-sum');
    sum.tabIndex = 0;
    Kit.hovercard(sum, () => [h('div.k-hc-top', null, h('span', null, month.name)), h('div.k-hc-text', null, month.headline), month.against ? h('div.k-hc-text', null, month.against) : null],
      { placement: 'bottom-start', width: 296 });
    return sum;
  }

  /** The month as a calendar: weeks from Monday, the month's sentence in the empty cells before the 1st. */
  function calendar(month) {
    const rows = rowsOf(month), live = lastLiveRow(month), young = isYoung(month);
    const sum = sumOf(month);
    const inGrid = month.lead >= 3 && !narrow();
    if (inGrid) sum.style.gridColumn = '1 / span ' + month.lead;
    view.at.ticks = [];

    const grid = h('div.ov-grid', { role: 'group', 'aria-labelledby': 'ov-month', 'data-young': young });
    const tracks = [];
    for (let r = 0; r < rows; r++) tracks.push(r > live ? 'var(--ov-row-small)' : 'var(--ov-row)');           // a week wholly to come is a short row
    grid.style.gridTemplateRows = tracks.join(' ');
    if (inGrid) grid.append(sum);
    fill(grid, month, inGrid ? 7 : 0, false);

    wireDays(grid);
    view.at.grid = grid;
    const dow = h('div.ov-dow', { 'aria-hidden': 'true' }, ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((w) => h('span', null, w)));
    return h('div.ov-cal', null, inGrid ? null : sum, dow, grid, young ? monthBefore(month) : null);
  }

  /** A grid's days, the empty cells that keep the hairline between weeks whole, and what was going on. */
  function fill(grid, month, from, small) {
    const rows = rowsOf(month);
    for (let n = from; n < rows * 7; n++) {
      const i = n - month.lead;
      if (i >= 0 && i < month.days.length) continue;
      grid.append(h('i.ov-blank', { 'aria-hidden': 'true', 'data-row': Math.floor(n / 7), style: { gridColumn: (n % 7) + 1, gridRow: Math.floor(n / 7) + 1 } }));
    }
    month.days.forEach((day, i) => grid.append(cell(month, day, i, small)));
    eventBars(month).forEach((bar) => grid.append(bar));
  }

  /** The month before, under a month still young: its name and sentence, then its weeks as a smaller calendar of the
   *  same seven columns (the same cells, a row lower), its notes level with its weeks beside it. */
  function monthBefore(month) {
    const before = State.months().find((m) => m.month === month.before.month);
    if (!before) return null;
    const m = State.month(before.month);
    const grid = h('div.ov-grid.ov-bgrid', { role: 'group', 'aria-label': before.name });
    grid.style.gridTemplateRows = 'repeat(' + rowsOf(m) + ', var(--ov-row-before))';
    fill(grid, m, 0, true);
    wireDays(grid);
    view.at.bgrid = grid;
    view.at.before = m;
    const head = h('button.ov-before-h', { type: 'button', 'data-act': 'month-before', 'aria-label': before.name + ': ' + before.card.said + '. Open it', onclick: () => show({ ym: before.month, day: null }) },
      h('b', null, before.name), h('span', null, before.card.said), Kit.icon('chevron-right', { size: 14, cls: 'ov-card-go' }));
    return h('div.ov-before', null, head, grid);
  }

  // --------------------------------------------------------------------------------- pointing, keys, a press ----

  /** One tab stop for all the days: the selected day, else today, else the last day that has arrived. */
  function restStop(host) {
    const cells = Array.from(host.querySelectorAll('.ov-day, .ov-tl-day'));
    const stop = cells.find((c) => c.dataset.day === view.p.day) || cells.find((c) => c.hasAttribute('data-today')) || cells.filter((c) => !c.hasAttribute('data-later')).pop() || cells[0];
    cells.forEach((c) => { c.tabIndex = c === stop ? 0 : -1; });
  }
  function focusDay(d) {
    const host = view.at.grid;
    const to = host && host.querySelector('[data-day="' + d + '"]');
    if (!to) return false;
    host.querySelectorAll('[data-day][tabindex="0"]').forEach((c) => { c.tabIndex = -1; });
    to.tabIndex = 0;
    to.focus();
    return true;
  }
  const focusedDay = () => { const a = doc.activeElement; return a && view.root && view.root.contains(a) && a.dataset && a.dataset.day && a.matches('.ov-day, .ov-tl-day') ? a.dataset.day : null; };

  /** A step to the month before or after, the keyboard keeping its day of the month where the other month has it. */
  function stepMonth(by, from) {
    const months = State.months(), i = months.findIndex((m) => m.month === view.p.ym), to = months[i + by];
    if (!to) return;
    const n = date.days(to.month).length;
    view.refocus = from ? to.month + '-' + ('0' + Math.min(+from.slice(8), n)).slice(-2) : null;
    show({ ym: to.month, day: null });
  }

  /** Pointing at a day, the arrow keys, and a press: the same for the calendar's cells and the timeline's. */
  function wireDays(host) {
    const dayAt = (target) => { const c = target && target.closest ? target.closest('[data-day]') : null; return c && host.contains(c) ? c : null; };
    host.addEventListener('pointerover', (e) => { const c = dayAt(e.target); if (e.pointerType !== 'touch') App.set('hover:day', c ? c.dataset.day : null); });
    host.addEventListener('pointerleave', () => App.set('hover:day', null));
    host.addEventListener('focusin', (e) => { const c = dayAt(e.target); if (c) App.set('hover:day', c.dataset.day); });
    host.addEventListener('focusout', (e) => { if (!host.contains(e.relatedTarget)) App.set('hover:day', null); });
    host.addEventListener('click', (e) => { const c = dayAt(e.target); if (c && c.getAttribute('aria-disabled') !== 'true') select(c.dataset.day); });
    host.addEventListener('keydown', function (e) {
      const c = dayAt(e.target);
      if (!c) return;
      const d = c.dataset.day, monday = (date.dow(d) + 6) % 7, wide = host.classList.contains('ov-tl');
      const to = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: wide ? 0 : -7, ArrowDown: wide ? 0 : 7, Home: -monday, End: 6 - monday }[e.key];
      if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); stepMonth(e.key === 'PageUp' ? -1 : 1, d); return; }
      if (to === undefined || to === 0) return;
      e.preventDefault();
      const all = date.days(view.p.ym), want = date.add(d, to);
      focusDay(want < all[0] ? all[0] : want > all[all.length - 1] ? all[all.length - 1] : want);
    });
    Kit.hovercard(host, dayCard, { within: '[data-day]', placement: 'top', width: 296 });
  }

  /** A press on a day: its story, in place. On a phone it goes to the day's panel where there is one. */
  function select(d) {
    const day = State.day(d);                                              // the month on show, or the month before beside it
    if (!day || !arrived(day)) return;
    if (narrow() && App.panel('day')) { App.openPanel({ kind: 'day', id: d, date: d }); return; }
    show({ day: view.p.day === d ? null : d });
  }

  // ------------------------------------------------------------------------------------------- a day's card ----

  /** The picture that says what was wrong on a day: the cause against its usual, or its mix; a table by its month. */
  function pictureOf(day, size) {
    const c = day.cause;
    if (!c) return null;
    if (c.file) { const file = State.file(c.file, day.d); return file ? Charts.picture(file, { size: size || 'card', max: 2 }) : null; }
    if (c.kind === 'output') { const o = State.output(c.id, day.d); return o ? outputPicture(o, day, true) : null; }
    return null;
  }
  const marksOf = (day) => day.events.map((e) => h('div.ov-hc-mark', null, h('i.ov-mk-ev'), h('span', null, e.name)))
    .concat(day.changes.filter((c) => c.role === 'from').map((c) => h('div.ov-hc-mark', null, Kit.icon('flag', { size: 12 }), h('span', null, c.said))));

  /** A day's hover card: a small story, the picture first. An ordinary day says that it went out, with what and how. */
  function dayCard(el, anchor) {
    const d = anchor.dataset.day, day = State.day(d);
    if (!day || (d === view.p.day && anchor.matches('.ov-day, .ov-tl-day'))) return null;     // the day told beside needs no card
    const top = h('div.k-hc-top', null, h('span', null, day.label), Kit.state.day(day, { size: 'sm', now: day.tone === 'bad' }));
    if (!arrived(day)) {
      const marks = marksOf(day);
      return marks.length ? [top, h('div.ov-hc-marks', null, marks)] : null;
    }
    const go = h('span.ov-hc-go', null, 'Its story', Kit.keys('Enter'));
    if (!needed(day)) {
      const o = State.outputs(d);
      return [top, h('div.k-hc-pic', null, Charts.ticks(day.ticks, { height: 20, width: 264 })), h('div.k-hc-text', null, day.said),
        Kit.defs([['Files', fmt.n(day.ticks.length)], [titleOf('outputs', 'Outputs'), fmt.n(o.published) + ' of ' + fmt.n(o.of)],
          day.score && day.score.value !== null && day.score.value !== undefined ? ['Score', fmt.n1(day.score.value) + (day.score.change ? '  ' + day.score.change : '')] : null]),
        marksOf(day).length ? h('div.ov-hc-marks', null, marksOf(day)) : null,
        h('div.k-hc-foot', null, go)];
    }
    const picture = pictureOf(day), done = day.done;
    return [top,
      picture ? h('div.k-hc-pic', null, picture) : null,
      day.cause ? h('div.k-hc-title', null, day.cause.human) : null,
      h('div.k-hc-text', null, day.said),
      marksOf(day).length ? h('div.ov-hc-marks', null, marksOf(day)) : null,
      h('div.k-hc-foot', null,
        done && done.by ? [Kit.avatar(done.by.name, { size: 'sm' }), h('b', null, done.by.name), done.after ? h('span', null, 'held ' + done.after) : null]
          : day.since && day.tone === 'bad' ? [Kit.icon('clock', { size: 12 }), h('span', null, 'Waiting ' + fmt.span(date.minutes(day.since, State.now())))] : null,
        go)];
  }

  // ------------------------------------------------------------------------------------------------- notes ----

  /**
   * The notes beside the calendar: one a cause. A day that did not go out on its own (days in a row with one cause are
   * one note), what was going on, and a rule change on the day it takes effect. Each knows its days and its week.
   * What was going on, or a change, about the very file of a day's own note is a mark on that note, not a note more.
   */
  function notesOf(month) {
    const at = {};
    month.days.forEach((day, i) => { at[day.d] = { day, row: placeOf(month, i).row }; });
    const notes = [];
    let last = null;
    month.notes.forEach(function (n) {
      const day = at[n.d].day;
      if (last && last.what === n.what && date.diff(last.days[last.days.length - 1], n.d) === 1) {
        last.days.push(n.d); last.day = day;
        if (n.mark && n.mark !== last.words[last.words.length - 1]) last.words.push(n.mark);
        last.word = wordsSaid(last.words);
        return;
      }
      last = { kind: 'day', days: [n.d], what: n.what, name: day.cause ? day.cause.name : n.what, word: n.mark, words: n.mark ? [n.mark] : [], day, file: day.cause && day.cause.file, marks: [], order: 1 };
      notes.push(last);
    });
    const own = (about, days) => notes.find((n) => n.kind === 'day' && n.file && about.indexOf(n.file) >= 0 && days.some((d) => n.days.indexOf(d) >= 0));
    const known = State.events(), going = {};
    month.days.forEach((day) => day.events.forEach((e) => { (going[e.id] = going[e.id] || { e, days: [] }).days.push(day.d); }));
    Object.keys(going).forEach(function (id) {
      const g = going[id], about = (known.find((x) => x.id === id) || {}).about || [], note = own(about, g.days);
      if (note) note.marks.push({ kind: 'event', said: g.e.name });
      else notes.push({ kind: 'event', id, days: g.days, name: g.e.name, said: g.e.name, marks: [], order: 0 });
    });
    month.days.forEach((day) => day.changes.filter((c) => c.role === 'from').forEach(function (c) {
      const about = (State.change(c.id) || {}).about || [], note = own(about, [day.d]);
      if (note) { note.marks.push({ kind: 'change', said: c.said }); return; }
      const file = about.length ? State.file(about[0]) : null;
      notes.push({ kind: 'change', id: c.id, days: [day.d], name: file ? file.name + ' rule' : titleOf('model', 'Data model'), said: c.said, marks: [], order: 2 });
    }));
    notes.forEach((n) => { n.row = at[n.days[0]].row; });
    return notes.sort((a, b) => (a.days[0] < b.days[0] ? -1 : a.days[0] > b.days[0] ? 1 : a.order - b.order));
  }

  /** Days in a row decided in different ways, said in order from each day's own word: "As is, then new level". */
  function wordsSaid(words) {
    return words.map((w, i) => (i ? lower(w) : w)).join(', then ');
  }
  const lower = (w) => w.charAt(0).toLowerCase() + w.slice(1);

  /** A note: its mark, its day, what it is about in a word, what was done. A press tells the day's story. */
  function noteRow(n) {
    const mark = n.kind === 'event' ? h('i.ov-mk-ev') : n.kind === 'change' ? Kit.icon('flag', { size: 14 }) : glyph(n.day, 14);
    const days = n.days.length > 1 ? dom(n.days[0]) + '–' + dom(n.days[n.days.length - 1]) : dom(n.days[0]);
    // rose only on the last day's word, and only while that day waits
    const words = n.words || [], all = wordsSaid(words), tail = words.length > 1 ? lower(words[words.length - 1]) : all;
    const word = n.kind !== 'day' ? null : n.day.tone !== 'bad' ? n.word : [all.slice(0, all.length - tail.length), h('span.ov-note-wait', null, tail)];
    const said = [n.what || n.said || n.name].concat(n.kind === 'day' && n.word ? [n.word] : [], n.marks.map((m) => m.said));
    const row = h('button.ov-note', { type: 'button', 'data-act': 'note', 'data-day': n.days[0], 'data-days': n.days.join(' '), 'data-kind': n.kind, 'data-id': n.id || null,
      'aria-label': (n.days.length > 1 ? fmt.day(n.days[0]) + ' to ' + fmt.day(n.days[n.days.length - 1]) : fmt.day(n.days[0])) + ': ' + said.join('. ') },
      h('span.ov-note-mark', null, mark),
      h('span.ov-note-day.num', null, h('span.ov-note-wd', null, fmt.wd(n.days[0]).split(' ')[0] + ' '), days),
      h('b.ov-note-name', null, n.name, n.marks.map(function (m) {           // what was going on, or a change, about its file
        const el = m.kind === 'event' ? h('i.ov-mk-ev.ov-note-mk') : Kit.icon('flag', { size: 12, cls: 'ov-note-mk' });
        Kit.tip(el, m.said);
        return el;
      })),
      word ? h('span.ov-note-word', null, word) : null);
    return h('li', { 'data-row': n.row }, row);
  }

  /** The days that went out with something unusual, as one quiet line: which, on demand. */
  function unusualRow(month) {
    const days = month.days.filter((day) => day.outcome === 'unusual');
    if (!days.length) return null;
    const row = h('button.ov-note.ov-note-all', { type: 'button', 'data-kind': 'unusual', 'data-days': days.map((x) => x.d).join(' ') },
      h('span.ov-note-mark', null, glyph(days[0], 14)), h('span.ov-note-day.num', null, fmt.n(days.length)), h('span.ov-note-word', null, days[0].word.toLowerCase()));
    Kit.hovercard(row, () => [h('div.k-hc-top', null, h('span', null, month.name), Kit.state('unusual', { size: 'sm', word: fmt.n(days.length) + ' ' + days[0].word.toLowerCase() })),
      h('ul.ov-hc-list', null, days.map((day) => h('li', null, h('span.num', null, fmt.wd(day.d)), h('b', null, day.cause ? day.cause.name : day.word))))], { placement: 'top', width: 232 });
    return h('li.ov-note-last', { 'data-row': 'after' }, row);
  }

  /** A note's hover card: the day's own card for a day; what was going on, or the change, in the record's words. */
  function noteCard(el, anchor) {
    const kind = anchor.dataset.kind, id = anchor.dataset.id;
    if (kind === 'day') return dayCard(el, anchor);
    if (kind === 'event') {
      const e = State.events().find((x) => x.id === id);
      return e ? [h('div.k-hc-top', null, h('span', null, fmt.day(e.from) + (e.until && e.until !== e.from ? ' to ' + fmt.day(e.until) : '')), h('span', null, e.kindSaid)),
        h('div.k-hc-title', null, e.name), e.note ? h('div.k-hc-text', null, e.note) : null,
        e.byName ? h('div.k-hc-foot', null, Kit.avatar(e.byName, { size: 'sm' }), h('b', null, e.byName), h('span', null, fmt.moment(e.recorded))) : null] : null;
    }
    if (kind === 'change') {
      const c = State.change(id);
      return c ? [h('div.k-hc-top', null, h('span', null, 'From ' + c.fromLabel), h('span', null, c.kindSaid)),
        h('div.k-hc-title', null, c.said || (c.what || []).join(' ')), c.why ? h('div.k-hc-text', null, c.why) : null,
        c.byName ? h('div.k-hc-foot', null, Kit.avatar(c.byName, { size: 'sm' }), h('b', null, c.byName), h('span', null, fmt.moment(c.recorded))) : null] : null;
    }
    return null;
  }

  /** The month before's notes, where a young month shows it: each level with its own week of the smaller calendar. */
  function notesBefore() {
    const m = view.at.before;
    if (!m) return [];
    const rows = notesOf(m).map(function (n) { const li = noteRow(n); li.dataset.row = 'b' + n.row; return li; });
    return [h('li.ov-notes-sub', { 'data-row': 'bh' }, m.name)].concat(rows);
  }

  /** The notes' column: the days that needed a decision as a figure, then a note a cause, level with its week. */
  function notes(month) {
    const k = State.kpis(month.month)[1], model = notesOf(month);
    const waits = month.card && month.card.waits ? h('span.ov-fig-wait', null, Kit.icon('s-paused', { size: 12 }), month.card.waits) : null;
    const list = h('ol.ov-notes', { 'aria-label': 'What needed someone in ' + month.name }, model.map(noteRow), unusualRow(month), view.p.mode === 'calendar' ? notesBefore() : null);
    const lightBy = (target) => { const n = target && target.closest ? target.closest('.ov-note') : null; light(n ? n.dataset.days.split(' ') : null); };
    list.addEventListener('pointerover', (e) => lightBy(e.target));
    list.addEventListener('pointerleave', () => light(null));
    list.addEventListener('focusin', (e) => lightBy(e.target));
    list.addEventListener('focusout', (e) => { if (!list.contains(e.relatedTarget)) light(null); });
    list.addEventListener('click', function (e) {
      const n = e.target.closest('.ov-note[data-day]'); if (!n) return;
      // A change on a day still to come has no story yet: its press opens the file it changes, on its checks.
      const day = State.day(n.dataset.day), change = n.dataset.kind === 'change' && n.dataset.id ? State.change(n.dataset.id) : null;
      if (change && change.file && (!day || !arrived(day))) { openPanel({ kind: 'file', id: change.file, tab: 'checks' }); return; }
      select(n.dataset.day);
    });
    Kit.hovercard(list, noteCard, { within: '.ov-note[data-day]', placement: 'top', width: 296 });
    view.at.notes = list;
    return h('div.ov-side-in', null, figure(k.said, null, k.label, waits), list);
  }

  /** Light the days a note is about and step the other raised days back; null puts it out. */
  function light(days) {
    lightDays(days && days.length ? days : null);
    App.set('hover:day', days && days.length === 1 ? days[0] : null);
  }
  /** The grids of days on the page: the month's (calendar or timeline), and the month before where it shows. */
  const grids = () => [view.at.grid, view.at.bgrid].filter((g) => g && g.isConnected);
  const cellsOf = (d) => grids().map((g) => g.querySelector('[data-day="' + d + '"]')).filter(Boolean);

  /**
   * Set each note level with its own week's row. Where a week has more notes than room they run on, and where the
   * month's last notes would pass the calendar's foot they move up together. Only where the notes stand beside the grid.
   */
  function level() {
    const list = view.at.notes, grid = view.at.grid;
    if (!list || !grid || !list.isConnected) return;
    const items = Array.from(list.children);
    const beside = root.getComputedStyle(list).getPropertyValue('--ov-level').trim() === '1' && grid.classList.contains('ov-grid');
    if (!beside) { items.forEach((li) => { li.style.top = ''; }); list.style.height = ''; return; }
    const GAP = 2, INSET = 5, AFTER = 10;
    const start = list.getBoundingClientRect().top;
    const topOf = {}, rowsIn = function (g, prefix) {                         // each week's top, from the list's own top
      if (!g || !g.isConnected) return 0;
      const base = g.getBoundingClientRect().top - start;
      g.querySelectorAll('.ov-day').forEach((c) => { const k = prefix + c.dataset.row; if (topOf[k] === undefined) topOf[k] = base + c.offsetTop; });
      return base + g.offsetHeight;
    };
    const height = Math.max(rowsIn(grid, ''), rowsIn(view.at.bgrid, 'b'));
    // a note sits level with its week; the month's unusual days follow the last note; a heading shows only in a list
    const boxes = items.filter((li) => li.offsetHeight > 0).map((li) => ({ li, h: li.offsetHeight, after: li.dataset.row === 'after', want: (topOf[li.dataset.row] || 0) + INSET }));
    let y = 0;
    boxes.forEach((b) => { b.top = b.after ? y + AFTER : Math.max(b.want, y); y = b.top + b.h + GAP; });
    let floor = height;                                                      // from the foot up: nothing passes the calendar's last row
    for (let i = boxes.length - 1; i >= 0; i--) { const b = boxes[i]; b.top = Math.max(0, Math.min(b.top, floor - b.h)); floor = b.top - GAP; }
    y = 0;
    boxes.forEach((b) => { b.top = Math.max(b.top, y); y = b.top + b.h + GAP; b.li.style.top = Math.round(b.top) + 'px'; });
    list.style.height = Math.max(height, y - GAP) + 'px';
  }

  // ------------------------------------------------------------------------------------------- a day's story ----

  const STEP_ICONS = { held: 's-paused', sent: 'rotate-cw', published: 's-normal', ranAgain: 'refresh-cw', restated: 's-decided', noted: 'clock' };
  const OPTION_ICONS = { fill: 's-filled', dont: 's-notpublished', accept: 's-decided', asis: 's-decided' };

  /** Someone's reason, in their words: two lines of it, and a press for the rest. */
  function reason(why) {
    const el = h('button.ov-why', { type: 'button', 'aria-expanded': 'false' }, h('q', null, why));
    el.addEventListener('click', () => el.setAttribute('aria-expanded', String(el.getAttribute('aria-expanded') !== 'true')));
    return el;
  }

  /** What a day's cause looked like, small enough for a step of its story. */
  function smallPicture(day) {
    const c = day.cause, file = c && c.file ? State.file(c.file, day.d) : null;
    if (!file) return null;
    return file.picture && file.picture.kind === 'mix' ? Charts.picture(file, { max: 1 }) : Charts.usual(file, { size: 'mini' });
  }

  /** A step of a day's timeline, for Kit.timeline: the time, a glyph, what happened in a line, who and why in their words. */
  function stepOf(day, s, i, all) {
    const waits = day.tone === 'bad', lastOut = all.map((x) => !!x.out).lastIndexOf(true);
    const said = s.text.split(/(?<=\.)\s+/);                                // whole sentences: the first leads
    const did = day.done ? day.done.steps.find((x) => x.at === s.at) : null;  // a decision, in the record's short words
    const held = s.kind === 'held';
    return {
      time: s.time, day: date.of(s.at) !== day.d ? fmt.wd(date.of(s.at)) : null,
      icon: s.kind === 'decided' ? OPTION_ICONS[s.option] || 's-decided' : STEP_ICONS[s.kind] || 'circle',
      title: did ? did.text : said[0],
      text: held && said.length > 1 ? said.slice(1).join(' ') : s.why ? reason(s.why) : null,
      pic: held ? smallPicture(day) : null,
      who: s.who ? s.who.name : null, when: s.who && s.after ? 'after ' + s.after : null,
      tone: held ? (waits ? 'bad' : 'ink') : s.out && i === lastOut && !waits ? 'ok' : s.kind === 'decided' || s.kind === 'restated' ? 'ink' : null,
      open: held && waits && i === all.length - 1,
    };
  }

  /** What was going on that day, and what changed from it, where it is about the very file that held it. */
  function ownMarks(day) {
    const file = day.cause && day.cause.file;
    if (!file) return [];
    const known = State.events();
    return day.events.filter((e) => ((known.find((x) => x.id === e.id) || {}).about || []).indexOf(file) >= 0).map((e) => h('div.ov-hc-mark', null, h('i.ov-mk-ev'), h('span', null, e.name)))
      .concat(day.changes.filter((c) => c.role === 'from' && ((State.change(c.id) || {}).about || []).indexOf(file) >= 0).map((c) => h('div.ov-hc-mark', null, Kit.icon('flag', { size: 12 }), h('span', null, c.said))));
  }

  /** A selected day, told in the notes' place: a small timeline, who and why in their words, and the ways on. */
  function story(d) {
    const day = State.day(d), month = view.month;
    const round = month.days.filter((x) => needed(x) && arrived(x)).map((x) => x.d);
    const before = round.filter((x) => x < d).pop(), after = round.filter((x) => x > d)[0];
    const hop = (to, icon, act) => Kit.button(to ? fmt.day(to) : 'No other day', { kind: 'ghost', sm: true, iconOnly: true, icon, act, disabled: !to, onClick: () => to && show({ day: to }) });
    const steps = day.timeline.map((s, i, all) => stepOf(day, s, i, all));
    if (day.tone === 'bad') steps.push({ title: 'Decide', icon: 's-decided', pending: true, text: day.recommended ? 'Recommended: ' + day.recommended.label : day.choicesNote || null });

    const ways = [Kit.button('Open day', { sm: true, iconEnd: 'arrow-up-right', act: 'story-open-day', onClick: () => go('pipeline', { date: d }) })];
    if (day.versions.length > 1) {
      const sent = day.versions.filter((x) => x.file).pop();
      if (sent) ways.push(Kit.button('Compare versions', { sm: true, icon: 'git-compare', act: 'story-compare', onClick: () => openSheet('compare', { file: sent.file, date: d }) }));
    }
    if (day.tone === 'bad' && day.decidable) ways.push(Kit.button('Decide', { sm: true, act: 'story-decide', onClick: () => openSheet('decide', { date: d }) }));

    const marks = ownMarks(day);
    const head = h('div.ov-story-h', null,
      h('div.ov-story-when', null, h('span', null, day.label), Kit.state.day(day, { size: 'sm', now: day.tone === 'bad', wash: false })),
      h('h3.ov-story-what', null, day.cause ? day.cause.human : day.said),
      marks.length ? h('div.ov-hc-marks', null, marks) : null);
    const el = h('div.ov-story', { 'data-day': d },
      h('div.ov-story-top', null, Kit.back(fmt.monthName(month.month), { act: 'story-back', onClick: () => show({ day: null }) }), h('span.spacer'),
        hop(before, 'chevron-left', 'story-prev'), hop(after, 'chevron-right', 'story-next')),
      head,
      Kit.timeline(steps, { dense: true }),
      h('div.ov-story-ways', null, ways));
    el.head = head;
    return el;
  }

  /** The middle column: the notes, or the story of the day selected. */
  function side(month) {
    const el = h('div.ov-side', { 'data-told': view.p.day ? '' : null }, view.p.day ? story(view.p.day) : notes(month));
    view.at.side = el;
    return el;
  }

  /** A day was selected, or let go: the cells say so, and the middle column changes in place. */
  function retell(was) {
    const d = view.p.day, host = view.at.grid, el = view.at.side;
    grids().forEach((g) => g.querySelectorAll('[aria-pressed]').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.day === d))));
    if (!el) return;
    const from = d && !was && host ? host.querySelector('[data-day="' + d + '"]') : null;
    const change = function () {
      view.at.notes = null;
      App.put(el, d ? story(d) : notes(view.month));
      if (d) el.setAttribute('data-told', ''); else el.removeAttribute('data-told');
      level();
      return d ? el.firstChild.head : null;
    };
    if (from) {                                                            // the day's cell becomes the head of its story
      Kit.flip(from, function () { const head = change(); if (head) head.style.pointerEvents = 'none'; return head; })
        .then((head) => { if (head) head.style.pointerEvents = ''; });
    } else Kit.swap(el, change);
    if (host) restStop(host);
  }

  // ------------------------------------------------------------------------------------------------- score ----

  const TREND_ICONS = { steady: 'arrow-right', up: 'trending-up', down: 'trending-down' };

  /** The score's column: its figure and how it reads, its line with last month's range, the checks behind it. */
  function scorePart(month) {
    const ym = month.month, score = State.score(ym), k = State.kpis(ym)[2], read = score.read;
    const has = k.value !== null && k.value !== undefined;
    const name = h('button.ov-score-name', { type: 'button', 'data-act': 'score', onclick: () => go('outputs', score.latest ? { date: score.latest.d } : {}) },
      h('span', null, k.label), Kit.icon('chevron-right', { size: 12 }));
    const fig = figure(has ? k.said : '–', has ? 'of ' + fmt.n(k.of) : null,
      read ? [Kit.icon(TREND_ICONS[read.verdict] || 'arrow-right', { size: 14 }), h('b', null, firstWord(read.said)), h('span.num', null, k.change + ' since ' + k.sinceLabel)] : 'No score yet');
    fig.classList.add('ov-fig-score');

    // one line for the whole of the month's chart, kept while the month stays: it never draws its entrance twice
    if (view.line && view.lineOf === ym) view.line.update(score);
    else { view.line = Charts.line(score, { size: 'panel', height: 196, notes: false, onHover: (d) => App.set('hover:day', d || null) }); view.lineOf = ym; }

    const waits = (score.noScoreWhy || []).filter((x) => x.kind === 'waits');
    const quote = waits.length && score.latest ? h('p.ov-quote', null, h('i.ov-hollow', { 'aria-hidden': 'true' }),
      h('span', null, 'Quote ', h('b.num', null, score.latest.label))) : null;
    if (quote) Kit.tip(quote, waits[0].said);

    const c = score.checks;
    const stat = (label, value, tip) => { const el = Kit.stat({ label, value, size: 'sm' }); el.tabIndex = 0; Kit.tip(el, tip); return el; };
    const stats = c && c.failing !== null && c.failing !== undefined ? h('div.ov-stats', null,
      stat('Checks failing', fmt.n(c.failing), c.failingSaid), stat('With evidence', fmt.n(c.evidence), c.evidenceSaid + ' · ' + c.coverageSaid)) : null;

    return h('aside.ov-score', { 'aria-label': k.label }, name, fig, h('div.ov-chart', null, view.line), quote, stats);
  }

  // ---------------------------------------------------------------------------------------------- timeline ----

  /** The flows whose rows start open: the one that holds the day told above, else the one most often off. */
  function openFlows(flows) {
    if (view.open) return view.open;
    const cause = view.v.cause && view.v.cause.flow;
    const off = (f) => (f.strip || []).filter((x) => x.state !== 'fine' && x.state !== 'toCome' && x.state !== 'waited').length;
    const busiest = flows.filter((f) => f.files.length).sort((a, b) => off(b) - off(a))[0];
    view.open = {};
    view.open[cause !== undefined && cause !== null && flows.some((f) => f.id === cause) ? cause : busiest ? busiest.id : ''] = true;
    return view.open;
  }

  /** The month with its days as columns: the day, what was going on, the rules, then a row a flow, opening to a row a file. */
  function timeline(month) {
    const days = month.days, n = days.length, ym = month.month;
    const flows = State.flows(undefined, ym), files = State.files(undefined, ym), open = openFlows(flows);
    const sum = sumOf(month);
    const col = (i, span) => ({ gridColumn: (i + 1) + ' / span ' + (span || 1) });
    const label = (kids, attrs) => h('div.ov-tl-lab', attrs || null, kids);
    const plot = (kids, attrs) => h('div.ov-tl-plot', Object.assign({ style: { '--n': n } }, attrs || {}), kids);
    const row = (kind, lab, cells, attrs) => h('div.ov-tl-row', Object.assign({ 'data-row': kind }, attrs || {}), lab, cells);

    const now = days.findIndex((day) => day.isToday);
    const head = row('head', label(null), plot(days.map((day, i) => (day.isToday || ((day.dom === 1 || date.dow(day.d) === 1) && (now < 0 || Math.abs(i - now) > 2))
      ? h('span.ov-tl-dom.num', { style: col(i), 'data-today': !!day.isToday }, day.dom) : null))), { 'aria-hidden': 'true' });

    const dayRow = row('day', label('The day'), plot(days.map((day, i) => h('button.ov-tl-day', {
      type: 'button', tabindex: '-1', 'data-act': 'day', 'data-day': day.d, 'data-out': day.outcome, 'data-today': !!day.isToday, 'data-later': !arrived(day),
      'data-raised': needed(day), 'aria-label': nameOfDay(day), 'aria-pressed': arrived(day) ? String(view.p.day === day.d) : null, 'aria-disabled': arrived(day) ? null : 'true', style: col(i),
    }, needed(day) ? glyph(day, 12) : h('i.ov-tl-dot')))));

    const runs = [];
    days.forEach((day, i) => day.events.forEach((e) => { const last = runs[runs.length - 1]; if (last && last.e.id === e.id && last.i + last.span === i) last.span += 1; else runs.push({ e, i, span: 1 }); }));
    const going = row('going', label('Going on'), plot(runs.map((r) => h('span.ov-tl-run', { style: col(r.i, r.span), 'data-end': r.i + r.span > n * 0.6 ? '' : null }, h('i.ov-mk-ev'), h('span', null, r.e.name)))));

    const flagged = [];
    days.forEach((day, i) => day.changes.filter((c) => c.role === 'from').forEach((c) => {
      const about = ((State.change(c.id) || {}).about || [])[0], file = about ? State.file(about) : null;
      flagged.push({ i, said: (file ? file.name + ': ' : '') + c.said });
    }));
    const rules = row('rules', label('Rules'), plot(flagged.map((f) => { const el = h('span.ov-tl-flag', { style: col(f.i), tabindex: '0', role: 'img', 'aria-label': f.said }, Kit.icon('flag', { size: 12 })); Kit.tip(el, f.said); return el; })));

    const strip = (entries) => h('div.ov-tl-strip', null, Charts.strip(entries, { height: 12, today: false, onHover: (d) => App.set('hover:day', d || null) }));
    const flowRows = [];
    flows.filter((f) => f.id).concat(flows.filter((f) => !f.id)).forEach(function (flow) {
      const own = files.filter((f) => f.strip && (f.flow || '') === flow.id), isOpen = !!open[flow.id] && own.length > 0;
      const toggle = h('button.ov-tl-flow', { type: 'button', 'data-act': 'flow-row', 'data-flow': flow.id, 'aria-expanded': own.length ? String(isOpen) : null, disabled: !own.length,
        onclick: () => { view.open[flow.id] = !view.open[flow.id]; redrawSlot(); } },
        Kit.icon(own.length ? 'chevron-right' : 'minus', { size: 12 }), h('span', null, flow.name));
      flowRows.push(row('flow', label(toggle), plot(flow.strip ? strip(flow.strip) : null), { 'data-flow': flow.id }));
      if (!isOpen) return;
      own.forEach(function (file) {
        const name = h('button.ov-tl-file', { type: 'button', 'data-act': 'file-row', 'data-file': file.id,
          onclick: () => openPanel({ kind: 'file', id: file.id, date: view.p.day || State.today().shown.d }) }, file.name);
        flowRows.push(row('file', label(name), plot(strip(file.strip)), { 'data-file': file.id, 'data-flow': flow.id }));
      });
    });

    const weeks = days.map((day, i) => (i > 0 && date.dow(day.d) === 1 ? h('i.ov-tl-week', { 'aria-hidden': 'true', style: { '--n': n, '--i': i } }) : null));
    const el = h('div.ov-tl', { role: 'group', 'aria-labelledby': 'ov-month' }, weeks, h('i.ov-tl-band', { 'aria-hidden': 'true', style: { '--n': n } }),
      head, dayRow, runs.length ? going : null, flagged.length ? rules : null, flowRows);
    el.addEventListener('pointerover', (e) => { const r = e.target.closest('.ov-tl-row[data-file]'); App.set('hover:file', r && r.getAttribute('data-row') === 'file' ? r.dataset.file : null); });
    el.addEventListener('pointerleave', () => App.set('hover:file', null));
    wireDays(el);
    view.at.grid = el;
    view.at.ticks = [];
    return h('div.ov-cal', null, sum, el);
  }

  // ------------------------------------------------------------------------- the three columns, and redrawing ----

  const slot = (month) => (view.p.mode === 'timeline' ? timeline(month) : calendar(month));

  function monthPart() {
    const month = view.month;
    view.at.slot = h('div.ov-slot', null, slot(month));
    view.at.body = h('div.ov-body', { 'data-mode': view.p.mode }, view.at.slot, side(month), scorePart(month));
    return h('section.ov-month', { 'aria-labelledby': 'ov-month' }, monthHead(month), view.at.body);
  }

  /** The calendar gave way to the timeline, or a flow's rows opened: the middle and the score stay as they are. */
  function redrawSlot() {
    const focus = focusedDay();
    view.at.body.setAttribute('data-mode', view.p.mode);
    if (view.at.seg) view.at.seg.value = view.p.mode;
    view.at.bgrid = view.at.before = null;
    App.put(view.at.slot, slot(view.month));
    if (!view.p.day && view.at.side) { view.at.notes = null; App.put(view.at.side, notes(view.month)); }
    settle(focus);
  }

  /** Everything, from State as it is now. */
  function draw() {
    const focus = view.refocus || focusedDay();
    view.refocus = null;
    view.v = State.verdict();
    view.month = State.month(view.p.ym);
    view.at = {};
    view.narrow = narrow();
    App.put(view.root, hero(), monthPart());
    settle(focus);
  }

  /** After a draw: the days' one tab stop, the keyboard back where it was, the notes level, and what is pointed at lit. */
  function settle(focus) {
    if (view.at.grid) restStop(view.at.grid);
    if (focus) focusDay(focus);
    level();
    lightFlow(App.get('hover:flow'));
  }

  // ----------------------------------------------------------------------- what the page points at, together ----

  /** A day is pointed at, here or in the chart or the rail: the chart's rule, the day's cell and its note follow. */
  function onDay(d) {
    if (view.line) view.line.focus(d || null);
    grids().forEach((g) => g.querySelectorAll('.is-on').forEach((c) => c.classList.remove('is-on')));
    if (d) cellsOf(d).forEach((c) => c.classList.add('is-on'));
    const host = view.at.grid;
    if (host) {
      const c = d ? host.querySelector('[data-day="' + d + '"]') : null;
      const band = host.querySelector('.ov-tl-band');
      if (band) { if (c) { band.style.setProperty('--i', view.month.days.findIndex((x) => x.d === d)); band.setAttribute('data-on', ''); } else band.removeAttribute('data-on'); }
    }
    if (view.at.notes) view.at.notes.querySelectorAll('.ov-note').forEach((n) => n.classList.toggle('is-on', !!d && n.dataset.days.split(' ').indexOf(d) >= 0 && n.dataset.kind !== 'unusual'));
  }

  /** A file is pointed at: its tick stands out in every day of the calendar, its row and its days in the timeline. */
  function onFile(id) {
    (view.at.ticks || []).forEach((t) => t.focus(id || null));
    const host = view.at.grid;
    if (!host) return;
    host.querySelectorAll('.ov-tl-row.is-on').forEach((r) => r.classList.remove('is-on'));
    const row = id ? host.querySelector('.ov-tl-row[data-row="file"][data-file="' + id + '"]') : null;
    if (row) row.classList.add('is-on');
    lightDays(id ? shownDays().filter((day) => day.ticks.some((t) => t.id === id && t.state !== 'fine')).map((day) => day.d) : null);
  }

  /** A flow is pointed at in the rail: the days on which one of its files was off are lit. */
  function lightFlow(id) {
    if (id === undefined) return;
    lightDays(id === null ? null : shownDays().filter((day) => day.ticks.some((t) => (t.flow || '') === id && t.state !== 'fine')).map((day) => day.d));
  }
  /** Every day drawn: the month's, and the month before's where a young month shows it. */
  const shownDays = () => view.month.days.concat(view.at.bgrid && view.at.before ? view.at.before.days : []);
  /** Light days without moving the chart's rule: for a flow or a file, whose days are many. */
  function lightDays(days) {
    grids().forEach(function (g) {
      g.querySelectorAll('.is-lit').forEach((c) => c.classList.remove('is-lit'));
      if (days) g.setAttribute('data-lit', ''); else g.removeAttribute('data-lit');
    });
    (days || []).forEach((d) => cellsOf(d).forEach((c) => c.classList.add('is-lit')));
  }

  /** Esc, with a day's story told and nothing over the page: back to the notes. */
  function onKey(e) {
    if (e.key !== 'Escape' || e.defaultPrevented || !view.p.day) return;
    const r = App.route(), t = e.target;
    if (r.view !== 'overview' || r.sheet || r.panel) return;
    if (t && t.tagName && /^(input|textarea|select)$/i.test(t.tagName)) return;
    e.preventDefault();
    show({ day: null });
  }

  // ================================================================================================= the view ====

  App.view('overview', {
    title: 'Overview',
    icon: 'layout-dashboard',

    mount(el, params) {
      if (root.Shell) { root.Shell.viewMode('page'); root.Shell.panelMode('side'); root.Shell.bar(); }
      view.host = el;
      view.p = read(params);
      view.open = null;
      view.line = null;
      view.lineOf = null;
      view.root = h('div.ov');
      App.put(el, view.root);
      draw();
      App.watch('hover:day', onDay);
      App.watch('hover:file', onFile);
      App.watch('hover:flow', lightFlow);
      doc.addEventListener('keydown', onKey);
      if (root.ResizeObserver) { view.watch = new root.ResizeObserver(() => { if (narrow() !== view.narrow) draw(); else level(); }); view.watch.observe(view.root); }
    },

    update(params, change) {
      const was = view.p;
      view.p = read(params);
      if (change || was.ym !== view.p.ym) { draw(); return; }
      if (was.mode !== view.p.mode) redrawSlot();
      if (was.day !== view.p.day) retell(was.day);
    },

    unmount() {
      doc.removeEventListener('keydown', onKey);
      if (view.watch) view.watch.disconnect();
      view.watch = null;
      view.line = null;
      view.at = {};
      App.set('hover:day', null);
      App.set('hover:file', null);
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
