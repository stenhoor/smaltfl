// A2 · Detailed (#new-files): an engineer builds a flow from three files a source sent, Tue Mar 26. From the landing
// page: New, From files; the three files read, each with what one row is, its key and a sample that says it is one;
// the CMDB and Access reviews confirmed, Exceptions (no rows today) asking its one question; the flow so far with the
// links the data model knows; every check tried on the 55 days recorded, none pausing one; Access reviews joined to
// the applications (1,438 match, 978 applications have none) with five rows of the result; the output named, its
// failed reviews kept (57 rows) under a contract; the first day run, part by part, published; the folder saved and
// flow.json read.
//
//   node tools/three-jobs/scripts/journeys/a2.cjs [APP] [OUT]
const path = require('node:path');
const { session } = require('../vxkit.cjs');

(async () => {
  const app = process.argv[2] || path.join(__dirname, '../../app'), out = process.argv[3] || path.join(__dirname, '../../out');
  // The chapter at the bottom left: at the top left it would sit on the estate's name.
  const v = await session(app, { name: 'a2', scenario: 'new-files', chapterAt: 'bl' });
  await v.chapter('A2 · Detailed');
  await v.title('A new flow, from three files', 'Tue Mar 26 · from files to a published output, each step shown on a sample first');

  // 1. The landing page: a quiet day (the panel on the month, today's line first). New, from files.
  await v.say('A quiet Tuesday: everything went out. Time to build something new.', 1);
  await v.ring('.ov-mline'); await v.wait(2700);
  await v.unring();
  await v.say('The access team sent three files. Start a flow from them.', 2);
  await v.hover('[data-act=new]', { after: 300 });
  await v.tap('[data-act=new]');
  await v.p.waitForSelector('[data-act=way][data-way=files]');
  await v.hover('[data-act=way][data-way=files]', { after: 500 }); await v.wait(1200);
  await v.tap('[data-act=way][data-way=files]');
  await v.p.waitForSelector('[data-act=drop]');

  // 2. The three files, read: what one row is, the key, a sample.
  await v.say('Drop the three files in.', 3);
  await v.hover('[data-act=drop]', { after: 300 });
  await v.tap('[data-act=drop]', { ring: false });
  await v.p.waitForSelector('.nw-prop[data-file=cmdb_apps] [data-act=file-confirm]');
  await v.say('For each file it proposes what one row is, and its key.', 4);
  await v.ring('.nw-prop[data-file=cmdb_apps] .nw-prop-lead', 6); await v.wait(2700);
  await v.unring();
  await v.say('The rows shown are only a sample, and it says so: 5 of 2,416.', 5);
  await v.ring('.nw-prop[data-file=cmdb_apps] .k-table-cap', 4);
  await v.hover('.nw-prop[data-file=cmdb_apps] .k-table-cap .nw-note', { after: 600 }); await v.wait(2100);

  // 3. Confirm the CMDB's applications, then Access reviews.
  await v.unring();
  await v.say('It joins to org units and platforms, as I expect. Confirm.', 6);
  await v.ring('.nw-prop[data-file=cmdb_apps] .nw-prop-joins', 4); await v.wait(2100);
  await v.tap('.nw-prop[data-file=cmdb_apps] [data-act=file-confirm]');
  await v.p.waitForSelector('.nw-prop[data-file=access_reviews] [data-act=file-confirm]');
  await v.say('Access reviews: one row an application too, keyed the same way. Confirm.', 7);
  await v.ring('.nw-prop[data-file=access_reviews] .nw-prop-lead', 6); await v.wait(2500);
  await v.tap('.nw-prop[data-file=access_reviews] [data-act=file-confirm]');

  // 4. Exceptions: no rows today, so it asks its one question.
  await v.p.waitForSelector('.nw-prop[data-file=exceptions] [data-act=file-yes]');
  await v.say('Exceptions carries no rows today, so it can’t be sure of the key.', 8);
  await v.ring('.nw-prop[data-file=exceptions] .nw-prop-body', 4); await v.wait(2700);
  await v.unring();
  await v.say('It asks once: exception and version together? Yes.', 9);
  await v.ring('.nw-prop[data-file=exceptions] .nw-prop-foot', 4); await v.wait(2100);
  await v.tap('[data-act=file-yes][data-file=exceptions]');
  await v.p.waitForSelector('.nw-links');

  // 5. The flow so far: three files, and the links the data model has among them.
  await v.say('The flow so far has grown, and the data model links both to the CMDB.', 10);
  await v.ring('.nw-map', 10); await v.wait(2000);
  await v.ring('.nw-links', 6); await v.hover('.nw-link >> nth=0', { after: 300 }); await v.wait(1800);

  // 6. Checks, tried on the 55 days recorded.
  await v.unring();
  await v.tap('[data-act=step-next]');
  await v.p.waitForSelector('.nw-ck-list');
  await v.say('Every proposed check was tried on the 55 days recorded.', 11);
  await v.ring('.nw-step-head', 6); await v.wait(2300);
  await v.unring();
  await v.tap('[data-act=checks-file][data-file=access_reviews]');
  await v.p.waitForSelector('.nw-ck[data-check="band:status=pass"]');
  await v.say('Each tick is a day. None of them would have paused one.', 12);
  await v.ring('.nw-ck[data-check=amount] .nw-ck-strip', 4);
  await v.hover('.nw-ck[data-check=amount] .nw-ck-strip', { after: 600 }); await v.wait(2100);
  await v.unring();
  await v.tap('[data-act=check][data-check="band:status=pass"]');
  await v.p.waitForSelector('.nw-ck[data-check="band:status=pass"] .nw-band');
  await v.say('Passed reviews usually run 93.9 to 95.3%; the band allows 88 to 100.', 13);
  await v.ring('.nw-ck[data-check="band:status=pass"] .nw-band', 6); await v.wait(3100);
  await v.unring();
  await v.tap('[data-act=check][data-check="band:status=pass"]', { ring: false });
  await v.say('38 checks tried in all, and not one day would have paused.', 14);
  await v.ring('.nw-foot-said', 6); await v.wait(2500);

  // 7. Join Access reviews to the applications.
  await v.unring();
  await v.tap('[data-act=step-next]');
  await v.p.waitForSelector('[data-act=join-run]');
  await v.say('Join access reviews to the applications, on the app id.', 15);
  await v.ring('.nw-join-pick', 6); await v.wait(2000);
  await v.tap('[data-act=join-run]');
  await v.p.waitForSelector('.nw-join-match');
  await v.say('All 1,438 reviews match. 978 applications have no review at all.', 16);
  await v.ring('.nw-join-match', 6); await v.hover('.nw-join-match', { after: 300 }); await v.wait(2500);
  await v.unring();
  await v.say('Five rows of the result, to see it reads right.', 17);
  await v.ring('.nw-step-body .k-table-wrap', 4); await v.wait(2100);

  // 8. The output: its name, the failed reviews, a contract.
  await v.unring();
  await v.tap('[data-act=step-next]');
  await v.p.waitForSelector('[data-act=output-name]');
  await v.say('Name it as readers will see it.', 18);
  await v.typeIn('[data-act=output-name]', 'Overdue access reviews'); await v.wait(600);
  await v.say('Keep only the reviews that failed.', 19);
  await v.tap('[data-act=output-filter][data-filter="status=fail"]'); await v.wait(800);
  await v.say('Say who reads it. That goes into its contract.', 20);
  await v.typeIn('[data-act=output-purpose]', 'Owners chase the access reviews that failed'); await v.wait(400);
  await v.tap('[data-act=output-make]');
  await v.p.waitForSelector('.nw-out-fig');
  await v.say('57 rows today, and a contract to hold it to, at version 1.0.0.', 21);
  await v.ring('.nw-out-preview .nw-out-fig', 6); await v.wait(1800);
  await v.unring();
  await v.scrollTo('.nw-contract', { block: 'center' });
  await v.ring('.nw-contract', 4); await v.wait(2000);

  // 9. The first day: run it, part by part.
  await v.unring();
  await v.tap('[data-act=step-next]');
  await v.p.waitForSelector('[data-act=run-first]');
  await v.say('Now run it on today’s files, and watch each part light up.', 22);
  await v.tap('[data-act=run-first]');
  await v.ring('.nw-map', 10);
  await v.p.waitForSelector('.nw-run-said', { timeout: 15000 }); await v.wait(800);
  await v.unring();
  await v.say('Published: every check passed, 57 rows out.', 23);
  await v.ring('.nw-run-said', 6); await v.wait(2300);

  // 10. Save: the flow is a folder.
  await v.unring();
  await v.tap('[data-act=step-next]');
  await v.p.waitForSelector('[data-act=save]');
  await v.say('');
  await v.tap('[data-act=save]');
  await v.p.waitForSelector('[data-act=file-preview]');
  await v.p.waitForSelector('.toast', { state: 'detached', timeout: 12000 }).catch(() => {});
  await v.say('Saved: the flow is a folder of three small files.', 24);
  await v.ring('.nw-folder', 6); await v.wait(2300);
  await v.unring();
  await v.tap('[data-act=file-preview][data-name="flow.json"]');
  await v.p.waitForSelector('.nw-folder-shown');
  await v.say('flow.json: the files, what one row of each is, the contract.', 25);
  await v.ring('.nw-folder-shown', 6); await v.wait(2700);

  await v.unring();
  await v.title('From three files to a published output', 'Every step showed its result on a sample before it ran.', { stay: true });
  const r = await v.finish(out);
  console.log(r.mp4 || '(no video)', r.mb, 'MB', r.seconds, 's', 'steady', r.steady, r.errs.length ? 'ERRORS ' + r.errs.join(' | ') : 'no page errors');
  if (r.errs.length) process.exitCode = 1;
})().catch((e) => { console.error(e); process.exit(1); });
