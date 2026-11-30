// ask.js: "Search or ask", the command bar, and every answer it gives. css/ask.css lays it out (prefix .ask-).
//
// What it holds
//   The bar        an overlay with one input. Empty, it offers questions to ask, views to go to and things to do.
//                  Typed into, it lists answers (App.ask), then what State.search finds, a group a kind, then the
//                  commands on offer (App.commands). No group shows more than five rows.
//   The answer     Enter on an answer does not leave: the bar grows into it. The question is its title; under it
//                  the answer's own render(el): a picture first, a sentence or two, the facts behind them, and a
//                  foot of actions (each closes the bar and goes) with Copy as text and Copy as image.
//   The answers    eight, each App.answer({ id, title(question), match(question), render(el, question) }):
//                  quote · coverage-fell · drags · did-everyone-fail · today · file · day · who.
//
// How it is called
//   App.run('ask')                      toggle the bar (Ctrl K). The frame's "Search or ask" and Ask tab run it.
//   App.run('ask.slash')                open it (the key /).
//   App.emit('ask:open', { text })      open it with a question typed.
//   App.ask(question)                   the answers alone, the best first (core.js); each has render(el), so a view
//                                       may draw one in a place of its own.
//
// Keys, while it is open
//   Up, Down     move (the row under the pointer and the row the keys are on are one row)
//   Enter        open the row: an answer in place; anything else closes the bar and goes
//   Tab          complete the question the row asks, into the input
//   Esc          from an answer, back to the results; else clear the text; else close
//   Ctrl K       close
//
// Hooks for the walkthroughs (data-act)
//   ask-input        the input
//   ask-question     a question or an answer in the list (data-answer: the answer's id)
//   ask-row          every other row (data-kind: file, output, day, flow, person, rule, change, event, view, command,
//                    suggest; data-id: its id)
//   ask-back         "‹ Results", from an answer back to the list
//   ask-action       an action at an answer's foot (data-action: open-status, open-day, see-change, see-step, explore,
//                    open-file, see-checks, see-why, decide, open-access, open-record)
//   ask-copy         Copy as text (on a file that arrived empty: Copy the brief)
//   ask-copy-image   Copy as image
//   ask-close        the Esc cap at the input's end (the X on a phone), and the X of an answer
//   The drawings keep their own: [data-act=pick][data-key] is a segment's row in the "drags" answer.
(function () {
  'use strict';

  const App = window.App, State = window.State, Kit = window.Kit, Charts = window.Charts;
  if (!App || !State || !Kit || !Charts) return;
  const h = App.h, fmt = App.fmt, date = App.date, doc = document;

  // ------------------------------------------------------------------------------------------- small things ----

  const flag = (el, name, on) => { if (on) el.setAttribute(name, ''); else el.removeAttribute(name); };
  const two = (n) => (n < 10 ? '0' : '') + n;
  const NUMBER_WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const inWords = (n) => NUMBER_WORDS[n] || fmt.n(n);
  /** "The catalogue’s…" inside a sentence: "the catalogue’s…". A name or an acronym keeps its capital. */
  const lower = (s) => (/^[A-Z][a-z]/.test(s) && !/^[A-Z][a-z]+ [A-Z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);
  const ico = (name, size) => Kit.icon(name, { size: size || 16 });
  /** A day's name ("Thu Mar 28") held together, so that a line never breaks inside it. */
  const tie = (text) => String(text).replace(/\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2})\b/g, '$1\u00a0$2\u00a0$3');

  // One lucide drawing icons.js lacks, copied unchanged from lucide-static 1.84.0 (ISC, as icons.js says): the spark of a question.
  if (window.ICONS && !window.ICONS.sparkle) {
    window.ICONS.sparkle = '<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" />';
  }

  /** A sentence as parts: text, and [text] for what is set in ink. said() draws it; plain() is its words, for a copy. */
  const real = (p) => p !== null && p !== undefined && p !== false && p !== '';
  const said = (parts) => h('p', null, parts.filter(real).map((p) => (Array.isArray(p) ? h('b', null, tie(p[0])) : tie(p))));
  const plain = (parts) => parts.filter(real).map((p) => (Array.isArray(p) ? p[0] : p)).join('');

  // What State says, kept until State changes: a keystroke asks the same things many times over.
  const kept = new Map();
  const keep = (key, make) => { if (!kept.has(key)) kept.set(key, make()); return kept.get(key); };
  const peeks = new Map();        // the small pictures at the end of an answer's row, made once while the bar is open
  State.on('change', function () { kept.clear(); peeks.clear(); });
  const facts = {
    today: () => keep('today', () => State.today()),
    verdict: () => keep('verdict', () => State.verdict()),
    waiting: () => keep('waiting', () => State.waiting()),
    files: () => keep('files', () => State.files()),
    strips: () => keep('strips', () => State.files(undefined, State.today().month)),
    flowStrips: () => keep('flowStrips', () => State.flows(undefined, State.today().month)),
    file: (id, d) => keep('file:' + id + ':' + (d || ''), () => State.file(id, d)),
    day: (d) => keep('day:' + d, () => State.day(d)),
    month: (ym) => keep('month:' + ym, () => State.month(ym)),
    score: (ym) => keep('score:' + (ym || ''), () => State.score(ym)),
    status: (ym) => keep('status:' + (ym || ''), () => State.status(ym)),
    segments: () => keep('segments', () => State.segments()),
    access: () => keep('access', () => State.access()),
    outputs: (d) => keep('outputs:' + (d || ''), () => State.outputs(d)),
  };

  // ---------------------------------------------------------------------------------------- reading a question ----
  // Nothing here understands language. A question is cut into words; an answer looks for the few it is about, by
  // their stems, so that wording, order and case do not matter, and a word half typed already counts.

  const tidy = (s) => String(s || '').toLowerCase().replace(/[’']s\b/g, '').replace(/[’']/g, '');
  const wordsOf = (s) => tidy(s).split(/[^a-z0-9]+/).filter(Boolean);

  /** How surely a question has one of these stems: 1 for a word that begins with one ("fell" for 'fell', "dropped" for
   * 'drop'), 0.8 for a word still being typed ("cov" for 'coverage'), else 0. A stem ending in $ is the whole word. */
  function has(words, stems) {
    let best = 0;
    for (let i = 0; i < stems.length; i++) {
      const whole = stems[i].charAt(stems[i].length - 1) === '$', stem = whole ? stems[i].slice(0, -1) : stems[i];
      for (let j = 0; j < words.length; j++) {
        const w = words[j];
        if (w === stem || (!whole && w.indexOf(stem) === 0)) return 1;
        if (!whole && w.length >= 3 && stem.indexOf(w) === 0) best = 0.8;
      }
    }
    return best;
  }

  const STEMS = {
    quote: ['quot', 'cite', 'citing', 'report$', 'reporting', 'announce'],
    number: ['number', 'score', 'figure', 'posture', 'result$'],
    current: ['what$', 'whats', 'current', 'latest', 'now$', 'today'],
    leaders: ['month', 'board', 'leadership', 'exec', 'quarter'],
    coverage: ['coverage', 'covered'],
    fall: ['fall', 'fell', 'drop', 'dip', 'down$', 'lower', 'decline', 'sank', 'sink', 'step', 'jump', 'chang', 'move', 'happen', 'cut$'],
    unit: ['unit', 'segment', 'division', 'business'],
    drag: ['drag', 'lowest', 'worst', 'weak', 'behind', 'low$', 'pull', 'hurt', 'bottom', 'lag$', 'lagging', 'laggard'],
    apps: ['application', 'app$', 'apps', 'which', 'score'],
    empty: ['nothing', 'empty', 'zero', 'blank', 'none', 'missing', '0$'],
    everyone: ['everyone', 'everybody', 'anyone', 'nobody', 'fail', 'all$'],
    paused: ['pause', 'held', 'hold', 'stop', 'stuck', 'block', 'wait', 'wrong', 'problem', 'issue', 'broken', 'ok$', 'okay', 'fine$', 'alright', 'healthy', 'late$', 'decision$', 'decide$'],
    today: ['today', 'now$', 'currently', 'morning'],
    asking: ['why', 'what', 'whats', 'anything', 'any$', 'is$'],
    about: ['what', 'whats', 'how', 'is$', 'are$', 'was$', 'ok$', 'okay', 'fine$', 'wrong', 'happen', 'usual', 'normal', 'status', 'why', 'look', 'about', 'show', 'today', 'right$'],
    story: ['what', 'whats', 'happen', 'story', 'went', 'about', 'tell', 'show'],
    who: ['who', 'whose', 'whom'],
    power: ['decide', 'decision', 'accept', 'approve', 'allowed', 'permission', 'owner', 'owns', 'own$', 'fill', 'publish', 'keep', 'sign', 'responsible', 'role'],
  };

  const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
  const WEEKDAYS = { sun: 0, sunday: 0, mon: 1, monday: 1, tue: 2, tues: 2, tuesday: 2, wed: 3, wednesday: 3, thu: 4, thur: 4, thurs: 4, thursday: 4, fri: 5, friday: 5, sat: 6, saturday: 6 };
  const monthOf = (word) => (word === 'sept' ? 8 : word.length >= 3 ? MONTHS.findIndex((m) => m.indexOf(word) === 0) : -1);
  const numberOf = (word) => { const m = /^(\d{1,2})(st|nd|rd|th)?$/.exec(word || ''); return m ? { n: +m[1], ordinal: !!m[2] } : null; };
  /** A day as text, if there is such a day. */
  function realDay(d) {
    const x = new Date(d + 'T00:00:00Z');
    return !isNaN(x) && x.toISOString().slice(0, 10) === d ? d : null;
  }

  /** The day a question names, or null: "2024-03-11", "mar 21", "21st of March", "the 28th", "on the 5", "wed 27",
   * "yesterday", "Tuesday" (the last one). A bare day of the month is of the month the page is on. "Today" is not a
   * day named: the answer about today has it. */
  function dayIn(q) {
    const words = wordsOf(q), today = facts.today(), year = today.d.slice(0, 4);
    const iso = /\b\d{4}-\d{2}-\d{2}\b/.exec(tidy(q));
    if (iso) return realDay(iso[0]);
    for (let i = 0; i < words.length; i++) {
      const month = monthOf(words[i]);
      if (month < 0) continue;
      const n = numberOf(words[i + 1]) || numberOf(words[i - 1]) || (words[i - 1] === 'of' ? numberOf(words[i - 2]) : null);
      if (n) return realDay(year + '-' + two(month + 1) + '-' + two(n.n));
    }
    for (let i = 0; i < words.length; i++) {
      const n = numberOf(words[i]), before = words[i - 1];
      if (n && (n.ordinal || before === 'the' || before === 'on' || WEEKDAYS[before] !== undefined)) return realDay(today.month + '-' + two(n.n));
    }
    if (words.indexOf('yesterday') >= 0) return date.add(today.d, -1);
    for (let i = 0; i < words.length; i++) {
      if (WEEKDAYS[words[i]] === undefined) continue;
      for (let back = 0; back < 7; back++) { const d = date.add(today.shown.d, -back); if (date.dow(d) === WEEKDAYS[words[i]]) return d; }
    }
    return null;
  }

  /** The month a question names ('2024-02'), or null. "May" counts only where it cannot be the verb. */
  function monthIn(q) {
    const words = wordsOf(q), year = facts.today().d.slice(0, 4);
    const may = /\b(?:in|for|of)\s+may\b|\bmay[’']s\b/i.test(String(q));
    for (let i = 0; i < words.length; i++) {
      const month = monthOf(words[i]);
      if (month >= 0 && (month !== 4 || may)) return year + '-' + two(month + 1);
    }
    return null;
  }

  const sameWord = (a, b2) => a === b2 || a.replace(/s$/, '') === b2.replace(/s$/, '');
  /** The file a question names, or null: { file, whole }. whole: every word of its name is in the question
   * ("is access reviews empty"); else the question is the start of its name and nothing more ("acc", "access"). */
  function fileIn(q) {
    const words = wordsOf(q);
    if (!words.length) return null;
    const files = facts.files();
    let best = null;
    files.forEach(function (f) {
      [f.name, f.id.replace(/_/g, ' ')].forEach(function (name) {
        const parts = wordsOf(name);
        if (parts.every((p) => words.some((w) => sameWord(w, p))) && (!best || parts.length > best.n)) best = { file: f, whole: true, n: parts.length };
      });
    });
    if (best) return best;
    const typed = words.join(' ');
    if (words.length > 2 || typed.length < 3) return null;
    const starts = files.filter((f) => wordsOf(f.name).join(' ').indexOf(typed) === 0);
    const file = starts.find((f) => f.tone === 'bad') || starts.find((f) => f.state !== 'fine' && f.state !== 'fixed') || starts[0];
    return file ? { file: file, whole: false, n: 0 } : null;
  }

  /** A file on the day a question is about: the day it names, else the day of the file that still waits, else the day
   * the page is about. */
  function fileOn(id, q) {
    const named = q ? dayIn(q) : null;
    const waits = facts.waiting().find((w) => w.file === id);
    return facts.file(id, named || (waits ? waits.d : undefined));
  }

  /** The file that arrived with no rows, where a day waits for it or the page's own day has it; null if none did. */
  function emptyFile() {
    const waits = facts.waiting();
    for (let i = 0; i < waits.length; i++) {
      const f = waits[i].file ? facts.file(waits[i].file, waits[i].d) : null;
      if (f && f.rows === 0) return f;
    }
    const empty = facts.files().find((f) => f.rows === 0 && !f.fixed && !f.awaited && f.state === 'held');
    return empty ? facts.file(empty.id) : null;
  }

  /** The person a question names, from those the record knows. */
  function personIn(q) {
    const words = wordsOf(q);
    return State.people().find((p) => wordsOf(p.name).some((part) => part.length > 2 && words.indexOf(part) >= 0)) || null;
  }

  // ------------------------------------------------------------------------------------------ going somewhere ----
  // Another builder's view, panel or sheet is called by its name, and only if it is there at the time of the call.

  const can = { view: (name) => !!App.view(name), sheet: (name) => !!App.sheet(name), panel: (kind) => !!App.panel(kind) };

  /** Close the bar, then do it. */
  function leaveTo(fn) { close(); fn(); }
  function goTo(view, params) {
    if (!can.view(view)) return false;
    leaveTo(() => App.go(view, params || {}));
    return true;
  }
  function panelOf(subject) {
    if (!subject || !can.panel(subject.kind)) return false;
    leaveTo(() => App.openPanel(subject));
    return true;
  }
  function sheetOf(name, params) {
    if (!can.sheet(name)) return false;
    leaveTo(() => { App.openSheet(name, params || {}); });
    return true;
  }
  /** A day opens where its story is told: Overview with the day chosen; the Pipeline if Overview is not there. */
  const openDay = (d) => goTo('overview', { ym: date.month(d), day: d }) || goTo('pipeline', { date: d });

  // =============================================================================================== the bar ====

  const bar = { root: null, box: null, row: null, input: null, ghost: null, count: null, list: null, listView: null, answerView: null, enterWord: null, enterHint: null, tabHint: null,
    items: [], active: -1, mode: 'list', before: null };
  const isOpen = () => !!bar.root;

  function build() {
    bar.input = h('input.ask-input', { type: 'text', 'data-act': 'ask-input', placeholder: 'Search or ask', role: 'combobox', 'aria-label': 'Search or ask',
      'aria-expanded': 'true', 'aria-controls': 'ask-list', 'aria-autocomplete': 'list', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off',
      spellcheck: 'false', enterkeyhint: 'go', oninput: draw });
    bar.ghost = h('span.ask-ghost', { 'aria-hidden': 'true' });
    bar.row = h('div.ask-in', null,
      h('span.ask-in-ico', { 'aria-hidden': 'true' }, ico('search', 18), ico('sparkle', 18)),
      h('div.ask-field', null, bar.ghost, bar.input),
      h('button.ask-esc', { type: 'button', 'data-act': 'ask-close', 'aria-label': 'Close', onclick: close }, h('kbd', null, 'Esc'), ico('x', 20)));
    const scroll = Kit.scroll([], { class: 'ask-list' });       // a soft edge where the list goes on
    bar.list = scroll.view;
    bar.list.id = 'ask-list';
    bar.list.setAttribute('role', 'listbox');
    bar.list.setAttribute('aria-label', 'Results');
    bar.enterWord = h('span', null, 'Open');
    bar.enterHint = h('span.ask-hint', null, Kit.keys('Enter'), bar.enterWord);
    bar.tabHint = h('span.ask-hint', { hidden: true }, Kit.keys('Tab'), 'Complete');
    bar.count = h('div.sr', { role: 'status', 'aria-live': 'polite' });
    bar.listView = h('div.ask-view', null, bar.row, bar.count, h('div.ask-list-frame', null, scroll),
      h('div.ask-foot', { 'aria-hidden': 'true' },
        h('span.ask-hint', null, Kit.keys('Up Down'), 'Move'),
        bar.enterHint,
        bar.tabHint));
    bar.answerView = h('div.ask-view.ask-answer', { hidden: true });
    bar.box = h('div.ask-box', null, bar.listView, bar.answerView);
    const scrim = h('div.k-scrim');
    bar.root = h('div.ask', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Search or ask', 'data-mode': 'list' }, scrim, bar.box);

    scrim.addEventListener('click', close);
    // The pointer chooses the row it is over, and only when it moves: a list that scrolls under a still pointer keeps
    // the row the keys are on.
    bar.list.addEventListener('pointermove', function (e) { const row = e.target.closest('[data-i]'); if (row) setActive(+row.dataset.i, 'pointer'); });
    bar.list.addEventListener('mousedown', function (e) { if (e.target.closest('[data-i]')) e.preventDefault(); });      // the input keeps the focus
    bar.list.addEventListener('click', function (e) {
      const row = e.target.closest('[data-i]');
      if (!row) return;
      setActive(+row.dataset.i, 'pointer');
      openItem(bar.items[+row.dataset.i]);
    });
    bar.root.addEventListener('keydown', function (e) { onKey(e); e.stopPropagation(); });
    ['keyup', 'click', 'select', 'scroll'].forEach((type) => bar.input.addEventListener(type, drawGhost));
    // A wheel over the scrim must not scroll the page under it.
    bar.root.addEventListener('wheel', function (e) { if (!bar.box.contains(e.target)) e.preventDefault(); }, { passive: false });
  }

  function open(text) {
    if (isOpen()) {
      if (typeof text === 'string') { if (bar.mode === 'answer') backToList(); bar.input.value = text; draw(); }
      bar.input.focus({ preventScroll: true });
      return;
    }
    Kit.dismiss();
    bar.before = doc.activeElement;
    bar.mode = 'list';
    bar.more = null;
    build();
    doc.body.appendChild(bar.root);
    Kit.enter(bar.box);
    bar.input.value = typeof text === 'string' ? text : '';
    draw();
    bar.input.focus({ preventScroll: true });
    doc.addEventListener('keydown', strayKey, true);
  }

  function close() {
    if (!isOpen()) return;
    const root = bar.root, back = bar.before;
    doc.removeEventListener('keydown', strayKey, true);
    bar.root = bar.box = bar.input = bar.list = null;
    bar.items = [];
    bar.active = -1;
    bar.before = null;
    peeks.clear();
    Kit.dismiss();
    Kit.leave(root);
    if (back && back !== doc.body && back.isConnected && typeof back.focus === 'function') back.focus({ preventScroll: true });
  }

  const toggle = () => { if (isOpen()) close(); else open(); };

  // ------------------------------------------------------------------------------------------------ the keys ----

  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

  /** A key pressed while the focus is somewhere the bar is not (the page under it, after a press on plain text):
   * the bar still hears it, and nothing under the bar does. What the kit floats keeps its own keys. */
  function strayKey(e) {
    if (!isOpen() || bar.root.contains(e.target)) return;
    if (e.target && e.target.closest && e.target.closest('.k-pop, .k-tip')) return;
    onKey(e);
    e.stopPropagation();
  }

  function onKey(e) {
    if (e.isComposing) return;
    const key = e.key;
    if ((e.ctrlKey || e.metaKey) && String(key).toLowerCase() === 'k') { e.preventDefault(); close(); return; }
    if (bar.mode === 'answer') return answerKey(e);
    if (key === 'ArrowDown' || key === 'ArrowUp') { e.preventDefault(); move(key === 'ArrowDown' ? 1 : -1); }
    else if (key === 'Enter') { e.preventDefault(); openItem(bar.items[bar.active]); }
    else if (key === 'Tab') { e.preventDefault(); if (!e.shiftKey) complete(); }
    else if (key === 'Escape') {
      e.preventDefault();
      if (bar.input.value) { bar.input.value = ''; draw(); } else close();
    } else if (doc.activeElement !== bar.input && key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) bar.input.focus({ preventScroll: true });
  }

  function answerKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); backToList(); return; }
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {      // a key shown inside an action's button presses it
      const keyed = Array.prototype.find.call(bar.answerView.querySelectorAll('[data-act="ask-action"]:not([disabled])'), (x) => { const k = x.querySelector('kbd'); return !!k && k.textContent.toLowerCase() === e.key.toLowerCase(); });
      if (keyed) { e.preventDefault(); keyed.click(); }
      return;
    }
    if (e.key !== 'Tab') return;
    const stops = Array.prototype.filter.call(bar.answerView.querySelectorAll(FOCUSABLE), (x) => x.getClientRects().length > 0);
    if (!stops.length) { e.preventDefault(); return; }
    const first = stops[0], last = stops[stops.length - 1], here = doc.activeElement, inside = bar.answerView.contains(here) && here !== bar.answerView.firstChild;
    if (e.shiftKey && (!inside || here === first || stops.indexOf(here) < 0)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (here === last || !bar.answerView.contains(here))) { e.preventDefault(); first.focus(); }
  }

  function move(by) {
    const n = bar.items.length;
    if (!n) return;
    setActive(bar.active < 0 ? (by > 0 ? 0 : n - 1) : (bar.active + by + n) % n, 'keys');
  }

  /** Tab: the question of the row the keys are on (else of the first row that asks one) goes into the input. */
  function complete() {
    const on = bar.items[bar.active];
    const item = on && on.complete ? on : bar.items.find((x) => x.complete);
    if (!item || bar.input.value === item.complete) return;
    bar.input.value = item.complete;
    draw();
  }

  /** The rest of a question, shown ahead of the caret while what is typed begins it: Tab takes it. */
  function drawGhost() {
    if (!isOpen()) return;
    const input = bar.input, value = input.value, on = bar.items[bar.active];
    const fits = !!value && !!on && !!on.complete && on.complete.length > value.length && on.complete.toLowerCase().indexOf(value.toLowerCase()) === 0
      && input.selectionStart === value.length && input.selectionEnd === value.length && input.scrollWidth <= input.clientWidth;
    App.put(bar.ghost, fits ? [h('i', null, value), on.complete.slice(value.length)] : null);
  }

  function setActive(i, how) {
    if (i === bar.active && how === 'pointer') return;
    const was = bar.items[bar.active], now = bar.items[i];
    if (was && was.el) was.el.setAttribute('aria-selected', 'false');
    bar.active = now ? i : -1;
    if (now) {
      now.el.setAttribute('aria-selected', 'true');
      bar.input.setAttribute('aria-activedescendant', now.el.id);
      if (how === 'keys') reveal(i);
    } else bar.input.removeAttribute('aria-activedescendant');
    bar.enterWord.textContent = now ? now.enter : 'Open';
    bar.enterHint.hidden = !now;
    bar.tabHint.hidden = !(now && now.complete && now.complete !== bar.input.value);
    drawGhost();
  }

  /** Scroll the list so that the row is in view: its group's head with the first, the list's foot with the last. */
  function reveal(i) {
    const list = bar.list, el = bar.items[i].el;
    if (i === 0) list.scrollTop = 0;
    else if (i === bar.items.length - 1) list.scrollTop = list.scrollHeight;
    else el.scrollIntoView({ block: 'nearest' });
  }

  function openItem(item) { if (item && typeof item.open === 'function') item.open(); }

  // ------------------------------------------------------------------------------------------------ the list ----

  /** Draw the list for what is typed. */
  function draw() {
    if (!isOpen()) return;
    const text = bar.input.value.trim();
    const groups = text ? typedGroups(text) : emptyGroups();
    const hits = wordsOf(text).filter((w) => w.length > 1 || /\d/.test(w)).sort((a, b2) => b2.length - a.length);
    bar.items = [];
    bar.active = -1;
    const kids = groups.filter((g) => g.rows.length).map((g) => groupEl(g, hits));
    const none = text && !kids.length;
    if (none) kids.push(noneEl(text));
    App.put(bar.list, kids);
    bar.list.scrollTop = 0;
    setActive(bar.items.length && !none ? 0 : -1);
    const first = bar.items[0];
    flag(bar.row, 'data-asking', !!text && !none && !!first && (first.kind === 'answer' || first.kind === 'question'));
    bar.count.textContent = none ? 'Nothing matches' : fmt.plural(bar.items.length, 'row');
  }

  function groupEl(g, hits) {
    const id = 'ask-g-' + g.id;
    return h('div.ask-group', { role: 'group', 'aria-labelledby': id },
      h('div.ask-group-head', { id: id }, h('span', null, g.label), g.total > g.rows.length ? h('span.ask-group-more', null, g.rows.length + ' of ' + fmt.n(g.total)) : null),
      g.rows.map((item) => rowEl(item, hits)));
  }

  /** The matched letters, in a heavier weight. */
  function lit(text, hits) {
    text = String(text);
    if (!hits.length) return text;
    const low = text.toLowerCase(), out = [];
    let at = 0;
    while (at < text.length) {
      let next = -1, len = 0;
      hits.forEach(function (w) { const i = low.indexOf(w, at); if (i >= 0 && (next < 0 || i < next)) { next = i; len = w.length; } });
      if (next < 0) break;
      if (next > at) out.push(text.slice(at, next));
      out.push(h('b.ask-hit', null, text.slice(next, next + len)));
      at = next + len;
    }
    if (at < text.length) out.push(text.slice(at));
    return out;
  }

  function rowEl(item, hits) {
    const i = bar.items.push(item) - 1;
    const asks = item.kind === 'answer' || item.kind === 'question';
    const end = typeof item.end === 'function' ? item.end() : item.end;
    item.el = h('div.ask-row', { id: 'ask-row-' + i, role: 'option', 'aria-selected': 'false', 'data-i': i, 'aria-label': item.full && item.full !== item.title ? item.full + (item.sub ? ', ' + item.sub : '') : null,
      'data-act': asks ? 'ask-question' : 'ask-row', 'data-answer': asks ? item.id : null, 'data-kind': asks ? null : item.kind, 'data-id': asks ? null : item.id },
      h('span.ask-row-ico', { 'data-tone': item.tone || null }, item.mark || ico(item.icon)),
      h('span.ask-row-text', null, h('span.ask-row-title', null, lit(item.title, hits)), item.sub ? h('span.ask-row-sub', { class: item.subMono ? 'mono' : null }, lit(item.sub, hits)) : null),
      end ? h('span.ask-row-end', null, end) : null);
    return item.el;
  }

  /** Nothing found: one line, and two things to try (a row each, for the keys and the pointer alike). */
  function noneEl(text) {
    const looked = State.needed().find((d) => d.file);
    const file = emptyFile() || (looked ? { name: looked.name } : facts.files()[0]), asks = questions()[0];
    const tries = [file && { kind: 'suggest', id: 'file', title: file.name }, asks && { kind: 'suggest', id: 'question', title: asks.title }].filter(Boolean);
    tries.forEach(function (item) {
      const i = bar.items.push(item) - 1;
      item.enter = 'Try';
      item.open = function () { bar.input.value = item.title; draw(); bar.input.focus({ preventScroll: true }); };
      item.el = h('span.ask-try', { id: 'ask-row-' + i, role: 'option', 'aria-selected': 'false', 'data-i': i, 'data-act': 'ask-row', 'data-kind': 'suggest', 'data-id': item.id }, item.title);
    });
    return h('div.ask-none', { role: 'status' },
      h('span.ask-none-ico', null, Kit.tile('search', { size: 'lg' })),
      h('p.ask-none-said', null, 'Nothing matches ', h('b', null, '“' + text + '”')),
      tries.length ? h('p.ask-none-try', null, 'Try ', tries[0].el, tries[1] ? [' or ', tries[1].el] : null) : null);
  }

  // ----------------------------------------------------------------------------------- the list, nothing typed ----

  function emptyGroups() {
    const commands = App.commands().filter(notMine);
    const views = commands.filter((c) => viewOf(c) && viewOf(c) !== 'new');
    const acts = commands.filter((c) => !viewOf(c)).sort((a, b2) => (b2.id === 'decide') - (a.id === 'decide'));      // what waits comes first
    return [
      { id: 'ask', label: 'Ask', rows: questions() },
      { id: 'go', label: 'Go to', rows: views.map(commandRow) },
      { id: 'do', label: 'Do', rows: acts.map(commandRow) },
    ];
  }

  /** What is worth asking now, five at most: this scenario's own questions first (State marks them here), then the
   * one about today, then the other questions that have an answer as things stand. */
  function questions() {
    const all = State.questions(), rows = [];
    const add = function (text, must) {
      const found = App.ask(text)[0], def = found ? ANSWERS[found.id] : null;
      if (!def || rows.some((r) => r.id === found.id) || (!must && def.ready && !def.ready())) return;
      rows.push(questionRow(text, found.id));
    };
    all.filter((q) => q.here).forEach((q) => add(q.text, true));
    add(todayQuestion(), true);
    all.filter((q) => !q.here).forEach((q) => add(q.text, false));
    return rows.slice(0, 5);
  }

  function todayQuestion() {
    const v = facts.verdict();
    return !v.paused ? 'Is anything wrong today?' : v.day.isToday ? 'Why is today paused?' : 'What is waiting?';
  }

  function questionRow(text, id) {
    const def = ANSWERS[id];
    return { kind: 'question', id: id, title: text, icon: 'sparkle', enter: 'Answer', complete: text,
      end: def.peek ? () => peekOf(def, text) : null, open: () => showAnswer(id, text, text) };
  }

  // -------------------------------------------------------------------------------------- the list, typed into ----

  const KINDS = [
    { id: 'files', label: 'Files', kinds: ['file'] }, { id: 'outputs', label: 'Outputs', kinds: ['output'] },
    { id: 'days', label: 'Days', kinds: ['day'] }, { id: 'flows', label: 'Flows', kinds: ['flow'] },
    { id: 'people', label: 'People', kinds: ['person'] }, { id: 'rules', label: 'Rules', kinds: ['rule'] },
    { id: 'changes', label: 'Changes', kinds: ['change', 'event'] },
  ];
  const MOST = 5;                // rows a group shows: the list is never a wall
  const RULES = 2;               // rules a search shows before "N more rules"

  /** "5 more rules": opened, the rules group shows them all, the row the keys were on now the first of them. */
  function moreRow(n, text) {
    return { kind: 'more', id: 'rules', title: fmt.plural(n, 'more rule'), icon: 'chevron-down', enter: 'Show',
      open: function () {
        bar.more = text;
        const at = bar.active, top = bar.list.scrollTop;
        draw();
        bar.list.scrollTop = top;
        setActive(at, 'keys');
      } };
  }

  function typedGroups(text) {
    const groups = [{ id: 'answers', label: 'Answers', rows: answerRows(text) }];
    const found = State.search(text, 400);
    const hits = wordsOf(text);
    KINDS.forEach(function (k) {
      let rows = found.filter((r) => k.kinds.indexOf(r.kind) >= 0).map((r) => ({ r: r, why: whyOf(r, hits) })).filter((x) => x.why !== false);
      if (k.id === 'rules') {
        // Rules read long ("Covers the apps where…"): two, then one row that shows the rest where they stand.
        rows = bandsFirst(rows);
        const open = bar.more === text || rows.length <= RULES + 1;
        const shown = rows.slice(0, open ? rows.length : RULES).map((x) => resultRow(x.r, x.why));
        if (!open) shown.push(moreRow(rows.length - RULES, text));
        groups.push({ id: k.id, label: k.label, rows: shown });
        return;
      }
      groups.push({ id: k.id, label: k.label, total: rows.length, rows: rows.slice(0, MOST).map((x) => resultRow(x.r, x.why)) });
    });
    const commands = App.commands(text).filter(notMine).filter((c, i, list) => !(c.id === 'go.new' && list.some((x) => x.id === 'new')));
    groups.push({ id: 'commands', label: 'Commands', total: commands.length, rows: commands.slice(0, MOST).map(commandRow) });
    // A short list leaves the bar empty: the questions on offer that it does not hold yet follow it, a few.
    const shown = groups.reduce((n, g) => n + g.rows.length, 0), asked = groups[0].rows.map((r) => r.id);
    if (shown && shown < 4) groups.push({ id: 'also', label: 'Also ask', rows: questions().filter((r) => asked.indexOf(r.id) < 0).slice(0, 4 - Math.min(shown, 2)) });
    return groups;
  }

  /** The answers to what is typed, the best first. One that fits far less well than the best is left out. */
  function answerRows(text) {
    const asked = App.ask(text), best = asked.length ? asked[0].score : 0;
    const begun = wordsOf(text).join(' ');
    // A question on offer that the typed words begin ("why is" for "Why is today paused?") comes first.
    const rows = begun.length >= 2 ? questions().filter((r) => wordsOf(r.title).join(' ').indexOf(begun) === 0) : [];
    asked.filter((a) => ANSWERS[a.id] && a.score >= Math.max(0.3, best * 0.45)).forEach(function (a) {
      const def = ANSWERS[a.id];
      if (rows.length >= MOST || rows.some((r) => r.id === a.id)) return;
      rows.push({ kind: 'answer', id: a.id, title: a.title, icon: 'sparkle', enter: 'Answer', complete: a.title,
        end: def.peek ? () => peekOf(def, text) : null, open: () => showAnswer(a.id, text, a.title) });
    });
    if (rows.length) return rows;
    State.questions(text).forEach(function (q) {            // nothing fits: a question State knows that the words may mean
      const found = App.ask(q.text)[0], def = found ? ANSWERS[found.id] : null;
      if (def && rows.length < MOST && !rows.some((r) => r.id === found.id) && !(def.ready && !def.ready())) rows.push(questionRow(q.text, found.id));
    });
    return rows;
  }

  /** The small picture at the end of an answer's row: what it will say, before it is asked. */
  function peekOf(def, question) {
    let made = null;
    try { made = def.peek(question); } catch (e) { made = null; }
    if (!made) return null;
    if (!peeks.has(made.key)) peeks.set(made.key, made.make());
    return peeks.get(made.key);
  }

  const KIND_ICON = { file: 's-file', output: 's-output', day: 'calendar', flow: 's-flow', person: 'user', rule: 'ruler', change: 'pencil', event: 'flag' };
  const KIND_WORD = { file: 'File', output: 'Output', flow: 'Flow', rule: 'Rule' };

  function resultRow(r, why) {
    return { kind: r.kind, id: r.id, title: cut(r.title, 76), full: r.title, sub: cut(why ? why.text : subOf(r), 72), subMono: !!(why && why.mono), icon: KIND_ICON[r.kind] || 'circle', enter: 'Open',
      end: () => endOf(r), open: () => openResult(r) };
  }

  /** A long name cut at a word, with an ellipsis: a row is one line, and what it cannot show is not on the page. */
  function cut(text, most) {
    text = String(text || '');
    if (text.length <= most) return text;
    const head = text.slice(0, most);
    return head.slice(0, Math.max(head.lastIndexOf(' '), most - 16)).replace(/[\s,;:]+$/, '') + '…';
  }

  /** What State.search also looks in and a row does not show: a thing's id, what it is about, a change's reason.
   * prose marks running text: a few letters found in a sentence say little. */
  function hiddenOf(r) {
    if (r.kind === 'file') { const f = facts.files().find((x) => x.id === r.id); return f ? [{ text: f.id, mono: true }, { text: f.controlName }, { text: f.about, prose: true }] : []; }
    if (r.kind === 'output') { const o = facts.outputs().list.find((x) => x.id === r.id); return [{ text: r.id, mono: true }, { text: o && o.about, prose: true }]; }
    if (r.kind === 'flow') { const f = State.flows().find((x) => (x.id || 'top') === r.id); return [{ text: f && f.about, prose: true }]; }
    if (r.kind === 'change') { const c = State.change(r.id); return c ? [{ text: c.why, prose: true }].concat((c.what || []).map((t) => ({ text: t, prose: true }))) : []; }
    if (r.kind === 'event') { const e = State.events().find((x) => x.id === r.id); return [{ text: e && e.note, prose: true }]; }
    return [];
  }

  /**
   * Why a result matches, where its row would not show it. Null: the typed words are in its name or its quiet line.
   * { text, mono }: the place they were found in, to show as its quiet line ("logging_coverage" for "cov").
   * False: the row is left out. A word counts where it begins a word of the thing's id or its control's name, or,
   * from four letters, a word of its running text: "cov" inside "recovery" and "wh" in "whether" say nothing.
   */
  function whyOf(r, hits) {
    const shown = (r.title + ' ' + subOf(r)).toLowerCase();
    const missing = hits.filter((w) => shown.indexOf(w) < 0);
    if (!missing.length) return null;
    const hidden = hiddenOf(r).filter((x) => x.text);
    if (!hidden.length) return null;
    let first = null, lost = false;
    missing.forEach(function (w) {
      const starts = new RegExp('(^|[^a-z0-9])' + w.replace(/[^a-z0-9]/g, ''), 'i');
      const at = hidden.find((x) => starts.test(x.text) && (!x.prose || w.length >= 4));
      if (at) first = first || { text: snippet(at.text, w), mono: !!at.mono };
      else if (hidden.some((x) => x.text.toLowerCase().indexOf(w) >= 0)) lost = true;
    });
    return lost ? false : first;
  }

  /** A long text cut to the stretch around a word. */
  function snippet(text, word) {
    const ROOM = 64;
    if (text.length <= ROOM) return text;
    const at = Math.max(0, text.toLowerCase().indexOf(word));
    let from = Math.max(0, at - 20);
    if (from > 0) { const space = text.indexOf(' ', from); from = space >= 0 && space < at ? space + 1 : from; }
    const cut = text.slice(from, from + ROOM);
    return (from > 0 ? '…' : '') + (from + ROOM < text.length ? cut.replace(/\s+\S*$/, '') + '…' : cut);
  }

  /** A result's quiet line. The group's head already says its kind, and a day's mark its state: neither is said twice. */
  function subOf(r) {
    const parts = String(r.sub || '').split(' · ');
    if (r.kind === 'day') return markOf(r) && parts.length > 1 ? parts.slice(1).join(' · ') : r.sub;
    if (KIND_WORD[r.kind] && parts[0] === KIND_WORD[r.kind]) return parts.slice(1).join(' · ');
    if (r.kind === 'change') return String(r.sub || '').replace(/^Change /, '');
    return r.sub;
  }

  /** A result's state, as the kit draws one. Rose only where State says it waits now; a normal thing takes no mark. */
  function markOf(r) {
    const m = r.mark;
    if (!m || !m.word || m.state === 'fine' || m.state === 'normal') return null;
    return Kit.state(m.state, { thing: r.kind !== 'day', word: m.word, size: 'sm', now: m.tone === 'bad' });
  }

  function endOf(r) {
    const mark = markOf(r);
    if (r.kind === 'file') {
      const file = facts.strips().find((f) => f.id === r.id);
      return [file && file.strip ? h('span.ask-row-strip', null, Charts.strip(file.strip, { height: 14, today: false })) : null, mark];
    }
    if (r.kind === 'day') {
      const day = facts.month(date.month(r.id)).days.find((x) => x.d === r.id);
      return [day && day.ticks.length ? h('span.ask-row-ticks', null, Charts.ticks(day.ticks)) : null, mark];
    }
    if (r.kind === 'flow') {
      const flow = facts.flowStrips().find((f) => (f.id || 'top') === r.id);
      return [flow && flow.strip ? h('span.ask-row-strip', null, Charts.strip(flow.strip, { height: 14, today: false })) : null, flow && flow.state !== 'fine' ? Kit.state.thing(flow, { size: 'sm', now: flow.tone === 'bad' }) : null];
    }
    if (r.kind === 'output') {              // an output says so where it waits or was kept back
      const out = facts.outputs().list.find((o) => o.id === r.id);
      return out && out.state !== 'published' ? Kit.state.thing(out, { size: 'sm', now: out.tone === 'bad' }) : null;
    }
    if (r.kind === 'rule') {
      const rule = ruleOf(r);
      return rule && rule.coming ? h('span', null, 'changes ' + fmt.day(rule.coming.from)) : null;
    }
    if (r.kind === 'person') { const p = State.people().find((x) => x.id === r.id); return p && p.acting ? h('span', null, 'Acting now') : null; }
    return mark;
  }

  /** A rule as its file has it (its kind, its numbers, a change that is coming). */
  function ruleOf(r) {
    const file = r.subject ? facts.file(r.subject.id) : null;
    return file ? file.rules.find((x) => x.id === r.id) || null : null;
  }
  /** The rules a person can change come first: a band has a limit to move. */
  function bandsFirst(rows) {
    const band = (x) => { const rule = ruleOf(x.r); return rule && rule.kind === 'band' ? 0 : 1; };
    return rows.map((x, i) => ({ x: x, i: i, k: band(x) })).sort((a, b2) => a.k - b2.k || a.i - b2.i).map((y) => y.x);
  }

  function openResult(r) {
    if (r.kind === 'day') return openDay(r.id);
    if (r.kind === 'person') return goTo('access');
    if (r.kind === 'event' && r.subject && r.subject.kind === 'day') return openDay(r.subject.id);
    if (r.kind === 'change' || r.kind === 'event') return goTo('audit', { side: 'changes', entry: r.kind + '/' + r.id });
    if (r.kind === 'rule') {
      const rule = ruleOf(r);
      if (rule && rule.kind === 'band' && sheetOf('rule', { file: r.subject.id, rule: r.id })) return true;
      return panelOf(Object.assign({}, r.subject, { tab: 'checks' }));
    }
    return panelOf(r.subject);
  }

  // ---------------------------------------------------------------------------------------------- the commands ----

  const notMine = (c) => c.id !== 'ask' && c.id !== 'ask.slash';
  const viewOf = (c) => (c.id.indexOf('go.') === 0 ? c.id.slice(3) : null);
  const COMMAND_ICON = { new: 'plus', decide: 's-paused', shortcuts: 'command' };
  const isDark = () => getComputedStyle(doc.documentElement).colorScheme === 'dark';

  /** What waits in a view, said at the end of its row: the days that wait in the Pipeline, the outputs kept back in Outputs. */
  function viewEnd(view) {
    const waits = facts.waiting(), v = facts.verdict();
    if (view === 'pipeline' && waits.length) return Kit.state('waiting', { size: 'sm', word: fmt.n(waits.length) });
    if (view === 'outputs' && v.waits) return Kit.state('waiting', { thing: true, size: 'sm', word: fmt.n(v.waits.n) });
    return null;
  }

  function commandRow(c) {
    const view = viewOf(c), known = view && window.Shell && window.Shell.views ? window.Shell.views.find((v) => v.name === view) : null;
    const icon = view ? (known && known.icon) || 'arrow-right' : c.id === 'theme' ? (isDark() ? 'sun' : 'moon') : COMMAND_ICON[c.id] || 'corner-down-right';
    return { kind: view ? 'view' : 'command', id: view || c.id, title: c.title, sub: c.hint && !(view && bar.input && !bar.input.value.trim()) ? c.hint : null,
      icon: icon, tone: c.id === 'decide' ? 'bad' : null, enter: view ? 'Go' : 'Run', end: c.keys ? () => Kit.keys(c.keys) : view ? () => viewEnd(view) : null,
      open: function () { if (view && !can.view(view)) return; leaveTo(() => App.run(c.id)); } };
  }

  // ============================================================================================ the answer view ====

  /** The bar grows into an answer: one thing becomes another. `question` is what the answer is asked; `title` what
   * the row said. */
  function showAnswer(id, question, title) {
    const found = App.ask(question).find((a) => a.id === id);
    if (!found || !isOpen()) return;
    const body = h('div.ask-answer-body');
    const phone = !window.matchMedia('(min-width: 720px)').matches;
    const scroll = h('div.ask-answer-scroll', { tabindex: '-1' },
      h('h2.ask-q', null, ico('sparkle', 18), h('span', null, title)), body);
    Kit.flip(bar.box, function () {
      bar.mode = 'answer';
      bar.root.setAttribute('data-mode', 'answer');
      bar.listView.hidden = true;
      App.put(bar.answerView,
        h('div.ask-answer-bar', null,
          Kit.back('Results', { act: 'ask-back', onClick: backToList, keys: phone ? false : 'Esc' }),
          h('span.spacer'),
          Kit.button('Close', { kind: 'ghost', icon: 'x', iconOnly: true, act: 'ask-close', onClick: close })),
        scroll);
      bar.answerView.hidden = false;
      try { found.render(body); } catch (e) { App.put(body, Kit.error({ title: 'This answer could not be drawn', text: String((e && e.message) || e) })); App.emit('error', { where: 'answer ' + id, error: e }); }
    });
    Kit.enter(scroll);
    scroll.focus({ preventScroll: true });
  }

  function backToList() {
    if (!isOpen() || bar.mode !== 'answer') return;
    Kit.dismiss();
    Kit.flip(bar.box, function () {
      bar.mode = 'list';
      bar.root.setAttribute('data-mode', 'list');
      bar.answerView.hidden = true;
      App.put(bar.answerView);
      bar.listView.hidden = false;
    });
    bar.input.focus({ preventScroll: true });
  }

  // ------------------------------------------------------------------------------------- an answer's own parts ----

  /** The lead: the first word large, the rest beside it in a quieter tone ("No. Nobody failed."). */
  const lead = (word, rest) => h('p.ask-lead', { 'data-line': word.length > 16 ? '' : null }, h('b', null, tie(word)), rest ? [' ', h('span', null, tie(rest))] : null);
  /** A figure with its unit and what it is: 93.8 of 100 · Posture score. */
  const figure = (value, unit, label, change, large) => h('div.ask-fig', null,
    label ? h('span.t-label', null, label) : null,
    h('div.ask-fig-row', null, h(large ? 'b.t-fig' : 'b.t-fig.t-fig-24', null, value), unit ? h('span.ask-fig-unit', null, unit) : null, change ? h('span.ask-fig-change', null, change) : null));
  const label = (text, mark) => h('div.ask-a-label', null, h('span.t-label', null, text), mark || null);
  /** A line of small facts, a dot between them; a fact may be an element (a state, what waits). */
  const meta = (items) => h('p.ask-a-meta', null, [].concat(items).filter(real).map((x) => h('span', null, x)));
  const illustrationOf = (part) => (part && part.illustration ? Kit.illustration(part.why) : null);

  /** A button at an answer's foot: it closes the bar and goes. `run` returns false where there is nowhere to go yet. */
  function actionButton(a) {
    const el = Kit.button(a.label, { kind: a.primary ? 'primary' : 'line', keys: a.keys, iconEnd: a.primary ? null : 'arrow-right', act: 'ask-action', disabled: a.can === false, onClick: a.run });
    el.setAttribute('data-action', a.id);
    return el;
  }

  /**
   * Copy as image. An answer that is the status page's or a brief's own (image.what) hands over to the share sheet,
   * where there is one: it shows the picture and copies it. An answer with a drawing of its own (image.own), and
   * any answer while there is no share sheet, is copied as a picture here: its question, its drawing, its sentence.
   * Where the browser will not copy a picture, the words are copied, and the button says so.
   */
  function imageButton(a, host) {
    const el = Kit.button('Copy as image', { kind: 'ghost', icon: 'image', act: 'ask-copy-image', class: 'k-copy', onClick: function () {
      if (a.image.what && sheetOf('share', Object.assign({ title: a.title || null, text: textOf(a) }, a.image))) return;
      const say = function (words, done) {
        el.querySelector(':scope > span').textContent = words;
        el.replaceChild(ico(done ? 'check' : 'image'), el.querySelector(':scope > .ico'));
        flag(el, 'data-copied', done);
      };
      const after = function (words) { say(words, true); setTimeout(() => say('Copy as image', false), 1600); };
      copyPicture(a, host).then(() => after('Copied'), function () { Kit.copy(textOf(a)).click(); after('Copied as text'); });
    } });
    el.setAttribute('aria-live', 'polite');
    return el;
  }

  // ---- an answer as a picture: no stylesheet travels with a picture, so each mark carries its own paint ----

  const PICTURE_FONT = 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
  const PAINT = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'opacity',
    'font-size', 'font-weight', 'letter-spacing', 'font-variant-numeric', 'text-anchor', 'dominant-baseline', 'paint-order', 'stop-color', 'stop-opacity',
    'shape-rendering', 'visibility', 'display'];
  const SVG = 'http://www.w3.org/2000/svg';

  /** A drawing's SVG as it stands on the page, every mark with its paint written on it. */
  function frozen(svg) {
    const copy = svg.cloneNode(true), from = svg.querySelectorAll('*'), to = copy.querySelectorAll('*');
    for (let i = 0; i < from.length; i++) {
      const cs = getComputedStyle(from[i]);
      to[i].setAttribute('style', PAINT.map((p) => p + ':' + cs.getPropertyValue(p)).join(';') + (from[i].tagName === 'text' || from[i].tagName === 'tspan' ? ';font-family:' + PICTURE_FONT : ''));
      to[i].removeAttribute('class');
    }
    return copy;
  }

  /** Words broken into lines no wider than `width`, as the picture's font sets them. */
  function linesOf(text, font, width) {
    const pen = doc.createElement('canvas').getContext('2d'), lines = [];
    pen.font = font;
    let line = '';
    String(text).split(/\s+/).forEach(function (word) {
      const next = line ? line + ' ' + word : word;
      if (line && pen.measureText(next).width > width) { lines.push(line); line = word; } else line = next;
    });
    if (line) lines.push(line);
    return lines;
  }

  /** The answer as one SVG: the question, the drawing, the first sentence, and whose numbers these are. */
  function pictureOf(a, host) {
    const chart = host.querySelector('.ask-a-pic svg.ch-svg');
    if (!chart) return null;
    const cs = getComputedStyle(host), v = (name) => cs.getPropertyValue(name).trim();
    const PAD = 24, w = +chart.getAttribute('width'), hgt = +chart.getAttribute('height'), W = w + PAD * 2;
    const svg = doc.createElementNS(SVG, 'svg');
    const add = (tag, attrs, text) => { const el = doc.createElementNS(SVG, tag); Object.keys(attrs).forEach((k) => el.setAttribute(k, attrs[k])); if (text) el.textContent = text; svg.appendChild(el); return el; };
    const write = (text, y, size, weight, fill) => add('text', { x: PAD, y: y, 'font-family': PICTURE_FONT, 'font-size': size, 'font-weight': weight, fill: fill }, text);
    let y = PAD;
    const ground = add('rect', { x: 0, y: 0, width: W, fill: v('--float-bg') });
    linesOf(a.title || '', '600 17px ' + PICTURE_FONT, w).forEach(function (line) { y += 20; write(line, y, 17, 600, v('--ink')); });
    y += 16;
    const drawing = frozen(chart);
    drawing.setAttribute('x', PAD);
    drawing.setAttribute('y', y);
    svg.appendChild(drawing);
    y += hgt + 12;
    linesOf(textOf(a).split('\n')[0], '400 13px ' + PICTURE_FONT, w).forEach(function (line) { y += 18; write(line, y, 13, 400, v('--ink-2')); });
    y += 26;
    write(State.flows()[0].name + ' · as known ' + facts.today().clock, y, 11, 400, v('--muted'));
    const H = y + PAD - 6;
    ground.setAttribute('height', H);
    svg.setAttribute('xmlns', SVG);
    svg.setAttribute('width', W);
    svg.setAttribute('height', H);
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    return svg;
  }

  /** An SVG as a PNG, at twice its size. */
  function toPng(svg) {
    return new Promise(function (resolve, reject) {
      const SCALE = 2, w = +svg.getAttribute('width'), hgt = +svg.getAttribute('height'), img = new Image();
      img.onload = function () {
        const canvas = doc.createElement('canvas');
        canvas.width = Math.round(w * SCALE);
        canvas.height = Math.round(hgt * SCALE);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('The picture could not be made'))), 'image/png');
      };
      img.onerror = () => reject(new Error('The picture could not be drawn'));
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
    });
  }

  /** Put the answer on the clipboard as a picture. The blob is handed over as a promise, so the press still counts as one. */
  function copyPicture(a, host) {
    const svg = pictureOf(a, host);
    if (!svg || !navigator.clipboard || !window.ClipboardItem) return Promise.reject(new Error('No picture can be copied here'));
    return navigator.clipboard.write([new window.ClipboardItem({ 'image/png': toPng(svg) })]);
  }

  const textOf = (a) => String(typeof a.text === 'function' ? a.text() : a.text || '');

  /**
   * Draw an answer into el. a: { id, lead, picture, said, more, actions, text, copyLabel, image }.
   * lead and picture come first; said is its sentences (elements, or text); more the facts behind them; actions go
   * to its foot ({ id, label, run, primary, keys, can }); text is what Copy copies; image says how it is copied as a
   * picture: { what: 'status' | 'brief', ym | date } through the share sheet, { own: true } as its own drawing.
   */
  function frame(el, a) {
    const actions = (a.actions || []).filter(Boolean);
    App.put(el, h('div.ask-a', { 'data-answer': a.id },
      a.lead ? h('div.ask-a-lead', null, a.lead) : null,
      a.picture ? h('div.ask-a-pic', null, a.picture) : null,
      a.said ? h('div.ask-a-said', null, [].concat(a.said).filter(real).map((s) => (typeof s === 'string' ? h('p', null, tie(s)) : s))) : null,
      a.more || null,
      actions.length || a.text || a.image ? h('div.ask-a-foot', null,
        actions.map(actionButton),
        h('span.spacer'),
        a.text ? Kit.copy(() => textOf(a), { label: a.copyLabel || 'Copy as text', act: 'ask-copy' }) : null,
        a.image ? imageButton(a, el) : null) : null));
    return el;
  }

  // ================================================================================================ the answers ====

  const ANSWERS = {};
  /** Register an answer with core.js, and keep what the bar alone uses: peek (its row's small picture) and ready
   * (whether it has something to say as things stand, for the questions on offer). */
  function answer(def) { ANSWERS[def.id] = def; App.answer({ id: def.id, title: def.title, match: def.match, render: def.render }); }

  // ---- 1 · quote: "Can I quote March's number?" ----

  answer({
    id: 'quote',
    title: (q) => 'Can I quote ' + fmt.monthName(monthIn(q) || facts.today().month) + '’s number?',
    match(q) {
      const w = wordsOf(q), says = has(w, STEMS.quote), number = has(w, STEMS.number);
      if (!says && !number) return 0;
      return Math.min(1, says * 0.55 + number * 0.3 + (has(w, STEMS.leaders) || monthIn(q) ? 0.15 : 0) + (number && has(w, STEMS.current) ? 0.25 : 0));
    },
    peek(q) {
      const ym = monthIn(q) || facts.today().month, quote = facts.status(ym).quote;
      return !quote || quote.value === null ? null : { key: 'quote:' + ym, make: () => h('span.ask-peek', null, h('b', null, fmt.n1(quote.value)), h('span.ask-peek-more', null, 'of 100')) };
    },
    render(el, q) {
      const ym = monthIn(q) || facts.today().month, status = facts.status(ym), quote = status.quote;
      const score = status.numbers.find((n) => n.id === 'score'), title = this.title(q);
      if (!quote || quote.value === null) {               // a month with no day arrived, or no score published
        frame(el, { id: 'quote', title: title, lead: lead('Not yet.', status.answer), text: fmt.month(ym) + ': ' + status.answer,
          actions: [{ id: 'open-status', label: 'Open the status page', can: can.view('status'), run: () => goTo('status', { ym: ym }) }] });
        return;
      }
      frame(el, {
        id: 'quote', title: title,
        lead: h('div.ask-quote', null,
          figure(fmt.n1(quote.value), 'of ' + fmt.n(score.of), score.label + ' · ' + quote.dayLabel, null, true),
          h('div.ask-quote-month', null, Charts.strip(status.bars, { as: 'bars' }), statesOf(status.states))),
        said: [said([[quote.ok ? 'Yes.' : 'Not yet.'], ' ' + quote.said])],
        more: quote.caveats.length ? h('div.ask-a-part', null, label('Say with it'), Kit.facts(quote.caveats.map((text) => ({ icon: 'info', text: text })))) : null,
        actions: [{ id: 'open-status', label: 'Open the status page', can: can.view('status'), run: () => goTo('status', { ym: ym }) }],
        text: [quote.said].concat(quote.caveats).join('\n'),
        image: { what: 'status', ym: ym },
      });
    },
  });

  /** A month's days counted by what readers got, each count with its mark: the bars' key, in words. */
  function statesOf(states) {
    const auto = states.find((s) => s.key === 'auto');
    const list = [];
    states.forEach(function (s) {
      if (!s.n) return;
      list.push(s.key === 'auto' ? h('span.ask-count', null, h('b', null, fmt.n(s.n)), ' ' + s.word.toLowerCase())
        : Kit.state(s.key, { size: 'sm', word: fmt.n(s.n) + ' ' + s.word.toLowerCase() }));
      if (s === auto && s.unusual) list.push(Kit.state('unusual', { size: 'sm', word: fmt.n(s.unusual) + ' of them unusual' }));
    });
    return h('div.ask-counts', null, list);
  }

  // ---- 2 · coverage-fell: "Why did coverage fall on the 28th?" ----

  /** What the question is about: the steps the record has in coverage, the day asked about, and the step on it. */
  function coverageAsked(q) {
    const cuts = facts.score().cuts.filter((c) => c.series === 'coverage');
    const asked = dayIn(q);
    return { cuts: cuts, asked: asked, cut: asked ? cuts.find((c) => c.d === asked) || null : cuts[cuts.length - 1] || null };
  }

  answer({
    id: 'coverage-fell',
    ready: () => facts.score().cuts.some((c) => c.series === 'coverage'),
    title(q) {
      const a = coverageAsked(q);
      if (a.cut) return 'Why did coverage ' + (a.cut.step < 0 ? 'fall' : 'rise') + ' on ' + a.cut.label + '?';
      return a.asked ? 'Did coverage step on ' + fmt.day(a.asked) + '?' : 'How has coverage moved?';
    },
    match(q) {
      const w = wordsOf(q), about = has(w, STEMS.coverage);
      if (!about) return 0;
      return Math.min(1, about * 0.6 + has(w, STEMS.fall) * 0.25 + (dayIn(q) || has(w, ['why']) ? 0.15 : 0));
    },
    peek(q) {
      const a = coverageAsked(q);
      if (!a.cut) {
        const latest = facts.score().latest;
        return latest && latest.coverage !== null ? { key: 'coverage:now', make: () => h('span.ask-peek', null, h('b', null, fmt.n1(latest.coverage)), h('span.ask-peek-more', null, 'on ' + latest.label)) } : null;
      }
      const change = State.change(a.cut.change), own = change && change.step ? change.step.moved.find((m) => m.measure === a.cut.series) : null;
      return { key: 'coverage:' + a.cut.d, make: () => h('span.ask-peek', null,
        own ? [h('span.ask-peek-more', null, fmt.n1(own.without)), h('span.ask-peek-more', null, ico('arrow-right', 12)), h('b', null, fmt.n1(own.with))] : h('b', null, fmt.signed(a.cut.step))) };
    },
    render(el, q) {
      const a = coverageAsked(q);
      if (a.cut) coverageStep(el, a.cut, this.title(q));
      else coverageSteady(el, a, this.title(q));
    },
  });

  /** Coverage stepped on a day: the line with its step flagged, the change that made it, the day run both ways. */
  function coverageStep(el, cut, title) {
    const ym = date.month(cut.d), score = facts.score(ym), change = State.change(cut.change);
    const moved = (change && change.step && change.step.moved) || [];
    const own = moved.find((m) => m.measure === cut.series), applying = moved.find((m) => m.measure === 'checks:applying');
    const point = score.series.find((p) => p.d === cut.d);
    const scoreMoved = moved.find((m) => m.measure === 'score');
    const sentence = ['Coverage ', cut.step < 0 ? 'fell ' : 'rose ', [fmt.n1(Math.abs(cut.step)) + ' points'], ' on ', [cut.label],
      own ? ', from ' + fmt.n1(own.without) + ' to ' + fmt.n1(own.with) : '',
      change ? ', by one change to the rules: ' + lower(change.said) : '', '. ',
      change && change.step ? (scoreMoved ? 'The score moved from ' + fmt.n1(scoreMoved.without) + ' to ' + fmt.n1(scoreMoved.with) + '.' : 'The score did not move.') : ''];
    const ways = own ? h('div.ask-a-part', null, label('The same day, both ways'),
      h('div.ask-ways', null,
        figure(fmt.n1(own.without), null, 'Without the change'),
        h('span.ask-ways-to', { 'aria-hidden': 'true' }, ico('arrow-right')),
        figure(fmt.n1(own.with), null, 'With it', fmt.signed(cut.step)),
        point && point.score !== null && !scoreMoved ? figure(fmt.n1(point.score), null, 'The score, either way') : null)) : null;
    const people = change ? h('div.ask-a-part', null,
      Kit.quote(change.why, { who: change.byName, when: 'wrote it down ' + fmt.moment(change.recorded) }),
      Kit.facts([]
        .concat(change.decided ? [{ icon: 'user', text: [h('b', null, change.decided.by), ' decided it on ' + fmt.day(change.decided.on)] }] : [])
        .concat((change.agreed || []).map((g) => ({ icon: 'check', text: [h('b', null, g.byName), ' agreed, ' + fmt.moment(g.at)] })))
        .concat(applying ? [{ icon: 'list-checks', text: [h('b', null, fmt.n(applying.with)), ' checks apply with it, ' + fmt.n(applying.without) + ' without'] }] : []))) : null;
    const text = [plain(sentence)]
      .concat(own ? ['The same day, both ways: ' + fmt.n1(own.without) + ' without the change, ' + fmt.n1(own.with) + ' with it.'] : [])
      .concat(change ? ['“' + change.why + '” ' + change.byName + ', ' + fmt.moment(change.recorded) + '.'] : []).join('\n');
    frame(el, {
      id: 'coverage-fell', title: title,
      // The answer in a word above its picture. It also keeps the head clear: the chart's readout stands above the
      // chart, and with nothing between them it reached the bar and its close.
      lead: lead(fmt.signed(cut.step) + ' points.', change ? 'One change to the rules.' : null),
      picture: Charts.line(Object.assign({}, score, { notes: score.notes.filter((n) => n.id === cut.change) }), { size: 'wide', measure: 'coverage' }),
      said: [said(sentence)],
      more: [ways, people],
      actions: [
        { id: 'open-day', label: 'Open ' + cut.label, can: can.view('pipeline'), run: () => goTo('pipeline', { date: cut.d }) },
        change ? { id: 'see-change', label: 'See the change', can: can.view('audit'), run: () => goTo('audit', { side: 'changes', entry: 'change/' + change.id }) } : null,
      ],
      text: text,
      image: { own: true },
    });
  }

  /** ", when it fell 8.3 points, from 99.1 to 90.8": a step said from the change's own run both ways. */
  function stepSaid(cut) {
    const change = State.change(cut.change), moved = change && change.step ? change.step.moved.find((m) => m.measure === cut.series) : null;
    return [', when it ' + (cut.step < 0 ? 'fell ' : 'rose '), [fmt.n1(Math.abs(cut.step)) + ' points'], moved ? ', from ' + fmt.n1(moved.without) + ' to ' + fmt.n1(moved.with) : ''];
  }

  /** No step on the day asked about (or none at all): the line as it is, the day pointed at, and where a step is. */
  function coverageSteady(el, a, title) {
    const today = facts.today(), asked = a.asked;
    const day = asked ? facts.day(asked) : null, arrived = day && !day.toCome && !day.nothing;
    const ym = arrived ? date.month(asked) : today.month, score = facts.score(ym);
    const seen = score.series.filter((p) => p.coverage !== null);
    const at = asked ? score.series.find((p) => p.d === asked) : null;
    const before = at ? seen.filter((p) => p.d < asked).pop() : null;
    const other = a.cuts[a.cuts.length - 1];
    const low = seen.length ? Math.min.apply(null, seen.map((p) => p.coverage)) : null, high = seen.length ? Math.max.apply(null, seen.map((p) => p.coverage)) : null;
    const kept = seen.length ? ': it kept between ' + fmt.n1(low) + ' and ' + fmt.n1(high) + '.' : '.';
    const first = !asked ? ['Coverage has not stepped in ', [fmt.monthName(ym)], kept]
      : !arrived ? ['Not yet: ', [day.label], (day.toCome ? ' is still to come.' : ' ' + lower(day.said).replace(/\.?$/, '.')) + ' Coverage has not stepped in ' + fmt.monthName(ym), kept]
        : ['Coverage did not step on ', [day.label], at && at.coverage !== null ? ': it read ' + fmt.n1(at.coverage) + (before ? ', and ' + fmt.n1(before.coverage) + ' on ' + fmt.day(before.d) : '') + '.' : '.'];
    const second = other ? [a.cuts.length === 1 ? 'Its only step in the record is on ' : 'Its latest step is on ', [other.label]].concat(stepSaid(other), '.')
      : asked && arrived ? ['It has no step in the record so far.'] : null;
    const line = Charts.line(Object.assign({}, score, { notes: score.notes.filter((n) => a.cuts.some((c) => c.change === n.id)) }), { size: 'wide', measure: 'coverage' });
    if (at && at.coverage !== null) requestAnimationFrame(() => line.focus(asked));
    frame(el, {
      id: 'coverage-fell', title: title,
      picture: line,
      said: [said(first), second ? said(second) : null],
      actions: [
        other ? { id: 'see-step', label: 'See ' + other.label + '’s step', run: () => showAnswer('coverage-fell', 'coverage ' + other.d, 'Why did coverage ' + (other.step < 0 ? 'fall' : 'rise') + ' on ' + other.label + '?') } : null,
        arrived ? { id: 'open-day', label: 'Open ' + day.label, can: can.view('pipeline'), run: () => goTo('pipeline', { date: asked }) }
          : { id: 'open-day', label: 'Open ' + today.shown.label, can: can.view('pipeline'), run: () => goTo('pipeline', { date: today.shown.d }) },
      ],
      text: plain(first) + (second ? '\n' + plain(second) : ''),
      image: { own: true },
    });
  }

  // ---- 3 · drags: "Which unit drags the score, and which applications?" ----

  answer({
    id: 'drags',
    title: () => 'Which unit drags the score, and which applications?',
    match(q) {
      const w = wordsOf(q), unit = has(w, STEMS.unit), drag = has(w, STEMS.drag);
      if (!unit && !drag) return 0;
      return Math.min(1, unit * 0.4 + drag * 0.4 + has(w, STEMS.apps) * 0.2);
    },
    peek() {
      const seg = facts.segments(), lowest = seg.segments && seg.segments[0];
      return lowest ? { key: 'drags:' + seg.day, make: () => h('span.ask-peek', null, h('span.ask-peek-more', null, lowest.name), h('b', null, fmt.n1(lowest.score))) } : null;
    },
    render(el, q) {
      const seg = facts.segments(), title = this.title(q);
      if (!seg.segments || !seg.segments.length) { frame(el, { id: 'drags', lead: lead('Not yet.', 'No segment has a score.') }); return; }
      const lowest = seg.segments[0];
      const chosen = { segment: lowest, control: null, text: '' };
      const below = h('div.ask-a-said');
      /** What is said under the picture, for the segment chosen: where it stands, its most-failed control, the first of its applications. */
      const say = function (s) {
        const worst = s.failing && s.failing[0];
        const apps = worst ? State.applications({ segment: s.id, control: worst.control }) : null;
        const where = s === lowest ? [[s.name], ', at ' + fmt.n1(s.score) + ', is the lowest of ' + inWords(seg.segments.length) + '.']
          : [[s.name], ' is at ' + fmt.n1(s.score) + ', ' + fmt.signed(s.score - seg.group.score) + ' against the group’s ' + fmt.n1(seg.group.score) + '.'];
        const most = worst ? [' Its most-failed control is ', [worst.name], ': ' + fmt.plural(worst.failing, 'application') + '.'] : [];
        chosen.segment = s;
        chosen.control = worst ? worst.control : null;
        chosen.text = plain(where.concat(most)) + (apps && apps.apps.length ? '\n' + apps.apps.map((x) => x.app + ' ' + x.name + ', ' + x.unit).join('\n') : '');
        return [said(where.concat(most)),
          apps && apps.apps.length ? h('div.ask-a-part', null, label(apps.said, illustrationOf(apps)), Kit.table({ label: 'Applications failing ' + worst.name, columns: [
            { key: 'app', title: 'Application', mono: true }, { key: 'name', title: 'Name', lead: true }, { key: 'unit', title: 'Unit' },
            { key: 'score', title: 'Score', align: 'right', render: (v) => fmt.n1(v) }], rows: apps.apps })) : null,
          !seg.detail && seg.detailNote ? h('p.ask-a-note', null, seg.detailNote) : null];
      };
      const rank = Charts.rank(seg, { onPick: function (row) {
        const s = seg.segments.find((x) => x.id === row.id);
        if (!s || s === chosen.segment) return;
        Kit.swap(below, () => App.put(below, say(s)));
        rank.focus(s.id);
      } });
      App.put(below, say(lowest));
      frame(el, {
        id: 'drags', title: title,
        picture: [rank, !seg.exact && seg.note ? h('p.ask-a-note', null, seg.note) : null],
        more: below,
        actions: [{ id: 'explore', label: 'Explore in Outputs', can: can.view('outputs'), run: () => goTo('outputs', chosen.control ? { segment: chosen.segment.id, control: chosen.control } : { segment: chosen.segment.id }) }],
        text: () => chosen.text,
        image: { own: true },
      });
    },
  });

  // ---- 4 · did-everyone-fail: "Access reviews shows nothing. Did everyone fail?" ----

  /** The file such a question is about, on its day, where it did arrive with no rows; else null. */
  function emptyAsked(q) {
    const named = fileIn(q);
    if (!named) return { named: false, file: emptyFile() };
    const f = fileOn(named.file.id, q);
    return { named: true, whole: named.whole, file: f && f.rows === 0 && f.state !== 'toCome' && f.state !== 'notArrived' && !f.awaited ? f : null };
  }

  answer({
    id: 'did-everyone-fail',
    ready: () => !!emptyFile(),
    title(q) { const f = emptyAsked(q).file; return f ? f.name + ' shows nothing. Did everyone fail?' : 'Did everyone fail?'; },
    match(q) {
      const w = wordsOf(q), asked = emptyAsked(q);
      const nothing = has(w, STEMS.empty) > 0, everyone = has(w, STEMS.everyone) > 0;
      if (!asked.file) return !asked.named && has(w, ['everyone', 'everybody', 'nobody']) && has(w, ['fail']) ? 0.5 : 0;   // asked outright: say that no file is empty
      if (asked.named) return nothing || everyone ? 1 : 0.55;
      return nothing || everyone ? 0.5 + (nothing ? 0.25 : 0) + (everyone ? 0.2 : 0) : 0;
    },
    peek(q) {
      const f = emptyAsked(q).file;
      return f ? { key: 'empty:' + f.id + ':' + f.date, make: () => h('span.ask-peek', null, h('span.ask-peek-usual', null, Charts.usual(f, { size: 'mini' })), h('b', null, fmt.n(f.rows) + ' rows')) } : null;
    },
    render(el, q) {
      const f = emptyAsked(q).file, title = this.title(q);
      if (!f) { noneEmpty(el, title); return; }
      const waits = facts.waiting().find((w) => w.d === f.date && w.file === f.id);
      const outputs = facts.outputs(f.date), names = (f.feeds.waiting || []).map((id) => { const o = outputs.list.find((x) => x.id === id); return o ? o.name : id; });
      const failed = (f.values.find((c) => c.values.some((v) => v.bad)) || { values: [] }).values;
      const when = f.day.isToday ? 'today' : 'on ' + f.label;
      const readers = f.readers && !f.readers.own
        ? (f.readers.movedOn ? ['Readers have moved on to ', [f.readers.label + '’s ' + fmt.n(f.readers.rows) + ' rows'], '.'] : ['Readers still see ', [f.readers.label + '’s ' + fmt.n(f.readers.rows) + ' rows'], '.'])
        : [];
      const sentence = ['The file arrived empty ' + when + ': ', [fmt.n(f.rows) + ' rows'], ' where ' + fmt.n(f.usual[0]) + ' to ' + fmt.n(f.usual[1]) + ' are usual. ',
        'Nobody failed: there are no rows to fail. '].concat(readers);
      const brief = State.brief(f.date);
      frame(el, {
        id: 'did-everyone-fail', title: title,
        lead: lead('No.', 'Nobody failed.'),
        picture: [Charts.usual(f, { size: 'hero' }), f.strip ? fileMonth(f) : null],
        said: [said(sentence)],
        more: [
          Kit.facts([
            failed.length ? { icon: 'list-checks', text: failed.map((v) => v.label + ' ' + fmt.n(v.n)).join(' · ') + ': no row says anything' } : null,
            f.scope && f.scope.missing ? { icon: 'scan-search', text: [h('b', null, fmt.n(f.scope.missing)), ' of ' + fmt.n(f.scope.inScope) + ' ' + f.noun.many + ' in scope have no row'] } : null,
            names.length ? { icon: 's-output', text: Kit.waits(names.length, names, { text: 'of ' + fmt.n(outputs.of) + ' outputs ' + (waits ? 'wait' : 'waited'), quiet: !waits }) } : null,
          ]),
          Kit.fold('The brief', h('div.ask-brief', null, h('b', null, brief.head), brief.lines.map((l) => h('p', null, l.text)))),
        ],
        actions: [
          waits && waits.decidable !== false ? { id: 'decide', label: 'Decide', primary: true, keys: 'D', can: can.sheet('decide'), run: () => sheetOf('decide', { date: f.date }) } : null,
          { id: 'open-file', label: 'Open the file', can: can.panel('file'), run: () => panelOf({ kind: 'file', id: f.id, date: f.date }) },
        ],
        text: () => State.brief(f.date).text,
        copyLabel: 'Copy the brief',
        image: { what: 'brief', date: f.date },
      });
    },
  });

  /** A file's month under its picture. An unusual day that went out all the same says so in its readout: the strip's
   * word alone ("Unusual") would leave the reader asking whether readers got it. */
  function fileMonth(f) {
    const days = facts.month(date.month(f.date)).days;
    const strip = f.strip.map(function (e) {
      const day = days.find((x) => x.d === e.d);
      return e.state === 'unusual' && day && day.out && day.outcome !== 'waiting' ? Object.assign({}, e, { word: (e.word || 'Unusual') + ' · published' }) : e;
    });
    return h('div.ask-month', null, h('span.t-label', null, f.name + ', ' + fmt.monthName(f.date)), Charts.strip(strip, { height: 16 }));
  }

  /** Asked whether everyone failed on a day when no file arrived empty: no, and how many files there are. */
  function noneEmpty(el, title) {
    const v = facts.verdict(), files = facts.files().filter((f) => !f.fixed && !f.awaited && f.rows !== null);
    frame(el, {
      id: 'did-everyone-fail', title: title,
      lead: lead('No.', 'No file arrived empty.'),
      said: [said([[fmt.plural(files.length, 'file')], ' arrived for ' + facts.today().shown.label + ', each with rows. ', v.readersSaid + '.'])],
      actions: [{ id: 'see-why', label: 'Open the Pipeline', can: can.view('pipeline'), run: () => goTo('pipeline', { date: facts.today().shown.d }) }],
      text: 'No file arrived empty: ' + fmt.plural(files.length, 'file') + ' arrived for ' + facts.today().shown.label + ', each with rows.',
    });
  }

  // ---- 5 · today: "Why is today paused?", "What is waiting?", "Is anything wrong?" ----

  answer({
    id: 'today',
    title(q) {
      const w = wordsOf(q), v = facts.verdict();
      if (has(w, ['wait'])) return 'What is waiting?';
      if (has(w, ['wrong', 'ok$', 'okay', 'fine$', 'broken', 'problem', 'issue', 'healthy', 'alright', 'anything'])) return 'Is anything wrong' + (v.day.isToday ? ' today?' : '?');
      return !v.paused ? 'Is anything wrong today?' : v.day.isToday ? 'Why is today paused?' : 'What is waiting?';
    },
    match(q) {
      const w = wordsOf(q), paused = has(w, STEMS.paused), today = has(w, STEMS.today);
      if (!paused && !today) return 0;
      const score = paused * 0.6 + today * 0.3 + has(w, STEMS.asking) * 0.1;
      return has(w, STEMS.who) || dayIn(q) || fileIn(q) ? score * 0.4 : score;      // about someone, a day or a file: theirs leads
    },
    peek() {
      const v = facts.verdict();
      return { key: 'today:' + v.day.d + ':' + v.state, make: () => (v.paused ? Kit.state.day({ outcome: v.state, word: v.word, how: v.how }, { size: 'sm' }) : h('span.ask-peek', null, 'Nothing')) };
    },
    render(el, q) {
      const v = facts.verdict(), title = this.title(q);
      if (!v.paused) { todayQuiet(el, v, title); return; }
      const day = facts.day(v.day.d), file = v.cause && v.cause.file ? facts.file(v.cause.file, v.day.d) : null;
      const names = day.waited ? day.waited.outputs.map((o) => o.name) : [];
      const recommended = day.recommended;
      frame(el, {
        id: 'today', title: title,
        lead: [lead(v.lead + '.', v.detail ? v.detail + '.' : null),
          meta([v.readersSaid, v.waits ? Kit.waits(v.waits.n, names, { text: 'of ' + fmt.n(v.waits.of) + ' outputs wait' }) : null, v.waits && v.waits.waited])],
        picture: file ? [Charts.picture(file, { size: 'hero' }), h('p.ask-a-note', null, file.name + ', ' + file.label + ': ' + file.said)] : null,
        more: Kit.facts([
          v.going.length ? { icon: 'flag', text: [h('b', null, v.going[0].name), ' · ' + v.going[0].kindSaid.replace(/^Going on: /, '')] } : null,
          recommended ? { icon: 'corner-down-right', text: [h('b', null, 'Recommended: ' + recommended.label), '. ' + recommended.why] } : null,
          !v.action && v.note ? { icon: 'info', text: v.note } : null,
        ]),
        actions: [
          v.action ? { id: 'decide', label: v.action.label, primary: true, keys: 'D', can: can.sheet(v.action.sheet), run: () => sheetOf(v.action.sheet, v.action.params) } : null,
          { id: 'see-why', label: 'See why', can: can.view('pipeline'), run: () => goTo('pipeline', { date: v.day.d }) },
        ],
        text: () => State.brief(v.day.d).text,
        copyLabel: 'Copy the brief',
        image: { what: 'brief', date: v.day.d },
      });
    },
  });

  /** A day with nothing wrong: said plainly, with every output as a square. */
  function todayQuiet(el, v, title) {
    const outputs = facts.outputs(v.day.d), arrived = v.state !== 'notArrived' && v.state !== 'toCome';
    frame(el, {
      id: 'today', title: title,
      lead: lead(arrived ? 'Nothing.' : 'Not yet.', v.lead + '.'),
      picture: arrived ? [Charts.squares(outputs), h('p.ask-a-note', null, fmt.n(outputs.published) + ' of ' + fmt.n(outputs.of) + ' outputs published')] : null,
      said: [(v.detail ? v.detail + '. ' : '') + v.readersSaid + '.'],
      actions: [
        { id: 'open-day', label: 'Open ' + v.day.label, can: can.view('pipeline'), run: () => goTo('pipeline', { date: v.day.d }) },
        { id: 'open-status', label: 'Open the status page', can: can.view('status'), run: () => goTo('status', {}) },
      ],
      text: () => State.brief(v.day.d).text,
      copyLabel: 'Copy the brief',
    });
  }

  // ---- 6 · a file, by its name with a question: "what happened to backups", "is logging ok" ----

  answer({
    id: 'file',
    title(q) {
      const named = fileIn(q), f = named ? fileOn(named.file.id, q) : null;
      return f ? 'How is ' + f.name + (f.day.isToday ? ' today?' : ' on ' + f.label + '?') : 'How is this file?';
    },
    match(q) {
      const named = fileIn(q);
      if (!named) return 0;
      const f = fileOn(named.file.id, q);
      if (!f || (f.rows === 0 && emptyAsked(q).file)) return 0;                // an empty file has an answer of its own
      const w = wordsOf(q);
      if (named.whole && has(w, STEMS.about)) return has(w, STEMS.who) ? 0.3 : f.tone === 'bad' ? 0.9 : 0.8;
      return f.tone === 'bad' ? 0.55 : 0;                                       // by its bare name: only a file that holds a day
    },
    peek(q) {
      const named = fileIn(q), f = named ? fileOn(named.file.id, q) : null;
      if (!f) return null;
      return { key: 'file:' + f.id + ':' + f.date, make: () => h('span.ask-peek', null, h('span.ask-peek-usual', null, Charts.usual(f, { size: 'mini' })),
        f.state === 'fine' ? h('b', null, fmt.n(f.rows)) : Kit.state.thing(f, { size: 'sm', now: f.tone === 'bad' })) };
    },
    render(el, q) {
      const named = fileIn(q), f = named ? fileOn(named.file.id, q) : null;
      if (!f) { frame(el, { id: 'file', lead: lead('No such file.', 'Try its name as the Pipeline has it.') }); return; }
      const passed = f.checks.filter((c) => c.state === 'passed').length, off = f.checks.filter((c) => c.state === 'held' || c.state === 'unusual');
      const coming = f.rules.filter((r) => r.coming);
      const quiet = f.state === 'fine' || f.state === 'fixed';
      const word = f.state === 'fine' ? 'Normal.' : f.state === 'fixed' ? 'A fixed file.' : f.issue ? f.issue.said + '.' : (f.word || 'Normal') + '.';
      frame(el, {
        id: 'file', title: this.title(q),
        lead: [lead(word), meta([quiet ? null : Kit.state.thing(f, { size: 'sm', now: f.tone === 'bad' }), f.flowName, f.label])],
        picture: [Charts.picture(f, { size: 'hero' }), f.strip ? fileMonth(f) : null],
        said: f.said ? [f.said + '.'] : null,
        more: Kit.facts([
          f.checks.length ? { icon: 'list-checks', text: [h('b', null, fmt.n(passed) + ' of ' + fmt.n(f.checks.length)), ' checks passed'] } : null,
        ].concat(off.slice(0, 3).map((c) => ({ icon: c.state === 'held' ? 's-paused' : 's-unusual', tone: c.state === 'unusual' ? 'warn' : f.tone === 'bad' ? 'bad' : null, text: [h('b', null, c.word), ': ' + c.plain] })))
          .concat(coming.map((r) => ({ icon: 'calendar', text: [h('b', null, 'From ' + fmt.day(r.coming.from)), ': ' + r.coming.says] })))),
        actions: [
          { id: 'open-file', label: 'Open the file', can: can.panel('file'), run: () => panelOf({ kind: 'file', id: f.id, date: f.date }) },
          { id: 'see-checks', label: 'See its checks', can: can.panel('file'), run: () => panelOf({ kind: 'file', id: f.id, date: f.date, tab: 'checks' }) },
        ],
        text: f.name + ', ' + f.label + ': ' + (f.said || fmt.n(f.rows) + ' rows') + '.' + (f.checks.length ? ' ' + fmt.n(passed) + ' of ' + fmt.n(f.checks.length) + ' checks passed.' : ''),
        image: { what: 'brief', date: f.date },
      });
    },
  });

  // ---- 7 · a day: "what happened on the 11th", "mar 21" ----

  const STEP_ICON = { held: 's-paused', decided: 's-decided', sent: 'file-up', published: 'check', noted: 'message-square', restated: 'rotate-cw', ranAgain: 'refresh-cw', change: 'pencil', agreed: 'check' };
  const OPTION_ICON = { fill: 's-filled', keep: 's-kept' };

  /** A day's story as the kit's timeline: a glyph a step. Rose only on the step that still holds the day. */
  function storyOf(day, withWhy) {
    const last = day.timeline.length - 1;
    const steps = day.timeline.map(function (t, i) {
      const whys = withWhy && t.why && (i === last || t.kind === 'decided');
      return { time: t.time, day: date.of(t.at) === day.d ? null : fmt.dayShort(t.at), icon: OPTION_ICON[t.option] || STEP_ICON[t.kind] || 'circle', title: t.text,
        why: whys ? t.why : null, who: t.who ? t.who.name : null, when: whys ? null : t.after ? t.after + ' after' : null,
        tone: t.kind === 'held' && day.needs ? 'bad' : 'ink', open: i === last && day.needs };
    });
    if (day.needs) steps.push({ title: day.decidable === false ? 'Waits' : 'Decide', icon: 's-decided', pending: true });
    return Kit.timeline(steps, { dense: true });
  }

  answer({
    id: 'day',
    title(q) { const d = dayIn(q); return d ? 'What happened on ' + fmt.day(d) + '?' : 'What happened that day?'; },
    match(q) {
      const d = dayIn(q);
      if (!d) return 0;
      const w = wordsOf(q), named = fileIn(q);
      const score = 0.6 + 0.25 * has(w, STEMS.story);
      return has(w, STEMS.coverage) || has(w, STEMS.who) ? score * 0.8 : named && named.whole ? score * 0.6 : score;
    },
    peek(q) {
      const d = dayIn(q), day = d ? facts.day(d) : null;
      return day ? { key: 'day:' + d + ':' + day.outcome, make: () => Kit.state.day(day, { size: 'sm' }) } : null;
    },
    render(el, q) {
      const d = dayIn(q), day = d ? facts.day(d) : null, title = this.title(q);
      if (!day) { frame(el, { id: 'day', lead: lead('Which day?', 'Name one, as in “Mar 21” or “the 11th”.') }); return; }
      const gone = day.toCome || day.nothing;
      const file = day.cause && day.cause.file ? facts.file(day.cause.file, d) : null;
      const headline = gone ? lead(day.said) : day.cause ? lead(day.cause.human + '.', day.said) : lead('Nothing unusual.', day.said);
      frame(el, {
        id: 'day', title: title,
        lead: [headline, meta([Kit.state.day(day, { size: 'sm' }), day.label].concat(day.events.map((e) => e.name)))],
        picture: file && !gone ? h('div.ask-day', null, storyOf(day, true), h('div.ask-day-pic', null, h('span.t-label', null, file.name), Charts.picture(file, { size: 'card' }))) : gone ? null : storyOf(day, true),
        said: gone ? null : [day.readers && (day.readers.then || day.readers.said)],
        more: day.changes.some((c) => c.role === 'from') ? Kit.facts(day.changes.filter((c) => c.role === 'from').map((c) => ({ icon: 'pencil', text: [h('b', null, c.coming ? 'From this day' : 'In force from this day'), ': ' + c.said] }))) : null,
        actions: gone ? [] : [
          { id: 'open-day', label: 'Open ' + day.label, can: can.view('overview') || can.view('pipeline'), run: () => openDay(d) },
          { id: 'open-record', label: 'See the record', can: can.view('audit'), run: () => goTo('audit', { day: d }) },
        ],
        text: gone ? null : () => State.brief(d).text,
        copyLabel: 'Copy the brief',
        image: gone ? null : { what: 'brief', date: d },
      });
    },
  });

  // ---- 8 · who: "Who decided the 11th?", "Who can accept a new level?" ----

  const POWERS = [['accept', ['accept', 'level']], ['fill', ['fill']], ['asis', ['publish', 'as$']], ['dont', ['keep', 'back$']], ['complete', ['part']]];

  answer({
    id: 'who',
    title(q) {
      const d = dayIn(q);
      if (d) return 'Who decided ' + fmt.day(d) + '?';
      const power = powerIn(q);
      return power ? 'Who may ' + lower(power.said) + '?' : 'Who may decide what?';
    },
    match(q) {
      const w = wordsOf(q), who = has(w, STEMS.who), power = has(w, STEMS.power), person = personIn(q);
      if (!who && !has(w, ['permission', 'allowed']) && !(person && power)) return 0;
      return Math.min(1, who * 0.5 + power * 0.4 + (dayIn(q) || has(w, ['level']) ? 0.1 : 0) + (person ? 0.2 : 0));
    },
    peek() {
      return { key: 'who', make: () => h('span.ask-peek', null, State.people().map((p) => h('span.ask-peek-face', null, Kit.avatar(p.name, { size: 'sm' })))) };
    },
    render(el, q) {
      const d = dayIn(q);
      if (d) whoDecided(el, facts.day(d), this.title(q));
      else whoMay(el, powerIn(q), this.title(q));
    },
  });

  /** The thing to decide a question names ("accept a new level"), as State.access() says it; null for none. */
  function powerIn(q) {
    const w = wordsOf(q), found = POWERS.find((p) => has(w, p[1]) === 1);
    if (!found) return null;
    const all = facts.access().people.reduce((list, p) => list.concat(p.may, p.mayNot), []);
    return all.find((x) => x.id === found[0]) || null;
  }

  function whoDecided(el, day, title) {
    const steps = day.timeline.filter((t) => t.who);
    const gone = day.toCome || day.nothing;
    const lastStep = steps[steps.length - 1];
    const head = gone ? lead('Nobody.', day.label + ': ' + lower(day.said))
      : !steps.length ? (day.needs ? lead('Nobody yet.', day.label + ' still waits for a decision.') : lead('Nobody had to.', day.said))
        : lead(lastStep.who.name + '.', day.done ? day.done.text + '.' : null);
    frame(el, {
      id: 'who', title: title,
      lead: [head, meta([Kit.state.day(day, { size: 'sm' }), day.label, day.cause ? day.cause.human : null])],
      picture: gone ? null : storyOf(day, true),
      actions: gone ? [] : [
        day.needs && day.decidable !== false ? { id: 'decide', label: 'Decide', primary: true, keys: 'D', can: can.sheet('decide'), run: () => sheetOf('decide', { date: day.d }) } : null,
        { id: 'open-record', label: 'See the record', can: can.view('audit'), run: () => goTo('audit', { day: day.d }) },
        { id: 'open-day', label: 'Open ' + day.label, can: can.view('overview') || can.view('pipeline'), run: () => openDay(day.d) },
      ],
      text: gone ? null : () => State.brief(day.d).text,
      copyLabel: 'Copy the brief',
    });
  }

  function whoMay(el, power, title) {
    const access = facts.access(), people = access.people;
    const powers = [];
    people.forEach((p) => p.may.concat(p.mayNot).forEach((x) => { if (!powers.some((y) => y.id === x.id)) powers.push(x); }));
    const may = (p, id) => p.may.some((x) => x.id === id);
    const names = (list) => fmt.list(list.map((p) => p.name));
    const everyone = powers.filter((x) => people.every((p) => may(p, x.id))), only = powers.filter((x) => people.filter((p) => may(p, x.id)).length === 1);
    let head, sentence = null;
    if (power) {
      const yes = people.filter((p) => may(p, power.id)), no = people.filter((p) => !may(p, power.id));
      head = lead(yes.length ? names(yes) + '.' : 'Nobody.', no.length ? names(no) + ' may not.' : null);
    } else {
      head = lead(names(people) + '.', 'Each may decide a paused day.');
      sentence = [[fmt.plural(everyone.length, 'thing')], ' either may do', only.length ? '; only ' + names(people.filter((p) => may(p, only[0].id))) + ' may ' + lower(only[0].said) + '.' : '.'];
    }
    const rows = powers.slice().sort((a, b2) => (power ? (b2.id === power.id) - (a.id === power.id) : 0)).map(function (x) {      // the one asked about first
      const row = { id: x.id, said: x.said };
      people.forEach((p) => { row[p.id] = may(p, x.id) ? 'May' : 'May not'; });
      return row;
    });
    const cell = (v) => h('span.ask-may', { 'data-no': v === 'May' ? null : '' }, ico(v === 'May' ? 'check' : 'minus', 14), h('span.sr', null, v));
    const text = powers.map((x) => x.said + ': ' + people.map((p) => p.name + (may(p, x.id) ? ' may' : ' may not')).join(', ')).join('\n');
    frame(el, {
      id: 'who', title: title,
      lead: head,
      picture: Kit.table({ label: 'Who may decide what',
        columns: [{ key: 'said', title: 'To decide a paused day', lead: true }].concat(people.map((p) => ({ key: p.id, title: p.name, render: cell }))), rows: rows }),
      said: [sentence ? said(sentence) : null, access.note ? h('p.ask-a-note', null, access.note) : null],
      actions: [{ id: 'open-access', label: 'Open Access', can: can.view('access'), run: () => goTo('access') }],
      text: text,
    });
  }

  // ================================================================================================= registration ====

  App.command({ id: 'ask', title: 'Search or ask', keys: 'Ctrl K', run: toggle });
  App.command({ id: 'ask.slash', title: 'Search or ask', keys: '/', run: () => open() });
  App.on('ask:open', function (e) { open(e && typeof e.text === 'string' ? e.text : ''); });
  // The bar is about the page as it stands: when the page moves on under it, it closes; when the data changes, it is drawn again.
  App.on('route', close);
  App.on('scenario', close);
  App.on('refresh', function () { if (isOpen() && bar.mode === 'list') draw(); });
})();
