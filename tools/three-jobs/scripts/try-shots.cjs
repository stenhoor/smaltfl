// try-shots.cjs: the standard pictures of the overview with some parts tried (app/tries/README.md), so that the
// versions of a part can be set side by side like for like.
//
//   node scripts/try-shots.cjs TRIES OUT_DIR [--scale 1|2] [--palette ID] [--sources N [--off K]] [--only NAME,NAME] [--app DIR]
//
// TRIES is a comma list of folders of app/tries/ (opened as index.html?try=a,b), or "none" for the page as it is.
// --palette ID adds ?palette=ID, --sources N the stress picture (?sources=N, 21 to 5000), --off K with it K distinct
// files off on each day that had something off (&off=K; State.cell answers so, STATE.md). Each picture is dark and a
// 1440x900 window unless its name says otherwise; the two zooms are at twice the density whatever --scale says.
// --app DIR serves another copy of app/ (a scratch copy holding a try that is not in the repository).
//
//   paused, paused-light   the paused morning (today-empty)
//   past-decided           the same morning, Mon Mar 11 selected (decided)
//   past-unusual           Thu Mar 7 selected (went out with something unusual)
//   past-learned           a day a learned test spoke about the Findings file (Tue Mar 19; checked against State first)
//   past-ordinary          Tue Mar 12 selected (an ordinary day)
//   quiet, quiet-light     a quiet morning (today-rule): the panel on the month
//   young                  a young month (today-shift)
//   month-end              the month over (month-end)
//   hover                  a day pointed at (Tue Mar 19): its hover card
//   w1410, w1410-past      the paused morning, then Thu Mar 7, in a 1410x990 window (the owner's)
//   w1920                  the paused morning at 1920x1080
//   w1180                  the paused morning at 1180x820
//   tablet                 the paused morning at 820x1180
//   phone, phone-light     the paused morning on a 390x844 phone
//   cell-zoom              the calendar's third and fourth weeks, cut out at twice the density
//   panel-zoom             the panel, cut out at twice the density
//
// For each picture: its name, visible words, text sizes and weights, and SIDEWAYS where anything reaches past the
// window's right edge (as look-shots.cjs prints them); a cut-out says so instead.
const path = require('node:path'), fs = require('node:fs'), { execFileSync } = require('node:child_process');
const here = path.join(__dirname, '..');
const args = process.argv.slice(2), flag = (name) => { const i = args.indexOf(name); return i < 0 ? null : args.splice(i, 2)[1]; };
const app = path.resolve(flag('--app') || path.join(here, 'app')), scale = flag('--scale') || '1', palette = flag('--palette'), sources = flag('--sources'), off = flag('--off'), only = flag('--only');
const [tries, out] = args;
const usage = 'usage: node scripts/try-shots.cjs TRIES|none OUT_DIR [--scale 1|2] [--palette ID] [--sources N [--off K]] [--only NAME,NAME] [--app DIR]';
if (!tries || !out) { console.error(usage); process.exit(2); }
const ids = tries === 'none' ? [] : tries.split(',').map((t) => t.trim()).filter(Boolean);
const bad = ids.filter((t) => !/^[A-Za-z0-9-]+$/.test(t) || !fs.existsSync(path.join(app, 'tries', t)));
if (bad.length) { console.error('no such try under ' + path.join(app, 'tries') + ': ' + bad.join(', ')); process.exit(2); }
if (palette && !/^[A-Za-z0-9-]+$/.test(palette)) { console.error('a palette id is letters, digits and hyphens'); process.exit(2); }
if (sources && !(+sources >= 21 && +sources <= 5000)) { console.error('--sources takes a number from 21 to 5000'); process.exit(2); }
if (off && (!sources || !(+off >= 1 && +off <= +sources))) { console.error('--off takes a number from 1 to the --sources given'); process.exit(2); }
fs.mkdirSync(out, { recursive: true });
const query = [ids.length ? 'try=' + ids.join(',') : '', palette ? 'palette=' + palette : '', sources ? 'sources=' + Math.floor(+sources) : '', off ? 'off=' + Math.floor(+off) : ''].filter(Boolean).join('&');
const page = 'index.html' + (query ? '?' + query : '');

