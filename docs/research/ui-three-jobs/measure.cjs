// measure.cjs: adds to a COPY of tools/browser/tour.cjs what the review of 2026-11-29 measured at each stop
// (docs/research/ui-three-jobs.md), and writes the copy next to tour.cjs so its helpers still resolve.
//
//   node docs/research/ui-three-jobs/measure.cjs            writes tools/browser/tour-measured.cjs (not committed)
//   TOUR_DEVICE=desktop TOUR_SCALE=2 node tools/browser/tour-measured.cjs <appDir> <outDir> docs/research/ui-three-jobs/walk.json
//
// Each stop's entry in metrics.json gains `view`: what is on screen in the window, counted as the Data model rounds
// counted it (tools/explorer/peer/tools/render.cjs), with hidden and covered text left out:
//   words          visible words            long      runs of text of more than 12 words
//   controls       buttons, links, fields   filled    controls filled in the action colour (ADR 0028: at most one)
//   boxes          elements bordered on all four sides, 80 px wide or more
//   sizes          words by font size       cards     canvas cards in the window
//   pageScreens    the page's height in windows       sheetScreens   the open panel's
//   tabs           the open panel's tabs
// A stop's "rects": [selectors] also saves where those elements stand, for pins on a screenshot.
// Before it measures, the copy lets finite animations and transitions arrive (the map's levels cross-fade), 2.5 s at most.
const fs = require('node:fs');
const path = require('node:path');
const src = path.join(__dirname, '..', '..', '..', 'tools', 'browser', 'tour.cjs');
const out = path.join(path.dirname(src), 'tour-measured.cjs');
let s = fs.readFileSync(src, 'utf8');
const put = (hook, text, after = true) => {
  if (!s.includes(hook)) throw new Error(`tour.cjs has changed: no "${hook.trim()}"`);
  s = s.replace(hook, after ? hook + text : text + hook);
};
put('  const measure = async (stop) => {', `
    await p.evaluate(() => { const roots = [document, ...[...document.querySelectorAll("*")].filter((e) => e.shadowRoot).map((e) => e.shadowRoot)]; const going = roots.flatMap((r) => r.getAnimations()).filter((a) => a.playState === "running" && a.effect && a.effect.getComputedTiming().iterations !== Infinity); return Promise.race([Promise.all(going.map((a) => a.finished.catch(() => {}))), new Promise((r) => setTimeout(r, 2500))]); });
    await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));`);
