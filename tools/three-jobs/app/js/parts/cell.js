// The day cell: a thumbnail of the day's finding. A day that needed a look shows, in its cell, a small picture of what
// was found, drawn from State.cell(d).lead (whose it is, which check, which kind of picture, its numbers), the same
// facts the Why section and the hover card read, so the three never disagree. Three kinds of picture:
//   a value off its band   amount: the file's last days as a straight line between their real counts, each day's
//                          judged range a soft step of the band; the day's point off it, ringed (an empty file in its
//                          own lane under a dotted break). apart: the hundred marks, the day's count in its tone (the
//                          first fifty, a coin's, a dimmer step), the rest outlines, on whole pixels.
//   a share off its range  share: the value that moved on ONE lane from 0 to 100% for every cell of the month, its usual
//                          range the soft band, the day ringed at its true place (a miss under the ring's radius: the
//                          band's edge a tick taller than the ring, the ring open round the day's dot, never on it). A part that surged or vanished, and a reconciliation (as
//                          many rows as keys), as counts: the usual a soft bar, the day's rows a bar, the gap outlined.
//   a shape                pair: the two columns' values as a small grid, the cell never seen lit. whole: the earlier
//                          days' scores as a quiet histogram, the usual (up to the record's cut) the soft band.
//   any other written rule: a pictogram of that kind of rule, one family, in the same box and stroke.
// "This day" is one mark on every picture: a RING holding the state's glyph (the pause where it waits now, a triangle
// where it was unusual, the ticked box where it was decided (a plain tick at one times density, where a box in a ring
// reads as a "no entry" sign), a plain box where it was kept back). The pictures of a day
// that only went out unusual are drawn quiet (only their mark is strong), so at a squint today comes first, then the
// held days, then the unusual ones.
// Under the picture: the lead's short name and "+N" for the other files off that day. One rule a week row: every raised
// cell of the row shows its name under its picture, else every one on the numeral's row, else none; a cell that drops
// its name drops its "+N" with it (no orphan count). The foot: a dim tick where the day went out (the key's WENT OUT);
// where it went out later, the decision's glyph, a bar of how late the day's own data reached readers (one scale for the
// month), its hours as a number ("47 h"), and how many outputs it held back (an hourglass and a number). As the cell
// narrows the glyph goes first, then the bar, then the hours; the held count is never clipped.
// Also here: cellsFoot, the key at the calendar's foot (one real day drawn larger, its parts named USUAL, FOUND,
// LATE BY, HELD BACK; then every small sign the grid draws at that width (no other), on one line, dropped from the right where it does not fit),
// and card, the inside of a day's hover card (the same thumbnail larger, the short name and the one number in plain
// form). Every number from State; nothing typed in, no raw score anywhere.
(function (root) {
  'use strict';
  const doc = root.document;
  const P = root.OverviewParts = root.OverviewParts || {};
  const NS = 'http://www.w3.org/2000/svg';
  const X = 'ct';
  const known = (x) => x !== null && x !== undefined && !Number.isNaN(x);
  const INSET = 9;                                   // where a right-hand mark's centre sits, from the picture's right edge
  const keyFits = new Set();                         // the keys on the page, fitted again after the cells are

  // ------------------------------------------------------------------------------------------------ helpers ----
  function s(tag, attrs, kids) {
    const el = doc.createElementNS(NS, tag);
    if (attrs) Object.keys(attrs).forEach((k) => { if (attrs[k] !== null && attrs[k] !== undefined) el.setAttribute(k, attrs[k]); });
    (kids || []).forEach((k) => { if (k === null || k === undefined) return; el.appendChild(typeof k === 'string' ? doc.createTextNode(k) : k); });
    return el;
  }
  const r1 = (v) => Math.round(v * 10) / 10;

  /** "This day": a ring holding the state's glyph. tone: bad (waits now: the ring round a solid disc with the pause cut
   *  out of it, the largest mark), warn (unusual: the solid small triangle, where no "!" can be drawn), ink (decided,
   *  kept back too: the ticked box). */
  function dayMark(x, y, tone, big, kept) {
    const g = s('g', { class: X + '-mark' });
    if (tone === 'bad') {
      const R = big ? 10 : 8.7, D = R - 2.6;
      g.appendChild(s('circle', { cx: r1(x), cy: r1(y), r: R, class: X + '-ring ' + X + '-ring-bad' }));
      g.appendChild(s('circle', { cx: r1(x), cy: r1(y), r: r1(D), class: X + '-disc' }));
      const bw = D * .3, bh = D * 1.05;
      g.appendChild(s('rect', { x: r1(x - bw * 1.55), y: r1(y - bh / 2), width: r1(bw), height: r1(bh), rx: .5, class: X + '-cut-out' }));
      g.appendChild(s('rect', { x: r1(x + bw * .55), y: r1(y - bh / 2), width: r1(bw), height: r1(bh), rx: .5, class: X + '-cut-out' }));
      return g;
    }
    const r = big ? 4.2 : 3.2;
    g.appendChild(s('circle', { cx: r1(x), cy: r1(y), r: r1(r + 2.6), class: X + '-ring' }));
    if (tone === 'warn') { g.appendChild(s('path', { d: `M${r1(x)} ${r1(y - r * 1.2)}L${r1(x + r * 1.15)} ${r1(y + r * .85)}L${r1(x - r * 1.15)} ${r1(y + r * .85)}Z`, class: X + '-m' })); return g; }
    // the ticked box, as the calendar's corner draws it, on every decided day whatever was decided (ruling 13: how it
    // was decided is the small glyph in the cell's foot); at one times density a plain tick, about 7 px wide, since a
    // box inside the ring reads as a "no entry" sign there (ruling 10 of the third look)
    if ((root.devicePixelRatio || 1) < 1.5) {
      const t = r * 1.38;
      g.appendChild(s('path', { d: `M${r1(x - t * .75)} ${r1(y + t * .02)}L${r1(x - t * .22)} ${r1(y + t * .58)}L${r1(x + t * .8)} ${r1(y - t * .55)}`, class: X + '-box ' + X + '-tickm' }));
      return g;
    }
    const a = r * 1.05;
    g.appendChild(s('rect', { x: r1(x - a), y: r1(y - a), width: r1(a * 2), height: r1(a * 2), rx: .8, class: X + '-box' }));
    g.appendChild(s('path', { d: `M${r1(x - a * .55)} ${r1(y + a * .05)}L${r1(x - a * .12)} ${r1(y + a * .5)}L${r1(x + a * .6)} ${r1(y - a * .45)}`, class: X + '-box' }));
    return g;
  }
  const markHalf = (tone, big) => (tone === 'bad' ? (big ? 10 : 8.7) : (big ? 6.8 : 5.8));

  // ------------------------------------------------------------------------------------------- the finding ----
  // From State.cell(d).lead first; where it gives no numbers to draw, from the file's own record, as Why chooses.
  const RULE_OF = { columns: 'schema', schema: 'schema', fresh: 'fresh', blanks: 'blanks', values: 'values', rules: 'rules', scope: 'scope', needs: 'needs', due: 'due', reconciled: 'reconcile', reconcile: 'reconcile', amount: 'amount' };
  const INSTRUMENT = { amount: 'amount', scope: 'amount', shares: 'share', values: 'share', pairs: 'pair', classifier: 'apart', forest: 'whole' };

  function learnedNumbers(State, about, d, id) {
    let list = null;
    try { list = about.kind === 'file' ? (State.file(about.id, d) || {}).learned : State.learned ? State.learned(about.id, d) : null; } catch (e) { list = null; }
    if (!list && State.learned) { try { list = State.learned(about.id, d); } catch (e) { list = null; } }
    const t = (list || []).find((x) => x.id === id);
    return t && t.numbers ? t.numbers : null;
  }
  function amountOfFile(file) {
    const past = file.past || {};
    const list = (past.list || []).filter((x) => known(x.rows));
    if (list.length < 3 || !known(file.rows)) return null;
    return { list: list.map((x) => ({ rows: x.rows, judged: x.judged || null })), rows: file.rows, judged: file.usual || past.judged || null };
  }
  function pairOfFile(file, nb) {
    if (!file || !nb) return null;
    const cols = nb.columns || [];
    const valuesOf = (c) => { const col = (file.values || []).find((v) => v.column === c); return col ? col.values.map((v) => ({ value: v.value, label: v.label })) : null; };
    const rowsV = valuesOf(cols[0]), colsV = valuesOf(cols[1]);
    if (!rowsV || !colsV) return null;
    const cells = {};
    (nb.cells || []).forEach((c) => { cells[c[0] + '\u0000' + c[1]] = true; });
    return { rows: rowsV, cols: colsV, cells, lead: nb };
  }

  /** What a lead's numbers draw: { kind, model } or null. */
  function fromLead(State, lead, d) {
    const n = lead.numbers || {}, pic = lead.picture;
    let file = null;
    try { file = lead.about.kind === 'file' ? State.file(lead.about.id, d) : null; } catch (e) { file = null; }
    if (pic === 'amount') {
      if (n.days && n.days.length >= 3 && known(n.rows)) return { kind: 'amount', model: { list: n.days.filter((x) => known(x.rows)).map((x) => ({ rows: x.rows, judged: x.range || null })), rows: n.rows, judged: n.range || null } };
      const m = file && amountOfFile(file);
      return m ? { kind: 'amount', model: m } : null;
    }
    // a part that surged or vanished: its rows against the usual count, as two bars (its usual share is one point)
    if (pic === 'share' && n.did && known(n.with) && known(n.usualWith) && Math.max(n.with, n.usualWith) > 0) {
      return { kind: 'count', model: { now: n.with, usual: n.usualWith, did: n.did, value: n.value, label: n.label, share: n.share, usualShare: n.usual ? n.usual[0] : null } };
    }
    if (pic === 'share' && known(n.share) && n.usual) return { kind: 'share', model: { value: n.value, label: n.label, title: n.title, share: n.share, usual: n.usual } };
    if (pic === 'pair') { const m = pairOfFile(file, n); return m ? { kind: 'pair', model: m } : null; }
    if (pic === 'apart' && known(n.auc)) return { kind: 'apart', model: n };
    if (pic === 'whole' && known(n.score)) {
      const more = learnedNumbers(State, lead.about, d, 'forest') || {};
      return { kind: 'whole', model: Object.assign({}, n, { scores: more.scores || null, cut: known(n.cut) ? n.cut : n.highest,
        days: known(n.days) ? n.days : more.days, higher: known(n.higher) ? n.higher : more.higher }) };
    }
    if (pic === 'reconciled' && known(n.rows) && known(n.keys) && n.keys > 0) return { kind: 'count', model: { now: n.rows, usual: n.keys, keys: true } };
    return { kind: 'rule', model: { rule: RULE_OF[pic] || RULE_OF[lead.check && lead.check.id] || 'rules' } };
  }

  /** Where State gives no lead: the day's cause, its file's record, the first check that spoke and has a picture. */
  function derive(State, day) {
    const c = day.cause;
    if (!c) return null;
    let file = null, checks = [];
    try { file = c.file ? State.file(c.file, day.d) : null; } catch (e) { file = null; }
    try { checks = (file ? State.tests(c.id, day.d) : State.learned ? State.learned(c.id, day.d) : null) || []; } catch (e) { checks = []; }
    const spoke = checks.filter((t) => t.state === 'held' || t.state === 'unusual');
    for (const t of spoke) {
      const kind = INSTRUMENT[t.id];
      if (kind === 'amount' && file) { const m = amountOfFile(file); if (m) return { kind, model: m }; }
      const nb = learnedNumbers(State, { kind: file ? 'file' : 'step', id: c.file || c.id }, day.d, t.id) || t.numbers;
      if (kind === 'apart' && nb && known(nb.auc)) return { kind, model: nb };
      if (kind === 'whole' && nb && known(nb.score)) return { kind, model: nb };
    }
    const t = spoke.find((x) => x.kind === 'written') || spoke[0];
    return { kind: 'rule', model: { rule: RULE_OF[t && t.id] || 'rules' } };
  }

  const memo = new Map();
  /** What a day's cell draws: { kind, model, name, full, about, level, check } or null. */
  function thumbOf(State, day, cell) {
    let key;
    try { key = day.d + '|' + day.outcome + '|' + day.how + '|' + State.today().now; } catch (e) { key = null; }
    if (key && memo.has(key)) return memo.get(key);
    if (cell === undefined) { try { cell = State.cell(day.d); } catch (e) { cell = null; } }
    const lead = cell && cell.lead;
    let out = null;
    try { out = lead ? fromLead(State, lead, day.d) : null; } catch (e) { out = null; }
    if (!out) { try { out = derive(State, day); } catch (e) { out = null; } }
    if (out) {
      const about = lead ? lead.about : day.cause ? { kind: day.cause.kind, id: day.cause.id, name: day.cause.name, short: day.cause.short } : { name: '' };
      out.about = about; out.name = about.short || about.name; out.full = about.name;
      out.level = lead ? lead.level : null; out.check = lead ? lead.check : null; out.said = lead ? (lead.human || lead.said) : (day.cause && day.cause.human);
      out.kept = day.outcome === 'kept';
    }
    if (key) memo.set(key, out);
    return out;
  }

  // ----------------------------------------------------------------------------------------- the drawings ----
  // Each draws into w x h pixels and returns { g, at: { band, mark } }: where its usual band and its day's mark stand
  // across, for the key's labels. One stroke weight; the day's mark right-aligned where the picture is a series.

  function drawAmount(m, w, h, tone, big, kept) {
    const g = s('g');
    const n = w >= 56 || big ? m.list.length : Math.min(m.list.length, 14);
    const list = m.list.slice(-n);
    const vals = [];
    list.forEach((x) => { vals.push(x.rows); if (x.judged) vals.push(x.judged[0], x.judged[1]); });
    if (m.judged) vals.push(m.judged[0], m.judged[1]);
    let lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    const span0 = Math.max(hi - lo, 1);
    lo -= span0 * .25; hi += span0 * .25;                       // a little air round the usual
    const below = m.rows < lo, above = m.rows > hi;
    const half = markHalf(tone, big);
    const lane = Math.max(half * 2 + 1, Math.min(18, h * .3));  // the far lane, beyond a dotted break
    const gap = 5;
    let top = 2, bot = h - 2;
    if (below) bot = h - lane - gap; if (above) top = lane + gap;
    if (!below && !above) { lo = Math.min(lo, m.rows); hi = Math.max(hi, m.rows); }
    const dx = w - INSET - (tone === 'bad' ? 1 : 0);
    const x0 = 1, x1 = dx - half - 5;
    const step = (x1 - x0) / Math.max(1, list.length - 1);
    const X1 = (i) => x0 + i * step;
    const Y = (v) => bot - (v - lo) / (hi - lo || 1) * (bot - top);
    // the range each day was judged by, as it was: a soft step a day, never evened or smoothed
    if (list.filter((x) => x.judged).length >= 2) {
      const up = [], dn = [];
      list.forEach((x, i) => {
        const j = x.judged || [x.rows, x.rows];
        const a = Math.max(x0, X1(i) - step / 2), b = Math.min(x1, X1(i) + step / 2);
        up.push([a, Y(j[1])], [b, Y(j[1])]); dn.push([a, Y(j[0])], [b, Y(j[0])]);
      });
      const pts = up.concat(dn.reverse());
      g.appendChild(s('path', { d: 'M' + pts.map((p) => r1(p[0]) + ' ' + r1(p[1])).join('L') + 'Z', class: X + '-band' }));
    }
    // the days' real counts, straight from one to the next
    g.appendChild(s('path', { d: 'M' + list.map((x, i) => r1(X1(i)) + ' ' + r1(Y(x.rows))).join('L'), class: X + '-line' }));
    let dy;
    if (below) {
      dy = h - lane / 2;
      g.appendChild(s('line', { x1: 0, x2: w, y1: r1(h - lane - gap / 2), y2: r1(h - lane - gap / 2), class: X + '-gapline' }));
      g.appendChild(s('line', { x1: 0, x2: r1(dx), y1: r1(dy), y2: r1(dy), class: X + '-floor' }));
    } else if (above) {
      dy = lane / 2;
      g.appendChild(s('line', { x1: 0, x2: w, y1: r1(lane + gap / 2), y2: r1(lane + gap / 2), class: X + '-gapline' }));
    } else {
      dy = Y(m.rows);
      if (m.judged) {
        const ya = Math.max(top, Y(m.judged[1])), yb = Math.min(bot, Y(m.judged[0]));
        g.appendChild(s('rect', { x: r1(dx - 4), y: r1(ya), width: 8, height: r1(Math.max(2, yb - ya)), class: X + '-band' }));
      }
    }
    const last = list[list.length - 1];
    g.appendChild(s('line', { x1: r1(X1(list.length - 1)), y1: r1(Y(last.rows)), x2: r1(dx), y2: r1(dy), class: X + '-jump ' + X + '-t-' + tone }));
    g.appendChild(dayMark(dx, dy, tone, big, kept));
    return { g, at: { band: x1 * .45, mark: dx } };
  }

  /** A share on the month's one lane: 0% at the left, 100% at the right, in every cell alike. */
  function drawShare(m, w, h, tone, big, kept) {
    const g = s('g');
    const half = markHalf(tone, big);
    const L = half + 1, R = w - half - 1;
    const cy = r1(h / 2);
    const x = (v) => L + Math.max(0, Math.min(1, v)) * (R - L);
    let a = x(m.usual[0]), b = x(m.usual[1]);
    if (b - a < 2) { const c = (a + b) / 2; a = c - 1; b = c + 1; }
    const dx = x(m.share);
    // the usual band is the lane's height, taller than the ring, so it shows above and below the day's mark even where
    // the mark stands on it (ruling 15: always visible, at least 2 px wide)
    const bh = Math.min(h - 2, big ? half * 2 + 8 : Math.max(half * 2 + 4, Math.min(h * .6, half * 2 + 8)));
    g.appendChild(s('line', { x1: r1(L), x2: r1(R), y1: cy, y2: cy, class: X + '-track' }));
    [0, .5, 1].forEach((v) => g.appendChild(s('line', { x1: r1(x(v)), x2: r1(x(v)), y1: r1(cy - 3), y2: r1(cy + 3), class: X + '-track' })));
    g.appendChild(s('rect', { x: r1(a), y: r1(cy - bh / 2), width: r1(b - a), height: r1(bh), rx: 1, class: X + '-band ' + X + '-band-strong ' + X + '-band-lane' }));
    const edge = dx < a ? a : b;
    const outside = m.share < m.usual[0] || m.share > m.usual[1];
    // a miss under the ring's radius (ruling 11 of the third look): the band's near edge a tick taller than the ring, the
    // ring open (no glyph in it) round the day's own dot, and the dot never on the tick (3 px clear at least)
    if (outside && Math.abs(dx - edge) <= half + 1) {
      const side = dx < edge ? -1 : 1;
      const at = Math.abs(dx - edge) < 3.5 ? edge + side * 3.5 : dx;
      g.appendChild(s('line', { x1: r1(edge), x2: r1(edge), y1: r1(cy - half - 3), y2: r1(cy + half + 3), class: X + '-edge' }));
      const mk = s('g', { class: X + '-mark' });
      mk.appendChild(s('circle', { cx: r1(at), cy, r: r1(half - .5), class: X + '-ring' + (tone === 'bad' ? ' ' + X + '-ring-bad' : '') }));
      mk.appendChild(s('circle', { cx: r1(at), cy, r: 1.6, class: X + '-m' + (tone === 'bad' ? ' ' + X + '-disc' : '') }));
      g.appendChild(mk);
      return { g, at: { band: (a + b) / 2, mark: at } };
    }
    if (Math.abs(dx - edge) > half + 1) g.appendChild(s('line', { x1: r1(edge), x2: r1(dx + (dx < edge ? half : -half)), y1: cy, y2: cy, class: X + '-jump ' + X + '-t-' + tone }));
    g.appendChild(dayMark(dx, cy, tone, big, kept));
    return { g, at: { band: (a + b) / 2, mark: dx } };
  }

  /** Counts: the usual a soft bar, the day's rows a bar on the same scale, the gap between them outlined. A part that
   *  surged runs past its usual; one that vanished stops short of it; a reconciliation has more rows than keys. */
  function drawCount(m, w, h, tone, big, kept) {
    const g = s('g');
    const half = markHalf(tone, big);
    const dx = w - half - 1;
    const top = Math.max(m.now, m.usual, 1);
    const x = (v) => 1 + v / top * (dx - 1);
    const lh = big ? 10 : Math.max(5, Math.min(8, h * .22));
    const y1 = r1(h * .3), y2 = r1(h * .7);
    const xu = x(m.usual), xn = x(m.now);
    g.appendChild(s('rect', { x: 1, y: r1(y1 - lh / 2), width: r1(Math.max(2, xu - 1)), height: lh, rx: 1, class: X + '-band ' + X + '-band-strong' }));
    g.appendChild(s('line', { x1: r1(xu), x2: r1(xu), y1: r1(y1 - lh / 2 - 2), y2: r1(y2 + lh / 2 + 2), class: X + '-cut' }));
    g.appendChild(s('rect', { x: 1, y: r1(y2 - lh / 2), width: r1(Math.max(2, Math.min(xn, xu) - 1)), height: lh, rx: 1, class: X + '-pile' }));
    const ga = Math.min(xn, xu), gb = Math.max(xn, xu);
    if (gb - ga >= 2) g.appendChild(s('rect', { x: r1(ga), y: r1(y2 - lh / 2), width: r1(gb - ga), height: lh, rx: 1, class: X + '-pile ' + X + '-pile-over ' + X + '-t-' + tone }));
    g.appendChild(dayMark(Math.min(dx, Math.max(half, xn)), y2, tone, big, kept));
    return { g, at: { band: xu / 2, mark: xn } };
  }

  function drawPair(m, w, h, tone, big) {
    const g = s('g');
    const cols = m.cols.slice(0, 5), rows = m.rows.slice(0, 4);
    const size = Math.max(4, Math.min((w - 2) / cols.length, (h - 2) / rows.length, big ? 22 : 12));
    const gx = (w - size * cols.length) / 2, gy = (h - size * rows.length) / 2;
    let hit = null;
    rows.forEach((r, i) => cols.forEach((c, j) => {
      const f = m.cells[r.value + '\u0000' + c.value];
      const x0 = gx + j * size, y0 = gy + i * size;
      g.appendChild(s('rect', { x: r1(x0 + 1), y: r1(y0 + 1), width: r1(size - 2), height: r1(size - 2), rx: 1.5, class: X + '-cell' + (f ? ' ' + X + '-cell-hit ' + X + '-t-' + tone : '') }));
      if (f) { g.appendChild(s('rect', { x: r1(x0 - 1.5), y: r1(y0 - 1.5), width: r1(size + 3), height: r1(size + 3), rx: 3, class: X + '-ring ' + X + '-t-' + tone })); hit = x0 + size / 2; }
    }));
    return { g, at: { band: gx + size, mark: hit || w / 2 } };
  }

  /** Rows told apart: the hundred marks the panel draws, small (one grammar; ruling 1 of the third look): every mark up
   *  to the day's count in the day's tone, the first fifty (a coin's) a dimmer step of it, the rest at full strength, the
   *  marks past it outlines. Filled a row at a time from the bottom, ten by ten where the cell is tall enough, else twenty
   *  by five; on whole pixels (a mark and a 1 px gap a step), so nothing smears at the smallest tile. */
  function drawApart(nb, w, h, tone) {
    const g = s('g');
    const k = Math.round(Math.max(0, Math.min(1, nb.auc)) * 100);
    const fit = (c, r) => Math.floor(Math.min(h / r, w / c));
    // whichever of the two shapes gives the larger mark
    let cols = 10, rows = 10, cl = fit(10, 10);
    if (fit(20, 5) > cl) { cols = 20; rows = 5; cl = fit(20, 5); }
    cl = Math.max(2, Math.min(cl, 11));
    const sz = cl - 1;
    const y0 = Math.floor(h - rows * cl + 1);
    const line = sz >= 3;                              // an outline needs 3 px; under it the empty mark is a faint fill
    for (let i = 0; i < 100; i++) {
      const n = i + 1, px = (i % cols) * cl, py = y0 + (rows - 1 - Math.floor(i / cols)) * cl;
      const cls = n <= 50 && n <= k ? X + '-sq-coin' : n <= k ? X + '-sq-on' : line ? X + '-sq-empty' : X + '-sq-empty ' + X + '-sq-faint';
      const o = cls.indexOf('-sq-empty') > 0 && line ? .5 : 0;
      g.appendChild(s('rect', { x: px + o, y: py + o, width: sz - o * 2, height: sz - o * 2, rx: cl >= 6 ? .8 : 0, class: X + '-sq ' + cls }));
    }
    return { g, at: { band: cols * cl * .25, mark: ((k - 1) % cols + .5) * cl } };
  }

  function drawWhole(nb, w, h, tone, big, kept) {
    const g = s('g');
    const half = markHalf(tone, big);
    const scores = (nb.scores || []).filter(known);
    const dx = w - half - 1;
    if (!scores.length) {
      // only the day's score and the line it had to pass are kept: the usual up to the cut, the day at its place
      const cy = h / 2, lo = Math.min(nb.cut, nb.score) - .05, hi = Math.max(nb.cut, nb.score);
      const x = (v) => half + (v - lo) / (hi - lo || 1) * (dx - half);
      g.appendChild(s('line', { x1: 0, x2: w, y1: cy, y2: cy, class: X + '-track' }));
      g.appendChild(s('rect', { x: 0, y: r1(cy - 4), width: r1(x(nb.cut)), height: 8, rx: 1, class: X + '-band ' + X + '-band-strong' }));
      g.appendChild(dayMark(x(nb.score), cy, tone, big, kept));
      return { g, at: { band: x(nb.cut) / 2, mark: x(nb.score) } };
    }
    const vals = scores.concat([nb.score, nb.cut].filter(known));
    let lo = Math.min.apply(null, vals);
    const hi = Math.max.apply(null, vals);
    lo -= (hi - lo) * .04 || .02;
    const x = (v) => 1 + (v - lo) / (hi - lo || 1) * (dx - 1);
    const base = h - 1, topY = Math.max(2, h * .34);
    if (known(nb.cut)) g.appendChild(s('rect', { x: 0, y: r1(topY), width: r1(x(nb.cut)), height: r1(base - topY), class: X + '-band' }));
    const bins = {};
    scores.forEach((v) => { const k = Math.round(v * 100); bins[k] = (bins[k] || 0) + 1; });
    const maxB = Math.max.apply(null, Object.values(bins).concat([1]));
    const bw = Math.max(1.2, x(.01) - x(0) - .8);
    const markY = base - half - 1;
    Object.keys(bins).forEach((k) => { const hh = Math.max(1.2, bins[k] / maxB * (base - topY)); g.appendChild(s('rect', { x: r1(x(k / 100) - bw / 2), y: r1(base - hh), width: r1(bw), height: r1(hh), rx: .5, class: X + '-bar' })); });
    g.appendChild(s('line', { x1: 0, x2: w, y1: base, y2: base, class: X + '-axis' }));
    g.appendChild(dayMark(x(nb.score), markY, tone, big, kept));
    return { g, at: { band: x(lo + (hi - lo) * .3), mark: x(nb.score) } };
  }

  // The written rules' pictograms: one family, drawn on a 24 grid in the pictures' own stroke, none an icon of the set.
  const RULE_ART = {
    schema: '<rect x="3" y="9" width="18" height="11" rx="2"/><path d="M9 9v11M15 9v11"/><rect x="9" y="3" width="6" height="5" rx="1" class="ct-hot"/>',
    fresh: '<path d="M6 21h6M5 3h8l4 4v5"/><path d="M5 3v18"/><circle cx="17" cy="17" r="4.5" class="ct-hot"/><path d="M17 15v2.2l1.4 1" class="ct-hot"/>',
    blanks: '<rect x="3" y="4" width="7" height="7" rx="1.5"/><rect x="14" y="4" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5" stroke-dasharray="2 2" class="ct-hot"/>',
    rules: '<rect x="3" y="4" width="18" height="4" rx="1"/><rect x="3" y="16" width="18" height="4" rx="1"/><rect x="3" y="10" width="18" height="4" rx="1" class="ct-hot"/><path d="M7 15l10-6" class="ct-hot"/>',
    scope: '<circle cx="10" cy="12" r="7"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="13" r="1"/><circle cx="8.5" cy="14.5" r="1"/><circle cx="20" cy="6" r="1.8" class="ct-hot"/>',
    needs: '<path d="M10 7H7a5 5 0 0 0 0 10h3"/><path d="M14 7h3a5 5 0 0 1 0 10h-3"/><path d="M12 4v3M12 17v3" class="ct-hot"/>',
    due: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M14 13l4 4M18 13l-4 4" class="ct-hot"/>',
    reconcile: '<rect x="3" y="10" width="6" height="11" rx="1"/><rect x="15" y="4" width="6" height="17" rx="1" class="ct-hot"/><path d="M10.5 13h3M10.5 16h3"/>',
    values: '<path d="M3 12V4h8l9 9-7 7z"/><circle cx="7.5" cy="8" r="1.3"/><path d="M19 3v5M16.5 5.5h5" class="ct-hot"/>',
    amount: '<path d="M4 20V10M9 20V9M14 20V10"/><path d="M19 20v-2" class="ct-hot"/><path d="M3 21h18"/>',
  };
  function drawRule(m, w, h, tone, big) {
    // in the same box as the series: never taller than they are, the stroke the same at any size
    const size = Math.max(14, Math.min(big ? 40 : 26, h - 2, w - 4));
    const tx = r1((w - size) / 2), ty = r1(h - size - 1);
    const g = s('g', { class: X + '-rule ' + X + '-t-' + tone, transform: `translate(${tx} ${ty}) scale(${r1(size / 24 * 100) / 100})` });
    g.innerHTML = (RULE_ART[m.rule] || RULE_ART.rules).replace(/\/>/g, ' vector-effect="non-scaling-stroke"/>');
    return { g, at: { band: tx + size * .3, mark: tx + size * .7 } };
  }

  const DRAW = { amount: drawAmount, share: drawShare, count: drawCount, pair: drawPair, apart: drawApart, whole: drawWhole, rule: drawRule };

  /** The whole-day test's rank among the days before, from the record's own counts and precision. */
  function rankOf(m) {
    const days = known(m.days) ? m.days : null;
    const higher = known(m.higher) ? m.higher : null;
    const tie = known(m.highest) && Math.round(m.score * 100) <= Math.round(m.highest * 100);
    if (higher === 0 && !tie && days) return 'past all ' + days;
    if (higher === 0 || tie) return 'ties the highest';
    if (days && known(higher)) return 'higher than ' + (days - higher) + ' of ' + days;
    return null;
  }
  /** The accessible name: what the picture shows, in words (the sentences that are not on the screen). */
  function nameOf(t, App) {
    const F = App.fmt, m = t.model, who = t.full || t.name;
    if (t.kind === 'amount') return `${who}: ${F.n(m.rows)} rows, judged against ${m.judged ? F.n(m.judged[0]) + ' to ' + F.n(m.judged[1]) : 'the days before'}; the last ${m.list.length} days drawn.`;
    if (t.kind === 'share') return `${who}: ${m.label || m.value} ${F.pct(m.share)}, usually ${F.pctRange(m.usual[0], m.usual[1])}, on a lane from 0 to 100%.`;
    if (t.kind === 'count' && m.keys) return `${who}: ${F.n(m.now)} rows for ${F.n(m.usual)} keys; one row a key is the rule.`;
    if (t.kind === 'count') return `${who}: ${F.n(m.now)} rows with ${m.label || m.value}, usually ${F.n(m.usual)}.`;
    if (t.kind === 'pair') return `${who}: two values seen together that ${m.lead && m.lead.neverIn ? 'were never seen together before' : 'are rarely seen together'}.`;
    if (t.kind === 'apart') return `${who}: a learned test told the day's rows from earlier days' ${Math.round(m.auc * 100)} times in 100; a coin, 50.`;
    if (t.kind === 'whole') { const r = rankOf(m); return `${who}: the day as a whole looks unlike the days before${r ? ' (' + r + ')' : ''}.`; }
    return `${who}: a written rule held (${(t.check && (t.check.plain || t.check.id)) || t.model.rule}).`;
  }
  /** Its number, for the hover card: the one figure that matters in plain form, and what it was set against. */
  function numberOf(t, App) {
    const F = App.fmt, m = t.model;
    if (t.kind === 'amount') return [F.n(m.rows) + ' rows', m.judged ? 'usual ' + F.range(m.judged[0], m.judged[1]) : null];
    if (t.kind === 'share') return [F.pct(m.share), 'usual ' + F.pctRange(m.usual[0], m.usual[1])];
    if (t.kind === 'count' && m.keys) return [F.n(m.now) + ' rows', F.n(m.usual) + ' keys'];
    if (t.kind === 'count') return [F.n(m.now) + ' rows', 'usual ' + F.n(m.usual)];
    if (t.kind === 'pair') return [m.lead && known(m.lead.rows) ? F.n(m.lead.rows) + ' rows' : null, m.lead && m.lead.neverIn ? 'never seen' : null];
    // the told-apart score as Why and the file's column say it (rulings-3 4 and 11: "71 · line 70"), no "chance"
    // (the line is the score less what it passed it by: State.tests' numbers carry `over`, a lead's may not)
    if (t.kind === 'apart') return [String(Math.round(m.auc * 100)), known(m.over) ? 'line ' + Math.round((m.auc - m.over) * 100) : 'told apart'];
    if (t.kind === 'whole') return [rankOf(m), null];
    return [t.check && t.check.plain ? t.check.plain : null, null];
  }

  /** A thumbnail that draws itself at the size it is given, and again when that size changes. */
  function thumbEl(h, t, tone, App, opt) {
    opt = opt || {};
    const el = h('span.' + X + '-pic' + (opt.big ? '.' + X + '-pic-big' : ''), { role: 'img', 'aria-label': nameOf(t, App), 'data-kind': t.kind, 'data-tone': tone });
    let w0 = 0, h0 = 0;
    const draw = () => {
      const w = Math.floor(el.clientWidth), hh = Math.floor(el.clientHeight);
      if (!w || !hh || (w === w0 && hh === h0)) return;
      w0 = w; h0 = hh;
      if (w < 26 || hh < 12) { el.replaceChildren(); el.setAttribute('data-empty', ''); return; }
      el.removeAttribute('data-empty');
      const svg = s('svg', { width: w, height: hh, viewBox: `0 0 ${w} ${hh}`, class: X + '-svg ' + X + '-t-' + tone, 'aria-hidden': 'true', focusable: 'false' });
      let out = null;
      try { out = DRAW[t.kind](t.model, w, hh, tone, !!opt.big, !!t.kept); svg.appendChild(out.g); } catch (e) { if (root.console) root.console.warn('cell', e); }
      el.replaceChildren(svg);
      if (opt.onDraw && out) opt.onDraw(out.at, w);
    };
    if (root.ResizeObserver) new root.ResizeObserver(draw).observe(el);
    root.requestAnimationFrame(draw);
    return el;
  }

  // -------------------------------------------------------------------------------------- the month's scale ----
  const DAY = 1440;                                  // the bars' scale is never shorter than a day: three hours a stub
  const lateMemo = new Map();
  function minutesBetween(a, b) { return (new Date(b).getTime() - new Date(a).getTime()) / 60000; }
  /** How late the day's own data reached readers, in minutes: State's full wait where it gives one (wentOut.lateMinutes),
   *  else the decision's own (decided.afterMinutes, the day's own version once it went out), else when anything went. */
  function lateOf(cell) {
    if (!cell) return null;
    const w = cell.wentOut, dd = cell.decided;
    if (w && known(w.lateMinutes)) return w.lateMinutes;
    if (dd && dd.out !== false && known(dd.afterMinutes)) return dd.afterMinutes;
    return w && known(w.afterMinutes) ? w.afterMinutes : null;
  }
  function lateScale(State, month) {
    let key; try { key = month.month + '|' + State.today().now; } catch (e) { key = month.month; }
    if (lateMemo.has(key)) return lateMemo.get(key);
    let max = DAY;
    (month.days || []).forEach((d) => {
      let c = null; try { c = State.cell(d.d); } catch (e) { c = null; }
      const m = lateOf(c);
      if (known(m)) max = Math.max(max, m);
      if (d.outcome === 'waiting' && d.since) { try { max = Math.max(max, minutesBetween(d.since, State.now())); } catch (e) { /* no clock */ } }
    });
    lateMemo.set(key, max);
    return max;
  }

  // The decision's glyph before the bar: kept, filled, sent again, as is, a new level (the page's own where it has one).
  function howGlyph(Kit, how, sent) {
    const k = howKey(how, sent);
    let g = null;
    if (k === 'fill') g = Kit.icon('s-filled', { size: 12, cls: X + '-how' });
    else if (k === 'kept') g = Kit.icon('s-kept', { size: 12, cls: X + '-how' });
    else if (k === 'sent') g = Kit.icon('rotate-cw', { size: 12, cls: X + '-how' });
    else if (k === 'restated') g = Kit.icon('refresh-cw', { size: 12, cls: X + '-how' });
    else {
      g = s('svg', { width: 12, height: 12, viewBox: '0 0 24 24', class: 'ico ' + X + '-how', 'aria-hidden': 'true', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      // as is: straight through a gate; a new level: a step up that stays
      g.innerHTML = k === 'accepted' ? '<path d="M3 17h7V8h11"/>' : k === 'asis' ? '<path d="M3 12h18M8 6v12"/><path d="m16 8 4 4-4 4"/>' : '<rect x="4" y="4" width="16" height="16" rx="3"/>';
    }
    g.setAttribute('data-how', k);
    return g;
  }
  const HOW_WORD = { asis: 'published as is', fill: 'filled', complete: 'part only', accepted: 'a new level accepted', corrected: 'corrected', kept: 'kept back', restated: 'restated' };
  const howKey = (how, sent) => (how === 'fill' || how === 'complete' ? 'fill' : how === 'corrected' && sent ? 'sent' : how);

  // ----------------------------------------------------------------------------------------------- the cell ----
  const TONE = (day) => (day.outcome === 'waiting' || day.tone === 'bad' ? 'bad' : day.outcome === 'unusual' ? 'warn' : 'ink');
  const LOOKED = { waiting: 1, kept: 1, decided: 1, unusual: 1 };
  const cellOf = (State, d) => { try { return State.cell ? State.cell(d) : null; } catch (e) { return null; } };
  const OFF = (t) => t && t.state && ['fine', 'toCome', 'notArrived', 'notBuilt'].indexOf(t.state) < 0;

  /** What a day's foot says, as facts: how late (minutes, and whether it still waits), what it held back. */
  function footFacts(State, day, cell) {
    const now = day.outcome === 'waiting' && !!day.since;
    let mins = lateOf(cell);
    if (now) { try { mins = minutesBetween(day.since, State.now()); } catch (e) { mins = 0; } }
    const hb = cell && cell.heldBack;
    const held = hb && hb.state && hb.n > 0 ? hb.n : 0;
    // own: the day's own rows reached readers (false where it was filled and its own rows never went out: the bar is
    // then an outline, ruling 15)
    const own = !(cell && cell.wentOut && cell.wentOut.lateOwn === false);
    return { now, mins, late: now || (mins && mins > 0), held, own, how: day.outcome === 'kept' ? 'kept' : day.how, sent: !!(cell && cell.sentAgain > 0), went: !!(cell && cell.wentOut) };
  }
  const hoursOf = (App, mins) => (App.fmt.spanShort ? App.fmt.spanShort(mins) : Math.round(mins / 60) + ' h');

  /** How late, as a bar on the month's scale (today: in rose, ending in an open arrowhead), with the words on demand. */
  function lateBar(h, App, f, max) {
    const share = max > 0 ? Math.max(0, Math.min(1, f.mins / max)) : 0;
    const span = App.fmt.span ? App.fmt.span(f.mins) : Math.round(f.mins) + ' min';
    const what = f.now ? `Waiting ${span} so far` : !f.own ? `Filled ${span} after its files came; its own rows never reached readers` : `Its own data reached readers ${span} after its files came` + (f.how ? ', ' + (f.how === 'corrected' && f.sent ? 'sent again' : HOW_WORD[f.how] || f.how) : '');
    return h('span.' + X + '-late' + (f.now ? '.' + X + '-late-now' : !f.own ? '.' + X + '-late-hollow' : ''), { role: 'img', 'aria-label': what + '; the whole width is the month’s latest, or a day', style: { '--ct-late': share.toFixed(4) } },
      h('i.' + X + '-late-bar'));
  }
  function lateNum(h, App, f) {
    return h('span.' + X + '-hrs.num' + (f.now ? '.' + X + '-hrs-now' : ''), { 'aria-hidden': 'true' }, hoursOf(App, f.mins));
  }
  /** What a held day held back: an hourglass and how many outputs, never clipped. */
  function heldMark(h, Kit, App, n, now) {
    return h('span.' + X + '-held.num' + (now ? '.' + X + '-held-now' : ''), { role: 'img', 'aria-label': `${n} output${n === 1 ? '' : 's'} ${now ? 'wait' : 'held back'}` },
      Kit.icon('hourglass', { size: 12 }), h('span.' + X + '-held-n', { 'aria-hidden': 'true' }, App.fmt.n(n)));
  }

  /** How many other files were off that day beside the lead's (each counted once). The cell and the card say the same. */
  function othersOf(cell, ticks, t, day) {
    const leadFile = t && t.about && t.about.kind === 'file' ? 1 : 0;
    if (cell && cell.off && cell.off.files && known(cell.off.files.n)) return Math.max(0, cell.off.files.n - leadFile);
    return new Set((ticks || []).filter(OFF).map((x) => x.id).filter((id) => !(t.about && id === t.about.id) && !(day.cause && (id === day.cause.file || id === day.cause.id)))).size;
  }

  /** The corner's glyph: the page's own, but the ticked box on a day kept back too (decided, whatever was decided). */
  function cornerOf(Kit, day, pieces) {
    if (day.outcome !== 'kept' || !pieces.glyph) return pieces.glyph;
    const g = Kit.icon('s-decided', { size: 14, cls: 'ov-glyph' });
    g.setAttribute('data-tone', 'ink');
    return g;
  }

  P.cell = function (ctx) {
    const { h, day, pieces, State, Kit, App } = ctx;
    if (ctx.small) return [pieces.top, cornerOf(Kit, day, pieces)];
    const ticks = ctx.ticks || [];
    if (!ticks.length && !day.isToday) return [pieces.top, cornerOf(Kit, day, pieces)];          // a day to come: its numeral alone
    const cell = cellOf(State, day.d);
    const tone = TONE(day);
    const body = h('span.' + X + '-body', { 'data-tone': tone });

    let t = null;
    if (LOOKED[day.outcome]) t = thumbOf(State, day, cell);
    if (t) {
      body.append(thumbEl(h, t, tone, App));
      // the name, whole; the other files off that day as +N, always at the right end of the name's line (ruling 22)
      const others = othersOf(cell, ticks, t, day);
      const name = h('span.' + X + '-name', { 'aria-hidden': 'true' }, t.name);
      const more = others ? h('span.' + X + '-more.num', { 'aria-hidden': 'true' }, '+' + App.fmt.n(others)) : null;
      body.append(h('span.' + X + '-lab', null, name, more));
      // where the week row is too short for a name under the picture, the short name stands on the numeral's row
      // instead, after the day's number (and its flag), before the corner's glyph; shown only where it fits (rows())
      if (pieces.top) { const tn = h('span.' + X + '-topname', { 'aria-hidden': 'true' }, t.name); tn.hidden = true; pieces.top.append(tn); }
    } else if (day.outcome === 'unjudged') {
      body.append(h('span.' + X + '-pic.' + X + '-unjudged', { role: 'img', 'aria-label': 'Not judged: nothing yet to judge the day against' }, Kit.icon('s-notjudged', { size: 16 })));
    }

    const foot = h('span.' + X + '-foot');
    const f = footFacts(State, day, cell);
    let bar = null;
    if (f.late) {
      if (f.how && !f.now) foot.append(howGlyph(Kit, f.how, f.sent));
      foot.append(lateNum(h, App, f));
      if (f.held) foot.append(heldMark(h, Kit, App, f.held, f.now));
      foot.setAttribute('data-late', '');
      // how late, as a bar the cell's whole width under the foot: it never takes a number's room
      bar = lateBar(h, App, f, lateScale(State, ctx.month));
    } else if (f.how && (day.outcome === 'decided' || day.outcome === 'kept')) {
      // decided and nothing went late (kept back, say): how it was decided is still the foot's glyph (ruling 13)
      foot.append(howGlyph(Kit, f.how, f.sent));
      if (f.held) foot.append(heldMark(h, Kit, App, f.held, false));
    } else if (f.went) {
      foot.append(Kit.icon('check', { size: 12, cls: X + '-tick' }));
    }
    if (foot.childNodes.length) body.append(foot);
    if (bar) body.append(bar);
    fit(body);
    // decided is the ticked box in the corner on every decided day, whatever was decided (ruling 13): a day kept back
    // too; how it was decided is the foot's glyph
    const corner = cornerOf(Kit, day, pieces);
    // today on a quiet morning still says it is today
    return [pieces.top, corner, !t && day.isToday ? pieces.today : null, body];
  };

  // --------------------------------------------------------------------------------------------- the fitting ----
  /** The foot gives way in order: the decision's glyph, then the hours, then the hourglass; the held count never (the
   *  bar has a row of its own, the cell's width, so it never takes a number's room). The name
   *  is shown whole on one line or two (broken at the spaces) where the picture keeps its room; whether it can is
   *  noted, and the week row decides (every raised cell of a row names its file, or none does). */
  const PIC_MIN = 20;
  function fitFoot(foot) {
    if (!foot) return;
    const steps = ['.' + X + '-how', '.' + X + '-hrs', '.' + X + '-held .ico'];
    steps.forEach((sel) => foot.querySelectorAll(sel).forEach((el) => { el.removeAttribute('data-gone'); }));
    const over = () => foot.scrollWidth > foot.clientWidth + 1;
    for (const sel of steps) {
      if (!over()) break;
      foot.querySelectorAll(sel).forEach((el) => { el.setAttribute('data-gone', ''); });
    }
  }
  function canName(body) {
    const lab = body.querySelector('.' + X + '-lab');
    if (!lab) return null;
    const name = lab.querySelector('.' + X + '-name'), pic = body.querySelector('.' + X + '-pic');
    lab.hidden = false; name.hidden = false; lab.removeAttribute('data-two'); lab.removeAttribute('data-only');
    const fits = () => lab.scrollWidth <= lab.clientWidth + 1 && name.scrollWidth <= name.clientWidth + 1 && name.scrollHeight <= name.clientHeight + 2;
    const room = () => !pic || pic.clientHeight >= PIC_MIN;
    if (fits() && room()) return true;
    if (pic && pic.clientHeight >= PIC_MIN + 16) {
      lab.setAttribute('data-two', '');
      if (fits() && room()) return true;
      lab.removeAttribute('data-two');
    }
    return false;
  }
  function nameless(body) {
    const lab = body.querySelector('.' + X + '-lab');
    if (!lab) return;
    // a cell that drops its file's name drops its "+N" with it (ruling 12 of the third look): the hover card says both
    lab.removeAttribute('data-two'); lab.removeAttribute('data-only');
    lab.hidden = true;
  }
  /** The short name on the numeral's row: after the number and its flag, before the corner's glyph, at 12 px, never
   *  touching either (2 px clear at least). True where it is shown. */
  function topName(body, on) {
    const day = body.closest('.ov-day'), tn = day && day.querySelector('.' + X + '-topname');
    if (!tn) return false;
    tn.hidden = true;
    if (!on || !body.clientWidth) return false;
    tn.hidden = false;
    const g = day.querySelector(':scope > .ov-glyph');
    const r = tn.getBoundingClientRect(), right = g ? g.getBoundingClientRect().left - 2 : day.getBoundingClientRect().right - 6;
    const ok = tn.scrollWidth <= tn.clientWidth + 1 && r.right <= right + .5 && r.width > 0;
    if (!ok) tn.hidden = true;
    return ok;
  }
  let rowPass = 0;
  function rows() {
    rowPass = 0;
    const groups = new Map();
    doc.querySelectorAll('.' + X + '-body').forEach((b) => {
      const day = b.closest('[data-row]'), grid = day && day.parentNode;
      if (!day || !b.querySelector('.' + X + '-lab')) return;
      const k = grid; if (!groups.has(k)) groups.set(k, new Map());
      const g = groups.get(k), r = day.getAttribute('data-row');
      if (!g.has(r)) g.set(r, []);
      g.get(r).push(b);
    });
    // one rule a week row: every raised cell names its file under its picture, or none does; then the names go to the
    // numeral's row, each where it fits there (a name is dropped only where it fits nowhere)
    groups.forEach((g) => g.forEach((list) => {
      list.forEach((b) => topName(b, false));
      const ok = list.map((b) => canName(b));
      // on the numeral's row, too, one rule a row: every cell shows its (short) name there, or none does
      if (ok.some((x) => x === false)) {
        list.forEach(nameless);
        const top = list.map((b) => topName(b, true));
        if (top.some((x) => !x)) list.forEach((b) => topName(b, false));
      }
      list.forEach((b) => fitFoot(b.querySelector('.' + X + '-foot')));
    }));
    keyFits.forEach((f) => f());
  }
  const soon = () => { if (!rowPass) rowPass = root.requestAnimationFrame(rows); };
  function fit(body) {
    if (root.ResizeObserver) {
      let w0 = -1, h0 = -1;
      const ro = new root.ResizeObserver(() => {
        if (!body.isConnected) return;
        if (body.clientWidth === w0 && body.clientHeight === h0) return;
        w0 = body.clientWidth; h0 = body.clientHeight;
        soon();
      });
      root.requestAnimationFrame(() => { ro.observe(body); soon(); });
    } else root.requestAnimationFrame(soon);
  }

  // ------------------------------------------------------------------------------------------------ the key ----
  // The month's key (ruling 14), at the calendar's foot on one line: the month's most telling held day drawn larger (the
  // decided day whose own data reached readers latest; it does not follow the selected day and stays when a decision is
  // made), its parts named in a word or two each; then an entry for every glyph the grid draws; then "All marks", which
  // opens the whole key. Where the line has no room, the specimen tightens, then an entry goes (the "how" glyphs, the
  // rarest first, then the flag) and the grid stops drawing that glyph at that width (data-ct-drop on .ov-slot).
  function sign(Kit, id) {
    if (id === 'unusual') return Kit.icon('s-unusual', { size: 12, cls: X + '-key-g ' + X + '-key-warn' });
    if (id === 'decided') return Kit.icon('s-decided', { size: 12, cls: X + '-key-g' });
    if (id === 'waits') return Kit.icon('s-paused', { size: 12, cls: X + '-key-g ' + X + '-key-bad' });
    if (id === 'flag') return Kit.icon('flag', { size: 12, cls: X + '-key-g' });
    if (id === 'unjudged') return Kit.icon('s-notjudged', { size: 12, cls: X + '-key-g' });
    if (id === 'normal') return Kit.icon('check', { size: 12, cls: X + '-key-g ' + X + '-tick' });
    const g = howGlyph(Kit, id === 'sent' ? 'corrected' : id, id === 'sent');
    g.classList.add(X + '-key-g');
    return g;
  }
  const SIGN_WORD = { unusual: 'Unusual', decided: 'Decided', waits: 'Waits', flag: 'Rule change', sent: 'Sent again', fill: 'Filled', asis: 'As is', accepted: 'New level', kept: 'Kept back', restated: 'Restated', unjudged: 'Not judged', normal: 'Went out' };
  const SIGN_SAID = { unusual: 'a triangle with a mark, went out unusual', decided: 'a ticked box, decided', waits: 'the pause bars, waits now', flag: 'a flag, a rule changed that day', sent: 'a turning arrow, decided: the file was sent again', fill: 'a half-filled box, decided: filled from another day', asis: 'an arrow through a gate, decided: published as is', accepted: 'a step, decided: a new level accepted', kept: 'a hatched box, decided: kept back', restated: 'two arrows, restated', unjudged: 'a dotted circle, not judged', normal: 'a tick in the foot, the day went out' };
  const CORE = ['unusual', 'decided', 'waits', 'unjudged', 'normal'];
  const HOWS = ['sent', 'fill', 'asis', 'accepted', 'kept', 'restated'];
  const SIGN_ORDER = CORE.concat(['flag'], HOWS);
  const DROPS = HOWS.slice().reverse().concat(['flag']);       // what gives way first: the rarest "how", the flag last

  /** Which glyphs the month's grid draws (before any gives way). */
  function signsOf(State, month, facts) {
    const have = new Set();
    (month.days || []).forEach((d) => {
      if (d.outcome === 'unusual') have.add('unusual');
      if (d.outcome === 'decided' || d.outcome === 'kept') have.add('decided');
      if (d.outcome === 'waiting') have.add('waits');
      if (d.outcome === 'unjudged') have.add('unjudged');
      if (d.outcome === 'normal') have.add('normal');
      if ((d.changes || []).some((c) => c.role === 'from')) have.add('flag');
    });
    facts.forEach((x) => { if (x.f.how && !x.f.now && (x.f.late || x.d.outcome === 'decided' || x.d.outcome === 'kept')) have.add(howKey(x.f.how, x.f.sent)); });
    return SIGN_ORDER.filter((k) => have.has(k));
  }
  /** The month's specimen: the decided day whose own data reached readers latest (a solid bar, a held count), else any
   *  day that went out late, else the day that waits, else the last day that needed a look. Never the selection. */
  function specimenOf(facts) {
    const late = (x) => x.f.late && !x.f.now;
    const longest = (list) => list.reduce((a, x) => (!a || x.f.mins > a.f.mins ? x : a), null);
    return longest(facts.filter((x) => late(x) && x.f.held && x.f.own)) || longest(facts.filter(late)) ||
      facts.find((x) => x.d.outcome === 'waiting') || facts[facts.length - 1];
  }

  P.cellsFoot = function (ctx) {
    if (ctx.mode !== 'calendar') return null;
    const { h, State, Kit, App, month } = ctx;
    const looked = (month.days || []).filter((d) => LOOKED[d.outcome]);
    const facts = looked.map((d) => { const c = cellOf(State, d.d); return { d, c, t: thumbOf(State, d, c), f: footFacts(State, d, c) }; });
    const list = signsOf(State, month, facts);
    if (!list.length) return null;
    const lbl = (word, cls) => h('span.' + X + '-key-l' + (cls ? '.' + cls : ''), { 'aria-hidden': 'true' }, word);
    const drawn = facts.filter((x) => x.t);
    const pick = ctx.small || !drawn.length ? null : specimenOf(drawn);

    // the day, larger: its picture with two labels under it, then its foot's two parts, each with its word
    let specimen = null;
    if (pick) {
      const tone = TONE(pick.d);
      const usual = lbl('Usual'), found = lbl('Found');
      const pic = thumbEl(h, pick.t, tone, App, { onDraw: (at, w) => {
        const place = (el, x) => { el.style.left = Math.max(0, Math.min(w - el.offsetWidth, x - el.offsetWidth / 2)) + 'px'; };
        place(usual, at.band); place(found, at.mark);
        usual.style.visibility = found.offsetLeft < usual.offsetLeft + usual.offsetWidth + 4 ? 'hidden' : '';
      } });
      const parts = [h('span.' + X + '-key-part.' + X + '-key-pic', null, h('span.' + X + '-key-n.num', { 'aria-hidden': 'true' }, String(pick.d.dom)), pic, h('span.' + X + '-key-ls', null, usual, found))];
      if (pick.f.late) {
        const bar = lateBar(h, App, pick.f, lateScale(State, month));
        parts.push(h('span.' + X + '-key-part.' + X + '-key-wait', null, h('span.' + X + '-foot', null, lateNum(h, App, pick.f)), bar, lbl('Late by')));
      }
      if (pick.f.held) parts.push(h('span.' + X + '-key-part', null, h('span.' + X + '-foot', null, heldMark(h, Kit, App, pick.f.held, pick.f.now)), lbl('Held back')));
      const said = `Key, drawn from ${pick.d.label}: the usual band and what was found` + (pick.f.late ? ', how late its own data reached readers (the whole width is the month’s latest, or a day)' : '') + (pick.f.held ? ', how many outputs it held back' : '') + '.';
      specimen = h('div.' + X + '-key-day', { 'data-tone': tone, role: 'img', 'aria-label': said }, parts);
    }

    // an entry for every glyph the grid draws, a glyph over a word, the most telling first
    const byKey = {};
    // (an entry for each glyph the page may draw: the month's own, and those of the month before where a young month shows
    // its small grid too, found when the key is fitted)
    const items = SIGN_ORDER.map((k) => (byKey[k] = h('span.' + X + '-key-i', { 'data-sign': k, title: SIGN_SAID[k] }, sign(Kit, k), h('span.' + X + '-key-l', null, SIGN_WORD[k]))));
    // "All marks", at the line's end (after the last entry, on the entries' second line): the whole key on demand
    const all = h('button.link.' + X + '-key-all', { type: 'button', 'data-act': 'cells-key', 'aria-haspopup': 'dialog', 'aria-expanded': 'false' }, 'All marks');
    const signs = h('div.' + X + '-key-kinds', { role: 'group', 'aria-label': 'Signs' }, items, all);
    all.addEventListener('click', () => {
      // floated from the button, but clear of the whole key (its top line too): the gap is the button's distance below
      // the key's top, and 8 px more
      const lift = Math.max(0, Math.round(all.getBoundingClientRect().top - wrap.getBoundingClientRect().top));
      const pop = Kit.popover(all, () => allMarks(ctx, facts), { title: 'All marks', label: 'All marks: every mark the calendar draws', placement: 'top-end', class: X + '-am-pop', gap: lift + 8, caret: false });
      // in a short window it scrolls inside rather than come down over the key
      const keyTop = Math.round(wrap.getBoundingClientRect().top);
      if (pop && pop.el && pop.el.getAttribute('data-side') === 'top' && keyTop > 200) { pop.el.style.maxHeight = (keyTop - 16) + 'px'; if (pop.put) pop.put(); }
    });
    const wrap = h('div.' + X + '-key', { 'data-small': ctx.small ? '' : null }, specimen, signs);

    let seen = false;
    const fitKey = () => {
      if (!wrap.isConnected) { if (seen) keyFits.delete(fitKey); return; }
      seen = true;
      // over where any entry shown stands outside the band (the lines grow upwards from its foot, so test each one)
      const over = () => {
        const b = signs.getBoundingClientRect();
        return items.concat([all]).some((el) => { if (el.hidden) return false; const r = el.getBoundingClientRect(); return r.top < b.top - 1 || r.bottom > b.bottom + 1 || r.left < b.left - 1 || r.right > b.right + 1; });
      };
      wrap.removeAttribute('data-tight'); wrap.removeAttribute('data-wrap');
      const slotEl = wrap.closest('.ov-slot') || wrap.parentNode;
      // only what the grid draws at this width (ruling 9 of the third look): a foot's glyph that gave way in every cell
      // (data-gone), or a foot not drawn at all, has no entry. (What the key itself drops, data-ct-drop, is not counted
      // as gone: the glyph's own place is looked at, so the two never chase each other.)
      const shown = (el) => !!el && el.getClientRects().length > 0;
      const drawn = (k) => {
        if (!slotEl || !slotEl.querySelector) return true;
        if (k === 'normal') return Array.prototype.some.call(slotEl.querySelectorAll('.ov-grid:not(.ov-bgrid) .' + X + '-tick'), (el) => shown(el.parentNode));
        if (k === 'flag') return Array.prototype.some.call(slotEl.querySelectorAll('.ov-grid:not(.ov-bgrid) .ov-day-flag'), (el) => shown(el.parentNode));
        if (HOWS.indexOf(k) >= 0) return Array.prototype.some.call(slotEl.querySelectorAll('.ov-grid:not(.ov-bgrid) .' + X + '-how[data-how="' + k + '"]:not([data-gone])'), (el) => shown(el.parentNode));
        return true;
      };
      const want = new Set(list.filter(drawn));
      if (slotEl) slotEl.querySelectorAll('.ov-bgrid .ov-day').forEach((d) => {
        const o = d.getAttribute('data-out');
        if (o === 'unusual') want.add('unusual'); else if (o === 'decided' || o === 'kept') want.add('decided'); else if (o === 'waiting') want.add('waits'); else if (o === 'unjudged') want.add('unjudged');
        if (d.querySelector('.ov-day-flag')) want.add('flag');
      });
      items.forEach((el) => { el.hidden = !want.has(el.getAttribute('data-sign')); });
      if (over()) wrap.setAttribute('data-tight', '');
      const gone = [];
      // the "how" glyphs give way first; then the specimen narrows again (so that the key stays two lines) before the flag goes
      for (const k of DROPS) {
        if (!over()) break;
        if (k === 'flag') { wrap.setAttribute('data-tight', '2'); if (!over()) break; }
        if (want.has(k)) { byKey[k].hidden = true; gone.push(k); }
      }
      if (over()) wrap.setAttribute('data-tight', '2');
      if (over()) wrap.setAttribute('data-wrap', '');                 // the glyphs that never give way take a third line (a phone)
      // the grid draws no glyph its key does not name at this width
      const slot = wrap.closest('.ov-slot') || wrap.parentNode;
      if (slot) { if (gone.length) slot.setAttribute('data-ct-drop', gone.join(' ')); else slot.removeAttribute('data-ct-drop'); }
    };
    keyFits.add(fitKey);
    // fitted again when the key's band changes, and when what is in it changes size (a font that arrives late widens
    // the words: the band keeps its height, so watching it alone would leave a line pushed out of sight)
    if (root.ResizeObserver) {
      const ro = new root.ResizeObserver(() => root.requestAnimationFrame(fitKey));
      root.requestAnimationFrame(() => { ro.observe(wrap); if (specimen) ro.observe(specimen); items.forEach((el) => ro.observe(el)); ro.observe(all); fitKey(); });
    } else root.requestAnimationFrame(fitKey);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(() => root.requestAnimationFrame(fitKey));
    return wrap;
  };

  // ----------------------------------------------------------------------------------------------- all marks ----
  // The whole key on demand: every glyph with its word, the cell's foot, and the kinds of thumbnail, each drawn small from
  // a real day that had one (this month first, then the months before), with its name and its day.
  const KINDS = [['amount', 'Value off band'], ['share', 'Share off range'], ['count', 'Counts compared'], ['apart', 'Rows told apart'], ['whole', 'Whole day'], ['pair', 'A pair'], ['rule', 'Written rule']];
  const KIND_SAID = { amount: 'a value off its band: the last days’ rows, the usual a soft band, the day ringed', share: 'a share off its range, on one lane from 0 to 100%', count: 'counts side by side: the usual against the day’s rows', apart: 'rows told apart: a hundred marks, a coin’s fifty quiet, the rest to the day’s count', whole: 'the day as a whole: earlier days’ scores, the day ringed', pair: 'a pair: two values seen together', rule: 'a written rule held' };
  function kindDays(State, month) {
    const found = {};
    const months = [month];
    try {
      let ym = month.month;
      for (let i = 0; i < 3; i++) {
        const [y, m] = ym.split('-').map(Number);
        ym = m === 1 ? (y - 1) + '-12' : y + '-' + String(m - 1).padStart(2, '0');
        const mm = State.month(ym);
        if (mm && mm.days) months.push(mm);
      }
    } catch (e) { /* the month alone */ }
    months.forEach((mm) => (mm.days || []).forEach((d) => {
      if (!LOOKED[d.outcome]) return;
      let t = null;
      try { t = thumbOf(State, d); } catch (e) { t = null; }
      if (t && !found[t.kind]) found[t.kind] = { d, t };
    }));
    return found;
  }
  function allMarks(ctx, facts) {
    const { h, Kit, App, State, month } = ctx;
    const word = (w, said) => h('span.' + X + '-am-w', said ? { title: said } : null, w);
    const item = (g, w, said) => h('div.' + X + '-am-i', null, h('span.' + X + '-am-g', { 'aria-hidden': 'true' }, g), word(w, said));
    const head = (t) => h('div.' + X + '-am-h', null, t);
    const sec = (t, kids, cls) => h('div.' + X + '-am-sec' + (cls ? '.' + cls : ''), null, head(t), h('div.' + X + '-am-list', null, kids));

    // rose only on what waits now: where no day of the month waits, the pause is drawn in a quiet ink
    const waitsNow = facts.some((x) => x.f.now);
    const days = CORE.concat(['flag']).map((k) => item(sign(Kit, k), SIGN_WORD[k], SIGN_SAID[k]));
    const hows = HOWS.map((k) => item(sign(Kit, k), SIGN_WORD[k], SIGN_SAID[k]));
    // the foot: the bar on the month's scale, solid where the day's own data went out, an outline where it was filled
    // and its own rows never did, rose and running while it waits; the held count; "+N". Each from a real day.
    const scale = lateScale(State, month);
    const real = (test) => facts.find((x) => x.f.late && test(x));
    const barOf = (x) => h('span.' + X + '-am-bar', null, lateBar(h, App, x.f, scale));
    const solid = real((x) => !x.f.now && x.f.own), hollow = real((x) => !x.f.now && !x.f.own), now = real((x) => x.f.now);
    const held = facts.find((x) => x.f.held);
    const more = facts.find((x) => x.t && othersOf(x.c, null, x.t, x.d) > 0);
    const foot = [
      solid ? item(barOf(solid), 'Late by', 'How late the day’s own data reached readers; the whole width is the month’s latest, or a day') : null,
      hollow ? item(barOf(hollow), 'Filled in', 'Filled from another day: its own rows never reached readers (an outline, not a solid bar)') : null,
      now ? item(barOf(now), 'Waiting now', 'Still waiting: the bar runs on until it is decided') : null,
      held ? item(heldMark(h, Kit, App, held.f.held, false), 'Held back', 'How many outputs the day held back') : null,
      more ? item(h('span.' + X + '-more.num', null, '+' + App.fmt.n(othersOf(more.c, null, more.t, more.d))), 'More files', 'How many other files were off that day') : null,
    ];
    // the kinds of thumbnail, each a real day's, drawn small
    const found = kindDays(State, month);
    const pics = KINDS.filter((k) => found[k[0]]).map((k) => {
      const x = found[k[0]], tone = TONE(x.d);
      return h('div.' + X + '-am-k', { title: KIND_SAID[k[0]] + ' (' + x.d.label + ')' },
        h('span.' + X + '-am-pic', null, thumbEl(h, x.t, tone, App)), h('span.' + X + '-am-kw', null, k[1]), h('span.' + X + '-am-kd.num', null, x.d.label.replace(/^[A-Z][a-z]{2} /, '')));
    });
    // "this day" on every picture: a ring holding the state's glyph
    const ring = (tone) => { const svg = s('svg', { width: 24, height: 24, viewBox: '0 0 24 24', class: X + '-svg ' + X + '-t-' + tone, 'aria-hidden': 'true' }); svg.appendChild(dayMark(12, 12, tone, false)); return svg; };
    const rings = [item(ring('bad'), 'Waits'), item(ring('warn'), 'Unusual'), item(ring('ink'), 'Decided')];
    const out = [
      sec('Days', days),
      sec('How decided', hows),
      sec('The foot', foot.filter(Boolean), X + '-am-foot'),
      pics.length ? sec('Pictures', pics, X + '-am-pics') : null,
      sec('The day, ringed', rings),
    ];
    if (!waitsNow) out.forEach((el) => { if (el) el.classList.add(X + '-am-quiet'); });
    return out;
  }

  // ------------------------------------------------------------------------------------------ the hover card ----
  // The inside of a day's hover card (home.js dayCard, ctx.cell is State.cell(d)): the day and its one word; the
  // short name and the one number in plain form, with what it was set against; the same thumbnail, larger; how late it
  // reached readers and what it held back. A day with nothing to draw keeps the page's own card. The card is as wide as
  // its picture needs and no wider (ruling 16): the hundred marks about 120 px square with their two numbers beside
  // them, a lane 200 px; the cells it only partly covers fade while it is open, so no text shows past its edge.
  P.card = function (ctx) {
    const { h, day, State, Kit, App } = ctx;
    const cell = ctx.cell;
    if (!day || !LOOKED[day.outcome]) return null;
    const t = thumbOf(State, day, cell);
    if (!t) return null;
    const tone = TONE(day);
    const states = (root.icon && root.icon.state) || {};
    const g = Kit.icon(day.outcome === 'kept' ? 's-decided' : states[day.outcome] || 'circle', { size: 14, cls: 'ov-glyph' });
    g.setAttribute('data-tone', tone);
    const top = h('div.k-hc-top.ov-hc-top', null, h('span.num', null, day.label), h('span.ov-hc-word', { 'data-tone': tone }, g, h('b', null, (cell && cell.say) || day.word)));
    const num = numberOf(t, App);
    const icon = t.about && t.about.kind === 'file' ? 's-file' : t.about && t.about.kind === 'table' ? 's-output' : 's-step';
    const head = h('div.' + X + '-hc-head', { title: t.said || '' }, Kit.icon(icon, { size: 14 }), h('b.' + X + '-hc-name', null, t.name),
      ((n) => (n ? h('span.' + X + '-more.num', { title: n + ' more file' + (n === 1 ? '' : 's') + ' off that day' }, '+' + App.fmt.n(n)) : null))(othersOf(cell, null, t, day)));
    const figs = h('div.' + X + '-hc-figs', null, num[0] ? h('span.' + X + '-hc-num.num.' + X + '-t-' + tone, null, num[0]) : null, num[1] ? h('span.' + X + '-hc-usual.num', null, num[1]) : null);
    // the told-apart test is drawn as the panel draws it (one grammar): the hundred marks in their three states, by
    // why.js's own small form, about 120 px square, its two numbers beside it; every other kind is the cell's
    // thumbnail, larger, 200 px wide
    let big = null, body = null;
    if (t.kind === 'apart' && P.mini) {
      let m = null;
      try { m = P.mini({ day, date: day.d, cell, width: 124, height: 124 }); } catch (e) { m = null; }
      if (m) {
        big = h('span.' + X + '-pic.' + X + '-pic-big.' + X + '-pic-mini', { 'data-kind': t.kind, 'data-tone': tone }, m);
        body = h('div.' + X + '-hc-side', null, big, figs);
      }
    }
    if (!big) { big = thumbEl(h, t, tone, App, { big: true }); body = [figs, big]; }
    const f = footFacts(State, day, cell);
    let foot = null;
    if (f.late || (f.how && (day.outcome === 'decided' || day.outcome === 'kept'))) {
      // each number with its own label, as the month's key has them: how late the day's own data reached readers is not
      // how long its outputs waited (State.cell's heldBack.waited, round 5 rulings-1 G), so it is never left unnamed
      // beside the held count
      const cap = (word) => h('span.' + X + '-key-l.' + X + '-hc-l', { 'aria-hidden': 'true' }, word);
      foot = h('div.' + X + '-hc-late', null, h('div.' + X + '-foot', { 'data-late': '' }, f.how && !f.now ? howGlyph(Kit, f.how, f.sent) : null,
        f.late ? h('span.' + X + '-hc-pair', null, lateNum(h, App, f), cap(f.now ? 'Waiting' : 'Late by')) : null,
        f.held ? h('span.' + X + '-hc-pair.' + X + '-hc-pair-end', null, heldMark(h, Kit, App, f.held, f.now), cap(f.now ? 'Wait' : 'Held back')) : null),
        f.late ? lateBar(h, App, f, lateScale(State, State.month(day.d.slice(0, 7)))) : null);
    }
    // the card is as wide as what is in it: the kit set its width before asking for the inside, and measures after
    const host = doc.getElementById('k-hovercard');
    if (host) host.style.width = '';
    watchCard();
    return [top, h('div.' + X + '-hc', { 'data-tone': tone, 'data-kind': t.kind }, head, body, foot)];
  };

  // A day's figure, for a list of days (home.js's rail; rulings-4 14): the short name of what the day's headline is about
  // and the one figure that headline is about, taken from the same lead (State.cell's), never from a fallback picture.
  // One kind of thing a row: a count as its number and noun ("0 rows", "815 repeats"), a share as how far it stands from
  // its usual in points, as the headline says it ("−32 pt", "+20 pt"; a share just at its edge as the share itself), a
  // learned test as its short name ("told apart", "whole day"). Never a raw score; null where the lead holds no figure,
  // rather than a figure the record does not hold. Null where the day has no lead.
  const LEARNED_SHORT = { classifier: 'told apart', forest: 'whole day' };
  function pointsOf(App, share, usual) {
    if (!known(share) || !usual || !known(usual[0]) || !known(usual[1])) return null;
    if (share >= usual[0] && share <= usual[1]) return null;
    const below = share < usual[0], pts = Math.abs(share - (below ? usual[0] : usual[1])) * 100;
    // under a twentieth of a point the headline says "just under usual": the share itself is the figure
    if (pts < 0.05) return App.fmt.pct(share, share < 0.01 ? 2 : 1);
    return (below ? '−' : '+') + (pts >= 10 ? App.fmt.n(Math.round(pts)) : App.fmt.n1(pts)) + ' pt';
  }
  P.figure = function (ctx) {
    const { State, App, day } = ctx;
    if (!day || !LOOKED[day.outcome]) return null;
    const cell = ctx.cell || cellOf(State, day.d);
    const lead = cell && cell.lead;
    if (!lead) return null;
    const about = lead.about || {}, check = lead.check || {}, n = lead.numbers || {}, F = App.fmt;
    const name = about.short || about.name || '';
    let num = null;
    if (Array.isArray(n.renamed) && n.renamed.length) {
      // values that came back spelled another way (Tue Feb 20: the statuses in capitals): the row says how, as the
      // day's headline does, never the share that only seemed to go
      const said = String(lead.said || ''), col = String(n.title || n.column || '');
      num = col && said.toLowerCase().indexOf(col.toLowerCase() + ' ') === 0 ? said.slice(col.length + 1) : said;
    }
    else if (LEARNED_SHORT[check.id]) num = LEARNED_SHORT[check.id];
    else if (check.id === 'amount' && known(n.rows)) num = F.n(n.rows) + ' rows';
    else if (check.id === 'reconcile' && known(n.rows) && known(n.keys)) num = F.n(n.rows - n.keys) + ' repeats';
    else if (known(n.share) && n.usual) num = pointsOf(App, n.share, n.usual);
    if (!num) {
      // what the headline itself counts: "4 rows break …", "(4 rows)", "up 20 points"
      const said = String(lead.said || '') + ' ' + String(lead.human || '');
      const rows = /\(([\d,]+) rows?\)|: ([\d,]+) rows? break/.exec(said);
      let brief = ''; try { const dd = State.day(day.d); brief = (dd && dd.cause && dd.cause.brief) || ''; } catch (e) { brief = ''; }
      const pts = /\b(up|down) ([\d.,]+) points?\b/.exec(brief);
      if (pts) num = (pts[1] === 'down' ? '−' : '+') + pts[2] + ' pt';
      else if (rows) num = (rows[1] || rows[2]) + ' rows';
    }
    return { name, num, kind: check.id || null, tone: TONE(day) };
  };

  // While a day's card is open over the calendar, the cells it covers only in part fade, so that no word of theirs
  // shows past the card's edge (ruling 16). Cleared as soon as the card closes or moves.
  let cardWatch = null;
  function underCard() {
    const card = doc.getElementById('k-hovercard');
    const open = card && card.hasAttribute('data-open') && card.querySelector('.' + X + '-hc');
    const r = open ? card.getBoundingClientRect() : null;
    doc.querySelectorAll('.ov-grid .ov-day').forEach((el) => {
      let part = false;
      if (r) {
        const c = el.getBoundingClientRect();
        const ix = Math.min(r.right, c.right) - Math.max(r.left, c.left), iy = Math.min(r.bottom, c.bottom) - Math.max(r.top, c.top);
        part = ix > -6 && iy > -6 && !(c.left >= r.left && c.right <= r.right && c.top >= r.top && c.bottom <= r.bottom);
      }
      if (part) el.setAttribute('data-ct-under', ''); else el.removeAttribute('data-ct-under');
    });
  }
  function watchCard() {
    const card = doc.getElementById('k-hovercard');
    if (!card || cardWatch === card || !root.MutationObserver) return;
    cardWatch = card;
    new root.MutationObserver(() => root.requestAnimationFrame(underCard)).observe(card, { attributes: true, attributeFilter: ['data-open', 'style'] });
  }
})(window);
