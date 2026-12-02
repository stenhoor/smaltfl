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
// the menu at the rail's top left goes to Larkspur and back. Last: nothing in app/coffee/ names what is planted where.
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
  [['the mark', 'var(--lk-mark)', 3], ['the dashed place', 'var(--edge-control)', 3], ['muted text', 'var(--muted)', 4.5], ['ink', 'var(--ink-2)', 4.5]].forEach(function ([what, css, need]) {
    const c = rgb(css);
    [card].concat(what === 'the mark' || what === 'muted text' ? tileGround : []).forEach(function (g) {
      const x = ratio(c, g);
      if (x < need) wrong.push(what + ' is ' + x.toFixed(2) + ':1 on its ground (needs ' + need + ')');
    });
  });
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
    await page.click(`[data-act=cf-tile][data-file="${other}"]`); await settle(page);
    let got = await page.evaluate(() => ({ open: (document.querySelector('[data-act=cf-tile][data-open]') || {}).dataset, name: (document.querySelector('.cf-file-name') || {}).textContent }));
    say('a press on another tile opens that file', errs.concat(got.name === other && got.open && got.open.file === other ? [] : ['open: ' + JSON.stringify(got)]));
    // Take it in: its source taken, the next waiting file opened, the headline's count down
    const before = await page.evaluate(() => document.querySelector('.cf-headline b').textContent);
    await page.click('[data-act=cf-take]'); await settle(page);
    got = await page.evaluate(() => ({ taken: State.taken(), solid: [...document.querySelectorAll('[data-act=cf-tile][data-taken]')].map((t) => t.dataset.file), name: (document.querySelector('.cf-file-name') || {}).textContent,
      head: document.querySelector('.cf-headline b').textContent, toast: [...document.querySelectorAll('.toast')].map((t) => t.textContent).join(' | ') }));
    say('Take it in takes the source and opens the next file', got.taken.join() === 'web_orders' && got.solid.join() === other && got.name && got.name !== other && got.head !== before && /taken in/.test(got.toast) ? [] : [JSON.stringify(got)]);
    // Next brings Thu Oct 2's files: a second column of tiles
    await page.click('[data-act=demo-next]'); await settle(page);
    got = await page.evaluate(() => ({ today: State.today().d, days: [...new Set([...document.querySelectorAll('[data-act=cf-tile]')].map((t) => t.closest('.cf-cell').dataset.day))] }));
    say('Next brings Thu Oct 2’s files, a second column', got.today === '2025-10-03' && got.days.includes('2025-10-02') && got.days.includes('2025-10-01') ? [] : [JSON.stringify(got)]);
    // every other view draws its empty state
    for (const v of ['pipeline', 'model', 'outputs', 'access', 'audit', 'status', 'new']) {
      await page.evaluate((v) => App.go(v), v); await page.waitForTimeout(300);
      const state = await page.evaluate(() => ({ empty: !!document.querySelector('#sh-view .cf-empty'), missing: document.getElementById('sh-view').hasAttribute('data-missing'), error: document.getElementById('sh-view').hasAttribute('data-error'), back: !!document.querySelector('[data-act=cf-back]') }));
      const wrong = await page.evaluate(look, { w: 1920, sizes: SIZES, weights: WEIGHTS, home: false });
      say('the empty ' + v, errs.splice(0).concat(state.empty && !state.missing && !state.error && state.back ? [] : [JSON.stringify(state)], wrong));
    }
    await page.keyboard.press('Control+k'); await page.waitForTimeout(300);
    say('Ctrl K says there is nothing to search', (await page.$('#sh-sheet .cf-empty')) ? [] : ['no sheet']);
    await page.keyboard.press('Escape');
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

  // nothing in app/coffee/ names what is planted where
  const hits = [];
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else fs.readFileSync(p, 'utf8').split('\n').forEach((l, i) => { const m = l.match(/\b(answer|incident|planted|trap)s?\b/i); if (m) hits.push(path.relative(app, p) + ':' + (i + 1) + ' “' + m[0] + '”'); }); });
  walk(path.join(app, 'coffee'));
  say('nothing in app/coffee/ names an answer, an incident, a plant or a trap', hits.slice(0, 5));

  console.log(`\n${tally.ok} ok, ${tally.failed} failed`);
  process.exit(tally.failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
