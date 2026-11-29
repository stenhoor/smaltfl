// The eleven journeys of the brief (BRIEF.md §7), walked through the state engine with no page: each asserts what the
// brief says must happen, on the numbers of app/js/data.js. One line a journey; exit 0 when all pass.
//   node tools/three-jobs/scripts/state-test.cjs
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');

const JS = path.join(__dirname, '..', 'app', 'js');
const win = {};                                                            // data.js is one statement: window.DATA = {…};
new Function('window', fs.readFileSync(path.join(JS, 'data.js'), 'utf8'))(win);
const DATA = win.DATA;
// app/js/package.json has Node read the two scripts as CommonJS; without it they still set themselves on the global.
const fromFile = (name, global) => { const m = require(path.join(JS, name)); return m && Object.keys(m).length ? m : globalThis[global]; };
const App = fromFile('core.js', 'App');
const State = fromFile('state.js', 'State');
State.load(DATA);

const ix = (d) => DATA.meta.days.indexOf(d);
const file = (id) => DATA.files.find((f) => f.id === id);
const day = (d) => DATA.days.find((x) => x.d === d);
const same = (a, b, what) => assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), what);
const n = App.fmt.n;

const journeys = [];
const journey = (id, scenario, what, fn) => journeys.push({ id, scenario, what, fn });

// ---------------------------------------------------------------------------------------------- A. a new flow ----

journey('A1', 'new-catalogue', 'a flow made already', () => {
  assert.equal(State.scenario().today, '2024-03-26', 'the calm day is Tue Mar 26');
  const v = State.verdict();
  assert.equal(v.state, 'normal'); assert.equal(v.action, null); assert.equal(State.waiting().length, 0, 'nothing waits on the calm day');
  const cert = State.catalogue().find((c) => c.id === 'certificates');
  assert.ok(cert.adds && !cert.added);
  same(cert.reads.map((r) => r.id), ['inventory', 'feeds']); same(cert.gives.map((g) => g.id), ['certs_expiring', 'certs_by_issuer']);
  same(cert.sits.edges, [['flow:inventory', 'flow:certificates'], ['flow:feeds', 'flow:certificates']], 'where its card would sit');
  const before = State.outputs().of;
  const r = State.addFlow('certificates');
  assert.ok(r.ok, r.why);
  const ran = DATA.published.catalogue.flows.certificates;
  assert.equal(r.firstRun.published, true, 'its first day publishes');
  same(r.firstRun.outputs.map((o) => [o.id, o.rows]), Object.keys(ran).map((id) => [id, ran[id].rows]), 'its rows are the run the data has');
  assert.equal(r.firstRun.day, DATA.published.catalogue.d); assert.equal(r.firstRun.illustration, true, 'a run of another day says so');
  const top = State.canvas('top');
  const card = top.nodes.find((x) => x.id === 'flow:certificates');
  assert.ok(card && card.kind === 'flow' && card.title === 'Certificates', 'its card is on the canvas');
  assert.equal(top.edges.filter((e) => e[1] === 'flow:certificates').length, 2);
  assert.equal(State.outputs().of, before + 2);
  const top1 = State.record()[0];
  assert.ok(top1.session && top1.kind === 'flow' && top1.who.name === 'Owner' && top1.at === State.now(), 'the record has who and when');
  const no = State.addFlow('by_unit');
  assert.equal(no.ok, false); assert.equal(no.why, DATA.catalogue.find((c) => c.id === 'by_unit').why[0], 'a flow with open inputs says why, in the data’s words');
  return `Certificates added on ${State.today().label}: ${before} outputs become ${State.outputs().of}; first run ${r.firstRun.outputs.map((o) => `${o.id} ${n(o.rows)}`).join(', ')} (as run on ${r.firstRun.label})`;
});

