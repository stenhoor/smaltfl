// views/new.js: creating a flow. It registers App.view('new'); css/new.css lays it out (prefix .nw-).
//
// What it holds. Three screens, chosen by the view's params:
//   App.go('new')                                          the start page: three ways in, and what a flow is as a picture
//   App.go('new', { mode: 'catalogue', flow })             the flows made already; `flow` is the row that is open
//   App.go('new', { mode: 'files', step, file, check })    the builder: The flow so far beside one of six steps
//                                                          (files, checks, join, output, run, save); `file` and `check`
//                                                          name what the Checks step opens on
// Every step of the builder is a step of the browser's Back. The draft itself lives in State.build, so leaving the
// view and coming back loses nothing; what only this page knows (which card is open, the output's form as typed) is
// in `ui`, below, and starts again with the draft.
//
// Every number, name and sentence of fact comes from State: State.catalogue() and State.addFlow for the catalogue,
// State.build for the builder (STATE.md, "The builder"). A part the data cannot support carries the kit's
// Illustration mark with State's own why.
//
// Its own drawings (the shared ones are Charts'): the estate's pipeline in small with a flow dashed in its place
// (sitsPicture), the flow so far (soFar), a band tried on the days recorded (bandChart), what a flow is (anatomy).
// Each is drawn in real pixels for the width it is given, and again when that width changes (fit).
//
// Hooks for the walkthroughs (data-act):
//   the start page   way (data-way: catalogue | files | folder) · continue (a draft left unfinished)
//   the catalogue    catalogue-flow (data-flow) · catalogue-add · catalogue-remove · see-pipeline · see-outputs · to-start
//   the builder      offered-file (data-file) · drop (the kit's dropzone) · file-open (data-file) · file-confirm (data-file)
//                    file-yes · file-no · read-as · joins-on (the files that join on the column) · checks-file (data-file) · check (data-check) · check-switch
//                    (data-check) · check-group (data-group) · check-loosen · check-mode · join-left · join-right ·
//                    join-on · join-run · output-name · output-filter (data-filter) · output-column (data-column) ·
//                    output-purpose · output-make · run-first · check-held · save · file-preview (data-name) ·
//                    step-next · step-back · step-jump · step (data-step, a step gone back to) · so-far (the phone's summary) ·
//                    node (data-node, a card of the flow so far) · cancel · cancel-yes · new-again
(function (root) {
  'use strict';

  const App = root.App, State = root.State, Kit = root.Kit, Charts = root.Charts;
  const h = App.h, sv = App.svg, fmt = App.fmt;

  // Lucide drawings icons.js lacks, copied unchanged from lucide-static 1.84.0 (ISC, as icons.js says).
  const MORE_ICONS = {
    hash: '<line x1="4" x2="20" y1="9" y2="9" /> <line x1="4" x2="20" y1="15" y2="15" /> <line x1="10" x2="8" y1="3" y2="21" /> <line x1="16" x2="14" y1="3" y2="21" />',
    type: '<path d="M12 4v16" /> <path d="M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2" /> <path d="M9 20h6" />',
    tag: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" /> <circle cx="7.5" cy="7.5" r=".5" fill="currentColor" />',
    'trash-2': '<path d="M10 11v6" /> <path d="M14 11v6" /> <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /> <path d="M3 6h18" /> <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />',
    'file-json': '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" /> <path d="M14 2v5a1 1 0 0 0 1 1h5" /> <path d="M10 12a1 1 0 0 0-1 1v1a1 1 0 0 1-1 1 1 1 0 0 1 1 1v1a1 1 0 0 0 1 1" /> <path d="M14 18a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1 1 1 0 0 1-1-1v-1a1 1 0 0 0-1-1" />',
  };
  if (root.ICONS) Object.keys(MORE_ICONS).forEach((name) => { if (!root.ICONS[name]) root.ICONS[name] = MORE_ICONS[name]; });

  // ------------------------------------------------------------------------------------------- small helpers ----

  const cap = (text) => (text ? text.charAt(0).toUpperCase() + text.slice(1) : text);
  const clamp = (x, low, high) => Math.min(high, Math.max(low, x));
  const calm = () => !!root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((done) => root.setTimeout(done, ms));
  /** One beat of a sequence that is acted out: about half a second, or next to nothing where less motion is asked. */
  const beat = () => wait(calm() ? 40 : 520);
  const flag = (el, name, on) => { if (on) el.setAttribute(name, ''); else el.removeAttribute(name); };
  /** Another builder's view, by its name: nothing happens where it is not there yet. */
  const open = (view, params) => { if (App.view(view)) App.go(view, params || {}); };
  const goNew = (params, opts) => App.go('new', params || {}, opts);
  /** The short start of a long sentence about a flow: what stands before its first colon. */
  const leadOf = (about) => { const i = String(about).indexOf(': '); return i > 0 && i <= 72 ? about.slice(0, i) : String(about).split('. ')[0]; };
  /** A soft S from one point to another, leaving and arriving level. */
  const curve = (x1, y1, x2, y2) => { const dx = Math.max(10, (x2 - x1) / 2); return `M${x1},${y1}C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}`; };
  const px = (n) => Math.round(n) + 'px';

  // What is drawn for a width is drawn again when the width changes. Each drawing's observer is kept in a bag, and
  // let go when its screen (or its step) is drawn afresh.
  const bags = { screen: [], step: [] };
  const empty = (bag) => { bag.splice(0).forEach((stop) => stop()); };
  function fit(el, draw, bag) {
    let last = 0;
    const again = () => { const w = Math.floor(el.getBoundingClientRect().width); if (w > 0 && w !== last) { last = w; draw(w); } };
    el.redraw = () => { if (last) draw(last); else again(); };
    if (root.ResizeObserver) { const ro = new root.ResizeObserver(again); ro.observe(el); (bag || bags.screen).push(() => ro.disconnect()); }
    else root.requestAnimationFrame(again);
    // what is measured in text is measured again once the page's fonts are in (a fallback font is narrower)
    if (root.document && root.document.fonts && root.document.fonts.status !== 'loaded') root.document.fonts.ready.then(() => { if (last && el.isConnected) draw(last); });
    return el;
  }

  /** A place files can be dropped on: data-over while something is dragged over it. */
  function dropTarget(el, onFiles) {
    let depth = 0;
    el.addEventListener('dragenter', (e) => { e.preventDefault(); depth += 1; flag(el, 'data-over', true); });
    el.addEventListener('dragover', (e) => e.preventDefault());
    el.addEventListener('dragleave', () => { depth = Math.max(0, depth - 1); if (!depth) flag(el, 'data-over', false); });
    el.addEventListener('drop', (e) => { e.preventDefault(); depth = 0; flag(el, 'data-over', false); const files = e.dataTransfer && e.dataTransfer.files; if (files && files.length) onFiles(Array.from(files)); });
    return el;
  }

  // What only this page knows of the draft: it starts again with the draft.
  let ui = freshUi();
  function freshUi() {
    return {
      openFile: null,          // the proposal card that is open (a file's id); '' for none
      taken: null,             // a CSV that was dropped and read as one of the demo's own: { dropped, as }
      refused: {},             // by file: why its plain Confirm was refused
      checksFile: null,        // the file the Checks step shows
      openCheck: null,         // the check whose detail is open
      groups: {},              // the columns whose bands are shown
      join: null,              // the join as picked, before it is made: { left, right, on }
      out: { name: '', where: null, dropped: {}, purpose: '' },      // the output's form
      preview: null,           // the saved file whose text is shown
      running: false,          // the first day is being acted out
      phase: 9,                // how far the flow so far is lit while it runs (9: all of it)
    };
  }
  if (State && typeof State.on === 'function') State.on('change', (change) => { if (change && change.type === 'start') ui = freshUi(); });

  let host = null;             // the view's host, while the view is on the page
  let screen = null;           // what is drawn in it: { mode, … }

  // =========================================================================================== the start page ====

  /** The flows made already: those that can be added as they are first. */
  function catalogue() {
    const list = State.catalogue();
    return list.filter((c) => c.adds).concat(list.filter((c) => !c.adds));
  }

  function drawStart() {
    const list = catalogue();
    const draft = State.build.get();
    const unfinished = !!draft && draft.mode === 'files' && draft.files.length > 0 && draft.step !== 'done';
    App.put(host, h('div.nw.nw-start', null,
      Kit.headline('New flow.', 'Start from what you have.'),
      unfinished ? Kit.banner(draft.next + '.', { icon: 'pencil', strong: draft.name + ' is not finished.',
        action: Kit.link('Continue', { arrow: true, act: 'continue', onClick: () => goNew({ mode: 'files' }) }) }) : null,
      h('div.nw-ways', null, wayCatalogue(list), wayFiles(), wayFolder()),
      anatomy()));
  }

  /** One way in: a large card that leads with a drawing of what it starts from. */
  function way(id, pic, title, line, onClick) {
    return h('button.k-card.k-card-flush.nw-way', { type: 'button', 'data-act': 'way', 'data-way': id, onclick: onClick },
      pic,
      h('span.nw-way-text', null,
        h('span.nw-way-title', null, title, Kit.icon('arrow-right', { size: 16 })),
        h('span.nw-way-line', null, line)));
  }

  function wayCatalogue(list) {
    // each flow made already as a small card: its name, and a square for each table it gives
    const pic = h('span.nw-way-pic.nw-pic-stack', null, list.map((c, i) => h('span.nw-mini', { style: { '--i': i } },
      Kit.icon('s-flow', { size: 14 }), h('b', null, c.name), h('span.nw-mini-sq', { 'aria-hidden': 'true' }, c.gives.map(() => h('i'))))));
    return way('catalogue', pic, 'From the catalogue', fmt.plural(list.length, 'flow') + ' made already', () => goNew({ mode: 'catalogue' }));
  }

  function wayFiles() {
    const sheet = (i) => h('span.nw-sheet', { style: { '--i': i } }, h('i'), h('i'), h('i'), h('i'), i === 1 ? h('b', null, 'CSV') : null);
    const pic = h('span.nw-way-pic.nw-pic-files', { 'aria-hidden': 'true' }, h('span.nw-sheets', null, [0, 2, 1].map(sheet)));
    const el = way('files', pic, 'From files', 'Drop the files a source sends', () => startFiles());
    return dropTarget(el, (files) => startFiles(files));       // the card is itself a dropzone: a drop here starts at once
  }

  /** The estate's own folder, as the engine's names give it: flow.json, a notebook a section, a folder a flow read. */
  function folderShape() {
    const top = State.canvas('top'), own = State.flows()[0] || {};
    const slug = (text) => String(text).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return {
      name: slug(top.name) + '/',
      files: ['flow.json'].concat(top.groups.filter((gr) => /^nb-/.test(gr.id)).map((gr) => gr.id.slice(3) + '.nb.ts')),
      folders: (own.reads || []).map((id) => id + '/'),
    };
  }
  const treeRow = (name, kind, depth) => h('span.nw-tree-row', { 'data-depth': depth || null },
    Kit.icon(kind === 'folder' ? 'folder' : kind === 'open' ? 'folder-open' : /\.json$/.test(name) ? 'file-json' : 'notebook-text', { size: 14 }), h('span', null, name));

  function wayFolder() {
    const shape = folderShape(), no = State.build.start('folder');       // refused, with why: opening a folder is not acted out
    const pic = h('span.nw-way-pic.nw-pic-tree', null, h('span.nw-tree', null, treeRow(shape.name, 'open'), shape.files.map((name) => treeRow(name, 'file', 1))));
    const card = way('folder', pic, 'From a folder', 'A flow is a folder: flow.json and its notebooks', () => {
      Kit.popover(card, () => [
        h('div.nw-tree.nw-tree-full', null, treeRow(shape.name, 'open'), shape.files.map((name) => treeRow(name, 'file', 1)), shape.folders.map((name) => treeRow(name, 'folder', 1))),
        h('p.t-small.t-muted', null, no.why + '.'),
      ], { title: 'A flow is a folder', placement: 'top', width: 280 });
    });
    card.querySelector('.ico-arrow-right').remove();                    // it goes nowhere: it shows the folder's shape
    return h('div.nw-way-wrap', null, card, h('span.nw-way-mark', null, Kit.illustration(no.why)));
  }

  /** Begin from files: go on with a draft that is not finished, else start one. Files dropped are read at once. */
  function startFiles(dropped) {
    const g = State.build.get();
    if (!g || g.mode !== 'files' || g.step === 'done') beginDraft();
    if (dropped && dropped.length) takeFiles(dropped);
    goNew({ mode: 'files', step: 'files' });
  }
  function beginDraft() { State.build.start('files'); ui = freshUi(); }

  /** What a flow is, as one picture: files, checks, steps and outputs, with the record under them. The estate's own. */
  function anatomy() {
    const files = State.files(), flows = State.flows(), outs = State.outputs(), today = State.today();
    const checks = files.reduce((n, f) => n + (((State.file(f.id) || {}).checks) || []).length, 0);
    const steps = flows.reduce((n, f) => n + (f.steps || 0), 0);
    const days = State.months().reduce((all, m) => all.concat(State.month(m.month).days), []);
    const part = (pic, n, noun) => h('div.nw-anat-part', null, h('div.nw-anat-pic', null, pic), h('div.nw-anat-word', null, h('b.num', null, fmt.n(n)), ' ' + (n === 1 ? noun : noun + 's')));
    const marks = (cls, n) => h('span.' + cls, { 'aria-hidden': 'true' }, Array.from({ length: n }, () => h('i')));
    const arrow = () => h('span.nw-anat-arrow', { 'aria-hidden': 'true' }, Kit.icon('arrow-right', { size: 14 }));
    return h('section.nw-anat', { 'aria-label': 'What a flow is' },
      h('div.nw-anat-head', null, h('h2.t-label', null, 'What a flow is'), h('span.t-small.t-muted', null, `${(flows[0] || {}).name}, ${today.label}`)),
      h('div.nw-anat-row', null,
        part(Charts.ticks(files, { height: 20 }), files.length, 'file'), arrow(),
        part(marks('nw-anat-gates', 7), checks, 'check'), arrow(),
        part(marks('nw-anat-pills', 5), steps, 'step'), arrow(),
        part(Charts.squares(outs, { cols: 20 }), outs.of, 'output')),
      h('div.nw-anat-record', null,
        h('span.nw-anat-label', null, Kit.icon('scroll-text', { size: 14 }), 'The record'),
        h('div.nw-anat-strip', null, Charts.strip(days, { height: 14 })),
        h('span.num', null, fmt.plural(State.record().length, 'entry').replace(/entrys$/, 'entries'))));
  }

  // ============================================================================================ the catalogue ====

  function drawCatalogue(params) {
    const list = catalogue();
    const first = list.find((c) => c.id === lastAdded && c.added) || list.find((c) => c.adds && !c.added) || list[0];      // back from where Add led: the flow just added
    const openId = params.flow === '' ? null : (list.find((c) => c.id === params.flow) || first || {}).id;
    const adds = list.filter((c) => c.adds).length;
    App.put(host, h('div.nw.nw-cat', null,
      h('div.nw-top', null, Kit.back('New flow', { keys: false, act: 'to-start', onClick: () => goNew({}) })),
      Kit.headline(fmt.plural(list.length, 'flow') + ' made already.', adds === list.length ? 'Each can be added as it is.' : `${fmt.n(adds)} can be added as they are.`),
      h('div.nw-cat-list', null, list.map((c) => catItem(c, c.id === openId)))));
  }

  let lastAdded = null;        // the flow added last on this page, open again when the page is come back to
  if (State && typeof State.on === 'function') State.on('change', (change) => { if (change && change.type === 'start') lastAdded = null; });

  /** What the record says of a flow added here: who, and when. */
  const addedEntry = (id) => State.record().find((e) => e.kind === 'flow' && e.session && e.flow === id && /added/.test(e.text)) || null;

  /** A flow made already, as a row that opens: what it is, where it would sit, its first run, and Add. */
  function catItem(c, isOpen) {
    const el = h('section.nw-cat-item', { 'data-flow': c.id });
    flag(el, 'data-open', isOpen);
    const state = c.added ? Kit.state('published', { thing: true, word: 'Added', size: 'sm' })
      : !c.adds ? h('span.nw-cat-no', null, fmt.plural((c.inputs || []).length, 'open input')) : null;
    const head = h('button.nw-cat-head', {
      type: 'button', 'data-act': 'catalogue-flow', 'data-flow': c.id, 'aria-expanded': String(isOpen),
      onclick: () => goNew({ mode: 'catalogue', flow: isOpen ? '' : c.id }, { replace: true }),
    },
      Kit.tile('s-flow', { size: 'lg' }),
      h('span.nw-cat-name', null, h('b', null, c.name), h('span', null, leadOf(c.about))),
      h('span.nw-cat-reads', null, c.readsSaid),
      h('span.nw-cat-gives', null, Kit.icon('s-output', { size: 14 }), fmt.plural(c.gives.length, 'output')),
      h('span.nw-cat-state', null, state),
      Kit.icon('chevron-down', { size: 16, cls: 'nw-cat-chev' }));
    const act = h('div.nw-cat-act');
    App.add(el, h('div.nw-cat-top', null, head, act));
    if (!isOpen) return el;

    const status = h('div.nw-cat-status');
    const sits = sitsPicture(c);
    const body = h('div.nw-cat-body', null,
      c.adds ? null : Kit.banner(c.why[0] + '.', { icon: 'info' }),
      status,
      h('div.nw-cat-pics', null,
        h('figure.nw-fig', null, h('figcaption.nw-fig-cap', null, h('span.t-label.nw-sits-cap', null, c.added ? 'Where it sits' : 'Where it would sit')), sits),
        c.ran ? ranFigure(c) : needsFigure(c)),
      Kit.fold('What it is about', h('p.t-body.nw-cat-about', null, c.about)));
    App.add(el, body);

    if (c.added) App.put(status, addedLine(c));
    else if (c.adds) App.put(act, Kit.button('Add', { kind: 'primary', icon: 'plus', act: 'catalogue-add', wait: true, onClick: () => addFlow(c, { act, status, sits, head }) }));
    return el;
  }

  /** Its first run: each table it gives, with its rows and its first rows. The data has it for one day: it says which. */
  function ranFigure(c) {
    const ran = c.ran, body = h('div.nw-ran-body');
    const table = (o) => {
      const rows = o.first.slice(0, 4);
      return Kit.table({ columns: o.columns.map((name, i) => ({ key: i, title: name })), rows, mono: true, label: o.name, empty: 'No rows',
        more: rows.length ? `The first ${fmt.n(rows.length)} of ${fmt.plural(o.rows, 'row')}` : null });
    };
    const show = (id) => App.put(body, table(ran.outputs.find((o) => o.id === id) || ran.outputs[0]));
    const tabs = Kit.tabs({ label: 'What it gives', value: ran.outputs[0].id, onChange: (id) => Kit.swap(body, () => show(id)),
      tabs: ran.outputs.map((o) => ({ id: o.id, label: o.name, count: fmt.n(o.rows) })) });
    ran.outputs.forEach((o) => { const tab = tabs.querySelector(`[data-tab="${o.id}"]`); if (tab) Kit.tip(tab, o.about); });
    show(ran.outputs[0].id);
    return h('figure.nw-fig', null,
      h('figcaption.nw-fig-cap', null, h('span.t-label', null, 'Its first run'), h('span.t-small.t-muted', null, (ran.published ? 'published, ' : '') + 'as run on ' + ran.label), ran.illustration ? Kit.illustration(ran.why) : null),
      tabs, body);
  }

  /** A flow that cannot be added as it is: the inputs it leaves open, each with the columns it needs. */
  function needsFigure(c) {
    const need = (inp) => {
      const row = h('div.nw-need', null, Kit.icon('circle', { size: 14 }), h('b.mono', null, inp.id), h('span.nw-need-cols', null, inp.columns.map((name) => h('span.k-chip.k-chip-mono', null, name))));
      Kit.tip(row, inp.about);
      return row;
    };
    return h('figure.nw-fig', null,
      h('figcaption.nw-fig-cap', null, h('span.t-label', null, 'What it needs mapped')),
      h('div.nw-needs', null, (c.inputs || []).map(need)));
  }

  /** Added: what the record says, and the two ways on. */
  function addedLine(c) {
    const entry = addedEntry(c.id);
    return h('div.nw-added', null,
      h('span.nw-added-said', null, Kit.icon('check', { size: 16 }), h('span', null, entry ? entry.text : c.name + ' is added.'), entry ? h('span.t-muted.num', null, entry.when) : null),
      h('span.nw-added-links', null,
        Kit.link('See it on the pipeline', { arrow: true, act: 'see-pipeline', onClick: () => open('pipeline', { focus: c.sits.node.id }) }),
        Kit.link('See its outputs', { arrow: true, act: 'see-outputs', onClick: () => open('outputs', { output: c.gives[0].id }) }),
        Kit.button('Take off', { kind: 'ghost', sm: true, act: 'catalogue-remove', onClick: () => takeOff(c) })));
  }

  /**
   * Add a flow: a short sequence acted out where it stands, worded from the flow's own fields, then State.addFlow.
   * The drawing follows each step; the dashed card turns solid as it is added; a toast offers Undo.
   */
  function addFlow(c, parts) {
    const ran = c.ran || { outputs: [], published: false };
    const words = [c.readsSaid, 'Builds ' + fmt.plural(c.gives.length, 'output'), ran.outputs.every((o) => !o.held) ? 'Checks pass' : 'A check holds', ran.published ? 'Published' : 'Not published'];
    const bar = Kit.progress({ label: 'Adding ' + c.name, value: 0, max: words.length, said: '' });
    const items = words.map((text) => h('li', null, h('span.nw-seq-pip', null, Kit.icon('check', { size: 12, stroke: 2 })), h('span', null, text)));
    App.put(parts.status, Kit.enter(h('div.nw-seq', null, bar, h('ol.nw-seq-steps', null, items))));
    screen.adding = c.id;
    const tick = (i) => { items[i].setAttribute('data-done', ''); bar.set(i + 1, `${i + 1} of ${words.length}`); parts.sits.phase(i + 1); };
    return beat().then(() => tick(0)).then(beat).then(() => tick(1)).then(beat).then(() => tick(2)).then(beat).then(() => {
      const r = State.addFlow(c.id);
      if (!r.ok) { screen.adding = null; Kit.toast(r.why, { tone: 'plain' }); drawCatalogue(App.route().params); return; }
      tick(3);
      lastAdded = c.id;
      const now = State.catalogue().find((x) => x.id === c.id) || c;
      parts.sits.added(now);
      const cap2 = parts.sits.parentNode && parts.sits.parentNode.querySelector('.nw-sits-cap');
      if (cap2) Kit.swap(cap2, () => { cap2.textContent = 'Where it sits'; });
      App.put(parts.act);
      const stateSlot = parts.head.querySelector('.nw-cat-state');
      if (stateSlot) App.put(stateSlot, Kit.enter(Kit.state('published', { thing: true, word: 'Added', size: 'sm', tone: 'ok' })));
      Kit.toast(r.toast, { undo: () => { const back = State.undo(r.undoToken); if (!back || !back.ok) State.removeFlow(c.id); } });
      return wait(calm() ? 0 : 700).then(() => { if (parts.status.isConnected) Kit.swap(parts.status, () => App.put(parts.status, addedLine(now))); });
    });
  }

  function takeOff(c) {
    const r = State.removeFlow(c.id);
    if (!r.ok) { Kit.toast(r.why, { tone: 'plain' }); return; }
    Kit.toast(r.toast, { tone: 'plain', undo: () => { const back = State.undo(r.undoToken); if (!back || !back.ok) State.addFlow(c.id); } });
  }

  /**
   * Where a flow would sit: the estate's pipeline in small (its own files, the flows it reads, its notebooks as pills,
   * its outputs as squares), with this flow's card dashed in its place among the flows and its edges dashed.
   * el.phase(n) follows the four steps of adding it; el.added(c) is the flow once it is added.
   */
  function sitsPicture(c) {
    const el = h('div.nw-sits', { role: 'img' });
    let cur = c, phase = c.added ? 4 : 0;
    el.setAttribute('data-phase', String(phase));
    const draw = (W) => drawSits(el, cur, W);
    el.phase = (n) => {
      if (n <= phase) return;
      phase = n;
      el.setAttribute('data-phase', String(n));
      if (n === 1) el.querySelectorAll('.nw-sits-on').forEach((p, i) => Kit.draw(p, { ms: 400, delay: i * 90 }));
    };
    el.added = (now) => { cur = now; el.phase(4); };
    return fit(el, draw);
  }

  function drawSits(el, c, W) {
    const top = State.canvas('top'), own = State.flows()[0] || {};
    const title = (id) => (top.nodes.find((n) => n.id === id) || {}).title;
    const group = (id) => top.groups.find((gr) => gr.id === id) || { nodes: [] };
    const candId = c.sits.node.id;
    const flows = group('_flows').nodes.map((id) => ({ id, name: title(id) })).filter((f) => f.name && f.id !== candId).concat([{ id: candId, name: c.sits.node.name, cand: true }]);
    const reads = c.sits.edges.map((e) => e[0]);
    const estate = (own.reads || []).map((id) => 'flow:' + id);          // the flows the estate's own steps are built from
    const steps = top.groups.filter((gr) => /^nb-/.test(gr.id));
    const outputs = State.outputs().list.filter((o) => !o.added).length;
    const compact = W < 470;
    const ROW = 28, PITCH = 34, GUT = 12 + 8 * Math.max(1, reads.length);

    const nodes = h('div.nw-sits-nodes'), links = sv('svg', { class: 'nw-sits-links', 'aria-hidden': 'true' });
    App.put(el, links, nodes);
    const card = (kind, name, o) => {
      const node = h('div.nw-sn', { 'data-kind': kind, class: [o && o.cand && 'nw-sn-cand', o && o.read && 'nw-sn-read', o && o.bare && 'nw-sn-bare'] },
        Kit.icon(kind === 'file' ? 's-file' : kind === 'flow' ? 's-flow' : 's-step', { size: 14 }), h('span', null, name),
        o && o.cand ? Kit.icon('check', { size: 12, stroke: 2, cls: 'nw-sn-tick' }) : null);
      if (o && o.bare) Kit.tip(node, name);
      nodes.appendChild(node);
      return node;
    };
    // the left column: the estate's own files, then the flows, this one last
    const ownFiles = card('file', fmt.plural(group('_files').nodes.length, 'file'));
    const col = flows.map((f) => Object.assign(f, { el: card('flow', f.name, { cand: f.cand, read: reads.indexOf(f.id) >= 0 }) }));
    const colW = Math.min(Math.max.apply(null, [ownFiles].concat(col.map((f) => f.el)).map((n) => Math.ceil(n.getBoundingClientRect().width))) + 2, W - GUT - (compact ? 150 : 250));      // +2: a name measured to the subpixel is not cut
    const cy = (row) => row * PITCH + ROW / 2;
    const place = (node, x, row, w) => { node.style.left = px(x); node.style.top = px(row * PITCH); if (w) node.style.width = px(w); };
    place(ownFiles, GUT, 0, colW);
    col.forEach((f, i) => place(f.el, GUT, i + 1, colW));
    const H = (col.length + 1) * PITCH - (PITCH - ROW);
    el.style.height = px(H);
    links.setAttribute('width', W); links.setAttribute('height', H); links.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const line = (d, cls) => links.appendChild(sv('path', { d, class: cls || 'nw-sits-quiet' }));

    // the estate's own steps: Bronze over its files, then the chain its flows feed, ending in its outputs
    const fed = col.filter((f) => estate.indexOf(f.id) >= 0);
    const rows = fed.map((f) => col.indexOf(f) + 1);
    const chainY = rows.length ? (cy(rows[0]) + cy(rows[rows.length - 1])) / 2 : cy(1);
    const xS = GUT + colW + (compact ? 22 : 36);
    const pills = steps.map((st) => ({ id: st.id, name: st.name, el: card('step', st.name, { bare: compact }) }));
    const bronze = pills.find((p) => /bronze/.test(p.id)), chain = pills.filter((p) => p !== bronze);
    let x = xS;
    chain.forEach((p) => { p.x = x; p.w = p.el.offsetWidth; p.el.style.left = px(x); p.el.style.top = px(chainY - ROW / 2); x += p.w + (compact ? 8 : 14); });
    if (bronze) { bronze.x = xS; bronze.w = bronze.el.offsetWidth; place(bronze.el, xS, 0); line(`M${GUT + colW},${cy(0)}H${bronze.x}`); }
    fed.forEach((f) => { if (chain[0]) line(curve(GUT + colW, cy(col.indexOf(f) + 1), chain[0].x, chainY)); });
    chain.forEach((p, i) => { if (i > 0) line(`M${chain[i - 1].x + chain[i - 1].w},${chainY}H${p.x}`); });
    const into = chain[1] || chain[0];                                   // Bronze's checked rows go on into the second pill
    if (bronze && into) { const mx = into.x + into.w / 2, r = 8; line(`M${bronze.x + bronze.w},${cy(0)}H${mx - r}Q${mx},${cy(0)} ${mx},${cy(0) + r}V${chainY - ROW / 2}`); }
    const last = chain[chain.length - 1];
    if (last) {
      const ox = last.x + last.w + (compact ? 8 : 14);
      line(`M${last.x + last.w},${chainY}H${ox}`);
      const cols = compact ? 1 : Math.max(2, Math.min(8, Math.floor((W - ox - 4) / 8))), n = compact ? 1 : outputs;
      for (let i = 0; i < n; i++) links.appendChild(sv('rect', { x: ox + 2 + (i % cols) * 8, y: Math.round(chainY - (Math.ceil(n / cols) * 8) / 2 + Math.floor(i / cols) * 8) + 1, width: 6, height: 6, rx: 1.5, class: 'nw-sits-sq' }));
      links.appendChild(sv('text', { x: compact ? ox + 12 : ox + 2, y: compact ? chainY + 4 : Math.round(chainY + (Math.ceil(n / cols) * 8) / 2) + 14, class: 'nw-sits-t' }, compact ? fmt.n(outputs) : fmt.plural(outputs, 'output')));
    }

    // this flow: its place among the flows, the edges from what it reads along the left, and the tables it gives
    const candRow = col.length, yc = cy(candRow);
    reads.forEach((id, k) => {
      const from = col.findIndex((f) => f.id === id);
      if (from < 0) return;
      const bow = 12 + 9 * k, d = `M${GUT},${cy(from + 1)}C${GUT - bow},${cy(from + 1)} ${GUT - bow},${yc} ${GUT},${yc}`;
      line(d, 'nw-sits-dash');
      line(d, 'nw-sits-on');
    });
    const gx = GUT + colW + 14;
    line(`M${GUT + colW},${yc}H${gx}`, 'nw-sits-dash nw-sits-out');
    c.gives.forEach((g, i) => links.appendChild(sv('rect', { x: gx + 2 + i * 10, y: yc - 4, width: 8, height: 8, rx: 2, class: 'nw-sits-gives' })));
    links.appendChild(sv('text', { x: gx + 6 + c.gives.length * 10, y: yc + 4, class: 'nw-sits-t' }, fmt.plural(c.gives.length, 'output')));
    el.setAttribute('aria-label', `${c.name} ${c.added ? 'sits' : 'would sit'} among the flows of ${top.name}. ${c.readsSaid}; it gives ${fmt.plural(c.gives.length, 'output')}.`);
  }

  // ============================================================================================== the builder ====
  //
  // Two parts: The flow so far (a drawing that grows, and the six steps with where you are), and the step itself.
  // The engine says how far the draft has got (State.build.get().step); the page may stand on any step up to there.

  const STEPS = [{ id: 'files', label: 'Files' }, { id: 'checks', label: 'Checks' }, { id: 'join', label: 'Join' }, { id: 'output', label: 'Output' }, { id: 'run', label: 'First day' }, { id: 'save', label: 'Save' }];
  const ORDER = STEPS.map((s) => s.id);
  const labelOf = (id) => (STEPS.find((s) => s.id === id) || {}).label;
  /** The furthest step the draft has reached. */
  const reached = (g) => (g.step === 'done' ? 'save' : ORDER.indexOf(g.step) >= 0 ? g.step : 'files');
  const toStep = (step, more) => goNew(Object.assign({ mode: 'files', step }, more || {}));
  const fileOf = (g, id) => g.files.find((f) => f.file === id) || null;
  /** A column as it is read: the model's own name where the file's header differs. */
  const readName = (c) => c.readAs || c.name;
  /** A band's bounds as one figure: "88–100%", "93.9–95.3%". */
  /** Every check proposed so far, in one line: those tried on the days recorded, then any that cannot be tried here. */
  const untriedSaid = (c) => (c && c.untried && c.untried.length ? `${fmt.n(c.untried.length)} not tried here` : '');
  const checksSaid = (c) => (c ? c.said + (untriedSaid(c) ? ' · ' + untriedSaid(c) : '') : null);
  function bandSaid(low, high) {
    const digits = (v) => (Math.abs(v * 100 - Math.round(v * 100)) > 1e-6 ? 1 : 0), d = Math.max(digits(low), digits(high));
    return fmt.pct(low, d).replace('%', '') + '–' + fmt.pct(high, d);
  }

  function drawBuilder(params) {
    let g = State.build.get();
    if (!g || g.mode !== 'files') { beginDraft(); g = State.build.get(); }
    if (!screen || screen.mode !== 'files' || !screen.root.isConnected) buildFrame(g);
    const far = reached(g);
    const step = ORDER.indexOf(params.step) >= 0 && ORDER.indexOf(params.step) <= ORDER.indexOf(far) ? params.step : far;
    const key = JSON.stringify(params);
    if (screen.asked !== key) {                    // what the address asks for is taken once: the page may move on from it
      screen.asked = key;
      if (params.file) { ui.checksFile = params.file; if (step === 'files') ui.openFile = params.file; }
      if (params.check) ui.openCheck = (params.file || ui.checksFile) + '/' + params.check;
    }
    const arriving = screen.step !== step;
    screen.step = step;
    renderStep();
    if (arriving && root.Shell && root.Shell.toTop) root.Shell.toTop();
  }

  /** The builder's frame, made once: the flow so far at the left (on top on a phone), the step at the right. */
  function buildFrame(g) {
    empty(bags.screen); empty(bags.step);
    const sofar = soFar();
    const stepHost = h('section.nw-step');
    const stepsHost = h('div.nw-sofar-steps');
    const lineHost = h('span.nw-sofar-bits');
    const aside = h('aside.nw-sofar');
    const line = h('button.nw-sofar-line', { type: 'button', 'data-act': 'so-far', 'aria-expanded': 'false',
      onclick: () => { const on = !aside.hasAttribute('data-open'); flag(aside, 'data-open', on); line.setAttribute('aria-expanded', String(on)); if (on) sofar.redraw(); } },
      h('span.t-label', null, 'The flow so far'), lineHost, Kit.icon('chevron-down', { size: 16 }));
    App.add(aside, stepsHost, line,
      h('div.nw-sofar-card', null,
        h('div.nw-sofar-head', null, h('h2.t-label', null, 'The flow so far'), g.canvas && g.canvas.illustration ? Kit.illustration(g.canvas.why) : null),
        h('div.nw-sofar-name', null, g.name),
        sofar));
    const rootEl = h('div.nw.nw-build', null,
      h('div.nw-top', null, Kit.back('New flow', { keys: false, act: 'to-start', onClick: () => goNew({}) })),
      h('div.nw-cols', null, aside, stepHost));
    dropTarget(stepHost, (files) => { if (screen && screen.step === 'files') { takeFiles(files); renderStep(); } });
    App.put(host, rootEl);
    screen = { mode: 'files', root: rootEl, sofar, stepHost, stepsHost, lineHost, step: null, asked: null, lead: false, said: null };
  }

  /** The phone's one line for the flow so far. */
  function soFarBits(g) {
    const bit = (icon, text) => h('span', null, Kit.icon(icon, { size: 14 }), text);
    return [
      bit('s-file', g.files.length ? fmt.plural(g.files.length, 'file') : 'No files yet'),
      g.checks ? bit('s-gate', fmt.plural(g.checks.tried === undefined ? g.checks.n : g.checks.tried, 'check')) : null,
      g.joins[0] ? bit('link', g.joins[0].on) : null,
      g.output ? bit('s-output', g.ran && g.ran.published && g.ran.output.rows !== null ? fmt.plural(g.ran.output.rows, 'row') : g.output.name) : null,
    ];
  }

  /** Draw the step on screen again, from the draft as it stands, with the flow so far and the foot. */
  function renderStep() {
    if (!screen || screen.mode !== 'files') return;
    empty(bags.step);
    let g = State.build.get();
    if (!g) return;
    const step = screen.step;
    const view = STEP_VIEWS[step](g);
    g = State.build.get();                               // a step may have asked the engine for more (the checks)
    screen.lead = !!view.lead; screen.said = view.said || null;
    screen.root.setAttribute('data-at', step);
    App.put(screen.stepHost,
      h('header.nw-step-head', null,
        h('h1.t-page', null, labelOf(step) + (view.sub ? '.' : ''), view.sub ? [' ', h('span.t-muted', null, cap(view.sub) + (/[.!?]$/.test(view.sub) ? '' : '.'))] : null),
        view.note ? h('p.t-lead', null, view.note) : null),
      h('div.nw-step-body', null, view.body),
      h('footer.nw-step-foot'));
    setBar('files', g);
    drawChrome(g);
  }

  /** What stands around the step: the steps with where you are, the flow so far, the bar, the foot. */
  function drawChrome(g) {
    g = g || State.build.get();
    if (!g || !screen || screen.mode !== 'files') return;
    const step = screen.step;
    const steps = Kit.steps({ steps: STEPS, at: step, label: 'The steps of a new flow', onStep: (id) => toStep(id) });
    steps.querySelectorAll('[data-step]').forEach((b) => { b.dataset.act = 'step'; });
    App.put(screen.stepsHost, steps);
    App.put(screen.lineHost, soFarBits(g));
    screen.sofar.update(g, ui.phase);
    drawFoot(g);
  }

  /** The step's foot: Back, what the step comes to in one line, a way on to where the draft has got, and Next. */
  function drawFoot(g) {
    g = g || State.build.get();
    if (!g || !screen || screen.mode !== 'files') return;
    const step = screen.step, i = ORDER.indexOf(step), far = reached(g), canNext = ORDER.indexOf(far) > i;
    const foot = screen.stepHost.querySelector('.nw-step-foot');
    if (!foot) return;
    const back = i > 0 ? Kit.button('Back', { kind: 'ghost', icon: 'arrow-left', act: 'step-back', onClick: () => toStep(ORDER[i - 1]) }) : null;
    let next = null;
    if (i < ORDER.length - 1 && !(step === 'run' && ui.running)) {
      next = Kit.button('Next: ' + labelOf(ORDER[i + 1]), { kind: canNext && !screen.lead ? 'primary' : 'line', iconEnd: 'arrow-right', act: 'step-next', disabled: !canNext, onClick: () => toStep(ORDER[i + 1]) });
      if (!canNext) { next = h('span.nw-foot-wait', { tabindex: '0' }, next); Kit.tip(next, g.next); }
    }
    const jump = ORDER.indexOf(far) > i + 1 ? Kit.link('Go to ' + labelOf(far), { arrow: true, act: 'step-jump', onClick: () => toStep(far) }) : null;
    const said = typeof screen.said === 'function' ? screen.said(g) : screen.said;
    App.put(foot, back, said ? h('span.nw-foot-said', null, said) : null, h('span.spacer'), jump, next);
  }

  // --------------------------------------------------------------------------------------- the flow so far ----

  /**
   * The flow so far, as a drawing that grows: a card a file (dashed until it is confirmed, its checks as a count on
   * it), the data model's links among them as dotted arcs at their left, the join as a link, the output at the right. What is still to come is a faint outline. Each part arrives
   * once. el.update(g, phase): the draft, and how far a first day that is being acted out has got (1 files read,
   * 2 checks judged, 3 joined, 4 and more: all of it).
   */
  function soFar() {
    const el = h('div.nw-map');
    const seen = {};
    let g = null, phase = 9, first = true;
    const draw = (W) => { if (g) { drawSoFar(el, g, W, phase, seen, first); first = false; } };
    el.update = (next, lit) => { g = next; phase = lit === undefined ? 9 : lit; el.redraw(); };
    return fit(el, draw, bags.screen);
  }

  function drawSoFar(el, g, W, phase, seen, quiet) {
    const canvas = g.canvas, ran = g.ran;
    const stateOf = (id) => (canvas.nodes.find((n) => n.id === id) || {});
    const files = g.files, slots = Math.max(files.length, g.offered.length, 1);
    const FILE_H = 46, GAP = 10, OUT_H = 46;
    const join = g.joins[0] || null;
    const PILL = join ? Math.max(40, Math.round(join.on.length * 6.7 + 16)) : 0;     // the join's column, at 11 px mono
    // the links the data model knows among the files: an arc each at the files' left
    const at = (id) => files.findIndex((f) => f.file === id);
    const rels = ((g.map && g.map.links) || []).filter((l) => at(l.from) >= 0 && at(l.to) >= 0 && l.from !== l.to)
      .sort((x, y) => Math.abs(at(x.from) - at(x.to)) - Math.abs(at(y.from) - at(y.to)));
    const L = 0;                                       // the arcs stand in the card's own margin, left of the files
    const FILE_W = Math.round(clamp(W * 0.38, 134, 176));
    // the output's card is wide enough for its name on two lines, as far as the room between it and the files allows
    const outName = g.output ? (ui.out.name && slugOf(ui.out.name) === g.output.name ? ui.out.name : g.output.name) : '';
    const OUT_W = Math.round(clamp(Math.max(clamp(W * 0.32, 104, 160), twoLines(el, outName) + 44), 104, Math.max(104, W - L - FILE_W - PILL - 22)));
    const H = slots * (FILE_H + GAP) - GAP;
    const cy = (i) => i * (FILE_H + GAP) + FILE_H / 2;
    const a = join ? at(join.left.file) : 0, b = join ? at(join.right.file) : Math.min(1, slots - 1);
    const knotY = Math.round((cy(Math.max(0, a)) + cy(Math.max(0, b))) / 2), knotX = Math.round(L + FILE_W + (W - L - FILE_W - OUT_W) / 2);
    const outY = clamp(knotY - OUT_H / 2, 0, H - OUT_H);
    const hold = ran && phase >= 3 ? canvas.hold : null;
    /** Whether something is on the drawing for the first time (never on the first drawing: nothing arrives then). */
    const fresh = (key, on) => { if (on === false) { delete seen[key]; return false; } const isNew = !seen[key]; seen[key] = true; return isNew && !quiet; };
    const arrive = (key, node) => (fresh(key) ? Kit.enter(node) : node);

    const links = sv('svg', { class: 'nw-map-links', width: W, height: H, viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true' });
    const nodes = h('div.nw-map-nodes');
    el.style.height = px(H);
    App.put(el, links, nodes);
    const node = (attrs, x, y, w, kids) => {
      const n = h(attrs.onclick ? 'button.nw-node' : 'div.nw-node', Object.assign({ type: attrs.onclick ? 'button' : null, style: { left: px(x), top: px(y), width: px(w) } }, attrs), kids);
      nodes.appendChild(n);
      return n;
    };

    // the files: a faint outline until one is read, dashed until it is confirmed
    for (let i = 0; i < slots; i++) {
      const p = files[i];
      if (!p) { node({ class: 'nw-node-ghost', 'aria-hidden': 'true' }, L, i * (FILE_H + GAP), FILE_W, [Kit.icon('s-file', { size: 16 }), h('span.nw-node-text', null, h('i'), h('i'))]); continue; }
      const st = stateOf(p.file), counted = g.checks ? g.checks.files.find((x) => x.file === p.file) : null;
      const mine = ran && phase >= 2 ? ran.files.find((x) => x.file === p.file) : null;
      const heldNow = !!mine && mine.held.length > 0;
      // under the name: its rows, then its checks as a count (ticked once a first day has judged them)
      let end = null, sub = h('span.num', null, fmt.plural(p.rows, 'row'));
      if (!p.confirmed) sub = h('span', null, st.word || 'To confirm');
      else if (heldNow) sub = Kit.state.thing(st, { size: 'sm' });
      else if (mine) end = h('span.nw-node-count', { 'data-done': '' }, Kit.icon('check', { size: 12, stroke: 2 }), h('span.num', null, fmt.n(mine.passed)));
      else if (counted) end = h('span.nw-node-count', null, Kit.icon('s-gate', { size: 12 }), h('span.num', null, fmt.n(counted.checks)));
      if (end) { sub = h('span.nw-node-sub', null, sub, end); end = null; }
      const n = node({
        'data-act': 'node', 'data-node': p.file, 'data-kind': 'file', 'data-state': !p.confirmed ? 'confirm' : heldNow ? 'held' : ran && phase >= 1 ? 'read' : 'draft',
        'aria-label': `${p.name}: ${!p.confirmed ? 'to confirm' : fmt.plural(p.rows, 'row')}${counted ? ', ' + fmt.plural(counted.checks, 'check') : ''}`,
        onclick: () => toStep(counted && p.confirmed ? 'checks' : 'files', { file: p.file }),
      }, L, i * (FILE_H + GAP), FILE_W, [Kit.icon('s-file', { size: 16 }), h('span.nw-node-text', null, h('b', null, p.name), sub), end]);
      arrive('file:' + p.file, n);
      if (end && counted && !mine) Kit.tip(end, fmt.plural(counted.checks, 'check') + ' proposed');
    }

    // the join: the two files' lines meet at a knot; before it is made, the knot is a faint ring
    const path = (d, cls) => links.appendChild(sv('path', { d, class: cls }));
    // the data model's links: a dotted arc from one file to the other at their left, the nearest pair innermost
    rels.forEach((l, k) => {
      const y1 = cy(at(l.from)), y2 = cy(at(l.to)), out = 8 + 6 * Math.min(k, 2), x = L, dy = y2 > y1 ? -1 : 1;
      const arc = path(`M${x},${y1}C${x - out},${y1} ${x - out},${y2 + dy * 4} ${x},${y2 + dy * 4}`, 'nw-map-rel');
      links.appendChild(sv('circle', { cx: x, cy: y2 + dy * 4, r: 2, class: 'nw-map-rel-end' }));
      if (fresh('rel:' + l.from + l.to + l.column)) Kit.draw(arc, { ms: 400 });
    });
    if (join && a >= 0 && b >= 0) {
      const lit = !!ran && phase >= 3 && !hold;
      const cause = hold ? files.findIndex((f) => f.file === hold.cause) : -1;
      [a, b].forEach((i) => {
        const p = path(curve(L + FILE_W, cy(i), knotX - PILL / 2, knotY), 'nw-map-link' + (i === cause ? ' nw-map-hold' : lit ? ' nw-map-lit' : ''));
        const news = [fresh('link:' + join.left.file + join.right.file + join.on + i), fresh('hold:' + i, i === cause), fresh('lit:' + i, lit)];
        if (news.some(Boolean)) Kit.draw(p, { ms: 400 });
      });
      const out = path(`M${knotX + PILL / 2},${knotY}H${W - OUT_W}`, 'nw-map-link' + (hold ? ' nw-map-hold' : lit ? ' nw-map-lit' : '') + (g.output ? '' : ' nw-map-stub'));
      const news = [fresh('link:out', !!g.output), fresh('hold:out', !!hold && !!g.output), fresh('lit:out', lit && !!g.output)];
      if (news.some(Boolean)) Kit.draw(out, { ms: 400, delay: 120 });
      // the knot is the column they are joined on, as a pill the two lines meet at
      links.appendChild(sv('rect', { x: knotX - PILL / 2, y: knotY - 9, width: PILL, height: 18, rx: 9, class: 'nw-map-knot' + (hold ? ' nw-map-knot-hold' : lit ? ' nw-map-knot-lit' : '') }));
      links.appendChild(sv('text', { x: knotX, y: knotY + 3.5, class: 'nw-map-t' + (lit ? ' nw-map-t-lit' : ''), 'text-anchor': 'middle' }, join.on));
    } else if (slots > 1) {
      links.appendChild(sv('circle', { cx: knotX, cy: knotY, r: 4, class: 'nw-map-knot nw-map-ghost' }));
      path(`M${knotX + 4},${knotY}H${W - OUT_W}`, 'nw-map-link nw-map-stub');
    } else if (files[0] && g.output) path(`M${L + FILE_W},${cy(0)}H${W - OUT_W}`, 'nw-map-link' + (ran && phase >= 3 ? ' nw-map-lit' : ''));

    // the output: a faint outline until it is named
    if (!g.output) node({ class: 'nw-node-ghost', 'aria-hidden': 'true' }, W - OUT_W, outY, OUT_W, [Kit.icon('s-output', { size: 16 }), h('span.nw-node-text', null, h('i'), h('i'))]);
    else {
      const st = stateOf(g.output.name), done = !!ran && phase >= 4;
      const name = outName;
      const sub = !done ? h('span', null, ran ? 'Running' : 'Not run yet')
        : ran.published ? h('span.nw-node-ok', null, Kit.icon('check', { size: 12, stroke: 2 }), h('span.num', null, ran.output.rows === null ? 'Published' : fmt.plural(ran.output.rows, 'row')))
          : Kit.state.thing(st, { size: 'sm' });
      const n = node({ 'data-act': 'node', 'data-node': g.output.name, 'data-kind': 'output', 'data-state': !done ? 'draft' : ran.published ? 'published' : 'waits', class: 'nw-node-out', onclick: () => toStep('output'),
        'data-lines': twoLines(el, name) + 44 > OUT_W ? '3' : null },          // where two lines cannot hold it (a phone), three
        W - OUT_W, outY, OUT_W, [Kit.icon('s-output', { size: 16 }), h('span.nw-node-text', null, h('b', { class: name === g.output.name ? 'mono' : null }, name), sub)]);
      const tall = n.offsetHeight;                       // a long name takes two lines: the card stays centred on the knot
      if (tall > OUT_H) n.style.top = px(clamp(knotY - tall / 2, 0, Math.max(0, H - tall)));
      arrive('output', n);
    }
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', `${g.name}: ${files.length ? fmt.list(files.map((f) => f.name)) : 'no files yet'}${rels.length ? '; ' + rels.map((l) => `${l.fromName} ${l.rel} ${l.toName}`).join(', ') : ''}${join ? `; ${join.left.name} joined to ${join.right.name} on ${join.on}` : ''}${g.output ? '; it publishes ' + g.output.name : ''}.`);
  }
  /** How wide a name must be to stand on two lines of a card's 13 px title: the narrower of its best two-line breaks. */
  let measurer = null;
  function twoLines(el, text) {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    if (!words.length || !root.document) return 0;
    measurer = measurer || root.document.createElement('canvas').getContext('2d');
    if (!measurer) return 0;
    measurer.font = '500 13px ' + root.getComputedStyle(el).fontFamily;
    const w = (list) => measurer.measureText(list.join(' ')).width;
    if (words.length === 1) return Math.ceil(w(words));
    let best = Infinity;
    for (let i = 1; i < words.length; i++) best = Math.min(best, Math.max(w(words.slice(0, i)), w(words.slice(i))));
    return Math.ceil(best) + 2;
  }
  /** A name as the engine keeps it: lower case, an underscore for anything else. */
  const slugOf = (name) => String(name || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

  // ----------------------------------------------------------------------------------------- step 1: files ----

  function readOffered(names) {
    names.forEach((name) => State.build.readFile(name));
    ui.openFile = null;
    renderStep();
  }
  /** Files that were dropped: one of the demo's own by its name, else read as the next of them (and it says so). */
  function takeFiles(files) {
    files.forEach((file) => {
      const g = State.build.get();
      const left = g ? g.offered.filter((o) => !o.read) : [];
      if (!left.length) return;
      const same = left.find((o) => o.name.toLowerCase() === String(file.name).toLowerCase());
      const as = same || left[0];
      const r = State.build.readFile(as.name);
      if (r.ok && !same) ui.taken = { dropped: file.name, as: as.name };
    });
    ui.openFile = null;
  }

  function stepFiles(g) {
    const unread = g.offered.filter((o) => !o.read), toConfirm = g.files.filter((f) => !f.confirmed);
    if (ui.openFile === null || (ui.openFile && !fileOf(g, ui.openFile))) ui.openFile = toConfirm.length ? toConfirm[0].file : '';
    const offered = (label, first) => h('div.nw-offered', null,
      h('div.nw-offered-head', null, h('span.t-label', null, label), first ? h('span.t-small.t-muted', null, 'any CSV you drop is read as the next of these') : null),
      h('div.k-list', null, unread.map((o) => {
        const row = Kit.row({ icon: 'file-spreadsheet', title: o.title, sub: h('span.mono', null, o.name), end: Kit.icon('plus', { size: 16 }), act: 'offered-file', onClick: () => readOffered([o.name]) });
        row.dataset.file = o.file;
        return row;
      })));
    const took = ui.taken ? h('p.t-small.t-muted.nw-took', null, h('span.mono', null, ui.taken.dropped), ' was read as ', h('span.mono', null, ui.taken.as), '.') : null;
    const body = !g.files.length
      ? [Kit.dropzone({ title: 'Drop the files a source sends', hint: 'CSV, or press to choose', accept: '.csv,text/csv', onFiles: (files) => { takeFiles(files); renderStep(); }, onPick: () => readOffered(unread.map((o) => o.name)) }), offered('In this demo', true)]
      : [h('div.nw-props', null, g.files.map((p) => proposal(p, g))), took, !toConfirm.length ? modelLinks(g) : null, unread.length ? offered('Add another') : null];
    return { sub: 'what each one holds', body, lead: toConfirm.length > 0, said: g.files.length ? `${fmt.n(g.files.length - toConfirm.length)} of ${fmt.plural(g.files.length, 'file')} confirmed` : null };
  }

  /** What the confirmed files bring to the data model: each link the model has among them, as a sentence a chip. */
  function modelLinks(g) {
    const links = (g.map && g.map.links) || [];
    if (!links.length) return null;
    const chip = (l) => {
      const el = h('span.nw-link', null, h('b', null, l.fromName), h('span.t-muted', null, l.rel), h('b', null, l.toName), h('span.mono.t-muted', null, 'on ' + l.column));
      return el;
    };
    return h('div.nw-links', null,
      h('span.t-label', null, 'In the data model'),
      h('div.nw-links-list', null, links.map(chip)));
  }

  const ROLE_ICONS = { key: 'key-round', category: 'tag', number: 'hash', date: 'calendar', text: 'type' };
  /** A note to open: a small mark that says it on hover or focus. */
  function noteMark(text) {
    const el = h('span.nw-note', { tabindex: '0', role: 'note', 'aria-label': text }, Kit.icon('info', { size: 14 }));
    Kit.tip(el, text);
    return el;
  }

  /** A column at the head of the sample: its type mark and its name, then what it is; a coded column's values as bars. */
  function columnHead(c) {
    const name = h('span.nw-col-name', null, Kit.icon(c.unknown ? 's-unusual' : ROLE_ICONS[c.role] || 'type', { size: 12 }), h('span.mono', null, c.name), c.readAs ? h('span.nw-col-as', null, 'as ' + c.readAs) : null);
    Kit.tip(name, `${c.title}: ${c.means}`);
    // what it is, only where that says more than its name ("Tier" under tier says nothing)
    const same = String(c.title).toLowerCase() === String(c.name).replace(/_/g, ' ').toLowerCase();
    const what = () => (same ? null : h('span.nw-col-what', null, c.title));
    let under = what() || h('span.nw-col-what', { 'aria-hidden': 'true' }, '\u00a0');
    if (c.values && c.values.length) {
      const max = Math.max.apply(null, c.values.map((v) => v.share));
      under = h('span.nw-bars', { role: 'img', 'aria-label': `${c.title}: ${fmt.list(c.values.map((v) => `${v.label} ${fmt.pct(v.share)}`))}` },
        c.values.map((v) => h('i', { style: { '--h': (v.share / max).toFixed(3) }, 'data-tip': `${v.label}: ${fmt.n(v.n)}, ${fmt.pct(v.share)}` })), what());
      Kit.tip(under, (bar) => bar.dataset.tip, { within: 'i', delay: 80 });
    }
    return h('span.nw-col', { 'data-unknown': c.unknown ? '' : null }, name, under);
  }

  /** The file's columns over a sample of its rows: one object, as a notebook shows a table. */
  function sampleTable(p) {
    const s = p.sample;
    const byName = (name) => p.columns.find((c) => c.name === name) || { name, title: name, means: '', role: 'text' };
    const columns = (s ? s.columns.map(byName) : p.columns).map((c, i) => ({ key: i, title: columnHead(c) }));
    // no sample: the rows are counted (the meta above says how many, of which day), none of them can be shown
    const none = p.rows === null || p.rows === undefined ? p.sampleNote : 'The data counts these rows but carries none of them, so no sample can be shown.';
    return Kit.table({ columns, rows: s ? s.rows : [], mono: true, label: p.name, empty: none,
      caption: s ? [h('span', null, s.said), s.note ? noteMark(s.note) : null] : null });
  }

  /** A column that arrives under another name: the two names side by side, what joins on it, and how to read it. */
  function mismatchBlock(p) {
    const mm = p.mismatch, why = ui.refused[p.file], files = mm.joinsOn.files;
    // the two names are the banner's title; the Illustration mark stands by them, away from the one filled button
    const names = h('span.nw-mm-names', null, h('code.k-chip.k-chip-mono', null, mm.column), Kit.icon('arrow-right', { size: 14 }), h('code.k-chip.k-chip-mono', null, mm.readAs),
      mm.illustration ? Kit.illustration(mm.why) : null);
    const read = Kit.button(`Read ${mm.column} as ${mm.readAs}`, { kind: 'primary', act: 'read-as', onClick: () => confirmFile(p.file, true) });
    return h('div.nw-mm', null,
      Kit.banner([names, h('span.nw-mm-said', null, cap(mm.said.replace(/^Read \S+ as \S+: then /, '')))], { tone: 'warn' }),
      why ? h('p.nw-mm-why', { role: 'alert' }, Kit.icon('corner-down-right', { size: 14 }), h('span', null, why + '.')) : null,
      h('div.nw-mm-acts', null, read),
      Kit.fold(`${fmt.plural(files.length, 'file')} join on ${mm.joinsOn.column}`, [h('div.cluster', null, files.map((f) => h('span.k-chip', null, f.name))), mm.reasons.map((r) => h('p.t-small.t-muted', null, r))], { act: 'joins-on' }));
  }

  function confirmFile(file, readAs) {
    const r = State.build.confirm(readAs ? { file, readAs: true } : { file });
    if (!r.ok) { ui.refused[file] = r.why; renderStep(); const read = screen.stepHost.querySelector('[data-act="read-as"]'); if (read) read.focus(); return; }
    delete ui.refused[file];
    ui.openFile = null;                                  // the next one to confirm opens
    renderStep();
    const next = screen.stepHost.querySelector('.btn-primary:not(:disabled)');
    if (next) next.focus({ preventScroll: true });
  }

  /** A file's proposal: what one row is, its key, its columns over a sample, what it would join to, and Confirm. */
  function proposal(p, g) {
    const isOpen = ui.openFile === p.file;
    const el = h('article.nw-prop', { 'data-file': p.file, 'data-state': p.confirmed ? 'confirmed' : 'confirm' });
    flag(el, 'data-open', isOpen);
    const state = p.confirmed ? Kit.state('passed', { thing: true, word: 'Confirmed', size: 'sm' }) : Kit.state('toCome', { thing: true, word: 'To confirm', size: 'sm' });
    App.add(el, h('button.nw-prop-head', { type: 'button', 'data-act': 'file-open', 'data-file': p.file, 'aria-expanded': String(isOpen), onclick: () => { ui.openFile = isOpen ? '' : p.file; renderStep(); } },
      Kit.tile('s-file', { size: 'lg' }),
      h('span.nw-prop-name', null, h('b', null, p.name), isOpen || p.confirmed ? h('span.mono', null, p.path) : null),
      isOpen ? null : h('span.nw-prop-brief', null, p.mismatch ? (p.mismatch.confirmed ? `${p.mismatch.column} read as ${p.mismatch.readAs}` : h('span.nw-prop-odd', null, Kit.icon('alert-triangle', { size: 14 }), `${p.mismatch.column}, not ${p.mismatch.readAs}`)) : p.row.said),
      h('span.nw-prop-state', { class: isOpen || p.confirmed ? null : 'nw-prop-state-quiet' }, state),
      Kit.icon('chevron-down', { size: 16, cls: 'nw-prop-chev' })));
    if (!isOpen) return el;

    const joins = p.joins.length || p.joinedBy.length ? h('div.nw-prop-joins', null,
      p.joins.length ? [h('span.t-label', null, 'Joins'), p.joins.map((j) => {
        const chip = h('span.k-chip', { class: fileOf(g, j.to) ? 'k-chip-ink' : null }, h('span.mono', null, j.column), Kit.icon('arrow-right', { size: 12 }), j.toName);
        Kit.tip(chip, `${p.name} ${j.rel} ${j.toName}, on ${j.toColumn}`);
        return chip;
      })] : null,
      p.joinedBy.length ? Kit.fold(`${fmt.plural(p.joinedBy.length, 'file')} join to it`, h('div.cluster', null, p.joinedBy.map((j) => h('span.k-chip', null, j.name)))) : null) : null;

    const lead = !p.confirmed && g.files.filter((f) => !f.confirmed)[0] === p;      // the one filled button goes to the next file to confirm
    const ask = p.unsure.find((u) => u.about === 'key');
    const withFile = (button) => { button.dataset.file = p.file; return button; };
    let foot = null;
    if (!p.confirmed && p.mismatch && !p.mismatch.confirmed) {
      foot = h('footer.nw-prop-foot', null, h('span.spacer'), withFile(Kit.button('Confirm', { act: 'file-confirm', onClick: () => confirmFile(p.file) })));
    } else if (!p.confirmed && ask) {
      const no = Kit.button('No, let me say', { act: 'file-no', onClick: () => Kit.popover(no, () => [h('p.t-body', null, ask.said), h('p.t-small.t-muted', null, p.basis + ' Naming another key is not acted out here.')], { title: 'Another key', placement: 'top', width: 300 }) });
      foot = h('footer.nw-prop-foot', null,
        h('p.nw-ask', null, Kit.icon('help-circle', { size: 16 }), h('span', null, ask.ask)),
        h('span.nw-ask-acts', null, withFile(Kit.button('Yes', { kind: lead ? 'primary' : 'line', icon: 'check', act: 'file-yes', onClick: () => confirmFile(p.file) })), no));
    } else if (!p.confirmed) {
      foot = h('footer.nw-prop-foot', null, h('span.spacer'), withFile(Kit.button('Confirm', { kind: lead ? 'primary' : 'line', icon: 'check', act: 'file-confirm', onClick: () => confirmFile(p.file) })));
    }
    App.add(el, h('div.nw-prop-body', null,
      p.mismatch && !p.mismatch.confirmed ? mismatchBlock(p) : null,
      h('div.nw-prop-lead', null, h('h2.nw-prop-said', null, p.row.said), noteMark(p.basis)),
      Kit.meta([['Key ', h('b', null, p.key.said)], p.sample || p.rows === null || p.rows === undefined ? null : `${fmt.plural(p.rows, 'row')} on ${p.dayLabel || g.dayLabel}`, fmt.plural(p.columns.length, 'column')]),
      sampleTable(p), joins, foot));
    return el;
  }

  // ---------------------------------------------------------------------------------------- step 2: checks ----

  /** Each recorded day as a strip's entry: would it have paused, was it marked to look at, or did it pass. */
  function trialDays(k, cur) {
    const t = k.tried, out = {}, marked = {};
    t.days.forEach((d) => { out[d] = true; });
    (t.markedDays || []).forEach((d) => { marked[d] = true; });
    const days = [];
    if (t.series) t.series.forEach((p) => days.push({ d: p.d, what: p.share === null ? null : `${fmt.n(p.n)} of ${fmt.n(p.of)}: ${fmt.pct(p.share, 2)}` }));
    else for (let d = cur.from; d <= cur.to; d = App.date.add(d, 1)) days.push({ d, what: null });
    return days.map((x) => ({ d: x.d, dom: +x.d.slice(8), state: out[x.d] ? 'held' : marked[x.d] ? 'unusual' : 'fine', tone: out[x.d] ? 'ok' : marked[x.d] ? 'warn' : '',
      word: out[x.d] ? 'Would have paused' : marked[x.d] ? 'Marked to look at' : 'Would have passed', what: x.what, isToday: false }));
  }

  /** A band tried on the days recorded: each day's share as a line, the band behind it, the days it would have paused
   * marked with the pause mark. The axis is fitted to the shares and the band, so a band with no room shows as one. */
  function bandChart(k) {
    const el = h('div.nw-band', { role: 'img' });
    let cur = k;
    el.update = (next) => { cur = next; el.redraw(); };
    el.light = (d) => el.querySelectorAll('.nw-band-day').forEach((day) => flag(day, 'data-on', day.getAttribute('data-d') === d));
    return fit(el, (W) => drawBand(el, cur, W), bags.step);
  }
  function drawBand(el, k, W) {
    const series = (k.tried.series || []).filter((p) => p.share !== null);
    if (!series.length) { App.put(el); return; }
    const H = 132, L = 40, R = 48, T = 14, B = 22;
    const shares = series.map((p) => p.share);
    let lo = Math.min(k.low, Math.min.apply(null, shares)), hi = Math.max(k.high, Math.max.apply(null, shares));
    const room = Math.max((hi - lo) * 0.14, 0.002);
    lo = Math.max(0, lo - room); hi = Math.min(1, hi + room);
    const X = (i) => L + (series.length > 1 ? (i * (W - L - R)) / (series.length - 1) : (W - L - R) / 2), Y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
    const svgEl = sv('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}`, class: 'nw-band-svg' });
    const add = (tag, attrs, text) => svgEl.appendChild(sv(tag, attrs, text === undefined ? null : text));
    const step = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2].find((x) => x >= (hi - lo) / 3.2) || 0.5, digits = step < 0.01 ? 1 : 0;
    for (let v = Math.ceil(lo / step - 1e-9) * step; v <= hi + 1e-9; v += step) {
      add('line', { x1: L, x2: W - R, y1: Math.round(Y(v)) + 0.5, y2: Math.round(Y(v)) + 0.5, class: 'nw-band-grid' });
      add('text', { x: L - 8, y: Math.round(Y(v)) + 4, 'text-anchor': 'end', class: 'nw-band-t' }, fmt.pct(v, digits));
    }
    // the band, with its bounds named at its end
    const top = Y(k.high), foot = Y(k.low);
    add('rect', { x: L, y: top, width: W - L - R, height: Math.max(1, foot - top), class: 'nw-band-zone' });
    [[k.high, top], [k.low, foot]].forEach((e) => {
      add('line', { x1: L, x2: W - R + 4, y1: e[1], y2: e[1], class: 'nw-band-edge' });
      add('text', { x: W - R + 8, y: e[1] + 4, class: 'nw-band-t nw-band-t-ink' }, fmt.pct(e[0], Math.abs(e[0] * 100 - Math.round(e[0] * 100)) > 1e-6 ? 1 : 0));
    });
    add('path', { d: 'M' + series.map((p, i) => `${X(i).toFixed(1)},${Y(p.share).toFixed(1)}`).join('L'), class: 'nw-band-line' });
    // a day: a place to point at, and its mark where the band would have paused it
    const pitch = series.length > 1 ? (W - L - R) / (series.length - 1) : W - L - R;
    series.forEach((p, i) => {
      const x = X(i), y = Y(p.share);
      const day = add('g', { class: 'nw-band-day', 'data-d': p.d, 'data-out': p.out ? '' : null, 'data-tip': `${p.label}: ${fmt.n(p.n)} of ${fmt.n(p.of)}, ${fmt.pct(p.share, 2)}${p.out ? ' · would have paused' : ''}` });
      day.appendChild(sv('rect', { x: x - pitch / 2, y: T - 8, width: pitch, height: H - T - B + 12, class: 'nw-band-hit' }));
      day.appendChild(sv('line', { x1: x, x2: x, y1: T - 2, y2: H - B, class: 'nw-band-rule' }));
      day.appendChild(sv('circle', { cx: x, cy: y, r: p.out ? 3 : 2.5, class: 'nw-band-dot' }));
      if (p.out) { day.appendChild(sv('path', { d: `M${x - 1.75},${T - 8}v6M${x + 1.75},${T - 8}v6`, class: 'nw-band-pause' })); day.appendChild(sv('line', { x1: x, x2: x, y1: H - B, y2: H - B + 4, class: 'nw-band-tick' })); }
    });
    add('text', { x: L, y: H - 4, class: 'nw-band-t' }, fmt.dayShort(series[0].d));
    add('text', { x: W - R, y: H - 4, 'text-anchor': 'end', class: 'nw-band-t' }, fmt.dayShort(series[series.length - 1].d));
    Kit.tip(svgEl, (day) => day.getAttribute('data-tip'), { within: '.nw-band-day', delay: 60 });
    App.put(el, svgEl);
    el.setAttribute('aria-label', `${cap(k.says)}: ${k.tried.said}${k.tried.labels.length ? ' (' + fmt.list(k.tried.labels) + ')' : ''}.`);
  }

  /** Where a band stands on a track from none to all: a small picture for a row. */
  const miniBand = (k) => h('span.nw-mini-band', { 'aria-hidden': 'true', style: { '--lo': k.low.toFixed(4), '--hi': k.high.toFixed(4) } }, h('i'));

  function stepChecks(g) {
    const confirmed = g.files.filter((f) => f.confirmed);
    let all = confirmed.map((f) => State.build.proposeChecks(f.file)).filter((c) => c.ok);        // every file's, so the one line counts them all
    const tightIn = all.find((c) => c.checks.some((k) => k.tight));
    if (!ui.checksFile || !all.some((c) => c.file === ui.checksFile)) ui.checksFile = (tightIn || all[0]).file;
    const list = h('div.nw-ck-list');
    const fill = () => {
      empty(bags.step);
      all = confirmed.map((f) => State.build.proposeChecks(f.file)).filter((c) => c.ok);
      App.put(list, checksOf(all.find((c) => c.file === ui.checksFile) || all[0]));
    };
    const tabs = Kit.tabs({ label: 'The checks of', value: ui.checksFile, tabs: all.map((c) => ({ id: c.file, label: c.name, count: c.checks.length })),
      onChange: (id) => { ui.checksFile = id; ui.openCheck = null; Kit.swap(list, fill); } });
    tabs.querySelectorAll('[data-tab]').forEach((tab) => { tab.dataset.act = 'checks-file'; tab.dataset.file = tab.dataset.tab; });
    fill();
    return { sub: `tried on the ${fmt.plural(all[0].of, 'day')} recorded`, body: [h('div.nw-ck-top', null, tabs, Kit.illustration(all[0].how)), list], said: (now) => checksSaid(now.checks) };
  }

  /** One file's checks: a check that is too tight first, then every check as a row, a column's bands folded under it. */
  function checksOf(cur) {
    const file = cur.file, rows = {};
    const fileNoun = (fileOf(State.build.get(), file) || { row: { noun: { many: 'rows' } } }).row.noun.many;
    const keyOf = (id) => file + '/' + id;
    const again = () => State.build.proposeChecks(file);
    /** After a check changed where it stands: its row, the rows that count it, and the foot's one line. */
    const settle = (id) => {
      const now = again(), k = now.checks.find((x) => x.id === id);
      if (k && rows[id]) rows[id].set(k, now);
      Object.keys(rows).filter((key) => /^group:/.test(key)).forEach((key) => rows[key].set(null, now));
      drawChrome();
      return k;
    };
    const change = (id, what, quiet) => {
      const r = State.build.setCheck(Object.assign({ file, check: id }, what));
      if (!r.ok) { if (!quiet) Kit.toast(r.why, { tone: 'plain' }); return null; }
      return settle(id);
    };

    const strip = (k, now) => {
      if (!k.on) return h('span.nw-ck-none', null, 'Switched off');
      if (k.tried.n === null) return h('span.nw-ck-none', null, cap(k.tried.said), k.tried.illustration ? Kit.illustration(k.tried.why) : null);
      return Charts.strip(trialDays(k, now), { height: 14, today: false });
    };
    const figure = (k) => { const el = h('span.nw-ck-n.num', null, !k.on || k.tried.n === null ? '–' : fmt.n(k.tried.paused)); if (k.on && k.tried.n !== null) Kit.tip(el, cap(k.tried.said)); return el; };

    function checkRow(k, grouped) {
      const row = h('div.nw-ck', { 'data-check': k.id });
      const cells = { name: h('span.nw-ck-what'), mode: h('span.nw-ck-mode'), strip: h('span.nw-ck-strip'), n: h('span.nw-ck-fig') };
      let detail = null, chart = null;
      const sw = Kit.switch({ checked: k.on, ariaLabel: cap(k.column ? k.says : k.plain), act: 'check-switch', onChange: (on) => change(k.id, { on }) });
      sw.dataset.check = k.id;
      const name = h('button.nw-ck-name', { type: 'button', 'data-act': 'check', 'data-check': k.id, 'aria-expanded': 'false' }, cells.name, Kit.icon('chevron-down', { size: 14, cls: 'nw-ck-chev' }));
      const paint = (c, now) => {
        flag(row, 'data-off', !c.on);
        App.put(cells.name, c.column ? [h('span', null, grouped ? c.label : `${c.title}: ${c.label}`), miniBand(c), h('span.num.t-muted', null, bandSaid(c.low, c.high))] : h('span', null, cap(c.plain)));
        App.put(cells.mode, c.mode === 'hold' ? 'Holds' : 'Warns');
        App.put(cells.strip, strip(c, now));
        App.put(cells.n, figure(c));
      };
      const openDetail = (c) => {
        const t = c.tried;
        const mode = Kit.segmented({ size: 'sm', label: 'If it fails', value: c.mode, options: [{ id: 'hold', label: 'Holds the day' }, { id: 'warn', label: 'Warns' }], onChange: (m) => change(c.id, { mode: m }) });
        mode.querySelectorAll('[data-seg]').forEach((b) => { b.dataset.act = 'check-mode'; });
        const parts = [h('p.nw-ck-says', null, c.says + '.'),
          Kit.meta([c.kind === 'learned' ? 'Learned from the days recorded' : 'A written rule', t.n === null ? null : cap(t.said), t.how || null])];
        if (c.column) {
          chart = bandChart(c);
          const bound = (which, label) => Kit.field({ label, control: Kit.number({ value: +(c[which] * 100).toFixed(1), min: 0, max: 100, step: 0.1, unit: '%', label: `${label}, of ${fileNoun}`,
            onChange: (v) => { const k2 = change(c.id, { [which]: v / 100 }, true); if (k2 && chart) chart.update(k2); } }) });
          parts.push(chart, h('div.nw-ck-bounds', null, bound('low', 'From'), bound('high', 'To')), h('p.t-small.t-muted', null, cap(c.usualSaid) + ` of ${fileNoun}.`));
        }
        parts.push(h('div.nw-ck-modes', null, h('span.t-label', null, 'If it fails'), mode));
        return h('div.nw-ck-detail', null, parts);
      };
      const toggle = (on, c) => {
        if (detail) { detail.remove(); detail = null; chart = null; }
        name.setAttribute('aria-expanded', String(on));
        flag(row, 'data-open', on);
        if (on) { detail = openDetail(c || again().checks.find((x) => x.id === k.id)); row.appendChild(Kit.enter(detail)); }
      };
      name.addEventListener('click', () => {
        const on = ui.openCheck !== keyOf(k.id);
        Object.keys(rows).forEach((id) => { if (rows[id].close) rows[id].close(); });
        ui.openCheck = on ? keyOf(k.id) : null;
        toggle(on);
      });
      App.add(row, h('div.nw-ck-row', null, h('span.nw-ck-sw', null, sw), name, cells.mode, cells.strip, cells.n));
      paint(k, cur);
      row.set = (c, now) => { paint(c, now); sw.value = c.on; };
      row.close = () => { if (detail) toggle(false); };
      rows[k.id] = row;
      if (ui.openCheck === keyOf(k.id)) toggle(true, k);
      return row;
    }

    /** A coded column's bands, folded under one row: the days any of them would have paused. */
    function groupRow(column, bands) {
      const key = 'group:' + column, row = h('div.nw-ck.nw-ck-group', { 'data-group': column });
      const inside = h('div.nw-ck-in');
      const cells = { strip: h('span.nw-ck-strip'), n: h('span.nw-ck-fig') };
      const head = h('button.nw-ck-name', { type: 'button', 'data-act': 'check-group', 'data-group': column, 'aria-expanded': 'false' },
        h('span.nw-ck-what', null, h('span', null, bands[0].title), h('span.t-muted.num', null, fmt.plural(bands.length, 'value'))), Kit.icon('chevron-down', { size: 14, cls: 'nw-ck-chev' }));
      const paint = (now) => {
        const mine = now.checks.filter((x) => x.column === column), days = {};
        mine.forEach((x) => { if (x.on) x.tried.days.forEach((d) => { days[d] = true; }); });
        const any = mine.find((x) => x.on) || mine[0];
        const all = Object.keys(days).sort();
        App.put(cells.strip, mine.some((x) => x.on) ? Charts.strip(trialDays({ tried: { days: all, series: null } }, now), { height: 14, today: false }) : h('span.nw-ck-none', null, 'Switched off'));
        App.put(cells.n, h('span.nw-ck-n.num', null, any && any.on ? fmt.n(all.length) : '–'));
      };
      const show = (on) => {
        ui.groups[file + '/' + column] = on;
        head.setAttribute('aria-expanded', String(on));
        flag(row, 'data-open', on);
        App.put(inside, on ? again().checks.filter((x) => x.column === column).map((x) => checkRow(x, true)) : null);
      };
      head.addEventListener('click', () => show(!ui.groups[file + '/' + column]));
      // one switch for the column's bands together: each band is switched in the engine, then the rows drawn again
      const sw = Kit.switch({ checked: bands.some((x) => x.on), ariaLabel: `${bands[0].title}: every value in its usual share`, act: 'check-switch', onChange: (on) => {
        again().checks.filter((x) => x.column === column).forEach((x) => State.build.setCheck({ file, check: x.id, on }));
        const now = again();
        paint(now);
        if (ui.groups[file + '/' + column]) show(true);
        drawChrome();
      } });
      sw.dataset.check = 'group:' + column;
      App.add(row, h('div.nw-ck-row', null, h('span.nw-ck-sw', null, sw), head, h('span.nw-ck-mode', null, bands[0].mode === 'hold' ? 'Holds' : 'Warns'), cells.strip, cells.n), inside);
      paint(cur);
      row.set = (c, now) => { paint(now); sw.value = now.checks.some((x) => x.column === column && x.on); };
      rows[key] = row;
      if (ui.groups[file + '/' + column] || bands.some((x) => ui.openCheck === keyOf(x.id))) show(true);
      return row;
    }

    // a check that is too tight stands first, with what its trial found and the band the engine would move it to
    const tight = cur.checks.find((k) => k.tight);
    const order = [];
    cur.checks.filter((k) => k !== tight).forEach((k) => {
      if (!k.column) { order.push(checkRow(k)); return; }
      const bands = cur.checks.filter((x) => x.column === k.column && x !== tight);
      if (bands[0] !== k) return;
      order.push(bands.length > 1 ? groupRow(k.column, bands) : checkRow(k));
    });
    return [
      tight ? tightCard(file, tight, { settle, fileNoun }) : null,
      h('div.nw-ck-table', null,
        h('div.nw-ck-head', { 'aria-hidden': 'true' }, h('span'), h('span', null, 'Check'), h('span', null, 'If it fails'), h('span', null, fmt.plural(cur.of, 'day')), h('span.nw-ck-fig', null, 'Paused')),
        order),
    ];
  }

  /** A band proposed with no room: its trial as a picture, the days it would have paused, and the engine's own way out. */
  function tightCard(file, k, tools) {
    const chart = bandChart(k);
    const title = h('b.nw-tight-name', null, `${k.title}: ${k.says}`);
    const mark = h('span.nw-tight-mark', { tabindex: '0' }, Kit.state('unusual', { word: 'Too tight' }));
    const cut = k.tightSaid.indexOf('. ');
    const said = h('p.nw-tight-said', null, (cut > 0 ? k.tightSaid.slice(0, cut + 1) : k.tightSaid).replace(/^Too tight: it/, 'It'));
    if (cut > 0) Kit.tip(mark, k.tightSaid.slice(cut + 2));
    const days = h('div.nw-tight-days', null, k.tried.days.map((d) => {
      const chip = h('span.k-chip.nw-tight-day', { tabindex: '0' }, fmt.dayShort(d));
      chip.addEventListener('pointerenter', () => chart.light(d)); chip.addEventListener('pointerleave', () => chart.light(null));
      chip.addEventListener('focus', () => chart.light(d)); chip.addEventListener('blur', () => chart.light(null));
      return chip;
    }));
    const acts = h('div.nw-tight-acts');
    const card = h('section.nw-tight', { 'data-check': k.id, 'aria-label': 'A check that is too tight' },
      h('div.nw-tight-head', null, mark, title, k.illustration ? Kit.illustration(k.why) : null), chart, said, days, acts);
    const loosen = Kit.button(`Loosen to ${bandSaid(k.loosen.low, k.loosen.high)}`, { icon: 'sliders-horizontal', act: 'check-loosen', onClick: () => {
      const was = { low: k.low, high: k.high };
      const r = State.build.setCheck({ file, check: k.id, low: k.loosen.low, high: k.loosen.high });
      if (!r.ok) { Kit.toast(r.why, { tone: 'plain' }); return; }
      Kit.toast(`${r.says}: ${r.tried.said}`, { undo: () => { State.build.setCheck({ file, check: k.id, low: was.low, high: was.high }); if (screen && screen.mode === 'files') renderStep(); } });
      // the same card, redrawn where it stands: the band with room, and what its trial says now
      App.put(mark, Kit.enter(Kit.state('passed', { thing: true, word: 'Loosened', tone: 'ok' })));
      title.textContent = `${r.title}: ${r.says}`;
      Kit.swap(chart, () => chart.update(r));
      Kit.swap(said, () => { said.textContent = cap(r.tried.said) + '.'; });
      Kit.leave(days); App.put(acts, h('span.t-small.t-muted', null, k.loosen.said + '.'));
      drawChrome();
    } });
    Kit.tip(loosen, k.loosen.said);
    App.put(acts, loosen);
    return card;
  }

  // ------------------------------------------------------------------------------------------ step 3: join ----

  function stepJoin(g) {
    const files = g.files.filter((f) => f.confirmed);
    if (files.length < 2) return { sub: 'two files, on a column they share', body: Kit.empty({ icon: 'link', title: 'A join takes two files', text: 'This flow reads one: what it publishes is built from that file alone.' }) };
    const made = g.joins[0] || null;
    const shared = (l, r) => { const names = fileOf(g, r).columns.map(readName); return fileOf(g, l).columns.map(readName).filter((n) => names.indexOf(n) >= 0); };
    if (!ui.join) {
      const link = g.map.links[0];
      ui.join = made ? { left: made.left.file, right: made.right.file, on: made.on }
        : link ? { left: link.from, right: link.to, on: link.column } : { left: files[0].file, right: files[1].file, on: shared(files[0].file, files[1].file)[0] || null };
    }
    const pick = ui.join;
    const same = !!made && made.left.file === pick.left && made.right.file === pick.right && made.on === pick.on;
    const set = (what, value) => {
      pick[what] = value;
      if (pick.left === pick.right) pick[what === 'left' ? 'right' : 'left'] = (files.find((f) => f.file !== value) || {}).file;
      const both = shared(pick.left, pick.right);
      if (both.indexOf(pick.on) < 0) { const link = g.map.links.find((l) => (l.from === pick.left && l.to === pick.right) || (l.from === pick.right && l.to === pick.left)); pick.on = link && both.indexOf(link.column) >= 0 ? link.column : both[0] || null; }
      renderStep();
    };
    const fileMenu = (side, act) => Kit.menuButton(fileOf(g, pick[side]).name, () => files.map((f) => ({ id: f.file, label: f.name, icon: 's-file', hint: fmt.plural(f.rows, 'row'), checked: f.file === pick[side], onSelect: () => set(side, f.file) })), { icon: 's-file', act });
    const onMenu = Kit.menuButton(pick.on || 'No shared column', () => shared(pick.left, pick.right).map((n) => ({ id: n, label: n, icon: 'key-round', checked: n === pick.on, onSelect: () => set('on', n) })), { icon: 'key-round', act: 'join-on', disabled: !pick.on });
    onMenu.classList.add('mono');
    const run = same ? null : Kit.button('Join', { kind: 'primary', icon: 'link', act: 'join-run', disabled: !pick.on, onClick: () => {
      const r = State.build.join({ left: pick.left, right: pick.right, on: pick.on });
      if (!r.ok) { Kit.toast(r.why, { tone: 'plain' }); return; }
      renderStep();
    } });
    const runEl = same ? h('span.nw-join-done', null, Kit.icon('check', { size: 14, stroke: 2 }), 'Joined') : run;      // made: pick another to join again
    const picker = h('div.nw-join-pick', null, fileMenu('left', 'join-left'), h('span.t-muted', null, 'to'), fileMenu('right', 'join-right'), h('span.t-muted', null, 'on'), onMenu, h('span.spacer'), runEl);
    let result;
    if (same) {
      const s = made.sample;
      result = [
        h('p.t-lead.nw-join-said', null, made.said),
        h('div.nw-join-match', null, made.illustration ? h('div.nw-join-illus', null, Kit.illustration(made.why)) : null, Charts.match(made)),
        s ? Kit.table({ columns: s.columns.map((name, i) => ({ key: i, title: name, lead: name === made.on })), rows: s.rows, mono: true, label: 'A sample of the result',
          caption: [h('span', null, s.of === null || s.of === undefined ? 'A sample of the result' : `A sample of the result: ${fmt.n(s.rows.length)} of ${fmt.plural(s.of, 'joined row')}`), s.note ? noteMark(s.note) : null] }) : null,
      ];
    } else {
      result = h('div.k-well.nw-join-wait', null, h('span.nw-join-ghost', { 'aria-hidden': 'true' }, h('i'), h('i')), h('p', null, `Join them to see how many rows match, on ${g.dayLabel}’s files.`));
    }
    return { sub: 'on a column they share', body: [picker, h('div.nw-join-out', null, result)], lead: !same };
  }

  // ---------------------------------------------------------------------------------------- step 4: output ----

  function stepOutput(g) {
    const made = g.output, j = g.joins[0] || null;
    const from = j ? [fileOf(g, j.left.file), fileOf(g, j.right.file)] : g.files.filter((f) => f.confirmed).slice(0, 1);
    const all = [];                                      // every column it may keep, once each, in the files' order
    from.forEach((f) => f.columns.forEach((c) => { const name = readName(c); if (!all.some((x) => x.name === name)) all.push({ name, title: c.title, col: c }); }));
    const key = j ? j.on : ((from[0] || { key: { columns: [] } }).key.columns[0] || null);
    const o = ui.out;
    if (made && !o.name) {                               // back on a draft whose output is made: the form says what it is
      o.name = made.name; o.where = made.where ? Object.assign({}, made.where) : null; o.purpose = made.contract.purpose || '';
      o.dropped = {}; all.forEach((a) => { if (made.columns.indexOf(a.name) < 0) o.dropped[a.name] = true; });
    }
    const wordsOf = (w) => { const a = all.find((x) => x.name === w.column) || { title: w.column, col: {} }; return { title: a.title, label: (a.col.labels && a.col.labels[w.value]) || w.value }; };
    const kept = () => all.filter((a) => !o.dropped[a.name]).map((a) => a.name);
    const sameWhere = (x, y) => (!x && !y) || (!!x && !!y && x.column === y.column && x.value === y.value);
    const synced = () => !!made && slugOf(o.name) === made.name && sameWhere(o.where, made.where) && kept().join() === made.columns.join() && (o.purpose || '') === (made.contract.purpose || '');
    const inSync = synced();
    let error = null;
    const make = (shown) => {
      const columns = kept();
      const r = State.build.output({ name: o.name, where: o.where ? { column: o.where.column, value: o.where.value } : undefined, columns: columns.length < all.length ? columns : undefined, contract: { purpose: o.purpose } });
      error = r.ok ? null : r.why;
      if (r.ok) { renderStep(); if (shown === true) showMade(); } else nameField.setError(error);
    };
    /** A press on the form: once the output is made it is made again at once, so the picture keeps up. */
    const touched = () => { if (State.build.get().output && o.name.trim()) make(); else renderStep(); };

    const nameField = Kit.field({ label: 'Name', hint: made ? ['Published as ', h('span.mono', null, made.name)] : 'Plain words: readers see it.',
      control: Kit.input({ value: o.name, placeholder: 'What to call it', act: 'output-name', onInput: (v) => { o.name = v; stale(); }, onEnter: () => make(true) }) });

    // the rows: all of them, or a filter the data model suggests (a coded column's value it marks bad), or another
    const offers = [];
    all.forEach((a) => (a.col.bad || []).forEach((v) => offers.push({ column: a.name, value: v })));
    if (o.where && !offers.some((x) => sameWhere(x, o.where))) offers.push(o.where);
    const chipFor = (w, label) => { const chip = Kit.chip(label, { pressed: sameWhere(o.where, w), act: 'output-filter', onClick: () => { o.where = w; touched(); } }); chip.dataset.filter = w ? `${w.column}=${w.value}` : 'all'; return chip; };
    const others = Kit.menuButton('Another value', () => {
      const items = [];
      all.filter((a) => a.col.values && a.col.values.length).forEach((a) => {
        items.push({ head: a.title });
        a.col.values.forEach((v) => items.push({ id: `${a.name}=${v.value}`, label: v.label, hint: fmt.n(v.n), checked: sameWhere(o.where, { column: a.name, value: v.value }), onSelect: () => { o.where = { column: a.name, value: v.value }; touched(); } }));
      });
      return items;
    }, { kind: 'ghost', sm: true, act: 'output-filter-more' });
    const rowsField = h('div.nw-out-field', null, h('span.k-label', null, 'Rows'),
      h('div.cluster', null, chipFor(null, 'Every row'), offers.map((w) => { const t = wordsOf(w); return chipFor(w, `${t.title} is ${t.label}`); }), others));

    const count = h('span', null, `${fmt.n(kept().length)} of ${fmt.n(all.length)} kept`);
    const colsField = h('div.nw-out-field', null, h('span.k-label', null, 'Columns', count),
      h('div.cluster.nw-out-cols', null, all.map((a) => {
        const chip = Kit.chip(a.name, { kind: 'mono', icon: a.name === key ? 'key-round' : null, pressed: !o.dropped[a.name], act: 'output-column', onClick: (on) => { if (on) delete o.dropped[a.name]; else o.dropped[a.name] = true; touched(); } });
        chip.dataset.column = a.name;
        if (a.name === key) { chip.disabled = true; Kit.tip(chip, 'The key stays'); } else Kit.tip(chip, `${a.title}: ${a.col.means}`);
        return chip;
      })));

    const purposeField = Kit.field({ label: 'The contract’s purpose', note: 'optional',
      control: Kit.input({ value: o.purpose, placeholder: 'Who reads it, and what for', act: 'output-purpose', onInput: (v) => { o.purpose = v; stale(); }, onEnter: () => make(true) }) });

    const makeButton = Kit.button(made ? 'Make it again' : 'Make the output', { kind: inSync ? 'line' : 'primary', icon: 's-output', act: 'output-make', onClick: () => make(true) });
    const changed = h('span.t-small.t-muted', { hidden: !made || inSync }, 'Changed since it was made');
    /** What was typed differs from what was made: the button that makes it again leads, where it stands. */
    function stale() {
      if (!made) return;
      const ok = synced();
      makeButton.classList.toggle('btn-primary', !ok); makeButton.classList.toggle('btn-line', ok);
      changed.hidden = ok;
      if (screen.lead !== !ok) { screen.lead = !ok; drawFoot(); }
    }
    const form = h('div.nw-out-form', null, nameField, rowsField, colsField, purposeField, h('div.nw-out-acts', null, makeButton, changed));
    return { sub: 'what the flow publishes', body: [form, made ? outputPreview(made, j, g, wordsOf) : null], lead: !inSync };
  }

  /** After the output is made by a press: what it publishes is brought into view, clear of the sticky foot. */
  function showMade() {
    const shown = screen && screen.stepHost.querySelector('.nw-out-preview'), foot = screen && screen.stepHost.querySelector('.nw-step-foot');
    if (!shown || !shown.scrollIntoView) return;
    root.requestAnimationFrame(() => {
      // the room under it is what the foot covers of the scrolling view: from the foot's top to the view's bottom
      let view = shown.parentElement;
      while (view && view !== root.document.body && !/(auto|scroll)/.test(root.getComputedStyle(view).overflowY)) view = view.parentElement;
      const bottom = view && view !== root.document.body ? view.getBoundingClientRect().bottom : root.innerHeight;
      const covered = foot ? clamp(bottom - foot.getBoundingClientRect().top, foot.offsetHeight, foot.offsetHeight + 40) : 56;
      shown.style.scrollMarginBottom = px(covered + 16);
      shown.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
    });
  }

  /** What the output would publish: its rows as a figure (and as a share of what was joined), a sample, its contract. */
  function outputPreview(made, j, g, wordsOf) {
    const w = made.where, t = w ? wordsOf(w) : null;
    const share = w && j && j.matched && made.rows !== null ? made.rows / j.matched : null;
    const bar = share === null ? null : h('div.nw-kept', { role: 'img', 'aria-label': `${fmt.n(made.rows)} of ${fmt.n(j.matched)} joined rows` },
      h('div.nw-kept-track', null, h('i', { style: { '--w': Math.max(share, 0.004).toFixed(4) } })),
      h('div.nw-kept-said', null, h('span', null, `${t.title} is ${t.label}: `, h('b.num', null, fmt.pct(share)), ` of ${fmt.plural(j.matched, 'joined row')}`)));
    // a sample: the join's own sample rows, as the output keeps them (its columns, its filter)
    const alone = j ? null : fileOf(g, (made.from || {}).file);
    const src = j ? j.sample : (alone ? alone.sample : null);
    let sample = null;
    if (src) {
      const names = src.columns.map((c) => { const col = alone ? alone.columns.find((x) => x.name === c) : null; return col ? readName(col) : c; });      // as they are read
      const at = made.columns.map((name) => names.indexOf(name));
      const wi = w ? names.indexOf(w.column) : -1;
      const rows = src.rows.filter((r) => !w || (wi >= 0 && String(r[wi]) === String(w.value))).map((r) => at.map((i) => (i < 0 ? null : r[i])));
      if (!rows.length && w) sample = h('p.nw-out-none', null, Kit.icon('table-2', { size: 16 }), h('span', null, `None of the ${fmt.n(src.rows.length)} sample rows has ${t.title} ${t.label}: its ${made.rows === null ? 'rows' : fmt.plural(made.rows, 'row')} are counted, not shown.`), src.note ? noteMark(src.note) : null);
      else sample = Kit.table({ columns: made.columns.map((name, i) => ({ key: i, title: name, lead: !!j && name === j.on })), rows, mono: true, label: 'A sample of the result',
        caption: [h('span', null, 'A sample of the result'), src.note ? noteMark(src.note) : null],
        more: rows.length && made.rows !== null ? `${fmt.n(rows.length)} of ${fmt.plural(made.rows, 'row')}` : null,
        empty: w ? `None of the ${fmt.n(src.rows.length)} sample rows has ${t.title} ${t.label}: its ${made.rows === null ? 'rows' : fmt.plural(made.rows, 'row')} are counted, not shown.` : 'The data carries no sample of these rows.' });
    }
    const c = made.contract;
    const contract = h('div.k-well.nw-contract', null,
      h('div.nw-contract-head', null, Kit.icon('badge-check', { size: 16 }), h('b', null, 'Contract'), h('span.mono.nw-contract-id', null, c.id), h('span.spacer'),
        h('span.k-chip.k-chip-line', null, 'v' + c.version), h('span.k-chip', null, cap(c.status)), h('span.k-chip', null, cap(c.sla.frequency))),
      c.purpose ? h('p.nw-contract-purpose', null, c.purpose) : null,
      Kit.fold(fmt.plural(c.columns.length, 'column'), Kit.table({ columns: [{ key: 'name', title: 'Column', mono: true, lead: true }, { key: 'type', title: 'Type', mono: true }, { key: 'means', title: 'What it is' }],
        rows: c.columns.map((col) => ({ name: col.name + (col.key ? ' (key)' : ''), type: col.type, means: col.means })), label: 'The contract’s columns' })));
    return h('div.nw-out-preview', null,
      h('div.nw-out-fig', null, h('span.t-fig', null, made.rows === null ? '–' : fmt.n(made.rows)), h('span.nw-out-unit', null, made.rows === 1 ? 'row' : 'rows'), h('span.t-muted', null, 'on ' + g.dayLabel), made.illustration ? Kit.illustration(made.why) : null),
      bar, sample, contract);
  }

  // ------------------------------------------------------------------------------------- step 5: first day ----

  /** What a first day does, part by part, and what each part found once it has run. */
  function runParts(g, phase) {
    const ran = g.ran, j = g.joins[0] || null, files = g.files.filter((f) => f.confirmed);
    const done = (n) => !!ran && phase >= n;
    const held = ran ? ran.held : [];
    // the checks a first day judges are those tried on the days recorded: one the data cannot try here is said apart
    const untried = g.checks && g.checks.untried ? g.checks.untried.length : 0;
    const all = ran ? ran.files.reduce((n, f) => n + f.checks, 0) : g.checks ? g.checks.n : null;
    const checks = all === null ? null : all - untried;
    const warnedOrHeld = ran ? ran.files.reduce((n, f) => n + (f.warned || []).length + (f.held || []).length, 0) : 0;
    const passed = ran ? Math.min(ran.files.reduce((n, f) => n + f.passed, 0), checks - warnedOrHeld) : null;
    const parts = [
      { title: `Read ${fmt.plural(files.length, 'file')}`, text: done(1) ? fmt.plural(ran.files.reduce((n, f) => n + f.rows, 0), 'row') : fmt.list(files.map((f) => f.name)), icon: 's-file', on: done(1) },
      { title: checks === null ? 'Judge every check' : `Judge ${fmt.plural(checks, 'check')}`, text: done(2) ? `${fmt.n(passed)} passed${held.length ? `, ${fmt.n(held.length)} holds the day` : ''}${untried ? ' · ' + untriedSaid(g.checks) : ''}` : untried ? cap(untriedSaid(g.checks)) : null, icon: 's-gate', on: done(2), bad: done(2) && held.length > 0 },
    ];
    if (j) parts.push({ title: `Join ${j.left.name} to ${j.right.name}`, text: done(3) && ran.joins[0] && ran.joins[0].matched !== null ? `${fmt.plural(ran.joins[0].matched, 'row')} matched` : `on ${j.on}`, icon: 'link', on: done(3) });
    parts.push({ title: `Publish ${g.output.name}`, text: done(4) ? (ran.published ? (ran.output.rows === null ? 'Published' : fmt.plural(ran.output.rows, 'row')) : 'Nothing is published') : null, icon: 's-output', on: done(4), ok: done(4) && ran.published, waits: done(4) && !ran.published });
    return Kit.timeline(parts.map((p) => ({ icon: p.on ? (p.bad ? 's-paused' : p.waits ? 's-waiting' : 'check') : p.icon, title: p.title, text: p.text, pending: !p.on, tone: p.bad || p.waits ? 'bad' : p.ok ? 'ok' : p.on ? 'ink' : null, open: p.bad })), { dense: true });
  }

  function stepRun(g) {
    const ran = g.ran, running = ui.running;
    const tl = h('div.nw-run-parts', null, runParts(g, running ? ui.phase : 9));
    if (running) {
      const busy = Kit.busy(Kit.button('Running', { kind: 'primary', icon: 'play', disabled: true, act: 'run-first' }), true);
      return { sub: g.dayLabel, body: [h('div.nw-run-go', null, busy, Kit.will('On', g.dayLabel + '’s files')), tl], lead: true };
    }
    if (!ran) {
      const run = Kit.button('Run', { kind: 'primary', icon: 'play', act: 'run-first', onClick: runFirst });
      return { sub: g.dayLabel, body: [h('div.nw-run-go', null, run, Kit.will('Runs the flow on', g.dayLabel + '’s files')), tl], lead: true };
    }
    const cut = ran.said.indexOf(': ');
    const lead = cut > 0 ? ran.said.slice(0, cut) : ran.said, rest = cut > 0 ? cap(ran.said.slice(cut + 2)) : '';
    const mark = ran.published ? h('span.nw-run-pip', { 'data-tone': 'ok' }, Kit.icon('check', { size: 16, stroke: 2 })) : Kit.state('waiting', { bare: true, size: 'lg' });
    const head = h('div.nw-run-said', null, mark, h('div.nw-run-words', null, h('h2.t-page', null, lead + '.'), rest ? h('p.t-lead', null, rest) : null));
    const again = Kit.button('Run again', { icon: 'rotate-cw', act: 'run-first', onClick: runFirst });
    if (ran.published) return { sub: g.dayLabel, body: [head, tl, h('div.nw-run-go', null, again, ran.how ? Kit.illustration(ran.how) : null)] };
    // paused: the check that holds it, with the day against its band, and the way back to it
    const by = ran.held[0];
    const k = (State.build.proposeChecks(by.file).checks || []).find((x) => x.id === by.check) || null;
    const day = k && k.tried.series ? k.tried.series.find((p) => p.d === g.day) : null;
    const noun = (fileOf(g, by.file) || { row: { noun: { many: 'rows' } } }).row.noun.many;
    const fix = Kit.button('Change the check', { kind: 'primary', iconEnd: 'arrow-right', act: 'check-held', onClick: () => toStep('checks', { file: by.file, check: by.check }) });
    const held = h('div.nw-held', null,
      h('div.nw-held-head', null, Kit.tile('s-gate', { tone: 'bad' }), h('span.nw-held-name', null, h('span.t-label', null, 'The check that holds it'), h('b', null, `${by.name} · ${by.says}`))),
      day ? h('p.nw-held-said', null, `${g.dayLabel}: `, h('b.num', null, `${fmt.n(day.n)} of ${fmt.n(day.of)}`), ` ${noun}, ${fmt.pct(day.share, 2)}. Its band is ${fmt.pct(k.low, 2)} to ${fmt.pct(k.high, 2)}.`) : null,
      k && k.column ? bandChart(k) : null,
      h('div.nw-run-go', null, fix, again));
    return { sub: g.dayLabel, body: [head, tl, held], lead: true };
  }

  /** Run the first day: the engine counts it at once; the page acts it out, the flow so far lighting part by part. */
  function runFirst() {
    const r = State.build.runFirstDay();
    if (!r.ok) { Kit.toast(r.why, { tone: 'plain' }); return; }
    ui.running = true; ui.phase = 0;
    renderStep();
    const here = () => !!screen && screen.mode === 'files' && screen.step === 'run' && ui.running;
    const light = (n) => () => {
      if (!here()) return;
      ui.phase = n;
      const g = State.build.get(), host2 = screen.stepHost.querySelector('.nw-run-parts');
      if (host2) App.put(host2, runParts(g, n));
      screen.sofar.update(g, n);
    };
    beat().then(light(1)).then(beat).then(light(2)).then(beat).then(light(3)).then(beat).then(() => {
      const mine = ui.running;
      ui.running = false; ui.phase = 9;
      if (mine && screen && screen.mode === 'files') renderStep();
    });
  }

  // ------------------------------------------------------------------------------------------ step 6: save ----

  function stepSave(g) {
    const j = g.joins[0] || null, files = g.files.filter((f) => f.confirmed);
    if (!g.saved) {
      const save = Kit.button('Save to folder', { kind: 'primary', icon: 'save', act: 'save', onClick: () => {
        const s = State.build.save();
        if (!s.ok) { Kit.toast(s.why, { tone: 'plain' }); return; }
        ui.preview = null;
        Kit.toast(s.entry ? s.entry.text : cap(s.said));
        renderStep();
      } });
      const receipt = Kit.defs([
        ['Files', fmt.list(files.map((f) => f.name))],
        g.checks ? ['Checks', cap(checksSaid(g.checks).replace(/^(\d+ checks?): /, '$1, '))] : null,
        j ? ['Join', `${j.left.name} to ${j.right.name} on ${j.on}`] : null,
        ['Output', h('span', null, h('span.mono', null, g.output.name), g.output.rows === null ? null : `, ${fmt.plural(g.output.rows, 'row')}`)],
        ['Contract', 'v' + g.output.contract.version],
        ['First day', `${g.dayLabel}: ${g.ran && g.ran.published ? 'published' : 'not run'}`],
      ]);
      return { sub: 'a flow is a folder', body: [h('div.nw-receipt', null, receipt), h('div.nw-run-go', null, save, Kit.will('Writes', 'flow.json and its notebooks'))], lead: true };
    }
    const s = State.build.save();                        // saved already: the same entry, and the folder's files
    const shown = s.files.find((f) => f.name === ui.preview) || null;
    const iconOf = (name) => (/\.json$/.test(name) ? 'file-json' : 'notebook-text');
    const tree = h('div.nw-folder', null,
      h('div.nw-folder-name', null, Kit.icon('folder-open', { size: 16 }), h('span.mono', null, s.folder), s.illustration ? Kit.illustration(s.why) : null),
      h('div.k-list.nw-folder-files', null, s.files.map((f) => {
        const row = Kit.row({ icon: iconOf(f.name), title: h('span.mono', null, f.name), end: h('span.num', null, f.size), chevron: true, selected: f === shown, act: 'file-preview',
          onClick: () => { ui.preview = f === shown ? null : f.name; renderStep(); } });
        row.dataset.name = f.name;
        return row;
      })));
    const preview = shown ? Kit.enter(h('div.nw-folder-shown', null, h('p.t-small.t-muted', null, shown.what), Kit.file({ name: s.folder + shown.name, text: shown.text, size: shown.size, icon: iconOf(shown.name), height: 340 })))
      : h('div.k-well.nw-folder-hint', null, 'Press a file to read it.');
    const head = h('div.nw-run-said', null, h('span.nw-run-pip', { 'data-tone': 'ok' }, Kit.icon('check', { size: 16, stroke: 2 })), h('div.nw-run-words', null, h('h2.t-page', null, 'Saved.'), h('p.t-lead', null, cap(s.said) + '.')));
    const links = h('div.nw-run-go', null,
      Kit.link('See it on the pipeline', { arrow: true, act: 'see-pipeline', onClick: () => open('pipeline') }),
      Kit.button('New flow', { icon: 'plus', act: 'new-again', onClick: () => goNew({}) }));
    return { sub: 'a flow is a folder', body: [head, h('div.nw-folder-cols', { 'data-shown': shown ? '' : null }, tree, preview), links] };
  }

  const STEP_VIEWS = { files: stepFiles, checks: stepChecks, join: stepJoin, output: stepOutput, run: stepRun, save: stepSave };

  // ================================================================================================= the view ====

  /** Cancel asks once; a draft with nothing in it goes without a word. */
  function askCancel(anchor) {
    const g = State.build.get();
    const drop = () => { const name = g ? g.name : ''; State.build.cancel(); ui = freshUi(); goNew({}); if (name) Kit.toast(name + ' discarded', { tone: 'plain' }); };
    if (!g || !g.files.length) { State.build.cancel(); ui = freshUi(); goNew({}); return; }
    Kit.popover(anchor, (el, close) => [
      h('p.t-body', null, `${g.name} is not saved: what you built here is lost.`),
      h('div.row.row-end', null, Kit.button('Keep building', { sm: true, kind: 'ghost', onClick: () => close() }), Kit.button('Discard', { sm: true, icon: 'trash-2', act: 'cancel-yes', onClick: () => { close(); drop(); } })),
    ], { title: 'Discard this flow?', placement: 'bottom-end', width: 280 });
  }

  /** The pane's bar for the screen on show. */
  function setBar(mode, g) {
    const Shell = root.Shell;
    if (!Shell || !Shell.bar) return;
    if (mode === 'files' && g) {
      const cancel = g.saved ? null : Kit.button('Cancel', { kind: 'ghost', act: 'cancel', onClick: (e) => askCancel(e.currentTarget) });
      Shell.bar({ title: 'New flow', sub: g.name, actions: cancel ? [cancel] : [] });
    } else if (mode === 'catalogue') Shell.bar({ title: 'New flow', sub: 'From the catalogue' });
    else Shell.bar({ title: 'New flow' });
  }

  function draw(params) {
    if (!host) return;
    const mode = params.mode === 'catalogue' || params.mode === 'files' ? params.mode : 'start';
    if (mode === 'files') { drawBuilder(params); return; }
    empty(bags.screen); empty(bags.step);
    screen = { mode };
    setBar(mode);
    if (mode === 'catalogue') drawCatalogue(params); else drawStart();
  }

  App.view('new', {
    title: 'New flow',
    icon: 'plus',
    mount(el, params) {
      host = el; screen = null;
      if (root.Shell && root.Shell.viewMode) root.Shell.viewMode('page');
      draw(params || {});
    },
    update(params, change) {
      if (change) {
        if (change.type === 'build') return;                                   // the builder draws its own steps as they are taken
        if (change.type === 'addFlow' && screen && screen.adding === change.flow) { screen.adding = null; return; }      // acted out where it stands
      }
      draw(params || {});
    },
    unmount() { empty(bags.screen); empty(bags.step); host = null; screen = null; },
  });
})(typeof window !== 'undefined' ? window : globalThis);