// The day a learned test spoke about the Findings file: Tue Mar 19 if State says so, else the first such day of March.
function learnedDay() {
  global.window = global;
  require(path.join(here, 'app/js/core.js'));
  const State = require(path.join(here, 'app/js/state.js'));
  require(path.join(here, 'app/js/data.js'));
  State.load(global.DATA);
  if (State.scenario) State.scenario('today-empty');
  const spoke = (d) => {
    let f = null; try { f = State.file('findings', d); } catch (e) { return false; }
    const learned = new Set((f && f.checks || []).filter((c) => c.kind === 'learned').map((c) => c.id));
    return !!f && (f.found || []).some((x) => (x.checks || []).some((id) => learned.has(id)));
  };
  if (spoke('2024-03-19')) return '2024-03-19';
  const days = ((global.DATA && global.DATA.meta && global.DATA.meta.days) || []).filter((d) => d.startsWith('2024-03') && d <= '2024-03-26');
  const other = days.find(spoke);
  if (other) console.log('note: Tue Mar 19 is not a day a learned test spoke about Findings; past-learned is ' + other);
  else console.log('note: no day of March before the 27th has a learned test speaking about Findings; past-learned stays on Tue Mar 19');
  return other || '2024-03-19';
}
let learned = '2024-03-19';
try { learned = learnedDay(); } catch (e) { console.log('note: State could not be asked (' + String(e.message).slice(0, 120) + '); past-learned is Tue Mar 19'); }

const day = (d) => "click:[data-act=day][data-day='" + d + "']";
const pick = (d) => [day(d), 'wait:600'];
// A walk: one browser, one scenario and window; its pictures in order, each with the steps that lead to it.
const WALKS = [
  { scenario: 'today-empty', scheme: 'dark', shots: [
    ['paused', []], ['past-decided', pick('2024-03-11')], ['past-unusual', pick('2024-03-07')], ['past-learned', pick(learned)], ['past-ordinary', pick('2024-03-12')]] },
  { scenario: 'today-empty', scheme: 'dark', shots: [['hover', ["hover:[data-act=day][data-day='2024-03-19']", 'wait:900']]] },
  { scenario: 'today-empty', scheme: 'light', shots: [['paused-light', []]] },
  { scenario: 'today-rule', scheme: 'dark', shots: [['quiet', []]] },
  { scenario: 'today-rule', scheme: 'light', shots: [['quiet-light', []]] },
  { scenario: 'today-shift', scheme: 'dark', shots: [['young', []]] },
  { scenario: 'month-end', scheme: 'dark', shots: [['month-end', []]] },
  { scenario: 'today-empty', scheme: 'dark', w: 1410, h: 990, shots: [['w1410', []], ['w1410-past', pick('2024-03-07')]] },
  { scenario: 'today-empty', scheme: 'dark', w: 1920, h: 1080, shots: [['w1920', []]] },
  { scenario: 'today-empty', scheme: 'dark', w: 1180, h: 820, shots: [['w1180', []]] },
  { scenario: 'today-empty', scheme: 'dark', w: 820, h: 1180, shots: [['tablet', []]] },
  { scenario: 'today-empty', scheme: 'dark', w: 390, h: 844, shots: [['phone', []]] },
  { scenario: 'today-empty', scheme: 'light', w: 390, h: 844, shots: [['phone-light', []]] },
];
const ZOOMS = ['cell-zoom', 'panel-zoom'];
const known = WALKS.reduce((a, w) => a.concat(w.shots.map((s) => s[0])), []).concat(ZOOMS);
const wanted = only ? only.split(',').map((s) => s.trim()).filter(Boolean) : known;
const unknown = wanted.filter((n) => known.indexOf(n) < 0);
if (unknown.length) { console.error('no such picture: ' + unknown.join(', ') + '\nknown: ' + known.join(', ')); process.exit(2); }