journey('A2', 'new-files', 'from three files', () => {
  const b = State.build.start('files');
  same(b.offered.map((o) => o.name), ['cmdb_apps_2024-03-26.csv', 'access_reviews_2024-03-26.csv', 'exceptions_2024-03-26.csv']);
  const i = ix('2024-03-26');
  const props = b.offered.map((o) => State.build.readFile(o.name));
  props.forEach((p) => {
    const f = file(p.file);
    assert.equal(p.rows, f.rows[i], `${p.name}: rows are the day’s`); assert.equal(p.columns.length, f.columns.length);
    same(p.key.columns, f.key, `${p.name}: its key is the data model’s`);
  });
  same(props.filter((p) => !p.certain).map((p) => p.file), ['exceptions'], 'one proposal comes back uncertain');
  assert.equal(State.build.runFirstDay().ok, false, 'nothing runs before the files are confirmed');
  props.forEach((p) => assert.ok(State.build.confirm({ file: p.file }).confirmed));
  const map = State.build.get().map;
  assert.equal(map.files.length, 3); assert.equal(map.links.length, 2, 'the map grows: both files link to the applications');
  const days = DATA.meta.days.slice(0, i + 1).length;
  let checks = 0;
  props.forEach((p) => {
    const pc = State.build.proposeChecks(p.file);
    assert.equal(pc.of, days);
    pc.checks.filter((c) => c.tried.n !== null).forEach((c) => { checks += 1; assert.equal(c.tried.n, 0, `${p.name} ${c.id}`); assert.equal(c.tried.said.indexOf(`would have paused 0 of ${days} days`), 0); });
    assert.ok(pc.checks.filter((c) => c.tried.n === null).every((c) => c.tried.illustration), 'a check that cannot be tried says so');
  });
  const j = State.build.join({ left: 'access_reviews', right: 'cmdb_apps', on: 'app_id' });
  const ar = file('access_reviews'), cmdb = file('cmdb_apps');
  assert.equal(j.matched, ar.rows[i]); same(j.unmatched, { access_reviews: 0, cmdb_apps: cmdb.rows[i] - ar.rows[i] });
  assert.equal(j.sample.rows.length, 5, 'five rows of the result'); assert.equal(j.sample.rows[0][0], 'APP-0001');
  const other = State.build.join({ left: 'exceptions', right: 'cmdb_apps', on: 'app_id' });
  assert.ok(other.matched === null && other.illustration, 'a join the data does not count says so');
  State.build.join({ left: 'access_reviews', right: 'cmdb_apps', on: 'app_id' });
  const o = State.build.output({ name: 'Overdue access reviews', where: { column: 'status', value: 'fail' }, columns: ['app_id', 'name', 'owner_team_id', 'tier', 'next_due', 'status'], contract: { purpose: 'The access team’s weekly follow-up' } });
  assert.equal(o.rows, ar.values.status.fail[i], 'the output’s rows are the day’s failing reviews');
  assert.ok(o.contract.columns.find((c) => c.name === 'app_id').key && o.contract.version === '1.0.0');
  const run = State.build.runFirstDay();
  assert.ok(run.published && run.output.rows === o.rows, 'the first day publishes');
  const saved = State.build.save();
  same(saved.files.map((f) => f.name), ['flow.json', 'bronze.nb.ts', 'access_review_follow_up.nb.ts']);
  saved.files.forEach((f) => assert.equal(f.bytes, Buffer.byteLength(f.text), 'a size is its text’s'));
  assert.equal(saved.illustration, true); assert.equal(JSON.parse(saved.files[0].text).sources.length, 3);
  assert.equal(State.build.get().step, 'done');
  return `3 files read (${props.map((p) => `${p.name} ${n(p.rows)}`).join(', ')}), Exceptions confirmed; ${checks} checks would have paused 0 of ${days} days; join ${n(j.matched)} matched, ${n(j.unmatched.cmdb_apps)} applications without; ${o.name} ${n(o.rows)} rows published; ${saved.said}`;
});

