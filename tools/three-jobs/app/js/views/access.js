// js/views/access.js: App.view('access'), Access. Who may do what, and who owns what.
//
// What it holds: one matrix. Its columns are the people; its rows are, first, what someone may decide of a paused
// day, then every part of the estate (its data model, its own flow, each flow it reads). A tick or a dash in each
// cell, with the sentence on hover and for a screen reader (never colour alone); the person acting now is marked.
// Above it the count of people and parts in two tones and the record's own note; under it one quiet line on how to
// act as someone else in this demo.
//
// How it is called: App.go('access'). It takes no params. Everything is State.access(): its people (with what each
// may and may not decide, and what each owns), its parts with their owners, its note.
//
// What it opens: a person opens a small card (what they own, their entries in the record, "Act as …", which is
// State.actAs and a toast with Undo); a part opens that part (the Data model, or the Pipeline at that flow's level).
//
// Hooks for the walkthroughs (data-act):
//   access-person (data-person)   a person's column head: opens their card
//   access-act-as (data-person)   "Act as …" inside that card
//   access-entries (data-person)  the person's entries in the audit log, from that card
//   access-part (data-part)       a part's row: goes to that part
(function () {
  'use strict';

  const App = window.App, State = window.State, Kit = window.Kit;
  const h = App.h, fmt = App.fmt;

  const lower = (text) => text.charAt(0).toLowerCase() + text.slice(1);
  /** A part is the estate's data model, or a flow: its mark, and where a press on it goes. */
  const isModel = (part) => /^estate:/.test(part.of);
  function openPart(part) {
    if (isModel(part)) { if (App.view('model')) App.go('model'); return; }
    if (App.view('pipeline')) App.go('pipeline', { level: part.of || 'top' });
  }

  const S = { el: null };

  /** Act as someone else: the page is drawn again by the change itself; the toast offers the way back. */
  function actAs(person) {
    const was = State.who();
    State.actAs(person.id);
    Kit.toast('Acting as ' + person.name, { tone: 'plain', undo: () => State.actAs(was.id) });
  }

  /** What a press on a person opens: what they own, their entries in the record, and "Act as". */
  function personCard(anchor, person) {
    const entries = State.record().filter((e) => e.who.id === person.id).length;
    Kit.popover(anchor, function (el, close) {
      return h('div.ac-pop', null,
        h('div.ac-pop-head', null, Kit.avatar(person.name), h('div', null, h('b', null, person.name), h('span', null, person.role))),
        person.owns.length ? h('div.ac-pop-sec', null, Kit.head('Owns', { size: 'sm', tag: 'h3', count: person.owns.length }),
          h('ul.ac-pop-list', null, person.owns.map((name) => h('li', null, name)))) : null,
        person.mayNot.length ? h('div.ac-pop-sec', null, Kit.head('May not', { size: 'sm', tag: 'h3' }),
          h('ul.ac-pop-list', null, person.mayNot.map((m) => h('li', null, m.said)))) : null,
        h('div.ac-pop-foot', null,
          entries && App.view('audit') ? (function () { const a = Kit.link(fmt.plural(entries, 'entry', 'entries'), { arrow: true, act: 'access-entries', onClick: () => { close(); App.go('audit', { person: person.id }); } }); a.setAttribute('data-person', person.id); return a; })() : null,
          h('span.spacer'),
          person.acting ? Kit.chip('Acting now', { kind: 'ink' })
            : (function () { const b = Kit.button('Act as ' + person.name, { sm: true, act: 'access-act-as', onClick: () => { close(); actAs(person); } }); b.setAttribute('data-person', person.id); return b; })()));
    }, { label: person.name, placement: 'bottom', width: 296 });
  }

  /** A person as the head of their column. */
  function personHead(person) {
    const button = h('button.ac-person', { type: 'button', 'data-act': 'access-person', 'data-person': person.id, 'aria-haspopup': 'dialog' },
      Kit.avatar(person.name),
      h('span.ac-person-text', null, h('b', null, person.name), h('span', null, person.role)),
      person.acting ? Kit.chip('Acting now', { kind: 'ink' }) : null);
    button.addEventListener('click', () => personCard(button, person));
    return h('th', { scope: 'col', 'data-acting': person.acting ? '' : null }, button);
  }

  /** A cell: a tick or a dash, and the sentence it stands for. */
  function cell(yes, said, person) {
    const mark = h('span.ac-mark', { role: 'img', 'aria-label': said, 'data-yes': yes ? '' : null }, Kit.icon(yes ? 'check' : 'minus', { size: 16 }));
    Kit.tip(mark, said);
    return h('td', { 'data-acting': person.acting ? '' : null }, mark);
  }

  function matrix(A) {
    const acts = [];
    A.people.forEach((p) => p.may.concat(p.mayNot).forEach((m) => { if (!acts.some((a) => a.id === m.id)) acts.push(m); }));
    const span = A.people.length + 1;
    const actRow = (act) => h('tr', null,
      h('th', { scope: 'row' }, act.said),
      A.people.map((p) => { const yes = p.may.some((m) => m.id === act.id); return cell(yes, p.name + (yes ? ' may ' : ' may not ') + lower(act.said), p); }));
    const partRow = function (part) {
      const go = h('button.ac-part', { type: 'button', 'data-act': 'access-part', 'data-part': part.of || 'top', onclick: () => openPart(part) },
        Kit.icon(isModel(part) ? 'shapes' : 's-flow', { size: 16 }), h('span', null, part.name), Kit.icon('arrow-right', { size: 14 }));
      return h('tr', null,
        h('th', { scope: 'row' }, go),
        A.people.map((p) => { const yes = part.by.some((b) => b.id === p.id); return cell(yes, p.name + (yes ? ' owns ' : ' does not own ') + part.name, p); }));
    };
    const group = (title, count) => h('tr.ac-group', null, h('th', { scope: 'colgroup', colspan: span }, h('span', null, title), count === null ? null : Kit.count(count)));
    return h('div.k-card.k-card-flush', null, h('table.ac-table', null,
      h('thead', null, h('tr', null, h('td'), A.people.map(personHead))),
      h('tbody', null, group('May decide, of a paused day', acts.length), acts.map(actRow)),
      h('tbody', null, group('Owns', A.owners.length), A.owners.map(partRow))));
  }

  function draw() {
    const A = State.access();
    window.Shell.bar({});
    App.put(S.el, h('div.ac', null,
      h('header.ac-head', null,
        Kit.headline(fmt.plural(A.people.length, 'person', 'people') + ' may decide.', fmt.plural(A.owners.length, 'part') + ', each with an owner.'),
        h('p.t-lead', null, A.note)),
      matrix(A),
      h('p.ac-how', null, Kit.icon('info', { size: 14 }), h('span', null, 'In this demo you can act as either of them: press a name here, or use the person menu.'))));
  }

  App.view('access', {
    title: 'Access',
    icon: 'key-round',
    mount(el) { S.el = el; draw(); },
    update() { draw(); },
    unmount() { S.el = null; },
  });
})();
