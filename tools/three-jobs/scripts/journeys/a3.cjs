// A3 · Something is off (#new-mismatch): an engineer builds a flow from three files on Tue Mar 26, and two things
// are wrong. Access reviews sends its key as AppID where the data model has app_id: the builder says so once, with
// the two names side by side and the 13 files that join on it, and one tap reads it as app_id. Then a proposed check
// is too tight: tried on the 55 days recorded it would have paused 6. The engineer leaves it, goes through Join and
// Output at speed, and runs the first day: paused by that check, nothing published. Back to the check, loosened to
// what its days support (0 of 55), run again: published.
//
//   node tools/three-jobs/scripts/journeys/a3.cjs [APP] [OUT]
const path = require('node:path');
const { session } = require('../vxkit.cjs');

(async () => {
  const app = process.argv[2] || path.join(__dirname, '../../app'), out = process.argv[3] || path.join(__dirname, '../../out');
  // The chapter at the bottom left: at the top left it would sit on the estate's name.
  const v = await session(app, { name: 'a3', scenario: 'new-mismatch', chapterAt: 'bl' });
  await v.chapter('A3 · Something is off');
  await v.title('Building a flow when something is off', 'Tue Mar 26 · a column under another name, and a check that is too tight');

  // 1. Landing: a calm day (the panel on the month, today's line first); start a new flow from files.
  await v.say('A calm day. I want a flow that follows up access reviews.', 1);
  await v.ring('.ov-mline'); await v.wait(2400);
  await v.unring();
  await v.hover('[data-act=new]', { after: 200 });
  await v.tap('[data-act=new]', { ring: false });
  await v.p.waitForSelector('[data-act=way][data-way=files]');
  await v.say('I start from the three files the teams send me.', 2);
  await v.tap('[data-act=way][data-way=files]');
  await v.p.waitForSelector('[data-act=offered-file]');
  for (const f of ['cmdb_apps', 'access_reviews', 'exceptions']) await v.tap(`[data-act=offered-file][data-file=${f}]`, { ring: false, after: 250 });
  await v.p.waitForSelector('[data-act=file-confirm][data-file=cmdb_apps]');

  // 2. The CMDB reads as expected; Access reviews is flagged before it is even opened.
  await v.say('The CMDB reads as it should. Access reviews already carries a warning.', 3);
  await v.ring('.nw-prop[data-file=access_reviews]'); await v.wait(2800);
  await v.unring();
  await v.tap('[data-act=file-confirm][data-file=cmdb_apps]');
  await v.p.waitForSelector('[data-act=read-as]');

  // 3. The mismatch, said once: the two names, and what joins on it.
  await v.say('Its key arrives as AppID, where the data model says app_id.', 4);
  await v.ring('.nw-mm .k-banner'); await v.wait(2600);
  await v.tap('[data-act=joins-on] > summary', { ring: false });
  await v.say('Thirteen other files join on app_id, so getting this right matters.', 5);
  await v.ring('[data-act=joins-on]'); await v.wait(2800);

  // 4. Read it as app_id; the last file is confirmed in one tap.
  await v.unring();
  await v.say('Same values, different spelling. I read AppID as app_id.', 6);
  await v.hover('[data-act=read-as]', { after: 400 }); await v.wait(1000);
  await v.tap('[data-act=read-as]', { ring: false });
  await v.p.waitForSelector('[data-act=file-yes][data-file=exceptions]');
  await v.ring('.nw-prop[data-file=access_reviews]'); await v.wait(1200);
  await v.unring();
  await v.tap('[data-act=file-yes][data-file=exceptions]');
  await v.tap('[data-act=step-next]');
  await v.p.waitForSelector('.nw-tight');

  // 5. Checks: one proposed check is too tight; its trial names the days.
  await v.say('One proposed check would have paused 6 of the last 55 days.', 7);
  await v.ring('.nw-tight'); await v.wait(2800);
  await v.hover('.nw-tight-day >> nth=5', { after: 300 }); await v.wait(1000);
  await v.unring();
  await v.say('I don’t quite believe it yet, so I leave it and go on.', 8);
  await v.hover('[data-act=step-next]', { after: 300 }); await v.wait(1400);
  await v.tap('[data-act=step-next]', { ring: false });

  // 6. Join and Output, at speed.
  await v.p.waitForSelector('[data-act=join-run]');
  await v.tap('[data-act=join-run]');
  await v.p.waitForSelector('.nw-join-match');
  await v.say('Access reviews joins the CMDB on app_id: every row matches.', 9);
  await v.ring('.nw-join-match'); await v.wait(2600);
  await v.unring();
  await v.tap('[data-act=step-next]');
  await v.p.waitForSelector('[data-act=output-name]');
  // The caption of the join would otherwise stand over the output being named: say what is happening, unnumbered.
  await v.say('Then the output: I name it, and keep only the reviews that failed.');
  await v.typeIn('[data-act=output-name]', 'overdue_access_reviews');
  await v.tap('[data-act=output-filter][data-filter="status=fail"]', { ring: false });
  await v.tap('[data-act=output-make]', { ring: false });
  await v.p.waitForSelector('.nw-out-fig');
  await v.say('The output publishes only the failed reviews: 57 today.', 10);
  await v.ring('.nw-out-fig'); await v.wait(2400);
  await v.unring();
  await v.tap('[data-act=step-next]');

  // 7. First day: paused by that check before anything ships.
  await v.p.waitForSelector('[data-act=run-first]');
  await v.say('Now the first day, on today’s files.', 11);
  await v.tap('[data-act=run-first]');
  await v.p.waitForSelector('[data-act=check-held]', { timeout: 20000 });
  await v.say('Paused: that check holds access reviews. Nothing is published.', 12);
  await v.ring('.nw-run-said'); await v.wait(3200);
  await v.say('Caught before the flow ever shipped: today sits just above that band.', 13);
  await v.ring('.nw-held'); await v.wait(3000);

  // 8. Back to the check, loosened to what its days support.
  await v.unring();
  await v.tap('[data-act=check-held]');
  await v.p.waitForSelector('[data-act=check-loosen]');
  await v.say('Back at the check, I loosen it to what its own history supports.', 14);
  await v.hover('[data-act=check-loosen]', { after: 500 }); await v.wait(1200);
  await v.say('');
  await v.tap('[data-act=check-loosen]', { ring: false });
  await v.ring('.nw-tight'); await v.wait(2400);   // the card redrawn, and the toast with Undo says the same
  await v.say('Tried again on the same 55 days: it would have paused none.', 15);
  await v.wait(3000);

  // 9. Run again: published.
  await v.unring();
  await v.tap('[data-act=step-jump]');
  await v.p.waitForSelector('[data-act=run-first]');
  await v.say('Run the first day again.', 16);
  await v.tap('[data-act=run-first]');
  await v.p.waitForSelector('.nw-run-pip[data-tone=ok]', { timeout: 20000 });
  await v.say('Published: every check passed, 57 overdue reviews in the output.', 17);
  await v.ring('.nw-run-said'); await v.wait(3200);

  await v.unring();
  await v.title('Two mistakes caught before the flow shipped', 'A column under another name, and a check tighter than its own history.', { stay: true });
  const r = await v.finish(out);
  console.log(r.mp4 || '(no video)', r.mb, 'MB', r.seconds, 's', 'steady', r.steady, r.errs.length ? 'ERRORS ' + r.errs.join(' | ') : 'no page errors');
  if (r.errs.length) process.exitCode = 1;
})().catch((e) => { console.error(e); process.exit(1); });
