/*
 * tries/cell-bar/try.js: one number and one proportion bar in each calendar day.
 *
 * The strip of a tick a file goes. A day's cell shows, in this order and always in the same place:
 *   - its numeral (with the flag of a rule change taking effect) and, at the top right, the worst state's glyph;
 *   - ONE headline number: how many files were not as usual that day (absent on a quiet day). Where no file was off
 *     but a step was (Thu Mar 7: Platform impact), the number counts those steps and its word says "step";
 *   - under it its word, in the state's colour role: unusual (amber), held (rose: only a day that waits now),
 *     decided (pale ink), or "off" where the files were off in more than one way (the bar says how);
 *   - under that the name of what was off (the day's cause: a file or a step), "+N" where more files were off;
 *   - at the foot the files judged, "20 ✓" (Geist Mono, dim), TODAY at its right on today;
 *   - and ONE full-width bar: the day's files by state as a 100% stacked bar, in order of severity from the left
 *     (as usual, unusual, decided, held). Every segment that is not "as usual" rises above the bar, sits after a notch
 *     and has its own shape: unusual a solid end 8 px tall, decided a hatched one 8 px tall, held a solid one 10 px
 *     tall; not judged is a hollow 4 px box. Each segment is at least 4 px wide, so one file in 2,000 still shows;
 *     the number says how many it really is.
 * A day to come: its numeral dimmed (the page's), an outlined empty bar, no count. In the small month before: the
 * numeral, the glyph and the bar.
 *
 * What appears goes by the cell's own height (a size container on the part's wrapper): under 64 px the numeral, the
 * glyph and the bar; from 64 px the headline number too; from 100 px its word, the name and the files judged; from
 * 126 px a line more (how the day was decided, or how many outputs wait today); from 156 px when it went out (on a day
 * that needed a look: a quiet day goes out at the same time every day).
 *
 * Facts: State.cell(d) (outcome, cause, outputs, wentOut, decided), State.day(d) (its held and unusual findings on
 * steps) and the cell's ticks (the files with their states; N of them in the stress picture, ?sources=N).
 * Hooks: none added; the cell's button (data-act="day") stays the page's.
 */