let failed = 0;
function walk(o, steps) {
  const argv = ['scripts/walk.cjs', '--app', app, '--page', page, '--scenario', o.scenario, '--scheme', o.scheme, '--w', String(o.w || 1440), '--h', String(o.h || 900),
    '--scale', String(o.scale || scale), '--lenient', '--out', out].concat(steps);
  try { return execFileSync('node', argv, { cwd: here, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); }
  catch (e) { const said = String(e.stdout || '') + String(e.stderr || ''); failed++; console.log('FAILED', o.scenario, o.scheme, said.split('\n').filter(Boolean).slice(-2).join(' | ').slice(0, 300)); return said; }
}
function report(said) {
  for (const line of said.split('\n')) {
    let m; try { m = JSON.parse(line); } catch (e) { continue; }
    if (m.shot) {
      const flags = [m.sideways ? 'SIDEWAYS ' + (m.past || []).join(' ') : '', m.errors && m.errors.length ? 'ERRORS ' + m.errors.slice(0, 2).join(' | ') : ''].filter(Boolean).join(' ');
      console.log(m.shot.padEnd(14), String(m.words).padStart(4) + ' words', 'sizes ' + (m.textSizes || []).join(','), 'weights ' + (m.weights || []).join(','), flags);
      if (flags) failed++;
    } else if (m.rect || m.clip) console.log((m.rect || m.clip).padEnd(14), '(cut out at twice the density)');
    else if (m.pageErrors) { console.log('page errors:', m.pageErrors.slice(0, 4).join(' | ')); failed++; }
  }
}

for (const w of WALKS) {
  const steps = [];
  w.shots.forEach(([name, lead]) => { if (wanted.indexOf(name) >= 0) steps.push(...lead, 'shot:' + name); });
  if (steps.length) report(walk(w, steps));
}

// The zooms: where the third and fourth weeks stand is measured in one window, then cut out of another at 2x.
if (wanted.some((n) => ZOOMS.indexOf(n) >= 0)) {
  const o = { scenario: 'today-empty', scheme: 'dark', scale: 2 };
  const steps = [];
  if (wanted.indexOf('cell-zoom') >= 0) {
    const measure = "eval:(() => { const cs = [...document.querySelectorAll('.ov-grid:not(.ov-bgrid) > [data-row=\"2\"], .ov-grid:not(.ov-bgrid) > [data-row=\"3\"]')].map((e) => e.getBoundingClientRect()).filter((r) => r.width);" +
      " if (!cs.length) return null; const x = Math.min(...cs.map((r) => r.left)) - 6, y = Math.min(...cs.map((r) => r.top)) - 6;" +
      " return [Math.max(0, Math.floor(x)), Math.max(0, Math.floor(y)), Math.ceil(Math.max(...cs.map((r) => r.right)) + 6 - Math.max(0, x)), Math.ceil(Math.max(...cs.map((r) => r.bottom)) + 6 - Math.max(0, y))].join(','); })()";
    let rect = null;
    for (const line of walk(Object.assign({}, o, { scale: 1 }), [measure]).split('\n')) { try { const m = JSON.parse(line); if (m.eval) rect = m.result; } catch (e) { /* not a line of ours */ } }
    if (rect) steps.push('rect:cell-zoom=' + rect); else { console.log('cell-zoom      FAILED: the calendar\'s third and fourth weeks were not found'); failed++; }
  }
  if (wanted.indexOf('panel-zoom') >= 0) steps.push('clip:panel-zoom=.ov-panel');
  if (steps.length) report(walk(o, steps));
}
console.log('page: ' + page + '   pictures in ' + path.resolve(out));
process.exitCode = failed ? 1 : 0;
