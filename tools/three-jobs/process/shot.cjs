// shot.cjs: render a local HTML file (or URL) and report what a reviewer needs.
//   node shot.cjs IN.html|URL OUT.png [--w 1440] [--h 900] [--scheme light|dark] [--scale 1|2] [--full]
//                 [--hash name] [--hover SEL] [--click SEL[,SEL...]] [--press Key[,Key...]] [--type "SEL::text"]
//                 [--wait MS] [--clip SEL] [--reduced]
// Prints one JSON line: visible words in the window (hidden, covered and folded text left out), whether the page
// scrolls sideways, filled action buttons in view, page errors. Hover and click run in order: clicks, type, press, hover.
const { chromium } = require('playwright'); const path = require('node:path');
(async () => {
  const a = process.argv.slice(2); const take = (k, d) => { const i = a.indexOf(k); if (i < 0) return d; const v = a[i + 1]; a.splice(i, 2); return v; };
  const has = (k) => { const i = a.indexOf(k); if (i < 0) return false; a.splice(i, 1); return true; };
  const w = +take('--w', 1440), h = +take('--h', 900), scheme = take('--scheme', 'light'), scale = +take('--scale', 1), hash = take('--hash', ''), hover = take('--hover', ''), click = take('--click', ''), press = take('--press', ''), type = take('--type', ''), wait = +take('--wait', 350), clip = take('--clip', '');
  const full = has('--full'), reduced = has('--reduced');
  const [inp, out] = a; if (!inp || !out) { console.error('usage: shot.cjs IN OUT.png [options]'); process.exit(2); }
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale, colorScheme: scheme, reducedMotion: reduced ? 'reduce' : 'no-preference', hasTouch: w < 600, isMobile: w < 600 });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 200)); });
  const url = /^https?:/.test(inp) ? inp : 'file://' + path.resolve(inp);
  await p.goto(url + (hash ? '#' + hash : ''), { waitUntil: 'load' });
  await p.evaluate(() => document.fonts && document.fonts.ready); await p.waitForTimeout(wait);
  for (const sel of click ? click.split(',,') : []) { await p.locator(sel).first().click({ timeout: 8000 }); await p.waitForTimeout(wait); }
  if (type) { const [sel, text] = type.split('::'); await p.locator(sel).first().click(); await p.keyboard.type(text, { delay: 15 }); await p.waitForTimeout(wait); }
  for (const k of press ? press.split(',') : []) { await p.keyboard.press(k); await p.waitForTimeout(wait); }
  if (hover) { await p.locator(hover).first().hover({ timeout: 8000 }); await p.waitForTimeout(Math.max(wait, 450)); }
  // let finite animations arrive
  await p.evaluate(() => Promise.race([Promise.all(document.getAnimations().filter((x) => x.effect && x.effect.getComputedTiming().iterations !== Infinity).map((x) => x.finished.catch(() => {}))), new Promise((r) => setTimeout(r, 2000))]));
  const info = await p.evaluate(() => {
    const count = (t) => (t.match(/[A-Za-z0-9][A-Za-z0-9'’.,:%×·-]*/g) || []).length; const W = innerWidth, H = innerHeight;
    const onTop = (el, x, y) => { const t = document.elementFromPoint(Math.min(W - 1, Math.max(0, x)), Math.min(H - 1, Math.max(0, y))); return !!t && (t === el || el.contains(t) || t.contains(el)); };
    let words = 0; const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (tw.nextNode()) { const t = tw.currentNode, el = t.parentElement; if (!el || !t.textContent.trim() || el.closest('script,style,noscript,template')) continue; const f = el.closest('details:not([open])'); if (f && !el.closest('summary')) continue; const st = getComputedStyle(el); if (st.visibility === 'hidden' || st.display === 'none' || +st.opacity === 0) continue; const r = document.createRange(); r.selectNodeContents(t); const bb = r.getBoundingClientRect(); if (!bb.width || bb.bottom <= 0 || bb.top >= H || bb.right <= 0 || bb.left >= W) continue; if (st.pointerEvents !== 'none' && !onTop(el, bb.left + Math.min(bb.width / 2, 8), bb.top + bb.height / 2)) continue; words += count(t.textContent); }
    const d = document.createElement('i'); d.style.color = 'var(--action)'; document.body.append(d); const action = getComputedStyle(d).color; d.remove();
    const filled = [...document.querySelectorAll('button, a, [role=button]')].filter((e) => { const bb = e.getBoundingClientRect(); return bb.width && bb.bottom > 0 && bb.top < H && getComputedStyle(e).backgroundColor === action && onTop(e, bb.left + bb.width / 2, bb.top + bb.height / 2); }).map((e) => (e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 24));
    const sizes = new Set(); for (const e of document.querySelectorAll('body *:not(svg *)')) { if (e.children.length === 0 && e.textContent.trim() && e.getBoundingClientRect().width) sizes.add(Math.round(parseFloat(getComputedStyle(e).fontSize) * 2) / 2); }
    return { words, scrollW: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth), pageHeight: document.documentElement.scrollHeight, filled, textSizes: [...sizes].sort((x, y) => x - y) };
  });
  // Sideways scroll is judged against the window asked for: under phone emulation innerWidth grows with an overflow.
  info.sideways = info.scrollW > w + 1; if (!info.sideways) { const wide = await p.evaluate((w) => [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); if (!r.width || r.right <= w + 1) return false; for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden' || o === 'clip') return false; } return getComputedStyle(e).position !== 'fixed' || r.left < w; }).length, w); if (wide) { info.sideways = true; info.wideElements = wide; } }
  if (clip) await p.locator(clip).first().screenshot({ path: out }); else await p.screenshot({ path: out, fullPage: full });
  console.log(JSON.stringify({ out, w, h, scheme, ...info, errors: errs.slice(0, 5) }));
  await b.close();
})().catch((e) => { console.error(String(e).slice(0, 400)); process.exit(1); });
