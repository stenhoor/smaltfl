// C2, detailed: on Mon Apr 1 a leader asks "Why did coverage fall on the 28th?". From the landing page, the question
// asked as written, the answer as a picture with its reason on it, the day run both ways, who and why, copied as an
// image, then the change itself in the audit log.
const path = require('node:path');
const { session } = require('../vxkit.cjs');
(async () => {
  const app = process.argv[2] || path.join(__dirname, '../../app'), out = process.argv[3] || path.join(__dirname, '../../out');
  const v = await session(app, { name: 'c2', scenario: 'month-end' });
  const read = (words) => v.wait(Math.max(3200, words * 350));
  const ask = '.ask-a[data-answer="coverage-fell"]';

  await v.chapter('C2 · Detailed');
  await v.title('“Why did coverage fall on the 28th?”', 'Mon Apr 1 · a why, answered with its evidence');

  // 1 · the landing page: the score is on the panel's March tab
  await v.say('The panel’s March tab holds the month’s score.', 1);
  await v.tap('[data-act=side-month]', { after: 600 });
  await v.p.waitForSelector('.ov-panel[data-face=month] .ov-score');
  await v.say('March’s score held steady: 93.8, up 0.3 since the first.', 2);
  await v.ring('.ov-score'); await read(11);
  await v.hover('.ov-score .ov-chart', { dx: 60, dy: 90, after: 300 });
  await v.hover('.ov-score .ov-chart', { dx: 168, dy: 90, after: 2200 });
  await v.unring();
  await v.hover('[data-act="day"][data-day="2024-03-28"]', { after: 500 });
  await v.say('On the calendar, the 28th was a decided day: a fifteenth control arrived.', 3);
  await read(13);

  // 2 · ask it as it was asked
  await v.say('A leader asks why coverage fell on the 28th. I ask it the same way.', 4);
  await v.press('Control+k', { after: 500 });
  await v.type('Why did coverage fall on the 28th?', { after: 700 });
  await v.ring('[data-act="ask-question"][data-answer="coverage-fell"]', 4); await read(8);
  await v.unring();
  await v.press('Enter', { after: 900 });

  // 3 · the answer is a picture
  await v.say('Coverage over March: one step down on Thursday, with its reason written on it.', 5);
  await v.ring(ask + ' .ask-a-pic', 4); await read(14);
  await v.hover(ask + ' .ask-a-pic', { dx: 622, dy: 110, after: 1200 });
  await v.unring();

  // 4 · the sentence
  await v.say('It fell 8.3 points when a fifteenth control was declared. The score didn’t move.', 6);
  await v.ring(ask + ' .ask-a-said', 4); await read(14);
  await v.unring();

  // 5 · the same day, both ways
  await v.say('The same day run both ways: 99.1 without the new control, 90.8 with it.', 7);
  await v.ring(ask + ' .ask-ways', 6); await read(14);
  await v.unring();

  // 6 · who and why
  await v.say('Why, in the author’s words, and Sloane Marsden agreed five minutes later.', 8);
  const people = ask + ' .ask-a-part:not(:has(.ask-ways))';
  await v.ring(people, 6); await v.hover(people, { dx: 200, dy: 20, after: 200 }); await read(16);
  await v.unring();

  // 7 · copy the picture for the reply, then see the change on the record
  await v.say('The picture carries its own explanation, so it goes straight into my reply.', 9);
  await v.tap('[data-act="ask-copy-image"]', { after: 2400 });
  await v.say('For the full story, I open the change itself on the record.', 10);
  await v.tap('[data-act="ask-action"][data-action="see-change"]', { after: 1200 });
  await v.ring('.al-item[aria-current] .al-item-row', 4); await read(14);
  await v.unring();

  // 8 · what the author expected
  await v.say('They expected exactly this: coverage down about eight points, the score unchanged.', 11);
  await v.ring('.al-item[aria-current] .al-note', 6); await read(13);
  await v.unring();
  await v.say('');

  await v.title('A new control was declared; nothing got worse', 'The chart carries its own explanation, and the record has who and why', { stay: true });
  const r = await v.finish(out);
  console.log(r.mp4, r.mb, 'MB', r.seconds, 's', 'steady', r.steady, r.errs.length ? 'ERRORS ' + r.errs.join(' | ') : 'no page errors');
})().catch((e) => { console.error(e); process.exit(1); });
