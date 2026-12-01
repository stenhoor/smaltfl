/*
 * views/status.js: the status page (App.view 'status') and the share sheet (App.sheet 'share').
 *
 * The status page is what leadership reads: App.go('status', { ym }) for a month ('2024-03'; the month the page
 * opens on where none is named; { measure: 'coverage' } opens the score's chart on coverage). One column: the answer
 * in two tones, the number that can be quoted with what to say with it, three figures each with a small picture, a
 * bar a day with a note under each day that needed someone, what was done about each, and the score with its parts.
 * Every fact is State.status(ym) and State.score(ym); nothing is rose but a day that waits now.
 *
 * The share sheet shows what will be sent and copies it three ways:
 *   App.openSheet('share', { what: 'status', ym })     the status page of a month
 *   App.openSheet('share', { what: 'brief', date })    a day's brief, cause first (State.brief(date))
 * Its preview is an SVG drawn here; "Copy as image" draws the same picture again with system fonts, rasterises it
 * through a canvas and writes a PNG to the clipboard. Where the browser refuses, the picture is shown to be saved.
 *
 * Hooks (data-act): status-month-prev, status-month-next, quote-copy, status-state (data-state), status-day
 * (data-day: a note under the bar, a mark of the second figure, a row of "What was done"), score-measure
 * (data-measure), share (in the bar), share-link, share-text, share-image.
 */
