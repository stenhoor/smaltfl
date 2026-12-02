// A smoke test of the runtime in a real browser: core.js with state.js and data.js, on a page of four small test
// views. It checks what no Node test can: mounting, the back and forward buttons, the panel, a sheet and its promise,
// keys, toasts, a redraw on a change of the data, and another scenario by the address.
//   node tools/three-jobs/scripts/core-smoke.cjs
// Needs playwright (as vxkit.cjs does). One line a check; exit 0 when all pass.
'use strict';
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const { chromium } = require('playwright');

const JS = path.join(__dirname, '..', 'app', 'js');

// The page: the shell's four hosts, and views that draw the least that shows the contract at work.
const PAGE = `<!doctype html>
<html><head><meta charset="utf-8"><title>core smoke</title></head>
<body>
<main id="view"></main><aside id="panel"></aside><div id="sheet"></div><div id="toasts"></div>
<script src="/js/data.js"></script>
<script src="/js/core.js"></script>
<script src="/js/state.js"></script>
<script>
  const { h, svg } = App;
  window.log = [];
  App.view('overview', {
    title: 'Overview',
    mount(el) {
      const v = State.verdict();
      App.put(el, h('h1#line', null, v.line),
        v.action ? h('button#decide.btn.primary', { onclick: () => App.openSheet(v.action.sheet, v.action.params).then((r) => log.push('sheet:' + JSON.stringify(r))) }, v.action.label) : null,
        h('button#to-pipeline', { onclick: () => App.go('pipeline', { date: State.today().d }) }, 'Pipeline'),
        svg('svg', { viewBox: '0 0 10 10', width: 10, height: 10 }, svg('circle', { cx: 5, cy: 5, r: 4, class: 'dot' })));
      App.watch('hover', (x) => log.push('hover:' + x));        // dropped when the view leaves
    },
  });
  App.view('pipeline', {
    title: 'Pipeline',
    mount(el, params) {
      const c = State.canvas('top', params.date);
      App.put(el, h('h1', null, 'Pipeline ' + params.date),
        h('ul', null, c.nodes.slice(0, 8).map((n) => h('li', { 'data-id': n.id, class: { cause: n.role === 'cause' }, onclick: () => App.openPanel({ kind: n.kind, id: n.id, date: params.date }) }, n.title))));
    },
    update(params, change) { log.push('update pipeline ' + (change ? change.type : 'params')); },
  });
  App.panel('file', { render(el, s) { App.put(el, h('h2', null, State.file(s.id, s.date).name)); } });
  App.panel('flow', { render(el, s) { App.put(el, h('h2', null, 'flow ' + s.id)); } });
  App.sheet('decide', {
    render(el, params, close) {
      const day = State.day(params.date);
      App.put(el, h('h2', null, 'Decide ' + day.label), day.choices.map((c) => h('button', {
        'data-choice': c.choice, autofocus: c.recommended ? true : null,
        onclick: () => { const r = State.decide({ date: params.date, choice: c.choice, from: c.from, reason: c.why || 'because' }); App.toast(r.toast, { undo: () => State.undo(r.undoToken) }); close(r.choice); },
      }, c.label)));
    },
  });
  App.command({ id: 'palette', title: 'Search or ask', keys: 'Ctrl K', run() { log.push('cmd palette'); } });
  App.start({ view: document.getElementById('view'), panel: document.getElementById('panel'), sheet: document.getElementById('sheet'), toasts: document.getElementById('toasts') });
  App.view('late', { title: 'Late', mount(el) { App.put(el, h('h1#late', null, 'registered after start')); } });
</script>
</body></html>`;

