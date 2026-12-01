// rule.js: the sheet where a band is changed, tried on the days recorded before it is written down.
//
// What it holds
//   App.sheet('rule')    a file's band (a value's share kept under a limit): a new limit, tried as it moves on the
//                        last 14, 28 or all recorded days; the day it takes effect; the kind of change; why.
//                        State.tryRule draws the trial (no act), State.changeRule records the change.
//
// How it is called
//   App.openSheet('rule', { file: 'waf', rule: 'waf/status/band=fail' })      rule: left out, the file's first band
// The promise resolves with what State.changeRule returned ({ ok, change, tried, toast, undoToken, … }), or with
// nothing where the sheet was dismissed. After the change is recorded the sheet closes and a toast says so, with Undo.
//
// It is built from the parts of sheets/decide.js (Decide.parts): the bar every sheet ends in, and the act's answer.
//
// Hooks (data-act), all inside the sheet:
//   rule-value     the number box of the new limit, in percent (its slider is beside it)
//   rule-slider    the slider beside it, for a limit dragged
//   rule-days      the days tried; data-days is 14, 28 or all
//   rule-from      a day the change may take effect from; data-day is the day ('2024-03-25')
//   rule-kind      the kind of change; data-kind is business, retuned, corrected or source
//   rule-why       why, for the record                         rule-record   "Record the change"
//   sheet-cancel   Cancel, or Close where there is no band to change
(function (root) {
  'use strict';

  const App = root.App, State = root.State, Kit = root.Kit, parts = root.Decide && root.Decide.parts;
  if (!App || !State || !Kit || !parts) return;
  const h = App.h, fmt = App.fmt, date = App.date;
  const strong = parts.strong, drawn = parts.drawn;

  const DAYS_AHEAD = 14;                    // a change takes effect within the coming two weeks
  const TRIED = [{ id: '14', days: 14 }, { id: '28', days: 28 }, { id: 'all', days: 100000 }];
  const NAMED = 7;                          // days named under the trial before "+n more": two rows at any width
  // The kinds of change the record keeps, in plain words.
  const KINDS = [
    { id: 'business', label: 'Business', means: 'The standard changed.' },
    { id: 'retuned', label: 'Retuned', means: 'The check was too loose or too tight.' },
    { id: 'corrected', label: 'Corrected', means: 'It was wrong.' },
    { id: 'source', label: 'Source', means: 'The source changed.' },
  ];

  /** The band to change: the one asked for, else the file's first. */
  function bandOf(file, id) {
    const bands = ((file && file.rules) || []).filter((r) => r.kind === 'band' && r.numbers);
    return bands.find((r) => r.id === id) || (id ? null : bands[0]) || null;
  }

  /** A band's limit in words: "a day is held when Fail is above 15% of apps". */
  const heldWhen = (label, high, noun) => label + ' is above ' + fmt.pct(high) + ' of ' + noun;

  /** A slider's top for a limit: room on both sides of where it stands. */
  function topFor(percent) { return [10, 20, 30, 50, 100].find((top) => top >= percent * 2) || 100; }

  /** The days to come a change may start from, and the one proposed: the next Monday. */
  function daysToCome() {
    const today = State.today().d;
    const days = Array.from({ length: DAYS_AHEAD }, (_, i) => date.add(today, i + 1));
    return { today: today, days: days, proposed: days.find((d) => date.dow(d) === 1) || days[0] };
  }

  // ---------------------------------------------------------------------------------------------- the parts ----

  /** "From": two weeks of days to come as a small calendar, one of them chosen. Arrow keys move and choose. */
  function fromPart(coming, chosen, onPick) {
    const said = h('span.rl-from-said');
    const cells = coming.days.map(function (d, i) {
      const dom = +d.slice(8), named = i === 0 || dom === 1;
      return h('button.rl-day', { type: 'button', role: 'radio', 'data-act': 'rule-from', 'data-day': d, 'aria-label': fmt.day(d) },
        named ? h('small', null, fmt.dayShort(d).split(' ')[0]) : null, h('span.num', null, dom));
    });
    const grid = h('div.rl-days', { role: 'radiogroup', 'aria-label': 'From' },
      coming.days.slice(0, 7).map((d) => h('span.rl-wd', { 'aria-hidden': 'true' }, fmt.day(d).split(' ')[0])), cells);
    function show() {
      const ahead = date.diff(coming.today, chosen);
      cells.forEach(function (cell) {
        const on = cell.dataset.day === chosen;
        cell.setAttribute('aria-checked', String(on));
        cell.tabIndex = on ? 0 : -1;
      });
      App.put(said, strong(fmt.day(chosen)), ' · in ' + fmt.plural(ahead, 'day'));
    }
    function pick(d, focus) {
      chosen = d;
      show();
      if (focus) grid.querySelector('[data-day="' + d + '"]').focus();
      onPick(d);
    }
    cells.forEach((cell) => cell.addEventListener('click', () => pick(cell.dataset.day)));
    grid.addEventListener('keydown', function (e) {
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
      const at = coming.days.indexOf(chosen);
      const to = e.key === 'Home' ? 0 : e.key === 'End' ? coming.days.length - 1 : step ? at + step : -1;
      if (to < 0 || to >= coming.days.length) return;
      e.preventDefault();
      pick(coming.days[to], true);
    });
    show();
    return h('div.rl-part.rl-from', null, h('div.rl-label', null, h('span', null, 'From'), said), grid);
  }

  /** "Kind of change": four kinds, one chosen, and what the chosen one means. */
  function kindPart(chosen, onPick) {
    const means = h('p.rl-means');
    const chips = KINDS.map(function (kind) {
      const chip = Kit.chip(kind.label, { act: 'rule-kind', pressed: kind.id === chosen, onClick: () => pick(kind.id) });
      chip.setAttribute('data-kind', kind.id);
      return chip;
    });
    function show() {
      chips.forEach((chip) => chip.setAttribute('aria-pressed', String(chip.dataset.kind === chosen)));
      means.textContent = KINDS.find((k) => k.id === chosen).means;
    }
    function pick(id) { chosen = id; show(); onPick(id); }
    show();
    return h('div.rl-part.rl-kind', null, h('div.rl-label', null, h('span', null, 'Kind of change')),
      h('div.rl-kinds', { role: 'group', 'aria-label': 'Kind of change' }, chips), means);
  }

  /** The days a limit would have paused, named; pointing at one lights its bar. */
  function pausedDays(trial, chart) {
    const days = (trial.now && trial.now.days) || [];
    if (!days.length) return null;      // the row keeps its room (sheets.css), so the sheet does not move as days come and go
    const chip = function (d) {
      const el = h('span.k-chip.k-chip-mono.rl-paused-day', { 'data-day': d }, fmt.wd(d));
      const light = (on) => { if (chart && chart.focus) chart.focus(on ? d : null); };
      el.addEventListener('pointerenter', () => light(true));
      el.addEventListener('pointerleave', () => light(false));
      return el;
    };
    return [h('span.rl-paused-word', null, Kit.icon('s-paused', { size: 12 }), 'Would have paused'),
      days.slice(0, NAMED).map(chip), days.length > NAMED ? h('span.k-chip', null, '+' + (days.length - NAMED) + ' more') : null];
  }

  // ---------------------------------------------------------------------------------------------- the sheet ----

  function ruleSheet(host, params, close, kept) {
    const file = params.file ? State.file(params.file) : null;
    const band = bandOf(file, params.rule);
    if (!file || !band) { App.put(host, noBand(file, close)); return null; }

    const first = State.tryRule({ file: file.id, rule: band.id, value: band.numbers.high, days: TRIED[0].days });
    if (!first || first.ok === false) { App.put(host, noBand(file, close, first && first.why)); return null; }
    const label = first.label, noun = (first.noun && first.noun.many) || 'rows';
    const now = +(band.numbers.high * 100).toFixed(2), coming = daysToCome();
    const all = State.tryRule({ file: file.id, rule: band.id, value: band.numbers.high, days: TRIED[2].days });

    const form = {
      value: kept && kept.value !== undefined ? kept.value : now,
      days: (kept && kept.days) || TRIED[0].id,
      from: kept && coming.days.indexOf(kept.from) >= 0 ? kept.from : coming.proposed,
      kind: (kept && kept.kind) || KINDS[0].id,
    };
    const tryNow = () => State.tryRule({ file: file.id, rule: band.id, value: form.value / 100, days: TRIED.find((t) => t.id === form.days).days });
    let trial = tryNow();

    // The limit: a number with its slider, where it stands marked under the track.
    const top = topFor(now);
    const marks = [{ value: now, label: 'now ' + fmt.pct(band.numbers.high) }];
    if (band.coming && band.coming.numbers) marks.push({ value: +(band.coming.numbers.high * 100).toFixed(2) });      // a tick: the sub line says what is coming
    const number = Kit.number({ value: form.value, min: 0, max: top, step: top > 30 ? 1 : 0.5, unit: '% of ' + noun, act: 'rule-value', label: 'Hold a day when ' + label + ' is above', marks: marks,
      onChange: function (v) { form.value = v; limit.setError(null); bar.wrong(null); retry(); } });
    number.input.setAttribute('autofocus', '');
    number.querySelector('.k-slider').setAttribute('data-act', 'rule-slider');
    const limit = Kit.field({ label: 'Hold a day when ' + label + ' is above', control: number });

    // The trial: the chart, its sentence, the days it would have paused.
    const chart = drawn((C) => C.tried(trial, { height: 168 }));
    const sentence = h('p.rl-said', { role: 'status' }, trial.said);
    const paused = h('div.rl-paused');
    const span = Kit.segmented({ size: 'sm', label: 'Days tried', value: form.days,
      options: TRIED.map((t) => ({ id: t.id, label: (t.id === 'all' ? (all && all.days ? all.days.length : 'all') : t.days) + ' days' })),
      onChange: function (id) { form.days = id; retry(); } });
    Array.prototype.forEach.call(span.querySelectorAll('[data-seg]'), function (b) { b.setAttribute('data-act', 'rule-days'); b.setAttribute('data-days', b.dataset.seg); });

    const bar = parts.actBar({
      acts: { reason: 'rule-why', cancel: 'sheet-cancel', confirm: 'rule-record' },
      label: 'Record the change', reason: (kept && kept.reason) || '',
      placeholder: 'In your words: they go into the record as written',
      onCancel: () => close(),
      onConfirm: function () {
        const result = State.changeRule({ file: file.id, rule: band.id, value: form.value / 100, from: form.from, kind: form.kind, reason: bar.reason.trim() || undefined });
        if (result && result.ok === false && bar.reason.trim() && /band as it is|bound/i.test(result.why || '')) { limit.setError(result.why); number.input.focus(); return; }
        parts.settle(result, bar, close);
      },
    });

    /** What recording will do, said before the button is pressed; nothing to record while the limit stands as it is. */
    function showWill() {
      const same = !!trial.same;
      bar.setAble(!same);
      bar.setWill(same
        ? [strong(fmt.pct(form.value / 100)), ' is the limit as it is: move it to record a change']
        : ['From ', strong(fmt.day(form.from)), ', ' + file.name + ' holds a day when ' + label + ' is above ', strong(fmt.pct(form.value / 100)), ' of ' + noun + '. Days before keep the rule they ran under.']);
    }
    /** Try the limit as it stands now: the chart, the sentence and the days named follow, with no button to press. */
    function retry() {
      trial = tryNow();
      if (!trial || trial.ok === false) { sentence.textContent = (trial && trial.why) || ''; return; }
      if (chart && chart.update) chart.update(trial);
      sentence.textContent = trial.said;
      App.put(paused, pausedDays(trial, chart));
      showWill();
    }
    App.put(paused, pausedDays(trial, chart));
    showWill();

    const body = h('div.rl-body', null,
      h('div.rl-part.rl-limit', null, limit),
      h('div.rl-part.rl-trial', null,
        h('div.rl-label.rl-tried', null, h('span', null, 'Tried on the last'), span),
        h('div.rl-chart', null, chart), sentence, paused),
      fromPart(coming, form.from, function (d) { form.from = d; bar.wrong(null); showWill(); }),
      kindPart(form.kind, function (id) { form.kind = id; }));

    const asItIs = ['A day is held when ' + heldWhen(label, band.numbers.high, noun),
      band.coming && band.coming.numbers ? [parts.dot(), 'from ' + fmt.day(band.coming.from) + ', above ' + fmt.pct(band.coming.numbers.high)] : null];
    const sheet = Kit.sheet({ title: 'Change ' + file.name + '’s rule', sub: asItIs, size: 'wide', body: h('div.dc-body', null, body), foot: h('div.dc-foot', null, bar.el), close: close });
    sheet.classList.add('dc-sheet', 'rl-sheet');
    parts.pressOnCtrlEnter(sheet, bar.confirm);
    App.put(host, sheet);
    return { keep: () => ({ value: form.value, days: form.days, from: form.from, kind: form.kind, reason: bar.reason }) };
  }

  /** No band to change here: say so, and why where State says. */
  function noBand(file, close, why) {
    const name = file ? file.name : 'This file';
    return Kit.sheet({
      title: 'No band to change',
      body: Kit.empty({ icon: 'ruler', title: name + ' has no band to change here', text: why || 'A band keeps a value’s share between two bounds: it is the rule that can be tried on the days recorded.' }),
      foot: parts.ends(null, Kit.button('Close', { kind: 'line', act: 'sheet-cancel', autofocus: true, onClick: () => close() })),
      close: close,
    });
  }

  App.sheet('rule', parts.sheetOf(ruleSheet));
})(typeof window !== 'undefined' ? window : globalThis);
