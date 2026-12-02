// D1 · The first morning: Smalt Coffee & Tea starts from nothing (app/coffee/index.html, COFFEE.md).
// Eight files have arrived and nothing is taken in. The folder as a picture; one file opened as a picture of its
// shape; what to look at before trusting a file, in amber; Take it in; then the next morning, when a second file gives
// every source its bars. The first walkthrough of the second company: the page as it stands before anything is built
// on it with the owner.
const path = require('node:path');
const { session } = require('../vxkit.cjs');

(async () => {
  const app = path.join(__dirname, '../../app'), out = process.argv[3] || path.join(__dirname, '../../out');
  // (a window 1,000 px tall: the folder's ten rows stand whole, with no scrolling inside its box)
  const v = await session(app, { name: 'd1', scenario: 'start', page: 'coffee/index.html', h: 1000 });
  const read = (text) => Math.max(2000, Math.round(text.split(/\s+/).length / 4 * 1000));
  const say = async (text, n) => { await v.say(text, n); return read(text); };
  const tile = (file) => `[data-act=cf-tile][data-file="${file}"]`;

  await v.chapter('D1 · The first morning');
  await v.p.waitForSelector('.cf-cols .cf-col');
  await v.title('A new company, from nothing', 'Smalt Coffee & Tea · Thu Oct 2 · eight files, nothing taken in');

  // 1 · the headline: what has arrived
  let t = await say('Eight files arrived this morning. Nothing is taken in yet.', 1);
  await v.ring('.cf-headline'); await v.wait(t);

  // 2 · the folder: a row a source, a tile a file
  t = await say('The folder: a row a source, a tile a file, with its rows and when it came.', 2);
  await v.ring('.cf-folder'); await v.wait(900);
  await v.hover(tile('pos_hourly_2025-10-01.csv'), { after: 900 });
  await v.hover(tile('fx_rates_2025-10-01.csv'), { after: Math.max(900, t - 2700) });

  // 3 · amber: how a file is written, where that is not plain
  t = await say('Amber marks what to look at first: here, how four of the files are written.', 3);
  await v.ring('.cf-src[data-source="pos_europe"] .cf-chips'); await v.wait(1100);
  await v.ring('.cf-src[data-source="web_orders"] .cf-chips'); await v.wait(900);
  await v.ring('.cf-src[data-source="fx_rates"] .cf-chips'); await v.wait(Math.max(700, t - 2900));
  await v.unring();

  // 4 · one file, open as a picture of its shape
  t = await say('One file is open as a picture: every column drawn as what it holds.', 4);
  await v.ring('.cf-cols'); await v.wait(900);
  await v.unring();
  await v.hover('[data-act=cf-col][data-col="unit_price"]', { after: 1300 });
  await v.hover('[data-act=cf-col][data-col="timestamp"]', { after: Math.max(900, t - 3100) });

  // 5 · what names a row
  t = await say('Ticket and line name a row: 895 of 895. Both cards carry the key.', 5);
  await v.ring('.cf-keyline'); await v.wait(1200);
  await v.hover('[data-act=cf-col][data-col="ticket"]', { after: Math.max(900, t - 2000) });
  await v.unring();

  // 6 · another file: the European tills
  await v.tap(tile('pos_europe_2025-10-01.csv'), { ring: false, after: 500 });
  await v.p.waitForSelector('.cf-file-name');
  t = await say('The European tills: semicolons and decimal commas, said before anything reads it.', 6);
  await v.ring('.cf-fact-written'); await v.wait(t);
  await v.unring();

  // 7 · take it in
  t = await say('Take it in is one press. It is taken in, and not checked yet.', 7);
  await v.hover('[data-act=cf-take]', { after: 500 });
  await v.tap('[data-act=cf-take]', { ring: false, after: 700 });
  await v.ring('.cf-src[data-source="pos_europe"]'); await v.wait(Math.max(1200, t - 1900));
  await v.unring();

  // 8 · the next morning
  await v.hover('[data-act=demo-next]', { after: 400 });
  await v.tap('[data-act=demo-next]', { ring: false, after: 700 });
  await v.p.waitForSelector('.cf-tile .cf-tile-bar');
  t = await say('The next morning brings eight more. Each file now has a bar: its rows against its source’s largest.', 8);
  await v.ring('.cf-grid'); await v.wait(1400);
  await v.unring();
  await v.hover(tile('pos_apac_2025-10-02.csv'), { after: Math.max(1200, t - 2400) });

  await v.title('That is the first morning', 'Describing a source and the first flow are built from here, together.', { stay: true });
  const r = await v.finish(out);
  console.log(r.mp4, r.mb, 'MB', r.seconds, 's', 'steady', r.steady, r.errs.length ? 'ERRORS ' + r.errs.join(' | ') : 'no page errors');
})().catch((e) => { console.error(e); process.exit(1); });
