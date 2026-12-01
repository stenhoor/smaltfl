// kit.js: window.Kit, everything in the kit that behaves (tools/three-jobs/KIT.md is the contract; gallery.html shows
// each part in each state). It builds elements with App.h and the classes of css/kit.css; a part that is only a look
// (a card, a well, a chip) needs no function, just its classes.
//
// How to call it: every function returns an element to put on the page, unless it says otherwise.
//   App.add(host, Kit.button('Decide', { kind: 'primary', keys: 'D', act: 'decide', onClick: decide }));
//   const tabs = Kit.tabs({ tabs: [{ id: 'summary', label: 'Summary' }], value: 'summary', onChange: show });
//   Kit.tip(button, 'Replay the day', { keys: 'R' });        // attaches to an element that exists
//   Kit.menu(button, [{ label: 'Copy link', icon: 'link', onSelect: copy }]);   // opens now, beside the button
// A control with a value keeps it in el.value (read it, or set it: setting never calls onChange).
//
// Hooks for the walkthroughs (BUILD.md section 4.6). The kit writes these itself:
//   [data-act=close]   the X of a sheet and of a panel          [data-act=copy]   a copy button
//   [data-act=retry]   "Try again" of an error state            [data-act=drop]   a dropzone
//   [data-tab=ID]      a tab                                    [data-seg=ID]     an option of a segmented control
//   [data-choice=ID]   a choice row                             [data-item=ID]    a row of an open menu
//   [data-step=ID]     a finished step of a wizard          [data-act=back]   the back line (unless it is given another)
// and passes an `act` option straight through as data-act (buttons, links, chips, rows, fields, switches, a menu's
// items, a fold).
//
// Order: basics · buttons and links · chips and states · surfaces (heads, rows, stats, quotes) · segmented, tabs,
// choices · fields · floating (tooltip, hover card, popover, menu) · sheet and panel · data · feedback · motion ·
// layout.
(function (root) {
  'use strict';

  const App = root.App;
  const doc = root.document;
  const h = App.h;
  const Kit = {};

  // ------------------------------------------------------------------------------------------------ basics ----

  // One lucide drawing icons.js lacks, copied unchanged from lucide-static 1.84.0 (ISC, as icons.js says).
  if (root.ICONS && !root.ICONS['arrow-down-right']) root.ICONS['arrow-down-right'] = '<path d="m7 7 10 10" /> <path d="M17 7v10H7" />';

  let serial = 0;
  const uid = (what) => 'k-' + what + '-' + (++serial);
  const clamp = (x, low, high) => Math.min(high, Math.max(low, x));
  const flag = (el, name, on) => { if (on) el.setAttribute(name, ''); else el.removeAttribute(name); };
  const isEl = (x) => !!x && typeof x === 'object' && typeof x.nodeType === 'number';

  /** Whether the reader asked for less motion. */
  const calm = () => !!root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EASE = 'cubic-bezier(.22, 1, .36, 1)';
  const FALLBACK_MS = [100, 150, 250, 400];
  /** A duration of the tokens, in ms: time(3) is --d-3. */
  function time(step) {
    const said = parseFloat(root.getComputedStyle(doc.documentElement).getPropertyValue('--d-' + step));
    return said > 0 ? said : FALLBACK_MS[step - 1];
  }

  /** An icon as an element: Kit.icon('search'), Kit.icon('s-paused', { size: 14 }). Options are icons.js's. */
  Kit.icon = function (name, opts) {
    const holder = doc.createElement('template');
    holder.innerHTML = root.icon(name, opts);
    return holder.content.firstChild;
  };

  const KEY_ICONS = { Enter: 'corner-down-left', Up: 'arrow-up', Down: 'arrow-down', Left: 'arrow-left', Right: 'arrow-right' };
  const keycap = (key) => h('kbd', null, KEY_ICONS[key] ? [Kit.icon(KEY_ICONS[key], { size: 10 }), h('span.sr', null, key)] : key);
  /** Keys as they are pressed: Kit.keys('D') is one cap, Kit.keys('Ctrl K') two side by side. */
  Kit.keys = function (chord) {
    const caps = String(chord).split(/\s+/).filter(Boolean).map(keycap);
    return caps.length === 1 ? caps[0] : h('span.keys', null, caps);
  };

  /** Give a control a value people can read and set: el.value. Setting it never calls onChange. */
  function valued(el, get, set) {
    Object.defineProperty(el, 'value', { get: get, set: set, configurable: true });
    return el;
  }

  /** Move among a group's items with the arrow keys, Home and End; returns the item to go to, or null. */
  function arrowTarget(e, items, at, sideways) {
    const back = sideways ? 'ArrowLeft' : 'ArrowUp', on = sideways ? 'ArrowRight' : 'ArrowDown';
    const free = items.filter((x) => x.getAttribute('aria-disabled') !== 'true' && !x.disabled);
    const i = free.indexOf(at);
    if (!free.length) return null;
    if (e.key === on || (sideways && e.key === 'ArrowDown')) return free[(i + 1) % free.length];
    if (e.key === back || (sideways && e.key === 'ArrowUp')) return free[(i - 1 + free.length) % free.length];
    if (e.key === 'Home') return free[0];
    if (e.key === 'End') return free[free.length - 1];
    return null;
  }

  // ------------------------------------------------------------------------------------- buttons and links ----

  /**
   * A button: Kit.button('Decide', { kind: 'primary', icon: 'check', keys: 'D', act: 'decide', onClick }).
   * kind 'primary' (one a screen), 'line' (the default) or 'ghost'; sm; iconOnly (the label becomes its name and its
   * tooltip); iconEnd; disabled; pressed (true or false: a button that stays on); autofocus; tip. With wait: true,
   * where onClick returns a promise the button is busy until it settles.
   */
  Kit.button = function (label, o) {
    o = o || {};
    const bare = !!o.iconOnly, size = o.sm ? 14 : 16;
    const el = h('button.btn.btn-' + (o.kind || 'line'), {
      type: o.type || 'button', class: [o.sm && 'btn-sm', bare && 'btn-icon', o.class], 'data-act': o.act,
      'aria-label': bare ? label : o.label, disabled: !!o.disabled, autofocus: o.autofocus ? true : null,
      'aria-pressed': o.pressed === undefined ? null : String(!!o.pressed),
    },
      o.icon ? Kit.icon(o.icon, { size: size }) : null,
      bare ? null : h('span', null, label),
      o.keys && !bare ? Kit.keys(o.keys) : null,
      o.iconEnd ? Kit.icon(o.iconEnd, { size: size }) : null);
    if (o.onClick) {
      el.addEventListener('click', function (e) {
        const went = o.onClick(e);
        if (!o.wait || !went || typeof went.then !== 'function') return;
        const done = () => Kit.busy(el, false);
        Kit.busy(el, true);
        went.then(done, done);
      });
    }
    if (bare || o.tip) Kit.tip(el, o.tip || label, { keys: o.keys });
    return el;
  };

  /** Show a button at work, or at rest again: Kit.busy(button, true). A spinner takes the icon's place; with no icon
   * it covers the label, so the button keeps its width. Only while something real is in progress. */
  Kit.busy = function (button, on) {
    const spinner = button.querySelector(':scope > .k-spin');
    if (!on) {
      if (spinner) spinner.remove();
      button.removeAttribute('aria-busy');
      button.removeAttribute('data-busy');
      return button;
    }
    if (spinner) return button;
    if (!button.querySelector(':scope > .ico:first-child')) button.setAttribute('data-busy', 'cover');
    button.setAttribute('aria-busy', 'true');
    button.insertBefore(Kit.spinner(), button.firstChild);
    return button;
  };

  /** What the primary button will do, said beside it: Kit.will('Recommended:', 'keep Tue 26'). */
  Kit.will = function (text, strong) {
    return h('span.k-will', null, Kit.icon('corner-down-right', { size: 14 }), h('span', null, text, strong ? [' ', h('b', null, strong)] : null));
  };

  /**
   * A link, two to four words: Kit.link('See why', { arrow: true, onClick }). With href it is an <a>, else a button.
   * arrow true or 'right' (it goes on), 'out' (it leaves the view); inline for a link inside a sentence (underlined).
   */
  Kit.link = function (text, o) {
    o = o || {};
    const arrow = o.arrow === 'out' ? 'arrow-up-right' : o.arrow ? 'arrow-right' : null;
    const attrs = { class: [o.inline && 'link-in', o.class], 'data-act': o.act, onclick: o.onClick || null };
    const kids = [o.icon ? Kit.icon(o.icon, { size: 14 }) : null, text, arrow ? Kit.icon(arrow, { size: 14 }) : null];
    return o.href ? h('a.link', Object.assign(attrs, { href: o.href }), kids) : h('button.link', Object.assign(attrs, { type: 'button' }), kids);
  };

  /** The way back: Kit.back('March', { onClick }) draws "‹ March  Esc". keys: false leaves the key out. */
  Kit.back = function (label, o) {
    o = o || {};
    return h('button.k-back', { type: 'button', 'data-act': o.act || 'back', onclick: o.onClick || null },
      Kit.icon('chevron-left', { size: 16 }), h('span', null, label), o.keys === false ? null : Kit.keys(o.keys || 'Esc'));
  };

  /** The two-tone headline: Kit.headline('Today is paused.', 'Access reviews arrived empty.'). */
  Kit.headline = function (answer, cause, o) {
    return h(((o && o.tag) || 'h1') + '.t-headline', null, h('b', null, answer), cause ? [' ', h('span', null, cause)] : null);
  };

  // ------------------------------------------------------------------------------------- chips and states ----

  /** A neutral chip: Kit.chip('Recommended', { kind: 'ink' }). kind 'ink', 'line' or 'mono'; icon; count.
   * With onClick it is a filter that stays pressed (pressed: true or false). */
  Kit.chip = function (text, o) {
    o = o || {};
    const kids = [o.icon ? Kit.icon(o.icon, { size: o.onClick ? 14 : 12 }) : null, o.count !== undefined && o.count !== null ? h('b', null, o.count) : null, text];
    const cls = [o.kind && 'k-chip-' + o.kind, o.class];
    if (!o.onClick) return h('span.k-chip', { class: cls }, kids);
    const el = h('button.k-chip', { type: 'button', class: cls, 'data-act': o.act, 'aria-pressed': String(!!o.pressed) }, kids);
    el.addEventListener('click', function () {
      const now = el.getAttribute('aria-pressed') !== 'true';
      el.setAttribute('aria-pressed', String(now));
      o.onClick(now);
    });
    return el;
  };

  /** A count, as beside a tab's name: Kit.count(17). */
  Kit.count = (n) => h('span.k-count', null, n);

  // One mark for one thing (DIRECTION.md section 5): the glyph, the word it reads, its tone, whether it takes the wash.
  // Tones: bad is rose (only what waits now), warn an amber glyph beside ink words, ink a decision, muted and faint quiet.
  const TO_COME = ['circle', 'To come', 'faint'], NOT_ARRIVED = ['clock', 'Not arrived', 'faint'];
  const DAY_STATES = {
    normal: ['s-normal', 'Normal', 'muted'], unusual: ['s-unusual', 'Unusual', 'warn'],
    waiting: ['s-paused', 'Paused', 'bad', true], paused: ['s-paused', 'Paused', 'bad', true],
    decided: ['s-decided', 'Decided', 'ink'], kept: ['s-notpublished', 'Not published', ''],
    unjudged: ['s-notjudged', 'Not judged', 'muted'], failed: ['alert-circle', 'Failed', 'bad'],
    toCome: TO_COME, notArrived: NOT_ARRIVED,
  };
  const THING_STATES = {
    fine: ['s-normal', 'Normal', 'muted'], unusual: DAY_STATES.unusual,
    held: ['s-paused', 'Held the day', 'bad', true], waiting: ['s-waiting', 'Waits', 'bad'], waits: ['s-waiting', 'Waits', 'bad'],
    kept: DAY_STATES.kept, notJudged: DAY_STATES.unjudged, refused: ['alert-circle', 'Refused', 'bad'],
    published: ['s-normal', 'Published', 'muted'], passed: ['s-normal', 'Passed', 'muted'],
    filled: ['s-filled', 'Filled', 'ink'], waited: ['s-waiting', 'Waited', 'muted'],
    notBuilt: ['minus', 'Not built', 'faint'], noRun: ['minus', 'No run', 'faint'], awaited: ['circle', 'Planned', 'faint'],
    fixed: ['lock', 'Fixed', 'faint'], toCome: TO_COME, notArrived: NOT_ARRIVED,
  };
  const HOW_WORDS = { asis: 'As is', fill: 'Filled', complete: 'Part only', accepted: 'New level', corrected: 'Corrected', restated: 'Restated' };
  const GLYPH_PX = { sm: 12, md: 14, lg: 16 };

  /**
   * A state, as a glyph and its word: Kit.state('waiting') reads "Paused"; Kit.state('decided', { how: 'Filled' }).
   * The key is a day's outcome (normal, unusual, waiting, decided, kept, unjudged, failed, toCome, notArrived) or,
   * with thing: true, a thing's state (fine, unusual, held, waiting, kept, notJudged, refused, published, passed,
   * filled, toCome, notArrived). Options: word (State's own word), how (a decided day's how-word, or its key),
   * size 'sm', 'md' or 'lg', bare (the glyph alone; the word stays for a screen reader and as a tooltip),
   * now: false (history: nothing rose), wash: false (rose words without the filled ground).
   */
  Kit.state = function (key, o) {
    o = o || {};
    const look = (o.thing ? THING_STATES[key] || DAY_STATES[key] : DAY_STATES[key] || THING_STATES[key]) || ['circle', String(key), 'muted'];
    const glyph = (!o.thing && root.icon.state && root.icon.state[key]) || look[0];     // icons.js says which glyph a day's outcome takes
    const size = GLYPH_PX[o.size] ? o.size : 'md';
    const past = o.now === false && look[2] === 'bad';
    const tone = o.tone || (past ? 'ink' : look[2]);
    const wash = (o.wash === undefined ? !!look[3] : !!o.wash) && tone === 'bad';       // the one wash there is: rose, on what waits now
    const word = o.word || look[1];
    const how = o.how ? HOW_WORDS[o.how] || o.how : null;
    const px = wash && !(o.bare && size === 'lg') ? GLYPH_PX[size] - 2 : GLYPH_PX[size];      // as kit.css sizes it
    const el = h('span.k-state', { 'data-state': key, 'data-tone': tone || null, 'data-size': size === 'md' ? null : size, class: o.class },
      Kit.icon(glyph, { size: px }),
      h('span', { class: o.bare ? 'sr' : null }, word),
      how && !o.bare ? h('span.k-state-how', null, how) : null);
    flag(el, 'data-wash', wash);
    flag(el, 'data-bare', !!o.bare);
    if (o.bare) Kit.tip(el, how ? word + ' · ' + how : word);
    return el;
  };
  /** A day of State (month().days, day(), verdict()), as its state: Kit.state.day(day, { size: 'sm' }). */
  Kit.state.day = function (day, o) {
    const key = day.outcome || day.state;
    return Kit.state(key, Object.assign({ word: day.word || undefined, how: key === 'decided' ? day.how || day.mark : null }, o));
  };
  /** A file, flow, step, output or check of State, as its state: Kit.state.thing(file). */
  Kit.state.thing = function (thing, o) {
    return Kit.state(thing.state, Object.assign({ thing: true, word: thing.word || undefined }, o));
  };

  /**
   * What waits: the hourglass and a count; the names open on hover, focus or a tap.
   * Kit.waits(11, ['App scorecard', 'Coverage'], { text: 'of 40 wait' }). Options: text (words after the count),
   * title (the card's head; "11 outputs wait" by default), noun ('output'), quiet (ink: it waited, it no longer does).
   */
  Kit.waits = function (n, names, o) {
    o = o || {};
    names = names || [];
    const title = o.title || App.fmt.plural(n, o.noun || 'output') + (n === 1 ? ' waits' : ' wait');
    const el = h('button.k-waits', { type: 'button', 'aria-label': title + (names.length ? ': show ' + (n === 1 ? 'it' : 'them') : ''), 'data-act': o.act },
      Kit.icon('s-waiting', { size: 14 }), String(n), o.text ? h('span', null, o.text) : null);
    flag(el, 'data-quiet', !!o.quiet);
    if (!names.length) return el;
    const wide = names.length > 7;
    const card = Kit.hovercard(el, () => [
      h('div.k-hc-top', null, h('span', null, title)),
      h('ul.k-waits-names', { 'data-cols': wide ? '2' : null, 'data-quiet': o.quiet ? '' : null }, names.map((name) => h('li', null, h('span', null, name)))),
    ], { placement: 'bottom', width: wide ? 344 : 224, keepOnPress: true });
    el.addEventListener('click', () => card.pin());
    return el;
  };

  /** The Illustration mark, on a part the data cannot support: Kit.illustration(part.why). Why, on hover or focus. */
  Kit.illustration = function (why, o) {
    const el = h('span.k-illus', { tabindex: '0', role: 'note', 'aria-label': 'Illustration' + (why ? ': ' + why : '') },
      Kit.icon('shapes', { size: 12 }), (o && o.word) || 'Illustration');
    if (why) Kit.tip(el, why);
    return el;
  };

  /** A person, as initials in a round: Kit.avatar('Sloane Marsden'). size 'sm' (18 px: one initial is all that fits
   * at 12 px, and the name stands beside it). Nothing known: the person icon. */
  Kit.avatar = function (name, o) {
    const small = !!o && o.size === 'sm';
    const words = String(name || '').trim().split(/\s+/).filter(Boolean);
    const initials = !words.length ? '' : words.length > 1 && !small ? words[0][0] + words[words.length - 1][0] : words[0].slice(0, 1);
    return h('span.k-avatar', { 'data-size': o && o.size, 'aria-hidden': 'true' }, initials ? initials.toUpperCase() : Kit.icon('user', { size: small ? 12 : 14 }));
  };

  /** A type mark: an icon on a small tile, before a name. Kit.tile('s-file'), Kit.tile('upload', { size: 'xl' }). */
  Kit.tile = function (name, o) {
    const px = { lg: 16, xl: 20 }[(o && o.size)] || 14;
    return h('span.k-tile', { 'data-size': o && o.size, 'data-tone': o && o.tone, 'aria-hidden': 'true' }, Kit.icon(name, { size: px }));
  };

  // ---------------------------------------------------------------------------------------------- surfaces ----

  /** A section's head: Kit.head('Needed a decision', { count: 6, sub: 'time held', action: link }). size 'sm' for a
   * small muted label; tag ('h2' by default). */
  Kit.head = function (title, o) {
    o = o || {};
    const side = [].concat(o.action || []).filter(Boolean);
    return h('div.k-head', { 'data-size': o.size },
      h(o.tag || 'h2', null, title),
      o.count !== undefined && o.count !== null ? Kit.count(o.count) : null,
      o.sub ? h('span.k-head-sub', null, o.sub) : null,
      side.length ? h('div.k-head-side', null, side) : null);
  };

  /** Definition rows, the label left and the value right: Kit.defs([['Exported', '05:10 UTC', { mono: true }], …]).
   * A row may also be { label, value, mono }. */
  Kit.defs = function (rows) {
    return h('dl.k-defs', null, rows.filter(Boolean).map(function (row) {
      const r = Array.isArray(row) ? Object.assign({ label: row[0], value: row[1] }, row[2]) : row;
      return h('div', null, h('dt', null, r.label), h('dd', { class: r.mono ? 'mono' : null }, r.value));
    }));
  };

  const CHANGE_ICONS = { up: 'arrow-up-right', down: 'arrow-down-right', flat: 'arrow-right' };
  /**
   * A stat: Kit.stat({ label: 'Posture score', value: '93.6', unit: 'of 100', change: '+0.1', since: 'since Mar 1',
   * spark: element }). size 'sm', 'md' or 'lg' (a 20, 24 or 32 px figure); direction 'up', 'down' or 'flat' is read
   * from the change's sign where it is left out; mark is an element after the label (an Illustration mark).
   */
  Kit.stat = function (o) {
    const text = String(o.change === undefined || o.change === null ? '' : o.change);
    const direction = o.direction || (/^[−-]/.test(text) ? 'down' : /^\+/.test(text) ? 'up' : 'flat');
    return h('div.k-stat', { 'data-size': o.size && o.size !== 'md' ? o.size : null },
      h('div.k-stat-label', null, h('span', null, o.label), o.mark || null),
      h('div.k-stat-fig', null, h('b', null, o.value), o.unit ? h('span', null, o.unit) : null),
      o.spark ? h('div.k-stat-spark', null, o.spark) : null,
      text || o.since ? h('div.k-stat-change', null, text ? [Kit.icon(CHANGE_ICONS[direction], { size: 12 }), h('b', null, text)] : null, o.since ? h('span', null, o.since) : null) : null);
  };

  /** Someone's reason, in their words: Kit.quote(step.why, { who: 'Sloane Marsden', when: 'Mon Mar 11, 08:30' }). */
  Kit.quote = function (text, o) {
    o = o || {};
    return h('figure.k-quote', null,
      h('blockquote', null, text),
      o.who || o.when ? h('figcaption', null, o.who ? [Kit.avatar(o.who, { size: 'sm' }), h('b', null, o.who)] : null, o.when ? h('span', null, o.when) : null) : null);
  };

  /** Facts, an icon and a line each: Kit.facts([{ icon: 'clock', text: 'Exported at 05:10' }, …]). text may be
   * elements; tone 'bad' or 'warn' colours the icon alone. */
  Kit.facts = function (items) {
    return h('ul.k-facts', null, items.filter(Boolean).map((it) => h('li', { 'data-tone': it.tone }, Kit.icon(it.icon || 'circle-dot', { size: 14 }), h('span', null, it.text))));
  };

  /**
   * A row of a list: a mark, a name with perhaps a quieter line under it, something at its end.
   * Kit.row({ icon: 's-file', title: 'Access reviews', sub: 'Arrived empty', end: Kit.state.thing(file), onClick }).
   * With onClick it is a button, with href a link, else a plain row. mark is an element in the icon's place (a tile,
   * a state's glyph); end is elements (a figure, a strip, a state); chevron: true says it goes somewhere;
   * current (the one on show) and selected (the one chosen) tint it; dense for a list of one-line rows.
   * Put rows in h('div.k-list').
   */
  Kit.row = function (o) {
    const tag = o.href ? 'a' : o.onClick ? 'button' : 'div';
    const end = [].concat(o.end === undefined || o.end === null ? [] : o.end, o.chevron ? Kit.icon('chevron-right', { size: 16 }) : []);
    const el = h(tag + '.k-row', {
      href: o.href, type: tag === 'button' ? 'button' : null, 'data-act': o.act, class: o.class, disabled: tag === 'button' ? !!o.disabled : null,
      'aria-disabled': o.disabled && tag !== 'button' ? 'true' : null, 'aria-current': o.current ? 'true' : null, 'aria-selected': o.selected ? 'true' : null,
      onclick: o.onClick || null,
    },
      h('span.k-row-mark', null, o.mark || (o.icon ? Kit.icon(o.icon, { size: 16 }) : null)),
      h('span.k-row-text', null, h('b', null, o.title), o.sub ? h('span', null, o.sub) : null),
      end.length ? h('span.k-row-end', null, end) : null);
    flag(el, 'data-dense', !!o.dense);
    return el;
  };

  /** A line of small facts with a dot between them: Kit.meta(['Evidence feeds', 'arrived 05:25 UTC']). */
  Kit.meta = (parts) => h('p.k-meta', null, parts.filter((x) => x !== null && x !== undefined && x !== false).map((x) => h('span', null, x)));

  /** More, on demand, in place: Kit.fold('9 more outputs', list). A <details>: closed, what it holds is not on the
   * screen (nor in the count of words). open: true starts it open; onToggle(open) hears it. */
  Kit.fold = function (summary, content, o) {
    const el = h('details.k-fold', { open: o && o.open ? true : null, 'data-act': o && o.act },
      h('summary', null, Kit.icon('chevron-right', { size: 14 }), h('span', null, summary)), h('div.k-fold-body', null, content));
    if (o && o.onToggle) el.addEventListener('toggle', () => o.onToggle(el.open));
    return el;
  };

  // ------------------------------------------------------------------------ segmented, tabs, choice rows ----

  /**
   * Two or three ways to see one thing: Kit.segmented({ options: [{ id: 'calendar', label: 'Calendar' }, { id:
   * 'timeline', label: 'Timeline' }], value: 'calendar', onChange, label: 'Month as' }). An option may have an icon (with no
   * label, give it a title). size 'sm'. The thumb slides; the arrow keys move.
   */
  Kit.segmented = function (o) {
    const options = (o.options || []).map((x) => (typeof x === 'string' ? { id: x, label: x } : x));
    let value = o.value === undefined || o.value === null ? (options[0] || {}).id : o.value;
    const buttons = options.map(function (opt) {
      const button = h('button', { type: 'button', role: 'radio', 'data-seg': opt.id, 'aria-label': opt.label ? null : opt.title },
        opt.icon ? Kit.icon(opt.icon, { size: 14 }) : null, opt.label || null);
      if (!opt.label && opt.title) Kit.tip(button, opt.title);
      return button;
    });
    const el = h('div.k-seg', { role: 'radiogroup', 'aria-label': o.label, 'data-size': o.size, style: { '--n': options.length } },
      h('span.k-seg-thumb', { 'aria-hidden': 'true' }), buttons);
    function show() {
      const i = Math.max(0, options.findIndex((x) => x.id === value));
      el.style.setProperty('--i', i);
      buttons.forEach((b, j) => { b.setAttribute('aria-checked', String(j === i)); b.tabIndex = j === i ? 0 : -1; });
    }
    function choose(id, focus) {
      if (id === value) return;
      value = id;
      show();
      const chosen = el.querySelector('[aria-checked="true"]');
      if (focus && chosen) chosen.focus();
      if (o.onChange) o.onChange(value);
    }
    buttons.forEach((b) => b.addEventListener('click', () => choose(b.dataset.seg)));
    el.addEventListener('keydown', function (e) {
      const to = arrowTarget(e, buttons, e.target.closest('button'), true);
      if (!to) return;
      e.preventDefault();
      choose(to.dataset.seg, true);
    });
    show();
    return valued(el, () => value, (v) => { value = v; show(); });
  };

  /**
   * Tabs with counts: Kit.tabs({ tabs: [{ id: 'summary', label: 'Summary' }, { id: 'checks', label: 'Checks',
   * count: 17 }], value: 'summary', onChange, label: 'Access reviews' }). A tab may have an icon, or be disabled.
   * The line under the chosen one slides; the arrow keys move.
   */
  Kit.tabs = function (o) {
    const tabs = (o.tabs || []).map((x) => (typeof x === 'string' ? { id: x, label: x } : x));
    let value = o.value === undefined || o.value === null ? (tabs[0] || {}).id : o.value;
    const group = uid('tabs');             // each tab has an id, so that what it shows can say which tab it belongs to
    const buttons = tabs.map((t, i) => h('button.k-tab', { type: 'button', role: 'tab', id: group + '-' + i, 'data-tab': t.id, disabled: !!t.disabled },
      t.icon ? Kit.icon(t.icon, { size: 14 }) : null, h('span', null, t.label), t.count !== undefined && t.count !== null ? Kit.count(t.count) : null));
    const line = h('span.k-tabs-line', { 'aria-hidden': 'true' });
    const el = h('div.k-tabs', { role: 'tablist', 'aria-label': o.label, 'data-still': '' }, buttons, line);
    const current = () => buttons[Math.max(0, tabs.findIndex((t) => t.id === value))];
    function underline() {
      const tab = current();
      if (!tab || !tab.offsetWidth) return;
      el.style.setProperty('--x', (tab.offsetLeft + 10) + 'px');
      el.style.setProperty('--w', Math.max(0, tab.offsetWidth - 20));
    }
    function show() {
      const tab = current();
      buttons.forEach((b) => { b.setAttribute('aria-selected', String(b === tab)); b.tabIndex = b === tab ? 0 : -1; });
      underline();
    }
    function choose(id, focus) {
      if (id === value) return;
      value = id;
      el.removeAttribute('data-still');
      show();
      const tab = current();
      if (el.scrollWidth > el.clientWidth) el.scrollLeft = clamp(tab.offsetLeft - 24, 0, el.scrollWidth);
      if (focus) tab.focus();
      if (o.onChange) o.onChange(value);
    }
    buttons.forEach((b) => b.addEventListener('click', () => choose(b.dataset.tab)));
    el.addEventListener('keydown', function (e) {
      const to = arrowTarget(e, buttons, e.target.closest('.k-tab'), true);
      if (!to) return;
      e.preventDefault();
      choose(to.dataset.tab, true);
    });
    // The line can only be measured once the tabs are laid out, and again when their size or the font changes.
    if (root.ResizeObserver) new root.ResizeObserver(underline).observe(el);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(underline);
    show();
    return valued(el, () => value, (v) => { value = v; el.setAttribute('data-still', ''); show(); });
  };

  /**
   * Choice rows, a radio group whose rows say what each choice gives:
   * Kit.choices({ options: [{ id: 'keep', title: 'Keep Tue 26', recommended: true, figure: '1,438', unit: 'apps',
   * consequence: 'Readers keep Tue Mar 26.', picture: element }], value: 'keep', onChange, label: 'What readers get' }).
   * The recommended one is drawn first, with a neutral chip. hint is a quiet word after the title; disabled: true
   * (with consequence saying why) for a choice this person may not make. Give each option an id of its own (two fills
   * are 'fill:2024-03-26' and 'fill:2024-03-20'); onChange(id, option) hears the option too.
   */
  Kit.choices = function (o) {
    const options = o.options.filter((x) => x.recommended).concat(o.options.filter((x) => !x.recommended));
    let value = o.value === undefined ? null : o.value;
    let pressed = null;                    // the row someone chose: it is the one shown, even where two options share an id
    const rows = options.map((opt) => h('div.k-choice', { role: 'radio', 'data-choice': opt.id, 'aria-disabled': opt.disabled ? 'true' : null },
      h('span.k-choice-dot', { 'aria-hidden': 'true' }),
      h('span.k-choice-title', null, h('span', null, opt.title),
        opt.recommended ? h('span.k-chip.k-chip-ink', null, 'Recommended') : null,
        opt.hint ? h('span.k-choice-hint', null, opt.hint) : null),
      opt.figure !== undefined && opt.figure !== null && opt.figure !== '' ? h('span.k-choice-fig', null, opt.figure, opt.unit ? h('small', null, opt.unit) : null) : null,
      opt.picture ? h('span.k-choice-pic', null, opt.picture) : null,
      opt.consequence ? h('span.k-choice-said', null, opt.consequence) : null));
    const el = h('div.k-choices', { role: 'radiogroup', 'aria-label': o.label }, rows);
    function show() {
      const chosen = pressed && pressed.dataset.choice === String(value) ? pressed : rows.find((r) => r.dataset.choice === String(value));
      const first = chosen || rows.find((r) => r.getAttribute('aria-disabled') !== 'true');
      rows.forEach((r) => { r.setAttribute('aria-checked', String(r === chosen)); r.tabIndex = r === first ? 0 : -1; });
    }
    function choose(row, focus) {
      if (!row || row.getAttribute('aria-disabled') === 'true') return;
      if (focus) row.focus();
      if (row.getAttribute('aria-checked') === 'true') return;
      const option = options[rows.indexOf(row)];
      pressed = row;
      value = option.id;
      show();
      if (o.onChange) o.onChange(value, option);
    }
    rows.forEach((r) => r.addEventListener('click', () => choose(r)));
    el.addEventListener('keydown', function (e) {
      const row = e.target.closest('.k-choice');
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); choose(row); return; }
      const to = arrowTarget(e, rows, row, false);
      if (!to) return;
      e.preventDefault();
      choose(to, true);
    });
    show();
    return valued(el, () => value, (v) => { value = v; show(); });
  };

  // ------------------------------------------------------------------------------------------------ fields ----

  const controlOf = (el) => (el && el.input) || el;

  /**
   * A field: its label, a control, then a hint or what is wrong.
   * Kit.field({ label: 'Why, for the record', note: 'optional', hint, error, control: Kit.textarea({ … }) }).
   * field.setError('Say why') shows an error in the hint's place; setError(null) takes it away.
   */
  Kit.field = function (o) {
    const input = controlOf(o.control);
    const id = input.id || uid('field');
    const hintId = id + '-hint';
    input.id = id;
    const label = h('label.k-label', { for: id }, o.label, o.note ? h('span', null, o.note) : null);
    const under = h('div', { id: hintId });
    const el = h('div.k-field', null, label, o.control, under);
    el.control = input;
    el.setError = function (error) {
      under.className = error ? 'k-err' : 'k-hint';
      App.put(under, error ? [Kit.icon('alert-circle', { size: 14 }), h('span', null, error)] : o.hint || null);
      under.hidden = !error && !o.hint;
      if (error) { input.setAttribute('aria-invalid', 'true'); under.setAttribute('role', 'alert'); } else { input.removeAttribute('aria-invalid'); under.removeAttribute('role'); }
      if (error || o.hint) input.setAttribute('aria-describedby', hintId); else input.removeAttribute('aria-describedby');
      return el;
    };
    return el.setError(o.error || null);
  };

  function fieldAttrs(o, more) {
    return Object.assign({
      name: o.name, placeholder: o.placeholder, value: o.value === undefined || o.value === null ? '' : o.value, disabled: !!o.disabled,
      'aria-label': o.label, 'aria-invalid': o.invalid ? 'true' : null, autofocus: o.autofocus ? true : null, 'data-act': o.act,
      oninput: o.onInput ? (e) => o.onInput(e.target.value, e) : null, onchange: o.onChange ? (e) => o.onChange(e.target.value, e) : null,
    }, more);
  }

  /** A line of text: Kit.input({ value, placeholder, onInput, onEnter, label }). With icon or keys it comes wrapped;
   * el.input is always the <input> itself. type 'text' by default. */
  Kit.input = function (o) {
    o = o || {};
    const input = h('input.k-input', fieldAttrs(o, { type: o.type || 'text', autocomplete: 'off', spellcheck: 'false' }));
    if (o.onEnter) input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); o.onEnter(input.value, e); } });
    if (!o.icon && !o.keys) { input.input = input; return input; }
    const wrap = h('span.k-input-wrap', null, o.icon ? Kit.icon(o.icon, { size: 16 }) : null, input, o.keys ? Kit.keys(o.keys) : null);
    wrap.input = input;
    return wrap;
  };

  /** A longer text, as "Why, for the record": Kit.textarea({ value, placeholder, rows: 3, onInput }). It grows with
   * what is typed, up to maxRows (8). */
  Kit.textarea = function (o) {
    o = o || {};
    const el = h('textarea.k-textarea', fieldAttrs(o, { rows: o.rows || 3 }));
    const grow = function () {
      if (!el.isConnected) return;
      el.style.height = 'auto';
      const line = parseFloat(root.getComputedStyle(el).lineHeight) || 18;
      if (el.scrollHeight) el.style.height = Math.min(el.scrollHeight, line * (o.maxRows || 8) + 14) + 'px';
    };
    el.addEventListener('input', grow);
    if (o.value) root.requestAnimationFrame(grow);       // a text it starts with is shown whole, once it is on the page
    el.input = el;
    return el;
  };

  /** The system's own select, under the kit's edge: Kit.select({ options: [{ value, label }], value, onChange, label }).
   * el.input is the <select>. */
  Kit.select = function (o) {
    const select = h('select', { 'aria-label': o.label, disabled: !!o.disabled, name: o.name, 'data-act': o.act },
      o.options.map(function (x) {
        const opt = typeof x === 'object' ? x : { value: x, label: x };
        return h('option', { value: opt.value, selected: String(opt.value) === String(o.value), disabled: !!opt.disabled }, opt.label === undefined ? opt.value : opt.label);
      }));
    if (o.onChange) select.addEventListener('change', () => o.onChange(select.value));
    const el = h('span.k-select', null, select, Kit.icon('chevrons-up-down', { size: 14 }));
    el.input = select;
    return valued(el, () => select.value, (v) => { select.value = v; });
  };

  const decimalsOf = (step) => (String(step).split('.')[1] || '').length;

  /**
   * A number with its unit and a slider beside it, for a band's limit:
   * Kit.number({ value: 15, min: 0, max: 30, step: 0.5, unit: '%', onChange, label: 'Hold above',
   * marks: [{ value: 15, label: 'was 15%' }] }). onChange hears every change, while the slider is dragged too.
   */
  Kit.number = function (o) {
    const min = o.min === undefined ? 0 : o.min, max = o.max === undefined ? 100 : o.max, step = o.step || 1;
    const digits = decimalsOf(step);
    const tidy = (v) => +clamp(Math.round((v - min) / step) * step + min, min, max).toFixed(digits);
    const written = (v) => (digits ? v.toFixed(digits).replace(/\.?0+$/, '') : String(v));
    let value = tidy(o.value === undefined ? min : +o.value);
    const box = h('input', { type: 'number', inputmode: 'decimal', min: min, max: max, step: step, value: written(value), 'aria-label': o.label, 'data-act': o.act });
    const slider = h('input.k-slider', { type: 'range', min: min, max: max, step: step, value: value, 'aria-label': o.label ? o.label + ', as a slider' : 'Slider' });
    // A mark stands under the thumb's centre at its value; near either end its words keep inside the track.
    const marks = (o.marks || []).map(function (m) {
      const at = clamp((m.value - min) / (max - min), 0, 1);
      return h('span.k-slider-mark', { style: { '--at': at }, 'data-edge': at < 0.12 ? 'start' : at > 0.88 ? 'end' : null }, m.label ? h('span', null, m.label) : null);
    });
    const el = h('div.k-number', null,
      h('span.k-number-box', { style: { '--ch': written(max).length + (digits ? digits + 1 : 0) } }, box, o.unit ? h('span.k-number-unit', null, o.unit) : null),
      h('span.k-slider-wrap', null, slider, marks));
    flag(el, 'data-marks', marks.some((m) => m.firstChild));
    function show(from) {
      if (from !== box) box.value = written(value);
      if (from !== slider) slider.value = value;
      slider.style.setProperty('--p', ((value - min) / (max - min)) * 100 + '%');
    }
    function take(raw, from) {
      if (raw === '' || isNaN(+raw)) return;
      const next = tidy(+raw);
      const changed = next !== value;
      value = next;
      show(from);
      if (changed && o.onChange) o.onChange(value);
    }
    box.addEventListener('input', () => take(box.value, box));
    box.addEventListener('blur', () => show(null));
    slider.addEventListener('input', () => take(slider.value, slider));
    show(null);
    el.input = box;
    return valued(el, () => value, (v) => { value = tidy(+v); show(null); });
  };

  /** A switch: Kit.switch({ checked, onChange, label, hint }). With a label the whole line is the target; without,
   * give it ariaLabel. el.value is whether it is on. */
  Kit.switch = function (o) {
    o = o || {};
    let on = !!o.checked;
    const button = h('button.k-switch', { type: 'button', role: 'switch', disabled: !!o.disabled, 'aria-label': o.ariaLabel, 'data-act': o.act });
    const show = () => button.setAttribute('aria-checked', String(on));
    button.addEventListener('click', function () { on = !on; show(); if (o.onChange) o.onChange(on); });
    show();
    const el = o.label ? h('label.k-toggle', { 'aria-disabled': o.disabled ? 'true' : null }, button, toggleText(o)) : button;
    el.input = button;
    return valued(el, () => on, (v) => { on = !!v; show(); });
  };

  const toggleText = (o) => h('span.k-toggle-text', null, h('b', null, o.label), o.hint ? h('span', null, o.hint) : null);

  /** A checkbox: Kit.checkbox({ checked, onChange, label, hint, indeterminate }). el.value is whether it is ticked;
   * el.input is the <input>. */
  Kit.checkbox = function (o) {
    o = o || {};
    const input = h('input', { type: 'checkbox', checked: !!o.checked, disabled: !!o.disabled, name: o.name, 'aria-label': o.label ? null : o.ariaLabel, 'data-act': o.act });
    input.indeterminate = !!o.indeterminate;
    if (o.onChange) input.addEventListener('change', () => o.onChange(input.checked));
    const el = h('label.k-toggle.k-check', { 'aria-disabled': o.disabled ? 'true' : null }, input,
      h('span.k-check-box', { 'aria-hidden': 'true' }, Kit.icon('check', { size: 12, stroke: 2 }), Kit.icon('minus', { size: 12, stroke: 2 })),
      o.label ? toggleText(o) : null);
    el.input = input;
    return valued(el, () => input.checked, (v) => { input.checked = !!v; input.indeterminate = false; });
  };

  // ----------------------------------------------------------------------------------------------- floating ----
  //
  // Four things float over the page. A tooltip and a hover card follow the pointer and the focus: one of each at a
  // time, each in an element of its own that is made once. A popover and a menu are opened by a press and stay until
  // dismissed (Esc, a press outside, a choice): they stack, the last on top.

  const rectOf = (anchor) => (typeof anchor.getBoundingClientRect === 'function' ? anchor.getBoundingClientRect()
    : { left: anchor.x, right: anchor.x, top: anchor.y, bottom: anchor.y, width: 0, height: 0 });
  const OPPOSITE = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };

  /** The highest layer an element sits in, so that what floats from it lands above it (a menu inside a sheet). */
  function layerOf(el) {
    let layer = 0;
    for (let a = isEl(el) ? el : null; a && a.nodeType === 1; a = a.parentElement) {
      const z = parseInt(root.getComputedStyle(a).zIndex, 10);
      if (z > layer) layer = z;
    }
    return layer;
  }

  /**
   * Put a floating element beside its anchor: on the side asked for where it fits, else the other; inside the window;
   * its caret pointing at the anchor. placement is a side ('top', 'bottom', 'left', 'right'), perhaps with '-start' or
   * '-end'. The anchor is an element, or a point { x, y }.
   */
  function place(pop, anchor, o) {
    const gap = o.gap === undefined ? 8 : o.gap, edge = 8;
    pop.style.left = '0px';
    pop.style.top = '0px';
    const a = rectOf(anchor);
    const W = doc.documentElement.clientWidth, H = root.innerHeight;
    const w = pop.offsetWidth, tall = pop.offsetHeight;
    const parts = String(o.placement || 'top').split('-');
    let side = parts[0];
    const upright = side === 'top' || side === 'bottom';
    const room = { top: a.top - edge, bottom: H - a.bottom - edge, left: a.left - edge, right: W - a.right - edge };
    const need = (upright ? tall : w) + gap;
    if (room[side] < need && room[OPPOSITE[side]] > room[side]) side = OPPOSITE[side];
    let x, y;
    if (upright) {
      x = parts[1] === 'start' ? a.left : parts[1] === 'end' ? a.right - w : a.left + a.width / 2 - w / 2;
      y = side === 'top' ? a.top - gap - tall : a.bottom + gap;
    } else {
      y = parts[1] === 'start' ? a.top : parts[1] === 'end' ? a.bottom - tall : a.top + a.height / 2 - tall / 2;
      x = side === 'left' ? a.left - gap - w : a.right + gap;
    }
    x = Math.round(clamp(x, edge, Math.max(edge, W - w - edge)));
    y = Math.round(clamp(y, edge, Math.max(edge, H - tall - edge)));
    pop.style.left = x + 'px';
    pop.style.top = y + 'px';
    pop.setAttribute('data-side', side);
    // The caret points at the anchor's middle, but never from inside the surface's rounded corner (14 px, and half a caret).
    pop.style.setProperty('--k-cx', clamp(a.left + a.width / 2 - x, 22, Math.max(22, w - 22)) + 'px');
    pop.style.setProperty('--k-cy', clamp(a.top + a.height / 2 - y, 22, Math.max(22, tall - 22)) + 'px');
    const under = layerOf(anchor);
    const own = parseInt(root.getComputedStyle(doc.documentElement).getPropertyValue('--z-pop'), 10) || 60;
    pop.style.zIndex = under >= own ? String(under + 1) : '';
  }

  const keyboardFocus = (el) => { try { return el.matches(':focus-visible'); } catch (e) { return true; } };

  // Where the pointer last really moved, and when: a pointerover at that very spot some time later was made by the
  // page changing under it, not by the hand.
  const pointer = { x: -1, y: -1, at: 0 };
  doc.addEventListener('pointermove', function (e) {
    if (e.clientX === pointer.x && e.clientY === pointer.y) return;
    pointer.x = e.clientX; pointer.y = e.clientY; pointer.at = Date.now();
  }, true);
  const rested = (e) => e.clientX === pointer.x && e.clientY === pointer.y && Date.now() - pointer.at > 120;

  /**
   * Tell a tooltip or a hover card when the pointer or the keyboard comes to an anchor and leaves it. With `within`
   * (a selector) every matching element inside `host` is an anchor, so one call serves a whole calendar or drawing.
   * Returns the function that stops it.
   */
  function follow(host, within, on) {
    const anchorOf = function (target) {
      if (!within) return host;
      const a = target && target.closest ? target.closest(within) : null;
      return a && host.contains(a) ? a : null;
    };
    const inside = (a, other) => !!other && a.contains(other);
    // An anchor that comes to lie under a resting pointer (a sheet closed over it, the page redrew) waits for the
    // pointer to move: nothing opens by itself.
    let waiting = null;
    const over = (e) => {
      const a = anchorOf(e.target);
      if (!a || e.pointerType === 'touch' || inside(a, e.relatedTarget)) return;
      if (rested(e)) { waiting = a; return; }
      on.enter(a, false);
    };
    const move = (e) => {
      if (!waiting) return;
      const a = anchorOf(e.target);
      if (a !== waiting) { waiting = null; return; }
      if (!rested(e)) { waiting = null; on.enter(a, false); }
    };
    const out = (e) => { const a = anchorOf(e.target); if (a === waiting && a) waiting = null; if (a && !inside(a, e.relatedTarget)) on.leave(a, e.relatedTarget); };
    const focusIn = (e) => { const a = anchorOf(e.target); if (a && keyboardFocus(e.target)) on.enter(a, true); };
    const focusOut = (e) => { const a = anchorOf(e.target); if (a) on.leave(a, e.relatedTarget); };
    const down = (e) => { const a = anchorOf(e.target); if (a) on.press(a); };
    const wired = [['pointerover', over], ['pointermove', move], ['pointerout', out], ['focusin', focusIn], ['focusout', focusOut], ['pointerdown', down]];
    wired.forEach((w) => host.addEventListener(w[0], w[1]));
    return () => wired.forEach((w) => host.removeEventListener(w[0], w[1]));
  }

  // ----- the tooltip -----

  const tip = { el: null, anchor: null, timer: 0, gone: 0 };

  function showTip(anchor, content, o) {
    if (!anchor.isConnected || !content) return;
    if (!tip.el) tip.el = doc.body.appendChild(h('div.k-tip', { role: 'tooltip' }));
    App.put(tip.el, h('span', null, content), o.keys ? Kit.keys(o.keys) : null);
    place(tip.el, anchor, { placement: o.placement || 'top', gap: 6 });
    tip.el.setAttribute('data-open', '');
    tip.anchor = anchor;
  }
  function hideTip() {
    clearTimeout(tip.timer);
    if (!tip.anchor) return;
    tip.el.removeAttribute('data-open');
    tip.anchor = null;
    tip.gone = Date.now();
  }

  /** Give an element a name a screen reader can say, from its tooltip, where it has none. */
  function nameFrom(el, text) {
    const named = el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || (el.textContent || '').trim();
    if (!named) el.setAttribute('aria-label', text);
    else if (named !== text && !el.hasAttribute('aria-description')) el.setAttribute('aria-description', text);
  }

  /**
   * A tooltip, 12 px on an inverse surface: Kit.tip(button, 'Replay the day', { keys: 'R' }). It shows after 400 ms of
   * hover and at once on keyboard focus. text may be a function of the anchor. With within: 'selector' it serves every
   * matching element inside (Kit.tip(strip, (tick) => tick.dataset.name, { within: '[data-name]' })).
   * Options: keys, placement ('top'), delay. Returns the function that takes it away.
   */
  Kit.tip = function (el, text, o) {
    o = o || {};
    if (!o.within && typeof text === 'string') nameFrom(el, text);
    const said = (anchor) => (typeof text === 'function' ? text(anchor) : text);
    return follow(el, o.within, {
      enter: function (anchor, byKey) {
        clearTimeout(tip.timer);
        const show = () => showTip(anchor, said(anchor), o);
        if (byKey || Date.now() - tip.gone < 300) show(); else tip.timer = setTimeout(show, o.delay === undefined ? 400 : o.delay);
      },
      leave: hideTip,
      press: hideTip,
    });
  };

  // ----- the hover card -----

  const card = { el: null, anchor: null, byKey: false, pinned: false, timer: 0, gone: 0 };

  function closeCard() {
    clearTimeout(card.timer);
    if (!card.anchor) return;
    card.el.removeAttribute('data-open');
    if (isEl(card.anchor)) { card.anchor.removeAttribute('aria-describedby'); if (card.pinned) card.anchor.setAttribute('aria-expanded', 'false'); }
    card.anchor = null;
    card.pinned = false;
    card.gone = Date.now();
  }
  const closeCardSoon = () => { clearTimeout(card.timer); card.timer = setTimeout(closeCard, 140); };

  function openCard(anchor, render, o, how) {
    clearTimeout(card.timer);
    if (!anchor.isConnected) return;
    if (card.anchor && card.anchor !== anchor) closeCard();
    if (!card.el) {
      card.el = doc.body.appendChild(h('div', { id: 'k-hovercard', role: 'tooltip' }));
      card.el.addEventListener('pointerenter', () => clearTimeout(card.timer));
      card.el.addEventListener('pointerleave', () => { if (!card.pinned) closeCardSoon(); });
    }
    const el = card.el;
    el.className = 'k-pop k-hc' + (o.class ? ' ' + o.class : '');
    el.style.width = o.width ? Math.min(o.width, doc.documentElement.clientWidth - 16) + 'px' : '';
    flag(el, 'data-caret', o.caret !== false);
    App.put(el);
    const made = render(el, anchor);
    if (made !== undefined && made !== null && made !== el) App.add(el, made);
    if (!el.firstChild) { closeCard(); return; }
    place(el, anchor, { placement: o.placement || 'top', gap: o.gap === undefined ? 10 : o.gap });
    el.setAttribute('data-open', '');
    card.anchor = anchor;
    card.byKey = how === 'key';
    card.pinned = how === 'pin';
    if (how !== 'hover') anchor.setAttribute('aria-describedby', el.id);
    if (card.pinned) anchor.setAttribute('aria-expanded', 'true');
  }

  /**
   * A hover card: a small story about what is pointed at, on the floating surface with a caret.
   * Kit.hovercard(dayCell, (card, anchor) => [picture, sentence, foot], { placement: 'top' }).
   * render fills the card or returns what goes in it (the .k-hc-… parts lay it out); nothing returned and nothing
   * added means no card. It opens after a short rest of the pointer and at once on keyboard focus, stays while the
   * pointer is inside it, flips to stay in the window, and only one is open at a time. With within: 'selector' one call
   * serves every matching element inside. Options: placement ('top'), width (288), delay (250), gap, caret, class.
   * Returns { open(), pin(), close(), off() }: pin opens it until a press elsewhere (a tap), or closes it if pinned.
   */
  Kit.hovercard = function (anchor, render, o) {
    o = o || {};
    const stop = follow(anchor, o.within, {
      enter: function (a, byKey) {
        clearTimeout(card.timer);
        if (card.anchor === a) return;
        const show = () => openCard(a, render, o, byKey ? 'key' : 'hover');
        if (byKey || card.anchor || Date.now() - card.gone < 300) show(); else card.timer = setTimeout(show, o.delay === undefined ? 250 : o.delay);
      },
      leave: function (a, to) {
        if (card.pinned && card.anchor === a) return;
        if (card.el && to && card.el.contains(to)) return;
        if (card.anchor === a) closeCardSoon(); else clearTimeout(card.timer);
      },
      press: function (a) { if (!(card.pinned && card.anchor === a) && !o.keepOnPress) { if (card.anchor === a) closeCard(); else clearTimeout(card.timer); } },
    });
    return {
      open: (a) => openCard(a || anchor, render, o, 'key'),
      pin: function (a) { a = a || anchor; if (card.pinned && card.anchor === a) closeCard(); else openCard(a, render, o, 'pin'); },
      close: closeCard,
      off: stop,
    };
  };

  // ----- popovers and menus -----

  const pops = [];                       // the open ones, the last on top
  const focusable = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  /** If this anchor's popover or menu is open, close it and say so: pressing its button again is how it closes. */
  function closeIfOpen(anchor) {
    const open = pops.find((p) => p.anchor === anchor);
    if (open) open.close('toggle');
    return !!open;
  }

  /** Float an element from an anchor until it is dismissed. Returns { el, anchor, close(why) }. */
  function float(el, anchor, o) {
    const before = doc.activeElement;
    doc.body.appendChild(el);
    const pop = { el: el, anchor: anchor, put: () => place(el, anchor, o) };
    pop.put();
    void el.offsetWidth;                 // it starts from where it stands closed, then arrives
    el.setAttribute('data-open', '');
    if (isEl(anchor)) anchor.setAttribute('aria-expanded', 'true');
    pop.close = function (why) {
      const i = pops.indexOf(pop);
      if (i < 0) return;
      pops.splice(i, 1);
      const held = el.contains(doc.activeElement);
      el.removeAttribute('data-open');
      setTimeout(() => el.remove(), time(2));
      if (isEl(anchor)) anchor.setAttribute('aria-expanded', 'false');
      if (held && before && before.isConnected && typeof before.focus === 'function') before.focus();
      if (o.onClose) o.onClose(why);
    };
    el.addEventListener('focusout', function (e) {       // the focus went elsewhere on the page: it is done
      if (e.relatedTarget && !el.contains(e.relatedTarget) && !pops.slice(pops.indexOf(pop) + 1).some((p) => p.el.contains(e.relatedTarget))) pop.close('blur');
    });
    pops.push(pop);
    return pop;
  }

  /**
   * A popover: the floating surface, opened by a press, with room for controls.
   * button.onclick = () => Kit.popover(button, (el, close) => [field, Kit.button('Apply', { onClick: close })], { title: 'Hold above' }).
   * It opens now; pressing the same anchor again closes it, as do Esc and a press outside; the focus goes in, and
   * back to the anchor after. Options: title, label, placement ('bottom'), width, caret, onClose. Returns { el, close }.
   */
  Kit.popover = function (anchor, render, o) {
    o = o || {};
    if (closeIfOpen(anchor)) return null;
    let pop = null;
    const close = (why) => pop && pop.close(why);
    const el = h('div.k-pop.k-popover', { role: 'dialog', tabindex: '-1', 'aria-label': o.label || o.title, class: o.class, style: o.width ? { width: o.width + 'px' } : null },
      o.title ? h('div.k-popover-title', null, o.title) : null);
    flag(el, 'data-caret', o.caret !== false);
    const made = render(el, close);
    if (made !== undefined && made !== null && made !== el) App.add(el, made);
    pop = float(el, anchor, { placement: o.placement || 'bottom', gap: o.gap === undefined ? 10 : o.gap, onClose: o.onClose });
    (el.querySelector('[autofocus]') || el.querySelector(focusable) || el).focus({ preventScroll: true });
    return pop;
  };

  function menuRow(item, choose) {
    if (item === '-' || item.separator) return h('div.k-menu-sep', { role: 'separator' });
    if (item.head) return h('div.k-menu-head', { role: 'presentation' }, item.head);
    const checks = item.checked !== undefined;
    const row = h('div.k-menu-item', {
      role: checks ? 'menuitemradio' : 'menuitem', tabindex: '-1', 'data-item': item.id, 'data-act': item.act,
      'aria-checked': checks ? String(!!item.checked) : null, 'aria-disabled': item.disabled ? 'true' : null,
    },
      item.icon ? Kit.icon(item.icon, { size: 16 }) : null,
      h('span.k-menu-text', null, h('span', null, item.label), item.sub ? h('small', null, item.sub) : null),
      item.hint ? h('span.k-menu-hint', null, item.hint) : null,
      item.keys ? Kit.keys(item.keys) : null,
      item.checked ? Kit.icon('check', { size: 16, cls: 'k-menu-check' }) : null);
    flag(row, 'data-two', !!item.sub);
    row.addEventListener('click', () => choose(item));
    return row;
  }

  /**
   * A menu, opened now beside its anchor: Kit.menu(button, [{ id: 'link', label: 'Copy link', icon: 'link', keys: 'L',
   * onSelect }, '-', { label: 'Dark', checked: true, onSelect }]). An item: label, icon, sub (a second line), hint,
   * keys, checked (true or false: it is one of a set), disabled, onSelect (return false to keep the menu open);
   * '-' is a separator, { head: 'Flows' } a heading. Arrow keys, Home, End and a letter move; Enter chooses; Esc, Tab
   * and a press outside close it and give the focus back. Options: placement ('bottom-start'), label, onClose.
   * Returns { el, close }, or null when the press closed the anchor's open menu.
   */
  Kit.menu = function (anchor, items, o) {
    o = o || {};
    if (closeIfOpen(anchor)) return null;
    let pop = null;
    const choose = function (item) {
      if (item.disabled) return;
      const stay = item.onSelect ? item.onSelect(item) === false : false;
      if (!stay) pop.close('select');
    };
    const el = h('div.k-pop.k-menu', { role: 'menu', tabindex: '-1', 'aria-label': o.label, class: o.class }, items.filter(Boolean).map((item) => menuRow(item, choose)));
    const rows = () => Array.from(el.querySelectorAll('.k-menu-item'));
    const light = function (row) {
      rows().forEach((r) => flag(r, 'data-active', r === row));
      if (row) row.focus({ preventScroll: true });
    };
    el.addEventListener('pointermove', (e) => { const row = e.target.closest('.k-menu-item'); if (row && !row.hasAttribute('data-active') && row.getAttribute('aria-disabled') !== 'true') light(row); });
    el.addEventListener('pointerleave', () => { light(null); el.focus({ preventScroll: true }); });
    el.addEventListener('keydown', function (e) {
      const at = el.querySelector('[data-active]');
      if (e.key === 'Tab') { e.preventDefault(); pop.close('tab'); return; }
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (at) at.click(); return; }
      let to = arrowTarget(e, rows(), at, false);
      if (!to && e.key.length === 1 && /\S/.test(e.key)) {
        const free = rows().filter((r) => r.getAttribute('aria-disabled') !== 'true');
        const from = free.indexOf(at);
        to = free.slice(from + 1).concat(free.slice(0, from + 1)).find((r) => r.textContent.trim().toLowerCase().startsWith(e.key.toLowerCase()));
      }
      if (to) { e.preventDefault(); light(to); }
    });
    pop = float(el, anchor, { placement: o.placement || 'bottom-start', gap: 6, onClose: o.onClose });
    // Where every row is one of a set (a list to choose from), it opens on the one chosen; else on its first row.
    const free = rows().filter((r) => r.getAttribute('aria-disabled') !== 'true');
    const chosen = rows().every((r) => r.hasAttribute('aria-checked')) ? free.find((r) => r.getAttribute('aria-checked') === 'true') : null;
    light(chosen || free[0] || null);
    if (!el.contains(doc.activeElement)) el.focus({ preventScroll: true });
    return pop;
  };

  /** A menu's rows alone, for a list of commands that stands in the page and does not float: Kit.menu.rows(items).
   * A press calls the item's onSelect. */
  Kit.menu.rows = (items, choose) => items.filter(Boolean).map((item) => menuRow(item, choose || ((it) => { if (!it.disabled && it.onSelect) it.onSelect(it); })));

  /** A button that opens a menu: Kit.menuButton('Share', items, { icon: 'send', kind: 'line' }). items may be a
   * function, asked each time it opens. Options are Kit.button's and Kit.menu's. */
  Kit.menuButton = function (label, items, o) {
    o = o || {};
    const open = () => Kit.menu(button, typeof items === 'function' ? items() : items, { placement: o.placement, label: label, onClose: o.onClose });
    const button = Kit.button(label, Object.assign({ iconEnd: o.iconOnly ? null : 'chevron-down' }, o, { onClick: open }));
    button.setAttribute('aria-haspopup', 'menu');
    button.setAttribute('aria-expanded', 'false');
    button.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown' && !pops.some((p) => p.anchor === button)) { e.preventDefault(); open(); } });
    return button;
  };

  // ----- what dismisses them -----

  function wireFloating() {
    if (!doc || !doc.addEventListener) return;
    doc.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      hideTip();
      const top = pops[pops.length - 1];
      if (top) { e.preventDefault(); e.stopPropagation(); top.close('esc'); return; }
      if (card.anchor) {                   // a card the keyboard opened takes the key; one the pointer opened lets it pass
        const swallow = card.byKey || card.pinned;
        closeCard();
        if (swallow) { e.preventDefault(); e.stopPropagation(); }
      }
    }, true);
    doc.addEventListener('pointerdown', function (e) {
      for (let i = pops.length - 1; i >= 0; i--) {
        const p = pops[i];
        if (p.el.contains(e.target) || (isEl(p.anchor) && p.anchor.contains(e.target))) break;
        p.close('outside');
      }
      if (card.anchor && !card.el.contains(e.target) && !(isEl(card.anchor) && card.anchor.contains(e.target))) closeCard();
    }, true);
    doc.addEventListener('pointerover', function () {    // what it pointed at has left the page
      if (tip.anchor && !tip.anchor.isConnected) hideTip();
      if (card.anchor && !card.anchor.isConnected) closeCard();
    }, true);
    doc.addEventListener('scroll', function (e) {
      hideTip();
      if (card.anchor && !(isEl(e.target) && card.el.contains(e.target))) closeCard();
      pops.slice().forEach((p) => { if (isEl(e.target) && p.el.contains(e.target)) return; if (isEl(p.anchor) && !p.anchor.isConnected) p.close('gone'); else p.put(); });
    }, true);
    root.addEventListener('resize', function () { hideTip(); closeCard(); pops.slice().forEach((p) => p.put()); });
    // The page was drawn again: whatever a tip or a card pointed at may be gone, and a menu's anchor too.
    ['route', 'panel', 'sheet', 'scenario'].forEach((event) => App.on(event, function () { hideTip(); closeCard(); pops.slice().forEach((p) => p.close('route')); }));
    App.on('refresh', function () { hideTip(); if (card.anchor && !card.anchor.isConnected) closeCard(); pops.slice().forEach((p) => { if (isEl(p.anchor) && !p.anchor.isConnected) p.close('gone'); }); });
  }
  wireFloating();

  /** Close whatever floats: the tooltip, the hover card, every popover and menu. */
  Kit.dismiss = function () { hideTip(); closeCard(); pops.slice().forEach((p) => p.close('dismiss')); };

  // --------------------------------------------------------------------------------------- sheet and panel ----

  const closeButton = (close) => Kit.button('Close', { kind: 'ghost', icon: 'x', iconOnly: true, act: 'close', keys: 'Esc', onClick: () => { close(); } });

  /** Name the dialog a sheet or a panel was put in after its title, once it is on the page. */
  function nameHost(el, titleId) {
    root.requestAnimationFrame(function () {
      const host = el.closest('[role="dialog"], aside, [role="complementary"]');
      if (host && !host.getAttribute('aria-labelledby') && host.getAttribute('role') === 'dialog') host.setAttribute('aria-labelledby', titleId);
    });
  }

  /**
   * The inside of a sheet: a head, a body that scrolls under soft shadows, a foot that stays. The frame places it and
   * gives it its surface (a centred dialog from 720 px, a sheet from the bottom on a phone).
   * App.sheet('decide', { render(el, params, close) { App.put(el, Kit.sheet({ title: 'Decide Wed Mar 27', sub,
   * body: [choices], foot: [Kit.will(…), h('span.spacer'), cancel, decide], close })); } }).
   * Options: title, sub, icon (a tile before the title), body, foot, close (the X calls it; none without),
   * size 'wide' or 'narrow' (the frame then gives it 880 or 400 px). el.body is the scrolling element.
   */
  Kit.sheet = function (o) {
    const titleId = uid('sheet');
    const scroll = Kit.scroll(o.body, { class: 'k-sheet-body' });
    const el = h('div.k-sheet', { 'data-size': o.size, class: o.class },
      h('header.k-sheet-head', null,
        o.icon ? Kit.tile(o.icon, { size: 'lg' }) : null,
        h('div.k-sheet-names', null, h('h2.k-sheet-title', { id: titleId }, o.title), o.sub ? h('p.k-sheet-sub', null, o.sub) : null),
        o.close ? closeButton(o.close) : null),
      scroll,
      o.foot ? h('footer.k-sheet-foot', null, o.foot) : null);
    el.body = scroll.view;
    nameHost(el, titleId);
    return el;
  };

  /**
   * The inside of the panel: a small line over the title, the title with its state, tabs, a body that scrolls, a foot
   * that stays. It fills the host the frame gives it and draws no surface of its own.
   * App.panel('file', { render(el, subject) { App.put(el, Kit.panel({ over: 'Evidence feeds', icon: 's-file',
   * title: 'Access reviews', state: Kit.state('held', { thing: true }), sub: 'Each row is one application in scope.',
   * tabs: { tabs, value: 'summary' }, body: (tab) => parts[tab](), foot: [reason, decide], close: App.closePanel })); } }).
   * Options: over (text or elements), overIcon, icon (the subject's type mark, a tile before the title), title, state,
   * sub, tabs (Kit.tabs' options, or its element), body (elements, or a function of the tab's id, called again on each
   * change), foot, actions (elements beside the X), close. el.body is the scrolling element; el.tabs the tabs.
   */
  Kit.panel = function (o) {
    const titleId = uid('panel');
    const perTab = typeof o.body === 'function';
    const scroll = Kit.scroll(null, { class: 'k-panel-body' });
    let tabs = null;
    const draw = function (tab) {
      App.put(scroll.view, perTab ? o.body(tab) : o.body);
      scroll.view.scrollTop = 0;
      const chosen = tabs && tabs.querySelector('[role="tab"][aria-selected="true"]');      // the body is that tab's panel
      if (chosen && chosen.id) { scroll.view.setAttribute('role', 'tabpanel'); scroll.view.setAttribute('aria-labelledby', chosen.id); }
    };
    if (o.tabs) {
      const asked = isEl(o.tabs) ? null : o.tabs;
      tabs = asked ? Kit.tabs(Object.assign({ label: typeof o.title === 'string' ? o.title : null }, asked, {
        onChange: function (tab) { if (perTab) Kit.swap(scroll.view, () => draw(tab)); if (asked.onChange) asked.onChange(tab); },
      })) : o.tabs;
    }
    const el = h('section.k-panel', { 'aria-labelledby': titleId, class: o.class },
      h('header.k-panel-head', null,
        h('div.k-panel-over', null,
          o.overIcon ? Kit.icon(o.overIcon, { size: 12 }) : null, o.over ? h('span', null, o.over) : null,
          h('span.k-panel-acts', null, o.actions || null, o.close ? closeButton(o.close) : null)),
        h('div.k-panel-title', null, o.icon ? Kit.tile(o.icon, { size: 'lg' }) : null, h('h2', { id: titleId }, o.title), o.state || null),
        o.sub ? h('p.k-panel-sub', null, o.sub) : null,
        tabs),
      scroll,
      o.foot ? h('footer.k-panel-foot', null, o.foot) : null);
    draw(tabs ? tabs.value : null);
    el.body = scroll.view;
    el.tabs = tabs;
    return el;
  };

  /**
   * A toast, with a tone and its own time: Kit.toast('Copied the link', { tone: 'plain' }). It is App.toast (undo, ms)
   * and adds tone 'ok' (the default: a check), 'plain' or 'bad', and makes the thin bar run for the same time.
   */
  Kit.toast = function (text, o) {
    o = o || {};
    const made = App.toast(text, o);
    const el = doc.querySelector('.toast[data-id="' + made.id + '"]');
    if (el) {
      if (o.tone && o.tone !== 'ok') el.setAttribute('data-tone', o.tone);
      if (o.ms) el.style.setProperty('--toast-ms', o.ms + 'ms');
    }
    return made;
  };

  // -------------------------------------------------------------------------------------------------- data ----

  const NUMBER = /^[+−-]?\d[\d,]*(\.\d+)?\s?%?$/;
  const blank = (v) => v === null || v === undefined || v === '';
  const MARK_WORDS = { changed: 'Changed', bad: 'Wrong', gone: 'Gone' };

  /**
   * A dense table: Kit.table({ columns: [{ key: 'app_id', title: 'Application', mono: true }, { key: 'rows',
   * title: 'Rows', align: 'right' }], rows, mark: (row, column) => 'changed', caption: 'Tue Mar 26',
   * more: 'the first 8 of 1,486' }).
   * columns: key (a row's field, or its place where rows are lists), title, align ('right': tabular figures; a column
   * of numbers takes it by itself), mono, width (px or a CSS width), lead (the row's name, in ink), render(value, row).
   * A column may be just a title, for rows that are lists (State's sample: columns and rows as they are).
   * mark(row, column, value, index) returns 'changed', 'bad', 'gone' or nothing: a marked cell is told by more than
   * colour. Options: caption (text or elements, over the table), more (the line under it), height (px: it scrolls
   * under a head that stays), mono (every cell, for raw rows), onRow(row, index) (rows open something), empty (what to
   * say with no rows), label.
   */
  Kit.table = function (o) {
    const columns = o.columns.map((c, i) => (typeof c === 'object' ? Object.assign({ key: i }, c) : { key: i, title: c }));
    const rows = o.rows || [];
    const valueOf = (row, c) => row[c.key];
    columns.forEach(function (c) {
      if (c.align) return;
      const said = rows.map((r) => valueOf(r, c)).filter((v) => !blank(v));
      c.align = said.length && said.every((v) => typeof v === 'number' || NUMBER.test(String(v))) ? 'right' : null;
    });
    const widthOf = (w) => (typeof w === 'number' ? w + 'px' : w);
    const head = h('thead', null, h('tr', null, columns.map((c) => h('th', { scope: 'col', 'data-align': c.align, style: c.width ? { width: widthOf(c.width) } : null }, c.title))));
    const cell = function (row, c, r) {
      const value = valueOf(row, c);
      const mark = o.mark ? o.mark(row, c, value, r) : null;
      const td = h('td', { 'data-align': c.align, 'data-mark': mark || null },
        mark ? h('span.sr', null, MARK_WORDS[mark] + ': ') : null,
        blank(value) ? h('span.k-table-blank', { 'aria-label': 'blank' }, '–') : c.render ? c.render(value, row) : typeof value === 'number' ? App.fmt.n(value) : String(value));
      flag(td, 'data-mono', !!(c.mono === undefined ? o.mono : c.mono));
      flag(td, 'data-lead', !!c.lead);
      return td;
    };
    const body = h('tbody', null, rows.map(function (row, r) {
      const tr = h('tr', { 'data-row': r }, columns.map((c) => cell(row, c, r)));
      if (!o.onRow) return tr;
      tr.tabIndex = 0;
      tr.className = 'k-table-go';
      tr.addEventListener('click', () => o.onRow(row, r));
      tr.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); o.onRow(row, r); } });
      return tr;
    }));
    const capId = o.caption ? uid('cap') : null;
    const table = h('table.k-table', { 'aria-labelledby': capId, 'aria-label': capId ? null : o.label }, head, body);
    const scroll = h('div.k-table-scroll', { style: o.height ? { '--k-table-h': o.height + 'px' } : null }, table);
    if (o.height) { scroll.tabIndex = 0; scroll.setAttribute('role', 'region'); scroll.setAttribute('aria-label', (typeof o.caption === 'string' && o.caption) || o.label || 'Rows'); }
    return h('div.k-table-wrap', { class: o.class },
      o.caption ? h('div.k-table-cap', { id: capId }, typeof o.caption === 'string' ? h('b', null, o.caption) : o.caption) : null,
      scroll,
      rows.length ? null : h('div.k-table-none', null, o.empty || 'No rows'),
      o.more ? h('div.k-table-more', null, o.more) : null);
  };

  /** Two tables side by side, the last good day's rows beside today's: Kit.pair(Kit.table(…), Kit.table(…)).
   * Pointing at a row lights the same row of the other; on a phone they stack. */
  Kit.pair = function (left, right) {
    const el = h('div.k-pair', null, h('div.k-pair-in', null, left, right));
    const light = function (row) {
      el.querySelectorAll('tr.is-lit').forEach((tr) => tr.classList.remove('is-lit'));
      if (row !== null) el.querySelectorAll('tr[data-row="' + row + '"]').forEach((tr) => tr.classList.add('is-lit'));
    };
    el.addEventListener('pointerover', (e) => { const tr = e.target.closest('tr[data-row]'); light(tr ? tr.dataset.row : null); });
    el.addEventListener('pointerleave', () => light(null));
    return el;
  };

  /**
   * A day told as steps, top to bottom: Kit.timeline([{ time: '05:25', icon: 'download', title: '20 files arrived' },
   * { time: '08:30', icon: 's-filled', title: 'Filled from Sun Mar 10', why: step.why, who: 'Sloane Marsden',
   * when: '3 h after' }, { title: 'Decide', pending: true }]).
   * A step: time and day (mono, at the left), icon, title, text (a quieter line), why (their reason, as a quote, with
   * who and when), pic (an element), tone ('bad' only while it waits, 'ok' at the moment it is published, 'ink'),
   * pending (not happened yet: hollow), open (the line below it is still open: dashed). dense: true sets them closer.
   */
  Kit.timeline = function (steps, o) {
    const el = h('ol.k-timeline', null, steps.filter(Boolean).map(function (s) {
      const li = h('li', { 'data-tone': s.tone },
        h('div.k-tl-time', null, s.day ? h('b', null, s.day) : null, s.time || ''),
        h('div.k-tl-node', { 'aria-hidden': 'true' }, h('span.k-tl-pip', null, Kit.icon(s.icon || 'circle', { size: 12 }))),
        h('div.k-tl-body', null,
          h('div.k-tl-title', null, s.title),
          s.text ? h('div.k-tl-text', null, s.text) : null,
          s.pic ? h('div.k-tl-pic', null, s.pic) : null,
          s.why ? Kit.quote(s.why, { who: s.who, when: s.when })
            : s.who ? h('div.k-tl-who', null, Kit.avatar(s.who, { size: 'sm' }), h('b', null, s.who), s.when ? h('span', null, s.when) : null) : null));
      flag(li, 'data-pending', !!s.pending);
      flag(li, 'data-open', !!s.open);
      return li;
    }));
    flag(el, 'data-dense', !!(o && o.dense));
    return el;
  };

  // ---------------------------------------------------------------------------------------------- feedback ----

  /** A spinner, the one thing that may loop, and only while something real is in progress: Kit.spinner().
   * With label it is a line: the spinner and what is going on ("Checking 59 days"). */
  Kit.spinner = function (o) {
    const ns = 'http://www.w3.org/2000/svg';
    const el = doc.createElementNS(ns, 'svg');
    el.setAttribute('class', 'k-spin');
    el.setAttribute('viewBox', '0 0 16 16');
    el.setAttribute('aria-hidden', 'true');
    const size = (o && o.size) || 16;
    el.setAttribute('width', size);
    el.setAttribute('height', size);
    el.innerHTML = '<circle cx="8" cy="8" r="6.25"/><path d="M8 1.75A6.25 6.25 0 0 1 14.25 8"/>';
    return o && o.label ? h('span.k-loading', { role: 'status' }, el, h('span', null, o.label)) : el;
  };

  /**
   * The shape of what is coming, with a slow sheen while it loads: Kit.skeleton('lines', { n: 3 }),
   * Kit.skeleton('block', { height: 120 }), Kit.skeleton('figure'), Kit.skeleton('row') (a round and two lines).
   */
  Kit.skeleton = function (kind, o) {
    o = o || {};
    const bone = (cls, style) => h('span.k-skel.' + cls, { style: style });
    const WIDTHS = ['92%', '78%', '85%', '60%', '88%', '70%'];
    let inside;
    if (kind === 'block') inside = bone('k-skel-block', o.height ? { height: o.height + 'px' } : null);
    else if (kind === 'figure') inside = [bone('k-skel-line', { width: '72px' }), bone('k-skel-fig'), bone('k-skel-line', { width: '120px' })];
    else if (kind === 'row') inside = h('span.k-skel-row', null, bone('k-skel-dot'), h('span.k-skels', null, bone('k-skel-line', { width: '46%' }), bone('k-skel-line', { width: '72%' })));
    else inside = Array.from({ length: o.n || 3 }, (_, i) => bone('k-skel-line', { width: i === (o.n || 3) - 1 ? '44%' : WIDTHS[i % WIDTHS.length] }));
    return h('div.k-skels', { role: 'status', 'aria-label': o.label || 'Loading', 'data-kind': kind || 'lines' }, inside);
  };

  /** Nothing here: an icon, one line, one action. Kit.empty({ icon: 'search', title: 'Nothing matches “waf”',
   * text: 'Try a file, a day or a person.', action: Kit.button('Clear the search', { onClick }) }). */
  Kit.empty = function (o) {
    return h('div.k-empty', { 'data-kind': o.kind, class: o.class },
      Kit.tile(o.icon || 'search', { size: 'xl' }),
      h('p.k-empty-text', null, o.title ? h('b', null, o.title) : null, o.text || null),
      o.action || null);
  };

  /** Something went wrong: what happened, and Try again. Kit.error({ title: 'The rows did not load', text: 'The file
   * could not be read.', retry }). retry may return a promise: the button is busy until it settles. */
  Kit.error = function (o) {
    o = o || {};
    const el = Kit.empty({ kind: 'error', icon: 'alert-circle', title: o.title || 'Something went wrong', text: o.text,
      action: o.retry ? Kit.button(o.again || 'Try again', { icon: 'rotate-cw', act: 'retry', wait: true, onClick: o.retry }) : o.action });
    el.setAttribute('role', 'alert');
    return el;
  };

  /** A one-line banner: Kit.banner('The WAF band changes on Mon Mar 25.', { icon: 'flag', action: Kit.link('See the
   * change', { arrow: true }) }). strong is a bold start; tone 'warn', 'ok' or 'bad' (bad: only what waits now). */
  Kit.banner = function (text, o) {
    o = o || {};
    return h('div.k-banner', { 'data-tone': o.tone, role: o.tone === 'bad' ? 'alert' : 'note', class: o.class },
      Kit.icon(o.icon || (o.tone === 'bad' ? 's-paused' : o.tone === 'warn' ? 's-unusual' : 'info'), { size: 16 }),
      h('div.k-banner-text', null, o.strong ? [h('b', null, o.strong), ' '] : null, text),
      o.action || null);
  };

  /** The steps of a wizard: Kit.steps({ steps: [{ id: 'files', label: 'Files' }, …], at: 'checks', onStep }).
   * Steps before `at` are done (a tick) and, with onStep, can be gone back to; `at` is an id or a place. */
  Kit.steps = function (o) {
    const steps = o.steps.map((s, i) => (typeof s === 'string' ? { id: String(i), label: s } : s));
    const at = typeof o.at === 'number' ? o.at : Math.max(0, steps.findIndex((s) => s.id === o.at));
    return h('ol.k-steps', { 'aria-label': o.label || 'Steps' }, steps.map(function (s, i) {
      const state = i < at ? 'done' : i === at ? 'here' : 'todo';
      const inside = [h('span.k-step-n', null, state === 'done' ? [Kit.icon('check', { size: 12, stroke: 2 }), h('span.sr', null, 'Done: ')] : i + 1), h('span.k-step-name', null, s.label)];
      const back = state === 'done' && o.onStep;
      return h('li.k-step', { 'data-state': state, 'aria-current': state === 'here' ? 'step' : null },
        back ? h('button.k-step-in', { type: 'button', 'data-step': s.id, onclick: () => o.onStep(s.id, i) }, inside) : h('span.k-step-in', null, inside));
    }));
  };

  /** Real progress, how far along something is: const bar = Kit.progress({ label: 'Trying it on 59 days', value: 12,
   * max: 59, said: '12 of 59' }); later bar.set(40, '40 of 59'). */
  Kit.progress = function (o) {
    const max = o.max || 1;
    const fill = h('i'), said = h('span');
    const el = h('div.k-progress', { role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(max), 'aria-label': o.label },
      o.label || o.said ? h('div.k-progress-label', null, h('b', null, o.label || ''), said) : null,
      h('div.k-progress-track', null, fill));
    el.set = function (value, text) {
      fill.style.setProperty('--p', clamp(value / max, 0, 1));
      el.setAttribute('aria-valuenow', String(value));
      if (text !== undefined) said.textContent = text;
      return el;
    };
    return el.set(o.value || 0, o.said || '');
  };

  /**
   * A place to drop files: Kit.dropzone({ title: 'Drop three CSVs here', hint: 'or choose them', onFiles }).
   * onFiles(files) hears what was dropped or chosen. With onPick a press calls it instead of the system's chooser
   * (the prototype offers a scenario's own files). Options: icon, accept, multiple (true), act.
   */
  Kit.dropzone = function (o) {
    o = o || {};
    const give = (files) => { if (o.onFiles && files && files.length) o.onFiles(Array.from(files)); };
    const input = h('input', { type: 'file', multiple: o.multiple !== false, accept: o.accept, tabindex: '-1', 'aria-hidden': 'true' });
    const el = h('div.k-drop', { role: 'button', tabindex: '0', 'data-act': o.act || 'drop', class: o.class },
      Kit.tile(o.icon || 'file-up', { size: 'xl' }),
      h('div.k-drop-title', null, o.title || 'Drop files here'),
      o.hint ? h('div.k-drop-hint', null, o.hint) : null,
      input);
    const pick = () => (o.onPick ? o.onPick() : input.click());
    input.addEventListener('change', () => { give(input.files); input.value = ''; });
    input.addEventListener('click', (e) => e.stopPropagation());
    el.addEventListener('click', pick);
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    let depth = 0;                         // dragenter and dragleave fire for every child on the way
    el.addEventListener('dragenter', (e) => { e.preventDefault(); depth += 1; flag(el, 'data-over', true); });
    el.addEventListener('dragover', (e) => e.preventDefault());
    el.addEventListener('dragleave', () => { depth = Math.max(0, depth - 1); if (!depth) flag(el, 'data-over', false); });
    el.addEventListener('drop', (e) => { e.preventDefault(); depth = 0; flag(el, 'data-over', false); give(e.dataTransfer && e.dataTransfer.files); });
    return el;
  };

  function writeToClipboard(text) {
    const byHand = function () {
      const area = doc.body.appendChild(h('textarea', { value: text, style: 'position:fixed;left:-99px;top:0;opacity:0', 'aria-hidden': 'true' }));
      area.select();
      let ok = false;
      try { ok = doc.execCommand('copy'); } catch (e) { ok = false; }
      area.remove();
      return ok ? Promise.resolve() : Promise.reject(new Error('The browser would not copy'));
    };
    try { return root.navigator.clipboard.writeText(text).catch(byHand); } catch (e) { return byHand(); }
  }

  /**
   * A copy button that says "Copied": Kit.copy(State.brief().text, { label: 'Copy as text' }). The text may be a
   * function, asked when it is pressed. Options: label ('Copy'), done ('Copied'), icon ('copy'), kind ('ghost'), sm,
   * iconOnly, act ('copy'), onCopy.
   */
  Kit.copy = function (text, o) {
    o = o || {};
    const label = o.label || 'Copy', done = o.done || 'Copied';
    let timer = 0;
    const el = Kit.button(label, { kind: o.kind || 'ghost', icon: o.icon || 'copy', sm: o.sm, iconOnly: o.iconOnly, act: o.act || 'copy', class: 'k-copy' });
    const words = el.querySelector(':scope > span');
    const say = function (copied) {
      flag(el, 'data-copied', copied);
      el.replaceChild(Kit.icon(copied ? 'check' : o.icon || 'copy', { size: o.sm ? 14 : 16 }), el.querySelector(':scope > .ico'));
      if (words) words.textContent = copied ? done : label;
      if (o.iconOnly) el.setAttribute('aria-label', copied ? done : label);
    };
    el.setAttribute('aria-live', 'polite');
    el.addEventListener('click', function () {
      writeToClipboard(String(typeof text === 'function' ? text() : text)).then(function () {
        clearTimeout(timer);
        say(true);
        timer = setTimeout(() => say(false), 1600);
        if (o.onCopy) o.onCopy();
      }, function (error) { App.emit('error', { where: 'Kit.copy', error: error }); });
    });
    return el;
  };

  /**
   * A file, shown: its name, a copy button, its lines numbered.
   * Kit.file({ name: 'flow.json', text, size: '5.7 kB' }). Options: icon ('file-text'), height (px before it
   * scrolls; 264), copy: false (no button), mark (an element in the head, e.g. an Illustration mark).
   */
  Kit.file = function (o) {
    const lines = String(o.text === undefined || o.text === null ? '' : o.text).replace(/\n$/, '').split('\n');
    const path = String(o.name === undefined || o.name === null ? '' : o.name), cut = path.lastIndexOf('/') + 1;      // its folders give way first
    return h('figure.k-file', { class: o.class, style: o.height ? { '--k-file-h': o.height + 'px' } : null },
      h('figcaption.k-file-head', null,
        Kit.icon(o.icon || 'file-text', { size: 14 }),
        h('span.k-file-name', { title: path }, cut ? h('span', null, h('bdo', { dir: 'ltr' }, path.slice(0, cut))) : null, h('b', null, path.slice(cut))),
        o.size ? h('span.k-file-size', null, o.size) : null,
        o.mark || null,
        o.copy === false ? null : Kit.copy(o.text, { sm: true })),
      h('pre.k-file-code', { tabindex: '0', 'aria-label': o.name }, lines.map((line) => h('span', null, line || ' '))));
  };

  // ------------------------------------------------------------------------------------------------ motion ----
  //
  // The five uses of BRIEF.md section 6, on the tokens' durations and ease, moving transform and opacity only.
  // Where the reader asked for less motion each becomes a short fade or an instant change.

  const moves = (el) => !!el && typeof el.animate === 'function';

  /** Arrive: rise 6 px and fade in, 250 ms. Kit.enter(el) returns el, so it can be added in the same breath. */
  Kit.enter = function (el, o) {
    if (!moves(el)) return el;
    const quiet = calm();
    el.animate(quiet ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }],
      { duration: quiet ? time(2) : time(3), easing: EASE, delay: (o && o.delay) || 0, fill: 'backwards' });
    return el;
  };

  /** Leave: fade out in 150 ms, then go from the page. Returns a promise of the element, once gone. */
  Kit.leave = function (el) {
    return new Promise(function (resolve) {
      const gone = () => { el.remove(); resolve(el); };
      if (!moves(el) || !el.isConnected) { gone(); return; }
      el.style.pointerEvents = 'none';
      el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: time(2), easing: EASE, fill: 'forwards' }).finished.then(gone, gone);
    });
  };

  /**
   * One thing visibly becomes another (first, last, invert, play): Kit.flip(dayCell, () => { showTheDay(); return
   * dayHeader; }). change() alters the page and returns the element the first one became (nothing: it is the same
   * element, moved or resized). 250 ms. Returns a promise of that element.
   */
  Kit.flip = function (el, change) {
    const first = el.getBoundingClientRect();
    const became = change() || el;
    if (!moves(became) || !became.isConnected) return Promise.resolve(became);
    const last = became.getBoundingClientRect();
    const after = () => became;
    if (calm() || !first.width || !last.width) return became.animate([{ opacity: 0 }, { opacity: 1 }], { duration: time(2), easing: EASE }).finished.then(after, after);
    const from = 'translate(' + (first.left - last.left) + 'px, ' + (first.top - last.top) + 'px) scale(' + first.width / last.width + ', ' + first.height / last.height + ')';
    return became.animate([{ transformOrigin: '0 0', transform: from, opacity: became === el ? 1 : 0.35 }, { transformOrigin: '0 0', transform: 'none', opacity: 1 }],
      { duration: time(3), easing: EASE }).finished.then(after, after);
  };

  /** A path draws once: Kit.draw(path) in 400 ms, Kit.draw(path, 250), Kit.draw(path, { ms: 400, delay: 150 }).
   * For a solid line (a dashed one would be drawn solid first). Returns the path. */
  Kit.draw = function (path, o) {
    const opts = typeof o === 'number' ? { ms: o } : o || {};
    if (calm() || !moves(path) || typeof path.getTotalLength !== 'function') return path;
    const length = path.getTotalLength();
    if (!length) return path;
    path.animate([{ strokeDasharray: length, strokeDashoffset: length }, { strokeDasharray: length, strokeDashoffset: 0 }],
      { duration: opts.ms || time(4), easing: EASE, delay: opts.delay || 0, fill: 'backwards' });
    return path;
  };

  /**
   * A crossfade in place: Kit.swap(el, next). next is the element that takes el's place, or a function that changes
   * what el holds (Kit.swap(body, () => App.put(body, …))). Out in 100 ms, in in 150. Returns a promise of what is
   * on the page afterwards.
   */
  Kit.swap = function (el, next) {
    const change = function () {
      if (typeof next === 'function') { next(el); return el; }
      el.replaceWith(next);
      return next;
    };
    if (!moves(el) || !el.isConnected) return Promise.resolve(change());
    return el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: time(1), easing: EASE, fill: 'forwards' }).finished.then(function (out) {
      const now = change();
      out.cancel();
      if (moves(now)) now.animate([{ opacity: 0 }, { opacity: 1 }], { duration: time(2), easing: EASE });
      return now;
    });
  };

  // ------------------------------------------------------------------------------------------------ layout ----

  /** Keep a scroll area's soft edges true: one at the top once it has moved, one at the bottom while more waits.
   * Kit.shadows(view) for a .k-scroll-view made in markup inside a .k-scroll. */
  Kit.shadows = function (view, frame) {
    frame = frame || view.parentElement;
    const read = function () {
      flag(frame, 'data-up', view.scrollTop > 1);
      flag(frame, 'data-down', view.scrollTop + view.clientHeight < view.scrollHeight - 1);
    };
    view.addEventListener('scroll', read, { passive: true });
    if (root.ResizeObserver) new root.ResizeObserver(read).observe(view);
    if (root.MutationObserver) new root.MutationObserver(read).observe(view, { childList: true, subtree: true });
    read();
    return view;
  };

  /** A scroll area that says there is more: Kit.scroll(children, { class }). It fills what is left of a column
   * (flex); el.view is the element that scrolls and takes the class. */
  Kit.scroll = function (children, o) {
    const view = h('div.k-scroll-view', { class: o && o.class }, children);
    const el = h('div.k-scroll', null, view);
    el.view = view;
    Kit.shadows(view, el);
    return el;
  };

  root.Kit = Kit;
})(typeof window !== 'undefined' ? window : globalThis);
