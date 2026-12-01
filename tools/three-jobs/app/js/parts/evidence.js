/*
 * The open file's column of the expanded day (the fifth look's third set of rulings, rulings-2): pictures first, every
 * check on one scale. It grew from the try `ev-lanes`, with the pictures of a check that spoke and the columns' stacked
 * bars from `ev-tiles`, and the finding pinned to its column, the rows' table and the opened check's row of large numbers
 * from `ev-profile` (all three kept as made in process/tries/overview-5/).
 *
 * From the top:
 *   HEAD      the file's icon, its name (h3#ov-ev-name), its flow, its state, the way back to the day's cause where
 *             another file is open (data-act=ev-cause). Under it the facts about the file as a whole that passed, each a
 *             check to press with a short label: Columns (how many), Fresh (its export time), Scope (how many in scope).
 *             One that spoke leaves this line and stands among the checks that spoke.
 *   CHECKS    one scale, named once: the usual at the left, one line where a check speaks, solid and named "holds"
 *             where crossing it holds the day, dashed and named "warns" where it only warns.
 *             What spoke first, each with its own picture: Rows a ring on a plain track of counts from 0 to the usual;
 *             Scope two bars, the list it is held against and what is here; Shares each value that moved, an arrow from
 *             its usual to today on 0 to 100%, with its points; Pairs expected against today, the pair named; a band,
 *             the whole day and told apart past the line in the state's colour with its glyph. Where Why beside it draws
 *             that very check of that very file (the file is the day's cause and the check is the day's lead check,
 *             State.cell(d).lead.check: the one picture Why draws), the check is its glyph, its name, its number and an
 *             arrow toward Why, and no picture.
 *             Then the measured checks that passed, the closest first, as lanes (State.room); the figure at the right
 *             is the value, and under it what it is held against ("usual 1,481–1,489", "limit 5%", "line 0.68").
 *             Then two groups: the checks that passed with no figure in the record, one tick a check (one tab stop, the
 *             arrow keys between them, the name on hover, on focus and for a screen reader); the checks with nothing to
 *             judge, one button with the dotted ring, the count and the reason in three words where they share one.
 *   COLUMNS   the file's coded columns that Why does not draw, one line each: today's shares as one stacked bar on a
 *             true 0 to 100% scale with the usual's shares a thinner bar under it in the same order, a bad value
 *             hatched, a written band's limit a tick, and a check that judges the column pinned to its line.
 *   ROWS      only where the data carries rows for the day: the first rows in the file's own column order, a glyph for
 *             what each column is in its head, the cells a finding is about marked (td[data-mark=bad]); three rows at
 *             the least, more where the column has room (whole rows only: the rows that do not fit wrap out of sight).
 *   MONTH     this file's month on the same scale: a bar a day as high as the room its closest check used, the line
 *             across, a day that spoke with its glyph above it, days to come hollow, the day on show ringed; one tab
 *             stop, the arrow keys between the days, Enter or a press opens that day with this file.
 *   ABOUT     folded: the panel's facts and details about the file (Panels.fileFacts, Panels.fileDetails).
 *
 * A check pressed opens in place, one at a time: a row of its numbers large with a label under each, its own picture
 * larger with both ends in its unit (not for the check Why draws), at most two small lines from the record in the data
 * model's words, why a check that only warns held the day, and for a written band the panel's own band with its Change
 * (Panels.bandRow). Escape closes it and leaves the day open.
 *
 * At rest there are no sentences: labels of three words at most, glyphs, numbers and pictures. Every number comes from
 * State (STATE.md); nothing is typed in. Drawn in HTML and CSS: it follows its column's width by container queries and
 * grows into a tall column by flex, so it comes to rest at once. The one measure is the count of rows on show, read
 * again only when the rows' box changes size. Styles: css/parts/evidence.css, classes prefixed evx-.
 */
