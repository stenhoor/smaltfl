/*
 * parts/calm.js: the day with no finding (round 5 ruling 4; the whole page's rulings 16 and 17), the `extra` part of
 * window.OverviewParts. It takes the place of the one parts/why.js registers (it loads after it), on the day face's
 * section.ov-extra[data-part=extra], and draws only where State.calm(d) has the day: a day with no finding whose files
 * have arrived. Styles: css/parts/calm.css (prefix .cm-). Every number is State.calm's; nothing is typed in.
 *
 * The same skeleton as a day that needed someone: where a paused day has Why and a picture under a small head, this day
 * has "How close" and ONE picture, a picture a size (ruling 16), never two of the same twenty files:
 *
 *   THE LIST      in the expanded day (ctx.expanded: the story column), the files ranked, the closest first, across the
 *                 column: a row a file, its name, a bar of the room it used toward ONE line drawn once down all the rows
 *                 and named ("speaks"), its room as a percentage. The scale's head names the currency once ("room
 *                 used", "usual" at the bar's left end). The closest call is marked in ink (its bar, its name, its
 *                 number) and says, under its name, its check in the label face, and under its number its raw value
 *                 against its line ("61%" over "0.60 · line 0.68": ruling 17, the numbers the open file's column gives).
 *                 The rows' height follows the window's height (vh, never the part's own size), so on a tall window the
 *                 list takes the column's room and nothing is measured again.
 *   THE LANE      beside the month (the day's panel, a narrow room), every daily file as a mark on one line by how
 *                 much of its room toward speaking the day used (State.calm().files[].used: 0 at the middle of what is
 *                 usual for it, 1 where one of its checks would have spoken). The line where a check would speak is drawn
 *                 and named ("speaks"): a threshold is a line, never a band. Marks that would touch are piled upward.
 *                 The closest call is named where it stands by a leader, in INK (nothing on this day needed anyone, so
 *                 nothing here is amber or a triangle): its file, and under it the room it used ("61%"), two lines at
 *                 most (rulings-5, 23: its check and raw value are in the open day); the next two closest are named too, each by a leader where it
 *                 fits. A file with no room figure stands apart at the left, a dotted ring, counted.
 *   A FILE        hovering or focusing a mark or a row shows that file's 28 days with the band each day was judged by, its
 *                 rows and the room each of its checks used (a hover card); pressing it opens the file (App.openPanel).
 *                 The marks (or the rows) are one Tab stop; the arrow keys, Home and End walk them.
 *   WHAT RAN      the checks by kind as counts, not sixteen ticks: written rules and learned tests, each how many ran
 *                 as usual, "not judged" apart with its dotted glyph. Pressing a group lists its checks by name.
 *   WHEN          one mark on a short line with the usual time as a tick, the time it went out beside it ("05:25"),
 *                 over "On time" or the difference ("+12 min").
 *   COMING        a flag with its date and two words for a rule change, an event going on or a named day within a week;
 *                 nothing where the record names nothing.
 *
 * The lane's forms, by the width of its own element (a ResizeObserver, drawn again only when the width changes) and the
 * fit rule's attributes, never the window: FULL the lane 124 px and the counts; COMPACT (the section's data-fit=
 * "compact", views/home.js fitPanel) the lane lower, the closest call on one line, the counts on one line; TIGHT (the
 * panel's data-fit="tight") the lane alone with the closest call. Its height does not follow its width, so a scrollbar
 * that comes and goes cannot set it swinging. The file open beside it (views/home.js sets aria-current="true" on its
 * [data-act=calm-file]) is marked: a ring round its mark, a bar at its row's left edge and a wash, never by colour alone.
 *
 * Hooks: data-act = calm-file (a file's mark or its row, with data-file; data-top on the closest call), calm-checks (a
 * group of checks, with data-kind = written or learned). Classes a check may read: .cm (data-form = list, full, compact,
 * tight), .cm-lane svg, .cm-thresh (the lane's line), .cm-closest (the closest call's words), .cm-mk (a mark),
 * .cm-none (a file with no room figure), .cm-rank (the list), .cm-row (a row), .cm-rline (the list's one line),
 * .cm-raw (a raw value against its line), .cm-spark (a file's 28 days, only inside the hover card).
 */
