// walk.cjs: drive the prototype as a person would and take screenshots on the way, in one browser session.
//
//   node scripts/walk.cjs [--app DIR] [--page index.html] [--scenario today-empty] [--w 1440] [--h 900]
//                         [--scheme light|dark] [--scale 1|2] [--out DIR] [--reduced] [--lenient] [--scrollbars] STEP...
//
// Steps run in order. Each is one argument (quote it):
//   shot:NAME              the window, to OUT/NAME.png, with one JSON line of measures
//   full:NAME              the whole page
//   clip:NAME=SELECTOR     one element
//   rect:NAME=X,Y,W,H       a part of the window, in its own pixels
//   click:SELECTOR         hover:SELECTOR        focus:SELECTOR        scroll:SELECTOR (into view)
//   press:KEY              Playwright's names: Control+k, ArrowDown, Enter, Escape
//   type:TEXT              into whatever has the focus
//   fill:SELECTOR=TEXT     (the first = outside [brackets] and quotes divides them: fill:[data-act=search]=scope)
//   wait:MS                waitfor:SELECTOR      gone:SELECTOR
//   eval:JS                run in the page; what it returns is printed
//   go:SCENARIO            another scenario; the page starts again. A scenario with a place in it opens there, as a
//                          reload does: go:today-empty/day/2024-03-19/findings is that day expanded, Findings open
//   size:WxH               scheme:light|dark     back (the browser's button)
//
// A shot's measures: visible words in the window (hidden, covered and folded text left out); cellWords, the visible
// words inside the month's calendar day cells (the overview's .ov-grid .ov-day, the month before's small grid left
// out), every token; cellNames, of those the words to read (names and labels: a token with two letters or more, never a
// day's numeral, a bare count or a unit after a number), what BUILD.md section 4 holds to 45; sentences, the visible
// runs of text of seven words or more (a run is the text of one block: an element whose computed display is not
// inline, its inline descendants' text joined), with how many stand outside the overview's headline (outsideHeadline) and the first sixty characters of each (list, each marked headline where it is one);
// whether anything reaches past the window's right edge, the filled action buttons in view, the text sizes in use,
// the page's errors.
// The exit code is 1 if the page threw or a file was missing, unless --lenient.
//
// It serves --app (default: ../app beside this script) over http on a free port, as the video kit does.
const { chromium } = require('playwright');
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.txt': 'text/plain; charset=utf-8' };

// Where a character first stands outside [brackets] and quotes: a selector may hold it (fill:[data-act=search]=scope).
function outside(text, ch) {
  let depth = 0, quote = '';
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote) { if (c === quote) quote = ''; continue; }
    if (c === '"' || c === "'") quote = c;
    else if (c === '[') depth++;
    else if (c === ']') depth = Math.max(0, depth - 1);
    else if (c === ch && !depth) return i;
  }
  return text.indexOf(ch);
}

function serve(root, errs) {
  const server = http.createServer((req, res) => {
    let u; try { u = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch (e) { res.writeHead(400).end(); return; }
    let f = path.join(root, u);
    if (f !== root && !f.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
    try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); } catch (e) { /* answered below */ }
    fs.readFile(f, (err, buf) => {
      if (err) { if (u !== '/favicon.ico') errs.push('404 ' + u); res.writeHead(404).end('Not found'); return; }
      res.writeHead(200, { 'content-type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' });
      res.end(buf);
    });
  });
  return new Promise((r) => server.listen(0, '127.0.0.1', () => r({ server, base: `http://127.0.0.1:${server.address().port}/` })));
}

