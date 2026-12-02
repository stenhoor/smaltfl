// B2 · Detailed (#today-mislabel): the engineer on call, Mon Mar 11 at 08:00. Backups arrived with a third of its
// jobs saying PARTIAL, so a learned check paused the day. From the landing page: See why opens the day wide (the story
// beside the file's column); Open in Pipeline shows the hold, replayed; Back to the day, the check that held it opened
// on its numbers, then the rows; Decide in the story column, a fill from Sun Mar 10 with a reason. Two days later
// (a title card, State.advance() under it) the backup team sends Monday's file again: its story on the calendar,
// the two versions compared (477 rows differ, all in one column), the corrected file published.
//
//   node tools/three-jobs/scripts/journeys/b2.cjs [APP] [OUT]
const path = require('node:path');
const { session } = require('../vxkit.cjs');

(async () => {
  const app = process.argv[2] || path.join(__dirname, '../../app'), out = process.argv[3] || path.join(__dirname, '../../out');
  // The chapter at the bottom left: at the top left it would sit on the estate's name and the canvas's header.
  const v = await session(app, { name: 'b2', scenario: 'today-mislabel', chapterAt: 'bl' });
  const EV = '.ov-xday [data-part=evidence]';          // the open file's column of the expanded day
  await v.chapter('B2 · Detailed');
  await v.title('Finding what went wrong, and fixing it twice', 'Mon Mar 11, 08:00 · Backups looks wrong; first a fill, then the corrected file');

  // 1. The landing page: paused, and why.
  await v.say('Today is paused: Completed fell 30 points to 64%, and Partial rose to 33%.', 1);
  await v.ring('.ov-panel [data-part=why]'); await v.wait(3800);
  await v.hover('[data-act=hold-cause]', { after: 400 }); await v.wait(1600);

  // 2. See why: the day opens wide, its story and the file's column side by side.
  await v.unring();
  await v.say('See why opens the day wide: the story, and the Backups file beside it.', 2);
  await v.tap('[data-act=see-why]');
  await v.p.waitForSelector(EV + ' [data-sec=checks]');
  await v.ring(EV + ' [data-sec=checks]'); await v.wait(2600);

  // 3. The hold on the pipeline, from the expanded day.
  await v.unring();
  await v.say('I want to see what it holds back, so I open the day in Pipeline.', 3);
  await v.tap('.ov-xday [data-act=day-pipeline]');
  await v.p.waitForSelector('.pl-head'); await v.p.waitForSelector('#sh-panel [data-act=panel-tab]');
  await v.say('One file holds 11 of 40 outputs; the rose path runs to what waits.', 4);
  await v.ring('.pl-head'); await v.wait(2400);
  await v.hover('[data-node=backup_jobs]', { after: 300 }); await v.wait(1200);
  await v.hover('[data-act=stop-mark]', { after: 300 }); await v.wait(1600);
  await v.unring();
  await v.say('The other 29 went out as usual.', 5);
  await v.ring('[data-node=_rest]'); await v.hover('[data-node=_rest]', { after: 300 }); await v.wait(2200);

  // 4. Replay the morning.
  await v.unring();
  await v.say('Replay the morning, one step at a time.', 6);
  await v.press('r'); await v.p.waitForSelector('[data-act=replay-play]');
  await v.tap('[data-act=replay-play]', { after: 200 });
  await v.say('It arrived, stopped at its check, eleven outputs wait, and a decision is due.', 7);
  await v.ring('.pl-head'); await v.wait(7600);
  await v.unring();
  await v.press('Escape'); await v.wait(500);

  // 5. Back to the day (the browser's Back), and the check that held it, opened on its numbers.
  await v.p.evaluate(() => window.__vx.keys([{ t: 'Alt' }, { i: 'left' }]));   // the key a person presses; the page is sent back
  await v.p.evaluate(() => history.back());
  await v.p.waitForSelector(EV + ' [data-act=check][data-check=shares]');
  await v.tap(EV + ' [data-act=check][data-check=shares]', { after: 500 });
  await v.p.waitForSelector(EV + ' [data-act=check][data-check=shares][aria-expanded=true]');
  await v.say('Back on the day, its check opens on the numbers: 33% partial, where 0.4–1.5% is usual.', 8);
  await v.ring(EV + ' .evx-detail:not([hidden])'); await v.wait(3400);

  // 6. The rows themselves.
  await v.unring();
  await v.scrollTo(EV + ' [data-sec=rows]', { block: 'center' });
  await v.say('The rows: the last job says partial, the cell the finding is about.', 9);
  await v.ring(EV + ' td[data-mark=bad]'); await v.hover(EV + ' td[data-mark=bad]', { after: 300 }); await v.wait(2800);

  // 7. It is the export, not the backups: fill from Sunday, with the reason.
  await v.unring();
  await v.say('A third of backups can’t finish partly overnight. It’s the export, so I decide.', 10);
  await v.tap('.ov-xday [data-act=decide]');
  await v.p.waitForSelector('#sh-sheet [data-act=decide-confirm]');
  await v.say('Fill Monday from Sunday’s good rows, each one marked as filled.', 11);
  await v.tap('#sh-sheet [data-act=choice][data-choice="fill:2024-03-10"]', { after: 500 });
  await v.typeIn('#sh-sheet [data-act=reason]', 'A third of the backups can’t have finished partly: the export mislabelled them');
  await v.say('The reason goes on the record, and the foot says what will happen.', 12);
  await v.ring('#sh-sheet [data-act=decide-confirm]'); await v.wait(2600);

  // 8. Decided: the toast (no caption here: the caption's place is the toast's).
  await v.say('');
  await v.tap('#sh-sheet [data-act=decide-confirm]', { ring: false });
  await v.p.waitForSelector('.toast');
  await v.ring('.toast'); await v.wait(2400);
  await v.unring();
  await v.say('Decided: eleven outputs went out, filled from Sun Mar 10.', 13);
  await v.ring('.ov-xday .ov-say'); await v.wait(2800);

  // Back to the month: Monday stays the day picked (one day is current after the day closes), and its cell is ticked.
  await v.unring();
  await v.tap('[data-act=day-collapse]');
  const monday = '.ov-grid:not(.ov-bgrid) [data-act=day][data-day="2024-03-11"]';
  await v.p.waitForSelector(monday);
  await v.p.waitForSelector('.toast', { state: 'detached', timeout: 12000 });
  await v.say('Back on the month, Monday is ticked: decided.', 14);
  await v.ring(monday); await v.wait(2400);
  await v.unring();

  // 8. Two days later: the file sent again.
  await v.title('Two days later', 'Wed Mar 13 · the backup team sends Monday’s file again', {
    ms: 3400,
    during: () => v.p.evaluate(() => {
      for (let i = 0; i < 6; i++) {
        const a = window.State.advance(); if (!a) break;
        if (a.happened.some((x) => /sends Monday/.test(x.said))) break;
      }
    }),
  });

  // 9. The landing page then, on Monday (it waits again), and its time line opened to every step.
  await v.p.waitForSelector('[data-act=day][data-day="2024-03-11"]');
  await v.say('Wednesday morning: a corrected file for Monday waits for a decision.', 15);
  await v.ring('.ov-say'); await v.wait(2800);
  await v.unring();
  await v.tap('[data-act=story-steps]');
  await v.p.waitForSelector('.ov-sofar .k-timeline:not([hidden])');
  await v.scrollTo('.ov-sofar', { block: 'center' });
  await v.say('Monday’s time line: held, filled from Sunday, then sent again.', 16);
  await v.ring('.ov-sofar'); await v.wait(3600);

  // 10. Compare the two versions.
  await v.unring();
  await v.tap('[data-act=story-compare]');
  await v.p.waitForSelector('#sh-sheet [data-act=compare-publish]');
  await v.say('477 of 1,486 rows differ, all in one column.', 17);
  await v.ring('#sh-sheet .dc-diff'); await v.wait(2800);
  await v.unring();
  await v.say('Partial as first sent, completed as sent again: the export’s mistake, fixed.', 18);
  await v.ring('#sh-sheet .k-pair'); await v.wait(3200);

  // 11. Publish the corrected file.
  await v.unring();
  await v.say('Publish it, with the sender’s own words as the reason.', 19);
  await v.ring('#sh-sheet [data-act=compare-reason]'); await v.wait(2400);
  // The toast first, with no caption over it; then the story, redrawn, until the toast has gone.
  await v.say('');
  await v.tap('#sh-sheet [data-act=compare-publish]');
  await v.p.waitForSelector('#sh-sheet [data-act=compare-publish]', { state: 'detached' });
  await v.p.waitForSelector('.toast'); await v.ring('.toast'); await v.wait(2600);
  await v.ring('.ov-sofar');
  await v.p.waitForSelector('.toast', { state: 'detached', timeout: 12000 });
  await v.say('Corrected: Monday stands on its own rows, 47 hours after it arrived.', 20);
  await v.ring('.ov-sofar'); await v.wait(3000);
  await v.unring();
  await v.press('Escape');   // back to the default day: nothing waits, so the panel shows March
  await v.say('On the month, Monday’s cell reads 47 h: its rows reached readers two days late.', 21);
  await v.ring('[data-act=day][data-day="2024-03-11"]'); await v.wait(2800);

  await v.unring();
  await v.title('Held, filled, then corrected', 'Readers never saw the mislabelled rows, and the record shows every step.', { stay: true });
  const r = await v.finish(out);
  console.log(r.mp4 || '(no video)', r.mb, 'MB', r.seconds, 's', 'steady', r.steady, r.errs.length ? 'ERRORS ' + r.errs.join(' | ') : 'no page errors');
  if (r.errs.length) process.exitCode = 1;
})().catch((e) => { console.error(e); process.exit(1); });
