/* tries/cell-flows: a day cell as the worst state, a count, and one mark a flow (app/tries/README.md).
 *
 * The strip of one tick a file goes. A cell holds, from the top:
 *   the numeral (and the flag of a change in force from that day), the worst state's glyph at the right;
 *   the count line, at the same height in every cell of a grid: the state's word over the count of files in that state
 *     ("Unusual" / "2 files", "Paused" / "1 held", "Corrected" / "1 held"), today also the outputs that wait;
 *     a finding on a step the record ties to no flow below (the product's own steps) is counted here ("1 step");
 *     a quiet day with a change in force from it says "Change" over the file it is about; one with an event, its kind;
 *   at the foot, the files as usual of the files that arrived, with a tick (Geist Mono, dim): the checks ran;
 *   under it ONE SEGMENT A FLOW, in the sidebar's order, each its flow's worst state by height and fill as well as
 *     hue: a dim hairline as usual, a taller amber bar unusual, a rose bar split like a pause sign held (today only),
 *     a pale hatched bar decided, a hollow outline not arrived or not judged.
 * With more than MAX_SEGMENTS flows the segments give way to one bar of the flows' states in proportion
 * (?cfbar in the address forces it, to picture it).
 * What shows follows the cell's own size (a size container): about 48x56 the numeral and the glyph; 70x84 adds the
 * count and the segments; 82x118 the word, today's outputs waiting and the files as usual; from about 138 tall Today's
 * label, the steps or the other files found, and the time it went out; from about 168 the name of what caused it.
 * Every fact from State: the cell's ticks (the stress picture's N among them), State.day, State.cell, State.flows.
 */
