// coffee/views/start.js: App.view('overview'), "Let's get started", the coffee company's home (COFFEE.md).
//
// What it holds, pictures first: one headline (what has arrived, and that nothing is taken in yet); the folder, a row a
// source and a column a day, each file that has arrived a paper tile (hollow while it waits, solid once its source is
// taken in, its height its rows), the days to come as faint places; and one file opened beside it as a picture of its
// shape: how it is written (chips of the thing itself), every column as what it holds, what names a row drawn over the
// columns, then its first rows as they are in the file. One filled button, Take it in. Every number is what
// scripts/make-coffee.mjs counted from the real file: nothing here guesses.
//
// Hooks for the walkthroughs (data-act): cf-tile (data-file) a file's tile · cf-take Take it in · cf-col (data-col) a
// column's picture.
(function () {
  'use strict';

  const App = window.App, State = window.State, Kit = window.Kit;
  const h = App.h, s = App.svg, fmt = App.fmt, date = App.date;

  const GROUPS = [['tills', 'Tills'], ['orders', 'Orders'], ['reference', 'Reference'], ['people', 'People']];
  const MIN_DAYS = 14;                    // the folder shows at least two weeks: the days to come as faint places

  // ------------------------------------------------------------------------------------------- small words ----
  const kb = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + ' MB' : n >= 1000 ? Math.round(n / 1000) + ' kB' : n + ' B');
  const kbShort = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1000 ? Math.round(n / 1000) + 'k' : String(n));
  const words = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
  const say = (n) => (n < words.length ? words[n] : fmt.n(n));
  const num = (x) => {
    if (x === null || x === undefined) return '';
    const a = Math.abs(x);
    if (a >= 10000) return fmt.n(x);
    if (a >= 100) return String(Math.round(x * 10) / 10);
    if (a >= 1) return String(Math.round(x * 100) / 100);
    return String(Math.round(x * 10000) / 10000);
  };
  const pct = (n, of) => (of ? Math.round((100 * n) / of) + '%' : '');
  const label = (text, cls) => h('span.cf-label' + (cls ? '.' + cls : ''), null, text);

  /** How a file is written, as chips of the thing itself: "CSV" "," ";" "1,5" "CRLF" "BOM" "NDJSON". */
  function dialectChips(format, d, full) {
    const out = [];
    if (format === 'ndjson') out.push('NDJSON');
    else {
      if (full) out.push('CSV');
      // in the folder a plain comma says nothing: only a file written otherwise shows its chips
      if (d && (full || d.delimiter !== ',' || d.spaced)) out.push(d.spaced ? d.delimiter + ' ' : d.delimiter === '\t' ? 'TAB' : d.delimiter);
    }
    if (d) {
      if (d.decimal === ',') out.push('1,5');
      if (d.eol === 'CRLF' || full) out.push(d.eol);
      if (d.bom) out.push('BOM');
      if (d.trailing) out.push('a,b,');
      if (full) out.push(d.utf8 ? 'UTF-8' : 'Latin-1');
    }
    return out;
  }
  const chipRow = (list, cls) => h('span.cf-chips' + (cls ? '.' + cls : ''), null, list.map((t) => h('span.cf-chip', null, t)));

  // --------------------------------------------------------------------------------------------- the state ----
  const V = { el: null, open: null, shapeFor: null, stamp: '' };

  /** The days the folder shows: from the first day to two weeks on, or three days past the last that arrived. */
  function folderDays(arrived) {
    const first = window.COFFEE.from;
    const last = arrived.reduce((m, f) => (f.day > m ? f.day : m), first);
    const to = [date.add(first, MIN_DAYS - 1), date.add(last, 3)].sort().pop();
    const out = [];
    for (let d = first; d <= to; d = date.add(d, 1)) out.push(d);
    return out;
  }

  /** The order a person reads the folder in: source by source, day by day. The first file not taken in comes first. */
  function readingOrder(arrived) {
    const order = State.sources().map((x) => x.id);
    return arrived.slice().sort((a, b) => order.indexOf(a.source) - order.indexOf(b.source) || (a.day < b.day ? -1 : a.day > b.day ? 1 : a.version - b.version));
  }
  function firstWaiting(arrived) { return readingOrder(arrived).find((f) => !f.taken) || null; }

  // ------------------------------------------------------------------------------------------- the headline ----
  function headline(arrived) {
    const waiting = arrived.filter((f) => !f.taken).length;
    const today = State.today();
    const told = !arrived.length ? 'No file has arrived yet.'
      : waiting === 0 ? 'All ' + fmt.plural(arrived.length, 'file') + ' taken in.'
        : waiting === arrived.length ? say(waiting) + (waiting === 1 ? ' file is waiting.' : ' files are waiting.')
          : say(waiting) + ' of ' + say(arrived.length).toLowerCase() + ' files waiting.';
    const head = Kit.headline(told, today.label + ' · ' + fmt.time(today.now) + ' UTC');
    head.classList.add('cf-headline');
    return head;
  }

  // -------------------------------------------------------------------------------------------- the folder ----
  /** A file as a paper: its height its rows (a log scale from one row to the largest file), hollow while it waits. */
  // its size is the stylesheet's (--cf-pw, --cf-ph0, --cf-ph1: larger where the folder has room); --r is its rows'
  // share of the largest file on a log scale, so a one-row file is a slip and the product list a tall sheet
  const rowsShare = (rows) => Math.min(1, Math.log10(1 + rows) / Math.log10(1 + 40000));
  function paper(f, small) {
    return s('svg', { class: 'cf-paper', viewBox: '0 0 20 30', preserveAspectRatio: 'none', 'aria-hidden': 'true', 'data-taken': f.taken ? '' : null,
      'data-small': small ? '' : null, style: { '--r': rowsShare(f.rows).toFixed(3) } },
    s('path', { class: 'cf-paper-body', d: 'M1,1H13.5L19,6.5V29H1Z', 'vector-effect': 'non-scaling-stroke' }),
    s('path', { class: 'cf-paper-fold', d: 'M13.5,1V6.5H19', 'vector-effect': 'non-scaling-stroke' }));
  }

  function tile(f, many) {
    const open = V.open === f.name;
    const b = h('button.cf-tile', { type: 'button', 'data-act': 'cf-tile', 'data-file': f.name, 'data-open': open ? '' : null,
      'data-taken': f.taken ? '' : null, 'aria-pressed': String(open),
      'aria-label': f.name + ', ' + fmt.plural(f.rows, 'row') + ', ' + kb(f.bytes) + (f.taken ? ', taken in' : ', waiting'),
      onclick: () => openFile(f.name) },
    paper(f, many),
    f.version > 1 ? h('span.cf-tile-v', null, 'v' + f.version) : null,
    !f.onTime ? Kit.icon('clock', { size: 12, cls: 'cf-tile-late' }) : null,
    many ? null : h('span.cf-tile-n', null, kbShort(f.bytes)));
    Kit.hovercard(b, () => [
      h('div.k-hc-top', null, h('span.cf-mono', null, f.name)),
      h('div.cf-hc-facts', null,
        h('span', null, h('b', null, fmt.n(f.rows)), ' rows'), h('span', null, h('b', null, kb(f.bytes))),
        h('span', null, Kit.icon('clock', { size: 12 }), ' ', fmt.moment(f.arrived))),
      f.why ? Kit.quote(f.why, { who: State.source(f.source).from }) : null,
    ], { placement: 'top' });
    return b;
  }

  function folder(arrived) {
    const days = folderDays(arrived), today = State.today().d;
    const sources = State.sources();
    const byCell = {};
    arrived.forEach((f) => { (byCell[f.source + '|' + f.day] = byCell[f.source + '|' + f.day] || []).push(f); });
    const firstOf = {};
    sources.forEach((src) => { firstOf[src.id] = arrived.some((f) => f.source === src.id) ? null : days.find((d) => d >= today && State.expects(src.id, d)) || null; });

    const lastIn = arrived.reduce((m, f) => (f.day > m ? f.day : m), '');
    const on = days.filter((d) => d <= lastIn).length, off = days.length - on;
    const cols = 'var(--cf-lab)' + (on ? ' repeat(' + on + ', minmax(var(--cf-on), 2.4fr))' : '') + (off ? ' repeat(' + off + ', minmax(var(--cf-colw), 1fr))' : '');
    const grid = h('div.cf-grid', { role: 'grid', 'aria-label': 'The folder: a row a source, a column a day', style: { gridTemplateColumns: cols } });
    // the days: the weekday and the date, a month's name where it starts; today's column marked as the strip marks it
    grid.appendChild(h('div.cf-corner', null, label(fmt.monthName(days[0]).slice(0, 3).toUpperCase() + ' ' + days[0].slice(0, 4))));
    days.forEach((d) => {
      const dow = date.dow(d);
      grid.appendChild(h('div.cf-dayh', { 'data-day': d, 'data-in': d <= lastIn ? '' : null, 'data-weekend': dow === 0 || dow === 6 ? '' : null, 'data-today': d === today ? '' : null },
        label(fmt.weekday(d).slice(0, 2).toUpperCase()), h('span.cf-dayn', null, String(+d.slice(8)))));
    });
    GROUPS.forEach(function ([gid, gname]) {
      const rows = sources.filter((x) => x.group === gid);
      if (!rows.length) return;
      grid.appendChild(h('div.cf-group', { style: { gridColumn: '1 / -1' } }, label(gname), h('span.cf-group-n', null, String(rows.length))));
      rows.forEach(function (src) {
        grid.appendChild(h('div.cf-src', { 'data-source': src.id, 'data-taken': src.taken ? '' : null },
          h('span.cf-src-name', null, src.taken ? Kit.icon('check', { size: 12, cls: 'cf-src-tick' }) : null, src.name),
          h('span.cf-src-meta', null, label(src.from)),
          h('span.cf-src-n', null, chipRow(dialectChips(src.format, src.dialect, false), 'cf-chips-sm'))));
        days.forEach(function (d) {
          const here = byCell[src.id + '|' + d] || [];
          const dow = date.dow(d);
          const cell = h('div.cf-cell', { 'data-day': d, 'data-in': d <= lastIn ? '' : null, 'data-weekend': dow === 0 || dow === 6 ? '' : null, 'data-today': d === today ? '' : null });
          if (here.length) here.forEach((f) => cell.appendChild(tile(f, here.length > 1)));
          else if (State.expects(src.id, d)) {
            const due = d < today;
            cell.appendChild(h('span.cf-place', { 'data-first': firstOf[src.id] === d ? '' : null, 'data-due': due ? '' : null, 'data-later': !due && firstOf[src.id] !== d ? '' : null, 'aria-hidden': 'true' },
              firstOf[src.id] === d ? Kit.icon('calendar', { size: 12 }) : null));
          }
          grid.appendChild(cell);
        });
      });
    });

    const total = arrived.reduce((n, f) => n + f.rows, 0), bytes = arrived.reduce((n, f) => n + f.bytes, 0);
    const legend = h('div.cf-legend', null,
      h('span.cf-key', null, paper({ rows: 300, taken: false }, true), label('Waiting')),
      h('span.cf-key', null, paper({ rows: 300, taken: true }, true), label('Taken in')),
      h('span.cf-key', null, h('span.cf-place', { 'data-later': '', 'aria-hidden': 'true' }), label('To come')));
    const head = h('div.cf-sec-h', null,
      h('span.cf-sec-t', null, Kit.icon('folder-open', { size: 16 }), h('span', null, 'Folder')),
      h('span.cf-figs', null,
        h('span.cf-fig', null, h('b', null, fmt.n(arrived.length)), label('files')),
        h('span.cf-fig', null, h('b', null, fmt.n(total)), label('rows')),
        h('span.cf-fig', null, h('b', null, kb(bytes)), label('size'))),
      legend);
    const scroller = h('div.cf-grid-scroll', null, grid);
    return h('section.cf-folder', { 'aria-label': 'Folder' }, head, scroller);
  }

  // ------------------------------------------------------------------------------------- a column's picture ----
  const KIND = {
    number: ['Number', 'bar-chart-3'], count: ['Count', 'columns-3'], code: ['Code', 'layers'], name: ['Name', 'shapes'],
    id: ['Id', 'badge-check'], time: ['Time', 'clock'], date: ['Date', 'calendar'], list: ['List', 'list-checks'],
    object: ['Object', 'box'], text: ['Text', 'file-text'], empty: ['Empty', 'minus'],
  };
  const PW = 240, PH = 40;               // a picture's own units; it is drawn to its card's width

  function bars(values, o) {
    o = o || {};
    const n = values.length, max = Math.max(1, Math.max.apply(null, values)), gap = o.gap === undefined ? 2 : o.gap;
    const bw = (PW - gap * (n - 1)) / n;
    return s('svg', { class: 'cf-pic', viewBox: `0 0 ${PW} ${PH}`, preserveAspectRatio: 'none', 'aria-hidden': 'true' },
      s('line', { class: 'cf-pic-base', x1: 0, x2: PW, y1: PH - 0.5, y2: PH - 0.5 }),
      values.map((v, i) => {
        const hh = v ? Math.max(1.5, (PH - 2) * (o.sqrt ? Math.sqrt(v / max) : v / max)) : 0;
        return hh ? s('rect', { class: 'cf-pic-bar', x: i * (bw + gap), y: PH - 1 - hh, width: bw, height: hh, rx: Math.min(1.5, bw / 3) }) : null;
      }));
  }

  /** Shares of a whole, one bar: each value its part, the parts parted by a gap; what is left after the top a hatched
   *  tail. */
  function shares(top, of, blanks) {
    const n = of + (blanks || 0);
    let x = 0;
    const parts = [];
    top.forEach(([v, c]) => { const w = (PW * c) / n; parts.push(s('rect', { class: 'cf-pic-bar', x: x, y: 8, width: Math.max(0.5, w - 2), height: 24, rx: 2 })); x += w; });
    const rest = PW * (of - top.reduce((m, t) => m + t[1], 0)) / n;
    if (rest > 0.5) { parts.push(s('rect', { class: 'cf-pic-rest', x: x, y: 8, width: Math.max(0.5, rest - 2), height: 24, rx: 2 })); x += rest; }
    if (blanks) parts.push(s('rect', { class: 'cf-pic-blank', x: x, y: 8, width: PW - x, height: 24, rx: 2 }));
    return s('svg', { class: 'cf-pic', viewBox: `0 0 ${PW} ${PH}`, preserveAspectRatio: 'none', 'aria-hidden': 'true' }, parts);
  }

  /** A thing named on many rows: its most common few, then a long tail of the rest at their average. */
  function tail(c, filled) {
    const top = c.top || [];
    const rest = Math.max(0, c.distinct - top.length), left = filled - top.reduce((m, t) => m + t[1], 0);
    const avg = rest ? left / rest : 0;
    const cols = top.map((t) => t[1]);
    const tailN = Math.min(rest, 40);
    for (let i = 0; i < tailN; i++) cols.push(avg);
    return bars(cols, { gap: 1 });
  }

  const foot = (...parts) => h('div.cf-col-foot', null, parts.filter(Boolean).map((p) => (typeof p === 'string' ? h('span', null, p) : p)));
  const val = (v, n) => h('span.cf-val', null, h('span.cf-mono', null, String(v)), n !== undefined ? h('b', null, n) : null);

  function picture(c, rows) {
    const filled = rows - (c.blanks || 0);
    switch (c.kind) {
      case 'number':
        if (c.scientific) return [h('div.cf-big', null, label('Written')), foot(...(c.top || []).map((t) => val(t[0])))];
        if (c.distinct === 1) return [h('div.cf-big', null, h('b.cf-mono', null, num(c.min))), foot(label('one value'))];
        return [bars(c.bins, { sqrt: true }), foot(h('span.cf-mono', null, num(c.low)), c.negative ? h('span.cf-neg', null, fmt.n(c.negative) + ' below 0') : null, h('span.cf-mono', null, num(c.high)))];
      case 'count': {
        const top = (c.top || []).slice().sort((a, b) => +a[0] - +b[0]);
        return [bars(top.map((t) => t[1]), { gap: 4 }), h('div.cf-col-foot.cf-col-axis', { style: { '--n': top.length } }, top.map((t) => h('span.cf-mono', null, t[0])))];
      }
      case 'code': {
        const top = c.top || [];
        return [shares(top, filled, c.blanks), foot(...top.slice(0, top.length > 3 || top.some((t) => t[0].length > 6) ? 2 : 3).map((t) => val(t[0], pct(t[1], rows))))];
      }
      case 'name': case 'text':
        return [tail(c, filled), foot(h('span.cf-val.cf-keep', null, h('b', null, fmt.n(c.distinct)), label('values')), c.top && c.top[0] ? val(c.top[0][0]) : null)];
      case 'id': {
        const same = filled - c.distinct;
        return [idPic(c, filled, rows),
          foot(c.unique || same === 0 ? h('span.cf-val', null, Kit.icon('check', { size: 12 }), label('each its own')) : h('span.cf-val', null, h('b', null, fmt.n(c.distinct)), label('of ' + fmt.n(filled))))];
      }
      case 'time':
        return [bars(c.hours, { gap: 1 }), h('div.cf-col-foot.cf-col-hours', null, h('span.cf-mono', null, '00'), h('span.cf-mono', null, '12'), h('span.cf-mono', null, '23'))];
      case 'date':
        return [h('div.cf-big', null, Kit.icon('calendar', { size: 16 }), h('b', null, c.min === c.max ? fmt.day(c.min) : fmt.dayShort(c.min) + ' – ' + fmt.dayShort(c.max))), foot(c.top ? label(fmt.plural(c.distinct, 'day')) : null)];
      case 'list': {
        const sizes = (c.sizes || []).slice(1);
        while (sizes.length > 1 && !sizes[sizes.length - 1]) sizes.pop();
        return [bars(sizes, { gap: 4 }), h('div.cf-col-foot.cf-col-axis', { style: { '--n': sizes.length } }, sizes.map((x, i) => h('span.cf-mono', null, String(i + 1)))),
          foot(h('span.cf-val.cf-keep', null, h('b', null, fmt.n(c.total)), label('in all')), h('span.cf-mono', null, (c.inner || []).slice(0, 3).join(' · ')))];
      }
      case 'object':
        return [h('div.cf-big', null, h('span.cf-chips', null, (c.inner || []).map((k) => h('span.cf-chip', null, k)))), foot(label('one each row'))];
      default:
        return [h('div.cf-big', null, label('Empty'))];
    }
  }

  /** An id: a bar of its rows, each row its own value where it is unique, else the share that repeats hatched. */
  function idPic(c, filled, rows) {
    const n = rows, w1 = (PW * c.distinct) / n, w2 = (PW * (filled - c.distinct)) / n;
    return s('svg', { class: 'cf-pic', viewBox: `0 0 ${PW} ${PH}`, preserveAspectRatio: 'none', 'aria-hidden': 'true' },
      s('rect', { class: 'cf-pic-bar', x: 0, y: 8, width: Math.max(0.5, w1 - (w2 > 0.5 || c.blanks ? 2 : 0)), height: 24, rx: 2 }),
      w2 > 0.5 ? s('rect', { class: 'cf-pic-rest', x: w1, y: 8, width: Math.max(0.5, w2 - (c.blanks ? 2 : 0)), height: 24, rx: 2 }) : null,
      c.blanks ? s('rect', { class: 'cf-pic-blank', x: w1 + w2, y: 8, width: PW - w1 - w2, height: 24, rx: 2 }) : null);
  }

  function columnCard(c, i, shape, keyCols) {
    const kind = KIND[c.kind] || KIND.empty;
    const isKey = keyCols.indexOf(c.name) >= 0;
    const card = h('div.cf-col', { 'data-act': 'cf-col', 'data-col': c.name, 'data-kind': c.kind, 'data-key': isKey ? '' : null, tabindex: '0' },
      h('div.cf-col-h', null,
        h('span.cf-col-i', null, String(i + 1)),
        h('span.cf-col-name.cf-mono', null, c.name),
        isKey ? Kit.icon('key-round', { size: 12, cls: 'cf-col-key' }) : null,
        h('span.cf-col-kind', null, Kit.icon(kind[1], { size: 12 }), label(kind[0]))),
      h('div.cf-col-pic', null, picture(c, shape.rows)),
      c.blanks ? h('div.cf-blanks', null, h('span.cf-blank-bar', { style: { '--fill': ((shape.rows - c.blanks) / shape.rows).toFixed(3) } }), h('span.cf-blank-n', null, h('b', null, fmt.n(c.blanks)), label('blank'))) : null);
    return card;
  }

  // --------------------------------------------------------------------------- the header, and what names a row ----
  /** The file's columns in a line, in their order, each its kind's mark; what names a row lifted and joined over them. */
  function header(shape) {
    const cols = shape.columns, n = cols.length;
    const key = shape.key || { columns: [], repeats: 0 };
    const at = key.columns.map((k) => cols.findIndex((c) => c.name === k)).filter((i) => i >= 0);
    const strip = h('div.cf-hdr', { style: { '--n': n } }, cols.map((c, i) => h('button.cf-hseg', {
      type: 'button', 'data-key': at.indexOf(i) >= 0 ? '' : null, 'data-blanks': c.blanks ? '' : null, 'aria-label': c.name,
      onclick: () => { const el = V.el && V.el.querySelector('.cf-col[data-col="' + CSS.escape(c.name) + '"]'); if (el) { el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); el.focus({ preventScroll: true }); } },
    }, Kit.icon((KIND[c.kind] || KIND.empty)[1], { size: 12 }))));
    cols.forEach((c, i) => Kit.tip(strip.children[i], c.name + ' · ' + (KIND[c.kind] || KIND.empty)[0].toLowerCase()));
    // the arch over the key's columns: one bracket from the first to the last, a foot on each column it names
    let arch = null;
    if (at.length) {
      const lo = Math.min.apply(null, at), hi = Math.max.apply(null, at);
      const x = (i) => ((i + 0.5) / n) * 100;
      arch = h('div.cf-arch', null,
        s('svg', { class: 'cf-arch-svg', viewBox: '0 0 100 14', preserveAspectRatio: 'none', 'aria-hidden': 'true' },
          s('path', { class: 'cf-arch-line', d: `M${x(lo)},14V5H${x(hi)}V14`, 'vector-effect': 'non-scaling-stroke' }),
          at.filter((i) => i !== lo && i !== hi).map((i) => s('path', { class: 'cf-arch-line', d: `M${x(i)},5V14`, 'vector-effect': 'non-scaling-stroke' }))),
        h('span.cf-arch-tag', { 'data-side': x((lo + hi) / 2) < 30 ? 'start' : x((lo + hi) / 2) > 70 ? 'end' : null,
          style: x((lo + hi) / 2) < 30 ? { left: x(lo) + '%' } : x((lo + hi) / 2) > 70 ? { right: (100 - x(hi)) + '%' } : { left: x((lo + hi) / 2) + '%' } },
          Kit.icon('key-round', { size: 12 }),
          h('span.cf-mono', null, key.columns.join(' + ')),
          h('b', null, fmt.n(shape.rows - key.repeats) + ' of ' + fmt.n(shape.rows))));
    }
    return h('div.cf-hdr-wrap', null, arch, strip);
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
    if (format === 'ndjson') {
      head = shape.columns.map((c) => c.name);
      const cell = (v) => (v === null || v === undefined ? '' : Array.isArray(v) ? v.length + ' × {…}' : typeof v === 'object' ? '{' + Object.keys(v).join(', ') + '}' : String(v));
      // a line the script cut at 400 characters is no whole JSON: its values are read as far as the line goes
      const loose = function (l, k) {
        const at = l.indexOf('"' + k + '":');
        if (at < 0) return '';
        let i = at + k.length + 3;
        const c = l.charAt(i);
        if (c === '{') return '{…}';
        if (c === '[') return '[…]';
        if (c === '"') { let out = ''; for (i += 1; i < l.length && l.charAt(i) !== '"'; i++) { if (l.charAt(i) === '\\') i++; out += l.charAt(i); } return out; }
        let end = i; while (end < l.length && ',}'.indexOf(l.charAt(end)) < 0) end++;
        const v = l.slice(i, end).replace(/…$/, '');
        return v === 'null' ? '' : v;
      };
      rows = lines.map((l) => { try { const o = JSON.parse(l); return head.map((k) => cell(o[k])); } catch (e) { return head.map((k) => loose(l, k)); } });
      if (!rows.length) return null;
    } else {
      const d = shape.dialect, text = lines.join('\n').replace(/^﻿/, '');
      let recs = records(text, d.delimiter || ',');
      if (d.trailing) recs = recs.map((r) => (r.length && r[r.length - 1].trim() === '' ? r.slice(0, -1) : r));
      if (d.spaced) recs = recs.map((r) => r.map((x) => x.trim()));
      head = recs[0] || [];
      rows = recs.slice(1);
    }
    return Kit.table({
      columns: head.map((name, i) => ({ key: i, title: name })),
      rows: rows.map((r) => head.map((x, i) => (r[i] === undefined ? '' : r[i]))),
      mono: true,
    });
  }

  // -------------------------------------------------------------------------------------------- the file ----
  function filePane(arrived) {
    const f = arrived.find((x) => x.name === V.open);
    if (!f) return h('section.cf-file', { 'aria-label': 'File' }, Kit.empty({ icon: 'folder', title: 'No file yet', text: '' }));
    const src = State.source(f.source);
    const shape = State.shape(f.name);
    // a file that came late or again says so in two words; the sender's reason is its tooltip
    let WHY = null;
    if (!f.onTime || f.version > 1) {
      WHY = h('span.cf-late', { tabindex: '0' }, Kit.icon(f.version > 1 ? 'refresh-cw' : 'clock', { size: 12 }), label(f.version > 1 ? 'Sent again' : 'Late'));
      if (f.why) Kit.tip(WHY, f.why);
    }
    const take = f.taken ? null : Kit.button('Take it in', { kind: 'primary', icon: 'download', act: 'cf-take', onClick: () => takeIn(f.name) });
    const top = h('div.cf-file-top', null,
      Kit.tile(f.format === 'ndjson' || src.format === 'ndjson' ? 'file-text' : 'file-spreadsheet', { size: 'lg' }),
      h('div.cf-file-id', null,
        h('div.cf-file-name.cf-mono', null, f.name),
        h('div.cf-file-src', null, h('span.cf-file-srcname', null, src.name), label(src.from), f.taken ? h('span.cf-taken', null, Kit.icon('check', { size: 12 }), label('Taken in')) : null, WHY)),
      take);
    const arrivedAt = fmt.time(f.arrived);
    const facts = h('div.cf-facts', null,
      h('span.cf-fact', null, h('b', null, fmt.n(f.rows)), label('rows')),
      h('span.cf-fact', null, h('b', null, kb(f.bytes)), label('size')),
      h('span.cf-fact', null, h('b', null, shape ? String(shape.columns.length) : String(src.columns.length)), label('columns')),
      h('span.cf-fact', null, h('b', null, fmt.dayShort(f.day)), label('day')),
      h('span.cf-fact', null, h('b', null, fmt.wd(f.arrived.slice(0, 10)).split(' ')[0] + ' ' + arrivedAt), label(f.onTime ? 'arrived' : 'arrived late')),
      chipRow(dialectChips(src.format, shape ? shape.dialect : src.dialect, true)));
    const why = null;
    if (!shape) {
      // its source's script is not in yet: the shape of what is coming, then the picture
      if (!(window.COFFEE_FILES || {})[f.source]) {
        State.file(f.name).then(() => { if (V.open === f.name) draw(); }, () => { if (V.open === f.name) draw(); });
        return h('section.cf-file', { 'aria-label': 'File', 'aria-busy': 'true' }, top, facts, why, Kit.skeleton('figure'));
      }
      return h('section.cf-file', { 'aria-label': 'File' }, top, facts, why, Kit.empty({ icon: 'scan-search', title: 'Not counted', text: '' }));
    }
    const keyCols = (shape.key && shape.key.columns) || [];
    const cols = h('div.cf-cols', null, shape.columns.map((c, i) => columnCard(c, i, shape, keyCols)));
    const table = firstRows(shape, src.format);
    return h('section.cf-file', { 'aria-label': 'File ' + f.name },
      top, facts, why,
      h('div.cf-sub-h', null, label('Columns'), h('span.cf-sub-n', null, String(shape.columns.length))),
      header(shape),
      cols,
      table ? h('div.cf-sub-h', null, label('First rows'), h('span.cf-sub-n', null, String(Math.max(0, shape.head.filter(Boolean).length - (src.format === 'ndjson' ? 0 : 1))))) : null,
      table ? h('div.cf-rows', null, table) : null);
  }

  // --------------------------------------------------------------------------------------------- acting ----
  function openFile(name) {
    if (V.open === name) return;
    V.open = name;
    draw({ keepFolder: true });
  }

  function takeIn(name) {
    const went = State.take(name);
    if (!went || went.ok === false) { if (went) Kit.toast(went.why, { tone: 'plain' }); return; }
    const next = firstWaiting(State.arrived());
    V.open = next ? next.name : name;
    Kit.toast(went.source.name + ' taken in', { undo: function () { const back = State.undo(went.undoToken); if (back && back.ok === false) Kit.toast(back.why, { tone: 'plain' }); else V.open = name; } });
  }

  // --------------------------------------------------------------------------------------------- drawing ----
  /** Draw the page; the folder keeps its scroll, the file pane its own unless another file opened. */
  function draw(o) {
    o = o || {};
    if (!V.el) return;
    const arrived = State.arrived();
    if (!V.open || !arrived.some((f) => f.name === V.open)) { const w = firstWaiting(arrived) || readingOrder(arrived)[0]; V.open = w ? w.name : null; }
    const was = V.el.querySelector('.cf-grid-scroll'), wasFile = V.el.querySelector('.cf-file');
    const keep = { x: was && was.scrollLeft + was.clientWidth < was.scrollWidth - 2 ? was.scrollLeft : null, y: was ? was.scrollTop : 0, fy: wasFile ? wasFile.scrollTop : 0, file: V.shown };
    const hatch = s('svg', { class: 'cf-hatch', 'aria-hidden': 'true', focusable: 'false' }, s('defs', null,
      s('pattern', { id: 'cf-hatch', width: 4, height: 4, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, s('line', { class: 'cf-hatch-line', x1: 0, y1: 0, x2: 0, y2: 4 }))));
    const page = h('div.cf', null, hatch,
      h('header.cf-head', null, headline(arrived)),
      h('div.cf-stage', null, folder(arrived), filePane(arrived)));
    App.put(V.el, page);
    const sc = page.querySelector('.cf-grid-scroll');
    // the folder opens on its latest days; a redraw keeps where it was
    if (sc) sc.scrollLeft = keep.x === null ? sc.scrollWidth : keep.x;
    const fp = page.querySelector('.cf-file');
    if (fp && keep.file === V.open) fp.scrollTop = keep.fy;
    V.shown = V.open;
  }

  // Another part of the page asks for a file to be opened (Search or ask: App.emit('cf:open', { file })): it is the
  // open file from then on, here or the next time the overview is drawn.
  App.on('cf:open', function (o) {
    if (!o || !o.file) return;
    V.open = o.file;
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
    },
    update() { draw(); },
    unmount() { V.el = null; V.shown = null; },
  });
})();