journey('A3', 'new-mismatch', 'something is off while building', () => {
  State.build.start('files');
  assert.ok(State.build.confirm({ file: State.build.readFile('cmdb_apps_2024-03-26.csv').file }).ok);
  const p = State.build.readFile('access_reviews_2024-03-26.csv');
  assert.equal(p.columns[0].name, 'AppID'); assert.ok(!p.certain);
  assert.ok(p.mismatch.readAs === 'app_id' && p.mismatch.illustration, 'the header is acted out, and says so');
  const joinsOn = DATA.model.joins.filter((x) => x.to === 'cmdb_apps' && x.column === 'app_id' && x.from !== 'access_reviews' && !file(x.from).awaited);
  same(p.mismatch.joinsOn.files.map((f) => f.file), joinsOn.map((x) => x.from), 'what joins on it is the data model’s');
  assert.equal(State.build.confirm({ file: 'access_reviews' }).ok, false, 'it is not confirmed until the column is read');
  const c = State.build.confirm({ file: 'access_reviews', readAs: true });
  assert.ok(c.confirmed && c.columns[0].readAs === 'app_id');
  const pc = State.build.proposeChecks('access_reviews');
  const tight = pc.checks.filter((k) => k.tight);
  assert.equal(tight.length, 1, 'one proposed check is too tight');
  const t = tight[0], f = file('access_reviews'), i = ix('2024-03-26');
  const mine = DATA.meta.days.slice(0, i + 1).filter((d) => { const k = ix(d), share = f.values.status.pass[k] / f.rows[k]; return share < t.low || share > t.high; });
  same(t.tried.days, mine, 'the days it would have paused are counted from each day’s shares');
  assert.ok(t.tried.n > 0 && t.tried.of === i + 1);
  State.build.join({ left: 'access_reviews', right: 'cmdb_apps', on: 'app_id' });
  State.build.output({ name: 'overdue_access_reviews', where: { column: 'status', value: 'fail' } });
  const first = State.build.runFirstDay();
  assert.equal(first.published, mine.indexOf('2024-03-26') < 0, 'the first day is paused by the tight check exactly when today is one of its days');
  const loose = State.build.setCheck({ file: 'access_reviews', check: t.id, low: t.loosen.low, high: t.loosen.high });
  assert.ok(loose.tried.n === 0 && !loose.tight && loose.firstDay.passes, 'loosened, it pauses none');
  const run = State.build.runFirstDay();
  assert.ok(run.published, 'the first day publishes');
  return `AppID read as app_id (${p.mismatch.joinsOn.files.length} other files join on it); "${t.says}" would have paused ${t.tried.n} of ${t.tried.of} days (${t.tried.labels.join(', ')}); loosened to "${loose.says}": 0; first day published, ${n(run.output.rows)} rows`;
});

// ------------------------------------------------------------------------------------- B. diagnose and correct ----

journey('B1', 'today-empty', 'quick', () => {
  const v = State.verdict();
  assert.ok(v.paused && v.word === 'Paused' && v.day.d === '2024-03-27' && v.day.isToday);
  assert.equal(v.cause.human, 'Access reviews arrived empty');
  assert.equal(v.waits.n, 11); assert.equal(v.waits.of, 40); assert.equal(v.readers.day, '2024-03-26'); assert.equal(v.action.label, 'Decide');
  const d = State.day();
  const sheet = day('2024-03-27').sheet;
  const keep = d.choices.find((c) => c.choice === 'keep'), fill = d.choices.find((c) => c.choice === 'fill'), asis = d.choices.find((c) => c.choice === 'asis');
  assert.ok(keep.recommended && keep.label === 'Keep Tue 26' && keep.rows === 1438 && keep.why === sheet.why);
  assert.ok(fill.from === '2024-03-26' && fill.rows === 1438 && asis.rows === 0);
  assert.ok(!d.choices.some((c) => c.from === '2024-03-28'), 'a day still to come is no day to fill from');
  const r = State.decide({ choice: 'keep' });
  assert.ok(r.ok, r.why);
  assert.equal(State.waiting().length, 0, 'nothing waits for a decision');
  const after = State.verdict();
  assert.ok(after.state === 'kept' && after.action === null && after.readers.day === '2024-03-26');
  const e = State.record()[0];
  assert.ok(e.session && e.who.name === 'Owner' && e.at === '2024-03-27T05:40:00.000Z' && e.why === sheet.why, 'the record has who, when and why');
  assert.equal(State.month('2024-03').counts.kept, 1); assert.equal(State.month('2024-03').counts.waiting, 0);
  assert.equal(State.outputs().kept, 11); assert.equal(State.outputs().published, 29);
  return `${v.line} → Keep Tue 26 → ${after.line}`;
});

