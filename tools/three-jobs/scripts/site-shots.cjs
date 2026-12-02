// site-shots.cjs: take the pictures the presenting page shows (site/shots/), from the prototype as it is now, and put
// the numbered callouts of the picture-led passes on them. One command takes them all again:
//
//   node scripts/site-shots.cjs [--only old|ov4|ov5|coffee]
//
// Three kinds of picture:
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
//   OV5   the fifth pass ("overview-5"), in OV4's own way, at the owner's window (3440x1270) and the sizes below it,
//         every walk with scrollbars that take room; its manifest is site/shots/overview-5.json. `--only ov5` retakes
//         the whole pass alone, after the app changes again.
//   COFFEE the coffee company's first pass ("coffee-1"): its page, coffee/index.html#start, in OV5's way (dark, scrollbars
//         that take room, 3440x1270 and the sizes below it); a state is reached by pressing tiles, Take it in, Next (as
//         many mornings as asked, each waited for: State.today().d moves) and Control+k. Its manifest is
//         site/shots/coffee-1.json; `--only coffee` retakes it alone. Pictures: site/shots/coffee-*.jpg.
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

// ---------------------------------------------------------------------------------------------------- OV5 ----
// The fifth pass on the overview (site/content.json, "overview-5"): one day, opened in place, at the owner's window
// (3440x1270, Edge on Windows: every walk here draws scrollbars that take room, --scrollbars). Callouts as in OV4, by
// selectors of the page as it is: the hooks app/js/parts/README.md and the parts' heads name, and a few classes of the
// pictures themselves (the comment beside each says which). A day is opened by its address (walk.cjs takes a scenario
// with a place in it: today-empty/day/2024-03-19/findings), so no picture depends on a click landing.
const XD = (d, rest) => 'today-empty/day/' + d + (rest ? '/' + rest : '');
const EV = (c) => '[data-part=evidence] ' + c;
const M5 = {
  // A, the expanded day (views/home.js): the month, the story column, the file's column, the one Decide
  xmonth: { sel: ['.ov-xmonth'], pad: 6, side: 'tr' },
  xstory: { sel: ['.ov-xcol[data-col=story] .ov-say'], pad: 8, side: 'tl' },          // the story column's head: its headline (the column itself fills the window's height)
  xfile: { sel: ['[data-part=evidence] .ov-ev-head'], pad: 8, side: 'tl' },            // the file's column: its head
  decide: { sel: ['[data-act=decide]'], pad: 5, side: 'r' },
  rail: { sel: ['[data-act=rail-day]'], all: true, pad: 6, side: 'r' },               // the rail's list: the month's days that needed a look
  week: { sel: ['[data-act=week-day]'], all: true, pad: 6, side: 'b' },                // the week strip over the day
  // B, Why's curve (charts.js classes, undocumented): the shape, the usual's band on the axis, the day's ring, the gap
  curve: { sel: ['[data-part=why] .ch-hump-edge'], all: true, pad: 4, side: 'tr' },
  uband: { sel: ['[data-part=why] .ch-uband'], pad: 5, side: 'r' },
  dayring: { sel: ['[data-part=why] .ch-dayring-g'], pad: 6, side: 'l' },
  gapnum: { sel: ['[data-part=why] .ch-gapnum'], pad: 4, side: 't' },
  // C, the calm day (parts/calm.js hooks .cm-row, .cm-rline, .cm-mk, .cm-closest, .cm-name2; the picked cell by aria-pressed)
  picked: { sel: ['.ov-grid [data-act=day][aria-pressed=true]'], pad: 4, side: 'tr' },
  closest: { sel: ['.cm-row[data-top]'], pad: 3, side: 'l' },
  rline: { sel: ['.cm-rline'], thin: true, pad: 6, side: 'b' },
  ranked: { sel: ['.cm-row:not([data-top])'], all: true, pad: 3, side: 'l' },
  openFile: { sel: [EV('.ov-ev-head')], pad: 8, side: 'tl' },
  laneTop: { sel: ['.cm-mk[data-top]'], pad: 6, side: 'b' },
  lane3: { sel: ['.cm-closest, .cm-name2'], all: true, pad: 4, side: 'tl' },
  // D, the told-apart day (parts/why.js classes, undocumented): the first .wa-tick-odd and .wa-dayring are the key's
  caps: { parts: [['[data-part=why] .wa-lab', 0], ['[data-part=why] .wa-lab', 3], ['[data-part=why] .wa-tick-odd', 1], ['[data-part=why] .wa-none-ring', 'all']], pad: 5, side: 'l' },
  todayVals: { parts: [['[data-part=why] .wa-dayring', 1], ['[data-part=why] .wa-dayring', 4], ['[data-part=why] .wa-val', 0], ['[data-part=why] .wa-val', 3]], pad: 5, side: 'r' },
  swap: { parts: [['[data-part=why] .wa-tick-odd', 1], ['[data-part=why] .wa-dayring', 1]], pad: 7, side: 'tr' },
  scanner: { parts: [['[data-part=why] .wa-cap-ink', 1]], pad: 6, side: 'tr' },   // Scanner's row: its first block to its words "same every day"
  score: { parts: [['[data-part=why] .wa-thresh', 0], ['[data-part=why] .wa-odd', 0]], pad: 8, side: 'tr' },
  // E, the file's column (parts/evidence.js hooks: [data-act=check], [data-sec=...], td[data-mark=bad], .evx-detail,
  // .evx-bigs; and its classes .evx-whyrow, .evx-lane, .evx-tickrow, .evx-stack, .evx-strip, .evx-bars, undocumented)
  whyrow: { sel: [EV('.evx-whyrow')], pad: 3, side: 'r' },
  pairs: { sel: [EV('[data-act=check][data-check=pairs]')], pad: 3, side: 'l' },
  lanes: { sel: [EV('.evx-lane')], all: true, pad: 3, side: 'l' },
  ticks: { sel: [EV('.evx-tickrow')], pad: 4, side: 'b' },
  values: { sel: [EV('[data-sec=columns] .evx-col')], pad: 4, side: 'l' },              // the first column's values: today's bar over its usual, named
  marked: { sel: [EV('td[data-mark=bad]')], all: true, pad: 3, side: 'l' },
  month: { sel: [EV('[data-sec=history] .evx-strip')], pad: 4, side: 'tl' },
  bigs: { sel: [EV('.evx-bigs')], pad: 4, side: 'l' },
  bigPic: { sel: [EV('.evx-detail .evx-bars')], pad: 4, side: 'l' },
  scopeBars: { sel: [EV('.evx-spoke .evx-btrack')], all: true, pad: 5, side: 'l' },     // Scope's two bars (the tracks: their box has no size where the column is narrow)
  njGroup: { sel: [EV('[data-act=check-group]')], pad: 3, side: 'r' },
  seen: { sel: [EV('[data-sec=rows]')], pad: 4, side: 'tl' },                           // an empty file: the rows readers still see
  from: { sel: [EV('[data-sec=from]')], pad: 4, side: 'tl' },
  subMonth: { sel: [EV('[data-sec=history]')], pad: 4, side: 'tl' },
};
const mk5 = (...ids) => ids.map((id) => Object.assign({ id }, M5[id]));
const OWN5 = { scenario: 'today-empty', scheme: 'dark', w: 3440, h: 1270, scale: 1, scrollbars: true };
const WHY5 = { sel: ['[data-part=why]'], pad: 14 };
const EVCOL = { sel: ['[data-part=evidence]'], pad: 10, grow: [0, 0, 0, 22] };   // room at its left for the discs
const OV5 = [
  // the paused morning at the owner's window, twice its pixels: the whole page, and Why's curve cut from it
  Object.assign({}, OWN5, { scale: 2, frames: [{ raw: 'ov5-paused', outs: [
    { name: 'ov5-drill', show: 1120, marks: mk5('xmonth', 'xstory', 'xfile', 'decide') },
    { name: 'ov5-curve', show: 1080, crop: WHY5, marks: mk5('curve', 'uband', 'dayring', 'gapnum') },
  ] }] }),
  // the same morning, narrower: the month a rail (1920; the empty file's column cut from it), a week strip (1410); on
  // a phone the day is the page
  Object.assign({}, OWN5, { scenario: XD('2024-03-27'), w: 1920, h: 1080, scale: 2, frames: [{ raw: 'ov5-rail', outs: [
    { name: 'ov5-rail', show: 560, marks: mk5('rail') },
    { name: 'ov5-empty', show: 420, crop: EVCOL, marks: mk5('scopeBars', 'njGroup', 'seen') }] }] }),
  Object.assign({}, OWN5, { scenario: XD('2024-03-27'), w: 1410, h: 990, frames: [{ raw: 'ov5-week', outs: [
    { name: 'ov5-week', show: 560, marks: mk5('week') }] }] }),
  Object.assign({}, OWN5, { scenario: XD('2024-03-27'), w: 390, h: 844, scale: 2, frames: [{ raw: 'ov5-phone', outs: [
    { name: 'ov5-phone', show: 260, marks: mk5('week') }] }] }),
  // a calm day, open at the owner's window; and beside the month at 1410, where its panel draws the lane
  // (a close-up of the ranked list cut from the same window, its callouts numbered as on the whole)
  Object.assign({}, OWN5, { scenario: XD('2024-03-26'), scale: 2, frames: [{ raw: 'ov5-calm', outs: [
    { name: 'ov5-calm', show: 1120, marks: mk5('picked', 'ranked', 'rline', 'closest', 'openFile') },
    { name: 'ov5-calm-list', show: 1080, crop: { sel: ['.cm-row, .cm-rline'], all: true, pad: 30, grow: [36, 0, -14, 0] }, marks: mk5('ranked', 'rline', 'closest') }] }] }),
  Object.assign({}, OWN5, { w: 1410, h: 990, scale: 2, frames: [{ lead: ["click:.ov-grid [data-act=day][data-day='2024-03-26']", 'wait:600'], raw: 'ov5-calm1410', outs: [
    { name: 'ov5-calm-panel', show: 560, crop: { sel: ['.ov-panel'], frac: [0, 0, 1, 0.62], pad: 0 }, marks: mk5('laneTop', 'lane3') }] }] }),
  // the told-apart day: Why's values on one axis and the score against its line
  Object.assign({}, OWN5, { scenario: XD('2024-03-19', 'findings'), scale: 2, frames: [{ raw: 'ov5-mar19', outs: [
    { name: 'ov5-moved', show: 1080, crop: WHY5, marks: mk5('caps', 'todayVals', 'swap', 'scanner', 'score') }] }] }),
  // the file's column on Mon Mar 11 at 1920 (twice the pixels), then a check opened on its large numbers
  Object.assign({}, OWN5, { scenario: XD('2024-03-11'), w: 1920, h: 1080, scale: 2, frames: [
    { raw: 'ov5-mar11', outs: [{ name: 'ov5-file', show: 520, crop: EVCOL, marks: mk5('whyrow', 'pairs', 'lanes', 'ticks', 'values', 'marked', 'month') }] },
    { lead: ['click:[data-part=evidence] [data-act=check][data-check=pairs]', 'waitfor:[data-part=evidence] .evx-detail .evx-bigs', 'wait:300'], raw: 'ov5-mar11-open', outs: [
      { name: 'ov5-file-open', show: 420, crop: { sel: [EV('[data-sec=checks]')], pad: 10, grow: [0, 0, 0, 22] }, marks: mk5('bigs', 'bigPic') }] },
  ] }),
  // a table's day: the same grammar for Platform impact on Thu Mar 7
  Object.assign({}, OWN5, { scenario: XD('2024-03-07'), w: 1920, h: 1080, scale: 2, frames: [{ raw: 'ov5-mar07', outs: [
    { name: 'ov5-table', show: 420, crop: EVCOL, marks: mk5('from', 'subMonth') }] }] }),
];
// The page as the owner saw it (site/before/overview-5-…, cut from the pass's own pictures of the page as it was; their
// own pixels). drill: the window at 3440x1270, 1x; spread, quiet, unusual: the day's panel cut from its middle (at 760,250, 750,60 and 750,60 of the 2200 px centre), 1x; file: the
// file's column as it was first merged, at 1920x1080, 2x. A twin ring carries the number of the one before it.
const BEFORE5 = [
  { src: B('overview-5-drill-dark.png'), name: 'ov5b-drill', show: 1120, marks: [
    { id: 'island', box: [1015, 76, 1244, 1014], pad: 4 },
    { id: 'away', box: [2262, 560, 770, 70], pad: 0 },
    { id: 'twice', box: [1786, 340, 452, 250], pad: 4 },
    { id: 'twice', twin: true, box: [3046, 236, 380, 160], pad: 4 },
  ] },
  { src: B('overview-5-spread-dark.png'), name: 'ov5b-curve', show: 420, crop: [18, 30, 474, 320], marks: [{ id: 'bars', box: [158, 130, 160, 196], pad: 4, side: 'r' }] },
  { src: B('overview-5-quiet-dark.png'), name: 'ov5b-calm', show: 420, crop: [18, 20, 494, 720], marks: [{ id: 'twenty', box: [36, 202, 452, 458], pad: 4, side: 'br' }] },
  { src: B('overview-5-unusual-dark.png'), name: 'ov5b-moved', show: 420, crop: [18, 20, 494, 440], marks: [{ id: 'importance', box: [276, 240, 188, 140], pad: 4, side: 'r' }] },
  { src: B('overview-5-file-dark.png'), name: 'ov5b-file', show: 420, marks: [
    { id: 'sentences', box: [62, 360, 1205, 500], pad: 4 }, { id: 'rowEach', box: [62, 880, 1205, 520], pad: 4 }] },
];

