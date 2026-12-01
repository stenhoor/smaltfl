// js/panels/panel.js: the panel, what opens beside the work when something is selected (BUILD.md, the row "panel").
//
// What it holds: App.panel for the five kinds of subject, each drawn into the host the frame gives with Kit.panel
// (head, tabs, a body that scrolls, a foot that stays) and the drawings of Charts. One design for one thing: a file
// is this panel wherever it was opened from.
//
// How it is called: App.openPanel({ kind, id, date?, tab? })
//   kind 'file'    State.file(id, date)     tabs: summary · data · checks · history · details (tab picks one)
//   kind 'step'    State.step(id, date)     what it does, what it reads and gives, its rules, where it waits
//   kind 'output'  State.output(id, date)   tabs: summary · (data, for a table of a flow added here) · history · details
//   kind 'flow'    State.flow(id, date)     what it is about, its files with their month, who owns it
//   kind 'day'     State.day(id)            its story, what held it, what waited, its versions, its score
// Pressing a linked thing inside the panel opens that thing in its place: the panel crossfades and a back line
// returns to the one before. The tab on show, how far it was scrolled and which checks stand open are kept while
// the data changes under the same subject, so a decision redraws the panel where it stands.
//
// What it opens, each only where it is registered at the time of the press (nothing happens otherwise):
//   App.openSheet('decide', { date, choice? }) · ('accept', { file, date }) · ('compare', { file, date })
//   · ('rule', { file, rule }) · ('share', { what: 'brief', date });  App.go('pipeline', { date } or { level, date })
//   window.Decide.embed(el, { date }), where it exists when the summary is drawn: the choices in place.
//
// Hooks for the walkthroughs (data-act), all inside the panel's host (#sh-panel):
//   panel-tab      a tab, with data-tab="summary|data|checks|history|details"
//   panel-close    the X (the kit's own close button, renamed here; the frame's handle on a phone has the same name)
//   panel-back     the back line, after a linked thing was opened from inside the panel
//   decide         Decide, in the foot of a file or a day that still waits
//   check          a check's row, with data-check="<check id>": a press shows or hides its evidence
//   check-change   Change, on a band a person may change, with data-rule="<rule id>"
//   accept-level   Accept the new level, on the learned check that held
//   compare        Compare versions, where a file came twice
//   open-day       Open day (and each day of a file's history, with data-d="<day>")
//   enter-flow     Enter flow
//   link           a linked file, step, output, flow or day, with data-kind and data-id
//   copy-path      the copy button beside a file's path
//   brief          Brief, where a day was held (the share sheet)
//   show-tab       a link to another tab of the same subject, with data-tab
//
// window.Panels.fileEvidence(subject, { day }): the same file's evidence as one column of parts, for a view that shows a
// file in its own place (the overview's expanded day): no head, no tabs, no foot. Its parts (data-sec on each):
// checks (the list that opens to each check's evidence, the state of each from State.tests, so that a check with
// nothing to judge says so as Why's strip does), rows (the Data tab), history (its days and the days it was off) and
// about (the file's facts and its details, folded). Left out, because the day says them once: the file's own picture
// against its usual (Why draws it), what waits, the choices and their foot (the day's choice and its one Decide), what
// was decided (the day's time line), the file's values (Why). It keeps its own open checks, by subject, apart from the
// panel's. A link inside it walks as the panel's do, through App.openPanel, which the view may claim.
//
// window.Panels.subjectEvidence({ kind: 'output' | 'step', id, date }): the same for a published table or a step, where
// the expanded day's cause is that thing: pictures first, no sentence at rest. Its parts (data-sec): checks (its learned
// tests and written rules as tiles, button[data-act=check][data-check], a press opening the check's words under them; a
// test with nothing to judge counted in one "not judged" line; its rows against their usual; its contract), from (the
// files it is built from, each in its state that day, what it reads, itself, who reads it), history (its month), details
// (what it is, folded). Null for a thing there is none of, or a step that is a file.
(function (root) {
  'use strict';

  const App = root.App, State = root.State, Kit = root.Kit, Charts = root.Charts;
  if (!App || !State || !Kit || !Charts) return;
  const h = App.h, fmt = App.fmt;
  // what the overview's file column (js/parts/evidence.js) draws of the panel's own: a written band with its Change, the
  // rows' table, and the facts and details of About
  root.Panels = Object.assign(root.Panels || {}, { bandRow: bandRow, bandPicture: bandPicture, checkMore: checkMore, rowsTable: rowsTable, fileData: fileData, fileFacts: fileFacts, fileDetails: fileDetails });

  // ------------------------------------------------------------------------------- what the panel remembers ----

  const kept = {
    key: null,          // the subject on show, as kind:id:date
    asked: null,        // the tab that subject asked for when it was opened
    tab: null,          // the tab on show
    top: 0,             // how far its body is scrolled
    open: null,         // the checks whose evidence stands open (null: as the day leaves them)
    title: '',          // the subject's name, for the back line of the next one
    trail: [],          // the subjects walked through to get here
    moving: false,      // true while the panel itself changes its subject
    focusIn: false,     // whether the focus was inside the panel when it began to
    returning: null,    // the trail's entry being gone back to
    root: null,         // the panel's element
  };
  // The panel closed: the walk is over.
  App.on('panel', function (subject) { if (!subject) { kept.key = null; kept.trail = []; kept.root = null; } });
  App.on('scenario', function () { kept.key = null; kept.trail = []; });

  // ---------------------------------------------------------------------------------------- small helpers ----

  const cap = (s) => (s ? String(s).charAt(0).toUpperCase() + String(s).slice(1) : '');
  const b = (...kids) => h('b', null, kids);
  const num = (x) => h('b.num', null, fmt.n(x));
  const known = (x) => x !== null && x !== undefined;
  /** The day the page is about, where a subject names none. */
  const shownDay = () => State.today().shown.d;
  const keyOf = (s) => (s ? [s.kind, s.id, s.kind === 'day' ? '' : s.date || shownDay()].join(':') : '');
  /** Rose only on what waits now: State says so with tone 'bad'. Everything else of a state is history. */
  const waitsNow = (thing) => !!thing && thing.tone === 'bad';
  const stateOf = (thing, o) => Kit.state.thing(thing, Object.assign({ now: waitsNow(thing) }, o));
  const times = (n) => (n === 1 ? 'once' : n === 2 ? 'twice' : fmt.n(n) + ' times');
  /** A sentence about a named thing, without its name: "Backups: last_state…" said under "Backups" is "last_state…". */
  function without(name, said) {
    const text = String(said || ''), lead = String(name || '');
    if (!lead || text.indexOf(lead) !== 0) return text;
    return text.slice(lead.length).replace(/^\s*:?\s*/, '');
  }
  /** The Illustration mark, where State says the data cannot support a part. */
  const illus = (part) => (part && part.illustration ? Kit.illustration(part.why) : null);
  const ICON = { file: 's-file', step: 's-step', output: 's-output', flow: 's-flow', day: 'calendar' };

  /** A part of a tab: a small head, then what it shows, 12 px apart; the kit draws a hairline between two parts. */
  function sec(title, ...kids) {
    const head = !title ? null : typeof title === 'string' ? Kit.head(title, { size: 'sm' }) : title;
    return h('div.k-sec', null, head, h('div.pn-part', null, kids));
  }

  /** Another piece's sheet or view, only where it is registered now. */
  function openSheet(name, params) { return App.sheet(name) ? App.openSheet(name, params) : null; }
  function goTo(view, params) { if (App.view(view)) App.go(view, params); }

  /** What a node of the pipeline is, as a subject of the panel. */
  function subjectOf(id, date) {
    if (!known(id)) return null;
    if (String(id).indexOf('flow:') === 0) return { kind: 'flow', id: String(id).slice(5), date: date };
    const node = State.step(id, date);
    if (!node) return null;
    return { kind: node.kind === 'file' ? 'file' : node.kind === 'output' ? 'output' : 'step', id: id, date: date };
  }

  /** Open another subject in the panel's place: the one on show fades out, the next fades in with a way back. */
  function walk(next) {
    const cur = App.route().panel;
    if (!next) return;
    if (!cur) { App.openPanel(next); return; }
    if (keyOf(cur) === keyOf(next)) { if (next.tab) showTab(next.tab); return; }
    const dated = cur.kind !== 'day' && cur.date && cur.date !== shownDay() ? ' · ' + fmt.dayShort(cur.date) : '';
    kept.trail.push({ subject: cur, title: kept.title + dated, tab: kept.tab, top: kept.top, open: kept.open });
    kept.moving = true;
    leaveThen(function () { App.openPanel(next); });
  }
  function goBack() {
    const prev = kept.trail.pop();
    if (!prev) return;
    kept.moving = true;
    kept.returning = prev;
    leaveThen(function () { App.openPanel(prev.subject); });
  }
  function leaveThen(change) {
    kept.focusIn = !!kept.root && kept.root.contains(root.document.activeElement);     // the keyboard is in the panel: it stays there
    if (kept.root && kept.root.isConnected) Kit.swap(kept.root, change); else change();
  }
  function showTab(id) {
    // inside the evidence of a view (fileEvidence), "another tab" is a part of the same column: brought into view
    const part = embedded.root && embedded.root.isConnected ? embedded.root.querySelector('[data-sec="' + (id === 'data' ? 'rows' : id) + '"]') : null;
    if (part) { part.scrollIntoView({ block: 'start', behavior: root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); return; }
    const tab = kept.root && kept.root.tabs ? kept.root.tabs.querySelector('[data-tab="' + id + '"]') : null;
    if (tab) tab.click();
  }

  /** A link to a thing the panel can show: two to four words, the thing's own name. */
  function linkTo(subject, text, o) {
    const el = Kit.link(text, Object.assign({ act: 'link', onClick: function () { walk(subject); } }, o));
    el.dataset.kind = subject.kind;
    el.dataset.id = subject.id;
    return el;
  }
  /** The same as a row of a list: its type mark, its name, something at its end. Pointing at it previews the thing. */
  function rowTo(subject, o) {
    const el = Kit.row(Object.assign({ icon: ICON[subject.kind], chevron: true, act: 'link', onClick: function () { walk(subject); } }, o));
    el.dataset.kind = subject.kind;
    el.dataset.id = subject.id;
    preview(el, subject);
    return el;
  }
  /** A hover card for a file or an output: its day and state, its name, the picture that says how it stands. */
  function preview(el, subject) {
    if (subject.kind !== 'file' && subject.kind !== 'output') return;
    Kit.hovercard(el, function () {
      const file = subject.kind === 'file' ? State.file(subject.id, subject.date) : null;
      const out = subject.kind === 'output' ? State.output(subject.id, subject.date) : null;
      const it = file || out;
      if (!it) return null;
      const noun = (it.noun && it.noun.many) || 'rows';
      return [
        h('div.k-hc-top', null, h('span', null, it.label), stateOf(it, { size: 'sm' })),
        h('div.k-hc-title', null, it.name),
        file && file.picture ? h('div.k-hc-pic', null, Charts.picture(file, { size: 'card' })) : null,
        out && out.strip ? h('div.k-hc-pic', null, Charts.strip(out.strip, { height: 16, today: out.date })) : null,
        file && file.said ? h('div.k-hc-text', null, file.said) : null,
        out && known(out.rows) ? h('div.k-hc-text', null, fmt.n(out.rows) + ' ' + noun + (out.readers ? ' · readers see ' + out.readers.label : '')) : null,
      ];
    }, { placement: 'left', width: 300 });
  }
  /** A link to another tab of the subject on show: tabLink('checks', 'its check', { inline: true }). */
  function tabLink(tab, text, o) {
    const el = Kit.link(text, Object.assign({ act: 'show-tab', onClick: function () { showTab(tab); } }, o));
    el.dataset.tab = tab;
    return el;
  }

  /** A part that could not be drawn says so in its place, and the rest of the panel stands. */
  function safely(what, draw) {
    try { return draw(); } catch (error) {
      App.emit('error', { where: 'panel ' + what, error: error });
      return Kit.error({ title: 'This part could not be drawn', text: String((error && error.message) || error) });
    }
  }

  // ------------------------------------------------------------------------------------ the panel's frame ----

  /**
   * Draw a subject: show(host, subject, { over, overIcon, icon, title, state, sub, tabs, body, foot, footOn, actions }).
   * tabs is a list of { id, label, count } (or none) and body a function of the tab's id; foot is what stays at the
   * bottom, and footOn(tab) says on which tabs it shows (all of them, where it is left out).
   */
  function show(host, subject, o) {
    const key = keyOf(subject), fresh = key !== kept.key, moved = kept.moving;
    const back = kept.returning;
    // The drawings of what stood here have left the page, perhaps under the pointer: their readout goes with them.
    if (kept.root) kept.root.querySelectorAll('.ch').forEach(function (el) { el.dispatchEvent(new root.Event('pointerleave')); });
    kept.moving = false;
    kept.returning = null;
    if (fresh) {
      if (!moved) kept.trail = [];                       // opened from outside: a walk of its own begins
      kept.key = key;
      kept.asked = subject.tab || null;
      kept.tab = back ? back.tab : subject.tab || null;
      kept.top = back ? back.top : 0;
      kept.open = back ? back.open : null;
    } else if ((subject.tab || null) !== kept.asked) {   // the same subject, asked for at another tab
      kept.asked = subject.tab || null;
      kept.tab = subject.tab || kept.tab;
      kept.top = 0;
    }
    kept.title = o.title;

    const tabs = o.tabs && o.tabs.length ? o.tabs : null;
    if (tabs && !tabs.some((t) => t.id === kept.tab)) kept.tab = tabs[0].id;
    let footEl = null;
    const footFor = function (tab) { if (footEl) footEl.style.display = !o.footOn || o.footOn(tab) ? '' : 'none'; };

    const panel = Kit.panel({
      class: 'pn pn-' + subject.kind,
      over: o.over, overIcon: o.overIcon, icon: o.icon, title: o.title, state: o.state, sub: o.sub,
      tabs: tabs ? { tabs: tabs, value: kept.tab, onChange: function (tab) { kept.tab = tab; kept.top = 0; footFor(tab); } } : null,
      body: tabs ? function (tab) { const made = safely(tab, () => o.body(tab)); footFor(tab); return made; } : safely(subject.kind, () => o.body(null)),
      foot: o.foot || null, actions: o.actions || null, close: App.closePanel,
    });
    footEl = o.foot ? panel.querySelector(':scope > footer') : null;
    footFor(tabs ? kept.tab : null);

    // The walkthroughs' names: each tab, and the X.
    if (panel.tabs) panel.tabs.querySelectorAll('[data-tab]').forEach((t) => t.setAttribute('data-act', 'panel-tab'));
    const x = panel.querySelector('[data-act="close"]');
    if (x) x.setAttribute('data-act', 'panel-close');

    // The way back, before the line over the title.
    const prev = kept.trail[kept.trail.length - 1];
    const backLine = prev ? Kit.back(h('span.pn-crumb', null, prev.title), { act: 'panel-back', keys: false, onClick: goBack }) : null;
    const overRow = panel.querySelector('header > div:first-child');
    if (backLine && overRow) overRow.prepend(backLine, h('span.k-vr.pn-crumb-rule', { 'aria-hidden': 'true' }));

    if (fresh && (moved || kept.root)) panel.setAttribute('data-arriving', '');     // another subject took the place of the last
    panel.addEventListener('animationend', function (e) { if (e.target === panel) panel.removeAttribute('data-arriving'); });
    if (!fresh) redrawn(panel);
    App.put(host, backLine && !overRow ? h('div.pn-crumb-row', null, backLine) : null, panel);
    kept.root = panel;
    if (moved && kept.focusIn) {                         // what was pressed has left the page: the focus goes to the way back, or the X
      const next = backLine || x;
      if (next) next.focus({ preventScroll: true });
    }
    kept.focusIn = false;

    // Where it was scrolled to, kept while the data changes under it.
    const view = panel.body;
    const top = kept.top;
    view.addEventListener('scroll', function () { kept.top = view.scrollTop; }, { passive: true });
    if (top) root.requestAnimationFrame(function () { view.scrollTop = top; });
    return panel;
  }

  /** The same subject drawn again because the data changed: its drawings stand as they stood, they do not arrive a
   * second time (Charts gives a drawing its one entrance with the class ch-in, when it first meets the page). */
  function redrawn(panel) {
    if (!root.MutationObserver) return;
    const calm = new root.MutationObserver(function (changes) {
      changes.forEach(function (m) { if (m.target.classList && m.target.classList.contains('ch-in')) m.target.classList.remove('ch-in'); });
    });
    calm.observe(panel, { subtree: true, attributes: true, attributeFilter: ['class'] });
    root.setTimeout(function () { calm.disconnect(); }, 600);
  }

  /** Outputs as squares, each at its own place; where a pointer can point, a press on one opens it. */
  function squares(list, date) {
    let at = null;
    const el = h('div.pn-squares', null, Charts.squares({ list: list }, { cols: 20, onHover: function (id) { at = id; } }));
    if (root.matchMedia && root.matchMedia('(hover: hover)').matches) el.addEventListener('click', function () { if (at) walk({ kind: 'output', id: at, date: date }); });
    return el;
  }

  /** A subject there is nothing of: an id nobody knows, or a file nobody has described yet. */
  function nothing(host, subject, what) {
    show(host, subject, { icon: ICON[subject.kind], title: cap(what), body: () => Kit.empty({ icon: 'search', title: 'Nothing by that name', text: 'It is not in the record as known now.' }) });
  }

  // ====================================================================================================== file ====

  /** "Each row is one application in scope.", from what the data model says one row is. */
  function rowSaid(file) {
    const said = String(file.one || ''), one = said.split(':')[0].trim();
    if (!one) return null;
    return 'Each row is ' + one + (said.indexOf(':') >= 0 ? ' in scope' : '') + '.';
  }
  /** The coded column whose mix is what is wrong with the file, where that is its picture. */
  function mixColumn(file) {
    return file.picture && file.picture.kind === 'mix' ? (file.values || []).find((c) => c.column === file.picture.column) || null : null;
  }
  /** The value the sentence leads with: the one the file's issue names, so the panel says what the headline says
   * ("log-east up 60%"); else the one that stands furthest outside its usual, as Charts.mix orders them. */
  function leadValue(column, file) {
    const off = column.values.filter((v) => v.off);
    const said = String((file && file.issue && file.issue.said) || '');
    const named = said ? off.find(function (v) {
      const code = String(v.value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return code && new RegExp('(^|[^A-Za-z0-9_-])' + code + '($|[^A-Za-z0-9_-])', 'i').test(said);
    }) : null;
    if (named) return named;
    const far = (v) => (!known(v.share) || !Array.isArray(v.usual) ? 0 : Math.max(v.usual[0] - v.share, v.share - v.usual[1], 0));
    return off.sort((p, q) => far(q) - far(p) || (q.share || 0) - (p.share || 0))[0] || null;
  }
  /** Whether the day's decision is about this file. */
  function decidesHere(file, day) {
    return !!day && ((day.sheet && day.sheet.file === file.id) || (day.cause && day.cause.file === file.id) || file.state === 'held');
  }
  /** The file's strip over every month of the record, in order. Worked out once for each file a panel is drawn with. */
  const monthsKept = new WeakMap();
  function monthsOf(file) {
    if (!monthsKept.has(file)) {
      monthsKept.set(file, State.months().map(function (m) {
        const of = State.files(file.date, m.month).find((x) => x.id === file.id);
        return { month: m.month, name: fmt.monthName(m.month), strip: (of && of.strip) || [] };
      }).filter((m) => m.strip.length));
    }
    return monthsKept.get(file);
  }
  const NOT_HERE = { toCome: true, notArrived: true, awaited: true, notBuilt: true };
  const OFF = { held: true, unusual: true, refused: true };
  /** The days of the record before this one that the file was there for, and those it was held or unusual on. */
  function daysBefore(file) {
    const all = [];
    monthsOf(file).forEach((m) => m.strip.forEach((s) => { if (s.d < file.date && !NOT_HERE[s.state]) all.push(s); }));
    return { all: all, off: all.filter((s) => OFF[s.state]) };
  }
  /** Has this happened before, in a line or two. */
  function beforeSaid(file) {
    const days = daysBefore(file), n = days.all.length;
    if (!n) return null;
    const dayLink = (s) => linkTo({ kind: 'file', id: file.id, date: s.d }, fmt.day(s.d), { inline: true });
    const named = function (list) {
      const out = [];
      list.slice(-2).forEach((s, i) => { out.push(i ? ' and ' : null, dayLink(s)); });
      return out.concat(list.length > 2 ? ', and ' + fmt.plural(list.length - 2, 'day') + ' more' : null);
    };
    const span = fmt.plural(n, 'day');
    const said = [];
    let rest = days.off;
    if (file.rows === 0) {
      const empty = days.off.filter((s) => { const f = State.file(file.id, s.d); return !!f && f.rows === 0; });
      said.push(empty.length ? ['Empty ' + times(empty.length) + ' before: ', named(empty), '.'] : 'The first empty ' + file.name + ' in ' + span + '.');
      rest = days.off.filter((s) => empty.indexOf(s) < 0);
    } else if (file.state === 'held') {
      const held = days.off.filter((s) => s.state === 'held');
      said.push(held.length ? ['It held a day ' + times(held.length) + ' before: ', named(held), '.'] : 'The first day it has held in ' + span + '.');
      rest = days.off.filter((s) => s.state !== 'held');
    } else if (!days.off.length) {
      return 'Nothing unusual in the ' + span + ' before.';
    }
    const held = rest.filter((s) => s.state !== 'unusual'), unusual = rest.filter((s) => s.state === 'unusual');
    if (held.length) said.push(['It held a day ' + times(held.length) + ' before: ', named(held), '.']);
    if (unusual.length) said.push(['Unusual ' + times(unusual.length) + ' before: ', named(unusual), '.']);
    return said.map((line, i) => [i ? ' ' : null, line]);
  }

  // ------------------------------------------------------------------------------------------ file: summary ----

  /** (1) The day against its usual, large: the picture that says what is wrong, then its sentence in words. */
  function filePicture(c) {
    const file = c.file, column = mixColumn(file);
    const when = (file.day && file.day.isToday ? 'Today' : file.label) + ' against its usual';
    if (column) {
      const lead = leadValue(column, file);
      return sec(null,
        h('p.t-label', null, when + ', by ' + column.title.toLowerCase()),
        h('div.pn-pic', null, Charts.mix(column, { tone: Charts.tone(file) })),
        lead ? h('p.pn-said', null, h('b.num', null, lead.shareSaid + ' ' + lead.label), ' · usually ' + lead.usualSaid) : null);
    }
    const said = String(file.said || '').split(' · ');
    if (!file.past) {                                         // a fixed file, or one described ahead of its data: no days to stand against
      return sec(null, file.about ? h('p.pn-done', null, cap(file.about) + '.') : null, h('div.pn-pic', null, Charts.usual(file, { size: 'hero' })));
    }
    return sec(null,
      h('p.t-label', null, when),
      h('div.pn-pic', null, Charts.usual(file, { size: 'hero' })),
      file.said ? h('p.pn-said', null, h('b.num', null, said[0]), said.length > 1 ? ' · ' + said.slice(1).join(' · ') : null) : null);
  }

  /** (2) The file's own facts: when it was exported, what came of it, and whether this has happened before. */
  function fileFacts(c) {
    const file = c.file, day = c.day, noun = file.noun || { one: 'row', many: 'rows' }, items = [];
    const nounOf = (n) => (n === 1 ? noun.one : noun.many);
    if (mixColumn(file) && file.said) items.push({ icon: 'rows-3', text: file.said });
    const stopped = file.state === 'held' ? (file.checks || []).find((k) => k.state === 'held') : null;
    if (stopped) {
      const limit = stopped.kind === 'written' && stopped.evidence[0] && stopped.evidence[0].detail ? ' ' + stopped.evidence[0].detail : '';
      items.push({ icon: 's-gate', tone: waitsNow(file) ? 'bad' : null, text: ['Stopped by ', tabLink('checks', stopped.kind === 'learned' ? 'a learned check' : 'its check', { inline: true }),
        stopped.overruled ? ', which only warns' : null, ': ' + stopped.plain + '.' + limit] });
    }
    if (file.exported) items.push({ icon: 'clock', text: ['Exported at ', b(file.exported), ' UTC'] });
    const scope = file.scope, scopeCheck = (file.checks || []).find((k) => k.id === 'scope');
    if (scope && scope.missing && scopeCheck && scopeCheck.state !== 'passed') {
      items.push({ icon: 'scan-search', tone: waitsNow(file) ? 'bad' : null, text: [num(scope.missing), ' ' + nounOf(scope.missing) + ' in scope ' + (scope.missing === 1 ? 'has' : 'have') + ' no row'] });
    }
    if (file.filled && !(day && day.done)) items.push({ icon: 's-filled', text: ['Filled from ', b(file.filled.fromLabel), file.filled.by ? ' by ' + file.filled.by.name : null] });
    (file.sent || []).forEach((s) => items.push({ icon: 'rotate-cw', text: ['Sent again ', b(s.when), known(s.rows) ? ' · ' + fmt.plural(s.rows, 'row') : null] }));
    if (file.awaited) items.push({ icon: 'calendar', text: ['Described ahead of its data, from ', b(fmt.day(file.awaited))] });
    ((day && day.events) || []).forEach(function (e) {
      const what = h('span', null, 'Going on: ', b(e.name));
      if (e.note) Kit.tip(what, e.note);
      items.push({ icon: 'activity', text: what });
    });
    ((day && day.changes) || []).forEach(function (x) {
      const change = x.role === 'from' ? State.change(x.id) : null;
      if (change && (change.about || []).indexOf(file.id) >= 0) items.push({ icon: 'flag', text: ['From this day: ', x.said] });
    });
    const before = file.strip ? beforeSaid(file) : null;
    if (before) items.push({ icon: 'history', text: before });
    return items.length ? sec(null, Kit.facts(items)) : null;
  }

  /** The outputs a file holds back, in the one grouping of what waits (State.impact(d).groups, round 5 rulings-1 G: the
   *  record's sections, the product by its title), the same groups the overview's What waits draws. */
  function outputGroups(ids, date) {
    const want = {};
    ids.forEach((id) => { want[id] = true; });
    let imp = null;
    try { imp = State.impact(date); } catch (e) { imp = null; }
    const list = State.outputs(date).list;
    return ((imp && imp.groups) || []).map((g) => {
      const all = list.filter((o) => o.section === g.name);
      return { name: g.label || g.name, list: all, hit: all.filter((o) => want[o.id]) };
    }).filter((g) => g.hit.length);
  }

  /** What waits, a row a group (outputGroups): its label, a square an output of it, and how many of them wait. */
  function waitRows(groups, date) {
    return h('div.pn-waits', null, groups.map((g) => h('div.pn-waits-row', null,
      h('span.pn-waits-name', null, g.name),
      squares(g.list, date),
      Kit.waits(g.hit.length, g.hit.map((o) => o.name)))));
  }

  /** (3) What it holds back, by step, and what readers have meanwhile. */
  function fileHolds(c) {
    const file = c.file, day = c.day, feeds = file.feeds || { waiting: [], outputs: [], n: 0 };
    if (file.state !== 'held' || !day) return null;
    const noun = (file.noun && file.noun.many) || 'rows';
    const then = day.readers && day.readers.then ? String(day.readers.then) : null;         // "Readers see Tue Mar 26."
    const got = file.stands || (file.readers && file.readers.own ? file.readers : null);       // the day went out: how it stands
    const has = file.readers && !file.readers.own && !file.readers.movedOn ? file.readers : null;   // readers still have another day's rows
    const readersLine = !then ? null : Kit.facts([{ icon: 'eye', text:
      got && known(got.rows) ? [then, ' They have it ', b(got.how), ': ' + fmt.n(got.rows) + ' ' + noun + '.']
        : has && known(has.rows) ? [then.replace(/\.$/, ''), ': ', num(has.rows), ' ' + noun] : then.replace(/\.$/, '') }]);
    if (feeds.waiting.length) {
      const total = State.outputs(file.date).of;
      const names = (list) => list.map((o) => o.name);
      const groups = outputGroups(feeds.waiting, file.date);
      const all = groups.reduce((list, g) => list.concat(g.hit), []);
      return sec(Kit.head('What waits', { size: 'sm', action: Kit.waits(all.length, names(all), { text: 'of ' + fmt.n(total) + ' outputs' }) }),
        waitRows(groups, file.date), readersLine);
    }
    const waited = day.waited;
    if (!waited) return readersLine ? sec(null, readersLine) : null;
    const after = day.done && day.done.after ? ' · ' + day.done.after : '';
    return sec('What it held back',
      Kit.facts([{ icon: 's-waiting', text: String(waited.said || '').replace(/\.$/, '') + (waited.state === 'released' ? after : '') }]),
      readersLine);
  }

  /** (4) Where the file holds a day that still waits: the choices in place, or what Decide will do and the button. */
  function fileChoices(c) {
    const file = c.file, day = c.day;
    c.embedded = false;
    if (!c.waits) return null;
    if (!day.decidable) return day.choicesNote ? sec('What happens next', Kit.facts([{ icon: 'info', text: day.choicesNote }])) : null;
    const head = 'What readers get for ' + fmt.wd(file.date);
    if (root.Decide && typeof root.Decide.embed === 'function') {
      const host = h('div.pn-embed');
      try { root.Decide.embed(host, { date: file.date }); } catch (error) { App.emit('error', { where: 'Decide.embed', error: error }); }
      if (host.childNodes.length) { c.embedded = true; return sec(head, host); }
    }
    return sec(Kit.head(head, { size: 'sm', sub: fmt.plural(day.choices.length, 'choice') }), willDo(c));
  }
  /** What Decide will do, said before it is pressed: what readers get under the recommended choice, with its seven bars. */
  function willDo(c) {
    const file = c.file, rec = c.day.choices.find((x) => x.recommended) || null;
    if (!rec) return h('p.t-muted', null, 'Nothing is recommended: every choice is open.');
    return h('div.pn-will', null,
      h('p.pn-will-said', null, rec.said),
      known(rec.rows) ? h('div.pn-will-pic', null, Charts.seven(Charts.sevenDays(file, rec))) : null);
  }

  /** (5) Where the day was decided: what was decided, by whom, when, and why in their words. */
  function fileDecided(c) {
    const day = c.day, done = day && day.done;
    if (!done || c.file.state !== 'held') return null;
    const when = [done.when, done.lastAfter ? done.lastAfter + ' after it was held' : null].filter(Boolean).join(' · ');
    // The day waits again (a file sent again since): what was decided is history, in ink, and what waits now is said
    // under it, in rose, as the one thing that does.
    const again = !!day.needs;
    const sent = again ? (c.file.sent || [])[c.file.sent.length - 1] : null;
    const mark = again ? Kit.state('decided', { size: 'sm', how: done.option, now: false }) : Kit.state.day(day, { size: 'sm' });
    return sec(Kit.head(again ? 'Decided before' : 'What was decided', { size: 'sm', action: mark }),
      h('p.pn-done', null, done.text),
      done.why ? Kit.quote(done.why, { who: done.by && done.by.name, when: when }) : done.by ? Kit.meta([done.by.name, when]) : null,
      again ? Kit.facts([{ icon: day.waitsFor === 'sent' ? 'rotate-cw' : 's-paused', tone: 'bad',
        text: day.waitsFor === 'sent' && sent ? ['Since then: sent again ', b(sent.when), '. The corrected file waits.'] : [b(day.word), day.said ? ' · ' + day.said : null] }]) : null,
      h('p.pn-more', null, linkTo({ kind: 'day', id: day.d }, 'The day’s story', { arrow: true })));
  }

  /** A second picture for a file with nothing wrong: its values today against their usual. */
  function fileValues(c) {
    const file = c.file;
    if (mixColumn(file) || !file.rows || file.state === 'held') return null;
    const column = valuesColumn(file);
    return column ? sec(column.title + (file.day && file.day.isToday ? ' today' : ', ' + file.label), Charts.mix(column, { tone: Charts.tone(file), max: 4 })) : null;
  }
  /** The coded column worth drawing first: the one that is off, else one a rule watches, else the first. */
  function valuesColumn(file) {
    const values = file.values || [];
    if (!values.length) return null;
    const ruled = (file.rules || []).filter((r) => r.kind === 'band' || r.kind === 'bad').map((r) => r.column);
    return mixColumn(file) || values.find((col) => ruled.indexOf(col.column) >= 0) || values[0];
  }

  function fileSummary(c) {
    return [filePicture(c), fileFacts(c), fileHolds(c), fileChoices(c), fileDecided(c), fileValues(c)];
  }

  // --------------------------------------------------------------------------------------------- file: data ----

  /** A file's rows as a table: the caption names the day and what it is, the line under it says how many there are. */
  function rowsTable(sample, o) {
    return wide(Kit.table({ columns: sample.columns, rows: sample.rows, mono: true, mark: o.mark || null,
      caption: [h('b', null, o.day), o.said ? h('span', null, o.said) : null, o.state || null],
      more: sample.rows.length ? (sample.rows.length < sample.total ? 'The first ' + fmt.n(sample.rows.length) + ' of ' + fmt.n(sample.total) : fmt.plural(sample.total, 'row')) : null,
      empty: o.empty || null, label: o.day }));
  }
  /**
   * A table wider than the panel says so: its right edge fades, its caption counts the columns beyond ("+2 columns",
   * a press scrolls to them), and the fade moves to the left edge once it is scrolled, gone at either end. The kit's
   * table is left as it is: the panel puts a frame of its own around the part of it that scrolls.
   */
  function wide(wrap) {
    const scroll = wrap.querySelector('.k-table-scroll');
    if (!scroll) return wrap;
    const frame = h('div.pn-hscroll');
    scroll.replaceWith(frame);
    frame.appendChild(scroll);
    const beyond = h('button.pn-beyond', { type: 'button', hidden: true, 'aria-hidden': 'true', tabIndex: -1 });
    beyond.addEventListener('click', function () {
      scroll.scrollBy({ left: scroll.clientWidth * 0.8, behavior: root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
    const cap = wrap.querySelector('.k-table-cap');
    if (cap) {
      const state = cap.querySelector(':scope > .k-state, :scope > .k-chip, :scope > .k-illus');
      cap.insertBefore(beyond, state || null);
    }
    let ticking = false;
    const measure = function () {
      ticking = false;
      if (!scroll.isConnected) return;
      const room = scroll.clientWidth, left = scroll.scrollLeft, over = scroll.scrollWidth - room;
      frame.toggleAttribute('data-left', over > 1 && left > 1);
      frame.toggleAttribute('data-right', over > 1 && left < over - 1);
      // The columns not wholly in view to the right, counted from the head's cells.
      const edge = scroll.getBoundingClientRect().right;
      const rest = Array.from(scroll.querySelectorAll('thead th')).filter((th) => th.getBoundingClientRect().right > edge + 1).length;
      beyond.hidden = !rest;
      beyond.textContent = rest ? '+' + fmt.plural(rest, 'column') : '';
      if (rest) beyond.title = 'Scroll sideways for ' + (rest === 1 ? 'it' : 'them');
    };
    const later = function () { if (!ticking) { ticking = true; root.requestAnimationFrame(measure); } };
    scroll.addEventListener('scroll', later, { passive: true });
    if (root.ResizeObserver) new root.ResizeObserver(later).observe(scroll);
    else root.requestAnimationFrame(measure);
    return wrap;
  }
  /** Which cells of one sample differ from the same row of another, told by the file's key. */
  function differs(file, sample, other, only) {
    const keyAt = (file.key || []).map((k) => sample.columns.indexOf(k)).filter((i) => i >= 0);
    const otherAt = (file.key || []).map((k) => other.columns.indexOf(k)).filter((i) => i >= 0);
    if (!keyAt.length || keyAt.length !== otherAt.length) return () => false;
    const byKey = {};
    other.rows.forEach((r) => { byKey[otherAt.map((i) => r[i]).join('\u0001')] = r; });
    return function (row, column) {
      const name = sample.columns[column.key];
      if (only && only.indexOf(name) < 0) return false;
      const twin = byKey[keyAt.map((i) => row[i]).join('\u0001')], at = other.columns.indexOf(name);
      return !!twin && at >= 0 && twin[at] !== row[column.key];
    };
  }
  /** No rows arrived: the header the file came with, and nothing under it. */
  function noRows(file) {
    return h('div.pn-none', null, Kit.tile('file', { size: 'lg' }), h('b', null, 'No rows arrived'),
      file.sample && file.sample.path ? h('span.mono', null, file.sample.path) : null);
  }
  /** The rows the data does not carry for this day: say so, and offer the days it has. */
  function notCarried(c) {
    const file = c.file;
    const days = (file.samples || []).filter((d) => d !== file.date);
    return Kit.empty({ icon: 'table', text: file.sampleNote || 'Its rows for ' + file.label + ' are not in the data.',
      action: days.length ? h('div.cluster', null, days.map((d) => linkTo({ kind: 'file', id: file.id, date: d, tab: 'data' }, fmt.day(d)))) : null });
  }

  function fileData(c) {
    const file = c.file, day = c.day, parts = [];
    const column = file.rows === 0 ? valuesColumn(file) : null;     // an empty file: nobody failed, there are no rows
    if (column) parts.push(sec(column.title + (file.day && file.day.isToday ? ' today' : ', ' + file.label), Charts.mix(column, { tone: Charts.tone(file), max: 4 })));
    if (!file.sample) { parts.push(sec(null, notCarried(c))); return parts; }

    const today = file.day && file.day.isToday ? 'today' : null;
    const again = file.sampleAgain;
    if (again) {                                              // the file came twice: the two versions, changed cells marked
      const compared = State.compare(file.id, file.date);
      const sent = (file.sent || [])[0] || {};
      const firstDiffers = differs(file, file.sample, again), againDiffers = differs(file, again, file.sample);
      parts.push(sec(null,
        h('div.pn-versions', null,
          h('p.pn-said', null, compared ? compared.said : 'The file was sent again.'),
          c.sentWaits ? null : Kit.button('Compare versions', { icon: 'git-compare', sm: true, act: 'compare', onClick: function () { openSheet('compare', { file: file.id, date: file.date }); } })),
        Kit.pair(
          rowsTable(file.sample, { day: 'As first sent', said: day && day.arrived ? fmt.moment(day.arrived) : file.label, mark: (row, col) => (firstDiffers(row, col) ? 'changed' : null) }),
          rowsTable(again, { day: 'Sent again', said: sent.when || null, mark: (row, col) => (againDiffers(row, col) ? 'changed' : null) }))));
      return parts;
    }

    const readers = file.readers, filled = file.filled;
    const other = filled ? { day: filled.from, said: 'what it was filled from' }
      : readers && !readers.own && readers.meanwhile && readers.meanwhile.day !== file.date ? { day: readers.meanwhile.day, said: readers.movedOn ? 'the last good day' : 'what readers see' } : null;
    const before = other ? State.file(file.id, other.day) : null;
    const mine = function (pair) {
      const col = mixColumn(file);
      const moved = pair && col ? differs(file, file.sample, pair, [col.column]) : null;
      return rowsTable(file.sample, { day: file.label, said: today, state: stateOf(file, { size: 'sm' }), empty: file.sample.total === 0 ? noRows(file) : null,
        mark: moved ? (row, column) => (moved(row, column) ? (waitsNow(file) ? 'bad' : 'changed') : null) : null });
    };
    if (before && before.sample) {
      parts.push(sec(null, Kit.pair(rowsTable(before.sample, { day: before.label, said: other.said }), mine(before.sample))));
    } else {
      parts.push(sec(null, mine(null)));
    }
    return parts;
  }

  // ------------------------------------------------------------------------------------------- file: checks ----

  // Which written rule each check enforces, by the rule's kind: the check's limit, in the data model's own words.
  const RULE_CHECK = { rows: 'reconcile', key: 'reconcile', covers: 'scope', due: 'due', values: 'values', bad: 'values', band: 'values', set: 'rules' };
  const CHECK_ORDER = { held: 0, unusual: 1, notJudged: 2, passed: 3 };
  const KIND_SAID = { written: 'Written rules', learned: 'Learned from its history' };
  const MODE_SAID = { hold: 'Holds a day', warn: 'Only warns' };

  /** A band against the day: the share as a dot, the limit as a tick, a limit to come as a second one. */
  function bandPicture(file, rule) {
    const column = (file.values || []).find((col) => col.column === rule.column);
    const value = column ? column.values.find((v) => v.value === (rule.values || [])[0]) : null;
    if (!value || !known(value.share) || !rule.numbers) return null;
    const coming = rule.coming && rule.coming.numbers;
    return Charts.range({ value: value.share, low: rule.numbers.low, high: rule.numbers.high, limit: rule.numbers.high,
      limitNew: coming ? coming.high : undefined,
      labels: coming ? { limitNew: fmt.pct(coming.high) + ' from ' + fmt.wd(rule.coming.from) } : undefined }, { tone: Charts.tone(file) });
  }
  /** A band a person may change: its words, Change, where the day stands against it, and a change that is coming. */
  function bandRow(c, rule) {
    const change = Kit.link('Change', { act: 'check-change', onClick: function () { openSheet('rule', { file: c.file.id, rule: rule.id }); } });
    change.dataset.rule = rule.id;
    return h('div.pn-band', null,
      h('div.pn-band-top', null, h('span', null, rule.says), change),
      bandPicture(c.file, rule),
      rule.coming ? h('p.pn-flag', null, Kit.icon('flag', { size: 14 }), h('span', null, 'From ', b(fmt.day(rule.coming.from)), ': ' + rule.coming.says)) : null,
      rule.from && rule.was ? h('p.pn-flag', { 'data-quiet': '' }, Kit.icon('history', { size: 14 }), h('span', null, 'Since ', b(fmt.day(rule.from)), ' · it was: ' + rule.was)) : null);
  }
  /** What a check found, how it judges, and the written rules it keeps: shown on a press, under its row. */
  function checkMore(c, check, rules) {
    const file = c.file, day = c.day;
    const accept = check.state === 'held' && check.kind === 'learned' && c.waits ? day.choices.find((x) => x.choice === 'accept') : null;
    const acceptLink = !accept ? null : accept.may
      ? Kit.link('Accept the new level', { arrow: true, act: 'accept-level', onClick: function () { openSheet('accept', { file: file.id, date: file.date }); } })
      : h('span.t-muted', null, fmt.list(accept.mayWho || []) + ' may accept the new level');
    const judged = check.id === 'amount' && file.judged ? 'A day like it has ' + fmt.range(file.judged.usual[0], file.judged.usual[1]) + ' rows.' : null;
    const written = (text, more) => h('p.pn-rule', null, Kit.icon('ruler', { size: 14 }), h('span', null, text, more || null));
    return h('div.pn-check-more', null,
      (check.evidence || []).map((e) => h('p.pn-ev', null, h('b', null, cap(e.said)), e.detail ? h('span', null, e.detail) : null)),
      check.why ? h('p.pn-ev', null, h('span', null, check.why)) : null,
      h('p.pn-says', null, cap(check.says) + '.', !(check.evidence || []).length && judged ? ' ' + judged : null),
      rules.filter((r) => r.kind !== 'band').map((r) => written(r.says,
        [r.unchecked ? h('i.pn-rule-off', null, ' Not checked here: ' + r.unchecked + '.') : null, r.from ? h('i.pn-rule-off', null, ' Changed from ' + fmt.day(r.from) + '.') : null])),
      check.id === 'rules' && file.step ? (file.step.rules || []).filter((r) => r.check).map((r) => written(h('code.mono.pn-code', null, r.check), r.onFail === 'drop' ? ' · a row that breaks it is dropped' : ' · ' + r.onFail)) : null,
      acceptLink ? h('p.pn-more', null, acceptLink) : null);
  }
  /** A check as a row that opens: its state's glyph, the check in plain words, its word where it did not pass. */
  function checkRow(c, check) {
    const file = c.file, open = c.open, id = 'pn-check-' + check.id;
    const rules = (file.rules || []).filter((r) => RULE_CHECK[r.kind] === check.id);
    const bands = rules.filter((r) => r.kind === 'band');
    const more = checkMore(c, check, rules);
    more.id = id;
    const row = h('button.pn-check', { type: 'button', 'data-act': 'check', 'aria-controls': id, dataset: { check: check.id } },
      h('span.pn-check-mark', null, Kit.state(check.state, { thing: true, bare: true, wash: false, now: waitsNow(file), word: check.word })),
      h('span.pn-check-name', null, cap(check.plain)),
      h('span.pn-check-end', null,
        check.state === 'passed' ? null : h('span.pn-check-word', null, check.word),
        check.mode !== c.mode ? Kit.chip(MODE_SAID[check.mode] || check.mode) : null,
        Kit.icon('chevron-down', { size: 14, cls: 'pn-check-chev' })));
    const set = function (on) {
      row.setAttribute('aria-expanded', String(on));
      more.hidden = !on;
      if (on) open[check.id] = true; else delete open[check.id];
    };
    row.addEventListener('click', function () { set(row.getAttribute('aria-expanded') !== 'true'); });
    set(!!open[check.id]);
    return h('li.pn-check-item', { 'data-state': check.state }, row, bands.length ? h('div.pn-bands', null, bands.map((r) => bandRow(c, r))) : null, more);
  }

  function fileChecks(c) {
    const store = c.store || kept;
    const file = c.file, checks = (c.checks || file.checks || []).slice().sort((p, q) => (CHECK_ORDER[p.state] || 0) - (CHECK_ORDER[q.state] || 0));
    if (!store.open) {                                        // as the day leaves them: what stopped it stands open
      store.open = {};
      checks.forEach((k) => { if (k.state === 'held') store.open[k.id] = true; });
    }
    c.open = store.open;
    const count = (state) => checks.filter((k) => k.state === state);
    const tally = ['held', 'unusual', 'notJudged', 'passed'].map(function (state) {
      const list = count(state);
      return list.length ? Kit.state(state, { thing: true, now: waitsNow(file), wash: false, word: fmt.n(list.length) + ' ' + String(list[0].word || state).toLowerCase() }) : null;
    });
    const kinds = [];
    checks.forEach((k) => { if (kinds.indexOf(k.kind) < 0) kinds.push(k.kind); });           // the kind that held comes first
    return [sec(null, h('div.pn-tally', null, tally))].concat(kinds.map(function (kind) {
      const list = checks.filter((k) => k.kind === kind);
      const tally = (mode) => list.filter((k) => k.mode === mode).length;
      const mode = tally('warn') > tally('hold') ? 'warn' : 'hold';                  // what most of the group does: said once, at its head
      const group = Object.assign({}, c, { mode: mode });
      return sec(Kit.head(KIND_SAID[kind] || cap(kind), { size: 'sm', count: list.length, action: Kit.chip(MODE_SAID[mode]) }),
        h('ul.pn-checks', null, list.map((k) => checkRow(group, k))));
    }));
  }

  // ------------------------------------------------------------------------------------------ file: history ----

  /** The days a file was held or unusual on, the newest first: the day, what, and what came of it. */
  function offDays(file) {
    const days = [];
    monthsOf(file).forEach((m) => m.strip.forEach((s) => { if (OFF[s.state] && s.d <= file.date) days.push(s); }));
    return days.reverse().map(function (s) {
      const then = State.file(file.id, s.d), day = State.day(s.d);
      const what = then && then.issue && then.issue.said ? without(file.name, then.issue.said) : s.word;
      const row = Kit.row({
        mark: Kit.state(s.state, { thing: true, bare: true, wash: false, now: s.tone === 'bad' }), title: fmt.day(s.d), sub: cap(what),
        end: Kit.state.day(day, { size: 'sm', now: day.tone === 'bad', wash: false }), chevron: true, act: 'open-day',
        current: s.d === file.date, onClick: function () { goTo('pipeline', { date: s.d }); },
      });
      row.dataset.d = s.d;
      return row;
    });
  }
  /** Rows over days as a line, with its first and last day named and valued under it. */
  function rowsLine(series, usual, middle) {
    const first = series[0], last = series[series.length - 1];
    const end = (p) => h('span', null, h('b.num', null, known(p.rows) ? fmt.n(p.rows) : '–'), ' ' + fmt.dayShort(p.d));
    const band = usual ? { low: usual[0], high: usual[1] } : undefined;
    return h('div.pn-line', null,
      h('div.pn-line-plot', null,
        Charts.spark(series, { key: 'rows', label: 'Rows', digits: 0, height: LINE_H, band: band }),
        lineScale(series.map((p) => p.rows), band)),
      h('p.pn-axis', null, end(first), middle ? h('span', null, middle) : null, end(last)));
  }
  const LINE_H = 48;
  /** The line's scale, at its right: its highest and its lowest day, each beside the height the line reaches for it.
   * The heights follow the shared drawing's own rule (its range and the room it leaves above and below the line). */
  function lineScale(values, band) {
    const seen = values.filter((v) => typeof v === 'number' && isFinite(v));
    if (seen.length < 2) return null;
    const top = Math.max.apply(null, seen), low = Math.min.apply(null, seen);
    if (top === low) return null;
    const all = seen.concat(band ? [band.low, band.high] : []);
    let lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
    const span = hi - lo;
    lo -= span * 0.55; hi += span * 0.2;
    const y = (v) => 3 + ((hi - v) / (hi - lo)) * (LINE_H - 6);
    const mark = (v, which) => h('span.pn-scale-n.num', { 'data-end': which, style: { top: Math.round(y(v)) + 'px' } }, fmt.n(v));
    return h('div.pn-scale', { 'aria-hidden': 'true', style: { height: LINE_H + 'px' } }, mark(top, 'high'), mark(low, 'low'));
  }
  function fileHistory(c) {
    const file = c.file, months = monthsOf(file).slice().reverse(), parts = [];
    parts.push(sec('Day by day', h('div.pn-months', null, months.map((m) => h('div.pn-month', null,
      h('span.pn-month-name', null, m.name),
      Charts.strip(m.strip, { labels: true, height: 20, today: m.strip.some((s) => s.d === file.date) ? file.date : false }))))));
    // (the rows a day are Why's picture where the file is shown beside it: c.noRows)
    if (!c.noRows && file.past && file.past.rows && file.past.rows.length) {
      const series = file.past.days.map((d, i) => ({ d: d, rows: file.past.rows[i] })).concat([{ d: file.date, rows: file.rows }]);
      parts.push(sec('Rows a day', rowsLine(series, file.usual, file.usualSaid ? 'usual ' + file.usualSaid : null)));
    }
    const off = offDays(file);
    parts.push(sec(Kit.head('Days it was off', { size: 'sm', count: off.length }),
      off.length ? h('div.k-list', null, off) : h('p.t-muted', null, 'None in the record so far.')));
    if (file.levels && file.levels.length) {
      parts.push(sec('Levels accepted', Kit.facts(file.levels.map((l) => ({ icon: 'trending-up', text: ['A new level from ', b(l.fromLabel), l.by ? ' · ' + l.by.name : null, l.at ? ', ' + fmt.moment(l.at) : null] })))));
    }
    return parts;
  }

  // ------------------------------------------------------------------------------------------ file: details ----

  const ROLE_SAID = { key: 'Key', date: 'Date', number: 'Number', category: 'Coded', text: 'Text' };

  /** What a thing feeds: the steps and outputs built from it, each opening its own panel; the rest folded. */
  function feedsList(id, date, first) {
    const line = State.lineage(id), seen = {}, rows = [];
    const add = function (nodeId) {
      const subject = subjectOf(nodeId, date);
      if (!subject || seen[nodeId]) return;
      seen[nodeId] = true;
      const node = subject.kind === 'flow' ? State.flow(subject.id, date) : State.step(nodeId, date);
      rows.push(rowTo(subject, { title: (node && (node.title || node.name)) || nodeId, dense: true }));
    };
    ((line && line.down) || []).forEach(add);
    ((line && line.outputs) || []).forEach(add);
    if (!rows.length) return null;
    const show = rows.slice(0, first || 4), more = rows.slice(first || 4);
    return [h('div.k-list', null, show), more.length ? Kit.fold(fmt.plural(more.length, 'more') , h('div.k-list', null, more)) : null];
  }

  function fileDetails(c) {
    const file = c.file, said = String(file.one || ''), cut = said.indexOf(':');
    const scope = cut >= 0 ? said.slice(cut + 1).split('·').map((x) => cap(x.trim())).filter(Boolean) : [];
    const flow = State.flows(file.date).find((f) => f.id === file.flow) || null;
    const columns = file.columns || [];
    const titleOf = (name) => { const col = columns.find((x) => x.name === name); return col ? col.title : name; };
    const feeds = feedsList(file.id, file.date, 4);
    return [
      file.about && file.past ? sec(null, h('p.pn-done', null, cap(file.about) + '.')) : null,
      sec(null, Kit.defs([
        ['One row', cap(cut >= 0 ? said.slice(0, cut) : said)],
        scope.length ? ['In scope', h('span.pn-scope', null, scope.map((x) => h('span', null, x)))] : null,
        file.key && file.key.length ? ['Its key', file.key.map(titleOf).join(', ')] : null,
        file.controlName ? ['Evidence for', file.controlName] : null,
        ['Flow', flow ? linkTo({ kind: 'flow', id: flow.id, date: file.date }, file.flowName) : file.flowName],
        file.usualSaid ? ['Usual rows', file.usualSaid] : null,
      ])),
      columns.length ? sec(Kit.head('Columns', { size: 'sm', count: columns.length }),
        h('ul.pn-cols', null, columns.map((col) => h('li', null,
          h('span.pn-col-name.mono', null, col.name), h('span.pn-col-role', null, ROLE_SAID[col.role] || cap(col.role)), h('span.pn-col-means', null, col.means))))) : null,
      feeds ? sec('What it feeds', feeds) : null,
      file.sample && file.sample.path ? sec('Read from', h('div.pn-path', null, h('span.mono', { title: file.sample.path }, file.sample.path), Kit.copy(file.sample.path, { sm: true, iconOnly: true, label: 'Copy the path', act: 'copy-path' }))) : null,
    ];
  }

  // ------------------------------------------------------------------------------------------ file: the panel ----

  /** Brief, where a day was held: the share sheet, cause first. */
  function briefButton(date) {
    return App.sheet('share') ? Kit.button('Brief', { kind: 'ghost', sm: true, icon: 'send', act: 'brief', onClick: function () { openSheet('share', { what: 'brief', date: date }); } }) : null;
  }
  /** Decide, for the day that waits. It is the filled button only where the view behind shows none. */
  function decideButton(date, o) {
    // Below 960 px the panel is a sheet over the view: whatever the view fills is behind it, so the panel's own leads.
    const covered = !!(root.matchMedia && root.matchMedia('(max-width: 959px)').matches);
    const filled = !covered && Array.from(root.document.querySelectorAll('#sh-view .btn-primary')).some((x) => x.getClientRects().length);
    const first = (State.waiting()[0] || {}).d === date && !(root.matchMedia && root.matchMedia('(hover: none)').matches);
    return Kit.button((o && o.label) || 'Decide', { kind: filled ? 'line' : 'primary', keys: first && !(o && o.label) ? 'D' : null, act: (o && o.act) || 'decide', icon: o && o.icon, onClick: (o && o.onClick) || function () { openSheet('decide', { date: date }); } });
  }

  function renderFile(host, subject) {
    const file = State.file(subject.id, subject.date);
    if (!file) { nothing(host, subject, 'file'); return; }
    const day = State.day(file.date);
    const c = { file: file, day: day, subject: subject, embedded: false };
    c.waits = !!day && !!day.needs && decidesHere(file, day);
    const tabs = [
      { id: 'summary', label: 'Summary' },
      file.sample || file.sampleNote ? { id: 'data', label: 'Data' } : null,
      file.checks && file.checks.length ? { id: 'checks', label: 'Checks', count: file.checks.length } : null,
      file.strip ? { id: 'history', label: 'History' } : null,
      { id: 'details', label: 'Details' },
    ].filter(Boolean);
    const bodies = { summary: fileSummary, data: fileData, checks: fileChecks, history: fileHistory, details: fileDetails };
    const rec = c.waits && day.decidable ? day.recommended : null;
    const sentWaits = c.sentWaits = c.waits && day.waitsFor === 'sent' && !!file.sampleAgain;
    const foot = !c.waits || !day.decidable ? null : sentWaits
      ? [Kit.will('A corrected file waits'), h('span.spacer'), decideButton(file.date, { label: 'Compare versions', icon: 'git-compare', act: 'compare', onClick: function () { openSheet('compare', { file: file.id, date: file.date }); } })]
      : [rec ? Kit.will('Recommended:', rec.label) : Kit.will(fmt.plural(day.choices.length, 'choice')), h('span.spacer'), decideButton(file.date)];
    show(host, subject, {
      over: file.flowName + (file.date !== shownDay() ? ' · ' + file.label : ''), overIcon: 's-flow', icon: 's-file', title: file.name, state: stateOf(file), sub: rowSaid(file),
      tabs: tabs, body: (tab) => bodies[tab](c), foot: foot, footOn: (tab) => !(tab === 'summary' && c.embedded),
      actions: file.state === 'held' ? briefButton(file.date) : null,
    });
  }

  // ====================================================================================================== step ====

  /** Where a step stands in the day's hold: what it waits for, and how many outputs wait behind it. */
  function holdAt(node, date) {
    const canvas = State.canvas(node.level, date), hold = canvas && canvas.hold;
    if (!hold || !hold.open || hold.nodes.indexOf(node.id) < 0 || hold.cause === node.id) return null;
    const line = State.lineage(node.id, node.level), down = (line && line.down) || [];
    const behind = hold.waits.filter((id) => id === node.id || down.indexOf(id) >= 0);
    const name = (id) => { const n = canvas.nodes.find((x) => x.id === id); return n ? n.title : id; };
    return { cause: subjectOf(hold.file, date), causeName: hold.name, said: hold.said, n: behind.length, names: behind.map(name) };
  }
  /** What a node is built from and what is built from it, on its own level: two short lists. */
  function around(node, date) {
    const canvas = State.canvas(node.level, date);
    if (!canvas) return { reads: [], gives: [] };
    const title = (id) => { const n = canvas.nodes.find((x) => x.id === id); return n ? n.title : id; };
    const list = (ids) => ids.map((id) => ({ subject: subjectOf(id, date), title: title(id), node: canvas.nodes.find((x) => x.id === id) })).filter((x) => x.subject);
    return {
      reads: list(canvas.edges.filter((e) => e[1] === node.id).map((e) => e[0])),
      gives: list(canvas.edges.filter((e) => e[0] === node.id).map((e) => e[1])),
    };
  }
  const nodeRows = (list) => h('div.k-list', null, list.map((x) => rowTo(x.subject, { title: x.title, dense: true,
    end: x.node && x.node.role === 'waits' ? Kit.state('waiting', { thing: true, bare: true, size: 'sm' }) : x.node && x.node.role === 'cause' ? Kit.state('held', { thing: true, bare: true, size: 'sm' }) : null })));

  function renderStep(host, subject) {
    const step = State.step(subject.id, subject.date);
    if (!step || step.kind === 'file') { if (step) renderFile(host, Object.assign({}, subject, { kind: 'file' })); else nothing(host, subject, 'step'); return; }
    const date = step.date, near = around(step, date), hold = holdAt(step, date);
    const does = step.doesSaid + (step.onName ? ': ' + step.onName : '') + '.';
    const flow = State.flows(date).find((f) => f.id === step.flow) || null;
    const canvas = State.canvas(step.level, date);
    const group = canvas ? canvas.groups.find((g) => g.nodes.indexOf(step.id) >= 0) : null;
    // A step whose flow publishes it has nothing after it on its own level: what it gives goes to the flows that read it.
    const givenTo = !near.gives.length && flow && (flow.gives || []).indexOf(step.id) >= 0
      ? (flow.readBy || []).map((id) => State.flow(id, date)).filter(Boolean).map((f) => rowTo({ kind: 'flow', id: f.id, date: date }, { title: f.name, dense: true })) : [];
    show(host, subject, {
      over: [step.flowName, group && group.id.charAt(0) !== '_' ? group.name : null].filter(Boolean).join(' · '), overIcon: 's-flow', icon: 's-step', title: step.title,
      state: hold ? Kit.state('waiting', { thing: true }) : stateOf(step), sub: does,
      body: () => [
        hold ? sec(Kit.head('Where it waits', { size: 'sm', action: hold.n ? Kit.waits(hold.n, hold.names) : null }),
          Kit.facts([{ icon: 's-paused', tone: 'bad', text: ['It waits for ', hold.cause ? linkTo(hold.cause, hold.causeName, { inline: true }) : hold.causeName, ': ' + without(hold.causeName, hold.said)] }])) : null,
        (step.found || []).length ? sec('What it found', Kit.facts(step.found.map((f) => ({ icon: 's-unusual', tone: 'warn', text: f.said })))) : null,
        near.reads.length ? sec(Kit.head('Reads', { size: 'sm', count: near.reads.length }), nodeRows(near.reads)) : null,
        near.gives.length ? sec(Kit.head('Gives', { size: 'sm', count: near.gives.length }), nodeRows(near.gives))
          : givenTo.length ? sec(Kit.head('Gives', { size: 'sm', sub: 'what its flow publishes, read by' }), h('div.k-list', null, givenTo)) : null,
        (step.rules || []).length ? sec(Kit.head('Its rules', { size: 'sm', count: step.rules.length }),
          h('ul.pn-rules', null, step.rules.map((r) => h('li', null, h('code.mono', null, r.check || r.name), Kit.chip(r.onFail === 'drop' ? 'Drops the row' : cap(r.onFail)))))) : null,
        sec(null, Kit.defs([
          ['Cell', step.name, { mono: true }],
          group && group.id.charAt(0) !== '_' ? ['Notebook', group.name] : null,
          ['Flow', flow ? linkTo({ kind: 'flow', id: flow.id, date: date }, step.flowName) : step.flowName],
        ])),
      ],
      foot: [h('span.spacer'), Kit.button('Open in the pipeline', { iconEnd: 'arrow-right', act: 'open-day', onClick: function () { goTo('pipeline', { date: date, level: step.level, focus: step.id }); } })],
    });
  }

  // ==================================================================================================== output ====

  /** "Each row is one application.", where the data model names what a row is. */
  const oneRow = (c) => (c.out.noun && c.out.noun.one && c.out.noun.one !== 'row' ? 'Each row is one ' + c.out.noun.one + '.' : null);
  function outputSummary(c) {
    const out = c.out, noun = out.noun || { one: 'row', many: 'rows' }, day = c.day;
    const waits = out.state === 'waiting', readers = out.readers;
    const cause = day && day.cause ? day.cause : null;
    const series = out.past && out.past.rows ? out.past.days.map((d, i) => ({ d: d, rows: out.past.rows[i] })).concat([{ d: out.date, rows: out.rows }]) : null;
    const figure = (label, rows, mark) => h('div.pn-fig', null, h('span.t-label', null, label), h('span.pn-fig-n', null, h('b.t-fig.t-fig-24.num', null, known(rows) ? fmt.n(rows) : '–'), ' ' + noun.many), mark || null);
    const today = c.day && c.day.isToday ? 'Today' : out.label;
    return [
      oneRow(c) && out.about ? sec(null, h('p.pn-done', null, cap(out.about) + '.')) : null,
      sec(null,
        h('div.pn-figs', null,
          !known(out.rows) && out.ran ? figure(out.ran.label + ', its recorded run', out.ran.rows, illus(out.ran))
            : figure(today + (waits ? ', not out yet' : out.state === 'kept' ? ', not published' : ''), out.rows, illus(out)),
          readers ? figure('Readers see ' + readers.label, readers.rows) : null),
        series ? rowsLine(series, null, 'rows a day') : null),
      waits && cause ? sec('What it waits for', Kit.facts([{ icon: 's-waiting', tone: 'bad', text: [linkTo(cause.subject, cause.name, { inline: true }), ': ' + without(cause.name, cause.human)] }])) : null,
      (out.found || []).length ? sec('What its check found', Kit.facts(out.found.map((f) => ({ icon: 's-unusual', tone: 'warn', text: f.said })))) : null,
      out.contract ? sec(null, h('div.k-well.pn-contract', null,
        h('div.pn-contract-top', null, Kit.icon('badge-check', { size: 14 }), h('b', null, 'Contract'), h('span.spacer'), Kit.chip('v' + out.contract.version, { kind: 'line' }), Kit.chip(cap(out.contract.status))),
        h('p.pn-done', null, out.contract.purpose), h('p.pn-id.mono', null, out.contract.id))) : null,
      out.ran && out.ran.first && out.ran.first.length ? sec(null, wide(Kit.table({ columns: out.ran.columns, rows: out.ran.first.slice(0, 4), mono: true, label: out.name,
        more: tabLink('data', 'The first ' + fmt.n(Math.min(4, out.ran.first.length)) + ' of ' + fmt.n(out.ran.rows) + ' · all on Data', { arrow: true }) }))) : null,
      out.added ? addedPart(out) : out.strip ? sec(fmt.monthName(out.date), Charts.strip(out.strip, { labels: true, height: 20, today: out.date })) : null,
    ];
  }
  /** A table of a flow added here has one day behind it: when it was added and what it is built from say more than
   * a month of empty days, so they lead, and its month follows small. */
  function addedPart(out) {
    const from = (out.reads || []).map((r) => ({ subject: subjectOf(r.id, out.date), name: r.name })).filter((x) => x.subject);
    return sec(fmt.monthName(out.date),
      Kit.facts([{ icon: 'plus', text: ['Added ', b(fmt.day(out.since)), from.length ? ' · built from ' : null,
        from.map((x, i) => [i ? (i === from.length - 1 ? ' and ' : ', ') : null, linkTo(x.subject, x.name, { inline: true })])] }]),
      out.strip ? Charts.strip(out.strip, { labels: true, height: 20, today: out.date }) : null);
  }
  /** A table of a flow added here: the rows of the one run the data has of it. */
  function outputData(c) {
    const ran = c.out.ran;
    return sec(null, wide(Kit.table({ columns: ran.columns, rows: ran.first, mono: true, label: c.out.name,
      caption: [h('b', null, ran.label), h('span', null, 'its recorded run'), illus(ran)],
      more: ran.first.length < ran.rows ? 'The first ' + fmt.n(ran.first.length) + ' of ' + fmt.n(ran.rows) : fmt.plural(ran.rows, 'row') })));
  }
  function outputHistory(c) {
    const out = c.out;
    const off = (out.strip || []).filter((s) => s.state === 'waiting' || s.state === 'kept' || s.state === 'waited' || OFF[s.state]).reverse();
    return [
      sec(fmt.monthName(out.date), Charts.strip(out.strip, { labels: true, height: 24, today: out.date })),
      sec(Kit.head('Days it was kept back', { size: 'sm', count: off.length }), off.length ? h('div.k-list', null, off.map(function (s) {
        const day = State.day(s.d);
        const row = Kit.row({ mark: Kit.state(s.state, { thing: true, bare: true, now: s.tone === 'bad' }), title: fmt.day(s.d), sub: day.cause ? day.cause.human : s.word,
          end: Kit.state.day(day, { size: 'sm', now: day.tone === 'bad', wash: false }), chevron: true, act: 'open-day', current: s.d === out.date, onClick: function () { goTo('pipeline', { date: s.d }); } });
        row.dataset.d = s.d;
        return row;
      })) : h('p.t-muted', null, 'None this month.')),
    ];
  }
  function outputDetails(c) {
    const out = c.out, k = out.contract;
    const reads = (out.reads || []).map((r) => ({ subject: subjectOf(r.id, out.date), title: r.name })).filter((x) => x.subject);
    const files = (out.files || []).map((f) => rowTo({ kind: 'file', id: f.id, date: out.date }, { title: f.name, dense: true }));
    const feeds = feedsList(out.id, out.date, 4);
    return [
      sec(null, Kit.defs([
        out.noun && out.noun.one !== 'row' ? ['One row', cap('one ' + out.noun.one)] : null,
        ['Table', out.id, { mono: true }],
        ['Built in', [out.flowName, out.section].filter(Boolean).join(' · ')],
        out.layer ? ['Layer', cap(out.layer)] : null,
        k && k.sla ? ['Ready by', k.sla.availableBy] : null,
        k && k.sla ? ['Kept for', k.sla.retention] : null,
      ])),
      k ? sec('Its contract says', Kit.facts([{ icon: 'badge-check', text: k.usage }, { icon: 'info', text: k.limitations }].filter((x) => x.text))) : null,
      reads.length ? sec(Kit.head('Built from', { size: 'sm', count: reads.length }), h('div.k-list', null, reads.map((x) => rowTo(x.subject, { title: x.title, dense: true })))) : null,
      files.length ? sec(Kit.head('The files behind it', { size: 'sm', count: files.length }), h('div.k-list', null, files.slice(0, 4)), files.length > 4 ? Kit.fold(fmt.plural(files.length - 4, 'more'), h('div.k-list', null, files.slice(4))) : null) : null,
      feeds ? sec('What it feeds', feeds) : null,
      k && k.columns ? sec(Kit.head('Columns', { size: 'sm', count: k.columns.length }),
        h('ul.pn-cols', null, k.columns.map((col) => h('li', null, h('span.pn-col-name.mono', null, col.name), h('span.pn-col-role', null, col.key ? 'Key' : col.required ? 'Required' : ''), h('span.pn-col-means', null, col.means))))) : null,
    ];
  }

  function renderOutput(host, subject) {
    const out = State.output(subject.id, subject.date);
    if (!out) { nothing(host, subject, 'output'); return; }
    const c = { out: out, day: State.day(out.date) };
    const one = oneRow(c);
    const bodies = { summary: outputSummary, data: outputData, history: outputHistory, details: outputDetails };
    const waits = out.state === 'waiting' && c.day && c.day.needs && c.day.decidable;
    show(host, subject, {
      over: [out.flowName, out.section].filter(Boolean).join(' · '), overIcon: 's-flow', icon: 's-output', title: out.name, state: stateOf(out),
      sub: one || (out.about ? cap(out.about) + '.' : null),
      tabs: [{ id: 'summary', label: 'Summary' }, out.ran && out.ran.first ? { id: 'data', label: 'Data' } : null, out.strip ? { id: 'history', label: 'History' } : null, { id: 'details', label: 'Details' }].filter(Boolean),
      body: (tab) => bodies[tab](c),
      foot: waits ? [Kit.will('It goes out when the day is decided'), h('span.spacer'), decideButton(out.date)] : null,
    });
  }

  // ====================================================================================================== flow ====

  function renderFlow(host, subject) {
    const flow = State.flow(subject.id, subject.date);
    if (!flow) { nothing(host, subject, 'flow'); return; }
    const date = flow.date, ym = App.date.month(date);
    const offFirst = (f) => (f.state === 'held' ? 0 : OFF[f.state] ? 1 : 2);        // the cause first, as on the canvas
    const files = State.files(date, ym).filter((f) => f.flow === flow.id).map((f, i) => [f, i])
      .sort((p, q) => offFirst(p[0]) - offFirst(q[0]) || p[1] - q[1]).map((x) => x[0]);
    const all = State.flows(date);
    const nameOf = (id) => { const f = all.find((x) => x.id === id); return f ? f.name : id; };
    const about = String(flow.about || ''), stops = [about.indexOf('. '), about.indexOf(': ')].filter((i) => i > 0);
    const cut = stops.length ? Math.min.apply(null, stops) : -1;
    const lead = cut > 0 ? about.slice(0, cut) + '.' : about, rest = cut > 0 ? cap(about.slice(cut + 2)) : '';
    const outputs = State.outputs(date).list.filter((o) => flow.gives.indexOf(o.id) >= 0);
    const waiting = outputs.filter((o) => o.state === 'waiting');
    const count = (state) => (flow.strip || []).filter((s) => s.state === state).length;
    const held = count('held'), unusual = count('unusual');
    const flowLinks = (ids) => ids.map((id, i) => [i ? ', ' : null, linkTo({ kind: 'flow', id: id, date: date }, nameOf(id))]);
    show(host, subject, {
      over: 'Flow', icon: 's-flow', title: flow.name, state: stateOf(flow), sub: lead,
      body: () => [
        flow.strip ? sec(Kit.head(fmt.monthName(date), { size: 'sm', action: illus(flow), sub: [held ? fmt.plural(held, 'day') + ' held' : null, unusual ? fmt.n(unusual) + ' unusual' : null, flow.added ? 'added ' + flow.sinceLabel : null].filter(Boolean).join(' · ') }),
          Charts.strip(flow.strip, { labels: true, height: 24, today: date })) : null,
        files.length ? sec(Kit.head('Its files', { size: 'sm', count: files.length, sub: 'rows on ' + fmt.wd(date) }),
          h('div.k-list.pn-files', null, files.map((f) => rowTo({ kind: 'file', id: f.id, date: date }, {
            mark: OFF[f.state] ? Kit.state(f.state, { thing: true, bare: true, size: 'sm', now: waitsNow(f), word: f.word || undefined }) : null, title: f.name, chevron: false, dense: true,
            end: [f.strip ? h('span.pn-file-strip', null, Charts.strip(f.strip, { height: 12, today: false })) : null, h('span.pn-file-rows.num', null, known(f.rows) ? fmt.n(f.rows) : '–')] })))) : null,
        outputs.length ? sec(Kit.head('What it gives', { size: 'sm', count: outputs.length, action: waiting.length ? Kit.waits(waiting.length, waiting.map((o) => o.name)) : null }),
          squares(outputs, date),
          Kit.fold('Each by name', h('div.k-list', null, outputs.map((o) => rowTo({ kind: 'output', id: o.id, date: date }, { title: o.name, dense: true, end: h('span.num', null, known(o.rows) ? fmt.n(o.rows) : '') }))))) : null,
        sec(null, Kit.defs([
          ['It has', flow.has],
          flow.reads && flow.reads.length ? ['Reads', h('span', null, flowLinks(flow.reads))] : null,
          flow.readBy && flow.readBy.length ? ['Read by', h('span', null, flowLinks(flow.readBy))] : null,
          flow.owner && flow.owner.length ? ['Owner', h('span.pn-owner', null, flow.owner.map((p) => [Kit.avatar(p.name, { size: 'sm' }), p.name]))] : null,
        ]), rest ? Kit.fold('More about it', h('p.pn-done', null, rest)) : null),
      ],
      foot: [h('span.spacer'), Kit.button('Enter flow', { iconEnd: 'arrow-right', act: 'enter-flow', onClick: function () { goTo('pipeline', flow.level ? { level: flow.level, date: date } : { focus: 'flow:' + flow.id, date: date }); } })],
    });
  }

  // ======================================================================================================= day ====

  const STEP_ICON = { held: 's-paused', published: 'check', decided: 's-decided', sent: 'rotate-cw', ranAgain: 'refresh-cw', restated: 's-decided', noted: 'flag', change: 'flag', agreed: 'badge-check', arrive: 'download' };
  const OPTION_ICON = { fill: 's-filled', keep: 's-notpublished', dont: 's-notpublished' };

  /** A day's story as the kit's timeline: who, when, how long after, and why in their words. */
  function story(day) {
    let last = day.d;
    const steps = (day.timeline || []).map(function (s, i, all) {
      const on = App.date.of(s.at), other = on !== last;
      last = on;
      const open = s.tone === 'bad' && day.tone === 'bad' && i === all.length - 1;
      const waits = s.tone === 'wait' && day.waitsFor === 'sent' && i === all.length - 1;
      return {
        time: s.time, day: other ? fmt.wd(on) : null, icon: (s.kind === 'decided' && OPTION_ICON[s.option]) || STEP_ICON[s.kind] || 'circle-dot',
        title: s.text, why: s.why || null, who: s.who ? s.who.name : null, when: s.after ? s.after + ' after it was held' : null,
        tone: open || waits ? 'bad' : s.out ? 'ok' : 'ink', open: open || waits,
      };
    });
    if (day.needs) steps.push({ title: day.decidable ? 'Decide' : 'Wait for the file', text: day.decidable ? (day.recommended ? 'Recommended: ' + day.recommended.label : null) : day.choicesNote, icon: 's-decided', pending: true });
    return steps;
  }

  // The day's files across the panel's whole width, as the months of a file and a flow are drawn above and below
  // them (Charts.ticks draws closer where its place is narrower than it is asked for).
  const TICKS_W = 1200;
  /** A day's files as ticks, each at its own place; where a pointer can point, a press on one opens the file. */
  function filesOf(day) {
    let at = null;
    const el = h('div.pn-ticks', null, Charts.ticks(day.ticks, { width: TICKS_W, height: 20, onHover: function (id) { at = id; } }));
    if (root.matchMedia && root.matchMedia('(hover: hover)').matches) el.addEventListener('click', function () { if (at) walk({ kind: 'file', id: at, date: day.d }); });
    return el;
  }

  function renderDay(host, subject) {
    const d = subject.id || subject.date;
    const day = State.day(d);
    if (!day || day.d !== d) { nothing(host, subject, 'day'); return; }
    const cause = day.cause, waited = day.waited;
    const names = waited ? waited.outputs.map((o) => o.name) : [];
    const found = (day.held || []).concat(day.unusual || []);
    const lead = cause ? found.find((f) => f.of === cause.of) || found[0] : found[0];
    const rest = found.filter((f) => f !== lead);
    const foundRow = function (f) {
      const subjectHere = subjectOf(f.of, day.d), isHeld = (day.held || []).indexOf(f) >= 0;
      const o = { title: f.name, sub: cap(f === lead && cause ? without(cause.name, cause.human) : f.said),
        mark: Kit.state(isHeld ? 'held' : 'unusual', { thing: true, bare: true, now: isHeld && day.tone === 'bad' }) };
      return subjectHere ? rowTo(subjectHere, o) : Kit.row(o);
    };
    const twice = (day.versions || []).filter((v) => v.file);
    const score = day.score;
    const waits = !!day.needs;
    const going = (day.events || []).map((e) => ({ icon: 'activity', text: [b(e.name), e.note ? ' · ' + e.note : null] }))
      .concat((day.changes || []).filter((x) => x.role === 'from').map((x) => ({ icon: 'flag', text: ['From this day: ', x.said] })));
    const foot = !day.arrived ? null : [
      Kit.button('Open day', { iconEnd: 'arrow-up-right', act: 'open-day', onClick: function () { goTo('pipeline', { date: day.d }); } }),
      h('span.spacer'),
      waits && day.decidable ? decideButton(day.d) : null,
    ];
    const ticks = day.ticks || [];
    const offTicks = (state) => ticks.filter((t) => t.state === state).length;
    const ticksSaid = [offTicks('held') ? fmt.n(offTicks('held')) + ' held the day' : null, offTicks('unusual') ? fmt.n(offTicks('unusual')) + ' unusual' : null].filter(Boolean).join(' · ');
    const upTo = score ? State.score(App.date.month(day.d)).series.filter((p) => p.d <= day.d && known(p.score)) : [];
    show(host, subject, {
      over: fmt.month(day.d), overIcon: 'calendar', icon: 'calendar', title: day.label + (day.isToday ? ' · today' : ''), state: Kit.state.day(day, { now: day.tone === 'bad' }),
      sub: cause ? cause.human + '.' : day.said,
      actions: (day.held || []).length ? briefButton(day.d) : null,
      body: () => [
        (day.timeline || []).length || waits ? sec(Kit.head('Its story', { size: 'sm', action: illus(day) }), Kit.timeline(story(day))) : sec(null, Kit.empty({ icon: 'clock', title: day.word, text: day.said })),
        going.length ? sec('What was going on', Kit.facts(going)) : null,
        ticks.length ? sec(Kit.head('Its files', { size: 'sm', count: ticks.length, sub: ticksSaid || 'every check passed' }), filesOf(day)) : null,
        lead ? sec((day.held || []).length ? 'What held it' : 'What was unusual',
          h('div.k-list', null, foundRow(lead)),
          rest.length ? Kit.fold(fmt.plural(rest.length, 'more finding'), h('div.k-list', null, rest.map(foundRow))) : null) : null,
        waited ? sec(Kit.head(waited.state === 'waiting' ? 'What waits' : 'What waited', { size: 'sm', action: Kit.waits(waited.n, names, { text: 'of ' + fmt.n(waited.of) + ' outputs', quiet: waited.state !== 'waiting' }) }),
          waited.state === 'waiting' ? waitRows(outputGroups(waited.outputs.map((o) => o.id), day.d), day.d) : null,
          day.readers && day.readers.then ? Kit.facts([{ icon: 'eye', text: day.readers.then }]) : null) : null,
        twice.length ? sec(Kit.head('Its versions', { size: 'sm', count: day.versions.length, action: Kit.link('Compare versions', { icon: 'git-compare', act: 'compare', onClick: function () { openSheet('compare', { file: twice[0].file, date: day.d }); } }) }),
          h('div.k-list', null, day.versions.map((v) => Kit.row({ dense: true, mark: h('span.pn-v.mono', null, 'v' + v.v), title: v.went, end: v.when })))) : null,
        score ? sec(null, Kit.stat({ label: 'Posture score that day', value: fmt.n1(score.value), unit: 'of 100', change: score.change, since: score.from ? 'since ' + fmt.day(score.from) : null, size: 'sm',
          spark: upTo.length > 1 ? Charts.spark(upTo, { key: 'score', label: 'Posture score' }) : null }),
          score.movers && score.movers.length ? Kit.defs(score.movers.map((m) => [m.name, h('span.num', null, fmt.n(m.from) + ' → ' + fmt.n(m.to) + ' failing')])) : null)
          : day.noScore ? sec(Kit.head('The score that day', { size: 'sm', action: illus(day.noScore) }), Kit.facts([{ icon: 'gauge', text: day.noScore.said }])) : null,
      ],
      foot: foot,
    });
  }

  // ======================================================================================= a file, in place ====

  // What the evidence in place remembers, apart from the panel's: the subject on show and the checks that stand open.
  const embedded = { key: null, open: null, root: null };
  App.on('scenario', function () { embedded.key = null; embedded.open = null; });

  /** The checks with each one's state as State.tests says it (the one source of a check's state on the page: a check
   *  that had nothing to judge is t.state 'notJudged' with its sentence t.nothing, never "passed"); evidence, rules and
   *  words are State.file's. */
  function checksAsTested(file) {
    let tests = null;
    try { tests = State.tests(file.id, file.date); } catch (e) { tests = null; }
    if (!tests || !tests.length) return file.checks || [];
    return (file.checks || []).map(function (k) {
      const t = tests.find((x) => x.id === k.id);
      if (!t) return k;
      if (t.state === 'notJudged') return Object.assign({}, k, { state: 'notJudged', word: 'Not judged', why: t.nothing || k.why || 'Nothing to judge.' });
      return t.state && t.state !== k.state && CHECK_ORDER[t.state] !== undefined ? Object.assign({}, k, { state: t.state }) : k;
    });
  }

  /**
   * A file's evidence as one column of parts, for a view to place: Panels.fileEvidence({ kind: 'file', id, date }).
   * Returns an element (div.pn-ev-col) or null for a file there is none of. Each part is a section with data-sec.
   */
  function fileEvidence(subject, o) {
    o = o || {};
    const file = subject && State.file(subject.id, subject.date);
    if (!file) return null;
    const day = State.day(file.date);
    const key = keyOf({ kind: 'file', id: file.id, date: file.date });
    if (embedded.key !== key) { embedded.key = key; embedded.open = null; }
    const c = { file: file, day: day, subject: subject, embedded: true, store: embedded, checks: checksAsTested(file), noRows: true };
    c.waits = !!day && !!day.needs && decidesHere(file, day);
    const part = (id, title, kids) => h('section.pn-ev-part', { 'data-sec': id }, title ? Kit.head(title, { size: 'sm' }) : null, kids);
    const facts = safely('facts', () => fileFacts(c));
    const details = safely('details', () => fileDetails(c));
    const el = h('div.pn-ev-col', null,
      file.checks && file.checks.length ? part('checks', null, safely('checks', () => fileChecks(c))) : null,
      file.sample || file.sampleNote ? part('rows', 'Rows', safely('data', () => fileData(c))) : null,
      file.strip ? part('history', 'History', safely('history', () => fileHistory(c))) : null,
      part('details', null, Kit.fold('About the file', [facts, details], { act: 'file-about' })));
    embedded.root = el;
    return el;
  }

  // ============================================================================ a published table or a step, in place ====

  const SX_ORDER = { held: 0, refused: 0, unusual: 1, passed: 2, notJudged: 3 };
  /** A check's number at rest, where it has one that says how far: a share's gap in points, a learned test's score. */
  function sxNumber(t) {
    const f = t.numbers && t.numbers.found && t.numbers.found[0];
    if (f && known(f.share) && f.usual) {
      const g = f.share < f.usual[0] ? f.share - f.usual[0] : f.share > f.usual[1] ? f.share - f.usual[1] : 0;
      if (g) return (g < 0 ? '−' : '+') + (Math.abs(g) * 100).toFixed(Math.abs(g) >= .1 ? 0 : 1) + ' pt';
    }
    if (t.numbers && known(t.numbers.auc)) return Math.round(t.numbers.auc * 100) + ' in 100';
    return null;
  }
  /** The rows of the day against their usual: a short track, the usual a band, the day a dot (a ring where outside). */
  function sxRowsBar(rows, usual) {
    const W = 120, H = 14, NS = 'http://www.w3.org/2000/svg';
    const svg = root.document.createElementNS(NS, 'svg');
    svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('class', 'pn-sx-bar'); svg.setAttribute('aria-hidden', 'true');
    const lo = Math.min(rows, usual[0]), hi = Math.max(rows, usual[1]), pad = (hi - lo) * .35 || 1;
    const x = (v) => 4 + (v - (lo - pad)) / ((hi + pad) - (lo - pad)) * (W - 8);
    const add = (tag, a) => { const el = root.document.createElementNS(NS, tag); Object.keys(a).forEach((k) => el.setAttribute(k, a[k])); svg.appendChild(el); return el; };
    add('line', { x1: 2, x2: W - 2, y1: H / 2, y2: H / 2, class: 'pn-sx-track' });
    add('rect', { x: x(usual[0]), y: 2, width: Math.max(2, x(usual[1]) - x(usual[0])), height: H - 4, rx: 2, class: 'pn-sx-band' });
    const inside = rows >= usual[0] && rows <= usual[1];
    add('circle', { cx: x(rows), cy: H / 2, r: inside ? 3 : 4, class: inside ? 'pn-sx-dot' : 'pn-sx-ring' });
    return svg;
  }

  /**
   * A published table's or a step's evidence as one column of parts, for the expanded day where the day's cause is that
   * thing (round 5, rulings-1 C and D): Panels.subjectEvidence({ kind: 'output' | 'step', id, date }). Pictures first,
   * no sentence at rest: its own checks as marks with their numbers (a press opens a check's words under them), its rows
   * against their usual and its contract; the files it is built from as a small flow, each file in its state that day,
   * what it reads, itself, and who reads it; its month; what it is, folded. Returns div.pn-ev-col, its parts sections
   * with data-sec (checks, from, history, details), or null for a thing there is none of.
   */
  function subjectEvidence(subject) {
    if (!subject || (subject.kind !== 'output' && subject.kind !== 'step')) return null;
    let out = null, step = null;
    try { out = State.output(subject.id, subject.date); } catch (e) { out = null; }
    try { step = State.step(subject.id, subject.date); } catch (e) { step = null; }
    if (step && step.kind === 'file') return null;
    const node = out || step;
    if (!node) return null;
    const date = node.date, day = State.day(date);
    const part = (id, title, kids) => h('section.pn-ev-part.pn-sx-part', { 'data-sec': id }, title ? Kit.head(title, { size: 'sm' }) : null, kids);
    const found = (out && out.found) || (step && step.found) || [];
    const lead = found[0] || null;

    // (1) its checks: the learned tests the record keeps of it, its written rules, each a mark with its state and number
    let learned = [];
    try { learned = State.learned ? State.learned(node.id, date) || [] : []; } catch (e) { learned = []; }
    // (a test the record says had nothing to judge, its why and no numbers, is not judged, as Why draws it: State.learned
    // still gives it as passed for a table or a step, the hours on Platform impact)
    const nothingHere = (t) => t.state === 'notJudged' || (t.state === 'passed' && !!t.why && !t.numbers);
    const checks = learned.filter((t) => t.state !== 'off' && t.mode !== 'off').map((t) => ({
      id: t.id, kind: 'learned', state: nothingHere(t) ? 'notJudged' : t.state === 'refused' ? 'held' : t.state, name: State.checkShort(t.id) || cap(t.plain), plain: t.plain,
      number: t.state === 'unusual' || t.state === 'held' ? sxNumber(t) : null, said: t.said, detail: t.detail, why: nothingHere(t) ? (t.nothing || t.why) : null, says: t.says,
    }));
    ((step && step.rules) || []).forEach((r) => checks.push({ id: 'rule:' + (r.check || r.name), kind: 'written', state: 'passed', name: (r.name || r.check || 'Rule').split(/\s+/).slice(0, 3).join(' '), plain: r.check || r.name,
      said: r.onFail === 'drop' ? 'A row that breaks it is dropped' : cap(r.onFail || ''), code: r.check || null }));
    checks.sort((p, q) => (SX_ORDER[p.state] || 0) - (SX_ORDER[q.state] || 0));
    const nothing = checks.filter((k) => k.state === 'notJudged');
    const shown = checks.filter((k) => k.state !== 'notJudged');
    const more = h('div.pn-sx-more', { id: 'pn-sx-more-' + node.id, 'aria-live': 'polite' });
    more.hidden = true;
    let openId = null;
    const mark = (k) => {
      const btn = h('button.pn-sx-mk', { type: 'button', 'data-act': 'check', 'data-check': k.id, 'data-state': k.state, 'aria-expanded': 'false', 'aria-controls': more.id,
        title: k.name + ' · ' + (k.state === 'passed' ? 'as usual' : k.state === 'notJudged' ? 'not judged' : k.state === 'held' ? 'held the day' : 'unusual') + (k.said ? ' · ' + k.said : ''),
        onclick: () => {
          const on = openId !== k.id;
          openId = on ? k.id : null;
          marks.querySelectorAll('.pn-sx-mk').forEach((b) => b.setAttribute('aria-expanded', String(b === btn && on)));
          more.hidden = !on;
          more.replaceChildren();
          if (on) App.add(more, [h('b', null, cap(k.plain || k.name)), k.said ? h('span', null, cap(k.said)) : null, k.detail ? h('span', null, cap(k.detail)) : null,
            k.why ? h('span', null, cap(k.why)) : null, k.code ? h('code.mono.pn-code', null, k.code) : null, k.says ? h('span.pn-says', null, cap(k.says)) : null]);
        } },
      h('span.pn-sx-g', null, Kit.state(k.state, { thing: true, bare: true, wash: false, now: waitsNow(node) })),
      h('span.pn-sx-n', null, k.name),
      k.number ? h('b.pn-sx-v.num', null, k.number) : null);
      return btn;
    };
    // the rows of the day against their usual (the record's own figure for the thing), and its contract, beside the checks
    const rowsN = lead && lead.numbers && lead.numbers.rows;
    const usual = rowsN && rowsN.usual ? rowsN.usual : null;
    const rows = known(node.rows) ? node.rows : rowsN ? rowsN.value : null;
    const noun = (node.noun && node.noun.many) || 'rows';
    const rowsFig = known(rows) ? h('div.pn-sx-fig', { role: 'img', 'aria-label': fmt.n(rows) + ' ' + noun + ' on ' + node.label + (usual ? ', usually ' + fmt.range(Math.round(usual[0]), Math.round(usual[1])) : ''), title: usual ? 'usual ' + fmt.range(Math.round(usual[0]), Math.round(usual[1])) : '' },
      h('span.pn-sx-n', null, 'Rows'), h('b.pn-sx-v.num', null, fmt.n(rows)), usual ? h('span.pn-sx-barw', null, sxRowsBar(rows, usual), h('span.pn-sx-ends.num', null, fmt.range(Math.round(usual[0]), Math.round(usual[1])))) : null) : null;
    const k = out && out.contract;
    const contract = k ? h('div.pn-sx-fig', { role: 'img', 'aria-label': 'Contract ' + k.version + ', ' + k.status + (k.sla ? ', ready by ' + k.sla.availableBy : ''), title: k.purpose || '' },
      h('span.pn-sx-n', null, Kit.icon('badge-check', { size: 14 }), 'Contract'), h('b.pn-sx-v.num', null, 'v' + k.version), k.sla ? h('span.pn-sx-s.num', null, k.sla.availableBy) : null) : null;
    const marks = h('div.pn-sx-marks', { role: 'group', 'aria-label': 'Its checks' }, shown.map(mark),
      nothing.length ? h('div.pn-sx-nj', { title: nothing.map((x) => x.name).join(', '), role: 'img', 'aria-label': fmt.n(nothing.length) + ' not judged: ' + nothing.map((x) => x.name).join(', ') },
        Kit.icon('s-notjudged', { size: 14 }), h('b.num', null, fmt.n(nothing.length)), h('span.pn-sx-n', null, 'Not judged')) : null);
    const tally = (state) => checks.filter((x) => x.state === state).length;
    const head = h('div.pn-sx-head', null, h('span.pn-sx-h', null, 'Its checks'),
      h('span.pn-sx-tally', null, ['held', 'unusual', 'passed'].map((st) => (tally(st) ? Kit.state(st, { thing: true, wash: false, size: 'sm', word: fmt.n(tally(st)), now: waitsNow(node) }) : null))));
    const figs = rowsFig || contract ? h('div.pn-sx-figs', null, rowsFig, contract) : null;

    // (2) built from: its files that day, each in its state, what it reads, itself, who reads it
    const tickOf = (id) => ((day && day.ticks) || []).find((t) => t.id === id) || null;
    const files = ((out && out.files) || []).map((f) => {
      const t = tickOf(f.id);
      let st = t ? t.state : null;
      if (!st) { let ff = null; try { ff = State.file(f.id, date); } catch (e) { ff = null; } st = ff ? ff.state : 'fine'; }
      return { id: f.id, name: f.short || f.name, state: st || 'fine' };
    });
    if (!files.length && step) {
      let line = null; try { line = State.lineage(step.id, step.level); } catch (e) { line = null; }
      ((line && line.files) || []).forEach((id) => { const t = tickOf(id); let ff = null; try { ff = State.file(id, date); } catch (e) { ff = null; } if (ff) files.push({ id, name: ff.short || ff.name, state: (t && t.state) || ff.state || 'fine' }); });
    }
    // as usual that day (a fixed file, one that does not come daily, is drawn with its lock and counted as usual)
    const OK = { fine: 1, passed: 1, published: 1, fixed: 1, '': 1 };
    const fileTile = (f) => {
      const off = !OK[f.state];
      return h('button.pn-sx-file', { type: 'button', 'data-act': 'link', 'data-kind': 'file', 'data-id': f.id, 'data-state': f.state, 'data-off': off ? '' : null, title: f.name, 'aria-label': f.name + (off ? ', ' + f.state : ', as usual') + '. Open it',
        onclick: () => walk({ kind: 'file', id: f.id, date }) },
      off ? Kit.state(f.state, { thing: true, bare: true, wash: false, size: 'sm' }) : Kit.icon(f.state === 'fixed' ? 'lock' : 'check', { size: 12, cls: 'pn-sx-ok' }), off ? h('span', null, f.name) : null);
    };
    const offFiles = files.filter((f) => !OK[f.state]);
    const nodeBox = (x, here) => {
      let n = null;
      try { n = State.output(x.id, date) || State.step(x.id, date); } catch (e) { n = null; }
      const st = here ? (out ? out.own || out.state : step.state) : n ? (n.own && n.own !== 'fine' ? n.own : n.state) : 'fine';
      const off = !OK[st] && st !== 'published';
      const subj = subjectOf(x.id, date);
      return h(here ? 'div.pn-sx-node.pn-sx-here' : 'button.pn-sx-node', Object.assign({ 'data-state': st, title: x.name }, here ? { 'aria-current': 'true' } : { type: 'button', 'data-act': 'link', 'data-kind': subj ? subj.kind : 'step', 'data-id': x.id, onclick: () => subj && walk(subj) }),
        off ? Kit.state(st === 'waiting' ? 'waiting' : st, { thing: true, bare: true, wash: false, size: 'sm', now: waitsNow(here ? node : n) }) : Kit.icon(here ? (out ? 's-output' : 's-step') : 'check', { size: 12, cls: here ? '' : 'pn-sx-ok' }),
        h('span', null, String(x.name).split(/\s+/).slice(0, 3).join(' ')));
    };
    const reads = ((out && out.reads) || (step && step.reads) || []).map((r) => ({ id: r.id, name: r.short || r.name }));
    let readers = [];
    try {
      const line = State.lineage(node.id, node.level);
      readers = ((line && line.down) || []).concat((line && line.outputs) || []).filter((id, i, a) => a.indexOf(id) === i && String(id).indexOf('flow:') !== 0)
        .map((id) => { let n = null; try { n = State.output(id, date) || State.step(id, date); } catch (e) { n = null; } return n ? { id, name: n.short || n.name || n.title } : null; }).filter(Boolean);
    } catch (e) { readers = []; }
    const col = (label, n, kids, cls) => h('div.pn-sx-col' + (cls ? '.' + cls : ''), null, h('span.pn-sx-ch', null, label, known(n) ? h('b.num', null, fmt.n(n)) : null), kids);
    const arrow = () => h('span.pn-sx-arrow', { 'aria-hidden': 'true' }, Kit.icon('arrow-right', { size: 14 }));
    const flow = h('div.pn-sx-flow', { role: 'group', 'aria-label': 'Built from ' + fmt.plural(files.length, 'file') + (offFiles.length ? ', ' + fmt.n(offFiles.length) + ' off' : ', every one as usual') + '; reads ' + reads.map((r) => r.name).join(', ') + (readers.length ? '; read by ' + readers.map((r) => r.name).join(', ') : '; nothing reads it') },
      files.length ? col('Files', files.length, h('div.pn-sx-files' + (offFiles.length ? '' : '.pn-sx-calm'), null, offFiles.concat(files.filter((f) => OK[f.state])).map(fileTile))) : null,
      files.length ? arrow() : null,
      reads.length ? col('Reads', reads.length, h('div.pn-sx-nodes', null, reads.map((r) => nodeBox(r, false)))) : null,
      reads.length ? arrow() : null,
      col(out ? 'Table' : 'Step', null, h('div.pn-sx-nodes', null, nodeBox({ id: node.id, name: node.short || node.name || node.title }, true))),
      arrow(),
      col('Read by', readers.length || 0, readers.length ? h('div.pn-sx-nodes', null, readers.slice(0, 5).map((r) => nodeBox(r, false)), readers.length > 5 ? h('span.pn-sx-more-n.num', null, '+' + fmt.n(readers.length - 5)) : null)
        : h('div.pn-sx-nodes', null, h('span.pn-sx-none', null, '—'))));

    // (3) its month, (4) what it is
    const strip = node.strip || (out && out.strip) || null;
    const offDays = strip ? strip.filter((s) => s.state && !OK[s.state] && s.d <= date).length : 0;
    const details = out ? safely('details', () => outputDetails({ out: out, day: day })) : null;
    const el = h('div.pn-ev-col.pn-sx', { 'data-kind': subject.kind },
      part('checks', null, [head, marks, more, figs]),
      part('from', null, [h('div.pn-sx-head', null, h('span.pn-sx-h', null, 'Built from'), offFiles.length ? null : h('span.pn-sx-tally', null, Kit.icon('check', { size: 12, cls: 'pn-sx-ok' }), h('span.num', null, fmt.n(files.length)))), flow]),
      strip ? part('history', null, [h('div.pn-sx-head', null, h('span.pn-sx-h', null, fmt.monthName(date)), offDays ? h('span.pn-sx-tally', null, h('span.num', null, fmt.n(offDays) + ' off')) : null), Charts.strip(strip, { labels: true, height: 24, today: date })]) : null,
      details ? part('details', null, Kit.fold('About it', details, { act: 'subject-about' })) : null);
    return el;
  }

  root.Panels = Object.assign(root.Panels || {}, { fileEvidence: fileEvidence, subjectEvidence: subjectEvidence });

  // =============================================================================================== registration ====

  App.panel('file', { render: renderFile });
  App.panel('step', { render: renderStep });
  App.panel('output', { render: renderOutput });
  App.panel('flow', { render: renderFlow });
  App.panel('day', { render: renderDay });
})(typeof window !== 'undefined' ? window : globalThis);