journey('B2', 'today-mislabel', 'detailed, fixed in two steps', () => {
  const v = State.verdict();
  assert.ok(v.paused && v.cause.file === 'backup_jobs' && v.waits.n === 11 && v.readers.day === '2024-03-10');
  const top = State.canvas('top'), feeds = State.canvas('feeds');
  assert.ok(top.hold.open && top.hold.cause === 'flow:feeds' && top.hold.waits.length === 10 && top.hold.elsewhere === 1, 'the hold is drawn on the estate’s level');
  assert.ok(top.hold.path.every((e) => top.hold.nodes.indexOf(e[0]) >= 0 && top.hold.nodes.indexOf(e[1]) >= 0));
  // The path reads from the cause outward, so a view can draw it in order.
  same(feeds.hold.path, [['backup_jobs', 'backup_jobs_filled'], ['backup_jobs_filled', 'backup_jobs_checked']]);
  assert.equal(feeds.focus, 'backup_jobs', 'the flow entered opens on what holds it');
  const f = State.file('backup_jobs');
  const done = f.values.find((c) => c.column === 'last_state').values.find((x) => x.value === 'COMPLETED');
  assert.equal(done.n, 950); assert.equal(done.shareSaid, '64%'); assert.equal(done.usualSaid, '94–97%'); assert.equal(done.judge.said, 'Last_state COMPLETED: 64% (usually 94–97%)');
  assert.equal(f.sample.rows.length, 8); assert.equal(f.sample.total, 1486);
  assert.ok(State.later().some((l) => l.kind === 'decided' && l.day === '2024-03-11'), 'the record’s own fill is still to come');
  const fill = State.decide({ choice: 'fill', from: '2024-03-10', reason: 'The export mislabelled them: Sunday carries forward until Monday is sent again' });
  assert.ok(fill.ok && fill.how === 'fill' && fill.released === 11, fill.why);
  assert.ok(!State.later().some((l) => l.kind === 'decided' && l.at === '2024-03-11T08:30:00.000Z'), 'the session’s fill takes the place of the record’s');
  assert.equal(State.compare('backup_jobs', '2024-03-11'), null, 'nothing to compare until the file is sent again');
  const a = State.advance();
  const sent = a.happened[a.happened.length - 1];
  assert.ok(sent.kind === 'sent' && sent.at === '2024-03-13T03:10:00.000Z' && sent.why === file('backup_jobs').sent[0].why, 'the corrected file arrives, with the sender’s reason');
  assert.equal(sent.said, 'The backup team sends Monday’s file again · Wed Mar 13, 03:10');
  const k = State.day('2024-03-11');
  assert.ok(k.needs && k.waitsFor === 'sent' && !k.holds, 'it waits for a decision; what was filled stays out');
  const cmp = State.compare('backup_jobs', '2024-03-11');
  assert.ok(cmp.changed === 477 && cmp.byColumn.last_state === 477 && cmp.said === '477 of 1,486 rows differ, all in last_state.');
  const pub = State.publishCorrected({ date: '2024-03-11', reason: 'Monday’s own file, every backup as it ran' });
  assert.ok(pub.ok && pub.released === 11 && pub.how === 'corrected', pub.why);
  const end = State.day('2024-03-11');
  assert.ok(end.outcome === 'decided' && end.versions.length === 2 && end.got === 2 && end.versions[0].went === 'Filled from Sun Mar 10');
  assert.equal(State.record().filter((e) => e.session).length, 2); assert.equal(State.waiting().length, 0);
  return `${v.headline} (COMPLETED ${done.shareSaid}, usually ${done.usualSaid}) → filled from Sun Mar 10, ${fill.released} outputs out → ${sent.said} → ${cmp.said} → published, ${pub.released} outputs released`;
});

