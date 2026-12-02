// The walkthrough kit: a static server, a page recorded as it is driven, and an overlay that tells the story (a caption
// with its step number, a chapter label, a pointer, a ring on what is pointed at, a key hint, title cards); then an MP4,
// a poster and a contact sheet. The README beside the scripts folder says how to write and run a walkthrough.
//
//   const { session } = require('./vxkit.cjs');
//   const v = await session(appDir, { name: 'b1-quick', scenario: 'today-empty' });
//   await v.chapter('B1 · Quick'); await v.say('Today is paused. One line says why.', 1); await v.tap('#decide');
//   console.log(await v.finish(outDir));          // b1-quick.mp4, b1-quick.jpg, b1-quick-sheet.png
//
// How it records. Playwright's own recordVideo re-encodes to VP8 at one megabit: text is soft whenever something moves.
// The kit takes the browser's screencast instead, as lossless PNG frames (one for every frame the page draws, 60 a
// second while something moves and none while nothing does), and encodes them once with x264 at a steady rate.
// A screencast frame is the viewport in CSS pixels whatever the device scale, so a video is as large as its viewport.
// Each frame is put on a whole tick of the video's clock and ffmpeg is fed every tick, so the frames a viewer sees
// are the frames the browser drew, one for one.
//
// Environment: VX_SNAP=dir saves every captioned step as a static page and a screenshot without the overlay;
// VX_NOVIDEO=1 records nothing; VX_FPS (60) and VX_CRF (18) change the encode; VX_KEEP=1 keeps the frames.
'use strict';
const http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { execFileSync, spawn } = require('node:child_process'), { once } = require('node:events');
const { chromium } = require('playwright');
const { sheet } = require('./sheet.cjs');

