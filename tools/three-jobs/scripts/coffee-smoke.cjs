// coffee-smoke.cjs: the coffee company's page (app/coffee/index.html, COFFEE.md) held as Larkspur's is. One line a case,
// a summary, exit 1 if any failed.
//
//   node scripts/coffee-smoke.cjs [--app DIR]
//
// At 3440x1270, 1920x1080, 1410x990, 1366x768 and 390x844, dark and light, with scrollbars hidden and with scrollbars
// that take room (as a Windows browser draws them): no page error; nothing past the window's edge, and no host too wide
// for its place; text at 12, 13, 15, 17, 20, 24 or 32 px (the label face may stand at 11) and weights 400, 500, 600; one
// filled button on the overview; no sentence at rest but the headline (a visible run of seven words or more, counted
// as smoke.cjs counts them); every file that has arrived a tile, none taken in; data marks 3:1 against their ground and
// text 4.5:1. Then, at 1920x1080 dark: a press on another tile opens it; Take it in takes its source and opens the next
// file waiting; Next brings Thu Oct 2's files (a second column); every other view draws its empty state with no error;
// the menu at the rail's top left goes to Larkspur and back; the toast after a take says "not checked"; no file has a
// bar on the first morning and each has one against its source's largest once a second file comes; web orders' first
// rows are read whole; after thirteen mornings the folder marks the file that did not come and the files with no rows,
// and a source's key is its first file's on every later file; a file past the first fortnight opens as a picture; after Next the
// open file is one that just arrived and its column says NEW. The folder over days: over the first fourteen mornings at
// 3440, 1920, 1410 and 1366 it never scrolls sideways (scrollbars hidden and taking room) and every source's name is in
// view; after thirty at 1410 and thirteen on the phone the names stay and no tile is cut at their edge; no two labels
// of the day head touch. The colours with jobs: a waiting tile's stroke, a taken tile's fill and an amber chip are
// three colours, the amber on Tills, Europe and not on Tills, Americas. The open file: unit_price names 3 and 719; Take
// it in within 160 px of the name at 3440 and in view on the phone after a press on a tile. The keyboard: the arrows
// move across the tiles, one tab stop, and after a take the focus is on the opened file's tile. Last: nothing in
// app/coffee/ names what is planted where.
const { chromium } = require('playwright');
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');

const a = process.argv.slice(2);
const at = a.indexOf('--app');
const app = path.resolve(at >= 0 ? a[at + 1] : path.join(__dirname, '../app'));
const PAGE = 'coffee/index.html';
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml' };
const SIZES = [12, 13, 15, 17, 20, 24, 32], WEIGHTS = [400, 500, 600];
const WINDOWS = [[3440, 1270], [1920, 1080], [1410, 990], [1366, 768], [390, 844]];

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