(function () {
  'use strict';

  const App = window.App, State = window.State, Kit = window.Kit, Charts = window.Charts;
  const h = App.h, fmt = App.fmt, date = App.date;

  // Two of lucide's drawings icons.js does not carry, copied unchanged from lucide-static.
  if (window.ICONS && !window.ICONS.quote) {
    window.ICONS.quote = '<path d="M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z" /><path d="M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z" />';
  }
  if (window.ICONS && !window.ICONS.text) {
    window.ICONS.text = '<path d="M21 5H3" /><path d="M15 12H3" /><path d="M17 19H3" />';
  }

  // ---------------------------------------------------------------------------------------------- small helpers ----

  /** A text's sentences: "1 day is paused. 30 of 31 are published." is two. */
  function sentences(text) {
    return String(text || '').split(/(?<=[.!?])\s+(?=\S)/).filter(Boolean);
  }

  /** The two tones of a headline: its first sentence, then the rest; one sentence is cut at its colon. */
  function twoTones(text) {
    const parts = sentences(text);
    if (parts.length > 1) return [parts[0], parts.slice(1).join(' ')];
    const cut = String(text || '').indexOf(': ');
    return cut > 0 ? [text.slice(0, cut + 1), text.slice(cut + 2)] : [text || '', ''];
  }

  /** A sentence's opening clause and what follows it: cut at the first colon or comma. */
  function leadOf(text) {
    const m = /^(.{12,}?)([:,])\s+(.+)$/.exec(String(text || ''));
    return m ? { lead: m[1], mark: m[2], rest: m[3] } : { lead: String(text || ''), mark: '', rest: '' };
  }

  /** The months the record has days of, as known now: the stepper moves among them. */
  function monthsKnown() {
    return State.months().map((m) => m.month);
  }

  /**
   * A day's mark alone, inside a control that says the rest itself (its aria-label names the day and its state):
   * the kit's state glyph, without the word the kit keeps for a screen reader, which the control's own name replaces.
   */
  function glyphOf(day, size) {
    const el = Kit.state.day(day, { bare: true, size: size || 'sm', wash: false });
    const word = el.querySelector('.sr');
    if (word) word.remove();
    el.setAttribute('aria-hidden', 'true');
    return el;
  }

  /** Open a day beside the page. The panel is another piece: the frame says so where nobody built it. */
  function openDay(d) {
    App.openPanel({ kind: 'day', id: d });
  }

  /**
   * Where each bar of Charts.strip's bar a day stands, as CHARTS.md lays it out: bars up to `bar` px wide, two pixels
   * apart, four more before each Monday, packed from the left. The notes and the lights of this page stand by it.
   */
  function barPlaces(days, width, bar) {
    const GAP = 2, WEEK = 4, n = days.length;
    const weeks = days.filter((x, i) => i > 0 && date.dow(x.d) === 1).length;
    const bw = Math.max(3, Math.min(bar, Math.floor((width - (n - 1) * GAP - weeks * WEEK) / n)));
    const at = {};
    let x = 0;
    days.forEach(function (day, i) {
      if (i > 0) x += GAP + (date.dow(day.d) === 1 ? WEEK : 0);
      at[day.d] = { left: x, mid: x + bw / 2 };
      x += bw;
    });
    return { bw: bw, at: at, width: x };
  }
  /** The width a month of bars takes at a bar's width. */
  const barsWidth = (days, bar) => barPlaces(days, 1e6, bar).width;

  // ------------------------------------------------------------------------------------------- the status page ----

  const BAR = 16, BAR_MIN = 12, BAR_H = 48;      // a bar's width, its least on a narrow window, its height
  const NOTE_H = 24, NOTE_AT = 9, NOTE_GAP = 4;        // a row of notes, where a note's mark stands in it, the room above the first row
  const STATE_KEYS = { auto: 'normal', decided: 'decided', waiting: 'waiting', kept: 'kept' };      // a state of the page, as a day's outcome

  const page = { el: null, ym: null, measure: 'score', lit: null, pinned: null, parts: null, watch: null };

  /** The line above the title: the flow, the month with previous and next, and when this was known. */
  function metaLine(status) {
    const months = monthsKnown(), i = months.indexOf(status.month);
    const step = (to, label, act, icon) => Kit.button(label, {
      kind: 'ghost', sm: true, iconOnly: true, icon: icon, act: act, disabled: !to,
      onClick: () => { if (to) App.go('status', { ym: to }, { replace: true }); },
    });
    return h('div.sp-meta', null,
      h('span.sp-meta-flow', null, Kit.icon('s-flow', { size: 14 }), h('span', null, State.flows()[0].name)),
      h('span.sp-step', { role: 'group', 'aria-label': 'Month' },
        step(months[i - 1], 'The month before', 'status-month-prev', 'chevron-left'),
        h('b.sp-step-name.num', { 'aria-live': 'polite' }, status.name),
        step(months[i + 1], 'The month after', 'status-month-next', 'chevron-right')),
      h('span.sp-meta-known.num', null, Kit.icon('clock', { size: 14 }), h('span', null, 'as known ' + status.asOf.label)));
  }

  /** The glyph beside a caveat: the mark of the day it is about, or the fall of a measure a change cut. */
  function caveatMark(text, status) {
    const why = (status.score.noScoreWhy || []).find((x) => x.said === text);
    if (why) {
      const key = why.kind === 'waits' ? 'waiting' : why.kind === 'kept' ? 'kept' : 'unjudged';
      return Kit.state(key, { bare: true, size: 'sm', wash: false });
    }
    const cut = (status.score.cuts || []).find((c) => text.indexOf(c.label) >= 0);
    return h('span.sp-cav-ico', null, Kit.icon(cut ? 'trending-down' : 'info', { size: 14 }));
  }

  /** One thing to say with the number: a short line; a long one keeps its opening clause and unfolds the rest. */
  function caveat(text, status) {
    const mark = caveatMark(text, status), cut = leadOf(text);
    if (!cut.rest) return h('li.sp-cav', null, mark, h('p', null, h('b', null, cut.lead)));
    return h('li.sp-cav', null, mark,
      h('details.sp-cav-more', null,
        h('summary', null, h('b', null, cut.lead), Kit.icon('chevron-right', { size: 14 })),
        h('p', null, cut.rest)));
  }

  /** The card that answers "can I quote the number?": the figure, its own sentence, what to say with it, Copy. */
  function quoteCard(status) {
    const q = status.quote;
    if (!q) return null;
    const said = sentences(q.said);
    const copy = Kit.copy(() => [q.said].concat(q.caveats).join('\n'), { kind: 'line', sm: true, act: 'quote-copy', label: 'Copy' });
    return h('section.sp-quote.k-card', { 'aria-label': 'The number to quote', 'data-ok': q.ok ? '' : null },
      h('div.sp-quote-head', null,
        h('span.sp-quote-flag', null, Kit.icon(q.ok ? 'quote' : 'clock', { size: 14 }), h('span', null, q.ok ? 'Can be quoted' : 'Not final yet')),
        copy),
      h('div.sp-quote-main', null,
        h('p.sp-quote-fig', null, h('b.t-fig.num', null, fmt.n1(q.value)), h('span', null, 'of ' + fmt.n(status.numbers[2].of))),
        h('p.sp-quote-said', null, said.length > 1 ? [h('b', null, said[0]), ' ', said.slice(1).join(' ')] : q.said)),
      q.caveats.length ? h('div.sp-quote-say', null,
        h('span.t-label', null, 'Say with it'),
        h('ul.sp-cavs', null, q.caveats.map((c) => caveat(c, status)))) : null);
  }

  /** The days that needed a decision, as their marks: the second figure's picture. Each opens its day. */
  function decisionMarks(status) {
    const days = status.numbers[1].days;
    if (!days.length) return null;
    const wrap = h('div.sp-marks', { role: 'group', 'aria-label': 'The days that needed a decision' }, days.map(function (day) {
      const bar = status.bars.find((b) => b.d === day.d) || day;
      return h('button.sp-mark', {
        type: 'button', 'data-act': 'status-day', 'data-day': day.d, 'aria-label': day.label + ': ' + (day.mark || bar.word),
        onclick: () => openDay(day.d), onmouseenter: () => light(day.d), onmouseleave: () => light(null), onfocus: () => light(day.d), onblur: () => light(null),
      }, glyphOf(bar, 'md'));
    }));
    Kit.tip(wrap, (el) => { const b = status.bars.find((x) => x.d === el.dataset.day); return b ? b.label + ' · ' + (b.mark || b.word) : ''; }, { within: '.sp-mark' });
    return wrap;
  }

  /** One figure with its picture under it: the kit's stat, then the drawing at the cell's width. */
  function figure(stat, picture) {
    return h('div.sp-num', null, Kit.stat(stat), picture ? h('div.sp-num-pic', null, picture) : null);
  }

  /**
   * The third figure. The card above already leads with the score readers may quote, so where it stands this figure
   * is the month's move ("Score change · +0.3 points since Mar 1") and its line draws the month; with no card, or no
   * day to set it against yet, it is the score.
   */
  function scoreStat(status, score, known) {
    if (!known) return { label: score.label, value: '–' };
    if (status.quote && score.change) {
      return { label: 'Score change', value: score.change, unit: 'points since ' + score.sinceLabel };
    }
    return { label: score.label, value: fmt.n1(score.value), unit: 'of ' + fmt.n(score.of), change: score.change, since: score.change ? 'since ' + score.sinceLabel : null };
  }

  /** The three figures, each with a small picture: a strip of the month, the days decided, the score's line. */
  function numbers(status) {
    const auto = status.numbers[0], paused = status.numbers[1], score = status.numbers[2];
    const mini = Charts.strip(status.bars, { height: 24, today: false, onHover: (d) => light(d, 'mini') });
    page.parts.mini = mini;
    const before = date.month(date.add(status.month + '-01', -1));
    const band = monthsKnown().indexOf(before) >= 0 ? State.score(before).band : null;
    const known = score.value !== null && score.value !== undefined;
    return h('section.sp-nums', { 'aria-label': 'The month in three figures' },
      figure({ label: auto.label, value: fmt.n(auto.value), unit: 'of ' + fmt.n(auto.of) }, mini),
      figure({ label: paused.label, value: fmt.n(paused.value), unit: 'of ' + fmt.n(paused.of) }, decisionMarks(status)),
      figure(scoreStat(status, score, known), known ? Charts.spark(score.series, { band: band, label: score.label, height: 32 }) : null));
  }

  /**
   * The notes under the bar: one a day that needed someone, and days in a row about one file, with one cause and one
   * state, one note that names them all ("Logging · Mar 5–6"), as the landing page's notes are. Each knows its bars.
   */
  function noteRuns(noted, names) {
    const runs = [];
    noted.forEach(function (b) {
      const last = runs[runs.length - 1], prev = last && last.bars[last.bars.length - 1];
      const name = names[b.d] || null;
      if (prev && name && names[prev.d] === name && prev.what === b.what && prev.key === b.key && date.diff(prev.d, b.d) === 1) last.bars.push(b);
      else runs.push({ name: name, bars: [b] });
    });
    return runs;
  }

  /** "Mar 5–6": the days of a run of notes, the month said once. */
  function runDays(bars) {
    const first = fmt.dayShort(bars[0].d), last = bars[bars.length - 1].d;
    return bars.length > 1 ? first + '–' + Number(last.slice(8)) : first;
  }

  /** A note under the bar, at its first day: the day's mark and the name of what it was about. It opens the day. */
  function noteOf(run) {
    const bar = run.bars[0], many = run.bars.length > 1, days = run.bars.map((b) => b.d);
    const said = run.bars.map((b) => b.label + ': ' + (b.done ? b.done.text : b.word)).join('. ');
    return h('button.sp-note', {
      type: 'button', 'data-act': 'status-day', 'data-day': bar.d, 'data-days': days.join(' '), 'data-key': bar.key, 'data-outcome': bar.outcome,
      'aria-label': (many ? (run.name || bar.what) + ', ' + runDays(run.bars) + ', ' + bar.what : bar.label + ': ' + bar.what) + '. ' + said,
      onclick: () => openDay(bar.d), onmouseenter: () => light(bar.d), onmouseleave: () => light(null), onfocus: () => light(bar.d), onblur: () => light(null),
    }, glyphOf(bar), h('b', null, run.name || bar.mark || bar.word), many ? h('span.sp-note-days.num', null, '· ' + runDays(run.bars)) : null);
  }

  /** A note's hover card: what it was about, then each of its days with what was done on it. */
  function noteCard(run) {
    if (run.bars.length === 1) return doneCard(run.bars[0]);
    const first = run.bars[0];
    const rows = run.bars.map((b) => h('div.sp-hc-day', null,
      Kit.state.day(b, { bare: true, size: 'sm' }),
      h('span.num', null, b.label),
      h('b', null, b.done ? b.done.text : b.word),
      b.done && b.done.by ? h('span.sp-hc-who', null, b.done.by.name) : null));
    return [h('div.k-hc-top', null, h('span', null, (run.name || '') + ' · ' + runDays(run.bars)), Kit.state(STATE_KEYS[first.key] || first.key, { size: 'sm' })),
      h('div.k-hc-title', null, first.what)].concat(rows);
  }

  /** One state of the key: its mark and word, its count, and the days it lights. */
  function keyRow(key, mark, n, means, sub) {
    const row = h('button.sp-key-row', {
      type: 'button', 'data-act': 'status-state', 'data-state': key, 'aria-pressed': 'false', 'data-sub': sub ? '' : null,
      onmouseenter: () => lightState(key), onmouseleave: () => lightState(null), onfocus: () => lightState(key), onblur: () => lightState(null),
      onclick: () => { page.pinned = page.pinned === key ? null : key; lightState(null); },
    }, mark, h('b.num', null, fmt.n(n)));
    if (means) Kit.tip(row, means, { placement: 'top' });
    return h('li', null, row);
  }

  /**
   * The few states, said by what readers got, each with its count; pointing at one lights its days. A state no day
   * of the month is in is left out; the days that went out with something unusual are said under "On its own".
   */
  function stateKey(status) {
    const rows = [];
    status.states.filter((s) => s.n > 0).forEach(function (s) {
      rows.push(keyRow(s.key, Kit.state(STATE_KEYS[s.key] || s.key, { word: s.word, wash: false }), s.n, s.means));
      if (s.unusual) rows.push(keyRow('unusual', Kit.state('unusual', { size: 'sm' }), s.unusual, null, true));
    });
    return rows.length ? h('ul.sp-key', { 'aria-label': 'What readers got' }, rows) : null;
  }

  /** The month before, as a small strip to set this one against; the sentence that compares them is its tooltip. */
  function monthBefore(status) {
    const months = monthsKnown(), before = months[months.indexOf(status.month) - 1];
    if (!before) return null;
    const el = h('button.sp-before', { type: 'button', 'aria-label': fmt.month(before) + (status.against ? '. ' + status.against : ''), onclick: () => App.go('status', { ym: before }, { replace: true }) },
      h('span.sp-before-name', null, fmt.monthName(before), Kit.icon('arrow-right', { size: 12 })),
      Charts.strip(State.status(before).bars, { height: 14, today: false, keys: false }));
    if (status.against) Kit.tip(el, status.against, { placement: 'left' });
    return el;
  }

  /** A bar a day, a note under each day that needed someone, and the states beside it. */
  function monthBlock(status) {
    const names = {};
    State.needed(status.month).forEach((n) => { names[n.d] = n.name; });
    const strip = Charts.strip(status.bars, { as: 'bars', bar: BAR, height: BAR_H, onHover: (d) => light(d, 'strip') });
    const veils = h('div.sp-veils', { 'aria-hidden': 'true' }, status.bars.map((b) => h('i.sp-veil', { 'data-day': b.d, 'data-key': b.key || '', 'data-outcome': b.outcome })));
    const runs = noteRuns(status.bars.filter((b) => b.key && b.key !== 'auto'), names);
    const notes = h('div.sp-notes', null, runs.map(noteOf));
    Kit.hovercard(notes, (card, el) => { const run = runs.find((r) => r.bars[0].d === el.dataset.day); return run ? noteCard(run) : null; },
      { within: '.sp-note', placement: 'right-start', width: 320, delay: 350 });
    const bars = h('div.sp-bars', { style: { width: barsWidth(status.bars, BAR) + 'px', minWidth: barsWidth(status.bars, BAR_MIN) + 'px' } }, strip, veils, notes);
    const scroll = h('div.sp-bars-scroll', null, bars);
    page.parts.strip = strip; page.parts.bars = bars; page.parts.notes = notes; page.parts.veils = veils; page.parts.days = status.bars; page.parts.scroll = scroll;
    return h('section.sp-month', { 'aria-label': 'A bar a day' }, scroll, h('div.sp-month-side', null, stateKey(status), monthBefore(status)));
  }

  /**
   * Put each note under its day and the veils over their bars. The notes are stacked from the last day back: a
   * later note keeps the first row, an earlier one that would run into it steps down a row, so the line that ties a
   * note to its day never crosses another note.
   */
  function placeMonth() {
    const p = page.parts;
    if (!p || !p.bars || !p.bars.isConnected) return;
    const width = p.bars.clientWidth;
    if (!width) return;
    const places = barPlaces(p.days, width, BAR);
    const room = Math.max(width, p.scroll.clientWidth);     // how far right a note may reach: the bars, or the strip's window where it is wider
    const free = [];                     // a row at a time: how far right a note may reach before a note or a line already there
    Array.prototype.slice.call(p.notes.children).reverse().forEach(function (el) {
      const days = (el.dataset.days || el.dataset.day).split(' ');
      let at = places.at[days[0]];
      if (!at) return;
      const end = places.at[days[days.length - 1]] || at, span = Math.round(end.mid - at.mid);
      // a note that would run past the last bar hangs to the left of its last day instead, its stem at its right end
      const flip = at.mid - NOTE_AT + el.offsetWidth > room && end.mid + NOTE_AT - el.offsetWidth >= 0;
      if (flip) at = end;
      // a note of days in a row has a stem to each: the second stands the run's width from the first
      if (span > 0) { el.setAttribute('data-run', ''); el.style.setProperty('--sp-span', span + 'px'); } else el.removeAttribute('data-run');
      const left = Math.round(flip ? at.mid + NOTE_AT - el.offsetWidth : at.mid - NOTE_AT), right = left + el.offsetWidth;
      if (flip) el.setAttribute('data-flip', ''); else el.removeAttribute('data-flip');
      let r = 0;
      while (free[r] !== undefined && right + 8 > free[r]) r += 1;
      free[r] = left;
      for (let above = 0; above < r; above += 1) free[above] = Math.min(free[above], at.mid - 4);
      el.style.left = left + 'px';
      el.style.top = (r * NOTE_H) + 'px';
      el.style.setProperty('--sp-stem', (r * NOTE_H + NOTE_GAP) + 'px');
    });
    p.notes.style.height = (free.length * NOTE_H) + 'px';
    Array.prototype.forEach.call(p.veils.children, function (el) {
      const at = places.at[el.dataset.day];
      if (!at) return;
      el.style.left = (at.left - 1) + 'px';
      el.style.width = (places.bw + 2) + 'px';
    });
  }

  /** Light a day wherever this page shows it: its bar, its note, its row, the score's line. */
  function light(d, from) {
    const p = page.parts;
    if (!p || page.lit === d) return;
    page.lit = d;
    if (p.strip && from !== 'strip') p.strip.focus(d);
    if (p.mini && from !== 'mini') p.mini.focus(d);
    if (p.line && from !== 'line') p.line.focus(d);
    page.el.querySelectorAll('[data-lit]').forEach((el) => el.removeAttribute('data-lit'));
    if (d) page.el.querySelectorAll('.sp-note[data-days~="' + d + '"], .sp-done-row[data-day="' + d + '"], .sp-mark[data-day="' + d + '"]').forEach((el) => el.setAttribute('data-lit', ''));
    App.set('hover:day', d || null);
  }

  /** Light the days that count under one state, and step the others back. A press keeps a state lit. */
  function lightState(key) {
    const p = page.parts;
    if (!p || !p.bars) return;
    key = key || page.pinned || null;
    const under = (el) => (key === 'unusual' ? el.dataset.outcome === 'unusual' : el.dataset.key === key);
    p.bars.querySelectorAll('.sp-veil, .sp-note').forEach((el) => { if (key && !under(el)) el.setAttribute('data-off', ''); else el.removeAttribute('data-off'); });
    page.el.querySelectorAll('.sp-key-row').forEach((el) => el.setAttribute('aria-pressed', String(page.pinned === el.dataset.state)));
  }

  /** What was done about a day, in a hover card: each decision in turn, with its reason in their words. */
  function doneCard(bar) {
    const top = h('div.k-hc-top', null, h('span', null, bar.label), Kit.state.day(bar, { size: 'sm' }));
    const title = h('div.k-hc-title', null, bar.what);
    if (!bar.done) {
      const wait = State.waiting().find((w) => w.d === bar.d);
      return [top, title, wait ? h('div.k-hc-foot', null, wait.waited) : null];
    }
    const steps = bar.done.steps.map((s) => h('div.sp-hc-step', null,
      h('div.k-hc-text', null, h('b', null, s.text), ' · after ' + s.after),
      s.why ? Kit.quote(s.why, { who: s.by && s.by.name, when: s.when }) : null));
    return [top, title].concat(steps);
  }

  /** What was done about each day that needed a decision: a quiet list; a row opens its day. */
  function doneList(status) {
    const waiting = State.waiting();
    const rows = status.bad.map(function (bar) {
      const wait = waiting.find((w) => w.d === bar.d), done = bar.done;
      return h('button.sp-done-row', {
        type: 'button', 'data-act': 'status-day', 'data-day': bar.d,
        onclick: () => openDay(bar.d), onmouseenter: () => light(bar.d), onmouseleave: () => light(null), onfocus: () => light(bar.d), onblur: () => light(null),
      },
        h('span.sp-done-mark', null, Kit.state.day(bar, { bare: true })),
        h('span.sp-done-day.num', null, bar.label),
        h('span.sp-done-what', null,
          h('b', null, bar.what),
          h('span', null, done ? done.text : [Kit.state.day(bar, { size: 'sm' }), wait ? ' ' + wait.waited : null])),
        h('span.sp-done-who', null, done && done.by ? [Kit.avatar(done.by.name, { size: 'sm' }), h('span', null, done.by.name)] : null),
        h('span.sp-done-after.num', null, done && done.after ? 'after ' + done.after : null),
        Kit.icon('chevron-right', { size: 16 }));
    });
    const list = h('div.sp-done-list', null, rows);
    Kit.hovercard(list, (card, row) => { const bar = status.bad.find((b) => b.d === row.dataset.day); return bar ? doneCard(bar) : null; },
      { within: '.sp-done-row', placement: 'top', width: 340, delay: 350 });
    return h('section.sp-done', null,
      Kit.head('What was done', { count: status.bad.length }),
      status.bad.length ? list : h('p.sp-quiet', null, 'No day needed a decision.'));
  }

  /** Applications failing a control, at the month's start and at its end, as two small bars on one scale. */
  function mover(m, max) {
    const share = (v) => (max ? Math.max(2, Math.round((v / max) * 100)) : 0) + '%';
    return h('li.sp-mover', null,
      h('span.sp-mover-name', null, m.name),
      h('span.sp-mover-bars', { 'aria-hidden': 'true' },
        h('i', { style: { width: share(m.from) } }),
        h('i.sp-mover-to', { style: { width: share(m.to) } })),
      h('span.sp-mover-figs.num', null, h('span', null, fmt.n(m.from)), Kit.icon('arrow-right', { size: 12 }), h('b', null, fmt.n(m.to))),
      h('b.sp-mover-change.num', null, m.change));
  }

  /** The score with its parts: the line with its notes, Score | Coverage, what moved it, the checks said apart. */
  function scoreBlock(status) {
    const sc = State.score(status.month);
    if (!sc.latest || !sc.checks) return null;
    const coverage = page.measure === 'coverage';
    const line = Charts.line(sc, { size: 'wide', measure: page.measure, onHover: (d) => light(d, 'line') });
    page.parts.line = line;
    const pick = Kit.segmented({
      options: [{ id: 'score', label: 'Score' }, { id: 'coverage', label: 'Coverage' }], value: page.measure, label: 'Measure', size: 'sm',
      onChange: (id) => { page.measure = id; draw(); },
    });
    pick.querySelectorAll('[data-seg]').forEach((b) => { b.setAttribute('data-act', 'score-measure'); b.setAttribute('data-measure', b.getAttribute('data-seg')); });
    // what to read on the chart: the score's own reading, or coverage with the sentence about the change that cut it
    const cut = (sc.cuts || []).find((c) => c.series === 'coverage');
    const cutSaid = cut && status.quote ? status.quote.caveats.find((c) => c.indexOf(cut.label) >= 0) : null;
    const read = coverage
      ? [h('b', null, sc.checks.coverageSaid + '.'), cutSaid ? ' ' + cutSaid : null]
      : [h('b', null, sc.read.head + '.'), ' ', sc.read.said];
    const dashed = coverage && cut && sc.adjusted && sc.adjusted.said ? h('p.sp-score-dashed', null, h('i', { 'aria-hidden': 'true' }), h('span', null, sc.adjusted.said)) : null;
    const about = Kit.button('What it measures', { kind: 'ghost', sm: true, iconOnly: true, icon: 'info', onClick: (e) => { Kit.popover(e.currentTarget, () => h('p.sp-score-about', null, sc.about), { title: sc.title, width: 340, placement: 'bottom' }); } });
    const max = Math.max.apply(null, sc.movers.map((m) => Math.max(m.from, m.to)).concat([1]));
    return h('section.sp-score', null,
      Kit.head(sc.title, { action: [about, pick] }),
      h('p.sp-score-read', null, read),
      h('div.sp-score-chart', null, line, dashed),
      h('div.sp-score-parts', null,
        h('div', null,
          Kit.head('What moved it', { size: 'sm', tag: 'h3', sub: fmt.day(sc.read.first.day) + ' to ' + fmt.day(sc.read.last.day) + ', applications failing' }),
          h('ul.sp-movers', null, sc.movers.map((m) => mover(m, max)))),
        h('div', null,
          Kit.head('Checks', { size: 'sm', tag: 'h3' }),
          Kit.facts([
            { icon: 'list-checks', text: sc.checks.failingSaid },
            { icon: 'file-text', text: sc.checks.evidenceSaid },
            { icon: 'gauge', text: sc.checks.coverageSaid },
          ]))));
  }

  /** Draw the page for the month on show. */
  function draw() {
    const months = monthsKnown();
    const ym = months.indexOf(page.ym) >= 0 ? page.ym : State.today().month;
    const status = State.status(ym);
    page.parts = {}; page.lit = null; page.pinned = null;
    const tones = twoTones(status.answer);
    // The first four parts are the page a leader reads aloud: they take the first screen, and the record follows.
    App.put(page.el, h('div.sp', null,
      h('div.sp-lead', null,
        h('header.sp-top', null, metaLine(status), Kit.headline(tones[0], tones[1])),
        quoteCard(status),
        numbers(status),
        monthBlock(status)),
      doneList(status),
      scoreBlock(status)));
    Shell.bar({ actions: [Kit.button('Share', { icon: 'send', act: 'share', onClick: () => { App.openSheet('share', { what: 'status', ym: status.month }); } })] });
    placeMonth();
    showLatest();
    if (page.watch) page.watch.disconnect();
    if (window.ResizeObserver) { page.watch = new ResizeObserver(() => { placeMonth(); edges(); }); page.watch.observe(page.parts.bars); page.watch.observe(page.parts.scroll); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeMonth);
  }

  /** Say which ends of the strip have more to scroll to, for the fade at its edges. */
  function edges() {
    const sc = page.parts && page.parts.scroll;
    if (!sc) return;
    const more = sc.scrollWidth - sc.clientWidth;
    if (more > 1 && sc.scrollLeft > 1) sc.setAttribute('data-more-left', ''); else sc.removeAttribute('data-more-left');
    if (more > 1 && sc.scrollLeft < more - 1) sc.setAttribute('data-more-right', ''); else sc.removeAttribute('data-more-right');
  }

  /** On a narrow window the bar a day scrolls inside its own strip: start where the latest day that arrived is. */
  function showLatest() {
    const p = page.parts, sc = p.scroll;
    sc.addEventListener('scroll', edges, { passive: true });
    if (!sc || sc.scrollWidth <= sc.clientWidth + 1) { edges(); return; }
    const arrived = p.days.filter((b) => b.key);
    const last = arrived.length ? arrived[arrived.length - 1] : null;
    if (!last) return;
    const at = barPlaces(p.days, p.bars.clientWidth, BAR).at[last.d];
    sc.scrollLeft = Math.max(0, at.mid - sc.clientWidth + 48);
    edges();
  }

  App.view('status', {
    title: 'Status page',
    icon: 'presentation',
    mount(el, params) {
      page.el = el;
      page.ym = params.ym || null;
      page.measure = params.measure === 'coverage' ? 'coverage' : 'score';
      draw();
    },
    update(params) {
      if ((params.ym || null) !== page.ym) { page.ym = params.ym || null; Shell.toTop(); }
      if (params.measure) page.measure = params.measure === 'coverage' ? 'coverage' : 'score';
      draw();
    },
    unmount() {
      if (page.watch) page.watch.disconnect();
      page.watch = null; page.parts = null; page.el = null;
      App.set('hover:day', null);
    },
  });

  // ------------------------------------------------------------------------------------------- the share sheet ----
  //
  // What will be sent is drawn here as an SVG: text measured for the font it is shown in and wrapped by hand (an
  // SVG does not wrap), the shared drawings copied in with what their stylesheet gives them written on each mark.
  // On the page the picture uses the page's own font; the copy that leaves is drawn again with system fonts, since a
  // picture cannot bring a web font with it.

  const SYSTEM_FONT = 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const PAINT = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin',
    'opacity', 'font-size', 'font-weight', 'text-anchor', 'dominant-baseline', 'stop-color', 'stop-opacity', 'shape-rendering'];
  const PAD = 24;

  /** The colours of the theme on show, as values: a picture carries no stylesheet. */
  function inks() {
    const cs = getComputedStyle(document.documentElement), v = (name) => cs.getPropertyValue(name).trim();
    return { ground: v('--raise-bg'), ink: v('--ink'), ink2: v('--ink-2'), muted: v('--muted'), hair: v('--hair-2'), bad: v('--bad'), warn: v('--warn') };
  }

  /** A shared drawing's SVG as it stands, each mark carrying its own paint, its text in the font given. */
  function frozen(chart, family) {
    const src = chart && chart.querySelector('svg.ch-svg');
    if (!src) return null;
    const copy = src.cloneNode(true);
    const from = src.querySelectorAll('*'), to = copy.querySelectorAll('*');
    for (let i = 0; i < from.length; i += 1) {
      const cs = getComputedStyle(from[i]);
      to[i].setAttribute('style', PAINT.map((prop) => prop + ':' + cs.getPropertyValue(prop)).join(';') + (from[i].tagName === 'text' ? ';font-family:' + family : ''));
      to[i].removeAttribute('class');
    }
    copy.removeAttribute('class');
    copy.removeAttribute('style');
    copy.setAttribute('overflow', 'visible');
    return { svg: copy, width: +src.getAttribute('width'), height: +src.getAttribute('height') };
  }

  /** A shared drawing made at a width, off the screen, so that its marks can be copied: the stage holds it. */
  function drawn(stage, width, make) {
    const hold = h('div.sp-share-hold', { style: { width: width + 'px' }, 'aria-hidden': 'true' });
    stage.appendChild(hold);
    const chart = make();
    hold.appendChild(chart);
    chart.redraw(); chart.redraw();      // once to take its width, once more so that it stands still (CHARTS.md section 5)
    return { chart: chart, done: () => hold.remove() };
  }

  /**
   * A sheet of paper to draw a share picture on, top to bottom: paper(width, family, ink) gives text(), lines()
   * (runs of words in their own tones, wrapped to a width) and place() (a copied drawing). finish(height) closes it.
   */
  function paper(width, family, ink) {
    const ruler = document.createElement('canvas').getContext('2d');
    const svg = App.svg('svg', { xmlns: SVG_NS, width: width, 'font-family': family, role: 'img' });
    const back = App.svg('rect', { x: 0, y: 0, width: width, rx: 10, fill: ink.ground });
    svg.appendChild(back);
    const measure = function (str, size, weight) { ruler.font = (weight || 400) + ' ' + size + 'px ' + family; return ruler.measureText(str).width; };
    const text = function (x, y, str, o) {
      o = o || {};
      const el = App.svg('text', { x: x, y: y, 'font-size': o.size || 12, 'font-weight': o.weight || 400, fill: o.fill || ink.ink, 'text-anchor': o.anchor || null, style: 'white-space:pre;font-variant-numeric:tabular-nums' }, str);
      svg.appendChild(el);
      return el;
    };
    /** Runs of words, each { text, fill, weight }, wrapped to max: returns the y under the last line. */
    const lines = function (runs, x, y, max, o) {
      const size = o.size, lead = o.lead || Math.round(size * 1.4), rows = [[]];
      let at = 0;
      runs.filter((r) => r && r.text).forEach(function (run) {
        const weight = run.weight || o.weight || 400, gap = measure(' ', size, weight);
        String(run.text).replace(/(\d) (?=[a-z])/g, '$1 ').split(/[ \t\n]+/).filter(Boolean).forEach(function (word) {   // a figure stays with its noun ("0 rows")
          const w = measure(word, size, weight);
          if (at > 0 && at + gap + w > max) { rows.push([]); at = 0; }
          const row = rows[rows.length - 1], last = row[row.length - 1];
          const lead0 = at > 0 ? ' ' : '';
          if (last && last.run === run) last.text += lead0 + word; else row.push({ run: run, text: lead0 + word, weight: weight });
          at += (at > 0 ? gap : 0) + w;
        });
      });
      rows.filter((row) => row.length).forEach(function (row, i) {
        const el = text(x, y + size * 0.82 + i * lead, '', { size: size });
        row.forEach((piece) => el.appendChild(App.svg('tspan', { fill: piece.run.fill || ink.ink, 'font-weight': piece.weight }, piece.text)));
      });
      return y + Math.max(1, rows.filter((row) => row.length).length) * lead;
    };
    const place = function (copy, x, y) {
      if (!copy) return y;
      copy.svg.setAttribute('x', x); copy.svg.setAttribute('y', y);
      svg.appendChild(copy.svg);
      return y + copy.height;
    };
    const glyph = function (name, x, y, size, color) {
      const g = App.svg('g', { transform: 'translate(' + x + ' ' + y + ')', style: 'color:' + color, html: window.icon(name, { size: size }) });
      svg.appendChild(g);
    };
    const rule = (x0, x1, y) => svg.appendChild(App.svg('line', { x1: x0, x2: x1, y1: y + 0.5, y2: y + 0.5, stroke: ink.hair, 'stroke-width': 1 }));
    const finish = function (height, label) {
      height = Math.ceil(height);
      svg.setAttribute('height', height); svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
      back.setAttribute('height', height);
      svg.setAttribute('aria-label', label || '');
      return svg;
    };
    return { svg: svg, width: width, measure: measure, text: text, lines: lines, place: place, glyph: glyph, rule: rule, finish: finish };
  }

  /** The status page as a card: whose it is, the answer in two tones, the bar a day, the three figures. */
  function statusPicture(stage, width, family, ink, ym) {
    const status = State.status(ym), p = paper(width, family, ink), inner = width - 2 * PAD;
    const flow = State.flows()[0].name, known = 'as known ' + status.asOf.label, whose = flow + '  ·  ' + status.name;
    let y = PAD;
    p.text(PAD, y + 10, whose, { size: 12, weight: 500, fill: ink.ink2 });
    if (p.measure(whose, 12, 500) + p.measure(known, 12) + 24 <= inner) p.text(width - PAD, y + 10, known, { size: 12, fill: ink.muted, anchor: 'end' });
    else { y += 18; p.text(PAD, y + 10, known, { size: 12, fill: ink.muted }); }
    y += 30;
    const tones = twoTones(status.answer);
    y = p.lines([{ text: tones[0], fill: ink.ink, weight: 600 }, { text: tones[1], fill: ink.muted, weight: 600 }], PAD, y, inner, { size: 20, lead: 26 }) + 18;
    const bars = drawn(stage, inner, () => Charts.strip(status.bars, { as: 'bars', bar: 14, height: 36, keys: false }));
    y = p.place(frozen(bars.chart, family), PAD, y) + 14;
    bars.done();
    p.rule(PAD, width - PAD, y);
    y += 16;
    // the three figures: side by side where their labels fit, else a line each with the figure at its end
    const col = inner / 3, across = status.numbers.every((n) => p.measure(n.label, 12) + 12 <= col);
    status.numbers.forEach(function (n, i) {
      const has = n.value !== null && n.value !== undefined;
      const fig = !has ? '–' : n.id === 'score' ? fmt.n1(n.value) : fmt.n(n.value), unit = has && n.of ? 'of ' + fmt.n(n.of) : '';
      if (across) {
        const x = PAD + i * col;
        p.text(x, y + 10, n.label, { size: 12, fill: ink.muted });
        p.text(x, y + 38, fig, { size: 20, weight: 600 });
        if (unit) p.text(x + p.measure(fig, 20, 600) + 6, y + 38, unit, { size: 12, fill: ink.muted });
      } else {
        const row = y + i * 30;
        p.text(PAD, row + 14, n.label, { size: 12, fill: ink.muted });
        if (unit) p.text(width - PAD, row + 14, unit, { size: 12, fill: ink.muted, anchor: 'end' });
        p.text(width - PAD - (unit ? p.measure(unit, 12) + 6 : 0), row + 15, fig, { size: 15, weight: 600, anchor: 'end' });
      }
    });
    y += across ? 46 : status.numbers.length * 30 - 4;
    return p.finish(y + PAD - 6, status.text);
  }

  /** A day's brief as a card: its status line, then the cause, the impact and what was done, the cause's picture beside. */
  function briefPicture(stage, width, family, ink, d) {
    const brief = State.brief(d), day = State.day(brief.date), p = paper(width, family, ink), inner = width - 2 * PAD;
    const file = day.cause && day.cause.file ? State.file(day.cause.file, brief.date) : null;
    const tone = brief.tone === 'bad' ? ink.bad : ink.ink;
    const key = (window.icon.state && window.icon.state[brief.outcome]) || 's-normal';
    let y = PAD;
    p.glyph(key, PAD, y, 16, brief.tone === 'bad' ? ink.bad : brief.tone === 'warn' ? ink.warn : ink.ink2);
    const label = brief.label + '  ';
    p.text(PAD + 24, y + 13, '', { size: 15 }).append(
      App.svg('tspan', { 'font-weight': 600, fill: ink.ink }, label), App.svg('tspan', { 'font-weight': 500, fill: tone }, brief.status));
    const flow = State.flows()[0].name;
    if (p.measure(label, 15, 600) + p.measure(brief.status, 15, 500) + p.measure(flow, 12) + 56 <= inner) p.text(width - PAD, y + 12, flow, { size: 12, fill: ink.muted, anchor: 'end' });
    y += 34;
    // the picture stands beside the words where there is room for both, else under the cause
    const beside = inner >= 420 && !!file, picW = beside ? 184 : inner, textW = beside ? inner - picW - 28 : inner;
    const pic = file ? drawn(stage, picW, () => Charts.picture(file, { size: 'card', max: 3, caption: false })) : null;
    const copy = pic ? frozen(pic.chart, family) : null;
    if (pic) pic.done();
    const top = y, under = copy && beside ? top + copy.height + 12 : 0;      // a paragraph that starts below the picture has the whole width
    brief.lines.forEach(function (line, i) {
      const lead = i === 0, room = y >= under ? inner : textW;
      y = p.lines([{ text: line.text, fill: lead ? ink.ink : ink.ink2, weight: lead ? 500 : 400 }], PAD, y, room, { size: lead ? 15 : 13, lead: lead ? 21 : 19 }) + (lead ? 10 : 8);
      if (lead && copy && !beside) y = p.place(copy, PAD, y + 4) + 14;
    });
    if (copy && beside) y = Math.max(y, p.place(copy, width - PAD - picW, top + 2) + 8);
    return p.finish(y + PAD - 8, brief.text);
  }

  /** The picture of what is shared, at a width and in a font. */
  function sharePicture(stage, params, width, family) {
    const ink = inks();
    return params.what === 'brief' ? briefPicture(stage, width, family, ink, params.date) : statusPicture(stage, width, family, ink, params.ym);
  }

  /** An SVG as a PNG, at a scale: a promise of the blob. */
  function toPng(svg, scale) {
    return new Promise(function (resolve, reject) {
      const w = +svg.getAttribute('width'), hgt = +svg.getAttribute('height');
      const img = new Image();
      img.onload = function () {
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(w * scale); canvas.height = Math.round(hgt * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('The picture could not be made'))), 'image/png');
      };
      img.onerror = () => reject(new Error('The picture could not be drawn'));
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
    });
  }

  /** Write a picture to the clipboard. The blob is handed over as a promise, so that the press still counts as one. */
  function copyPng(blob) {
    if (!navigator.clipboard || !window.ClipboardItem) return Promise.reject(new Error('This browser does not copy pictures'));
    // a browser that neither copies nor refuses (a permission asked of nobody) counts as refusing after a few seconds
    const stuck = new Promise((resolve, reject) => setTimeout(() => reject(new Error('The clipboard did not answer')), 4000));
    return Promise.race([navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blob })]), stuck]);
  }

  /** The address of the page as it is: its scenario, and for a status page its month (?status=YYYY-MM, read below). */
  function pageLink(ym) {
    return location.href.split(/[?#]/)[0] + (ym ? '?status=' + ym : '') + '#' + State.scenario().id;
  }
  // A link copied from the share sheet opens on the status page it was copied from, once, as the page starts.
  let linked = /^\d{4}-\d{2}$/.test(new URLSearchParams(location.search).get('status') || '') ? new URLSearchParams(location.search).get('status') : null;
  App.on('scenario', function () { if (linked) { const ym = linked; linked = null; App.go('status', { ym: ym }, { replace: true }); } });

  /** The address as the sheet shows it: whole, without its scheme, free to break after a slash, a ? or a #. */
  function shownLink(link) {
    const out = [];
    link.replace(/^https?:\/\//, '').split(/(?<=[\/?#])/).forEach(function (part, i) { if (i) out.push(h('wbr')); out.push(h('span', null, part)); });
    return out;
  }

  /** A button that copies something other than text and says "Copied" as the kit's copy button does. */
  function copyButton(label, o) {
    const el = Kit.button(label, { icon: o.icon, act: o.act, class: 'k-copy', wait: true, onClick: () => o.run().then(function (ok) {
      if (ok === false) return;
      el.setAttribute('data-copied', '');
      el.replaceChild(Kit.icon('check', { size: 16 }), el.querySelector(':scope > .ico'));
      el.querySelector(':scope > span').textContent = 'Copied';
      setTimeout(function () {
        el.removeAttribute('data-copied');
        el.replaceChild(Kit.icon(o.icon, { size: 16 }), el.querySelector(':scope > .ico'));
        el.querySelector(':scope > span').textContent = label;
      }, 1600);
    }) });
    el.setAttribute('aria-live', 'polite');
    return el;
  }

  App.sheet('share', {
    render(el, params, close) {
      const brief = params.what === 'brief';
      const what = brief ? State.brief(params.date) : State.status(params.ym);
      const text = what.text, link = pageLink(brief ? null : what.month || params.ym);
      const stage = h('div.sp-share-stage', { 'data-show': 'picture' });
      const frame = h('div.sp-share-frame'), words = h('pre.sp-share-text', { tabindex: '0', 'aria-label': 'The text that is copied' }, text);
      const note = h('p.sp-share-note', { role: 'status' });
      App.add(stage, frame, words);

      const draw = function () {
        const width = Math.max(280, Math.min(520, Math.floor(stage.clientWidth - 32)));
        if (!stage.isConnected || !stage.clientWidth) return;
        if (frame.dataset.saved) return;                 // the picture itself is on show, to be saved
        App.put(frame, sharePicture(stage, params, width, getComputedStyle(document.body).fontFamily));
      };
      const show = function (side) {
        stage.setAttribute('data-show', side);
        pick.value = side;
      };
      const pick = Kit.segmented({ options: [{ id: 'picture', label: 'Picture', icon: 'image' }, { id: 'text', label: 'Text', icon: 'text' }], value: 'picture', size: 'sm', label: 'Shown as', onChange: show });

      const copyImage = function () {
        show('picture');
        const width = +frame.querySelector('svg').getAttribute('width');
        const blob = toPng(sharePicture(stage, params, width, SYSTEM_FONT), 2);
        return copyPng(blob).then(() => { note.textContent = ''; return true; }, function () {
          // refused: the picture itself takes the preview's place, to be saved by hand, and a link offers it as a file
          return blob.then(function (b) {
            const url = URL.createObjectURL(b);
            frame.dataset.saved = '1';
            App.put(frame, h('img', { src: url, alt: text, width: width }));
            App.put(note, 'This browser will not copy a picture. Press and hold it, or right-click it, to save it; or ',
              h('a.link.link-in', { href: url, download: (brief ? 'brief-' + what.date : 'status-' + what.month) + '.png' }, 'download it'), '.');
            return false;
          }, function () { note.textContent = 'The picture could not be made here. The text and the link still copy.'; return false; });
        });
      };

      const foot = [
        Kit.copy(link, { label: 'Copy link', icon: 'link', kind: 'line', act: 'share-link' }),
        Kit.copy(text, { label: 'Copy as text', icon: 'text', kind: 'line', act: 'share-text', onCopy: () => show('text') }),
        copyButton('Copy as image', { icon: 'image', act: 'share-image', run: copyImage }),
      ];
      foot[0].setAttribute('autofocus', '');           // where the keyboard starts: the first way out
      App.put(el, Kit.sheet({
        title: brief ? 'Share the brief' : 'Share the status page',
        sub: brief ? what.label : what.name + ' · as known ' + what.asOf.label,
        icon: 'send', close: close,
        body: [
          h('div.sp-share-top', null, h('span.sp-share-link', null, Kit.icon('link', { size: 14 }), h('span.mono', { title: link }, shownLink(link))), pick),
          stage, note,
        ],
        foot: h('div.sp-share-acts', null, foot),
      }));
      draw();
      if (window.ResizeObserver) { const seen = new ResizeObserver(draw); seen.observe(stage); this.seen = seen; }
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
      App.watch('theme', () => setTimeout(draw, 0));
    },
    unmount() {
      if (this.seen) this.seen.disconnect();
      this.seen = null;
    },
  });
})();
