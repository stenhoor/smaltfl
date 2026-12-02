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
//         and numbers each place. A callout whose selector finds nothing FAILS the run (exit 1, each one named at the
//         end): the page changed under the picture, so its selector in M must be mended, never quietly dropped.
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
const W = (c) => '[data-part=why] ' + c, A = (c) => '[data-part=waits] ' + c;
// Callouts, by what they point at, named by the classes app/js/parts/*.js and views/home.js draw (never by pixels).
// sel: a selector, or a list tried in order; all: the union of every match; frac: [x0, y0, x1, y1] of the element;
// band: 'bottom' (from the element's foot to the window's); between: [a, b, y-ref]; bracket: a bracket, not a ring.
// A callout that finds nothing FAILS the run (the page changed under it): see `lost` in ov4().
const M = {
  // the day cells (parts/cell.js)
  cell11: { sel: [cell('2024-03-11')], pad: 1 },                                       // a decided day, its foot 47 h
  found: { sel: [cell('2024-03-17', '.ct-pic')], pad: 2, side: 'l' },
  hundred19: { sel: [cell('2024-03-19', '.ct-pic')], pad: 2, side: 'r' },              // the told-apart test: the hundred marks, small
  corner: { sel: [cell('2024-03-11', '.ov-glyph')], pad: 3, side: 'r' },              // decided: the ticked box, whatever was decided
  late: { sel: [[cell('2024-03-11', '.ct-hrs'), cell('2024-03-11', '.ct-late')].join(', ')], all: true, pad: 3, side: 'bl' },
  hollow: { sel: [[cell('2024-03-23', '.ct-hrs'), cell('2024-03-23', '.ct-late')].join(', ')], all: true, pad: 3, side: 'bl' },   // filled: the late bar an outline
  held: { sel: [cell('2024-03-23', '.ct-held')], pad: 3, side: 'r' },
  tick: { sel: [cell('2024-03-20', '.ct-tick')], pad: 5 },
  week1: { sel: ['.ov-grid > [data-row="0"]'], all: true, bracket: true, pad: 2, side: 'r' },
  busy: { sel: ['.ov-grid > [data-row="2"]'], all: true, bracket: true, pad: 2, side: 'r' },
  key: { sel: ['.ov-cells-foot', '.ct-key'], pad: 4, side: 'l', out: 1.05 },                 // the disc clear of the key's own first numeral
  keyDay: { sel: ['.ct-key-day'], all: true, pad: 3, side: 't' },                        // the key's specimen: the month's own held day
  keyAll: { sel: ['[data-act=cells-key]'], pad: 3, side: 'b' },                          // All marks, at the key's end
  amHow: { sel: ['.ct-am-pop .ct-am-list:has(.ct-how)', '.ct-am-pop .ct-how'], all: true, pad: 3, side: 'tr' },                // the whole key: how a day was decided
  amPics: { sel: ['.ct-am-pop .ct-am-pics'], pad: 3, side: 'tr' },                        // the whole key: the kinds of thumbnail
  topname: { sel: [cell('2024-03-21', '.ct-topname'), '.ov-grid .ct-topname'], pad: 3, side: 't' },             // a short week: the name on the numeral's row
  more: { sel: ['.ov-grid > [data-row="2"] .ct-more'], pad: 3, side: 'r' },
  // the Timeline view (views/home.js): a file's days by shape
  tlShapes: { sel: ['.ov-tl-marks[aria-label^="TLS:"]'], pad: 3, side: 'l' },
  // Why (parts/why.js)
  band: { sel: [W('.wa-band')], all: true, frac: [0, 0, 0.9, 1], pad: 3, grow: [19, 0, 0, 0] },   // the band with its label above it ("usual 1,433–1,441")
  fall: { sel: [W('.wa-fall') + ', ' + W('.wa-brk') + ', ' + W('.wa-val')], all: true, pad: 3 },
  switch: { sel: [W('.wa-switch')], pad: 3 },
  checks: { sel: [W('.wa-strip')], pad: 3, side: 'l', out: 1.05 },
  holdNames: { sel: [W('.wa-mk-n')], all: true, pad: 3, side: 'l' },                                // the names under the marks that spoke
  compactNames: { sel: [W('.wa-mk-nc'), W('.wa-mk-n')], all: true, pad: 3, side: 'l' },            // ... kept in the compact strip
  apartDay: { sel: [W('.wa-odd')], all: true, pad: 6 },
  hundred: { sel: [W('.wa-sq')], all: true, pad: 5, side: 'tr' },                         // the hundred marks; the number beside them stays readable
  track: { sel: [W('rect.wa-scale[height="9"]')], all: true, pad: 4, grow: [16, 0, 0, 0], side: 'bl' },   // share of difference: one fixed 0-100% track, each with its name above it
  trackPair: { sel: [W('rect.wa-scale[height="9"]')], all: true, pad: 4, side: 'b' },         // ... the same track where the names stand at its left (pairs)
  far: { sel: [W('.wa-far')], all: true, thin: true, pad: 9, side: 'r' },                          // a day far off, beyond a drawn break, with its number
  ring: { sel: [W('.wa-odd')], all: true, pad: 4, side: 'l' },                          // the one ring: this day (its number stands at its right)
  dir: { sel: [W('.wa-dir')], all: true, pad: 4, side: 'r' },                           // a pair seen less (or more) often than usual
  classifier: { sel: ['[data-act=why-check-classifier]'], pad: 1, grow: [0, 0, -3, 0], side: 't' },   // the test that spoke: its mark (the ring ends above its name)
  rank: { sel: [W('.wa-val') + ', ' + W('.wa-bar-quiet') + ', ' + W('.wa-axis')], all: true, pad: 4 },
  forest: { sel: ['[data-act=why-check-forest]'], pad: 1, grow: [0, 0, -3, 0], side: 'tr' },
  // What waits and the choice (parts/waits.js)
  reach: { sel: [A('.wd-box')], all: true, pad: 3, side: 'tl' },                        // every section drawn: the tiles add to 40
  sum: { sel: [A('.wd-sum')], pad: 3, side: 'l', out: 1.05 },                                      // the tiles' key with its totals: 11 wait, 29 went out
  looks: { sel: [W('.wa-look')], all: true, pad: 5, side: 't' },                          // the file's own earlier days that needed a look, under the time axis
  nhead: { sel: [A('.wd-nhead')], pad: 1, side: 'r' },                                  // whose rows: "Tue 26 · rows"
  dg: { sel: [A('.wd-dg')], nth: 2, pad: 2, side: 'r', dot: true },                    // a table the dashboard reads: its screen glyph (the number alone: the rows are too close for a ring)
  dash: { sel: [A('.wd-dash')], pad: 4, grow: [-3, 0, 0, 0], side: 'b' },                                   // what the dashboard shows meanwhile
  went: { sel: [A('.wd-went')], frac: [0, -0.02, 0.7, 0.88], pad: 0, side: 'l' },                                    // the tables that went out, on their own line
  safe: { sel: [A('.wd-safe')], pad: 3, side: 'r' },                                    // the count at the reach's end
  product: { sel: [A('.wd-phead')], pad: 3 },
  named: { sel: [A('.wd-named')], pad: 1, grow: [0, 0, -3, 0], side: 'r' },             // the held tables by name, under the day readers have (the ring ends above the line of what went out)
  prod: { sel: [A('.wd-prod')], pad: 2, side: 'r' },                                    // ... on the whole page's picture, where a ring is coarse: the product with them
  choice: { sel: ['[data-part=choice]'], pad: 4 },
  lane: { sel: ['[data-part=choice] .wd-lane'], all: true, pad: 4 },
  decide: { sel: ['[data-act=decide]'], pad: 3, side: 'l' },
  // the panel's head and its day (views/home.js)
  pill: { sel: ['.ov-p-head .ov-p-back'], pad: 3, side: 'b' },                          // back to the day that waits: a pill, not a bar
  headline: { sel: ['.ov-headline'], pad: 3, side: 'r' },
  sofar: { sel: ['.ov-sofar'], pad: 3, side: 'tl' },
  // the join (views/home.js and the look)
  brackets: { sel: ['.lk-brackets'], pad: 4 },
  echo: { sel: ['.ov-p-head .lk-date', '.ov-p-head .lk-n'], pad: 4 },
  gutter: { between: ['.ov-grid', '.ov-panel', '.lk-brackets'], pad: 0 },
  // the window
  foot: { sel: ['.ov-stage', '.ov'], band: 'bottom', pad: 0 },
  // the menu (shell.js)
  themes: { sel: ['[data-act^=palette-]'], all: true, pad: 3, side: 'r' },
  contrast: { sel: ['[data-act^=contrast-]'], all: true, pad: 3, side: 'r' },
  accent: { sel: ['[data-act^=accent-]'], all: true, pad: 3, side: 'r' },
};
const mk = (...ids) => ids.map((id) => Object.assign({ id }, M[id]));
const WHY = { sel: ['[data-part=why]'], pad: 14 };
const WAITS = { sel: ['[data-part=waits], [data-part=choice], [data-act=decide]'], all: true, pad: 14 };
const PANEL = { sel: ['.ov-panel'], pad: 0 };
const rows = (...n) => ({ sel: [n.map((r) => `.ov-grid:not(.ov-bgrid) > [data-row="${r}"]`).join(', ')], all: true, pad: 24 });
const CELLS = rows(0, 1, 2, 3), WEEKS34 = rows(2, 3);
const CAL = { sel: ['.ov-cal'], pad: 10 };
const JOIN = { sel: ['.lk-brackets, .ov-p-head'], all: true, pad: 18 };
// the menu's three settings alone (its group labels fall in the pad), not the whole menu
// (grow: [top, right, bottom, left] adds room past the pad: here the "Colour theme" heading above the first swatch)
const MENU = { sel: ['.k-menu [data-act^=palette-], .k-menu [data-act^=contrast-], .k-menu [data-act^=accent-]', '.k-menu'], all: true, pad: 10, grow: [30, 0, 0, 0] };
const KEY = { sel: ['.ov-cells-foot', '.ct-key'], pad: 12, grow: [0, 0, 16, 0] };
const ALLMARKS = { sel: ['.ct-am-pop'], pad: 8 };
// the Timeline view: its head rows and the files to Backups, with the files' names (grown to the left of the marks)
const TL = { sel: ['.ov-tl-marks'], all: true, frac: [0, 0, 1, 0.5], pad: 10, grow: [96, 0, 0, 170] };
const OWNER = { scenario: 'today-empty', scheme: 'dark', w: 1410, h: 990, scale: 2 };
// A walk: one browser; frames in order, each with the steps that lead to it and the pictures cut from its one shot.
// show: how wide the picture is shown on the page (CSS pixels), so the callouts read the same size on every picture.
const OV4 = [
  Object.assign({}, OWNER, { frames: [
    { raw: 'paused', outs: [
      { name: 'ov4-page', show: 760, marks: mk('cell11', 'fall', 'checks', 'prod', 'choice', 'key') },
      { name: 'ov4-window', show: 760, marks: mk('week1', 'busy', 'foot') },
      { name: 'ov4-join', show: 760, crop: JOIN, marks: mk('brackets', 'gutter', 'echo') },
      { name: 'ov4-cells', show: 760, crop: CELLS, marks: mk('hundred19', 'corner', 'late', 'hollow', 'tick') },
      { name: 'ov4-weeks34', show: 420, crop: WEEKS34, marks: [] },
      { name: 'ov4-key', show: 520, crop: KEY, marks: mk('keyAll') },
      { name: 'ov4-why', show: 520, crop: WHY, marks: mk('band', 'fall', 'looks', 'switch', 'holdNames') },
      { name: 'ov4-why-plain', show: 420, crop: WHY, marks: [] },
      { name: 'ov4-waits', show: 520, crop: WAITS, marks: mk('reach', 'sum', 'named', 'dg', 'dash', 'choice') },
      { name: 'ov4-waits-plain', show: 420, crop: WAITS, marks: [] },
      { name: 'ov4-cal-standard', show: 420, crop: CAL, marks: [] },
    ] },
    { lead: ['click:[data-act=cells-key]', 'wait:500'], raw: 'allmarks', outs: [
      { name: 'ov4-allmarks', show: 300, crop: ALLMARKS, marks: mk('amHow', 'amPics') },
    ] },
    { lead: ['press:Escape', 'wait:300', 'click:[data-act=why-view-spread]', 'wait:400'], raw: 'spread', outs: [
      { name: 'ov4-why-spread', show: 520, crop: WHY, marks: mk('apartDay', 'switch') },
    ] },
    { lead: ['click:[data-act=why-view-time]', 'wait:300', day('2024-03-19'), 'wait:600'], raw: 'mar19', outs: [
      { name: 'ov4-mar19', show: 520, crop: WHY, marks: mk('hundred', 'track', 'far', 'ring', 'classifier') },
    ] },
    { lead: [day('2024-03-17'), 'wait:600'], raw: 'mar17', outs: [
      { name: 'ov4-mar17', show: 520, crop: WHY, marks: mk('rank', 'trackPair', 'dir', 'forest') },
    ] },
    { lead: [day('2024-03-11'), 'wait:600'], raw: 'mar11', outs: [
      { name: 'ov4-past-plain', show: 420, crop: PANEL, marks: [] },
    ] },
    { lead: [day('2024-03-07'), 'wait:600'], raw: 'mar07', outs: [
      { name: 'ov4-past', show: 420, crop: PANEL, marks: mk('pill', 'headline') },
    ] },
    { lead: [day('2024-03-27'), 'wait:500', 'click:[data-act=mode-timeline]', 'wait:700'], raw: 'timeline', outs: [
      { name: 'ov4-timeline', show: 420, crop: TL, marks: mk('tlShapes') },
    ] },
  ] }),
  { scenario: 'today-rule', scheme: 'dark', w: 1410, h: 990, scale: 2, frames: [{ raw: 'quiet', outs: [{ name: 'ov4-quiet-plain', show: 420, crop: PANEL, marks: [] }] }] },
  // the short window: the compact strip keeps its heads and the names of what spoke
  { scenario: 'today-empty', scheme: 'dark', w: 1366, h: 768, scale: 2, frames: [{ raw: 'compact', outs: [
    { name: 'ov4-why-compact', show: 420, crop: WHY, marks: mk('compactNames') },
  ] }] },
  // one column: the phone's order, Decide in the first view, no sticky foot
  { scenario: 'today-empty', scheme: 'dark', w: 1024, h: 768, scale: 1, frames: [{ raw: 'w1024', outs: [{ name: 'ov4-w1024', show: 420, marks: mk('decide') }] }] },
  { scenario: 'today-shift', scheme: 'dark', w: 1410, h: 990, scale: 2, frames: [{ raw: 'shift', outs: [{ name: 'ov4-shift', show: 420, crop: WAITS, marks: mk('lane') }] }] },
  // the stress picture: 2,000 sources, 400 of them off on a day that had something off (State.cell, ?sources&off)
  Object.assign({}, OWNER, { page: 'index.html?sources=2000&off=400', frames: [{ raw: 'stress', outs: [{ name: 'ov4-stress', show: 420, crop: WEEKS34, marks: [] }] }] }),
  // the menu on a theme of its own, where every row shows (on Cobalt the Accent row is absent)
  Object.assign({}, OWNER, { page: 'index.html?palette=verdigris', frames: [{ lead: ['click:[data-act=who-menu]', 'wait:500'], raw: 'menu', outs: [
    { name: 'ov4-menu', show: 260, crop: MENU, marks: mk('themes', 'contrast', 'accent') },
  ] }] }),
  Object.assign({}, OWNER, { page: 'index.html?contrast=high', frames: [{ raw: 'high', outs: [{ name: 'ov4-cal-high', show: 420, crop: CAL, marks: [] }] }] }),
  // the short and the wide window: re-shot as they are (the compact forms show here once the page sets them)
  { scenario: 'today-empty', scheme: 'dark', w: 1920, h: 1080, scale: 1, frames: [{ raw: 'w1920', outs: [{ name: 'ov4-w1920', show: 520, marks: [] }] }] },
  { scenario: 'today-empty', scheme: 'dark', w: 1366, h: 768, scale: 1, frames: [{ raw: 'w1366', outs: [{ name: 'ov4-w1366', show: 520, marks: [] }] }] },
  { scenario: 'today-empty', scheme: 'dark', w: 1440, h: 900, scale: 1, page: 'index.html?palette=verdigris&accent=brand', frames: [{ raw: 'theme-verdigris-brand', outs: [{ name: 'ov4-theme-verdigris-brand', show: 360, marks: [] }] }] },
];
for (const pal of ['cobalt', 'verdigris', 'walnut', 'pewter']) for (const scheme of ['dark', 'light']) {
  OV4.push({ scenario: 'today-empty', scheme, w: 1440, h: 900, scale: 1, page: pal === 'cobalt' ? 'index.html' : 'index.html?palette=' + pal,
    frames: [{ raw: 'theme-' + pal + '-' + scheme, outs: [{ name: `ov4-theme-${pal}-${scheme}`, show: 360, marks: [] }] }] });
}
// The page as it was, from site/before/ (its own pixels; a 1x picture of the owner's window, 2x cut-outs). The judges'
// round's pictures (overview-4-past-panel, -quiet-panel: the panel cut from their 1440x900 set) are befores too.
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
  { src: B('overview-4-past-panel-dark.png'), name: 'ov4w-past', show: 420, marks: [] },
  { src: B('overview-4-quiet-panel-dark.png'), name: 'ov4w-quiet', show: 420, marks: [] },
];

