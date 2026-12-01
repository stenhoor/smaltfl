// site-shots.cjs: take the pictures the presenting page shows (site/shots/), from the prototype as it is now, in light
// and in dark, at twice the window's pixels. Each is a walk of scripts/walk.cjs.
//
//   node scripts/site-shots.cjs
//
// home-<scheme>.png is the whole window on the landing page; the four change-…-<scheme>.png are parts of a window,
// cut so that what they show stays readable at the page's column width; the look-…-<scheme>.png are what the latest
// pass on a page shows beside its before and now (a page as an earlier pass left it is kept in site/before/).
const path = require('node:path'), fs = require('node:fs'), { execFileSync } = require('node:child_process');
const here = path.join(__dirname, '..'), out = path.join(here, 'site/shots');
fs.mkdirSync(out, { recursive: true });

// [scenario, steps]: NAME in a step is given its scheme.
const WALKS = [
  ['today-empty', ['shot:home-NAME']],
  ['today-empty', ["eval:void App.go('pipeline', { date: '2024-03-27' })", 'wait:900', 'rect:change-pipeline-NAME=232,8,1200,884']],
  ['month-end', ['hover:[data-act=day][data-day="2024-03-21"]', 'wait:700', 'rect:change-calendar-NAME=248,116,656,646']],     // a day in mid-month, so its card stands inside the cut
  ['today-empty', ["eval:void App.run('ask')", 'wait:600', 'rect:change-explore-NAME=380,106,680,660']],
  ['month-end', ["eval:void App.go('status', {})", 'wait:900', 'rect:change-status-NAME=340,64,980,790']],
  // the overview's third pass, its look (content.passes): the join up close, a past day, a quiet morning, the decision
  // sheet, a phone. The second pass's own pictures are kept in site/before/, as that pass left the page.
  ['today-empty', ['rect:look-join-NAME=420,64,740,812']],
  ['today-empty', ["click:[data-act=day][data-day='2024-03-11']", 'wait:800', 'hover:.ov-mname', 'wait:300', 'shot:look-past-NAME']],
  ['today-rule', ['shot:look-quiet-NAME']],
  ['today-empty', ['click:[data-act=decide]', 'wait:800', 'shot:look-decide-NAME']],
  ['today-empty', ['size:390x844', 'wait:700', 'shot:look-phone-NAME']],
];
for (const scheme of ['light', 'dark']) {
  for (const [scenario, steps] of WALKS) {
    const args = ['scripts/walk.cjs', '--scenario', scenario, '--scheme', scheme, '--scale', '2', '--out', out].concat(steps.map((s) => s.replace('NAME', scheme)));
    const said = execFileSync('node', args, { cwd: here, encoding: 'utf8' });
    const errors = /"errors":\[[^\]]+\]/.exec(said);
    if (errors) { console.error(scenario, scheme, errors[0]); process.exitCode = 1; }
  }
}
for (const f of fs.readdirSync(out).sort()) console.log(f, Math.round(fs.statSync(path.join(out, f)).size / 1024) + ' KB');