put('    m.name = stop.name;', `
    if (stop.rects) m.rects = await p.evaluate((sels) => Object.fromEntries(sels.map((q) => { const roots = [document, ...[...document.querySelectorAll("*")].filter((e) => e.shadowRoot).map((e) => e.shadowRoot)]; let e = null; for (const r of roots) { e = r.querySelector(q); if (e) break; } if (!e) return [q, null]; const b = e.getBoundingClientRect(); return [q, { x: Math.round(b.x), y: Math.round(b.y + scrollY), w: Math.round(b.width), h: Math.round(b.height) }]; })), stop.rects);
    m.view = await p.evaluate(() => {
      const count = (t) => (t.match(/[A-Za-z0-9][A-Za-z0-9'’.,:%×·-]*/g) || []).length;
      const W = innerWidth, H = innerHeight;
      const roots = [document];
      for (const e of document.querySelectorAll('*')) if (e.shadowRoot) roots.push(e.shadowRoot);
      const clampX = (x) => Math.min(W - 1, Math.max(0, x)), clampY = (y) => Math.min(H - 1, Math.max(0, y));
      const onTop = (root, el, x, y) => {
        const top = root.elementFromPoint ? root.elementFromPoint(clampX(x), clampY(y)) : document.elementFromPoint(clampX(x), clampY(y));
        if (!top) return false;
        return top === el || el.contains(top) || top.contains(el);
      };
      const shown = (st) => !(st.visibility === 'hidden' || st.display === 'none' || +st.opacity === 0);
      const inView = (bb) => bb.width > 0 && bb.height > 0 && bb.bottom > 0 && bb.top < H && bb.right > 0 && bb.left < W;
      let words = 0, long = 0, runs = 0; const sizes = {};
      for (const root of roots) {
        const w = document.createTreeWalker(root === document ? document.body : root, NodeFilter.SHOW_TEXT);
        while (w.nextNode()) {
          const t = w.currentNode, el = t.parentElement; if (!el || !t.textContent.trim()) continue;
          if (el.closest('script,style,noscript,template')) continue;
          const fold = el.closest('details:not([open])'); if (fold && !el.closest('summary')) continue;
          const st = getComputedStyle(el); if (!shown(st)) continue;
          const r = document.createRange(); r.selectNodeContents(t); const bb = r.getBoundingClientRect();
          if (!inView(bb)) continue;
          if (st.pointerEvents !== 'none' && !onTop(root, el, bb.left + Math.min(bb.width / 2, 8), bb.top + bb.height / 2)) continue;
          const n = count(t.textContent); if (!n) continue;
          words += n; runs++; if (n > 12) long++;
          const fs = String(Math.round(parseFloat(st.fontSize) * 2) / 2); sizes[fs] = (sizes[fs] || 0) + n;
        }
      }
      const action = (() => { const d = document.createElement('i'); d.style.color = 'var(--action)'; document.body.append(d); const c = getComputedStyle(d).color; d.remove(); return c; })();
      const ctl = 'button, a[href], select, input:not([type=hidden]), textarea, summary, [role=button], [role=tab], [role=link], [tabindex]:not([tabindex="-1"])';
      let controls = 0, filled = 0; const filledSaid = [];
      for (const root of roots) for (const e of root.querySelectorAll(ctl)) {
        const bb = e.getBoundingClientRect(); if (!inView(bb) || e.disabled) continue;
        const st = getComputedStyle(e); if (!shown(st)) continue;
        if (!onTop(root, e, bb.left + bb.width / 2, bb.top + bb.height / 2)) continue;
        controls++;
        if (st.backgroundColor === action) { filled++; filledSaid.push((e.innerText || e.getAttribute('aria-label') || '').replace(/\\s+/g, ' ').trim().slice(0, 30)); }
      }
      let boxes = 0;
      for (const root of roots) for (const e of root.querySelectorAll('*')) {
        if (!(e instanceof HTMLElement)) continue;
        const bb = e.getBoundingClientRect(); if (bb.width < 80 || bb.height < 28 || !inView(bb)) continue;
        const st = getComputedStyle(e); if (!shown(st)) continue;
        const sides = ['Top', 'Right', 'Bottom', 'Left'].filter((s) => parseFloat(st['border' + s + 'Width']) > 0 && st['border' + s + 'Style'] !== 'none' && !/, 0\\)$|transparent/.test(st['border' + s + 'Color'])).length;
        if (sides === 4 && onTop(root, e, bb.left + 3, bb.top + 3)) boxes++;
      }
      const cards = [...document.querySelectorAll('#canvas g.card')].filter((g) => inView(g.getBoundingClientRect())).length;
      const sheet = document.getElementById('sheet');
      const sheetOpen = sheet && !sheet.hidden && sheet.getBoundingClientRect().width > 0;
      const tabs = sheetOpen ? [...sheet.querySelectorAll('[role=tab]')].map((x) => x.innerText.replace(/\\s+/g, ' ').trim()) : [];
      let sheetH = 0; if (sheetOpen) for (const x of [sheet, ...sheet.querySelectorAll('*')]) if (x.scrollHeight > sheetH && (x === sheet || getComputedStyle(x).overflowY !== 'visible')) sheetH = x.scrollHeight;
      return { w: W, h: H, words, runs, long, sizes, controls, filled, filledSaid, boxes, cards, pageScreens: +(document.documentElement.scrollHeight / H).toFixed(2), sheetScreens: sheetOpen ? +(sheetH / H).toFixed(2) : 0, tabs, hash: location.hash };
    });`);
fs.writeFileSync(out, s);
console.log(`wrote ${path.relative(process.cwd(), out)}`);
