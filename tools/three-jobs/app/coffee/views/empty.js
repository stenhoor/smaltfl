// coffee/views/empty.js: the coffee company's other views while it has nothing taken in (COFFEE.md): Pipeline, Data
// model, Outputs, Access, Audit log, Status page and New flow. Each is the product's own furniture with nothing in it
// yet: one picture drawn in dashed lines, three words, and one quiet way back to the folder. Also Search or ask (Ctrl K,
// /): with nothing taken in there is nothing to search, and it says so in the same way.
//
// Hooks for the walkthroughs (data-act): cf-back (the way back to the overview), on every one of them.
(function () {
  'use strict';

  const App = window.App, Kit = window.Kit;
  const h = App.h, s = App.svg;

  const W = 320, H = 180;
  const dash = (el) => { el.setAttribute('class', ((el.getAttribute('class') || '') + ' cf-e-dash').trim()); return el; };
  const card = (x, y, w, hh, cls) => s('rect', { class: cls || 'cf-e-card', x: x, y: y, width: w, height: hh, rx: 8 });
  const line = (x1, y1, x2, y2, cls) => s('line', { class: cls || 'cf-e-line', x1: x1, y1: y1, x2: x2, y2: y2 });

  // Each view's picture: what it will hold, as outlines, the first thing to come dashed.
  const PICTURES = {
    // a canvas of dots, one card dashed where the first flow will stand, a file card faint before it
    pipeline: () => [
      s('pattern', { id: 'cf-e-dots', width: 16, height: 16, patternUnits: 'userSpaceOnUse' }, s('circle', { class: 'cf-e-dot', cx: 2, cy: 2, r: 1 })),
      s('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#cf-e-dots)' }),
      card(36, 66, 76, 48, 'cf-e-ghost'), line(112, 90, 150, 90, 'cf-e-line cf-e-dash'),
      dash(card(150, 56, 132, 68, 'cf-e-card cf-e-first')), s('path', { class: 'cf-e-plus', d: 'M216,82v16M208,90h16' })],
    // kinds as rounded boxes joined, every one an outline
    model: () => [
      dash(card(30, 36, 92, 40)), dash(card(198, 36, 92, 40)), dash(card(114, 112, 92, 40)),
      line(122, 56, 198, 56, 'cf-e-line cf-e-dash'), line(76, 76, 140, 112, 'cf-e-line cf-e-dash'), line(244, 76, 180, 112, 'cf-e-line cf-e-dash')],
    // a table's head and rows, empty
    outputs: () => [card(36, 30, 248, 120, 'cf-e-ghost'), s('rect', { class: 'cf-e-head', x: 36, y: 30, width: 248, height: 24, rx: 8 }),
      [78, 102, 126].map((y) => line(52, y, 268, y, 'cf-e-line cf-e-dash')), [118, 200].map((x) => line(x, 54, x, 150, 'cf-e-line cf-e-dash'))],
    // people as columns, parts as rows: every cell open
    access: () => {
      const out = [];
      [0, 1, 2].forEach((c) => out.push(dash(s('circle', { class: 'cf-e-card', cx: 150 + c * 54, cy: 40, r: 14 }))));
      [0, 1, 2].forEach((r) => { out.push(dash(card(30, 74 + r * 32, 84, 20))); [0, 1, 2].forEach((c) => out.push(s('rect', { class: 'cf-e-cell', x: 140 + c * 54, y: 77 + r * 32, width: 20, height: 14, rx: 4 }))); });
      return out;
    },
    // a timeline with no entries: its rail, its first place hollow
    audit: () => [line(60, 24, 60, 156, 'cf-e-line'), dash(s('circle', { class: 'cf-e-card cf-e-first', cx: 60, cy: 44, r: 8 })), dash(card(84, 32, 196, 24)),
      s('circle', { class: 'cf-e-cell', cx: 60, cy: 92, r: 6 }), card(84, 82, 150, 20, 'cf-e-ghost'), s('circle', { class: 'cf-e-cell', cx: 60, cy: 134, r: 6 }), card(84, 124, 170, 20, 'cf-e-ghost')],
    // a status board: a row of days not yet published
    status: () => [card(30, 36, 260, 108, 'cf-e-ghost'), line(30, 70, 290, 70, 'cf-e-line'),
      [0, 1, 2, 3, 4, 5, 6].map((i) => dash(s('rect', { class: 'cf-e-card', x: 46 + i * 34, y: 90, width: 22, height: 34, rx: 5 })))],
    // a file and a flow card, the arrow between them still to draw
    new: () => [s('path', { class: 'cf-e-card cf-e-first', d: 'M44,48H92L108,64V132H44Z' }), s('path', { class: 'cf-e-line', d: 'M92,48V64H108' }),
      line(122, 90, 176, 90, 'cf-e-line cf-e-dash'), s('path', { class: 'cf-e-line', d: 'M170,84l6,6-6,6' }), dash(card(190, 60, 96, 60))],
    ask: () => [dash(s('circle', { class: 'cf-e-card', cx: 146, cy: 82, r: 34 })), line(170, 106, 200, 136, 'cf-e-line')],
  };

  const SAID = {
    pipeline: 'No flow yet', model: 'No kinds yet', outputs: 'No outputs yet', access: 'No owners yet',
    audit: 'Nothing recorded yet', status: 'Nothing published yet', new: 'Nothing taken in', ask: 'Nothing to search',
  };

  function picture(name) {
    return s('svg', { class: 'cf-e-pic', viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true' }, PICTURES[name]());
  }

  function emptyOf(name, back) {
    return h('div.cf-empty', { 'data-view': name },
      picture(name),
      h('p.cf-e-said', null, SAID[name]),
      back);
  }

  const TITLES = { pipeline: 'Pipeline', model: 'Data model', outputs: 'Outputs', access: 'Access', audit: 'Audit log', status: 'Status page', new: 'New flow' };
  Object.keys(TITLES).forEach(function (name) {
    App.view(name, {
      title: TITLES[name],
      mount(el) {
        App.put(el, emptyOf(name, Kit.link('The folder', { act: 'cf-back', icon: 'folder-open', arrow: true, onClick: () => App.go('overview') })));
      },
    });
  });

  // Search or ask: nothing taken in, nothing to search
  App.sheet('ask', {
    render(el, params, close) {
      App.put(el, Kit.sheet({ title: 'Search or ask', size: 'narrow', close: close,
        body: emptyOf('ask', Kit.link('The folder', { act: 'cf-back', icon: 'folder-open', arrow: true, onClick: () => { close(); App.go('overview'); } })) }));
    },
  });
  const ask = () => { if (!App.route().sheet) App.openSheet('ask'); };
  App.command({ id: 'ask', title: 'Search or ask', keys: 'Ctrl K', run: ask });
  App.command({ id: 'ask.slash', title: 'Search or ask', keys: '/', run: ask });
})();
