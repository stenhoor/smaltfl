/*
 * The open file's column of the expanded day (the fifth look's third set of rulings, rulings-2, and the page's first
 * judging, rulings-3 8 to 15 and 21): pictures first, every check on one scale. It grew from the try `ev-lanes`, with the
 * pictures of a check that spoke and the columns' stacked bars from `ev-tiles`, and the finding pinned to its column,
 * the rows' table and the opened check's row of large numbers from `ev-profile` (all three kept as made in
 * process/tries/overview-5/). The same pieces draw a published table's or a step's day (P.subjectEvidence, which
 * Panels.subjectEvidence calls): one grammar for whatever the day's cause is.
 *
 * From the top:
 *   HEAD      the file's icon, its name (h3#ov-ev-name), its flow, its state, the way back to the day's cause where
 *             another file is open (data-act=ev-cause), and About (data-act=file-about), which opens the details at the
 *             column's foot. Under it the facts about the file as a whole that passed, each a check to press with a
 *             short label: Columns (how many), Fresh (its export time), Scope (how many in scope). One that spoke leaves
 *             this line and stands among the checks that spoke.
 *   CHECKS    what spoke first, above the scale's head, the one that held leading (rulings-4 4); then one scale, named once: "room used", the usual at the left, one line where a check speaks, solid and named
 *             "holds" where crossing it holds the day, dashed and named "warns" where it only warns.
 *             The check Why draws beside the column (the file is the day's cause and the check is the day's lead check,
 *             State.cell(d).lead.check) first, as one compact row: its glyph, its name, an arrow toward Why, its number.
 *             Then what spoke, each with its own picture: Rows a ring on a plain track of counts from 0 to the usual;
 *             Scope two bars, the list it is held against and what is here; Shares each value that moved, an arrow
 *             from its usual to today on 0 to 100%, with its points; Pairs expected against today, the pair named; a
 *             band, the whole day and told apart past the line in the state's colour with its glyph.
 *             Then the measured checks that passed, the closest first, as lanes (State.room); the figure at the right
 *             is the room used as a percentage, and under it the value against what it is held against ("0.60 · line
 *             0.68"). A band's subject stands under the check's name as data ("Status = Not assessed").
 *             Then two groups: the checks that passed with no figure in the record, one tick a check (one tab stop, the
 *             arrow keys between them, the name on hover, on focus and for a screen reader); the checks with nothing to
 *             judge, one button with the dotted ring, "11 not judged" and its reason ("file empty") where they share one.
 *   VALUES    every coded column, the finding's first, as many as the column holds (at most four, then "+N"): today
 *             the thick bar, the usual the thin bar under it, each named at its left; every segment named over it where
 *             it fits, else in the key under the bars; the checks that judge the column pinned to its row, one a check.
 *             An empty file's today is a rose outline, "0 rows" (rulings-4 2, 3, 7).
 *   ROWS      only where the data carries rows for the day: the first rows in the file's own column order, a glyph for
 *             what each column is in its head, the cells of the finding marked (td[data-mark=bad]): a value that rose
 *             past its usual, the two cells of a pair found; never a value that fell. Two rows at the least, three at
 *             1920x1080, more where the column has room (whole rows only).
 *   MONTH     this file's month as bars of room used, the line across ("speaks"); a day that spoke runs to the top of
 *             the scale and ends in the break, in its state's colour under its glyph (rulings-4 1); a day not judged
 *             has its ring at the foot; the day on show framed, its neighbours' numerals hidden. One tab stop, the arrow
 *             keys between the days, Enter or a press opens that day with this file.
 *   ABOUT     the panel's facts and details about the file (Panels.fileFacts, Panels.fileDetails), at the foot, opened
 *             from the head.
 *
 * A check pressed opens in place, one at a time: the row keeps its glyph, its name and its number and its own picture
 * gives way to the open box (.evx-detail): a row of its numbers large with a label under each (.evx-bigs), its picture
 * once and larger with both ends in its unit, why a check that only warns held the day (.evx-why), at most two small
 * lines in the data model's words (a check that spoke never says what the check looks for), and for a written band the
 * panel's own band with its Change (Panels.bandRow, [data-act=check-change]). Escape closes it and leaves the day open.
 *
 * Room: where the column is taller than what it holds, its pictures grow first (the pictures of what spoke, the lanes,
 * more rows, the month up to its cap), each to a cap; what is left stays at the column's foot, never between rows.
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
  const opened = {};                                   // the check open, by day and thing, kept across redraws
  const MINUS = '−', TIMES = '×';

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
  /** The room used as a percentage, the lane's own figure: "61%", "×20" far past the line. */
  const roomPct = (u) => (u > 9.99 ? TIMES + Math.round(u) : Math.round(u * 100) + '%');
  // the facts about the file as a whole, in the head while they pass
  const FACTS = ['schema', 'fresh', 'scope'];
  // what a column is, by its role
  const ROLE_ICON = { key: 'key-round', date: 'calendar', number: 'ruler', category: 'shapes', text: 'file-text' };
  const ROLE_WORD = { key: 'Key', date: 'Date', number: 'Number', category: 'Coded values', text: 'Text' };
  // why a check had nothing to judge, in two words (the record's sentence stays in the hover card and on a press)
  const REASON = [[/no rows/i, 'file empty'], [/no time of day/i, 'no time column'], [/too few numbers/i, 'too few numbers'], [/too few rows/i, 'too few rows']];
  const reasonOf = (s) => { const r = REASON.find((x) => x[0].test(s || '')); return r ? r[1] : null; };
  // a line from the record is shown only where it names columns and values as the data model does
  const raw = (s) => /_/.test(s || '') || /\b[A-Z][A-Z_]{4,}\b/.test(s || '');
  const GLYPH = { held: 's-paused', unusual: 's-unusual', notJudged: 's-notjudged', passed: 's-normal' };
  const spoke = (t) => t.state === 'held' || t.state === 'unusual';
  const rank = (t) => (t.state === 'held' ? 0 : t.state === 'unusual' ? 1 : 2);

  /**
   * What the file's column and a table's column share: the open check, the rows of the checks, the groups, the scale's
   * head, the month as bars of room used. env: { h, Kit, App, State, key, tone(t), glyph(t) }.
   */
  function board(env) {
    const { h, Kit, App } = env;
    const fmt = App.fmt;
    const toggles = [];
    let open = null;                                   // { cid, btn, el }
    function close(focus) {
      if (!open) return false;
      const was = open;
      was.btn.setAttribute('aria-expanded', 'false');
      was.btn.removeAttribute('aria-controls');
      was.el.remove();
      thaw(was.btn);
      open = null;
      opened[env.key] = null;
      if (focus) was.btn.focus({ preventScroll: true });
      return true;
    }
    // opening a check never changes the pitch of the rows: each row keeps the height it had at rest while a box is open
    // (read once, on the press; a redraw lays the rows out afresh)
    const rowsOf = (btn) => { const sec = btn.closest('.' + X + '-checks'); return sec ? [...sec.querySelectorAll('.' + X + '-lanes > button, .' + X + '-spokes > button')] : []; };
    function freeze(btn) {
      if (!btn.isConnected) return;
      const list = rowsOf(btn).filter((b) => b !== btn), hs = list.map((b) => b.offsetHeight);
      list.forEach((b, i) => { if (hs[i] > 0) { b.style.height = hs[i] + 'px'; b.style.flex = 'none'; b.setAttribute('data-frozen', ''); } });
    }
    function thaw(btn) { rowsOf(btn).forEach((b) => { if (b.hasAttribute('data-frozen')) { b.style.height = ''; b.style.flex = ''; b.removeAttribute('data-frozen'); } }); }
    let seq = 0;
    function wire(btn, cid, make, anchorOf) {
      btn.setAttribute('aria-expanded', 'false');
      const show = () => {
        close(false);
        freeze(btn);
        const el = make();
        el.id = X + '-d-' + String(env.key).replace(/[^a-z0-9]+/gi, '-') + '-' + (++seq);
        (anchorOf ? anchorOf() : btn).after(el);
        btn.setAttribute('aria-expanded', 'true');
        btn.setAttribute('aria-controls', el.id);
        open = { cid, btn, el };
        opened[env.key] = cid;
      };
      toggles.push({ cid, btn, show });
      btn.addEventListener('click', () => { if (open && open.btn === btn) close(false); else show(); });
    }
    const checkBtn = (cls, t, attrs, kids) => h('button.' + X + '-' + cls, Object.assign({ type: 'button', 'data-act': 'check', 'data-check': t.id, 'data-state': t.state, 'data-tone': env.tone(t) }, attrs), kids);
    const nameOf = (t, glyph, tag) => h('span.' + X + '-name', null,
      h('span.' + X + '-nmline', null, glyph ? h('span.' + X + '-g', null, Kit.icon(env.glyph(t), { size: 14 })) : null, h('span.' + X + '-nm', null, t.short), tag || null));
    const numOf = (v, ref) => h('span.' + X + '-num', null, h('b', null, v), ref ? h('span.' + X + '-ref', null, ref) : null);

    /** The check Why draws beside the column: one compact row, its glyph, its name, an arrow toward Why, its number. */
    function whyRow(t, v, ref, more) {
      return checkBtn('whyrow', t, { 'aria-label': t.short + ': ' + v + (ref ? ' ' + ref : '') + (more ? ', and ' + more + ' more' : '') + ', ' + (t.word || t.state) + '. Drawn in Why' },
        [nameOf(t, true), h('span.' + X + '-towhy', { 'aria-hidden': 'true' }, Kit.icon('arrow-left', { size: 12 }), h('span', null, 'Why')),
          h('span.' + X + '-num.' + X + '-num1', null, h('b', null, v), ref ? h('span.' + X + '-ref', null, ref) : null, more ? h('span.' + X + '-plus', null, '+' + more) : null)]);
    }
    /** A measured check on the shared scale: the room it used from the usual to its mark, the line, a break past it. A
     *  whole-day test that stood aside (State's `aside`: past its line while louder checks named its columns) is drawn
     *  past the line in ink, with no glyph. */
    function laneTrack(t, used, big) {
      const pos = at(used), far = used > 1.5, sp = spoke(t);
      return h('span.' + X + '-track' + (big ? '.' + X + '-bigtrack' : ''), { 'aria-hidden': 'true', 'data-aside': t.aside ? 'true' : null },
        h('i.' + X + '-fill', { style: { width: Math.min(pos, PAST) + '%' } }),
        far ? h('i.' + X + '-fill.' + X + '-fill-far', { style: { left: FAR0 + '%', width: Math.max(0, pos - FAR0) + '%' } }) : null,
        far ? h('i.' + X + '-brk', { style: { left: BREAK + '%' } }) : null,
        h('i.' + X + '-line', { 'data-mode': t.mode, style: { left: LINE + '%' } }),
        h('i.' + X + '-mk', { style: { left: pos + '%' }, 'data-spoke': sp ? 'true' : null }, sp ? Kit.icon(env.glyph(t), { size: 12 }) : null));
    }
    /** A lane: the check's name (and a band's subject under it), its track, the room used and the raw value against its
     *  line on one line beside it; in a column under 520 px the raw value stands under the name, whole. */
    function laneRow(t, used, f) {
      const ref = () => h('span.' + X + '-ref', null, h('span', null, f.v), f.ref ? [' · ', h('span', null, f.ref)] : null);
      return checkBtn('lane' + (f.sub ? '.' + X + '-lane-sub' : ''), t, { 'data-aside': t.aside ? 'true' : null, 'data-mode': t.mode || null,
        'aria-label': t.short + (f.sub ? ' ' + f.sub : '') + ': ' + roomPct(used) + ' of its room, ' + f.v + (f.ref ? ', ' + f.ref : '') + ', ' + (t.aside ? 'stood aside' : (t.word || t.state)) },
        [nameOf(t, spoke(t)), h('span.' + X + '-trackbox', null, laneTrack(t, used, false)),
          h('span.' + X + '-under', null, f.sub ? h('span.' + X + '-subj', null, f.sub) : null, h('span.' + X + '-ulref', null, t.aside ? h('span.' + X + '-aside', null, 'aside') : null, ref())),
          h('span.' + X + '-num', null, h('span.' + X + '-pctline', null, t.aside ? h('span.' + X + '-aside', null, 'aside') : null, h('b', null, roomPct(used))), ref())]);
    }
    /** The longest raw value a lane says, in characters: the lanes' number column is as wide as it (one line each). */
    const refChars = (f) => (f.v + (f.ref ? ' · ' + f.ref : '')).length;
    /** The open box's larger lane, with both ends of its scale in the check's unit. */
    function bigLane(t, used, ends) {
      return h('div.' + X + '-biglane', { 'data-tone': env.tone(t) }, laneTrack(t, used, true),
        h('div.' + X + '-ends', { 'aria-hidden': 'true' }, h('span', { style: { left: '0' } }, ends[0]), h('span', { style: { left: LINE + '%' } }, ends[1]),
          known(ends[2]) ? h('span.' + X + '-endr', null, ends[2]) : null));
    }
    /** The scale's head: what the lanes measure, where the usual is, and what crossing the line does. */
    /** The scale's head, directly over the first lane: "room used", the usual at the track's left, the one line named
     *  "speaks" at its place, and one key for its two styles (solid through a check that holds, dashed through one
     *  that warns) at the right. */
    function scaleHead(modes) {
      const legend = ['hold', 'warn'].filter((mo) => modes.has(mo)).map((mo) => h('span.' + X + '-key', { 'data-mode': mo }, h('i'), mo === 'hold' ? 'holds' : 'warns'));
      if (!legend.length) return null;
      return h('div.' + X + '-scale', { 'aria-hidden': 'true' },
        h('span.' + X + '-eyebrow', null, 'Room used'),
        h('span.' + X + '-axis', null, h('span.' + X + '-usual', null, 'usual'), h('span.' + X + '-speaks', { style: { left: LINE + '%' } }, 'speaks')),
        h('span.' + X + '-keys', null, legend));
    }
    /** The checks that passed with no figure (a tick each) and those with nothing to judge (one button). */
    function groups(ticks, none, detailOf) {
      let groupsEl = null;
      const anchor = () => groupsEl;
      let tickGroup = null, njBtn = null;
      if (ticks.length) {
        const tickEls = ticks.map((t, i) => {
          const b = h('button.' + X + '-tick', { type: 'button', 'data-act': 'check', 'data-check': t.id, 'data-state': t.state, tabindex: i ? '-1' : '0', 'aria-label': t.short + ': ' + (t.word || t.state) }, h('i'));
          Kit.tip(b, t.short);
          wire(b, 'tick:' + t.id, () => detailOf(t, null), anchor);
          return b;
        });
        tickGroup = h('div.' + X + '-group.' + X + '-ticks', { role: 'group', 'data-group': 'passed', 'data-rove': '', 'data-checks': ticks.map((t) => t.id).join(' '),
          'aria-label': ticks.length + ' passed: ' + ticks.map((t) => t.short).join(', ') },
          h('span.' + X + '-glab', { 'aria-hidden': 'true' }, Kit.icon('s-normal', { size: 12 }), h('b', null, String(ticks.length)), h('span.' + X + '-gw', null, 'passed')),
          h('span.' + X + '-tickrow', null, tickEls));
        rove(tickGroup, tickEls);
      }
      if (none.length) {
        const why = [...new Set(none.map((t) => t.nothing).filter(Boolean))];
        const short = why.length === 1 ? reasonOf(why[0]) : null;
        njBtn = h('button.' + X + '-group.' + X + '-nj', { type: 'button', 'data-act': 'check-group', 'data-state': 'notJudged', 'data-checks': none.map((t) => t.id).join(' '),
          'aria-label': none.length + ' not judged' + (short ? ', ' + short : '') + ': ' + none.map((t) => t.short).join(', ') },
          Kit.icon('s-notjudged', { size: 14 }), h('b', null, String(none.length)), h('span.' + X + '-gw', null, 'not judged'), short ? h('span.' + X + '-gwhy', null, short) : null);
        Kit.tip(njBtn, none.map((t) => t.short).join(', '));
        wire(njBtn, 'notJudged', () => h('div.' + X + '-detail', { 'data-tone': 'calm' },
          h('div.' + X + '-njnames', null, none.map((t) => h('span.' + X + '-njname', null, Kit.icon('s-notjudged', { size: 12 }), t.short))),
          why.length ? h('ul.' + X + '-lines', null, why.slice(0, 2).map((s) => h('li', { 'data-k': 'said' }, s))) : null), anchor);
      }
      if (tickGroup || njBtn) groupsEl = h('div.' + X + '-groups', null, tickGroup, njBtn);
      return groupsEl;
    }

    /**
     * The month as bars of room used. o: { strip, d, label, usedOf(s) → { used, short } or null, openDay(d) }.
     * A day that spoke stands past the line in its state's colour under its glyph, whatever check has a figure.
     */
    function month(o) {
      const glyph = { unusual: 's-unusual', held: 's-paused', waiting: 's-paused', waited: 's-waiting', kept: 's-notpublished', filled: 's-filled', notJudged: 's-notjudged' };
      const days = o.strip.map((s) => {
        const held = s.state === 'held' || s.state === 'waiting';
        const tone = held ? (s.tone === 'bad' ? 'bad' : 'ink') : s.state === 'unusual' ? 'warn' : s.state === 'toCome' ? 'come' : s.state === 'waited' ? 'muted' : 'calm';
        const top = s.state === 'toCome' ? null : o.usedOf(s);
        return { s, held, tone, top, spoke: held || s.state === 'unusual' };
      });
      // the scale tops at the larger of 1.25 times the line and the tallest bar of a day that did not speak (a bar past
      // 1.6 is cut with a break). A day that spoke, held or unusual, runs to the top and ends in the break, whatever its
      // figure: neither height is the holding check's figure, so two holds never read as a near and a far miss.
      const tallest = days.reduce((m, x) => Math.max(m, !x.spoke && x.top && known(x.top.used) && x.top.used <= 1.6 ? x.top.used : 0), 0);
      const TOP = Math.max(1.25, tallest);
      const dayEls = days.map((x) => {
        const { s, tone, top } = x;
        const nj = s.state === 'notJudged';
        let used = top && known(top.used) && !nj ? top.used : null;
        const lifted = x.spoke && !(used > TOP);
        const far = x.spoke || (used !== null && used > TOP);
        const hgt = far ? 100 : used === null ? 0 : Math.max(2.5, Math.min(used, TOP) / TOP * 100);
        // a day that did not speak never touches the line: its bar ends at least 6 px under it (rulings-5 1)
        const tall = far ? '100%' : 'min(' + hgt + '%, ' + (100 / TOP) + '% - 6px)';
        const g = glyph[s.state];
        // every day keeps its numeral; where the days stand too close for all of them (a phone), a Monday's and the
        // first's, and the day on show's
        const mon = new Date(s.d + 'T12:00:00Z').getUTCDay() === 1 || s.dom === 1;
        const said = fmt.day(s.d) + (s.word ? ', ' + s.word : '') + (top && known(top.used) && !nj ? ', ' + (top.short || 'closest check') + ' used ' + Math.round(top.used * 100) + '% of its room' : '');
        const b = h('button.' + X + '-day', { type: 'button', 'data-act': 'ev-day', 'data-d': s.d, 'data-tone': tone, 'data-here': s.d === o.d ? 'true' : null, 'data-mon': mon ? 'true' : null,
          'data-spoke': x.spoke ? 'true' : null, 'data-lifted': lifted ? 'true' : null,
          tabindex: s.d === o.d ? '0' : '-1', disabled: s.state === 'toCome' ? true : null, 'aria-current': s.d === o.d ? 'date' : null, 'aria-label': said },
          h('span.' + X + '-plot', null,
            s.state === 'toCome' ? h('i.' + X + '-come') : used === null && !x.spoke ? (nj ? null : h('i.' + X + '-nofig'))
              : [h('i.' + X + '-mbar', { 'data-far': far ? 'true' : null, style: { height: far ? '100%' : 'calc(' + tall + ')' } }), far ? h('i.' + X + '-mcut') : null],
            // a glyph over its bar; a day not judged has no bar, its ring at the foot
            g ? h('span.' + X + '-mg', { 'data-foot': nj ? 'true' : null, style: { bottom: nj ? '0' : far ? 'calc(100% + 3px)' : 'calc(' + tall + ' + 3px)' } }, Kit.icon(g, { size: 12 })) : null),
          h('span.' + X + '-dom', null, String(s.dom)));
        Kit.tip(b, said);
        b.addEventListener('click', () => { if (s.d !== o.d && typeof o.openDay === 'function') o.openDay(s.d); });
        return b;
      });
      const strip = h('div.' + X + '-strip', { role: 'group', 'data-rove': '', 'aria-label': o.label + ': room used each day', style: { '--n': String(o.strip.length), '--line-f': String(1 / TOP) } },
        h('i.' + X + '-mline', { 'aria-hidden': 'true' }), dayEls);
      rove(strip, dayEls.filter((b) => !b.disabled));
      // the line's name stands over the plot, at the head's right end, as a key: clear of any day's frame
      return h('section.' + X + '-sec.' + X + '-month', { 'data-sec': 'history', 'aria-label': 'Its month' },
        h('div.' + X + '-eyebrow', null, 'Room used', h('span.' + X + '-more', null, o.label),
          h('span.' + X + '-mkey', { 'aria-hidden': 'true' }, h('i'), 'speaks')), strip);
    }

    /** Escape closes the open check and leaves the day open; what was open before a redraw opens again. */
    function finish(all) {
      all.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape' || !open) return;
        e.preventDefault();
        e.stopPropagation();
        close(true);
      });
      const was = opened[env.key];
      if (was) { const tg = toggles.find((x) => x.cid === was); if (tg) tg.show(); }
      return all;
    }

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

    /** The open box's row of large numbers. */
    const big = (v, label, tone) => h('div.' + X + '-big1', { 'data-tone': tone || null }, h('b', null, v), h('span', null, label));
    /** The head's About: a toggle that opens the details at the column's foot (their body is made on the first open). */
    function about(fill, act) {
      const body = h('div.' + X + '-about');
      const sec = h('section.' + X + '-sec.' + X + '-aboutsec', { 'data-sec': 'details', 'aria-label': 'About', hidden: true }, h('div.' + X + '-eyebrow', null, 'About'), body);
      const btn = h('button.' + X + '-abtn', { type: 'button', 'data-act': act, 'aria-expanded': 'false', 'aria-label': 'About' }, Kit.icon('info', { size: 14 }), h('span', null, 'About'));
      btn.addEventListener('click', () => {
        const on = btn.getAttribute('aria-expanded') !== 'true';
        btn.setAttribute('aria-expanded', String(on));
        if (on && !body.childNodes.length) App.add(body, fill());
        sec.hidden = !on;
        if (on && sec.scrollIntoView) sec.scrollIntoView({ block: 'nearest' });
      });
      return { btn, sec };
    }
    /** The checks' section grows no further than its rows may (each lane and picture has its own cap): no gap between rows. */
    function capped(sec) {
      let cap = 0;
      // the caps of evidence.css, which are larger in a tall window
      const tall = !!(root.matchMedia && root.matchMedia('(min-height: 1200px)').matches);
      [...sec.children].forEach((el) => {
        if (el.classList.contains(X + '-scale')) cap += 24;
        else if (el.classList.contains(X + '-groups')) {
          // one line where the two groups fit side by side (about 480 px in the narrowest column; any in a very wide
          // window), else two: never less than they take, or the next part would be drawn over
          const ticksN = el.querySelectorAll('.' + X + '-tick').length, why = el.querySelector('.' + X + '-gwhy');
          const px = (ticksN ? 110 + 17 * ticksN : 0) + (el.querySelector('.' + X + '-nj') ? 170 + (why ? why.textContent.length * 8 : 0) : 0) + 12;
          const wide = !!(root.matchMedia && root.matchMedia('(min-width: 2400px)').matches);
          cap += 4 + (el.children.length > 1 && !wide && px > 480 ? 78 : 38);
        }
        // what spoke stands at its own height (a row and its picture's rows); the lanes grow, each to its cap
        else if (el.classList.contains(X + '-spokes')) cap += 12, [...el.children].forEach((b) => { cap += b.classList.contains(X + '-whyrow') ? 34 : 40 + 30 * b.querySelectorAll('.' + X + '-bar, .' + X + '-mv').length + (b.querySelector('.' + X + '-ptrack') ? 16 : 0); });
        else if (el.classList.contains(X + '-lanes')) [...el.children].forEach(() => { cap += tall ? 76 : 60; });
      });
      sec.style.setProperty('--cap', cap + 'px');
      return sec;
    }
    /** The checks' section: what spoke (above the head), the head, the lanes, the groups; the lanes' number column as
     *  wide as their longest raw value in the label face, so that none wraps. */
    function checksSection(label, spokes, lanes, chars, modes, groupsEl) {
      const sec = h('section.' + X + '-sec.' + X + '-checks', { 'data-sec': 'checks', 'aria-label': label,
        style: chars ? { '--evx-num-w': Math.max(96, Math.min(260, Math.round(chars * 7.2 + 16))) + 'px' } : null },
        spokes.length ? h('div.' + X + '-spokes', null, spokes) : null,
        lanes.length ? scaleHead(modes) : null, lanes.length ? h('div.' + X + '-lanes', null, lanes) : null, groupsEl);
      return capped(sec);
    }
    return { capped, wire, close, checkBtn, nameOf, numOf, whyRow, laneTrack, laneRow, refChars, bigLane, scaleHead, groups, month, finish, rove, big, about, checksSection };
  }

  // ======================================================================================== a file's column ====
  P.evidence = function (ctx) {
    const { h, State, Kit, App } = ctx;
    const file = ctx.file;
    if (!file) return null;
    const fmt = App.fmt;
    const id = ctx.id, d = ctx.date;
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
    const B = board({ h, Kit, App, State, key: d + '|' + id, tone: toneOf, glyph: (t) => GLYPH[t.state] || 's-normal' });

    // ------------------------------------------------------------------------------------- the figures ----
    /** A measured check's figure: its value and what it is held against, in its own unit; a band's subject. */
    function figOf(r) {
      const m = r.numbers || {};
      if (r.check === 'amount') return { v: fmt.n(m.rows), ref: 'usual ' + (m.range[0] === m.range[1] ? fmt.n(m.range[0]) : fmt.range(m.range[0], m.range[1])) };
      if (r.check === 'values') return { v: fmt.pct(m.share), ref: m.low > 0 ? 'band ' + fmt.pctRange(m.low, m.high) : 'limit ' + fmt.pct(m.high), sub: titleOf(m.column) + ' = ' + m.label };
      if (r.check === 'forest') {
        // two places, or three where two would print the score and its line the same (CMDB on Sun Mar 17)
        const f = m.score.toFixed(2) === m.cut.toFixed(2) ? (v) => v.toFixed(3) : (v) => v.toFixed(2);
        return { v: f(m.score), ref: 'line ' + f(m.cut), f };
      }
      if (r.check === 'classifier') return { v: String(Math.round(m.auc * 100)), ref: 'line ' + Math.round((m.needs || 0.7) * 100) };
      return { v: Math.round(r.used * 100) + '%', ref: '' };
    }
    /** The two ends of a measured check's scale in its own unit (the usual, the line), and the value. */
    function endsOf(r) {
      const m = r.numbers || {}, f = figOf(r);
      if (r.check === 'amount') return [fmt.n(m.expected), fmt.n(Math.round(m.expected * (1 + (m.rows < m.expected ? -1 : 1) * (m.limit || 0.05))))];
      if (r.check === 'values') return [m.low > 0 ? fmt.pct(1) : '0%', fmt.pct(m.low > 0 ? m.low : m.high)];
      if (r.check === 'forest') return [f.f(m.middle), f.f(m.cut)];
      if (r.check === 'classifier') return [String(Math.round((m.floor || 0.5) * 100)), String(Math.round((m.needs || 0.7) * 100))];
      return ['', ''];
    }
    /** A share moved, in points, signed: "−30 pt". */
    const pts = (g) => (g.share < g.expected ? MINUS : '+') + Math.round(Math.abs(known(g.by) ? g.by : g.share - g.expected) * 100) + ' pt';
    /**
     * The value Why leads with for a shares check, read as Why reads it (js/parts/why.js shareModel): the column the
     * day's finding names (else the first the check found), the value the finding names first, else the one furthest
     * from its usual; and how many other columns the check spoke of ("+1"). Tue Feb 20: Status, Open, −65 pt, +1.
     */
    function whyShare(t) {
      const all = foundOf(t).filter((g) => known(g.share) && g.usual);
      if (!all.length) return null;
      const list = file.found || [];
      const fnd = list.find((x) => x.of === id) || list[0] || null;
      const cz = fnd && fnd.numbers && fnd.numbers.cause;
      const part = fnd && fnd.numbers && fnd.numbers.part;
      let col = cz && cz.columns ? cz.columns[0] : part && part.column ? part.column : null;
      if (!col || !all.some((g) => g.column === col)) col = all[0].column;
      const leadV = cz && cz.values ? String(cz.values[0]).toLowerCase() : null;
      const gap = (g) => Math.abs(g.share < g.usual[0] ? g.share - g.usual[0] : g.share > g.usual[1] ? g.share - g.usual[1] : 0);
      const isLead = (g) => (leadV !== null && String(g.value).toLowerCase() === leadV ? 1 : 0);
      const inCol = all.filter((g) => g.column === col).sort((p, q) => isLead(q) - isLead(p) || gap(q) - gap(p));
      return { g: inCol[0], more: new Set(all.map((g) => g.column)).size - 1 };
    }
    /** How many new values the record's findings name: the values of their columns that arrived today (a share today,
     *  none in the usual), else the count each finding says ("New status values: 4"). */
    function newValues(ev) {
      const list = ev.filter((e) => e.kind === 'new');
      if (!list.length) return 0;
      return list.reduce((n, e) => {
        const cs = e.columns || [];
        const got = (file.values || []).filter((c) => cs.indexOf(c.column) >= 0)
          .reduce((m, c) => m + c.values.filter((v) => (v.share || 0) > 0 && Array.isArray(v.usual) && !(v.usual[1] > 0)).length, 0);
        const said = /:\s*(\d+)/.exec(e.said || '');
        return n + (got || (said ? +said[1] : 0));
      }, 0);
    }
    const scopeHere = (s) => Math.max(0, s.inScope - s.missing) + (s.out || 0);
    /** The pair a pairs check found, by the values' labels: "Pass × Partial". */
    const pairName = (g) => (g.labels && g.labels[0] ? g.labels[0].join(' ' + TIMES + ' ') : (g.cells && g.cells[0] ? g.cells[0].join(' ' + TIMES + ' ') : ''));

    // ------------------------------------------------------------------------------------- the pictures ----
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
      return h('div.' + X + '-bars' + (big ? '.' + X + '-big' : ''), { 'data-tone': toneOf(t), 'aria-hidden': 'true' },
        bar(s.againstName || 'In scope', s.inScope, X + '-soft'),
        bar('here', here, X + '-solid', s.missing));
    }
    /** Pairs: the rows its columns predicted (a tick) against the rows that had the pair today, on the scale of the
     *  file's rows (469 of 1,486 a third of the track), quieter than the hold (rulings-5 4); the pair named in the row. */
    function pairPic(t, big) {
      const g = foundOf(t).find((x) => x.kind === 'pair' && known(x.rows));
      if (!g) return null;
      const max = Math.max(1, known(file.rows) ? file.rows : 0, g.rows, g.predicted || 0);
      const bar = (label, n, tick) => h('div.' + X + '-bar', null,
        h('span.' + X + '-blab', null, label),
        h('span.' + X + '-btrack', null, tick ? h('i.' + X + '-btick', { style: { left: pc((n || 0) / max) } }) : n ? h('i.' + X + '-bfill.' + X + '-quiet', { style: { width: pc(n / max) } }) : h('i.' + X + '-bzero')),
        h('b.' + X + '-bnum', null, fmt.n(Math.round(n || 0))));
      return h('div.' + X + '-bars.' + X + '-pairs' + (big ? '.' + X + '-big' : ''), { 'data-tone': toneOf(t), 'aria-hidden': 'true' },
        bar('expected', g.predicted || 0, true), bar('today', g.rows, false));
    }
    /** Shares: each value that moved, an arrow on 0 to 100% from its usual to today, with its points. */
    function sharesPic(t, big) {
      const list = foundOf(t).filter((g) => g.kind === 'share' && known(g.share) && g.usual).slice(0, 3);
      if (!list.length) return null;
      return h('div.' + X + '-moves' + (big ? '.' + X + '-big' : ''), { 'data-tone': toneOf(t), 'aria-hidden': 'true' }, list.map((g) => {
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

    // ------------------------------------------------------------------------------- a check, opened ----
    /** What a press opens: the numbers large, the picture once and larger, why it held, at most two short lines. */
    function detailOf(t, r) {
      const tn = toneOf(t), m = (r && r.numbers) || {}, nums = [], lines = [];
      let pic = null;
      const own = t.id !== whyCheck;
      const big = B.big;
      if (t.id === 'amount' && known(file.rows)) {
        const rg = m.range || file.usual;
        nums.push(big(fmt.n(file.rows), upper(noun), spoke(t) ? tn : null));
        if (rg) nums.push(big(rg[0] === rg[1] ? fmt.n(rg[0]) : fmt.range(rg[0], rg[1]), 'usual'));
        if (known(m.off)) nums.push(big((m.off > 0 ? '+' : m.off < 0 ? MINUS : '') + fmt.pct(Math.abs(m.off), Math.abs(m.off) < 0.1 ? 1 : 0), 'off'));
        else if (spoke(t) && rg && known(file.rows)) nums.push(big(MINUS + fmt.pct(1 - file.rows / ((rg[0] + rg[1]) / 2), 0).replace('-', ''), 'off', tn));
        if (own) pic = spoke(t) || !r ? rowsPic(t, true) : B.bigLane(t, r.used, endsOf(r));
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
        nums.push(big(fmt.pct(m.share), m.label, spoke(t) ? tn : null), big(m.low > 0 ? fmt.pctRange(m.low, m.high) : fmt.pct(m.high), m.low > 0 ? 'band' : 'limit'), big(roomPct(r.used), 'room used'));
        if (own) pic = B.bigLane(t, r.used, endsOf(r));
      } else if ((t.id === 'forest' || t.id === 'classifier') && r) {
        const f = figOf(r), n = t.numbers || {};
        nums.push(big(f.v, t.id === 'forest' ? 'score' : 'told apart', spoke(t) ? tn : null), big(f.ref.replace(/^line /, ''), 'line'), big(roomPct(r.used), 'room used', spoke(t) ? tn : null));
        if (t.id === 'forest' && known(n.higher) && known(n.days)) nums.push(big(fmt.n(n.higher) + ' / ' + fmt.n(n.days), 'days higher'));
        if (own) pic = B.bigLane(t, r.used, endsOf(r));
      } else if (t.id === 'shares' && foundOf(t).length) {
        foundOf(t).filter((g) => known(g.share) && g.usual).slice(0, 2).forEach((g) => nums.push(big(fmt.pct(g.share), g.label || g.value, tn), big(fmt.pctRange(g.usual[0], g.usual[1]), 'usual')));
        if (own) pic = sharesPic(t, true);
      } else if (t.id === 'pairs' && foundOf(t).length) {
        const g = foundOf(t).find((x) => x.kind === 'pair' && known(x.rows));
        if (g) {
          nums.push(big(fmt.n(g.rows), pairName(g), tn), big(fmt.n(Math.round(g.predicted || 0)), 'expected'));
          if (known(g.neverIn)) nums.push(big('never', 'in ' + fmt.n(g.neverIn) + ' days', tn));
        }
        if (own) pic = pairPic(t, true);
        // the other pairs it found, in the data model's words
        foundOf(t).filter((x) => x !== g && x.kind === 'pair' && known(x.rows)).slice(0, 1).forEach((x) => lines.push(['said', pairName(x) + ': ' + fmt.n(Math.round(x.rows)) + ' · expected ' + fmt.n(Math.round(x.predicted || 0))]));
      } else if (r) {
        const f = figOf(r);
        nums.push(big(f.v, t.short, spoke(t) ? tn : null));
        if (own) pic = B.bigLane(t, r.used, endsOf(r));
      }
      if (!nums.length) nums.push(h('div.' + X + '-big1', { 'data-tone': tn === 'calm' ? null : tn }, h('b', null, Kit.icon(GLYPH[t.state] || 's-normal', { size: 20 })), h('span', null, t.word || t.state)));
      // at most two lines from the record, in the data model's words; a check that spoke never says what it looks for
      const c = checkOf(t.id);
      if (t.plain && !spoke(t)) lines.unshift(['look', upper(end(t.plain))]);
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
        // an opened band is the band and its Change: no sentence after it
        lines.length && !band ? h('ul.' + X + '-lines', null, lines.slice(0, 2).map(([k, s]) => h('li', { 'data-k': k }, s))) : null);
    }

    // ------------------------------------------------------------------------------------------ the head ----
    const ab = B.about(() => {
      const Panels = root.Panels, parts = [];
      if (!Panels) return parts;
      const c = { file, day: State.day(d) };
      try { if (typeof Panels.fileFacts === 'function') parts.push(Panels.fileFacts(c)); } catch (e) { /* the facts are optional */ }
      try { if (typeof Panels.fileDetails === 'function') parts.push(...[].concat(Panels.fileDetails(c))); } catch (e) { /* the details are optional */ }
      return parts.filter(Boolean);
    }, 'file-about');
    const head = h('div.ov-ev-head.' + X + '-head', null, Kit.icon('s-file', { size: 16 }),
      h('h3.ov-ev-name', { id: 'ov-ev-name' }, file.name),
      file.flowName ? h('span.ov-ev-flow', null, file.flowName) : null,
      Kit.state.thing(file, { size: 'sm', now }),
      h('span.' + X + '-headend', null,
        typeof ctx.toCause === 'function' && ctx.day && ctx.day.cause ? Kit.link(ctx.day.cause.short || ctx.day.cause.name, { icon: 'arrow-left', act: 'ev-cause', onClick: ctx.toCause }) : null,
        ab.btn));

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
    spokeTs.sort((a, b) => rank(a.t) - rank(b.t) || (a.t.id === whyCheck ? -1 : b.t.id === whyCheck ? 1 : 0) || (b.r ? b.r.used : -1) - (a.r ? a.r.used : -1));
    lanes.sort((a, b) => b.r.used - a.r.used);
    // a check measured more than once (a band on each of two values) is pressed by its first lane; the others open the same
    const laneKey = (x) => 'lane:' + x.t.id + ':' + ((x.r.numbers && x.r.numbers.rule) || '');

    // the facts about the file as a whole, each a check to press
    let factsEl = null;
    if (factTs.length) {
      factsEl = h('div.' + X + '-facts', { role: 'group', 'aria-label': 'The file as a whole' });
      factTs.forEach((t) => {
        const v = t.id === 'schema' ? String(columns.length) : t.id === 'fresh' ? file.exported || '' : fmt.n(file.scope.inScope);
        const btn = B.checkBtn('fact.' + X + '-chip', t, { 'aria-label': t.short + ' ' + v + ': ' + (t.word || t.state) },
          [h('span.' + X + '-flab', null, t.short), h('b', null, v)]);
        Kit.tip(btn, upper(t.plain || t.short) + ' · ' + (t.word || ''));
        B.wire(btn, 'fact:' + t.id, () => detailOf(t, null), () => factsEl);
        factsEl.appendChild(btn);
      });
    }

    // ------------------------------------------------------------------------------------ the checks ----
    // what spoke stands above the scale's head, the one that held first; a check that spoke on the room scale (a band,
    // the whole day, told apart) is the first of the lanes under the head
    const spokes = [], laneEls = [];
    let chars = 0;
    spokeTs.forEach((x) => {
      const t = x.t, r = x.r, cid = 'spoke:' + t.id;
      let btn, into = spokes;
      if (t.id === whyCheck) {
        let v = '', ref = '', more = 0;
        if (t.id === 'shares') { const w = whyShare(t); if (w) { v = pts(w.g); ref = w.g.label || w.g.value; more = w.more; } }
        else if (t.id === 'pairs') { const g = foundOf(t).find((y) => known(y.rows)); v = g ? fmt.n(g.rows) : ''; ref = g ? pairName(g) : ''; }
        else if (t.id === 'scope' && file.scope) { v = fmt.n(file.scope.missing); ref = 'missing'; }
        else if (t.id === 'amount') { v = fmt.n(file.rows); ref = noun; }
        else if (r) { const f = figOf(r); v = f.v; ref = f.ref; }
        btn = B.whyRow(t, v, ref, more);
      } else if (t.id === 'amount' || t.id === 'scope' || t.id === 'pairs' || t.id === 'shares') {
        // a check with its own honest picture, on the lanes' columns: its name, its picture in the track's place, its
        // number at the right edge with the others
        const pic = t.id === 'amount' ? rowsPic(t, false) : t.id === 'scope' ? scopePic(t, false) : t.id === 'pairs' ? pairPic(t, false) : sharesPic(t, false);
        let v = '', ref = '';
        if (t.id === 'amount') { v = fmt.n(file.rows); ref = noun; }
        else if (t.id === 'scope' && file.scope) { v = fmt.n(file.scope.missing); ref = 'missing'; }
        else if (t.id === 'pairs') { const g = foundOf(t).find((y) => known(y.rows)); v = g ? fmt.n(g.rows) : ''; ref = g ? pairName(g) : noun; }
        else { v = String(foundOf(t).filter((g) => g.kind === 'share').length); ref = 'moved'; }
        btn = B.checkBtn('spoke.' + X + '-spoke-' + t.id, t, { 'aria-label': t.short + ': ' + v + ' ' + ref + ', ' + (t.word || t.state) },
          t.id === 'amount' ? [B.nameOf(t, true), h('span.' + X + '-picbox', null, pic), B.numOf(v, ref)] : [B.nameOf(t, true), B.numOf(v, ref), pic]);
      } else if (r) {
        const f = figOf(r);
        btn = B.laneRow(t, r.used, f);
        chars = Math.max(chars, B.refChars(f));
        into = laneEls;
      } else {
        // spoke, and the record has no figure: its glyph and its count
        const ev = checkOf(t.id).evidence || [];
        const g = foundOf(t)[0];
        // what it found counted in the thing found: new values by the values (Tue Feb 20: "9 new"), not by the columns
        const fresh = newValues(ev);
        const v = g && known(g.rows) ? fmt.n(g.rows) : fresh ? fmt.n(fresh) : String(ev.length || 1);
        const ref = g && known(g.rows) ? noun : fresh ? 'new' : ev.length === 1 ? 'finding' : 'found';
        btn = B.checkBtn('spoke.' + X + '-spoke-bare', t, { 'aria-label': t.short + ': ' + v + ' ' + ref + ', ' + (t.word || t.state) },
          [B.nameOf(t, true), B.numOf(v, ref)]);
      }
      B.wire(btn, cid, () => detailOf(t, r));
      into.push(btn);
    });
    // the first that held carries the largest number in the column
    const firstHeld = spokes.find((b) => b.getAttribute('data-state') === 'held');
    if (firstHeld) firstHeld.setAttribute('data-first', 'true');
    lanes.forEach((x) => {
      const f = figOf(x.r);
      const btn = B.laneRow(Object.assign({}, x.t, x.r.aside || x.t.aside ? { aside: x.r.aside || x.t.aside } : null), x.r.used, f);
      chars = Math.max(chars, B.refChars(f));
      B.wire(btn, laneKey(x), () => detailOf(x.t, x.r));
      laneEls.push(btn);
    });
    // every check of State.tests once as its own button: a check measured twice keeps data-check on its first lane alone
    const seen = new Set();
    spokes.concat(laneEls).forEach((b) => { const c = b.getAttribute('data-check'); if (seen.has(c)) { b.setAttribute('data-act', 'check-also'); } seen.add(c); });

    const modes = new Set(spokeTs.filter((x) => x.r && x.t.id !== whyCheck).concat(lanes).map((x) => x.t.mode));
    const groupsEl = B.groups(ticks, none, detailOf);
    const checksSec = B.checksSection('Checks', spokes, laneEls, chars, modes, groupsEl);

    // ----------------------------------------------------------------------------------- the columns ----
    // the file's values: every coded column, the ones the finding is about first (the column Why draws, the columns the
    // told-apart test credits, the columns a check that spoke names), at most four, then "+N". A column the told-apart
    // test credits that is not coded (Scanner) is drawn from what the test counted: today against the days compared.
    const about = [];
    const aboutAdd = (c) => { if (c && about.indexOf(c) < 0) about.push(c); };
    let ap = null;
    if (ctx.cause) {
      if (file.picture && file.picture.kind === 'mix' && file.picture.column) aboutAdd(file.picture.column);
      if (lead && lead.numbers) { aboutAdd(lead.numbers.column); (lead.numbers.columns || []).forEach((c) => aboutAdd(c.column || c)); }
    }
    try { ap = State.apart ? State.apart(d, id) : null; } catch (e) { ap = null; }
    if (ap && ap.columns) ap.columns.forEach((c) => aboutAdd(c.column));
    tests.forEach((t) => { if (spoke(t)) foundOf(t).forEach((f) => { aboutAdd(f.column); (f.columns || []).forEach(aboutAdd); }); });
    const valueCols = (file.values || []).filter((c) => c.values && c.values.length).slice();
    if (ap && ap.columns) ap.columns.forEach((c) => {
      if (valueCols.some((x) => x.column === c.column) || !c.values || !c.values.length) return;
      // today's share, and the days compared as its usual (their lowest to their highest share)
      valueCols.push({ column: c.column, title: c.title, compared: true, values: c.values.filter((v) => known(v.share)).map((v) => {
        const on = (v.on || []).map((x) => x.share).filter(known);
        return { value: v.value, label: v.label, share: v.share, shareSaid: fmt.pct(v.share), usual: on.length ? [Math.min(...on), Math.max(...on)] : null };
      }) });
    });
    // the checks that judge a column, pinned to its row, one a check: a band by its closest value, a value that may not
    // stand (bad) by its share, a share that moved, a pair found
    const pinsOf = {};
    const pin = (col, t, v, lab) => { const l = pinsOf[col] = pinsOf[col] || []; if (!l.some((p) => p.t.id === t.id)) l.push({ t, v, lab }); };
    const valuesT = tests.find((x) => x.id === 'values');
    tests.forEach((t) => {
      if (t.id === 'shares' && spoke(t)) {
        const w = whyShare(t);
        if (w) pin(w.g.column, t, pts(w.g), w.g.label || w.g.value);
        foundOf(t).forEach((g) => { if (g.column && known(g.share) && g.usual) pin(g.column, t, pts(g), g.label || g.value); });
      }
      if (t.id === 'pairs' && spoke(t)) {
        const g = foundOf(t).find((y) => y.columns && known(y.rows));
        if (g) pin(g.columns.find((c) => !(pinsOf[c] || []).length) || g.columns[g.columns.length - 1], t, fmt.n(g.rows));
      }
    });
    if (valuesT) {
      room.filter((r) => r.check === 'values' && r.numbers && r.numbers.column).sort((p, q) => q.used - p.used)
        .forEach((r) => pin(r.numbers.column, valuesT, fmt.pct(r.numbers.share), r.numbers.label));
      (file.rules || []).filter((r) => r.kind === 'bad' && r.column && r.values).forEach((r) => {
        const c = valueCols.find((x) => x.column === r.column);
        if (!c) return;
        const vs = c.values.filter((v) => r.values.indexOf(v.value) >= 0);
        const share = vs.reduce((s, v) => s + (v.share || 0), 0);
        pin(r.column, valuesT, fmt.pct(share), vs.length === 1 ? vs[0].label : 'bad');
      });
    }
    const mid = (v) => (Array.isArray(v.usual) ? (v.usual[0] + v.usual[1]) / 2 : 0);
    // a value's short name, the same as Why's (js/parts/why.js): where two or more of a column's values share a prefix
    // that ends in "-" (Scanner's scn-cloud, scn-dc-east), it is left off each; the whole name stays in the title
    const prefixOf = (labs) => {
      const withDash = labs.filter((l) => /^[^-\s]+-/.test(l));
      if (withDash.length < 2) return '';
      const p0 = withDash[0].split('-')[0] + '-';
      return withDash.every((l) => l.startsWith(p0) && l.length > p0.length) ? p0 : '';
    };
    // how far a value moved, in points, as the shares check says it (else from the middle of its usual)
    const movedOf = (col, v) => {
      const sh = tests.find((x) => x.id === 'shares');
      const g = sh ? foundOf(sh).find((y) => y.column === col && String(y.value) === String(v.value) && known(y.share)) : null;
      if (g && (known(g.by) || known(g.expected))) return pts(g);
      if (!Array.isArray(v.usual)) return '';
      const by = (v.share || 0) - mid(v);
      return (by < 0 ? MINUS : '+') + Math.round(Math.abs(by) * 100) + ' pt';
    };
    // the room a segment's name needs, as the width of the values' section at which it fits: the bar is the section less
    // the column's name and the words "today" and "usual" (evidence.css: 96 px names, 140 from 760 px, 76 under 440)
    const NEED = [320, 360, 400, 440, 480, 520, 560, 600, 640, 680, 720, 760, 800, 880, 960, 1040, 1120, 1200, 1300, 1400];
    const needOf = (px, w) => {
      if (!(w > 0)) return 'never';
      let c = px / w + 76 + 68;
      if (c > 440) c = px / w + 96 + 68;
      if (c >= 760) c = Math.max(760, px / w + 140 + 68);
      const s = NEED.find((x) => x >= c);
      return s ? String(s) : 'never';
    };
    const colsAll = valueCols.map((c) => {
      const col = columns.find((x) => x.name === c.column) || {};
      const vals = c.values.filter((v) => (v.share || 0) > 0 || mid(v) > 0.0005).slice().sort((a, b) => mid(b) - mid(a) || (b.share || 0) - (a.share || 0));
      if (!vals.length) return null;
      const todaySum = vals.reduce((s, v) => s + (v.share || 0), 0), usualSum = vals.reduce((s, v) => s + mid(v), 0) || 1;
      const bad = new Set((col.bad || []).concat(vals.filter((v) => v.bad).map((v) => v.value)));
      const tone = file.tone === 'bad' ? 'bad' : file.tone === 'warn' ? 'warn' : 'ink';
      const empty = !(todaySum > 0);
      // the segments named are today's; on an empty file, the usual's (today has none)
      const nameShare = (v) => (empty ? mid(v) / usualSum : (v.share || 0) / todaySum);
      const saidOf = (v) => (empty ? fmt.pct(mid(v) / usualSum) : (v.shareSaid || fmt.pct(v.share)));
      const pre = prefixOf(vals.map((v) => String(v.label)));
      const nm = (v) => (pre && String(v.label).startsWith(pre) ? String(v.label).slice(pre.length) : String(v.label));
      // today's values are not the usual's (values that arrived, values gone: Tue Feb 20): the usual's own segments are
      // named under its bar, so that ACTIVE 67% is seen standing over Open 66%
      const swapped = !empty && vals.some((v) => ((v.share || 0) > 0.005 && mid(v) < 0.0005) || ((v.share || 0) < 0.0005 && mid(v) > 0.005));
      let x0 = 0, n0 = 0, u0 = 0;
      const names = [], keys = [], segs = [], usual = [], unames = [];
      vals.forEach((v) => {
        const w = (v.share || 0) / (todaySum || 1), wu = mid(v) / usualSum, wn = nameShare(v);
        const said = saidOf(v);
        // a value that moved past its usual carries its move on its name, in the state's tone (rulings-5 2)
        const mv = !empty && v.off && w > 0 && mid(v) > 0.0005 ? movedOf(c.column, v) : '';
        const label = nm(v);
        // an empty file's names are the usual's: in the key under the usual's bar, never over today's outline
        const need = empty ? 'never' : needOf((label.length + said.length + 1 + (mv ? mv.length + 2 : 0)) * 7 + 14, wn);
        const k = { 'data-bad': bad.has(v.value) ? 'true' : null };
        const move = mv ? h('span.' + X + '-smv', { 'data-tone': tone }, mv) : null;
        if (!empty && w > 0) segs.push(h('i.' + X + '-seg', Object.assign({ 'data-off': v.off ? tone : null, style: { left: pc(x0), width: pc(w) }, title: v.label + ': ' + said + (v.usualSaid ? ' · usual ' + v.usualSaid : '') }, k)));
        if (wu > 0) usual.push(h('i.' + X + '-useg', Object.assign({ style: { left: pc(u0), width: pc(wu) }, title: v.label + ' · usual ' + fmt.pct(mid(v)) }, k)));
        if (swapped && wu > 0) unames.push(h('div.' + X + '-uname', { 'data-need': needOf((label.length + 5) * 7 + 14, wu), style: { left: pc(u0), width: pc(wu) } }, label + ' ', h('b', null, fmt.pct(mid(v)))));
        if (wn > 0) {
          // its name over its segment where the section is wide enough; else in the key under the bars: a name and its
          // number, no square (a bad value keeps its hatched square, which can be found)
          names.push(h('div.' + X + '-sname', { 'data-need': need, style: { left: pc(n0), width: pc(wn) } }, label + ' ', h('b', null, said), move ? ' ' : null, move));
          keys.push(h('div.' + X + '-sk', { 'data-need': need }, k['data-bad'] ? h('i', k) : null, label + ' ', h('b', null, said), mv ? ' ' : null, mv ? h('span.' + X + '-smv', { 'data-tone': tone }, mv) : null));
        }
        v._at = empty ? null : x0;
        x0 += w; u0 += wu; n0 += wn;
      });
      // a written band's limit: a tick where that value's share would reach it
      const limits = !empty ? (file.rules || []).filter((r) => r.kind === 'band' && r.column === c.column && r.numbers && r.values).map((r) => {
        const v = vals.find((y) => r.values.indexOf(y.value) >= 0);
        return v && known(v._at) && v._at + r.numbers.high <= 1 ? h('i.' + X + '-limit', { style: { left: pc(v._at + r.numbers.high) }, title: r.says }) : null;
      }) : [];
      // a check with nothing to judge (an empty file's) pins nothing: there is no figure to pin
      const pins = (pinsOf[c.column] || []).filter((p) => p.t.state !== 'notJudged' && p.t.state !== 'notArrived').map((p) => {
        const b = h('button.' + X + '-pin.' + X + '-chip', { type: 'button', 'data-act': 'check-pin', 'data-check': p.t.id, 'data-tone': toneOf(p.t), tabindex: '-1', 'aria-label': p.t.short + (p.lab ? ' ' + p.lab : '') + ' ' + p.v },
          Kit.icon(GLYPH[p.t.state] || 's-normal', { size: 12 }), p.lab && p.t.id === 'values' ? h('span.' + X + '-plab', null, p.lab) : h('span.' + X + '-flab', null, p.t.short), h('b', null, p.v));
        b.addEventListener('click', () => { const main = checksSec.querySelector('[data-act="check"][data-check="' + p.t.id + '"]'); if (main) { main.click(); main.focus({ preventScroll: true }); } });
        return b;
      });
      const said = c.title + ': ' + (empty ? '0 ' + noun + '; usually ' : '') + vals.map((v) => v.label + ' ' + saidOf(v)).join(', ');
      const el = h('div.' + X + '-col', { 'data-col': c.column, 'data-empty': empty ? 'true' : null, 'data-compared': c.compared ? 'true' : null },
        h('span.' + X + '-colname', { title: col.means || c.title }, c.title),
        h('div.' + X + '-names', { 'aria-hidden': 'true' }, names),
        h('span.' + X + '-tag.' + X + '-tag-t', { 'aria-hidden': 'true' }, 'today'),
        empty
          ? h('div.' + X + '-today.' + X + '-zero', { role: 'img', 'aria-label': said, 'data-tone': now ? 'bad' : null }, h('span', null, '0 ' + noun))
          : h('div.' + X + '-today', { role: 'img', 'aria-label': said }, segs, limits),
        // one word for the second bar: the days a told-apart test compares are the days it calls usual (rulings-5 6)
        h('span.' + X + '-tag.' + X + '-tag-u', { 'aria-hidden': 'true' }, 'usual'),
        h('div.' + X + '-usualbar', { 'aria-hidden': 'true' }, usual),
        unames.length ? h('div.' + X + '-unames', { 'aria-hidden': 'true' }, unames) : null,
        keys.length || pins.length ? h('div.' + X + '-segkey', null, h('div.' + X + '-sks', { 'aria-hidden': 'true' }, keys), pins) : null);
      return { el, column: c.column };
    }).filter(Boolean);
    const rankCol = (x) => { const i = about.indexOf(x.column); return i < 0 ? 99 : i; };
    const colsSorted = colsAll.map((x, i) => Object.assign(x, { i })).sort((a, b) => rankCol(a) - rankCol(b) || a.i - b.i);
    const cols = colsSorted.slice(0, 4), restN = colsSorted.length - cols.length;
    // "+N": the columns not drawn (a short window draws three, so it says one more there)
    const colsSec = cols.length ? h('section.' + X + '-sec.' + X + '-cols', { 'data-sec': 'columns', 'aria-label': 'Values' },
      h('div.' + X + '-eyebrow', null, 'Values', h('span.' + X + '-more.' + X + '-colmore', null, colsMore(restN))),
      cols.map((x, i) => { x.el.setAttribute('data-n', String(i)); return x.el; })) : null;

    // --------------------------------------------------------------------------------- its first rows ----
    let rowsSec = null;
    let sm = file.sample, kept = null;
    // an empty file has no rows to show: the rows readers see meanwhile (the day's version they keep), named by its day
    if (sm && sm.rows && !sm.rows.length && file.readers && file.readers.day && file.readers.day !== d) {
      let was = null;
      try { was = State.file(id, file.readers.day); } catch (e) { was = null; }
      if (was && was.sample && was.sample.rows && was.sample.rows.length && was.sample.columns) { sm = was.sample; kept = file.readers; }
    }
    if (sm && sm.rows && sm.rows.length && sm.columns) {
      // the cells of the finding: a value that rose past its usual, and the two cells of a pair found (never a value
      // that fell: it is what is missing, not what is wrong in a row)
      const hot = {};
      const add = (col, v) => { (hot[col] = hot[col] || new Set()).add(String(v)); };
      if (!kept) (file.values || []).forEach((c) => c.values.forEach((v) => { if (v.off && Array.isArray(v.usual) && v.share > v.usual[1]) add(c.column, v.value); }));
      const pairs = [];
      tests.forEach((t) => {
        if (kept || !spoke(t)) return;
        foundOf(t).forEach((f) => {
          if (f.kind !== 'pair' && f.column && known(f.value) && !(known(f.share) && f.usual && f.share < f.usual[0])) add(f.column, f.value);
          if (f.kind === 'pair' && f.columns && f.cells) f.cells.slice(0, 1).forEach((cell) => pairs.push({ cols: f.columns, cell }));
        });
      });
      // the columns in the file's own order; free text gives way first where there are many
      let take = sm.columns.map((name, k) => ({ k, c: columns.find((x) => x.name === name) || { name, title: name } }));
      if (take.length > 5) { const keep = take.filter((x) => x.c.role !== 'text'); take = (keep.length >= 4 ? keep : take).slice(0, 6); }
      const short = (v, c) => (c.role === 'date' && /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(v) ? v.slice(5, 10) + ' ' + v.slice(11, 16) : v);
      // each column as wide as what it holds (its head with its glyph, its widest cell), in characters of the mono face;
      // what is left stands after the last column, so that no gap opens between two columns
      const cellOf = (x) => Math.max(...sm.rows.slice(0, 8).map((r) => String(short(String(r[x.k]), x.c)).length + 1));
      const widthOf = (x) => Math.max(4, Math.min(24, Math.max(String(x.c.title).length + 3, cellOf(x))));
      // where the table is narrower than its columns ask for, a column gives way no further than its widest cell (a
      // value is never cut: "2024-02-…" says nothing) and nine characters of its head
      const floorOf = (x) => Math.min(widthOf(x), Math.max(cellOf(x), Math.min(String(x.c.title).length + 3, 9)));
      // a column as wide as the wider of its head (no glyph: under 560 px of column the heads drop them; the head's sans
      // letters are about nine tenths of the mono face's) and its widest
      // value (rulings-5 5); where even that does not fit, the tight form above, where a head gives way before a value
      const headOf = (x) => Math.max(4, Math.min(24, Math.max(Math.ceil(String(x.c.title).length * 0.9) + 1, cellOf(x))));
      const tracks = (list, least, most) => list.map((x) => 'minmax(' + (least ? least(x) + 'ch' : '0') + ', ' + (most || widthOf)(x) + 'ch)').join(' ') + ' minmax(0, 1fr)';
      const tmpl = tracks(take, floorOf);
      const tmplHead = tracks(take, headOf, headOf);
      // where the column is wide, the columns grow by up to half, so that the table does not stand in its left half
      const tmplWide = tracks(take, widthOf, (x) => Math.round(widthOf(x) * 1.5));
      // in a narrow column (a phone) four columns: the key, the ones a finding marks, then the rest in order
      const marked = new Set(Object.keys(hot).concat(...pairs.map((p) => p.cols)));
      const pick = take.filter((x) => x.c.role === 'key').concat(take.filter((x) => x.c.role !== 'key' && marked.has(x.c.name)), take.filter((x) => x.c.role !== 'key' && !marked.has(x.c.name))).slice(0, 4);
      const narrow = take.filter((x) => pick.indexOf(x) >= 0);
      const wide = (x) => (pick.indexOf(x) < 0 ? 'true' : null);
      const tmplNarrow = tracks(narrow);
      const tone = now ? 'bad' : file.tone === 'warn' ? 'warn' : 'ink';
      const rowEls = sm.rows.slice(0, 8).map((row) => h('tr', { role: 'row' }, take.map((x) => {
        const v = String(row[x.k]);
        const inPair = pairs.some((p) => p.cols.indexOf(x.c.name) >= 0 && p.cols.every((col, j) => String(row[sm.columns.indexOf(col)]) === String(p.cell[j])));
        const mark = (hot[x.c.name] && hot[x.c.name].has(v)) || inPair;
        return h('td', { role: 'cell', 'data-wide': wide(x), 'data-role': x.c.role || null, 'data-mark': mark ? 'bad' : null, 'data-tone': mark ? tone : null, title: v }, short(v, x.c));
      })));
      const count = h('span.' + X + '-more', null, Math.min(3, rowEls.length) + ' / ' + fmt.n(sm.total));
      const box = h('div.' + X + '-rowsbox', null, h('table.' + X + '-rows', { role: 'table', 'aria-label': 'First rows', style: { '--cols': tmpl, '--cols-head': tmplHead, '--cols-wide': tmplWide, '--cols-narrow': tmplNarrow } },
        h('thead', { role: 'rowgroup' }, h('tr', { role: 'row' }, take.map((x) => h('th', { role: 'columnheader', scope: 'col', 'data-wide': wide(x), 'data-role': x.c.role || null, title: (ROLE_WORD[x.c.role] || 'Text') + ' · ' + (x.c.means || x.c.title) },
          Kit.icon(ROLE_ICON[x.c.role] || 'file-text', { size: 12 }), h('span', null, x.c.title))))),
        h('tbody', { role: 'rowgroup' }, rowEls)));
      // the count says how many rows stand in view: read again only when the box changes size
      if (root.ResizeObserver) {
        let last = '';
        let lastW = -1;
        new root.ResizeObserver(() => {
          if (!box.isConnected) return;
          // under 560 px of column: every head whole where the heads and values fit, else the tight form (read once a width)
          const tbl = box.firstChild, w = box.clientWidth;
          if (w !== lastW && tbl) {
            lastW = w;
            tbl.removeAttribute('data-tight');
            const hr = tbl.querySelector('thead tr');
            if (hr && (hr.scrollWidth > hr.clientWidth + 1 || [...hr.querySelectorAll('th > span')].some((sp) => sp.scrollWidth > sp.clientWidth + 1))) tbl.setAttribute('data-tight', '');
          }
          // every row back, then those that wrapped out of sight taken off the page (the box keeps its height)
          rowEls.forEach((r) => { r.hidden = false; });
          const out = rowEls.filter((r) => r.offsetLeft > 2 || r.offsetTop + r.offsetHeight > box.clientHeight + 1);
          out.forEach((r) => { r.hidden = true; });
          const n = rowEls.length - out.length;
          const said = n + ' / ' + fmt.n(sm.total);
          if (said !== last && n) { last = said; count.textContent = said; }
        }).observe(box);
      }
      rowsSec = h('section.' + X + '-sec.' + X + '-rowsec', { 'data-sec': 'rows', 'data-seen': kept ? kept.day : null, 'aria-label': kept ? 'The rows readers see, ' + kept.label : 'First rows' },
        h('div.' + X + '-eyebrow', null, 'Rows', kept ? h('span.' + X + '-seen', null, Kit.icon('eye', { size: 12 }), 'readers see ' + kept.label) : null, count), box);
    }

    // --------------------------------------------------------------------------------------- its month ----
    let histSec = null;
    if (file.strip && file.strip.length) {
      histSec = B.month({ strip: file.strip, d, label: fmt.monthName(d), openDay: ctx.openDay,
        usedOf: (s) => {
          let r = null;
          try { r = State.room(id, s.d); } catch (e) { r = null; }
          return r && r.length ? r.reduce((a, x) => (known(x.used) && (!a || x.used > a.used) ? x : a), null) : null;
        } });
    }

    // --------------------------------------------------------------------------------------- together ----
    const all = h('div.' + X, { 'data-now': now ? 'true' : null, 'data-calm': tests.some(spoke) ? null : 'true' },
      head, factsEl, checksSec, colsSec, rowsSec, histSec, ab.sec);
    fitColumns(colsSec || histSec || checksSec, colsSec ? cols.map((x) => x.el) : [], restN, all);
    return B.finish(all);
  };

  /** The columns not drawn, counted in columns: "+3 columns" (never a bare "+3"). */
  const colsMore = (n) => (n > 0 ? '+' + n + (n === 1 ? ' column' : ' columns') : '');

  /**
   * The file's values, as many as its column holds at rest: where the column would scroll, the last are left out (the
   * finding's own stand first, so they stay) and "+N" says how many. Read when the column's size changes and only
   * then: what is left out changes the values' height, never the column's, so it comes to rest at once. A check
   * opened is not counted (the column may scroll while one is open).
   */
  function fitColumns(sec, els, restN, all) {
    if (!root.ResizeObserver) return;
    const more = sec.querySelector('.' + X + '-colmore');
    const strip = all.querySelector('.' + X + '-strip');
    let key = '', sc = null;
    const fit = () => {
      if (!sec.isConnected || !sc) return;
      const k = sc.clientWidth + 'x' + sc.clientHeight;
      if (k === key) return;
      key = k;
      els.forEach((e) => { e.hidden = false; });
      if (strip) strip.style.minHeight = '';
      const evp = sc.querySelector('[data-part="evidence"]');
      if (evp) evp.removeAttribute('data-snug');
      const det = sc.querySelector('[data-part="evidence"] .' + X + '-detail');
      let over = sc.scrollHeight - sc.clientHeight - (det ? det.offsetHeight + 14 : 0);
      let n = els.length;
      while (over > 0 && n > 1) { n--; over -= els[n].offsetHeight + 12; els[n].hidden = true; }
      const left = restN + els.length - n;
      if (more) more.textContent = colsMore(left);
      // a sliver left (under 24 px, and a little more): the month gives up that height, so that the column does not scroll for it
      // (rulings-5 10); its days stay at least 40 px tall. A check open may scroll.
      // first the parts close up a step (data-snug), then the month gives what is still left
      if (!det && strip) {
        let rest = sc.scrollHeight - sc.clientHeight;
        if (rest > 0 && rest < 32 && evp) { evp.setAttribute('data-snug', ''); rest = sc.scrollHeight - sc.clientHeight; }
        if (rest > 0 && rest < 32) {
          const hNow = strip.offsetHeight;
          if (hNow - rest >= 40) strip.style.minHeight = (hNow - rest) + 'px';
        } else if (rest >= 32 && evp) evp.removeAttribute('data-snug');
      }
    };
    const ro = new root.ResizeObserver(() => {
      if (!sc) {
        sc = (sec.closest ? sec.closest('.ov-xcol') : null) || (all.closest ? all.closest('.ov-xcol') : null);
        if (!sc) { ro.disconnect(); return; }
        ro.disconnect();
        ro.observe(sc);
        return;
      }
      // drawn again since: this column is gone
      if (!sec.isConnected) { ro.disconnect(); return; }
      fit();
    });
    ro.observe(sec);
    // the faces' widths and heights are known once they have loaded: fit once more then
    if (root.document && root.document.fonts && root.document.fonts.ready) root.document.fonts.ready.then(() => { key = ''; fit(); });
    void all;
  }

  // ============================================================================ a table's or a step's column ====
  /**
   * A published table's or a step's day (Thu Mar 7: Platform impact) in the file's grammar: P.subjectEvidence(subject,
   * o), called by Panels.subjectEvidence({ kind: 'output' | 'step', id, date }); o: { walk(subject), subjectOf(id, date),
   * details(out, day) }. Under the head the page draws (its icon, its name, its flow): its state and its facts (rows,
   * contract); its own tests, the one Why draws as the compact row toward Why, a lane where the record has a figure, a
   * tick where it has none, one not-judged group; the files it is built from as a small flow, each in its state that day,
   * what it reads, itself and who reads it; its month as bars of room used; About at the foot. Returns div.evx (its
   * parts sections with data-sec: checks, from, history, details) or null for a thing there is none of.
   */
  P.subjectEvidence = function (subject, o) {
    o = o || {};
    const App = root.App, State = root.State, Kit = root.Kit;
    if (!App || !State || !Kit || !subject || (subject.kind !== 'output' && subject.kind !== 'step')) return null;
    const h = App.h, fmt = App.fmt;
    let out = null, step = null;
    try { out = State.output(subject.id, subject.date); } catch (e) { out = null; }
    try { step = State.step(subject.id, subject.date); } catch (e) { step = null; }
    if (step && step.kind === 'file') return null;
    const node = out || step;
    if (!node) return null;
    const date = node.date, day = State.day(date);
    const now = node.tone === 'bad' || (day && day.needs && (node.own === 'held'));
    const toneOf = (t) => (t.state === 'held' ? (now ? 'bad' : 'ink') : t.state === 'unusual' ? 'warn' : 'calm');
    const B = board({ h, Kit, App, State, key: date + '|' + subject.kind + ':' + node.id, tone: toneOf, glyph: (t) => GLYPH[t.state] || 's-normal' });
    const walk = (s) => { if (typeof o.walk === 'function') o.walk(s); else if (App.openPanel) App.openPanel(s); };

    // the test Why draws beside the column: the day's lead check, where this thing is the day's lead
    let lead = null;
    try { lead = (State.cell(date) || {}).lead; } catch (e) { lead = null; }
    const whyCheck = lead && lead.check && lead.about && lead.about.id === node.id ? lead.check.id : null;

    // its tests: the learned ones the record keeps of it (a test with nothing to judge, its why and no numbers, is not
    // judged, as for a file), its written rules (no figure: ticks)
    const roomOf = (t) => {
      const m = t.numbers || {};
      if (t.id === 'forest' && known(m.score) && known(m.cut) && known(m.middle) && m.cut !== m.middle) return Math.max(0, (m.score - m.middle) / (m.cut - m.middle));
      if (t.id === 'classifier' && known(m.auc) && known(m.floor) && (m.needs || 0.7) !== m.floor) return Math.max(0, (m.auc - m.floor) / ((m.needs || 0.7) - m.floor));
      return null;
    };
    let learned = [];
    try { learned = State.learned ? State.learned(node.id, date) || [] : []; } catch (e) { learned = []; }
    const tests = learned.filter((t) => t.state !== 'off' && t.mode !== 'off').map((t) => Object.assign({}, t, {
      short: State.checkShort(t.id) || upper(t.plain), mode: t.mode || 'warn',
      state: t.state === 'refused' ? 'held' : t.state, nothing: t.state === 'notJudged' ? (t.nothing || t.why || null) : null }));
    ((step && step.rules) || []).forEach((r) => tests.push({ id: 'rule:' + (r.check || r.name), kind: 'written', mode: 'hold', state: 'passed', word: 'Passed',
      short: (r.name || r.check || 'Rule').split(/\s+/).slice(0, 3).join(' '), plain: r.check || r.name, code: r.check || null }));
    const foundOf = (t) => (t.numbers && t.numbers.found) || [];
    const pts = (g) => (g.share < (g.expected || g.usual[0]) ? MINUS : '+') + (Math.abs(known(g.by) ? g.by : g.share - g.expected) * 100).toFixed(Math.abs(known(g.by) ? g.by : g.share - g.expected) >= 0.1 ? 0 : 1) + ' pt';
    const figOf = (t) => {
      const m = t.numbers || {};
      if (t.id === 'forest') return { v: m.score.toFixed(2), ref: 'line ' + m.cut.toFixed(2) };
      if (t.id === 'classifier') return { v: String(Math.round(m.auc * 100)), ref: 'line ' + Math.round((m.needs || 0.7) * 100) };
      return { v: '', ref: '' };
    };
    function detailOf(t) {
      const tn = toneOf(t), nums = [], lines = [];
      const g = foundOf(t).find((x) => known(x.share) && x.usual);
      const used = roomOf(t);
      if (g) nums.push(B.big(fmt.pct(g.share), g.label || g.value, spoke(t) ? tn : null), B.big(fmt.pctRange(g.usual[0], g.usual[1]), 'usual'), B.big(pts(g), 'moved', spoke(t) ? tn : null));
      else if (known(used)) { const f = figOf(t); nums.push(B.big(f.v, t.short, spoke(t) ? tn : null), B.big(f.ref.replace(/^line /, ''), 'line'), B.big(roomPct(used), 'room used')); }
      else nums.push(h('div.' + X + '-big1', { 'data-tone': tn === 'calm' ? null : tn }, h('b', null, Kit.icon(GLYPH[t.state] || 's-normal', { size: 20 })), h('span', null, t.word || t.state)));
      if (t.plain && !spoke(t)) lines.push(['look', upper(end(t.plain))]);
      if (t.detail && !raw(t.detail)) lines.push(['said', t.detail]);
      if (t.nothing) lines.push(['said', t.nothing]);
      return h('div.' + X + '-detail', { 'data-tone': tn, 'data-check': t.id },
        h('div.' + X + '-bigs', null, nums),
        known(used) && t.id !== whyCheck ? B.bigLane(t, used, t.id === 'forest' ? [t.numbers.middle.toFixed(2), t.numbers.cut.toFixed(2)] : [String(Math.round(t.numbers.floor * 100)), String(Math.round((t.numbers.needs || 0.7) * 100))]) : null,
        t.code ? h('code.' + X + '-code', null, t.code) : null,
        lines.length ? h('ul.' + X + '-lines', null, lines.slice(0, 2).map(([k, s]) => h('li', { 'data-k': k }, s))) : null);
    }
    const whyTs = [], spokeTs = [], lanes = [], ticks = [], none = [];
    tests.forEach((t) => {
      if (t.state === 'notJudged') return none.push(t);
      const used = roomOf(t);
      if (t.id === whyCheck) return whyTs.push(t);
      if (spoke(t)) return spokeTs.push({ t, used });
      if (known(used)) return lanes.push({ t, used });
      ticks.push(t);
    });
    lanes.sort((a, b) => b.used - a.used);
    spokeTs.sort((a, b) => rank(a.t) - rank(b.t));
    // what spoke above the scale's head (the test Why draws first, as its compact row), the lanes under it
    const spokes = [], laneEls = [];
    let chars = 0;
    whyTs.forEach((t) => {
      const g = foundOf(t).find((x) => known(x.share) && x.usual);
      const f = known(roomOf(t)) ? figOf(t) : null;
      const btn = B.whyRow(t, g ? pts(g) : f ? f.v : '', g ? g.label || g.value : f ? f.ref : '');
      B.wire(btn, 'why:' + t.id, () => detailOf(t));
      spokes.push(btn);
    });
    spokeTs.concat(lanes).forEach((x) => {
      const t = x.t;
      let btn;
      if (known(x.used)) { const f = figOf(t); btn = B.laneRow(t, x.used, f); chars = Math.max(chars, B.refChars(f)); laneEls.push(btn); }
      else {
        const g = foundOf(t).find((y) => known(y.share) && y.usual);
        btn = B.checkBtn('spoke.' + X + '-spoke-bare', t, { 'aria-label': t.short + ', ' + (t.word || t.state) },
          [B.nameOf(t, true), B.numOf(g ? pts(g) : String(foundOf(t).length || 1), g ? g.label || g.value : 'found')]);
        spokes.push(btn);
      }
      B.wire(btn, 'lane:' + t.id, () => detailOf(t));
    });
    const modes = new Set(spokeTs.filter((x) => known(x.used)).concat(lanes).map((x) => x.t.mode));
    const checksSec = B.checksSection('Its checks', spokes, laneEls, chars, modes, B.groups(ticks, none, detailOf));

    // its state, and its facts: its rows against their usual (the record's own figure for it), its contract
    const rowsN = lead && lead.about && lead.about.id === node.id && lead.numbers ? lead.numbers : null;
    const usualRows = rowsN && Array.isArray(rowsN.usual) && rowsN.usual[1] > 1 ? rowsN.usual : null;
    const nRows = known(node.rows) ? node.rows : null;
    const noun = (node.noun && node.noun.many) || 'rows';
    const chip = (label, v, tip, icon) => { const c = h('span.' + X + '-chip.' + X + '-fixed', { role: 'img', 'aria-label': label + ' ' + v + (tip ? ', ' + tip : '') }, icon ? Kit.icon(icon, { size: 12 }) : null, h('span.' + X + '-flab', null, label), h('b', null, v)); if (tip) Kit.tip(c, tip); return c; };
    const k = out && out.contract;
    const own = out ? (out.own || out.state) : step.state;
    const stateChip = Kit.state(own === 'published' ? 'passed' : own === 'fine' ? 'passed' : own, { thing: true, wash: false, size: 'sm', now });
    const facts = h('div.' + X + '-facts', { role: 'group', 'aria-label': 'It as a whole' }, stateChip,
      known(nRows) ? chip(upper(noun), fmt.n(nRows), usualRows ? 'usual ' + fmt.range(Math.round(usualRows[0]), Math.round(usualRows[1])) : null) : null,
      k ? chip('Contract', 'v' + k.version, k.sla && k.sla.availableBy ? 'ready by ' + k.sla.availableBy : null, 'badge-check') : null);

    // built from: its files that day, each in its state, what it reads, itself, who reads it
    const tickOf = (id) => ((day && day.ticks) || []).find((t) => t.id === id) || null;
    const files = ((out && out.files) || []).map((f) => {
      const t = tickOf(f.id);
      let st = t ? t.state : null;
      if (!st) { let ff = null; try { ff = State.file(f.id, date); } catch (e) { ff = null; } st = ff ? ff.state : 'fine'; }
      return { id: f.id, name: f.short || f.name, state: st || 'fine' };
    });
    if (!files.length && step) {
      let line = null; try { line = State.lineage(step.id, step.level); } catch (e) { line = null; }
      ((line && line.files) || []).forEach((id) => { const t = tickOf(id); let ff = null; try { ff = State.file(id, date); } catch (e) { ff = null; } if (ff) files.push({ id, name: ff.short || ff.name, state: (t && t.state) || ff.state || 'fine' }); });
    }
    // as usual that day (a fixed file, one that does not come daily, is drawn with its lock and counted as usual)
    const OK = { fine: 1, passed: 1, published: 1, fixed: 1, '': 1 };
    const subjectOf = (id) => (typeof o.subjectOf === 'function' ? o.subjectOf(id, date) : null);
    const fileTile = (f) => {
      const off = !OK[f.state];
      const b = h('button.' + X + '-ftile', { type: 'button', 'data-act': 'link', 'data-kind': 'file', 'data-id': f.id, 'data-state': f.state, 'data-off': off ? '' : null, 'aria-label': f.name + (off ? ', ' + f.state : ', as usual') + '. Open it' },
        off ? Kit.state(f.state, { thing: true, bare: true, wash: false, size: 'sm' }) : Kit.icon(f.state === 'fixed' ? 'lock' : 'check', { size: 12 }));
      Kit.tip(b, f.name);
      b.addEventListener('click', () => walk({ kind: 'file', id: f.id, date }));
      return b;
    };
    const offFiles = files.filter((f) => !OK[f.state]);
    const nodeBox = (x, here) => {
      let n = null;
      try { n = State.output(x.id, date) || State.step(x.id, date); } catch (e) { n = null; }
      const st = here ? own : n ? (n.own && n.own !== 'fine' ? n.own : n.state) : 'fine';
      const off = !OK[st] && st !== 'published';
      const subj = here ? null : subjectOf(x.id);
      const kids = [off ? Kit.state(st === 'waiting' ? 'waiting' : st, { thing: true, bare: true, wash: false, size: 'sm', now: here && now }) : Kit.icon(here ? (out ? 's-output' : 's-step') : 'check', { size: 12 }),
        h('span', null, String(x.name).split(/\s+/).slice(0, 3).join(' '))];
      if (here) return h('div.' + X + '-node.' + X + '-here', { 'data-state': st, 'aria-current': 'true' }, kids);
      const b = h('button.' + X + '-node', { type: 'button', 'data-act': 'link', 'data-kind': subj ? subj.kind : 'step', 'data-id': x.id, 'data-state': st }, kids);
      b.addEventListener('click', () => { if (subj) walk(subj); });
      return b;
    };
    const reads = ((out && out.reads) || (step && step.reads) || []).map((r) => ({ id: r.id, name: r.short || r.name }));
    let readers = [];
    try {
      const line = State.lineage(node.id, node.level);
      readers = ((line && line.down) || []).concat((line && line.outputs) || []).filter((id, i, a) => a.indexOf(id) === i && String(id).indexOf('flow:') !== 0 && id !== node.id)
        .map((id) => { let n = null; try { n = State.output(id, date) || State.step(id, date); } catch (e) { n = null; } return n ? { id, name: n.short || n.name || n.title } : null; }).filter(Boolean);
    } catch (e) { readers = []; }
    const col = (label, n, kids, area) => h('div.' + X + '-fcol', { style: { gridArea: area } }, h('span.' + X + '-flab', null, label, known(n) ? h('b', null, ' ' + fmt.n(n)) : null), kids);
    const arrow = (area) => h('span.' + X + '-farrow', { 'aria-hidden': 'true', 'data-to': area, style: { gridArea: area } }, Kit.icon('arrow-right', { size: 14 }));
    const flow = h('div.' + X + '-flow', { role: 'group', 'aria-label': 'Built from ' + fmt.plural(files.length, 'file') + (offFiles.length ? ', ' + fmt.n(offFiles.length) + ' off' : ', every one as usual') + '; reads ' + reads.map((r) => r.name).join(', ') + (readers.length ? '; read by ' + readers.map((r) => r.name).join(', ') : '; nothing reads it') },
      files.length ? col('Files', files.length, h('div.' + X + '-ftiles', null, offFiles.concat(files.filter((f) => OK[f.state])).map(fileTile)), 'files') : null,
      files.length ? arrow(reads.length ? 'toreads' : 'toself') : null,
      reads.length ? col('Reads', reads.length, h('div.' + X + '-nodes', null, reads.map((r) => nodeBox(r, false))), 'reads') : null,
      reads.length ? arrow('toself') : null,
      col(out ? 'Table' : 'Step', null, h('div.' + X + '-nodes', null, nodeBox({ id: node.id, name: node.short || node.name || node.title }, true)), 'self'),
      arrow('toreaders'),
      col('Read by', readers.length || 0, h('div.' + X + '-nodes', null, readers.length ? [readers.slice(0, 5).map((r) => nodeBox(r, false)), readers.length > 5 ? h('span.' + X + '-more', null, '+' + fmt.n(readers.length - 5)) : null] : h('span.' + X + '-nonode', { 'aria-label': 'nothing' }, '—')), 'readers'));
    const fromSec = h('section.' + X + '-sec.' + X + '-from', { 'data-sec': 'from', 'aria-label': 'Built from' },
      h('div.' + X + '-eyebrow', null, 'Built from', offFiles.length ? h('span.' + X + '-more', null, fmt.n(offFiles.length) + ' off') : null), flow);

    // its month as bars of room used (a day with no figure is a stub; a day it spoke stands past the line)
    const strip = node.strip || (out && out.strip) || null;
    const histSec = strip && strip.length ? B.month({ strip: strip.map((s) => Object.assign({}, s, s.state === 'waiting' ? { tone: 'bad' } : null)), d: date, label: fmt.monthName(date),
      openDay: null,
      usedOf: (s) => {
        let l = null;
        try { l = State.learned(node.id, s.d) || []; } catch (e) { l = []; }
        const best = l.map((t) => ({ used: roomOf(t), short: State.checkShort(t.id) })).filter((x) => known(x.used)).sort((a, b) => b.used - a.used)[0];
        return best || null;
      } }) : null;
    if (histSec) histSec.querySelectorAll('[data-act="ev-day"]').forEach((b) => { b.setAttribute('data-act', 'ev-day-of'); b.addEventListener('click', () => { const d2 = b.getAttribute('data-d'); if (d2 !== date && App.go) App.go('overview', { day: d2, open: 'day' }); }); });

    const ab = B.about(() => (typeof o.details === 'function' && out ? [].concat(o.details(out, day) || []) : []), 'subject-about');
    if (!(typeof o.details === 'function' && out)) ab.btn.hidden = true;
    facts.appendChild(h('span.' + X + '-headend', null, ab.btn));
    const all = h('div.' + X, { 'data-now': now ? 'true' : null, 'data-kind': subject.kind }, facts, checksSec, fromSec, histSec, ab.sec);
    fitColumns(histSec || checksSec, [], 0, all);
    return B.finish(all);
  };
})(window);
