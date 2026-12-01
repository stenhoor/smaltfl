// B3 · The data is fine (#today-shift): the engineer on call opens the product on Tue Mar 5 at 08:25. A learned check
// held the day because Logging's mix of pipelines moved, but the move is real: the log pipelines went to the cloud
// overnight, and someone wrote it down. They publish the day as is, with the reason; the next morning it pauses
// again, so the owner accepts the new level from the file's checks; on Thursday the day goes out with no pause.
//
//   node tools/three-jobs/scripts/journeys/b3.cjs [APP] [OUT]
const path = require('node:path');
const { session } = require('../vxkit.cjs');

(async () => {
  const app = process.argv[2] || path.join(__dirname, '../../app'), out = process.argv[3] || path.join(__dirname, '../../out');
  // The chapter at the bottom left: at the top left it would sit on the estate's name.
  const v = await session(app, { name: 'b3', scenario: 'today-shift', chapterAt: 'bl' });
  const panel = (sel) => '#sh-panel ' + sel;
  /** Close the panel with its own X, and move a day on: the time jump, done while a title card hides the page. */
  const nextDay = async () => {
    const x = v.p.locator(panel('[data-act=panel-close]'));
    if (await x.count()) await x.first().click();
    // The page stays on the day just decided (chosen); a new morning opens on its own default day again.
    await v.p.evaluate(() => { State.advance(); App.go('overview', {}, { replace: true }); });
    await v.p.waitForTimeout(500);
  };

  await v.chapter('B3 · The data is fine');
  await v.title('When the data is fine', 'Tue Mar 5, 08:25 · a learned check held the day; the business had changed');

  // 1. The landing page: paused, and why.
  await v.say('Today is paused: in the Logging file, log-dc fell 35 points and log-east rose 20.', 1);
  await v.ring('.ov-panel [data-part=why]'); await v.wait(3600);

  // 2. What was going on is written down where the eye already is, and on the calendar.
  await v.say('Someone wrote down what was going on: log pipelines move to the cloud.', 2);
  await v.ring('.ov-going'); await v.hover('.ov-going', { after: 900 }); await v.wait(2600);
  await v.unring();
  await v.hover('[data-act=day][data-day="2024-03-05"]', { after: 900 }); await v.wait(1600);

  // 3. The cause's card opens the file.
  await v.say('The Logging file shows the move, pipeline by pipeline.', 3);
  await v.tap('[data-act=hold-cause]'); await v.p.waitForSelector(panel('.pn-pic'));

  // 4. Two bars a pipeline: the day against its usual.
  await v.say('Data centres fell to 8.2% from about 43%; east and west took the rest.', 4);
  await v.ring(panel('.pn-pic')); await v.hover(panel('.pn-pic'), { after: 300 }); await v.wait(3200);

  // 5. Why it stopped: a check that learned the old mix.
  await v.say('The data is right. The check only knows the old mix, so it stopped.', 5);
  await v.ring(panel('.k-facts li:has-text("Stopped by")')); await v.wait(3000);

  // 6. Publish as is.
  await v.say('So I publish as is: readers get the file as it arrived.', 6);
  await v.tap(panel('[data-act=choice][data-choice=asis]'), { after: 900 });

  // 7. The reason, for the record.
  await v.say('The reason goes on the record: the migration was planned.', 7);
  await v.typeIn(panel('[data-act=reason]'), 'The migration was planned: the change is real');

  // 8. What it will do, said before the press.
  await v.say('Before I press it: eleven outputs go out with the file as it arrived.', 8);
  await v.ring(panel('.dc-will')); await v.hover(panel('[data-act=decide-confirm]'), { after: 300 }); await v.wait(3000);

  // The toast with Undo (no caption: the caption's place is the toast's).
  await v.say('');
  await v.tap(panel('[data-act=decide-confirm]'), { ring: false });
  await v.p.waitForSelector('.toast');
  await v.ring('.toast'); await v.wait(2400);
  // The page redrawn under it; the caption waits for the toast to go, since both sit at the bottom centre.
  await v.ring('.ov-sofar'); await v.hover('.ov-fact', { after: 600 });
  await v.p.waitForSelector('.toast', { state: 'detached', timeout: 9000 }).catch(() => {});

  // 9. Redrawn: decided; who did it is the time line's last mark.
  await v.say('Published as is: readers see today. The decision is the last mark on the day’s time line.', 9);
  await v.wait(3000);

  await v.unring(); await v.say('');
  await v.title('The next morning', 'Wed Mar 6', { during: nextDay });

  // 10. It pauses again.
  await v.say('Wednesday pauses again: the check still expects the old mix.', 10);
  await v.ring('.ov-headline'); await v.wait(3000);

  // 11. The file's checks.
  await v.say('This time I go to the file’s checks and accept the new level.', 11);
  await v.tap('[data-act=hold-cause]'); await v.p.waitForSelector(panel('[data-act=panel-tab][data-tab=checks]'));
  await v.tap(panel('[data-act=panel-tab][data-tab=checks]'));

  // 12. The check that held, in words with its limit.
  await v.say('It holds a day when a quarter of rows move. Here 35% did.', 12);
  await v.ring(panel('.pn-ev:has-text("25% of the rows")')); await v.wait(3000);

  // 13. Accept the new level: only the owner may.
  await v.say('Only the flow’s owner may accept a new level, and that is me.', 13);
  await v.tap(panel('[data-act=accept-level]')); await v.p.waitForSelector('[data-act=accept-confirm]');
  await v.ring('.k-sheet-head'); await v.wait(2200);

  // 14. Has this happened before: yesterday, the same way.
  await v.say('It remembers yesterday was held the same way, and published as is.', 14);
  await v.ring('.k-sheet .k-facts li:has-text("held the same way")'); await v.wait(3200);

  // 15. The reason, and what accepting will do.
  await v.say('Why: the migration is done. From today, this mix is the usual.', 15);
  await v.typeIn('[data-act=accept-reason]', 'The migration is done');
  await v.ring('.k-sheet .dc-will'); await v.hover('[data-act=accept-confirm]', { after: 300 }); await v.wait(2400);

  await v.say('');
  await v.tap('[data-act=accept-confirm]', { ring: false });
  await v.p.waitForSelector('.toast');
  await v.ring('.toast'); await v.wait(2600);

  await v.unring();
  await v.title('The day after', 'Thu Mar 7', { during: nextDay });

  // 16. Thursday: no pause.
  // Nothing waits, so the panel opens on March, today's line first.
  await v.say('Thursday went out with no pause: nothing waits, nothing to decide.', 16);
  await v.ring('.ov-mline'); await v.wait(3000);

  // 17. Said honestly: one table downstream still shows the move, unusual and published.
  await v.say('Its cell shows why: one table downstream still has the move, marked unusual and published.', 17);
  await v.ring('[data-act=day][data-day="2024-03-07"]'); await v.hover('[data-act=day][data-day="2024-03-07"]', { after: 900 }); await v.wait(3200);

  await v.unring();
  await v.title('A real change: published, then learned', 'Publish as is for the day. Accept the new level, and the next day goes out with no pause.', { stay: true });
  const r = await v.finish(out);
  console.log(r.mp4 || '(no video)', r.mb, 'MB', r.seconds, 's', 'steady', r.steady, r.errs.length ? 'ERRORS ' + r.errs.join(' | ') : 'no page errors');
  if (r.errs.length) process.exitCode = 1;
})().catch((e) => { console.error(e); process.exit(1); });
