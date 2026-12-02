// tried-shots.cjs: the pictures of the entries a pass tried, for the presenting page (site/tried/<pass>/). Kept in the
// repository: they cannot be taken again once the chosen entry is built in.
//
//   node scripts/tried-shots.cjs overview-3 look:kiln look:glass join:join-beak ...
//   node scripts/tried-shots.cjs overview-4 --from DIR
//   node scripts/tried-shots.cjs overview-5 --from DIR
//
// overview-3: a look is the whole window on the paused morning, taken from app/looks/ while they still fit; a join is a
// cut of it (the selected day, the gutter, the panel's left part), and a second cut with a decided day selected in
// another week. Dark and light, twice the window's pixels.
// overview-4: copied, cut and shrunk (ImageMagick's convert, to JPEG) from the judges' pictures of each candidate, which
// were taken on the page of their round (DIR holds judge/<id>/ and judge2/<id>/, the round's working folder). The list
// is TRIED below; site/content.json names the same files.
// overview-5: the three versions of the open file's column, from the pictures the judges ranked them by (DIR holds
// <version>/decided-1920x1080-col.png, the round's ev/ folder: Mon Mar 11's column at 1920x1080, twice the pixels),
// shrunk whole. The list is TRIED5 below.
const path = require('node:path'), fs = require('node:fs'), { execFileSync } = require('node:child_process');
const here = path.join(__dirname, '..');
const [pass, ...entries] = process.argv.slice(2);
if (!pass || !entries.length) { console.error('usage: node scripts/tried-shots.cjs PASS kind:id ... | overview-4 --from DIR'); process.exit(2); }
const out = path.join(here, 'site/tried', pass);
fs.mkdirSync(out, { recursive: true });

// [round folder, id, picture, width, crop (WxH+X+Y) or null]
const TRIED = [].concat(
  ['cell-bar', 'cell-flows', 'cell-words'].map((id) => ['judge', id, 'cell-zoom.png', 720, null]),
  ['cell-thumb', 'cell-reach'].map((id) => ['judge2', id, 'cell-zoom.png', 720, null]),
  ['why-both', 'why-flip', 'why-instrument'].map((id) => ['judge', id, 'p-paused.png', 420, null]),
  ['why-annotated', 'why-board'].map((id) => ['judge2', id, 'p-paused.png', 420, null]),
  ['waits-choices', 'waits-layers', 'waits-reach', 'waits-readers'].map((id) => ['judge', id, 'p-paused.png', 420, null]),
  ['waits-diagram', 'waits-product'].map((id) => ['judge2', id, 'p-paused.png', 420, null]),
  ['join-echo', 'join-edge', 'join-none'].map((id) => ['judge', id, 'paused.png', 720, '1700x1400+760+140']),
  ['fill', 'fill-coming'].map((id) => ['judge', id, 'w1410.png', 720, null]),
  ['pal-cobalt-soft', 'pal-verdigris', 'pal-walnut', 'pal-pewter', 'pal-contrast', 'pal-plum', 'pal-deepsea', 'pal-graphite', 'pal-kiln'].map((id) => ['judge', id, 'paused.png', 720, null]),
);

// ['' (no round folder), id: its folder, picture, width, crop]
const TRIED5 = ['ev-lanes', 'ev-tiles', 'ev-profile'].map((id) => ['', id, 'decided-1920x1080-col.png', 420, null]);

if (entries[0] === '--from') {
  const from = entries[1];
  if (!from || !fs.existsSync(from)) { console.error('--from takes the round\'s working folder (it holds judge/ and judge2/, or the versions\' folders)'); process.exit(2); }
  for (const [round, id, pic, width, crop] of (pass === 'overview-5' ? TRIED5 : TRIED)) {
    const src = path.join(from, round, id, pic), to = path.join(out, id + '.jpg');
    if (!fs.existsSync(src)) { console.log('MISSING', src); continue; }
    execFileSync('convert', [src].concat(crop ? ['-crop', crop, '+repage'] : [], ['-resize', width + 'x', '-strip', '-quality', '80', to]));
  }
} else {
  const CUT = '420,64,740,812';
  for (const entry of entries) {
    const [kind, id] = entry.split(':');
    for (const scheme of ['dark', 'light']) {
      const steps = kind === 'look' ? [`shot:look-${id}-${scheme}`]
        : [`rect:join-${id}-${scheme}=${CUT}`, "click:[data-act=day][data-day='2024-03-13']", 'wait:700', 'hover:.ov-mname', 'wait:300', `rect:join-${id}-past-${scheme}=${CUT}`];
      try {
        execFileSync('node', ['scripts/walk.cjs', '--page', 'index.html?look=' + id, '--scenario', 'today-empty', '--scheme', scheme, '--scale', '2', '--lenient', '--out', out].concat(steps), { cwd: here, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
      } catch (e) { console.log('FAILED', entry, scheme, String(e.stderr || e.stdout || e).slice(0, 200)); }
    }
  }
}
let total = 0;
for (const f of fs.readdirSync(out).sort()) { const n = fs.statSync(path.join(out, f)).size; total += n; console.log(f, Math.round(n / 1024) + ' KB'); }
console.log((total / 1e6).toFixed(1) + ' MB in ' + out);
