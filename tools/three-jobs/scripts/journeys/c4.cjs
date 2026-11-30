// C4, is the number right? Wed Mar 27: a leader writes "Access reviews shows nothing. Did everyone fail?".
// The engineer asks the same question in Search or ask, reads the answer (no: the file arrived empty, readers keep
// Tuesday), opens the file to see that no rows arrived, and copies the brief as text for the reply.
const path = require('node:path');
const { session } = require('../vxkit.cjs');
(async () => {
  const app = path.join(__dirname, '../../app'), out = process.argv[3] || path.join(__dirname, '../../out');
  const v = await session(app, { name: 'c4', scenario: 'today-empty' });
  const panel = '#sh-panel';
  await v.chapter('C4 · Is the number right?');
  await v.title('“Access reviews shows nothing. Did everyone fail?”', 'Wed Mar 27 · a leader asks, the engineer checks the number');

  await v.say('Today is paused: the Access reviews file arrived empty this morning.', 1);
  await v.ring('#ov-headline'); await v.wait(3200);

  await v.unring(); await v.press('Control+k', { after: 400 });
  await v.say('A leader asks if everyone failed. I ask the same question here.', 2);
  await v.type('access reviews shows nothing');
  const row = '[data-act=ask-question][data-answer=did-everyone-fail]';
  await v.ring(row, 4); await v.hover(row, { after: 900 });
  await v.press('Enter', { after: 900 }); await v.unring();

  await v.say('No. The file has 0 rows, where 1,433 to 1,437 are usual.', 3);
  await v.ring('.ask-a-pic .ch', 4); await v.wait(3400);
  await v.say('Pass 0, fail 0: nobody failed, there are simply no rows.', 4);
  await v.ring('.ask-a .k-facts', 6); await v.wait(3000);

  await v.say('Meanwhile readers still see Tuesday’s 1,438 rows, not a zero.', 5);
  await v.ring('.ask-a-said', 6); await v.wait(2600);
  await v.ring('.ask-month', 6);
  await v.hover('.ask-month .ch-strip', { dx: 218, dy: 12, after: 900 });
  await v.say('This month only today is held. Sun Mar 10 was merely unusual.', 6);
  await v.wait(2600);

  await v.say('To be sure, I open the file itself and look at its rows.', 7);
  await v.unring(); await v.tap('[data-act=ask-action][data-action=open-file]', { after: 900 });
  await v.hover(`${panel} [data-act=panel-tab][data-tab=data]`, { after: 300 });
  await v.tap(`${panel} [data-act=panel-tab][data-tab=data]`, { ring: false, after: 700 });
  await v.scrollTo(`${panel} .pn-none`, { after: 400 });
  await v.say('No rows arrived today. Tuesday’s rows, what readers see, sit just above.', 8);
  await v.ring(`${panel} .pn-none`, 8); await v.wait(3400);

  await v.unring(); await v.tap(`${panel} [data-act=brief]`, { after: 900 });
  await v.say('The day’s brief puts the cause first, ready for my reply.', 9);
  await v.ring('.sp-share-frame', 4); await v.wait(3000);
  await v.hover('[data-act=share-text]', { after: 300 });
  await v.tap('[data-act=share-text]', { ring: false, after: 500 });
  await v.say('Copied as text. It goes straight back to the leader.', 10);
  await v.ring('.sp-share-text', 6); await v.wait(2800);
  await v.unring();

  await v.title('The number was never wrong', 'An empty file is held, not published as zero.', { stay: true });
  const r = await v.finish(out);
  console.log(r.mp4, r.mb, 'MB', r.seconds, 's', 'steady', r.steady, r.errs.length ? 'ERRORS ' + r.errs.join(' | ') : 'no page errors');
})().catch((e) => { console.error(e); process.exit(1); });
