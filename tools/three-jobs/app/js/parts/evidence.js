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
 *   CHECKS    one scale, named once: "room used", the usual at the left, one line where a check speaks, solid and named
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
 *   COLUMNS   the file's coded columns that Why does not draw, one line each: today's shares as one stacked bar on a
 *             true 0 to 100% scale with the usual's shares a thinner bar under it in the same order, every segment named
 *             (its label, its first letters where narrow, a key under the bar for the smallest), a bad value hatched, a
 *             written band's limit a tick, and the checks that judge the column pinned to its line. An empty file's
 *             line draws the usual at full strength and today's as a thin outline, "0 rows".
 *   ROWS      only where the data carries rows for the day: the first rows in the file's own column order, a glyph for
 *             what each column is in its head, the cells of the finding marked (td[data-mark=bad]): a value that rose
 *             past its usual, the two cells of a pair found; never a value that fell. Two rows at the least, three at
 *             1920x1080, more where the column has room (whole rows only).
 *   MONTH     this file's month as bars of room used: a bar a day as high as the room its closest check used, the
 *             line across and named, a day that spoke past the line in its state's colour under its glyph (whatever
 *             check has a figure), days to come hollow, the day on show ringed; one tab stop, the arrow keys between the
 *             days, Enter or a press opens that day with this file. At most 180 px tall; its scale tops at the larger of
 *             1.25 times the line and the tallest bar (a bar further than 1.6 is cut at the top with a break).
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
  /** A value's label in its first letters, for a segment too narrow for the whole: "Not assessed" NA, "Medium" Med. */
  const lettersOf = (s) => { const w = String(s || '').trim().split(/\s+/).filter(Boolean); return w.length > 1 ? w.map((x) => x.charAt(0).toUpperCase()).join('').slice(0, 3) : w[0] && w[0].length <= 5 ? w[0] : String(s || '').slice(0, 3); };
  // a segment names itself where it is wide enough; the width it needs, in steps the style sheet knows (evidence.css)
  const FW = [40, 56, 72, 88, 104, 120, 136, 152, 168, 184, 200, 232, 264];
  const SW = [28, 36, 44, 52, 60, 68];
  const stepUp = (list, px) => list.find((x) => x >= px) || list[list.length - 1];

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
      open = null;
      opened[env.key] = null;
      if (focus) was.btn.focus({ preventScroll: true });
      return true;
    }
    let seq = 0;
    function wire(btn, cid, make, anchorOf) {
      btn.setAttribute('aria-expanded', 'false');
      const show = () => {
        close(false);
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
    const nameOf = (t, glyph) => h('span.' + X + '-name', null,
      h('span.' + X + '-nmline', null, glyph ? h('span.' + X + '-g', null, Kit.icon(env.glyph(t), { size: 14 })) : null, h('span.' + X + '-nm', null, t.short)));
    const numOf = (v, ref) => h('span.' + X + '-num', null, h('b', null, v), ref ? h('span.' + X + '-ref', null, ref) : null);

    /** The check Why draws beside the column: one compact row, its glyph, its name, an arrow toward Why, its number. */
    function whyRow(t, v, ref) {
      return checkBtn('whyrow', t, { 'aria-label': t.short + ': ' + v + (ref ? ' ' + ref : '') + ', ' + (t.word || t.state) + '. Drawn in Why' },
        [nameOf(t, true), h('span.' + X + '-towhy', { 'aria-hidden': 'true' }, Kit.icon('arrow-left', { size: 12 }), h('span', null, 'Why')),
          h('span.' + X + '-num.' + X + '-num1', null, h('b', null, v), ref ? h('span.' + X + '-ref', null, ref) : null)]);
    }
    /** A measured check on the shared scale: the room it used from the usual to its mark, the line, a break past it. */
    function laneTrack(t, used, big) {
      const pos = at(used), far = used > 1.5, sp = spoke(t);
      return h('span.' + X + '-track' + (big ? '.' + X + '-bigtrack' : ''), { 'aria-hidden': 'true' },
        h('i.' + X + '-fill', { style: { width: Math.min(pos, PAST) + '%' } }),
        far ? h('i.' + X + '-fill.' + X + '-fill-far', { style: { left: FAR0 + '%', width: Math.max(0, pos - FAR0) + '%' } }) : null,
        far ? h('i.' + X + '-brk', { style: { left: BREAK + '%' } }) : null,
        h('i.' + X + '-line', { 'data-mode': t.mode, style: { left: LINE + '%' } }),
        h('i.' + X + '-mk', { style: { left: pos + '%' }, 'data-spoke': sp ? 'true' : null }, sp ? Kit.icon(env.glyph(t), { size: 12 }) : null));
    }
    /** A lane: the check's name (and a band's subject under it), its track, the room used and the raw value under it. */
    function laneRow(t, used, f) {
      return checkBtn('lane' + (f.sub ? '.' + X + '-lane-sub' : ''), t, { 'aria-label': t.short + (f.sub ? ' ' + f.sub : '') + ': ' + roomPct(used) + ' of its room, ' + f.v + (f.ref ? ', ' + f.ref : '') + ', ' + (t.word || t.state) },
        [nameOf(t, spoke(t)), h('span.' + X + '-trackbox', null, laneTrack(t, used, false)), f.sub ? h('span.' + X + '-subj', null, f.sub) : null,
          h('span.' + X + '-num', null, h('b', null, roomPct(used)), h('span.' + X + '-ref', null, h('span', null, f.v), f.ref ? [' · ', h('span', null, f.ref)] : null))]);
    }
    /** The open box's larger lane, with both ends of its scale in the check's unit. */
    function bigLane(t, used, ends) {
      return h('div.' + X + '-biglane', { 'data-tone': env.tone(t) }, laneTrack(t, used, true),
        h('div.' + X + '-ends', { 'aria-hidden': 'true' }, h('span', { style: { left: '0' } }, ends[0]), h('span', { style: { left: LINE + '%' } }, ends[1]),
          known(ends[2]) ? h('span.' + X + '-endr', null, ends[2]) : null));
    }
    /** The scale's head: what the lanes measure, where the usual is, and what crossing the line does. */
    function scaleHead(modes) {
      const legend = ['hold', 'warn'].filter((mo) => modes.has(mo)).map((mo) => h('span.' + X + '-key', { 'data-mode': mo }, h('i'), mo === 'hold' ? 'holds' : 'warns'));
      if (!legend.length) return null;
      return h('div.' + X + '-scale', { 'aria-hidden': 'true' },
        h('span.' + X + '-eyebrow', null, 'Room used'), h('span.' + X + '-axis', null, h('span.' + X + '-usual', null, 'usual'), h('span.' + X + '-keys', { style: { '--at': LINE + '%' } }, legend)), h('span'));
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
      // the scale tops at the larger of 1.25 times the line and the tallest bar; a bar past 1.6 is cut with a break
      const tallest = days.reduce((m, x) => Math.max(m, x.top && known(x.top.used) && x.top.used <= 1.6 ? x.top.used : x.spoke ? 1.15 : 0), 0);
      const TOP = Math.max(1.25, tallest);
      const dayEls = days.map((x) => {
        const { s, tone, top } = x;
        let used = top && known(top.used) ? top.used : null;
        // a day that spoke stands past the line though no figure it has says so (a check with no figure spoke)
        const lifted = x.spoke && !(used > 1);
        if (x.spoke) used = Math.max(used || 0, 1.15);
        const far = used !== null && used > TOP;
        const hgt = used === null ? 0 : Math.max(2.5, Math.min(used, TOP) / TOP * 100);
        const g = glyph[s.state];
        // a Monday's numeral, and the first's, unless it stands beside the day on show (whose numeral it would touch)
        const near = Math.abs(Date.parse(s.d) - Date.parse(o.d)) === 864e5;
        const mon = !near && (new Date(s.d + 'T12:00:00Z').getUTCDay() === 1 || s.dom === 1);
        const said = fmt.day(s.d) + (s.word ? ', ' + s.word : '') + (top && known(top.used) ? ', ' + (top.short || 'closest check') + ' used ' + Math.round(top.used * 100) + '% of its room' : '');
        const b = h('button.' + X + '-day', { type: 'button', 'data-act': 'ev-day', 'data-d': s.d, 'data-tone': tone, 'data-here': s.d === o.d ? 'true' : null, 'data-mon': mon ? 'true' : null,
          'data-spoke': x.spoke ? 'true' : null, 'data-lifted': lifted ? 'true' : null,
          tabindex: s.d === o.d ? '0' : '-1', disabled: s.state === 'toCome' ? true : null, 'aria-current': s.d === o.d ? 'date' : null, 'aria-label': said },
          h('span.' + X + '-plot', null,
            s.state === 'toCome' ? h('i.' + X + '-come') : used === null ? h('i.' + X + '-nofig')
              : [h('i.' + X + '-mbar', { 'data-far': far ? 'true' : null, style: { height: hgt + '%' } }), far ? h('i.' + X + '-mcut') : null],
            g ? h('span.' + X + '-mg', { style: { bottom: 'calc(' + Math.max(hgt, 0) + '% + 3px)' } }, Kit.icon(g, { size: 12 })) : null),
          h('span.' + X + '-dom', null, String(s.dom)));
        Kit.tip(b, said);
        b.addEventListener('click', () => { if (s.d !== o.d && typeof o.openDay === 'function') o.openDay(s.d); });
        return b;
      });
      const strip = h('div.' + X + '-strip', { role: 'group', 'data-rove': '', 'aria-label': o.label + ': room used each day', style: { '--n': String(o.strip.length), '--line-f': String(1 / TOP) } },
        h('i.' + X + '-mline', { 'aria-hidden': 'true' }, h('span', null, 'speaks')), dayEls);
      rove(strip, dayEls.filter((b) => !b.disabled));
      return h('section.' + X + '-sec.' + X + '-month', { 'data-sec': 'history', 'aria-label': 'Its month' },
        h('div.' + X + '-eyebrow', null, 'Room used', h('span.' + X + '-more', null, o.label)), strip);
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
        if (el.classList.contains(X + '-whyrow')) cap += 36;
        else if (el.classList.contains(X + '-scale')) cap += 32;
        else if (el.classList.contains(X + '-groups')) cap += 48 + 40 * Math.max(0, el.children.length - 1);
        else if (el.classList.contains(X + '-lanes')) [...el.children].forEach((b) => { cap += b.classList.contains(X + '-spoke-bare') ? 44 : b.classList.contains(X + '-spoke') ? (tall ? 210 : 150) : (tall ? 76 : 60); });
      });
      sec.style.setProperty('--cap', cap + 'px');
      return sec;
    }
    return { capped, wire, close, checkBtn, nameOf, numOf, whyRow, laneTrack, laneRow, bigLane, scaleHead, groups, month, finish, rove, big, about };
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
    /** Pairs: the rows its columns predicted against the rows that had the pair today; the pair named in the row. */
    function pairPic(t, big) {
      const g = foundOf(t).find((x) => x.kind === 'pair' && known(x.rows));
      if (!g) return null;
      const max = Math.max(1, g.rows, g.predicted || 0);
      const bar = (label, n, cls) => h('div.' + X + '-bar', null,
        h('span.' + X + '-blab', null, label),
        h('span.' + X + '-btrack', null, n ? h('i.' + X + '-bfill.' + cls, { style: { width: pc(n / max) } }) : h('i.' + X + '-bzero')),
        h('b.' + X + '-bnum', null, fmt.n(Math.round(n || 0))));
      return h('div.' + X + '-bars' + (big ? '.' + X + '-big' : ''), { 'data-tone': toneOf(t), 'aria-hidden': 'true' },
        bar('expected', g.predicted || 0, X + '-soft'), bar('today', g.rows, X + '-solid'));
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
        lines.length ? h('ul.' + X + '-lines', null, lines.slice(0, 2).map(([k, s]) => h('li', { 'data-k': k }, s))) : null);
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
    spokeTs.sort((a, b) => (a.t.id === whyCheck ? -1 : b.t.id === whyCheck ? 1 : 0) || rank(a.t) - rank(b.t) || (b.r ? b.r.used : -1) - (a.r ? a.r.used : -1));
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
    const rows = [];
    spokeTs.forEach((x) => {
      const t = x.t, r = x.r, cid = 'spoke:' + t.id;
      let btn;
      if (t.id === whyCheck) {
        let v = '', ref = '';
        if (t.id === 'shares') { const g = foundOf(t).find((y) => known(y.share) && y.usual); v = g ? pts(g) : ''; ref = g ? g.label || g.value : ''; }
        else if (t.id === 'pairs') { const g = foundOf(t).find((y) => known(y.rows)); v = g ? fmt.n(g.rows) : ''; ref = g ? pairName(g) : ''; }
        else if (t.id === 'scope' && file.scope) { v = fmt.n(file.scope.missing); ref = 'missing'; }
        else if (t.id === 'amount') { v = fmt.n(file.rows); ref = noun; }
        else if (r) { const f = figOf(r); v = f.v; ref = f.ref; }
        btn = B.whyRow(t, v, ref);
      } else if (t.id === 'amount' || t.id === 'scope' || t.id === 'pairs' || t.id === 'shares') {
        // a check with its own honest picture
        const pic = t.id === 'amount' ? rowsPic(t, false) : t.id === 'scope' ? scopePic(t, false) : t.id === 'pairs' ? pairPic(t, false) : sharesPic(t, false);
        let v = '', ref = '';
        if (t.id === 'amount') { v = fmt.n(file.rows); ref = noun; }
        else if (t.id === 'scope' && file.scope) { v = fmt.n(file.scope.missing); ref = 'missing'; }
        else if (t.id === 'pairs') { const g = foundOf(t).find((y) => known(y.rows)); v = g ? fmt.n(g.rows) : ''; ref = g ? pairName(g) : noun; }
        else { v = String(foundOf(t).filter((g) => g.kind === 'share').length); ref = 'moved'; }
        btn = B.checkBtn('spoke' + (t.id === 'pairs' ? '.' + X + '-spoke-in' : ''), t, { 'aria-label': t.short + ': ' + v + ' ' + ref + ', ' + (t.word || t.state) },
          [h('span.' + X + '-shead', null, B.nameOf(t, true), B.numOf(v, ref)), pic]);
      } else if (r) {
        btn = B.laneRow(t, r.used, figOf(r));
      } else {
        // spoke, and the record has no figure: its glyph and its count
        const ev = checkOf(t.id).evidence || [];
        const g = foundOf(t)[0];
        const v = g && known(g.rows) ? fmt.n(g.rows) : String(ev.length || 1), ref = g && known(g.rows) ? noun : ev.length === 1 ? 'finding' : 'found';
        btn = B.checkBtn('spoke.' + X + '-spoke-bare', t, { 'aria-label': t.short + ': ' + v + ' ' + ref + ', ' + (t.word || t.state) },
          [h('span.' + X + '-shead', null, B.nameOf(t, true), B.numOf(v, ref))]);
      }
      B.wire(btn, cid, () => detailOf(t, r));
      rows.push(btn);
    });
    lanes.forEach((x) => {
      const btn = B.laneRow(x.t, x.r.used, figOf(x.r));
      B.wire(btn, laneKey(x), () => detailOf(x.t, x.r));
      rows.push(btn);
    });
    // every check of State.tests once as its own button: a check measured twice keeps data-check on its first lane alone
    const seen = new Set();
    rows.forEach((b) => { const c = b.getAttribute('data-check'); if (seen.has(c)) { b.setAttribute('data-act', 'check-also'); } seen.add(c); });

    const modes = new Set(spokeTs.filter((x) => x.r && x.t.id !== whyCheck).concat(lanes).map((x) => x.t.mode));
    const scaleHead = B.scaleHead(modes);
    const groupsEl = B.groups(ticks, none, detailOf);
    const checksSec = B.capped(h('section.' + X + '-sec.' + X + '-checks', { 'data-sec': 'checks', 'aria-label': 'Checks' },
      rows.length && rows[0].classList.contains(X + '-whyrow') ? rows.shift() : null,
      scaleHead, rows.length ? h('div.' + X + '-lanes', null, rows) : null, groupsEl));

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
    // the checks that judge a column, pinned to its line: a band by its value, a share that moved, a pair found
    const pinsOf = {};
    const pin = (col, t, v, lab) => { (pinsOf[col] = pinsOf[col] || []).push({ t, v, lab }); };
    const valuesT = tests.find((x) => x.id === 'values');
    room.forEach((r) => { if (r.check === 'values' && r.numbers && r.numbers.column && valuesT) pin(r.numbers.column, valuesT, fmt.pct(r.numbers.share), r.numbers.label); });
    tests.forEach((t) => {
      if (t.id === 'shares' && spoke(t)) { const g = foundOf(t).find((y) => y.column && known(y.share)); if (g) pin(g.column, t, pts(g), g.label || g.value); }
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
      const empty = !(todaySum > 0);
      // the bar that is named: today's shares, or the usual's where the file is empty
      const shareOf = (v) => (empty ? mid(v) / usualSum : (v.share || 0) / todaySum);
      const saidOf = (v) => (empty ? fmt.pct(mid(v) / usualSum) : (v.shareSaid || fmt.pct(v.share)));
      const small = [];
      let x0 = 0;
      const segs = vals.map((v, i) => {
        const w = shareOf(v);
        if (!(w > 0)) return null;
        const said = saidOf(v);
        const full = v.label + ' ' + said, short = lettersOf(v.label) + ' ' + said;
        // a value under a tenth has no room in the bar at a phone's width: it is named in the key under the bar
        const inKey = w < 0.1;
        if (inKey) small.push({ v, said, i });
        const seg = h('div.' + X + '-seg.' + X + '-s' + Math.min(i, 4), { 'data-bad': bad.has(v.value) ? 'true' : null, 'data-off': !empty && v.off ? tone : null, 'data-fw': stepUp(FW, full.length * 7 + 12), 'data-sw': stepUp(SW, short.length * 7 + 10),
          style: { left: pc(x0), width: pc(w) }, title: v.label + ': ' + said + (v.usualSaid ? ' · usual ' + v.usualSaid : '') },
          inKey ? null : [h('span.' + X + '-segfull', null, v.label + ' ', h('b', null, said)), h('span.' + X + '-segshort', null, lettersOf(v.label) + ' ', h('b', null, said)), h('span.' + X + '-segtiny', null, lettersOf(v.label))]);
        v._at = x0; x0 += w;
        return seg;
      });
      let u0 = 0;
      const usual = empty ? null : vals.map((v, i) => { const w = mid(v) / usualSum; const seg = w > 0 ? h('i.' + X + '-useg.' + X + '-s' + Math.min(i, 4), { 'data-bad': bad.has(v.value) ? 'true' : null, style: { left: pc(u0), width: pc(w) } }) : null; u0 += w; return seg; });
      // a written band's limit: a tick where that value's share would reach it
      const limits = !empty ? (file.rules || []).filter((r) => r.kind === 'band' && r.column === c.column && r.numbers && r.values).map((r) => {
        const v = vals.find((y) => r.values.indexOf(y.value) >= 0);
        return v && known(v._at) && v._at + r.numbers.high <= 1 ? h('i.' + X + '-limit', { style: { left: pc(v._at + r.numbers.high) }, title: r.says }) : null;
      }) : [];
      const mine = pinsOf[c.column] || [];
      const twice = (p) => mine.filter((q) => q.t.id === p.t.id).length > 1;
      const pins = mine.map((p) => {
        const b = h('button.' + X + '-pin.' + X + '-chip', { type: 'button', 'data-act': 'check-pin', 'data-check': p.t.id, 'data-tone': toneOf(p.t), tabindex: '-1', 'aria-label': p.t.short + (p.lab ? ' ' + p.lab : '') + ' ' + p.v },
          Kit.icon(GLYPH[p.t.state] || 's-normal', { size: 12 }), h('span.' + X + '-flab', null, p.t.short), p.lab && twice(p) ? h('span.' + X + '-plab', null, p.lab) : null, h('b', null, p.v));
        b.addEventListener('click', () => { const main = checksSec.querySelector('[data-act="check"][data-check="' + p.t.id + '"]'); if (main) { main.click(); main.focus({ preventScroll: true }); } });
        return b;
      });
      const score = vals.some((v) => v.off) ? 2 : pins.length ? 1 : 0;
      // under the bar, one row: the smallest values named, then the checks pinned to the column
      const key = small.length || pins.length ? h('div.' + X + '-segkey', null, small.map((s) => h('span.' + X + '-sk', { 'aria-hidden': 'true' }, h('i.' + X + '-s' + Math.min(s.i, 4), { 'data-bad': bad.has(s.v.value) ? 'true' : null }), s.v.label + ' ', h('b', null, s.said))), pins) : null;
      const said = c.title + ': ' + (empty ? '0 ' + noun + '; usually ' : '') + vals.map((v) => v.label + ' ' + saidOf(v)).join(', ');
      const el = h('div.' + X + '-col', { 'data-col': c.column, 'data-empty': empty ? 'true' : null },
        h('span.' + X + '-colname', { title: c.means || c.title }, h('span', null, c.title), empty ? null : h('span.' + X + '-ulab', { 'aria-hidden': 'true' }, 'usual')),
        empty
          ? h('div.' + X + '-stack', null, h('div.' + X + '-today.' + X + '-uslab', { role: 'img', 'aria-label': said }, segs), key, h('div.' + X + '-zero', { 'data-tone': now ? 'bad' : null }, h('span', null, '0 ' + noun)))
          : h('div.' + X + '-stack', null, h('div.' + X + '-today', { role: 'img', 'aria-label': said }, segs, limits), h('div.' + X + '-usualbar', { 'aria-hidden': 'true' }, usual), key),
        null);
      return { el, score };
    }).filter(Boolean).map((x, i) => Object.assign(x, { i })).sort((a, b) => b.score - a.score || a.i - b.i).slice(0, 4);
    const colsSec = cols.length ? h('section.' + X + '-sec.' + X + '-cols', { 'data-sec': 'columns', 'aria-label': 'Columns' },
      // an empty file's line reads the other way up (the usual named, today an outline): its key says so
      cols.some((x) => x.el.hasAttribute('data-empty')) ? h('div.' + X + '-eyebrow', null, 'Values', h('span.' + X + '-keyd', { 'aria-hidden': 'true' }, h('i.' + X + '-kz'), 'today', h('i.' + X + '-kt'), 'usual')) : null,
      cols.map((x, i) => { x.el.setAttribute('data-n', String(i)); return x.el; })) : null;

    // --------------------------------------------------------------------------------- its first rows ----
    let rowsSec = null;
    const sm = file.sample;
    if (sm && sm.rows && sm.rows.length && sm.columns) {
      // the cells of the finding: a value that rose past its usual, and the two cells of a pair found (never a value
      // that fell: it is what is missing, not what is wrong in a row)
      const hot = {};
      const add = (col, v) => { (hot[col] = hot[col] || new Set()).add(String(v)); };
      (file.values || []).forEach((c) => c.values.forEach((v) => { if (v.off && Array.isArray(v.usual) && v.share > v.usual[1]) add(c.column, v.value); }));
      const pairs = [];
      tests.forEach((t) => {
        if (!spoke(t)) return;
        foundOf(t).forEach((f) => {
          if (f.kind !== 'pair' && f.column && known(f.value) && !(known(f.share) && f.usual && f.share < f.usual[0])) add(f.column, f.value);
          if (f.kind === 'pair' && f.columns && f.cells) f.cells.slice(0, 1).forEach((cell) => pairs.push({ cols: f.columns, cell }));
        });
      });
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
    return B.finish(all);
  };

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
    const nothingHere = (t) => t.state === 'notJudged' || (t.state === 'passed' && !!t.why && !t.numbers);
    const tests = learned.filter((t) => t.state !== 'off' && t.mode !== 'off').map((t) => Object.assign({}, t, {
      short: State.checkShort(t.id) || upper(t.plain), mode: t.mode || 'warn',
      state: nothingHere(t) ? 'notJudged' : t.state === 'refused' ? 'held' : t.state, nothing: nothingHere(t) ? (t.nothing || t.why) : null }));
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
    const rows = [];
    whyTs.forEach((t) => {
      const g = foundOf(t).find((x) => known(x.share) && x.usual);
      const f = known(roomOf(t)) ? figOf(t) : null;
      const btn = B.whyRow(t, g ? pts(g) : f ? f.v : '', g ? g.label || g.value : f ? f.ref : '');
      B.wire(btn, 'why:' + t.id, () => detailOf(t));
      rows.push(btn);
    });
    spokeTs.concat(lanes).forEach((x) => {
      const t = x.t;
      let btn;
      if (known(x.used)) btn = B.laneRow(t, x.used, figOf(t));
      else {
        const g = foundOf(t).find((y) => known(y.share) && y.usual);
        btn = B.checkBtn('spoke.' + X + '-spoke-bare', t, { 'aria-label': t.short + ', ' + (t.word || t.state) },
          [h('span.' + X + '-shead', null, B.nameOf(t, true), B.numOf(g ? pts(g) : String(foundOf(t).length || 1), g ? g.label || g.value : 'found'))]);
      }
      B.wire(btn, 'lane:' + t.id, () => detailOf(t));
      rows.push(btn);
    });
    const modes = new Set(spokeTs.filter((x) => known(x.used)).concat(lanes).map((x) => x.t.mode));
    const why1 = rows.length && rows[0].classList.contains(X + '-whyrow') ? rows.shift() : null;
    const checksSec = B.capped(h('section.' + X + '-sec.' + X + '-checks', { 'data-sec': 'checks', 'aria-label': 'Its checks' },
      why1, B.scaleHead(modes), rows.length ? h('div.' + X + '-lanes', null, rows) : null, B.groups(ticks, none, detailOf)));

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
    return B.finish(all);
  };
})(window);