// ---- The overlay. It runs in the page before the page's own scripts. Everything it draws lives in one element with
// its own styles (a shadow root), a child of <html> and not of <body>, in the browser's top layer: a page that
// re-renders its body, or opens a dialog, leaves it where it is. It never takes a pointer event.
function overlay(cfg) {
  if (window.top !== window || window.__vx) return;
  const dark = cfg.scheme === 'dark';
  const A = dark ? '143,168,255' : '0,51,153';                    // smalt as the page has it: #003399, #8fa8ff on dark
  const DIM = dark ? 'rgba(0,0,0,.24)' : 'rgba(12,16,24,.15)';
  const PILL = dark ? 'rgba(38,44,57,.97)' : 'rgba(15,19,26,.95)', EDGE = dark ? '.18' : '.10';   // on a dark page the pills are a step lighter than it
  const EASE = 'cubic-bezier(.22,1,.36,1)';
  const host = document.createElement('vx-overlay');
  host.setAttribute('aria-hidden', 'true');
  host.style.cssText = ['all:initial', 'display:block', 'position:fixed', 'inset:0', 'width:auto', 'height:auto', 'margin:0', 'padding:0', 'border:0',
    'background:none', 'overflow:visible', 'pointer-events:none', 'z-index:2147483647'].map((d) => d + '!important').join(';');
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
.root{position:absolute;inset:0;overflow:hidden;pointer-events:none;color:#fff;font:500 18px/1.4 Geist,system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
.root *{box-sizing:border-box;pointer-events:none}
.ring{position:absolute;left:0;top:0;width:0;height:0;border-radius:10px;opacity:0;transition:opacity .22s ${EASE};
  box-shadow:0 0 0 2px rgb(${A}),0 0 0 5px rgba(${A},.16),0 0 26px 6px rgba(${A},.30),0 0 0 200vmax ${DIM}}
.ring.on{opacity:1}
.bar{position:absolute;left:50%;bottom:22px;transform:translateX(-50%);width:max-content;max-width:min(940px,calc(100vw - 40px));display:flex;justify-content:center}
.cap,.keys,.chap{background:${PILL};box-shadow:inset 0 0 0 1px rgba(255,255,255,${EDGE}),0 10px 30px rgba(10,14,22,.28),0 2px 6px rgba(10,14,22,.18)}
.cap{display:flex;align-items:flex-start;gap:11px;padding:11px 20px 11px 12px;border-radius:25px;opacity:0;transform:translateY(6px);transition:opacity .2s ${EASE},transform .2s ${EASE}}
.cap.on{opacity:1;transform:none}
.cap.plain{padding-left:20px}
.cap>b{flex:none;min-width:26px;height:26px;padding:0 8px;border-radius:13px;display:grid;place-items:center;background:#003399;box-shadow:inset 0 0 0 1px rgba(255,255,255,.22);font:600 13px/1 Geist,system-ui,sans-serif;font-variant-numeric:tabular-nums}
.cap>b[hidden]{display:none}
.cap span{display:block;text-wrap:balance}
.cap span b,.cap span strong{font-weight:600}
.keys{position:absolute;left:100%;top:50%;margin-left:10px;transform:translateY(-50%);display:flex;gap:5px;padding:7px 9px;border-radius:14px;white-space:nowrap;opacity:0;transition:opacity .16s ${EASE}}
.keys.on{opacity:1}
.keys kbd{min-width:28px;height:28px;padding:0 8px;border-radius:7px;display:grid;place-items:center;background:rgba(255,255,255,.14);box-shadow:inset 0 0 0 1px rgba(255,255,255,.26),inset 0 -2px 0 rgba(255,255,255,.12);font:500 14px/1 Geist,system-ui,sans-serif}
.keys kbd svg{width:14px;height:14px;fill:none;stroke:#fff;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.bar.solo .cap{display:none}
.bar.solo .keys{position:static;margin:0;transform:none}
.chap{position:absolute;display:flex;align-items:center;gap:8px;padding:5px 12px 5px 5px;border-radius:999px;white-space:nowrap;font:500 13px/1 Geist,system-ui,sans-serif;opacity:0;transform:translateY(-4px);transition:opacity .2s ${EASE},transform .2s ${EASE}}
.chap.on{opacity:1;transform:none}
.chap.plain{padding-left:12px}
.chap.tl{left:14px;top:12px}.chap.tr{right:14px;top:12px}.chap.bl{left:14px;bottom:22px}.chap.br{right:14px;bottom:22px}
.chap b,.tk b{padding:5px 8px;border-radius:999px;background:#003399;box-shadow:inset 0 0 0 1px rgba(255,255,255,.22);font-weight:600}
.chap span{padding:5px 0}
.cur{position:absolute;left:0;top:0;width:0;height:0;opacity:0;transition:opacity .25s}
.cur.on{opacity:1}
.cur i{position:absolute;left:-11px;top:-11px;width:22px;height:22px;border-radius:50%;background:rgba(${A},.30);
  box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.95),0 0 0 1.5px rgba(${A},.75),0 4px 12px rgba(10,14,22,.24);transition:transform .14s ${EASE}}
.cur.down i{transform:scale(.7)}
.rip{position:absolute;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;border:2px solid rgb(${A});background:rgba(${A},.16);animation:rip .6s ${EASE} forwards}
@keyframes rip{from{transform:scale(.6);opacity:.95}to{transform:scale(3.4);opacity:0}}
.title{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:16px;padding:48px;background:#0b0e14;text-align:center;opacity:0;transition:opacity .4s ease}
.title.on{opacity:1}
.title>*{transform:translateY(8px);transition:transform .5s ${EASE}}
.title.on>*{transform:none}
.title.now,.title.now>*{transition:none}
.tk{display:flex;align-items:center;gap:8px;margin-bottom:6px;font:500 14px/1 Geist,system-ui,sans-serif;color:rgba(255,255,255,.78)}
.tk:empty{display:none}
.title h1{margin:0;max-width:1040px;font:600 44px/1.12 Geist,system-ui,sans-serif;letter-spacing:-.028em;text-wrap:balance}
.title p{margin:0;max-width:780px;font:400 20px/1.45 Geist,system-ui,sans-serif;color:rgba(255,255,255,.72);text-wrap:balance}
.title p:empty{display:none}
@media (max-width:700px){.cap{font-size:16px}.keys{left:auto;right:0;top:auto;bottom:100%;margin:0 0 8px;transform:none}.title{padding:28px}.title h1{font-size:28px}.title p{font-size:16px}}
</style><div class="root"><div class="ring"></div><div class="bar solo"><div class="cap"><b hidden></b><span></span></div><div class="keys"></div></div><div class="chap tl"></div><div class="rips"></div><div class="cur"><i></i></div><div class="title"><div class="tk"></div><h1></h1><p></p></div></div>`;
  const $ = (s) => root.querySelector(s);
  const el = { ring: $('.ring'), bar: $('.bar'), cap: $('.cap'), capN: $('.cap > b'), capT: $('.cap > span'), keys: $('.keys'), chap: $('.chap'), rips: $('.rips'), cur: $('.cur'), title: $('.title'), tk: $('.tk'), th: $('.title h1'), tp: $('.title p') };
  const ARROW = { up: 'M7 11.5v-9M3.5 6 7 2.5 10.5 6', down: 'M7 2.5v9M3.5 8 7 11.5 10.5 8', left: 'M11.5 7h-9M6 3.5 2.5 7 6 10.5', right: 'M2.5 7h9M8 3.5 11.5 7 8 10.5' };

  // Above everything: in the top layer, and last into it, so the page's own dialogs and popovers sit below.
  const raise = () => {
    if (!host.isConnected || !host.showPopover) return;
    try {
      if (!host.hasAttribute('popover')) host.setAttribute('popover', 'manual');
      if (host.matches(':popover-open')) {
        if (![...document.querySelectorAll('dialog:modal, :popover-open')].some((e) => e !== host)) return;
        host.hidePopover();
      }
      host.showPopover();
    } catch (e) { /* an older browser: the z-index is what is left */ }
  };
  const mount = () => { const de = document.documentElement; if (!de) return; if (host.parentNode !== de || host.nextSibling) de.appendChild(host); raise(); };
  const watch = new MutationObserver(() => {
    const de = document.documentElement; if (!de) return;
    watch.observe(de, { childList: true });
    if (host.parentNode !== de) mount();
  });
  watch.observe(document, { childList: true });
  if (document.documentElement) { watch.observe(document.documentElement, { childList: true }); mount(); }
  document.addEventListener('DOMContentLoaded', mount);
  const opened = (e) => { if (e.target !== host && e.newState === 'open') { queueMicrotask(raise); requestAnimationFrame(raise); } };
  document.addEventListener('beforetoggle', opened, true); document.addEventListener('toggle', opened, true);

  // The pointer follows the real mouse.
  let downT = 0;
  const place = (x, y) => { el.cur.style.transform = 'translate(' + x + 'px,' + y + 'px)'; el.cur.classList.add('on'); };
  addEventListener('mousemove', (e) => place(e.clientX, e.clientY), true);
  addEventListener('mousedown', () => { el.cur.classList.add('down'); clearTimeout(downT); downT = setTimeout(() => el.cur.classList.remove('down'), 180); }, true);

  // The ring keeps to its element while the page scrolls, moves or re-renders it.
  const R = { el: null, sel: '', pad: 6, on: false, from: null, now: null, last: null, t0: 0, raf: 0 };
  const goal = () => {
    if (R.el && !R.el.isConnected && R.sel) { try { R.el = document.querySelector(R.sel) || R.el; } catch (e) { /* not a CSS selector */ } }
    if (R.el && R.el.isConnected) {
      const b = R.el.getBoundingClientRect();
      if (b.width || b.height) {
        const cs = getComputedStyle(R.el).borderTopLeftRadius, v = parseFloat(cs) || 0, rad = /%/.test(cs) ? Math.min(b.width, b.height) * v / 100 : v;
        R.last = { x: b.left - R.pad, y: b.top - R.pad, w: b.width + 2 * R.pad, h: b.height + 2 * R.pad, r: Math.max(6, Math.min(rad + R.pad, Math.min(b.width, b.height) / 2 + R.pad)) };
      }
    }
    return R.last;
  };
  const paint = (c) => { const s = el.ring.style; s.left = c.x + 'px'; s.top = c.y + 'px'; s.width = c.w + 'px'; s.height = c.h + 'px'; s.borderRadius = c.r + 'px'; R.now = c; };
  const tick = (now) => {
    R.raf = 0; if (!R.on) return;
    const g = goal();
    if (g) {
      const t = Math.max(0, Math.min(1, (now - R.t0) / 280)), k = 1 - Math.pow(1 - t, 3), f = R.from || g, mix = (a, b) => a + (b - a) * k;
      const c = { x: mix(f.x, g.x), y: mix(f.y, g.y), w: mix(f.w, g.w), h: mix(f.h, g.h), r: mix(f.r, g.r) };
      if (!R.now || c.x !== R.now.x || c.y !== R.now.y || c.w !== R.now.w || c.h !== R.now.h || c.r !== R.now.r) paint(c);
    }
    R.raf = requestAnimationFrame(tick);
  };
  const frame = () => new Promise((r) => requestAnimationFrame(r));
  const fit = () => {   // a pill as wide as its longest line, the lines balanced
    el.capT.style.width = ''; const r = document.createRange(); r.selectNodeContents(el.capT); let a = Infinity, b = -Infinity;
    for (const q of r.getClientRects()) { a = Math.min(a, q.left); b = Math.max(b, q.right); }
    if (b > a) el.capT.style.width = Math.ceil(b - a + 1) + 'px';
  };
  const tagged = (box, t) => {   // "B2 · Detailed": the part before the dot in a smalt tag
    const i = t.indexOf(' · '); box.textContent = '';
    if (i > 0) { const b = document.createElement('b'); b.textContent = t.slice(0, i); box.append(b); }
    const s = document.createElement('span'); s.textContent = i > 0 ? t.slice(i + 3) : t; box.append(s);
    return i > 0;
  };
  let capT = 0, keyT = 0, swap = false, held = null;
  const keysOff = () => { clearTimeout(keyT); held = null; el.keys.classList.remove('on'); };
  const api = window.__vx = {
    cap(t, n) {
      raise(); clearTimeout(capT); swap = false;
      keysOff();                                                   // a key hint belongs to the caption it came with
      if (!t) { el.cap.classList.remove('on'); capT = setTimeout(() => el.bar.classList.add('solo'), 220); return; }
      const none = n == null || n === '';
      const put = () => {
        swap = false; el.bar.classList.remove('solo'); el.capN.hidden = none; el.capN.textContent = none ? '' : n; el.cap.classList.toggle('plain', none); el.capT.innerHTML = t; fit(); el.cap.classList.add('on');
        if (held) api.keys(held);
      };
      if (el.cap.classList.contains('on')) { swap = true; el.cap.classList.remove('on'); capT = setTimeout(put, 140); } else put();   // a short dip between two captions
    },
    chapter(t, at) { raise(); el.chap.className = 'chap ' + (at || 'tl'); if (!t) return; if (!tagged(el.chap, t)) el.chap.classList.add('plain'); el.chap.classList.add('on'); },
    keys(list) {
      raise(); clearTimeout(keyT);
      if (swap) { held = list; return; }                           // the hint comes in with the caption it sits beside
      held = null; el.keys.textContent = '';
      for (const k of list) { const kb = document.createElement('kbd'); if (k.i) kb.innerHTML = '<svg viewBox="0 0 14 14"><path d="' + ARROW[k.i] + '"/></svg>'; else kb.textContent = k.t; el.keys.append(kb); }
      el.keys.classList.add('on'); el.keys.animate([{ scale: .9 }, { scale: 1 }], { duration: 180, easing: EASE });
      keyT = setTimeout(keysOff, 1300);
    },
    ring(elm, pad, sel) {
      raise(); R.el = elm; R.sel = sel || ''; R.pad = pad == null ? 6 : pad; R.last = null;
      const g = goal(); if (!g) return false;
      if (R.on && R.now) R.from = R.now; else paint(R.from = { x: g.x - 6, y: g.y - 6, w: g.w + 12, h: g.h + 12, r: g.r + 6 });   // it closes in on a new target
      R.t0 = performance.now(); R.on = true; el.ring.classList.add('on'); if (!R.raf) R.raf = requestAnimationFrame(tick);
      return true;
    },
    unring() { R.on = false; el.ring.classList.remove('on'); },
    cur(x, y) { raise(); place(x, y); },
    ripple(x, y) { raise(); const r = document.createElement('div'); r.className = 'rip'; r.style.left = x + 'px'; r.style.top = y + 'px'; el.rips.append(r); setTimeout(() => r.remove(), 700); },
    title(t, s, k, now) {   // now: up at once, as after a reload under the card
      raise(); if (k) tagged(el.tk, k); else el.tk.textContent = ''; el.th.innerHTML = t; el.tp.innerHTML = s || '';
      el.title.classList.toggle('now', !!now); el.title.classList.add('on');
      if (now) requestAnimationFrame(() => requestAnimationFrame(() => el.title.classList.remove('now')));
    },
    untitle() { el.title.classList.remove('on'); },
    hide(on) { host.style.setProperty('visibility', on ? 'hidden' : 'visible', 'important'); },
    // Bring an element into view, smoothly, and come back once it has stopped moving. A block forces the scroll.
    async bring(elm, block) {
      // How much of it shows (of the window, where it is larger than the window), whatever scrolling box clips it.
      const seen = await new Promise((res) => {
        const io = new IntersectionObserver((es) => {
          io.disconnect(); const e = es[es.length - 1], all = e.boundingClientRect.width * e.boundingClientRect.height;
          res(all ? e.intersectionRect.width * e.intersectionRect.height / Math.min(all, innerWidth * innerHeight) : 1);
        });
        io.observe(elm);
        setTimeout(() => {                                         // no answer: by its place in the window
          io.disconnect(); const q = elm.getBoundingClientRect();
          res(q.top >= 0 && q.left >= 0 && q.bottom <= innerHeight && q.right <= innerWidth ? 1 : 0);
        }, 400);
      });
      const moved = !!block || seen < .98;
      if (moved) elm.scrollIntoView({ behavior: 'smooth', block: block || 'center', inline: 'nearest' });
      let last = elm.getBoundingClientRect(), still = 0; const t0 = performance.now(), need = moved ? 8 : 3;
      while (still < need && performance.now() - t0 < 2500) {
        await frame(); const b = elm.getBoundingClientRect();
        still = Math.abs(b.top - last.top) < .5 && Math.abs(b.left - last.left) < .5 && Math.abs(b.width - last.width) < .5 ? still + 1 : 0; last = b;
      }
      return moved;
    },
    // Every face the page declares, so no text swaps font later in the video; Geist for the captions if the page has none.
    async fonts(ms) {
      const within = (pr) => Promise.race([pr, new Promise((r) => setTimeout(r, ms))]);
      await within(document.fonts.ready);
      if (![...document.fonts].some((f) => f.family.replace(/["']/g, '') === 'Geist')) {
        const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&display=swap'; l.setAttribute('data-vx', '');
        await within(new Promise((r) => { l.onload = l.onerror = r; document.head.append(l); }));
      }
      await within(Promise.all([...document.fonts].map((f) => f.load().catch(() => {}))));
      await within(document.fonts.ready); await frame(); await frame();
      return document.fonts.check('500 18px Geist');
    },
  };
  // After a reload the script that drives the page says what was showing.
  if (window.__vxAsk) Promise.resolve(window.__vxAsk()).then((s) => {
    if (!s) return;
    if (s.title) api.title(s.title[0], s.title[1], s.chapter, true);
    if (s.chapter) api.chapter(s.chapter, s.at);
    if (s.cap) api.cap(s.cap, s.n);
    if (s.cur) place(s.cur.x, s.cur.y);
  }, () => {});
}

// ---- The server: the folder as a static site.
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.map': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.txt': 'text/plain; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8', '.mp4': 'video/mp4', '.webm': 'video/webm' };
async function serve(root, errs) {
  const server = http.createServer((req, res) => {
    let u; try { u = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch (e) { res.writeHead(400).end(); return; }
    let f = path.join(root, u);
    if (f !== root && !f.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
    try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); } catch (e) { /* missing: answered below */ }
    fs.readFile(f, (err, buf) => {
      if (err) { if (u !== '/favicon.ico') errs.push('404 ' + u); res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Not found'); return; }
      res.writeHead(200, { 'content-type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream', 'content-length': buf.length, 'cache-control': 'no-store' });
      res.end(req.method === 'HEAD' ? undefined : buf);
    });
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return { server, base: `http://127.0.0.1:${server.address().port}/` };
}

// ---- The recorder: the screencast's frames kept as files with their times, then one encode at a steady rate.
async function recorder(ctx, p, dir, step) {
  const cdp = await ctx.newCDPSession(p), frames = [], writes = [], cuts = [];
  let on = false, n = 0, first = null;
  cdp.on('Page.screencastFrame', (e) => {
    cdp.send('Page.screencastFrameAck', { sessionId: e.sessionId }).catch(() => {});
    if (!on) return;
    const file = 'f' + String(n++).padStart(6, '0') + '.png';
    frames.push({ ts: e.metadata.timestamp || Date.now() / 1000, file });
    writes.push(fs.promises.writeFile(path.join(dir, file), Buffer.from(e.data, 'base64')));
    if (first) { first(); first = null; }
  });
  const now = () => Date.now() / 1000;
  return {
    async start() {
      const got = new Promise((r) => { first = r; }); on = true;
      await cdp.send('Page.startScreencast', { format: 'png', everyNthFrame: Math.round(step * 60) });
      // The browser sends the picture it has; if it holds back, a repaint asks for one.
      const nudge = () => { const h = document.querySelector('vx-overlay'); if (h) h.style.setProperty('opacity', h.style.opacity === '0.999' ? '1' : '0.999', 'important'); };
      for (let i = 0; first && i < 20; i++) { await Promise.race([got, new Promise((r) => setTimeout(r, 150))]); if (first) await p.evaluate(nudge).catch(() => {}); }
      if (first) throw new Error('vxkit: the browser sent no screencast frame');
    },
    // Leave a stretch out of the video: what happens between the two calls is not shown, and takes no time. A cut
    // from the start makes the video open on the picture the cut ends with.
    cut(fromStart) { const c = { a: fromStart && frames.length ? frames[0].ts : now(), b: Infinity }; cuts.push(c); return () => { c.b = now(); }; },
    at(t) { return timeOf(t, frames.length ? frames[0].ts : t, cuts); },
    async stop() {
      const end = now(); on = false;
      await cdp.send('Page.stopScreencast').catch(() => {}); await Promise.all(writes);
      return timeline(frames, cuts, end, step);
    },
  };
}
// A moment on the browser's clock as seconds into the video, the cuts taken out.
function timeOf(t, t0, cuts) { let s = t - t0; for (const c of cuts) if (c.b <= t) s -= c.b - c.a; else if (c.a < t) s -= t - c.a; return Math.max(0, s); }
// The frames as the video shows them. Inside a cut only the last frame is kept, shown from the moment the cut began,
// since that is the picture the page had when recording went on. Then every frame is given a whole tick of the video's
// clock: the browser draws on a steady 60 a second, so frames that follow one another keep their spacing exactly (a
// frame it dropped stays a gap of two), and a frame after a pause takes the tick nearest its time. Left to round each
// time by itself, the encoder would now and then put two frames on one tick and leave the next empty.
function timeline(frames, cuts, end, step) {
  if (!frames.length) return { shots: [], ticks: 0, seconds: 0 };
  const t0 = frames[0].ts, shots = [];
  for (const f of frames) {
    const c = cuts.find((q) => f.ts >= q.a && f.ts < q.b), at = timeOf(f.ts, t0, cuts);
    if (c && shots.length && shots[shots.length - 1].cut === c) shots[shots.length - 1] = { at, ts: f.ts, file: f.file, cut: c };
    else if (shots.length && at <= shots[shots.length - 1].at) shots[shots.length - 1] = { at: shots[shots.length - 1].at, ts: f.ts, file: f.file, cut: c };
    else shots.push({ at, ts: f.ts, file: f.file, cut: c });
  }
  let tick = -1, prev = -Infinity;
  for (const s of shots) {
    tick = s.at - prev < step * 2.5 ? tick + Math.max(1, Math.round((s.at - prev) / step)) : Math.max(tick + 1, Math.round(s.at / step));
    prev = s.at; s.tick = tick;
  }
  const ticks = Math.max(Math.round(timeOf(end, t0, cuts) / step), tick + Math.round(0.2 / step));
  return { shots, ticks, seconds: ticks * step };
}
// How steady the motion was: of the frames that came straight after another (within two and a half ticks, by the
// browser's own clock, so a cut counts for nothing), the share that came on the very next tick. A busy machine drops
// frames; record again when it is quiet.
function steadiness(shots, step) {
  let moving = 0, late = 0;
  for (let i = 1; i < shots.length; i++) { const g = shots[i].ts - shots[i - 1].ts; if (g < step * 2.5) { moving++; if (g > step * 1.5) late++; } }
  return moving ? +(1 - late / moving).toFixed(3) : 1;
}
// The encode. ffmpeg is handed every tick's frame in turn, a held frame as many times as it has ticks: the video's
// frames are then the browser's, one for one. (A list of images with durations looks cheaper and is not exact: ffmpeg
// reads an image's time in twenty-fifths of a second, and 60 frames a second come out as 25 that judder.)
async function encode(dir, tl, fps, crf, mp4) {
  fs.writeFileSync(path.join(dir, 'frames.tsv'), tl.shots.map((s) => s.tick + '\t' + s.file + '\n').join(''));
  // sRGB frames to BT.709 video, said as such, so a player shows the page's colours; even sizes for 4:2:0.
  const vf = 'crop=trunc(iw/2)*2:trunc(ih/2)*2,scale=out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p';
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'png', '-i', '-', '-vf', vf,
    '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-g', String(fps * 4), '-pix_fmt', 'yuv420p',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
    '-movflags', '+faststart', '-an', mp4], { stdio: ['pipe', 'ignore', 'pipe'] });
  let said = ''; ff.stderr.on('data', (d) => { said += d; }); ff.stdin.on('error', () => {});
  const done = new Promise((res) => ff.on('close', res));
  for (let i = 0; i < tl.shots.length && ff.exitCode == null; i++) {
    const buf = fs.readFileSync(path.join(dir, tl.shots[i].file)), n = (i + 1 < tl.shots.length ? tl.shots[i + 1].tick : tl.ticks) - tl.shots[i].tick;
    for (let k = 0; k < n && ff.exitCode == null; k++) if (!ff.stdin.write(buf)) await Promise.race([once(ff.stdin, 'drain'), done]);
  }
  ff.stdin.end();
  if (await done) throw new Error('vxkit: ffmpeg could not write ' + mp4 + ': ' + said.trim());
}

const KEY = { Control: 'Ctrl', ControlOrMeta: 'Ctrl', Meta: 'Cmd', Escape: 'Esc', Delete: 'Del', ' ': 'Space', PageDown: 'Page Down', PageUp: 'Page Up' };
const keyCaps = (key) => key.split('+').filter(Boolean).map((k) => (/^Arrow/.test(k) ? { i: k.slice(5).toLowerCase() } : { t: KEY[k] || (k.length === 1 ? k.toUpperCase() : k) }));

/**
 * Serve `root`, open index.html#<scenario> and start recording.
 * Options: name (the files' name), scenario, w and h (1440 by 900), scheme ('light' or 'dark'), fps (60), crf (18),
 * chapterAt ('tl', 'tr', 'bl' or 'br'), timeout (ms a helper waits for its element, 10000), locale ('en-US'),
 * timezone ('UTC'), page (the page to open under root: 'index.html'; the coffee company's is 'coffee/index.html').
 */
async function session(root, opts = {}) {
  const { name = 'walkthrough', scenario = '', w = 1440, h = 900, scheme = process.env.VX_SCHEME || 'light' } = opts;   // VX_SCHEME=dark records in the dark scheme
  const fps = +(process.env.VX_FPS || opts.fps || 60) > 30 ? 60 : 30, step = 1 / fps, crf = +(process.env.VX_CRF || opts.crf || 18);   // the browser draws 60 a second: every frame, or every other
  const SNAP = process.env.VX_SNAP, NOVID = process.env.VX_NOVIDEO === '1';
  root = path.resolve(root);
  const pageFile = opts.page || 'index.html';
  if (!fs.existsSync(path.join(root, pageFile))) throw new Error('vxkit: no ' + pageFile + ' in ' + root);
  const errs = [], { server, base } = await serve(root, errs);
  const tmp = path.join(os.tmpdir(), 'vx-' + name);                 // where the frames wait for the encode
  fs.rmSync(tmp, { recursive: true, force: true }); if (!NOVID) fs.mkdirSync(tmp, { recursive: true });
  const browser = await chromium.launch();
  // The same page on every machine: one device pixel a CSS pixel, English, UTC; and "Copy link" may use the clipboard.
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, colorScheme: scheme === 'dark' ? 'dark' : 'light',
    locale: opts.locale || 'en-US', timezoneId: opts.timezone || 'UTC', permissions: ['clipboard-read', 'clipboard-write'] });
  ctx.setDefaultTimeout(opts.timeout || 10000);
  const shown = { chapter: '', at: opts.chapterAt || 'tl', cap: '', n: '', title: null, cur: { x: Math.round(w * .62), y: Math.round(h * .66) } };
  await ctx.exposeBinding('__vxAsk', () => shown);
  await ctx.addInitScript(overlay, { scheme });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(e.message));
  // VX_LOOK=<id> opens the page with a look under trial (app/looks/<id>/); it is kept for the tab, so reloads keep it.
  const look = process.env.VX_LOOK ? '?look=' + encodeURIComponent(process.env.VX_LOOK) : '';
  await p.goto(base + pageFile + look + (scenario ? '#' + scenario : ''), { waitUntil: 'load' });

  // One call into the overlay; a page that is reloading is waited for.
  const vx = async (fn, ...args) => {
    for (let i = 0; ; i++) {
      try { return await p.evaluate(([f, a]) => window.__vx[f](...a), [fn, args]); } catch (e) {
        if (i > 2 || !/context was destroyed|navigat|reading '\w+'\)|__vx/i.test(String(e))) throw e;
        await p.waitForLoadState('domcontentloaded').catch(() => {}); await p.waitForTimeout(50);
      }
    }
  };
  const geist = await vx('fonts', 8000);
  if (!geist) errs.push('Geist did not load: the captions are in the system font');
  await vx('cur', shown.cur.x, shown.cur.y);          // the pointer shows; the page is told nothing until it moves

  const rec = NOVID ? null : await recorder(ctx, p, tmp, step);
  if (rec) await rec.start();
  const began = Date.now() / 1000, said = [];
  let posterAt = null, snapN = 0, acted = false;

  const wait = (ms) => p.waitForTimeout(ms);
  const loc = (sel) => (typeof sel === 'string' ? p.locator(sel).first() : sel);
  const bring = (l, block) => l.evaluate((e, b) => window.__vx.bring(e, b), block || '');
  const box = async (sel) => { const l = loc(sel); await bring(l); return l.boundingBox(); };

  // Snapshot mode: the page as static, editable HTML (scripts and overlay out, the folder's stylesheets inlined, form
  // state and scroll kept) and a screenshot without the overlay. The moment the overlay is hidden is cut from the video.
  const snap = async (text) => {
    const dir = path.join(path.resolve(SNAP), name); fs.mkdirSync(dir, { recursive: true });
    const n = String(++snapN).padStart(2, '0');
    await wait(450);
    const html = await p.evaluate(async (rel) => {
      document.querySelectorAll('input').forEach((i) => { if (i.type === 'checkbox' || i.type === 'radio') { if (i.checked) i.setAttribute('checked', ''); else i.removeAttribute('checked'); } else i.setAttribute('value', i.value); });
      document.querySelectorAll('textarea').forEach((t) => { t.textContent = t.value; });
      document.querySelectorAll('select').forEach((s) => [...s.options].forEach((o) => (o.selected ? o.setAttribute('selected', '') : o.removeAttribute('selected'))));
      document.querySelectorAll('[data-snap-scroll]').forEach((e) => e.removeAttribute('data-snap-scroll'));
      document.querySelectorAll('body *').forEach((e) => { if (e.scrollTop > 0 || e.scrollLeft > 0) e.setAttribute('data-snap-scroll', e.scrollTop + ',' + e.scrollLeft); });
      const local = (u) => { try { const a = new URL(u, document.baseURI); return a.origin === location.origin ? a : null; } catch (e) { return null; } };
      const css = new Map();
      for (const l of document.querySelectorAll('link[rel~="stylesheet"][href]')) {
        const a = local(l.getAttribute('href')); if (!a) continue;
        try {   // a url() in a stylesheet is relative to the stylesheet: said from the folder's root instead
          const t = await (await fetch(a.href)).text();
          css.set(l.getAttribute('href'), t.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (m, q, u) => {
            if (/^(data:|#)/.test(u)) return m;
            const b = local(new URL(u, a.href).href); return b ? 'url(' + q + b.pathname.slice(1) + b.search + q + ')' : m;
          }));
        } catch (e) { /* left as a link */ }
      }
      const c = document.documentElement.cloneNode(true);
      c.querySelectorAll('script, vx-overlay, link[data-vx], base').forEach((e) => e.remove());
      c.querySelectorAll('link[rel~="stylesheet"][href]').forEach((l) => {
        const t = css.get(l.getAttribute('href')); if (t == null) return;
        const s = document.createElement('style'); s.setAttribute('data-from', l.getAttribute('href')); s.textContent = t; l.replaceWith(s);
      });
      const b = document.createElement('base'); b.setAttribute('href', rel); c.querySelector('head').prepend(b);
      const r = document.createElement('script');
      r.textContent = "addEventListener('load',()=>{document.querySelectorAll('[data-snap-scroll]').forEach(e=>{const v=e.getAttribute('data-snap-scroll').split(',');e.scrollTop=+v[0];e.scrollLeft=+v[1];});scrollTo(" + scrollX + ',' + scrollY + ');});';
      c.querySelector('body').append(r);
      return '<!doctype html>\n' + c.outerHTML;
    }, (path.relative(dir, root).split(path.sep).join('/') || '.') + '/');
    fs.writeFileSync(path.join(dir, n + '.html'), html);
    const back = rec ? rec.cut() : () => {};
    await vx('hide', true); await p.screenshot({ path: path.join(dir, n + '.png') }); await vx('hide', false); await wait(120);
    back();
    fs.appendFileSync(path.join(dir, 'captions.tsv'), n + '\t' + String(text).replace(/<[^>]+>/g, '') + '\n');
  };

  /** A caption, with its step number in the smalt circle. An empty text takes the caption away. */
  const say = async (text, n) => {
    shown.cap = text || ''; shown.n = n == null ? '' : String(n); acted = true;
    await vx('cap', shown.cap, shown.n);
    if (text) { said.push(Date.now() / 1000); if (SNAP) await snap(text); }
  };
  /** A small label that stays at the top left, such as "B2 · Detailed". An empty text takes it away. */
  const chapter = async (text, o = {}) => { shown.chapter = text || ''; if (o.at) shown.at = o.at; await vx('chapter', shown.chapter, shown.at); };
  /** A ring on an element; the rest of the page dims a little. It follows the element until unring(). */
  const ring = async (sel, pad) => {
    const l = loc(sel); await bring(l);
    await l.evaluate((e, a) => window.__vx.ring(e, a.pad, a.sel), { pad: pad == null ? 6 : pad, sel: typeof sel === 'string' ? sel : '' });
    return l.boundingBox();
  };
  const unring = () => vx('unring');
  // The pointer's path: eased, slightly bowed, one real mouse move a frame, so the page's own hovers answer on the way.
  const moveTo = async (x, y, ms) => {
    const from = { ...shown.cur }, dist = Math.hypot(x - from.x, y - from.y);
    if (dist < 1) await p.mouse.move(x, y);
    else {
      const dur = ms || Math.max(300, Math.min(900, 240 + dist * 0.55)), bow = Math.min(46, dist * 0.07) * (x >= from.x ? -1 : 1);
      const cx = (from.x + x) / 2 - (y - from.y) / dist * bow, cy = (from.y + y) / 2 + (x - from.x) / dist * bow, t0 = Date.now();
      for (let t = 0; t < 1;) {
        t = Math.min(1, (Date.now() - t0) / dur); const k = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, u = 1 - k, lap = Date.now();
        await p.mouse.move(u * u * from.x + 2 * u * k * cx + k * k * x, u * u * from.y + 2 * u * k * cy + k * k * y);   // a move takes a frame
        if (Date.now() - lap < 6) await new Promise((r) => setTimeout(r, 8));
      }
    }
    shown.cur = { x, y };
  };
  /** Move the pointer to an element, smoothly. It lands on the centre of a small one, near the top left of a large one. */
  const glide = async (sel, o = {}) => {
    const bb = await box(sel); if (!bb) throw new Error('vxkit: nothing to point at: ' + sel);
    const x = bb.x + (o.dx == null ? Math.min(bb.width / 2, 140) : o.dx), y = bb.y + (o.dy == null ? Math.min(bb.height / 2, 22) : o.dy);
    await moveTo(x, y, o.ms); return { x, y };
  };
  /** Point at an element and stay on it, so its hover state or hover card shows. */
  const hover = async (sel, o = {}) => { const q = await glide(sel, o); await wait(o.after == null ? 600 : o.after); return q; };
  /** Ring, glide, ripple, click. Options: ring (false for none), pad, hold (ms the ring shows first), after, dx, dy. */
  const tap = async (sel, o = {}) => {
    const l = loc(sel);
    if (o.ring !== false) { await ring(l, o.pad); await wait(o.hold == null ? 700 : o.hold); }
    const q = await glide(l, o); await wait(140);
    await vx('ripple', q.x, q.y); await p.mouse.down(); await wait(70); await p.mouse.up();
    if (o.ring !== false) await unring();
    await wait(o.after == null ? 700 : o.after);
  };
  /** Type into whatever has the focus (a command bar that Ctrl K opened, say), at a human pace. */
  const type = async (text, o = {}) => {
    let seed = 0x9e3779b1; for (const ch of text) seed = (Math.imul(seed, 31) + ch.charCodeAt(0)) >>> 0;
    const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;      // the same pauses every run
    for (const ch of text) { await p.keyboard.type(ch); await wait(ch === ' ' ? 80 + rnd() * 60 : /[.,;:!?]/.test(ch) ? 140 + rnd() * 110 : 42 + rnd() * 58); }
    await wait(o.after == null ? 450 : o.after);
  };
  /** Tap a field, then type into it. What the field held is replaced unless clear is false. */
  const typeIn = async (sel, text, o = {}) => {
    await tap(sel, { hold: 400, ...o, after: 250 });
    const held = await p.evaluate(() => { const a = document.activeElement; return !!a && (a.isContentEditable ? a.textContent !== '' : !!a.value); });
    if (held && o.clear !== false) await p.keyboard.press('ControlOrMeta+a');
    await type(text, o);
  };
  /** Press a key ('Control+k', 'ArrowDown', 'Enter'); it shows beside the caption for a moment. Options: times, gap, after. */
  const press = async (key, o = {}) => {
    for (let i = 0, times = o.times || 1; i < times; i++) {
      await vx('keys', keyCaps(key)); await wait(i ? 60 : 220);
      await p.keyboard.press(key);
      await wait(i + 1 < times ? (o.gap == null ? 260 : o.gap) : (o.after == null ? 600 : o.after));
    }
  };
  /** Scroll an element into view, smoothly, and wait until the page is still. Options: block ('center'), after. */
  const scrollTo = async (sel, o = {}) => { await bring(loc(sel), o.block || 'center'); await wait(o.after == null ? 300 : o.after); };
  /** Choose an option of a select element. */
  const pick = async (sel, value, o = {}) => {
    await ring(sel); await wait(o.hold == null ? 600 : o.hold); await glide(sel); await wait(150);
    await loc(sel).selectOption(value); await unring(); await wait(o.after == null ? 700 : o.after);
  };
  /**
   * A title card over the whole page, with the chapter above it if one is set. Called before anything else, the video
   * opens on the card. Options: ms (2600); during, a function run while the card hides the page; stay, to leave the
   * card up (a video that ends on it).
   */
  const title = async (text, sub, o = {}) => {
    const opening = rec && !acted && Date.now() / 1000 - began < 1.5, back = opening ? rec.cut(true) : null; acted = true;
    shown.title = [text, sub || '']; await vx('title', text, sub || '', shown.chapter); await wait(opening ? 560 : 450);
    if (back) back();
    const t0 = Date.now(); if (o.during) await o.during();
    await wait(Math.max(0, (o.ms || 2600) - (opening ? 0 : 450) - (Date.now() - t0)));
    if (o.stay) return;
    shown.title = null; await vx('untitle'); await wait(500);
  };
  /**
   * Another scenario: the address's #name changes; reload starts the page again on it. The reload itself is cut from
   * the video, and the caption, chapter, pointer and any title card come back as they were.
   */
  const go = async (scn, o = {}) => {
    await p.evaluate((s) => { location.hash = s; }, scn);
    if (o.reload) {
      const back = rec ? rec.cut() : () => {};
      await p.reload({ waitUntil: 'load' }); await vx('fonts', 8000); await vx('cur', shown.cur.x, shown.cur.y); await wait(150);
      back();
    }
    await wait(o.after == null ? 300 : o.after);
  };
  /** Take the poster from this moment (otherwise: the first caption, once its ring has had time to arrive). */
  const poster = () => { posterAt = Date.now() / 1000; };
  const close = async () => { await ctx.close().catch(() => {}); await browser.close().catch(() => {}); server.close(); };
  /** Stop, and write <name>.mp4, <name>.jpg and <name>-sheet.png into outDir. */
  const finish = async (outDir) => {
    await say(''); await unring().catch(() => {}); await wait(350);
    if (!rec) { await close(); return { mp4: '(no video)', mb: 0, seconds: +(Date.now() / 1000 - began).toFixed(1), errs }; }
    const pick1 = posterAt != null ? posterAt : said.length ? Math.min(said[0] + 0.9, said.length > 1 ? Math.max(said[0] + 0.3, said[1] - 0.15) : Infinity) : began + (Date.now() / 1000 - began) / 3;
    const at = rec.at(pick1), tl = await rec.stop();
    await close();
    outDir = path.resolve(outDir); fs.mkdirSync(outDir, { recursive: true });
    const mp4 = path.join(outDir, name + '.mp4'), jpg = path.join(outDir, name + '.jpg'), png = path.join(outDir, name + '-sheet.png');
    await encode(tmp, tl, fps, crf, mp4);
    const shot = tl.shots.filter((s) => s.at <= Math.min(at, tl.seconds)).pop() || tl.shots[0];
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(tmp, shot.file), '-frames:v', '1', '-q:v', '2', '-update', '1', jpg]);
    sheet(mp4, png, 3);
    if (process.env.VX_KEEP !== '1') fs.rmSync(tmp, { recursive: true, force: true });
    return { mp4, poster: jpg, sheet: png, mb: +(fs.statSync(mp4).size / 1e6).toFixed(2), seconds: +tl.seconds.toFixed(1), fps, frames: tl.shots.length, steady: steadiness(tl.shots, step), errs };
  };
  return { p, base, errs, wait, loc, box, say, chapter, ring, unring, glide, hover, tap, type, typeIn, press, scrollTo, pick, title, go, poster, finish, close };
}
module.exports = { session };
