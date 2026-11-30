// C3 · Into the data: Mon Apr 1, a leader asks "Which unit drags the score, and which applications?".
// From the landing page's score, down Outputs' Posture a step at a time (segment, control, application, the row of
// the evidence file), into the file's panel, and back up by the trail and by the browser's Back.
const path = require('node:path');
const { session } = require('../vxkit.cjs');

(async () => {
  const app = path.join(__dirname, '../../app'), out = process.argv[3] || path.join(__dirname, '../../out');
  const v = await session(app, { name: 'c3', scenario: 'month-end', chapterAt: 'bl' });
  // a caption's reading time: a second for every three to four words, never under three
  const read = (text) => Math.max(3000, Math.round(text.split(/\s+/).length * 420));
  const say = async (text, n) => { await v.say(text, n); return read(text); };
  const rest = (t, spent) => v.wait(Math.max(700, t - spent));

  await v.chapter('C3 · Into the data');
  await v.title('“Which unit drags the score, and which applications?”', 'Mon Apr 1 · from a score down to a row', { ms: 4200 });

  // 1 · the landing page: the score, and the question
  await v.tap('[data-act=side-month]', { after: 600 });      // the score is on the panel's March side
  await v.p.waitForSelector('.ov-panel[data-face=month] .ov-score');
  let t = await say('The group scores 93.8 this month. Who drags it down?', 1);
  await v.ring('.ov-score'); await v.wait(t);
  await v.hover('[data-act=score]', { after: 700 });
  await v.tap('[data-act=score]', { ring: false });
  await v.p.waitForSelector('.out-col[data-step=group] [data-act=segment]');
  await v.glide('[data-act=segment][data-segment=SEG-1]');      // off the matrix the pointer landed on

  // 2 · Posture: five segments, the lowest first, each with its change
  t = await say('Five segments, the lowest first. Retail Banking sits at 92.9.', 2);
  await v.ring('.out-col[data-step=group]'); await v.wait(1200);
  await v.hover('[data-act=segment][data-segment=SEG-1]', { after: 1600 });
  await v.hover('[data-act=segment][data-segment=SEG-2]', { after: 1400 });
  await v.hover('[data-act=segment][data-segment=SEG-1]', { after: 900 });
  await rest(t, 5600);

  // 3 · Retail Banking: its units and the controls it fails most
  await v.tap('[data-act=segment][data-segment=SEG-1]');
  await v.p.waitForSelector('.out-col[data-step=segment] .out-bars');
  t = await say('Retail Banking opens: four units, the lowest first, then its failing controls.', 3);
  await v.ring('.out-col[data-step=segment] .out-part >> nth=0'); await v.wait(1200);
  await v.hover('.out-col[data-step=segment] [data-act=unit] >> nth=0', { after: 1600 });
  await rest(t, 3400);

  // 4 · Central logging leads
  t = await say('Central logging fails most: 69 of its applications.', 4);
  await v.ring('[data-act=control][data-control=logging]', 6); await v.wait(1000);
  await v.hover('[data-act=control][data-control=logging]', { after: 900 });
  await rest(t, 2600);
  await v.tap('[data-act=control][data-control=logging]', { ring: false });
  await v.p.waitForSelector('.out-col[data-step=control] [data-act=application]');

  // 5 · the applications failing it
  t = await say('The first four of 69, tier 1 first. pine-ledger scores lowest.', 5);
  await v.ring('.out-col[data-step=control]'); await v.wait(1200);
  await v.hover('[data-act=application][data-app=APP-0768]', { after: 1000 });
  await v.hover('[data-act=application][data-app=APP-2117]', { after: 900 });
  await v.hover('[data-act=application][data-app=APP-0768]', { after: 700 });
  await rest(t, 3800);
  await v.tap('[data-act=application][data-app=APP-0768]', { ring: false });
  await v.p.waitForSelector('.out-col[data-step=app] .out-ev');

  // 6 · the row of the evidence file behind it
  t = await say('Behind it, its row in the Logging file. The status says fail.', 6);
  await v.ring('.out-col[data-step=app] .out-ev'); await v.wait(1200);
  await v.hover('.out-ev [data-fail] dt', { after: 1400 });
  await rest(t, 3400);

  // 7 · the file itself, in the panel an engineer diagnoses with
  t = await say('Open the file: the same panel an engineer diagnoses with.', 7);
  await v.hover('[data-act=open-evidence]', { after: 500 });
  await v.tap('[data-act=open-evidence]', { ring: false });
  await v.p.waitForSelector('#sh-panel .k-sec');
  await v.glide('#sh-panel', { dx: 200, dy: 330 }); await v.wait(500);
  await v.ring('#sh-panel'); await rest(t, 2500);

  // 8 · is the data fine? the share failing against its usual
  t = await say('Fail is 13%, inside its usual share: real failures, not bad data.', 8);
  await v.ring('#sh-panel .k-sec:has-text("Status, Sun Mar 31") >> nth=-1'); await v.wait(800);
  await v.hover('#sh-panel .k-sec:has-text("Status, Sun Mar 31") >> nth=-1', { dx: 120, dy: 125, after: 1000 });
  await rest(t + 1200, 1800);

  // 9 · the trail steps back up
  await v.unring();
  await v.press('Escape', { after: 500 });
  t = await say('The trail at the top climbs back up, one step at a time.', 9);
  await v.ring('nav.out-crumbs'); await v.wait(1400);
  await v.unring();
  await v.hover('[data-act=crumb][data-step=group]', { after: 700 });
  await v.tap('[data-act=crumb][data-step=group]');
  await rest(t, 3000);

  // 10 · the browser's Back returns to the row
  t = await say('And the browser’s Back returns straight to the application.', 10);
  await v.wait(900);
  await v.p.evaluate(() => window.__vx.keys([{ t: 'Alt' }, { i: 'left' }]));   // the key a person presses; the page is sent back
  await v.wait(300);
  await v.p.evaluate(() => history.back());
  await v.p.waitForSelector('.out-col[data-step=app] .out-ev');
  await v.ring('.out-col[data-step=app]'); await rest(t + 800, 1200);

  await v.unring(); await v.say('');
  await v.title('From a score to a row in four steps', 'Every number opens what it is made of.', { stay: true, ms: 5000 });
  const r = await v.finish(out);
  console.log(r.mp4, r.mb, 'MB', r.seconds, 's', 'steady', r.steady, r.errs.length ? 'ERRORS ' + r.errs.join(' | ') : 'no page errors');
})().catch((e) => { console.error(e); process.exit(1); });
