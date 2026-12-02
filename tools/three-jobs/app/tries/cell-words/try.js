// cell-words: the day in words. A calendar day's cell says what happened in it, in place of the strip of a tick a
// file: under the numeral and the glyph, the outcome in a word or two (Unusual, Paused, As is, New level, Filled,
// Sent again, Kept Tue 26), then the short name of what was off (the file, or the step where the finding is on a
// step: Thu Mar 7 says Platform impact), two at most and then "+N". At the foot of every day that went out, in the
// same place, a dim tick: the day's checks ran and it went out; with the time it went out where that was later than
// its files arrived (a decision cost readers time). Today paused: Paused, the file, and how many outputs wait. A day
// to come: its numeral, dimmed, and nothing else. The cell says more as it grows (try.css: by the cell's own height),
// never something different. Every word and number from State: the calendar day (ctx.day), State.cell(d) for when it
// went out and what waits, State.record() for the word of a rule change.
(function (root) {
  'use strict';
  const P = root.OverviewParts = root.OverviewParts || {};

  // The record's own word for a rule change ("Rule change"), read once a session from State.record(); null where no
  // change is in the record, and the line is then left out.
  let changeWord;
  function wordOfChange(State) {
    if (changeWord !== undefined) return changeWord;
    try { const e = State.record().find((x) => x.kind === 'change'); changeWord = e ? e.word : null; } catch (err) { changeWord = null; }
    return changeWord;
  }
  // An event's kind in a word, from its own `kindSaid` ("Going on: a migration" → "Migration").
  function wordOfEvent(e) {
    const s = String(e.kindSaid || '').split(':').pop().trim().replace(/^(a|an|the)\s+/i, '');
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : null;
  }
  // "Tue Mar 26" → "Tue 26": the day readers kept, said in a cell's room.
  const shortDay = (label) => { const p = String(label || '').split(' '); return p.length === 3 ? p[0] + ' ' + p[2] : label; };

  const OFF = (t) => t && t.state && t.state !== 'fine' && t.state !== 'toCome' && t.state !== 'notArrived' && t.state !== 'notBuilt';

  /** The outcome in a word or two, as the record says it. */
  function outcomeWord(day, cell, State) {
    if (day.outcome === 'waiting') return day.word;                                      // Paused
    if (day.outcome === 'kept') {
      let r = null;
      try { r = State.day(day.d).readers; } catch (err) { r = null; }
      return r && r.label ? 'Kept ' + shortDay(r.label) : day.word;
    }
    if (day.outcome === 'decided') {
      if (day.how === 'corrected' && cell && cell.sentAgain > 0) return 'Sent again';
      return day.mark || day.word;
    }
    if (day.outcome === 'unusual' || day.outcome === 'unjudged') return day.word;
    return null;
  }

  /** What was off: the cause first (a file, a step or a table), then the other files off that day, two at most. */
  function offNames(day, ticks) {
    const names = [];
    if (day.cause && day.cause.name) names.push(day.cause.name);
    ticks.filter(OFF).forEach((t) => { if (names.indexOf(t.name) < 0) names.push(t.name); });
    return { shown: names.slice(0, 2), more: Math.max(0, names.length - 2) };
  }

  P.cell = function (ctx) {
    const { h, day, pieces, State, Kit, App } = ctx;
    if (ctx.small) return [pieces.top, pieces.glyph];                                    // the month before: numeral and mark
    const ticks = ctx.ticks || [];
    const arrived = ticks.length > 0;
    if (!arrived && !day.isToday) return [pieces.top, pieces.glyph];                    // a day to come: its numeral alone
    let cell = null;
    try { cell = State.cell ? State.cell(day.d) : null; } catch (err) { cell = null; }

    const looked = ['waiting', 'kept', 'decided', 'unusual', 'unjudged'].indexOf(day.outcome) >= 0;
    let word = outcomeWord(day, cell, State), names = null, quietWord = null;
    if (looked) names = offNames(day, ticks);
    else {
      // a quiet day with something planned on it: its flag (the page's) and a word; nothing coloured
      if (day.changes && day.changes.some((c) => c.role === 'from')) quietWord = wordOfChange(State);
      else if (day.events && day.events.length) quietWord = wordOfEvent(day.events[0]);
    }

    const body = h('span.cw-body', { 'aria-hidden': 'true' });
    if (word) body.append(h('span.cw-word', null, word));
    else if (quietWord) body.append(h('span.cw-word.cw-plan', null, quietWord));
    if (names && names.shown.length) {
      // two lines' room: up to two names, then "+N"; one line's room: the first name, then "+N" for the rest
      body.append(h('span.cw-names', null, names.shown.join(', '), names.more ? h('span.cw-more.num', null, ' +' + names.more) : null));
      const rest = names.shown.length - 1 + names.more;
      body.append(h('span.cw-name1', null, h('span.cw-n', null, names.shown[0]), rest ? h('span.cw-more.num', null, '+' + rest) : null));
    }
    // taller cells: how many files were off, of how many came (the count that scales to any number of files)
    if (looked && arrived) {
      const off = ticks.filter(OFF).length;
      body.append(h('span.cw-count.num', null, App.fmt.n(off) + ' of ' + App.fmt.n(ticks.length) + ' files'));
    }
    // the foot, in the same place in every cell
    const waiting = cell && cell.outputs ? cell.outputs.waiting : 0;
    let foot = null;
    if (day.outcome === 'waiting' && waiting > 0) {
      foot = h('span.cw-foot.cw-wait', null, Kit.icon('hourglass', { size: 12, cls: 'cw-ico' }), h('span.num', null, waiting + ' wait'));
    } else if (cell && cell.wentOut) {
      const late = cell.wentOut.afterMinutes !== null && cell.wentOut.afterMinutes > 0;
      foot = h('span.cw-foot' + (late ? '.cw-late' : ''), null, Kit.icon('check', { size: 12, cls: 'cw-ico' }),
        h('span.cw-time.num', null, cell.wentOut.time));
    }
    if (foot) body.append(foot);
    return [pieces.top, pieces.glyph, pieces.today, body];
  };
})(window);
