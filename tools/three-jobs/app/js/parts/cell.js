// The day cell: a thumbnail of the day's finding. A day that needed a look shows, in its cell, a small picture of what
// was found, drawn from State.cell(d).lead (whose it is, which check, which kind of picture, its numbers), the same
// facts the Why section and the hover card read, so the three never disagree. Three kinds of picture:
//   a value off its band   amount: the file's last days as a straight line between their real counts, each day's
//                          judged range a soft step of the band; the day's point off it, ringed (an empty file in its
//                          own lane under a dotted break). apart: a scale from a coin (50 in 100) to every time (100).
//   a share off its range  share: the value that moved on ONE lane from 0 to 100% for every cell of the month, its usual
//                          range the soft band, the day ringed at its true place (a small slip sits on its band's edge
//                          and is told by its mark's shape). A part that surged or vanished, and a reconciliation (as
//                          many rows as keys), as counts: the usual a soft bar, the day's rows a bar, the gap outlined.
//   a shape                pair: the two columns' values as a small grid, the cell never seen lit. whole: the earlier
//                          days' scores as a quiet histogram, the usual (up to the record's cut) the soft band.
//   any other written rule: a pictogram of that kind of rule, one family, in the same box and stroke.
// "This day" is one mark on every picture: a RING holding the state's glyph (the pause where it waits now, a triangle
// where it was unusual, the ticked box where it was decided, a plain box where it was kept back). The pictures of a day
// that only went out unusual are drawn quiet (only their mark is strong), so at a squint today comes first, then the
// held days, then the unusual ones.
// Under the picture: the lead's short name and "+N" for the other files off that day. One rule a week row: every raised
// cell of the row shows its name, or none does ("+N" stays). The foot: a dim tick where the day went out on its own;
// where it went out later, the decision's glyph, a bar of how late the day's own data reached readers (one scale for the
// month), its hours as a number ("47 h"), and how many outputs it held back (an hourglass and a number). As the cell
// narrows the glyph goes first, then the bar, then the hours; the held count is never clipped.
// Also here: cellsFoot, the key at the calendar's foot (one real day drawn larger, its parts named USUAL, FOUND,
// LATE BY, HELD BACK; then every small sign the month draws, on one line, dropped from the right where it does not fit),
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

  // ------------------------------------------------------------------------------------------------ helpers ----
  function s(tag, attrs, kids) {
    const el = doc.createElementNS(NS, tag);
    if (attrs) Object.keys(attrs).forEach((k) => { if (attrs[k] !== null && attrs[k] !== undefined) el.setAttribute(k, attrs[k]); });
    (kids || []).forEach((k) => { if (k === null || k === undefined) return; el.appendChild(typeof k === 'string' ? doc.createTextNode(k) : k); });
    return el;
  }
  const r1 = (v) => Math.round(v * 10) / 10;

  /** "This day": a ring holding the state's glyph. tone: bad (waits now: the ring round a solid disc with the pause cut
   *  out of it, the largest mark), warn (unusual: a triangle), ink (decided: the ticked box; kept back: a plain box). */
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
    // the ticked box, as the calendar's corner draws it (a plain filled box where the day was kept back)
    const a = r * 1.05;
    if (kept) { g.appendChild(s('rect', { x: r1(x - a), y: r1(y - a), width: r1(a * 2), height: r1(a * 2), rx: .8, class: X + '-m' })); return g; }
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
    const bh = big ? 12 : Math.max(6, Math.min(10, h * .28));
    g.appendChild(s('line', { x1: r1(L), x2: r1(R), y1: cy, y2: cy, class: X + '-track' }));
    [0, .5, 1].forEach((v) => g.appendChild(s('line', { x1: r1(x(v)), x2: r1(x(v)), y1: r1(cy - 3), y2: r1(cy + 3), class: X + '-track' })));
    g.appendChild(s('rect', { x: r1(a), y: r1(cy - bh / 2), width: r1(b - a), height: r1(bh), rx: 1, class: X + '-band ' + X + '-band-strong' }));
    const edge = dx < a ? a : b;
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

  function drawApart(nb, w, h, tone, big, kept) {
    const g = s('g');
    const half = markHalf(tone, big);
    const L = half, R = w - half;
    const labels = h >= 34 || big;
    const th = big ? 10 : 8;
    const cy = labels ? r1(Math.max(th, h - 20)) : r1(h / 2);
    const x = (v) => L + (v - .5) / .5 * (R - L);
    g.appendChild(s('rect', { x: 0, y: r1(cy - th / 2), width: w, height: th, rx: th / 2, class: X + '-scale' }));
    // what shuffled labels reach on the same rows: the usual, the soft band
    if (known(nb.floor) && nb.floor > .5) g.appendChild(s('rect', { x: 0, y: r1(cy - th / 2), width: r1(Math.max(th, x(nb.floor))), height: th, rx: th / 2, class: X + '-band ' + X + '-band-strong' }));
    const dx = x(Math.max(.5, Math.min(1, nb.auc)));
    g.appendChild(dayMark(dx, cy, tone, big, kept));
    if (labels) {
      g.appendChild(s('text', { x: 0, y: r1(cy + th / 2 + 13), class: X + '-ax' }, ['50']));
      g.appendChild(s('text', { x: w, y: r1(cy + th / 2 + 13), class: X + '-ax', 'text-anchor': 'end' }, ['100']));
    }
    return { g, at: { band: x(known(nb.floor) ? nb.floor : .5) / 2, mark: dx } };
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
    if (t.kind === 'apart') return [Math.round(m.auc * 100) + ' in 100', 'chance 50'];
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
    if (how === 'fill' || how === 'complete') return Kit.icon('s-filled', { size: 12, cls: X + '-how' });
    if (how === 'kept') return Kit.icon('s-kept', { size: 12, cls: X + '-how' });
    if (how === 'corrected' && sent) return Kit.icon('rotate-cw', { size: 12, cls: X + '-how' });
    if (how === 'restated') return Kit.icon('refresh-cw', { size: 12, cls: X + '-how' });
    const svg = s('svg', { width: 12, height: 12, viewBox: '0 0 24 24', class: 'ico ' + X + '-how', 'aria-hidden': 'true', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    // as is: straight through a gate; a new level: a step up that stays
    svg.innerHTML = how === 'accepted' ? '<path d="M3 17h7V8h11"/>' : how === 'asis' ? '<path d="M3 12h18M8 6v12"/><path d="m16 8 4 4-4 4"/>' : '<rect x="4" y="4" width="16" height="16" rx="3"/>';
    return svg;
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
    return { now, mins, late: now || (mins && mins > 0), held, how: day.outcome === 'kept' ? 'kept' : day.how, sent: !!(cell && cell.sentAgain > 0), went: !!(cell && cell.wentOut) };
  }
  const hoursOf = (App, mins) => (App.fmt.spanShort ? App.fmt.spanShort(mins) : Math.round(mins / 60) + ' h');

  /** How late, as a bar on the month's scale (today: in rose, ending in an open arrowhead), with the words on demand. */
  function lateBar(h, App, f, max) {
    const share = max > 0 ? Math.max(0, Math.min(1, f.mins / max)) : 0;
    const span = App.fmt.span ? App.fmt.span(f.mins) : Math.round(f.mins) + ' min';
    const what = f.now ? `Waiting ${span} so far` : `Its own data reached readers ${span} after its files came` + (f.how ? ', ' + (f.how === 'corrected' && f.sent ? 'sent again' : HOW_WORD[f.how] || f.how) : '');
    return h('span.' + X + '-late' + (f.now ? '.' + X + '-late-now' : ''), { role: 'img', 'aria-label': what + '; the whole width is the month’s latest, or a day', style: { '--ct-late': share.toFixed(4) } },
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

  P.cell = function (ctx) {
    const { h, day, pieces, State, Kit, App } = ctx;
    if (ctx.small) return [pieces.top, pieces.glyph];
    const ticks = ctx.ticks || [];
    if (!ticks.length && !day.isToday) return [pieces.top, pieces.glyph];          // a day to come: its numeral alone
    const cell = cellOf(State, day.d);
    const tone = TONE(day);
    const body = h('span.' + X + '-body', { 'data-tone': tone });

    let t = null;
    if (LOOKED[day.outcome]) t = thumbOf(State, day, cell);
    if (t) {
      body.append(thumbEl(h, t, tone, App));
      // the name, whole; the other files off that day as +N, on the same row
      const others = othersOf(cell, ticks, t, day);
      const name = h('span.' + X + '-name', { 'aria-hidden': 'true' }, t.name);
      const more = others ? h('span.' + X + '-more.num', { 'aria-hidden': 'true' }, '+' + App.fmt.n(others)) : null;
      body.append(h('span.' + X + '-lab', null, name, more ? ' ' : null, more));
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
    } else if (f.went) {
      foot.append(Kit.icon('check', { size: 12, cls: X + '-tick' }));
    }
    if (foot.childNodes.length) body.append(foot);
    if (bar) body.append(bar);
    fit(body);
    // today on a quiet morning still says it is today
    return [pieces.top, pieces.glyph, !t && day.isToday ? pieces.today : null, body];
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
    const fits = () => lab.scrollWidth <= lab.clientWidth + 1 && name.scrollWidth <= name.clientWidth + 1 && lab.scrollHeight <= lab.clientHeight + 2;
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
    const more = lab.querySelector('.' + X + '-more');
    lab.removeAttribute('data-two');
    if (more) { lab.setAttribute('data-only', ''); lab.hidden = false; } else lab.hidden = true;
    // "+N" alone keeps its line only where the picture keeps its room (the hover card always has it)
    const pic = body.querySelector('.' + X + '-pic');
    if (more && pic && pic.clientHeight < PIC_MIN) lab.hidden = true;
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
    groups.forEach((g) => g.forEach((list) => {
      const ok = list.map((b) => canName(b));
      if (ok.some((x) => x === false)) list.forEach(nameless);
      list.forEach((b) => fitFoot(b.querySelector('.' + X + '-foot')));
    }));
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
  // At the calendar's foot, on one line: one real day of the month drawn larger (today where it waits, else the latest
  // day that held something back, else the latest that needed a look), its parts named in a word or two each; then
  // every small sign the month draws, the most telling first, dropped from the right where the line runs out.
  function sign(Kit, id) {
    if (id === 'unusual') return Kit.icon('s-unusual', { size: 12, cls: X + '-key-g ' + X + '-key-warn' });
    if (id === 'decided') return Kit.icon('s-decided', { size: 12, cls: X + '-key-g' });
    if (id === 'flag') return Kit.icon('flag', { size: 12, cls: X + '-key-g' });
    if (id === 'unjudged') return Kit.icon('s-notjudged', { size: 12, cls: X + '-key-g' });
    if (id === 'normal') return Kit.icon('check', { size: 12, cls: X + '-key-g ' + X + '-tick' });
    const g = howGlyph(Kit, id === 'sent' ? 'corrected' : id, id === 'sent');
    g.classList.add(X + '-key-g');
    return g;
  }
  const SIGN_WORD = { unusual: 'Unusual', decided: 'Decided', flag: 'Rule change', sent: 'Sent again', fill: 'Filled', asis: 'As is', accepted: 'New level', kept: 'Kept back', restated: 'Restated', unjudged: 'Not judged', normal: 'As usual' };
  const SIGN_SAID = { unusual: 'a triangle, went out unusual', decided: 'a ticked box, decided', flag: 'a flag, a rule changed that day', sent: 'a turning arrow, the file was sent again', fill: 'a half-filled box, filled from another day', asis: 'an arrow through a gate, published as is', accepted: 'a step, a new level accepted', kept: 'kept back', restated: 'restated', unjudged: 'a dotted circle, not judged', normal: 'a tick, went out as usual' };
  const SIGN_ORDER = ['unusual', 'decided', 'flag', 'sent', 'fill', 'asis', 'accepted', 'kept', 'restated', 'unjudged', 'normal'];

  P.cellsFoot = function (ctx) {
    if (ctx.mode !== 'calendar' || ctx.small) return null;
    const { h, State, Kit, App, month } = ctx;
    const days = (month.days || []).filter((d) => LOOKED[d.outcome]);
    if (!days.length) return null;
    const facts = days.map((d) => { const c = cellOf(State, d.d); return { d, c, t: thumbOf(State, d, c), f: footFacts(State, d, c) }; }).filter((x) => x.t);
    if (!facts.length) return null;
    const pick = facts.find((x) => x.d.outcome === 'waiting' && x.d.isToday) || facts.find((x) => x.d.outcome === 'waiting') || facts.filter((x) => x.f.held).pop() || facts[facts.length - 1];
    const tone = TONE(pick.d);

    // the day, larger: its picture with two labels under it, then its foot's two parts, each with its word
    const lbl = (word, cls) => h('span.' + X + '-key-l' + (cls ? '.' + cls : ''), { 'aria-hidden': 'true' }, word);
    const usual = lbl('Usual'), found = lbl('Found');
    const pic = thumbEl(h, pick.t, tone, App, { onDraw: (at, w) => {
      const place = (el, x) => { el.style.left = Math.max(0, Math.min(w - el.offsetWidth, x - el.offsetWidth / 2)) + 'px'; };
      place(usual, at.band); place(found, at.mark);
      if (found.offsetLeft < usual.offsetLeft + usual.offsetWidth + 4) usual.style.visibility = 'hidden'; else usual.style.visibility = '';
    } });
    const parts = [h('span.' + X + '-key-part.' + X + '-key-pic', null, h('span.' + X + '-key-n.num', { 'aria-hidden': 'true' }, String(pick.d.dom)), pic, h('span.' + X + '-key-ls', null, usual, found))];
    if (pick.f.late) {
      const bar = lateBar(h, App, pick.f, lateScale(State, month));
      parts.push(h('span.' + X + '-key-part.' + X + '-key-wait', null, h('span.' + X + '-foot', null, lateNum(h, App, pick.f)), bar, lbl('Late by')));
      if (pick.f.held) parts.push(h('span.' + X + '-key-part', null, h('span.' + X + '-foot', null, heldMark(h, Kit, App, pick.f.held, pick.f.now)), lbl('Held back')));
    }
    const said = `Key, drawn from ${pick.d.label}: the usual band and what was found` + (pick.f.late ? ', how late its own data reached readers (the whole width is the month’s latest, or a day)' + (pick.f.held ? ', how many outputs it held back' : '') : '') + '.';
    const specimen = h('div.' + X + '-key-day', { 'data-tone': tone, role: 'img', 'aria-label': said }, parts);

    // every small sign the month draws, a glyph and a word or two each, the most telling first
    const have = new Set();
    (month.days || []).forEach((d) => {
      if (d.outcome === 'unusual') have.add('unusual');
      if (d.outcome === 'decided') have.add('decided');
      if (d.outcome === 'kept') have.add('kept');
      if (d.outcome === 'unjudged') have.add('unjudged');
      if ((d.changes || []).some((c) => c.role === 'from')) have.add('flag');
    });
    facts.forEach((x) => { if (x.f.late && !x.f.now && x.f.how) have.add(howKey(x.f.how, x.f.sent)); });
    if ((month.days || []).some((d) => d.outcome === 'normal')) have.add('normal');
    const list = SIGN_ORDER.filter((k) => have.has(k) && SIGN_WORD[k]);
    const items = list.map((k) => h('span.' + X + '-key-i', { 'data-sign': k }, sign(Kit, k), lbl(SIGN_WORD[k])));
    const signs = h('div.' + X + '-key-kinds', { role: 'note', 'aria-label': 'Signs: ' + list.map((k) => SIGN_SAID[k]).join('; ') + '.' }, items);
    const wrap = h('div.' + X + '-key', null, specimen, signs);
    const fitKey = () => {
      items.forEach((el) => { el.hidden = false; });
      for (let i = items.length - 1; i >= 0 && (signs.scrollWidth > signs.clientWidth + 1 || signs.scrollHeight > signs.clientHeight + 2); i--) items[i].hidden = true;
    };
    if (root.ResizeObserver) { const ro = new root.ResizeObserver(() => root.requestAnimationFrame(fitKey)); root.requestAnimationFrame(() => { ro.observe(wrap); fitKey(); }); }
    return wrap;
  };

  // ------------------------------------------------------------------------------------------ the hover card ----
  // The inside of a day's hover card (home.js dayCard, ctx.cell is State.cell(d)): the day and its one word; the
  // short name and the one number in plain form, with what it was set against; the same thumbnail, larger; how late it
  // reached readers and what it held back. A day with nothing to draw keeps the page's own card.
  P.card = function (ctx) {
    const { h, day, State, Kit, App } = ctx;
    const cell = ctx.cell;
    if (!day || !LOOKED[day.outcome]) return null;
    const t = thumbOf(State, day, cell);
    if (!t) return null;
    const tone = TONE(day);
    const states = (root.icon && root.icon.state) || {};
    const g = Kit.icon(states[day.outcome] || 'circle', { size: 14, cls: 'ov-glyph' });
    g.setAttribute('data-tone', tone);
    const top = h('div.k-hc-top.ov-hc-top', null, h('span.num', null, day.label), h('span.ov-hc-word', { 'data-tone': tone }, g, h('b', null, (cell && cell.say) || day.word)));
    const num = numberOf(t, App);
    const icon = t.about && t.about.kind === 'file' ? 's-file' : t.about && t.about.kind === 'table' ? 's-output' : 's-step';
    const head = h('div.' + X + '-hc-head', { title: t.said || '' }, Kit.icon(icon, { size: 14 }), h('b.' + X + '-hc-name', null, t.name),
      ((n) => (n ? h('span.' + X + '-more.num', { title: n + ' more file' + (n === 1 ? '' : 's') + ' off that day' }, '+' + App.fmt.n(n)) : null))(othersOf(cell, null, t, day)));
    const figs = h('div.' + X + '-hc-figs', null, num[0] ? h('span.' + X + '-hc-num.num.' + X + '-t-' + tone, null, num[0]) : null, num[1] ? h('span.' + X + '-hc-usual.num', null, num[1]) : null);
    // the told-apart test is drawn as the panel draws it (ruling 22, one grammar): the hundred marks in their three
    // states, by why.js's own small form; every other kind is the cell's thumbnail, larger
    let big = null;
    if (t.kind === 'apart' && P.mini) {
      let m = null;
      try { m = P.mini({ day, date: day.d, cell, width: 200, height: 64 }); } catch (e) { m = null; }
      if (m) big = h('span.' + X + '-pic.' + X + '-pic-big.' + X + '-pic-mini', { 'data-kind': t.kind, 'data-tone': tone }, m);
    }
    if (!big) big = thumbEl(h, t, tone, App, { big: true });
    const f = footFacts(State, day, cell);
    let foot = null;
    if (f.late) {
      foot = h('div.' + X + '-hc-late', null, h('div.' + X + '-foot', { 'data-late': '' }, f.how && !f.now ? howGlyph(Kit, f.how, f.sent) : null,
        lateNum(h, App, f), f.held ? heldMark(h, Kit, App, f.held, f.now) : null), lateBar(h, App, f, lateScale(State, State.month(day.d.slice(0, 7)))));
    }
    return [top, h('div.' + X + '-hc', { 'data-tone': tone }, head, figs, big, foot)];
  };
})(window);
