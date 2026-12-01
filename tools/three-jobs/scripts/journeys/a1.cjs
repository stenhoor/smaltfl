// A1 · Quick (#new-catalogue): Tue Mar 26, 09:00, a quiet morning. First a look at the month: a cell's hover card (the
// day's thumbnail, larger), then Tue Mar 19, which needed a look, and its learned test's picture (71 in 100). The engineer wants certificates about to run out
// told every day. A flow that does it is made already: New (N) › From the catalogue › Certificates, open, shows where
// it would sit (dashed, on the small pipeline) and what its first run gives › Add: the steps tick, the card turns
// solid, a toast › See it on the pipeline: its card among the others, and 42 outputs where there were 40.
//
//   node tools/three-jobs/scripts/journeys/a1.cjs [APP] [OUT]
const path = require('node:path');
const { session } = require('../vxkit.cjs');

(async () => {
  const app = process.argv[2] || path.join(__dirname, '../../app'), out = process.argv[3] || path.join(__dirname, '../../out');
  // The chapter at the bottom left: at the top left it would sit on the estate's name.
  const v = await session(app, { name: 'a1', scenario: 'new-catalogue', chapterAt: 'bl' });
  await v.chapter('A1 · Quick');
  await v.title('A new flow, from the catalogue', 'Tue Mar 26 · a flow made already, added in three taps');

  // 1. The landing page: nothing waits, so the panel opens on the month, today's line first.
  await v.say('A quiet morning: today went out on its own, every check passed.', 1);
  await v.ring('.ov-mline'); await v.wait(2400);

  // 2. Each day's cell is a thumbnail of its finding; pointing at one shows it larger.
  await v.unring();
  await v.say('Each cell is a small picture of what its day found. Pointing shows it larger.', 2);
  await v.hover('[data-act=day][data-day="2024-03-10"]', { after: 3000 });

  // 3. A day that needed a look: Tue Mar 19, a learned test told its rows apart (71 in 100, where a coin gets 50).
  await v.say('Tue Mar 19: a learned test told its rows from earlier days 71 times in 100. A coin gets 50.', 3);
  await v.tap('[data-act=note][data-day="2024-03-19"], [data-act=day][data-day="2024-03-19"]');
  await v.ring('.ov-panel [data-part=why]'); await v.wait(3400);

  // 4. New, with the key: three ways to start.
  await v.unring();
  await v.say('Now, certificates about to expire. N starts a new flow.', 4);
  await v.press('n'); await v.p.waitForSelector('.nw-ways');
  await v.ring('.nw-ways', 10); await v.wait(2000);

  // 5. Someone made one already: the catalogue.
  await v.say('Three ways in. Someone may have made this one already.', 5);
  await v.hover('[data-act=way][data-way=catalogue]', { after: 400 }); await v.wait(900);
  await v.tap('[data-act=way][data-way=catalogue]');
  await v.p.waitForSelector('.nw-cat-item[data-flow=certificates][data-open] .nw-fig');

  // 6. Where it would sit: dashed, reading two flows the estate has.
  const item = '.nw-cat-item[data-flow=certificates]';
  await v.say('Certificates. Dashed is where it would sit: it reads inventory and evidence feeds.', 6);
  await v.ring(`${item} .nw-cat-pics > .nw-fig:first-child`, 8); await v.wait(3200);

  // 7. What its first run gives.
  await v.say('Its first run gives 51 certificates expiring soon, and a count by issuer.', 7);
  await v.ring(`${item} .nw-cat-pics > .nw-fig:nth-child(2)`, 8);
  await v.hover(`${item} [data-tab=certs_by_issuer]`, { after: 600 }); await v.wait(2400);

  // 8. Add: the steps tick as they happen.
  await v.say('That’s the one. Add it, and watch it run its first day.', 8);
  await v.tap('[data-act=catalogue-add]');
  await v.ring(`${item} .nw-seq`, 6); await v.wait(2900);

  // 9. Added: the card is solid, the toast says two outputs more.
  await v.p.waitForSelector('[data-act=see-pipeline]');
  await v.say('Published. The dashed card is solid now, with two outputs more.', 9);
  await v.ring(`${item} .nw-cat-pics > .nw-fig:first-child`, 8); await v.wait(3000);

  // 10. On the pipeline, among the others.
  await v.unring();
  await v.say('On the pipeline it sits with the others, lit with the two it reads.', 10);
  await v.hover('[data-act=see-pipeline]', { after: 300 });
  await v.tap('[data-act=see-pipeline]');
  await v.p.waitForSelector('[data-node="flow:certificates"]');
  await v.ring('[data-node="flow:certificates"]', 6);
  await v.hover('[data-node="flow:certificates"] .pl-name', { after: 600 }); await v.wait(2000);

  // 11. The outputs: 42 now.
  await v.say('42 outputs went out today, where this morning there were 40.', 11);
  await v.ring('[data-node=_rest]', 6); await v.hover('[data-node=_rest]', { after: 600 }); await v.wait(2400);

  await v.unring(); await v.say('');
  await v.title('A new flow in three taps', 'Nothing to configure: it reads what the estate already has.', { stay: true });
  const r = await v.finish(out);
  console.log(r.mp4 || '(no video)', r.mb, 'MB', r.seconds, 's', 'steady', r.steady, r.errs.length ? 'ERRORS ' + r.errs.join(' | ') : 'no page errors');
  if (r.errs.length) process.exitCode = 1;
})().catch((e) => { console.error(e); process.exit(1); });
