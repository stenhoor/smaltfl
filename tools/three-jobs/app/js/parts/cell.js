// The day cell: a thumbnail of the day's finding. A day that needed a look shows, in its cell, a small picture of what
// was found, drawn from State.cell(d).lead (whose it is, which check, which kind of picture, its numbers), the same
// facts the Why section and the hover card read, so the three never disagree:
//   amount      the file's last days as a line on one smooth band, the range each day was judged by; the day's point
//               off it, ringed; a point far outside (an empty file) in its own lane under a dotted break
//   share       the value that moved: its usual range as a band on one lane, the day's share a ringed mark off it
//   pair        the two columns' values as a small grid, the cell never seen (or beyond what was predicted) lit
//   apart       a scale from a coin (50 in 100) to every time (100), the shuffled-label floor shaded, the day's mark
//   whole       the earlier days' scores as a quiet histogram, the highest before a line, the day's mark beyond it
//   keys        a reconciliation: the keys as a band, the rows as a bar, the day's mark where the rows end
//   any other written rule: a pictogram of that kind of rule, one family, in the same box and stroke
// The mark is the day's state as a shape and a colour: a solid pause disc for what waits now (rose, the largest mark
// on the calendar), a triangle for unusual (amber), a square for decided (pale ink). The pictures of a day that only
// went out unusual are drawn quiet (only their mark is strong), so at a squint today comes first, then the held days,
// then the unusual ones.
// Under the picture: the lead's short name (whole, on two lines where one is too short, or not at all) and "+N" for the
// other files off that day, on the same row. The foot: a dim tick where the day went out on its own; where it went out
// later, the decision's glyph, a bar as long as the wait (one scale for the month, never shorter than a day) and, on a
// held day only, how many outputs it held back (an hourglass and a number); today, the wait so far in rose, ending in
// an open arrowhead (still running).
// Also here: cellsFoot, the key at the calendar's foot (one real day of the month drawn larger, its parts named in a
// word each, then the kinds the month draws where they fit on one line), and card, the inside of a day's hover card
// (the same thumbnail larger, the name and the one number that matters). Every number from State; nothing typed in.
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

  /** The day's mark in its state's shape. Waits now: a solid rose disc with a pause cut out of it, the largest mark.
   *  Unusual: an amber triangle; decided: a pale square; each ringed. */
  function dayMark(x, y, tone, big) {
    const g = s('g', { class: X + '-mark' });
    if (tone === 'bad') {
      const R = big ? 10 : 8.7;
      g.appendChild(s('circle', { cx: r1(x), cy: r1(y), r: R, class: X + '-disc' }));
      const bw = R * .28, bh = R * .95;
      g.appendChild(s('rect', { x: r1(x - bw * 1.6), y: r1(y - bh / 2), width: r1(bw), height: r1(bh), rx: .5, class: X + '-cut-out' }));
      g.appendChild(s('rect', { x: r1(x + bw * .6), y: r1(y - bh / 2), width: r1(bw), height: r1(bh), rx: .5, class: X + '-cut-out' }));
      return g;
    }
    const r = big ? 4.2 : 3.2;
    g.appendChild(s('circle', { cx: r1(x), cy: r1(y), r: r1(r + 2.6), class: X + '-ring' }));
    if (tone === 'warn') g.appendChild(s('path', { d: `M${r1(x)} ${r1(y - r * 1.2)}L${r1(x + r * 1.15)} ${r1(y + r * .85)}L${r1(x - r * 1.15)} ${r1(y + r * .85)}Z`, class: X + '-m' }));
    else g.appendChild(s('rect', { x: r1(x - r * .85), y: r1(y - r * .85), width: r1(r * 1.7), height: r1(r * 1.7), rx: 1, class: X + '-m' }));
    return g;
  }
  const markHalf = (tone, big) => (tone === 'bad' ? (big ? 10 : 8.7) : (big ? 6.8 : 5.8));

  /** A smooth path through points (Catmull-Rom as cubic Béziers). */
  function smooth(pts) {
    if (!pts.length) return '';
    let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += `C${r1(c1[0])} ${r1(c1[1])} ${r1(c2[0])} ${r1(c2[1])} ${r1(p2[0])} ${r1(p2[1])}`;
    }
    return d;
  }
  /** A run of numbers evened out over three, so a judged range reads as one calm band. */
  const even = (xs) => xs.map((v, i) => { const a = xs[i - 1], b = xs[i + 1]; const k = [v, known(a) ? a : v, known(b) ? b : v]; return k.reduce((p, q) => p + q, 0) / 3; });

  // ------------------------------------------------------------------------------------------- the finding ----
  // From State.cell(d).lead first; where it gives no numbers to draw, from the file's own record, as Why chooses.
  const RULE_OF = { columns: 'schema', schema: 'schema', fresh: 'fresh', blanks: 'blanks', values: 'values', rules: 'rules', scope: 'scope', needs: 'needs', due: 'due', reconciled: 'reconcile', reconcile: 'reconcile', amount: 'amount' };
  const INSTRUMENT = { amount: 'amount', scope: 'amount', shares: 'share', values: 'share', pairs: 'pair', classifier: 'apart', forest: 'whole' };

  function learnedNumbers(State, about, d, id) {
    let list = null;
    try { list = about.kind === 'file' ? (State.file(about.id, d) || {}).learned : State.learned ? State.learned(about.id, d) : null; } catch (e) { list = null; }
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
    if (pic === 'share' && known(n.share) && n.usual) return { kind: 'share', model: { value: n.value, label: n.label, title: n.title, share: n.share, usual: n.usual } };
    if (pic === 'pair') { const m = pairOfFile(file, n); return m ? { kind: 'pair', model: m } : null; }
    if (pic === 'apart' && known(n.auc)) return { kind: 'apart', model: n };
    if (pic === 'whole' && known(n.score)) {
      const more = learnedNumbers(State, lead.about, d, 'forest');
      return { kind: 'whole', model: Object.assign({}, n, { scores: (more && more.scores) || null, cut: known(n.cut) ? n.cut : n.highest }) };
    }
    if (pic === 'reconciled' && known(n.rows) && known(n.keys) && n.keys > 0) return { kind: 'keys', model: n };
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
    }
    if (key) memo.set(key, out);
    return out;
  }

  // ----------------------------------------------------------------------------------------- the drawings ----
  // Each draws into w x h pixels and returns { g, at: { band, mark } }: where its usual band and its day's mark stand
  // across, for the key's labels. One stroke weight; the day's mark right-aligned where the picture is a series.

  function drawAmount(m, w, h, tone, big) {
    const g = s('g');
    const n = w >= 56 || big ? m.list.length : Math.min(m.list.length, 14);
    const list = m.list.slice(-n);
    const vals = [];
    list.forEach((x) => { vals.push(x.rows); if (x.judged) vals.push(x.judged[0], x.judged[1]); });
    if (m.judged) vals.push(m.judged[0], m.judged[1]);
    let lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    const span0 = Math.max(hi - lo, 1);
    lo -= span0 * .6; hi += span0 * .6;                        // a calm window: the usual in the middle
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
    // the range each day was judged by, evened into one smooth, light band
    const judged = list.map((x) => x.judged);
    if (judged.filter(Boolean).length >= 2) {
      const his = even(judged.map((j, i) => (j ? j[1] : list[i].rows))), los = even(judged.map((j, i) => (j ? j[0] : list[i].rows)));
      const upper = his.map((v, i) => [X1(i), Y(v)]), lower = los.map((v, i) => [X1(i), Y(v)]).reverse();
      const d = smooth(upper) + 'L' + r1(lower[0][0]) + ' ' + r1(lower[0][1]) + smooth(lower).replace(/^M[^C]*/, '') + 'Z';
      g.appendChild(s('path', { d, class: X + '-band' }));
    }
    g.appendChild(s('path', { d: smooth(list.map((x, i) => [X1(i), Y(x.rows)])), class: X + '-line' }));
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
        g.appendChild(s('rect', { x: r1(dx - 4), y: r1(ya), width: 8, height: r1(Math.max(2, yb - ya)), rx: 1.5, class: X + '-band' }));
      }
    }
    const last = list[list.length - 1];
    g.appendChild(s('line', { x1: r1(X1(list.length - 1)), y1: r1(Y(last.rows)), x2: r1(dx), y2: r1(dy), class: X + '-jump ' + X + '-t-' + tone }));
    g.appendChild(dayMark(dx, dy, tone, big));
    return { g, at: { band: x1 * .45, mark: dx } };
  }

  function drawShare(m, w, h, tone, big) {
    const g = s('g');
    const half = markHalf(tone, big);
    const L = half + 1, R = half + 1;
    const cy = r1(h / 2);
    let lo = Math.min(m.share, m.usual[0]), hi = Math.max(m.share, m.usual[1]);
    const span = Math.max(hi - lo, .005);
    lo = Math.max(0, lo - span * .3); hi = Math.min(1, hi + span * .3);
    const x = (v) => L + (v - lo) / (hi - lo || 1) * (w - L - R);
    let a = x(m.usual[0]), b = x(m.usual[1]);
    if (b - a < 4) { const c = (a + b) / 2; a = c - 2; b = c + 2; }
    let dx = x(m.share);
    // the mark stands visibly off its band: at least six pixels of air between them, on the side the value moved to
    const gapMin = half + 6;
    if (m.share < m.usual[0] && a - dx < gapMin) dx = Math.max(L, a - gapMin);
    if (m.share > m.usual[1] && dx - b < gapMin) dx = Math.min(w - R, b + gapMin);
    const bh = big ? 12 : Math.max(6, Math.min(10, h * .28));
    g.appendChild(s('line', { x1: 0, x2: w, y1: cy, y2: cy, class: X + '-track' }));
    g.appendChild(s('rect', { x: r1(a), y: r1(cy - bh / 2), width: r1(b - a), height: r1(bh), rx: 2, class: X + '-band ' + X + '-band-strong' }));
    g.appendChild(s('line', { x1: r1(dx < a ? a : b), x2: r1(dx), y1: cy, y2: cy, class: X + '-jump ' + X + '-t-' + tone }));
    g.appendChild(dayMark(dx, cy, tone, big));
    return { g, at: { band: (a + b) / 2, mark: dx } };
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

  const th0 = (big) => (big ? 10 : 8);
  function drawApart(nb, w, h, tone, big) {
    const g = s('g');
    const half = markHalf(tone, big);
    const L = half, R = w - half;
    const labels = h >= 34 || big;
    const cy = labels ? r1(Math.max(th0(big), h - 20)) : r1(h / 2);
    const x = (v) => L + (v - .5) / .5 * (R - L);
    const th = big ? 10 : 8;
    g.appendChild(s('rect', { x: 0, y: r1(cy - th / 2), width: w, height: th, rx: th / 2, class: X + '-scale' }));
    if (known(nb.floor) && nb.floor > .5) g.appendChild(s('rect', { x: 0, y: r1(cy - th / 2), width: r1(Math.max(th, x(nb.floor))), height: th, rx: th / 2, class: X + '-band ' + X + '-band-strong' }));
    [.6, .7, .8, .9].forEach((v) => g.appendChild(s('line', { x1: r1(x(v)), x2: r1(x(v)), y1: r1(cy - th / 2 + 2), y2: r1(cy + th / 2 - 2), class: X + '-notch' })));
    const dx = x(Math.max(.5, Math.min(1, nb.auc)));
    g.appendChild(dayMark(dx, cy, tone, big));
    if (labels) {
      g.appendChild(s('text', { x: 0, y: r1(cy + th / 2 + 13), class: X + '-ax' }, ['50']));
      g.appendChild(s('text', { x: w, y: r1(cy + th / 2 + 13), class: X + '-ax', 'text-anchor': 'end' }, ['100']));
    }
    return { g, at: { band: x(known(nb.floor) ? nb.floor : .5) / 2, mark: dx } };
  }

  function drawWhole(nb, w, h, tone, big) {
    const g = s('g');
    const half = markHalf(tone, big);
    const scores = (nb.scores || []).filter(known);
    const dx = w - INSET;
    if (!scores.length) {
      // only the day's score and the line it had to pass are kept: the two, on one short track
      const cy = h / 2, lo = Math.min(nb.cut, nb.score) - .05;
      const x = (v) => 2 + (v - lo) / (nb.score - lo || 1) * (dx - 2);
      g.appendChild(s('line', { x1: 0, x2: w, y1: cy, y2: cy, class: X + '-track' }));
      g.appendChild(s('line', { x1: r1(x(nb.cut)), x2: r1(x(nb.cut)), y1: cy - 6, y2: cy + 6, class: X + '-cut' }));
      g.appendChild(dayMark(x(nb.score), cy, tone, big));
      return { g, at: { band: x(nb.cut) / 2, mark: x(nb.score) } };
    }
    const vals = scores.concat([nb.score, nb.cut].filter(known));
    let lo = Math.min.apply(null, vals);
    const hi = Math.max.apply(null, vals);
    lo -= (hi - lo) * .04 || .02;
    const x = (v) => 1 + (v - lo) / (hi - lo || 1) * (dx - 1);
    const base = h - 1, topY = Math.max(2, h * .34);
    const bins = {};
    scores.forEach((v) => { const k = Math.round(v * 100); bins[k] = (bins[k] || 0) + 1; });
    const maxB = Math.max.apply(null, Object.values(bins).concat([1]));
    const bw = Math.max(1.2, x(.01) - x(0) - .8);
    const markY = base - half - 1;
    Object.keys(bins).forEach((k) => { const hh = Math.max(1.2, bins[k] / maxB * (base - topY)); g.appendChild(s('rect', { x: r1(x(k / 100) - bw / 2), y: r1(base - hh), width: r1(bw), height: r1(hh), rx: .5, class: X + '-bar' })); });
    g.appendChild(s('line', { x1: 0, x2: w, y1: base, y2: base, class: X + '-axis' }));
    if (known(nb.cut)) { const cx = x(nb.cut); g.appendChild(s('line', { x1: r1(cx), x2: r1(cx), y1: topY, y2: base, class: X + '-cut' })); }
    g.appendChild(dayMark(x(nb.score), markY, tone, big));
    return { g, at: { band: x(lo + (hi - lo) * .3), mark: x(nb.score) } };
  }

  function drawKeys(nb, w, h, tone, big) {
    // a reconciliation: as many rows as keys was the rule; the keys a band, the rows a bar that runs past it
    const g = s('g');
    const dx = w - INSET;
    const top = Math.max(nb.rows, nb.keys);
    const x = (v) => 1 + v / top * (dx - 1);
    const lh = big ? 10 : Math.max(5, Math.min(8, h * .2));
    const y1 = r1(h * .32), y2 = r1(h * .68);
    g.appendChild(s('rect', { x: 1, y: r1(y1 - lh / 2), width: r1(x(nb.keys) - 1), height: lh, rx: 2, class: X + '-band ' + X + '-band-strong' }));
    g.appendChild(s('line', { x1: r1(x(nb.keys)), x2: r1(x(nb.keys)), y1: r1(y1 - lh), y2: r1(y2 + lh / 2), class: X + '-cut' }));
    g.appendChild(s('rect', { x: 1, y: r1(y2 - lh / 2), width: r1(Math.max(2, x(nb.keys) - 1)), height: lh, rx: 2, class: X + '-pile' }));
    g.appendChild(s('rect', { x: r1(x(nb.keys)), y: r1(y2 - lh / 2), width: r1(Math.max(2, dx - x(nb.keys))), height: lh, rx: 2, class: X + '-pile ' + X + '-pile-over' }));
    g.appendChild(dayMark(dx, y2, tone, big));
    return { g, at: { band: x(nb.keys) / 2, mark: dx } };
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

  const DRAW = { amount: drawAmount, share: drawShare, pair: drawPair, apart: drawApart, whole: drawWhole, keys: drawKeys, rule: drawRule };

  /** The accessible name: what the picture shows, in words (the sentences that are not on the screen). */
  function nameOf(t, App) {
    const F = App.fmt, m = t.model, who = t.full || t.name;
    if (t.kind === 'amount') return `${who}: ${F.n(m.rows)} rows, judged against ${m.judged ? F.n(m.judged[0]) + ' to ' + F.n(m.judged[1]) : 'the days before'}; the last ${m.list.length} days drawn.`;
    if (t.kind === 'share') return `${who}: ${m.label || m.value} ${F.pct(m.share)}, usually ${F.pctRange(m.usual[0], m.usual[1])}.`;
    if (t.kind === 'pair') return `${who}: two values seen together that ${m.lead && m.lead.neverIn ? 'were never seen together before' : 'are rarely seen together'}.`;
    if (t.kind === 'apart') return `${who}: a learned test told the day's rows from earlier days' ${Math.round(m.auc * 100)} times in 100; a coin, 50.`;
    if (t.kind === 'whole') return `${who}: the day as a whole looks unlike the days before (score ${m.score}, highest before ${m.cut}).`;
    if (t.kind === 'keys') return `${who}: ${F.n(m.rows)} rows for ${F.n(m.keys)} keys; one row a key is the rule.`;
    return `${who}: a written rule held (${(t.check && (t.check.plain || t.check.id)) || t.model.rule}).`;
  }
  /** Its number, for the hover card: the one figure that matters, and what it was set against. */
  function numberOf(t, App) {
    const F = App.fmt, m = t.model;
    if (t.kind === 'amount') return [F.n(m.rows) + ' rows', m.judged ? 'usual ' + F.n(m.judged[0]) + '–' + F.n(m.judged[1]) : null];
    if (t.kind === 'share') return [(m.label || m.value) + ' ' + F.pct(m.share), 'usual ' + F.pctRange(m.usual[0], m.usual[1])];
    if (t.kind === 'pair') return [m.lead && known(m.lead.rows) ? F.n(m.lead.rows) + ' rows' : null, m.lead && m.lead.neverIn ? 'never seen' : null];
    if (t.kind === 'apart') return [Math.round(m.auc * 100) + ' in 100', '50 = chance'];
    if (t.kind === 'whole') return [String(m.score), 'highest ' + m.cut];
    if (t.kind === 'keys') return [F.n(m.rows) + ' rows', F.n(m.keys) + ' keys'];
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
      try { out = DRAW[t.kind](t.model, w, hh, tone, !!opt.big); svg.appendChild(out.g); } catch (e) { if (root.console) root.console.warn('cell', e); }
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
  function lateScale(State, month) {
    let key; try { key = month.month + '|' + State.today().now; } catch (e) { key = month.month; }
    if (lateMemo.has(key)) return lateMemo.get(key);
    let max = DAY;
    (month.days || []).forEach((d) => {
      let c = null; try { c = State.cell(d.d); } catch (e) { c = null; }
      if (c && c.wentOut && known(c.wentOut.afterMinutes)) max = Math.max(max, c.wentOut.afterMinutes);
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

  // ----------------------------------------------------------------------------------------------- the cell ----
  const OFF = (t) => t && t.state && ['fine', 'toCome', 'notArrived', 'notBuilt'].indexOf(t.state) < 0;
  const TONE = (day) => (day.outcome === 'waiting' || day.tone === 'bad' ? 'bad' : day.outcome === 'unusual' ? 'warn' : 'ink');
  const LOOKED = { waiting: 1, kept: 1, decided: 1, unusual: 1 };
  const cellOf = (State, d) => { try { return State.cell ? State.cell(d) : null; } catch (e) { return null; } };

  /** What a day's foot says, as facts: how long it waited (minutes, and whether it still does), what it held back. */
  function footFacts(State, day, cell) {
    const now = day.outcome === 'waiting' && !!day.since;
    let mins = cell && cell.wentOut && known(cell.wentOut.afterMinutes) ? cell.wentOut.afterMinutes : null;
    if (now) { try { mins = minutesBetween(day.since, State.now()); } catch (e) { mins = 0; } }
    const hb = cell && cell.heldBack;
    const held = hb && hb.state && hb.n > 0 ? hb.n : 0;
    return { now, mins, late: now || (mins && mins > 0), held, how: day.outcome === 'kept' ? 'kept' : day.how, sent: !!(cell && cell.sentAgain > 0), went: !!(cell && cell.wentOut) };
  }

  /** The wait as a bar on the month's scale (today: in rose, ending in an open arrowhead), with the words on demand. */
  function lateBar(h, App, f, max) {
    const share = max > 0 ? Math.max(0, Math.min(1, f.mins / max)) : 0;
    const span = App.fmt.span ? App.fmt.span(f.mins) : Math.round(f.mins) + ' min';
    const what = f.now ? `Waiting ${span} so far` : `Went out ${span} after its files came` + (f.how ? ', ' + (f.how === 'corrected' && f.sent ? 'sent again' : HOW_WORD[f.how] || f.how) : '');
    return h('span.' + X + '-late' + (f.now ? '.' + X + '-late-now' : ''), { role: 'img', 'aria-label': what + '; the whole width is the month’s longest wait, or a day', style: { '--ct-late': share.toFixed(4) } },
      h('i.' + X + '-late-bar'));
  }
  /** What a held day held back: an hourglass and how many outputs. */
  function heldMark(h, Kit, n, now) {
    return h('span.' + X + '-held.num' + (now ? '.' + X + '-held-now' : ''), { role: 'img', 'aria-label': `${n} output${n === 1 ? '' : 's'} ${now ? 'wait' : 'held back'}` },
      Kit.icon('hourglass', { size: 12 }), h('span', { 'aria-hidden': 'true' }, String(n)));
  }

  /** How many other files were off that day beside the lead's (each counted once; the steps that read them are what
   *  they reach, not more findings). The cell and the hover card say the same number. */
  function othersOf(cell, ticks, t, day) {
    const leadFile = t && t.about && t.about.kind === 'file' ? 1 : 0;
    if ((!ticks || ticks.length <= 20) && cell && cell.off && cell.off.files) return Math.max(0, cell.off.files.n - leadFile);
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
      const more = others ? h('span.' + X + '-more.num', { 'aria-hidden': 'true' }, '+' + others) : null;
      body.append(h('span.' + X + '-lab', null, name, more ? ' ' : null, more));
      fitName(body, name, more);
    } else if (day.outcome === 'unjudged') {
      body.append(h('span.' + X + '-pic.' + X + '-unjudged', { role: 'img', 'aria-label': 'Not judged: nothing yet to judge the day against' }, Kit.icon('s-notjudged', { size: 16 })));
    }

    const foot = h('span.' + X + '-foot');
    const f = footFacts(State, day, cell);
    if (f.late) {
      if (f.how && !f.now) foot.append(howGlyph(Kit, f.how, f.sent));
      foot.append(lateBar(h, App, f, lateScale(State, ctx.month)));
      if (f.held) foot.append(heldMark(h, Kit, f.held, f.now));
      foot.setAttribute('data-late', '');
    } else if (f.went) {
      foot.append(Kit.icon('check', { size: 12, cls: X + '-tick' }));
    }
    if (foot.childNodes.length) body.append(foot);
    return [pieces.top, pieces.glyph, body];
  };

  /** The name shown whole, the picture kept: the name and "+N" on one line; else on two, broken at the spaces, where
   *  the picture keeps its room; else the name alone with "+N" at the foot's end; else (a short cell) the picture
   *  alone, "+N" at the foot where it fits. Never broken inside a word, never cut short: the hover card has it all. */
  const PIC_MIN = 20;
  function fitName(body, name, more) {
    const lab = name.parentNode;
    const check = () => {
      if (!body.isConnected) return;
      const pic = body.querySelector('.' + X + '-pic'), foot = body.querySelector('.' + X + '-foot');
      lab.hidden = false; name.hidden = false; lab.removeAttribute('data-two');
      if (more && more.parentNode !== lab) lab.append(more);
      const fits = () => lab.scrollWidth <= lab.clientWidth + 1 && name.scrollWidth <= name.clientWidth + 1 && lab.scrollHeight <= lab.clientHeight + 2;
      const room = () => !pic || pic.clientHeight >= PIC_MIN;
      const footFits = () => !foot || foot.scrollWidth <= foot.clientWidth + 1;
      if (fits() && room()) return;
      if (pic && pic.clientHeight >= PIC_MIN + 16) {
        lab.setAttribute('data-two', '');
        if (fits() && room()) return;
        lab.removeAttribute('data-two');
      }
      if (more && foot) {
        foot.append(more);
        if (fits() && room() && footFits()) return;
        lab.append(more);
      }
      lab.hidden = true;
      if (more && foot) { foot.append(more); if (!footFits()) lab.append(more); }
    };
    if (root.ResizeObserver) {
      let w0 = -1, h0 = -1;
      const ro = new root.ResizeObserver(() => {
        if (body.clientWidth === w0 && body.clientHeight === h0) return;
        w0 = body.clientWidth; h0 = body.clientHeight;
        root.requestAnimationFrame(check);
      });
      root.requestAnimationFrame(() => { ro.observe(body); check(); });
    } else root.requestAnimationFrame(check);
  }

  // ------------------------------------------------------------------------------------------------ the key ----
  // At the calendar's foot: one real day of the month drawn larger (today where it waits, else the latest day that
  // held something back, else the latest that needed a look), its parts named in a word each; then the small signs
  // of the kinds of picture the month draws, where all of them fit on the same line.
  const KIND_WORD = { amount: 'Rows', share: 'Share', pair: 'Pair', apart: 'Apart', whole: 'Whole', keys: 'Keys', rule: 'Rule' };
  const KIND_SAID = { amount: 'rows against their usual band', share: 'a share outside its usual range', pair: 'two values seen together that should not be', apart: 'rows a learned test told apart from earlier days’', whole: 'the day as a whole unlike the days before', keys: 'rows that should be one a key', rule: 'a written rule' };

  function sign(kind) {
    const svg = s('svg', { width: 22, height: 14, viewBox: '0 0 22 14', class: X + '-key-svg', 'aria-hidden': 'true' });
    const mk = (x, y) => s('circle', { cx: x, cy: y, r: 2.4, class: X + '-key-m' });
    const add = (list) => list.forEach((x) => svg.appendChild(x));
    if (kind === 'amount') add([s('path', { d: 'M1 3.5C5 2.5 9 4.5 14 3.5V8.5C9 9.5 5 7.5 1 8.5Z', class: X + '-band' }), s('path', { d: 'M1 6C5 5 9 7 14 6', class: X + '-line' }), mk(19, 11)]);
    else if (kind === 'share') add([s('line', { x1: 0, x2: 22, y1: 7, y2: 7, class: X + '-track' }), s('rect', { x: 11, y: 3, width: 7, height: 8, rx: 2, class: X + '-band ' + X + '-band-strong' }), mk(4, 7)]);
    else if (kind === 'pair') [0, 1, 2].forEach((j) => [0, 1].forEach((i) => svg.appendChild(s('rect', { x: 3 + j * 6, y: 1 + i * 6.5, width: 5, height: 5, rx: 1, class: X + '-cell' + (i === 1 && j === 2 ? ' ' + X + '-key-hit' : '') }))));
    else if (kind === 'apart') add([s('rect', { x: 0, y: 4, width: 22, height: 6, rx: 3, class: X + '-scale' }), s('rect', { x: 0, y: 4, width: 7, height: 6, rx: 3, class: X + '-band ' + X + '-band-strong' }), mk(15, 7)]);
    else if (kind === 'whole') add([[2, 4], [5, 8], [8, 6], [11, 3]].map((b) => s('rect', { x: b[0], y: 13 - b[1], width: 2, height: b[1], class: X + '-bar' })).concat([s('line', { x1: 14, x2: 14, y1: 2, y2: 13, class: X + '-cut' }), mk(19, 10)]));
    else if (kind === 'keys') add([s('rect', { x: 1, y: 2.5, width: 9, height: 4, rx: 1.5, class: X + '-band ' + X + '-band-strong' }), s('line', { x1: 1, x2: 18, y1: 10, y2: 10, class: X + '-line' }), mk(18, 10)]);
    else { svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('width', 14); svg.classList.add(X + '-rule'); svg.innerHTML = RULE_ART.rules.replace(/\/>/g, ' vector-effect="non-scaling-stroke"/>'); }
    return svg;
  }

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
      parts.push(h('span.' + X + '-key-part.' + X + '-key-wait', null, h('span.' + X + '-foot', null, pick.f.how && !pick.f.now ? howGlyph(Kit, pick.f.how, pick.f.sent) : null, bar), lbl('Wait')));
      if (pick.f.held) parts.push(h('span.' + X + '-key-part', null, h('span.' + X + '-foot', null, heldMark(h, Kit, pick.f.held, pick.f.now)), lbl('Held')));
    }
    const said = `Key, drawn from ${pick.d.label}: the usual band and what was found, ` + (pick.f.late ? 'how long the day waited to go out (the whole width is the month’s longest wait, or a day)' + (pick.f.held ? ', how many outputs it held back' : '') : '') + '.';
    const specimen = h('div.' + X + '-key-day', { 'data-tone': tone, role: 'img', 'aria-label': said }, parts);

    // the kinds the month draws, a sign and a word each; all on the line, or none
    const kinds = [];
    facts.forEach((x) => { if (kinds.indexOf(x.t.kind) < 0) kinds.push(x.t.kind); });
    const order = ['amount', 'share', 'pair', 'apart', 'whole', 'keys', 'rule'];
    kinds.sort((a, b) => order.indexOf(a) - order.indexOf(b));
    const signs = h('div.' + X + '-key-kinds', { role: 'note', 'aria-label': 'Pictures: ' + kinds.map((k) => KIND_SAID[k]).join('; ') + '.' },
      kinds.map((k) => h('span.' + X + '-key-i', null, sign(k), h('span', { 'aria-hidden': 'true' }, KIND_WORD[k]))));
    const wrap = h('div.' + X + '-key', null, specimen, signs);
    const fit = () => { signs.hidden = false; if (signs.scrollHeight > signs.clientHeight + 2 || signs.scrollWidth > signs.clientWidth + 1) signs.hidden = true; };
    if (root.ResizeObserver) { const ro = new root.ResizeObserver(() => root.requestAnimationFrame(fit)); root.requestAnimationFrame(() => { ro.observe(wrap); fit(); }); }
    return wrap;
  };

  // ------------------------------------------------------------------------------------------ the hover card ----
  // The inside of a day's hover card (home.js dayCard, ctx.cell is State.cell(d)): the day and its one word; the
  // name and the one number with what it was set against; the same thumbnail, larger; how long it waited and what it
  // held back. A day with nothing to draw keeps the page's own card.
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
    const head = h('div.' + X + '-hc-head', { title: t.said || '' }, Kit.icon(icon, { size: 14 }), h('b.' + X + '-hc-name', null, t.full || t.name),
      ((n) => (n ? h('span.' + X + '-more.num', { title: n + ' more file' + (n === 1 ? '' : 's') + ' off that day' }, '+' + App.fmt.n(n)) : null))(othersOf(cell, null, t, day)));
    const figs = h('div.' + X + '-hc-figs', null, num[0] ? h('span.' + X + '-hc-num.num.' + X + '-t-' + tone, null, num[0]) : null, num[1] ? h('span.' + X + '-hc-usual.num', null, num[1]) : null);
    const big = thumbEl(h, t, tone, App, { big: true });
    const f = footFacts(State, day, cell);
    let foot = null;
    if (f.late) {
      const span = App.fmt.span ? App.fmt.span(f.mins) : Math.round(f.mins) + ' min';
      foot = h('div.' + X + '-foot.' + X + '-hc-foot', { 'data-late': '' }, f.how && !f.now ? howGlyph(Kit, f.how, f.sent) : null, lateBar(h, App, f, lateScale(State, State.month(day.d.slice(0, 7)))),
        h('span.' + X + '-hc-span.num', null, span), f.held ? heldMark(h, Kit, f.held, f.now) : null);
    }
    return [top, h('div.' + X + '-hc', { 'data-tone': tone }, head, figs, big, foot)];
  };
})(window);
