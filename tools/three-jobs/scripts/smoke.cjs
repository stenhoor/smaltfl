// smoke.cjs: go through the whole prototype once and say what is broken. One line a case, a summary, exit 1 if any failed.
//
//   node scripts/smoke.cjs [--only view,view] [--scenario name] [--shots DIR] [--app DIR] [--page index.html]
//
// For every scenario (State.scenarios()), in each of three windows (1440x900 light, 1440x900 dark, 390x844 light):
//   every view the frame knows or someone registered (Shell.views, App.views()): go there and wait until it is still;
//   then, where they are registered, the panel on a file (App.openPanel({ kind: 'file', id: State.files()[0].id }),
//   from Overview and from Pipeline) and the decide sheet where a day waits.
// A case fails on: a page error (a view that throws is one: core.js reports it to the console), a view the host marks
//   data-error, a missing file, anything reaching past the window's right edge (or a page, a panel or a sheet that
//   scrolls sideways inside the frame), a text size outside 12, 13, 15, 17, 20, 24 and 32 px or a weight outside
//   400, 500 and 600 (text inside an SVG aside).
// A view nobody built yet (its host carries data-missing) is skipped, and counted.
//
//   --only overview,pipeline   these cases only: view names, and "panel" and "sheet" for the two that follow the views
//   --scenario today-empty     one scenario
//   --shots DIR                a screenshot of every case, DIR/<scenario>.<window>.<case>.png
//   --app DIR, --page FILE     another copy of the app (default ../app beside this script), another page of it
//
// It serves the app over http on a free port, as walk.cjs does (the server is the same).
'use strict';
const { chromium } = require('playwright');
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.txt': 'text/plain; charset=utf-8' };

const WINDOWS = [
  { id: '1440-light', w: 1440, h: 900, scheme: 'light' },
  { id: '1440-dark', w: 1440, h: 900, scheme: 'dark' },
  { id: '390-light', w: 390, h: 844, scheme: 'light' },
];
const SIZES = [12, 13, 15, 17, 20, 24, 32], WEIGHTS = [400, 500, 600];

function serve(root, missing) {
  const server = http.createServer((req, res) => {
    let u; try { u = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch (e) { res.writeHead(400).end(); return; }
    let f = path.join(root, u);
    if (f !== root && !f.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
    try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); } catch (e) { /* answered below */ }
    fs.readFile(f, (err, buf) => {
      if (err) { if (u !== '/favicon.ico') missing.push(u); res.writeHead(404).end('Not found'); return; }
      res.writeHead(200, { 'content-type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' });
      res.end(buf);
    });
  });
  return new Promise((r) => server.listen(0, '127.0.0.1', () => r({ server, base: `http://127.0.0.1:${server.address().port}/` })));
}

