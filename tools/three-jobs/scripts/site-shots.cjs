// site-shots.cjs: take the pictures the presenting page shows (site/shots/), from the prototype as it is now, and put
// the numbered callouts of the picture-led passes on them. One command takes them all again:
//
//   node scripts/site-shots.cjs [--only old|ov4]
//
// Two kinds of picture:
//   OLD   the pictures the earlier passes and the page's head show (home-…, change-…), in light and dark, as before:
//         each a walk of scripts/walk.cjs at twice the window's pixels.
//   OV4   the fourth pass on the overview (site/content.json, "overview-4"), told in pictures. Each is a walk; at its
//         picture an eval step measures, IN THE PAGE, the rectangles the callouts ring (named by selectors, never by
//         pixels: a selector list's first match that is drawn, or the union of all its matches; a fraction of it; the
//         band at its foot; the gap between two), then the window is shot and scripts/annotate.cjs cuts it and rings
//         and numbers each place. A callout whose selector finds nothing is left out, and so is its line of the key:
//         site/shots/overview-4.json says, for each picture, which callouts it carries in the order they are numbered,
//         and what they measured (the key may quote a measure: "{h}" is the height in the window's pixels).
//         The pictures of the page as it was are kept in site/before/ (they cannot be taken again) and get their
//         callouts here too, in their own pixels.
const path = require('node:path'), fs = require('node:fs'), { execFileSync } = require('node:child_process');
const { annotate, pngSize } = require('./annotate.cjs');
const here = path.join(__dirname, '..'), out = path.join(here, 'site/shots'), raw = path.join(here, 'out/site-raw');
const only = (() => { const i = process.argv.indexOf('--only'); return i < 0 ? null : process.argv[i + 1]; })();
fs.mkdirSync(out, { recursive: true }); fs.mkdirSync(raw, { recursive: true });

// ---------------------------------------------------------------------------------------------------- OLD ----
// [scenario, steps]: NAME in a step is given its scheme.
const WALKS = [
  ['today-empty', ['shot:home-NAME']],
  ['today-empty', ["eval:void App.go('pipeline', { date: '2024-03-27' })", 'wait:900', 'rect:change-pipeline-NAME=232,8,1200,884']],
  ['month-end', ['hover:[data-act=day][data-day="2024-03-21"]', 'wait:700', 'rect:change-calendar-NAME=248,116,656,646']],     // a day in mid-month, so its card stands inside the cut
  ['today-empty', ["eval:void App.run('ask')", 'wait:600', 'rect:change-explore-NAME=380,106,680,660']],
  ['month-end', ["eval:void App.go('status', {})", 'wait:900', 'rect:change-status-NAME=340,64,980,790']],
];
// The third pass's own pictures (look-…) are no longer taken: that pass is told from site/before/overview-3-…, the page
// as it left it.

