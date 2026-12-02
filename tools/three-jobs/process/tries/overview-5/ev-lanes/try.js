/*
 * ev-lanes: the open file's column of the expanded day, every check on one scale.
 *
 * The day's calm lane (parts/calm.js) draws each FILE as a mark by how much of its room toward speaking the day used.
 * This draws the same one level down, for the open file's CHECKS:
 *
 *   THE LANES     each measured check (State.room: the rows, each written band, the whole day, told apart) is a lane on
 *                 one shared scale, from the usual at the left to the line where the check speaks. The line is drawn
 *                 once, down through every lane, and named by what crossing it does: a solid stretch where crossing
 *                 holds the day, a dashed one where it only warns. The mark stands at `used`; a bar from the usual to
 *                 it shows how much room the day took. A check that spoke stands past the line in its state's colour
 *                 with its glyph; one far past (an empty file's rows, twenty times past) stands beyond a break. At the
 *                 right, the check's own number in its own unit ("0 of 1,437", "2.2% of 5%", "0.60 of 0.68", "71 in
 *                 100").
 *   NO FIGURE     a check the record has no figure for is never a lane: one that spoke is a row with its glyph and its
 *                 count ("1,438 missing"); the ones that passed are a run of chips, a glyph and a short name each; the
 *                 ones with nothing to judge are one chip and a count.
 *   ORDER         what stopped the day, what is unusual, then the rest by how close each came, then not judged.
 *   A CHECK       a press opens it in place: its own scale drawn larger with the ends in its unit, and at most four
 *                 short lines from the record (what it looks for, what it found).
 *   COLUMNS       each coded column's values in the same grammar: a value a lane of its own from nothing, its usual a
 *                 soft band, the day a mark; the moved or bad values first, three a column. A column Why draws beside
 *                 it for this file is left out (never the same picture twice).
 *   ROWS          its first rows, only where the data carries them; the values a check spoke of in bold.
 *   MONTH         its month as a strip of states, the day ringed.
 *
 * At rest there are no sentences: names of three words at most, glyphs, numbers and pictures. Every number comes from
 * State (STATE.md); nothing is typed in. Drawn in HTML and CSS, so it follows its column's width without measuring and
 * comes to rest at once. Styles: try.css, classes prefixed evl-.
 */
