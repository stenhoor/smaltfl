// C1 · Quick: Mon Apr 1, a leader asks "Can I quote March's number?". On the way, the theme swapped once from the user
// menu (Verdigris) and back to Cobalt.
// From the landing page (one day of March still waits) to the status page: the answer first, the number that can be
// quoted with the two things to say with it, a bar a day and what was done, then Share › Copy link. The link opens
// this same status page (status.js's ?status=YYYY-MM), so the page itself is what is sent.
const path = require('node:path');
const { session } = require('../vxkit.cjs');

(async () => {
  const app = path.join(__dirname, '../../app'), out = process.argv[3] || path.join(__dirname, '../../out');
  const v = await session(app, { name: 'c1', scenario: 'month-end' });
  const read = (text) => Math.max(2000, Math.round(text.split(/\s+/).length / 4 * 1000));
  const say = async (text, n) => { await v.say(text, n); return read(text); };

  await v.chapter('C1 · Quick');
  await v.title('“Can I quote March’s number?”', 'Mon Apr 1 · a question from leadership, answered in two taps');

  // 1 · the landing page: March is over, but one day still waits
  let t = await say('March is over, but Wed Mar 27 still waits for a decision.', 1);
  await v.ring('#ov-headline'); await v.wait(1400);
  await v.hover('[data-act=day][data-day="2024-03-27"]', { after: Math.max(600, t - 1400) });

  // 2 · themes: the user menu swaps the page's colours, once, and back (the menu stays open on a theme)
  if (await v.p.locator('[data-act=who-menu]').count()) {
    t = await say('Not keen on the blue? The user menu swaps the theme. Verdigris, then back.', 2);
    await v.tap('[data-act=who-menu]', { ring: false, after: 400 });
    await v.p.waitForSelector('[data-item=palette-verdigris]');
    await v.tap('[data-item=palette-verdigris]', { ring: false, after: Math.max(2200, t - 1800) });
    await v.tap('[data-item=palette-cobalt]', { ring: false, after: 700 });
    await v.press('Escape', { after: 400 });
  }
  await v.hover('[data-act=status]', { after: 500 });
  await v.tap('[data-act=status]', { ring: false, after: 500 });
  await v.p.waitForSelector('.sp-quote');

  // 3 · the status page: the answer first
  t = await say('The status page answers first: one day paused, 30 of 31 published.', 3);
  await v.ring('.sp-top'); await v.wait(t);

  // 4 · the number to quote, and what to say with it
  t = await say('So yes: quote 93.8, as published Sun Mar 31, with these two notes.', 4);
  await v.ring('.sp-quote'); await v.wait(1200);
  await v.hover('.sp-quote .sp-cav:nth-child(1)', { after: 900 });
  await v.hover('.sp-quote .sp-cav:nth-child(2)', { after: Math.max(600, t - 2100) });
  await v.unring();

  // 5 · a bar a day, and what was done about each day that needed someone
  await v.glide('.sp-top', { dx: 690, dy: 60 }); await v.wait(200);   // off the page's controls, before and after the scroll
  await v.p.evaluate(() => {          // scroll as a wheel would, so the bar a day sits just under the bar at the top
    const m = document.querySelector('.sp-month');
    let s = m.parentElement; while (s && !(s.scrollHeight > s.clientHeight && /auto|scroll/.test(getComputedStyle(s).overflowY))) s = s.parentElement;
    (s || window).scrollBy({ top: m.getBoundingClientRect().top - 84, behavior: 'smooth' });
  });
  await v.wait(900);
  t = await say('Every day has a bar, and each one that needed someone says what was done.', 5);
  await v.ring('.sp-month'); await v.wait(900);
  await v.hover('.sp-note[data-day="2024-03-27"]', { after: 1000 });
  await v.ring('.sp-done-list'); await v.wait(600);
  await v.hover('.sp-done-row[data-day="2024-03-28"]', { after: Math.max(1400, t - 2500) });
  await v.unring();

  // 6 · share: the page itself is what is sent
  await v.hover('[data-act=share]', { after: 400 });
  await v.tap('[data-act=share]', { ring: false, after: 600 });
  await v.p.waitForSelector('[data-act=share-link]');
  t = await say('No write-up needed: the link opens this same page for them.', 6);
  await v.ring('.sp-share-top'); await v.wait(Math.max(1200, t - 1600));
  await v.tap('[data-act=share-link]', { after: 1400 });

  await v.title('Answered in two taps', 'The status page is the answer, and it is what you send.', { stay: true });
  const r = await v.finish(out);
  console.log(r.mp4, r.mb, 'MB', r.seconds, 's', 'steady', r.steady, r.errs.length ? 'ERRORS ' + r.errs.join(' | ') : 'no page errors');
})().catch((e) => { console.error(e); process.exit(1); });
