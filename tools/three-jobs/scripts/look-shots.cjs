// look-shots.cjs: the standard set of pictures of one look, so that looks can be compared like for like.
//
//   node scripts/look-shots.cjs LOOK OUT_DIR [--scale 1|2] [--only overview]
//
// LOOK is a folder of app/looks/ (opened as index.html?look=LOOK), or "none" for the app's own look. Each picture is
// a 1440x900 window unless its name says otherwise. --only overview leaves out the other screens.
//
//   ov-paused-<scheme>     the landing page on the paused morning (today-empty), dark and light
//   ov-past-<scheme>       the same morning with Mon Mar 11 selected (a decided day; the pinned line), dark and light
//   ov-timeline-dark       the month as files by days, Wed Mar 27 selected
//   ov-hover-dark          a day pointed at (its hover card)
//   ov-1180-dark           the paused morning in a 1180x820 window
//   ov-phone-<scheme>      the paused morning on a 390x844 phone, dark and light
//   ov-quiet-<scheme>      a quiet morning (today-rule): the panel on the month, dark and light
//   ov-young-dark          a young month (today-shift), paused for a change of mix
//   ov-decided-dark        the paused morning after the decision (kept back), with its toast
//   pipeline-dark          the pipeline on the paused day, its panel open on the cause
//   decide-<scheme>        the decision sheet, dark and light
//   outputs-dark, status-light, ask-dark   three other screens, to see the look holds off the landing page
const path = require('node:path'), fs = require('node:fs'), { execFileSync } = require('node:child_process');
const here = path.join(__dirname, '..');
const args = process.argv.slice(2), flag = (name) => { const i = args.indexOf(name); return i < 0 ? null : args.splice(i, 2)[1]; };
const scale = flag('--scale') || '1', only = flag('--only');
const [look, out] = args;
if (!look || !out) { console.error('usage: node scripts/look-shots.cjs LOOK OUT_DIR [--scale 1|2] [--only overview]'); process.exit(2); }
fs.mkdirSync(out, { recursive: true });
const page = look === 'none' ? 'index.html?look=none' : 'index.html?look=' + look;
const mar11 = "click:[data-act=day][data-day='2024-03-11']";

const overview = (scheme) => ['shot:ov-paused-' + scheme, mar11, 'wait:600', 'shot:ov-past-' + scheme, 'press:Escape', 'wait:400'];
const WALKS = [
  ['today-empty', 'dark', overview('dark').concat([
    'click:[data-act=mode-timeline]', 'wait:600', 'shot:ov-timeline-dark', 'click:[data-act=mode-calendar]', 'wait:400',
    'size:1180x820', 'wait:500', 'shot:ov-1180-dark', 'size:390x844', 'wait:500', 'shot:ov-phone-dark', 'size:1440x900', 'wait:400'])],
  ['today-empty', 'dark', ["hover:[data-act=day][data-day='2024-03-19']", 'wait:900', 'shot:ov-hover-dark']],
  ['today-empty', 'light', overview('light').concat(['size:390x844', 'wait:500', 'shot:ov-phone-light', 'size:1440x900', 'wait:300'])],
  ['today-rule', 'dark', ['shot:ov-quiet-dark']],
  ['today-rule', 'light', ['shot:ov-quiet-light']],
  ['today-shift', 'dark', ['shot:ov-young-dark']],
  ['today-empty', 'dark', ['click:[data-act=decide]', 'wait:700', 'shot:decide-dark', 'press:Control+Enter', 'wait:900', 'shot:ov-decided-dark']],
];
const OTHERS = [
  ['today-empty', 'light', ['click:[data-act=decide]', 'wait:700', 'shot:decide-light']],
  ['today-empty', 'dark', ["eval:void App.go('pipeline', { date: '2024-03-27' })", 'wait:1100', 'shot:pipeline-dark',
    "eval:void App.go('outputs', { date: '2024-03-27' })", 'wait:900', 'shot:outputs-dark', "eval:void App.run('ask')", 'wait:700', 'shot:ask-dark']],
  ['month-end', 'light', ["eval:void App.go('status', {})", 'wait:900', 'shot:status-light']],
];
let bad = 0;
for (const [scenario, scheme, steps] of WALKS.concat(only === 'overview' ? [] : OTHERS)) {
  let said = '';
  try {
    said = execFileSync('node', ['scripts/walk.cjs', '--page', page, '--scenario', scenario, '--scheme', scheme, '--scale', scale, '--lenient', '--out', out].concat(steps), { cwd: here, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  } catch (e) { said = String(e.stdout || '') + String(e.stderr || ''); bad++; console.log('FAILED', scenario, scheme, said.split('\n').filter(Boolean).slice(-2).join(' | ').slice(0, 300)); }
  for (const line of said.split('\n')) {
    if (line.indexOf('"shot"') < 0) continue;
    let m; try { m = JSON.parse(line); } catch (e) { continue; }
    const flags = [m.sideways ? 'SIDEWAYS' : '', m.errors && m.errors.length ? 'ERRORS ' + m.errors.slice(0, 2).join(' | ') : ''].filter(Boolean).join(' ');
    console.log(m.shot.padEnd(18), String(m.words).padStart(4) + ' words', 'sizes ' + (m.textSizes || []).join(','), 'weights ' + (m.weights || []).join(','), flags);
    if (flags) bad++;
  }
}
process.exitCode = bad ? 1 : 0;