(function (root) {
  'use strict';
  const P = root.OverviewParts = root.OverviewParts || {};

  /** Over this many flows a cell draws one proportion bar instead of a segment a flow. */
  const MAX_SEGMENTS = 6;
  const forceBar = (function () { try { return /[?&]cfbar\b/.test(root.location.search); } catch (e) { return false; } })();

  // a flow's day, as State.flows() keeps it (its files and its steps): asked once a draw (a decision changes it)
  let flowsMemo = null;
  function flowsOf(State, ym) {
    if (!flowsMemo) { flowsMemo = {}; Promise.resolve().then(() => { flowsMemo = null; }); }
    if (!flowsMemo[ym]) flowsMemo[ym] = (State.flows(undefined, ym) || []).filter((f) => f.id);   // the root ("" = the estate's product) is no flow of the sidebar
    return flowsMemo[ym];
  }

  /** A segment's state from a flow's strip entry on a day. */
  function segState(entry, day) {
    if (!entry) return 'none';
    const s = entry.state;
    if (s === 'fine') return 'fine';
    if (s === 'unusual') return 'unusual';
    if (s === 'held' || s === 'waited' || s === 'kept') return entry.tone === 'bad' ? 'held' : 'decided';      // rose only where it waits now
    return 'none';                                                          // to come, not arrived, not judged
  }
  const SEG_WORD = { fine: 'as usual', unusual: 'unusual', held: 'held, waits', decided: 'held, decided', none: 'not judged' };
  const SEG_RANK = { held: 0, unusual: 1, decided: 2, fine: 3, none: 4 };

  const plural = (n, one, many) => n.toLocaleString('en-US') + ' ' + (n === 1 ? one : many);

  P.cell = function (ctx) {
    const { h, State, Kit, day, pieces } = ctx;
    const small = !!ctx.small;
    const ticks = ctx.ticks || [];
    const later = !!day.toCome || day.outcome === 'notArrived';
    const c = State.cell ? State.cell(day.d) : null;

    // ---- the flows' segments
    const flows = flowsOf(State, (ctx.month && ctx.month.month) || day.d.slice(0, 7));
    const segs = flows.map((f) => {
      const entry = (f.strip || []).find((x) => x.d === day.d);
      const st = later ? 'none' : segState(entry, day);
      return { id: f.id, name: f.name, state: st };
    });
    const asBar = forceBar || segs.length > MAX_SEGMENTS;
    let segNode;
    if (asBar) {
      const counts = {};
      segs.forEach((s) => { counts[s.state] = (counts[s.state] || 0) + 1; });
      const parts = Object.keys(counts).sort((a, b) => SEG_RANK[a] - SEG_RANK[b])
        .map((st) => h('i.cf-prop', { 'data-st': st, style: { flexGrow: counts[st] } }));
      segNode = h('span.cf-segs.cf-segs-bar', { 'aria-hidden': 'true' }, parts);
    } else {
      segNode = h('span.cf-segs', { 'aria-hidden': 'true' },
        segs.map((s) => h('i.cf-seg', { 'data-st': s.state, title: s.name + ': ' + SEG_WORD[s.state] }, s.state === 'held' ? [h('b'), h('b')] : null)));
    }

    // ---- the counts, from the cell's ticks (N of them in the stress picture)
    const n = ticks.length;
    const count = (st) => ticks.filter((t) => t.state === st).length;
    const fine = count('fine'), unusualF = count('unusual'), heldF = count('held') + count('kept');
    const o = day.outcome;
    // the steps found (the calendar's day has no findings; the day's story has them)
    const story = o === 'normal' || later ? null : State.day(day.d);
    const steps = (list) => (list || []).filter((x) => x.kind === 'step').length;
    const unusualS = story ? steps(story.unusual) : 0, heldS = story ? steps(story.held) : 0;

    let word = null, tone = 'ink', first = null, third = null, extra = null;
    if (o === 'waiting') {
      word = day.word; tone = 'bad';
      first = heldF ? plural(heldF, 'held', 'held') : heldS ? plural(heldS, 'step held', 'steps held') : null;
      const w = c && c.outputs ? c.outputs.waiting : null;
      if (w) third = w.toLocaleString('en-US') + ' wait';
    } else if (o === 'decided' || o === 'kept') {
      word = day.mark || day.word; tone = 'ink';
      first = heldF ? plural(heldF, 'held', 'held') : heldS ? plural(heldS, 'step held', 'steps held') : null;
      if (unusualF) extra = plural(unusualF, 'unusual', 'unusual');
    } else if (o === 'unusual') {
      word = day.word; tone = 'warn';
      first = unusualF ? plural(unusualF, 'file', 'files') : unusualS ? plural(unusualS, 'step', 'steps') : null;
      if (unusualF && unusualS) extra = plural(unusualS, 'step', 'steps');
    } else if (o === 'unjudged') {
      word = day.word; tone = 'ink';
    }
    // a quiet day says what was going on: a change in force from it, else an event's kind
    let quietSay = null;
    if (!word && !later) {
      const from = (day.changes || []).find((x) => x.role === 'from');
      if (from) {
        const ch = (State.changes() || []).find((x) => x.id === from.id);
        const fileId = ch && ((ch.bands && ch.bands[0] && ch.bands[0].file) || (ch.about && ch.about[0]));
        const f = fileId ? State.file(fileId, day.d) : null;
        quietSay = ['Change', f ? f.name : null];
      } else if ((day.events || []).length) {
        const e = day.events[0];
        quietSay = [e.kind ? e.kind.charAt(0).toUpperCase() + e.kind.slice(1) : 'Event', null];
      }
    }

    // the time it went out, and what caused it (shown only in tall cells)
    const out = c && c.wentOut ? c.wentOut.time : null;
    const cause = day.cause ? (day.cause.name || null) : null;

    const say = word ? h('span.cf-say', { 'data-tone': tone },
      h('span.cf-word', null, word),
      first ? h('span.cf-n.num', null, first) : null,
      third ? h('span.cf-wait.num', null, Kit.icon('hourglass', { size: 12 }), third) : null,
      extra ? h('span.cf-more.num', null, extra) : null,
      cause && !day.isToday ? h('span.cf-cause', null, cause) : null)
      : quietSay ? h('span.cf-say.cf-quiet', null, h('span.cf-word', null, quietSay[0]), quietSay[1] ? h('span.cf-n', null, quietSay[1]) : null)
      : null;

    // the files as usual of the files arrived: a tick in every cell whose files came; its number in a tall cell
    const tick = !later && n ? h('span.cf-tick', { title: fine.toLocaleString('en-US') + ' of ' + n.toLocaleString('en-US') + ' files as usual' }, Kit.icon('check', { size: 12 }),
      h('span.cf-tick-n', null, n >= 1000 ? fine.toLocaleString('en-US') : fine + '/' + n)) : null;
    const outAt = out && !day.isToday && (word || quietSay) ? h('span.cf-out', null, 'Out ' + out) : null;

    const box = h('span.cf', { 'data-small': small || null, 'data-later': later || null, 'data-o': o },
      h('span.cf-head', null, pieces.top, pieces.glyph),
      day.isToday ? h('span.cf-now', { 'data-alone': say ? null : 'true' }, 'Today') : null,
      say,
      h('span.cf-foot', null, outAt, tick, segNode));
    return box;
  };
})(window);
