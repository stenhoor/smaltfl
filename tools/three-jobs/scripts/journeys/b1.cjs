// B1 · Quick (#today-empty): the engineer on call opens the product on Wed Mar 27 at 05:40. Access reviews arrived
// empty, so the day is paused. The panel shows it in pictures: the fall from Tuesday's 1,438 rows to none, ringed (and
// flipped to its spread and back); the strip of checks with the two written rules that held it; What waits, the reach
// to the ringed product with its held tables named, the dashboard's glyph on the three it reads; the choice drawn on the
// recommendation's line beside Decide. D opens the decision with Keep picked, one more press decides it, and the day's
// time line carries who decided.
//
// Recorded in the owner's window, 1410 by 990: from 940 px tall What waits names the held tables (parts/waits.js).
//
//   node tools/three-jobs/scripts/journeys/b1.cjs [APP] [OUT]
const path = require('node:path');
const { session } = require('../vxkit.cjs');

const WHY = '.ov-panel [data-part=why]';
const STRIP = `${WHY} [role=toolbar], ${WHY} .wa-strip`;            // the strip of checks (one tab stop)
const WAITS = '.ov-panel [data-part=waits]';
const CHOICE = '[data-part=choice], .ov-rec';                       // the choice drawn on the recommendation's line

(async () => {
  const app = process.argv[2] || path.join(__dirname, '../../app'), out = process.argv[3] || path.join(__dirname, '../../out');
  // The chapter at the bottom left: at the top left it would sit on the estate's name.
  const v = await session(app, { name: 'b1', scenario: 'today-empty', chapterAt: 'bl', w: 1410, h: 990 });
  const has = async (sel) => (await v.p.locator(sel).count()) > 0;
  await v.chapter('B1 · Quick');
  await v.title('A paused day, decided in two taps', 'Wed Mar 27, 05:40 · a file arrived empty');

  // 1. The headline: paused, and why.
  await v.say('Today is paused: access reviews arrived empty.', 1);
  await v.ring('.ov-headline'); await v.wait(2600);

  // 2. Why, as a picture: the fall from yesterday's point to none, ringed and measured.
  await v.say('1,438 rows yesterday, none today. The fall is ringed and measured.', 2);
  await v.ring(WHY); await v.wait(2800);

  // 3. The row count's other face: its spread, then back.
  if (await has('[data-act=why-view-spread]')) {
    await v.say('Flip to Spread: the usual days sit together, today’s zero far off.', 3);
    await v.tap('[data-act=why-view-spread]', { ring: false, after: 2200 });
    await v.tap('[data-act=why-view-time]', { ring: false, after: 600 });
  }

  // 4. The strip of checks: the two written rules that held it.
  await v.say('Two written rules held it: rows and scope. The learned tests had nothing to judge.', 4);
  await v.ring(STRIP, 6); await v.wait(3000);

  // 5. What waits: the reach to the product, its held tables named with what readers keep.
  // The caption is a plain literal so that captions.cjs lists it; the window above is tall enough for the names.
  if (!(await has(`${WAITS} .wd-nrow`))) throw new Error('b1: What waits names no held tables (it needs 940 px of height)');
  await v.say('Eleven outputs wait, five in the product. Three of them feed the dashboard, still on Tuesday.', 5);
  await v.ring(WAITS);
  await v.hover(`${WAITS} .wd-nrow`, { after: 2800 });

  // 6. The choice, drawn beside Decide.
  await v.say('Keep Tuesday’s 1,438 apps, or publish today’s none.', 6);
  await v.ring(CHOICE); await v.hover('[data-act=decide]', { after: 2300 });

  // 7. Decide, with the key: the recommended choice is picked already.
  await v.unring();
  await v.say('I decide with D. Keeping Tuesday is already picked.', 7);
  await v.press('d'); await v.p.waitForSelector('[data-act=decide-confirm]');
  await v.ring('[data-choice=keep]'); await v.wait(2200);

  // 8. The foot says what will happen before it does.
  await v.say('Before I press it, it says what happens: eleven outputs stay on Tuesday.', 8);
  await v.ring('.dc-will'); await v.hover('[data-act=decide-confirm]', { after: 300 }); await v.wait(2400);

  // Decided: the toast with Undo (no caption here: the caption's place is the toast's).
  await v.say('');
  await v.tap('[data-act=decide-confirm]', { ring: false });
  await v.p.waitForSelector('.toast');
  await v.ring('.toast'); await v.wait(2000);
  await v.p.waitForSelector('.toast', { state: 'detached', timeout: 2500 }).catch(() => {});

  // 9. Redrawn: nothing rose; the day's time line carries the decision, initials on its mark.
  await v.say('Readers keep Tuesday; nothing waits now. Who decided is the mark on the day’s time line.', 9);
  await v.ring('.ov-sofar'); await v.hover('.ov-fact', { after: 3000 });

  await v.unring();
  await v.title('Decided in two taps', 'Readers keep Tue Mar 26 until a corrected file arrives.', { stay: true });
  const r = await v.finish(out);
  console.log(r.mp4 || '(no video)', r.mb, 'MB', r.seconds, 's', 'steady', r.steady, r.errs.length ? 'ERRORS ' + r.errs.join(' | ') : 'no page errors');
  if (r.errs.length) process.exitCode = 1;
})().catch((e) => { console.error(e); process.exit(1); });