// What is wrong with the window as it stands now: run in the page, returns sentences (none when all is well).
const look = ({ w, sizes, weights }) => {
  const wrong = [];
  const name = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  const view = document.getElementById('sh-view');
  if (view && view.hasAttribute('data-error')) wrong.push('the view could not be drawn (data-error)');

  // Past the window's right edge. Under phone emulation the window grows with an overflow, so w is the measure.
  const scrollW = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
  const clipped = (e) => { for (let a = e.parentElement; a && a !== document.documentElement; a = a.parentElement) { if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(a).overflowX)) return true; } return false; };
  // (What is fixed to the window only follows it when something else has made the page wider: it is not the cause.)
  const past = [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.height && r.right > w + 1 && r.left < w && !clipped(e) && !(scrollW > w + 1 && getComputedStyle(e).position === 'fixed'); });
  if (scrollW > w + 1 || past.length) wrong.push('past the right edge' + (scrollW > w + 1 ? ' (the page is ' + scrollW + ' px wide)' : '') + (past.length ? ': ' + past.slice(0, 3).map(name).join(', ') : ''));
  // The frame's hosts clip what is too wide for them, so ask each one. A canvas is wider than its window by design.
  [['view', view, view && view.getAttribute('data-mode') !== 'canvas'], ['panel', document.getElementById('sh-panel'), true], ['sheet', document.getElementById('sh-sheet'), true]].forEach(([what, el, ask]) => {
    if (!el || !ask || !el.getClientRects().length || el.scrollWidth <= el.clientWidth + 1) return;
    const edge = el.getBoundingClientRect().left + el.clientLeft + el.clientWidth;
    const who = [...el.querySelectorAll('*')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > edge + 1 && !e.closest('svg') && ![...e.children].some((c) => c.getBoundingClientRect().right > edge + 1); });
    wrong.push('the ' + what + ' is too wide for its place by ' + (el.scrollWidth - el.clientWidth) + ' px' + (who.length ? ': ' + who.slice(0, 3).map(name).join(', ') : ''));
  });

  // Type: every text on the page that is drawn, outside drawings.
  const badSize = new Map(), badWeight = new Map();
  const judge = (el, sample) => {
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || !el.getClientRects().length) return;
    const size = Math.round(parseFloat(cs.fontSize) * 2) / 2, weight = +cs.fontWeight;
    if (!sizes.includes(size) && !badSize.has(size)) badSize.set(size, name(el) + ' “' + sample.trim().slice(0, 24) + '”');
    if (!weights.includes(weight) && !badWeight.has(weight)) badWeight.set(weight, name(el) + ' “' + sample.trim().slice(0, 24) + '”');
  };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const t = walker.currentNode, el = t.parentElement;
    if (!el || !t.textContent.trim() || el.closest('svg, script, style, noscript, template')) continue;
    judge(el, t.textContent);
  }
  document.querySelectorAll('input, textarea, select').forEach((el) => judge(el, el.value || el.getAttribute('placeholder') || el.tagName));
  badSize.forEach((who, size) => wrong.push('text at ' + size + ' px: ' + who));
  badWeight.forEach((who, weight) => wrong.push('text at weight ' + weight + ': ' + who));
  return wrong;
};

