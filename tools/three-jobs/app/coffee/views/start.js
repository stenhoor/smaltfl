// coffee/views/start.js: App.view('overview'), "Let's get started", the coffee company's home (COFFEE.md).
//
// What it holds, pictures first: one headline (what has arrived, and that nothing is taken in yet); the folder, a row a
// source and a column a day that has files, then a slim tail of days to come; and one file opened beside it as a picture
// of its shape: how it is written (chips of the thing itself), what names a row, every column as what it holds, then its
// first rows as they are in the file. One filled button, Take it in. Every number is what scripts/make-coffee.mjs
// counted from the real file: nothing here guesses.
//
// Colour has jobs (COFFEE.md, the overview): a file that waits is cerulean (dashed, a soft fill), and so are the NEW dot and the
// open file's corners; a file taken in is solid in the data ink with a check; what to look at before trusting a file is
// amber, always with a glyph or a number (a dialect that is not plain, a key that repeats, blanks, values below zero,
// numbers written in scientific notation, a file late or sent again). The one filled button is the action's own.
//
// The folder's columns are sized by what they hold: the newest days wide (a real tile: the paper, its rows and size,
// the time it came), older ones mid (paper and rows) and slim (a paper mark), then the tail. From a source's second
// file on, each of its files has a bar: its rows against that source's largest so far. The plan is made from the room
// the view has, measured before drawing and again only when its width changes.
//
// Hooks for the walkthroughs (data-act): cf-tile (data-file) a file's tile · cf-take Take it in · cf-done what stands
// in its place once a source is taken in · cf-col (data-col) a column's picture.
(function () {
  'use strict';

  const App = window.App, State = window.State, Kit = window.Kit;
  const h = App.h, s = App.svg, fmt = App.fmt, date = App.date;

  const GROUPS = [['tills', 'Tills'], ['orders', 'Orders'], ['reference', 'Reference'], ['people', 'People']];

  // the folder's measures (px): a day column wide, mid or slim; a day to come; the room the box keeps round its grid
  const WIDE = 140, MID = 58, SLIM_MIN = 16, SLIM_MAX = 22, TAIL = 14, PAD = 12, MAX_WIDE = 3;
  const SPLIT = 1360;                     // from this window width the folder and the file stand side by side

  // ------------------------------------------------------------------------------------------- small words ----
  const kb = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + ' MB' : n >= 1000 ? Math.round(n / 1000) + ' kB' : n + ' B');
  const words = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
  const say = (n) => (n < words.length ? words[n] : fmt.n(n));
  const num = (x) => {
    if (x === null || x === undefined) return '';
    const a = Math.abs(x);
    if (a >= 10000) return fmt.n(x);
    if (a >= 1) return String(Math.round(x * 100) / 100);
    return String(Math.round(x * 10000) / 10000);
  };
  // a power of ten, short: 10, 100, 1k, 10k, 1M
  const decade = (p) => (p >= 1e6 ? p / 1e6 + 'M' : p >= 1e3 ? p / 1e3 + 'k' : String(p));
  const pct = (n, of) => (of ? Math.round((100 * n) / of) + '%' : '');
  const label = (text, cls) => h('span.cf-label' + (cls ? '.' + cls : ''), null, text);
  const mono = (text, cls) => h('span.cf-mono' + (cls ? '.' + cls : ''), null, String(text));

  /** How a file is written, as chips of the thing itself. In the folder only what differs from plain comma CSV in
   *  UTF-8 with LF shows; in the open file every fact, the plain ones neutral, the odd ones amber. [text, odd] */
  function dialectChips(format, d, full) {
    const out = [];
    if (format === 'ndjson') out.push(['NDJSON', true]);
    else {
      if (full) out.push(['CSV', false]);
      if (d) {
        if (d.spaced) out.push([d.delimiter === ',' ? 'a, b' : d.delimiter + ' ', true]);
        else if (d.delimiter !== ',') out.push([d.delimiter === '\t' ? 'TAB' : d.delimiter, true]);
        else if (full) out.push([',', false]);
      }
    }
    if (d) {
      if (d.decimal === ',') out.push(['1,5', true]);
      if (d.eol === 'CRLF') out.push(['CRLF', true]); else if (full) out.push([d.eol || 'LF', false]);
      if (d.bom) out.push(['BOM', true]);
      if (d.trailing) out.push([',⏎', true]);
      if (!d.utf8) out.push(['Latin-1', true]); else if (full) out.push(['UTF-8', false]);
    }
    return out;
  }
  const chip = (text, odd) => h('span.cf-chip', { 'data-odd': odd ? '' : null }, text);
  const chipRow = (list, cls) => h('span.cf-chips' + (cls ? '.' + cls : ''), null, list.map(([t, odd]) => chip(t, odd)));

  // --------------------------------------------------------------------------------------------- the state ----
  // open: the file shown · planW: the width the folder's plan was made for · refocus: put the focus back on the open
  // file's tile after drawing (a press on a tile, or Take it in) · reveal: bring the open file into view (one column)
  const V = { el: null, open: null, planW: 0, gutter: null, refocus: false, reveal: false, ro: null, shown: null };

  /** The order a person reads the folder in: source by source, day by day. The first file not taken in comes first. */
  function readingOrder(arrived) {
    const order = State.sources().map((x) => x.id);
    return arrived.slice().sort((a, b) => order.indexOf(a.source) - order.indexOf(b.source) || (a.day < b.day ? -1 : a.day > b.day ? 1 : a.version - b.version));
  }
  function firstWaiting(arrived) { return readingOrder(arrived).find((f) => !f.taken) || null; }

  // ------------------------------------------------------------------------------------------- the headline ----
  function headline(arrived) {
    const waiting = arrived.filter((f) => !f.taken).length;
    // after the first morning the news is what came this morning (and is still waiting); the rest is the count behind it
    const fresh = arrived.filter((f) => f.fresh && !f.taken).length, later = arrived.some((f) => !f.fresh);
    const today = State.today();
    const told = !arrived.length ? 'No file has arrived yet.'
      : waiting === 0 ? 'All ' + fmt.plural(arrived.length, 'file') + ' taken in.'
        : fresh && later ? say(fresh) + (fresh === 1 ? ' new file, ' : ' new files, ') + fmt.n(waiting) + ' waiting.'
          : waiting === arrived.length ? say(waiting) + (waiting === 1 ? ' file is waiting.' : ' files are waiting.')
            : say(waiting) + ' of ' + say(arrived.length).toLowerCase() + ' files waiting.';
    const head = Kit.headline(told, today.label + ' · ' + fmt.time(today.now) + ' UTC');
    head.classList.add('cf-headline');
    return head;
  }

  // ---------------------------------------------------------------------------------- the folder's plan ----
  /** The room the view gives the page, and whether the folder and the file stand side by side. */
  function room() {
    const cs = getComputedStyle(V.el);
    const w = V.el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    return { stage: Math.min(3120, Math.max(280, w)), split: window.innerWidth >= SPLIT, viewW: V.el.clientWidth };
  }

  /**
   * How wide each day of the folder is drawn. days: the days that have files, oldest first; tail: the days to come.
   * Returns { box (the folder's width, px, or null for the whole stage), label (the names' column), cols: [{ day, size,
   * w }], tailW, scroll (more than fits: the days scroll inside the box, which opens on the newest) }.
   */
  function plan(days, tail, r) {
    const gap = 24;
    // (a laptop's stage is narrow: there the folder may take half of it, so that the newest day keeps its rows)
    const most = r.split ? Math.floor((r.stage - gap) * (r.stage < 1700 ? 0.5 : 0.45)) : r.stage;
    const least = r.split ? Math.floor((r.stage - gap) * 0.22) : r.stage;
    const lab = most < 560 ? (r.split ? 150 : 124) : most < 900 ? 196 : 236;
    const gutter = r.split ? (V.gutter === null ? 15 : V.gutter) : 0;
    const inner = (w) => w - 2 * PAD - gutter;            // the grid's own width in a box w wide
    const avail = inner(most) - lab - tail.length * TAIL;
    const n = days.length;
    const cols = days.map((d) => ({ day: d, size: 'slim', w: SLIM_MIN }));
    if (n && avail >= n * SLIM_MIN) {
      // it fits: the newest days widen, wide first (as many as there is room for, up to three), then mid
      let left = avail - n * SLIM_MIN, i = n - 1, wide = 0;
      // the newest day first: wide, with room for its file's size and the time it came where there is any
      const comfy = r.stage >= 1500 ? 300 : 200;
      if (left >= comfy - SLIM_MIN) { cols[i].size = 'wide'; cols[i].w = comfy; left -= comfy - SLIM_MIN; i--; wide++; }
      while (i >= 0 && wide < MAX_WIDE && left >= WIDE - SLIM_MIN) { cols[i].size = 'wide'; cols[i].w = WIDE; left -= WIDE - SLIM_MIN; i--; wide++; }
      while (i >= 0 && left >= MID - SLIM_MIN) { cols[i].size = 'mid'; cols[i].w = MID; left -= MID - SLIM_MIN; i--; }
      // the slim ones that are left take what remains, up to their own most
      const slim = cols.filter((c) => c.size === 'slim');
      if (slim.length) { const each = Math.min(SLIM_MAX, SLIM_MIN + Math.floor(left / slim.length)); slim.forEach((c) => { c.w = each; }); left -= slim.length * (each - SLIM_MIN); }

      const need = lab + cols.reduce((m, c) => m + c.w, 0) + tail.length * TAIL;
      const box = r.split ? Math.max(least, Math.min(most, need + 2 * PAD + gutter)) : null;
      return { box, label: lab, cols, tailW: TAIL, scroll: false };
    }
    // more than fits: the newest day wide where it can be (mid else), the rest slim, and the days scroll in the box.
    // The days in view at the end are chosen so that a column's edge stands exactly at the names' edge: the newest takes
    // what is left over, so no tile is cut at the box's left edge when it opens on the newest.
    const view = inner(most) - lab;
    const SL = 18;
    cols.forEach((c) => { c.w = SL; });
    if (n) { const last = cols[n - 1]; const wideW = r.split ? WIDE : 124; if (view - tail.length * TAIL - wideW >= 2 * SL) { last.size = 'wide'; last.w = wideW; } else { last.size = 'mid'; last.w = MID; } }
    if (n > 1 && view - tail.length * TAIL - cols[n - 1].w - MID >= 6 * SL) { cols[n - 2].size = 'mid'; cols[n - 2].w = MID; }
    let used = tail.length * TAIL, k = n - 1;
    while (k >= 0 && used + cols[k].w <= view) { used += cols[k].w; k--; }
    if (n) cols[n - 1].w += Math.max(0, view - used);
    return { box: r.split ? most : null, label: lab, cols, tailW: TAIL, scroll: k >= 0 };
  }

  // -------------------------------------------------------------------------------------------- the folder ----
  /** A file as a paper: dashed cerulean and softly filled while it waits, solid data ink once taken in. */
  function paper(taken, cls) {
    return s('svg', { class: 'cf-paper' + (cls ? ' ' + cls : ''), viewBox: '0 0 20 26', 'aria-hidden': 'true', 'data-taken': taken ? '' : null },
      s('path', { class: 'cf-paper-body', d: 'M1.5,1.5H13L18.5,7V24.5H1.5Z' }),
      s('path', { class: 'cf-paper-fold', d: 'M13,1.5V7H18.5' }));
  }
  // The bar of a file's rows: its share of the largest file its own source has sent so far, on an even scale. A short
  // file among a source's full ones shows at a glance. A source's first file has nothing to be measured against: no
  // bar is drawn until its second file comes.
  const rowsShare = (rows, largest) => (rows > 0 && largest > 0 ? Math.min(1, rows / largest) : 0);
  /** When a file came, as its tile says it: the time alone on the usual morning (the day after the day it is for),
   *  the weekday too where it came on another day. */
  function cameAt(f) {
    const usual = f.arrived.slice(0, 10) === date.add(f.day, 1);
    return (usual ? '' : fmt.wd(f.arrived.slice(0, 10)).split(' ')[0] + ' ') + fmt.time(f.arrived);
  }

  function badges(f, size) {
    const out = [];
    if (!f.onTime && f.version === 1) out.push(h('span.cf-badge', { 'data-kind': 'late' }, Kit.icon('clock', { size: 12 })));
    if (f.version > 1) out.push(h('span.cf-badge', { 'data-kind': 'again' }, size === 'slim' ? null : 'v' + f.version));
    return out.length ? h('span.cf-badges', { 'data-size': size }, out) : null;
  }

  function tile(f, size, largest) {
    const open = V.open === f.name;
    const share = rowsShare(f.rows, largest);
    const bar = () => (largest === undefined ? null : h('span.cf-tile-bar', { 'data-zero': share ? null : '', style: { '--r': share.toFixed(3) } }, h('i')));
    const b = h('button.cf-tile', { type: 'button', 'data-act': 'cf-tile', 'data-file': f.name, 'data-size': size, 'data-open': open ? '' : null,
      'data-taken': f.taken ? '' : null, 'data-fresh': f.fresh ? '' : null, 'data-zero': f.rows ? null : '', 'aria-pressed': String(open), tabindex: '-1',
      'aria-label': f.name + ', ' + fmt.plural(f.rows, 'row') + ', ' + kb(f.bytes) + (f.taken ? ', taken in' : ', waiting') + (f.fresh ? ', new' : '') + (!f.onTime ? ', late' : '') + (f.version > 1 ? ', sent again' : ''),
      onclick: () => { V.refocus = true; V.reveal = true; openFile(f.name); } },
    h('span.cf-tile-mark', null, paper(f.taken), f.fresh && size !== 'slim' ? h('span.cf-new-dot', { 'aria-hidden': 'true' }) : null,
      f.taken && size === 'wide' ? h('span.cf-tile-tick', null, Kit.icon('check', { size: 12 })) : null),
    size === 'wide' ? bar() : null,
    size !== 'slim' ? h('span.cf-tile-nums', null, h('b', null, fmt.n(f.rows)), size === 'wide' ? h('span', null, kb(f.bytes)) : null) : null,
    size === 'mid' || size === 'slim' ? bar() : null,
    size === 'wide' ? h('span.cf-tile-at', { 'data-late': f.onTime ? null : '' }, Kit.icon('clock', { size: 12 }), h('span', null, cameAt(f))) : null,
    badges(f, size));
    // a small tile's facts on hover (a wide one says them itself, and the open file's head has the sender's reason)
    if (size !== 'wide') Kit.hovercard(b, () => [
      h('div.k-hc-top', null, h('span.cf-mono', null, f.name)),
      h('div.cf-hc-facts', null,
        h('span', null, h('b', null, fmt.n(f.rows)), f.rows === 1 ? ' row' : ' rows'), h('span', null, h('b', null, kb(f.bytes))),
        h('span', null, Kit.icon('clock', { size: 12 }), ' ', fmt.moment(f.arrived))),
      f.why ? Kit.quote(f.why, { who: State.source(f.source).from }) : null,
    ], { placement: 'top' });
    return b;
  }

  /** A day's head: NEW where a file came this morning, the weekday and the numeral where they fit. */
  function dayHead(d, size, fresh, showNum) {
    const dow = date.dow(d), n = String(+d.slice(8)), wd = fmt.weekday(d).slice(0, 2).toUpperCase();
    const attrs = { 'data-day': d, 'data-size': size, 'data-weekend': dow === 0 || dow === 6 ? '' : null, 'data-fresh': fresh ? '' : null };
    const top = fresh ? h('span.cf-dayh-new', null, h('span.cf-new-dot', { 'aria-hidden': 'true' }), size === 'slim' || size === 'tail' ? null : label('New', 'cf-new-word')) : h('span.cf-dayh-new');
    if (size === 'wide') return h('div.cf-dayh', attrs, top, h('span.cf-dayh-l.cf-daylab', null, label(wd), h('span.cf-dayn', null, n)));
    if (size === 'mid') return h('div.cf-dayh', attrs, top, h('span.cf-dayh-l.cf-daylab', null, label(wd), h('span.cf-dayn', null, n)));
    return h('div.cf-dayh', attrs, top, showNum ? h('span.cf-dayn.cf-daylab', null, n) : h('span.cf-tick', { 'aria-hidden': 'true' }));
  }

  function folder(arrived, r) {
    const sources = State.sources();
    const today = State.today().d;
    const byCell = {};
    arrived.forEach((f) => { (byCell[f.source + '|' + f.day] = byCell[f.source + '|' + f.day] || []).push(f); });
    const days = [...new Set(arrived.map((f) => f.day))].sort();
    const lastIn = days.length ? days[days.length - 1] : date.add(window.COFFEE.from, -1);
    // each source's largest file so far: what its files' bars are measured against
    const largest = {}, least = {}, sent = {};
    arrived.forEach((f) => { if (!(largest[f.source] >= f.rows)) largest[f.source] = f.rows; if (!(least[f.source] <= f.rows)) least[f.source] = f.rows; sent[f.source] = (sent[f.source] || 0) + 1; });
    // one file, or every file the same: nothing to measure a file against, so no bar
    Object.keys(sent).forEach((id) => { if (sent[id] < 2 || largest[id] === least[id]) delete largest[id]; });
    const anyBar = Object.keys(largest).length > 0;
    // the tail: three days to come at least, and as far as the first file of a source that has sent none yet
    const firstOf = {};
    let reach = 3;
    sources.forEach((src) => {
      if (arrived.some((f) => f.source === src.id)) return;
      for (let k = 1; k <= 7; k++) { const d = date.add(lastIn, k); if (State.expects(src.id, d)) { firstOf[src.id] = d; reach = Math.max(reach, k); break; } }
    });
    const tail = [];
    for (let k = 1; k <= Math.min(7, reach); k++) tail.push(date.add(lastIn, k));
    const p = plan(days, tail, r);
    V.plan = p;

    const freshDay = {};
    arrived.forEach((f) => { if (f.fresh) freshDay[f.day] = true; });
    // a slim column's numeral where it fits: Mondays and the first of a month, never beside another numeral
    const numShown = {};
    let lastShown = -9;
    const all = p.cols.map((c) => [c.day, c.size]).concat(tail.map((d) => [d, 'tail']));
    all.forEach(([d, size], i) => {
      if (size === 'wide' || size === 'mid') { lastShown = i; return; }
      if ((date.dow(d) === 1 || d.slice(8) === '01') && i - lastShown > 1) { numShown[d] = true; lastShown = i; }
    });

    const colsCss = [p.label + 'px'].concat(p.cols.map((c) => (!p.scroll && c.size === 'wide' ? 'minmax(' + c.w + 'px, 1fr)' : c.w + 'px')), tail.map(() => p.tailW + 'px'));
    // with no wide day, the mid days (else the slim) take what room is left
    if (!p.scroll && !p.cols.some((c) => c.size === 'wide')) {
      const take = p.cols.some((c) => c.size === 'mid') ? 'mid' : 'slim';
      p.cols.forEach((c, i) => { if (c.size === take) colsCss[i + 1] = 'minmax(' + c.w + 'px, 1fr)'; });
    }
    const grid = h('div.cf-grid', { role: 'grid', 'aria-label': 'The folder: a row a source, a column a day', 'data-scroll': p.scroll ? '' : null,
      'data-roomy': p.cols.some((c) => c.size === 'wide') ? '' : null, style: { gridTemplateColumns: colsCss.join(' ') } });
    const months = [...new Set(all.map(([d]) => d.slice(0, 7)))];
    grid.appendChild(h('div.cf-corner', null, label(months.map((m) => fmt.monthName(m).slice(0, 3).toUpperCase()).join('–') + ' ' + months[0].slice(0, 4))));
    p.cols.forEach((c) => grid.appendChild(dayHead(c.day, c.size, !!freshDay[c.day], !!numShown[c.day])));
    tail.forEach((d) => { const el = dayHead(d, 'tail', false, !!numShown[d]); el.setAttribute('data-tail', ''); grid.appendChild(el); });

    let missing = 0;
    GROUPS.forEach(function ([gid, gname]) {
      const rows = sources.filter((x) => x.group === gid);
      if (!rows.length) return;
      grid.appendChild(h('div.cf-group', { style: { gridColumn: '1 / -1' } }, h('span.cf-group-l', null, label(gname), h('span.cf-group-n', null, String(rows.length)))));
      rows.forEach(function (src) {
        const chips = dialectChips(src.format, src.dialect, false);
        grid.appendChild(h('div.cf-src', { 'data-source': src.id, 'data-taken': src.taken ? '' : null, role: 'rowheader' },
          h('span.cf-src-name', null, h('span.cf-src-t', null, src.name),
            src.taken ? h('span.cf-src-done', null, Kit.icon('check', { size: 12, cls: 'cf-src-tick' }), Kit.state('notJudged', { thing: true, bare: true, size: 'sm', word: 'Not checked' })) : null),
          h('span.cf-src-meta', null, chips.length ? chipRow(chips, 'cf-chips-sm') : null, label(src.from, 'cf-src-from'))));
        const place = (d, size) => {
          const here = byCell[src.id + '|' + d] || [];
          const dow = date.dow(d);
          const cell = h('div.cf-cell', { 'data-day': d, 'data-size': size, 'data-weekend': dow === 0 || dow === 6 ? '' : null, 'data-n': here.length > 1 ? String(here.length) : null });
          if (here.length) here.forEach((f) => cell.appendChild(tile(f, size, largest[src.id])));
          else if (State.expects(src.id, d)) {
            const first = firstOf[src.id] === d, due = size !== 'tail' && d < today && !first;
            if (due) {
              // its morning has passed and no file has come: a paper that is not there, where its tile would stand
              missing += 1;
              cell.appendChild(h('span.cf-miss', { 'data-size': size, role: 'img', 'aria-label': 'No file for ' + fmt.day(d) }, paper(false, 'cf-paper-miss'), size === 'wide' ? label('Not come', 'cf-miss-t') : null));
            } else {
              cell.appendChild(h('span.cf-place', { 'data-first': first ? '' : null, 'data-later': size === 'tail' && !first ? '' : null, 'aria-hidden': 'true' },
                first ? Kit.icon('calendar', { size: 12 }) : null));
            }
          }
          return cell;
        };
        p.cols.forEach((c) => grid.appendChild(place(c.day, c.size)));
        tail.forEach((d) => { const el = place(d, 'tail'); el.setAttribute('data-tail', ''); grid.appendChild(el); });
      });
    });

    const total = arrived.reduce((n, f) => n + f.rows, 0), bytes = arrived.reduce((n, f) => n + f.bytes, 0);
    const fresh = arrived.filter((f) => f.fresh).length;
    const legend = h('div.cf-legend', null,
      h('span.cf-key', null, paper(false, 'cf-paper-key'), label('Waiting')),
      h('span.cf-key', null, paper(true, 'cf-paper-key'), label('Taken in')),
      missing ? h('span.cf-key.cf-key-miss', null, paper(false, 'cf-paper-key cf-paper-miss'), h('b', null, String(missing)), label('Not come')) : null,
      h('span.cf-key', null, h('span.cf-place', { 'data-later': '', 'aria-hidden': 'true' }), label('To come')),
      fresh ? h('span.cf-key.cf-key-new', null, h('span.cf-new-dot', { 'aria-hidden': 'true' }), h('b', null, String(fresh)), label('New')) : null,
      anyBar ? h('span.cf-key', null, h('span.cf-tile-bar.cf-bar-key', { 'aria-hidden': 'true', style: { '--r': '.62' } }, h('i')), label('Rows, of its largest')) : null);
    const head = h('div.cf-sec-h', null,
      h('span.cf-sec-t', null, Kit.icon('folder-open', { size: 16 }), h('span', null, 'Folder')),
      h('span.cf-figs', null,
        h('span.cf-fig', null, h('b', null, fmt.n(arrived.length)), label('files')),
        h('span.cf-fig', null, h('b', null, fmt.n(total)), label('rows')),
        h('span.cf-fig', null, h('b', null, kb(bytes)), label('size'))),
      legend);
    const scroller = h('div.cf-grid-scroll', { 'data-scroll': p.scroll ? '' : null, style: { scrollPaddingLeft: p.label + 'px' } }, grid);
    grid.addEventListener('keydown', onGridKey);
    return h('section.cf-folder', { 'aria-label': 'Folder' }, head, scroller);
  }

  /** The arrow keys across the tiles: one tab stop, the nearest tile that way; Home and End the first and last of a row. */
  function onGridKey(e) {
    const t = e.target.closest && e.target.closest('.cf-tile');
    if (!t) return;
    const tiles = [...V.el.querySelectorAll('.cf-tile')];
    const at = t.getBoundingClientRect(), cx = at.left + at.width / 2, cy = at.top + at.height / 2;
    let next = null;
    if (e.key === 'Home' || e.key === 'End') {
      const row = tiles.filter((x) => { const r = x.getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - cy) < at.height; });
      next = e.key === 'Home' ? row[0] : row[row.length - 1];
    } else {
      const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!dir) return;
      let best = Infinity;
      tiles.forEach((x) => {
        if (x === t) return;
        const r = x.getBoundingClientRect(), dx = r.left + r.width / 2 - cx, dy = r.top + r.height / 2 - cy;
        const along = dx * dir[0] + dy * dir[1];
        if (along <= 1) return;
        const across = Math.abs(dir[0] ? dy : dx);
        const score = along + across * 3;
        if (score < best) { best = score; next = x; }
      });
    }
    e.preventDefault();
    if (!next) return;
    tiles.forEach((x) => x.setAttribute('tabindex', '-1'));
    next.setAttribute('tabindex', '0');
    next.focus();
  }

  // ------------------------------------------------------------------------------------- a column's picture ----
  // a column's kind is one of seven words, the same in every file (ruling 10)
  const KIND = {
    id: ['ID', 'badge-check'], code: ['Values', 'layers'], name: ['Values', 'layers'], number: ['Number', 'bar-chart-3'],
    count: ['Number', 'bar-chart-3'], time: ['Time', 'clock'], date: ['Date', 'calendar'], text: ['Text', 'file-text'],
    list: ['List', 'list-checks'], object: ['List', 'list-checks'],
  };
  const PW = 240, PH = 40;               // a picture's own units; it is drawn to its card's width

  /** Bars side by side, each a count: o.gap, o.sqrt (heights by the square root), o.cls a class a bar. */
  function bars(values, o) {
    o = o || {};
    const n = values.length, max = Math.max(1, Math.max.apply(null, values.map((v) => v || 0))), gap = o.gap === undefined ? 2 : o.gap;
    const bw = n ? (PW - gap * (n - 1)) / n : PW;
    return s('svg', { class: 'cf-pic', viewBox: `0 0 ${PW} ${PH}`, preserveAspectRatio: 'none', 'aria-hidden': 'true' },
      s('line', { class: 'cf-pic-base', x1: 0, x2: PW, y1: PH - 0.5, y2: PH - 0.5 }),
      values.map((v, i) => {
        const hh = v ? Math.max(1.5, (PH - 2) * (o.sqrt ? Math.sqrt(v / max) : v / max)) : 0;
        return hh ? s('rect', { class: 'cf-pic-bar' + (o.cls ? ' ' + o.cls(i) : ''), x: i * (bw + gap), y: PH - 1 - hh, width: bw, height: hh, rx: Math.min(1.5, bw / 3) }) : null;
      }));
  }

  /** Shares of a whole, one bar: each value its part, the rest outlined, the blanks hatched in amber. */
  function shares(top, of, blanks) {
    const n = of + (blanks || 0);
    let x = 0;
    const parts = [];
    top.forEach(([, c]) => { const w = (PW * c) / n; parts.push(s('rect', { class: 'cf-pic-bar', x: x, y: 10, width: Math.max(0.5, w - 2), height: 22, rx: 2 })); x += w; });
    const rest = PW * (of - top.reduce((m, t) => m + t[1], 0)) / n;
    if (rest > 0.5) { parts.push(s('rect', { class: 'cf-pic-rest', x: x, y: 10, width: Math.max(0.5, rest - 2), height: 22, rx: 2 })); x += rest; }
    if (blanks) parts.push(s('rect', { class: 'cf-pic-blank', x: x, y: 10, width: PW - x, height: 22, rx: 2 }));
    return s('svg', { class: 'cf-pic', viewBox: `0 0 ${PW} ${PH}`, preserveAspectRatio: 'none', 'aria-hidden': 'true' }, parts);
  }

  /** A thing named on many rows: its most common few, then a long tail of the rest at their average. */
  function tailPic(c, filled) {
    const top = c.top || [];
    const rest = Math.max(0, c.distinct - top.length), left = filled - top.reduce((m, t) => m + t[1], 0);
    const avg = rest ? left / rest : 0;
    const cols = top.map((t) => t[1]);
    for (let i = 0; i < Math.min(rest, 40); i++) cols.push(avg);
    return bars(cols, { gap: 1, cls: (i) => (i < top.length ? '' : 'cf-pic-soft') });
  }

  const foot = (...parts) => h('div.cf-col-foot', null, parts.filter(Boolean).map((p) => (typeof p === 'string' ? h('span', null, p) : p)));
  const val = (v, n) => h('span.cf-val', null, h('span.cf-mono', null, String(v)), n !== undefined ? h('b', null, n) : null);
  const fig = (n, word) => h('span.cf-val.cf-keep', null, h('b', null, n), label(word));
  /** An axis under a picture: labels at their places (0 to 1), the ends held inside. */
  function axis(marks, cls) {
    return h('div.cf-axis' + (cls ? '.' + cls : ''), null, marks.map(([at, text, k]) => h('span.cf-axis-l', { 'data-at': at <= 0.001 ? 'start' : at >= 0.999 ? 'end' : null, 'data-k': k || null, style: { left: (at * 100).toFixed(2) + '%' } }, text)));
  }

  /** A number: its bins between from and to, the true ends named, a log scale's decades marked, zeros apart. */
  function numberPic(c, rows) {
    const filled = rows - (c.blanks || 0);
    if (c.scientific) {
      return [h('div.cf-big.cf-sci', null, Kit.icon('alert-triangle', { size: 16 }), h('span.cf-chips', null, (c.top || []).slice(0, 3).map((t) => chip(t[0], true)))),
        foot(fig(fmt.n(c.distinct), 'values'), label('Written 1E+3', 'cf-warn-t'))];
    }
    if (c.distinct === 1) {
      const said = c.top && c.top[0] ? c.top[0][0] : num(c.min);
      return [h('div.cf-big.cf-one', null, h('b.cf-mono', null, said)), foot(label('One value'), fig(fmt.n(filled), filled === 1 ? 'row' : 'rows'))];
    }
    if (c.top && c.distinct <= 12) {
      const top = c.top.slice().sort((a, b) => +a[0] - +b[0] || (a[0] < b[0] ? -1 : 1));
      // each value named under its bar where they fit (six, short), else the first and the last
      const named = top.length <= 6 && top.every((t) => t[0].length <= 4);
      return [bars(top.map((t) => t[1]), { gap: top.length > 8 ? 2 : 4 }), named ? h('div.cf-col-foot.cf-col-axis', { style: { '--n': top.length } }, top.map((t) => h('span.cf-mono', null, t[0]))) : axis([[0, top[0][0]], [1, top[top.length - 1][0]]]),
        c.negative ? foot(h('span.cf-neg', null, Kit.icon('alert-triangle', { size: 12 }), h('b', null, fmt.n(c.negative)), label('below 0'))) : null];
    }
    const log = c.scale === 'log';
    const zeros = log && c.zeros ? c.zeros : 0, under = c.under || 0, over = c.over || 0;
    const binsMax = Math.max(1, Math.max.apply(null, c.bins || [0]), zeros);
    const hOf = (v) => (v ? Math.max(1.5, (PH - 2) * Math.sqrt(v / binsMax)) : 0);
    const bw = (PW - 2 * 15) / 16;
    const binSvg = s('svg', { class: 'cf-pic', viewBox: `0 0 ${PW} ${PH}`, preserveAspectRatio: 'none', 'aria-hidden': 'true' },
      s('line', { class: 'cf-pic-base', x1: 0, x2: PW, y1: PH - 0.5, y2: PH - 0.5 }),
      (c.bins || []).map((v, i) => (v ? s('rect', { class: 'cf-pic-bar', x: i * (bw + 2), y: PH - 1 - hOf(v), width: bw, height: hOf(v), rx: 1.5 }) : null)));
    const marks = [[0, under ? num(c.from) : num(log ? c.from : c.min)], [1, over ? num(c.to) : num(c.max)]];
    let ticks = null;
    if (log && c.to > c.from) {
      const lo = Math.log10(c.from), span = Math.log10(c.to) - lo, list = [];
      for (let p = Math.pow(10, Math.ceil(lo)); p < c.to; p *= 10) { if (p > c.from) list.push([(Math.log10(p) - lo) / span, p]); }
      ticks = h('div.cf-ticks', null, list.map(([at]) => h('i', { style: { left: (at * 100).toFixed(2) + '%' } })));
      // a decade is named where it stands clear of the ends and of the decade named before it
      // (the ends are the true least and most and always win: a long end takes the room a decade's name would stand in)
      const loLen = String(marks[0][1]).length, hiLen = String(marks[1][1]).length;
      const from = 0.1 + 0.035 * loLen, to = 0.94 - 0.045 * hiLen;
      let lastAt = -1;
      list.forEach(([at, p]) => { if (at > from && at < to && at - lastAt > 0.2) { marks.push([at, decade(p), 'tick']); lastAt = at; } });
    }
    const part = (cls, bar, lab, n) => h('div.cf-numpart.' + cls, null, h('div.cf-numbar', null, bar), h('div.cf-axis.cf-axis-one', null, h('span.cf-axis-l', { 'data-at': 'mid', 'data-k': n ? 'warn' : null }, lab)));
    const zeroBar = (v) => s('svg', { class: 'cf-pic', viewBox: `0 0 20 ${PH}`, preserveAspectRatio: 'none', 'aria-hidden': 'true' },
      s('line', { class: 'cf-pic-base', x1: 0, x2: 20, y1: PH - 0.5, y2: PH - 0.5 }), s('rect', { class: 'cf-pic-bar', x: 3, y: PH - 1 - hOf(v), width: 14, height: hOf(v), rx: 1.5 }));
    const brk = s('svg', { class: 'cf-pic cf-break', viewBox: `0 0 20 ${PH}`, preserveAspectRatio: 'none', 'aria-hidden': 'true' },
      s('path', { d: `M6,${PH - 10}L10,${PH - 22}M11,${PH - 10}L15,${PH - 22}` }));
    const pic = h('div.cf-num', { 'data-log': log ? '' : null },
      zeros ? h('div.cf-numpart.cf-zeros', null, h('div.cf-numbar', null, zeroBar(zeros), h('span.cf-zero-n', { style: { bottom: ((100 * (hOf(zeros) + 1)) / PH).toFixed(1) + '%' } }, fmt.n(zeros))), h('div.cf-axis.cf-axis-one', null, h('span.cf-axis-l', { 'data-at': 'mid' }, '0'))) : null,
      under ? part('cf-out', brk, num(c.min), 0) : null,
      h('div.cf-numpart.cf-bins', null, h('div.cf-numbar', null, binSvg, ticks), axis(marks)),
      over ? part('cf-out', brk.cloneNode(true), num(c.max), 0) : null);
    return [pic, foot(
      c.negative ? h('span.cf-neg', null, Kit.icon('alert-triangle', { size: 12 }), h('b', null, fmt.n(c.negative)), label('below 0')) : h('span.cf-val', null, label('Median'), h('b', null, num(c.median))),
      log ? label('log', 'cf-log') : under || over ? h('span.cf-val', null, h('b', null, fmt.n(under + over)), label('outside')) : null)];
  }

  function picture(c, rows) {
    const filled = rows - (c.blanks || 0);
    if (!rows) return [h('div.cf-big', null, label('No rows'))];
    switch (c.kind) {
      case 'number': case 'count': return numberPic(c, rows);
      case 'code': {
        const top = c.top || [];
        if (c.ordered && c.ordered.length) {
          const o = c.ordered;
          return [bars(o.map((t) => t[1]), { gap: 1 }), axis([[0, o[0][0]], [1, o[o.length - 1][0]]]), foot(fig(fmt.n(c.distinct), 'values'))];
        }
        return [shares(top, filled, c.blanks), foot(...top.slice(0, 2).map((t) => val(t[0], pct(t[1], rows))), c.distinct > 2 ? h('span.cf-more', null, '+' + (c.distinct - 2)) : null)];
      }
      case 'name':
        return [tailPic(c, filled), foot(fig(fmt.n(c.distinct), 'values'), c.top && c.top[0] ? val(c.top[0][0]) : null)];
      case 'text':
        return [tailPic(c, filled), foot(fig(fmt.n(c.distinct), 'values'), c.top && c.top[0] ? h('span.cf-val', null, h('span.cf-mono.cf-pre', null, c.top[0][0])) : null)];
      case 'id': return idPic(c, filled, rows);
      case 'time': {
        const first = h('span.cf-val', null, h('span.cf-mono.cf-ink', null, c.first || ''));
        // how it is written: the pattern itself; amber where it is not year first (a day and a month can be read either way)
        // (the date's order is what can be misread: the pattern is said by its date part, with "12h" where the hours are AM and PM)
        const said = !c.written ? '' : /^ISO/.test(c.written) ? c.written.replace(/, UTC$/, ' · UTC') : c.written.split(' ')[0] + (/ AM$/.test(c.written) ? ' · 12h' : '');
        const pattern = said ? h('div.cf-col-foot.cf-col-written', null, chip(said, !/^(YYYY|ISO)/.test(c.written))) : null;
        const days = c.days > 1 && c.onDays ? h('span.cf-val.cf-keep', null, label(fmt.dayShort(c.from) + ' – ' + fmt.dayShort(c.to))) : null;
        if (c.bins) {
          const sameYear = c.from.slice(0, 4) === c.to.slice(0, 4);
          return [bars(c.bins, { gap: 2, sqrt: true }), axis([[0, sameYear ? fmt.dayShort(c.from) : c.from.slice(0, 4)], [1, sameYear ? fmt.dayShort(c.to) : c.to.slice(0, 4)]]), foot(first), pattern];
        }
        return [bars(c.hours || [], { gap: 1 }), axis([[0, '00'], [0.5, '12'], [1, '23']]), foot(first, days), pattern];
      }
      case 'date':
        return [h('div.cf-big', null, Kit.icon('calendar', { size: 16 }), h('b', null, c.min === c.max ? fmt.dayShort(c.min) : fmt.dayShort(c.min) + ' – ' + fmt.dayShort(c.max)),
          c.min !== c.max && c.min.slice(0, 4) !== c.max.slice(0, 4) ? label(c.min.slice(0, 4) + '–' + c.max.slice(0, 4)) : null),
        foot(fig(fmt.n(c.distinct), c.distinct === 1 ? 'day' : 'days'))];
      case 'list': {
        const sizes = (c.sizes || []).slice(1);
        while (sizes.length > 1 && !sizes[sizes.length - 1]) sizes.pop();
        return [bars(sizes, { gap: 4 }), h('div.cf-col-foot.cf-col-axis', { style: { '--n': sizes.length } }, sizes.map((x, i) => h('span.cf-mono', null, String(i + 1)))),
          foot(fig(fmt.n(c.total), 'in all'), h('span.cf-mono.cf-ink', null, (c.inner || []).join(' · ')))];
      }
      case 'object':
        return [h('div.cf-big', null, h('span.cf-chips', null, (c.inner || []).map((k) => h('span.cf-chip.cf-chip-key', null, k)))), foot(label('One each row'))];
      default:
        return [h('div.cf-big', null, label('Empty'))];
    }
  }

  /** An id: a bar of its rows, its different values filled, the rows that repeat one outlined, the blanks hatched. */
  function idPic(c, filled, rows) {
    const n = rows, w1 = (PW * c.distinct) / n, w2 = (PW * (filled - c.distinct)) / n;
    const svg = s('svg', { class: 'cf-pic', viewBox: `0 0 ${PW} ${PH}`, preserveAspectRatio: 'none', 'aria-hidden': 'true' },
      s('rect', { class: 'cf-pic-bar', x: 0, y: 10, width: Math.max(0.5, w1 - (w2 > 0.5 || c.blanks ? 2 : 0)), height: 22, rx: 2 }),
      w2 > 0.5 ? s('rect', { class: 'cf-pic-rest', x: w1, y: 10, width: Math.max(0.5, w2 - (c.blanks ? 2 : 0)), height: 22, rx: 2 }) : null,
      c.blanks ? s('rect', { class: 'cf-pic-blank', x: w1 + w2, y: 10, width: PW - w1 - w2, height: 22, rx: 2 }) : null);
    const own = c.unique || filled - c.distinct === 0;
    return [svg, foot(own ? h('span.cf-val.cf-own', null, Kit.icon('check', { size: 12 }), label('each its own')) : fig(fmt.n(c.distinct) + ' of ' + fmt.n(filled), 'values'))];
  }

  function columnCard(c, i, shape, key) {
    const kind = KIND[c.kind];
    const isKey = key.columns.indexOf(c.name) >= 0, repeats = isKey && key.repeats > 0;
    const pic = picture(c, shape.rows);
    // a key that repeats shows its most repeated values
    const rep = repeats && c.top && c.top[0] && c.top[0][1] > 1
      ? h('div.cf-reps', null, c.top.filter((t) => t[1] > 1).slice(0, 2).map((t) => h('span.cf-rep', null, mono(t[0]), h('b', null, '×' + t[1])))) : null;
    return h('div.cf-col', { 'data-act': 'cf-col', 'data-col': c.name, 'data-kind': c.kind, 'data-key': isKey ? '' : null, 'data-repeats': repeats ? '' : null, tabindex: '0' },
      h('div.cf-col-h', null,
        h('span.cf-col-i', null, String(i + 1)),
        h('span.cf-col-name.cf-mono', null, c.name),
        isKey ? Kit.icon('key-round', { size: 12, cls: 'cf-col-key' }) : null,
        kind && shape.rows ? h('span.cf-col-kind', { 'data-kind': kind[0].toLowerCase() }, Kit.icon(kind[1], { size: 12 }), label(kind[0])) : null),
      h('div.cf-col-pic', null, pic),
      rep,
      c.blanks ? h('div.cf-blanks', null, h('span.cf-blank-bar', { style: { '--fill': ((shape.rows - c.blanks) / shape.rows).toFixed(3) } }), h('span.cf-blank-n', null, h('b', null, fmt.n(c.blanks)), label('blank'))) : null);
  }

  // ------------------------------------------------------------------------------------------ the first rows ----
  function records(text, delimiter) {
    const out = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; continue; }
      if (ch === '"' && cell === '') { q = true; continue; }
      if (text.startsWith(delimiter, i)) { row.push(cell); cell = ''; i += delimiter.length - 1; continue; }
      if (ch === '\n') { row.push(cell); out.push(row); row = []; cell = ''; continue; }
      if (ch !== '\r') cell += ch;
    }
    if (cell !== '' || row.length) { row.push(cell); out.push(row); }
    return out;
  }
  function firstRows(shape, format) {
    const lines = shape.head.filter((l) => l !== '');
    let head, rows;
    if (shape.first) {
      // one object a line: the script read each line whole and kept its own keys with each value as it is written
      head = shape.first.columns;
      rows = shape.first.rows;
      if (!rows.length) return null;
    } else {
      const d = shape.dialect, text = lines.join('\n').replace(/^﻿/, '');
      let recs = records(text, d.delimiter || ',');
      if (d.trailing) recs = recs.map((r) => (r.length && r[r.length - 1].trim() === '' ? r.slice(0, -1) : r));
      if (d.spaced) recs = recs.map((r) => r.map((x) => x.trim()));
      head = recs[0] || [];
      rows = recs.slice(1);
      if (!head.length) return null;        // (a file with its header alone still shows its header, as an empty table)
    }
    const kindOf = {};
    shape.columns.forEach((c) => { kindOf[c.name] = c.kind; });
    return Kit.table({
      columns: head.map((name, i) => ({ key: i, title: name, align: kindOf[name] === 'number' || kindOf[name] === 'count' ? 'right' : undefined })),
      rows: rows.map((r) => head.map((x, i) => (r[i] === undefined ? '' : r[i]))),
      mono: true,
      empty: 'Header only',
    });
  }

  // -------------------------------------------------------------------------------------------- the file ----
  function fileHead(f, src) {
    let flag = null;
    if (!f.onTime || f.version > 1) {
      flag = h('span.cf-flag', { tabindex: '0' }, Kit.icon(f.version > 1 ? 'refresh-cw' : 'clock', { size: 12 }), label(f.version > 1 ? 'v' + f.version + ' · Sent again' : 'Late'));
    }
    const done = h('span.cf-done', { 'data-act': 'cf-done' },
      h('span.cf-done-in', null, Kit.icon('check', { size: 16 }), h('span', null, 'Taken in')),
      h('span.cf-done-sep', { 'aria-hidden': 'true' }, '·'),
      h('span.cf-done-not', null, Kit.state('notJudged', { thing: true, word: 'not checked' })));
    const act = f.taken ? done : Kit.button('Take it in', { kind: 'primary', icon: 'download', act: 'cf-take', onClick: () => { V.refocus = true; takeIn(f.name); } });
    act.classList.add('cf-act');
    // the sender's own reason for a late or repeated file, read where the file is named (their words, not the page's)
    const why = flag && f.why ? h('div.cf-file-why', { title: f.why }, f.why) : null;
    return h('div.cf-file-top', null,
      Kit.tile(src.format === 'ndjson' ? 'file-text' : 'file-spreadsheet', { size: 'lg' }),
      h('div.cf-file-id', null,
        h('div.cf-file-name.cf-mono', null, f.name),
        h('div.cf-file-src', null, h('span.cf-file-srcname', null, src.name), label(src.from), flag),
        why),
      act);
  }

  function filePane(arrived) {
    const f = arrived.find((x) => x.name === V.open);
    if (!f) return h('section.cf-file', { 'aria-label': 'File' }, Kit.empty({ icon: 'folder', title: 'No file yet', text: '' }));
    const src = State.source(f.source);
    const shape = State.shape(f.name);
    const top = fileHead(f, src);
    const facts = h('div.cf-facts', null,
      h('span.cf-fact', { 'data-zero': f.rows ? null : '' }, h('b', null, fmt.n(f.rows)), label(f.rows === 1 ? 'row' : 'rows')),
      h('span.cf-fact', null, h('b', null, kb(f.bytes)), label('size')),
      h('span.cf-fact', null, h('b', null, shape ? String(shape.columns.length) : String(src.columns.length)), label('columns')),
      h('span.cf-fact', null, h('b', null, fmt.dayShort(f.day)), label('day')),
      h('span.cf-fact', { 'data-late': f.onTime ? null : '' }, h('b', null, fmt.wd(f.arrived.slice(0, 10)).split(' ')[0] + ' ' + fmt.time(f.arrived)), label(f.onTime ? 'arrived' : 'arrived late')),
      h('span.cf-fact.cf-fact-written', null, chipRow(dialectChips(src.format, shape ? shape.dialect : src.dialect, true), 'cf-chips-full'), label('written')));
    if (!shape) {
      // its source's script is not in yet: the shape of what is coming, then the picture
      if (!(window.COFFEE_FILES || {})[f.source]) {
        State.file(f.name).then(() => { if (V.open === f.name) draw(); }, () => { if (V.open === f.name) draw(); });
        return h('section.cf-file', { 'aria-label': 'File', 'aria-busy': 'true' }, top, facts, Kit.skeleton('figure'));
      }
      return h('section.cf-file', { 'aria-label': 'File' }, top, facts, Kit.empty({ icon: 'scan-search', title: 'Not counted', text: '' }));
    }
    const key = shape.key || { columns: [], repeats: 0 };
    const keyLine = key.columns.length ? h('span.cf-keyline', { 'data-repeats': key.repeats ? '' : null },
      Kit.icon('key-round', { size: 12 }), mono(key.columns.join(' + ')),
      h('b', null, fmt.n(shape.rows - key.repeats) + ' of ' + fmt.n(shape.rows)),
      key.repeats ? h('span.cf-keyrep', null, Kit.icon('alert-triangle', { size: 12 }), h('b', null, fmt.n(key.repeats)), label('repeat')) : null) : null;
    // the key its source's first file had no longer holds here: what does name every row of this file, said beside it
    const instead = key.repeats && key.instead ? h('span.cf-keyline.cf-keyline-instead', null, Kit.icon('key-round', { size: 12 }), mono(key.instead.join(' + ')),
      h('b', null, fmt.n(shape.rows) + ' of ' + fmt.n(shape.rows))) : null;
    // a file with its header alone: one picture, the paper empty, its columns named in their order
    const cols = !shape.rows
      ? h('div.cf-norows', null, h('span.cf-norows-pic', null, paper(false), h('b', null, '0'), label('rows')), label('Header only', 'cf-warn-t'),
        h('span.cf-chips', null, shape.columns.map((c) => h('span.cf-chip.cf-chip-key', { 'data-act': 'cf-col', 'data-col': c.name }, c.name))))
      : h('div.cf-cols', null, shape.columns.map((c, i) => columnCard(c, i, shape, key)));
    const table = firstRows(shape, src.format);
    const nRows = shape.first ? shape.first.rows.length : Math.max(0, shape.head.filter(Boolean).length - 1);
    return h('section.cf-file', { 'aria-label': 'File ' + f.name },
      top, facts,
      h('div.cf-sub-h', null, label('Columns'), h('span.cf-sub-n', null, String(shape.columns.length)), keyLine, instead),
      cols,
      table ? h('div.cf-sub-h', null, label('First rows'), h('span.cf-sub-n', null, String(nRows))) : null,
      table ? h('div.cf-rows', null, table) : null);
  }

  /** The cards fill their rows: as many a row as fit, fewer where the last row would be nearly empty. */
  function layCards(page) {
    const grid = page.querySelector('.cf-cols');
    if (!grid) return;
    const cards = grid.children.length, w = grid.clientWidth, gap = 8, least = w < 520 ? 150 : 176;
    const most = Math.max(1, Math.min(cards, Math.floor((w + gap) / (least + gap))));
    // the most a row that leaves the last row at most a quarter empty (one place where a row holds four or fewer)
    let n = most;
    for (let c = most; c >= 1; c--) { const empty = (c - (cards % c)) % c; if (empty <= Math.max(1, Math.floor(c / 4))) { n = c; break; } }
    grid.style.setProperty('--cf-n', String(n));
    // a key's cards that stand side by side in one row are joined by a bracket
    const list = [...grid.children];
    list.forEach((card, i) => {
      const next = list[i + 1];
      if (card.hasAttribute('data-key') && next && next.hasAttribute('data-key') && (i + 1) % n !== 0) card.setAttribute('data-kjoin', '');
    });
  }

  // --------------------------------------------------------------------------------------------- acting ----
  function openFile(name) {
    if (V.open === name) { draw(); return; }
    V.open = name;
    draw();
  }

  function takeIn(name) {
    // the next file waiting, chosen before the take so that the page drawn by the take opens it, the focus on its tile
    const f = State.arrived().find((x) => x.name === name);
    const next = f ? readingOrder(State.arrived()).find((x) => !x.taken && x.source !== f.source) : null;
    const was = V.open;
    V.open = next ? next.name : name;
    V.refocus = true;
    const went = State.take(name);
    if (!went || went.ok === false) { V.open = was; V.refocus = false; if (went) Kit.toast(went.why, { tone: 'plain' }); return; }
    if (V.shown !== V.open) draw();
    const made = Kit.toast(went.source.name + ' · taken in · not checked yet', { undo: function () { const back = State.undo(went.undoToken); if (back && back.ok === false) Kit.toast(back.why, { tone: 'plain' }); else V.open = name; } });
    // the toast in three short parts: the source, taken in, and the product's own not-judged mark with "not checked yet"
    const el = made && document.querySelector('.toast[data-id="' + made.id + '"] .toast-text');
    if (el) App.put(el, h('span.cf-toast', null, h('b', null, went.source.name), h('span', null, 'taken in'), Kit.state('notJudged', { thing: true, size: 'sm', word: 'not checked yet' })));
  }

  // --------------------------------------------------------------------------------------------- drawing ----
  /** Draw the page; the folder keeps its scroll (or opens on its newest days), the file pane its own unless another
   *  file opened. */
  function draw() {
    if (!V.el) return;
    const arrived = State.arrived();
    if (!V.open || !arrived.some((f) => f.name === V.open)) { const w = firstWaiting(arrived) || readingOrder(arrived)[0]; V.open = w ? w.name : null; }
    const was = V.el.querySelector('.cf-grid-scroll'), wasFile = V.el.querySelector('.cf-file');
    const keep = { x: was && was.hasAttribute('data-scroll') && was.scrollLeft + was.clientWidth < was.scrollWidth - 2 ? was.scrollLeft : null, y: was ? was.scrollTop : 0, fy: wasFile ? wasFile.scrollTop : 0, file: V.shown, days: V.daysShown };
    const r = room();
    V.planW = r.viewW;
    // the focus stays with the files: where it was on a tile or on Take it in, it is on the open file's tile after
    const act = document.activeElement;
    const hadFocus = V.refocus || !!(act && V.el.contains(act) && act.closest && act.closest('.cf-tile, [data-act=cf-take]'));
    const hatch = s('svg', { class: 'cf-hatch', 'aria-hidden': 'true', focusable: 'false' }, s('defs', null,
      s('pattern', { id: 'cf-hatch', width: 4, height: 4, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, s('line', { class: 'cf-hatch-line', x1: 0, y1: 0, x2: 0, y2: 4 }))));
    const fold = folder(arrived, r);
    const stage = h('div.cf-stage', { style: V.plan.box ? { '--cf-fw': V.plan.box + 'px' } : null }, fold, filePane(arrived));
    const page = h('div.cf', null, hatch, h('header.cf-head', null, headline(arrived)), stage);
    App.put(V.el, page);
    const sc = page.querySelector('.cf-grid-scroll');
    // the box's own scrollbar: its room is what the plan kept; measured once, and the plan made again if it differs
    if (sc && r.split) {
      const g = sc.offsetWidth - sc.clientWidth;
      if (V.gutter !== g) { V.gutter = g; return draw(); }
    }
    // the folder opens on its newest days; a redraw keeps where it was, while the days are the same
    const daysNow = arrived.length;
    if (sc) { sc.scrollLeft = keep.x !== null && keep.days === daysNow ? keep.x : sc.scrollWidth; sc.scrollTop = keep.y; }
    V.daysShown = daysNow;
    // side by side, the rows take the box's height where it has more than they need (up to 80 px a row)
    const grid = page.querySelector('.cf-grid');
    if (sc && grid && r.split) {
      const rowsN = grid.querySelectorAll('.cf-src').length, groupsH = [...grid.querySelectorAll('.cf-group')].reduce((m, g) => m + g.offsetHeight, 0);
      const head = grid.querySelector('.cf-dayh'), spare = sc.clientHeight - (head ? head.offsetHeight : 52) - groupsH - 8;
      const rowH = Math.max(grid.hasAttribute('data-roomy') ? 48 : 40, Math.min(80, Math.floor(spare / Math.max(1, rowsN))));
      grid.style.setProperty('--cf-row', rowH + 'px');
      if (rowH >= 60 && grid.hasAttribute('data-roomy')) grid.setAttribute('data-tall', '');
      // a cell taller than its row (two files in one day) pushed the last row out: the rows give that back, once
      // (a row may give two more pixels than its usual least, so that a box three pixels short does not scroll)
      const least = (grid.hasAttribute('data-roomy') ? 48 : 40) - 2;
      let fit = rowH;
      for (let turn = 0; turn < 3; turn++) {
        const over = sc.scrollHeight - sc.clientHeight;
        if (over <= 0 || fit <= least) break;
        fit = Math.max(least, fit - Math.ceil(over / Math.max(1, rowsN)));
        grid.style.setProperty('--cf-row', fit + 'px');
        if (fit < 60) grid.removeAttribute('data-tall');
      }
    }
    layCards(page);
    const rowsBox = page.querySelector('.cf-rows');
    if (rowsBox) { const tw = rowsBox.querySelector('.k-table-scroll') || rowsBox; if (tw.scrollWidth > tw.clientWidth + 1) rowsBox.setAttribute('data-more', ''); }
    // a sender's name that would be cut gives way whole: the source's own name and its chips are what must be read
    page.querySelectorAll('.cf-src-from').forEach((e) => { if (e.scrollWidth > e.clientWidth + 1) e.hidden = true; });
    const fp = page.querySelector('.cf-file');
    if (fp && keep.file === V.open) fp.scrollTop = keep.fy;
    V.shown = V.open;
    // one tab stop for the tiles: the open file's
    const tiles = page.querySelectorAll('.cf-tile');
    const openTile = page.querySelector('.cf-tile[data-open]') || tiles[0];
    if (openTile) openTile.setAttribute('tabindex', '0');
    if (hadFocus && openTile) openTile.focus({ preventScroll: true });
    if (openTile && sc) {
      // the open tile in view inside the folder's box, clear of the names
      const a = openTile.getBoundingClientRect(), b = sc.getBoundingClientRect(), lab = V.plan.label + PAD;
      if (a.left < b.left + lab) sc.scrollLeft -= b.left + lab - a.left + 4;
      else if (a.right > b.right) sc.scrollLeft += a.right - b.right + 4;
    }
    // one column: a press on a tile brings the open file into view
    if (V.reveal && !r.split && fp) fp.scrollIntoView({ block: 'start' });
    V.refocus = false; V.reveal = false;
  }

  // Another part of the page asks for a file to be opened (the search: App.emit('cf:open', { file })): it is the open
  // file from then on, here or the next time the overview is drawn, and it is brought into view.
  App.on('cf:open', function (o) {
    if (!o || !o.file) return;
    V.open = o.file;
    V.reveal = true;
    V.refocus = true;                       // the focus goes to its tile, as after a take
    if (V.el) draw();
  });
  // A press of Next names the first waiting file among those that just came (State.advance's opens): that file opens.
  State.on('change', function (c) { if (c && c.type === 'advance' && c.opens) V.open = c.opens; });

  App.view('overview', {
    title: 'Let’s get started',
    icon: 'layout-dashboard',
    mount(el) {
      V.el = el;
      window.Shell.bar({ title: 'Let’s get started' });
      draw();
      // the plan is made again only when the view's width changes
      if (window.ResizeObserver) {
        V.ro = new ResizeObserver(() => { if (V.el && Math.abs(V.el.clientWidth - V.planW) > 1) draw(); });
        V.ro.observe(el);
      }
    },
    update() { draw(); },
    unmount() { if (V.ro) V.ro.disconnect(); V.ro = null; V.el = null; V.shown = null; },
  });
})();
