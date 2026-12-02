// coffee-search-smoke.cjs: "Search or ask" on the coffee company's page (app/coffee/views/search.js) held as the
// product's bar. One line a case, a summary, exit 1 if any failed.
//
//   node scripts/coffee-search-smoke.cjs [--app DIR]
//
// At 1920x1080 and 390x844, dark and light, scrollbars taking room: Ctrl K (on a phone the top bar's search) opens the
// bar with the focus in its input; nothing past the window's edge; type at the system's sizes and weights. Then, at
// 1920x1080 dark: "tills" lists the four till sources and leaves the theme as it was; "d", "n", "t", "?" typed into
// the bar change nothing behind it; "/" opens it without typing a slash; Down, Down, Enter on "oct 1" closes the bar
// and asks the overview for a file that arrived; Enter on a view goes there; "zzz" says nothing was found; Esc clears,
// then closes and gives the focus back; Ctrl K closes; the rail's field and the Ask tab open it; no page error.
const { chromium } = require('playwright');
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');

const a = process.argv.slice(2);
const at = a.indexOf('--app');
const app = path.resolve(at >= 0 ? a[at + 1] : path.join(__dirname, '../app'));
const PAGE = 'coffee/index.html';
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml' };
const SIZES = [12, 13, 15, 17, 20, 24, 32], WEIGHTS = [400, 500, 600];

function serve(root) {
  const server = http.createServer((req, res) => {
    let u; try { u = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch (e) { res.writeHead(400).end(); return; }
    let f = path.join(root, u);
    if (f !== root && !f.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
    try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); } catch (e) { /* below */ }
    fs.readFile(f, (err, buf) => {
      if (err) { res.writeHead(404).end('Not found'); return; }
      res.writeHead(200, { 'content-type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' });
      res.end(buf);
    });
  });
  return new Promise((r) => server.listen(0, '127.0.0.1', () => r({ server, base: `http://127.0.0.1:${server.address().port}/` })));
}