(function (root) {
  'use strict';
  const P = root.OverviewParts = root.OverviewParts || {};
  const X = 'evx';
  const opened = {};                                   // the check open, by day and file, kept across redraws
  const MINUS = '−', DASH = '–', TIMES = '×';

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
  const upper = (t) => (t ? t.charAt(0).toUpperCase() + t.slice(1) : '');
  const end = (t) => (t && !/[.!?]$/.test(t) ? t + '.' : t);
  const pc = (v) => (Math.round(Math.max(0, Math.min(1, v)) * 10000) / 100) + '%';
  // the facts about the file as a whole, in the head while they pass
  const FACTS = ['schema', 'fresh', 'scope'];
  // what a column is, by its role
  const ROLE_ICON = { key: 'key-round', date: 'calendar', number: 'ruler', category: 'shapes', text: 'file-text' };
  const ROLE_WORD = { key: 'Key', date: 'Date', number: 'Number', category: 'Coded values', text: 'Text' };
  // why a check had nothing to judge, in three words at most (the record's sentence stays in the hover card)
  const REASON = [[/no rows/i, 'empty file'], [/no time of day/i, 'no time column'], [/too few numbers/i, 'too few numbers'], [/too few rows/i, 'too few rows']];
  const reasonOf = (s) => { const r = REASON.find((x) => x[0].test(s || '')); return r ? r[1] : null; };
  // a line from the record is shown only where it names columns and values as the data model does
  const raw = (s) => /_/.test(s || '') || /\b[A-Z][A-Z_]{4,}\b/.test(s || '');

  P.evidence = function (ctx) {
    const { h, State, Kit, App } = ctx;
    const file = ctx.file;
    if (!file) return null;
    const fmt = App.fmt;
    const id = ctx.id, d = ctx.date;
    const key = d + '|' + id;
    const tests = (State.tests(id, d) || []).filter((t) => t.mode !== 'off' && t.state !== 'off');
    const room = State.room(id, d) || [];
    const now = file.tone === 'bad';
    const noun = (file.noun && file.noun.many) || 'rows';
    const columns = file.columns || [];
    const titleOf = (name) => { const c = columns.find((x) => x.name === name); return c ? c.title : name; };
    const checkOf = (cid) => (file.checks || []).find((c) => c.id === cid) || {};
    const foundOf = (t) => (t.numbers && t.numbers.found) || [];
    let lead = null;
    try { lead = ctx.cause ? (State.cell(d) || {}).lead : null; } catch (e) { lead = null; }
    // the check Why draws beside this column: the day's lead check, where this file is the day's cause
    const whyCheck = ctx.cause && lead && lead.check && lead.about && lead.about.id === id ? lead.check.id : null;

    const toneOf = (t) => (t.state === 'held' ? (now ? 'bad' : 'ink') : t.state === 'unusual' ? 'warn' : 'calm');
    const glyphOf = (t) => (t.state === 'held' ? 's-paused' : t.state === 'unusual' ? 's-unusual' : t.state === 'notJudged' ? 's-notjudged' : 's-normal');
    const spoke = (t) => t.state === 'held' || t.state === 'unusual';
    const rank = (t) => (t.state === 'held' ? 0 : t.state === 'unusual' ? 1 : 2);

    // ------------------------------------------------------------------------------------- the figures ----
    /** A measured check's figure: its value and what it is held against, in its own unit. */
    function figOf(r) {
      const m = r.numbers || {};
      if (r.check === 'amount') return { v: fmt.n(m.rows), ref: 'usual ' + fmt.range(m.range[0], m.range[1]), unit: noun };
      if (r.check === 'values') return { v: fmt.pct(m.share), ref: m.low > 0 ? 'band ' + fmt.pctRange(m.low, m.high) : 'limit ' + fmt.pct(m.high), sub: titleOf(m.column) + ' · ' + m.label };
      if (r.check === 'forest') {
        // two places, or three where two would print the score and its line the same (CMDB on Sun Mar 17)
        const f = m.score.toFixed(2) === m.cut.toFixed(2) ? (v) => v.toFixed(3) : (v) => v.toFixed(2);
        return { v: f(m.score), ref: 'line ' + f(m.cut), f };
      }
      if (r.check === 'classifier') return { v: String(Math.round(m.auc * 100)), ref: 'line ' + Math.round((m.needs || 0.7) * 100) };
      return { v: Math.round(r.used * 100) + '%', ref: '' };
    }
    /** A share moved, in points, signed: "−30 pt". */
    const pts = (g) => (g.share < g.expected ? MINUS : '+') + Math.round(Math.abs(known(g.by) ? g.by : g.share - g.expected) * 100) + ' pt';
    const scopeHere = (s) => Math.max(0, s.inScope - s.missing) + (s.out || 0);
    /** The pair a pairs check found, by the values' labels: "Pass × Partial". */
    const pairName = (g) => (g.labels && g.labels[0] ? g.labels[0].join(' ' + TIMES + ' ') : (g.cells && g.cells[0] ? g.cells[0].join(' ' + TIMES + ' ') : ''));

    // ------------------------------------------------------------------------------------- the pictures ----
    const tick = (left, cls, kids) => h('i.' + X + '-tk' + (cls ? '.' + cls : ''), { style: { left: left } }, kids || null);
    /** Rows on a plain track of counts from 0 to the usual: the usual a band, the day a ring (never on the room scale,
     *  where 0 rows would stand at the far right). */
    function rowsPic(t, big) {
      const m = (room.find((r) => r.check === 'amount') || {}).numbers || {};
      const lo = m.range ? m.range[0] : file.usual && file.usual[0], hi = m.range ? m.range[1] : file.usual && file.usual[1];
      if (!known(hi) || !known(file.rows)) return null;
      const top = Math.max(hi, file.rows) * 1.04 || 1;
      return h('div.' + X + '-ptrack' + (big ? '.' + X + '-big' : ''), { 'data-tone': toneOf(t), 'aria-hidden': 'true' },
        h('i.' + X + '-pline'),
        h('i.' + X + '-pband', { style: { left: pc(lo / top), width: pc(Math.max(0.006, (hi - lo) / top)) } }),
        h('i.' + X + '-pfill', { style: { width: pc(file.rows / top) } }),
        h('i.' + X + '-pring', { style: { left: pc(file.rows / top) } }),
        h('span.' + X + '-pend', { style: { left: '0' } }, '0'),
        h('span.' + X + '-pend.' + X + '-pend-r', { style: { left: pc(hi / top) } }, fmt.n(hi)));
    }
    /** Scope as two bars: the list it is held against, and what is here; the missing part a dashed gap in tone. */
    function scopePic(t, big) {
      const s = file.scope;
      if (!s || !s.inScope) return null;
      const here = scopeHere(s), max = Math.max(1, s.inScope, here);
      const bar = (label, n, cls, gap) => h('div.' + X + '-bar', null,
        h('span.' + X + '-blab', null, label),
        h('span.' + X + '-btrack', null,
          n ? h('i.' + X + '-bfill.' + cls, { style: { width: pc(n / max) } }) : h('i.' + X + '-bzero'),
          gap ? h('i.' + X + '-bgap', { style: { left: pc(n / max), width: pc(gap / max) } }) : null),
        h('b.' + X + '-bnum', null, fmt.n(n)));
      return h('div.' + X + '-bars' + (big ? '.' + X + '-big' : ''), { 'data-tone': toneOf(t), 'aria-hidden': 'true', style: { '--least': '34px' } },
        bar(s.againstName || 'In scope', s.inScope, X + '-soft'),
        bar('here', here, X + '-solid', s.missing));
    }
    /** Pairs: the rows its columns predicted against the rows that had the pair today, the pair named. */
    function pairPic(t, big) {
      const g = foundOf(t).find((x) => x.kind === 'pair' && known(x.rows));
      if (!g) return null;
      const max = Math.max(1, g.rows, g.predicted || 0);
      const bar = (label, n, cls) => h('div.' + X + '-bar', null,
        h('span.' + X + '-blab', null, label),
        h('span.' + X + '-btrack', null, n ? h('i.' + X + '-bfill.' + cls, { style: { width: pc(n / max) } }) : h('i.' + X + '-bzero')),
        h('b.' + X + '-bnum', null, fmt.n(Math.round(n || 0))));
      const el = h('div.' + X + '-bars' + (big ? '.' + X + '-big' : ''), { 'data-tone': toneOf(t), 'aria-hidden': 'true', style: { '--least': '58px' } },
        bar('expected', g.predicted || 0, X + '-soft'), bar('today', g.rows, X + '-solid'),
        h('div.' + X + '-pair', { title: (g.titles || []).join(' ' + TIMES + ' ') }, pairName(g)));
      return el;
    }
    /** Shares: each value that moved, an arrow on 0 to 100% from its usual to today, with its points. */
    function sharesPic(t, big) {
      const list = foundOf(t).filter((g) => g.kind === 'share' && known(g.share) && g.usual).slice(0, 3);
      if (!list.length) return null;
      return h('div.' + X + '-moves' + (big ? '.' + X + '-big' : ''), { 'data-tone': toneOf(t), 'aria-hidden': 'true', style: { '--least': (list.length * 22 + (list.length - 1) * 6) + 'px' } }, list.map((g) => {
        const from = g.share < g.usual[0] ? g.usual[0] : g.usual[1], down = g.share < from;
        return h('div.' + X + '-mv', null,
          h('span.' + X + '-mvlab', null, Kit.icon(down ? 'arrow-down' : 'arrow-up', { size: 12 }), g.label || g.value),
          h('span.' + X + '-mvtrack', null,
            h('i.' + X + '-pband', { style: { left: pc(g.usual[0]), width: pc(Math.max(0.006, g.usual[1] - g.usual[0])) } }),
            h('i.' + X + '-mvarrow', { 'data-dir': down ? 'down' : 'up', style: { left: pc(Math.min(from, g.share)), width: pc(Math.abs(g.share - from)) } }),
            h('i.' + X + '-pring', { style: { left: pc(g.share) } }),
            big ? [h('span.' + X + '-pend', { style: { left: '0' } }, '0'), h('span.' + X + '-pend.' + X + '-pend-r', { style: { left: '100%' } }, '100%')] : null),
          h('b.' + X + '-bnum', null, pts(g)));
      }));
    }
    /** A measured check on the shared scale: the room it used from the usual to its mark, the line, a break past it. */
    function laneTrack(t, r, big) {
      const pos = at(r.used), far = r.used > 1.5, sp = spoke(t);
      return h('span.' + X + '-track' + (big ? '.' + X + '-bigtrack' : ''), { 'aria-hidden': 'true' },
        h('i.' + X + '-fill', { style: { width: Math.min(pos, PAST) + '%' } }),
        far ? h('i.' + X + '-fill.' + X + '-fill-far', { style: { left: FAR0 + '%', width: Math.max(0, pos - FAR0) + '%' } }) : null,
        far ? h('i.' + X + '-brk', { style: { left: BREAK + '%' } }) : null,
        h('i.' + X + '-line', { 'data-mode': t.mode, style: { left: LINE + '%' } }),
        h('i.' + X + '-mk', { style: { left: pos + '%' }, 'data-spoke': sp ? 'true' : null }, sp ? Kit.icon(glyphOf(t), { size: 12 }) : null),
        far ? h('span.' + X + '-times', { style: { left: pos + '%' } }, TIMES + fmt.n(r.used)) : null);
    }
    /** The two ends of a measured check's scale in its own unit, for the larger drawing. */
    function laneEnds(r, f) {
      const m = r.numbers || {};
      if (r.check === 'amount') return [fmt.n(m.expected), fmt.n(m.expected * (1 + (m.rows < m.expected ? -1 : 1) * (m.limit || 0.05)))];
      if (r.check === 'values') return [m.low > 0 ? fmt.pct(1) : '0%', fmt.pct(m.low > 0 ? m.low : m.high)];
      if (r.check === 'forest') return [f.f(m.middle), f.f(m.cut)];
      if (r.check === 'classifier') return ['50', String(Math.round((m.needs || 0.7) * 100))];
      return ['', ''];
    }

    // ------------------------------------------------------------------------------- a check, opened ----
    const big = (v, label, tone) => h('div.' + X + '-big1', { 'data-tone': tone || null }, h('b', null, v), h('span', null, label));
    /** What a press opens: the numbers large, the picture larger, at most two short lines, a band's Change. */
    function detailOf(t, r) {
      const tn = toneOf(t), m = (r && r.numbers) || {}, nums = [], lines = [];
      let pic = null;
      const own = t.id !== whyCheck;
      if (t.id === 'amount' && known(file.rows)) {
        const rg = m.range || file.usual;
        nums.push(big(fmt.n(file.rows), upper(noun), spoke(t) ? tn : null));
        if (rg) nums.push(big(fmt.range(rg[0], rg[1]), 'usual'));
        if (known(m.off)) nums.push(big((m.off > 0 ? '+' : m.off < 0 ? MINUS : '') + fmt.pct(Math.abs(m.off), Math.abs(m.off) < 0.1 ? 1 : 0), 'off'));
        if (own) pic = rowsPic(t, true);
      } else if (t.id === 'scope' && file.scope && file.scope.inScope) {
        const s = file.scope;
        nums.push(big(fmt.n(s.inScope), 'in ' + (s.againstName || 'scope')), big(fmt.n(scopeHere(s)), 'here'), big(fmt.n(s.missing), 'missing', s.missing ? tn : null));
        if (own) pic = scopePic(t, true);
      } else if (t.id === 'schema') {
        nums.push(big(String(columns.length), 'columns'));
        if (file.key && file.key.length) nums.push(big(file.key.map(titleOf).join(', '), 'key'));
      } else if (t.id === 'fresh' && file.exported) {
        nums.push(big(file.exported, 'exported'));
      } else if (t.id === 'values' && r) {
        nums.push(big(fmt.pct(m.share), m.label, spoke(t) ? tn : null), big(m.low > 0 ? fmt.pctRange(m.low, m.high) : fmt.pct(m.high), m.low > 0 ? 'band' : 'limit'));
      } else if (t.id === 'forest' && r) {
        const f = figOf(r).f, n = t.numbers || {};
        nums.push(big(f(m.score), 'score', spoke(t) ? tn : null), big(f(m.cut), 'line'));
        if (known(n.higher) && known(n.days)) nums.push(big(fmt.n(n.higher) + ' / ' + fmt.n(n.days), 'days higher'));
        if (own) pic = h('div.' + X + '-biglane', { 'data-tone': tn }, laneTrack(t, r, true), endsOf(r));
      } else if (t.id === 'classifier' && r) {
        nums.push(big(String(Math.round(m.auc * 100)), 'in 100', spoke(t) ? tn : null), big(String(Math.round((m.needs || 0.7) * 100)), 'line'));
        if (known(m.floor)) nums.push(big(String(Math.round(m.floor * 100)), 'noise'));
        if (own) pic = h('div.' + X + '-biglane', { 'data-tone': tn }, laneTrack(t, r, true), endsOf(r));
      } else if (t.id === 'shares' && foundOf(t).length) {
        foundOf(t).filter((g) => known(g.share) && g.usual).slice(0, 2).forEach((g) => nums.push(big(fmt.pct(g.share), g.label || g.value, tn), big(fmt.pctRange(g.usual[0], g.usual[1]), 'usual')));
        if (own) pic = sharesPic(t, true);
      } else if (t.id === 'pairs' && foundOf(t).length) {
        const g = foundOf(t).find((x) => x.kind === 'pair' && known(x.rows));
        if (g) {
          nums.push(big(fmt.n(g.rows), pairName(g), tn), big(fmt.n(Math.round(g.predicted || 0)), 'expected'));
          if (known(g.neverIn)) nums.push(big(fmt.n(g.neverIn), 'days never'));
        }
        if (own) pic = pairPic(t, true);
      } else if (r) {
        const f = figOf(r);
        nums.push(big(f.v, t.short, spoke(t) ? tn : null));
      }
      if (!nums.length) nums.push(h('div.' + X + '-big1', { 'data-tone': tn === 'calm' ? null : tn }, h('b', null, Kit.icon(glyphOf(t), { size: 20 })), h('span', null, t.word || t.state)));
      // at most two lines from the record, in the data model's words
      const c = checkOf(t.id);
      if (t.plain) lines.push(['look', upper(end(t.plain))]);
      (c.evidence || []).forEach((e) => { if (e.detail && !raw(e.detail)) lines.push(['said', e.detail]); });
      if (t.state === 'notJudged' && t.nothing) lines.push(['said', t.nothing]);
      // a written band: the panel's own band, with its Change
      let band = null;
      const Panels = root.Panels;
      if (t.id === 'values' && Panels && typeof Panels.bandRow === 'function') {
        const rules = (file.rules || []).filter((x) => x.kind === 'band' && (!m.rule || x.id === m.rule));
        if (rules[0]) { try { band = Panels.bandRow({ file, day: State.day(d) }, rules[0]); } catch (e) { band = null; } }
      }
      return h('div.' + X + '-detail', { 'data-tone': tn, 'data-check': t.id },
        h('div.' + X + '-bigs', null, nums),
        c.overruled && c.why ? h('p.' + X + '-why', null, c.why) : null,
        band ? null : pic,
        band,
        lines.length ? h('ul.' + X + '-lines', null, lines.slice(0, 2).map(([k, s]) => h('li', { 'data-k': k }, s))) : null);
    }
    function endsOf(r) {
      const e = laneEnds(r, figOf(r));
      return h('div.' + X + '-ends', { 'aria-hidden': 'true' }, h('span', { style: { left: '0' } }, e[0]), h('span', { style: { left: LINE + '%' } }, e[1]));
    }

    // one check open at a time; its detail is made on the press and stands under what was pressed
    const toggles = [];
    let open = null;                                     // { cid, btn, el }
    function close(focus) {
      if (!open) return false;
      const was = open;
      was.btn.setAttribute('aria-expanded', 'false');
      was.btn.removeAttribute('aria-controls');
      was.el.remove();
      open = null;
      opened[key] = null;
      if (focus) was.btn.focus({ preventScroll: true });
      return true;
    }
    let seq = 0;
    function wire(btn, cid, make, anchorOf) {
      btn.setAttribute('aria-expanded', 'false');
      const show = () => {
        close(false);
        const el = make();
        el.id = X + '-d-' + id + '-' + (++seq);
        (anchorOf ? anchorOf() : btn).after(el);
        btn.setAttribute('aria-expanded', 'true');
        btn.setAttribute('aria-controls', el.id);
        open = { cid, btn, el };
        opened[key] = cid;
      };
      toggles.push({ cid, btn, show });
      btn.addEventListener('click', () => { if (open && open.btn === btn) close(false); else show(); });
    }
    const checkBtn = (cls, t, attrs, kids) => h('button.' + X + '-' + cls, Object.assign({ type: 'button', 'data-act': 'check', 'data-check': t.id, 'data-state': t.state, 'data-tone': toneOf(t) }, attrs), kids);

    // ------------------------------------------------------------------------------------------ the head ----
    const head = h('div.ov-ev-head.' + X + '-head', null, Kit.icon('s-file', { size: 16 }),
      h('h3.ov-ev-name', { id: 'ov-ev-name' }, file.name),
      file.flowName ? h('span.ov-ev-flow', null, file.flowName) : null,
      Kit.state.thing(file, { size: 'sm', now }),
      typeof ctx.toCause === 'function' && ctx.day && ctx.day.cause ? Kit.link(ctx.day.cause.short || ctx.day.cause.name, { icon: 'arrow-left', act: 'ev-cause', onClick: ctx.toCause }) : null);

    // sort the checks into their places
    const factTs = [], spokeTs = [], lanes = [], ticks = [], none = [];
    tests.forEach((t) => {
      if (t.state === 'notJudged' || t.state === 'notArrived') { none.push(t); return; }
      let r = room.find((x) => x.check === t.id && known(x.used)) || null;
      // a check that spoke for something its figure does not measure (a new value, where the figure is a band) is not
      // drawn inside its line as if that were what it found: it stands with its glyph and its count
      if (spoke(t) && r && r.used < 1) r = null;
      if (spoke(t)) { spokeTs.push({ t, r }); return; }
      if (FACTS.indexOf(t.id) >= 0 && (t.id !== 'scope' || (file.scope && file.scope.inScope))) { factTs.push(t); return; }
      if (r) lanes.push({ t, r });
      else ticks.push(t);
    });
    spokeTs.sort((a, b) => (a.t.id === whyCheck ? -1 : b.t.id === whyCheck ? 1 : 0) || rank(a.t) - rank(b.t) || (b.r ? b.r.used : -1) - (a.r ? a.r.used : -1));
    lanes.sort((a, b) => b.r.used - a.r.used);

    // the facts about the file as a whole, each a check to press
    let factsEl = null;
    if (factTs.length) {
      factsEl = h('div.' + X + '-facts', { role: 'group', 'aria-label': 'The file as a whole' });
      factTs.forEach((t) => {
        const v = t.id === 'schema' ? String(columns.length) : t.id === 'fresh' ? file.exported || '' : fmt.n(file.scope.inScope);
        const btn = checkBtn('fact', t, { 'aria-label': t.short + ' ' + v + ': ' + (t.word || t.state) },
          [h('span.' + X + '-flab', null, t.short), h('b', null, v)]);
        Kit.tip(btn, upper(t.plain || t.short) + ' · ' + (t.word || ''));
        wire(btn, 'fact:' + t.id, () => detailOf(t, null), () => factsEl);
        factsEl.appendChild(btn);
      });
    }

    // ------------------------------------------------------------------------------------ the checks ----
    const rows = [];
    spokeTs.forEach((x, i) => {
      const t = x.t, r = x.r, cid = 'spoke:' + t.id;
      let btn;
      if (t.id === whyCheck) {
        // Why draws this very check beside the column: its glyph, its name, its number and an arrow toward Why
        const f = r ? figOf(r) : null;
        let v = f ? f.v : '', ref = f ? f.ref : '';
        if (t.id === 'shares') { const g = foundOf(t).find((y) => known(y.share) && y.usual); v = g ? pts(g) : ''; ref = g ? g.label || g.value : ''; }
        else if (t.id === 'pairs') { const g = foundOf(t).find((y) => known(y.rows)); v = g ? fmt.n(g.rows) : ''; ref = g ? pairName(g) : ''; }
        else if (t.id === 'scope' && file.scope) { v = fmt.n(file.scope.missing); ref = 'missing'; }
        btn = checkBtn('lane.' + X + '-lane-why', t, { 'aria-label': t.short + ': ' + v + ' ' + ref + ', ' + (t.word || t.state) + '. Drawn in Why' },
          [h('span.' + X + '-name', null, h('span.' + X + '-g', null, Kit.icon(glyphOf(t), { size: 14 })), h('span.' + X + '-nm', null, t.short)),
            h('span.' + X + '-towhy', { 'aria-hidden': 'true' }, Kit.icon('arrow-left', { size: 14 }), h('span', null, 'Why')),
            h('span.' + X + '-num', null, h('b', null, v), ref ? h('span.' + X + '-ref', null, ref) : null)]);
      } else if (t.id === 'amount' || t.id === 'scope' || t.id === 'pairs' || t.id === 'shares') {
        // a check with its own honest picture
        const pic = t.id === 'amount' ? rowsPic(t, false) : t.id === 'scope' ? scopePic(t, false) : t.id === 'pairs' ? pairPic(t, false) : sharesPic(t, false);
        let v = '', ref = '';
        if (t.id === 'amount') { v = fmt.n(file.rows); ref = noun; }
        else if (t.id === 'scope' && file.scope) { v = fmt.n(file.scope.missing); ref = 'missing'; }
        else if (t.id === 'pairs') { const g = foundOf(t).find((y) => known(y.rows)); v = g ? fmt.n(g.rows) : ''; ref = noun; }
        else { v = String(foundOf(t).filter((g) => g.kind === 'share').length); ref = 'moved'; }
        btn = checkBtn('spoke', t, { 'aria-label': t.short + ': ' + v + ' ' + ref + ', ' + (t.word || t.state) },
          [h('span.' + X + '-name', null, h('span.' + X + '-g', null, Kit.icon(glyphOf(t), { size: 14 })), h('span.' + X + '-nm', null, t.short),
            h('span.' + X + '-num', null, h('b', null, v), h('span.' + X + '-ref', null, ref))), pic]);
      } else if (r) {
        const f = figOf(r);
        btn = checkBtn('lane', t, { 'aria-label': t.short + (f.sub ? ' ' + f.sub : '') + ': ' + f.v + ', ' + f.ref + ', ' + (t.word || t.state) },
          [h('span.' + X + '-name', null, h('span.' + X + '-nm', null, t.short)), h('span.' + X + '-trackbox', null, f.sub ? h('span.' + X + '-subj', null, f.sub) : null, laneTrack(t, r, false)),
            h('span.' + X + '-num', null, h('b', null, f.v), h('span.' + X + '-ref', null, f.ref))]);
      } else {
        // spoke, and the record has no figure: its glyph and its count
        const ev = checkOf(t.id).evidence || [];
        const g = foundOf(t)[0];
        const v = g && known(g.rows) ? fmt.n(g.rows) : String(ev.length || 1), ref = g && known(g.rows) ? noun : ev.length === 1 ? 'finding' : 'found';
        btn = checkBtn('lane.' + X + '-lane-bare', t, { 'aria-label': t.short + ': ' + v + ' ' + ref + ', ' + (t.word || t.state) },
          [h('span.' + X + '-name', null, h('span.' + X + '-g', null, Kit.icon(glyphOf(t), { size: 14 })), h('span.' + X + '-nm', null, t.short)),
            h('span.' + X + '-trackbox', null, h('span.' + X + '-track.' + X + '-track-none', { 'aria-hidden': 'true' }, h('i.' + X + '-line', { 'data-mode': t.mode, style: { left: LINE + '%' } }))),
            h('span.' + X + '-num', null, h('b', null, v), h('span.' + X + '-ref', null, ref))]);
      }
      wire(btn, cid, () => detailOf(t, r));
      rows.push(btn);
    });
    lanes.forEach((x) => {
      const t = x.t, r = x.r, f = figOf(r);
      const btn = checkBtn('lane', t, { 'aria-label': t.short + (f.sub ? ' ' + f.sub : '') + ': ' + f.v + ', ' + f.ref + ', ' + (t.word || t.state) + '. ' + Math.round(r.used * 100) + '% of its room' },
        [h('span.' + X + '-name', null, h('span.' + X + '-nm', null, t.short)),
          h('span.' + X + '-trackbox', null, f.sub ? h('span.' + X + '-subj', null, f.sub) : null, laneTrack(t, r, false)),
          h('span.' + X + '-num', null, h('b', null, f.v), h('span.' + X + '-ref', null, f.ref))]);
      wire(btn, 'lane:' + t.id + ':' + (r.numbers && r.numbers.rule || ''), () => detailOf(t, r));
      rows.push(btn);
    });

    // the scale's head: where the usual is, and what crossing the line does
    const modes = new Set(spokeTs.filter((x) => x.r && x.t.id !== whyCheck).concat(lanes).map((x) => x.t.mode));
    const legend = ['hold', 'warn'].filter((mo) => modes.has(mo)).map((mo) => h('span.' + X + '-key', { 'data-mode': mo }, h('i'), mo === 'hold' ? 'holds' : 'warns'));
    const scaleHead = legend.length ? h('div.' + X + '-scale', { 'aria-hidden': 'true' },
      h('span'), h('span.' + X + '-axis', null, h('span.' + X + '-usual', null, 'usual'), h('span.' + X + '-keys', { style: { '--at': LINE + '%' } }, legend)), h('span')) : null;

    // the checks that passed with no figure: a tick a check, one tab stop with the arrow keys between them
    let groupsEl = null;
    const groupAnchor = () => groupsEl;
    let tickGroup = null;
    if (ticks.length) {
      const tickEls = ticks.map((t, i) => {
        const b = h('button.' + X + '-tick', { type: 'button', 'data-act': 'check', 'data-check': t.id, 'data-state': t.state, tabindex: i ? '-1' : '0', 'aria-label': t.short + ': ' + (t.word || t.state) }, h('i'));
        Kit.tip(b, t.short);
        wire(b, 'tick:' + t.id, () => detailOf(t, null), groupAnchor);
        return b;
      });
      tickGroup = h('div.' + X + '-group.' + X + '-ticks', { role: 'group', 'data-group': 'passed', 'data-rove': '', 'data-checks': ticks.map((t) => t.id).join(' '),
        'aria-label': ticks.length + ' passed: ' + ticks.map((t) => t.short).join(', ') },
        h('span.' + X + '-glab', { 'aria-hidden': 'true' }, Kit.icon('s-normal', { size: 12 }), h('b', null, String(ticks.length)), 'passed'),
        h('span.' + X + '-tickrow', null, tickEls));
      rove(tickGroup, tickEls);
    }
    // the checks with nothing to judge: one button, the dotted ring, the count, the reason where they share one
    let njBtn = null;
    if (none.length) {
      const why = [...new Set(none.map((t) => t.nothing).filter(Boolean))];
      const short = why.length === 1 ? reasonOf(why[0]) : null;
      njBtn = h('button.' + X + '-group.' + X + '-nj', { type: 'button', 'data-act': 'check-group', 'data-state': 'notJudged', 'data-checks': none.map((t) => t.id).join(' '),
        'aria-label': none.length + ' not judged' + (short ? ', ' + short : '') + ': ' + none.map((t) => t.short).join(', ') },
        Kit.icon('s-notjudged', { size: 14 }), h('b', null, String(none.length)), h('span', null, short || 'not judged'));
      Kit.tip(njBtn, none.map((t) => t.short).join(', '));
      wire(njBtn, 'notJudged', () => h('div.' + X + '-detail', { 'data-tone': 'calm' },
        h('div.' + X + '-njnames', null, none.map((t) => h('span.' + X + '-njname', null, Kit.icon('s-notjudged', { size: 12 }), t.short))),
        why.length ? h('ul.' + X + '-lines', null, why.slice(0, 2).map((s) => h('li', { 'data-k': 'said' }, s))) : null), groupAnchor);
    }
    if (tickGroup || njBtn) groupsEl = h('div.' + X + '-groups', null, tickGroup, njBtn);
    // the section grows into a tall column no further than its rows may (each lane and picture has its own cap)
    const capOf = 22 + rows.reduce((s, b) => s + (b.classList.contains(X + '-spoke') ? 168 : b.classList.contains(X + '-lane-why') ? 56 : 80), 0) + (tickGroup || njBtn ? 56 : 0);
    const checksSec = h('section.' + X + '-sec.' + X + '-checks', { 'data-sec': 'checks', 'aria-label': 'Checks', style: { '--cap': capOf + 'px' } },
      scaleHead, rows.length ? h('div.' + X + '-lanes', null, rows) : null, groupsEl);

    // ----------------------------------------------------------------------------------- the columns ----
    // a column Why draws beside it for this file is left out: never the same picture twice
    const drawn = new Set();
    if (ctx.cause) {
      if (file.picture && file.picture.kind === 'mix' && file.picture.column) drawn.add(file.picture.column);
      let ap = null;
      try { ap = State.apart ? State.apart(d, id) : null; } catch (e) { ap = null; }
      if (ap && ap.columns) ap.columns.forEach((c) => drawn.add(c.column));
      if (lead && lead.numbers) {
        if (lead.numbers.column) drawn.add(lead.numbers.column);
        (lead.numbers.columns || []).forEach((c) => drawn.add(c.column || c));
        (lead.numbers.top || []).forEach((tp) => (tp.columns || []).forEach((c) => drawn.add(c)));
      }
      tests.forEach((t) => {
        if (t.id !== whyCheck || !t.numbers) return;
        (t.numbers.top || []).forEach((tp) => (tp.columns || []).forEach((c) => drawn.add(c)));
        (t.numbers.columns || []).forEach((c) => drawn.add(c.column));
        foundOf(t).forEach((f) => { if (f.column) drawn.add(f.column); });
      });
    }
    // the checks that judge a column, pinned to its line
    const pinsOf = {};
    const pin = (col, t, v) => { (pinsOf[col] = pinsOf[col] || []).push({ t, v }); };
    room.forEach((r) => { if (r.check === 'values' && r.numbers && r.numbers.column) { const t = tests.find((x) => x.id === 'values'); if (t) pin(r.numbers.column, t, fmt.pct(r.numbers.share)); } });
    tests.forEach((t) => {
      if (t.id === 'shares' && spoke(t)) { const g = foundOf(t).find((y) => y.column && known(y.share)); if (g) pin(g.column, t, pts(g)); }
      if (t.id === 'pairs' && spoke(t)) { const g = foundOf(t).find((y) => y.columns && known(y.rows)); if (g) pin(g.columns.find((c) => !drawn.has(c)) || g.columns[0], t, fmt.n(g.rows)); }
    });
    const mid = (v) => (Array.isArray(v.usual) ? (v.usual[0] + v.usual[1]) / 2 : 0);
    const cols = (file.values || []).filter((c) => !drawn.has(c.column) && c.values && c.values.length).map((c) => {
      const col = columns.find((x) => x.name === c.column) || {};
      const vals = c.values.filter((v) => (v.share || 0) > 0 || mid(v) > 0.0005).slice().sort((a, b) => mid(b) - mid(a));
      if (!vals.length) return null;
      const todaySum = vals.reduce((s, v) => s + (v.share || 0), 0), usualSum = vals.reduce((s, v) => s + mid(v), 0) || 1;
      const bad = new Set((col.bad || []).concat(vals.filter((v) => v.bad).map((v) => v.value)));
      const tone = file.tone === 'bad' ? 'bad' : file.tone === 'warn' ? 'warn' : 'ink';
      let x0 = 0;
      const today = todaySum > 0 ? vals.map((v, i) => {
        const w = (v.share || 0) / todaySum;
        const seg = w > 0 ? h('div.' + X + '-seg.' + X + '-s' + Math.min(i, 4), { 'data-bad': bad.has(v.value) ? 'true' : null, 'data-off': v.off ? tone : null, style: { left: pc(x0), width: pc(w) },
          title: v.label + ': ' + (v.shareSaid || fmt.pct(v.share)) + (v.usualSaid ? ' · usual ' + v.usualSaid : '') },
          h('span.' + X + '-segfull', null, v.label + ' ', h('b', null, v.shareSaid || fmt.pct(v.share))), h('span.' + X + '-segpct', null, v.shareSaid || fmt.pct(v.share))) : null;
        v._at = x0; x0 += w;
        return seg;
      }) : [h('i.' + X + '-empty', { 'data-tone': now ? 'bad' : null })];
      let u0 = 0;
      const usual = vals.map((v, i) => { const w = mid(v) / usualSum; const seg = w > 0 ? h('i.' + X + '-useg.' + X + '-s' + Math.min(i, 4), { 'data-bad': bad.has(v.value) ? 'true' : null, style: { left: pc(u0), width: pc(w) } }) : null; u0 += w; return seg; });
      // a written band's limit: a tick where that value's share would reach it
      const limits = todaySum > 0 ? (file.rules || []).filter((r) => r.kind === 'band' && r.column === c.column && r.numbers && r.values).map((r) => {
        const v = vals.find((y) => r.values.indexOf(y.value) >= 0);
        return v && known(v._at) && v._at + r.numbers.high <= 1 ? h('i.' + X + '-limit', { style: { left: pc(v._at + r.numbers.high) }, title: r.says }) : null;
      }) : [];
      const pins = (pinsOf[c.column] || []).map((p) => {
        const b = h('button.' + X + '-pin', { type: 'button', 'data-act': 'check-pin', 'data-check': p.t.id, 'data-tone': toneOf(p.t), tabindex: '-1', 'aria-label': p.t.short + ' ' + p.v },
          Kit.icon(glyphOf(p.t), { size: 12 }), h('span', null, p.t.short), h('b', null, p.v));
        b.addEventListener('click', () => { const main = checksSec.querySelector('[data-act="check"][data-check="' + p.t.id + '"]'); if (main) { main.click(); main.focus({ preventScroll: true }); } });
        return b;
      });
      const score = vals.some((v) => v.off) ? 2 : pins.length ? 1 : 0;
      const el = h('div.' + X + '-col', { 'data-col': c.column, role: 'img', 'aria-label': c.title + ': ' + vals.map((v) => v.label + ' ' + (v.shareSaid || '0')).join(', ') },
        h('span.' + X + '-colname', { title: c.means || c.title }, c.title),
        h('div.' + X + '-stack', null, h('div.' + X + '-today', null, today, limits), h('div.' + X + '-usualbar', null, usual)),
        pins.length ? h('span.' + X + '-pins', null, pins) : h('span.' + X + '-pins'));
      return { el, score };
    }).filter(Boolean).map((x, i) => Object.assign(x, { i })).sort((a, b) => b.score - a.score || a.i - b.i).slice(0, 4);
    const colsSec = cols.length ? h('section.' + X + '-sec.' + X + '-cols', { 'data-sec': 'columns', 'aria-label': 'Columns' },
      h('div.' + X + '-eyebrow', null, 'Values', h('span.' + X + '-keyd', { 'aria-hidden': 'true' }, h('i.' + X + '-kt'), 'today', h('i.' + X + '-ku'), 'usual')),
      cols.map((x) => x.el)) : null;

    // --------------------------------------------------------------------------------- its first rows ----
    let rowsSec = null;
    const sm = file.sample;
    if (sm && sm.rows && sm.rows.length && sm.columns) {
      // the cells a finding is about: a value that moved, and the two cells of a pair found
      const hot = {};
      const add = (col, v) => { (hot[col] = hot[col] || new Set()).add(String(v)); };
      (file.values || []).forEach((c) => c.values.forEach((v) => { if (v.off) add(c.column, v.value); }));
      const pairs = [];
      tests.forEach((t) => { if (!spoke(t)) return; foundOf(t).forEach((f) => { if (f.column && known(f.value)) add(f.column, f.value); if (f.kind === 'pair' && f.columns && f.cells) f.cells.forEach((cell) => pairs.push({ cols: f.columns, cell })); }); });
      // the columns in the file's own order; free text gives way first where there are many
      let take = sm.columns.map((name, k) => ({ k, c: columns.find((x) => x.name === name) || { name, title: name } }));
      if (take.length > 5) { const keep = take.filter((x) => x.c.role !== 'text'); take = (keep.length >= 4 ? keep : take).slice(0, 6); }
      const short = (v, c) => (c.role === 'date' && /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(v) ? v.slice(5, 10) + ' ' + v.slice(11, 16) : v);
      const widthOf = (x) => Math.max(4, Math.min(16, Math.max(String(x.c.title).length + 2, ...sm.rows.slice(0, 8).map((r) => String(short(String(r[x.k]), x.c)).length))));
      const tmpl = take.map((x) => 'minmax(0, ' + widthOf(x) + 'fr)').join(' ');
      // in a narrow column (a phone) four columns: the key, the ones a finding marks, then the rest in order
      const marked = new Set(Object.keys(hot).concat(...pairs.map((p) => p.cols)));
      const pick = take.filter((x) => x.c.role === 'key').concat(take.filter((x) => x.c.role !== 'key' && marked.has(x.c.name)), take.filter((x) => x.c.role !== 'key' && !marked.has(x.c.name))).slice(0, 4);
      const narrow = take.filter((x) => pick.indexOf(x) >= 0);
      const wide = (x) => (pick.indexOf(x) < 0 ? 'true' : null);
      const tmplNarrow = narrow.map((x) => 'minmax(0, ' + widthOf(x) + 'fr)').join(' ');
      const tone = now ? 'bad' : file.tone === 'warn' ? 'warn' : 'ink';
      const rowEls = sm.rows.slice(0, 8).map((row) => h('tr', { role: 'row' }, take.map((x) => {
        const v = String(row[x.k]);
        const inPair = pairs.some((p) => p.cols.indexOf(x.c.name) >= 0 && p.cols.every((col, j) => String(row[sm.columns.indexOf(col)]) === String(p.cell[j])));
        const mark = (hot[x.c.name] && hot[x.c.name].has(v)) || inPair;
        return h('td', { role: 'cell', 'data-wide': wide(x), 'data-role': x.c.role || null, 'data-mark': mark ? 'bad' : null, 'data-tone': mark ? tone : null, title: v }, short(v, x.c));
      })));
      const count = h('span.' + X + '-more', null, Math.min(3, rowEls.length) + ' / ' + fmt.n(sm.total));
      const box = h('div.' + X + '-rowsbox', null, h('table.' + X + '-rows', { role: 'table', 'aria-label': 'First rows', style: { '--cols': tmpl, '--cols-narrow': tmplNarrow } },
        h('thead', { role: 'rowgroup' }, h('tr', { role: 'row' }, take.map((x) => h('th', { role: 'columnheader', scope: 'col', 'data-wide': wide(x), 'data-role': x.c.role || null, title: (ROLE_WORD[x.c.role] || 'Text') + ' · ' + (x.c.means || x.c.title) },
          Kit.icon(ROLE_ICON[x.c.role] || 'file-text', { size: 12 }), h('span', null, x.c.title))))),
        h('tbody', { role: 'rowgroup' }, rowEls)));
      // the count says how many rows stand in view: read again only when the box changes size
      if (root.ResizeObserver) {
        let last = '';
        new root.ResizeObserver(() => {
          if (!box.isConnected) return;
          // every row back, then those that wrapped out of sight taken off the page (the box keeps its height)
          rowEls.forEach((r) => { r.hidden = false; });
          const out = rowEls.filter((r) => r.offsetLeft > 2 || r.offsetTop + r.offsetHeight > box.clientHeight + 1);
          out.forEach((r) => { r.hidden = true; });
          const n = rowEls.length - out.length;
          const said = n + ' / ' + fmt.n(sm.total);
          if (said !== last && n) { last = said; count.textContent = said; }
        }).observe(box);
      }
      rowsSec = h('section.' + X + '-sec.' + X + '-rowsec', { 'data-sec': 'rows', 'aria-label': 'First rows' },
        h('div.' + X + '-eyebrow', null, 'Rows', count), box);
    }

    // --------------------------------------------------------------------------------------- its month ----
    let histSec = null;
    if (file.strip && file.strip.length) {
      const glyph = { unusual: 's-unusual', held: 's-paused', waiting: 's-waiting', kept: 's-notpublished', filled: 's-filled', notJudged: 's-notjudged' };
      const dayEls = file.strip.map((s) => {
        const tone = s.state === 'held' ? (s.tone === 'bad' ? 'bad' : 'ink') : s.state === 'unusual' ? 'warn' : s.state === 'toCome' ? 'come' : 'calm';
        let r = null;
        if (s.state !== 'toCome') { try { r = State.room(id, s.d); } catch (e) { r = null; } }
        const top = r && r.length && known(r[0].used) ? r.reduce((a, x) => (known(x.used) && x.used > a.used ? x : a), r[0]) : null;
        // the room on the month's own scale: the line at 60% of the plot, half again past it at 80%, a far day cut at 92%
        const hgt = top ? Math.max(3, top.used <= 1 ? top.used * 60 : top.used <= 1.5 ? 60 + (top.used - 1) / 0.5 * 20 : 92) : 0;
        const g = glyph[s.state];
        // a Monday's numeral, and the first's, unless it stands beside the day on show (whose numeral it would touch)
        const near = Math.abs(Date.parse(s.d) - Date.parse(d)) === 864e5;
        const mon = !near && (new Date(s.d + 'T12:00:00Z').getUTCDay() === 1 || s.dom === 1);
        const said = fmt.day(s.d) + (s.word ? ', ' + s.word : '') + (top ? ', ' + top.short + ' used ' + Math.round(top.used * 100) + '% of its room' : '');
        const b = h('button.' + X + '-day', { type: 'button', 'data-act': 'ev-day', 'data-d': s.d, 'data-tone': tone, 'data-here': s.d === d ? 'true' : null, 'data-mon': mon ? 'true' : null,
          tabindex: s.d === d ? '0' : '-1', disabled: s.state === 'toCome' ? true : null, 'aria-current': s.d === d ? 'date' : null, 'aria-label': said },
          h('span.' + X + '-plot', null,
            s.state === 'toCome' ? h('i.' + X + '-come') : !top ? h('i.' + X + '-nofig')
              : top.used > 1.5 ? [h('i.' + X + '-mbar', { 'data-far': 'true', style: { height: '86%' } }), h('i.' + X + '-mbar', { 'data-cap': 'true', style: { bottom: '89%', height: '5%' } })]
                : h('i.' + X + '-mbar', { style: { height: hgt + '%' } }),
            g ? h('span.' + X + '-mg', { style: { bottom: 'calc(' + Math.max(hgt, 62) + '% + 3px)' } }, Kit.icon(g, { size: 12 })) : null),
          h('span.' + X + '-dom', null, String(s.dom)));
        Kit.tip(b, said);
        b.addEventListener('click', () => { if (s.d !== d && typeof ctx.openDay === 'function') ctx.openDay(s.d); });
        return b;
      });
      const strip = h('div.' + X + '-strip', { role: 'group', 'data-rove': '', 'aria-label': fmt.monthName(d) + ': room used each day', style: { '--n': String(file.strip.length) } },
        h('i.' + X + '-mline', { 'aria-hidden': 'true' }, h('span', null, 'speaks')), dayEls);
      rove(strip, dayEls.filter((b) => !b.disabled));
      histSec = h('section.' + X + '-sec.' + X + '-month', { 'data-sec': 'history', 'aria-label': 'Its month' },
        h('div.' + X + '-eyebrow', null, 'Room used'), strip);
    }

    // ------------------------------------------------------------------------------------------ about ----
    const aboutBody = h('div.' + X + '-about');
    const details = h('section.' + X + '-sec.' + X + '-aboutsec', { 'data-sec': 'details' },
      Kit.fold('About', aboutBody, { act: 'file-about', onToggle: (on) => {
        const Panels = root.Panels;
        if (on && !aboutBody.childNodes.length && Panels) {
          const c = { file, day: State.day(d), embedded: true };
          const parts = [];
          try { if (typeof Panels.fileFacts === 'function') parts.push(Panels.fileFacts(c)); } catch (e) { /* the facts are optional */ }
          try { if (typeof Panels.fileDetails === 'function') parts.push(...[].concat(Panels.fileDetails(c))); } catch (e) { /* the details are optional */ }
          App.add(aboutBody, parts.filter(Boolean));
        }
        if (!on) aboutBody.replaceChildren();
      } }));

    // --------------------------------------------------------------------------------------- together ----
    const all = h('div.' + X, { 'data-now': now ? 'true' : null, 'data-calm': tests.some(spoke) ? null : 'true' },
      head, factsEl, checksSec, colsSec, rowsSec, histSec, details);
    // Escape closes the open check and leaves the day open: the page's own Escape never sees it
    all.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !open) return;
      e.preventDefault();
      e.stopPropagation();
      close(true);
    });
    // open again what was open before a redraw
    const was = opened[key];
    if (was) { const tg = toggles.find((x) => x.cid === was); if (tg) tg.show(); }
    return all;

    /** One tab stop for a row of buttons, the arrow keys (and Home, End) between them. */
    function rove(group, btns) {
      group.addEventListener('keydown', (e) => {
        const i = btns.indexOf(e.target);
        if (i < 0) return;
        const to = { ArrowLeft: i - 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowDown: i + 1, Home: 0, End: btns.length - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        e.stopPropagation();
        const j = Math.max(0, Math.min(btns.length - 1, to));
        btns.forEach((b, k) => b.setAttribute('tabindex', k === j ? '0' : '-1'));
        btns[j].focus();
      });
      if (!btns.some((b) => b.getAttribute('tabindex') === '0') && btns[0]) btns[0].setAttribute('tabindex', '0');
    }
  };
})(window);