(async () => {
  const server = http.createServer((req, res) => {
    const url = req.url.split('?')[0];
    if (url === '/') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(PAGE); return; }
    if (!url.startsWith('/js/')) { res.writeHead(204); res.end(); return; }
    fs.readFile(path.join(JS, path.basename(url)), (err, buf) => { res.writeHead(err ? 404 : 200, { 'content-type': 'text/javascript; charset=utf-8' }); res.end(err ? '' : buf); });
  }).listen(0);
  const base = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  let failed = 0;
  const check = (name, ok, more) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${more ? `: ${more}` : ''}`); if (!ok) failed += 1; };
  const attr = (sel, name) => page.getAttribute(sel, name);
  const soon = (fn) => page.evaluate((src) => new Promise((r) => setTimeout(() => r((0, eval)(src)()), 30)), fn.toString());

  await page.goto(`${base}#today-empty`);
  check('the landing view is mounted with the verdict', (await page.textContent('#line')).startsWith('Wed Mar 27 is paused'), await page.textContent('#line'));
  check('the view host says which view', await attr('#view', 'data-view') === 'overview');
  check('svg() makes SVG elements', await page.evaluate(() => document.querySelector('circle.dot') instanceof SVGCircleElement));
  await page.click('#to-pipeline');
  check('App.go mounts the view with its params', (await page.textContent('#view h1')) === 'Pipeline 2024-03-27');
  check('the address still carries only the scenario', page.url() === `${base}#today-empty`);
  await page.click('li[data-id="flow:feeds"]');
  check('a panel opens beside the view', await attr('#panel', 'data-open') === '' && await attr('#panel', 'data-kind') === 'flow' && (await page.textContent('#panel h2')) === 'flow flow:feeds');
  check('the cause of the hold carries its role', await page.evaluate(() => document.querySelector('li[data-id="flow:feeds"]').className === 'cause'));
  await page.click('li[data-id="control_catalog"]');
  check('another subject takes the panel’s place', (await page.textContent('#panel h2')) === 'Control catalogue');
  await page.goBack();
  check('the back button closes the panel', await attr('#panel', 'data-open') === null && (await page.evaluate(() => App.route().view)) === 'pipeline');
  await page.goBack();
  check('the back button returns to the landing view', await attr('#view', 'data-view') === 'overview');
  await page.goForward();
  check('the forward button goes on again', await attr('#view', 'data-view') === 'pipeline');
  await page.evaluate(() => App.back());
  check('App.back() is the back button', await attr('#view', 'data-view') === 'overview');
  await page.keyboard.press('Control+k');
  check('a command runs on its keys', await page.evaluate(() => log.includes('cmd palette')));
  await page.click('#decide');
  check('a sheet opens, and the recommended choice has the focus', await attr('#sheet', 'data-open') === '' && await page.evaluate(() => document.activeElement.getAttribute('data-choice') === 'keep'));
  await page.keyboard.press('Escape');
  check('Escape closes the sheet; its promise settles with nothing', await attr('#sheet', 'data-open') === null && await soon(() => log.includes('sheet:undefined')));
  check('focus goes back to what opened it', await page.evaluate(() => document.activeElement.id === 'decide'));
  await page.click('#decide');
  await page.click('#sheet button[data-choice="keep"]');
  await page.waitForFunction(() => document.querySelector('#line').textContent.includes('is not published'));
  check('a decision redraws the view, with no listener in the view', true, await page.textContent('#line'));
  check('the sheet closed with its result', await page.evaluate(() => log.includes('sheet:"keep"')) && await attr('#sheet', 'data-open') === null);
  check('a toast with an undo is on the page', (await page.textContent('#toasts .toast-text')).includes('is not published') && await page.isVisible('#toasts .toast-undo'));
  await page.click('#toasts .toast-undo');
  await page.waitForFunction(() => document.querySelector('#line').textContent.includes('is paused'));
  check('undo takes the decision back, and the page follows', true, await page.textContent('#line'));
  await page.evaluate(() => { App.go('pipeline', { date: '2024-03-27' }); State.advance(); });
  check('a view with update() is updated, not mounted again', await soon(() => log[log.length - 1] === 'update pipeline advance'));
  check('a watch made in a view that left is gone', await page.evaluate(() => { App.set('hover', 'a'); return !log.includes('hover:a'); }));
  await page.evaluate(() => App.go('late'));
  check('a view registered after start is drawn', (await page.textContent('#late')) === 'registered after start');
  await page.evaluate(() => App.go('nowhere'));
  check('a view nobody registered leaves its host empty, and says so', await attr('#view', 'data-missing') === '' && await page.evaluate(() => document.getElementById('view').childNodes.length === 0));
  await page.evaluate(() => { location.hash = 'month-end'; });
  await page.waitForFunction(() => document.querySelector('#line') && document.querySelector('#line').textContent.includes('still waits'));
  check('another scenario by the address: the data and the page start again', (await page.evaluate(() => State.scenario().id)) === 'month-end' && await attr('#view', 'data-view') === 'overview', await page.textContent('#line'));
  await page.evaluate(() => App.setScenario('today-rule'));
  await page.waitForFunction(() => document.querySelector('#line').textContent.includes('went out on its own'));
  check('App.setScenario writes the address', page.url() === `${base}#today-rule`);
  await page.reload();
  check('a reload opens the scenario on its landing view', (await page.textContent('#line')).includes('Fri Mar 22 went out on its own') && (await page.evaluate(() => App.route().view)) === 'overview');
  check('no page errors', errs.length === 0, errs.join(' | '));
  await browser.close();
  server.close();
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