(async () => {
  const a = process.argv.slice(2);
  const take = (k, d) => { const i = a.indexOf(k); if (i < 0) return d; const v = a[i + 1]; a.splice(i, 2); return v; };
  const app = path.resolve(take('--app', path.join(__dirname, '../app'))), file = take('--page', 'index.html');
  const only = (take('--only', '') || '').split(',').map((s) => s.trim()).filter(Boolean);
  const oneScenario = take('--scenario', ''), shots = take('--shots', '');
  if (a.length) { console.error('usage: smoke.cjs [--only view,view] [--scenario name] [--shots DIR] [--app DIR] [--page FILE]'); process.exit(2); }
  if (shots) fs.mkdirSync(path.resolve(shots), { recursive: true });
  const wanted = (what) => !only.length || only.includes(what);

  const missing = [];
  const { server, base } = await serve(app, missing);
  const browser = await chromium.launch();
  const tally = { ok: 0, failed: 0, skipped: 0 };
  const failures = [];

  for (const win of WINDOWS) {
    const ctx = await browser.newContext({ viewport: { width: win.w, height: win.h }, colorScheme: win.scheme, hasTouch: win.w < 600, isMobile: win.w < 600, locale: 'en-US', timezoneId: 'UTC' });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e.message).split('\n')[0]));
    page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text().split('\n')[0].slice(0, 200)); });

    const still = async (ms = 120) => {
      await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
      await page.waitForTimeout(ms);
      await page.evaluate(() => Promise.race([Promise.all(document.getAnimations().filter((x) => x.effect && x.effect.getComputedTiming().iterations !== Infinity).map((x) => x.finished.catch(() => {}))), new Promise((r) => setTimeout(r, 1500))])).catch(() => {});
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))).catch(() => {});
    };
    const open = async (scenario) => { await page.goto('about:blank'); await page.goto(base + file + '#' + scenario, { waitUntil: 'load' }); await still(300); };

    // One case: what was done raised no error, asked for no missing file, and the window looks right.
    // A view nobody built yet is skipped, unless the frame itself is wrong around its empty place.
    const judge = async (scenario, what, notBuilt) => {
      const label = `${scenario.padEnd(15)} ${win.id.padEnd(10)} ${what}`;
      const wrong = await page.evaluate(look, { w: win.w, sizes: SIZES, weights: WEIGHTS }).catch((e) => ['the page could not be read: ' + String(e.message).split('\n')[0]]);
      [...new Set(errors)].slice(0, 3).forEach((e) => wrong.unshift('page error: ' + e));
      [...new Set(missing)].forEach((u) => wrong.unshift('missing file: ' + u));
      errors.length = 0; missing.length = 0;
      if (shots) await page.screenshot({ path: path.join(path.resolve(shots), `${scenario}.${win.id}.${what.replace(/[^a-z0-9]+/gi, '-')}.png`) }).catch(() => {});
      if (wrong.length) { tally.failed++; failures.push(label); console.log('FAIL  ' + label + (notBuilt ? '  (not built yet; the frame around it)' : '') + '\n        ' + wrong.join('\n        ')); }
      else if (notBuilt) { tally.skipped++; console.log('skip  ' + label + '  (not built yet)'); }
      else { tally.ok++; console.log('ok    ' + label); }
    };

    await open(oneScenario || 'today-empty');
    const ready = await page.evaluate(() => !!(window.App && window.State && window.Shell)).catch(() => false);
    if (!ready) { console.log('FAIL  the page did not start (no App, State or Shell): ' + errors.slice(0, 3).join(' | ')); tally.failed++; failures.push('start, ' + win.id); await ctx.close(); continue; }
    const scenarios = oneScenario ? [oneScenario] : await page.evaluate(() => State.scenarios().map((s) => s.id));

    for (const scenario of scenarios) {
      await open(scenario);
      const started = await page.evaluate(() => State.scenario().id).catch(() => '');
      if (started !== scenario) { tally.failed++; failures.push(scenario + ' ' + win.id); console.log(`FAIL  ${scenario.padEnd(15)} ${win.id.padEnd(10)} the scenario did not start` + (errors.length ? ': ' + errors[0] : '')); errors.length = 0; continue; }
      const views = await page.evaluate(() => [...new Set(Shell.views.map((v) => v.name).concat(App.views().map((v) => v.name)))]);
      const built = (view) => page.evaluate((v) => !!App.view(v), view);
      const go = async (view) => { await page.evaluate((v) => App.go(v), view); await still(); };

      for (const view of views.filter(wanted)) {
        await go(view);
        const notBuilt = await page.evaluate(() => document.getElementById('sh-view').hasAttribute('data-missing'));
        await judge(scenario, view, notBuilt);
      }

      // The panel on a file, beside a page and over the canvas.
      if (wanted('panel') && await page.evaluate(() => !!App.panel('file'))) {
        for (const from of ['overview', 'pipeline']) {
          if (!(await built(from))) continue;
          await go(from);
          await page.evaluate(() => App.openPanel({ kind: 'file', id: State.files()[0].id }));
          await still(300);
          await judge(scenario, 'panel on a file, from ' + from);
          await page.evaluate(() => App.closePanel());
          await still();
        }
      }

      // The decision, where a day waits.
      if (wanted('sheet') && await page.evaluate(() => !!App.sheet('decide') && State.waiting().length > 0)) {
        await go(await built('overview') ? 'overview' : views[0]);
        await page.evaluate(() => { App.openSheet('decide', { date: State.waiting()[0].d }); });
        await still(300);
        await judge(scenario, 'decide sheet');
        await page.evaluate(() => App.closeSheet());
        await still();
      }
    }
    await ctx.close();
  }

  await browser.close(); server.close();
  const n = tally.ok + tally.failed + tally.skipped;
  console.log(`\n${n} cases: ${tally.ok} ok, ${tally.failed} failed, ${tally.skipped} skipped (not built yet)`);
  if (failures.length) console.log('failed:\n  ' + failures.join('\n  '));
  process.exit(tally.failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