// ------------------------------------------------------------------------------------------------- COFFEE ----
// The coffee company's first pass (site/content.json, "coffee-1"): "Let's get started", Smalt Coffee & Tea's first
// morning (app/coffee/index.html, COFFEE.md). Callouts by the hooks and classes of app/coffee/views/start.js and
// views/search.js (cf-tile with data-file, cf-take, cf-col with data-col; .cf-…) and the frame's [data-act=…].
const CT = (file, inner) => `[data-act=cf-tile][data-file="${file}"]` + (inner ? ' ' + inner : '');
const D1 = (src, ext) => src + '_2025-10-01.' + (ext || 'csv');
const COL = (name, inner) => `.cf-file .cf-col[data-col="${name}"]` + (inner ? ' ' + inner : '');
// press Next n times, each morning waited for (the day moves, then the page settles)
const NEXT = (n) => `eval:(async()=>{for(let i=0;i<${n};i++){const d=State.today().d;document.querySelector('[data-act=demo-next]').click();while(State.today().d===d)await new Promise(r=>setTimeout(r,50));await new Promise(r=>setTimeout(r,350));}return State.today().d})()`;
const MC = {
  // A, the first morning: the page whole
  headline: { sel: ['.cf-headline > b', '.cf-headline'], pad: 2, grow: [0, 0, -5, 0], side: 'r' },          // the sentence alone (the company's disc stands above it)
  folder: { sel: ['.cf-folder'], frac: [0, 0, 1, 0.94], pad: 4, side: 'tr' },        // its foot left clear for Next's disc
  file: { sel: ['.cf-file'], pad: 4, side: 'tr' },
  take: { sel: ['[data-act=cf-take]'], pad: 6, side: 'r' },
  next: { sel: ['[data-act=demo-next]'], pad: 4, side: 'tr' },
  company: { sel: ['[data-act=flow-menu]'], pad: 4, side: 'r' },
  // B, the folder
  waiting: { sel: [CT(D1('pos_hourly'))], pad: 3, side: 'b' },
  newWord: { sel: ['.cf-dayh[data-fresh] .cf-dayh-new'], pad: 1, side: 'r', out: 1.1 },              // the dot and NEW
  amber: { sel: ['.cf-src[data-source=pos_europe] .cf-chips'], pad: 3, side: 'b', out: 0.9 },
  amber2: { sel: ['.cf-src[data-source=web_orders] .cf-chips'], pad: 3, side: 'b', out: 0.9, twin: true },
  amber3: { sel: ['.cf-src[data-source=fx_rates] .cf-chips'], pad: 3, side: 'b', out: 0.9, twin: true },
  nums: { sel: [CT(D1('wholesale_orders'), '.cf-tile-nums')], pad: 3, side: 'b' },
  at: { sel: [CT(D1('crm_customers'), '.cf-tile-at')], pad: 3, side: 't' },
  monday: { sel: ['.cf-place[data-first]'], all: true, pad: 5, side: 'l' },
  // B, after Next: the bars (the full one is the source's largest so far) and the legend
  barFull: { sel: [CT('pos_americas_2025-10-02.csv', '.cf-tile-bar')], pad: 3, side: 't' },        // 947: the largest so far
  barShort: { sel: [CT('pos_apac_2025-10-02.csv', '.cf-tile-bar')], pad: 3, side: 't' },           // 273 of 330
  barKey: { sel: ['.cf-legend .cf-bar-key'], pad: 3, side: 'b', out: 1.3 },
  // C, the open file
  name: { parts: [['.cf-file-name', 0], ['[data-act=cf-take]', 0]], pad: 6, side: 'r' },
  facts: { sel: ['.cf-facts .cf-fact'], all: true, pad: 6, side: 'r' },
  written: { sel: ['.cf-fact-written'], pad: 5, side: 'r' },
  keyline: { sel: ['.cf-keyline'], pad: 4, side: 'r', out: 1.1 },
  keycards: { sel: ['.cf-file .cf-col[data-key]'], all: true, pad: 3, side: 'tr', twin: true },
  logNum: { sel: [COL('unit_price', '.cf-col-pic')], pad: 3, side: 'b', out: 1.1 },
  zeros: { sel: [COL('tax', '.cf-zeros')], pad: 3, side: 'l' },
  blanks: { sel: [COL('member', '.cf-blanks')], pad: 3, side: 'b' },
  time: { sel: [COL('timestamp', '.cf-col-foot')], pad: 3, side: 'b', out: 1.3 },
  nested: { sel: [COL('lines')], pad: 2, side: 'tr' },
  years: { sel: [COL('created_at')], pad: 2, side: 'tr' },
  rates: { sel: ['.cf-file .cf-col[data-col]:not([data-col=Date])'], all: true, pad: 3, side: 'tr' },
  // D, after a press, and the search
  toast: { sel: ['.toast'], pad: 4, side: 'r' },
  srcDone: { sel: ['.cf-src[data-source=pos_europe] .cf-src-done'], pad: 3, side: 'tr', out: 0.8 },
  solid: { sel: [CT(D1('pos_europe'))], pad: 3, side: 'r' },
  count: { sel: ['.cf-headline > b', '.cf-headline'], pad: 2, grow: [0, 0, -5, 0], side: 'r' },
  input: { sel: ['.ask-input'], pad: 4, side: 'tr' },
  hit: { sel: ['[data-act=ask-row][data-kind=file]'], pad: 2, side: 'r' },
};
const mkc = (...ids) => ids.map((id) => Object.assign({ id }, MC[id]));
const OWNC = { page: 'coffee/index.html', scenario: 'start', scheme: 'dark', w: 3440, h: 1270, scale: 2, scrollbars: true };
const FOLDER = { sel: ['.cf-folder'], pad: 12, grow: [0, 0, 0, 0] };
const FILE = { sel: ['.cf-file > *'], all: true, pad: 14 };
// a file's head, facts and cards (its first rows left out): the small pictures of other files
const FILEHEAD = { sel: ['.cf-file .cf-file-top, .cf-file .cf-facts, .cf-file .cf-sub-h, .cf-file .cf-cols'], all: true, pad: 14 };
const COFFEE = [
  Object.assign({}, OWNC, { frames: [
    { raw: 'cf-first', outs: [
      { name: 'coffee-page', show: 1120, marks: mkc('headline', 'folder', 'file', 'take', 'next', 'company') },
      { name: 'coffee-folder', show: 560, crop: FOLDER, marks: mkc('waiting', 'newWord', 'amber', 'amber2', 'amber3', 'nums', 'at', 'monday') },
      { name: 'coffee-file', show: 1120, crop: FILE, marks: mkc('name', 'facts', 'keyline', 'keycards', 'logNum', 'zeros', 'blanks', 'time') },
    ] },
    { lead: ['click:' + CT(D1('web_orders', 'ndjson')), 'waitfor:.cf-file .cf-col[data-col=lines]'], raw: 'cf-web', outs: [
      { name: 'coffee-web', show: 1080, crop: FILEHEAD, marks: mkc('keyline', 'nested') }] },
    { lead: ['click:' + CT(D1('pos_europe')), 'waitfor:.cf-file .cf-col[data-col]'], raw: 'cf-europe', outs: [
      { name: 'coffee-europe', show: 1080, crop: FILEHEAD, marks: mkc('written') }] },
    { lead: ['click:' + CT(D1('crm_customers')), 'waitfor:.cf-file .cf-col[data-col=created_at]'], raw: 'cf-customers', outs: [
      { name: 'coffee-customers', show: 1080, crop: FILEHEAD, marks: mkc('years') }] },
    { lead: ['click:' + CT(D1('fx_rates')), 'waitfor:.cf-file .cf-col[data-col=USD]'], raw: 'cf-fx', outs: [
      { name: 'coffee-fx', show: 1080, crop: FILEHEAD, marks: mkc('rates') }] },
    { lead: [NEXT(1), 'waitfor:.cf-tile .cf-tile-bar'], raw: 'cf-next1', outs: [
      { name: 'coffee-next1', show: 540, crop: FOLDER, marks: mkc('barFull', 'barShort', 'barKey') }] },
  ] }),
  // the laptop, the same first morning (no picture goes past the second morning: what the later days bring is the
  // owner's to meet in the walk, not on this page)
  Object.assign({}, OWNC, { w: 1410, h: 990, frames: [{ raw: 'cf-laptop', outs: [
    { name: 'coffee-laptop', show: 540, marks: [] }] }] }),
  // after a press of Take it in on the European tills; then the search, "tills" typed
  Object.assign({}, OWNC, { w: 1920, h: 1080, frames: [
    { lead: ['click:' + CT(D1('pos_europe')), 'waitfor:.cf-file [data-act=cf-take]', 'click:[data-act=cf-take]', 'waitfor:.toast'], raw: 'cf-taken', outs: [
      { name: 'coffee-taken', show: 1080, marks: mkc('toast', 'srcDone', 'solid', 'count') }] },
    { lead: ['press:Control+k', 'waitfor:.ask-input', 'type:tills', 'waitfor:[data-act=ask-row][data-kind=file]'], raw: 'cf-search', outs: [
      { name: 'coffee-search', show: 540, marks: mkc('input', 'hit') }] },
  ] }),
  Object.assign({}, OWNC, { w: 390, h: 844, frames: [{ raw: 'cf-phone', outs: [{ name: 'coffee-phone', show: 260, marks: [] }] }] }),
  Object.assign({}, OWNC, { scheme: 'light', w: 1410, h: 990, frames: [{ raw: 'cf-light', outs: [{ name: 'coffee-light', show: 540, marks: [] }] }] }),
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
    } else if (m.parts) {
      // parts: [[selector, nth | 'all'], ...], the union of each one's match (a rule is drawn though one side is 0)
      thin = true; const rs = [];
      for (const [s, k] of m.parts) { nth = k === 'all' ? 0 : k; const g = find(s, k === 'all'); if (!g) { rs.length = 0; break; } rs.push(g); }
      thin = false; nth = 0;
      if (!rs.length) return null;
      r = union(rs);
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
    marks: o.marks.map((m) => { const b = place(m); return b && { id: m.id, box: b, bracket: !!m.bracket, side: m.side, out: m.out, dot: !!m.dot, twin: !!m.twin, h: Math.round(b[3] - 2 * (m.pad || 0)) }; }).filter(Boolean),
  })) };
}

