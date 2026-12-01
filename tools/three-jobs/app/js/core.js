// core.js: window.App, the prototype's runtime (tools/three-jobs/STATE.md is its contract).
//
// What is here: element helpers (h, svg), formatters (fmt, date), a tiny store (get, set, watch), events (on, emit),
// a registry so that no file edits another (view, panel, sheet, answer, command), navigation held in memory with the
// browser's back button working (go, back, route, openPanel, openSheet), and toasts.
//
// What is not here: styles, markup, icons, data. The shell makes the hosts and calls App.start(hosts) once.
//
// It loads in a browser and in Node (require): nothing touches the page until a function is called.
(function (root, factory) {
  'use strict';
  var App = factory(root);
  if (typeof module === 'object' && module && module.exports) module.exports = App;
  root.App = App;
})(typeof window !== 'undefined' ? window : globalThis, function (root) {
  'use strict';

  var App = {};

  // ------------------------------------------------------------------------------------------------ formatters ----

  var WEEKDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var WEEKDAY_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MONTH_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var MINUS = '−';   // a true minus, as the app writes a change
  var DASH = '–';    // an en dash, between the ends of a range

  /** The UTC date of a day ('2024-03-27') or of a moment ('2024-03-27T05:25:00Z'). */
  function utc(dayOrMoment) {
    var s = String(dayOrMoment);
    return new Date(s.length <= 10 ? s + 'T00:00:00Z' : s);
  }
  var two = function (n) { return (n < 10 ? '0' : '') + n; };
  var known = function (x) { return x !== null && x !== undefined && !(typeof x === 'number' && isNaN(x)); };

  /** Days as text, with no clock and no time zone: every day and moment of the prototype is UTC. */
  var date = {
    /** The day of a moment: '2024-03-27T05:25:00Z' is '2024-03-27'. */
    of: function (moment) { return utc(moment).toISOString().slice(0, 10); },
    /** A day n days on (or back). */
    add: function (day, n) { var d = utc(day); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); },
    /** Whole days from a to b: diff('2024-03-26', '2024-03-27') is 1. */
    diff: function (a, b) { return Math.round((utc(b) - utc(a)) / 86400000); },
    /** The day of the week, 0 for Sunday to 6 for Saturday. */
    dow: function (day) { return utc(day).getUTCDay(); },
    /** The month of a day: '2024-03'. */
    month: function (day) { return String(day).slice(0, 7); },
    /** Every day of a month ('2024-03'), in order. */
    days: function (month) {
      var out = [], d = utc(month + '-01');
      while (d.toISOString().slice(0, 7) === month) { out.push(d.toISOString().slice(0, 10)); d.setUTCDate(d.getUTCDate() + 1); }
      return out;
    },
    /** Minutes from one moment to another. */
    minutes: function (from, to) { return Math.round((utc(to) - utc(from)) / 60000); },
  };

  var fmt = {
    /** A whole number as the app writes it: 1438 is "1,438". Nothing for a number that isn't there. */
    n: function (x) { return known(x) ? Math.round(x).toLocaleString('en-US') : ''; },
    /** One decimal: 93.8, 93.0. */
    n1: function (x) { return known(x) ? Number(x).toFixed(1) : ''; },
    /** A share (0 to 1) as a percentage: 0.64 is "64%", 0.074 is "7.4%", 0.03 is "3%". Whole from ten percent up, one
     * decimal below unless it is a whole percent; `digits` forces the decimals. */
    pct: function (share, digits) {
      if (!known(share)) return '';
      var p = share * 100;
      var whole = Math.abs(p - Math.round(p)) < 1e-9;
      var d = digits !== undefined ? digits : (Math.abs(p) >= 10 || whole ? 0 : 1);
      return p.toFixed(d) + '%';
    },
    /** Two shares as one range, as the app writes a usual range: "94–97%" where both ends are ten percent or more and
     * differ as whole percents, else a decimal each ("33.2–33.3%", "0.4–1.5%", "6.5–10.2%"); one number where they read the same. */
    pctRange: function (low, high) {
      if (!known(low) || !known(high)) return '';
      var whole = low * 100 >= 10 && high * 100 >= 10 && Math.round(low * 100) !== Math.round(high * 100);
      var a = fmt.pct(low, whole ? 0 : 1), b = fmt.pct(high, whole ? 0 : 1);
      return a === b ? a : a.slice(0, -1) + DASH + b;
    },
    /** Two counts as one range: "1,433–1,437". */
    range: function (low, high) { return low === high ? fmt.n(low) : fmt.n(low) + DASH + fmt.n(high); },
    /** A change in points, signed, one decimal: "+0.3", "−0.2", "0.0". */
    signed: function (d) {
      if (!known(d)) return '';
      var r = Math.round(d * 10) / 10;
      return r === 0 ? '0.0' : (r > 0 ? '+' : MINUS) + Math.abs(r).toFixed(1);
    },
    /** A count's change, signed: "+20", "−27", "0". */
    signedN: function (d) { return !known(d) ? '' : d === 0 ? '0' : (d > 0 ? '+' : MINUS) + fmt.n(Math.abs(d)); },
    /** "Wed Mar 27". */
    day: function (d) { var x = utc(d); return WEEKDAY[x.getUTCDay()] + ' ' + MONTH[x.getUTCMonth()] + ' ' + x.getUTCDate(); },
    /** "Mar 27". */
    dayShort: function (d) { var x = utc(d); return MONTH[x.getUTCMonth()] + ' ' + x.getUTCDate(); },
    /** "Wed 27", as the app names a day inside its month. */
    wd: function (d) { var x = utc(d); return WEEKDAY[x.getUTCDay()] + ' ' + x.getUTCDate(); },
    /** "Wednesday". */
    weekday: function (d) { return WEEKDAY_LONG[utc(d).getUTCDay()]; },
    /** "March 2024" for '2024-03' (or for any day of it). */
    month: function (m) { var x = utc(String(m).slice(0, 7) + '-01'); return MONTH_LONG[x.getUTCMonth()] + ' ' + x.getUTCFullYear(); },
    /** "March". */
    monthName: function (m) { return MONTH_LONG[utc(String(m).slice(0, 7) + '-01').getUTCMonth()]; },
    /** The time of a moment, in UTC: "05:25". */
    time: function (moment) { var x = utc(moment); return two(x.getUTCHours()) + ':' + two(x.getUTCMinutes()); },
    /** "05:25 UTC". */
    timeUTC: function (moment) { return fmt.time(moment) + ' UTC'; },
    /** A moment in full: "Wed Mar 27, 05:25". */
    moment: function (moment) { return fmt.day(moment) + ', ' + fmt.time(moment); },
    /** A length of time from minutes: "45 min", "3 h 5 min", "5 days". From two days up it is whole days. */
    span: function (minutes) {
      if (!known(minutes)) return '';
      var m = Math.max(0, Math.round(minutes));
      if (m < 60) return m + ' min';
      if (m < 2880) { var h = Math.floor(m / 60), r = m % 60; return h + ' h' + (r ? ' ' + r + ' min' : ''); }
      var d = Math.floor(m / 1440);
      return d + ' days';
    },
    /** The same, rounded as the app says how long after: "15 min", "3 h", "47 h", "5 days". */
    spanShort: function (minutes) {
      if (!known(minutes)) return '';
      var m = Math.max(0, Math.round(minutes));
      if (m < 60) return m + ' min';
      if (m < 2880) return Math.round(m / 60) + ' h';
      return Math.floor(m / 1440) + ' days';
    },
    /** "1 day", "5 days", "1,438 apps": a count with its noun. */
    plural: function (n, one, many) { return fmt.n(n) + ' ' + (n === 1 ? one : (many || one + 's')); },
    /** "a", "a and b", "a, b and c". */
    list: function (xs) { return xs.length <= 1 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1]; },
    /** A file's size: "812 B", "2.1 kB". */
    bytes: function (n) { return !known(n) ? '' : n < 1000 ? n + ' B' : (n / 1000).toFixed(1) + ' kB'; },
  };

  App.fmt = fmt;
  App.date = date;

  // ---------------------------------------------------------------------------------------------------- events ----

  var listeners = {};       // event name -> functions
  var scope = null;         // while a view, panel or sheet is being drawn: the subscriptions it makes, to drop when it leaves

  /** Listen to an event. Returns the function that stops listening. Inside mount, update or render it is stopped for
   * you when the piece leaves the page. */
  App.on = function (event, fn) {
    (listeners[event] = listeners[event] || []).push(fn);
    var off = function () { App.off(event, fn); };
    if (scope) scope.push(off);
    return off;
  };
  App.off = function (event, fn) {
    var list = listeners[event];
    if (!list) return;
    var i = list.indexOf(fn);
    if (i >= 0) list.splice(i, 1);
  };
  /** Tell every listener of an event. A listener that throws stops no other. */
  App.emit = function (event, data) {
    var list = (listeners[event] || []).slice();
    for (var i = 0; i < list.length; i++) {
      try { list[i](data); } catch (e) { report('listener of ' + event, e); }
    }
  };

  function report(where, error) {
    if (typeof console !== 'undefined' && console.error) console.error('[App] ' + where + ':', error);
    if (where.indexOf('listener of error') !== 0) App.emit('error', { where: where, error: error });
  }

  // ----------------------------------------------------------------------------------------------------- store ----

  var store = {};

  /** A value of the page's own state (what is hovered, what is selected, the theme): never the data. */
  App.get = function (key) { return store[key]; };
  /** Set it. Watchers hear only a change. */
  App.set = function (key, value) {
    var was = store[key];
    if (was === value) return value;
    store[key] = value;
    App.emit('set:' + key, { key: key, value: value, was: was });
    App.emit('set', { key: key, value: value, was: was });
    return value;
  };
  /** Hear a key change: fn(value, was). Returns the function that stops it. */
  App.watch = function (key, fn) {
    return App.on('set:' + key, function (c) { fn(c.value, c.was); });
  };

  // -------------------------------------------------------------------------------------------------- elements ----

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var isNode = function (x) { return !!x && typeof x === 'object' && typeof x.nodeType === 'number'; };
  var isAttrs = function (x) { return !!x && typeof x === 'object' && !Array.isArray(x) && !isNode(x); };

  function classOf(value) {
    if (Array.isArray(value)) return value.filter(Boolean).join(' ');
    if (value && typeof value === 'object') return Object.keys(value).filter(function (k) { return value[k]; }).join(' ');
    return value ? String(value) : '';
  }

  function setAttrs(el, attrs, isSvg) {
    Object.keys(attrs).forEach(function (key) {
      var v = attrs[key];
      if (v === null || v === undefined || v === false) return;
      if (key === 'class') {
        var c = classOf(v);
        if (c) el.setAttribute('class', ((el.getAttribute('class') || '') + ' ' + c).trim());
      } else if (key === 'style') {
        if (typeof v === 'string') el.setAttribute('style', v);
        else Object.keys(v).forEach(function (p) { if (known(v[p])) el.style.setProperty(p.replace(/[A-Z]/g, function (m) { return '-' + m.toLowerCase(); }), String(v[p])); });
      } else if (key === 'dataset') {
        Object.keys(v).forEach(function (d) { if (known(v[d])) el.dataset[d] = String(v[d]); });
      } else if (key === 'text') {
        el.textContent = String(v);
      } else if (key === 'html') {
        el.innerHTML = String(v);                       // for markup the page made itself (an icon): never for data
      } else if (key.slice(0, 2) === 'on' && typeof v === 'function') {
        el.addEventListener(key.slice(2).toLowerCase(), v);
      } else if (!isSvg && (key === 'value' || key === 'checked' || key === 'selected' || key === 'disabled' || key === 'hidden' || key === 'tabIndex')) {
        el[key] = v;
      } else {
        el.setAttribute(key, v === true ? '' : String(v));
      }
    });
  }

  function append(el, kids) {
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i];
      if (k === null || k === undefined || k === false || k === true) continue;
      if (Array.isArray(k)) append(el, k);
      else el.appendChild(isNode(k) ? k : root.document.createTextNode(String(k)));
    }
  }

  function make(ns, tag, attrs, kids) {
    var parts = String(tag).split('.');
    var head = parts[0].split('#');
    var el = ns ? root.document.createElementNS(ns, head[0] || 'g') : root.document.createElement(head[0] || 'div');
    if (head[1]) el.setAttribute('id', head[1]);
    if (parts.length > 1) el.setAttribute('class', parts.slice(1).join(' '));
    if (isAttrs(attrs)) setAttrs(el, attrs, !!ns); else kids.unshift(attrs);
    append(el, kids);
    return el;
  }

  /**
   * An element: h('button.btn.primary', { onclick: decide, 'aria-label': 'Decide' }, icon, 'Decide').
   * The tag may carry an id and classes ('div#main.card'). attrs is optional: class (text, list, or { name: true }),
   * style (text or an object, custom properties too), dataset, text, html, on<event>, anything else an attribute
   * (true writes it bare, false and null leave it out). Children: text, numbers, elements, lists; nothing for null.
   */
  App.h = function (tag, attrs) { return make(null, tag, attrs, Array.prototype.slice.call(arguments, 2)); };
  /** The same for an SVG element: svg('path', { d, class: 'spark' }). */
  App.svg = function (tag, attrs) { return make(SVG_NS, tag, attrs, Array.prototype.slice.call(arguments, 2)); };
  /** Add children to an element, as h takes them: text, elements, lists, nothing for null. (The page's own
   * el.append() writes a list out as text.) Returns the element. */
  App.add = function (el) { append(el, Array.prototype.slice.call(arguments, 1)); return el; };
  /** The same, in place of what the element held. */
  App.put = function (el) { empty(el); append(el, Array.prototype.slice.call(arguments, 1)); return el; };

  // -------------------------------------------------------------------------------------------------- registry ----

  var views = {}, viewOrder = [];
  var panels = {};
  var sheets = {};
  var answers = [];
  var commands = [];

  /**
   * A view: App.view('overview', { title: 'Overview', icon: 'home', mount(el, params), update(params, change), unmount() }).
   * mount draws into el. update, if there is one, is called instead of a fresh mount when only the params or the data
   * changed. With the name alone it returns the view.
   */
  App.view = function (name, def) {
    if (def === undefined) return views[name] || null;
    if (!views[name]) viewOrder.push(name);
    views[name] = Object.assign({ name: name, title: name }, def);
    App.emit('registered', { what: 'view', name: name });
    if (nav.started && nav.shown.view === name) showView(name, nav.shown.params, null, true);     // it is on screen: draw it now
    return views[name];
  };
  /** The views, in the order they were registered: [{ name, title, icon, ... }]. */
  App.views = function () { return viewOrder.map(function (n) { return views[n]; }); };

  /** What the side panel shows for a kind of subject (file, step, output, flow, day):
   * App.panel('file', { render(el, subject), unmount() }). */
  App.panel = function (kind, def) {
    if (def === undefined) return panels[kind] || null;
    panels[kind] = Object.assign({ kind: kind }, def);
    if (nav.started && nav.shown.panel && nav.shown.panel.kind === kind) showPanel(nav.shown.panel);
    return panels[kind];
  };

  /** An overlay: App.sheet('decide', { render(el, params, close), unmount() }). close(result) closes it. */
  App.sheet = function (name, def) {
    if (def === undefined) return sheets[name] || null;
    sheets[name] = Object.assign({ name: name }, def);
    return sheets[name];
  };

  /**
   * An answer the command bar can give: App.answer({ id, match(question), title, render(el, question) }).
   * match returns false for a question it has nothing to say to, true, or a number from 0 to 1 for how well it fits.
   * title is text, or a function of the question.
   */
  App.answer = function (def) {
    var i = answers.findIndex(function (a) { return a.id === def.id; });
    if (i >= 0) answers[i] = def; else answers.push(def);
    return def;
  };
  /** The answers to a question, the best first: [{ id, title, score, render }]. */
  App.ask = function (question) {
    var q = String(question || '').trim();
    if (!q) return [];
    var out = [];
    answers.forEach(function (a) {
      var score = 0;
      try { var m = a.match(q); score = m === true ? 1 : (typeof m === 'number' ? m : 0); } catch (e) { report('answer ' + a.id, e); }
      if (score > 0) out.push({ id: a.id, title: typeof a.title === 'function' ? a.title(q) : a.title, score: score, render: function (el) { return a.render(el, q); } });
    });
    return out.sort(function (x, y) { return y.score - x.score; });
  };

  /** Something the command bar can do: App.command({ id, title, hint, keys: 'Ctrl K', run(), when() }).
   * keys is one chord; when, if given, says whether it is on offer now. */
  App.command = function (def) {
    var i = commands.findIndex(function (c) { return c.id === def.id; });
    if (i >= 0) commands[i] = def; else commands.push(def);
    return def;
  };
  /** The commands on offer, or those whose title or hint has every word of the text. */
  App.commands = function (text) {
    var words = String(text || '').toLowerCase().split(/\s+/).filter(Boolean);
    return commands.filter(function (c) {
      if (typeof c.when === 'function' && !c.when()) return false;
      var hay = ((c.title || '') + ' ' + (c.hint || '')).toLowerCase();
      return words.every(function (w) { return hay.indexOf(w) >= 0; });
    });
  };
  /** Run a command by its id. False if there is none, or it is not on offer. */
  App.run = function (id) {
    var c = commands.find(function (x) { return x.id === id; });
    if (!c || (typeof c.when === 'function' && !c.when())) return false;
    c.run();
    return true;
  };

  // ------------------------------------------------------------------------------------------------ navigation ----
  //
  // Where the page is: { view, params, panel, sheet }. Each step is an entry of a stack kept here, and of the browser's
  // history too, so the back button walks it. The address carries '#scenario', and after it whatever the view on
  // screen says of its own params (its `address(params)`, '#today-empty/day/2024-03-27'), so that a reload comes back
  // to that place: the home view reads it again with `fromAddress(rest)` when a scenario lands.

  var HOME = 'overview';
  var LEAVE_MS = 150;                    // how long a closed panel or sheet keeps its content, so it can leave the page
  var nav = {
    stack: [], at: -1,                   // the entries, and the one on screen
    run: 0,                              // counts restarts, so an entry of an earlier run is not taken for one of this
    history: false,                      // whether the browser's history is in step
    skipPop: 0,                          // popstates to ignore: the ones our own back() causes
    hosts: {},                           // { view, panel, sheet, toasts }
    started: false,
    shown: { view: null, params: {}, panel: null, sheet: null },
    view: null, panel: null, sheet: null,    // what is mounted: { def, offs }
    sheetDone: null,                     // { promise, resolve, result }: what openSheet promised for the sheet on screen
    sheetNext: null,                     // the same for a sheet about to open
    focusBefore: null,
  };

  function stable(x) {                   // JSON with its keys in order, so that two equal things read the same
    if (Array.isArray(x)) return '[' + x.map(stable).join(',') + ']';
    if (x && typeof x === 'object') return '{' + Object.keys(x).sort().filter(function (k) { return x[k] !== undefined; }).map(function (k) { return JSON.stringify(k) + ':' + stable(x[k]); }).join(',') + '}';
    return JSON.stringify(x === undefined ? null : x);
  }
  var same = function (a, b) { return stable(a) === stable(b); };
  var plain = function (x) { return x === undefined || x === null ? null : JSON.parse(JSON.stringify(x)); };
  var entryOf = function (e) { return { view: e.view, params: e.params || {}, panel: e.panel || null, sheet: e.sheet || null }; };

  function withScope(holder, fn) {       // run a piece's own code, keeping the subscriptions it makes
    var before = scope;
    scope = holder.offs;
    try { return fn(); } finally { scope = before; }
  }
  function leave(holder) {
    if (!holder) return;
    try { if (holder.def && typeof holder.def.unmount === 'function') holder.def.unmount(); } catch (e) { report('unmount', e); }
    holder.offs.forEach(function (off) { off(); });
    holder.offs = [];
  }
  function empty(el) { while (el && el.firstChild) el.removeChild(el.firstChild); }

  function showView(name, params, change, fresh) {
    var host = nav.hosts.view;
    var def = views[name];
    if (!host) return;
    if (!def) {                          // nobody registered it (yet): the host says so, and is drawn when someone does
      leave(nav.view);
      nav.view = null;
      empty(host);
      host.setAttribute('data-view', name);
      host.setAttribute('data-missing', '');
      return;
    }
    host.removeAttribute('data-missing');
    if (!fresh && nav.view && nav.view.def === def && typeof def.update === 'function') {
      try { withScope(nav.view, function () { def.update(params, change || null); }); } catch (e) { report('view ' + def.name, e); }
      return;
    }
    leave(nav.view);
    empty(host);
    host.setAttribute('data-view', def.name);
    host.removeAttribute('data-error');
    nav.view = { def: def, offs: [] };
    try { withScope(nav.view, function () { def.mount(host, params); }); }
    catch (e) { host.setAttribute('data-error', ''); report('view ' + def.name, e); }
  }

  function showPanel(subject) {
    var host = nav.hosts.panel;
    if (!host) return;
    leave(nav.panel);
    nav.panel = null;
    if (!subject) {
      host.removeAttribute('data-open');
      setTimeout(function () { if (!nav.shown.panel) { empty(host); host.removeAttribute('data-kind'); } }, LEAVE_MS);
      return;
    }
    var def = panels[subject.kind];
    empty(host);
    host.setAttribute('data-kind', subject.kind);
    host.setAttribute('data-open', '');
    if (!def) return;
    nav.panel = { def: def, offs: [] };
    try { withScope(nav.panel, function () { def.render(host, subject); }); } catch (e) { report('panel ' + subject.kind, e); }
  }

  function showSheet(sheet) {
    var host = nav.hosts.sheet;
    if (!host) return;
    leave(nav.sheet);
    nav.sheet = null;
    if (!sheet) {
      host.removeAttribute('data-open');
      setTimeout(function () { if (!nav.shown.sheet) { empty(host); host.removeAttribute('data-sheet'); } }, LEAVE_MS);
      if (nav.focusBefore && typeof nav.focusBefore.focus === 'function') { try { nav.focusBefore.focus(); } catch (e) { /* it left the page */ } }
      nav.focusBefore = null;
      return;
    }
    var def = sheets[sheet.name];
    empty(host);
    host.setAttribute('data-sheet', sheet.name);
    host.setAttribute('data-open', '');
    if (!def) return;
    nav.focusBefore = root.document ? root.document.activeElement : null;
    nav.sheet = { def: def, offs: [] };
    try { withScope(nav.sheet, function () { def.render(host, sheet.params || {}, function (result) { App.closeSheet(result); }); }); }
    catch (e) { report('sheet ' + sheet.name, e); }
    var first = host.querySelector ? host.querySelector('[autofocus]') : null;
    if (first && typeof first.focus === 'function') first.focus();
  }

  function holder() {                    // a promise with its own resolve beside it
    var h = { result: undefined };
    h.promise = new Promise(function (resolve) { h.resolve = resolve; });
    return h;
  }
  function settle() {                    // the sheet on screen is gone: whoever opened it hears what it closed with
    if (!nav.sheetDone) return;
    var done = nav.sheetDone;
    nav.sheetDone = null;
    done.resolve(done.result);
  }

  /** Bring the page to an entry: only what differs from what is shown is drawn again. */
  function apply(next) {
    var was = nav.shown;
    next = entryOf(next);
    nav.shown = { view: next.view, params: next.params, panel: next.panel, sheet: next.sheet };
    var viewChanged = was.view !== next.view || !same(was.params, next.params);
    if (was.sheet && !same(was.sheet, next.sheet)) { showSheet(null); settle(); }
    if (viewChanged) showView(next.view, next.params, null, was.view !== next.view);
    if (!same(was.panel, next.panel)) showPanel(next.panel);
    if (next.sheet && !same(was.sheet, next.sheet)) {
      nav.sheetDone = nav.sheetNext || holder();       // a sheet the back or forward button brought has no one waiting
      nav.sheetNext = null;
      showSheet(next.sheet);
    }
    if (viewChanged) App.emit('route', { view: next.view, params: next.params, from: was.view ? { view: was.view, params: was.params } : null });
    if (!same(was.panel, next.panel)) App.emit('panel', next.panel);
    if (!same(was.sheet, next.sheet)) App.emit('sheet', next.sheet);
  }

  /** The address of an entry: '#scenario', and the view's own words for its params where it has any. */
  function addressOf(entry) {
    var State = root.State, name = '';
    try { name = State && State.scenario ? State.scenario().id : App.scenario(); } catch (e) { name = App.scenario(); }
    if (!name) return null;
    var def = entry && views[entry.view], own = '';
    if (def && typeof def.address === 'function') { try { own = def.address(entry.params || {}) || ''; } catch (e) { own = ''; } }
    if (!own && !App.address()) return null;               // nothing of the view's to say, and nothing to take away
    return '#' + name + (own ? '/' + own : '');
  }

  function remember(replace) {           // put the entry on screen into the browser's history
    if (!nav.history) return;
    try {
      var entry = nav.stack[nav.at];
      var state = { app: 'three-jobs', run: nav.run, i: nav.at, entry: plain(entry) };
      // the address only where it changes: an address the page did not write (a scenario chosen by hand) is kept as is
      var url = addressOf(entry), loc = root.location;
      if (url && loc && typeof loc.hash === 'string' && loc.hash === url) url = null;
      if (replace) root.history.replaceState(state, '', url || undefined); else root.history.pushState(state, '', url || undefined);
    } catch (e) { nav.history = false; }   // a sandboxed frame: the stack here still works, and App.back() with it
  }

  function move(entry, replace) {
    entry = entryOf(entry);
    if (nav.at >= 0 && same(nav.stack[nav.at], entry)) return;
    var inPlace = !!replace && nav.at >= 0;
    if (inPlace) nav.stack[nav.at] = entry;
    else { nav.stack.length = nav.at + 1; nav.stack.push(entry); nav.at = nav.stack.length - 1; }
    remember(inPlace);
    apply(entry);
  }

  /**
   * Go to a view: App.go('pipeline', { date: '2024-03-27' }). It closes the panel and any sheet, and is one step of
   * the back button. opts.replace takes the place of the current step; opts.panel opens a subject with it, in one step.
   */
  App.go = function (view, params, opts) {
    opts = opts || {};
    move({ view: view, params: params || {}, panel: opts.panel || null, sheet: null }, !!opts.replace);
  };

  /** Where the page is: { view, params, panel, sheet }. */
  App.route = function () {
    var e = nav.at >= 0 ? nav.stack[nav.at] : { view: HOME, params: {}, panel: null, sheet: null };
    return { view: e.view, params: plain(e.params) || {}, panel: plain(e.panel), sheet: plain(e.sheet) };
  };

  /** One step back, as the browser's back button. False where there is none. */
  App.back = function () {
    if (nav.at <= 0) return false;
    nav.at -= 1;
    apply(nav.stack[nav.at]);
    if (nav.history) { nav.skipPop += 1; try { root.history.back(); } catch (e) { nav.skipPop -= 1; } }
    return true;
  };

  /** The step before the one on screen ({ view, params, panel, sheet }), or null where there is none. */
  App.before = function () { return nav.at > 0 ? plain(entryOf(nav.stack[nav.at - 1])) : null; };

  /**
   * Open a subject in the side panel: App.openPanel({ kind: 'file', id: 'access_reviews', date: '2024-03-27' }).
   * The first subject is a step of the back button; another one while the panel is open takes its place, so that Back
   * closes the panel. opts.push makes it a step of its own (a walk from one subject into the next).
   * The view on screen may claim a subject (its `claims(subject, opts)` returns true): it shows the subject itself, in
   * its own place, and no panel opens. The overview claims a file and a day (it expands the day); every other view
   * leaves its def without `claims`, and the panel opens as it always has.
   */
  App.openPanel = function (subject, opts) {
    var shown = nav.view && nav.view.def;
    if (subject && shown && typeof shown.claims === 'function' && nav.shown.view === shown.name) {
      var taken = false;
      try { taken = !!shown.claims(subject, opts || {}); } catch (e) { report('claims of ' + shown.name, e); }
      if (taken) return;
    }
    var cur = App.route();
    var push = (opts && opts.push) || !cur.panel;
    move({ view: cur.view, params: cur.params, panel: subject, sheet: null }, !push);
  };

  function drop(key) {                   // close the panel or the sheet: back where opening it was a step, else in place
    if (nav.at < 0) return;
    var cur = nav.stack[nav.at];
    if (!cur[key]) return;
    var bare = entryOf(cur);
    bare[key] = null;
    if (nav.at > 0 && same(nav.stack[nav.at - 1], bare)) App.back();
    else move(bare, true);
  }
  App.closePanel = function () { drop('panel'); };

  /**
   * Open an overlay: App.openSheet('decide', { date: '2024-03-27' }). One step of the back button. Returns a promise of
   * what the sheet closed with (close(result)); nothing if it was dismissed.
   */
  App.openSheet = function (name, params) {
    var cur = App.route();
    var sheet = { name: name, params: params || {} };
    if (cur.sheet && same(cur.sheet, sheet) && nav.sheetDone) return nav.sheetDone.promise;   // it is open already
    var next = holder();
    nav.sheetNext = next;
    move({ view: cur.view, params: cur.params, panel: cur.panel, sheet: sheet }, !!cur.sheet);
    return next.promise;
  };
  App.closeSheet = function (result) {
    if (nav.sheetDone) nav.sheetDone.result = result;
    drop('sheet');
  };

  // --------------------------------------------------------------------------------------------------- redraw ----

  var pending = null;                    // the changes since the last redraw, while one is on its way

  /**
   * Draw what is on screen again, because the data changed: the view (its update, or a fresh mount), the open panel,
   * and a sheet that has an update of its own. App.start wires it to State's changes, so a view needs no listener.
   * It happens once, just after the code that changed the data has returned.
   */
  App.refresh = function (change) {
    if (pending) { pending.push(change || null); return; }
    pending = [change || null];
    Promise.resolve().then(function () {
      var changes = pending;
      pending = null;
      var last = changes[changes.length - 1];
      var s = nav.shown;
      if (s.view) showView(s.view, s.params, last, false);
      if (s.panel) showPanel(s.panel);
      if (s.sheet && nav.sheet && typeof nav.sheet.def.update === 'function') {
        try { withScope(nav.sheet, function () { nav.sheet.def.update(s.sheet.params || {}, last); }); } catch (e) { report('sheet ' + s.sheet.name, e); }
      }
      App.emit('refresh', { changes: changes });
    });
  };

  // --------------------------------------------------------------------------------------------------- toasts ----

  var toasts = [], toastN = 0;

  /**
   * Say that something happened: App.toast('Wed Mar 27 decided: readers keep Tue Mar 26', { undo: fn }).
   * It leaves by itself (opts.ms, six seconds; eight with an undo). Returns { id, text, undo }.
   * In the toasts host it is <div class="toast" role="status"><span class="toast-text"></span><button class="toast-undo">Undo</button></div>.
   */
  App.toast = function (text, opts) {
    opts = opts || {};
    var t = { id: 'toast-' + (++toastN), text: String(text), undo: typeof opts.undo === 'function' ? opts.undo : null };
    toasts.push(t);
    var host = nav.hosts.toasts;
    if (host && root.document) {
      var el = App.h('div.toast', { role: 'status', 'data-id': t.id }, App.h('span.toast-text', null, t.text),
        t.undo ? App.h('button.toast-undo', { type: 'button', onclick: function () { var u = t.undo; t.undo = null; App.dismissToast(t.id); u(); } }, 'Undo') : null);
      host.appendChild(el);
      t.el = el;
    }
    var timer = setTimeout(function () { App.dismissToast(t.id); }, opts.ms || (t.undo ? 8000 : 6000));
    if (timer && typeof timer.unref === 'function') timer.unref();
    t.timer = timer;
    App.emit('toast', { id: t.id, text: t.text, undo: !!t.undo });
    return { id: t.id, text: t.text, undo: t.undo };
  };
  /** The toasts on the page now. */
  App.toasts = function () { return toasts.map(function (t) { return { id: t.id, text: t.text, undo: !!t.undo }; }); };
  App.dismissToast = function (id) {
    var i = toasts.findIndex(function (t) { return t.id === id; });
    if (i < 0) return;
    var t = toasts.splice(i, 1)[0];
    clearTimeout(t.timer);
    if (t.el) {
      t.el.setAttribute('data-leaving', '');
      var el = t.el;
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, LEAVE_MS);
    }
    App.emit('toast:gone', { id: t.id, text: t.text });
  };

  // ------------------------------------------------------------------------------------------------- scenario ----

  /** The address after '#', decoded. */
  function hashOf() {
    var loc = root.location;
    var hash = loc && typeof loc.hash === 'string' ? loc.hash : '';
    try { return decodeURIComponent(hash.replace(/^#/, '')).trim(); } catch (e) { return hash.replace(/^#/, '').trim(); }
  }
  /** The scenario the address names ('#today-empty' and '#today-empty/day/2024-03-27' are 'today-empty'); nothing where it names none. */
  App.scenario = function () { return hashOf().split('/')[0].trim(); };
  /** What the address says after the scenario, for the view ('day/2024-03-27'); '' where it says nothing more. */
  App.address = function () { var h = hashOf(), i = h.indexOf('/'); return i < 0 ? '' : h.slice(i + 1); };

  /** Start another scenario: the address takes its name, the data starts again, the page goes to its first view. */
  App.setScenario = function (name) {
    var loc = root.location;
    if (loc && nav.started && App.scenario() !== name) {
      try { loc.hash = name; return; } catch (e) { /* an address that cannot be written: start it here */ }
    }
    restart(name);
  };

  /** Start the data again on a scenario. The page follows from State's own word that it started. */
  function restart(name) {
    var State = root.State;
    if (State && typeof State.start === 'function' && typeof State.on === 'function') State.start(name || undefined);
    else landing(name);
  }

  /** A scenario has started: forget where the page was, and open its first view afresh. */
  function landing(name) {
    nav.run += 1;
    settle();
    nav.sheetNext = null;
    toasts.slice().forEach(function (t) { App.dismissToast(t.id); });
    nav.stack = [{ view: HOME, params: {}, panel: null, sheet: null }];
    nav.at = 0;
    // a place the address names (a reload of '#today-empty/day/2024-03-27'): the home view's own params, one step after
    // its plain entry, so that the back button leaves that place for the page as it opens
    var rest = App.address(), def = views[HOME], there = null;
    if (rest && def && typeof def.fromAddress === 'function') { try { there = def.fromAddress(rest); } catch (e) { there = null; } }
    remember(true);
    if (there) { nav.stack.push({ view: HOME, params: there, panel: null, sheet: null }); nav.at = 1; remember(false); }
    var was = nav.shown;
    nav.shown = { view: null, params: {}, panel: was.panel, sheet: was.sheet };   // so the first view is mounted afresh
    apply(nav.stack[nav.at]);
    App.emit('scenario', { name: name || '' });
  }

  // ------------------------------------------------------------------------------------------------------ keys ----

  function chordOf(keys) {               // 'Ctrl K', 'Shift+D', '/', 'G'
    var parts = String(keys).split(/[\s+]+/).filter(Boolean);
    var c = { ctrl: false, shift: false, alt: false, key: '' };
    parts.forEach(function (p) {
      var l = p.toLowerCase();
      if (l === 'ctrl' || l === 'cmd' || l === 'meta' || l === 'mod') c.ctrl = true;
      else if (l === 'shift') c.shift = true;
      else if (l === 'alt' || l === 'option') c.alt = true;
      else c.key = l === 'esc' ? 'escape' : l === 'space' ? ' ' : l;
    });
    return c;
  }
  function typing(target) {
    if (!target || !target.tagName) return false;
    var tag = target.tagName.toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable === true;
  }
  function onKey(e) {
    var key = String(e.key || '').toLowerCase();
    if (key === 'escape' && !e.defaultPrevented) {
      var r = App.route();
      if (r.sheet) { e.preventDefault(); App.closeSheet(); return; }
      if (r.panel && !typing(e.target)) { e.preventDefault(); App.closePanel(); return; }
    }
    for (var i = 0; i < commands.length; i++) {
      var c = commands[i];
      if (!c.keys) continue;
      var ch = chordOf(c.keys);
      if (ch.key !== key) continue;
      if (ch.ctrl !== !!(e.ctrlKey || e.metaKey) || ch.alt !== !!e.altKey) continue;
      var letter = ch.key.length === 1 && ch.key >= 'a' && ch.key <= 'z';
      if (letter && ch.shift !== !!e.shiftKey) continue;
      if (!ch.ctrl && !ch.alt && typing(e.target)) continue;
      if (typeof c.when === 'function' && !c.when()) continue;
      e.preventDefault();
      c.run();
      return;
    }
  }

  // ----------------------------------------------------------------------------------------------------- start ----

  /**
   * Start the page, once: App.start({ view, panel, sheet, toasts, home }). Each host is an element the shell made (any
   * may be missing); home is the view a scenario opens on ('overview'). It reads the scenario from the address, starts
   * State on it, mounts the first view, and from then on: redraws when State changes, follows the back button, starts
   * again when the address names another scenario, closes the sheet or the panel on Escape, and runs a command on its keys.
   * The view host carries data-view; the panel and sheet hosts carry data-open while open (and data-kind, data-sheet).
   */
  App.start = function (opts) {
    opts = opts || {};
    nav.hosts = { view: opts.view || null, panel: opts.panel || null, sheet: opts.sheet || null, toasts: opts.toasts || null };
    if (opts.home) HOME = opts.home;
    if (nav.started) { restart(App.scenario()); return App; }       // called again: new hosts, the scenario from its start
    nav.started = true;
    nav.history = !!(root.history && typeof root.history.pushState === 'function' && root.addEventListener);
    var State = root.State;
    if (State && typeof State.on === 'function') {
      State.on('change', function (change) {
        if (change && change.type === 'start') landing(change.scenario);
        else App.refresh(change);
      });
    }
    if (root.addEventListener) {
      root.addEventListener('popstate', function (e) {
        if (nav.skipPop > 0) { nav.skipPop -= 1; return; }
        var st = e.state;
        if (!st || st.app !== 'three-jobs' || st.run !== nav.run) {      // a step of another run, or none of ours
          var named = App.scenario(), running = State && State.scenario ? State.scenario().id : named;
          if (named && named !== running) return;                         // the address changed: hashchange starts it
          // the same scenario: a place in it typed or pasted into the address goes there, one step after the landing
          var rest = App.address(), home = views[HOME], there = null;
          if (rest && home && typeof home.fromAddress === 'function') { try { there = home.fromAddress(rest); } catch (er) { there = null; } }
          nav.at = 0;
          if (there) { nav.stack.length = 1; nav.stack.push({ view: HOME, params: there, panel: null, sheet: null }); nav.at = 1; }
          remember(true);
          apply(nav.stack[nav.at]);
          return;
        }
        if (!nav.stack[st.i]) nav.stack[st.i] = entryOf(st.entry);
        nav.at = st.i;
        apply(nav.stack[st.i]);
      });
      root.addEventListener('hashchange', function () {
        var name = App.scenario();
        var running = State && State.scenario ? State.scenario().id : null;
        if (name && name === running) {
          // the same scenario, another place in it typed or pasted into the address ('#today-empty/day/2024-03-19'):
          // the home view goes there, a step of its own (the page's own steps write the address without this event)
          var rest = App.address(), def = views[HOME], cur = nav.stack[nav.at];
          if (!rest || !def || typeof def.fromAddress !== 'function' || (cur && addressOf(cur) === root.location.hash)) return;
          var there = null;
          try { there = def.fromAddress(rest); } catch (e) { there = null; }
          if (there) move({ view: HOME, params: there, panel: null, sheet: null }, false);
          return;
        }
        restart(name);
      });
      root.addEventListener('keydown', onKey);
    }
    restart(App.scenario());
    return App;
  };

  /** For tests in Node: forget every registration and where the page was. */
  App.reset = function () {
    views = {}; viewOrder = []; panels = {}; sheets = {}; answers = []; commands = [];
    listeners = {}; store = {}; toasts.slice().forEach(function (t) { clearTimeout(t.timer); }); toasts = [];
    nav.stack = []; nav.at = -1; nav.shown = { view: null, params: {}, panel: null, sheet: null };
    nav.view = null; nav.panel = null; nav.sheet = null; nav.sheetDone = null; nav.sheetNext = null; nav.hosts = {}; nav.started = false; nav.history = false;
    pending = null;
    HOME = 'overview';
  };

  return App;
});
