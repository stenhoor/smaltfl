// served.cjs: the prototype as the site serves it. One line a note, one a failure, exit 1 if anything failed.
//
//   node scripts/served.cjs [APP_DIR] [WORK_DIR]        (app/ and out/served/ where none is named)
//
// The docs deploy (.github/workflows/docs.yml) copies app/ as it is to /three-jobs/ on the project's site, beside the
// working demos: https://stenhoor.github.io/smaltfl/three-jobs/. This does the same copy into WORK_DIR/smaltfl/three-jobs,
// serves WORK_DIR over HTTP as GitHub Pages would (a folder without its slash is redirected to it, anything missing is
// a 404, no listing), and walks it in a browser:
//   every scenario and every view; the settings a person changes, the themes, looks and tries by address; the kit's own
//   pages; a past day, the decision sheet, Ctrl K, Back and a reload; a phone; then every file of the folder.
// It fails on: a page error or a console error; a request that did not answer, or went outside the prototype's own
// folder (the fonts aside); a file of the folder that does not answer; a symbolic link; a title that does not say
// "prototype" or a page search engines may list; anything kept in the browser outside the prototype's own keys
// ("three-jobs:": on the site it shares an origin with the demos, whose keys start "smaltfl" and must stand untouched),
// or a database opened; the rail not saying what this is; and the line said once on a public address (a host name
// mapped to this server) not shown, shown on a local address, reaching past the window, not going on Got it, or
// coming back after it. Pictures of what it saw are left in WORK_DIR.
const { chromium } = require('playwright');
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const here = path.join(__dirname, '..');
const appDir = path.resolve(process.argv[2] || path.join(here, 'app')), root = path.resolve(process.argv[3] || path.join(here, 'out/served'));
const BASE = '/smaltfl/three-jobs/', PUBLIC = 'three-jobs.example', OWN = /^three-jobs:/, DEMOS = /^smaltfl/;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.md': 'text/markdown; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg' };
const FONTS = /fonts\.(googleapis|gstatic)/;

function files(dir, base = dir) { return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(dir, e.name), base) : [path.relative(base, path.join(dir, e.name))])); }