(function (root) {
  'use strict';
  const P = root.OverviewParts = root.OverviewParts || {};
  const X = 'evl';
  const opened = {};                                   // the check open, by day and file, kept across redraws
  const MINUS = '−';

  // where a room figure stands on the shared scale, as a share of the track: the line at 70%, half again past it at
  // 84%, a break, and the far side for anything further
  const LINE = 70, PAST = 84, BREAK = 87, FAR0 = 90, FAR1 = 97;
  function at(u) {
    if (!(u > 0)) return 0;
    if (u <= 1) return u * LINE;
    if (u <= 1.5) return LINE + (u - 1) / 0.5 * (PAST - LINE);
    return FAR0 + Math.min(1, Math.log10(u / 1.5) / Math.log10(100 / 1.5)) * (FAR1 - FAR0);
  }

  const known = (x) => x !== null && x !== undefined && !Number.isNaN(x);
  const n0 = (v) => Math.round(v).toLocaleString('en-US');
  function pct(v) {
    const p = v * 100;
    if (p === 0) return '0%';
    if (Math.abs(p) >= 10) return Math.round(p) + '%';
    if (Math.abs(p) >= 1) return (Math.round(p * 10) / 10) + '%';
    return (Math.round(p * 100) / 100) + '%';
  }
  const two = (v) => (Math.round(v * 100) / 100).toFixed(2);

  P.evidence = function (ctx) {
    const { h, State, Kit } = ctx;
    const file = ctx.file;
    if (!file) return null;
    const id = ctx.id, d = ctx.date;
    const key = d + '|' + id;
    const tests = (State.tests(id, d) || []).filter((t) => t.mode !== 'off' && t.state !== 'off');
    const room = State.room(id, d) || [];
    const now = file.tone === 'bad';
    const noun = (file.noun && file.noun.many) || 'rows';

    // ------------------------------------------------------------------------------------------------ the head ----
    const head = h('div.ov-ev-head.' + X + '-head', null, Kit.icon('s-file', { size: 16 }),
      h('h3.ov-ev-name', { id: 'ov-ev-name' }, file.name),
      file.flowName ? h('span.ov-ev-flow', null, file.flowName) : null,
      Kit.state.thing(file, { size: 'sm', now }),
      typeof ctx.toCause === 'function' ? Kit.link(ctx.day.cause.short || ctx.day.cause.name, { icon: 'arrow-left', act: 'ev-cause', onClick: ctx.toCause }) : null);

    // ------------------------------------------------------------------------------------ the checks, in order ----
    const toneOf = (t) => (t.state === 'held' ? (now ? 'bad' : 'ink') : t.state === 'unusual' ? 'warn' : 'calm');
    const glyphOf = (t) => (t.state === 'held' ? 's-paused' : t.state === 'unusual' ? 's-unusual' : t.state === 'notJudged' ? 's-notjudged' : 's-normal');
    const rank = (t) => (t.state === 'held' ? 0 : t.state === 'unusual' ? 1 : t.state === 'passed' ? 2 : 3);
    const lanes = [], rows = [], chips = [], none = [];
    tests.forEach((t) => {
      if (t.state === 'notJudged' || t.state === 'notArrived') { none.push(t); return; }
      const mine = room.filter((r) => r.check === t.id && known(r.used));
      if (mine.length) mine.forEach((r) => lanes.push({ t, r }));
      else if (t.state === 'held' || t.state === 'unusual') rows.push({ t });
      else chips.push(t);
    });
    // the lanes and the rows that spoke, in one order: held, unusual, then the rest by how close
    const spoke = lanes.concat(rows).sort((a, b) => rank(a.t) - rank(b.t) || (b.r ? b.r.used : -1) - (a.r ? a.r.used : -1));

    const evidenceOf = (t) => { const c = (file.checks || []).find((x) => x.id === t.id); return (c && c.evidence) || []; };

    /** A room figure in its own unit, and the scale's two ends in that unit for the larger drawing. */
    function unitOf(r) {
      const m = r.numbers || {};
      if (r.check === 'amount') {
        const below = m.rows < m.expected;
        const lim = m.expected * (1 + (below ? -1 : 1) * (m.limit || 0.05));
        return { num: n0(m.rows) + ' of ' + n0(m.expected), big: n0(m.rows), lo: n0(m.expected), hi: n0(lim), unit: noun };
      }
      if (r.check === 'values') {
        const fromZero = !(m.low > 0);
        return { num: pct(m.share) + ' of ' + pct(fromZero ? m.high : m.low), big: pct(m.share), lo: fromZero ? '0%' : pct(1), hi: pct(fromZero ? m.high : m.low), sub: m.label, unit: m.label };
      }
      if (r.check === 'forest') {
        // two places, or three where two would print the score and its cut the same (CMDB on Sun Mar 17: 0.570 of 0.569)
        const f = two(m.score) === two(m.cut) ? (v) => v.toFixed(3) : two;
        return { num: f(m.score) + ' of ' + f(m.cut), big: f(m.score), lo: f(m.middle), hi: f(m.cut), unit: 'score' };
      }
      if (r.check === 'classifier') return { num: Math.round(m.auc * 100) + ' in 100', big: String(Math.round(m.auc * 100)), lo: '50', hi: String(Math.round((m.needs || 0.7) * 100)), unit: 'in 100' };
      return { num: Math.round(r.used * 100) + '%', big: Math.round(r.used * 100) + '%', lo: '0', hi: '100%', unit: '' };
    }
    /** The count a check with no figure says, where it spoke. */
    function countOf(t) {
      const ev = evidenceOf(t);
      if (t.id === 'scope' && file.scope && file.scope.missing) return { big: n0(file.scope.missing), unit: 'missing' };
      const f = t.numbers && t.numbers.found && t.numbers.found[0];
      if (f && known(f.rows)) return { big: n0(f.rows), unit: noun };
      if (f && known(f.share) && known(f.expected)) return { big: (f.share < f.expected ? MINUS : '+') + Math.round(Math.abs(known(f.by) ? f.by : f.share - f.expected) * 100) + ' pt', unit: f.label || '', sub: f.label || null };
      return { big: String(ev.length || 1), unit: ev.length === 1 ? 'finding' : 'found' };
    }

    /** What a press opens: the check's numbers larger, and up to four short lines from the record. */
    function detailOf(t, r, u) {
      const lines = [];
      if (t.says) lines.push(['look', t.says]);
      evidenceOf(t).forEach((e) => { if (e.said) lines.push(['said', e.said]); if (e.detail) lines.push(['detail', e.detail]); });
      if (!evidenceOf(t).length && t.said) lines.push(['said', t.said]);
      if (t.nothing) lines.push(['detail', t.nothing]);
      const pic = r ? bigLane(t, r, u) : u ? h('div.' + X + '-big', null, h('span.' + X + '-bignum', { 'data-tone': toneOf(t) }, Kit.icon(glyphOf(t), { size: 16 }), u.big), h('span.' + X + '-bigunit', null, u.unit)) : null;
      return [pic, h('ul.' + X + '-lines', null, lines.slice(0, 4).map(([k, s]) => h('li', { 'data-k': k }, s)))];
    }
    function bigLane(t, r, u) {
      const tone = toneOf(t), x = at(r.used);
      return h('div.' + X + '-bigl', { 'data-tone': tone },
        h('div.' + X + '-bignum', { 'data-tone': tone }, t.state === 'passed' ? null : Kit.icon(glyphOf(t), { size: 16 }), u.big, h('span.' + X + '-bigunit', null, u.unit)),
        h('div.' + X + '-bigtrack', null,
          h('span.' + X + '-fill', { style: { width: Math.min(x, PAST) + '%' } }),
          r.used > 1.5 ? h('span.' + X + '-fill.' + X + '-fill-far', { style: { left: FAR0 + '%', width: Math.max(0, x - FAR0) + '%' } }) : null,
          r.used > 1.5 ? h('span.' + X + '-brk', { style: { left: BREAK + '%' } }) : null,
          h('span.' + X + '-line', { 'data-mode': t.mode, style: { left: LINE + '%' } }),
          h('span.' + X + '-mk', { style: { left: x + '%' } }),
          r.used > 1.5 ? h('span.' + X + '-end', { style: { left: x + '%' } }, '×' + n0(r.used)) : null,
          h('span.' + X + '-end.' + X + '-end-lo', null, u.lo),
          h('span.' + X + '-end', { style: { left: LINE + '%' } }, u.hi)));
    }

    // one check open at a time; its detail opens in place, under it
    const toggles = [];
    function wire(btn, panel, cid) {
      btn.setAttribute('aria-expanded', 'false');
      const pid = X + '-d-' + id + '-' + cid;
      panel.id = pid;
      btn.setAttribute('aria-controls', pid);
      panel.hidden = true;
      const set = (on) => { btn.setAttribute('aria-expanded', on ? 'true' : 'false'); panel.hidden = !on; };
      toggles.push({ cid, set });
      btn.addEventListener('click', () => {
        const on = btn.getAttribute('aria-expanded') !== 'true';
        toggles.forEach((x) => x.set(false));
        set(on);
        opened[key] = on ? cid : null;
      });
    }

    const modes = new Set(spoke.filter((x) => x.r).map((x) => x.t.mode));
    const laneEls = spoke.map((x, i) => {
      const t = x.t, r = x.r, tone = toneOf(t);
      const cid = t.id + (r && r.numbers && r.numbers.rule ? ':' + r.numbers.rule : '') + ':' + i;
      let btn;
      if (r) {
        const u = unitOf(r), pos = at(r.used), far = r.used > 1.5;
        btn = h('button.' + X + '-lane', { type: 'button', 'data-act': 'check', 'data-check': t.id, 'data-state': t.state, 'data-tone': tone,
          'aria-label': t.short + (u.sub ? ' ' + u.sub : '') + ': ' + u.num + ', ' + (t.word || t.state) + '. ' + Math.round(r.used * 100) + '% of its room' },
          h('span.' + X + '-name', null, h('span.' + X + '-nm', null, t.short), u.sub ? h('span.' + X + '-sub', null, u.sub) : null),
          h('span.' + X + '-track', null,
            h('span.' + X + '-fill', { style: { width: Math.min(pos, PAST) + '%' } }),
            far ? h('span.' + X + '-fill.' + X + '-fill-far', { style: { left: FAR0 + '%', width: Math.max(0, pos - FAR0) + '%' } }) : null,
            far ? h('span.' + X + '-brk', { style: { left: BREAK + '%' } }) : null,
            h('span.' + X + '-line', { 'data-mode': t.mode, style: { left: LINE + '%' } }),
            h('span.' + X + '-mk', { style: { left: pos + '%' }, 'data-spoke': t.state === 'passed' ? null : 'true' },
              t.state === 'passed' ? null : Kit.icon(glyphOf(t), { size: 12 })),
            far ? h('span.' + X + '-times', { style: { left: pos + '%' } }, '×' + n0(r.used)) : null),
          h('span.' + X + '-num', null, u.num));
        const panel = h('div.' + X + '-detail', null, detailOf(t, r, u));
        wire(btn, panel, cid);
        return [btn, panel];
      }
      const c = countOf(t);
      btn = h('button.' + X + '-lane.' + X + '-lane-bare', { type: 'button', 'data-act': 'check', 'data-check': t.id, 'data-state': t.state, 'data-tone': tone,
        'aria-label': t.short + ': ' + c.big + ' ' + c.unit + ', ' + (t.word || t.state) },
        h('span.' + X + '-name', null, h('span.' + X + '-nm', null, t.short), c.sub ? h('span.' + X + '-sub', null, c.sub) : null),
        h('span.' + X + '-track.' + X + '-track-none', null,
          h('span.' + X + '-line', { 'data-mode': t.mode, style: { left: LINE + '%' } }),
          h('span.' + X + '-flag', { style: { left: LINE + '%' } }, Kit.icon(glyphOf(t), { size: 12 }))),
        h('span.' + X + '-num', null, h('b', null, c.big), c.sub ? null : ' ' + c.unit));
      const panel = h('div.' + X + '-detail', null, detailOf(t, null, c));
      wire(btn, panel, t.id + ':' + i);
      return [btn, panel];
    });

    // the scale's head, over the lanes: where the usual is, and what crossing the line does
    const legend = [];
    if (modes.has('hold') || (!modes.size && spoke.some((x) => x.t.mode === 'hold'))) legend.push(h('span.' + X + '-key', { 'data-mode': 'hold' }, h('i'), 'holds'));
    if (modes.has('warn')) legend.push(h('span.' + X + '-key', { 'data-mode': 'warn' }, h('i'), 'warns'));
    const scaleHead = laneEls.length ? h('div.' + X + '-scale', { 'aria-hidden': 'true' },
      h('span'),
      h('span.' + X + '-axis', null, h('span.' + X + '-usual', null, 'usual'), h('span.' + X + '-keys', { style: { '--at': LINE + '%' } }, legend)),
      h('span')) : null;

    // the checks with no figure that passed: a run of chips; the ones with nothing to judge: one chip and a count
    const chipEls = chips.map((t, i) => {
      const btn = h('button.' + X + '-chip', { type: 'button', 'data-act': 'check', 'data-check': t.id, 'data-state': t.state,
        'aria-label': t.short + ': ' + (t.word || t.state) }, Kit.icon(glyphOf(t), { size: 12 }), t.short);
      const panel = h('div.' + X + '-detail.' + X + '-detail-chip', null, detailOf(t, null, null));
      wire(btn, panel, t.id + ':c' + i);
      return { btn, panel };
    });
    let njBtn = null, njPanel = null;
    if (none.length) {
      const why = [...new Set(none.map((t) => t.nothing).filter(Boolean))];
      njBtn = h('button.' + X + '-chip.' + X + '-nj', { type: 'button', 'data-act': 'check-group', 'data-state': 'notJudged',
        'aria-label': none.length + ' not judged: ' + none.map((t) => t.short).join(', ') },
        Kit.icon('s-notjudged', { size: 12 }), h('b', null, String(none.length)), 'not judged');
      njPanel = h('div.' + X + '-detail.' + X + '-detail-chip', null,
        h('div.' + X + '-njnames', null, none.map((t) => h('span.' + X + '-njname', null, Kit.icon('s-notjudged', { size: 12 }), t.short))),
        h('ul.' + X + '-lines', null, why.slice(0, 2).map((s) => h('li', { 'data-k': 'detail' }, s))));
      wire(njBtn, njPanel, 'notJudged');
    }
    const chipRow = chipEls.length || njBtn ? h('div.' + X + '-chips', null, chipEls.map((c) => c.btn), njBtn) : null;
    const checksSec = h('section.' + X + '-sec.' + X + '-checks', { 'data-sec': 'checks', 'aria-label': 'Checks' },
      scaleHead, h('div.' + X + '-lanes', null, laneEls), chipRow, chipEls.map((c) => c.panel), njPanel);

    // ------------------------------------------------------------------------------------------- the columns ----
    // a column Why draws beside it for this file is left out: never the same picture twice
    const drawn = new Set();
    if (ctx.cause) {
      if (file.picture && file.picture.kind === 'mix' && file.picture.column) drawn.add(file.picture.column);
      const ap = State.apart ? State.apart(d, id) : null;
      if (ap && ap.columns) ap.columns.forEach((c) => drawn.add(c.column));
      tests.forEach((t) => {
        if (t.state !== 'held' && t.state !== 'unusual' || !t.numbers) return;
        (t.numbers.top || []).forEach((tp) => (tp.columns || []).forEach((c) => drawn.add(c)));
        (t.numbers.found || []).forEach((f) => { if (f.column) drawn.add(f.column); });
      });
    }
    const gapOf = (v) => (!v.usual ? 0 : v.share < v.usual[0] ? v.usual[0] - v.share : v.share > v.usual[1] ? v.share - v.usual[1] : 0);
    const colEls = (file.values || []).filter((c) => !drawn.has(c.column)).map((c) => {
      const vals = c.values.filter((v) => known(v.share) && !(v.share === 0 && (!v.usual || v.usual[1] < 0.0005)));
      if (!vals.length) return null;
      const order = vals.slice().sort((a, b) => (b.off ? 1 : 0) - (a.off ? 1 : 0) || (b.bad ? 1 : 0) - (a.bad ? 1 : 0)
        || gapOf(b) / Math.max(0.005, b.share) - gapOf(a) / Math.max(0.005, a.share) || b.share - a.share);
      const show = order.slice(0, 3);
      const score = show.reduce((s, v) => s + (v.off ? 10 : 0) + (v.bad ? 1 : 0), 0);
      const el = h('div.' + X + '-col', null,
        h('div.' + X + '-colname', null, c.title, vals.length > show.length ? h('span.' + X + '-more', null, '+' + (vals.length - show.length)) : null),
        show.map((v) => {
          // the usual in the middle of its own lane, as wide again either side (at least a point, and room for the
          // day): a value inside its usual sits on the band, one outside it stands beside it, by how far
          const u0 = v.usual ? v.usual[0] : v.share, u1 = v.usual ? v.usual[1] : v.share, bw = u1 - u0, mid = (u0 + u1) / 2;
          const half = bw / 2 + Math.max(bw, 0.01, gapOf(v) * 1.4);
          const x = (s) => Math.max(0, Math.min(100, (s - (mid - half)) / (2 * half) * 100));
          const tone = v.off ? (now ? 'bad' : file.tone === 'warn' ? 'warn' : 'ink') : 'calm';
          return h('div.' + X + '-val', { 'data-tone': tone, title: v.label + ': ' + pct(v.share) + (v.usualSaid ? ', usually ' + v.usualSaid : '') },
            h('span.' + X + '-vname', null, v.label),
            h('span.' + X + '-vtrack', null,
              v.usual ? h('span.' + X + '-band', { style: { left: x(v.usual[0]) + '%', width: Math.max(1.2, x(v.usual[1]) - x(v.usual[0])) + '%' } }) : null,
              h('span.' + X + '-vmk', { style: { left: x(v.share) + '%' } })),
            h('span.' + X + '-vnum', null, pct(v.share)));
        }));
      return { el, score };
    }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 6);
    const colsSec = colEls.length ? h('section.' + X + '-sec', { 'data-sec': 'columns', 'aria-label': 'Columns' },
      h('div.' + X + '-eyebrow', null, 'Columns'), h('div.' + X + '-cols', null, colEls.map((c) => c.el))) : null;

    // ---------------------------------------------------------------------------------------- its first rows ----
    let rowsSec = null;
    const sm = file.sample;
    if (sm && sm.rows && sm.rows.length) {
      // the values a check spoke of today, in bold
      const hot = {};
      tests.forEach((t) => ((t.numbers && t.numbers.found) || []).forEach((f) => {
        if (f.column && known(f.value)) (hot[f.column] = hot[f.column] || new Set()).add(String(f.value));
        (f.cells || []).forEach((cell) => (f.columns || []).forEach((col, k) => (hot[col] = hot[col] || new Set()).add(String(cell[k]))));
      }));
      // the columns a judge reads (the key, the coded ones, the numbers, the dates), free text left to the file itself
      const all = sm.columns.map((name, k) => ({ k, c: (file.columns || []).find((c) => c.name === name) || { name, title: name } }));
      const cols = all.filter((x) => x.c.role !== 'text');
      const short = (v, c) => (c.role === 'date' && /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(v) ? v.slice(5, 10) + ' ' + v.slice(11, 16) : v);
      const take = sm.rows.slice(0, 3);
      rowsSec = h('section.' + X + '-sec', { 'data-sec': 'rows', 'aria-label': 'First rows' },
        h('div.' + X + '-eyebrow', null, 'Rows', h('span.' + X + '-more', null, n0(take.length) + ' / ' + n0(sm.total))),
        h('div.' + X + '-rowsbox', null, h('table.' + X + '-rows', null,
          h('thead', null, h('tr', null, cols.map((x) => h('th', { scope: 'col', title: x.c.means || x.c.title, 'data-role': x.c.role || null }, x.c.title)))),
          h('tbody', null, take.map((row) => h('tr', null, cols.map((x) => {
            const v = String(row[x.k]);
            const isHot = hot[x.c.name] && hot[x.c.name].has(v);
            return h('td', { 'data-role': x.c.role || null, 'data-hot': isHot ? 'true' : null }, isHot ? h('b', null, short(v, x.c)) : short(v, x.c));
          })))))));
    }

    // ---------------------------------------------------------------------------------------- its month ----
    let histSec = null;
    if (file.strip && file.strip.length) {
      const glyph = { unusual: 's-unusual', held: 's-paused', waiting: 's-waiting', kept: 's-kept', filled: 's-filled', notJudged: 's-notjudged' };
      const month = new Date(file.strip[0].d + 'T12:00:00Z').toLocaleString('en-US', { month: 'long', timeZone: 'UTC' });
      // the month on the same scale, upright: each day a bar as high as the room its closest check used, the line
      // where a check speaks drawn once across at 60%, a far day cut at the top
      const mh = (u) => (u <= 1 ? u * 60 : u <= 1.5 ? 60 + (u - 1) / 0.5 * 20 : 88);
      histSec = h('section.' + X + '-sec', { 'data-sec': 'history', 'aria-label': 'Its month' },
        h('div.' + X + '-eyebrow', null, month),
        h('div.' + X + '-strip', { style: { '--n': String(file.strip.length) } }, h('span.' + X + '-mline', { 'aria-hidden': 'true' }), file.strip.map((s) => {
          const g = glyph[s.state];
          const tone = s.state === 'held' ? (s.tone === 'bad' ? 'bad' : 'ink') : s.state === 'unusual' ? 'warn' : s.state === 'toCome' ? 'come' : 'calm';
          let r = null;
          if (s.state !== 'toCome') { try { r = State.room(id, s.d); } catch (e) { r = null; } }
          const top = r && r.length && known(r[0].used) ? r[0] : null;
          const hgt = top ? Math.max(4, mh(top.used)) : 0;
          return h('span.' + X + '-day', { 'data-tone': tone, 'data-here': s.d === d ? 'true' : null,
            title: s.d + (s.word ? ': ' + s.word : '') + (top ? ' · ' + top.short + ' ' + Math.round(top.used * 100) + '%' : '') },
            h('span.' + X + '-plot', null,
              s.state === 'toCome' ? h('i.' + X + '-come') : !top ? h('i.' + X + '-nofig')
                : top.used > 1.5 ? [h('span.' + X + '-bar', { 'data-far': 'true', style: { height: '78%' } }), h('span.' + X + '-bar', { 'data-cap': 'true', style: { bottom: '82%', height: '6%' } })]
                  : h('span.' + X + '-bar', { style: { height: hgt + '%' } }),
              // a day that spoke has its glyph over the line, whether or not the check that spoke has a figure
              g ? h('span.' + X + '-g', { style: { bottom: 'calc(' + Math.max(hgt, 62) + '% + 2px)' } }, Kit.icon(g, { size: 12 })) : null),
            h('span.' + X + '-dom', null, String(s.dom)));
        })));
    }

    // -------------------------------------------------------------------------------------------- its facts ----
    const facts = h('section.' + X + '-sec.' + X + '-facts', { 'data-sec': 'details', 'aria-label': 'About the file' },
      known(file.rows) ? h('span.' + X + '-fact', { title: 'Rows today' }, Kit.icon('rows-3', { size: 12 }), h('b', null, n0(file.rows)),
        file.usual ? h('span.' + X + '-fu', null, file.usual[0] === file.usual[1] ? n0(file.usual[0]) : n0(file.usual[0]) + '–' + n0(file.usual[1])) : null) : null,
      file.exported ? h('span.' + X + '-fact', { title: 'Exported at' }, Kit.icon('clock', { size: 12 }), h('b', null, file.exported)) : null,
      file.scope && known(file.scope.inScope) ? h('span.' + X + '-fact', { title: 'In scope, against ' + (file.scope.againstName || 'the inventory') }, Kit.icon('scan-search', { size: 12 }), h('b', null, n0(file.scope.inScope))) : null,
      (file.columns || []).length ? h('span.' + X + '-fact', { title: 'Columns' }, Kit.icon('columns-3', { size: 12 }), h('b', null, String(file.columns.length))) : null);

    // open again what was open before a redraw
    const was = opened[key];
    if (was) { const tg = toggles.find((x) => x.cid === was); if (tg) tg.set(true); }

    return [head, facts, checksSec, colsSec, rowsSec, histSec].filter(Boolean);
  };
})(window);