(function (root) {
  'use strict';
  const doc = root.document;
  const P = root.OverviewParts = root.OverviewParts || {};
  const NS = 'http://www.w3.org/2000/svg';
  const X = 'cm';
  const DASH = '–';

  const known = (x) => x !== null && x !== undefined && !Number.isNaN(x);
  function s(tag, attrs, kids) {
    const el = doc.createElementNS(NS, tag);
    if (attrs) Object.keys(attrs).forEach((k) => { if (known(attrs[k])) el.setAttribute(k, attrs[k]); });
    (kids || []).forEach((k) => { if (known(k)) el.appendChild(typeof k === 'string' ? doc.createTextNode(k) : k); });
    return el;
  }
  /** A share of the room as the page says it: 0.606 is "61%". */
  const pc = (u) => Math.round(u * 100) + '%';
  /** The width a line of text takes in the panel's own face, measured, so a label is placed where it fits. */
  let ruler = null;
  function widthOf(text, font) {
    if (!ruler) ruler = doc.createElement('canvas').getContext('2d');
    if (!ruler) return String(text).length * 7;
    ruler.font = font;
    return ruler.measureText(String(text)).width;
  }
  const faceOf = (el) => { try { return root.getComputedStyle(el).fontFamily || 'sans-serif'; } catch (e) { return 'sans-serif'; } };
  const labelFace = () => { try { return root.getComputedStyle(doc.documentElement).getPropertyValue('--lk-label').trim() || 'monospace'; } catch (e) { return 'monospace'; } };

  /** A check's raw value against what it is held against, as the open file's column writes it (parts/evidence.js
   *  figOf): "0.60 · line 0.68", "2.2% · limit 5%", "51 · line 70", "260 · usual 258–268". Null where the record has
   *  none. */
  function rawSaid(check, m, fmt) {
    if (!m || !fmt) return null;
    try {
      if (check === 'amount' && known(m.rows) && m.range) return fmt.n(m.rows) + ' · usual ' + fmt.range(m.range[0], m.range[1]);
      if (check === 'values' && known(m.share)) return fmt.pct(m.share) + ' · ' + (m.low > 0 ? 'band ' + fmt.pctRange(m.low, m.high) : 'limit ' + fmt.pct(m.high));
      if (check === 'forest' && known(m.score) && known(m.cut)) {
        // two places, or three where two would print the score and its line the same
        const f = m.score.toFixed(2) === m.cut.toFixed(2) ? (v) => v.toFixed(3) : (v) => v.toFixed(2);
        return f(m.score) + ' · line ' + f(m.cut);
      }
      if (check === 'classifier' && known(m.auc)) return Math.round(m.auc * 100) + ' · line ' + Math.round((m.needs || 0.7) * 100);
    } catch (e) { return null; }
    return null;
  }

  // ---------------------------------------------------------------------------------------------- the lane ----
  // One height a form, whatever the width (so that its height never follows a scrollbar): the room for the closest
  // call's words at the top, the pile, the line, its two ends named under it.
  const FORM = {
    full: { H: 124, label: 3, r: 5.5 },
    compact: { H: 84, label: 1, r: 4.5 },
    tight: { H: 76, label: 1, r: 4 },
  };
  const LINE = [12, 26, 39];                                             // the baselines of the words over the lane

  /** Where each mark stands: x by its room, piled upward where it would touch the one before. */
  function pile(list, x, r, room, topId) {
    // the closest call first, on the line; then the smallest marks first, so the pile reads from the line up; a mark goes
    // on the lowest level free at its x. Nothing stands on the closest call (its leader rises from it): a mark that would
    // touch its ring stands just beside it, to the left, since it used no more of its room
    let rr = r;
    for (; rr >= 2.5; rr -= .5) {
      const d = rr * 2 + 1.5, placed = [], ringR = rr + 3.5;
      let top = null;
      list.forEach((f) => {
        let fx = x(f.used);
        if (f.id === topId) { top = { f, x: fx, k: 0 }; placed.push(top); return; }
        if (top && Math.abs(top.x - fx) < rr + ringR + 1.5) fx = top.x - (rr + ringR + 1.5);
        let k = 0;
        while (placed.some((p) => p !== top && p.k === k && Math.abs(p.x - fx) < d)) k += 1;
        placed.push({ f, x: fx, k });
      });
      const levels = Math.max.apply(null, placed.map((p) => p.k)) + 1;
      if (levels * d <= room || rr <= 2.5) return { placed, r: rr, d: Math.min(d, room / Math.max(1, levels)) };
    }
    return { placed: [], r: rr, d: rr * 2 };
  }

  function lane(ctx, c, W, form, fonts) {
    const F = FORM[form];
    const H = F.H, axis = H - 19, base = H - 4;
    const none = c.files.filter((f) => !known(f.used));
    // the closest call is placed first, so it stands on the line; the rest from the smallest up
    const isTop = (f) => !!c.closest && f.id === c.closest.file;
    const some = c.files.filter((f) => known(f.used)).sort((a, b) => isTop(b) - isTop(a) || a.used - b.used || (a.short || '').localeCompare(b.short || ''));
    const gutter = none.length ? 22 : 0;
    const x0 = 8 + gutter, x1 = Math.max(x0 + 60, W - 34);
    const x = (u) => x0 + Math.max(0, Math.min(1, u)) * (x1 - x0);
    const labTop = F.label === 3 ? 46 : 20;                              // the words over the lane sit above this
    const room = axis - 3 - labTop - 3;                                  // what the pile may take
    const pl = pile(some, x, F.r, room, c.closest ? c.closest.file : null);
    const r = pl.r, d = pl.d;
    const yOf = (k) => axis - 2 - r - k * d;
    const svg = s('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}`, class: X + '-svg', 'aria-hidden': 'true' });
    // the line from usual to where a check would speak, and that threshold, named; the usual end named
    svg.appendChild(s('line', { x1: x0, x2: x1, y1: axis, y2: axis, class: X + '-axis' }));
    svg.appendChild(s('line', { x1: x0, x2: x0, y1: axis - 4, y2: axis + 4, class: X + '-axis' }));
    svg.appendChild(s('line', { x1: x1, x2: x1, y1: labTop - 2, y2: axis + 5, class: X + '-thresh' }));
    svg.appendChild(s('text', { x: x0, y: base, class: X + '-end' }, ['usual']));
    svg.appendChild(s('text', { x: Math.min(W - 2, x1 + 22), y: base, class: X + '-end', 'text-anchor': 'end' }, ['speaks']));
    // a file with no room figure: a dotted ring apart, at the left (counted in the head)
    none.forEach((f, i) => svg.appendChild(s('circle', { cx: 9, cy: axis - 2 - r - i * (r * 2 + 2), r, class: X + '-none' })));
    // the marks; the closest call ringed and named
    const top = c.closest ? pl.placed.find((p) => p.f.id === c.closest.file) : null;
    pl.placed.forEach((p) => { if (p !== top) svg.appendChild(s('circle', { cx: p.x.toFixed(1), cy: yOf(p.k).toFixed(1), r, class: X + '-dot' })); });
    if (top) {
      const cy = yOf(top.k);
      svg.appendChild(s('circle', { cx: top.x.toFixed(1), cy: cy.toFixed(1), r: r + 3.5, class: X + '-ring' }));
      svg.appendChild(s('circle', { cx: top.x.toFixed(1), cy: cy.toFixed(1), r: r - .5, class: X + '-dot ' + X + '-dot-top' }));
      // its words: the file's short name; its check and the room it used ("Whole day 61%"); under them, in the label
      // face, its raw value against its line ("0.60 · line 0.68"), the numbers the open file's column gives
      const name = c.closest.short || c.closest.name, what = c.closest.checkShort, num = pc(c.closest.used);
      const raw = rawSaid(c.closest.check, c.closest.numbers, ctx.App.fmt);
      const sep = '  ', sepW = widthOf(sep, '400 12px ' + fonts.sans);
      const nameW = widthOf(name, '600 12px ' + fonts.sans), whatW = widthOf(what + ' ', '400 12px ' + fonts.sans) + widthOf(num, '500 12px ' + fonts.mono);
      const rawW = raw ? widthOf(raw, '500 11px ' + fonts.label) + 2 : 0;
      const g = s('g', { class: X + '-closest' });
      const boxes = [];                                                  // where words stand, so no two touch
      if (F.label === 3) {
        // two lines at most (rulings-5, 23): its name, and under it the room it used ("61%"); its check and its raw
        // value against its line are in the open day, in the file's column, and in the mark's hover card
        const numW = widthOf(num, '500 12px ' + fonts.mono);
        const tw = Math.max(nameW, numW);
        // the block starts at the mark and reads to the right, where no file stands (none used more of its room)
        const left = Math.max(0, Math.min(W - tw, top.x - 6));
        g.appendChild(s('text', { x: left.toFixed(1), y: LINE[0], class: X + '-name' }, [name]));
        g.appendChild(s('text', { x: left.toFixed(1), y: LINE[1], class: X + '-what' }, [s('tspan', { class: X + '-num ' + X + '-val' }, [num])]));
        boxes.push({ a: left, z: left + tw, rows: [0, 1] });
      } else {
        // one line: the raw value after the room where the lane is wide enough for it
        const rawIn = !!raw && nameW + whatW + rawW + sepW * 2 <= W;
        const tw = nameW + sepW + whatW + (rawIn ? sepW + rawW : 0);
        const left = Math.max(0, Math.min(W - tw, top.x - tw / 2));
        g.appendChild(s('text', { x: left.toFixed(1), y: 13, class: X + '-name' }, [name, s('tspan', { class: X + '-what' }, [sep + what + ' ']), s('tspan', { class: X + '-num ' + X + '-val' }, [num]),
          rawIn ? s('tspan', { class: X + '-raw' }, [sep + raw]) : null]));
        boxes.push({ a: left, z: left + tw, rows: [0] });
      }
      svg.appendChild(g);
      const lead = cy - r - 4;
      if (lead > labTop - 1) svg.appendChild(s('line', { x1: top.x.toFixed(1), x2: top.x.toFixed(1), y1: labTop - 1, y2: lead.toFixed(1), class: X + '-lead' }));
      // the next two closest named too (ruling 16: the lane with its three closest named), in ink, each on the first
      // row of words where it fits beside what is there, by a leader to its mark; a row is taken only where no leader
      // from a row above crosses it. One that fits nowhere is left to its hover card
      const rows = F.label === 3 ? [0, 1, 2] : [0];
      const leads = [];
      pl.placed.filter((p) => p !== top).sort((a, b) => b.f.used - a.f.used).slice(0, 2).forEach((p) => {
        const nm = p.f.short || p.f.name, w = widthOf(nm, '500 12px ' + fonts.sans);
        for (const k of rows) {
          let a = Math.max(0, Math.min(W - w, p.x - w / 2));
          const on = boxes.filter((b) => b.rows.indexOf(k) >= 0).sort((b1, b2) => b2.a - b1.a);
          on.forEach((b) => { if (a < b.z + 10 && a + w > b.a - 10) a = b.a - 10 - w; });
          if (a < 0 || on.some((b) => a < b.z + 10 && a + w > b.a - 10)) continue;
          if (leads.some((l) => l.k < k && l.x > a - 4 && l.x < a + w + 4)) continue;
          const lx = Math.max(a + 3, Math.min(a + w - 3, p.x));
          boxes.push({ a, z: a + w, rows: [k] });
          leads.push({ k, x: lx });
          svg.appendChild(s('text', { x: a.toFixed(1), y: LINE[k], class: X + '-name2' }, [nm]));
          const y0 = LINE[k] + 4, y1 = yOf(p.k) - r - 2;
          if (y1 > y0 + 2) svg.appendChild(s('line', { x1: lx.toFixed(1), y1: y0, x2: p.x.toFixed(1), y2: y1.toFixed(1), class: X + '-lead ' + X + '-lead2' }));
          break;
        }
      });
    }
    return { svg, H, r, at: pl.placed.map((p) => ({ f: p.f, x: p.x, y: yOf(p.k) })).concat(none.map((f, i) => ({ f, x: 9, y: axis - 2 - r - i * (r * 2 + 2) }))) };
  }

  // ------------------------------------------------------------------------------------- a file, a press away ----
  /** A file's last 28 days of rows, small: the band each day was judged by, the rows a line, the day ringed in ink. */
  function spark(f, rows, w, H) {
    const list = ((f && f.past && f.past.list) || []).filter((x) => known(x.rows));
    if (list.length < 3 || !known(rows)) return null;
    const band = f.usual || null;
    const vals = list.map((x) => x.rows).concat(list.flatMap((x) => x.judged || x.usual || [])).concat(band || []).concat([rows]);
    let lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    // the band never more than half the plot (overview-4, "As built"): the range reaches past it either side
    const pd = Math.max(hi - lo, 2) * .25; lo -= pd; hi += pd;
    const T = 5, B = 5, R = 7;
    const y = (v) => H - B - (v - lo) / (hi - lo) * (H - T - B);
    const n = list.length, step = (w - 4 - R) / (n + 1), x = (i) => 2 + (i + .5) * step;
    const svg = s('svg', { width: w, height: H, viewBox: `0 0 ${w} ${H}`, class: X + '-spark', 'aria-hidden': 'true' });
    // the band as it stood each day, one step a day
    let path = '';
    const segs = list.map((dd, i) => ({ b: dd.judged || dd.usual, a: x(i) - step / 2, z: x(i) + step / 2 })).concat(band ? [{ b: band, a: x(n) - step / 2, z: x(n) + step / 2 }] : []);
    segs.forEach((g) => { if (g.b) path += `M${g.a.toFixed(1)} ${y(g.b[1]).toFixed(1)}H${g.z.toFixed(1)}V${Math.max(y(g.b[0]), y(g.b[1]) + 1.5).toFixed(1)}H${g.a.toFixed(1)}Z`; });
    if (path) svg.appendChild(s('path', { d: path, class: X + '-band' }));
    svg.appendChild(s('path', { d: list.map((dd, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(dd.rows).toFixed(1)).join('') + `L${x(n).toFixed(1)} ${y(rows).toFixed(1)}`, class: X + '-line' }));
    svg.appendChild(s('circle', { cx: x(n).toFixed(1), cy: y(rows).toFixed(1), r: 5, class: X + '-ring' }));
    svg.appendChild(s('circle', { cx: x(n).toFixed(1), cy: y(rows).toFixed(1), r: 2.5, class: X + '-dot ' + X + '-dot-top' }));
    return svg;
  }

  /** The inside of a file's hover card: its name, its 28 days, its rows against its usual, and each check's room. */
  function cardOf(ctx, c, f) {
    const { h, State, App } = ctx;
    const fmt = App.fmt;
    let full = null;
    try { full = State.file(f.id, c.d); } catch (e) { full = null; }
    const sp = spark(full, f.rows, 248, 54);
    const checks = (f.checks || []).slice(0, 4).map((k) => h('span.' + X + '-hc-row', null,
      h('span.' + X + '-hc-k', null, k.short),
      h('span.' + X + '-hc-bar', { 'aria-hidden': 'true' }, h('i', { style: { width: Math.max(2, Math.min(100, k.used * 100)) + '%' } })),
      h('span.' + X + '-hc-v.num', null, pc(k.used))));
    return h('div.' + X + '-hc', null,
      h('div.' + X + '-hc-head', null, h('b', null, f.short || f.name), f.flowName ? h('span', null, f.flowName) : null),
      sp,
      h('div.' + X + '-hc-rows', null, h('span', null, 'Rows'), h('b.num', null, fmt.n(f.rows)), f.usual ? h('span', null, 'usual') : null, f.usual ? h('span.num', null, fmt.range(f.usual[0], f.usual[1])) : null,
        sp && full && full.past ? h('span.' + X + '-hc-days', null, h('span.num', null, String(full.past.n || full.past.list.length)), ' days') : null),
      known(f.used) ? h('div.' + X + '-hc-checks', null, checks) : h('div.' + X + '-hc-none', null, ctx.Kit.icon('s-notjudged', { size: 12 }), h('span', null, 'Not measured')));
  }

  /** What a screen reader hears of a file's mark, and its title: the sentence the picture leaves off the screen. */
  function saidOf(f, fmt) {
    if (!known(f.used)) return `${f.name}: ${fmt.n(f.rows)} rows. ${f.why || 'Not measured.'} Open the file.`;
    const k = f.checks && f.checks[0];
    const raw = k ? rawSaid(k.check, k.numbers, fmt) : null;
    return `${f.name}: ${fmt.n(f.rows)} rows` + (f.usual ? `, usually ${fmt.range(f.usual[0], f.usual[1])}` : '') +
      (k ? `. Closest to speaking: ${k.short.toLowerCase()}, ${pc(k.used)} of the room toward where it would speak` + (raw ? ` (${raw})` : '') : '') + '. Open the file.';
  }

  /** Buttons a keyboard can walk: one Tab stop, the arrow keys (by `keys`), Home and End move inside. */
  function walkable(box, keys) {
    box.addEventListener('keydown', (e) => {
      const all = Array.prototype.slice.call(box.querySelectorAll('[data-walk]'));
      const i = all.indexOf(doc.activeElement);
      if (i < 0) return;
      let j = -1;
      if (keys.next.indexOf(e.key) >= 0) j = Math.min(all.length - 1, i + 1);
      else if (keys.back.indexOf(e.key) >= 0) j = Math.max(0, i - 1);
      else if (e.key === 'Home') j = 0;
      else if (e.key === 'End') j = all.length - 1;
      if (j < 0) return;
      e.preventDefault();
      all.forEach((b, k) => b.setAttribute('tabindex', k === j ? '0' : '-1'));
      all[j].focus();
    });
  }

  // ---------------------------------------------------------------------------------- what ran, when, coming ----
  /** Each check by name, over the day's files: how many as usual and how many with nothing to judge. */
  function checksOf(State, c, kind) {
    const by = {};
    c.files.forEach((f) => (State.tests(f.id, c.d) || []).forEach((t) => {
      if (t.kind !== kind || t.state === 'off') return;
      const x = by[t.id] || (by[t.id] = { id: t.id, short: t.short || t.id, ok: 0, nj: 0, other: 0 });
      if (t.state === 'passed') x.ok += 1; else if (t.state === 'notJudged') x.nj += 1; else x.other += 1;
    }));
    return Object.keys(by).map((k) => by[k]);
  }

  function facts(ctx, c, compact) {
    const { h, Kit, State, App } = ctx;
    const fmt = App.fmt;
    const box = h('div.' + X + '-facts');
    const group = (kind, label) => {
      const k = c.checks[kind];
      if (!k || !(k.ran + k.notJudged)) return null;
      const said = `${label}: ${fmt.n(k.asUsual)} of ${fmt.n(k.ran)} checks as usual` + (k.notJudged ? `, ${fmt.n(k.notJudged)} not judged (nothing to judge)` : '') + '. List them.';
      const b = h('button.' + X + '-fact.' + X + '-checks', { type: 'button', 'data-act': 'calm-checks', 'data-kind': kind, 'aria-label': said, title: said, 'aria-haspopup': 'dialog' },
        h('span.' + X + '-fact-n', null,
          k.ran ? [Kit.icon('check', { size: 14, cls: X + '-ok' }), h('b.num', null, fmt.n(k.asUsual))] : null,
          k.notJudged ? [Kit.icon('s-notjudged', { size: 14, cls: X + '-nj' }), h('span.num', null, fmt.n(k.notJudged))] : null),
        h('span.' + X + '-fact-l', null, label));
      b.addEventListener('click', () => Kit.popover(b, () => {
        const list = checksOf(State, c, kind);
        return h('ul.' + X + '-list', { 'aria-label': label },
          list.map((x) => h('li', null, h('span', null, x.short),
            h('span.' + X + '-list-n', null,
              x.ok ? [Kit.icon('check', { size: 12, cls: X + '-ok' }), h('span.num', null, String(x.ok))] : null,
              x.nj ? [Kit.icon('s-notjudged', { size: 12, cls: X + '-nj' }), h('span.num', null, String(x.nj))] : null))),
          k.notJudged ? h('li.' + X + '-list-key', null, Kit.icon('s-notjudged', { size: 12, cls: X + '-nj' }), h('span', null, 'Not judged')) : null);
      }, { title: label, width: 232 }));
      return b;
    };
    App.add(box, [group('written', 'Written rules'), group('learned', 'Learned tests')]);
    // when: the day's mark on a short line against the usual time's tick; the time itself is the day's time line's
    const w = c.wentOut;
    if (!compact && w && w.usual && known(w.against)) {
      const late = w.against, word = late === 0 ? 'On time' : (late > 0 ? '+' : '−') + fmt.spanShort(Math.abs(late));
      const span = Math.max(30, Math.abs(late) * 2), Wd = 52, mid = Wd / 2, at = mid + Math.max(-1, Math.min(1, late / span)) * (mid - 6);
      const svg = s('svg', { width: Wd, height: 14, viewBox: `0 0 ${Wd} 14`, class: X + '-when', 'aria-hidden': 'true' }, [
        s('line', { x1: 2, x2: Wd - 2, y1: 7, y2: 7, class: X + '-axis' }),
        s('line', { x1: mid, x2: mid, y1: 2, y2: 12, class: X + '-tick' }),
        s('circle', { cx: at, cy: 7, r: 3.5, class: X + '-dot ' + X + '-dot-top' })]);
      const said = `Went out at ${w.time}; it usually goes out at ${w.usual.time} (${w.usual.days} of ${w.usual.of} days that went out on their own)` + (late ? `, ${fmt.spanShort(Math.abs(late))} ${late > 0 ? 'later' : 'earlier'}.` : '.');
      App.add(box, h('span.' + X + '-fact.' + X + '-when-f', { role: 'img', 'aria-label': said, title: said },
        h('span.' + X + '-fact-n', null, svg, w.time ? h('span.num', null, w.time) : null), h('span.' + X + '-fact-l', null, word)));
    }
    // coming: a flag a thing the record names, in date order; nothing where it names nothing
    const co = c.coming || {}, flags = [];
    (co.today || []).forEach((x) => flags.push({ icon: 'flag', when: 'From today', what: 'Rule change', said: 'From today: ' + x.said }));
    (co.going || []).forEach((x) => flags.push({ icon: 'calendar', when: 'Today', what: (x.short || x.name || 'Event').split(' ').slice(0, 3).join(' '), said: 'Going on: ' + (x.name || x.label || '') }));
    (co.changes || []).filter((x) => known(x.inDays) && x.inDays <= 14).forEach((x) => flags.push({ icon: 'flag', when: x.fromLabel || fmt.day(x.from), what: 'Rule change', said: (x.fromLabel || '') + ': ' + x.said, at: x.inDays }));
    // an event's two or three words are State's (State.events' short), found by its id
    let known_ = [];
    try { known_ = State.events() || []; } catch (e) { known_ = []; }
    const shortEv = (x) => { const e = known_.find((k) => k.id === x.id); const w = (x.short || (e && e.short) || x.name || 'Event').split(/\s+/); return w.slice(0, 3).join(' '); };
    (co.events || []).filter((x) => known(x.inDays) && x.inDays <= 14).forEach((x) => flags.push({ icon: 'calendar', when: fmt.day(x.from), what: shortEv(x), said: x.label || x.name, at: x.inDays }));
    if (co.named && known(co.named.inDays) && co.named.inDays <= 7) flags.push({ icon: 'calendar', when: co.named.label, what: co.named.name, said: co.named.label + ': ' + co.named.name, at: co.named.inDays });
    flags.sort((a, b) => (a.at || 0) - (b.at || 0)).slice(0, compact ? 1 : 2).forEach((x) => App.add(box,
      h('span.' + X + '-fact.' + X + '-flag', { role: 'img', 'aria-label': x.said, title: x.said },
        h('span.' + X + '-fact-n', null, Kit.icon(x.icon, { size: 14, cls: X + '-fl' }), h('span.num', null, x.when)),
        h('span.' + X + '-fact-l', null, x.what.split(' ').slice(0, 3).join(' ')))));
    return box.childNodes.length ? box : null;
  }

  // ------------------------------------------------------------------------------------------ the ranked list ----
  /**
   * The files ranked, the closest first, across the column (the expanded day's one picture). The bars stand on one
   * scale toward one line drawn once down all the rows (.cm-rline, named "speaks" in the scale's head). A bar is the
   * look's data ink, stronger the more of its room the file used against the most any file used (--cm-u), so the
   * closest rows draw the eye before the rest; a file whose room rounds to 0% draws no bar, only its track. The columns
   * are fixed widths measured from the words once (the names, the closest call's raw value), so nothing is laid out by
   * the part's own width and nothing is measured again.
   */
  function ranked(ctx, c, onFile, fonts) {
    const { h, Kit, App } = ctx;
    const fmt = App.fmt;
    const list = c.files.slice().sort((a, b) => (known(b.used) ? b.used : -1) - (known(a.used) ? a.used : -1));
    const cl = c.closest || null;
    const raw = cl ? rawSaid(cl.check, cl.numbers, fmt) : null;
    // the most room any file used: a bar's strength is its room against it, so the ramp spans the list
    const most = Math.max(.01, Math.max.apply(null, list.map((f) => (known(f.used) ? f.used : 0))));
    // the name column as wide as the longest name at the list's largest size, the number column as wide as the closest
    // call's raw value (the label face at 11 px) or a percentage at the largest size
    const nameW = Math.ceil(Math.max.apply(null, list.map((f) => widthOf(f.short || f.name, '600 15px ' + fonts.sans)))) + 4;
    const valW = Math.ceil(Math.max(raw ? widthOf(raw, '500 11px ' + fonts.label) : 0, widthOf('100%', '600 17px ' + fonts.mono), widthOf('ROOM USED', '500 11px ' + fonts.label) + 8)) + 4;
    const head = h('div.' + X + '-rhead', { 'aria-hidden': 'true' },
      h('span.' + X + '-rh-n'),
      h('span.' + X + '-rh-bar', null, h('span', null, 'usual'), h('span.' + X + '-rh-line', null, 'speaks')),
      h('span.' + X + '-rh-v', null, 'room used'));
    // the Tab stop on the file open beside the list (ctx.openFile, views/home.js), else on the first row
    const stop = list.some((f) => f.id === ctx.openFile) ? ctx.openFile : list[0].id;
    const rows = list.map((f) => {
      const top = !!cl && f.id === cl.file;
      const b = h('button.' + X + '-row', { type: 'button', 'data-act': 'calm-file', 'data-file': f.id, 'data-walk': '', tabindex: f.id === stop ? '0' : '-1', 'aria-label': saidOf(f, fmt), 'data-top': top ? '' : null },
        h('span.' + X + '-row-n', null, h('span.' + X + '-row-name', null, f.short || f.name), top && cl.checkShort ? h('span.' + X + '-row-k', null, cl.checkShort) : null),
        known(f.used) ? h('span.' + X + '-row-bar', { 'aria-hidden': 'true' }, Math.round(f.used * 100) > 0 ? h('i', { style: { width: Math.min(100, f.used * 100) + '%', '--cm-u': Math.min(1, f.used / most).toFixed(2) } }) : null)
          : h('span.' + X + '-row-bar.' + X + '-row-none', { 'aria-hidden': 'true' }, Kit.icon('s-notjudged', { size: 14, cls: X + '-nj' })),
        h('span.' + X + '-row-v', null, h('span.' + X + '-row-pc.num', null, known(f.used) ? pc(f.used) : DASH), top && raw ? h('span.' + X + '-raw', null, raw) : null));
      b.addEventListener('click', () => onFile(f));
      return b;
    });
    const body = h('div.' + X + '-rbody', null, h('i.' + X + '-rline', { 'aria-hidden': 'true' }), rows);
    const box = h('div.' + X + '-rank', { role: 'group', 'aria-label': 'The files, the closest to speaking first', style: { '--cm-nw': nameW + 'px', '--cm-vw': valW + 'px' } }, head, body);
    walkable(box, { next: ['ArrowDown', 'ArrowRight'], back: ['ArrowUp', 'ArrowLeft'] });
    return box;
  }

  // ---------------------------------------------------------------------------------------------- the part ----
  P.extra = function (ctx) {
    if (!ctx || ctx.cause) return null;
    const { h, State, Kit, App } = ctx;
    if (!State || typeof State.calm !== 'function' || !App || !App.fmt) return null;
    let c = null;
    try { c = State.calm(ctx.date); } catch (e) { c = null; }
    if (!c || !c.files || !c.files.length) return null;
    const fmt = App.fmt;
    const open = (f) => App.openPanel({ kind: 'file', id: f.id, date: c.d });
    const inside = c.files.filter((f) => known(f.used) && f.used < 1).length, measured = c.files.filter((f) => known(f.used)).length;
    const none = c.files.length - measured;
    const listForm = !!ctx.expanded;

    const el = h('div.' + X, { 'data-form': listForm ? 'list' : 'full', 'data-x': listForm ? '' : null });
    const said = `${inside} of ${measured} files inside the line where a check would speak` + (none ? `; ${none} not measured` : '') +
      (c.closest ? `. Closest: ${c.closest.name}, ${c.closest.checkShort.toLowerCase()}, ${pc(c.closest.used)} of the room` + (rawSaid(c.closest.check, c.closest.numbers, fmt) ? ` (${rawSaid(c.closest.check, c.closest.numbers, fmt)})` : '') + '.' : '.');
    const head = h('h3.ov-sec-h.' + X + '-h', null, h('span', null, 'How close'),
      h('span.' + X + '-count', { title: said }, Kit.icon('check', { size: 12, cls: X + '-ok' }), h('span.num', null, inside + ' of ' + measured), h('span', null, 'inside'),
        none ? [Kit.icon('s-notjudged', { size: 12, cls: X + '-nj' }), h('span.num', null, String(none))] : null));
    // the hover card of a file, from its mark or its row
    Kit.hovercard(el, (card, anchor) => {
      const f = c.files.find((x) => x.id === anchor.getAttribute('data-file'));
      return f ? cardOf(ctx, c, f) : null;
    }, { within: '[data-act="calm-file"]', width: 272, class: X + '-card' });
    const fonts = { sans: 'Geist, sans-serif', mono: '"Geist Mono", monospace', label: labelFace() };

    // ---- the expanded day: the ranked list alone across the column, then the counts
    if (listForm) {
      const box = ranked(ctx, c, open, fonts);
      const fb = facts(ctx, c, false);
      App.add(el, [head, box, fb]);
      // once in the page, and again when the faces have loaded: the number column as wide as its widest words really
      // are (a text's own width: it never follows the part's width, so this cannot swing)
      const fit = () => {
        if (!el.isConnected) return;
        const widest = (sel) => Math.max.apply(null, [0].concat(Array.prototype.map.call(box.querySelectorAll(sel), (e) => e.scrollWidth || 0)));
        const w = widest('.cm-raw, .cm-row-pc, .cm-rh-v'), wn = widest('.cm-row-pc, .cm-rh-v');
        const now = parseFloat(box.style.getPropertyValue('--cm-vw')) || 0, nowN = parseFloat(box.style.getPropertyValue('--cm-vwn')) || 0;
        if (w && Math.ceil(w) + 2 > now) box.style.setProperty('--cm-vw', Math.ceil(w) + 2 + 'px');
        // (a narrow column: the number column as wide as the percentages and its head; the raw value goes under the bar)
        if (wn && Math.ceil(wn) + 2 > nowN) box.style.setProperty('--cm-vwn', Math.ceil(wn) + 2 + 'px');
      };
      root.requestAnimationFrame(fit);
      if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(() => root.requestAnimationFrame(fit));
      return el;
    }

    // ---- beside the month: the lane, then the counts
    const body = h('div.' + X + '-body');
    const laneBox = h('div.' + X + '-lane', { role: 'group', 'aria-label': said });
    const hits = h('div.' + X + '-hits');
    App.add(laneBox, [hits]);
    const main = h('div.' + X + '-main', null, laneBox);
    App.add(body, [main]);
    App.add(el, [head, body]);
    walkable(hits, { next: ['ArrowRight', 'ArrowUp'], back: ['ArrowLeft', 'ArrowDown'] });

    let form = 'full', drawnW = 0, drawnForm = '', factsBox = null, factsForm = '';
    function paint() {
      const W = Math.round(laneBox.clientWidth);
      if (!W) return;
      if (W === drawnW && form === drawnForm) return;
      drawnW = W; drawnForm = form;
      fonts.sans = faceOf(el); fonts.mono = faceOf(head.querySelector('.num') || el);
      const L = lane(ctx, c, W, form, fonts);
      laneBox.style.height = L.H + 'px';
      const focused = doc.activeElement && hits.contains(doc.activeElement) ? doc.activeElement.getAttribute('data-file') : null;
      // the file open beside it (views/home.js sets aria-current on its mark) stays marked when the lane is drawn anew
      const cur = el.querySelector('[data-act="calm-file"][aria-current="true"]');
      const current = cur ? cur.getAttribute('data-file') : null;
      const order = L.at.slice().sort((a, b) => a.x - b.x || b.y - a.y);
      const hit = Math.max(16, L.r * 2 + 6);
      hits.replaceChildren.apply(hits, order.map((p) => {
        const isTop = c.closest && p.f.id === c.closest.file;
        const b = h('button.' + X + '-mk', { type: 'button', 'data-act': 'calm-file', 'data-file': p.f.id, 'data-walk': '', tabindex: (focused ? focused === p.f.id : isTop) ? '0' : '-1',
          'aria-label': saidOf(p.f, fmt), 'data-top': isTop ? '' : null, 'data-none': known(p.f.used) ? null : '', 'aria-current': current === p.f.id ? 'true' : null,
          style: { left: (p.x - hit / 2).toFixed(1) + 'px', top: (p.y - hit / 2).toFixed(1) + 'px', width: hit + 'px', height: hit + 'px' } });
        b.addEventListener('click', () => open(p.f));
        return b;
      }));
      if (!hits.querySelector('[tabindex="0"]') && hits.firstChild) hits.firstChild.setAttribute('tabindex', '0');
      laneBox.replaceChildren(L.svg, hits);
      if (focused) { const b = hits.querySelector(`[data-file="${focused}"]`); if (b) b.focus({ preventScroll: true }); }
    }
    function layout() {
      // the facts, by form (compact: one line, no time; tight: none)
      if (factsForm !== form) {
        factsForm = form;
        if (factsBox && factsBox.parentNode) factsBox.remove();
        factsBox = form === 'tight' ? false : facts(ctx, c, form === 'compact') || false;
        if (factsBox) main.appendChild(factsBox);
      }
      el.setAttribute('data-form', form);
      paint();
    }
    if (root.ResizeObserver) new root.ResizeObserver(() => paint()).observe(laneBox);
    root.requestAnimationFrame(layout);
    // the forms follow the section's and the panel's data-fit (views/home.js fitPanel), drawn again when they change
    let watched = false, waitFrames = 0;
    const watch = function () {
      if (watched) return;
      const sec = el.isConnected ? el.closest('[data-part]') : null;
      if (!sec) { if (waitFrames++ < 60) root.requestAnimationFrame(watch); return; }
      watched = true;
      const pn = sec.closest('.ov-panel');
      const again = () => {
        const next = pn && pn.getAttribute('data-fit') === 'tight' ? 'tight' : sec.getAttribute('data-fit') === 'compact' ? 'compact' : 'full';
        if (next === form) return;
        form = next; layout();
      };
      if (root.MutationObserver) {
        new root.MutationObserver(again).observe(sec, { attributes: true, attributeFilter: ['data-fit'] });
        if (pn) new root.MutationObserver(again).observe(pn, { attributes: true, attributeFilter: ['data-fit'] });
      }
      again();
    };
    root.requestAnimationFrame(watch);
    // the lane keeps its full height from the start, so the panel is fitted to what will be drawn
    laneBox.style.height = FORM.full.H + 'px';
    factsBox = facts(ctx, c, false) || false;
    factsForm = 'full';
    if (factsBox) main.appendChild(factsBox);
    return el;
  };
})(typeof window !== 'undefined' ? window : globalThis);