journey('B3', 'today-shift', 'the data is fine', () => {
  const v = State.verdict();
  assert.ok(v.paused && v.cause.file === 'logging_coverage' && v.day.d === '2024-03-05');
  same(v.going.map((e) => e.name), ['Log pipelines move to the cloud'], 'what was going on is known');
  const f = State.file('logging_coverage');
  assert.ok(f.checks.find((c) => c.id === 'shares').state === 'held' && f.checks.find((c) => c.id === 'shares').kind === 'learned', 'a learned check holds it');
  const east = f.values.find((c) => c.column === 'pipeline').values.find((x) => x.value === 'log-east');
  assert.ok(east.n === 1060 && east.shareSaid === '53%' && east.off);
  const asis = State.decide({ choice: 'asis', reason: 'The migration was planned: the change is real' });
  assert.ok(asis.ok && asis.how === 'asis' && asis.released === 11, asis.why);
  const a = State.advance();
  assert.ok(a.today === '2024-03-06' && a.happened[0].kind === 'arrive');
  const next = State.verdict();
  assert.ok(next.paused && next.day.d === '2024-03-06' && next.cause.file === 'logging_coverage', 'the next day it pauses again');
  State.actAs('ciso');
  assert.equal(State.acceptLevel({ file: 'logging_coverage', reason: 'x' }).ok, false, 'the security lead may not accept a level');
  State.actAs('owner');
  const lvl = State.acceptLevel({ file: 'logging_coverage', from: '2024-03-06', reason: 'The migration is done: the cloud pipelines carry the logs from now on' });
  assert.ok(lvl.ok && lvl.how === 'accepted' && lvl.level.from === '2024-03-06', lvl.why);
  assert.ok(State.file('logging_coverage').levels.some((l) => l.from === '2024-03-06' && l.session));
  const b = State.advance();
  assert.ok(b.today === '2024-03-07' && State.waiting().length === 0 && !State.verdict().paused, 'it stops pausing');
  same(State.diverged(), [], 'the journey as walked stays on the record’s path');
  return `${v.line} → published as is → ${next.headline} → new level accepted from Wed Mar 6 → ${State.verdict().headline}`;
});

journey('B4', 'today-rule', 'the rule should change', () => {
  const v = State.verdict();
  assert.ok(v.state === 'normal' && State.waiting().length === 0, 'nothing is paused');
  const rule = () => State.file('waf').rules.find((r) => r.id === 'waf/status/band=fail');
  assert.equal(rule().says, 'Fail between 0% and 15% of apps'); assert.equal(rule().numbers.high, 0.15);
  const tried = DATA.changes.find((c) => c.id === 'waf-band-tenth').bands[0].tried;
  const t = State.tryRule({ file: 'waf', rule: 'waf/status/band=fail', value: 0.10, days: 14 });
  same(t.days.map((d) => d.d), tried.days, 'the last 14 recorded days'); same(t.days.map((d) => d.n), tried.n); same(t.days.map((d) => d.of), tried.of);
  same(t.now.days, tried.outside); same(t.was.days, tried.outsideWas);
  const f = file('waf');
  const strict = State.tryRule({ file: 'waf', rule: { column: 'status', value: 'fail' }, value: 0.03, days: 14 });
  same(strict.now.days, tried.days.filter((d) => f.values.status.fail[ix(d)] / f.rows[ix(d)] > 0.03), 'any bound is counted from the real shares');
  assert.ok(strict.now.paused > 0);
  assert.equal(State.changeRule({ file: 'waf', rule: 'waf/status/band=fail', value: 0.10, from: '2024-03-25' }).ok, false, 'a change needs its reason');
  const r = State.changeRule({ file: 'waf', rule: 'waf/status/band=fail', value: 0.10, from: '2024-03-25', kind: 'business', reason: 'The control board’s standard holds a day when more than a tenth fail' });
  assert.ok(r.ok && r.change.from === '2024-03-25' && r.change.kindSaid === 'The business changed' && r.change.lead === 3, r.why);
  assert.ok(rule().coming && rule().coming.numbers.high === 0.1 && rule().numbers.high === 0.15, 'it is coming, not in force');
  const mon = State.month('2024-03').days[24];
  assert.ok(mon.toCome && mon.changes.length === 1 && mon.changes[0].role === 'from' && mon.changes[0].coming, 'the calendar shows it coming');
  assert.ok(State.record()[0].kind === 'change' && State.record()[0].session && State.record()[0].why === r.change.why);
  assert.ok(!State.later().some((l) => l.change === 'waf-band-tenth'), 'the record’s own change of the band gives way');
  State.advance({ to: '2024-03-25/0' });
  assert.ok(rule().numbers.high === 0.1 && rule().was === 'Fail between 0% and 15% of apps' && !rule().coming, 'from Mon Mar 25 it is in force');
  return `${t.said} → ${r.toast}`;
});