// What is wrong with the window as it stands (as coffee-smoke.cjs's look: the edge, sizes, weights), for the bar.
const look = ({ w, sizes, weights }) => {
  const wrong = [];
  const name = (e) => e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  const scrollW = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
  const up = (e, test) => { for (let x = e.parentElement; x && x !== document.documentElement; x = x.parentElement) { if (test(getComputedStyle(x))) return true; } return false; };
  const clipped = (e) => up(e, (cs) => /(auto|scroll|hidden|clip)/.test(cs.overflowX));
  const past = [...document.querySelectorAll('.ask *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.height && r.right > w + 1 && r.left < w && !clipped(e); });
  if (scrollW > w + 1 || past.length) wrong.push('past the right edge' + (past.length ? ': ' + past.slice(0, 3).map(name).join(', ') : ''));
  const list = document.querySelector('.ask .ask-list');
  if (list && list.scrollWidth > list.clientWidth + 1) wrong.push('the list is too wide for the bar by ' + (list.scrollWidth - list.clientWidth) + ' px');
  const badSize = new Map(), badWeight = new Map();
  const bar = document.querySelector('.ask');
  if (!bar) return ['no bar'];
  const tw = document.createTreeWalker(bar, NodeFilter.SHOW_TEXT);
  while (tw.nextNode()) {
    const t = tw.currentNode, el = t.parentElement;
    if (!el || !t.textContent.trim() || el.closest('svg')) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || !el.getClientRects().length) continue;
    const size = Math.round(parseFloat(cs.fontSize) * 2) / 2, weight = +cs.fontWeight;
    const label = size === 11 && /Martian Mono/.test(cs.fontFamily);
    if (!sizes.includes(size) && !label && !badSize.has(size)) badSize.set(size, name(el) + ' “' + t.textContent.trim().slice(0, 24) + '”');
    if (!weights.includes(weight) && !badWeight.has(weight)) badWeight.set(weight, name(el) + ' “' + t.textContent.trim().slice(0, 24) + '”');
  }
  badSize.forEach((who, s) => wrong.push('text at ' + s + ' px: ' + who));
  badWeight.forEach((who, s) => wrong.push('text at weight ' + s + ': ' + who));
  return wrong;
};

(async () => {
  const { server, base } = await serve(app);
  const tally = { ok: 0, failed: 0 };
  const say = (label, wrong) => { if (wrong.length) { tally.failed++; console.log('FAIL  ' + label); wrong.forEach((x) => console.log('        ' + x)); } else { tally.ok++; console.log('ok    ' + label); } };
  const errorsOf = (page) => { const errs = []; page.on('pageerror', (e) => errs.push('page error: ' + String(e.message || e).slice(0, 160))); page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.|net::ERR_/.test(m.text())) errs.push('console: ' + m.text().slice(0, 160)); }); return errs; };
  const settle = async (page) => { await page.waitForSelector('.cf, .cf-empty', { timeout: 10000 }); await page.waitForFunction(() => !document.querySelector('.cf-file[aria-busy]')); await page.waitForTimeout(250); };
  const isOpen = (page) => page.evaluate(() => !!document.querySelector('.ask [data-act=ask-input]'));
  const focused = (page) => page.evaluate(() => !!document.activeElement && document.activeElement.matches('[data-act=ask-input]'));
  const behind = (page) => page.evaluate(() => ({ theme: document.documentElement.getAttribute('data-theme'), view: App.route().view, sheet: App.route().sheet || null }));
  const rows = (page) => page.evaluate(() => [...document.querySelectorAll('.ask [data-act=ask-row]')].map((r) => ({ kind: r.dataset.kind, id: r.dataset.id })));
  const settled = (page) => page.waitForFunction(() => !document.querySelector('.ask'), null, { timeout: 3000 }).then(() => true, () => false);
  let browser;
  try {
    browser = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
    for (const [w, hh] of [[1920, 1080], [390, 844]]) for (const scheme of ['dark', 'light']) {
      const ctx = await browser.newContext({ viewport: { width: w, height: hh }, colorScheme: scheme, isMobile: w < 500, hasTouch: w < 500 });
      const page = await ctx.newPage(); const errs = errorsOf(page);
      await page.goto(base + PAGE + '#start', { waitUntil: 'load' }); await settle(page);
      if (w < 500) await page.click('[data-act=top-ask]'); else await page.keyboard.press('Control+k');
      await page.waitForTimeout(350);
      const wrong = [];
      if (!(await isOpen(page))) wrong.push('the bar did not open');
      else if (!(await focused(page))) wrong.push('the focus is not in the input');
      if (!wrong.length) {
        wrong.push(...(await page.evaluate(look, { w, sizes: SIZES, weights: WEIGHTS })));
        await page.keyboard.type('oct 1'); await page.waitForTimeout(200);
        wrong.push(...(await page.evaluate(look, { w, sizes: SIZES, weights: WEIGHTS })).map((x) => 'typed: ' + x));
      }
      say(`opens     ${(w + 'x' + hh).padEnd(9)} ${scheme.padEnd(5)} (${w < 500 ? 'top bar' : 'Ctrl K'}), focus in the input, within the window and the type system`, errs.concat(wrong));
      await ctx.close();
    }

    const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, colorScheme: 'dark' });
    const page = await ctx.newPage(); const errs = errorsOf(page);
    await page.goto(base + PAGE + '#start', { waitUntil: 'load' }); await settle(page);
    await page.evaluate(() => { window.__opened = []; App.on('cf:open', (o) => window.__opened.push(o && o.file)); });
    const before = await behind(page);

    // tills: the till sources, the theme untouched
    await page.keyboard.press('Control+k'); await page.waitForTimeout(250);
    await page.keyboard.type('tills'); await page.waitForTimeout(250);
    let r = await rows(page), now = await behind(page);
    const tills = r.filter((x) => x.kind === 'source').map((x) => x.id).sort().join(',');
    say('"tills" lists the three till sources and the tills by hour, and leaves the theme as it was', (tills === 'pos_americas,pos_apac,pos_europe,pos_hourly' ? [] : ['sources: ' + tills])
      .concat(now.theme === before.theme ? [] : ['the theme went from ' + before.theme + ' to ' + now.theme]).concat(await isOpen(page) ? [] : ['the bar closed']));

    // the page's shortcuts never hear a key typed into the bar
    await page.fill('[data-act=ask-input]', '');
    for (const k of ['d', 'n', 't', '?']) await page.keyboard.type(k);
    await page.waitForTimeout(250);
    now = await behind(page);
    const typed = await page.inputValue('[data-act=ask-input]');
    say('"d", "n", "t", "?" typed into the bar change nothing behind it', [].concat(now.view === 'overview' ? [] : ['the view is ' + now.view], now.sheet ? ['a sheet opened: ' + now.sheet] : [],
      now.theme === before.theme ? [] : ['the theme changed'], typed === 'dnt?' ? [] : ['the input says “' + typed + '”'], await focused(page) ? [] : ['the focus left the input']));

    // a press on a row keeps the focus in the input; Tab stays inside
    await page.fill('[data-act=ask-input]', ''); await page.keyboard.type('x'); await page.keyboard.press('Backspace'); await page.waitForTimeout(150);
    await page.dispatchEvent('.ask [data-act=ask-row][data-kind=view]', 'mousedown');
    await page.keyboard.press('Tab'); await page.keyboard.press('Shift+Tab'); await page.waitForTimeout(100);
    say('a press on a row and Tab keep the focus in the input', await focused(page) ? [] : ['the focus is on ' + (await page.evaluate(() => document.activeElement && document.activeElement.outerHTML.slice(0, 80)))]);

    // Esc clears, then closes, and the focus goes back
    await page.keyboard.type('tills'); await page.keyboard.press('Escape'); await page.waitForTimeout(100);
    const cleared = (await isOpen(page)) && (await page.inputValue('[data-act=ask-input]')) === '';
    await page.keyboard.press('Escape');
    const closed = await settled(page);
    say('Esc clears the text, then closes', [].concat(cleared ? [] : ['the first Esc did not clear the text'], closed ? [] : ['the second Esc did not close']));

    const tile = await page.$('[data-act=cf-tile]');
    if (tile) await tile.focus();
    const was = await page.evaluate(() => document.activeElement && (document.activeElement.dataset.file || document.activeElement.tagName));
    await page.keyboard.press('Control+k'); await page.waitForTimeout(250);
    await page.keyboard.press('Escape'); await settled(page);
    const back = await page.evaluate(() => document.activeElement && (document.activeElement.dataset.file || document.activeElement.tagName));
    say('the focus goes back to where it was when the bar closes', back === was && back !== 'BODY' ? [] : ['it was on ' + was + ', it is on ' + back]);

    // "/" opens it and types no slash; Ctrl K closes it
    await page.evaluate(() => document.activeElement && document.activeElement.blur());
    await page.keyboard.press('/'); await page.waitForTimeout(250);
    const slashOpen = await isOpen(page), slashText = slashOpen ? await page.inputValue('[data-act=ask-input]') : null;
    await page.keyboard.press('Control+k');
    const kClosed = await settled(page);
    say('"/" opens the bar with nothing typed into it', [].concat(slashOpen ? [] : ['it did not open'], slashText ? ['the input says “' + slashText + '”'] : []));
    say('Ctrl K closes the bar', kClosed ? [] : ['it stayed open']);

    // Down, Down, Enter on "oct 1"
    await page.keyboard.press('Control+k'); await page.waitForTimeout(250);
    await page.keyboard.type('oct 1'); await page.waitForTimeout(200);
    r = await rows(page);
    await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown');
    const on = await page.evaluate(() => { const x = document.querySelector('.ask [aria-selected=true]'); return x ? { kind: x.dataset.kind, id: x.dataset.id } : null; });
    await page.keyboard.press('Enter');
    const gone = await settled(page); await page.waitForTimeout(250);
    const got = await page.evaluate(() => ({ opened: window.__opened.slice(), arrived: State.arrived().map((f) => f.name), view: App.route().view, open: (document.querySelector('.cf-file-name') || {}).textContent || null }));
    const file = got.opened[got.opened.length - 1];
    say('Down, Down, Enter on "oct 1" closes the bar and opens a file that arrived on the overview', [].concat(gone ? [] : ['the bar stayed open'],
      on && on.kind === 'file' ? [] : ['the row the keys were on: ' + JSON.stringify(on)], file && got.arrived.includes(file) ? [] : ['cf:open: ' + JSON.stringify(got.opened)],
      file && on && file === on.id ? [] : ['opened ' + file + ', the row was ' + (on && on.id)], got.view === 'overview' ? [] : ['the view is ' + got.view],
      r.every((x) => x.kind !== 'file' || /2025-10-01/.test(x.id)) ? [] : ['a file of another day is listed']));

    // Enter on a view goes there
    await page.keyboard.press('Control+k'); await page.waitForTimeout(250);
    await page.keyboard.type('pipeline'); await page.waitForTimeout(200);
    const first = await page.evaluate(() => { const x = document.querySelector('.ask [aria-selected=true]'); return x ? x.dataset.kind + ':' + x.dataset.id : null; });
    await page.keyboard.press('Enter'); await settled(page); await page.waitForTimeout(250);
    let v = await behind(page);
    say('Enter on a view\'s row goes there', [].concat(first === 'view:pipeline' ? [] : ['the first row is ' + first], v.view === 'pipeline' ? [] : ['the view is ' + v.view]));

    // a source opens its first waiting file
    await page.keyboard.press('Control+k'); await page.waitForTimeout(250);
    await page.keyboard.type('online shop'); await page.waitForTimeout(200);
    await page.keyboard.press('Enter'); await settled(page); await page.waitForTimeout(250);
    const last = await page.evaluate(() => ({ file: window.__opened[window.__opened.length - 1], view: App.route().view }));
    say('Enter on a source opens its first waiting file on the overview', /^web_orders_/.test(last.file || '') && last.view === 'overview' ? [] : [JSON.stringify(last)]);

    // nothing found
    await page.keyboard.press('Control+k'); await page.waitForTimeout(250);
    await page.keyboard.type('zzz'); await page.waitForTimeout(200);
    const none = await page.evaluate(() => ({ rows: document.querySelectorAll('.ask [data-act=ask-row]').length, said: (document.querySelector('.ask .ask-none') || {}).textContent || '' }));
    say('"zzz" shows that nothing was found, in three words', none.rows === 0 && none.said.trim() === 'Nothing found' ? [] : [JSON.stringify(none)]);
    // a file's bar is the folder's own: none for a source's first file; from its second, each against its largest so far
    const barsOf = () => page.evaluate(() => [...document.querySelectorAll('.ask [data-act=ask-row][data-kind=file] .cfs-rows-bar')].map((b) => (b.hasAttribute('data-none') ? 'none' : ((b.querySelector('i') || {}).style || {}).width || '')));
    await page.keyboard.press('Control+a'); await page.keyboard.type('apac'); await page.waitForTimeout(300);
    const firstBars = await barsOf();
    await page.evaluate(() => State.advance()); await page.waitForTimeout(300);
    await page.keyboard.press('Control+a'); await page.keyboard.type('apac'); await page.waitForTimeout(300);
    const nextBars = await barsOf();
    say('a file’s bar in the search is the folder’s: none for a first file, then each against its source’s largest so far',
      firstBars.length === 1 && firstBars[0] === 'none' && nextBars.length === 2 && nextBars.some((x) => parseFloat(x) === 100) && nextBars.some((x) => /%$/.test(x) && parseFloat(x) < 100) ? [] : [JSON.stringify({ firstBars, nextBars })]);
    await page.keyboard.press('Control+k'); await settled(page);

    // the frame's own ways in: the rail's field
    await page.click('[data-act=ask]'); await page.waitForTimeout(250);
    say('the rail\'s "Search or ask" opens the bar with the focus in the input', (await isOpen(page)) && (await focused(page)) ? [] : ['open ' + (await isOpen(page)) + ', focus ' + (await focused(page))]);
    await page.mouse.click(5, 1070); const outside = await settled(page);
    say('a press outside closes the bar', outside ? [] : ['it stayed open']);
    say('no page error', errs);
    await ctx.close();

    // the Ask tab on a phone
    const pctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'dark', isMobile: true, hasTouch: true });
    const pp = await pctx.newPage(); const perrs = errorsOf(pp);
    await pp.goto(base + PAGE + '#start', { waitUntil: 'load' }); await settle(pp);
    await pp.click('[data-act=tab-ask]'); await pp.waitForTimeout(300);
    say('the Ask tab opens the bar on a phone', perrs.concat((await isOpen(pp)) && (await focused(pp)) ? [] : ['open ' + (await isOpen(pp)) + ', focus ' + (await focused(pp))]));
    await pctx.close();
  } catch (e) {
    tally.failed++; console.log('FAIL  the run stopped: ' + (e && e.message ? e.message.split('\n')[0] : e));
  } finally {
    if (browser) await browser.close();
    server.close();
  }
  console.log(`\n${tally.ok} passed, ${tally.failed} failed`);
  process.exit(tally.failed ? 1 : 0);
})();
