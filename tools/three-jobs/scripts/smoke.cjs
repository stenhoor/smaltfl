// smoke.cjs: go through the whole prototype once and say what is broken. One line a case, a summary, exit 1 if any failed.
//
//   node scripts/smoke.cjs [--only view,view] [--scenario name] [--all] [--shots DIR] [--app DIR] [--page index.html]
//
// For every scenario (State.scenarios()), in each of three windows (1440x900 light, 1440x900 dark, 390x844 light):
//   every view the frame knows or someone registered (Shell.views, App.views()): go there, wait until it is still,
//   draw it once more as a change of the data would (App.refresh(): its update, where it has one), and judge it;
//   then, where they are registered, the panel on a file (App.openPanel({ kind: 'file', id: State.files()[0].id }),
//   from Overview and from Pipeline) and the decide sheet where a day waits.
// A case fails on: a page error (a view that throws, in its mount or in its update, is one: core.js reports it to
//   the console), a view the host marks data-error, a missing file, anything reaching past the window's right edge
//   (or a page, a panel or a sheet that scrolls sideways inside the frame), a pane's bar too full for its window (the
//   view's sub line or its actions are cut off), a text size outside 12, 13, 15, 17, 20, 24 and 32 px or a weight
//   outside 400, 500 and 600 (text inside an SVG aside).
// A view nobody built yet (its host carries data-missing) is skipped, and counted.
// On the 1440x900 light window each view's line ends with the words in view, and says so where they are more than
// BRIEF section 2 allows (200; 250 where someone decides). The words inside the month's calendar day cells are
// counted apart and the rest is held to the 200 (250). That is a note, never a failure. But the words TO READ in the
// cells (names and labels; a day's numeral, a bare count and a unit after a number left out: BUILD.md section 4) are a
// case of their own on every scenario's overview at 1440x900, light and dark: at most 45.
// One case more, the picture-first rule (BUILD.md section 4): the paused morning's first screen at 1440x900, dark,
// has at most three sentences (visible runs of text of seven words or more, as walk.cjs counts them) outside the
// headline's. It was marked EXPECTED to fail while the day cell, Why and What waits were rebuilt picture-first; it
// passes since the page's first round and is a failure again (a case marked in EXPECTED_FAIL prints "xfail" or "XPASS").
// Two more on the overview (the page's first round): a past day's panel (Mon Mar 11, Thu Mar 7, Tue Mar 19, Tue Mar 12)
// at 1440x900 dark holds at most three sentences outside the headline; and no visible text in the calendar's cells or
// the panel ends in an ellipsis at 1366x768 and 1180x820. Each says whose element holds what is wrong: the page's own
// fails; another part's alone (the day cell, Why, What waits, the choice) prints "xfail" with its name. Two on the
// panel's fit: at 1366x768 the paused morning's What waits ends above the pinned foot; at 1410x990 on Thu Mar 7 nothing
// is under the foot and What went out is its one line (rulings-5 17). Three of the second round (rulings 3, 6 and 19): a past
// day's panel at 1440x900 (Mon Mar 11, Thu Mar 7, Tue Mar 19, Tue Mar 12) has no element between the masthead and the
// headline, and the way back to the day that waits in the masthead; at 1024x768 every paused morning's Decide is inside
// the first view (8 px clear of the scrolling view's foot) and nothing of the panel is sticky; no title or accessible name on the paused morning says a file's
// rows were "as usual" (Access reviews arrived with none). Two of the third round (rulings 15 and 16): the calendar's grid
// holds no event bar; at 1366x768 on today-shift the main view does not scroll and the key stands above the card's foot.
//
//   --only overview,pipeline   these cases only: view names, and "panel" and "sheet" for the two that follow the views
//   --scenario today-empty     one scenario
//   --all                      two more windows: 1180x820 and 820x1180, light (the four sizes of BRIEF section 2)
//   --shots DIR                a screenshot of every case, DIR/<scenario>.<window>.<case>.png
//   --app DIR, --page FILE     another copy of the app (default ../app beside this script), another page of it
//
// Four cases of the fifth look, in a browser whose scrollbars take room (a Windows browser's; Playwright hides them): the
// overview's panel comes to rest on every day of the month at 1410x990 and on a quiet, an unusual and the waiting day
// at 1366x768, 1920x1080 and 3440x1270. SMOKE_SCROLLBARS=real runs every other case with such scrollbars too.
//
// Twenty-two of the expanded day (the fifth look, rulings 2 and 5), in a browser whose scrollbars take room, dark: on
// the paused morning, Tue Mar 19, Mon Mar 11 and Tue Mar 26 at 3440x1270, 1920x1080, 1410x990, 1366x768 and 390x844,
// the day opened as a person drills in, then judged (as above), with the docked panel absent, exactly one Decide on
// screen where the day waits, the address naming the day, the day at rest, and Escape giving the month back on the
// same day with the focus on what opened it; Pipeline still docking a file's panel; the address surviving a reload,
// and Back leaving the expanded day. The case "panel on a file, from overview" now judges the expanded day (the
// overview claims a file, core.js), and is kept under its name.
//
// The fifth look's second set (rulings A, B, D, E): where the room holds the month whole and the day in two columns
// (3440x1270, 2560x1440) the day is open always, so the cases above that press days there judge the open day (it comes
// to rest; a drill inside it; Escape leaves it alone, no way back to a month). Then: at 3440x1270 and 2560x1440
// "#today-empty" is open from the first frame that has the overview (no collapsed form first), in two columns, one
// Decide in view, the address as typed, and the month does not move when a day or a file's name is pressed; at
// 1920x1080 Tue Mar 26 expanded has the closest call's file open (Pen tests), marked aria-current on the lane, not in
// the address, and another mark pressed opens and marks that file; Thu Mar 7 expanded has no column under 40% filled
// at 1920x1080 and 3440x1270; the rail's card ends within 24 px of its month while the day keeps the view's height.
//
// The page's rulings of the fourth set (rulings-3 18, 20, 22, 23, 24, 25), scrollbars taking room, dark: at 3440x1270
// the month's left edge and the day's right edge stand at the masthead's (24 px and more inside the view); after
// ArrowLeft twice in the always-open form the address names the day, in place, and the day picked is the focused day; at
// 1920x1080 the rail lists the month's days that needed a look (it replaces rulings E's "card as tall as its month") and
// a press on one opens that day; at 1366x768, 1024x768 and 390x844 on the paused morning expanded, Why's pictures (its
// ring and its axis) end above the pinned choice; the story column does not scroll at 1920x1080 on Wed Mar 27; a resize
// from 2560 to 1920 with a check open keeps the focus on the check and Escape closes it; Back after Escape returns to the
// expanded day and Forward undoes it; a file the record does not know opens the day's cause. The second set's case of a
// day pressed at 3440 and 2560 now wants the address to name that day.
//
// The page's rulings of the sixth set (rulings-5 17 to 24), scrollbars taking room: what went out one line where all
// went out, no week band beside the whole month, each palette's own solid marks, no Month tab beside the whole month,
// the arrows across a month's edge, the calm list filling the story column, the closest call's label in two lines and
// the sidebar's foot whole (the block's head says each).
//
// The page's rulings of the fifth set (rulings-4 14 to 17), scrollbars taking room, dark: at 1920x1080 the rail's rows
// in February and March are each one line (glyph, date, the short name of what the headline is about, never cut, and
// the headline's figure, never a raw score, never "0 rows" for a file that has rows; Tue Feb 20 reads "in capitals"); after
// a click on Tue Mar 26, Enter, ← and Escape, Mon Mar 25 is the one day picked, focused and in the address
// (#today-empty/on/2024-03-25, which a reload keeps), nothing else lit and no hover card until the pointer moves; the
// month and its panel run to the masthead's edges at 1920x1080 (the panel 560 px) and stand as they were at 1410x990
// and 1366x768, the paused morning's panel fitted; a check open at 1920 stays in view after the window goes to 1024x768
// or 390x844; Sun Mar 17's story column does not scroll for a sliver at 1366x768; the way back to the month is one
// control in one form (its glyph and "Month" in the 13 px sans, the glyph alone on a phone).
//
// The open file's column (the fifth look's third set, rulings-2; js/parts/evidence.js), in a browser whose scrollbars
// take room, dark: on the five days the column was judged on (Wed Mar 27 Access reviews, Tue Mar 19 Findings, Mon Mar
// 11 Backups, Tue Mar 26 Pen tests, Sun Mar 17 CMDB) at 1920x1080 and 3440x1270, the column does not scroll, no run of
// more than six words stands in it at rest outside the rows' table, every check of State.tests that is not off is on
// show exactly once (its own button, or in a group button's data-checks), and it comes to rest; on Tue Mar 26 nothing
// in it is drawn in the warn colour; at 1920x1080 a press opens a check and Escape closes it and leaves the day open;
// at 390x844 nothing scrolls sideways.
//
// It serves the app over http on a free port, as walk.cjs does (the server is the same).
'use strict';
const { chromium } = require('playwright');
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.txt': 'text/plain; charset=utf-8' };

const WINDOWS = [
  { id: '1440-light', w: 1440, h: 900, scheme: 'light', words: true },
  { id: '1440-dark', w: 1440, h: 900, scheme: 'dark' },
  { id: '390-light', w: 390, h: 844, scheme: 'light' },
];
const MORE_WINDOWS = [
  { id: '1180-light', w: 1180, h: 820, scheme: 'light' },
  { id: '820-light', w: 820, h: 1180, scheme: 'light' },
];
const SIZES = [12, 13, 15, 17, 20, 24, 32], WEIGHTS = [400, 500, 600];
const WORDS = 200;                       // BRIEF section 2: the words a 1440x900 first screen may show, outside the calendar's cells
const CELL_WORDS = 45;                   // BUILD.md section 4: the words TO READ (names and labels) the month's calendar day cells
                                         // may hold at 1440x900; day numerals, bare counts and units are not words to read
const SENTENCES = 3;                     // BUILD.md section 4: sentences on the paused morning's first screen, outside the headline's
const EXPECTED_FAIL = new Set([]);              // cases marked as expected to fail (see the head of this file); 'sentences' passes since the page's first round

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
  const up = (e, test) => { for (let a = e.parentElement; a && a !== document.documentElement; a = a.parentElement) { if (test(getComputedStyle(a))) return true; } return false; };
  const clipped = (e) => up(e, (cs) => /(auto|scroll|hidden|clip)/.test(cs.overflowX));
  // (What is fixed to the window, and what is inside it, only follows a page that something else made wider: it is
  // not the cause. So the frame's own bars and hosts are not named for a view's overflow.)
  const follows = (e) => scrollW > w + 1 && (getComputedStyle(e).position === 'fixed' || up(e, (cs) => cs.position === 'fixed'));
  const past = [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.height && r.right > w + 1 && r.left < w && !clipped(e) && !follows(e); });
  if (scrollW > w + 1 || past.length) wrong.push('past the right edge' + (scrollW > w + 1 ? ' (the page is ' + scrollW + ' px wide)' : '') + (past.length ? ': ' + past.slice(0, 3).map(name).join(', ') : ''));
  // The frame's hosts clip what is too wide for them, so ask each one. A canvas is wider than its window by design.
  [['view', view, view && view.getAttribute('data-mode') !== 'canvas'], ['panel', document.getElementById('sh-panel'), true], ['sheet', document.getElementById('sh-sheet'), true]].forEach(([what, el, ask]) => {
    if (!el || !ask || !el.getClientRects().length || el.scrollWidth <= el.clientWidth + 1) return;
    const edge = el.getBoundingClientRect().left + el.clientLeft + el.clientWidth;
    const who = [...el.querySelectorAll('*')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > edge + 1 && !e.closest('svg') && ![...e.children].some((c) => c.getBoundingClientRect().right > edge + 1); });
    wrong.push('the ' + what + ' is too wide for its place by ' + (el.scrollWidth - el.clientWidth) + ' px' + (who.length ? ': ' + who.slice(0, 3).map(name).join(', ') : ''));
  });
  // The pane's bar is one line from 960 px. The frame's own two buttons give way first (they become icons); a sub
  // line of plain text may end in an ellipsis; anything else that is cut is too much for this window.
  const bar = document.getElementById('sh-bar');
  if (bar && bar.getClientRects().length && getComputedStyle(bar).flexWrap === 'nowrap') {
    const cut = (el) => (el && el.getClientRects().length ? Math.max(0, el.scrollWidth - el.clientWidth) : 0);
    const sub = bar.hasAttribute('data-sub-text') ? 0 : cut(bar.querySelector('.sh-bar-sub')), actions = cut(bar.querySelector('.sh-bar-actions'));
    if (sub > 1 || actions > 1) wrong.push('the bar is too full for this window: ' + [sub > 1 ? 'its sub line is cut by ' + sub + ' px' : '', actions > 1 ? 'its actions are cut by ' + actions + ' px' : ''].filter(Boolean).join(', ') + ' (SHELL.md says how much room it has)');
  }

  // Type: every text on the page that is drawn, outside drawings.
  const badSize = new Map(), badWeight = new Map();
  const judge = (el, sample) => {
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || !el.getClientRects().length) return;
    const size = Math.round(parseFloat(cs.fontSize) * 2) / 2, weight = +cs.fontWeight;
    // the brand's label face (Martian Mono: eyebrows, weekday heads, short labels) may be set at 11 (overview-3.md)
    const label = size === 11 && /Martian Mono/.test(cs.fontFamily);
    if (!sizes.includes(size) && !label && !badSize.has(size)) badSize.set(size, name(el) + ' “' + sample.trim().slice(0, 24) + '”');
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

