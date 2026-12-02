// coffee/views/search.js: "Search or ask" on the coffee company's page (COFFEE.md). It is Larkspur's command bar
// (js/ask.js, css/ask.css) for a company that has only a folder: the same overlay, input row, groups of rows and keys,
// over this page's own state. It takes nothing of Larkspur's own, and the page does not load ask.js.
// search.css holds what is its own (prefix .cfs-).
//
// What it holds
//   Empty      the sources of the folder (all ten: they are the company), each with its state as the folder draws it
//              (hollow while waiting, solid once taken in) and its files in small; then the views to go to; then the
//              frame's commands (five at most, the rest found by typing).
//   Typed      the files that have arrived, by their name, their source's name or sender, or their day said any plain
//              way ("oct 3", "2025-10-03", "10/3", "fri"); the sources by name, sender or id; the views by title; the
//              commands by title (App.commands). The best first, five rows a group. Nothing found: three words.
//
// How it is called
//   App.run('ask')         toggle the bar (Ctrl K); the rail's "Search or ask", the top bar's search and the Ask tab run it
//   App.run('ask.slash')   open it (the key /)
//   App.emit('ask:open', { text })   open it with something typed
//
// Keys, while it is open (no key reaches the page's own shortcuts)
//   Up, Down   move (the row under the pointer and the row the keys are on are one row)
//   Enter      open the row: a file closes the bar and opens it on the overview (App.emit('cf:open', { file })); a
//              source opens its first file waiting, else its latest; a view goes there; a command runs
//   Tab        stays in the input
//   Esc        clear the text, then close; Ctrl K closes; a press outside closes
//
// Hooks (data-act): ask-input, the input; ask-row, every row (data-kind: file, source, view, command; data-id: its id);
// ask-close, the Esc cap at the input's end (the X on a phone).
(function () {
  'use strict';

  const App = window.App, State = window.State, Kit = window.Kit;
  if (!App || !State || !Kit) return;
  const h = App.h, s = App.svg, fmt = App.fmt, doc = document;

  const MOST = 5;
  const ico = (name, size) => Kit.icon(name, { size: size || 16 });
  const label = (text, cls) => h('span.cfs-label' + (cls ? '.' + cls : ''), null, text);
  const kb = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + ' MB' : n >= 1000 ? Math.round(n / 1000) + ' kB' : n + ' B');
  const words = (text) => String(text || '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

  // --------------------------------------------------------------------------------------------- the marks ----
  // A file as the folder draws it: a sheet of paper, hollow and dashed in cerulean while it waits, solid in the data
  // ink with a check once taken in; a source with no file yet is a dotted place. NEW is a dot at its corner.

  function paper(state, fresh) {
    const kids = [s('path', { class: 'cfs-paper-body', d: 'M3.5,1.5H11L15.5,6V17.5A1,1 0 0 1 14.5,18.5H3.5A1,1 0 0 1 2.5,17.5V2.5A1,1 0 0 1 3.5,1.5Z' }),
      s('path', { class: 'cfs-paper-fold', d: 'M11,1.5V6H15.5' })];
    if (state === 'taken') kids.push(s('path', { class: 'cfs-paper-tick', d: 'M5.8,12.2L8.2,14.6L12.6,9.6' }));
    if (fresh) kids.push(s('circle', { class: 'cfs-paper-new', cx: 15.5, cy: 3, r: 3 }));
    return s('svg', { class: 'cfs-paper', viewBox: '0 0 19 20', width: 19, height: 20, 'data-state': state, 'aria-hidden': 'true' }, kids);
  }

  /** A source's files in small, oldest to newest (fourteen at most): each a paper, its state by shape. */
  function strip(files) {
    const shown = files.slice(-14);
    return h('span.cfs-strip', { 'aria-hidden': 'true' }, shown.map((f) => h('i.cfs-strip-f', { 'data-state': f.taken ? 'taken' : 'waiting', 'data-new': f.fresh ? '' : null })));
  }

  /** Rows as the folder draws them: the number, and from a source's second file a bar of the rows against that source's
   *  largest so far, on an even scale (none where every file of the source has the same rows). */
  function rowsBar(rows, largest) {
    const bar = largest === undefined ? h('span.cfs-rows-bar', { 'aria-hidden': 'true', 'data-none': '' })
      : h('span.cfs-rows-bar', { 'aria-hidden': 'true' }, h('i', { style: { width: (rows > 0 && largest > 0 ? Math.max(3, Math.min(100, (100 * rows) / largest)) : 0).toFixed(1) + '%' } }));
    return h('span.cfs-rows', null, bar, h('b', null, fmt.n(rows)));
  }

  // ----------------------------------------------------------------------------------------------- days ----
  // A day said any plain way: "oct 3", "3 oct", "october 3rd", "2025-10-03", "10/3", "fri", "friday", "today",
  // "yesterday". What is left over is the words to find.

  const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const two = (n) => (n < 10 ? '0' : '') + n;
  const monthOf = (w) => (w.length >= 3 ? MONTHS.findIndex((m, i) => w.indexOf(m) === 0 && ('january february march april may june july august september october november december'.split(' ')[i]).indexOf(w) === 0) : -1);
  const weekdayOf = (w) => (w.length >= 3 ? DAYS.findIndex((d, i) => w.indexOf(d) === 0 && ('sunday monday tuesday wednesday thursday friday saturday'.split(' ')[i]).indexOf(w) === 0) : -1);
  const dayNumber = (w) => { const m = /^(\d{1,2})(st|nd|rd|th)?$/.exec(w); return m && +m[1] >= 1 && +m[1] <= 31 ? +m[1] : 0; };

  function parse(text) {
    const toks = String(text).toLowerCase().replace(/,/g, ' ').split(/\s+/).filter(Boolean);
    const today = State.today().d, year = today.slice(0, 4);
    const want = { day: null, month: null, weekday: -1, text: [] };
    const used = new Array(toks.length).fill(false);
    toks.forEach(function (t, i) {
      if (used[i]) return;
      let m;
      if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t))) { want.day = m[1] + '-' + two(+m[2]) + '-' + two(+m[3]); used[i] = true; return; }
      if ((m = /^(\d{4})-(\d{1,2})$/.exec(t))) { want.month = m[1] + '-' + two(+m[2]); used[i] = true; return; }
      if ((m = /^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/.exec(t)) && +m[1] <= 12) {
        const y = m[3] ? (m[3].length === 2 ? '20' + m[3] : m[3]) : year;
        want.day = y + '-' + two(+m[1]) + '-' + two(+m[2]); used[i] = true; return;
      }
      if (t === 'today' || t === 'yesterday') { want.day = t === 'today' ? today : App.date.add(today, -1); used[i] = true; return; }
      const mo = monthOf(t);
      if (mo >= 0) {
        used[i] = true;
        const after = toks[i + 1] !== undefined && !used[i + 1] ? dayNumber(toks[i + 1]) : 0;
        const before = !after && i > 0 && !used[i - 1] ? dayNumber(toks[i - 1]) : 0;
        if (after) used[i + 1] = true;
        if (before) { used[i - 1] = true; want.text = want.text.filter((x) => x !== toks[i - 1]); }
        const n = after || before;
        if (n) want.day = year + '-' + two(mo + 1) + '-' + two(n); else want.month = year + '-' + two(mo + 1);
        return;
      }
      const wd = weekdayOf(t);
      if (wd >= 0) { want.weekday = wd; used[i] = true; return; }
      want.text.push(t);
    });
    want.text = want.text.filter((t, i, all) => all.indexOf(t) === i);
    want.dated = !!(want.day || want.month || want.weekday >= 0);
    return want;
  }

  const onDay = (want, d) => (!want.day || d === want.day) && (!want.month || d.slice(0, 7) === want.month) && (want.weekday < 0 || App.date.dow(d) === want.weekday);

  /** How well a thing's words take the typed words: 0 where one is missing. Each word scores by where it is found. */
  function score(typed, places) {
    let total = 0;
    for (const w of typed) {
      let best = 0;
      places.forEach(function (p) {
        const hay = words(p.text);
        if (hay.some((x) => x === w)) best = Math.max(best, p.weight + 1);
        else if (hay.some((x) => x.indexOf(w) === 0)) best = Math.max(best, p.weight + 0.5);
        else if (w.length >= 3 && String(p.text).toLowerCase().indexOf(w) >= 0) best = Math.max(best, p.weight * 0.5);
      });
      if (!best) return 0;
      total += best;
    }
    return total;
  }

  // -------------------------------------------------------------------------------------------- the rows ----

  function fileRow(f, most, src) {
    const state = f.taken ? 'taken' : 'waiting';
    return {
      kind: 'file', id: f.name, title: f.name, mono: true, sub: src.name, enter: 'Open',
      label: f.name + ', ' + src.name + ', ' + fmt.day(f.day) + ', ' + fmt.plural(f.rows, 'row') + ', ' + kb(f.bytes) + (f.taken ? ', taken in' : ', waiting') + (f.fresh ? ', new' : ''),
      mark: paper(state, f.fresh),
      flags: [
        f.version > 1 ? h('span.cfs-flag', { title: 'Sent again' }, ico('refresh-cw', 12), label('v' + f.version)) : null,
        !f.onTime ? h('span.cfs-flag', { title: 'Late' }, ico('clock', 12), label('late')) : null,
      ].filter(Boolean),
      end: () => [
        label(fmt.day(f.day), 'cfs-day'),
        rowsBar(f.rows, most),
        h('span.cfs-size', null, kb(f.bytes)),
        h('span.cfs-state', { 'data-state': state }, f.taken ? ico('check', 12) : null, label(f.taken ? 'taken in' : 'waiting')),
      ],
      open: () => openFile(f.name),
    };
  }

  function sourceRow(src, files) {
    const waiting = files.filter((f) => !f.taken).length;
    const state = !files.length ? 'none' : src.taken ? 'taken' : 'waiting';
    const next = !files.length ? firstExpected(src.id) : null;
    return {
      kind: 'source', id: src.id, title: src.name, sub: src.from, subLabel: true, enter: 'Open',
      label: src.name + ', from ' + src.from + (state === 'none' ? ', no file yet' : state === 'taken' ? ', taken in' : ', ' + fmt.plural(waiting, 'file') + ' waiting'),
      mark: paper(state, files.some((f) => f.fresh)),
      end: () => state === 'none'
        ? h('span.cfs-due', null, ico('calendar', 12), label(next ? fmt.day(next) : 'none yet'))
        : [files.length > 1 ? strip(files) : null, state === 'taken'
          ? h('span.cfs-state', { 'data-state': 'taken' }, ico('check', 12), label('taken in'))
          : h('span.cfs-state', { 'data-state': 'waiting' }, h('b', null, fmt.n(waiting)), label('waiting'))],
      open: () => {
        const first = files.find((f) => !f.taken) || files[files.length - 1];
        if (first) openFile(first.name); else leaveTo(() => App.go('overview'));
      },
    };
  }

  function firstExpected(id) {
    let d = State.today().d;
    for (let i = 0; i < 14; i++, d = App.date.add(d, 1)) if (State.expects(id, d)) return d;
    return null;
  }

  const VIEWS = ['overview', 'pipeline', 'model', 'outputs', 'access', 'audit'];
  function viewRows() {
    const known = (window.Shell && window.Shell.views) || [];
    const here = App.route().view;
    return VIEWS.map(function (name) {
      const v = known.find((x) => x.name === name) || { name: name, title: name, icon: 'arrow-right' };
      return { kind: 'view', id: name, title: v.title, icon: v.icon, enter: 'Go', end: name === here ? () => h('span.cfs-here', null, label('here')) : null,
        open: () => leaveTo(() => { if (App.route().view !== name) App.go(name); }) };
    });
  }

  const notMine = (c) => c.id !== 'ask' && c.id !== 'ask.slash' && c.id.indexOf('go.') !== 0;
  const FIRST = ['new', 'decide', 'theme', 'shortcuts', 'contrast'];
  const rank = (c) => { const i = FIRST.indexOf(c.id); return i < 0 ? FIRST.length : i; };
  const COMMAND_ICON = { new: 'plus', decide: 's-paused', shortcuts: 'command' };
  const isDark = () => getComputedStyle(doc.documentElement).colorScheme === 'dark';
  function commandRow(c, typed) {
    const icon = c.id === 'theme' ? (isDark() ? 'sun' : 'moon') : COMMAND_ICON[c.id] || 'corner-down-right';
    return { kind: 'command', id: c.id, title: c.title, sub: typed && c.hint ? c.hint : null, icon: icon, enter: 'Run',
      end: c.keys ? () => Kit.keys(c.keys) : null, open: () => leaveTo(() => App.run(c.id)) };
  }

  // ------------------------------------------------------------------------------------------ the groups ----

  function filesBySource() {
    const all = State.arrived(), by = {};
    all.forEach((f) => { (by[f.source] = by[f.source] || []).push(f); });
    // each source's largest file so far, where its files differ in rows and it has sent two or more
    const most = {}, least = {}, sent = {};
    all.forEach((f) => { if (!(most[f.source] >= f.rows)) most[f.source] = f.rows; if (!(least[f.source] <= f.rows)) least[f.source] = f.rows; sent[f.source] = (sent[f.source] || 0) + 1; });
    Object.keys(sent).forEach((id) => { if (sent[id] < 2 || most[id] === least[id]) delete most[id]; });
    return { all: all, by: by, most: most };
  }

  function emptyGroups() {
    const got = filesBySource();
    const commands = App.commands().filter(notMine).sort((a, b) => rank(a) - rank(b));
    return [
      { id: 'sources', label: 'Sources', rows: State.sources().map((src) => sourceRow(src, got.by[src.id] || [])) },
      { id: 'go', label: 'Go to', rows: viewRows() },
      { id: 'do', label: 'Do', total: commands.length, rows: commands.slice(0, MOST).map((c) => commandRow(c, false)) },
    ];
  }

  function typedGroups(text) {
    const want = parse(text), got = filesBySource();
    const sources = State.sources(), byId = {};
    sources.forEach((x) => { byId[x.id] = x; });
    const files = got.all.filter((f) => onDay(want, f.day)).map(function (f) {
      const src = byId[f.source];
      const sc = want.text.length ? score(want.text, [{ text: f.name.replace(/_/g, ' '), weight: 3 }, { text: src.name, weight: 2 }, { text: src.from, weight: 1 }, { text: src.id.replace(/_/g, ' '), weight: 1 }]) : 1;
      return { f: f, src: src, sc: sc };
    }).filter((x) => x.sc > 0 && (want.text.length || want.dated))
      .sort((a, b) => b.sc - a.sc || (a.f.taken - b.f.taken) || (a.f.day < b.f.day ? 1 : a.f.day > b.f.day ? -1 : 0) || a.src.i - b.src.i || b.f.version - a.f.version);
    const found = want.text.length ? sources.map((src) => ({ src: src, sc: score(want.text, [{ text: src.name, weight: 3 }, { text: src.from, weight: 2 }, { text: src.id.replace(/_/g, ' '), weight: 2 }, { text: src.group, weight: 1 }]) }))
      .filter((x) => x.sc > 0).sort((a, b) => b.sc - a.sc || a.src.i - b.src.i) : [];
    const hits = want.text;
    const views = hits.length && !want.dated ? viewRows().filter((v) => score(hits, [{ text: v.title, weight: 1 }]) > 0) : [];
    const commands = want.dated ? [] : App.commands(text).filter(notMine).sort((a, b) => rank(a) - rank(b));
    const fileGroup = { id: 'files', label: 'Files', best: files.length ? files[0].sc : 0, total: files.length, rows: files.slice(0, MOST).map((x) => fileRow(x.f, got.most[x.f.source], x.src)) };
    const sourceGroup = { id: 'sources', label: 'Sources', best: found.length ? found[0].sc : 0, total: found.length, rows: found.slice(0, MOST).map((x) => sourceRow(x.src, got.by[x.src.id] || [])) };
    const firstFiles = want.dated || fileGroup.best > sourceGroup.best;
    return (firstFiles ? [fileGroup, sourceGroup] : [sourceGroup, fileGroup]).concat([
      { id: 'go', label: 'Go to', total: views.length, rows: views.slice(0, MOST) },
      { id: 'do', label: 'Commands', total: commands.length, rows: commands.slice(0, MOST).map((c) => commandRow(c, true)) },
    ]);
  }

  // ---------------------------------------------------------------------------------------------- the bar ----

  const bar = { root: null, box: null, input: null, list: null, count: null, enterWord: null, enterHint: null, items: [], active: -1, before: null };
  const isOpen = () => !!bar.root;

  function build() {
    bar.input = h('input.ask-input', { type: 'text', 'data-act': 'ask-input', placeholder: 'Search files, sources, views', role: 'combobox', 'aria-label': 'Search or ask',
      'aria-expanded': 'true', 'aria-controls': 'cfs-list', 'aria-autocomplete': 'list', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off',
      spellcheck: 'false', enterkeyhint: 'go', oninput: draw });
    const row = h('div.ask-in', null,
      h('span.ask-in-ico', { 'aria-hidden': 'true' }, ico('search', 18)),
      h('div.ask-field', null, bar.input),
      h('button.ask-esc', { type: 'button', tabindex: '-1', 'data-act': 'ask-close', 'aria-label': 'Close', onclick: close }, h('kbd', null, 'Esc'), ico('x', 20)));
    const scroll = Kit.scroll([], { class: 'ask-list' });
    bar.list = scroll.view;
    bar.list.id = 'cfs-list';
    bar.list.setAttribute('role', 'listbox');
    bar.list.setAttribute('aria-label', 'Results');
    bar.enterWord = h('span', null, 'Open');
    bar.enterHint = h('span.ask-hint', null, Kit.keys('Enter'), bar.enterWord);
    bar.escWord = h('span', null, 'Close');
    bar.count = h('div.sr', { role: 'status', 'aria-live': 'polite' });
    const view = h('div.ask-view', null, row, bar.count, h('div.ask-list-frame', null, scroll),
      h('div.ask-foot', { 'aria-hidden': 'true' }, h('span.ask-hint', null, Kit.keys('Up Down'), 'Move'), bar.enterHint, h('span.ask-hint', null, Kit.keys('Esc'), bar.escWord)));
    bar.box = h('div.ask-box', null, view);
    const scrim = h('div.k-scrim');
    bar.root = h('div.ask.cfs', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Search or ask', 'data-mode': 'list' }, scrim, bar.box);

    scrim.addEventListener('click', close);
    bar.list.addEventListener('pointermove', function (e) { const r = e.target.closest('[data-i]'); if (r) setActive(+r.dataset.i, 'pointer'); });
    // A press anywhere in the box but the input keeps the focus in the input.
    bar.box.addEventListener('mousedown', function (e) { if (e.target !== bar.input) e.preventDefault(); });
    bar.list.addEventListener('click', function (e) {
      const r = e.target.closest('[data-i]');
      if (!r) return;
      setActive(+r.dataset.i, 'pointer');
      openItem(bar.items[+r.dataset.i]);
    });
    bar.root.addEventListener('keydown', function (e) { onKey(e); e.stopPropagation(); });
    bar.root.addEventListener('keyup', (e) => e.stopPropagation());
    bar.root.addEventListener('wheel', function (e) { if (!bar.box.contains(e.target)) e.preventDefault(); }, { passive: false });
  }

  function open(text) {
    if (isOpen()) {
      if (typeof text === 'string') { bar.input.value = text; draw(); }
      bar.input.focus({ preventScroll: true });
      return;
    }
    Kit.dismiss();
    bar.before = doc.activeElement;
    build();
    doc.body.appendChild(bar.root);
    bar.input.value = typeof text === 'string' ? text : '';
    draw();
    bar.input.focus({ preventScroll: true });          // before the next key can arrive: it goes to the input
    Kit.enter(bar.box);
    doc.addEventListener('keydown', strayKey, true);
    doc.addEventListener('focusin', strayFocus, true);
  }

  function close() {
    if (!isOpen()) return;
    const root = bar.root, back = bar.before;
    doc.removeEventListener('keydown', strayKey, true);
    doc.removeEventListener('focusin', strayFocus, true);
    bar.root = bar.box = bar.input = bar.list = null;
    bar.items = [];
    bar.active = -1;
    bar.before = null;
    Kit.dismiss();
    Kit.leave(root);
    if (back && back !== doc.body && back.isConnected && typeof back.focus === 'function') back.focus({ preventScroll: true });
  }

  const toggle = () => { if (isOpen()) close(); else open(); };
  function leaveTo(fn) { close(); fn(); }
  function openFile(name) {
    leaveTo(function () {
      if (App.route().view !== 'overview') App.go('overview');
      App.emit('cf:open', { file: name });
    });
  }

  // ---------------------------------------------------------------------------------------------- the keys ----

  /** A key pressed while the focus is somewhere outside the bar: the bar hears it, and nothing under it does. */
  function strayKey(e) {
    if (!isOpen() || bar.root.contains(e.target)) return;
    onKey(e);
    e.stopPropagation();
  }
  /** The focus never leaves the bar while it is open. */
  function strayFocus(e) {
    if (!isOpen() || bar.root.contains(e.target)) return;
    bar.input.focus({ preventScroll: true });
  }

  function onKey(e) {
    if (e.isComposing || !isOpen()) return;
    const key = e.key;
    if ((e.ctrlKey || e.metaKey) && String(key).toLowerCase() === 'k') { e.preventDefault(); close(); return; }
    if (key === 'ArrowDown' || key === 'ArrowUp') { e.preventDefault(); move(key === 'ArrowDown' ? 1 : -1); }
    else if (key === 'Enter') { e.preventDefault(); openItem(bar.items[bar.active]); }
    else if (key === 'Tab') { e.preventDefault(); bar.input.focus({ preventScroll: true }); }
    else if (key === 'Escape') {
      e.preventDefault();
      if (bar.input.value) { bar.input.value = ''; draw(); } else close();
    } else if (doc.activeElement !== bar.input) {
      bar.input.focus({ preventScroll: true });       // a letter typed elsewhere goes into the input
    }
  }

  function move(by) {
    const n = bar.items.length;
    if (!n) return;
    setActive(bar.active < 0 ? (by > 0 ? 0 : n - 1) : (bar.active + by + n) % n, 'keys');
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
  }

  function reveal(i) {
    const list = bar.list, el = bar.items[i].el;
    if (i === 0) list.scrollTop = 0;
    else if (i === bar.items.length - 1) list.scrollTop = list.scrollHeight;
    else el.scrollIntoView({ block: 'nearest' });
  }

  function openItem(item) { if (item && typeof item.open === 'function') item.open(); }

  // ---------------------------------------------------------------------------------------------- the list ----

  function draw() {
    if (!isOpen()) return;
    const text = bar.input.value.trim();
    const groups = (text ? typedGroups(text) : emptyGroups()).filter((g) => g.rows.length);
    const hits = text ? parse(text).text : [];
    bar.items = [];
    bar.active = -1;
    const kids = groups.map((g) => groupEl(g, hits));
    if (!kids.length) kids.push(h('div.ask-none.cfs-none', { role: 'status' },
      h('span.ask-none-ico', null, Kit.tile('search', { size: 'lg' })),
      h('p.ask-none-said', null, 'Nothing found')));
    App.put(bar.list, kids);
    bar.list.scrollTop = 0;
    setActive(bar.items.length ? 0 : -1);
    bar.escWord.textContent = text ? 'Clear' : 'Close';
    bar.count.textContent = bar.items.length ? fmt.plural(bar.items.length, 'row') : 'Nothing found';
  }

  function groupEl(g, hits) {
    const id = 'cfs-g-' + g.id;
    return h('div.ask-group', { role: 'group', 'aria-labelledby': id },
      h('div.ask-group-head', { id: id }, h('span', null, g.label), g.total > g.rows.length ? h('span.ask-group-more', null, g.rows.length + ' of ' + fmt.n(g.total)) : null),
      g.rows.map((item) => rowEl(item, hits)));
  }

  /** The matched letters, heavier. */
  function lit(text, hits) {
    text = String(text);
    const ws = hits.filter((w) => w.length > 1 || /\d/.test(w)).sort((a, b) => b.length - a.length);
    if (!ws.length) return text;
    const low = text.toLowerCase(), out = [];
    let at = 0;
    while (at < text.length) {
      let next = -1, len = 0;
      ws.forEach(function (w) { const i = low.indexOf(w, at); if (i >= 0 && (next < 0 || i < next)) { next = i; len = w.length; } });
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
    const end = typeof item.end === 'function' ? item.end() : item.end;
    item.el = h('div.ask-row.cfs-row', { id: 'cfs-row-' + i, role: 'option', 'aria-selected': 'false', 'data-i': i, 'aria-label': item.label || null,
      'data-act': 'ask-row', 'data-kind': item.kind, 'data-id': item.id },
      h('span.ask-row-ico', null, item.mark || ico(item.icon)),
      h('span.ask-row-text', null,
        h('span.ask-row-title', { class: item.mono ? 'cfs-mono' : null }, lit(item.title, hits)),
        item.flags && item.flags.length ? h('span.cfs-flags', null, item.flags) : null,
        item.sub ? h('span.ask-row-sub', { class: item.subLabel ? 'cfs-from' : null }, lit(item.sub, hits)) : null),
      end ? h('span.ask-row-end', null, end) : null);
    return item.el;
  }

  // ------------------------------------------------------------------------------------------ registration ----

  App.command({ id: 'ask', title: 'Search or ask', keys: 'Ctrl K', run: toggle });
  App.command({ id: 'ask.slash', title: 'Search or ask', keys: '/', run: () => open() });
  App.on('ask:open', function (e) { open(e && typeof e.text === 'string' ? e.text : ''); });
  // The bar is about the page as it stands: when the page moves on under it, it closes; when the data changes, it is drawn again.
  App.on('route', close);
  App.on('scenario', close);
  State.on('change', function () { if (isOpen()) draw(); });
})();
