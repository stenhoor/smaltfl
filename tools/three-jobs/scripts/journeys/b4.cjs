// B4 · The rule should change: Fri Mar 22, the control board's standard holds WAF at a tenth, not 15%.
// Landing (a quiet day) › Search or ask "waf" › the day opens wide on the file › its Values check, opened on its band › Change › tried on the last 14 days at 10% and 3% ›
// from Mon Mar 25, the standard changed, why › recorded › the band says what applies › back to the month: the calendar's flag and the month's flag tile on Mon 25.
const path = require('node:path');
const { session } = require('../vxkit.cjs');

const RULE = 'waf/status/band=fail';
const SHEET = '.dc-sheet';
const EV = '.ov-xday [data-part=evidence]';                    // the open file's column of the expanded day
const BAND = `${EV} .pn-band:has([data-rule="${RULE}"])`;

(async () => {
  const app = process.argv[2] || path.join(__dirname, '../../app'), out = process.argv[3] || path.join(__dirname, '../../out');
  const v = await session(app, { name: 'b4', scenario: 'today-rule' });
  const p = v.p;

  /** Drag the limit's slider to a value, as a hand would: thumb, press, glide, let go. */
  const dragTo = async (value) => {
    const s = `${SHEET} [data-act=rule-slider]`;
    const bb = await v.box(s);
    const max = +(await v.loc(s).getAttribute('max')), at = (x) => 8 + (bb.width - 16) * x / max;
    const now = +(await v.loc(s).inputValue());
    await v.glide(s, { dx: at(now), dy: bb.height / 2 }); await v.wait(250);
    await p.mouse.down(); await v.wait(120);
    await v.glide(s, { dx: at(value), dy: bb.height / 2, ms: 1100 }); await v.wait(120);
    await p.mouse.up();
  };

  await v.chapter('B4 · The rule should change');
  await v.title('When the rule should change', 'Fri Mar 22 · the control board’s standard: hold WAF at a tenth, not 15%');

  // 1 · A quiet Friday.
  await v.say('A quiet Friday: every file arrived and nothing waits for us.', 1);
  await v.ring('.ov-mline', 10);                    // a quiet day: the panel opens on the month, today's line first
  await v.wait(3200); await v.unring();

  // 2 · Search for WAF.
  await v.say('The control board tightened WAF’s standard. Let’s find its rule.', 2);
  await v.hover('[data-act=ask]', { after: 900 });
  await v.press('Control+k', { after: 500 });
  await v.type('waf', { after: 900 });
  await v.ring(`[data-act=ask-row][data-kind=rule]:has-text("Fail between")`, 4);
  await v.hover(`[data-act=ask-row][data-kind=rule]:has-text("Fail between")`, { dx: 560, after: 2200 });
  await v.unring();
  await v.say('The file and its rule both come up. Open the file.', 3);
  await v.tap('[data-act=ask-row][data-kind=file][data-id=waf]', { after: 900 });
  await p.waitForSelector(`${EV} [data-act=check][data-check=values]`);

  // 3 · Its Values check, opened on its band.
  await v.tap(`${EV} [data-act=check][data-check=values]`, { after: 700 });
  await v.say('Its band: fail is 3.8% today, and a day holds when more than 15% of apps fail.', 4);
  await v.ring(BAND, 6); await v.wait(3400);
  await v.unring();
  await v.tap(`${BAND} [data-act=check-change]`, { after: 900 });
  await p.waitForSelector(`${SHEET} [data-act=rule-value]`);

  // 4 · Try a tenth.
  await v.say('Try the new limit, a tenth, on the last 14 days.', 5);
  await v.typeIn(`${SHEET} [data-act=rule-value]`, '10', { after: 900 });
  await v.ring(`${SHEET} .rl-trial`, 8);
  await v.say('None would have paused. The most was 4.0%, on Thu Mar 21.', 6);
  await v.wait(3600); await v.unring();

  // 5 · Explore: drag it tighter.
  await v.say('How tight could it go? Drag it down to 3%.', 7);
  await dragTo(3); await v.wait(600);
  await v.ring(`${SHEET} .rl-trial`, 8);
  await v.say('At 3%, six of the 14 days would have paused.', 8);
  await v.hover(`${SHEET} .rl-paused-day[data-day="2024-03-21"]`, { after: 2400 });
  await v.unring();
  await v.say('Too tight: it would pause good days. Back to the board’s tenth.', 9);
  await v.typeIn(`${SHEET} [data-act=rule-value]`, '10', { after: 1400 });

  // 6 · From Monday, the kind, why.
  await v.say('It starts Monday, Mar 25. Days before keep the old rule.', 10);
  await v.tap(`${SHEET} [data-act=rule-from][data-day="2024-03-25"]`, { after: 300 });
  await v.ring(`${SHEET} .rl-from`, 6); await v.wait(2600); await v.unring();
  await v.say('The standard changed, so it’s a business change. Write why.', 11);
  await v.tap(`${SHEET} [data-act=rule-kind][data-kind=business]`, { after: 500 });
  await v.typeIn(`${SHEET} [data-act=rule-why]`, 'The control board’s standard holds a day when more than a tenth fail', { after: 900 });

  // 7 · Record it.
  await v.say('Record it: the change, who made it, when, and why.', 12);
  await v.tap(`${SHEET} [data-act=rule-record]`, { after: 300 });
  await p.waitForSelector('.toast');
  await v.say('');                                  // the toast sits where the caption does: let it be read
  await v.ring('.toast', 6); await v.wait(3000); await v.unring();

  // 8 · The file says it, and the calendar shows it coming.
  await v.say('WAF’s band now says what applies from Monday: a tenth.', 13);
  await v.ring(`${BAND} .pn-flag`, 6); await v.wait(3000); await v.unring();
  await v.tap('[data-act=day-collapse]', { after: 900 });
  await v.say('On the calendar, Monday carries a flag: the change is coming.', 14);
  await v.hover('[data-act=day][data-day="2024-03-25"]', { after: 2800 });
  await v.say('The month’s row gets a flag tile for Monday, the day the rule changes.', 15);
  await v.hover('[data-act=note][data-day="2024-03-25"]', { after: 3200 });

  await v.title('A rule changed with its evidence', 'Tried on 14 days, dated, and written down with its reason.', { stay: true });
  const r = await v.finish(out);
  console.log(r.mp4 || '(no video)', r.mb, 'MB', r.seconds, 's', 'steady', r.steady, r.errs.length ? 'ERRORS ' + r.errs.join(' | ') : 'no page errors');
  if (r.errs.length) process.exitCode = 1;
})().catch((e) => { console.error(e); process.exit(1); });