// ---------------------------------------------------------------------------------------------------- OV4 ----
const day = (d) => "click:[data-act=day][data-day='" + d + "']";
const cell = (d, inner) => `.ov-grid [data-act=day][data-day='${d}']` + (inner ? ' ' + inner : '');
// Callouts, by what they point at. sel: a selector, or a list tried in order; all: the union of every match; frac:
// [x0, y0, x1, y1] of the element; band: 'bottom' (from the element's foot to the window's); between: [a, b, y-ref].
const M = {
  thumb: { sel: [cell('2024-03-18', '.ct-pic'), cell('2024-03-18', 'svg'), cell('2024-03-18')], pad: 0 },
  thumbToday: { sel: [cell('2024-03-27', '.ct-pic'), cell('2024-03-27', 'svg'), cell('2024-03-27')], pad: 0 },
  fall: { sel: ['[data-part=why] .wa-odd, [data-part=why] .wa-brk, [data-part=why] .wa-val'], all: true, pad: 6, fallback: { sel: '[data-part=why] svg', frac: [0.78, 0.45, 1, 1] } },
  checks: { sel: ['[data-part=why] .wa-strip', '[data-act^=why-check-]'], all: true, pad: 5 },
  product: { sel: ['[data-part=waits] .wd-cell-p', '[data-part=waits] .wd-prod', '[data-part=waits] [data-act=hold-outputs]'], pad: 4 },
  frac: { sel: ['[data-part=waits] .wd-pfrac'], pad: 3 },
  strip: { sel: ['[data-part=waits] .wd-strip'], pad: 4 },
  choice: { sel: ['[data-part=choice]'], pad: 5 },
  foot: { sel: ['.ov-stage', '.ov'], band: 'bottom', pad: 0 },
  rows: { sel: ['.ov-grid:not(.ov-bgrid) > [data-row="2"]'], all: true, bracket: true, pad: 2, side: 'r' },
  name: { sel: [cell('2024-03-19', '.ct-name'), cell('2024-03-19', '.ct-lab')], pad: 2 },
  late: { sel: [cell('2024-03-21', '.ct-late'), cell('2024-03-21', '.ct-foot')], pad: 3, side: 'r' },
  held: { sel: ['.ct-held', '[data-ct=held]', '.ct-reach', '.ct-hold', '.ct-count'].map((c) => cell('2024-03-21', c)), pad: 3, side: 'tr' },
  tick: { sel: [cell('2024-03-20', '.ct-foot'), cell('2024-03-20', '.ov-glyph')], pad: 4 },
  today: { sel: [cell('2024-03-27')], pad: 3 },
  band: { sel: ['[data-part=why] .wa-band'], all: true, pad: 3 },
  switch: { sel: ['[data-part=why] .wa-switch', '[data-act=why-view-time], [data-act=why-view-spread]'], all: true, pad: 4 },
  apartDay: { sel: ['[data-part=why] .wa-odd', '[data-part=why] .wa-t-bad'], all: true, pad: 6 },
  hundred: { sel: ['[data-part=why] .wa-sq'], all: true, pad: 5 },
  bars: { sel: ['[data-part=why] .wa-bar'], all: true, pad: 5 },
  likeDays: { sel: ['[data-part=why] .wa-cap'], pad: 4 },
  classifier: { sel: ['[data-act=why-check-classifier]'], pad: 3 },
  forest: { sel: ['[data-act=why-check-forest]'], pad: 3 },
  beyond: { sel: ['[data-part=why] .wa-odd, [data-part=why] .wa-val'], all: true, pad: 6 },
  setsApart: { sel: ['[data-part=why] .wa-lab, [data-part=why] .wa-bar-lead'], all: true, pad: 4, fallback: { sel: '[data-part=why] svg', frac: [0, 0.72, 1, 1] } },
  brackets: { sel: ['.lk-brackets'], pad: 4 },
  echo: { sel: ['.ov-p-head .lk-date', '.ov-p-head .lk-n'], pad: 4 },
  bandEnd: { sel: ['.lk-band'], frac: [0.84, 0, 1, 1], pad: 3 },
  gutter: { between: ['.ov-grid', '.ov-panel', '.lk-brackets'], pad: 0 },
  themes: { sel: ['[data-act^=palette-]'], all: true, pad: 3, side: 'r' },
  contrast: { sel: ['[data-act^=contrast-]'], all: true, pad: 3, side: 'r' },
};
const mk = (...ids) => ids.map((id) => Object.assign({ id }, M[id]));
const WHY = { sel: ['[data-part=why]'], pad: 14 };
const WAITS = { sel: ['[data-part=waits], [data-part=choice], [data-act=decide]'], all: true, pad: 14 };
const CELLS = { sel: ['.ov-grid:not(.ov-bgrid) > [data-row="2"], .ov-grid:not(.ov-bgrid) > [data-row="3"]'], all: true, pad: 8 };
const JOIN = { sel: ['.lk-brackets, .ov-p-head'], all: true, pad: 18 };
const MENU = { sel: ['.k-menu', '[role=menu]'], pad: 14 };
const OWNER = { scenario: 'today-empty', scheme: 'dark', w: 1410, h: 990, scale: 2 };
// A walk: one browser; frames in order, each with the steps that lead to it and the pictures cut from its one shot.
// show: how wide the picture is shown on the page (CSS pixels), so the callouts read the same size on every picture.
const OV4 = [
  Object.assign({}, OWNER, { frames: [
    { raw: 'paused', outs: [
      { name: 'ov4-page', show: 760, marks: mk('thumbToday', 'fall', 'checks', 'product', 'choice', 'foot') },
      { name: 'ov4-window', show: 760, marks: mk('rows', 'foot') },
      { name: 'ov4-join', show: 760, crop: JOIN, marks: mk('brackets', 'gutter', 'echo') },
      { name: 'ov4-cells', show: 760, crop: CELLS, marks: mk('thumb', 'name', 'late', 'held', 'tick') },
      { name: 'ov4-cells-plain', show: 520, crop: CELLS, marks: [] },
      { name: 'ov4-why', show: 520, crop: WHY, marks: mk('band', 'fall', 'switch', 'checks') },
      { name: 'ov4-why-plain', show: 420, crop: WHY, marks: [] },
      { name: 'ov4-waits', show: 520, crop: WAITS, marks: mk('product', 'frac', 'strip', 'choice') },
      { name: 'ov4-waits-plain', show: 420, crop: WAITS, marks: [] },
    ] },
    { lead: ['click:[data-act=why-view-spread]', 'wait:400'], raw: 'spread', outs: [
      { name: 'ov4-why-spread', show: 520, crop: WHY, marks: mk('apartDay', 'switch') },
    ] },
    { lead: ['click:[data-act=why-view-time]', 'wait:300', day('2024-03-19'), 'wait:600'], raw: 'mar19', outs: [
      { name: 'ov4-mar19', show: 520, crop: WHY, marks: mk('hundred', 'bars', 'likeDays', 'classifier') },
    ] },
    { lead: [day('2024-03-17'), 'wait:600'], raw: 'mar17', outs: [
      { name: 'ov4-mar17', show: 520, crop: WHY, marks: mk('beyond', 'setsApart', 'forest') },
    ] },
    { lead: [day('2024-03-27'), 'wait:500', 'click:[data-act=who-menu]', 'wait:500'], raw: 'menu', outs: [
      { name: 'ov4-menu', show: 360, crop: MENU, marks: mk('themes', 'contrast') },
    ] },
  ] }),
  { scenario: 'today-empty', scheme: 'dark', w: 1920, h: 1080, scale: 1, frames: [{ raw: 'w1920', outs: [{ name: 'ov4-w1920', show: 520, marks: mk('rows', 'foot') }] }] },
  { scenario: 'today-empty', scheme: 'dark', w: 1366, h: 768, scale: 1, frames: [{ raw: 'w1366', outs: [{ name: 'ov4-w1366', show: 520, marks: mk('rows', 'foot') }] }] },
  { scenario: 'today-empty', scheme: 'dark', w: 1440, h: 900, scale: 1, page: 'index.html?contrast=high', frames: [{ raw: 'high', outs: [{ name: 'ov4-theme-high-dark', show: 520, marks: [] }] }] },
];
for (const pal of ['cobalt', 'verdigris', 'walnut', 'pewter']) for (const scheme of ['dark', 'light']) {
  OV4.push({ scenario: 'today-empty', scheme, w: 1440, h: 900, scale: 1, page: pal === 'cobalt' ? 'index.html' : 'index.html?palette=' + pal,
    frames: [{ raw: 'theme-' + pal + '-' + scheme, outs: [{ name: `ov4-theme-${pal}-${scheme}`, show: 360, marks: [] }] }] });
}
// The page as it was, from site/before/ (its own pixels; a 1x picture of the owner's window, 2x cut-outs).
const B = (f) => path.join(here, 'site/before', f);
const BEFORE = [
  { src: B('overview-4-page-dark.png'), name: 'ov4b-page', show: 360, marks: [] },
  { src: B('overview-4-page-dark.png'), name: 'ov4b-window', show: 360, bare: true, marks: [{ id: 'empty', box: [272, 852, 1098, 132] }] },
  { src: B('overview-4-page-dark.png'), name: 'ov4b-join', show: 360, bare: true, crop: [430, 560, 540, 300], marks: [{ id: 'beak', x: 911, y: 762, r: 22 }] },
  { src: B('overview-4-page-dark.png'), name: 'ov4b-waits', show: 360, bare: true, crop: [930, 486, 432, 92], marks: [{ id: 'squares', box: [943, 516, 300, 30] }] },
  { src: B('overview-4-page-dark.png'), name: 'ov4b-why', show: 360, bare: true, crop: [930, 284, 432, 196], marks: [{ id: 'curve', box: [944, 368, 402, 58] }] },
  { src: B('overview-4-cells-dark.png'), name: 'ov4b-cells', show: 360, bare: true, marks: [{ id: 'ticks', box: [796, 410, 140, 50] }] },
  { src: B('overview-4-mar19-dark.png'), name: 'ov4b-mar19', show: 360, bare: true, crop: [0, 410, 926, 400], marks: [{ id: 'curve', box: [48, 540, 834, 145] }] },
  { src: B('overview-4-words-cell-dark.png'), name: 'ov4w-cell', show: 420, marks: [] },
  { src: B('overview-4-words-panel-dark.png'), name: 'ov4w-why', show: 420, crop: [0, 400, 926, 480], marks: [] },
  { src: B('overview-4-words-panel-dark.png'), name: 'ov4w-waits', show: 420, crop: [0, 900, 926, 260], marks: [] },
];