(function (root) {
  'use strict';
  const P = root.OverviewParts = root.OverviewParts || {};

  // Draw the name of what was off under the word (try.css shows it only where it has room: 88 px wide or 128 px tall).
  const NAME_LINE = true;

  // A file's state as the bar counts it. On a day someone decided, a file that held it is "decided".
  const DECIDED_DAY = { decided: true, kept: true };
  function stateOf(t, day) {
    const s = t.state;
    if (s === 'fine' || s === 'normal') return 'fine';
    if (s === 'unusual') return 'unusual';
    if (s === 'held' || s === 'refused' || s === 'waiting') return DECIDED_DAY[day.outcome] ? 'decided' : 'held';
    if (s === 'kept' || s === 'decided' || s === 'waited') return 'decided';
    if (s === 'notJudged') return 'notJudged';
    return null;                                                  // to come, not arrived: no file of it was judged
  }
  const ORDER = ['fine', 'unusual', 'decided', 'held', 'notJudged'];
  const WORD = { unusual: 'unusual', decided: 'decided', held: 'held' };
  const RANK = { held: 3, decided: 2, unusual: 1 };

  const arrived = (day) => !!day && !day.toCome && day.outcome !== 'toCome' && day.outcome !== 'notArrived';
  const fmtN = (n) => (root.App && root.App.fmt && root.App.fmt.n ? root.App.fmt.n(n) : String(n));

  // State.cell and State.day once a day a draw: the page builds a fresh month for every draw, so the month is the key.
  const memo = new WeakMap();
  function facts(State, month, d) {
    let m = month && typeof month === 'object' ? memo.get(month) : null;
    if (month && typeof month === 'object' && !m) { m = new Map(); memo.set(month, m); }
    if (m && m.has(d)) return m.get(d);
    let cell = null, day = null;
    try { cell = State.cell ? State.cell(d) : null; } catch (e) { cell = null; }
    try { day = State.day(d); } catch (e) { day = null; }
    const out = { cell, day };
    if (m) m.set(d, out);
    return out;
  }

  P.cell = function (ctx) {
    const { h, day, pieces, State } = ctx;
    const here = arrived(day);
    const counts = { fine: 0, unusual: 0, decided: 0, held: 0, notJudged: 0 };
    (ctx.ticks || []).forEach((t) => { const s = stateOf(t, day); if (s) counts[s] += 1; });
    const judged = counts.fine + counts.unusual + counts.decided + counts.held;
    const off = counts.unusual + counts.decided + counts.held;
    const total = judged + counts.notJudged;

    // the headline: files off; else the steps off on a day no file was
    let n = off, word = null, tone = null;
    const kinds = ['held', 'decided', 'unusual'].filter((k) => counts[k]);
    if (off) {
      const worst = kinds[0];
      word = kinds.length === 1 ? WORD[worst] : 'off';
      tone = worst;
    }
    const f = here && !ctx.small ? facts(State, ctx.month, day.d) : { cell: null, day: null };
    if (!off && here && f.day) {
      const steps = [].concat(f.day.held || [], f.day.unusual || []).filter((x) => x.kind === 'step');
      const names = Array.from(new Set(steps.map((x) => x.name)));
      if (names.length) {
        n = names.length;
        word = n === 1 ? 'step' : 'steps';
        tone = (f.day.held || []).some((x) => x.kind === 'step') && !DECIDED_DAY[day.outcome] ? 'held' : 'unusual';
      }
    }

    // what was off, by name: the day's cause, and how many more files
    let name = null;
    const cause = (f.cell && f.cell.cause) || day.cause || null;
    if (NAME_LINE && n && cause && cause.name) {
      const more = off && cause.kind === 'file' ? off - 1 : 0;
      name = h('span.cb-name', null, h('span.cb-name-t', null, cause.name), more > 0 ? h('span.cb-more.num', null, '+' + fmtN(more)) : null);
    }

    // a line more, from 126 px: how it was decided, or what waits today
    let more = null;
    if (here && f.cell) {
      const c = f.cell;
      if (c.outputs && c.outputs.waiting && day.tone === 'bad') more = h('span.cb-more-line', { 'data-tone': 'bad' }, h('span.num', null, fmtN(c.outputs.waiting)), ' wait');
      else if (c.decided && day.mark && day.mark !== day.word) more = h('span.cb-more-line', null, day.mark);
    }
    const out = n && here && f.cell && f.cell.wentOut ? h('span.cb-out', null, 'Out ', h('span.num', null, f.cell.wentOut.time)) : null;

    // the bar
    const bar = h('span.cb-bar', { 'aria-hidden': 'true', 'data-empty': here && total ? null : 'true' });
    if (here && total) {
      ORDER.forEach((k) => {
        if (!counts[k]) return;
        const seg = h('i.cb-seg', { 'data-s': k });
        seg.style.flexGrow = String(counts[k]);
        bar.append(seg);
      });
    }

    const top = h('span.cb-top', null, pieces.top, pieces.glyph);
    const head = n ? h('span.cb-head', { 'data-tone': tone },
      h('span.cb-n.num', null, fmtN(n)),
      h('span.cb-w', null, word),
      name) : null;
    const foot = h('span.cb-foot', null,
      here && judged ? h('span.cb-judged.num', { title: fmtN(judged) + ' of ' + fmtN(total) + ' files judged' },
        h('span.cb-jn', { 'data-short': judged < total ? 'true' : null }, judged < total ? fmtN(judged) + ' of ' + fmtN(total) : fmtN(judged)), ctx.Kit.icon('check', { size: 12, cls: 'cb-tick' })) : null,
      day.isToday ? h('span.cb-today', null, 'Today') : null);

    return h('span.cb', { 'data-small': ctx.small ? 'true' : null, 'data-here': here ? 'true' : null, 'data-rank': tone ? String(RANK[tone] || 0) : null },
      h('span.cb-in', null, top, head, more, out, h('span.cb-gap'), ctx.small ? null : foot, bar));
  };
})(window);