(async () => {
  const site = path.join(root, BASE);
  fs.rmSync(site, { recursive: true, force: true }); fs.mkdirSync(path.dirname(site), { recursive: true }); fs.cpSync(appDir, site, { recursive: true });
  const asked = [];
  const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x'), p = decodeURIComponent(u.pathname);
    let f = path.join(root, p);
    if (!f.startsWith(root)) { res.writeHead(403).end(); asked.push([403, p]); return; }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) {
      if (!p.endsWith('/')) { res.writeHead(301, { Location: p + '/' + u.search }).end(); asked.push([301, p]); return; }
      f = path.join(f, 'index.html');
    }
    if (!fs.existsSync(f)) { res.writeHead(404, { 'content-type': 'text/plain' }).end('404'); asked.push([404, p]); return; }
    res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); asked.push([200, p]);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const problems = [], notes = [];
  let at = 'start';
  const watch = (page) => {
    const local = (url) => url.replace(PUBLIC, '127.0.0.1');
    page.on('pageerror', (e) => problems.push(at + ': page error: ' + String(e).slice(0, 200)));
    page.on('console', (m) => { if (m.type() === 'error' && !FONTS.test(m.text()) && !/net::ERR_/.test(m.text())) problems.push(at + ': console error: ' + m.text().slice(0, 200)); });
    page.on('requestfailed', (r) => { (FONTS.test(r.url()) ? notes : problems).push(at + ': request failed: ' + r.url().slice(0, 120)); });
    page.on('response', (r) => { const url = local(r.url()); if (r.status() >= 400 && !FONTS.test(url)) problems.push(at + ': ' + r.status() + ' ' + url.replace(origin, '')); });
    page.on('request', (r) => {
      const url = local(r.url()), rel = url.replace(origin, '');
      if (url.startsWith(origin)) { if (!rel.startsWith(BASE) && rel !== BASE.slice(0, -1)) problems.push(at + ': asked outside its folder: ' + rel); }
      else if (!/^data:/.test(url) && !FONTS.test(url)) problems.push(at + ': asked another site: ' + url.slice(0, 120));
    });
  };
  const sideways = () => document.documentElement.scrollWidth > innerWidth + 1;
  const browser = await chromium.launch();
  try {
    // 1. the owner's window, dark: scenarios, views, settings, addresses
    const ctx = await browser.newContext({ viewport: { width: 1410, height: 990 }, colorScheme: 'dark' });
    // what the demos keep on the same origin must stand untouched
    await ctx.addInitScript(() => { try { if (!localStorage.getItem('smaltfl:split')) { localStorage.setItem('smaltfl:split', '0.42'); localStorage.setItem('smaltfl:scenes', 'open'); localStorage.setItem('smaltfl:plain', '1'); } } catch (e) { /* none */ } });
    const page = await ctx.newPage(); watch(page);
    const open = async (rel, sel) => { at = rel || '(the folder)'; await page.goto(origin + BASE + rel, { waitUntil: 'load' }); if (sel) await page.waitForSelector(sel, { timeout: 15000 }); await page.waitForTimeout(500); };
    const forget = () => page.evaluate(() => { for (const k of Object.keys(localStorage)) if (k.startsWith('three-jobs:')) localStorage.removeItem(k); });
    at = 'no slash'; const first = await page.goto(origin + BASE.slice(0, -1), { waitUntil: 'load' });
    if (!first.url().endsWith(BASE)) problems.push('the folder without its slash did not land on the folder: ' + first.url());
    await open('', '.ov-panel');
    const scenarios = await page.evaluate(() => State.scenarios().map((s) => s.id || s));
    const views = await page.evaluate(() => { const id = (x) => (typeof x === 'string' ? x : x && (x.id || x.name || x.view)); return [...new Set([].concat((window.Shell && Shell.views) || [], (window.App && App.views && App.views()) || []).map(id).filter(Boolean))]; });
    if (views.length < 6) problems.push('too few views found: ' + views.join(' '));
    notes.push(scenarios.length + ' scenarios (' + scenarios.join(' ') + ') x ' + views.length + ' views (' + views.join(' ') + ')');
    for (const s of scenarios) {
      await open('index.html#' + s, '#view, [data-view], .sh-view');
      for (const v of views) {
        at = s + ' / ' + v;
        const bad = await page.evaluate(async (v) => { try { await App.go(v, {}); } catch (e) { return 'threw: ' + e; } await new Promise((r) => setTimeout(r, 350));
          const host = document.querySelector('[data-error]'); return host ? 'data-error: ' + (host.getAttribute('data-error') || host.textContent.slice(0, 80)) : (document.documentElement.scrollWidth > innerWidth + 1 ? 'scrolls sideways' : ''); }, v);
        if (bad) problems.push(at + ': ' + bad);
      }
    }
    // the settings a person changes, then what the prototype keeps
    await open('index.html#today-empty', '.ov-panel'); at = 'settings';
    await page.click('[data-act=why-view-spread]'); await page.waitForTimeout(200); await page.click('[data-act=why-view-time]');
    for (const act of ['palette-walnut', 'contrast-high', 'accent-brand']) {
      if (!(await page.$('[data-act=' + act + ']'))) { await page.click('[data-act=who-menu]'); await page.waitForTimeout(300); }
      await page.click('[data-act=' + act + ']'); await page.waitForTimeout(300);
    }
    const kept = await page.evaluate(() => Object.fromEntries(Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)])));
    notes.push('kept: ' + Object.keys(kept).join(' '));
    for (const k of Object.keys(kept)) if (!OWN.test(k) && !DEMOS.test(k)) problems.push('a key outside the prototype’s own: ' + k);
    if (kept['smaltfl:split'] !== '0.42' || kept['smaltfl:scenes'] !== 'open' || kept['smaltfl:plain'] !== '1') problems.push('the demos’ own keys were touched: ' + JSON.stringify(kept));
    for (const k of ['three-jobs:palette', 'three-jobs:contrast', 'three-jobs:accent', 'three-jobs:why-view']) if (!(k in kept)) problems.push('expected to be kept: ' + k);
    const dbs = await page.evaluate(async () => (indexedDB.databases ? (await indexedDB.databases()).map((d) => d.name) : [])); if (dbs.length) problems.push('opened a database: ' + dbs.join(', '));
    await forget();
    // by address: themes, contrast, the accent, the stress picture, every look and every try
    const looks = fs.readdirSync(path.join(site, 'looks')), tries = fs.readdirSync(path.join(site, 'tries')).filter((t) => fs.statSync(path.join(site, 'tries', t)).isDirectory());
    for (const rel of ['index.html?palette=verdigris#today-empty', 'index.html?palette=pewter&accent=brand#month-end', 'index.html?contrast=high#today-shift', 'index.html?sources=2000&off=400#today-empty', 'index.html?look=none#today-empty']
      .concat(looks.map((l) => 'index.html?look=' + l + '#today-empty'))) await open(rel, '.ov-panel, .ov');
    for (const t of tries) {
      await open('index.html?try=' + t + '#today-empty', '.ov-panel, .ov'); at = 'try ' + t;
      // a try with a switch of its own keeps the choice: under the prototype's keys too
      for (const sel of ['[data-act=why-view-spread]', '[data-act=why-view][data-seg=spread]']) { const b = await page.$(sel); if (b) { await b.click().catch(() => {}); break; } }
      await page.waitForTimeout(150);
    }
    const keptTries = await page.evaluate(() => Object.keys(localStorage).sort());
    notes.push(looks.length + ' looks, ' + tries.length + ' tries; the tries kept: ' + keptTries.filter((k) => /^three-jobs:/.test(k)).join(' '));
    for (const k of keptTries) if (!OWN.test(k) && !DEMOS.test(k)) problems.push('a try kept a key outside the prototype’s own: ' + k);
    await forget();
    // what says what this is
    await open('index.html#today-empty', '.ov-panel'); at = 'what this is';
    if (await page.$('.sh-told')) problems.push('the line for a public address shows on a local one');
    const rail = await page.evaluate(() => { const e = document.querySelector('.sh-demo-h'), r = e && e.getBoundingClientRect(); return e ? { text: e.textContent, hidden: e.getAttribute('aria-hidden'), lines: Math.round(r.height / parseFloat(getComputedStyle(e).lineHeight)) } : null; });
    if (!rail || !/^Prototype\b/.test(rail.text) || rail.hidden || rail.lines > 1) problems.push('the rail does not say what this is, on one line, to everyone: ' + JSON.stringify(rail));
    for (const rel of ['index.html', 'gallery.html', 'charts.html', 'icons.html', 'coffee/index.html']) {
      await open(rel);
      const head = await page.evaluate(() => ({ title: document.title, robots: (document.querySelector('meta[name=robots]') || {}).content || '' }));
      if (!/prototype/.test(head.title)) problems.push(rel + ': the title does not say prototype: ' + head.title);
      if (head.robots !== 'noindex') problems.push(rel + ': search engines may list it');
    }
    // a walk a person makes: a past day, the decision sheet, Ctrl K, another view, Back, a reload
    await open('index.html#today-empty', '.ov-panel'); at = 'a walk';
    await page.click("[data-act=day][data-day='2024-03-19']"); await page.waitForTimeout(400);
    await page.click("[data-act=day][data-day='2024-03-27']"); await page.waitForTimeout(400);
    await page.click('[data-act=decide]'); await page.waitForTimeout(600); await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    await page.keyboard.press('Control+k'); await page.waitForTimeout(500); await page.keyboard.press('Escape');
    await page.evaluate(() => void App.go('pipeline', { date: '2024-03-27' })); await page.waitForTimeout(900);
    await page.goBack(); await page.waitForTimeout(600);
    if (!page.url().startsWith(origin + BASE)) problems.push('going back left the folder: ' + page.url());
    await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(800);
    if (!(await page.$('.ov, .ov-panel, .sh-view, #view'))) problems.push('a reload of ' + page.url() + ' drew nothing');
    await page.screenshot({ path: path.join(root, 'served-desk.png') });
    await ctx.close();
    // 2. a phone
    const ph = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, colorScheme: 'dark' });
    const pp = await ph.newPage(); at = 'a phone'; watch(pp);
    await pp.goto(origin + BASE + '#today-empty', { waitUntil: 'load' }); await pp.waitForSelector('.ov, .ov-panel'); await pp.waitForTimeout(700);
    if (await pp.evaluate(sideways)) problems.push('the phone scrolls sideways');
    await pp.screenshot({ path: path.join(root, 'served-phone.png') }); await ph.close();
    // 3. a public address (a host name mapped to this server): the line is said once, goes on Got it, and stays gone
    const pub = await chromium.launch({ args: ['--host-resolver-rules=MAP ' + PUBLIC + ' 127.0.0.1'] });
    try {
      for (const [name, vp] of [['desk', { width: 1410, height: 990 }], ['phone', { width: 390, height: 844 }]]) {
        const pc = await pub.newContext({ viewport: vp, colorScheme: 'dark', deviceScaleFactor: 2 }), q = await pc.newPage(); at = 'a public address, ' + name; watch(q);
        await q.goto(origin.replace('127.0.0.1', PUBLIC) + BASE + '#today-empty', { waitUntil: 'load' }); await q.waitForSelector('.ov, .ov-panel'); await q.waitForTimeout(700);
        const told = await q.$('.sh-told');
        if (!told) { problems.push(at + ': it does not say what it is'); await pc.close(); continue; }
        const said = (await told.innerText()).replace(/\s+/g, ' ');
        if (!/Design prototype/.test(said) || !/made-up data/.test(said)) problems.push(at + ': the line does not say it: ' + said);
        const box = await told.boundingBox(); if (box.x < 0 || box.x + box.width > vp.width + 0.5) problems.push(at + ': the line reaches past the window');
        if (await q.evaluate(sideways)) problems.push(at + ': scrolls sideways with the line');
        // over nothing of the bar: its title, its sub line and its actions stand clear of it (from 960 px)
        const over = await q.evaluate(() => { const t = document.querySelector('.sh-told').getBoundingClientRect(); return [...document.querySelectorAll('.sh-bar-title, .sh-bar-sub, .sh-bar-own')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.left < t.right && r.right > t.left && r.top < t.bottom && r.bottom > t.top; }).map((e) => e.className); });
        if (vp.width >= 960 && over.length) problems.push(at + ': the line stands over ' + over.join(', '));
        if ((await q.getAttribute('.sh-told a', 'href')) !== '../app/') problems.push(at + ': the line does not lead to the working demo');
        const type = await q.evaluate(() => [...new Set([...document.querySelectorAll('.sh-told, .sh-told *')].map((e) => getComputedStyle(e).fontSize + '/' + getComputedStyle(e).fontWeight))]);
        const odd = type.filter((v) => !/^(12|13|15|17|20|24|32)px\/(400|500|600)$/.test(v)); if (odd.length) problems.push(at + ': type outside the scale: ' + odd.join(' '));
        await q.screenshot({ path: path.join(root, 'public-' + name + '.png') });
        await q.click('[data-act=told-ok]'); await q.waitForTimeout(200);
        if (await q.$('.sh-told')) problems.push(at + ': Got it left the line standing');
        await q.reload({ waitUntil: 'load' }); await q.waitForSelector('.ov, .ov-panel'); await q.waitForTimeout(500);
        if (await q.$('.sh-told')) problems.push(at + ': the line came back after Got it');
        const k2 = await q.evaluate(() => Object.keys(localStorage).sort().join(' ')); if (k2 !== 'three-jobs:told') problems.push(at + ': kept ' + k2);
        notes.push(at + ': “' + said + '”');
        await pc.close();
      }
    } finally { await pub.close(); }
    // 4. every file of the folder answers
    const all = files(site); let missing = 0;
    for (const f of all) { const r = await fetch(origin + BASE + f.split(path.sep).map(encodeURIComponent).join('/')); if (r.status !== 200) { missing++; problems.push('does not answer: ' + f + ' ' + r.status); } await r.arrayBuffer(); }
    const links = all.filter((f) => fs.lstatSync(path.join(site, f)).isSymbolicLink()); if (links.length) problems.push('symbolic links in the folder: ' + links.join(', '));
    notes.push(all.length + ' files, ' + Math.round(all.reduce((n, f) => n + fs.statSync(path.join(site, f)).size, 0) / 1024) + ' KB; ' + missing + ' not answering; ' + asked.filter((a) => a[0] === 404).length + ' requests got a 404');
  } finally { await browser.close(); server.close(); }
  for (const n of [...new Set(notes)]) console.log('note  ' + n);
  for (const p of [...new Set(problems)]) console.log('FAIL  ' + p);
  console.log(problems.length ? 'FAILED: ' + new Set(problems).size : 'ok: served as the site serves it');
  process.exit(problems.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