// One pass's pictures: its walks, its befores, and the manifest it writes (site/shots/<file>).
async function takePass(walks, befores, file) {
  const lost = [];
  const manifest = {}, browser = await require('playwright').chromium.launch();
  const finish = async (o, file, scale, crop, marks) => {
    const { w, h } = pngSize(file);
    const c = crop ? [crop[0] * scale, crop[1] * scale, crop[2] * scale, crop[3] * scale] : [0, 0, w, h];
    const cw = Math.min(c[2], w - Math.max(0, c[0]));
    let k = 0;
    const ann = marks.map((m) => { const n = o.bare ? null : m.twin ? k : ++k;
      // a measured place carries its own pad (in M, in the window's pixels): the ring then sits 1 px out from it, so that
      // it rings its thing and not the words beside it; a place given by hand (a before) keeps annotate's own pad
      return m.box ? { n, box: m.box.map((v) => v * scale), bracket: m.bracket, side: m.side, out: m.out, dot: m.dot, pad: o.src ? m.pad : 1 } : { n, x: m.x * scale, y: m.y * scale, r: m.r * scale, side: m.side }; });
    // a callout that falls outside the picture's cut is as lost as one not found
    const outside = ann.filter((m) => { const b = m.box || [m.x - m.r, m.y - m.r, 2 * m.r, 2 * m.r];
      return b[0] + b[2] <= c[0] || b[1] + b[3] <= c[1] || b[0] >= c[0] + c[2] || b[1] >= c[1] + c[3]; });
    if (outside.length) lost.push(o.name + ': outside its cut: ' + outside.map((m) => marks[ann.indexOf(m)].id).join(', '));
    const target = path.join(out, o.name + '.jpg');
    await annotate(file, target, { crop: c, marks: ann, scale: cw / o.show, width: Math.min(cw, Math.round(o.show * 2.4)), quality: 86 }, browser);
    const size = pngSize(file);
    manifest[o.name] = { marks: o.bare ? [] : marks.filter((m) => !m.twin).map((m) => m.id), measures: Object.fromEntries(marks.filter((m) => m.h).map((m) => [m.id, { h: m.h }])), src: path.relative(here, file), size: [size.w, size.h] };
    console.log(o.name.padEnd(22), marks.map((m) => m.id).join(' ') || '(no callouts)');
  };
  try {
    for (const wk of walks) {
      const steps = [];
      wk.frames.forEach((f) => {
        steps.push(...(f.lead || []));
        steps.push('eval:(' + measure.toString() + ')(' + JSON.stringify(f.outs.map((o) => ({ crop: o.crop || null, marks: o.marks }))) + ')');
        steps.push('shot:' + f.raw);
      });
      const said = execFileSync('node', ['scripts/walk.cjs', '--page', wk.page || 'index.html', '--scenario', wk.scenario, '--scheme', wk.scheme, '--w', String(wk.w), '--h', String(wk.h),
        '--scale', String(wk.scale), '--lenient', '--out', raw].concat(wk.scrollbars ? ['--scrollbars'] : [], steps), { cwd: here, encoding: 'utf8', maxBuffer: 64e6 });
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
    for (const b of befores) await finish(b, b.src, 1, b.crop, b.marks);
  } finally { await browser.close(); }
  fs.writeFileSync(path.join(out, file), JSON.stringify(manifest, null, 1));
  // A callout that found nothing is a page that changed under the picture: the run fails, loudly, naming each.
  if (lost.length) {
    console.error('\nFAILED: ' + lost.length + ' picture(s) lost a callout or a cut; fix the selector in M:\n  ' + lost.join('\n  '));
    process.exitCode = 1;
  }
}

(async () => {
  if (!only || only === 'old') for (const scheme of ['light', 'dark']) {
    for (const [scenario, steps] of WALKS) {
      const args = ['scripts/walk.cjs', '--scenario', scenario, '--scheme', scheme, '--scale', '2', '--out', out].concat(steps.map((s) => s.replace('NAME', scheme)));
      const said = execFileSync('node', args, { cwd: here, encoding: 'utf8' });
      const errors = /"errors":\[[^\]]+\]/.exec(said);
      if (errors) { console.error(scenario, scheme, errors[0]); process.exitCode = 1; }
    }
  }
  if (!only || only === 'ov4') await takePass(OV4, BEFORE, 'overview-4.json');
  if (!only || only === 'ov5') await takePass(OV5, BEFORE5, 'overview-5.json');
  if (!only || only === 'coffee') await takePass(COFFEE, [], 'coffee-1.json');
  for (const f of fs.readdirSync(out).sort()) console.log(f, Math.round(fs.statSync(path.join(out, f)).size / 1024) + ' KB');
})().catch((e) => { console.error(e); process.exit(1); });
