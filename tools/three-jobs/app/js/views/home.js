/*
 * views/home.js: the landing page, App.view('overview') (BUILD.md section 3; DIRECTION.md sections 2 and 3;
 * process/overview-2.md, "The plan"). Its styles are css/home.css (prefix .ov-). Every number, name and sentence of
 * fact is State's.
 *
 * One day in focus, in one panel bound to its cell in the calendar. A day is always selected: the one the params name,
 * else the oldest day that waits, else today. What it draws:
 *
 *   over the calendar   a line saying how today went, where the page is about another day (month-end)
 *   the month's head    its name with ‹ › and Calendar | Timeline beside them; the rose pill for what waits, naming its
 *                       day, then the strip of day marks and the counts that filter, each day in exactly one class as
 *                       the strip draws it ("16", "▲ 5", "☑ 5"; the accessible names say the whole sum, "27 days so far:
 *                       16 as usual · 5 unusual · 5 decided · 1 waits · 4 to come"); where one day waits its pill is the
 *                       way to it; what the page covers ("4 flows · 20 files a day")
 *   the calendar        at the left, as DIRECTION section 3 draws it (or the Timeline); the selected cell ringed in the
 *                       action colour; the keyboard's place a dashed outline outside the cell, never like the ring
 *   the panel           at the right, from the month's head down, on the tiles' raised surface. Its head is two tabs, the
 *                       Day tab in the cell's own words ("Wed Mar 27 · Today", "Wed Mar 27 · waiting 5 days") and the
 *                       Month tab "Month" (its accessible name the month's), with the selected day's state and minutes waited at the right:
 *     Day                 the headline in two tones (24 for the day that waits, 20 for any other), its second half State's
 *                         short words (`brief`: what moved and which way, at most six words and one number); nothing
 *                         between it and the masthead: where another day waits, the way back is a small rose pill in
 *                         the masthead's row (the pause glyph and that day's numeral; rulings 3 of the second round);
 *                         what readers see and what waits (the day that waits), or on a held day gone by a chip of the
 *                         day readers had meanwhile ("Sun 10", "Sun 10 filled"); Why (the part's); What waits (the
 *                         part's); the recommendation drawn by the choice part and Decide with one link to the pipeline
 *                         on that day (See why while it waits, Open the day otherwise); the day as a time line of marks
 *                         (who decided as initials on its mark, name, time and reason in its title; the steps as told
 *                         a press away). An ordinary day: its files where the extra part draws them (the list by flow
 *                         only where none does), what went out, the score and its spark
 *     Month               today's line (or the day that waits); the days that needed a look as a row of the calendar's
 *                         own thumbnails (a tile a day, a press selects it); the score as a picture (the month before's
 *                         range a soft band, the day to quote ringed), the two counts each with a label and a picture
 *   the binding         the ring; one line in the same colour from the ring's foot along the foot of its week, up the
 *                       gutter and into the panel's head, ending in a notch at the Day tab (an SVG over the stage,
 *                       measured in the page and placed again on every change, a ResizeObserver; it fades in where it
 *                       moved); the Day tab that repeats the cell; the shared surface. Day face only
 *   narrow (< 860 px of room) one column: the panel first, its tabs then the selected day's week as a strip of seven
 *                       days (it does the line's work), then the month's head and the calendar; inside the panel the
 *                       phone's order (the headline, Why, the choice and Decide, What waits, the day's time line) with no
 *                       sticky foot (rulings 19 of the second round). In two columns the time line stands above the
 *                       pinned foot and comes before it in the page too, so the Tab order is the order drawn (rulings 20).
 *                       A 1180 window (948 px
 *                       host, 884 of room) keeps two columns
 *
 * How it is called: App.go('overview', { ym, day, mode, side }). `day` the day selected by the person (left out: the
 * default day); `ym` the month on show (left out: the selected day's); `mode` 'calendar' (default) or 'timeline';
 * `side` 'day' or 'month', the panel's face as the person chose it (left out: Day while a day waits or one was chosen,
 * else Month). The view changes its own params in place (replace), so Back leaves the page. Esc puts out a count kept
 * lit, else goes back to the default day. When the data changes and the default day that waited no longer does (it was
 * decided: by the panel's button, the D key or elsewhere), the page stays on that day's Day face, chosen.
 *
 * What it meets the others by (and checks is there before it calls): views pipeline, outputs and status; the panel's
 * file and output kinds; sheets decide and compare; the page's own state hover:day, hover:file and hover:flow.
 *
 * Hooks for the walkthroughs (data-act):
 *   month-prev, month-next   the month before or after (Page Up, Page Down)
 *   mode-calendar, mode-timeline   the month as a calendar or as files by days (Kit.segmented, beside the month's name)
 *   count           a count of the month's head, with data-count (waits, auto, decided, unusual): pointing lights its
 *                   days, a press keeps them lit until pressed again or Esc. Where one day waits, the waits count
 *                   names it and its press selects it (Day face)
 *   day             a day, in either mode, with data-day="YYYY-MM-DD": selects it (the panel follows)
 *   month-before    the month before's name, where a young month shows it under its own (its days are data-act=day)
 *   flow-row        a flow's row of the timeline, with data-flow: opens it to its files
 *   file-row        a file's row of the timeline, with data-file: its panel
 *   side-day, side-month   the panel's tabs (Kit.tabs: button.k-tab with data-tab and also data-seg="day|month")
 *   week-day        a day of the week strip that heads the panel in one column, with data-day: selects it; each tile
 *                   carries the month cell's glyph for its day (a public hook: the walkthroughs rely on it)
 *   rail-day        a row of the rail's list (the expanded day at 1920: the month's days that needed a look), with
 *                   data-day and aria-current on the open one: that day
 *   back-to-waiting the masthead's rose pill (pause glyph and numeral) where another day than the one on show waits:
 *                   back to it. It was the pinned line's link "Back to it" until the second round (rulings 3)
 *   hold-cause      Why: the file and its flow, a link to the file's panel (or the table's, the step's)
 *   hold-outputs    What waits: the outputs' squares, Outputs on that day; on a settled or ordinary day the line
 *                   "40 of 40 outputs published" (button.ov-out)
 *   hold-files      an ordinary day's files, flow by flow: Pipeline on that day
 *   decide          the one filled button, while the selected day waits and can be decided: its decision sheet
 *   see-why         beside it, while the day waits: the day expanded (the fifth look; it went to the pipeline)
 *   story-open-day  Open the day, on any other day: the day expanded
 *   day-expand      the masthead's control: the day expanded ("the day, expanded" below, with its own hooks:
 *                   day-collapse, month-collapse, day-prev, day-next, day-pipeline, ev-cause; SHELL.md section 6)
 *   story-steps     the day so far's folded line (aria-expanded): opens or folds every step; there only where the day
 *                   has two steps or more (a day of one step has nothing to open: its line is not a button)
 *   story-compare   Compare versions, where a file of the day came twice
 *   note            a tile of Month's row (a day's thumbnail, or a flag for a rule change on a day no tile has),
 *                   with data-day: selects it and shows Day
 *   score           the score's name, on Month: Outputs on the day it is from
 *   score-status    the Status page, under the score
 *   (the day so far) data-fit="compact" on .ov-sofar, set by fitPanel (the one rule that fits the panel, rulings 11:
 *                   the time line, then Why, then What waits), folds the time line to one line of 24 px (the marks, the
 *                   times in titles, the press kept); it draws again when that changes. Where a day fits whole and
 *                   room is left after Why's pictures, fitPanel opens its steps (data-auto on the list; folded by
 *                   hand, they stay folded). Its last level, every section compact and still over: data-fit="tight"
 *                   on .ov-panel (the headline a size down, the gaps closer, Why at its smallest plot). A day that
 *                   went out with 110 px or more left: data-fit="roomy" (and data-room) on [data-part=waits]. The
 *                   Month face (fitMonth): tight on the panel, then data-fit="compact" on [data-part=notes]
 * Classes the walkthroughs ring: ov-headline (the panel's headline), ov-lead (what it reaches; on a held day gone by,
 * the chip of the day readers had), ov-fact (the last decision's mark on the day's time line: who, when and why in its
 * title), ov-say (the block from the headline to what it reaches), ov-going (what was going on), ov-score and ov-chart
 * (the score and its line, on Month), ov-wire (the line, an SVG; [hidden] when off), ov-notch (its end), ov-p-head (the
 * panel's head), ov-p-state (the day's state in it), ov-sofar (the day so far).
 * Parts a try may replace (window.OverviewParts, "parts that are tried" below; app/tries/README.md): cell (inside
 * button.ov-day), why (inside section[data-part=why], under its label), waits (inside section[data-part=waits], under
 * its label), extra (section.ov-extra[data-part=extra], after Why and before what waits; none by default), foot
 * (div.ov-foot[data-part=foot] under both cards; none by default) and cellsHead (div.ov-cells-head[data-part=cells-head]
 * at the foot of the month's head, over the weekday names; none by default), cellsFoot (div.ov-cells-foot
 * [data-part=cells-foot], directly after .ov-cal inside the calendar's card, ctx { month, mode, small }; absent in the
 * timeline and where no part gives one), card (the inside of a day's hover card, ctx { day, date, cell:
 * State.cell(d) }; by default the day's one word with its glyph and the short name of what was off) and choice (the
 * foot's Recommended line, div.ov-rec.ov-rec-pic, while a day waits and can be decided, on the Day and the Month face:
 * ctx { day, date, choices: day.choices, recommended: day.recommended }; its node stands ON the line in place of the
 * words, so the recommendation is said once; null leaves the kit's "Recommended: …" line). ?sources=N&off=K is the
 * stress picture: every cell's strip as N files, K of them off on a day that had something off, as State.cell says.
 * Pictures first (BUILD.md section 4): the month's counts are one strip of marks in calendar order, its groups counted
 * beside it as buttons (.ov-count[data-count=auto|unusual|decided], the rose pill data-count=waits before the strip),
 * the sentence that adds up its accessible name; the day so far (.ov-sofar) is a time line of the day's steps, the
 * steps as told a press away (data-act=story-steps).
 * Dropped with the old layouts: story-back, story-decide; story-prev and story-next (the calendar's raised days and
 * Month's list are the way through the days that needed someone); i.ov-line (the line is the SVG ov-wire); ov-switch (the
 * Day | Month switch is the panel's own tabs); ov-p-line and ov-rec-k (the first line is the Day tab; Recommended is
 * the kit's line).
 */