// ----------------------------------------------------------------------------------- C. a question from leadership ----

journey('C1', 'month-end', 'can I quote March’s number?', () => {
  const s = State.status('2024-03');
  const m = DATA.months[1];
  same(s.counts, m.counts, 'March’s counts are the data’s'); assert.equal(s.headline, m.headline); assert.equal(s.against, m.against);
  assert.equal(s.answer, '1 day is paused. 30 of 31 are published.');
  same(s.numbers.map((x) => [x.id, x.value, x.of]), [['auto', 24, 31], ['paused', 7, 31], ['score', 93.8, 100]], 'three numbers');
  assert.equal(s.bars.length, 31); assert.equal(s.bars.filter((b) => b.tone).length, m.counts.attention, 'only the days that needed someone take a tone');
  assert.ok(s.quote.ok && s.quote.value === 93.8 && s.quote.day === '2024-03-31' && s.quote.caveats.length === 2);
  assert.equal(s.bad.length, 7); assert.ok(s.bad.filter((b) => b.outcome === 'decided').every((b) => b.done && b.done.by && b.done.why), 'what was done about each, by whom and why');
  const feb = State.month('2024-02');
  same(feb.counts, DATA.months[0].counts); assert.equal(feb.headline, DATA.months[0].headline); same(State.month('2024-03').card, m.card);
  DATA.days.forEach((d) => { const k = State.day(d.d); assert.ok(k.outcome === d.outcome && (k.how || undefined) === d.how && k.said === d.said, `${d.label} is as the record has it`); });
  same(State.waiting().map((w) => [w.d, w.minutes, w.waited, w.human]), DATA.waiting.map((w) => [w.d, w.waitedMinutes, w.waited, w.human]));
  return `${s.answer} ${s.quote.said} (${s.quote.caveats.length} things to say with it)`;
});

journey('C2', 'month-end', 'why did coverage fall on the 28th?', () => {
  assert.equal(State.questions().find((q) => q.journey === 'C2').text, 'Why did coverage fall on the 28th?');
  const sc = State.score();
  const read = DATA.score.read.all;
  assert.equal(sc.read.said, read.said); assert.equal(sc.read.head, read.head); assert.equal(sc.checks.said, read.checks.said);
  same(sc.movers.map((x) => [x.id, x.from, x.to, x.change]), read.movers.map((x) => [x.id, x.from, x.to, x.change]));
  const cut = sc.cuts.find((c) => c.d === '2024-03-28' && c.series === 'coverage');
  assert.ok(cut && cut.change === 'sbom-declared' && Math.abs(cut.step + 8.3) < 1e-9, 'the chart has the change written on it');
  const at = (d) => sc.series[ix(d)];
  assert.ok(at('2024-03-26').coverage === 99.2 && at('2024-03-27').coverage === null && at('2024-03-28').coverage === 90.8 && sc.adjusted.coverage[ix('2024-03-28')] === 99.1);
  assert.ok(sc.notes.some((x) => x.d === '2024-03-28' && x.kind === 'change' && x.on === 'coverage'));
  const ch = State.change('sbom-declared');
  same(ch.step.moved.find((x) => x.measure === 'coverage'), { measure: 'coverage', without: 99.1, with: 90.8 }, 'run both ways');
  assert.ok(!ch.step.moved.some((x) => x.measure === 'score') && at('2024-03-28').score === 93.4, 'the score not at all');
  assert.equal(ch.why, DATA.changes.find((c) => c.id === 'sbom-declared').why);
  return `${cut.label}: ${cut.said}; the score not at all (${ch.said})`;
});

