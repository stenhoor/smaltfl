// decide.js: three of the four sheets where someone acts on a paused day, and the same choices drawn in place.
//
// What it holds
//   App.sheet('decide')    the choices of a paused day, why, and the act                      State.decide
//   App.sheet('accept')    a file's new level accepted, so that it stops pausing              State.acceptLevel
//   App.sheet('compare')   the two versions of a file sent again; the corrected one published  State.publishCorrected
//   window.Decide          { embed(el, { date }) }: the same choices, reason and button in place (the panel's Summary),
//                          and Decide.parts, the pieces sheets/rule.js builds its own sheet from
//
// How it is called
//   App.openSheet('decide',  { date, choice? })     choice: 'keep', 'asis', … or a row's id ('fill:2024-03-10')
//   App.openSheet('accept',  { file, date })
//   App.openSheet('compare', { file, date })
//   Decide.embed(el, { date })
// Each promise resolves with what the act returned ({ ok, toast, entry, undoToken, … }), or with nothing where the
// sheet was dismissed. After an act the sheet closes and a toast says what happened, with Undo.
//
// Every sheet ends in the same bar: "Why, for the record" beside who is acting, what the button will do, said before
// it is pressed, Cancel, and the one filled button, whose label is the act itself. Ctrl+Enter presses it; Esc cancels.
// A day that offers one thing only, or nothing, says why. A day decided already shows its record.
//
// Hooks (data-act), all inside the sheet (or inside .dc-embed):
//   choice            a choice row; data-choice is its id: keep · fill:<day> · asis · accept · wait · corrected
//   reason            why, for the record (decide)
//   decide-confirm    the filled button of decide            decide-cancel   its Cancel
//   accept-reason     why (accept)                           accept-confirm  "Accept the new level"
//   compare-reason    why (compare)                          compare-publish "Publish the corrected file"
//   sheet-cancel      Cancel, or Close, of accept and compare, and Close where there is nothing to decide
//   open-compare      from a day's record: the two versions of its file     open-file   the file a decision is about
//   open-model        a day that can only wait for the data model: the model, on its file
(function (root) {
  'use strict';

  const App = root.App, State = root.State, Kit = root.Kit;
  if (!App || !State || !Kit) return;
  const h = App.h, fmt = App.fmt;

  // ------------------------------------------------------------------------------------------- small helpers ----

  /** A shared drawing, or nothing where charts.js is missing or cannot draw this. */
  const drawn = (make) => { try { return root.Charts ? make(root.Charts) : null; } catch (error) { return null; } };
  const known = (x) => x !== null && x !== undefined;
  const lowerFirst = (text) => String(text).charAt(0).toLowerCase() + String(text).slice(1);
  const strong = (text) => h('b', null, text);
  /** "11 outputs go out", "1 output goes out". */
  const outputs = (n, one, many) => [strong(fmt.plural(n, 'output')), ' ' + (n === 1 ? one : many)];
  /** A range ("94–97%") stays on one line: no break after its dash. State's words, unchanged to the eye. */
  const whole = (text) => String(text).replace(/([0-9%])–(?=[0-9])/g, '$1\u2060–\u2060');
  /** The dot between two facts of a sub line. */
  const dot = () => h('span.dc-dot', { 'aria-hidden': 'true' }, '·');
  /** Whether keys are worth showing: not where there is no keyboard to press them on. */
  const hasKeys = () => !(root.matchMedia && root.matchMedia('(hover: none)').matches);

  /** The day a sheet is about where none is named: the day that waits, else today. */
  function dayOf(params) {
    if (params && params.date) return params.date;
    const verdict = State.verdict();
    return (verdict && verdict.day && verdict.day.d) || State.today().d;
  }

  /** The file a day's decision is about: the decision sheet's own, else the cause, else the one sent again. */
  function fileOfDay(day) {
    const sent = (day.versions || []).filter((v) => v.is === 'sent' && v.file).pop();
    const id = (day.sheet && day.sheet.file) || (day.cause && day.cause.file) || (sent && sent.file) || null;
    return id ? State.file(id, day.d) : null;
  }

  /** Who is acting, as the record will sign it. */
  function signature() {
    const who = State.who();
    return h('span.dc-who', null, Kit.avatar(who.name, { size: 'sm' }), h('b', null, who.name), h('span', null, who.role));
  }

  /** Say what an act did, with the way back. An undo that can no longer be taken says why. */
  function said(result) {
    if (!result || !result.toast) return;
    App.toast(result.toast, {
      undo: result.undoToken ? function () {
        const back = State.undo(result.undoToken);
        if (back && back.ok === false && back.why) Kit.toast(back.why, { tone: 'bad' });
      } : null,
    });
  }

  /** Ctrl+Enter (or Cmd) anywhere in `el` presses `button`. It is heard first, before a row or a field takes Enter for itself. */
  function pressOnCtrlEnter(el, button) {
    el.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' || !(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      e.stopPropagation();
      if (!button.disabled) button.click();
    }, true);
  }

  /** The foot of a sheet with nothing left to do: something at its left perhaps, Close at its right, at every width. */
  const ends = (left, right) => h('div.dc-ends', null, left || null, right);
  const closeButton = (close) => Kit.button('Close', { kind: 'line', act: 'sheet-cancel', autofocus: true, onClick: () => close() });

  /** Put the focus back where it was after a sheet was drawn again: the same control, else the first field. */
  function refocus(host, act) {
    const to = (act && host.querySelector('[data-act="' + act + '"]')) || host.querySelector('[autofocus]');
    if (to && typeof to.focus === 'function') to.focus({ preventScroll: true });
  }
  const focusedAct = (host) => {
    const at = root.document.activeElement;
    return at && host.contains(at) ? at.getAttribute('data-act') : null;
  };

  // ------------------------------------------------------------------------------------- the bar a sheet ends in ----

  /**
   * "Why, for the record", who is acting, what the button will do, Cancel and the one filled button.
   *   actBar({ acts: { reason, cancel, confirm }, label, kind, reason, placeholder, will, locked, focus, cancel, onCancel, onConfirm, onReason })
   * kind: the button's ('primary'; 'line' where another filled button is on the screen already).
   * locked: a sentence saying who may, where the person acting may not: the field and the button are then off.
   * Returns { el, confirm, reason, write(text), setWhose(words), setWill(content), setLabel(text), setAble(on),
   *           wrongReason(text), wrong(text) }.
   */
  function actBar(o) {
    const locked = !!o.locked;
    const whose = h('span.dc-why-whose', { hidden: true });
    const field = { label: h('span.dc-why', null, 'Why, for the record', whose), note: signature(), hint: null, control: null };
    const text = Kit.textarea({
      value: o.reason || '', placeholder: o.placeholder || 'What you saw, and why this is right', rows: 2, maxRows: 5,
      act: o.acts.reason, autofocus: !!o.focus, disabled: locked,
      onInput: function (value) { bar.wrongReason(null); if (o.onReason) o.onReason(value); },
    });
    field.control = text;
    const why = Kit.field(field);
    const will = h('span.dc-will', { role: 'status' });
    const problem = h('div.k-err.dc-problem', { role: 'alert', hidden: true });
    const confirm = Kit.button(o.label, { kind: o.kind || 'primary', act: o.acts.confirm, keys: hasKeys() ? 'Ctrl Enter' : null, disabled: locked || !!o.disabled, onClick: () => o.onConfirm() });
    const cancel = o.onCancel ? Kit.button(o.cancel || 'Cancel', { kind: 'ghost', act: o.acts.cancel, autofocus: locked, onClick: () => o.onCancel() }) : null;
    const el = h('div.dc-act', null,
      h('div.dc-act-why', null, why),
      h('div.dc-act-go', null, will, problem, h('div.dc-act-btns', null, cancel, confirm)));

    const bar = {
      el: el, confirm: confirm, field: why, text: text,
      get reason() { return text.value; },
      /** The sheet writes the reason itself (the app's own, with the recommended choice): nobody typed, so onReason is not told. */
      write(value) { text.value = value; why.setError(null); grow(text); },
      /** Whose words the reason is, said beside the label ("the app’s own"); nothing once the person has written theirs. */
      setWhose(words) { whose.hidden = !words; whose.textContent = words || ''; },
      /** What the button will do: a sentence, or a list of text and elements. `fade` changes it where it stands. */
      setWill(content, fade) {
        const next = () => App.put(will, content ? Kit.will(content) : null);
        if (fade && will.isConnected && will.firstChild) Kit.swap(will, next); else next();
      },
      setLabel(label) { confirm.querySelector('span').textContent = label; },
      setAble(on) { confirm.disabled = locked || !on; },
      /** Something is wrong with the reason: said beside its field, which takes the focus. */
      wrongReason(message) { why.setError(message || null); if (message) text.focus(); },
      /** Something else is wrong: said over the buttons. */
      wrong(message) {
        problem.hidden = !message;
        App.put(problem, message ? [Kit.icon('alert-circle', { size: 14 }), h('span', null, message)] : null);
      },
    };
    if (locked) App.put(will, h('span.k-will', null, Kit.icon('lock', { size: 14 }), h('span', null, o.locked))); else bar.setWill(o.will || null);
    return bar;
  }

  /** A textarea the sheet wrote into shows all of it, as one typed into does. */
  function grow(text) {
    root.requestAnimationFrame(function () {
      if (!text.isConnected) return;
      text.style.height = 'auto';
      const line = parseFloat(root.getComputedStyle(text).lineHeight) || 18;
      if (text.scrollHeight) text.style.height = Math.min(text.scrollHeight, line * 5 + 14) + 'px';
    });
  }

  /** The act's answer: refused, it is said in the sheet (a missing reason beside its field); done, the sheet closes and a toast says so. */
  function settle(result, bar, close) {
    if (!result || result.ok === false) {
      const why = (result && result.why) || 'That did not work';
      if (!bar.reason.trim() && /^say why/i.test(why)) bar.wrongReason(why); else bar.wrong(why);
      return false;
    }
    close(result);
    said(result);
    return true;
  }

  // ------------------------------------------------------------------------------------------------ decide ----

  const CAUSE_HEIGHT = 56;       // px: the picture of the cause, a little lower than the card it is drawn as elsewhere

  /** A choice's id as a row: two fills differ by the day they fill from. */
  const idOf = (choice) => choice.choice + (choice.from ? ':' + choice.from : '');

  /** The choices in the order shown: as the data offers them, but publishing as is never comes first. */
  function ordered(choices) {
    const list = choices.slice();
    if (list.length > 1 && list[0].choice === 'asis' && !list[0].recommended) list.push(list.shift());
    return list;
  }

  /** The day's choices as Kit.choices takes them, each with its seven bars. */
  function optionsOf(day, file) {
    return ordered(day.choices).map((c) => ({
      id: idOf(c), choice: c, title: c.label, recommended: !!c.recommended,
      hint: !c.may ? fmt.list(c.mayWho || []) + ' only' : c.estimate ? 'an estimate' : null,
      figure: known(c.rows) ? fmt.n(c.rows) : null, unit: known(c.rows) ? c.noun : null,
      consequence: c.said, disabled: !c.may,
      picture: file ? drawn((C) => C.seven(C.sevenDays(file, c))) : null,
    }));
  }

  /** The row a sheet opens on: the one asked for, else the recommended one, else the first this person may take. */
  function firstPick(options, asked) {
    const free = options.filter((x) => !x.disabled);
    return (asked && free.find((x) => x.id === asked || x.choice.choice === asked)) || free.find((x) => x.recommended) || free[0] || null;
  }

  /** What a choice will do, in one line, from the choice and the day. */
  function willOf(c, day, file) {
    const n = day.waited ? day.waited.n : 0, noun = c.noun || (file && file.noun && file.noun.many) || 'rows';
    const readers = day.readers || {}, on = readers.nowLabel || readers.label || 'the last good day';
    if (c.choice === 'keep') {
      return readers.movedOn ? [strong('Nothing is published for ' + day.label), ': readers stay on ' + on]
        : outputs(n, 'stays', 'stay').concat(' on ' + on + ' until a corrected file arrives');
    }
    if (c.choice === 'fill') return outputs(n, 'goes out', 'go out').concat(' with ' + fmt.day(c.from) + '’s ' + fmt.n(c.rows) + ' ' + noun + ', each row marked as filled');
    if (c.choice === 'asis') return outputs(n, 'goes out', 'go out').concat(' with ' + fmt.n(c.rows) + ' ' + noun + ', as the file arrived');
    if (c.choice === 'accept') return outputs(n, 'goes out', 'go out').concat('. From ' + day.label + ' this is ' + (file ? file.name : 'the file') + '’s usual: it stops pausing');
    if (c.choice === 'corrected') return correctedWill(day, file);
    if (c.choice === 'wait') return [strong(day.label + ' stays paused'), ': ' + fmt.plural(n, 'output') + (n === 1 ? ' waits' : ' wait') + ', readers stay on ' + on];
    return c.said;
  }

  /** "11 outputs go out with Monday’s own rows; the fill is replaced". */
  function correctedWill(day, file) {
    const n = day.waited ? day.waited.n : 0;
    return outputs(n, 'goes out', 'go out').concat(' with ' + fmt.weekday(day.d) + '’s own rows' + (file && file.filled ? '; the fill is replaced' : ''));
  }

  /** The sub line of a day that waits: its cause in plain words, and what waits as a count that opens. */
  function causeLine(day, close) {
    const cause = day.cause || {}, waited = day.waited;
    const human = whole(cause.human || day.said);
    const canOpen = cause.subject && cause.name && human.indexOf(cause.name) === 0 && App.panel(cause.subject.kind);
    const words = canOpen
      ? [Kit.link(cause.name, { inline: true, act: 'open-file', onClick: () => { close(); App.openPanel(cause.subject); } }), human.slice(cause.name.length)]
      : human;
    const waits = waited && waited.state === 'waiting'
      ? Kit.waits(waited.n, (waited.outputs || []).map((x) => x.name), { text: 'of ' + waited.of + ' outputs wait' }) : null;
    return [h('span', null, words), waitsAfter(waits)];
  }

  /** What waits, after the facts of a sub line: on a line of its own on a phone, after a dot where there is room. */
  const waitsAfter = (waits) => (waits ? h('span.dc-sub-waits', null, dot(), h('span.dc-inline', null, waits)) : null);

  /** How long the day has waited, where it waits. */
  function clockOf(date) {
    const waits = State.waiting().find((w) => w.d === date);
    return waits && waits.waited ? h('span.dc-clock', null, Kit.icon('clock', { size: 12 }), waits.waited) : null;
  }

  /** A day's story as the kit's timeline takes it: each step with who, when and why; rose only on a hold that still waits. */
  function storyOf(day) {
    const steps = (day.timeline || []).map(function (s, i, all) {
      const last = i === all.length - 1, waits = s.kind === 'held' && day.needs && day.holds;
      return {
        day: fmt.wd(s.at), time: s.time, title: s.text, why: s.why, who: s.who ? s.who.name : null,
        when: s.after ? s.after + ' after it was held' : null,
        icon: s.kind === 'held' ? 's-paused' : s.kind === 'sent' ? 'rotate-cw' : s.kind === 'published' ? 's-normal' : s.kind === 'noted' ? 'clock' : s.option === 'fill' ? 's-filled' : s.option === 'dont' ? 's-notpublished' : s.kind === 'ranAgain' ? 'refresh-cw' : s.out ? 's-normal' : 's-decided',
        tone: waits ? 'bad' : 'ink', open: last && day.needs,
      };
    });
    return steps;
  }

  /** Why there is nothing to choose, or what a day waits for: a line on the kit's well. */
  const noteOf = (text) => h('div.k-well.dc-note', null, Kit.icon('info', { size: 16 }), h('p', null, text));

  /**
   * The form both the decide sheet and the panel's embed are made of: the day's choices as rows, and the bar that
   * follows the choice (whose words the reason is, what will happen, the button's label).
   *   choiceForm({ day, file, asked, kept, kind, cancel, onCancel, onDone(result) })
   * Returns { rows, bar, sent, keep() }: `sent` is the comparison where the one choice is a file sent again.
   */
  function choiceForm(o) {
    const day = o.day, file = o.file, options = optionsOf(day, file), kept = o.kept || {};
    const sent = day.choices.length === 1 && day.choices[0].choice === 'corrected' && file ? State.compare(file.id, day.d) : null;
    let picked = firstPick(options, kept.picked || o.asked);
    let own = !!kept.own;             // the person has written a reason of their own: it stays when the choice changes

    // The reason a choice comes with: the app's own with the recommended one, the sender's with a file sent again.
    const given = (option) => (option && option.choice.choice === 'corrected' && sent && sent.why) || (option && option.choice.recommended && option.choice.why) || '';
    const whose = function () {
      if (!picked || own || bar.reason === '' || bar.reason !== given(picked)) return null;
      return picked.choice.choice === 'corrected' ? 'the sender’s words' : 'the app’s own';
    };
    const bar = actBar({
      acts: { reason: 'reason', cancel: 'decide-cancel', confirm: 'decide-confirm' }, kind: o.kind,
      label: picked ? picked.title : 'Decide', disabled: !picked, reason: own ? kept.reason : given(picked),
      onReason: function (value) { own = value.trim() !== '' && value !== given(picked); bar.setWhose(whose()); },
      onCancel: o.onCancel,
      onConfirm: function () {
        if (!picked) return;
        const c = picked.choice;
        settle(State.decide({ date: day.d, choice: c.choice, from: c.from || undefined, reason: bar.reason.trim() || undefined }), bar, o.onDone);
      },
    });
    /** The bar follows the choice. */
    function show(fade) {
      bar.setWhose(whose());
      bar.setWill(picked ? willOf(picked.choice, day, file) : null, fade);
      bar.setLabel(picked ? picked.title : 'Decide');
      bar.setAble(!!picked);
    }
    const rows = Kit.choices({
      options: options, value: picked ? picked.id : null, label: 'What readers get',
      onChange: function (id, option) {
        picked = option;
        if (!own) bar.write(given(option));
        bar.wrong(null);
        bar.wrongReason(null);
        show(true);
      },
    });
    Array.prototype.forEach.call(rows.children, (row) => row.setAttribute('data-act', 'choice'));
    show();
    return { rows: rows, bar: bar, sent: sent, keep: () => ({ picked: picked ? picked.id : null, own: own, reason: bar.reason }) };
  }

  /**
   * Draw the decide sheet into the frame's host. Returns { keep() }: what the person has chosen and written, for a redraw.
   */
  function decideSheet(host, params, close, kept) {
    const date = dayOf(params), day = State.day(date), file = fileOfDay(day);
    const only = day.choices.length === 1 ? day.choices[0] : null;

    // A file sent again is decided where its two versions are shown; a day with nothing on offer shows its record;
    // a day that can only wait says why and what lets it out, with no button to press (STATE: the note, not a button).
    if (only && only.choice === 'corrected' && file && State.compare(file.id, date)) return compareSheet(host, { file: file.id, date: date }, close, kept);
    if (!day.choices.length) { App.put(host, settledSheet(day, file, close)); return null; }
    if (only && only.choice === 'wait') { App.put(host, waitSheet(day, file, only, close)); return null; }

    const form = choiceForm({ day: day, file: file, asked: params.choice, kept: kept, onCancel: () => close(), onDone: close });
    const question = [Kit.head('What readers get', { size: 'sm', tag: 'h3', action: clockOf(date) }), focusFirst(form.rows)];
    const body = h('div.dc-body', null,
      file ? h('div.dc-cause', null, drawn((C) => C.picture(file, { size: 'card', height: CAUSE_HEIGHT, max: 2 }))) : null,
      h('div.dc-part', null, question));

    const sheet = Kit.sheet({ title: 'Decide ' + day.label, sub: causeLine(day, close), body: body, foot: h('div.dc-foot', null, form.bar.el), close: close });
    sheet.classList.add('dc-sheet');
    pressOnCtrlEnter(sheet, form.bar.confirm);
    App.put(host, sheet);
    return form;
  }

  /** The sheet's first field is the choice that is chosen: the frame gives it the focus. */
  function focusFirst(rows) {
    const first = rows.querySelector('[aria-checked="true"]') || rows.firstElementChild;
    if (first) first.setAttribute('autofocus', '');
    return rows;
  }

  /**
   * What lets a day that can only wait out, as a control: the data model where a value isn't declared in it, else the
   * file that holds the day (not inPlace: the panel is on it). Nothing where that screen isn't there at the time of the call.
   */
  function releaseOf(day, close, inPlace) {
    const cause = day.cause || {};
    const undeclared = (day.held || []).some((f) => f.undeclared);
    if (undeclared && App.view('model')) {
      return Kit.button('Open the data model', { kind: 'line', icon: 'shapes', act: 'open-model', onClick: () => { close(); App.go('model', cause.file ? { file: cause.file } : {}); } });
    }
    if (!inPlace && cause.subject && App.panel(cause.subject.kind)) {
      return Kit.button('Open ' + cause.name, { kind: 'line', icon: 'file', act: 'open-file', onClick: () => { close(); App.openPanel(cause.subject); } });
    }
    return null;
  }

  /** A day that offers "Wait for the file" alone: why there is nothing to choose, what readers have meanwhile, what lets it out. */
  function waitSheet(day, file, only, close) {
    const body = h('div.dc-body', null,
      file ? h('div.dc-cause', null, drawn((C) => C.picture(file, { size: 'card', height: CAUSE_HEIGHT, max: 2 }))) : null,
      h('div.dc-part', null,
        Kit.head('Nothing to choose yet', { size: 'sm', tag: 'h3', action: clockOf(day.d) }),
        noteOf(day.choicesNote || only.said)));
    const release = releaseOf(day, close);
    const dismiss = Kit.button('Close', { kind: release ? 'ghost' : 'line', act: 'sheet-cancel', autofocus: true, onClick: () => close() });
    // The foot is the decide sheet's own, but for the reason and the act: what readers have meanwhile, Close, what lets it out.
    const foot = h('div.dc-foot', null, h('div.dc-act', null, h('div.dc-act-go', null,
      h('span.dc-will', null, Kit.will(willOf(only, day, file))), h('div.dc-act-btns', null, dismiss, release))));
    const sheet = Kit.sheet({ title: day.label + ' waits', sub: causeLine(day, close), body: body, foot: foot, close: close });
    sheet.classList.add('dc-sheet');
    return sheet;
  }

  /** Nothing to decide: the day's record instead, and why where it still waits with nothing on offer. */
  function settledSheet(day, file, close) {
    const waits = day.outcome === 'waiting';
    const sent = (day.versions || []).some((v) => v.is === 'sent' && v.file) && file && State.compare(file.id, day.d);
    const compare = sent ? Kit.button('Compare versions', { kind: 'line', icon: 'git-compare', act: 'open-compare', onClick: () => { App.openSheet('compare', { file: file.id, date: day.d }); } }) : null;
    const body = h('div.dc-body', null,
      waits && day.choicesNote ? noteOf(day.choicesNote) : null,
      (day.timeline || []).length ? Kit.timeline(storyOf(day)) : Kit.empty({ icon: 'clock', title: day.said }));
    const sheet = Kit.sheet({
      title: waits ? day.label + ' waits' : 'Nothing to decide for ' + day.label,
      sub: [Kit.state.day(day, { size: 'sm', now: waits }), day.cause && day.cause.human ? [dot(), h('span', null, whole(day.cause.human))] : null],
      body: body, close: close,
      foot: ends(compare, closeButton(close)),
    });
    sheet.classList.add('dc-sheet');
    return sheet;
  }

  // ------------------------------------------------------------------------------------------------ accept ----

  /** The latest earlier day this file held, with what was done about it: "has this happened before". */
  function heldBefore(file, day) {
    const before = (file.strip || []).filter((x) => x.d < file.date && x.state === 'held').pop();
    const was = before ? State.day(before.d) : null;
    if (!was || !was.done || !was.cause || was.cause.file !== file.id) return null;
    const same = day.cause && was.cause.said === day.cause.said;
    return { icon: 'history', text: [strong(was.label), (same ? ' was held the same way: ' : ' was held by it too: ') + lowerFirst(was.done.text) + (was.done.by ? ' by ' + was.done.by.name : '')] };
  }

  /** Draw the accept sheet: the level as a picture, why, and the act, for the file that holds the day. */
  function acceptSheet(host, params, close, kept) {
    const date = dayOf(params), day = State.day(date), holds = fileOfDay(day);
    const file = params.file ? State.file(params.file, date) : holds;
    const choice = (file && holds && holds.id === file.id && day.choices.find((c) => c.choice === 'accept')) || null;
    const level = file && (file.levels || []).find((l) => l.from === date);
    if (!file || !choice) { App.put(host, nothingToAccept(day, file, level, close)); return null; }

    const who = State.who(), may = !!choice.may;
    const bar = actBar({
      acts: { reason: 'accept-reason', cancel: 'sheet-cancel', confirm: 'accept-confirm' },
      label: 'Accept the new level', focus: may, reason: (kept && kept.reason) || '',
      placeholder: 'Why this is the new usual',
      will: ['From ' + day.label + ' this is ', strong(file.name + '’s usual'), ': it stops pausing'],
      locked: may ? null : [strong(who.name), ' may not accept a new level: ', strong(fmt.list(choice.mayWho || [])), ' may'],
      onCancel: () => close(),
      onConfirm: () => settle(State.acceptLevel({ file: file.id, from: date, reason: bar.reason.trim() || undefined }), bar, close),
    });

    const column = file.picture && file.picture.kind === 'mix' ? (file.values || []).find((c) => c.column === file.picture.column) : null;
    const facts = [heldBefore(file, day)]
      .concat((day.events || []).map((e) => ({ icon: 'flag', text: [strong(e.name), e.note ? ': ' + lowerFirst(e.note) : ''] }))).filter(Boolean);
    const body = h('div.dc-body', null,
      h('div.dc-part', null,
        Kit.head(column ? column.title : 'Rows', { size: 'sm', tag: 'h3', sub: column ? column.means : file.usualMeans, action: clockOf(date) }),
        h('div.dc-level', null, drawn((C) => C.picture(file, { size: 'hero', max: 4 })))),
      facts.length ? Kit.facts(facts) : null);

    const waited = day.waited && day.waited.state === 'waiting' ? day.waited : null;
    const sheet = Kit.sheet({
      title: 'Accept the new level for ' + file.name,
      sub: [h('span', null, day.label), dot(), h('span', null, whole((day.cause && day.cause.said) || file.said)),
        waitsAfter(waited ? Kit.waits(waited.n, (waited.outputs || []).map((x) => x.name), { text: 'of ' + waited.of + ' wait' }) : null)],
      body: body, foot: h('div.dc-foot', null, bar.el), close: close,
    });
    sheet.classList.add('dc-sheet');
    pressOnCtrlEnter(sheet, bar.confirm);
    App.put(host, sheet);
    return { keep: () => ({ reason: bar.reason }) };
  }

  /** No level to accept on this day: it is accepted already (the record: who, when and why), or the file holds no day that waits. */
  function nothingToAccept(day, file, level, close) {
    const name = file ? file.name : 'This file';
    const done = level && day.done && day.done.option === 'accept' ? day.done : null;
    if (!level) {
      return Kit.sheet({
        title: 'No level to accept',
        body: Kit.empty({ icon: 'gauge', title: name + ' holds no day that waits on ' + day.label, text: 'A new level is accepted on a day the file holds.' }),
        foot: ends(null, closeButton(close)), close: close,
      });
    }
    const sheet = Kit.sheet({
      title: name + ' has a new level',
      sub: [Kit.state.day(day, { size: 'sm', now: false }), dot(), h('span', null, 'From ' + level.fromLabel + ' this is its usual')],
      body: h('div.dc-body', null,
        h('div.dc-level', null, drawn((C) => C.picture(file, { size: 'hero', max: 4 }))),
        done && done.why ? Kit.quote(done.why, { who: level.by.name, when: fmt.moment(level.at) })
          : h('div.dc-done', null, Kit.avatar(level.by.name, { size: 'sm' }), h('span', null, 'Accepted by ' + level.by.name + ' · ' + fmt.moment(level.at)))),
      foot: ends(null, closeButton(close)), close: close,
    });
    sheet.classList.add('dc-sheet');
    return sheet;
  }

  // ----------------------------------------------------------------------------------------------- compare ----

  /** One version of a file: when it arrived, its rows, what became of it. */
  function versionCard(title, when, rows, state, more) {
    return h('div.dc-ver', null,
      h('div.dc-ver-head', null, h('span.t-label', null, title), h('span.dc-ver-when.mono', null, when)),
      h('div.dc-ver-rows', null, h('b.num', null, known(rows) ? fmt.n(rows) : '–'), h('span', null, rows === 1 ? 'row' : 'rows'), state || null),
      more || null);
  }

  /** What became of a version, as a mark and its words. Rose only on the one that waits now. */
  function wentOf(version, waits) {
    if (!version) return null;
    const option = version.decided && version.decided.option;
    if (!version.decided && waits) return Kit.state('waiting', { word: version.went, size: 'sm' });
    if (option === 'fill') return Kit.state('filled', { thing: true, word: version.went, size: 'sm' });
    if (option === 'dont' || !version.published) return Kit.state('kept', { word: version.went, size: 'sm' });
    return Kit.state('decided', { word: version.went, size: 'sm' });
  }

  /** The difference as parts of one bar: how many rows differ, repeat a key, are new or gone, and how many are the same. */
  function partsOf(c) {
    const first = c.rows[0], second = c.rows[1], repeats = c.repeated[0] - c.repeated[1];
    if (c.changed > 0 || c.onlyFirst > 0 || (c.onlySecond > 0 && first > 0)) {
      return [
        { n: c.changed, word: 'differ', strong: true }, { n: c.onlySecond, word: 'new', strong: true }, { n: c.onlyFirst, word: 'gone', strong: true },
        { n: Math.max(0, Math.min(first, second) - c.changed - Math.max(0, repeats)), word: 'the same' },
      ].filter((p) => p.n > 0);
    }
    if (repeats > 0) return [{ n: repeats, word: 'repeated a key', strong: true }, { n: first - repeats, word: 'kept' }];
    if (!first && second) return [{ n: second, word: 'new', strong: true }];
    return [{ n: second, word: 'the same' }];
  }

  /** The difference first: a figure, the sentence, and one bar of the rows with the rest named under it. */
  function differencePart(c) {
    const parts = partsOf(c), lead = parts.find((p) => p.strong), rest = parts.filter((p) => !p.strong);
    const total = parts.reduce((sum, p) => sum + p.n, 0) || 1;
    return h('div.dc-diff', null,
      h('b.dc-diff-fig.t-fig.num', null, fmt.n(lead ? lead.n : 0)),
      h('div.dc-diff-said', null,
        h('p', null, c.said),
        h('div.dc-bar', { role: 'img', 'aria-label': parts.map((p) => fmt.n(p.n) + ' ' + p.word).join(', ') },
          parts.map((p) => h('i', { 'data-strong': p.strong ? '' : null, style: { flexGrow: String(p.n / total) } }))),
        rest.length ? h('div.dc-bar-key', null, rest.map((p) => h('span', null, h('b.num', null, fmt.n(p.n)), ' ' + p.word))) : null));
  }

  /** The coded values whose share moved between the versions, as paired bars on one scale. Nothing where none moved. */
  function valuesPart(c) {
    const moved = (c.byValue || []).filter((v) => known(v.firstShare) && known(v.secondShare) && Math.abs(v.firstShare - v.secondShare) > 0.0005);
    if (!moved.length) return null;
    const top = Math.max.apply(null, moved.map((v) => Math.max(v.first, v.second)).concat([1]));
    const titles = moved.map((v) => v.title).filter((t, i, all) => all.indexOf(t) === i);
    const bar = (n, cls) => h('span.dc-val-bar', { class: cls }, h('i', { style: { '--v': String(n / top) } }), h('b.num', null, fmt.n(n)));
    return h('div.dc-part', null,
      Kit.head(titles.join(', '), { size: 'sm', tag: 'h3', action: h('span.dc-key', null, h('span', { 'data-first': '' }, 'first sent'), h('span', null, 'sent again')) }),
      h('div.dc-vals', null, moved.map(function (v) {
        const row = h('div.dc-val', { tabindex: '0' },
          h('span.dc-val-name', null, v.label, titles.length > 1 ? h('small', null, v.title) : null),
          h('span.dc-val-bars', null, bar(v.first, 'dc-val-first'), bar(v.second, 'dc-val-second')),
          h('span.dc-val-delta.num', null, fmt.signedN(v.second - v.first)));
        Kit.tip(row, v.column + ' ' + v.value + ': ' + fmt.pct(v.firstShare) + ' of rows as first sent, ' + fmt.pct(v.secondShare) + ' as sent again');
        return row;
      })));
  }

  /** Where no coded value moved: a few of the cells that changed, each as it was and as it is. */
  function examplesPart(c) {
    const list = (c.examples || []).slice(0, 4);
    if (!list.length) return null;
    return h('div.dc-part', null,
      Kit.head('What changed', { size: 'sm', tag: 'h3', sub: list.length < c.changed ? 'the first ' + list.length + ' of ' + fmt.n(c.changed) : null }),
      h('div.dc-exs', null, list.map((x) => h('div.dc-ex', null,
        h('span.mono', null, x.key), h('span.mono.dc-ex-col', null, x.column),
        h('span.mono.dc-ex-was', null, x.was), Kit.icon('arrow-right', { size: 12 }), h('b.mono', null, x.now)))));
  }

  /** Where more than one column changed: how many rows in each. */
  function columnsPart(c) {
    const columns = Object.keys(c.byColumn || {});
    if (columns.length < 2) return null;
    const top = Math.max.apply(null, columns.map((k) => c.byColumn[k]).concat([1]));
    return h('div.dc-part', null,
      Kit.head('By column', { size: 'sm', tag: 'h3' }),
      h('div.dc-vals', null, columns.sort((a, b) => c.byColumn[b] - c.byColumn[a]).map((k) => h('div.dc-val', null,
        h('span.dc-val-name.mono', null, k),
        h('span.dc-val-bars', null, h('span.dc-val-bar.dc-val-second', null, h('i', { style: { '--v': String(c.byColumn[k] / top) } }), h('b.num', null, fmt.n(c.byColumn[k])))),
        h('span.dc-val-delta', null, c.byColumn[k] === 1 ? 'row' : 'rows')))));
  }

  const ROWS_SHOWN = 5;          // example rows of each version
  const MONO_CH = 7.3, HEAD_CH = 6.4, CELL_PAD = 20;      // px: a mono character and a head's at 12 px, a cell's two sides

  /** The px one table of the pair has for its columns: half the wide sheet where the two stand side by side, else all of it. */
  function tableRoom() {
    const win = root.innerWidth || 1440;
    const inner = (win >= 720 ? Math.min(880, win - 48) : win) - 40;
    return (inner >= 560 ? (inner - 33) / 2 : inner) - 16;
  }

  /** The columns worth showing side by side: the key, what changed, what is coded, then what else fits the room. */
  function columnsShown(c, file) {
    const all = c.second.columns.length ? c.second.columns : c.first.columns;
    const sample = c.first.rows.slice(0, ROWS_SHOWN).map((r) => [c.first.columns, r]).concat(c.second.rows.slice(0, ROWS_SHOWN).map((r) => [c.second.columns, r]));
    const widthOf = function (name) {
      const cells = sample.map((x) => { const v = x[1][x[0].indexOf(name)]; return known(v) ? String(v).length : 1; });
      return Math.max.apply(null, cells.map((n) => n * MONO_CH).concat([name.length * HEAD_CH])) + CELL_PAD;
    };
    const coded = (c.byValue || []).map((v) => v.column), role = {};
    ((file && file.columns) || []).forEach((col) => { role[col.name] = col.role; });
    const must = (c.key || []).concat(Object.keys(c.byColumn || {})).filter((k, i, list) => all.indexOf(k) >= 0 && list.indexOf(k) === i);
    const may = all.filter((k) => must.indexOf(k) < 0).sort((a, b) => (coded.indexOf(b) >= 0 || role[b] === 'category') - (coded.indexOf(a) >= 0 || role[a] === 'category'));
    let left = tableRoom() - must.reduce((sum, k) => sum + widthOf(k), 0);
    const taken = must.slice();
    may.forEach(function (k) { const w = widthOf(k); if (w <= left) { taken.push(k); left -= w; } });
    return taken.sort((a, b) => all.indexOf(a) - all.indexOf(b));
  }

  /** A file's path on a line of its own; where it is too long, it gives way in the middle, so its date stays read. */
  function pathOf(path) {
    const text = String(path || ''), at = text.search(/\d{4}-\d{2}-\d{2}/);
    const cut = at > 0 ? at : Math.max(0, text.lastIndexOf('/') + 1);
    return h('span.dc-cap-path.mono', { title: text }, h('span.dc-cap-path-start', null, text.slice(0, cut)), h('span.dc-cap-path-end', null, text.slice(cut)));
  }

  /** Example rows of both versions, the cells that differ marked; a row that repeats a key is struck. */
  function rowsPart(c, file) {
    const names = columnsShown(c, file);
    const side = function (version) {
      const at = names.map((k) => version.columns.indexOf(k)), keyAt = (c.key || []).map((k) => version.columns.indexOf(k));
      const keyOf = (row) => keyAt.map((i) => row[i]).join('\u0000');
      return { version: version, rows: version.rows.slice(0, ROWS_SHOWN), cut: (row) => at.map((i) => (i < 0 ? null : row[i])), keyOf: keyOf, byKey: new Map(version.rows.map((row) => [keyOf(row), row])) };
    };
    const first = side(c.first), second = side(c.second);
    const table = function (mine, other, caption, counted) {
      const seen = new Set();
      const marks = mine.rows.map(function (row) {
        const key = mine.keyOf(row), repeat = seen.has(key), twin = other.byKey.get(key);
        seen.add(key);
        return names.map(function (name) {
          if (repeat) return 'gone';
          if (!twin) return null;
          return String(row[mine.version.columns.indexOf(name)]) !== String(twin[other.version.columns.indexOf(name)]) ? 'changed' : null;
        });
      });
      const differ = marks.filter((m) => m.some(Boolean)).length;
      return Kit.table({
        columns: names, rows: mine.rows.map(mine.cut), mono: true, mark: (row, column, value, r) => marks[r][column.key],
        caption: h('div.dc-cap', null,
          h('div.dc-cap-line', null, h('b', null, caption),
            counted && mine.rows.length && other.rows.length ? Kit.chip((differ || 'None') + ' of these ' + mine.rows.length + (differ === 1 ? ' differs' : ' differ'), { kind: 'line' }) : null),
          pathOf(mine.version.path)),
        more: mine.rows.length ? 'The first ' + mine.rows.length + ' of ' + fmt.n(mine.version.total) : null,
        empty: 'The file arrived with no rows',
      });
    };
    return h('div.dc-part', null, Kit.pair(table(first, second, 'As first sent', false), table(second, first, 'Sent again', true)));
  }

  function compareSheet(host, params, close, kept) {
    const date = dayOf(params), day = State.day(date);
    const file = (params.file && State.file(params.file, date)) || fileOfDay(day);
    const c = file ? State.compare(file.id, date) : null;
    if (!c) { App.put(host, notSentAgain(day, file, close)); return null; }

    const versions = day.versions || [];
    const first = versions.find((v) => v.is === 'first') || versions[0] || null;
    const second = versions.filter((v) => v.is === 'sent' && v.file === file.id).pop() || null;
    const choice = day.choices.find((x) => x.choice === 'corrected') || null;
    const waits = !!choice && !(second && second.decided);

    const head = h('div.dc-vers', null,
      versionCard('As first sent', first ? first.when : fmt.moment(day.arrived), c.rows[0], wentOf(first, false)),
      h('span.dc-vers-arrow', { 'aria-hidden': 'true' }, Kit.icon('arrow-right', { size: 16 })),
      versionCard('Sent again', c.when, c.rows[1], wentOf(second, waits), c.why ? Kit.quote(c.why) : null));

    const beside = valuesPart(c) || columnsPart(c) || examplesPart(c);
    const body = h('div.dc-body', null, head, h('div.dc-band', { 'data-alone': beside ? null : '' }, differencePart(c), beside), rowsPart(c, file));
    const how = (file.stands && file.stands.how) || (file.readers && file.readers.how) || null;
    const sub = [h('span', null, c.label), how ? [dot(), h('span', null, 'readers have it ' + how)] : null];

    let foot, bar = null;
    if (waits) {
      const who = State.who(), may = choice.may !== false;
      bar = actBar({
        acts: { reason: 'compare-reason', cancel: 'sheet-cancel', confirm: 'compare-publish' },
        label: 'Publish the corrected file', focus: true, reason: kept && known(kept.reason) ? kept.reason : c.why || '',
        onReason: (value) => bar.setWhose(c.why && value === c.why ? 'the sender’s words' : null),
        placeholder: 'Why the file sent again is right',
        will: correctedWill(day, file),
        locked: may ? null : [strong(who.name), ' may not publish it: ', strong(fmt.list(choice.mayWho || [])), ' may'],
        onCancel: () => close(),
        onConfirm: () => settle(State.publishCorrected({ date: date, reason: bar.reason.trim() || undefined }), bar, close),
      });
      bar.setWhose(c.why && bar.reason === c.why ? 'the sender’s words' : null);
      foot = h('div.dc-foot', null, bar.el);
    } else {
      const done = second && second.decided;
      foot = ends(done ? h('div.dc-done', null, wentOf(second, false), done.why ? Kit.quote(done.why, { who: done.by.name, when: done.when }) : h('span', null, done.by.name + ' · ' + done.when)) : null, closeButton(close));
    }

    const sheet = Kit.sheet({ title: c.name + ', sent again', sub: sub, size: 'wide', body: body, foot: foot, close: close });
    sheet.classList.add('dc-sheet');
    if (bar) pressOnCtrlEnter(sheet, bar.confirm);
    App.put(host, sheet);
    return bar ? { keep: () => ({ reason: bar.reason }) } : null;
  }

  /** The file came once: its one version, and an empty place for the second with when it is expected. */
  function notSentAgain(day, file, close) {
    const name = file ? file.name : 'This file';
    const later = file ? State.later().find((x) => x.kind === 'sent' && x.day === day.d && x.file === file.id) : null;
    const first = (day.versions || [])[0] || null;
    const body = h('div.dc-body', null,
      h('div.dc-vers', null,
        versionCard('As first sent', first ? first.when : day.arrived ? fmt.moment(day.arrived) : day.label, file ? file.rows : null, file ? Kit.state.thing(file, { size: 'sm', now: day.outcome === 'waiting' }) : null),
        h('span.dc-vers-arrow', { 'aria-hidden': 'true' }, Kit.icon('arrow-right', { size: 16 })),
        h('div.dc-ver.dc-ver-none', null,
          h('div.dc-ver-head', null, h('span.t-label', null, 'Sent again'), h('span.dc-ver-when.mono', null, later ? later.when : 'not yet')),
          h('p', null, later ? later.text : name + ' has arrived once for ' + day.label + '.'))));
    return Kit.sheet({
      title: name + ' has not been sent again',
      sub: [h('span', null, day.label), dot(), h('span', null, 'one version to show')],
      body: body, close: close, foot: ends(null, closeButton(close)),
    });
  }

  // ------------------------------------------------------------------------------- the same choices, in place ----

  /**
   * The choices, the reason and the button of a paused day, drawn into `el` (the panel's Summary): no title and no
   * picture of the cause, which the panel has above. A day with nothing to choose says why; a day decided says so.
   * The button is the filled one unless the view behind shows a filled button already ({ primary: true or false }
   * says it outright). Returns the element it drew.
   */
  function embed(el, o) {
    o = o || {};
    const date = dayOf(o), day = State.day(date), file = fileOfDay(day);
    const rootEl = h('div.dc-embed');
    App.put(el, rootEl);

    if (!day.choices.length) {
      const done = day.done;
      App.put(rootEl,
        day.outcome === 'waiting' && day.choicesNote ? noteOf(day.choicesNote) : null,
        done ? [h('div.dc-embed-done', null, Kit.state.day(day, { now: day.outcome === 'waiting' }), h('span', null, done.text + (done.by ? ' by ' + done.by.name : '') + (done.when ? ' · ' + done.when : ''))),
          done.why ? Kit.quote(done.why, { who: done.by ? done.by.name : null }) : null] : h('p.t-muted', null, day.said));
      return rootEl;
    }

    // A day that can only wait: why, what readers have meanwhile and what lets it out; no button that decides.
    const alone = day.choices.length === 1 ? day.choices[0] : null;
    if (alone && alone.choice === 'wait') {
      const release = releaseOf(day, () => {}, true);      // the panel shows the file already
      App.put(rootEl, noteOf(day.choicesNote || alone.said), h('span.dc-will', null, Kit.will(willOf(alone, day, file))), release ? h('div.dc-embed-release', null, release) : null);
      return rootEl;
    }

    // Below 960 px the panel covers the view: its own action is the one on screen, so it is the filled one. From
    // 960 px the view stands beside it, and a filled button there leaves this one in outline.
    const split = root.matchMedia ? root.matchMedia('(min-width: 960px)') : null;
    const filledElsewhere = o.primary !== undefined ? !o.primary
      : !!(split && split.matches) && Array.prototype.some.call(root.document.querySelectorAll('#sh-view .btn-primary'), (x) => x.getClientRects().length > 0);
    if (split && o.primary === undefined && split.addEventListener) {
      const redraw = function () { split.removeEventListener('change', redraw); if (el.isConnected && rootEl.parentNode === el) embed(el, o); };
      split.addEventListener('change', redraw);
    }
    const form = choiceForm({
      day: day, file: file, asked: o.choice, kind: filledElsewhere ? 'line' : 'primary',
      onDone: function () { if (el.isConnected && rootEl.parentNode === el) embed(el, o); },      // the record, where the panel does not draw itself again
    });
    App.put(rootEl,
      form.rows,
      form.sent ? h('p.dc-embed-sent', null, form.sent.said + ' ', Kit.link('Compare versions', { arrow: true, act: 'open-compare', onClick: () => { App.openSheet('compare', { file: file.id, date: date }); } })) : null,
      form.bar.el);
    pressOnCtrlEnter(rootEl, form.bar.confirm);
    return rootEl;
  }

  // ----------------------------------------------------------------------------------------------- registry ----

  /** A sheet that draws itself again when the data changes under it, keeping what was chosen and written. */
  function sheetOf(drawSheet) {
    return {
      render(el, params, close) { this.host = el; this.close = close; this.form = drawSheet(el, params, close, null); },
      update(params) {
        const act = focusedAct(this.host), kept = this.form && this.form.keep ? this.form.keep() : null;
        this.form = drawSheet(this.host, params, this.close, kept);
        refocus(this.host, act);
      },
      unmount() { this.form = null; },
    };
  }

  App.sheet('decide', sheetOf(decideSheet));
  App.sheet('accept', sheetOf(acceptSheet));
  App.sheet('compare', sheetOf(compareSheet));

  root.Decide = {
    embed: embed,
    /** What sheets/rule.js builds with: the bar a sheet ends in, the act's answer, and the small helpers. */
    parts: { actBar: actBar, settle: settle, pressOnCtrlEnter: pressOnCtrlEnter, sheetOf: sheetOf, drawn: drawn, strong: strong, dot: dot, ends: ends },
  };
})(typeof window !== 'undefined' ? window : globalThis);
