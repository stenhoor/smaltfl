// state.js: window.State, the prototype's state engine (tools/three-jobs/STATE.md is its contract).
//
// It answers every question a view asks, from two things only: the recorded February and March of Larkspur
// (window.DATA, app/js/data.js) and what has happened in this session. It never touches the page, and never invents a
// number: a part the data cannot support comes back with { illustration: true, why }.
//
// How it thinks. A scenario fixes "now". Everything the record holds has a time, so the engine reads the record as it
// was known at that time: days after today are still to come, a day decided later is still paused. What the session
// does (a decision, a rule changed, a flow added) is laid over the record, and takes the place of the record's own
// later step where it does the same job. State.advance() moves "now" to the next recorded thing.
//
// Load order in the page: data.js, core.js, state.js. In Node: require('./core.js'), require('./state.js'), State.load(DATA).
(function (root, factory) {
  'use strict';
  var App = root.App || (typeof require === 'function' ? require('./core.js') : null);
  var State = factory(root, App);
  if (typeof module === 'object' && module && module.exports) module.exports = State;
  root.State = State;
})(typeof window !== 'undefined' ? window : globalThis, function (root, App) {
  'use strict';

  const fmt = App.fmt;
  const date = App.date;
  const State = {};

  let DATA = null;      // window.DATA
  let ix = null;        // look-ups made once from DATA
  let S = null;         // the session: the scenario, the clock, and what was done

  // =================================================================================================== helpers ====

  const ms = (iso) => Date.parse(iso);
  const iso = (t) => new Date(t).toISOString();
  const clone = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));
  const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  /** A sentence's first letter in lower case, to carry it on after a colon; an acronym (WAF, TLS) is left as it is. */
  const lowerFirst = (s) => (s && !/^[A-Z][A-Z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);
  const sum = (xs) => xs.reduce((a, b) => a + b, 0);
  /** One decimal, as a number: the data's -8.299999999999997 is -8.3. */
  const round1 = (x) => Math.round(x * 10) / 10;
  const uniq = (xs) => xs.filter((x, i) => xs.indexOf(x) === i);

  /** A quantile of sorted numbers, as the app takes one (src/core/quality.ts). */
  function quantile(sorted, p) {
    if (!sorted.length) return NaN;
    const at = (sorted.length - 1) * p, lo = Math.floor(at), hi = Math.ceil(at);
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (at - lo);
  }

  /** What is missing from the data, said so: every such part of an answer carries this. */
  const illustration = (why, more) => Object.assign({ illustration: true, why }, more || {});
  const refuse = (why) => ({ ok: false, why });

  // The app's words (src/core/overview.ts), kept as the app writes them.
  const PUBLISHED = { normal: true, unusual: true, unjudged: true, decided: true };
  const TONE = { normal: '', unusual: 'warn', unjudged: 'muted', waiting: 'bad', decided: 'ok', kept: 'muted', failed: 'bad', notArrived: '', toCome: '' };
  const CELL = { '.': 'fine', u: 'unusual', h: 'held', r: 'refused', n: 'notJudged', '-': 'notBuilt', w: 'waited', ' ': 'noRun' };
  const CELL_WORD = { fine: '', unusual: 'Unusual', held: 'Held the day', refused: 'Refused', notJudged: 'Not judged', notBuilt: 'Not built', waited: 'Waited', noRun: 'No run', waiting: 'Waits', kept: 'Not published', toCome: 'To come', notArrived: 'Not arrived', fixed: '', awaited: 'Planned' };
  const CELL_TONE = { fine: '', unusual: 'warn', held: 'bad', refused: 'bad', notJudged: 'muted', notBuilt: 'muted', waited: 'muted', noRun: 'muted', waiting: 'bad', kept: 'muted', toCome: '', notArrived: '', fixed: '', awaited: 'muted' };
  const KIND_NAMES = { business: 'The business changed', retuned: 'A setting re-tuned', corrected: 'A mistake corrected', source: 'The source changed' };

  function outcomeSaid(outcome, how, waitsFor) {
    switch (outcome) {
      case 'normal': return 'Published: every check passed.';
      case 'unusual': return 'Published, with something unusual.';
      case 'unjudged': return 'Published, not judged yet: nothing to compare it with.';
      case 'waiting': return waitsFor === 'file' ? 'Paused: waiting for a corrected file.' : waitsFor === 'sent' ? 'Paused: a file sent again waits for a decision.' : 'Paused: it waits for a decision.';
      case 'kept': return how === 'restated' ? 'Restated under rules changed since: not published.' : 'Paused, then kept back: not published.';
      case 'failed': return 'The run failed: nothing published.';
      case 'notArrived': return 'Not arrived yet.';
      case 'toCome': return 'Still to come.';
      case 'decided':
        return how === 'fill' ? 'Paused, then published filled from another day.'
          : how === 'complete' ? 'Paused, then published with the part that arrived.'
          : how === 'accepted' ? 'Paused, then published as a new level.'
          : how === 'corrected' ? 'Corrected: a file sent again, and published.'
          : how === 'restated' ? 'Restated under rules changed since: published.'
          : 'Paused, then published as is.';
      default: return '';
    }
  }

  /** A month's days counted by what they came to (the app's summaryOf). */
  function summaryOf(month, days) {
    const s = { days: 0, arrived: 0, normal: 0, unusual: 0, unjudged: 0, waiting: 0, decided: 0, kept: 0, failed: 0, auto: 0, paused: 0, attention: 0 };
    const how = {}, waits = [];
    days.forEach((d) => {
      if (d.d.slice(0, 7) !== month) return;
      s.days += 1;
      if (d.outcome === 'notArrived' || d.outcome === 'toCome') return;
      s.arrived += 1;
      s[d.outcome] += 1;
      if (d.outcome === 'decided' && d.how) how[d.how] = (how[d.how] || 0) + 1;
      if (d.outcome === 'waiting') waits.push(d.d);
    });
    s.auto = s.normal + s.unusual + s.unjudged;
    s.paused = s.waiting + s.decided + s.kept;
    s.attention = s.unusual + s.paused + s.failed;
    return { counts: s, how, waits };
  }

  /** A month in a sentence or two, the conclusion first (the app's headlineOf). */
  function headlineOf(s) {
    if (!s.arrived) return s.days ? 'No day has arrived yet.' : 'No days.';
    const of = `${fmt.n(s.auto)} of ${fmt.plural(s.arrived, 'day')}`;
    if (s.normal === s.arrived) return `Every day went out on its own: ${fmt.plural(s.arrived, 'day')}, none with anything unusual.`;
    const own = s.auto === s.arrived
      ? `Every day went out on its own, ${fmt.n(s.unusual + s.unjudged)} with something to look at.`
      : `${of} went out on ${s.auto === 1 ? 'its' : 'their'} own${s.unusual ? `, ${fmt.n(s.unusual)} with something unusual` : ''}.`;
    const parts = [];
    if (s.decided) parts.push(`${fmt.n(s.decided)} published by a decision`);
    if (s.kept) parts.push(`${fmt.n(s.kept)} kept back`);
    if (s.waiting) parts.push(`${fmt.n(s.waiting)} still ${s.waiting === 1 ? 'waits' : 'wait'}`);
    const paused = s.paused ? ` ${fmt.n(s.paused)} ${s.paused === 1 ? 'was' : 'were'} paused for a decision: ${fmt.list(parts)}.` : '';
    const failed = s.failed ? ` ${fmt.plural(s.failed, 'run')} failed.` : '';
    const pending = s.arrived < s.days ? ` ${fmt.plural(s.days - s.arrived, 'day')} had not arrived.` : '';
    return `${own}${paused}${failed}${pending}`;
  }

  /** A month beside the one before it (the app's againstSaid and againstWay). */
  function against(prev, cur, prevName) {
    if (!prev || !prev.arrived || !cur.arrived) return { said: null, way: null };
    const d = cur.attention / cur.arrived - prev.attention / prev.arrived;
    const word = Math.abs(d) < 0.02 ? 'about the same as' : d < 0 ? 'fewer than' : 'more than';
    return {
      said: `${fmt.n(cur.attention)} of ${fmt.plural(cur.arrived, 'day')} needed a look, ${word} ${prevName} (${fmt.n(prev.attention)} of ${fmt.n(prev.arrived)}).`,
      way: Math.abs(d) < 0.02 ? 'same' : d < 0 ? 'better' : 'worse',
    };
  }

  /** A score over the days it was published (the app's scoreRead and readSaid). */
  function scoreRead(points) {
    const known = points.filter((p) => p.score !== null && p.score !== undefined);
    if (!known.length) return null;
    const first = known[0], last = known[known.length - 1];
    let biggest = null;
    for (let i = 1; i < known.length; i++) {
      const d = known[i].score - known[i - 1].score;
      if (!biggest || Math.abs(d) > Math.abs(biggest.delta)) biggest = { day: known[i].day, from: known[i - 1].day, delta: d };
    }
    const scores = known.map((p) => p.score);
    const delta = last.score - first.score;
    const r = { first, last, delta, low: Math.min(...scores), high: Math.max(...scores), days: known.length, biggest, verdict: Math.abs(delta) < 0.5 ? 'steady' : delta > 0 ? 'up' : 'down' };
    const span = `from ${fmt.day(first.day)} to ${fmt.day(last.day)}`;
    r.said = r.days < 2 ? `One day published so far: ${last.score.toFixed(1)} on ${fmt.day(last.day)}.`
      : r.verdict === 'steady' ? `Steady: between ${r.low.toFixed(1)} and ${r.high.toFixed(1)} over ${fmt.plural(r.days, 'day')} published, ${fmt.signed(delta)} ${span}.`
      : `${r.verdict === 'up' ? 'Up' : 'Down'} ${Math.abs(delta).toFixed(1)} points ${span}: ${first.score.toFixed(1)} to ${last.score.toFixed(1)}, over ${fmt.plural(r.days, 'day')} published.`;
    r.head = `${last.score.toFixed(1)} of 100 on ${fmt.day(last.day)}`;
    return r;
  }

  /** What moved between two days' counts, the biggest change first (the app's moversOf). */
  function moversOf(from, to, top) {
    const ids = uniq(Object.keys(from).concat(Object.keys(to)));
    return ids.map((id) => ({ id, from: from[id] || 0, to: to[id] || 0, delta: (to[id] || 0) - (from[id] || 0) }))
      .filter((m) => m.delta !== 0)
      .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
      .slice(0, top || Infinity);
  }

  // ================================================================================================== the data ====

  /** Give the engine its data. The page needs no call: window.DATA is taken at first use. */
  State.load = function (data) {
    if (!data || !data.meta || !data.days) throw new Error('State.load: this is not the data of app/js/data.js');
    DATA = data;
    ix = { at: {}, day: {}, file: {}, output: {}, flow: {}, person: {}, change: {}, event: {}, node: {}, byDay: {} };
    data.meta.days.forEach((d, i) => { ix.at[d] = i; });
    data.days.forEach((d) => { ix.day[d.d] = d; });
    data.files.forEach((f) => { ix.file[f.id] = f; });
    data.days.forEach((d) => { if (d.cause && d.cause.human && !d.cause.app) { d.cause.app = d.cause.human; d.cause.human = plainCause(d.cause.human); } });   // the app's own sentence is kept as `app`
    plainLearnedWords(data);
    data.outputs.forEach((o) => { ix.output[o.id] = o; });
    data.flows.forEach((f) => { ix.flow[f.id] = f; });
    data.flow.people.forEach((p) => { ix.person[p.id] = p; });
    data.changes.forEach((c) => { ix.change[c.id] = c; });
    data.events.forEach((e) => { ix.event[e.id] = e; });
    Object.keys(data.canvas).forEach((level) => {
      data.canvas[level].nodes.forEach((n) => { if (n.kind !== 'flow' && !ix.node[n.id]) ix.node[n.id] = { level, node: n }; });
    });
    ix.moments = recordMoments();
    ix.moments.forEach((m) => { if (m.ofDay) (ix.byDay[m.day] = ix.byDay[m.day] || []).push(m); });
    S = null;
    return State;
  };

  function need() {
    if (!DATA) {
      if (!root.DATA) throw new Error('State: no data. Load app/js/data.js before state.js, or call State.load(DATA).');
      State.load(root.DATA);
    }
    if (!S) start(addressName());
  }

  /** The scenario the address names, where there is an address: the one thing read from outside. */
  function addressName() {
    const loc = root.location;
    return loc && typeof loc.hash === 'string' ? decodeURIComponent(loc.hash.replace(/^#/, '')).trim() : '';
  }

  const dayIx = (d) => ix.at[d];
  const levelOfFlow = (flow) => (flow === '' ? 'top' : flow);
  const catalogued = (id) => DATA.catalogue.find((c) => c.id === id) || null;
  const flowName = (id) => (ix.flow[id] ? ix.flow[id].name : catalogued(id) ? catalogued(id).name : id);
  const person = (id) => { const p = ix.person[id]; return p ? { id: p.id, name: p.name, role: p.role } : { id, name: id, role: '' }; };

  /** A day as text that is a real day ('2024-03-27'), and a month ('2024-03'): what a selector takes; anything else is not one. */
  const isDay = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(Date.parse(`${d}T00:00:00Z`)) && date.add(d, 0) === d;
  const isMonth = (m) => typeof m === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(m);

  /** A description as the product words it: no decision numbers, and "data model" where the app's files say ontology. */
  const plainAbout = (s) => String(s || '').replace(/\s*\(ADR \d+\)/g, '').replace(/\bontology\b/g, 'data model');

  /** A dataset's name for people: a file's own name, a flow's, a file's checked or filled rows by the file's name
   * ("WAF checked"), else its id in words ("Platform impact"). */
  function nameOf(id) {
    if (!id) return '';
    if (ix.file[id]) return ix.file[id].name;
    if (id.indexOf('flow:') === 0) return flowName(id.slice(5));
    const part = /^(.+)_(checked|filled)$/.exec(id);
    if (part && ix.file[part[1]]) return `${ix.file[part[1]].name} ${part[2]}`;
    return cap(id.replace(/_/g, ' '));
  }
  /** A dataset's short name, for a small room: the one the flow's display file gives a file (DATA.files[].short), else
   * its name whole (nameOf). Nothing is shortened here: a short name the record does not have is not invented. */
  function shortOf(id) {
    if (!id) return '';
    if (ix.file[id] && ix.file[id].short) return ix.file[id].short;
    return nameOf(id);
  }

  /** An app sentence with the ids it names said as names: "Held by Access reviews and 1 more". */
  function plainText(text, ids) {
    let out = text;
    (ids || []).forEach((id) => { out = out.split(id).join(nameOf(id)); });
    return out;
  }

  /** A column by its name: the named dataset's own where it has one, else the first file's that has it. */
  function columnNamed(name, datasetName) {
    const own = DATA.files.find((f) => f.name === datasetName);
    const has = (f) => (f.columns || []).find((c) => c.name === name);
    return (own && has(own)) || DATA.files.map(has).find(Boolean) || null;
  }

  /**
   * A learned test's finding in plain words (ruling 4 of the page's first round): no score, no "AUC", no parenthesis of
   * column names. The record says "Rows unlike earlier days: AUC 0.71" and "Unlike any day: hosting cloud with lifecycle
   * build"; the screen says "Rows look unlike earlier days" and "The day as a whole looks unlike earlier days". The
   * picture carries the number (State.learned's numbers). A sentence of any other kind is returned as it is.
   */
  const LEARNED_SAID = { classifier: 'Rows look unlike earlier days', forest: 'The day as a whole looks unlike earlier days' };
  const isApartSaid = (s) => /^Rows (look )?unlike earlier days/i.test(String(s || ''));
  const isWholeSaid = (s) => /^Unlike any day|^The day as a whole looks unlike/i.test(String(s || ''));
  function plainLearned(text) {
    if (typeof text !== 'string') return text;
    const cut = text.indexOf(': ');
    // "Findings: rows unlike earlier days (AUC 0.71)", "CMDB: unlike any day before (hosting cloud …)"
    const who = cut < 0 ? '' : text.slice(0, cut), rest = cut < 0 ? text : text.slice(cut + 2);
    if (who && /^rows unlike earlier days\b/i.test(rest)) return `${who}: ${lowerFirst(LEARNED_SAID.classifier)}`;
    if (who && /^unlike any day before\b/i.test(rest)) return `${who}: ${lowerFirst(LEARNED_SAID.forest)}`;
    // "Rows unlike earlier days: AUC 0.71", "Unlike any day: status pass"
    if (/^Rows unlike earlier days(:|$)/.test(text)) return LEARNED_SAID.classifier;
    if (/^Unlike any day(:|$)/.test(text)) return LEARNED_SAID.forest;
    // a day's line: "Tue Mar 19: 19,292 results, unusual: findings: Rows unlike earlier days: AUC 0.71"
    return text.replace(/Rows unlike earlier days: [^;]*$/, LEARNED_SAID.classifier).replace(/Unlike any day: [^;]*$/, LEARNED_SAID.forest);
  }
  /** Every sentence of the record a screen may show about a learned test, said plainly once, at load; the record's own
   *  words are kept beside it as `app` where a finding had none. */
  function plainLearnedWords(data) {
    const finding = (f) => {
      if (!f || typeof f.said !== 'string') return;
      const plain = plainLearned(f.said);
      if (plain !== f.said) { if (!f.app) f.app = f.said; f.said = plain; }
      if (f.numbers && f.numbers.cause) finding(f.numbers.cause);
      ((f.numbers && f.numbers.also) || []).forEach(finding);
    };
    data.days.forEach((d) => {
      if (typeof d.line === 'string') d.line = plainLearned(d.line);
      if (d.cause) { d.cause.said = plainLearned(d.cause.said); d.cause.human = plainLearned(d.cause.human); }
      (d.held || []).forEach(finding);
      (d.unusual || []).forEach(finding);
    });
    data.files.forEach((f) => Object.keys(f.found || {}).forEach((d) => (f.found[d] || []).forEach(finding)));
  }

  /**
   * A cause in people's words. The app's own sentence names a column and a value as the data has them
   * ("Backups: last_state COMPLETED on 64% of rows"); this says them as the data model titles them
   * ("Backups: last job Completed on 64% of rows"). A sentence it does not know is returned as it is.
   */
  function plainCause(text) {
    if (!text) return text;
    const cut = text.indexOf(': ');
    const who = cut < 0 ? '' : text.slice(0, cut), rest = cut < 0 ? text : text.slice(cut + 2);
    const valueOf = (col, value) => (value === 'blank' ? 'blank' : (col.labels && col.labels[value]) || value);
    const pair = (name, value) => {
      const col = columnNamed(name, who);
      if (!col || !col.title) return null;
      const title = lowerFirst(col.title), label = valueOf(col, value);
      return label.toLowerCase().indexOf(title.toLowerCase()) >= 0 ? label.replace(',', '') : `${title} ${label}`;
    };
    let said = rest;
    const lead = /^([a-z][a-z0-9_]*) (\S+) (on [\d.,]+% of rows.*|up \d.*|down \d.*|almost gone.*|isn’t in the data model.*)$/.exec(rest);
    const inBrackets = /^(.*\()([a-z][a-z0-9_]*) (\S+)(\))$/.exec(rest);
    const rule = /^(.* the rule )([a-z][a-z0-9_]*)$/.exec(rest);
    if (lead && pair(lead[1], lead[2])) said = `${pair(lead[1], lead[2])} ${lead[3]}`;
    else if (inBrackets && pair(inBrackets[2], inBrackets[3])) said = `${inBrackets[1]}${pair(inBrackets[2], inBrackets[3])}${inBrackets[4]}`;
    else if (rule) said = `${rule[1]}“${rule[2].replace(/_/g, ' ')}”`;
    return cut < 0 ? said : `${who}: ${said}`;
  }

  // Every recorded thing with its time, in order: a day's files arriving, a file sent again, a decision, a day run
  // again or restated, a rule change written down or agreed to, an event written down.
  function recordMoments() {
    const out = [];
    DATA.days.forEach((day) => {
      day.timeline.forEach((item, k) => {
        const st = (day.states || []).find((s) => ms(s.at) === ms(item.at));
        const state = st ? { outcome: st.outcome, how: st.how || null }
          : k === 0 ? { outcome: day.states ? day.states[0].outcome : day.outcome, how: day.states ? null : day.how || null }
          : item.kind === 'sent' ? { outcome: 'waiting', how: null }      // "A later file waits for a decision"
          : null;
        out.push({ id: `${day.d}/${k}`, at: ms(item.at), day: day.d, ofDay: true, kind: k === 0 ? 'arrive' : item.kind, item, state });
      });
    });
    DATA.changes.forEach((c) => {
      out.push({ id: `change/${c.id}`, at: ms(c.recorded), day: date.of(c.recorded), kind: 'change', change: c.id });
      (c.agreed || []).forEach((a) => {
        if (ms(a.at) > ms(c.recorded)) out.push({ id: `agreed/${c.id}/${a.by}`, at: ms(a.at), day: date.of(a.at), kind: 'agreed', change: c.id, by: a.by });
      });
    });
    DATA.events.forEach((e) => { out.push({ id: `event/${e.id}`, at: ms(e.recorded), day: date.of(e.recorded), kind: 'event', event: e.id }); });
    return out.map((m, i) => Object.assign(m, { order: i })).sort((a, b) => a.at - b.at || a.order - b.order);
  }

  // ================================================================================================= scenarios ====

  // The calm recent day of the three "new" scenarios is Tue Mar 26: the latest day that went out on its own with
  // nothing waiting anywhere (Wed Mar 27 waits from then on).
  const SCENARIOS = [
    { id: 'today-empty', now: '2024-03-27T05:40:00Z', title: 'A file arrived empty', journeys: ['B1', 'C4'],
      said: 'Wed Mar 27, 05:40 UTC. Access reviews arrived empty: the day is paused and waits.' },
    { id: 'today-mislabel', now: '2024-03-11T08:00:00Z', title: 'A file is mislabelled', journeys: ['B2'],
      said: 'Mon Mar 11, 08:00 UTC. Backups as it first arrived, held. The fill and the corrected file are still to come.' },
    { id: 'today-shift', now: '2024-03-05T08:25:00Z', title: 'Paused, and the data is fine', journeys: ['B3'],
      said: 'Tue Mar 5, 08:25 UTC. A planned migration moved a third of the logging file: a learned check holds the day.' },
    { id: 'today-rule', now: '2024-03-22T16:00:00Z', title: 'A rule is about to change', journeys: ['B4'],
      said: 'Fri Mar 22, 16:00 UTC. Nothing is paused. The WAF band is to be tightened from Mon Mar 25.' },
    { id: 'month-end', now: null, title: 'March is complete', journeys: ['C1', 'C2', 'C3'],
      said: 'Mon Apr 1, 08:00 UTC, the record’s own now. March is complete; Wed Mar 27 still waits.' },
    { id: 'new-catalogue', now: '2024-03-26T09:00:00Z', title: 'A new flow, made already', journeys: ['A1'],
      said: 'Tue Mar 26, 09:00 UTC, a calm day: every file arrived and went out on its own. A flow is added from the catalogue.' },
    { id: 'new-files', now: '2024-03-26T09:00:00Z', title: 'A new flow, from files', journeys: ['A2'],
      said: 'Tue Mar 26, 09:00 UTC, a calm day. A flow is built from three files.' },
    { id: 'new-mismatch', now: '2024-03-26T09:00:00Z', title: 'Something is off while building', journeys: ['A3'],
      said: 'Tue Mar 26, 09:00 UTC, a calm day. One file’s key column has another name, and one proposed check is too tight.' },
  ];
  const DEFAULT_SCENARIO = 'today-empty';

  const scenarioOf = (name) => SCENARIOS.find((s) => s.id === name) || SCENARIOS.find((s) => s.id === DEFAULT_SCENARIO);
  const nowOf = (scn) => scn.now || DATA.flow.now;

  function start(name) {
    const scn = scenarioOf(name);
    S = {
      scenario: scn.id,
      nowMs: ms(nowOf(scn)),
      who: 'owner',
      dropped: {},     // ids of recorded moments the session's own acts took the place of
      own: [],         // what the session did to a day: { id, at, day, kind, state, item }
      log: [],         // the session's record entries, oldest first
      changes: [],     // rule changes made here
      levels: [],      // new levels accepted here: { file, from }
      flows: [],       // catalogue flows added here: { id, at }
      notes: [],       // where the session left the record's path
      cancelled: {},   // days whose recorded hold fell away here: { [day]: { file, from, why } } (see stopPausing)
      build: null,     // the new flow being built
      n: 0,
      undo: [],        // what the session was before each act: { token, snap }
    };
    return S;
  }

  /** Start a scenario (the default where the name is unknown): the session begins again. */
  State.start = function (name) {
    if (!DATA) { if (!root.DATA) throw new Error('State.start: no data yet'); State.load(root.DATA); }
    start(name);
    emit({ type: 'start', scenario: S.scenario });
    return State.scenario();
  };

  /** Every scenario: [{ id, title, said, today, now, journeys }]. */
  State.scenarios = function () {
    need();
    return SCENARIOS.map((s) => ({ id: s.id, title: s.title, said: s.said, today: date.of(nowOf(s)), now: iso(ms(nowOf(s))), journeys: s.journeys.slice() }));
  };

  /** The scenario running: { id, title, said, today, now, journeys }; today and now move with State.advance(). */
  State.scenario = function () {
    need();
    const s = scenarioOf(S.scenario);
    return { id: s.id, title: s.title, said: s.said, today: todayD(), now: iso(S.nowMs), journeys: s.journeys.slice() };
  };

  const todayD = () => date.of(iso(S.nowMs));
  State.now = function () { need(); return iso(S.nowMs); };

  // ===================================================================================================== events ====

  const listeners = [];

  /** Hear every change: State.on('change', fn). fn gets { type, ... }. Returns the function that stops it. */
  State.on = function (event, fn) {
    if (event !== 'change' || typeof fn !== 'function') return function () {};
    listeners.push(fn);
    return function () { const i = listeners.indexOf(fn); if (i >= 0) listeners.splice(i, 1); };
  };
  function emit(change) {
    listeners.slice().forEach((fn) => { try { fn(change); } catch (e) { if (typeof console !== 'undefined') console.error('[State] listener:', e); } });
  }

  // ====================================================================================================== people ====

  /** The person acting: { id, name, role, may }. may is what they may decide on a paused day. */
  State.who = function () { need(); const p = ix.person[S.who]; return { id: p.id, name: p.name, role: p.role, may: p.may.slice() }; };
  /** Everyone the record names. */
  State.people = function () { need(); return DATA.flow.people.map((p) => ({ id: p.id, name: p.name, role: p.role, owner: !!p.owner, may: p.may.slice(), acting: p.id === S.who })); };
  /** Act as someone else ('owner', 'ciso'): { ok, who }. */
  State.actAs = function (id) {
    need();
    if (!ix.person[id]) return refuse(`The record names no ${id}`);
    S.who = id;
    emit({ type: 'actAs', who: id });
    return { ok: true, who: State.who() };
  };

  // ============================================================================================ undo, and the log ====

  // What an act changes, and so what undo puts back. Not who is acting (State.actAs is no act: taking a decision back
  // must not switch the person), not the flow being built (a draft is changed in the builder, never by an undo made
  // elsewhere), and not the count the tokens are made from (a token is never used twice).
  const SNAP = ['nowMs', 'dropped', 'own', 'log', 'changes', 'levels', 'flows', 'notes', 'cancelled'];

  function snapshot() {
    const snap = {};
    SNAP.forEach((k) => { snap[k] = clone(S[k]); });
    S.n += 1;
    const token = `act-${S.n}`;
    S.undo.push({ token, snap });
    if (S.undo.length > 30) S.undo.shift();
    return token;
  }

  /** Take back the last act (or the one a token names, while nothing has happened since). */
  State.undo = function (token) {
    need();
    const last = S.undo[S.undo.length - 1];
    if (!last) return refuse('Nothing to take back');
    if (token && last.token !== token) return refuse('Something has happened since: it can no longer be taken back');
    S.undo.pop();
    SNAP.forEach((k) => { S[k] = last.snap[k]; });
    if (S.build && S.build.day > todayD()) S.build = null;      // a draft begun on a day that is now still to come goes with it
    // a save the record no longer has is to do again
    if (S.build && S.build.saved && !S.log.some((e) => e.saved === S.build.name)) S.build.saved = false;
    emit({ type: 'undo', token: last.token });
    return { ok: true, token: last.token };
  };

  /** Put an entry into the session's record: who, when, what, why. */
  function log(kind, text, more) {
    const who = person((more && more.who) || S.who);
    const entry = Object.assign({ id: `session/${S.log.length + 1}`, at: iso(S.nowMs), when: fmt.moment(iso(S.nowMs)), kind, who, text, session: true }, more || {});
    entry.who = who;
    S.log.push(entry);
    return clone(entry);
  }

  // ============================================================================ a day, as known at the clock ====

  const wordOf = (outcome) => (outcome === 'toCome' ? 'To come' : DATA.words.outcome[outcome] || '');
  const DECIDES = { decided: true, restated: true, noted: true };

  /**
   * A day of the record as this session has it. One thing can differ: a hold that fell away because the session
   * accepted a new level a day before the record did (stopPausing). That day then arrives and goes out, as inferred.
   */
  function recOf(d) {
    const rec = ix.day[d] || null;
    if (!rec || !S.cancelled[d]) return rec;
    const un = rec.unusual || [];
    const lead = un[0] || null;
    const arrived = rec.timeline[0].text.split('. ')[0];          // "20 files arrived"
    return Object.assign({}, rec, {
      outcome: un.length ? 'unusual' : 'normal', how: undefined, word: un.length ? 'Unusual' : undefined,
      cause: lead ? { of: lead.of, file: lead.kind === 'file' ? lead.of : lead.on, flow: lead.flow, said: lead.said, human: plainCause(`${nameOf(lead.on || lead.of)}: ${lowerFirst(lead.said)}`), more: un.length - 1 } : undefined,
      held: [], waited: undefined, sheet: undefined, states: undefined, versions: undefined,
      timeline: [un.length
        ? { at: rec.arrived, kind: 'published', tone: 'ok', text: `${arrived}. Published, with something unusual in ${un.length === 1 ? un[0].of : `${un.length} datasets`}.`, unusualIn: un.map((u) => u.of) }
        : { at: rec.arrived, kind: 'published', tone: 'ok', text: `${arrived} and every check passed. Published.` }],
    });
  }

  /** A recorded moment as this session has it: the arrival of a day whose hold fell away is an ordinary arrival. */
  function seen(m) {
    if (m.kind !== 'arrive' || !S.cancelled[m.day]) return m;
    const rec = recOf(m.day);
    return Object.assign({}, m, { item: rec.timeline[0], state: { outcome: rec.outcome, how: null } });
  }

  /** What has happened to a day by now: the record's moments up to the clock, then the session's own, in time. */
  function momentsOf(d) {
    const rec = (ix.byDay[d] || []).filter((m) => m.at <= S.nowMs && !S.dropped[m.id]).map(seen);
    return rec.concat(S.own.filter((m) => m.day === d)).sort((a, b) => a.at - b.at);
  }

  /** A day in short: what it came to, as known now. Every list of days is made of these. */
  function dayKnown(d) {
    const rec = ix.day[d] || null;
    const base = { d, wd: fmt.wd(d).split(' ')[0], dom: Number(d.slice(8)), label: fmt.day(d), short: fmt.dayShort(d), isToday: d === todayD(), named: null, holiday: false };
    const named = DATA.flow.named.find((n) => n.d === d);
    if (named) { base.named = named.name; if (named.holiday) base.holiday = true; }
    // every field is there on every day, whatever became of it: null (or false) where it has nothing to say
    const put = (outcome, more, flag) => Object.assign(base, { outcome, how: null, word: wordOf(outcome), mark: '', tone: TONE[outcome] || '', said: outcomeSaid(outcome), needs: false, noted: false, holds: false, out: false, arrived: null,
      toCome: false, nothing: false, waitsFor: null, since: null }, more || {}, flag || {});
    if (d > todayD()) return put('toCome', { toCome: true });
    const list = rec ? momentsOf(d) : [];
    if (!list.length) return put('notArrived', rec ? {} : { nothing: true, said: 'Nothing has arrived.' });

    let state = null, since = null, sentAfter = false, out = false;
    list.forEach((m) => {
      if (DECIDES[m.kind]) sentAfter = false;
      if (m.kind === 'sent') sentAfter = true;
      if (m.state) {
        if (m.state.outcome === 'waiting' && (!state || state.outcome !== 'waiting')) since = m.at;
        if (PUBLISHED[m.state.outcome]) out = true;         // once out, a later file that waits takes nothing back
        state = m.state;
      }
    });
    const waitsFor = state.outcome !== 'waiting' ? null : sentAfter ? 'sent' : state.waitsFor || null;
    const how = state.outcome === 'decided' ? state.how || 'asis' : state.how || null;
    return put(state.outcome, {
      how,
      mark: state.outcome === 'decided' ? DATA.words.how[how] : state.outcome === 'normal' ? '' : wordOf(state.outcome),
      said: outcomeSaid(state.outcome, how, waitsFor),
      waitsFor,
      // a paused day stays open to a decision, also once someone has said they wait for a corrected file (noted):
      // no file may ever come, and the day must not drop out of sight
      needs: state.outcome === 'waiting',
      noted: state.outcome === 'waiting' && waitsFor === 'file',
      holds: state.outcome === 'waiting' && !out,           // what it kept back still waits
      out: out && (state.outcome === 'waiting' || !!PUBLISHED[state.outcome]),   // readers have the day, in some version
      arrived: rec.arrived,
      since: since === null ? null : iso(since),
    }, S.cancelled[d] ? illustration(S.cancelled[d].why) : {});
  }

  /** The latest day readers have got, on or before a day: the last one that went out, as known now. A day whose
   * corrected file still waits for a decision counts where an earlier version of it went out. */
  function latestPublished(onOrBefore) {
    let d = onOrBefore;
    while (d >= DATA.flow.first) {
      if (dayKnown(d).out) return d;
      d = date.add(d, -1);
    }
    return null;
  }

  /** The first day after a day that readers have got, as known now: from then on readers have moved on from it. */
  function nextPublished(after) {
    const today = todayD();
    for (let d = date.add(after, 1); d <= today && d <= DATA.flow.last; d = date.add(d, 1)) if (dayKnown(d).out) return d;
    return null;
  }

  /**
   * The day the page is about where none is named: today, or the latest day whose files have arrived where today's
   * have not (Mon Apr 1, the record's now, has none: its page is about Sun Mar 31).
   */
  function shownDay() {
    const t = todayD();
    for (let i = DATA.meta.days.length - 1; i >= 0; i--) {
      const d = DATA.meta.days[i];
      if (d <= t && momentsOf(d).length) return d;
    }
    return t;
  }
  const dayArg = (d) => (isDay(d) ? d : shownDay());
  const monthArg = (ym) => (isMonth(ym) ? ym : monthNow());

  /**
   * The finding that leads a day, for people. `file` is a file's id, or null where the cause is a step or a published
   * table (Thu Mar 7: Platform impact): never an id State.file() cannot answer for. `kind` says which it is, `id` names
   * it, and `subject` is what App.openPanel takes to open it on its day.
   */
  const causeOf = (rec) => {
    if (!rec || !rec.cause) return null;
    const c = rec.cause;
    const isFile = !!c.file && !!ix.file[c.file];
    const id = isFile ? c.file : c.file || c.of;
    const kind = isFile ? 'file' : ix.output[id] ? 'output' : 'step';
    return { of: c.of, file: isFile ? c.file : null, kind, id, name: nameOf(id), short: shortOf(id), flow: c.flow, flowName: flowName(c.flow), said: c.said, human: humanOf(rec), more: c.more || 0,
      brief: briefOf(rec, id), subject: { kind, id, date: rec.d } };
  };
  /**
   * A day's cause as one sentence: the record's, except where its file's values went to nothing and came back spelled
   * another way (ruling 20): that is said, not the fall ("Findings: status arrived in capitals").
   */
  function humanOf(rec) {
    const c = rec.cause;
    const ren = c.file && ix.file[c.file] ? renamedLead(rec, c.file) : null;
    return ren ? `${nameOf(c.file)}: ${lowerFirst(ren.title)} arrived ${ren.said}` : c.human;
  }

  /**
   * A cause said short, for the second half of a headline (rulings 5 of the page's second round): what moved and which
   * way, at most six words and one number; the picture has the rest. A share off its range is its value's name and how
   * far it stands outside the range, in points ("Backups: Completed down 30 points", from the record's unrounded share
   * and the nearer edge of its usual); a rule broken, its rule ("Org units: rule “one root” broken"); a learned test,
   * what it found ("CMDB: day unlike earlier days"); anything already short ("Access reviews arrived empty",
   * "TLS: 815 apps repeat a key") the record's own words. Never a figure the record does not hold.
   */
  const BRIEF_WORDS = 6;
  /** A whole-day score over its cut by less than this (half of the hundredth it is told at) is a hair over. */
  const HAIR = 0.005;
  const plainLabel = (t) => String(t || '').replace(/[,\s]+/g, ' ').trim().toLowerCase();
  const briefFits = (t) => { const toks = String(t).split(/\s+/).filter(Boolean); return toks.filter((x) => !/^[\d.,%–-]+$/.test(x)).length <= BRIEF_WORDS && toks.filter((x) => /\d/.test(x)).length <= 1; };

  // ------------------------------------------------------------------ values written another way (round 5, ruling 20) ----

  /** Two spellings of one value: the same once case and the spaces around it are put aside. */
  const spelledAlike = (a, b) => a !== b && String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
  /** How a share of rows may differ between two spellings of one value and still be read as the same rows. */
  const TWIN_SHARE = 0.02;
  /**
   * The values seen on one side only, each matched to the value it spells another way on the other side, carrying
   * about the same share of rows: [{ from, to, share, usual }], `to` the spelling seen on one side only (its share
   * there), `from` its twin (its share on the other side). Null unless every value of `only` has such a twin. Both
   * lists are [{ value, share }]. The one test behind "in capitals": State.apart's odd comparison day, State.apart's
   * reading of a day's own new values, and a day whose values went to nothing and came back spelled another way.
   */
  function twinsOf(only, other) {
    if (!only.length) return null;
    const pairs = only.map((v) => {
      const twin = other.find((w) => spelledAlike(w.value, v.value) && Math.abs((w.share || 0) - (v.share || 0)) <= TWIN_SHARE);
      return twin ? { from: twin.value, to: v.value, share: v.share, usual: twin.share } : null;
    });
    return pairs.every(Boolean) ? pairs : null;
  }
  /** How the new spellings differ from the old, in three words at most: "in capitals", "in small letters", "with stray spaces". */
  function spellingSaid(pairs) {
    const tos = pairs.map((p) => String(p.to));
    if (pairs.every((p) => String(p.to).trim() === String(p.from).trim())) return 'with stray spaces';
    if (tos.every((v) => v === v.toUpperCase() && v !== v.toLowerCase())) return 'in capitals';
    if (tos.every((v) => v === v.toLowerCase())) return 'in small letters';
    return 'in another case';
  }

  /**
   * A share finding whose values went to nothing and came back the same day spelled another way (Tue Feb 20: Findings'
   * statuses arrived in capitals). From the day's own values (the counts State.file's values are drawn from): every value of the finding's column that
   * arrived that day and was never seen on an earlier day of the record is one that went to nothing, spelled another
   * way, on about the same share of rows; and the finding's own value is among those that went. Null otherwise.
   * { column, title, said ("in capitals"), reading ("status in capitals"), pairs: [{ from, to, label, share, usual }] },
   * `share` the new spelling's share that day, `usual` the old one's usual share (the middle of its last 28 days).
   */
  function renamedOf(id, d, column, value) {
    const f = ix.file[id], i = dayIx(d);
    if (!f || i === undefined || !column || !f.values || !f.values[column]) return null;
    // each value's count and share that day and its usual share over the 28 days before (valueOver: State.file's last28)
    const counts = f.values[column];
    const col = Object.keys(counts).map((value) => Object.assign({ value }, valueOver(f, column, value, i)));
    const neverBefore = (v) => counts[v].slice(0, i).every((n) => !n);
    const mid = (u) => (Array.isArray(u) ? (u[0] + u[1]) / 2 : 0);
    const gone = col.filter((x) => x.n === 0 && Array.isArray(x.usual) && x.usual[1] > 0).map((x) => ({ value: x.value, share: mid(x.usual) }));
    const arrived = col.filter((x) => x.n > 0 && neverBefore(x.value)).map((x) => ({ value: x.value, share: x.share }));
    const pairs = twinsOf(arrived, gone);
    if (!pairs || (value !== undefined && value !== null && !pairs.some((p) => p.from === value))) return null;
    const said = spellingSaid(pairs);
    const title = columnTitle(id, column);
    return { column, title, said, reading: `${lowerFirst(title)} ${said}`,
      pairs: pairs.map((p) => ({ from: p.from, to: p.to, label: valueLabel(id, column, p.from), share: p.share, usual: p.usual })) };
  }
  /** The share finding a day's record leads with about a file: its column and value, or null. */
  function shareLead(rec, id) {
    const all = rec ? (rec.held || []).concat(rec.unusual || []) : [];
    for (const x of all) {
      if (!((x.kind === 'file' && x.of === id) || x.on === id) || !x.numbers) continue;
      const n = x.numbers;
      if (n.part && n.part.did === 'vanished') return { column: n.part.column, value: n.part.value };
      if (n.cause && n.cause.check === 'shares' && n.cause.scale === 'share') return { column: (n.cause.columns || [])[0], value: (n.cause.values || [])[0] };
      return null;
    }
    return null;
  }
  /** A day's file whose share finding is values spelled another way: renamedOf for the finding the record leads with. */
  function renamedLead(rec, id) {
    const s = rec && ix.file[id] ? shareLead(rec, id) : null;
    return s ? renamedOf(id, rec.d, s.column, s.value) : null;
  }

  function briefOf(rec, id) {
    const c = rec.cause, name = nameOf(id), human = String(c.human || '');
    // values that went to nothing and came back spelled another way: what happened, not the fall ("Findings: status in capitals")
    const ren = renamedLead(rec, id);
    if (ren) {
      const said = `${name}: ${ren.reading}`;
      return briefFits(said) ? said : `${name}: values ${ren.said}`;
    }
    const about = (x) => x.of === c.of || (c.file && (x.of === c.file || x.on === c.file));
    const lead = (rec.held || []).concat(rec.unusual || []).find((x) => about(x) && x.numbers && x.numbers.cause) || null;
    const n = lead ? lead.numbers.cause : null;
    if (n && n.scale === 'share' && typeof n.value === 'number' && n.usual && (n.values || []).length && (n.value < n.usual[0] || n.value > n.usual[1])) {
      const f = ix.file[id], col = f && (f.columns || []).find((x) => x.name === (n.columns || [])[0]);
      const raw = n.values[0];
      const label = raw === 'blank' || raw === '(blank)' ? 'blank' : (col && col.labels && col.labels[raw]) || raw;
      const below = n.value < n.usual[0], pts = Math.abs(n.value - (below ? n.usual[0] : n.usual[1])) * 100;
      const by = pts < 0.05 ? `just ${below ? 'under' : 'over'} usual` : `${below ? 'down' : 'up'} ${pts >= 10 ? fmt.n(Math.round(pts)) : fmt.n1(pts)} ${Math.round(pts * 10) === 10 ? 'point' : 'points'}`;
      const said = `${name}: ${label} ${by}`;
      if (briefFits(said)) return said;
    }
    // a share said as a relative rise ("Logging: Log pipeline east up 60%"): in points, as its picture draws it, from the
    // file's own values that day (State.file's, the share against its usual)
    const rel = /^(.*?): (.+) (up|down) \d+%$/.exec(human);
    if (rel && ix.file[id]) {
      let v = null;
      try { (State.file(id, rec.d).values || []).forEach((col) => col.values.forEach((x) => { if (!v && plainLabel(x.label) === plainLabel(rel[2]) && x.share !== null && x.usual) v = x; })); } catch (e) { v = null; }
      if (v && (v.share < v.usual[0] || v.share > v.usual[1])) {
        const below = v.share < v.usual[0], pts = Math.abs(v.share - (below ? v.usual[0] : v.usual[1])) * 100;
        // the value by the name its picture draws (a label of twelve letters or fewer, else the value itself: "log-east")
        const said = `${rel[1]}: ${String(v.label || '').length <= 12 || !v.value ? v.label : v.value} ${below ? 'down' : 'up'} ${pts >= 10 ? fmt.n(Math.round(pts)) : fmt.n1(pts)} points`;
        if (pts >= 0.05 && briefFits(said)) return said;
      }
    }
    const rule = /^(.*?): [\d,]+ rows? breaks? the rule (“[^”]+”)$/.exec(human);
    if (rule) return `${rule[1]}: rule ${rule[2]} broken`;
    // a learned test said by what the record reads of it (round 5 ruling 3): the told-apart test by State.apart's own
    // reading ("Findings: compared with a day in capitals"), the whole-day test that stood a hair over its cut (closer
    // than its score is told at, two places) as just that; else what it found, as before
    if (/: the day as a whole looks unlike earlier days$/i.test(human)) {
      const n = ix.file[id] ? learnedNumbers(id, 'forest', dayIx(rec.d)) : null;
      if (n && typeof n.over === 'number' && n.over >= 0 && n.over < HAIR) return `${name}: a hair over its line`;
      return `${name}: day unlike earlier days`;
    }
    if (/: rows look unlike earlier days$/i.test(human)) {
      let a = null;
      try { a = ix.file[id] ? State.apart(rec.d, id) : null; } catch (e) { a = null; }
      if (a && a.reading && a.reading.head && briefFits(a.reading.said)) return a.reading.head;
      return `${name}: rows unlike earlier days`;
    }
    const undeclared = /^(.*?): \w+ (\S+) isn’t in the data model$/.exec(human);
    if (undeclared) return `${undeclared[1]}: ${undeclared[2]} not declared`;
    const counted = /^([^:]+: [^:\d]+): [^:]*\d[^:]*$/.exec(human);         // "Requirements: more mappings: 60 (+5%)": the words, the picture the figures
    if (counted && briefFits(counted[1])) return counted[1];
    return briefFits(human) ? human : name + ': off its usual';
  }

  /**
   * A cell's hint for colour. Rose is only for what waits now: a file, flow or step that held its day reads `bad` while
   * the day still waits for a decision, `ok` once the day is decided (as the day itself does), `muted` where the day
   * was kept back. Its state stays `held`: its check did hold the day.
   */
  function toneOn(state, k) {
    if (state !== 'held' && state !== 'refused' && state !== 'waiting') return CELL_TONE[state] || '';
    return k.outcome === 'waiting' ? 'bad' : k.outcome === 'kept' ? 'muted' : 'ok';
  }

  /** The days that wait for a decision now, the oldest first. */
  function waitingDays() {
    return DATA.meta.days.filter((d) => d <= todayD()).map(dayKnown).filter((k) => k.needs);
  }

  // ====================================================================================== the clock: what is to come ====

  // The engine's own short wording of a file sent again, from the sender's reason (which is kept beside it, verbatim).
  const SENT_SAID = {
    '2024-02-16/hr_org_units': 'HR runs Friday’s extract again',
    '2024-02-26/mfa': 'The MFA vendor runs Monday’s export again',
    '2024-03-11/backup_jobs': 'The backup team sends Monday’s file again',
    '2024-03-21/tls': 'The TLS team sends Thursday’s file again, the repeated rows taken out',
  };

  /** A change in plain words: "WAF holds a day when Fail is above 10% of apps (it was 15%)". */
  function changeSaid(c) {
    const b = (c.bands || [])[0];
    if (b) {
      const f = ix.file[b.file], col = f && f.columns.find((x) => x.name === b.column);
      const label = (col && col.labels && col.labels[b.value]) || b.value;
      const noun = f ? f.noun.many : 'rows';
      const name = f ? f.name : b.file;
      if (b.share[0] > 0) return `${name} holds a day when ${label} is outside ${fmt.pct(b.share[0])} to ${fmt.pct(b.share[1])} of ${noun}${b.was ? ` (it was ${fmt.pct(b.was[0])} to ${fmt.pct(b.was[1])})` : ''}`;
      return `${name} holds a day when ${label} is above ${fmt.pct(b.share[1])} of ${noun}${b.was ? ` (it was ${fmt.pct(b.was[1])})` : ''}`;
    }
    if (c.id === 'sbom-declared') return 'The catalogue’s fifteenth control, a software bill of materials, is declared';
    if ((c.edits || []).indexOf('setLink') >= 0) {
      // a relation added to the data model, as a sentence about one row: "A new relation: a unit is acted for by a person"
      const rel = DATA.model.relations.find((r) => r.since === c.from);
      const kind = (id) => DATA.model.kinds.find((x) => x.id === id);
      if (rel && kind(rel.from) && kind(rel.to)) return `A new relation: ${article(kind(rel.from).one)} ${kind(rel.from).one} is ${rel.name} ${article(kind(rel.to).one)} ${kind(rel.to).one}`;
    }
    return plainText(c.what[0], c.about || []).replace(/, on \w+ = \w+$/, '');      // the columns it joins on are the app's detail
  }

  const isQuiet = (m) => m.kind === 'arrive' && m.item.kind === 'published' && !(m.item.unusualIn || []).length;

  function laterItem(m) {
    const when = fmt.moment(iso(m.at));
    const out = { id: m.id, at: iso(m.at), when, kind: m.kind, day: m.day, dayLabel: fmt.day(m.day), quiet: isQuiet(m), why: null };
    const it = m.item || {};
    const rec = recOf(m.day);
    if (m.kind === 'arrive') {
      const un = it.unusualIn || [];
      if (it.kind === 'held') { out.text = `${out.dayLabel}’s files arrive, and ${nameOf(rec.cause.file || rec.cause.of)} pauses the day`; out.detail = humanOf(rec); }
      else if (un.length) out.text = `${out.dayLabel}’s files arrive: published, with something unusual in ${un.length === 1 ? nameOf(un[0]) : fmt.n(un.length) + ' datasets'}`;
      else out.text = `${out.dayLabel}’s files arrive and go out on their own`;
    } else if (m.kind === 'sent') {
      const file = it.files[0];
      out.text = SENT_SAID[`${m.day}/${file}`] || `${nameOf(file)} for ${out.dayLabel} is sent again`;
      out.file = file;
      out.why = it.why || null;
    } else if (m.kind === 'decided') {
      const who = person(it.by).name;
      out.text = it.option === 'fill' ? `${who} fills ${out.dayLabel} from ${fmt.day(it.fill.from)}`
        : it.option === 'dont' ? `${who} keeps ${out.dayLabel} back`
        : it.option === 'accept' ? `${who} accepts the new level of ${nameOf(it.level.file)}`
        : it.sentAgain ? `${who} publishes the file sent again for ${out.dayLabel}`
        : `${who} publishes ${out.dayLabel} as is`;
      out.who = person(it.by);
      out.why = it.why || null;
    } else if (m.kind === 'ranAgain') {
      out.text = `${out.dayLabel} is run again under the rules changed since: it would pass`;
    } else if (m.kind === 'restated') {
      out.text = `${person(it.by).name} restates ${out.dayLabel}: published under the rules changed since`;
      out.who = person(it.by);
      out.why = it.why || null;
    } else if (m.kind === 'change') {
      const c = ix.change[m.change];
      out.text = `${c.byName} writes down a change from ${fmt.day(c.from)}: ${lowerFirst(changeSaid(c))}`;
      out.who = person(c.by);
      out.why = c.why;
      out.change = c.id;
    } else if (m.kind === 'agreed') {
      out.text = `${person(m.by).name} agrees to the change`;
      out.who = person(m.by);
      out.change = m.change;
    } else if (m.kind === 'event') {
      const e = ix.event[m.event];
      out.text = `${e.byName} writes down what is going on: ${e.name}`;
      out.who = person(e.by);
      out.why = e.note;
      out.event = e.id;
    }
    out.said = `${out.text} · ${when}`;
    return out;
  }

  const queue = () => ix.moments.filter((m) => m.at > S.nowMs && !S.dropped[m.id]).map(seen);

  /**
   * What is still to come in the record, in order, in plain words:
   * [{ id, at, when, kind, day, text, said, why, quiet }]. said is "The backup team sends Monday's file again · Wed Mar
   * 13, 03:10". quiet marks a day that arrives and goes out on its own. why is the record's own reason, verbatim.
   */
  State.later = function () { need(); return queue().map(laterItem); };

  /**
   * Make the next thing happen: the clock moves to it. Quiet days on the way happen too, so one call brings the next
   * thing worth a look. { step: true } plays exactly one item; { to: id } plays through that item of State.later().
   * Returns { happened: [...], now, today, undoToken }, or null when nothing is left.
   */
  State.advance = function (opts) {
    need();
    opts = opts || {};
    const q = queue();
    if (!q.length) return null;
    let upto = opts.to ? q.findIndex((m) => m.id === opts.to) : opts.step ? 0 : q.findIndex((m) => !isQuiet(m));
    if (upto < 0) upto = opts.to ? -1 : 0;                 // only quiet days are left: the next of them
    if (upto < 0) return refuse('Nothing by that name is still to come');
    const token = snapshot();
    const happened = q.slice(0, upto + 1).map(laterItem);
    S.nowMs = lookAt(q, upto);
    const out = { ok: true, happened, now: iso(S.nowMs), today: todayD(), undoToken: token };
    emit({ type: 'advance', happened, now: out.now, today: out.today });
    return out;
  };

  const LOOK_MIN = 15, BEFORE_MIN = 5;
  /**
   * Where the clock stands once a thing has happened. A day held as it arrives, or a file sent again, asks for someone:
   * the clock goes on to when someone looks, as each scenario's own clock does. That is five minutes before the
   * record's own decision where that is the very next thing (so what is done here reads as it does in the record:
   * "3 h after it was held"), else a quarter of an hour on, and never past the next thing to come.
   */
  function lookAt(q, upto) {
    const m = q[upto];
    const asks = (m.kind === 'arrive' && m.item.kind === 'held') || m.kind === 'sent';
    if (!asks) return m.at;
    const next = q[upto + 1] || null;
    const theirs = next && next.ofDay && next.day === m.day && DECIDES[next.kind];
    let at = theirs ? next.at - BEFORE_MIN * 60000 : m.at + LOOK_MIN * 60000;
    if (next) at = Math.min(at, next.at - 60000);
    return Math.max(m.at, at);
  }

  // ==================================================================================== the landing page's facts ====

  /** Today, for the page's header: { d, label, now, time, month, scenario, who, outcome, word, tone, arrived }. */
  State.today = function () {
    need();
    const k = dayKnown(todayD());
    const shown = shownDay();
    return { d: k.d, label: k.label, wd: k.wd, short: k.short, now: iso(S.nowMs), time: fmt.time(iso(S.nowMs)), clock: `${fmt.moment(iso(S.nowMs))} UTC`,
      month: monthNow(), scenario: S.scenario, who: person(S.who), outcome: k.outcome, how: k.how, word: k.word, tone: k.tone, said: k.said, arrived: k.arrived, nothing: !!k.nothing,
      shown: { d: shown, label: fmt.day(shown), isToday: shown === k.d } };
  };

  /** The month the page opens on: today's, or the record's last where today is past it. */
  function monthNow() {
    const m = date.month(todayD());
    return DATA.flow.months.indexOf(m) >= 0 ? m : DATA.flow.months[DATA.flow.months.length - 1];
  }

  /** The catalogue flows this session has added by a day, and how many outputs there are with theirs: the one count
   * every sentence about a day's outputs uses ("11 of 42 outputs wait"). */
  const addedBy = (d) => S.flows.filter((f) => date.of(f.at) <= d).map((f) => Object.assign({ at: f.at, by: f.by }, catalogued(f.id)));
  const outputsOn = (d) => DATA.flow.counts.outputs + sum(addedBy(d).map((c) => c.gives.length));

  function waitFacts(k) {
    const rec = recOf(k.d);
    const minutes = k.since ? Math.round((S.nowMs - ms(k.since)) / 60000) : 0;
    const c = causeOf(rec);
    return {
      d: k.d, label: k.label, since: k.since, minutes, waited: `Waiting ${fmt.spanShort(minutes)}`,
      file: c ? c.file : null, name: c ? c.name : null, flow: c ? c.flow : null, flowName: c ? c.flowName : null,
      said: c ? c.said : null, human: c ? c.human : null,
      holds: k.holds, noted: k.noted, decidable: offersOf(k, rec).length > 0,
      outputs: k.holds && rec.waited ? rec.waited.n : 0, of: outputsOn(k.d),     // what still waits behind it: nothing once a version went out
      for: k.waitsFor === 'sent' ? 'a file sent again' : k.waitsFor === 'file' ? 'a corrected file' : 'a decision',
    };
  }

  /** The days that are paused now, the oldest first: [{ d, label, since, minutes, waited, file, name, human, holds, noted, outputs, of, for }]. */
  State.waiting = function () { need(); return waitingDays().map(waitFacts); };

  const HOW_SAID = { asis: 'published as is', fill: 'filled from another day', complete: 'published with the part that arrived', accepted: 'published at the new level', corrected: 'the corrected file is published', restated: 'restated and published' };

  /** What a paused day offers now, as State.day(d).choices has it: nothing where the day is not paused. */
  const offersOf = (k, rec) => (k.outcome === 'waiting' && rec ? choicesOf(k, rec, versionsOf(rec, momentsOf(k.d), k)) : []);
  const NOTHING_TO_CHOOSE = 'This day stopped at a rule of the data model, not at one file’s numbers: it goes out when the model is changed or the file is sent again.';

  /**
   * The landing page's one line: what state things are in, the cause in plain words, what waits, what readers see, and
   * the action if there is one. It is about today when today needs someone, else the oldest day still waiting, else today.
   * `headline` names the day ("Wed Mar 27 is paused"); `lead` is the same said of today as "Today" ("Today is paused"),
   * and `detail` the words to set beside it ("Access reviews arrived empty"; on a day with nothing wrong, the record's
   * own "20 files arrived and every check passed"): the two tones of the landing page's headline, never cut from one
   * sentence. `action` is null where nothing waits, and where the day that waits offers nothing to choose (`note` says why).
   */
  State.verdict = function () {
    need();
    const today = dayKnown(todayD());
    const waits = waitingDays();
    const k = today.needs ? today : waits.length ? waits[0] : today;
    const rec = recOf(k.d);
    const cause = causeOf(rec);
    const readersDay = latestPublished(todayD());
    const readers = readersDay ? { day: readersDay, label: fmt.day(readersDay), said: `Readers see ${fmt.day(readersDay)}` } : null;
    const all = rec ? momentsOf(k.d) : [];
    const lastDecided = all.filter((m) => m.kind === 'decided' || m.kind === 'restated').pop() || null;     // what was decided of it last
    const lastNoted = all.filter((m) => m.kind === 'noted').pop() || null;                                  // someone said they wait for a file
    let waitsOut = null, action = null, note = null;

    let reason = cause ? cause.human : k.outcome === 'normal' ? 'Every check passed' : null;
    let readersSaid = !readers ? null : k.outcome === 'kept' ? `readers keep ${readers.label}` : lowerFirst(readers.said);
    if (k.outcome === 'waiting') {
      const w = waitFacts(k);
      if (k.holds) waitsOut = { n: w.outputs, of: w.of, names: rec.waited ? rec.waited.names.slice() : [], outputs: rec.waited ? rec.waited.names.map((id) => ({ id, name: nameOf(id), short: shortOf(id) })) : [], since: w.since, minutes: w.minutes, waited: w.waited, said: `${fmt.n(w.outputs)} of ${fmt.n(w.of)} outputs wait` };
      if (k.waitsFor === 'sent') {
        const sent = all.filter((m) => m.kind === 'sent').pop();
        const fill = all.filter((m) => m.item.fill).pop();
        reason = `${nameOf(sent.item.files[0])} was sent again ${fmt.moment(iso(sent.at))}`;
        if (!k.holds) readersSaid = fill ? `readers have ${k.label} filled from ${fmt.day(fill.item.fill.from)}` : `readers have ${k.label} as it first arrived`;
      }
      // a paused day can be decided while it offers something: also one somebody said they are waiting on, since no
      // file may ever come. A day stopped at a rule of the data model offers nothing once that is noted: no button then
      if (offersOf(k, rec).length) action = { label: 'Decide', sheet: 'decide', params: { date: k.d } };
      else note = NOTHING_TO_CHOOSE;
    }
    const it = lastDecided ? lastDecided.item : null;
    const how = k.how === 'fill' && it && it.fill ? `filled from ${fmt.day(it.fill.from)}` : HOW_SAID[k.how] || 'published';
    // the headline, of a day by its name or of today as "Today"
    const headlineOf = (name, isToday) => {
      if (k.outcome === 'waiting') {
        if (k.waitsFor === 'file') return `${name} is paused: waiting for a corrected file`;
        if (k.waitsFor === 'sent') return `${k.label} has a corrected file`;       // short: it is a headline; the reason beside it says which file and when
        return k.isToday ? `${name} is paused` : `${name} still waits for a decision`;
      }
      if (k.outcome === 'kept') return `${name} is not published`;
      if (k.outcome === 'decided') return `${name} is decided: ${how}`;
      if (k.outcome === 'unusual') return `${name} went out, with something unusual`;
      if (k.outcome === 'unjudged') return `${name} went out, not judged yet`;
      if (k.outcome === 'notArrived') return k.nothing ? (isToday ? 'Nothing has arrived today' : `Nothing has arrived for ${name}`) : `${name}’s files have not arrived yet`;
      return `${name} went out on its own`;
    };
    const headline = headlineOf(k.label, false);
    // beside it: the cause; on a day with nothing wrong, the record's own first sentence ("20 files arrived and every check passed")
    const arrivedSaid = rec && all.length && all[0].item && all[0].item.text ? all[0].item.text.split('. ')[0].replace(/\.$/, '') : null;
    const detail = k.outcome === 'waiting' && k.waitsFor === 'sent' ? reason : cause ? cause.human : k.outcome === 'normal' ? arrivedSaid : null;
    // the same, short (rulings 5): what moved and which way, at most six words and one number, as the headline sets it
    const sentAgain = k.outcome === 'waiting' && k.waitsFor === 'sent' ? all.filter((m) => m.kind === 'sent').pop() : null;
    const brief = sentAgain ? `${nameOf(sentAgain.item.files[0])} sent again ${fmt.time(iso(sentAgain.at))}` : cause ? cause.brief : detail && briefFits(detail) ? detail : null;

    const settled = k.outcome === 'decided' || k.outcome === 'kept';
    const by = lastDecided && settled && it.by ? `decided by ${person(it.by).name}` : null;
    return {
      state: k.outcome, how: k.how, word: k.word, mark: k.mark, tone: k.tone, paused: k.outcome === 'waiting',
      day: { d: k.d, label: k.label, isToday: k.isToday },
      headline,
      lead: k.isToday ? headlineOf('Today', true) : headline,
      detail,
      brief,
      cause,
      reason,
      waits: waitsOut,
      readers,
      action,
      note,
      // the last decision made of the day (a fill that went out counts while its corrected file waits); a note that
      // someone waits for a file is no decision: it is `noted`
      decided: lastDecided && it.by ? { by: person(it.by), at: iso(lastDecided.at), why: it.why || null } : null,
      noted: k.noted && lastNoted && lastNoted.item.by ? { by: person(lastNoted.item.by), at: iso(lastNoted.at), why: lastNoted.item.why || null } : null,
      going: touching(k.d).events,
      coming: comingChanges(),
      alsoWaiting: waits.filter((w) => w.d !== k.d).map((w) => ({ d: w.d, label: w.label, noted: w.noted })),
      today: { d: today.d, label: today.label, outcome: today.outcome, word: today.word, said: today.said },
      readersSaid: readersSaid ? cap(readersSaid) : null,
      line: [headline, reason, waitsOut ? waitsOut.said : null, by, readersSaid].filter(Boolean).join(' · '),
    };
  };

  /** What readers see now: the latest day published. */
  State.readers = function () {
    need();
    const d = latestPublished(todayD());
    return d ? { day: d, label: fmt.day(d), said: `Readers see ${fmt.day(d)}` } : null;
  };

  // ====================================================================================== changes and events, known ====

  const changeKnown = (c) => ms(c.recorded) <= S.nowMs && !S.dropped[`change/${c.id}`];

  /** The dated rule changes known now, the session's own among them, with whether each is still coming. */
  function changesKnown() {
    // every change has every field, null or empty where it has nothing to say: one drawing serves them all
    const BLANK = { until: null, decided: null, agreed: [], note: null, step: null, cuts: [], bands: [], about: [], estate: null };
    const out = DATA.changes.filter(changeKnown).map((c) => Object.assign({}, BLANK, clone(c), { said: changeSaid(c), fromLabel: fmt.day(c.from), coming: c.from > todayD(), session: false }));
    S.changes.forEach((c) => out.push(Object.assign(clone(c), { coming: c.from > todayD() })));
    return out.sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : 0));
  }
  const comingChanges = () => changesKnown().filter((c) => c.coming).map((c) => ({ id: c.id, from: c.from, fromLabel: c.fromLabel, said: c.said, session: !!c.session }));
  const eventsKnown = () => DATA.events.filter((e) => ms(e.recorded) <= S.nowMs);
  /** What was going on, in at most four words, for a chip (rulings 4): the file it is about by its short name, and its
   *  kind ("Logging migration", "Org units reorganisation"); where the record names neither, its name's first words. */
  const EVENT_KIND = { migration: 'migration', reorg: 'reorganisation', freeze: 'freeze', push: 'push', outage: 'outage', release: 'release' };
  function eventShort(e) {
    const about = (e.about || [])[0], kind = EVENT_KIND[e.kind];
    const said = about && kind ? `${shortOf(about)} ${kind}` : String(e.name || '');
    const words = said.split(/\s+/);
    return words.length <= 4 ? said : words.slice(0, 4).join(' ');
  }

  /** The events and rule changes that touch a day, as known now. */
  function touching(d) {
    const events = eventsKnown().filter((e) => e.from <= d && d <= e.until).map((e) => ({ id: e.id, name: e.name, short: eventShort(e), kind: e.kind, kindSaid: e.kindSaid, label: e.label, note: e.note }));
    const changes = [];
    changesKnown().forEach((c) => {
      if (c.from === d) changes.push({ id: c.id, role: 'from', said: c.said, coming: c.coming, session: !!c.session });
      else if (date.of(c.recorded) === d) changes.push({ id: c.id, role: 'recorded', said: c.said, coming: c.coming, session: !!c.session });
    });
    return { events, changes };
  }

  /**
   * Whether a file is known yet. A file described ahead of its data (SBOM inventory, from Thu Mar 28) is part of the
   * data model only once the change that describes it has been written down: before that nobody has heard of it, and
   * no list, map or search has it.
   */
  function fileKnown(f) {
    if (!f || !f.awaited) return !!f;
    const by = DATA.changes.filter((c) => c.from === f.awaited && (c.edits || []).indexOf('describeAhead') >= 0);
    return by.length ? by.some(changeKnown) : todayD() >= f.awaited;
  }

  /** The rule changes known now: DATA.changes' fields, with said (plain words), fromLabel, coming, session. */
  State.changes = function () { need(); return changesKnown(); };
  /** One of them by id, or null. */
  State.change = function (id) { need(); return changesKnown().find((c) => c.id === id) || null; };
  /** What was going on, as written down by now: DATA.events' fields. */
  State.events = function () { need(); return clone(eventsKnown()).map((e) => Object.assign(e, { short: eventShort(e) })); };

  // ========================================================================================================= months ====

  function monthFacts(ym) {
    const days = date.days(ym).map(dayKnown);
    const sum0 = summaryOf(ym, days);
    const s = sum0.counts;
    const scores = days.map((k) => ({ day: k.d, score: scoreOn(k.d, k) })).filter((p) => p.score !== null);
    const card = { said: `${fmt.n(s.auto)} of ${fmt.n(s.arrived)} on their own`, more: `${fmt.n(s.unusual)} unusual · ${fmt.n(s.paused)} paused`, waits: null, score: null };
    if (s.waiting) card.waits = `${fmt.n(s.waiting)} ${s.waiting === 1 ? 'waits' : 'wait'}`;
    if (scores.length) card.score = `score ${scores[0].score.toFixed(1)} → ${scores[scores.length - 1].score.toFixed(1)}`;
    return { month: ym, name: fmt.month(ym), first: days[0].d, last: days[days.length - 1].d, days, counts: s, how: sum0.how, waits: sum0.waits, headline: headlineOf(s), card, complete: s.arrived === s.days };
  }

  // What a day's tables were built from when it went out: the files as they arrived (published as is, or at a new
  // level: the same rows), a fill from a named day, a file sent again, a restatement. Two ways of going out with the
  // same key gave readers the same tables.
  const builtFrom = (state, item) => {
    const how = state.how || 'asis';
    return how === 'fill' ? `fill:${item && item.fill ? item.fill.from : ''}` : how === 'asis' || how === 'accepted' ? 'arrived' : how;
  };
  const goesOut = (m) => !!m.state && !!PUBLISHED[m.state.outcome];

  /**
   * How a day stands with readers now, against the record: null where no version of it went out; else whether the
   * record ever had it go out the same way (`recorded`: then the record's score of the day is the day's), and whether
   * that is how the record finally has it (`final`: then the record's tables of the day are the day's).
   */
  function standing(d) {
    const last = momentsOf(d).filter(goesOut).pop();
    if (!last) return null;
    const mine = builtFrom(last.state, last.item);
    const theirs = (ix.byDay[d] || []).filter(goesOut).map((m) => builtFrom(m.state, m.item));
    return { how: mine, recorded: theirs.indexOf(mine) >= 0, final: theirs.length > 0 && theirs[theirs.length - 1] === mine, first: theirs.length > 1 && theirs[0] === mine && theirs[theirs.length - 1] !== mine };
  }

  /** A day's published score, as known now: nothing while it waits, where the record never published one, or where
   * the day went out here in a way the record never had it go out (its score is then not in the data). */
  function scoreOn(d, k) {
    const i = dayIx(d);
    if (i === undefined) return null;
    k = k || dayKnown(d);
    if (!k.out || DATA.score.score[i] === null || DATA.score.score[i] === undefined) return null;
    const st = standing(d);
    if (!st || !st.recorded) return null;
    const first = (DATA.score.first || {})[d];              // what was first published, where a later version published another score
    return st.first && first !== undefined && first !== null ? (typeof first === 'object' ? first.score : first) : DATA.score.score[i];
  }

  /** Why a day that has arrived has no score, in a sentence: it waits, it was kept back, or it went out here by a
   * decision the record does not have. */
  function noScoreWhy(d, k) {
    k = k || dayKnown(d);
    if (k.holds) return { d, kind: 'waits', said: `${k.label} has no score: it still waits for a decision.` };
    if (!k.out) return { d, kind: 'kept', said: `${k.label} has no score: it was not published.` };
    return Object.assign({ d, kind: 'unrecorded', said: `${k.label} went out here by a decision the record does not have: its score is not in the data.` },
      illustration('The record keeps the score of a day as it went out there, not as it went out in this session'));
  }

  /** The months of the record, each as a card: [{ month, name, counts, card: { said, more, waits, score }, headline, complete }]. */
  State.months = function () {
    need();
    return DATA.flow.months.map((ym) => { const m = monthFacts(ym); return { month: m.month, name: m.name, counts: m.counts, how: m.how, waits: m.waits, card: m.card, headline: m.headline, complete: m.complete, current: ym === monthNow() }; });
  };

  /** How long after its day was first held a decision came, in minutes: the record's own count, or the clock's where it has none. */
  function sinceHeld(m) {
    if (m.item.afterMinutes !== undefined) return m.item.afterMinutes;
    return DECIDES[m.kind] ? Math.round((m.at - ms(ix.day[m.day].arrived)) / 60000) : null;
  }

  /**
   * What was done about a day that didn't go out on its own: each decision in turn (steps), said as one line (text),
   * with who decided last and why, and how long what it held back waited before it first went out (after).
   */
  function doneOf(k) {
    const decisions = momentsOf(k.d).filter((m) => DECIDES[m.kind]);
    if (!decisions.length) return null;
    const steps = decisions.map((m) => {
      const it = m.item;
      const text = m.kind === 'restated' ? 'Restated under the rules changed since'
        : m.kind === 'noted' ? 'Waiting for a corrected file'
        : it.option === 'fill' ? `Filled from ${fmt.day(it.fill.from)}`
        : it.option === 'dont' ? 'Kept back'
        : it.option === 'accept' ? 'Published as a new level'
        : it.sentAgain ? 'The file was sent again and published'
        : 'Published as is';
      const after = sinceHeld(m);
      return { text, by: it.by ? person(it.by) : null, at: iso(m.at), when: fmt.moment(iso(m.at)), afterMinutes: after, after: after === null ? null : fmt.spanShort(after),
        why: it.why || null, option: it.option || null, from: it.option === 'fill' && it.fill ? it.fill.from : null, out: !!(m.state && PUBLISHED[m.state.outcome]), session: !!m.session };
    });
    const last = steps[steps.length - 1];
    const firstOut = steps.find((x) => x.out) || null;
    return {
      text: steps.map((x, i) => (i ? lowerFirst(x.text) : x.text)).join(', then '),
      by: last.by, at: last.at, when: last.when,
      out: !!firstOut,                                       // whether anything it held back has gone out
      afterMinutes: firstOut ? firstOut.afterMinutes : null, after: firstOut ? firstOut.after : null,
      lastAfter: last.after,                                 // how long after it was held the last thing was done, whatever it was
      why: last.why, option: last.option, session: last.session, steps,
    };
  }

  /**
   * A month for the calendar. days has every day of it, each with what it came to (outcome, how, word, mark, tone, said),
   * its short cause, the files its findings are about (files), every daily file at its own place with its state that day
   * (ticks: the calendar's strip of ticks), the events and rule changes that touch it, its score, and toCome or isToday.
   * Every field is on every day: a day to come or not arrived has cause, results, score and done null, files and ticks
   * empty, versions 0. Then the counts as the app counts them, the headline, the line beside the month before, the
   * month's card and its notes: what was done about each day that did not go out on its own.
   */
  const dailyFiles = () => DATA.files.filter((f) => Array.isArray(f.rows));      // the files that arrive each day, each at its own place
  const filesOfDay = (rec) => uniq((rec.held || []).concat(rec.unusual || []).map((f) => (f.kind === 'file' ? f.of : f.on)).filter(Boolean));
  const ticksOfDay = (k, daily) => daily.map((f) => { const st = fileCell(f, k.d, k); return { id: f.id, name: f.name, short: shortOf(f.id), flow: f.flow, state: st, word: CELL_WORD[st], tone: toneOn(st, k) }; });

  /** A day as the calendar has it (State.month's `days`, State.cell). */
  function calendarDay(k, daily) {
    const rec = recOf(k.d);
    const t = touching(k.d);
    const out = Object.assign({}, k, { events: t.events, changes: t.changes, cause: null, files: [], ticks: [], results: null, score: null, versions: 0, done: null });
    if (k.toCome || k.outcome === 'notArrived' || !rec) return out;
    const c = causeOf(rec);
    out.cause = c ? { file: c.file, kind: c.kind, id: c.id, name: c.name, short: c.short, human: c.human, brief: c.brief, said: c.said, subject: c.subject } : null;
    out.files = filesOfDay(rec);
    out.ticks = ticksOfDay(k, daily);
    out.results = rec.results;
    out.score = scoreOn(k.d, k);
    out.versions = (rec.versions || []).filter((v) => ms(v.at) <= S.nowMs).length || 1;
    if (PUBLISHED[k.outcome] === undefined || k.outcome === 'decided') out.done = doneOf(k);
    return out;
  }

  State.month = function (ym) {
    need();
    ym = monthArg(ym);
    const m = monthFacts(ym);
    const daily = dailyFiles();
    const days = m.days.map((k) => calendarDay(k, daily));
    const before = DATA.flow.months[DATA.flow.months.indexOf(ym) - 1];
    const prev = before ? monthFacts(before) : null;
    const ag = against(prev ? prev.counts : null, m.counts, prev ? fmt.monthName(before) : '');
    return {
      month: m.month, name: m.name, first: m.first, last: m.last, complete: m.complete,
      lead: (date.dow(m.first) + 6) % 7,          // empty cells before the first day, in a week that starts on Monday
      days,
      counts: m.counts, how: m.how, waits: m.waits,
      headline: m.headline,
      against: ag.said, way: ag.way,
      before: prev ? { month: prev.month, name: prev.name, counts: prev.counts, card: prev.card } : null,
      card: m.card,
      notes: days.filter((d) => d.outcome === 'waiting' || d.outcome === 'decided' || d.outcome === 'kept').map((d) => ({
        d: d.d, label: d.label, outcome: d.outcome, word: d.word, mark: d.mark, tone: d.tone, what: d.cause ? d.cause.human : d.said, done: d.done || null,
      })),
    };
  };

  /** The days of a month that needed a look (unusual, or paused whatever became of them), the newest first. */
  State.needed = function (ym) {
    need();
    return State.month(ym).days.filter((d) => d.outcome === 'unusual' || d.outcome === 'waiting' || d.outcome === 'decided' || d.outcome === 'kept' || d.outcome === 'failed')
      .reverse()
      .map((d) => ({ d: d.d, label: d.label, isToday: d.isToday, outcome: d.outcome, how: d.how, word: d.word, mark: d.mark, tone: d.tone, said: d.said, needs: d.needs,
        cause: d.cause ? d.cause.human : null, file: d.cause ? d.cause.file : null, name: d.cause ? d.cause.name : null, short: d.cause ? d.cause.short : null, files: d.files || [], done: d.done || null }));
  };

  /** The landing page's three figures, for the month the page opens on: went out on their own, needed a decision, the score. */
  State.kpis = function (ym) {
    need();
    ym = monthArg(ym);
    const m = monthFacts(ym);
    const s = m.counts;
    const sc = scoreFacts(ym);
    return [
      { id: 'auto', label: 'Went out on their own', value: s.auto, of: s.arrived, said: `${fmt.n(s.auto)} of ${fmt.n(s.arrived)}`, month: m.month, monthName: m.name,
        parts: { normal: s.normal, unusual: s.unusual, unjudged: s.unjudged }, days: m.days.filter((d) => !d.toCome).map((d) => ({ d: d.d, outcome: d.outcome, on: d.outcome === 'normal' || d.outcome === 'unusual' || d.outcome === 'unjudged' })) },
      { id: 'paused', label: 'Needed a decision', value: s.paused, of: s.arrived, said: fmt.n(s.paused), month: m.month, monthName: m.name,
        parts: { decided: s.decided, waiting: s.waiting, kept: s.kept }, how: m.how, days: m.days.filter((d) => d.outcome === 'waiting' || d.outcome === 'decided' || d.outcome === 'kept').map((d) => ({ d: d.d, label: d.label, outcome: d.outcome, mark: d.mark })) },
      { id: 'score', label: 'Posture score', value: sc.latest ? sc.latest.score : null, of: 100, said: sc.latest ? sc.latest.score.toFixed(1) : '', day: sc.latest ? sc.latest.d : null, dayLabel: sc.latest ? fmt.day(sc.latest.d) : null,
        change: sc.read ? fmt.signed(sc.read.delta) : null, since: sc.read ? sc.read.first.day : null, sinceLabel: sc.read ? fmt.dayShort(sc.read.first.day) : null,
        series: sc.series.map((p) => ({ d: p.d, score: p.score })), low: sc.read ? sc.read.low : null, high: sc.read ? sc.read.high : null },
    ];
  };

  // ====================================================================================================== one day ====

  /** The checks a finding is evidence of: from its numbers where the record's verdict was told again, else from its words. */
  function evidenceOf(f) {
    const out = [];
    const n = f.numbers;
    if (n) {
      // `moved`: what the finding moved, where that was a large share of the day's rows (a learned check then holds the day)
      // `kind` and `columns`: what the finding is and the columns it names (whether the forest stood aside for it: forestAside)
      const one = (c) => Object.assign({ check: c.check, said: c.said, detail: c.detail || null, kind: c.kind || null, columns: (c.columns || []).slice() },
        c.overwhelming ? { moved: { n: c.overwhelming.moved, of: c.overwhelming.of, share: c.overwhelming.moved / c.overwhelming.of, at: c.overwhelming.at } } : {});
      if (n.cause && n.cause.check) out.push(one(n.cause));
      if (n.part) out.push({ check: 'shares', said: f.said, detail: null, kind: 'share', columns: [n.part.column] });
      (n.also || []).forEach((a) => { if (a.check) out.push(one(a)); });
    } else {
      const check = isApartSaid(f.app || f.said) ? 'classifier'
        : isWholeSaid(f.app || f.said) ? 'forest'
        : /^expectations failed|^not in the ontology/.test(f.said) ? 'rules'
        : /reconcile|repeat a key/.test(f.said) ? 'reconcile'
        : /% \(usually/.test(f.said) ? 'shares' : null;
      if (check) out.push({ check, said: f.said, detail: null });
    }
    return out;
  }

  const findingOf = (f) => ({
    of: f.of, name: nameOf(f.on || f.of), short: shortOf(f.on || f.of), kind: f.kind, on: f.on || null, flow: f.flow, flowName: flowName(f.flow),
    said: f.said, by: f.by || null, undeclared: !!f.undeclared, checks: uniq(evidenceOf(f).map((e) => e.check)), numbers: f.numbers ? clone(f.numbers) : null,
  });

  /** One step of a day's timeline, for people: the app's sentence with names for ids, who, when, how long after, why. */
  function timelineItem(m) {
    const it = m.item;
    const at = iso(m.at);
    const ids = (it.heldBy || []).concat(it.files || [], it.unusualIn || []);
    // a decision on a file that was sent again answers that file: it is counted from when the file came, not from
    // the day's first hold ("after 1 h 20", not "after 47 h")
    const again = DECIDES[m.kind] ? momentsOf(m.day).filter((x) => x.kind === 'sent' && x.at <= m.at).pop() : null;
    const after = again ? Math.round((m.at - again.at) / 60000) : sinceHeld(m);
    const out = { at, time: fmt.time(at), when: fmt.moment(at), kind: m.kind === 'arrive' ? it.kind : m.kind, tone: it.tone || '', text: plainText(it.text, ids),
      who: it.by ? person(it.by) : null, afterMinutes: after, after: after === null ? null : fmt.spanShort(after),
      why: it.why || null, out: goesOut(m), session: !!m.session, app: m.session ? null : it.text };
    // a day held as it arrived: the app's sentence names the first thing that held it, which may be a step built from
    // the file at fault; here the cause leads, as everywhere else ("Held by TLS and 4 more")
    const held = it.heldBy || [];
    const cause = m.kind === 'arrive' && it.kind === 'held' && held.length ? (recOf(m.day) || {}).cause : null;
    if (cause) {
      const many = held.length > 1;
      out.text = `${it.text.split('. ')[0]}. Held by ${nameOf(cause.file || cause.of)}${many ? ` and ${fmt.n(held.length - 1)} more` : ''}: nothing built from ${many ? 'them' : 'it'} was published.`;
    }
    ['option', 'files', 'heldBy', 'unusualIn', 'fill', 'level', 'released', 'changes', 'sentAgain'].forEach((key) => { if (it[key] !== undefined) out[key] = clone(it[key]); });
    return out;
  }

  const PUBLISHES = { asis: true, accept: true, complete: true, fill: true };     // a fill made from a version let that version out, filled

  /** A day's versions as known now: as it first arrived, each file sent again, a restatement; with what was decided of each. */
  function versionsOf(rec, list, k) {
    const base = rec.versions ? rec.versions.filter((v) => ms(v.at) <= S.nowMs) : [{ v: 1, is: 'first', at: rec.arrived }];
    const decisions = list.filter((m) => DECIDES[m.kind]);
    return base.map((v, i) => {
      const from = ms(v.at), to = i + 1 < base.length ? ms(base[i + 1].at) : Infinity;
      const mine = decisions.filter((m) => m.at >= from && m.at < to).pop() || null;
      const out = { v: v.v, is: v.is, at: iso(from), when: fmt.moment(iso(from)), file: null, name: null, rows: null, why: null, changes: null, decided: null };
      if (v.file) { out.file = v.file; out.name = nameOf(v.file); out.rows = v.rows; out.why = v.why || null; }
      if (v.changes) out.changes = v.changes.slice();
      let went;
      if (mine) {
        const it = mine.item;
        out.decided = { at: iso(mine.at), when: fmt.moment(iso(mine.at)), by: it.by ? person(it.by) : null, option: it.option || (mine.kind === 'restated' ? 'restated' : null), why: it.why || null, session: !!mine.session };
        if (it.fill) out.decided.from = it.fill.from;
        out.published = mine.kind === 'restated' || !!PUBLISHES[it.option];
        went = mine.kind === 'restated' ? 'Published under the rules changed since' : mine.kind === 'noted' ? 'Waits for a corrected file'
          : it.option === 'fill' ? `Filled from ${fmt.day(it.fill.from)}` : it.option === 'dont' ? 'Not published' : it.option === 'accept' ? 'Published as a new level' : 'Published';
      } else {
        const last = i === base.length - 1;
        out.published = base.length === 1 && !decisions.length && !!PUBLISHED[k.outcome];
        went = out.published ? 'Published' : last && k.outcome === 'waiting' ? 'Waits for a decision' : 'Not published';
      }
      out.went = went;
      return out;
    });
  }

  /**
   * What readers had while a day was held, and what they have now. `day` is the day they had meanwhile (the latest that
   * went out before it); `until` the first later day that went out, where one has: from then on they moved on; `now`
   * the day they see now. `said` is the one sentence to say about it now, so that no two places answer differently:
   * "Readers see Tue Mar 26." while nothing later is out, "Readers see Sun Mar 31, the latest day." once one is.
   */
  function readersOf(d) {
    const before = latestPublished(date.add(d, -1));
    const now = latestPublished(todayD());
    const until = nextPublished(d);
    if (!before && !now) return null;
    const k = dayKnown(d);
    const it = now === d ? d : until ? now : k.out ? d : before;       // the day to name
    return {
      day: before, label: before ? fmt.day(before) : null,
      until, untilLabel: until ? fmt.day(until) : null,
      now, nowLabel: now ? fmt.day(now) : null, movedOn: !!until,
      said: !it ? null : until && now !== d ? `Readers see ${fmt.day(now)}, the latest day.` : k.outcome === 'kept' ? `Readers keep ${fmt.day(it)}.` : `Readers see ${fmt.day(it)}.`,
      then: null,
    };
  }

  /**
   * When readers first had something newer than the day they kept while a day was held: the first moment the day
   * itself went out (published as is, filled, corrected, restated), or a later day did, whichever came first.
   * Mon Mar 11 went out filled at 08:30 that morning, a day before Tue Mar 12 arrived; Sat Mar 23 was filled on
   * Sunday, after Sun Mar 24 had gone out.
   */
  function relievedBy(d) {
    let best = null;
    const today = todayD();
    for (let x = d; x <= today && x <= DATA.flow.last; x = date.add(x, 1)) {
      const first = momentsOf(x).filter(goesOut)[0];
      if (first && (!best || first.at < best.at)) best = { day: x, at: first.at };
    }
    return best;
  }

  /** What readers had while a day was held, as one sentence told now: in the present while they still have it, in the
   * past once the day or a later one has gone out. Null for a day that was never held. */
  function readersThen(d, list, before) {
    if (!before || !list.some((m) => m.state && m.state.outcome === 'waiting')) return null;
    const relief = relievedBy(d);
    return relief ? `Readers kept ${fmt.day(before)} until ${fmt.day(relief.day)} went out.` : `Readers see ${fmt.day(before)}.`;
  }

  /**
   * The share that held a day, where one did: the held file, the column and the value whose share moved, and the band
   * the record gives it (a share's usual range, or the part's usual share; [lo, hi], lo = hi where the record gives one
   * share). Null where no held finding is about a share the record counts day by day (DATA.files[].values).
   */
  function shareCause(rec) {
    const held = (rec && rec.held) || [];
    for (let j = 0; j < held.length; j++) {
      const f = held[j], n = f.numbers, file = ix.file[f.kind === 'file' ? f.of : f.on];
      if (!n || !file || !file.values) continue;
      let column = null, value = null, usual = null;
      if (n.part) {
        column = n.part.column; value = n.part.value;
        usual = n.rows && n.rows.expected ? [n.part.usual / n.rows.expected, n.part.usual / n.rows.expected] : null;
      } else if (n.cause && n.cause.check === 'shares' && Array.isArray(n.cause.usual) && typeof n.cause.value === 'number') {
        column = (n.cause.columns || [])[0] || null; value = (n.cause.values || [])[0]; usual = n.cause.usual.slice();
      }
      if (column && value !== undefined && value !== null && file.values[column] && file.values[column][value]) {
        return { file, column, value: String(value), title: columnTitle(file.id, column), label: valueLabel(file.id, column, value), usual };
      }
    }
    return null;
  }
  /** That value's share on one day, as the record counts it (its rows with the value over the day's rows); null where
   *  the choice gives readers no day's rows, or the record has no count for that day. */
  function shareOn(sc, on) {
    const i = on ? dayIx(on) : undefined;
    const rows = i === undefined ? null : rowsAt(sc.file, i);
    const n = i === undefined ? null : sc.file.values[sc.column][sc.value][i];
    if (!rows || typeof n !== 'number') return null;
    const share = n / rows;
    return { d: on, label: fmt.wd(on), column: sc.column, title: sc.title, value: sc.value, valueLabel: sc.label, n, rows, share,
      usual: sc.usual ? sc.usual.slice() : null, within: sc.usual && sc.usual[1] > sc.usual[0] ? share >= sc.usual[0] && share <= sc.usual[1] : null };
  }

  /** What a paused day really offers, from the decision sheet the record tells for it. */
  function choicesOf(k, rec, versions) {
    if (k.outcome !== 'waiting') return [];
    const me = ix.person[S.who];
    const may = (option) => me.may.indexOf(option) >= 0;
    // every choice has every field (null where it has none), and says who may take it, by name
    const whole = (c) => {
      const option = OPTION[c.choice];
      return Object.assign({ recommended: false, why: null, rows: null, noun: null, from: null, day: null, share: null }, c,
        { mayWho: DATA.flow.people.filter((p) => !option || p.may.indexOf(option) >= 0).map((p) => p.name) });
    };
    const sheet = rec.sheet || null;
    const noun = sheet ? sheet.noun.many : 'rows';
    if (k.waitsFor === 'sent') {
      const v = versions[versions.length - 1];
      const rows = v.rows === undefined ? null : v.rows;
      return [whole({ choice: 'corrected', label: 'Publish the file sent again', said: `Readers get ${v.name || 'the file'} as it was sent again${rows !== null ? `: ${fmt.n(rows)} ${noun}` : ''}.`, rows, noun, recommended: true, may: may('asis') })];
    }
    const out = [];
    const last = latestPublished(date.add(k.d, -1));
    const now = latestPublished(todayD());
    const movedOn = !!now && now > k.d;                      // a later day is out: readers are on it, whatever is decided here
    if (sheet) {
      const keep = sheet.options.find((o) => o.option === 'dont');
      const fill = sheet.options.find((o) => o.option === 'fill');
      const asis = sheet.options.find((o) => o.option === 'asis');
      const accept = sheet.options.find((o) => o.option === 'accept');
      if (keep) {
        // the last good day is the latest day readers have before this one, as it stands in this session
        const rows = !last ? null : last === keep.day ? keep.rows : rowsAt(ix.file[sheet.file], dayIx(last));
        out.push({ choice: 'keep', label: last ? `Keep ${fmt.wd(last)}` : 'Keep it back', day: last, rows, noun, may: may('dont'),
          said: movedOn ? `Nothing is published for ${k.label}. Readers stay on ${fmt.day(now)}, the latest day.`
            : last ? `Readers keep ${fmt.day(last)}: ${fmt.n(rows)} ${noun}. Nothing is published for ${k.label}.`
              : `Nothing is published for ${k.label}.` });
      }
      const donors = sheet.donors.filter((dn) => dn.day <= todayD() && dayKnown(dn.day).out);
      donors.forEach((dn) => {
        const first = fill && dn.day === fill.day;
        out.push({ choice: 'fill', label: `Fill from ${fmt.wd(dn.day)}`, said: `${k.label} goes out with ${fmt.day(dn.day)}’s ${fmt.n(dn.rows)} ${noun}, each row marked as filled.`,
          from: dn.day, rows: dn.rows, noun, fix: dn.fix, does: dn.does, estimate: dn.fix === 'impute', whole: !!(first && fill.whole), may: may('fill') });
      });
      if (asis) out.push({ choice: 'asis', label: asis.label, said: `Readers get the file as it arrived: ${fmt.n(asis.rows)} ${noun}.`, rows: asis.rows, noun, may: may('asis') });
      if (accept) out.push({ choice: 'accept', label: accept.label, said: 'Publish, and judge the days to come at this level: it stops pausing.', rows: accept.rows, noun, may: may('accept') });
      const proposed = sheet.proposed === 'dont' ? 'keep' : sheet.proposed;
      const rec1 = out.find((c) => c.choice === proposed);
      if (rec1) { rec1.recommended = true; rec1.why = sheet.why; }
      // where a share held the day: each choice's share of that value on the day readers would get, beside the band
      const sc = shareCause(rec);
      if (sc) out.forEach((c) => { c.share = shareOn(sc, c.choice === 'keep' ? c.day : c.choice === 'fill' ? c.from : c.choice === 'asis' || c.choice === 'accept' ? k.d : null); });
    }
    if (k.waitsFor !== 'file') {
      // a day with no decision sheet stopped at a rule of the data model: it waits for the model as much as for a file
      out.push({ choice: 'wait', label: 'Wait for the file', may: true,
        said: `${sheet ? 'Stay paused until a corrected file arrives.' : 'Stay paused until the data model is changed or the file is sent again.'}${movedOn ? ` Readers stay on ${fmt.day(now)}, the latest day.` : last ? ` Readers keep ${fmt.day(last)}.` : ''}` });
    }
    return out.map(whole);
  }

  /**
   * A day's story. Its outcome as known now; what held it and what else was unusual (each finding with the checks it
   * is evidence of and, where the record has them, its numbers); what waited and whether it has gone out since; what
   * readers saw meanwhile; the timeline (who, when, how long after, why); its versions and the one readers got; the
   * choices it offers now, with the one recommended; its score; the events and rule changes that touch it.
   */
  State.day = function (d) {
    need();
    d = isDay(d) ? d : todayD();
    const k = dayKnown(d);
    const rec = recOf(d);
    const t = touching(d);
    const out = Object.assign({}, k, { events: t.events, changes: t.changes, noun: clone(DATA.flow.judged.noun),
      readers: readersOf(d),
      cause: null, files: [], ticks: [], held: [], unusual: [], waited: null, timeline: [], versions: [], got: null, choices: [], recommended: null, score: null, results: null,
      decidable: false, choicesNote: null, sheet: null, noScore: null, done: null, unjudged: null, headline: null, declared: null, expected: null, notes: null });
    if (k.toCome || !rec || k.outcome === 'notArrived') return out;
    const list = momentsOf(d);
    if (out.readers) out.readers.then = readersThen(d, list, out.readers.day);
    out.results = rec.results;
    out.cause = causeOf(rec);
    out.files = filesOfDay(rec);
    out.ticks = ticksOfDay(k, dailyFiles());
    out.held = (rec.held || []).map(findingOf);
    out.unusual = (rec.unusual || []).map(findingOf);
    if (rec.unjudged) out.unjudged = rec.unjudged;
    if (rec.headline) out.headline = rec.headline;
    if (rec.declared) out.declared = rec.declared.map((x) => ({ of: x.of, name: nameOf(x.of), short: shortOf(x.of), change: x.change }));
    if (rec.expected) out.expected = clone(rec.expected);
    if (rec.waited) {
      const state = k.holds ? 'waiting' : k.outcome === 'kept' ? 'kept' : 'released';
      const of = outputsOn(d);
      out.waited = { n: rec.waited.n, of, others: of - rec.waited.n, state, names: rec.waited.names.slice(),
        outputs: rec.waited.names.map((id) => ({ id, name: nameOf(id), short: shortOf(id) })),
        said: state === 'waiting' ? `${fmt.n(rec.waited.n)} of ${fmt.n(of)} outputs wait` : state === 'kept' ? `${fmt.n(rec.waited.n)} of ${fmt.n(of)} outputs were not published` : `${fmt.n(rec.waited.n)} outputs waited, and have gone out` };
    }
    out.timeline = list.map(timelineItem);
    out.versions = versionsOf(rec, list, k);
    const got = out.versions.filter((v) => v.published).pop();
    out.got = got ? got.v : null;
    out.choices = choicesOf(k, rec, out.versions);
    out.decidable = out.choices.length > 0;                   // a paused day may offer nothing: choicesNote then says why
    const best = out.choices.find((c) => c.recommended);
    out.recommended = best ? { choice: best.choice, label: best.label, from: best.from || null, why: best.why || null } : null;
    if (!rec.sheet && k.outcome === 'waiting' && k.waitsFor !== 'sent') out.choicesNote = NOTHING_TO_CHOOSE;
    if (rec.sheet) out.sheet = { file: rec.sheet.file, name: nameOf(rec.sheet.file), short: shortOf(rec.sheet.file), noun: clone(rec.sheet.noun), proposed: rec.sheet.proposed === 'dont' ? 'keep' : rec.sheet.proposed, why: rec.sheet.why };
    const score = scoreOn(d, k);
    if (score !== null && rec.score) out.score = Object.assign({ value: null, from: null, change: null, movers: null }, clone(rec.score));     // the record's first day has no day to set it against
    else if (k.out) out.noScore = noScoreWhy(d, k);          // it went out, and the data has no score for it as it went out here
    out.done = doneOf(k);
    const note = S.notes.filter((n) => n.day === d).map((n) => n.said);
    if (note.length) out.notes = note;
    return out;
  };

  /** Where this session left the record's path, in plain words: [{ day, said }]. Empty on the journeys as walked. */
  State.diverged = function () {
    need();
    return clone(S.notes).concat(Object.keys(S.cancelled).map((d) => ({ day: d, said: S.cancelled[d].why })));
  };

  // ======================================================================================================== files ====

  const rowsAt = (f, i) => (Array.isArray(f.rows) ? f.rows[i] : f.rows === undefined ? null : f.rows);

  /** What a file's checks said on a day, as a word for a mark: fine, unusual, held, refused, notJudged, toCome, notArrived. */
  function fileCell(f, d, k) {
    if (f.fixed) return 'fixed';
    if (f.awaited) return 'awaited';
    k = k || dayKnown(d);
    if (k.toCome) return 'toCome';
    if (k.outcome === 'notArrived') return 'notArrived';
    if (S.cancelled[d] && S.cancelled[d].file === f.id) return 'fine';
    return CELL[(f.days || '').charAt(dayIx(d))] || 'fine';
  }

  /** What a flow came to on a day: the worst of its own files and steps, or that it only waited on another flow. */
  function flowCell(f, d) {
    const cell = CELL[f.days.charAt(dayIx(d))] || 'fine';
    const gone = S.cancelled[d];
    return gone && (f.id === ix.file[gone.file].flow || cell === 'waited') ? 'fine' : cell;
  }

  /** A strip of days for a month: one mark a day, from a strip of the data ('.', 'u', 'h'...). */
  function stripOf(chars, ym, waitedAt, cell) {
    return date.days(ym).map((d) => {
      const k = dayKnown(d);
      const i = dayIx(d);
      let state = k.toCome ? 'toCome' : k.outcome === 'notArrived' || i === undefined ? 'notArrived' : cell ? cell(d) : CELL[(chars || '').charAt(i)] || 'fine';
      // a day that kept the table back: it waits while the day holds, was not published where the day was kept back, and waited otherwise
      if (waitedAt && i !== undefined && waitedAt.indexOf(i) >= 0 && state === 'fine' && !S.cancelled[d]) state = k.holds ? 'waiting' : k.outcome === 'kept' ? 'kept' : 'waited';
      return { d, dom: k.dom, state, word: CELL_WORD[state], tone: toneOn(state, k), isToday: k.isToday };
    });
  }

  /** Where a day's rows sit among the days before, in the app's words: "lower than all of the last 28 days". */
  function whereOf(value, past, usual) {
    const n = past.length;
    if (value === null || value === undefined || !usual || n < 3) return null;
    if (Math.min(value, ...past) === Math.max(value, ...past)) return `the same on all ${n} days before`;
    if (value >= usual[0] && value <= usual[1]) return `like most of the last ${n} days`;
    const below = past.filter((v) => v < value).length, above = past.filter((v) => v > value).length;
    return value > usual[1] ? `higher than ${below === n ? 'all' : below} of the last ${n} days` : `lower than ${above === n ? 'all' : above} of the last ${n} days`;
  }

  /** The 28 days before a day (fewer near the record's start): their days and rows, as each first arrived. */
  function pastOf(f, i) {
    const days = [], rows = [];
    for (let j = Math.max(0, i - 28); j < i; j++) {
      const r = rowsAt(f, j);
      if (r !== null && r !== undefined) { days.push(DATA.meta.days[j]); rows.push(r); }
    }
    return { days, rows };
  }

  /**
   * A written rule as known now. A rule a recorded change replaced reads as it was until that change is known, and has
   * the new one "coming" until the day it holds from. A change made in this session is laid over it the same way.
   */
  function ruleKnown(f, r) {
    const out = clone(r);
    if (r.from) {
      const rec = DATA.changes.find((c) => c.from === r.from && (c.about || []).indexOf(f.id) >= 0);
      const band = rec && (rec.bands || []).find((b) => b.file === f.id && r.column === b.column && (r.values || [])[0] === b.value);
      const now = { from: r.from, says: r.says, numbers: r.numbers ? clone(r.numbers) : undefined, change: rec ? rec.id : null };
      const known = !!rec && changeKnown(rec);
      if (known && r.from <= todayD()) out.change = rec.id;                   // in force: as the data has it
      else {
        out.says = r.was;                                                     // not yet: as it was
        if (band && out.numbers) out.numbers = { low: band.was[0], high: band.was[1] };
        delete out.from;
        delete out.was;
        if (known) out.coming = now;
      }
    }
    const mine = S.changes.find((c) => c.rule === r.id);
    if (mine) {
      const now = { from: mine.from, says: mine.says, numbers: { low: mine.share[0], high: mine.share[1] }, change: mine.id, session: true };
      if (mine.from > todayD()) out.coming = now;
      else { out.was = out.says; out.says = now.says; out.numbers = now.numbers; out.from = now.from; out.change = now.change; delete out.coming; }
    }
    return out;
  }

  /** A file's usual rows on a day, one figure everywhere (DATA.md §4): the range the day's check judged its rows by
   * (DATA.learned[id].rows), else, where the judge kept none, the middle of the days before (DATA.files[].usual). */
  function judgedAt(f, i) {
    const L = (DATA.learned || {})[f.id];
    return L && L.rows && i !== undefined && L.rows.low[i] !== null && L.rows.low[i] !== undefined ? [L.rows.low[i], L.rows.high[i]] : null;
  }
  function usualAt(f, i) {
    if (i === undefined) return null;
    return judgedAt(f, i) || (f.usual && f.usual.low[i] !== null && f.usual.low[i] !== undefined ? [f.usual.low[i], f.usual.high[i]] : null);
  }
  function fileShort(f, d, ym) {
    const k = dayKnown(d);
    const i = dayIx(d);
    const state = fileCell(f, d, k);
    const arrived = !k.toCome && k.outcome !== 'notArrived' && i !== undefined;
    const usual = arrived ? usualAt(f, i) : null;
    const out = { id: f.id, name: f.name, short: shortOf(f.id), about: f.about, flow: f.flow, flowName: flowName(f.flow), level: levelOfFlow(f.flow), kind: f.kind, one: f.one, noun: clone(f.noun), key: (f.key || []).slice(),
      control: f.control || null, controlName: f.controlName || null, layer: f.layer || null, exported: f.exported || null, fills: !!f.fills, fixed: !!f.fixed, awaited: f.awaited || null,
      builds: f.builds || 0, state, word: CELL_WORD[state], tone: toneOn(state, k),
      rows: arrived || f.fixed ? rowsAt(f, i) : null, usual, strip: null };
    if (ym && f.days) out.strip = stripOf(f.days, ym, null, (x) => fileCell(f, x));
    return out;
  }

  /** Every file, with its state and rows on a day (today), and its strip of days for a month where one is asked for. */
  State.files = function (d, ym) {
    need();
    d = dayArg(d);
    ym = isMonth(ym) ? ym : ym ? monthNow() : null;
    return DATA.files.filter(fileKnown).map((f) => fileShort(f, d, ym));
  };

  /**
   * A file's checks on a day, each with the day's state and the evidence (State.file's `checks`, State.tests): what
   * the day's held and unusual findings about the file say, check by check. `state` is the file's cell that day.
   */
  const CHECK_WORD = { passed: 'Passed', held: 'Stopped the day', unusual: 'Unusual', notJudged: 'Not judged', off: 'Off' };
  /**
   * Why a check that said nothing on a day had nothing to judge, or null where it judged (the one rule State.file's
   * `checks`, State.tests and State.learned all read, round 5 ruling 6): the file's recorded rows are 0 and the check
   * judges rows (every check but the four about the file as a whole, FILE_LEVEL); or a learned test whose own numbers say
   * why it could not judge (the hours on every file: no time of day; the forest on Cloud assets: no counted column, and on
   * a day of no rows; the classifier on the control catalogue: too few rows a side). Such a check is `notJudged`, never
   * `passed`: a tick would say it passed rows it never saw.
   * The same rule for a watched step or a published table (round 5 ruling 26): `f` is then `{ id, rows }`, its rows
   * the table's own (DATA.outputs[].rows) where it is one, so its hours have no time of day either and a table of no
   * rows has nothing to judge.
   */
  function nothingToJudge(f, cid, i) {
    if (i === undefined || (ix.file[f.id] && !Array.isArray(f.rows))) return null;
    if (Array.isArray(f.rows) && f.rows[i] === 0 && !FILE_LEVEL[cid]) return EMPTY_WHY;
    if (cid === 'hours' && (DATA.checks.hours || {}).learned) return HOURS_WHY;
    if (cid === 'forest' || cid === 'classifier') {
      const n = learnedNumbers(f.id, cid, i);
      return n && n.why ? cap(n.why) : null;
    }
    return null;
  }
  const EMPTY_WHY = 'The file had no rows: nothing to judge.';
  const UNJUDGED_WHY = 'The file was not judged that day: no days like it to learn from yet.';

  /**
   * The told-apart test's finding where the record's day entry lost it (round 5 ruling 26): the entry keeps a file's
   * lead finding and at most four others (make-data.mjs `numbersOf`), so on Tue Feb 20 Findings' five told findings
   * crowd out the classifier's own, while its numbers (DATA.learned's `classifier.speaks`) say it spoke, and the
   * classifier is told wherever it speaks (core/news.ts: AUC 0.7, four standard errors over chance). Given back from its
   * numbers, in the app's words, on a day the record has the file off; `fromNumbers` says so. Never on a day the record
   * has nothing of the file: a finding is not made up where the record says the file was as usual.
   */
  function apartCut(f, i, held, evidence) {
    const L = (DATA.learned || {})[f.id];
    const c = L && L.classifier;
    const mode = (f.checks || {}).classifier;
    if (i === undefined || !c || !c.speaks || c.speaks[i] !== 1 || !mode || mode === 'off') return [];
    if (!evidence.length && !held.length) return [];
    if (evidence.some((e) => e.check === 'classifier')) return [];
    const s = L.spoke && L.spoke[i] && L.spoke[i].classifier;
    // under a gate a learned alert (six standard errors over chance and an AUC of 0.8) holds only where its check holds
    const alert = !!s && s.z >= 6 && c.auc[i] >= 0.8;
    return [{ level: held.length && mode === 'hold' && alert ? 'held' : 'unusual', check: 'classifier', said: `Rows unlike earlier days: AUC ${c.auc[i].toFixed(2)}`, detail: null,
      kind: 'apart', columns: s ? s.columns.slice(0, 2).map((x) => x.column) : [], fromNumbers: true }];
  }

  /**
   * Where the whole-day test scored past its line and said nothing, why (round 5 ruling 26): the forest speaks only
   * where nothing louder that day names a column it would name, and no count or hours finding was told (core/news.ts,
   * after `unlikeNews`): what it adds is the day no single number flags. `{ by, columns }`: the checks whose findings
   * named its columns (by DATA.learned's `spoke[].forest.top`), and those columns. Null where it is under its line, where
   * it spoke, or where the record does not say what it stood aside for.
   */
  function forestAside(f, i, evidence) {
    const L = (DATA.learned || {})[f.id];
    const F = L && L.forest;
    const mode = (f.checks || {}).forest;
    if (i === undefined || !F || !mode || mode === 'off' || typeof F.score[i] !== 'number' || !(F.score[i] > F.cut[i])) return null;
    if (evidence.some((e) => e.check === 'forest')) return null;
    const top = L.spoke && L.spoke[i] && L.spoke[i].forest ? uniq(L.spoke[i].forest.top.reduce((a, t) => a.concat(t.columns), [])) : [];
    // the findings told before the forest is asked (the classifier and a shape are asked after it)
    const louder = evidence.filter((e) => e.check !== 'classifier' && e.check !== 'shape');
    const named = louder.filter((e) => e.kind === 'volume' || e.kind === 'hours' || (e.columns || []).some((c) => top.indexOf(c) >= 0));
    if (!named.length) return null;
    return { by: uniq(named.map((e) => e.check)), columns: uniq(named.reduce((a, e) => a.concat((e.columns || []).filter((c) => top.indexOf(c) >= 0)), [])) };
  }
  /** Under this many days before, a file's rows over the days before are too few to draw as a shape (State.file's `past.few`). */
  const FEW_DAYS = 7;
  function checksOf(f, state, held, evidence, d) {
    const WORD = CHECK_WORD;
    const i = d ? dayIx(d) : undefined;
    evidence = evidence.concat(apartCut(f, i, held, evidence));
    const aside = forestAside(f, i, evidence);
    const checks = Object.keys(f.checks || {}).map((cid) => {
      const def = DATA.checks[cid] || {};
      const hits = evidence.filter((e) => e.check === cid);
      // what stopped the day: a check that holds, or a check that only warns whose finding moved a large share of the
      // day's rows. A warning check's other findings on a held day are evidence beside it: they read Unusual.
      const warns = f.checks[cid] === 'warn';
      const big = hits.filter((e) => e.level === 'held' && e.moved)[0] || null;     // the finding the verdict leads with
      const stops = hits.some((e) => e.level === 'held' && (!warns || e.moved));
      // a check that said nothing and had nothing to judge reads as not judged (nothingToJudge): one rule for every caller
      // (a learned test on a day the file was not judged yet, its cell `n`, says that as its reason: never notJudged with none)
      const unjudged = !stops && !hits.length && state === 'notJudged' && def.learned;
      const nothing = !stops && !hits.length ? nothingToJudge(f, cid, i) || (unjudged ? UNJUDGED_WHY : null) : null;
      const st = stops ? 'held' : hits.length ? 'unusual' : unjudged ? 'notJudged' : nothing ? 'notJudged' : 'passed';
      const check = { id: cid, plain: def.plain || cid, says: def.says || '', kind: def.learned ? 'learned' : 'written', mode: f.checks[cid], state: st, word: WORD[st], evidence: hits,
        overruled: false, moved: null, why: null, empty: nothing === EMPTY_WHY, nothing };
      if (stops && warns) {
        check.overruled = true;
        check.moved = big.moved;
        check.why = `It only warns, but it holds a day when what it finds moves ${fmt.pct(big.moved.at)} of the rows or more: here ${fmt.n(big.moved.n)} of ${fmt.n(big.moved.of)}, ${fmt.pct(big.moved.share)}.`;
      }
      if (cid === 'forest' && aside && st === 'passed') check.aside = aside;
      return check;
    });
    // a held file always shows what stopped it: where the record's numbers do not say which finding did, every check
    // of the held finding reads as it did before
    if (held.length && !checks.some((c) => c.state === 'held')) {
      checks.forEach((c) => { if (c.evidence.some((e) => e.level === 'held')) { c.state = 'held'; c.word = WORD.held; } });
    }
    return checks;
  }

  /**
   * One file on one day: what it is, its state, its rows that day against the 28 days before (the usual range and where
   * the day sits, in the app's words), each coded column's values that day and usually, its checks with the day's state
   * and the evidence, its written rules as known now, what it feeds, sample rows, its month as a strip, and what was
   * sent again, filled or accepted of it.
   */
  State.file = function (id, d) {
    need();
    const f = ix.file[id];
    if (!f || !fileKnown(f)) return null;                    // no such file, or one nobody has described yet
    d = dayArg(d);
    const k = dayKnown(d);
    const i = dayIx(d);
    const rec = recOf(d);
    const out = fileShort(f, d, date.month(d));
    out.date = d;
    out.label = k.label;
    out.day = { outcome: k.outcome, how: k.how, word: k.word, tone: k.tone, said: k.said, isToday: k.isToday };
    out.columns = clone(f.columns || []);
    out.rules = (f.rules || []).map((r) => ruleKnown(f, r));
    out.step = f.step ? clone(f.step) : null;
    out.feeds = { n: f.builds || 0, outputs: DATA.outputs.filter((o) => (o.from || []).indexOf(f.id) >= 0).map((o) => o.id), waiting: [] };
    // the days the data carries rows of this file for
    out.samples = Object.keys(DATA.rows).filter((key) => DATA.rows[key].file === f.id && key.indexOf('#') < 0).map((key) => DATA.rows[key].d).sort();
    // every field is there whatever the day: null (or empty) where the file has nothing to say of it
    Object.assign(out, { past: null, where: null, said: null, normal: null, usualSaid: null, usualOf: null, usualMeans: null, judged: null, picture: null,
      values: [], checks: [], found: [], issue: null, scope: null, readers: null, sent: null, filled: null, stands: null, levels: null,
      sample: null, sampleAgain: null, sampleNote: null, learned: null });
    const arrived = !k.toCome && k.outcome !== 'notArrived' && i !== undefined && Array.isArray(f.rows);
    if (!arrived) return out;

    // the day's rows against the days before
    const past = pastOf(f, i);
    // `few`: too few days before to draw as a shape (a young month: dots, round 5 ruling 1). The record keeps no day before
    // Thu Feb 1, though the judge read six months, so the first week's pictures of "the days before" are drawn from 0 to 6
    out.past = Object.assign({ days: past.days, rows: past.rows, n: past.rows.length, few: past.rows.length < FEW_DAYS, fewBelow: FEW_DAYS }, pastMore(f, d, past));
    out.where = whereOf(out.rows, past.rows, out.usual);
    out.normal = out.state === 'fine';
    out.said = `${fmt.n(out.rows)} rows${out.where ? ` · ${out.where}` : ''}`;
    out.usualSaid = out.usual ? fmt.range(out.usual[0], out.usual[1]) : null;
    // one usual (DATA.md §4): the range the day's check judged the rows by, where the judge kept one (the same as
    // out.judged.usual and out.past.judged); else the middle of the days before
    const byJudge = !!judgedAt(f, i);
    out.usualOf = byJudge ? 'judged' : 'last28';
    out.usualMeans = byJudge ? 'The range the day’s check judges by: a day like it' : `The middle of the ${fmt.n(past.rows.length)} days before`;

    // what was said of it, one row a cause, its checks as the evidence
    const about = (x) => (x.kind === 'file' && x.of === f.id) || x.on === f.id;
    const held = rec ? (rec.held || []).filter(about) : [];
    const unusual = rec ? (rec.unusual || []).filter(about) : [];
    out.found = held.map((x) => Object.assign(findingOf(x), { level: 'held' })).concat(unusual.map((x) => Object.assign(findingOf(x), { level: 'unusual' })));
    const evidence = [];
    held.forEach((x) => evidenceOf(x).forEach((e) => evidence.push(Object.assign({ level: 'held' }, e))));
    unusual.forEach((x) => evidenceOf(x).forEach((e) => evidence.push(Object.assign({ level: 'unusual' }, e))));
    const leads = rec && rec.cause && rec.cause.file === f.id && (held.length || unusual.length);
    out.issue = out.found.length ? { level: held.length ? 'held' : 'unusual', said: leads ? humanOf(rec) : `${f.name}: ${lowerFirst(out.found[0].said)}`, app: out.found[0].said, evidence } : null;
    const judgedRows = held.concat(unusual).map((x) => x.numbers && x.numbers.rows).filter(Boolean)[0];
    if (judgedRows && judgedRows.usual) out.judged = { usual: [Math.round(judgedRows.usual[0]), Math.round(judgedRows.usual[1])], means: 'The range the day’s check judges by: a day like it' };
    out.checks = checksOf(f, out.state, held, evidence, d);
    out.learned = Array.isArray(f.rows) ? learnedOf(f.id, d) : null;

    // each coded column's values that day, and usually
    const levelIx = levelIxOf(f, d);
    out.values = Object.keys(f.values || {}).map((column) => {
      const col = (f.columns || []).find((c) => c.name === column) || {};
      const judged = {};
      held.concat(unusual).forEach((x) => {
        const n = x.numbers;
        if (!n) return;
        [n.cause].concat(n.also || []).forEach((c) => { if (c && c.scale === 'share' && (c.columns || [])[0] === column && c.usual) judged[(c.values || [])[0]] = c; });
      });
      const values = Object.keys(f.values[column]).map((value) => {
        const series = f.values[column][value];
        const n = series[i];
        const share = out.rows ? n / out.rows : null;
        const last28 = last28Of(f, series, i, levelIx);
        const j = judged[value] || null;
        // the usual, twice (DATA.md §4): the judge's own range where the day's verdict has one, else the middle of the last 28 days
        const usual = j ? j.usual.slice() : last28;
        const v = { value, label: value === '(blank)' ? 'Blank' : (col.labels && col.labels[value]) || value, n, share, shareSaid: share === null ? '' : fmt.pct(share),
          usual, usualSaid: usual ? fmt.pctRange(usual[0], usual[1]) : null, usualOf: j ? 'judge' : 'last28', last28, bad: (col.bad || []).indexOf(value) >= 0, judge: null };
        if (j) v.judge = { said: j.said, detail: j.detail || null };
        v.off = !!j || (usual !== null && share !== null && (share < usual[0] - 0.05 || share > usual[1] + 0.05));
        return v;
      }).sort((a, b) => (b.usual ? b.usual[1] : 0) - (a.usual ? a.usual[1] : 0) || b.n - a.n);
      return { column, title: col.title || column, means: col.means || '', values };
    });

    // against the list it is held to
    if (f.scope) out.scope = { inScope: f.scope.inScope[i], missing: (f.scope.missing || {})[i] || 0, out: (f.scope.out || {})[i] || 0, against: 'cmdb_apps', againstName: nameOf('cmdb_apps') };

    // the picture that says what is wrong with it: the day's rows against their usual (a count: an empty file, rows
    // twice), or one coded column's values against theirs (a change of mix). One answer, so every screen draws the same
    const lead = held.concat(unusual).find((x) => x.numbers) || null;
    out.picture = { kind: 'usual', column: null };
    if (lead) {
      const n = lead.numbers;
      const column = n.part ? n.part.column : n.cause && ['volume', 'scope', 'reconcile'].indexOf(n.cause.kind) < 0 ? (n.cause.columns || [])[0] : null;
      if (column && f.values && f.values[column]) out.picture = { kind: 'mix', column };
    }

    // the file sent again, filled, or accepted at a new level, as known now
    const sent = (f.sent || []).filter((s) => s.d === d && ms(s.arrived) <= S.nowMs);
    if (sent.length) out.sent = sent.map((s) => ({ n: s.n, arrived: s.arrived, when: fmt.moment(s.arrived), why: s.why, rows: s.rows, path: s.path }));
    const fill = momentsOf(d).filter((m) => m.item && m.item.fill && m.item.fill.file === f.id).pop();
    if (fill) out.filled = { from: fill.item.fill.from, fromLabel: fmt.day(fill.item.fill.from), rows: fill.item.fill.rows, at: iso(fill.at), by: person(fill.item.by), session: !!fill.session };
    out.stands = out.filled && !(sent.length && k.how === 'corrected') ? { rows: out.filled.rows, how: `filled from ${out.filled.fromLabel}` }
      : sent.length && k.how === 'corrected' ? { rows: sent[sent.length - 1].rows, how: 'sent again' } : null;
    const levels = levelsKnown().filter((l) => l.file === f.id);
    if (levels.length) out.levels = levels;

    // what waits on it, and what readers have of it now
    if (rec && rec.waited && k.holds && held.length) out.feeds.waiting = rec.waited.names.filter((n) => out.feeds.outputs.indexOf(n) >= 0);
    if (held.length) {
      // the last good day while the day is held or was kept back; the day itself once it has gone out (as it arrived,
      // filled, or sent again); the latest day once a later one is out. `meanwhile` is always the last good day
      const r = readersOf(d);
      if (r) {
        const later = r.movedOn && r.now !== d;
        const own = !later && k.out;
        const day = later ? r.now : own ? d : r.day;
        if (day) {
          out.readers = { day, label: fmt.day(day), rows: own ? (out.stands ? out.stands.rows : out.rows) : rowsAt(f, dayIx(day)),
            own, how: own ? (out.stands ? out.stands.how : 'as it arrived') : null, movedOn: later,
            meanwhile: r.day ? { day: r.day, label: r.label, rows: rowsAt(f, dayIx(r.day)) } : null };
        }
      }
    }

    // sample rows: only the files the data carries for that day; where it carries none, a sentence that says so
    const s1 = DATA.rows[`${f.id}@${d}`];
    out.sample = s1 ? { v: 1, path: s1.path, exported: s1.exported, total: s1.total, columns: s1.columns.slice(), rows: clone(s1.rows) } : null;
    const s2 = DATA.rows[`${f.id}@${d}#2`];
    if (s2 && sent.length) out.sampleAgain = { v: 2, path: s2.path, exported: s2.exported, total: s2.total, columns: s2.columns.slice(), rows: clone(s2.rows) };
    if (!out.sample) {
      out.sampleNote = out.samples.length ? `The data carries this file’s rows for ${fmt.list(out.samples.map((x) => fmt.day(x)))} only: its rows on ${k.label} are not in it.`
        : `The data carries no rows of this file: its rows on ${k.label} are not in it.`;
    }
    return out;
  };

  /** The first day of the latest level accepted for a file before a day (its index), or -1 where none was. */
  function levelIxOf(f, d) {
    const levelFrom = levelsKnown().filter((l) => l.file === f.id && l.from < d).map((l) => l.from).sort().pop() || null;
    return levelFrom ? dayIx(levelFrom) : -1;
  }
  /**
   * A value's usual share over the last 28 days before day i, as [low, high]: the middle of them (10th to 90th
   * percentile) from three days on, else null. Once a new level is accepted, a later day's usual is what the days since
   * that level say: the check has learned it (a day or two give their own range). State.file's values and State.room's
   * written bands both read it, so the two never say two usuals.
   */
  function last28Of(f, series, i, levelIx) {
    const shares = [];
    for (let j = Math.max(0, i - 28, levelIx); j < i; j++) { const r = rowsAt(f, j); if (r) shares.push(series[j] / r); }
    shares.sort((a, b) => a - b);
    return shares.length >= 3 ? [quantile(shares, 0.1), quantile(shares, 0.9)]
      : shares.length && levelIx >= 0 ? [shares[0], shares[shares.length - 1]] : null;
  }

  /** The new levels accepted by now: the record's, and the session's. */
  function levelsKnown() {
    const out = [];
    DATA.files.forEach((f) => (f.levels || []).forEach((l) => {
      const dropped = S.dropped[momentIdOfLevel(f.id, l)];
      if (ms(l.at) <= S.nowMs && !dropped) out.push({ file: f.id, from: l.from, fromLabel: fmt.day(l.from), at: l.at, by: person(l.by), session: false });
    }));
    S.levels.forEach((l) => out.push(Object.assign(clone(l), { fromLabel: fmt.day(l.from), by: person(l.by), session: true })));
    return out;
  }
  function momentIdOfLevel(file, level) {
    const m = ix.moments.find((x) => x.kind === 'decided' && x.item.level && x.item.level.file === file && x.item.level.from === level.from);
    return m ? m.id : '';
  }

  /**
   * The two versions of a file that was sent again, compared by its key: rows, keys, repeated, onlyFirst, onlySecond,
   * changed, byColumn, examples (as the data counts them), each coded value's count in both, and a sentence.
   * Null until the second version has arrived.
   */
  State.compare = function (id, d) {
    need();
    const f = ix.file[id];
    const c = DATA.compared.find((x) => x.file === id && x.d === d);
    const sent = f ? (f.sent || []).find((s) => s.d === d && ms(s.arrived) <= S.nowMs) : null;
    if (!f || !c || !sent) return null;
    const i = dayIx(d);
    const cols = Object.keys(c.byColumn || {});
    const said = c.rows[0] === 0 ? `The first file was empty. The one sent again has ${fmt.n(c.rows[1])} rows.`
      : c.repeated[0] > 0 && c.changed === 0 ? `The first file had ${fmt.n(c.repeated[0])} rows that repeat a key. The one sent again has each once: ${fmt.n(c.rows[1])} rows.`
      : `${fmt.n(c.changed)} of ${fmt.n(c.keys[1])} rows differ${cols.length ? `, all in ${fmt.list(cols)}` : ''}.`;
    const byValue = [];
    Object.keys(sent.values || {}).forEach((column) => {
      Object.keys(sent.values[column]).forEach((value) => {
        const first = f.values && f.values[column] && f.values[column][value] ? f.values[column][value][i] : 0;
        const col = (f.columns || []).find((x) => x.name === column) || {};
        byValue.push({ column, title: col.title || column, value, label: value === '(blank)' ? 'Blank' : (col.labels && col.labels[value]) || value,
          first, second: sent.values[column][value], firstShare: c.rows[0] ? first / c.rows[0] : null, secondShare: c.rows[1] ? sent.values[column][value] / c.rows[1] : null });
      });
    });
    return Object.assign(clone(c), { name: f.name, label: fmt.day(d), arrived: sent.arrived, when: fmt.moment(sent.arrived), why: sent.why, said, byValue,
      first: DATA.rows[`${id}@${d}`] ? clone(DATA.rows[`${id}@${d}`]) : null, second: DATA.rows[`${id}@${d}#2`] ? clone(DATA.rows[`${id}@${d}#2`]) : null });
  };

  // ================================================================================================ the pipeline ====

  /** A level of the canvas as the data has it, with the catalogue flows the session added as cards on the estate's own. */
  function canvasOf(level) {
    const c = DATA.canvas[level];
    if (!c) return null;
    if (level !== 'top' || !S.flows.length) return c;
    const nodes = c.nodes.slice(), edges = c.edges.slice(), cards = [];
    S.flows.forEach((added) => {
      const cat = DATA.catalogue.find((x) => x.id === added.id);
      const id = `flow:${cat.id}`;
      nodes.push({ id, kind: 'flow', flow: cat.id, name: cat.name, has: fmt.plural(cat.steps.length, 'step'), reads: cat.reads.map((r) => `flow:${r.id}`), added: true, since: date.of(added.at) });
      cat.reads.forEach((r) => edges.push([`flow:${r.id}`, id]));
      cards.push(id);
    });
    const sections = c.sections.map((s) => (s.id === '_flows' ? Object.assign({}, s, { nodes: s.nodes.concat(cards) }) : s));
    return Object.assign({}, c, { nodes, edges, sections });
  }

  function graphOf(c) {
    const out = {}, inn = {}, kind = {};
    c.nodes.forEach((n) => { out[n.id] = []; inn[n.id] = []; kind[n.id] = n.kind; });
    c.edges.forEach((e) => { if (out[e[0]] && inn[e[1]]) { out[e[0]].push(e[1]); inn[e[1]].push(e[0]); } });
    return { out, inn, kind, has: (id) => !!out[id] };
  }
  /** Everything a node leads to (or comes from), however far. */
  function reach(start, adj) {
    const seen = {}, q = [start];
    while (q.length) {
      const x = q.shift();
      (adj[x] || []).forEach((y) => { if (!seen[y] && y !== start) { seen[y] = true; q.push(y); } });
    }
    return Object.keys(seen);
  }
  /**
   * The way from one node to each of some others, as one tree: the nodes and edges on those ways, the shortest first.
   * A way keeps to what is touched: the targets, the level's steps, and the card of a flow only where `card` says that
   * flow is touched too. Where that reaches a target by no way, the level's other outputs may be passed as well.
   * So what a file holds back is reached through what is built from it, not through a flow that only reads the same things.
   */
  function treeTo(g, start, targets, card) {
    const search = (may) => {
      const parent = {};
      parent[start] = null;
      const q = [start];
      while (q.length) {
        const x = q.shift();
        g.out[x].forEach((y) => { if (!(y in parent) && may(y)) { parent[y] = x; q.push(y); } });
      }
      return parent;
    };
    const isTarget = (id) => targets.indexOf(id) >= 0;
    const strict = search((id) => isTarget(id) || g.kind[id] === 'step' || (g.kind[id] === 'flow' && card(id)));
    const loose = search((id) => g.kind[id] !== 'flow' || card(id));
    const nodes = {}, seen = {}, edges = [];
    targets.forEach((t) => {
      const parent = t in strict ? strict : loose;
      if (!(t in parent) || t === start) return;
      nodes[start] = true;
      for (let x = t; parent[x] !== null; x = parent[x]) {
        nodes[x] = true;
        const key = `${parent[x]}>${x}`;
        if (!seen[key]) { seen[key] = true; edges.push([parent[x], x]); }
      }
    });
    // in the order a path is drawn: from the start outward, an edge after the one that leads to it
    const far = {};
    far[start] = 0;
    for (let pass = 0, moved = true; moved && pass <= edges.length; pass++) {
      moved = false;
      edges.forEach((e) => { if (far[e[0]] !== undefined && (far[e[1]] === undefined || far[e[1]] > far[e[0]] + 1)) { far[e[1]] = far[e[0]] + 1; moved = true; } });
    }
    const ordered = edges.map((e, i) => ({ e, i, at: far[e[0]] === undefined ? Infinity : far[e[0]] })).sort((x, y) => x.at - y.at || x.i - y.i).map((x) => x.e);
    return { nodes: Object.keys(nodes), edges: ordered };
  }

  const flowOfNode = (id) => (ix.file[id] ? ix.file[id].flow : ix.output[id] ? ix.output[id].flow : ix.node[id] ? DATA.canvas[ix.node[id].level].flow : addedGiver(id) ? addedGiver(id).id : null);
  /** A node as a level draws it: itself where it is on the level, else the card of the flow it belongs to. */
  function nodeOnLevel(g, id) {
    if (g.has(id)) return id;
    const flow = flowOfNode(id);
    return flow !== null && g.has(`flow:${flow}`) ? `flow:${flow}` : null;
  }

  /**
   * A level of the pipeline on a day: 'top' (the estate's own flow) or a read flow's id ('feeds'). nodes carry each
   * node's state that day (fine, unusual, held, waiting, kept, notJudged, toCome, notArrived) with a word, a tone, and
   * its role in the hold (cause, path, waits). hold is the hold drawn: the cause, one path to what waits on this level,
   * how many more wait elsewhere, and whether it is still open. focus is the node a paused day opens on.
   */
  State.canvas = function (level, d) {
    need();
    level = level || 'top';
    d = dayArg(d);
    const c = canvasOf(level);
    if (!c) return null;
    const k = dayKnown(d);
    const rec = recOf(d);
    const i = dayIx(d);
    const g = graphOf(c);
    const arrived = !k.toCome && k.outcome !== 'notArrived' && !!rec;
    const waitedNames = arrived && rec.waited ? rec.waited.names : [];
    const heldOf = arrived ? (rec.held || []).map((f) => f.of) : [];
    const unusualOf = arrived ? (rec.unusual || []).map((f) => f.of) : [];

    let hold = null;
    if (arrived && rec.cause && (rec.held || []).length && (k.outcome === 'waiting' || k.outcome === 'decided' || k.outcome === 'kept')) {
      const cause = nodeOnLevel(g, rec.cause.file || rec.cause.of);
      const waits = c.nodes.filter((n) => waitedNames.indexOf(n.id) >= 0).map((n) => n.id);
      if (cause) {
        // another flow's card is on the way only where that flow held the day too, or gives something that waits
        const touched = (id) => { const fl = ix.flow[id.slice(5)]; return !!fl && (flowCell(fl, d) === 'held' || fl.gives.some((x) => waitedNames.indexOf(x) >= 0)); };
        const tree = treeTo(g, cause, waits, touched);
        hold = { open: k.holds, cause, causeIsFlow: cause.indexOf('flow:') === 0, file: rec.cause.file || null, name: nameOf(rec.cause.file || rec.cause.of), short: shortOf(rec.cause.file || rec.cause.of), said: humanOf(rec),
          path: tree.edges, nodes: tree.nodes, waits, elsewhere: waitedNames.length - waits.length, total: waitedNames.length };
      }
    }

    const nodes = c.nodes.map((n) => {
      let state;
      if (n.kind === 'file') state = fileCell(ix.file[n.id], d, k);      // as State.file has it: a fixed file is there whatever the day
      else if (k.toCome) state = 'toCome';
      else if (!arrived) state = 'notArrived';
      else if (n.kind === 'flow') state = n.added ? (d < n.since ? 'notBuilt' : 'fine') : flowCell(ix.flow[n.flow], d);
      else if (n.kind === 'output') {
        const own = CELL[ix.output[n.id].days.charAt(i)] || 'fine';
        state = waitedNames.indexOf(n.id) < 0 ? own : k.holds ? 'waiting' : k.outcome === 'kept' ? 'kept' : own;
      } else state = heldOf.indexOf(n.id) >= 0 ? 'held' : unusualOf.indexOf(n.id) >= 0 ? 'unusual' : 'fine';
      const out = Object.assign({}, n, { title: nameOf(n.id), state, word: CELL_WORD[state], tone: toneOn(state, k), role: null });
      if (n.kind === 'flow') out.enter = n.added ? null : levelOfFlow(n.flow);
      if (n.added) Object.assign(out, illustration('A flow added in this session: the record has no days of it'));
      if (hold) out.role = n.id === hold.cause ? 'cause' : hold.waits.indexOf(n.id) >= 0 ? 'waits' : hold.nodes.indexOf(n.id) >= 0 ? 'path' : null;
      return out;
    });
    const files = c.nodes.filter((n) => n.kind === 'file').map((n) => n.id);
    // where the day's hold is, whatever level this is: so a level that shows nothing of it can still point at it
    let heldAt = null;
    if (arrived && rec.cause && (rec.held || []).length && (k.outcome === 'waiting' || k.outcome === 'decided' || k.outcome === 'kept')) {
      const at = levelOfFlow(rec.cause.flow || '');
      heldAt = { level: at, name: DATA.canvas[at] ? DATA.canvas[at].name : flowName(rec.cause.flow), here: at === level, file: rec.cause.file || null, fileName: nameOf(rec.cause.file || rec.cause.of), said: humanOf(rec), open: k.holds };
    }
    return {
      level, flow: c.flow, name: c.name, date: d, label: k.label, day: { outcome: k.outcome, how: k.how, word: k.word, tone: k.tone, isToday: k.isToday },
      nodes, edges: c.edges.map((e) => e.slice()),
      groups: (files.length ? [{ id: '_files', name: 'Files', nodes: files }] : []).concat(c.sections.map((s) => ({ id: s.id, name: s.name, nodes: s.nodes.slice() }))),
      hold,
      heldAt,
      focus: hold ? hold.cause : null,
      levels: Object.keys(DATA.canvas).map((id) => ({ id, name: DATA.canvas[id].name })),
    };
  };

  /**
   * What a node is built from and what is built from it, as ids of one level's canvas, for the focus: up, down, and
   * keep (the node with both). level defaults to the node's own. A node of another flow stands as that flow's card
   * (node says which); a file seen that way keeps only what is built from that file. files and outputs name every file
   * an output is built from, and every output built from a file, whatever the flow.
   */
  State.lineage = function (id, level) {
    need();
    const home = ix.node[id] ? ix.node[id].level : 'top';
    level = level || home;
    const c = canvasOf(level);
    const none = { id, level, node: null, viaFlow: false, up: [], down: [], keep: [], files: [], outputs: [] };
    if (!c) return none;
    const g = graphOf(c);
    const node = nodeOnLevel(g, id);
    const out = Object.assign({}, none, {
      files: ix.output[id] ? (ix.output[id].from || []).slice() : ix.file[id] ? [id] : [],
      outputs: ix.file[id] ? DATA.outputs.filter((o) => (o.from || []).indexOf(id) >= 0).map((o) => o.id) : [],
    });
    if (!node) return out;
    out.node = node;
    out.viaFlow = node !== id;
    out.up = reach(node, g.inn);
    out.down = reach(node, g.out);
    if (out.viaFlow && ix.file[id]) {
      const built = out.down.filter((n) => out.outputs.indexOf(n) >= 0);
      const gives = (card) => { const fl = ix.flow[card.slice(5)]; return !!fl && fl.gives.some((x) => out.outputs.indexOf(x) >= 0); };
      out.down = treeTo(g, node, built, gives).nodes.filter((n) => n !== node);
      out.up = [];
    }
    out.keep = [node].concat(out.up, out.down);
    return out;
  };

  function flowShort(f, d, ym) {
    const k = dayKnown(d);
    const i = dayIx(d);
    const state = k.toCome ? 'toCome' : k.outcome === 'notArrived' || i === undefined ? 'notArrived' : flowCell(f, d);
    const out = { id: f.id, level: levelOfFlow(f.id), name: f.name, about: plainAbout(f.about), has: f.has, files: f.files.slice(), steps: f.steps.length, gives: f.gives.slice(),
      reads: f.reads.slice(), readBy: f.readBy.slice(), state, word: CELL_WORD[state], tone: toneOn(state, k), strip: null, said: null };
    if (ym) {
      out.strip = stripOf(f.days, ym, null, (x) => flowCell(f, x));
      const whole = date.days(ym).every((x) => dayKnown(x).outcome !== 'toCome' && dayKnown(x).outcome !== 'notArrived');
      out.said = whole && f.said && f.said[ym] ? f.said[ym] : null;      // the app's sentence for a whole month only
    }
    return out;
  }

  /** A catalogue flow added in this session, as a flow: it has no file and no level of its own, and the record has no
   * day of it, so its days from the day it was added are said fine by inference, and say so. */
  function addedFlow(cat, d, ym) {
    const k = dayKnown(d);
    const since = date.of(cat.at);
    const state = d < since ? 'notBuilt' : k.toCome ? 'toCome' : k.outcome === 'notArrived' ? 'notArrived' : 'fine';
    const out = Object.assign({ id: cat.id, level: null, name: cat.name, about: cat.about, has: fmt.plural(cat.steps.length, 'step'), files: [], steps: cat.steps.length, gives: cat.gives.map((g) => g.id),
      reads: cat.reads.map((r) => r.id), readBy: [], state, word: CELL_WORD[state], tone: CELL_TONE[state], strip: null, said: null, added: true, since, sinceLabel: fmt.day(since), by: person(cat.by) },
      illustration('A flow added in this session: the record has no days of it'));
    if (ym) {
      out.strip = addedStrip(since, ym);
      out.said = null;
    }
    return out;
  }
  /** A month of a flow added here, or of a table it gives: not built before the day it was added, fine by inference from then on. */
  function addedStrip(since, ym) {
    return date.days(ym).map((x) => { const kx = dayKnown(x); const st = x < since ? 'notBuilt' : kx.toCome ? 'toCome' : kx.outcome === 'notArrived' ? 'notArrived' : 'fine'; return { d: x, dom: kx.dom, state: st, word: CELL_WORD[st], tone: CELL_TONE[st], isToday: kx.isToday }; });
  }

  /** The estate's own flow first, then the four it reads, then any added in this session: each with its state on a day
   * and its strip for a month. */
  State.flows = function (d, ym) {
    need();
    d = dayArg(d);
    ym = isMonth(ym) ? ym : date.month(d);
    return DATA.flows.map((f) => flowShort(f, d, ym)).concat(addedBy(todayD()).map((cat) => addedFlow(cat, d, ym)));
  };

  /** One flow on a day: what it is, its files (with their states), its level of the canvas, its month. */
  State.flow = function (id, d) {
    need();
    const f = ix.flow[id === 'top' ? '' : id];
    d = dayArg(d);
    if (!f) {
      const cat = addedBy(todayD()).find((c) => c.id === id) || null;
      if (!cat) return null;
      const out = addedFlow(cat, d, date.month(d));
      const ran = catalogueEntry(catalogued(cat.id)).ran;
      return Object.assign(out, { date: d, label: fmt.day(d), fileList: [], owner: [person(cat.by)], days: { held: [], unusual: [], waited: [] },
        readsSaid: `Reads ${fmt.list(cat.reads.map((r) => r.name))}`, outputs: cat.gives.map((g) => ({ id: g.id, name: nameOf(g.id), about: g.about })), ran });
    }
    const out = flowShort(f, d, date.month(d));
    out.date = d;
    out.label = fmt.day(d);
    out.fileList = f.files.map((fid) => fileShort(ix.file[fid], d));
    out.owner = (DATA.flow.owners.find((o) => o.of === f.id) || { by: [] }).by.map(person);
    out.days = { held: f.held.filter((x) => x <= todayD()), unusual: f.unusual.filter((x) => x <= todayD()), waited: (f.waited || []).filter((x) => x <= todayD()) };
    return out;
  };

  /** One step (a notebook cell that is not published) on a day: what it does, what it reads, its rules, what it said. */
  State.step = function (id, d) {
    need();
    const at = ix.node[id];
    if (!at) return null;
    d = dayArg(d);
    const k = dayKnown(d);
    const rec = recOf(d);
    const n = at.node;
    const arrived = !k.toCome && k.outcome !== 'notArrived' && !!rec;
    const held = arrived ? (rec.held || []).filter((f) => f.of === id) : [];
    const unusual = arrived ? (rec.unusual || []).filter((f) => f.of === id) : [];
    const state = k.toCome ? 'toCome' : !arrived ? 'notArrived' : held.length ? 'held' : unusual.length ? 'unusual' : 'fine';
    const file = n.on ? ix.file[n.on] : null;
    const DOES = { sql: 'A query', expectations: 'A check of each row against written rules', fill: 'Fills a paused day from another day' };
    return { id, name: n.name, title: nameOf(id), short: shortOf(id), kind: n.kind, does: n.does, doesSaid: DOES[n.does] || n.does, level: at.level, flow: DATA.canvas[at.level].flow, flowName: DATA.canvas[at.level].name,
      layer: n.layer || null, watched: !!n.watched, on: n.on || null, onName: n.on ? nameOf(n.on) : null, onShort: n.on ? shortOf(n.on) : null, reads: (n.reads || []).map((r) => ({ id: r, name: nameOf(r), short: shortOf(r) })),
      rules: file && file.step && file.step.id === id ? clone(file.step.rules) : [],
      date: d, label: k.label, state, word: CELL_WORD[state], tone: toneOn(state, k),
      found: held.map((x) => Object.assign(findingOf(x), { level: 'held' })).concat(unusual.map((x) => Object.assign(findingOf(x), { level: 'unusual' }))) };
  };

  // ======================================================================================================= outputs ====

  /** Whether the session left a day as the record finally has it: then the record's tables of that day are the day's. */
  function asRecorded(d, k) {
    const st = standing(d);
    return !!st && st.final && !!PUBLISHED[k.outcome];
  }

  /** A table's rows on a day that readers have, where the record has them for the day as it stands here. */
  function rowsOut(o, d) {
    const rec = recOf(d);
    const waited = rec && rec.waited ? rec.waited.names.indexOf(o.id) >= 0 : false;
    return !waited || asRecorded(d, dayKnown(d)) ? o.rows[dayIx(d)] : null;
  }

  /** What readers have of a table while its day holds it back: the last good day's, or the latest day's once a later day is out. */
  function readersHave(d, rowsOn) {
    const r = readersOf(d);
    const day = r ? (r.movedOn && r.now !== d ? r.now : r.day) : null;
    return day ? { day, label: fmt.day(day), rows: rowsOn(day), movedOn: r.movedOn && r.now !== d } : null;
  }

  function outputOn(o, d, k, ym) {
    const rec = recOf(d);
    const i = dayIx(d);
    const arrived = !k.toCome && k.outcome !== 'notArrived' && !!rec;
    const waited = arrived && rec.waited ? rec.waited.names.indexOf(o.id) >= 0 : false;
    const own = arrived ? CELL[o.days.charAt(i)] || 'fine' : null;
    const state = k.toCome ? 'toCome' : !arrived ? 'notArrived' : waited && k.holds ? 'waiting' : waited && k.outcome === 'kept' ? 'kept' : 'published';
    const WORD = { published: 'Published', waiting: 'Waits', kept: 'Not published', toCome: 'To come', notArrived: 'Not arrived' };
    const out = { id: o.id, name: nameOf(o.id), short: shortOf(o.id), flow: o.flow, flowName: flowName(o.flow), level: levelOfFlow(o.flow), section: o.section, layer: o.layer, about: o.about, noun: clone(o.noun),
      watched: !!o.watched, context: o.context || null, contract: o.contract ? { id: o.contract.id, version: o.contract.version, status: o.contract.status } : null,
      from: (o.from || []).length, state, word: WORD[state], tone: state === 'waiting' ? 'bad' : state === 'kept' ? 'muted' : '', own, rows: null, readers: null, strip: null };
    if (arrived) {
      // the table's rows are the record's for the day as it finally stood: said only where the day stands that way now
      const real = !waited || (state === 'waiting' ? rec.outcome === 'waiting' : state === 'kept' ? false : asRecorded(d, k));
      if (real) out.rows = o.rows[i];
      else if (state !== 'kept') Object.assign(out, illustration('The record keeps this table as the day finally stood, not as it stands here'));
      if (state === 'waiting' || state === 'kept') {
        const have = readersHave(d, (day) => rowsOut(o, day));
        if (have) out.readers = have;
      }
    }
    if (ym) out.strip = stripOf(o.days, ym, o.waited);
    return out;
  }

  /** An output of a catalogue flow added in this session, on a day: published from the day it was added. The data has
   * the flow run on one day only, so its rows are said for that day alone. */
  function addedOutputOn(cat, gv, d, k) {
    const ranDay = DATA.published.catalogue.d;
    const ran = (DATA.published.catalogue.flows[cat.id] || {})[gv.id] || null;
    const arrived = !k.toCome && k.outcome !== 'notArrived';
    const state = k.toCome ? 'toCome' : !arrived ? 'notArrived' : 'published';
    const WORD = { published: 'Published', toCome: 'To come', notArrived: 'Not arrived' };
    const real = arrived && d === ranDay && !!ran;
    return Object.assign({ id: gv.id, name: nameOf(gv.id), flow: cat.id, flowName: cat.name, level: null, section: cat.name, layer: 'gold', about: gv.about, noun: { one: 'row', many: 'rows' },
      watched: false, context: null, contract: null, from: 0, state, word: WORD[state], tone: '', own: arrived ? 'fine' : null, rows: real ? ran.rows : null, readers: null, strip: null, added: true },
      real || !arrived ? {} : illustration(`The data has this flow run on ${fmt.day(ranDay)} only: its rows on ${fmt.day(d)} are not in it`));
  }
  /** The catalogue flow of this session that gives an output, or null. */
  const addedGiver = (id) => S.flows.map((f) => catalogued(f.id)).find((c) => c.gives.some((g) => g.id === id)) || null;

  /**
   * The published tables on a day: how many went out, wait or were kept back, then each with its state, its rows where
   * the record has them for the day as it stands, what readers have of it meanwhile, and its contract's version.
   */
  State.outputs = function (d) {
    need();
    d = dayArg(d);
    const k = dayKnown(d);
    const list = DATA.outputs.map((o) => outputOn(o, d, k));
    // a flow added here has outputs from the day it was added: the days before it are as they were
    addedBy(d).forEach((cat) => cat.gives.forEach((gv) => list.push(addedOutputOn(cat, gv, d, k))));
    const count = (state) => list.filter((o) => o.state === state).length;
    const readers = latestPublished(todayD());
    return { date: d, label: k.label, isToday: k.isToday, day: { outcome: k.outcome, how: k.how, word: k.word, tone: k.tone },
      of: list.length, published: count('published'), waiting: count('waiting'), kept: count('kept'),
      readers: readers ? { day: readers, label: fmt.day(readers), said: `Readers see ${fmt.day(readers)}`, isThis: readers === d } : null,
      list, flows: uniq(list.map((o) => o.flow)).map((flow) => ({ flow, name: flowName(flow), added: !ix.flow[flow] && flow !== '', outputs: list.filter((o) => o.flow === flow).map((o) => o.id) })) };
  };

  /** One published table on a day: all of the above for it, with its contract in full, what it reads, the files it is built from, the 28 days before, and its month. */
  State.output = function (id, d) {
    need();
    const o = ix.output[id];
    d = dayArg(d);
    const k = dayKnown(d);
    const i = dayIx(d);
    if (!o) {
      // an output of a flow added in this session: what the data has of it is its one run
      const cat = addedGiver(id);
      if (!cat) return null;
      const gv = cat.gives.find((g) => g.id === id);
      const ran = (DATA.published.catalogue.flows[cat.id] || {})[id] || null;
      const ranDay = DATA.published.catalogue.d;
      const out = addedOutputOn(cat, gv, d, k);
      const since = date.of(S.flows.find((f) => f.id === cat.id).at);
      if (d < since) { Object.assign(out, { state: 'notBuilt', word: 'Not built yet', own: null, rows: null }); delete out.illustration; delete out.why; }
      out.strip = addedStrip(since, date.month(d));            // as its flow's: a table has a strip whoever gives it
      return Object.assign(out, { date: d, label: k.label, since, sinceLabel: fmt.day(since), contract: null, found: [], past: null,
        reads: cat.reads.map((r) => ({ id: `flow:${r.id}`, name: r.name })), files: [],
        columns: ran ? ran.columns.slice() : [],
        ran: ran ? Object.assign({ day: ranDay, label: fmt.day(ranDay), rows: ran.rows, columns: ran.columns.slice(), first: clone(ran.first) },
          ranDay === d ? {} : illustration(`The data has this flow run on ${fmt.day(ranDay)} only: these rows are that day’s`)) : null });
    }
    const out = outputOn(o, d, k, date.month(d));
    out.date = d;
    out.label = k.label;
    out.contract = o.contract ? clone(o.contract) : null;
    out.reads = (o.reads || []).map((r) => ({ id: r, name: nameOf(r), short: shortOf(r) }));
    out.files = (o.from || []).map((f) => ({ id: f, name: nameOf(f), short: shortOf(f) }));
    out.past = null;
    out.found = [];
    if (i !== undefined && !k.toCome) {
      const days = [], rows = [];
      for (let j = Math.max(0, i - 28); j < i; j++) { days.push(DATA.meta.days[j]); rows.push(o.rows[j]); }
      out.past = { days, rows, n: rows.length };
    }
    const rec = recOf(d);
    if (rec && !k.toCome && k.outcome !== 'notArrived') {
      const mine = (x) => x.of === id;
      out.found = (rec.held || []).filter(mine).map((x) => Object.assign(findingOf(x), { level: 'held' })).concat((rec.unusual || []).filter(mine).map((x) => Object.assign(findingOf(x), { level: 'unusual' })));
    }
    return out;
  };

  // ========================================================================================================= score ====

  function byControlOn(d) {
    const i = dayIx(d), out = {};
    Object.keys(DATA.score.byControl).forEach((id) => { const v = DATA.score.byControl[id][i]; if (v !== null && v !== undefined) out[id] = v; });
    return out;
  }

  /** The score as known now, over the whole record or one month. */
  function scoreFacts(ym) {
    const sc = DATA.score;
    const days = ym ? date.days(ym).filter((d) => dayIx(d) !== undefined) : DATA.meta.days;
    const series = days.map((d) => {
      const k = dayKnown(d), i = dayIx(d), score = scoreOn(d, k), on = score !== null;
      return { d, dom: k.dom, toCome: !!k.toCome, score, coverage: on ? sc.coverage[i] : null, applying: on ? sc.applying[i] : null, evidence: on ? sc.evidence[i] : null, failing: on ? sc.failing[i] : null };
    });
    const known = series.filter((p) => p.score !== null);
    const read = scoreRead(known.map((p) => ({ day: p.d, score: p.score })));
    const first = known[0] || null, latest = known[known.length - 1] || null;
    let checks = null, movers = [];
    if (latest) {
      checks = { applying: latest.applying, evidence: latest.evidence, failing: latest.failing, failingChange: fmt.signedN(latest.failing - first.failing), since: first.d, coverage: latest.coverage };
      checks.said = `${fmt.n(checks.failing)} of ${fmt.n(checks.evidence)} checks failing (${checks.failingChange} since ${fmt.day(first.d)}) · coverage ${checks.coverage.toFixed(1)}%: ${fmt.n(checks.evidence)} of ${fmt.n(checks.applying)} checks have evidence.`;
      // `said` is the app's own line, and it sets the recorded coverage beside a count it is not the share of: coverage
      // is weighted (a check by its control's weight, an application by its tier), so 19,164 of 21,314 is 89.9%, not
      // the 90.8 recorded. A screen says the three facts apart, each from its own sentence, and never pairs the last two
      checks.failingSaid = `${fmt.n(checks.failing)} of ${fmt.n(checks.evidence)} checks failing (${checks.failingChange} since ${fmt.day(first.d)})`;
      checks.evidenceSaid = `${fmt.n(checks.evidence)} of ${fmt.n(checks.applying)} checks have evidence`;
      checks.coverageSaid = `Coverage ${checks.coverage.toFixed(1)}%, weighted by control and tier`;
      movers = moversOf(byControlOn(first.d), byControlOn(latest.d), 4).map((m) => ({ id: m.id, name: sc.controls[m.id] || m.id, from: m.from, to: m.to, delta: m.delta, change: fmt.signedN(m.delta) }));
    }
    const noScore = series.filter((p) => p.score === null && !p.toCome && dayKnown(p.d).outcome !== 'notArrived').map((p) => p.d);
    return { series, known, read, first, latest, checks, movers, noScore, noScoreWhy: noScore.map((d) => noScoreWhy(d)) };
  }

  /**
   * The score, as known now, for the whole record or one month: the series (score and coverage a day; nothing where a
   * day waits or is to come), the latest, the reading in the app's words, the band it kept to, the checks behind it,
   * what moved it (applications failing each control), the days with no score, the notes to write on the chart (rule
   * changes and events), where a change cut a line, the line with that step taken out, and each control's own series.
   */
  State.score = function (ym) {
    need();
    const sc = DATA.score;
    ym = isMonth(ym) ? ym : null;
    const f = scoreFacts(ym);
    const inRange = (d) => f.series.length && d >= f.series[0].d && d <= f.series[f.series.length - 1].d;
    const notes = [];
    changesKnown().forEach((c) => {
      if (!inRange(c.from)) return;
      const cut = (c.cuts || [])[0];
      notes.push({ d: c.from, label: fmt.day(c.from), kind: 'change', id: c.id, title: c.said, coming: c.coming, on: cut ? cut.series : null, step: cut ? round1(cut.step) : null, said: cut ? cut.said : c.step ? c.step.said : null });
    });
    eventsKnown().forEach((e) => { if (inRange(e.from)) notes.push({ d: e.from, label: fmt.day(e.from), kind: 'event', id: e.id, title: e.name, coming: false, on: null, step: null, said: e.kindSaid }); });
    notes.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
    const cuts = sc.cuts.filter((c) => inRange(c.day) && scoreOn(c.day) !== null && changesKnown().some((x) => x.id === c.change))
      .map((c) => { const ch = ix.change[c.change]; const own = (ch.cuts || []).find((x) => x.series === c.series) || {}; return { series: c.series, d: c.day, label: fmt.day(c.day), change: c.change, step: round1(c.step), said: own.said || null }; });
    const adjusted = {};
    if (cuts.length) {
      Object.keys(sc.adjusted).forEach((key) => { adjusted[key] = f.series.map((p) => (p[key] === null ? null : sc.adjusted[key][dayIx(p.d)])); });
      adjusted.said = 'The line with the change’s own step taken out. Nobody published these numbers.';
    }
    return {
      title: sc.title, about: sc.about, month: ym || null,
      series: f.series,
      latest: f.latest ? { d: f.latest.d, label: fmt.day(f.latest.d), score: f.latest.score, coverage: f.latest.coverage } : null,
      read: f.read ? { head: f.read.head, said: f.read.said, verdict: f.read.verdict, change: fmt.signed(f.read.delta), delta: f.read.delta, low: f.read.low, high: f.read.high, days: f.read.days,
        first: f.read.first, last: f.read.last, biggest: f.read.biggest ? { day: f.read.biggest.day, from: f.read.biggest.from, change: fmt.signed(f.read.biggest.delta) } : null } : null,
      band: f.read ? { low: f.read.low, high: f.read.high } : null,
      checks: f.checks, movers: f.movers, noScore: f.noScore, noScoreWhy: f.noScoreWhy,
      notes, cuts, adjusted,
      byControl: Object.keys(sc.byControl).map((id) => ({ id, name: sc.controls[id] || id, series: f.series.map((p) => (p.score === null ? null : sc.byControl[id][dayIx(p.d)])) })),
    };
  };

  // ============================================================================================= the status page ====

  /**
   * A month for leadership: the answer first, the few states said by what readers got, a bar a day, what was done about
   * each day that did not go out on its own, the score with its parts, and whether the month's number can be quoted.
   */
  State.status = function (ym) {
    need();
    ym = monthArg(ym);
    const m = State.month(ym);
    const s = m.counts;
    // said by what readers have: a day whose corrected file waits for a decision is published where a version of it
    // went out, and paused only where what it held back still waits
    const arrivedDays = m.days.filter((d) => !d.toCome && d.outcome !== 'notArrived');
    const published = arrivedDays.filter((d) => d.out).length;
    const held = arrivedDays.filter((d) => d.holds).length;
    const again = arrivedDays.filter((d) => d.outcome === 'waiting' && !d.holds);
    const answer = !s.arrived ? 'No day has arrived yet.'
      : `${held ? `${fmt.plural(held, 'day')} ${held === 1 ? 'is' : 'are'} paused. ${fmt.n(published)} of ${fmt.n(s.arrived)} are published.`
        : s.kept ? `${fmt.n(published)} of ${fmt.plural(s.arrived, 'day')} are published. ${fmt.plural(s.kept, 'day')} ${s.kept === 1 ? 'was' : 'were'} kept back.`
          : `Every day is published: ${fmt.n(published)} of ${fmt.n(s.arrived)}.`}${again.length ? ` A corrected file for ${fmt.list(again.map((d) => d.label))} waits for a decision.` : ''}`;
    const f = scoreFacts(ym);
    const score = State.score(ym);
    const caveats = f.noScoreWhy.map((x) => x.said);
    score.cuts.forEach((c) => {
      const ch = ix.change[c.change];
      const moved = ch.step && ch.step.moved.find((x) => x.measure === c.series);
      const scoreMoved = ch.step && ch.step.moved.some((x) => x.measure === 'score');
      // the change's own step: the same day run with and without it. The day's published score may still differ from the day before's
      if (moved) caveats.push(`${cap(c.series)} fell ${Math.abs(c.step).toFixed(1)} points on ${c.label}, from ${moved.without} to ${moved.with}, by a change to the rules alone: ${lowerFirst(changeSaid(ch))}.${scoreMoved ? '' : ' The change itself did not move the score.'}`);
    });
    const quote = f.latest ? {
      ok: m.complete, value: f.latest.score, day: f.latest.d, dayLabel: fmt.day(f.latest.d),
      said: m.complete ? `${fmt.monthName(ym)}’s score is ${f.latest.score.toFixed(1)} of 100, as published on ${fmt.day(f.latest.d)}.` : `${fmt.monthName(ym)} is not over. The latest score is ${f.latest.score.toFixed(1)} of 100, published on ${fmt.day(f.latest.d)}.`,
      caveats,
    } : null;
    const asOf = { now: iso(S.nowMs), label: `${fmt.moment(iso(S.nowMs))} UTC` };
    // which of the four states below a day counts under: a day whose corrected file waits is out, so it counts as decided
    const keyOf = (d) => (d.toCome || d.outcome === 'notArrived' ? null : d.holds ? 'waiting' : d.outcome === 'kept' ? 'kept' : d.outcome === 'decided' || d.outcome === 'waiting' ? 'decided' : d.outcome === 'failed' ? null : 'auto');
    // all of it as text, for a copy: the answer, whether the number can be quoted, what was done about each day
    const text = [`${m.name}, as known ${asOf.label}`, answer]
      .concat(quote ? [quote.said].concat(quote.caveats) : [])
      .concat(m.notes.map((n) => `${n.label}: ${n.what}. ${n.done ? `${n.done.text}${n.done.by ? `, by ${n.done.by.name}` : ''}.` : 'Not decided yet.'}`))
      .join('\n');
    return {
      month: m.month, name: m.name, complete: m.complete, asOf,
      answer, headline: m.headline, against: m.against, way: m.way, text,
      numbers: State.kpis(ym),                           // the landing page's three figures, for this month
      states: [
        { key: 'auto', word: 'On its own', means: 'Readers got the day with nobody deciding', n: s.auto, unusual: s.unusual },
        { key: 'decided', word: 'Decided', means: 'Paused, then published by a person’s decision', n: s.decided + again.length, how: m.how, again: again.length },
        { key: 'waiting', word: 'Paused', means: 'Waits for a decision: readers have no such day yet', n: held },
        { key: 'kept', word: 'Not published', means: 'Kept back: readers never got the day', n: s.kept },
      ],
      published, paused: held, again: again.map((d) => ({ d: d.d, label: d.label })),
      counts: s,
      bars: m.days.map((d) => ({
        d: d.d, dom: d.dom, wd: d.wd, label: d.label, outcome: d.outcome, how: d.how, word: d.word, mark: d.mark, tone: d.tone, said: d.said, key: keyOf(d),
        toCome: !!d.toCome, isToday: d.isToday, what: d.cause ? d.cause.human : null, done: d.done || null, score: d.score === undefined ? null : d.score,
      })),
      bad: m.notes,
      score: { head: score.read ? score.read.head : null, said: score.read ? score.read.said : null, value: f.latest ? f.latest.score : null, change: score.read ? score.read.change : null, checks: score.checks, movers: score.movers, cuts: score.cuts, noScore: score.noScore, noScoreWhy: score.noScoreWhy },
      quote,
    };
  };

  // ======================================================================================================= the brief ====

  /**
   * A day told for someone who was not there: the cause first, then the impact, then what was done or the choice that
   * waits, as short plain sentences. lines is [{ part, text }]; text is all of it, for a copy. The wording is the
   * engine's, from the day's recorded facts: the app's own brief is not in the data.
   */
  State.brief = function (d) {
    need();
    d = isDay(d) ? d : State.verdict().day.d;
    const day = State.day(d);
    const rec = recOf(d);
    const lines = [];
    const status = day.outcome === 'decided' ? `${day.word}: ${lowerFirst(day.mark)}` : day.word;
    if (!day.toCome && rec && day.outcome !== 'notArrived') {
      // the cause
      if (day.cause) {
        let text = day.cause.human;
        const f = day.cause.file ? ix.file[day.cause.file] : null;
        const lead = (rec.held || []).concat(rec.unusual || [])[0];
        const i = dayIx(d);
        // the amount, where the cause's own words do not have it already ("more mappings: 60 (+5%)" does)
        if (f && lead && lead.numbers && lead.numbers.cause && lead.numbers.cause.kind === 'volume' && usualAt(f, i) && !/\d/.test(day.cause.human)) {
          const [lo, hi] = usualAt(f, i);
          text += `: ${fmt.plural(rowsAt(f, i), 'row')} where ${lo === hi ? `${fmt.n(lo)} is usual` : `${fmt.n(lo)} to ${fmt.n(hi)} are usual`}`;
        }
        text += '.';
        const missing = f && f.scope && f.scope.missing ? f.scope.missing[i] : 0;
        if (missing) text += ` ${fmt.n(missing)} ${/^one application/.test(f.one) ? 'applications' : f.noun.many} in scope have no row.`;
        lines.push({ part: 'cause', text });
      } else lines.push({ part: 'cause', text: day.outcome === 'normal' ? 'Every check passed.' : day.said });
      day.events.forEach((e) => lines.push({ part: 'context', text: `Going on: ${lowerFirst(e.name)}. ${e.note}.` }));
      // the impact, with the one answer to what readers see now (readersOf)
      const w = day.waited;
      const see = day.readers && day.readers.said ? ` ${day.readers.said}` : '';
      if (w && day.holds) lines.push({ part: 'impact', text: `${fmt.n(w.n)} of ${fmt.n(w.of)} outputs wait; the other ${fmt.n(w.others)} went out.${see}` });
      else if (w && day.outcome === 'kept') lines.push({ part: 'impact', text: `${fmt.n(w.n)} of ${fmt.n(w.of)} outputs were not published; the other ${fmt.n(w.others)} went out.${see}` });
      else if (w) lines.push({ part: 'impact', text: `${fmt.n(w.n)} of ${fmt.n(w.of)} outputs waited${day.done && day.done.after ? ` ${day.done.after}` : ''}, then went out.${see}` });
      else {
        // the day's own run, then any flow added to the estate that day, at the time it was added
        const own = DATA.flow.counts.outputs, before = addedBy(date.add(d, -1)), today = addedBy(d).filter((c) => date.of(c.at) === d);
        const first = own + sum(before.map((c) => c.gives.length));
        lines.push({ part: 'impact', text: `All ${fmt.n(first)} outputs went out at ${fmt.time(rec.arrived)} UTC.${today.map((c) => ` ${c.name}, added at ${fmt.time(c.at)}, published ${fmt.n(c.gives.length)} more.`).join('')}` });
      }
      // what was done, or the choice that waits
      const decisions = day.timeline.filter((x) => x.kind === 'decided' || x.kind === 'restated' || x.kind === 'noted');
      decisions.forEach((x) => lines.push({ part: 'done', text: `${x.text}${x.why ? ` “${x.why}”` : ''}` }));
      if (day.needs) {
        const r = day.recommended;
        lines.push({ part: 'choice', text: day.waitsFor === 'sent' ? 'The file was sent again, and waits for a decision.'
          : `Not decided yet.${r ? ` Recommended: ${r.label}.${r.why ? ` ${r.why}` : ''}` : day.choicesNote ? ` ${day.choicesNote}` : ''}` });
      }
      if (day.noScore && day.noScore.kind === 'unrecorded') lines.push(Object.assign({ part: 'note', text: day.noScore.said }, illustration(day.noScore.why)));
    } else lines.push({ part: 'status', text: day.said });
    const head = `${day.label}: ${status}`;
    return { date: d, label: day.label, status, outcome: day.outcome, tone: day.tone, head, lines, text: [head].concat(lines.map((l) => l.text)).join('\n') };
  };

  /**
   * A day replayed one step at a time, with a level of the pipeline as its stage: the files arrive, the cause, the check
   * that stops the day, what waits, what readers see, then each thing that was done. Each step:
   * { step, at, when, text, light, path, waits }; light is the nodes of that level to light, path the edges to draw.
   * A day that still waits ends on { step: 'decide', choices }.
   */
  State.replay = function (d, level) {
    need();
    d = isDay(d) ? d : State.verdict().day.d;
    const day = State.day(d);
    const rec = recOf(d);
    if (!rec || day.toCome || day.outcome === 'notArrived') return [];
    const c = State.canvas(level || 'top', d) || State.canvas('top', d);      // a level there is none of: the estate's own
    const first = day.timeline[0];
    const at = { at: first.at, when: first.when };
    const sources = c.nodes.filter((n) => n.kind === 'file' || n.kind === 'flow').map((n) => n.id);
    const steps = [Object.assign({ step: 'arrive', text: `${first.text.split('. ')[0]}.`, light: sources, path: [], waits: [] }, at)];
    const causeLine = State.brief(d).lines.find((l) => l.part === 'cause');
    const h = c.hold;
    if (first.kind === 'held') {
      const cause = h ? [h.cause] : [];
      steps.push(Object.assign({ step: 'cause', text: causeLine.text, light: cause, path: [], waits: [] }, at));
      const f = day.cause.file ? State.file(day.cause.file, d) : null;
      const checks = f ? f.checks.filter((x) => x.state === 'held').map((x) => x.plain) : [];
      steps.push(Object.assign({ step: 'stop', text: checks.length ? `Stopped by ${checks.length === 1 ? 'the check' : 'the checks'} ${fmt.list(checks.map((x) => `“${x}”`))}.` : 'A check stops the day.', light: cause, path: [], waits: [], checks }, at));
      if (day.waited) steps.push(Object.assign({ step: 'wait', text: `${fmt.n(day.waited.n)} of ${fmt.n(day.waited.of)} outputs wait; the other ${fmt.n(day.waited.others)} went out.`, light: h ? h.nodes : [], path: h ? h.path : [], waits: h ? h.waits : [] }, at));
      // told as it was then: in the past once readers have moved on ("Readers kept Tue Mar 26 until Thu Mar 28 went out.")
      if (day.readers && day.readers.then) steps.push(Object.assign({ step: 'readers', text: day.readers.then, light: h ? h.waits : [], path: h ? h.path : [], waits: h ? h.waits : [] }, at));
    } else {
      if (day.cause) steps.push(Object.assign({ step: 'unusual', text: causeLine.text, light: [nodeOnLevel(graphOf(canvasOf(c.level)), day.cause.file || day.cause.of)].filter(Boolean), path: [], waits: [] }, at));
      steps.push(Object.assign({ step: 'out', text: `All ${fmt.n(outputsOn(date.add(d, -1)))} outputs went out.`, light: c.nodes.filter((n) => n.kind === 'output').map((n) => n.id), path: [], waits: [] }, at));
    }
    let stillHeld = !!day.waited;
    day.timeline.slice(1).forEach((t) => {
      // a step that lets the day out lights the path to what it released: a decision that publishes, a restatement
      const released = t.released || (t.out && stillHeld && day.waited ? day.waited.n : 0);
      if (t.out) stillHeld = false;
      steps.push({ step: t.kind, at: t.at, when: t.when, text: t.text, why: t.why, who: t.who, released, out: !!t.out, session: t.session,
        light: h ? (released ? h.nodes : [h.cause]) : [], path: h && released ? h.path : [], waits: h && !released && stillHeld ? h.waits : [] });
    });
    if (day.needs) {
      steps.push({
        step: 'decide', at: State.now(), when: fmt.moment(State.now()),
        text: day.waitsFor === 'sent' ? 'The file sent again waits for a decision.' : !day.choices.length && day.choicesNote ? day.choicesNote : 'It waits for a decision.',
        choices: day.choices.map((x) => ({ choice: x.choice, label: x.label, from: x.from || null, recommended: !!x.recommended })),
        light: h ? [h.cause] : [], path: h ? h.path : [], waits: h && day.holds ? h.waits : [],
      });
    }
    return steps;
  };

  /** Who may do what: each person with what they may decide and what they own, and each part with its owners. The record
   * has one rule of this kind (who may decide a paused day) and none about who may read what. */
  State.access = function () {
    need();
    const owners = DATA.flow.owners.map((o) => ({ of: o.of, name: plainAbout(o.name), by: o.by.map(person) }));
    const MAY = { asis: 'Publish a paused day as is', dont: 'Keep a day back', fill: 'Fill a day from another day', complete: 'Publish the part that arrived', accept: 'Accept a new level' };
    return {
      people: DATA.flow.people.map((p) => ({
        id: p.id, name: p.name, role: p.role, acting: p.id === S.who,
        may: p.may.map((m) => ({ id: m, said: MAY[m] || m })),
        mayNot: Object.keys(MAY).filter((m) => p.may.indexOf(m) < 0).map((m) => ({ id: m, said: MAY[m] })),
        owns: owners.filter((o) => o.by.some((b) => b.id === p.id)).map((o) => o.name),
      })),
      owners,
      note: 'The record has one rule about who may decide a paused day, and none about who may read what.',
    };
  };

  // ====================================================================================================== the record ====

  // A word for each kind of entry, for a filter or a chip: the record's own kinds, and the session's.
  const ENTRY_WORD = { published: 'Published', held: 'Paused', sent: 'File sent again', decided: 'Decision', noted: 'Waiting for a file', restated: 'Restated', ranAgain: 'Run again',
    change: 'Rule change', agreed: 'Agreement', event: 'Going on', flow: 'Flow' };

  function recordEntry(m) {
    const at = iso(m.at);
    const out = { id: m.id, at, when: fmt.moment(at), kind: m.kind, day: m.day, dayLabel: fmt.day(m.day), session: false };
    const build = { id: 'build', name: 'The build', role: 'Recorded every run' };
    if (m.ofDay) {
      const it = m.item;
      const t = timelineItem(m);
      out.kind = t.kind;
      out.who = it.by ? person(it.by) : build;
      out.text = `${out.dayLabel}: ${t.text}`;
      out.why = it.why || null;
    } else if (m.kind === 'change') {
      const c = ix.change[m.change];
      Object.assign(out, { who: person(c.by), text: `Change from ${fmt.day(c.from)}: ${changeSaid(c)}.`, why: c.why, change: c.id });
    } else if (m.kind === 'agreed') {
      Object.assign(out, { who: person(m.by), text: `Agreed to the change: ${changeSaid(ix.change[m.change])}.`, why: null, change: m.change });
    } else {
      const e = ix.event[m.event];
      Object.assign(out, { who: person(e.by), text: `${e.kindSaid}: ${e.name}.`, why: e.note, event: e.id });
    }
    return out;
  }

  /** The record as known now, the newest first: every run, hold, decision, file sent again, rule change and event, and
   * what this session did (session: true). Each: { id, at, when, kind, who, day, text, why, session }. */
  State.record = function () {
    need();
    const rec = ix.moments.filter((m) => m.at <= S.nowMs && !S.dropped[m.id]).map(seen).map(recordEntry);
    return rec.concat(clone(S.log)).map((e, i) => ({ e, i })).sort((a, b) => ms(b.e.at) - ms(a.e.at) || b.i - a.i)
      .map((x) => Object.assign(x.e, { word: ENTRY_WORD[x.e.kind] || cap(x.e.kind), why: x.e.why === undefined ? null : x.e.why }));
  };

  // ==================================================================================================== data model ====

  /** The data model on a day: the kinds of thing, each with its files and their state, the relations and joins in force
   * or coming, and what a flow being built would add. */
  State.model = function (d) {
    need();
    d = dayArg(d);
    const k = dayKnown(d);
    const i = dayIx(d);
    const arrived = !k.toCome && k.outcome !== 'notArrived' && i !== undefined;
    const known = changesKnown();
    const sinceKnown = (x) => !x.since || known.some((c) => c.from === x.since);
    const mark = (x) => Object.assign(clone(x), { coming: !!x.since && x.since > todayD() });
    const fileIn = (id) => !ix.file[id] || fileKnown(ix.file[id]);
    // a relation told through files: without a file nobody has described yet, and its words with it
    // ("Findings, Exceptions and SBOM inventory name an application" is "Findings and Exceptions name an application" until then)
    const relation = (r) => {
      const via = (r.via || []).filter((v) => fileIn(v.file));
      const out = mark(r);
      if (via.length === (r.via || []).length) return out;
      if (!via.length) return null;                           // told through no file that is known yet
      const was = fmt.list(r.via.map((v) => nameOf(v.file))), now = fmt.list(via.map((v) => nameOf(v.file)));
      out.via = clone(via);
      out.joins = via.length;
      out.label = r.label.indexOf(was) === 0 ? now + r.label.slice(was.length) : r.label.replace(/· \d+ datasets$/, `· ${via.length} datasets`);
      return out;
    };
    return {
      day: d, label: k.label,
      kinds: DATA.model.kinds.map((kind) => Object.assign(clone(kind), { count: arrived ? rowsAt(ix.file[kind.file], i) : null, files: kind.files.filter(fileIn).map((fid) => fileShort(ix.file[fid], d)) })),
      relations: DATA.model.relations.filter(sinceKnown).map(relation).filter(Boolean),
      joins: DATA.model.joins.filter(sinceKnown).filter((j) => fileIn(j.from) && fileIn(j.to)).map(mark),
      draft: S.build ? draftMap(S.build) : null,
    };
  };

  // =============================================================================== segments and applications ====

  const carriedDays = () => Object.keys(DATA.published.days).sort();

  /**
   * The group and its five segments, the lowest score first, as published on the latest day the data carries for it
   * (Thu Feb 1, Fri Mar 1 and Sun Mar 31 only). exact says whether that is the day readers see now. Each segment has its
   * change since the day carried before; on Sun Mar 31 also its business units and its failing controls, the most first.
   */
  State.segments = function () {
    need();
    const carried = carriedDays();
    const readers = latestPublished(todayD());
    const day = carried.filter((x) => readers && x <= readers).pop();
    if (!day) return Object.assign({ day: null, label: null, exact: false, carried, segments: [], group: null, controls: null, failingRows: null, note: null, detail: false, detailNote: null }, illustration('No day with segments has been published yet'));
    const p = DATA.published.days[day];
    const beforeDay = carried[carried.indexOf(day) - 1];
    const before = beforeDay ? DATA.published.days[beforeDay] : null;
    const withChange = (unit, was) => {
      const out = clone(unit);
      if (was) out.change = { since: beforeDay, sinceLabel: fmt.day(beforeDay), delta: unit.score - was.score, score: fmt.signed(unit.score - was.score) };
      return out;
    };
    const controlName = (id) => ((p.controls || []).find((c) => c.id === id) || {}).name || DATA.score.controls[id] || id;
    const segments = p.segments.map((s) => {
      const out = Object.assign({ change: null, units: null, failing: null }, withChange(s, before && before.segments.find((x) => x.id === s.id)));
      if (p.failing && p.failing[s.id]) {
        out.failing = Object.keys(p.failing[s.id]).map((cid) => ({ control: cid, name: controlName(cid), file: ((p.controls || []).find((c) => c.id === cid) || {}).file || null, failing: p.failing[s.id][cid].failing }))
          .sort((a, b) => b.failing - a.failing);
      }
      return out;
    });
    const out = { day, label: fmt.day(day), exact: day === readers, carried, group: withChange(p.group, before && before.group), segments, controls: p.controls ? clone(p.controls) : null, failingRows: p.failingRows || null,
      note: null, detail: !!p.failing, detailNote: null };
    if (!out.exact) out.note = `As published on ${fmt.day(day)}. The data carries segments for ${fmt.list(carried.map((x) => fmt.day(x)))} only; readers see ${fmt.day(readers)}.`;
    // each segment's business units and failing controls are carried for the last day alone: null on any other, never an empty list
    const last = carried.filter((x) => DATA.published.days[x].failing).pop();
    if (!out.detail) out.detailNote = `The data carries each segment’s units and failing controls for ${last ? fmt.day(last) : 'no day'} only.`;
    return out;
  };

  /**
   * The applications of a segment that fail a control, from Sun Mar 31, the one day the data carries them for:
   * State.applications({ segment: 'SEG-1', control: 'access_review' }). The data has the first four of each (tier 1
   * first, then the lowest score), each with the rows of the control's own file it is told from. With a segment alone
   * it lists the segment's failing controls; with nothing, every segment's.
   */
  State.applications = function (filter) {
    need();
    filter = filter || {};
    const day = carriedDays().filter((x) => DATA.published.days[x].failing).pop();
    const readers = latestPublished(todayD());
    if (!day || !readers || day > readers) {
      const why = `The data carries failing applications for ${day ? fmt.day(day) : 'no day'} only, and that day is not published yet`;
      return Object.assign({ day: null, label: null, exact: false, segment: null, control: null, segments: [], controls: [], failing: null, shown: 0, partial: false, said: `${why}.`, apps: [] }, illustration(why));
    }
    const p = DATA.published.days[day];
    const seg = p.segments.find((s) => s.id === filter.segment || s.name === filter.segment) || null;
    const controlOf = (cid) => (p.controls || []).find((c) => c.id === cid) || { id: cid, name: DATA.score.controls[cid] || cid };
    // every answer has every field: `failing` counts what was asked for (all of it, a segment's, or a control's in a segment)
    const totals = p.segments.map((s) => ({ id: s.id, name: s.name, score: s.score, failing: sum(Object.keys(p.failing[s.id]).map((cid) => p.failing[s.id][cid].failing)) }));
    const base = { day, label: fmt.day(day), exact: day === readers, segment: null, control: null, segments: totals, controls: [], failing: sum(totals.map((t) => t.failing)), shown: 0, partial: false, said: null, apps: [] };
    if (!seg) return base;
    const controls = Object.keys(p.failing[seg.id]).map((cid) => ({ control: cid, name: controlOf(cid).name, file: controlOf(cid).file || null, failing: p.failing[seg.id][cid].failing })).sort((a, b) => b.failing - a.failing);
    base.segment = { id: seg.id, name: seg.name, score: seg.score, applications: seg.applications };
    Object.assign(base, { controls, failing: sum(controls.map((c) => c.failing)) });
    if (!filter.control) return base;
    const cell = p.failing[seg.id][filter.control];
    if (!cell) return Object.assign(base, { failing: 0 });
    const c = controlOf(filter.control);
    const apps = cell.apps.map((a) => {
      const out = clone(a);
      if (a.evidence) {
        const f = ix.file[a.evidence.file];
        out.evidence = Object.assign(clone(a.evidence), { name: f ? f.name : a.evidence.file, columns: f ? f.columns.map((col) => col.name) : [] });
      }
      return out;
    });
    return Object.assign(base, { control: { id: c.id, name: c.name, file: c.file || null, fileName: c.file ? nameOf(c.file) : null, weight: c.weight }, failing: cell.failing, shown: apps.length, partial: apps.length < cell.failing,
      said: apps.length < cell.failing ? `The first ${fmt.n(apps.length)} of ${fmt.n(cell.failing)}: tier 1 first, then the lowest score.` : `All ${fmt.n(cell.failing)}.`, apps });
  };

  // ========================================================================================================= search ====

  /**
   * Find anything by a few words: files, outputs, days, flows, people, rules, rule changes and events, as known now.
   * [{ kind, id, title, sub, subject }]; subject is what App.openPanel takes, where the thing has a panel.
   */
  State.search = function (text, limit) {
    need();
    const words = String(text || '').toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const today = todayD();
    const items = [];
    // `mark` is the thing's state where it has one ({ state, word, tone }): a day's outcome, a file's state on the day it opens on
    const add = (kind, id, title, sub, hay, subject, mark) => items.push({ kind, id, title, sub, hay: `${title} ${sub} ${hay || ''}`.toLowerCase(), subject: subject || null, mark: mark || null });
    DATA.meta.days.filter((d) => d <= today).forEach((d) => {
      const k = dayKnown(d);
      if (k.outcome === 'notArrived') return;
      const c = causeOf(recOf(d));
      add('day', d, k.label, `${k.word}${c ? ` · ${c.human}` : ''}`, `${d} ${fmt.monthName(d)} ${k.dom} ${k.mark} ${fmt.weekday(d)}${d === today ? ' today' : d === date.add(today, -1) ? ' yesterday' : ''}`, { kind: 'day', id: d, date: d },
        { state: k.outcome, word: k.outcome === 'decided' ? k.mark : k.word, tone: k.tone });
    });
    const shown = shownDay();                                // a thing opens on the day the page is about
    const kShown = dayKnown(shown);
    DATA.files.filter(fileKnown).forEach((f) => {
      const st = fileCell(f, shown, kShown);
      add('file', f.id, f.name, `File · ${flowName(f.flow)}`, `${f.id} ${f.about} ${f.controlName || ''}`, { kind: 'file', id: f.id, date: shown }, { state: st, word: CELL_WORD[st], tone: toneOn(st, kShown) });
    });
    DATA.outputs.forEach((o) => add('output', o.id, nameOf(o.id), `Output · ${flowName(o.flow)}`, `${o.id} ${o.about}`, { kind: 'output', id: o.id, date: shown }));
    DATA.flows.forEach((f) => add('flow', f.id || 'top', f.name, `Flow · ${f.has}`, plainAbout(f.about), { kind: 'flow', id: f.id || 'top', date: shown }));
    addedBy(today).forEach((c) => {                          // what this session added from the catalogue
      add('flow', c.id, c.name, `Flow · added ${fmt.day(c.at)}`, c.about, { kind: 'flow', id: c.id, date: shown });
      c.gives.forEach((g) => add('output', g.id, nameOf(g.id), `Output · ${c.name}`, `${g.id} ${g.about}`, { kind: 'output', id: g.id, date: shown }));
    });
    DATA.flow.people.forEach((p) => add('person', p.id, p.name, p.role, '', null));
    changesKnown().forEach((c) => add('change', c.id, c.said, `Change from ${fmt.day(c.from)}`, `rule ${c.why} ${(c.what || []).join(' ')}`, null));
    eventsKnown().forEach((e) => add('event', e.id, e.name, `${e.kindSaid} · ${fmt.day(e.from)}`, e.note, { kind: 'day', id: e.from, date: e.from }));
    DATA.files.filter(fileKnown).forEach((f) => (f.rules || []).forEach((r) => { const kr = ruleKnown(f, r); add('rule', r.id, kr.says, `Rule · ${f.name}`, `${r.kind} ${r.column || ''}`, { kind: 'file', id: f.id, date: shown, rule: r.id }); }));
    const ORDER = ['day', 'file', 'output', 'flow', 'person', 'change', 'event', 'rule'];
    const q = words.join(' ');
    return items.filter((it) => words.every((w) => it.hay.indexOf(w) >= 0))
      .map((it) => { const t = it.title.toLowerCase(); return Object.assign(it, { score: t === q ? 4 : t.indexOf(q) === 0 ? 3 : t.indexOf(q) >= 0 ? 2 : 1 }); })
      .sort((a, b) => b.score - a.score || ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) || (a.kind === 'day' ? (a.id < b.id ? 1 : -1) : 0))
      .slice(0, limit || 20)
      .map((it) => ({ kind: it.kind, id: it.id, title: it.title, sub: it.sub, subject: it.subject, mark: it.mark }));
  };

  // words a question may be asked in, beside its own: what someone types is rarely the brief's sentence
  const QUESTIONS = [
    { id: 'quote-month', text: 'Can I quote March’s number?', journey: 'C1', scenario: 'month-end', uses: ['status'], words: 'quote number score march month status report leadership publish' },
    { id: 'coverage-fell', text: 'Why did coverage fall on the 28th?', journey: 'C2', scenario: 'month-end', uses: ['score', 'change'], words: 'coverage fall fell drop dropped 28 28th why sbom control change' },
    { id: 'which-unit', text: 'Which unit drags the score, and which applications?', journey: 'C3', scenario: 'month-end', uses: ['segments', 'applications'], words: 'which unit units segment segments drags drag lowest worst applications apps failing score' },
    { id: 'empty-file', text: 'Access reviews shows nothing. Did everyone fail?', journey: 'C4', scenario: 'today-empty', uses: ['file', 'brief'], words: 'access reviews review shows nothing empty everyone fail failed zero rows' },
  ];
  const STOP = { the: 1, a: 1, an: 1, i: 1, did: 1, and: 1, on: 1, of: 1, s: 1, is: 1, it: 1, to: 1, can: 1, what: 1, happened: 1, has: 1, with: 1 };
  const wordsOf = (text) => String(text || '').toLowerCase().replace(/[’']s\b/g, '').split(/[^a-z0-9]+/).filter((w) => w && !STOP[w]);

  /**
   * The questions the journeys ask, as the brief words them: the command bar's examples. here marks this scenario's.
   * With a text, those the text means, the best first, each with a score from 0 to 1: so what is typed into the
   * command bar, whole or half, finds its question ("why did cov" finds "Why did coverage fall on the 28th?").
   */
  State.questions = function (text) {
    need();
    const all = QUESTIONS.map((q) => ({ id: q.id, text: q.text, journey: q.journey, scenario: q.scenario, uses: q.uses.slice(), here: q.scenario === S.scenario }));
    if (text === undefined || text === null) return all;
    const asked = wordsOf(text);
    if (!asked.length) return [];
    return all.map((q, i) => {
      const own = wordsOf(q.text), more = wordsOf(QUESTIONS[i].words);
      const hit = (w, list) => list.some((x) => x === w || (w.length >= 3 && x.indexOf(w) === 0));       // a word half typed counts
      const score = sum(asked.map((w) => (hit(w, own) ? 1 : hit(w, more) ? 0.6 : 0))) / asked.length;
      return Object.assign(q, { score: Math.round(score * 100) / 100 });
    }).filter((q) => q.score >= 0.4).sort((a, b) => b.score - a.score || (b.here ? 1 : 0) - (a.here ? 1 : 0));
  };

  // ================================================================================================== the catalogue ====

  function catalogueEntry(c) {
    const out = clone(c);
    const ranDay = DATA.published.catalogue.d;
    const ran = DATA.published.catalogue.flows[c.id] || null;
    out.added = S.flows.some((f) => f.id === c.id);
    out.has = fmt.plural(c.steps.length, 'step');
    out.readsSaid = c.reads.length ? `Reads ${fmt.list(c.reads.map((r) => r.name))}` : 'Reads what is mapped onto its inputs';
    // where its card would sit on the estate's own level: beside the flows read, joined to each it reads
    out.sits = { level: 'top', node: { id: `flow:${c.id}`, kind: 'flow', flow: c.id, name: c.name, has: out.has }, edges: c.reads.map((r) => [`flow:${r.id}`, `flow:${c.id}`]) };
    if (ran) {
      out.ran = { day: ranDay, label: fmt.day(ranDay), exact: ranDay === todayD(), published: Object.keys(ran).every((id) => !ran[id].held),
        outputs: Object.keys(ran).map((id) => ({ id, name: nameOf(id), about: (c.gives.find((g) => g.id === id) || {}).about || '', rows: ran[id].rows, columns: ran[id].columns.slice(), first: clone(ran[id].first), held: !!ran[id].held })) };
      if (!out.ran.exact) Object.assign(out.ran, illustration(`The data has this flow run on ${fmt.day(ranDay)} only: these rows are that day’s, not ${fmt.day(todayD())}’s`));
    } else out.ran = null;
    return out;
  }

  /**
   * The flows made already. Each: what it is, what it reads and gives, whether it can be added as it is (adds, or why
   * not), where its card would sit (sits: the node and its edges on the estate's level), its first run (ran: each
   * output's rows, columns and first rows, from the one day the data has it run), and whether this session added it.
   */
  State.catalogue = function () { need(); return DATA.catalogue.map(catalogueEntry); };

  /** Add a flow from the catalogue: its card joins the estate's level, its outputs the list, its first day runs. */
  State.addFlow = function (id) {
    need();
    const c = DATA.catalogue.find((x) => x.id === id);
    if (!c) return refuse('The catalogue has no such flow');
    if (!c.adds) return refuse((c.why || [])[0] || `${c.name} cannot be added as it is`);
    if (S.flows.some((f) => f.id === id)) return refuse(`${c.name} is added already`);
    const token = snapshot();
    S.flows.push({ id, at: iso(S.nowMs), by: S.who });
    if (S.build && S.build.mode === 'catalogue') S.build.added = id;      // the builder's last step: the flow picked is added
    const entry = log('flow', `${person(S.who).name} added the flow ${c.name} from the catalogue.`, { day: todayD(), dayLabel: fmt.day(todayD()), why: null, flow: id });
    const e = catalogueEntry(c);
    emit({ type: 'addFlow', flow: id });
    return { ok: true, flow: { id, name: c.name, node: e.sits.node, edges: e.sits.edges, subject: { kind: 'flow', id, date: shownDay() } }, firstRun: e.ran, outputs: State.outputs(todayD()).of, entry, undoToken: token,
      toast: `${c.name} added: ${fmt.plural(c.gives.length, 'output')} more` };
  };

  /** Take off a flow this session added. */
  State.removeFlow = function (id) {
    need();
    const c = DATA.catalogue.find((x) => x.id === id);
    if (!c || !S.flows.some((f) => f.id === id)) return refuse('That flow was not added here');
    const token = snapshot();
    S.flows = S.flows.filter((f) => f.id !== id);
    if (S.build && S.build.added === id) S.build.added = null;
    const entry = log('flow', `${person(S.who).name} took the flow ${c.name} off.`, { day: todayD(), dayLabel: fmt.day(todayD()), why: null, flow: id });
    emit({ type: 'removeFlow', flow: id });
    return { ok: true, flow: { id, name: c.name }, outputs: State.outputs(todayD()).of, entry, undoToken: token, toast: `${c.name} taken off` };
  };

  // ======================================================================================================= deciding ====

  const OPTION = { keep: 'dont', fill: 'fill', asis: 'asis', accept: 'accept', corrected: 'asis', wait: null };
  const MAY_SAID = { dont: 'keep a day back', fill: 'fill a day', asis: 'publish a paused day', accept: 'accept a new level' };

  /** The record's own next decision of a day gives way to the session's: unless a file sent again comes first, which
   * starts another round with a decision of its own. Returns the moment that gave way. */
  function giveWay(d) {
    const next = (ix.byDay[d] || []).filter((m) => m.at > S.nowMs && !S.dropped[m.id]);
    for (let i = 0; i < next.length; i++) {
      if (next[i].kind === 'sent' || next[i].kind === 'restated' || next[i].kind === 'ranAgain') return null;
      if (next[i].kind === 'decided') { S.dropped[next[i].id] = true; return next[i]; }
    }
    return null;
  }

  /**
   * Decide a paused day: State.decide({ date, choice, from, reason, who }). choice is one the day offers
   * (State.day(date).choices): 'keep' the last good day, 'fill' from a named day (from), publish 'asis', 'accept' the new
   * level, 'corrected' for a file sent again, or 'wait' for the file. who defaults to the person acting. A reason is
   * asked for, except for the recommended choice, which takes the app's own reason. It returns the new facts
   * ({ ok, outcome, how, word, released, readers, entry, undoToken, toast }) or { ok: false, why }.
   */
  State.decide = function (o) {
    need();
    o = o || {};
    if (o.date !== undefined && o.date !== null && o.date !== '' && !isDay(o.date)) return refuse('Name the day to decide as a date, like 2024-03-27');
    const d = o.date || State.verdict().day.d;
    const who = o.who || S.who;
    const me = ix.person[who];
    if (!me) return refuse(`The record names no ${who}`);
    const day = State.day(d);
    if (day.outcome !== 'waiting') {
      return refuse(day.toCome ? `${day.label} is still to come: there is nothing to decide yet`
        : day.outcome === 'notArrived' ? `${day.label} has not arrived: there is nothing to decide yet`
        : day.outcome === 'decided' || day.outcome === 'kept' ? `${day.label} is decided already: ${lowerFirst(day.done ? day.done.text : day.said)}`
        : `${day.label} is not paused: there is nothing to decide`);
    }
    const choice = o.choice === 'dont' ? 'keep' : o.choice;
    const offered = day.choices.filter((c) => c.choice === choice && (choice !== 'fill' || !o.from || c.from === o.from));
    if (!offered.length) return refuse(`${day.label} does not offer that. It offers: ${fmt.list(uniq(day.choices.map((c) => c.label)))}`);
    const pick = offered[0];
    const option = OPTION[choice];
    if (option && me.may.indexOf(option) < 0) {
      const can = DATA.flow.people.filter((p) => p.may.indexOf(option) >= 0).map((p) => p.name);
      return refuse(`${me.name} may not ${MAY_SAID[option]}: ${fmt.list(can)} may`);
    }
    let reason = String(o.reason || '').trim();
    if (!reason && pick.recommended && pick.why) reason = pick.why;      // the app's own reason for what it recommends
    if (!reason) return refuse('Say why: the record keeps the reason with the decision');

    const token = snapshot();
    const rec = recOf(d);
    const flow = rec.cause ? rec.cause.flow : '';
    const file = (rec.sheet && rec.sheet.file) || (rec.cause && rec.cause.file) || null;
    const after = Math.round((S.nowMs - ms(rec.arrived)) / 60000);
    const lead = flow ? `At ${flowName(flow)}, ${me.name}` : me.name;
    const tail = `${fmt.spanShort(after)} after it was held.`;
    const item = { at: iso(S.nowMs), kind: 'decided', tone: 'ok', by: who, option, flow, afterMinutes: after, why: reason };
    let state, text, released = 0;
    if (choice === 'keep') { state = { outcome: 'kept' }; item.tone = ''; text = `${lead} kept it back: nothing was published for the day, ${tail}`; }
    else if (choice === 'wait') { state = { outcome: 'waiting', waitsFor: 'file' }; item.kind = 'noted'; item.tone = 'wait'; text = `${lead} is waiting for a corrected file, ${tail}`; }
    else {
      released = rec.waited ? rec.waited.n : 0;
      item.released = released;
      if (choice === 'fill') {
        state = { outcome: 'decided', how: 'fill' };
        item.fill = { file, from: pick.from, rule: 'nearest', direction: pick.from < d ? 'before' : 'after', rows: pick.rows };
        text = `${lead} filled it from ${fmt.day(pick.from)}, ${tail}`;
      } else if (choice === 'accept') {
        state = { outcome: 'decided', how: 'accepted' };
        item.level = { file, from: d };
        text = `${lead} accepted the new level, ${tail}`;
      } else if (choice === 'corrected') {
        state = { outcome: 'decided', how: 'corrected' };
        item.sentAgain = true;
        text = `${lead} published the version sent again, ${tail}`;
      } else { state = { outcome: 'decided', how: 'asis' }; text = `${lead} published it as is, ${tail}`; }
    }
    item.text = text;
    S.own.push({ id: `own/${S.own.length + 1}`, at: S.nowMs, day: d, kind: item.kind, session: true, state, item });

    // the record's own decision of this round gives way; where the session chose otherwise, say so
    const gave = giveWay(d);
    const inferred = Object.keys(S.cancelled).length;
    if (choice === 'accept') {
      S.levels.push({ file, from: d, at: iso(S.nowMs), by: who });
      stopPausing(file, d);
    }
    if (gave) {
      const it = gave.item;
      const same = it.option === option && (choice !== 'fill' || (it.fill && it.fill.from === pick.from)) && !!it.sentAgain === (choice === 'corrected');
      // the days after are the record's, but for a day whose hold fell away with the level accepted here (said of that day itself)
      const after = Object.keys(S.cancelled).length > inferred ? 'the days after are told as the record has them, but for what follows from it' : 'the days after are told as the record has them';
      if (!same) S.notes.push({ day: d, said: `In the record, ${lowerFirst(plainText(it.text, []))} This session chose otherwise: ${after}.` });
    }
    const entry = log(item.kind, `${day.label}: ${text}`, { day: d, dayLabel: day.label, why: reason, choice, who });
    const k = dayKnown(d);
    const readers = State.readers();
    const stay = readers && readers.day > d ? `readers stay on ${readers.label}` : `readers keep ${readers ? readers.label : 'the day before'}`;
    const toast = choice === 'keep' ? `${day.label} is not published: ${stay}`
      : choice === 'wait' ? `${day.label} waits for a corrected file`
      : `${day.label} is decided: ${fmt.plural(released, 'output')} went out`;
    emit({ type: 'decide', date: d, choice, outcome: k.outcome, how: k.how });
    return { ok: true, date: d, label: day.label, choice, outcome: k.outcome, how: k.how, word: k.word, mark: k.mark, said: k.said, released, readers, reason, entry, undoToken: token, toast };
  };

  /**
   * A new level accepted from a day stops the same finding pausing the days after. In the record the level was accepted
   * on Wed Mar 6; accepted a day earlier here, the record's hold of that day (the same file, the same finding) falls
   * away. That day is then the engine's inference, and says so.
   */
  function stopPausing(file, from) {
    const lead = (ix.day[from].held || [])[0];
    if (!lead) return;
    DATA.days.forEach((rec) => {
      if (rec.d <= from) return;
      const h = (rec.held || [])[0];
      if (!h || h.of !== file || h.said !== lead.said || (rec.held || []).length > 1) return;
      const levelThen = ((ix.file[file].levels || [])[0] || {}).from;
      if (levelThen && rec.d > levelThen) return;
      S.cancelled[rec.d] = { file, from, why: `In the record ${rec.label} was paused by ${nameOf(file)} until the new level was accepted on it. Here the level was accepted from ${fmt.day(from)}, so the day goes out on its own: that is inferred, not recorded.` };
      (ix.byDay[rec.d] || []).forEach((m) => { if (m.kind !== 'arrive') S.dropped[m.id] = true; });
    });
  }

  /** Accept a file's new level from a day it holds, so it stops pausing: State.acceptLevel({ file, from, reason, who }). */
  State.acceptLevel = function (o) {
    need();
    o = o || {};
    if (!ix.file[o.file]) return refuse('Name the file whose new level to accept');
    if (o.from !== undefined && o.from !== null && o.from !== '' && !isDay(o.from)) return refuse('Name the day the level holds from as a date, like 2024-03-06');
    const held = waitingDays().filter((k) => { const rec = recOf(k.d); return rec.cause && rec.cause.file === o.file; });
    const d = o.from || (held.length ? held[held.length - 1].d : null);
    if (!d || !held.some((k) => k.d === d)) return refuse(`${nameOf(o.file)} holds no day that waits${o.from ? ` on ${fmt.day(o.from)}` : ''}`);
    const out = State.decide({ date: d, choice: 'accept', reason: o.reason, who: o.who });
    if (out.ok) { out.level = { file: o.file, name: nameOf(o.file), from: d, fromLabel: fmt.day(d) }; out.toast = `${nameOf(o.file)}: new level from ${fmt.day(d)}. It stops pausing`; }
    return out;
  };

  /** Publish the file that was sent again for a day: State.publishCorrected({ date, reason, who }). */
  State.publishCorrected = function (o) {
    need();
    o = o || {};
    if (o.date !== undefined && o.date !== null && o.date !== '' && !isDay(o.date)) return refuse('Name the day as a date, like 2024-03-11');
    const sent = waitingDays().filter((k) => k.waitsFor === 'sent');
    const d = o.date || (sent.length ? sent[0].d : null);
    if (!d || !sent.some((k) => k.d === d)) return refuse(d ? `No file sent again for ${fmt.day(d)} waits for a decision` : 'No file sent again waits for a decision');
    const out = State.decide({ date: d, choice: 'corrected', reason: o.reason, who: o.who });
    if (out.ok) out.toast = `${fmt.day(d)}: the corrected file is published. ${fmt.plural(out.released, 'output')} went out`;
    return out;
  };

  // ========================================================================================================== rules ====

  /** A file's band rule (a value's share between two bounds), by its id or by { column, value }, with its bounds as known now. */
  function bandOf(fileId, ref) {
    const f = ix.file[fileId];
    if (!f) return null;
    const r = (f.rules || []).find((x) => x.kind === 'band' && (x.id === ref || (ref && typeof ref === 'object' && x.column === ref.column && (x.values || [])[0] === ref.value)));
    if (!r || !f.values || !f.values[r.column] || !f.values[r.column][r.values[0]]) return null;
    const known = ruleKnown(f, r);
    const col = f.columns.find((c) => c.name === r.column) || {};
    // `then`: the band as it will stand on a day to come, where a change recorded already (not this session's own,
    // which a new one takes the place of) is in force by that day
    const then = (day) => {
      const rec = (r.from && DATA.changes.find((c) => c.from === r.from && (c.about || []).indexOf(f.id) >= 0 && changeKnown(c))) || null;
      const b = rec && r.from > todayD() && r.from <= day ? (rec.bands || []).find((x) => x.file === f.id && x.column === r.column && x.value === r.values[0]) : null;
      return b ? { low: b.share[0], high: b.share[1], says: r.says, from: r.from } : { low: known.numbers.low, high: known.numbers.high, says: known.says, from: null };
    };
    return { f, rule: r, column: r.column, value: r.values[0], label: (col.labels && col.labels[r.values[0]]) || r.values[0], title: col.title || r.column, low: known.numbers.low, high: known.numbers.high, says: known.says, then };
  }

  /** The days a band would have paused, among some days: counted from each day's rows as it first arrived. */
  function outside(f, column, value, low, high, days) {
    return days.filter((d) => {
      const i = dayIx(d), rows = rowsAt(f, i);
      if (!rows) return false;                                // an empty file has no share to judge: its amount holds it
      const share = f.values[column][value][i] / rows;
      return share < low - 1e-12 || share > high + 1e-12;
    });
  }
  /** The days recorded up to now: every day whose files have arrived. */
  const recordedDays = () => DATA.meta.days.filter((d) => d <= todayD() && dayKnown(d).outcome !== 'notArrived');

  /**
   * Try a band before changing it: State.tryRule({ file: 'waf', rule: 'waf/status/band=fail', value: 0.10, days: 14 }).
   * value is the new upper bound (or { low, high }). It says which of the last N recorded days the rule would have
   * paused as it is and as it would be, from the real shares of each day: { days: [{ d, n, of, share, was, now }],
   * was: { low, high, paused, days }, now: { ... }, most, said }.
   */
  State.tryRule = function (o) {
    need();
    o = o || {};
    const b = bandOf(o.file, o.rule);
    if (!b) return refuse('Only a band can be tried from the data: a rule that keeps a value’s share between two bounds');
    const next = typeof o.value === 'number' ? { low: b.low, high: o.value } : o.value && typeof o.value === 'object' ? { low: o.value.low === undefined ? b.low : o.value.low, high: o.value.high === undefined ? b.high : o.value.high } : null;
    if (!next || !(next.low >= 0 && next.high <= 1 && next.low <= next.high)) return refuse('Give the new bound as a share between 0 and 1');
    const want = Number.isInteger(o.days) && o.days > 0 ? o.days : 14;      // the last 14 recorded days, as the app tries a change
    const days = recordedDays().slice(-want);
    const series = b.f.values[b.column][b.value];
    const wasOut = outside(b.f, b.column, b.value, b.low, b.high, days), nowOut = outside(b.f, b.column, b.value, next.low, next.high, days);
    const rows = days.map((d) => {
      const i = dayIx(d), of = rowsAt(b.f, i);
      return { d, label: fmt.day(d), n: series[i], of, share: of ? series[i] / of : null, was: wasOut.indexOf(d) >= 0, now: nowOut.indexOf(d) >= 0 };
    });
    const judged = rows.filter((r) => r.share !== null);
    const most = judged.slice().sort((x, y) => y.share - x.share)[0] || null;
    const N = days.length;
    const bound = (x) => (x.low > 0 ? `between ${fmt.pct(x.low)} and ${fmt.pct(x.high)}` : `at ${fmt.pct(x.high)}`);
    const unmoved = Math.abs(next.low - b.low) < 1e-12 && Math.abs(next.high - b.high) < 1e-12;
    // the band as it is has nothing to be set against: say it once
    const said = `${cap(bound(next))}${unmoved ? ', as it is,' : ''} it would have paused ${fmt.n(nowOut.length)} of the last ${fmt.plural(N, 'day')}${unmoved ? '' : `; ${bound({ low: b.low, high: b.high })}, as it is, ${fmt.n(wasOut.length)}`}.${most ? ` The most was ${fmt.pct(most.share)} on ${most.label}.` : ''}`;
    return { ok: true, file: b.f.id, name: b.f.name, rule: b.rule.id, column: b.column, value: b.value, label: b.label, noun: clone(b.f.noun), of: N, days: rows,
      same: Math.abs(next.low - b.low) < 1e-12 && Math.abs(next.high - b.high) < 1e-12,       // the band as it is: nothing to change
      was: { low: b.low, high: b.high, paused: wasOut.length, days: wasOut }, now: { low: next.low, high: next.high, paused: nowOut.length, days: nowOut },
      most: most ? { d: most.d, label: most.label, share: most.share, n: most.n, of: most.of } : null, said,
      how: 'Counted from each day’s rows as recorded. The app’s own trial runs each day again; that is not in the data.' };
  };

  /**
   * Change a band from a day to come, as a dated change: State.changeRule({ file, rule, value, from, reason, kind }).
   * kind is 'business' (the default), 'retuned', 'corrected' or 'source'. It is written down now, by the person acting,
   * and is in force from the day named: the calendar shows it coming. The record's own change of the same band, where it
   * is still to come, gives way.
   */
  State.changeRule = function (o) {
    need();
    o = o || {};
    const b = bandOf(o.file, o.rule);
    if (!b) return refuse('Only a band can be changed here: a rule that keeps a value’s share between two bounds');
    const kind = o.kind || 'business';
    if (!KIND_NAMES[kind]) return refuse(`Say what kind of change it is: ${Object.keys(KIND_NAMES).join(', ').replace(/, ([^,]*)$/, ' or $1')}`);
    const reason = String(o.reason || '').trim();
    if (!reason) return refuse('Say why: a change is recorded with its reason');
    if (o.from !== undefined && o.from !== null && o.from !== '' && !isDay(o.from)) return refuse('Name the day the change holds from as a date, like 2024-03-25');
    const from = o.from || date.add(todayD(), 1);
    if (!(from > todayD())) return refuse(`A change that reaches ${fmt.day(from)} would restate days already told: this prototype records a change from a day to come`);
    const tried = State.tryRule({ file: o.file, rule: b.rule.id, value: o.value, days: 14 });
    if (!tried.ok) return tried;
    if (tried.same) return refuse(`That is the band as it is: ${b.says}. Give another bound to change it`);
    // what it changes is the band as it will stand that day: a change recorded already and in force by then is what "it was" says
    const then = b.then(from);
    if (Math.abs(tried.now.low - then.low) < 1e-12 && Math.abs(tried.now.high - then.high) < 1e-12) return refuse(`That is the band as it will be from ${fmt.day(then.from)}: ${then.says}. Give another bound to change it`);
    const who = o.who || S.who;
    if (!ix.person[who]) return refuse(`The record names no ${who}`);
    const me = person(who);
    const replaced = S.changes.find((x) => x.rule === b.rule.id) || null;      // a change of this band recorded here before: this one takes its place
    // the very same change, said twice: nothing to record (another day, bound, kind or reason takes the first one's place)
    if (replaced && replaced.from === from && replaced.kind === kind && replaced.why === reason && Math.abs(replaced.share[0] - tried.now.low) < 1e-12 && Math.abs(replaced.share[1] - tried.now.high) < 1e-12) {
      return refuse(`That change is recorded here already: ${replaced.says}, from ${fmt.day(from)}`);
    }
    const token = snapshot();
    const share = [tried.now.low, tried.now.high];
    const owners = (DATA.flow.owners.find((x) => x.of === b.f.flow) || { by: [] }).by;
    const c = {
      id: `session/${b.rule.id}`, rule: b.rule.id, file: b.f.id, from, fromLabel: fmt.day(from), kind, kindSaid: KIND_NAMES[kind],
      what: [`Accepted a new band in ${b.f.id}: ${b.title} ${b.label} between ${fmt.pct(share[0])} and ${fmt.pct(share[1])}`],
      says: `${b.label} between ${fmt.pct(share[0])} and ${fmt.pct(share[1])} of ${b.f.noun.many}`,
      share, was: [then.low, then.high], why: reason, recorded: iso(S.nowMs), by: who, byName: me.name, how: 'ahead', lead: date.diff(todayD(), from),
      agreeing: owners.indexOf(who) >= 0 ? 'same' : 'waiting', waitsFor: owners.indexOf(who) >= 0 ? [] : owners.map((x) => person(x).name),
      about: [b.f.id], downstream: b.f.builds || 0, reaches: `Reaches ${b.f.name}, and ${fmt.n(b.f.builds || 0)} outputs built from it.`,
      bands: [{ file: b.f.id, column: b.column, value: b.value, share, was: [then.low, then.high], tried: { days: tried.days.map((x) => x.d), n: tried.days.map((x) => x.n), of: tried.days.map((x) => x.of), outside: tried.now.days, outsideWas: tried.was.days } }],
      // the fields every recorded change has, so that one drawing serves both: its author owns the file's flow, or its owner is still to agree
      agreed: owners.indexOf(who) >= 0 ? [{ by: who, byName: me.name, at: iso(S.nowMs) }] : [],
      decided: null, note: null, step: null, cuts: [], edits: ['acceptBand'],
      session: true,
    };
    c.said = changeSaid(c);
    c.text = [
      `From ${fmt.day(from)} · said ${fmt.wd(todayD())}, ${fmt.plural(c.lead, 'day')} ahead · ${c.kindSaid}`,
      `${c.said}.`,
      `Why: “${reason}”`,
      owners.indexOf(who) >= 0 ? `Recorded by ${me.name}, who owns ${flowName(b.f.flow)}: one person held both roles.` : `Recorded by ${me.name}. ${fmt.list(c.waitsFor)} owns ${flowName(b.f.flow)}, and is still to agree.`,
      `${c.reaches} Tried on the last ${fmt.plural(tried.of, 'day')}: it would have paused ${fmt.n(tried.now.paused)}.`,
    ];
    S.changes = S.changes.filter((x) => x.rule !== c.rule).concat([c]);
    DATA.changes.forEach((rc) => {
      const sameBand = (rc.bands || []).some((x) => x.file === b.f.id && x.column === b.column && x.value === b.value);
      if (!sameBand || ms(rc.recorded) <= S.nowMs) return;
      S.dropped[`change/${rc.id}`] = true;
      (rc.agreed || []).forEach((a) => { S.dropped[`agreed/${rc.id}/${a.by}`] = true; });
    });
    const entry = log('change', `Change from ${fmt.day(from)}: ${c.said}.${replaced ? ` It takes the place of the change recorded here from ${fmt.day(replaced.from)}.` : ''}`, { day: todayD(), dayLabel: fmt.day(todayD()), why: reason, change: c.id, who });
    emit({ type: 'changeRule', change: c.id, file: b.f.id, from });
    return { ok: true, change: clone(c), tried, coming: true, entry, undoToken: token, toast: `Recorded: ${c.said}, from ${fmt.day(from)}` };
  };

  // ======================================================================== the overview's parts: cell, tests, impact, coming ====

  // A file state's rank, the worst first: what a flow's worst state on a day is.
  const STATE_RANK = { refused: 0, held: 1, unusual: 2, notJudged: 3, fine: 4, notBuilt: 5, noRun: 6 };
  const worstOf = (states) => states.slice().sort((a, b) => (STATE_RANK[a] === undefined ? 9 : STATE_RANK[a]) - (STATE_RANK[b] === undefined ? 9 : STATE_RANK[b]))[0] || null;
  const DECIDED_ON = { decided: true, kept: true };

  /** A day's files by state, from the calendar's ticks: as usual, unusual, held (the day waits), decided about (a file
   * that held a day someone has decided), refused, not judged. `late` is null: the record has one arrival a day. */
  function tickCounts(k, ticks) {
    const c = { fine: 0, unusual: 0, held: 0, decided: 0, refused: 0, notJudged: 0, late: null };
    ticks.forEach((t) => {
      if ((t.state === 'held' || t.state === 'refused') && DECIDED_ON[k.outcome]) c.decided += 1;
      else if (c[t.state] !== undefined && c[t.state] !== null) c[t.state] += 1;
    });
    return c;
  }

  /** The first moment something of a day went out to readers, as known now: null where nothing has. */
  function wentOut(d) {
    const m = momentsOf(d).filter(goesOut)[0];
    return m ? iso(m.at) : null;
  }

  /** The last day before a day that has a published score, as known now. */
  function scoreBefore(d) {
    for (let x = date.add(d, -1); x >= DATA.flow.first; x = date.add(x, -1)) {
      const v = scoreOn(x);
      if (v !== null) return { d: x, label: fmt.day(x), value: v };
    }
    return null;
  }

  /**
   * How long what a day held back waited, one number for every screen (round 5 ruling 6): from the day's first hold to
   * the first moment its outputs went out to readers, whatever went (a fill counts: readers had the day's tables again),
   * or to the clock while they still wait. Mon Mar 11: 185 minutes, "3 h" (filled from Sun 10 at 08:30). How late the
   * day's OWN data reached readers is another fact, State.cell's `wentOut.lateMinutes` (2,825, "47 h"), and how long
   * after the hold the last decision came is `decided.after`: neither is how long the outputs waited.
   */
  const NO_WAIT = { waitedMinutes: null, waited: null, until: null, how: null };
  function outputsWaited(k, done) {
    if (k.holds) {
      const m = k.since ? date.minutes(k.since, iso(S.nowMs)) : null;
      return { waitedMinutes: m, waited: m === null ? null : fmt.spanShort(m), until: null, how: 'waiting' };
    }
    const first = done ? done.steps.find((x) => x.out) : null;
    if (!first || typeof first.afterMinutes !== 'number') return Object.assign({}, NO_WAIT, { how: k.outcome === 'kept' ? 'kept' : null });
    return { waitedMinutes: first.afterMinutes, waited: fmt.spanShort(first.afterMinutes), until: first.at, how: first.option === 'fill' ? 'filled' : first.option || 'published' };
  }

  /**
   * What a calendar day's cell may show: the day's outcome, word and mark; today, to come or no data; its files by state,
   * also flow by flow; its outputs; when it went out; its score; its cause in a few words; how it was decided, by whom
   * and how long after; the files sent again; the events going on and the rule changes taking effect that day.
   */
  State.cell = function (d) {
    return stressed(cellOf(d));
  };

  /**
   * The stress picture, through State (ruling 18 of the page's first round): `?sources=N&off=K` in the address (index.html
   * also reads sources into window.__sources). State.cell then answers as if N files came each day and, on a day that
   * had something off, K distinct files were off (K defaults to the day's own count grown by N/20): files.expected and
   * arrived are N, files.states counts N, off.files grows to K (held first, in the day's own proportion), more and
   * heldBack.n grow in the same proportion, each capped by what exists (N files; the day's outputs). The day's lead stays
   * its own. Read once; no address (Node, the tests) or N outside 21 to 5000: no stress.
   */
  let STRESS;
  function stressOf() {
    if (STRESS !== undefined) return STRESS;
    STRESS = null;
    let n = +root.__sources, k = NaN;
    try {
      const q = root.location && typeof root.location.search === 'string' ? new URLSearchParams(root.location.search) : null;
      if (q) { if (!(n > 0) && q.has('sources')) n = +q.get('sources'); if (q.has('off')) k = +q.get('off'); }
    } catch (e) { /* no address */ }
    if (n >= 21 && n <= 5000) STRESS = { n: Math.floor(n), off: k >= 1 ? Math.floor(Math.min(k, n)) : null };
    return STRESS;
  }
  function stressed(out) {
    const s = stressOf();
    if (!s || out.noData) return out;
    const daily = out.files.expected || 20;
    const own = out.off ? out.off.files.n : 0;
    out.stress = { sources: s.n, off: s.off };
    out.files.expected = s.n;
    out.files.arrived = s.n;
    if (!own && !(out.off && out.off.steps.n)) {
      if (out.files.states) out.files.states.fine = s.n - (daily - out.files.states.fine);
      return out;
    }
    const want = Math.max(own, Math.min(s.n, s.off !== null ? s.off : Math.round(own * s.n / daily)));
    const grow = own ? want / own : 1;
    const f = out.off.files, held = own ? Math.min(want, Math.round(f.held * grow)) : 0;
    out.off.files = { held, unusual: want - held, n: want, ids: f.ids.slice() };
    out.more = Math.max(0, want + out.off.steps.n - (out.lead ? 1 : 0));
    if (out.heldBack && out.heldBack.n) out.heldBack.n = Math.min(out.heldBack.of, Math.round(out.heldBack.n * grow));
    if (out.files.states) {
      const st = out.files.states;
      const add = want - own;
      const into = st.held ? 'held' : st.decided ? 'decided' : 'unusual';
      st[into] += add;
      st.fine = Math.max(0, s.n - (st.unusual + st.held + st.decided + st.refused + st.notJudged));
    }
    return out;
  }

  function cellOf(d) {
    need();
    d = dayArg(d);
    const k = dayKnown(d);
    const daily = dailyFiles();
    const c = calendarDay(k, daily);
    const has = !k.toCome && k.outcome !== 'notArrived' && !!recOf(d);
    const rec = recOf(d);
    const out = {
      d, dom: k.dom, wd: k.wd, label: k.label, short: k.short, named: k.named, holiday: k.holiday,
      outcome: k.outcome, how: k.how, word: k.word, mark: k.mark, tone: k.tone, said: k.said,
      // the day's one word, the same in its cell, the panel and its hover card: the mark where the day has one ("As is",
      // "Corrected", "Filled", "Unusual", "Paused"), else its word ("Normal", "To come")
      say: k.mark || k.word,
      judged: null, lead: null, more: 0, off: null, heldBack: null,
      when: k.toCome ? 'toCome' : k.isToday ? 'today' : 'past', isToday: k.isToday, toCome: k.toCome, noData: !has,
      needs: k.needs, holds: k.holds, out: k.out,
      files: { expected: daily.length, arrived: has ? daily.length : 0, states: null, byFlow: [] },
      outputs: { of: outputsOn(d), out: null, waiting: null, kept: null },
      wentOut: null,
      score: { value: null, from: null, fromLabel: null, change: null, said: null, published: false },
      cause: null, decided: null, sentAgain: 0,
      events: c.events.map((e) => ({ id: e.id, name: e.name, short: e.short || eventShort(e), kind: e.kind, label: e.label })),
      changes: c.changes.filter((x) => x.role === 'from').map((x) => ({ id: x.id, said: x.said, session: x.session })),
    };
    if (!has) return out;
    // the files
    out.files.states = tickCounts(k, c.ticks);
    const flows = uniq(c.ticks.map((t) => t.flow));
    out.files.byFlow = flows.map((flow) => {
      const mine = c.ticks.filter((t) => t.flow === flow);
      const worst = worstOf(mine.map((t) => t.state));
      return { flow, name: flowName(flow), n: mine.length, worst, word: CELL_WORD[worst] || '', tone: toneOn(worst, k), states: tickCounts(k, mine) };
    });
    // the outputs, as State.outputs counts them
    const waitedN = rec.waited ? rec.waited.n : 0;
    out.outputs.waiting = k.holds ? waitedN : 0;
    out.outputs.kept = k.outcome === 'kept' ? waitedN : 0;
    out.outputs.out = out.outputs.of - out.outputs.waiting - out.outputs.kept;
    // when it went out, and how long after its files arrived
    const at = wentOut(d);
    if (at) out.wentOut = { at, time: fmt.time(at), when: fmt.moment(at), afterMinutes: k.arrived ? date.minutes(k.arrived, at) : null };
    // the score
    const v = scoreOn(d, k);
    if (v !== null) {
      const before = scoreBefore(d);
      const change = before ? Math.round((v - before.value) * 10) / 10 : null;
      out.score = { value: v, from: before ? before.d : null, fromLabel: before ? before.label : null, change, said: change === null ? null : fmt.signed(change), published: true };
    }
    out.cause = c.cause ? { file: c.cause.file, kind: c.cause.kind, id: c.cause.id, name: c.cause.name, short: c.cause.short, human: c.cause.human, said: c.cause.said } : null;
    if (c.done) {
      const decision = c.done.steps.filter((x) => x.option || x.text).pop();
      out.decided = { text: c.done.text, how: k.how, word: k.word, option: c.done.option, by: c.done.by, at: c.done.at, when: c.done.when,
        afterMinutes: decision ? decision.afterMinutes : null, after: c.done.lastAfter, out: c.done.out, steps: c.done.steps.length };
    }
    out.sentAgain = momentsOf(d).filter((m) => m.kind === 'sent').length;
    // what a small picture of the day needs (STATE.md, "State.cell"): the lead finding, what else was off, what it held back
    out.judged = k.outcome !== 'unjudged';
    out.lead = leadOf(rec, c.cause, d);
    out.more = Math.max(0, (rec.held || []).length + (rec.unusual || []).length - (out.lead ? 1 : 0));
    out.off = offOf(rec);
    const w = rec.waited ? rec.waited.n : 0;
    out.heldBack = Object.assign({ n: w, of: out.outputs.of, state: !w ? null : k.holds ? 'waiting' : k.outcome === 'kept' ? 'kept' : 'released',
      out: !!w && !k.holds && k.outcome !== 'kept' && !!(c.done ? c.done.out : at) }, w ? outputsWaited(k, c.done) : NO_WAIT);
    if (out.wentOut) {
      const on = date.of(at);
      Object.assign(out.wentOut, { day: on, later: on !== d, dayLabel: fmt.day(on), wd: fmt.wd(on) });
      // How late the day's data reached readers, from the day's first hold (ruling 16): to its OWN data going out (a
      // decision that published what arrived, at a new level or sent again); where its own never went out but a fill
      // did, to the fill (lateOwn false). Null where the day went out on its own, or nothing of it has gone out.
      const steps = c.done ? c.done.steps : [];
      const own = steps.find((x) => x.out && x.option !== 'fill' && x.option !== 'dont');
      const any = own || steps.find((x) => x.out);
      out.wentOut.lateMinutes = any && typeof any.afterMinutes === 'number' ? any.afterMinutes : null;
      out.wentOut.lateOwn = out.wentOut.lateMinutes === null ? null : !!own;
    }
    return out;
  }

  // ------------------------------------------------------------------------------------- a day's lead, in facts ----

  /** The kind of small picture a check's finding is drawn as (STATE.md, "State.cell"). */
  const PICTURE_OF = { amount: 'amount', shares: 'share', shape: 'share', hours: 'share', pairs: 'pair', classifier: 'apart', forest: 'whole',
    schema: 'columns', fresh: 'fresh', blanks: 'blanks', values: 'values', rules: 'rules', scope: 'scope', needs: 'scope', due: 'due', reconcile: 'reconciled' };
  const roundRange = (r) => (Array.isArray(r) && r.length === 2 && typeof r[0] === 'number' ? [Math.round(r[0]), Math.round(r[1])] : null);
  /** Whose a finding is: a file (a file's own check step counts as the file), a step, or a published table. */
  function aboutOf(f) {
    const id = f.kind === 'file' ? f.of : f.on || f.of;
    const kind = ix.file[id] ? 'file' : ix.output[id] && ix.output[id].contract ? 'table' : 'step';
    const flow = ix.file[id] ? ix.file[id].flow : ix.output[id] ? ix.output[id].flow : f.flow;
    return { kind, id, name: nameOf(id), short: shortOf(id), flow: flow === undefined ? null : flow, flowName: flowName(flow) };
  }

  /**
   * The finding that leads a day, as facts a small picture is drawn from: whose it is, which check spoke and how (a
   * written rule or a learned test), the kind of picture, and the handful of numbers that picture needs, each taken
   * from what State.file and State.learned give (or, for a step or a table, the finding's own numbers). Null on a day
   * with no finding.
   */
  function leadOf(rec, cause, d) {
    const all = (rec.held || []).map((f) => ({ f, level: 'held' })).concat((rec.unusual || []).map((f) => ({ f, level: 'unusual' })));
    if (!all.length) return null;
    const id = cause ? cause.id : null;
    const hit = all.find((x) => aboutOf(x.f).id === id) || all[0];
    const f = hit.f, n = f.numbers || null, about = aboutOf(f);
    const ev = evidenceOf(f);
    const checkId = (n && n.cause && n.cause.check) || (n && n.part ? 'shares' : null) || (ev[0] && ev[0].check) || null;
    const def = checkId ? DATA.checks[checkId] || {} : {};
    const picture = checkId ? PICTURE_OF[checkId] || null : null;
    const out = { about, level: hit.level, said: plainText(f.said, [about.id]), human: cause ? cause.human : null,
      check: checkId ? { id: checkId, plain: def.plain || checkId, kind: def.learned ? 'learned' : 'written' } : null,
      checks: uniq(ev.map((e) => e.check)), picture, numbers: null };
    const file = about.kind === 'file' ? State.file(about.id, d) : null;
    const rows = n && n.rows ? n.rows.value : file ? file.rows : null;
    const c = n && n.cause ? n.cause : null;
    if (picture === 'amount') {
      const judged = file && file.past && file.past.judged ? file.past.judged.slice() : roundRange((c && c.usual) || (n && n.rows && n.rows.usual));
      out.numbers = { rows, range: judged, change: c && typeof c.value === 'number' && c.expected ? (c.value - c.expected) / c.expected : null,
        days: file && file.past ? file.past.list.map((x) => ({ d: x.d, rows: x.rows, range: x.judged ? x.judged.slice() : null, state: x.state })) : null };
    } else if (picture === 'share') {
      if (n && n.part) {
        const p = n.part, of = n.rows ? n.rows.value : null, exp = n.rows ? n.rows.expected : null;
        out.numbers = { column: p.column, title: columnTitle(about.id, p.column), value: p.value, label: valueLabel(about.id, p.column, p.value), did: p.did,
          share: of ? p.today / of : null, usual: exp ? [p.usual / exp, p.usual / exp] : null, with: p.today, usualWith: Math.round(p.usual), rows: of, renamed: null };
      } else if (c) {
        const col = (c.columns || [])[0] || null, val = (c.values || [])[0];
        out.numbers = { column: col, title: col ? columnTitle(about.id, col) : null, value: val === undefined ? null : val, label: col && val !== undefined ? valueLabel(about.id, col, val) : null, did: null,
          share: typeof c.value === 'number' ? c.value : null, usual: Array.isArray(c.usual) ? c.usual.slice() : null, with: c.rows === undefined ? null : c.rows, usualWith: null, rows, renamed: null };
      }
      // values that went to nothing and came back spelled another way (ruling 20): each pair, and the day said as that
      const ren = about.kind === 'file' && out.numbers ? renamedLead(rec, about.id) : null;
      if (ren && ren.column === out.numbers.column) {
        out.numbers.renamed = ren.pairs.map((x) => ({ from: x.from, to: x.to, label: x.label, share: x.share, usual: x.usual }));
        out.said = ren.reading;
      }
    } else if (picture === 'pair') {
      const l = State.learned(about.id, d);
      const p = l ? l.find((x) => x.id === 'pairs') : null;
      const found = p && p.numbers && p.numbers.found ? p.numbers.found[0] : null;
      const raw = [c].concat((n && n.also) || []).find((x) => x && (x.kind === 'pair' || x.kind === 'combo')) || null;
      out.numbers = found ? { columns: found.columns.slice(), titles: (found.titles || []).slice(), cells: clone(found.cells), labels: clone(found.labels || []), rows: found.rows, predicted: found.predicted === undefined ? null : found.predicted, neverIn: found.neverIn || null }
        : raw ? { columns: (raw.columns || []).slice(), titles: (raw.columns || []).map((x) => columnTitle(about.id, x)), cells: (raw.values || []).map((v) => String(v).split(',')), labels: null, rows: raw.rows || null, predicted: null, neverIn: null } : null;
    } else if (picture === 'apart') {
      const l = State.learned(about.id, d);
      const a = l ? l.find((x) => x.id === 'classifier') : null;
      const m = a && a.numbers;
      out.numbers = m ? { auc: m.auc, floor: m.floor, n: m.n, days: m.days, like: m.like ? m.like.slice() : null, columns: (m.columns || []).slice(0, 3).map((x) => ({ column: x.column, title: x.title, share: x.share })) } : null;
    } else if (picture === 'whole') {
      const l = State.learned(about.id, d);
      const a = l ? l.find((x) => x.id === 'forest') : null;
      const m = a && a.numbers;
      const before = m && m.scores ? m.scores.filter((x) => typeof x === 'number') : [];
      out.numbers = m ? { score: m.score, cut: m.cut, highest: before.length ? Math.max(...before) : null, days: m.days, higher: m.higher, from: m.from || null, to: m.to || null,
        top: (m.top || []).slice(0, 3).map((t) => ({ name: t.name, titles: t.titles.slice() })) } : null;
    } else if (picture === 'scope') {
      out.numbers = file && file.scope ? Object.assign({ rows }, clone(file.scope)) : { rows, n: c && c.rows !== undefined ? c.rows : null };
    } else if (picture === 'reconciled') {
      out.numbers = { rows, keys: c && typeof c.value === 'number' ? c.value : null, usual: roundRange(n && n.rows && n.rows.usual) };
    } else if (picture) {
      const col = c && (c.columns || [])[0];
      out.numbers = { rows, n: c && c.rows !== undefined ? c.rows : null, column: col || null, title: col ? columnTitle(about.id, col) : null, value: c && (c.values || [])[0] !== undefined ? c.values[0] : null,
        share: c && typeof c.value === 'number' && c.scale !== 'count' ? c.value : null, usual: c && Array.isArray(c.usual) ? c.usual.slice() : null };
    }
    return out;
  }

  /** How many files and steps were off on a day, held and unusual, each counted once (a file's own check step is the file). */
  function offOf(rec) {
    const files = { held: [], unusual: [] }, steps = { held: [], unusual: [] };
    ['held', 'unusual'].forEach((level) => (rec[level] || []).forEach((f) => {
      const a = aboutOf(f), into = a.kind === 'file' ? files : steps;
      if (level === 'unusual' && into.held.indexOf(a.id) >= 0) return;
      if (into[level].indexOf(a.id) < 0) into[level].push(a.id);
    }));
    const count = (x) => ({ held: x.held.length, unusual: x.unusual.length, n: x.held.length + x.unusual.length, ids: x.held.concat(x.unusual) });
    return { files: count(files), steps: count(steps) };
  }

  // ------------------------------------------------------------------------------------------- the learned tests ----

  const LEARNED_ORDER = ['shares', 'shape', 'hours', 'pairs', 'classifier', 'forest'];

  /** A file's (or a watched step's) held and unusual findings on a day, with their evidence, as State.file reads them. */
  function findingsAbout(id, rec) {
    const about = (x) => (x.kind === 'file' && x.of === id) || x.on === id || (x.kind === 'step' && x.of === id && !x.on);
    const held = rec ? (rec.held || []).filter(about) : [];
    const unusual = rec ? (rec.unusual || []).filter(about) : [];
    const evidence = [];
    held.forEach((x) => evidenceOf(x).forEach((e) => evidence.push(Object.assign({ level: 'held' }, e))));
    unusual.forEach((x) => evidenceOf(x).forEach((e) => evidence.push(Object.assign({ level: 'unusual' }, e))));
    return { held, unusual, evidence };
  }

  /** Whether a day's files have arrived, as known now. */
  const arrivedOn = (d, k) => { k = k || dayKnown(d); return !k.toCome && k.outcome !== 'notArrived' && dayIx(d) !== undefined && !!recOf(d); };

  /** A column's title and a coded value's label, as the data model says them. */
  function columnTitle(id, column) {
    const f = ix.file[id];
    const col = f && (f.columns || []).find((c) => c.name === column);
    return col && col.title ? col.title : column;
  }
  function valueLabel(id, column, value) {
    const f = ix.file[id];
    const col = f && (f.columns || []).find((c) => c.name === column);
    return value === '(blank)' ? 'Blank' : (col && col.labels && col.labels[value]) || value;
  }

  /** The numbers behind one learned test on a day (DATA.learned), in the shape STATE.md gives; null where the record has none. */
  function learnedNumbers(id, check, i) {
    const L = (DATA.learned || {})[id];
    if (!L || i === undefined) return null;
    if (L.untold && L.untold.indexOf(i) >= 0) return null;
    const spoke = L.spoke[i] || null;
    const whyOf = (why) => { const hit = Object.keys(why || {}).find((w) => why[w].indexOf(i) >= 0); return hit || null; };
    const titled = (list) => list.map((x) => Object.assign(clone(x), x.column ? { title: columnTitle(id, x.column), label: x.value !== undefined && x.value !== null ? valueLabel(id, x.column, x.value) : null } : {},
      x.columns ? { titles: x.columns.map((c) => columnTitle(id, c)), labels: (x.cells || []).map((cell) => cell.map((v, j) => valueLabel(id, x.columns[j], v))) } : {}));
    if (check === 'forest') {
      const f = L.forest;
      const here = f && f.score[i] !== null && f.score[i] !== undefined;
      if (!here && !(spoke && spoke.forest)) return f && whyOf(f.why) ? { why: whyOf(f.why) } : null;
      const s = spoke && spoke.forest;
      const score = here ? f.score[i] : s.score;
      const cut = here ? f.cut[i] : s.cut;
      const file = ix.file[id];
      // `over`: how far past (or short of) its cut the score is, so a hair over can be drawn as a hair (CMDB Sun Mar 17:
      // 0.001). Each `top` item's `values`: the coded values its words name, each against the 28 days before (valueOver);
      // null where the words name a value the record does not count, and `together` null always: the record keeps no
      // count of two values together on a day (DATA.md §5)
      return { score, cut, speaks: score > cut, over: Math.round((score - cut) * 1000) / 1000, days: here ? f.days[i] : s.scores.length, higher: here ? f.higher[i] : s.scores.filter((x) => x >= score).length,
        scores: s ? s.scores.slice() : null, from: s ? s.from : null, to: s ? s.to : null,
        top: s ? s.top.map((t) => {
          const named = file ? forestValues(file, t) : null;
          return { name: t.name, columns: t.columns.slice(), titles: t.columns.map((c) => columnTitle(id, c)), said: t.said, credit: t.credit,
            values: named ? named.map((x) => Object.assign({ column: x.column, title: columnTitle(id, x.column), value: x.value, label: valueLabel(id, x.column, x.value) }, valueOver(file, x.column, x.value, i))) : null,
            together: null };
        }) : null, why: null };
    }
    if (check === 'classifier') {
      const c = L.classifier;
      if (!c) return null;                                   // a watched step: its kept rows are a run's table
      const here = c.auc[i] !== null && c.auc[i] !== undefined;
      if (!here) return whyOf(c.why) ? { why: whyOf(c.why) } : null;
      const s = spoke && spoke.classifier;
      return { auc: c.auc[i], floor: c.floor[i], speaks: !!c.speaks[i], over: Math.round((c.auc[i] - APART_AUC) * 1000) / 1000, z: s ? s.z : null, n: c.n[i] !== undefined ? c.n[i] : 200, days: c.days[i],
        like: s ? s.like.slice() : null, columns: s ? s.columns.map((x) => ({ column: x.column, title: columnTitle(id, x.column), share: x.share })) : null, why: null };
    }
    if (check === 'hours') return null;
    const found = spoke && spoke[check];
    if (!found) return null;
    // a share's `by`: how far outside the judge's own range it stood, in share (0 inside), so a hair outside reads as a hair
    return { found: titled(found).map((x) => (check === 'shares' && typeof x.share === 'number' && Array.isArray(x.usual)
      ? Object.assign(x, { by: x.share < x.usual[0] ? x.usual[0] - x.share : x.share > x.usual[1] ? x.share - x.usual[1] : 0 }) : x)) };
  }

  /** The six learned tests of a file or a watched step on a day: each with its state, its sentence and its numbers. */
  function learnedOf(id, d) {
    const f = ix.file[id];
    const k = dayKnown(d);
    const i = dayIx(d);
    const L = (DATA.learned || {})[id];
    if (!L && !f) return null;
    const has = arrivedOn(d, k);
    const fa = findingsAbout(id, has ? recOf(d) : null);
    const checks = f ? checksOf(f, fileCell(f, d, k), fa.held, fa.evidence, d) : null;
    const subject = f || { id, rows: ix.output[id] && Array.isArray(ix.output[id].rows) ? ix.output[id].rows : null };
    return LEARNED_ORDER.map((cid) => {
      const def = DATA.checks[cid] || {};
      const mine = checks ? checks.find((c) => c.id === cid) : null;
      const hits = fa.evidence.filter((e) => e.check === cid);
      const mode = f ? (f.checks || {})[cid] || 'off' : null;
      // a watched step's or a table's test that said nothing and had nothing to judge reads as a file's does: one rule,
      // nothingToJudge, over the table's own rows (round 5 ruling 26)
      const nothing = !has || mode === 'off' ? null : mine ? mine.nothing : hits.length ? null : nothingToJudge(subject, cid, i);
      const state = !has ? 'notArrived' : mode === 'off' ? 'off' : mine ? mine.state : hits.length ? (hits.some((e) => e.level === 'held') ? 'held' : 'unusual') : nothing ? 'notJudged' : 'passed';
      const numbers = has && mode !== 'off' ? learnedNumbers(id, cid, i) : null;
      const said = hits.length ? hits[0].said : null;
      const out = { id: cid, plain: def.plain || cid, says: def.says || '', kind: 'learned', mode, state, word: state === 'notArrived' ? CELL_WORD.notArrived : CHECK_WORD[state] || '',
        said, detail: hits.length ? hits[0].detail : null, numbers: numbers && !numbers.why ? numbers : null, why: numbers && numbers.why ? numbers.why : cid === 'hours' && has ? HOURS_WHY : null,
        nothing: state === 'notJudged' ? nothing || (numbers && numbers.why ? cap(numbers.why) : null) : null };
      if (mine && mine.aside) out.aside = clone(mine.aside);
      return out;
    });
  }
  const HOURS_WHY = 'The files have no time of day: the hours test has nothing to judge.';

  /** The learned tests of a file or a watched step on a day (State.file's `learned`; a watched step's too). Null for an id that is neither. */
  State.learned = function (id, d) {
    need();
    if (ix.file[id] && !fileKnown(ix.file[id])) return null;
    return learnedOf(id, dayArg(d));
  };

  /** A check's short name by its id ("Rows", "Scope", "Told apart"): the one source State.tests' `short` and the parts read. Null for an unknown id. */
  State.checkShort = function (id) { return CHECK_SHORT[id] || null; };

  /** Every check of a file on a day, in a fixed order (DATA.checks'), with how many of the days so far each has spoken on. */
  State.tests = function (id, d) {
    need();
    const f = ix.file[id];
    if (!f || !fileKnown(f) || !Array.isArray(f.rows)) return null;
    d = dayArg(d);
    const k = dayKnown(d);
    const has = arrivedOn(d, k);
    const today = todayD();
    const judgedDays = DATA.meta.days.filter((x) => x <= today && arrivedOn(x));
    const stateOn = (x) => { const fa = findingsAbout(f.id, recOf(x)); return checksOf(f, fileCell(f, x), fa.held, fa.evidence, x); };
    const onDays = judgedDays.map(stateOn);
    const mineToday = has ? stateOn(d) : null;
    const learnt = has ? learnedOf(f.id, d) : null;
    // A check that had nothing to judge (a file whose recorded rows are 0, or a learned test that could not run) reads
    // as State.file's checks read it: one rule, nothingToJudge (round 5 ruling 6). `empty` is the first case alone.
    return Object.keys(DATA.checks).map((cid) => {
      const def = DATA.checks[cid];
      const mode = (f.checks || {})[cid] || 'off';
      const c = mineToday ? mineToday.find((x) => x.id === cid) : null;
      const state = !has ? 'notArrived' : mode === 'off' ? 'off' : c ? c.state : 'passed';
      const spoke = onDays.filter((list) => list.some((x) => x.id === cid && (x.state === 'held' || x.state === 'unusual'))).length;
      const l = learnt ? learnt.find((x) => x.id === cid) : null;
      const judged = state !== 'off' && state !== 'notArrived' && c;
      const out = { id: cid, short: CHECK_SHORT[cid] || cap(cid), plain: def.plain, says: def.says, kind: def.learned ? 'learned' : 'written', mode, state,
        word: state === 'notArrived' ? CELL_WORD.notArrived : CHECK_WORD[state], said: c && c.evidence.length ? c.evidence[0].said : null,
        spoke, of: judgedDays.length, numbers: l ? l.numbers : null, empty: judged ? !!c.empty : false, nothing: judged ? c.nothing : null };
      if (judged && c.aside) out.aside = clone(c.aside);
      return out;
    });
  };
  /** The checks about a file as a whole, not its rows: its columns, whether it is fresh, its amount, its scope. On a file
   *  of no rows they are judged as the record gives them; every other check had no row to judge (`empty`). */
  const FILE_LEVEL = { schema: true, fresh: true, amount: true, scope: true };
  /** A check's short name, one or two words: what the strip of checks labels it (parts/why.js reads it through State.checkShort) and what a
   *  hold's title names ("Held by Access reviews: Rows, Scope"). */
  const CHECK_SHORT = { schema: 'Columns', fresh: 'Fresh', amount: 'Rows', blanks: 'Blanks', values: 'Values', rules: 'Rules', scope: 'Scope',
    needs: 'Needs', due: 'Due dates', reconcile: 'Per key', shares: 'Shares', shape: 'Shape', hours: 'Hours', pairs: 'Pairs',
    forest: 'Whole day', classifier: 'Told apart' };

  // ------------------------------------------------------------------------------------------- rows over time ----

  /** The days like a day among the 28 before it, as the judge's pattern and the days it learns from have them (DATA.learned's `like`). */
  function likeOffsets(id, i) {
    const L = (DATA.learned || {})[id];
    if (!L || typeof L.like !== 'string') return null;
    const code = L.like.split(',')[i];
    if (!code) return null;
    const mask = parseInt(code, 36);
    const out = [];
    for (let k = 1; k <= 28; k++) if (Math.floor(mask / 2 ** (k - 1)) % 2 === 1) out.push(k);
    return out;
  }
  const PATTERN_SAID = {
    weekly: 'The same weekday in the eight weeks before',
    monthly: 'The same day of the month, and the day either side, in the months before',
    none: 'Every day of the four weeks before',
  };

  /** What a trend picture of a file's rows needs, for the 28 days before a day: each day's state, whether it is like the
   * day, the judge's range and the map's usual as each stood. Added to State.file's `past`. */
  function pastMore(f, d, past) {
    const i = dayIx(d);
    const L = (DATA.learned || {})[f.id];
    const like = likeOffsets(f.id, i);
    const days = past.days.map((x) => {
      const j = dayIx(x);
      const k = dayKnown(x);
      const state = fileCell(f, x, k);
      const decided = (state === 'held' || state === 'refused') && !!DECIDED_ON[k.outcome];
      return {
        d: x, label: fmt.day(x), rows: rowsAt(f, j), state: decided ? 'decided' : state, word: decided ? 'Decided' : CELL_WORD[state], tone: toneOn(state, k),
        like: like ? like.indexOf(date.diff(x, d)) >= 0 : null,
        judged: L && L.rows && L.rows.low[j] !== null && L.rows.low[j] !== undefined ? [L.rows.low[j], L.rows.high[j]] : null,
        usual: usualAt(f, j),
      };
    });
    return {
      list: days,
      pattern: L ? L.pattern : null,
      likeMeans: L && L.pattern ? PATTERN_SAID[L.pattern] || null : null,
      likeBefore: like ? like.filter((k) => !past.days.some((x) => date.diff(x, d) === k)).map((k) => date.add(d, -k)) : null,
      judged: L && L.rows && L.rows.low[i] !== null && L.rows.low[i] !== undefined ? [L.rows.low[i], L.rows.high[i]] : null,
    };
  }

  // ------------------------------------------------------------------------------------------- what waits, and what it means ----

  /** What every step reads, as the flow writes it (DATA.graph). */
  const readsGraph = () => DATA.graph || {};

  /** The way from some files to some outputs: every dataset on a path between them, and the edges [from, to] among them. */
  function pathBetween(files, outputs) {
    const g = readsGraph();
    const down = {};
    Object.keys(g).forEach((id) => g[id].forEach((r) => { (down[r] = down[r] || []).push(id); }));
    const reachFrom = new Set(files);
    const stack = files.slice();
    while (stack.length) { const x = stack.pop(); (down[x] || []).forEach((y) => { if (!reachFrom.has(y)) { reachFrom.add(y); stack.push(y); } }); }
    const reachTo = new Set(outputs);
    const back = outputs.slice();
    while (back.length) { const x = back.pop(); (g[x] || []).forEach((y) => { if (!reachTo.has(y)) { reachTo.add(y); back.push(y); } }); }
    const on = files.concat(Object.keys(g)).filter((x, j, all) => all.indexOf(x) === j && reachFrom.has(x) && reachTo.has(x));
    const edges = [];
    on.forEach((x) => (g[x] || []).forEach((r) => { if (on.indexOf(r) >= 0) edges.push([r, x]); }));
    return { nodes: on, edges };
  }

  /**
   * The one grouping of what a day holds back (round 5 ruling 6): every section of the pipeline in the record's order
   * (DATA.outputs[].section: Org, Bronze, Apps, Posture, then the product), each with how many of its outputs wait. The
   * section whose tables carry a contract is the published product, and is said by the product's own title ("Control
   * Posture v1", DATA.flow.product.title); every other by its section's name. `flows` names the flows its outputs belong
   * to (Bronze is Evidence feeds' checked files), so a screen that groups by flow says the same group. `outputs` are the
   * waiting ones, as State.impact's `outputs[]` (id, name, short, readers…). Every section is listed, `n` 0 where nothing
   * of it waits; the `n`s add up to what waits.
   */
  function groupsOf(waiting) {
    const order = uniq(DATA.outputs.map((o) => o.section || null));
    const title = DATA.flow.product ? DATA.flow.product.title || null : null;
    return order.map((name) => {
      const all = DATA.outputs.filter((o) => (o.section || null) === name);
      const mine = waiting.filter((o) => (o.section || null) === name);
      const product = all.length > 0 && all.every((o) => !!o.contract);
      return { name, label: product && title ? title : name, product, n: mine.length, of: all.length, names: mine.map((o) => o.id),
        flows: uniq(all.map((o) => o.flow)).map((id) => ({ id, name: flowName(id) })),
        outputs: mine.map((o) => clone(o)) };
    });
  }

  /**
   * What waits on a day and what that means, from the record: the waiting outputs by section and by layer, which are
   * the published product and which are steps inside the pipeline, the day readers see instead and since when, the
   * score, what went out, the way from the held file to what waits, what each choice would publish, and the readers the
   * record names.
   */
  State.impact = function (d) {
    need();
    d = dayArg(d);
    const k = dayKnown(d);
    const rec = recOf(d);
    const of = outputsOn(d);
    const base = { d, label: k.label, outcome: k.outcome, word: k.word, state: null, waits: false, n: 0, of, out: null, kept: 0,
      bySection: [], byLayer: [], groups: groupsOf([]), product: null, pipeline: null, outputs: [], readers: null, since: null, waitedMinutes: null, waited: null,
      score: { out: false, value: null, last: null }, held: [], path: null, choices: [], reads: [] };
    if (!arrivedOn(d, k) || !rec || !rec.waited) {
      if (arrivedOn(d, k)) { base.out = of; const v = scoreOn(d, k); base.score = { out: v !== null, value: v, last: v !== null ? { d, label: k.label, value: v } : scoreBefore(d) }; }
      return base;
    }
    const state = k.holds ? 'waiting' : k.outcome === 'kept' ? 'kept' : 'released';
    const names = rec.waited.names.slice();
    const list = DATA.outputs.filter((o) => names.indexOf(o.id) >= 0);
    const product = DATA.flow.product ? Object.values(DATA.flow.product.tables) : [];
    const one = (o) => {
      const have = state === 'released' ? null : readersHave(d, (day) => rowsOut(o, day));
      return { id: o.id, name: nameOf(o.id), short: shortOf(o.id), flow: o.flow, flowName: flowName(o.flow), section: o.section || null, layer: o.layer || null, noun: clone(o.noun),
        role: o.contract ? 'product' : 'pipeline', contract: o.contract ? { id: o.contract.id, version: o.contract.version, status: o.contract.status } : null,
        dashboard: product.indexOf(o.id) >= 0, readers: have ? { day: have.day, label: have.label, rows: have.rows } : null };
    };
    const outputs = list.map(one);
    const group = (key, all) => uniq(list.map((o) => o[key] || null)).map((name) => {
      const mine = outputs.filter((o) => o[key] === name);
      return { name, n: mine.length, of: all.filter((o) => (o[key] || null) === name).length, names: mine.map((o) => o.id),
        outputs: mine.map((o) => ({ id: o.id, name: o.name, rows: o.readers ? o.readers.rows : null, day: o.readers ? o.readers.day : null, noun: o.noun })),
        contracts: mine.filter((o) => o.contract).length };
    });
    const r = readersOf(d);
    const heldFiles = uniq((rec.held || []).map((x) => (x.kind === 'file' ? x.of : x.on)).filter(Boolean));
    const lastScore = scoreBefore(d);
    const v = scoreOn(d, k);
    const day = State.day(d);
    const waitN = state === 'waiting' ? names.length : 0;
    const keptN = state === 'kept' ? names.length : 0;
    const wait = outputsWaited(k, doneOf(k));
    return Object.assign(base, {
      state, waits: state === 'waiting', n: names.length, out: of - waitN - keptN, kept: keptN,
      bySection: group('section', DATA.outputs), byLayer: group('layer', DATA.outputs), groups: groupsOf(outputs),
      product: { n: outputs.filter((o) => o.role === 'product').length, of: DATA.outputs.filter((o) => o.contract).length, names: outputs.filter((o) => o.role === 'product').map((o) => o.id) },
      pipeline: { n: outputs.filter((o) => o.role === 'pipeline').length, of: DATA.outputs.filter((o) => !o.contract).length, names: outputs.filter((o) => o.role === 'pipeline').map((o) => o.id) },
      outputs,
      readers: r ? { day: r.day, label: r.label, now: r.now, nowLabel: r.nowLabel, movedOn: r.movedOn, said: r.said } : null,
      // how long they waited: the one number State.cell's heldBack gives (outputsWaited), to the clock while they wait
      since: k.since, waitedMinutes: wait.waitedMinutes, waited: wait.waited,
      score: { out: v !== null, value: v, last: lastScore },
      held: heldFiles.map((id) => ({ id, name: nameOf(id), short: shortOf(id), flow: ix.file[id] ? ix.file[id].flow : null })),
      path: heldFiles.length ? Object.assign({ from: heldFiles.slice(), to: names.slice() }, pathBetween(heldFiles, names)) : null,
      choices: day.choices.map((c) => ({ choice: c.choice, label: c.label, said: c.said, rows: c.rows, noun: c.noun, day: c.day || c.from || null, recommended: c.recommended, why: c.why,
        releases: c.choice === 'keep' || c.choice === 'wait' ? 0 : names.length, may: c.may, share: c.share ? clone(c.share) : null })),
      reads: readersNamed(names),
    });
  };

  /** The readers the record names of some outputs: the posture dashboard, the catalogue's flows, the pages that share a flow. */
  function readersNamed(names) {
    const out = [];
    const p = DATA.flow.product;
    if (p) {
      const tables = Object.keys(p.tables).map((role) => ({ role, id: p.tables[role] }));
      const hit = tables.filter((t) => names.indexOf(t.id) >= 0);
      if (hit.length) out.push({ kind: 'dashboard', id: 'posture', name: p.title, reads: tables.map((t) => t.id), waiting: hit.map((t) => t.id), source: 'DATA.flow.product.tables' });
    }
    DATA.catalogue.forEach((c) => {
      const reads = uniq((c.steps || []).reduce((a, s) => a.concat(s.reads || []), []).filter((x) => !!ix.output[x]));
      const hit = reads.filter((x) => names.indexOf(x) >= 0);
      if (hit.length) out.push({ kind: 'catalogue', id: c.id, name: c.name, reads, waiting: hit, added: S.flows.some((f) => f.id === c.id), source: 'DATA.catalogue[].steps[].reads' });
    });
    (DATA.flow.pages || []).forEach((pg) => {
      const reads = DATA.outputs.filter((o) => o.flow === pg.flow).map((o) => o.id);
      const hit = reads.filter((x) => names.indexOf(x) >= 0);
      if (hit.length) out.push({ kind: 'page', id: pg.flow, name: flowName(pg.flow), href: pg.href, reads, waiting: hit, source: 'DATA.flow.pages' });
    });
    return out;
  }

  // ------------------------------------------------------------------------------------------- what comes next ----

  /** The time of day a day's files usually arrive, from the days arrived by now: the commonest, with how many days had it. */
  function usualArrival() {
    const times = {};
    DATA.days.forEach((x) => { if (x.arrived && ms(x.arrived) <= S.nowMs) { const t = fmt.time(x.arrived); times[t] = (times[t] || 0) + 1; } });
    const best = Object.keys(times).sort((a, b) => times[b] - times[a])[0];
    return best ? { time: best, days: times[best], of: Object.values(times).reduce((a, b) => a + b, 0) } : null;
  }

  /**
   * What is known at the clock about what comes after a day: the files still to arrive on it (each with the time its
   * system exports it, and when a day's files usually arrive), the rule changes written down ahead and the day each takes
   * effect, the events planned ahead, and the calendar's next named day.
   */
  State.coming = function (d) {
    need();
    d = isDay(d) ? d : todayD();
    const k = dayKnown(d);
    const daily = dailyFiles();
    const waiting = k.toCome || k.outcome === 'notArrived';
    const named = (DATA.flow.named || []).concat(DATA.flow.namedAhead || []).filter((n) => n.d > d).sort((a, b) => (a.d < b.d ? -1 : 1))[0] || null;
    return {
      d, label: k.label, now: iso(S.nowMs),
      files: waiting ? daily.map((f) => ({ id: f.id, name: f.name, short: shortOf(f.id), flow: f.flow, exported: f.exported || null })) : [],
      arrival: usualArrival(),
      changes: changesKnown().filter((c) => c.from > d).map((c) => ({ id: c.id, from: c.from, fromLabel: c.fromLabel, said: c.said, kind: c.kind, recorded: c.recorded, inDays: date.diff(d, c.from), session: !!c.session }))
        .sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : 0)),
      events: eventsKnown().filter((e) => e.from > d).map((e) => ({ id: e.id, name: e.name, from: e.from, until: e.until, kind: e.kind, label: e.label, inDays: date.diff(d, e.from) })),
      named: named ? { d: named.d, label: fmt.day(named.d), name: named.name, holiday: !!named.holiday, inDays: date.diff(d, named.d) } : null,
    };
  };

  // ------------------------------------------------------------------------------- a coded value over the days ----

  /**
   * A coded value of a file on a day against the 28 days before, from the counts the record keeps every day
   * (DATA.files[].values): the day's count and share (of the column's own count, so a share is of the rows that file
   * had that day), `usual` the middle of the days before (the tenth to the ninetieth percentile: State.file's `last28`,
   * the one usual of a value's share), `range` their lowest and highest, `by` how far outside `usual` the share stands
   * and `beyond` how far outside `range` (in share, 0 inside), and `moved` true where `by` is half a point or more. The
   * middle band alone is no signal: a fifth of the days before sit outside it by construction, and on a day every check
   * passed a third of the values do (Tue Mar 26: 40 of 124), by a few tenths of a point; half a point past it is a move
   * a person can see on a share axis. The range alone is no signal either: one odd day in the four weeks (Tue Feb 20's
   * capitals) stretches it to 0%. `days` is how many days before it had (fewer near the record's start; under three,
   * `usual`, `range`, `by`, `beyond` and `moved` are null). Null where the record does not count the column.
   */
  function valueOver(f, column, value, i) {
    const col = f.values && f.values[column];
    if (!col || i === undefined) return null;
    const total = (j) => Object.keys(col).reduce((s, v) => s + (col[v][j] || 0), 0);
    const series = col[value] || null;
    const n = series ? series[i] || 0 : 0;
    const of = total(i);
    const shares = [];
    for (let j = Math.max(0, i - 28); j < i; j++) { const t = total(j); if (t) shares.push(series ? (series[j] || 0) / t : 0); }
    const sorted = shares.slice().sort((a, b) => a - b);
    const share = of ? n / of : null;
    const usual = sorted.length >= 3 ? [quantile(sorted, 0.1), quantile(sorted, 0.9)] : null;
    const range = sorted.length >= 3 ? [sorted[0], sorted[sorted.length - 1]] : null;
    const outside = (r) => (r && share !== null ? (share < r[0] ? r[0] - share : share > r[1] ? share - r[1] : 0) : null);
    const by = outside(usual);
    return { n, of, share, usual, range, days: sorted.length, by, beyond: outside(range), moved: by === null ? null : by >= HALF_POINT - 1e-9 };
  }
  const HALF_POINT = 0.005;

  /** The values a forest's "what set the day apart" names, read back from its words where they name a column and one of
   * its coded values ("status pass", "hosting cloud with lifecycle build"); null where the words name none the record counts. */
  function forestValues(f, top) {
    const parts = String(top.name || '').split(' with ');
    if (parts.length !== (top.columns || []).length) return null;
    const out = parts.map((p, k) => {
      const column = top.columns[k];
      const value = p.indexOf(column + ' ') === 0 ? p.slice(column.length + 1) : null;
      return value !== null && f.values && f.values[column] && f.values[column][value] ? { column, value } : null;
    });
    return out.every(Boolean) ? out : null;
  }

  // ------------------------------------------------------------------------------- what a told-apart day is about ----

  /** A comparison day's own story in three words at most, where it was itself unusual or held: what told it apart. */
  const APART_WORDS = 3;

  /**
   * What the test that tells days apart (the classifier) found on a day, said by values, not importances (round 5
   * ruling 3): how sure it is, the days it compared with (each with whether it was itself unusual or held), and for
   * each column it credits each value's count and share on the day and on every comparison day, its usual over the days
   * before, whether it is seen on one side only and whether it moved. Then which comparison day is the odd one, where
   * one is, found from the values (values only it has, the same as today's when case is ignored, are "in capitals"),
   * and one short reading for a headline. Null on a day the test did not speak, for a file it does not judge (a step,
   * the control catalogue) and before the day's files arrive. STATE.md, "State.apart", has the shape.
   */
  State.apart = function (d, id) {
    need();
    d = dayArg(d);
    const f = ix.file[id];
    if (!f || !fileKnown(f) || !Array.isArray(f.rows)) return null;
    const k = dayKnown(d);
    const i = dayIx(d);
    if (!arrivedOn(d, k) || i === undefined) return null;
    const L = (DATA.learned || {})[id];
    const s = L && L.spoke && L.spoke[i] ? L.spoke[i].classifier : null;
    if (!s || !s.speaks || !Array.isArray(s.like) || !s.like.length) return null;
    const counted = (s.counted && s.counted.values) || {};
    const fa = findingsAbout(id, recOf(d));
    const mine = checksOf(f, fileCell(f, d, k), fa.held, fa.evidence, d).find((c) => c.id === 'classifier');

    // the counts of a column on a day: the record's every day (files[].values), else what was counted for this test
    const countsOn = (column, x) => {
      const j = dayIx(x);
      if (j !== undefined && f.values && f.values[column]) {
        const out = {};
        Object.keys(f.values[column]).forEach((v) => { const n = f.values[column][v][j] || 0; if (n) out[v] = n; });
        return out;
      }
      return counted[column] && counted[column][x] ? Object.assign({}, counted[column][x]) : null;
    };
    const sumOf = (c) => (c ? Object.keys(c).reduce((a, v) => a + c[v], 0) : 0);

    // the comparison days, each with whether it was itself unusual or held
    const like = s.like.map((x) => {
      const j = dayIx(x);
      const inRecord = j !== undefined;
      const kx = inRecord ? dayKnown(x) : null;
      const st = inRecord ? fileCell(f, x, kx) : null;
      const rows = inRecord ? f.rows[j] : s.counted && s.counted.rows && s.counted.rows[x] !== undefined ? s.counted.rows[x] : null;
      const faX = inRecord ? findingsAbout(id, recOf(x)) : null;
      const check = faX && faX.evidence.length ? faX.evidence[0].check : null;
      return { d: x, label: fmt.day(x), short: fmt.dayShort(x), inRecord, rows,
        outcome: kx ? kx.outcome : null, word: kx ? kx.word : null,
        state: st, unusual: st === 'unusual', held: st === 'held' || st === 'refused',
        published: kx ? !!kx.out : null, odd: false, why: st === 'unusual' || st === 'held' ? (check ? CHECK_SHORT[check] || null : CELL_WORD[st]) : null };
    });

    // each credited column's values on the day and on each comparison day
    const columns = s.columns.map((c) => {
      const meta = (f.columns || []).find((x) => x.name === c.column) || {};
      const today = countsOn(c.column, d);
      const per = like.map((l) => countsOn(c.column, l.d));
      const daily = !!(f.values && f.values[c.column]);
      const base = { column: c.column, title: columnTitle(id, c.column), credit: c.share, role: meta.role || null,
        counted: daily ? 'daily' : today ? 'compared' : null, values: [], note: null };
      if (!today) {
        base.note = `The record does not count ${columnTitle(id, c.column)}’s values on ${k.label}.`;
        return base;
      }
      if (!daily) base.note = `${columnTitle(id, c.column)} is a ${meta.role === 'text' ? 'text column' : 'column the record does not count every day'}: its values are counted on ${k.label} and the days it was compared with only, so it has no usual.`;
      const all = uniq(Object.keys(today).concat(...per.map((p) => (p ? Object.keys(p) : []))));
      const tTotal = sumOf(today);
      base.values = all.map((v) => {
        const n = today[v] || 0;
        const on = like.map((l, q) => { const p = per[q]; const t = sumOf(p); return { d: l.d, n: p ? p[v] || 0 : null, share: p && t ? (p[v] || 0) / t : null }; });
        const seenThere = on.filter((o) => o.n > 0);
        const over = daily ? valueOver(f, c.column, v, i) : null;
        return { value: v, label: valueLabel(id, c.column, v), n, share: tTotal ? n / tTotal : null,
          usual: over ? over.usual : null, range: over ? over.range : null, moved: over ? over.moved : null, by: over ? over.by : null, beyond: over ? over.beyond : null,
          on, only: n > 0 && !seenThere.length && on.every((o) => o.n !== null) ? 'today' : n === 0 && seenThere.length ? 'comparison' : null,
          onlyOn: n === 0 ? seenThere.map((o) => o.d) : [] };
      }).sort((a, b) => (b.only ? 1 : 0) - (a.only ? 1 : 0) || (b.share || 0) - (a.share || 0) || ((b.on[0] && b.on[0].share) || 0) - ((a.on[0] && a.on[0].share) || 0));
      return base;
    });

    // values seen on one side only, each the same as a value on the other side spelled another way ("in capitals"):
    // twinsOf, the one test the day's headline uses too (ruling 20). `onlyCounts` and `otherCounts` are counts by value.
    const sharesOf = (counts, values) => { const t = sumOf(counts); return values.map((value) => ({ value, share: t ? (counts[value] || 0) / t : 0 })); };
    const twinsAcross = (only, otherCounts, onlyCounts) => twinsOf(sharesOf(onlyCounts, only), sharesOf(otherCounts, Object.keys(otherCounts)));

    // which comparison day is the odd one: values only it has, among the columns the test credits, on a tenth of its rows or more
    let odd = null;
    const oddOnes = like.map((l, q) => {
      const hits = columns.filter((c) => c.values.length).map((c) => {
        const only = c.values.filter((v) => v.only === 'comparison' && v.onlyOn.length === 1 && v.onlyOn[0] === l.d);
        const share = only.reduce((a, v) => a + (v.on[q].share || 0), 0);
        return { c, only, share };
      }).filter((x) => x.only.length && x.share >= 0.1);
      return hits.length ? { l, q, hits } : null;
    }).filter(Boolean);
    if (oddOnes.length === 1) {
      const o = oddOnes[0], hit = o.hits.sort((a, b) => b.share - a.share)[0];
      const there = countsOn(hit.c.column, o.l.d), here = countsOn(hit.c.column, d);
      const onlyVals = hit.only.map((v) => v.value);
      const twins = twinsAcross(onlyVals, here, there);
      const caseOnly = !!twins;
      const said = twins ? spellingSaid(twins) : 'with other values';
      odd = { d: o.l.d, label: o.l.label, short: o.l.short, column: hit.c.column, title: hit.c.title, values: onlyVals, share: hit.share,
        why: caseOnly ? 'equal when case is ignored' : 'values not seen today', said };
      o.l.odd = true;
      o.l.why = said.split(' ').slice(0, APART_WORDS).join(' ');
    }

    // the reading: a comparison day is the odd one; the day's own values moved; or nothing alone moved
    const name = f.short || f.name;
    let reading;
    if (odd) reading = { kind: 'comparison-day', said: `compared with a day ${odd.said}` };
    else {
      const todayOnly = columns.map((c) => ({ c, vs: c.values.filter((v) => v.only === 'today') })).filter((x) => x.vs.length)[0];
      const moved = columns.reduce((a, c) => a.concat(c.values.filter((v) => v.moved).map((v) => ({ c, v }))), []).sort((a, b) => (b.v.by || 0) - (a.v.by || 0))[0];
      if (todayOnly) {
        const vs = todayOnly.vs.map((v) => v.value);
        const allLike = like.map((l) => countsOn(todayOnly.c.column, l.d)).filter(Boolean).reduce((a, p) => { Object.keys(p).forEach((w) => { a[w] = (a[w] || 0) + p[w]; }); return a; }, {});
        const here = countsOn(todayOnly.c.column, d);
        const twins = twinsAcross(vs, allLike, here);
        // the same words as the day's headline (ruling 20): "status in capitals"
        reading = { kind: 'values', said: twins ? `${lowerFirst(todayOnly.c.title)} ${spellingSaid(twins)}` : `${todayOnly.c.title} has new values` };
        if (twins) reading.renamed = twins.map((p) => ({ from: p.from, to: p.to, share: p.share, usual: p.usual }));
      } else if (moved) {
        const pts = Math.round(((moved.v.share || 0) - (moved.v.share > moved.v.usual[1] ? moved.v.usual[1] : moved.v.usual[0])) * 1000) / 10;
        reading = { kind: 'values', said: `${moved.c.title} ${moved.v.label} ${pts >= 0 ? 'up' : 'down'} ${Math.abs(pts)} points` };
      } else reading = { kind: 'together', said: 'no value moved alone' };
    }
    reading.head = `${name}: ${reading.said}`;

    const per100 = (x) => (typeof x === 'number' ? Math.round(x * 100) : null);
    return {
      d, label: k.label, file: { id, name: f.name, short: f.short || f.name },
      state: mine ? mine.state : null, word: mine ? mine.word : null,
      sure: { auc: s.auc, floor: s.floor, z: s.z, n: s.n, days: s.like.length, needs: APART_AUC, per100: per100(s.auc), floorPer100: per100(s.floor), said: `${per100(s.auc)} in 100` },
      like, columns, odd, reading,
      note: columns.some((c) => !c.values.length) ? columns.filter((c) => !c.values.length).map((c) => c.note).join(' ') : null,
    };
  };
  /** What the classifier must reach to speak, besides four standard errors over chance and 0.05 over its floor (core/apart.ts apartSpeaks). */
  const APART_AUC = 0.7;

  // ------------------------------------------------------------------------------- a day with no finding ----

  // The room a check has before it speaks, by check. A count in a gated flow is told only past a twentieth of the expected
  // count (core/news.ts MATERIAL.relative), so a count's room is that twentieth. The classifier's starts at chance. The
  // forest's starts at the middle of the file's own recorded scores over the days before (CMDB's sit about 0.54, Vault's
  // about 0.43: no one middle fits every file) and ends at the day's cut.
  const ROOM_RELATIVE = 0.05;
  /** A count's floor in rows (core/news.ts MATERIAL.rows, scaled by materialFor in the general form): 50 rows at 100,000
   *  expected, as the square root of the expected rows, kept between 2.5 and 500. */
  const rowsFloor = (expected) => Math.min(500, Math.max(2.5, 50 * Math.sqrt(Math.max(0, expected) / 100000)));
  const ROOM_CHANCE = 0.5;
  const ROOM_WORD = { amount: 'rows', values: 'band', forest: 'whole day', classifier: 'told apart' };

  /** The band a written rule held a share to on a day: the rule as it stood that day (a recorded change's `was` before its day). */
  function bandOn(f, r, d) {
    if (!r.numbers || typeof r.numbers.low !== 'number') return null;
    if (r.from && d < r.from) {
      const rec = DATA.changes.find((c) => c.from === r.from && (c.bands || []).some((b) => b.file === f.id));
      const b = rec && rec.bands.find((x) => x.file === f.id && x.column === r.column && x.value === (r.values || [])[0]);
      return b ? { low: b.was[0], high: b.was[1], says: r.was || r.says } : null;
    }
    return { low: r.numbers.low, high: r.numbers.high, says: r.says };
  }
  /**
   * How much of a band's room a share used, 1 at the limit. With the value's usual share ([low, high], `last28Of`) the
   * room counts from where the value usually stands: 0 inside its usual, 1 at the band's edge on the side the value
   * moved to, never under 0 (a band from 0 to a limit: (share − usual's upper edge) / (limit − usual's upper edge); a
   * band with a floor: the mirror). Where there is no usual, or the usual already stands at or past that edge, the room
   * counts as it did before: 0 at the band's middle (at its closed edge where one edge is 0% or 100%).
   */
  function bandUsed(share, low, high, usual) {
    if (low <= 0 && high >= 1) return 0;
    if (usual) {
      const ul = usual[0], uh = usual[1];
      if (share >= ul && share <= uh) return 0;
      if (share > uh) {
        if (high >= 1) return 0;                             // a floor only: rising is moving away from it
        if (uh < high) return (share - uh) / (high - uh);
      } else {
        if (low <= 0) return 0;                              // a limit only: falling is moving away from it
        if (ul > low) return (ul - share) / (ul - low);
      }
    }
    if (low <= 0) return share / high;
    if (high >= 1) return (1 - share) / (1 - low);
    const mid = (low + high) / 2, half = (high - low) / 2;
    return half > 0 ? Math.abs(share - mid) / half : share === mid ? 0 : 1;
  }

  /**
   * One file's room toward speaking on a day, over the checks that ran on it and have numbers in the record: its rows
   * against the judge's expected count (a twentieth off is where a count speaks in a gated flow), each written band
   * from the value's usual to its limit, the whole-day score from the middle of its own days before to its cut, the told-apart score from
   * chance to 0.7. `used` is the most of them (0 at the middle, 1 where the check would speak), `check` the one that came
   * closest. The per-value "last 28" bands are not a signal and are never used (STATE.md, "State.calm").
   */
  function roomOf(f, d, i) {
    const out = [];
    const rows = f.rows[i];
    const judged = judgedAt(f, i);
    if (judged && typeof rows === 'number') {
      // the judge's unrounded expected count is not in the record on a day it passed: the middle of its rounded range
      const expected = (judged[0] + judged[1]) / 2;
      // a count speaks past a twentieth of what is expected AND past its rows' floor, whichever is the further: in a small
      // file the floor is the line (the control catalogue's 15 against 14 is a row, under its floor of 2.5)
      const line = Math.max(ROOM_RELATIVE * expected, rowsFloor(expected));
      if (expected > 0) out.push({ check: 'amount', used: Math.abs(rows - expected) / line,
        numbers: { rows, expected, range: judged.slice(), off: rows / expected - 1, limit: line / expected, floor: rowsFloor(expected) } });
    }
    let levelIx;                                             // read once, where a band asks for it
    (f.rules || []).filter((r) => r.kind === 'band').forEach((r) => {
      const b = bandOn(f, r, d);
      const value = (r.values || [])[0];
      const series = f.values && f.values[r.column] && f.values[r.column][value];
      if (!b || !series || !rows) return;
      const share = (series[i] || 0) / rows;
      const usual = last28Of(f, series, i, levelIx === undefined ? (levelIx = levelIxOf(f, d)) : levelIx);
      out.push({ check: 'values', used: bandUsed(share, b.low, b.high, usual),
        numbers: { rule: r.id, column: r.column, value, label: valueLabel(f.id, r.column, value), share, low: b.low, high: b.high, usual, says: b.says } });
    });
    const L = (DATA.learned || {})[f.id];
    const mode = (f.checks || {});
    if (L && L.forest && mode.forest && mode.forest !== 'off' && typeof L.forest.score[i] === 'number') {
      const before = [];
      for (let j = Math.max(0, i - 28); j < i; j++) if (typeof L.forest.score[j] === 'number') before.push(L.forest.score[j]);
      if (before.length >= 7) {
        const middle = quantile(before.slice().sort((a, b) => a - b), 0.5);
        const score = L.forest.score[i], cut = L.forest.cut[i];
        out.push({ check: 'forest', used: cut > middle ? Math.max(0, (score - middle) / (cut - middle)) : score > cut ? 1 : 0,
          numbers: { score, cut, middle, days: before.length } });
      }
    }
    if (L && L.classifier && mode.classifier && mode.classifier !== 'off' && typeof L.classifier.auc[i] === 'number') {
      const auc = L.classifier.auc[i];
      out.push({ check: 'classifier', used: Math.max(0, (auc - ROOM_CHANCE) / (APART_AUC - ROOM_CHANCE)), numbers: { auc, floor: L.classifier.floor[i], needs: APART_AUC } });
    }
    out.forEach((x) => { x.used = Math.round(x.used * 1000) / 1000; x.short = CHECK_SHORT[x.check] || x.check; x.word = ROOM_WORD[x.check]; });
    return out.sort((a, b) => b.used - a.used);
  }

  /**
   * One file's room toward speaking on a day, check by check, on ANY day whose files arrived (State.calm has it for
   * each file of a day with no finding): `[{ check, short, word, used, numbers }]`, the closest first, over the checks
   * that have numbers in the record (its rows, each written band, the whole day, told apart; `roomOf` above). `used` is
   * 0 at the middle and 1 where the check would speak, so a check that spoke stands at 1 or beyond (the rows of a file
   * that arrived empty: 20). Null for an id there is none of, and for a day whose files have not arrived.
   */
  State.room = function (id, d) {
    need();
    const f = ix.file[id];
    if (!f || !fileKnown(f) || !Array.isArray(f.rows)) return null;
    d = dayArg(d);
    if (!arrivedOn(d, dayKnown(d))) return null;
    const i = dayIx(d);
    const fa = findingsAbout(f.id, recOf(d));
    const ev = fa.evidence.concat(apartCut(f, i, fa.held, fa.evidence));
    const aside = forestAside(f, i, ev);
    return roomOf(f, d, i).map((x) => Object.assign({}, x, { numbers: clone(x.numbers) }, x.check === 'forest' && aside ? { aside: clone(aside) } : {}));
  };

  /** The commonest time days that went out on their own went out at, from the days arrived by now. */
  function usualOutTime() {
    const times = {};
    DATA.meta.days.forEach((x) => {
      const k = dayKnown(x);
      if (!arrivedOn(x, k) || !ON_ITS_OWN[k.outcome]) return;
      const at = wentOut(x);
      if (at) { const t = fmt.time(at); times[t] = (times[t] || 0) + 1; }
    });
    const best = Object.keys(times).sort((a, b) => times[b] - times[a])[0];
    return best ? { time: best, days: times[best], of: Object.values(times).reduce((a, b) => a + b, 0) } : null;
  }
  const ON_ITS_OWN = { normal: true, unusual: true, unjudged: true };

  /**
   * A day with no finding, said with calm content (round 5 ruling 4): each daily file with its rows, the judge's range,
   * when it was exported and how much of its room toward speaking the day used; the closest call of the day; the checks
   * as counts by kind; what went out; when, against the usual time; the score and its change; and what is coming. Null
   * on a day with a finding (held or unusual, any file or step), and on a day whose files have not arrived.
   */
  State.calm = function (d) {
    need();
    d = dayArg(d);
    const k = dayKnown(d);
    const i = dayIx(d);
    const rec = recOf(d);
    if (!arrivedOn(d, k) || !rec || (rec.held || []).length || (rec.unusual || []).length) return null;
    const files = dailyFiles().filter(fileKnown).map((f) => {
      const room = roomOf(f, d, i);
      const best = room[0] || null;
      return { id: f.id, name: f.name, short: shortOf(f.id), flow: f.flow, flowName: flowName(f.flow), rows: f.rows[i], usual: usualAt(f, i), usualOf: judgedAt(f, i) ? 'judged' : 'last28',
        exported: f.exported || null, arrived: k.arrived ? fmt.time(k.arrived) : null,
        used: best ? best.used : null, check: best ? best.check : null, checks: room,
        why: best ? null : 'No check of this file has numbers in the record for the day: nothing to measure its room by.' };
    });
    const ranked = files.filter((x) => x.used !== null).sort((a, b) => b.used - a.used);
    const top = ranked[0] || null;
    const closest = top ? (() => {
      const c = top.checks[0];
      const words = `${top.short} ${c.word}`;
      return { file: top.id, name: top.name, short: top.short, check: c.check, checkShort: c.short, used: c.used, numbers: clone(c.numbers),
        label: words.split(' ').length <= 3 ? words : top.short };
    })() : null;
    // the checks as counts by kind, as State.tests says each (one rule for what had nothing to judge)
    const counts = { written: { ran: 0, asUsual: 0, notJudged: 0, off: 0 }, learned: { ran: 0, asUsual: 0, notJudged: 0, off: 0 } };
    files.forEach((x) => (State.tests(x.id, d) || []).forEach((t) => {
      const c = counts[t.kind];
      if (t.state === 'off') c.off += 1;
      else if (t.state === 'notJudged') c.notJudged += 1;
      else { c.ran += 1; if (t.state === 'passed') c.asUsual += 1; }
    }));
    const cell = cellOf(d);
    const imp = State.impact(d);
    const product = imp.groups.find((g) => g.product) || null;
    const at = wentOut(d);
    const usualOut = usualOutTime();
    const minutesOf = (t) => { const p = String(t).split(':'); return +p[0] * 60 + +p[1]; };
    const coming = State.coming(d);
    return {
      d, label: k.label, outcome: k.outcome, word: k.word,
      files, closest,
      checks: counts,
      out: { n: cell.outputs.out, of: cell.outputs.of, product: product ? { n: product.of - product.n, of: product.of, label: product.label } : null },
      wentOut: at ? { at, time: fmt.time(at), usual: usualOut, against: usualOut ? minutesOf(fmt.time(at)) - minutesOf(usualOut.time) : null } : null,
      arrived: k.arrived ? { at: k.arrived, time: fmt.time(k.arrived) } : null,
      score: clone(cell.score),
      coming: { changes: coming.changes, events: coming.events, named: coming.named, going: clone(cell.events), today: clone(cell.changes) },
    };
  };

  // =========================================================================================== building a new flow ====
  //
  // The builder is scripted on real files. What a row is, a file's key and its columns are the data model's own facts
  // about the file; row counts, value shares and the applications in scope are each day's recorded numbers; a check is
  // tried by counting those. What no recorded number supports is marked an illustration: a header that arrives under
  // another name (no file of the record has one), a join the data does not count, the folder it would save.

  const BUILD_FILES = ['cmdb_apps', 'access_reviews', 'exceptions'];      // the three files each "new" scenario has to hand
  const BUILD_NAME = 'Access review follow-up';
  const MISMATCH = { file: 'access_reviews', column: 'app_id', arrives: 'AppID' };   // new-mismatch: the key column's name
  const TIGHT = { file: 'access_reviews', column: 'status', value: 'pass' };         // new-mismatch: the band proposed with no room
  const BAND_DAYS = 28, COMMON_SHARE = 0.05, BAND_MARGIN = 0.05;                     // the app's own (src/core/proposals.ts)

  const mismatchHere = (id) => (S.scenario === 'new-mismatch' && id === MISMATCH.file ? MISMATCH : null);
  const fileIdOf = (name) => String(name || '').replace(/\.csv$/i, '').replace(/_\d{4}-\d{2}-\d{2}(\.v\d+)?$/, '').toLowerCase();
  const article = (word) => (/^[aeiou]/i.test(word) && !/^(?:uni|use|eu|one)/i.test(word) ? 'an' : 'a');      // "a unit", "an application"
  const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const bytesOf = (text) => (typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(text).length : unescape(encodeURIComponent(text)).length);

  /** The day a new flow is built on and first run for: the latest day whose files have arrived. */
  const buildDay = () => recordedDays().pop();
  const freshDraft = (mode, name) => ({ mode, name: mode === 'catalogue' ? null : name || BUILD_NAME, day: buildDay(), files: [], joins: [], output: null, ran: null, saved: false, added: null });
  /** The draft, begun where a file is dropped with none open. An act on no draft makes none: it is refused. */
  function draft(begin) {
    if (!S.build && begin) S.build = freshDraft('files');
    return S.build;
  }
  const NO_DRAFT = 'Start a new flow first';
  /** A change to the draft after its first run or its save: both are of the flow as it was, so they are to do again. */
  const touched = (b) => { b.ran = null; b.saved = false; };
  const entryIn = (b, id) => b.files.find((e) => e.id === id) || null;

  /** The sample rows the data carries for a file on a day, or on the nearest day it carries where the rows read the same. */
  function sampleOf(f, d) {
    const exact = DATA.rows[`${f.id}@${d}`];
    if (exact) return { day: d, columns: exact.columns.slice(), rows: clone(exact.rows), total: exact.total, note: null, first: true };
    const other = Object.keys(DATA.rows).map((key) => DATA.rows[key]).filter((r) => r.file === f.id && r.v === 1 && r.d > d).sort((a, b) => (a.d < b.d ? -1 : 1))[0];
    if (!other) return null;
    const at = other.columns.indexOf('updated_at');
    const rows = at < 0 ? [] : other.rows.filter((r) => r[at] && r[at].slice(0, 10) < d);     // unchanged since before the day
    if (!rows.length) return null;
    // rows of another day's copy, those unchanged since: among the file's first rows, not all of them
    return { day: other.d, columns: other.columns.slice(), rows: clone(rows), total: rowsAt(f, dayIx(d)), note: `Rows last changed before ${fmt.day(d)}, so they read the same that day: the data carries them in another day’s copy of the file.`, first: false };
  }

  /** What the app would propose for a file dropped in: what a row is, its key, its columns. */
  function proposalOf(b, e) {
    const f = ix.file[e.id];
    const i = dayIx(b.day);
    const rows = rowsAt(f, i);
    const mm = mismatchHere(f.id);
    const one = f.one.split(':')[0].replace(/^one /, '');
    const keyTitles = (f.key || []).map((kc) => ((f.columns.find((c) => c.name === kc) || {}).title || kc));
    const unsure = [];
    if ((f.key || []).length > 1) unsure.push({ about: 'key', said: `No single column tells one row from another: ${fmt.list(keyTitles)} together do.`, ask: `Is one row ${article(one)} ${one}, told apart by ${fmt.list(keyTitles)} together?` });
    if (!(f.key || []).length) unsure.push({ about: 'key', said: 'No column, alone or with another, is its key.', ask: 'Which columns tell one row from another?' });
    if (mm && !e.readAs) unsure.push({ about: 'column', said: `${mm.arrives} is not a column the data model has. It looks like ${mm.column}.`, ask: `Read ${mm.arrives} as ${mm.column}?` });
    const header = (name) => (mm && name === mm.column ? mm.arrives : name);          // the column as the file names it
    const shown = (name) => (e.readAs ? name : header(name));                         // and as it is read, once that is confirmed
    const columns = f.columns.map((c) => {
      const col = { name: header(c.name), title: c.title, means: c.means, type: c.type, role: c.role };
      if (mm && c.name === mm.column) { col.readAs = e.readAs ? mm.column : null; col.unknown = !e.readAs; }
      if (c.labels) col.labels = clone(c.labels);
      if (c.bad) col.bad = c.bad.slice();
      if (f.values && f.values[c.name] && rows) {
        col.values = Object.keys(f.values[c.name]).map((v) => ({ value: v, label: v === '(blank)' ? 'Blank' : (c.labels && c.labels[v]) || v, n: f.values[c.name][v][i], share: f.values[c.name][v][i] / rows }))
          .filter((v) => v.n > 0).sort((x, y) => y.n - x.n);
      }
      return col;
    });
    const sample = sampleOf(f, b.day);
    if (sample) {
      sample.columns = sample.columns.map(header);
      sample.rows = sample.rows.slice(0, 5);
      // "the first 5" only where they are the file's first rows that day
      sample.said = `A sample: ${sample.first ? 'the first ' : ''}${fmt.n(sample.rows.length)} of ${fmt.plural(sample.total, 'row')}`;
    }
    const out = {
      file: f.id, name: f.name, path: `${f.id}_${b.day}.csv`, day: b.day, dayLabel: fmt.day(b.day), rows, about: f.about,
      row: { one, noun: clone(f.noun), said: `One row is ${article(one)} ${one}`, kind: /^one application/.test(f.one) ? 'application' : (DATA.model.kinds.find((kd) => kd.file === f.id) || {}).id || null },
      key: { columns: (f.key || []).map(shown), titles: keyTitles, said: keyTitles.length ? fmt.list(keyTitles) : 'None found' },
      columns,
      joins: DATA.model.joins.filter((j) => j.from === f.id && j.column).map((j) => ({ column: shown(j.column), to: j.to, toName: nameOf(j.to), toColumn: j.toColumn, rel: j.rel })),
      joinedBy: DATA.model.joins.filter((j) => j.to === f.id && j.column && j.from !== f.id && fileKnown(ix.file[j.from])).map((j) => ({ file: j.from, name: nameOf(j.from), column: j.column, rel: j.rel })),
      sample,
      sampleNote: sample ? null : `The data carries no rows of ${f.name} for ${fmt.day(b.day)}.`,
      mismatch: null,
      certain: unsure.length === 0, unsure, confirmed: !!e.confirmed,
      basis: 'Proposed from what the data model holds for this file: what one row is, its key and its columns.',
    };
    if (mm) {
      // what joins on the column in the data model: every other file with data that joins the CMDB's applications on it
      const others = DATA.model.joins.filter((j) => j.to === 'cmdb_apps' && j.toColumn === mm.column && j.column === mm.column && j.from !== f.id && !ix.file[j.from].awaited);
      out.mismatch = Object.assign({
        column: mm.arrives, readAs: mm.column, confirmed: !!e.readAs,
        reasons: ['The two names differ only in capitals and an underscore.', `Its values look like the data model’s application ids${sample && sample.rows.length ? ` (${sample.rows[0][0]}, ${sample.rows[1] ? sample.rows[1][0] : ''}…)` : ''}.`],
        joinsOn: { column: mm.column, to: 'cmdb_apps', toName: nameOf('cmdb_apps'), rel: (DATA.model.joins.find((j) => j.from === f.id && j.column === mm.column) || {}).rel || null, files: others.map((j) => ({ file: j.from, name: nameOf(j.from), rel: j.rel })) },
        said: `Read ${mm.arrives} as ${mm.column}: then ${f.name} joins the CMDB’s applications on it, as ${fmt.n(others.length)} other files do.`,
      }, illustration('No file of the record arrives with this header: the mismatch is acted out. What joins on app_id is the data model’s own.'));
    }
    return out;
  }

  /** What a flow being built adds to the data model's map: its files, the kinds their rows are, and the model's links among them. */
  function draftMap(b) {
    const ok = b.files.filter((e) => e.confirmed).map((e) => e.id);
    return {
      files: ok.map((id) => { const f = ix.file[id]; return { id, name: f.name, kind: f.kind, rows: rowsAt(f, dayIx(b.day)), key: (f.key || []).slice() }; }),
      links: DATA.model.joins.filter((j) => j.column && j.from !== j.to && ok.indexOf(j.from) >= 0 && ok.indexOf(j.to) >= 0).map((j) => ({ from: j.from, fromName: nameOf(j.from), column: j.column, to: j.to, toName: nameOf(j.to), toColumn: j.toColumn, rel: j.rel })),
      joins: b.joins.map((j) => ({ left: j.left, right: j.right, on: j.on })),
      output: b.output ? { name: b.output.name } : null,
    };
  }

  /** The 28 days up to a day (as the app proposes a band from): each day's share of a value. */
  function sharesBefore(f, column, value, i) {
    const out = [];
    for (let j = Math.max(0, i - BAND_DAYS + 1); j <= i; j++) { const r = rowsAt(f, j); if (r) out.push(f.values[column][value][j] / r); }
    return out.sort((a, b) => a - b);
  }

  /** The checks the app would propose for a file, each as stored in the draft: on, its mode, and a band's bounds. */
  function proposeFor(f, day) {
    const i = dayIx(day);
    const out = [];
    const rule = (kind) => (f.rules || []).find((r) => r.kind === kind);
    out.push({ id: 'amount', check: 'amount', on: true, mode: f.checks.amount || 'hold', says: 'Rows within a twentieth of a usual day' });
    if ((f.key || []).length) out.push({ id: 'key', check: 'reconcile', on: true, mode: f.checks.reconcile || 'hold', says: (rule('key') || {}).says || 'No key blank or repeated' });
    if (f.scope) out.push({ id: 'scope', check: 'scope', on: true, mode: f.checks.scope || 'hold', says: (rule('covers') || {}).says || 'A row for every item in scope, and no other' });
    if (f.values) out.push({ id: 'values', check: 'values', on: true, mode: f.checks.values || 'hold', says: 'A value never seen in this file before is flagged as wrong' });
    Object.keys(f.values || {}).forEach((column) => {
      const col = f.columns.find((c) => c.name === column) || {};
      Object.keys(f.values[column]).forEach((value) => {
        const shares = sharesBefore(f, column, value, i);
        if (shares.length < 14 || quantile(shares, 0.5) < COMMON_SHARE) return;
        const usual = [quantile(shares, 0.05), quantile(shares, 0.95)];
        const tight = S.scenario === 'new-mismatch' && f.id === TIGHT.file && column === TIGHT.column && value === TIGHT.value;
        const roomy = [Math.max(0, Math.floor((usual[0] - BAND_MARGIN) * 100 + 1e-9) / 100), Math.min(1, Math.ceil((usual[1] + BAND_MARGIN) * 100 - 1e-9) / 100)];
        if (roomy[0] === 0 && roomy[1] === 1) return;
        const share = tight ? usual : roomy;
        out.push({ id: `band:${column}=${value}`, check: 'values', on: true, mode: f.checks.values || 'hold', column, value, label: (col.labels && col.labels[value]) || value, title: col.title || column,
          low: share[0], high: share[1], usual, roomy, noRoom: tight });
      });
    });
    if (rule('due')) out.push({ id: 'due', check: 'due', on: true, mode: f.checks.due || 'hold', says: rule('due').says });
    const learned = Object.keys(f.checks).filter((cid) => DATA.checks[cid] && DATA.checks[cid].learned);
    if (learned.length) out.push({ id: 'learned', check: 'learned', on: true, mode: 'warn', says: `${fmt.n(learned.length)} learned checks: ${fmt.list(learned.map((cid) => DATA.checks[cid].plain))}`, checks: learned });
    return out;
  }

  /** Try one proposed check on the days recorded: which of them it would have paused, counted from each day's own numbers. */
  function tryCheck(f, c, days) {
    const N = days.length;
    // a check that holds would have paused the days it catches; one that only warns would have marked them to look at
    const warns = c.mode === 'warn';
    const done = (list, how, more) => Object.assign({ n: list.length, of: N, days: list, labels: list.map(fmt.day), paused: warns ? 0 : list.length, marked: warns ? list.length : 0,
      said: warns ? `would have marked ${fmt.n(list.length)} of ${fmt.plural(N, 'day')} to look at` : `would have paused ${fmt.n(list.length)} of ${fmt.plural(N, 'day')}`, how, series: null }, more || {});
    const counted = 'Counted from each day’s recorded rows';
    const said = (d, re) => { const rec = ix.day[d]; return (rec.held || []).concat(rec.unusual || []).some((x) => ((x.kind === 'file' && x.of === f.id) || x.on === f.id) && evidenceOf(x).some((ev) => re.test(ev.check))); };
    if (!c.on) return done([], counted, { said: 'switched off' });
    if (c.id === 'amount') {
      return done(days.filter((d) => { const i = dayIx(d), lo = f.usual.low[i], hi = f.usual.high[i]; if (lo === null || lo === undefined) return false; const mid = (lo + hi) / 2, r = rowsAt(f, i); return r < Math.round(mid * 0.95) || r > Math.round(mid * 1.05); }), counted);
    }
    if (c.id === 'scope') return done(days.filter((d) => { const i = dayIx(d); return ((f.scope.missing || {})[i] || 0) + ((f.scope.out || {})[i] || 0) > 0; }), 'Counted from each day’s list of what is in scope');
    if (c.id === 'values') {
      return done(days.filter((d) => {
        const i = dayIx(d);
        if (i === 0) return false;
        return Object.keys(f.values).some((column) => Object.keys(f.values[column]).some((v) => { const s = f.values[column][v]; return v !== '(blank)' && s[i] > 0 && s.slice(0, i).every((x) => !x); }));
      }), counted);
    }
    if (c.id === 'key') return done(days.filter((d) => said(d, /^reconcile$/)), 'From what the record’s own check said each day');
    if (c.id === 'learned') {
      const marked = days.filter((d) => (f.days || '').charAt(dayIx(d)) === 'u');
      return done([], 'From what the record’s own checks said each day', { marked: marked.length, markedDays: marked, said: `would have paused 0 of ${fmt.plural(N, 'day')}, and marked ${fmt.n(marked.length)} to look at` });
    }
    if (c.id === 'due') return Object.assign({ n: null, of: N, days: [], labels: [], paused: null, marked: null, said: 'not tried here', series: null }, illustration('Each day’s due-date counts are not in the data'));
    // a band: the days outside it, and every day's share to draw them against it
    const out = outside(f, c.column, c.value, c.low, c.high, days);
    const series = days.map((d) => { const i = dayIx(d), of = rowsAt(f, i), n = f.values[c.column][c.value][i]; return { d, label: fmt.day(d), n, of, share: of ? n / of : null, out: out.indexOf(d) >= 0 }; });
    return done(out, counted, { low: c.low, high: c.high, series });
  }

  function checkOut(f, c, days) {
    const def = DATA.checks[c.check] || {};
    const out = { id: c.id, check: c.check, plain: c.id === 'learned' ? 'learned checks' : def.plain || c.check, on: c.on, mode: c.mode, kind: c.id === 'learned' ? 'learned' : 'written',
      group: c.id === 'learned' ? 'learned' : c.column || c.id === 'values' ? 'values' : c.id === 'due' ? 'dates' : 'rows',
      tight: false, tightSaid: null, loosen: null };
    if (c.column) {
      const digits = c.noRoom && (c.low * 100) % 1 !== 0 ? 1 : undefined;
      const lo = fmt.pct(c.usual[0], 1), hi = fmt.pct(c.usual[1], 1);
      Object.assign(out, { column: c.column, title: c.title, value: c.value, label: c.label, low: c.low, high: c.high, usual: c.usual.slice(),
        says: `${c.label} between ${fmt.pct(c.low, digits)} and ${fmt.pct(c.high, digits)} of ${f.noun.many}`, usualSaid: lo === hi ? `usually ${lo}` : `usually ${lo} to ${hi}` });
    } else out.says = c.says;
    out.tried = tryCheck(f, c, days);
    if (c.column && c.on && c.mode !== 'warn' && out.tried.n > 0 && (c.low > c.roomy[0] || c.high < c.roomy[1])) {
      const roomy = Object.assign({}, c, { low: c.roomy[0], high: c.roomy[1] });
      out.tight = true;
      out.tightSaid = `Too tight: it ${out.tried.said}. This is its usual range with no room either side.`;
      out.loosen = { low: c.roomy[0], high: c.roomy[1], says: `${c.label} between ${fmt.pct(c.roomy[0])} and ${fmt.pct(c.roomy[1])} of ${f.noun.many}`, tried: tryCheck(f, roomy, days), said: 'Five points of room either side, as the app proposes a band' };
    }
    // the one band proposed with no room, so that the trial has something to catch: the premise is acted out, the days are real
    if (c.noRoom) Object.assign(out, illustration('The app proposes a band with five points of room either side. This one is proposed with none, so that the trial has something to catch: the days it catches are counted from the record.'));
    return out;
  }

  function checksOut(b, e) {
    const f = ix.file[e.id];
    const days = recordedDays();
    const checks = e.checks.map((c) => checkOut(f, c, days));
    const paused = checks.filter((c) => c.on && c.tried.paused > 0);
    return { ok: true, file: f.id, name: f.name, of: days.length, from: days[0], to: days[days.length - 1], checks,
      said: paused.length ? `${fmt.plural(paused.length, 'check')} would have paused a day in the ${fmt.n(days.length)} recorded` : `No check would have paused any of the ${fmt.plural(days.length, 'day')} recorded`,
      how: 'Each check is tried by counting the days recorded, Thu Feb 1 to today. The app runs each day again; that is not in the data.' };
  }

  /**
   * Every check proposed so far, across the files, in one line: "38 checks: would have paused 0 of 55 days". `days`
   * are the days any of them would have paused; `untried` the checks the data cannot try. Null until a file's checks
   * have been asked for.
   */
  function checksSummary(b) {
    const days = recordedDays();
    const files = b.files.filter((e) => e.confirmed && e.checks);
    if (!files.length) return null;
    const paused = {}, untried = [];
    let n = 0, tried = 0;
    const per = files.map((e) => {
      const f = ix.file[e.id];
      const mine = {};
      let on = 0;
      e.checks.forEach((c) => {
        if (!c.on) return;
        on += 1;
        const t = tryCheck(f, c, days);
        if (t.n === null) { untried.push({ file: f.id, name: f.name, check: c.id, why: t.why }); return; }
        tried += 1;
        if (c.mode !== 'warn') t.days.forEach((d) => { paused[d] = true; mine[d] = true; });
      });
      n += on;
      return { file: f.id, name: f.name, checks: on, days: Object.keys(mine).sort() };
    });
    const list = Object.keys(paused).sort();
    return { n, tried, of: days.length, days: list, labels: list.map((d) => fmt.day(d)), files: per, untried,
      said: `${fmt.plural(tried, 'check')}: would have paused ${fmt.n(list.length)} of ${fmt.plural(days.length, 'day')}` };
  }

  /** Whether a check passes on the flow's first day. */
  const passesOn = (f, c, day) => !c.on || c.id === 'due' || tryCheck(f, c, [day]).n === 0;

  function joinFacts(b, j) {
    const L = ix.file[j.left], R = ix.file[j.right];
    const i = dayIx(b.day);
    const out = { left: { file: L.id, name: L.name, rows: rowsAt(L, i) }, right: { file: R.id, name: R.name, rows: rowsAt(R, i) }, on: j.on, day: b.day, dayLabel: fmt.day(b.day) };
    const list = L.id === 'cmdb_apps' ? L : R.id === 'cmdb_apps' ? R : null;      // the list of applications
    const feed = list === L ? R : L;                                              // the file held to it
    if (list && feed.scope && j.on === 'app_id' && !((feed.scope.out || {})[i])) {
      const matched = rowsAt(feed, i) - ((feed.scope.out || {})[i] || 0);
      const without = rowsAt(list, i) - matched;
      Object.assign(out, { matched, unmatched: { [feed.id]: rowsAt(feed, i) - matched, [list.id]: without },
        said: `${matched === rowsAt(feed, i) ? 'All ' : ''}${fmt.n(matched)} ${feed.name} rows match an application. ${fmt.n(without)} of the CMDB’s ${fmt.n(rowsAt(list, i))} applications have no ${feed.name} row.`,
        how: 'Counted from the day’s list of the applications the file is held to: every row is one of them, and each has one row.' });
    } else {
      Object.assign(out, { matched: null, unmatched: null, said: `How many rows of ${L.name} match ${R.name} is not counted here.` },
        illustration('The data counts each evidence file against the CMDB’s applications only: this join’s match is not in it'));
    }
    // five rows of the result, from the first rows the data carries of each file
    const sl = sampleOf(L, b.day), sr = sampleOf(R, b.day);
    const kl = sl ? sl.columns.indexOf(j.on) : -1, kr = sr ? sr.columns.indexOf(j.on) : -1;
    if (kl >= 0 && kr >= 0) {
      const rows = [];
      sl.rows.forEach((lr) => { const rr = sr.rows.find((x) => x[kr] === lr[kl]); if (rr && rows.length < 5) rows.push(lr.concat(rr.filter((_, c) => c !== kr))); });
      if (rows.length) out.sample = { columns: sl.columns.concat(sr.columns.filter((_, c) => c !== kr)), rows, of: out.matched, note: `A sample: the first rows the two files share. ${[sl.note, sr.note].filter(Boolean).join(' ')}`.trim() };
    }
    if (!out.sample) out.sample = null;
    return out;
  }

  function outputFacts(b) {
    const o = b.output;
    if (!o) return null;
    const j = b.joins[b.joins.length - 1] || null;
    const facts = j ? joinFacts(b, j) : null;
    const files = j ? [ix.file[j.left], ix.file[j.right]] : b.files.filter((e) => e.confirmed).slice(0, 1).map((e) => ix.file[e.id]);
    const i = dayIx(b.day);
    let rows = facts ? facts.matched : files[0] ? rowsAt(files[0], i) : null;
    const out = { name: o.name, about: o.about || null, from: j ? { left: j.left, right: j.right, on: j.on } : files[0] ? { file: files[0].id } : null, where: o.where || null };
    if (o.where && rows !== null) {
      const f = files.find((x) => x.values && x.values[o.where.column] && x.values[o.where.column][o.where.value]);
      if (f && (!facts || facts.matched === rowsAt(f, i))) rows = f.values[o.where.column][o.where.value][i];
      else { rows = null; Object.assign(out, illustration('The data has no count for these rows')); }
    } else if (rows === null) Object.assign(out, illustration('The join’s match is not in the data, so neither are the rows it gives'));
    out.rows = rows;
    const all = [];
    files.forEach((f) => f.columns.forEach((c) => { if (!all.some((x) => x.name === c.name)) all.push({ name: c.name, type: c.type, means: c.means, key: j ? c.name === j.on : (f.key || []).indexOf(c.name) >= 0, required: (f.key || []).indexOf(c.name) >= 0, file: f.id }); }));
    const wanted = o.columns && o.columns.length ? o.columns : null;
    const columns = wanted ? wanted.map((n) => all.find((c) => c.name === n)).filter(Boolean) : all;
    out.columns = columns.map((c) => c.name);
    out.contract = { id: `${slug(b.name)}/${o.name}`, version: '1.0.0', status: 'draft', purpose: o.purpose || '', sla: { frequency: 'daily' }, columns: columns.map((c) => ({ name: c.name, type: c.type, means: c.means, key: !!c.key, required: !!c.required })) };
    out.said = `${o.name}: ${rows === null ? 'rows not counted' : fmt.plural(rows, 'row')} on ${fmt.day(b.day)}, ${fmt.plural(columns.length, 'column')}, under a contract.`;
    return out;
  }

  /** The text of the folder a new flow would be saved as: flow.json and its notebooks. */
  function folderOf(b) {
    const files = b.files.filter((e) => e.confirmed);
    const o = outputFacts(b);
    const j = b.joins[b.joins.length - 1] || null;
    const id = slug(b.name).replace(/-/g, '_');
    const flow = {
      smaltfl: 5, id, name: b.name,
      description: `${b.name}: built in the app from ${fmt.list(files.map((e) => ix.file[e.id].name))}.`,
      parameters: [{ name: 'day', type: 'text', default: null }],
      calendar: { base: 'us', zone: 'UTC' },
      flows: [],
      sources: files.map((e) => { const f = ix.file[e.id]; const src = { id: f.id, table: `${f.id}_file`, description: f.about }; if (e.readAs) src.columns = { [MISMATCH.arrives]: MISMATCH.column }; return src; }),
      notebooks: ['bronze.nb.ts', `${id}.nb.ts`],
      ontology: { rows: files.map((e) => { const f = ix.file[e.id]; return { dataset: f.id, one: f.one.split(':')[0], key: f.key }; }) },
      contracts: o ? [o.contract] : [],
    };
    const bronze = ['// The files as they arrive, each judged before anything reads it.', "import { cell, param } from 'smaltnb';", "import { check, gate, publish, source } from 'smaltfl/notebook';", '', "cell('params');", "export const params = param({ day: param.text('') });", ''];
    files.forEach((e) => {
      const f = ix.file[e.id];
      const key = (f.key || []).join(', ');
      const bands = (e.checks || []).filter((c) => c.column && c.on).map((c) => `{ column: '${c.column}', value: '${c.value}', share: [${c.low}, ${c.high}] }`);
      bronze.push(`cell('${f.id}');`, `export const ${f.id} = source('${f.id}');`, '');
      bronze.push(`cell('${f.id}_gate');`, `export const ${f.id}_gate = gate(${f.id}, { layer: 'bronze'${key ? `, reconcile: { key: '${key}' }` : ''}${bands.length ? `, expect: [${bands.join(', ')}]` : ''} });`, '');
      bronze.push(`cell('${f.id}_checked');`, `export const ${f.id}_checked = check(${f.id}, {${(f.key || []).map((kc) => ` has_${kc}: '${kc} IS NOT NULL'`).join(',')} });`, '');
    });
    bronze.push("cell('published');");
    files.forEach((e) => bronze.push(`publish(${e.id}_checked, { description: '${ix.file[e.id].name}, the rows that can be read' });`));
    const product = [`// ${b.name}: what the flow publishes.`, "import { cell, sql } from 'smaltnb';", "import { publish } from 'smaltfl/notebook';",
      `import { ${files.map((e) => `${e.id}_checked`).join(', ')} } from './bronze.nb.js';`, ''];
    if (o) {
      product.push(`cell('${o.name}', { lang: 'sql' });`, `export const ${o.name} = sql\``);
      product.push(`  SELECT ${o.columns.join(', ')}`);
      if (j) product.push(`  FROM \${${j.left}_checked} JOIN \${${j.right}_checked} USING (${j.on})`); else if (files[0]) product.push(`  FROM \${${files[0].id}_checked}`);
      if (o.where) product.push(`  WHERE ${o.where.column} = '${o.where.value}'`);
      product[product.length - 1] += '`;';
      product.push('', "cell('published');", `publish(${o.name}, { description: '${(o.about || o.name).replace(/'/g, '’')}' });`);
    }
    return [
      { name: 'flow.json', what: 'The flow: its files, what one row of each is, and the output’s contract', text: `${JSON.stringify(flow, null, 2)}\n` },
      { name: 'bronze.nb.ts', what: 'A notebook: each file, its checks, and the rows that can be read', text: `${bronze.join('\n')}\n` },
      { name: `${id}.nb.ts`, what: 'A notebook: the join and the output', text: `${product.join('\n')}\n` },
    ];
  }

  /**
   * The flow being built, as a level of the pipeline: each file read, its checked rows, and what the flow publishes,
   * in the shape State.canvas() gives a level, so one drawing serves both. Before the first run nothing has a state
   * ("Not run yet"); after it a file a check holds is the cause, and what it keeps back waits: as on the estate's own
   * canvas, that is what is built from the file (its checked rows, and the output where it reads them), each reached by
   * the hold's path. The checked rows of the other files are fine.
   */
  function draftCanvas(b) {
    const ran = b.ran || null;
    const j = b.joins[b.joins.length - 1] || null;
    const o = b.output ? outputFacts(b) : null;
    const WORD = { draft: 'Not run yet', confirm: 'To confirm', fine: '', unusual: 'Unusual', held: 'Held the day', waiting: 'Waits', published: 'Published' };
    const TONES = { draft: 'muted', confirm: 'muted', fine: '', unusual: 'warn', held: 'bad', waiting: 'bad', published: '' };
    const nodes = [], edges = [];
    const node = (id, kind, name, state, more) => nodes.push(Object.assign({ id, kind, name, title: name, state, word: WORD[state], tone: TONES[state], role: null }, more || {}));
    const heldFiles = ran ? uniq(ran.held.map((h) => h.file)) : [];
    const paused = !!ran && !ran.published;
    const reads = j ? [j.left, j.right] : o && o.from && o.from.file ? [o.from.file] : [];      // what the output is built from
    b.files.forEach((e) => {
      const f = ix.file[e.id];
      const mine = ran ? ran.files.find((x) => x.file === e.id) : null;
      const state = !e.confirmed ? 'confirm' : !mine ? 'draft' : mine.held.length ? 'held' : mine.warned.length ? 'unusual' : 'fine';
      node(e.id, 'file', f.name, state, { rows: rowsAt(f, dayIx(b.day)), layer: 'bronze' });
      if (!e.confirmed) return;
      node(`${e.id}_checked`, 'step', `${f.name} checked`, !mine ? 'draft' : paused && heldFiles.indexOf(e.id) >= 0 ? 'waiting' : 'fine', { does: 'expectations', on: e.id });
      edges.push([e.id, `${e.id}_checked`]);
    });
    if (o) {
      node(o.name, 'output', o.name, !ran ? 'draft' : ran.published ? 'published' : 'waiting', { rows: ran && ran.published ? ran.output.rows : null, layer: 'gold' });
      reads.forEach((id) => { if (nodes.some((n) => n.id === `${id}_checked`)) edges.push([`${id}_checked`, o.name]); });
    }
    let hold = null;
    if (paused && heldFiles.length) {
      const cause = heldFiles.find((id) => reads.indexOf(id) >= 0) || heldFiles[0];       // the file the output is built from, where one is held
      const why = ran.held.find((h) => h.file === cause);
      const path = edges.filter((e) => e[0] === cause).concat(edges.filter((e) => e[0] === `${cause}_checked`));     // from the cause outward
      const reached = uniq([cause].concat(path.map((e) => e[1])));
      const waiting = nodes.filter((n) => n.state === 'waiting').map((n) => n.id);
      const waits = waiting.filter((id) => reached.indexOf(id) >= 0);
      hold = { open: true, cause, causeIsFlow: false, file: cause, name: ix.file[cause].name, said: `${why.name} is held by its check (${why.says})`, path, nodes: reached, waits, elsewhere: waiting.length - waits.length, total: waiting.length };
      nodes.forEach((n) => { n.role = n.id === cause ? 'cause' : waits.indexOf(n.id) >= 0 ? 'waits' : null; });
    }
    const files = nodes.filter((n) => n.kind === 'file').map((n) => n.id);
    return Object.assign({ level: 'draft', name: b.name, date: b.day, label: fmt.day(b.day), nodes, edges,
      groups: [{ id: '_files', name: 'Files', nodes: files }, { id: 'checked', name: 'Checked', nodes: nodes.filter((n) => n.kind === 'step').map((n) => n.id) }].concat(o ? [{ id: 'published', name: 'Published', nodes: [o.name] }] : []),
      hold, focus: hold ? hold.cause : null },
      illustration('The flow being built, drawn from what has been confirmed: the prototype runs no engine'));
  }

  function buildState() {
    const b = S.build;
    if (!b) return null;
    const day = b.day;
    const offered = BUILD_FILES.map((id) => ({ name: `${id}_${day}.csv`, file: id, title: ix.file[id].name, read: !!entryIn(b, id) }));
    const files = b.files.map((e) => proposalOf(b, e));
    const allConfirmed = b.files.length > 0 && b.files.every((e) => e.confirmed);
    const checked = allConfirmed && b.files.every((e) => e.checks);
    const out = !!b.ran && b.ran.published;                   // the first day ran and went out: a run a check holds is to do again
    const added = b.added && S.flows.some((f) => f.id === b.added) ? catalogued(b.added) : null;
    const step = b.mode === 'catalogue' ? (added ? 'done' : 'catalogue')
      : !allConfirmed ? 'files' : !checked ? 'checks' : !b.output && !b.joins.length && b.files.length > 1 ? 'join' : !b.output ? 'output' : !out ? 'run' : !b.saved ? 'save' : 'done';
    const NEXT = {
      catalogue: 'Pick a flow made already', files: b.files.length ? 'Confirm what each file is' : 'Drop the files',
      checks: 'Look at the checks proposed for each file', join: 'Join two files', output: 'Name what the flow publishes',
      run: b.ran ? 'The first day is paused: change the check that holds it, then run it again' : 'Run the first day', save: 'Save to a folder', done: b.mode === 'catalogue' ? 'Added' : 'Saved',
    };
    return { mode: b.mode, name: b.name, day, dayLabel: fmt.day(day), offered, files, map: draftMap(b), checks: b.mode === 'catalogue' ? null : checksSummary(b),
      joins: b.joins.map((j) => joinFacts(b, j)), output: outputFacts(b),
      ran: b.ran ? clone(b.ran) : null, held: !!b.ran && !b.ran.published, saved: b.saved, step, next: NEXT[step],
      added: added ? { id: added.id, name: added.name, subject: { kind: 'flow', id: added.id, date: shownDay() } } : null,
      canvas: b.mode === 'catalogue' ? null : draftCanvas(b) };
  }

  State.build = {
    /** Begin a new flow: 'files' (from files dropped in) or 'catalogue' (a flow made already). Returns the draft. */
    start(mode, opts) {
      need();
      if (mode === 'folder') return Object.assign(refuse('Opening a folder is not acted out in this prototype'), { illustration: true });
      S.build = freshDraft(mode === 'catalogue' ? 'catalogue' : 'files', opts && opts.name);
      emit({ type: 'build', step: 'start' });
      const out = Object.assign({ ok: true }, buildState());
      if (S.build.mode === 'catalogue') out.catalogue = State.catalogue();
      return out;
    },
    /** The draft so far: { mode, name, day, offered, files, map, joins, output, ran, held, saved, step, next, added, canvas }; null before start. */
    get() { need(); return buildState(); },
    /** Read a file dropped in ('access_reviews_2024-03-26.csv', or its id): the proposal of what a row is, its key and its columns. */
    readFile(name) {
      need();
      const id = fileIdOf(name);
      const f = ix.file[id];
      if (!f || !Array.isArray(f.rows)) return refuse(`${name ? `${name} is` : 'That is'} not a file this prototype can read: it reads the estate’s daily files`);
      const b = draft(true);                                  // a file dropped with no draft open begins one
      if (b.mode === 'catalogue') return refuse('This draft is a flow from the catalogue: start a new flow from files to read one');
      if (!entryIn(b, id)) { b.files.push({ id, confirmed: false, readAs: null, checks: null }); touched(b); }
      emit({ type: 'build', step: 'readFile', file: id });
      return Object.assign({ ok: true }, proposalOf(b, entryIn(b, id)));
    },
    /** Confirm a file's proposal: State.build.confirm({ file }) as proposed, with { readAs: true } to read a column under the model's name. */
    confirm(o) {
      need();
      o = o || {};
      const b = draft();
      if (!b) return refuse(NO_DRAFT);
      const e = entryIn(b, fileIdOf(o.file));
      if (!e) return refuse('Read the file first');
      const mm = mismatchHere(e.id);
      if (mm && !e.readAs) {
        if (!o.readAs) return refuse(`${mm.arrives} is not a column the data model has: say how to read it first`);
        e.readAs = mm.column;
      }
      e.confirmed = true;
      emit({ type: 'build', step: 'confirm', file: e.id });
      return Object.assign({ ok: true }, proposalOf(b, e), { map: draftMap(b) });
    },
    /** The checks proposed for a confirmed file, each tried on the days recorded: { checks: [{ id, plain, says, on, mode, tried: { n, of, days, said, series }, tight, loosen }] }. */
    proposeChecks(file) {
      need();
      const b = draft();
      if (!b) return refuse(NO_DRAFT);
      const e = entryIn(b, fileIdOf(file));
      if (!e) return refuse('Read the file first');
      if (!e.confirmed) return refuse('Confirm what one row is first');
      if (!e.checks) e.checks = proposeFor(ix.file[e.id], b.day);
      emit({ type: 'build', step: 'proposeChecks', file: e.id });
      return checksOut(b, e);
    },
    /** Change a proposed check: { file, check, on }, { mode: 'hold' | 'warn' }, or a band's { low, high }. Returns it, tried again. */
    setCheck(o) {
      need();
      o = o || {};
      const b = draft();
      if (!b) return refuse(NO_DRAFT);
      const e = entryIn(b, fileIdOf(o.file));
      if (!e || !e.checks) return refuse('Ask for the file’s proposed checks first');
      const c = e.checks.find((x) => x.id === o.check);
      if (!c) return refuse('The file has no such check');
      if (o.mode !== undefined && o.mode !== 'hold' && o.mode !== 'warn') return refuse('A check holds the day or warns: say hold or warn');
      if ((o.low !== undefined || o.high !== undefined) && !c.column) return refuse('Only a band has bounds to move');
      if (c.column) {
        const low = o.low === undefined ? c.low : o.low, high = o.high === undefined ? c.high : o.high;
        if (!(low >= 0 && high <= 1 && low <= high)) return refuse('Give the bounds as shares between 0 and 1');
        c.low = low; c.high = high;
      }
      if (o.on !== undefined) c.on = !!o.on;
      if (o.mode) c.mode = o.mode;
      touched(b);
      emit({ type: 'build', step: 'setCheck', file: e.id, check: c.id });
      const f = ix.file[e.id];
      return Object.assign({ ok: true, file: e.id }, checkOut(f, c, recordedDays()), { firstDay: { day: b.day, passes: passesOn(f, c, b.day) } });
    },
    /** Join two confirmed files: { left, right, on }. Returns matched, unmatched and five sample rows, where the data can
     * count them. The flow has one join: another takes its place. */
    join(o) {
      need();
      o = o || {};
      const b = draft();
      if (!b) return refuse(NO_DRAFT);
      const l = entryIn(b, fileIdOf(o.left)), r = entryIn(b, fileIdOf(o.right));
      if (!l || !r || !l.confirmed || !r.confirmed) return refuse('Confirm both files first');
      if (l.id === r.id) return refuse('A join takes two files: name another to join it with');
      const has = (e) => ix.file[e.id].columns.some((c) => c.name === o.on);
      if (!has(l) || !has(r)) return refuse(`Both files need the column ${o.on || 'to join on'}`);
      const j = { left: l.id, right: r.id, on: o.on };
      b.joins = [j];
      touched(b);
      emit({ type: 'build', step: 'join' });
      return Object.assign({ ok: true }, joinFacts(b, j));
    },
    /** What the flow publishes: { name, about, where: { column, value }, columns, contract: { purpose } }. Returns it with its first day's rows and its contract. */
    output(o) {
      need();
      o = o || {};
      const b = draft();
      if (!b) return refuse(NO_DRAFT);
      if (!b.files.some((e) => e.confirmed)) return refuse('Confirm a file first');
      const name = String(o.name || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
      if (!name) return refuse('Give the output a name');
      // what it may name: the columns of the files it is built from, and a coded column's own values
      const j = b.joins[b.joins.length - 1] || null;
      const from = j ? [ix.file[j.left], ix.file[j.right]] : b.files.filter((e) => e.confirmed).slice(0, 1).map((e) => ix.file[e.id]);
      const names = fmt.list(from.map((f) => f.name));
      const columnOf = (n) => from.find((f) => f.columns.some((c) => c.name === n)) || null;
      if (o.where) {
        const f = columnOf(o.where.column);
        if (!f) return refuse(`${names} ${from.length === 1 ? 'has' : 'have'} no column ${o.where.column}`);
        const coded = f.values && f.values[o.where.column];
        if (coded && !coded[o.where.value]) return refuse(`${o.where.column} has no value ${o.where.value}: it has ${fmt.list(Object.keys(coded).filter((v) => v !== '(blank)'))}`);
      }
      const unknown = (o.columns || []).filter((n) => !columnOf(n));
      if (unknown.length) return refuse(`${names} ${from.length === 1 ? 'has' : 'have'} no column ${fmt.list(unknown)}`);
      b.output = { name, about: o.about || null, where: o.where || null, columns: o.columns || null, purpose: (o.contract && o.contract.purpose) || '' };
      touched(b);
      emit({ type: 'build', step: 'output' });
      return Object.assign({ ok: true }, outputFacts(b));
    },
    /** Run the flow's first day (today): each file read, each check judged, the output built; published unless a check holds. */
    runFirstDay() {
      need();
      const b = draft();
      if (!b) return refuse(NO_DRAFT);
      const files = b.files.filter((e) => e.confirmed);
      if (!files.length || files.length < b.files.length) return refuse('Confirm every file first');
      if (!b.output) return refuse('Name what the flow publishes first');
      const i = dayIx(b.day);
      const held = [], warned = [];
      const steps = files.map((e) => {
        const f = ix.file[e.id];
        if (!e.checks) e.checks = proposeFor(f, b.day);
        const failed = e.checks.filter((c) => c.on && !passesOn(f, c, b.day));
        failed.forEach((c) => (c.mode === 'hold' ? held : warned).push({ file: f.id, name: f.name, check: c.id, says: checkOut(f, c, [b.day]).says }));
        return { file: f.id, name: f.name, rows: rowsAt(f, i), checks: e.checks.filter((c) => c.on).length, passed: e.checks.filter((c) => c.on).length - failed.length, warned: failed.filter((c) => c.mode !== 'hold').map((c) => c.id), held: failed.filter((c) => c.mode === 'hold').map((c) => c.id) };
      });
      const out = outputFacts(b);
      const published = held.length === 0;
      const rowsSaid = out.rows === null ? '' : ` ${fmt.plural(out.rows, 'row')} in ${out.name}.`;
      b.ran = { ok: true, day: b.day, dayLabel: fmt.day(b.day), files: steps, joins: b.joins.map((j) => { const jf = joinFacts(b, j); return { left: j.left, right: j.right, on: j.on, matched: jf.matched }; }),
        output: { name: out.name, rows: published ? out.rows : null }, published, unusual: published && warned.length > 0, held, warned,
        said: !published ? `Paused: ${held[0].name} is held by its check (${held[0].says}). Nothing is published.`
          : warned.length ? `Published, with something to look at: ${warned[0].name} (${warned[0].says}).${rowsSaid}`
            : `Published: every check passed.${rowsSaid}`,
        how: 'The first day is counted from the day’s recorded files: the prototype runs no engine.' };
      if (out.illustration) Object.assign(b.ran.output, illustration(out.why));
      emit({ type: 'build', step: 'run', published });
      return clone(b.ran);
    },
    /** What would be written to the folder: flow.json and the notebooks, each with its size and its text. */
    save() {
      need();
      const b = draft();
      if (!b) return refuse(NO_DRAFT);
      if (!b.output) return refuse('Name what the flow publishes first');
      const files = folderOf(b).map((f) => ({ name: f.name, what: f.what, bytes: bytesOf(f.text), size: fmt.bytes(bytesOf(f.text)), text: f.text }));
      const total = sum(files.map((f) => f.bytes));
      const again = b.saved;                                  // saved already, and nothing changed since: the record has it
      b.saved = true;
      const entry = again ? clone(S.log.filter((e) => e.kind === 'flow' && e.saved === b.name).pop() || null)
        : log('flow', `${person(S.who).name} saved the new flow ${b.name}.`, { day: todayD(), dayLabel: fmt.day(todayD()), why: null, saved: b.name });
      emit({ type: 'build', step: 'save' });
      return Object.assign({ ok: true, folder: `${slug(b.name)}/`, files, total, totalSize: fmt.bytes(total), said: `${fmt.plural(files.length, 'file')}, ${fmt.bytes(total)}, in ${slug(b.name)}/`, entry },
        illustration('Nothing is written: these are the files the flow would be saved as, each sized from its own text. The app’s folder may differ.'));
    },
    /** Drop the draft. */
    cancel() { need(); S.build = null; emit({ type: 'build', step: 'cancel' }); return { ok: true }; },
  };

  return State;
});