(function (root) {
  'use strict';

  const App = root.App, State = root.State, Kit = root.Kit, Charts = root.Charts;
  if (!App || !State || !Kit || !Charts) return;
  const h = App.h, fmt = App.fmt, date = App.date;
  const doc = root.document;

  // What is on the page now. p: the params read; at: the parts other functions reach for; open: the timeline's open flows.
  const view = { host: null, root: null, p: { ym: null, day: null, chosen: false, mode: 'calendar', side: null }, at: {}, open: null, line: null, lineOf: null, watch: null, lit: null };

  // ------------------------------------------------------------------------------------------- going elsewhere ----
  // By the names of BUILD.md section 3, and only where the other piece is there: a missing one is no error.

  const go = (name, params) => { if (App.view(name)) App.go(name, params || {}); };
  const openPanel = (subject) => { if (subject && App.panel(subject.kind)) App.openPanel(subject); };
  const openSheet = (name, params) => (App.sheet(name) ? App.openSheet(name, params || {}) : Promise.resolve(null));
  const titleOf = (name, fallback) => { const v = ((root.Shell && root.Shell.views) || []).find((x) => x.name === name); return (v && v.title) || fallback; };

  /** The days that wait now, the oldest first. */
  const waitingDays = () => (State.waiting() || []).map((w) => w.d);
  /** The day selected where nobody chose one: the oldest that waits, else today (or the latest day that arrived). */
  // (rulings-3 28) with no day asked for, the day State.verdict() is about: after State.advance() a new morning opens on
  // its own day, never the one chosen before
  function defaultDay() {
    let v = null; try { v = State.verdict(); } catch (e) { v = null; }
    if (v && v.day && v.day.d && dayOf(v.day.d)) return v.day.d;
    const w = waitingDays();
    if (w.length) return w[0];
    return State.today().shown.d;
  }

  /** The page's own params, as they are: the day selected, the month on show, the mode, the panel's face. */
  function read(params) {
    params = params || {};
    const months = State.months().map((m) => m.month);
    const given = /^\d{4}-\d\d-\d\d$/.test(params.day || '') && months.indexOf(date.month(params.day)) >= 0 ? params.day : null;
    const day = given || defaultDay();
    const ym = months.indexOf(params.ym) >= 0 ? params.ym : months.indexOf(date.month(day)) >= 0 ? date.month(day) : State.today().month;
    // the day expanded (`open`: 'day', or 'file:<id>' with that file's evidence open), only on a day that has arrived
    let open = typeof params.open === 'string' && (params.open === 'day' || /^file:[A-Za-z0-9_.-]+$/.test(params.open)) ? params.open : null;
    if (open) { const dd = dayOf(day); if (!dd || !arrived(dd)) open = null; }
    return { ym, day, chosen: !!given, mode: params.mode === 'timeline' ? 'timeline' : 'calendar', side: params.side === 'day' || params.side === 'month' ? params.side : null,
      open, tab: open && typeof params.tab === 'string' ? params.tab : null };
  }
  /** The params that say a page: the day chosen, the month on show where it is not the day's, the mode, the face; the
   *  day expanded, always with its day named (the address says it). */
  function paramsOf(p) {
    const params = {};
    const day = p.chosen ? p.day : defaultDay();
    if (p.chosen) params.day = p.day;
    if (p.ym && p.ym !== date.month(day)) params.ym = p.ym;
    if (p.mode === 'timeline') params.mode = 'timeline';
    if (p.side) params.side = p.side;
    if (p.open) { params.open = p.open; params.day = day; if (p.tab) params.tab = p.tab; }
    return params;
  }
  /** Show the same page otherwise: another day, month, mode or face. In place, so Back leaves the page. */
  function show(change) {
    const p = Object.assign({}, view.p, change);
    if ('day' in change) p.chosen = !!change.day;
    App.go('overview', paramsOf(p), { replace: true });
  }
  /** The panel's face: the person's choice, else Day while a day waits or one was chosen, else Month. */
  const faceOf = (p) => p.side || (p.chosen || waitingDays().length ? 'day' : 'month');

  // ------------------------------------------------------------------------------------------- days, in words ----

  const NEEDED = { unusual: 1, decided: 1, waiting: 1, kept: 1, unjudged: 1, failed: 1 };
  /** A day that needed someone: it is raised on the calendar. */
  const needed = (day) => !!NEEDED[day.outcome];
  const arrived = (day) => !day.toCome && day.outcome !== 'toCome' && day.outcome !== 'notArrived';
  /** The tone a day's glyph takes: rose only while it waits, amber for unusual, ink for what was decided. */
  const toneOf = (day) => (day.tone === 'bad' ? 'bad' : day.outcome === 'unusual' ? 'warn' : 'ink');
  const waitsNow = (day) => !!day && day.tone === 'bad';
  const dom = (d) => String(+d.slice(8));
  const sentence = (text) => (text ? (/[.!?]$/.test(text) ? text : text + '.') : '');
  const upper = (text) => (text ? text.charAt(0).toUpperCase() + text.slice(1) : '');
  const firstWord = (text) => String(text || '').split(/[:\s]/)[0];
  const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const inWords = (n) => WORDS[n] || fmt.n(n);
  /** A sentence for the headline, with what belongs together kept on one line: a day's name, a hyphened identifier. */
  function whole(text) {
    return text.split(/([A-Z][a-z]{2} [A-Z][a-z]{2} \d{1,2}|[A-Za-z0-9_]+(?:-[A-Za-z0-9_]+)+)/).map((part, i) => (i % 2 ? h('span.ov-keep', null, part) : part));
  }
  /** A day of the record, or null for one it has no word on. */
  function dayOf(d) { try { return State.day(d) || null; } catch (e) { return null; } }

  /** A day's glyph, alone: its word is in the cell's name, its hover card and its note. */
  function glyph(day, size) {
    const g = Kit.icon((root.icon.state && root.icon.state[day.outcome === 'kept' ? 'decided' : day.outcome]) || 'circle', { size: size || 14, cls: 'ov-glyph' });
    g.setAttribute('data-tone', toneOf(day));
    return g;
  }
  /** What a screen reader hears of a day's cell. */
  function nameOfDay(day) {
    const parts = [day.label + (day.isToday ? ', today' : ''), day.word + (day.mark && day.mark !== day.word ? ', ' + day.mark.toLowerCase() : '')];
    // what was off as the screen says it (rulings 22 of the third round): the headline's short words where it has them
    // ("Logging: log-east up 20 points"), the record's sentence only where it has none
    if (day.cause) {
      let brief = null;
      try { const hp = headParts(day); brief = hp && hp.detail ? String(hp.detail).replace(/\.$/, '') : null; } catch (e) { brief = null; }
      const name = day.cause.short || day.cause.name;
      parts.push(brief ? (name && brief.indexOf(name) !== 0 && brief.indexOf(day.cause.name || '\u0000') !== 0 ? name + ': ' + brief : brief) : day.cause.human);
    }
    day.events.forEach((e) => parts.push(e.name));
    day.changes.filter((c) => c.role === 'from').forEach((c) => parts.push(c.said));
    return parts.join('. ');
  }

  // ------------------------------------------------------------------------------------- parts that are tried ----
  // window.OverviewParts = { cell, why, waits, extra, foot, cellsHead, cellsFoot, card, choice, evidence }: a try (app/tries/<id>/, opened with
  // ?try=<id>; app/tries/README.md) may register a function for any of them. It is read at every draw, so a file loaded
  // before the first draw may fill it. A part is called with a context and returns the node that stands INSIDE its
  // wrapper in place of the page's own; null, anything that is not a node, or a throw (logged) leaves the page's own.
  // The wrappers, their hooks and classes stay the page's. Nothing registered: nothing here is called.

  /** The function a try registered for a part, or null. */
  function partOf(name) {
    const parts = root.OverviewParts;
    return parts && typeof parts[name] === 'function' ? parts[name] : null;
  }
  /** What every part's context holds besides its own. */
  const common = () => ({ h, State, Kit, Charts, App, Icons: root.Icons || root.icon || null, expanded: isOpen(), openFile: view && view.openFile || null });
  /** A part's node, or null where none is registered or it gave none. A list is taken as a fragment. */
  function tryPart(name, ctx) {
    const fn = partOf(name);
    if (!fn) return null;
    let out = null;
    try { out = fn(Object.assign(common(), ctx)); } catch (e) { if (root.console) root.console.error('OverviewParts.' + name, e); return null; }
    if (Array.isArray(out)) { const frag = doc.createDocumentFragment(); App.add(frag, out); out = frag; }
    return out && typeof out === 'object' && typeof out.nodeType === 'number' ? out : null;
  }
  /** A list of nodes (null and lists skipped as h does) as one fragment: what a part's base() returns. */
  function fragment(kids) { const frag = doc.createDocumentFragment(); App.add(frag, kids); return frag; }

  // The stress picture (?sources=N, 21 to 5000; index.html reads it into window.__sources; &off=K, read by State):
  // every day's cell is drawn as if N files came, the day's own twenty repeated in order with their ids made unique;
  // on a day that had something off, as many distinct files are off as State.cell says (K, or the day's own count
  // grown by N/20), every other copy as usual. A state about the whole day (to come, not arrived) is every file's, so
  // it is kept in every copy. The cells take these (their strips and State.cell's counts): nothing else on the page.
  const DAY_WIDE = { toCome: 1, notArrived: 1 };
  const stressN = () => { const n = +root.__sources; return n >= 21 && n <= 5000 ? Math.floor(n) : 0; };
  /** The ticks a day's cell draws: the day's own, or N of them in the stress picture. */
  function ticksOfCell(day) {
    const n = stressN(), own = day.ticks || [];
    if (!n || !own.length) return own;
    // as many files off as State.cell says under the stress (?sources=N&off=K): the day's own off files first, then
    // copies of them, each its own file, until the count State gives; every other copy as usual
    let want = 0;
    try { const c = State.cell(day.d); want = c && c.off ? c.off.files.n : 0; } catch (e) { want = 0; }
    const out = [];
    let offs = own.filter((t) => t.state !== 'fine' && !DAY_WIDE[t.state]).length;
    const first = own.find((t) => t.state !== 'fine' && !DAY_WIDE[t.state]) || null;
    if (!first) want = 0;
    for (let k = 0; out.length < n; k++) {
      own.forEach(function (t) {
        if (out.length >= n) return;
        if (!k) { out.push(t); return; }
        const usual = t.state === 'fine' || DAY_WIDE[t.state];
        const keep = !DAY_WIDE[t.state] && offs < want;
        if (keep) offs += 1;
        out.push(Object.assign({}, t, { id: t.id + '~' + k }, keep ? (usual && first ? { state: first.state, word: first.word, tone: first.tone } : null) : usual ? null : { state: 'fine', word: '', tone: '' }));
      });
    }
    return out;
  }

  /** Whether the page has a phone's room: a month of numerals and marks. */
  const narrow = () => !!view.root && view.root.clientWidth > 0 && view.root.clientWidth < 560;
  /** Whether the calendar and the panel stand in one column: under 71 px a day beside a panel of 360 (home.css's 860). */
  const STACK = 860;
  const stacked = () => !!view.root && view.root.clientWidth > 0 && view.root.clientWidth < STACK;

  // ================================================================================================= the month ====

  /** How today went, over the calendar, where the page is about another day (the month over, a day still waiting). */
  function todayLine() {
    const v = view.v, t = v && v.today;
    if (!t || !v.day || t.d === v.day.d) return null;
    const months = State.months(), next = months.find((m) => m.month === date.month(t.d) && m.month !== view.p.ym);
    return h('p.ov-today', null, Kit.icon('calendar-days', { size: 14 }), h('b', null, 'Today, ' + t.label), h('span', null, t.said),
      next ? Kit.link(next.name, { arrow: true, act: 'month-next', onClick: () => show({ ym: next.month }) }) : null);
  }

  /** The days a count of the month's head stands for. */
  function daysOfCount(month, key) {
    const out = (o) => month.days.filter((day) => arrived(day) && o.indexOf(day.outcome) >= 0).map((day) => day.d);
    if (key === 'waits') return (month.waits || []).slice();
    // each count its own class of days, as the strip draws them: 'auto' is as usual alone
    if (key === 'auto') return out(['normal']);
    if (key === 'decided') return out(['decided', 'kept']);
    if (key === 'unusual') return out(['unusual']);
    if (key === 'unjudged') return out(['unjudged']);
    return [];
  }

  /** A day's outcome as the strip draws it: went out on its own, unusual and out, decided, kept back, waits now, not
   *  judged, to come. */
  // a day kept back was decided: one glyph a state (rulings 13), the ticked box; how it was decided is the cell's foot
  const STRIP_OF = { normal: 'normal', unusual: 'unusual', decided: 'decided', kept: 'decided', waiting: 'waits', unjudged: 'unjudged', failed: 'waits' };
  const stripOf = (day) => (arrived(day) ? STRIP_OF[day.outcome] || 'normal' : 'later');
  /** One mark of the strip, by shape as well as colour (never colour alone), in a box of `size` px. */
  function stripMark(kind, size) {
    const z = size || 10, m = z / 2, sv = App.svg;
    const shapes = {
      normal: () => sv('rect', { x: m - 1.25, y: 1, width: 2.5, height: z - 2, rx: 1.25 }),
      unusual: () => sv('path', { d: 'M' + m + ' 0.75L' + (z - 0.5) + ' ' + (z - 1) + 'H0.5Z' }),
      // one glyph for decided on the whole page: the ticked box (the cells' corners, the masthead, the counts)
      decided: () => sv('g', null, sv('rect', { x: 1.25, y: 1.25, width: z - 2.5, height: z - 2.5, rx: 1.5 }),
        sv('path', { class: 'ov-sm-tick', d: 'M' + (z * 0.28) + ' ' + (z * 0.52) + 'L' + (z * 0.44) + ' ' + (z * 0.68) + 'L' + (z * 0.73) + ' ' + (z * 0.34) })),
      kept: () => sv('g', null, sv('rect', { x: 1.25, y: 1.25, width: z - 2.5, height: z - 2.5, rx: 1.5 }), sv('path', { d: 'M2.5 ' + (z - 2.5) + 'L' + (z - 2.5) + ' 2.5' })),
      // the timeline's: a file that only waited on another's hold (kept back, or released with it)
      square: () => sv('rect', { x: 1.75, y: 1.75, width: z - 3.5, height: z - 3.5, rx: 1 }),
      waits: () => sv('g', null, sv('rect', { x: m - 3, y: 0.5, width: 2.25, height: z - 1, rx: 0.75 }), sv('rect', { x: m + 0.75, y: 0.5, width: 2.25, height: z - 1, rx: 0.75 })),
      unjudged: () => sv('circle', { cx: m, cy: m, r: m - 1.5 }),
      later: () => sv('circle', { cx: m, cy: m, r: 1.25 }),
    };
    return sv('svg', { class: 'ov-sm', 'data-mark': kind, width: z, height: z, viewBox: '0 0 ' + z + ' ' + z, 'aria-hidden': 'true', focusable: 'false' }, (shapes[kind] || shapes.later)());
  }
  /** The month's days as one strip of marks in calendar order; pointing at a mark points at its day. */
  function monthStrip(month, said) {
    const el = h('span.ov-mstrip', { role: 'img', 'aria-label': said, title: said },
      month.days.map((day) => h('i.ov-ms', { 'data-day': day.d, 'data-mark': stripOf(day), 'data-today': day.isToday ? '' : null }, stripMark(stripOf(day), 10))));
    el.addEventListener('pointerover', (e) => { const m = e.target.closest && e.target.closest('.ov-ms'); if (m && e.pointerType !== 'touch') App.set('hover:day', m.dataset.day); });
    el.addEventListener('pointerleave', () => App.set('hover:day', null));
    el.addEventListener('click', (e) => { const m = e.target.closest && e.target.closest('.ov-ms'); if (m) select(m.dataset.day, false); });
    view.at.mstrip = el;
    return el;
  }

  /** The month's head: its name with ‹ ›, the two ways to see it; the counts that filter; what the page covers. */
  function monthHead(month) {
    const months = State.months(), i = months.findIndex((m) => m.month === month.month);
    const before = months[i - 1] || null, after = months[i + 1] || null;
    const step = (to, icon, act, keys) => Kit.button(to ? to.name : icon === 'chevron-left' ? 'No earlier month' : 'No later month',
      { kind: 'ghost', sm: true, iconOnly: true, icon, act, keys, disabled: !to, onClick: () => to && show({ ym: to.month }) });
    const seg = Kit.segmented({ label: 'The month as', size: 'sm', value: view.p.mode,
      options: [{ id: 'calendar', label: narrow() ? null : 'Calendar', title: 'Calendar', icon: 'calendar-days' }, { id: 'timeline', label: narrow() ? null : 'Timeline', title: 'Timeline', icon: 'rows-3' }],
      onChange: (mode) => show({ mode }) });
    seg.querySelectorAll('[data-seg]').forEach((b) => b.setAttribute('data-act', 'mode-' + b.dataset.seg));
    view.at.seg = seg;

    // The counts as a picture that adds up: the month's days as one strip of marks in calendar order (a day's mark its
    // outcome by shape and colour), the groups counted beside it, each count a button that lights its days. What the
    // sentence said is the strip's accessible name. The one that waits is the rose pill before the strip.
    const c = month.counts;
    const waitsHere = (month.waits || []).map(dayOf).filter(Boolean);
    const toDay = waitsHere.length === 1 ? waitsHere[0].d : null;
    const waitsSaid = c.waiting && month.card && month.card.waits ? (waitsHere.length === 1 ? waitsHere[0].label + ' waits' : month.card.waits) : null;
    // Each day in exactly one class, as the strip draws them (ruling 15): as usual, unusual, decided, not judged, and
    // the rose pill for what waits; the classes add up to the days so far. A count is its mark and its number; its
    // words are its accessible name, and the whole sum is the strip's.
    const tally = {};
    month.days.forEach((day) => { const k = stripOf(day); tally[k] = (tally[k] || 0) + 1; });
    const nOf = (k) => tally[k] || 0;
    const sum = { normal: nOf('normal'), unusual: nOf('unusual'), decided: nOf('decided') + nOf('kept'), unjudged: nOf('unjudged'), waits: nOf('waits'), later: nOf('later') };
    const so = sum.normal + sum.unusual + sum.decided + sum.unjudged + sum.waits;
    const said = fmt.plural(so, 'day') + (month.complete ? '' : ' so far') + ': ' + [
      sum.normal ? fmt.n(sum.normal) + ' as usual' : null, sum.unusual ? fmt.n(sum.unusual) + ' unusual' : null,
      sum.decided ? fmt.n(sum.decided) + ' decided' : null, sum.unjudged ? fmt.n(sum.unjudged) + ' not judged' : null,
      sum.waits ? fmt.n(sum.waits) + (sum.waits === 1 ? ' waits' : ' wait') : null].filter(Boolean).join(' · ')
      + (sum.later ? ' · ' + fmt.n(sum.later) + ' to come' : '');
    const groups = [];
    if (sum.normal) groups.push({ key: 'auto', mark: 'normal', n: sum.normal, said: fmt.n(sum.normal) + ' went out as usual' });
    if (sum.unusual) groups.push({ key: 'unusual', mark: 'unusual', n: sum.unusual, said: fmt.n(sum.unusual) + ' went out unusual' });
    if (sum.decided) groups.push({ key: 'decided', mark: 'decided', n: sum.decided, said: fmt.n(sum.decided) + ' decided' });
    if (sum.unjudged) groups.push({ key: 'unjudged', mark: 'unjudged', n: sum.unjudged, said: fmt.n(sum.unjudged) + ' not judged' });
    const pill = waitsSaid ? h('button.ov-count', { type: 'button', 'data-act': 'count', 'data-count': 'waits', 'aria-pressed': toDay ? null : String(view.lit === 'waits'), 'aria-label': waitsSaid + '. ' + said + (toDay ? '. Show it' : '. Light these days') },
      Kit.icon('s-paused', { size: 14 }), h('span.num', null, waitsSaid)) : null;
    // a count's mark at 12 px or more: unusual is the outlined triangle with its "!" (rulings 13), as in the cells'
    // corners and the key; the small solid triangle is the 6 px strip's alone
    const keyMark = (k) => (k === 'unusual' ? Kit.icon('s-unusual', { size: 14, cls: 'ov-mkey-g' }) : stripMark(k, 10));
    const key = (g) => h('button.ov-count.ov-mkey', { type: 'button', 'data-act': 'count', 'data-count': g.key, 'data-mark': g.mark,
      'aria-pressed': String(view.lit === g.key), 'aria-label': g.said + ' (' + said + '). Light these days', title: g.said },
      keyMark(g.mark), h('b.num', null, fmt.n(g.n)));
    const keys = h('span.ov-mkeys', null, groups.map(key));
    const flows = State.flows().filter((f) => f.id), files = State.files().filter((f) => !f.fixed && !f.awaited);
    const covers = h('span.ov-covers.num', { title: 'All ' + inWords(flows.length) + ' flows, ' + fmt.plural(files.length, 'file') + ' a day' }, fmt.plural(flows.length, 'flow') + ' · ' + fmt.plural(files.length, 'file') + ' a day');
    const line = h('div.ov-counts', { role: 'group', 'aria-label': month.name + ', its days' }, pill, monthStrip(month, said), h('div.ov-mrow', null, keys, covers));
    const lightBy = (t) => { const b = t && t.closest ? t.closest('.ov-count') : null; lightDays(b ? daysOfCount(month, b.dataset.count) : view.lit ? daysOfCount(month, view.lit) : null); };
    line.addEventListener('pointerover', (e) => lightBy(e.target));
    line.addEventListener('pointerleave', () => lightBy(null));
    line.addEventListener('focusin', (e) => lightBy(e.target));
    line.addEventListener('focusout', (e) => { if (!line.contains(e.relatedTarget)) lightBy(null); });
    line.addEventListener('click', function (e) {
      const b = e.target.closest('.ov-count'); if (!b) return;
      if (b.dataset.count === 'waits' && toDay) { show({ day: toDay, side: 'day' }); return; }
      view.lit = view.lit === b.dataset.count ? null : b.dataset.count;
      line.querySelectorAll('.ov-count[aria-pressed]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.count === view.lit)));
      lightBy(view.lit ? b : null);
    });
    view.at.counts = line;


    return h('header.ov-mhead', null,
      h('div.ov-mtop', null,
        h('h2.ov-mname', { id: 'ov-month' }, month.name),
        h('div.ov-mnav', { role: 'group', 'aria-label': 'Month' }, step(before, 'chevron-left', 'month-prev', 'PageUp'), step(after, 'chevron-right', 'month-next', 'PageDown')),
        h('span.ov-mseg', null, seg)),
      line, cellsHead(month));
  }

  /** Under the counts and what the page covers, over the weekday names: a key to the cells' marks, where a try gives
   *  one (it is asked again when the calendar gives way to the timeline, ctx.mode saying which shows). */
  function cellsHead(month) {
    if (!partOf('cellsHead')) { view.at.cellsHead = null; return null; }
    const el = h('div.ov-cells-head', { 'data-part': 'cells-head' });
    view.at.cellsHead = el;
    fillCellsHead(month);
    return el;
  }
  function fillCellsHead(month) {
    const el = view.at.cellsHead;
    if (!el) return;
    const own = tryPart('cellsHead', { month, mode: view.p.mode, small: narrow() });
    App.put(el, own);
    el.hidden = !own;
  }

  /** Under the two cards, as wide as both, where a try gives something: drawn again whenever the selection changes. */
  function foot() {
    if (!partOf('foot')) { view.at.foot = null; return null; }
    const el = h('div.ov-foot', { 'data-part': 'foot' });
    view.at.foot = el;
    fillFoot();
    return el;
  }
  function fillFoot() {
    const el = view.at.foot;
    if (!el) return;
    const own = tryPart('foot', { day: dayOf(view.p.day), date: view.p.day, month: view.month, face: faceOf(view.p), mode: view.p.mode, stacked: stacked() });
    App.put(el, own);
    el.hidden = !own;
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
    const marks = ticksOfCell(day);
    // the inside, as fresh nodes each time it is asked for (a try may take some and leave others)
    const charts = [];
    const pieces = function () {
      const strip = here && marks.length ? Charts.ticks(marks, small ? { height: 8 } : undefined) : null;
      if (strip) charts.push(strip);
      const numeral = h('span.ov-day-n.num', null, day.dom), flag = flagged ? Kit.icon('flag', { size: 12, cls: 'ov-day-flag' }) : null;
      return { top: h('span.ov-day-top', null, numeral, flag), numeral, flag, glyph: needed(day) ? glyph(day) : null,
        today: day.isToday ? h('span.ov-day-now', null, 'Today') : null, chart: strip, strip: strip ? h('span.ov-day-ticks', null, strip) : null };
    };
    const inside = (p) => [p.top, p.glyph, p.today, p.strip];
    let own = null;
    if (partOf('cell')) {
      own = tryPart('cell', { day, date: day.d, month, index: i, small: !!small, ticks: marks, pieces: pieces(),
        base: () => fragment(inside(pieces())) });
    }
    // today is marked as today on every morning: where a part's cell leaves out its label (a quiet today), the page puts
    // it back, at the cell's foot, and the cell carries data-quiet-today for its ring (home.css, the look)
    const quietToday = !!day.isToday && !needed(day) && day.tone !== 'bad';
    const kids = own ? [own, quietToday && !own.querySelector('.ov-day-now') ? h('span.ov-day-now.ov-day-now-q', null, 'Today') : null] : inside(pieces());
    const button = h('button.ov-day', {
      type: 'button', tabindex: '-1', 'data-act': 'day', 'data-day': day.d, 'data-out': day.outcome, 'data-row': at.row, 'data-col': at.col,
      'data-raised': needed(day), 'data-today': !!day.isToday, 'data-quiet-today': quietToday ? '' : null, 'data-tone': day.tone === 'bad' ? 'bad' : null, 'data-later': !here,
      'aria-label': nameOfDay(day), 'aria-pressed': here ? String(view.p.day === day.d) : null, 'aria-disabled': here ? null : 'true',
      style: { gridColumn: at.col + 1, gridRow: at.row + 1 },
    }, kids);
    // the strips that stand in the cell light a file pointed at (onFile); those a try left out are not on the page
    charts.forEach((c) => { if (button.contains(c)) view.at.ticks.push(c); });
    return button;
  }

  /** The month as a calendar: weeks from Monday; under a young month, the month before. */
  function calendar(month) {
    const rows = rowsOf(month), live = lastLiveRow(month), young = isYoung(month);
    view.at.ticks = [];
    const grid = h('div.ov-grid', { role: 'group', 'aria-labelledby': 'ov-month', 'data-young': young });
    const tracks = [];
    for (let r = 0; r < rows; r++) tracks.push(r > live ? 'var(--ov-row-small)' : 'var(--ov-row)');           // a week wholly to come is a short row
    grid.style.gridTemplateRows = tracks.join(' ');
    fill(grid, month, false);
    wireDays(grid);
    view.at.grid = grid;
    const dow = h('div.ov-dow', { 'aria-hidden': 'true' }, ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((w) => h('span', null, w)));
    return h('div.ov-cal', null, dow, grid, young ? monthBefore(month) : null);
  }

  /** A grid's days and the empty cells that keep the hairline between weeks whole. What was going on is not drawn on
   *  the days (rulings 15 of the third round: a bar on a cell's top edge read as a tile cut off): the Timeline's Going
   *  on row, the panel's chip and the day's hover card tell it. */
  function fill(grid, month, small) {
    const rows = rowsOf(month);
    for (let n = 0; n < rows * 7; n++) {
      const i = n - month.lead;
      if (i >= 0 && i < month.days.length) continue;
      grid.append(h('i.ov-blank', { 'aria-hidden': 'true', 'data-row': Math.floor(n / 7), style: { gridColumn: (n % 7) + 1, gridRow: Math.floor(n / 7) + 1 } }));
    }
    month.days.forEach((day, i) => grid.append(cell(month, day, i, small)));
  }

  /** The month before, under a month still young: its name and sentence, then its weeks as a smaller calendar of the
   *  same seven columns. */
  function monthBefore(month) {
    const before = State.months().find((m) => m.month === month.before.month);
    if (!before) return null;
    const m = State.month(before.month);
    const grid = h('div.ov-grid.ov-bgrid', { role: 'group', 'aria-label': before.name });
    grid.style.gridTemplateRows = 'repeat(' + rowsOf(m) + ', var(--ov-row-before))';
    fill(grid, m, true);
    wireDays(grid);
    view.at.bgrid = grid;
    view.at.before = m;
    const head = h('button.ov-before-h', { type: 'button', 'data-act': 'month-before', 'aria-label': before.name + ': ' + before.card.said + '. Open it', onclick: () => show({ ym: before.month }) },
      h('b', null, before.name), h('span', null, before.card.said), Kit.icon('chevron-right', { size: 14, cls: 'ov-go' }));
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
    const host = grids().find((g) => g.querySelector('[data-day="' + d + '"]'));
    const to = host && host.querySelector('[data-day="' + d + '"]');
    if (!to) return false;
    grids().forEach((g) => g.querySelectorAll('[data-day][tabindex="0"]').forEach((c) => { c.tabIndex = -1; }));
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
    show({ ym: to.month });
  }

  /** Pointing at a day, the arrow keys, and a press: the same for the calendar's cells and the timeline's. */
  function wireDays(host) {
    const dayAt = (target) => { const c = target && target.closest ? target.closest('[data-day]') : null; return c && host.contains(c) ? c : null; };
    host.addEventListener('pointerover', (e) => { if (view.quiet) return; const c = dayAt(e.target); if (e.pointerType !== 'touch') App.set('hover:day', c ? c.dataset.day : null); });
    host.addEventListener('pointerleave', () => App.set('hover:day', null));
    host.addEventListener('focusin', (e) => { const c = dayAt(e.target); if (c) App.set('hover:day', c.dataset.day); });
    host.addEventListener('focusout', (e) => { if (!host.contains(e.relatedTarget)) App.set('hover:day', null); });
    host.addEventListener('click', (e) => { const c = dayAt(e.target); if (c && c.getAttribute('aria-disabled') !== 'true') select(c.dataset.day, true); });
    host.addEventListener('keydown', function (e) {
      const c = dayAt(e.target);
      if (!c) return;
      // Enter on a day opens it, expanded (in the expanded day, Enter on another day takes it there)
      if (e.key === 'Enter' && !e.altKey && !e.ctrlKey && !e.metaKey && c.getAttribute('aria-disabled') !== 'true') {
        e.preventDefault();
        if (isOpen()) select(c.dataset.day, true); else expand(c.dataset.day, 'day');
        return;
      }
      const d = c.dataset.day, monday = (date.dow(d) + 6) % 7, wide = host.classList.contains('ov-tl');
      const to = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: wide ? 0 : -7, ArrowDown: wide ? 0 : 7, Home: -monday, End: 6 - monday }[e.key];
      if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); stepMonth(e.key === 'PageUp' ? -1 : 1, d); return; }
      if (to === undefined || to === 0) return;
      e.preventDefault();
      const all = date.days(date.month(d)), want = date.add(d, to);
      // at a month's edge the left and right arrows go on to the day before or after and turn the month, where the
      // record has that month (rulings-5, 21); the other keys stay inside the month
      if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && (want < all[0] || want > all[all.length - 1])) {
        const to2 = dayStep(d, to);
        if (to2) pick(to2, date.month(to2));
        return;
      }
      const at = want < all[0] ? all[0] : want > all[all.length - 1] ? all[all.length - 1] : want;
      // one day is current (rulings-3 18): the arrows move the day picked, and the panel or the open day follows; the
      // focus ring and the picked day never mark two days. A day still to come takes the focus alone (it has nothing
      // to show) is not stepped onto: the focus stays where it is.
      const day = dayOf(at);
      if (!day || !arrived(day)) return;
      focusDay(at);
      if (at !== view.p.day) pick(at);
    });
    // The card opens beside the day, its top at the cell's top, never over the week above it (round 5, page-round1
    // "parts/cell": a card over the row above hid its names): to the right of the week's first four days, to the left
    // of the last three, so that it reaches into the month and not out of it; a day of the timeline's, above it.
    CARD_AT.forEach((at) => Kit.hovercard(host, dayCard, { within: at[0], placement: at[1], width: 296 }));
  }
  const CARD_AT = [
    ['.ov-day:is([data-col="0"], [data-col="1"], [data-col="2"], [data-col="3"])', 'right-start'],
    ['.ov-day:is([data-col="4"], [data-col="5"], [data-col="6"])', 'left-start'],
    ['.ov-tl-day', 'top'],
  ];

  /** A press on a day: it becomes the selected day, and the panel shows it. The month on show stays. */
  function select(d, fromCalendar) {
    const day = dayOf(d);
    if (!day || !arrived(day)) return;
    // the day expanded: another day takes its place, its own cause open (the file a person opened was that day's); where
    // the room holds the day open always, the address keeps no step for it (the day alone, as beside the month)
    if (isOpen()) { if (d !== view.p.day) show({ day: d, ym: null, open: dayOpen(), tab: null }); return; }
    // the day on show pressed again: it opens (the second press is the drill)
    if (d === view.p.day && view.p.chosen && faceOf(view.p) === 'day') { expand(d, 'day'); return; }
    view.scrollPanel = !!fromCalendar && stacked();
    show({ day: d, ym: view.p.ym, side: null });
  }
  /** The arrow keys' pick: the day under the focus becomes the day picked, the panel (or the open day) following; the
   *  focus stays on that day's cell after the redraw. Never a drill: the day beside the month stays beside it. */
  function pick(d, ym) {
    view.refocus = d;
    if (isOpen()) { show({ day: d, ym: null, open: dayOpen(), tab: null }); return; }
    show({ day: d, ym: ym || view.p.ym, side: null });
  }

  // ------------------------------------------------------------------------------------------- a day's card ----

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
    return small ? strip : h('span.ov-strip', null, strip, h('span.ov-cap', null, 'A mark a day of ' + fmt.monthName(date.month(day.d))));
  }

  const marksOf = (day) => day.events.map((e) => h('div.ov-hc-mark', null, h('i.ov-mk-ev'), h('span', null, e.name)))
    .concat(day.changes.filter((c) => c.role === 'from').map((c) => h('div.ov-hc-mark', null, Kit.icon('flag', { size: 12 }), h('span', null, c.said))));

  /**
   * A day's hover card, a preview. Its inside is a part's (OverviewParts.card, with the day's State.cell); by default,
   * the day's word with its glyph and the short name of what was off, and nothing else. A day to come shows what is
   * planned on it (an event, a rule change). The selected day, told in the panel, has none.
   */
  function dayCard(el, anchor) {
    // just back from the expanded day, the pointer still resting where it pressed: no card until it moves (rulings-4 15)
    if (view.quiet) return null;
    const d = anchor.dataset.day, day = dayOf(d);
    if (!day || (d === view.p.day && anchor.matches('.ov-day, .ov-tl-day, .ov-wk-day'))) return null;
    if (!arrived(day)) {
      const marks = marksOf(day);
      return marks.length ? [h('div.k-hc-top', null, h('span', null, day.label), Kit.state.day(day, { size: 'sm' })), h('div.ov-hc-marks', null, marks)] : null;
    }
    let cell = null;
    try { cell = State.cell(d); } catch (e) { cell = null; }
    const own = partOf('card') ? tryPart('card', { day, date: d, cell }) : null;
    const inside = own || cardOf(day, cell);
    // what was going on that day, which the cell itself no longer draws (rulings 15 of the third round): its mark and its
    // name under the card's own inside, unless the part already says it
    const said = own && own.nodeType && own.querySelector && own.querySelector('.ov-mk-ev');
    const going = !said && day.events.length ? h('div.ov-hc-marks', null, day.events.map((e) => h('div.ov-hc-mark', null, h('i.ov-mk-ev'), h('span', null, e.name)))) : null;
    if (!going) return inside;
    return (Array.isArray(inside) ? inside : [inside]).concat(going);
  }
  /** The default inside of a day's hover card: the day, its one word with its glyph; what was off by its short name. */
  function cardOf(day, cell) {
    const word = cell && cell.say ? cell.say : day.word;
    const lead = cell && cell.lead ? cell.lead : null;
    const top = h('div.k-hc-top.ov-hc-top', null, h('span.num', null, day.label),
      h('span.ov-hc-word', { 'data-tone': toneOf(day) }, needed(day) ? glyph(day, 14) : Kit.icon('s-normal', { size: 14, cls: 'ov-glyph' }), h('b', null, word)));
    if (!lead) return [top];
    const icon = lead.about.kind === 'file' ? 's-file' : lead.about.kind === 'table' ? 's-output' : 's-step';
    const more = cell.more ? h('span.ov-hc-more.num', null, '+' + fmt.n(cell.more)) : null;
    return [top, h('div.ov-hc-what', { title: lead.about.name + (lead.said ? ': ' + lead.said : '') }, Kit.icon(icon, { size: 14 }), h('b', null, lead.about.short || lead.about.name), more)];
  }

  // ======================================================================================== the panel: Day ====

  const STEP_ICONS = { held: 's-paused', sent: 'rotate-cw', published: 's-normal', ranAgain: 'refresh-cw', restated: 's-decided', noted: 'clock' };
  // a decision's how, in the cell foot's glyphs (rulings 13): kept back the hatched box, filled the half box
  const OPTION_ICONS = { fill: 's-filled', dont: 's-kept', accept: 's-decided', asis: 's-decided' };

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
      pic: held && !waits ? smallPicture(day) : null,
      who: s.who ? s.who.name : null, when: s.who && s.after ? 'after ' + s.after : null,
      tone: held ? (waits ? 'bad' : 'ink') : s.out && i === lastOut && !waits ? 'ok' : s.kind === 'decided' || s.kind === 'restated' ? 'ink' : null,
      open: held && waits && i === all.length - 1,
    };
  }

  /** The outputs that wait, said by name: the data product's first, then the rest. */
  function waitNames(d, waited) {
    const list = (State.outputs(d).list || []).filter((o) => o.state === 'waiting');
    const ids = (waited && waited.outputs || []).map((o) => o.id);
    const named = list.filter((o) => !ids.length || ids.indexOf(o.id) >= 0);
    const product = named.filter((o) => o.section === 'Product').concat(named.filter((o) => o.section !== 'Product'));
    return product.length ? product.map((o) => o.name) : (waited && waited.outputs || []).map((o) => o.name);
  }
  const namesSaid = (names) => (names.length > 2 ? names.slice(0, 2).join(', ') + ' and ' + fmt.n(names.length - 2) + ' more' : names.join(' and '));

  /** How long a day has waited, in a few words ("15 min", "5 days"). */
  const waitedFor = (day) => (day.since ? fmt.span(date.minutes(day.since, State.now())) : '');

  /** A section of the panel: a small label in sentence case, then what it holds. */
  const sec = (label, kids, attrs) => h('section.ov-sec', attrs || null, label ? h('h3.ov-sec-h', null, label) : null, kids);

  /** What a day's cause found, in the record's words, without the name of what it was found in where the record's
   *  sentence starts with it: Why names that ("Platform impact: platform log-dc on 9.1% of rows, usually 10–13%" →
   *  "Platform log-dc on 9.1% of rows, usually 10–13%"). The headline never names what was off twice. */
  function foundOf(cause) {
    const said = String(cause.human || ''), names = [cause.name, cause.short].filter(Boolean);
    const hit = names.find((n) => said.indexOf(n + ': ') === 0);
    return hit ? upper(said.slice(hit.length + 2)) : said;
  }

  /** The headline's two parts for a day: the verdict's for the day it is about, else built from the day itself. */
  function headParts(day) {
    const v = view.v;
    // the second half is State's short words (rulings 5 of the second round): what moved and which way, at most six
    // words and one number ("Backups: Completed down 30 points"); the picture under it has the rest
    if (v && v.day && v.day.d === day.d && v.lead) return { lead: v.lead, detail: v.brief || shortHalf(v.detail) };
    const said = String(day.said || day.word || '');
    const at = said.indexOf(': ');
    if (day.cause && day.cause.brief) return { lead: at > 0 ? said.slice(0, at) : said, detail: day.cause.brief };
    const parts = day.cause ? { lead: at > 0 ? said.slice(0, at) : said, detail: foundOf(day.cause) }
      : at > 0 ? { lead: said.slice(0, at), detail: upper(said.slice(at + 2)) } : { lead: said, detail: null };
    // Any other day: the bold clause, and at most one short second half (rulings 4 and 12): a learned test's plain
    // sentence, or a few words; a finding's figures are the picture's, so a longer half leaves the headline
    return { lead: parts.lead, detail: shortHalf(parts.detail) };
  }
  const LEARNED_HALF = /^(Rows look unlike earlier days|The day as a whole looks unlike earlier days)\.?$/;
  function shortHalf(text) {
    if (!text) return null;
    if (LEARNED_HALF.test(text)) return text;
    return text.split(/\s+/).length <= 5 && !/\d/.test(text) ? text : null;
  }

  /** The day as its cell says it ("Wed Mar 27 · Today", "Wed Mar 27 · waiting 5 days"): the Day tab's own words. */
  function dayTitle(day) {
    const now = waitsNow(day), long = now ? waitedFor(day) : '';
    return day.label + (day.isToday ? ' · Today' : now && long ? ' · waiting ' + long : '');
  }
  /** The selected day's state, at the right end of the panel's head, with how long it has waited today. */
  function dayState(day) {
    const now = waitsNow(day), long = now ? waitedFor(day) : '';
    // one pill on every day (rose and filled where it waits now; else an outline in the state's colour, its glyph and
    // its one word: the cell's own, "Corrected", "Unusual", "As is"); the long words are its title
    let say = day.word;
    try { const c = State.cell(day.d); if (c && c.say) say = c.say; } catch (e) { /* the day's own word */ }
    // one glyph a state (rulings 13): a day kept back was decided, so its pill wears the ticked box; "kept back" is how
    const pill = Kit.state(day.outcome === 'kept' ? 'decided' : day.outcome || day.state, { size: 'sm', now, word: now ? undefined : say });
    pill.classList.add('ov-p-pill');
    pill.title = day.word + (day.mark && day.mark !== day.word ? ' · ' + day.mark : '');
    // beside the month, the way into the day, expanded (in the expanded day the masthead has the way back instead)
    const grow = !isOpen() && arrived(day) ? Kit.button('Open the day', { kind: 'ghost', sm: true, iconOnly: true, icon: 'maximize-2', act: 'day-expand', onClick: () => expand(day.d, 'day') }) : null;
    return h('span.ov-p-state', null, backPill(day.d), pill, now && day.isToday && long ? h('span.ov-p-clock.num', null, long) : null, grow);
  }

  /**
   * Where another day waits than the one on show, the way back to it is a mark in the masthead's row (rulings 3 of the
   * second round): a small rose pill, the pause glyph and the day's numeral, a button named in its title and accessible
   * name ("Wed Mar 27 still waits: back to it"). Nothing stands between the masthead and the headline.
   */
  function backPill(d) {
    const w = (State.waiting() || []).find((x) => x.d !== d);
    if (!w) return null;
    const said = w.label + ' still waits: back to it';
    return h('button.ov-p-back', { type: 'button', 'data-act': 'back-to-waiting', 'aria-label': said, title: said, onclick: () => show({ day: null, side: null }) },
      Kit.icon('s-paused', { size: 12 }), h('span.num', null, dom(w.d)));
  }

  /** What the day reaches: what readers see, what waits; who decided, and what was going on. */
  function reach(day, isV) {
    const v = view.v, now = waitsNow(day);
    // what was going on: a chip, its mark and at most four words (rulings 4); its name and why on hover, focus and to a
    // screen reader
    const going = (day.events || []).map(function (e) {
      const whole = e.name + (e.note ? ': ' + e.note : '');
      const el = h('span.ov-going.ov-chip', { tabindex: '0', role: 'img', 'aria-label': 'Going on: ' + whole, 'data-kind': 'event' }, h('i.ov-mk-ev'), h('span', null, e.short || e.name));
      Kit.tip(el, whole);
      return el;
    });
    // A day that waits now (or the verdict's day): what readers see and what waits, said once as the screen's lead
    if (now || isV) {
      const readers = isV ? v.readersSaid : day.readers ? day.readers.said : null;
      const lead = h('p.ov-lead', null, readers ? h('span', null, sentence(readers).replace(/\.$/, '')) : null);
      const more = (el) => App.add(lead, lead.childNodes.length ? h('span.ov-dot', { 'aria-hidden': 'true' }) : null, el);
      if (now && day.waited && day.waited.n) more(Kit.waits(day.waited.n, waitNames(day.d, day.waited), { text: 'of ' + fmt.n(day.waited.of) + ' wait' }));
      return [lead.childNodes.length ? lead : null, going.length ? h('p.ov-chips', null, going) : null];
    }
    // Any other day that was held (ruling 12): no sentences. A chip carries the day readers had meanwhile ("Sun 10";
    // "filled" where the first thing that went out was a fill, which is not "kept"), its sentence its title; who
    // decided, when and why are on the day's time line (initials on the decision's mark, the rest in its title and
    // behind its press).
    const r = day.readers, done = day.done;
    if (!r || !r.then || !r.day) return [going.length ? h('p.ov-chips', null, going) : null];
    const fill = done ? done.steps.find((x) => x.out && x.option === 'fill') : null;
    const firstOut = done ? done.steps.find((x) => x.out) : null;
    const filled = !!fill && fill === firstOut;
    const had = filled && fill.from ? fill.from : r.day;
    const title = r.then + (filled ? ' ' + fill.text + '.' : '');
    const chip = h('span.ov-chip.num', { 'data-kind': filled ? 'filled' : 'kept', tabindex: '0', role: 'img', 'aria-label': title },
      Kit.icon(filled ? 's-filled' : 'eye', { size: 12 }), h('b', null, fmt.wd(had)), filled ? h('span', null, 'filled') : null);
    Kit.tip(chip, title);
    return [h('p.ov-lead.ov-chips', null, chip, going)];
  }

  /** Why: the file and the flow it belongs to (where the problem is), its picture at the panel's width, a sentence. */
  function why(day) {
    const c = day.cause;
    if (!c) return null;
    const file = c.file ? State.file(c.file, day.d) : null;
    const output = !file && c.kind === 'output' ? State.output(c.id, day.d) : null;
    const flowName = (file && file.flowName) || c.flowName || (output && output.flowName) || '';
    const tone = waitsNow(day) ? undefined : 'ink';
    const sent = day.waitsFor === 'sent' ? (day.versions || []).filter((x) => x.is === 'sent' && !x.published).pop() : null;
    // under a mix the picture and the headline say the share; the file's own sentence is about its rows, a second matter
    const said = file && !(file.picture && file.picture.kind === 'mix') ? file.said : null;
    const kids = function () {
      const link = h('button.ov-where', { type: 'button', 'data-act': 'hold-cause', 'aria-label': 'Open ' + c.name + (flowName ? ', in ' + flowName : ''), onclick: () => openPanel(c.subject) },
        Kit.icon(file ? 's-file' : c.kind === 'step' ? 's-step' : 's-output', { size: 14 }), h('b', null, c.name),
        flowName ? h('span', null, flowName) : null, Kit.icon('chevron-right', { size: 14, cls: 'ov-go' }));
      const picture = file ? (file.picture && file.picture.kind === 'mix' ? Charts.picture(file, { max: 2, tone }) : Charts.picture(file, { size: 'hero', height: 104, tone }))
        : output ? outputPicture(output, day) : null;
      return [link,
        sent ? h('p.ov-note-line', null, Kit.icon('rotate-cw', { size: 14 }), h('span.num', null, 'Sent again ' + fmt.wd(date.of(sent.at)) + ', ' + fmt.time(sent.at))) : null,
        picture ? h('div.ov-pic', null, picture) : null,
        said ? h('p.ov-pic-said', null, sentence(upper(said.replace(/ · /, ', ')))) : null];
    };
    const own = partOf('why') ? tryPart('why', partCtx(day, { base: () => fragment(kids()) })) : null;
    return sec('Why', own || kids(), { 'data-part': 'why' });
  }

  /** The context of a part of the day face (why, waits, extra): the day, and what why() works from. */
  function partCtx(day, more) {
    const c = day.cause || null, file = c && c.file ? State.file(c.file, day.d) : null;
    const output = c && !file && c.kind === 'output' ? State.output(c.id, day.d) : null;
    const cause = c ? { record: c, file, output, flowName: (file && file.flowName) || c.flowName || (output && output.flowName) || '',
      picture: file ? file.picture || null : null, said: file ? file.said || null : null, tone: waitsNow(day) ? 'bad' : 'ink' } : null;
    return Object.assign({ day, date: day.d, cause, waitsNow: waitsNow(day) }, more);
  }

  /** What waits: the outputs as squares, the ones that wait named. For a day decided: what it held back, how long. */
  function waits(day) {
    const now = waitsNow(day), w = day.waited;
    let o = State.outputs(day.d);
    // A file sent again: the day's outputs are out (the fill's) and the same ones wait in their corrected version, so
    // the squares mark the ones the day's own count names.
    if (now && w && w.n && !o.waiting && (w.outputs || []).length) {
      const ids = w.outputs.map((x) => x.id);
      o = Object.assign({}, o, { waiting: w.n, list: (o.list || []).map((x) => (ids.indexOf(x.id) >= 0 ? Object.assign({}, x, { state: 'waiting', word: 'Waits' }) : x)) });
    }
    const squares = () => h('button.ov-sq', { type: 'button', 'data-act': 'hold-outputs', 'aria-label': (o.waiting ? fmt.n(o.waiting) + ' of ' + fmt.plural(o.of, 'output') + ' wait' : fmt.n(o.published) + ' of ' + fmt.plural(o.of, 'output') + ' published') + '. Open the outputs',
      onclick: () => go('outputs', { date: day.d }) }, Charts.squares(o));
    const part = (kind, label, kids) => {
      const own = partOf('waits') ? tryPart('waits', partCtx(day, { kind, label, outputs: o, waited: w || null, waitNames: () => waitNames(day.d, w), base: () => fragment(kids()) })) : null;
      return sec(label, own || kids(), { 'data-part': 'waits' });
    };
    if (now && w && w.n) {
      return part('waits', 'What waits', () => [squares(), h('p.ov-sq-said', null, h('b', null, namesSaid(waitNames(day.d, w))), h('span', null, ' wait; ' + fmt.n(w.others) + ' went out.'))]);
    }
    // Past the wait every square is published, and a grid of them all alike says nothing: the words and a line to Outputs.
    if (w && w.n) {
      const done = day.done, held = done && done.after ? ' Held ' + done.after + '.' : '';
      return part('held', 'What it held back', () => [h('p.ov-sq-said.ov-ink', null, sentence(upper(w.said)) + held), outLine(day)]);
    }
    return part('out', 'What went out', () => outLine(day));
  }
  /** What went out on a day, as one line that opens Outputs on it. */
  function outLine(day) {
    const o = State.outputs(day.d), all = o.published === o.of;
    return h('button.ov-out', { type: 'button', 'data-act': 'hold-outputs', 'aria-label': fmt.n(o.published) + ' of ' + fmt.plural(o.of, 'output') + ' published. Open the outputs', onclick: () => go('outputs', { date: day.d }) },
      Kit.icon(all ? 's-normal' : 's-notpublished', { size: 14 }), h('span.num', null, fmt.n(o.published) + ' of ' + fmt.plural(o.of, 'output') + ' published'), Kit.icon('chevron-right', { size: 14, cls: 'ov-go' }));
  }

  /**
   * The way to act, last: the recommendation (a part's picture of the choice where one is registered, else a sentence), then Decide, with one link to the pipeline on that day.
   * See why and Open the day went to the same place, so a day says one of them: See why while it waits (the pipeline
   * opens on what holds it), Open the day otherwise.
   */
  function act(day) {
    const now = waitsNow(day), d = day.d;
    // beside the month, See why and Open the day open the day where it stands, expanded (the drill); in the expanded
    // day, the one link goes on to the pipeline on that day
    const toDay = isOpen() ? (App.view('pipeline') ? Kit.link('Open in Pipeline', { arrow: true, act: 'day-pipeline', onClick: () => go('pipeline', { date: d }) }) : null)
      : now && day.cause ? Kit.link('See why', { arrow: true, act: 'see-why', onClick: () => expand(d, 'day') })
      : Kit.link('Open the day', { arrow: true, act: 'story-open-day', onClick: () => expand(d, 'day') });
    if (now) {
      // the recommendation, said once: a part's picture of the choice placed ON the line (OverviewParts.choice), else
      // the kit's line in words
      const pic = day.decidable && day.recommended && partOf('choice')
        ? tryPart('choice', { day, date: d, choices: day.choices || [], recommended: day.recommended }) : null;
      // focusing the choice shows no tooltip and no sentence (rulings 20): the recommendation's reason is behind See why
      // (its title, and the pipeline it opens on what holds the day)
      const rec = !day.decidable || !day.recommended ? null
        : pic ? h('div.ov-rec.ov-rec-pic', null, pic)
        : h('p.ov-rec', null, Kit.will('Recommended:', day.recommended.label));
      if (rec && day.recommended.why && toDay && toDay.setAttribute) toDay.setAttribute('title', day.recommended.why);
      const button = day.decidable ? Kit.button('Decide', { kind: 'primary', keys: 'D', act: 'decide', onClick: () => openSheet('decide', { date: d }).then((r) => { if (r && view.root && view.root.isConnected) show({ day: d, side: 'day' }); }) })
        : h('p.ov-note-line', null, Kit.icon('info', { size: 14 }), day.choicesNote || '');
      return h('div.ov-act', null, rec, h('div.ov-acts', null, button, toDay));
    }
    return h('div.ov-act', null, h('div.ov-acts', null, toDay));
  }

  /**
   * The day as a time line: one line from the first arrival to now (or to the day's last step), a mark at each step
   * the record has (files arrived, held, decided by whom, filled, sent again, published) in that step's shape and
   * colour, its time under it. Within a calendar day the gaps are to scale; a later calendar day comes after a drawn
   * break with its day under it. A decision says how long after the day was held it came ("+3 h", "+47 h": both from
   * the hold, as the record counts them, State.day's done.steps). Words are labels and numbers; the steps as told are
   * the press beside it. Returns { el, said } or null where the day has no step.
   */
  function timeLine(day, compact, noWho) {
    const told = (day.timeline || []).slice();
    if (!told.length) return null;
    // the hold's mark says what the record holds (rulings 6): the file that held the day and its checks that held, by
    // their short names ("Held by Access reviews: Rows, Scope"), else the record's own words for the hold
    const holders = (function () {
      const c = day.cause, list = c && c.file ? State.tests(c.file, day.d) : null;
      return list ? list.filter((t) => t.state === 'held').map((t) => t.short || t.id) : [];
    })();
    const heldSaid = (x) => {
      if (day.cause && holders.length) return 'Held by ' + day.cause.name + ': ' + holders.join(', ');
      const said = String(x.text || '').split(/(?<=\.)\s+/).find((t) => /^Held by /.test(t));
      return said ? said.split(':')[0].replace(/\.$/, '') : 'Held';
    };
    const now = waitsNow(day) ? State.now() : null;
    const ms = (iso) => Date.parse(iso);
    const heldAt = (told.find((x) => x.kind === 'held') || {}).at || null;
    const doneAt = {};
    ((day.done && day.done.steps) || []).forEach((x) => { doneAt[x.at] = x; });
    // the marks, in time order: each step, then now where the day waits
    const marks = told.map((x) => {
      const did = doneAt[x.at] || null;
      const fromHeld = did && did.afterMinutes !== null && did.afterMinutes !== undefined ? did.afterMinutes : heldAt && x.kind !== 'held' && (x.kind === 'decided' || x.out) ? Math.round((ms(x.at) - ms(heldAt)) / 60000) : null;
      const kind = x.kind === 'decided' ? 'decided' : x.kind === 'held' ? 'held' : x.kind === 'sent' ? 'sent' : x.out || x.kind === 'published' ? 'out' : x.kind;
      const first = (x.text || '').split(/(?<=\.)\s+/)[0].replace(/\.$/, '');
      return { at: x.at, t: ms(x.at), time: x.time, kind, step: x, who: x.who ? x.who.name : null, option: x.option || null, fromHeld,
        title: did ? did.text : kind === 'held' ? (/^\d+ files? arrived$/.test(first) ? first + ' · ' : '') + heldSaid(x) : first };
    });
    if (now) marks.push({ at: now, t: ms(now), time: fmt.time(now), kind: 'now', step: null, who: null, fromHeld: null, title: 'Now' });
    // the compact line where its marks would touch (rulings 19 of the third round): the persons' discs give way (a
    // decision's who), the states' glyphs and the break stay; the steps as told still say who, a press away
    if (compact && noWho) for (let i = marks.length - 1; i >= 0; i--) if (marks[i].kind === 'decided' && marks[i].who && marks.length > 2) marks.splice(i, 1);
    // calendar days: within one, to scale; between two, a break
    const groups = [];
    marks.forEach((m) => { const d = date.of(m.at), g = groups[groups.length - 1]; if (g && g.d === d) g.marks.push(m); else groups.push({ d, marks: [m] }); });
    const MIN = 12, GAP = compact ? 14 : 15;            // per cent of the line: a day with one mark, the least room between two marks
    const spans = groups.map((g) => g.marks[g.marks.length - 1].t - g.marks[0].t);
    const total = spans.reduce((a, b) => a + b, 0);
    // a break (its day above it) takes a third of the line; where no calendar day has two marks, the breaks share it all
    const BREAK = groups.length < 2 ? 0 : total ? 34 : 100 / (groups.length - 1);
    const lone = groups.filter((g, i) => !spans[i]).length;
    const share = 100 - BREAK * (groups.length - 1) - (total ? lone * MIN : 0);
    let x = 0;
    groups.forEach((g, i) => {
      g.x = x;
      g.w = spans[i] ? share * spans[i] / total : total ? MIN : 0;
      g.marks.forEach((m) => { m.x = spans[i] ? g.x + g.w * (m.t - g.marks[0].t) / spans[i] : g.x; });
      x += g.w + BREAK;
    });
    // marks too close for their times to be read are moved apart, keeping their order, inside the line
    const all = marks;
    for (let i = 1; i < all.length; i++) if (all[i].x < all[i - 1].x + GAP) all[i].x = all[i - 1].x + GAP;
    const over = all.length ? all[all.length - 1].x - 100 : 0;
    if (over > 0) for (let i = all.length - 1; i >= 0; i--) { all[i].x -= over; if (i && all[i - 1].x > all[i].x - GAP) all[i - 1].x = all[i].x - GAP; }
    all.forEach((m) => { m.x = Math.max(0, Math.min(100, m.x)); });
    // the compact form is one line between its two end times: its marks in order, evenly, a break taking a place of its
    // own, so that no mark touches another or the break in a narrow panel (the times are its ends and its titles)
    if (compact && all.length > 1) {
      const slots = all.length - 1 + (groups.length - 1);
      let k = 0;
      all.forEach((m, i) => { if (i && date.of(m.at) !== date.of(all[i - 1].at)) k += 1; m.x = 100 * k / slots; k += 1; });
    }
    const pc =(v) => (Math.round(v * 100) / 100) + '%';
    const icon = { held: 's-paused', sent: 'rotate-cw', out: 's-normal', ranAgain: 'refresh-cw', restated: 's-decided', noted: 'clock' };
    const tone = (m) => (m.kind === 'held' ? (now ? 'bad' : 'ink') : m.kind === 'out' ? 'ok' : m.kind === 'now' ? 'now' : m.kind === 'decided' ? 'ink' : 'quiet');
    const kids = [];
    // the line: solid through each calendar day's steps; dashed from the last step to now
    groups.forEach((g, i) => {
      const a = g.marks[0].x, b = g.marks[g.marks.length - 1].x;
      const solidTo = now && i === groups.length - 1 ? (g.marks.length > 1 ? g.marks[g.marks.length - 2].x : a) : b;
      if (solidTo > a) kids.push(h('i.ov-tk-rail', { style: { left: pc(a), width: pc(solidTo - a) } }));
      if (now && i === groups.length - 1 && b > solidTo) kids.push(h('i.ov-tk-rail', { 'data-wait': '', style: { left: pc(solidTo), width: pc(b - solidTo) } }));
      if (i) {
        const prev = groups[i - 1].marks[groups[i - 1].marks.length - 1].x;
        const at = (prev + a) / 2;
        kids.push(h('i.ov-tk-rail', { 'data-gap': '', 'data-wait': now ? '' : null, style: { left: pc(prev), width: pc(a - prev) } }));
        kids.push(h('span.ov-tk-break', { style: { left: pc(at) }, title: fmt.day(g.d) }, h('i', { 'aria-hidden': 'true' }), compact ? null : h('span.ov-tk-day.num', null, fmt.wd(g.d))));
      }
    });
    // the last decision's mark carries who decided (their initials) and is the walkthroughs' .ov-fact
    const lastDecided = all.filter((m) => m.kind === 'decided' && m.who).pop() || null;
    all.forEach((m) => {
      const glyph = m.kind === 'decided' && m.who ? Kit.avatar(m.who, { size: 'sm' })
        : m.kind === 'now' ? h('i.ov-tk-now') : Kit.icon(m.kind === 'decided' ? OPTION_ICONS[m.option] || 's-decided' : icon[m.kind] || 'circle', { size: 12 });
      const above = m.fromHeld !== null && m.fromHeld !== undefined && m.fromHeld > 0 ? '+' + fmt.spanShort(m.fromHeld) : null;
      const why = m.step && m.step.why ? ' “' + m.step.why + '”' : '';
      const title = (date.of(m.at) !== day.d ? fmt.wd(date.of(m.at)) + ' ' : '') + m.time + ' · ' + m.title.replace(/\.$/, '') + (m.who ? ' · ' + m.who : '')
        + (above ? ' · ' + above + ' after the hold' : '') + why;
      // no count on the hold's mark: the strip of checks names the holds (rulings 6)
      kids.push(h('span.ov-tk-mk', { class: m === lastDecided ? 'ov-fact' : null, 'data-kind': m.kind, 'data-tone': tone(m), style: { left: pc(m.x) }, 'data-edge': m.x < 6 ? 'start' : m.x > 94 ? 'end' : null, title },
        above && !compact ? h('span.ov-tk-up.num', null, above) : null,
        h('span.ov-tk-dot', null, glyph),
        compact ? null : h('span.ov-tk-t.num', null, m.time)));
    });
    // a day of one step (its files arrived and went out at once): beside the mark, how many files, as the record says
    const oneStep = all.length === 1 && !compact ? /^(\d+) files? arrived/.exec(all[0].step && all[0].step.text || '') : null;
    if (oneStep) kids.push(h('span.ov-tk-files.num', { title: all[0].title }, Kit.icon('s-file', { size: 12 }), oneStep[1]));
    const said = all.map((m) => m.time + ' ' + (m.kind === 'now' ? 'now' : m.title.replace(/\.$/, '')) + (m.who && m.kind === 'decided' ? ', ' + m.who : '') + (m.fromHeld ? ', ' + fmt.spanShort(m.fromHeld) + ' after it was held' : '')).join('; ');
    const up = !compact && (groups.length > 1 || all.some((m) => m.fromHeld !== null && m.fromHeld !== undefined && m.fromHeld > 0));
    // its compact form keeps its first and last times as numbers at its two ends, the marks between them, so that its
    // label never touches its first mark (rulings 6)
    if (compact) {
      const end = (at, m) => h('span.ov-tk-end.num', { 'data-at': at, 'data-tone': m.kind === 'now' ? 'now' : null }, m.time);
      return { el: h('span.ov-tk', { 'aria-hidden': 'true', 'data-compact': '', 'data-slots': String(all.length > 1 ? all.length - 1 + (groups.length - 1) : 0), 'data-who': all.some((m) => m.kind === 'decided' && m.who) ? '' : null },
        end('start', all[0]), h('span.ov-tk-in', null, kids), all.length > 1 ? end('end', all[all.length - 1]) : null), said };
    }
    return { el: h('span.ov-tk', { 'aria-hidden': 'true', 'data-up': up ? '' : null, 'data-lone': oneStep ? '' : null }, kids), said };
  }

  /** The day so far: its time line, a press away from its steps as they are told (who and why in their words); Compare versions. */
  function soFar(day) {
    const steps = (day.timeline || []).map((s, i, all) => stepOf(day, s, i, all));
    let compare = null;
    if (day.versions.length > 1) {
      const sent = day.versions.filter((x) => x.file).pop();
      if (sent) compare = Kit.link('Compare versions', { icon: 'git-compare', act: 'story-compare', onClick: () => openSheet('compare', { file: sent.file, date: day.d }) });
    }
    const label = day.isToday ? 'Today so far' : 'The day';
    let line = timeLine(day, false);
    // a day of one step (its files arrived and went out) has nothing to open: the step would say the line again
    // (rulings 6), so its line stands alone, its words its accessible name
    const timeline = steps.length > 1 || steps.some((x) => x.text) ? Kit.timeline(steps, { dense: true }) : null;
    const open = !!view.sofarOpen;
    let sum = null;
    if (line && !timeline) sum = h('div.ov-sofar-sum.ov-tk-btn.ov-tk-still', { role: 'img', 'aria-label': label + ': ' + line.said }, line.el);
    if (line && timeline) {
      const id = 'ov-sofar-' + day.d;
      timeline.id = id;
      sum = h('button.ov-sofar-sum.ov-tk-btn', { type: 'button', 'data-act': 'story-steps', 'aria-expanded': String(open), 'aria-controls': id,
        'aria-label': label + ': ' + line.said + '. ' + (open ? 'Fold the steps' : 'The steps as told'),
        onclick: function () {
          // what is on screen decides (the fit may have opened the steps into free room); folding them by hand is kept
          view.sofarOpen = sum.getAttribute('aria-expanded') !== 'true';
          view.sofarFolded = !view.sofarOpen;
          timeline.removeAttribute('data-auto');
          sum.setAttribute('aria-expanded', String(view.sofarOpen));
          sum.setAttribute('aria-label', label + ': ' + line.said + '. ' + (view.sofarOpen ? 'Fold the steps' : 'The steps as told'));
          timeline.hidden = !view.sofarOpen;
          placeLine(false);
        } },
        line.el, Kit.icon('chevron-down', { size: 14, cls: 'ov-go' }));
      timeline.hidden = !open;
    }
    const el = h('section.ov-sec.ov-sofar', { 'data-part': 'so-far' },
      h('div.ov-sec-top', null, h('h3.ov-sec-h', null, label)),
      sum, line ? timeline : null,
      compare ? h('div.ov-acts', null, compare) : null);
    // Its compact form (ruling 11): with data-fit="compact" on the section, one line of 24 px, the marks on it and the
    // times in their titles, the press kept; drawn again whenever the attribute changes (whoever sets it).
    if (sum && root.MutationObserver) {
      let was = false;
      new root.MutationObserver(function () {
        const now = el.getAttribute('data-fit') === 'compact';
        if (now === was) return;
        was = now;
        let next = timeLine(day, now);
        if (!next) return;
        line.el.replaceWith(next.el);
        line = next;
        // at least 12 px between two marks of the compact line (a mark is 16 px): where its row is too short for that, it
        // is drawn again without the persons' discs (the accessible name keeps who decided)
        if (now && next.el.hasAttribute('data-who')) {
          const inner = next.el.querySelector('.ov-tk-in'), slots = +next.el.getAttribute('data-slots') || 0;
          if (inner && slots && inner.clientWidth / slots < 28) {
            const bare = timeLine(day, true, true);
            if (bare) { bare.said = next.said; line.el.replaceWith(bare.el); line = bare; }
          }
        }
      }).observe(el, { attributes: true, attributeFilter: ['data-fit'] });
    }
    return el;
  }

  /**
   * An ordinary day: its files flow by flow (each flow's ticks and how many), what went out as one line, and the score
   * with the month's line up to that day. Grey squares would read as not yet; a published day says so in words.
   */
  function ordinary(day) {
    const s = day.score, n = day.ticks.length;
    const all = State.flows();
    const rows = all.filter((f) => f.id).concat(all.filter((f) => !f.id)).map(function (f) {
      const own = day.ticks.filter((t) => (t.flow || '') === f.id);
      if (!own.length) return null;
      return h('span.ov-fl', null, h('span.ov-fl-n', null, f.name), h('span.ov-fl-t', null, Charts.ticks(own, { height: 14 })), h('span.ov-fl-c.num', null, fmt.plural(own.length, 'file')));
    }).filter(Boolean);
    const files = h('button.ov-sq.ov-fls', { type: 'button', 'data-act': 'hold-files', 'aria-label': fmt.plural(n, 'file') + ' arrived. Open the pipeline', onclick: () => go('pipeline', { date: day.d }) }, rows);
    const outputs = function () {
      const out = outLine(day);
      let score = null;
      if (s && s.value !== null && s.value !== undefined) {
        const series = (State.kpis(date.month(day.d))[2].series || []).filter((x) => x.d <= day.d);
        score = h('div.ov-dscore', null,
          h('p.ov-sq-said', null, 'Score ', h('b.num', null, fmt.n1(s.value)), s.change ? h('span.num', null, ' · ' + s.change + (s.from ? ' since ' + fmt.wd(s.from) : '')) : null),
          series.length > 1 ? h('span.ov-dspark', null, Charts.spark(series, { height: 24, label: 'Score' })) : null);
      }
      return [out, score];
    };
    const label = titleOf('outputs', 'Outputs');
    const own = partOf('waits') ? tryPart('waits', partCtx(day, { kind: 'ordinary', label, outputs: State.outputs(day.d), waited: null, waitNames: () => [], base: () => fragment(outputs()) })) : null;
    // the day's files are drawn where the extra part draws (the calm lane: each file a mark); the list by flow is the
    // page's own only where no part draws there
    const extra = extraOf(day);
    return [extra ? null : sec('Files by flow', files, { 'data-part': 'files' }), extra, sec(label, own || outputs(), { 'data-part': 'waits' })];
  }

  /** A further section of the day face, after Why (or the files) and before what waits, where a try gives one. */
  function extraOf(day) {
    const own = partOf('extra') ? tryPart('extra', partCtx(day, { base: () => fragment([]) })) : null;
    return own ? h('section.ov-sec.ov-extra', { 'data-part': 'extra' }, own) : null;
  }

  /** The Day face: conclusion first, the action last. The head (the day's tab and its state) is the panel's. */
  function dayFace(d) {
    const day = dayOf(d);
    if (!day) return [h('p.ov-sq-said', null, 'No day selected.')];
    const v = view.v, isV = !!(v && v.day && v.day.d === d);
    const parts = headParts(day);
    const head = h('h2.ov-headline', { id: 'ov-headline', 'data-size': isV || waitsNow(day) ? null : 'past' }, h('b', null, whole(sentence(parts.lead))), parts.detail ? [' ', h('span', null, whole(sentence(parts.detail)))] : null);
    const body = arrived(day) && (needed(day) || day.cause) ? [why(day), extraOf(day), waits(day)] : arrived(day) ? ordinary(day) : [];
    const note = isV && v.note ? h('p.ov-note-line', null, Kit.icon('info', { size: 14 }), v.note) : null;
    // The order drawn is the order read and tabbed (rulings 19 and 20): in two columns the day's time line stands above
    // the pinned foot (the look orders them so), and comes before it in the page; in one column the phone's order,
    // the choice and Decide straight after Why, then What waits, then the time line, with no sticky foot
    const acting = arrived(day) ? act(day) : null, line = arrived(day) ? soFar(day) : null;
    const tail = stacked() ? [acting, line] : [line, acting];
    if (stacked()) {
      const waitsSec = body.find((x) => x && x.getAttribute && x.getAttribute('data-part') === 'waits');
      const rest = body.filter((x) => x !== waitsSec);
      return [h('div.ov-say', null, head, reach(day, isV), note), rest, acting, waitsSec || null, line];
    }
    return [
      h('div.ov-say', null, head, reach(day, isV), note),
      body,
      tail,
    ];
  }

  // ====================================================================================== the panel: Month ====

  /**
   * The notes: one a cause. A day that did not go out on its own (days in a row with one cause are one note), what was
   * going on, and a rule change on the day it takes effect. What was going on, or a change, about the very file of a
   * day's own note is a mark on that note, not a note more.
   */
  function notesOf(month) {
    const at = {};
    month.days.forEach((day) => { at[day.d] = day; });
    const notes = [];
    let last = null;
    month.notes.forEach(function (n) {
      const day = at[n.d];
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
    return notes.sort((a, b) => (a.days[0] < b.days[0] ? -1 : a.days[0] > b.days[0] ? 1 : a.order - b.order));
  }

  /** Days in a row decided in different ways, said in order from each day's own word: "As is, then new level". */
  function wordsSaid(words) {
    return words.map((w, i) => (i ? lower(w) : w)).join(', then ');
  }
  const lower = (w) => w.charAt(0).toLowerCase() + w.slice(1);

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

  /**
   * The month's days that needed a look, as a row of the same thumbnails the calendar's cells draw (ruling 12): a tile
   * a day (OverviewParts.cell drawn at a tile's size; its numeral and glyph alone where no part draws), and a small
   * tile for what was going on or a rule change on a day no other tile has. Every tile is a note (data-act=note,
   * data-day, data-days, data-kind): a press selects the day; its hover card is the day's, the event's or the change's.
   */
  function thumbsOf(month) {
    const model = notesOf(month), tiles = [], had = {};
    model.forEach(function (n) {
      if (n.kind === 'day') n.days.forEach((d) => { const day = month.days.find((x) => x.d === d); if (day && !had[d]) { had[d] = 1; tiles.push({ kind: 'day', d, day, marks: n.marks }); } });
    });
    month.days.forEach((day) => { if (needed(day) && arrived(day) && !had[day.d]) { had[day.d] = 1; tiles.push({ kind: 'day', d: day.d, day, marks: [] }); } });
    model.forEach(function (n) {
      if (n.kind === 'day' || n.days.some((d) => had[d])) return;          // a mark on that day's own tile already
      tiles.push({ kind: n.kind, d: n.days[0], days: n.days, id: n.id, said: n.said, name: n.name });
    });
    return tiles.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
  }
  function thumbTile(month, t) {
    const days = t.days || [t.d];
    const attrs = { type: 'button', 'data-act': 'note', 'data-day': t.d, 'data-days': days.join(' '), 'data-kind': t.kind, 'data-id': t.id || null,
      'aria-current': days.indexOf(view.p.day) >= 0 ? 'true' : null };
    if (t.kind !== 'day') {
      const mark = t.kind === 'event' ? h('i.ov-mk-ev') : Kit.icon('flag', { size: 14 });
      return h('button.ov-note.ov-thumb', Object.assign(attrs, { 'data-small': '', 'aria-label': fmt.day(t.d) + ': ' + (t.said || t.name) }),
        h('span.ov-thumb-n.num', null, dom(t.d)), h('span.ov-thumb-mk', null, mark));
    }
    const day = t.day, i = month.days.indexOf(day);
    const numeral = h('span.ov-day-n.num', null, day.dom);
    const flag = day.changes.some((c) => c.role === 'from') ? Kit.icon('flag', { size: 12, cls: 'ov-day-flag' }) : null;
    const pieces = { top: h('span.ov-day-top', null, numeral, flag), numeral, flag, glyph: glyph(day), today: null, chart: null, strip: null };
    const own = partOf('cell') ? tryPart('cell', { day, date: day.d, month, index: i, small: false, ticks: day.ticks || [], pieces, base: () => fragment([pieces.top, pieces.glyph]) }) : null;
    return h('button.ov-note.ov-thumb', Object.assign(attrs, { 'data-tone': day.tone === 'bad' ? 'bad' : null, 'data-out': day.outcome, 'aria-label': nameOfDay(day) }),
      own || [pieces.top, pieces.glyph]);
  }

  /** The month's list: the days that needed someone, tight and dated; the month before's under a young month. */
  function notes(month) {
    const before = view.p.mode === 'calendar' && view.at.before ? view.at.before : null;
    const list = h('div.ov-notes.ov-thumbs', { role: 'group', 'aria-label': 'What needed a look in ' + month.name },
      thumbsOf(month).map((t) => thumbTile(month, t)),
      before ? [h('span.ov-notes-sub', null, before.name)].concat(thumbsOf(before).map((t) => thumbTile(before, t))) : null);
    const lightBy = (target) => { const n = target && target.closest ? target.closest('.ov-note') : null; light(n ? n.dataset.days.split(' ') : null); };
    list.addEventListener('pointerover', (e) => lightBy(e.target));
    list.addEventListener('pointerleave', () => light(null));
    list.addEventListener('focusin', (e) => lightBy(e.target));
    list.addEventListener('focusout', (e) => { if (!list.contains(e.relatedTarget)) light(null); });
    list.addEventListener('click', function (e) {
      const n = e.target.closest('.ov-note[data-day]'); if (!n) return;
      // A change on a day still to come has no story yet: its press opens the file it changes, on its checks.
      const day = dayOf(n.dataset.day), change = n.dataset.kind === 'change' && n.dataset.id ? State.change(n.dataset.id) : null;
      if (change && change.file && (!day || !arrived(day))) { openPanel({ kind: 'file', id: change.file, tab: 'checks' }); return; }
      if (day && arrived(day)) show({ day: n.dataset.day, ym: view.p.ym, side: null });
    });
    Kit.hovercard(list, noteCard, { within: '.ov-note[data-day]', placement: 'left', width: 296 });
    view.at.notes = list;
    return list;
  }

  /** Light the days a note is about and step the other raised days back; null puts it out (or back to a kept count). */
  function light(days) {
    lightDays(days && days.length ? days : view.lit ? daysOfCount(view.month, view.lit) : null);
    App.set('hover:day', days && days.length === 1 ? days[0] : null);
  }

  const TREND_ICONS = { steady: 'arrow-right', up: 'trending-up', down: 'trending-down' };

  /** The score, named for what it covers: its figure and read, its line with last month's range, the quotable day, the checks. */
  function scorePart(month) {
    const ym = month.month, score = State.score(ym), k = State.kpis(ym)[2], read = score.read;
    const has = k.value !== null && k.value !== undefined;
    const flows = State.flows().filter((f) => f.id).length;
    const model = State.model(score.latest ? score.latest.d : undefined);
    const apps = (model.kinds || []).find((x) => x.id === 'application');
    const title = String(score.title || k.label).replace(/\s+v\d+$/, '');
    // three labels (rulings 17 of the second round): the score's name (a link), the score, the change as an arrow and
    // its number; what it covers and the day to quote are titles, on demand
    const covers = 'all ' + inWords(flows) + ' flows' + (apps ? ' · ' + fmt.plural(apps.count, apps.one || 'application', apps.many) : '');
    const name = h('button.ov-score-name', { type: 'button', 'data-act': 'score', title: title + ': ' + covers, 'aria-label': title + ', ' + covers + '. Open the outputs', onclick: () => go('outputs', score.latest ? { date: score.latest.d } : {}) },
      h('b', null, title), Kit.icon('chevron-right', { size: 14, cls: 'ov-go' }));

    const quoteSaid = score.latest ? 'The day to quote: ' + score.latest.label : '';
    const readSaid = read ? firstWord(read.said) + ' · ' + k.change + ' since ' + k.sinceLabel : 'No score yet';
    const fig = h('div.ov-fig', { title: [readSaid, quoteSaid].filter(Boolean).join(' · ') },
      h('b.ov-fig-n.num', null, has ? k.said : '–'), has ? h('span.ov-fig-of.num', null, 'of ' + fmt.n(k.of)) : null,
      read ? h('span.ov-fig-read', { role: 'img', 'aria-label': readSaid }, Kit.icon(TREND_ICONS[read.verdict] || 'arrow-right', { size: 12 }), h('b.num', null, k.change)) : h('span.ov-fig-read', null, 'No score yet'));

    // the month's score as a picture (ruling 12): the soft "usual" band (the month before's range, from State's
    // series), the days published as points on straight segments, the day to quote ringed with its value
    if (view.line && view.lineOf === ym) view.line.update(score);
    else { view.line = scoreChart(score, { height: 120, onHover: (d) => App.set('hover:day', d || null) }); view.lineOf = ym; }

    // the day to quote is the chart's ringed day; its date, and why a later day has no score, are its title
    const waitsW = (score.noScoreWhy || []).filter((x) => x.kind === 'waits');
    if (quoteSaid) view.line.title = quoteSaid + (waitsW.length ? '. ' + waitsW[0].said : '');

    // the two counts each with a label and a small picture: the failing checks day by day; the evidence as a meter
    const c = score.checks;
    const series = (score.series || []).filter((x) => !x.toCome);
    const stat = (label, value, pic, tip) => {
      const el = h('div.ov-stat', { tabindex: '0', role: 'group', 'aria-label': label + ' ' + value + '. ' + tip }, h('span.ov-stat-l', null, label), h('b.ov-stat-n.num', null, value), pic);
      Kit.tip(el, tip);
      return el;
    };
    const failing = series.filter((x) => typeof x.failing === 'number').map((x) => ({ d: x.d, value: x.failing }));
    const meter = c && c.applying ? h('span.ov-meter', { 'aria-hidden': 'true' }, h('i', { style: { width: (Math.round(1000 * c.evidence / c.applying) / 10) + '%' } })) : null;
    const stats = c && c.failing !== null && c.failing !== undefined ? h('div.ov-stats', null,
      stat('Checks failing', fmt.n(c.failing), failing.length > 1 ? h('span.ov-stat-pic', null, Charts.spark(failing, { height: 20, label: 'Checks failing' })) : null, c.failingSaid),
      stat('With evidence', (typeof c.coverage === 'number' ? fmt.n1(c.coverage) + '%' : fmt.n(c.evidence)), meter, c.evidenceSaid + ' · ' + c.coverageSaid)) : null;
    const status = App.view('status') ? Kit.link(titleOf('status', 'Status page'), { arrow: true, act: 'score-status', onClick: () => go('status', { ym }) }) : null;

    return h('section.ov-sec.ov-score', { 'aria-label': title }, name, fig, h('div.ov-chart', null, view.line), stats, status ? h('div.ov-acts', null, status) : null);
  }

  /**
   * The month's score as a picture: the days of the month across, the score up; the month before's range as the soft
   * "usual" band (State.score of that month, its published days' lowest and highest: what "usual" is drawn from
   * everywhere on the page, a soft band); each published day a point on straight segments; the day to quote ringed,
   * a plain dot in the ring (as usual), its value beside it. It draws at the width it is given and again when that
   * changes; update(score, { height }) and focus(day) as the page's line had them (look.js grows it on a quiet morning).
   */
  function scoreChart(score, o) {
    const sv = App.svg;
    let model = score, height = o.height || 120, focusD = null;
    const el = h('div.ov-sc', { role: 'img' });
    const bandOf = (s) => {
      const months = State.months(), i = months.findIndex((m) => m.month === s.month), prev = months[i - 1];
      if (!prev) return null;
      const v = (State.score(prev.month).series || []).map((x) => x.score).filter((x) => typeof x === 'number');
      return v.length ? { low: Math.min.apply(null, v), high: Math.max.apply(null, v), label: fmt.monthName(prev.month).slice(0, 3) + ' range' } : null;
    };
    let geo = null;
    function draw() {
      const w = Math.floor(el.clientWidth);
      if (!w) return;
      const s = model, days = s.series || [], band = bandOf(s);
      const pts = days.map((x, i) => ({ i, d: x.d, v: typeof x.score === 'number' ? x.score : null })).filter((p) => p.v !== null);
      const vals = pts.map((p) => p.v).concat(band ? [band.low, band.high] : []);
      if (!vals.length) { App.put(el, null); return; }
      let lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
      // "usual" is a band you can see as a band (rulings 12 of the second round): the plot reaches beyond the band by a
      // fifth of its height either side at least (here half of it either side, and beyond any day outside it), so the
      // band is about half the plot's height and never the plot's ground
      const bandH = band ? band.high - band.low : 0;
      const pad = band && bandH > 0 ? Math.max(bandH * 0.5, 0.05) : Math.max(0.3, (hi - lo) * 0.42);
      const ends = [lo, hi];
      lo -= pad; hi += pad;
      const L = 34, R = 40, T = 6, B = 20, H = height, n = days.length;
      const X = (i) => L + (n > 1 ? i / (n - 1) : 0.5) * (w - L - R), Y = (v) => T + ((hi - v) / (hi - lo)) * (H - T - B);
      geo = { X, n, days, L, R, w };
      const kids = [];
      // the plot as a box (a faint ground and a hairline frame), so that the band stands inside it as a strip, and the
      // room above and below the band reads as the plot's, not as empty page
      kids.push(sv('rect', { class: 'ov-sc-plot', x: L + 0.5, y: T + 0.5, width: Math.max(0, w - L - R - 1), height: Math.max(0, H - T - B - 1), rx: 2 }));
      // one style everywhere: a soft fill with hairline edges; where the record's usual is one value, one line
      if (band && bandH > 0) kids.push(sv('rect', { class: 'ov-sc-band', x: L, y: Math.round(Y(band.high)), width: w - L - R, height: Math.max(3, Math.round(Y(band.low) - Y(band.high))) }),
        sv('path', { class: 'ov-sc-edge', d: 'M' + L + ' ' + (Math.round(Y(band.high)) + 0.5) + 'H' + (w - R) + 'M' + L + ' ' + (Math.round(Y(band.low)) - 0.5) + 'H' + (w - R) }),
        sv('text', { class: 'ov-sc-t', x: L + 4, y: Math.min(H - B - 4, Math.round(Y(band.low)) + 13) }, band.label));
      else if (band) kids.push(sv('path', { class: 'ov-sc-edge', d: 'M' + L + ' ' + (Math.round(Y(band.low)) + 0.5) + 'H' + (w - R) }));
      // the axis says the band's edges (or the days' own lowest and highest where there is no band)
      const marks = band ? (bandH > 0 ? [band.high, band.low] : [band.low]) : ends.slice().reverse();
      marks.forEach((v) => kids.push(sv('text', { class: 'ov-sc-t', x: L - 6, y: Math.round(Y(v)) + 4, 'text-anchor': 'end' }, fmt.n1(v))));
      // the first and last day named, each Monday between by its date where it stands clear of its neighbours
      const ticks = [0];
      days.forEach((x, i) => { if (i && i < n - 1 && date.dow(x.d) === 1 && X(i) - X(ticks[ticks.length - 1]) > 40 && X(n - 1) - X(i) > 62) ticks.push(i); });
      if (n > 1) ticks.push(n - 1);
      ticks.forEach((i) => kids.push(sv('text', { class: 'ov-sc-t', x: Math.round(X(i)), y: H - 4, 'text-anchor': i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle' }, i === 0 || i === n - 1 ? fmt.wd(days[i].d).replace(/^\w+ /, fmt.monthName(s.month).slice(0, 3) + ' ') : String(days[i].dom))));
      // runs of published days, joined by straight segments; a day with no score breaks the line
      let run = [];
      const flush = () => { if (run.length > 1) kids.push(sv('path', { class: 'ov-sc-line', d: run.map((p, k) => (k ? 'L' : 'M') + X(p.i).toFixed(1) + ' ' + Y(p.v).toFixed(1)).join('') })); run = []; };
      days.forEach((x, i) => { const p = pts.find((q) => q.i === i); if (p) run.push(p); else flush(); });
      flush();
      pts.forEach((p) => kids.push(sv('circle', { class: 'ov-sc-pt', cx: X(p.i).toFixed(1), cy: Y(p.v).toFixed(1), r: 1.8 })));
      const at = s.latest ? pts.find((p) => p.d === s.latest.d) : pts[pts.length - 1];
      // a day outside the band is ringed with its own state's glyph (rulings 17)
      if (band) pts.filter((p) => p !== at && (p.v < band.low || p.v > band.high)).forEach(function (p) {
        const day = dayOf(p.d), cx = X(p.i), cy = Y(p.v);
        const g = day ? glyph(day, 8) : null;
        kids.push(sv('circle', { class: 'ov-sc-out', cx: cx.toFixed(1), cy: cy.toFixed(1), r: 6.5 }));
        if (g) { g.setAttribute('x', (cx - 4).toFixed(1)); g.setAttribute('y', (cy - 4).toFixed(1)); g.setAttribute('width', '8'); g.setAttribute('height', '8'); kids.push(g); }
      });
      if (at) {
        kids.push(sv('circle', { class: 'ov-sc-ring', cx: X(at.i).toFixed(1), cy: Y(at.v).toFixed(1), r: 6.5 }), sv('circle', { class: 'ov-sc-dot', cx: X(at.i).toFixed(1), cy: Y(at.v).toFixed(1), r: 2.6 }),
          sv('text', { class: 'ov-sc-v', x: Math.round(X(at.i)) + 10, y: Math.round(Y(at.v)) + 4 }, fmt.n1(at.v)));
      }
      const fi = focusD ? days.findIndex((x) => x.d === focusD) : -1;
      if (fi >= 0) kids.unshift(sv('line', { class: 'ov-sc-rule', x1: X(fi).toFixed(1), x2: X(fi).toFixed(1), y1: T - 4, y2: H - B }));
      const svg = sv('svg', { width: w, height: H, viewBox: '0 0 ' + w + ' ' + H, 'aria-hidden': 'true', focusable: 'false' }, kids);
      App.put(el, svg);
      el.setAttribute('aria-label', (s.read && s.read.said) || (s.title || 'Score'));
    }
    el.update = function (s, opt) { if (s) model = s; if (opt && opt.height) height = opt.height; draw(); };
    el.focus = function (d) { if (d === focusD) return; focusD = d; draw(); };
    el.addEventListener('pointermove', function (e) {
      if (!geo || e.pointerType === 'touch') return;
      const x = e.clientX - el.getBoundingClientRect().left;
      const i = Math.max(0, Math.min(geo.n - 1, Math.round((x - geo.L) / Math.max(1, geo.w - geo.L - geo.R) * (geo.n - 1))));
      const d = geo.days[i] && !geo.days[i].toCome ? geo.days[i].d : null;
      if (o.onHover) o.onHover(d);
    });
    el.addEventListener('pointerleave', () => { if (o.onHover) o.onHover(null); });
    if (root.ResizeObserver) new root.ResizeObserver(draw).observe(el);
    if (root.requestAnimationFrame) root.requestAnimationFrame(draw);
    return el;
  }

  /** The Month face: today's line (or the day that waits), the days that needed someone, the score. */
  function monthFace() {
    const v = view.v, month = view.month, w = waitingDays();
    // where a day waits, the way back to it is the masthead's mark (backPill); the face opens on the days that needed a look
    const first = w.length ? null
      : v && v.lead ? h('p.ov-mline.ov-headline', null, h('b', null, sentence(v.lead)), v.detail ? [' ', h('span', null, sentence(v.detail))] : null) : null;
    const k = State.kpis(month.month)[1];
    const list = notes(month);
    // while a day waits, the panel's foot still offers Decide on its Month face
    const waiting = w.length ? dayOf(w[0]) : null;
    return [first,
      sec('Needed a look', list, { 'data-part': 'notes', title: k.label + ' in ' + fmt.monthName(month.month) + ': ' + fmt.n(k.value) }),
      scorePart(month),
      waiting && waitsNow(waiting) ? act(waiting) : null];
  }

  // ====================================================================================== the panel, bound ====

  /** A week tile's mark: the month cell's glyph for the day (rulings-3 18): the state's glyph where it needed a look, the
   *  tick where it went out as usual, a hollow box for a day still to come; today before its files, its dot. */
  function weekMark(day) {
    if (!day) return null;
    if (needed(day)) return glyph(day, 12);
    if (arrived(day)) { const t = Kit.icon('check', { size: 12, cls: 'ov-glyph' }); t.setAttribute('data-tone', 'quiet'); return t; }
    if (day.isToday) return h('i.ov-wk-now');
    return h('i.ov-wk-later');
  }

  /** The week of the selected day as seven days: the head of the panel in one column (it does the line's work). */
  function weekStrip(d) {
    const monday = date.add(d, -((date.dow(d) + 6) % 7));
    const days = [0, 1, 2, 3, 4, 5, 6].map((i) => date.add(monday, i));
    const el = h('div.ov-wk', { role: 'group', 'aria-label': 'The week of ' + fmt.day(d) }, days.map(function (x) {
      const day = dayOf(x), here = !!day && arrived(day);
      return h('button.ov-wk-day', { type: 'button', 'data-act': 'week-day', 'data-day': x, 'data-raised': !!day && needed(day), 'data-today': !!day && !!day.isToday,
        'data-tone': day && day.tone === 'bad' ? 'bad' : null, 'data-later': !here, 'aria-pressed': String(x === d), 'aria-disabled': here ? null : 'true',
        'aria-label': day ? nameOfDay(day) : fmt.day(x) },
        h('span.ov-wk-w', null, fmt.day(x).slice(0, 3)), h('span.ov-wk-n.num', null, dom(x)),
        h('span.ov-wk-m', null, weekMark(day)));
    }));
    el.addEventListener('click', (e) => { const b = e.target.closest('.ov-wk-day'); if (b && b.getAttribute('aria-disabled') !== 'true') select(b.dataset.day, false); });
    return el;
  }

  /**
   * The panel's head: its two faces as tabs, the Day tab in the words of the selected cell ("Wed Mar 27 · Today") and
   * the Month tab "Month" (the month on show its accessible name), and at the right the selected day's state. It is where the line from the cell ends.
   */
  function panelHead(face) {
    const day = dayOf(view.p.day);
    // on the Month face the masthead says today's date, whatever day the Day face would show: before today's files
    // arrive (or with the clock moved by State.advance) the day selected by default is the latest that arrived, and
    // the masthead must not say that day is today's
    let t = null; try { t = State.today(); } catch (e) { t = null; }
    const dayLabel = face === 'month' && t && t.label ? t.label + ' · Today' : day ? dayTitle(day) : 'Day';
    const tabs = Kit.tabs({ label: 'The panel shows', value: face,
      tabs: [{ id: 'day', label: dayLabel }, { id: 'month', label: 'Month', icon: 'calendar-days' }],
      onChange: (side) => show({ side }) });
    tabs.querySelectorAll('[data-tab]').forEach((b) => { b.setAttribute('data-act', 'side-' + b.dataset.tab); b.setAttribute('data-seg', b.dataset.tab); });
    // the Month tab says "Month" (rulings 17 of the third round: the masthead's date already names the month), with the
    // calendar glyph the expanded day's Month button carries (rulings-4 17: one control in one form); its accessible
    // name keeps the month's name
    const monthTab = tabs.querySelector('[data-tab="month"]');
    if (monthTab) monthTab.setAttribute('aria-label', 'Month: ' + (view.month.name || fmt.monthName(view.month.month)));
    // (beside the whole month the tab stays: it turns the panel to its Month face, the month's score and the days that
    // needed a look, which nothing else reaches while a day is picked. Rulings-5 20 had it hidden as a control that
    // does nothing; it was put back at the merge.)
    const dayTab = tabs.querySelector('[data-tab="day"]');
    if (dayTab && dayTab.firstElementChild) dayTab.firstElementChild.id = 'ov-p-day';
    view.at.side = tabs;
    view.at.dayTab = dayTab;
    return [tabs, face === 'day' && day ? dayState(day) : face === 'month' ? monthBack() : null];
  }

  /** On the Month face, the masthead's mark back to the day that waits, where one does (backPill), and nothing else. */
  function monthBack() {
    const pill = backPill(null);
    return pill ? h('span.ov-p-state', null, pill) : null;
  }

  /** What the panel holds under its head: in one column the week, then the face. */
  function panelInside() {
    const face = faceOf(view.p), tab = view.at.side && view.at.side.querySelector('[data-tab="' + face + '"]');
    return [stacked() ? weekStrip(view.p.day) : null,
      h('div.ov-face', { 'data-face': face, role: 'tabpanel', 'aria-labelledby': tab ? tab.id : null }, face === 'day' ? dayFace(view.p.day) : monthFace())];
  }

  function panel() {
    const face = faceOf(view.p);
    const notch = h('i.ov-notch', { 'aria-hidden': 'true', hidden: true });
    const head = h('div.ov-p-head', null, panelHead(face));
    view.at.head = head;
    const el = h('section.ov-panel', { 'aria-labelledby': face === 'day' ? 'ov-p-day' : null, 'aria-label': face === 'month' ? view.month.name : null, 'data-face': face },
      notch, head, h('div.ov-panel-in', null, panelInside()));
    view.at.panel = el;
    view.at.notch = notch;
    // a part that drew again of itself changed its height: the panel is fitted again (never while it is being fitted)
    el.addEventListener('ov-part-drawn', () => { if (!view.fitting) fitSoon(); });
    return el;
  }

  /** The selection or the face changed: the cells say so, the panel is drawn again in place, the line follows. */
  function retell() {
    const d = view.p.day, face = faceOf(view.p);
    grids().forEach((g) => g.querySelectorAll('[aria-pressed]').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.day === d))));
    const el = view.at.panel;
    if (el) {
      el.setAttribute('data-face', face);
      if (face === 'day') { el.setAttribute('aria-labelledby', 'ov-p-day'); el.removeAttribute('aria-label'); } else { el.removeAttribute('aria-labelledby'); el.setAttribute('aria-label', view.month.name); }
      view.at.notes = null;
      const kept = doc.activeElement && view.at.head.contains(doc.activeElement) ? face : null;   // a tab pressed by key keeps the focus
      App.put(view.at.head, panelHead(face));
      if (kept) { const t = view.at.side.querySelector('[data-tab="' + kept + '"]'); if (t) t.focus(); }
      const inner = el.querySelector('.ov-panel-in');
      Kit.swap(inner, (x) => { App.put(x, panelInside()); fitSoon(); });
      if (view.scrollPanel) { view.scrollPanel = false; el.scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' }); }
    }
    fillFoot();
    grids().forEach(restStop);
    placeLine(true);
  }
  const reduced = () => !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /** Where the counts wrap, the dot before the count that starts a line is put out: no dot ends a line alone. */
  function tidyCounts() {
    const line = view.at.counts; if (!line) return;
    const mid = (el) => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; };
    line.querySelectorAll('.ov-dot').forEach(function (dot) {
      const next = dot.nextElementSibling;
      dot.style.visibility = next && Math.abs(mid(next) - mid(dot)) > 8 ? 'hidden' : '';
    });
  }

  /**
   * The line: one stroke in the selection's colour, from the ring of the selected cell (it leaves along the ring's own
   * foot), along the foot of the week to the gutter, up the gutter and into the panel's head, where it ends in a notch
   * at the Day tab: the words that repeat the cell. So the cell's ring, the line, the notch and the tab's underline are
   * one thing. In the timeline the day is a column: the same, from its foot. In one column there is none: the week
   * strip binds. Measured in the page; placed again on every change; it fades in where it moved (opacity alone).
   */
  /**
   * The panel fits every window (rulings 11). After every draw and on every resize (placeLine asks, once a frame), the
   * Day face starts from no section compact, with every picture at rest at its base size (OverviewParts.rest), and
   * measures whether the panel's middle overflows above the pinned foot; while it does, the sections take their compact
   * forms in this order: the day's time line (.ov-sofar), Why ([data-part=why]), What waits ([data-part=waits]). Each
   * part draws its compact form at once from the attribute (a MutationObserver, run before the next measure), so the
   * whole decision is taken in one frame, before anything is painted: no flicker. Then the pictures may grow into what
   * is left (OverviewParts.grow). If it still does not fit, the middle scrolls and ends on the look's fade and its cue.
   * Only where the panel is a card of its own height (two columns): in one column the page itself scrolls, and only Why
   * takes its compact form, where a short window would otherwise put Decide past the first view (1024x768). A part that
   * draws again of itself (a check picked in Why) says so ('ov-part-drawn') and the panel is fitted again; what the fit
   * itself makes the parts draw is not listened to, so it never calls itself.
   */
  const FIT = ['.ov-sofar', ':is([data-part="why"], [data-part="extra"])', '[data-part="waits"]'];
  function fitSoon() {
    if (view.fitAsked || !root.requestAnimationFrame) return;
    view.fitAsked = true;
    root.requestAnimationFrame(() => { view.fitAsked = false; fitPanel(); });
  }
  async function fitPanel() {
    const pn = view.at.panel;
    if (!pn || !pn.isConnected || view.fitting) return;
    const inner = pn.querySelector(':scope > .ov-panel-in');
    const face = inner && inner.querySelector(':scope > .ov-face');
    if (!face) return;
    const secs = FIT.map((sel) => face.querySelector(':scope > ' + sel));
    const parts = root.OverviewParts || {};
    const oy = root.getComputedStyle(inner).overflowY;
    const fixed = !stacked() && face.getAttribute('data-face') === 'day' && (oy === 'auto' || oy === 'scroll');
    const tick = () => Promise.resolve();                                   // the parts' MutationObservers run first
    // the day's steps, where the fit itself opened them into free room (ruling 13), are folded again to measure
    const sum = face.querySelector(':scope > .ov-sofar [data-act="story-steps"]');
    const steps = sum && doc.getElementById(sum.getAttribute('aria-controls'));
    const fold = (open) => {
      steps.hidden = !open; sum.setAttribute('aria-expanded', String(open));
      sum.setAttribute('aria-label', (sum.getAttribute('aria-label') || '').replace(/(Fold the steps|The steps as told)$/, open ? 'Fold the steps' : 'The steps as told'));
      if (open) steps.setAttribute('data-auto', ''); else steps.removeAttribute('data-auto');
    };
    if (steps && steps.hasAttribute('data-auto')) fold(false);
    const waits = secs[2];
    const clear = () => {
      secs.forEach((s) => { if (s && s.hasAttribute('data-fit')) s.removeAttribute('data-fit'); });
      if (pn.hasAttribute('data-fit')) pn.removeAttribute('data-fit');
      if (waits) waits.removeAttribute('data-room');
      const ns = face.querySelector(':scope > [data-part="notes"]');
      if (ns && ns.hasAttribute('data-fit')) ns.removeAttribute('data-fit');
    };
    if (!fixed) {
      // one column: nothing to fit, every section in its full form, the pictures as they draw. The Month face of a
      // panel of its own height (two columns) has its own fit
      clear();
      if (!stacked() && face.getAttribute('data-face') === 'month' && (oy === 'auto' || oy === 'scroll')) await fitMonth(pn, inner, face, tick);
      // one column in a short window (a 1024x768 laptop): Decide stands in the first view with room under it (rulings 19
      // of the second round); where it would not, Why takes its compact form (the same form the two columns fold to)
      const decide = stacked() && face.getAttribute('data-face') === 'day' ? face.querySelector(':scope > .ov-act [data-act="decide"]') : null;
      if (decide && secs[1]) {
        await tick();                                                      // Why drawn again in its full form first
        let sc = pn.parentElement;
        while (sc && sc !== doc.body && !/(auto|scroll)/.test(root.getComputedStyle(sc).overflowY)) sc = sc.parentElement;
        const box = sc && sc !== doc.body ? sc.getBoundingClientRect() : { top: 0, bottom: root.innerHeight };
        const scrolled = sc && sc !== doc.body ? sc.scrollTop : root.scrollY;
        const below = () => decide.getBoundingClientRect().bottom + scrolled - box.top > box.bottom - box.top - 16;
        if (below()) {
          view.fitting = true;
          try { secs[1].setAttribute('data-fit', 'compact'); await tick(); } finally { view.fitting = false; }
        }
      }
      return;
    }
    view.fitting = true;
    let folded = false;
    const over = () => inner.scrollHeight - inner.clientHeight > 1;
    try {
      if (typeof parts.rest === 'function') parts.rest(face);
      clear();
      await tick();
      // the steps the person opened themselves are never folded away under them (nor their Compare link): the time
      // line keeps its full form, the other sections give way, and what is still over scrolls under the fade
      const keep = view.sofarOpen ? secs[0] : null;
      for (const s of secs) {
        if (!over()) break;
        if (!s || s === keep) continue;
        s.setAttribute('data-fit', 'compact');
        folded = true;
        await tick();
      }
      // the last section folded may have given back more than was over: the sections take their full forms again, the
      // last folded first (What waits, then Why), as far as the panel still fits
      if (folded && !over()) {
        for (const s of [secs[2], secs[1]]) {
          if (!s || s.getAttribute('data-fit') !== 'compact') continue;
          s.removeAttribute('data-fit');
          await tick();
          if (over()) { s.setAttribute('data-fit', 'compact'); await tick(); break; }
        }
      }
      // the last level (a short laptop): every section compact and the panel still over. On the panel itself: the
      // headline a size down, the gaps a step closer, Why's picture at its smallest honest plot, an ordinary day's
      // files at their smallest; the day's time line is then the one section that may fall under the foot (the fade)
      if (over() && secs.every((s) => !s || s === keep || s.getAttribute('data-fit') === 'compact')) {
        pn.setAttribute('data-fit', 'tight');
        await tick();
        // what the tight level gave back may be more than was over: the sections take their full forms again, the last
        // made compact first (What waits, then Why), as far as the panel still fits; the time line stays one line
        if (!over()) {
          for (const s of [secs[2], secs[1]]) {
            if (!s) continue;
            s.removeAttribute('data-fit');
            await tick();
            if (over()) { s.setAttribute('data-fit', 'compact'); await tick(); break; }
          }
        }
      }
    } finally {
      view.fitting = false;
      if (typeof parts.grow === 'function') parts.grow(face);
    }
    // the room left on a day that fits whole goes, after Why's pictures, to the day's steps at their own size: opened
    // where they fit (never where a section is compact, never where the person folded them)
    if (!folded && steps && steps.hidden && !view.sofarOpen && !view.sofarFolded) {
      fold(true);
      if (over()) fold(false);
    }
    // then, on a day that went out with room to spare (about 110 px or more above the foot after the pictures grew),
    // What went out draws the reach in its quiet form, its tables named ([data-part=waits] data-fit="roomy", the room
    // it may take in data-room); never on a day that waits, never where it would put anything under the foot
    if (!folded && waits && !over()) {
      const room = roomAbove(face);
      if (room >= 110 && waits.querySelector('.wd-out .wd-roomy')) {
        view.fitting = true;
        try {
          waits.setAttribute('data-room', String(Math.floor(room)));
          waits.setAttribute('data-fit', 'roomy');
          await tick();
          if (inner.scrollHeight > inner.clientHeight) { waits.removeAttribute('data-fit'); waits.removeAttribute('data-room'); await tick(); }
        } finally { view.fitting = false; }
      }
    }
  }
  /**
   * The Month face fits whole where it can (a quiet morning: no foot). At rest the score's chart takes its least height
   * (84 px); while the face still runs past the panel's foot, the gaps give way (data-fit="tight" on the panel), then the
   * thumbnails of what needed a look step down to their smallest (data-fit="compact" on [data-part=notes]). Then the
   * chart grows into the room left, up to 300 px. Where it still cannot fit, the face scrolls and ends on the look's
   * fade and its cue. One pass, before paint.
   */
  async function fitMonth(pn, inner, face, tick) {
    const notesSec = face.querySelector(':scope > [data-part="notes"]');
    const chart = face.querySelector('.ov-score .ov-chart > .ov-sc');
    const over = () => inner.scrollHeight - inner.clientHeight > 1;
    const setChart = (hgt) => { if (chart && typeof chart.update === 'function') chart.update(undefined, { height: hgt }); };
    view.fitting = true;
    try {
      if (notesSec) notesSec.removeAttribute('data-fit');
      setChart(84);
      if (over()) { pn.setAttribute('data-fit', 'tight'); await tick(); }
      if (over() && notesSec) { notesSec.setAttribute('data-fit', 'compact'); await tick(); }
      // the room left goes to the chart (a few px kept, so a late font never tips it over)
      const free = freeIn(inner, face);
      if (free > 0) setChart(Math.min(300, 84 + free - 2));
      if (over()) setChart(84);
    } finally { view.fitting = false; }
  }
  /** The height the panel's middle has that its face does not use (negative where it runs past): measured with the
   *  face at its own height for a moment (no paint between). */
  function freeIn(inner, face) {
    const was = face.style.flexGrow;
    face.style.flexGrow = '0';
    const used = face.getBoundingClientRect().height;
    face.style.flexGrow = was;
    const cs = root.getComputedStyle(inner);
    return Math.floor(inner.clientHeight - (parseFloat(cs.paddingTop) || 0) - (parseFloat(cs.paddingBottom) || 0) - used);
  }
  /** The blank height above the pinned foot: from the last section's bottom to the foot's top. */
  function roomAbove(face) {
    const act = face.querySelector(':scope > .ov-act');
    if (!act) return 0;
    let low = face.getBoundingClientRect().top;
    Array.prototype.forEach.call(face.children, (c) => {
      if (c === act) return;
      const r = c.getBoundingClientRect();
      if (r.height) low = Math.max(low, r.bottom);
    });
    return act.getBoundingClientRect().top - low;
  }

  /**
   * A young month in a short window (rulings 16 of the third round): where this month and the month before cannot both
   * stand in the card above the window's foot (the view would scroll), the month before folds to its one line
   * ("February 2024 · 27 of 29 on their own ›", which opens it): data-fold on .ov-before, its weeks hidden. Measured with
   * it open each time (no paint between); in one column the page scrolls anyway and it stays open.
   */
  function fitBefore() {
    const b = view.at.stage && view.at.stage.querySelector('.ov-cal > .ov-before');
    if (!b) return;
    const sc = view.root && view.root.closest('.sh-view');
    if (b.hasAttribute('data-fold')) b.removeAttribute('data-fold');
    if (stacked() || !sc) return;
    if (sc.scrollHeight - sc.clientHeight > 1) b.setAttribute('data-fold', '');
  }

  function placeLine(animate) {
    if (isOpen()) { tidyCounts(); placeOpen(animate); return; }
    fitBefore();
    fitSoon();
    tidyCounts();
    const pn = view.at.panel, notch = view.at.notch, svg = view.at.wire, stage = view.at.stage;
    if (!pn || !notch || !svg || !stage) return;
    const off = () => { notch.hidden = true; svg.setAttribute('hidden', ''); };
    const d = view.p.day, tl = view.p.mode === 'timeline';
    const cell = tl ? (view.at.grid && view.at.grid.querySelector('.ov-tl-day[data-day="' + d + '"]')) : cellsOf(d).find((c) => c.classList.contains('ov-day'));
    const tab = view.at.dayTab;
    // A look being tried (app/looks/<id>/look.js, opened with ?look=<id>) may bind the day to its panel its own way:
    // root.OverviewBinding.place(ctx) is then called here, on every draw, selection, face, resize and font load, in
    // place of the page's own line. ctx.on says whether a join belongs on screen now (two columns, Day face, the cell
    // on show); with on false the look takes away whatever it drew.
    const own = root.OverviewBinding;
    if (own && typeof own.place === 'function') {
      off();
      const on = !stacked() && faceOf(view.p) === 'day' && !!cell && cell.getClientRects().length > 0 && !!tab;
      try {
        own.place({ on, animate: !!animate && !reduced(), stage, slot: view.at.slot, cell: cell || null, panel: pn, head: view.at.head, tab: tab || null,
          face: faceOf(view.p), mode: view.p.mode, stacked: stacked(), day: dayOf(d), month: view.month, root: view.root });
      } catch (e) { if (root.console) root.console.error('OverviewBinding.place', e); }
      return;
    }
    if (stacked() || faceOf(view.p) !== 'day') return off();
    if (!cell || !cell.getClientRects().length || !tab) return off();
    const sr = stage.getBoundingClientRect(), pr = pn.getBoundingClientRect(), cr = cell.getBoundingClientRect(), tr = tab.getBoundingClientRect();
    const host = cell.closest('.ov-grid, .ov-tl'), hr = host.getBoundingClientRect();
    const X = (x) => Math.round(x - sr.left) + 0.5, Y = (y) => Math.round(y - sr.top);
    // the ring's foot: a calendar tile is inset 3 px with a 2 px ring outside it; a timeline day has its ring outside its box
    const yf = tl ? Y(cr.bottom) + 1 : Y(cr.bottom) - 2;
    const x0 = X(cr.left + cr.width / 2), xg = X((hr.right + pr.left) / 2), xp = X(pr.left), yt = Y(tr.top + tr.height / 2);
    if (xp - xg < 6) return off();
    const r = Math.max(0, Math.min(8, Math.abs(yf - yt) / 2, (xp - xg) - 2)), up = yt < yf ? -1 : 1;
    const dpath = Math.abs(yf - yt) < 1 ? 'M' + x0 + ',' + yf + 'H' + xp
      : 'M' + x0 + ',' + yf + 'H' + (xg - r) + 'Q' + xg + ',' + yf + ' ' + xg + ',' + (yf + up * r) + 'V' + (yt - up * r) + 'Q' + xg + ',' + yt + ' ' + (xg + r) + ',' + yt + 'H' + xp;
    const path = svg.firstChild, was = path.getAttribute('d');
    svg.setAttribute('width', Math.ceil(sr.width));
    svg.setAttribute('height', Math.ceil(sr.height));
    svg.removeAttribute('hidden');
    notch.hidden = false;
    notch.style.transform = 'translateY(' + Math.round(tr.top + tr.height / 2 - pr.top) + 'px) rotate(45deg)';
    if (was === dpath) return;
    path.setAttribute('d', dpath);
    if (animate && !reduced() && was) {                       // it moved: it comes in where it now is
      svg.classList.add('is-still'); svg.style.opacity = '0'; void svg.getBoundingClientRect();
      svg.classList.remove('is-still'); svg.style.opacity = '';
    }
  }

  /** The line's own drawing: an SVG over the stage that takes no pointer. */
  function wire() {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = doc.createElementNS(ns, 'svg'), path = doc.createElementNS(ns, 'path');
    svg.setAttribute('class', 'ov-wire');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('hidden', '');
    svg.appendChild(path);
    view.at.wire = svg;
    return svg;
  }

  // ---------------------------------------------------------------------------------------------- timeline ----

  /** The flows whose rows start open: the one that holds the selected day, else the one most often off. */
  function openFlows(flows) {
    if (view.open) return view.open;
    const day = dayOf(view.p.day), cause = day && day.cause && (day.cause.flow !== undefined ? day.cause.flow : day.cause.file ? (State.file(day.cause.file) || {}).flow : undefined);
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
    const going = row('going', label('Going on'), plot(runs.map((r) => h('span.ov-tl-run', { style: col(r.i, r.span), 'data-end': r.i + r.span > n * 0.6 ? '' : null, title: r.e.name + (r.e.note ? ': ' + r.e.note : '') }, h('i.ov-mk-ev'), h('span', null, r.e.short || r.e.name)))));

    const flagged = [];
    days.forEach((day, i) => day.changes.filter((c) => c.role === 'from').forEach((c) => {
      const about = ((State.change(c.id) || {}).about || [])[0], file = about ? State.file(about) : null;
      flagged.push({ i, said: (file ? file.name + ': ' : '') + c.said });
    }));
    const rules = row('rules', label('Rules'), plot(flagged.map((f) => { const el = h('span.ov-tl-flag', { style: col(f.i), tabindex: '0', role: 'img', 'aria-label': f.said }, Kit.icon('flag', { size: 12 })); Kit.tip(el, f.said); return el; })));

    const strip = (entries, name) => rowMarks(entries, name, n);
    const flowRows = [];
    flows.filter((f) => f.id).concat(flows.filter((f) => !f.id)).forEach(function (flow) {
      const own = files.filter((f) => f.strip && (f.flow || '') === flow.id), isOpen = !!open[flow.id] && own.length > 0;
      const toggle = h('button.ov-tl-flow', { type: 'button', 'data-act': 'flow-row', 'data-flow': flow.id, 'aria-expanded': own.length ? String(isOpen) : null, disabled: !own.length,
        onclick: () => { view.open[flow.id] = !view.open[flow.id]; redrawSlot(); } },
        Kit.icon(own.length ? 'chevron-right' : 'minus', { size: 12 }), h('span', null, flow.name));
      flowRows.push(row('flow', label(toggle), plot(flow.strip ? strip(flow.strip, flow.name) : null), { 'data-flow': flow.id }));
      if (!isOpen) return;
      own.forEach(function (file) {
        const name = h('button.ov-tl-file', { type: 'button', 'data-act': 'file-row', 'data-file': file.id,
          onclick: () => openPanel({ kind: 'file', id: file.id, date: view.p.day || State.today().shown.d }) }, file.name);
        flowRows.push(row('file', label(name), plot(strip(file.strip, file.name)), { 'data-file': file.id, 'data-flow': flow.id }));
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
    return h('div.ov-cal', null, el, timelineKey(el));
  }

  /** The Timeline's key (rulings 18 of the third round): one line under it, each shape its rows draw with a word, in the
   *  order of the strip (went out, unusual, decided, waits, waited on another, not judged); a shape no row draws has
   *  no entry. */
  const TL_KEY = [['normal', 'Went out'], ['unusual', 'Unusual'], ['decided', 'Decided'], ['waits', 'Waits'], ['square', 'Waited on another'], ['unjudged', 'Not judged']];
  function timelineKey(tl) {
    const drawn = {};
    tl.querySelectorAll('.ov-tl-mk[data-mark]').forEach((m) => { drawn[m.getAttribute('data-mark')] = true; });
    const entries = TL_KEY.filter(([k]) => drawn[k]);
    if (!entries.length) return null;
    return h('div.ov-tl-key', { role: 'list', 'aria-label': 'Key to the rows' }, entries.map(([k, word]) =>
      h('span.ov-tl-key-i', { role: 'listitem', 'data-mark': k }, stripMark(k, 9), h('span', null, word))));
  }

  /**
   * A row of the timeline: a file's (or a flow's) day as a mark in its column, by shape as well as colour (rulings 18 of
   * the second round): the month strip's shapes, at the size the row allows. As usual a dim tick; unusual the
   * triangle; a day it held that was decided since the ticked box; a day it held that waits now the pause bars; a day
   * it only waited on another's hold (kept back, or released) a plain square; not judged a dotted ring; to come a dot.
   * Pointing at a mark points at its day; the row's words (what each mark stands for, counted) are its accessible name.
   */
  const ROW_MARK = { fine: 'normal', unusual: 'unusual', notJudged: 'unjudged', waited: 'square', kept: 'square', toCome: 'later', notArrived: 'later', notBuilt: 'later', noRun: 'later' };
  const ROW_SAID = { normal: 'as usual', unusual: 'unusual', decided: 'held, then decided', waits: 'held, waits now', square: 'waited on another', unjudged: 'not judged' };
  function rowKind(e) {
    if (e.state === 'held' || e.state === 'refused' || e.state === 'waiting') return e.tone === 'bad' ? 'waits' : e.state === 'waiting' ? 'square' : 'decided';
    return ROW_MARK[e.state] || 'normal';
  }
  function rowMarks(entries, name, n) {
    const tally = {};
    const marks = entries.map(function (e, i) {
      const kind = rowKind(e);
      if (ROW_SAID[kind]) tally[kind] = (tally[kind] || []).concat(e.dom || +String(e.d).slice(8));
      return h('i.ov-tl-mk', { 'data-day': e.d, 'data-mark': kind, style: { gridColumn: String(i + 1) } }, stripMark(kind, 9));
    });
    const said = name + ': ' + Object.keys(ROW_SAID).filter((k) => tally[k] && k !== 'normal').map((k) => ROW_SAID[k] + ' on the ' + tally[k].join(', ')).join('; ')
      + (tally.normal ? (Object.keys(tally).length > 1 ? '; ' : '') + fmt.n(tally.normal.length) + ' days as usual' : '');
    const el = h('div.ov-tl-strip.ov-tl-marks', { role: 'img', 'aria-label': said, style: { '--n': n } }, marks);
    el.addEventListener('pointerover', (e) => { const m = e.target.closest && e.target.closest('.ov-tl-mk'); if (m && e.pointerType !== 'touch') App.set('hover:day', m.dataset.day); });
    el.addEventListener('pointerleave', () => App.set('hover:day', null));
    return el;
  }

  // ------------------------------------------------------------------------------------ the stage, and redrawing ----

  const slot = (month) => (view.p.mode === 'timeline' ? timeline(month) : [calendar(month), cellsFoot(month)]);

  /** The calendar's foot, directly after .ov-cal inside the calendar's card, where a part gives one
   *  (OverviewParts.cellsFoot: a key to the cells' marks); asked again when Calendar and Timeline swap, never in the
   *  timeline. Nothing is drawn when no part gives one. */
  function cellsFoot(month) {
    view.at.cellsFoot = null;
    if (view.p.mode !== 'calendar' || !partOf('cellsFoot')) return null;
    const own = tryPart('cellsFoot', { month, mode: view.p.mode, small: narrow() });
    if (!own) return null;
    const el = h('div.ov-cells-foot', { 'data-part': 'cells-foot' }, own);
    view.at.cellsFoot = el;
    return el;
  }

  function stage() {
    const month = view.month;
    view.at.slot = h('div.ov-slot', null, slot(month));               // drawn first: the panel's Month reads the month before from it
    const el = h('div.ov-stage', { 'data-mode': view.p.mode }, monthHead(month), view.at.slot, panel(), foot(), wire());
    view.at.stage = el;
    return el;
  }

  /** The calendar gave way to the timeline, or a flow's rows opened: the panel stays as it is. */
  function redrawSlot() {
    const focus = focusedDay();
    if (view.at.seg) view.at.seg.value = view.p.mode;
    view.at.bgrid = view.at.before = null;
    App.put(view.at.slot, slot(view.month));
    if (view.root.querySelector('.ov-stage')) view.root.querySelector('.ov-stage').setAttribute('data-mode', view.p.mode);
    fillCellsHead(view.month);
    fillFoot();
    settle(focus);
  }

  // Focus survives a redraw (rulings-3 25): what had the focus is noted by its hooks before the page is drawn anew (a
  // resize across a form, a day picked, a file opened) and found again after; a part that draws its buttons a frame or
  // two later (the file's column, the calm lane) is waited for, never once someone has moved the focus on purpose.
  const HOOKS = ['data-act', 'data-check', 'data-file', 'data-tab', 'data-seg', 'data-count', 'data-sec'];
  function focusKey() {
    const a = doc.activeElement;
    if (!a || a === doc.body || !view.root || !view.root.contains(a) || !a.getAttribute('data-act')) return null;
    if (a.matches('.ov-day, .ov-tl-day')) return null;                 // a day's cell: focusDay finds it by its day
    const k = {};
    HOOKS.forEach((n) => { const v = a.getAttribute(n); if (v !== null) k[n] = v; });
    const d = a.getAttribute('data-day'); if (d) k['data-day'] = d;
    return k;
  }
  function byKey(k) {
    if (!k || !view.root) return null;
    const sel = Object.keys(k).map((n) => '[' + n + '="' + String(k[n]).replace(/"/g, '\\"') + '"]').join('');
    try { return Array.prototype.find.call(view.root.querySelectorAll(sel), (el) => el.getClientRects().length && !el.disabled) || null; } catch (e) { return null; }
  }
  /** The thing that has the focus, in view after a redraw (rulings-4 17: a resize to 1024 or a phone left an opened
   *  check off screen): its scroller brought to it, the least it must (and its opened box with it where it has one).
   *  Once, where it is not in view already; never smoothly, so nothing moves twice. */
  function reveal(el) {
    if (!el || !el.isConnected || !el.getClientRects().length) return;
    const box = el.getAttribute('aria-controls') ? doc.getElementById(el.getAttribute('aria-controls')) : null;
    const seen = (x) => {
      const r = x.getBoundingClientRect();
      let sc = x.parentElement;
      while (sc && sc !== doc.body && !/(auto|scroll)/.test(root.getComputedStyle(sc).overflowY)) sc = sc.parentElement;
      const b = sc && sc !== doc.body ? sc.getBoundingClientRect() : { top: 0, bottom: root.innerHeight };
      return r.top >= b.top - 1 && r.bottom <= b.bottom + 1;
    };
    if (box && box.getClientRects().length && !seen(box)) box.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'auto' });
    if (!seen(el)) el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'auto' });
  }
  function refocusKey(k) {
    if (!k) return;
    const now = byKey(k);
    if (now) { now.focus({ preventScroll: true }); reveal(now); if (!root.requestAnimationFrame) return; }
    if (!root.requestAnimationFrame) return;
    // for a few frames: a part that draws its buttons anew takes the focused one off the page; it is found again
    let frames = 0;
    const seq = view.focusSeq = (view.focusSeq || 0) + 1;
    const later = () => {
      if (seq !== view.focusSeq || !view.root || !view.root.isConnected) return;
      const a = doc.activeElement, lost = !a || a === doc.body || !a.isConnected;
      if (lost) { const el = byKey(k); if (el) { el.focus({ preventScroll: true }); reveal(el); } }
      else if (!now && !view.root.contains(a)) return;
      // the parts lay themselves out by their width a frame or more after the draw: the focused thing is brought into
      // view again as they settle (a scroll only where it is not in view, so a still page never moves)
      else if ((frames === 6 || frames === 20 || frames === 50) && a === byKey(k)) reveal(a);
      if (++frames < 60) root.requestAnimationFrame(later);
    };
    root.requestAnimationFrame(later);
  }

  /** Everything, from State as it is now. */
  function draw() {
    const focus = view.refocus || focusedDay();
    const kept = focus ? null : focusKey();
    view.refocus = null;
    view.v = State.verdict();
    view.month = State.month(view.p.ym);
    view.at = {};
    view.whole = wholeRoom();
    if (isOpen()) {
      drawOpen();
      view.narrow = narrow();
      view.stacked = stacked();
      grids().forEach(restStop);
      if (focus) focusDay(focus);
      lightFlow(App.get('hover:flow'));
      placeOpen(false);
      refocusKey(kept);
      return;
    }
    view.form = null;
    view.openFile = null;
    if (view.snugWatch) { view.snugWatch.disconnect(); view.snugWatch = null; }
    view.root.removeAttribute('data-open');
    view.root.removeAttribute('data-framed');
    if (root.Shell) root.Shell.panelMode('side');
    view.narrow = narrow();
    view.stacked = stacked();
    App.put(view.root, todayLine(), stage());
    if (view.watch) view.watch.observe(view.at.stage);
    settle(focus);
    refocusKey(kept);
  }

  /** After a draw: the days' one tab stop, the keyboard back where it was, what is lit, and the line placed. */
  function settle(focus) {
    grids().forEach(restStop);
    if (focus) focusDay(focus);
    lightFlow(App.get('hover:flow'));
    if (view.lit) lightDays(daysOfCount(view.month, view.lit));
    placeLine(false);
  }

  // ----------------------------------------------------------------------- what the page points at, together ----

  /** The grids of days on the page: the month's (calendar or timeline), and the month before where it shows. */
  const grids = () => [view.at.grid, view.at.bgrid].filter((g) => g && g.isConnected);
  const cellsOf = (d) => grids().map((g) => g.querySelector('[data-day="' + d + '"]')).filter(Boolean);

  /** A day is pointed at, here or in the chart or the rail: the chart's rule, the day's cell and its note follow. */
  function onDay(d) {
    if (view.line && view.line.isConnected) view.line.focus(d || null);
    grids().forEach((g) => g.querySelectorAll('.is-on').forEach((c) => c.classList.remove('is-on')));
    if (d) cellsOf(d).forEach((c) => c.classList.add('is-on'));
    if (view.at.mstrip && view.at.mstrip.isConnected) view.at.mstrip.querySelectorAll('.ov-ms').forEach((m) => m.classList.toggle('is-on', m.dataset.day === d));
    const host = view.at.grid;
    if (host) {
      const c = d ? host.querySelector('[data-day="' + d + '"]') : null;
      const band = host.querySelector('.ov-tl-band');
      if (band) { if (c) { band.style.setProperty('--i', view.month.days.findIndex((x) => x.d === d)); band.setAttribute('data-on', ''); } else band.removeAttribute('data-on'); }
    }
    if (view.at.notes && view.at.notes.isConnected) view.at.notes.querySelectorAll('.ov-note').forEach((n) => n.classList.toggle('is-on', !!d && n.dataset.days.split(' ').indexOf(d) >= 0 && n.dataset.kind !== 'unusual'));
  }

  /** A file is pointed at: its tick stands out in every day of the calendar, its row and its days in the timeline. */
  function onFile(id) {
    (view.at.ticks || []).forEach((t) => t.focus(id || null));
    const host = view.at.grid;
    if (!host) return;
    host.querySelectorAll('.ov-tl-row.is-on').forEach((r) => r.classList.remove('is-on'));
    const row = id ? host.querySelector('.ov-tl-row[data-row="file"][data-file="' + id + '"]') : null;
    if (row) row.classList.add('is-on');
    lightDays(id ? shownDays().filter((day) => day.ticks.some((t) => t.id === id && t.state !== 'fine')).map((day) => day.d) : view.lit ? daysOfCount(view.month, view.lit) : null);
  }

  /** A flow is pointed at in the rail: the days on which one of its files was off are lit. */
  function lightFlow(id) {
    if (id === undefined) return;
    lightDays(id === null ? (view.lit ? daysOfCount(view.month, view.lit) : null) : shownDays().filter((day) => day.ticks.some((t) => (t.flow || '') === id && t.state !== 'fine')).map((day) => day.d));
  }
  /** Every day drawn: the month's, and the month before's where a young month shows it. */
  const shownDays = () => view.month.days.concat(view.at.bgrid && view.at.before ? view.at.before.days : []);
  /** Light days without moving the chart's rule: for a count, a flow or a file, whose days are many. */
  function lightDays(days) {
    grids().forEach(function (g) {
      g.querySelectorAll('.is-lit').forEach((c) => c.classList.remove('is-lit'));
      if (days) g.setAttribute('data-lit', ''); else g.removeAttribute('data-lit');
    });
    (days || []).forEach((d) => cellsOf(d).forEach((c) => c.classList.add('is-lit')));
    const strip = view.at.mstrip;
    if (strip && strip.isConnected) {
      if (days) strip.setAttribute('data-lit', ''); else strip.removeAttribute('data-lit');
      strip.querySelectorAll('.ov-ms').forEach((m) => m.classList.toggle('is-lit', !!days && days.indexOf(m.dataset.day) >= 0));
    }
  }

  /** Esc, with nothing over the page: the expanded day closes; a count kept lit goes out; else back to the default day. */
  function onKey(e) {
    if (onOpenKey(e)) return;
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    const r = App.route(), t = e.target;
    if (r.view !== 'overview' || r.sheet || r.panel) return;
    if (t && t.tagName && /^(input|textarea|select)$/i.test(t.tagName)) return;
    if (view.lit) {
      e.preventDefault();
      view.lit = null;
      if (view.at.counts) view.at.counts.querySelectorAll('.ov-count').forEach((x) => x.setAttribute('aria-pressed', 'false'));
      lightDays(null);
      return;
    }
    // where the day is open always, Escape leaves it alone
    if (view.whole) return;
    if (!view.p.chosen && !view.p.side) return;
    e.preventDefault();
    show({ day: null, side: null, ym: null });
  }

  // ========================================================================================= the day, expanded ====
  //
  // The third state of the page beside the month face and the day face (rulings 2 of the fifth look): a person who
  // drills in (a file's name in Why, a file's mark on the calm lane of a day with no finding, "See why", "Open the day", Enter
  // or a second press on the day's cell, the masthead's expand control, or anything that asks App.openPanel for a file
  // or a day while the overview is on screen: claims below) gets the day over the room beside the month, every fact
  // once, in two columns (rulings B of the fifth look's second set): the story (the masthead, the headline, Why large,
  // the choice with its one Decide, what waits, the day's time line) and the open file's column (the page's own part,
  // parts/evidence.js: its checks, columns, rows, month and what it is; on a day with no finding the closest call's
  // file; where the cause is a table or a step, Panels.subjectEvidence). Where there is nothing for a second column the story takes the width alone.
  // The month gives way only as far as it must, by the room the view has (its host, the scrollbar's room counted in, so
  // that a bar that comes and goes never changes the form):
  //   whole   the month as it is, the day at its right                            (from WHOLE_MIN, a 2560 or 3440 window)
  //   rail    the month in its narrow form (numerals and marks), the day ringed  (from RAIL_MIN, a 1920 window)
  //   week    the day's week as a strip on top                                    (a 1410 or 1366 window, a tablet)
  //   phone   the same strip, the day the page under it, Decide pinned at the foot
  // Where the room holds the whole form (rulings A) the day is always open: the page has no collapsed form there, the
  // address is never rewritten for the width (#today-empty shows the month and the day open), the masthead has no Month
  // and Escape leaves the day alone; a press on a day changes the day, a file's name the file's column. Under WHOLE_MIN
  // the day is expanded on a drill. In every form but the phone's the day is as tall as the view and each column
  // scrolls on its own, the choice's Decide always in view; nothing scrolls sideways. Expanded on a drill, it is a step
  // of the browser's history and in the address (#today-empty/day/2024-03-27/access_reviews): a reload keeps it, Back,
  // Escape, the masthead's Month and a press on the month's name leave it. The arrow keys left and right go to the day
  // before and after. It grows from the day's card (a clip, no scaling of text; none under reduced motion); the focus
  // goes into it, and back to what opened it when it closes.
  const WHOLE_MIN = 1960;              // the calendar whole (about 680) and a day of two columns (1250) beside it
  const RAIL_MIN = 1400;               // the month's rail (264) and a day of two columns
  const PHONE_MAX = 560;               // under this, a phone: one column, the page scrolls
  const TWO_COLS = 880;                // the day's own width from which it stands in two columns
  const OPEN_MAX = 3120;               // the widest the page grows to while a day is expanded (rulings-3 20: the owner's
                                       // 3440 window, the month and the day to the masthead's edges)
  const MONTH_W = 680, RAIL_W = 264, X_GAP = 24;
  const MIN_H = 360;                   // the least height of the expanded day's frame (a lower view scrolls instead)

  /** The room the view gives the page: the host's width with its scrollbar's room counted in, less its padding. */
  function roomOf() {
    const host = view.host;
    if (!host || !host.getClientRects().length) return 0;
    const cs = root.getComputedStyle(host);
    const w = host.getBoundingClientRect().width - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0) - (parseFloat(cs.borderLeftWidth) || 0) - (parseFloat(cs.borderRightWidth) || 0);
    return Math.min(OPEN_MAX, Math.floor(w));
  }
  /** The room holds the month whole and the day in two columns: the day is open there whatever the address says. */
  const wholeRoom = () => roomOf() >= WHOLE_MIN;
  /** The day is drawn open: asked for by the address, or always where the room holds it (view.whole, set by draw()). */
  const isOpen = () => !!(view.p && view.p.open) || !!view.whole;
  /** What a change of day asks of the address: the day open, in every form (rulings-3 24: the address follows the day in
   *  the always-open form too, in place). Only the day the page opens on, which nobody picked, keeps the bare address. */
  const dayOpen = () => 'day';
  /** The form the month takes beside the expanded day, and the day's columns, for a room. */
  function openForm(room) {
    const form = room >= WHOLE_MIN ? 'whole' : room >= RAIL_MIN ? 'rail' : room >= PHONE_MAX ? 'week' : 'phone';
    const own = room - (form === 'whole' ? MONTH_W + X_GAP : form === 'rail' ? RAIL_W + X_GAP : 0);
    const cols = form === 'phone' ? 1 : own >= TWO_COLS ? 2 : 1;
    return { form, cols, framed: form !== 'phone' && (cols > 1 || form === 'whole' || form === 'rail') };
  }

  /** The file whose evidence stands open: the one asked for, else the day's cause where it is a file, else on a day with
   *  no finding its closest call's file (rulings D; never put in the address). */
  function openFileOf(day) {
    const o = view.p.open || '';
    let id = o.indexOf('file:') === 0 ? o.slice(5) : null;
    // a file the record does not know on that day (an address typed by hand): the day's cause, as the bare day's address
    if (id) { let f0 = null; try { f0 = State.file(id, day.d); } catch (e) { f0 = null; } if (!f0) id = null; }
    if (!id) id = day && day.cause && day.cause.file ? day.cause.file : null;
    if (!id && day && !day.cause) { let c = null; try { c = State.calm(day.d); } catch (e) { c = null; } id = c && c.closest && c.closest.file ? c.closest.file : null; }
    if (!id) return null;
    let f = null; try { f = State.file(id, day.d); } catch (e) { f = null; }
    return f ? id : null;
  }

  /** What had the focus when the day was opened, said so that it can be found again once the page is drawn anew. */
  function noteOpener() {
    const a = doc.activeElement;
    if (!a || !view.root || !view.root.contains(a) || a === doc.body) { view.opener = null; return; }
    view.opener = { act: a.getAttribute('data-act'), day: a.getAttribute('data-day'), file: a.getAttribute('data-file'), check: a.getAttribute('data-check'), tab: a.getAttribute('data-tab') };
  }
  function findOpener() {
    const o = view.opener;
    view.opener = null;
    if (!o || !o.act || !view.root) return null;
    const sel = '[data-act="' + o.act + '"]' + (o.day ? '[data-day="' + o.day + '"]' : '') + (o.file ? '[data-file="' + o.file + '"]' : '') + (o.check ? '[data-check="' + o.check + '"]' : '') + (o.tab ? '[data-tab="' + o.tab + '"]' : '');
    try { return Array.prototype.find.call(view.root.querySelectorAll(sel), (el) => el.getClientRects().length) || null; } catch (e) { return null; }
  }

  /** Expand a day, with a file's evidence open ('file:<id>') or its cause's ('day'): a step of the browser's history
   *  (in place where a day is already expanded). */
  function expand(d, open, tab) {
    const day = dayOf(d);
    if (!day || !arrived(day)) return;
    if (!isOpen()) noteOpener();
    const p = Object.assign({}, view.p, { day: d, chosen: true, ym: null, open: open || 'day', tab: tab || null });
    // a step of the history where the day was not open; in place where it was, and in the always-open form, where the
    // address only follows what is on show (rulings-3 24)
    App.go('overview', paramsOf(p), { replace: !!view.p.open || !!view.whole });
  }
  /** One day is current after Escape too (rulings-4 15): the month comes back under a pointer that has not moved, and a
   *  day under it would light up and open its card as if pointed at. Until the pointer really moves (its place changes;
   *  the browser's own move after a change of layout keeps it), no day lights and no card opens. */
  function quietPointer() {
    view.quiet = true;
    if (view.root) view.root.setAttribute('data-quiet', '');
    App.set('hover:day', null);
    let at = null;
    const moved = (e) => {
      if (at === null) { at = [e.clientX, e.clientY]; return; }
      if (Math.abs(e.clientX - at[0]) + Math.abs(e.clientY - at[1]) < 3) return;
      view.quiet = false;
      if (view.root) view.root.removeAttribute('data-quiet');
      doc.removeEventListener('pointermove', moved, true);
    };
    if (view.quietOff) view.quietOff();
    doc.addEventListener('pointermove', moved, true);
    view.quietOff = () => { doc.removeEventListener('pointermove', moved, true); view.quietOff = null; };
  }
  /** The focus back on what opened the expanded day, once the month is drawn again; it may be drawn a frame or two
   *  later (the calm lane's marks are laid out by their width), and the day's cell holds the focus until it is there. */
  function restoreFocus() {
    // what opened the day was another day (a cell, a tile of the week, a row of the rail: the arrows walked on from it):
    // the focus goes to the day picked, the one day current (rulings-4 15), never back to the day it started from
    const o = view.opener;
    if (o && o.day && o.day !== view.p.day && /^(day|week-day|rail-day|note)$/.test(o.act || '')) view.opener = null;
    const want = view.opener;
    const to = findOpener();
    if (to) to.focus({ preventScroll: true });
    else if (!focusDay(view.p.day) && view.at.dayTab) view.at.dayTab.focus({ preventScroll: true });
    if (!want || !root.requestAnimationFrame) return;
    // for a few frames after, where the part drew its buttons anew (the focused one gone from the page), or drew them
    // only now, the focus goes to what opened the day again; never once someone has moved it elsewhere on purpose
    let frames = 0, done = !!to;
    const later = () => {
      if (isOpen() || !view.root || !view.root.isConnected) return;
      const a = doc.activeElement, lost = !a || a === doc.body || !a.isConnected;
      const onDay = a && a.matches && a.matches('.ov-day, .ov-tl-day') && view.root.contains(a);
      if (lost || (!done && onDay)) {
        view.opener = want;
        const el = findOpener();
        if (el) { el.focus({ preventScroll: true }); done = true; }
      }
      if (++frames < 90) root.requestAnimationFrame(later);           // about a second and a half: the fit's last pass is at 800 ms
    };
    root.requestAnimationFrame(later);
  }
  /** Back to the month, the same day picked: the step back where the expanded day was one, else in place. */
  function collapse() {
    if (!view.p.open || view.whole) return;
    const d = view.p.day;
    quietPointer();
    view.collapsing = true;
    try {
      // a step of its own, as expanding was (rulings-3 24): Back after Escape returns to the expanded day, and Forward
      // undoes it. The month comes back on this same day, picked.
      const p = Object.assign({}, view.p, { day: d, chosen: true, ym: null, open: null, tab: null, side: null });
      App.go('overview', paramsOf(p));
    } finally { view.collapsing = false; }
    restoreFocus();
  }
  /** The day before or after that has arrived, within the record; null at either end. */
  function dayStep(d, by) {
    const months = State.months().map((m) => m.month);
    for (let i = 1, x = date.add(d, by); i < 70; i++, x = date.add(x, by)) {
      if (months.indexOf(date.month(x)) < 0) return null;
      const day = dayOf(x);
      if (!day) return null;
      if (arrived(day)) return x;
    }
    return null;
  }
  function stepDay(by) {
    const to = dayStep(view.p.day, by);
    if (to) show({ day: to, ym: null, open: dayOpen(), tab: null });
  }

  /** The masthead: the way back to the month, the day before and after, the day as a date, its state. */
  function openHead(day) {
    const now = waitsNow(day), long = now ? waitedFor(day) : '';
    // where the day is open always (the whole form), there is no month to go back to: no Month button
    const back = view.whole ? null : Kit.button('Month', { kind: 'line', sm: true, icon: 'calendar-days', act: 'day-collapse', onClick: collapse });
    if (back) { back.setAttribute('aria-label', 'Back to ' + view.month.name + ', ' + day.label + ' picked'); back.title = 'Back to the month (Esc)'; }
    const prev = dayStep(day.d, -1), next = dayStep(day.d, 1);
    const step = (to, icon, act, said) => Kit.button(to ? fmt.day(to) : said, { kind: 'ghost', sm: true, iconOnly: true, icon, act, disabled: !to, onClick: () => stepDay(icon === 'chevron-left' ? -1 : 1) });
    const title = h('h2.ov-xdate', { id: 'ov-xday-title', tabindex: '-1' },
      h('span.ov-xdate-n.num', null, String(+day.d.slice(8))),
      h('span.ov-xdate-dm', null, h('span', null, fmt.day(day.d).replace(/ \d+$/, '')), h('span', { 'data-tone': now ? 'bad' : null }, day.isToday ? 'Today' : now && long ? 'Waiting ' + long : '')));
    const head = h('header.ov-xhead', null, back, h('div.ov-xnav', { role: 'group', 'aria-label': 'Day before or after' }, step(prev, 'chevron-left', 'day-prev', 'No earlier day'), step(next, 'chevron-right', 'day-next', 'No later day')), title, dayState(day));
    view.at.xtitle = title;
    return head;
  }

  /** The open file's column: the page's own part (OverviewParts.evidence, parts/evidence.js; rulings-3 15), drawn in the
   *  section that carries its hooks; a table's or a step's day draws that thing's own (subjectEvidence). Null where no
   *  file is open or the part gives nothing. */
  function evidence(day) {
    const id = openFileOf(day);
    if (!id) return subjectEvidence(day);
    const file = State.file(id, day.d);
    const isCause = !!(day.cause && day.cause.file === id);
    const own = tryPart('evidence', { day, date: day.d, id, file, cause: isCause,
      toCause: !isCause && day.cause && day.cause.file ? () => show({ open: 'day', tab: null }) : null,
      openFile: (other) => expand(day.d, 'file:' + other),
      // another day of the same file, from its month: that day with this file open
      openDay: (other) => expand(other, 'file:' + id) });
    return own ? h('section.ov-ev', { 'aria-labelledby': 'ov-ev-name', 'data-part': 'evidence', 'data-file': id }, own) : null;
  }
  /** A day whose cause is a table or a step (Thu Mar 7: Platform impact): that thing's own evidence, under a head like
   *  the file's (Panels.subjectEvidence, where the panels give it); null where there is none. */
  function subjectEvidence(day) {
    const c = day && day.cause, P = root.Panels;
    if (!c || (c.kind !== 'output' && c.kind !== 'step') || !P || typeof P.subjectEvidence !== 'function') return null;
    const id = c.id || (c.subject && c.subject.id);
    if (!id) return null;
    let col = null;
    try { col = P.subjectEvidence({ kind: c.kind, id, date: day.d }); } catch (e) { if (root.console) root.console.error('Panels.subjectEvidence', e); col = null; }
    if (!col || typeof col.nodeType !== 'number') return null;
    let thing = null;
    try { thing = c.kind === 'output' ? State.output(id, day.d) : null; } catch (e) { thing = null; }
    const flow = (thing && thing.flowName) || c.flowName || '';
    const head = h('div.ov-ev-head', null, Kit.icon(c.kind === 'step' ? 's-step' : 's-output', { size: 16 }), h('h3.ov-ev-name', { id: 'ov-ev-name' }, c.short || c.name || (thing && thing.name) || id),
      flow ? h('span.ov-ev-flow', null, flow) : null);
    return h('section.ov-ev', { 'aria-labelledby': 'ov-ev-name', 'data-part': 'evidence', 'data-subject': c.kind, 'data-id': id }, head, col);
  }

  /** The expanded day: its masthead, then its columns as the form allows. */
  function openDay(fm) {
    const d = view.p.day, day = dayOf(d);
    const v = view.v, isV = !!(v && v.day && v.day.d === d);
    const parts = headParts(day);
    const head = h('h2.ov-headline', { id: 'ov-headline', 'data-size': isV || waitsNow(day) ? null : 'past' }, h('b', null, whole(sentence(parts.lead))), parts.detail ? [' ', h('span', null, whole(sentence(parts.detail)))] : null);
    const note = isV && v.note ? h('p.ov-note-line', null, Kit.icon('info', { size: 14 }), v.note) : null;
    const say = h('div.ov-say', null, head, reach(day, isV), note);
    let story, outs = null;
    if (needed(day) || day.cause) story = [why(day), extraOf(day)];
    else {
      const ord = ordinary(day);
      outs = ord.find((x) => x && x.getAttribute && x.getAttribute('data-part') === 'waits') || null;
      story = ord.filter((x) => x !== outs);
    }
    const reachSec = outs || waits(day);
    view.openFile = openFileOf(day);
    const acting = act(day), line = soFar(day), ev = evidence(day);
    const col = (name, kids) => h('div.ov-xcol', { 'data-col': name }, kids);
    // two columns, never three (rulings B): the story in the order read (the headline, Why, the choice with its one
    // Decide, what waits, the day's line), then the open file; with nothing for a second column the story stands alone
    // across the width, its pictures large
    const cols = fm.cols >= 2 && ev ? [col('story', [say, story, acting, reachSec, line]), col('evidence', ev)]
      : [col('story', [say, story, acting, ev, reachSec, line])];
    const el = h('section.ov-xday', { 'aria-labelledby': 'ov-xday-title', 'data-cols': String(cols.length), 'data-lk-tone': waitsNow(day) ? 'bad' : null },
      openHead(day), h('div.ov-xbody', null, cols));
    markOpenFile(el, view.openFile);
    // a check's mark in Why's strip, pressed here, also opens that check's evidence beside it
    el.addEventListener('click', function (e) {
      const m = e.target.closest && e.target.closest('[data-part="why"] [data-check]');
      if (m) openCheck(m.getAttribute('data-check'), false);
    });
    view.at.xday = el;
    return el;
  }
  /** The open file marked where the day's files are drawn (a day with no finding: the lane's marks and the list's rows,
   *  [data-act="calm-file"]): aria-current, and again whenever the part draws its marks anew (it lays them out by its
   *  width, a frame or two after the day is drawn). Only a mark that lacks it is touched, so a day at rest stays still. */
  function markOpenFile(el, id) {
    if (view.markWatch) { view.markWatch.disconnect(); view.markWatch = null; }
    if (!id) return;
    const mark = () => el.querySelectorAll('[data-act="calm-file"]').forEach(function (b) {
      const on = b.getAttribute('data-file') === id;
      if (on && b.getAttribute('aria-current') !== 'true') b.setAttribute('aria-current', 'true');
      else if (!on && b.hasAttribute('aria-current')) b.removeAttribute('aria-current');
    });
    mark();
    if (root.MutationObserver) {
      view.markWatch = new root.MutationObserver(function (ms) { if (ms.some((m) => m.addedNodes.length)) mark(); });
      view.markWatch.observe(el, { childList: true, subtree: true });
    }
  }
  /** The part of the open file asked for (a check's evidence, its rows), brought into view in its column. */
  function revealTab() {
    const tab = view.p.tab, ev = view.at.xday && view.at.xday.querySelector('[data-part="evidence"]');
    if (!tab || !ev) return;
    const part = ev.querySelector('[data-sec="' + tab + '"]');
    if (part) part.scrollIntoView({ block: 'start', behavior: 'auto' });
  }
  /** Open a check's evidence in the open file's list and bring it into view. */
  function openCheck(id, focus) {
    const ev = view.at.xday && view.at.xday.querySelector('[data-part="evidence"]');
    // a check of the file's column by its hook (rulings G), the page's own rows also by their class
    const row = ev && (ev.querySelector('[data-act="check"][data-check="' + id + '"]') || ev.querySelector('.pn-check[data-check="' + id + '"]'));
    if (!row) return;
    if (row.getAttribute('aria-expanded') !== 'true') row.click();
    row.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
    if (focus) row.focus({ preventScroll: true });
  }

  /** The rail earns its height (rulings-3 22): under the small month, the month's days that needed a look, a row each,
   *  one kind of thing a row (rulings-4 14): the day's glyph, its date, the short name of what its headline is about
   *  (never a check's sentence, never cut) and the one figure that headline is about (OverviewParts.figure: a count, a
   *  share's points, a learned test's short name; never a raw score), the open day marked, a press away. The list fills
   *  the rail and scrolls inside it. */
  function railList(month) {
    const figure = root.OverviewParts && typeof root.OverviewParts.figure === 'function' ? root.OverviewParts.figure : null;
    const days = month.days.filter((day) => arrived(day) && needed(day));
    if (!days.length) return null;
    const rows = days.map(function (day) {
      let cell = null; try { cell = State.cell(day.d); } catch (e) { cell = null; }
      const lead = cell && cell.lead, about = lead && lead.about;
      let fig = null;
      if (figure) { try { fig = figure({ State, App, day, cell }); } catch (e) { fig = null; } }
      // the file's (or table's, step's) short name, never a check's sentence; its figure the headline's (rulings-4 14)
      const name = (fig && fig.name) || (about && (about.short || about.name)) || (day.cause && (day.cause.short || day.cause.name)) || '';
      const num = fig && fig.num ? fig.num : null;
      const on = day.d === view.p.day;
      return h('li', null, h('button.ov-rl', { type: 'button', 'data-act': 'rail-day', 'data-day': day.d, 'data-tone': toneOf(day), 'aria-current': on ? 'true' : null,
        'aria-label': nameOfDay(day), onclick: () => select(day.d, true) },
        glyph(day, 14), h('span.ov-rl-d.num', null, fmt.day(day.d).slice(0, 3) + ' ' + dom(day.d)), h('span.ov-rl-n', null, name), num ? h('span.ov-rl-v.num', null, num) : null));
    });
    return h('div.ov-xrail-list', null, h('h3.ov-sec-h', null, 'Needed a look', h('span.num', null, ' ' + fmt.n(days.length))), h('ul', null, rows));
  }

  /** The month beside the expanded day, in its form: whole, a rail, or the day's week as a strip. */
  function openMonth(fm) {
    const month = view.month;
    const back = (kids) => h('button.ov-mname-btn', { type: 'button', 'data-act': 'month-collapse', 'aria-label': month.name + ': back to the month', title: 'Back to the month', onclick: collapse }, kids);
    if (fm.form === 'whole') {
      // the whole form is the page itself where the room holds it (rulings A): the month's name is only its name
      const mh = monthHead(month);
      view.at.slot = h('div.ov-slot', null, slot(month));
      return h('div.ov-xmonth', { 'data-form': 'whole' }, mh, view.at.slot);
    }
    if (fm.form === 'rail') {
      const months = State.months(), i = months.findIndex((m) => m.month === month.month);
      const step = (to, icon, act) => Kit.button(to ? to.name : 'No other month', { kind: 'ghost', sm: true, iconOnly: true, icon, act, disabled: !to, onClick: () => to && show({ ym: to.month }) });
      view.at.slot = h('div.ov-slot', null, calendar(month));
      return h('div.ov-xmonth', { 'data-form': 'rail' },
        h('div.ov-xrail-head', null, back(h('h2.ov-mname', { id: 'ov-month' }, month.name)), h('div.ov-mnav', { role: 'group', 'aria-label': 'Month' }, step(months[i - 1], 'chevron-left', 'month-prev'), step(months[i + 1], 'chevron-right', 'month-next'))),
        view.at.slot, railList(month));
    }
    view.at.slot = null;
    return h('div.ov-xmonth', { 'data-form': fm.form }, weekStrip(view.p.day));
  }

  /** Draw the page with the day expanded. */
  function drawOpen() {
    const fm = openForm(roomOf());
    view.form = fm;
    view.root.setAttribute('data-open', fm.form);
    view.root.toggleAttribute('data-framed', fm.framed);
    const month = openMonth(fm), day = openDay(fm);
    const el = h('div.ov-xstage', { 'data-form': fm.form, 'data-cols': day.getAttribute('data-cols') }, month, day);
    view.at.xstage = el;
    App.put(view.root, el);
    if (root.Shell) root.Shell.panelMode('float');
    fitOpen();
    // the story's sections draw their pictures a frame or two later: the sliver is judged again when one of them
    // changes its own size (the gaps closing moves them, never resizes them, so this cannot call itself)
    if (view.snugWatch) { view.snugWatch.disconnect(); view.snugWatch = null; }
    const story = el.querySelector('.ov-xcol[data-col="story"]');
    if (story && root.ResizeObserver && view.form.framed) {
      view.snugWatch = new root.ResizeObserver(() => { if (story.isConnected) snugStory(el); });
      Array.prototype.forEach.call(story.children, (k) => view.snugWatch.observe(k));
    }
  }

  /** The frame: as tall as the view (its padding kept), each column scrolling on its own; the phone's page scrolls. */
  function fitOpen() {
    const st = view.at.xstage, host = view.host;
    if (!st || !st.isConnected || !host) return;
    if (!view.form || !view.form.framed) { if (st.style.height) st.style.height = ''; return; }
    const cs = root.getComputedStyle(host);
    const hostR = host.getBoundingClientRect(), stR = st.getBoundingClientRect();
    const bottom = hostR.top + (parseFloat(cs.borderTopWidth) || 0) + host.clientHeight - (parseFloat(cs.paddingBottom) || 0);
    const want = Math.max(MIN_H, Math.floor(bottom - stR.top - 1)) + 'px';
    if (st.style.height !== want) st.style.height = want;
    // each column's height to grow into (rulings-3 21): a part that fills its column reads --ov-col-h (the column's own
    // inner height, set only when it changes) or measures the column itself; nothing here stands in its way
    st.querySelectorAll('.ov-xcol').forEach(function (c) {
      const v = c.clientHeight + 'px';
      if (c.style.getPropertyValue('--ov-col-h') !== v) c.style.setProperty('--ov-col-h', v);
    });
    snugStory(st);
  }
  /** The story column never scrolls for a sliver (rulings-4 17; Sun Mar 17 at 1366x768 stood 4 px over): where its
   *  sections run past its foot by 24 px or less, their gaps close a step (data-fit="snug"). Measured with the gaps open
   *  each time, in the same frame (no paint between), so the answer is the same however often it is asked and nothing
   *  flips; the column's width never changes with it (its scrollbar's room is kept). */
  const SLIVER = 24;
  function snugStory(st) {
    const c = st.querySelector('.ov-xcol[data-col="story"]');
    if (!c) return;
    const was = c.getAttribute('data-fit') === 'snug';
    if (was) c.removeAttribute('data-fit');
    const over = c.scrollHeight - c.clientHeight;
    const snug = over > 0 && over <= SLIVER;
    if (snug) c.setAttribute('data-fit', 'snug');
  }

  /** The binding in the expanded form: the look's brackets and week band round the picked day where the month shows its
   *  cells (whole, rail), and its fit of the headline; nothing across the gutter. */
  function placeOpen(animate) {
    fitOpen();
    const own = root.OverviewBinding;
    if (!own || typeof own.place !== 'function' || !view.at.xday) return;
    const d = view.p.day, tl = view.p.mode === 'timeline' && view.form && view.form.form === 'whole';
    const cell = view.at.grid && view.at.grid.isConnected ? view.at.grid.querySelector((tl ? '.ov-tl-day' : '.ov-day') + '[data-day="' + d + '"]') : null;
    try {
      own.place({ on: !!cell && cell.getClientRects().length > 0, animate: !!animate && !reduced(), stage: null, slot: view.at.slot || null, cell: cell || null, panel: view.at.xday,
        head: null, tab: null, face: 'day', mode: tl ? 'timeline' : 'calendar', stacked: false, day: dayOf(d), month: view.month, root: view.root });
    } catch (e) { if (root.console) root.console.error('OverviewBinding.place', e); }
    fitOpen();
  }

  /** The change of state, seen: the expanded day grows from the card it was (a clip from the card's place to its own,
   *  the text laid out once, at its final place); the panel comes back with a short fade. None under reduced motion. */
  function growFrom(el, r) {
    if (!el || !r || reduced() || typeof el.animate !== 'function') return;
    const n = el.getBoundingClientRect();
    if (!n.width || !n.height) return;
    const clamp = (v, hi) => Math.max(0, Math.min(Math.max(0, hi), Math.round(v)));
    const t = clamp(r.top - n.top, n.height - 40), l = clamp(r.left - n.left, n.width - 40);
    const rr = clamp(n.right - r.right, n.width - l - 40), b = clamp(n.bottom - r.bottom, n.height - t - 40);
    el.animate([{ clipPath: 'inset(' + t + 'px ' + rr + 'px ' + b + 'px ' + l + 'px round 16px)', opacity: 0.55 }, { clipPath: 'inset(0px 0px 0px 0px round 16px)', opacity: 1 }],
      { duration: 260, easing: 'cubic-bezier(.2, .7, .2, 1)' });
  }
  function fadeIn(el) {
    if (!el || reduced() || typeof el.animate !== 'function') return;
    el.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' });
  }

  /** Esc leaves the expanded day; the arrow keys left and right go to the day before and after, wherever nothing else on
   *  the page owns them (the calendar's days, a strip of checks, a choice, a table). */
  const ARROW_OWNERS = '.ov-grid, .ov-tl, .ov-wk, .ov-mstrip, [role="radiogroup"], [role="radio"], [role="tablist"], [role="tab"], [role="slider"], [role="listbox"], [role="menu"], [data-check], [data-rove], .k-seg, .k-table-scroll, input, textarea, select, [contenteditable="true"]';
  function onOpenKey(e) {
    if (!isOpen() || e.defaultPrevented) return false;
    const r = App.route(), t = e.target;
    if (r.view !== 'overview' || r.sheet || r.panel) return false;
    const typing = t && t.tagName && /^(input|textarea|select)$/i.test(t.tagName);
    // Escape closes an open check first, wherever the focus is (rulings-3 25: the part's own Escape only hears it from
    // inside the file's column); then it leaves an expanded day; where the day is open always it leaves the day alone
    // (onKey may still put out a count)
    if (e.key === 'Escape' && !typing) {
      const ev = view.at.xday && view.at.xday.querySelector('[data-part="evidence"]');
      const openBtn = ev && ev.querySelector('[data-act="check"][aria-expanded="true"]');
      if (openBtn) {
        e.preventDefault();
        const a = doc.activeElement, lost = !a || a === doc.body || !a.isConnected;
        openBtn.click();
        if (lost || ev.contains(a)) openBtn.focus({ preventScroll: true });
        return true;
      }
      if (view.whole) return false;
      e.preventDefault(); collapse(); return true;
    }
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && !(t && t.closest && t.closest(ARROW_OWNERS))) {
      e.preventDefault();
      stepDay(e.key === 'ArrowLeft' ? -1 : 1);
      return true;
    }
    return false;
  }

  // ================================================================================================= the view ====

  App.view('overview', {
    title: 'Overview',
    icon: 'layout-dashboard',

    mount(el, params) {
      if (root.Shell) { root.Shell.viewMode('page'); root.Shell.panelMode('side'); root.Shell.bar(); }
      view.host = el;
      view.p = read(params);
      view.waited = waitingDays();
      view.open = null;
      view.line = null;
      view.lineOf = null;
      view.lit = null;
      view.root = h('div.ov');
      App.put(el, view.root);
      draw();
      App.watch('hover:day', onDay);
      App.watch('hover:file', onFile);
      App.watch('hover:flow', lightFlow);
      doc.addEventListener('keydown', onKey);
      if (root.ResizeObserver) {
        view.watch = new root.ResizeObserver(() => {
          // the expanded day: drawn again where the room calls for another form or another count of columns, else its
          // frame fitted to the view's height again
          // the room crossing WHOLE_MIN goes between the open form and the month with its panel, the day and the file kept
          if (wholeRoom() !== !!view.whole) {
            // narrower than the always-open form, on the day the page opened on: where someone is at work in the day (the
            // focus in it, a check open) it stays open, and the address says so; else the month comes back with its panel
            const xd = view.at.xday, a = doc.activeElement;
            const busy = view.whole && !view.p.open && xd && xd.isConnected && ((a && xd.contains(a)) || xd.querySelector('[data-part="evidence"] [data-act="check"][aria-expanded="true"]'));
            if (busy) {
              const p = Object.assign({}, view.p, { chosen: true, ym: null, open: view.openFile && !(dayOf(view.p.day).cause && dayOf(view.p.day).cause.file === view.openFile) ? 'file:' + view.openFile : 'day' });
              App.go('overview', paramsOf(p), { replace: true });
              return;
            }
            draw(); return;
          }
          if (isOpen()) { const fm = openForm(roomOf()); if (!view.form || fm.form !== view.form.form || fm.cols !== view.form.cols) draw(); else placeOpen(false); return; }
          if (narrow() !== view.narrow || stacked() !== view.stacked) draw(); else placeLine(false);
        });
        view.watch.observe(view.root);
        view.watch.observe(el);
        if (view.at.stage) view.watch.observe(view.at.stage);           // the stage as drawn now; draw() watches each new one
      }
      if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(() => { if (view.root && view.root.isConnected) placeLine(false); });
    },

    update(params, change) {
      const was = view.p, waited = view.waited || [];
      const wasOpen = !!was.open || !!view.whole;
      view.p = read(params);
      // The data changed and the day on show by default was waiting and no longer is: it was just decided, by the
      // panel's button, the D key or anywhere else. The page stays on that day's Day face, its receipt, until the
      // person moves on; the address says so too. (The open form drawn for the room alone keeps the day the same way.)
      if (change && !view.p.open && !was.chosen && !params.day && waited.indexOf(was.day) >= 0 && waitingDays().indexOf(was.day) < 0 && dayOf(was.day)) {
        view.p = Object.assign({}, view.p, { day: was.day, chosen: true, side: 'day', ym: was.ym });
        Promise.resolve().then(() => { if (view.root && view.root.isConnected && view.p.day === was.day) show({}); });
      }
      view.waited = waitingDays();
      // the day expanded, or back to the month: drawn anew, the change seen (it grows from the day's card; the card
      // comes back with a fade), the focus into it or back to what opened it. Where the day is open always nothing
      // changes form here.
      if (wasOpen !== isOpen()) {
        const from = view.p.open ? (view.at.panel && view.at.panel.isConnected ? view.at.panel.getBoundingClientRect() : null) : null;
        draw();
        if (isOpen()) {
          if (view.host && view.host.scrollTop) view.host.scrollTop = 0;
          growFrom(view.at.xday, from);
          if (view.at.xtitle) view.at.xtitle.focus({ preventScroll: true });
          revealTab();
        } else {
          fadeIn(view.at.panel);
          if (!view.collapsing) restoreFocus();
        }
        return;
      }
      if (isOpen()) {
        const moved = change || was.day !== view.p.day || was.open !== view.p.open || was.ym !== view.p.ym || was.mode !== view.p.mode;
        if (moved) {
          draw();
          // a step to another day keeps the keyboard where it was, found by its hooks (draw: the day before or after, a
          // check, a file), else on the day's title
          if (!change && view.at.xtitle && (!doc.activeElement || doc.activeElement === doc.body)) view.at.xtitle.focus({ preventScroll: true });
        }
        if (moved || was.tab !== view.p.tab) revealTab();
        return;
      }
      if (change || was.ym !== view.p.ym) { draw(); return; }
      if (was.mode !== view.p.mode) redrawSlot();
      view.refocus = null;                             // the arrows' pick: the cell kept its focus, nothing redrawn
      if (was.day !== view.p.day || faceOf(was) !== faceOf(view.p)) retell();
      else if (was.mode !== view.p.mode) placeLine(false);
    },

    // The overview shows a file, or a day, itself: the day expanded with that file's evidence open (App.openPanel asks
    // here first, core.js). A file asked for on a day that has not arrived opens on the day on show.
    claims(subject) {
      if (!subject || (subject.kind !== 'file' && subject.kind !== 'day') || !view.root || !view.root.isConnected) return false;
      let d = subject.kind === 'day' ? (subject.id || subject.date) : (subject.date || view.p.day);
      let day = dayOf(d);
      if (!day || !arrived(day)) { d = view.p.day; day = dayOf(d); }
      if (!day || !arrived(day)) return false;
      if (subject.kind === 'file') { let f = null; try { f = State.file(subject.id, d); } catch (e) { f = null; } if (!f) return false; }
      const tab = subject.tab === 'data' ? 'rows' : subject.tab || null;
      expand(d, subject.kind === 'file' ? 'file:' + subject.id : 'day', tab);
      return true;
    },
    /** What the address says of the page after the scenario: the expanded day, and its open file. */
    address(params) {
      const p = params || {};
      // a day picked beside the month (after Escape, or a press): 'on/<day>', so that a reload keeps it (rulings-4 15)
      if (!p.open && /^\d{4}-\d\d-\d\d$/.test(p.day || '')) return 'on/' + p.day;
      if (!p.open || !/^\d{4}-\d\d-\d\d$/.test(p.day || '')) return '';
      return 'day/' + p.day + (String(p.open).indexOf('file:') === 0 ? '/' + String(p.open).slice(5) : '');
    },
    fromAddress(rest) {
      const on = /^on\/(\d{4}-\d\d-\d\d)\/?$/.exec(String(rest || ''));
      if (on) { const dd = dayOf(on[1]); return dd && arrived(dd) ? { day: on[1] } : null; }
      const m = /^day\/(\d{4}-\d\d-\d\d)(?:\/([A-Za-z0-9_.-]+))?\/?$/.exec(String(rest || ''));
      if (!m) return null;
      const day = dayOf(m[1]);
      if (!day || !arrived(day)) return null;
      // a file the record does not know opens the day on its cause (rulings-3 24)
      let known = false;
      if (m[2]) { try { known = !!State.file(m[2], m[1]); } catch (e) { known = false; } }
      return { day: m[1], open: m[2] && known ? 'file:' + m[2] : 'day' };
    },

    unmount() {
      doc.removeEventListener('keydown', onKey);
      if (view.quietOff) view.quietOff();
      view.quiet = false;
      if (view.markWatch) { view.markWatch.disconnect(); view.markWatch = null; }
      if (view.snugWatch) { view.snugWatch.disconnect(); view.snugWatch = null; }
      if (view.watch) view.watch.disconnect();
      view.watch = null;
      view.line = null;
      view.at = {};
      App.set('hover:day', null);
      App.set('hover:file', null);
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