// In the page: each picture's cut and the places of its callouts, in the window's pixels.
function measure(specs) {
  // thin: a rule (an SVG line) is drawn though one of its sides is 0
  let thin = false, nth = 0;     // nth: which match, where not all (the second screen glyph, not the first)
  const shown = (e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return (thin ? r.width + r.height > 2 : r.width > 0 && r.height > 0) && cs.visibility !== 'hidden' && cs.display !== 'none' ? r : null; };
  const union = (rs) => ({ left: Math.min(...rs.map((r) => r.left)), top: Math.min(...rs.map((r) => r.top)), right: Math.max(...rs.map((r) => r.right)), bottom: Math.max(...rs.map((r) => r.bottom)) });
  const find = (sel, all) => {
    for (const s of [].concat(sel || [])) {
      let rs = []; try { rs = [...document.querySelectorAll(s)].map(shown).filter(Boolean); } catch (e) { rs = []; }
      if (rs.length) return all ? union(rs) : union([rs[Math.min(nth, rs.length - 1)]]);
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
      thin = !!m.thin; nth = m.nth || 0; r = find(m.sel, m.all); thin = false; nth = 0;
      if (!r && m.fallback) { r = find(m.fallback.sel); if (r) m = Object.assign({}, m, m.fallback); }
      if (!r) return null;
      if (m.frac) { const w = r.right - r.left, h = r.bottom - r.top; r = { left: r.left + w * m.frac[0], right: r.left + w * m.frac[2], top: r.top + h * m.frac[1], bottom: r.top + h * m.frac[3] }; }
      if (m.band === 'bottom') r = { left: r.left, right: r.right, top: r.bottom - 10, bottom: Math.max(r.bottom + 4, innerHeight - 6) };
    }
    const p = m.pad || 0, g = m.grow || [0, 0, 0, 0];
    r = { left: Math.max(0, r.left - g[3]), top: Math.max(0, r.top - g[0]), right: Math.min(innerWidth, r.right + g[1]), bottom: Math.min(innerHeight, r.bottom + g[2]) };
    return [r.left - p, r.top - p, r.right - r.left + 2 * p, r.bottom - r.top + 2 * p].map((v) => Math.round(v * 10) / 10);
  };
  return { __measured: true, w: innerWidth, h: innerHeight, outs: specs.map((o) => ({
    crop: o.crop ? place(o.crop) : null,
    marks: o.marks.map((m) => { const b = place(m); return b && { id: m.id, box: b, bracket: !!m.bracket, side: m.side, out: m.out, dot: !!m.dot, h: Math.round(b[3] - 2 * (m.pad || 0)) }; }).filter(Boolean),
  })) };
}

