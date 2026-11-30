// B1 · Quick (#today-empty): the engineer on call opens the product on Wed Mar 27 at 05:40. Access reviews arrived
// empty, so the day is paused. The landing page says why in one line, D opens the decision with the recommended
// choice picked (keep Tue Mar 26), one more press decides it, and the page says what readers keep.
//
//   node tools/three-jobs/scripts/journeys/b1.cjs [APP] [OUT]
const path = require('node:path');
const { session } = require('../vxkit.cjs');

(async () => {
  const app = process.argv[2] || path.join(__dirname, '../../app'), out = process.argv[3] || path.join(__dirname, '../../out');
  // The chapter at the bottom left: at the top left it would sit on the estate's name.
  const v = await session(app, { name: 'b1', scenario: 'today-empty', chapterAt: 'bl' });
  await v.chapter('B1 · Quick');
  await v.title('A paused day, decided in two taps', 'Wed Mar 27, 05:40 · a file arrived empty');

  // 1. The landing page: paused, and why, in one line.
  await v.say('Today is paused, and one line says why: access reviews arrived empty.', 1);
  await v.ring('.ov-headline'); await v.wait(3400);

  // 2. The cause, in small: none of the usual rows.
  await v.say('Zero rows this morning, where every day before had well over a thousand.', 2);
  await v.ring('.ov-panel [data-part=why]'); await v.hover('[data-act=hold-cause]', { after: 600 }); await v.wait(2800);

  // 3. What waits, and what readers still see.
  await v.say('Eleven of forty outputs wait. Readers still see Tuesday, Mar 26.', 3);
  await v.ring('[data-act=hold-outputs]'); await v.hover('[data-act=hold-outputs] rect.ch-sq-w', { after: 600 }); await v.wait(2600);

  // 4. Decide, with the key: the recommended choice is picked already.
  await v.unring();
  await v.say('I decide with D. Keeping Tuesday’s rows is already picked.', 4);
  await v.press('d'); await v.p.waitForSelector('[data-act=decide-confirm]');
  await v.ring('[data-choice=keep]'); await v.wait(2600);

  // 5. Its picture: what readers get.
  await v.say('Readers keep Tuesday’s 1,438 apps; nothing goes out for today.', 5);
  await v.hover('[data-choice=keep] .k-choice-pic', { after: 300 }); await v.wait(2600);

  // 6. The foot says what will happen before it does.
  await v.say('Before I press it, it says what happens: eleven outputs stay on Tuesday.', 6);
  await v.ring('.dc-will'); await v.hover('[data-act=decide-confirm]', { after: 300 }); await v.wait(3000);

  // 7. Decided: the toast with Undo (no caption here: the caption's place is the toast's).
  await v.say('');
  await v.tap('[data-act=decide-confirm]', { ring: false });
  await v.p.waitForSelector('.toast');
  await v.ring('.toast'); await v.wait(2400);

  // 8. The page redrawn: who decided, when and why; nothing waits.
  await v.say('Redrawn: readers keep Tuesday, and who decided, when and why is on record.', 7);
  await v.ring('.ov-say'); await v.hover('.ov-fact', { after: 600 }); await v.wait(3400);

  await v.unring();
  await v.title('Decided in two taps', 'Readers keep Tue Mar 26 until a corrected file arrives.', { stay: true });
  const r = await v.finish(out);
  console.log(r.mp4 || '(no video)', r.mb, 'MB', r.seconds, 's', 'steady', r.steady, r.errs.length ? 'ERRORS ' + r.errs.join(' | ') : 'no page errors');
  if (r.errs.length) process.exitCode = 1;
})().catch((e) => { console.error(e); process.exit(1); });
