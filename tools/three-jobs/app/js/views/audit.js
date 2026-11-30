// js/views/audit.js: App.view('audit'), the Audit log. What an auditor reads: who did what, when and why.
//
// What it holds, on two sides of one segmented control:
//   Log       the record by the day each entry is about, the newest day first. A day is one line: the day, its
//             outcome where it was no ordinary day, what it was about, its entries as a row of glyphs, who acted.
//             A press opens it in place (its line then sticks): each entry a row with the time, a glyph for its
//             kind, who, the text and the reason as a quote. Days in a row that went out on their own fold into
//             one line. Above it the two months as a rail of days (Charts.rail): a press on a day shows that day
//             alone. Filters: a chip a kind, a person, a search field; a filter shows the entries it leaves, opened.
//   Changes   the dated changes to the rules and what was going on, as a timeline over the two months (a lane for
//             rules, a lane for what was going on, the days under them), then each as a row with its day, what, who
//             and why; a press opens what it changed, who agreed, and its own step. One still to come is dashed.
//
// How it is called: App.go('audit', { day, entry }). `day` shows one day; `entry` opens its day, scrolls to the
// entry, marks it and opens it where it opens in place. Three more, this view's own, for a link that names them:
// `side` ('log' or 'changes'), `kind` (a kind of entry) and `person` (a person's id); with `side: 'changes'` an
// `entry` about a rule change or something going on opens that dated thing there. Every figure, name and sentence
// is State's (State.record, State.changes, State.events, State.month); a row's text is the entry's own with its day,
// said by the day line, left off.
//
// What it opens: a row about a day opens App.openPanel({ kind: 'day', id: day }); a rule change, an agreement and
// what was going on open their own card in place; "Export for an auditor" (the bar) says what the bag would hold.
//
// Hooks for the walkthroughs (data-act):
//   audit-side (data-side: log | changes)    the two sides
//   audit-filter (data-filter: all | <kind>) a chip a kind of entry; audit-filter-more opens the kinds that are no
//                                            chip (its menu's rows are the kit's [data-item=<kind>])
//   audit-person                             the person filter (its menu's rows are the kit's [data-item=<person id>])
//   audit-search                             the search field
//   audit-day (data-day)                     a day's line: opens and closes its entries
//   audit-run (data-run: "first>last")       days that went out on their own, folded: opens and closes them
//   audit-entry (data-entry)                 an entry's row: opens the day's panel, or its own card in place
//   audit-day-clear                          the chip that says which day is on screen: back to every day
//   audit-change (data-change | data-event)  a mark on the timeline, and a row of the Changes side
//   audit-export                             "Export for an auditor", in the bar; audit-copy inside it copies the log
//   (the rail's days are the Charts' own: [data-act=day][data-d])
(function () {
  'use strict';

  const App = window.App, State = window.State, Kit = window.Kit;
  const h = App.h, fmt = App.fmt, date = App.date;

  // ------------------------------------------------------------------------------------------------- words ----

  // A glyph for each kind of entry. A kind this file does not know takes a plain dot.
  const KIND_ICONS = { published: 's-normal', held: 's-paused', sent: 'rotate-cw', decided: 's-decided', noted: 'hourglass', restated: 'refresh-cw',
    ranAgain: 'play', change: 'flag', agreed: 'badge-check', event: 'activity', flow: 's-flow' };
  const CHIPS = 4;                       // how many kinds stand as chips before "More"
  // The order of the chips: what a person did first, what the build recorded on its own last.
  const KIND_ORDER = ['decided', 'held', 'sent', 'change', 'event', 'agreed', 'restated', 'ranAgain', 'noted', 'flow', 'published'];
  // Which entries are about a day's own story (they open the day), and which open a card of their own in place.
  const opensDay = (e) => ['published', 'held', 'sent', 'decided', 'noted', 'restated', 'ranAgain'].indexOf(e.kind) >= 0;
  const opensCard = (e) => !!(e.change || e.event);

  /** An entry's text without the day it starts with: the day line above it says the day. */
  function textOf(e) {
    const lead = e.dayLabel + ': ';
    return e.text.indexOf(lead) === 0 ? e.text.slice(lead.length) : e.text;
  }
  const buildOf = (e) => e.who && e.who.id === 'build';
  /** Routine: a day the build recorded as gone out on its own. It is drawn quietly. */
  const routine = (e) => e.kind === 'published' && buildOf(e) && !e.why;

  // -------------------------------------------------------------------------------------------- what to draw ----

  function read() {
    NAMES = null;                          // the files known change with the clock: read the names again each draw
    const record = State.record();
    const months = State.months().map((m) => m.month).sort();
    const days = months.reduce((all, ym) => all.concat(State.month(ym).days), []);
    const byDay = {};
    days.forEach((d) => { byDay[d.d] = d; });
    const people = [];
    record.forEach(function (e) {
      const p = people.find((x) => x.id === e.who.id);
      if (p) p.n += 1; else people.push({ id: e.who.id, name: e.who.name, role: e.who.role, n: 1 });
    });
    return { record: record, months: months, days: days, byDay: byDay, people: people, changes: State.changes(), events: State.events() };
  }

  const S = { el: null, params: {}, R: null, side: 'log', kind: null, person: null, query: '', open: {}, unfolded: {}, days: {}, stop: [], marked: null };

  /** The entries the filters leave, but for the kind's own (so that each chip can say how many it would show). */
  function scoped(R) {
    const words = S.query.toLowerCase().split(/\s+/).filter(Boolean);
    return R.record.filter(function (e) {
      if (S.params.day && e.day !== S.params.day) return false;
      if (S.person && e.who.id !== S.person) return false;
      if (!words.length) return true;
      const hay = (e.text + ' ' + (e.why || '') + ' ' + e.who.name + ' ' + e.word + ' ' + e.when).toLowerCase();
      return words.every((w) => hay.indexOf(w) >= 0);
    });
  }
  const shown = (R) => scoped(R).filter((e) => !S.kind || e.kind === S.kind);

  function setParams(next) {
    const p = {};
    ['day', 'entry'].forEach((k) => { if (next[k]) p[k] = next[k]; });
    App.go('audit', p, { replace: true });
  }

  // ------------------------------------------------------------------------------------------------ the head ----

  /** The count and the span, in two tones; on the Changes side, the changes and what was going on. */
  function headline(R) {
    if (S.side === 'changes') {
      return Kit.headline(fmt.plural(R.changes.length, 'rule change') + '.', R.events.length ? fmt.plural(R.events.length, 'thing') + ' going on.' : null);
    }
    const first = R.record[R.record.length - 1], last = R.record[0];
    return Kit.headline(fmt.plural(R.record.length, 'entry', 'entries') + '.', first ? fmt.day(first.at) + ' to ' + fmt.day(last.at) + '.' : null);
  }

  function sides() {
    const seg = Kit.segmented({
      label: 'The record as', value: S.side,
      options: [{ id: 'log', label: 'Log', icon: 'scroll-text' }, { id: 'changes', label: 'Changes', icon: 'flag' }],
      onChange: function (id) { S.side = id; draw(); },
    });
    seg.querySelectorAll('[data-seg]').forEach(function (b) { b.setAttribute('data-act', 'audit-side'); b.setAttribute('data-side', b.getAttribute('data-seg')); });
    return seg;
  }

  /** What an export would hold, counted from the record. Nothing is written: it is an illustration, and says so. */
  function exportButton() {
    const button = Kit.button('Export for an auditor', { kind: 'ghost', icon: 'download', act: 'audit-export', onClick: function () {
      const R = S.R, count = (kind) => R.record.filter((e) => e.kind === kind).length;
      const first = R.record[R.record.length - 1], last = R.record[0];
      Kit.popover(button, function () {
        return [
          h('div.al-export-head', null, h('b', null, 'What the bag would hold'),
            Kit.illustration('The prototype writes no file. These are the record’s own counts: what an export would carry, and what its reader could check.')),
          Kit.defs([
            ['Entries', fmt.n(R.record.length)],
            first ? ['From', fmt.moment(first.at)] : null,
            last ? ['To', fmt.moment(last.at)] : null,
            ['Decisions, each with who and why', fmt.n(count('decided'))],
            ['Files sent again', fmt.n(count('sent'))],
            ['Rule changes, each with who agreed', fmt.n(R.changes.length)],
            ['What was going on', fmt.n(R.events.length)],
          ]),
          h('div.al-export-foot', null, Kit.copy(() => logText(R.record), { label: 'Copy the log as text', kind: 'line', sm: true, act: 'audit-copy' })),
        ];
      }, { label: 'Export for an auditor', placement: 'bottom-end', width: 320 });
    } });
    return button;
  }
  /** The log as lines, for a copy: when, who, what, and why where there is a reason. */
  function logText(entries) {
    return entries.slice().reverse().map((e) => e.when + ' · ' + e.who.name + ' · ' + e.text + (e.why ? ' “' + e.why + '”' : '')).join('\n');
  }

  // ------------------------------------------------------------------------------------------------- the log ----

  /** The two months as days: a press on one shows that day's entries alone. */
  function rail(R) {
    const Charts = window.Charts;
    if (!Charts || !Charts.rail) return null;
    return h('div.al-rail', null, Charts.rail(R.days, { selected: S.params.day || null, onSelect: (d) => setParams({ day: S.params.day === d ? null : d }) }));
  }

  /** The filters: a chip a kind with its count, then a person, then a search field. */
  function tools(R) {
    const inScope = scoped(R);
    const kinds = KIND_ORDER.filter((k) => R.record.some((e) => e.kind === k)).concat(R.record.map((e) => e.kind).filter((k, i, all) => KIND_ORDER.indexOf(k) < 0 && all.indexOf(k) === i));
    const chip = function (id, label, n, icon) {
      const el = Kit.chip(label, { count: fmt.n(n), icon: icon, pressed: (S.kind || 'all') === id, act: 'audit-filter', onClick: function () { S.kind = id === 'all' ? null : (S.kind === id ? null : id); redraw(); } });
      el.setAttribute('data-filter', id);
      return el;
    };
    // The kinds people ask for first stand as chips; the rest are one press away (and the one chosen always shows).
    const count = (k) => inScope.filter((e) => e.kind === k).length, wordOf = (k) => R.record.find((e) => e.kind === k).word;
    const live = kinds.filter((k) => count(k) > 0 || S.kind === k);          // a kind the other filters leave nothing of is not offered
    const lead = live.filter((k, i) => i < CHIPS || S.kind === k), rest = live.filter((k) => lead.indexOf(k) < 0);
    const more = rest.length ? Kit.menuButton('More', () => rest.map((k) => ({ id: k, label: wordOf(k), icon: KIND_ICONS[k], hint: fmt.n(count(k)), onSelect: () => { S.kind = k; redraw(); } })),
      { kind: 'ghost', sm: true, act: 'audit-filter-more' }) : null;
    const chips = h('div.al-chips', { role: 'group', 'aria-label': 'Kinds of entry' },
      chip('all', 'All', inScope.length), lead.map((k) => chip(k, wordOf(k), count(k), KIND_ICONS[k])), more);
    const who = R.people.find((p) => p.id === S.person);
    const person = Kit.menuButton(who ? who.name : 'Anyone', () => [{ id: 'anyone', label: 'Anyone', checked: !S.person, hint: fmt.n(R.record.length), onSelect: () => { S.person = null; redraw(); } }, '-']
      .concat(R.people.map((p) => ({ id: p.id, label: p.name, sub: p.role, hint: fmt.n(p.n), checked: S.person === p.id, onSelect: () => { S.person = p.id; redraw(); } }))),
      { icon: 'user', sm: true, act: 'audit-person', placement: 'bottom-end' });
    const search = Kit.input({ icon: 'search', placeholder: 'Search the log', label: 'Search the log', value: S.query, act: 'audit-search',
      onInput: function (text) { S.query = text; redraw(true); } });
    search.input.addEventListener('keydown', function (e) { if (e.key === 'Escape' && S.query) { e.preventDefault(); e.stopPropagation(); S.query = search.input.value = ''; redraw(true); } });
    const day = S.params.day && R.byDay[S.params.day] ? h('button.k-chip.al-daychip', { type: 'button', 'data-act': 'audit-day-clear', 'aria-label': 'Showing ' + R.byDay[S.params.day].label + ' alone: show every day', onclick: () => setParams({}) },
      Kit.icon('calendar', { size: 14 }), R.byDay[S.params.day].label, Kit.icon('x', { size: 12 })) : null;
    return h('div.al-tools', null, h('div.al-tools-row', null, day, chips), h('div.al-tools-side', null, person, h('div.al-search', null, search)));
  }

  /** Who made an entry: a person with their initials; the build, quietly. */
  function whoOf(e) {
    if (buildOf(e)) return h('span.al-who', { 'data-build': '' }, e.who.name);
    return personEl(e.who, 'al-who');
  }

  /** The time of an entry; where it was made on another day than the one it is about, that day over it. */
  function timeOf(e) {
    const on = date.of(e.at);
    return h('span.al-time.mono', null, on !== e.day ? h('b', null, fmt.wd(on)) : null, h('span', null, fmt.time(e.at)));
  }

  function entryRow(e, R) {
    const waits = waitsNow(e, R);
    const card = opensCard(e), open = card && !!S.open[e.id];
    const act = function () {
      if (card) { S.open[e.id] = !S.open[e.id]; redraw(); return; }
      if (opensDay(e)) App.openPanel({ kind: 'day', id: e.day });
      else if (e.kind === 'flow' && App.view('new')) App.go('new');
    };
    const button = h('button.al-open', { type: 'button', 'data-act': 'audit-entry', 'data-entry': e.id, 'aria-expanded': card ? String(open) : null, onclick: act }, textOf(e));
    return h('li.al-entry', { 'data-entry': e.id, 'data-kind': e.kind, 'data-routine': routine(e) ? '' : null, 'data-tone': waits ? 'bad' : null, 'data-open': open ? '' : null, 'aria-current': S.params.entry === e.id ? 'true' : null },
      h('div.al-row', null,
        timeOf(e),
        h('span.al-glyph', { role: 'img', 'aria-label': e.word, title: e.word }, Kit.icon(KIND_ICONS[e.kind] || 'circle-dot', { size: 14 })),
        whoOf(e),
        h('div.al-body', null, button, e.why && !open ? Kit.quote(e.why) : null),
        h('span.al-end', null, e.session ? Kit.chip('This session', { kind: 'line' }) : null, Kit.icon(card ? 'chevron-down' : 'chevron-right', { size: 16 }))),
      open ? h('div.al-detail', null, e.change ? changeDetail(State.change(e.change), R) : eventDetail(R.events.find((x) => x.id === e.event), R)) : null);
  }

  /** Whether an entry waits for someone now: the hold of a day nobody has decided yet. Rose is for these alone. */
  function waitsNow(e, R) {
    const day = R.byDay[e.day];
    return e.kind === 'held' && !!day && day.outcome === 'waiting' && !R.record.some((x) => x.day === e.day && x.kind === 'held' && x.at > e.at);
  }

  /** A day's entries as a row of glyphs, the first on the left: its story at a glance. Pointing at one says it. */
  function glyphs(entries, R) {
    const inOrder = entries.slice().reverse();
    const row = h('span.al-pips', { role: 'img', 'aria-label': inOrder.map((e) => e.word).join(', ') }, inOrder.map((e) => h('i.al-pip', {
      'data-kind': e.kind, 'data-quiet': buildOf(e) && e.kind === 'published' ? '' : null, 'data-tone': waitsNow(e, R) ? 'bad' : null,
      'data-said': fmt.moment(e.at) + ' · ' + e.word + (buildOf(e) ? '' : ' · ' + e.who.name),
    }, Kit.icon(KIND_ICONS[e.kind] || 'circle-dot', { size: 12 }))));
    Kit.tip(row, (pip) => pip.getAttribute('data-said'), { within: '.al-pip' });
    return row;
  }
  /** The people who made a day's entries, as their initials. */
  function actors(entries) {
    const names = [];
    entries.forEach((e) => { if (!buildOf(e) && names.indexOf(e.who.name) < 0) names.push(e.who.name); });
    if (!names.length) return h('span.al-actors');
    const el = h('span.al-actors', { role: 'img', 'aria-label': fmt.list(names) }, names.map((n) => Kit.avatar(n, { size: 'sm' })));
    Kit.tip(el, fmt.list(names));
    return el;
  }
  /** What a day was about, in a word or two: the file its verdict names, else the kinds of what people wrote down. */
  function aboutOf(day, entries) {
    if (day && day.cause && day.cause.name) return day.cause.name;
    const words = [];
    entries.forEach((e) => { if (!buildOf(e) && words.indexOf(e.word) < 0) words.push(e.word); });
    return words.join(' · ');
  }

  /**
   * A day: one line (the day, its outcome where it was no ordinary day, what it was about, its entries as glyphs,
   * who acted), and under it, once opened, its entries in full. A filter opens every day it leaves.
   */
  function dayGroup(d, entries, R, forced) {
    const day = R.byDay[d], label = day ? day.label : fmt.day(d);
    const open = forced || !!S.days[d];
    const plain = !day || day.outcome === 'normal';
    const line = h('button.al-day-line', { type: 'button', 'data-act': 'audit-day', 'data-day': d, 'aria-expanded': String(open), disabled: forced ? true : null,
      onclick: function () { S.days[d] = !open; redraw(); } },
      h('b.al-day-name', null, label),
      h('span.al-day-state', null, plain ? null : Kit.state.day(day, { size: 'sm' })),
      h('span.al-day-about', null, aboutOf(day, entries)),
      glyphs(entries, R), actors(entries),
      forced ? h('span.al-day-n.num', null, fmt.n(entries.length)) : Kit.icon('chevron-down', { size: 16 }));
    return h('section.al-day', { 'data-day': d, 'data-open': open ? '' : null },
      line,
      open ? h('ol.al-entries', null, entries.map((e) => entryRow(e, R))) : null,
      open && !forced && day && !day.toCome && App.panel('day') ? h('div.al-day-foot', null, Kit.link('Open ' + label, { arrow: true, onClick: () => App.openPanel({ kind: 'day', id: d }) })) : null);
  }

  /** Days in a row that went out on their own, as one quiet line: a press shows them, a line each. */
  function runGroup(run, R) {
    const first = run[run.length - 1].d, last = run[0].d, key = first + '>' + last, open = !!S.unfolded[key];
    const span = date.month(first) === date.month(last) ? fmt.dayShort(first) + '–' + (+last.slice(8)) : fmt.dayShort(first) + ' – ' + fmt.dayShort(last);
    const line = h('button.al-day-line.al-run-line', { type: 'button', 'data-act': 'audit-run', 'data-run': key, 'aria-expanded': String(open), onclick: function () { S.unfolded[key] = !open; redraw(); } },
      h('span.al-day-name', null, span),
      h('span.al-day-state', { role: 'img', 'aria-label': State.kpis()[0].label }, Kit.icon('s-normal', { size: 14 })),
      h('span.al-day-about', null, fmt.plural(run.length, 'day')),
      Kit.icon('chevron-down', { size: 16 }));
    return h('section.al-run', { 'data-open': open ? '' : null }, line, open ? h('div.al-run-days', null, run.map((g) => dayGroup(g.d, g.entries, R, false))) : null);
  }

  function logList(R) {
    const entries = shown(R);
    const filtered = !!(S.kind || S.person || S.query || S.params.day);
    if (!entries.length) {
      const any = S.kind || S.person || S.query;
      const day = S.params.day && R.byDay[S.params.day];
      return Kit.empty({ icon: any ? 'search' : 'scroll-text', title: any ? 'Nothing matches' : day ? 'Nothing recorded for ' + day.label : 'Nothing recorded yet',
        text: any ? 'No entry is left by these filters.' : day ? day.said : null,
        action: Kit.button(any ? 'Clear the filters' : 'Show every day', { sm: true, onClick: function () { S.kind = null; S.person = null; S.query = ''; if (S.params.day && !any) setParams({}); else draw(); } }) });
    }
    const groups = [], at = {};
    entries.forEach(function (e) { if (!at[e.day]) groups.push(at[e.day] = { d: e.day, entries: [] }); at[e.day].entries.push(e); });
    groups.sort((x, y) => (x.d < y.d ? 1 : -1));
    // With nothing filtered, two or more ordinary days in a row fold into one line; an entry named is never folded away.
    const ordinary = (g) => !filtered && R.byDay[g.d] && R.byDay[g.d].outcome === 'normal' && g.entries.every(routine) && !g.entries.some((e) => e.id === S.params.entry);
    const out = [];
    let run = [];
    const flush = function () { if (run.length > 1) out.push(runGroup(run, R)); else if (run.length) out.push(dayGroup(run[0].d, run[0].entries, R, false)); run = []; };
    groups.forEach(function (g) { if (ordinary(g)) run.push(g); else { flush(); out.push(dayGroup(g.d, g.entries, R, filtered)); } });
    flush();
    return h('div.al-log', null, out);
  }

  // ------------------------------------------------------------------------- a change, and what was going on ----

  /** A person as State knows them, by id or by name: { id, name, role }, or a bare name where State has nobody. */
  function personOf(idOrName, R) {
    const all = State.people().concat(R ? R.people : []);
    return all.find((p) => p.id === idOrName) || all.find((p) => p.name === idOrName) || { id: idOrName, name: idOrName, role: null };
  }
  /** A person as the kit's avatar rows show one: initials, the name, the role beside it in a quieter tone. */
  function personEl(person, cls) {
    return h('span.al-person', { class: cls || null },
      Kit.avatar(person.name, { size: 'sm' }),
      h('span.al-person-text', null, h('span', null, person.name), person.role ? h('small', null, person.role) : null));
  }

  /**
   * The engine's own lines about a change name tables and columns by id ("Declared sbom in control_catalog"). Said
   * here by the names State gives them: a file's or an output's name, a control's, a column's title. Only these
   * machine lines are read this way.
   */
  let NAMES = null;
  function namesNow() {
    if (NAMES) return NAMES;
    const names = {}, columns = {};
    const files = State.files();
    files.forEach(function (f) {
      names[f.id] = f.name;
      if (f.control && f.controlName && !names[f.control]) names[f.control] = f.controlName;
    });
    (State.outputs().list || []).forEach((o) => { if (!names[o.id]) names[o.id] = o.name; });
    const seg = State.segments();
    (seg && seg.controls || []).forEach((c) => { if (!names[c.id]) names[c.id] = c.name; });
    files.forEach(function (f) {
      const full = State.file(f.id);
      ((full && full.columns) || []).forEach((c) => { if (c.name.indexOf('_') > 0 && c.title && !columns[c.name]) columns[c.name] = c.title; });
    });
    NAMES = { names: names, columns: columns };
    return NAMES;
  }
  function plain(text) {
    const N = namesNow();
    return String(text || '').replace(/\b[a-z][a-z0-9]*(?:_[a-z0-9]+)*\b/g, (w) => N.names[w] || N.columns[w] || w);
  }
  /** How far ahead a change was said: "3 days ahead", "on its day". */
  function leadSaid(c) {
    if (c.how === 'ahead' && c.lead) return fmt.plural(c.lead, 'day') + ' ahead';
    if (c.how === 'back') return 'after its day';
    return 'on its day';
  }

  /** A clause of the data as a sentence of its own: a capital first, a full stop last. */
  const sentence = (text) => { const t = String(text || '').trim(); return t ? t.charAt(0).toUpperCase() + t.slice(1) + (/[.!?]$/.test(t) ? '' : '.') : ''; };

  /** The one picture a change has: the line it cut, the band it moved, or the relation it brought. */
  function changePicture(c) {
    const Charts = window.Charts;
    if (!Charts) return null;
    const cut = (c.cuts || [])[0], band = (c.bands || [])[0];
    if (cut && Charts.line) {
      const score = State.score(date.month(cut.day));
      if (score && score.cuts && score.cuts.length) return h('figure.al-pic', { 'data-says': 'step' }, Charts.line(score, { size: 'panel', measure: cut.series, keys: false }), h('figcaption', null, sentence(c.step ? c.step.said : cut.said)));
    }
    if (band && Charts.range && band.share && band.was) {
      const t = band.tried, shares = t && t.days ? t.days.map((d, i) => ({ d: d, share: t.of[i] ? t.n[i] / t.of[i] : 0 })) : [];
      const most = shares.reduce((a, x) => (!a || x.share > a.share ? x : a), null);
      const file = State.file(band.file) || {};
      return h('figure.al-pic', null,
        Charts.range({ value: most ? most.share : null, low: band.share[0], high: band.was[1], limit: band.was[1], limitNew: band.share[1],
          labels: { value: most ? fmt.pct(most.share, 1) + ' · ' + fmt.wd(most.d) : '', limit: 'was ' + fmt.pct(band.was[1]), limitNew: fmt.pct(band.share[1]) + ' from ' + fmt.wd(c.from) } }),
        h('figcaption', null, (file.name || band.file) + (most ? ': the most in the ' + fmt.plural(shares.length, 'day') + ' before it was written down' : '')));
    }
    // a relation it brought to the data model: the two kinds, and its words on the line between them
    const model = (c.edits || []).indexOf('setLink') >= 0 ? State.model() : null;
    const rel = model ? model.relations.find((r) => r.since === c.from) : null;
    const kind = (id) => model.kinds.find((k) => k.id === id);
    if (rel && kind(rel.from) && kind(rel.to)) {
      return h('figure.al-pic.al-pic-rel', { role: 'img', 'aria-label': c.said },
        h('span.al-pic-kind', null, kind(rel.from).name),
        h('span.al-pic-line', { 'data-coming': c.coming ? '' : null }, h('span', null, rel.name), Kit.icon('arrow-right', { size: 12 })),
        h('span.al-pic-kind', null, kind(rel.to).name));
    }
    return null;
  }

  /** What opens under a change: its picture, what it changed, from when, who agreed, the author's note, its own step. */
  function changeDetail(c, R) {
    if (!c) return null;
    const agreed = (c.agreed || []).map((a) => h('span.al-def-who', null, personEl(personOf(a.by, R)), h('small', null, fmt.moment(a.at))));
    const note = c.note || {};
    const defs = [
      ['In force from', c.fromLabel + (c.coming ? ' (still to come)' : '')],
      c.until ? ['Until', fmt.day(c.until)] : null,
      ['Written down', fmt.moment(c.recorded) + ', ' + leadSaid(c)],
      ['By', personEl(personOf(c.by || c.byName, R))],
      c.decided ? ['Decided by', h('span.al-def-who', null, personEl(personOf(c.decided.by, R)), c.decided.on ? h('small', null, fmt.day(c.decided.on)) : null)] : null,
      agreed.length ? ['Agreed to by', h('span.al-def-whos', null, agreed)] : null,
      c.kindSaid ? ['Why it changed', c.kindSaid] : null,
      c.reaches ? ['Reaches', plain(c.reaches).replace(/^Reaches /, '')] : null,
    ];
    const thinking = [
      note.saw ? ['What they saw', note.saw] : null, note.chose ? ['What they chose', note.chose] : null, note.turnedDown ? ['Turned down', note.turnedDown] : null,
      note.expect ? ['What they expect', note.expect] : null, note.lookAgain ? ['Look again', fmt.day(note.lookAgain)] : null,
    ].filter(Boolean);
    const day = R.byDay[c.from];
    const picture = changePicture(c), stepSaid = picture && picture.getAttribute('data-says') === 'step';
    return h('div.al-card', { 'data-coming': c.coming ? '' : null },
      picture,
      h('div.al-card-cols', null,
        h('div.al-card-col', null,
          Kit.head('What it changed', { size: 'sm', tag: 'h4' }),
          h('ul.al-what', null, (c.what || [c.said]).map((line) => h('li', null, plain(line)))),
          c.step && !stepSaid ? h('p.al-step', null, Kit.icon('git-compare', { size: 14 }), h('span', null, sentence(c.step.said))) : null,
          Kit.defs(defs)),
        thinking.length ? h('div.al-card-col', null, Kit.head('The author’s note', { size: 'sm', tag: 'h4' }), h('dl.al-note', null, thinking.map((t) => h('div', null, h('dt', null, t[0]), h('dd', null, t[1]))))) : null),
      h('div.al-card-foot', null,
        day && !day.toCome ? Kit.link('Open ' + day.label, { arrow: true, onClick: () => App.openPanel({ kind: 'day', id: c.from }) }) : null,
        c.session ? Kit.chip('This session', { kind: 'line' }) : null));
  }

  /** What opens under what was going on: the file it was about over its month, when, who wrote it down, what it reaches. */
  function eventDetail(ev, R) {
    if (!ev) return null;
    const Charts = window.Charts, about = (ev.about || [])[0];
    const file = about ? State.files(ev.from, date.month(ev.from)).find((f) => f.id === about) : null;
    const days = ev.from === ev.until ? fmt.day(ev.from) : fmt.day(ev.from) + ' to ' + fmt.day(ev.until);
    return h('div.al-card', null,
      file && file.strip && Charts ? h('figure.al-pic', null, Charts.strip(file.strip, { height: 24, labels: true, today: false, keys: false }),
        h('figcaption', null, file.name + ' in ' + fmt.monthName(ev.from))) : null,
      h('div.al-card-cols', null, h('div.al-card-col', null, Kit.defs([
        ['When', days], ['Written down', fmt.moment(ev.recorded) + ', ' + leadSaid(ev)], ['By', personEl(personOf(ev.by || ev.byName, R))],
        ev.kindSaid ? ['What it is', ev.kindSaid] : null, ev.reaches ? ['Reaches', plain(ev.reaches).replace(/^Reaches /, '')] : null]))),
      h('div.al-card-foot', null, R.byDay[ev.from] && !R.byDay[ev.from].toCome ? Kit.link('Open ' + R.byDay[ev.from].label, { arrow: true, onClick: () => App.openPanel({ kind: 'day', id: ev.from }) }) : null));
  }

  // ------------------------------------------------------------------------------------- the Changes side ----

  /** Every dated thing, the newest first; one still to come stands above them all. */
  function dated(R) {
    const items = R.changes.map((c) => ({ id: 'change/' + c.id, change: c, from: c.from, until: c.from, title: c.said, who: personOf(c.by || c.byName, R), why: c.why, coming: !!c.coming, session: !!c.session, word: 'Rule change', icon: 'flag' }))
      .concat(R.events.map((e) => ({ id: 'event/' + e.id, event: e, from: e.from, until: e.until, title: e.name, who: personOf(e.by || e.byName, R), why: e.note, coming: false, session: false, word: 'Going on', icon: 'activity' })));
    return items.sort((x, y) => (x.from < y.from ? 1 : x.from > y.from ? -1 : 0));
  }

  /**
   * The timeline: a lane for rules (a dot where a change was written down, a line to the diamond on the day it takes
   * effect), a lane for what was going on (a bar over its days), and the days themselves under them. Every mark is
   * placed by its day's share of the width, as the strip of days places its ticks.
   */
  function lanes(R, items) {
    const Charts = window.Charts, n = R.days.length;
    const at = (d) => R.days.findIndex((x) => x.d === d);
    const pct = (i) => ((i + 0.5) / n * 100).toFixed(3) + '%';
    // a line each Monday and each first of a month; a Monday in a month's first week is not numbered (the month's name stands there)
    const guides = R.days.map((d, i) => (d.dom === 1 || date.dow(d.d) === 1 ? { i: i, month: d.dom === 1, label: d.dom === 1 ? fmt.monthName(d.d) : d.dom < 8 ? '' : String(d.dom) } : null)).filter(Boolean);
    // two marks a few days apart: the later one's day stands a line higher, so that neither covers the other
    const raised = {};
    [items.filter((x) => x.change), items.filter((x) => x.event)].forEach(function (lane) {
      lane.slice().sort((x, y) => at(x.from) - at(y.from)).forEach(function (item, k, all) {
        const before = all[k - 1];
        if (before && at(item.from) - at(before.from) < 6 && !raised[before.id]) raised[item.id] = true;
      });
    });
    const mark = function (item) {
      const i = at(item.from), j = at(item.until);
      if (i < 0) return null;
      const button = h('button.al-mark', { type: 'button', 'data-act': 'audit-change', 'data-change': item.change ? item.change.id : null, 'data-event': item.event ? item.event.id : null,
        'data-is': item.change ? 'change' : 'event', 'data-coming': item.coming ? '' : null, 'data-raised': raised[item.id] ? '' : null, 'aria-label': item.word + ', ' + fmt.day(item.from) + ': ' + item.title,
        style: item.event ? { left: pct(i - 0.5), width: ((Math.max(j, i) - i + 1) / n * 100).toFixed(3) + '%' } : { left: pct(i) }, onclick: () => pick(item.id) },
        item.change ? h('i.al-diamond') : h('i.al-bar'), h('span.al-mark-day', null, fmt.wd(item.from)));
      button.addEventListener('pointerenter', () => point(item.id));
      button.addEventListener('pointerleave', () => point(null));
      return button;
    };
    // a change said ahead of its day: a dot where it was written down and a line to where it takes effect
    const stems = items.filter((x) => x.change).map(function (item) {
      const i = at(item.from), k = at(date.of(item.change.recorded));
      if (i < 0 || k < 0 || k === i) return null;
      return h('i.al-stem', { 'data-id': item.id, 'data-coming': item.coming ? '' : null, style: { left: pct(Math.min(i, k)), width: (Math.abs(i - k) / n * 100).toFixed(3) + '%' } });
    });
    const lane = (name, kids, cls) => [h('div.al-lane-name', null, name), h('div.al-lane', { class: cls }, guides.map((g) => h('i.al-guide', { 'data-month': g.month ? '' : null, style: { left: pct(g.i - 0.5) } })), kids)];
    const strip = Charts ? Charts.strip(R.days, { height: 18, keys: false }) : null;
    const el = h('div.al-lanes', { role: 'group', 'aria-label': 'Rule changes and what was going on, by day' },
      lane('Rules', [stems, items.filter((x) => x.change).map(mark)], 'al-lane-rules'),
      lane('Going on', items.filter((x) => x.event).map(mark), 'al-lane-events'),
      h('div.al-lane-name', null, 'Days'),
      h('div.al-lane.al-lane-days', null, strip, h('div.al-axis', { 'aria-hidden': 'true' }, guides.map((g) => h('span', { 'data-month': g.month ? '' : null, style: { left: pct(g.i) } }, g.label)))));
    Kit.hovercard(el, function (card, anchor) {
      const id = anchor.getAttribute('data-change') ? 'change/' + anchor.getAttribute('data-change') : 'event/' + anchor.getAttribute('data-event');
      const item = items.find((x) => x.id === id);
      if (!item) return null;
      return [
        h('div.k-hc-top', null, h('span', null, (item.coming ? 'From ' : '') + fmt.day(item.from)), h('span', null, item.word)),
        h('div.k-hc-title', null, item.title),
        item.why ? h('div.k-hc-text', null, '“' + item.why + '”') : null,
        h('div.k-hc-foot', null, personEl(item.who), item.change ? h('span', null, leadSaid(item.change)) : null),
      ];
    }, { within: '.al-mark', placement: 'top', width: 304 });
    return el;
  }

  /** Light one dated thing on the timeline and in the list, from either. */
  function point(id) {
    if (!S.el) return;
    S.el.querySelectorAll('.al-item, .al-mark, .al-stem').forEach(function (el) {
      const own = el.getAttribute('data-id') || (el.getAttribute('data-change') ? 'change/' + el.getAttribute('data-change') : el.getAttribute('data-event') ? 'event/' + el.getAttribute('data-event') : null);
      if (id && own === id) el.setAttribute('data-lit', ''); else el.removeAttribute('data-lit');
    });
  }
  /** Open one dated thing in the list, and bring it into view. */
  function pick(id) {
    S.open[id] = true;
    S.marked = id;
    redraw();
  }

  function datedRow(item, R) {
    const open = !!S.open[item.id];
    const button = h('button.al-open', { type: 'button', 'data-act': 'audit-change', 'data-change': item.change ? item.change.id : null, 'data-event': item.event ? item.event.id : null,
      'aria-expanded': String(open), onclick: function () { S.open[item.id] = !open; S.marked = null; redraw(); } }, item.title);
    const row = h('li.al-item', { 'data-id': item.id, 'data-coming': item.coming ? '' : null, 'data-open': open ? '' : null, 'aria-current': S.marked === item.id ? 'true' : null },
      h('div.al-item-row', null,
        h('div.al-item-when', null, h('b', null, fmt.day(item.from)), h('span', null, Kit.icon(item.icon, { size: 12 }), item.coming ? 'Rule change, to come' : item.word)),
        h('div.al-body', null, button, item.why ? Kit.quote(item.why) : null),
        personEl(item.who, 'al-who'),
        h('span.al-end', null, item.session ? Kit.chip('This session', { kind: 'line' }) : null, Kit.icon('chevron-down', { size: 16 }))),
      open ? h('div.al-detail', null, item.change ? changeDetail(item.change, R) : eventDetail(item.event, R)) : null);
    row.addEventListener('pointerenter', () => point(item.id));
    row.addEventListener('pointerleave', () => point(null));
    return row;
  }

  function changesSide(R) {
    const items = dated(R);
    if (!items.length) return Kit.empty({ icon: 'flag', title: 'No rule has changed yet', text: 'A dated change to a rule, and what was going on, are written here.' });
    return [lanes(R, items), h('ol.al-items', null, items.map((x) => datedRow(x, R)))];
  }

  // ---------------------------------------------------------------------------------------------------- drawing ----

  function draw() {
    const el = S.el;
    S.R = read();
    const R = S.R;
    window.Shell.bar({ actions: [exportButton()] });
    const body = h('div.al-body-host', null, S.side === 'changes' ? changesSide(R) : [rail(R), tools(R), h('div.al-list', null, logList(R))]);
    App.put(el, h('div.al', { 'data-side': S.side }, h('header.al-head', null, headline(R), sides()), body));
    measure();
    reveal();
  }

  /** Draw the list again after a filter changed, keeping the search field as it is being typed in. */
  function redraw(typing) {
    if (S.side !== 'log') { draw(); return; }
    const el = S.el, R = S.R, list = el.querySelector('.al-list');
    if (!list) { draw(); return; }
    App.put(list, logList(R));
    if (!typing) { const old = el.querySelector('.al-tools'); if (old) old.replaceWith(tools(R)); measure(); }
    else {
      // the chips count what the search leaves
      const fresh = tools(R).querySelector('.al-chips'), old = el.querySelector('.al-chips');
      if (fresh && old) old.replaceWith(fresh);
    }
    reveal();
  }

  /** The day lines stick under the filters: tell the stylesheet how tall those are. */
  function measure() {
    const tools = S.el.querySelector('.al-tools');
    if (tools) S.el.style.setProperty('--al-tools', tools.offsetHeight + 'px');
  }

  /**
   * Bring the entry named, or the dated thing just picked, into view, once. It is found again in the frame it is
   * moved in, since the list may have been drawn again by then. A page that is still settling in that frame may
   * not move: an entry that stands out of sight where it stood is tried again a frame later, a few times.
   */
  function reveal() {
    const want = S.side === 'log' ? S.params.entry : S.marked;
    const key = S.side + '|' + want;
    if (!want || S.revealed === key) return;
    S.revealed = key;
    let tries = 0;
    const go = function () {
      if (!S.el || S.revealed !== key) return;
      const el = S.el.querySelector(S.side === 'log' ? '.al-entry[aria-current]' : '.al-item[aria-current]');
      if (!el) return;
      const before = el.getBoundingClientRect().top;
      el.scrollIntoView({ block: 'start', behavior: 'auto' });
      const after = el.getBoundingClientRect().top;
      if (after === before && (after < 0 || after > document.documentElement.clientHeight / 2) && ++tries < 4) requestAnimationFrame(go);
    };
    requestAnimationFrame(go);
  }

  /** Take what the address names: a side, a kind, a person; an entry that opens in place is opened, and nothing hides it. */
  function adopt(params, fresh) {
    S.params = { day: params.day || null, entry: params.entry || null };
    if (fresh) { S.side = 'log'; S.kind = null; S.person = null; S.query = ''; S.open = {}; S.days = {}; S.unfolded = {}; S.marked = null; S.revealed = null; }
    if (params.side) S.side = params.side === 'changes' ? 'changes' : 'log';
    else if (params.day || params.entry) S.side = 'log';           // a day or an entry named is the log's
    if (params.kind !== undefined) S.kind = params.kind || null;
    if (params.person !== undefined) S.person = params.person || null;
    if (!S.params.entry) return;
    const e = State.record().find((x) => x.id === S.params.entry);
    if (!e) { S.params.entry = null; return; }
    // on the Changes side an entry about a change or something going on is that dated thing, opened
    if (params.side === 'changes' && opensCard(e)) { const id = e.change ? 'change/' + e.change : 'event/' + e.event; S.open[id] = true; S.marked = id; return; }
    S.side = 'log';
    S.days[e.day] = true;
    if (opensCard(e)) S.open[e.id] = true;
    if (S.kind && e.kind !== S.kind) S.kind = null;
    if (S.person && e.who.id !== S.person) S.person = null;
    if (S.params.day && e.day !== S.params.day) S.params.day = null;
    S.query = '';
  }

  const same = (a, b) => JSON.stringify(a || {}) === JSON.stringify(b || {});

  App.view('audit', {
    title: 'Audit log',
    icon: 'scroll-text',
    mount(el, params) {
      S.el = el;
      S.raw = params || {};
      adopt(S.raw, true);
      const ro = new ResizeObserver(() => { if (S.el === el) measure(); });
      ro.observe(el);
      S.stop = [() => ro.disconnect()];
      draw();
    },
    update(params) {
      const was = S.raw;
      S.raw = params || {};
      if (!same(was, S.raw)) { S.revealed = null; adopt(S.raw, false); }
      draw();
    },
    unmount() {
      S.stop.forEach((off) => off());
      S.stop = [];
      S.el = null;
    },
  });
})();