// The words in view, counted as walk.cjs counts them: hidden, covered and folded text left out. `cells` are those inside
// the month's calendar day cells; `sentences` the visible runs of seven words or more outside the overview's headline.
const wordsInView = () => {
  const count = (t) => (t.match(/[A-Za-z0-9][A-Za-z0-9'’.,:%×·-]*/g) || []).length, W = innerWidth, H = innerHeight;
  const onTop = (el, x, y) => { const t = document.elementFromPoint(Math.min(W - 1, Math.max(0, x)), Math.min(H - 1, Math.max(0, y))); return !!t && (t === el || el.contains(t) || t.contains(el)); };
  const names = (t) => (t.match(/[A-Za-z0-9][A-Za-z0-9'’.,:%×·-]*/g) || []).filter((x) => /[A-Za-z]{2}/.test(x)).length;
  let words = 0, cells = 0, cellNames = 0; const runs = new Map(); const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (tw.nextNode()) {
    const t = tw.currentNode, el = t.parentElement;
    if (!el || !t.textContent.trim() || el.closest('script,style,noscript,template')) continue;
    const fold = el.closest('details:not([open])'); if (fold && !el.closest('summary')) continue;
    const st = getComputedStyle(el); if (st.visibility === 'hidden' || st.display === 'none' || +st.opacity === 0) continue;
    const r = document.createRange(); r.selectNodeContents(t); const bb = r.getBoundingClientRect();
    if (!bb.width || bb.bottom <= 0 || bb.top >= H || bb.right <= 0 || bb.left >= W) continue;
    if (st.pointerEvents !== 'none' && !onTop(el, bb.left + Math.min(bb.width / 2, 8), bb.top + bb.height / 2)) continue;
    words += count(t.textContent);
    if (el.closest('.ov-grid:not(.ov-bgrid) .ov-day')) { cells += count(t.textContent); cellNames += names(t.textContent); }
    let block = el; while (block && block !== document.body && /^inline/.test(getComputedStyle(block).display)) block = block.parentElement;
    if (!runs.has(block)) runs.set(block, []);
    runs.get(block).push(t.textContent);
  }
  const sentences = [...runs.entries()].filter(([block]) => !(block && block.closest && block.closest('.ov-headline')))
    .map(([, parts]) => parts.join(' ').replace(/\s+/g, ' ').trim()).filter((x) => count(x) >= 7).map((x) => x.slice(0, 60));
  return { words, cells, cellNames, sentences };
};

(async () => {
  const a = process.argv.slice(2);
  const take = (k, d) => { const i = a.indexOf(k); if (i < 0) return d; const v = a[i + 1]; a.splice(i, 2); return v; };
  const has = (k) => { const i = a.indexOf(k); if (i < 0) return false; a.splice(i, 1); return true; };
  const app = path.resolve(take('--app', path.join(__dirname, '../app'))), file = take('--page', 'index.html');
  const only = (take('--only', '') || '').split(',').map((s) => s.trim()).filter(Boolean);
  const oneScenario = take('--scenario', ''), shots = take('--shots', ''), all = has('--all');
  if (a.length) { console.error('usage: smoke.cjs [--only view,view] [--scenario name] [--all] [--shots DIR] [--app DIR] [--page FILE]'); process.exit(2); }
  if (shots) fs.mkdirSync(path.resolve(shots), { recursive: true });
  const wanted = (what) => !only.length || only.includes(what);

  const missing = [];
  const { server, base } = await serve(app, missing);
  // SMOKE_SCROLLBARS=real: scrollbars that take room, as a Windows browser draws them (Playwright hides them by default)
  const browser = await chromium.launch(process.env.SMOKE_SCROLLBARS === 'real' ? { ignoreDefaultArgs: ['--hide-scrollbars'] } : {});
  const tally = { ok: 0, failed: 0, skipped: 0, xfail: 0 };
  const failures = [];

  for (const win of WINDOWS.concat(all ? MORE_WINDOWS : [])) {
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
    const judge = async (scenario, what, notBuilt, countWords) => {
      const label = `${scenario.padEnd(15)} ${win.id.padEnd(10)} ${what}`;
      const wrong = await page.evaluate(look, { w: win.w, sizes: SIZES, weights: WEIGHTS }).catch((e) => ['the page could not be read: ' + String(e.message).split('\n')[0]]);
      [...new Set(errors)].slice(0, 3).forEach((e) => wrong.unshift('page error: ' + e));
      [...new Set(missing)].forEach((u) => wrong.unshift('missing file: ' + u));
      errors.length = 0; missing.length = 0;
      const seen = countWords && !notBuilt ? await page.evaluate(wordsInView).catch(() => null) : null;
      const rest = seen ? seen.words - seen.cells : null;
      const said = seen === null ? '' : `  · ${rest} words` + (rest > WORDS ? `, over ${WORDS} (250 where someone decides)` : '')
        + (seen.cells ? ` · ${seen.cells} in the calendar's cells, ${seen.cellNames} of them to read` + (seen.cellNames > CELL_WORDS ? `, over ${CELL_WORDS}` : '') : '');
      if (shots) await page.screenshot({ path: path.join(path.resolve(shots), `${scenario}.${win.id}.${what.replace(/[^a-z0-9]+/gi, '-')}.png`) }).catch(() => {});
      if (wrong.length) { tally.failed++; failures.push(label); console.log('FAIL  ' + label + (notBuilt ? '  (not built yet; the frame around it)' : '') + said + '\n        ' + wrong.join('\n        ')); }
      else if (notBuilt) { tally.skipped++; console.log('skip  ' + label + '  (not built yet)'); }
      else { tally.ok++; console.log('ok    ' + label + said); }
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
      // The view once more, as after a change of the data: its update where it has one, else a fresh mount.
      const again = async () => { await page.evaluate(() => { App.refresh(); }); await still(); };

      for (const view of views.filter(wanted)) {
        await go(view);
        const notBuilt = await page.evaluate(() => document.getElementById('sh-view').hasAttribute('data-missing'));
        if (!notBuilt) await again();
        await judge(scenario, view, notBuilt, !!win.words);
      }

      // The picture-first rule: the paused morning's first screen has at most three sentences outside the headline's.
      if (scenario === 'today-empty' && win.id === '1440-dark' && wanted('overview') && await built('overview')) {
        await go('overview');
        const seen = await page.evaluate(wordsInView).catch(() => null);
        const label = `${scenario.padEnd(15)} ${win.id.padEnd(10)} sentences outside the headline`;
        const n = seen ? seen.sentences.length : null, ok = n !== null && n <= SENTENCES;
        const told = n === null ? 'could not be read' : `${n} (at most ${SENTENCES})` + (seen.sentences.length ? ': ' + seen.sentences.map((x) => '“' + x + '”').join(' · ') : '');
        if (EXPECTED_FAIL.has('sentences')) { tally.xfail++; console.log((ok ? 'XPASS ' : 'xfail ') + label + '  · ' + told + (ok ? '  (passes now: take it off EXPECTED_FAIL)' : '  (expected to fail until the parts are rebuilt)')); }
        else if (ok) { tally.ok++; console.log('ok    ' + label + '  · ' + told); }
        else { tally.failed++; failures.push(label); console.log('FAIL  ' + label + '\n        ' + told); }
      }

      // The words to read in the month's calendar cells (BUILD.md section 4): names and labels, at most 45 at 1440x900,
      // on every scenario's overview (day numerals and bare counts are pictures' labels, not words to read).
      if (win.w === 1440 && win.h === 900 && wanted('overview') && await built('overview')) {
        await go('overview');
        const seen = await page.evaluate(wordsInView).catch(() => null);
        const label = `${scenario.padEnd(15)} ${win.id.padEnd(10)} words to read in the calendar's cells`;
        const n = seen ? seen.cellNames : null, ok = n !== null && n <= CELL_WORDS;
        const told = n === null ? 'could not be read' : `${n} (at most ${CELL_WORDS}; ${seen.cells} tokens with the numerals)`;
        if (ok) { tally.ok++; console.log('ok    ' + label + '  · ' + told); }
        else { tally.failed++; failures.push(label); console.log('FAIL  ' + label + '\n        ' + told); }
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

  // The page's first round (BUILD.md section 4, rulings 12 and 19): two more cases on the overview, each told by whose
  // element holds what is wrong. A case fails where the page's own element does; where only another part's does (the
  // day cell, Why, What waits, the choice: their files are not the page's), it is "xfail", naming the part.
  if (wanted('overview') && (!oneScenario || oneScenario === 'today-empty')) {
    const partOf = () => {
      window.__whose = (el) => {
        const p = el.closest('[data-part="why"], [data-part="extra"], [data-part="waits"]'), n = p ? p.getAttribute('data-part') : null;
        if (el.closest('.ov-rec-pic')) return 'choice (parts/waits.js)';
        if (el.closest('[class*="ct-"]') || el.closest('.ov-cells-foot')) return 'cell (parts/cell.js)';
        if (n === 'why' || n === 'extra') return n + ' (parts/why.js)';
        if (n === 'waits') return 'waits (parts/waits.js)';
        return null;
      };
    };
    const verdict = (label, offenders) => {
      const theirs = offenders.filter((o) => o.whose), mine = offenders.filter((o) => !o.whose);
      const told = offenders.map((o) => '“' + o.text + '”' + (o.whose ? ' [' + o.whose + ']' : ' [the page]')).join(' · ');
      if (!offenders.length) { tally.ok++; console.log('ok    ' + label); }
      else if (!mine.length) { tally.xfail++; console.log('xfail ' + label + '  · ' + told + '  (another part holds it: expected to fail until its fix is merged)'); }
      else { tally.failed++; failures.push(label); console.log('FAIL  ' + label + '\n        ' + told); }
      return theirs;
    };
    // (1) A past day's panel at 1440x900, dark: at most three sentences outside the headline (walk.cjs's count)
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark', locale: 'en-US', timezoneId: 'UTC' });
      const page = await ctx.newPage();
      await page.goto(base + file + '#today-empty', { waitUntil: 'load' });
      await page.waitForTimeout(400);
      await page.evaluate(partOf);
      for (const d of ['2024-03-11', '2024-03-07', '2024-03-19', '2024-03-12']) {
        await page.click(`[data-act=day][data-day="${d}"]`).catch(() => {});
        await page.waitForTimeout(700);
        const found = await page.evaluate(() => {
          const count = (t) => (t.match(/[A-Za-z0-9][A-Za-z0-9'’.,:%×·-]*/g) || []).length, W = innerWidth, H = innerHeight;
          const panel = document.querySelector('.ov-panel'); if (!panel) return [];
          const runs = new Map(); const tw = document.createTreeWalker(panel, NodeFilter.SHOW_TEXT);
          while (tw.nextNode()) {
            const t = tw.currentNode, el = t.parentElement;
            if (!el || !t.textContent.trim() || el.closest('.ov-headline')) continue;
            const st = getComputedStyle(el); if (st.visibility === 'hidden' || st.display === 'none' || +st.opacity === 0) continue;
            const r = document.createRange(); r.selectNodeContents(t); const bb = r.getBoundingClientRect();
            if (!bb.width || bb.bottom <= 0 || bb.top >= H || bb.right <= 0 || bb.left >= W) continue;
            let block = el; while (block && block !== panel && /^inline/.test(getComputedStyle(block).display)) block = block.parentElement;
            if (!runs.has(block)) runs.set(block, []);
            runs.get(block).push(t.textContent);
          }
          return [...runs.entries()].map(([block, parts]) => ({ text: parts.join(' ').replace(/\s+/g, ' ').trim(), whose: window.__whose(block) }))
            .filter((x) => count(x.text) >= 7).map((x) => ({ text: x.text.slice(0, 60), whose: x.whose }));
        }).catch(() => []);
        const label = `today-empty     1440-dark  a past day (${d}): at most ${SENTENCES} sentences outside the headline`;
        verdict(label + ` · ${found.length}`, found.length > SENTENCES ? found : []);
      }
      await ctx.close();
    }
    // (2) No visible text in the calendar's cells or the panel ends in an ellipsis, at 1366x768 and 1180x820
    for (const [w, hh] of [[1366, 768], [1180, 820]]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: hh }, colorScheme: 'dark', locale: 'en-US', timezoneId: 'UTC' });
      const page = await ctx.newPage();
      await page.goto(base + file + '#today-empty', { waitUntil: 'load' });
      await page.waitForTimeout(500);
      await page.evaluate(partOf);
      const cut = await page.evaluate(() => {
        const W = innerWidth, H = innerHeight, out = [];
        document.querySelectorAll('.ov-grid:not(.ov-bgrid) .ov-day *, .ov-panel *').forEach((el) => {
          if (!el.childNodes.length || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return;
          const st = getComputedStyle(el); if (st.visibility === 'hidden' || st.display === 'none' || +st.opacity === 0) return;
          const r = el.getBoundingClientRect(); if (!r.width || r.bottom <= 0 || r.top >= H || r.right <= 0 || r.left >= W) return;
          const text = el.textContent.trim();
          const clipped = st.textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth + 1;
          if (clipped || /…$/.test(text)) out.push({ text: text.slice(0, 40) + (clipped ? ' (cut)' : ''), whose: window.__whose(el) });
        });
        return out;
      }).catch(() => []);
      verdict(`today-empty     ${w}x${hh}-dark nothing in the cells or the panel ends in an ellipsis · ${cut.length}`, cut);
      await ctx.close();
    }
    // (3) The panel fits (fitPanel's last levels): at 1366x768 the paused morning's What waits ends above the pinned
    // foot (its boxes whole, the tight level); at 1410x990 on Thu Mar 7 (a day that went out) no more than 64 px stand
    // blank above the foot (the roomy form of What went out) and nothing is under it
    {
      const fitCase = async (w, hh, day, judge) => {
        const ctx = await browser.newContext({ viewport: { width: w, height: hh }, colorScheme: 'dark', locale: 'en-US', timezoneId: 'UTC' });
        const page = await ctx.newPage();
        await page.goto(base + file + '#today-empty', { waitUntil: 'load' });
        await page.waitForTimeout(600);
        if (day) { await page.click(`[data-act=day][data-day="${day}"]`).catch(() => {}); await page.waitForTimeout(900); }
        const m = await page.evaluate(() => {
          const pn = document.querySelector('.ov-panel'), inner = pn && pn.querySelector('.ov-panel-in'), face = inner && inner.querySelector(':scope > .ov-face');
          const act = face && face.querySelector(':scope > .ov-act'), waits = face && face.querySelector(':scope > [data-part="waits"]');
          if (!act || !waits) return null;
          let low = 0; [...face.children].forEach((c) => { if (c !== act) { const r = c.getBoundingClientRect(); if (r.height) low = Math.max(low, r.bottom); } });
          return { actTop: Math.round(act.getBoundingClientRect().top), waitsBottom: Math.round(waits.getBoundingClientRect().bottom), blank: Math.round(act.getBoundingClientRect().top - low),
            over: inner.scrollHeight - inner.clientHeight, fit: pn.getAttribute('data-fit'), waitsFit: waits.getAttribute('data-fit') };
        }).catch(() => null);
        await ctx.close();
        return judge(m);
      };
      const say = (label, bad, m) => { if (!m) { tally.failed++; failures.push(label); console.log('FAIL  ' + label + '  (no panel, foot or What waits found)'); return; }
        if (!bad) { tally.ok++; console.log('ok    ' + label); } else { tally.failed++; failures.push(label); console.log('FAIL  ' + label + '\n        ' + JSON.stringify(m)); } };
      // (4) The second round's (rulings 3, 6 and 19). A past day's panel at 1440x900: nothing stands between the masthead
      // and the headline (the way back to the day that waits is a mark in the masthead, not a bar)
      {
        const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark', locale: 'en-US', timezoneId: 'UTC' });
        const page = await ctx.newPage();
        await page.goto(base + file + '#today-empty', { waitUntil: 'load' });
        await page.waitForTimeout(500);
        for (const d of ['2024-03-11', '2024-03-07', '2024-03-19', '2024-03-12']) {
          await page.click(`[data-act=day][data-day="${d}"]`).catch(() => {});
          await page.waitForTimeout(700);
          const m = await page.evaluate(() => {
            const head = document.querySelector('.ov-panel > .ov-p-head'), hl = document.querySelector('.ov-panel .ov-headline');
            if (!head || !hl) return null;
            const top = head.getBoundingClientRect().bottom, bottom = hl.getBoundingClientRect().top;
            const between = [...document.querySelectorAll('.ov-panel-in *')].filter((e) => {
              if (e.contains(hl) || hl.contains(e)) return false;
              const r = e.getBoundingClientRect(), st = getComputedStyle(e);
              return r.height > 0 && r.width > 0 && st.visibility !== 'hidden' && r.top >= top - 1 && r.bottom <= bottom + 1;
            }).map((e) => e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/)[0] : ''));
            return { between, back: !!document.querySelector('.ov-p-head [data-act="back-to-waiting"]') };
          }).catch(() => null);
          say(`today-empty     1440-dark  a past day (${d}): nothing between the masthead and the headline${m ? ' · ' + m.between.length + (m.back ? ', the way back in the masthead' : '') : ''}`, !m || m.between.length > 0 || !m.back, m);
        }
        await ctx.close();
      }
      // at 1024x768, one column: Decide in the first view, and nothing of the panel under a sticky element, on every
      // paused morning (rulings 19)
      for (const sc of ['today-empty', 'today-shift', 'today-mislabel', 'month-end']) {
        const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 }, colorScheme: 'dark', locale: 'en-US', timezoneId: 'UTC' });
        const page = await ctx.newPage();
        await page.goto(base + file + '#' + sc, { waitUntil: 'load' });
        await page.waitForTimeout(700);
        const m = await page.evaluate(() => {
          const b = document.querySelector('.ov-panel [data-act="decide"]');
          if (!b) return null;
          const r = b.getBoundingClientRect();
          const sticky = [...document.querySelectorAll('.ov-panel, .ov-panel *')].filter((e) => /sticky|fixed/.test(getComputedStyle(e).position) && e.getClientRects().length).map((e) => e.className);
          // the first view is the scrolling view's (the shell's pane), Decide clear of its foot by 8 px
          let sc = document.querySelector('.ov-panel').parentElement;
          while (sc && sc !== document.body && !/(auto|scroll)/.test(getComputedStyle(sc).overflowY)) sc = sc.parentElement;
          const foot = sc && sc !== document.body ? sc.getBoundingClientRect().bottom : innerHeight;
          return { decideBottom: Math.round(r.bottom), h: Math.round(Math.min(innerHeight, foot) - 8), sticky };
        }).catch(() => null);
        say(`${sc.padEnd(15)} 1024x768-dark Decide in the first view, no sticky foot${m ? ' · ' + m.decideBottom + ' / ' + m.h + (m.sticky.length ? ', sticky: ' + m.sticky.join(' ') : '') : ''}`, !m || m.decideBottom > m.h || m.sticky.length > 0, m);
        await ctx.close();
      }
      // the paused morning: no title or accessible name says rows were as usual of a file that arrived with none
      {
        const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark', locale: 'en-US', timezoneId: 'UTC' });
        const page = await ctx.newPage();
        await page.goto(base + file + '#today-empty', { waitUntil: 'load' });
        await page.waitForTimeout(600);
        const m = await page.evaluate(() => {
          const said = [...document.querySelectorAll('[title], [aria-label]')].map((e) => (e.getAttribute('title') || '') + ' ' + (e.getAttribute('aria-label') || ''));
          return { n: said.length, wrong: said.filter((t) => /as many rows as usual|rows (were |are )?(about )?as usual/i.test(t)).map((t) => t.trim().slice(0, 80)) };
        }).catch(() => null);
        say(`today-empty     1440-dark  no title says an empty file's rows were as usual${m ? ' · ' + m.wrong.length + ' of ' + m.n : ''}`, !m || m.wrong.length > 0, m);
        await ctx.close();
      }
      await fitCase(1366, 768, null, (m) => say(`today-empty     1366x768-dark What waits ends above the foot · ${m ? m.waitsBottom + ' / ' + m.actTop + (m.fit ? ' (' + m.fit + ')' : '') : '?'}`, m && m.waitsBottom > m.actTop, m));
      // (Thu Mar 7 went out whole: What went out is its one line, rulings-5 17, so the blank above the foot is no
      // longer filled by the tables' names; nothing stands under the foot and no roomy form is set)
      await fitCase(1410, 990, '2024-03-07', (m) => say(`today-empty     1410x990-dark Thu Mar 7: nothing under the foot, What went out one line · ${m ? m.blank + (m.waitsFit ? ' (' + m.waitsFit + ')' : '') : '?'}`, m && (m.over > 1 || m.waitsFit === 'roomy'), m));
      // (5) The third round's (rulings 15 and 16). The calendar's grid holds no event bar (what was going on is told by
      // the Timeline, the panel's chip and the hover card); and a young month in a short window: at 1366x768 on
      // today-shift the main view does not scroll (the month before folds to its line) and the key stands above the
      // calendar card's foot
      {
        const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark', locale: 'en-US', timezoneId: 'UTC' });
        const page = await ctx.newPage();
        await page.goto(base + file + '#today-empty', { waitUntil: 'load' });
        await page.waitForTimeout(500);
        const m = await page.evaluate(() => ({ bars: document.querySelectorAll('.ov-grid .ov-ev').length, days: document.querySelectorAll('.ov-grid .ov-day').length })).catch(() => null);
        say(`today-empty     1440-dark  the calendar's grid holds no event bar${m ? ' · ' + m.bars + ' in ' + m.days + ' days' : ''}`, !m || !m.days || m.bars > 0, m);
        await ctx.close();
      }
      {
        const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, colorScheme: 'dark', locale: 'en-US', timezoneId: 'UTC' });
        const page = await ctx.newPage();
        await page.goto(base + file + '#today-shift', { waitUntil: 'load' });
        await page.waitForTimeout(700);
        const m = await page.evaluate(() => {
          const v = document.querySelector('.sh-view'), key = document.querySelector('.ov-slot > .ov-cells-foot'), st = document.querySelector('.ov-stage');
          if (!v || !st) return null;
          return { scroll: v.scrollHeight, client: v.clientHeight, keyBottom: key ? Math.round(key.getBoundingClientRect().bottom) : null,
            cardBottom: Math.round(st.getBoundingClientRect().bottom), folded: !!document.querySelector('.ov-before[data-fold]') };
        }).catch(() => null);
        say(`today-shift     1366x768-dark the main view does not scroll, the key above the card's foot${m ? ' · ' + m.scroll + ' / ' + m.client + (m.folded ? ', the month before folded' : '') : ''}`,
          !m || m.scroll - m.client > 1 || (m.keyBottom !== null && m.keyBottom > m.cardBottom), m);
        await ctx.close();
      }
    }
  }

  // The overview comes to rest (the fifth look). Playwright hides scrollbars; a Windows browser draws them, and a bar
  // that takes room narrows a scroller when it comes: a panel whose pictures are laid out by its width was seen
  // flipping between two layouts every frame on a day with no finding. So these cases run in a browser of their own
  // whose scrollbars take room: every day of the month at the owner's window, and a quiet day, an unusual one and the
  // waiting one in a short laptop's, a full-HD and an ultrawide window. Once a day is drawn (1.1 s), nothing of the
  // panel may change in the next 0.4 s: no attribute, no node, and its scroller's sizes as they were.
  if (wanted('overview') && (!oneScenario || oneScenario === 'today-empty')) {
    const real = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
    try {
      for (const [w, hh, some] of [[1410, 990, null], [1366, 768, ['2024-03-26', '2024-03-19', '2024-03-27']], [1920, 1080, ['2024-03-26', '2024-03-19', '2024-03-27']], [3440, 1270, ['2024-03-26', '2024-03-19', '2024-03-27']]]) {
        const ctx = await real.newContext({ viewport: { width: w, height: hh }, colorScheme: 'dark', locale: 'en-US', timezoneId: 'UTC' });
        const page = await ctx.newPage();
        await page.goto(base + file + '#today-empty', { waitUntil: 'load' });
        await page.waitForTimeout(700);
        const days = some || await page.evaluate(() => [...document.querySelectorAll('.ov-grid:not(.ov-bgrid) [data-act=day][data-day]')].filter((e) => !e.disabled && e.getAttribute('aria-disabled') !== 'true').map((e) => e.getAttribute('data-day')));
        const restless = [];
        for (const d of days) {
          const hit = await page.click(`.ov-grid:not(.ov-bgrid) [data-act=day][data-day="${d}"]`, { timeout: 3000 }).then(() => true, () => false);
          if (!hit) continue;
          await page.waitForTimeout(1100);
          // where the room holds the day open always (3440), the expanded day is what comes to rest: its columns' sizes
          const seen = await page.evaluate(() => new Promise((done) => {
            const pn = document.querySelector('.ov-panel') || document.querySelector('.ov[data-open="whole"] .ov-xday'), sc = pn && pn.querySelector('.ov-panel-in');
            if (!pn) return done(null);
            const cols = () => [...pn.querySelectorAll('.ov-xcol')].map((c) => c.scrollHeight + '/' + c.clientHeight + '/' + c.clientWidth).join(' ');
            const size = () => (sc ? sc.scrollHeight + '/' + sc.clientHeight + '/' + sc.clientWidth : cols());
            let changes = 0; const first = size();
            const mo = new MutationObserver((ms) => { changes += ms.length; });
            mo.observe(pn, { subtree: true, attributes: true, childList: true });
            setTimeout(() => { mo.disconnect(); done({ changes, first, last: size() }); }, 400);
          }));
          if (!seen || seen.changes || seen.first !== seen.last) restless.push(d.slice(5) + (seen ? ' (' + seen.changes + ' changes, ' + seen.first + ' then ' + seen.last + ')' : ' (no panel)'));
        }
        const label = `today-empty     ${w}x${hh}-dark ${w >= 2560 ? 'the day, open always,' : 'the panel'} comes to rest, scrollbars taking room · ${days.length} days`;
        if (!restless.length) { tally.ok++; console.log('ok    ' + label); }
        else { tally.failed++; failures.push(label); console.log('FAIL  ' + label + '\n        never at rest on: ' + restless.join(', ')); }
        await ctx.close();
      }
      // The day with no finding (parts/calm.js, round 5 ruling 4): one lane of twenty marks with a threshold line, the
      // closest call named in ink, a file's 28 days only in a hover card; at rest with scrollbars taking room, in the
      // panel and in an 820 px room (the expanded day's width), its type within the system.
      {
        const sayCase = (label, ok, m) => { if (ok) { tally.ok++; console.log('ok    ' + label); } else { tally.failed++; failures.push(label); console.log('FAIL  ' + label + (m ? '\n        ' + JSON.stringify(m) : '')); } };
        const calmPage = async (w, hh, d, room) => {
          const ctx = await real.newContext({ viewport: { width: w, height: hh }, colorScheme: 'dark', locale: 'en-US', timezoneId: 'UTC' });
          const page = await ctx.newPage();
          await page.goto(base + file + '#today-empty', { waitUntil: 'load' });
          await page.waitForTimeout(600);
          if (room) await page.addStyleTag({ content: `.ov-stage{grid-template-columns:1fr ${room}px !important} .ov{max-width:none !important}` });
          if (d < '2024-03') { await page.click('[data-act=month-prev]').catch(() => {}); await page.waitForTimeout(600); }
          await page.click(`.ov-grid:not(.ov-bgrid) [data-act=day][data-day="${d}"]`, { timeout: 3000 }).catch(() => {});
          await page.waitForTimeout(1100);
          return { ctx, page };
        };
        const atRest = (page) => page.evaluate(() => new Promise((done) => {
          const pn = document.querySelector('.ov-panel'), sc = pn && pn.querySelector('.ov-panel-in');
          if (!pn) return done(null);
          const size = () => (sc ? sc.scrollHeight + '/' + sc.clientHeight + '/' + sc.clientWidth : '');
          let changes = 0; const first = size();
          const mo = new MutationObserver((ms) => { changes += ms.length; });
          mo.observe(pn, { subtree: true, attributes: true, childList: true });
          setTimeout(() => { mo.disconnect(); done({ changes, first, last: size() }); }, 400);
        }));
        // 1 to 4, on Tue Mar 26 at the owner's window
        {
          const { ctx, page } = await calmPage(1410, 990, '2024-03-26');
          const m = await page.evaluate(() => {
            const cm = document.querySelector('[data-part="extra"] .cm');
            if (!cm) return null;
            const top = cm.querySelector('.cm-mk[data-top]');
            const warn = getComputedStyle(document.documentElement).getPropertyValue('--warn').trim();
            const probe = document.createElement('i'); probe.style.color = warn; document.body.appendChild(probe);
            const warnRgb = getComputedStyle(probe).color; probe.remove();
            const amber = [...cm.querySelectorAll('*')].filter((e) => { const cs = getComputedStyle(e); return [cs.fill, cs.stroke, cs.color].includes(warnRgb); }).map((e) => e.tagName.toLowerCase() + '.' + String(e.getAttribute('class') || '').split(' ')[0]);
            const glyphs = [...cm.querySelectorAll('[class*="unusual"], [class*="warn"], use[href*="unusual"], use[href*="alert"], use[href*="triangle"]')].length;
            return { marks: cm.querySelectorAll('.cm-mk').length, thresh: cm.querySelectorAll('.cm-thresh').length, sparks: document.querySelectorAll('.cm-spark').length,
              closest: (cm.querySelector('.cm-closest') || {}).textContent || '', top: top ? top.getAttribute('data-file') : null, amber: amber.slice(0, 4), glyphs,
              stops: cm.querySelectorAll('.cm-mk[tabindex="0"]').length, named: [...cm.querySelectorAll('.cm-name2')].map((t) => t.textContent), rows: cm.querySelectorAll('.cm-row').length };
          }).catch(() => null);
          await page.hover('.cm-mk[data-top]').catch(() => {});
          await page.waitForTimeout(600);
          const hovered = await page.evaluate(() => { const c = document.getElementById('k-hovercard'); return c && c.hasAttribute('data-open') ? c.querySelectorAll('.cm-spark').length : 0; }).catch(() => 0);
          sayCase(`today-empty     1410x990-dark Tue Mar 26: 20 marks, one threshold line, no 28-day picture until a mark is hovered${m ? ' · ' + m.marks + ', ' + m.thresh + ', ' + m.sparks + ' then ' + hovered : ''}`,
            !!m && m.marks === 20 && m.thresh === 1 && m.sparks === 0 && hovered === 1, m);
          // (rulings-5 23: the label is its name and its room, two lines at most; the check and the raw value are in
          // the open day and the mark's hover card)
          sayCase(`today-empty     1410x990-dark Tue Mar 26: the closest call named on screen with its room${m ? ' · “' + m.closest + '”' : ''}`,
            !!m && /Pen tests/.test(m.closest) && /61%/.test(m.closest) && !/line 0\.68/.test(m.closest) && m.top === 'pentest_schedule', m);
          // ruling 16: beside the month the lane alone (no list of the same files), its three closest named
          sayCase(`today-empty     1410x990-dark Tue Mar 26: the lane alone, its three closest named${m ? ' · ' + ['Pen tests'].concat(m.named).join(', ') + '; ' + m.rows + ' rows' : ''}`,
            !!m && m.rows === 0 && m.named.length === 2 && m.named.includes('EDR') && m.named.includes('WAF'), m);
          sayCase(`today-empty     1410x990-dark Tue Mar 26: no amber and no triangle in the calm section${m ? ' · ' + m.amber.length + ' amber, ' + m.glyphs + ' glyphs' : ''}`,
            !!m && !m.amber.length && !m.glyphs, m);
          await page.mouse.move(5, 5);
          await page.focus('.cm-mk[tabindex="0"]').catch(() => {});
          const before = await page.evaluate(() => document.activeElement && document.activeElement.getAttribute('data-file')).catch(() => null);
          await page.keyboard.press('ArrowLeft');
          const after = await page.evaluate(() => document.activeElement && document.activeElement.classList.contains('cm-mk') ? document.activeElement.getAttribute('data-file') : null).catch(() => null);
          sayCase(`today-empty     1410x990-dark Tue Mar 26: the marks are one Tab stop, the arrows walk them${m ? ' · ' + m.stops + ' stop, ' + before + ' → ' + after : ''}`,
            !!m && m.stops === 1 && !!before && !!after && before !== after, { stops: m && m.stops, before, after });
          await ctx.close();
        }
        // 5 to 7: at rest, in the panel and in an 820 px room; its type within the system
        for (const [w, hh, d, room] of [[1410, 990, '2024-03-26', null], [1410, 990, '2024-02-19', null], [1366, 768, '2024-03-26', null], [1366, 768, '2024-02-19', null], [1920, 1080, '2024-03-26', 820]]) {
          const { ctx, page } = await calmPage(w, hh, d, room);
          const seen = await atRest(page).catch(() => null);
          const form = await page.evaluate(() => { const cm = document.querySelector('.cm'); return cm ? { wide: cm.hasAttribute('data-wide'), rows: cm.querySelectorAll('.cm-row').length, form: cm.getAttribute('data-form') } : null; }).catch(() => null);
          const where = `${w}x${hh}${room ? ' in an ' + room + ' px room' : ''}`;
          // (beside the month the lane alone, however wide its room: ruling 16)
          sayCase(`today-empty     ${where}-dark ${d.slice(5)}: the calm section comes to rest, scrollbars taking room${seen ? ' · ' + seen.changes + ' changes' : ''}${form ? ' · ' + form.form + ', ' + form.rows + ' rows' : ''}`,
            !!seen && !seen.changes && seen.first === seen.last && !!form && form.form !== 'list' && form.rows === 0, { seen, form });
          if (room || (w === 1366 && d === '2024-03-26')) {
            const wrong = await page.evaluate(look, { w, sizes: SIZES, weights: WEIGHTS }).catch((e) => ['the page could not be read: ' + String(e.message).split('\n')[0]]);
            sayCase(`today-empty     ${where}-dark ${d.slice(5)}: the calm section's type within the system${wrong.length ? ' · ' + wrong.join('; ') : ''}`, !wrong.length, wrong.length ? wrong : null);
          }
          await ctx.close();
        }
        // 8 to 10: the open day (rulings 16, 17): the ranked list alone across the story column, twenty rows, one line
        // drawn once, no lane beside it, the closest call first with its room and its raw value; at rest; its type
        for (const [w, hh, d] of [[1920, 1080, '2024-03-26'], [3440, 1270, '2024-03-26'], [1920, 1080, '2024-03-20'], [390, 844, '2024-02-19']]) {
          const ctx = await real.newContext({ viewport: { width: w, height: hh }, colorScheme: 'dark', locale: 'en-US', timezoneId: 'UTC', isMobile: w < 600, hasTouch: w < 600 });
          const page = await ctx.newPage();
          await page.goto(base + file + '#today-empty/day/' + d, { waitUntil: 'load' });
          await page.waitForTimeout(1300);
          const q = await page.evaluate(() => {
            const cm = document.querySelector('.ov-xday [data-part="extra"] .cm');
            if (!cm) return null;
            const rows = [...cm.querySelectorAll('.cm-row')];
            const top = rows[0];
            const amber = (() => { const probe = document.createElement('i'); probe.style.color = getComputedStyle(document.documentElement).getPropertyValue('--warn').trim(); document.body.appendChild(probe); const c = getComputedStyle(probe).color; probe.remove();
              return [...cm.querySelectorAll('*')].filter((e) => { const cs = getComputedStyle(e); return [cs.fill, cs.stroke, cs.color, cs.backgroundColor].includes(c); }).length; })();
            const box = cm.getBoundingClientRect();
            const spill = [...cm.querySelectorAll('*')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > box.right + 1 || r.left < box.left - 1); }).length;
            return { form: cm.getAttribute('data-form'), rows: rows.length, lines: cm.querySelectorAll('.cm-rline').length, marks: cm.querySelectorAll('.cm-mk').length,
              top: top && top.hasAttribute('data-top') ? top.getAttribute('data-file') : null, topText: top ? top.textContent : '', amber, spill, side: document.documentElement.scrollWidth > innerWidth };
          }).catch(() => null);
          const want = { '2024-03-26': ['pentest_schedule', /61%/, /0\.60 · line 0\.68/], '2024-03-20': ['findings', /92%/, /68 · line 70/], '2024-02-19': [null, /%/, /line/] }[d];
          const where = `${w}x${hh}-dark ${d.slice(5)} expanded`;
          sayCase(`today-empty     ${where}: the ranked list alone, 20 rows, one line, the closest call first with its room and raw value${q ? ' · ' + q.form + ', ' + q.rows + ' rows, ' + q.lines + ' line, ' + q.marks + ' marks, “' + q.topText + '”' : ''}`,
            !!q && q.form === 'list' && q.rows === 20 && q.lines === 1 && q.marks === 0 && (!want[0] || q.top === want[0]) && want[1].test(q.topText) && want[2].test(q.topText) && !q.amber, q);
          sayCase(`today-empty     ${where}: nothing past the column's edge, no sideways scroll${q ? ' · ' + q.spill + ' past' : ''}`, !!q && !q.spill && !q.side, q);
          const seen = await page.evaluate(() => new Promise((done) => {
            const cm = document.querySelector('.ov-xday [data-part="extra"] .cm'); if (!cm) return done(null);
            let changes = 0; const first = cm.getBoundingClientRect().height;
            const mo = new MutationObserver((ms) => { changes += ms.length; }); mo.observe(cm, { subtree: true, attributes: true, childList: true });
            setTimeout(() => { mo.disconnect(); done({ changes, first, last: cm.getBoundingClientRect().height }); }, 400);
          })).catch(() => null);
          sayCase(`today-empty     ${where}: the list comes to rest, scrollbars taking room${seen ? ' · ' + seen.changes + ' changes' : ''}`, !!seen && !seen.changes && seen.first === seen.last, seen);
          if (w === 1920 && d === '2024-03-26') {
            const wrong = await page.evaluate(look, { w, sizes: SIZES, weights: WEIGHTS }).catch((e) => ['the page could not be read: ' + String(e.message).split('\n')[0]]);
            sayCase(`today-empty     ${where}: the list's type within the system${wrong.length ? ' · ' + wrong.join('; ') : ''}`, !wrong.length, wrong.length ? wrong : null);
          }
          await ctx.close();
        }
      }
    } finally { await real.close(); }
  }

  // Why's pictures (round 5, rulings 1 and 3): Spread is the file's own curve, a young month is dots, a told-apart day
  // shows values and names its odd comparison day, no importances, and Why comes to rest in a browser whose scrollbars
  // take room, at the owner's window and in a room as wide as the expanded day.
  if (wanted('overview') && (!oneScenario || oneScenario === 'today-empty')) {
    const real = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
    const verdict = (label, bad, m) => {
      if (!bad) { tally.ok++; console.log('ok    ' + label); }
      else { tally.failed++; failures.push(label); console.log('FAIL  ' + label + '\n        ' + JSON.stringify(m)); }
    };
    const open = async (w, hh, wide) => {
      const ctx = await real.newContext({ viewport: { width: w, height: hh }, colorScheme: 'dark', locale: 'en-US', timezoneId: 'UTC' });
      const page = await ctx.newPage();
      await page.goto(base + file + '#today-empty', { waitUntil: 'load' });
      if (wide) await page.addStyleTag({ content: `.ov-stage{grid-template-columns:1fr ${wide}px !important} .ov{max-width:none !important}` });
      await page.waitForTimeout(700);
      return { ctx, page };
    };
    const pick = async (page, d) => { await page.click(`.ov-grid:not(.ov-bgrid) [data-act=day][data-day="${d}"]`, { timeout: 3000 }).catch(() => {}); await page.waitForTimeout(900); };
    const still = (page) => page.evaluate(() => new Promise((done) => {
      const why = document.querySelector('[data-part=why]');
      if (!why) return done({ none: true });
      let changes = 0; const h0 = why.getBoundingClientRect().height;
      const mo = new MutationObserver((ms) => { changes += ms.length; });
      mo.observe(why, { subtree: true, attributes: true, childList: true });
      setTimeout(() => { mo.disconnect(); done({ changes, h0, h1: why.getBoundingClientRect().height }); }, 400);
    }));
    try {
      // (1) Spread is the curve, on Wed Mar 27 (0 rows against 1,433-1,441)
      {
        const { ctx, page } = await open(1410, 990);
        await page.click('[data-act=why-view-spread]').catch(() => {});
        await page.waitForTimeout(900);
        const m = await page.evaluate(() => {
          const why = document.querySelector('[data-part=why]');
          const fills = [...why.querySelectorAll('.ch-usual path[fill]')].map((p) => Math.round(p.getBoundingClientRect().height));
          return { tallest: Math.max(0, ...fills), bars: why.querySelectorAll('.wa-bar').length, gap: (why.querySelector('.ch-gapnum') || {}).textContent || null,
            ring: !!why.querySelector('.ch-dayring'), band: !!why.querySelector('.ch-uband') };
        });
        // (rulings-3, 7: the usual a thin band on the axis, nothing filled over the curve; the gap measured to the usual)
        verdict('today-empty     1410x990-dark Spread draws the curve, no histogram, the usual a band on the axis (Wed Mar 27) · ' + m.tallest + ' px, ' + m.gap,
          !(m.tallest >= 30 && m.bars === 0 && m.gap === '−1,433' && m.ring && m.band), m);
        // (2) a young month: dots, nothing out of its box
        const y = await page.evaluate(() => {
          const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:0;top:0;width:460px;z-index:99999';
          document.body.appendChild(box);
          const el = Charts.usual(State.file('findings', '2024-02-03'), { size: 'hero' }); box.appendChild(el);
          return new Promise((done) => requestAnimationFrame(() => {
            const r = el.getBoundingClientRect();
            const out = [...el.querySelectorAll('svg *')].filter((e) => { const q = e.getBoundingClientRect(); return q.width && (q.right > r.right + 2 || q.left < r.left - 2); }).length;
            const res = { dots: el.querySelectorAll('.ch-fewdot').length, shape: el.querySelectorAll('.ch-hump-edge').length, out };
            box.remove(); done(res);
          }));
        });
        verdict('today-empty     1410x990-dark a young month is dots on the axis (Findings, Sat Feb 3) · ' + y.dots + ' dots', !(y.dots === 2 && y.shape === 0 && y.out === 0), y);
        await ctx.close();
      }
      // (3) and (4) Tue Mar 19: values, three comparison ticks on a lane, Feb 20 named; no importances on any learned day
      {
        const { ctx, page } = await open(1410, 990);
        await pick(page, '2024-03-19');
        const m = await page.evaluate(() => {
          const why = document.querySelector('[data-part=why]'), svg = why && why.querySelector('svg.wa-svg');
          if (!svg) return null;
          const lanes = {};
          [...svg.querySelectorAll('.wa-tick')].forEach((t) => { const y = Math.round((+t.getAttribute('y1') + +t.getAttribute('y2')) / 2); (lanes[y] = lanes[y] || []).push(t.classList.contains('wa-tick-odd')); });
          const three = Object.values(lanes).filter((l) => l.length === 3 && l.filter(Boolean).length === 1).length;
          return { three, feb20: /Feb 20/.test(svg.textContent), head: (document.querySelector('.ov-headline') || {}).textContent || '' };
        });
        verdict('today-empty     1410x990-dark Tue Mar 19 shows values: a lane with three comparison ticks, Feb 20 named · ' + (m ? m.three + ' lanes' : '?'),
          !(m && m.three >= 1 && m.feb20 && /compared with a day in capitals/.test(m.head)), m);
        // (rulings-3, 1 to 5) one true axis from 0 to 100%: Open's ring about twice as far right as Fixed's, ACTIVE's Feb 20
        // tick at Open's place; Scanner one row; the score said once, against "warns 70" or as "71 · line 70"; no
        // "chance", "noise" or "in 100" at rest
        const ax = await page.evaluate(() => {
          const why = [...document.querySelectorAll('[data-part=why]')].find((e) => e.getClientRects().length);
          const svg = why && why.querySelector('svg.wa-svg');
          if (!svg) return null;
          // a text's own words, without the title a picture hangs on it
          const own = (e) => [...e.childNodes].filter((n) => n.nodeName !== 'title').map((n) => n.textContent).join('');
          const lab = (t) => [...svg.querySelectorAll('text.wa-lab')].find((e) => own(e) === t);
          const rowY = (t) => { const e = lab(t); return e ? +e.getAttribute('y') - 4 : null; };
          const near = (y) => (e) => Math.abs((+e.getAttribute('cy') || (+e.getAttribute('y1') + +e.getAttribute('y2')) / 2) - y) < 2;
          const ring = (t) => { const c = [...svg.querySelectorAll('circle.wa-dayring')].find(near(rowY(t))); return c ? +c.getAttribute('cx') : null; };
          const odd = (t) => { const k = [...svg.querySelectorAll('.wa-tick-odd')].find(near(rowY(t))); return k ? +k.getAttribute('x1') : null; };
          const zero = [...svg.querySelectorAll('text.wa-ax')].find((e) => e.textContent === '0');
          const x0 = zero ? +zero.getAttribute('x') : null;
          const text = [...svg.querySelectorAll('text')].map(own).join(' ');
          return { open: ring('Open'), fixed: ring('Fixed'), active: odd('ACTIVE'), x0, ticks: ['0', '25', '50', '75', '100%'].every((t) => [...svg.querySelectorAll('text.wa-ax')].some((e) => e.textContent === t)),
            scannerRows: [...svg.querySelectorAll('text.wa-lab')].filter((e) => /^scn-|^Blank$/.test(own(e))).length, same: /same every day/.test(text),
            score: /warns 70/.test(text) || /line 70/.test(text), words: /chance|noise|in 100/.test(text) };
        });
        const ratio = ax && ax.open && ax.fixed ? (ax.open - ax.x0) / (ax.fixed - ax.x0) : 0;
        verdict('today-empty     1410x990-dark Tue Mar 19 on one axis 0-100%: Open ' + ratio.toFixed(2) + 'x Fixed, ACTIVE\'s Feb 20 at Open, Scanner one row, the score once',
          !(ax && ratio > 1.9 && ratio < 2.4 && Math.abs(ax.active - ax.open) < 3 && ax.ticks && ax.scannerRows === 0 && ax.same && ax.score && !ax.words), ax);
        const shares = [];
        // (a second press on the picked day opens it: each day from the month afresh)
        const fresh = async (d) => { await page.goto(base + file + '#today-empty', { waitUntil: 'load' }); await page.waitForTimeout(600); await pick(page, d); };
        for (const d of ['2024-03-19', '2024-03-17', '2024-03-10']) {
          await fresh(d);
          if (await page.evaluate(() => /share of difference/i.test((document.querySelector('[data-part=why]') || {}).textContent || ''))) shares.push(d);
        }
        verdict('today-empty     1410x990-dark no "Share of difference" in Why (Mar 19, 17, 10)', shares.length > 0, shares);
        // (rulings-3, 6) no histogram anywhere in Why: the whole day is a curve, its gap "+0.001" (Sun Mar 17)
        await fresh('2024-03-17');
        const wd = await page.evaluate(() => { const why = [...document.querySelectorAll('[data-part=why]')].find((e) => e.getClientRects().length); return why ? { bars: why.querySelectorAll('.wa-bar').length, curve: why.querySelectorAll('.wa-hump').length, gap: /\+0\.001/.test(why.textContent) } : null; });
        verdict('today-empty     1410x990-dark the whole day is a curve, no histogram bars (Sun Mar 17)', !(wd && wd.bars === 0 && wd.curve === 1 && wd.gap), wd);
        await ctx.close();
      }
      // (5) Why comes to rest: Spread chosen at 1410x990, and in an 820 px room (side by side, no switch)
      for (const [w, hh, wide] of [[1410, 990, 0], [1920, 1080, 820]]) {
        const { ctx, page } = await open(w, hh, wide);
        if (!wide) { await page.click('[data-act=why-view-spread]').catch(() => {}); await page.waitForTimeout(500); }
        const restless = [];
        let paired = null;
        for (const d of ['2024-03-27', '2024-03-19', '2024-03-17']) {
          await pick(page, d);
          await page.waitForTimeout(200);
          if (d === '2024-03-27' && wide) paired = await page.evaluate(() => ({ pair: !!document.querySelector('[data-part=why] .wa-pair'), sw: !!document.querySelector('[data-part=why] [data-act=why-view-spread]') }));
          const s = await still(page);
          if (s.none || s.changes || s.h0 !== s.h1) restless.push(d.slice(5) + ' ' + JSON.stringify(s));
        }
        const label = `today-empty     ${w}x${hh}-dark Why comes to rest, scrollbars taking room` + (wide ? `, an ${wide} px room (side by side, no switch)` : ', Spread chosen');
        verdict(label, restless.length > 0 || (wide && !(paired && paired.pair && !paired.sw)), { restless, paired });
        await ctx.close();
      }
      // (6) the second judging's rulings 8 to 13, on the open day (its address) at the owner's window and on a phone
      const at = async (w, hh, d, fn) => {
        const ctx = await real.newContext({ viewport: { width: w, height: hh }, colorScheme: 'dark', locale: 'en-US', timezoneId: 'UTC', isMobile: w < 600, hasTouch: w < 600 });
        const page = await ctx.newPage();
        await page.goto(base + file + '#today-empty/day/' + d, { waitUntil: 'load' });
        await page.waitForTimeout(1200);
        const r = await page.evaluate(fn);
        await ctx.close();
        return r;
      };
      const whyText = `(() => { const why = [...document.querySelectorAll('[data-part=why]')].find((e) => e.getClientRects().length); if (!why) return null;
        const own = (e) => [...e.childNodes].filter((n) => n.nodeName !== 'title').map((n) => n.textContent).join('');
        const texts = [...why.querySelectorAll('svg text')].map(own); `;
      {
        // ruling 8: one gap, one number: both pictures of the paused morning say "−1,433" to the usual
        const m = await at(3440, 1270, '2024-03-27', new Function('return ' + whyText + `
          return { gaps: texts.filter((t) => t === '−1,433').length + why.querySelectorAll('.ch-gapnum').length, toUsual: texts.filter((t) => /to usual/.test(t)).length + (/to usual/.test(why.textContent) ? 1 : 0), old: texts.some((t) => t === '−1,438') }; })()`));
        verdict('today-empty     3440x1270-dark Wed Mar 27: both of Why\'s pictures measure the gap to the usual, −1,433', !(m && m.gaps >= 2 && !m.old), m);
      }
      {
        // rulings 8 and 9 and 10 on Sun Mar 17: the small figure named "rows"; the 28 days by their distance from their own
        // line (one straight "warns" line at 0, no stepped line); the row of what did not move a tick and three words
        const m = await at(3440, 1270, '2024-03-17', new Function('return ' + whyText + `
          return { rows: (why.querySelector('.wa-rows-k') || {}).textContent || null, steps: why.querySelectorAll('path.wa-thresh').length,
            zero: texts.includes('0') && texts.includes('warns'), today: texts.includes('+0.001'), usual: texts.includes('columns as usual'),
            dots: why.querySelectorAll('circle.wa-m-other').length }; })()`));
        verdict('today-empty     3440x1270-dark Sun Mar 17: one straight line at 0, "columns as usual", the figure named rows', !(m && m.rows === 'rows' && m.steps === 0 && m.zero && m.today && m.usual && m.dots === 0), m);
      }
      for (const [w, hh] of [[3440, 1270], [390, 844]]) {
        // ruling 11 on Tue Mar 19: each usual a block at least 10 by 10 that the day's ring stands in; all four of
        // Scanner's marks named; on a phone the axis 0, 50, 100%
        const m = await at(w, hh, '2024-03-19', new Function('return ' + whyText + `
          const svg = why.querySelector('svg.wa-svg');
          const blocks = [...svg.querySelectorAll('rect.wa-uband')].map((r) => [+r.getAttribute('width'), +r.getAttribute('height')]).filter((b) => b[1] > 12);
          return { blocks: blocks.length, small: blocks.filter((b) => b[0] < 10 || b[1] < 10).length,
            names: ['Blank', 'dc-west', 'dc-east', 'cloud'].filter((n) => texts.includes(n)).length,
            axis: ['0', '25', '50', '75', '100%'].filter((t) => [...svg.querySelectorAll('text.wa-ax')].some((e) => e.textContent === t)) }; })()`));
        const axisOk = w < 600 ? m && m.axis.join() === '0,50,100%' : m && m.axis.length === 5;
        verdict(`today-empty     ${w}x${hh}-dark Tue Mar 19: the usual a block round each ring, Scanner's four marks named, the axis ` + (m ? m.axis.join(' ') : '?'),
          !(m && m.blocks >= 4 && m.small === 0 && m.names === 4 && axisOk), m);
      }
      {
        // ruling 12 on Tue Feb 20: both sides of the swap on one axis, the four values that went and the four that arrived
        const m = await at(3440, 1270, '2024-02-20', new Function('return ' + whyText + `
          const labs = [...why.querySelectorAll('svg text.wa-lab')].map(own);
          return { gone: ['Open', 'Fixed', 'New', 'Re-opened'].filter((t) => labs.includes(t)).length, came: ['ACTIVE', 'FIXED', 'NEW', 'RE-OPENED'].filter((t) => labs.includes(t)).length,
            whole: texts.includes('100%') && texts.includes('0%') }; })()`));
        verdict('today-empty     3440x1270-dark Tue Feb 20: Why draws the swap, four values gone and four in capitals, on 0 to 100%', !(m && m.gone === 4 && m.came === 4 && m.whole), m);
        // rulings-5, 16: the head says that another column arrived in capitals too (Severity)
        const hd = await at(3440, 1270, '2024-02-20', new Function('return ' + whyText + ` return (why.querySelector('.wa-what') || {}).textContent || null; })()`));
        verdict('today-empty     3440x1270-dark Tue Feb 20: Why\'s head says "Shares · Status +1"', !(hd && /Shares · Status \+1$/.test(hd.trim())), hd);
      }
      // (7) the third judging's rulings 13 to 16 (rulings-5)
      for (const [w, hh] of [[3440, 1270], [390, 844]]) {
        // ruling 13 on Thu Mar 7 (a table's share; its rows did not move): no rows chart, a tick and "rows as usual"; the
        // share's own picture takes the room (at the owner's window, the value's rows against its usual share of them too)
        const m = await at(w, hh, '2024-03-07', new Function('return ' + whyText + `
          const labs = [...why.querySelectorAll('svg text.wa-lab')].map(own);
          return { usual: texts.includes('rows as usual'), rowsChart: labs.includes('rows') || texts.some((t) => /^usual \\d/.test(t)) || texts.includes('Feb 8'),
            gap: texts.includes('−1.2 pt'), ring: why.querySelectorAll('svg .wa-odd').length, counts: labs.some((t) => /log-dc results/.test(t)) && texts.includes('129'),
            h: Math.round(why.querySelector('svg.wa-svg').getBoundingClientRect().height) }; })()`));
        verdict(`today-empty     ${w}x${hh}-dark Thu Mar 7: the share takes the room, the rows a tick and "rows as usual"` + (m ? ' · ' + m.h + ' px' : ''),
          !(m && m.usual && !m.rowsChart && m.gap && m.ring >= 1 && (w < 600 || (m.counts && m.h >= 340))), m);
      }
      {
        // ruling 14 on Tue Mar 19: Scanner's four values each a block with the day's ring inside it, "same every day"
        const m = await at(3440, 1270, '2024-03-19', new Function('return ' + whyText + `
          const svg = why.querySelector('svg.wa-svg');
          const head = [...svg.querySelectorAll('text.wa-lab')].find((e) => own(e) === 'Scanner');
          if (!head) return { head: false };
          const y = +head.getAttribute('y') - 4;
          const rings = [...svg.querySelectorAll('circle.wa-dayring')].filter((c) => Math.abs(+c.getAttribute('cy') - y) < 2);
          const blocks = [...svg.querySelectorAll('rect.wa-uband')].filter((r) => Math.abs(+r.getAttribute('y') + +r.getAttribute('height') / 2 - y) < 2);
          const inside = rings.filter((c) => blocks.some((r) => +c.getAttribute('cx') >= +r.getAttribute('x') && +c.getAttribute('cx') <= +r.getAttribute('x') + +r.getAttribute('width'))).length;
          return { head: true, rings: rings.length, blocks: blocks.length, inside, same: texts.includes('same every day') }; })()`));
        verdict('today-empty     3440x1270-dark Tue Mar 19: Scanner\'s values each a block with the day\'s ring inside, "same every day"', !(m && m.rings === 4 && m.blocks === 4 && m.inside === 4 && m.same), m);
      }
      for (const d of ['2024-03-17', '2024-03-10']) {
        // ruling 15: the whole-day test's 28 days name their axis "to line" and carry a tick at the lowest day's level
        const m = await at(3440, 1270, d, new Function('return ' + whyText + `
          const hl = [...why.querySelectorAll('svg text.wa-hl')].map(own);
          const nums = texts.filter((t) => /^−0\\.\\d\\d$/.test(t)).map((t) => +t.replace('−', '-'));
          return { name: hl.includes('TO LINE'), low: nums.length ? Math.min(...nums) : null }; })()`));
        verdict(`today-empty     3440x1270-dark ${d.slice(5)}: the 28 days' axis named "to line", a tick at the lowest day (` + (m ? m.low : '?') + ')', !(m && m.name && m.low !== null && m.low < -0.05), m);
      }
    } finally { await real.close(); }
  }

  // The expanded day (rulings 2 and 5 of the fifth look). In a browser whose scrollbars take room, dark, at the owner's
  // window and the four others of the pass, on the paused morning (Access reviews open), Tue Mar 19 (Findings), Mon Mar
  // 11 and Tue Mar 26 (a day with no finding): the day is opened the way a person drills in (Why's file name; on a day
  // with no finding, the closest file's mark on the lane), then judged as every case is (no page error, nothing past
  // the right edge, type sizes and weights within the system), and: the docked panel absent; exactly one Decide on
  // screen where the day waits and none where it does not; the address names the day; it comes to rest (nothing of the
  // day changes in 0.4 s once drawn); Escape gives the month back with the same day picked and the focus on what opened
  // it. Then two: Pipeline still docks a file's panel; a reload keeps the expanded day and Back leaves it for the month.
  if (wanted('overview') && (!oneScenario || oneScenario === 'today-empty')) {
    const real = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
    const say = (label, wrong) => {
      if (!wrong.length) { tally.ok++; console.log('ok    ' + label); }
      else { tally.failed++; failures.push(label); console.log('FAIL  ' + label + '\n        ' + wrong.join('\n        ')); }
    };
    try {
      for (const [w, hh] of [[3440, 1270], [1920, 1080], [1410, 990], [1366, 768], [390, 844]]) {
        const phone = w < 600;
        const ctx = await real.newContext({ viewport: { width: w, height: hh }, colorScheme: 'dark', locale: 'en-US', timezoneId: 'UTC', isMobile: phone, hasTouch: phone });
        const page = await ctx.newPage();
        const errors = [];
        page.on('pageerror', (e) => errors.push(String(e.message).split('\n')[0]));
        page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text().split('\n')[0].slice(0, 200)); });
        const settle = () => page.evaluate(() => Promise.race([Promise.all(document.getAnimations().filter((x) => x.effect && x.effect.getComputedTiming().iterations !== Infinity).map((x) => x.finished.catch(() => {}))), new Promise((r) => setTimeout(r, 1500))])).catch(() => {});
        for (const d of ['2024-03-27', '2024-03-19', '2024-03-11', '2024-03-26']) {
          const wrong = [];
          await page.goto('about:blank');
          await page.goto(base + file + '#today-empty', { waitUntil: 'load' });
          await page.waitForTimeout(600);
          await page.evaluate((dd) => App.go('overview', { day: dd }), d);
          await page.waitForTimeout(500);
          // where the room holds it (3440) the day is open already (rulings A of the second set): the drill there is a
          // press inside the open day, and Escape leaves it alone
          const whole = await page.evaluate(() => !!document.querySelector('.ov[data-open="whole"]'));
          const from = whole ? '.ov-xday' : '.ov-panel';
          // the drill: Why's file name, else (a day with no finding) the closest file's mark on the lane
          const opener = await page.evaluate((from) => {
            const el = document.querySelector(from + ' [data-part="why"] [data-act="hold-cause"]') || document.querySelector(from + ' .cm-mk[data-act="calm-file"][data-top]') || document.querySelector(from + ' [data-act="calm-file"]');
            if (!el) return null;
            el.scrollIntoView({ block: 'center' });
            return { act: el.getAttribute('data-act'), file: el.getAttribute('data-file') };
          }, from);
          if (!opener) wrong.push('no way in: neither Why\'s file name nor a file\'s mark on the lane');
          else {
            const sel = from + ' [data-act="' + opener.act + '"]' + (opener.file ? '[data-file="' + opener.file + '"]' : '');
            await page.focus(sel).catch(() => {});
            await page.keyboard.press('Enter');
          }
          await page.waitForTimeout(400);
          await settle();
          await page.waitForTimeout(700);
          wrong.push(...(await page.evaluate(look, { w, sizes: SIZES, weights: WEIGHTS }).catch((e) => ['the page could not be read: ' + String(e.message).split('\n')[0]])));
          const seen = await page.evaluate((dd) => {
            const ov = document.querySelector('.ov'), day = document.querySelector('.ov-xday');
            const H = innerHeight, W = innerWidth;
            const decides = [...document.querySelectorAll('[data-act="decide"]')].filter((b) => { const r = b.getBoundingClientRect(); return r.width && r.height && r.bottom > 0 && r.top < H && r.left < W && r.right > 0 && getComputedStyle(b).visibility !== 'hidden'; }).length;
            return { open: ov && ov.getAttribute('data-open'), day: !!day, docked: !!document.querySelector('#sh-panel[data-open]'), decides, waits: State.waiting().some((x) => x.d === dd), hash: location.hash, focusIn: !!(day && day.contains(document.activeElement)) };
          }, d);
          if (!seen.open || !seen.day) wrong.push('the day did not expand');
          if (seen.docked) wrong.push('a docked panel stands on the overview');
          if (seen.decides !== (seen.waits ? 1 : 0)) wrong.push(seen.decides + ' Decide on screen where ' + (seen.waits ? 'one' : 'none') + ' belongs');
          if (seen.hash.indexOf('/day/' + d) < 0) wrong.push('the address does not name the day: ' + seen.hash);
          if (!seen.focusIn) wrong.push('the focus did not go into the expanded day');
          // at rest: once drawn, nothing of the day changes in the next 0.4 s
          const rest = await page.evaluate(() => new Promise((done) => {
            const el = document.querySelector('.ov-xday');
            if (!el) return done(null);
            const size = () => [...el.querySelectorAll('.ov-xcol')].map((c) => c.scrollHeight + '/' + c.clientHeight + '/' + c.clientWidth).join(' ') + ' ' + document.getElementById('sh-view').scrollHeight;
            let changes = 0; const first = size();
            const mo = new MutationObserver((ms) => { changes += ms.length; });
            mo.observe(el, { subtree: true, attributes: true, childList: true });
            setTimeout(() => { mo.disconnect(); done({ changes, first, last: size() }); }, 400);
          }));
          if (!rest || rest.changes || rest.first !== rest.last) wrong.push('never at rest' + (rest ? ' (' + rest.changes + ' changes, ' + rest.first + ' then ' + rest.last + ')' : ''));
          // Escape: the month again, the same day picked, the focus on what opened it; where the day is open always, the
          // day left as it was
          if (whole) {
            const hashWas = seen.hash;
            await page.keyboard.press('Escape');
            await page.waitForTimeout(300);
            const still = await page.evaluate(() => ({ open: (document.querySelector('.ov') || { getAttribute: () => null }).getAttribute('data-open'), day: App.route().params.day, hash: location.hash, month: !!document.querySelector('[data-act="day-collapse"], [data-act="month-collapse"]') }));
            if (still.open !== 'whole') wrong.push('Escape closed the day where it is open always');
            if (still.day !== d || still.hash !== hashWas) wrong.push('Escape moved the day or the address: ' + still.day + ' ' + still.hash);
            if (still.month) wrong.push('a way back to the month stands where the day is open always');
            [...new Set(errors)].slice(0, 3).forEach((e) => wrong.unshift('page error: ' + e));
            errors.length = 0;
            say(`today-empty     ${w}x${hh}-dark the day open always on ${d.slice(5)}: a drill inside it, Escape leaves it, scrollbars taking room`, wrong);
            continue;
          }
          await page.keyboard.press('Escape');
          // the focus comes back once the month's parts are drawn: waited for, up to two seconds, never a fixed time
          await page.waitForFunction((o) => { const a = document.activeElement; return !document.querySelector('.ov[data-open]') && (!o || (a && a.getAttribute('data-act') === o.act && (!o.file || a.getAttribute('data-file') === o.file))); }, opener, { timeout: 2000 }).catch(() => {});
          const back = await page.evaluate((o) => {
            const a = document.activeElement;
            return { open: !!document.querySelector('.ov[data-open]'), panel: !!document.querySelector('.ov-panel'), day: App.route().params.day, hash: location.hash,
              focus: !!(a && o && a.getAttribute('data-act') === o.act && (!o.file || a.getAttribute('data-file') === o.file)), on: a ? (a.getAttribute('data-act') || a.tagName) : null };
          }, opener);
          if (back.open || !back.panel) wrong.push('Escape did not give the month back');
          if (back.day !== d) wrong.push('the day picked is ' + back.day + ' after Escape');
          if (/\/day\//.test(back.hash)) wrong.push('the address still names the expanded day after Escape: ' + back.hash);
          if (opener && !back.focus) wrong.push('the focus is on ' + back.on + ' after Escape, not on what opened the day');
          [...new Set(errors)].slice(0, 3).forEach((e) => wrong.unshift('page error: ' + e));
          errors.length = 0;
          say(`today-empty     ${w}x${hh}-dark the expanded day on ${d.slice(5)}, scrollbars taking room`, wrong);
        }
        await ctx.close();
      }
      // The day open always where the room holds it (the fifth look's second set, rulings A, B, D, E): at 3440x1270 and
      // 2560x1440 "#today-empty" is open from its first frame (no collapsed form drawn first), in two columns, one Decide
      // in view, and the month does not move when a day or a file's name is pressed; at 1920x1080 a day with no finding
      // has its closest file open and marked on the lane; Thu Mar 7 expanded has no mostly empty column; the rail's card
      // ends within 24 px of its month.
      for (const [w, hh] of [[3440, 1270], [2560, 1440]]) {
        const ctx = await real.newContext({ viewport: { width: w, height: hh }, colorScheme: 'dark', locale: 'en-US', timezoneId: 'UTC' });
        // every batch of changes to the page, from its first: was the overview there, and in which form
        await ctx.addInitScript(() => {
          window.__ovForms = [];
          new MutationObserver(() => {
            const ov = document.querySelector('.ov');
            if (!ov || !ov.firstChild) return;
            const f = (ov.getAttribute('data-open') || 'none') + (document.querySelector('.ov-panel') ? '+panel' : '');
            if (window.__ovForms[window.__ovForms.length - 1] !== f) window.__ovForms.push(f);
          }).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-open'] });
        });
        const page = await ctx.newPage();
        const errors = [];
        page.on('pageerror', (e) => errors.push(String(e.message).split('\n')[0]));
        await page.goto(base + file + '#today-empty', { waitUntil: 'load' });
        await page.waitForTimeout(1200);
        const wrong = [];
        const m = await page.evaluate(() => {
          const H = innerHeight;
          const decides = [...document.querySelectorAll('[data-act="decide"]')].filter((b) => { const r = b.getBoundingClientRect(); return r.width && r.height && r.bottom > 0 && r.bottom <= H && getComputedStyle(b).visibility !== 'hidden'; }).length;
          const day = document.querySelector('.ov-xday');
          return { forms: window.__ovForms, cols: day && day.getAttribute('data-cols'), decides, hash: location.hash, month: !!document.querySelector('[data-act="day-collapse"], [data-act="month-collapse"]') };
        });
        if (m.forms[0] !== 'whole' || m.forms.some((f) => f !== 'whole')) wrong.push('the first frames were ' + m.forms.join(' → ') + ', not the open form alone');
        if (m.cols !== '2') wrong.push('the day stands in ' + m.cols + ' columns, not two');
        if (m.decides !== 1) wrong.push(m.decides + ' Decide in view, not one');
        if (m.hash !== '#today-empty') wrong.push('the address was rewritten: ' + m.hash);
        if (m.month) wrong.push('a way back to the month stands where the day is open always');
        // the month stays where it is when a day, then a file's name, is pressed
        const monthAt = () => page.evaluate(() => { const r = document.querySelector('.ov-xmonth').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)].join(','); });
        const at0 = await monthAt();
        await page.click('.ov-grid:not(.ov-bgrid) [data-act=day][data-day="2024-03-19"]', { timeout: 3000 }).catch(() => wrong.push('no day to press'));
        await page.waitForTimeout(700);
        const at1 = await monthAt();
        const d1 = await page.evaluate(() => ({ day: App.route().params.day, open: document.querySelector('.ov').getAttribute('data-open'), hash: location.hash }));
        await page.click('.ov-xday [data-part="why"] [data-act="hold-cause"]', { timeout: 3000 }).catch(() => wrong.push('no file name to press in Why'));
        await page.waitForTimeout(700);
        const at2 = await monthAt();
        // (rulings-3 24) the address follows the day picked, in place
        if (d1.day !== '2024-03-19' || d1.open !== 'whole' || d1.hash !== '#today-empty/day/2024-03-19') wrong.push('a day pressed: ' + JSON.stringify(d1));
        if (at1 !== at0 || at2 !== at0) wrong.push('the month moved: ' + [at0, at1, at2].join(' → '));
        [...new Set(errors)].slice(0, 3).forEach((e) => wrong.unshift('page error: ' + e));
        say(`today-empty     ${w}x${hh}-dark open at load, no flash, two columns, one Decide in view, the month still · ${m.forms.join(' → ')}`, wrong);
        await ctx.close();
      }
      {
        const ctx = await real.newContext({ viewport: { width: 1920, height: 1080 }, colorScheme: 'dark', locale: 'en-US', timezoneId: 'UTC' });
        const page = await ctx.newPage();
        // a day with no finding: its closest call's file open and marked where the files are drawn (the ranked list's row in
        // the open day, the lane's mark beside the month), not put in the address
        await page.goto(base + file + '#today-empty/day/2024-03-26', { waitUntil: 'load' });
        await page.waitForTimeout(1300);
        const q = await page.evaluate(() => {
          const ev = document.querySelector('[data-part="evidence"]');
          const marked = [...document.querySelectorAll('.ov-xday [data-act="calm-file"][aria-current="true"]')];
          return { file: ev && ev.getAttribute('data-file'), marked: marked.map((b) => b.getAttribute('data-file')), onLane: marked.some((b) => b.matches('.cm-mk, .cm-row')), hash: location.hash,
            other: (document.querySelector('.ov-xday [data-act="calm-file"]:not([aria-current])') || { getAttribute: () => null }).getAttribute('data-file') };
        });
        const wrong = [];
        if (q.file !== 'pentest_schedule') wrong.push('the file open is ' + q.file + ', not the closest call (Pen tests)');
        if (!q.onLane || q.marked.some((f) => f !== 'pentest_schedule')) wrong.push('marked on the lane: ' + q.marked.join(', '));
        if (q.hash !== '#today-empty/day/2024-03-26') wrong.push('the closest file was put in the address: ' + q.hash);
        if (q.other) {
          await page.click('.ov-xday [data-act="calm-file"][data-file="' + q.other + '"]', { timeout: 3000 }).catch(() => {});
          await page.waitForTimeout(900);
          const r = await page.evaluate(() => ({ file: (document.querySelector('[data-part="evidence"]') || { getAttribute: () => null }).getAttribute('data-file'),
            marked: [...document.querySelectorAll('.ov-xday [data-act="calm-file"][aria-current="true"]')].map((b) => b.getAttribute('data-file')) }));
          if (r.file !== q.other || !r.marked.length || r.marked.some((f) => f !== q.other)) wrong.push('another mark pressed (' + q.other + '): ' + JSON.stringify(r));
        }
        say(`today-empty     1920x1080-dark Tue Mar 26 expanded: the closest call's file open and marked on the lane · ${q.file}`, wrong);
        // Thu Mar 7 (its cause a published table): no column that is mostly empty
        for (const [w, hh] of [[1920, 1080], [3440, 1270]]) {
          await page.setViewportSize({ width: w, height: hh });
          await page.goto(base + file + '#today-empty/day/2024-03-07', { waitUntil: 'load' });
          await page.waitForTimeout(1300);
          const c = await page.evaluate(() => {
            const cols = [...document.querySelectorAll('.ov-xday .ov-xcol')];
            return cols.map((col) => { const top = col.getBoundingClientRect().top; const kids = [...col.children].filter((k) => k.getClientRects().length); const end = kids.length ? Math.max(...kids.map((k) => k.getBoundingClientRect().bottom)) - top + col.scrollTop : 0;
              return { col: col.getAttribute('data-col'), w: Math.round(col.clientWidth), filled: Math.round(Math.min(end, col.clientHeight) / col.clientHeight * 100) }; });
          });
          const empty = c.length > 1 ? c.filter((x) => x.filled < 40) : [];
          say(`today-empty     ${w}x${hh}-dark Thu Mar 7 expanded: no mostly empty column · ${c.map((x) => x.col + ' ' + x.w + ' px ' + x.filled + '%').join(', ')}`, empty.map((x) => 'the ' + x.col + ' column is ' + x.filled + '% filled'));
        }
        // (rulings-3 22, in place of rulings E's case) the rail earns its height: under the small month, the month's days
        // that needed a look, a row each, the open day marked; it fills the rail; a press on a row opens that day
        await page.setViewportSize({ width: 1920, height: 1080 });
        await page.goto(base + file + '#today-empty/day/2024-03-27', { waitUntil: 'load' });
        await page.waitForTimeout(1000);
        const rail = await page.evaluate(() => {
          const card = document.querySelector('.ov-xmonth[data-form="rail"]'), day = document.querySelector('.ov-xday');
          if (!card) return null;
          const rows = [...card.querySelectorAll('[data-act="rail-day"]')];
          const want = State.month('2024-03').days.filter((d) => ['unusual', 'decided', 'waiting', 'kept', 'unjudged', 'failed'].indexOf(d.outcome) >= 0).map((d) => d.d);
          const cal = card.querySelector('.ov-slot'), list = card.querySelector('.ov-xrail-list');
          return { rows: rows.map((r) => r.getAttribute('data-day')), want, current: rows.filter((r) => r.getAttribute('aria-current') === 'true').map((r) => r.getAttribute('data-day')),
            under: !!(cal && list && list.getBoundingClientRect().top >= cal.getBoundingClientRect().bottom - 1),
            cardH: Math.round(card.getBoundingClientRect().height), dayH: Math.round(day.getBoundingClientRect().height),
            figures: rows.every((r) => r.querySelector('.ov-glyph') && r.querySelector('.ov-rl-d') && r.querySelector('.ov-rl-n')) };
        });
        const railWrong = [];
        if (!rail) railWrong.push('no rail');
        else {
          if (rail.rows.join(' ') !== rail.want.join(' ')) railWrong.push('the rows are ' + rail.rows.join(' ') + ', not the days that needed a look: ' + rail.want.join(' '));
          if (rail.current.join(' ') !== '2024-03-27') railWrong.push('marked as open: ' + rail.current.join(' '));
          if (!rail.under) railWrong.push('the list does not stand under the month');
          if (!rail.figures) railWrong.push('a row lacks its glyph, its date or its file');
          if (Math.abs(rail.cardH - rail.dayH) > 2) railWrong.push('the rail is ' + rail.cardH + ' px tall beside a day of ' + rail.dayH);
          await page.click('.ov-xmonth [data-act="rail-day"][data-day="2024-03-11"]', { timeout: 3000 }).catch(() => railWrong.push('no row for Mon Mar 11'));
          await page.waitForTimeout(700);
          const to = await page.evaluate(() => ({ day: App.route().params.day, title: (document.querySelector('.ov-xdate-n') || {}).textContent, current: [...document.querySelectorAll('[data-act="rail-day"][aria-current="true"]')].map((r) => r.getAttribute('data-day')) }));
          if (to.day !== '2024-03-11' || to.title !== '11' || to.current.join(' ') !== '2024-03-11') railWrong.push('a press on Mon Mar 11: ' + JSON.stringify(to));
        }
        say(`today-empty     1920x1080-dark the rail lists the days that needed a look; a press opens one${rail ? ' · ' + rail.rows.length + ' rows' : ''}`, railWrong);
        await ctx.close();
      }
      // The page's rulings of the fourth set (rulings-3 20, 18, 23, 24, 25), scrollbars taking room, dark.
      {
        const ctx = await real.newContext({ viewport: { width: 3440, height: 1270 }, colorScheme: 'dark', locale: 'en-US', timezoneId: 'UTC' });
        const page = await ctx.newPage();
        const errors = [];
        page.on('pageerror', (e) => errors.push(String(e.message).split('\n')[0]));
        await page.goto(base + file + '#today-empty', { waitUntil: 'load' });
        await page.waitForTimeout(1200);
        // 20: the open form fills the window: the month's left edge and the day's right edge stand where the masthead's
        // content does (24 px and more inside the view's edges), within 8 px
        const edges = await page.evaluate(() => {
          const bar = document.getElementById('sh-bar'), cs = getComputedStyle(bar), b = bar.getBoundingClientRect();
          const v = document.getElementById('sh-view').getBoundingClientRect();
          const m = document.querySelector('.ov-xmonth').getBoundingClientRect(), d = document.querySelector('.ov-xday').getBoundingClientRect();
          return { barL: Math.round(b.left + parseFloat(cs.paddingLeft)), barR: Math.round(b.right - parseFloat(cs.paddingRight)), viewL: Math.round(v.left), viewR: Math.round(v.right), monthL: Math.round(m.left), dayR: Math.round(d.right), monthW: Math.round(m.width) };
        });
        const ew = [];
        if (Math.abs(edges.monthL - edges.barL) > 8) ew.push('the month starts at ' + edges.monthL + ', the masthead at ' + edges.barL);
        if (Math.abs(edges.dayR - edges.barR) > 8) ew.push('the day ends at ' + edges.dayR + ', the masthead at ' + edges.barR);
        if (edges.monthL - edges.viewL < 24 || edges.viewR - edges.dayR < 24) ew.push('closer than 24 px to the view\'s edges');
        if (edges.monthW > 700) ew.push('the width went to the month (' + edges.monthW + ' px)');
        say(`today-empty     3440x1270-dark the open form fills the window to the masthead's edges · month ${edges.monthL - edges.viewL} px in, day ${edges.viewR - edges.dayR} px in`, ew);
        // 18 and 24: the arrow keys move the day picked, the address follows in place, the focus and the pick one day
        const histBefore = await page.evaluate(() => history.length);
        await page.focus('.ov-grid:not(.ov-bgrid) [data-act=day][data-day="2024-03-27"]');
        await page.keyboard.press('ArrowLeft');
        await page.waitForTimeout(400);
        await page.keyboard.press('ArrowLeft');
        await page.waitForTimeout(600);
        const ar = await page.evaluate(() => {
          const a = document.activeElement, picked = [...document.querySelectorAll('.ov-grid:not(.ov-bgrid) .ov-day[aria-pressed="true"]')].map((c) => c.getAttribute('data-day'));
          return { hash: location.hash, focus: a && a.getAttribute('data-day'), picked, title: (document.querySelector('.ov-xdate-n') || {}).textContent, hist: history.length };
        });
        const aw = [];
        if (ar.hash !== '#today-empty/day/2024-03-25') aw.push('the address is ' + ar.hash);
        if (ar.focus !== '2024-03-25' || ar.picked.join(' ') !== '2024-03-25') aw.push('focus on ' + ar.focus + ', picked ' + ar.picked.join(' '));
        if (ar.title !== '25') aw.push('the day on show is the ' + ar.title);
        if (ar.hist !== histBefore) aw.push('the arrows added steps of history (' + histBefore + ' → ' + ar.hist + ')');
        say(`today-empty     3440x1270-dark ArrowLeft twice: the day picked, the focused day and the address are Mon Mar 25, in place`, aw);
        // 25: a resize from 2560 to 1920 with a check open keeps the focus on the check; Escape closes it
        await page.setViewportSize({ width: 2560, height: 1440 });
        await page.goto(base + file + '#today-empty/day/2024-03-11', { waitUntil: 'load' });
        await page.waitForTimeout(1200);
        const fw = [];
        const chk = '[data-part="evidence"] [data-act="check"][data-check="pairs"]';
        await page.click(chk, { timeout: 3000 }).catch(() => fw.push('no Pairs check to press'));
        await page.waitForTimeout(400);
        await page.setViewportSize({ width: 1920, height: 1080 });
        await page.waitForFunction(() => document.querySelector('.ov[data-open="rail"]'), null, { timeout: 3000 }).catch(() => fw.push('the day did not take the rail form'));
        await page.waitForFunction((s) => { const a = document.activeElement; return a && a.matches(s); }, chk, { timeout: 2000 }).catch(() => {});
        const f1 = await page.evaluate((s) => { const a = document.activeElement; const b = document.querySelector(s); return { on: a && a.matches(s), what: a ? (a.getAttribute('data-act') || a.tagName) + ' ' + (a.getAttribute('data-check') || '') : null, open: b && b.getAttribute('aria-expanded') }; }, chk);
        if (!f1.on) fw.push('after the resize the focus is on ' + f1.what);
        if (f1.open !== 'true') fw.push('the check did not stay open across the resize');
        await page.keyboard.press('Escape');
        await page.waitForTimeout(300);
        const f2 = await page.evaluate((s) => ({ open: (document.querySelector(s) || { getAttribute: () => null }).getAttribute('aria-expanded'), day: !!document.querySelector('.ov[data-open]') }), chk);
        if (f2.open !== 'false') fw.push('Escape did not close the check');
        if (!f2.day) fw.push('the first Escape closed the day too');
        say('today-empty     2560→1920-dark a check open across a resize keeps the focus, and Escape closes it', fw);
        // 24: Back after Escape returns to the expanded day, and Forward undoes it; an unknown file opens the day's cause
        const bw = [];
        await page.goto(base + file + '#today-empty', { waitUntil: 'load' });
        await page.waitForTimeout(800);
        await page.click('.ov-grid:not(.ov-bgrid) [data-act=day][data-day="2024-03-11"]').catch(() => bw.push('no Mon Mar 11'));
        await page.waitForTimeout(500);
        await page.evaluate(() => { const el = document.querySelector('.ov-panel [data-act="hold-cause"]'); if (el) el.click(); });
        await page.waitForTimeout(700);
        const e0 = await page.evaluate(() => !!document.querySelector('.ov[data-open]'));
        if (!e0) bw.push('the day did not expand');
        await page.keyboard.press('Escape');
        await page.waitForTimeout(500);
        const e1 = await page.evaluate(() => ({ open: !!document.querySelector('.ov[data-open]'), hash: location.hash }));
        if (e1.open) bw.push('Escape left the day expanded');
        await page.goBack();
        await page.waitForTimeout(600);
        const e2 = await page.evaluate(() => ({ open: !!document.querySelector('.ov[data-open]'), day: App.route().params.day, hash: location.hash }));
        if (!e2.open || e2.day !== '2024-03-11') bw.push('Back after Escape: ' + JSON.stringify(e2));
        await page.goForward();
        await page.waitForTimeout(600);
        const e3 = await page.evaluate(() => ({ open: !!document.querySelector('.ov[data-open]'), day: App.route().params.day }));
        if (e3.open || e3.day !== '2024-03-11') bw.push('Forward did not undo it: ' + JSON.stringify(e3));
        await page.goto(base + file + '#today-empty/day/2024-03-11/backups_nope', { waitUntil: 'load' });
        await page.waitForTimeout(900);
        const un = await page.evaluate(() => (document.querySelector('[data-part="evidence"]') || { getAttribute: () => null }).getAttribute('data-file'));
        if (un !== 'backup_jobs') bw.push('an unknown file opened ' + un + ', not the day\'s cause');
        say('today-empty     1920x1080-dark Back after Escape returns to the expanded day, Forward undoes it; an unknown file opens the cause', bw);
        // 23: the story column does not scroll at 1920x1080 on Wed Mar 27
        await page.goto(base + file + '#today-empty/day/2024-03-27', { waitUntil: 'load' });
        await page.waitForTimeout(1200);
        const sc = await page.evaluate(() => { const c = document.querySelector('.ov-xcol[data-col="story"]'); return c ? c.scrollHeight + '/' + c.clientHeight : null; });
        say('today-empty     1920x1080-dark Wed Mar 27: the story column does not scroll · ' + sc, !sc ? ['no story column'] : (+sc.split('/')[0] > +sc.split('/')[1] ? ['it scrolls: ' + sc] : []));
        [...new Set(errors)].slice(0, 3).forEach((e) => console.log('        page error: ' + e));
        await ctx.close();
        // 23: the choice never covers a picture: on the paused morning expanded, the day's ring and the axis under Why
        // stand wholly above the pinned choice
        for (const [w, hh] of [[1366, 768], [1024, 768], [390, 844]]) {
          const phone = w < 600;
          const c2 = await real.newContext({ viewport: { width: w, height: hh }, colorScheme: 'dark', locale: 'en-US', timezoneId: 'UTC', isMobile: phone, hasTouch: phone });
          const p2 = await c2.newPage();
          await p2.goto(base + file + '#today-empty/day/2024-03-27', { waitUntil: 'load' });
          await p2.waitForTimeout(1300);
          const cov = await p2.evaluate(() => {
            const why = document.querySelector('.ov-xday [data-part="why"]'), act = document.querySelector('.ov-xday .ov-act');
            if (!why || !act) return null;
            // the lowest thing Why draws: its pictures' boxes (svg), which hold the day's ring and the axis's labels
            const pics = [...why.querySelectorAll('svg')].filter((s) => s.getBoundingClientRect().height > 40);
            const bottom = pics.length ? Math.max(...pics.map((s) => s.getBoundingClientRect().bottom)) : why.getBoundingClientRect().bottom;
            return { bottom: Math.round(bottom), act: Math.round(act.getBoundingClientRect().top), sticky: getComputedStyle(act).position };
          });
          say(`today-empty     ${w}x${hh}-dark the paused morning expanded: Why's ring and axis wholly above the pinned choice${cov ? ' · ' + cov.bottom + ' / ' + cov.act : ''}`,
            !cov ? ['no Why or no choice'] : cov.bottom > cov.act ? ['Why ends at ' + cov.bottom + ', the choice starts at ' + cov.act] : []);
          await c2.close();
        }
      }
      // Pipeline keeps the docked panel; the expanded day in the address survives a reload, and Back leaves it
      {
        const ctx = await real.newContext({ viewport: { width: 1920, height: 1080 }, colorScheme: 'dark', locale: 'en-US', timezoneId: 'UTC' });
        const page = await ctx.newPage();
        await page.goto(base + file + '#today-empty', { waitUntil: 'load' });
        await page.waitForTimeout(600);
        const wrong = [];
        await page.evaluate(() => App.go('pipeline', { date: '2024-03-27' }));
        await page.waitForTimeout(400);
        await page.evaluate(() => App.openPanel({ kind: 'file', id: 'access_reviews', date: '2024-03-27' }));
        await page.waitForTimeout(500);
        const docked = await page.evaluate(() => !!document.querySelector('#sh-panel[data-open][data-kind="file"] .pn-file'));
        if (!docked) wrong.push('Pipeline did not dock the file\'s panel');
        say('today-empty     1920x1080-dark Pipeline still docks a file\'s panel', wrong);
        const again = [];
        await page.goto(base + file + '#today-empty/day/2024-03-19/findings', { waitUntil: 'load' });
        await page.waitForTimeout(900);
        const r1 = await page.evaluate(() => ({ open: !!document.querySelector('.ov[data-open]'), file: (document.querySelector('[data-part="evidence"]') || {}).getAttribute ? document.querySelector('[data-part="evidence"]').getAttribute('data-file') : null, day: App.route().params.day }));
        if (!r1.open || r1.day !== '2024-03-19' || r1.file !== 'findings') again.push('the address typed did not open the expanded day and its file: ' + JSON.stringify(r1));
        await page.reload({ waitUntil: 'load' });
        await page.waitForTimeout(900);
        const r3 = await page.evaluate(() => ({ open: !!document.querySelector('.ov[data-open]'), file: (document.querySelector('[data-part="evidence"]') || {}).getAttribute ? document.querySelector('[data-part="evidence"]').getAttribute('data-file') : null, day: App.route().params.day }));
        if (!r3.open || r3.day !== '2024-03-19' || r3.file !== 'findings') again.push('a reload did not keep the expanded day and its file: ' + JSON.stringify(r3));
        await page.goBack();
        await page.waitForTimeout(500);
        const r2 = await page.evaluate(() => ({ open: !!document.querySelector('.ov[data-open]'), view: App.route().view }));
        if (r2.open || r2.view !== 'overview') again.push('Back did not leave the expanded day for the month: ' + JSON.stringify(r2));
        say('today-empty     1920x1080-dark the expanded day survives a reload, and Back leaves it', again);
        await ctx.close();
      }
      // The page's rulings of the fifth set (rulings-4 14 to 17), scrollbars taking room, dark.
      {
        const ctx = await real.newContext({ viewport: { width: 1920, height: 1080 }, colorScheme: 'dark', locale: 'en-US', timezoneId: 'UTC' });
        const page = await ctx.newPage();
        const errors = [];
        page.on('pageerror', (e) => errors.push(String(e.message).split('\n')[0]));
        // 14: the rail says one kind of thing a row: glyph, date, the short name of what the headline is about (never a
        // check's sentence, never cut), and the figure the headline is about (never a raw score, never "0 rows" for a
        // file that has rows); each row one line. Tue Feb 20 reads what its headline is about: "in capitals", never
        // the share of Fixed that only seemed to go.
        for (const d of ['2024-02-20', '2024-03-25']) {
          await page.goto(base + file + '#today-empty/day/' + d, { waitUntil: 'load' });
          await page.waitForTimeout(1000);
          const rl = await page.evaluate(() => [...document.querySelectorAll('.ov-xmonth [data-act="rail-day"]')].map((b) => {
            const n = b.querySelector('.ov-rl-n'), v = b.querySelector('.ov-rl-v'), dd = b.getAttribute('data-day');
            const cell = State.cell(dd), lead = cell && cell.lead;
            return { d: dd, name: n ? n.textContent : '', fig: v ? v.textContent : '', h: Math.round(b.getBoundingClientRect().height), nh: n ? Math.round(n.getBoundingClientRect().height) : 0,
              cut: !!(n && n.scrollWidth > n.clientWidth + 1) || b.scrollWidth > b.clientWidth + 1, short: lead ? lead.about.short || lead.about.name : null,
              check: lead && lead.check ? lead.check.id : null, rows: lead && lead.numbers ? lead.numbers.rows : null };
          }));
          const rw = [];
          if (!rl.length) rw.push('no rail rows');
          rl.forEach((r) => {
            if (r.name !== r.short) rw.push(r.d + ' names "' + r.name + '", not "' + r.short + '"');
            if (r.cut || /…/.test(r.name + r.fig)) rw.push(r.d + ' is cut: ' + r.name + ' ' + r.fig);
            if (r.nh > 20 || r.h > 40) rw.push(r.d + ' is more than one line high (' + r.h + ' px)');
            if (/score/i.test(r.fig) || /^0\.\d{2,}$/.test(r.fig)) rw.push(r.d + ' shows a raw score: ' + r.fig);
            if (/^0 rows$/.test(r.fig) && !(r.check === 'amount' && r.rows === 0)) rw.push(r.d + ' says "0 rows" for a file that has rows');
          });
          const feb = rl.find((r) => r.d === '2024-02-20');
          if (d === '2024-02-20' && (!feb || feb.fig !== 'in capitals')) rw.push('Tue Feb 20 reads "' + (feb && feb.fig) + '", not what its headline says, "in capitals"');
          say(`today-empty     1920x1080-dark the rail (${d.slice(0, 7)}): glyph, date, short name and the headline's figure, one line a row · ${rl.map((r) => r.name + ' ' + r.fig).join(', ')}`, rw);
        }
        // 15: one day is current after Escape too: click Tue Mar 26, Enter, ←, Escape: Mon Mar 25 is picked and focused,
        // no other day lit or pointed at, no hover card, and the address names it (a reload keeps it)
        const ew = [];
        await page.goto(base + file + '#today-empty', { waitUntil: 'load' });
        await page.waitForTimeout(900);
        await page.click('.ov-grid:not(.ov-bgrid) [data-act=day][data-day="2024-03-26"]').catch(() => ew.push('no Tue Mar 26'));
        await page.waitForTimeout(500);
        await page.keyboard.press('Enter');
        await page.waitForTimeout(800);
        await page.keyboard.press('ArrowLeft');
        await page.waitForTimeout(800);
        await page.keyboard.press('Escape');
        await page.waitForTimeout(1200);
        const es = await page.evaluate(() => {
          const a = document.activeElement, card = document.getElementById('k-hovercard');
          const g = '.ov-grid:not(.ov-bgrid) ';
          return { hash: location.hash, focus: a && a.getAttribute('data-day'), picked: [...document.querySelectorAll(g + '[aria-pressed="true"]')].map((x) => x.dataset.day),
            on: [...document.querySelectorAll(g + '.is-on')].map((x) => x.dataset.day), hover: [...document.querySelectorAll(g + '.ov-day:hover')].map((x) => x.dataset.day),
            card: !!(card && card.hasAttribute('data-open')) };
        });
        if (es.focus !== '2024-03-25') ew.push('the focus is on ' + es.focus);
        if (es.picked.join(' ') !== '2024-03-25') ew.push('picked: ' + es.picked.join(' '));
        if (es.on.some((x) => x !== '2024-03-25') || es.hover.length) ew.push('another day stands out: ' + es.on.concat(es.hover).join(' '));
        if (es.card) ew.push('a hover card is open');
        if (es.hash !== '#today-empty/on/2024-03-25') ew.push('the address is ' + es.hash);
        await page.mouse.move(700, 600); await page.mouse.move(760, 640);
        await page.waitForTimeout(200);
        const moved = await page.evaluate(() => !document.querySelector('.ov[data-quiet]'));
        if (!moved) ew.push('the days stay quiet after the pointer moved');
        await page.reload({ waitUntil: 'load' });
        await page.waitForTimeout(1000);
        const rl2 = await page.evaluate(() => ({ day: App.route().params.day, open: !!document.querySelector('.ov[data-open]'), picked: [...document.querySelectorAll('.ov-grid:not(.ov-bgrid) [aria-pressed="true"]')].map((x) => x.dataset.day) }));
        if (rl2.day !== '2024-03-25' || rl2.open || rl2.picked.join(' ') !== '2024-03-25') ew.push('a reload: ' + JSON.stringify(rl2));
        say('today-empty     1920x1080-dark after Escape one day is current: Mon Mar 25 picked, focused, in the address; nothing else lit, no card', ew);
        // 16: below the always-open width the month and its panel fill their view up to 1,600 px, the panel up to 560:
        // at 1920x1080 they run from the masthead's left to its right (within 40 px), the panel 560; the panel's fit
        // holds on the paused morning, Tue Mar 19, Mon Mar 11 and Tue Mar 26; 1410x990 and 1366x768 as they were
        for (const [w, hh, want] of [[1920, 1080, null], [1680, 1050, null], [1410, 990, [582, 450]], [1366, 768, [556, 432]]]) {
          await page.setViewportSize({ width: w, height: hh });
          const fw = [];
          const seen = [];
          for (const d of [null, '2024-03-19', '2024-03-11', '2024-03-26']) {
            await page.goto(base + file + '#today-empty', { waitUntil: 'load' });
            await page.waitForTimeout(800);
            if (d) { await page.click('.ov-grid:not(.ov-bgrid) [data-act=day][data-day="' + d + '"]').catch(() => fw.push('no ' + d)); await page.waitForTimeout(900); }
            const m = await page.evaluate(() => {
              const bar = document.getElementById('sh-bar'), cs = getComputedStyle(bar), b = bar.getBoundingClientRect();
              const cal = document.querySelector('.ov-cal'), pn = document.querySelector('.ov-panel'), st = document.querySelector('.ov-stage'), inner = pn && pn.querySelector('.ov-panel-in');
              if (!cal || !pn || !st) return null;
              const s = st.getBoundingClientRect();
              return { barL: Math.round(b.left + parseFloat(cs.paddingLeft)), barR: Math.round(b.right - parseFloat(cs.paddingRight)), stL: Math.round(s.left), pR: Math.round(pn.getBoundingClientRect().right),
                cal: Math.round(cal.getBoundingClientRect().width), pw: Math.round(pn.getBoundingClientRect().width), over: inner ? inner.scrollHeight - inner.clientHeight : 0, fit: pn.getAttribute('data-fit') };
            });
            if (!m) { fw.push('no month or panel'); continue; }
            seen.push(m.cal + '+' + m.pw);
            if (w === 1920) {
              if (Math.abs(m.stL - m.barL) > 40 || Math.abs(m.pR - m.barR) > 40) fw.push((d || 'Wed Mar 27') + ': the month starts at ' + m.stL + ' and the panel ends at ' + m.pR + ', the masthead runs ' + m.barL + '–' + m.barR);
              if (m.pw !== 560) fw.push('the panel is ' + m.pw + ' px');
            }
            if (want && (m.cal !== want[0] || m.pw !== want[1])) fw.push((d || 'Wed Mar 27') + ': month ' + m.cal + ' and panel ' + m.pw + ', where they were ' + want.join(' and '));
            if (!d && m.over > 1 && m.fit !== 'tight') fw.push('the paused morning\'s panel runs ' + m.over + ' px past its foot');
          }
          say(`today-empty     ${w}x${hh}-dark the month and its panel fill their view (up to 1,600, the panel up to 560) · ${[...new Set(seen)].join(' ')}`, fw);
        }
        // 17: the focused thing in view after a redraw: a check open at 1920, then the window at 1024x768 and 390x844
        for (const [w, hh] of [[1024, 768], [390, 844]]) {
          const vw = [];
          await page.setViewportSize({ width: 1920, height: 1080 });
          // (a fresh page each time: the address is the same, and a check left open by the round before would be
          // closed by the press; and the press waits for the column to come to rest, which under load takes more
          // than the three seconds it was given: the case failed now and then whatever had been changed)
          await page.goto('about:blank');
          await page.goto(base + file + '#today-empty/day/2024-03-11', { waitUntil: 'load' });
          await page.waitForSelector('[data-part="evidence"] [data-act="check"][data-check="pairs"]', { timeout: 10000 }).catch(() => {});
          await page.waitForTimeout(1100);
          await page.click('[data-part="evidence"] [data-act="check"][data-check="pairs"]', { timeout: 12000 }).catch(() => vw.push('no Pairs check'));
          await page.waitForTimeout(500);
          await page.setViewportSize({ width: w, height: hh });
          await page.waitForTimeout(1800);
          const fv = await page.evaluate(() => {
            const a = document.activeElement, r = a.getBoundingClientRect();
            return { what: (a.getAttribute('data-act') || a.tagName) + ' ' + (a.getAttribute('data-check') || ''), top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight };
          });
          if (fv.what !== 'check pairs') vw.push('the focus is on ' + fv.what);
          else if (fv.top < 0 || fv.bottom > fv.vh) vw.push('the focused check stands at ' + fv.top + '–' + fv.bottom + ' in a window ' + fv.vh + ' high');
          say(`today-empty     1920→${w}x${hh}-dark the focused check is in view after the redraw · ${fv.top}–${fv.bottom}`, vw);
        }
        // 17: the story column never scrolls for a sliver: Sun Mar 17 at 1366x768
        await page.setViewportSize({ width: 1366, height: 768 });
        await page.goto(base + file + '#today-empty/day/2024-03-17', { waitUntil: 'load' });
        await page.waitForTimeout(1300);
        const sl = await page.evaluate(() => { const c = document.querySelector('.ov-xcol[data-col="story"]'); return c ? [c.scrollHeight, c.clientHeight] : null; });
        say('today-empty     1366x768-dark Sun Mar 17: the story column does not scroll for a sliver · ' + (sl ? sl.join('/') : ''),
          !sl ? ['no story column'] : sl[0] > sl[1] && sl[0] - sl[1] <= 24 ? ['it scrolls for ' + (sl[0] - sl[1]) + ' px'] : []);
        // 17: the way back to the month is one control in one form: its calendar glyph and "Month" in the 13 px sans,
        // beside the month (the panel's tab) and in the expanded day; the glyph alone only on a phone
        const mw = [];
        const formOf = (sel) => page.evaluate((s) => {
          const b = document.querySelector(s);
          if (!b) return null;
          const t = [...b.querySelectorAll('span')].find((x) => /^Month$/.test(x.textContent.trim()));
          const cs = t ? getComputedStyle(t) : null;
          const shown = !!(t && t.getBoundingClientRect().width > 2 && cs.position !== 'absolute');
          return { icon: !!b.querySelector('.ico'), shown, size: cs && cs.fontSize, caps: cs && cs.textTransform, mono: cs ? /mono/i.test(cs.fontFamily.split(',')[0]) : null };
        }, sel);
        // (beside the whole month the panel's Month tab turns the panel to its Month face: held in the block below)
        for (const [w, hh, hash, sel, phone] of [
          [1920, 1080, '#today-empty/day/2024-03-27', '[data-act="day-collapse"]', false], [1366, 768, '#today-empty/day/2024-03-11', '[data-act="day-collapse"]', false],
          [390, 844, '#today-empty/day/2024-03-27', '[data-act="day-collapse"]', true]]) {
          await page.setViewportSize({ width: w, height: hh });
          await page.goto(base + file + hash, { waitUntil: 'load' });
          await page.waitForTimeout(900);
          const f = await formOf(sel);
          const at = w + 'x' + hh + ' ' + (sel.indexOf('side') >= 0 ? 'beside the month' : 'expanded');
          if (!f) { mw.push(at + ': no control'); continue; }
          if (!f.icon) mw.push(at + ': no glyph');
          if (phone ? f.shown : !f.shown) mw.push(at + (phone ? ': the word shows on a phone' : ': the word does not show'));
          if (!phone && (f.size !== '13px' || f.caps === 'uppercase' || f.mono)) mw.push(at + ': ' + f.size + ' ' + f.caps + (f.mono ? ' mono' : ''));
        }
        say('today-empty     the way back to the month is one control in one form (glyph and "Month", 13 px sans; the glyph alone on a phone)', mw);
        [...new Set(errors)].slice(0, 3).forEach((e) => console.log('        page error: ' + e));
        await ctx.close();
      }
    } finally { await real.close(); }
  }

  // The page's rulings of the sixth set (rulings-5 17 to 24), scrollbars taking room, dark (light where said):
  // 17 what went out is one line where everything went out (Tue Mar 19, Sun Mar 17, Thu Mar 7, Tue Feb 20 expanded at
  //    3440x1270 and 1410x990, and Tue Mar 26 beside the month at 1920x1080): no table named, the tick, "13 / 13" and a
  //    tile a table with its name as its title; the paused morning's box and Mon Mar 11's still name their tables;
  // 18 where the month stands whole beside the day (3440 open, 1920 beside the panel) no week band is drawn;
  // 19 each palette's solid marks are its own (Verdigris, Walnut, Pewter differ from Cobalt's), 3:1 on the panel and the
  //    card, in dark and in light, and the file's month bars are drawn in --lk-mark;
  // 20 beside the whole month (1920x1080, 1366x768) the panel's Month tab is not shown on the Day face; on a phone it is;
  // 21 the left arrow on Fri Mar 1 goes to Thu Feb 29 and turns the month, and the right arrow back to Fri Mar 1;
  // 22 Tue Mar 26 at 3440x1270: the ranked list's rows stand 22 px or more apart and the story column is at most 12% empty;
  // 23 Tue Mar 26 beside the month at 1920x1080: the closest call's label on the lane is two lines at most;
  // 24 the sidebar's foot is whole ("Next: Thu Mar 28", no ellipsis) at 1920x1080 and 1410x990.
  if (wanted('overview') && (!oneScenario || oneScenario === 'today-empty')) {
    const real = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
    const say = (label, wrong) => {
      if (!wrong.length) { tally.ok++; console.log('ok    ' + label); }
      else { tally.failed++; failures.push(label); console.log('FAIL  ' + label + '\n        ' + wrong.join('\n        ')); }
    };
    const open = async (w, hh, hash, scheme, query) => {
      const ctx = await real.newContext({ viewport: { width: w, height: hh }, colorScheme: scheme || 'dark', locale: 'en-US', timezoneId: 'UTC', isMobile: w < 600, hasTouch: w < 600 });
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(String(e.message).split('\n')[0]));
      await page.goto(base + file + (query || '') + hash, { waitUntil: 'load' });
      await page.waitForTimeout(1100);
      return { ctx, page, errors };
    };
    const shown = 'const shown = (e) => { if (!e) return false; const r = e.getBoundingClientRect(), st = getComputedStyle(e); return r.width > 0 && r.height > 0 && st.visibility !== "hidden" && st.display !== "none"; };';
    const pickedDays = (page) => page.evaluate(() => [...document.querySelectorAll('.ov-grid:not(.ov-bgrid) [data-act=day][aria-pressed="true"]')].map((c) => c.dataset.day).join());
    try {
      // 17
      {
        const wrong = [];
        const wentOut = (page) => page.evaluate(`(() => { ${shown}
          const sec = [...document.querySelectorAll('[data-part="waits"]')].find(shown);
          if (!sec) return null;
          const names = [...sec.querySelectorAll('.wd-nname, .wd-nrow, .wd-wrow')].filter(shown).length;
          const one = [...sec.querySelectorAll('.wd-one')].find(shown);
          const tiles = one ? [...one.querySelectorAll('.wd-mini .wd-t')] : [];
          return { names, one: !!one, frac: one ? one.querySelector('.wd-frac').textContent.replace(/\\s+/g, '') : null, tiles: tiles.length, titled: tiles.filter((t) => t.title).length };
        })()`);
        for (const [w, hh] of [[3440, 1270], [1410, 990]]) for (const d of ['2024-03-19', '2024-03-17', '2024-03-07', '2024-02-20']) {
          const { ctx, page, errors } = await open(w, hh, '#today-empty/day/' + d);
          const m = await wentOut(page);
          if (!m) wrong.push(`${w} ${d}: no What went out`);
          else if (m.names || !m.one || m.frac !== '13/13' || m.tiles !== 13 || m.titled !== 13) wrong.push(`${w} ${d}: ${JSON.stringify(m)}`);
          errors.forEach((e) => wrong.push(`${w} ${d}: page error ${e}`));
          await ctx.close();
        }
        {
          const { ctx, page } = await open(1920, 1080, '#today-empty');
          await page.click('.ov-grid:not(.ov-bgrid) [data-act=day][data-day="2024-03-26"]').catch(() => {});
          await page.waitForTimeout(900);
          const m = await wentOut(page);
          if (!m || m.names || !m.one) wrong.push('1920 beside the month, Tue Mar 26: ' + JSON.stringify(m));
          await ctx.close();
        }
        for (const [hash, label] of [['#today-empty/day/2024-03-27/access_reviews', 'the paused morning'], ['#today-empty/day/2024-03-11', 'Mon Mar 11']]) {
          const { ctx, page } = await open(3440, 1270, hash);
          const m = await wentOut(page);
          if (!m || !m.names) wrong.push(`3440 ${label}: its box names no table ${JSON.stringify(m)}`);
          await ctx.close();
        }
        say('today-empty     rulings-5 17: what went out is one line where everything went out; the held boxes still name theirs', wrong);
      }
      // 18
      {
        const wrong = [];
        const band = (page) => page.evaluate(() => { const b = document.querySelector('.lk-band'); return b ? { on: b.hasAttribute('data-on'), display: getComputedStyle(b).display } : null; });
        {
          const { ctx, page } = await open(3440, 1270, '#today-empty/day/2024-03-26');
          const b = await band(page);
          if (b && b.on && b.display !== 'none') wrong.push('3440, Tue Mar 26 open: the week band shows');
          await ctx.close();
        }
        {
          const { ctx, page } = await open(1920, 1080, '#today-empty');
          await page.click('.ov-grid:not(.ov-bgrid) [data-act=day][data-day="2024-03-26"]').catch(() => {});
          await page.waitForTimeout(900);
          const b = await band(page);
          if (b && b.on && b.display !== 'none') wrong.push('1920 beside the panel, Tue Mar 26: the week band shows');
          const lit = await pickedDays(page);
          if (lit !== '2024-03-26') wrong.push('days picked: ' + lit);
          await ctx.close();
        }
        say('today-empty     rulings-5 18: only the day picked is lit beside the whole month (no week band)', wrong);
      }
      // 19
      {
        const wrong = [];
        const marks = {};
        const KEYS = ['--lk-mark', '--lk-mark-warn', '--lk-mark-bad', '--lk-mark-ink'];
        for (const scheme of ['dark', 'light']) for (const pal of ['cobalt', 'verdigris', 'walnut', 'pewter']) {
          const { ctx, page } = await open(3440, 1270, '#today-empty/day/2024-03-27/access_reviews', scheme, '?palette=' + pal);
          const m = await page.evaluate((KEYS) => {
            const cv = document.createElement('canvas'); cv.width = cv.height = 1; const g = cv.getContext('2d', { willReadFrequently: true });
            const px = (c) => { g.clearRect(0, 0, 1, 1); g.fillStyle = '#000'; g.fillStyle = c; g.fillRect(0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3); };
            const lum = (c) => { const [r, gg, b] = c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * gg + 0.0722 * b; };
            const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
            const cs = getComputedStyle(document.documentElement), v = (k) => cs.getPropertyValue(k).trim();
            const grounds = [px(v('--raise-bg')), px(v('--lk-card'))];
            const out = {};
            for (const k of KEYS) out[k] = { rgb: px(v(k)).join(','), worst: Math.min(...grounds.map((gr) => ratio(px(v(k)), gr))) };
            const bar = document.querySelector('[data-part="evidence"] .evx-day:not([data-tone]) .evx-mbar');
            out.bar = bar ? px(getComputedStyle(bar).backgroundColor).join(',') : null;
            return out;
          }, KEYS);
          marks[pal + ' ' + scheme] = m;
          for (const k of KEYS) if (m[k].worst < 3) wrong.push(`${pal} ${scheme} ${k} ${m[k].worst.toFixed(2)} on the panel or the card`);
          if (m.bar && m.bar !== m['--lk-mark'].rgb) wrong.push(`${pal} ${scheme}: the file's month bar ${m.bar} is not --lk-mark ${m['--lk-mark'].rgb}`);
          await ctx.close();
        }
        for (const scheme of ['dark', 'light']) for (const pal of ['verdigris', 'walnut', 'pewter'])
          if (marks[pal + ' ' + scheme]['--lk-mark'].rgb === marks['cobalt ' + scheme]['--lk-mark'].rgb) wrong.push(`${pal} ${scheme}: --lk-mark is Cobalt's`);
        say('today-empty     rulings-5 19: each palette has its own solid marks, 3:1 on its panel and card, dark and light', wrong);
      }
      // 20
      {
        const wrong = [];
        const tab = (page) => page.evaluate(`(() => { ${shown} const b = document.querySelector('.ov-p-head [data-act="side-month"]'); return { shown: shown(b), expand: shown(document.querySelector('.ov-p-head [data-act="day-expand"]')) }; })()`);
        // (rulings-5 20 had the tab hidden beside the whole month, as a control that does nothing. It does something:
        // it turns the panel to its Month face, the month's score and the days that needed a look. Put back at the
        // merge, and held here: the tab shows, and a press shows that face.)
        for (const [w, hh] of [[1920, 1080], [1366, 768]]) {
          const { ctx, page } = await open(w, hh, '#today-empty');
          const t = await tab(page);
          if (!t.shown) wrong.push(`${w}x${hh}: no Month tab beside the month`);
          if (!t.expand) wrong.push(`${w}x${hh}: no expand arrow`);
          await page.click('.ov-p-head [data-act="side-month"]').catch(() => wrong.push(`${w}x${hh}: the Month tab cannot be pressed`));
          await page.waitForTimeout(400);
          const face = await page.evaluate(() => { const pn = document.querySelector('.ov-panel'); return !!(pn && pn.getAttribute('data-face') === 'month' && pn.querySelector('.ov-score')); });
          if (!face) wrong.push(`${w}x${hh}: a press on Month does not show the month's face`);
          await ctx.close();
        }
        {
          const { ctx, page } = await open(390, 844, '#today-empty');
          const t = await tab(page);
          if (!t.shown) wrong.push('390x844: no Month tab on a phone');
          await ctx.close();
        }
        say('today-empty     rulings-5 20, withdrawn: the panel keeps its Month tab, which shows the month\'s face', wrong);
      }
      // 21
      {
        const wrong = [];
        for (const [w, hh] of [[1920, 1080], [3440, 1270]]) {
          const { ctx, page } = await open(w, hh, '#today-empty');
          await page.evaluate(() => { const c = document.querySelector('.ov-grid:not(.ov-bgrid) [data-act=day][data-day="2024-03-01"]'); c.tabIndex = 0; c.focus(); });
          await page.keyboard.press('ArrowLeft');
          await page.waitForTimeout(900);
          const focusOf = () => page.evaluate(() => (document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.day : null) || null);
          const a = { picked: await pickedDays(page), focus: await focusOf(), feb: await page.evaluate(() => !!document.querySelector('.ov-grid:not(.ov-bgrid) [data-act=day][data-day="2024-02-01"]')) };
          if (a.picked !== '2024-02-29' || a.focus !== '2024-02-29' || !a.feb) wrong.push(`${w}: ← on Fri Mar 1 gave ${JSON.stringify(a)}`);
          await page.keyboard.press('ArrowRight');
          await page.waitForTimeout(900);
          const b = { picked: await pickedDays(page), focus: await focusOf() };
          if (b.picked !== '2024-03-01' || b.focus !== '2024-03-01') wrong.push(`${w}: → on Thu Feb 29 gave ${JSON.stringify(b)}`);
          await ctx.close();
        }
        say('today-empty     rulings-5 21: the arrows at a month\'s edge go to the day before or after and turn the month', wrong);
      }
      // 22 and 23
      {
        const wrong = [];
        {
          const { ctx, page } = await open(3440, 1270, '#today-empty/day/2024-03-26');
          const m = await page.evaluate(() => {
            const rows = [...document.querySelectorAll('.ov-xcol[data-col="story"] .cm-row')].filter((r) => r.getBoundingClientRect().height);
            const col = document.querySelector('.ov-xcol[data-col="story"]'); if (!col || rows.length < 3) return null;
            const cr = col.getBoundingClientRect();
            let low = cr.top; col.querySelectorAll('*').forEach((e) => { const r = e.getBoundingClientRect(); if (r.height && !e.children.length) low = Math.max(low, r.bottom); });
            return { pitch: (rows[rows.length - 1].getBoundingClientRect().top - rows[1].getBoundingClientRect().top) / (rows.length - 2), empty: (cr.bottom - low) / cr.height };
          });
          if (!m) wrong.push('3440 Tue Mar 26: no ranked list');
          else { if (m.pitch < 22) wrong.push('rows ' + m.pitch.toFixed(1) + ' px apart'); if (m.empty > 0.12) wrong.push('the story column ' + Math.round(m.empty * 100) + '% empty'); }
          await ctx.close();
        }
        say('today-empty     rulings-5 22: Tue Mar 26 at 3440x1270, the ranked list takes the story column', wrong);
        const w2 = [];
        {
          const { ctx, page } = await open(1920, 1080, '#today-empty');
          await page.click('.ov-grid:not(.ov-bgrid) [data-act=day][data-day="2024-03-26"]').catch(() => {});
          await page.waitForTimeout(900);
          const n = await page.evaluate(() => { const g = document.querySelector('.ov-panel .cm-closest'); return g ? g.querySelectorAll('text').length : -1; });
          if (n < 1 || n > 2) w2.push('the closest call\'s label is ' + n + ' lines');
          await ctx.close();
        }
        say('today-empty     rulings-5 23: beside the month at 1920x1080 the closest call\'s label is two lines at most', w2);
      }
      // 24
      {
        const wrong = [];
        for (const [w, hh] of [[1920, 1080], [1410, 990]]) {
          const { ctx, page } = await open(w, hh, '#today-empty');
          const m = await page.evaluate(() => { const b = document.querySelector('.sh-demo-next'); if (!b) return null; const t = b.querySelector('span'); return { text: t.textContent, cut: t.scrollWidth > t.clientWidth + 1 || /…$/.test(t.textContent) }; });
          if (!m) wrong.push(`${w}: no Next`);
          else if (m.cut || !/^Next: Thu Mar 28$/.test(m.text.trim())) wrong.push(`${w}: ${JSON.stringify(m)}`);
          await ctx.close();
        }
        say('today-empty     rulings-5 24: the sidebar\'s foot is whole ("Next: Thu Mar 28")', wrong);
      }
    } finally { await real.close(); }
  }

  // The open file's column (rulings-2 of the fifth look; js/parts/evidence.js), scrollbars taking room, dark.
  if (wanted('overview') && (!oneScenario || oneScenario === 'today-empty')) {
    const real = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
    const say = (label, wrong) => {
      if (!wrong.length) { tally.ok++; console.log('ok    ' + label); }
      else { tally.failed++; failures.push(label); console.log('FAIL  ' + label + '\n        ' + wrong.join('\n        ')); }
    };
    const FILE_DAYS = [['2024-03-27', 'access_reviews'], ['2024-03-19', 'findings'], ['2024-03-11', 'backup_jobs'], ['2024-03-26', 'pentest_schedule'], ['2024-03-17', 'cmdb_apps']];
    // what the column holds at rest: whether it scrolls, its runs of words outside the rows' table, each check's count
    const column = ([dd, f]) => {
      const ev = document.querySelector('[data-part="evidence"][data-file]');
      if (!ev) return null;
      const col = ev.closest('.ov-xcol') || ev;
      const cr = col.getBoundingClientRect();
      const shown = (e) => { const q = e.getBoundingClientRect(); return q.width > 0 && q.height > 0 && q.bottom > Math.max(0, cr.top) && q.top < Math.min(innerHeight, cr.bottom) && getComputedStyle(e).visibility !== 'hidden'; };
      const words = (t) => t.replace(/\s+/g, ' ').trim().split(' ').filter((w) => /[A-Za-z]{2,}/.test(w)).length;
      const runs = [...ev.querySelectorAll('p, li, td, th, dd, dt, h3, h4, button, a, span, div, b')]
        .filter((e) => !e.closest('[data-sec="rows"]') && shown(e) && !e.querySelector('p, li, td, th, dd, dt, h3, h4, button, a, div, svg') && e.textContent.trim())
        .map((e) => e.textContent.replace(/\s+/g, ' ').trim()).filter((t) => words(t) > 6);
      const tests = State.tests(f, dd).filter((t) => t.state !== 'off' && t.mode !== 'off');
      const counts = tests.map((t) => {
        const own = ev.querySelectorAll('[data-act="check"][data-check="' + t.id + '"]').length;
        const grouped = [...ev.querySelectorAll('button[data-checks]')].filter((b) => b.getAttribute('data-checks').split(' ').indexOf(t.id) >= 0).length;
        return [t.id, own + grouped];
      }).filter((x) => x[1] !== 1);
      return { file: ev.getAttribute('data-file'), scroll: col.scrollHeight - col.clientHeight, runs, counts };
    };
    // anything inside the column drawn in the warn colour
    const warnIn = () => {
      const ev = document.querySelector('[data-part="evidence"][data-file]');
      const probe = document.createElement('i'); probe.style.color = 'var(--warn)'; ev.appendChild(probe);
      const warn = getComputedStyle(probe).color; probe.remove();
      const rgb = warn.match(/\d+(\.\d+)?/g).slice(0, 3).join(',');
      const has = (v) => !!v && (v.match(/rgba?\([^)]*\)/g) || []).some((c) => c.match(/\d+(\.\d+)?/g).slice(0, 3).join(',') === rgb);
      return [...ev.querySelectorAll('*')].filter((e) => {
        if (!e.getClientRects().length) return false;
        const cs = getComputedStyle(e);
        return (has(cs.color) && e.textContent.trim()) || has(cs.backgroundColor) || (has(cs.borderTopColor) && parseFloat(cs.borderTopWidth) > 0) || has(cs.boxShadow) || has(cs.backgroundImage)
          || (e.closest('svg') && (has(cs.fill) || has(cs.stroke)));
      }).slice(0, 4).map((e) => e.tagName.toLowerCase() + '.' + [...e.classList].join('.'));
    };
    try {
      for (const [w, hh] of [[1920, 1080], [3440, 1270]]) {
        const ctx = await real.newContext({ viewport: { width: w, height: hh }, colorScheme: 'dark', locale: 'en-US', timezoneId: 'UTC' });
        const page = await ctx.newPage();
        const errors = [];
        page.on('pageerror', (e) => errors.push(String(e.message).split('\n')[0]));
        for (const [d, f] of FILE_DAYS) {
          const wrong = [];
          await page.goto('about:blank');
          await page.goto(base + file + '#today-empty/day/' + d + '/' + f, { waitUntil: 'load' });
          await page.waitForSelector('[data-part="evidence"][data-file]', { timeout: 5000 }).catch(() => {});
          await page.waitForTimeout(900);
          const m = await page.evaluate(column, [d, f]).catch((e) => ({ error: String(e.message).split('\n')[0] }));
          if (!m) wrong.push('no file column');
          else if (m.error) wrong.push('the column could not be read: ' + m.error);
          else {
            if (m.file !== f) wrong.push('the file open is ' + m.file);
            if (m.scroll > 0) wrong.push('the column scrolls by ' + m.scroll + ' px');
            m.runs.slice(0, 3).forEach((t) => wrong.push('a run of more than six words: “' + t.slice(0, 60) + '”'));
            m.counts.forEach(([id, n]) => wrong.push('the check ' + id + ' is on show ' + n + ' times'));
          }
          // at rest: nothing in the column changes in the next 0.6 s
          const rest = await page.evaluate(() => new Promise((done) => {
            const ev = document.querySelector('[data-part="evidence"][data-file]');
            if (!ev) return done(null);
            let n = 0; const mo = new MutationObserver((ms) => { n += ms.length; });
            mo.observe(ev, { subtree: true, attributes: true, childList: true, characterData: true });
            setTimeout(() => { mo.disconnect(); done(n); }, 600);
          }));
          if (rest) wrong.push('never at rest: ' + rest + ' changes');
          if (d === '2024-03-26') (await page.evaluate(warnIn)).forEach((x) => wrong.push('drawn in the warn colour on a calm day: ' + x));
          [...new Set(errors)].slice(0, 3).forEach((e) => wrong.unshift('page error: ' + e));
          errors.length = 0;
          say(`today-empty     ${w}x${hh}-dark the file's column on ${d.slice(5)} (${f}): no scroll, no sentence, every check once, at rest`, wrong);
        }
        if (w === 1920) {
          // a press opens a check; Escape closes it and leaves the day open
          const wrong = [];
          await page.goto(base + file + '#today-empty/day/2024-03-11/backup_jobs', { waitUntil: 'load' });
          await page.waitForSelector('[data-part="evidence"] [data-act="check"]', { timeout: 5000 }).catch(() => {});
          await page.waitForTimeout(700);
          const sel = '[data-part="evidence"] button[data-act="check"][data-check="pairs"]';
          await page.focus(sel).catch(() => wrong.push('no check to press'));
          await page.keyboard.press('Enter');
          await page.waitForTimeout(250);
          const on = await page.evaluate((q) => { const b = document.querySelector(q); const id = b && b.getAttribute('aria-controls'); return { exp: b && b.getAttribute('aria-expanded'), detail: !!(id && document.getElementById(id)) }; }, sel);
          if (on.exp !== 'true' || !on.detail) wrong.push('a press did not open the check: ' + JSON.stringify(on));
          await page.keyboard.press('Escape');
          await page.waitForTimeout(300);
          const off = await page.evaluate((q) => { const b = document.querySelector(q); return { exp: b && b.getAttribute('aria-expanded'), details: document.querySelectorAll('[data-part="evidence"] .evx-detail').length, open: !!document.querySelector('.ov[data-open]'), route: App.route().params.open || null, focus: document.activeElement === b }; }, sel);
          if (off.exp !== 'false' || off.details) wrong.push('Escape did not close the check: ' + JSON.stringify(off));
          if (!off.open || !off.route) wrong.push('Escape closed the day too: ' + JSON.stringify(off));
          if (!off.focus) wrong.push('the focus is not back on the check');
          say('today-empty     1920x1080-dark the file\'s column: a press opens a check, Escape closes it and leaves the day open', wrong);
          // an opened check is one picture and no contradiction (rulings-3 8); a day that spoke stands past the line in
          // the month, in its state's colour (9)
          const once = [];
          await page.click(sel).catch(() => once.push('no Pairs to press'));
          await page.waitForTimeout(250);
          const o = await page.evaluate(() => {
            const ev = document.querySelector('[data-part="evidence"][data-file]');
            const seen = (e) => !!e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
            const det = ev.querySelector('.evx-detail');
            const bar = ev.querySelector('[data-act="ev-day"][data-d="2024-03-11"]');
            const line = ev.querySelector('.evx-mline'), mb = bar && bar.querySelector('.evx-mbar');
            return { pictures: [...ev.querySelectorAll('.evx-bars')].filter(seen).length, said: det ? det.textContent : '',
              spoke: bar && bar.getAttribute('data-spoke'), past: !!(mb && line && mb.getBoundingClientRect().top < line.getBoundingClientRect().top) };
          });
          if (o.pictures !== 1) once.push('Pairs open draws its picture ' + o.pictures + ' times');
          if (/as usual/i.test(o.said)) once.push('the open Pairs says “as usual”');
          if (o.spoke !== 'true' || !o.past) once.push('Mon Mar 11 does not stand past the line in the month: ' + JSON.stringify(o));
          say('today-empty     1920x1080-dark the file\'s column: Pairs opened is one picture; Mon Mar 11 stands past the line in its month', once);
          // the whole page judged twice (rulings-4 1 to 6): a day that spoke runs to the scale's top with its break; the
          // finding's column first among the values, today and the usual each named; what spoke above the scale's head,
          // and opening a check never changes the pitch of the lanes; the row toward Why says what Why says; a test that
          // stood aside is drawn with its word
          const r4 = [];
          await page.click(sel).catch(() => {});
          await page.waitForTimeout(150);
          const m11 = await page.evaluate(() => {
            const ev = document.querySelector('[data-part="evidence"][data-file]');
            const bar = ev.querySelector('[data-act="ev-day"][data-d="2024-03-11"]');
            const col = ev.querySelector('.evx-col:not([hidden])');
            const head = ev.querySelector('.evx-scale'), spokes = ev.querySelector('.evx-spokes');
            const pitch = [...ev.querySelectorAll('.evx-lanes > .evx-lane')].map((b) => Math.round(b.getBoundingClientRect().height));
            return { top: !!(bar && bar.querySelector('.evx-mbar[data-far]') && bar.querySelector('.evx-mcut')), col: col && col.getAttribute('data-col'),
              tags: col ? [...col.querySelectorAll('.evx-tag')].map((t) => t.textContent).join(' ') : '', above: !!(head && spokes && spokes.getBoundingClientRect().bottom <= head.getBoundingClientRect().top + 1), pitch };
          });
          await page.click('[data-part="evidence"] button[data-act="check"][data-check="shares"]').catch(() => r4.push('no Shares to press'));
          await page.waitForTimeout(200);
          const pitch2 = await page.evaluate(() => [...document.querySelectorAll('[data-part="evidence"] .evx-lanes > .evx-lane')].map((b) => Math.round(b.getBoundingClientRect().height)));
          if (!m11.top) r4.push('Mon Mar 11 does not run to the top of its month with the break');
          if (m11.col !== 'last_state') r4.push('the first values are ' + m11.col + ', not Last job');
          if (m11.tags !== 'today usual') r4.push('the values are not named today and usual: ' + m11.tags);
          if (!m11.above) r4.push('what spoke does not stand above the scale\'s head');
          if (pitch2.join() !== m11.pitch.join()) r4.push('opening Shares changed the lanes\' pitch: ' + m11.pitch.join() + ' to ' + pitch2.join());
          await page.goto(base + file + '#today-empty/day/2024-02-20/findings', { waitUntil: 'load' });
          await page.waitForTimeout(900);
          const f20 = await page.evaluate(() => {
            const ev = document.querySelector('[data-part="evidence"][data-file]');
            const w = ev && ev.querySelector('.evx-whyrow');
            return { why: w ? w.querySelector('.evx-num').textContent.replace(/\s+/g, ' ').trim() : '', aside: !!(ev && ev.querySelector('.evx-lane[data-aside][data-check="forest"] .evx-aside')) };
          });
          if (!/65 pt/.test(f20.why) || !/Open/.test(f20.why) || !/\+1/.test(f20.why)) r4.push('Tue Feb 20\'s row toward Why says ' + f20.why);
          if (!f20.aside) r4.push('Tue Feb 20\'s whole-day test is not drawn as standing aside');
          say('today-empty     1920x1080-dark the file\'s column: a day that spoke to the top; the finding\'s values first; what spoke leads; the row toward Why; aside', r4);
        }
        {
          // An empty file (the paused morning): the rows are the ones readers still see, named by their day; the
          // usual's names stand in the key under the usual's bar, none over today's outline, whose "0 apps" stands
          // clear of it; the checks' section stands at its own height; no value of the rows is cut.
          const e = [];
          await page.goto(base + file + '#today-empty/day/2024-03-27/access_reviews', { waitUntil: 'load' });
          await page.waitForTimeout(900);
          const m = await page.evaluate(() => {
            const ev = document.querySelector('[data-part="evidence"][data-file]');
            if (!ev) return null;
            const box = (el) => (el ? el.getBoundingClientRect() : null);
            const rows = ev.querySelector('[data-sec="rows"]'), col = ev.querySelector('.evx-col[data-empty]');
            const zero = col && col.querySelector('.evx-zero'), zl = zero && zero.querySelector('span');
            const zb = box(zero), lb = box(zl);
            const checks = box(ev.querySelector('[data-sec="checks"]')), groups = box(ev.querySelector('.evx-groups'));
            const seenAt = rows ? rows.getAttribute('data-seen') : null;
            return { seen: seenAt, said: rows ? (rows.querySelector('.evx-seen') || { textContent: '' }).textContent : '',
              kept: State.file('access_reviews', '2024-03-27').readers.day,
              n: rows ? rows.querySelectorAll('tbody tr:not([hidden])').length : 0,
              cut: rows ? [...rows.querySelectorAll('tbody tr:not([hidden]) td:not([data-wide])')].filter((td) => td.scrollWidth > td.clientWidth + 1).length : -1,
              marked: rows ? rows.querySelectorAll('td[data-mark]').length : -1,
              over: col ? [...col.querySelectorAll('.evx-sname')].filter((x) => x.getBoundingClientRect().width > 0).length : -1,
              keys: col ? [...col.querySelectorAll('.evx-sk')].filter((x) => x.getBoundingClientRect().width > 0).length : 0,
              clear: !!(zb && lb && lb.bottom <= zb.top + 0.5), gap: checks && groups ? Math.round(checks.bottom - groups.bottom) : -1 };
          });
          if (!m) e.push('no file\'s column');
          else {
            if (!m.seen || m.seen !== m.kept) e.push('the rows are not the ones readers see (' + m.seen + ', readers see ' + m.kept + ')');
            if (!/readers see Tue Mar 26/.test(m.said)) e.push('the rows are not named by their day: "' + m.said + '"');
            if (m.n < 2) e.push('only ' + m.n + ' rows on show');
            if (m.cut) e.push(m.cut + ' cells of the rows are cut');
            if (m.marked) e.push(m.marked + ' cells are marked on rows of another day');
            if (m.over) e.push(m.over + ' of the usual\'s names stand over today\'s empty bar');
            if (m.keys < 2) e.push('the usual\'s names are not in the key (' + m.keys + ')');
            if (!m.clear) e.push('"0 apps" does not stand clear of the outline');
            if (m.gap > 4) e.push('the checks\' section stands ' + m.gap + ' px taller than what it holds');
          }
          say('today-empty     1920x1080-dark the file\'s column on an empty file: the rows readers see, the usual named under its bar, nothing cut', e);
        }
        await ctx.close();
      }
      {
        const ctx = await real.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'dark', locale: 'en-US', timezoneId: 'UTC', isMobile: true, hasTouch: true });
        const page = await ctx.newPage();
        const wrong = [];
        for (const [d, f] of FILE_DAYS) {
          await page.goto('about:blank');
          await page.goto(base + file + '#today-empty/day/' + d + '/' + f, { waitUntil: 'load' });
          await page.waitForTimeout(900);
          const x = await page.evaluate(() => { const ev = document.querySelector('[data-part="evidence"][data-file]'); if (ev) ev.scrollIntoView({ block: 'start' }); return { over: document.documentElement.scrollWidth - innerWidth, ev: !!ev }; });
          if (!x.ev) wrong.push(d.slice(5) + ': no file column');
          if (x.over > 0) wrong.push(d.slice(5) + ': the page scrolls sideways by ' + x.over + ' px');
        }
        say('today-empty     390x844-dark the file\'s column: nothing scrolls sideways on the five days', wrong);
        await ctx.close();
      }
      {
        // Mon Mar 11 does not scroll at 1410x990 (rulings-3 14); Thu Mar 7, a table's day, in the file's grammar (15)
        const ctx = await real.newContext({ viewport: { width: 1410, height: 990 }, colorScheme: 'dark', locale: 'en-US', timezoneId: 'UTC' });
        const page = await ctx.newPage();
        const wrong = [];
        await page.goto(base + file + '#today-empty/day/2024-03-11/backup_jobs', { waitUntil: 'load' });
        await page.waitForTimeout(900);
        const m = await page.evaluate(column, ['2024-03-11', 'backup_jobs']).catch(() => null);
        if (!m) wrong.push('no file column on Mon Mar 11');
        else if (m.scroll > 0) wrong.push('Mon Mar 11 scrolls by ' + m.scroll + ' px');
        await page.goto('about:blank');
        await page.goto(base + file + '#today-empty/day/2024-03-07', { waitUntil: 'load' });
        await page.waitForTimeout(900);
        const t = await page.evaluate(() => {
          const ev = document.querySelector('[data-part="evidence"][data-subject]');
          if (!ev) return null;
          return { why: ev.querySelectorAll('.evx-whyrow[data-act="check"]').length, secs: [...ev.querySelectorAll('[data-sec]')].map((s) => s.getAttribute('data-sec')).join(' '),
            bars: ev.querySelectorAll('[data-sec="history"] .evx-day').length, files: ev.querySelectorAll('[data-sec="from"] [data-act="link"][data-kind="file"]').length };
        });
        if (!t) wrong.push('Thu Mar 7: no column for the table');
        else {
          if (t.why !== 1) wrong.push('Thu Mar 7: the check Why draws is not one compact row (' + t.why + ')');
          if (!/checks/.test(t.secs) || !/from/.test(t.secs) || !/history/.test(t.secs)) wrong.push('Thu Mar 7: its parts are ' + t.secs);
          if (!t.bars || !t.files) wrong.push('Thu Mar 7: its month or its files are missing: ' + JSON.stringify(t));
        }
        say('today-empty     1410x990-dark the file\'s column: Mon Mar 11 does not scroll; Thu Mar 7 in the same grammar', wrong);
        await ctx.close();
      }
      {
        // the sixth set (rulings-5 1 to 10): every numeral of the month, the frame no wider than its day, "speaks" clear of
        // it, a quiet day 6 px under the line; the usual 6 px with its names where the values swapped; key entries with no
        // square but a bad value's; Pairs on the file's rows, 8 px at most; the rows' heads whole; "usual" on every row;
        // "+N columns"; "9 new"; no sliver of scroll at 1366x768
        const wrong = [];
        const look = async (w, hh, addr) => {
          const ctx = await real.newContext({ viewport: { width: w, height: hh }, colorScheme: 'dark', locale: 'en-US', timezoneId: 'UTC' });
          const page = await ctx.newPage();
          await page.goto(base + file + '#today-empty/day/' + addr, { waitUntil: 'load' });
          await page.waitForTimeout(1100);
          const m = await page.evaluate(() => {
            const ev = document.querySelector('[data-part="evidence"]');
            if (!ev) return null;
            const sc = ev.closest('.ov-xcol');
            const days = [...ev.querySelectorAll('[data-sec="history"] .evx-day')];
            const here = ev.querySelector('.evx-day[data-here]');
            const fr = here ? here.getBoundingClientRect() : null, pitch = days.length > 1 ? days[1].getBoundingClientRect().left - days[0].getBoundingClientRect().left : 0;
            const line = ev.querySelector('.evx-mline'), ly = line ? line.getBoundingClientRect().top : 0;
            const quietTop = days.filter((b) => !b.hasAttribute('data-spoke')).map((b) => b.querySelector('.evx-mbar')).filter(Boolean).map((x) => Math.round(x.getBoundingClientRect().top));
            const key = ev.querySelector('.evx-mkey'), kr = key ? key.getBoundingClientRect() : null;
            const pairs = ev.querySelector('.evx-spoke-pairs .evx-bfill');
            return {
              near: ev.querySelectorAll('[data-near]').length,
              hidden: days.filter((b) => getComputedStyle(b.querySelector('.evx-dom')).visibility === 'hidden').length,
              wide: fr && pitch ? Math.round(fr.width - pitch) : 0,
              crossed: fr && kr ? !(kr.bottom <= fr.top || kr.top >= fr.bottom || kr.right <= fr.left || kr.left >= fr.right) : false,
              closest: quietTop.length ? Math.min(...quietTop) - ly : 99,
              usualH: [...ev.querySelectorAll('.evx-usualbar')].map((x) => x.offsetHeight),
              tags: [...ev.querySelectorAll('.evx-tag-u')].map((x) => x.textContent),
              squares: [...ev.querySelectorAll('.evx-sk')].filter((x) => x.querySelector('i') && !x.querySelector('i[data-bad]')).length,
              unames: [...ev.querySelectorAll('.evx-uname')].filter((x) => getComputedStyle(x).display !== 'none').map((x) => x.textContent),
              more: (ev.querySelector('.evx-colmore') || {}).textContent || '',
              said: [...ev.querySelectorAll('.evx-spoke[data-check="values"] .evx-num')].map((x) => x.textContent.replace(/\s+/g, ' ').trim()),
              pairs: pairs ? { h: pairs.offsetHeight, f: pairs.getBoundingClientRect().width / pairs.parentElement.getBoundingClientRect().width } : null,
              cut: [...ev.querySelectorAll('[data-sec="rows"] th > span')].filter((x) => x.scrollWidth > x.clientWidth + 1).map((x) => x.textContent),
              scroll: sc ? sc.scrollHeight - sc.clientHeight : 0,
            };
          });
          await ctx.close();
          return m;
        };
        for (const [w, hh, addr] of [[3440, 1270, '2024-03-27/access_reviews'], [1920, 1080, '2024-03-26/pentest_schedule'], [3440, 1270, '2024-03-01']]) {
          const m = await look(w, hh, addr);
          if (!m) { wrong.push(addr + ': no column'); continue; }
          if (m.near || m.hidden) wrong.push(addr + ' ' + w + ': ' + m.hidden + ' numerals hidden');
          if (m.wide > 0) wrong.push(addr + ' ' + w + ': the frame is ' + m.wide + ' px wider than a day');
          if (m.crossed) wrong.push(addr + ' ' + w + ': the frame runs through "speaks"');
          if (m.closest < 6) wrong.push(addr + ' ' + w + ': a quiet day stands ' + m.closest + ' px from the line');
          if (m.usualH.some((x) => x !== 6)) wrong.push(addr + ' ' + w + ': the usual bars are ' + m.usualH.join(', ') + ' px');
          if (m.squares) wrong.push(addr + ' ' + w + ': ' + m.squares + ' key entries with a square');
          if (m.cut.length) wrong.push(addr + ' ' + w + ': heads cut: ' + m.cut.join(', '));
        }
        const f20 = await look(1920, 1080, '2024-02-20/findings');
        if (!f20 || !f20.unames.some((x) => /^Open/.test(x))) wrong.push('Tue Feb 20: the usual not named under its bar (' + (f20 ? f20.unames.join(', ') : '') + ')');
        if (!f20 || !f20.said.some((x) => /^9\s*new/.test(x))) wrong.push('Tue Feb 20: Values says ' + (f20 ? f20.said.join(', ') : '?'));
        if (!f20 || !/^\+\d+ columns?$/.test(f20.more)) wrong.push('Tue Feb 20: the columns not drawn read "' + (f20 ? f20.more : '') + '"');
        const f19 = await look(3440, 1270, '2024-03-19/findings');
        if (!f19 || f19.tags.some((x) => x !== 'usual')) wrong.push('Tue Mar 19: the second bars read ' + (f19 ? f19.tags.join(', ') : '?'));
        const b11 = await look(1920, 1080, '2024-03-11/backup_jobs');
        if (!b11 || !b11.pairs || b11.pairs.h > 8 || Math.abs(b11.pairs.f - 469 / 1486) > 0.03) wrong.push('Mon Mar 11: Pairs is ' + JSON.stringify(b11 && b11.pairs));
        for (const addr of ['2024-03-19/findings', '2024-03-27/findings', '2024-03-26/waf', '2024-02-07']) {
          const m = await look(1366, 768, addr);
          if (m && m.scroll > 0 && m.scroll < 24) wrong.push(addr + ' 1366: the column scrolls for ' + m.scroll + ' px');
        }
        const a27 = await look(1366, 768, '2024-03-27/access_reviews');
        if (a27 && a27.cut.length) wrong.push('Wed Mar 27 1366: heads cut: ' + a27.cut.join(', '));
        say('today-empty     the file\'s column, the sixth set: every numeral, the usual readable, keys, Pairs quiet, heads whole, words', wrong);
      }
    } finally { await real.close(); }
  }

  await browser.close(); server.close();
  const n = tally.ok + tally.failed + tally.skipped + tally.xfail;
  console.log(`\n${n} cases: ${tally.ok} ok, ${tally.failed} failed, ${tally.skipped} skipped (not built yet)` + (tally.xfail ? `, ${tally.xfail} expected to fail (xfail or XPASS above; never a failure)` : ''));
  if (failures.length) console.log('failed:\n  ' + failures.join('\n  '));
  process.exit(tally.failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
