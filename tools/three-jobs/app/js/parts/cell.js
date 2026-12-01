// cell-thumb: the cell is a thumbnail of the finding. A day that needed a look shows, in its cell, a small picture of
// what was found, the same instrument the Why section draws large when the day is selected (chosen as why.js chooses
// it: the checks that spoke, the lead first, the first that has a picture), so selecting a day reads as its thumbnail
// opening:
//   amount      the file's last days as a line on the band each day was judged by, the day's point off it, ringed;
//               a point far outside (an empty file, a doubled one) in its own lane beyond a drawn break
//   share       each value that moved, its usual range as a band and the day's share as a mark off it
//   pair        the two columns' values as a small grid, the cell never seen (or more than predicted) lit
//   classifier  a scale from a coin (50 in 100) to every time (100), the shuffled-label floor shaded, the day's mark
//   forest      the earlier days' scores as a histogram, the highest before as a line, the day's mark beyond it
//   a written rule with no picture of its own (columns, stale, blanks, rules, scope, due, reconcile, values, needs):
//               a pictogram of that kind of rule, one family, drawn here
// The mark is the day's state in colour AND shape: a pause for what waits now (rose), a triangle for unusual (amber),
// a square for decided (pale ink). Under the picture at most one label, the file's short name, left out where it does
// not fit whole; a second file off that day is "+1". At the foot of a day that went out, a dim tick; where it went out
// later than its files came, a bar as long as the hours between, on one scale for the month, the decision's glyph
// before it; today, the bar so far in rose, open at its end. A day to come: its numeral. A key of the same pictures
// over the weekdays (cellsHead). The hover card's picture is the same thumbnail, larger, with its name and number.
// Every number from State; nothing typed in.
(function (root) {
  'use strict';
  const doc = root.document;
  const P = root.OverviewParts = root.OverviewParts || {};
  const NS = 'http://www.w3.org/2000/svg';
  const X = 'ct';
  const known = (x) => x !== null && x !== undefined && !Number.isNaN(x);

  // ------------------------------------------------------------------------------------------------ helpers ----
  function s(tag, attrs, kids) {
    const el = doc.createElementNS(NS, tag);
    if (attrs) Object.keys(attrs).forEach((k) => { if (attrs[k] !== null && attrs[k] !== undefined) el.setAttribute(k, attrs[k]); });
    (kids || []).forEach((k) => { if (k === null || k === undefined) return; el.appendChild(typeof k === 'string' ? doc.createTextNode(k) : k); });
    return el;
  }
  const r1 = (v) => Math.round(v * 10) / 10;

  // The day's mark, in its state's shape: a pause (waits now), a triangle (unusual), a square (decided); ringed.
  function dayMark(x, y, state, size, ring) {
    const r = size, c = X + '-m';
    const g = s('g', { class: X + '-mark' });
    if (ring !== false) g.appendChild(s('circle', { cx: r1(x), cy: r1(y), r: r1(r + 3.2), class: X + '-ring' }));
    if (state === 'bad') {
      g.appendChild(s('rect', { x: r1(x - r * .95), y: r1(y - r), width: r1(r * .7), height: r1(r * 2), rx: .6, class: c }));
      g.appendChild(s('rect', { x: r1(x + r * .25), y: r1(y - r), width: r1(r * .7), height: r1(r * 2), rx: .6, class: c }));
    } else if (state === 'warn') {
      g.appendChild(s('path', { d: `M${r1(x)} ${r1(y - r * 1.2)}L${r1(x + r * 1.15)} ${r1(y + r * .85)}L${r1(x - r * 1.15)} ${r1(y + r * .85)}Z`, class: c }));
    } else {
      g.appendChild(s('rect', { x: r1(x - r * .85), y: r1(y - r * .85), width: r1(r * 1.7), height: r1(r * 1.7), rx: 1, class: c }));
    }
    return g;
  }
  // the day's mark a size up where it waits now: the one thing on the calendar to act on
  const markR = (tone) => (tone === 'bad' ? 4.4 : 3.6);
  function breakMark(x, y, horiz) {
    // two short slanted strokes: an axis that does not go on
    const d = horiz ? `M${r1(x - 4)} ${r1(y + 1.5)}l8 -3M${r1(x - 4)} ${r1(y + 4.5)}l8 -3` : `M${r1(x - 2)} ${r1(y + 4)}l3 -8M${r1(x + 2)} ${r1(y + 4)}l3 -8`;
    return s('path', { d, class: X + '-break' });
  }

  // ------------------------------------------------------------------------------------------- the finding ----
  // The same choice as the Why section's (parts/why.js): what spoke, the lead first, the first with a picture.
  const INSTRUMENT = { amount: 'amount', scope: 'amount', shares: 'share', values: 'share', pairs: 'pair', classifier: 'classifier', forest: 'forest' };
  const RULE_KINDS = ['schema', 'fresh', 'blanks', 'rules', 'scope', 'needs', 'due', 'reconcile', 'values', 'amount'];

  function checksOf(State, c, file, d) {
    let list = null;
    try { list = file ? State.tests(c.id, d) : State.learned ? State.learned(c.id, d) : null; } catch (e) { list = null; }
    if (!list) return [];
    const learned = file ? (file.learned || []) : list;
    return list.map(function (t) {
      const l = learned.find((x) => x.id === t.id);
      return Object.assign({}, t, { kind: t.kind || 'learned', numbers: (l && l.numbers) || t.numbers || null });
    }).filter((t) => t.state !== 'off' && t.mode !== 'off');
  }
  function findingOf(c, file, output) {
    const list = (file && file.found) || (output && output.found) || [];
    return list.find((x) => x.of === c.id) || list[0] || null;
  }
  function amountModel(file) {
    const past = file.past || {};
    const list = (past.list || []).filter((x) => known(x.rows));
    if (list.length < 3 || !known(file.rows)) return null;
    return { list, rows: file.rows, judged: past.judged || (file.judged && file.judged.usual) || file.usual || null, noun: file.noun || null };
  }
  function shareModel(file, finding, checks) {
    const n = finding && finding.numbers;
    const column = (n && n.cause && n.cause.columns && n.cause.columns[0]) || (n && n.part && n.part.column) || (file && file.picture && file.picture.column) || null;
    let rows = [];
    if (file && column) {
      const col = (file.values || []).find((c) => c.column === column);
      if (col) rows = col.values.filter((v) => v.off && v.usual).map((v) => ({ value: v.value, label: v.label, share: v.share, usual: v.usual, title: col.title }));
    }
    if (!rows.length) {
      const t = checks.find((c) => c.id === 'shares' && c.numbers && c.numbers.found);
      const found = t ? t.numbers.found.filter((f) => known(f.share) && f.usual) : [];
      rows = found.map((f) => ({ value: f.value, label: f.label, share: f.share, usual: f.usual, title: f.title }));
    }
    if (!rows.length) return null;
    const lead = n && n.cause && n.cause.values ? String(n.cause.values[0]).toLowerCase() : n && n.part ? String(n.part.value).toLowerCase() : null;
    const dev = (r) => Math.abs(r.share - (r.usual[0] + r.usual[1]) / 2);
    rows.forEach((r) => { r.lead = lead !== null && (String(r.value).toLowerCase() === lead || String(r.label).toLowerCase() === lead); });
    rows.sort((p, q) => (q.lead - p.lead) || dev(q) - dev(p));
    return { rows };
  }
  function pairModel(file, checks) {
    const t = checks.find((c) => c.id === 'pairs' && c.numbers && c.numbers.found && c.numbers.found.length);
    if (!t) return null;
    const found = t.numbers.found, lead = found.find((f) => f.kind === 'pair') || found[0];
    const cols = lead.columns;
    const valuesOf = (c) => { const col = file && (file.values || []).find((v) => v.column === c); return col ? col.values.map((v) => ({ value: v.value, label: v.label })) : null; };
    const rowsV = valuesOf(cols[0]), colsV = valuesOf(cols[1]);
    if (!rowsV || !colsV) return null;
    const cells = {};
    found.filter((f) => f.columns[0] === cols[0] && f.columns[1] === cols[1]).forEach((f) => f.cells.forEach((cell) => { cells[cell[0] + '\u0000' + cell[1]] = f; }));
    return { lead, rows: rowsV, cols: colsV, cells };
  }

  const memo = new Map();
  /** What a day's cell draws: { kind, model, name, check } or null. */
  function thumbOf(State, day) {
    const c = day.cause;
    if (!c) return null;
    let key;
    try { key = day.d + '|' + day.outcome + '|' + day.how + '|' + State.today().now + '|' + c.id; } catch (e) { key = null; }
    if (key && memo.has(key)) return memo.get(key);
    let file = null, output = null;
    try { file = c.file ? State.file(c.file, day.d) : null; } catch (e) { file = null; }
    try { output = !file && c.kind === 'output' && State.output ? State.output(c.id, day.d) : null; } catch (e) { output = null; }
    const finding = findingOf(c, file, output);
    const checks = checksOf(State, c, file, day.d);
    const leadCheck = (finding && finding.numbers && finding.numbers.cause && finding.numbers.cause.check) || (finding && finding.checks && finding.checks[0]) || null;
    const spoke = checks.filter((t) => t.state === 'held' || t.state === 'unusual');
    spoke.sort((a, b) => (a.id === leadCheck ? -1 : b.id === leadCheck ? 1 : 0));
    let out = null;
    for (const t of spoke) {
      const kind = INSTRUMENT[t.id];
      if (!kind) continue;
      let model = null;
      if (kind === 'amount' && file) model = amountModel(file);
      else if (kind === 'share') model = shareModel(file, finding, checks);
      else if (kind === 'pair') model = pairModel(file, checks);
      else if ((kind === 'classifier' || kind === 'forest') && t.numbers) model = t.numbers;
      if (model) { out = { kind, model, check: t }; break; }
    }
    if (!out && leadCheck && INSTRUMENT[leadCheck] === 'amount' && file) { const m = amountModel(file); if (m) out = { kind: 'amount', model: m, check: { id: 'amount' } }; }
    if (!out) {
      // a written rule with no picture: its pictogram
      const t = spoke.find((x) => x.kind === 'written') || spoke[0] || (leadCheck ? { id: leadCheck } : null);
      if (t) out = { kind: 'rule', model: { rule: RULE_KINDS.indexOf(t.id) >= 0 ? t.id : 'rules' }, check: t };
    }
    if (out) { out.name = c.name; out.human = c.human; out.file = file; }
    if (key) memo.set(key, out);
    return out;
  }

  // ----------------------------------------------------------------------------------------- the drawings ----
  // Each draws into w x h pixels, anchored to fill the height it is given, and says less (never something different)
  // as the room shrinks. `tone` is bad (waits now), warn (unusual) or ink (decided).

  function drawAmount(m, w, h, tone, big) {
    const g = s('g');
    const n = w >= 56 || big ? m.list.length : Math.min(m.list.length, 14);
    const list = m.list.slice(-n);
    // the window the days before lived in: their rows and the ranges they were judged by
    const vals = [];
    list.forEach((x) => { vals.push(x.rows); if (x.judged) vals.push(x.judged[0], x.judged[1]); });
    if (m.judged) vals.push(m.judged[0], m.judged[1]);
    let lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    const span0 = Math.max(hi - lo, 1);
    lo -= span0 * .55; hi += span0 * .55;                    // a calm window: the usual in the middle
    const below = m.rows < lo, above = m.rows > hi;
    const lane = Math.max(7, Math.min(14, h * .2));           // the far lane beyond a break
    const gap = 6;
    let top = 3, bot = h - 3;
    if (below) bot = h - lane - gap; if (above) top = lane + gap;
    if (!below && !above) { lo = Math.min(lo, m.rows); hi = Math.max(hi, m.rows); }
    const markW = big ? 10 : tone === 'bad' ? 9 : 7;          // room at the right for the day's mark
    const x0 = 1, x1 = w - markW - 4;
    const step = (x1 - x0) / Math.max(1, list.length - 1);
    const X1 = (i) => x0 + i * step;
    const Y = (v) => bot - (v - lo) / (hi - lo || 1) * (bot - top);
    // the band each day was judged by, as steps
    let band = '';
    list.forEach((x, i) => { const j = x.judged || null; if (!j) return; const a = Math.max(x0, X1(i) - step / 2), b = Math.min(x1, X1(i) + step / 2); band += `M${r1(a)} ${r1(Y(j[1]))}H${r1(b)}V${r1(Y(j[0]))}H${r1(a)}Z`; });
    if (band) g.appendChild(s('path', { d: band, class: X + '-band' }));
    // the day's own band, under its mark
    const dx = w - markW / 2 - 2;
    if (m.judged && !below && !above) {
      const ya = Math.max(top, Math.min(bot, Y(m.judged[1]))), yb = Math.max(top, Math.min(bot, Y(m.judged[0])));
      g.appendChild(s('rect', { x: r1(dx - markW / 2), y: r1(ya), width: markW, height: r1(Math.max(1.5, yb - ya)), rx: 1, class: X + '-band ' + X + '-band-day' }));
    }
    // the rows, day by day
    g.appendChild(s('polyline', { points: list.map((x, i) => r1(X1(i)) + ',' + r1(Y(x.rows))).join(' '), class: X + '-line' }));
    // a far point: its lane, a break between
    let dy;
    if (below) {
      dy = h - lane / 2 - 1;
      g.appendChild(s('line', { x1: 0, x2: w, y1: r1(h - lane - gap / 2), y2: r1(h - lane - gap / 2), class: X + '-gapline' }));
      g.appendChild(breakMark(dx, h - lane - gap / 2 - 3, true));
      g.appendChild(s('line', { x1: 0, x2: w, y1: r1(dy), y2: r1(dy), class: X + '-floor' }));
    } else if (above) {
      dy = lane / 2 + 1;
      g.appendChild(s('line', { x1: 0, x2: w, y1: r1(lane + gap / 2), y2: r1(lane + gap / 2), class: X + '-gapline' }));
      g.appendChild(breakMark(dx, lane + gap / 2 - 3, true));
    } else dy = Y(m.rows);
    // from the last day to the day: the jump
    const last = list[list.length - 1];
    g.appendChild(s('line', { x1: r1(X1(list.length - 1)), y1: r1(Y(last.rows)), x2: r1(dx), y2: r1(dy), class: X + '-jump ' + X + '-t-' + tone }));
    g.appendChild(dayMark(dx, dy, tone, big ? 4.5 : markR(tone) - .4));
    return g;
  }

  function drawShare(m, w, h, tone, big) {
    const g = s('g');
    const laneH = big ? 22 : 15;
    const lanes = Math.max(1, Math.min(m.rows.length, big ? 3 : Math.floor((h - 6) / 19), 3));
    const show = m.rows.slice(0, lanes);
    // each lane its own scale, zoomed to its value and its range (the lanes are read one by one, not against each
    // other); a scale that does not start at none says so with a break at its left
    const R = big ? 8 : 5;
    const used = laneH * show.length + (show.length > 1 ? 4 : 0), t0 = (h - used) / 2;
    show.forEach((r, i) => {
      const cy = t0 + laneH * i + (i ? 4 : 0) + laneH / 2;
      let lo = Math.min(r.share, r.usual[0]), hi = Math.max(r.share, r.usual[1]);
      const span = Math.max(hi - lo, .005);
      lo = Math.max(0, lo - span * .22); hi = Math.min(1, hi + span * .22);
      const brk = lo > 0, L = brk ? 9 : 2;
      const x = (v) => L + (v - lo) / (hi - lo || 1) * (w - L - R);
      g.appendChild(s('line', { x1: L, x2: w - R + 3, y1: r1(cy), y2: r1(cy), class: X + '-track' }));
      if (brk) g.appendChild(breakMark(L - 4, cy - 1, false));
      const a = x(r.usual[0]), b = x(r.usual[1]);
      const bh = big ? 12 : i === 0 ? 10 : 6;
      g.appendChild(s('rect', { x: r1(Math.min(a, b - 2.5)), y: r1(cy - bh / 2), width: r1(Math.max(2.5, b - a)), height: bh, rx: 2, class: X + '-band ' + X + '-band-strong' }));
      const dx = x(r.share);
      g.appendChild(s('line', { x1: r1(dx < a ? a : b), x2: r1(dx), y1: r1(cy), y2: r1(cy), class: X + '-jump ' + X + '-t-' + tone }));
      g.appendChild(dayMark(dx, cy, tone, (big ? 4.2 : i === 0 ? markR(tone) : 2.4), i === 0));
    });
    return g;
  }

  function drawPair(m, w, h, tone, big) {
    const g = s('g');
    const cols = m.cols.slice(0, 5), rows = m.rows.slice(0, 4);
    const size = Math.max(4, Math.min((w - 2) / cols.length, (h - 2) / rows.length, big ? 26 : 13));
    const gx = (w - size * cols.length) / 2, gy = (h - size * rows.length) / 2;
    rows.forEach((r, i) => cols.forEach((c, j) => {
      const f = m.cells[r.value + '\u0000' + c.value];
      const x0 = gx + j * size, y0 = gy + i * size;
      g.appendChild(s('rect', { x: r1(x0 + 1), y: r1(y0 + 1), width: r1(size - 2), height: r1(size - 2), rx: 1.5, class: X + '-cell' + (f ? ' ' + X + '-cell-hit ' + X + '-t-' + tone : '') }));
      if (f) g.appendChild(s('rect', { x: r1(x0 - 1.5), y: r1(y0 - 1.5), width: r1(size + 3), height: r1(size + 3), rx: 3, class: X + '-ring ' + X + '-ring-sq' }));
    }));
    return g;
  }

  function drawClassifier(nb, w, h, tone, big) {
    const g = s('g');
    const L = 3, R = w - 3, cy = big ? h / 2 - 4 : Math.min(h / 2, h - (h >= 34 ? 16 : 6));
    const x = (v) => L + 5 + (v - .5) / .5 * (R - L - 10);
    const th = big ? 12 : 8;
    g.appendChild(s('rect', { x: L, y: r1(cy - th / 2), width: R - L, height: th, rx: th / 2, class: X + '-scale' }));
    if (known(nb.floor) && nb.floor > .5) g.appendChild(s('rect', { x: L, y: r1(cy - th / 2), width: r1(Math.max(th, x(nb.floor) - L + 2)), height: th, rx: th / 2, class: X + '-band ' + X + '-band-strong' }));
    [.6, .7, .8, .9].forEach((v) => g.appendChild(s('line', { x1: r1(x(v)), x2: r1(x(v)), y1: r1(cy - th / 2 + 2), y2: r1(cy + th / 2 - 2), class: X + '-notch' })));
    const dx = x(nb.auc);
    g.appendChild(s('rect', { x: L + 2, y: r1(cy - 1.25), width: r1(Math.max(0, dx - L - 2)), height: 2.5, rx: 1.25, class: X + '-fill ' + X + '-t-' + tone }));
    g.appendChild(dayMark(dx, cy, tone, big ? 4.5 : 3.4));
    if (h >= 34 || big) {
      // the scale's ends, in hundreds: a coin and every time
      g.appendChild(s('text', { x: L, y: r1(cy + th / 2 + 13), class: X + '-ax' }, ['50']));
      g.appendChild(s('text', { x: R, y: r1(cy + th / 2 + 13), class: X + '-ax', 'text-anchor': 'end' }, ['100']));
    }
    return g;
  }

  function drawForest(nb, w, h, tone, big) {
    const g = s('g');
    const scores = (nb.scores || []).filter(known);
    if (!scores.length) {
      // only the day's score and the line it had to pass are kept that day: the two, on one short track
      return drawLine2(nb, w, h, tone, big);
    }
    const vals = scores.concat([nb.score, nb.cut].filter(known));
    let lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    const pad = (hi - lo) * .05 || .02; lo -= pad; hi += pad;
    const markW = big ? 12 : 8;
    const x = (v) => 1 + (v - lo) / (hi - lo) * (w - 2 - markW / 2);
    const base = h - (big ? 4 : 2), topY = big ? 6 : 3;
    const bins = {};
    scores.forEach((v) => { const k = Math.round(v * 100); bins[k] = (bins[k] || 0) + 1; });
    const maxB = Math.max.apply(null, Object.values(bins).concat([1]));
    const bw = Math.max(1.2, x(.01) - x(0) - .8);
    Object.keys(bins).forEach((k) => { const hh = Math.max(1.2, bins[k] / maxB * (base - topY - 2)); g.appendChild(s('rect', { x: r1(x(k / 100) - bw / 2), y: r1(base - hh), width: r1(bw), height: r1(hh), rx: .5, class: X + '-bar' })); });
    g.appendChild(s('line', { x1: 0, x2: w, y1: base, y2: base, class: X + '-axis' }));
    if (known(nb.cut)) { const cx = x(nb.cut); g.appendChild(s('line', { x1: r1(cx), x2: r1(cx), y1: topY, y2: base, class: X + '-cut' })); }
    const tx = x(nb.score);
    g.appendChild(dayMark(tx, Math.max(topY + 5, base - (big ? 9 : 6)), tone, big ? 4.5 : 3.2));
    return g;
  }
  function drawLine2(nb, w, h, tone, big) {
    const g = s('g'), cy = h / 2, lo = Math.min(nb.cut, nb.score) - .05, hi = Math.max(nb.cut, nb.score) + .05;
    const x = (v) => 3 + (v - lo) / (hi - lo) * (w - 6);
    g.appendChild(s('line', { x1: 0, x2: w, y1: cy, y2: cy, class: X + '-track' }));
    g.appendChild(s('line', { x1: r1(x(nb.cut)), x2: r1(x(nb.cut)), y1: cy - 6, y2: cy + 6, class: X + '-cut' }));
    g.appendChild(dayMark(x(nb.score), cy, tone, big ? 4.5 : 3.2));
    return g;
  }

  // The written rules' pictograms: one family, drawn on a 24 grid with the icons' stroke, none an icon of the set.
  const RULE_ART = {
    // the file's columns: a header of three, the middle one moved
    schema: '<rect x="3" y="9" width="18" height="11" rx="2"/><path d="M9 9v11M15 9v11"/><rect x="9" y="3" width="6" height="5" rx="1" class="ct-hot"/>',
    // a stale file: a page with an old export's clock on it
    fresh: '<path d="M6 21h6M5 3h8l4 4v5"/><path d="M5 3v18"/><circle cx="17" cy="17" r="4.5" class="ct-hot"/><path d="M17 15v2.2l1.4 1" class="ct-hot"/>',
    // blanks: a grid of cells, one empty
    blanks: '<rect x="3" y="4" width="7" height="7" rx="1.5"/><rect x="14" y="4" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5" stroke-dasharray="2 2" class="ct-hot"/>',
    // a written rule broken: a row of a table struck through
    rules: '<rect x="3" y="4" width="18" height="4" rx="1"/><rect x="3" y="16" width="18" height="4" rx="1"/><rect x="3" y="10" width="18" height="4" rx="1" class="ct-hot"/><path d="M7 15l10-6" class="ct-hot"/>',
    // scope: the ring of what should be there, one outside
    scope: '<circle cx="10" cy="12" r="7"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="13" r="1"/><circle cx="8.5" cy="14.5" r="1"/><circle cx="20" cy="6" r="1.8" class="ct-hot"/>',
    // a needed link that is missing: two links apart
    needs: '<path d="M10 7H7a5 5 0 0 0 0 10h3"/><path d="M14 7h3a5 5 0 0 1 0 10h-3"/><path d="M12 4v3M12 17v3" class="ct-hot"/>',
    // due dates: a page of a calendar, a date past
    due: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M14 13l4 4M18 13l-4 4" class="ct-hot"/>',
    // reconciliation: two piles that should be the same, not
    reconcile: '<rect x="3" y="10" width="6" height="11" rx="1"/><rect x="15" y="4" width="6" height="17" rx="1" class="ct-hot"/><path d="M10.5 13h3M10.5 16h3"/>',
    // a value not declared: a tag, a new one beside it
    values: '<path d="M3 12V4h8l9 9-7 7z"/><circle cx="7.5" cy="8" r="1.3"/><path d="M19 3v5M16.5 5.5h5" class="ct-hot"/>',
    // the amount, where it is a written rule with no picture: three bars, one far off
    amount: '<path d="M4 20V10M9 20V9M14 20V10"/><path d="M19 20v-2" class="ct-hot"/><path d="M3 21h18"/>',
  };
  function drawRule(m, w, h, tone, big) {
    const size = Math.max(14, Math.min(big ? 44 : 30, h - 2, w - 4));
    const g = s('g', { class: X + '-rule ' + X + '-t-' + tone, transform: `translate(${r1((w - size) / 2)} ${r1((h - size) / 2)}) scale(${r1(size / 24 * 100) / 100})` });
    g.innerHTML = RULE_ART[m.rule] || RULE_ART.rules;
    return g;
  }

  const DRAW = { amount: drawAmount, share: drawShare, pair: drawPair, classifier: drawClassifier, forest: drawForest, rule: drawRule };
  const KIND_WORD = { amount: 'rows', share: 'share', pair: 'pair', classifier: 'rows told apart', forest: 'day as a whole', rule: 'written rule' };

  /** The accessible name: what the picture shows, in words (the sentences that are not on the screen). */
  function nameOf(t, App) {
    const Fmt = App.fmt, m = t.model;
    if (t.kind === 'amount') return `${t.name}: ${Fmt.n(m.rows)} rows; judged against ${m.judged ? Fmt.n(m.judged[0]) + ' to ' + Fmt.n(m.judged[1]) : 'the days before'}; the last ${m.list.length} days drawn.`;
    if (t.kind === 'share') return `${t.name}: ` + m.rows.slice(0, 3).map((r) => `${r.label} ${Fmt.pct(r.share)}, usually ${Fmt.pctRange(r.usual[0], r.usual[1])}`).join('; ') + '.';
    if (t.kind === 'pair') return `${t.name}: ${t.model.lead.said || ''}`;
    if (t.kind === 'classifier') return `${t.name}: a learned test told the day's rows from earlier days' ${Math.round(m.auc * 100)} times in 100; a coin, 50; shuffled labels ${Math.round((m.floor || .5) * 100)}.`;
    if (t.kind === 'forest') return `${t.name}: the day as a whole looks unlike ${known(m.higher) && known(m.days) ? Fmt.n(m.days - m.higher) + ' of ' + Fmt.n(m.days) : 'the'} days before (score ${m.score}, highest before ${m.cut}).`;
    return `${t.name}: a written rule held (${t.check && (t.check.plain || t.check.id)}).`;
  }
  /** Its number, for the hover card: one figure, the thing itself. */
  function numberOf(t, App) {
    const Fmt = App.fmt, m = t.model;
    if (t.kind === 'amount') return [Fmt.n(m.rows) + ' rows', m.judged ? Fmt.n(m.judged[0]) + '–' + Fmt.n(m.judged[1]) : null];
    if (t.kind === 'share') return [Fmt.pct(m.rows[0].share), Fmt.pctRange(m.rows[0].usual[0], m.rows[0].usual[1])];
    if (t.kind === 'pair') return [Fmt.n(m.lead.rows) + ' rows', m.lead.kind === 'pair' ? 'never seen' : '~' + Fmt.n(m.lead.predicted)];
    if (t.kind === 'classifier') return [Math.round(m.auc * 100) + ' in 100', 'coin 50'];
    if (t.kind === 'forest') return [String(m.score), 'highest ' + m.cut];
    return [null, null];                                       // a rule's own line (the card's title) says it
  }

  /** A thumbnail that draws itself at the size it is given, and again when that size changes. */
  function thumbEl(h, t, tone, App, big) {
    const label = nameOf(t, App);
    const el = h('span.' + X + '-pic' + (big ? '.' + X + '-pic-big' : ''), { role: 'img', 'aria-label': label, 'data-kind': t.kind, 'data-tone': tone });
    el.title = label;
    let w0 = 0, h0 = 0;
    const draw = () => {
      const w = Math.floor(el.clientWidth), hh = Math.floor(el.clientHeight);
      if (!w || !hh || (w === w0 && hh === h0)) return;
      w0 = w; h0 = hh;
      if (w < 26 || hh < 12) { el.replaceChildren(); el.setAttribute('data-empty', ''); return; }
      el.removeAttribute('data-empty');
      const svg = s('svg', { width: w, height: hh, viewBox: `0 0 ${w} ${hh}`, class: X + '-svg ' + X + '-t-' + tone, 'aria-hidden': 'true', focusable: 'false' });
      try { svg.appendChild(DRAW[t.kind](t.model, w, hh, tone, big)); } catch (e) { console.warn('cell-thumb', e); }
      el.replaceChildren(svg);
    };
    if (root.ResizeObserver) new root.ResizeObserver(draw).observe(el);
    root.requestAnimationFrame(draw);
    return el;
  }

  // -------------------------------------------------------------------------------------- the month's scale ----
  const lateMemo = new Map();
  function minutesBetween(a, b) { return (new Date(b).getTime() - new Date(a).getTime()) / 60000; }
  /** The month's longest wait between a day's files and its going out (or, today, the wait so far): the bars' scale. */
  function lateScale(State, month) {
    let key; try { key = month.month + '|' + State.today().now; } catch (e) { key = month.month; }
    if (lateMemo.has(key)) return lateMemo.get(key);
    let max = 0;
    (month.days || []).forEach((d) => {
      let c = null; try { c = State.cell(d.d); } catch (e) { c = null; }
      if (c && c.wentOut && known(c.wentOut.afterMinutes)) max = Math.max(max, c.wentOut.afterMinutes);
      if (d.outcome === 'waiting' && d.since) { try { max = Math.max(max, minutesBetween(d.since, State.now())); } catch (e) { /* no clock */ } }
    });
    lateMemo.set(key, max);
    return max;
  }

  // The decision's glyph before the bar: kept, filled, sent again, as is, a new level (the page's own where it has one).
  function howGlyph(h, Kit, how, sent) {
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

  // ----------------------------------------------------------------------------------------------- the cell ----
  const OFF = (t) => t && t.state && ['fine', 'toCome', 'notArrived', 'notBuilt'].indexOf(t.state) < 0;
  const TONE = (day) => (day.outcome === 'waiting' || day.tone === 'bad' ? 'bad' : day.outcome === 'unusual' ? 'warn' : 'ink');

  P.cell = function (ctx) {
    const { h, day, pieces, State, Kit, App } = ctx;
    if (ctx.small) return [pieces.top, pieces.glyph];
    const ticks = ctx.ticks || [];
    const arrived = ticks.length > 0;
    if (!arrived && !day.isToday) return [pieces.top, pieces.glyph];               // a day to come: its numeral alone
    let cell = null;
    try { cell = State.cell ? State.cell(day.d) : null; } catch (e) { cell = null; }
    const looked = ['waiting', 'kept', 'decided', 'unusual'].indexOf(day.outcome) >= 0;
    const tone = TONE(day);
    const body = h('span.' + X + '-body');

    let t = null, more = null;
    if (looked) { try { t = thumbOf(State, day); } catch (e) { console.warn('cell-thumb', e); t = null; } }
    if (t) {
      body.append(thumbEl(h, t, tone, App, false));
      // the label: the file's short name, whole or not at all; another file off that day as +N
      const others = new Set(ticks.filter(OFF).map((x) => x.id).filter((id) => !(day.cause && (id === day.cause.file || id === day.cause.id)))).size;
      const name = h('span.' + X + '-name', { 'aria-hidden': 'true' }, t.name);
      more = others ? h('span.' + X + '-more.num', { 'aria-hidden': 'true', title: others + ' more off that day' }, '+' + others) : null;
      body.append(h('span.' + X + '-lab', null, name));
      fitName(name);
    } else if (day.outcome === 'unjudged') {
      body.append(h('span.' + X + '-pic.' + X + '-unjudged', { role: 'img', 'aria-label': 'Not judged: nothing yet to judge the day against' }, Kit.icon('s-notjudged', { size: 16 })));
    }

    // the foot: a dim tick where the day went out on time; a bar as long as the wait, on the month's scale, where not
    const foot = h('span.' + X + '-foot');
    const max = lateScale(State, ctx.month);
    const waitingNow = day.outcome === 'waiting' && day.since;
    const after = cell && cell.wentOut && known(cell.wentOut.afterMinutes) ? cell.wentOut.afterMinutes : null;
    if (waitingNow || (after && after > 0)) {
      let mins = after;
      if (waitingNow) { try { mins = minutesBetween(day.since, State.now()); } catch (e) { mins = 0; } }
      const share = max > 0 ? Math.max(0, Math.min(1, mins / max)) : 0;
      const how = day.outcome === 'kept' ? 'kept' : day.how;
      if (how) foot.append(howGlyph(h, Kit, how, cell && cell.sentAgain > 0));
      const what = waitingNow ? `Waiting ${App.fmt.span ? App.fmt.span(mins) : Math.round(mins) + ' min'} so far` : `Went out ${App.fmt.span ? App.fmt.span(mins) : Math.round(mins) + ' min'} after its files came` + (day.how ? ', ' + (day.how === 'corrected' && cell && cell.sentAgain ? 'sent again' : HOW_WORD[day.how] || day.how) : '');
      const bar = h('span.' + X + '-late' + (waitingNow ? '.' + X + '-late-now' : ''), { role: 'img', 'aria-label': what + '; the longest this month is the whole width', title: what, style: { '--ct-late': share.toFixed(3) } },
        h('i.' + X + '-late-bar'));
      foot.append(bar);
      foot.setAttribute('data-late', '');
    } else if (cell && cell.wentOut) {
      foot.append(Kit.icon('check', { size: 12, cls: X + '-tick' }));
    }
    if (more) foot.append(more);
    if (foot.childNodes.length) body.append(foot);
    // today's word gives its line to the picture: the day is today by its ring, its brackets and the panel's head
    return [pieces.top, pieces.glyph, body];
  };

  /** A name shown whole or not at all: hidden where it does not fit the room it is given (the hover card has it). */
  function fitName(el) {
    const check = () => {
      if (!el.isConnected) return;
      el.hidden = false;
      const lab = el.parentNode;
      if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1 || (lab && lab.clientHeight < 12)) el.hidden = true;
    };
    if (root.ResizeObserver) {
      const ro = new root.ResizeObserver(() => { el.hidden = false; root.requestAnimationFrame(check); });
      root.requestAnimationFrame(() => { if (el.parentNode) ro.observe(el.parentNode); check(); });
    } else root.requestAnimationFrame(check);
  }

  // ------------------------------------------------------------------------------------------------ the key ----
  // The same small pictures, each with one word, over the weekdays. They are drawn as signs, not from any day.
  P.cellsHead = function (ctx) {
    if (ctx.mode !== 'calendar') return null;
    const { h, Kit } = ctx;
    const item = (art, word) => h('span.' + X + '-key-i', null, art, h('span', null, word));
    const sign = (inner) => { const svg = s('svg', { width: 22, height: 14, viewBox: '0 0 26 14', class: X + '-key-svg', 'aria-hidden': 'true' }); inner.forEach((x) => svg.appendChild(x)); return svg; };
    const keyMark = (x, y) => s('circle', { cx: x, cy: y, r: 2.2, class: X + '-key-m' });
    const rows = sign([s('rect', { x: 1, y: 3, width: 17, height: 4, rx: 1, class: X + '-band' }), s('polyline', { points: '1,5 5,4 9,6 13,5 17,5', class: X + '-line' }),
      breakMark(22, 8.5, true), keyMark(22, 12)]);
    const share = sign([s('line', { x1: 1, x2: 25, y1: 7, y2: 7, class: X + '-track' }), s('rect', { x: 14, y: 3, width: 8, height: 8, rx: 2, class: X + '-band ' + X + '-band-strong' }), keyMark(5, 7)]);
    const pairArt = sign([0, 1, 2].flatMap((j) => [0, 1].map((i) => s('rect', { x: 4 + j * 6.5, y: 1 + i * 6.5, width: 5, height: 5, rx: 1, class: X + '-cell' + (i === 1 && j === 2 ? ' ' + X + '-key-hit' : '') }))));
    const apart = sign([s('rect', { x: 1, y: 4, width: 24, height: 6, rx: 3, class: X + '-scale' }), s('rect', { x: 1, y: 4, width: 7, height: 6, rx: 3, class: X + '-band ' + X + '-band-strong' }), keyMark(17, 7)]);
    const whole = sign([[3, 4], [6, 8], [9, 6], [12, 3]].map((b) => s('rect', { x: b[0], y: 12 - b[1], width: 2, height: b[1], class: X + '-bar' })).concat([s('line', { x1: 15, x2: 15, y1: 2, y2: 12, class: X + '-cut' }), keyMark(21, 9)]));
    const rule = (() => { const svg = s('svg', { width: 14, height: 14, viewBox: '0 0 24 24', class: X + '-key-svg ' + X + '-rule', 'aria-hidden': 'true' }); svg.innerHTML = RULE_ART.rules; return svg; })();
    const late = h('span.' + X + '-late.' + X + '-key-late', { style: { '--ct-late': '.6' } }, h('i.' + X + '-late-bar'));
    return h('div.' + X + '-key', { role: 'note', 'aria-label': 'Key: rows against their usual band; a share outside its usual range; two values never seen together; rows a learned test told apart; the day as a whole unlike the days before; a written rule; how long a day waited to go out' },
      item(rows, 'Rows'), item(share, 'Share'), item(pairArt, 'Pair'), item(apart, 'Apart'), item(whole, 'Whole'), item(rule, 'Rule'), item(late, 'Wait'));
  };

  // ------------------------------------------------------------------------------------------ the hover card ----
  // The page's own card (Kit.hovercard): its picture becomes the cell's thumbnail, larger, and above it the file's
  // name and its number. The card's sentences stay for screen readers and a second look; they are set smaller.
  function decorate() {
    const card = doc.getElementById('k-hovercard');
    if (!card || !root.State || !root.App) return;
    const State = root.State, App = root.App, h = App.h || null;
    let watching = false;
    const fix = () => {
      if (!card.isConnected || card.querySelector('.' + X + '-hc')) return;
      card.removeAttribute('data-ct');
      const d = App.get ? App.get('hover:day') : null;
      if (!d) return;
      let day = null;
      try { day = (State.month(d.slice(0, 7)).days || []).find((x) => x.d === d); } catch (e) { day = null; }
      if (!day || !day.cause) return;
      let t = null; try { t = thumbOf(State, day); } catch (e) { t = null; }
      if (!t) return;
      const pic = card.querySelector('.k-hc-pic');
      const tone = TONE(day);
      const mk = App.h || root.Kit && root.Kit.h;
      const el = (tag, cls, txt) => { const e = doc.createElement(tag); e.className = cls; if (txt) e.textContent = txt; return e; };
      const wrap = el('div', X + '-hc');
      const head = el('div', X + '-hc-head');
      const num = numberOf(t, App);
      head.append(el('b', X + '-hc-name', t.name));
      if (num[0]) head.append(el('span', X + '-hc-num num ' + X + '-t-' + tone, num[0]));
      if (num[1]) head.append(el('span', X + '-hc-usual num', num[1]));
      const big = thumbEl(function (sel, attrs) { const parts = sel.split('.'); const e = doc.createElement(parts[0]); e.className = parts.slice(1).join(' '); Object.keys(attrs || {}).forEach((k) => e.setAttribute(k, attrs[k])); return e; }, t, tone, App, true);
      wrap.append(head, big);
      if (pic) pic.replaceWith(wrap); else { const top = card.querySelector('.k-hc-top'); if (top) top.after(wrap); else return; }
      card.setAttribute('data-ct', t.kind);
      void mk; void h;
    };
    if (!watching) { new root.MutationObserver(fix).observe(card, { childList: true }); watching = true; }
    fix();
  }
  // The card is made on the first hover: watch the body for it once, then watch the card itself.
  function waitCard() {
    if (doc.getElementById('k-hovercard')) { decorate(); return; }
    const mo = new root.MutationObserver(() => { if (doc.getElementById('k-hovercard')) { mo.disconnect(); decorate(); } });
    mo.observe(doc.body, { childList: true });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', waitCard); else waitCard();
})(window);