// What is wrong with the window as it stands: run in the page (as smoke.cjs's look, for this page).
const look = ({ w, sizes, weights, home }) => {
  const wrong = [];
  const name = (e) => e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  const view = document.getElementById('sh-view');
  if (view && view.hasAttribute('data-error')) wrong.push('the view could not be drawn');
  if (view && view.hasAttribute('data-missing')) wrong.push('the view is not built');
  const scrollW = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
  const up = (e, test) => { for (let x = e.parentElement; x && x !== document.documentElement; x = x.parentElement) { if (test(getComputedStyle(x))) return true; } return false; };
  const clipped = (e) => up(e, (cs) => /(auto|scroll|hidden|clip)/.test(cs.overflowX));
  const follows = (e) => scrollW > w + 1 && (getComputedStyle(e).position === 'fixed' || up(e, (cs) => cs.position === 'fixed'));
  const past = [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.height && r.right > w + 1 && r.left < w && !clipped(e) && !follows(e); });
  if (scrollW > w + 1 || past.length) wrong.push('past the right edge' + (scrollW > w + 1 ? ' (the page is ' + scrollW + ' px wide)' : '') + (past.length ? ': ' + past.slice(0, 3).map(name).join(', ') : ''));
  if (view && view.getClientRects().length && view.scrollWidth > view.clientWidth + 1) wrong.push('the view is too wide for its place by ' + (view.scrollWidth - view.clientWidth) + ' px');
  const file = document.querySelector('.cf-file');
  if (file && file.scrollWidth > file.clientWidth + 1) wrong.push('the open file is too wide for its box by ' + (file.scrollWidth - file.clientWidth) + ' px');
  // type
  const badSize = new Map(), badWeight = new Map();
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (tw.nextNode()) {
    const t = tw.currentNode, el = t.parentElement;
    if (!el || !t.textContent.trim() || el.closest('svg, script, style, noscript, template')) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || !el.getClientRects().length) continue;
    const size = Math.round(parseFloat(cs.fontSize) * 2) / 2, weight = +cs.fontWeight;
    const label = size === 11 && /Martian Mono/.test(cs.fontFamily);
    if (!sizes.includes(size) && !label && !badSize.has(size)) badSize.set(size, name(el) + ' “' + t.textContent.trim().slice(0, 24) + '”');
    if (!weights.includes(weight) && !badWeight.has(weight)) badWeight.set(weight, name(el) + ' “' + t.textContent.trim().slice(0, 24) + '”');
  }
  badSize.forEach((who, s) => wrong.push('text at ' + s + ' px: ' + who));
  badWeight.forEach((who, s) => wrong.push('text at weight ' + s + ': ' + who));
  if (!home) return wrong;
  // one filled button
  const filled = [...document.querySelectorAll('.btn-primary')].filter((b) => b.getClientRects().length && getComputedStyle(b).visibility !== 'hidden');
  if (filled.length !== 1) wrong.push(filled.length + ' filled buttons on the overview');
  // sentences at rest: visible runs of seven words or more, outside the headline
  const count = (t) => (t.match(/[A-Za-z0-9][A-Za-z0-9'’.,:%×·-]*/g) || []).length, W = innerWidth, H = innerHeight;
  const onTop = (el, x, y) => { const t = document.elementFromPoint(Math.min(W - 1, Math.max(0, x)), Math.min(H - 1, Math.max(0, y))); return !!t && (t === el || el.contains(t) || t.contains(el)); };
  const runs = new Map(); let words = 0;
  const tw2 = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (tw2.nextNode()) {
    const t = tw2.currentNode, el = t.parentElement;
    if (!el || !t.textContent.trim() || el.closest('script,style,noscript,template')) continue;
    const st = getComputedStyle(el); if (st.visibility === 'hidden' || st.display === 'none' || +st.opacity === 0) continue;
    const r = document.createRange(); r.selectNodeContents(t); const bb = r.getBoundingClientRect();
    if (!bb.width || bb.bottom <= 0 || bb.top >= H || bb.right <= 0 || bb.left >= W) continue;
    if (st.pointerEvents !== 'none' && !onTop(el, bb.left + Math.min(bb.width / 2, 8), bb.top + bb.height / 2)) continue;
    words += count(t.textContent);
    let block = el; while (block && block !== document.body && /^inline/.test(getComputedStyle(block).display)) block = block.parentElement;
    if (!runs.has(block)) runs.set(block, []);
    runs.get(block).push(t.textContent);
  }
  const sentences = [...runs.entries()].filter(([b]) => !(b && b.closest && b.closest('.cf-headline, .k-table, .toast')))
    .map(([, p]) => p.join(' ').replace(/\s+/g, ' ').trim()).filter((x) => count(x) >= 7);
  sentences.slice(0, 3).forEach((x) => wrong.push('a sentence at rest: “' + x.slice(0, 60) + '”'));
  // every file that has arrived a tile, none taken in
  const arrived = window.State.arrived();
  const tiles = [...document.querySelectorAll('[data-act=cf-tile]')];
  if (tiles.length !== arrived.length) wrong.push(tiles.length + ' tiles for ' + arrived.length + ' files arrived');
  if (tiles.some((t) => t.hasAttribute('data-taken'))) wrong.push('a file is taken in before anyone took it');
  // contrast: marks 3:1 on their ground, text 4.5:1
  const probe = document.body.appendChild(document.createElement('i'));
  const rgb = (css) => { probe.style.color = ''; probe.style.color = css; const m = getComputedStyle(probe).color.match(/[\d.]+/g).map(Number); return m; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const over = (c, g) => (c.length > 3 && c[3] < 1 ? [0, 1, 2].map((i) => c[i] * c[3] + g[i] * (1 - c[3])) : c);
  const ratio = (fg, bg) => { const f = lum(over(fg, bg)), b = lum(bg); return (Math.max(f, b) + 0.05) / (Math.min(f, b) + 0.05); };
  const card = rgb('var(--lk-card)');
  const tileStops = (getComputedStyle(document.querySelector('.cf-col') || document.body).backgroundImage.match(/rgba?\([^)]+\)|#[0-9a-f]{3,8}/gi) || []).map(rgb);
  const tileGround = tileStops.length ? tileStops : [rgb(getComputedStyle(document.querySelector('.cf-col') || document.body).backgroundColor)];
  const wash = rgb('var(--warn-wash)');
  // the colours with jobs: the data ink, the cerulean of what waits, the amber of what to look at; then the text
  [['the data ink', 'var(--lk-data-strong)', 3, true], ['the cerulean of a file waiting', 'var(--lk-here-mark)', 3, false], ['the amber mark', 'var(--lk-mark-warn)', 3, true],
    ['the dashed place', 'var(--edge-control)', 3, false], ['muted text', 'var(--muted)', 4.5, true], ['ink', 'var(--ink-2)', 4.5, false]].forEach(function ([what, css, need, onTile]) {
    const c = rgb(css);
    [card].concat(onTile ? tileGround : []).forEach(function (g) {
      const x = ratio(c, g);
      if (x < need) wrong.push(what + ' is ' + x.toFixed(2) + ':1 on its ground (needs ' + need + ')');
    });
  });
  const amber = ratio(rgb('var(--warn)'), wash);
  if (amber < 4.5) wrong.push('amber text is ' + amber.toFixed(2) + ':1 on its wash (needs 4.5)');
  probe.remove();
  return wrong;
};

(async () => {
  const { server, base } = await serve(app);
  const tally = { ok: 0, failed: 0 };
  const say = (label, wrong) => { if (wrong.length) { tally.failed++; console.log('FAIL  ' + label); wrong.forEach((x) => console.log('        ' + x)); } else { tally.ok++; console.log('ok    ' + label); } };
  const errorsOf = (page) => { const errs = []; page.on('pageerror', (e) => errs.push('page error: ' + String(e.message || e).slice(0, 160))); page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.|net::ERR_/.test(m.text())) errs.push('console: ' + m.text().slice(0, 160)); }); return errs; };
  const settle = async (page) => { await page.waitForSelector('.cf, .cf-empty', { timeout: 10000 }); await page.waitForFunction(() => !document.querySelector('.cf-file[aria-busy]')); await page.waitForTimeout(250); };
  try {
    for (const bars of ['hidden', 'room']) {
      const browser = await chromium.launch(bars === 'room' ? { ignoreDefaultArgs: ['--hide-scrollbars'] } : {});
      for (const [w, hh] of WINDOWS) for (const scheme of ['dark', 'light']) {
        const ctx = await browser.newContext({ viewport: { width: w, height: hh }, colorScheme: scheme, isMobile: w < 500, hasTouch: w < 500 });
        const page = await ctx.newPage(); const errs = errorsOf(page);
        await page.goto(base + PAGE + '#start', { waitUntil: 'load' });
        await settle(page);
        const wrong = await page.evaluate(look, { w, sizes: SIZES, weights: WEIGHTS, home: true });
        say(`overview  ${(w + 'x' + hh).padEnd(9)} ${scheme.padEnd(5)} scrollbars ${bars}`, errs.concat(wrong));
        await ctx.close();
      }
      await browser.close();
    }

    const browser = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
    const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, colorScheme: 'dark' });
    const page = await ctx.newPage(); const errs = errorsOf(page);
    await page.goto(base + PAGE + '#start', { waitUntil: 'load' }); await settle(page);
    // a press on another tile opens it
    const other = 'web_orders_2025-10-01.ndjson';
    // the first morning: a source's first file has nothing to be measured against, so no tile has a bar; how the open
    // file is written stands with its facts
    let got = await page.evaluate(() => ({ bars: document.querySelectorAll('.cf-tile .cf-tile-bar').length, key: !!document.querySelector('.cf-legend .cf-bar-key'),
      written: !!document.querySelector('.cf-facts .cf-fact-written .cf-chip'), times: [...document.querySelectorAll('.cf-tile-at')].length }));
    say('on the first morning no file has a bar, and how the open file is written stands with its facts', got.bars === 0 && !got.key && got.written ? [] : [JSON.stringify(got)]);
    // web orders' first rows are whole lines: the last keys of a long line are there
    await page.click('[data-act=cf-tile][data-file="web_orders_2025-10-01.ndjson"]'); await settle(page);
    await page.waitForSelector('.cf-rows .k-table tbody tr', { timeout: 10000 });
    got = await page.evaluate(() => { const t = document.querySelector('.cf-rows .k-table'); const heads = [...t.querySelectorAll('thead th')].map((x) => x.textContent.trim()); const row = [...t.querySelector('tbody tr').children].map((x) => x.textContent.trim());
      return { heads, total: row[heads.indexOf('total')], payment: row[heads.indexOf('payment')], dc: row[heads.indexOf('dc')], lines: row[heads.indexOf('lines')] }; });
    say('the first rows of web orders are read whole: total, payment and the centre are there, the lines as what they hold',
      got.total === '5560' && got.payment === 'card' && got.dc === 'DC03' && /^\d+ × \{sku/.test(got.lines) ? [] : [JSON.stringify(got)]);

    await page.click(`[data-act=cf-tile][data-file="${other}"]`); await settle(page);
    got = await page.evaluate(() => ({ open: (document.querySelector('[data-act=cf-tile][data-open]') || {}).dataset, name: (document.querySelector('.cf-file-name') || {}).textContent }));
    say('a press on another tile opens that file', errs.concat(got.name === other && got.open && got.open.file === other ? [] : ['open: ' + JSON.stringify(got)]));
    // Take it in: its source taken, the next waiting file opened, the headline's count down
    const before = await page.evaluate(() => document.querySelector('.cf-headline b').textContent);
    await page.click('[data-act=cf-take]'); await settle(page);
    got = await page.evaluate(() => ({ taken: State.taken(), solid: [...document.querySelectorAll('[data-act=cf-tile][data-taken]')].map((t) => t.dataset.file), name: (document.querySelector('.cf-file-name') || {}).textContent,
      head: document.querySelector('.cf-headline b').textContent, toast: [...document.querySelectorAll('.toast')].map((t) => t.textContent).join(' | ') }));
    say('on the first morning the headline counts what waits, before and after a take', /^Eight files are waiting\.$/.test(before.trim()) && /^Seven of eight files waiting\.$/.test(got.head.trim()) ? [] : [JSON.stringify({ before, after: got.head })]);
    say('Take it in takes the source and opens the next file', got.taken.join() === 'web_orders' && got.solid.join() === other && got.name && got.name !== other && got.head !== before && /taken in/.test(got.toast) ? [] : [JSON.stringify(got)]);
    say('the toast after a take says “not checked”', /not checked/.test(got.toast) ? [] : ['toast: ' + got.toast]);
    // Next brings Thu Oct 2's files: a second column of tiles
    await page.click('[data-act=demo-next]'); await settle(page);
    got = await page.evaluate(() => ({ today: State.today().d, days: [...new Set([...document.querySelectorAll('[data-act=cf-tile]')].map((t) => t.closest('.cf-cell').dataset.day))] }));
    say('Next brings Thu Oct 2’s files, a second column', got.today === '2025-10-03' && got.days.includes('2025-10-02') && got.days.includes('2025-10-01') ? [] : [JSON.stringify(got)]);
    const led = await page.evaluate(() => document.querySelector('.cf-headline b').textContent.trim());
    say('on a later morning the headline leads with what came: new files, then what waits', /^[A-Z][a-z]+ new files?, \d+ waiting\.$/.test(led) ? [] : [led]);
    got = await page.evaluate(() => {
      const open = document.querySelector('.cf-tile[data-open]'), f = State.arrived().find((x) => x.name === (open && open.dataset.file));
      const head = open && document.querySelector('.cf-dayh[data-day="' + open.closest('.cf-cell').dataset.day + '"]');
      return { file: open && open.dataset.file, fresh: !!(f && f.fresh), head: head ? head.textContent : null, headFresh: !!(head && head.hasAttribute('data-fresh')) };
    });
    say('after Next the open file is one that just arrived, and its column says NEW', got.fresh && got.headFresh && /NEW/i.test(got.head) ? [] : [JSON.stringify(got)]);
    // a second file: every source that has two now has its bars, each a file's rows against its source's largest
    got = await page.evaluate(() => {
      const r = (name) => { const t = document.querySelector('[data-act=cf-tile][data-file="' + name + '"] .cf-tile-bar'); return t ? +t.style.getPropertyValue('--r') : null; };
      return { a1: r('pos_americas_2025-10-01.csv'), a2: r('pos_americas_2025-10-02.csv'), p1: r('pos_apac_2025-10-01.csv'), p2: r('pos_apac_2025-10-02.csv'), key: !!document.querySelector('.cf-legend .cf-bar-key') };
    });
    say('with a second file the bars come: each file against its source’s largest (947 full, 895 under it; 330 full, 273 under it)',
      got.key && got.a2 === 1 && Math.abs(got.a1 - 895 / 947) < 0.002 && got.p1 === 1 && Math.abs(got.p2 - 273 / 330) < 0.002 ? [] : [JSON.stringify(got)]);
    // every other view draws its empty state
    for (const v of ['pipeline', 'model', 'outputs', 'access', 'audit', 'status', 'new']) {
      await page.evaluate((v) => App.go(v), v); await page.waitForTimeout(300);
      const state = await page.evaluate(() => ({ empty: !!document.querySelector('#sh-view .cf-empty'), missing: document.getElementById('sh-view').hasAttribute('data-missing'), error: document.getElementById('sh-view').hasAttribute('data-error'), back: !!document.querySelector('[data-act=cf-back]') }));
      const wrong = await page.evaluate(look, { w: 1920, sizes: SIZES, weights: WEIGHTS, home: false });
      say('the empty ' + v, errs.splice(0).concat(state.empty && !state.missing && !state.error && state.back ? [] : [JSON.stringify(state)], wrong));
    }
    // the menu goes to Larkspur and back
    await page.evaluate(() => App.go('overview')); await page.waitForTimeout(300);
    await page.click('[data-act=flow-menu]'); await page.waitForTimeout(200);
    await Promise.all([page.waitForNavigation({ waitUntil: 'load' }), page.click('[data-act=company-larkspur]')]);
    await page.waitForSelector('.ov, .ov-panel', { timeout: 15000 }); await page.waitForTimeout(400);
    const lark = await page.evaluate(() => ({ url: location.pathname, title: document.title, name: (document.querySelector('.sh-flow-name') || {}).textContent }));
    await page.click('[data-act=flow-menu]'); await page.waitForTimeout(200);
    await Promise.all([page.waitForNavigation({ waitUntil: 'load' }), page.click('[data-act=company-coffee]')]);
    await settle(page);
    const back = await page.evaluate(() => ({ url: location.pathname, name: (document.querySelector('.sh-flow-name') || {}).textContent }));
    say('the menu goes to Larkspur and back', errs.splice(0).concat(/\/index\.html$/.test(lark.url) && !/coffee/.test(lark.url) && /Larkspur/.test(lark.name) && /coffee\/index\.html$/.test(back.url) && /Coffee/.test(back.name) ? [] : [JSON.stringify({ lark, back })]));
    await browser.close();
  } finally { server.close(); }


  // ---------------------------------------------------------------------------------------------- the folder over days
  // What is wrong with the folder as it stands: it scrolls sideways where it should not, a name is cut or out of view,
  // a tile is cut at the names' edge, or two labels of the day head touch.
  const folderLook = ({ mayScroll }) => {
    const wrong = [];
    const sc = document.querySelector('.cf-grid-scroll'), box = sc.getBoundingClientRect();
    if (!mayScroll && sc.scrollWidth > sc.clientWidth + 1) wrong.push('the folder scrolls sideways: ' + sc.scrollWidth + ' in ' + sc.clientWidth);
    const names = [...document.querySelectorAll('.cf-src')];
    let edge = 0;
    names.forEach((n) => {
      const t = n.querySelector('.cf-src-t'), r = t.getBoundingClientRect();
      edge = Math.max(edge, n.getBoundingClientRect().right);
      if (t.scrollWidth > t.clientWidth + 1 || r.left < box.left - 1 || r.right > box.right + 1) wrong.push('a name not fully in view: ' + t.textContent);
    });
    document.querySelectorAll('.cf-tile').forEach((t) => {
      const r = t.getBoundingClientRect();
      if (r.right <= edge + 1 || r.left >= box.right) return;
      if (r.left < edge - 1) wrong.push('a tile cut at the names’ edge: ' + t.dataset.file);
    });
    const labs = [...document.querySelectorAll('.cf-dayh .cf-daylab, .cf-dayh .cf-new-word, .cf-corner .cf-label')].map((e) => [e, e.getBoundingClientRect()]).filter(([, r]) => r.width && r.right > edge - 2 && r.left < box.right);
    for (let i = 0; i < labs.length; i++) for (let j = i + 1; j < labs.length; j++) {
      const [a, ra] = labs[i], [b, rb] = labs[j];
      if (a.contains(b) || b.contains(a)) continue;
      if (ra.left < rb.right && rb.left < ra.right && ra.top < rb.bottom && rb.top < ra.bottom) wrong.push('day labels touch: “' + a.textContent + '” and “' + b.textContent + '”');
    }
    return wrong.slice(0, 6);
  };
  {
    const { server: srv, base: b2 } = await serve(app);
    try {
      for (const bars of ['hidden', 'room']) {
        const browser = await chromium.launch(bars === 'room' ? { ignoreDefaultArgs: ['--hide-scrollbars'] } : {});
        for (const [w, hh, n] of [[3440, 1270, 13], [1920, 1080, 13], [1410, 990, 13], [1366, 768, 13], [1410, 990, 30], [390, 844, 13]]) {
          if (bars === 'hidden' && n === 30) continue;
          const ctx = await browser.newContext({ viewport: { width: w, height: hh }, colorScheme: 'dark', isMobile: w < 500, hasTouch: w < 500 });
          const page = await ctx.newPage(); const errs = errorsOf(page);
          await page.goto(b2 + PAGE + '#start', { waitUntil: 'load' }); await settle(page);
          const wrong = [];
          for (let i = 1; i <= n; i++) {
            await page.evaluate(() => State.advance()); await page.waitForTimeout(30);
            // over the first fourteen mornings, at every one of them, the folder holds
            if (w > 500 && n === 13) { await settle(page); wrong.push(...(await page.evaluate(folderLook, { mayScroll: false })).map((x) => 'morning ' + (i + 1) + ': ' + x)); }
          }
          await settle(page);
          wrong.push(...await page.evaluate(folderLook, { mayScroll: w < 500 || n > 13 }));
          say(`the folder after ${n} mornings at ${w}x${hh}, scrollbars ${bars}`, errs.concat([...new Set(wrong)].slice(0, 6)));
          if (bars === 'room' && w === 3440) {
            // what the days brought, said by the folder alone: a file that did not come, files with no rows, the time the
            // newest came, no bar where a source's files never differ; and the folder's ten rows whole in its box
            const seen = await page.evaluate(() => {
              const cell = (src, day) => { const row = [...document.querySelectorAll('.cf-src')].findIndex((x) => x.dataset.source === src); const cells = [...document.querySelectorAll('.cf-cell[data-day="' + day + '"]')]; return cells[row]; };
              const miss = [...document.querySelectorAll('.cf-miss')], sc = document.querySelector('.cf-grid-scroll');
              const eu = cell('pos_europe', '2025-10-10');
              return { miss: miss.length, missLabel: miss[0] && miss[0].getAttribute('aria-label'), europe: !!(eu && eu.querySelector('.cf-miss')), key: (document.querySelector('.cf-key-miss') || {}).textContent,
                zero: document.querySelectorAll('.cf-tile[data-zero]').length, zeroFile: (document.querySelector('.cf-tile[data-zero]') || { dataset: {} }).dataset.file,
                times: [...document.querySelectorAll('.cf-cell[data-day="2025-10-14"] .cf-tile-at')].filter((e) => e.getClientRects().length).length,
                fxBars: [...document.querySelectorAll('[data-act=cf-tile][data-file^="fx_rates"] .cf-tile-bar')].length, hourlyBars: [...document.querySelectorAll('[data-act=cf-tile][data-file^="pos_hourly"] .cf-tile-bar')].length,
                tall: sc.scrollHeight - sc.clientHeight };
            });
            say('after 13 mornings the folder says what came and what did not: the file that did not come, the files with no rows, the newest with their times, no bar where a source never differs, its rows whole',
              seen.miss === 1 && seen.europe && /Fri Oct 10/.test(seen.missLabel || '') && /1/.test(seen.key || '') && seen.zero === 4 && /^wholesale_orders/.test(seen.zeroFile || '') && seen.times >= 8 && seen.fxBars === 0 && seen.hourlyBars > 0 && seen.tall <= 1 ? [] : [JSON.stringify(seen)]);
            // a source's key is its first file's, measured on every later one: the late wholesale file names its rows as the first did
            await page.click('[data-act=cf-tile][data-file="wholesale_orders_2025-10-10.csv"]'); await settle(page);
            await page.waitForSelector('.cf-keyline', { timeout: 10000 });
            const late = await page.evaluate(() => ({ key: document.querySelector('.cf-keyline').textContent.replace(/\s+/g, ' ').trim(), amber: document.querySelector('.cf-keyline').hasAttribute('data-repeats'), why: (document.querySelector('.cf-file-why') || {}).textContent,
              keyed: [...document.querySelectorAll('.cf-col[data-key]')].map((c) => c.dataset.col) }));
            say('a late file is named as its source’s first file was, with the sender’s reason in its head',
              /account \+ line/.test(late.key) && /231 of 231/.test(late.key) && !late.amber && late.keyed.join() === 'account,line' && /gateway/.test(late.why || '') ? [] : [JSON.stringify(late)]);
          }
          if (n === 30) {
            // every day's files are counted: a file past the first fortnight opens as a picture too
            await page.waitForSelector('.cf-cols .cf-col, .cf-norows', { timeout: 15000 }).catch(() => {});
            const far = await page.evaluate(() => ({ file: (document.querySelector('.cf-file-name') || {}).textContent, cards: document.querySelectorAll('.cf-cols .cf-col').length, none: !!document.querySelector('.cf-file .k-empty') }));
            say('a file of the thirty-first morning opens as a picture of its shape', far.cards > 3 && !far.none ? [] : [JSON.stringify(far)]);
          }
          await ctx.close();
        }
        await browser.close();
      }

      const browser = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
      // the three hues told apart; amber on the European tills' dialect and not on the Americas'
      let ctx = await browser.newContext({ viewport: { width: 3440, height: 1270 }, colorScheme: 'dark' });
      let page = await ctx.newPage(); let errs = errorsOf(page);
      await page.goto(b2 + PAGE + '#start', { waitUntil: 'load' }); await settle(page);
      let got = await page.evaluate(() => {
        const name = document.querySelector('.cf-file-id').getBoundingClientRect(), btn = document.querySelector('[data-act=cf-take]').getBoundingClientRect();
        const axis = [...document.querySelectorAll('.cf-col[data-col=unit_price] .cf-axis-l')].map((e) => e.textContent);
        return { gap: Math.round(btn.left - name.right), level: btn.top < name.bottom && name.top < btn.bottom, axis, file: document.querySelector('.cf-file-name').textContent };
      });
      say('Take it in stands within 160 px of the file’s name at 3440', got.gap >= 0 && got.gap <= 160 && got.level ? [] : [JSON.stringify(got)]);
      say('the number card of unit_price in pos_americas names 3 and 719', /pos_americas/.test(got.file) && got.axis.includes('3') && got.axis.includes('719') ? [] : [JSON.stringify(got)]);
      await page.click('[data-act=cf-take]'); await settle(page);
      got = await page.evaluate(() => {
        const css = (sel, prop) => { const e = document.querySelector(sel); return e ? getComputedStyle(e)[prop] : null; };
        return { wait: css('.cf-tile:not([data-taken]) .cf-paper-body', 'stroke'), taken: css('.cf-tile[data-taken] .cf-paper-body', 'fill'), amber: css('.cf-src[data-source=pos_europe] .cf-chip[data-odd]', 'color'),
          europe: !!document.querySelector('.cf-src[data-source=pos_europe] .cf-chip[data-odd]'), americas: !!document.querySelector('.cf-src[data-source=pos_americas] .cf-chip[data-odd]'),
          focus: document.activeElement && document.activeElement.classList.contains('cf-tile') ? document.activeElement.dataset.file : document.activeElement.tagName,
          open: (document.querySelector('.cf-tile[data-open]') || {}).dataset };
      });
      const hues = [got.wait, got.taken, got.amber];
      say('a waiting tile’s stroke, a taken tile’s fill and an amber chip are three colours; amber on Tills, Europe and not on Tills, Americas',
        hues.every(Boolean) && new Set(hues).size === 3 && got.europe && !got.americas ? [] : [JSON.stringify(got)]);
      say('after Take it in the focus is on the newly opened file’s tile', got.open && got.focus === got.open.file ? [] : [JSON.stringify({ focus: got.focus, open: got.open && got.open.file })]);
      // the arrow keys move across the tiles; Enter opens
      await page.focus('.cf-tile[tabindex="0"]');
      const before = await page.evaluate(() => document.activeElement.dataset.file);
      await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowRight');
      const moved = await page.evaluate(() => document.activeElement.dataset.file);
      await page.keyboard.press('Enter'); await settle(page);
      got = await page.evaluate(() => ({ open: (document.querySelector('.cf-tile[data-open]') || {}).dataset, focus: document.activeElement.dataset.file, tabs: document.querySelectorAll('.cf-tile[tabindex="0"]').length }));
      say('the arrow keys move the focus across the tiles, Enter opens, one tab stop', moved && moved !== before && got.open && got.open.file === moved && got.focus === moved && got.tabs === 1 ? [] : [JSON.stringify({ before, moved, got })]);
      say('no page error while acting at 3440', errs.splice(0));
      await ctx.close();
      // the phone: a press on a tile brings the open file into view, Take it in with it
      ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'dark', isMobile: true, hasTouch: true });
      page = await ctx.newPage(); errs = errorsOf(page);
      await page.goto(b2 + PAGE + '#start', { waitUntil: 'load' }); await settle(page);
      await page.tap('[data-act=cf-tile][data-file="pos_europe_2025-10-01.csv"]'); await settle(page);
      got = await page.evaluate(() => { const b = document.querySelector('[data-act=cf-take]').getBoundingClientRect(), n = document.querySelector('.cf-file-name'); return { top: Math.round(b.top), bottom: Math.round(b.bottom), name: n.textContent, nameTop: Math.round(n.getBoundingClientRect().top), h: innerHeight }; });
      say('on the phone a press on a tile opens it with Take it in in view', got.name === 'pos_europe_2025-10-01.csv' && got.top >= 52 && got.bottom <= got.h - 60 && got.nameTop >= 52 ? [] : [JSON.stringify(got)]);
      say('no page error on the phone', errs.splice(0));
      await ctx.close();
      await browser.close();
    } finally { srv.close(); }
  }

  // nothing in app/coffee/ names what is planted where
  const hits = [];
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else fs.readFileSync(p, 'utf8').split('\n').forEach((l, i) => { const m = l.match(/\b(answer|incident|planted|trap)s?\b/i); if (m) hits.push(path.relative(app, p) + ':' + (i + 1) + ' “' + m[0] + '”'); }); });
  walk(path.join(app, 'coffee'));
  say('nothing in app/coffee/ names an answer, an incident, a plant or a trap', hits.slice(0, 5));

  console.log(`\n${tally.ok} ok, ${tally.failed} failed`);
  process.exit(tally.failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