journey('C3', 'month-end', 'which unit drags the score, and which applications?', () => {
  const seg = State.segments();
  assert.ok(seg.day === '2024-03-31' && seg.exact && seg.segments.length === 5);
  const scores = seg.segments.map((s) => s.score);
  same(scores, scores.slice().sort((a, b) => a - b), 'the lowest first');
  const low = seg.segments[0];
  same(low.failing.map((c) => c.failing), low.failing.map((c) => c.failing).sort((a, b) => b - a), 'its failing controls, the most first');
  Object.keys(DATA.score.byControl).forEach((cid) => {
    const total = seg.segments.reduce((a, s) => a + ((s.failing.find((c) => c.control === cid) || {}).failing || 0), 0);
    assert.equal(total, DATA.score.byControl[cid][59], `${cid}: the segments add up to the record’s own mark`);
  });
  const worst = low.failing[0];
  const apps = State.applications({ segment: low.id, control: worst.control });
  assert.ok(apps.failing === worst.failing && apps.apps.length === 4 && apps.partial);
  const a = apps.apps[0];
  assert.ok(a.evidence.rows.length >= 1 && a.evidence.columns.length === a.evidence.rows[0].length && a.evidence.rows[0][0] === a.app, 'the evidence file behind a row');
  same(a.evidence.columns, file(a.evidence.file).columns.map((c) => c.name));
  State.start('today-empty');
  assert.ok(State.segments().day === '2024-03-01' && !State.segments().exact && State.applications({ segment: low.id }).illustration, 'on another day it says what the data carries');
  return `${low.name} ${low.score} is lowest of 5; its most failing control is ${worst.name} (${worst.failing}); first of them ${a.app} ${a.name} (${a.unit}), told from ${a.evidence.name}`;
});

journey('C4', 'today-empty', 'did everyone fail?', () => {
  const found = State.search('access reviews')[0];
  same(found.subject, { kind: 'file', id: 'access_reviews', date: '2024-03-27' }, 'the command bar finds the file');
  const f = State.file('access_reviews');
  assert.equal(f.strip.length, 31); assert.equal(f.strip[26].state, 'held'); assert.equal(f.strip[27].state, 'toCome'); assert.equal(f.strip[9].state, 'unusual');
  assert.equal(f.said, '0 rows · lower than all of the last 28 days'); same(f.usual, [1433, 1437]);
  assert.ok(f.values[0].values.every((x) => x.n === 0), 'nobody failed: the file has no rows');
  assert.ok(f.scope.missing === 1438 && f.readers.day === '2024-03-26' && f.readers.rows === 1438 && f.sample.total === 0);
  same(f.issue.evidence.map((e) => e.check), ['amount', 'scope'], 'one issue, its checks as the evidence');
  const b = State.brief();
  assert.equal(b.lines[0].part, 'cause');
  assert.equal(b.lines[0].text, 'Access reviews arrived empty: 0 rows where 1,433 to 1,437 are usual. 1,438 applications in scope have no row.');
  assert.equal(b.lines[1].text, '11 of 40 outputs wait; the other 29 went out. Readers see Tue Mar 26.');
  assert.ok(b.text.split('\n').length === 4 && b.text.indexOf('Wed Mar 27: Paused') === 0);
  return b.lines.map((l) => l.text).join(' ');
});

// ----------------------------------------------------------------------------------------------------------- run ----

let failed = 0;
journeys.forEach((j) => {
  try {
    State.start(j.scenario);
    assert.equal(State.scenario().id, j.scenario);
    console.log(`ok   ${j.id}  ${j.scenario}  ${j.what}: ${j.fn()}`);
  } catch (e) {
    failed += 1;
    console.log(`FAIL ${j.id}  ${j.scenario}  ${j.what}: ${e.message.split('\n')[0]}`);
    if (process.env.STATE_TEST_STACK) console.log(e.stack);
  }
});
process.exit(failed ? 1 : 0);