// What a reviewer needs to know about the window as it is now.
const measure = (w) => {
  const count = (t) => (t.match(/[A-Za-z0-9][A-Za-z0-9'’.,:%×·-]*/g) || []).length; const W = innerWidth, H = innerHeight;
  const onTop = (el, x, y) => { const t = document.elementFromPoint(Math.min(W - 1, Math.max(0, x)), Math.min(H - 1, Math.max(0, y))); return !!t && (t === el || el.contains(t) || t.contains(el)); };
  // names: the words to read (a run of two letters or more: a file's name, a label), never a day's numeral or a bare count
  const names = (t) => (t.match(/[A-Za-z0-9][A-Za-z0-9'’.,:%×·-]*/g) || []).filter((x) => /[A-Za-z]{2}/.test(x)).length;
  let words = 0, cellWords = 0, cellNames = 0; const runs = new Map(); const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (tw.nextNode()) {
    const t = tw.currentNode, el = t.parentElement;
    if (!el || !t.textContent.trim() || el.closest('script,style,noscript,template')) continue;
    const f = el.closest('details:not([open])'); if (f && !el.closest('summary')) continue;
    const st = getComputedStyle(el); if (st.visibility === 'hidden' || st.display === 'none' || +st.opacity === 0) continue;
    const r = document.createRange(); r.selectNodeContents(t); const bb = r.getBoundingClientRect();
    if (!bb.width || bb.bottom <= 0 || bb.top >= H || bb.right <= 0 || bb.left >= W) continue;
    if (st.pointerEvents !== 'none' && !onTop(el, bb.left + Math.min(bb.width / 2, 8), bb.top + bb.height / 2)) continue;
    words += count(t.textContent);
    if (el.closest('.ov-grid:not(.ov-bgrid) .ov-day')) { cellWords += count(t.textContent); cellNames += names(t.textContent); }
    // the run this text belongs to: its nearest ancestor that is not inline
    let block = el; while (block && block !== document.body && /^inline/.test(getComputedStyle(block).display)) block = block.parentElement;
    if (!runs.has(block)) runs.set(block, []);
    runs.get(block).push(t.textContent);
  }
  const sentences = [...runs.entries()].map(([block, parts]) => ({ text: parts.join(' ').replace(/\s+/g, ' ').trim(), headline: !!(block && block.closest && block.closest('.ov-headline')) }))
    .filter((r) => count(r.text) >= 7).map((r) => ({ text: r.text.slice(0, 60), headline: r.headline || undefined }));
  const d = document.createElement('i'); d.style.color = 'var(--action)'; document.body.append(d); const action = getComputedStyle(d).color;
  d.style.color = 'var(--lk-do, var(--action))'; const fill = getComputedStyle(d).color; d.remove();     // a look may give the one filled button its own smalt
  const filled = [...document.querySelectorAll('button, a, [role=button]')].filter((e) => { const bb = e.getBoundingClientRect(); return bb.width && bb.bottom > 0 && bb.top < H && (getComputedStyle(e).backgroundColor === action || getComputedStyle(e).backgroundColor === fill || e.classList.contains('btn-primary')) && onTop(e, bb.left + bb.width / 2, bb.top + bb.height / 2); }).map((e) => (e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 24));
  const sizes = new Set(), weights = new Set();
  for (const e of document.querySelectorAll('body *:not(svg *)')) { if (e.children.length === 0 && e.textContent.trim() && e.getBoundingClientRect().width) { const cs = getComputedStyle(e); sizes.add(Math.round(parseFloat(cs.fontSize) * 2) / 2); weights.add(+cs.fontWeight); } }
  const scrollW = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
  // Under phone emulation innerWidth grows with an overflow, so the window asked for is the measure.
  const past = [...document.querySelectorAll('body *')].filter((e) => {
    const r = e.getBoundingClientRect(); if (!r.width || !r.height || r.right <= w + 1 || r.left >= w) return false;
    for (let a = e.parentElement; a && a !== document.documentElement; a = a.parentElement) { const cs = getComputedStyle(a); if (/(auto|scroll|hidden|clip)/.test(cs.overflowX)) return false; }
    return true;
  }).slice(0, 3).map((e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).join('.') : ''));
  return { words, cellWords, cellNames, sentences: { n: sentences.length, outsideHeadline: sentences.filter((x) => !x.headline).length, list: sentences }, sideways: scrollW > w + 1 || past.length > 0, past, filled, textSizes: [...sizes].sort((x, y) => x - y), weights: [...weights].sort((x, y) => x - y), pageHeight: document.documentElement.scrollHeight };
};

(async () => {
  const a = process.argv.slice(2);
  const take = (k, d) => { const i = a.indexOf(k); if (i < 0) return d; const v = a[i + 1]; a.splice(i, 2); return v; };
  const has = (k) => { const i = a.indexOf(k); if (i < 0) return false; a.splice(i, 1); return true; };
  const app = path.resolve(take('--app', path.join(__dirname, '../app'))), page = take('--page', 'index.html');
  let scenario = take('--scenario', ''), w = +take('--w', 1440), h = +take('--h', 900), scheme = take('--scheme', 'light');
  const scale = +take('--scale', 1), out = path.resolve(take('--out', path.join(process.cwd(), 'shots'))), reduced = has('--reduced'), lenient = has('--lenient'), scrollbars = has('--scrollbars');
  if (!a.length) { console.error('usage: walk.cjs [options] STEP... (see the head of this file)'); process.exit(2); }
  fs.mkdirSync(out, { recursive: true });
  const errs = []; const { server, base } = await serve(app, errs);
  // --scrollbars: scrollbars that take room, as a Windows browser draws them (Playwright hides them by default)
  const b = await chromium.launch(scrollbars ? { ignoreDefaultArgs: ['--hide-scrollbars'] } : {});
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, colorScheme: scheme, reducedMotion: reduced ? 'reduce' : 'no-preference', hasTouch: w < 600, isMobile: w < 600, locale: 'en-US', timezoneId: 'UTC' });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push('error: ' + e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push('console: ' + m.text().slice(0, 240)); });
  const settle = async (ms = 120) => {
    await p.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
    await p.waitForTimeout(ms);
    await p.evaluate(() => Promise.race([Promise.all(document.getAnimations().filter((x) => x.effect && x.effect.getComputedTiming().iterations !== Infinity).map((x) => x.finished.catch(() => {}))), new Promise((r) => setTimeout(r, 1500))])).catch(() => {});
  };
  const open = async () => { await p.goto(base + page + (scenario ? '#' + scenario : ''), { waitUntil: 'load' }); await settle(350); };
  await open();
  let failed = false;
  for (const step of a) {
    const i = step.indexOf(':'), verb = i < 0 ? step : step.slice(0, i), arg = i < 0 ? '' : step.slice(i + 1);
    try {
      if (verb === 'shot' || verb === 'full') {
        const m = await p.evaluate(measure, w); const file = path.join(out, arg + '.png');
        await p.screenshot({ path: file, fullPage: verb === 'full' });
        console.log(JSON.stringify({ shot: arg, file, w, h, scheme, ...m, errors: errs.slice(-5) }));
      } else if (verb === 'rect') {
        // rect:NAME=X,Y,W,H   a part of the window, in its own pixels
        const k = arg.indexOf('='), [x, y, width, height] = arg.slice(k + 1).split(',').map(Number);
        const file = path.join(out, arg.slice(0, k) + '.png'); await p.screenshot({ path: file, clip: { x, y, width, height } }); console.log(JSON.stringify({ rect: arg.slice(0, k), file }));
      } else if (verb === 'clip') { const k = arg.indexOf('='); const file = path.join(out, arg.slice(0, k) + '.png'); await p.locator(arg.slice(k + 1)).first().screenshot({ path: file }); console.log(JSON.stringify({ clip: arg.slice(0, k), file })); }
      else if (verb === 'click') { await p.locator(arg).first().click({ timeout: 8000 }); await settle(); }
      else if (verb === 'hover') { await p.locator(arg).first().hover({ timeout: 8000 }); await settle(450); }
      else if (verb === 'focus') { await p.locator(arg).first().focus({ timeout: 8000 }); await settle(); }
      else if (verb === 'scroll') { await p.locator(arg).first().scrollIntoViewIfNeeded({ timeout: 8000 }); await settle(); }
      else if (verb === 'press') { await p.keyboard.press(arg); await settle(); }
      else if (verb === 'type') { await p.keyboard.type(arg, { delay: 12 }); await settle(); }
      else if (verb === 'fill') { const k = outside(arg, '='); await p.locator(arg.slice(0, k)).first().fill(arg.slice(k + 1), { timeout: 8000 }); await settle(); }
      else if (verb === 'wait') { await p.waitForTimeout(+arg || 300); }
      else if (verb === 'waitfor') { await p.locator(arg).first().waitFor({ state: 'visible', timeout: 8000 }); await settle(); }
      else if (verb === 'gone') { await p.locator(arg).first().waitFor({ state: 'hidden', timeout: 8000 }); await settle(); }
      else if (verb === 'eval') { const r = await p.evaluate(arg); console.log(JSON.stringify({ eval: arg.slice(0, 80), result: r === undefined ? null : r })); await settle(); }
      else if (verb === 'go') { scenario = arg; await p.goto('about:blank'); await open(); }
      else if (verb === 'size') { const [x, y] = arg.split('x').map(Number); w = x; h = y; await p.setViewportSize({ width: w, height: h }); await settle(250); }
      else if (verb === 'scheme') { scheme = arg; await p.emulateMedia({ colorScheme: arg }); await settle(250); }
      else if (verb === 'back') { await p.goBack().catch(() => {}); await settle(); }
      else { console.error('unknown step: ' + step); failed = true; break; }
    } catch (e) { console.error('step failed: ' + step + '\n  ' + String(e.message).split('\n')[0]); failed = true; await p.screenshot({ path: path.join(out, '_failed.png') }).catch(() => {}); break; }
  }
  await b.close(); server.close();
  if (errs.length) console.log(JSON.stringify({ pageErrors: errs.slice(0, 12) }));
  process.exit(failed || (errs.length && !lenient) ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