async function ov4() {
  const lost = [];
  const manifest = {}, browser = await require('playwright').chromium.launch();
  const finish = async (o, file, scale, crop, marks) => {
    const { w, h } = pngSize(file);
    const c = crop ? [crop[0] * scale, crop[1] * scale, crop[2] * scale, crop[3] * scale] : [0, 0, w, h];
    const cw = Math.min(c[2], w - Math.max(0, c[0]));
    const ann = marks.map((m, i) => { const n = o.bare ? null : i + 1;
      // a measured place carries its own pad (in M, in the window's pixels): the ring then sits 1 px out from it, so that
      // it rings its thing and not the words beside it; a place given by hand (a before) keeps annotate's own pad
      return m.box ? { n, box: m.box.map((v) => v * scale), bracket: m.bracket, side: m.side, out: m.out, dot: m.dot, pad: o.src ? undefined : 1 } : { n, x: m.x * scale, y: m.y * scale, r: m.r * scale, side: m.side }; });
    // a callout that falls outside the picture's cut is as lost as one not found
    const outside = ann.filter((m) => { const b = m.box || [m.x - m.r, m.y - m.r, 2 * m.r, 2 * m.r];
      return b[0] + b[2] <= c[0] || b[1] + b[3] <= c[1] || b[0] >= c[0] + c[2] || b[1] >= c[1] + c[3]; });
    if (outside.length) lost.push(o.name + ': outside its cut: ' + outside.map((m) => marks[ann.indexOf(m)].id).join(', '));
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
          const gone = o.marks.map((m) => m.id).filter((id) => !got.marks.some((g) => g.id === id));
          if (gone.length) { lost.push(o.name + ': ' + gone.join(', ')); console.error('   NOT FOUND: ' + gone.join(', ')); }
          if (o.crop && !got.crop) lost.push(o.name + ': its cut');
        }
      }
    }
    for (const b of BEFORE) await finish(b, b.src, 1, b.crop, b.marks);
  } finally { await browser.close(); }
  fs.writeFileSync(path.join(out, 'overview-4.json'), JSON.stringify(manifest, null, 1));
  // A callout that found nothing is a page that changed under the picture: the run fails, loudly, naming each.
  if (lost.length) {
    console.error('\nFAILED: ' + lost.length + ' picture(s) lost a callout or a cut; fix the selector in M:\n  ' + lost.join('\n  '));
    process.exitCode = 1;
  }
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
