// coffee/state.js: window.State for the coffee company's page (COFFEE.md says what it holds and why).
//
// Smalt Coffee & Tea starts from nothing: no source, no flow, no output. What it has is a folder its files arrive in,
// morning by morning, as window.COFFEE (waiting.js) lists them. The clock opens on the company's first morning, Thu Oct
// 2 2025 at 10:00 UTC, when Wed Oct 1's files are in; State.advance() brings the next morning (10:00 UTC a day later)
// and every file that arrived in between, a late or repeated file when it really arrived. Taking a file in takes its
// source in, for the session only: nothing is kept across a reload.
//
// The frame (js/shell.js) asks twelve things, in the shapes Larkspur's State gives them: actAs, advance, flows, later,
// on, people, scenario, scenarios, today, undo, waiting, who; core.js asks start. The page's own: arrived, sources,
// source, expects, file, shape, taken, take, now.
(function (root) {
  'use strict';

  const App = root.App, fmt = App.fmt, date = App.date;
  const C = root.COFFEE;
  if (!C) throw new Error('coffee/state.js: waiting.js is not loaded');

  const State = {};
  const DAY_MS = 86400000;
  const FIRST_MORNING = '2025-10-02T10:00:00Z';
  const ms = (iso) => Date.parse(iso);
  const iso = (t) => new Date(t).toISOString().replace('.000Z', 'Z');

  // ------------------------------------------------------------------------------------------- the data ----
  const SOURCES = C.sources.map((s, i) => Object.assign({ i }, s));
  const BY_ID = {};
  SOURCES.forEach((s) => { BY_ID[s.id] = s; });
  // every file as it arrives: [source index, day, version, name, bytes, rows, exported, arrived, on time, why]
  const FILES = C.files.map((f) => ({
    source: SOURCES[f[0]].id, day: f[1], version: f[2], name: f[3], bytes: f[4], rows: f[5],
    exported: f[6], arrived: f[7], at: ms(f[7]), onTime: !!f[8], why: f[9] || '',
  }));
  const BY_NAME = {};
  FILES.forEach((f) => { BY_NAME[f.name] = f; });
  const LAST_ARRIVAL = Math.max.apply(null, FILES.map((f) => f.at));

  // ------------------------------------------------------------------------------------- the session ----
  const SCENARIOS = [{ id: 'start', title: 'The first morning', now: FIRST_MORNING }];
  const PEOPLE = [{ id: 'owner', name: 'Owner', role: 'Owns the company' }];
  let S = null;

  function begin(name) {
    const scn = SCENARIOS.find((s) => s.id === name) || SCENARIOS[0];
    S = { scenario: scn.id, nowMs: ms(scn.now), who: 'owner', taken: {}, n: 0, undo: [] };
  }
  const need = () => { if (!S) begin(); };

  const listeners = [];
  State.on = function (event, fn) {
    if (event !== 'change' || typeof fn !== 'function') return function () {};
    listeners.push(fn);
    return function () { const i = listeners.indexOf(fn); if (i >= 0) listeners.splice(i, 1); };
  };
  function emit(change) {
    listeners.slice().forEach((fn) => { try { fn(change); } catch (e) { if (root.console) console.error('[State] listener:', e); } });
  }

  /** Start the session again (the scenario "start" is the only one): nothing taken in, the first morning. */
  State.start = function (name) {
    begin(name);
    emit({ type: 'start', scenario: S.scenario });
    return State.scenario();
  };

  const todayD = () => date.of(iso(S.nowMs));
  State.now = function () { need(); return iso(S.nowMs); };

  State.scenarios = function () {
    need();
    return SCENARIOS.map((s) => ({ id: s.id, title: s.title, said: saidOf(ms(s.now)), today: date.of(s.now), now: s.now, journeys: [] }));
  };
  State.scenario = function () {
    need();
    const s = SCENARIOS.find((x) => x.id === S.scenario);
    return { id: s.id, title: s.title, said: saidOf(S.nowMs), today: todayD(), now: iso(S.nowMs), journeys: [] };
  };
  function saidOf(t) {
    const n = FILES.filter((f) => f.at <= t).length;
    return fmt.moment(iso(t)) + ' UTC · ' + fmt.plural(n, 'file') + ' arrived, nothing taken in yet';
  }

  // ------------------------------------------------------------------------------------- the people ----
  State.who = function () { need(); const p = PEOPLE.find((x) => x.id === S.who); return { id: p.id, name: p.name, role: p.role, may: [] }; };
  State.people = function () { need(); return PEOPLE.map((p) => ({ id: p.id, name: p.name, role: p.role, owner: true, may: [], acting: p.id === S.who })); };
  State.actAs = function (id) {
    need();
    if (!PEOPLE.some((p) => p.id === id)) return { ok: false, why: 'Nobody here by that name' };
    S.who = id;
    emit({ type: 'actAs', who: id });
    return { ok: true, who: State.who() };
  };

  // ------------------------------------------------------------------------------------------ today ----
  /** Today, as the frame reads it: { d, label, wd, short, now, time, clock, month, scenario }. */
  State.today = function () {
    need();
    const d = todayD(), now = iso(S.nowMs);
    return { d: d, label: fmt.day(d), wd: fmt.wd(d), short: fmt.dayShort(d), now: now, time: fmt.time(now), clock: fmt.moment(now) + ' UTC', month: date.month(d), scenario: S.scenario };
  };

  /** No flow yet: the rail's Flows say none, and the company's name comes from the page's title. */
  State.flows = function () { need(); return []; };
  /** Nothing waits for a decision: nothing is judged yet. */
  State.waiting = function () { need(); return []; };

  // -------------------------------------------------------------------------------------- the folder ----
  /** The sources, in the order the company's list gives them: { id, name, from, group, row, format, cadence,
   *  columns, about, taken }. */
  State.sources = function () { need(); return SOURCES.map((s) => Object.assign({}, s, { columns: s.columns.slice(), taken: !!S.taken[s.id] })); };
  State.source = function (id) { need(); const s = BY_ID[id]; return s ? Object.assign({}, s, { columns: s.columns.slice(), taken: !!S.taken[id] }) : null; };

  /** Whether a source sends a file for a day, by its cadence alone (daily; weekly and snapshot days on Mondays;
   *  business days Monday to Friday). */
  State.expects = function (id, day) {
    const s = BY_ID[id], dow = date.dow(day);
    if (!s) return false;
    if (s.cadence === 'weekly' || s.cadence === 'snapshot days') return dow === 1;
    if (s.cadence === 'business days') return dow >= 1 && dow <= 5;
    return true;
  };

  // fresh: it arrived since the morning before (on the first morning, every file there is)
  const factsOf = (f) => ({ source: f.source, day: f.day, version: f.version, name: f.name, bytes: f.bytes, rows: f.rows,
    exported: f.exported, arrived: f.arrived, onTime: f.onTime, why: f.why, taken: !!S.taken[f.source], fresh: f.at > S.nowMs - DAY_MS });

  /** The files that have arrived by the clock, in the order they arrived: { source, day, version, name, bytes, rows,
   *  exported, arrived, onTime, why, taken, fresh }. */
  State.arrived = function () { need(); return FILES.filter((f) => f.at <= S.nowMs).map(factsOf); };

  // A file's shape and first lines, as scripts/make-coffee.mjs counted them (files/<source>.js, loaded on demand: the
  // page has no fetch). Where the script lies is where this file lies.
  const HERE = (function () {
    const own = document.currentScript && document.currentScript.src;
    return own ? own.replace(/[^/]*$/, '') : '';
  })();
  const loading = {};
  function loadSource(id) {
    const shapes = root.COFFEE_FILES || {};
    if (shapes[id]) return Promise.resolve(shapes[id]);
    if (loading[id]) return loading[id];
    loading[id] = new Promise(function (resolve, reject) {
      const tag = document.createElement('script');
      tag.src = HERE + 'files/' + id + '.js';
      tag.onload = function () { const got = (root.COFFEE_FILES || {})[id]; if (got) resolve(got); else { delete loading[id]; reject(new Error('files/' + id + '.js said nothing')); } };
      tag.onerror = function () { delete loading[id]; tag.remove(); reject(new Error('files/' + id + '.js did not load')); };
      document.head.appendChild(tag);
    });
    return loading[id];
  }

  /** A file's shape, once its source's script is in: { head, dialect, rows, columns, key, ... } or null (not loaded,
   *  or a file the script did not count). */
  State.shape = function (name) {
    const f = BY_NAME[name], shapes = root.COFFEE_FILES || {};
    return f && shapes[f.source] ? shapes[f.source][name] || null : null;
  };
  /** A file that has arrived, with its shape: a promise of { ...facts, shape } (shape null for a file not counted). */
  State.file = function (name) {
    need();
    const f = BY_NAME[name];
    if (!f || f.at > S.nowMs) return Promise.reject(new Error('No file ' + name + ' has arrived'));
    return loadSource(f.source).then((all) => Object.assign(factsOf(f), { shape: all[name] || null }));
  };

  // ------------------------------------------------------------------------------- taking a file in ----
  /** The sources taken in this session, in the company's order. */
  State.taken = function () { need(); return SOURCES.filter((s) => S.taken[s.id]).map((s) => s.id); };
  /** Take a file in: its source is taken in for the session. { ok, source, undoToken } or { ok: false, why }. */
  State.take = function (name) {
    need();
    const f = BY_NAME[name];
    if (!f || f.at > S.nowMs) return { ok: false, why: 'That file has not arrived' };
    if (S.taken[f.source]) return { ok: false, why: BY_ID[f.source].name + ' is taken in already' };
    const token = snapshot();
    S.taken[f.source] = true;
    emit({ type: 'take', source: f.source, file: name });
    return { ok: true, source: State.source(f.source), undoToken: token };
  };

  // --------------------------------------------------------------------------------- undo, the clock ----
  function snapshot() {
    S.n += 1;
    const token = 'act-' + S.n;
    S.undo.push({ token: token, nowMs: S.nowMs, taken: Object.assign({}, S.taken) });
    if (S.undo.length > 30) S.undo.shift();
    return token;
  }
  /** Take back the last act (or the one a token names, while nothing has happened since). */
  State.undo = function (token) {
    need();
    const last = S.undo[S.undo.length - 1];
    if (!last) return { ok: false, why: 'Nothing to take back' };
    if (token && last.token !== token) return { ok: false, why: 'Something has happened since: it can no longer be taken back' };
    S.undo.pop();
    S.nowMs = last.nowMs;
    S.taken = last.taken;
    emit({ type: 'undo', token: last.token });
    return { ok: true, token: last.token };
  };

  /** The mornings still to come: each at 10:00 UTC, the day after the files it brings are for. */
  function mornings() {
    const out = [];
    for (let t = S.nowMs + DAY_MS; t - DAY_MS < LAST_ARRIVAL; t += DAY_MS) out.push(t);
    return out;
  }
  // The morning is named by its own day (the rail's foot says "Next: Fri Oct 3" on Thu Oct 2, the morning a press
  // brings); the files it brings are for the day before (covers), which the sentence says.
  function laterItem(t) {
    const morning = date.of(iso(t)), covers = date.of(iso(t - DAY_MS)), files = FILES.filter((f) => f.at > t - DAY_MS && f.at <= t);
    const text = fmt.day(covers) + '’s files arrive';
    return { id: 'morning-' + morning, at: iso(t), when: fmt.moment(iso(t)), kind: 'arrive', day: morning, dayLabel: fmt.day(morning), covers: covers,
      text: text, said: text + ' · ' + fmt.moment(iso(t)), files: files.length, quiet: false, why: null };
  }
  /** What is still to come, in order: [{ id, at, when, kind, day, dayLabel, covers, text, said, files, quiet }]. */
  State.later = function () { need(); return mornings().map(laterItem); };

  /** The next morning: the clock moves to it, and every file that arrived in between is in the folder.
   *  { ok, happened, now, today, opens, undoToken }, or null when nothing is left. opens is the first file still
   *  waiting among those that just arrived, in the company's order of its sources (null where every one of them is
   *  of a source taken in already, or none came). */
  State.advance = function () {
    need();
    const next = mornings()[0];
    if (!next) return null;
    const token = snapshot();
    const happened = [laterItem(next)];
    const came = FILES.filter((f) => f.at > S.nowMs && f.at <= next && !S.taken[f.source])
      .sort((a, b) => BY_ID[a.source].i - BY_ID[b.source].i || (a.day < b.day ? -1 : a.day > b.day ? 1 : a.version - b.version));
    S.nowMs = next;
    const out = { ok: true, happened: happened, now: iso(S.nowMs), today: todayD(), opens: came.length ? came[0].name : null, undoToken: token };
    emit({ type: 'advance', happened: happened, now: out.now, today: out.today, opens: out.opens });
    return out;
  };

  root.State = State;
})(window);