// In the page: each picture's cut and the places of its callouts, in the window's pixels.
function measure(specs) {
  const shown = (e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' ? r : null; };
  const union = (rs) => ({ left: Math.min(...rs.map((r) => r.left)), top: Math.min(...rs.map((r) => r.top)), right: Math.max(...rs.map((r) => r.right)), bottom: Math.max(...rs.map((r) => r.bottom)) });
  const find = (sel, all) => {
    for (const s of [].concat(sel || [])) {
      let rs = []; try { rs = [...document.querySelectorAll(s)].map(shown).filter(Boolean); } catch (e) { rs = []; }
      if (rs.length) return all ? union(rs) : union([rs[0]]);
    }
    return null;
  };
  const place = (m) => {
    let r;
    if (m.between) {
      const a = find(m.between[0]), b = find(m.between[1]), y = find(m.between[2]);
      if (!a || !b || !y || b.left - a.right < 8) return null;
      r = { left: a.right + 3, right: b.left - 3, top: y.top, bottom: y.bottom };
    } else {
      r = find(m.sel, m.all);
      if (!r && m.fallback) { r = find(m.fallback.sel); if (r) m = Object.assign({}, m, m.fallback); }
      if (!r) return null;
      if (m.frac) { const w = r.right - r.left, h = r.bottom - r.top; r = { left: r.left + w * m.frac[0], right: r.left + w * m.frac[2], top: r.top + h * m.frac[1], bottom: r.top + h * m.frac[3] }; }
      if (m.band === 'bottom') r = { left: r.left, right: r.right, top: r.bottom - 10, bottom: Math.max(r.bottom + 4, innerHeight - 6) };
    }
    const p = m.pad || 0;
    return [r.left - p, r.top - p, r.right - r.left + 2 * p, r.bottom - r.top + 2 * p].map((v) => Math.round(v * 10) / 10);
  };
  return { __measured: true, w: innerWidth, h: innerHeight, outs: specs.map((o) => ({
    crop: o.crop ? place(o.crop) : null,
    marks: o.marks.map((m) => { const b = place(m); return b && { id: m.id, box: b, bracket: !!m.bracket, side: m.side, h: Math.round(b[3] - 2 * (m.pad || 0)) }; }).filter(Boolean),
  })) };
}

async function ov4() {
  const manifest = {}, browser = await require('playwright').chromium.launch();
  const finish = async (o, file, scale, crop, marks) => {
    const { w, h } = pngSize(file);
    const c = crop ? [crop[0] * scale, crop[1] * scale, crop[2] * scale, crop[3] * scale] : [0, 0, w, h];
    const cw = Math.min(c[2], w - Math.max(0, c[0]));
    const ann = marks.map((m, i) => { const n = o.bare ? null : i + 1;
      return m.box ? { n, box: m.box.map((v) => v * scale), bracket: m.bracket, side: m.side } : { n, x: m.x * scale, y: m.y * scale, r: m.r * scale, side: m.side }; });
    const target = path.join(out, o.name + '.jpg');
    await annotate(file, target, { crop: c, marks: ann, scale: cw / o.show, width: Math.min(cw, Math.round(o.show * 2.4)), quality: 86 }, browser);
    const size = pngSize(file);
    manifest[o.name] = { marks: o.bare ? [] : marks.map((m) => m.id), measures: Object.fromEntries(marks.filter((m) => m.h).map((m) => [m.id, { h: m.h }])), src: path.relative(here, file), size: [size.w, size.h] };
    console.log(o.name.padEnd(22), marks.map((m) => m.id).join(' ') || '(no callouts)');
  };
  try {
    for (const wk of OV4) {
      const steps = [];
      wk.frames.forEach((f) => {
        steps.push(...(f.lead || []));
        steps.push('eval:(' + measure.toString() + ')(' + JSON.stringify(f.outs.map((o) => ({ crop: o.crop || null, marks: o.marks }))) + ')');
        steps.push('shot:' + f.raw);
      });
      const said = execFileSync('node', ['scripts/walk.cjs', '--page', wk.page || 'index.html', '--scenario', wk.scenario, '--scheme', wk.scheme, '--w', String(wk.w), '--h', String(wk.h),
        '--scale', String(wk.scale), '--lenient', '--out', raw].concat(steps), { cwd: here, encoding: 'utf8', maxBuffer: 64e6 });
      const measured = [];
      for (const line of said.split('\n')) {
        let m; try { m = JSON.parse(line); } catch (e) { continue; }
        if (m.result && m.result.__measured) measured.push(m.result);
        if (m.errors && m.errors.length) console.error('page errors:', m.errors.slice(0, 2).join(' | '));
      }
      if (measured.length !== wk.frames.length) { console.error('a walk was cut short:', wk.scenario, wk.w + 'x' + wk.h); process.exitCode = 1; }
      for (let i = 0; i < measured.length; i++) {
        const f = wk.frames[i], file = path.join(raw, f.raw + '.png');
        for (let j = 0; j < f.outs.length; j++) {
          const o = f.outs[j], got = measured[i].outs[j];
          if (o.crop && !got.crop) { console.error(o.name + ': its cut was not found, the whole window is shown'); }
          await finish(o, file, wk.scale, got.crop, got.marks);
          const lost = o.marks.map((m) => m.id).filter((id) => !got.marks.some((g) => g.id === id));
          if (lost.length) console.log('   not found, left out: ' + lost.join(', '));
        }
      }
    }
    for (const b of BEFORE) await finish(b, b.src, 1, b.crop, b.marks);
  } finally { await browser.close(); }
  fs.writeFileSync(path.join(out, 'overview-4.json'), JSON.stringify(manifest, null, 1));
}

(async () => {
  if (only !== 'ov4') for (const scheme of ['light', 'dark']) {
    for (const [scenario, steps] of WALKS) {
      const args = ['scripts/walk.cjs', '--scenario', scenario, '--scheme', scheme, '--scale', '2', '--out', out].concat(steps.map((s) => s.replace('NAME', scheme)));
      const said = execFileSync('node', args, { cwd: here, encoding: 'utf8' });
      const errors = /"errors":\[[^\]]+\]/.exec(said);
      if (errors) { console.error(scenario, scheme, errors[0]); process.exitCode = 1; }
    }
  }
  if (only !== 'old') await ov4();
  for (const f of fs.readdirSync(out).sort()) console.log(f, Math.round(fs.statSync(path.join(out, f)).size / 1024) + ' KB');
})().catch((e) => { console.error(e); process.exit(1); });
