// js/views/model.js: App.view('model'), the Data model. What the estate's data is about, as a map first.
//
// What it holds: from 960 px a dotted canvas with the kinds of thing as large nodes (icon, count, a mark a file in
// its state on the map's day, and by name the files that have something to say that day), one line between two kinds
// with the words of their relations on it (a join no relation names is dashed, and shows its column once its line is
// lit; a relation still to come is dashed with a flag and its day), a small loop on a kind that relates to itself,
// one header card (the count of kinds and files, one line about the day, a search field) and, on a press, a card
// beside the kind (what a row is, each relation as a sentence, its files as rows with their month). Pointing at a
// kind lights it, its relations and the kinds at their other end; the rest steps back. Below 960 px: the same as a
// list of cards. A flow being built (State.model().draft) is drawn dashed, and the files it reads are ringed.
//
// How it is called: App.go('model', { kind, file }). `kind` opens that kind's card; `file` marks a file in it (and
// opens the kind it belongs to where none is named). The map's day is today where today waits, else the day on screen (State's own); an earlier day that waits is the header's line.
// Every figure, name and sentence is State's (State.model, State.verdict, State.files, State.file); the short words
// on a line are a relation's own name, with "is" before a passive one ("owned by" reads "is owned by").
//
// What it opens: App.openPanel({ kind: 'file', id, date }) from a file's mark, chip or row (the frame's panel
// floats over the right of the canvas, and the map slides to keep the kind in view); App.go('audit', { entry })
// from a relation that a dated change brought; App.go('new') from the draft.
//
// Keys: Enter on a kind opens its card and takes the keyboard into it; Esc closes the card and gives the keyboard
// back to the kind; the arrow keys move along a kind's file marks; Esc in the search field empties it.
//
// Hooks for the walkthroughs (data-act):
//   kind (data-kind)           a kind's node on the map, a kind's card in the list: opens (or closes) what it holds
//   relation (data-relation)   the words on a line, "from>name>to": opens the sentence and the files that carry it
//                              (a join's words can be pressed once its line is lit: point at one of its kinds first)
//   model-file (data-file)     a file's mark, chip or row: opens the file's panel
//   model-search               the search field of the header card
//   model-today (data-file)    the header card's line about the day: opens the kind of the file it names
//   model-loop (data-kind)     the loop of a kind that relates to itself: opens those relations
//   model-draft                the flow being built: back to the builder
//   kind-close                 the X of a kind's card (Esc does the same)
//   (in a kind's card the two tabs are the kit's: [data-tab=relations], [data-tab=files])
(function () {
  'use strict';

  const App = window.App, State = window.State, Kit = window.Kit;
  const h = App.h, svg = App.svg, fmt = App.fmt;

  // ------------------------------------------------------------------------------------------------- words ----

  // The data names a kind's mark ('org', 'app'); these are the drawings icons.js has for them.
  const KIND_ICONS = { org: 'network', person: 'user', app: 'app-window', platform: 'server', control: 'shield-check' };
  const iconOf = (kind) => KIND_ICONS[kind.icon] || 'shapes';

  /** "an application", "a unit": by the sound a word starts with, as far as these words go. */
  const article = (word) => (/^(?:[aeio]|u(?!ni|s[aei]))/i.test(word) ? 'an' : 'a');
  const relId = (r) => r.from + '>' + r.name + '>' + r.to;
  /** A join no relation of the data model names: the data calls every one of them "about". */
  const unnamed = (r) => r.name === 'about';

  /** A relation's name as it reads between two kinds: "owned by" is "is owned by", "runs on" stays. */
  function verbOf(name) {
    return /s$/.test(name.split(' ')[0]) ? name : 'is ' + name;
  }
  /** The same said of many: "check", "are evidence for". */
  function verbOfMany(name) {
    const first = name.split(' ')[0];
    return /s$/.test(first) ? first.replace(/s$/, '') + name.slice(first.length) : 'are ' + name;
  }

  /** A relation as a sentence about one row, the same from either end: "Each application is owned by a unit". */
  function sentenceOf(rel, M) {
    if (unnamed(rel)) return rel.label;                                  // State's own: "Cloud assets name an application"
    const from = M.kindById[rel.from], to = M.kindById[rel.to];
    if (!from || !to) return rel.label;
    if (rel.via.length > 1) {                                            // told through many files: say how many
      const files = rel.via.every((v) => !v.column);                     // the files themselves, not a column of theirs
      const subject = files ? fmt.plural(rel.via.length, 'file') : fmt.n(rel.via.length) + ' ' + from.many;
      return subject + ' ' + verbOfMany(rel.name) + ' ' + to.many;
    }
    const file = M.fileById[rel.via[0] && rel.via[0].file];
    const subject = file && file.id !== from.file && file.noun ? file.noun.one : from.one;
    const other = rel.from === rel.to && subject === to.one ? 'another' : article(to.one);
    return 'Each ' + subject + ' ' + verbOf(rel.name) + ' ' + other + ' ' + to.one;
  }

  /** The few words written on the map: the relation's name, or the column of a join nothing names. */
  function shortOf(rel) {
    if (!unnamed(rel)) return verbOf(rel.name);
    const columns = rel.via.map((v) => v.column).filter((c, i, all) => c && all.indexOf(c) === i);
    return columns.join(', ') || rel.label;
  }

  /** How a file's rows are told: "One row of CMDB is one application". */
  const rowSaid = (file) => 'One row of ' + file.name + ' is ' + String(file.one || '').split(':')[0];

  // -------------------------------------------------------------------------------------------- what to draw ----

  /** Everything the view draws, read from State once a draw. */
  function read() {
    const v = State.verdict(), today = State.today();
    const day = v.paused && v.day.isToday ? v.day.d : today.shown.d;     // today where it waits, else the day on screen (State's own)
    const model = State.model(day);
    const M = { v, today, day, model, kindById: {}, fileById: {}, kindOfFile: {}, strips: {} };
    model.kinds.forEach(function (k) {
      M.kindById[k.id] = k;
      k.files.forEach(function (f) { M.fileById[f.id] = f; M.kindOfFile[f.id] = k.id; });
    });
    State.files(day, App.date.month(day)).forEach(function (f) { M.strips[f.id] = f.strip; });
    M.files = model.kinds.reduce((all, k) => all.concat(k.files), []);
    M.relations = model.relations.filter((r) => M.kindById[r.from] && M.kindById[r.to]);
    M.pairs = pairsOf(M.relations);
    M.draft = model.draft && model.draft.files.length ? model.draft : null;
    M.build = M.draft && State.build && State.build.get ? State.build.get() : null;
    return M;
  }

  /** The relations by the two kinds they join: one line a pair. A kind with itself is a pair too (self). */
  function pairsOf(relations) {
    const pairs = [], byKey = {};
    relations.forEach(function (r) {
      const key = r.from === r.to ? r.from : [r.from, r.to].sort().join('|');
      if (!byKey[key]) pairs.push(byKey[key] = { key: key, a: r.from, b: r.to, self: r.from === r.to, rels: [] });
      byKey[key].rels.push(r);
    });
    // on a line the named relations come first, in force before coming; the joins nothing names last
    const rank = (r) => (unnamed(r) ? 2 : r.coming ? 1 : 0);
    pairs.forEach((p) => p.rels.sort((x, y) => rank(x) - rank(y)));
    return pairs;
  }

  const relationsOf = (M, kindId) => M.relations.filter((r) => r.from === kindId || r.to === kindId);
  /** The dated change that brought a relation, where there is one. */
  function changeOf(rel) {
    if (!rel.since) return null;
    return State.changes().find((c) => c.from === rel.since && (c.edits || []).indexOf('setLink') >= 0) || null;
  }
  /** A file's tone as a mark takes it: rose only while its day waits, amber unusual, ink for what held and is decided. */
  function toneOf(file) {
    if (file.tone === 'bad') return 'bad';
    if (file.tone === 'warn') return 'warn';
    return file.state === 'held' || file.state === 'kept' || file.state === 'waited' ? 'ink' : '';
  }
  /** Whether a file has something to say on the map's day. */
  const off = (file) => ['fine', 'fixed', 'awaited', 'toCome', 'notArrived'].indexOf(file.state) < 0;

  // ------------------------------------------------------------------------------------------------ the view ----

  const S = { el: null, params: {}, M: null, query: '', hover: null, tab: null, map: null, wide: null, stop: [] };

  const wideNow = () => window.matchMedia('(min-width: 960px)').matches;
  const openFile = (id) => App.openPanel({ kind: 'file', id: id, date: S.M.day });
  /** Open a kind's card, or close it: one place on the page, so it takes the place of the step on screen. */
  function showKind(kind, file) {
    const params = {};
    if (kind) params.kind = kind;
    if (file) params.file = file;
    App.go('model', params, { replace: true });
  }
  /** The kind whose card is open: the one named, else the one that holds the file named. */
  function chosenKind() {
    const p = S.params, M = S.M;
    if (p.kind && M.kindById[p.kind]) return p.kind;
    if (p.file && M.kindOfFile[p.file]) return M.kindOfFile[p.file];
    return null;
  }

  function draw() {
    const el = S.el;
    const held = el.querySelector('.dm-search input'), typing = !!held && document.activeElement === held;
    S.M = read();
    S.wide = wideNow();
    S.hover = null;
    Kit.dismiss();
    if (S.map) { S.map.stop(); S.map = null; }
    window.Shell.viewMode(S.wide ? 'canvas' : 'page');
    window.Shell.panelMode('float');
    window.Shell.bar({});
    if (S.wide) App.put(el, drawMap(S.M)); else App.put(el, drawList(S.M));
    if (typing) { const input = el.querySelector('.dm-search input'); if (input) { input.focus(); input.setSelectionRange(input.value.length, input.value.length); } }
  }

  // ------------------------------------------------------------------------------------- the header: one card ----

  /** The count of kinds and files, in two tones. */
  function titleOf(M) {
    return h('h1.t-page.dm-title', null,
      h('b', null, fmt.plural(M.model.kinds.length, 'kind') + '.'), ' ',
      h('span', null, fmt.plural(M.files.length, 'file') + '.'));
  }

  /** One line about the map's day: the file its verdict names and what it is evidence for, else the day's own word. */
  function todayLine(M) {
    const v = M.v, mine = v.day.d === M.day;                               // the verdict may be about a day with no files yet
    const before = v.paused && !mine;                                      // an earlier day still waits: it is the line
    const file = (mine || before) && v.cause && v.cause.file ? M.fileById[v.cause.file] : null;
    const dayWord = mine && v.day.isToday ? 'Today' : before ? v.lead : M.model.label;
    if (!file) {
      const day = State.day(M.day);
      return h('div.dm-today', null,
        h('span.dm-today-mark', null, Kit.state.day(day, { bare: true })),
        h('span.dm-today-text', null, h('b', null, (mine && (v.detail || v.lead)) || day.said), h('span', null, dayWord)));
    }
    const kind = M.kindById[M.kindOfFile[file.id]];
    const evidence = M.relations.find((r) => !unnamed(r) && r.via.some((x) => x.file === file.id && !x.column));
    const about = evidence && file.controlName ? evidence.name + ' ' + file.controlName : kind.name;
    const row = h('button.dm-today', { type: 'button', 'data-act': 'model-today', 'data-file': file.id, onclick: () => showKind(kind.id, file.id) },
      h('span.dm-today-mark', null, before ? Kit.state.day(State.day(v.day.d), { bare: true }) : Kit.state.thing(file, { bare: true, now: file.tone === 'bad', wash: false })),
      h('span.dm-today-text', null, h('b', null, v.cause.human || file.name), h('span', null, dayWord + ' · ' + about)),
      Kit.icon('chevron-right', { size: 16 }));
    row.addEventListener('pointerenter', () => hover({ kind: kind.id }));
    row.addEventListener('pointerleave', () => hover(null));
    return row;
  }

  /** The search field, and under it what it found: kinds first, then files. */
  function searchOf(M) {
    const results = h('div.dm-results', { 'aria-live': 'polite' });
    const field = Kit.input({
      icon: 'search', placeholder: 'Find a kind or a file', label: 'Find a kind or a file', value: S.query, act: 'model-search',
      onInput: (text) => { S.query = text; found(); },
      onEnter: () => { const first = results.querySelector('.k-row'); if (first) first.click(); },
    });
    field.input.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !S.query) return;
      e.preventDefault(); e.stopPropagation();
      field.input.value = S.query = '';
      found();
    });
    function found() {
      const hits = matches(S.M, S.query);
      App.put(results, !S.query.trim() ? null : !hits.length ? h('p.dm-none', null, 'Nothing matches “' + S.query.trim() + '”') : h('div.k-list', null, hits.slice(0, 6).map(resultRow)));
      relight();
    }
    const wrap = h('div.dm-search', null, field, results);
    wrap.refresh = found;
    return wrap;
  }
  function resultRow(hit) {
    const M = S.M;
    if (hit.kind) {
      return Kit.row({ icon: iconOf(hit.kind), title: hit.kind.name, sub: fmt.n(hit.kind.count) + ' ' + hit.kind.many, chevron: true, onClick: () => showKind(hit.kind.id) });
    }
    const kind = M.kindById[M.kindOfFile[hit.file.id]];
    return Kit.row({ icon: 's-file', title: hit.file.name, sub: kind.name + ' · ' + hit.file.flowName, chevron: true,
      end: off(hit.file) ? Kit.state.thing(hit.file, { bare: true, size: 'sm', now: hit.file.tone === 'bad', wash: false }) : null,
      onClick: () => showKind(kind.id, hit.file.id) });
  }
  /** The kinds and files a text finds: every word of it in a name. */
  function matches(M, text) {
    const words = String(text || '').toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const has = (hay) => words.every((w) => hay.toLowerCase().indexOf(w) >= 0);
    const kinds = M.model.kinds.filter((k) => has(k.name + ' ' + k.one + ' ' + k.many)).map((kind) => ({ kind: kind }));
    const files = M.files.filter((f) => has(f.name + ' ' + f.id + ' ' + (f.controlName || ''))).map((file) => ({ file: file }));
    return kinds.concat(files);
  }

  // ------------------------------------------------------------------------------------------- a kind's parts ----

  /** A file as a small mark: the file's own glyph, in its state on the map's day. */
  function fileMark(file) {
    const mark = h('button.dm-mark', {
      type: 'button', 'data-act': 'model-file', 'data-file': file.id, 'data-state': file.state, 'data-tone': toneOf(file) || null,
      'data-chosen': S.params.file === file.id ? '' : null,
      'aria-label': file.name + (file.word ? ', ' + file.word : ''), tabindex: '-1', onclick: () => openFile(file.id),
    }, Kit.icon('s-file', { size: 14 }));
    return mark;
  }
  /** A kind's files as a row of marks; the arrow keys move along it. */
  function fileMarks(kind) {
    const marks = kind.files.map(fileMark);
    if (marks[0]) marks[0].setAttribute('tabindex', '0');
    // up to eight in a row; more stand in two rows
    const cols = marks.length <= 8 ? marks.length : Math.ceil(marks.length / 2);
    const row = h('div.dm-marks', { role: 'group', 'aria-label': 'The files that describe ' + kind.name, style: { '--cols': cols } }, marks);
    row.addEventListener('keydown', function (e) {
      const at = marks.indexOf(document.activeElement);
      const to = e.key === 'ArrowRight' ? at + 1 : e.key === 'ArrowLeft' ? at - 1 : e.key === 'ArrowDown' ? at + cols : e.key === 'ArrowUp' ? at - cols
        : e.key === 'Home' ? 0 : e.key === 'End' ? marks.length - 1 : -1;
      if (at < 0 || to < 0 || to >= marks.length) return;
      e.preventDefault();
      marks.forEach((m, i) => m.setAttribute('tabindex', i === to ? '0' : '-1'));
      marks[to].focus();
    });
    Kit.hovercard(row, (card, mark) => filePreview(S.M.fileById[mark.getAttribute('data-file')]), { within: '.dm-mark', placement: 'bottom', width: 296 });
    return row;
  }
  /** What a file's mark shows when pointed at: its picture first, then one sentence. */
  function filePreview(file) {
    if (!file) return null;
    const full = State.file(file.id, S.M.day) || file;
    const Charts = window.Charts;
    const pic = Charts && full.picture ? Charts.picture(full, { size: 'card' }) : null;
    const said = full.said || (file.rows !== null && file.rows !== undefined ? fmt.n(file.rows) + ' ' + (file.rows === 1 ? file.noun.one : file.noun.many) : null);
    return [
      h('div.k-hc-top', null, h('span', null, file.flowName), off(file) || file.state === 'awaited' ? Kit.state.thing(file, { size: 'sm', now: file.tone === 'bad' }) : null),
      h('div.k-hc-title', null, file.name),
      pic ? h('div.k-hc-pic', null, pic) : null,
      said ? h('div.k-hc-text', null, said) : null,
      h('div.k-hc-foot', null, h('span', null, file.controlName || rowSaid(file)), Kit.keys('Enter')),
    ];
  }
  /** The files of a kind that have something to say on the day, each named: the only words in a node but its name. */
  function offChips(kind) {
    const chips = kind.files.filter(off).map(function (file) {
      const chip = h('button.dm-off', { type: 'button', 'data-act': 'model-file', 'data-file': file.id, onclick: () => openFile(file.id) },
        Kit.state.thing(file, { size: 'sm', word: file.name, now: file.tone === 'bad' }));
      Kit.tip(chip, file.word + ' · ' + S.M.model.label);
      return chip;
    });
    return chips.length ? h('div.dm-offs', null, chips) : null;
  }

  /**
   * A kind's month as one strip: each day the worst of what its files did that day (rose only where a file holds a
   * day that waits now, as State's own tone says). Its readout names the file. Null for a kind whose files have no
   * month (a fixed file, one described ahead of its data).
   */
  const RANK = (e) => (e.tone === 'bad' ? 5 : e.tone === 'warn' ? 4 : e.state === 'held' || e.state === 'refused' ? 3
    : e.state === 'toCome' || e.state === 'notArrived' ? -1 : e.state === 'fine' || e.state === 'fixed' ? 0 : 1);
  function kindDays(kind) {
    const M = S.M;
    const strips = kind.files.filter((f) => M.strips[f.id]).map((f) => ({ file: f, days: M.strips[f.id] }));
    if (!strips.length) return null;
    return strips[0].days.map(function (first, i) {
      const all = strips.map((x) => ({ file: x.file, e: x.days[i] || first }));
      const worst = all.reduce((a, x) => (RANK(x.e) > RANK(a.e) ? x : a), all[0]);
      const off = all.filter((x) => RANK(x.e) > 0);
      const who = off.length ? (off.length > 1 ? worst.file.name + ' and ' + fmt.plural(off.length - 1, 'more') : worst.file.name) + ': ' : '';
      return { d: first.d, dom: first.dom, isToday: first.isToday, state: worst.e.state, tone: worst.e.tone, word: who + (worst.e.word || '') };
    });
  }
  function kindStrip(kind, opts) {
    const Charts = window.Charts, days = Charts && Charts.strip ? kindDays(kind) : null;
    if (!days) return null;
    const label = kind.name + ': its files each day of ' + fmt.monthName(S.M.day);
    return h('div.dm-kstrip', { role: 'img', 'aria-label': label },
      Charts.strip(days, Object.assign({ height: 16, keys: false, today: S.M.day }, opts || {})));
  }

  /** A relation's words as they stand on a line: a few words and which way they read. */
  function relLabel(rel, way) {
    const M = S.M, join = unnamed(rel);
    const arrow = Kit.icon({ right: 'arrow-right', left: 'arrow-left', up: 'arrow-up', down: 'arrow-down' }[way] || 'arrow-right', { size: 12 });
    const words = h('span', { class: join ? 'mono' : null }, shortOf(rel));
    const el = h('button.dm-rel', {
      type: 'button', 'data-act': 'relation', 'data-relation': relId(rel), 'data-is': join ? 'join' : rel.coming ? 'coming' : 'named', 'aria-label': sentenceOf(rel, M),
    },
      rel.coming ? Kit.icon('flag', { size: 12 }) : null,
      way === 'left' ? arrow : null, words, way === 'left' ? null : arrow,
      rel.coming ? h('span.dm-rel-day', null, fmt.wd(rel.since)) : null);
    Kit.tip(el, sentenceOf(rel, M) + (rel.coming ? ', from ' + fmt.day(rel.since) : ''));
    el.addEventListener('click', () => relPopover(el, [rel]));
    return el;
  }

  /** A change in the audit log: its own entry in the record, by what the entry says it is about. */
  function toChange(change) {
    const entry = State.record().find((e) => e.kind === 'change' && e.change === change.id);
    App.go('audit', entry ? { entry: entry.id } : { side: 'changes' });
  }

  /** What a relation's words open: the sentence, and the files that carry it (many of them wait behind a fold). */
  function relPopover(anchor, rels) {
    const M = S.M;
    const fileRow = function (rel, via) {
      const file = M.fileById[via.file];
      const join = M.model.joins.find((j) => j.from === via.file && j.rel === rel.name && (j.column || null) === (via.column || null));
      const to = join ? M.fileById[join.to] : null;
      const row = Kit.row({ icon: 's-file', title: file ? file.name : via.file, dense: !via.column, act: 'model-file',
        sub: via.column ? h('span.mono', null, via.column + (to && to.id !== via.file ? ' → ' + to.name : '')) : null,
        onClick: file ? () => openFile(file.id) : null });
      row.setAttribute('data-file', via.file);
      return row;
    };
    Kit.popover(anchor, function () {
      return rels.map(function (rel) {
        const change = changeOf(rel);
        const rows = h('div.k-list', null, rel.via.map((via) => fileRow(rel, via)));
        return h('div.dm-pop', null,
          h('p.dm-pop-said', { 'data-is': unnamed(rel) ? 'join' : rel.coming ? 'coming' : 'named' }, sentenceOf(rel, M)),
          rel.since ? h('p.dm-pop-since', null, Kit.icon('flag', { size: 12 }), h('span', null, (rel.coming ? 'From ' : 'Since ') + fmt.day(rel.since)),
            change && App.view('audit') ? Kit.link('The change', { arrow: true, onClick: () => toChange(change) }) : null) : null,
          h('div.dm-pop-files', null, rel.via.length > 4 ? Kit.fold(fmt.plural(rel.via.length, 'file'), rows) : rows));
      });
    }, { label: sentenceOf(rels[0], M), width: 320, placement: 'bottom' });
  }

  // ------------------------------------------------------------------------------------------ the kind's card ----

  /** The sentences of a kind's relations, each with the way it reads from this kind and the column that carries it. */
  function relationList(kind, onPoint) {
    const M = S.M;
    const rank = (r) => (unnamed(r) ? 2 : r.from === r.to ? 1 : 0);          // between two kinds first, then with itself, then the joins nothing names
    return h('ul.dm-sentences', null, relationsOf(M, kind.id).slice().sort((x, y) => rank(x) - rank(y)).map(function (rel) {
      const self = rel.from === rel.to, out = rel.from === kind.id;
      const via = rel.via.length === 1 ? rel.via[0] : null, file = via ? M.fileById[via.file] : null;
      const li = h('li', { 'data-is': unnamed(rel) ? 'join' : rel.coming ? 'coming' : 'named', 'data-relation': relId(rel) },
        Kit.icon(self ? 'rotate-cw' : out ? 'arrow-right' : 'arrow-left', { size: 14 }),
        h('span.dm-sentence', null,
          h('span', null, sentenceOf(rel, M)),
          rel.since ? h('small', null, Kit.icon('flag', { size: 12 }), (rel.coming ? 'From ' : 'Since ') + fmt.day(rel.since)) : null,
          onPoint && file && via.column ? h('small.mono', null, file.name + ' · ' + via.column) : null));
      if (onPoint) {
        li.addEventListener('pointerenter', () => onPoint(rel));
        li.addEventListener('pointerleave', () => onPoint(null));
      }
      return li;
    }));
  }

  /** A kind's files as rows: its name, what it is evidence for (or its flow), its month as a strip, its rows today. */
  function fileRows(kind) {
    const M = S.M, Charts = window.Charts;
    return h('div.k-list.dm-rows', null, kind.files.map(function (file) {
      const strip = Charts && M.strips[file.id] ? h('span.dm-row-strip', null, Charts.strip(M.strips[file.id], { height: 14, today: false, keys: false }))
        : file.fixed ? Kit.state.thing(file, { size: 'sm' }) : null;
      const row = Kit.row({
        mark: off(file) || file.state === 'awaited' ? Kit.state.thing(file, { bare: true, size: 'sm', now: file.tone === 'bad', wash: false }) : Kit.icon('s-file', { size: 16 }),
        title: file.name, sub: file.controlName || file.flowName, act: 'model-file',
        end: [strip, h('span.dm-row-n.num', null, file.rows === null || file.rows === undefined ? file.word : fmt.n(file.rows))],
        selected: S.params.file === file.id, onClick: () => openFile(file.id),
      });
      row.setAttribute('data-file', file.id);
      return row;
    }));
  }

  /** What a row of a kind's own file is, and its key. */
  function rowLine(own) {
    return h('p.dm-card-row', null, Kit.icon('rows-3', { size: 14 }),
      h('span', null, h('span', null, rowSaid(own)), own.key.length ? h('small', null, 'Key ', h('span.mono', null, own.key.join(', '))) : null));
  }

  /** The card a press on a kind opens beside it: what a row is, then its relations and its files, a tab each. */
  function kindCard(kind, onResize) {
    const own = kind.files.find((f) => f.id === kind.file);
    const close = Kit.button('Close', { kind: 'ghost', icon: 'x', iconOnly: true, sm: true, act: 'kind-close', keys: 'Esc', onClick: () => showKind(null) });
    const parts = {
      relations: () => relationList(kind, (rel) => hover(rel ? { rel: rel } : null)),
      files: () => fileRows(kind),
    };
    let tab = S.params.file && kind.files.some((f) => f.id === S.params.file) ? 'files' : S.tab || 'relations';
    const body = h('div.dm-card-part', null, parts[tab]());
    const tabs = Kit.tabs({
      label: kind.name, value: tab,
      tabs: [{ id: 'relations', label: 'Relations', count: relationsOf(S.M, kind.id).length }, { id: 'files', label: 'Files', count: kind.files.length }],
      onChange: function (id) {
        S.tab = tab = id;
        Kit.swap(body, () => { App.put(body, parts[id]()); if (onResize) onResize(); });
      },
    });
    return h('section.k-float.dm-card', { role: 'dialog', 'aria-label': kind.name, 'data-kind': kind.id },
      h('header.dm-card-head', null,
        Kit.tile(iconOf(kind), { size: 'xl' }),
        h('div.dm-card-name', null, h('h2', null, kind.name), h('p', null, h('b.num', null, fmt.n(kind.count)), ' ', kind.count === 1 ? kind.one : kind.many, ' · ', S.M.model.label)),
        close),
      own ? h('div.dm-card-said', null, rowLine(own)) : null,
      h('div.dm-card-tabs', null, tabs),
      Kit.scroll(body, { class: 'dm-card-body' }));
  }

  // ------------------------------------------------------------------------------------------------- the map ----

  // Where each kind stands: [along, across]. "Along" is the way most relations read (a control checks an
  // application, which runs on a platform): left to right in a wide window, top to bottom in a narrower one.
  const SLOTS = { control: [0, 0], application: [1, 0], platform: [2, 0], person: [0, 1], org_unit: [1, 1] };
  const SPARE = [[2, 1], [3, 0], [3, 1], [4, 0], [4, 1], [5, 0], [5, 1]];     // the draft, and a kind this file does not know
  const WIDE_FROM = 912;                 // px of canvas from which the map lies on its side: three nodes and the words between them
  const PANEL = 412;                     // what the frame's floating panel covers at the right

  function slotsOf(M) {
    const slots = {}, spare = SPARE.slice();
    M.model.kinds.forEach((k) => { slots[k.id] = SLOTS[k.id] || spare.shift(); });
    if (M.draft) slots['@draft'] = spare.shift();
    return slots;
  }

  /** A kind's count as its figure, with what it counts said once beside it. */
  function figureOf(kind) {
    return h('span.dm-kind-fig', null, h('span.t-fig.t-fig-24', null, fmt.n(kind.count)), h('span', null, kind.count === 1 ? kind.one : kind.many));
  }

  function kindNode(kind) {
    const M = S.M;
    const main = h('button.dm-kind-main', { type: 'button', 'data-act': 'kind', 'data-kind': kind.id, 'aria-expanded': 'false', onclick: () => showKind(chosenKind() === kind.id ? null : kind.id) },
      Kit.tile(iconOf(kind), { size: 'xl' }),
      h('span.dm-kind-text', null, h('b', null, kind.name), figureOf(kind)));
    const loops = M.pairs.find((p) => p.self && p.a === kind.id);
    const loop = loops ? h('button.dm-loop', { type: 'button', 'data-act': 'model-loop', 'data-kind': kind.id, 'data-is': loops.rels.every(unnamed) ? 'join' : 'named',
      'aria-label': loops.rels.map((r) => sentenceOf(r, M)).join('. ') }, loopDrawing()) : null;
    if (loop) {
      Kit.tip(loop, loops.rels.map((r) => sentenceOf(r, M)).join(' · '));
      loop.addEventListener('click', () => relPopover(loop, loops.rels));
    }
    const node = h('div.dm-kind', { 'data-kind': kind.id },
      h('div.k-card.k-card-flush.k-card-go', null, h('div.dm-kind-in', null, main, h('div.dm-kind-foot', null, fileMarks(kind), kindStrip(kind), offChips(kind)))), loop);
    node.addEventListener('pointerenter', () => hover({ kind: kind.id }));
    node.addEventListener('pointerleave', () => hover(null));
    node.addEventListener('focusin', () => hover({ kind: kind.id }));
    node.addEventListener('focusout', () => hover(null));
    return node;
  }

  /** A kind that relates to itself: a small arc that leaves its edge and comes back, with an arrow head. */
  function loopDrawing() {
    return svg('svg', { width: 44, height: 20, viewBox: '0 0 44 20', 'aria-hidden': 'true' },
      svg('path', { class: 'dm-loop-arc', d: 'M8.5,20 V9.5 a5,5 0 0 1 5,-5 h17 a5,5 0 0 1 5,5 V18' }),
      svg('path', { class: 'dm-loop-head', d: 'M32,14.5 L35.5,18.5 L39,14.5' }));
  }

  /** The flow being built, dashed: its name, its files, what it will give. */
  function draftNode(M) {
    const draft = M.draft, name = (M.build && M.build.name) || 'A new flow';
    const node = h('button.dm-draft', { type: 'button', 'data-act': 'model-draft', 'aria-label': 'Draft: ' + name,
      onclick: () => { if (App.view('new')) App.go('new', M.build && M.build.mode ? { mode: M.build.mode } : {}); } },
      h('span.dm-draft-head', null, Kit.icon('s-flow', { size: 16 }), h('b', null, name), Kit.chip('Draft', { kind: 'line' })),
      h('span.dm-draft-line', null,
        h('span.dm-draft-files', null, draft.files.map((f) => h('span.dm-mark', { 'data-state': 'awaited', 'data-file': f.id }, Kit.icon('s-file', { size: 14 })))),
        h('span', null, fmt.plural(draft.files.length, 'file'))),
      draft.output ? h('span.dm-draft-line', null, Kit.icon('arrow-right', { size: 12 }), Kit.icon('s-output', { size: 14 }), h('span.mono', null, draft.output.name)) : null);
    Kit.tip(node, 'Reads ' + fmt.list(draft.files.map((f) => f.name)));
    node.addEventListener('pointerenter', () => hover({ draft: true }));
    node.addEventListener('pointerleave', () => hover(null));
    node.addEventListener('focus', () => hover({ draft: true }));
    node.addEventListener('blur', () => hover(null));
    return node;
  }

  function drawMap(M) {
    const slots = slotsOf(M);
    const wires = svg('svg.dm-wires', { 'aria-hidden': 'true' });
    const nodes = {};
    M.model.kinds.forEach((k) => { nodes[k.id] = kindNode(k); });
    const draft = M.draft ? draftNode(M) : null;
    const labels = h('div.dm-labels');
    const scene = h('div.dm-scene', null, wires, Object.keys(nodes).map((id) => nodes[id]), draft, labels);
    const canvas = h('div.dm-canvas', null, scene);
    const search = searchOf(M);
    const head = h('header.k-float.dm-head', null, titleOf(M), todayLine(M), search);
    const cardHost = h('div.dm-card-host');
    const root = h('div.dm.dm-map', null, head, canvas, cardHost);      // the header card first: it is where the keyboard starts

    let upright = null;

    /** Put every node in its place for the room there is, then draw the lines between them. */
    function layout() {
      const W = canvas.clientWidth, H = canvas.clientHeight;
      if (!W || !H) return;
      const wide = W >= WIDE_FROM;
      if (upright !== !wide) { upright = !wide; root.setAttribute('data-lay', wide ? 'wide' : 'tall'); }
      const size = {};
      Object.keys(nodes).forEach((id) => { size[id] = { w: nodes[id].offsetWidth, h: nodes[id].offsetHeight }; });
      if (draft) size['@draft'] = { w: draft.offsetWidth, h: draft.offsetHeight };
      const headBottom = head.offsetTop + head.offsetHeight;
      const place = placeAll(slots, size, W, H, wide, headBottom);
      scene.style.width = place.width + 'px';
      scene.style.height = place.height + 'px';
      Object.keys(place.box).forEach(function (id) {
        const el = id === '@draft' ? draft : nodes[id], b = place.box[id];
        el.style.left = Math.round(b.x) + 'px';
        el.style.top = Math.round(b.y) + 'px';
      });
      drawWires(M, wires, labels, place);
      S.map.place = place;
      relight();
      placeCard();
      pan();
    }

    /** Keep the kind in view when the frame's panel covers the right of the canvas. */
    function pan() {
      const W = canvas.clientWidth, focus = chosenKind() || (App.route().panel && App.route().panel.kind === 'file' ? M.kindOfFile[App.route().panel.id] : null);
      const b = focus && S.map.place ? S.map.place.box[focus] : null;
      const covered = App.route().panel ? PANEL : 0;
      const shift = b && covered ? Math.max(0, Math.round(b.x + b.w + 24 - (W - covered))) : 0;
      scene.style.transform = shift ? 'translateX(' + (-Math.min(shift, Math.max(0, b.x - 24))) + 'px)' : '';
      S.map.shift = shift ? Math.min(shift, Math.max(0, b.x - 24)) : 0;
    }

    /**
     * The open kind's card: beside its node, on the spot that covers least. A spot over a kind that is lit (the other
     * end of one of its relations) costs most, one over the header card less, one over a kind stepped back least.
     */
    function placeCard() {
      const card = cardHost.firstChild, id = chosenKind(), place = S.map.place;
      if (!card || !id || !place) return;
      const shift = S.map.shift || 0;
      const seen = (b) => ({ l: b.x - shift - canvas.scrollLeft, t: b.y - canvas.scrollTop, r: b.x - shift - canvas.scrollLeft + b.w, b: b.y - canvas.scrollTop + b.h });
      const me = seen(place.box[id]);
      const W = root.clientWidth - (App.route().panel ? PANEL : 0), H = root.clientHeight;
      const w = card.offsetWidth, tall = card.offsetHeight, g = 14, edge = 12;
      const near = {};
      M.pairs.forEach((p) => { if (p.a === id || p.b === id) { near[p.a] = true; near[p.b] = true; } });
      const blocks = [{ box: { l: head.offsetLeft, t: head.offsetTop, r: head.offsetLeft + head.offsetWidth, b: head.offsetTop + head.offsetHeight }, cost: 6 }]
        .concat(Object.keys(place.box).filter((k) => k !== id).map((k) => ({ box: seen(place.box[k]), cost: near[k] ? 10 : 1 })))
        .concat([{ box: { l: me.l - 4, t: me.t - 4, r: me.r + 4, b: me.b + 4 }, cost: 400 }]);
      const over = (x, y, b) => Math.max(0, Math.min(x + w, b.r) - Math.max(x, b.l)) * Math.max(0, Math.min(y + tall, b.b) - Math.max(y, b.t));
      const spots = [
        [me.r + g, me.t - 8], [me.l - g - w, me.t - 8], [me.r + g, me.b + 8 - tall], [me.l - g - w, me.b + 8 - tall],
        [me.r + g, me.b + g], [me.l - g - w, me.b + g], [me.l, me.b + g], [me.r - w, me.b + g],
        [me.r + g, me.t - g - tall], [me.l - g - w, me.t - g - tall], [me.l, me.t - g - tall], [me.r - w, me.t - g - tall],
      ];
      let best = null;
      spots.forEach(function (spot, i) {
        const x = Math.max(edge, Math.min(W - edge - w, spot[0])), y = Math.max(edge, Math.min(H - edge - tall, spot[1]));
        const moved = Math.abs(x - spot[0]) + Math.abs(y - spot[1]);
        const cost = blocks.reduce((sum, b) => sum + over(x, y, b.box) * b.cost, 0) + moved * 40 + i;
        if (!best || cost < best.cost) best = { x: x, y: y, cost: cost };
      });
      card.style.left = Math.round(best.x) + 'px';
      card.style.top = Math.round(best.y) + 'px';
    }

    /** Show the card of the kind chosen (or none), and mark its node and file. The keyboard goes with it: into the
     * card it opened, and back to the node when the card closes. */
    function choose(arrive) {
      const id = chosenKind(), kind = id ? M.kindById[id] : null;
      const at = document.activeElement, byKey = !!at && at.matches && at.matches('.dm-kind-main:focus-visible');
      const wasIn = !!at && cardHost.contains(at), wasKind = cardHost.firstChild ? cardHost.firstChild.getAttribute('data-kind') : null;
      Object.keys(nodes).forEach(function (k) {
        nodes[k].firstChild.setAttribute('aria-selected', String(k === id));
        nodes[k].querySelector('.dm-kind-main').setAttribute('aria-expanded', String(k === id));
      });
      scene.querySelectorAll('.dm-mark[data-chosen]').forEach((m) => m.removeAttribute('data-chosen'));
      if (S.params.file) scene.querySelectorAll('.dm-kind .dm-mark[data-file="' + S.params.file + '"]').forEach((m) => m.setAttribute('data-chosen', ''));
      if (!kind) {
        App.put(cardHost);
        relight();
        pan();
        if (wasIn && wasKind && nodes[wasKind]) nodes[wasKind].querySelector('.dm-kind-main').focus();
        return;
      }
      const card = kindCard(kind, placeCard);
      App.put(cardHost, card);
      pan();
      placeCard();
      if (arrive && wasKind !== id) Kit.enter(card);
      if (byKey || wasIn) { const first = card.querySelector('[role="tab"][aria-selected="true"]') || card.querySelector('button'); if (first) first.focus({ preventScroll: true }); }
      const row = S.params.file ? card.querySelector('.k-row[data-file="' + S.params.file + '"]') : null;
      if (row) row.scrollIntoView({ block: 'nearest' });
      relight();
    }

    const ro = new ResizeObserver(layout);
    ro.observe(canvas);
    canvas.addEventListener('scroll', placeCard, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (S.map && S.map.root === root) layout(); });     // the nodes' sizes follow the fonts
    S.map = { root: root, scene: scene, nodes: nodes, draft: draft, search: search, layout: layout, choose: choose, pan: pan, placeCard: placeCard, place: null, shift: 0,
      stop: function () { ro.disconnect(); } };
    requestAnimationFrame(function () { if (S.map && S.map.root === root) { layout(); choose(false); search.refresh(); } });
    return root;
  }

  /**
   * Where everything stands. Each slot is [along, across]; in a wide canvas "along" is x, in a tall one y. Columns and
   * rows take the size of the largest thing in them, the room between them is what is left (within limits), and the
   * whole is centred in what the header card leaves free. Returns { box: { id: { x, y, w, h, cx, cy } }, width, height }.
   */
  function placeAll(slots, size, W, H, wide, headBottom) {
    const ids = Object.keys(slots).filter((id) => size[id]);
    const main = (id) => slots[id][0], cross = (id) => slots[id][1];
    const span = (pick, axis) => { const out = []; ids.forEach((id) => { const i = pick(id); out[i] = Math.max(out[i] || 0, size[id][axis]); }); for (let i = 0; i < out.length; i++) out[i] = out[i] || 0; return out; };
    const colW = span(wide ? main : cross, 'w'), rowH = span(wide ? cross : main, 'h');
    const sum = (xs) => xs.reduce((a, b) => a + b, 0), clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
    const padX = 24, top = headBottom + (wide ? 46 : 30), bottom = wide ? 28 : 20;
    const gapX = colW.length > 1 ? clamp((W - 2 * padX - sum(colW)) / (colW.length - 1), wide ? 84 : 120, wide ? 148 : 260) : 0;
    const gapY = rowH.length > 1 ? clamp((H - top - bottom - sum(rowH)) / (rowH.length - 1), wide ? 96 : 40, wide ? 136 : 112) : 0;
    const totalW = sum(colW) + gapX * (colW.length - 1), totalH = sum(rowH) + gapY * (rowH.length - 1);
    const width = Math.max(W, totalW + 2 * padX), height = Math.max(H, top + totalH + bottom);
    const x0 = (width - totalW) / 2, y0 = Math.max(top, (height - totalH) / 2);
    const colX = [], rowY = [];
    colW.reduce((x, w, i) => { colX[i] = x + w / 2; return x + w + gapX; }, x0);
    rowH.reduce((y, hh, i) => { rowY[i] = y + hh / 2; return y + hh + gapY; }, y0);
    const box = {};
    ids.forEach(function (id) {
      const cx = colX[wide ? main(id) : cross(id)], cy = rowY[wide ? cross(id) : main(id)], s = size[id];
      box[id] = { x: cx - s.w / 2, y: cy - s.h / 2, w: s.w, h: s.h, cx: cx, cy: cy };
    });
    return { box: box, width: Math.round(width), height: Math.round(height) };
  }

  /** The line between two kinds, and the words of every relation it carries stacked at its middle. */
  function drawWires(M, wires, labels, place) {
    App.put(wires);
    App.put(labels);
    wires.setAttribute('width', place.width);
    wires.setAttribute('height', place.height);
    wires.setAttribute('viewBox', '0 0 ' + place.width + ' ' + place.height);
    const half = (v) => Math.round(v) + 0.5;
    M.pairs.forEach(function (pair) {
      const A = place.box[pair.a], B = place.box[pair.b];
      if (!A || !B) return;
      if (pair.self) return;                                             // a kind with itself: the loop on its node says it
      const named = pair.rels.filter((r) => !unnamed(r)), joins = pair.rels.filter(unnamed);
      const solid = named.some((r) => !r.coming);
      const level = Math.abs(A.cy - B.cy) < 2, upright = Math.abs(A.cx - B.cx) < 2;
      let x1, y1, x2, y2;
      if (level) { const l = A.cx < B.cx ? A : B, r = l === A ? B : A; x1 = l.x + l.w; x2 = r.x; y1 = y2 = half(l.cy); }
      else if (upright) { const t = A.cy < B.cy ? A : B, b = t === A ? B : A; y1 = t.y + t.h; y2 = b.y; x1 = x2 = half(t.cx); }
      else { const e = between(A, B); x1 = e[0]; y1 = e[1]; x2 = e[2]; y2 = e[3]; }
      const g = svg('g.dm-wire', { 'data-pair': pair.key });
      const lineOf = (dx, dy, cls) => svg('path', { class: cls, d: 'M' + (x1 + dx) + ',' + (y1 + dy) + 'L' + (x2 + dx) + ',' + (y2 + dy) });
      if (named.length) {
        g.appendChild(lineOf(0, 0, 'dm-line' + (solid ? '' : ' dm-line-dash')));
        g.appendChild(svg('circle.dm-port', { cx: x1, cy: y1, r: 2.5 }));
        g.appendChild(svg('circle.dm-port', { cx: x2, cy: y2, r: 2.5 }));
      }
      if (joins.length) g.appendChild(lineOf(named.length ? (level ? 0 : 8) : 0, named.length ? (level ? 8 : 0) : 0, 'dm-line dm-line-dash dm-line-join'));
      wires.appendChild(g);
      // the words: named relations stand at the middle; a join nothing names shows its column when its line is lit
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      const stack = h('div.dm-stack', { 'data-pair': pair.key, 'data-line': level ? 'level' : 'upright', style: { left: Math.round(mx) + 'px', top: Math.round(my) + 'px' } });
      const wayOf = function (rel) {
        const fromBox = place.box[rel.from], toBox = place.box[rel.to];
        return level ? (toBox.cx > fromBox.cx ? 'right' : 'left') : (toBox.cy > fromBox.cy ? 'down' : 'up');
      };
      named.forEach((rel) => stack.appendChild(relLabel(rel, wayOf(rel))));
      if (joins.length) stack.appendChild(h('div.dm-stack-joins', null, joins.map((rel) => relLabel(rel, wayOf(rel)))));
      labels.appendChild(stack);
      stack.addEventListener('pointerenter', () => hover({ pair: pair.key }));
      stack.addEventListener('pointerleave', () => hover(null));
      stack.addEventListener('focusin', () => hover({ pair: pair.key }));
      stack.addEventListener('focusout', () => hover(null));
    });
    // the flow being built reads files of some kinds: a dashed line to each, the way it will join the map
    const D = M.draft && place.box['@draft'];
    if (D) {
      const g = svg('g.dm-wire', { 'data-pair': '@draft' });
      // the nearest kind's line stands at rest; the others, which would cross the map, show while the draft is pointed at
      const far = (K) => Math.hypot(K.cx - D.cx, K.cy - D.cy);
      const kinds = M.draft.files.map((f) => M.kindOfFile[f.id]).filter((k, i, all) => k && all.indexOf(k) === i && place.box[k])
        .sort((x, y) => far(place.box[x]) - far(place.box[y]));
      kinds.forEach(function (k, i) {
        const e = between(D, place.box[k]), cls = i ? ' dm-draft-far' : '';
        g.appendChild(svg('path', { class: 'dm-line dm-line-dash dm-line-draft' + cls, d: 'M' + e[0] + ',' + e[1] + 'L' + e[2] + ',' + e[3] }));
        g.appendChild(svg('circle', { class: 'dm-port' + cls, cx: e[2], cy: e[3], r: 2.5 }));
      });
      wires.appendChild(g);
    }
  }
  /** The nearest points of two boxes that share neither a row nor a column: along the line between their centres. */
  function between(A, B) {
    const edge = function (from, to) {
      const dx = to.cx - from.cx, dy = to.cy - from.cy;
      const t = Math.min(dx ? (from.w / 2) / Math.abs(dx) : Infinity, dy ? (from.h / 2) / Math.abs(dy) : Infinity);
      return [from.cx + dx * t, from.cy + dy * t];
    };
    return edge(A, B).concat(edge(B, A));
  }
  // ------------------------------------------------------------------------------- pointing: light, step back ----

  /** What is pointed at: { kind }, { pair }, { rel } (a sentence of the open card), { draft } or null. */
  function hover(what) {
    S.hover = what;
    relight();
  }

  /**
   * Light what is pointed at and step the rest back. Pointing wins; then what the search found; then the kind whose
   * card is open. A kind lights itself, its relations and the kinds at their other end.
   */
  function relight() {
    const map = S.map, M = S.M;
    if (!map || !S.wide) { relightList(); return; }
    const scene = map.scene, hv = S.hover, query = S.query.trim();
    let kinds = null, pairs = null, self = null, marks = null;
    const ofKind = function (id) {
      self = id;
      kinds = [id];
      pairs = [];
      M.pairs.forEach(function (p) { if (p.a === id || p.b === id) { pairs.push(p.key); kinds.push(p.a, p.b); } });
    };
    if (hv && hv.kind) ofKind(hv.kind);
    else if (hv && hv.pair) { const p = M.pairs.find((x) => x.key === hv.pair); kinds = [p.a, p.b]; pairs = [p.key]; }
    else if (hv && hv.rel) { const r = hv.rel; kinds = [r.from, r.to]; pairs = [r.from === r.to ? r.from : [r.from, r.to].sort().join('|')]; }
    else if (hv && hv.draft && M.draft) { kinds = M.draft.files.map((f) => M.kindOfFile[f.id]).filter(Boolean); pairs = ['@draft']; marks = M.draft.files.map((f) => f.id); }
    else if (query) {
      const hits = matches(M, query);
      kinds = hits.map((x) => (x.kind ? x.kind.id : M.kindOfFile[x.file.id]));
      marks = hits.filter((x) => x.file).map((x) => x.file.id);
      pairs = [];
    } else if (chosenKind()) ofKind(chosenKind());
    const lit = !!kinds;
    if (lit) scene.setAttribute('data-lit', ''); else scene.removeAttribute('data-lit');
    Object.keys(map.nodes).forEach(function (id) {
      const node = map.nodes[id], on = !lit || kinds.indexOf(id) >= 0;
      if (lit && on) node.setAttribute('data-on', id === self ? 'self' : ''); else node.removeAttribute('data-on');
    });
    scene.querySelectorAll('.dm-wire, .dm-stack').forEach(function (el) {
      if (lit && pairs.indexOf(el.getAttribute('data-pair')) >= 0) el.setAttribute('data-on', ''); else el.removeAttribute('data-on');
    });
    scene.querySelectorAll('.dm-kind .dm-mark').forEach(function (m) {
      if (marks && marks.indexOf(m.getAttribute('data-file')) >= 0) m.setAttribute('data-hit', ''); else m.removeAttribute('data-hit');
    });
    if (map.draft) { if (lit && hv && hv.draft) map.draft.setAttribute('data-on', ''); else map.draft.removeAttribute('data-on'); }
    if (M.draft) scene.querySelectorAll('.dm-kind .dm-mark').forEach(function (m) {
      if (M.draft.files.some((f) => f.id === m.getAttribute('data-file'))) m.setAttribute('data-draft', ''); else m.removeAttribute('data-draft');
    });
  }

  // ------------------------------------------------------------------------------------ below 960 px: a list ----

  function listCard(kind) {
    const M = S.M, open = chosenKind() === kind.id;
    const head = h('button.dm-li-head', { type: 'button', 'data-act': 'kind', 'data-kind': kind.id, 'aria-expanded': String(open), onclick: () => showKind(open ? null : kind.id) },
      Kit.tile(iconOf(kind), { size: 'xl' }),
      h('span.dm-kind-text', null, h('b', null, kind.name), figureOf(kind)),
      Kit.icon('chevron-down', { size: 16 }));
    return h('article.k-card.dm-li', { 'data-kind': kind.id, 'aria-current': open ? 'true' : null },
      head,
      h('div.dm-li-files-row', null, fileMarks(kind), offChips(kind)),
      kindStrip(kind),
      relationList(kind, null),
      open ? h('div.dm-li-files', null,
        (function () { const own = kind.files.find((f) => f.id === kind.file); return own ? rowLine(own) : null; })(),
        fileRows(kind)) : null);
  }

  function drawList(M) {
    const search = searchOf(M);
    // the kind whose file holds the day comes first: a list has no map to find it on
    const waits = (k) => (k.files.some((f) => f.tone === 'bad') ? 0 : 1);
    const cards = M.model.kinds.slice().sort((x, y) => waits(x) - waits(y)).map(listCard);
    const draft = M.draft ? draftNode(M) : null;
    const root = h('div.dm.dm-list', null,
      h('header.dm-list-head', null, titleOf(M), todayLine(M), search),
      draft,
      h('div.dm-list-cards', null, cards));
    S.map = { root: root, list: true, search: search, stop: function () {} };
    requestAnimationFrame(function () {
      if (!S.map || S.map.root !== root) return;
      search.refresh();
      const id = chosenKind(), card = id ? root.querySelector('.dm-li[data-kind="' + id + '"]') : null;
      if (card && S.scrollTo) { card.scrollIntoView({ block: 'start', behavior: 'auto' }); S.scrollTo = false; }
    });
    return root;
  }
  /** In the list the search steps back the kinds it did not find. */
  function relightList() {
    const map = S.map, M = S.M;
    if (!map || !map.list) return;
    const query = S.query.trim(), hits = query ? matches(M, query) : null;
    const kinds = hits ? hits.map((x) => (x.kind ? x.kind.id : M.kindOfFile[x.file.id])) : null;
    map.root.querySelectorAll('.dm-li').forEach(function (card) {
      if (kinds && kinds.indexOf(card.getAttribute('data-kind')) < 0) card.setAttribute('data-off', ''); else card.removeAttribute('data-off');
    });
  }

  // ---------------------------------------------------------------------------------------------------- wiring ----

  const same = (a, b) => JSON.stringify(a || {}) === JSON.stringify(b || {});

  function onKey(e) {
    if (e.key !== 'Escape' || e.defaultPrevented || !S.el || !S.el.isConnected) return;
    const r = App.route();
    if (r.sheet || r.panel || !chosenKind()) return;
    if (document.querySelector('.k-popover[data-open], .k-menu[data-open]')) return;      // the kit closes what floats first
    e.preventDefault();
    showKind(null);
  }

  App.view('model', {
    title: 'Data model',
    icon: 'shapes',
    mount(el, params) {
      S.el = el;
      S.params = params || {};
      S.query = '';
      S.scrollTo = true;
      const mq = window.matchMedia('(min-width: 960px)');
      const turned = () => { if (S.el === el && S.wide !== mq.matches) draw(); };
      mq.addEventListener('change', turned);
      document.addEventListener('keydown', onKey);
      S.stop = [() => mq.removeEventListener('change', turned), () => document.removeEventListener('keydown', onKey)];
      App.on('panel', function () { if (S.map && S.map.pan) { S.map.pan(); S.map.placeCard(); } });
      draw();
    },
    update(params) {
      const was = S.params;
      S.params = params || {};
      // another kind or file chosen: on the map only the card changes; anything else is the data, drawn again
      if (!same(was, S.params) && S.map && S.map.choose && S.wide === wideNow()) { S.map.choose(true); return; }
      if (!same(was, S.params)) S.scrollTo = true;
      draw();
    },
    unmount() {
      S.stop.forEach((off) => off());
      S.stop = [];
      if (S.map) S.map.stop();
      S.map = null;
      S.el = null;
    },
  });
})();
