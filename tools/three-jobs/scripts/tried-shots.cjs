// tried-shots.cjs: the pictures of the entries a pass tried, for the presenting page (site/tried/<pass>/), taken while
// the looks under app/looks/ still fit the app they were built on. Kept in the repository: they cannot be taken again
// once the chosen look is built in.
//
//   node scripts/tried-shots.cjs overview-3 look:kiln look:glass join:join-beak ...
//
// A look is the whole window on the paused morning; a join is a cut of it (the selected day, the gutter, the panel's
// left part), and a second cut with a decided day selected in another week. Dark and light, twice the window's pixels.
const path = require('node:path'), fs = require('node:fs'), { execFileSync } = require('node:child_process');
const here = path.join(__dirname, '..');
const [pass, ...entries] = process.argv.slice(2);
if (!pass || !entries.length) { console.error('usage: node scripts/tried-shots.cjs PASS kind:id ...'); process.exit(2); }
const out = path.join(here, 'site/tried', pass);
fs.mkdirSync(out, { recursive: true });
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
for (const f of fs.readdirSync(out).sort()) console.log(f, Math.round(fs.statSync(path.join(out, f)).size / 1024) + ' KB');
